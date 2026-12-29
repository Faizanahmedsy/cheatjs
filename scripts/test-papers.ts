/**
 * Unit tests for the exam practice papers (AWS SAA-C03). Same style as test-quiz.ts, Node's built-in runner:
 *   pnpm test:papers
 */
import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { SAA_C03_FILES, saaC03 } from "../src/data/exam-papers/saa-c03";
import type { Level, PaperQuestion } from "../src/data/exam-papers/types";
import { COURSE_SECTIONS } from "../src/data/exam-papers/saa-c03/course/sections";
import { loadQuestions, loadedQuestions, loadSection, loadSections, loadedSection } from "../src/lib/exam-papers/loader";
import { isRight, load, newAttempt, resume, save, score, scoreBySection } from "../src/components/exam-paper/storage";

/** The data files behind each paper, named here on their own so the test does not trust the list it is checking. */
const DATA = path.join(__dirname, "../src/data/exam-papers/saa-c03");
const PARTS: Partial<Record<Level, string[]>> = {
  easy: ["easy"],
  medium: ["medium"],
  hard: ["hard-1", "hard-2"],
  mock2: ["mock2-1", "mock2-2"],
  mock3: ["mock3-1", "mock3-2"],
  ...(Object.fromEntries([1, 2, 3, 4, 5, 6].map((n) => [`exam${n}`, ["1-secure", "2-resilient", "3-performing", "4-cost"].map((part) => `exam-${n}/${part}`)])) as Record<"exam1" | "exam2" | "exam3" | "exam4" | "exam5" | "exam6", string[]>),
};
const fromDisk = async (level: Level) => {
  const lists = await Promise.all(PARTS[level]!.map((f) => import(pathToFileURL(path.join(DATA, `${f}.ts`)).href) as Promise<{ default: readonly PaperQuestion[] }>));
  return lists.flatMap((m) => m.default);
};
const LIVE = Object.keys(SAA_C03_FILES) as Level[];

/** localStorage for Node, so load() and save() run as they do in the browser. */
const disk = new Map<string, string>();
Object.defineProperty(globalThis, "window", { value: globalThis, configurable: true });
Object.defineProperty(globalThis, "localStorage", { value: { getItem: (k: string) => disk.get(k) ?? null, setItem: (k: string, v: string) => void disk.set(k, v) }, configurable: true });

/** A real save, written by the version of the site that was live before papers became separate downloads. */
const OLD_SAVE = '{"attempts":{"easy":{"level":"easy","mode":"exam","timer":true,"order":["saa-e-016","saa-e-017","saa-e-018","saa-e-010","saa-e-015","saa-e-012","saa-e-009","saa-e-002","saa-e-019","saa-e-013","saa-e-011","saa-e-003","saa-e-005","saa-e-006","saa-e-007","saa-e-004","saa-e-008","saa-e-020","saa-e-014","saa-e-001"],"optOrder":{"saa-e-001":["d","a","b","c"],"saa-e-002":["c","d","a","b"],"saa-e-003":["b","c","d","a"],"saa-e-004":["d","b","a","c"],"saa-e-005":["d","a","c","b"],"saa-e-006":["a","d","b","c"],"saa-e-007":["d","b","c","a"],"saa-e-008":["d","c","b","a"],"saa-e-009":["a","c","b","d"],"saa-e-010":["a","c","b","d"],"saa-e-011":["d","a","c","b"],"saa-e-012":["c","b","d","a"],"saa-e-013":["c","b","d","a"],"saa-e-014":["c","a","d","b"],"saa-e-015":["a","c","b","d"],"saa-e-016":["a","c","b","d"],"saa-e-017":["c","d","b","a"],"saa-e-018":["a","b","d","c"],"saa-e-019":["c","d","b","a"],"saa-e-020":["b","d","e","c","a"]},"picked":{"saa-e-016":["a"],"saa-e-018":["a"],"saa-e-010":["a"]},"locked":["saa-e-016","saa-e-018"],"flagged":["saa-e-018"],"idx":3,"startedAt":1797949111971,"spentMs":2390}},"best":{},"last":{},"options":{"mode":"exam","timer":true}}';

/** A question with letters a, b, c ... as options. */
const mk = (id: string, options: number, correct: string, domain: PaperQuestion["domain"] = 1): PaperQuestion => ({
  id,
  level: "easy",
  domain,
  task: `${domain}.1`,
  topic: id,
  question: id,
  options: [..."abcdef".slice(0, options)].map((o) => ({ id: o, text: o })),
  correct: correct.split(""),
  explanation: { answer: "a", simple: "s", detail: "d", options: {}, tip: "t" },
});

test("the counts on the page equal the real number of questions in the files", async () => {
  const paper = await saaC03();
  assert.deepEqual(paper.levels.map((l) => l.id).sort(), [...LIVE].sort(), "every live paper is on the page, and nothing else");
  for (const l of paper.levels) {
    const files = await fromDisk(l.id);
    assert.equal(l.count, files.length, l.id);
    if (l.full) assert.equal(l.count, 65, l.id);
  }
});

test("Hard keeps its old paper ids behind the names Paper 1, 2 and 3", async () => {
  const { levels, groups } = await saaC03();
  assert.deepEqual(levels.filter((l) => l.group === "hard").map((l) => `${l.id} ${l.label}`), ["hard Paper 1", "mock2 Paper 2", "mock3 Paper 3"]);
  assert.deepEqual(groups.map((g) => g.id), LIVE.some((l) => l.startsWith("exam")) ? ["easy", "medium", "hard", "exam"] : ["easy", "medium", "hard"]);
  for (const l of levels.filter((x) => x.group === "exam")) assert.equal(l.label, `Paper ${l.id.slice(4)}`);
});

test("every live paper loads, with its own questions only, and is kept for the next visit", async () => {
  for (const { id, count } of (await saaC03()).levels) {
    const list = await loadQuestions("saa-c03", id);
    assert.equal(list.length, count, id);
    assert.ok(list.every((q) => q.level === id), id);
    assert.deepEqual(list.map((q) => q.id), (await fromDisk(id)).map((q) => q.id), id);
    assert.equal(loadedQuestions("saa-c03", id), list);
  }
});

test("a paper that is not in the list cannot be opened", async () => {
  const off = (["exam1", "exam2", "exam3", "exam4", "exam5", "exam6"] as const).filter((l) => !SAA_C03_FILES[l]);
  const { levels } = await saaC03();
  for (const id of off) {
    assert.ok(!levels.some((l) => l.id === id), id);
    await assert.rejects(loadQuestions("saa-c03", id));
  }
  await assert.rejects(loadQuestions("another-exam", "easy"));
});

test("choose two and choose three are right only with exactly the right options, in any order", () => {
  const two = mk("two", 5, "bd");
  assert.equal(isRight(two, ["b", "d"]), true);
  assert.equal(isRight(two, ["d", "b"]), true);
  for (const picks of [undefined, [], ["b"], ["b", "c"], ["a", "c"], ["b", "d", "e"]]) assert.equal(isRight(two, picks), false, `two: ${picks}`);
  const three = mk("three", 6, "ace");
  assert.equal(isRight(three, ["e", "a", "c"]), true);
  for (const picks of [["a", "c"], ["a", "c", "f"], ["a", "b", "c", "e"], ["b", "d", "f"]]) assert.equal(isRight(three, picks), false, `three: ${picks}`);
});

test("the score counts a part of the right options as wrong and splits the result by domain", async () => {
  const { domains } = await saaC03();
  const list = [mk("q1", 4, "a", 1), mk("q2", 5, "bd", 1), mk("q3", 6, "ace", 2), mk("q4", 6, "ace", 4), mk("q5", 4, "c", 4)];
  const a = { ...newAttempt("easy", list, "learn", false), picked: { q1: ["a"], q2: ["d", "b"], q3: ["a", "c"], q4: ["c", "e", "a"] } };
  const s = score(domains, list, a);
  assert.deepEqual([s.right, s.total], [3, 5]);
  assert.deepEqual(s.perDomain.map((d) => `${d.id}: ${d.right}/${d.total}`), ["1: 2/2", "2: 0/1", "3: 0/0", "4: 1/2"]);
});

test("in every live paper, all right answers score full marks and one missing pick costs one question", async () => {
  const { domains, levels } = await saaC03();
  for (const { id, count } of levels) {
    const list = await loadQuestions("saa-c03", id);
    const picked = Object.fromEntries(list.map((q) => [q.id, [...q.correct].reverse()]));
    const a = { ...newAttempt(id, list, "exam", true), picked };
    assert.equal(score(domains, list, a).right, count, id);
    const many = list.find((q) => q.correct.length > 1);
    if (many) assert.equal(score(domains, list, { ...a, picked: { ...picked, [many.id]: many.correct.slice(1) } }).right, count - 1, id);
  }
});

test("a saved attempt continues exactly where it stopped while its questions still exist", async () => {
  for (const id of LIVE) {
    const list = await loadQuestions("saa-c03", id);
    const fresh = newAttempt(id, list, "learn", true);
    const [first, second] = fresh.order;
    const saved = { ...fresh, idx: 2, picked: { [first]: [fresh.optOrder[first][0]] }, locked: [first], flagged: [second], spentMs: 90_000 };
    assert.deepEqual(resume(saved, list), saved, id);
  }
  assert.equal(resume(undefined, await loadQuestions("saa-c03", "easy")), null);
});

test("an attempt saved by the old version of the site opens unchanged", async () => {
  disk.set("billu-paper-saa-c03-v1", OLD_SAVE);
  const store = load("saa-c03");
  const list = await loadQuestions("saa-c03", "easy");
  const old = JSON.parse(OLD_SAVE).attempts.easy;
  const a = resume(store.attempts.easy, list);
  assert.deepEqual(a, old);
  assert.equal(a!.order[a!.idx], old.order[3]);
  assert.deepEqual(store.options, { mode: "exam", timer: true });
  // Saving again and starting a new attempt must keep the shape, or an older open tab could not read it.
  save("saa-c03", store);
  assert.deepEqual(JSON.parse(disk.get("billu-paper-saa-c03-v1")!), JSON.parse(OLD_SAVE));
  assert.deepEqual(Object.keys(newAttempt("easy", list, "exam", true)).sort(), Object.keys(old).sort());
});

test("a removed question or changed options never break a saved attempt", () => {
  const list = [mk("q1", 4, "a"), mk("q2", 4, "b"), mk("q3", 4, "c"), mk("q4", 4, "d")];
  const saved = { ...newAttempt("easy", list, "learn", false), order: ["q1", "q2", "q3", "q4"], idx: 2, picked: { q1: ["a"], q2: ["b"], q3: ["a"] }, locked: ["q1", "q2", "q3"], flagged: ["q1", "q4"] };
  // q1 is gone, q2 has a fifth option now
  const a = resume(saved, [mk("q2", 5, "be"), list[2], list[3]])!;
  assert.deepEqual(a.order, ["q2", "q3", "q4"]);
  assert.equal(a.order[a.idx], "q3", "still on the same question");
  assert.deepEqual([...a.optOrder.q2].sort(), ["a", "b", "c", "d", "e"]);
  assert.deepEqual([a.picked, a.locked, a.flagged], [{ q3: ["a"] }, ["q3"], ["q4"]]);
  assert.equal(resume(saved, [mk("other", 4, "a")]), null, "nothing left to continue");
});

test("Course based lists only sections with questions, in course order, with their real counts, and no questions", async () => {
  const paper = await saaC03();
  const counts = await Promise.all(COURSE_SECTIONS.map(async (c) => ({ id: c.id, n: c.n, count: (await c.file()).default.length })));
  const filled = counts.filter((c) => c.count > 0);
  if (!filled.length) return assert.equal(paper.course, undefined, "no card while every section is empty");
  assert.deepEqual(paper.course!.sections.map((x) => [x.id, x.n, x.count]), filled.map((c) => [c.id, c.n, c.count]));
  assert.equal(paper.course!.group.id, "course");
  assert.ok(!paper.groups.some((g) => g.id === "course") && !paper.levels.some((l) => l.id === "course"), "the fixed papers stay as they are");
  assert.ok(paper.course!.sections.every((x) => !/[\u2013\u2014\u2192]/.test(x.title)), "no dashes or arrows in section names");
  assert.ok(!JSON.stringify(paper).includes('"question"'), "the page data has no questions in it");
});

test("course sections load with their own questions only, together in one quiz", async () => {
  const filled = [];
  for (const c of COURSE_SECTIONS) {
    const list = await loadSection("saa-c03", c.id);
    assert.equal(loadedSection("saa-c03", c.id), list, c.id);
    assert.ok(list.every((q) => q.level === "course" && q.section === c.id), c.id);
    if (list.length) filled.push(c.id);
  }
  const all = await loadSections("saa-c03", filled);
  assert.equal(new Set(all.map((q) => q.id)).size, all.length, "question ids are unique across sections");
  await assert.rejects(loadSection("saa-c03", "no-such-section"));
});

test("a course attempt keeps its sections, resumes where it stopped, and scores per section", () => {
  const sec = (q: PaperQuestion, section: string): PaperQuestion => ({ ...q, level: "course", section, pages: [10] });
  const list = [sec(mk("c1", 4, "a"), "iam"), sec(mk("c2", 4, "b"), "iam"), sec(mk("c3", 5, "ac"), "vpc")];
  const fresh = newAttempt("course", list, "learn", false, ["iam", "vpc"]);
  assert.deepEqual(fresh.sections, ["iam", "vpc"]);
  const saved = { ...fresh, idx: 1, picked: { c1: ["a"], c3: ["a"] }, locked: ["c1", "c3"] };
  disk.set("billu-paper-saa-c03-v1", JSON.stringify({ ...JSON.parse(OLD_SAVE), attempts: { ...JSON.parse(OLD_SAVE).attempts, course: saved }, course: { sections: ["iam", "vpc"], at: 1 } }));
  const store = load("saa-c03");
  assert.deepEqual(store.course, { sections: ["iam", "vpc"], at: 1 });
  assert.deepEqual(resume(store.attempts.course, list), saved, "resumes unchanged, sections included");
  assert.deepEqual(store.attempts.easy, JSON.parse(OLD_SAVE).attempts.easy, "the other levels are untouched");
  const per = scoreBySection([{ id: "vpc", n: 25 }, { id: "iam", n: 2 }, { id: "s3", n: 10 }], list, saved);
  assert.deepEqual(per.map((x) => `${x.id} ${x.right}/${x.total}`), ["vpc 0/1", "iam 1/2"], "in the order given, empty sections left out");
});

test("a store saved before Course based existed still loads, with no course pick", async () => {
  disk.set("billu-paper-saa-c03-v1", OLD_SAVE);
  const store = load("saa-c03");
  assert.equal(store.course, undefined);
  assert.equal(store.attempts.course, undefined);
  assert.equal(store.attempts.easy!.sections, undefined);
  assert.deepEqual(resume(store.attempts.easy, await loadQuestions("saa-c03", "easy")), JSON.parse(OLD_SAVE).attempts.easy);
});
