"use client";

/**
 * "Billu Toy Town" versions of the lab's most common centre visuals, matching the DSA / AWS Deep Dive:
 * chunky blocks with an ink outline and a solid drop "depth", big rounded type, things that pop in one by one.
 * Colours come from the .lab-toy palette, so the same drawing works on warm paper (day) and green-black (night).
 * Kinds without a toy version fall back to the normal VizView inside a toy frame.
 */
import { motion } from "framer-motion";
import type { BarsViz, StackViz, TableViz, TokensViz, Tone, Viz } from "../engine/types";
import { toneVar } from "../engine/tones";
import { VizView } from "./VizView";

const pop = (animate: boolean, speed: number, i: number, base = 0.15) => ({
  initial: animate ? { opacity: 0, y: 14, scale: 0.9 } : false,
  animate: { opacity: 1, y: 0, scale: 1 },
  transition: { type: "spring" as const, stiffness: 260, damping: 20, delay: animate ? (base + i * 0.12) / speed : 0 },
});

const fmt = (n: number | string, f?: string) => {
  if (typeof n === "string") return n;
  switch (f) {
    case "pct":
      return `${Math.round(n * 100)}%`;
    case "fixed1":
      return String(Math.round(n * 10) / 10);
    case "fixed2":
      return n.toFixed(2);
    case "fixed3":
      return n.toFixed(3);
    case "fixed4":
      return n.toFixed(4);
    case "int":
      return String(Math.round(n));
    default:
      return Number.isInteger(n) ? String(n) : String(Math.round(n * 100) / 100);
  }
};

export function ToyCard({ title, caption, children, className = "" }: { title?: string; caption?: string; children: React.ReactNode; className?: string }) {
  return (
    <figure className={`toy-card rounded-[18px] p-4 sm:p-5 ${className}`}>
      {title && <figcaption className="mb-3 text-[15px] font-bold leading-tight text-lab-text sm:text-[17px]">{title}</figcaption>}
      {children}
      {caption && <p className="mt-3 text-[13px] font-semibold leading-snug text-lab-muted sm:text-[14px]">{caption}</p>}
    </figure>
  );
}

function Bars({ v, animate, speed }: { v: BarsViz; animate: boolean; speed: number }) {
  const max = v.max ?? Math.max(...v.items.map((i) => Math.abs(i.value)), 1e-9);
  return (
    <ToyCard title={v.title} caption={v.caption}>
      <div className="space-y-2.5">
        {v.items.map((it, i) => {
          const pct = Math.max(2, Math.min(100, (Math.abs(it.value) / max) * 100));
          const tone: Tone = it.tone ?? "blue";
          return (
            <div key={i} className="grid grid-cols-[minmax(80px,32%)_1fr] items-center gap-3">
              <span className="truncate text-[14px] font-bold text-lab-text sm:text-[15px]" title={it.label}>
                {it.label}
              </span>
              <div className="relative h-8">
                <motion.div
                  className="toy-block absolute inset-y-0 left-0 rounded-[9px]"
                  style={{ background: toneVar(tone) }}
                  initial={animate ? { width: 0 } : false}
                  animate={{ width: `${pct}%` }}
                  transition={{ type: "spring", stiffness: 120, damping: 18, delay: animate ? (0.2 + i * 0.15) / speed : 0 }}
                />
                <motion.span
                  className="toy-sign absolute top-1/2 -translate-y-1/2 rounded-md px-1.5 text-[13px] font-extrabold tabular-nums"
                  style={{ left: `calc(${pct}% + 8px)` }}
                  {...pop(animate, speed, i, 0.6)}
                >
                  {fmt(it.value, v.format)}
                  {it.note ? <span className="ml-1 font-semibold text-lab-muted">{it.note}</span> : null}
                </motion.span>
              </div>
            </div>
          );
        })}
      </div>
    </ToyCard>
  );
}

function Table({ v, animate, speed }: { v: TableViz; animate: boolean; speed: number }) {
  return (
    <ToyCard title={v.title} caption={v.caption}>
      <div className="overflow-x-auto">
        <table className="w-full border-separate border-spacing-y-1.5 text-[13.5px] sm:text-[15px]">
          <thead>
            <tr>
              {v.columns.map((c) => (
                <th key={c} className="px-2.5 pb-1 text-left text-[12px] font-bold uppercase tracking-wide text-lab-muted">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {v.rows.map((r, i) => {
              const hot = i === v.highlightRow;
              return (
                <motion.tr key={i} {...pop(animate, speed, i)} className={hot ? "toy-row-hot" : "toy-row"}>
                  {r.map((cell, j) => (
                    <td key={j} className={`px-2.5 py-2 font-semibold tabular-nums text-lab-text first:rounded-l-[10px] last:rounded-r-[10px] ${j === 0 ? "font-bold" : ""}`}>
                      {fmt(cell)}
                    </td>
                  ))}
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </ToyCard>
  );
}

function Stack({ v, animate, speed }: { v: StackViz; animate: boolean; speed: number }) {
  const total = v.segments.reduce((s, x) => s + Math.max(0, x.value), 0) || 1;
  return (
    <ToyCard title={v.title} caption={v.caption}>
      <div className="flex h-14 w-full gap-1.5">
        {v.segments.map((s, i) => (
          <motion.div
            key={i}
            className="toy-block grid min-w-[10px] place-items-center rounded-[10px] text-[13px] font-extrabold text-white"
            style={{ flexGrow: Math.max(0.0001, s.value / total), flexBasis: 0, background: toneVar(s.tone ?? "blue") }}
            {...pop(animate, speed, i)}
          >
            {s.value / total > 0.08 ? `${Math.round((s.value / total) * 100)}%` : ""}
          </motion.div>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
        {v.segments.map((s, i) => (
          <span key={i} className="flex items-center gap-1.5 text-[13px] font-semibold text-lab-text">
            <span className="toy-dot h-3.5 w-3.5 rounded-[4px]" style={{ background: toneVar(s.tone ?? "blue") }} />
            {s.label}
          </span>
        ))}
      </div>
    </ToyCard>
  );
}

function Tokens({ v, animate, speed }: { v: TokensViz; animate: boolean; speed: number }) {
  return (
    <ToyCard title={v.title} caption={v.caption}>
      <div className="flex flex-wrap items-end gap-2.5">
        {v.tokens.map((t, i) => (
          <motion.div key={i} className="flex flex-col items-center gap-1" {...pop(animate, speed, i)}>
            <span className="toy-block rounded-[10px] px-3 py-2 text-[17px] font-extrabold text-white" style={{ background: toneVar(t.tone ?? "blue") }}>
              {t.text.replace(/^ /, "␣")}
            </span>
            {t.id !== undefined && <span className="toy-sign rounded-md px-1.5 text-[12px] font-extrabold tabular-nums">{t.id}</span>}
            {t.note && <span className="text-[11px] font-semibold text-lab-muted">{t.note}</span>}
          </motion.div>
        ))}
      </div>
    </ToyCard>
  );
}

/** Round toy nodes joined by curved brown branches, columns popping in left to right. */
function Network({ v, animate, speed }: { v: Extract<Viz, { kind: "nn" }>; animate: boolean; speed: number }) {
  const W = 640;
  const H = 300;
  const cols = v.layers.length;
  const x = (l: number) => 60 + (l * (W - 120)) / Math.max(1, cols - 1);
  const y = (l: number, i: number) => H / 2 + (i - (v.layers[l] - 1) / 2) * Math.min(56, (H - 80) / Math.max(1, v.layers[l] - 1));
  const tones: Tone[] = ["blue", "amber", "violet", "green"];
  const toneOf = (l: number) => (l === 0 ? "blue" : l === cols - 1 ? "green" : tones[1 + ((l - 1) % 2)]);
  return (
    <ToyCard title={v.title} caption={v.caption}>
      <svg viewBox={`0 0 ${W} ${H + 30}`} className="h-auto w-full">
        {v.layers.slice(0, -1).map((n, l) =>
          Array.from({ length: n }).flatMap((_, i) =>
            Array.from({ length: v.layers[l + 1] }).map((__, j) => {
              const x1 = x(l), y1 = y(l, i), x2 = x(l + 1), y2 = y(l + 1, j);
              const mx = (x1 + x2) / 2;
              return (
                <motion.path
                  key={`${l}-${i}-${j}`}
                  d={`M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`}
                  fill="none"
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  className="toy-branch"
                  initial={animate ? { pathLength: 0, opacity: 0 } : false}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: animate ? 0.6 / speed : 0, delay: animate ? (0.3 + l * 0.6) / speed : 0 }}
                />
              );
            }),
          ),
        )}
        {v.layers.map((n, l) =>
          Array.from({ length: n }).map((_, i) => (
            <motion.g key={`n${l}-${i}`} {...pop(animate, speed, l * 3 + i * 0.3, 0.1)}>
              <circle cx={x(l)} cy={y(l, i) + 4} r={19} className="toy-depth" />
              <circle cx={x(l)} cy={y(l, i)} r={19} strokeWidth={3} className="toy-node" style={{ fill: toneVar(toneOf(l)) }} />
              <circle cx={x(l) - 6} cy={y(l, i) - 6} r={5} fill="#fff" opacity={0.35} />
            </motion.g>
          )),
        )}
        {(v.layerNames ?? []).map((name, l) => (
          <text key={name + l} x={x(l)} y={H + 22} textAnchor="middle" className="fill-[var(--lab-text)] text-[15px] font-bold">
            {name}
          </text>
        ))}
      </svg>
    </ToyCard>
  );
}

export function ToyViz({ viz, animate, speed }: { viz: Viz; animate: boolean; speed: number }) {
  switch (viz.kind) {
    case "bars":
      return <Bars v={viz} animate={animate} speed={speed} />;
    case "table":
      return <Table v={viz} animate={animate} speed={speed} />;
    case "stack":
      return <Stack v={viz} animate={animate} speed={speed} />;
    case "tokens":
      return <Tokens v={viz} animate={animate} speed={speed} />;
    case "nn":
      return <Network v={viz} animate={animate} speed={speed} />;
    default:
      return (
        <div className="toy-wrap">
          <VizView viz={viz} big />
        </div>
      );
  }
}
