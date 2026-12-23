import type { VisualSeries } from "@/lib/visual-explainers";
import { ChapterBadge } from "@/components/progress/SeriesProgress";
import { BASE_PATH } from "@/lib/base-path";
import { TopicCard } from "@/components/ui/TopicCard";

/** Chapter cards for one series. Each opens the static visual page at that chapter. */
export function ExplainerGrid({ series }: { series: VisualSeries }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {series.chapters.map((c) => (
        <TopicCard
          key={c.n}
          plain
          href={`${BASE_PATH}/visual/${c.href}`}
          eyebrow={series.bonus ? "Bonus chapter" : `Chapter ${c.n}`}
          meta={<ChapterBadge series={series.key} n={c.n} />}
          title={c.title}
          blurb={c.blurb}
        />
      ))}
    </div>
  );
}
