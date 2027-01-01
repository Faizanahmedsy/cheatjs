import { Fragment, type ReactNode } from "react";
import { clueRanges, phraseRanges } from "@/lib/exam-papers/keywords";

/** Inline `code` and **bold** of one piece of text. */
function inline(text: string): ReactNode[] {
  return text
    .split(/(`[^`]+`|\*\*[^*]+\*\*)/g)
    .filter((p) => p !== "")
    .map((part, i) => {
      if (part.startsWith("`") && part.endsWith("`") && part.length > 2) return <code key={i} className="iq-ic">{part.slice(1, -1)}</code>;
      if (part.startsWith("**") && part.endsWith("**") && part.length > 4) return <strong key={i}>{part.slice(2, -2)}</strong>;
      return <span key={i}>{part}</span>;
    });
}

/** Renders `inline code` and **bold** inside question, option and explanation text. Nothing else.
 *  `clues` also marks the exam clue words: the hand picked phrases, or `true` to find the common ones.
 *  Pass it only once the question is answered. */
export function RichText({ text, clues }: { text: string; clues?: boolean | readonly string[] }) {
  if (!clues) return <>{inline(text)}</>;
  const out: ReactNode[] = [];
  let at = 0;
  for (const [a, b] of clues === true ? clueRanges(text) : phraseRanges(text, clues)) {
    out.push(<Fragment key={at}>{inline(text.slice(at, a))}</Fragment>, <mark key={a} className="iq-clue">{inline(text.slice(a, b))}</mark>);
    at = b;
  }
  out.push(<Fragment key={at}>{inline(text.slice(at))}</Fragment>);
  return <>{out}</>;
}
