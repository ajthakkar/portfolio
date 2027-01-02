"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowUpRight, Search } from "lucide-react";
import { cases, profile } from "@/lib/content";
import { roleViews } from "@/lib/roles";
import { navigateWithTransition } from "./transition-link";
import { setTheme } from "./theme";

type Item = { id: string; group: string; label: string; hint?: string; run: () => void };

export function CommandMenu() {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [toast, setToast] = useState("");
  const [isMac, setIsMac] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
    setActive(0);
    returnFocus.current?.focus();
  }, []);

  const go = useCallback(
    (href: string) => {
      close();
      navigateWithTransition(href, router.push, pathname);
    },
    [close, router.push, pathname],
  );

  const items = useMemo<Item[]>(() => {
    const external = (href: string) => () => {
      close();
      window.open(href, "_blank", "noopener,noreferrer");
    };
    return [
      { id: "home", group: "Pages", label: "Home", run: () => go("/") },
      { id: "projects", group: "Pages", label: "Projects", hint: "All of them, by area", run: () => go("/projects/") },
      { id: "skills", group: "Pages", label: "Skills", hint: "Each skill and the projects behind it", run: () => go("/#skills") },
      { id: "record", group: "Pages", label: "Experience", hint: "Experience, honors, education", run: () => go("/record/") },
      { id: "about", group: "Pages", label: "About", run: () => go("/about/") },
      { id: "resume", group: "Pages", label: "Resume (PDF)", run: external(profile.resume) },
      ...roleViews.map((r) => ({
        id: `for-${r.slug}`,
        group: "Short versions",
        label: `For ${r.title} roles`,
        run: () => go(`/for/${r.slug}/`),
      })),
      ...cases.map((c) => ({
        id: `case-${c.slug}`,
        group: "Projects",
        label: c.title,
        hint: c.area,
        run: () => go(`/projects/${c.slug}/`),
      })),
      { id: "puzzle", group: "Play", label: "Solve the chess puzzle", hint: "Mate in 2", run: () => go("/about/#puzzle") },
      ...(profile.chess.lichess
        ? [
            {
              id: "play-lichess",
              group: "Play",
              label: "Challenge me on Lichess",
              run: external(`https://lichess.org/?user=${profile.chess.lichess}#friend`),
            },
          ]
        : []),
      {
        id: "theme",
        group: "Actions",
        label: "Switch light / dark",
        run: () => {
          close();
          setTheme(!document.documentElement.classList.contains("dark"));
        },
      },
      {
        id: "copy-email",
        group: "Actions",
        label: "Copy email address",
        hint: profile.email,
        run: () => {
          navigator.clipboard?.writeText(profile.email).then(
            () => setToast("Email copied"),
            () => setToast(profile.email),
          );
          close();
        },
      },
      ...profile.links
        .filter((l) => l.href.startsWith("http"))
        .map((l) => ({ id: l.label, group: "Links", label: `Open ${l.label}`, run: external(l.href) })),
    ];
  }, [close, go]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => `${item.label} ${item.hint ?? ""} ${item.group}`.toLowerCase().includes(q));
  }, [items, query]);

  useEffect(() => {
    setIsMac(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent));
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((o) => {
          if (!o) returnFocus.current = document.activeElement as HTMLElement | null;
          return !o;
        });
      }
    };
    const onOpen = () => {
      returnFocus.current = document.activeElement as HTMLElement | null;
      setOpen(true);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("open-command-menu", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("open-command-menu", onOpen);
    };
  }, []);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  // Hold the page still behind the menu. The padding stands in for the scrollbar, so nothing shifts sideways.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const scrollbar = window.innerWidth - root.clientWidth;
    root.style.overflow = "hidden";
    if (scrollbar > 0) root.style.paddingRight = `${scrollbar}px`;
    return () => {
      root.style.overflow = "";
      root.style.paddingRight = "";
    };
  }, [open]);

  useEffect(() => setActive(0), [query]);

  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(""), 1800);
    return () => window.clearTimeout(t);
  }, [toast]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") {
      event.preventDefault();
      close();
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((i) => Math.min(i + 1, filtered.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (event.key === "Enter") {
      // On the close button, Enter should press the button, not run the highlighted result.
      if (event.target instanceof HTMLButtonElement) return;
      event.preventDefault();
      filtered[active]?.run();
    } else if (event.key === "Tab") {
      event.preventDefault();
    }
  };

  let lastGroup = "";

  return (
    <>
      <button
        type="button"
        onClick={() => window.dispatchEvent(new Event("open-command-menu"))}
        aria-label="Open command menu"
        className="flex h-8 cursor-pointer items-center gap-2 rounded-ctl border border-line px-2.5 font-mono text-[11px] text-muted transition-colors hover:border-accent hover:text-accent"
      >
        <Search aria-hidden="true" className="h-3.5 w-3.5" />
        <kbd className="hidden font-mono sm:inline">{isMac ? "⌘K" : "Ctrl K"}</kbd>
      </button>

      {/* Rendered on <body>: the header's blur would otherwise trap fixed elements inside it. */}
      {mounted &&
        createPortal(
          <>
            {open && (
              <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[14vh]" onKeyDown={onKeyDown}>
                <div className="absolute inset-0 bg-ink/20 backdrop-blur-[2px] dark:bg-black/50" onClick={close} aria-hidden="true" />
                {/* Focusable, so a click on a heading keeps focus in here and Esc and the arrows still work. */}
                <div
                  tabIndex={-1}
                  role="dialog"
                  aria-modal="true"
                  aria-label="Command menu"
                  className="relative w-full max-w-md animate-pop-in overflow-hidden rounded-box border border-line bg-paper shadow-2xl"
                >
                  <div className="flex items-center gap-2.5 border-b border-line px-4">
                    <Search aria-hidden="true" className="h-4 w-4 shrink-0 text-faint" />
                    {/* 16px on touch screens: iPhone Safari zooms the page when you tap a field with smaller text. */}
                    <input
                      ref={inputRef}
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Go to a page or project…"
                      role="combobox"
                      aria-expanded={filtered.length > 0}
                      aria-autocomplete="list"
                      aria-label="Search commands"
                      aria-controls="command-list"
                      aria-activedescendant={filtered[active] ? `cmd-${filtered[active].id}` : undefined}
                      className="h-12 w-full min-w-0 bg-transparent text-sm text-ink outline-none placeholder:text-faint focus-visible:outline-none [@media(pointer:coarse)]:text-base"
                    />
                    <button type="button" onClick={close} className="group -mr-4 h-12 shrink-0 cursor-pointer px-4">
                      <span className="sr-only">Close, </span>
                      <kbd className="rounded border border-line px-1.5 py-0.5 font-mono text-[10px] text-faint transition-colors group-hover:text-ink">
                        esc
                      </kbd>
                    </button>
                  </div>
                  {/* Always on the page, so screen readers announce the message when it appears. */}
                  <p role="status" className="text-center text-sm text-faint">
                    {filtered.length === 0 && <span className="block px-3 pb-3 pt-6">No matches. Try “projects”.</span>}
                  </p>
                  <ul ref={listRef} id="command-list" role="listbox" aria-label="Commands" className="max-h-[50vh] overflow-y-auto p-1.5">
                    {filtered.map((item, i) => {
                      const header = item.group !== lastGroup;
                      lastGroup = item.group;
                      return (
                        <li key={item.id} role="presentation">
                          {header && (
                            <p aria-hidden="true" className="label px-3 pb-1.5 pt-3 text-faint">
                              {item.group}
                            </p>
                          )}
                          {/* Wraps, so on a narrow phone the hint drops below the name and neither gets cut off. */}
                          <div
                            id={`cmd-${item.id}`}
                            role="option"
                            aria-selected={i === active}
                            data-index={i}
                            onMouseMove={() => setActive(i)}
                            onClick={() => item.run()}
                            className={`flex cursor-pointer flex-wrap items-center justify-between gap-x-3 rounded-ctl px-3 py-2 text-sm [@media(pointer:coarse)]:min-h-11 ${
                              i === active ? "bg-accent/15 text-ink" : "text-copy"
                            }`}
                          >
                            <span className="min-w-0">{item.label}</span>
                            <span
                              className={`flex shrink-0 items-center gap-1 font-mono text-[11px] ${i === active ? "text-copy" : "text-faint"}`}
                            >
                              {item.hint}
                              {item.group === "Links" && <ArrowUpRight aria-hidden="true" className="h-3 w-3" />}
                            </span>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            )}

            <div
              role="status"
              aria-live="polite"
              className={`label pointer-events-none fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-ctl bg-accent px-4 py-2.5 text-accent-ink shadow-lg transition-all duration-200 ${
                toast ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
              }`}
            >
              {toast}
            </div>
          </>,
          document.body,
        )}
    </>
  );
}
