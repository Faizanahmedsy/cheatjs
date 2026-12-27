import { CatHeader } from "@/components/ui/CatArt";
import type { BilluName } from "@/lib/billu-art";
import { TopicCard } from "@/components/ui/TopicCard";

export interface IndexTopic {
  href: string;
  title: string;
  blurb: string;
  group: string;
  steps: number;
}

/** The first page of every In-Depth Visuals (DSA, AI & ML, AWS): choose a topic. */
export function LessonIndex({ topics, title, intro, cat }: { topics: IndexTopic[]; title: string; intro: string; cat: BilluName }) {
  const groups: { name: string; items: { t: IndexTopic; n: number }[] }[] = [];
  topics.forEach((t, i) => {
    const g = groups[groups.length - 1];
    if (g && g.name === t.group) g.items.push({ t, n: i + 1 });
    else groups.push({ name: t.group, items: [{ t, n: i + 1 }] });
  });
  return (
    <main className="mx-auto max-w-5xl px-4 py-10 text-slate-50 md:px-8">
      <CatHeader cat={cat}>
        <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-2 text-slate-400">{intro}</p>
      </CatHeader>
      {groups.map((g) => (
        <section key={g.name} className="mt-8">
          <h2 className="mb-3 text-lg font-semibold">{g.name}</h2>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {g.items.map(({ t, n }) => (
              <TopicCard key={t.href} href={t.href} eyebrow={`Topic ${n}`} meta={`${t.steps} steps`} title={t.title} blurb={t.title.toLowerCase().startsWith(t.blurb.toLowerCase()) ? undefined : t.blurb} />
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
