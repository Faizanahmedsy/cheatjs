import { StepScene } from "./StepScene";
import { SCENES } from "./scenes";

/** Places a lesson picture by name; an unknown name draws nothing. */
export function LessonVisual({ name }: { name: string }) {
  const scene = SCENES[name];
  if (!scene) return null;
  return <StepScene scene={scene} />;
}
