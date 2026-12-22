import type { Question, Role, Topic } from "@/data/interview-quiz/types";
import type { Stats } from "./engine";
import { shuffle, type Rng } from "./rng";

export const MOCK_QUESTIONS = 15;
export const MOCK_SECONDS = 15 * 60;
export const OPEN_PROMPTS = 3;
export const OPEN_SECONDS = 120;

/** Even split over the topics (a topic listed twice gets a double share), least practised questions first. */
export function buildMock(bank: readonly Question[], topics: readonly Topic[], role: Role, stats: Stats, rng: Rng, size = MOCK_QUESTIONS): Question[] {
  const queues = topics.map(() => [] as Question[]);
  const uniq = [...new Set(topics)];
  for (const t of uniq) {
    const slots = topics.map((x, i) => (x === t ? i : -1)).filter((i) => i >= 0);
    const list = shuffle(bank.filter((q) => q.topic === t && q.roles.includes(role)), rng)
      .sort((a, b) => (stats.byQuestion[a.id]?.attempts ?? 0) - (stats.byQuestion[b.id]?.attempts ?? 0));
    list.forEach((q, i) => queues[slots[i % slots.length]].push(q));
  }
  const out: Question[] = [];
  while (out.length < size && queues.some((x) => x.length > 0)) {
    for (const x of queues) {
      const q = x.shift();
      if (q && out.length < size) out.push(q);
    }
  }
  return shuffle(out, rng);
}

export interface MockResult {
  track: string;
  at: number;
  correct: number;
  total: number;
  /** Points ticked and points possible in the speaking part. */
  spoke: number;
  spokeTotal: number;
}

const KEY = "billu-iq-mocks-v1";

export function loadMocks(): MockResult[] {
  try {
    const raw: unknown = JSON.parse(window.localStorage.getItem(KEY) ?? "[]");
    if (!Array.isArray(raw)) return [];
    return raw.filter((r): r is MockResult => !!r && typeof r.track === "string" && ["at", "correct", "total", "spoke", "spokeTotal"].every((k) => typeof r[k] === "number"));
  } catch {
    return [];
  }
}

export function saveMock(r: MockResult): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify([r, ...loadMocks()].slice(0, 20)));
  } catch {
    // Storage blocked: the result still shows on screen.
  }
}
