/**
 * The one running sync in the page: who is signed in, when it last saved, and when to sync.
 * Firebase is downloaded only on the My progress page or for someone who is already signed in.
 */
import { useSyncExternalStore } from "react";
import { FIREBASE, SIGNED_IN_FLAG } from "./config";
import { DELETED, forgetMeta, isDirty, syncOnce, type User } from "./engine";
import type { Account } from "./firebase";

export interface SyncState {
  /** Firebase is loaded and the sign in button can be pressed. */
  ready: boolean;
  user: User | null;
  busy: boolean;
  savedAt: number | null;
  note: string;
}

const START: SyncState = { ready: false, user: null, busy: false, savedAt: null, note: "" };
let state = START;
const listeners = new Set<() => void>();
const set = (next: Partial<SyncState>) => {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
};

export const useSync = () =>
  useSyncExternalStore(
    (cb) => (listeners.add(cb), () => void listeners.delete(cb)),
    () => state,
    () => START,
  );

const flag = {
  get: () => {
    try {
      return localStorage.getItem(SIGNED_IN_FLAG) === "1";
    } catch {
      return false;
    }
  },
  set: (on: boolean) => {
    try {
      if (on) localStorage.setItem(SIGNED_IN_FLAG, "1");
      else localStorage.removeItem(SIGNED_IN_FLAG);
    } catch {}
  },
};
export const isSignedInHere = () => flag.get();

let account: Account | null = null;
let starting: Promise<Account> | null = null;
let queue: Promise<unknown> = Promise.resolve();
/** While the account is being deleted nothing may write it back. */
let paused = false;

/** One sync at a time. */
function sync(fresh = false) {
  const run = async () => {
    const user = state.user;
    if (!account || !user || paused || !flag.get()) return;
    set({ busy: true });
    try {
      const result = await syncOnce(account, localStorage, user.uid, fresh);
      if (!result.ok) {
        await stop();
        set({ note: "Your account copy was deleted on another device, so sync is off here." });
        return;
      }
      if (result.changedHere) for (const name of ["cheatjs-study-change", "viz-progress", "billu-sync"]) window.dispatchEvent(new Event(name));
      set({ savedAt: Date.now(), note: "" });
    } catch {
      set({ note: navigator.onLine ? "Could not reach your account. It will try again." : "You are offline. It will sync when you are back." });
    } finally {
      set({ busy: false });
    }
  };
  return (queue = queue.then(run, run));
}

async function stop() {
  flag.set(false);
  await account?.signOut();
  set({ user: null, savedAt: null });
}

export function startSync(): Promise<Account> | null {
  if (!FIREBASE || typeof window === "undefined") return null;
  starting ??= import("./firebase").then(({ connect }) => {
    account = connect();
    account.onUser((user) => {
      // A sign in that is not finished yet has no flag: signIn() below handles that one.
      const signedIn = flag.get() ? user : null;
      set({ ready: true, user: signedIn });
      if (signedIn) void sync();
    });
    const whenChanged = () => {
      if (state.user && !state.busy && isDirty(localStorage)) void sync();
    };
    window.setInterval(whenChanged, 10_000);
    window.addEventListener("online", () => void sync());
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") whenChanged();
      else if (Date.now() - (state.savedAt ?? 0) > 60_000) void sync();
    });
    return account;
  });
  starting.catch(() => {
    starting = null;
    set({ note: "Sign in could not load. Check your internet and reload the page." });
  });
  return starting;
}

const closed = (e: unknown) => /popup-closed|cancelled-popup|user-cancelled/.test(String((e as { code?: string })?.code));

/** Call from a click, after startSync has loaded, or the browser blocks Google's window. */
export async function signIn() {
  if (!account) return;
  set({ note: "" });
  try {
    const user = await account.signIn();
    flag.set(true);
    set({ user });
    await sync(true);
  } catch (e) {
    if (closed(e)) return;
    const blocked = /popup-blocked/.test(String((e as { code?: string })?.code));
    set({ note: blocked ? "Your browser blocked Google's window. Allow pop-ups for this site and try again." : "Sign in did not work. Please try again." });
  }
}

export async function signOut() {
  await sync();
  await stop();
  set({ note: "" });
}

export async function deleteAccount() {
  if (!account) return;
  paused = true;
  try {
    await account.deleteAccount((uid) => account!.update(uid, () => DELETED));
    flag.set(false);
    forgetMeta(localStorage);
    set({ user: null, savedAt: null, note: "Your account and its saved copy are deleted. Progress on this device is still here." });
  } catch (e) {
    if (!closed(e)) set({ note: "Could not delete the account. Please try again." });
  } finally {
    paused = false;
  }
}
