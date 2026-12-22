import type { Level, Paper, PaperQuestion } from "@/data/exam-papers/types";

/** Everything is kept in this browser only. No account, nothing sent anywhere. */

export type Mode = "learn" | "exam";

export interface Attempt {
  level: Level;
  mode: Mode;
  timer: boolean;
  /** Question ids in the order they are asked. */
  order: string[];
  /** Option ids per question, in the order they are shown. */
  optOrder: Record<string, string[]>;
  /** The options picked per question. */
  picked: Record<string, string[]>;
  /** Questions whose answer has been locked in (checked in learn mode, saved in exam mode). */
  locked: string[];
  flagged: string[];
  idx: number;
  startedAt: number;
  /** Time spent before the latest resume, in ms (the clock pauses while the page is closed). */
  spentMs: number;
  finishedAt?: number;
}

export interface Store {
  attempts: Partial<Record<Level, Attempt>>;
  best: Partial<Record<Level, { right: number; total: number; at: number }>>;
  last: Partial<Record<Level, { right: number; total: number; at: number }>>;
  options: { mode: Mode; timer: boolean };
}

const EMPTY: Store = { attempts: {}, best: {}, last: {}, options: { mode: "learn", timer: false } };

const key = (paper: string) => `billu-paper-${paper}-v1`;

export function load(paper: string): Store {
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = localStorage.getItem(key(paper));
    if (!raw) return EMPTY;
    const s = JSON.parse(raw) as Partial<Store>;
    return { ...EMPTY, ...s, options: { ...EMPTY.options, ...(s.options ?? {}) } };
  } catch {
    return EMPTY;
  }
}

export function save(paper: string, s: Store) {
  try {
    localStorage.setItem(key(paper), JSON.stringify(s));
  } catch {}
}

function shuffle<T>(a: T[]): T[] {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

export function newAttempt(paper: Paper, level: Level, mode: Mode, timer: boolean): Attempt {
  const qs = paper.questions.filter((q) => q.level === level);
  const optOrder: Record<string, string[]> = {};
  for (const q of qs) optOrder[q.id] = shuffle(q.options.map((o) => o.id));
  return { level, mode, timer, order: shuffle(qs.map((q) => q.id)), optOrder, picked: {}, locked: [], flagged: [], idx: 0, startedAt: Date.now(), spentMs: 0 };
}

export function isRight(q: PaperQuestion, picked: readonly string[] | undefined) {
  if (!picked || picked.length !== q.correct.length) return false;
  return q.correct.every((c) => picked.includes(c));
}

export function score(paper: Paper, a: Attempt) {
  const byId = new Map(paper.questions.map((q) => [q.id, q]));
  const perDomain = paper.domains.map((d) => ({ ...d, right: 0, total: 0 }));
  let right = 0;
  for (const id of a.order) {
    const q = byId.get(id)!;
    const ok = isRight(q, a.picked[id]);
    if (ok) right++;
    const d = perDomain.find((x) => x.id === q.domain)!;
    d.total++;
    if (ok) d.right++;
  }
  return { right, total: a.order.length, perDomain };
}
