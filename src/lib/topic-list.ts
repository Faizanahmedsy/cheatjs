"use client";

import { useCallback, useEffect, useState } from "react";

/** Same key the labs always used, so everyone keeps the choice they already made. */
const KEY = "ai-lab-list";
/** Below this the page gets the room and the list waits behind its button. */
const ROOMY = 1280;

/** Is the list of topics next to a lesson open? One answer for the whole site, remembered in this browser. */
export function useTopicList(): [boolean, () => void] {
  const [open, setOpen] = useState(true);
  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = window.localStorage.getItem(KEY);
    } catch {
      // Storage blocked: go by the size of the window.
    }
    setOpen(saved ? saved !== "0" : window.innerWidth >= ROOMY);
  }, []);
  const toggle = useCallback(() => {
    setOpen((was) => {
      try {
        window.localStorage.setItem(KEY, was ? "0" : "1");
      } catch {
        // Storage blocked: lasts for this page.
      }
      return !was;
    });
  }, []);
  return [open, toggle];
}
