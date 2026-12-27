import type { Metadata } from "next";
import { LessonIndex } from "@/components/deep-dive/LessonIndex";
import { LESSONS } from "@/lib/deep-dive/lessons";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "DSA In-Depth Visuals: every topic, animated",
  description: "78 animated topics: arrays, sorting, linked lists, stacks, hashing, trees, heaps, tries, backtracking, dynamic programming and graph algorithms, step by step in plain words.",
  path: "/deep-dive",
  keywords: ["Dijkstra visualizer", "DSA visualizer", "graph algorithms", "dynamic programming visualized", "LRU cache"],
});

export default function DeepDiveIndex() {
  return <LessonIndex topics={LESSONS.map((l) => ({ ...l, href: `/deep-dive/${l.slug}`, steps: l.steps.length }))} title="DSA In-Depth Visuals" cat="books" intro="78 topics, from arrays to the hardest graph questions. One idea per step." />;
}
