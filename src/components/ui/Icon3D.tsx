import { BASE_PATH } from "@/lib/base-path";

/** Subject id -> icon file in public/icons. A subject with no icon yet simply shows none. */
export const SUBJECT_ICON: Record<string, string> = {
  explainers: "birds-eye",
  dsa: "dsa",
  "gen-ai": "ai-ml",
  aws: "aws",
  "system-design": "system-design",
  "cs-core": "cs-core",
  javascript: "javascript",
  quiz: "quiz",
};

/** One colour per step, used everywhere a step is named, so people learn the path at a glance. */
export const STEP_COLOR: Record<string, { text: string; soft: string; dot: string }> = {
  see: { text: "text-sky-700 dark:text-sky-300", soft: "bg-sky-500/15 text-sky-700 dark:text-sky-300", dot: "bg-sky-500 text-white" },
  learn: { text: "text-emerald-700 dark:text-emerald-300", soft: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300", dot: "bg-emerald-500 text-white" },
  practice: { text: "text-orange-700 dark:text-orange-300", soft: "bg-orange-500/15 text-orange-700 dark:text-orange-300", dot: "bg-orange-500 text-white" },
  revise: { text: "text-violet-700 dark:text-violet-300", soft: "bg-violet-500/15 text-violet-700 dark:text-violet-300", dot: "bg-violet-500 text-white" },
};

export const STEP_ICON: Record<string, string> = { see: "see", learn: "learn", practice: "quiz", revise: "revise" };

/** The small 3D icon used on cards, menus and step labels. Decorative, so no alt text. */
export function Icon3D({ name, size = 40, className = "" }: { name?: string; size?: number; className?: string }) {
  if (!name) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`${BASE_PATH}/icons/${name}.webp`} width={size} height={size} alt="" aria-hidden="true" loading="lazy" decoding="async" className={`shrink-0 select-none ${className}`} draggable={false} />
  );
}
