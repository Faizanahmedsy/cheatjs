"use client";

import Link from "next/link";
import { useStudy } from "@/lib/study";
import type { SeriesKey } from "@/lib/visual-explainers";

/** "3 of 22 chapters done" for one Visuals series, from the shared progress store. */
export function SeriesProgress({ series, total, className = "" }: { series: SeriesKey; total: number; className?: string }) {
  const { study } = useStudy();
  const done = Object.keys(study.done).filter((k) => k.startsWith(`be:${series}:`)).length;
  if (!done) return null;
  return <span className={`text-xs text-emerald-300 ${className}`}>{done} of {total} chapters done</span>;
}

/** Tick on a chapter card when every chapter inside that file is done. */
export function ChapterBadge({ series, from, to }: { series: SeriesKey; from: number; to: number }) {
  const { study } = useStudy();
  let done = 0;
  for (let n = from; n <= to; n++) if (study.done[`be:${series}:${n}`]) done++;
  const total = to - from + 1;
  if (!done) return null;
  return (
    <span className={`ml-2 rounded-full border px-2 py-0.5 text-[11px] ${done === total ? "border-emerald-400/60 text-emerald-300" : "border-slate-500 text-slate-300"}`}>
      {done === total ? "✓ Done" : `${done}/${total} done`}
    </span>
  );
}

/** Home page: jump back to where the learner stopped last (text lesson or Visuals chapter). */
export function ContinueCard() {
  const { study } = useStudy();
  const text = study.last;
  const bird = study.bird;
  const pick = bird && (!text || bird.t >= text.t) ? { href: bird.href, title: bird.title, bird: true } : text ? { href: `${text.href}?resume=1`, title: text.title, bird: false } : null;
  if (!pick) return null;
  const inner = <span>Continue: <span className="font-semibold">{pick.title.replace(/ Bird.s Eye/, " Visuals")}</span> →</span>;
  return pick.bird ? (
    <a href={pick.href} className="mt-3 inline-flex min-h-[48px] max-w-full items-center rounded-3xl bg-slate-800 px-5 py-2 text-slate-100 hover:bg-slate-700">{inner}</a>
  ) : (
    <Link href={pick.href} className="mt-3 inline-flex min-h-[48px] max-w-full items-center rounded-3xl bg-slate-800 px-5 py-2 text-slate-100 hover:bg-slate-700">{inner}</Link>
  );
}
