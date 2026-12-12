import { LessonFrame } from "@/components/LabFrame";
import { LESSONS } from "@/lib/deep-dive/lessons";

export default function DeepDiveLayout({ children }: { children: React.ReactNode }) {
  return (
    <LessonFrame lessons={LESSONS.map(({ slug, title, group }) => ({ slug, title, group }))} base="/deep-dive" home="Deep Dive">
      {children}
    </LessonFrame>
  );
}
