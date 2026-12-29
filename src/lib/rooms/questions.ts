import type { PaperQuestion } from "@/data/exam-papers/types";
import { TOPICS, type Question, type Topic } from "@/data/interview-quiz/types";
import { loadQuestions, loadSections } from "@/lib/exam-papers/loader";
import { loadTopics } from "@/lib/interview-quiz/loader";
import { shuffle, type Rng } from "@/lib/interview-quiz/rng";
import type { FullQuestion } from "./state";

/** What the host picked. AWS picks are "easy", "medium", "hard" or a course section as "s:iam". */
export interface Choice {
  bank: "quiz" | "aws";
  topics: Topic[];
  aws: string[];
  count: number;
}

export const DEFAULT_CHOICE: Choice = { bank: "quiz", topics: ["js-core"], aws: ["easy"], count: 10 };

/** The options are mixed once, so everyone in the room sees the same order. */
export function fromQuiz(q: Question, rng: Rng): FullQuestion {
  const e = q.explanation;
  return {
    id: q.id,
    tag: `${TOPICS.find((t) => t.id === q.topic)?.short ?? ""} · ${q.subtopic}`,
    text: q.question,
    ...(q.questionCode ? { code: { ...q.questionCode } } : {}),
    options: shuffle(q.options, rng).map((o) => ({ ...o })),
    choose: 1,
    answer: { correct: [q.correctOptionId], answer: e.shortAnswer, simple: e.simple, detail: e.technical, why: { ...(e.wrongReasons as Record<string, string>) }, tip: e.trap },
  };
}

export function fromPaper(q: PaperQuestion, rng: Rng): FullQuestion {
  const e = q.explanation;
  return {
    id: q.id,
    tag: `AWS · ${q.topic}`,
    text: q.question,
    ...(q.code ? { code: { language: "text" as const, code: q.code } } : {}),
    options: shuffle(q.options, rng).map((o) => ({ ...o })),
    choose: q.correct.length,
    answer: { correct: [...q.correct], answer: e.answer, simple: e.simple, detail: e.detail, why: { ...e.options }, tip: e.tip },
  };
}

export async function drawQuestions(choice: Choice, rng: Rng = Math.random): Promise<FullQuestion[]> {
  if (choice.bank === "quiz") return shuffle(await loadTopics(choice.topics), rng).slice(0, choice.count).map((q) => fromQuiz(q, rng));
  const sections = choice.aws.filter((a) => a.startsWith("s:")).map((a) => a.slice(2));
  const levels = choice.aws.filter((a): a is "easy" | "medium" | "hard" => a === "easy" || a === "medium" || a === "hard");
  const lists = await Promise.all([loadSections("saa-c03", sections), ...levels.map((l) => loadQuestions("saa-c03", l))]);
  return shuffle(lists.flat(), rng).slice(0, choice.count).map((q) => fromPaper(q, rng));
}
