/**
 * Exam practice paper validator (AWS SAA-C03).
 * Run: pnpm validate:papers   (exits 1 on any error in a live paper, so the build stops)
 *
 * It reads the live papers (the list in src/data/exam-papers/saa-c03/index.ts) and every exam-N folder on disk.
 * A problem in a live paper is an error. A folder that is not in the list is a paper still being written:
 * its problems are reported and the build goes on, because the site never shows it.
 *
 * Every paper fails on: duplicate id, question text or topic label, wrong option count (4 for one answer, 5+ for several),
 * a right answer that is not an option, a missing reason for any option, "(Choose two.)" text that does
 * not match the number of right answers, an unknown task statement, and a domain mix per level that is
 * not the planned one (close to the official 30 / 26 / 24 / 20 weighting).
 * Also fails when option length gives the answer away: a right answer clearly longer than every wrong one,
 * or a level where the right answer is the longest (or the shortest) option too often.
 *
 * Exam level papers have stricter rules on top, see `checkExamPaper` and `checkExamQuestion`.
 */
import { existsSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { SAA_C03_FILES } from "../src/data/exam-papers/saa-c03";
import type { Level, PaperQuestion } from "../src/data/exam-papers/types";

const LIST = "src/data/exam-papers/saa-c03/index.ts";
const DATA = path.join(__dirname, "../src/data/exam-papers/saa-c03");
const PARTS = ["1-secure", "2-resilient", "3-performing", "4-cost"];
const EXAMS: readonly Level[] = ["exam1", "exam2", "exam3", "exam4", "exam5", "exam6"];
const isExam = (level: Level) => EXAMS.includes(level);

const FULL = [20, 17, 15, 13];
const PLAN: Record<string, readonly number[]> = { easy: [6, 5, 5, 4], medium: [8, 6, 6, 5], hard: FULL, mock2: FULL, mock3: FULL };
const TASKS = new Set(["1.1", "1.2", "1.3", "2.1", "2.2", "3.1", "3.2", "3.3", "3.4", "3.5", "4.1", "4.2", "4.3", "4.4"]);
const WORDS = ["", "", "two", "three", "four"];
/** One in four is pure chance. Above this share, "always pick the longest" starts to pay off. */
const MAX_SHARE = 0.45;

/** Exam level papers only. */
const EXAM = {
  tasks: { "1.1": 7, "1.2": 7, "1.3": 6, "2.1": 9, "2.2": 8, "3.1": 3, "3.2": 3, "3.3": 3, "3.4": 3, "3.5": 3, "4.1": 4, "4.2": 3, "4.3": 3, "4.4": 3 } as Record<string, number>,
  /** How many questions have one, two and three right answers. */
  answers: { 1: 53, 2: 10, 3: 2 } as Record<number, number>,
  /** Options for a question with one, two and three right answers. */
  options: { 1: 4, 2: 5, 3: 6 } as Record<number, number>,
  words: { min: 30, max: 145, medianMin: 60, medianMax: 95 },
  maxShare: 0.35,
  /** Old names, closed services and characters that must not appear. */
  banned: /launch configuration|origin access identity|\bOAI\b|S3 Select|QuickSight|Kinesis Data Firehose|Kinesis Data Analytics|Snowcone|Snowmobile|App Runner|\bQLDB\b|Timestream|AWS SSO|Elastic Transcoder|\u2014|\u2192|\u2013/,
};

type Report = (message: string) => void;
interface Sheet {
  level: Level;
  live: boolean;
  /** Parts that are not on disk yet (exam level papers only). */
  missing: string[];
  questions: readonly PaperQuestion[];
  problems: string[];
}

const wordCount = (s: string) => s.trim().split(/\s+/).length;
const median = (a: readonly number[]) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)] ?? 0;
const lengths = (q: PaperQuestion, right: boolean) => q.options.filter((o) => q.correct.includes(o.id) === right).map((o) => o.text.length);
const countBy = <T extends string | number>(list: readonly PaperQuestion[], key: (q: PaperQuestion) => T) => {
  const out = {} as Record<T, number>;
  for (const q of list) out[key(q)] = (out[key(q)] ?? 0) + 1;
  return out;
};
const mix = (list: readonly PaperQuestion[]) => [1, 2, 3, 4].map((d) => list.filter((q) => q.domain === d).length);
const firstLine = (e: unknown) => String(e instanceof Error ? e.message : e).split("\n")[0];

async function readSheet(level: Level): Promise<Sheet> {
  const file = SAA_C03_FILES[level];
  const sheet: Sheet = { level, live: !!file, missing: [], questions: [], problems: [] };
  let listed: readonly PaperQuestion[] | undefined;
  if (file) {
    try {
      listed = (await file()).default;
      sheet.questions = listed;
    } catch (e) {
      sheet.problems.push(`is in the list of ${LIST} but does not load: ${firstLine(e)}`);
    }
  }
  if (!isExam(level)) return sheet;

  // Exam level papers are also read part by part, so a paper can be checked while it is being written.
  const joined: PaperQuestion[] = [];
  for (const part of PARTS) {
    const at = path.join(DATA, `exam-${level.slice(4)}`, `${part}.ts`);
    if (!existsSync(at)) {
      sheet.missing.push(part);
      continue;
    }
    try {
      const list = ((await import(pathToFileURL(at).href)) as { default: readonly PaperQuestion[] }).default;
      const domain = Number(part[0]);
      for (const q of list) if (q.domain !== domain) sheet.problems.push(`${q.id}: domain ${q.domain} is in part ${part}`);
      joined.push(...list);
    } catch (e) {
      sheet.problems.push(`part ${part} does not load: ${firstLine(e)}`);
    }
  }
  if (listed && listed.map((q) => q.id).join() !== joined.map((q) => q.id).join()) sheet.problems.push(`index.ts does not join the four parts in order`);
  sheet.questions = joined;
  return sheet;
}

/** Rules for every question of every paper. */
function checkQuestion(q: PaperQuestion, level: Level, report: Report) {
  if (q.level !== level) report(`belongs to "${q.level}", not to "${level}"`);
  if (!TASKS.has(q.task) || q.task[0] !== String(q.domain)) report(`task ${q.task} does not belong to domain ${q.domain}`);
  const n = q.correct.length;
  if (n < 1) report(`no right answer`);
  if (n === 1 && q.options.length !== 4) report(`one right answer needs exactly 4 options`);
  if (n > 1 && q.options.length < 5) report(`${n} right answers need 5 or more options`);
  const opt = new Set(q.options.map((o) => o.id));
  for (const c of q.correct) if (!opt.has(c)) report(`right answer ${c} is not an option`);
  for (const o of q.options) {
    const r = q.explanation.options[o.id];
    if (!r || r.trim().length < 10) report(`missing reason for option ${o.id}`);
    if (/all of the above|none of the above/i.test(o.text)) report(`"all/none of the above" option`);
  }
  if (Object.keys(q.explanation.options).length !== q.options.length) report(`reasons count does not match options`);
  const says = /\(Choose (two|three|four)\.\)$/.exec(q.question);
  if (n > 1 && (!says || says[1] !== WORDS[n])) report(`must end with "(Choose ${WORDS[n]}.)"`);
  if (n === 1 && says) report(`says choose ${says[1]} but has one answer`);
  for (const k of ["answer", "simple", "detail", "tip"] as const) if (!q.explanation[k]?.trim()) report(`empty ${k}`);
  // The right option must not stand out as the long one. Exam level papers allow a little less.
  const right = Math.min(...lengths(q, true));
  const top = Math.max(...lengths(q, false));
  if (right > top * (isExam(level) ? 1.12 : 1.15) + 3) report(`right answer is much longer than every wrong option (${right} vs ${top})`);
}

/** Extra rules for one exam level question. */
function checkExamQuestion(q: PaperQuestion, report: Report) {
  const n = q.correct.length;
  if (!EXAM.options[n]) report(`${n} right answers, but only 1, 2 or 3 are allowed`);
  else if (q.options.length !== EXAM.options[n]) report(`${n} right answer${n > 1 ? "s need" : " needs"} exactly ${EXAM.options[n]} options, not ${q.options.length}`);
  const words = wordCount(q.question);
  if (words < EXAM.words.min || words > EXAM.words.max) report(`question has ${words} words, allowed are ${EXAM.words.min} to ${EXAM.words.max}`);
  for (const o of q.options) {
    const right = q.correct.includes(o.id);
    if (/^Right\b/.test(q.explanation.options[o.id] ?? "") !== right) report(`reason ${o.id} ${right ? "must" : "must not"} start with "Right"`);
  }
  const hit = EXAM.banned.exec([q.topic, q.question, q.code ?? "", ...q.options.map((o) => o.text), JSON.stringify(q.explanation)].join("\n"));
  if (hit) report(`banned text "${hit[0]}"`);
}

/** Extra rules for a complete exam level paper. */
function checkExamPaper(list: readonly PaperQuestion[], level: Level, report: Report) {
  list.forEach((q, i) => {
    const id = `saa-p${level.slice(4)}-${String(i + 1).padStart(3, "0")}`;
    if (q.id !== id) report(`question ${i + 1} has the id ${q.id} instead of ${id}`);
  });
  const tasks = countBy(list, (q) => q.task);
  for (const [task, want] of Object.entries(EXAM.tasks)) if ((tasks[task] ?? 0) !== want) report(`task ${task} has ${tasks[task] ?? 0} questions instead of ${want}`);
  const answers = countBy(list, (q) => q.correct.length);
  for (const [n, want] of Object.entries(EXAM.answers)) if ((answers[Number(n)] ?? 0) !== want) report(`${answers[Number(n)] ?? 0} questions have ${n} right answer${n === "1" ? "" : "s"} instead of ${want}`);
  const mid = median(list.map((q) => wordCount(q.question)));
  if (mid < EXAM.words.medianMin || mid > EXAM.words.medianMax) report(`median question length is ${mid} words, allowed are ${EXAM.words.medianMin} to ${EXAM.words.medianMax}`);
}

/** How often the right answer of a single-answer question is the longest and the shortest option. */
function lengthShare(list: readonly PaperQuestion[]) {
  const single = list.filter((q) => q.correct.length === 1);
  return {
    of: single.length,
    longest: single.filter((q) => lengths(q, true)[0] > Math.max(...lengths(q, false))).length,
    shortest: single.filter((q) => lengths(q, true)[0] < Math.min(...lengths(q, false))).length,
  };
}

async function main() {
  const levels = [...(Object.keys(SAA_C03_FILES) as Level[]), ...EXAMS.filter((l) => !SAA_C03_FILES[l])];
  const sheets: Sheet[] = [];
  for (const level of levels) sheets.push(await readSheet(level));

  // Live papers come first, so when two papers share something, the one still being written gets the message.
  const seen = { id: new Map<string, string>(), text: new Map<string, string>(), topic: new Map<string, string>() };
  const unique = (kind: keyof typeof seen, value: string, id: string, report: Report, label: string) => {
    const k = value.toLowerCase().replace(/\s+/g, " ").trim();
    const other = seen[kind].get(k);
    if (other) report(`${label} already used by ${other}`);
    else seen[kind].set(k, id);
  };

  for (const { level, live, missing, questions, problems } of sheets) {
    for (const q of questions) {
      const report: Report = (m) => problems.push(`${q.id}: ${m}`);
      unique("id", q.id, q.id, report, "id");
      unique("text", q.question, q.id, report, "question text");
      unique("topic", q.topic, q.id, report, `topic "${q.topic}"`);
      checkQuestion(q, level, report);
      if (isExam(level)) checkExamQuestion(q, report);
    }
    if (missing.length === PARTS.length && !live) {
      console.log(`${level}: not started`);
      continue;
    }
    if (missing.length) problems.push(`missing part ${missing.join(", ")}`);
    const share = lengthShare(questions);
    const words = questions.map((q) => wordCount(q.question));
    console.log(`${level}: ${live ? "live" : "not live yet"}, ${questions.length} questions (${mix(questions).join("/")}), right answer is the longest in ${share.longest} and the shortest in ${share.shortest} of ${share.of} single-answer questions, question words median ${median(words)} (${Math.min(...words)} to ${Math.max(...words)})`);
    // The rules for a whole paper make sense only when all parts are there.
    if (missing.length) continue;
    const report: Report = (m) => problems.push(m);
    const plan = PLAN[level] ?? FULL;
    if (mix(questions).join() !== plan.join()) report(`domain mix ${mix(questions).join("/")} should be ${plan.join("/")}`);
    const maxShare = isExam(level) ? EXAM.maxShare : MAX_SHARE;
    if (share.longest > share.of * maxShare) report(`right answer is the longest option too often (${share.longest} of ${share.of})`);
    if (share.shortest > share.of * maxShare) report(`right answer is the shortest option too often (${share.shortest} of ${share.of})`);
    if (isExam(level)) checkExamPaper(questions, level, report);
  }

  // Hand picked clue words: every question of a live exam paper has them, copied exactly from its text.
  for (const [level, file] of Object.entries(SAA_C03_FILES)) {
    if (!isExam(level as Level)) continue;
    const sheet = sheets.find((s) => s.level === level)!;
    for (const q of (await file!()).default) {
      if (!q.clues?.length) sheet.problems.push(`${q.id}: no clue phrases in clues.ts`);
      for (const c of q.clues ?? []) if (!q.question.includes(c)) sheet.problems.push(`${q.id}: clue "${c}" is not in the question`);
    }
  }

  const live = sheets.filter((s) => s.live);
  const positions = countBy(live.flatMap((s) => s.questions).filter((q) => q.correct.length === 1), (q) => `${q.level}:${q.correct[0]}`);
  console.log(`SAA-C03 papers: ${live.reduce((n, s) => n + s.questions.length, 0)} live questions in ${live.length} papers.`);
  console.log("Right-answer positions (single answer):", JSON.stringify(positions));

  for (const { level, problems, questions } of sheets.filter((s) => !s.live && s.questions.length + s.problems.length > 0)) {
    if (problems.length) console.warn(`\n${level} is not live yet and has ${problems.length} open point(s). The build goes on:\n` + problems.map((p) => `  - ${p}`).join("\n"));
    else console.log(`\n${level} is finished (${questions.length} questions, every rule passes). To publish it, remove the "//" in front of its line in ${LIST}.`);
  }

  const errors = live.flatMap((s) => s.problems.map((p) => `${s.level}: ${p}`));
  if (errors.length) {
    console.error(`\n${errors.length} error(s):\n` + errors.map((e) => `  - ${e}`).join("\n"));
    process.exit(1);
  }
  console.log("OK");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
