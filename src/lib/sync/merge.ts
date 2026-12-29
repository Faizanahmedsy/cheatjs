/**
 * Joins progress from two places without losing work.
 *
 * `base` is what this device and the account agreed on last time, `mine` is this device now and
 * `theirs` is the account now. Whatever only one side changed is taken from that side, so a reset or
 * an un-tick travels too. Only when both sides changed the same thing does a rule below pick one.
 * With an empty base (first sign in on a device) nothing is ever removed.
 */
import { MOCKS, PAPERS, QUIZ, STUDY } from "@/lib/backup";

type Obj = Record<string, unknown>;
export type Data = Record<string, unknown>;

const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : 0);
const at = (v: unknown, field: string) => (isObj(v) ? num(v[field]) : 0);

/** The same text for the same content, whatever order the keys are in. */
export function stable(v: unknown): string {
  if (v === undefined) return "u";
  if (Array.isArray(v)) return `[${v.map(stable).join(",")}]`;
  if (isObj(v)) return `{${Object.keys(v).filter((k) => v[k] !== undefined).sort().map((k) => `${JSON.stringify(k)}:${stable(v[k])}`).join(",")}}`;
  return JSON.stringify(v) ?? "u";
}
const same = (a: unknown, b: unknown) => stable(a) === stable(b);

type Pick = (a: unknown, b: unknown) => unknown;
const later = (field: string): Pick => (a, b) => (at(b, field) > at(a, field) ? b : a);
const share = (v: unknown) => (at(v, "total") ? at(v, "right") / at(v, "total") : 0);
/** Two tries of one exam paper are never mixed: the newer try wins, then the one that got further. */
const attempt: Pick = (a, b) => {
  const rank = (v: unknown) => [at(v, "startedAt"), at(v, "finishedAt"), at(v, "spentMs"), isObj(v) && Array.isArray(v.locked) ? v.locked.length : 0];
  const x = rank(a);
  const y = rank(b);
  const i = x.findIndex((n, k) => n !== y[k]);
  return i >= 0 && y[i] > x[i] ? b : a;
};

/** Records that must be taken whole from one side. */
function wholeRecord([store, field, id]: string[]): Pick | null {
  if (store === STUDY) {
    if (id !== undefined && field === "done") return (a, b) => (num(b) < num(a) ? b : a);
    if (id !== undefined && field === "marks") return later("t");
    if (id !== undefined && field === "cards") return later("due");
    if (id === undefined && (field === "last" || field === "bird")) return later("t");
  }
  if (store === QUIZ && id !== undefined) {
    if (field === "byQuestion") return later("at");
    if (field === "byTopic" || field === "byRole") return later("attempts");
  }
  if (store === PAPERS && id !== undefined) {
    if (field === "attempts") return attempt;
    if (field === "best") return (a, b) => (share(b) > share(a) ? b : a);
    if (field === "last") return later("at");
  }
  // The course sections picked last: one choice, so the newer one wins whole.
  if (store === PAPERS && id === undefined && field === "course") return later("at");
  return null;
}

/** A list of names: keep what either side added, drop what either side removed. */
function joinList(base: unknown, mine: unknown[], theirs: unknown[]): unknown[] {
  const before = new Set(Array.isArray(base) ? base : []);
  const a = new Set(mine);
  const b = new Set(theirs);
  return [...new Set([...mine, ...theirs])].filter((x) => !before.has(x) || (a.has(x) && b.has(x)));
}

const byTime = (list: unknown): Obj => Object.fromEntries((Array.isArray(list) ? list : []).filter(isObj).map((m) => [String(num(m.at)), m]));

export function merge(base: unknown, mine: unknown, theirs: unknown, path: string[] = []): unknown {
  if (same(mine, theirs)) return mine;
  if (same(mine, base)) return theirs;
  if (same(theirs, base)) return mine;

  // Mock interviews are a short list of results, told apart by their time.
  if (path.length === 1 && path[0] === MOCKS) {
    const all = merge(byTime(base), byTime(mine), byTime(theirs), ["mocks-by-time"]) as Obj;
    return Object.values(all).sort((x, y) => at(y, "at") - at(x, "at")).slice(0, 20);
  }

  const pick = wholeRecord(path);
  // Changed on both sides and missing on one: it was removed there but used here, so keep it.
  if (pick) return mine === undefined ? theirs : theirs === undefined ? mine : pick(mine, theirs);

  // A whole group missing on one side counts as empty, so its items are judged one by one.
  if (isObj(base)) {
    mine ??= {};
    theirs ??= {};
  }
  if (isObj(mine) && isObj(theirs)) {
    const out: Obj = {};
    for (const k of new Set([...Object.keys(mine), ...Object.keys(theirs)])) {
      const v = merge(isObj(base) ? base[k] : undefined, mine[k], theirs[k], [...path, k]);
      if (v !== undefined) out[k] = v;
    }
    return out;
  }
  if (Array.isArray(base)) {
    mine ??= [];
    theirs ??= [];
  }
  if (Array.isArray(mine) && Array.isArray(theirs)) return joinList(base, mine, theirs);
  return mine ?? theirs;
}

export const mergeData = (base: Data, mine: Data, theirs: Data) => merge(base, mine, theirs) as Data;
