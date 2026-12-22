import type { Metadata } from "next";
import { ExamPaper } from "@/components/exam-paper/ExamPaper";
import { SAA_C03 } from "@/data/exam-papers/saa-c03";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "AWS SAA-C03 Practice Papers and Mock Exams",
  description: "Free AWS Solutions Architect Associate (SAA-C03) practice questions: Easy and Medium sets plus three full 65-question mock exams at real exam level. Every answer explains the right option and each wrong one. No sign up.",
  path: "/aws-saa-practice",
  keywords: ["AWS SAA-C03 practice questions", "AWS Solutions Architect Associate practice exam", "SAA-C03 mock test", "AWS practice paper"],
});

export default function AwsSaaPracticePage() {
  return <ExamPaper paper={SAA_C03} />;
}
