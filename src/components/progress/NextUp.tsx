"use client";

import Link from "next/link";
import { Bookmark } from "lucide-react";
import { useStudy } from "@/lib/study";
import { ContinueCard, DueToday } from "./SeriesProgress";

/** My progress page: go on where you stopped, repeat cards that are due, open a bookmark. */
export function NextUp() {
  const { study } = useStudy();
  const marks = Object.entries(study.marks).sort((a, b) => b[1].t - a[1].t);
  return (
    <div className="mb-8 empty:hidden">
      <div className="flex flex-wrap gap-3 empty:hidden">
        <ContinueCard className="" />
        <DueToday className="" />
      </div>
      {marks.length ? (
        <section aria-labelledby="marks-h" className="mt-6">
          <h2 id="marks-h" className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-slate-300"><Bookmark className="h-4 w-4" aria-hidden="true" /> Bookmarks</h2>
          <ul className="flex flex-wrap gap-2 text-sm">
            {marks.map(([k, m]) => (
              <li key={k}><Link href={m.href} className="inline-flex min-h-[40px] items-center rounded-full border border-slate-600 bg-slate-800 px-4 text-slate-100 hover:border-orange-400">{m.title}</Link></li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
