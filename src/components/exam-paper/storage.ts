import type { Level, Paper, PaperQuestion } from "@/data/exam-papers/types";

/**
 * Kept in this browser. Only someone who signs in also has a copy in their account (src/lib/sync).
 * People have attempts saved in this exact shape, so only add optional fields and never rename or remove one.
 */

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
  /** Course based only: the ids of the course sections this attempt asks from, in course order. */
  sections?: string[];
}

export interface Store {
  attempts: Partial<Record<Level, Attempt>>;
  best: Partial<Record<Level, { right: number; total: number; at: number }>>;
  last: Partial<Record<Level, { right: number; total: number; at: number }>>;
  options: { mode: Mode; timer: boolean };
  /** Course based: the sections picked last time, and when. Records are kept under level "course" (no best). */
  course?: { sections: string[]; at: number };
}

export const EMPTY: Store = { attempts: {}, best: {}, last: {}, options: { mode: "learn", timer: false } };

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

/** A new attempt with every question and every option shuffled. `sections` only for a course based quiz. */
export function newAttempt(level: Level, questions: readonly PaperQuestion[], mode: Mode, timer: boolean, sections?: readonly string[]): Attempt {
  const optOrder: Record<string, string[]> = {};
  for (const q of questions) optOrder[q.id] = shuffle(q.options.map((o) => o.id));
  const a: Attempt = { level, mode, timer, order: shuffle(questions.map((q) => q.id)), optOrder, picked: {}, locked: [], flagged: [], idx: 0, startedAt: Date.now(), spentMs: 0 };
  return sections ? { ...a, sections: [...sections] } : a;
}

/**
 * A saved attempt that is safe to open with today's questions, or null when there is nothing to open.
 * Normally this is the saved attempt itself. Only if a question was removed or its options changed since then,
 * the removed question is dropped and the changed one is asked again, so an old attempt can never break the page.
 */
export function resume(saved: Attempt | undefined, questions: readonly PaperQuestion[]): Attempt | null {
  if (!saved || !Array.isArray(saved.order)) return null;
  const options = new Map(questions.map((q) => [q.id, q.options.map((o) => o.id)]));
  const order = saved.order.filter((id) => options.has(id));
  if (!order.length) return null;
  const same = (id: string) => {
    const now = options.get(id)!;
    const then = saved.optOrder?.[id];
    return Array.isArray(then) && then.length === now.length && now.every((o) => then.includes(o));
  };
  const changed = order.filter((id) => !same(id));
  const a: Attempt = { ...saved, picked: saved.picked ?? {}, locked: saved.locked ?? [], flagged: saved.flagged ?? [], idx: saved.idx ?? 0, spentMs: saved.spentMs ?? 0 };
  if (!changed.length && order.length === saved.order.length && a.idx < order.length) return a;
  const kept = (id: string) => options.has(id) && !changed.includes(id);
  return {
    ...a,
    order,
    optOrder: Object.fromEntries(order.map((id) => [id, changed.includes(id) ? shuffle(options.get(id)!) : a.optOrder[id]])),
    picked: Object.fromEntries(Object.entries(a.picked).filter(([id]) => kept(id))),
    locked: a.locked.filter(kept),
    flagged: a.flagged.filter((id) => options.has(id)),
    idx: Math.max(0, order.indexOf(saved.order[a.idx])),
  };
}

export function isRight(q: PaperQuestion, picked: readonly string[] | undefined) {
  if (!picked || picked.length !== q.correct.length) return false;
  return q.correct.every((c) => picked.includes(c));
}

export function score(domains: Paper["domains"], questions: readonly PaperQuestion[], a: Attempt) {
  const byId = new Map(questions.map((q) => [q.id, q]));
  const perDomain = domains.map((d) => ({ ...d, right: 0, total: 0 }));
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

/** Course based: right and total per section, for the given sections in the given order (sections with no question here are left out). */
export function scoreBySection<S extends { id: string }>(sections: readonly S[], questions: readonly PaperQuestion[], a: Attempt) {
  const byId = new Map(questions.map((q) => [q.id, q]));
  const per = sections.map((s) => ({ ...s, right: 0, total: 0 }));
  for (const id of a.order) {
    const q = byId.get(id);
    const s = q && per.find((x) => x.id === q.section);
    if (!q || !s) continue;
    s.total++;
    if (isRight(q, a.picked[id])) s.right++;
  }
  return per.filter((s) => s.total > 0);
}
