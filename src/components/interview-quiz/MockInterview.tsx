"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { TOPICS, type OptionId, type Question, type QuizOption, type Role, type Topic } from "@/data/interview-quiz/types";
import { TOPIC_LESSON, type MockTrack, type OpenPrompt } from "@/data/interview-quiz/mock-prompts";
import { recordResult, shuffleOptions } from "@/lib/interview-quiz/engine";
import { loadTopics } from "@/lib/interview-quiz/loader";
import { MOCK_SECONDS, OPEN_PROMPTS, OPEN_SECONDS, buildMock, saveMock } from "@/lib/interview-quiz/mock";
import { shuffle } from "@/lib/interview-quiz/rng";
import { loadSetup, loadStats, saveSetup, saveStats } from "@/lib/interview-quiz/storage";
import { CodeSnippet } from "./CodeSnippet";
import { ExplanationPanel } from "./ExplanationPanel";
import { InstantToggle } from "./InstantToggle";
import { RichText } from "./RichText";

interface Item {
  q: Question;
  options: QuizOption[];
}
type Phase = "loading" | "mcq" | "open" | "done";

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
const short = (t: Topic) => TOPICS.find((x) => x.id === t)?.short ?? t;

/** Seconds left until `end`. Uses the clock, so a sleeping tab cannot gain time. */
function useCountdown(end: number | null, onEnd: () => void): number {
  const [now, setNow] = useState(() => Date.now());
  const cb = useRef(onEnd);
  cb.current = onEnd;
  useEffect(() => {
    if (end === null) return;
    let fired = false;
    const tick = () => {
      setNow(Date.now());
      if (!fired && Date.now() >= end) {
        fired = true;
        cb.current();
      }
    };
    tick();
    const t = window.setInterval(tick, 500);
    return () => window.clearInterval(t);
  }, [end]);
  return end === null ? 0 : Math.max(0, Math.ceil((end - now) / 1000));
}

/** Mock interview: timed MCQs with no feedback, then three questions to answer aloud, then the report. */
export function MockInterview({ track, role, onExit, onAgain }: { track: MockTrack; role: Role; onExit: () => void; onAgain: () => void }) {
  const [phase, setPhase] = useState<Phase>("loading");
  const [items, setItems] = useState<Item[]>([]);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<Record<string, OptionId>>({});
  const [end, setEnd] = useState<number | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [prompts, setPrompts] = useState<OpenPrompt[]>([]);
  const [pi, setPi] = useState(0);
  const [talkEnd, setTalkEnd] = useState<number | null>(null);
  const [shown, setShown] = useState(false);
  const [ticks, setTicks] = useState<Record<string, number[]>>({});
  const top = useRef<HTMLDivElement | null>(null);
  const why = useRef<HTMLDivElement | null>(null);
  const [instant, setInstant] = useState(() => loadSetup().instant);
  /** Questions whose answer has been shown. They stay closed, also after the toggle is turned off. */
  const [shownIds, setShownIds] = useState<readonly string[]>([]);
  /** Milliseconds left while the clock is stopped for reading an explanation. */
  const [paused, setPaused] = useState<number | null>(null);

  useEffect(() => {
    let live = true;
    loadTopics([...new Set(track.topics)]).then((bank) => {
      if (!live) return;
      setItems(buildMock(bank, track.topics, role, loadStats(), Math.random).map((q) => ({ q, options: shuffleOptions(q, Math.random) })));
      setPrompts(shuffle(track.prompts, Math.random).slice(0, OPEN_PROMPTS));
      setEnd(Date.now() + MOCK_SECONDS * 1000);
      setPhase("mcq");
    });
    return () => {
      live = false;
    };
  }, [track, role]);

  // Closing the tab in the middle loses the interview, so ask first.
  useEffect(() => {
    if (phase !== "mcq" && phase !== "open") return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [phase]);

  useEffect(() => {
    top.current?.scrollIntoView({ block: "start" });
  }, [phase, i, pi]);

  const curId = phase === "mcq" ? items[i]?.q.id : undefined;
  const curShown = !!curId && shownIds.includes(curId);

  // Close the question and show why, as soon as it has an answer.
  useEffect(() => {
    if (instant && curId && picked[curId] && !curShown) setShownIds((s) => [...s, curId]);
  }, [instant, curId, picked, curShown]);

  // Reading an explanation does not cost interview time.
  useEffect(() => {
    if (phase !== "mcq") return;
    if (curShown && end !== null) {
      setPaused(Math.max(0, end - Date.now()));
      setEnd(null);
    } else if (!curShown && end === null && paused !== null) {
      setEnd(Date.now() + paused);
      setPaused(null);
    }
  }, [phase, curShown, end, paused]);

  useEffect(() => {
    if (curShown) why.current?.scrollIntoView({ block: "nearest" });
  }, [curShown, curId]);

  const finishMcq = useCallback(() => {
    if (phase !== "mcq") return;
    let stats = loadStats();
    for (const { q } of items) stats = recordResult(stats, q, role, picked[q.id] === q.correctOptionId ? "correct" : "wrong", Date.now());
    saveStats(stats);
    setEnd(null);
    setPhase("open");
  }, [phase, items, picked, role]);
  const running = useCountdown(end, finishMcq);
  const left = paused !== null ? Math.ceil(paused / 1000) : running;
  const talkLeft = useCountdown(talkEnd, () => { setTalkEnd(null); setShown(true); });

  const correct = items.filter(({ q }) => picked[q.id] === q.correctOptionId).length;
  const spokeTotal = prompts.reduce((n, p) => n + p.points.length, 0);
  const spoke = prompts.reduce((n, p) => n + (ticks[p.id]?.length ?? 0), 0);
  const answered = items.filter(({ q }) => picked[q.id]).length;

  const byTopic = useMemo(() => {
    const m = new Map<Topic, { right: number; total: number }>();
    for (const { q } of items) {
      const t = m.get(q.topic) ?? { right: 0, total: 0 };
      t.total += 1;
      if (picked[q.id] === q.correctOptionId) t.right += 1;
      m.set(q.topic, t);
    }
    return [...m.entries()].sort((a, b) => a[1].right / a[1].total - b[1].right / b[1].total);
  }, [items, picked]);

  const finishAll = () => {
    saveMock({ track: track.id, at: Date.now(), correct, total: items.length, spoke, spokeTotal });
    setPhase("done");
  };

  if (phase === "loading") return <div className="iq-wrap"><p className="iq-loading" role="status">Preparing your interview…</p></div>;

  if (phase === "mcq") {
    const { q, options } = items[i];
    const mine = picked[q.id];
    const stateOf = (id: OptionId) => (!curShown ? (mine === id ? "picked" : "idle") : id === q.correctOptionId ? "right" : mine === id ? "wrong" : "dim");
    return (
      <div className="iq-wrap" ref={top} style={{ scrollMarginTop: 70 }}>
        <div className="iq-stats">
          <span className="iq-stat"><b>{i + 1}</b>of {items.length}</span>
          <div className="iq-meter" role="progressbar" aria-label="Questions answered" aria-valuemin={0} aria-valuemax={items.length} aria-valuenow={answered}><span style={{ width: `${(answered / items.length) * 100}%` }} /></div>
          <span className="iq-timer" data-late={left < 120} role="timer" aria-label={paused !== null ? "Time left, clock stopped" : "Time left"}>{mmss(left)}{paused !== null ? " paused" : ""}</span>
        </div>
        <InstantToggle on={instant} onChange={(v) => { setInstant(v); saveSetup({ ...loadSetup(), instant: v }); }} />
        <section className="iq-card" aria-labelledby="iq-mq">
          <div className="iq-qmeta"><span className="iq-tag">{short(q.topic)}</span><span className="iq-tag" data-d={q.difficulty}>{q.difficulty}</span></div>
          <h2 id="iq-mq" className="iq-question"><RichText text={q.question} /></h2>
          {q.questionCode && <CodeSnippet example={q.questionCode} />}
          <div className="iq-options" role="radiogroup" aria-labelledby="iq-mq">
            {options.map((o, n) => (
              <button key={o.id} type="button" role="radio" aria-checked={picked[q.id] === o.id} className="iq-opt" aria-disabled={curShown} data-state={stateOf(o.id)} onClick={() => { if (!curShown) setPicked((p) => ({ ...p, [q.id]: o.id })); }}>
                <span className="iq-num" aria-hidden="true">{n + 1}</span>
                <span className="iq-opt-text"><RichText text={o.text} /></span>
                {curShown && o.id === q.correctOptionId && <span className="iq-mark"><span aria-hidden="true">✔ </span>{mine === o.id ? "Correct" : "Answer"}</span>}
                {curShown && mine === o.id && o.id !== q.correctOptionId && <span className="iq-mark"><span aria-hidden="true">✘ </span>Wrong</span>}
              </button>
            ))}
          </div>
          <div className="iq-qactions" ref={why}>
            <button type="button" className="iq-btn" onClick={() => setI(i - 1)} disabled={i === 0}>← Back</button>
            {i < items.length - 1
              ? <button type="button" className="iq-btn iq-btn-primary" onClick={() => setI(i + 1)}>{picked[q.id] ? "Next" : "Skip for now"} →</button>
              : <button type="button" className="iq-btn iq-btn-primary" onClick={() => (answered < items.length ? setConfirm(true) : finishMcq())}>Finish part 1</button>}
          </div>
          {!instant && !curShown && <p className="iq-hintline">No right or wrong is shown until the end, like a real interview. You can go back and change an answer.</p>}
        </section>
        {curShown && <div role="status"><ExplanationPanel question={q} options={options} kind={mine === q.correctOptionId ? "correct" : "wrong"} firstTry pickedId={mine} /></div>}
        {confirm && (
          <div className="iq-confirm" role="alertdialog" aria-labelledby="iq-mc">
            <p id="iq-mc"><b>{items.length - answered} {items.length - answered === 1 ? "question is" : "questions are"} still empty.</b> Empty ones count as wrong.</p>
            <div className="iq-actions">
              <button type="button" className="iq-btn" autoFocus onClick={() => { setConfirm(false); setI(items.findIndex((x) => !picked[x.q.id])); }}>Go to the first empty one</button>
              <button type="button" className="iq-btn iq-btn-primary" onClick={finishMcq}>Finish anyway</button>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (phase === "open") {
    const p = prompts[pi];
    const got = ticks[p.id] ?? [];
    const flip = (n: number) => setTicks((t) => ({ ...t, [p.id]: got.includes(n) ? got.filter((x) => x !== n) : [...got, n] }));
    return (
      <div className="iq-wrap" ref={top} style={{ scrollMarginTop: 70 }}>
        <section className="iq-card" aria-labelledby="iq-oq">
          <div className="iq-qmeta">
            <span className="iq-tag">Part 2 · Say it aloud</span>
            <span className="iq-tag">{pi + 1} of {prompts.length}</span>
            {talkEnd !== null && <span className="iq-timer" data-late={talkLeft < 20} role="timer" aria-label="Speaking time left">{mmss(talkLeft)}</span>}
          </div>
          <h2 id="iq-oq" className="iq-question">{p.q}</h2>
          {!shown && talkEnd === null && (
            <>
              <p style={{ marginTop: "0.8rem" }}>Answer out loud, as if the interviewer is in front of you. You have 2 minutes. Nothing is recorded.</p>
              <div className="iq-qactions">
                <button type="button" className="iq-btn iq-btn-primary" onClick={() => setTalkEnd(Date.now() + OPEN_SECONDS * 1000)}>Start talking</button>
                <button type="button" className="iq-btn" onClick={() => setShown(true)}>I don&apos;t know this one</button>
              </div>
            </>
          )}
          {!shown && talkEnd !== null && (
            <div className="iq-qactions"><button type="button" className="iq-btn iq-btn-primary" onClick={() => { setTalkEnd(null); setShown(true); }}>I&apos;m done</button></div>
          )}
          {shown && (
            <>
              <p style={{ margin: "0.9rem 0 0.6rem" }}><b>Which of these did you say?</b> Be honest, only you can see it.</p>
              <div className="iq-options" style={{ marginTop: 0 }}>
                {p.points.map((x, n) => (
                  <button key={x} type="button" role="checkbox" aria-checked={got.includes(n)} className="iq-opt" data-state={got.includes(n) ? "right" : "idle"} onClick={() => flip(n)}>
                    <span className="iq-num" aria-hidden="true">{got.includes(n) ? "✔" : ""}</span>
                    <span className="iq-opt-text">{x}</span>
                  </button>
                ))}
              </div>
              <div className="iq-qactions">
                <button type="button" className="iq-btn iq-btn-primary" onClick={() => { if (pi < prompts.length - 1) { setPi(pi + 1); setShown(false); } else finishAll(); }}>{pi < prompts.length - 1 ? "Next question →" : "See my report"}</button>
              </div>
            </>
          )}
        </section>
      </div>
    );
  }

  const pct = Math.round((correct / Math.max(1, items.length)) * 100);
  const spokePct = Math.round((spoke / Math.max(1, spokeTotal)) * 100);
  const wrong = items.filter(({ q }) => picked[q.id] !== q.correctOptionId);
  const weak = byTopic.filter(([, t]) => t.right / t.total < 0.7);
  const textOf = (q: Question, id?: OptionId) => q.options.find((o) => o.id === id)?.text;
  return (
    <div className="iq-wrap" ref={top} style={{ scrollMarginTop: 70 }}>
      <section className="iq-card" aria-labelledby="iq-r">
        <h2 id="iq-r">Your report: {track.title}</h2>
        <div className="iq-stats" style={{ margin: "0.8rem 0" }}>
          <span className="iq-stat"><b>{correct}/{items.length}</b>questions right ({pct}%)</span>
          <span className="iq-stat"><b>{spoke}/{spokeTotal}</b>points said aloud ({spokePct}%)</span>
        </div>
        <p>{pct >= 80 && spokePct >= 70 ? "Strong round. Try a harder level or another track." : pct >= 80 ? "You know the facts. Practise saying them aloud, because that part was weaker." : weak.length > 0 ? `Work on ${weak.slice(0, 2).map(([t]) => short(t)).join(" and ")} first, then try again.` : "Good base. Go through the missed ones below and try again."}</p>
        <div className="iq-actions" style={{ marginTop: "1rem" }}>
          <button type="button" className="iq-btn iq-btn-primary" onClick={onAgain}>New interview</button>
          <button type="button" className="iq-btn" onClick={onExit}>Back to Quiz</button>
        </div>
      </section>

      <section className="iq-card" aria-labelledby="iq-rt">
        <h2 id="iq-rt" style={{ marginBottom: "0.7rem" }}>By topic</h2>
        <div className="iq-grid">
          {byTopic.map(([t, x]) => {
            const lesson = TOPIC_LESSON[t];
            return (
              <div key={t}>
                <div className="iq-bar-row"><b>{short(t)}</b><div className="iq-meter" role="img" aria-label={`${x.right} of ${x.total} right`}><span style={{ width: `${(x.right / x.total) * 100}%` }} /></div><span>{x.right}/{x.total}</span></div>
                {x.right < x.total && lesson && <Link href={lesson.href} style={{ fontSize: "0.88rem", textDecoration: "underline" }}>Study: {lesson.label}</Link>}
              </div>
            );
          })}
        </div>
      </section>

      <section className="iq-card" aria-labelledby="iq-rw">
        <h2 id="iq-rw" style={{ marginBottom: "0.7rem" }}>{wrong.length ? `Questions to review (${wrong.length})` : "Every question right"}</h2>
        {wrong.map(({ q }) => (
          <details key={q.id} className="iq-review">
            <summary><RichText text={q.question} clues={q.topic === "aws"} /></summary>
            {q.questionCode && <CodeSnippet example={q.questionCode} />}
            <p><b>You chose: </b>{picked[q.id] ? <RichText text={textOf(q, picked[q.id]) ?? ""} /> : "nothing"}</p>
            <p><b>Right answer: </b><RichText text={textOf(q, q.correctOptionId) ?? ""} /></p>
            <p><RichText text={q.explanation.simple} /></p>
            <p><RichText text={q.explanation.technical} /></p>
            <div className="iq-say"><span className="iq-sublabel">Say it in the interview</span><p><RichText text={q.explanation.interviewLine} /></p></div>
          </details>
        ))}
        {wrong.length > 0 && <p className="iq-hintline">These also went to your weak list, so they come back more often in practice.</p>}
      </section>

      <section className="iq-card" aria-labelledby="iq-ro">
        <h2 id="iq-ro" style={{ marginBottom: "0.7rem" }}>Points you did not say</h2>
        {spoke === spokeTotal ? <p>None. You covered everything.</p> : prompts.filter((p) => (ticks[p.id]?.length ?? 0) < p.points.length).map((p) => (
          <div key={p.id} style={{ marginBottom: "0.9rem" }}>
            <b>{p.q}</b>
            <ul style={{ margin: "0.3rem 0 0", paddingLeft: "1.2rem", listStyle: "disc" }}>{p.points.filter((_, n) => !ticks[p.id]?.includes(n)).map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
        ))}
      </section>
    </div>
  );
}
