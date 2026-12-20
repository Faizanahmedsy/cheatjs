"use client";

import { CatHeader } from "@/components/ui/CatArt";
import { Icon3D } from "@/components/ui/Icon3D";
import "./quiz.css";
import { useEffect, useState } from "react";
import { TOPICS, type Topic } from "@/data/interview-quiz/types";
import { loadTopic } from "@/lib/interview-quiz/loader";
import { loadSetup, loadStats, saveSetup } from "@/lib/interview-quiz/storage";
import { QuizApp } from "./QuizApp";

/** The Quiz front door: pick a subject (or everything), then the existing round screen opens. */
export function QuizHub() {
  const [started, setStarted] = useState(false);
  const [counts, setCounts] = useState<Partial<Record<Topic, number>>>({});
  const [done, setDone] = useState<Partial<Record<Topic, number>>>({});

  useEffect(() => {
    let live = true;
    TOPICS.forEach((t) =>
      loadTopic(t.id).then((qs) => {
        if (!live) return;
        setCounts((c) => ({ ...c, [t.id]: qs.length }));
        try {
          const by = loadStats().byQuestion;
          setDone((d) => ({ ...d, [t.id]: qs.filter((q) => by[q.id]?.last === "correct").length }));
        } catch {}
      }),
    );
    return () => {
      live = false;
    };
  }, []);

  const start = (topics: Topic[]) => {
    saveSetup({ ...loadSetup(), topics, folded: true });
    setStarted(true);
    window.scrollTo({ top: 0 });
  };

  if (started) {
    return (
      <div>
        <div className="iq" style={{ minHeight: 0, paddingBottom: 0 }}>
          <div className="iq-wrap">
            <button type="button" onClick={() => setStarted(false)} className="iq-btn" style={{ justifySelf: "start" }}>← All subjects</button>
          </div>
        </div>
        <QuizApp />
      </div>
    );
  }

  const ready = TOPICS.filter((t) => (counts[t.id] ?? 0) > 0);
  const total = ready.reduce((n, t) => n + (counts[t.id] ?? 0), 0);
  return (
    <div className="iq">
      <main className="mx-auto max-w-4xl">
        <CatHeader cat="quiz" size={140}>
          <h1 style={{ fontFamily: "var(--iq-font-head)", fontSize: "2.2rem", margin: "0 0 .3rem" }}>Quiz</h1>
          <p style={{ margin: "0 0 1.2rem", color: "var(--iq-muted)" }}>Pick a subject and practise as many questions as you like. Every answer comes with a plain-words explanation and a line to say in the interview. Free, no sign up.</p>
        </CatHeader>
        <button type="button" className="iq-card" onClick={() => start(ready.map((t) => t.id))} disabled={ready.length === 0} style={{ width: "100%", textAlign: "left", padding: "1rem 1.2rem", cursor: "pointer", marginBottom: "1rem", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          <span>
            <b style={{ fontFamily: "var(--iq-font-head)", fontSize: "1.3rem" }}>Mix of everything</b>
            <span style={{ display: "block", color: "var(--iq-muted)" }}>{total ? `${total} questions from ${ready.length} subjects` : "Loading…"}</span>
          </span>
          <Icon3D name="quiz" size={52} />
        </button>
        <div style={{ display: "grid", gap: ".8rem", gridTemplateColumns: "repeat(auto-fill,minmax(230px,1fr))" }}>
          {TOPICS.map((t) => {
            const n = counts[t.id];
            const soon = n === 0;
            return (
              <button key={t.id} type="button" className="iq-card" disabled={soon || n === undefined} onClick={() => start([t.id])} style={{ textAlign: "left", padding: "1rem 1.1rem", cursor: soon ? "default" : "pointer", opacity: soon ? 0.55 : 1 }}>
                <b style={{ fontFamily: "var(--iq-font-head)", fontSize: "1.15rem", display: "block" }}>{t.label.replace(/ \(.*\)/, "")}</b>
                <span style={{ color: "var(--iq-muted)", fontSize: ".92rem" }}>{soon ? "Coming soon" : n === undefined ? "Loading…" : `${n} ${n === 1 ? "question" : "questions"} · ${done[t.id] ?? 0} answered right`}</span>
              </button>
            );
          })}
        </div>
      </main>
    </div>
  );
}
