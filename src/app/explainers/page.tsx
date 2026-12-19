import type { Metadata } from "next";
import Link from "next/link";
import { VISUAL_EXPLAINERS } from "@/lib/visual-explainers";
import { BASE_PATH } from "@/lib/base-path";

export const metadata: Metadata = {
  title: "Visual explainers",
  description: "Scroll-driven visual explainers for backend, system design and AI and ML. Simple first, then technical, then what to say in the interview.",
};

export default function ExplainersPage() {
  const series = Array.from(new Set(VISUAL_EXPLAINERS.map((v) => v.series)));
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-3xl font-bold">Visual explainers</h1>
      <p className="mt-2 text-sm opacity-80">
        Scroll to learn. Each card starts with a simple picture and analogy, then gives the technical version and a line to say in the interview.
      </p>
      {series.map((s) => (
        <section key={s} className="mt-8">
          <h2 className="mb-3 text-lg font-semibold">{s}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {VISUAL_EXPLAINERS.filter((v) => v.series === s).map((v) => (
              <a
                key={v.slug}
                href={`${BASE_PATH}/visual/${v.slug}`}
                className="block rounded-2xl border border-white/15 bg-white/5 p-5 transition hover:border-white/40 hover:bg-white/10"
              >
                <div className="text-xs opacity-70">{v.chapter}{v.minutes ? ` · about ${v.minutes} min` : ""}</div>
                <div className="mt-1 text-xl font-semibold">{v.title}</div>
                <p className="mt-2 text-sm opacity-80">{v.blurb}</p>
                <span className="mt-3 inline-block text-sm font-semibold">Open →</span>
              </a>
            ))}
          </div>
        </section>
      ))}
      <p className="mt-10 text-sm opacity-70">
        <Link href="/">Back to Billu Class</Link>
      </p>
    </main>
  );
}
