"use client";

import "@fontsource/baloo-2/700.css";
import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { MotionConfig, useReducedMotion } from "framer-motion";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { Play, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { withBase } from "@/lib/base-path";
import { useReadingFocus } from "@/lib/reading-focus";
import { DEFAULT_SCENARIO, SCENARIOS } from "./scenarios";
import type { Scenario } from "./engine/types";
import { IsoScene, stepDurationMs } from "./engine/IsoScene";
import { LabThemeContext, RichText, type LabTheme } from "./engine/RichText";
import { LabModeContext, readMode, saveMode, type LabMode } from "./engine/mode";
import { toneFill } from "./engine/tones";
import { narrationFor, speak, stopSpeaking } from "./engine/narrator";
import { StageView, stageDurationMs } from "./stages/StageView";
import { useTopicList } from "@/lib/topic-list";
import { RailTool } from "@/components/shell/RailTool";
import { TopicSwitch } from "@/components/LabSidebar";
import { Choices, FocusButton, LabTools, Option, StepBar } from "@/components/LabParts";
import { useVoices } from "./engine/useVoices";
import { TopicList } from "./parts/TopicList";
import { SequenceView } from "./parts/SequenceView";
import { TracePanel } from "./parts/TracePanel";
import { RightPanel, StepProgress, type PanelTab } from "./parts/RightPanel";
import { CommandPalette, type PaletteTarget } from "./parts/CommandPalette";

/** The lab follows the site's dark / white mode (set on <html data-mode>). */
function readTheme(): LabTheme {
  return document.documentElement.dataset.mode === "light" ? "light" : "dark";
}

import { PICTURES } from "./scenarios/_pictures";
import { markDoneKey } from "@/lib/study";

/** Loaded scenario modules, kept for the session so switching back is instant. */
const cache = new Map<string, Scenario>();

export async function loadScenario(id: string): Promise<Scenario | null> {
  const hit = cache.get(id);
  if (hit) return hit;
  const meta = SCENARIOS.find((s) => s.id === id);
  if (!meta) return null;
  const mod = await meta.load();
  const sc = mod.default;
  const pics = PICTURES[id];
  const out = pics ? { ...sc, steps: sc.steps.map((st) => (pics[st.id] ? { ...st, stage: pics[st.id] } : st)) } : sc;
  cache.set(id, out);
  return out;
}

type CentreView = "visual" | "scene" | "sequence";

/** Before step 1: the "Imagine…" card and one big Start button over the topic's map. */
function StartOverlay({ s, onStart, onPlay, reduced }: { s: Scenario; onStart: () => void; onPlay: () => void; reduced: boolean }) {
  return (
    <div className="absolute inset-0 z-20 flex overflow-y-auto p-3 sm:p-6" style={{ background: "color-mix(in srgb, var(--lab-scene) 84%, transparent)", backdropFilter: "blur(3px)" }}>
      <div className="m-auto w-full max-w-lg rounded-3xl bg-lab-panel p-5 shadow-2xl sm:p-7">
        <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-lab-accent">
          <Sparkles className="h-3.5 w-3.5" /> {s.title}
        </p>
        <RichText text={s.imagine ?? s.overview.plain ?? s.tagline} className="font-body text-[15px] leading-relaxed text-lab-text sm:text-[16px]" />
        <button
          onClick={onStart}
          autoFocus
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-cyan-500 px-4 py-3 text-[15px] font-medium text-white shadow-lg transition hover:bg-cyan-600"
        >
          <Play className="h-5 w-5" /> Start
        </button>
        <p className="mt-2.5 text-center font-body text-[12px] text-lab-muted">
          {s.steps.length} short steps. Go at your own pace with Next, or{" "}
          {reduced ? (
            "use Next to step through."
          ) : (
            <button onClick={onPlay} className="font-semibold underline decoration-dotted underline-offset-4 hover:text-lab-text">
              play them all
            </button>
          )}
          {reduced ? "" : "."}
        </p>
      </div>
    </div>
  );
}

const PANEL_TABS: PanelTab[] = ["overview", "step", "interview", "quiz"];
const CENTRE_VIEWS: CentreView[] = ["visual", "scene", "sequence"];

export function VisualLab() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const topicId = SCENARIOS.some((s) => s.id === params.get("topic")) ? params.get("topic")! : DEFAULT_SCENARIO;
  const meta = SCENARIOS.find((s) => s.id === topicId)!;

  const [scenario, setScenario] = useState<Scenario | null>(() => cache.get(topicId) ?? null);
  const [stepIndex, setStepIndex] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [run, setRun] = useState(0);
  // The page the URL names: ?topic=…&step=3&tab=step&view=scene. Reading it on first render keeps a refresh on the same page.
  const urlTab = PANEL_TABS.find((t) => t === params.get("tab")) ?? null;
  const urlStep = Number.parseInt(params.get("step") ?? "", 10);
  const [view, setView] = useState<CentreView>(() => CENTRE_VIEWS.find((v) => v === params.get("view")) ?? "visual");
  const [tab, setTab] = useState<PanelTab>(() => urlTab ?? "overview");
  const [openQuestion, setOpenQuestion] = useState<string | null>(null);
  const [theme, setTheme] = useState<LabTheme>("dark");
  const [mode, setMode] = useState<LabMode>("simple");
  const [traceOpen, setTraceOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [voice, setVoice] = useState(false);
  const autoplayNext = useRef(false);
  // True from the moment a topic finishes until the learner moves: the voice must not start the last step over.
  const finished = useRef(false);
  const voices = useVoices();
  const { voiceOk } = voices;
  const [listOpen, toggleList] = useTopicList();
  const focus = useReadingFocus();
  const pendingStep = useRef<number | null>(Number.isFinite(urlStep) && urlStep >= 1 ? urlStep - 1 : null);
  const restoreTab = useRef<PanelTab | null>(urlTab);

  const reduced = useReducedMotion() ?? false;
  const animate = !reduced;

  useEffect(() => {
    setTheme(readTheme());
    const watch = new MutationObserver(() => setTheme(readTheme()));
    watch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-mode"] });
    const m = readMode();
    setMode(m);
    return () => {
      watch.disconnect();
      stopSpeaking();
    };
  }, []);
  // Listen plays the pictures and reads each step aloud, then moves on. Playing without the voice is offered before step 1 and on the space bar.
  const [muted, setMuted] = useState(false);
  const [askAudio, setAskAudio] = useState(false);
  const audioChoice = (v: "on" | "off") => {
    try {
      window.localStorage.setItem("billu-audio", v);
    } catch {
      /* private mode */
    }
  };
  useEffect(() => {
    try {
      if (window.localStorage.getItem("billu-audio") === "off") setMuted(true);
    } catch {
      /* private mode */
    }
  }, []);
  const voiceActive = voice && voiceOk && !muted;
  const chooseMode = (m: LabMode) => {
    setMode(m);
    saveMode(m);
  };

  // Load the topic's module whenever the topic changes.
  useEffect(() => {
    let live = true;
    setPlaying(false);
    setScenario(cache.get(topicId) ?? null);
    loadScenario(topicId).then((s) => {
      if (!live || !s) return;
      setScenario(s);
      const target = pendingStep.current;
      pendingStep.current = null;
      const savedTab = restoreTab.current;
      restoreTab.current = null;
      if (autoplayNext.current) {
        autoplayNext.current = false;
        setStepIndex(0);
        setTab("step");
        setPlaying(true);
      } else if (target !== null) {
        setStepIndex(Math.min(target, s.steps.length - 1));
        setTab(savedTab ?? "step");
      } else {
        setStepIndex(-1);
        if (savedTab) setTab(savedTab);
      }
      setRun((r) => r + 1);
    });
    return () => {
      live = false;
    };
  }, [topicId]);

  // Write the current page into the URL (no new history entry), so refresh and shared links land on the same step.
  useEffect(() => {
    if (!scenario || scenario.id !== topicId) return;
    const url = new URL(window.location.href);
    url.searchParams.set("topic", topicId);
    const put = (key: string, value: string | null) => (value === null ? url.searchParams.delete(key) : url.searchParams.set(key, value));
    put("step", stepIndex >= 0 ? String(stepIndex + 1) : null);
    put("tab", tab === "overview" ? null : tab);
    put("view", view === "visual" ? null : view);
    const next = `${url.pathname}${url.search}${url.hash}`;
    if (next !== `${window.location.pathname}${window.location.search}${window.location.hash}`) {
      window.history.replaceState(window.history.state, "", next);
    }
  }, [scenario, topicId, stepIndex, tab, view]);

  useEffect(() => {
    if (!scenario || scenario.id !== topicId) return;
    try {
      window.localStorage.setItem("ai-lab-last-topic", topicId);
    } catch {
      /* ignore */
    }
  }, [scenario, topicId]);

  // Reaching the last step of a topic counts it as done.
  useEffect(() => {
    if (scenario && scenario.id === topicId && stepIndex >= 0 && stepIndex >= scenario.steps.length - 1) markDoneKey(`lab:${topicId}`);
  }, [scenario, topicId, stepIndex]);

  useEffect(() => {
    finished.current = false;
  }, [topicId, stepIndex]);

  const nextMeta = SCENARIOS[SCENARIOS.findIndex((x) => x.id === topicId) + 1];
  const goNextTopic = () => {
    if (!nextMeta) return;
    autoplayNext.current = voiceActive;
    selectTopic(nextMeta.id);
  };

  const steps = scenario?.steps ?? [];
  const step = stepIndex >= 0 ? steps[stepIndex] ?? null : null;
  const showStage = view === "visual" && !!step?.stage;

  const goTo = useCallback(
    (i: number) => {
      if (!scenario) return;
      const clamped = Math.max(-1, Math.min(scenario.steps.length - 1, i));
      setStepIndex(clamped);
      setRun((r) => r + 1);
      if (clamped >= 0) setTab((t) => (t === "overview" ? "step" : t));
    },
    [scenario],
  );

  const selectTopic = useCallback(
    (id: string, stepTo?: number) => {
      if (id === topicId) {
        if (stepTo !== undefined) {
          setPlaying(false);
          goTo(stepTo);
          setTab("step");
        }
        return;
      }
      pendingStep.current = stepTo ?? null;
      setTab(stepTo !== undefined ? "step" : "overview");
      setOpenQuestion(null);
      router.replace(`${pathname}?topic=${id}`, { scroll: false });
    },
    [goTo, pathname, router, topicId],
  );

  // Auto-advance while playing. A step with a big visual waits for it to finish.
  useEffect(() => {
    if (!playing || !scenario || voiceActive) return;
    const ms = stepIndex < 0 ? 250 : Math.max(stepDurationMs(step ?? undefined), showStage ? stageDurationMs(step?.stage) : 0) / speed;
    const t = window.setTimeout(() => {
      if (stepIndex >= scenario.steps.length - 1) {
        finished.current = true;
        setPlaying(false);
      } else goTo(stepIndex + 1);
    }, ms);
    return () => window.clearTimeout(t);
  }, [playing, stepIndex, speed, scenario, step, goTo, run, showStage, voiceActive]);

  // Voiceover: read the step aloud. While playing, the next step starts once the voice and the picture have both finished.
  useEffect(() => {
    if (!voiceActive || !playing || !scenario || scenario.id !== topicId) return;
    let timer = 0;
    const startedAt = Date.now();
    const minMs = stepIndex < 0 ? 0 : Math.max(stepDurationMs(step ?? undefined), showStage ? stageDurationMs(step?.stage) : 0) / speed;
    const last = scenario.steps.length - 1;
    const A = (window as unknown as { BilluAudio?: { Tracker: new (r: Element) => { say(w: string): void; clear(): void } } }).BilluAudio;
    const panel = document.querySelector("[class~='[grid-area:panel]']");
    const tr = A && panel ? new A.Tracker(panel) : null;
    const stop = speak(stepIndex < 0 && playing ? "" : narrationFor(scenario, stepIndex), speed, () => {
      tr?.clear();
      if (!playing) return;
      const wait = Math.max(0, minMs - (Date.now() - startedAt)) + 700;
      timer = window.setTimeout(() => {
        if (stepIndex >= last) {
          finished.current = true;
          setPlaying(false);
        } else goTo(stepIndex + 1);
      }, wait);
    }, tr ? (w) => tr.say(w) : undefined);
    return () => {
      tr?.clear();
      stop();
      window.clearTimeout(timer);
    };
  }, [voiceActive, playing, scenario, topicId, stepIndex, run, speed, step, showStage, goTo]);

  const play = useCallback(() => {
    if (reduced || !scenario) return;
    if (voiceOk) {
      let c = "";
      try {
        c = window.localStorage.getItem("billu-audio") ?? "";
      } catch {
        /* private mode */
      }
      if (c !== "on" && c !== "off") {
        setAskAudio(true);
        return;
      }
    }
    if (stepIndex >= scenario.steps.length - 1) goTo(0);
    if (voiceOk && !muted) setVoice(true);
    setPlaying(true);
    setTab((t) => (t === "overview" ? "step" : t));
  }, [goTo, reduced, scenario, stepIndex, voiceOk, muted]);
  const pause = useCallback(() => {
    setPlaying(false);
    stopSpeaking();
  }, []);
  const listen = () => {
    if (playing) return pause();
    if (!scenario) return;
    audioChoice("on");
    setMuted(false);
    setVoice(true);
    if (stepIndex >= scenario.steps.length - 1) goTo(0);
    setPlaying(true);
    setTab((t) => (t === "overview" ? "step" : t));
  };
  const next = useCallback(() => {
    setPlaying(false);
    goTo(stepIndex + 1);
  }, [goTo, stepIndex]);
  const prev = useCallback(() => {
    setPlaying(false);
    goTo(stepIndex - 1);
  }, [goTo, stepIndex]);
  const start = useCallback(() => {
    setPlaying(false);
    goTo(0);
    setTab("step");
  }, [goTo]);
  const reset = useCallback(() => {
    setPlaying(false);
    setStepIndex(-1);
    setRun((r) => r + 1);
    setTab("overview");
  }, []);

  // Keyboard: space play/pause, → step, ← back, R reset, Ctrl/⌘K search.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        // This page has its own topic search; stop the site-wide search opening too.
        e.preventDefault();
        e.stopImmediatePropagation();
        setPaletteOpen((o) => !o);
        return;
      }
      if (paletteOpen || e.ctrlKey || e.metaKey || e.altKey) return;
      const el = e.target as HTMLElement | null;
      const tag = el?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el?.isContentEditable) return;
      if (e.key === " ") {
        // Let a focused button or link handle its own Space press.
        if (tag === "BUTTON" || tag === "A" || el?.getAttribute("role") === "button") return;
        e.preventDefault();
        if (playing) pause();
        else play();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        next();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        prev();
      } else if (e.key === "r" || e.key === "R") {
        reset();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [next, pause, play, playing, prev, reset, paletteOpen]);

  const onPalettePick = (t: PaletteTarget) => {
    setPaletteOpen(false);
    if (t.kind === "topic") selectTopic(t.topic);
    else if (t.kind === "step") selectTopic(t.topic, t.step);
    else if (t.kind === "question") {
      if (t.topic !== topicId) {
        pendingStep.current = null;
        router.replace(`${pathname}?topic=${t.topic}`, { scroll: false });
      }
      setTab("interview");
      setOpenQuestion(t.id);
    }
  };

  const runKey = `${topicId}-${stepIndex}-${run}`;

  return (
    <LabThemeContext.Provider value={theme}>
      <LabModeContext.Provider value={mode}>
        <TooltipPrimitive.Provider delayDuration={150}>
          <MotionConfig reducedMotion="user">
            <div data-theme={theme} className="ai-lab reader-root flex min-h-[var(--page-h)] flex-col bg-lab-bg font-labmono text-lab-text lg:h-[var(--page-h)] lg:min-h-0">
              {!focus && <RailTool order={1} art="topics" label="Topics" title={listOpen ? "Hide the topic list" : "Show the topic list"} on={listOpen} onClick={toggleList} className="hidden lg:block" />}
              {/* top bar */}
              <header className="flex items-center gap-2 border-b border-lab-border bg-lab-panel px-3 py-2">
                <TopicSwitch label={`Topic ${meta.num}`} title={meta.title} open={listOpen} onToggle={toggleList} plain={focus} />
                <div className="ml-auto flex shrink-0 items-center gap-2">
                  <LabTools listening={playing} onListen={listen} voices={voices} speed={speed} onSpeed={setSpeed} focus={focus}>
                    <Option label="Explanation">
                      <Choices label="Explanation" value={mode} options={[["simple", "Simple"], ["interview", "With maths and code"]]} onPick={chooseMode} />
                    </Option>
                    <Option label="Picture">
                      <Choices label="Picture" value={view} options={[["visual", "Steps"], ["scene", "Whole map"], ["sequence", "Messages"]]} onPick={setView} />
                    </Option>
                    <Option label="Step log">
                      <Choices label="Step log" value={traceOpen ? "on" : "off"} options={[["off", "Hide"], ["on", "Show"]]} onPick={(v) => setTraceOpen(v === "on")} />
                    </Option>
                  </LabTools>
                  <FocusButton />
                </div>
              </header>

              {/* Phones: topics → visual → explanation → trace. Desktop: topics | visual over trace | explanation. */}
              <div className={cn("grid min-h-0 flex-1 grid-cols-1 [grid-template-areas:'list'_'scene'_'panel'_'trace'] lg:grid-rows-[minmax(0,1fr)_auto] lg:[grid-template-areas:'list_scene_panel'_'list_trace_panel']", listOpen && !focus ? "lg:grid-cols-[230px_minmax(0,1fr)_minmax(320px,360px)] xl:grid-cols-[250px_minmax(0,1fr)_minmax(340px,390px)]" : "lg:grid-cols-[0px_minmax(0,1fr)_minmax(320px,360px)] xl:grid-cols-[0px_minmax(0,1fr)_minmax(340px,390px)]")}>
                <TopicList className={cn("[grid-area:list]", focus ? "hidden" : !listOpen && "lg:hidden")} activeId={topicId} scenario={scenario} stepIndex={stepIndex} onTopic={(id) => selectTopic(id)} onStep={(i) => selectTopic(topicId, i)} />

                <section className="flex min-h-0 min-w-0 flex-col border-lab-border bg-lab-scene [grid-area:scene] lg:border-x">
                  <div className="flex items-center gap-3 border-b border-lab-border px-3 py-1.5">
                    <StepProgress i={stepIndex} total={steps.length} className="w-[min(46%,260px)] shrink-0" />
                    <span className="min-w-0 truncate font-body text-[13px] font-medium text-lab-text">{step ? step.title : "Overview"}</span>
                    {reduced && <span className="ml-auto shrink-0 rounded border border-lab-border bg-lab-panel px-2 py-0.5 text-[10px] text-lab-muted">reduced motion: step mode</span>}
                  </div>
                  {/* the step in one plain sentence, right above the picture (desktop shows it first in the panel beside it) */}
                  {step?.simple && (
                    <p className="border-b border-lab-border px-3 py-1.5 font-body text-[14px] font-medium leading-snug text-lab-text sm:text-[15px] lg:hidden" style={{ background: toneFill("cyan", 6) }}>
                      {step.simple}
                    </p>
                  )}
                  <div className="lab-toy relative h-[min(62vh,440px)] min-h-[300px] lg:h-auto lg:min-h-[240px] lg:flex-1">
                    {!scenario ? (
                      <div className="grid h-full place-items-center text-xs text-lab-muted">loading {meta.title.toLowerCase()}…</div>
                    ) : view === "sequence" ? (
                      <SequenceView scenario={scenario} stepIndex={stepIndex} onStep={(i) => selectTopic(topicId, i)} />
                    ) : showStage && step?.stage ? (
                      <StageView stage={step.stage} animate={animate} speed={speed} runKey={runKey} scenarioId={scenario.id} />
                    ) : (
                      <div className="h-full p-2 pt-4">
                        <IsoScene scenario={scenario} step={step} runKey={runKey} animate={animate} speed={speed} />
                      </div>
                    )}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {view !== "sequence" && <img src={withBase("/billu.webp")} alt="" aria-hidden className="toy-billu" />}
                    {scenario && stepIndex < 0 && view === "visual" && <StartOverlay s={scenario} onStart={start} onPlay={play} reduced={reduced} />}
                  </div>
                  <StepBar
                    titles={steps.map((x) => x.title)}
                    index={stepIndex}
                    first={-1}
                    onGo={(i) => {
                      setPlaying(false);
                      goTo(i);
                    }}
                    onNextTopic={nextMeta ? goNextTopic : undefined}
                    onAll={() => router.push(pathname)}
                  />
                </section>

                {traceOpen && <TracePanel className="[grid-area:trace]" scenario={scenario} stepIndex={stepIndex} reduced={reduced} onClose={() => setTraceOpen(false)} />}

                <RightPanel
                  className="[grid-area:panel]"
                  scenario={scenario}
                  stepIndex={stepIndex}
                  tab={tab}
                  onTab={setTab}
                  onNext={next}
                  onStart={start}
                  onStep={(i) => selectTopic(topicId, i)}
                  openQuestion={openQuestion}
                  onOpenQuestion={setOpenQuestion}
                  nextTopic={nextMeta ? { num: nextMeta.num, title: nextMeta.title } : null}
                  onNextTopic={goNextTopic}
                />
              </div>

              {askAudio && (
                <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4" role="dialog" aria-modal="true" aria-label="Play with audio or without">
                  <div className="w-full max-w-sm rounded-2xl border border-lab-border bg-lab-panel p-5 text-center">
                    <h3 className="font-display text-lg font-bold text-lab-text">How do you want to learn?</h3>
                    <p className="mt-1 text-[13px] text-lab-muted">With audio, Billu reads each step aloud, highlights the words, and moves on by itself.</p>
                    <button
                      className="mt-4 w-full rounded-lg bg-lab-accent px-4 py-2.5 text-sm font-bold text-lab-bg"
                      onClick={() => {
                        audioChoice("on");
                        setMuted(false);
                        setAskAudio(false);
                        window.setTimeout(() => play(), 0);
                      }}
                    >
                      Play with audio
                    </button>
                    <button
                      className="mt-2 w-full rounded-lg border border-lab-border px-4 py-2.5 text-sm font-semibold text-lab-text"
                      onClick={() => {
                        audioChoice("off");
                        setMuted(true);
                        setAskAudio(false);
                        window.setTimeout(() => play(), 0);
                      }}
                    >
                      Play without audio
                    </button>
                    <p className="mt-3 text-[11px] text-lab-muted">Your choice is remembered. Press Listen to turn the voice on.</p>
                  </div>
                </div>
              )}

              {paletteOpen && <CommandPalette theme={theme} onClose={() => setPaletteOpen(false)} onPick={onPalettePick} />}
            </div>
          </MotionConfig>
        </TooltipPrimitive.Provider>
      </LabModeContext.Provider>
    </LabThemeContext.Provider>
  );
}
