import { initializeApp } from "firebase/app";
import { connectAuthEmulator, deleteUser, getAuth, GoogleAuthProvider, onAuthStateChanged, reauthenticateWithPopup, signInWithPopup, signOut as leave, type User as FirebaseUser } from "firebase/auth";
import { doc, getFirestore, runTransaction } from "firebase/firestore/lite";
import { AUTH_EMULATOR, FIREBASE } from "./config";
import type { Cloud, User } from "./engine";

export interface Account extends Cloud {
  onUser(cb: (user: User | null) => void): void;
  signIn(): Promise<User>;
  signOut(): Promise<void>;
  /** Asks Google again first (a popup), then runs `erase` and removes the login itself. */
  deleteAccount(erase: (uid: string) => Promise<void>): Promise<void>;
}

const toUser = (u: FirebaseUser): User => ({ uid: u.uid, email: u.email ?? "your Google account", name: u.displayName ?? undefined });

export function connect(): Account {
  const app = initializeApp(FIREBASE!);
  const auth = getAuth(app);
  if (AUTH_EMULATOR) connectAuthEmulator(auth, AUTH_EMULATOR, { disableWarnings: true });
  const db = getFirestore(app);
  const google = new GoogleAuthProvider();
  google.setCustomParameters({ prompt: "select_account" });

  return {
    onUser: (cb) => void onAuthStateChanged(auth, (u) => cb(u ? toUser(u) : null)),
    signIn: async () => toUser((await signInWithPopup(auth, google)).user),
    signOut: () => leave(auth),
    async deleteAccount(erase) {
      const user = auth.currentUser;
      if (!user) return;
      await reauthenticateWithPopup(user, google);
      await erase(user.uid);
      await deleteUser(user);
    },
    update: (uid, change) =>
      runTransaction(db, async (tx) => {
        const ref = doc(db, "progress", uid);
        const snap = await tx.get(ref);
        const next = change(snap.exists() ? String(snap.data().data ?? "") : null);
        if (next !== null) tx.set(ref, { data: next, updatedAt: Date.now() });
      }),
  };
}
