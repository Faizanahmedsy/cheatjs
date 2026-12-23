"use client";

import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { ANDROID_APP } from "@/lib/android-app";

type Shell = { version(): string };

/** The download button. Inside the app it only offers a newer version. */
export function AppInstall() {
  const [mine, setMine] = useState<string | null>(null);
  useEffect(() => setMine((window as unknown as { BilluApp?: Shell }).BilluApp?.version() ?? null), []);

  if (mine === ANDROID_APP.version) return <p className="mt-6 text-lg text-emerald-300">You have the newest version, {mine}.</p>;
  return (
    <a href={ANDROID_APP.file} className="mt-7 inline-flex min-h-[56px] items-center gap-3 rounded-full bg-orange-400 px-7 text-lg font-semibold text-slate-900 hover:bg-orange-300">
      <Download className="h-5 w-5" aria-hidden="true" />
      {mine ? "Update the app" : "Download"}
      <span className="font-normal">{ANDROID_APP.size}</span>
    </a>
  );
}
