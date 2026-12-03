"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CodeBlock } from "@/components/ui/code-block";
import { allDSATopics, dsaGroups } from "@/lib/dsa";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import BacktrackingVisualization from "@/components/BacktrackingVisualization";
import PermutationsVisualization from "@/components/PermutationsVisualization";
import { PreDsaChecklist } from "@/components/PreDsaChecklist";

export default function DSAPageContent() {
  const searchParams = useSearchParams();
  const topic = searchParams.get("topic") || "pre-dsa-overview";

  const currentTopic = allDSATopics.find((t) => t.id === topic);
  const order = dsaGroups.flatMap((g) => g.topics);
  const nextTopic = order[order.findIndex((t) => t.id === topic) + 1];

  if (!currentTopic) {
    return (
      <div className="bg-slate-900 text-slate-50 font-sans p-4 sm:p-8">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="font-headline text-3xl md:text-4xl lg:text-5xl font-bold text-slate-100">
            Topic not found
          </h1>
          <p className="mt-4 text-base md:text-lg text-slate-400">
            Please select a topic from the sidebar.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-900 text-slate-50 font-sans p-4 sm:p-8 pb-20 lg:pb-8">
      <div data-listen-root className="max-w-4xl mx-auto">
        <div className="text-center mb-8 md:mb-12">
          <h1 className="font-headline text-3xl md:text-4xl lg:text-5xl font-bold text-slate-100">
            {currentTopic.content.title}
          </h1>
          <p className="mt-4 text-base md:text-lg text-slate-400 max-w-2xl mx-auto px-4">
            {currentTopic.content.description}
          </p>
        </div>

        {/* Mastery checklist on the Pre-DSA overview */}
        {topic === "pre-dsa-overview" && (
          <div className="mb-8 md:mb-12">
            <PreDsaChecklist />
          </div>
        )}

        {/* Show interactive visualization for backtracking topic */}
        {topic === "backtracking" && (
          <div className="mb-8 md:mb-12">
            <BacktrackingVisualization />
          </div>
        )}

        {currentTopic.content.steps.length > 0 ? (
          <div className="space-y-6 md:space-y-8">
            {currentTopic.content.steps.map((step, index) => (
              <Card
                key={index}
                className="bg-slate-800/50 border border-slate-700/50"
              >
                <CardHeader>
                  <CardTitle className="text-xl md:text-2xl font-headline text-cyan-300">
                    {step.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm md:text-base text-slate-400">
                    {step.explanation}
                  </p>
                  <CodeBlock code={step.code} language={step.language} />

                  {/* Show PermutationsVisualization after the permutations example */}
                  {topic === "backtracking" &&
                    step.title === "Permutations - Complete Example" && (
                      <div className="mt-8">
                        <PermutationsVisualization />
                      </div>
                    )}
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center text-slate-400 py-12">
            <p className="text-base md:text-lg">
              Content for this topic is coming soon!
            </p>
          </div>
        )}

        {nextTopic && (
          <Link
            data-listen-next
            href={nextTopic.href}
            className="mt-10 flex items-center justify-between gap-3 rounded-xl border border-cyan-400/40 bg-cyan-400/5 p-4 hover:border-cyan-300 hover:bg-cyan-400/10"
          >
            <span>
              <span className="block text-xs font-medium uppercase tracking-wider text-cyan-300">Next topic</span>
              <span className="block font-semibold text-slate-50">{nextTopic.label}</span>
            </span>
            <ArrowRight className="h-5 w-5 text-cyan-300" />
          </Link>
        )}
      </div>
    </div>
  );
}