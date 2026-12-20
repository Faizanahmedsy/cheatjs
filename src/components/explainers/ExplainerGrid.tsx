import { VISUAL_EXPLAINERS, explainerRange } from "@/lib/visual-explainers";
import { ChapterBadge } from "@/components/progress/SeriesProgress";
import { BASE_PATH } from "@/lib/base-path";
import { TopicCard } from "@/components/ui/TopicCard";

/** Chapter cards for one series. Opens the static visual page for each chapter. */
export function ExplainerGrid({ series }: { series: string }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {VISUAL_EXPLAINERS.filter((v) => v.series === series).map((v) => {
        const r = explainerRange(v);
        return (
          <TopicCard
            key={v.slug}
            plain
            href={`${BASE_PATH}/visual/${v.slug}`}
            eyebrow={<>{v.chapter}{v.minutes ? ` · about ${v.minutes} min` : ""}</>}
            meta={r && !v.slug.startsWith("how-ai") ? <ChapterBadge series={r.series} from={r.from} to={r.to} /> : null}
            title={v.title}
            blurb={v.blurb}
          />
        );
      })}
    </div>
  );
}
