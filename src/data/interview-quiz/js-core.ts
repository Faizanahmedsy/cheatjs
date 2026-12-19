import type { Question } from "./types";
import { ALL, FRESHER, PRODUCT, SERVICE3_PRODUCT, opts } from "./helpers";

const questions: readonly Question[] = [
  {
    id: "js-core-event-loop-001",
    topic: "js-core",
    subtopic: "Event loop",
    roles: SERVICE3_PRODUCT,
    difficulty: "medium",
    question: "What is the difference between a microtask and a macrotask?",
    options: opts(
      "Microtasks (Promise callbacks, `queueMicrotask`) run as soon as the current task ends and are fully drained before the next macrotask. Macrotasks (`setTimeout`, I/O, UI events) run one per event-loop turn.",
      "Microtasks run on a separate thread in parallel with macrotasks, so they finish faster on a multi-core CPU.",
      "Macrotasks always run first, because `setTimeout(fn, 0)` fires at once, and Promise callbacks wait for the next animation frame.",
      "Microtasks are for synchronous code and macrotasks are for asynchronous code.",
    ),
    correctOptionId: "a",
    hint: "Think about who gets to cut the queue when the call stack becomes empty.",
    explanation: {
      shortAnswer: "After each task, the engine empties the whole microtask queue (Promises) before it takes the next macrotask (timers, I/O, events).",
      simple:
        "Imagine a restaurant kitchen. The chef cooks one big order at a time (a macrotask). When one order is plated, the chef first does every tiny \"quick job\" the waiters wrote on sticky notes, like adding salt or wiping a plate (microtasks). Only when the sticky notes are finished does the chef pick up the next big order. Sticky notes always cut the line.",
      technical:
        "JavaScript runs on one thread. The event loop picks one macrotask (the main script, a timer callback, a click handler, an I/O callback), runs it until the call stack is empty, then drains the microtask queue completely. That queue holds `Promise.then/catch/finally` callbacks, `await` continuations, `queueMicrotask` and MutationObserver callbacks. Microtasks queued by other microtasks run in the same drain. Only then can the browser render and pick the next macrotask. In Node.js `process.nextTick` has its own queue that runs even before Promise microtasks.",
      wrongReasons: {
        b: "There is no parallel thread for microtasks. Both queues are served by the same single JavaScript thread, one callback at a time.",
        c: "Reversed. Promise callbacks run before the next timer, and `setTimeout(fn, 0)` is never immediate: it only schedules a macrotask.",
        d: "Both kinds are asynchronous callbacks. Synchronous code is just the currently running task, it is not in either queue.",
      },
      code: {
        language: "js",
        caption: "Output order, step by step",
        code: `console.log("1 start");
setTimeout(() => console.log("2 timeout"), 0);
Promise.resolve().then(() => console.log("3 promise"));
console.log("4 end");
// 1 start   (script runs)
// 4 end     (script ends, stack empty)
// 3 promise (microtask queue drained)
// 2 timeout (next macrotask)`,
      },
      interviewLine:
        "JavaScript is single threaded, so the event loop runs one macrotask, like a timer or a click handler, then empties the whole microtask queue, which holds Promise callbacks, before it takes the next macrotask. That is why a resolved Promise logs before a zero-millisecond setTimeout. Microtasks have priority, so a never-ending chain of them can starve rendering and timers.",
      trap:
        "Follow-up: \"What happens if a microtask keeps queueing another microtask?\" The queue never empties, so timers and rendering are starved and the page freezes. Also be ready for: where does `await` fit (its continuation is a microtask) and what is `process.nextTick` in Node.",
    },
    tags: ["event-loop", "promises", "setTimeout", "async"],
  },
  {
    id: "js-core-closures-001",
    topic: "js-core",
    subtopic: "Closures",
    roles: ALL,
    difficulty: "easy",
    question: "What does this code print?",
    questionCode: {
      language: "js",
      code: `for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 0);
}`,
    },
    options: opts("0 1 2", "3 3 3", "0 0 0", "undefined undefined undefined"),
    correctOptionId: "b",
    hint: "How many `i` variables exist with `var`, and what is its value when the timers finally run?",
    explanation: {
      shortAnswer: "It prints 3 three times, because `var` gives one shared `i` and the callbacks run after the loop has finished.",
      simple:
        "Think of one whiteboard in a classroom with a number on it. Three students are told: \"Come back later and read the number.\" Meanwhile the teacher keeps changing the number until it says 3. When the students come back, they all read the same board and all say 3.",
      technical:
        "`var` is function scoped, so the loop has a single `i`. The three callbacks close over that same variable, not over a copy of its value. `setTimeout` callbacks are macrotasks, so they run only after the loop and the script are done, when `i` is already 3. With `let`, each loop iteration creates a fresh binding, so the callbacks would print 0 1 2.",
      wrongReasons: {
        a: "That is the result with `let`, which creates a new `i` per iteration. With `var` there is only one `i`.",
        c: "`i` is never reset to 0. The loop increments the shared variable until the condition `i < 3` fails at 3.",
        d: "`i` is declared and has a value of 3 when the callbacks run, so nothing is `undefined`.",
      },
      code: {
        language: "js",
        caption: "Two ways to get 0 1 2",
        code: `for (let i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 0); // 0 1 2
}
// or with var, wrap each value:
for (var j = 0; j < 3; j++) {
  ((n) => setTimeout(() => console.log(n), 0))(j);
}`,
      },
      interviewLine:
        "Closures capture variables, not values. With var there is one shared i for the whole function, so by the time the timers run it is 3. Using let creates a new binding for every iteration, so each callback sees its own value.",
      trap: "Follow-up: \"How would you fix it without let?\" Use an IIFE or pass the value as an argument, for example `setTimeout(console.log, 0, i)`.",
    },
    tags: ["closures", "var-let", "setTimeout"],
  },
  {
    id: "js-core-equality-001",
    topic: "js-core",
    subtopic: "Types and equality",
    roles: FRESHER,
    difficulty: "easy",
    question: "What is the result of `[] == ![]` ?",
    options: opts("false", "true", "A TypeError", "undefined"),
    correctOptionId: "b",
    hint: "`![]` is evaluated first. Is an empty array truthy or falsy?",
    explanation: {
      shortAnswer: "`true`. `![]` becomes `false`, and loose equality then converts both sides to the number 0.",
      simple:
        "It is like two people speaking different languages who agree to translate everything into numbers before comparing. The empty box `[]` turns into an empty text, which turns into 0. The flipped box `![]` is `false`, which also turns into 0. 0 equals 0, so they are \"equal\".",
      technical:
        "`![]`: every object is truthy, so `![]` is `false`. Now it is `[] == false`. With `==`, a boolean is converted to a number (`false` becomes 0), giving `[] == 0`. An object is converted with ToPrimitive: `[].toString()` is `\"\"`, so `\"\" == 0`. The empty string becomes 0, and `0 == 0` is `true`. Using `===` avoids all of these conversions.",
      wrongReasons: {
        a: "Many people expect false because an array is truthy, but `==` does not compare truthiness, it applies type coercion rules.",
        c: "Loose equality does not throw here. It quietly converts the array and the boolean until both sides can be compared.",
        d: "A comparison always returns a boolean, never `undefined`.",
      },
      code: {
        language: "js",
        caption: "The coercion chain",
        code: `[] == ![]
[] == false     // ![] -> false
[] == 0         // boolean -> number
"" == 0         // [] -> ""
0 == 0          // "" -> 0   => true`,
      },
      interviewLine:
        "Loose equality coerces types. Here ![] is false, then false becomes 0, the empty array becomes an empty string and then 0, so it is true. In real code I use triple equals so no hidden coercion happens.",
      trap: "Follow-up: \"Is `null == undefined`? Is `null == 0`?\" The first is true by a special rule, the second is false because `null` only loosely equals `undefined`.",
    },
    tags: ["coercion", "equality"],
  },
];

export default questions;
