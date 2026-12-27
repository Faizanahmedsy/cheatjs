import type { ReactNode } from "react";
import { BilluArt } from "@/components/ui/Art";
import type { BilluName } from "@/lib/billu-art";

/** Page header with a small, flat Billu on the right. He is decoration, so he has no alt text. */
export function CatHeader({ cat, children }: { cat: BilluName; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-6">
      <div className="min-w-0 flex-1">{children}</div>
      <BilluArt name={cat} size={104} className="hidden sm:block" />
    </div>
  );
}
