import GithubSlugger from "github-slugger";
import { cheatsheets, type Snippet } from "@/lib/cheatsheets";
import { buildCards, cleanTopic, plain } from "@/lib/flashcards";
import { extractToc, notionToMarkdown } from "@/lib/aws-v2/convert";
import { loadPage } from "@/lib/aws-v2/notion";
import { ALL_TRACKS, hrefFor } from "@/lib/aws-v2/pages";
import { TOPICS } from "@/data/interview-quiz/types";
import { loadTopic } from "@/lib/interview-quiz/loader";
import { VISUAL_SERIES } from "@/lib/visual-explainers";
import { ALL_PROBLEMS } from "@/lib/visualizer/catalog";

export const revalidate = 3600;
export const dynamic = "force-static";

type Entry = { t: string; s: string; h: string; k: string; x?: string };

export async function GET() {
  const entries: Entry[] = [];

  // Cheatsheets
  for (const cat of cheatsheets) {
    const base = `/javascript?category=${encodeURIComponent(cat.name)}`;
    const add = (sn: Snippet, sub?: string, href = base) =>
      entries.push({
        t: sn.title,
        s: sub ? `${cat.name} › ${sub}` : cat.name,
        h: href,
        k: "Cheatsheet",
        x: sn.description.slice(0, 220),
      });
    cat.snippets?.forEach((sn) => add(sn));
    cat.subCategories?.forEach((sub) => {
      const param = cat.name === "DSA" ? "dsa" : cat.name === "React" ? "level" : "";
      const href = param ? `${base}&${param}=${encodeURIComponent(sub.name)}` : base;
      sub.snippets?.forEach((sn) => add(sn, sub.name, href));
      sub.sections?.forEach((sec) => sec.snippets.forEach((sn) => add(sn, `${sub.name} › ${sec.heading}`, href)));
    });
  }

  // Visual chapters, DSA questions and interview question pages
  for (const v of VISUAL_SERIES) for (const c of v.chapters) entries.push({ t: c.title, s: `${v.name} visuals`, h: `/visual/${c.href}`, k: "Visual", x: c.blurb });
  for (const p of ALL_PROBLEMS) entries.push({ t: p.title, s: p.group, h: `/visualizer?problem=${p.id}`, k: "DSA question", x: p.statement.replace(/`/g, "") });
  for (const t of TOPICS) for (const q of await loadTopic(t.id)) entries.push({ t: q.question.replace(/[`*]/g, ""), s: t.label, h: `/interview-questions/${t.id}#${q.id}`, k: "Question", x: q.explanation.shortAnswer.replace(/[`*]/g, "") });

  // Notion study pages
  for (const track of ALL_TRACKS) {
    for (const page of track.pages) {
      const href = hrefFor(page.slug, track);
      entries.push({ t: page.title, s: track.shortLabel, h: href, k: "Study", x: page.blurb });
      let md = "";
      try {
        md = notionToMarkdown((await loadPage(page, track)).markdown, track);
      } catch {
        continue;
      }
      const toc = extractToc(md, new GithubSlugger());
      for (const item of toc) {
        entries.push({ t: plain(item.text), s: `${track.shortLabel} › ${page.title}`, h: `${href}#${item.id}`, k: "Section" });
      }
      if (page.slug === "home") continue;
      for (const c of buildCards(md, track, page)) {
        if (c.kind !== "term") continue;
        const topicItem = toc.find((i) => cleanTopic(i.text) === c.topic);
        const term = /^What does "(.*)" mean\?$/.exec(c.front)?.[1] ?? c.front;
        entries.push({
          t: term,
          s: `${track.shortLabel} › ${c.topic}`,
          h: topicItem ? `${href}#${topicItem.id}` : href,
          k: "Term",
          x: c.back,
        });
      }
    }
  }

  return Response.json(entries, { headers: { "Cache-Control": "public, max-age=300, s-maxage=3600" } });
}
