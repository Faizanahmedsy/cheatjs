import type { Question } from "./types";
import { ALL, FRESHER_3S, PRODUCT, SERVICE3_PRODUCT, opts } from "./helpers";

const questions: readonly Question[] = [
  {
    id: "react-state-001",
    topic: "react",
    subtopic: "State updates",
    roles: ALL,
    difficulty: "easy",
    question: "What does the counter show after one click?",
    questionCode: {
      language: "tsx",
      code: `function Counter() {
  const [count, setCount] = useState(0);
  const onClick = () => {
    setCount(count + 1);
    setCount(count + 1);
    setCount(count + 1);
  };
  return <button onClick={onClick}>{count}</button>;
}`,
    },
    options: opts("3", "0", "1", "It re-renders three times and shows 3"),
    correctOptionId: "c",
    hint: "Inside one render, what is the value of `count` each time the line runs?",
    explanation: {
      shortAnswer: "1. Every `setCount(count + 1)` uses the same `count` from this render, which is 0.",
      simple:
        "Imagine you take a photo of a scoreboard showing 0 and then write \"photo + 1\" on three sticky notes. All three notes say 1. React reads the notes, and the scoreboard becomes 1, not 3.",
      technical:
        "State in a render is a snapshot. In this render `count` is 0, so each call queues the value 1. React batches the three updates (automatic batching in React 18 and 19) and renders once with the last queued value, which is 1. To build on the latest queued value, pass an updater function: `setCount(c => c + 1)` three times gives 3.",
      wrongReasons: {
        a: "You would get 3 only with the updater form `setCount(c => c + 1)`, which receives the latest queued state.",
        b: "The click does change state, so the value changes. It becomes 1, not 0.",
        d: "React batches the three calls into one render, and the value is 1 anyway.",
      },
      code: {
        language: "tsx",
        caption: "Fix: updater function",
        code: `setCount((c) => c + 1);
setCount((c) => c + 1);
setCount((c) => c + 1); // shows 3`,
      },
      interviewLine:
        "State is a snapshot per render, so count stays 0 for all three calls and each one queues 1. React batches them and renders once with 1. If I need the latest value I use the updater form, setCount of c to c plus one.",
      trap: "Follow-up: \"Does `setCount` update `count` immediately?\" No. The variable in the current render never changes; the next render gets the new value.",
    },
    tags: ["state", "batching", "closures"],
  },
  {
    id: "react-effects-001",
    topic: "react",
    subtopic: "useEffect",
    roles: FRESHER_3S,
    difficulty: "medium",
    question: "A component calls `fetch` inside `useEffect` and updates state. Which problem does the cleanup function (or an abort flag) mainly protect against?",
    options: opts(
      "The effect running twice in production builds",
      "A slow older response arriving after a newer one and overwriting the correct data (a race condition)",
      "The browser blocking the request for security reasons",
      "The component re-rendering too many times",
    ),
    correctOptionId: "b",
    hint: "The user types a search term quickly. Which response comes back last?",
    explanation: {
      shortAnswer: "Cleanup stops an old request from writing stale data after a newer one, and from updating an unmounted component.",
      simple:
        "You order two coffees one after another and the first one is slow. If you drink whatever arrives last, you may end up with the old order. Cleanup is you telling the waiter: \"Cancel my first order, I changed my mind.\"",
      technical:
        "When dependencies change, React runs the previous effect's cleanup before the next effect. Responses can return out of order, so an older response can call `setState` after a newer one. Cleanup should either ignore the result (an `ignore` flag) or abort the request with `AbortController`. In development, Strict Mode mounts, unmounts and mounts again to expose missing cleanup; that is not production behaviour.",
      wrongReasons: {
        a: "The double run is Strict Mode in development only, and cleanup is how you make it harmless, but it is not the main problem being solved.",
        c: "Cleanup has nothing to do with browser security rules like CORS.",
        d: "Re-render count is controlled by state and dependencies, not by cleanup.",
      },
      code: {
        language: "tsx",
        caption: "Ignore stale responses",
        code: `useEffect(() => {
  const ctrl = new AbortController();
  fetch(\`/api/search?q=\${q}\`, { signal: ctrl.signal })
    .then((r) => r.json())
    .then(setResults)
    .catch((e) => { if (e.name !== "AbortError") throw e; });
  return () => ctrl.abort();
}, [q]);`,
      },
      interviewLine:
        "Responses can arrive out of order, so I add cleanup that aborts the request or ignores its result. Otherwise a slow old search can overwrite the newest one. For real data fetching I would use a library like TanStack Query or Server Components so I do not hand-write this.",
      trap: "Follow-up: \"Why does my effect run twice in dev?\" React Strict Mode intentionally remounts components in development to check that your effects clean up properly.",
    },
    tags: ["useEffect", "race-condition", "abort"],
  },
  {
    id: "react-render-001",
    topic: "react",
    subtopic: "Reconciliation and keys",
    roles: SERVICE3_PRODUCT,
    difficulty: "medium",
    question: "Why is using the array index as `key` risky for a list that users can reorder or delete from?",
    options: opts(
      "React throws an error when two items have the same index.",
      "Index keys make React skip rendering for items whose index did not change.",
      "Keys must be strings, and indexes are numbers.",
      "The key identifies the item by position, so after reordering React reuses the wrong component instance and its state (for example input text) sticks to the wrong row.",
    ),
    correctOptionId: "d",
    hint: "What does React use the key for when it compares the old list with the new one?",
    explanation: {
      shortAnswer: "Keys tell React which item is which. An index tells it \"which position\", so state follows position, not the item.",
      simple:
        "Hotel rooms have numbers painted on the doors. If you swap the guests but keep the room numbers, the luggage in room 2 now belongs to the wrong guest. A key should be the guest's own name, not the room number.",
      technical:
        "During reconciliation React matches children by key (and type). With index keys, item at position 1 is always \"the same\" component, so when you delete item 0 the item that moves into position 0 reuses the old instance, keeping its local state, uncontrolled input values and DOM focus. A stable, unique id from the data (database id) keeps identity attached to the data. Index keys are fine only for static lists that never reorder, filter or insert.",
      wrongReasons: {
        a: "Indexes are unique within a list, so no error is thrown. The bug is silent, wrong state.",
        b: "React still re-renders as usual. The problem is identity, not skipped renders.",
        c: "Numbers are accepted as keys and are converted to strings internally.",
      },
      interviewLine:
        "A key is the identity of an item. With index keys, identity follows the position, so after a reorder or delete React reuses the wrong instance and state such as input text sticks to the wrong row. I use a stable id from the data.",
      trap: "Follow-up: \"What if I use `Math.random()` as key?\" Worse: the key changes every render, so React remounts every item each time, losing state and hurting performance.",
    },
    tags: ["keys", "reconciliation", "lists"],
  },
];

export default questions;
