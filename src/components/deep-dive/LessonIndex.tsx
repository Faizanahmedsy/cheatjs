import type { Lesson } from "@/lib/deep-dive/types";
import { CatHeader } from "@/components/ui/CatArt";
import type { BilluName } from "@/lib/billu-art";
import { TopicCard } from "@/components/ui/TopicCard";

export function LessonIndex({ lessons, base, title, intro, cat }: { lessons: Lesson[]; base: string; title: string; intro: string; cat?: BilluName }) {
  const groups: { name: string; items: { l: Lesson; i: number }[] }[] = [];
  lessons.forEach((l, i) => {
    const g = groups[groups.length - 1];
    if (g && g.name === l.group) g.items.push({ l, i });
    else groups.push({ name: l.group, items: [{ l, i }] });
  });
  return (
    <main className="mx-auto max-w-4xl px-4 py-10 text-lab-text">
      <CatHeader cat={cat ?? "books"}>
        <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-2 text-lab-muted">{intro}</p>
      </CatHeader>
      {groups.map((g) => (
        <section key={g.name} className="mt-8">
          <h2 className="mb-3 px-1 text-[12px] font-semibold uppercase tracking-wide text-lab-accent">{g.name}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {g.items.map(({ l, i }) => (
              <TopicCard key={l.slug} href={`${base}/${l.slug}`} eyebrow={`Lesson ${i + 1}`} meta={`${l.steps.length} steps`} title={l.title} blurb={l.blurb} />
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
