"use client";

import { motion } from "framer-motion";
import type { PictureStage as PictureSpec } from "../engine/types";
import { toneFill, toneVar } from "../engine/tones";
import type { StageProps } from "./common";

const CW = 176;
const CH = 150;
const GX = 236;
const GY = 215;

/** Wrap a label into at most two lines of about `n` characters. */
function wrap(text: string, n: number): string[] {
  if (text.length <= n) return [text];
  const words = text.split(" ");
  const a: string[] = [];
  let line = "";
  for (const w of words) {
    if ((line + " " + w).trim().length > n && line) {
      a.push(line);
      line = w;
    } else line = (line + " " + w).trim();
  }
  a.push(line);
  return a.slice(0, 4);
}

/**
 * A toy-town picture: chunky blocks with a big emoji, a plain label and arrows
 * with a moving dot. Meant to be understood at a glance, no reading needed.
 */
export default function PictureStage({ stage, animate, speed }: StageProps<PictureSpec>) {
  const n = stage.nodes.length;
  const cols = stage.cols ?? (n <= 3 ? n : n === 4 ? 2 : Math.ceil(n / 2));
  const rows = Math.ceil(n / cols);
  const W = Math.max(cols * GX + 40, 640);
  const noteLines = stage.note ? wrap(stage.note, Math.floor((W - 160) / 11)) : [];
  const noteH = noteLines.length * 26 + 22;
  const H = rows * GY + (stage.note ? noteH + 40 : 30);
  const offX = (W - cols * GX - 40) / 2;
  const at = new Map(stage.nodes.map((nd, i) => [nd.id, { x: offX + 20 + (i % cols) * GX + GX / 2, y: 20 + Math.floor(i / cols) * GY + GY / 2 - 6 }]));
  const dur = (s: number) => (animate ? s / speed : 0);

  /** Point where the line from a (centre) towards b leaves the block's edge. */
  const edge = (a: { x: number; y: number }, b: { x: number; y: number }, pad: number) => {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const k = Math.min(Math.abs(dx) > 0 ? (CW / 2 + pad) / Math.abs(dx) : Infinity, Math.abs(dy) > 0 ? (CH / 2 + pad) / Math.abs(dy) : Infinity);
    return { x: a.x + dx * k, y: a.y + dy * k };
  };

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full" preserveAspectRatio="xMidYMid meet" role="img" aria-label={stage.note ?? stage.nodes.map((x) => x.label).join(", ")} style={{ fontFamily: "'Baloo 2', ui-rounded, system-ui, sans-serif" }}>
      <defs>
        <marker id="pic-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill="var(--toy-ink)" />
        </marker>
      </defs>

      {stage.links.map((l, i) => {
        const a = at.get(l.from);
        const b = at.get(l.to);
        if (!a || !b) return null;
        const p1 = edge(a, b, 10);
        const p2 = edge(b, a, 16);
        const mx = (p1.x + p2.x) / 2;
        const my = (p1.y + p2.y) / 2;
        const delay = 0.3 + i * 0.35;
        return (
          <g key={`${l.from}-${l.to}-${i}`}>
            <motion.line
              x1={p1.x}
              y1={p1.y}
              x2={p2.x}
              y2={p2.y}
              stroke="var(--toy-ink)"
              strokeWidth={5}
              strokeLinecap="round"
              markerEnd="url(#pic-arrow)"
              initial={{ pathLength: animate ? 0 : 1 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: dur(0.5), delay: dur(delay) }}
            />
            {animate && (
              <motion.circle
                r={9}
                fill="#e8a33d"
                stroke="var(--toy-ink)"
                strokeWidth={3}
                initial={{ cx: p1.x, cy: p1.y, opacity: 0 }}
                animate={{ cx: [p1.x, p2.x], cy: [p1.y, p2.y], opacity: [0, 1, 1, 0] }}
                transition={{ duration: dur(1.3), delay: dur(delay + 0.5), repeat: Infinity, repeatDelay: dur(0.9), ease: "easeInOut" }}
              />
            )}
            {l.label && (
              <motion.g initial={{ opacity: animate ? 0 : 1 }} animate={{ opacity: 1 }} transition={{ duration: dur(0.3), delay: dur(delay + 0.3) }}>
                <rect x={mx - (l.label.length * 5.2 + 16)} y={my - 15} width={l.label.length * 10.4 + 32} height={30} rx={15} fill="#e8a33d" stroke="var(--toy-ink)" strokeWidth={2.5} />
                <text x={mx} y={my + 6} textAnchor="middle" fontSize={17} fontWeight={800} fill="#1b2a22">
                  {l.label}
                </text>
              </motion.g>
            )}
          </g>
        );
      })}

      {stage.nodes.map((nd, i) => {
        const c = at.get(nd.id)!;
        const tone = nd.tone ?? "blue";
        const lines = wrap(nd.label, 15);
        return (
          <motion.g
            key={nd.id}
            initial={{ opacity: animate ? 0 : 1, y: animate ? 14 : 0 }}
            animate={{ opacity: 1, y: nd.hot && animate ? [0, -6, 0] : 0 }}
            transition={nd.hot && animate ? { y: { duration: dur(1.8), repeat: Infinity, ease: "easeInOut" }, opacity: { duration: dur(0.35), delay: dur(i * 0.12) } } : { duration: dur(0.35), delay: dur(i * 0.12) }}
          >
            {nd.hot && <rect x={c.x - CW / 2 - 8} y={c.y - CH / 2 - 8} width={CW + 16} height={CH + 16} rx={34} fill="none" stroke={toneVar(tone)} strokeWidth={5} strokeDasharray="2 12" strokeLinecap="round" />}
            <rect x={c.x - CW / 2} y={c.y - CH / 2 + 8} width={CW} height={CH} rx={26} fill="var(--toy-depth)" />
            <rect x={c.x - CW / 2} y={c.y - CH / 2} width={CW} height={CH} rx={26} fill="var(--toy-paper)" stroke="var(--toy-ink)" strokeWidth={4} />
            <circle cx={c.x} cy={c.y - 28} r={38} fill={toneFill(tone, 32)} stroke="var(--toy-ink)" strokeWidth={3} />
            <text x={c.x} y={c.y - 14} textAnchor="middle" fontSize={44} style={{ fontFamily: "'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif" }}>
              {nd.icon}
            </text>
            {lines.map((t, k) => (
              <text key={k} x={c.x} y={c.y + 36 + k * 21 - (lines.length - 1) * 7} textAnchor="middle" fontSize={20} fontWeight={800} fill="var(--lab-text)">
                {t}
              </text>
            ))}
            {nd.sub && (
              <text x={c.x} y={c.y + 36 + lines.length * 21 - (lines.length - 1) * 7} textAnchor="middle" fontSize={14} fontWeight={600} fill="var(--lab-muted)">
                {nd.sub.length > 24 ? nd.sub.slice(0, 23) + "…" : nd.sub}
              </text>
            )}
            {nd.tag && (
              <g>
                <rect x={c.x + CW / 2 - 40} y={c.y - CH / 2 - 14} width={64} height={30} rx={15} fill={toneVar(tone)} stroke="var(--toy-ink)" strokeWidth={2.5} />
                <text x={c.x + CW / 2 - 8} y={c.y - CH / 2 + 7} textAnchor="middle" fontSize={16} fontWeight={800} fill="#fffaf0">
                  {nd.tag}
                </text>
              </g>
            )}
          </motion.g>
        );
      })}

      {stage.note && (
        <g>
          <rect x={90} y={H - noteH - 18} width={W - 180} height={noteH} rx={24} fill="#e8a33d" stroke="var(--toy-ink)" strokeWidth={3} />
          {noteLines.map((t, k) => (
            <text key={k} x={W / 2} y={H - noteH - 18 + 33 + k * 26} textAnchor="middle" fontSize={21} fontWeight={800} fill="#1b2a22">
              {t}
            </text>
          ))}
        </g>
      )}
    </svg>
  );
}
