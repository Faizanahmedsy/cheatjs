"use client";

import { useState } from "react";
import { DownloadCloud } from "lucide-react";
import { withBase } from "@/lib/base-path";

type Pack = { id: string; label: string; urls: string[] };
type State = { id: string; n: number; total: number; done: boolean };

/** Everything a saved page needs to open again: build files, scripts, styles, fonts and pictures of this site. */
const ASSETS = /(?:src|href)="(\/class\/[^"#]+?\.(?:js|css|woff2|webp|png|ico)(?:\?[^"]*)?)"|((?:\/class)?\/_next\/static\/[^"'\\\s)<>]+)/g;

export function OfflineButton({ packs }: { packs: Pack[] }) {
  const [state, setState] = useState<State | null>(null);
  const [unsupported, setUnsupported] = useState(false);
  const busy = !!state && !state.done;

  const run = async (pack: Pack) => {
    if (!("serviceWorker" in navigator)) return setUnsupported(true);
    setState({ id: pack.id, n: 0, total: pack.urls.length, done: false });
    const seen = new Set<string>();
    for (const u of pack.urls) {
      try {
        const res = await fetch(withBase(u), { headers: { Accept: "text/html" } });
        const html = await res.text();
        for (const m of html.matchAll(ASSETS)) {
          const a = m[1] ?? m[2];
          if (seen.has(a)) continue;
          seen.add(a);
          try { await fetch(a); } catch { /* skip this file */ }
        }
      } catch { /* page unreachable: skip */ }
      setState((s) => s && { ...s, n: s.n + 1 });
    }
    setState((s) => s && { ...s, done: true });
  };

  return (
    <section aria-labelledby="offline-h" className="mt-6 rounded-xl border border-slate-700/60 bg-slate-800/40 p-4">
      <h2 id="offline-h" className="mb-1 font-headline text-lg font-bold text-slate-100">Learn without internet</h2>
      <p className="mb-3 text-sm text-slate-400">Save pages to this device once, then open them anywhere. Run it again to get new lessons.</p>
      <div className="flex flex-wrap gap-3">
        {packs.map((p) => {
          const on = state?.id === p.id;
          return (
            <button key={p.id} type="button" onClick={() => run(p)} disabled={busy} className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-slate-600 bg-slate-800 px-5 text-sm font-semibold text-slate-100 hover:border-orange-400 disabled:opacity-60">
              <DownloadCloud className="h-4 w-4" aria-hidden="true" />
              {on && !state.done ? `Saving ${state.n} of ${state.total}` : on && state.done ? `${p.label}: saved` : `Save ${p.label.toLowerCase()}`}
            </button>
          );
        })}
      </div>
      {unsupported ? <p className="mt-2 text-sm text-red-300">This browser cannot save pages.</p> : null}
    </section>
  );
}
