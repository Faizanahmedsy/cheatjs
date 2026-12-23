import type { Metadata } from "next";
import Link from "next/link";
import COUNTS from "@/data/interview-quiz/counts.json";
import { TOPICS } from "@/data/interview-quiz/types";
import { CatHeader } from "@/components/ui/CatArt";
import { TopicCard } from "@/components/ui/TopicCard";
import { pageMeta } from "@/lib/seo";

const total = TOPICS.reduce((n, t) => n + COUNTS[t.id], 0);

export const metadata: Metadata = pageMeta({
  title: "Interview questions and answers for software engineers",
  description: `${total} interview questions with answers in plain words: JavaScript, TypeScript, React, Next.js, backend, databases, system design, DSA, AWS, operating systems, networks, OOP and AI. Free, no sign up.`,
  path: "/interview-questions",
  keywords: ["interview questions", "React interview questions", "JavaScript interview questions", "system design interview questions", "operating system interview questions"],
});

export default function InterviewQuestionsPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <CatHeader cat="quiz">
        <h1 className="text-3xl font-bold">Interview questions and answers</h1>
        <p className="mt-2 text-sm opacity-80">{total} questions, each with a short answer, a simple picture and a line to say in the interview.</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href="/interview-quiz" className="rounded-full bg-orange-400 px-5 py-2.5 text-sm font-semibold text-slate-900 hover:bg-orange-300">Practise as a quiz</Link>
          <Link href="/dsa-questions" className="rounded-full border border-slate-600 bg-slate-800 px-5 py-2.5 text-sm font-semibold text-slate-100 hover:border-orange-400">DSA questions with code</Link>
        </div>
      </CatHeader>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {TOPICS.map((t) => (
          <TopicCard key={t.id} href={`/interview-questions/${t.id}`} title={t.label.replace(/ \(.*\)/, "")} eyebrow={`${COUNTS[t.id]} questions`} />
        ))}
      </div>
    </main>
  );
}
