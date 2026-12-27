import { Art } from "@/components/ui/Art";
import type { ArtName } from "@/lib/billu-art";
import type { Format } from "@/lib/subjects";
import { FORMAT_LABEL } from "@/lib/subjects";
import { cn } from "@/lib/utils";

/** Subject id -> its icon. */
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

const FORMAT_ICON: Record<Format, ArtName> = { visual: "see", text: "read", quiz: "quiz" };

/** One quiet colour per format, the same everywhere, so people know what they get before they open it. */
export const FORMAT_COLOR: Record<Format, { text: string; soft: string }> = {
  visual: { text: "text-sky-700 dark:text-sky-300", soft: "bg-sky-500/15 text-sky-700 dark:text-sky-300" },
  text: { text: "text-emerald-700 dark:text-emerald-300", soft: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" },
  quiz: { text: "text-amber-700 dark:text-amber-300", soft: "bg-amber-500/15 text-amber-700 dark:text-amber-300" },
};

/** The icon and name of a format, in its colour. */
export function FormatName({ format, className }: { format: Format; className?: string }) {
  return (
    <span className={cn("inline-flex shrink-0 items-center gap-1.5 font-semibold [--art-hot:currentColor]", FORMAT_COLOR[format].text, className)}>
      <Art name={FORMAT_ICON[format]} size={18} />
      {FORMAT_LABEL[format]}
    </span>
  );
}
