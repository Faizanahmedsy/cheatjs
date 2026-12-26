"use client";

/**
 * Listen: reads a notes page aloud, block by block, highlighting the block being read,
 * then moves to the next page by itself and keeps going.
 *
 * Mark the content with [data-listen-root]; mark the "next page" link with [data-listen-next]
 * (the notes reader's existing [data-shortcut="next"] link also works).
 * Code blocks and tables are not read out word by word: the voice says "have a look" instead.
 * Uses the same browser voice and voice choice as the Gen AI Visual Lab.
 */
import { Headphones, Pause, Play, Square } from "lucide-react";
import { usePathname, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { canSpeak, cleanForSpeech, speak, stopSpeaking } from "@/components/ai-lab/engine/narrator";
import { RailTool } from "@/components/shell/RailTool";
import { cn } from "@/lib/utils";

const CONTINUE_KEY = "listen-continue";
const RATE_KEY = "listen-rate";
const RATES = [0.85, 1, 1.15, 1.3, 1.5];
const SKIP = "nav, button, [data-listen-skip], [aria-hidden='true'], .sr-only, script, style";

function collectBlocks(): HTMLElement[] {
  const root = document.querySelector<HTMLElement>("[data-listen-root]");
  if (!root) return [];
  const all = Array.from(root.querySelectorAll<HTMLElement>("h1, h2, h3, h4, p, li, pre, table, blockquote"));
  return all.filter((el) => {
    if (el.closest(SKIP)) return false;
    // inside a code block or table: the block itself is announced once
    const box = el.parentElement?.closest("pre, table");
    if (box && box !== el) return false;
    // a list item / quote that wraps paragraphs: read the paragraphs instead
    if ((el.tagName === "LI" || el.tagName === "BLOCKQUOTE") && el.querySelector("p")) return false;
    if (el.offsetParent === null && el.tagName !== "PRE") return false; // hidden
    return el.innerText.trim().length > 1 || el.tagName === "PRE" || el.tagName === "TABLE";
  });
}

function textFor(el: HTMLElement): string {
  if (el.tagName === "PRE") return "Here is a code example. Have a look at it on screen.";
  if (el.tagName === "TABLE") return "Here is a table. Have a look at it on screen.";
  return cleanForSpeech(el.innerText.replace(/\n+/g, ". "));
}

function nextLink(): HTMLAnchorElement | null {
  return document.querySelector<HTMLAnchorElement>("a[data-listen-next]") ?? document.querySelector<HTMLAnchorElement>('a[data-shortcut="next"]');
}

export function ListenBar({ className }: { className?: string }) {
  const pathname = usePathname();
  const search = useSearchParams();
  const [ok, setOk] = useState(false);
  const [state, setState] = useState<"idle" | "playing" | "paused">("idle");
  const [rate, setRate] = useState(1);
  const [at, setAt] = useState({ i: 0, n: 0 });
  const blocks = useRef<HTMLElement[]>([]);
  const index = useRef(0);
  const stopFn = useRef<() => void>(() => {});
  const rateRef = useRef(1);

  const mark = (el: HTMLElement | null) => {
    document.querySelectorAll(".listen-now").forEach((n) => n.classList.remove("listen-now"));
    if (!el) return;
    el.classList.add("listen-now");
    el.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const halt = useCallback(() => {
    stopFn.current();
    stopFn.current = () => {};
    stopSpeaking();
    if (typeof CSS !== "undefined" && "highlights" in CSS) CSS.highlights.delete("billu-word");
  }, []);

  const readFrom = useCallback(
    (i: number) => {
      halt();
      const list = blocks.current;
      if (i >= list.length) {
        mark(null);
        const next = nextLink();
        if (next) {
          try {
            sessionStorage.setItem(CONTINUE_KEY, "1");
          } catch {
            /* ignore */
          }
          next.click();
        } else setState("idle");
        return;
      }
      index.current = i;
      setAt({ i, n: list.length });
      mark(list[i]);
      const A = (window as unknown as { BilluAudio?: { Tracker: new (r: HTMLElement) => { say(w: string): void; clear(): void } } }).BilluAudio;
      const tr = A && list[i].tagName !== "PRE" && list[i].tagName !== "TABLE" ? new A.Tracker(list[i]) : null;
      stopFn.current = speak(
        textFor(list[i]),
        rateRef.current,
        () => {
          tr?.clear();
          readFrom(i + 1);
        },
        tr ? (w) => tr.say(w) : undefined,
      );
    },
    [halt],
  );

  const start = useCallback(
    (from = 0) => {
      blocks.current = collectBlocks();
      if (!blocks.current.length) return;
      setState("playing");
      readFrom(from);
    },
    [readFrom],
  );

  // setup once
  useEffect(() => {
    setOk(canSpeak());
    try {
      const r = Number(localStorage.getItem(RATE_KEY));
      if (RATES.includes(r)) {
        setRate(r);
        rateRef.current = r;
      }
    } catch {
      /* ignore */
    }
    return () => {
      halt();
      mark(null);
    };
  }, [halt]);

  // new page: stop; if we arrived here by auto-continue, start reading once the page has drawn
  useEffect(() => {
    halt();
    mark(null);
    let cont = false;
    try {
      cont = sessionStorage.getItem(CONTINUE_KEY) === "1";
      sessionStorage.removeItem(CONTINUE_KEY);
    } catch {
      /* ignore */
    }
    if (!cont) {
      setState("idle");
      return;
    }
    setState("playing");
    const t = window.setTimeout(() => start(0), 1200);
    return () => window.clearTimeout(t);
  }, [pathname, search, halt, start]);

  // click any paragraph while listening to jump there
  useEffect(() => {
    if (state === "idle") return;
    const onClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest<HTMLElement>("[data-listen-root] p, [data-listen-root] li, [data-listen-root] h2, [data-listen-root] h3");
      if (!target || (e.target as HTMLElement).closest("a, button")) return;
      const i = blocks.current.indexOf(target);
      if (i >= 0) {
        setState("playing");
        readFrom(i);
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [state, readFrom]);

  if (!ok) return null;

  const cycleRate = () => {
    const r = RATES[(RATES.indexOf(rate) + 1) % RATES.length];
    setRate(r);
    rateRef.current = r;
    try {
      localStorage.setItem(RATE_KEY, String(r));
    } catch {
      /* ignore */
    }
    if (state === "playing") readFrom(index.current);
  };

  const idle = state === "idle";
  return (
    <>
    <RailTool order={2} art="listen" label={idle ? "Listen" : "Stop"} title={idle ? "Read this page aloud, then go on to the next page" : "Stop reading aloud"} on={!idle} onClick={() => { if (idle) return start(0); halt(); mark(null); setState("idle"); }} />
    <div
      data-listen-skip
      className={cn(
        idle && "md:hidden",
        "fixed bottom-[5.25rem] left-[var(--page-mid)] z-[70] flex -translate-x-1/2 items-center gap-1 rounded-full border border-slate-600/70 bg-slate-900/95 p-1 text-slate-100 shadow-xl backdrop-blur md:bottom-6",
        className,
      )}
    >
      {state === "idle" ? (
        <button onClick={() => start(0)} className="flex items-center gap-2 rounded-full bg-[#e5603a] px-4 py-2 text-sm font-semibold text-white hover:bg-[#c2532f]" title="Read this page aloud, then go on to the next page">
          <Headphones className="h-4 w-4" /> Listen
        </button>
      ) : (
        <>
          {state === "playing" ? (
            <button
              onClick={() => {
                halt();
                setState("paused");
              }}
              className="rounded-full bg-[#e5603a] p-2 text-white hover:bg-[#c2532f]"
              aria-label="Pause"
            >
              <Pause className="h-4 w-4" />
            </button>
          ) : (
            <button
              onClick={() => {
                setState("playing");
                readFrom(index.current);
              }}
              className="rounded-full bg-[#e5603a] p-2 text-white hover:bg-[#c2532f]"
              aria-label="Resume"
            >
              <Play className="h-4 w-4" />
            </button>
          )}
          <span className="px-1.5 text-xs tabular-nums text-slate-300">
            {Math.min(at.i + 1, at.n)}/{at.n}
          </span>
          <button onClick={cycleRate} className="rounded-full px-2 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-800" title="Speed">
            {rate}×
          </button>
          <button
            onClick={() => {
              halt();
              mark(null);
              setState("idle");
            }}
            className="rounded-full p-2 text-slate-300 hover:bg-slate-800"
            aria-label="Stop"
          >
            <Square className="h-4 w-4" />
          </button>
        </>
      )}
    </div>
    </>
  );
}
