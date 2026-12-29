/**
 * Keeps this browser and the account the same. The site always reads and writes this browser;
 * this file only copies between it and the account, so everything works signed out and offline.
 */
import { KEYS } from "@/lib/backup";
import { type Data, mergeData, stable } from "./merge";

export interface User {
  uid: string;
  email: string;
  /** The name on the Google account. */
  name?: string;
}

/** What the sync needs from a cloud. Firebase in the site, a plain object in the checks. */
export interface Cloud {
  /** Reads the saved text and, in the same step, writes what `change` returns (null = write nothing). `change` may run more than once. */
  update(uid: string, change: (remote: string | null) => string | null): Promise<void>;
}

export type Box = Pick<Storage, "getItem" | "setItem" | "removeItem">;

const META = "billu-sync-v1";
/** Written when the learner deletes the account copy, so their other devices stop instead of putting it back. */
export const DELETED = "";

interface Meta {
  uid: string;
  base: Data;
}

function parse<T>(raw: string | null): T | null {
  if (raw === null) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export const readMeta = (box: Box) => parse<Meta>(box.getItem(META));

/** This browser's progress. A store that cannot be read counts as unchanged, never as removed. */
export function snapshot(box: Box, fallback: Data = {}): Data {
  const data: Data = {};
  for (const k of KEYS) {
    const raw = box.getItem(k);
    if (raw === null) continue;
    const v = parse(raw);
    if (v !== null) data[k] = v;
    else if (k in fallback) data[k] = fallback[k];
  }
  return data;
}

function apply(box: Box, data: Data): boolean {
  let changed = false;
  for (const k of KEYS) {
    const raw = box.getItem(k);
    if (data[k] === undefined) {
      if (raw === null) continue;
      box.removeItem(k);
    } else {
      if (stable(parse(raw)) === stable(data[k])) continue;
      box.setItem(k, JSON.stringify(data[k]));
    }
    changed = true;
  }
  return changed;
}

export function isDirty(box: Box): boolean {
  const meta = readMeta(box);
  return !meta || stable(snapshot(box, meta.base)) !== stable(meta.base);
}

export type SyncResult = { ok: true; changedHere: boolean } | { ok: false; deleted: true };

/** One round: join this browser with the account and leave both the same. `fresh` = the learner just signed in. */
export async function syncOnce(cloud: Cloud, box: Box, uid: string, fresh = false): Promise<SyncResult> {
  const meta = readMeta(box);
  const known = meta?.base ?? {};
  const mine = snapshot(box, known);
  let merged: Data | null = null;
  let deleted = false;

  await cloud.update(uid, (remote) => {
    const gone = remote === null || remote === DELETED;
    // Deleted from another device: stop here unless the learner is signing in again on purpose.
    deleted = remote === DELETED && !fresh && meta?.uid === uid;
    if (deleted) return null;

    // Another account was used in this browser before: only what was done since then belongs to this one.
    const otherAccount = !!meta && meta.uid !== uid;
    const base = otherAccount ? known : fresh || gone ? {} : known;
    let theirs: Data = {};
    if (!gone) {
      const file = parse<{ data?: Data }>(remote);
      // Never write over a copy that cannot be read.
      if (!file?.data) throw new Error("unreadable");
      theirs = file.data;
    }
    merged = mergeData(base, mine, theirs);
    const next = JSON.stringify({ version: 1, data: merged });
    return !gone && stable(merged) === stable(theirs) ? null : next;
  });

  if (deleted || !merged) return { ok: false, deleted: true };
  // Something may have been done here while the account was answering: keep it, it goes up next time.
  const final = mergeData(mine, snapshot(box, mine), merged);
  const changedHere = apply(box, final);
  box.setItem(META, JSON.stringify({ uid, base: merged } satisfies Meta));
  return { ok: true, changedHere };
}

export const forgetMeta = (box: Box) => box.removeItem(META);
