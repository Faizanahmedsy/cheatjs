BE.chapter({
  n: 2, title: "How React renders", lines: ["How React", "renders"],
  topics: [["UI from state", "render, commit", "keys"], ["why it renders again", "state is a photo", "transitions"]],
  example: "Running example: the cart of Billu's shop",
  blurb: "UI as a function of state, the render and the commit step, keys, what causes a new render, state as a snapshot, and transitions.", lesson: "react",
  covers: "declarative UI, JSX, virtual DOM, reconciliation, render phase and commit phase, keys in lists, why components re-render, bailing out, state as a snapshot, batching, functional updates, Fiber, concurrent rendering, useTransition and useDeferredValue",
  intro: "React asks you one question again and again: \"with this state, how should the screen look?\" You answer, and React finds out what must change. Everything else follows from this.",
  points: ["Describe the result, not the steps", "Two phases: think first, then touch", "Why the index is a bad key", "Four reasons for a new render", "Why setCount three times gives 1"],
  scenes: [
    {
      name: "UI from state", h2: "The screen is a function of the state",
      simple: "With a taxi driver you do not say \"left, 200 metres, right\". You say the address. React is that driver: you describe the result, and it finds the way.",
      tech: "**Imperative** (jQuery, plain DOM): you write each step, \"find the counter, change the text, hide the button\". With many states you forget one. **Declarative**: `UI = f(state)`. A **component** is a function that gets **props** and state and returns a description. **JSX** is only nicer writing for `jsx(\"li\", { children: \"Tea\" })`, which returns a plain object. The function must be **pure**: the same input gives the same output, and it changes nothing outside. Strict Mode runs it **twice** in development to find mistakes.",
      say: "In React I describe the UI for a given state and React updates the DOM. Components must be pure during render, and Strict Mode double-invokes them in development to expose side effects.",
      draw: k => `
        ${k.box('s', -460, -290, 260, 150, k.in(-330, -240, 'state: cart', 's28 cd'), k.C.lblue)}${k.seq('sv', -330, -180, ['[ ]', '[tea]', '[tea, cake]'], 's30 m ns')}
        ${k.box('f', -110, -290, 220, 150, k.in(0, -205, 'f', 's64'), k.C.focus)}${k.arrow('a0', -192, -215, -118, -215, k.C.ink, 7)}${k.arrow('a1', 118, -215, 192, -215, k.C.ink, 7)}
        ${k.box('u', 200, -310, 260, 290, k.in(330, -265, 'screen', 's30 cd'), k.C.card)}${k.t('u0', 330, -165, 'empty', 's32 cd ns')}${k.box('u1', 225, -240, 210, 60, k.in(330, -200, 'Tea', 's30'), k.C.lgreen, 10)}${k.box('u2', 225, -170, 210, 60, k.in(330, -130, 'Cake', 's30'), k.C.lgreen, 10)}${k.box('u3', 225, -92, 210, 56, k.in(330, -54, 'Pay', 's30'), k.C.focus, 28)}
        ${k.box('i', -460, 20, 450, 150, k.in(-235, 68, 'steps', 's34') + k.in(-235, 115, 'find it, change it, hide it', 's28 ct') + k.in(-235, 152, 'forget one: a bug', 's25 cd'), k.C.lterra)}${k.box('d', 10, 20, 450, 150, k.in(235, 68, 'result', 's34') + k.in(235, 115, 'for this state, show this', 's28 cg') + k.in(235, 152, 'React does the rest', 's25 cd'), k.C.lgreen)}
        ${k.t('e', 0, 255, 'UI = f(state)', 's56 m cg')}`,
      anim: a => { a.pop('s', 0.4); a.seq('sv', 0, 0.6); a.arr('a0', 1, 0.2); a.pop('f', 1.2); a.arr('a1', 1.8, 0.2); a.pop('u', 2); a.fin('u0', 2.2); a.seq('sv', 1, 3.4); a.bump('f', 3.7); a.out('u0', 3.9); a.pop('u1 u3', 4.1, 0.1); a.seq('sv', 2, 5.2); a.bump('f', 5.5); a.pop('u2', 5.8); a.pop('i', 7); a.pop('d', 7.8); a.fin('e', 8.8); }
    },
    {
      name: "Render and commit", h2: "Render is thinking, commit is touching",
      simple: "An architect compares the old plan and the new plan on paper. Only when he is sure, he sends one worker: \"change this one window\". The house is not built again.",
      tech: "**Render phase**: React calls your components and gets a new tree of plain objects (the **virtual DOM**). It compares it with the last one: **reconciliation**. A general tree comparison would cost O(n³), so React uses two rules and needs O(n): another **type** (`div` to `span`) means throw away and build new, and **keys** name the children in a list. **Commit phase**: only the real differences go into the DOM, in one go. Then `useLayoutEffect`, then the browser paints, then `useEffect`. So \"it renders again\" does **not** mean that the DOM changes.",
      say: "In the render phase React calls components and diffs the trees, in the commit phase it applies the minimal DOM changes. Different element types are replaced, and keys match list items. A re-render is not a DOM update.",
      draw: k => {
        const T = (p, x, c) => [[x, -260], [x - 90, -165], [x + 90, -165], [x - 130, -70], [x - 50, -70], [x + 90, -70]].map(([a, b], i) => k.node(p + i, a, b, '', 26, c)).join('') + [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5]].map(([a, b], i) => { const P = [[x, -260], [x - 90, -165], [x + 90, -165], [x - 130, -70], [x - 50, -70], [x + 90, -70]]; return k.line(p + 'l' + i, P[a][0], P[a][1] + 26, P[b][0], P[b][1] - 26, k.C.ink, 4); }).join('');
        return k.t('h0', -300, -305, 'before', 's28 cd') + T('a', -300, k.C.lblue) + k.t('h1', 20, -305, 'after', 's28 cd') + T('b', 20, k.C.lblue) + k.arrow('d', 175, -165, 235, -165, k.C.ink, 6) +
          k.box('dom', 245, -260, 215, 190, k.in(352, -212, 'real DOM', 's30') + k.in(352, -150, '1 change', 's36 cg'), k.C.card) +
          [['render', 'call, compare', 'lblue'], ['commit', 'change the DOM', 'focus'], ['paint', 'you see it', 'lgreen'], ['effects', 'useEffect', 'lamber']].map(([n, x, c], i) => k.box('s' + i, -460 + i * 232, 15, 220, 115, k.in(-350 + i * 232, 65, n, 's34') + k.in(-350 + i * 232, 107, x, i === 3 ? 's25 m cd' : 's26 cd'), k.C[c])).join('') +
          k.t('t', 0, 195, 'other type: build new. same type: change it. lists: look at the key', 's30') + k.t('e', 0, 275, 'a new render is not a new DOM', 's40 cg');
      },
      anim: a => { a.fin('h0', 0.4); a.pop('a0 a1 a2 a3 a4 a5', 0.6, 0.06); a.draw('al0 al1 al2 al3 al4', 1, 0.3); a.fin('h1', 2); a.pop('b0 b1 b2 b3 b4 b5', 2.2, 0.06); a.draw('bl0 bl1 bl2 bl3 bl4', 2.6, 0.3); a.fill('b4', 3.6, 'terra'); a.bump('b4', 3.7, 1.3); a.arr('d', 4.4, 0.3); a.pop('dom', 4.8); a.pop('s0', 5.8); a.pop('s1', 6.3); a.pop('s2', 6.8); a.pop('s3', 7.3); a.fin('t', 8.2); a.fin('e', 9.2); }
    },
    {
      name: "Keys", h2: "Keys: names on the chairs",
      simple: "Three children sit on three chairs, and each has a drink. A new child sits down in front. If you only count \"chair 1, chair 2\", every child gets the wrong drink. With names, each keeps its own.",
      tech: "The **key** tells React which item is which. With `key={index}` a new first item makes React think: item 0 changed, item 1 changed, and so on. **State** and typed text in an input stay at the **position** and end up at the wrong item. Use a stable id from your data. `Math.random()` is worst: each render is a new key, so everything is built again. The index is fine only if the list never changes its order. A useful trick: give a component another `key`, and React **resets** its state: `<Form key={userId} />`.",
      say: "Keys give list items identity. With the index, inserting or sorting attaches state to the wrong item, so I use stable ids. Changing a key on purpose resets a component's state.",
      draw: k => {
        const row = (p, y, names, inputs, bad) => names.map((n, i) => k.box(p + i, -300 + i * 190, y, 176, 104, k.in(-212 + i * 190, y + 42, n, 's30') + k.in(-212 + i * 190, y + 84, inputs[i], 's25 ' + (bad && bad[i] ? 'ct' : 'cd')), bad && bad[i] ? k.C.lterra : k.C.lgreen, 12)).join('');
        return k.t('l0', -455, -245, 'before', 's28 st cd') + row('a', -310, ['Asha', 'Ravi', 'Sana'], ['tea', 'milk', 'coffee']) +
          k.t('l1', -455, -105, 'index', 's30 st ct m') + row('b', -170, ['Om', 'Asha', 'Ravi', 'Sana'], ['tea', 'milk', 'coffee', ''], [1, 1, 1, 1]) +
          k.t('l2', -455, 35, 'id', 's30 st cg m') + row('c', -30, ['Om', 'Asha', 'Ravi', 'Sana'], ['', 'tea', 'milk', 'coffee']) +
          k.code('q', -460, 115, ['list.map(p => <Row key={p.id} />)', '<Form key={userId} />      // new user: empty form'], 920, 28) + k.t('e', 0, 290, 'the key belongs to the thing, not to the place', 's36 cg');
      },
      anim: a => { a.fin('l0', 0.4); a.pop('a0 a1 a2', 0.6, 0.12); a.fin('l1', 2); a.pop('b0 b1 b2 b3', 2.2, 0.12); a.shake('b0 b1 b2 b3', 3.4); a.fin('l2', 4.4); a.pop('c0 c1 c2 c3', 4.6, 0.12); a.pop('q', 6.2); a.hl('q', 0, 6.8, 28); a.hl('q', 1, 7.6, 28); a.fin('e', 8.8); }
    },
    {
      name: "Why it renders", h2: "Why does it render again?",
      simple: "The boss gets a new idea, so all people under him must listen again, even if nothing changes for them. Unless one of them has a sign: \"only wake me if my own papers change\".",
      tech: "A component renders again when: its **state** changes, its **parent** renders, or a **context** that it reads changes. Changed props are not a reason of their own: they come **with** the parent. A normal child renders with its parent even if its props are the **same**. `React.memo` lets it skip then. If you set the **same** value (`Object.is`), React stops early. Often no memo is needed: move the state **down** to where it is used, or pass the slow part as `children`, because then it was created by another parent and stays the same.",
      say: "A component re-renders on its own state, on its parent's render, or on consumed context. Before memo I move state down or pass expensive parts as children. memo skips the render if the props are shallowly equal.",
      draw: k => {
        const P = { app: [-250, -280], a: [-390, -160], b: [-110, -160], c: [-390, -40], d: [-190, -40], e: [-30, -40] };
        return [['app', 'a'], ['app', 'b'], ['a', 'c'], ['b', 'd'], ['b', 'e']].map(([x, y]) => k.line(x + y, P[x][0], P[x][1] + 34, P[y][0], P[y][1] - 34, k.C.ink, 4)).join('') + [['app', 'App'], ['a', 'Menu'], ['b', 'Cart'], ['c', 'Item'], ['d', 'Row'], ['e', 'memo']].map(([n, s]) => k.node('n' + n, P[n][0], P[n][1], s, 40, n === 'e' ? k.C.lblue : k.C.card, 24)).join('') +
          [['its own state', 'lgreen'], ['the parent renders', 'lamber'], ['a context changes', 'lpurple']].map(([s, c], i) => k.box('r' + i, 120, -315 + i * 92, 340, 76, k.in(290, -266 + i * 92, s, 's30'), k.C[c], 12)).join('') + k.t('p', 290, -10, 'props alone: no reason', 's28 ct') +
          k.box('f0', -460, 55, 450, 110, k.in(-235, 102, 'move the state down', 's34') + k.in(-235, 144, 'fewer children under it', 's27 cd'), k.C.lgreen) + k.box('f1', 10, 55, 450, 110, k.in(235, 102, '<Slow /> as children', 's30 m') + k.in(235, 144, 'made by somebody else', 's27 cd'), k.C.lgreen) + k.t('t', 0, 220, 'first these two, then memo', 's32 cd') + k.t('e', 0, 295, 'the parent renders, so the child renders', 's36 cg');
      },
      anim: a => { a.draw('appa appb ac bd be', 0.4, 0.4); a.pop('napp na nb nc nd ne', 0.6, 0.08); a.pop('r0', 1.8); a.fill('nb', 2.4, 'focus'); a.pop('r1', 3); a.fill('nd', 3.4, 'focus'); a.flash('ne', 3.8, 'blue', 3); a.pop('r2', 4.8); a.fin('p', 5.6); a.pop('f0', 6.6); a.pop('f1', 7.2); a.fin('t', 8); a.fin('e', 9); }
    },
    {
      name: "State is a photo", h2: "State is a photo of one render",
      simple: "You take a photo of the clock at 3. The clock goes on, but in your photo it is still 3. Every handler looks at the photo of its own render.",
      tech: "`setCount(count + 1)` three times gives **1**, not 3: in this render `count` is 0 all the time, so you ask three times for \"1\". With a function you get the newest value: `setCount(c => c + 1)`. Setting state does **not** change the variable now. It orders a new render. React collects several updates into **one** render: **automatic batching**, since version 18 also in timers and promises. Never change state directly: `cart.push(x)` keeps the same address, so React sees no change. If a value can be **calculated** from others, do not store it as state.",
      say: "State is a snapshot per render, so I use functional updates when the next value depends on the previous one. Updates are batched, and state must be replaced immutably.",
      draw: k => `
        ${k.code('c', -460, -315, ['setCount(count + 1)   // 0 + 1', 'setCount(count + 1)   // 0 + 1', 'setCount(count + 1)   // 0 + 1'], 560, 28)}${k.pill('r0', 290, -240, 'result: 1', k.C.lterra, 40)}
        ${k.code('d', -460, -140, ['setCount(c => c + 1)  // 0 to 1', 'setCount(c => c + 1)  // 1 to 2', 'setCount(c => c + 1)  // 2 to 3'], 560, 28)}${k.pill('r1', 290, -65, 'result: 3', k.C.lgreen, 40)}
        ${k.box('b', -460, 45, 296, 110, k.in(-312, 92, 'three updates', 's30') + k.in(-312, 134, 'one render', 's30 cg'), k.C.lblue)}${k.box('m', -150, 45, 296, 110, k.in(-2, 92, 'cart.push(x)', 's30 m') + k.in(-2, 134, 'React sees nothing', 's27 ct'), k.C.lterra)}${k.box('n', 160, 45, 300, 110, k.in(310, 92, '[...cart, x]', 's30 m') + k.in(310, 134, 'a new list', 's27 cg'), k.C.lgreen)}
        ${k.t('t', 0, 215, 'total = sum(cart): calculate it, do not store it', 's32')}${k.t('e', 0, 290, 'set does not change it now, it orders a new photo', 's36 cg')}`,
      anim: a => { a.pop('c', 0.4); a.hl('c', 0, 1.2, 28); a.hl('c', 1, 1.7, 28); a.hl('c', 2, 2.2, 28); a.pop('r0', 2.8); a.pop('d', 3.8); a.hl('d', 0, 4.6, 28); a.hl('d', 1, 5.1, 28); a.hl('d', 2, 5.6, 28); a.pop('r1', 6.2); a.pop('b', 7); a.pop('m', 7.6); a.pop('n', 8.2); a.fin('t', 9); a.fin('e', 9.9); }
    },
    {
      name: "Transitions", h2: "Urgent and not so urgent",
      simple: "A good waiter carries a big tray of plates, but when a guest calls \"fire!\", he puts the tray down at once, helps, and then goes on with the plates.",
      tech: "**Fiber** (since React 16) cuts the render work into small units. Since React 18 rendering can be **paused**, continued or thrown away: **concurrent rendering**. `startTransition(() => setResults(...))` marks an update as **not urgent**. Typing stays quick, and the big list follows. `useTransition` also gives `isPending` for a small spinner, and `useDeferredValue(query)` gives a value that may be a little late. It does **not** make the work faster, only the order is better. Only the render phase can be interrupted. The **commit** always runs in one piece.",
      say: "Fiber makes rendering interruptible. I wrap heavy, non-urgent updates in startTransition so typing stays responsive. It is about priority, not about less work, and the commit phase is never interrupted.",
      draw: k => `
        ${k.t('h0', -455, -285, 'without', 's30 st')}${k.box('a0', -455, -262, 90, 62, k.in(-410, -222, 'key', 's25'), k.C.lblue, 8)}${k.box('a1', -360, -262, 620, 62, k.in(-50, -222, 'draw 5,000 rows', 's27'), k.C.lterra, 8)}${k.box('a2', 265, -262, 90, 62, k.in(310, -222, 'key', 's25'), k.C.lblue, 8)}${k.t('a3', 415, -222, 'late', 's28 ct')}
        ${k.t('h1', -455, -135, 'startTransition', 's30 st m')}${[['key', 90, 'lblue'], ['rows', 150, 'lgreen'], ['key', 90, 'lblue'], ['rows', 170, 'lgreen'], ['key', 90, 'lblue'], ['rows', 190, 'lgreen']].reduce((r, [s, w, c], i) => { r.h += k.box('b' + i, r.x, -112, w, 62, k.in(r.x + w / 2, -72, s, 's25'), k.C[c], 8); r.x += w + 6; return r; }, { x: -455, h: '' }).h}${k.t('b9', 410, -72, 'smooth', 's28 cg')}
        ${k.code('c', -460, 0, ['setText(e.target.value)               // urgent', 'startTransition(() => setList(big))   // can wait'], 920, 29)}
        ${[['useTransition', 'and isPending'], ['useDeferredValue', 'a little late'], ['commit', 'never interrupted']].map(([n, d], i) => k.box('k' + i, -460 + i * 310, 145, 296, 100, k.in(-312 + i * 310, 190, n, i < 2 ? 's27 m' : 's32') + k.in(-312 + i * 310, 228, d, 's26 cd'), i < 2 ? k.C.lblue : k.C.focus)).join('')}
        ${k.t('e', 0, 305, 'not less work, but a better order', 's36 cg')}`,
      anim: a => { a.fin('h0', 0.4); a.pop('a0', 0.7); a.pop('a1', 1.2); a.pop('a2', 2.2); a.fin('a3', 2.6); a.fin('h1', 3.6); a.pop('b0 b1 b2 b3 b4 b5', 3.9, 0.3); a.fin('b9', 6); a.pop('c', 6.8); a.hl('c', 0, 7.3, 29); a.hl('c', 1, 8, 29); a.pop('k0', 8.8); a.pop('k1', 9.2); a.pop('k2', 9.6); a.fin('e', 10.4); }
    }
  ],
  qa: [
    ["Render phase or commit phase: which one changes the DOM?", "The commit phase. Rendering only calls components and compares."],
    ["Why is the index a bad key?", "After an insert or a sort, state stays at the position and belongs to the wrong item."],
    ["Name the reasons for a re-render.", "Own state, the parent renders, or a consumed context changes."],
    ["setCount(count + 1) three times. Result?", "One more, because count is a snapshot. Use c => c + 1."],
    ["Does startTransition make rendering faster?", "No. It lets urgent updates go first."]
  ]
});
