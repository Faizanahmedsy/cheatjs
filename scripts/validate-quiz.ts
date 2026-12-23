/**
 * Interview Quiz bank validator.
 * Run: pnpm validate:quiz   (exits 1 on any error, so the build stops)
 *
 * Fails on: duplicate id, not exactly 4 options, option ids not a-d, a correctOptionId that does not exist,
 * a missing explanation section, a missing wrongReasons entry for any wrong option (or one for the right option),
 * an unknown topic or role or difficulty, a question filed under the wrong topic file, duplicate question text,
 * "all/none of the above" options. Warns on a lopsided correct-answer position and on topics below the size target.
 */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { DIFFICULTIES, OPTION_IDS, ROLE_IDS, ROLES, TOPIC_IDS, TOPICS, type Question, type Topic } from "../src/data/interview-quiz/types";
import jsCore from "../src/data/interview-quiz/js-core";
import typescript from "../src/data/interview-quiz/typescript";
import react from "../src/data/interview-quiz/react";
import nextjs from "../src/data/interview-quiz/nextjs";
import backend from "../src/data/interview-quiz/backend";
import databases from "../src/data/interview-quiz/databases";
import systemDesign from "../src/data/interview-quiz/system-design";
import web from "../src/data/interview-quiz/web";
import aiMl from "../src/data/interview-quiz/ai-ml";
import dsa from "../src/data/interview-quiz/dsa";
import aws from "../src/data/interview-quiz/aws";
import os from "../src/data/interview-quiz/os";
import networks from "../src/data/interview-quiz/networks";
import oop from "../src/data/interview-quiz/oop";

const FILES: Record<Topic, readonly Question[]> = {
  "js-core": jsCore,
  typescript,
  react,
  nextjs,
  backend,
  databases,
  "system-design": systemDesign,
  web,
  "ai-ml": aiMl,
  dsa,
  aws,
  os,
  networks,
  oop,
};

/** First release target: questions available per topic for each role. */
const TARGET_PER_ROLE = 25;
const STRICT_TARGET = process.argv.includes("--strict");

const errors: string[] = [];
const warnings: string[] = [];
const err = (q: Question | { id: string }, msg: string) => errors.push(`${q.id}: ${msg}`);

const norm = (s: string) => s.toLowerCase().replace(/[`*]/g, "").replace(/\s+/g, " ").trim();
const nonEmpty = (s: unknown): s is string => typeof s === "string" && s.trim().length > 0;

const ids = new Set<string>();
const texts = new Map<string, string>();
const optionTexts = new Set<string>();
const all: Question[] = [];

/** The right answer must not stand out by its length. One in four is pure chance, so 45% is the limit per topic. */
for (const [topic, list] of Object.entries(FILES) as Array<[Topic, readonly Question[]]>) {
  let longest = 0;
  for (const q of list) {
    const right = q.options.find((o) => o.id === q.correctOptionId)?.text.length ?? 0;
    const top = Math.max(...q.options.filter((o) => o.id !== q.correctOptionId).map((o) => o.text.length));
    if (right > top) longest++;
    if (right > top * 1.2 + 6) errors.push(`${q.id}: right answer is much longer than every wrong option (${right} vs ${top})`);
  }
  if (longest > list.length * 0.45) errors.push(`${topic}: right answer is the longest option too often (${longest} of ${list.length})`);
}

for (const [topic, list] of Object.entries(FILES) as Array<[Topic, readonly Question[]]>) {
  for (const q of list) {
    all.push(q);
    if (!nonEmpty(q.id)) {
      errors.push(`(${topic}): a question has no id`);
      continue;
    }
    if (ids.has(q.id)) err(q, "duplicate id");
    ids.add(q.id);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(q.id)) err(q, "id must be lowercase kebab-case");
    if (!(TOPIC_IDS as readonly string[]).includes(q.topic)) err(q, `unknown topic "${q.topic}"`);
    else if (q.topic !== topic) err(q, `topic "${q.topic}" is in the ${topic} file`);
    if (!q.id.startsWith(`${topic}-`)) err(q, `id should start with "${topic}-"`);
    if (!nonEmpty(q.subtopic)) err(q, "missing subtopic");
    if (!Array.isArray(q.roles) || q.roles.length === 0) err(q, "roles is empty");
    else for (const r of q.roles) if (!(ROLE_IDS as readonly string[]).includes(r)) err(q, `unknown role "${r}"`);
    if (!(DIFFICULTIES as readonly string[]).includes(q.difficulty)) err(q, `unknown difficulty "${q.difficulty}"`);
    if (!nonEmpty(q.question)) err(q, "missing question text");

    const key = norm(q.question) + (q.questionCode ? `|${norm(q.questionCode.code)}` : "");
    const dupe = texts.get(key);
    if (dupe) err(q, `duplicate question text (same as ${dupe})`);
    else texts.set(key, q.id);

    if (!Array.isArray(q.options) || q.options.length !== 4) {
      err(q, `needs exactly 4 options, has ${Array.isArray(q.options) ? q.options.length : 0}`);
      continue;
    }
    const optIds = q.options.map((o) => o.id);
    if (new Set(optIds).size !== 4 || !OPTION_IDS.every((o) => optIds.includes(o))) err(q, `option ids must be a, b, c, d (got ${optIds.join(",")})`);
    const seenOpt = new Set<string>();
    for (const o of q.options) {
      if (!nonEmpty(o.text)) err(q, `option ${o.id} is empty`);
      if (/^\s*(all|none) of the above\s*\.?\s*$/i.test(o.text) || /\b(all|none) of the above\b/i.test(o.text)) err(q, `option ${o.id} uses "all/none of the above"`);
      const n = norm(o.text);
      if (seenOpt.has(n)) err(q, `option ${o.id} duplicates another option`);
      seenOpt.add(n);
    }
    void optionTexts;
    if (!optIds.includes(q.correctOptionId)) err(q, `correctOptionId "${q.correctOptionId}" does not exist`);
    if (!nonEmpty(q.hint)) err(q, "missing hint");
    if (!Array.isArray(q.tags) || q.tags.length === 0) err(q, "missing tags");

    const e = q.explanation;
    if (!e) {
      err(q, "missing explanation");
      continue;
    }
    for (const k of ["shortAnswer", "simple", "technical", "interviewLine", "trap"] as const) if (!nonEmpty(e[k])) err(q, `explanation.${k} is missing`);
    if (e.shortAnswer && e.shortAnswer.length > 240) err(q, "explanation.shortAnswer should be one line (240 characters max)");
    if (e.simple && e.simple.length < 80) err(q, "explanation.simple is too short for an analogy");
    if (e.technical && e.technical.length < 120) err(q, "explanation.technical is too short");
    const sentences = (e.interviewLine ?? "").split(/(?<=[.!?])\s+/).filter(Boolean).length;
    if (e.interviewLine && (sentences < 2 || sentences > 4)) warnings.push(`${q.id}: interviewLine has ${sentences} sentences (aim for 2 to 3)`);
    const reasons = e.wrongReasons ?? {};
    for (const o of OPTION_IDS) {
      if (o === q.correctOptionId) {
        if (reasons[o] !== undefined) err(q, `wrongReasons has an entry for the correct option ${o}`);
      } else if (!nonEmpty(reasons[o])) err(q, `missing wrongReasons entry for option ${o}`);
    }
    for (const k of Object.keys(reasons)) if (!(OPTION_IDS as readonly string[]).includes(k)) err(q, `wrongReasons has unknown option id "${k}"`);
    if (e.code && (!nonEmpty(e.code.code) || !nonEmpty(e.code.language))) err(q, "explanation.code needs language and code");
    if (q.questionCode && (!nonEmpty(q.questionCode.code) || !nonEmpty(q.questionCode.language))) err(q, "questionCode needs language and code");
    if (e.code && e.code.code.split("\n").length > 22) warnings.push(`${q.id}: explanation code is ${e.code.code.split("\n").length} lines (phones fit about 18)`);
    if (e.code && e.code.code.split("\n").some((l) => l.length > 56)) warnings.push(`${q.id}: explanation code has a line over 56 characters (will scroll sideways on phones)`);
  }
}

// ---- counts ----
const pad = (s: string, n: number) => s.padEnd(n);
console.log("\nInterview Quiz bank");
console.log(pad("topic", 16) + pad("total", 7) + ROLES.map((r) => pad(r.short, 14)).join("") + "easy/med/hard   A/B/C/D");
let totalAll = 0;
for (const t of TOPICS) {
  const list = FILES[t.id];
  totalAll += list.length;
  const perRole = ROLES.map((r) => list.filter((q) => q.roles.includes(r.id)).length);
  const diff = DIFFICULTIES.map((d) => list.filter((q) => q.difficulty === d).length).join("/");
  const pos = OPTION_IDS.map((o) => list.filter((q) => q.correctOptionId === o).length);
  console.log(pad(t.short, 16) + pad(String(list.length), 7) + perRole.map((n) => pad(String(n), 14)).join("") + pad(diff, 16) + pos.join("/"));
  if (list.length >= 8) {
    const max = Math.max(...pos);
    if (max / list.length > 0.4) warnings.push(`${t.id}: correct answer is option ${OPTION_IDS[pos.indexOf(max)]} in ${max} of ${list.length} questions (spread it out)`);
  }
  for (const r of ROLES) {
    const n = list.filter((q) => q.roles.includes(r.id)).length;
    if (n < TARGET_PER_ROLE) (STRICT_TARGET ? errors : warnings).push(`${t.id} / ${r.id}: ${n} questions, target is ${TARGET_PER_ROLE}`);
  }
}
const roleTotals = ROLES.map((r) => `${r.short}: ${all.filter((q) => q.roles.includes(r.id)).length}`).join("   ");
console.log(`\nDistinct questions: ${totalAll}   |   per role (shared ones counted in each): ${roleTotals}`);

if (warnings.length) {
  console.log(`\n${warnings.length} warning(s):`);
  for (const w of warnings) console.log("  warn  " + w);
}
if (errors.length) {
  console.error(`\n${errors.length} ERROR(S):`);
  for (const e of errors) console.error("  FAIL  " + e);
  process.exit(1);
}
// The quiz and progress pages show these numbers without downloading the questions
writeFileSync(join(__dirname, "../src/data/interview-quiz/counts.json"), JSON.stringify(Object.fromEntries(TOPIC_IDS.map((t) => [t, FILES[t].length])), null, 1) + "\n");
console.log("\nValidator passed.");
