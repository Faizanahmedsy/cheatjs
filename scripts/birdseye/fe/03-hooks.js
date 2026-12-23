BE.chapter({
  n: 3, title: "Hooks and performance", lines: ["Hooks and", "performance"],
  topics: [["rules of hooks", "useEffect", "useRef"], ["memo, useMemo", "where state lives", "long lists"]],
  example: "Running example: the search page of Billu's shop",
  blurb: "Why hooks have rules, useEffect and its cleanup, refs, memo and the React Compiler, context against a store, and lists with 10,000 rows.", lesson: "react",
  covers: "rules of hooks, useState and useRef internals, useEffect timing, dependencies and cleanup, race conditions in data fetching, stale closures, useRef, memo, useMemo and useCallback, React Compiler, context, Zustand, Redux, TanStack Query, server state and client state, virtualization, lazy loading and Suspense",
  intro: "Hooks look like magic: how does a function remember something after it has ended? React keeps a small list for you. When you see that list, all the rules make sense.",
  points: ["The list behind useState", "When an effect runs, and when not to use one", "A search that shows the wrong result", "When memo helps, and when it is only noise", "Server data is not state"],
  scenes: [
    {
      name: "Rules of hooks", h2: "Why hooks must not stand in an if",
      simple: "At the cloakroom nobody writes names. They only count: first coat, second coat, third coat. If you skip the second one today, everybody gets the wrong coat.",
      tech: "For each component React keeps a **list of hooks**, in the order of the calls. The first `useState` gets place 1, the second place 2. There are **no names**. If a hook stands in an `if` or a loop, the next render has another order, and `name` gets the value of `age`. Therefore: call hooks only at the **top level**, and only in components or other hooks. Need a condition? Put it **inside** the hook. The new `use(promise)` is an exception and may stand in an `if`. A **custom hook** is only a function that calls hooks: it shares **logic**, not state.",
      say: "React matches hooks to their stored state by call order, not by name. Conditional calls would shift that order. Custom hooks share logic; every component that uses one gets its own state.",
      draw: k => `
        ${k.code('c', -460, -315, ['const [name] = useState("Asha")', 'const [age] = useState(23)', 'const ref = useRef(null)'], 560, 28)}
        ${['"Asha"', '23', '{ current }'].map((s, i) => k.box('h' + i, 140, -315 + i * 82, 320, 68, k.in(195, -271 + i * 82, i + 1, 's28 m cd') + k.in(325, -270 + i * 82, s, 's30 m'), k.C.lgreen, 12)).join('')}
        ${k.t('q', -180, -100, 'React only counts: 1, 2, 3', 's32')}
        ${k.code('d', -460, -40, ['if (login) {', '  const [name] = useState("Asha")', '}', 'const [age] = useState(23)   // now 1'], 720, 28)}${k.no('x', 260, -40, 28)}
        ${k.box('w', 285, 20, 175, 130, k.in(372, 70, 'age gets', 's28') + k.in(372, 115, '"Asha"', 's34 m ct'), k.C.lterra)}
        ${k.t('t', 0, 220, 'the condition goes inside the hook, not around it', 's34')}${k.t('e', 0, 295, 'the same order in every render', 's38 cg')}`,
      anim: a => { a.pop('c', 0.4); for (let i = 0; i < 3; i++) { a.hl('c', i, 1.2 + i * 0.8, 28); a.pop('h' + i, 1.4 + i * 0.8); } a.fin('q', 4); a.pop('d', 5); a.pop('x', 5.8); a.hl('d', 3, 6.2, 28); a.flash('h0', 6.6, 'terra', 3); a.pop('w', 7); a.fin('t', 8.2); a.fin('e', 9.2); }
    },
    {
      name: "useEffect", h2: "useEffect: talk to the world outside",
      simple: "You rent a boat: take it, use it, give it back. If you forget to give it back and rent the next one, the lake is full of your boats.",
      tech: "An effect **synchronises** the component with something outside React: a WebSocket, a timer, a map library. It runs **after** the paint. The **dependency list** says when again: `[]` only at the start, `[id]` when `id` changes, no list after every render. The returned function is the **cleanup**: it runs before the next run and at the end. In development Strict Mode mounts twice, to show you a missing cleanup. You do **not** need an effect to calculate a value (do it in the render) or to react to a click (do it in the handler).",
      say: "useEffect synchronises with external systems after paint. The cleanup runs before the next effect and on unmount. For derived values or user events I do not use an effect at all.",
      draw: k => `
        ${k.code('c', -460, -315, ['useEffect(() => {', '  const c = connect(roomId)', '  return () => c.close()', '}, [roomId])'], 560, 29)}
        ${[['render', 'lblue'], ['paint', 'lgreen'], ['effect: connect', 'focus']].map(([s, c], i) => k.box('s' + i, 140, -315 + i * 72, 320, 60, k.in(300, -275 + i * 72, s, 's28'), k.C[c], 30)).join('')}
        ${k.t('r', -455, -40, 'room 1', 's28 st')}${k.box('b0', -330, -72, 250, 54, k.in(-205, -36, 'connected', 's26'), k.C.lgreen, 8)}${k.pill('cl', 0, -45, 'close', k.C.lterra, 28)}${k.box('b1', 80, -72, 250, 54, k.in(205, -36, 'connected', 's26'), k.C.lgreen, 8)}${k.t('r1', 345, -36, 'room 2', 's28 st')}
        ${[['[ ]', 'once'], ['[roomId]', 'when it changes'], ['no list', 'after every render']].map(([n, d], i) => k.box('d' + i, -460 + i * 310, 20, 296, 100, k.in(-312 + i * 310, 64, n, 's32 m') + k.in(-312 + i * 310, 102, d, 's26 cd'), i === 2 ? k.C.lterra : k.C.lblue)).join('')}
        ${k.box('n', -460, 150, 920, 100, k.in(-230, 196, 'full = first + last', 's30 m') + k.in(-230, 234, 'calculate it in the render', 's26 cg') + k.in(230, 196, 'onClick', 's30 m') + k.in(230, 234, 'do it in the handler', 's26 cg'), k.C.card)}${k.t('e', 0, 315, 'no world outside? no effect', 's38 cg')}`,
      anim: a => { a.pop('c', 0.4); a.pop('s0', 1.2); a.pop('s1', 1.6); a.pop('s2', 2); a.hl('c', 1, 2.6, 29); a.fin('r', 3); a.pop('b0', 3.2); a.hl('c', 2, 4.2, 29); a.pop('cl', 4.4); a.hl('c', 1, 5, 29); a.pop('b1', 5.2); a.fin('r1', 5.4); a.pop('d0', 6.4); a.pop('d1', 6.9); a.pop('d2', 7.4); a.pop('n', 8.4); a.fin('e', 9.6); }
    },
    {
      name: "Race condition", h2: "The search that shows the wrong answer",
      simple: "You ask for \"te\", then quickly for \"tea\". The answer for \"tea\" comes first, the slow one for \"te\" later. Now \"te\" is on the screen, although \"tea\" is in the box.",
      tech: "Network answers do **not** arrive in the order of the questions. In an effect the fix is a flag in the cleanup: `let old = false; ... if (!old) setData(d); return () => { old = true }`. Or cancel the request: `AbortController`. That also saves work on the server. Also **debounce** the input. In real projects use **TanStack Query** or SWR: they handle races, caching, retries and loading states. The same family of bug is the **stale closure**: a timer inside an effect with `[]` sees the state of the first render for ever.",
      say: "Responses can arrive out of order, so I ignore or abort outdated requests in the effect cleanup. In practice I use TanStack Query, which handles races, caching and retries.",
      draw: k => `
        ${k.t('n0', -455, -255, '"te"', 's34 st m')}${k.box('r0', -360, -285, 640, 56, k.in(-40, -248, 'slow answer', 's26'), k.C.lterra, 8)}${k.t('n1', -455, -165, '"tea"', 's34 st m')}${k.box('r1', -280, -195, 300, 56, k.in(-130, -158, 'quick answer', 's26'), k.C.lgreen, 8)}
        ${k.line('z0', 25, -140, 25, -100, k.C.green, 5)}${k.line('z1', 285, -228, 285, -100, k.C.terra, 5)}
        ${k.box('s', 130, -95, 330, 110, k.in(295, -55, 'the box says: tea', 's26 cd'), k.C.card)}${k.seq('sv', 295, -10, ['results for tea', 'results for te'], 's30 ns')}${k.no('x', 460, -95, 28)}
        ${k.code('c', -460, -70, ['const ac = new AbortController()', 'fetch(url, { signal: ac.signal })', 'return () => ac.abort()'], 560, 27)}
        ${[['debounce', 'ask less often', 'lblue'], ['abort', 'cancel the old one', 'lgreen'], ['TanStack Query', 'does it for you', 'lpurple']].map(([n, d, c], i) => k.box('k' + i, -460 + i * 310, 115, 296, 110, k.in(-312 + i * 310, 163, n, 's34') + k.in(-312 + i * 310, 205, d, 's27 cd'), k.C[c])).join('')}
        ${k.t('e', 0, 295, 'the last question wins, not the last answer', 's36 cg')}`,
      anim: a => { a.fin('n0', 0.4); a.pop('r0', 0.6); a.fin('n1', 1.4); a.pop('r1', 1.6); a.draw('z0', 2.8, 0.3); a.pop('s', 3); a.seq('sv', 0, 3.1); a.draw('z1', 4.2, 0.3); a.seq('sv', 1, 4.5); a.shake('s', 4.6); a.pop('x', 5); a.pop('c', 6); a.hl('c', 2, 7, 27); a.pop('k0', 7.8); a.pop('k1', 8.3); a.pop('k2', 8.8); a.fin('e', 9.8); }
    },
    {
      name: "useRef", h2: "useRef: a drawer that nobody watches",
      simple: "State is a big board on the wall: if you change it, everybody looks up. A ref is your own drawer: put something in, take it out, nobody notices.",
      tech: "`useRef(x)` returns the **same** object `{ current: x }` in each render. Changing `.current` does **not** cause a render. Two uses. **1.** Hold a DOM node: `<input ref={ref} />`, then `ref.current.focus()`. **2.** Remember something the screen does not show: a timer id, the last value, a WebSocket. Do not read or write refs **during** the render, only in effects and handlers. If the value should be **visible**, use state. Since React 19 `ref` is a normal **prop**, so `forwardRef` is no longer needed.",
      say: "A ref is a mutable box that survives renders and does not trigger them. I use it for DOM nodes and for values that are not shown, like timer ids. Anything visible belongs in state.",
      draw: k => `
        ${k.box('s', -460, -310, 450, 270, '', k.C.lblue)}${k.t('st', -235, -262, 'useState', 's36 m ns')}${k.box('sb', -380, -230, 290, 90, '', k.C.card, 10)}${k.seq('sv', -235, -168, ['3', '4'], 's48 m ns')}${k.t('sr', -235, -85, 'change it: render', 's32 ns cg')}
        ${k.box('r', 10, -310, 450, 270, '', k.C.lamber)}${k.t('rt', 235, -262, 'useRef', 's36 m ns')}${k.box('rb', 90, -230, 290, 90, '', k.C.focus, 10)}${k.seq('rv', 235, -168, ['3', '4'], 's48 m ns')}${k.t('rr', 235, -85, 'change it: silence', 's32 ns ct')}
        ${k.code('c', -460, -5, ['const input = useRef(null)', '<input ref={input} />', 'onClick: input.current.focus()'], 560, 28)}
        ${k.box('u', 130, -5, 330, 165, k.in(295, 45, 'timer id', 's30') + k.in(295, 90, 'WebSocket', 's30') + k.in(295, 135, 'last value', 's30'), k.C.lgreen)}
        ${k.t('t', 0, 215, 'do not read it while rendering', 's32 ct')}${k.t('e', 0, 290, 'can the user see it? state. if not: ref', 's36 cg')}`,
      anim: a => { a.pop('s', 0.4); a.fin('st', 0.6); a.pop('sb', 0.8); a.seq('sv', 0, 1); a.seq('sv', 1, 2); a.flash('s', 2.1, 'green', 3); a.fin('sr', 2.4); a.pop('r', 3.6); a.fin('rt', 3.8); a.pop('rb', 4); a.seq('rv', 0, 4.2); a.seq('rv', 1, 5.2); a.fin('rr', 5.6); a.pop('c', 6.6); a.hl('c', 2, 7.4, 28); a.pop('u', 7.8); a.fin('t', 8.8); a.fin('e', 9.6); }
    },
    {
      name: "memo", h2: "memo, useMemo and useCallback",
      simple: "You ask your friend for a long calculation. Next time with the same numbers he reads the answer from his note. But writing a note for \"2 + 2\" costs more than calculating it.",
      tech: "`React.memo(Row)` skips the render if all props are the **same** (`Object.is`). A new object or function in each render breaks it: `style={{...}}`, `onClick={() => ...}`. `useCallback` keeps the **function**, `useMemo` keeps a **value**: a slow calculation or a stable object. They only help together, and they cost memory and code. Since late 2025 the **React Compiler** is stable: it adds this memoization at build time, so you write far less by hand. The order: **measure** with the React Profiler, fix the structure, then memo.",
      say: "memo compares props by reference, so it needs stable functions and objects from useCallback and useMemo. I profile first. With the React Compiler most of this is automatic.",
      draw: k => `
        ${[['memo', 'skips a render', 'lblue'], ['useCallback', 'keeps a function', 'lgreen'], ['useMemo', 'keeps a value', 'lamber']].map(([n, d, c], i) => k.box('b' + i, -460 + i * 310, -315, 296, 120, k.in(-312 + i * 310, -265, n, 's34 m') + k.in(-312 + i * 310, -220, d, 's28 cd'), k.C[c])).join('')}
        ${k.box('p', -460, -160, 260, 170, k.in(-330, -115, 'parent', 's30') + k.in(-330, -65, 'onClick =', 's28 m') + k.in(-330, -25, '() => add(id)', 's26 m'), k.C.card)}${k.arrow('a', -190, -75, -90, -75, k.C.ink, 6)}${k.box('r', -80, -160, 240, 170, k.in(40, -115, 'memo(Row)', 's30 m') + k.in(40, -60, 'same function?', 's27 cd'), k.C.lblue)}${k.seq('rv', 40, -10, ['no: render', 'yes: skip'], 's32 ns')}
        ${k.t('t0', 320, -110, 'every render', 's28')}${k.t('t1', 320, -72, 'makes a new one', 's28 ct')}${k.t('t2', 320, -10, 'useCallback', 's30 m cg')}
        ${k.box('c', -460, 45, 920, 100, k.in(-240, 108, 'React Compiler', 's38') + k.in(200, 107, 'adds all this at build time', 's30 cd'), k.C.lpurple)}
        ${['measure', 'fix the structure', 'then memo'].map((s, i) => k.box('o' + i, -430 + i * 300, 175, 260, 70, k.in(-300 + i * 300, 221, (i + 1) + '. ' + s, 's28'), k.C.focus, 35)).join('')}
        ${k.t('e', 0, 305, 'a note for 2 + 2 is slower than 2 + 2', 's36 ct')}`,
      anim: a => { a.pop('b0', 0.4); a.pop('b1', 1); a.pop('b2', 1.6); a.pop('p', 2.8); a.arr('a', 3.4, 0.2); a.pop('r', 3.6); a.seq('rv', 0, 4); a.fin('t0 t1', 4.3); a.fin('t2', 5.6); a.seq('rv', 1, 6); a.flash('r', 6, 'green', 1); a.pop('c', 7); a.pop('o0', 8); a.pop('o1', 8.4); a.pop('o2', 8.8); a.fin('e', 9.7); }
    },
    {
      name: "Where state lives", h2: "Where should the state live?",
      simple: "Your keys are in your pocket, the salt is on the family table, the weather comes from the radio. You do not write the weather in your diary and call it your own.",
      tech: "**1. Local**: `useState` as low as possible. **2. URL**: filters, tabs and page number, so a link can be shared. **3. Server state**: data that belongs to the server, with **TanStack Query**: cache, refetch, retries. It is **not** global state. **4. Global client state**: theme, cart, a player. **Zustand** or Redux Toolkit. **Context** is made to pass things down, not to manage fast changes: every reader renders when the value changes. So split it, or use a store with **selectors**. Long lists: render only the rows that are visible (**virtualization**), and load big parts with `lazy` and `Suspense`.",
      say: "I keep state local, put shareable state in the URL, server data in TanStack Query, and only true client-global state in a store. Context is for dependency passing, not for frequently changing data.",
      draw: k => `
        ${[['local', 'useState', 'open menu', 'lblue'], ['URL', '?page=2&sort=price', 'filters, tabs', 'lgreen'], ['server', 'TanStack Query', 'orders', 'focus'], ['global', 'Zustand, Redux', 'theme, cart', 'lpurple']].map(([n, t, d, c], i) => k.box('s' + i, -460, -315 + i * 92, 560, 78, k.in(-385, -266 + i * 92, n, 's34') + k.in(-190, -266 + i * 92, t, i === 1 ? 's22 m' : 's26 m') + k.in(25, -266 + i * 92, d, 's23 cd'), k.C[c], 12)).join('')}
        ${k.box('v', 140, -315, 320, 354, '', k.C.card)}${k.t('vt', 300, -275, '10,000 rows', 's30 ns')}${Array.from({ length: 6 }, (_, i) => k.box('r' + i, 165, -250 + i * 42, 270, 34, '', i > 1 && i < 5 ? k.C.lgreen : k.C.depth, 6)).join('')}${k.ring('w', 155, -174, 290, 134, k.C.terra, 6)}${k.t('vn', 300, 22, 'only these exist', 's25 ns cg')}
        ${k.box('c', -460, 75, 920, 90, k.in(-230, 131, 'Context', 's36') + k.in(170, 130, 'every reader renders again', 's30 ct'), k.C.lterra)}
        ${k.t('t', 0, 220, 'start at the top, go down only when you must', 's32 cd')}${k.t('e', 0, 295, 'server data is a cache, not your state', 's38 cg')}`,
      anim: a => { a.pop('s0', 0.4); a.pop('s1', 1.4); a.pop('s2', 2.4); a.pop('s3', 3.4); a.fin('t', 4.2); a.pop('c', 5.2); a.pop('v', 6.4); a.fin('vt', 6.6); a.pop('r0 r1 r2 r3 r4 r5', 6.8, 0.06); a.dim('r0 r1 r5', 7.6, 0.25); a.draw('w', 7.8, 0.5); a.fin('vn', 8.3); a.fin('e', 9.4); }
    }
  ],
  qa: [
    ["Why must hooks not be inside an if?", "React finds them by the order of the calls. A skipped hook shifts all the others."],
    ["When does the cleanup of an effect run?", "Before the effect runs again, and when the component goes away."],
    ["How do you avoid showing an old search result?", "Abort or ignore the old request in the cleanup, or use TanStack Query."],
    ["State or ref?", "State if the user can see it. A ref if a change should not render."],
    ["Why does memo often not work?", "A new object or function is created on each render, so the props are never the same."]
  ]
});
