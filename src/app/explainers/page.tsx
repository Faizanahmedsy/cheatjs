import type { Metadata } from "next";
import { CatHeader } from "@/components/ui/CatArt";
import Link from "next/link";
import { EXPLAINER_SERIES } from "@/lib/visual-explainers";
import { BASE_PATH } from "@/lib/base-path";
import { SeriesProgress } from "@/components/progress/SeriesProgress";
import { ExplainerGrid } from "@/components/explainers/ExplainerGrid";

export const metadata: Metadata = {
  title: "Simple visual explainers for DSA, AI, ML, backend and AWS (Bird's Eye)",
  description: "Free, simple visual explainers for DSA, AI and ML, backend, system design and AWS, shown with moving pictures. Simple first, then technical, then what to say in the interview. No sign up.",
};

export default function ExplainersPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <CatHeader cat="billu-books">
        <h1 className="text-3xl font-bold">Bird's Eye</h1>
        <p className="mt-2 text-sm opacity-80">
          Start here. Scroll to learn: each chapter begins with a simple picture and analogy, then gives the technical version and a line to say in the interview.
        </p>
      </CatHeader>
      {EXPLAINER_SERIES.map((s) => (
        <section key={s.slug} className="mt-8">
          <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold">{s.title}</h2>
              <p className="text-sm opacity-70">{s.intro}</p>
              <SeriesProgress series={s.key} total={s.chapters} />
            </div>
            <a href={`${BASE_PATH}/visual/${s.start}`} className="rounded-full bg-orange-400 px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-orange-300">
              Start chapter 1
            </a>
          </div>
          <ExplainerGrid series={s.series} />
        </section>
      ))}
      <p className="mt-10 text-sm opacity-70">
        <Link href="/">Back to Billu Class</Link>
      </p>
    </main>
  );
}
