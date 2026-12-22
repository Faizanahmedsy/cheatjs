import type { OptionId, Question, QuizOption } from "@/data/interview-quiz/types";
import { CodeSnippet } from "./CodeSnippet";
import { RichText } from "./RichText";

interface Props {
  question: Question;
  /** Options in the order they are on screen right now (numbers 1 to 4). */
  options: readonly QuizOption[];
  kind: "correct" | "wrong" | "revealed";
  /** The option the user picked, when it was wrong. */
  pickedId?: OptionId;
  firstTry: boolean;
}

function Section({ n, title, children, id }: { n: number; title: string; children: React.ReactNode; id: string }) {
  return (
    <section className="iq-sec" aria-labelledby={id}>
      <h3 id={id}>
        <span className="iq-sec-n" aria-hidden="true">{n}</span>
        {title}
      </h3>
      {children}
    </section>
  );
}

/** The full 6-part explanation. Shown when the answer is right, or when the user taps "Show answer". */
export function ExplanationPanel({ question: q, options, kind, firstTry, pickedId }: Props) {
  const e = q.explanation;
  const right = options.findIndex((o) => o.id === q.correctOptionId) + 1;
  const wrong = options.map((o, i) => ({ o, n: i + 1 })).filter(({ o }) => o.id !== q.correctOptionId);
  return (
    <article className="iq-card iq-expl" aria-label="Explanation">
      <div className="iq-expl-banner" data-kind={kind}>
        <span aria-hidden="true">{kind === "correct" ? "✔" : kind === "wrong" ? "✘" : "👀"}</span>
        <span>
          {kind === "correct" ? (firstTry ? "Correct on the first try" : "Correct") : kind === "wrong" ? `Wrong. The answer is option ${right}` : `Answer: option ${right}`}
        </span>
      </div>

      {kind === "wrong" && pickedId && e.wrongReasons[pickedId] && (
        <div className="iq-trap">
          <span className="iq-sublabel">Why your pick is wrong</span>
          <p><RichText text={e.wrongReasons[pickedId] ?? ""} /></p>
        </div>
      )}

      <Section n={1} title="Short answer" id={`${q.id}-s1`}>
        <p className="iq-short"><RichText text={e.shortAnswer} /></p>
      </Section>

      <Section n={2} title="Why it is right" id={`${q.id}-s2`}>
        <div className="iq-simple">
          <span className="iq-sublabel">In simple words</span>
          <p><RichText text={e.simple} /></p>
        </div>
        <div style={{ marginTop: "0.75rem" }}>
          <span className="iq-sublabel">The technical detail</span>
          <p><RichText text={e.technical} /></p>
        </div>
      </Section>

      <Section n={3} title="Why each wrong option is wrong" id={`${q.id}-s3`}>
        <ul className="iq-why-list">
          {wrong.map(({ o, n }) => (
            <li key={o.id}>
              <span className="iq-num" aria-hidden="true">{n}</span>
              <span>
                <span className="iq-why-opt"><span className="iq-sr">Option {n}: </span><RichText text={o.text.length > 90 ? `${o.text.slice(0, 88).replace(/`[^`]*$/, "")}…` : o.text} /></span>
                <RichText text={e.wrongReasons[o.id] ?? ""} />
              </span>
            </li>
          ))}
        </ul>
      </Section>

      {e.code && (
        <Section n={4} title="Tiny example" id={`${q.id}-s4`}>
          <CodeSnippet example={e.code} />
        </Section>
      )}

      <Section n={e.code ? 5 : 4} title="Say it in the interview" id={`${q.id}-s5`}>
        <div className="iq-say">
          <span className="iq-sublabel">Out loud, 20 seconds</span>
          <p><RichText text={e.interviewLine} /></p>
        </div>
      </Section>

      <Section n={e.code ? 6 : 5} title="Common trap or follow-up" id={`${q.id}-s6`}>
        <div className="iq-trap">
          <p><RichText text={e.trap} /></p>
        </div>
      </Section>
    </article>
  );
}
