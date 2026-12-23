"use client";

import { useCallback, useSyncExternalStore } from "react";

export type CardState = { box: number; due: number; weak?: boolean };
export type Study = {
  done: Record<string, number>;
  marks: Record<string, { title: string; href: string; t: number }>;
  last?: { href: string; title: string; pct: number; t: number; track: string };
  /** Last place reached in a Visuals visual (written by public/visual/billu-progress.js). */
  bird?: { href: string; title: string; t: number };
  cards: Record<string, CardState>;
};

const KEY = "cheatjs-study-v1";
const EVENT = "cheatjs-study-change";
const EMPTY: Study = { done: {}, marks: {}, cards: {} };

/** CS Core was one series of 8 chapters until Dec 2026. Finished chapters move to their new subject. */
const MOVED: Record<string, string> = { "be:cs:1": "be:os:2", "be:cs:2": "be:os:3", "be:cs:3": "be:os:4", "be:cs:4": "be:os:5", "be:cs:5": "be:net:1", "be:cs:6": "be:net:4", "be:cs:7": "be:db:4", "be:cs:8": "be:oop:1" };
function moved(s: Study): Study {
  const old = Object.keys(s.done).filter((k) => MOVED[k]);
  if (!old.length) return s;
  const done = { ...s.done };
  for (const k of old) {
    done[MOVED[k]] ??= done[k];
    delete done[k];
  }
  return { ...s, done };
}

let cache: Study = EMPTY;
let cacheRaw: string | null = null;

function read(): Study {
  if (typeof window === "undefined") return EMPTY;
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return cache;
  }
  if (raw === cacheRaw) return cache;
  cacheRaw = raw;
  try {
    cache = raw ? moved({ ...EMPTY, ...(JSON.parse(raw) as Partial<Study>) }) : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache;
}

function write(next: Study) {
  try {
    const raw = JSON.stringify(next);
    localStorage.setItem(KEY, raw);
    cacheRaw = raw;
  } catch {
    /* storage full or blocked */
  }
  cache = next;
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function mutateStudy(fn: (s: Study) => Study) {
  write(fn(read()));
}

/** Mark one item done (never un-marks). Keys look like "be:aiml:5", "lab:what-is-ai", "aws:ec2". */
export function markDoneKey(key: string) {
  if (read().done[key]) return;
  mutateStudy((s) => ({ ...s, done: { ...s.done, [key]: Date.now() } }));
}

/** Old stores that still hold progress of their own; reset clears them too. */
export const LEGACY_PROGRESS_KEYS = ["viz-done-problems", "cheatjs:pre-dsa-checklist:v1", "ai-lab-last-topic", "billu-iq-stats-v1", "billu-iq-mocks-v1", "billu-paper-saa-c03-v1"];

/** Forget progress for every done-key that starts with one of the prefixes. */
export function resetPrefixes(prefixes: string[], legacy: string[] = []) {
  mutateStudy((s) => {
    const done = Object.fromEntries(Object.entries(s.done).filter(([k]) => !prefixes.some((p) => k.startsWith(p))));
    return { ...s, done };
  });
  for (const k of legacy) {
    try {
      localStorage.removeItem(k);
    } catch {
      /* ignore */
    }
  }
  window.dispatchEvent(new Event("viz-progress"));
}

/** Forget everything: done marks, bookmarks, resume points, flashcards and the old stores. */
export function resetAllProgress() {
  write(EMPTY);
  for (const k of LEGACY_PROGRESS_KEYS) {
    try {
      localStorage.removeItem(k);
    } catch {
      /* ignore */
    }
  }
  window.dispatchEvent(new Event("viz-progress"));
}

export function useStudy() {
  const study = useSyncExternalStore(subscribe, read, () => EMPTY);

  const toggleDone = useCallback((key: string) => {
    mutateStudy((s) => {
      const done = { ...s.done };
      if (done[key]) delete done[key];
      else done[key] = Date.now();
      return { ...s, done };
    });
  }, []);

  const toggleMark = useCallback((key: string, title: string, href: string) => {
    mutateStudy((s) => {
      const marks = { ...s.marks };
      if (marks[key]) delete marks[key];
      else marks[key] = { title, href, t: Date.now() };
      return { ...s, marks };
    });
  }, []);

  const setLast = useCallback((last: NonNullable<Study["last"]>) => {
    mutateStudy((s) => ({ ...s, last }));
  }, []);

  const grade = useCallback((id: string, good: boolean) => {
    mutateStudy((s) => {
      const prev = s.cards[id] ?? { box: 0, due: 0 };
      const DAYS = [0, 1, 3, 7, 14, 30];
      const box = good ? Math.min(5, prev.box + 1) : 1;
      const due = Date.now() + (good ? DAYS[box] : 0) * 86_400_000;
      return { ...s, cards: { ...s.cards, [id]: { box, due, weak: !good } } };
    });
  }, []);

  const resetCards = useCallback(() => {
    mutateStudy((s) => ({ ...s, cards: {} }));
  }, []);

  return { study, toggleDone, toggleMark, setLast, grade, resetCards };
}
