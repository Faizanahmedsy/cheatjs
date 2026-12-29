import type { Metadata } from "next";
import { ExamPaper } from "@/components/exam-paper/ExamPaper";
import { saaC03 } from "@/data/exam-papers/saa-c03";
import { JsonLd, lessonLd, pageMeta } from "@/lib/seo";

/** The numbers in the page texts come from the papers themselves, so a new paper updates them. */
export async function generateMetadata(): Promise<Metadata> {
  const { groups, levels, course } = await saaC03();
  const total = levels.reduce((n, l) => n + l.count, 0) + (course?.sections.reduce((n, s) => n + s.count, 0) ?? 0);
  const full = levels.filter((l) => l.full);
  const names = new Intl.ListFormat("en-GB").format([...groups, ...(course ? [course.group] : [])].map((g) => g.label));
  return pageMeta({
    title: "AWS SAA-C03 Practice Papers and Mock Exams",
    description: `${total} free AWS Solutions Architect Associate (SAA-C03) practice questions: ${names}, with ${full.length} full ${full[0].count}-question papers. Every answer explains the right option and each wrong one. No sign up.`,
    path: "/aws-saa-practice",
    keywords: ["AWS SAA-C03 practice questions", "AWS Solutions Architect Associate practice exam", "SAA-C03 mock test", "SAA-C03 mock exam 65 questions", "AWS practice papers"],
  });
}

export default async function AwsSaaPracticePage() {
  return (
    <>
      <JsonLd data={lessonLd({ name: "AWS SAA-C03 Practice Papers and Mock Exams", description: "Free AWS Solutions Architect Associate practice papers. Every answer explains the right option and each wrong one.", path: "/aws-saa-practice", section: "AWS", sectionPath: "/explainers/aws" })} />
      <ExamPaper paper={await saaC03()} />
    </>
  );
}
