"use client";

import Link from "next/link";
import { useStudy } from "@/lib/study";

/** "3 of 8 chapters done" for one series, from the shared progress store. */
export function SeriesProgress({ series, total, className = "" }: { series: string; total: number; className?: string }) {
  const { study } = useStudy();
  const done = Object.keys(study.done).filter((k) => k.startsWith(`be:${series}:`)).length;
  if (!done) return null;
  return <span className={`text-xs text-emerald-300 ${className}`}>{done} of {total} chapters done</span>;
}

/** Tick on the card of a finished chapter. */
export function ChapterBadge({ series, n }: { series: string; n: number }) {
  const { study } = useStudy();
  if (!study.done[`be:${series}:${n}`]) return null;
  return <span className="rounded-full border border-emerald-400/60 px-2 py-0.5 text-[11px] text-emerald-300">✓ Done</span>;
}

/** Where the learner stopped last: a text lesson or a visual chapter. */
export function useContinue(): { href: string; title: string; plain: boolean } | null {
  const { study } = useStudy();
  const text = study.last;
  const bird = study.bird;
  if (bird && (!text || bird.t >= text.t)) return { href: bird.href, title: bird.title.replace(/ Bird.s Eye/, " Quick Visuals"), plain: true };
  return text ? { href: `${text.href}?resume=1`, title: text.title, plain: false } : null;
}

/** Jump back to that place. Visual chapters are plain HTML pages, so they get a plain link. */
export function ContinueCard({ className = "mt-3" }: { className?: string }) {
  const last = useContinue();
  if (!last) return null;
  const cls = `${className} inline-flex min-h-[48px] max-w-full items-center rounded-3xl bg-slate-800 px-5 py-2 text-slate-100 hover:bg-slate-700`;
  const inner = <span>Continue: <span className="font-semibold">{last.title}</span> →</span>;
  return last.plain ? <a href={last.href} className={cls}>{inner}</a> : <Link href={last.href} className={cls}>{inner}</Link>;
}

/** Home page: only when flashcards are due again today. */
export function DueToday({ className = "mt-3" }: { className?: string }) {
  const { study } = useStudy();
  const now = Date.now();
  const due = Object.values(study.cards).filter((c) => c.due <= now).length;
  if (!due) return null;
  return (
    <Link href="/flashcards" className={`${className} inline-flex min-h-[48px] items-center rounded-full border border-violet-400/40 bg-violet-400/10 px-5 font-semibold text-violet-200 hover:bg-violet-400/20`}>
      Repeat {due} {due === 1 ? "flashcard" : "flashcards"} today
    </Link>
  );
}
