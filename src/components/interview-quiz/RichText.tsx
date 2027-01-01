import type { ReactNode } from "react";
import { clueRanges } from "@/lib/exam-papers/keywords";

function marked(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  let at = 0;
  for (const [a, b] of clueRanges(text)) {
    out.push(text.slice(at, a), <mark key={a} className="iq-clue">{text.slice(a, b)}</mark>);
    at = b;
  }
  out.push(text.slice(at));
  return out;
}

/** Renders `inline code` and **bold** inside question, option and explanation text. Nothing else.
 *  `clues` also marks the exam clue words; pass it only once the question is answered. */
export function RichText({ text, clues }: { text: string; clues?: boolean }) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).filter((p) => p !== "");
  const nodes: ReactNode[] = parts.map((part, i) => {
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) return <code key={i} className="iq-ic">{part.slice(1, -1)}</code>;
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) return <strong key={i}>{part.slice(2, -2)}</strong>;
    return <span key={i}>{clues ? marked(part) : part}</span>;
  });
  return <>{nodes}</>;
}
