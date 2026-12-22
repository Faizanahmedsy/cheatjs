import type { Metadata } from "next";
import { QuizHub } from "@/components/interview-quiz/QuizHub";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Interview Quiz and Mock Interview",
  description: "Free unlimited practice MCQs for JavaScript, TypeScript, React, Next.js, backend, databases, system design, AWS, DSA and AI, plus a timed mock interview. Plain-words explanations and a line to say in the interview.",
  path: "/interview-quiz",
  keywords: ["interview quiz", "frontend interview questions", "React interview questions", "Next.js interview questions", "JavaScript interview questions", "mock interview", "system design interview questions", "AI ML interview questions"],
});

export default function InterviewQuizPage() {
  return <QuizHub />;
}
