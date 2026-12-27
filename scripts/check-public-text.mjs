#!/usr/bin/env node
// Billu Class is public. This stops a release when text on the site talks about its owner (his job, his plan,
// his private notes) instead of the learner. Runs inside `pnpm build`.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const RULES = [
  [/\bI am an? [^.\n"]{0,40}(engineer|developer|student|fresher)\b/i, "a prompt must not say who the learner is"],
  [/years? of experience, preparing/i, "a prompt must not say who the learner is"],
  [/Faizan|Devstree|Intelliwealth|FieldTrack|ZappieCare|Homeworth/i, "owner's name, employer or work project"],
  [/AI Writer Instructions|written [^.\n]{0,40}\bby AI\b|will be added in Batch|not part of the plan|Single source of truth\.<\/b>/i, "private working note"],
  [/^- \[x\] /m, "a checklist that is already ticked"],
  [/your Ubuntu laptop|You already use Ubuntu|\(you know this\)|you are already strongest|your experience counts|as a frontend developer\./i, "assumes the reader is the owner"],
];
// Where the owner is named on purpose (author credit), and the filter that removes these lines from the Notion pages.
const SKIP = new Set(["src/lib/aws-v2/notion.ts"]);
const CREDIT = /faizansaiyed\.in|Faizanahmedsy/i;

const files = execFileSync("git", ["ls-files", "-co", "--exclude-standard", "src", "content", "public", "scripts/birdseye"], { encoding: "utf8" })
  .split("\n").filter((f) => /\.(tsx?|m?js|json|md|html)$/.test(f) && !SKIP.has(f));
const bad = [];
for (const f of files) {
  let text;
  try { text = readFileSync(f, "utf8"); } catch { continue; } // deleted in the working copy
  text.split("\n").forEach((line, i) => {
    for (const [re, why] of RULES) {
      const m = re.exec(line);
      if (m && !CREDIT.test(line)) bad.push(`${f}:${i + 1}  ${why}: "${line.slice(Math.max(0, m.index - 30), m.index + 70).trim()}"`);
    }
  });
}
if (bad.length) {
  console.error(`Public text check failed:\n${bad.join("\n")}`);
  process.exit(1);
}
console.log(`Public text check: ${files.length} files, nothing about the owner.`);
