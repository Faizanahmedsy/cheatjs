import Link from "next/link";
import type { ReactNode } from "react";

/** The one card used by every topic, chapter and lesson picker, so they all look alike. */
export function TopicCard({ href, eyebrow, title, blurb, meta, cta = "Open", plain = false, className = "" }: {
  href: string;
  eyebrow?: ReactNode;
  title: string;
  blurb?: string;
  meta?: ReactNode;
  cta?: string;
  /** Plain <a> for pages outside the Next router (the static visual pages). */
  plain?: boolean;
  className?: string;
}) {
  const cls = `group flex h-full flex-col rounded-2xl border border-lab-border bg-lab-panel p-5 text-lab-text transition hover:border-lab-accent/60 hover:bg-lab-raised ${className}`;
  const body = (
    <>
      <span className="flex items-center justify-between gap-3 text-xs text-lab-muted">
        <span>{eyebrow}</span>
        {meta ? <span className="shrink-0">{meta}</span> : null}
      </span>
      <span className="mt-1 text-lg font-semibold leading-snug group-hover:underline">{title}</span>
      {blurb ? <span className="mt-2 text-sm text-lab-muted">{blurb}</span> : null}
      <span className="mt-auto pt-3 text-sm font-semibold text-lab-accent">{cta} →</span>
    </>
  );
  return plain ? <a href={href} className={cls}>{body}</a> : <Link href={href} className={cls}>{body}</Link>;
}
