import { SAA_C03_FILES } from "@/data/exam-papers/saa-c03";
import type { Level, PaperFile, PaperQuestion } from "@/data/exam-papers/types";

const FILES: Record<string, Partial<Record<Level, PaperFile>>> = { "saa-c03": SAA_C03_FILES };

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
