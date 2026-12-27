"use client";

import { useEffect, useMemo, useRef } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Scenario, Tone } from "../engine/types";
import { toneFill, toneVar } from "../engine/tones";

type Props = {
  scenario: Scenario | null;
  stepIndex: number;
  reduced: boolean;
  onClose: () => void;
  className?: string;
};

/** The step log: a numbered, colour-coded log that fills in as steps run. */
export function TracePanel({ scenario, stepIndex, reduced, onClose, className }: Props) {
  const rows = useMemo(() => {
    if (!scenario) return [];
    const out: { step: number; tone: Tone; cells: Record<string, string | number>; latest: boolean }[] = [];
    scenario.steps.slice(0, stepIndex + 1).forEach((s, si) => {
      (s.log ?? []).forEach((r) => out.push({ step: si, tone: r.tone ?? "blue", cells: r.cells, latest: si === stepIndex }));
    });
    return out;
  }, [scenario, stepIndex]);

  const body = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = body.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: reduced ? "auto" : "smooth" });
  }, [rows.length, reduced]);

  return (
    <div className={cn("flex h-auto flex-col border-t border-lab-border bg-lab-panel lg:h-[clamp(190px,30vh,260px)] lg:border-x", className)}>
      <div className="flex items-center justify-between gap-2 border-b border-lab-border px-3 py-1.5 font-body text-[13px] font-medium text-lab-text">
        {scenario?.logTitle ?? "Step log"}
        <button type="button" onClick={onClose} aria-label="Close the step log" className="grid h-8 w-8 place-items-center rounded-full text-lab-muted hover:bg-lab-raised hover:text-lab-text">
          <X className="h-4 w-4" />
        </button>
      </div>
      <div ref={body} className="max-h-64 min-h-[120px] flex-1 overflow-auto lg:max-h-none">
        {rows.length === 0 ? (
          <p className="p-4 text-[11px] text-lab-muted">Each step adds its rows here, so you can read the whole run back.</p>
        ) : (
          <table className="w-full min-w-[560px] border-collapse text-[11px]">
            <thead className="sticky top-0 bg-lab-panel">
              <tr className="text-left text-[10px] uppercase tracking-wider text-lab-muted">
                <th className="w-10 px-2 py-1.5 font-semibold">#</th>
                <th className="w-12 px-2 py-1.5 font-semibold">Step</th>
                {scenario!.logColumns.map((c) => (
                  <th key={c.key} className={cn("px-2 py-1.5 font-semibold", c.align === "right" && "text-right")} style={c.width ? { width: c.width } : undefined}>
                    {c.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr
                  key={i}
                  className="border-t border-lab-border"
                  style={{ background: r.latest ? toneFill(r.tone, 9) : undefined, boxShadow: `inset 3px 0 0 ${toneVar(r.tone)}` }}
                >
                  <td className="px-2 py-1 tabular-nums" style={{ color: toneVar(r.tone) }}>
                    {i + 1}
                  </td>
                  <td className="px-2 py-1 tabular-nums text-lab-muted">{String(r.step + 1).padStart(2, "0")}</td>
                  {scenario!.logColumns.map((c) => (
                    <td key={c.key} className={cn("px-2 py-1 tabular-nums", c.align === "right" && "text-right", r.latest ? "text-lab-text" : "text-lab-muted")}>
                      {r.cells[c.key] ?? ""}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
