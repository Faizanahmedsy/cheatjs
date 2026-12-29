import { SAA_C03_FILES } from "@/data/exam-papers/saa-c03";
import { COURSE_SECTIONS, type CourseSection } from "@/data/exam-papers/saa-c03/course/sections";
import type { Level, PaperFile, PaperQuestion } from "@/data/exam-papers/types";

const FILES: Record<string, Partial<Record<Level, PaperFile>>> = { "saa-c03": SAA_C03_FILES };
const SECTIONS: Record<string, readonly CourseSection[]> = { "saa-c03": COURSE_SECTIONS };

const cache = new Map<string, readonly PaperQuestion[]>();

/** The questions of one paper, if this visit has already downloaded them. */
export function loadedQuestions(paper: string, level: Level): readonly PaperQuestion[] | undefined {
  return cache.get(`${paper}/${level}`);
}

/** Downloads the questions of one paper the first time it is opened. Rejects when the download fails; calling it again tries again. */
export async function loadQuestions(paper: string, level: Level): Promise<readonly PaperQuestion[]> {
  const hit = loadedQuestions(paper, level);
  if (hit) return hit;
  const file = FILES[paper]?.[level];
  if (!file) throw new Error(`No paper ${paper}/${level}`);
  const { default: questions } = await file();
  cache.set(`${paper}/${level}`, questions);
  return questions;
}

/** The questions of one course section, if this visit has already downloaded them. */
export function loadedSection(paper: string, id: string): readonly PaperQuestion[] | undefined {
  return cache.get(`${paper}/course/${id}`);
}

/** Downloads the questions of one course section the first time it is needed, like `loadQuestions`. */
export async function loadSection(paper: string, id: string): Promise<readonly PaperQuestion[]> {
  const hit = loadedSection(paper, id);
  if (hit) return hit;
  const file = SECTIONS[paper]?.find((s) => s.id === id)?.file;
  if (!file) throw new Error(`No course section ${paper}/${id}`);
  const { default: questions } = await file();
  cache.set(`${paper}/course/${id}`, questions);
  return questions;
}

/** The questions of several course sections together, if all of them are downloaded already. */
export function loadedSections(paper: string, ids: readonly string[]): readonly PaperQuestion[] | undefined {
  const lists = ids.map((id) => loadedSection(paper, id));
  return lists.every((l) => l) ? lists.flatMap((l) => l!) : undefined;
}

/** Downloads every section that is not here yet. Rejects when one of them fails; calling it again tries again. */
export async function loadSections(paper: string, ids: readonly string[]): Promise<readonly PaperQuestion[]> {
  const lists = await Promise.all(ids.map((id) => loadSection(paper, id)));
  return lists.flat();
}
