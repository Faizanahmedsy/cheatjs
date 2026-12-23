BE.chapter({
  n: 4, title: "Four more designs", lines: ["Four more", "designs"],
  topics: [["elevator", "expense splitter", "vending machine"], ["board game", "logger", "which pattern?"]],
  example: "Running example: one office building with an elevator, a snack machine and friends who share a bill",
  blurb: "An elevator, a bill splitter, a vending machine, a board game and a logger, each with the one idea that the interviewer waits for.", lesson: "low-level-design",
  covers: "low level design of an elevator with SCAN, an expense splitter with simplified debts, a vending machine as a state machine, tic-tac-toe and chess with a constant time win check, a logger with levels, sinks and a queue, and how to choose a design pattern",
  intro: "After the parking lot, these come most often. Each one has a key idea. If you name that idea in the first ten minutes, the rest of the round is easy.",
  points: ["Why an elevator does not serve the first caller first", "Three friends, six debts, two payments", "What a machine may do in each state", "Checking the winner without looking at the whole board", "A small list: what you hear, which pattern"],
  scenes: [
    {
      name: "Elevator", h2: "Elevator: go up first, then down",
      simple: "If the elevator goes to the first caller, then to the second, it drives up and down all day. Better: it goes up, takes everyone on the way, and only then turns around.",
      tech: "Classes: `Elevator` (floor, direction, state), `Request`, `Controller`, `Button`. The key idea is the order: keep the stops above in an ascending **sorted set** and those below in a descending one. Serve all in the current **direction**, then turn: the **SCAN** idea from disk scheduling. `first come, first served` would waste most of the trips. With several elevators a **Dispatcher** (**Strategy**) picks the best: an elevator that already moves towards the caller, or a free one that is near. States: idle, moving up, moving down, door open, out of service.",
      say: "I keep two sorted sets of stops and serve everything in the current direction before turning, like SCAN. For several cars a dispatcher strategy picks the one with the lowest cost.",
      draw: k => `
        ${Array.from({ length: 7 }, (_, i) => k.line('f' + i, -440, 100 - i * 65, -180, 100 - i * 65, k.C.depth, 4) + k.t('n' + i, -465, 90 - i * 65, i, 's26 cd m')).join('')}
        ${k.box('e', -345, 40, 70, 60, '', k.C.focus, 6)}
        ${[2, 4, 6, 1].map((f, i) => k.dot('r' + i, -215, 70 - f * 65, k.C.terra, 13)).join('')}
        ${k.box('u', -90, -300, 260, 130, k.in(40, -250, 'stops above', 's32') + k.in(40, -200, '4, 6', 's38 m'), k.C.lgreen)}${k.box('d', -90, -150, 260, 130, k.in(40, -100, 'stops below', 's32') + k.in(40, -50, '2, 1', 's38 m'), k.C.lamber)}
        ${k.box('s', 200, -300, 260, 280, k.in(330, -250, 'state', 's34') + ['idle', 'up', 'down', 'door open'].map((x, i) => k.in(330, -195 + i * 48, x, 's30')).join(''), k.C.lblue)}
        ${k.box('x', -90, 10, 550, 90, k.in(185, 66, 'Dispatcher: which elevator?', 's34'), k.C.lpurple)}
        ${k.t('t', 0, 190, 'first come, first served: up, down, up, down', 's32 ct')}${k.t('e2', 0, 265, 'take everybody on the way, then turn', 's38 cg')}`,
      anim: a => { a.draw('f0 f1 f2 f3 f4 f5 f6', 0.4, 0.4); a.fin('n0 n1 n2 n3 n4 n5 n6', 0.6); a.pop('e', 1); a.mv('e', 1.2, 0, -195, 0.05); a.pop('r0 r1 r2 r3', 1.6, 0.1); a.pop('u', 2.6); a.pop('d', 3.1); a.mv('e', 3.9, 0, -260, 0.5); a.out('r1', 4.4); a.mv('e', 4.7, 0, -390, 0.6); a.out('r2', 5.3); a.mv('e', 5.8, 0, -130, 0.9); a.out('r0', 6.7); a.mv('e', 7, 0, -65, 0.4); a.out('r3', 7.4); a.pop('s', 7.8); a.pop('x', 8.4); a.fin('t', 9); a.fin('e2', 9.8); }
    },
    {
      name: "Bill splitter", h2: "Who pays whom?",
      simple: "Asha paid the taxi, Ravi the food, Sana the tickets. Do not send money in circles. Write only one number for each person: plus or minus. Then the ones with minus pay the ones with plus.",
      tech: "`Expense` has a payer, an amount and `Split` parts. The way to divide is a **Strategy**: equal, exact amounts or percent. Check that the parts add up to the total, and give the last paisa to one person. Keep a **net balance** per user: `paid - share`. To **simplify debts**: take the biggest debtor and the biggest creditor, settle the smaller amount, repeat. With `n` people that is at most **n - 1** payments. Finding the true minimum is **NP-hard**, so this greedy way is what people use. All in one transaction, and money as integers.",
      say: "I keep one net balance per user and settle greedily between the largest debtor and creditor, which needs at most n minus one payments. The split type is a strategy, amounts are integer paise.",
      draw: k => {
        const P = [['Asha', -330, -200], ['Ravi', -130, -200], ['Sana', -230, -40]], B = [['Asha', '+300', 'lgreen'], ['Ravi', '-100', 'lterra'], ['Sana', '-200', 'lterra']];
        return P.map(([n, x, y], i) => k.node('p' + i, x, y, n, 52, k.C.lblue, 28)).join('') + k.arrow('a0', -276, -218, -186, -218, k.C.terra, 5) + k.arrow('a1', -186, -182, -276, -182, k.C.terra, 5) + k.arrow('a2', -300, -152, -262, -88, k.C.terra, 5) + k.arrow('a3', -244, -94, -282, -158, k.C.terra, 5) + k.arrow('a4', -160, -152, -198, -88, k.C.terra, 5) + k.arrow('a5', -216, -94, -178, -158, k.C.terra, 5) + k.t('t0', -230, 60, 'six debts', 's34 ct') +
          k.arrow('m', -40, -130, 40, -130, k.C.ink, 7) + B.map(([n, v, c], i) => k.box('b' + i, 70, -290 + i * 90, 390, 74, k.in(170, -243 + i * 90, n, 's34') + k.in(350, -243 + i * 90, v, 's36 m'), k.C[c], 12)).join('') + k.t('t1', 265, 10, 'one number per person', 's30 cd') +
          k.box('r0', -460, 105, 450, 80, k.in(-235, 157, 'Sana pays Asha 200', 's32'), k.C.lgreen, 12) + k.box('r1', 10, 105, 450, 80, k.in(235, 157, 'Ravi pays Asha 100', 's32'), k.C.lgreen, 12) + k.t('e', 0, 255, 'two payments instead of six', 's40 cg');
      },
      anim: a => { a.pop('p0 p1 p2', 0.4, 0.12); a.arr('a0 a1 a2 a3 a4 a5', 1.2, 0.3); a.fin('t0', 2.6); a.arr('m', 3.4, 0.3); a.pop('b0', 3.8); a.pop('b1', 4.3); a.pop('b2', 4.8); a.fin('t1', 5.4); a.flash('b0 b2', 6.2, 'green', 1); a.pop('r0', 6.6); a.flash('b0 b1', 7.4, 'green', 1); a.pop('r1', 7.8); a.fin('e', 8.8); }
    },
    {
      name: "Vending machine", h2: "Vending machine: it depends on the state",
      simple: "Press the button without money: nothing. Press it after paying: a drink comes. The same button, but the machine is in a different mood.",
      tech: "States: `Idle`, `HasMoney`, `Dispensing`, `OutOfStock`. Each state is a class with the same methods: `insert()`, `select()`, `refund()`. The machine just calls `state.select(item)`, and the state decides and sets the next one. No long `if` with five booleans. Details that give points: **change** (a greedy choice works for normal coins, but not for every coin system), what happens if the item is **stuck** after payment, and a lock, so that two buttons at once do not give two drinks.",
      say: "This is the State pattern: every state implements the same interface and decides what an action does and which state comes next. The machine only delegates.",
      draw: k => `
        ${[['Idle', -310, -230, 'lblue'], ['HasMoney', 80, -230, 'lgreen'], ['Dispensing', 80, -20, 'focus'], ['OutOfStock', -310, -20, 'lterra']].map(([s, x, y, c], i) => k.box('s' + i, x - 115, y - 45, 230, 90, k.in(x, y + 12, s, 's34'), k.C[c], 45)).join('')}
        ${k.arrow('a0', -190, -245, -42, -245, k.C.green, 6)}${k.t('t0', -116, -262, 'insert', 's28')}${k.arrow('a1', -42, -212, -190, -212, k.C.terra, 5)}${k.t('t1', -116, -172, 'refund', 's28 ct')}${k.arrow('a2', 80, -178, 80, -72, k.C.green, 6)}${k.t('t2', 145, -115, 'select', 's28')}${k.arrow('a3', -30, -62, -215, -185, k.C.green, 6)}${k.t('t3', -90, -85, 'done', 's28')}${k.arrow('a4', -42, -5, -188, -5, k.C.terra, 5)}${k.t('t4', -116, 30, 'empty', 's28 ct')}
        ${k.t('q0', 350, -245, 'select', 's30 m')}${k.t('q1', 350, -205, 'in Idle: nothing', 's28 ct')}${k.t('q2', 350, -145, 'in HasMoney:', 's28')}${k.t('q3', 350, -105, 'a drink', 's28 cg')}
        ${k.code('c', -460, 85, ['select(item) { this.state.select(this, item) }', '// the machine asks its state, no if-else'], 920, 30)}
        ${k.t('e', 0, 285, 'change for 6 with coins 4, 3, 1: greedy gives 3 coins, best is 2', 's32 ca')}`,
      anim: a => { a.pop('s0', 0.4); a.arr('a0', 1, 0.4); a.fin('t0', 1.1); a.pop('s1', 1.5); a.arr('a1', 2.2, 0.3); a.fin('t1', 2.3); a.arr('a2', 2.9, 0.3); a.fin('t2', 3); a.pop('s2', 3.3); a.arr('a3', 4, 0.4); a.fin('t3', 4.1); a.arr('a4', 4.7, 0.3); a.fin('t4', 4.8); a.pop('s3', 5.1); a.fin('q0', 5.9); a.fin('q1', 6.3); a.fin('q2', 6.9); a.fin('q3', 7.2); a.pop('c', 7.9); a.fin('e', 9.2); }
    },
    {
      name: "Board game", h2: "Tic-tac-toe: who has won?",
      simple: "After each move you could look at the whole board. Or you keep a small tally at the end of each row: X is plus one, O is minus one. If one tally shows 3, somebody has won.",
      tech: "Classes: `Game`, `Board`, `Player`, `Move`. The simple check after a move costs O(n) or O(n²). The clever one: keep a **counter** for each row, each column and both diagonals. X adds 1, O subtracts 1. If a counter reaches `n` or `-n`, this player wins: **O(1)** per move, on a board of any size. For **chess** the key idea is another one: each `Piece` knows its own `possibleMoves(board)` (**polymorphism**), and the game checks if the own king is safe afterwards. **Undo** is a stack of moves (**Command**).",
      say: "I keep one counter per row, column and diagonal, plus one for X and minus one for O, so the win check is O(1). In chess each piece knows its own moves, and undo is a stack of commands.",
      draw: k => {
        const M = [['X', 0, 0], ['O', 1, 0], ['X', 1, 1], ['O', 0, 2], ['X', 2, 2]], X = -330, Y = -290, S = 100;
        return Array.from({ length: 9 }, (_, i) => k.box('c' + i, X + (i % 3) * S, Y + ((i / 3) | 0) * S, S - 8, S - 8, '', k.C.card, 8)).join('') + M.map(([p, r, c], i) => k.t('m' + i, X + c * S + 46, Y + r * S + 66, p, p === 'X' ? 's64 ct ns' : 's64 cg ns')).join('') +
          [0, 1, 2].map(r => k.pill('r' + r, X + 345, Y + 46 + r * S, ['0', '0', '+1'][r], k.C.lamber, 28)).join('') + [0, 1, 2].map(c => k.pill('k' + c, X + c * S + 46, Y + 335, ['0', '+1', '0'][c], k.C.lamber, 28)).join('') + k.pill('d', X + 375, Y + 345, '+3', k.C.focus, 40) + k.line('w', X + 20, Y + 20, X + 272, Y + 272, k.C.green, 10) +
          k.box('p', 160, -290, 300, 190, k.in(310, -240, 'X: +1, O: -1', 's32') + k.in(310, -185, 'reaches 3 or -3?', 's30') + k.in(310, -135, 'won', 's38 cg'), k.C.lgreen) + k.pill('o', 310, -40, 'O(1) per move', k.C.lgreen, 32) +
          [['chess', 'each piece knows its moves'], ['undo', 'a stack of moves']].map(([x, y], i) => k.box('q' + i, -460 + i * 470, 115, 450, 90, k.in(-400 + i * 470, 171, x, 's30') + k.in(-182 + i * 470, 170, y, 's25 cd'), k.C.lblue, 14)).join('') + k.t('e', 0, 280, 'count while you play, do not search after it', 's36 cg');
      },
      anim: a => { a.pop('c0 c1 c2 c3 c4 c5 c6 c7 c8', 0.4, 0.05); a.pop('p', 1.2); [0, 1, 2, 3, 4].forEach(i => a.fin('m' + i, 2.2 + i * 0.7)); a.pop('r0 r1 r2', 5.8, 0.1); a.pop('k0 k1 k2', 6.2, 0.1); a.pop('d', 6.8); a.draw('w', 7.2, 0.5); a.pop('o', 7.8); a.pop('q0', 8.5); a.pop('q1', 9); a.fin('e', 9.9); }
    },
    {
      name: "Logger", h2: "A logger, and a notification service",
      simple: "A letter office: each letter gets a stamp (note, warning, alarm). Small notes go into the drawer. Alarms also ring the phone. And the writer does not wait until the letter has arrived.",
      tech: "`Logger.log(level, message)`. **Levels** are ordered: debug, info, warn, error. Everything below the limit is dropped. **Sinks** are an interface: console, file, network (**Strategy**), and one message can go to several (**Observer**). Do not write in the thread of the user: put it into a bounded **queue**, and one worker writes in **batches**. Decide what happens when it is full: drop debug, never drop errors. A **notification** service is the same shape: channels (email, SMS, push), templates, user preferences, retries, and an id, so that nothing is sent twice.",
      say: "Levels filter, sinks are pluggable, and a bounded queue with a batching worker keeps the caller fast. A notification service has the same shape, plus user preferences, retries and deduplication.",
      draw: k => `
        ${['debug', 'info', 'warn', 'error'].map((s, i) => k.pill('l' + i, -390, -280 + i * 72, s, [k.C.card, k.C.lblue, k.C.lamber, k.C.lterra][i], 30)).join('')}${k.box('f', -290, -315, 90, 290, k.in(-245, -180, 'limit', 's26') + k.in(-245, -145, 'info', 's28 m'), k.C.focus, 12)}${k.no('x', -290, -280, 24)}
        ${k.t('qt', -45, -240, 'queue', 's28 cd')}${k.cells('q', ['', '', '', ''], -145, -215, 50, {})}${k.arrow('a0', -195, -190, -152, -190)}${k.arrow('a1', 62, -190, 105, -190)}${k.node('w', 155, -190, 'worker', 48, k.C.lpurple, 24)}
        ${['console', 'file', 'network'].map((s, i) => k.box('s' + i, 270, -310 + i * 90, 190, 72, k.in(365, -264 + i * 90, s, 's30'), k.C.lgreen, 12) + k.arrow('b' + i, 205, -200 + i * 10, 262, -274 + i * 90, k.C.ink, 4)).join('')}
        ${k.t('t', 0, -80, 'the caller does not wait', 's30 cg')}
        ${k.t('h', 0, 35, 'a notification service has the same shape', 's34')}
        ${[['what', 'template'], ['who', 'preferences'], ['how', 'email, SMS, push'], ['once', 'id, retries']].map(([p, q], i) => k.box('n' + i, -460 + i * 232, 70, 220, 120, k.in(-350 + i * 232, 118, p, 's34') + k.in(-350 + i * 232, 162, q, 's25 cd'), k.C.lblue)).join('')}
        ${k.t('e', 0, 270, 'queue full? drop debug, never drop an error', 's34 ct')}`,
      anim: a => { a.pop('l0 l1 l2 l3', 0.4, 0.12); a.pop('f', 1.4); a.pop('x', 1.9); a.dim('l0', 2); a.fin('qt', 2.5); a.arr('a0', 2.6, 0.2); a.pop('q_0 q_1 q_2 q_3', 2.8, 0.1); a.fill('q_1 q_2 q_3', 3.6, 'lamber'); a.fin('t', 3.8); a.arr('a1', 4.4, 0.2); a.pop('w', 4.6); a.arr('b0 b1 b2', 5.1, 0.2); a.pop('s0 s1 s2', 5.3, 0.12); a.fin('h', 6.8); a.pop('n0 n1 n2 n3', 7.2, 0.2); a.fin('e', 9); }
    },
    {
      name: "Which pattern", h2: "What you hear, which pattern",
      simple: "Doctors listen to words: \"it hurts when I climb stairs\". You can do the same: some sentences in a question point to one pattern.",
      tech: "\"Different ways to calculate\": **Strategy**. \"Tell others when it changes\": **Observer**. \"It behaves differently depending on its status\": **State**. \"Create one of several types\": **Factory**. \"Many optional settings\": **Builder**. \"Add extras, in any mix\": **Decorator**. \"Undo\" or \"do it later\": **Command**. \"Pass it on until somebody can handle it\": **Chain of responsibility**, such as approvals or middleware. \"The library has a different interface\": **Adapter**. First describe the **problem**, then the name. A pattern without a problem only makes the code longer.",
      say: "I describe the problem first and then name the pattern, for example undo means Command and changing algorithms means Strategy. I avoid patterns when a simple function is enough.",
      draw: k => [['many ways to calculate', 'Strategy'], ['tell the others', 'Observer'], ['depends on its status', 'State'], ['make one of many types', 'Factory'], ['extras in any mix', 'Decorator'], ['undo, do it later', 'Command'], ['pass it on until one can', 'Chain']].map(([q, p], i) => k.box('q' + i, -460, -325 + i * 78, 520, 64, k.in(-200, -282 + i * 78, q, 's30'), k.C.lamber, 12) + k.arrow('a' + i, 68, -293 + i * 78, 132, -293 + i * 78) + k.box('p' + i, 142, -325 + i * 78, 318, 64, k.in(301, -281 + i * 78, p, 's32'), k.C.lgreen, 12)).join('') + k.t('e', 0, 285, 'no problem? then no pattern', 's38 ct'),
      anim: a => { for (let i = 0; i < 7; i++) { a.pop('q' + i, 0.4 + i * 1.15); a.arr('a' + i, 0.8 + i * 1.15, 0.2); a.pop('p' + i, 1 + i * 1.15); } a.fin('e', 9); }
    }
  ],
  qa: [
    ["Which algorithm idea fits an elevator?", "SCAN: serve all stops in the current direction, then turn."],
    ["How many payments are needed at most for n friends?", "n minus 1, with one net balance per person and a greedy match."],
    ["Which pattern fits a vending machine?", "State: each state decides what insert, select and refund do."],
    ["How do you check a win in O(1)?", "Counters for each row, column and diagonal: X adds 1, O subtracts 1."],
    ["Which pattern gives undo?", "Command: keep a stack of actions that can be reversed."]
  ]
});
