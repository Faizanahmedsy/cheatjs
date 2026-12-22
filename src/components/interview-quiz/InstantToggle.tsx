/** One switch for the whole quiz: practice and mock interviews share the saved value. */
export function InstantToggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} className="iq-switch" onClick={() => onChange(!on)}>
      <span className="iq-switch-track" aria-hidden="true" />
      <span className="iq-switch-text"><b>Show answer right now</b></span>
    </button>
  );
}
