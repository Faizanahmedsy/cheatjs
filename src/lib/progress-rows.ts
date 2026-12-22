import { LESSONS as DEEP_DIVE_LESSONS } from "@/lib/deep-dive/lessons";
import { AWS_LESSONS } from "@/lib/deep-dive/aws";
import { AWS_TRACK, CS_CORE_TRACK, DSA_COURSE_TRACK, GENAI_TRACK, SYSTEM_DESIGN_TRACK } from "@/lib/aws-v2/pages";
import { SCENARIOS } from "@/components/ai-lab/scenarios";

/** Everything that counts toward progress, grouped the way the learner thinks of it. */
export type ProgressRow = {
  id: string;
  group: string;
  label: string;
  href: string;
  total: number;
  /** done-key prefix in the study store */
  prefix: string;
  /** older store that also holds progress for this row */
  legacy?: string;
  /** count comes from a store that is not the study store */
  custom?: "quiz";
};

const pagesOf = (t: { pages: { slug: string }[] }) => t.pages.filter((p) => p.slug !== "home").length;

export const DSA_PROBLEM_TOTAL = 174;

export const PROGRESS_ROWS: ProgressRow[] = [
  { id: "be-aiml", group: "Bird's Eye", label: "AI and ML chapters", href: "/explainers/ai-ml", total: 22, prefix: "be:aiml:" },
  { id: "be-backend", group: "Bird's Eye", label: "Backend and system design chapters", href: "/explainers/backend", total: 12, prefix: "be:backend:" },
  { id: "be-dsa", group: "Bird's Eye", label: "DSA chapters", href: "/explainers/dsa", total: 8, prefix: "be:dsa:" },
  { id: "be-aws", group: "Bird's Eye", label: "AWS chapters", href: "/explainers/aws", total: 6, prefix: "be:aws:" },
  { id: "be-cs", group: "Bird's Eye", label: "CS Core chapters", href: "/explainers/cs-core", total: 8, prefix: "be:cs:" },
  { id: "lab-genai", group: "AI & ML", label: "Visual Lab topics", href: "/ai-engineering/visual-lab", total: SCENARIOS.length, prefix: "lab:" },
  { id: "notes-genai", group: "AI & ML", label: "Notes", href: GENAI_TRACK.base, total: pagesOf(GENAI_TRACK), prefix: `${GENAI_TRACK.id}:` },
  { id: "dsa-course", group: "DSA", label: "Course lessons", href: DSA_COURSE_TRACK.base, total: pagesOf(DSA_COURSE_TRACK), prefix: `${DSA_COURSE_TRACK.id}:` },
  { id: "dsa-problems", group: "DSA", label: "Visual Lab problems", href: "/visualizer", total: DSA_PROBLEM_TOTAL, prefix: "viz:", legacy: "viz-done-problems" },
  { id: "dsa-deep", group: "DSA", label: "Deep Dive lessons", href: "/deep-dive", total: DEEP_DIVE_LESSONS.length, prefix: "deep-dive:" },
  { id: "aws-lab", group: "AWS", label: "AWS Lab lessons", href: "/aws-lab", total: AWS_LESSONS.length, prefix: "aws-lab:" },
  { id: "quiz", group: "Practice", label: "Interview Quiz: questions answered right", href: "/interview-quiz", total: 0, prefix: "iq:", legacy: "billu-iq-stats-v1", custom: "quiz" },
  { id: "notes-aws", group: "AWS", label: "SAA notes", href: AWS_TRACK.base, total: pagesOf(AWS_TRACK), prefix: `${AWS_TRACK.id}:` },
  { id: "sd-lessons", group: "System Design", label: "Lessons", href: SYSTEM_DESIGN_TRACK.base, total: pagesOf(SYSTEM_DESIGN_TRACK), prefix: `${SYSTEM_DESIGN_TRACK.id}:` },
  { id: "cs-lessons", group: "CS Core", label: "Lessons and revision sheets", href: CS_CORE_TRACK.base, total: pagesOf(CS_CORE_TRACK), prefix: `${CS_CORE_TRACK.id}:` },
];

/** How many items of a row are done. DSA problems also live in the older viz store. */
export function countDone(row: ProgressRow, doneKeys: string[]): number {
  if (row.custom === "quiz") {
    try {
      const raw = JSON.parse(window.localStorage.getItem("billu-iq-stats-v1") ?? "{}") as { byQuestion?: Record<string, { last?: string }> };
      return Math.min(Object.values(raw.byQuestion ?? {}).filter((q) => q.last === "correct").length, row.total || Infinity);
    } catch {
      return 0;
    }
  }
  let n = doneKeys.filter((k) => k.startsWith(row.prefix)).length;
  if (row.legacy && typeof window !== "undefined") {
    try {
      n += (JSON.parse(window.localStorage.getItem(row.legacy) ?? "[]") as string[]).length;
    } catch {
      /* ignore */
    }
  }
  return Math.min(n, row.total);
}
