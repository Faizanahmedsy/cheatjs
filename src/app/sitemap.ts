import type { MetadataRoute } from "next";
import { AWS_TRACK, CS_CORE_TRACK, DSA_COURSE_TRACK, GENAI_TRACK, SYSTEM_DESIGN_TRACK } from "@/lib/aws-v2/pages";
import { LESSONS } from "@/lib/deep-dive/lessons";
import { AWS_LESSONS } from "@/lib/deep-dive/aws";
import { TOPIC_IDS } from "@/data/interview-quiz/types";
import { ALL_PROBLEMS } from "@/lib/visualizer/catalog";
import { absolute } from "@/lib/seo";
import { VISUAL_GROUPS, VISUAL_PAGES, VISUAL_SERIES } from "@/lib/visual-explainers";

/**
 * Served at ustadbillu.in/class/sitemap.xml. Crawlers find it through the
 * "Sitemap:" line in the main site's root robots.txt (ustadbillu-site repo);
 * they never read /class/robots.txt.
 * No lastModified: there is no reliable per-page date, and a fake "now" on every
 * build teaches search engines to ignore the field.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const main = ["/", "/visualizer", "/dsa", "/gen-ai", "/system-design", "/dsa-course", "/cs-core", "/ai-engineering/visual-lab", "/aws-saa-v2", "/aws-lab", "/aws-saa-practice", "/deep-dive", "/javascript", "/interview-quiz", "/quiz-room", "/interview-questions", "/dsa-questions", "/flashcards", "/explainers", ...new Set([...VISUAL_GROUPS.map((g) => g.slug), ...VISUAL_SERIES.filter((v) => !v.bonus).map((v) => v.page)].map((x) => `/explainers/${x}`)), "/app"];
  const visuals = VISUAL_PAGES.map((v) => `/visual/${v}`);
  const articles = [
    ...AWS_TRACK.pages.filter((p) => p.slug !== "home").map((p) => `/aws-saa-v2/${p.slug}`),
    ...GENAI_TRACK.pages.filter((p) => p.slug !== "home").map((p) => `/gen-ai/${p.slug}`),
    ...SYSTEM_DESIGN_TRACK.pages.filter((p) => p.slug !== "home").map((p) => `${SYSTEM_DESIGN_TRACK.base}/${p.slug}`),
    ...DSA_COURSE_TRACK.pages.filter((p) => p.slug !== "home").map((p) => `${DSA_COURSE_TRACK.base}/${p.slug}`),
    ...CS_CORE_TRACK.pages.filter((p) => p.slug !== "home").map((p) => `${CS_CORE_TRACK.base}/${p.slug}`),
  ];
  const lessons = [...LESSONS.map((l) => `/deep-dive/${l.slug}`), ...AWS_LESSONS.map((l) => `/aws-lab/${l.slug}`)];
  const questions = [...TOPIC_IDS.map((t) => `/interview-questions/${t}`), ...ALL_PROBLEMS.map((p) => `/dsa-questions/${p.id}`)];
  return [
    ...main.map((path, i) => ({ url: absolute(path), changeFrequency: "weekly" as const, priority: i === 0 ? 1 : 0.8 })),
    ...visuals.map((path) => ({ url: absolute(path), changeFrequency: "monthly" as const, priority: 0.7 })),
    ...articles.map((path) => ({ url: absolute(path), changeFrequency: "monthly" as const, priority: 0.6 })),
    ...questions.map((path) => ({ url: absolute(path), changeFrequency: "monthly" as const, priority: 0.6 })),
    ...lessons.map((path) => ({ url: absolute(path), changeFrequency: "monthly" as const, priority: 0.6 })),
  ];
}
