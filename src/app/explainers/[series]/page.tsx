import type { Metadata } from "next";
import { CatHeader } from "@/components/ui/CatArt";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EXPLAINER_SERIES } from "@/lib/visual-explainers";
import { BASE_PATH } from "@/lib/base-path";
import { SeriesProgress } from "@/components/progress/SeriesProgress";
import { ExplainerGrid } from "@/components/explainers/ExplainerGrid";

export function generateStaticParams() {
  return EXPLAINER_SERIES.map((s) => ({ series: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ series: string }> }): Promise<Metadata> {
  const { series } = await params;
  const s = EXPLAINER_SERIES.find((x) => x.slug === series);
  return s ? { title: `${s.title}: simple visual explainer`, description: `${s.intro} Free, no sign up.` } : {};
}

export default async function SeriesPage({ params }: { params: Promise<{ series: string }> }) {
  const { series } = await params;
  const s = EXPLAINER_SERIES.find((x) => x.slug === series);
  if (!s) notFound();
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <CatHeader cat={s.slug === "ai-ml" ? "ai-ml" : "system-design"} size={170}>
        <h1 className="text-3xl font-bold">{s.title}</h1>
        <p className="mt-2 text-sm opacity-80">{s.intro}</p>
        <SeriesProgress series={s.slug === "ai-ml" ? "aiml" : "backend"} total={s.chapters} className="mt-2 block" />
        <a href={`${BASE_PATH}/visual/${s.start}`} className="mt-4 inline-block rounded-full bg-orange-400 px-5 py-2.5 text-sm font-semibold text-slate-900 hover:bg-orange-300">
          Start chapter 1
        </a>
      </CatHeader>
      <div className="mt-8">
        <ExplainerGrid series={s.series} />
      </div>
      <p className="mt-10 text-sm opacity-70">
        <Link href="/explainers">All Bird's Eye series</Link>
      </p>
    </main>
  );
}
