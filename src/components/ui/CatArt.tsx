import type { ReactNode } from "react";
import { BASE_PATH } from "@/lib/base-path";

/** Page header with the Billu cat picture on the right. The picture is decoration, so it has no alt text. */
export function CatHeader({ cat, children, size = 150 }: { cat: string; children: ReactNode; size?: number }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="min-w-0 flex-1">{children}</div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${BASE_PATH}/cats/${cat}.webp`} alt="" aria-hidden="true" width={size} height={size} loading="lazy" decoding="async" draggable={false} className="hidden shrink-0 select-none object-contain sm:block" style={{ width: size, height: size }} />
    </div>
  );
}
