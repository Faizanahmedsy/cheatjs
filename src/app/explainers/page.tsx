import type { Metadata } from "next";
import { CatHeader } from "@/components/ui/CatArt";
import { VISUAL_CHAPTER_TOTAL, VISUAL_GROUPS, seriesOf } from "@/lib/visual-explainers";
import { SeriesCard } from "@/components/explainers/SeriesCard";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Simple visual explainers for DSA, system design, AI, JavaScript, OS, networks and AWS",
  description: `${VISUAL_CHAPTER_TOTAL} free visual chapters for DSA, system design, AI and ML, JavaScript, React, operating systems, computer networks, DBMS, OOP and AWS. Simple first, then technical, then what to say in the interview. No sign up.`,
  path: "/explainers",
  keywords: ["visual explainers", "operating systems visual", "computer networks visual", "system design visual", "learn DSA visually"],
});

export default function ExplainersPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <CatHeader cat="billu-books">
        <h1 className="text-3xl font-bold">Visuals</h1>
        <p className="mt-2 text-sm opacity-80">
          Start here. Each chapter begins with a moving picture and an everyday example, then gives the technical version and a line to say in the interview.
        </p>
      </CatHeader>
      <nav aria-label="Subjects" className="mt-6 flex flex-wrap gap-2">
        {VISUAL_GROUPS.map((g) => (
          <a key={g.slug} href={`#${g.slug}`} className="rounded-full border border-slate-600 bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-100 hover:border-orange-400">{g.name}</a>
        ))}
      </nav>
      {VISUAL_GROUPS.map((g) => {
        const series = seriesOf(g.slug);
        const only = series.length === 1;
        return (
          <section key={g.slug} id={g.slug} aria-label={g.name} className="mt-8 scroll-mt-20">
            {!only && <h2 className="mb-3 text-2xl font-semibold">{g.name}</h2>}
            <div className="grid gap-4">
              {series.map((s) => <SeriesCard key={s.key} series={s} as={only ? "h2" : "h3"} />)}
            </div>
          </section>
        );
      })}
    </main>
  );
}
