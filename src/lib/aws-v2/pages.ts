import awsPagesJson from "../../../content/aws-v2/pages.json";
import genAiPagesJson from "../../../content/gen-ai/pages.json";
import systemDesignPagesJson from "../../../content/system-design/pages.json";
import dsaCoursePagesJson from "../../../content/dsa-course/pages.json";
import csCorePagesJson from "../../../content/cs-core/pages.json";

export type V2Page = {
  slug: string;
  /** Notion page behind it. Empty for pages written straight into the repo (content/<dir>/<slug>.md). */
  notionId: string;
  title: string;
  subtitle: string;
  icon: string;
  blurb: string;
  group: string;
  weight?: string;
  snapshotEditedAt: string;
};

export type Track = {
  id: "aws" | "gen-ai" | "system-design" | "dsa-course" | "cs-core";
  base: string;
  dir: string;
  label: string;
  shortLabel: string;
  groups: readonly string[];
  unitName: "Domain" | "Part" | "Module" | "Lesson";
  backHref: string;
  backLabel: string;
  /** The hands-on lab for this subject, linked at the top of the notes menu. */
  lab: { label: string; href: string };
  /** Show this track without emoji: no page icons, and an emoji-free home page. */
  plain?: boolean;
  pages: V2Page[];
};

export const AWS_TRACK: Track = {
  id: "aws",
  base: "/aws-saa-v2",
  dir: "aws-v2",
  label: "AWS SAA-C03 · v2",
  shortLabel: "AWS SAA v2",
  groups: ["Start here", "Domains", "Reference"],
  unitName: "Domain",
  backHref: "/aws-saa",
  lab: { label: "Open the AWS In-Depth Visuals", href: "/aws-lab" },
  backLabel: "← Original AWS cheat sheets (v1)",
  pages: awsPagesJson as V2Page[],
};

export const GENAI_TRACK: Track = {
  id: "gen-ai",
  base: "/gen-ai",
  dir: "gen-ai",
  label: "Generative AI Mastery",
  shortLabel: "Gen AI",
  groups: ["Start here", "Parts", "Reference"],
  unitName: "Part",
  backHref: "/ai-engineering",
  lab: { label: "Open the AI & ML In-Depth Visuals", href: "/ai-engineering/visual-lab" },
  backLabel: "← AI Engineering cheat sheets",
  plain: true,
  pages: genAiPagesJson as V2Page[],
};

export const SYSTEM_DESIGN_TRACK: Track = {
  id: "system-design",
  base: "/system-design",
  dir: "system-design",
  label: "Backend and System Design",
  shortLabel: "System Design",
  groups: ["Start here", "Modules"],
  unitName: "Module",
  backHref: "/",
  lab: { label: "Open the AWS In-Depth Visuals", href: "/aws-lab" },
  backLabel: "← Billu Class home",
  plain: true,
  pages: systemDesignPagesJson as V2Page[],
};

export const DSA_COURSE_TRACK: Track = {
  id: "dsa-course",
  base: "/dsa-course",
  dir: "dsa-course",
  label: "DSA: the full course",
  shortLabel: "DSA Course",
  groups: [
    "Start here",
    "Part 1: Foundations",
    "Part 2: Arrays and hashing",
    "Part 3: Linear structures",
    "Part 4: Trees",
    "Part 5: Graphs",
    "Part 6: Recursion, backtracking and DP",
    "Part 7: Advanced and interview",
  ],
  unitName: "Lesson",
  backHref: "/",
  lab: { label: "Open the Dry Run Visualizer", href: "/visualizer" },
  backLabel: "← Billu Class home",
  plain: true,
  pages: dsaCoursePagesJson as V2Page[],
};

export const CS_CORE_TRACK: Track = {
  id: "cs-core",
  base: "/cs-core",
  dir: "cs-core",
  label: "CS Core",
  shortLabel: "CS Core",
  groups: ["Start here", "Operating systems", "Computer networks", "DBMS", "OOP and design", "Revision sheets"],
  unitName: "Lesson",
  backHref: "/",
  lab: { label: "See the Quick Visuals", href: "/explainers/cs-core" },
  backLabel: "← Billu Class home",
  plain: true,
  pages: csCorePagesJson as V2Page[],
};

/** Every notes track, in the order menus, search and the sitemap list them. */
export const ALL_TRACKS: Track[] = [AWS_TRACK, GENAI_TRACK, SYSTEM_DESIGN_TRACK, DSA_COURSE_TRACK, CS_CORE_TRACK];

export function trackById(id: string): Track | undefined {
  return ALL_TRACKS.find((t) => t.id === id);
}

export const V2_PAGES = AWS_TRACK.pages;
export const V2_BASE = AWS_TRACK.base;

export function hrefFor(slug: string, track: Track = AWS_TRACK): string {
  return slug === "home" ? track.base : `${track.base}/${slug}`;
}

export function findPageBySlug(slug: string, track: Track = AWS_TRACK): V2Page | undefined {
  return track.pages.find((p) => p.slug === slug);
}

export function findPageByNotionId(id: string, track: Track = AWS_TRACK): V2Page | undefined {
  const clean = id.replace(/-/g, "").toLowerCase();
  return track.pages.find((p) => p.notionId.replace(/-/g, "").toLowerCase() === clean);
}

/** Pages in the order the sidebar shows them (group by group), including the home page. */
export function orderedPages(track: Track = AWS_TRACK): V2Page[] {
  return track.groups.flatMap((group) => track.pages.filter((p) => p.group === group));
}

export function neighboursOf(slug: string, track: Track = AWS_TRACK): { prev?: V2Page; next?: V2Page } {
  const list = orderedPages(track);
  const at = list.findIndex((p) => p.slug === slug);
  if (at < 0) return {};
  return { prev: list[at - 1], next: list[at + 1] };
}
