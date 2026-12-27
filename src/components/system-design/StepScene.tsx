"use client";

import { TOY } from "@/lib/toy";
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
  /** Not drawn until a step lists it in `show`. */
  hiddenAtStart?: boolean;
};

export type PacketKind = "request" | "response" | "fail";
export type ScenePacket = { path: string[]; kind?: PacketKind };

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
  packetKind?: PacketKind;
  /** Several packets at once (a load balancer spreading traffic, fan-out). */
  packets?: ScenePacket[];
  /** Boxes that appear in this step (stay until hidden). */
  show?: string[];
  /** Boxes that disappear from this step on. */
  hide?: string[];
  /** A small badge on a box for this step only: a count, a token number, "HIT". */
  badges?: Record<string, string>;
  /** New label or sub-label for a box from this step on (v1 to v2, row values). */
  labels?: Record<string, { label?: string; sub?: string }>;
  /** Lines to highlight in this step. */
  lineFocus?: [string, string][];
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

const INK = TOY.ink;
const EDGE = TOY.edge;
const PAPER = TOY.paper;
const FACE = TOY.face;
const DEPTH = TOY.faceDepth;
const FOCUS = TOY.focus;
const FOCUS_DEPTH = TOY.focusDepth;
const BROKEN = TOY.bad;
const BROKEN_DEPTH = TOY.badDepth;
const AMBER = TOY.amber;
const TERRA = TOY.hot;
const GREEN = TOY.green;

function centre(b: SceneBox) {
  return { x: b.x + b.w / 2, y: b.y + b.h / 2 };
}

/**
 * A scene without a hand-made phone layout gets one automatically: boxes flow in
 * two columns in the order they are listed. Scenes with frames need their own layout.
 */
function withAutoPhone(scene: Scene): Scene {
  if (scene.phone || scene.boxes.some((b) => b.kind === "frame")) return scene;
  const at: Record<string, [number, number, number, number]> = {};
  let col = 0;
  let y = 14;
  for (const b of scene.boxes) {
    if (b.kind === "sign") {
      if (col === 1) { col = 0; y += 82; }
      at[b.id] = [60, y, 280, 34];
      y += 52;
      continue;
    }
    at[b.id] = [col === 0 ? 14 : 206, y, 180, 64];
    if (col === 1) { col = 0; y += 82; } else col = 1;
  }
  if (col === 1) y += 82;
  return { ...scene, phone: { width: 400, height: y + 6, at } };
}

export function StepScene({ scene: raw }: { scene: Scene }) {
  const narrow = useNarrow();
  const wide = withAutoPhone(raw);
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
  // Visibility and labels build up step by step, so going back replays them correctly.
  const hidden = new Set(scene.boxes.filter((b) => b.hiddenAtStart).map((b) => b.id));
  const labelOf: Record<string, { label?: string; sub?: string }> = {};
  for (let i = 0; i <= at; i++) {
    const st = scene.steps[i];
    (st.show ?? []).forEach((id) => hidden.delete(id));
    (st.hide ?? []).forEach((id) => hidden.add(id));
    Object.entries(st.labels ?? {}).forEach(([id, v]) => (labelOf[id] = { ...labelOf[id], ...v }));
  }
  const byId = new Map(scene.boxes.map((b) => [b.id, b]));
  const lineLit = new Set((step.lineFocus ?? []).map(([a, b]) => `${a}-${b}`));
  const packets: ScenePacket[] = step.packets ?? (step.packet ? [{ path: step.packet, kind: step.packetKind }] : []);
  const focus = new Set(step.focus ?? []);
  const broken = new Set(step.broken ?? []);
  const last = scene.steps.length - 1;

  return (
    <figure className="not-prose my-8 overflow-hidden rounded-2xl border-[3px]" style={{ borderColor: EDGE, background: PAPER, boxShadow: `0 6px 0 ${TOY.drop}` }}>
      <figcaption className="flex items-center justify-between gap-3 border-b-[3px] px-4 py-2" style={{ borderColor: EDGE, fontFamily: "'Baloo 2', sans-serif" }}>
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
            if (!A || !B || hidden.has(a) || hidden.has(b)) return null;
            const p = centre(A);
            const q = centre(B);
            const hot = lineLit.has(`${a}-${b}`) || lineLit.has(`${b}-${a}`);
            return <line key={`${a}-${b}`} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={hot ? TOY.hotLine : INK} strokeWidth={hot ? 4.5 : 2.5} strokeDasharray={hot ? undefined : "7 7"} className={hot ? undefined : "toy-march"} />;
          })}

          {scene.boxes.filter((b) => !hidden.has(b.id)).map((raw) => {
            const b: SceneBox = { ...raw, ...(labelOf[raw.id] ?? {}) };
            const badge = step.badges?.[b.id];
            const lit = focus.has(b.id);
            const bad = broken.has(b.id);
            if (b.kind === "frame") {
              return (
                <g key={b.id}>
                  <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={18} fill={lit ? TOY.zoneLit : TOY.zone} stroke={INK} strokeWidth={3} />
                  <text x={b.x + 16} y={b.y + b.h - 14} fontSize={14} fontWeight={700} fill={INK}>{b.label}</text>
                  {b.sub ? <text x={b.x + b.w - 16} y={b.y + b.h - 14} fontSize={12} fontWeight={600} fill={TOY.dimInk} textAnchor="end">{b.sub}</text> : null}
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
                <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={12} fill={face} stroke={bad ? TOY.badLine : INK} strokeWidth={2.5} />
                <text x={b.x + b.w / 2} y={b.y + (b.sub ? b.h / 2 - 2 : b.h / 2 + 6)} fontSize={16} fontWeight={700} fill={bad ? TOY.badInk : INK} textAnchor="middle">{b.label}</text>
                {b.sub ? <text x={b.x + b.w / 2} y={b.y + b.h / 2 + 17} fontSize={12.5} fontWeight={600} fill={bad ? TOY.badInk : TOY.sub} textAnchor="middle">{b.sub}</text> : null}
                {bad ? <text x={b.x + b.w - 14} y={b.y + 20} fontSize={18} fontWeight={800} fill={TOY.badLine} textAnchor="middle">✕</text> : null}
                {badge ? (
                  <g>
                    {(() => {
                      const bw = Math.min(Math.max(30, badge.length * 8 + 16), scene.width - 8);
                      const bx = Math.max(4, Math.min(b.x + b.w - bw + 8, scene.width - bw - 4));
                      return (
                        <>
                          <rect x={bx} y={b.y - 12} width={bw} height={24} rx={12} fill={GREEN} stroke={INK} strokeWidth={2.5} />
                          <text x={bx + bw / 2} y={b.y + 5} fontSize={13} fontWeight={800} fill="#FFFFFF" textAnchor="middle">{badge}</text>
                        </>
                      );
                    })()}
                  </g>
                ) : null}
              </motion.g>
            );
          })}

          {packets.map((pk, k) => {
            const pts = pk.path.map((id) => byId.get(id)).filter(Boolean).map((b) => centre(b as SceneBox));
            if (pts.length < 2) return null;
            const kind = pk.kind ?? "request";
            const fill = kind === "response" ? GREEN : kind === "fail" ? TOY.fail : TERRA;
            const end = pts[pts.length - 1];
            return (
              <g key={`packet-${at}-${k}`}>
                <motion.circle
                  r={11}
                  fill={fill}
                  stroke={INK}
                  strokeWidth={2.5}
                  initial={{ cx: pts[0].x, cy: pts[0].y }}
                  animate={{ cx: pts.map((p) => p.x), cy: pts.map((p) => p.y) }}
                  transition={{ duration: 0.9 * (pts.length - 1), ease: "easeInOut", repeat: Infinity, repeatDelay: 0.8, delay: k * 0.25 }}
                />
                {kind === "fail" ? <text x={end.x + 16} y={end.y - 10} fontSize={20} fontWeight={800} fill={TOY.badLine}>✕</text> : null}
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex items-center justify-between gap-3 border-t-[3px] px-4 py-3" style={{ borderColor: EDGE, fontFamily: "'Baloo 2', sans-serif" }}>
        <button
          type="button"
          onClick={() => setAt((n) => Math.max(0, n - 1))}
          disabled={at === 0}
          className="rounded-xl border-[2.5px] px-4 py-1.5 text-sm font-bold disabled:opacity-40"
          style={{ borderColor: EDGE, background: FACE, color: INK, boxShadow: `0 3px 0 ${TOY.drop}` }}
        >
          Back
        </button>
        <div className="flex gap-1.5" aria-hidden>
          {scene.steps.map((_, i) => (
            <button key={i} type="button" tabIndex={-1} onClick={() => setAt(i)} className="h-2.5 w-2.5 rounded-full border-2" style={{ borderColor: EDGE, background: i === at ? TERRA : i < at ? AMBER : FACE }} />
          ))}
        </div>
        <button
          type="button"
          onClick={() => setAt((n) => (n === last ? 0 : n + 1))}
          className="rounded-xl border-[2.5px] px-4 py-1.5 text-sm font-bold"
          style={{ borderColor: EDGE, background: at === last ? AMBER : TERRA, color: at === last ? INK : "#FFFFFF", boxShadow: `0 3px 0 ${TOY.drop}` }}
        >
          {at === last ? "Start again" : "Next"}
        </button>
      </div>
    </figure>
  );
}
