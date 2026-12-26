import { ART, ART_DEFS, type ArtName } from "@/lib/billu-art";

/** The shades every picture uses. Once per page, in the layout. */
export function ArtDefs() {
  return <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: "absolute" }} dangerouslySetInnerHTML={{ __html: `<defs>${ART_DEFS}</defs>` }} />;
}

/** One Billu Class picture. Decorative: the text next to it says what it is. */
export function Art({ name, size = 28, className = "" }: { name: ArtName; size?: number; className?: string }) {
  return <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true" focusable="false" className={`shrink-0 select-none ${className}`} dangerouslySetInnerHTML={{ __html: ART[name] }} />;
}
