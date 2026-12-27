"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Headphones, Maximize2, SlidersHorizontal, Square, X } from "lucide-react";
import { RailTool } from "@/components/shell/RailTool";
import { setReadingFocus, useReadingFocus } from "@/lib/reading-focus";
import { cn } from "@/lib/utils";

/**
 * The controls every In-Depth Visuals shares (DSA, AI & ML, AWS), so a learner learns them once:
 * StepBar under the picture, and Listen and Options in the menu on the right.
 */

/** Brings el into view inside its own scrolling boxes only. The page itself never moves, so on a phone the picture stays put. */
export function keepInView(el: Element | null | undefined) {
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

/** Back, the step numbers, Next. index -1 is the page before step 1. After the last step Next goes to the next topic. */
export function StepBar({ titles, index, first = 0, onGo, onNextTopic, onAll }: { titles: string[]; index: number; first?: -1 | 0; onGo: (i: number) => void; onNextTopic?: () => void; onAll: () => void }) {
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => keepInView(row.current?.querySelector(`[data-i="${index}"]`)), [index]);
  // On a phone the page itself scrolls: a new step starts at its picture, not wherever the last step was left.
  const bar = useRef<HTMLDivElement>(null);
  const shown = useRef(index);
  useEffect(() => {
    if (shown.current === index) return;
    shown.current = index;
    const top = bar.current?.parentElement?.getBoundingClientRect().top ?? 0;
    if (window.innerWidth < 1148 && top < 56) window.scrollBy({ top: top - 64 });
  }, [index]);
  const last = titles.length > 0 && index >= titles.length - 1;
  return (
    <div ref={bar} className="flex items-center gap-2 border-t border-lab-border bg-lab-panel px-3 py-2 font-body">
      <button type="button" onClick={() => onGo(index - 1)} disabled={index <= first} className="min-h-9 shrink-0 rounded-full border border-lab-border px-4 text-[13px] font-medium text-lab-text hover:bg-lab-raised disabled:opacity-40">
        Back
      </button>
      <div ref={row} className="flex min-w-0 flex-1 gap-1 overflow-x-auto">
        {titles.map((t, i) => (
          <button
            key={i}
            type="button"
            data-i={i}
            onClick={() => onGo(i)}
            title={t}
            aria-label={`Step ${i + 1}: ${t}`}
            aria-current={i === index ? "step" : undefined}
            className={cn(
              "h-8 min-w-8 shrink-0 rounded-full px-2 text-[12px] tabular-nums transition-colors",
              i === index ? "bg-cyan-500 font-semibold text-white" : i < index ? "text-lab-text hover:bg-lab-raised" : "text-lab-muted hover:bg-lab-raised",
            )}
          >
            {i + 1}
          </button>
        ))}
      </div>
      <button type="button" disabled={!titles.length} onClick={() => (!last ? onGo(index + 1) : onNextTopic ? onNextTopic() : onAll())} className="min-h-9 shrink-0 rounded-full bg-cyan-500 px-5 text-[13px] font-semibold text-white hover:bg-cyan-600 disabled:opacity-40">
        {!last ? (index < 0 ? "Start" : "Next") : onNextTopic ? "Next topic" : "All topics"}
      </button>
    </div>
  );
}

const SPEEDS = [0.5, 1, 1.5, 2];
export const FIELD = "min-h-10 w-full rounded-xl border border-lab-border bg-lab-raised px-3 text-[14px] text-lab-text";

/** One line of the Options panel. */
export function Option({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <p className="mb-1.5 text-[13px] font-medium text-lab-muted">{label}</p>
      {children}
    </div>
  );
}

/** A choice of a few words, all of them in sight. */
export function Choices<T extends string | number>({ label, value, options, onPick }: { label: string; value: T; options: [T, string][]; onPick: (v: T) => void }) {
  return (
    <div role="radiogroup" aria-label={label} className="grid auto-cols-fr grid-flow-col gap-1 rounded-xl border border-lab-border p-1">
      {options.map(([v, name]) => (
        <button key={v} type="button" role="radio" aria-checked={v === value} onClick={() => onPick(v)} className={cn("min-h-9 whitespace-nowrap rounded-lg px-2 text-[13px] font-medium", v === value ? "bg-cyan-500 text-white" : "text-lab-muted hover:text-lab-text")}>
          {name}
        </button>
      ))}
    </div>
  );
}

interface ToolsProps {
  listening: boolean;
  onListen: () => void;
  voices: { voiceOk: boolean; voiceList: string[]; voiceName: string; pick: (n: string) => void };
  speed: number;
  onSpeed: (s: number) => void;
  /** Focus mode hides the menu on the right, so the two buttons move into the title bar. */
  focus: boolean;
  /** Options only this lab has. */
  children?: ReactNode;
}

/** Listen and Options. In the menu on the right; on phones and in focus mode, two buttons in the title bar. */
export function LabTools({ listening, onListen, voices, speed, onSpeed, focus, children }: ToolsProps) {
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      const t = e.target as Element;
      if (!panel.current?.contains(t) && !t.closest?.("[data-lab-options], [aria-label='Voice, speed and more']")) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("pointerdown", away);
    window.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("pointerdown", away);
      window.removeEventListener("keydown", esc);
    };
  }, [open]);
  const small = cn("grid h-10 w-10 shrink-0 place-items-center rounded-full border border-lab-border text-lab-text", !focus && "md:hidden");
  const listenTitle = listening ? "Stop" : "Listen: Billu reads every step and moves on by himself";
  return (
    <>
      {voices.voiceOk && <RailTool order={2} art="listen" label={listening ? "Stop" : "Listen"} title={listenTitle} on={listening} onClick={onListen} />}
      <RailTool order={3} art="options" label="Options" title="Voice, speed and more" on={open} onClick={() => setOpen((o) => !o)} />
      {voices.voiceOk && (
        <button type="button" onClick={onListen} aria-label={listenTitle} aria-pressed={listening} className={cn(small, listening && "border-cyan-500 bg-cyan-500 text-white")}>
          {listening ? <Square className="h-4 w-4" /> : <Headphones className="h-4 w-4" />}
        </button>
      )}
      <button type="button" data-lab-options onClick={() => setOpen((o) => !o)} aria-label="Options" aria-expanded={open} className={small}>
        <SlidersHorizontal className="h-4 w-4" />
      </button>
      {open && (
        <div ref={panel} role="dialog" aria-label="Options" className="fixed inset-x-3 bottom-[calc(5rem+var(--mbar,0px))] z-[56] max-h-[70dvh] space-y-4 overflow-y-auto rounded-2xl border border-lab-border bg-lab-panel p-4 font-body text-lab-text shadow-2xl md:inset-x-auto md:bottom-auto md:right-[calc(var(--rail-r)+1rem)] md:top-[calc(var(--chrome-top)+1rem)] md:max-h-[calc(100dvh-var(--chrome-top)-3rem)] md:w-80">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-semibold">Options</h2>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close options" className="grid h-9 w-9 place-items-center rounded-full text-lab-muted hover:bg-lab-raised hover:text-lab-text">
              <X className="h-4 w-4" />
            </button>
          </div>
          {children}
          {voices.voiceOk && voices.voiceList.length > 1 && (
            <Option label="Voice">
              <select value={voices.voiceName} aria-label="Voice" onChange={(e) => voices.pick(e.target.value)} className={FIELD}>
                {voices.voiceList.map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
            </Option>
          )}
          <Option label="Speed">
            <Choices label="Speed" value={speed} options={SPEEDS.map((s) => [s, `${s}×`])} onPick={onSpeed} />
          </Option>
        </div>
      )}
    </>
  );
}

/** Focus lives in the menu on the right. Phones have no such menu, and in focus mode it is hidden. */
export function FocusButton() {
  const focus = useReadingFocus();
  return (
    <button type="button" onClick={() => setReadingFocus(!focus)} aria-pressed={focus} aria-label={focus ? "Leave focus" : "Focus: hide the menus"} className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-full border border-lab-border text-lab-text", focus ? "border-cyan-500 bg-cyan-500 text-white" : "md:hidden")}>
      <Maximize2 className="h-4 w-4" />
    </button>
  );
}
