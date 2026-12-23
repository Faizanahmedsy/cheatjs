"use client";

import type { VisualSeries } from "@/lib/visual-explainers";
import { BASE_PATH } from "@/lib/base-path";
import { SeriesProgress } from "@/components/progress/SeriesProgress";
import { useStudy } from "@/lib/study";

/** One series on the Visuals page: a start button and every chapter as a link. */
export function SeriesCard({ series, as: H = "h2" }: { series: VisualSeries; as?: "h2" | "h3" }) {
  const { study } = useStudy();
  return (
    <div className="rounded-3xl border border-slate-700/70 bg-slate-900/60 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <H className="text-xl font-semibold text-slate-50">{series.name}</H>
          <SeriesProgress series={series.key} total={series.chapters.length} />
        </div>
        {!series.bonus && (
          <a href={`${BASE_PATH}/visual/${series.chapters[0].href}`} className="rounded-full bg-orange-400 px-5 py-2 text-sm font-semibold text-slate-900 hover:bg-orange-300">Start chapter 1</a>
        )}
      </div>
      <ol className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {series.chapters.map((c) => {
          const done = !!study.done[`be:${series.key}:${c.n}`];
          return (
            <li key={c.n}>
              <a href={`${BASE_PATH}/visual/${c.href}`} className="flex min-h-[48px] items-center gap-3 rounded-2xl border border-slate-700 bg-slate-800 px-3 py-2 text-sm font-medium leading-snug text-slate-100 hover:border-orange-400">
                <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-semibold ${done ? "bg-emerald-400 text-slate-900" : "bg-slate-700 text-slate-200"}`}>{done ? "✓" : c.n}</span>
                <span>{c.title}{done ? <span className="sr-only"> (done)</span> : null}</span>
              </a>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
