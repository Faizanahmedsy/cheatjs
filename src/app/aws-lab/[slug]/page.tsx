import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AwsLesson } from "@/components/deep-dive/AwsDive";
import { AWS_LESSONS } from "@/lib/deep-dive/aws";
import { JsonLd, lessonLd, pageMeta } from "@/lib/seo";

export function generateStaticParams() {
  return AWS_LESSONS.map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const l = AWS_LESSONS.find((x) => x.slug === slug);
  return l ? pageMeta({ title: `${l.title}: AWS In-Depth Visuals`, description: l.problem, path: `/aws-lab/${l.slug}`, keywords: [l.title, "AWS", "SAA-C03"] }) : {};
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const l = AWS_LESSONS.find((x) => x.slug === slug);
  if (!l) notFound();
  return (
    <>
      <JsonLd data={lessonLd({ name: l.title, description: l.problem, path: `/aws-lab/${slug}`, section: "AWS In-Depth Visuals", sectionPath: "/aws-lab" })} />
      <AwsLesson slug={slug} />
    </>
  );
}
