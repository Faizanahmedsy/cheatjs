"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Check, ChevronDown, RotateCcw, Shuffle, X } from "lucide-react";
import type { Card, Unit } from "@/lib/flashcards";
import { CARD_TRACKS } from "@/lib/card-tracks";
import { useStudy } from "@/lib/study";
import { cn } from "@/lib/utils";

type Mode = "cards" | "quiz";
type Scope = "due" | "weak" | "all";

const KIND_LABEL: Record<Card["kind"], string> = {
  visual: "Interview question",
  term: "Term",
  exam: "Exam clue",
  qa: "Exam question",
  topic: "Concept",
  trap: "Traps",
};

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Short rounds are easier to finish. Cards that are due come first, then new ones. */
const ROUND = 20;
function makeRound(pool: Card[], states: Record<string, { due: number }>): string[] {
  const seen = pool.filter((c) => states[c.id]).sort((a, b) => states[a.id].due - states[b.id].due);
  const fresh = shuffle(pool.filter((c) => !states[c.id]));
  return shuffle([...seen, ...fresh].slice(0, ROUND)).map((c) => c.id);
}

const chip = (on: boolean) =>
  cn(
    "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
    on ? "border-cyan-400 bg-cyan-400/15 text-cyan-300" : "border-slate-600 text-slate-300 hover:border-slate-400"
  );

export function FlashcardApp({ cards, units }: { cards: Card[]; units: Unit[] }) {
  const { study, grade, resetCards } = useStudy();
  const [mode, setMode] = useState<Mode>("cards");
  const [scope, setScope] = useState<Scope>("due");
  const [trackF, setTrackF] = useState<string>("all");
  const [unitF, setUnitF] = useState<string>("all");
  // ?track=dsa (from a subject's Revise tab) opens on that subject.
  useEffect(() => {
    const track = new URLSearchParams(window.location.search).get("track");
    if (CARD_TRACKS.some((t) => t.id === track)) setTrackF(track as string);
  }, []);
  const [kinds, setKinds] = useState<Set<Card["kind"]>>(new Set(["visual", "term", "exam", "topic", "trap", "qa"]));
  const [order, setOrder] = useState<string[]>([]);
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const [revealed, setRevealed] = useState(false);
  const [session, setSession] = useState({ right: 0, wrong: 0 });
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);

  const byId = useMemo(() => new Map(cards.map((c) => [c.id, c])), [cards]);

  const pool = useMemo(() => {
    const now = Date.now();
    return cards.filter((c) => {
      if (mode === "quiz" ? c.kind !== "qa" : !kinds.has(c.kind)) return false;
      if (trackF !== "all" && c.track !== trackF) return false;
      if (unitF !== "all" && `${c.track}:${c.slug}` !== unitF) return false;
      const st = study.cards[c.id];
      if (scope === "weak") return !!st?.weak;
      if (scope === "due") return !st || st.due <= now;
      return true;
    });
  }, [cards, mode, kinds, trackF, unitF, scope, study.cards]);

  // Rebuild the deck only when the filters change, not after every grade
  const poolKey = pool.map((c) => c.id).join("|");
  const filterKey = `${mode}|${scope}|${trackF}|${unitF}|${[...kinds].sort().join(",")}`;
  useEffect(() => {
    setOrder(makeRound(pool, study.cards));
    setIdx(0);
    setFlipped(false);
    setPicked([]);
    setRevealed(false);
    setSession({ right: 0, wrong: 0 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterKey, hydrated]);

  const card = order[idx] ? byId.get(order[idx]) : undefined;
  const finished = order.length > 0 && idx >= order.length;

  const next = useCallback(() => {
    setIdx((i) => i + 1);
    setFlipped(false);
    setPicked([]);
    setRevealed(false);
  }, []);

  const rate = useCallback(
    (good: boolean) => {
      if (!card) return;
      grade(card.id, good);
      setSession((s) => ({ right: s.right + (good ? 1 : 0), wrong: s.wrong + (good ? 0 : 1) }));
      next();
    },
    [card, grade, next]
  );

  useEffect(() => {
    if (mode !== "cards") return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "SELECT") return;
      if (e.key === " " || e.key === "Enter") { e.preventDefault(); setFlipped((f) => !f); }
      else if (flipped && (e.key === "ArrowLeft" || e.key === "1")) rate(false);
      else if (flipped && (e.key === "ArrowRight" || e.key === "2")) rate(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, flipped, rate]);

  const letters = card?.answer?.split(",") ?? [];
  const multi = letters.length > 1;
  const submitQuiz = () => {
    if (!card) return;
    const good = picked.length === letters.length && picked.every((p) => letters.includes(p));
    grade(card.id, good);
    setSession((s) => ({ right: s.right + (good ? 1 : 0), wrong: s.wrong + (good ? 0 : 1) }));
    setRevealed(true);
  };

  const mine = trackF === "all" ? cards : cards.filter((c) => c.track === trackF);
  const now = Date.now();
  const stats = {
    due: mine.filter((c) => (study.cards[c.id]?.due ?? Infinity) <= now).length,
    learned: mine.filter((c) => (study.cards[c.id]?.box ?? 0) >= 4).length,
    fresh: mine.filter((c) => !study.cards[c.id]).length,
  };
  const visibleUnits = units.filter((u) => trackF === "all" || u.track === trackF);
  const pickTrack = (id: string) => {
    setTrackF(id);
    setUnitF("all");
    if (!cards.some((c) => c.kind === "qa" && (id === "all" || c.track === id))) setMode("cards");
  };
  const hasQuiz = mine.some((c) => c.kind === "qa");

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 text-slate-50">
      <h1 className="font-headline text-3xl font-bold text-slate-100">Flashcards</h1>
      <p className="mt-1 text-sm text-slate-400">Cards you get wrong come back sooner. Cards you know come back after days or weeks.</p>

      <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Subject">
        {[{ id: "all", label: "All" }, ...CARD_TRACKS].map((t) => (
          <button
            key={t.id}
            type="button"
            aria-pressed={trackF === t.id}
            onClick={() => pickTrack(t.id)}
            className={cn("min-h-[44px] rounded-full border px-4 text-sm font-semibold transition-colors", trackF === t.id ? "border-orange-400 bg-orange-400 text-slate-900" : "border-slate-600 bg-slate-800 text-slate-100 hover:border-orange-400")}
          >
            {t.label}
          </button>
        ))}
      </div>
      <p className="mt-3 text-sm text-slate-400">{hydrated ? `${stats.due} to repeat today · ${stats.fresh} new · ${stats.learned} learned` : `${mine.length} cards`}</p>

      <details className="mt-3 text-sm">
        <summary className="inline-flex min-h-[40px] cursor-pointer list-none items-center gap-1.5 rounded-full border border-slate-700 px-4 text-slate-300 hover:border-slate-500 hover:text-slate-50 [&::-webkit-details-marker]:hidden">More options <ChevronDown className="h-4 w-4" aria-hidden="true" /></summary>
        <div className="mt-2 space-y-3 rounded-2xl border border-slate-700 p-4">
          <div className="flex flex-wrap gap-2">
            {(["due", "weak", "all"] as Scope[]).map((s) => (
              <button key={s} type="button" aria-pressed={scope === s} className={chip(scope === s)} onClick={() => setScope(s)}>
                {s === "due" ? "To repeat and new" : s === "weak" ? "Only the ones I got wrong" : "Every card"}
              </button>
            ))}
          </div>
          {hasQuiz ? (
            <div className="flex flex-wrap gap-2">
              <button type="button" aria-pressed={mode === "cards"} className={chip(mode === "cards")} onClick={() => setMode("cards")}>Flip cards</button>
              <button type="button" aria-pressed={mode === "quiz"} className={chip(mode === "quiz")} onClick={() => setMode("quiz")}>Multiple choice</button>
            </div>
          ) : null}
          <select aria-label="Chapter" value={unitF} onChange={(e) => setUnitF(e.target.value)} className="min-h-[40px] w-full max-w-full rounded-lg border border-slate-600 bg-slate-800 px-3 text-sm">
            <option value="all">All chapters</option>
            {visibleUnits.map((u) => <option key={`${u.track}:${u.slug}`} value={`${u.track}:${u.slug}`}>{u.trackLabel}: {u.title}</option>)}
          </select>
          {mode === "cards" ? (
            <div className="flex flex-wrap gap-2">
              {(Object.keys(KIND_LABEL) as Card["kind"][]).filter((k) => mine.some((c) => c.kind === k)).map((k) => (
                <button key={k} type="button" aria-pressed={kinds.has(k)} className={chip(kinds.has(k))} onClick={() => setKinds((prev) => { const n = new Set(prev); if (n.has(k)) n.delete(k); else n.add(k); return n; })}>
                  {KIND_LABEL[k]}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </details>

      <div className="mt-6">
        {!hydrated ? null : order.length === 0 ? (
          <div className="rounded-xl border border-slate-700 bg-slate-800/40 p-6 text-center text-slate-300">
            {scope !== "all" ? "Nothing to repeat right now. Open More options and pick “Every card” to keep going." : "No cards here. Pick another subject or chapter."}
          </div>
        ) : finished ? (
          <div className="rounded-xl border border-slate-700 bg-slate-800/40 p-6 text-center">
            <p className="text-lg font-bold text-slate-100">Round finished</p>
            <p className="mt-1 text-slate-300">{session.right} right · {session.wrong} to practise again</p>
            <div className="mt-4 flex justify-center gap-2">
              <button className={chip(true)} onClick={() => { setOrder(makeRound(pool, study.cards)); setIdx(0); setSession({ right: 0, wrong: 0 }); }}>
                <Shuffle className="mr-1 inline h-3.5 w-3.5" /> Next cards
              </button>
              <button className={chip(false)} onClick={() => setScope("weak")}>Practise weak cards</button>
            </div>
          </div>
        ) : card ? (
          <div>
            <div className="mb-2 flex items-center justify-between text-xs text-slate-400">
              <span>{idx + 1} / {order.length} · {card.unit.replace(/^(AWS SAA-C03|Generative AI):?\s*/i, "")} · {card.topic}</span>
              <span>{KIND_LABEL[card.kind]}</span>
            </div>

            {mode === "cards" ? (
              <>
                <button
                  type="button"
                  onClick={() => setFlipped((f) => !f)}
                  className="flex min-h-[14rem] w-full flex-col justify-center rounded-xl border border-slate-600 bg-slate-800 p-6 text-left shadow-lg"
                  aria-label="Flip card"
                >
                  <span className="mb-2 text-xs font-semibold uppercase tracking-wider text-cyan-400">{flipped ? "Answer" : "Question"}</span>
                  <span className="whitespace-pre-line text-lg leading-relaxed text-slate-100">{flipped ? card.back : card.front}</span>
                  {!flipped && card.options ? (
                    <span className="mt-3 block space-y-1 text-sm text-slate-300">{card.options.map((o) => <span key={o} className="block">{o}</span>)}</span>
                  ) : null}
                  {!flipped ? <span className="mt-4 text-xs text-slate-500">Tap to see the answer</span> : null}
                </button>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <button disabled={!flipped} onClick={() => rate(false)} className="flex items-center justify-center gap-2 rounded-lg border border-red-400/50 bg-red-400/10 py-3 text-sm font-semibold text-red-300 disabled:opacity-40"><X className="h-4 w-4" /> Again <span className="hidden opacity-60 md:inline">←</span></button>
                  <button disabled={!flipped} onClick={() => rate(true)} className="flex items-center justify-center gap-2 rounded-lg border border-emerald-400/50 bg-emerald-400/10 py-3 text-sm font-semibold text-emerald-300 disabled:opacity-40"><Check className="h-4 w-4" /> Got it <span className="hidden opacity-60 md:inline">→</span></button>
                </div>
              </>
            ) : (
              <div className="rounded-xl border border-slate-600 bg-slate-800 p-5">
                <p className="whitespace-pre-line text-lg text-slate-100">{card.front}</p>
                {multi ? <p className="mt-1 text-xs text-amber-300">Choose {letters.length} answers</p> : null}
                <div className="mt-4 space-y-2">
                  {card.options?.map((o) => {
                    const letter = o[0];
                    const on = picked.includes(letter);
                    const right = letters.includes(letter);
                    return (
                      <button
                        key={o}
                        disabled={revealed}
                        onClick={() => setPicked((p) => (multi ? (on ? p.filter((x) => x !== letter) : [...p, letter]) : [letter]))}
                        className={cn(
                          "w-full rounded-lg border px-3 py-2.5 text-left text-sm transition-colors",
                          revealed
                            ? right ? "border-emerald-400 bg-emerald-400/15 text-emerald-200" : on ? "border-red-400 bg-red-400/15 text-red-200" : "border-slate-700 text-slate-400"
                            : on ? "border-cyan-400 bg-cyan-400/15 text-cyan-200" : "border-slate-600 text-slate-200 hover:border-slate-400"
                        )}
                      >
                        {o}
                      </button>
                    );
                  })}
                </div>
                {revealed ? (
                  <>
                    <p className="mt-4 whitespace-pre-line text-sm text-slate-300">{card.back}</p>
                    <button onClick={next} className="mt-4 rounded-lg bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-900">Next question</button>
                  </>
                ) : (
                  <button disabled={picked.length === 0} onClick={submitQuiz} className="mt-4 rounded-lg bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-900 disabled:opacity-40">Check answer</button>
                )}
                <p className="mt-3 text-xs text-slate-500">This round: {session.right} right · {session.wrong} wrong</p>
              </div>
            )}
          </div>
        ) : null}
      </div>

      <button onClick={() => { if (confirm("Clear all flashcard progress?")) resetCards(); }} className="mt-8 inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-300">
        <RotateCcw className="h-3.5 w-3.5" /> Reset flashcard progress
      </button>
      <span className="hidden">{poolKey.length}</span>
    </main>
  );
}
