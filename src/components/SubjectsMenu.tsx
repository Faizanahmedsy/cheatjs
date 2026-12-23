"use client";

import { Fragment } from "react";
import Link from "next/link";
import { ArrowRight01Icon, Cancel01Icon, PlayIcon } from "hugeicons-react";
import { Icon3D, STEP_COLOR, SUBJECT_ICON } from "@/components/ui/Icon3D";
import { STEP_LABEL, STEP_ORDER, SUBJECTS } from "@/lib/subjects";
import { cn } from "@/lib/utils";

const SUBJECT_ROWS = SUBJECTS.filter((s) => s.id !== "explainers" && s.id !== "quiz");

/** The Subjects menu fills the screen: one row per subject, the four steps as columns. Everything to click is a real button, and the first click of each row is orange. */
export function SubjectsMenu({ here, onPick }: { here?: string; onPick: () => void }) {
  return (
    <div className="grid min-h-full grid-cols-[164px_repeat(4,minmax(0,1fr))] grid-rows-[auto_repeat(6,minmax(80px,1fr))] lg:grid-cols-[1.15fr_.85fr_1.4fr_1.5fr_1fr]">
      <div className="flex items-center py-3">
        <button type="button" onClick={onPick} className="flex min-h-[44px] items-center gap-2 rounded-full border border-slate-600 bg-slate-800 px-4 text-[15px] font-semibold text-slate-100 hover:border-slate-400 hover:bg-slate-700">
          <Cancel01Icon size={18} aria-hidden="true" /> Close
        </button>
      </div>
      {STEP_ORDER.map((step, i) => (
        <div key={step} className={cn("flex items-center gap-2 px-2 py-3 lg:gap-3 2xl:px-4", step === "see" && "rounded-t-2xl bg-orange-400/10")}>
          <span aria-hidden="true" className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-full text-base font-bold", step === "see" ? "bg-orange-400 text-slate-900" : STEP_COLOR[step].soft)}>{i + 1}</span>
          <span className="leading-tight">
            <span className="block text-base font-semibold text-slate-50 lg:text-xl">{STEP_LABEL[step]}</span>
            {step === "see" && <span className="block text-sm font-medium text-orange-200">Start here</span>}
          </span>
        </div>
      ))}

      {SUBJECT_ROWS.map((subject, row) => (
        <Fragment key={subject.id}>
          <div className="flex items-center gap-2 border-t border-slate-800 py-2 pr-2 text-[15px] font-semibold leading-tight text-slate-50 lg:text-[17px] 2xl:gap-4 2xl:text-xl">
            <Icon3D name={SUBJECT_ICON[subject.id]} size={56} className="h-9 w-9 lg:h-10 lg:w-10 2xl:h-14 2xl:w-14" />
            {subject.label}
          </div>
          {STEP_ORDER.map((step) => (
            <div key={step} className={cn("flex flex-wrap content-center items-center gap-2 border-t border-slate-800 px-2 py-2 2xl:gap-3 2xl:px-4", step === "see" && "bg-orange-400/10", step === "see" && row === SUBJECT_ROWS.length - 1 && "rounded-b-2xl")}>
              {subject.tabs.filter((t) => t.kind === step).map((tab) => {
                const first = tab === subject.tabs[0];
                const open = here === tab.href;
                return (
                  <Link
                    key={tab.href}
                    href={tab.href}
                    onClick={onPick}
                    aria-current={open ? "page" : undefined}
                    aria-label={`${subject.label}: ${tab.label}`}
                    className={cn(
                      "group flex min-h-[44px] flex-1 items-center justify-between gap-2 whitespace-nowrap rounded-2xl border px-3 text-sm font-semibold transition-colors lg:min-h-[48px] lg:text-[15px] 2xl:min-h-[56px] 2xl:px-4 2xl:text-[17px]",
                      first
                        ? "border-orange-400 bg-orange-400 text-slate-900 hover:border-orange-300 hover:bg-orange-300"
                        : "border-slate-600 bg-slate-800 text-slate-50 hover:border-orange-400 hover:bg-slate-700",
                      open && "ring-2 ring-orange-300 ring-offset-2 ring-offset-slate-900",
                    )}
                  >
                    {tab.label}
                    {first && step === "see" ? <PlayIcon size={18} aria-hidden="true" className="shrink-0" /> : <ArrowRight01Icon size={18} aria-hidden="true" className="hidden shrink-0 transition-transform group-hover:translate-x-0.5 2xl:block" />}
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
