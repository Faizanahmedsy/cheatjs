import { ART, type ArtName } from "@/lib/billu-art";

/** One Billu Class icon. Decorative: the text next to it says what it is. */
export function Art({ name, size = 24, className = "" }: { name: ArtName; size?: number; className?: string }) {
  return <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" className={`shrink-0 select-none ${className}`} dangerouslySetInnerHTML={{ __html: ART[name] }} />;
}
