/**
 * Exam practice paper validator (AWS SAA-C03).
 * Run: pnpm validate:papers   (exits 1 on any error, so the build stops)
 *
 * Fails on: duplicate id or question text, wrong option count (4 for one answer, 5+ for several),
 * a right answer that is not an option, a missing reason for any option, "(Choose two.)" text that does
 * not match the number of right answers, an unknown task statement, and a domain mix per level that is
 * not the planned one (close to the official 30 / 26 / 24 / 20 weighting).
 * Also fails when option length gives the answer away: a right answer clearly longer than every wrong one,
 * or a level where the right answer is the longest (or the shortest) option too often.
 */
import { SAA_C03 } from "../src/data/exam-papers/saa-c03";

const PLAN: Record<string, [number, number, number, number]> = {
  easy: [6, 5, 5, 4],
  medium: [8, 6, 6, 5],
  hard: [20, 17, 15, 13],
  mock2: [20, 17, 15, 13],
  mock3: [20, 17, 15, 13],
};
const TASKS = new Set(["1.1", "1.2", "1.3", "2.1", "2.2", "3.1", "3.2", "3.3", "3.4", "3.5", "4.1", "4.2", "4.3", "4.4"]);
const WORDS = ["", "", "two", "three", "four"];

const errors: string[] = [];
const ids = new Set<string>();
const texts = new Set<string>();
const counts: Record<string, number[]> = Object.fromEntries(Object.keys(PLAN).map((k) => [k, [0, 0, 0, 0]]));
const positions: Record<string, number> = {};

for (const q of SAA_C03.questions) {
  const at = `${q.id}:`;
  if (ids.has(q.id)) errors.push(`${at} duplicate id`);
  ids.add(q.id);
  if (texts.has(q.question)) errors.push(`${at} duplicate question text`);
  texts.add(q.question);
  if (!TASKS.has(q.task) || q.task[0] !== String(q.domain)) errors.push(`${at} task ${q.task} does not belong to domain ${q.domain}`);
  const n = q.correct.length;
  if (n < 1) errors.push(`${at} no right answer`);
  if (n === 1 && q.options.length !== 4) errors.push(`${at} one right answer needs exactly 4 options`);
  if (n > 1 && q.options.length < 5) errors.push(`${at} ${n} right answers need 5 or more options`);
  const opt = new Set(q.options.map((o) => o.id));
  for (const c of q.correct) if (!opt.has(c)) errors.push(`${at} right answer ${c} is not an option`);
  for (const o of q.options) {
    const r = q.explanation.options[o.id];
    if (!r || r.trim().length < 10) errors.push(`${at} missing reason for option ${o.id}`);
    if (/all of the above|none of the above/i.test(o.text)) errors.push(`${at} "all/none of the above" option`);
  }
  if (Object.keys(q.explanation.options).length !== q.options.length) errors.push(`${at} reasons count does not match options`);
  const says = /\(Choose (two|three|four)\.\)$/.exec(q.question);
  if (n > 1 && (!says || says[1] !== WORDS[n])) errors.push(`${at} must end with "(Choose ${WORDS[n]}.)"`);
  if (n === 1 && says) errors.push(`${at} says choose ${says[1]} but has one answer`);
  for (const k of ["answer", "simple", "detail", "tip"] as const) if (!q.explanation[k]?.trim()) errors.push(`${at} empty ${k}`);
  for (const c of q.correct) {
    if (n === 1) positions[`${q.level}:${c}`] = (positions[`${q.level}:${c}`] ?? 0) + 1;
  }
  counts[q.level][q.domain - 1]++;
}

/** One in four is pure chance. Above this share, "always pick the longest" starts to pay off. */
const MAX_SHARE = 0.45;
for (const level of Object.keys(PLAN)) {
  const single = SAA_C03.questions.filter((q) => q.level === level && q.correct.length === 1);
  let longest = 0;
  let shortest = 0;
  for (const q of SAA_C03.questions.filter((x) => x.level === level)) {
    const right = q.options.filter((o) => q.correct.includes(o.id)).map((o) => o.text.length);
    const wrong = q.options.filter((o) => !q.correct.includes(o.id)).map((o) => o.text.length);
    const top = Math.max(...wrong);
    if (Math.min(...right) > top * 1.15 + 3) errors.push(`${q.id}: right answer is much longer than every wrong option (${Math.min(...right)} vs ${top})`);
    if (q.correct.length === 1 && right[0] > top) longest++;
    if (q.correct.length === 1 && right[0] < Math.min(...wrong)) shortest++;
  }
  console.log(`${level}: right answer is the longest in ${longest} and the shortest in ${shortest} of ${single.length} single-answer questions`);
  if (longest > single.length * MAX_SHARE) errors.push(`${level}: right answer is the longest option too often (${longest} of ${single.length})`);
  if (shortest > single.length * MAX_SHARE) errors.push(`${level}: right answer is the shortest option too often (${shortest} of ${single.length})`);
}

const topicSeen = new Map<string, string>();
for (const q of SAA_C03.questions) {
  const k = q.topic.toLowerCase();
  if (topicSeen.has(k)) errors.push(`${q.id}: topic "${q.topic}" already used by ${topicSeen.get(k)}`);
  else topicSeen.set(k, q.id);
}

for (const [level, plan] of Object.entries(PLAN)) {
  const got = counts[level];
  if (got.join() !== plan.join()) errors.push(`${level}: domain mix ${got.join("/")} should be ${plan.join("/")}`);
}

const total = SAA_C03.questions.length;
console.log(`SAA-C03 paper: ${total} questions. ` + Object.entries(counts).map(([l, c]) => `${l} ${c.reduce((a, b) => a + b, 0)} (${c.join("/")})`).join(", "));
console.log("Right-answer positions (single answer):", JSON.stringify(positions));
if (errors.length) {
  console.error(`\n${errors.length} error(s):\n` + errors.map((e) => `  - ${e}`).join("\n"));
  process.exit(1);
}
console.log("OK");
