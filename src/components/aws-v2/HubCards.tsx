import { TopicCard } from "@/components/ui/TopicCard";
import { computeStats } from "@/lib/aws-v2/convert";
import { loadPage } from "@/lib/aws-v2/notion";
import { AWS_TRACK, hrefFor, type Track } from "@/lib/aws-v2/pages";

export async function HubCards({ track = AWS_TRACK }: { track?: Track }) {
  const pages = track.pages.filter((p) => p.slug !== "home");
  const stats = await Promise.all(
    pages.map(async (p) => computeStats((await loadPage(p, track)).markdown))
  );

  return (
    <section aria-label="Study hub" className="mb-10">
      <h2 className="mb-4 text-xl font-semibold text-lab-text">Study hub</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {pages.map((p, i) => {
          const s = stats[i];
          const isDomain = p.group === "Domains" || p.group === "Parts";
          return (
            <TopicCard
              key={p.slug}
              href={hrefFor(p.slug, track)}
              eyebrow={track.plain ? p.group : `${p.icon ?? ""} ${p.group ?? ""}`.trim()}
              meta={p.weight || null}
              title={p.title}
              blurb={p.blurb}
              cta={isDomain && s.topics ? `${s.topics} topics · Open` : "Open"}
            />
          );
        })}
      </div>
    </section>
  );
}
