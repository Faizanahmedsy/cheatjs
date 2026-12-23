"use client";

import { useEffect, useRef } from "react";

/**
 * While `active`, the browser's or phone's Back button calls `onBack` and stays on the page.
 * Return false from `onBack` to stay in the step (for example when the person does not want to leave a running test).
 */
export function useBackStep(active: boolean, onBack: () => boolean | void) {
  const latest = useRef(onBack);
  latest.current = onBack;

  useEffect(() => {
    if (!active) return;
    let mine = true;
    const add = () => window.history.pushState({ ...window.history.state, billuStep: true }, "");
    if (!window.history.state?.billuStep) add();
    const pop = () => {
      if (window.history.state?.billuStep) return;
      if (latest.current() === false) add();
      else mine = false;
    };
    window.addEventListener("popstate", pop);
    return () => {
      window.removeEventListener("popstate", pop);
      // Left with a button on the page: take the extra history entry away again.
      if (mine && window.history.state?.billuStep) window.history.back();
    };
  }, [active]);
}
