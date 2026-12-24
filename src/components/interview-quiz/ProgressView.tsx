import { useState } from "react";
import { FIREBASE } from "@/lib/sync/config";
import { ROLES, TOPICS, type Question } from "@/data/interview-quiz/types";
import { accuracy, weakList, type Stats, type Tally } from "@/lib/interview-quiz/engine";
import { RichText } from "./RichText";

interface Props {
  stats: Stats;
  /** Every question of every topic, for the weak list. null while loading. */
  bank: readonly Question[] | null;
  onReset: () => void;
  onPracticeWeak: () => void;
}

function Row({ label, t }: { label: string; t: Tally | undefined }) {
  const pct = accuracy(t);
  return (
    <div className="iq-bar-row">
      <b>{label}</b>
      <div className="iq-meter" role="img" aria-label={pct === null ? "No attempts yet" : `${pct} percent correct on first try`}>
        <span style={{ width: `${pct ?? 0}%` }} />
      </div>
      <span>{pct === null ? "no attempts" : `${pct}% (${t?.correct}/${t?.attempts})`}</span>
    </div>
  );
}

export function ProgressView({ stats, bank, onReset, onPracticeWeak }: Props) {
  const [confirm, setConfirm] = useState(false);
  const weak = bank ? weakList(bank, stats) : [];
  const attempts = Object.values(stats.byQuestion).reduce((n, p) => n + p.attempts, 0);
  const correct = Object.values(stats.byQuestion).reduce((n, p) => n + p.firstTryCorrect, 0);
  const topicLabel = (id: string) => TOPICS.find((t) => t.id === id)?.short ?? id;
  return (
    <div className="iq-grid">
      <section className="iq-card" aria-labelledby="iq-p-all">
        <h2 id="iq-p-all" style={{ marginBottom: "0.6rem" }}>My progress</h2>
        <div className="iq-stats">
          <span className="iq-stat"><b>{attempts}</b>answers counted</span>
          <span className="iq-stat"><b>{attempts ? Math.round((correct / attempts) * 100) : 0}%</b>right on the first try</span>
        </div>
        <p className="iq-hintline">Only your first pick on each question counts. Later tries and the explanation are for learning.</p>
      </section>

      <div className="iq-two">
        <section className="iq-card" aria-labelledby="iq-p-topic">
          <h2 id="iq-p-topic" style={{ marginBottom: "0.7rem" }}>By topic</h2>
          <div className="iq-grid">{TOPICS.map((t) => <Row key={t.id} label={t.short} t={stats.byTopic[t.id]} />)}</div>
        </section>
        <section className="iq-card" aria-labelledby="iq-p-role">
          <h2 id="iq-p-role" style={{ marginBottom: "0.7rem" }}>By role</h2>
          <div className="iq-grid">{ROLES.map((r) => <Row key={r.id} label={r.short} t={stats.byRole[r.id]} />)}</div>
        </section>
      </div>

      <section className="iq-card" aria-labelledby="iq-p-weak">
        <h2 id="iq-p-weak" style={{ marginBottom: "0.7rem" }}>Weak questions {bank ? `(${weak.length})` : ""}</h2>
        {!bank ? (
          <p className="iq-empty">Loading…</p>
        ) : weak.length === 0 ? (
          <p className="iq-empty">Nothing here yet. Questions you miss or reveal on the first try show up here and come back more often.</p>
        ) : (
          <>
            <ul className="iq-weak-list">
              {weak.slice(0, 30).map(({ q, p }) => (
                <li key={q.id}>
                  <RichText text={q.question} />
                  <small>{topicLabel(q.topic)} · {q.explanation.shortAnswer.length > 0 ? q.subtopic : ""} · missed {p.firstTryWrong}, revealed {p.revealed}</small>
                </li>
              ))}
            </ul>
            {weak.length > 30 && <p className="iq-hintline">Showing the 30 most missed.</p>}
            <div className="iq-actions" style={{ marginTop: "0.8rem" }}>
              <button type="button" className="iq-btn iq-btn-primary" onClick={onPracticeWeak}>Practice my weak ones</button>
            </div>
          </>
        )}
      </section>

      <section className="iq-card" aria-labelledby="iq-p-reset">
        <h2 id="iq-p-reset" style={{ marginBottom: "0.6rem" }}>Reset</h2>
        {!confirm ? (
          <button type="button" className="iq-btn iq-btn-danger" onClick={() => setConfirm(true)}>Reset progress</button>
        ) : (
          <div className="iq-confirm" role="alertdialog" aria-labelledby="iq-confirm-t">
            <p id="iq-confirm-t"><b>Delete all your progress in this browser?</b> Stats, weak questions and the seen list go. Your setup stays.</p>
            <div className="iq-actions">
              <button type="button" className="iq-btn iq-btn-danger" onClick={() => { onReset(); setConfirm(false); }}>Yes, reset everything</button>
              <button type="button" className="iq-btn" onClick={() => setConfirm(false)} autoFocus>Cancel</button>
            </div>
          </div>
        )}
        <p className="iq-hintline">{FIREBASE ? "Saved in this browser. If you sign in on My progress, it is also saved to your account." : "Saved only in this browser. No account, nothing is sent anywhere."}</p>
      </section>
    </div>
  );
}
