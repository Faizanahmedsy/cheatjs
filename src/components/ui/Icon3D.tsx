import { Art } from "@/components/ui/Art";
import type { ArtName } from "@/lib/billu-art";

/** Subject id -> its picture. A subject with no picture yet simply shows none. */
export const SUBJECT_ICON: Record<string, ArtName> = {
  explainers: "visuals",
  dsa: "dsa",
  "gen-ai": "ai-ml",
  aws: "aws",
  "system-design": "system-design",
  "cs-core": "cs-core",
  javascript: "javascript",
  quiz: "quiz",
};

/** Name of a page inside a subject -> its picture. */
export const TAB_ICON: Record<string, ArtName> = {
  Visuals: "see",
  Course: "course",
  "Deep Dive": "deep-dive",
  "Visual Lab": "lab",
  Notes: "notes",
  "SAA notes": "notes",
  Lessons: "learn",
  Cheatsheets: "cheatsheets",
  Problems: "problems",
  "Practice papers": "papers",
  Quiz: "quiz",
  Flashcards: "flashcards",
  "Revision sheets": "sheets",
};

/** One colour per step, used everywhere a step is named, so people learn the path at a glance. */
export const STEP_COLOR: Record<string, { text: string; soft: string; dot: string }> = {
  see: { text: "text-sky-700 dark:text-sky-300", soft: "bg-sky-500/15 text-sky-700 dark:text-sky-300", dot: "bg-sky-500 text-white" },
  learn: { text: "text-emerald-700 dark:text-emerald-300", soft: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300", dot: "bg-emerald-500 text-white" },
  practice: { text: "text-orange-700 dark:text-orange-300", soft: "bg-orange-500/15 text-orange-700 dark:text-orange-300", dot: "bg-orange-500 text-white" },
  revise: { text: "text-violet-700 dark:text-violet-300", soft: "bg-violet-500/15 text-violet-700 dark:text-violet-300", dot: "bg-violet-500 text-white" },
};

export const STEP_ICON: Record<string, ArtName> = { see: "see", learn: "learn", practice: "practice", revise: "revise" };

/** The picture used on cards, menus and step labels. Decorative, so no alt text. */
export function Icon3D({ name, size = 40, className = "" }: { name?: ArtName; size?: number; className?: string }) {
  return name ? <Art name={name} size={size} className={className} /> : null;
}
