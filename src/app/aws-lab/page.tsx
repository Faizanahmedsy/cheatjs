import type { Metadata } from "next";
import { LessonIndex } from "@/components/deep-dive/LessonIndex";
import { AwsLegacyRedirect } from "@/components/deep-dive/AwsDive";
import { AWS_LESSONS } from "@/lib/deep-dive/aws";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({ title: "AWS In-Depth Visuals: 49 services, step by step", description: "Watch AWS services work as live 3D diagrams: grow one app from a single server to multi-region, then break parts and see what survives. Covers EC2, S3, VPC, IAM, RDS, Lambda, ELB, CloudFront, KMS and 40 more for SAA-C03.", path: "/aws-lab", keywords: ["AWS lab", "AWS deep dive", "AWS services explained", "SAA-C03", "AWS architecture diagram", "high availability"] });

export default function AwsLabPage() {
  return (
    <>
      <AwsLegacyRedirect />
      <LessonIndex topics={AWS_LESSONS.map((l) => ({ ...l, href: `/aws-lab/${l.slug}`, steps: l.steps.length }))} title="AWS In-Depth Visuals" cat="aws" intro="49 services as live diagrams. Every topic ends by breaking something on purpose, so you see what survives." />
    </>
  );
}
