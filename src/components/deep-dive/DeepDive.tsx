"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { createPortal } from "react-dom";
import { ChevronDown, Headphones, Square } from "lucide-react";
import { canSpeak, cleanForSpeech, speak, stopSpeaking } from "@/components/ai-lab/engine/narrator";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Lesson } from "@/lib/deep-dive/types";
import { LESSONS as ALL } from "@/lib/deep-dive/lessons";
import { highlightLine } from "@/components/deep-dive/highlight";
import { ToyStage } from "./ToyStage";
import { useLessonFrame } from "@/components/LabFrame";
import { useVoices } from "@/components/ai-lab/engine/useVoices";
import { StepProgress } from "@/components/ai-lab/parts/RightPanel";
import { cn } from "@/lib/utils";
import { markDoneKey } from "@/lib/study";

/** Brings el into view inside its own scrolling boxes only. The page itself never moves, so on a phone the picture stays put. */
function keepInView(el: Element | null | undefined) {
  if (!el) return;
  for (let box = el.parentElement; box && box !== document.body; box = box.parentElement) {
    const { overflowX, overflowY } = getComputedStyle(box);
    const e = el.getBoundingClientRect();
    const b = box.getBoundingClientRect();
    const canY = /auto|scroll/.test(overflowY) && box.scrollHeight > box.clientHeight + 1;
    const canX = /auto|scroll/.test(overflowX) && box.scrollWidth > box.clientWidth + 1;
    const top = !canY ? 0 : e.top < b.top ? e.top - b.top - 8 : e.bottom > b.bottom ? e.bottom - b.bottom + 8 : 0;
    // Code lines are wider than their box: only narrow things (the step numbers) are centred sideways.
    const left = canX && e.width < b.width / 2 ? e.left + e.width / 2 - (b.left + b.width / 2) : 0;
    if (top || left) box.scrollBy({ top, left, behavior: "smooth" });
  }
}

/** The Deep Dive lesson screen: stage, step rail, step card, code and state. Shared by every lab. */
export function LessonShell({ lessons, slug, base, home }: { lessons: Lesson[]; slug: string; base: string; home: string }) {
  const LESSONS = lessons;
  const lesson = lessons.find((l) => l.slug === slug)!;
  const [index, setIndex] = useState(0);
  const step = lesson.steps[index];
  const total = lesson.steps.length;
  const lessonNo = LESSONS.findIndex((l) => l.slug === slug);
  const next = LESSONS[lessonNo + 1];
  const railRef = useRef<HTMLDivElement>(null);
  const codeRef = useRef<HTMLDivElement>(null);

  const go = useCallback((i: number) => setIndex(Math.max(0, Math.min(total - 1, i))), [total]);
  const frame = useLessonFrame();
  const setSide = frame?.setSide;
  const actionsEl = frame?.actionsEl ?? null;
  const { voiceList, voiceName, pick } = useVoices();
  // One progress store: the lesson counts as done when its last step is reached.
  useEffect(() => {
    if (index >= total - 1) markDoneKey(`${base.replace(/^\//, "")}:${slug}`);
  }, [index, total, base, slug]);

  // The open lesson unfolds into its steps in the shared sidebar.
  useEffect(() => {
    setSide?.({ slug, steps: lesson.steps.map((st, i) => ({ id: `${slug}-${i}`, title: st.title })), index, go });
  }, [setSide, slug, lesson, index, go]);
  useEffect(() => () => setSide?.({ slug: null, steps: [], index: 0, go: () => {} }), [setSide]);
  const router = useRouter();
  const [listening, setListening] = useState(false);
  const [voiceOk, setVoiceOk] = useState(false);

  // Arrived from the previous lesson while listening: keep going.
  useEffect(() => {
    setVoiceOk(canSpeak());
    try {
      if (sessionStorage.getItem("deepdive-listen") === "1") {
        sessionStorage.removeItem("deepdive-listen");
        setListening(true);
      }
    } catch {
      /* ignore */
    }
    return () => stopSpeaking();
  }, []);

  // Voice: read the step, wait for the picture to settle, then go on (into the next lesson at the end).
  useEffect(() => {
    if (!listening) return;
    let timer = 0;
    const st = lesson.steps[index];
    const say = cleanForSpeech(`Step ${index + 1} of ${total}. ${st.title}. ${st.text} ${st.note ?? ""}`);
    const A = (window as unknown as { BilluAudio?: { Tracker: new (r: Element) => { say(w: string): void; clear(): void } } }).BilluAudio;
    const panel = document.querySelector("[data-lesson-text]");
    const tr = A && panel ? new A.Tracker(panel) : null;
    const stop = speak(say, 1, () => {
      tr?.clear();
      timer = window.setTimeout(() => {
        if (index < total - 1) setIndex(index + 1);
        else if (next) {
          try {
            sessionStorage.setItem("deepdive-listen", "1");
          } catch {
            /* ignore */
          }
          router.push(`${base}/${next.slug}`);
        } else setListening(false);
      }, 900);
    }, tr ? (w) => tr.say(w) : undefined);
    return () => {
      tr?.clear();
      stop();
      window.clearTimeout(timer);
    };
  }, [listening, index, lesson, total, next, base, router]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (/^(INPUT|TEXTAREA|SELECT)$/.test((e.target as HTMLElement)?.tagName)) return;
      if (e.key === "ArrowRight") setIndex((i) => Math.min(total - 1, i + 1));
      if (e.key === "ArrowLeft") setIndex((i) => Math.max(0, i - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [total]);

  useEffect(() => {
    keepInView(railRef.current?.querySelector(`[data-i="${index}"]`));
    // After the step card above has changed its height, so the line is measured where it ends up.
    const t = setTimeout(() => keepInView(codeRef.current?.querySelector("[data-hot]")), 400);
    return () => clearTimeout(t);
  }, [index]);

  const actions = (
    <>
      {voiceOk && (
        <button
          onClick={() => {
            if (listening) stopSpeaking();
            else {
              try {
                window.localStorage.setItem("billu-audio", "on");
              } catch {
                /* private mode */
              }
            }
            setListening((l) => !l);
          }}
          aria-pressed={listening}
          title={listening ? "Stop the voice" : "Read every step aloud and move on by itself"}
          className={cn(
            "flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-[11px] font-semibold",
            listening ? "border-lab-accent bg-lab-raised text-lab-accent" : "border-lab-border text-lab-muted hover:text-lab-text",
          )}
        >
          {listening ? <Square className="h-3.5 w-3.5" /> : <Headphones className="h-3.5 w-3.5" />}
          <span>{listening ? "Stop voice" : "Listen"}</span>
        </button>
      )}
      {voiceOk && voiceList.length > 1 && (
        <select
          value={voiceName}
          aria-label="Voice"
          title="Pick a voice. Names with Enhanced or Premium sound best."
          onChange={(e) => pick(e.target.value)}
          className="max-w-[9.5rem] rounded-md border border-lab-border bg-lab-panel px-2 py-1.5 text-[11px] text-lab-muted"
        >
          {voiceList.map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      )}
    </>
  );

  return (
    <main className="flex min-h-full flex-col lg:h-full lg:min-h-0 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(340px,390px)]">
      {actionsEl && createPortal(actions, actionsEl)}

      <section className="flex min-h-0 min-w-0 flex-col border-lab-border bg-lab-scene lg:border-r">
        <div className="flex items-center gap-3 border-b border-lab-border px-3 py-1.5">
          <StepProgress i={index} total={total} className="w-[min(46%,260px)] shrink-0" />
          <span className="min-w-0 truncate text-[13px] font-medium text-lab-text">{step.title}</span>
          <span className="ml-auto hidden shrink-0 text-[11px] text-lab-muted sm:inline">
            {lesson.group} · {lessonNo + 1} of {LESSONS.length}
          </span>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-3 sm:p-4">
          <ToyStage lesson={lesson} step={step} index={index} total={total} />
        </div>
        <div className="flex items-center gap-2 border-t border-lab-border bg-lab-panel px-3 py-2">
          <button onClick={() => go(index - 1)} disabled={index === 0} className="shrink-0 rounded-full border border-lab-border px-3.5 py-1.5 text-[12px] text-lab-text hover:bg-lab-raised disabled:opacity-40">
            Back
          </button>
          <div ref={railRef} className="flex min-w-0 flex-1 gap-1 overflow-x-auto">
            {lesson.steps.map((s, i) => (
              <button
                key={i}
                data-i={i}
                onClick={() => go(i)}
                title={s.title}
                className={cn(
                  "shrink-0 rounded-full px-2.5 py-1 text-[11px] tabular-nums transition-colors",
                  i === index ? "bg-lab-accent text-white" : i < index ? "text-lab-text hover:bg-lab-raised" : "text-lab-muted hover:bg-lab-raised",
                )}
              >
                {i + 1}
              </button>
            ))}
          </div>
          <span className="hidden shrink-0 text-[11px] text-lab-muted sm:inline">← → keys</span>
          {index < total - 1 ? (
            <button onClick={() => go(index + 1)} className="shrink-0 rounded-full bg-lab-accent px-4 py-1.5 text-[12px] font-medium text-white hover:opacity-90">
              Next
            </button>
          ) : next ? (
            <Link href={`${base}/${next.slug}`} className="shrink-0 rounded-full bg-lab-accent px-4 py-1.5 text-[12px] font-medium text-white hover:opacity-90">
              Next lesson
            </Link>
          ) : (
            <Link href={base} className="shrink-0 rounded-full bg-lab-accent px-4 py-1.5 text-[12px] font-medium text-white">
              All lessons
            </Link>
          )}
        </div>
      </section>

      <aside className="min-w-0 space-y-3 bg-lab-panel p-4 lg:min-h-0 lg:overflow-y-auto">
        <section data-lesson-text className="rounded-3xl border border-lab-border p-4">
          <AnimatePresence mode="wait">
            <motion.div key={index} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18 }}>
              <p className="text-[11px] text-lab-muted">
                Step {index + 1} of {total}
              </p>
              <h2 className="mt-1 text-[16px] font-semibold leading-snug">{step.title}</h2>
              <p className="mt-2 text-[15px] leading-relaxed text-lab-text">{step.text}</p>
              {step.note && <p className="mt-3 rounded-2xl bg-lab-raised px-4 py-3 text-[13px] leading-relaxed text-lab-muted">{step.note}</p>}
            </motion.div>
          </AnimatePresence>
          {index < total - 1 && (
            <button onClick={() => go(index + 1)} className="mt-3 w-full truncate rounded-full bg-lab-accent px-4 py-2.5 text-left text-[13px] font-medium text-white hover:opacity-90">
              Next: {lesson.steps[index + 1].title}
            </button>
          )}
          {index === total - 1 && next && (
            <Link href={`${base}/${next.slug}`} className="mt-3 block w-full truncate rounded-full bg-lab-accent px-4 py-2.5 text-[13px] font-medium text-white hover:opacity-90">
              Next lesson: {next.title}
            </Link>
          )}
        </section>

        {lesson.code.length > 0 && (
          <section className="overflow-hidden rounded-3xl border border-lab-border">
            <p className="px-4 pb-1 pt-3 text-[13px] font-medium">Code</p>
            <div ref={codeRef} className="max-h-[300px] overflow-auto py-2 font-code text-[12.5px] leading-6">
              {lesson.code.map((line, i) => {
                const hot = step.lines.includes(i + 1);
                return (
                  <div key={i} data-hot={hot || undefined} className={cn("flex border-l-2 pr-3 transition-colors duration-300", hot ? "border-lab-accent bg-lab-raised" : "border-transparent")}>
                    <span className="w-8 shrink-0 select-none pr-2 text-right text-lab-muted">{i + 1}</span>
                    <span className="whitespace-pre">{highlightLine(line)}</span>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        <section className="rounded-3xl border border-lab-border p-4">
          <p className="mb-2 text-[13px] font-medium">{lesson.stateTitle ?? "State"}</p>
          <div className="space-y-2.5">
            {step.state.map((row) => (
              <div key={row.label} className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 w-full text-[12px] text-lab-muted">{row.label}</span>
                {row.value.map((v, i) => (
                  <motion.span key={`${row.label}-${v}-${i}`} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="rounded-full bg-lab-raised px-2.5 py-0.5 font-code text-xs text-lab-text">
                    {v}
                  </motion.span>
                ))}
              </div>
            ))}
          </div>
        </section>

        <details className="group rounded-3xl border border-lab-border px-4 py-3 text-[13px] text-lab-muted">
          <summary className="flex cursor-pointer list-none items-center justify-between hover:text-lab-text">
            The question
            <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
          </summary>
          <p className="mt-2 leading-relaxed">{lesson.problem}</p>
        </details>
      </aside>
    </main>
  );
}

export function DeepDive({ slug }: { slug: string }) {
  return <LessonShell lessons={ALL} slug={slug} base="/deep-dive" home="Deep Dive" />;
}
