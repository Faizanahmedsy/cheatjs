import { LessonFrame } from "@/components/LabFrame";
import { AWS_LESSONS } from "@/lib/deep-dive/aws";

export default function AwsLabLayout({ children }: { children: React.ReactNode }) {
  return (
    <LessonFrame lessons={AWS_LESSONS.map(({ slug, title, group }) => ({ slug, title, group }))} base="/aws-lab" home="AWS Lab">
      {children}
    </LessonFrame>
  );
}
