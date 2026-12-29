/**
 * Course based quiz validator (AWS SAA-C03, one quiz per course section).
 * Run: pnpm validate:course            every section, exits 1 on any error so the build stops
 *      pnpm validate:course iam vpc    only these sections (for writing one section at a time)
 *
 * Fails on: a section file that is missing or does not load, a duplicate id or question text, a slide page outside
 * the section, a question without slide pages, wrong option count (4 for one answer, 5 for two, 6 for three),
 * a right answer that is not an option, a missing reason for any option, "(Choose two.)" text that does not
 * match the number of right answers, an unknown domain or task, a question too short to be a scenario,
 * dashes or arrows in any text, and option lengths or answer letters that give the answer away.
 */
import { COURSE_SECTIONS } from "../src/data/exam-papers/saa-c03/course/sections";
import type { PaperQuestion } from "../src/data/exam-papers/types";

const TASKS = new Set(["1.1", "1.2", "1.3", "2.1", "2.2", "3.1", "3.2", "3.3", "3.4", "3.5", "4.1", "4.2", "4.3", "4.4"]);
const WORDS = ["", "", "two", "three", "four"];
const OPTIONS: Record<number, number> = { 1: 4, 2: 5, 3: 6 };
const BANNED = /[\u2014\u2013\u2192]/;
const MAX_SHARE = 0.45;
const MIN_WORDS = 22;

const words = (s: string) => s.trim().split(/\s+/).length;
const texts = (q: PaperQuestion) => [q.question, q.topic, q.code ?? "", ...q.options.map((o) => o.text), q.explanation.answer, q.explanation.simple, q.explanation.detail, q.explanation.tip, ...Object.values(q.explanation.options)];

async function main() {
  const only = process.argv.slice(2);
  const sections = only.length ? COURSE_SECTIONS.filter((s) => only.includes(s.id)) : COURSE_SECTIONS;
  if (only.length && sections.length !== only.length) {
    console.error(`Unknown section id. Known: ${COURSE_SECTIONS.map((s) => s.id).join(", ")}`);
    process.exit(1);
  }
  let errors = 0;
  let total = 0;
  const seenIds = new Set<string>();
  const seenText = new Map<string, string>();
  for (const s of sections) {
    const problems: string[] = [];
    let list: readonly PaperQuestion[] = [];
    try {
      list = (await s.file()).default;
    } catch (e) {
      problems.push(`does not load: ${String(e instanceof Error ? e.message : e).split("\n")[0]}`);
    }
    const [lo, hi] = s.pages;
    let longest = 0, shortest = 0, singles = 0;
    const letters: Record<string, number> = {};
    for (const q of list) {
      const r = (m: string) => problems.push(`${q.id}: ${m}`);
      if (!q.id.startsWith(`saa-c-${s.id}-`)) r(`id must start with saa-c-${s.id}-`);
      if (seenIds.has(q.id)) r("duplicate id");
      seenIds.add(q.id);
      const key = q.question.toLowerCase().replace(/\W+/g, " ").trim();
      if (seenText.has(key)) r(`same question text as ${seenText.get(key)}`);
      seenText.set(key, q.id);
      if (q.section !== s.id) r(`section must be "${s.id}"`);
      if (!q.pages?.length) r("needs slide pages (p)");
      for (const p of q.pages ?? []) if (!Number.isInteger(p) || p < lo || p > hi) r(`slide page ${p} is outside this section (${lo}-${hi})`);
      if (![1, 2, 3, 4].includes(q.domain)) r("domain must be 1 to 4");
      if (!TASKS.has(q.task)) r(`unknown task ${q.task}`);
      const n = q.correct.length;
      if (!OPTIONS[n]) r(`${n} right answers is not allowed`);
      else if (q.options.length !== OPTIONS[n]) r(`${n} right answer(s) needs ${OPTIONS[n]} options, has ${q.options.length}`);
      const ids = q.options.map((o) => o.id);
      for (const c of q.correct) if (!ids.includes(c)) r(`right answer ${c} is not an option`);
      if (new Set(q.correct).size !== n) r("right answer listed twice");
      for (const id of ids) if (!q.explanation.options[id]?.trim()) r(`no reason for option ${id}`);
      if (Object.keys(q.explanation.options).length !== ids.length) r("one reason per option, no more");
      const says = /\(Choose (two|three|four)\.\)$/.exec(q.question);
      if (n > 1 && (!says || says[1] !== WORDS[n])) r(`must end with "(Choose ${WORDS[n]}.)"`);
      if (n === 1 && says) r(`says "(Choose ${says[1]}.)" but has one right answer`);
      if (words(q.question) < MIN_WORDS) r(`question has ${words(q.question)} words; a scenario needs at least ${MIN_WORDS}`);
      for (const t of texts(q)) if (BANNED.test(t)) r(`dash or arrow in "${t.slice(0, 60)}"`);
      for (const f of ["answer", "simple", "detail", "tip"] as const) if (!q.explanation[f]?.trim()) r(`empty ${f}`);
      if (new Set(q.options.map((o) => o.text.trim().toLowerCase())).size !== q.options.length) r("two options have the same text");
      const right = q.options.filter((o) => q.correct.includes(o.id)).map((o) => o.text.length);
      const wrong = q.options.filter((o) => !q.correct.includes(o.id)).map((o) => o.text.length);
      if (Math.min(...right) > 1.5 * Math.max(...wrong)) r("the right answer is far longer than every wrong one");
      if (n === 1) {
        singles++;
        if (right[0] > Math.max(...wrong)) longest++;
        if (right[0] < Math.min(...wrong)) shortest++;
        letters[q.correct[0]] = (letters[q.correct[0]] ?? 0) + 1;
      }
    }
    if (singles >= 6) {
      if (longest / singles > MAX_SHARE) problems.push(`the right answer is the longest option in ${longest} of ${singles} single-answer questions`);
      if (shortest / singles > MAX_SHARE) problems.push(`the right answer is the shortest option in ${shortest} of ${singles} single-answer questions`);
      for (const [l, c] of Object.entries(letters)) if (c / singles > 0.4) problems.push(`option ${l} is right in ${c} of ${singles} single-answer questions`);
    }
    total += list.length;
    const multi = list.filter((q) => q.correct.length > 1).length;
    console.log(`${problems.length ? "✘" : "✔"} ${String(s.n).padStart(2)} ${s.title}: ${list.length} questions (${multi} choose more than one), slides ${lo}-${hi}`);
    for (const p of problems) console.log(`     ${p}`);
    errors += problems.length;
  }
  console.log(`${total} questions in ${sections.length} sections. ${errors ? `${errors} problem(s).` : "All checks pass."}`);
  process.exit(errors ? 1 : 0);
}

main();
