import type { CourseSectionInfo, Level, Paper, PaperFile, PaperGroup, PaperLevel } from "../types";
import { COURSE_SECTIONS } from "./course/sections";

/**
 * Every paper on the site, one line per paper. Each import() becomes its own JS file, and the browser
 * downloads it only when that paper is opened. A paper without a line here does not exist for visitors.
 *
 * To publish a finished exam level paper, remove the "//" in front of its line. Nothing else changes by hand:
 * names, counts and page texts follow this list, and the build stops if a paper in the list breaks a rule.
 */
export const SAA_C03_FILES: Partial<Record<Level, PaperFile>> = {
  easy: () => import("./easy"),
  medium: () => import("./medium"),
  hard: () => import("./hard"),
  mock2: () => import("./mock2"),
  mock3: () => import("./mock3"),
  exam1: () => import("./exam-1"),
  exam2: () => import("./exam-2"),
  exam3: () => import("./exam-3"),
  exam4: () => import("./exam-4"),
  // exam5: () => import("./exam-5"),
  // exam6: () => import("./exam-6"),
};

/** The levels in page order. A paper keeps its number for good, because the number is its place in `papers`. */
const LEVELS: readonly (PaperGroup & { minutes: number; full?: boolean; papers: readonly Level[] })[] = [
  { id: "easy", label: "Easy", blurb: "One idea per question. Learn the core services.", minutes: 30, papers: ["easy"] },
  { id: "medium", label: "Medium", blurb: "Short scenarios with close options.", minutes: 50, papers: ["medium"] },
  { id: "hard", label: "Hard", blurb: "Full papers with long scenarios and close options.", minutes: 130, full: true, papers: ["hard", "mock2", "mock3"] },
  { id: "exam", label: "Exam level", blurb: "Real exam level. Longer scenarios with several conditions at once.", minutes: 130, full: true, papers: ["exam1", "exam2", "exam3", "exam4", "exam5", "exam6"] },
];

/** Course based: shown after Exam level. A quiz is made from the sections a visitor picks. */
const COURSE: PaperGroup = { id: "course", label: "Course based", blurb: "Questions from each section of the course, in course order. Pick one section, several or all." };

/** Minutes for the optional timer of a course based quiz: 2 per question, like the real exam (130 for 65). */
export const courseMinutes = (count: number) => Math.ceil(count * 2);

/** Section names as the page shows them. The course writes "Amazon EC2 \u2013 Basics"; the page has no dashes in its text. */
const plainTitle = (t: string) => t.replace(/\s*[\u2013\u2014]\s*/g, " ");

/** Every course section that has questions, in course order, with its question count. Server or script only. */
async function courseSections(): Promise<CourseSectionInfo[]> {
  const out: CourseSectionInfo[] = [];
  for (const { id, n, title, file } of COURSE_SECTIONS) {
    const { default: questions } = await file();
    if (questions.length) out.push({ id, n, title: plainTitle(title), count: questions.length });
  }
  return out;
}

/**
 * What the page ships before a paper is opened: names, minutes, question counts and domains, but no questions.
 * It reads every paper to count it, so call it on the server or in a script, never in the browser.
 * The exam facts come from the official SAA-C03 exam guide (version 1.1) and the AWS certification page.
 */
export async function saaC03(): Promise<Paper> {
  const levels: PaperLevel[] = [];
  for (const { id: group, label, minutes, full, papers } of LEVELS) {
    for (const [i, id] of papers.entries()) {
      const file = SAA_C03_FILES[id];
      if (!file) continue;
      const { default: questions } = await file();
      levels.push({ id, group, label: papers.length > 1 ? `Paper ${i + 1}` : label, count: questions.length, minutes, full });
    }
  }
  const sections = await courseSections();
  return {
    id: "saa-c03",
    title: "AWS Solutions Architect Associate practice papers",
    short: "AWS SAA-C03",
    code: "SAA-C03",
    domains: [
      { id: 1, label: "Design secure architectures", weight: 30 },
      { id: 2, label: "Design resilient architectures", weight: 26 },
      { id: 3, label: "Design high-performing architectures", weight: 24 },
      { id: 4, label: "Design cost-optimized architectures", weight: 20 },
    ],
    groups: LEVELS.filter((g) => levels.some((l) => l.group === g.id)).map(({ id, label, blurb }) => ({ id, label, blurb })),
    levels,
    ...(sections.length ? { course: { group: COURSE, sections } } : {}),
  };
}
