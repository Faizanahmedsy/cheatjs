BE.chapter({
  n: 5, title: "Messages: services that do not wait", lines: ["Messages:", "nobody waits"],
  topics: [["SQS", "visibility", "dead letters"], ["SNS fan-out", "EventBridge", "Step Functions"]],
  example: "Running example: one order, many jobs",
  blurb: "SQS, visibility timeout, dead letters, SNS fan-out, EventBridge and Step Functions.", lesson: "messaging",
  covers: "SQS, visibility timeout and idempotency, dead-letter queues, SNS fan-out, EventBridge, Kinesis, Step Functions and sagas",
  intro: "When a customer pays, the shop must send an email, update stock and create an invoice. If all of that happens while the customer waits, the shop is slow and easy to break. Messages fix this.",
  points: ["A queue between two services", "Why a message can arrive twice", "What to do with messages that always fail", "One event, many listeners", "Long flows with steps"],
  scenes: [
    {
      name: "SQS", h2: "SQS: a queue between two services",
      simple: "The waiter puts the order slip on a rail and goes to the next table. The cook takes slips one by one. On a busy night the rail gets longer, but no order is lost.",
      tech: "**SQS** keeps messages until a consumer handles and **deletes** them. The producer does not wait, so a slow or broken consumer does not stop it. Workers can scale with the **queue length**. **Standard** queues have nearly unlimited throughput, deliver **at least once**, and keep the order only roughly. **FIFO** queues keep the order inside a group and remove duplicates, with lower throughput. Messages stay for 4 days by default, and up to 14.",
      say: "I put SQS between the API and slow work. The API answers at once, spikes wait in the queue, and workers scale by queue length.",
      draw: k => `
        ${k.sym('a', 'server', -380, -130, 100, 140, 'API')}${k.box('q', -240, -190, 430, 120, '', k.C.card, 60)}${k.t('qt', -25, -215, 'SQS', 's34')}
        ${[0, 1, 2, 3, 4].map(i => k.dot('m' + i, -330, -130, k.C.amber, 22)).join('')}
        ${[0, 1].map(i => k.sym('w' + i, 'server', 340, -230 + i * 190, 90, 126, '')).join('')}${k.t('wt', 340, 60, 'workers', 's28')}
        ${k.pill('r', -330, 60, 'reply: 50 ms', k.C.lgreen, 30)}
        ${k.pill('p1', -210, 190, 'standard: fast, may repeat', k.C.lamber, 28)}${k.pill('p2', 220, 190, 'FIFO: exact order', k.C.lblue, 28)}
        ${k.t('e', 0, 305, 'busy night? the queue gets longer, nothing is lost', 's32 cg')}`,
      anim: a => { a.pop('a', 0.4); a.pop('q', 0.8); a.fin('qt', 1); a.pop('w0', 1.4); a.fin('wt', 1.6); for (let i = 0; i < 5; i++) a.fly('m' + i, [[-330, -130], [135 - i * 80, -130]], 2.2 + i * 0.35, 0.6, true); a.pop('r', 3); a.pop('w1', 4.9);
        [[0, -230], [1, -40], [2, -230], [3, -40]].forEach(([m, y], i) => a.fly('m' + m, [[135 - m * 80, -130], [330, y]], 5.6 + i * 0.6, 0.5)); a.pop('p1', 8.4); a.pop('p2', 8.9); a.fin('e', 9.7); }
    },
    {
      name: "Visibility", h2: "Why a message can arrive twice",
      simple: "You take a slip, and a 30 second timer starts. If you are not finished in time, the slip goes back on the rail, and another cook starts the same dish.",
      tech: "When a worker receives a message, it becomes hidden for the **visibility timeout** (30 seconds by default). If the worker does not **delete** it in time, it appears again. So set the timeout **well above** the usual processing time, or extend it while working. A worker can also crash after the work but before the delete. That is why every consumer must be **idempotent**: handling the same message twice has the same effect as once, for example by storing the message ID.",
      say: "SQS is at least once, so I make consumers idempotent and set the visibility timeout above the processing time.",
      draw: k => `
        ${k.box('q', -440, -230, 240, 130, k.in(-320, -255, '', 's28'), k.C.card, 60)}${k.t('qt', -320, -255, 'queue', 's30')}
        ${k.sym('w1', 'server', 20, -230, 90, 126, '')}${k.t('t1', 85, -220, 'worker 1: needs 60 s', 's30 st')}${k.sym('w2', 'server', 20, 10, 90, 126, '')}${k.t('t2', 85, 20, 'worker 2: takes it too', 's30 st ct')}
        ${k.dot('m', -320, -165, k.C.amber, 26)}${k.dot('n', -320, -165, k.C.amber, 26)}
        <g id="s${k.i}_b" class="pp" opacity="0"><rect x="85" y="-195" width="330" height="36" rx="18" fill="${k.C.card}" stroke="${k.C.ink}" stroke-width="4"/></g><g id="s${k.i}_f" opacity="0"><rect class="bx" x="89" y="-191" width="4" height="28" rx="14" fill="${k.C.terra}"/></g>
        ${k.t('t3', 250, -115, '30 s timer', 's28 cd')}
        ${k.pill('p1', -230, 165, 'timer longer than the work', k.C.lgreen, 27)}${k.pill('p2', 235, 165, 'remember the message ID', k.C.lamber, 27)}
        ${k.t('e', 0, 280, 'twice must feel like once: idempotent', 's36 cg')}`,
      anim: a => { a.pop('q', 0.4); a.fin('qt', 0.5); a.pop('w1', 0.9); a.fin('t1', 1); a.pop('w2', 1.3); a.fly('m', [[-320, -165], [10, -230]], 2, 0.7, true); a.pop('b', 2.8); a.fin('f t3', 2.9); a.grow('f', 3, { width: 322 }, 2.4); a.shake('b', 5.4); a.fly('n', [[10, -200], [-320, -165]], 5.7, 0.5, true); a.fly('n', [[-320, -165], [10, 10]], 6.5, 0.7, true); a.fin('t2', 7.2); a.pop('p1', 8); a.pop('p2', 8.5); a.fin('e', 9.3); }
    },
    {
      name: "Dead letters", h2: "Dead-letter queue: the problem tray",
      simple: "One slip cannot be read. The cook tries three times, then puts it in a tray for the manager and goes on. Otherwise the kitchen would stop because of one bad slip.",
      tech: "A **poison message** fails each time, for example because of bad data. Set **maxReceiveCount**, such as 3 or 5. After that SQS moves the message to a **dead-letter queue**. Put a CloudWatch **alarm** on that queue, look at the messages, fix the bug, and send them back with **redrive**. For errors that may pass, such as a timeout of another service, wait longer between tries: **exponential backoff** with some **jitter**.",
      say: "After a few failed attempts the message moves to a dead-letter queue with an alarm. I fix the cause and redrive, so one bad message never blocks the rest.",
      draw: k => `
        ${k.box('q', -440, -210, 260, 130, '', k.C.card, 60)}${k.t('qt', -310, -235, 'queue', 's30')}${k.sym('w', 'server', 130, -145, 110, 154, 'worker')}
        ${k.seq('c', -70, -220, ['try 1', 'try 2', 'try 3'], 's40 ct')}
        ${k.no('x', 210, -210, 30)}
        ${k.box('d', -440, 60, 420, 130, k.in(-190, 135, 'dead-letter queue', 's32'), k.C.lterra, 60)}${k.sym('b', 'bell', 80, 120, 80, 86, '')}${k.t('bt', 140, 130, 'alarm: please look', 's30 st')}
        ${k.dot('m', -310, -145, k.C.terra, 26)}${k.dot('g1', -310, -145, k.C.green, 22)}${k.dot('g2', -310, -145, k.C.green, 22)}
        ${k.t('e', 0, 300, 'one bad message must not stop the others', 's34 cg')}`,
      anim: a => { a.pop('q', 0.4); a.fin('qt', 0.5); a.pop('w', 0.8); for (let i = 0; i < 3; i++) { const t = 1.5 + i * 1.5; a.seq('c', i, t); a.fly('m', [[-310, -145], [120, -145], [-310, -145]], t, 0.6, true); a.pop('x', t + 0.6); a.out('x', t + 1.1); } a.pop('d', 6); a.fly('m', [[-310, -145], [-385, 125]], 6.5, 0.7, true); a.pop('b', 7.4); a.fin('bt', 7.6); a.shake('b', 7.8); a.fly('g1', [[-310, -145], [120, -145]], 8.6, 0.5); a.fly('g2', [[-310, -145], [120, -145]], 9.1, 0.5); a.fin('e', 9.8); }
    },
    {
      name: "SNS fan-out", h2: "SNS and SQS: one event, many listeners",
      simple: "The head teacher makes one announcement. Each class writes it in its own notebook. If one class is on a trip, it reads the notebook later.",
      tech: "**SNS** is publish and subscribe: one message goes to **all** subscribers at once. SNS itself does not store it for slow ones. So connect it to **one SQS queue per service**. This is called **fan-out**. Email can be down for an hour while stock and billing continue, and its queue waits. To add analytics later, add a new queue. The order service does not change. **Filter policies** send only matching messages to a queue.",
      say: "I publish the event once to SNS and give each consumer its own SQS queue, so consumers fail and scale independently.",
      draw: k => `
        ${k.sym('o', 'server', -390, -50, 90, 126, 'orders')}${k.box('s', -240, -110, 160, 130, k.in(-160, -32, 'SNS', 's46'), k.C.focus)}${k.arrow('a', -335, -50, -250, -50)}
        ${['email', 'stock', 'billing'].map((n, i) => { const y = -250 + i * 165; return k.arrow('b' + i, -72, -45, 45, y) + k.sym('q' + i, 'queue', 150, y, 190, 64, '') + k.sym('w' + i, 'server', 330, y, 70, 98, '') + k.t('t' + i, 380, y + 10, n, 's28 st'); }).join('')}
        ${[0, 1, 2].map(i => k.dot('d' + i, -160, -45, k.C.green, 17)).join('')}${k.no('x', 330, -250, 30)}
        ${k.pill('p1', -210, 215, 'SNS: tell everyone', k.C.focus, 30)}${k.pill('p2', 210, 215, 'SQS: keep it safe', k.C.lgreen, 30)}
        ${k.t('e', 0, 315, 'email is down? its messages wait, the rest goes on', 's32 cg')}`,
      anim: a => { a.pop('o', 0.4); a.arr('a', 0.9, 0.4); a.pop('s', 1.2); for (let i = 0; i < 3; i++) { a.arr('b' + i, 1.9 + i * 0.25, 0.4); a.pop('q' + i + ' w' + i, 2.3 + i * 0.25); a.fin('t' + i, 2.5 + i * 0.25); }
        a.shake('w0', 3.7); a.pop('x', 4); for (let i = 0; i < 3; i++) a.fly('d' + i, i ? [[-160, -45], [150, -250 + i * 165], [320, -250 + i * 165]] : [[-160, -45], [150, -250]], 4.8, 0.7, !i); a.bump('w1 w2', 6.2, 1.15); a.pop('p1', 7.2); a.pop('p2', 7.7); a.fin('e', 8.6); }
    },
    {
      name: "Which one", h2: "SQS, SNS, EventBridge or Kinesis?",
      simple: "A letter for one person, an announcement for all, a secretary who sorts the post by rules, or a river of data that many people can read again.",
      tech: "**SQS**: one job, one worker, stored until done. **SNS**: push one message to many at once. **EventBridge**: an event bus with **rules** on the content, many AWS and partner sources, and schedules. **Kinesis Data Streams**: an ordered stream that keeps records (24 hours by default), so several consumers can read and **replay** it, for clicks, logs and live analytics. Kafka (**MSK**) is similar.",
      say: "Work to be done goes to SQS, notifications to SNS, content-based routing to EventBridge, and ordered high-volume streams that need replay to Kinesis.",
      draw: k => [['one job, one worker', 'SQS', k.C.lgreen], ['tell many at once', 'SNS', k.C.focus], ['route by rules', 'EventBridge', k.C.lpurple], ['a stream to replay', 'Kinesis', k.C.lblue]].map(([q, s, c], i) => k.pill('q' + i, -230, -270 + i * 130, q, k.C.card, 34) + k.arrow('a' + i, -10, -270 + i * 130, 95, -270 + i * 130) + k.pill('s' + i, 265, -270 + i * 130, s, c, 38)).join('') + k.t('e', 0, 280, 'ask: who reads it, how many times?', 's36 cg'),
      anim: a => { for (let i = 0; i < 4; i++) { a.pop('q' + i, 0.5 + i * 1.5); a.arr('a' + i, 1 + i * 1.5, 0.4); a.pop('s' + i, 1.4 + i * 1.5); } a.fin('e', 7.4); }
    },
    {
      name: "Step Functions", h2: "Step Functions: a plan with steps",
      simple: "Buying a trip has steps: pay, book the flight, book the hotel. If the hotel is full, cancel the flight and give the money back. Someone must hold the plan.",
      tech: "**Step Functions** runs a **state machine**: steps in order or in parallel, with waiting, retries and error paths, and you can see where each run is. For work over several services there is no single database transaction, so use a **saga**: each step has a **compensating action** that undoes it. It can wait for hours or days, for example for a person to approve. This also gets around the 30 minute limit of a single Lambda.",
      say: "For a multi-step flow I use Step Functions as a saga: each step has a compensating action, with retries and a clear history of every run.",
      draw: k => `
        ${['pay', 'book flight', 'book hotel'].map((s, i) => k.box('b' + i, -430 + i * 300, -250, 240, 110, k.in(-310 + i * 300, -182, s, 's36'), k.C.card)).join('')}
        ${k.arrow('a0', -185, -195, -138, -195)}${k.arrow('a1', 115, -195, 162, -195)}
        ${k.ok('o0', -205, -255, 26)}${k.ok('o1', 95, -255, 26)}${k.no('x', 395, -255, 26)}
        ${['refund', 'cancel flight'].map((s, i) => k.box('c' + i, -430 + i * 300, 20, 240, 110, k.in(-310 + i * 300, 88, s, 's36'), k.C.lterra)).join('')}
        ${k.path('r0', 'M290,-130 C290,75 230,75 125,75', k.C.terra, 7)}${k.arrow('r1', -135, 75, -183, 75, k.C.terra, 7)}
        ${k.t('t', 330, 40, 'full!', 's34 ct')}
        ${k.pill('p1', -220, 225, 'forward: do the step', k.C.lgreen, 30)}${k.pill('p2', 220, 225, 'back: undo the step', k.C.lterra, 30)}
        ${k.t('e', 0, 325, 'this pattern is called a saga', 's34')}`,
      anim: a => { a.pop('b0 b1 b2', 0.4, 0.15); a.arr('a0 a1', 1.1, 0.4); a.fill('b0', 2, 'lgreen'); a.pop('o0', 2.1); a.fill('b1', 3.1, 'lgreen'); a.pop('o1', 3.2); a.fill('b2', 4.2, 'lterra'); a.pop('x', 4.3); a.shake('b2', 4.4); a.fin('t', 4.7); a.draw('r0', 5.3, 0.8); a.pop('c1', 6); a.dim('o1', 6.3, 0.2); a.arr('r1', 6.8, 0.4); a.pop('c0', 7.1); a.dim('o0', 7.4, 0.2); a.pop('p1', 8.2); a.pop('p2', 8.7); a.fin('e', 9.5); }
    }
  ],
  qa: [
    ["Why does a message sometimes arrive twice?", "The visibility timeout ended before it was deleted, or the worker crashed before the delete."],
    ["What does idempotent mean?", "Doing it twice has the same result as doing it once."],
    ["One event, three services. What do you use?", "SNS with one SQS queue per service."],
    ["Where do messages go that always fail?", "To a dead-letter queue, with an alarm on it."],
    ["When is Kinesis better than SQS?", "When you need an ordered stream that several consumers can read and replay."]
  ]
});
