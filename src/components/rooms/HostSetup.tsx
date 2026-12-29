"use client";

import { useState } from "react";
import type { CourseSectionInfo } from "@/data/exam-papers/types";
import { TOPICS, type Topic } from "@/data/interview-quiz/types";
import { drawQuestions, type Choice } from "@/lib/rooms/questions";
import type { FullQuestion } from "@/lib/rooms/state";
import { loadChoice, saveChoice } from "@/lib/rooms/storage";

const LEVELS = [["easy", "Easy paper"], ["medium", "Medium paper"], ["hard", "Hard paper"]] as const;

function Chips({ label, all, on, onChange }: { label: string; all: readonly (readonly [string, string])[]; on: readonly string[]; onChange: (ids: string[]) => void }) {
  return (
    <div className="iq-row" role="group" aria-label={label}>
      {all.map(([id, text]) => {
        const picked = on.includes(id);
        return (
          // At least one stays on.
          <button key={id} type="button" aria-pressed={picked} className="iq-chip" onClick={() => (!picked || on.length > 1) && onChange(picked ? on.filter((x) => x !== id) : [...on, id])}>
            <span className="iq-tick" aria-hidden="true">{picked ? "✔" : "+"}</span>{text}
          </button>
        );
      })}
    </div>
  );
}

/** The host picks the questions and starts. */
export function HostSetup({ sections, people, onStart }: { sections: readonly CourseSectionInfo[]; people: number; onStart: (questions: FullQuestion[]) => void }) {
  const [choice, setChoice] = useState<Choice>(loadChoice);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const set = (patch: Partial<Choice>) => {
    const to = { ...choice, ...patch };
    setChoice(to);
    saveChoice(to);
  };
  const go = async () => {
    setBusy(true);
    setFailed(false);
    try {
      const questions = await drawQuestions(choice);
      if (!questions.length) throw new Error("No questions");
      onStart(questions);
    } catch {
      setFailed(true);
      setBusy(false);
    }
  };
  return (
    <section className="iq-card" aria-labelledby="rm-set">
      <h2 id="rm-set">Questions</h2>
      <div className="iq-setup-body">
        <div className="iq-tabs" role="radiogroup" aria-label="Which questions" style={{ justifySelf: "start" }}>
          <button type="button" role="radio" aria-checked={choice.bank === "quiz"} className="iq-tab" onClick={() => set({ bank: "quiz" })}>Interview</button>
          <button type="button" role="radio" aria-checked={choice.bank === "aws"} className="iq-tab" onClick={() => set({ bank: "aws" })}>AWS exam</button>
        </div>
        {choice.bank === "quiz" ? (
          <Chips label="Subjects" all={TOPICS.map((t) => [t.id, t.label.replace(/ \(.*\)/, "")] as const)} on={choice.topics} onChange={(topics) => set({ topics: topics as Topic[] })} />
        ) : (
          <>
            <Chips label="Papers and course sections" all={[...LEVELS, ...sections.map((s) => [`s:${s.id}`, `${s.n}. ${s.title}`] as const)]} on={choice.aws} onChange={(aws) => set({ aws })} />
          </>
        )}
        <div>
          <span className="iq-field-label" id="rm-n">How many questions</span>
          <div className="iq-row" role="radiogroup" aria-labelledby="rm-n">
            {[5, 10, 20, 30].map((n) => <button key={n} type="button" role="radio" aria-checked={choice.count === n} className="iq-chip" onClick={() => set({ count: n })}>{n}</button>)}
          </div>
        </div>
        <div className="iq-actions">
          <button type="button" className="iq-btn iq-btn-primary" disabled={busy} onClick={go}>{busy ? "Getting the questions" : "Start the quiz"}</button>
        </div>
        {failed && <p className="iq-nudge" role="alert">The questions did not load. Check your internet and press Start again.</p>}
        {people < 2 && !failed && <p className="iq-hintline">You are alone here so far. Send the invite first, people can also join later.</p>}
      </div>
    </section>
  );
}
