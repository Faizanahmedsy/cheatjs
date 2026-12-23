BE.chapter({
  n: 3, title: "Design a payment system", lines: ["Design a", "payment system"],
  topics: [["the plan", "pay only once", "the ledger"], ["webhooks", "check every night", "failure"]],
  example: "Running example: Meena pays 499 for a kettle",
  blurb: "The parts of a payment, idempotency keys, a double-entry ledger, webhooks and states, reconciliation, and what to do when nobody answers.", lesson: "module-13c",
  covers: "payment system design, payment service provider, tokenization and PCI, idempotency key, double-entry ledger, integer amounts, payment state machine, webhooks with signatures, retries, unknown state after a timeout, reconciliation, refunds, hot accounts and sharding",
  intro: "In most systems a lost like is not a problem. Here every single row is money. The interviewer does not want speed. He wants to hear how nothing is lost and nothing is paid twice.",
  points: ["What you should never store", "Click twice, pay once", "Why bankers write everything twice", "Who tells you that the money came", "The most dangerous answer: no answer"],
  scenes: [
    {
      name: "The plan", h2: "The parts, and what you do not touch",
      simple: "Billu does not build a bank. He asks a company that is allowed to touch cards. He keeps only a note: \"order 81, 499 rupees, paid, their number is X\".",
      tech: "Questions first: only **pay in**, or also payouts to sellers? Which countries and currencies? Refunds? About 1 million payments a day is only **12 per second** on average, so the hard part is **correctness**, not load. Parts: **checkout** (the order), **payment service** (states and rules), a **PSP** such as Razorpay or Stripe, a **ledger** (the books), a **webhook** receiver, and a nightly check. The card number **never** touches your servers: the form of the PSP sends it directly and gives you a **token**. That keeps you out of most of the **PCI DSS** work.",
      say: "I separate order, payment service, provider adapter, ledger and reconciliation. Card data goes straight to the PSP and I only store a token. Throughput is modest, so I optimise for correctness.",
      draw: k => `
        ${k.sym('u', 'phone', -420, -200, 74, 120, 'Meena', 's28')}${[['order', -270, -240, 'lblue'], ['payment', -70, -240, 'focus'], ['PSP', 160, -240, 'lpurple']].map(([n, x, y, c], i) => k.box('b' + i, x, y, 160, 90, k.in(x + 80, y + 55, n, 's32'), k.C[c]) + k.arrow('a' + i, [-372, -104, 96][i], -195, [-278, -78, 152][i], -195)).join('')}${k.box('bk', 370, -240, 90, 90, k.in(415, -185, 'bank', 's27'), k.C.card)}${k.arrow('a3', 326, -195, 362, -195, k.C.ink, 5, 12)}
        ${k.path('c', 'M-410,-268 C-300,-345 120,-345 230,-250', k.C.terra, 6)}${k.t('ct', -90, -282, 'card number: directly', 's27 ct')}
        ${k.box('l', -70, -100, 160, 90, k.in(10, -45, 'ledger', 's32'), k.C.lgreen)}${k.arrow('a4', 10, -144, 10, -108, k.C.green, 6)}${k.t('tk', 245, -100, 'you keep a token', 's28 cg')}
        ${[['1 million a day', '12 per second'], ['speed', 'not the problem'], ['every row', 'is money']].map(([n, d], i) => k.box('k' + i, -460 + i * 310, 30, 296, 110, k.in(-312 + i * 310, 78, n, 's31') + k.in(-312 + i * 310, 120, d, 's28 cd'), k.C.lamber)).join('')}
        ${k.t('q', 0, 195, 'only pay in? refunds? which countries? ask first', 's32 cd')}${k.t('e', 0, 275, 'never let a card number touch your server', 's38 ct')}`,
      anim: a => { a.pop('u', 0.4); a.arr('a0', 0.8, 0.2); a.pop('b0', 1); a.arr('a1', 1.4, 0.2); a.pop('b1', 1.6); a.arr('a2', 2, 0.2); a.pop('b2', 2.2); a.arr('a3', 2.6, 0.2); a.pop('bk', 2.8); a.arr('a4', 3.4, 0.2); a.pop('l', 3.6); a.draw('c', 4.6, 0.7); a.fin('ct', 5); a.fin('tk', 5.6); a.pop('k0', 6.6); a.pop('k1', 7.1); a.pop('k2', 7.6); a.fin('q', 8.4); a.fin('e', 9.4); }
    },
    {
      name: "Only once", h2: "Click twice, pay once",
      simple: "Meena's net is slow, so she presses Pay again. The seller looks at the number on her slip. \"81? I have done this already, here is the same receipt.\"",
      tech: "The client makes an **idempotency key** (a UUID for this attempt) and sends it with every retry. The server writes the key with a **UNIQUE** constraint **before** it does the work. Second request with the same key: do **not** pay, return the **saved answer**. If the first is still running: 409 or wait. Same key but another amount: an error. Keep keys for 24 hours or longer. Send a key to the **PSP** too, because your own call to them can also be repeated. A disabled button is nice, but it is **not** the protection: the network repeats requests as well.",
      say: "The client sends an idempotency key per payment attempt. I insert it under a unique constraint before calling the provider and replay the stored response for duplicates. The same key goes to the PSP.",
      draw: k => `
        ${k.box('c0', -460, -300, 220, 80, k.in(-350, -250, 'Pay', 's36'), k.C.focus, 40)}${k.box('c1', -460, -170, 220, 80, k.in(-350, -120, 'Pay again', 's34'), k.C.focus, 40)}
        ${k.t('k0', -100, -280, 'key 7f3a', 's30 m')}${k.t('k1', -100, -150, 'key 7f3a', 's30 m')}${k.arrow('a0', -230, -258, 30, -258, k.C.green, 6)}${k.arrow('a1', -230, -128, 30, -128, k.C.terra, 6)}
        ${k.box('s', 40, -310, 190, 250, k.in(135, -262, 'keys', 's30 cd'), k.C.card)}${k.pill('s0', 135, -205, '7f3a', k.C.lgreen, 30, true)}${k.t('s1', 135, -130, 'UNIQUE', 's28 m ct ns')}
        ${k.box('p', 300, -310, 160, 100, k.in(380, -250, 'pay 499', 's29'), k.C.lpurple)}${k.arrow('a2', 238, -260, 292, -260, k.C.green, 6)}${k.box('r', 300, -165, 160, 100, k.in(380, -120, 'the same', 's27') + k.in(380, -85, 'receipt', 's27'), k.C.lgreen)}${k.arrow('a3', 238, -115, 292, -115, k.C.terra, 6)}
        ${[['same key, done', 'give the saved answer', 'lgreen'], ['same key, running', 'please wait', 'lamber'], ['same key, other sum', 'error', 'lterra']].map(([n, d, c], i) => k.box('q' + i, -460 + i * 310, -10, 296, 115, k.in(-312 + i * 310, 39, n, 's29') + k.in(-312 + i * 310, 82, d, 's27 cd'), k.C[c])).join('')}
        ${k.t('t', 0, 165, 'write the key first, then call the PSP', 's34')}${k.t('t2', 0, 215, 'a grey button is not enough: the network repeats too', 's30 cd')}${k.t('e', 0, 295, 'one key, one payment', 's40 cg')}`,
      anim: a => { a.pop('c0', 0.4); a.arr('a0', 1, 0.4); a.fin('k0', 1.1); a.pop('s', 1.5); a.pop('s0', 1.8); a.fin('s1', 2.2); a.arr('a2', 2.8, 0.2); a.pop('p', 3); a.pop('c1', 4); a.arr('a1', 4.5, 0.4); a.fin('k1', 4.6); a.flash('s0', 5, 'terra', 3); a.arr('a3', 5.6, 0.2); a.pop('r', 5.8); a.pop('q0', 6.8); a.pop('q1', 7.3); a.pop('q2', 7.8); a.fin('t', 8.6); a.fin('t2', 9.1); a.fin('e', 9.9); }
    },
    {
      name: "The ledger", h2: "The ledger: write everything twice",
      simple: "Money never appears and never disappears. It only moves. So a book keeper writes two lines: here minus 499, there plus 499. If the sum of all lines is not zero, there is a mistake.",
      tech: "**Double entry**: each movement has at least two lines, and their sum is **zero**. Rows are only **added**, never changed. A refund is a **new** pair in the other direction. The **balance** is the sum of the lines, with a cached value beside it. Amounts are **integers** in the smallest unit (49900 paise), and always with a **currency**. No floats. Write all lines of a movement in **one** transaction. For a wallet lock the row of the account or use a version, so that two payments at once cannot spend the same money. A very busy account (the company's own) gets **split** into many sub-accounts.",
      say: "I keep an append-only double-entry ledger where the lines of each transaction sum to zero, with integer minor units. Balances are derived, refunds are new entries, and hot accounts are split into sub-accounts.",
      draw: k => `
        ${k.box('h', -460, -315, 920, 54, ['account', 'minus', 'plus'].map((s, i) => k.in([-250, 60, 320][i], -279, s, 's27 cd')).join(''), k.C.card, 8)}
        ${[['Meena', '49900', '', 'lterra'], ['Billu', '', '48900', 'lgreen'], ['fee', '', '1000', 'lgreen']].map(([n, m, p, c], i) => k.box('r' + i, -460, -250 + i * 74, 920, 64, k.in(-250, -206 + i * 74, n, 's32') + k.in(60, -206 + i * 74, m, 's32 m') + k.in(320, -206 + i * 74, p, 's32 m'), k.C[c], 8)).join('')}
        ${k.t('s', 0, 15, '49900 = 48900 + 1000', 's40 m cg')}
        ${[['refund', 'two new lines, nothing erased', 'lblue'], ['499.00 as a float', 'no: 49900 paise', 'lterra'], ['balance', 'the sum of the lines', 'lgreen']].map(([n, d, c], i) => k.box('k' + i, -460 + i * 310, 55, 296, 115, k.in(-312 + i * 310, 104, n, 's30') + k.in(-312 + i * 310, 148, d, i ? 's27 cd' : 's21 cd'), k.C[c])).join('')}
        ${k.t('t', 0, 225, 'two payments at once? lock the account row', 's32 ct')}${k.t('e', 0, 300, 'money moves, it never appears', 's40 cg')}`,
      anim: a => { a.pop('h', 0.4); a.pop('r0', 1); a.pop('r1', 1.8); a.pop('r2', 2.4); a.fin('s', 3.4); a.flash('r0 r1 r2', 3.6, 'green', 1); a.pop('k0', 5); a.pop('k1', 5.8); a.pop('k2', 6.6); a.fin('t', 7.8); a.fin('e', 8.8); }
    },
    {
      name: "Webhooks", h2: "The bank calls you back",
      simple: "You do not stand at the window of the bank all day. They ring you when the money is there. But anybody could ring and say so. So you ask for the secret word.",
      tech: "The browser may close before the answer comes, so do not trust the redirect page. The PSP sends a **webhook** to your server. Rules: check the **signature** (HMAC with a shared secret). Answer **200 quickly**, put the work into a **queue**. The same event can come **twice** and in the **wrong order**, so save the event id and let a **state machine** decide: `created`, `pending`, `succeeded`, `failed`, `refunded`. From `succeeded` there is no way back to `pending`. Did no webhook arrive after some minutes? **Ask** the PSP yourself. Only then give the goods.",
      say: "The webhook is the source of truth, not the browser redirect. I verify the signature, acknowledge fast, deduplicate by event id, and only allow legal state transitions. A poller covers missing webhooks.",
      draw: k => `
        ${k.box('p', -460, -300, 170, 100, k.in(-375, -240, 'PSP', 's36'), k.C.lpurple)}${k.arrow('a0', -282, -250, -190, -250, k.C.green, 6)}${k.box('s', -180, -300, 190, 100, k.in(-85, -254, 'signature', 's28') + k.in(-85, -218, 'right?', 's28 cd'), k.C.lamber)}${k.arrow('a1', 18, -250, 70, -250)}${k.sym('q', 'queue', 145, -250, 130, 70, '')}${k.arrow('a2', 220, -250, 262, -250)}${k.node('w', 320, -250, 'worker', 50, k.C.focus, 24)}${k.t('ok', -85, -170, '200 at once', 's27 cg')}
        ${['created', 'pending', 'succeeded', 'refunded'].map((n, i) => k.box('z' + i, -460 + i * 240, -110, 200, 80, k.in(-360 + i * 240, -60, n, 's30'), [k.C.card, k.C.lamber, k.C.lgreen, k.C.lblue][i], 40) + (i ? k.arrow('y' + i, -254 + (i - 1) * 240, -70, -228 + (i - 1) * 240, -70, k.C.green, 6, 13) : '')).join('')}${k.box('f', -220, 5, 200, 72, k.in(-120, 51, 'failed', 's30'), k.C.lterra, 36)}${k.arrow('yf', -120, -24, -120, -2, k.C.terra, 5, 13)}${k.path('bk', 'M110,-24 C100,40 20,30 -40,-18', k.C.terra, 5)}${k.no('x', 45, 16, 22)}
        ${[['twice', 'known id: skip'], ['wrong order', 'the state decides'], ['never comes', 'ask yourself']].map(([n, d], i) => k.box('k' + i, -460 + i * 310, 110, 296, 105, k.in(-312 + i * 310, 156, n, 's32') + k.in(-312 + i * 310, 196, d, 's27 cd'), k.C.lblue)).join('')}
        ${k.t('e', 0, 290, 'the page in the browser proves nothing', 's38 ct')}`,
      anim: a => { a.pop('p', 0.4); a.arr('a0', 0.9, 0.3); a.pop('s', 1.2); a.arr('a1', 1.8, 0.2); a.pop('q', 2); a.fin('ok', 2.4); a.arr('a2', 2.8, 0.2); a.pop('w', 3); a.pop('z0', 4); a.arr('y1', 4.3, 0.2); a.pop('z1', 4.5); a.arr('y2', 4.8, 0.2); a.pop('z2', 5); a.arr('y3', 5.3, 0.2); a.pop('z3', 5.5); a.arr('yf', 5.9, 0.2); a.pop('f', 6); a.draw('bk', 6.6, 0.4); a.pop('x', 7); a.pop('k0', 7.8); a.pop('k1', 8.2); a.pop('k2', 8.6); a.fin('e', 9.7); }
    },
    {
      name: "Reconcile", h2: "Every night: compare the books",
      simple: "In the evening Billu puts his notebook next to the list of the bank. Line by line. One line is missing? He finds it today, not after a year.",
      tech: "**Reconciliation** is the safety net below everything. The PSP and the bank send a **settlement file** each day. A job compares it with your ledger by the payment id. Three results: **equal**, **missing** on your side (a lost webhook: fix it automatically), **missing** on their side, or a **different amount**: a person must look. Count the differences and set an alarm. The money arrives some days later and minus fees, so book the fee as a line of its own. Good systems also check themselves: is the sum of all ledger lines zero? This is the sentence that shows you have seen a real payment system.",
      say: "Even with idempotency and webhooks things drift, so a daily job reconciles the ledger against the provider's settlement report, auto-fixes known cases and alerts people for the rest.",
      draw: k => `
        ${k.t('h0', -235, -290, 'our book', 's34')}${k.t('h1', 235, -290, 'their list', 's34')}
        ${[['81', '499', '81', '499', 1], ['82', '120', '82', '120', 1], ['', '', '83', '90', 0], ['84', '300', '84', '30', 2]].map(([a, b, c, d, o], i) => (a ? k.box('l' + i, -460, -265 + i * 76, 420, 64, k.in(-350, -221 + i * 76, 'no. ' + a, 's29 m') + k.in(-140, -221 + i * 76, b, 's32 m'), o === 1 ? k.C.lgreen : k.C.lterra, 8) : k.box('l' + i, -460, -265 + i * 76, 420, 64, k.in(-250, -221 + i * 76, 'missing', 's28 ct'), k.C.card, 8)) + k.box('r' + i, 40, -265 + i * 76, 420, 64, k.in(150, -221 + i * 76, 'no. ' + c, 's29 m') + k.in(360, -221 + i * 76, d, 's32 m'), o === 1 ? k.C.lgreen : k.C.lterra, 8) + (o === 1 ? k.ok('o' + i, 0, -233 + i * 76, 24) : k.no('o' + i, 0, -233 + i * 76, 24))).join('')}
        ${[['missing here', 'lost webhook: repair', 'lamber'], ['other amount', 'a person looks', 'lterra'], ['all lines', 'must add up to 0', 'lgreen']].map(([n, d, c], i) => k.box('k' + i, -460 + i * 310, 70, 296, 110, k.in(-312 + i * 310, 118, n, 's32') + k.in(-312 + i * 310, 160, d, 's27 cd'), k.C[c])).join('')}
        ${k.t('t', 0, 230, 'find it today, not after a year', 's32')}${k.t('e', 0, 300, 'trust, but compare every night', 's40 cg')}`,
      anim: a => { a.fin('h0 h1', 0.4); for (let i = 0; i < 4; i++) { a.pop('l' + i, 0.8 + i * 1.2); a.pop('r' + i, 1.1 + i * 1.2); a.pop('o' + i, 1.5 + i * 1.2); } a.pop('k0', 6.4); a.pop('k1', 7); a.pop('k2', 7.6); a.fin('t', 8.4); a.fin('e', 9.2); }
    },
    {
      name: "No answer", h2: "The dangerous case: no answer",
      simple: "You call the bank: \"please send 499\". The line goes dead. Did they hear it? If you say \"failed\", maybe the money is gone. If you simply call again, maybe it goes twice.",
      tech: "A **timeout is not a failure**. It is **unknown**. So the state becomes `pending`, never `failed`. Then ask: \"what happened to key 7f3a?\", or retry with the **same** idempotency key and **exponential backoff** with jitter. After some hours: into the manual queue. If one PSP is down: a **circuit breaker** and a **second provider**, but never send the **same** payment to both while the first one is unknown. Show the user the truth: \"we are checking your payment\". Also say what you would watch: success rate for each provider and bank, age of the oldest pending payment, and differences per day.",
      say: "A timeout means unknown, so I keep the payment pending, query the provider by idempotency key and retry with backoff. I never mark it failed or reroute it to another provider until the state is known.",
      draw: k => `
        ${k.box('a', -460, -300, 180, 100, k.in(-370, -240, 'we', 's38'), k.C.lblue)}${k.box('p', 280, -300, 180, 100, k.in(370, -240, 'PSP', 's38'), k.C.lpurple)}${k.arrow('x', -272, -270, 272, -270, k.C.ink, 6)}${k.t('xt', 0, -290, 'pay 499, key 7f3a', 's29 m')}${k.line('y', 272, -225, 20, -225, k.C.terra, 6, true)}${k.no('n', 0, -225, 28)}
        ${[['"failed"', 'and it was paid', 'lterra'], ['"again"', 'and it is paid twice', 'lterra'], ['"pending"', 'ask with the same key', 'lgreen']].map(([n, d, c], i) => k.box('b' + i, -460 + i * 310, -150, 296, 115, k.in(-312 + i * 310, -102, n, 's36') + k.in(-312 + i * 310, -58, d, 's27 cd'), k.C[c])).join('')}
        ${['1 s', '2 s', '4 s', '8 s', '1 h', 'a person'].map((s, i) => k.pill('t' + i, -385 + i * 148, 20, s, i === 5 ? k.C.lamber : k.C.lblue, 28)).join('')}
        ${k.box('w', -460, 75, 920, 84, k.in(0, 128, 'second provider? only when the first answer is known', 's33'), k.C.focus)}
        ${k.t('m', 0, 210, 'watch: success rate, oldest pending payment', 's30 cd')}${k.t('e', 0, 290, 'no answer is not "no"', 's44 ct')}`,
      anim: a => { a.pop('a p', 0.4, 0.1); a.arr('x', 1, 0.5); a.fin('xt', 1.1); a.show('y', 2); a.pop('n', 2.4); a.pop('b0', 3.4); a.shake('b0', 4); a.pop('b1', 4.6); a.shake('b1', 5.2); a.pop('b2', 5.8); for (let i = 0; i < 6; i++) a.pop('t' + i, 6.6 + i * 0.25); a.pop('w', 8.4); a.fin('m', 9.2); a.fin('e', 10); }
    }
  ],
  qa: [
    ["Do you store the card number?", "No. The PSP takes it directly and gives you a token."],
    ["How do you stop a double payment?", "An idempotency key with a unique constraint, written before the PSP is called."],
    ["What is double entry?", "Each movement has at least two lines, and their sum is zero."],
    ["The PSP does not answer in time. What is the state?", "Pending, because the result is unknown. Ask again with the same key."],
    ["What is reconciliation?", "A regular comparison of your ledger with the list of the provider or bank."]
  ]
});
