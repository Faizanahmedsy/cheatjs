import { useMemo } from "react";
import type { CodeExample } from "@/data/interview-quiz/types";
import { tokenize } from "./highlight";

/** Short, syntax highlighted snippet. Scrolls sideways inside its own box so the page never does. */
export function CodeSnippet({ example, label }: { example: CodeExample; label?: string }) {
  const tokens = useMemo(() => tokenize(example.code, example.language), [example.code, example.language]);
  const caption = example.caption ?? label;
  return (
    <figure className="iq-code-wrap" style={{ margin: "0.9rem 0 0" }}>
      {caption && <figcaption className="iq-code-cap">{caption}</figcaption>}
      <pre className="iq-code" tabIndex={0} aria-label={`${example.language} code example`}>
        <code>
          {tokens.map((t, i) => (t.kind === "plain" ? t.text : <span key={i} className={`iq-t-${t.kind}`}>{t.text}</span>))}
        </code>
      </pre>
    </figure>
  );
}
