import type { Metadata } from "next";
import { Suspense } from "react";
import { LabHome } from "@/components/ai-lab/LabHome";
import { SCENARIOS } from "@/components/ai-lab/scenarios";
import { LessonIndex, type IndexTopic } from "@/components/deep-dive/LessonIndex";

import { pageMeta } from "@/lib/seo";
export const metadata: Metadata = pageMeta({ title: "AI & ML In-Depth Visuals: 29 topics, step by step", description: "29 animated step-by-step topics, from what is AI for complete beginners to AI/ML engineer interviews: data, how machines learn, neural networks, classic ML, metrics, neural networks, training, CNNs and transformers, how LLMs are built, prompting, RAG, fine-tuning, agents and MCP, evals, MLOps and ML system design, with interview questions and quizzes.", path: "/ai-engineering/visual-lab", keywords: ["learn AI from scratch", "AI for beginners", "what is machine learning", "AI ML interview preparation", "how LLMs work", "RAG explained", "fine-tuning LoRA", "MCP agents", "ML system design", "MLOps"] });

const GROUP: Record<string, string> = { start: "Start here", core: "Go deeper" };

export default async function AiDeepDivePage() {
  const topics: IndexTopic[] = await Promise.all(
    SCENARIOS.map(async (s) => ({
      href: `/ai-engineering/visual-lab?topic=${s.id}`,
      title: s.title,
      blurb: s.tagline,
      group: GROUP[s.group ?? "core"],
      steps: (await s.load()).default.steps.length,
    })),
  );
  const index = <LessonIndex topics={topics} title="AI & ML In-Depth Visuals" cat="ai-ml" intro="29 topics, from what AI is to LLMs, RAG and agents. One idea per step." />;
  // The page is static, so the topic in the address is only known in the browser. Until then the list keeps its place, unseen.
  return (
    <Suspense fallback={<div className="invisible">{index}</div>}>
      <LabHome index={index} />
    </Suspense>
  );
}
