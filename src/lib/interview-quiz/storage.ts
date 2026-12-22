import type { Difficulty, Role, Topic } from "@/data/interview-quiz/types";
import { DIFFICULTIES, ROLE_IDS, TOPIC_IDS } from "@/data/interview-quiz/types";
import { EMPTY_STATS, type QProgress, type Stats, type Tally } from "./engine";

const SETUP_KEY = "billu-iq-setup-v1";
const STATS_KEY = "billu-iq-stats-v1";

export type SessionLength = 10 | 20 | "all";

export interface Setup {
  role: Role;
  topics: Topic[];
  difficulties: Difficulty[];
  length: SessionLength;
  weakOnly: boolean;
  interviewMode: boolean;
  /** Show right or wrong, and why, as soon as an option is picked. */
  instant: boolean;
  /** Setup panel folded (phones). */
  folded: boolean;
}

export const DEFAULT_SETUP: Setup = {
  role: "3yr-product",
  topics: [...TOPIC_IDS],
  difficulties: [],
  length: 20,
  weakOnly: false,
  interviewMode: false,
  instant: false,
  folded: false,
};

function read(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage blocked or full: progress lasts for this visit only.
  }
}

function remove(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Nothing to do.
  }
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

export function loadSetup(): Setup {
  const raw = read(SETUP_KEY);
  if (!isObj(raw)) return DEFAULT_SETUP;
  const role = ROLE_IDS.find((r) => r === raw.role) ?? DEFAULT_SETUP.role;
  const topics = Array.isArray(raw.topics) ? TOPIC_IDS.filter((t) => (raw.topics as unknown[]).includes(t)) : [];
  const difficulties = Array.isArray(raw.difficulties) ? DIFFICULTIES.filter((d) => (raw.difficulties as unknown[]).includes(d)) : [];
  const length: SessionLength = raw.length === 10 || raw.length === 20 || raw.length === "all" ? raw.length : DEFAULT_SETUP.length;
  return {
    role,
    topics: topics.length > 0 ? topics : [...TOPIC_IDS],
    difficulties,
    length,
    weakOnly: raw.weakOnly === true,
    interviewMode: raw.interviewMode === true,
    instant: raw.instant === true,
    folded: raw.folded === true,
  };
}

export function saveSetup(setup: Setup): void {
  write(SETUP_KEY, setup);
}

function num(v: unknown): number {
  return typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : 0;
}

function tally(v: unknown): Tally {
  return isObj(v) ? { attempts: num(v.attempts), correct: num(v.correct) } : { attempts: 0, correct: 0 };
}

export function loadStats(): Stats {
  const raw = read(STATS_KEY);
  if (!isObj(raw)) return EMPTY_STATS;
  const byQuestion: Record<string, QProgress> = {};
  if (isObj(raw.byQuestion)) {
    for (const [id, v] of Object.entries(raw.byQuestion)) {
      if (!isObj(v)) continue;
      const last = v.last === "correct" || v.last === "wrong" || v.last === "revealed" ? v.last : null;
      byQuestion[id] = { attempts: num(v.attempts), firstTryCorrect: num(v.firstTryCorrect), firstTryWrong: num(v.firstTryWrong), revealed: num(v.revealed), last, at: num(v.at) };
    }
  }
  const byTopic: Stats["byTopic"] = {};
  const byRole: Stats["byRole"] = {};
  if (isObj(raw.byTopic)) for (const t of TOPIC_IDS) if (t in raw.byTopic) byTopic[t] = tally(raw.byTopic[t]);
  if (isObj(raw.byRole)) for (const r of ROLE_IDS) if (r in raw.byRole) byRole[r] = tally(raw.byRole[r]);
  const seen = Array.isArray(raw.seen) ? raw.seen.filter((x): x is string => typeof x === "string") : [];
  return { byQuestion, byTopic, byRole, seen };
}

export function saveStats(stats: Stats): void {
  write(STATS_KEY, stats);
}

export function resetStats(): void {
  remove(STATS_KEY);
}
