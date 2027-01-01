"use client";

import "@fontsource/baloo-2/600.css";
import "@fontsource/baloo-2/700.css";
import "@fontsource/baloo-2/800.css";
import "./quiz.css";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ROLES, TOPIC_IDS, TOPICS, type OptionId, type Question, type QuizOption } from "@/data/interview-quiz/types";
import { applyWeakFocus, filterPool, isCorrect, pickNext, recordResult, remainingInRotation, shuffleOptions, EMPTY_STATS, type PoolFilter, type Stats } from "@/lib/interview-quiz/engine";
import { loadTopics } from "@/lib/interview-quiz/loader";
import { FIREBASE } from "@/lib/sync/config";
import { DEFAULT_SETUP, loadSetup, loadStats, resetStats, saveSetup, saveStats, type Setup } from "@/lib/interview-quiz/storage";
import { CodeSnippet } from "./CodeSnippet";
import { ExplanationPanel } from "./ExplanationPanel";
import { InstantToggle } from "./InstantToggle";
import { ProgressView } from "./ProgressView";
import { RichText } from "./RichText";
import { SetupPanel } from "./SetupPanel";

type View = "practice" | "progress";
type Phase = "loading" | "empty" | "question" | "summary";

interface Current {
  q: Question;
  options: QuizOption[];
  /** Option ids the user tried and got wrong. They stay red and disabled. */
  wrong: OptionId[];
  status: "open" | "correct" | "wrong" | "revealed";
  hintShown: boolean;
  /** The first-try result for this showing has been recorded. */
  counted: boolean;
  firstTry: boolean;
  startedAt: number;
}

interface Session {
  shown: number;
  firstCorrect: number;
}

interface Feedback {
  kind: "wrong" | "ok" | "info";
  text: string;
}

const NUDGES = [
  "Not this one. Pick another, or tap Hint.",
  "Close, but no. Read the question once more.",
  "Nope. That option stays red so you can see what you tried.",
  "Still not it. Hint is one tap away.",
  "Wrong again, no problem. You have unlimited tries.",
];

const INTERVIEW_SECONDS = 60;
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export function QuizApp() {
  const [hydrated, setHydrated] = useState(false);
  const [setup, setSetup] = useState<Setup>(DEFAULT_SETUP);
  const [stats, setStats] = useState<Stats>(EMPTY_STATS);
  const statsRef = useRef<Stats>(EMPTY_STATS);
  const [view, setView] = useState<View>("practice");
  const [bank, setBank] = useState<Question[] | null>(null);
  const [allBank, setAllBank] = useState<Question[] | null>(null);
  const [pool, setPool] = useState<Question[]>([]);
  const [phase, setPhase] = useState<Phase>("loading");
  const [current, setCurrent] = useState<Current | null>(null);
  const [session, setSession] = useState<Session>({ shown: 0, firstCorrect: 0 });
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [weakEmpty, setWeakEmpty] = useState(false);
  const [shake, setShake] = useState<{ id: OptionId; tick: number } | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [focusIdx, setFocusIdx] = useState(0);
  const nudgeIdx = useRef(0);
  const optRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const nextRef = useRef<HTMLButtonElement | null>(null);
  const feedbackRef = useRef<HTMLDivElement | null>(null);

  // ---- hydrate from localStorage (always inside try/catch in storage.ts) ----
  useEffect(() => {
    const s = loadSetup();
    const st = loadStats();
    statsRef.current = st;
    setSetup(s);
    setStats(st);
    setHydrated(true);
  }, []);

  // Account sync brought answers from another device: start from them, or the next save would drop them.
  useEffect(() => {
    const reread = () => {
      statsRef.current = loadStats();
      setStats(statsRef.current);
    };
    window.addEventListener("billu-sync", reread);
    return () => window.removeEventListener("billu-sync", reread);
  }, []);

  const updateSetup = useCallback((next: Setup) => {
    setSetup(next);
    saveSetup(next);
  }, []);

  const commitStats = useCallback((next: Stats) => {
    statsRef.current = next;
    setStats(next);
    saveStats(next);
  }, []);

  // ---- load only the selected topics ----
  const topicsKey = setup.topics.join(",");
  useEffect(() => {
    if (!hydrated) return;
    let live = true;
    setBank(null);
    loadTopics(setup.topics).then((qs) => {
      if (live) setBank(qs);
    });
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, topicsKey]);

  // ---- progress view needs every topic for the weak list ----
  useEffect(() => {
    if (view !== "progress" || allBank) return;
    let live = true;
    loadTopics(TOPIC_IDS).then((qs) => {
      if (live) setAllBank(qs);
    });
    return () => {
      live = false;
    };
  }, [view, allBank]);

  const present = useCallback((q: Question) => {
    setCurrent({ q, options: shuffleOptions(q, Math.random), wrong: [], status: "open", hintShown: false, counted: false, firstTry: true, startedAt: Date.now() });
    setFeedback(null);
    setShake(null);
    setFocusIdx(0);
    setPhase("question");
  }, []);

  const draw = useCallback(
    (from: readonly Question[], avoidId?: string) => {
      const pick = pickNext(from, statsRef.current.seen, statsRef.current, Math.random, avoidId);
      if (!pick) {
        setPhase("empty");
        setCurrent(null);
        return;
      }
      commitStats({ ...statsRef.current, seen: pick.seen });
      present(pick.question);
    },
    [commitStats, present],
  );

  // ---- (re)start a round whenever the pool definition changes. Not on every answer. ----
  const filterKey = `${setup.role}|${topicsKey}|${setup.difficulties.join(",")}|${setup.weakOnly}`;
  const startRound = useCallback(
    (source: readonly Question[]) => {
      const f: PoolFilter = { role: setup.role, topics: setup.topics, difficulties: setup.difficulties, weakOnly: setup.weakOnly };
      const base = filterPool(source, f);
      const { pool: next, weakEmpty: we } = applyWeakFocus(base, statsRef.current, setup.weakOnly);
      setWeakEmpty(we);
      setPool(next);
      setSession({ shown: 0, firstCorrect: 0 });
      if (next.length === 0) {
        setCurrent(null);
        setPhase("empty");
        return;
      }
      draw(next);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [filterKey, draw],
  );
  useEffect(() => {
    if (!hydrated) return;
    if (!bank) {
      setPhase("loading");
      return;
    }
    startRound(bank);
  }, [hydrated, bank, startRound]);

  // session counter: the shown question counts as soon as it appears
  const shownRef = useRef<string | null>(null);
  useEffect(() => {
    if (!current) return;
    const key = `${current.q.id}@${current.startedAt}`;
    if (shownRef.current === key) return;
    shownRef.current = key;
    setSession((s) => ({ ...s, shown: s.shown + 1 }));
  }, [current]);

  const limit = setup.length === "all" ? pool.length : Math.min(setup.length, pool.length);

  // ---- answering ----
  const countFirstTry = useCallback(
    (c: Current, result: "correct" | "wrong" | "revealed"): Current => {
      if (c.counted) return c;
      commitStats(recordResult(statsRef.current, c.q, setup.role, result, Date.now()));
      if (result === "correct") setSession((s) => ({ ...s, firstCorrect: s.firstCorrect + 1 }));
      return { ...c, counted: true, firstTry: result === "correct" };
    },
    [commitStats, setup.role],
  );

  const pick = useCallback(
    (id: OptionId) => {
      if (!current || current.status !== "open" || current.wrong.includes(id)) return;
      if (isCorrect(current.q, id)) {
        const c = countFirstTry(current, "correct");
        setCurrent({ ...c, status: "correct" });
        setFeedback({ kind: "ok", text: c.firstTry ? "Correct on the first try. Read the explanation below." : "Correct. Read the explanation below, then go on." });
      } else {
        const c = countFirstTry(current, "wrong");
        if (setup.instant) {
          setCurrent({ ...c, wrong: [...c.wrong, id], status: "wrong" });
          setFeedback({ kind: "wrong", text: "Wrong. See why below." });
          return;
        }
        setCurrent({ ...c, wrong: [...c.wrong, id] });
        setShake({ id, tick: Date.now() });
        setFeedback({ kind: "wrong", text: NUDGES[nudgeIdx.current++ % NUDGES.length] });
      }
    },
    [current, countFirstTry, setup.instant],
  );

  const reveal = useCallback(() => {
    if (!current || current.status !== "open") return;
    const c = countFirstTry(current, "revealed");
    setCurrent({ ...c, status: "revealed" });
    setFeedback({ kind: "info", text: "Here is the answer with the full explanation. This one will come back later." });
  }, [current, countFirstTry]);

  const next = useCallback(() => {
    if (!current || current.status === "open") return;
    if (session.shown >= limit) {
      setPhase("summary");
      return;
    }
    draw(pool, current.q.id);
  }, [current, session.shown, limit, draw, pool]);

  // focus + scroll to the feedback when the answer is shown
  useEffect(() => {
    if (!current || current.status === "open") return;
    const t = window.setTimeout(() => {
      nextRef.current?.focus({ preventScroll: true });
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      feedbackRef.current?.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
    }, 60);
    return () => window.clearTimeout(t);
  }, [current?.status, current?.q.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---- keyboard: 1 to 4 picks, Enter goes next ----
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (view !== "practice" || phase !== "question" || !current || e.metaKey || e.ctrlKey || e.altKey) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT" || el.isContentEditable)) return;
      if (current.status === "open" && /^[1-4]$/.test(e.key)) {
        const opt = current.options[Number(e.key) - 1];
        if (opt) {
          e.preventDefault();
          pick(opt.id);
        }
      } else if (e.key === "Enter" && current.status !== "open") {
        // A focused button already handles Enter itself.
        if (el && (el.tagName === "BUTTON" || el.tagName === "A")) return;
        e.preventDefault();
        next();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [view, phase, current, pick, next]);

  // ---- interview mode clock (never blocks answering) ----
  useEffect(() => {
    if (!setup.interviewMode || !current || current.status !== "open") return;
    setNow(Date.now());
    const t = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(t);
  }, [setup.interviewMode, current?.q.id, current?.startedAt, current?.status]); // eslint-disable-line react-hooks/exhaustive-deps

  const elapsed = current ? Math.max(0, Math.floor((now - current.startedAt) / 1000)) : 0;
  const late = elapsed >= INTERVIEW_SECONDS;
  const poolLeft = useMemo(() => remainingInRotation(pool, stats.seen), [pool, stats.seen]);

  const onOptionKey = (e: React.KeyboardEvent, i: number) => {
    if (!current) return;
    const open = current.options.map((o, idx) => ({ o, idx })).filter(({ o }) => !current.wrong.includes(o.id) && current.status === "open");
    if (open.length === 0) return;
    let dir = 0;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") dir = 1;
    if (e.key === "ArrowUp" || e.key === "ArrowLeft") dir = -1;
    if (!dir) return;
    e.preventDefault();
    const pos = open.findIndex((x) => x.idx === i);
    const target = open[(pos + dir + open.length) % open.length].idx;
    setFocusIdx(target);
    optRefs.current[target]?.focus();
  };

  const resetAll = () => {
    resetStats();
    commitStats({ ...EMPTY_STATS });
    setSession({ shown: 0, firstCorrect: 0 });
    if (bank) startRound(bank);
  };

  const practiceWeak = () => {
    updateSetup({ ...setup, weakOnly: true });
    setView("practice");
  };

  if (!hydrated) {
    return (
      <main className="iq" aria-busy="true">
        <div className="iq-wrap"><p className="iq-loading">Opening your quiz…</p></div>
      </main>
    );
  }

  const q = current?.q;
  const isRight = (o: QuizOption) => current && (current.status !== "open") && o.id === current.q.correctOptionId;

  return (
    <main className="iq">
      <div className="iq-wrap">
        <header className="iq-head">
          <div>
            <h1 className="iq-title">Interview Quiz</h1>
            <p className="iq-sub">Practice as many times as you like. Nothing is graded{FIREBASE ? "." : ", nothing leaves this browser."}</p>
          </div>
          <div className="iq-tabs" role="tablist" aria-label="Quiz view">
            <button type="button" role="tab" className="iq-tab" aria-selected={view === "practice"} onClick={() => setView("practice")}>Practice</button>
            <button type="button" role="tab" className="iq-tab" aria-selected={view === "progress"} onClick={() => setView("progress")}>My progress</button>
          </div>
        </header>

        {view === "progress" ? (
          <ProgressView stats={stats} bank={allBank} onReset={resetAll} onPracticeWeak={practiceWeak} />
        ) : (
          <>
            <SetupPanel setup={setup} onChange={updateSetup} poolSize={bank ? pool.length : null} left={bank && pool.length ? poolLeft : null} />

            {weakEmpty && setup.weakOnly && <p className="iq-hintline" role="status">You have no weak questions yet, so this round uses the whole pool.</p>}

            {phase === "loading" && <p className="iq-loading" role="status">Loading questions…</p>}

            {phase === "empty" && (
              <section className="iq-card" role="status">
                <h2>No questions here yet</h2>
                <p className="iq-sub" style={{ marginTop: "0.4rem" }}>
                  Nothing in the bank matches {ROLES.find((r) => r.id === setup.role)?.label.toLowerCase()} with these topics and difficulty. Turn on more topics or clear the difficulty filter.
                </p>
              </section>
            )}

            {phase === "summary" && (
              <section className="iq-card" aria-labelledby="iq-sum">
                <h2 id="iq-sum">Round finished</h2>
                <div className="iq-stats" style={{ margin: "0.7rem 0" }}>
                  <span className="iq-stat"><b>{session.firstCorrect}</b>right on the first try</span>
                  <span className="iq-stat"><b>{session.shown}</b>questions seen</span>
                </div>
                <div className="iq-actions">
                  <button type="button" className="iq-btn iq-btn-primary" onClick={() => bank && startRound(bank)}>Start another round</button>
                  <button type="button" className="iq-btn" onClick={() => setView("progress")}>See my progress</button>
                </div>
              </section>
            )}

            {phase === "question" && current && q && (
              <>
                <div className="iq-stats" aria-label="This round">
                  <span className="iq-stat"><b>{session.firstCorrect}</b>first-try right</span>
                  <span className="iq-stat"><b>{session.shown}</b>seen{setup.length === "all" ? "" : ` of ${setup.length}`}</span>
                  <div className="iq-meter" role="progressbar" aria-label="Round progress" aria-valuemin={0} aria-valuemax={limit} aria-valuenow={Math.min(session.shown, limit)}>
                    <span style={{ width: `${Math.min(100, (session.shown / Math.max(limit, 1)) * 100)}%` }} />
                  </div>
                </div>

                <InstantToggle on={setup.instant} onChange={(v) => updateSetup({ ...setup, instant: v })} />

                <section className="iq-card" aria-labelledby="iq-q">
                  <div className="iq-qmeta">
                    <span className="iq-tag">{TOPICS.find((t) => t.id === q.topic)?.short}</span>
                    <span className="iq-tag">{q.subtopic}</span>
                    <span className="iq-tag" data-d={q.difficulty}>{q.difficulty}</span>
                    {setup.interviewMode && current.status === "open" && (
                      <span className="iq-timer" data-late={late} role="timer" aria-label="Interview clock, does not block answering">
                        {late ? "Time's up, keep going" : mmss(INTERVIEW_SECONDS - elapsed)}
                      </span>
                    )}
                  </div>

                  <h2 id="iq-q" className="iq-question"><RichText text={q.question} clues={q.topic === "aws" && current.status !== "open"} /></h2>
                  {q.questionCode && <CodeSnippet example={q.questionCode} />}

                  <div className="iq-options" role="radiogroup" aria-labelledby="iq-q">
                    {current.options.map((o, i) => {
                      const wrong = current.wrong.includes(o.id);
                      const right = isRight(o);
                      const closed = current.status !== "open";
                      const state = right ? "right" : wrong ? "wrong" : closed ? "dim" : "idle";
                      return (
                        <button
                          key={o.id}
                          ref={(el) => { optRefs.current[i] = el; }}
                          type="button"
                          role="radio"
                          aria-checked={!!right}
                          aria-disabled={wrong || closed}
                          tabIndex={i === focusIdx ? 0 : -1}
                          className="iq-opt"
                          data-state={state}
                          data-shake={shake?.id === o.id}
                          onClick={() => pick(o.id)}
                          onFocus={() => setFocusIdx(i)}
                          onKeyDown={(e) => onOptionKey(e, i)}
                        >
                          <span className="iq-num" aria-hidden="true">{i + 1}</span>
                          <span className="iq-opt-text"><span className="iq-sr">Option {i + 1}. </span><RichText text={o.text} /></span>
                          {wrong && <span className="iq-mark"><span aria-hidden="true">✘ </span>Wrong</span>}
                          {right && <span className="iq-mark"><span aria-hidden="true">✔ </span>{current.status === "correct" ? "Correct" : "Answer"}</span>}
                        </button>
                      );
                    })}
                  </div>

                  {current.hintShown && current.status === "open" && (
                    <p className="iq-hint"><b>Hint: </b><RichText text={q.hint} /></p>
                  )}

                  <div ref={feedbackRef} className="iq-nudge" data-kind={feedback?.kind === "ok" ? "ok" : undefined} role="status" aria-live="polite">
                    {feedback && (
                      <>
                        <span aria-hidden="true">{feedback.kind === "ok" ? "✔ " : feedback.kind === "wrong" ? "✘ " : "ℹ "}</span>
                        {feedback.text}
                      </>
                    )}
                  </div>

                  <div className="iq-qactions">
                    {current.status === "open" ? (
                      <>
                        <button type="button" className="iq-btn" onClick={() => setCurrent({ ...current, hintShown: true })} disabled={current.hintShown}>
                          <span aria-hidden="true">💡</span> Hint
                        </button>
                        <button type="button" className="iq-btn" onClick={reveal}>Show answer</button>
                      </>
                    ) : (
                      <button ref={nextRef} type="button" className="iq-btn iq-btn-primary" onClick={next}>
                        {session.shown >= limit ? "Finish round" : "Next question"} <span aria-hidden="true">→</span>
                      </button>
                    )}
                  </div>
                  <p className="iq-kbd">Keys: <kbd>1</kbd> to <kbd>4</kbd> pick an option, <kbd>Enter</kbd> next question.</p>
                </section>

                {current.status !== "open" && (
                  <>
                    <ExplanationPanel question={q} options={current.options} kind={current.status} pickedId={current.wrong[current.wrong.length - 1]} firstTry={current.firstTry} />
                    <div className="iq-actions">
                      <button type="button" className="iq-btn iq-btn-primary" onClick={next}>
                        {session.shown >= limit ? "Finish round" : "Next question"} <span aria-hidden="true">→</span>
                      </button>
                    </div>
                  </>
                )}
              </>
            )}
          </>
        )}
      </div>
    </main>
  );
}
