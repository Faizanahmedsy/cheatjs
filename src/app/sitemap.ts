import type { MetadataRoute } from "next";
import { AWS_TRACK, CS_CORE_TRACK, DSA_COURSE_TRACK, GENAI_TRACK, SYSTEM_DESIGN_TRACK } from "@/lib/aws-v2/pages";
import { LESSONS } from "@/lib/deep-dive/lessons";
import { AWS_LESSONS } from "@/lib/deep-dive/aws";
import { absolute } from "@/lib/seo";

/**
 * Served at ustadbillu.in/class/sitemap.xml. Crawlers find it through the
 * "Sitemap:" line in the main site's root robots.txt (ustadbillu-site repo);
 * they never read /class/robots.txt.
 * No lastModified: there is no reliable per-page date, and a fake "now" on every
 * build teaches search engines to ignore the field.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const main = ["/", "/visualizer", "/dsa", "/gen-ai", "/system-design", "/dsa-course", "/cs-core", "/ai-engineering/visual-lab", "/aws-saa-v2", "/aws-lab", "/aws-saa-practice", "/deep-dive", "/javascript", "/interview-quiz", "/flashcards", "/explainers", "/explainers/ai-ml", "/explainers/backend", "/explainers/dsa", "/explainers/aws", "/explainers/cs-core", "/app"];
  const visuals = ["aiml-a-foundations", "aiml-b-classic", "aiml-c-deep", "aiml-d-language", "aiml-e-shipping", "backend-1-request", "backend-2-8", "backend-9-12", "how-ai-learns", "dsa-birds-eye", "aws-birds-eye", "cs-birds-eye"].map((v) => `/visual/${v}`);
  const articles = [
    ...AWS_TRACK.pages.filter((p) => p.slug !== "home").map((p) => `/aws-saa-v2/${p.slug}`),
    ...GENAI_TRACK.pages.filter((p) => p.slug !== "home").map((p) => `/gen-ai/${p.slug}`),
    ...SYSTEM_DESIGN_TRACK.pages.filter((p) => p.slug !== "home").map((p) => `${SYSTEM_DESIGN_TRACK.base}/${p.slug}`),
    ...DSA_COURSE_TRACK.pages.filter((p) => p.slug !== "home").map((p) => `${DSA_COURSE_TRACK.base}/${p.slug}`),
    ...CS_CORE_TRACK.pages.filter((p) => p.slug !== "home").map((p) => `${CS_CORE_TRACK.base}/${p.slug}`),
  ];
  const lessons = [...LESSONS.map((l) => `/deep-dive/${l.slug}`), ...AWS_LESSONS.map((l) => `/aws-lab/${l.slug}`)];
  return [
    ...main.map((path, i) => ({ url: absolute(path), changeFrequency: "weekly" as const, priority: i === 0 ? 1 : 0.8 })),
    ...visuals.map((path) => ({ url: absolute(path), changeFrequency: "monthly" as const, priority: 0.7 })),
    ...articles.map((path) => ({ url: absolute(path), changeFrequency: "monthly" as const, priority: 0.6 })),
    ...lessons.map((path) => ({ url: absolute(path), changeFrequency: "monthly" as const, priority: 0.6 })),
  ];
}
