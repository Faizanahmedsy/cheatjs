import type { Metadata } from "next";
import Link from "next/link";
import { CatHeader } from "@/components/ui/CatArt";
import { ALL_PROBLEMS, groupsForLevel } from "@/lib/visualizer/catalog";
import { LEVELS } from "@/lib/visualizer/problem-types";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: `${ALL_PROBLEMS.length} DSA questions with simple solutions`,
  description: `${ALL_PROBLEMS.length} DSA questions from easy loops to dynamic programming. Each has the idea in plain words, the code, the time and space cost, and a visual that runs it line by line. Free, no sign up.`,
  path: "/dsa-questions",
  keywords: ["DSA questions", "LeetCode solutions explained", "Two Sum solution", "DSA questions for interview", "NeetCode 150"],
});

export default function DsaQuestionsPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <CatHeader cat="billu-books">
        <h1 className="text-3xl font-bold">DSA questions with simple solutions</h1>
        <p className="mt-2 text-sm opacity-80">{ALL_PROBLEMS.length} questions. Read the idea first, then run the code line by line.</p>
      </CatHeader>
      {LEVELS.map((l) => (
        <section key={l.id} aria-labelledby={`l-${l.id}`} className="mt-8">
          <h2 id={`l-${l.id}`} className="text-xl font-semibold">{l.label}</h2>
          <p className="text-sm text-slate-400">{l.blurb}</p>
          {groupsForLevel(l.id).map(({ group, problems }) => (
            <div key={group} className="mt-5">
              <h3 className="mb-2 text-sm font-semibold text-slate-300">{group.replace("Pre-DSA · ", "")}</h3>
              <ul className="flex flex-wrap gap-2">
                {problems.map((p) => (
                  <li key={p.id}>
                    <Link href={`/dsa-questions/${p.id}`} className="inline-flex min-h-[40px] items-center rounded-full border border-slate-600 bg-slate-800 px-4 text-sm text-slate-100 hover:border-orange-400">{p.title}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      ))}
    </main>
  );
}
