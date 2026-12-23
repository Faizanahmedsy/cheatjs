"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MOCK_TRACKS } from "@/data/interview-quiz/mock-prompts";
import type { Level } from "@/data/exam-papers/types";
import { loadMocks, type MockResult } from "@/lib/interview-quiz/mock";
import { load, type Store } from "@/components/exam-paper/storage";

const day = (t: number) => new Date(t).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

/** Last mock interviews and best exam paper scores. Shows nothing until there is a result. */
export function PracticeResults({ papers: all }: { papers: { id: Level; label: string }[] }) {
  const [mocks, setMocks] = useState<MockResult[]>([]);
  const [best, setBest] = useState<Store["best"]>({});
  useEffect(() => {
    const sync = () => { setMocks(loadMocks()); setBest(load("saa-c03").best); };
    sync();
    window.addEventListener("viz-progress", sync);
    return () => window.removeEventListener("viz-progress", sync);
  }, []);
  const papers = all.filter((l) => best[l.id]);
  if (!mocks.length && !papers.length) return null;
  return (
    <section aria-labelledby="results-h" className="mb-10 rounded-xl border border-slate-700/60 bg-slate-800/40 p-4">
      <h2 id="results-h" className="mb-3 font-headline text-lg font-bold text-slate-100">Mock interviews and exam papers</h2>
      <div className="grid gap-5 md:grid-cols-2">
        {mocks.length > 0 && (
          <div>
            <Link href="/interview-quiz" className="text-sm font-semibold text-slate-200 hover:text-orange-300">Mock interviews</Link>
            <ul className="mt-2 space-y-1.5 text-sm text-slate-300">
              {mocks.slice(0, 6).map((m) => (
                <li key={m.at} className="flex justify-between gap-3">
                  <span>{MOCK_TRACKS.find((t) => t.id === m.track)?.title ?? m.track}</span>
                  <span className="shrink-0 text-slate-400">{m.correct}/{m.total} · {day(m.at)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {papers.length > 0 && (
          <div>
            <Link href="/aws-saa-practice" className="text-sm font-semibold text-slate-200 hover:text-orange-300">AWS papers, best score</Link>
            <ul className="mt-2 space-y-1.5 text-sm text-slate-300">
              {papers.map((l) => {
                const b = best[l.id]!;
                return (
                  <li key={l.id} className="flex justify-between gap-3">
                    <span>{l.label}</span>
                    <span className="shrink-0 text-slate-400">{b.right}/{b.total} · {Math.round((b.right / b.total) * 100)}%</span>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
