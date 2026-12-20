"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { resetAllProgress, resetPrefixes, useStudy } from "@/lib/study";
import { PROGRESS_ROWS as BASE_ROWS, countDone } from "@/lib/progress-rows";
import { loadTopics } from "@/lib/interview-quiz/loader";
import { TOPIC_IDS } from "@/data/interview-quiz/types";

/** One place that shows how far the learner is in every part of Billu Class, with reset. */
export function ProgressOverview() {
  const { study } = useStudy();
  const [tick, setTick] = useState(0);
  const [confirmAll, setConfirmAll] = useState(false);
  // The DSA problem list lives in an older store that does not emit the study event.
  useEffect(() => {
    const bump = () => setTick((t) => t + 1);
    window.addEventListener("viz-progress", bump);
    return () => window.removeEventListener("viz-progress", bump);
  }, []);
  void tick;
  const [quizTotal, setQuizTotal] = useState(0);
  useEffect(() => {
    let live = true;
    loadTopics(TOPIC_IDS).then((q) => live && setQuizTotal(q.length)).catch(() => {});
    return () => {
      live = false;
    };
  }, []);
  const PROGRESS_ROWS = BASE_ROWS.filter((r) => r.custom !== "quiz" || quizTotal > 0).map((r) => (r.custom === "quiz" ? { ...r, total: quizTotal } : r));
  const keys = Object.keys(study.done);
  const groups = Array.from(new Set(PROGRESS_ROWS.map((r) => r.group)));
  const totals = PROGRESS_ROWS.reduce((a, r) => ({ done: a.done + countDone(r, keys), total: a.total + r.total }), { done: 0, total: 0 });
  const overall = totals.total ? Math.round((totals.done / totals.total) * 100) : 0;

  return (
    <section aria-label="Progress across Billu Class" className="mb-10 rounded-xl border border-slate-700/60 bg-slate-800/40 p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-headline text-lg font-bold text-slate-100">Your progress</h2>
        <span className="text-sm text-slate-400">{totals.done} of {totals.total} done · {overall}%</span>
      </div>
      <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-700" role="progressbar" aria-valuenow={overall} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-full rounded-full bg-emerald-400 transition-[width]" style={{ width: `${overall}%` }} />
      </div>

      <div className="mt-5 grid gap-5 md:grid-cols-2">
        {groups.map((g) => (
          <div key={g}>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">{g}</p>
            <ul className="space-y-3">
              {PROGRESS_ROWS.filter((r) => r.group === g).map((r) => {
                const done = countDone(r, keys);
                const pct = r.total ? Math.round((done / r.total) * 100) : 0;
                return (
                  <li key={r.id}>
                    <div className="flex items-baseline justify-between gap-2 text-sm">
                      <Link href={r.href} className="font-medium text-slate-200 hover:text-cyan-300">{r.label}</Link>
                      <span className="shrink-0 text-slate-400">
                        {done}/{r.total}
                        {done > 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              if (window.confirm(`Reset progress for "${r.label}"?`)) resetPrefixes([r.prefix], r.legacy ? [r.legacy] : []);
                            }}
                            className="ml-2 text-xs text-slate-500 underline hover:text-slate-300"
                          >
                            Reset
                          </button>
                        )}
                      </span>
                    </div>
                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-700" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
                      <div className="h-full rounded-full bg-emerald-400 transition-[width]" style={{ width: `${pct}%` }} />
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-slate-700/60 pt-4 text-sm">
        {confirmAll ? (
          <>
            <span className="text-slate-300">Reset everything, including bookmarks and flashcards?</span>
            <button type="button" onClick={() => { resetAllProgress(); setConfirmAll(false); }} className="rounded-lg bg-rose-500 px-3 py-1.5 font-semibold text-white">Yes, reset all</button>
            <button type="button" onClick={() => setConfirmAll(false)} className="rounded-lg border border-slate-600 px-3 py-1.5 text-slate-200">Cancel</button>
          </>
        ) : (
          <button type="button" onClick={() => setConfirmAll(true)} className="rounded-lg border border-slate-600 px-3 py-1.5 text-slate-300 hover:border-rose-400 hover:text-rose-300">Reset all progress</button>
        )}
        <span className="text-xs text-slate-500">Saved in this browser only.</span>
      </div>
    </section>
  );
}
