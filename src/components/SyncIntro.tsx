"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { GoogleIcon } from "hugeicons-react";
import { FIREBASE, inAppBrowser, SIGNED_IN_FLAG } from "@/lib/sync/config";
import { signIn, startSync, useSync } from "@/lib/sync/client";

/** Set the moment the card is shown, so nobody sees it twice. */
const SEEN = "billu-sync-intro";

/**
 * Tells people once that progress can follow them across devices. A small card at the bottom that
 * leaves the page usable: a full screen popup on phones can push a site down in Google.
 */
export function SyncIntro() {
  const { ready, user, note } = useSync();
  const [open, setOpen] = useState(false);
  const onProgressPage = usePathname() === "/study"; // that page has its own sign in box

  useEffect(() => {
    if (!FIREBASE || onProgressPage || inAppBrowser()) return;
    try {
      if (localStorage.getItem(SEEN) || localStorage.getItem(SIGNED_IN_FLAG)) return;
    } catch {
      return; // no storage, so no way to remember it was shown
    }
    const wait = window.setTimeout(() => {
      // Sign in is loaded first, so the button works on the first press.
      startSync()?.then(() => {
        localStorage.setItem(SEEN, "1");
        setOpen(true);
      }).catch(() => {});
    }, 2500);
    return () => window.clearTimeout(wait);
  }, [onProgressPage]);

  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    const done = user ? window.setTimeout(() => setOpen(false), 4000) : 0;
    return () => {
      window.removeEventListener("keydown", esc);
      window.clearTimeout(done);
    };
  }, [open, user]);

  if (!open || onProgressPage) return null;
  return (
    <div data-chrome role="dialog" aria-labelledby="intro-h" className="fx-in fixed inset-x-3 bottom-20 z-[60] rounded-2xl border border-slate-600 bg-slate-900 p-5 text-slate-100 shadow-2xl shadow-black/60 md:inset-x-auto md:bottom-6 md:right-[calc(var(--rail-r)+1rem)] md:w-[22rem] print:hidden">
      {user ? (
        <p id="intro-h" role="status" className="text-sm">You are signed in. Your progress now follows you to every device.</p>
      ) : (
        <>
          <h2 id="intro-h" className="font-headline text-lg font-bold">New: keep your progress on every device</h2>
          <p className="mb-4 mt-1 text-sm text-slate-300">Sign in with Google and carry on from your phone, laptop or iPad. It is optional.</p>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => void signIn()} disabled={!ready} className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-orange-500 px-5 text-sm font-bold text-slate-950 hover:bg-orange-400 disabled:opacity-60">
              <GoogleIcon size={18} aria-hidden="true" /> Continue with Google
            </button>
            <button type="button" onClick={() => setOpen(false)} className="min-h-[44px] px-2 text-sm font-semibold text-slate-400 hover:text-slate-100">Not now</button>
          </div>
          <p role="status" className="mt-3 text-sm text-amber-200 empty:hidden">{note}</p>
          <p className="mt-3 text-xs text-slate-500">
            Saves your name, email and progress with Google Firebase. <a className="underline" href="https://ustadbillu.in/privacy">Privacy</a>
          </p>
        </>
      )}
    </div>
  );
}
