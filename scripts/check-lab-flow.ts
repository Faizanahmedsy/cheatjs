/**
 * Gen AI Visual Lab flow checker.
 *
 * Walks every topic in syllabus order, Simple-mode text only (step titles, "simple" and "easy" text),
 * and enforces the two beginner rules:
 *   1. A term must be INTRODUCED before it is used. A term is introduced in the first step whose title
 *      names it or whose text puts it in **bold**. Any plain earlier mention is a "used before explained".
 *   2. At most MAX_NEW new terms per step, so no step dumps several new words at once.
 *
 * Run: pnpm check:lab        (exits 1 when anything is flagged, so the build stops)
 * Terms that are everyday English (data, model…) are skipped via EVERYDAY.
 */
import { GLOSSARY } from "../src/components/ai-lab/engine/glossary";
import { SCENARIOS } from "../src/components/ai-lab/scenarios";
import type { Scenario } from "../src/components/ai-lab/engine/types";

const MAX_NEW = 3;
/** Words common enough in plain English that a beginner needs no definition. */
const EVERYDAY = new Set(["data", "model", "training", "prediction", "accuracy", "feature", "token", "prompt", "agent", "workflow", "eval", "guardrails", "ai", "pixel", "layer", "batch", "label", "dataset", "pii", "drift", "variance", "key", "value", "chunk", "temperature"]);
/** Steps that only preview later topics (a roadmap), not teach them. */
const PREVIEW_STEPS = new Set(["roadmap", "use-well"]);

type Term = { key: string; names: string[] };
const terms: Term[] = Object.entries(GLOSSARY)
  .filter(([k]) => !EVERYDAY.has(k))
  .map(([key, g]) => {
    const base = g.term.replace(/\s*\(.*?\)\s*/g, " ").trim();
    const names = new Set([base, ...base.split(/\s*\/\s*/)].map((n) => n.toLowerCase()).filter((n) => n.length > 2));
    return { key, names: [...names] };
  });

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const mentions = (text: string, t: Term) => t.names.some((n) => new RegExp(`(^|[^a-z])${esc(n)}(s|es)?([^a-z]|$)`, "i").test(text));
const bolds = (text: string) => [...text.matchAll(/\*\*(.+?)\*\*/g)].map((m) => m[1]).join(" | ");
const plain = (s: string) => s.replace(/\{\{([^}|]+)\|([^}]+)\}\}/g, "$2").replace(/\{\{([^}]+)\}\}/g, "$1");

async function main() {
  const introduced = new Map<string, string>();
  const problems: string[] = [];
  for (const meta of SCENARIOS) {
    const s: Scenario = (await meta.load()).default;
    s.steps.forEach((st, i) => {
      if (PREVIEW_STEPS.has(st.id)) return;
      const where = `${meta.num}. ${s.title} › step ${i + 1} “${st.title}”`;
      const text = plain(`${st.simple ?? ""} ${st.easy ?? st.explain}`);
      const fresh: string[] = [];
      for (const t of terms) {
        if (introduced.has(t.key)) continue;
        const intro = mentions(st.title, t) || mentions(bolds(text), t);
        if (intro) {
          introduced.set(t.key, where);
          fresh.push(t.names[0]);
        } else if (mentions(text, t)) {
          problems.push(`USED BEFORE EXPLAINED  “${t.names[0]}”  in ${where}`);
          introduced.set(t.key, `${where} (unexplained)`); // report once
        }
      }
      if (fresh.length > MAX_NEW) problems.push(`TOO MANY NEW WORDS (${fresh.length}: ${fresh.join(", ")})  in ${where}`);
    });
  }
  if (problems.length) {
    console.log(problems.join("\n"));
    console.log(`\n${problems.length} flow problem(s).`);
    process.exit(1);
  }
  console.log(`Lab flow OK: ${SCENARIOS.length} topics, ${introduced.size} terms introduced in order.`);
}
main();
