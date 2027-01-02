import { profile } from "@/lib/content";
import { LinkIcon } from "./link-icon";
import { Panel } from "./ui";

/** The "get in touch" block at the end of a page. Role pages pass their own tailored resume and "looking for" line. */
export function ContactCta({
  resume = profile.resume,
  lookingFor = profile.lookingFor,
  className = "pt-20 sm:pt-28",
}: {
  resume?: string;
  lookingFor?: string;
  className?: string;
}) {
  const linkedin = profile.links.find((l) => l.label === "LinkedIn");
  return (
    <section aria-labelledby="contact-heading" className={className}>
      <Panel inner="grid gap-6 p-6 sm:p-8 md:grid-cols-[1fr_auto] md:items-center md:gap-10">
        <div className="space-y-3">
          <h2 id="contact-heading" className="font-display text-3xl font-bold tracking-[-0.02em] text-ink sm:text-4xl">
            Let&apos;s talk
          </h2>
          <p className="max-w-xl text-[15px] leading-relaxed text-copy sm:text-base">
            {lookingFor} Email is the fastest way to reach me.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <a
            href={`mailto:${profile.email}`}
            className="btn btn-primary"
          >
            <LinkIcon label="Email" />
            {profile.email}
          </a>
          <a
            href={resume}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary"
          >
            <LinkIcon label="Resume" />
            Resume (PDF)
          </a>
          {linkedin && (
            <a href={linkedin.href} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
              <LinkIcon label="LinkedIn" />
              LinkedIn
            </a>
          )}
        </div>
      </Panel>
    </section>
  );
}
