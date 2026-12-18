"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import "@fontsource/baloo-2/600.css";
import "@fontsource/baloo-2/700.css";

/*
 * A small step-through picture for System Design lessons, in the Billu Toy Town look
 * (warm paper, ink outlines, chunky blocks). A scene is plain data: boxes, lines and
 * steps. Each step lights some boxes, can break some, and can send a request "packet"
 * along a path of boxes. New lessons add a scene in scenes.ts; no new drawing code.
 */

export type SceneBox = {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  sub?: string;
  /** "frame" = a big container drawn behind its children; "sign" = a small amber label. */
  kind?: "box" | "frame" | "sign";
};

export type SceneStep = {
  /** One plain sentence: what is happening in this picture. */
  text: string;
  /** Boxes to light up. */
  focus?: string[];
  /** Boxes that have failed. */
  broken?: string[];
  /** Box ids the request travels through, in order. */
  packet?: string[];
  /** Colour of the packet: request going out, or answer coming back. */
  packetKind?: "request" | "response";
};

export type Scene = {
  title: string;
  width: number;
  height: number;
  boxes: SceneBox[];
  lines?: [string, string][];
  steps: SceneStep[];
  /** A taller layout for phones: same boxes, new positions, so the text stays readable. */
  phone?: { width: number; height: number; at: Record<string, [number, number, number, number]> };
};

/** True on narrow screens, where the wide picture would shrink its words too small. */
function useNarrow(): boolean {
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 640px)");
    const update = () => setNarrow(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return narrow;
}

const INK = "#1B2A22";
const PAPER = "#FFF6E5";
const FACE = "#FFFBF2";
const DEPTH = "#C9B48D";
const FOCUS = "#FFC98F";
const FOCUS_DEPTH = "#C77F3F";
const BROKEN = "#F2B5AB";
const BROKEN_DEPTH = "#B9695C";
const AMBER = "#E8A33D";
const TERRA = "#B8432A";
const GREEN = "#1E6B45";

function centre(b: SceneBox) {
  return { x: b.x + b.w / 2, y: b.y + b.h / 2 };
}

export function StepScene({ scene: wide }: { scene: Scene }) {
  const narrow = useNarrow();
  const scene: Scene =
    narrow && wide.phone
      ? {
          ...wide,
          width: wide.phone.width,
          height: wide.phone.height,
          boxes: wide.boxes.map((b) => {
            const p = wide.phone!.at[b.id];
            return p ? { ...b, x: p[0], y: p[1], w: p[2], h: p[3] } : b;
          }),
        }
      : wide;
  const [at, setAt] = useState(0);
  const step = scene.steps[at];
  const byId = new Map(scene.boxes.map((b) => [b.id, b]));
  const focus = new Set(step.focus ?? []);
  const broken = new Set(step.broken ?? []);
  const path = (step.packet ?? []).map((id) => byId.get(id)).filter(Boolean).map((b) => centre(b as SceneBox));
  const last = scene.steps.length - 1;

  return (
    <figure className="not-prose my-8 overflow-hidden rounded-2xl border-[3px]" style={{ borderColor: INK, background: PAPER, boxShadow: `0 6px 0 ${INK}` }}>
      <figcaption className="flex items-center justify-between gap-3 border-b-[3px] px-4 py-2" style={{ borderColor: INK, fontFamily: "'Baloo 2', sans-serif" }}>
        <span className="text-[15px] font-bold" style={{ color: INK }}>{scene.title}</span>
        <span className="rounded-full px-2.5 py-0.5 text-xs font-bold" style={{ background: AMBER, color: INK }}>
          Step {at + 1} of {scene.steps.length}
        </span>
      </figcaption>

      {/* The sentence sits above the picture so it is read first, on phones too */}
      <p aria-live="polite" className="min-h-[3.5rem] px-4 pt-3 text-[15px] font-semibold leading-snug" style={{ color: INK, fontFamily: "'Baloo 2', sans-serif" }}>
        {step.text}
      </p>

      <div className="overflow-x-auto px-2 pb-2">
        <svg viewBox={`0 0 ${scene.width} ${scene.height}`} role="img" aria-label={`${scene.title}. ${step.text}`} className={narrow && wide.phone ? "block w-full" : "block w-full min-w-[560px]"} style={{ fontFamily: "'Baloo 2', sans-serif" }}>
          {(scene.lines ?? []).map(([a, b]) => {
            const A = byId.get(a);
            const B = byId.get(b);
            if (!A || !B) return null;
            const p = centre(A);
            const q = centre(B);
            return <line key={`${a}-${b}`} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={INK} strokeWidth={2.5} strokeDasharray="7 7" className="toy-march" />;
          })}

          {scene.boxes.map((b) => {
            const lit = focus.has(b.id);
            const bad = broken.has(b.id);
            if (b.kind === "frame") {
              return (
                <g key={b.id}>
                  <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={18} fill={lit ? "#FFE9C9" : "#F6ECD6"} stroke={INK} strokeWidth={3} />
                  <text x={b.x + 16} y={b.y + b.h - 14} fontSize={14} fontWeight={700} fill={INK}>{b.label}</text>
                  {b.sub ? <text x={b.x + b.w - 16} y={b.y + b.h - 14} fontSize={12} fontWeight={600} fill="#6B604E" textAnchor="end">{b.sub}</text> : null}
                </g>
              );
            }
            if (b.kind === "sign") {
              return (
                <g key={b.id}>
                  <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={8} fill={lit ? TERRA : AMBER} stroke={INK} strokeWidth={2.5} />
                  <text x={b.x + b.w / 2} y={b.y + b.h / 2 + 5} fontSize={14} fontWeight={700} fill={lit ? "#FFFFFF" : INK} textAnchor="middle">{b.label}</text>
                </g>
              );
            }
            const face = bad ? BROKEN : lit ? FOCUS : FACE;
            const depth = bad ? BROKEN_DEPTH : lit ? FOCUS_DEPTH : DEPTH;
            return (
              <motion.g key={b.id} animate={{ y: lit ? -3 : 0 }} transition={{ type: "spring", stiffness: 220, damping: 18 }}>
                <rect x={b.x} y={b.y + 5} width={b.w} height={b.h} rx={12} fill={depth} stroke={INK} strokeWidth={2.5} />
                <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={12} fill={face} stroke={bad ? "#A32B1B" : INK} strokeWidth={2.5} />
                <text x={b.x + b.w / 2} y={b.y + (b.sub ? b.h / 2 - 2 : b.h / 2 + 6)} fontSize={16} fontWeight={700} fill={bad ? "#6E1408" : INK} textAnchor="middle">{b.label}</text>
                {b.sub ? <text x={b.x + b.w / 2} y={b.y + b.h / 2 + 17} fontSize={12.5} fontWeight={600} fill={bad ? "#6E1408" : "#5C5444"} textAnchor="middle">{b.sub}</text> : null}
                {bad ? <text x={b.x + b.w - 14} y={b.y + 20} fontSize={18} fontWeight={800} fill="#A32B1B" textAnchor="middle">✕</text> : null}
              </motion.g>
            );
          })}

          {path.length > 1 ? (
            <motion.circle
              key={`packet-${at}`}
              r={11}
              fill={step.packetKind === "response" ? GREEN : TERRA}
              stroke={INK}
              strokeWidth={2.5}
              initial={{ cx: path[0].x, cy: path[0].y }}
              animate={{ cx: path.map((p) => p.x), cy: path.map((p) => p.y) }}
              transition={{ duration: 0.9 * (path.length - 1), ease: "easeInOut", repeat: Infinity, repeatDelay: 0.8 }}
            />
          ) : null}
        </svg>
      </div>

      <div className="flex items-center justify-between gap-3 border-t-[3px] px-4 py-3" style={{ borderColor: INK, fontFamily: "'Baloo 2', sans-serif" }}>
        <button
          type="button"
          onClick={() => setAt((n) => Math.max(0, n - 1))}
          disabled={at === 0}
          className="rounded-xl border-[2.5px] px-4 py-1.5 text-sm font-bold disabled:opacity-40"
          style={{ borderColor: INK, background: FACE, color: INK, boxShadow: `0 3px 0 ${INK}` }}
        >
          Back
        </button>
        <div className="flex gap-1.5" aria-hidden>
          {scene.steps.map((_, i) => (
            <button key={i} type="button" tabIndex={-1} onClick={() => setAt(i)} className="h-2.5 w-2.5 rounded-full border-2" style={{ borderColor: INK, background: i === at ? TERRA : i < at ? AMBER : FACE }} />
          ))}
        </div>
        <button
          type="button"
          onClick={() => setAt((n) => (n === last ? 0 : n + 1))}
          className="rounded-xl border-[2.5px] px-4 py-1.5 text-sm font-bold"
          style={{ borderColor: INK, background: at === last ? AMBER : TERRA, color: at === last ? INK : "#FFFFFF", boxShadow: `0 3px 0 ${INK}` }}
        >
          {at === last ? "Start again" : "Next"}
        </button>
      </div>
    </figure>
  );
}
