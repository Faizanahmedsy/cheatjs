import type { Scene } from "./StepScene";

/** Pictures for the DSA course where no In-Depth Visuals exists. */
export const SCENES_D: Record<string, Scene> = {
  "growth-race": {
    title: "Same job, five algorithms: steps for n = 100,000",
    width: 760,
    height: 330,
    boxes: [
      { id: "o1", x: 20, y: 20, w: 340, h: 52, label: "O(1)", sub: "1 step" },
      { id: "olog", x: 400, y: 20, w: 340, h: 52, label: "O(log n)", sub: "about 17 steps" },
      { id: "on", x: 20, y: 100, w: 340, h: 52, label: "O(n)", sub: "100,000 steps" },
      { id: "onlog", x: 400, y: 100, w: 340, h: 52, label: "O(n log n)", sub: "about 1,700,000 steps" },
      { id: "on2", x: 20, y: 180, w: 340, h: 52, label: "O(n squared)", sub: "10,000,000,000 steps" },
      { id: "o2n", x: 400, y: 180, w: 340, h: 52, label: "O(2 to the n)", sub: "more than atoms in the universe" },
      { id: "clock", x: 210, y: 262, w: 340, h: 52, label: "Speed of a laptop", sub: "about 100 million simple steps per second" },
    ],
    lines: [["o1", "olog"], ["on", "onlog"], ["on2", "o2n"]],
    steps: [
      { text: "Big-O counts steps as the input grows. Take n = 100,000 items. A laptop does roughly 100 million simple steps a second.", focus: ["clock"] },
      { text: "O(1) and O(log n) are instant. Binary search finds one item among 100,000 in about 17 steps.", focus: ["o1", "olog"], badges: { o1: "instant", olog: "instant" } },
      { text: "O(n) is one pass over the data. About a thousandth of a second. This is the comfortable target.", focus: ["on"], badges: { on: "0.001 s" } },
      { text: "O(n log n) is what good sorting costs. Still fast: about 0.02 seconds.", focus: ["onlog"], badges: { onlog: "0.02 s" } },
      { text: "O(n squared) is two nested loops. 10 billion steps is about 100 seconds. This is the usual Time Limit Exceeded.", focus: ["on2"], broken: ["on2"], badges: { on2: "100 seconds" } },
      { text: "O(2 to the n) tries every subset. It only works for n up to about 20. At n = 100,000 it never finishes.", focus: ["o2n"], broken: ["o2n"], badges: { o2n: "never" } },
      { text: "So the question's limit tells you the target. n up to 100,000 means O(n) or O(n log n). n up to 20 allows exponential.", focus: ["clock", "on", "onlog"] },
    ],
  },

  "call-stack": {
    title: "The call stack for factorial(3)",
    width: 560,
    height: 380,
    boxes: [
      { id: "f0", x: 40, y: 290, w: 230, h: 56, label: "factorial(0)", sub: "base case: return 1", hiddenAtStart: true },
      { id: "f1", x: 40, y: 220, w: 230, h: 56, label: "factorial(1)", sub: "waiting for factorial(0)", hiddenAtStart: true },
      { id: "f2", x: 40, y: 150, w: 230, h: 56, label: "factorial(2)", sub: "waiting for factorial(1)", hiddenAtStart: true },
      { id: "f3", x: 40, y: 80, w: 230, h: 56, label: "factorial(3)", sub: "waiting for factorial(2)", hiddenAtStart: true },
      { id: "main", x: 40, y: 10, w: 230, h: 56, label: "main", sub: "calls factorial(3)" },
      { id: "note", x: 310, y: 130, w: 220, h: 120, label: "The stack", sub: "newest call on top of the pile" },
    ],
    lines: [],
    steps: [
      { text: "The program calls factorial(3). The computer puts a plate on the pile: a frame that remembers n = 3.", focus: ["main"], show: ["f3"] },
      { text: "factorial(3) needs 3 times factorial(2). It cannot finish yet, so it waits and a new plate goes on top.", focus: ["f3"], show: ["f2"] },
      { text: "factorial(2) waits for factorial(1). Another plate.", focus: ["f2"], show: ["f1"] },
      { text: "factorial(1) waits for factorial(0). Another plate. The pile is four deep.", focus: ["f1"], show: ["f0"] },
      { text: "factorial(0) hits the base case and returns 1 straight away. Without a base case the pile would grow forever: a stack overflow.", focus: ["f0"], badges: { f0: "returns 1" } },
      { text: "The top plate is removed. factorial(1) now knows its answer: 1 times 1 = 1.", focus: ["f1"], hide: ["f0"], badges: { f1: "returns 1" } },
      { text: "factorial(2) gets 1 and returns 2 times 1 = 2. The pile shrinks.", focus: ["f2"], hide: ["f1"], badges: { f2: "returns 2" } },
      { text: "factorial(3) gets 2 and returns 3 times 2 = 6. Plates come off in the reverse order they went on: last in, first out.", focus: ["f3", "main"], hide: ["f2"], badges: { f3: "returns 6" } },
    ],
  },

  "kahn-topo": {
    title: "Kahn's algorithm: start with nothing blocking",
    width: 760,
    height: 260,
    boxes: [
      { id: "a", x: 20, y: 100, w: 130, h: 60, label: "Math", sub: "needs nothing" },
      { id: "b", x: 230, y: 30, w: 130, h: 60, label: "Physics", sub: "needs Math" },
      { id: "c", x: 230, y: 170, w: 130, h: 60, label: "Algebra 2", sub: "needs Math" },
      { id: "d", x: 450, y: 100, w: 130, h: 60, label: "Engineering", sub: "needs Physics, Algebra 2" },
      { id: "e", x: 630, y: 100, w: 110, h: 60, label: "Project", sub: "needs Engineering" },
    ],
    lines: [["a", "b"], ["a", "c"], ["b", "d"], ["c", "d"], ["d", "e"]],
    steps: [
      { text: "Each course lists what it needs first. Count the in-degree: how many things block it. Math has 0.", focus: ["a"], badges: { a: "in-degree 0", b: "1", c: "1", d: "2", e: "1" } },
      { text: "Put every in-degree 0 item in a queue. Take Math out: it goes first in the answer.", focus: ["a"], badges: { a: "done: 1st" } },
      { text: "Taking Math out unblocks its neighbours. Physics and Algebra 2 each drop from 1 to 0 and join the queue.", focus: ["b", "c"], badges: { b: "0: ready", c: "0: ready", a: "done" } },
      { text: "Take Physics. Engineering drops from 2 to 1. It is still blocked by Algebra 2.", focus: ["b", "d"], badges: { b: "done: 2nd", d: "1", c: "ready" } },
      { text: "Take Algebra 2. Engineering drops to 0 and joins the queue.", focus: ["c", "d"], badges: { c: "done: 3rd", d: "0: ready" } },
      { text: "Then Engineering, then Project. The order Math, Physics, Algebra 2, Engineering, Project respects every dependency.", focus: ["d", "e"], badges: { d: "done: 4th", e: "done: 5th" } },
      { text: "If the queue empties before every item is done, the rest are stuck waiting on each other: a cycle. That is how Kahn detects one.", focus: [] },
    ],
  },

  "tree-from-orders": {
    title: "Build a tree from preorder and inorder",
    width: 760,
    height: 280,
    boxes: [
      { id: "pre", x: 20, y: 20, w: 340, h: 60, label: "Preorder", sub: "[3, 9, 20, 15, 7]  root first" },
      { id: "in", x: 400, y: 20, w: 340, h: 60, label: "Inorder", sub: "[9, 3, 15, 20, 7]  left, root, right" },
      { id: "root", x: 290, y: 120, w: 180, h: 56, label: "Root = 3", sub: "first of preorder" },
      { id: "left", x: 80, y: 205, w: 220, h: 56, label: "Left: [9]", sub: "left of 3 in inorder", hiddenAtStart: true },
      { id: "right", x: 460, y: 205, w: 240, h: 56, label: "Right: [15, 20, 7]", sub: "right of 3 in inorder", hiddenAtStart: true },
    ],
    lines: [["pre", "root"], ["in", "root"]],
    steps: [
      { text: "Preorder visits the root first. So the first number, 3, is the root of the whole tree.", focus: ["pre", "root"] },
      { text: "Find 3 in the inorder list. Everything to its left belongs to the left subtree, everything to its right to the right subtree.", focus: ["in", "root"] },
      { text: "Left side is just [9]: one node. Right side is [15, 20, 7]: three nodes.", focus: ["left", "right"], show: ["left", "right"] },
      { text: "Now repeat on the right side. The next unused preorder number is 20, so 20 is the root of the right subtree.", focus: ["right"], labels: { right: { label: "Right root = 20", sub: "next in preorder" } } },
      { text: "In inorder, 15 is left of 20 and 7 is right of it. Each is a one-node subtree. Same idea, smaller input: recursion.", focus: ["right"], labels: { right: { label: "20 has 15 and 7", sub: "left 15, right 7" } } },
    ],
  },

  "greedy-intervals": {
    title: "Greedy: pick the meeting that ends first",
    width: 760,
    height: 280,
    boxes: [
      { id: "m1", x: 20, y: 20, w: 250, h: 50, label: "A: 1 to 4", sub: "ends at 4" },
      { id: "m2", x: 20, y: 90, w: 450, h: 50, label: "B: 1 to 9", sub: "ends at 9, a long one" },
      { id: "m3", x: 300, y: 160, w: 200, h: 50, label: "C: 5 to 7", sub: "ends at 7" },
      { id: "m4", x: 520, y: 20, w: 220, h: 50, label: "D: 8 to 10", sub: "ends at 10" },
    ],
    lines: [],
    steps: [
      { text: "Four meetings, one room. Goal: fit as many as possible. Sort them by end time: A(4), C(7), B(9), D(10).", focus: ["m1", "m3", "m2", "m4"] },
      { text: "Take the one that ends first, A. It leaves the most room for the rest. This is the greedy choice.", focus: ["m1"], badges: { m1: "taken" } },
      { text: "Next in order is C, starting at 5. A ended at 4, so no clash. Take it.", focus: ["m3"], badges: { m3: "taken" } },
      { text: "B starts at 1, before C ended. It overlaps, so skip it.", focus: ["m2"], broken: ["m2"], badges: { m2: "skipped" } },
      { text: "D starts at 8, after C ended at 7. Take it. Three meetings fit.", focus: ["m4"], badges: { m4: "taken" } },
      { text: "Why it is safe: any plan that starts with a later-ending meeting can swap it for the earlier-ending one without losing anything. That swap is the exchange argument.", focus: ["m1"] },
    ],
  },
};
