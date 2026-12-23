import type { Metadata } from "next";
import { AppInstall } from "@/components/AppInstall";
import { BASE_PATH } from "@/lib/base-path";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Android app",
  description: "Install Billu Class on your Android phone. The same free lessons, visuals and quizzes as the website, opened from your home screen.",
  path: "/app",
  keywords: ["Billu Class app", "Billu Class APK", "Android learning app"],
});

const STEPS = ["Tap the button and open the file when it is downloaded.", "If Android asks, allow your browser to install apps.", "Tap Install, then open Billu Class from your home screen."];

export default function AppPage() {
  return (
    <main className="mx-auto max-w-xl px-4 pb-16 pt-10 text-slate-50 md:pt-16">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${BASE_PATH}/app-icon.webp`} width={104} height={104} alt="" className="h-[104px] w-[104px]" />
      <h1 className="mt-5 text-4xl font-semibold tracking-tight">Billu Class for Android</h1>
      <AppInstall />
      <ol className="mt-10 space-y-5">
        {STEPS.map((s, i) => (
          <li key={s} className="flex items-start gap-4 text-lg text-slate-200">
            <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-orange-400 text-base font-bold text-slate-900">{i + 1}</span>
            <span className="pt-1">{s}</span>
          </li>
        ))}
      </ol>
      <p className="mt-10 text-slate-400">The app always shows the newest lessons, so it needs internet. Progress in the app is separate from progress in your browser.</p>
    </main>
  );
}
