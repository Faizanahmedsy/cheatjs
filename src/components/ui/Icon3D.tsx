import { BASE_PATH } from "@/lib/base-path";

/** Subject id -> icon file in public/icons. A subject with no icon yet simply shows none. */
export const SUBJECT_ICON: Record<string, string> = {
  explainers: "birds-eye",
  dsa: "dsa",
  "gen-ai": "ai-ml",
  aws: "aws",
  "system-design": "system-design",
  javascript: "javascript",
  quiz: "quiz",
};

export const STEP_ICON: Record<string, string> = { see: "see", learn: "learn", practice: "quiz", revise: "revise" };

/** The small 3D icon used on cards, menus and step labels. Decorative, so no alt text. */
export function Icon3D({ name, size = 40, className = "" }: { name?: string; size?: number; className?: string }) {
  if (!name) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`${BASE_PATH}/icons/${name}.png`} width={size} height={size} alt="" aria-hidden="true" loading="lazy" decoding="async" className={`shrink-0 select-none ${className}`} draggable={false} />
  );
}
