import Link from "next/link";
import { ArrowDown01Icon, ArrowRight01Icon, YoutubeIcon } from "hugeicons-react";
import { BILLU, SITE_NAME, STEP_LABEL, SUBJECTS } from "@/lib/subjects";
import { VISUAL_GROUPS, seriesOf } from "@/lib/visual-explainers";
import { BASE_PATH } from "@/lib/base-path";
import { Icon3D, STEP_COLOR, STEP_ICON, SUBJECT_ICON } from "@/components/ui/Icon3D";
import { ContinueCard, DueToday, SeriesProgress } from "@/components/progress/SeriesProgress";
import type { Metadata } from "next";
import { HOME_FAQ } from "@/lib/faq";
import { JsonLd, absolute, pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: SITE_NAME,
  description:
    "Free visual lessons from Ustad Billu: DSA, system design, JavaScript, React, operating systems, computer networks, DBMS, AWS and AI, explained with moving pictures, 174 DSA questions that run line by line, quizzes and flashcards.",
  path: "/",
  keywords: ["DSA visualizer", "learn DSA in Hindi", "AWS SAA-C03", "AI and ML explained", "Gen AI explained", "JavaScript cheatsheet"],
});

const FAQ_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: HOME_FAQ.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
};

const COURSES_LD = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Billu Class subjects",
  itemListElement: SUBJECTS.map((subject, index) => ({
    "@type": "ListItem",
    position: index + 1,
    item: {
      "@type": "Course",
      name: `${subject.label} · ${SITE_NAME}`,
      description: subject.blurb,
      url: absolute(subject.tabs[0].href),
      isAccessibleForFree: true,
      inLanguage: "en-IN",
      provider: { "@type": "Organization", name: "Ustad Billu", sameAs: BILLU.youtube },
      hasCourseInstance: { "@type": "CourseInstance", courseMode: "online", courseWorkload: "PT1H" },
      offers: { "@type": "Offer", price: 0, priceCurrency: "INR", category: "Free" },
    },
  })),
};


export default function Home() {
  return (
    <main className="mx-auto max-w-4xl px-4 pb-12 pt-14 text-slate-50 md:px-8 md:pt-16 xl:max-w-5xl 2xl:max-w-6xl">
      <JsonLd data={[FAQ_LD, COURSES_LD]} />
      <section>
        <h1 className="text-4xl font-semibold tracking-tight text-slate-50 md:text-5xl">{SITE_NAME}</h1>
        <p className="mt-3 max-w-xl text-lg text-slate-400">
          Free lessons by <span className="text-cyan-400">Ustad Billu</span>. See the big picture first, then learn it, practise it and revise it.
        </p>
        <ul className="mt-6 flex flex-wrap gap-2 text-base font-semibold md:text-xl" aria-label="What you get">
          {["No sign up needed", "No credit card", "Fully free", "No third-party ads"].map((t) => (
            <li key={t} className="rounded-xl border border-emerald-400/40 bg-emerald-400/10 px-4 py-2 text-emerald-300">{t}</li>
          ))}
        </ul>
        <div className="mt-3 flex flex-wrap items-center gap-x-3">
          <ContinueCard />
          <DueToday />
          <Link href="/app" data-install className="mt-3 inline-flex h-12 items-center gap-2.5 rounded-full border border-orange-400/40 bg-orange-400/10 pl-1 pr-5 font-semibold text-orange-200 hover:bg-orange-400/20">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${BASE_PATH}/app-icon.webp`} width={38} height={38} alt="" className="h-[38px] w-[38px] rounded-full" /> Get the Android app
          </Link>
        </div>
      </section>

      <section aria-labelledby="start-here" className="mt-10">
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="start-here" className="text-sm font-medium uppercase tracking-wide text-orange-300">Start here: Visuals</h2>
          <Link href="/explainers" className="text-sm text-slate-400 hover:text-slate-100">All visuals</Link>
        </div>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {VISUAL_GROUPS.map((g) => {
            const series = seriesOf(g.slug).filter((x) => !x.bonus);
            const only = series.length === 1 ? series[0] : null;
            return (
              <li key={g.slug} className={`flex flex-col justify-between gap-5 rounded-3xl border border-orange-400/30 bg-orange-400/10 p-6 ${g.wide ? "sm:col-span-2" : ""}`}>
                <div>
                  <h3 className="text-xl font-semibold text-slate-50">{g.name}</h3>
                  <p className="mt-1 text-sm text-slate-300">{g.intro}</p>
                  {only && <SeriesProgress series={only.key} total={only.chapters.length} className="mt-2 block" />}
                </div>
                {only ? (
                  <div className="flex flex-wrap items-center gap-3">
                    <a href={`${BASE_PATH}/visual/${only.chapters[0].href}`} className="rounded-full bg-orange-400 px-5 py-2 text-sm font-semibold text-slate-900 hover:bg-orange-300">
                      Start chapter 1
                    </a>
                    <Link href={`/explainers/${only.page}`} className="rounded-full border border-slate-600 bg-slate-800 px-5 py-2 text-sm font-semibold text-slate-100 hover:border-orange-400">All {only.chapters.length} chapters</Link>
                  </div>
                ) : (
                  <ul className={`grid gap-2 ${g.wide ? "sm:grid-cols-2" : ""}`}>
                    {series.map((x) => (
                      <li key={x.key}>
                        <Link href={`/explainers/${x.page}`} className="flex min-h-[44px] items-center justify-between gap-3 rounded-2xl border border-slate-600 bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-100 hover:border-orange-400">
                          {x.name}
                          <span className="flex shrink-0 items-center gap-1.5 font-normal text-slate-300">{x.chapters.length} chapters <ArrowRight01Icon size={16} aria-hidden="true" /></span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
        <p className="mt-3 text-sm text-slate-500">
          Every topic below follows the same path: <span className={`font-semibold ${STEP_COLOR.see.text}`}>{STEP_LABEL.see}</span> the big picture, <span className={`font-semibold ${STEP_COLOR.learn.text}`}>{STEP_LABEL.learn}</span> it in detail (visual or text), <span className={`font-semibold ${STEP_COLOR.practice.text}`}>{STEP_LABEL.practice}</span>, then <span className={`font-semibold ${STEP_COLOR.revise.text}`}>{STEP_LABEL.revise}</span>.
        </p>
      </section>

      <section aria-labelledby="topics" className="mt-12">
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="topics" className="text-sm font-medium uppercase tracking-wide text-slate-400">Pick a topic</h2>
          <a href={BILLU.youtube} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-slate-100">
            <YoutubeIcon size={16} className="text-[#ff3b30]" /> Watch on YouTube
          </a>
        </div>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {SUBJECTS.filter((subject) => subject.id !== "explainers").map((subject) => (
            <li key={subject.id} className="flex flex-col justify-between gap-5 rounded-3xl border border-slate-700/70 bg-slate-900/60 p-6 transition hover:border-orange-400/50">
              <Link href={subject.tabs.find((t) => t.kind === "learn")?.href ?? subject.tabs[0].href} className="group flex items-start justify-between gap-4">
                <span>
                  <h3 className="text-xl font-semibold text-slate-50 group-hover:text-orange-300">{subject.label}</h3>
                  <p className="mt-1 text-sm text-slate-300">{subject.blurb}</p>
                </span>
                <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl border border-slate-700/70 bg-slate-800/60">
                  <Icon3D name={SUBJECT_ICON[subject.id]} size={48} className="transition-transform group-hover:scale-110" />
                </span>
              </Link>
              <div className="flex flex-wrap gap-2 text-sm">
                {subject.tabs.map((tab) => (
                  <Link key={tab.href} href={tab.href} className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-medium transition hover:brightness-125 ${STEP_COLOR[tab.kind].soft}`}>
                    <Icon3D name={STEP_ICON[tab.kind]} size={18} />
                    <span className="text-[11px] font-semibold uppercase tracking-wide opacity-80">{STEP_LABEL[tab.kind]}</span>
                    <span className="text-slate-100">{tab.label}</span>
                  </Link>
                ))}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="faq-title" className="mt-14">
        <details className="group">
          <summary id="faq-title" className="flex cursor-pointer list-none items-center gap-2 text-sm text-slate-500 hover:text-slate-300 [&::-webkit-details-marker]:hidden">
            <ArrowDown01Icon size={16} className="-rotate-90 transition-transform duration-300 group-open:rotate-0" /> Questions people ask
          </summary>
          <div className="mt-4 divide-y divide-slate-800">
            {HOME_FAQ.map(({ q, a }) => (
              <div key={q} className="py-4">
                <p className="font-medium text-slate-200">{q}</p>
                <p className="mt-1 text-sm text-slate-400">{a}</p>
              </div>
            ))}
          </div>
        </details>
      </section>
    </main>
  );
}
