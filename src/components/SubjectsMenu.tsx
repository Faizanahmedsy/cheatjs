"use client";

import { Fragment } from "react";
import Link from "next/link";
import { PlayIcon } from "hugeicons-react";
import { Icon3D, STEP_COLOR, SUBJECT_ICON } from "@/components/ui/Icon3D";
import { STEP_LABEL, STEP_ORDER, SUBJECTS, type TabKind } from "@/lib/subjects";
import { cn } from "@/lib/utils";

const SUBJECT_ROWS = SUBJECTS.filter((s) => s.id !== "explainers" && s.id !== "quiz");
const STEP_HINT: Record<TabKind, string> = { see: "Start here", learn: "Go deeper", practice: "Test yourself", revise: "Before the interview" };

/** The Subjects menu: one row per subject, the four steps as columns from left to right. The first click of each row is the bright one. */
export function SubjectsMenu({ here, onPick }: { here?: string; onPick: () => void }) {
  return (
    <div className="grid grid-cols-[158px_142px_1fr_1.15fr_1.1fr] items-stretch lg:grid-cols-[1.15fr_.9fr_1.25fr_1.25fr_1fr]">
      <span />
      {STEP_ORDER.map((step, i) => (
        <div key={step} className={cn("flex items-center gap-2 px-2 pb-3 pt-4 lg:gap-3 lg:px-3", step === "see" && "rounded-t-2xl bg-orange-400/10")}>
          <span aria-hidden="true" className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold", step === "see" ? "bg-orange-400 text-slate-900" : STEP_COLOR[step].soft)}>{i + 1}</span>
          <span className="leading-tight">
            <span className="block text-base font-semibold text-slate-50">{STEP_LABEL[step]}</span>
            <span className={cn("block text-[13px]", step === "see" ? "font-medium text-orange-200" : "hidden text-slate-400 lg:block")}>{STEP_HINT[step]}</span>
          </span>
        </div>
      ))}

      {SUBJECT_ROWS.map((subject, row) => (
        <Fragment key={subject.id}>
          <Link href={subject.tabs[0].href} onClick={onPick} className="group flex min-h-[68px] items-center gap-2 border-t border-slate-800 py-2 pr-2 text-[15px] font-semibold text-slate-50 hover:text-orange-300 lg:gap-3 lg:text-[17px]">
            <Icon3D name={SUBJECT_ICON[subject.id]} size={40} className="h-8 w-8 transition-transform group-hover:scale-110 lg:h-10 lg:w-10" />
            {subject.label}
          </Link>
          {STEP_ORDER.map((step) => (
            <div key={step} className={cn("flex flex-wrap content-center items-center gap-1 border-t border-slate-800 px-1 py-2 lg:px-2", step === "see" && "bg-orange-400/10", step === "see" && row === SUBJECT_ROWS.length - 1 && "rounded-b-2xl")}>
              {subject.tabs.filter((t) => t.kind === step).map((tab) => {
                const first = tab === subject.tabs[0];
                return (
                  <Link
                    key={tab.href}
                    href={tab.href}
                    onClick={onPick}
                    aria-current={here === tab.href ? "page" : undefined}
                    aria-label={`${subject.label}: ${tab.label}`}
                    className={cn(
                      "flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-full px-2.5 text-[15px] font-medium lg:px-3",
                      first ? "bg-orange-400 pr-4 font-semibold text-slate-900 hover:bg-orange-300" : "text-slate-200 hover:bg-slate-800 hover:text-slate-50",
                      here === tab.href && !first && "bg-slate-800 text-slate-50",
                    )}
                  >
                    {first && step === "see" && <PlayIcon size={16} aria-hidden="true" />}
                    {tab.label}
                  </Link>
                );
              })}
            </div>
          ))}
        </Fragment>
      ))}
    </div>
  );
}
