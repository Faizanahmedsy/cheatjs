import type { BilluName } from "@/lib/billu-art";
import DATA from "@/data/visuals.json";

/** One chapter of a scroll-driven visual page: /visual/<href>. */
export interface VisualChapter {
  n: number;
  title: string;
  blurb: string;
  href: string;
}

export interface VisualSeries {
  /** Used by the progress store: "be:<key>:<chapter>". */
  key: string;
  /** Its own page: /explainers/<page>. */
  page: string;
  /** The subject it belongs to: a slug from VISUAL_GROUPS. */
  group: string;
  name: string;
  cat: BilluName;
  intro: string;
  chapters: VisualChapter[];
  /** One extra page next to a series, not a course of its own. */
  bonus?: boolean;
}

export interface VisualGroup {
  slug: string;
  name: string;
  cat: BilluName;
  intro: string;
  /** Takes the full width on the home page. */
  wide?: boolean;
}

/** Every series with its chapters. The file is made by scripts/birdseye/build.mjs from the chapter files. */
export const VISUAL_SERIES = DATA as VisualSeries[];

/** The subjects, in the order a learner sees them. A subject can have more than one series. */
const GROUPS: VisualGroup[] = [
  { slug: "ai-ml", name: "AI and ML", cat: "ai-ml", intro: "From zero to LLMs with Billu's chai stall, then how to build real products with AI." },
  { slug: "backend", name: "Backend and System Design", cat: "system-design", intro: "From a request leaving the browser to scaling and deploys, then full designs for the interview." },
  { slug: "dsa", name: "DSA", cat: "books", intro: "Watch pointers, trees and graphs move, then learn what to say in the interview." },
  { slug: "aws", name: "AWS", cat: "aws", intro: "Follow one online shop through AWS: from the first server to serverless, security, disaster recovery, data and AI." },
  { slug: "javascript", name: "JavaScript and React", cat: "books", intro: "What happens inside the browser when your code runs, and how React and Next.js put pages on the screen.", wide: true },
  { slug: "cs-core", name: "CS Core", cat: "books", intro: "Operating systems, networks, databases, OOP and the computer itself: the theory product companies ask.", wide: true },
];
export const VISUAL_GROUPS = GROUPS.filter((g) => VISUAL_SERIES.some((s) => s.group === g.slug));

/** The series of one subject, longest course first where it matters; bonus pages come last. */
export const seriesOf = (group: string) => VISUAL_SERIES.filter((s) => s.group === group).sort((a, b) => Number(!!a.bonus) - Number(!!b.bonus));

export const VISUAL_CHAPTER_TOTAL = VISUAL_SERIES.reduce((n, s) => n + s.chapters.length, 0);

/** Pages in public/visual, one per file. */
export const VISUAL_PAGES = Array.from(new Set(VISUAL_SERIES.flatMap((s) => s.chapters.map((c) => c.href.split("#")[0]))));
