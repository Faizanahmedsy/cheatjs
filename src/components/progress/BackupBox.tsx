"use client";

import { useRef, useState } from "react";
import { Download04Icon, Upload04Icon } from "hugeicons-react";
import { loadBackup, makeBackup } from "@/lib/backup";
import { FIREBASE } from "@/lib/sync/config";

const BTN = "inline-flex min-h-[44px] items-center gap-2 rounded-full border border-slate-600 bg-slate-800 px-5 text-sm font-semibold text-slate-100 hover:border-orange-400";

/** Progress lives in this browser. With a copy it can move to another phone or laptop, with no account. */
export function BackupBox() {
  const file = useRef<HTMLInputElement>(null);
  const [note, setNote] = useState("");

  const save = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([makeBackup()], { type: "application/json" }));
    a.download = `billu-class-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
    setNote("Saved. Send this file to your other device and load it there.");
  };

  const load = async (picked?: File) => {
    if (!picked) return;
    let ok = false;
    try {
      ok = picked.size < 5_000_000 && loadBackup(await picked.text());
    } catch {
      ok = false;
    }
    if (ok) window.location.reload();
    else setNote("This file is not a Billu Class copy. Pick the file that starts with billu-class-progress.");
  };

  return (
    <section aria-labelledby="backup-h" className="mb-10 rounded-xl border border-slate-700/60 bg-slate-800/40 p-4">
      <h2 id="backup-h" className="font-headline text-lg font-bold text-slate-100">{FIREBASE ? "Or move it with a file" : "Use your progress on another device"}</h2>
      <p className="mb-3 mt-1 text-sm text-slate-400">Save a copy here, then load it in the browser of your other phone or laptop. Loading adds to what is there, nothing is removed.</p>
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={save} className={BTN}><Download04Icon size={18} aria-hidden="true" /> Save a copy</button>
        <button type="button" onClick={() => file.current?.click()} className={BTN}><Upload04Icon size={18} aria-hidden="true" /> Load a copy</button>
        <input ref={file} type="file" accept="application/json,.json" className="hidden" aria-label="Progress file" onChange={(e) => { void load(e.target.files?.[0]); e.target.value = ""; }} />
      </div>
      <p role="status" className="mt-3 text-sm text-slate-300 empty:hidden">{note}</p>
    </section>
  );
}
