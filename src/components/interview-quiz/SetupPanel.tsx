import { DIFFICULTIES, ROLES, TOPICS, type Difficulty, type Role, type Topic } from "@/data/interview-quiz/types";
import type { SessionLength, Setup } from "@/lib/interview-quiz/storage";

interface Props {
  setup: Setup;
  onChange: (next: Setup) => void;
  poolSize: number | null;
  left: number | null;
}

const LENGTHS: Array<{ v: SessionLength; label: string }> = [
  { v: 10, label: "10" },
  { v: 20, label: "20" },
  { v: "all", label: "All" },
];

function Switch({ checked, onChange, label, note }: { checked: boolean; onChange: (v: boolean) => void; label: string; note: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} className="iq-switch" onClick={() => onChange(!checked)}>
      <span className="iq-switch-track" aria-hidden="true" />
      <span className="iq-switch-text">
        <b>{label} <span className="iq-sr">{checked ? "on" : "off"}</span></b>
        <span>{note}</span>
      </span>
    </button>
  );
}

export function summarize(setup: Setup): string {
  const role = ROLES.find((r) => r.id === setup.role)?.short ?? "";
  const topics = setup.topics.length === TOPICS.length ? "all topics" : setup.topics.length === 1 ? (TOPICS.find((t) => t.id === setup.topics[0])?.short ?? "") : `${setup.topics.length} topics`;
  const len = setup.length === "all" ? "all questions" : `${setup.length} per round`;
  return [role, topics, len, setup.weakOnly ? "weak ones" : "", setup.interviewMode ? "interview mode" : ""].filter(Boolean).join(" · ");
}

export function SetupPanel({ setup, onChange, poolSize, left }: Props) {
  const set = (patch: Partial<Setup>) => onChange({ ...setup, ...patch });
  const toggleTopic = (id: Topic) => {
    const on = setup.topics.includes(id);
    if (on && setup.topics.length === 1) return; // at least one topic stays on
    set({ topics: TOPICS.map((t) => t.id).filter((t) => (t === id ? !on : setup.topics.includes(t))) });
  };
  const toggleDiff = (d: Difficulty) => set({ difficulties: DIFFICULTIES.filter((x) => (x === d ? !setup.difficulties.includes(d) : setup.difficulties.includes(x))) });
  const open = !setup.folded;
  return (
    <section className="iq-card" aria-labelledby="iq-setup-title">
      <button type="button" className="iq-setup-bar" aria-expanded={open} aria-controls="iq-setup-body" onClick={() => set({ folded: !setup.folded })}>
        <span>
          <h2 id="iq-setup-title">Set up your round</h2>
          <span className="iq-summary" style={{ display: "block" }}>{summarize(setup)}</span>
        </span>
        <span className="iq-caret" data-open={open} aria-hidden="true">▾</span>
      </button>

      {open && (
        <div id="iq-setup-body" className="iq-setup-body">
          <div role="radiogroup" aria-labelledby="iq-role-label">
            <span id="iq-role-label" className="iq-field-label">Who are you preparing as?</span>
            <div className="iq-roles">
              {ROLES.map((r) => (
                <button key={r.id} type="button" role="radio" aria-checked={setup.role === r.id} className="iq-chip" onClick={() => set({ role: r.id as Role })}>
                  <span className="iq-tick" aria-hidden="true">{setup.role === r.id ? "●" : "○"}</span>
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          <div role="group" aria-labelledby="iq-topic-label">
            <span id="iq-topic-label" className="iq-field-label">Topics (keep at least one on)</span>
            <div className="iq-row">
              {TOPICS.map((t) => {
                const on = setup.topics.includes(t.id);
                return (
                  <button key={t.id} type="button" aria-pressed={on} className="iq-chip" onClick={() => toggleTopic(t.id)}>
                    <span className="iq-tick" aria-hidden="true">{on ? "✔" : "+"}</span>
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="iq-two">
            <div role="group" aria-labelledby="iq-diff-label">
              <span id="iq-diff-label" className="iq-field-label">Difficulty</span>
              <div className="iq-row">
                {DIFFICULTIES.map((d) => {
                  const on = setup.difficulties.includes(d);
                  return (
                    <button key={d} type="button" aria-pressed={on} className="iq-chip" onClick={() => toggleDiff(d)}>
                      <span className="iq-tick" aria-hidden="true">{on ? "✔" : "+"}</span>
                      {d[0].toUpperCase() + d.slice(1)}
                    </button>
                  );
                })}
              </div>
              <p className="iq-hintline">{setup.difficulties.length === 0 ? "None selected means every level." : "Only the selected levels."}</p>
            </div>

            <div role="radiogroup" aria-labelledby="iq-len-label">
              <span id="iq-len-label" className="iq-field-label">Questions per round</span>
              <div className="iq-row">
                {LENGTHS.map((l) => (
                  <button key={String(l.v)} type="button" role="radio" aria-checked={setup.length === l.v} className="iq-chip" onClick={() => set({ length: l.v })}>
                    <span className="iq-tick" aria-hidden="true">{setup.length === l.v ? "●" : "○"}</span>
                    {l.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="iq-two">
            <Switch checked={setup.weakOnly} onChange={(v) => set({ weakOnly: v })} label="Focus on my weak ones" note="Only questions you missed or revealed. Falls back to everything when you have none yet." />
            <Switch checked={setup.interviewMode} onChange={(v) => set({ interviewMode: v })} label="Interview mode" note="A 60 second clock per question. It never blocks you." />
          </div>

          {poolSize !== null && (
            <p className="iq-hintline" role="status">
              {poolSize === 0 ? "No questions match this setup yet." : `${poolSize} question${poolSize === 1 ? "" : "s"} in this pool${left !== null ? `, ${left} not seen yet before they start repeating` : ""}.`}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
