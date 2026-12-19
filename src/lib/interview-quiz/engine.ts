import type { Difficulty, OptionId, Question, QuizOption, Role, Topic } from "@/data/interview-quiz/types";
import { shuffle, type Rng } from "./rng";

export type Result = "correct" | "wrong" | "revealed";

export interface QProgress {
  /** Times this question was shown and got a first-try result. */
  attempts: number;
  firstTryCorrect: number;
  firstTryWrong: number;
  revealed: number;
  last: Result | null;
  at: number;
}

export interface Tally {
  attempts: number;
  correct: number;
}

export interface Stats {
  byQuestion: Record<string, QProgress>;
  byTopic: Partial<Record<Topic, Tally>>;
  byRole: Partial<Record<Role, Tally>>;
  /** Ids already shown in the current rotation (the "bag"). */
  seen: string[];
}

export const EMPTY_STATS: Stats = { byQuestion: {}, byTopic: {}, byRole: {}, seen: [] };

export interface PoolFilter {
  role: Role;
  topics: readonly Topic[];
  /** Empty means every difficulty. */
  difficulties: readonly Difficulty[];
  weakOnly: boolean;
}

/** A question is weak when its last first-try result was a miss or a reveal. */
export function isWeak(p: QProgress | undefined): boolean {
  return !!p && p.last !== null && p.last !== "correct";
}

/** Draw weight. Weak questions are drawn earlier and more often in each rotation. */
export function weightOf(p: QProgress | undefined): number {
  if (!isWeak(p)) return 1;
  const misses = (p?.firstTryWrong ?? 0) + (p?.revealed ?? 0);
  return 4 + Math.min(misses, 4);
}

export function filterPool(all: readonly Question[], f: PoolFilter): Question[] {
  return all.filter(
    (q) =>
      f.topics.includes(q.topic) &&
      q.roles.includes(f.role) &&
      (f.difficulties.length === 0 || f.difficulties.includes(q.difficulty)),
  );
}

/** Applies the "focus on my weak ones" switch. Falls back to the full pool when nothing is weak yet. */
export function applyWeakFocus(pool: readonly Question[], stats: Stats, weakOnly: boolean): { pool: Question[]; weakEmpty: boolean } {
  if (!weakOnly) return { pool: pool.slice(), weakEmpty: false };
  const weak = pool.filter((q) => isWeak(stats.byQuestion[q.id]));
  return weak.length > 0 ? { pool: weak, weakEmpty: false } : { pool: pool.slice(), weakEmpty: true };
}

export interface Pick {
  question: Question;
  seen: string[];
  /** True when the whole pool had been seen and a new rotation started. */
  rotated: boolean;
}

/**
 * Picks the next question.
 * Rule 1: nothing repeats until every question in the pool has been shown (the "bag").
 * Rule 2: inside a rotation, questions the user missed or revealed are weighted heavier.
 */
export function pickNext(pool: readonly Question[], seenIds: readonly string[], stats: Stats, rng: Rng, avoidId?: string): Pick | null {
  if (pool.length === 0) return null;
  const poolIds = new Set(pool.map((q) => q.id));
  let seen = new Set(seenIds);
  let rotated = false;
  let candidates = pool.filter((q) => !seen.has(q.id));
  if (candidates.length === 0) {
    rotated = true;
    for (const id of poolIds) seen.delete(id);
    candidates = pool.filter((q) => q.id !== avoidId || pool.length === 1);
  }
  const weights = candidates.map((q) => weightOf(stats.byQuestion[q.id]));
  const total = weights.reduce((a, b) => a + b, 0);
  let r = rng() * total;
  let chosen = candidates[candidates.length - 1];
  for (let i = 0; i < candidates.length; i++) {
    r -= weights[i];
    if (r < 0) {
      chosen = candidates[i];
      break;
    }
  }
  seen = new Set(seen).add(chosen.id);
  return { question: chosen, seen: [...seen], rotated };
}

/** How many questions of the pool are still unseen in this rotation. */
export function remainingInRotation(pool: readonly Question[], seenIds: readonly string[]): number {
  const seen = new Set(seenIds);
  return pool.filter((q) => !seen.has(q.id)).length;
}

/** Shuffles options for display. The correct answer is tracked by id, never by position. */
export function shuffleOptions(q: Question, rng: Rng): QuizOption[] {
  return shuffle(q.options, rng);
}

export function isCorrect(q: Question, picked: OptionId): boolean {
  return q.correctOptionId === picked;
}

function bump(t: Tally | undefined, correct: boolean): Tally {
  return { attempts: (t?.attempts ?? 0) + 1, correct: (t?.correct ?? 0) + (correct ? 1 : 0) };
}

/** Records the FIRST-TRY result of a question. Call it once per showing, never for later attempts. */
export function recordResult(stats: Stats, q: Question, role: Role, result: Result, now: number): Stats {
  const prev = stats.byQuestion[q.id];
  const next: QProgress = {
    attempts: (prev?.attempts ?? 0) + 1,
    firstTryCorrect: (prev?.firstTryCorrect ?? 0) + (result === "correct" ? 1 : 0),
    firstTryWrong: (prev?.firstTryWrong ?? 0) + (result === "wrong" ? 1 : 0),
    revealed: (prev?.revealed ?? 0) + (result === "revealed" ? 1 : 0),
    last: result,
    at: now,
  };
  const ok = result === "correct";
  return {
    ...stats,
    byQuestion: { ...stats.byQuestion, [q.id]: next },
    byTopic: { ...stats.byTopic, [q.topic]: bump(stats.byTopic[q.topic], ok) },
    byRole: { ...stats.byRole, [role]: bump(stats.byRole[role], ok) },
  };
}

export function accuracy(t: Tally | undefined): number | null {
  return t && t.attempts > 0 ? Math.round((t.correct / t.attempts) * 100) : null;
}

/** Weak questions, most missed first. */
export function weakList(all: readonly Question[], stats: Stats): Array<{ q: Question; p: QProgress }> {
  return all
    .map((q) => ({ q, p: stats.byQuestion[q.id] }))
    .filter((x): x is { q: Question; p: QProgress } => isWeak(x.p))
    .sort((a, b) => b.p.firstTryWrong + b.p.revealed - (a.p.firstTryWrong + a.p.revealed) || b.p.at - a.p.at);
}
