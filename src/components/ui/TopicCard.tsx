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
  const cls = `group flex h-full flex-col rounded-2xl border border-slate-700/70 bg-slate-900/60 p-5 text-slate-50 transition hover:border-orange-400/60 hover:bg-slate-800/60 ${className}`;
  const body = (
    <>
      {eyebrow || meta ? (
        <span className="flex min-h-[22px] items-center justify-between gap-3 text-xs text-slate-400">
          <span>{eyebrow}</span>
          {meta ? <span className="shrink-0">{meta}</span> : null}
        </span>
      ) : null}
      <span className="mt-1 text-lg font-semibold leading-snug group-hover:underline">{title}</span>
      {blurb ? <span className="mt-2 text-sm text-slate-300">{blurb}</span> : null}
      <span className="mt-auto pt-3 text-sm font-semibold text-orange-300">{cta} →</span>
    </>
  );
  return plain ? <a href={href} className={cls}>{body}</a> : <Link href={href} className={cls}>{body}</Link>;
}
