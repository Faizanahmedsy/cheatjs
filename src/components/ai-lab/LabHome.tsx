"use client";

import type { ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { SCENARIOS } from "./scenarios";
import { VisualLab } from "./VisualLab";

/** ?topic=... opens that topic. Without one, the page to choose a topic (like the DSA and AWS In-Depth Visuals). */
export function LabHome({ index }: { index: ReactNode }) {
  const topic = useSearchParams().get("topic");
  return SCENARIOS.some((s) => s.id === topic) ? <VisualLab /> : <>{index}</>;
}
