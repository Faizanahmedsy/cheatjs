"use client";

import { CatHeader } from "@/components/ui/CatArt";
import { Art } from "@/components/ui/Art";
import "./quiz.css";
import { Suspense, useEffect, useRef, useState } from "react";
import { TOPICS, type Topic } from "@/data/interview-quiz/types";
import COUNTS from "@/data/interview-quiz/counts.json";
import { loadSetup, loadStats, saveSetup } from "@/lib/interview-quiz/storage";
import { MOCK_TRACKS, type MockTrack } from "@/data/interview-quiz/mock-prompts";
import { ROLES, type Role } from "@/data/interview-quiz/types";
import { MOCK_QUESTIONS, MOCK_SECONDS, OPEN_PROMPTS, loadMocks, type MockResult } from "@/lib/interview-quiz/mock";
import { InstantToggle } from "./InstantToggle";
import { MockInterview } from "./MockInterview";
import { QuizApp } from "./QuizApp";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useBackStep } from "@/hooks/use-back-step";

/** The Quiz front door: pick a subject (or everything), then the existing round screen opens. */
/** Reads ?topic= also when a menu link changes it while the quiz is open. On its own, so that the rest of the page stays in the HTML. */
function TopicFromUrl({ onTopic }: { onTopic: (topic: string) => void }) {
  const topic = useSearchParams().get("topic");
  const latest = useRef(onTopic);
  latest.current = onTopic;
  useEffect(() => {
    if (!topic) return;
    latest.current(topic);
    // Taken out of the address, so that the same link works again later
    window.history.replaceState(window.history.state, "", window.location.pathname);
  }, [topic]);
  return null;
}

export function QuizHub() {
  const [started, setStarted] = useState(false);
  const [run, setRun] = useState(0);
  const [mock, setMock] = useState<{ track: MockTrack; run: number } | null>(null);
  const [role, setRole] = useState<Role>("3yr-product");
  const [instant, setInstant] = useState(false);
  const [mocks, setMocks] = useState<MockResult[]>([]);
  const [done, setDone] = useState<Partial<Record<Topic, number>>>({});

  // Ids start with their topic ("react-state-001"), so answered questions are counted without downloading the questions
  useEffect(() => {
    const right = Object.entries(loadStats().byQuestion).filter(([, q]) => q.last === "correct").map(([id]) => id);
    setDone(Object.fromEntries(TOPICS.map((t) => [t.id, right.filter((id) => id.startsWith(`${t.id}-`)).length])));
  }, [mock, started]);

  useEffect(() => {
    setRole(loadSetup().role);
    setInstant(loadSetup().instant);
    setMocks(loadMocks());
  }, [mock, started]);

  // The phone's Back button returns to this hub instead of leaving the quiz
  useBackStep(started, () => setStarted(false));
  useBackStep(!!mock, () => {
    if (!window.confirm("Leave this interview? Your answers will be lost.")) return false;
    setMock(null);
  });

  const pickRole = (r: Role) => {
    setRole(r);
    saveSetup({ ...loadSetup(), role: r });
  };

  const start = (topics: Topic[]) => {
    saveSetup({ ...loadSetup(), topics, folded: true });
    setStarted(true);
    setRun((n) => n + 1);
    window.scrollTo({ top: 0 });
  };

  // A subject page can link straight to its questions: /interview-quiz?topic=aws
  const fromUrl = (want: string) => {
    setMock(null);
    const t = TOPICS.find((x) => x.id === want);
    if (t) start([t.id]);
    else if (want === "cs-core") start(["os", "networks", "databases", "oop"]);
    else if (want === "javascript") start(["js-core", "typescript", "react", "nextjs", "web"]);
  };
  const reader = <Suspense fallback={null}><TopicFromUrl onTopic={fromUrl} /></Suspense>;

  if (started) {
    return (
      <div>
        {reader}
        <div className="iq" style={{ minHeight: 0, paddingBottom: 0 }}>
          <div className="iq-wrap">
            <button type="button" onClick={() => setStarted(false)} className="iq-btn" style={{ justifySelf: "start" }}>← All subjects</button>
          </div>
        </div>
        <QuizApp key={run} />
      </div>
    );
  }

  if (mock) {
    return (
      <main className="iq">
        {reader}
        <div className="iq-wrap" style={{ marginBottom: "1rem" }}>
          <button type="button" onClick={() => setMock(null)} className="iq-btn" style={{ justifySelf: "start" }}>← Leave interview</button>
          <h1 className="iq-title">Mock interview: {mock.track.title}</h1>
        </div>
        <MockInterview key={mock.run} track={mock.track} role={role} onExit={() => setMock(null)} onAgain={() => setMock({ track: mock.track, run: mock.run + 1 })} />
      </main>
    );
  }

  const total = TOPICS.reduce((n, t) => n + COUNTS[t.id], 0);
  return (
    <div className="iq">
      {reader}
      <main className="mx-auto max-w-4xl">
        <CatHeader cat="quiz">
          <h1 style={{ fontFamily: "var(--iq-font-head)", fontSize: "2.2rem", margin: "0 0 .3rem" }}>Quiz</h1>
          <p style={{ margin: "0 0 1.2rem", color: "var(--iq-muted)" }}>Pick a subject and practise as many questions as you like. Every answer comes with a plain-words explanation and a line to say in the interview. Free, no sign up.</p>
        </CatHeader>
        <div style={{ marginBottom: "1.4rem" }}>
          <InstantToggle on={instant} onChange={(v) => { setInstant(v); saveSetup({ ...loadSetup(), instant: v }); }} />
        </div>
        <Link href="/quiz-room" className="iq-card" style={{ textAlign: "left", padding: "1rem 1.2rem", marginBottom: "1.8rem", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, color: "inherit", textDecoration: "none" }}>
          <span>
            <b style={{ fontFamily: "var(--iq-font-head)", fontSize: "1.3rem" }}>Quiz room</b>
            <span style={{ display: "block", color: "var(--iq-muted)" }}>Invite friends, answer the same questions, then see who picked what.</span>
          </span>
          <span className="iq-btn iq-btn-primary" style={{ flex: "none" }}>Play together</span>
        </Link>
        <section aria-labelledby="iq-mock-h" style={{ marginBottom: "1.8rem" }}>
          <h2 id="iq-mock-h" style={{ fontSize: "1.5rem" }}>Mock interview</h2>
          <p style={{ color: "var(--iq-muted)", margin: ".2rem 0 .8rem" }}>{MOCK_QUESTIONS} questions in {MOCK_SECONDS / 60} minutes, then {OPEN_PROMPTS} questions to answer aloud. At the end you get a report with your weak topics.</p>
          <div className="iq-row" role="radiogroup" aria-label="Interview level" style={{ marginBottom: ".8rem" }}>
            {ROLES.map((r) => <button key={r.id} type="button" role="radio" aria-checked={role === r.id} className="iq-chip" onClick={() => pickRole(r.id)}>{r.short}</button>)}
          </div>
          <div style={{ display: "grid", gap: ".8rem", gridTemplateColumns: "repeat(auto-fit,minmax(230px,1fr))" }}>
            {MOCK_TRACKS.map((t) => {
              const last = mocks.find((m) => m.track === t.id);
              return (
                <button key={t.id} type="button" className="iq-card" onClick={() => { setMock({ track: t, run: 1 }); window.scrollTo({ top: 0 }); }} style={{ textAlign: "left", padding: "1rem 1.1rem", cursor: "pointer", display: "flex", gap: 12, alignItems: "flex-start" }}>
                  <Art name={t.icon} size={28} />
                  <span>
                    <b style={{ fontFamily: "var(--iq-font-head)", fontSize: "1.15rem", display: "block" }}>{t.title}</b>
                    <span style={{ color: "var(--iq-muted)", fontSize: ".92rem", display: "block" }}>{t.blurb}</span>
                    {last && <span style={{ fontSize: ".88rem", fontWeight: 700, display: "block", marginTop: 4 }}>Last score: {last.correct}/{last.total}</span>}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
        <section aria-labelledby="iq-paper-h" style={{ marginBottom: "1.8rem" }}>
          <h2 id="iq-paper-h" style={{ fontSize: "1.5rem", margin: "0 0 .7rem" }}>Exam practice papers</h2>
          <div style={{ display: "grid", gap: ".8rem", gridTemplateColumns: "repeat(auto-fit,minmax(230px,1fr))" }}>
            <Link href="/aws-saa-practice" className="iq-card" style={{ textAlign: "left", padding: "1rem 1.1rem", display: "flex", gap: 12, alignItems: "flex-start", color: "inherit", textDecoration: "none" }}>
              <Art name="papers" size={28} />
              <span>
                <b style={{ fontFamily: "var(--iq-font-head)", fontSize: "1.15rem", display: "block" }}>AWS Solutions Architect Associate</b>
                <span style={{ color: "var(--iq-muted)", fontSize: ".92rem", display: "block" }}>SAA-C03, from Easy questions to full 65-question papers at real exam level.</span>
              </span>
            </Link>
          </div>
        </section>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: ".5rem 1rem", marginBottom: ".7rem" }}>
          <h2 style={{ fontSize: "1.5rem", margin: 0 }}>Practise by subject</h2>
          <Link href="/interview-questions" className="iq-btn">Read all questions with answers</Link>
        </div>
        <button type="button" className="iq-card" onClick={() => start(TOPICS.map((t) => t.id))} style={{ width: "100%", textAlign: "left", padding: "1rem 1.2rem", cursor: "pointer", marginBottom: "1rem", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          <span>
            <b style={{ fontFamily: "var(--iq-font-head)", fontSize: "1.3rem" }}>Mix of everything</b>
            <span style={{ display: "block", color: "var(--iq-muted)" }}>{total} questions from {TOPICS.length} subjects</span>
          </span>
          <Art name="quiz" size={32} />
        </button>
        <div style={{ display: "grid", gap: ".8rem", gridTemplateColumns: "repeat(auto-fill,minmax(230px,1fr))" }}>
          {TOPICS.map((t) => (
            <button key={t.id} type="button" className="iq-card" onClick={() => start([t.id])} style={{ textAlign: "left", padding: "1rem 1.1rem", cursor: "pointer" }}>
              <b style={{ fontFamily: "var(--iq-font-head)", fontSize: "1.15rem", display: "block" }}>{t.label.replace(/ \(.*\)/, "")}</b>
              <span style={{ color: "var(--iq-muted)", fontSize: ".92rem" }}>{COUNTS[t.id]} questions · {done[t.id] ?? 0} answered right</span>
            </button>
          ))}
        </div>
      </main>
    </div>
  );
}
