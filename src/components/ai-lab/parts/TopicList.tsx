"use client";

import { useMemo } from "react";
import { LabSidebar, type SideGroup } from "@/components/LabSidebar";
import { SCENARIOS } from "../scenarios";
import type { Scenario } from "../engine/types";

type Props = {
  activeId: string;
  scenario: Scenario | null;
  stepIndex: number;
  onTopic: (id: string) => void;
  onStep: (i: number) => void;
  className?: string;
};

const GROUP_LABEL: Record<string, string> = { start: "Start here · new to AI", core: "Core path · go deeper" };

/** Left rail: the shared Visual Lab sidebar, with the open topic unfolded into its steps. */
export function TopicList({ activeId, scenario, stepIndex, onTopic, onStep, className }: Props) {
  const groups = useMemo<SideGroup[]>(() => {
    const out: SideGroup[] = [];
    for (const s of SCENARIOS) {
      const gid = s.group ?? "core";
      let g = out.find((x) => x.id === gid);
      if (!g) out.push((g = { id: gid, label: GROUP_LABEL[gid] ?? "Topics", items: [] }));
      g.items.push({
        id: s.id,
        num: String(s.num).padStart(2, "0"),
        short: s.short,
        title: s.title,
        steps: s.id === activeId ? scenario?.steps.map((st) => ({ id: st.id, title: st.title })) : undefined,
      });
    }
    return out;
  }, [activeId, scenario]);

  return (
    <LabSidebar
      className={className}
      mobile="strip"
      groups={groups}
      activeId={activeId}
      stepIndex={stepIndex}
      loadingSteps={!scenario}
      onPick={onTopic}
      onStep={onStep}
      footer={
        <div className="mx-4 mt-4 hidden space-y-1 rounded-2xl border border-lab-border p-3 text-[10.5px] text-lab-muted lg:block">
          <p className="mb-1 uppercase tracking-[0.14em]">Keys</p>
          <p><kbd className="text-lab-text">Space</kbd> play / pause</p>
          <p><kbd className="text-lab-text">→ ←</kbd> step / back</p>
          <p><kbd className="text-lab-text">R</kbd> reset · <kbd className="text-lab-text">Ctrl K</kbd> search</p>
        </div>
      }
    />
  );
}
