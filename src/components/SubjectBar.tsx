"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Icon3D, STEP_COLOR, STEP_ICON } from "@/components/ui/Icon3D";
import { STEP_LABEL, STEP_ORDER, findSubject } from "@/lib/subjects";

/**
 * Under the navbar on every subject page. The same four steps everywhere
 * (See, Learn, Practice, Revise); only the steps a subject has are shown.
 * When a step has more than one page (Visual Lab / Notes) they sit next to it.
 */
export function SubjectBar() {
  const pathname = usePathname();
  const [track, setTrack] = useState<string | null>(null);
  useEffect(() => setTrack(new URLSearchParams(window.location.search).get("track")), [pathname]);
  const current = findSubject(pathname, track);
  if (!current) return null;
  const { subject, tab } = current;
  // Visuals and Quiz cover every subject, so there are no steps to move between.
  if (subject.id === "explainers" || subject.id === "quiz") return null;

  const steps = STEP_ORDER;
  const siblings = subject.tabs.filter((t) => t.kind === tab.kind);

  return (
    <div data-chrome className="border-b border-slate-800 px-3 sm:px-4 lg:px-6 2xl:px-16">
      <div className="container mx-auto flex h-12 items-center gap-2 overflow-x-auto sm:gap-3">
        {(
          <nav aria-label={`${subject.label} steps`} className="flex shrink-0 items-center gap-1">
            {steps.map((k, i) => {
              const first = subject.tabs.find((t) => t.kind === k);
              const active = k === tab.kind;
              const num = (
                <span className={cn("hidden h-4 w-4 place-items-center sm:grid rounded-full text-[10px]", active ? STEP_COLOR[k].dot : "bg-slate-800 text-slate-400")}>{i + 1}</span>
              );
              if (!first)
                return (
                  <span key={k} title={`${STEP_LABEL[k]} is coming for ${subject.label}`} className="flex cursor-default items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[13px] text-slate-600 sm:px-3">
                    {num}
                    {STEP_LABEL[k]}
                  </span>
                );
              return (
                <Link
                  key={k}
                  href={first.href}
                  aria-current={active ? "step" : undefined}
                  className={cn(
                    "flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[13px] transition-colors sm:px-3",
                    active ? cn("font-semibold", STEP_COLOR[k].soft) : cn("hover:text-slate-100", STEP_COLOR[k].text, "opacity-80 hover:opacity-100"),
                  )}
                >
                  <Icon3D name={STEP_ICON[k]} size={20} />
                  {num}
                  {STEP_LABEL[k]}
                </Link>
              );
            })}
          </nav>
        )}
        {siblings.length > 1 && (
          <>
            {<span aria-hidden="true" className="h-5 w-px shrink-0 bg-slate-800" />}
            <nav aria-label={`${STEP_LABEL[tab.kind]} pages`} className="flex shrink-0 gap-1">
              {siblings.map((t) => {
                const active = t.href === tab.href;
                return (
                  <Link
                    key={t.href}
                    href={t.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "shrink-0 rounded-full px-2.5 py-1.5 text-[13px] transition-colors sm:px-3",
                      active ? "bg-slate-800 font-medium text-slate-50" : "text-slate-400 hover:text-slate-100",
                    )}
                  >
                    {t.label}
                  </Link>
                );
              })}
            </nav>
          </>
        )}
      </div>
    </div>
  );
}
