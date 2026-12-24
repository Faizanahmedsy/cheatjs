"use client";

import { useEffect } from "react";
import { FIREBASE } from "@/lib/sync/config";

/** For someone who is signed in, sync starts on every page. Everyone else downloads nothing. */
export function SyncRunner() {
  useEffect(() => {
    if (!FIREBASE) return;
    void import("@/lib/sync/client").then((m) => {
      if (m.isSignedInHere()) void m.startSync();
    });
  }, []);
  return null;
}
