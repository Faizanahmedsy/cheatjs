import { AWS_TRACK, DSA_COURSE_TRACK, GENAI_TRACK, SYSTEM_DESIGN_TRACK } from "@/lib/aws-v2/pages";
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
};

const pagesOf = (t: { pages: { slug: string }[] }) => t.pages.filter((p) => p.slug !== "home").length;

export const DSA_PROBLEM_TOTAL = 174;

export const PROGRESS_ROWS: ProgressRow[] = [
  { id: "be-aiml", group: "Bird's Eye", label: "AI and ML chapters", href: "/explainers/ai-ml", total: 22, prefix: "be:aiml:" },
  { id: "be-backend", group: "Bird's Eye", label: "Backend and system design chapters", href: "/explainers/backend", total: 12, prefix: "be:backend:" },
  { id: "lab-genai", group: "Gen AI", label: "Visual Lab topics", href: "/ai-engineering/visual-lab", total: SCENARIOS.length, prefix: "lab:" },
  { id: "notes-genai", group: "Gen AI", label: "Notes", href: GENAI_TRACK.base, total: pagesOf(GENAI_TRACK), prefix: `${GENAI_TRACK.id}:` },
  { id: "dsa-course", group: "DSA", label: "Course lessons", href: DSA_COURSE_TRACK.base, total: pagesOf(DSA_COURSE_TRACK), prefix: `${DSA_COURSE_TRACK.id}:` },
  { id: "dsa-problems", group: "DSA", label: "Visual Lab problems", href: "/visualizer", total: DSA_PROBLEM_TOTAL, prefix: "viz:", legacy: "viz-done-problems" },
  { id: "notes-aws", group: "AWS", label: "SAA notes", href: AWS_TRACK.base, total: pagesOf(AWS_TRACK), prefix: `${AWS_TRACK.id}:` },
  { id: "sd-lessons", group: "System Design", label: "Lessons", href: SYSTEM_DESIGN_TRACK.base, total: pagesOf(SYSTEM_DESIGN_TRACK), prefix: `${SYSTEM_DESIGN_TRACK.id}:` },
];

/** How many items of a row are done. DSA problems also live in the older viz store. */
export function countDone(row: ProgressRow, doneKeys: string[]): number {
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
