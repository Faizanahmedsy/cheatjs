import type { Metadata } from "next";
import { QuizApp } from "@/components/interview-quiz/QuizApp";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Interview Quiz",
  description: "Free unlimited practice MCQs for JavaScript, TypeScript, React, Next.js, backend, databases, system design and web fundamentals. Plain-words explanations and a line to say in the interview.",
  path: "/interview-quiz",
  keywords: ["interview quiz", "frontend interview questions", "React interview questions", "Next.js interview questions", "JavaScript interview questions"],
});

export default function InterviewQuizPage() {
  return <QuizApp />;
}
