import { FileText, Mail } from "lucide-react";
import { FaGithub, FaLinkedin } from "react-icons/fa6";

const icons = { Resume: FileText, LinkedIn: FaLinkedin, GitHub: FaGithub, Email: Mail };

/** The logo beside a profile link. Labels match `profile.links` in lib/content.ts. */
export function LinkIcon({ label, className = "h-4 w-4" }: { label: string; className?: string }) {
  const Icon = icons[label as keyof typeof icons];
  return Icon ? <Icon aria-hidden="true" className={`shrink-0 ${className}`} /> : null;
}

/** A small text link with its logo. The logo is part of the link, and on touch screens the whole thing is 44px tall. */
export function ProfileLink({ label, href }: { label: string; href: string }) {
  const external = href.startsWith("http");
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="group inline-flex items-center gap-1.5 py-1 transition-colors hover:text-ink [@media(pointer:coarse)]:min-h-11"
    >
      <LinkIcon label={label} className="h-3.5 w-3.5" />
      <span className="link-underline group-hover:[background-size:100%_1px] group-focus-visible:[background-size:100%_1px]">
        {label}
        <span aria-hidden="true"> ↗</span>
      </span>
    </a>
  );
}
