"use client";

import { useEffect, useState, type ReactNode } from "react";
import { isRight, type PersonView, type RoomView } from "@/lib/rooms/state";
import { CodeSnippet } from "../interview-quiz/CodeSnippet";
import { RichText } from "../interview-quiz/RichText";

export interface Actions {
  pick(ids: string[]): void;
  reveal(): void;
  /** Only the host has these. */
  next?(): void;
  again?(): void;
  remove?(id: string): void;
}

const LETTERS = "ABCDEFGH";
const list = (names: string[]) => (names.length < 3 ? names.join(" and ") : `${names.slice(0, 2).join(", ")} and ${names.length - 2} more`);

/** Everyone in the room. During a question a tick says who has answered, never what. */
export function People({ view, onRemove }: { view: RoomView; onRemove?: (id: string) => void }) {
  return (
    <ul className="rm-people" aria-label="People in this room">
      {view.people.map((p) => (
        <li key={p.id} data-on={p.online} data-done={view.phase === "question" && p.answered}>
          <span className="rm-dot" aria-hidden="true">{view.phase === "question" && p.answered ? "✔" : p.name[0]?.toUpperCase()}</span>
          <span className="rm-name">{p.name}{p.id === view.me && <small> you</small>}{p.host && <small> host</small>}</span>
          {!p.online && <small>away</small>}
          {view.phase === "question" && p.online && <span className="iq-sr">{p.answered ? "has answered" : "is thinking"}</span>}
          {onRemove && !p.host && <button type="button" aria-label={`Remove ${p.name}`} title={`Remove ${p.name}`} onClick={() => onRemove(p.id)}>×</button>}
        </li>
      ))}
    </ul>
  );
}

function Question({ view, act }: { view: RoomView; act: Actions }) {
  const q = view.question!;
  const shown = view.reveal;
  const mine = view.mine.join();
  /** On "choose two" questions the first pick waits here until there are enough. */
  const [draft, setDraft] = useState<string[]>(view.mine);
  useEffect(() => setDraft(mine ? mine.split(",") : []), [q.id, mine]);

  const choose = (id: string) => {
    if (shown) return;
    if (q.choose === 1) {
      setDraft([id]);
      if (mine !== id) act.pick([id]);
      return;
    }
    const to = draft.includes(id) ? draft.filter((x) => x !== id) : draft.length < q.choose ? [...draft, id] : draft;
    if (to === draft) return;
    setDraft(to);
    if (to.length === q.choose) act.pick(to);
    else if (mine) act.pick([]);
  };

  const names = (ids: string[]) => ids.map((id) => view.people.find((p) => p.id === id)).filter((p): p is PersonView => !!p);
  const waiting = view.people.filter((p) => p.online && !p.answered);
  const answered = view.people.filter((p) => p.answered).length;
  const here = view.people.filter((p) => p.online || p.answered).length;
  const last = view.index + 1 >= view.total;
  const right = shown && view.people.filter((p) => isRight(shown.picks[p.id], shown.correct));

  return (
    <>
      <div className="iq-stats">
        <span className="iq-stat"><b>{view.index + 1}</b>of {view.total}</span>
        <div className="iq-meter" role="progressbar" aria-label="Quiz progress" aria-valuemin={0} aria-valuemax={view.total} aria-valuenow={view.index + 1}>
          <span style={{ width: `${((view.index + 1) / Math.max(view.total, 1)) * 100}%` }} />
        </div>
      </div>
      <People view={view} onRemove={act.remove} />

      <section className="iq-card" aria-labelledby="rm-q">
        <div className="iq-qmeta">
          <span className="iq-tag">{q.tag}</span>
          {q.choose > 1 && <span className="iq-tag">Choose {q.choose}</span>}
        </div>
        <h2 id="rm-q" className="iq-question"><RichText text={q.text} clues={!!shown && q.tag.startsWith("AWS")} /></h2>
        {q.code && <CodeSnippet example={q.code} />}
        <div className="iq-options" role={q.choose > 1 ? "group" : "radiogroup"} aria-labelledby="rm-q">
          {q.options.map((o, i) => {
            const picked = draft.includes(o.id);
            const correct = shown?.correct.includes(o.id);
            const who = shown ? names(Object.keys(shown.picks).filter((id) => shown.picks[id].includes(o.id))) : [];
            return (
              <button key={o.id} type="button" role={q.choose > 1 ? "checkbox" : "radio"} aria-checked={picked} aria-disabled={!!shown} className="iq-opt" data-state={shown ? (correct ? "right" : who.length ? "wrong" : "dim") : picked ? "picked" : "idle"} onClick={() => choose(o.id)}>
                <span className="iq-num" aria-hidden="true">{LETTERS[i]}</span>
                <span className="iq-opt-text">
                  <span className="iq-sr">Option {LETTERS[i]}. </span><RichText text={o.text} />
                  {who.length > 0 && (
                    <span className="rm-who">
                      <span className="iq-sr">Picked by </span>
                      {who.map((p) => <span key={p.id} data-me={p.id === view.me}>{p.name}</span>)}
                    </span>
                  )}
                </span>
                {correct && <span className="iq-mark"><span aria-hidden="true">✔ </span>Answer</span>}
              </button>
            );
          })}
        </div>

        <div className="rm-foot" role="status" aria-live="polite">
          {shown ? (
            <p><b>{right!.length === 0 ? "Nobody got this one." : right!.length === view.people.length ? "Everyone got it right." : `${list(right!.map((p) => p.name))} got it right.`}</b></p>
          ) : view.ready ? (
            <p><b>Everyone has answered.</b> You can still change yours before the reveal.</p>
          ) : (
            <p>
              <b>{answered} of {here} answered.</b>{" "}
              {!view.mine.length ? (q.choose > 1 ? `Pick ${q.choose - draft.length} more.` : "Pick your answer.") : `Waiting for ${list(waiting.map((p) => p.name))}.`}
            </p>
          )}
          {!shown && view.ready && <button type="button" className="iq-btn iq-btn-primary" onClick={act.reveal}>Reveal answers</button>}
          {shown && act.next && <button type="button" className="iq-btn iq-btn-primary" onClick={act.next}>{last ? "See the scores" : "Next question"} <span aria-hidden="true">→</span></button>}
          {shown && !act.next && <p className="iq-hintline">The host opens the {last ? "scores" : "next question"}.</p>}
        </div>
      </section>

      {shown && (
        <article className="iq-card iq-expl" aria-label="Explanation">
          <p className="iq-short"><RichText text={shown.answer} /></p>
          <div className="iq-simple"><span className="iq-sublabel">In simple words</span><p><RichText text={shown.simple} /></p></div>
          <section className="iq-sec"><span className="iq-sublabel">The technical detail</span><p><RichText text={shown.detail} /></p></section>
          <details className="iq-review">
            <summary>Why each other option is wrong</summary>
            <ul className="iq-why-list">
              {q.options.map((o, i) => !shown.correct.includes(o.id) && shown.why[o.id] && (
                <li key={o.id}><span className="iq-num" aria-hidden="true">{LETTERS[i]}</span><span><RichText text={shown.why[o.id]} /></span></li>
              ))}
            </ul>
          </details>
          <div className="iq-trap"><span className="iq-sublabel">Remember</span><p><RichText text={shown.tip} /></p></div>
        </article>
      )}
    </>
  );
}

function Scores({ view, act }: { view: RoomView; act: Actions }) {
  const people = [...view.people].sort((a, b) => b.score - a.score);
  return (
    <section className="iq-card" aria-labelledby="rm-s">
      <h2 id="rm-s">Final scores</h2>
      <ol className="rm-scores">
        {people.map((p) => (
          <li key={p.id} data-me={p.id === view.me} data-top={p.score > 0 && p.score === people[0].score}>
            <b>{1 + people.filter((x) => x.score > p.score).length}</b>
            <span className="rm-name">{p.name}{p.id === view.me && <small> you</small>}</span>
            <span>{p.score} of {view.total}</span>
          </li>
        ))}
      </ol>
      {act.again ? <button type="button" className="iq-btn iq-btn-primary" onClick={act.again}>Play another quiz</button> : <p className="iq-hintline">Stay here. The host can start another quiz.</p>}
    </section>
  );
}

/** One room, for the host and for everyone else. `lobby` is what shows before the quiz starts. */
export function RoomScreen({ view, act, lobby }: { view: RoomView; act: Actions; lobby: ReactNode }) {
  if (view.phase === "lobby") {
    return (
      <>
        {lobby}
        <section className="iq-card" aria-labelledby="rm-p">
          <h2 id="rm-p">In the room ({view.people.length})</h2>
          <People view={view} onRemove={act.remove} />
        </section>
      </>
    );
  }
  if (view.phase === "done") return <Scores view={view} act={act} />;
  return <Question view={view} act={act} />;
}
