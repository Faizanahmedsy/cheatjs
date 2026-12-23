BE.chapter({
  n: 8, title: "A shop without servers", lines: ["A shop", "without servers"],
  topics: [["the whole path", "API Gateway", "cold starts"], ["answer first", "streams", "where it hurts"]],
  example: "Running example: 40 orders on Tuesday, 4,000 on Diwali",
  blurb: "One serverless order app from the phone to the table: API Gateway, Lambda and its limits, SQS and S3 events, DynamoDB Streams, and the four places where it hurts.", lesson: "api-gateway",
  covers: "serverless architecture with CloudFront, S3, API Gateway, Lambda and DynamoDB, REST and HTTP and WebSocket APIs, authorizers, throttling and usage plans, cold starts, provisioned and reserved concurrency, SnapStart, SQS with Lambda, partial batch response, S3 event notifications, DynamoDB Streams, RDS Proxy, Lambda in a VPC",
  intro: "Serverless does not mean that there are no computers. It means that they are not your problem. You will follow one order through the whole path, and then see the four places where people get into trouble.",
  points: ["One order from the phone to the table", "What the front desk checks for you", "Why the first call is slow", "Answer first, work later", "Four problems and their fixes"],
  scenes: [
    {
      name: "The whole path", h2: "One order, five services, no server",
      simple: "Billu rents no shop. He rents a cook for each single cup of chai. On a quiet Tuesday he pays for 40 cups. On Diwali 4,000 cooks are there, and the next morning they are gone.",
      tech: "**S3** holds the pages and **CloudFront** brings them close to the guest. The app calls **API Gateway**, it starts a **Lambda** function, and the function writes to **DynamoDB**. Each part grows by itself and lives in several Availability Zones without any work from you. You pay per request, per millisecond and per GB, so a test environment that nobody uses costs almost nothing. The price for this: more limits, more small parts, and a **trace** (X-Ray) becomes important, because one order passes through five services.",
      say: "A classic serverless stack is S3 and CloudFront for the front end, API Gateway, Lambda and DynamoDB for the API. It scales by itself, is multi-AZ by default, and costs almost nothing when idle.",
      draw: k => `
        ${k.sym('u', 'phone', -420, -170, 74, 118, 'order', 's28')}
        ${k.arrow('a0', -372, -215, -330, -255)}${k.box('cf', -320, -310, 220, 96, k.in(-210, -252, 'CloudFront', 's33'), k.C.lblue)}${k.arrow('a1', -92, -262, -8, -262)}${k.box('s3', 0, -310, 200, 96, k.in(100, -268, 'S3', 's34') + k.in(100, -232, 'the pages', 's25 cd'), k.C.lgreen)}
        ${k.arrow('a2', -372, -130, -330, -112)}${k.box('ag', -320, -160, 220, 96, k.in(-210, -102, 'API Gateway', 's32'), k.C.lpurple)}${k.arrow('a3', -92, -112, -8, -112)}${k.box('la', 0, -160, 200, 96, k.in(100, -118, 'Lambda', 's34') + k.in(100, -82, 'your code', 's25 cd'), k.C.focus)}${k.arrow('a4', 208, -112, 252, -112)}${k.box('dy', 260, -160, 200, 96, k.in(360, -118, 'DynamoDB', 's32') + k.in(360, -82, 'the orders', 's25 cd'), k.C.lamber)}
        ${k.t('t0', -290, 15, 'Tuesday: 40 orders', 's30')}${k.box('q0', -110, -22, 46, 46, '', k.C.focus, 9)}${k.t('t1', -290, 88, 'Diwali: 4,000 orders', 's30')}${Array.from({ length: 10 }, (_, i) => k.box('d' + i, -110 + i * 56, 51, 46, 46, '', k.C.focus, 9)).join('')}
        ${[['no server to patch', 'lgreen'], ['no order, no cost', 'lgreen'], ['grows by itself', 'lgreen']].map(([t, c], i) => k.box('p' + i, -460 + i * 310, 135, 296, 76, k.in(-312 + i * 310, 184, t, 's30'), k.C[c])).join('')}
        ${k.t('e', 0, 300, 'you rent the cook, not the kitchen', 's40 cg')}`,
      anim: a => { a.pop('u', 0.4); a.arr('a0', 0.8, 0.2); a.pop('cf', 1); a.arr('a1', 1.4, 0.2); a.pop('s3', 1.6); a.arr('a2', 2.6, 0.2); a.pop('ag', 2.8); a.arr('a3', 3.2, 0.2); a.pop('la', 3.4); a.arr('a4', 3.8, 0.2); a.pop('dy', 4); a.fin('t0', 5); a.pop('q0', 5.3); a.fin('t1', 6); for (let i = 0; i < 10; i++) a.pop('d' + i, 6.3 + i * 0.1); a.pop('p0 p1 p2', 8, 0.3); a.fin('e', 9.6); }
    },
    {
      name: "Front desk", h2: "API Gateway: the front desk",
      simple: "Before a guest reaches the cook, the front desk asks four things. Who are you? Are you too fast? Is your form complete? Do we already know the answer? Many guests never reach the kitchen.",
      tech: "**API Gateway** can check a **JWT** (for example from Cognito), an IAM signature, or call your own **Lambda authorizer**. **Throttling** answers with **429** when it is too much, and a **usage plan** with API keys gives each customer a limit. REST APIs can also **cache** answers and check the request against a schema. **HTTP API**: cheaper and faster, fewer features. **REST API**: keys, cache, WAF. **WebSocket API**: the server can send first, for a chat. A call may take **29 seconds** by default, then the guest gets a **504**. For longer work, answer at once and use a queue.",
      say: "API Gateway handles auth, throttling, validation and caching before my code runs. I use HTTP APIs by default, REST APIs when I need keys, caching or WAF, and I never run long jobs behind the 29 second limit.",
      draw: k => `
        ${k.sym('u', 'user', -420, -215, 60, 74, 'guest', 's28')}
        ${[['who are', 'you?', 'JWT', 'lpurple'], ['are you', 'too fast?', '429', 'lterra'], ['is the form', 'complete?', '400', 'lamber'], ['known', 'answer?', 'cache', 'lblue']].map(([q, u, r, c], i) => k.box('c' + i, -360 + i * 168, -305, 158, 170, k.in(-281 + i * 168, -260, q, 's28') + k.in(-281 + i * 168, -226, u, 's28') + k.in(-281 + i * 168, -164, r, 's32 m'), k.C[c])).join('')}
        ${k.arrow('a', 318, -215, 352, -215)}${k.box('l', 360, -280, 100, 130, k.in(410, -205, 'code', 's30'), k.C.focus)}${k.dot('g', -420, -110, k.C.green, 15)}
        ${[['HTTP API', 'cheap and simple', 'lgreen'], ['REST API', 'keys, cache, WAF', 'lblue'], ['WebSocket', 'server speaks first', 'lpurple']].map(([n, t, c], i) => k.box('k' + i, -460 + i * 310, -75, 296, 112, k.in(-312 + i * 310, -27, n, 's36') + k.in(-312 + i * 310, 16, t, 's27 cd'), k.C[c])).join('')}
        ${k.line('ax', -400, 120, 330, 120, k.C.ink, 6)}${k.box('b', -400, 92, 480, 56, '', k.C.lgreen, 8)}${k.t('bt', -160, 130, 'you have time', 's28 ns')}${k.line('m', 80, 80, 80, 160, k.C.terra, 8)}${k.t('mt', 80, 195, '29 seconds', 's30 ct')}${k.t('mz', 250, 90, '504', 's38 ct m')}
        ${k.t('q', 0, 248, 'longer work? answer 202 and use a queue', 's32')}${k.t('e', 0, 310, 'most bad guests never reach your code', 's38 cg')}`,
      anim: a => { a.pop('u', 0.4); for (let i = 0; i < 4; i++) a.pop('c' + i, 0.9 + i * 0.8); a.arr('a', 4.2, 0.2); a.pop('l', 4.4); a.fly('g', [[-420, -110], [410, -120]], 4.6, 0.9); a.pop('k0 k1 k2', 5.8, 0.4); a.draw('ax', 7.4, 0.3); a.pop('b', 7.7); a.fin('bt', 7.9); a.draw('m', 8.4, 0.2); a.fin('mt mz', 8.6); a.fin('q', 9.4); a.fin('e', 10.2); }
    },
    {
      name: "Cold start", h2: "Why the first call is slow",
      simple: "The first guest in the morning waits: the cook must unlock the door and light the stove. The next guest gets chai at once. If ten guests come together, ten cooks unlock ten doors.",
      tech: "A **cold start** loads your code, starts the runtime and runs the lines **outside** the handler. The environment then stays for a while and serves the next calls quickly. Make it smaller: a small package, few libraries, connections opened outside the handler. **Provisioned concurrency** keeps environments ready (costs money while idle), **SnapStart** starts from a saved picture (Java, Python, .NET). **Copies at once = requests per second × seconds per call**: 200 × 0.25 = 50. The normal limit of an account is **1,000** per region (a new one can start lower). **Reserved concurrency** gives one function a part of it, and is also its maximum.",
      say: "Concurrency is request rate times duration. Provisioned concurrency removes cold starts for critical paths, and reserved concurrency guarantees and caps a function so it cannot starve others.",
      draw: k => `
        ${k.t('l0', -380, -262, 'first call', 's30')}${k.box('b0', -290, -300, 200, 60, k.in(-190, -260, 'get code', 's27'), k.C.lterra, 8)}${k.box('b1', -84, -300, 200, 60, k.in(16, -260, 'start', 's27'), k.C.lamber, 8)}${k.box('b2', 122, -300, 130, 60, k.in(187, -260, 'work', 's27'), k.C.lgreen, 8)}
        ${k.t('l1', -380, -182, 'next call', 's30')}${k.box('b3', -290, -220, 130, 60, k.in(-225, -180, 'work', 's27'), k.C.lgreen, 8)}${k.t('l2', 70, -180, 'the stove is still hot', 's30 cg')}
        ${k.box('f', -460, -130, 920, 96, k.in(0, -70, '200 per second × 0.25 seconds = 50 copies', 's38'), k.C.focus)}
        ${[['provisioned', 'always ready', 'costs money while idle', 'lgreen'], ['reserved', 'a fixed part', 'also the maximum', 'lblue'], ['SnapStart', 'start from a picture', 'Java, Python, .NET', 'lpurple']].map(([n, t, u, c], i) => k.box('k' + i, -460 + i * 310, -5, 296, 150, k.in(-312 + i * 310, 45, n, 's36') + k.in(-312 + i * 310, 88, t, 's28') + k.in(-312 + i * 310, 124, u, 's25 cd'), k.C[c])).join('')}
        ${k.t('q', 0, 200, 'one account, one region: 1,000 copies', 's32')}${k.t('q2', 0, 248, 'one hungry function can eat them all', 's30 ct')}${k.t('e', 0, 312, 'open connections outside the handler', 's36 cg')}`,
      anim: a => { a.fin('l0', 0.4); a.pop('b0', 0.8); a.pop('b1', 1.5); a.pop('b2', 2.2); a.fin('l1', 3.2); a.pop('b3', 3.5); a.fin('l2', 3.9); a.pop('f', 5); a.pop('k0', 6.4); a.pop('k1', 7); a.pop('k2', 7.6); a.fin('q', 8.5); a.fin('q2', 9); a.fin('e', 9.9); }
    },
    {
      name: "Answer first", h2: "Answer first, work later",
      simple: "The waiter writes your order on a slip, says thank you and goes. He does not stand at your table until the dal is ready. If one slip cannot be read, only that slip goes back.",
      tech: "The function behind the API only checks the order, puts it into **SQS** and answers **202**. A second function gets the messages in **batches** (for example 10). If one of ten fails, without extra care all ten come back. So report **only the failed ones** (partial batch response). After the last try the message goes to the **dead-letter queue**. Set the **visibility timeout** of the queue to about **six times** the timeout of the function. An upload works the same way: **S3** sends an event, a function makes the small picture. Write it to **another** bucket or folder, or you start yourself in a circle.",
      say: "I return 202 and push work to SQS. The consumer uses partial batch responses, a dead-letter queue, a visibility timeout of six times the function timeout, and idempotent handlers.",
      draw: k => `
        ${k.sym('u', 'phone', -420, -225, 70, 112, '')}${k.arrow('a0', -372, -245, -300, -245)}${k.arrow('r', -300, -195, -372, -195, k.C.green)}${k.t('rt', -340, -155, '202', 's28 cg m')}
        ${k.box('f0', -290, -290, 170, 130, k.in(-205, -235, 'Lambda 1', 's30') + k.in(-205, -195, 'check', 's26 cd'), k.C.focus)}${k.arrow('a1', -112, -225, -62, -225)}
        ${k.cells('q', ['1', '2', '3', '4'], -52, -255, 58, { h: 62, fs: 28, gap: 6, fill: k.C.lblue })}${k.t('qt', 76, -165, 'SQS', 's28 cd')}${k.arrow('a2', 212, -225, 262, -225)}${k.box('f1', 272, -290, 188, 130, k.in(366, -235, 'Lambda 2', 's30') + k.in(366, -195, 'a batch of 4', 's25 cd'), k.C.focus)}
        ${k.t('x', -175, -92, 'number 3 fails:', 's32 ct')}${k.box('o0', -460, -65, 450, 90, k.in(-235, -26, 'all 4 come back', 's32') + k.in(-235, 9, 'mail goes out twice', 's26 ct'), k.C.lterra)}${k.box('o1', 10, -65, 450, 90, k.in(235, -26, 'only 3 comes back', 's32') + k.in(235, 9, 'partial batch response', 's26 cg'), k.C.lgreen)}
        ${k.box('d', -460, 50, 450, 74, k.in(-235, 98, 'still bad? dead-letter queue', 's29'), k.C.lamber)}${k.box('v', 10, 50, 450, 74, k.in(235, 98, 'visibility = 6 × function time', 's29'), k.C.lblue)}
        ${k.sym('s', 'bucket', -410, 195, 76, 82, '')}${k.arrow('a3', -360, 195, -290, 195)}${k.box('f2', -280, 158, 200, 76, k.in(-180, 206, 'Lambda 3', 's30'), k.C.focus)}${k.arrow('a4', -72, 195, -2, 195)}${k.sym('s2', 'bucket', 50, 195, 76, 82, '')}${k.t('s3', 285, 188, 'another bucket,', 's29')}${k.t('s4', 285, 224, 'or it never stops', 's29 ct')}
        ${k.t('e', 0, 312, 'the guest never waits for the kitchen', 's38 cg')}`,
      anim: a => { a.pop('u', 0.3); a.arr('a0', 0.7, 0.2); a.pop('f0', 0.9); a.arr('a1', 1.4, 0.2); a.pop('q_*', 1.6, 0.15); a.fin('qt', 1.8); a.arr('r', 2.4, 0.3); a.fin('rt', 2.6); a.arr('a2', 3.3, 0.2); a.pop('f1', 3.5); a.flash('q_2', 4.4); a.fin('x', 4.5); a.pop('o0', 5.1); a.pop('o1', 5.9); a.pop('d', 6.8); a.pop('v', 7.4); a.pop('s', 8.2); a.arr('a3', 8.5, 0.2); a.pop('f2', 8.7); a.arr('a4', 9.1, 0.2); a.pop('s2', 9.3); a.fin('s3 s4', 9.6); a.fin('e', 10.6); }
    },
    {
      name: "Streams", h2: "DynamoDB Streams: a change tells the others",
      simple: "Each time a line in the order book changes, a small bell rings. The mail boy, the counter and the search clerk all hear it. The cashier who wrote the line need not run to them.",
      tech: "A **stream** holds each change of an item (new, changed, deleted) for **24 hours**, in order for the same key. You choose what is in it: the key, the **new** picture, the **old** one, or both. **Lambda** reads it without extra servers. Typical use: send a mail when the status changes, keep a **counter** or a copy for search (OpenSearch), react when **TTL** deletes an old item. This solves a hard problem: writing to the table **and** sending an event are never half done, because the event comes from the write. A record can be handled twice, so the handler must be **idempotent**. More than two readers: use Kinesis or EventBridge Pipes.",
      say: "With DynamoDB Streams the write itself produces the event, so I avoid dual writes. Lambda consumes it to update counters, search or send notifications, and handlers are idempotent.",
      draw: k => `
        ${k.box('t', -460, -310, 330, 250, k.in(-295, -268, 'orders', 's32') + k.in(-370, -210, '16', 's30 m') + k.in(-230, -210, 'ready', 's28'), k.C.card)}${k.box('row', -444, -190, 298, 52, k.in(-370, -154, '17', 's30 m'), k.C.lamber, 6)}${k.seq('st', -230, -154, ['paid', 'packed'], 's30')}${k.t('r3', -370, -92, '18', 's30 m')}${k.t('r4', -230, -92, 'new', 's28')}
        ${k.arrow('a0', -122, -164, -58, -164)}${k.box('s', -50, -250, 200, 172, k.in(50, -206, 'stream', 's32') + k.in(50, -160, 'old: paid', 's27 m') + k.in(50, -120, 'new: packed', 's27 m'), k.C.lblue)}
        ${[['mail: it is packed', -292, 'lgreen'], ['counter + 1', -196, 'lpurple'], ['search copy', -100, 'focus']].map(([t, y, c], i) => k.arrow('w' + i, 158, -164, 214, y, k.C.ink, 4, 14) + k.box('c' + i, 222, y - 38, 238, 76, k.in(341, y + 10, t, 's27'), k.C[c])).join('')}
        ${k.t('h', 0, 0, '24 hours, in order for the same key', 's32')}
        ${k.box('n0', -460, 35, 450, 110, k.in(-235, 80, 'save + send yourself', 's32') + k.in(-235, 122, 'crash between? half done', 's27 ct'), k.C.lterra)}${k.box('n1', 10, 35, 450, 110, k.in(235, 80, 'save, the stream sends', 's32') + k.in(235, 122, 'never half done', 's27 cg'), k.C.lgreen)}
        ${k.t('q', 0, 205, 'a record can come twice: handle it only once', 's32')}${k.t('e', 0, 290, 'the change itself rings the bell', 's40 cg')}`,
      anim: a => { a.pop('t', 0.4); a.fin('r3 r4', 0.7); a.pop('row', 0.9); a.seq('st', 0, 1.1); a.seq('st', 1, 2.4); a.arr('a0', 3.2, 0.3); a.pop('s', 3.5); for (let i = 0; i < 3; i++) { a.arr('w' + i, 4.6 + i * 0.7, 0.2); a.pop('c' + i, 4.8 + i * 0.7); } a.fin('h', 7.2); a.pop('n0', 7.9); a.pop('n1', 8.6); a.fin('q', 9.4); a.fin('e', 10.3); }
    },
    {
      name: "Where it hurts", h2: "Four places where it hurts",
      simple: "500 cooks want water at once, but the house has one small tap. A cook in the locked cellar cannot buy sugar. And a cook who is paid by the minute is wrong for a wedding of three days.",
      tech: "**1.** Each copy opens its own database connection. 500 copies kill a small Postgres. **RDS Proxy** keeps a small pool and shares it, or use DynamoDB. **2.** A function **inside a VPC** reaches private databases, but not the internet. It needs a **NAT gateway**, or an **endpoint** for S3 and DynamoDB. If it needs no private resource, leave it outside. **3.** Longer than **30 minutes** (15 before November 2026): **Fargate**, **AWS Batch**, or cut it into steps with **Step Functions**. **4.** The same high load all day: containers or EC2 with a savings plan are often cheaper.",
      say: "I protect relational databases with RDS Proxy, attach a function to a VPC only when it needs private resources, move long jobs to Fargate or Batch, and compare cost for steady traffic.",
      draw: k => [['500 copies, 100 connections', 'RDS Proxy'], ['in a VPC, no internet', 'NAT or endpoint'], ['a job of 2 hours', 'Fargate or Batch'], ['busy all day long', 'containers, EC2']].map(([p, f], i) => k.box('p' + i, -460, -310 + i * 128, 500, 108, k.in(-210, -243 + i * 128, p, 's33'), k.C.lterra) + k.arrow('a' + i, 50, -256 + i * 128, 110, -256 + i * 128) + k.box('f' + i, 120, -310 + i * 128, 340, 108, k.in(290, -243 + i * 128, f, 's34'), k.C.lgreen)).join('') + k.t('e', 0, 280, 'serverless has limits. Know them before launch day', 's36 cg'),
      anim: a => { for (let i = 0; i < 4; i++) { a.pop('p' + i, 0.4 + i * 2); a.arr('a' + i, 1.1 + i * 2, 0.3); a.pop('f' + i, 1.4 + i * 2); } a.fin('e', 9); }
    }
  ],
  qa: [
    ["What does API Gateway answer when a caller is too fast?", "429, too many requests. The function is not started."],
    ["How many copies for 200 calls per second of 0.25 seconds?", "50. Rate times duration."],
    ["Reserved or provisioned concurrency?", "Reserved: a guaranteed part and a maximum. Provisioned: started and ready, no cold start."],
    ["One message of a batch fails. What do you do?", "Report only that one as failed, so the others do not run again."],
    ["Lambda and Postgres: what is the danger?", "Too many connections. Put RDS Proxy between them."]
  ]
});
