"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Art } from "@/components/ui/Art";
import type { ArtName } from "@/lib/billu-art";
import { cn } from "@/lib/utils";

export const TOOL_SLOT = "page-tools";

interface ToolProps {
  art: ArtName;
  /** One short word under the picture. */
  label: string;
  /** The full sentence, for the tooltip and screen readers. */
  title: string;
  onClick: () => void;
  on?: boolean;
  className?: string;
}

export function ToolButton({ art, label, title, onClick, on, className }: ToolProps) {
  return (
    <button type="button" onClick={onClick} title={title} aria-label={title} aria-pressed={on} data-on={on} className={cn("rail-item rail-tool", className)}>
      <span className="rail-tile"><Art name={art} size={24} /></span>
      {label}
    </button>
  );
}

/**
 * A tool of the open page (listen, text size, bookmark). It stays part of that page's code, but shows in the
 * menu on the right. Phones have no such menu: there the page shows its own button.
 */
export function RailTool({ order = 0, ...props }: ToolProps & { order?: number }) {
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  useEffect(() => setSlot(document.getElementById(TOOL_SLOT)), []);
  return slot ? createPortal(<div style={{ order }} className={props.className}><ToolButton {...props} className={undefined} /></div>, slot) : null;
}
