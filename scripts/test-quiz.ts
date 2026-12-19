/**
 * Unit tests for the Interview Quiz engine. The repo has no test runner, so this uses Node's built-in one:
 *   pnpm test:quiz
 */
import test from "node:test";
import assert from "node:assert/strict";
import type { Question, Role } from "../src/data/interview-quiz/types";
import { opts } from "../src/data/interview-quiz/helpers";
import { EMPTY_STATS, applyWeakFocus, filterPool, isWeak, pickNext, recordResult, remainingInRotation, shuffleOptions, weakList, weightOf, type Stats } from "../src/lib/interview-quiz/engine";
import { seededRng, shuffle } from "../src/lib/interview-quiz/rng";

function mk(i: number, roles: readonly Role[] = ["3yr-product"], topic: Question["topic"] = "js-core", correct: Question["correctOptionId"] = "a"): Question {
  return {
    id: `${topic}-t-${i}`,
    topic,
    subtopic: "t",
    roles,
    difficulty: "easy",
    question: `Question ${i}`,
    options: opts("A", "B", "C", "D"),
    correctOptionId: correct,
    hint: "h",
    explanation: { shortAnswer: "s", simple: "x", technical: "t", wrongReasons: { b: "b", c: "c", d: "d" }, interviewLine: "i", trap: "t" },
    tags: ["t"],
  };
}
const pool = (n: number) => Array.from({ length: n }, (_, i) => mk(i));

/** Draws `count` questions the way the app does, carrying the "seen" bag between draws. */
function drawMany(p: Question[], count: number, stats: Stats, rng: () => number) {
  let seen = stats.seen;
  const ids: string[] = [];
  const rotations: number[] = [];
  let last: string | undefined;
  for (let i = 0; i < count; i++) {
    const pick = pickNext(p, seen, { ...stats, seen }, rng, last);
    assert.ok(pick);
    if (pick.rotated) rotations.push(i);
    seen = pick.seen;
    ids.push(pick.question.id);
    last = pick.question.id;
  }
  return { ids, rotations };
}

test("no question repeats until the whole pool has been seen", () => {
  const p = pool(12);
  const { ids, rotations } = drawMany(p, 36, EMPTY_STATS, seededRng(7));
  for (let r = 0; r < 3; r++) {
    const chunk = ids.slice(r * 12, r * 12 + 12);
    assert.equal(new Set(chunk).size, 12, `rotation ${r} had a repeat`);
  }
  assert.deepEqual(rotations, [12, 24]);
});

test("a new rotation never starts with the question just shown", () => {
  const p = pool(5);
  for (let seed = 1; seed < 60; seed++) {
    const { ids } = drawMany(p, 30, EMPTY_STATS, seededRng(seed));
    for (let i = 1; i < ids.length; i++) assert.notEqual(ids[i], ids[i - 1], `seed ${seed}, position ${i}`);
  }
});

test("a pool of one question keeps returning it instead of crashing", () => {
  const { ids } = drawMany(pool(1), 4, EMPTY_STATS, seededRng(1));
  assert.deepEqual(ids, Array(4).fill(ids[0]));
});

test("an empty pool returns null", () => {
  assert.equal(pickNext([], [], EMPTY_STATS, seededRng(1)), null);
});

test("weak questions are weighted heavier and come earlier in a rotation", () => {
  const p = pool(10);
  let stats = EMPTY_STATS;
  stats = recordResult(stats, p[3], "3yr-product", "wrong", 1);
  stats = recordResult(stats, p[3], "3yr-product", "revealed", 2);
  stats = recordResult(stats, p[7], "3yr-product", "revealed", 3);
  assert.ok(weightOf(stats.byQuestion[p[3].id]) > weightOf(stats.byQuestion[p[7].id]));
  assert.ok(weightOf(stats.byQuestion[p[7].id]) > weightOf(undefined));
  let firstHalfWeak = 0;
  let baseline = 0;
  const runs = 400;
  for (let s = 0; s < runs; s++) {
    const rng = seededRng(1000 + s);
    const { ids } = drawMany(p, 10, { ...stats, seen: [] }, rng);
    if (ids.indexOf(p[3].id) < 3) firstHalfWeak++;
    if (ids.indexOf(p[0].id) < 3) baseline++;
  }
  // an ordinary question lands in the first 3 about 30% of the time, the weak one far more often
  assert.ok(firstHalfWeak > baseline * 1.6, `weak ${firstHalfWeak} vs normal ${baseline}`);
});

test("a question answered correctly next time stops being weak", () => {
  const q = mk(1);
  let s = recordResult(EMPTY_STATS, q, "3yr-product", "wrong", 1);
  assert.equal(isWeak(s.byQuestion[q.id]), true);
  s = recordResult(s, q, "3yr-product", "correct", 2);
  assert.equal(isWeak(s.byQuestion[q.id]), false);
  assert.equal(weakList([q], s).length, 0);
});

test("option shuffling keeps all four options and the correct id", () => {
  const q = mk(1, ["3yr-product"], "js-core", "c");
  const positions = new Set<number>();
  for (let seed = 1; seed < 200; seed++) {
    const shuffled = shuffleOptions(q, seededRng(seed));
    assert.deepEqual(shuffled.map((o) => o.id).sort(), ["a", "b", "c", "d"]);
    assert.equal(shuffled.find((o) => o.id === q.correctOptionId)?.text, "C");
    positions.add(shuffled.findIndex((o) => o.id === "c"));
  }
  assert.equal(positions.size, 4, "the correct option should land in every position over many shuffles");
  assert.deepEqual(q.options.map((o) => o.id), ["a", "b", "c", "d"], "the original array is never mutated");
});

test("shuffle is uniform enough and does not mutate its input", () => {
  const input = [1, 2, 3, 4];
  const counts = new Map<string, number>();
  for (let s = 0; s < 2400; s++) {
    const key = shuffle(input, seededRng(s * 7 + 1)).join("");
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  assert.deepEqual(input, [1, 2, 3, 4]);
  assert.equal(counts.size, 24);
  for (const n of counts.values()) assert.ok(n > 40 && n < 170, `uneven shuffle: ${n}`);
});

test("pool filtering follows role, topics and difficulty", () => {
  const all = [mk(1, ["fresher-service"]), mk(2, ["3yr-product"]), mk(3, ["3yr-product", "3yr-service"], "react"), { ...mk(4, ["3yr-product"]), difficulty: "hard" as const }];
  const base = { role: "3yr-product" as const, topics: ["js-core", "react"] as const, difficulties: [] as const, weakOnly: false };
  assert.deepEqual(filterPool(all, base).map((q) => q.id), ["js-core-t-2", "react-t-3", "js-core-t-4"]);
  assert.deepEqual(filterPool(all, { ...base, topics: ["react"] }).map((q) => q.id), ["react-t-3"]);
  assert.deepEqual(filterPool(all, { ...base, difficulties: ["hard"] }).map((q) => q.id), ["js-core-t-4"]);
});

test("weak focus narrows the pool, and falls back when nothing is weak", () => {
  const p = pool(5);
  assert.equal(applyWeakFocus(p, EMPTY_STATS, true).weakEmpty, true);
  assert.equal(applyWeakFocus(p, EMPTY_STATS, true).pool.length, 5);
  const s = recordResult(EMPTY_STATS, p[2], "3yr-product", "wrong", 1);
  const r = applyWeakFocus(p, s, true);
  assert.deepEqual(r.pool.map((q) => q.id), [p[2].id]);
  assert.equal(applyWeakFocus(p, s, false).pool.length, 5);
});

test("only the first try is recorded per call, per topic and per role", () => {
  const q = mk(1, ["3yr-product", "3yr-service"], "react");
  let s = recordResult(EMPTY_STATS, q, "3yr-product", "correct", 1);
  s = recordResult(s, q, "3yr-service", "wrong", 2);
  assert.deepEqual(s.byTopic.react, { attempts: 2, correct: 1 });
  assert.deepEqual(s.byRole["3yr-product"], { attempts: 1, correct: 1 });
  assert.deepEqual(s.byRole["3yr-service"], { attempts: 1, correct: 0 });
  assert.equal(s.byQuestion[q.id].attempts, 2);
});

test("remainingInRotation counts unseen questions of the current pool only", () => {
  const p = pool(6);
  assert.equal(remainingInRotation(p, [p[0].id, p[1].id, "other-topic-q"]), 4);
});
