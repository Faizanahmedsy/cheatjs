"use client";

import "@fontsource/baloo-2/800.css";
import "../interview-quiz/quiz.css";
import "./exam.css";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useBackStep } from "@/hooks/use-back-step";
import type { Level, Paper, PaperLevel, PaperQuestion } from "@/data/exam-papers/types";
import { CatHeader } from "@/components/ui/CatArt";
import { loadQuestions, loadedQuestions } from "@/lib/exam-papers/loader";
import { RichText } from "../interview-quiz/RichText";
import { tokenize } from "../interview-quiz/highlight";
import { EMPTY, isRight, load, newAttempt, resume, save, score, type Attempt, type Mode, type Store } from "./storage";

const LETTERS = "ABCDEFGH";
const WORDS = ["", "one", "two", "three", "four"];

type Questions = readonly PaperQuestion[];
/** Where a paper opens: the questions, or the result of the last finished attempt. */
type Target = "run" | "result";
type View =
  | { kind: "home" }
  /** The questions of this paper are on their way. `failures` counts downloads that did not arrive. */
  | { kind: "opening"; level: Level; to: Target; fresh: boolean; failed: boolean; failures: number }
  | { kind: Target; level: Level; questions: Questions };
type Open = (level: Level, to: Target, fresh?: boolean) => void;

/** "Easy", or "Hard, paper 2" when the level has more than one paper. */
function nameOf(paper: Paper, id: Level) {
  const l = paper.levels.find((x) => x.id === id)!;
  const g = paper.groups.find((x) => x.id === l.group)!;
  return l.label === g.label ? g.label : `${g.label}, ${l.label.toLowerCase()}`;
}

function fmt(ms: number) {
  const s = Math.max(0, Math.round(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return h ? `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}` : `${m}:${String(sec).padStart(2, "0")}`;
}

function letterOf(a: Attempt, q: PaperQuestion, id: string) {
  return LETTERS[a.optOrder[q.id].indexOf(id)] ?? "?";
}

/** The policy, route table or setting that belongs to a question. Scrolls inside its own box, so the page never gets wider. */
function CodeBlock({ text }: { text: string }) {
  const tokens = useMemo(() => tokenize(text, /^\s*[{[]/.test(text) ? "json" : "text"), [text]);
  return (
    <pre className="iq-code xp-code" tabIndex={0} role="region" aria-label="Code for this question">
      <code>{tokens.map((t, i) => (t.kind === "plain" ? t.text : <span key={i} className={`iq-t-${t.kind}`}>{t.text}</span>))}</code>
    </pre>
  );
}

/** The explanation for one question: why, every option, exam tip. Used after each answer and in the review. */
function Explanation({ q, a, short }: { q: PaperQuestion; a: Attempt; short?: boolean }) {
  const picked = a.picked[q.id] ?? [];
  const ok = isRight(q, picked);
  const rightLetters = a.optOrder[q.id].filter((id) => q.correct.includes(id)).map((id) => letterOf(a, q, id));
  const e = q.explanation;
  return (
    <div className="iq-expl xp-expl">
      {!short && (
        <div className="iq-expl-banner" data-kind={ok ? "correct" : "wrong"}>
          <span aria-hidden="true">{ok ? "✔" : "✘"}</span>
          <span>{ok ? "Correct" : picked.length ? `Not quite. The answer is ${rightLetters.join(" and ")}` : `Not answered. The answer is ${rightLetters.join(" and ")}`}</span>
        </div>
      )}
      <section className="iq-sec">
        <p className="iq-short"><RichText text={e.answer} /></p>
        <div className="iq-simple" style={{ marginTop: ".7rem" }}>
          <p><RichText text={e.simple} /></p>
        </div>
        <p style={{ marginTop: ".7rem" }}><RichText text={e.detail} /></p>
      </section>
      <section className="iq-sec" aria-label="Every option explained">
        <ul className="xp-why">
          {a.optOrder[q.id].map((id) => {
            const o = q.options.find((x) => x.id === id)!;
            const right = q.correct.includes(id);
            const mine = picked.includes(id);
            return (
              <li key={id} data-right={right}>
                <span className="xp-letter" aria-hidden="true">{letterOf(a, q, id)}</span>
                <span>
                  <span className="xp-why-opt">
                    <span className="iq-sr">Option {letterOf(a, q, id)}, {right ? "right" : "wrong"}{mine ? ", your pick" : ""}: </span>
                    <RichText text={o.text} />
                    {mine && <span className="xp-mine" aria-hidden="true"> · your pick</span>}
                  </span>
                  <RichText text={e.options[id] ?? ""} />
                </span>
              </li>
            );
          })}
        </ul>
      </section>
      <section className="iq-sec">
        <div className="iq-say">
          <span className="xp-tip-label">Exam tip</span>
          <p><RichText text={e.tip} /></p>
        </div>
        <p className="xp-where">{q.topic} · Task {q.task}</p>
      </section>
    </div>
  );
}

/** One paper on the levels page: what it is, the best result so far, and one button for the next step. */
function PaperRow({ name, children, alone, attempt, best, ready, open }: { name: string; children: ReactNode; alone: boolean; attempt?: Attempt; best?: { right: number; total: number }; ready: boolean; open: (to: Target, fresh?: boolean) => void }) {
  const going = !!attempt && !attempt.finishedAt && attempt.idx + attempt.locked.length > 0;
  const done = !!attempt?.finishedAt;
  return (
    <div className="xp-paper" data-going={going}>
      <span className="xp-paper-name">
        <b>{children}</b>
        {best && <span className="xp-best"><span aria-hidden="true">✔ </span>best {best.right}/{best.total}</span>}
      </span>
      {going && <button type="button" className="xp-over" onClick={() => open("run", true)}>Start over<span className="iq-sr">: {name}</span></button>}
      <button type="button" className={`iq-btn xp-go${going || (alone && !done) ? " iq-btn-primary" : ""}`} data-ready={ready} onClick={() => open(done ? "result" : "run", !going && !done)}>
        {going ? `Continue, question ${attempt.idx + 1}` : done ? "See result" : "Start"}<span className="iq-sr">: {name}</span>
      </button>
    </div>
  );
}

/** The levels page. `store` is null until this browser's saved progress has been read. */
function Home({ paper, store, setStore, open }: { paper: Paper; store: Store | null; setStore: (s: Store) => void; open: Open }) {
  const { attempts, best, options } = store ?? EMPTY;
  const setOpt = (o: Partial<Store["options"]>) => setStore({ ...(store ?? EMPTY), options: { ...options, ...o } });
  const size = (l: PaperLevel) => `${l.count} questions · ${l.minutes} min`;
  return (
    <div className="iq">
      <main className="mx-auto max-w-4xl">
        <CatHeader cat="quiz" size={140}>
          <h1 style={{ fontFamily: "var(--iq-font-head)", fontSize: "2.1rem", margin: "0 0 .3rem", lineHeight: 1.15 }}>{paper.title}</h1>
          <p style={{ margin: "0 0 1.2rem", color: "var(--iq-muted)" }}>Practice sets and full mock exams for {paper.code}. After every answer you see why the right option is right and why each other option is wrong.</p>
        </CatHeader>

        <div className="xp-levels">
          {paper.groups.map((g) => {
            const papers = paper.levels.filter((l) => l.group === g.id);
            const single = papers[0].label === g.label;
            return (
              <section key={g.id} className="iq-card xp-level" data-single={single} aria-labelledby={`xp-${g.id}`}>
                <h2 id={`xp-${g.id}`}>{g.label}</h2>
                <p className="xp-level-blurb">{g.blurb}</p>
                {!single && <p className="xp-level-meta">{size(papers[0])}{papers.length > 1 ? " each" : ""}</p>}
                {papers.map((l) => (
                  <PaperRow key={l.id} name={nameOf(paper, l.id)} alone={single} attempt={attempts[l.id]} best={best[l.id]} ready={!!store} open={(to, fresh) => open(l.id, to, fresh)}>
                    {single ? size(l) : l.label}
                  </PaperRow>
                ))}
              </section>
            );
          })}
        </div>

        <details className="xp-more">
          <summary>Options</summary>
          <div className="xp-more-body">
            <button type="button" role="switch" aria-checked={options.mode === "exam"} className="iq-switch" onClick={() => setOpt({ mode: options.mode === "exam" ? "learn" : "exam" })}>
              <span className="iq-switch-track" aria-hidden="true" />
              <span className="iq-switch-text"><b>Explanations at the end</b><span>Like the real exam: answer everything first, then review.</span></span>
            </button>
            <button type="button" role="switch" aria-checked={options.timer} className="iq-switch" onClick={() => setOpt({ timer: !options.timer })}>
              <span className="iq-switch-track" aria-hidden="true" />
              <span className="iq-switch-text"><b>Timer</b><span>Counts down the minutes of the paper and finishes it at zero.</span></span>
            </button>
            <p className="iq-hintline">These apply when you start a paper. Progress is saved in this browser.</p>
          </div>
        </details>

        <details className="xp-more">
          <summary>About the real exam</summary>
          <div className="xp-more-body">
            <p>65 questions in 130 minutes. 50 are scored and 15 are unscored trial questions you cannot tell apart. The result is a score from 100 to 1,000, and 720 passes. Unanswered questions count as wrong, so always answer.</p>
            <p>Most questions have one right answer out of four. Some ask you to choose two or more out of five or more options.</p>
            <div className="iq-grid" style={{ marginTop: ".4rem" }}>
              {paper.domains.map((d) => (
                <div key={d.id} className="xp-dom">
                  <span>{d.label}</span>
                  <span className="iq-meter" aria-hidden="true"><span style={{ width: `${d.weight * 3}%` }} /></span>
                  <b>{d.weight}%</b>
                </div>
              ))}
            </div>
            <p className="iq-hintline">From the official AWS exam guide for {paper.code}, version 1.1. Each level here follows the same domain mix. The questions are written for Billu Class, not copied from the exam. AWS does not endorse this page.</p>
          </div>
        </details>
      </main>
    </div>
  );
}

/** While the questions of a paper download, and when they do not arrive. */
function Opening({ name, failed, last, retry, leave }: { name: string; failed: boolean; last: boolean; retry: () => void; leave: () => void }) {
  return (
    <main className="iq">
      <div className="iq-wrap">
        <div className="xp-bar">
          <button type="button" className="iq-btn" onClick={leave}>← Levels</button>
        </div>
        {failed ? (
          <section className="iq-card" role="alert">
            <h1 className="iq-title">This paper did not load</h1>
            <p style={{ margin: ".5rem 0 1rem" }}>{last ? "It still does not load. Check your internet connection, then reload the page." : "Check your internet connection and try again."} Your saved answers are safe.</p>
            <button type="button" className="iq-btn iq-btn-primary" onClick={retry}>{last ? "Reload the page" : "Try again"}</button>
          </section>
        ) : (
          <p className="iq-loading xp-opening" role="status">Loading {name}</p>
        )}
      </div>
    </main>
  );
}

function Run({ paper, questions, attempt, update, finish, leave }: { paper: Paper; questions: Questions; attempt: Attempt; update: (a: Attempt) => void; finish: () => void; leave: () => void }) {
  const byId = useMemo(() => new Map(questions.map((q) => [q.id, q])), [questions]);
  const level = paper.levels.find((l) => l.id === attempt.level)!;
  const q = byId.get(attempt.order[attempt.idx])!;
  const picked = attempt.picked[q.id] ?? [];
  const locked = attempt.locked.includes(q.id);
  const need = q.correct.length;
  const learn = attempt.mode === "learn";
  const showAnswer = locked && learn;
  /** In learn mode a checked answer is final. In exam mode answers can change until the end, like the real exam. */
  const frozen = showAnswer;
  const total = attempt.order.length;
  const last = attempt.idx === total - 1;
  const [grid, setGrid] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const explRef = useRef<HTMLDivElement>(null);
  const confirmRef = useRef<HTMLDivElement>(null);

  // clock: time spent before this visit plus time since it began
  const [now, setNow] = useState(() => Date.now());
  const visitStart = useRef(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const spent = attempt.spentMs + (now - visitStart.current);
  const left = level.minutes * 60_000 - spent;
  const keep = useCallback((a: Attempt) => {
    const t = Date.now();
    update({ ...a, spentMs: a.spentMs + (t - visitStart.current) });
    visitStart.current = t;
  }, [update]);
  useEffect(() => {
    if (!attempt.timer || left > 0) return;
    keep(attempt);
    finish();
  }, [attempt, left, keep, finish]);
  useEffect(() => {
    const save = () => keep(attempt);
    window.addEventListener("pagehide", save);
    return () => window.removeEventListener("pagehide", save);
  }, [attempt, keep]);

  const toggle = (id: string) => {
    if (frozen) return;
    let next: string[];
    if (need === 1) next = [id];
    else if (picked.includes(id)) next = picked.filter((x) => x !== id);
    else if (picked.length < need) next = [...picked, id];
    else next = [...picked.slice(1), id];
    const lockedNow = !learn && next.length !== need ? attempt.locked.filter((x) => x !== q.id) : attempt.locked;
    keep({ ...attempt, picked: { ...attempt.picked, [q.id]: next }, locked: lockedNow });
  };
  const go = (i: number) => {
    keep({ ...attempt, idx: Math.max(0, Math.min(total - 1, i)) });
    setGrid(false);
    setConfirm(false);
    requestAnimationFrame(() => top.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };
  /** Asks before finishing. The box can be far below a long explanation, so bring it into view. */
  const askFinish = () => {
    setConfirm(true);
    requestAnimationFrame(() => confirmRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }));
  };
  const lockIn = () => {
    if (picked.length !== need) return;
    const a = { ...attempt, locked: attempt.locked.includes(q.id) ? attempt.locked : [...attempt.locked, q.id] };
    if (learn) {
      keep(a);
      requestAnimationFrame(() => explRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    } else if (!last) keep({ ...a, idx: attempt.idx + 1 }), requestAnimationFrame(() => top.current?.scrollIntoView({ block: "start" }));
    else keep(a), askFinish();
  };
  const flag = () => {
    const f = attempt.flagged.includes(q.id) ? attempt.flagged.filter((x) => x !== q.id) : [...attempt.flagged, q.id];
    keep({ ...attempt, flagged: f });
  };

  // keyboard: letters or numbers pick, Enter checks or moves on. Listens first (capture), because the site
  // has its own one-letter shortcuts and "F" is also the sixth option of a choose-three question.
  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
      const t = ev.target as HTMLElement;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
      const k = ev.key.toUpperCase();
      const n = /^[1-8]$/.test(k) ? Number(k) - 1 : LETTERS.indexOf(k);
      if (n >= 0 && n < attempt.optOrder[q.id].length && k.length === 1) {
        toggle(attempt.optOrder[q.id][n]);
        ev.preventDefault();
      } else if (ev.key === "Enter" && !t?.closest?.("button, summary, a")) {
        if (!frozen) lockIn();
        else if (!last) go(attempt.idx + 1);
        ev.preventDefault();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  });

  const answered = attempt.locked.length;
  const domain = paper.domains.find((d) => d.id === q.domain)!;
  return (
    <main className="iq">
      <div className="iq-wrap" ref={top} style={{ scrollMarginTop: "5rem" }}>
        <div className="xp-bar">
          <button type="button" className="iq-btn" onClick={() => { keep(attempt); leave(); }}>← Levels</button>
          <span className="xp-count"><span className="xp-count-name">{nameOf(paper, attempt.level)}</span><span><b>{attempt.idx + 1}</b> / {total}</span></span>
          {attempt.timer && <span className="iq-timer" data-late={left < 5 * 60_000} aria-label="Time left">{fmt(left)}</span>}
        </div>
        <div className="iq-meter" aria-hidden="true"><span style={{ width: `${(answered / total) * 100}%` }} /></div>

        <article className="iq-card">
          <div className="iq-qmeta">
            <span className="iq-tag">{domain.label}</span>
            <button type="button" className="xp-flag" aria-pressed={attempt.flagged.includes(q.id)} onClick={flag}>
              {attempt.flagged.includes(q.id) ? "Flagged" : "Flag"}
            </button>
          </div>
          <h2 className="iq-question xp-question"><RichText text={q.question} /></h2>
          {q.code && <CodeBlock text={q.code} />}
          {need > 1 && !frozen && <p className="xp-need">Pick {WORDS[need]}. {picked.length} of {need} picked.</p>}
          <div className="iq-options xp-options" role={need === 1 ? "radiogroup" : "group"} aria-label="Options">
            {attempt.optOrder[q.id].map((id, i) => {
              const o = q.options.find((x) => x.id === id)!;
              const mine = picked.includes(id);
              const right = q.correct.includes(id);
              const state = showAnswer ? (right ? "right" : mine ? "wrong" : "dim") : mine ? "picked" : undefined;
              return (
                <button
                  key={id}
                  type="button"
                  role={need === 1 ? "radio" : "checkbox"}
                  aria-checked={mine}
                  aria-disabled={frozen}
                  className="iq-opt"
                  data-state={state}
                  onClick={() => toggle(id)}
                >
                  <span className="iq-num" aria-hidden="true">{LETTERS[i]}</span>
                  <span className="iq-opt-text"><RichText text={o.text} /></span>
                  {showAnswer && right && <span className="iq-mark">✔ Right</span>}
                  {showAnswer && mine && !right && <span className="iq-mark">✘ Your pick</span>}
                </button>
              );
            })}
          </div>
          <div className="iq-qactions">
            {!frozen && (
              <button type="button" className="iq-btn iq-btn-primary" disabled={picked.length !== need} onClick={lockIn}>
                {learn ? "Check answer" : last ? "Save answer" : "Save and next"}
              </button>
            )}
            {frozen && !last && <button type="button" className="iq-btn iq-btn-primary" onClick={() => go(attempt.idx + 1)}>Next question</button>}
            {frozen && last && <button type="button" className="iq-btn iq-btn-primary" onClick={askFinish}>See my result</button>}
            {attempt.idx > 0 && <button type="button" className="iq-btn" onClick={() => go(attempt.idx - 1)}>Back</button>}
            {!learn && !last && <button type="button" className="iq-btn" onClick={() => go(attempt.idx + 1)}>{locked ? "Next" : "Skip"}</button>}
          </div>
          <p className="iq-kbd">Press <kbd>A</kbd> to <kbd>{LETTERS[attempt.optOrder[q.id].length - 1]}</kbd> to pick, <kbd>Enter</kbd> to {learn ? "check" : "save"}.</p>
        </article>

        {showAnswer && (
          <div ref={explRef} style={{ scrollMarginTop: "5rem" }}>
            <article className="iq-card"><Explanation q={q} a={attempt} /></article>
          </div>
        )}

        {confirm && (
          <div ref={confirmRef} className="iq-confirm" role="alertdialog" aria-label="Finish the paper">
            <p>{answered < total ? `${total - answered} question${total - answered === 1 ? " is" : "s are"} not answered yet and will count as wrong.` : "All questions are answered."} Finish and see the result?</p>
            <div className="iq-actions">
              <button type="button" className="iq-btn iq-btn-primary" onClick={() => { keep(attempt); finish(); }}>Finish</button>
              <button type="button" className="iq-btn" onClick={() => setConfirm(false)}>Keep going</button>
            </div>
          </div>
        )}

        <details className="xp-more" open={grid} onToggle={(e) => setGrid((e.target as HTMLDetailsElement).open)}>
          <summary>All questions · {answered} answered{attempt.flagged.length ? ` · ${attempt.flagged.length} flagged` : ""}</summary>
          {grid && <div className="xp-more-body">
            <div className="xp-grid">
              {attempt.order.map((id, i) => {
                const done = attempt.locked.includes(id);
                const qq = byId.get(id)!;
                const st = !done ? "open" : learn ? (isRight(qq, attempt.picked[id]) ? "right" : "wrong") : "done";
                return (
                  <button key={id} type="button" className="xp-cell" data-state={st} data-flag={attempt.flagged.includes(id)} aria-current={i === attempt.idx ? "true" : undefined} onClick={() => go(i)} aria-label={`Question ${i + 1}${done ? ", answered" : ""}${attempt.flagged.includes(id) ? ", flagged" : ""}`}>
                    {i + 1}
                  </button>
                );
              })}
            </div>
            <button type="button" className="iq-btn" style={{ marginTop: ".8rem" }} onClick={askFinish}>Finish now</button>
          </div>}
        </details>
      </div>
    </main>
  );
}

function Result({ paper, questions, attempt, best, again, leave }: { paper: Paper; questions: Questions; attempt: Attempt; best?: { right: number; total: number }; again: () => void; leave: () => void }) {
  const byId = useMemo(() => new Map(questions.map((q) => [q.id, q])), [questions]);
  const s = score(paper.domains, questions, attempt);
  const level = paper.levels.find((l) => l.id === attempt.level)!;
  const pct = Math.round((s.right / s.total) * 100);
  const wrongIds = attempt.order.filter((id) => !isRight(byId.get(id)!, attempt.picked[id]));
  const [filter, setFilter] = useState<"wrong" | "flagged" | "all">(wrongIds.length ? "wrong" : "all");
  const list = filter === "wrong" ? wrongIds : filter === "flagged" ? attempt.order.filter((id) => attempt.flagged.includes(id)) : attempt.order;
  const took = attempt.spentMs;
  return (
    <main className="iq">
      <div className="iq-wrap">
        <div className="xp-bar">
          <button type="button" className="iq-btn" onClick={leave}>← Levels</button>
        </div>
        <article className="iq-card">
          <h1 className="iq-title">{nameOf(paper, level.id)}: {s.right} of {s.total} right</h1>
          <p className="iq-sub">{pct}% in {fmt(took)}{best ? ` · best ${best.right}/${best.total}` : ""}</p>
          {level.full && (
            <p style={{ marginTop: ".7rem" }}>
              {pct >= 80 ? (level.group === "exam" ? "This is a strong score at real exam level." : "This is a strong score.") : pct >= 72 ? "Close to the line. Review the wrong ones and try again." : "Not yet at the pass line. Review each wrong answer and its tip, then take the paper again."}{" "}
              AWS does not say how many right answers equal the 720 pass mark, so treat 72 percent as a rough line and aim higher.
            </p>
          )}
          <div className="iq-grid" style={{ marginTop: "1rem" }}>
            {s.perDomain.map((d) => (
              <div key={d.id} className="xp-dom">
                <span>{d.label}</span>
                <span className="iq-meter" aria-hidden="true"><span style={{ width: `${d.total ? (d.right / d.total) * 100 : 0}%` }} /></span>
                <b>{d.right}/{d.total}</b>
              </div>
            ))}
          </div>
          <div className="iq-actions" style={{ marginTop: "1.1rem" }}>
            <button type="button" className="iq-btn iq-btn-primary" onClick={again}>Take it again</button>
          </div>
        </article>

        <section className="iq-card">
          <h2 style={{ fontSize: "1.3rem", marginBottom: ".6rem" }}>Review</h2>
          <div className="iq-row" role="radiogroup" aria-label="Show">
            <button type="button" role="radio" aria-checked={filter === "wrong"} className="iq-chip" onClick={() => setFilter("wrong")}>Wrong ({wrongIds.length})</button>
            <button type="button" role="radio" aria-checked={filter === "flagged"} className="iq-chip" onClick={() => setFilter("flagged")}>Flagged ({attempt.flagged.length})</button>
            <button type="button" role="radio" aria-checked={filter === "all"} className="iq-chip" onClick={() => setFilter("all")}>All ({s.total})</button>
          </div>
          {list.length === 0 && <p className="iq-empty" style={{ marginTop: ".8rem" }}>Nothing here.</p>}
          <div style={{ marginTop: ".6rem" }}>
            {list.map((id) => {
              const q = byId.get(id)!;
              const n = attempt.order.indexOf(id) + 1;
              const ok = isRight(q, attempt.picked[id]);
              return (
                <details key={id} className="iq-review xp-review">
                  <summary>
                    <span className="xp-dot" data-ok={ok} aria-hidden="true">{ok ? "✔" : "✘"}</span>
                    <span className="xp-sumq"><b>{n}.</b> <RichText text={q.question} /></span>
                  </summary>
                  <div>
                    {q.code && <CodeBlock text={q.code} />}
                    <Explanation q={q} a={attempt} />
                  </div>
                </details>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}

/** Practice papers: the levels page, then one paper at a time with explanations, result and review. */
export function ExamPaper({ paper }: { paper: Paper }) {
  const [store, setStoreState] = useState<Store | null>(null);
  const [view, setView] = useState<View>({ kind: "home" });
  /** Same as `store`, but readable from code that runs after a download. */
  const memory = useRef<Store>(EMPTY);
  /** Goes up with every opened paper, so a slow download cannot take over the page after the person has left. */
  const job = useRef(0);

  const setStore = useCallback((s: Store) => {
    memory.current = s;
    setStoreState(s);
    save(paper.id, s);
  }, [paper.id]);
  /** The newest saved progress. Another tab may have saved since; when the browser blocks storage, memory is all there is. */
  const current = () => {
    const s = load(paper.id);
    return s === EMPTY ? memory.current : s;
  };
  const setAttempt = (level: Level, a: Attempt) => {
    const s = current();
    setStore({ ...s, attempts: { ...s.attempts, [level]: a } });
  };

  const open = (level: Level, to: Target, fresh = false, failures = 0) => {
    const mine = ++job.current;
    const show = (questions: Questions) => {
      const s = current();
      const saved = resume(s.attempts[level], questions);
      const again = fresh || !saved || (saved.finishedAt && to === "run");
      const attempt = again ? newAttempt(level, questions, s.options.mode, s.options.timer) : saved;
      setAttempt(level, attempt);
      setView({ kind: attempt.finishedAt ? "result" : "run", level, questions });
    };
    window.scrollTo({ top: 0 });
    const ready = loadedQuestions(paper.id, level);
    if (ready) return show(ready);
    setView({ kind: "opening", level, to, fresh, failed: false, failures });
    loadQuestions(paper.id, level).then(
      (questions) => mine === job.current && show(questions),
      () => mine === job.current && setView({ kind: "opening", level, to, fresh, failed: true, failures: failures + 1 }),
    );
  };
  const leave = () => {
    job.current++;
    setView({ kind: "home" });
  };

  // The phone's Back button returns to the papers. The attempt is saved, so nothing is lost.
  useBackStep(view.kind !== "home", leave);

  useEffect(() => {
    const reread = () => {
      memory.current = load(paper.id);
      setStoreState(memory.current);
    };
    window.addEventListener("billu-sync", reread);
    return () => window.removeEventListener("billu-sync", reread);
  }, [paper.id]);

  // Read the saved progress once, then follow a deep link: ?level=hard opens that paper straight away
  useEffect(() => {
    memory.current = load(paper.id);
    setStoreState(memory.current);
    const wanted = new URLSearchParams(window.location.search).get("level");
    const level = paper.levels.find((l) => l.id === wanted);
    if (level) open(level.id, "run");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paper.id]);

  if (view.kind === "opening") {
    const { level, to, fresh, failures } = view;
    // After a site update the old file name is gone for good. Only a new page knows the new one, so the second try reloads.
    const last = failures > 1;
    const reload = () => window.location.assign(to === "run" ? `?level=${level}` : window.location.pathname);
    return <Opening name={nameOf(paper, level)} failed={view.failed} last={last} retry={() => (last ? reload() : open(level, to, fresh, failures))} leave={leave} />;
  }
  const attempt = view.kind === "home" ? undefined : store?.attempts[view.level];
  if (view.kind === "home" || !store || !attempt) return <Home paper={paper} store={store} setStore={setStore} open={open} />;

  const { level, questions } = view;
  if (view.kind === "result") return <Result paper={paper} questions={questions} attempt={attempt} best={store.best[level]} again={() => open(level, "run", true)} leave={leave} />;
  return (
    <Run
      key={attempt.startedAt}
      paper={paper}
      questions={questions}
      attempt={attempt}
      update={(a) => setAttempt(level, a)}
      leave={leave}
      finish={() => {
        const s = current();
        const cur = s.attempts[level] ?? attempt;
        const limit = paper.levels.find((l) => l.id === level)!.minutes * 60_000;
        const done: Attempt = { ...cur, finishedAt: Date.now(), spentMs: cur.timer ? Math.min(cur.spentMs, limit) : cur.spentMs };
        const { right, total } = score(paper.domains, questions, done);
        const rec = { right, total, at: Date.now() };
        const prev = s.best[level];
        setStore({
          ...s,
          attempts: { ...s.attempts, [level]: done },
          last: { ...s.last, [level]: rec },
          best: { ...s.best, [level]: !prev || right > prev.right ? rec : prev },
        });
        setView({ kind: "result", level, questions });
        window.scrollTo({ top: 0 });
      }}
    />
  );
}

export type { Mode };
