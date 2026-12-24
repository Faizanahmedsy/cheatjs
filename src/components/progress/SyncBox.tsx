"use client";

import { useEffect, useState } from "react";
import { GoogleIcon } from "hugeicons-react";
import { FIREBASE, inAppBrowser } from "@/lib/sync/config";
import { deleteAccount, signIn, signOut, startSync, useSync } from "@/lib/sync/client";

const BTN = "inline-flex min-h-[44px] items-center gap-2 rounded-full border border-slate-600 bg-slate-800 px-5 text-sm font-semibold text-slate-100 hover:border-orange-400 disabled:opacity-60";

const time = (t: number) => new Date(t).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

/** Optional: sign in with Google to keep the same progress on every device. */
export function SyncBox() {
  const { ready, user, busy, savedAt, note } = useSync();
  const [inApp, setInApp] = useState(false);

  useEffect(() => {
    setInApp(inAppBrowser());
    // Loaded before the click, or the browser would block Google's window.
    void startSync();
  }, []);

  if (!FIREBASE) return null;
  return (
    <section aria-labelledby="sync-h" className="mb-6 rounded-xl border border-slate-700/60 bg-slate-800/40 p-4">
      <h2 id="sync-h" className="font-headline text-lg font-bold text-slate-100">Keep your progress on every device</h2>
      {user ? (
        <>
          <p className="mb-3 mt-1 break-words text-sm text-slate-300">
            Signed in as {user.email}. {busy ? "Saving..." : savedAt ? `Saved to your account at ${time(savedAt)}.` : ""}
          </p>
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={() => void signOut()} className={BTN}>Sign out</button>
            <button
              type="button"
              onClick={() => {
                if (window.confirm("Delete your account and the progress saved in it? Progress on this device stays.")) void deleteAccount();
              }}
              className="min-h-[44px] px-2 text-sm text-slate-400 underline hover:text-rose-300"
            >
              Delete my account
            </button>
          </div>
        </>
      ) : inApp ? (
        <p className="mt-1 text-sm text-slate-300">Google does not allow sign in inside this app. Open ustadbillu.in/class/study in Chrome or Safari.</p>
      ) : (
        <>
          <p className="mb-3 mt-1 text-sm text-slate-400">Optional. Without signing in, everything still works and stays in this browser.</p>
          <button type="button" onClick={() => void signIn()} disabled={!ready} className={BTN}>
            <GoogleIcon size={18} aria-hidden="true" /> Continue with Google
          </button>
        </>
      )}
      <p role="status" className="mt-3 text-sm text-amber-200 empty:hidden">{note}</p>
      <p className="mt-3 text-xs text-slate-500">
        Signing in saves your name, email and progress with Google Firebase. <a className="underline" href="https://ustadbillu.in/privacy">Privacy</a>
      </p>
    </section>
  );
}
