"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { GraduationCap, Headphones, Loader2, MousePointerClick, Pencil, Play, Search, Footprints, Maximize2, Square } from "lucide-react";
import { cleanForSpeech, speak, stopSpeaking } from "@/components/ai-lab/engine/narrator";
import { useVoices } from "@/components/ai-lab/engine/useVoices";
import { storyFor } from "@/lib/visualizer/story";
import { stepHints } from "@/lib/visualizer/explain-why";
import { TooltipProvider } from "@/components/ui/tooltip";
import { buildCallTree, loopTotals, timelineMarks } from "@/lib/visualizer/analysis";
import {
  DEFAULT_ENTRY,
  DEFAULT_SELECTION,
  findEntry,
  PROBLEMS,
  selectionFromSearch,
  urlForSelection,
  type Selection,
} from "@/lib/visualizer/catalog";
import { indexIterations } from "@/lib/visualizer/iteration-table";
import { inlineNotes } from "@/lib/visualizer/inline-notes";
import type { TraceSuccess } from "@/lib/visualizer/types";
import { CodeEditor } from "./CodeEditor";
import { CodeTraceView } from "./CodeTraceView";
import { FocusPlayer } from "./FocusPlayer";
import { CrumbLeaf } from "@/components/MobileCrumbs";
import { LANGS, availableLangs, getTranslation, translationKey, type CodeLang } from "@/lib/visualizer/translations";
import { useTopicList } from "@/lib/topic-list";
import { RailTool } from "@/components/shell/RailTool";
import { Choices, LabTools, Option } from "@/components/LabParts";
import { EXAMPLE_GROUPS, EXAMPLES } from "@/lib/visualizer/examples";
import { LabSidebar, TopicSwitch, type SideGroup } from "@/components/LabSidebar";
import { groupsForLevel } from "@/lib/visualizer/catalog";
import { displayNumber, LEVELS } from "@/lib/visualizer/problem-types";
import { Legend } from "./Legend";
import { MobileControls } from "./MobileControls";
import { OutputPanel } from "./OutputPanel";
import { PlaybackControls, type Speed } from "./PlaybackControls";
import { ProblemPanel } from "./ProblemPanel";
import { TraceStage, changedVarNames, type MobileTab, type TraceSummary } from "./TraceStage";
import { guessTarget, insideFunction, isKeyMoment } from "@/lib/visualizer/insights";
import { cn } from "@/lib/utils";
import { ProblemBrowser } from "./ProblemBrowser";
import { QuizCard, type QuizState } from "./QuizCard";
import { ViewOptions } from "./ViewOptions";
import { PencilEdit01Icon } from "hugeicons-react";
import { useProgress } from "./use-progress";
import { useVizOptions } from "./use-viz-options";
import { useBeginnerMode } from "./use-beginner-mode";
import { useTraceRunner } from "./use-trace-runner";

const BASE_DELAY_MS = 900;

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || ["TEXTAREA", "INPUT", "SELECT"].includes(target.tagName) || target.getAttribute("role") === "combobox";
}

/** Derived, per-trace data that doesn't change while stepping. */
function useTraceSummary(trace: TraceSuccess | null): TraceSummary | null {
  return useMemo(() => {
    if (!trace) return null;
    return {
      totals: loopTotals(trace.steps),
      marks: timelineMarks(trace.steps),
      tree: buildCallTree(trace.steps),
      table: indexIterations(trace.steps),
    };
  }, [trace]);
}

export function JsVisualizer() {
  const [code, setCode] = useState(DEFAULT_ENTRY.code);
  const [selection, setSelection] = useState<Selection>(DEFAULT_SELECTION);
  const [mode, setMode] = useState<"edit" | "view">("edit");
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<Speed>(1);
  const [beginner, setBeginner] = useBeginnerMode();
  const [options, setOptions] = useVizOptions();
  const { done, markDone } = useProgress();
  const [quiz, setQuiz] = useState<QuizState | null>(null);
  const [lang, setLang] = useState<CodeLang>("js");
  const [focusOn, setFocusOnState] = useState(false);
  useEffect(() => {
    try {
      if (window.localStorage.getItem("viz-focus-player") === "1" || new URLSearchParams(window.location.search).get("focus") === "1") setFocusOnState(true);
    } catch {
      // storage blocked
    }
  }, []);
  const setFocusOn = useCallback((on: boolean) => {
    setFocusOnState(on);
    try {
      window.localStorage.setItem("viz-focus-player", on ? "1" : "0");
    } catch {
      // storage blocked
    }
  }, []);
  const [mobileTab, setMobileTab] = useState<MobileTab>("picture");
  const quizzedAt = useRef<number>(-1);
  const touchX = useRef<number | null>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const [barHeight, setBarHeight] = useState(80);
  const [listOpen, toggleList] = useTopicList();
  const [browsing, setBrowsing] = useState(false);
  const [help, setHelp] = useState(false);
  const { state, run } = useTraceRunner();
  // ?step=7 in the URL: reopen on the same step after a refresh or a shared link.
  const startStep = useRef<number | null>(null);

  const trace = state.status === "done" ? state.trace : null;
  const summary = useTraceSummary(trace);
  const total = trace?.steps.length ?? 0;
  const safeIndex = Math.min(index, Math.max(total - 1, 0));
  const step = trace?.steps[safeIndex];
  const prevStep = trace && safeIndex > 0 ? trace.steps[safeIndex - 1] : undefined;
  const entry = selection.kind === "custom" ? null : findEntry(selection);
  const problem = entry?.kind === "problem" ? entry.problem : null;

  const visualize = useCallback(
    async (source: string) => {
      setPlaying(false);
      const next = await run(source);
      if (next.status === "done") {
        const wanted = startStep.current;
        startStep.current = null;
        setIndex(wanted !== null ? Math.max(0, Math.min(wanted, next.trace.steps.length - 1)) : 0);
        setMode("view");
      } else if (next.status === "failed") {
        setMode("edit");
      }
    },
    [run],
  );

  // On load: open the problem / example named in the URL (default: problem 1) and run it straight away.
  useEffect(() => {
    const stepParam = Number.parseInt(new URLSearchParams(window.location.search).get("step") ?? "", 10);
    startStep.current = Number.isFinite(stepParam) && stepParam >= 1 ? stepParam - 1 : null;
    const fromUrl = selectionFromSearch(window.location.search);
    const start = fromUrl ? findEntry(fromUrl) : null;
    if (fromUrl && start) {
      setSelection(fromUrl);
      setCode(start.code);
      void visualize(start.code);
    } else {
      void visualize(DEFAULT_ENTRY.code);
    }
  }, [visualize]);

  const goTo = useCallback((next: number) => setIndex(Math.max(0, Math.min(next, total - 1))), [total]);
  const jump = useCallback(
    (next: number) => {
      setPlaying(false);
      setQuiz(null);
      goTo(next);
    },
    [goTo],
  );

  const steps = trace?.steps;
  const hasCalls = useMemo(() => Boolean(steps?.some(insideFunction)), [steps]);
  /** One step forward or back, hopping over top-level setup lines when that option is on. */
  const stepFrom = useCallback(
    (from: number, dir: 1 | -1) => {
      if (!steps) return from;
      let i = from + dir;
      if (options.skipSetup && hasCalls) {
        while (i > 0 && i < steps.length - 1 && !insideFunction(steps[i])) i += dir;
      }
      return Math.max(0, Math.min(i, steps.length - 1));
    },
    [steps, options.skipSetup, hasCalls],
  );

  const forward = useCallback(() => {
    if (!steps || safeIndex >= steps.length - 1) return;
    setPlaying(false);
    const target = stepFrom(safeIndex, 1);
    if (options.quiz && !focusOn && quizzedAt.current !== safeIndex) {
      const guess = guessTarget(steps[safeIndex], steps[target]);
      if (guess) {
        setQuiz({ from: safeIndex, to: target, name: guess.name, answer: guess.answer, line: steps[safeIndex].line, guess: "", checked: false });
        return;
      }
    }
    setQuiz(null);
    goTo(target);
  }, [steps, safeIndex, stepFrom, options.quiz, focusOn, goTo]);

  const back = useCallback(() => {
    setPlaying(false);
    setQuiz(null);
    goTo(stepFrom(safeIndex, -1));
  }, [goTo, stepFrom, safeIndex]);

  /** Every control funnels through here, so ±1 moves get quiz + skip-setup behaviour. */
  const navigate = useCallback(
    (next: number) => {
      if (next === safeIndex + 1) forward();
      else if (next === safeIndex - 1) back();
      else jump(next);
    },
    [safeIndex, forward, back, jump],
  );

  // Auto-play; smart play stops on key moments.
  useEffect(() => {
    if (!playing || mode !== "view" || !steps) return;
    if (index >= total - 1) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      const next = stepFrom(index, 1);
      setIndex(next);
      if (options.smartPlay && isKeyMoment(steps, next)) setPlaying(false);
    }, BASE_DELAY_MS / speed);
    return () => window.clearTimeout(timer);
  }, [playing, index, total, speed, mode, steps, stepFrom, options.smartPlay]);

  // Listen: read each step's "what is happening" card aloud, then move to the next step by itself.
  const { voiceOk: canListen, voiceList, voiceName, pick: pickVoice } = useVoices();
  const [listening, setListening] = useState(false);
  useEffect(() => {
    if (!listening || mode !== "view" || !steps) return;
    const lines = code.split("\n");
    const story = storyFor(steps, safeIndex, lines);
    const why = stepHints(steps, safeIndex, lines).why;
    const text = cleanForSpeech([story.title, ...story.details, why ? `Why? ${why}` : ""].filter(Boolean).join(". "));
    let timer = 0;
    const stop = speak(text, 1, () => {
      timer = window.setTimeout(() => {
        if (safeIndex >= steps.length - 1) setListening(false);
        else {
          setPlaying(false);
          setIndex(stepFrom(safeIndex, 1));
        }
      }, 700);
    });
    return () => {
      stop();
      window.clearTimeout(timer);
    };
  }, [listening, safeIndex, steps, mode, code, stepFrom]);
  useEffect(() => () => stopSpeaking(), []);

  // ← / → when focus isn't in a text field.
  useEffect(() => {
    if (mode !== "view") return;
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || isTypingTarget(event.target)) return;
      if (event.key === "ArrowRight") {
        event.preventDefault();
        forward();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        back();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, forward, back]);

  // Reaching the last step of a problem ticks it as done.
  useEffect(() => {
    if (problem && total > 0 && safeIndex === total - 1 && mode === "view") markDone(problem.id);
  }, [problem, total, safeIndex, mode, markDone]);

  // The sticky code column sits right under the sticky control bar, whatever its height.
  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    const observer = new ResizeObserver(() => setBarHeight(bar.offsetHeight));
    observer.observe(bar);
    return () => observer.disconnect();
  });

  const choose = (next: Selection) => {
    const picked = findEntry(next);
    if (!picked) return;
    setQuiz(null);
    quizzedAt.current = -1;
    setSelection(next);
    setCode(picked.code);
    window.history.replaceState(window.history.state, "", urlForSelection(window.location.href, next));
    void visualize(picked.code);
  };

  const editCode = (next: string) => {
    setCode(next);
    if (selection.kind !== "custom") {
      setSelection({ kind: "custom" });
      window.history.replaceState(window.history.state, "", urlForSelection(window.location.href, { kind: "custom" }));
    }
  };

  const notes = useMemo(() => (step ? inlineNotes(prevStep, step) : []), [prevStep, step]);
  const changedNames = useMemo(() => (step ? changedVarNames(prevStep, step) : new Set<string>()), [prevStep, step]);

  const failure = state.status === "failed" ? state.failure : null;
  const running = state.status === "running";
  const viewing = mode === "view" && trace && step && summary;
  const tKey = selection.kind === "custom" ? null : translationKey(selection);
  const langs = useMemo(() => availableLangs(tKey), [tKey]);
  const shownLang: CodeLang = langs.has(lang) ? lang : "js";
  const mapped = useMemo(() => getTranslation(tKey, shownLang), [tKey, shownLang]);

  // Keep ?step= in the URL while stepping (no new history entry).
  useEffect(() => {
    if (!viewing) return;
    const url = new URL(window.location.href);
    if (safeIndex > 0) url.searchParams.set("step", String(safeIndex + 1));
    else url.searchParams.delete("step");
    const next = `${url.pathname}${url.search}${url.hash}`;
    if (next !== `${window.location.pathname}${window.location.search}${window.location.hash}`) {
      window.history.replaceState(window.history.state, "", next);
    }
  }, [viewing, safeIndex]);

  const sidebarGroups = useMemo<SideGroup[]>(
    () => [
      ...LEVELS.flatMap((level) =>
        groupsForLevel(level.id).map(({ group, problems }) => ({
          id: group,
          label: level.id === "pre" ? group : `${level.label} · ${group}`,
          items: problems.map((p) => ({ id: p.id, num: displayNumber(p), title: p.title, done: done.has(p.id) })),
        })),
      ),
      ...EXAMPLE_GROUPS.map((group) => ({
        id: `ex:${group}`,
        label: `Example · ${group}`,
        items: EXAMPLES.filter((e) => e.group === group).map((e) => ({ id: `ex:${e.id}`, title: e.label })),
      })),
    ],
    [done],
  );

  return (
    <TooltipProvider delayDuration={200}>
      <div className="flex min-w-0">
      <RailTool order={1} art="topics" label="Topics" title={listOpen ? "Hide the list of questions" : "Show the list of questions"} on={listOpen} onClick={toggleList} className="hidden lg:block" />
      <LabSidebar
        className={cn("lg:sticky lg:top-[var(--chrome-top)] lg:h-[calc(100dvh-var(--chrome-top)-var(--chrome-bottom))] lg:w-[250px] lg:shrink-0", !listOpen && "lg:hidden")}
        title="Questions"
        searchLabel="Find a question"
        groups={sidebarGroups}
        activeId={problem?.id ?? (selection.kind === "example" ? `ex:${selection.id}` : null)}
        onPick={(id) => choose(id.startsWith("ex:") ? { kind: "example", id: id.slice(3) } : { kind: "problem", id })}
        header={(close) => (
          <button
            type="button"
            onClick={() => {
              close();
              setBrowsing(true);
            }}
            className="w-full rounded-full border border-lab-border px-3 py-1.5 text-[12px] font-medium text-lab-text hover:bg-lab-raised"
          >
            Filter questions · {done.size} done
          </button>
        )}
      />
      <ProblemBrowser open={browsing} onOpenChange={setBrowsing} currentId={problem?.id ?? null} done={done} onPick={(id) => choose({ kind: "problem", id })} />
      <div className="min-w-0 flex-1">
      <div className={viewing ? "mx-auto w-full max-w-[1500px] px-4 pb-24 pt-6 sm:px-6 lg:py-8" : "mx-auto w-full max-w-[1500px] px-4 py-6 sm:px-6 lg:py-8"}>
        {entry && <CrumbLeaf label={entry.label} />}
        <header className="mb-4 space-y-3">
          <h1 className="sr-only">Dry Run Visualizer</h1>
          <div className="lab-side flex items-center gap-2">
            <TopicSwitch
              label={problem ? `Question ${displayNumber(problem)}` : "Code"}
              title={problem ? problem.title : (entry?.label ?? "My code")}
              open={listOpen}
              onToggle={toggleList}
            />
            <div className="ml-auto flex shrink-0 items-center gap-2">
              {mode === "edit" && (
                <button
                  type="button"
                  onClick={() => void visualize(code)}
                  disabled={running}
                  className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full bg-cyan-500 px-4 text-sm font-semibold text-white transition-colors hover:bg-cyan-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200 disabled:opacity-60"
                >
                  {running ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
                  {running ? "Running…" : "Visualize"}
                </button>
              )}
              <LabTools
                listening={listening}
                onListen={() => {
                  if (listening) stopSpeaking();
                  else setPlaying(false);
                  setListening((l) => !l);
                }}
                voices={{ voiceOk: canListen && mode === "view", voiceList, voiceName, pick: pickVoice }}
                speed={speed}
                onSpeed={(s) => setSpeed(s as Speed)}
                focus={false}
              >
                <Option label="Big text and tips">
                  <Choices label="Big text and tips" value={beginner ? "on" : "off"} options={[["off", "Off"], ["on", "On"]]} onPick={(v) => setBeginner(v === "on")} />
                </Option>
                <Option label="How to read this screen">
                  <Choices label="How to read this screen" value={help ? "on" : "off"} options={[["off", "Hide"], ["on", "Show"]]} onPick={(v) => setHelp(v === "on")} />
                </Option>
              </LabTools>
              {viewing && (
                <>
                  <RailTool order={4} art="focus" label="Focus" title="Focus: one step at a time, full screen" onClick={() => setFocusOn(true)} />
                  <button type="button" onClick={() => setFocusOn(true)} aria-label="Focus mode" className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-lab-border text-lab-text md:hidden">
                    <Maximize2 className="h-4 w-4" />
                  </button>
                </>
              )}
            </div>
          </div>
          {help && (
            <div className="space-y-3">
              <ol className="grid gap-3 sm:grid-cols-3" aria-label="How to use">
                {[
                  { icon: Search, title: "1. Read the question", text: "The box at the top says what the code must find." },
                  { icon: Footprints, title: "2. Press Next step", text: "The code moves one line. Red arrow = runs next. Green = just ran." },
                  { icon: MousePointerClick, title: "3. Look at the picture", text: "Boxes show the data, arrows show where i / j point. Glowing = just changed." },
                ].map(({ icon: Icon, title, text }) => (
                  <li key={title} className="flex items-start gap-3 rounded-xl border border-slate-700/60 bg-slate-800/40 p-3">
                    <Icon className="mt-0.5 h-5 w-5 shrink-0 text-cyan-300" aria-hidden="true" />
                    <span>
                      <span className="block font-semibold text-slate-100">{title}</span>
                      <span className="text-sm text-slate-400">{text}</span>
                    </span>
                  </li>
                ))}
              </ol>
              <Legend />
            </div>
          )}
          {problem && (
            <ProblemPanel problem={problem} changedNames={changedNames} beginner={beginner} done={done} onPick={(id) => choose({ kind: "problem", id })} />
          )}
        </header>

        {/* Playback sits above both columns and stays pinned under the navbar,
            so Forward / Back are always at hand while reading the code and the
            state side by side (it used to sit under the code, off screen). */}
        {viewing && (
      <div ref={barRef} className="sticky top-[calc(var(--chrome-top)+.5rem)] z-30 mb-4 hidden rounded-xl border border-slate-700/60 bg-slate-800/95 px-3 py-2 backdrop-blur shadow-lg shadow-slate-950/40 lg:block">
            <PlaybackControls
              index={safeIndex}
              total={total}
              onChange={navigate}
              playing={playing}
              onTogglePlay={() => {
                setQuiz(null);
                setPlaying((p) => !p);
              }}
              speed={speed}
              onSpeedChange={setSpeed}
              marks={summary.marks}
              extra={<ViewOptions options={options} onChange={setOptions} />}
            />
            {trace.notice && <p className="mt-3 rounded-lg bg-amber-400/10 px-3 py-2 text-sm text-amber-200">{trace.notice}</p>}
          </div>
        )}

        {viewing && (
          <div className="sticky top-[calc(var(--chrome-top)+.5rem)] z-30 -mx-4 mb-3 flex items-center gap-2 border-b border-slate-800 bg-slate-900/95 px-4 py-2 backdrop-blur lg:hidden" role="tablist" aria-label="View">
            {(
              [
                ["code", "Code"],
                ["picture", "Picture"],
                ["story", "Story"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={mobileTab === key}
                onClick={() => setMobileTab(key)}
                className={cn(
                  "flex-1 rounded-lg px-3 py-2 text-sm font-semibold transition-colors",
                  mobileTab === key ? "bg-cyan-500 text-white" : "bg-slate-800 text-slate-300",
                )}
              >
                {label}
              </button>
            ))}
            <ViewOptions options={options} onChange={setOptions} />
          </div>
        )}

        <div
          className="grid grid-cols-1 gap-5 lg:grid-cols-2"
          style={{ ["--viz-top" as string]: `${64 + barHeight + 28}px` }}
          onTouchStart={(event) => {
            touchX.current = event.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(event) => {
            const start = touchX.current;
            touchX.current = null;
            const end = event.changedTouches[0]?.clientX;
            if (start === null || end === undefined || Math.abs(end - start) < 70 || !viewing) return;
            const order: MobileTab[] = ["code", "picture", "story"];
            const at = order.indexOf(mobileTab) + (end < start ? 1 : -1);
            if (at >= 0 && at < order.length) setMobileTab(order[at]);
          }}
        >
          {/* Left: code */}
          <div
            className={cn("flex min-w-0 flex-col gap-4 lg:sticky lg:top-[var(--viz-top)] lg:self-start", viewing && mobileTab !== "code" && "max-lg:hidden")}
          >
            <div className="rounded-xl border border-slate-700/50 bg-slate-800/50 p-3">
              {viewing && (
                <div className="mb-2 flex flex-wrap items-center gap-1">
                <div role="tablist" aria-label="Code language" className="contents">
                  {langs.size > 1 && LANGS.filter((l) => langs.has(l.id)).map((l) => (
                    <button
                      key={l.id}
                      type="button"
                      role="tab"
                      aria-selected={shownLang === l.id}
                      onClick={() => setLang(l.id)}
                      className={cn(
                        "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                        shownLang === l.id ? "bg-slate-700 text-slate-50" : "text-slate-400 hover:bg-slate-800 hover:text-slate-200",
                      )}
                    >
                      {l.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPlaying(false);
                    setMode("edit");
                  }}
                  className="ml-auto inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-400 hover:bg-slate-800 hover:text-slate-100"
                >
                  <PencilEdit01Icon size={14} /> Edit code
                </button>
                </div>
              )}
              {viewing ? (
                <CodeTraceView
                  mapped={mapped}
                  code={code}
                  nextLine={step.event === "end" ? 0 : step.line}
                  doneLine={prevStep?.line ?? 0}
                  isError={step.event === "exception"}
                  large={beginner}
                  notes={notes}
                  hideComments={options.hideComments}
                />
              ) : (
                <CodeEditor code={code} onChange={editCode} errorLine={failure?.line} />
              )}

              {failure && mode === "edit" && (
                <div role="alert" className="mt-3 rounded-lg border border-red-500/50 bg-red-950/40 px-4 py-3 text-red-200">
                  <p className="font-code text-base">{failure.message}</p>
                  {failure.line !== undefined && (
                    <p className="mt-1 text-sm text-red-300/80">
                      Line {failure.line}
                      {failure.column !== undefined ? `, column ${failure.column}` : ""}
                    </p>
                  )}
                </div>
              )}
            </div>

          </div>

          {/* Right: explanation, iteration table, call tree, frames + objects */}
          <div className="min-w-0">
            {viewing ? (
              <div className="flex flex-col gap-4">
                {quiz && (
                  <QuizCard
                    quiz={quiz}
                    onGuess={(guess) => setQuiz({ ...quiz, guess })}
                    onCheck={() => setQuiz({ ...quiz, checked: true })}
                    onContinue={() => {
                      quizzedAt.current = quiz.from;
                      setQuiz(null);
                      goTo(quiz.to);
                    }}
                  />
                )}
                <TraceStage
                  trace={trace}
                  index={safeIndex}
                  summary={summary}
                  code={code}
                  beginner={beginner}
                  onJump={navigate}
                  problem={problem}
                  mobileTab={mobileTab}
                  focus={options.focus}
                />
                <div className={cn(mobileTab !== "story" && "max-lg:hidden")}>
                  <OutputPanel stdout={step.stdout} error={step.event === "exception" ? step.error : undefined} />
                </div>
              </div>
            ) : (
              <div className="flex h-full min-h-[16rem] items-center justify-center rounded-xl border border-dashed border-slate-700 p-8 text-center text-slate-400">
                {running ? (
                  <span className="inline-flex items-center gap-2">
                    <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> Tracing your code…
                  </span>
                ) : (
                  <span>
                    Press <strong className="text-slate-200">Visualize</strong> to step through the code.
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {viewing && (
          <MobileControls index={safeIndex} total={total} playing={playing} onChange={navigate} onTogglePlay={() => setPlaying((p) => !p)} />
        )}
      </div>
      </div>
      </div>
      {focusOn && viewing && (
        <FocusPlayer
          steps={trace.steps}
          index={safeIndex}
          code={code}
          title={problem ? problem.title : (entry?.label ?? "Your code")}
          goal={problem?.statement}
          mapped={mapped}
          langs={langs}
          lang={shownLang}
          onLang={setLang}
          playing={playing}
          onTogglePlay={() => {
            setQuiz(null);
            setPlaying((p) => !p);
          }}
          speed={speed}
          onSpeed={setSpeed}
          onNext={forward}
          onBack={back}
          onJump={jump}
          onExit={() => setFocusOn(false)}
        />
      )}
    </TooltipProvider>
  );
}
