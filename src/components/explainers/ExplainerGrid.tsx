import { VISUAL_EXPLAINERS, explainerRange } from "@/lib/visual-explainers";
import { ChapterBadge } from "@/components/progress/SeriesProgress";
import { BASE_PATH } from "@/lib/base-path";

/** Chapter cards for one series. Opens the static visual page for each chapter. */
export function ExplainerGrid({ series }: { series: string }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {VISUAL_EXPLAINERS.filter((v) => v.series === series).map((v) => (
        <a
          key={v.slug}
          href={`${BASE_PATH}/visual/${v.slug}`}
          className="block rounded-2xl border border-white/15 bg-white/5 p-5 transition hover:border-white/40 hover:bg-white/10"
        >
          <div className="text-xs opacity-70">{v.chapter}{v.minutes ? ` · about ${v.minutes} min` : ""}{(() => { const r = explainerRange(v); return r && !v.slug.startsWith("how-ai") ? <ChapterBadge series={r.series} from={r.from} to={r.to} /> : null; })()}</div>
          <div className="mt-1 text-xl font-semibold">{v.title}</div>
          <p className="mt-2 text-sm opacity-80">{v.blurb}</p>
          <span className="mt-3 inline-block text-sm font-semibold">Open →</span>
        </a>
      ))}
    </div>
  );
}
