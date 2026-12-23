"use client";

import { useEffect } from "react";
import Link from "next/link";
import { BASE_PATH } from "@/lib/base-path";

/** Shown inside the normal page frame when one page breaks. Saved progress is not touched. */
export default function PageError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <main className="mx-auto flex max-w-xl flex-col items-center px-4 py-16 text-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${BASE_PATH}/cats/billu-books.webp`} alt="" aria-hidden="true" width={220} height={203} className="h-auto w-[220px]" />
      <h1 className="mt-4 text-3xl font-bold">This page did not open</h1>
      <p className="mt-2 text-sm opacity-80">Your saved progress is safe. Try once more. If it happens again, reload the page.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={reset} className="rounded-full bg-orange-400 px-5 py-2.5 text-sm font-semibold text-slate-900 hover:bg-orange-300">Try again</button>
        <button type="button" onClick={() => window.location.reload()} className="rounded-full border border-slate-700 px-5 py-2.5 text-sm font-semibold hover:bg-slate-800">Reload the page</button>
        <Link href="/" className="rounded-full border border-slate-700 px-5 py-2.5 text-sm font-semibold hover:bg-slate-800">Back to Billu Class</Link>
      </div>
    </main>
  );
}
