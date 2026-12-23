import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CatHeader } from "@/components/ui/CatArt";
import { VISUAL_GROUPS, VISUAL_SERIES, seriesOf } from "@/lib/visual-explainers";
import { BASE_PATH } from "@/lib/base-path";
import { SeriesProgress } from "@/components/progress/SeriesProgress";
import { ExplainerGrid } from "@/components/explainers/ExplainerGrid";
import { JsonLd, lessonLd, pageMeta } from "@/lib/seo";

/** A subject page (/explainers/cs-core) lists all of its series; a series page (/explainers/operating-systems) lists one. */
function find(slug: string) {
  const group = VISUAL_GROUPS.find((g) => g.slug === slug);
  if (group) return { slug, name: group.name, cat: group.cat, intro: group.intro, series: seriesOf(slug), siblings: [] };
  const one = VISUAL_SERIES.find((s) => s.page === slug);
  if (!one) return null;
  return { slug, name: one.name, cat: one.cat, intro: one.intro, series: [one], siblings: seriesOf(one.group).filter((s) => s !== one && !s.bonus) };
}

export function generateStaticParams() {
  return Array.from(new Set([...VISUAL_GROUPS.map((g) => g.slug), ...VISUAL_SERIES.map((s) => s.page)])).map((series) => ({ series }));
}

export async function generateMetadata({ params }: { params: Promise<{ series: string }> }): Promise<Metadata> {
  const page = find((await params).series);
  if (!page) return {};
  const total = page.series.reduce((n, s) => n + s.chapters.length, 0);
  return pageMeta({ title: `${page.name}: ${total} visual chapters`, description: `${page.intro} ${total} free visual chapters, no sign up.`, path: `/explainers/${page.slug}`, keywords: page.series.flatMap((s) => [s.name, ...s.chapters.slice(0, 6).map((c) => c.title)]) });
}

export default async function SeriesPage({ params }: { params: Promise<{ series: string }> }) {
  const page = find((await params).series);
  if (!page) notFound();
  const many = page.series.length > 1;
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <CatHeader cat={page.cat} size={170}>
        <h1 className="text-3xl font-bold">{page.name}</h1>
        <p className="mt-2 text-sm opacity-80">{page.intro}</p>
        {many ? (
          <nav aria-label={`${page.name} subjects`} className="mt-4 flex flex-wrap gap-2">
            {page.series.map((s) => (
              <a key={s.key} href={`#${s.page}-${s.key}`} className="rounded-full border border-slate-600 bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-100 hover:border-orange-400">{s.name}</a>
            ))}
          </nav>
        ) : (
          <>
            <SeriesProgress series={page.series[0].key} total={page.series[0].chapters.length} className="mt-2 block" />
            <a href={`${BASE_PATH}/visual/${page.series[0].chapters[0].href}`} className="mt-4 inline-block rounded-full bg-orange-400 px-5 py-2.5 text-sm font-semibold text-slate-900 hover:bg-orange-300">
              Start chapter 1
            </a>
          </>
        )}
      </CatHeader>
      {page.series.map((s) => (
        <section key={s.key} id={`${s.page}-${s.key}`} aria-label={s.name} className="mt-8 scroll-mt-32">
          {many && (
            <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold">{s.name}</h2>
                <SeriesProgress series={s.key} total={s.chapters.length} />
              </div>
              {!s.bonus && (
                <a href={`${BASE_PATH}/visual/${s.chapters[0].href}`} className="rounded-full bg-orange-400 px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-orange-300">Start chapter 1</a>
              )}
            </div>
          )}
          <ExplainerGrid series={s} />
        </section>
      ))}
      {page.siblings.length > 0 && (
        <nav aria-label="More in this subject" className="mt-10 flex flex-wrap gap-2 border-t border-slate-800 pt-6">
          {page.siblings.map((s) => (
            <Link key={s.key} href={`/explainers/${s.page}`} className="rounded-full border border-slate-600 bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-100 hover:border-orange-400">{s.name}</Link>
          ))}
        </nav>
      )}
      <JsonLd data={lessonLd({ name: `${page.name} visuals`, description: page.intro, path: `/explainers/${page.slug}`, section: "Visuals", sectionPath: "/explainers" })} />
    </main>
  );
}
