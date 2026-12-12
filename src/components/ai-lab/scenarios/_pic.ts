import type { PictureStage, Stage, Tone } from "../engine/types";

const T: Record<string, Tone> = { b: "blue", c: "cyan", v: "violet", a: "amber", g: "green", r: "rose", s: "slate" };

/**
 * Terse picture builder.
 * nodes: "id|🙋|Label|small text|tone|tag" joined by ";"  (tone: b c v a g r s; add * to the id to make it glow)
 * links: "from>to|label" joined by ";"
 */
export function pic(nodes: string, links = "", note?: string, cols?: number): PictureStage {
  return {
    kind: "picture",
    nodes: nodes
      .split(";")
      .map((x) => x.trim())
      .filter(Boolean)
      .map((x) => {
        let [rawId, icon, label, sub, tone, tag] = x.split("|").map((v) => v.trim());
        // "id|icon|label|tone" is allowed: a lone tone letter in the small-text slot is the tone.
        if (sub && !tone && /^[bcvagrs]$/.test(sub)) {
          tone = sub;
          sub = "";
        }
        const hot = rawId.endsWith("*");
        return { id: hot ? rawId.slice(0, -1) : rawId, icon, label, sub: sub || undefined, tone: T[tone] ?? "blue", tag: tag || undefined, hot };
      }),
    links: links
      .split(";")
      .map((x) => x.trim())
      .filter(Boolean)
      .map((x) => {
        const [pair, label] = x.split("|");
        const [from, to] = pair.split(">").map((v) => v.trim());
        return { from, to, label: label?.trim() || undefined };
      }),
    note,
    cols,
  };
}

export type Pictures = Record<string, Record<string, Stage>>;
