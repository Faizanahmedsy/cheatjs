BE.chapter({
  n: 6, title: "The AI design round", lines: ["The AI", "design round"],
  topics: [["ask first", "the numbers", "the picture"], ["is it good?", "when it fails", "45 minutes"]],
  example: "Running example: design a support bot for 200 shops",
  blurb: "One full AI system design from the first question to the last minute: what to ask, calls per second and money, the picture, tests before each release, plan B for bad days, and a 45 minute plan.", lesson: "ml-system-design",
  covers: "AI system design interview, requirements and success metrics, traffic and token estimates, cost per day, gateway, router, retrieval, tools, guardrails, tracing, golden set, LLM as a judge, regression tests for prompts, online metrics, fallbacks, circuit breaker, human handover, canary release and versioned prompts",
  intro: "\"Design ChatGPT for our support team.\" You have 45 minutes and a whiteboard. This chapter joins everything from the other five into one answer that you can really give.",
  points: ["Five questions before you draw", "50,000 calls a day: is that much?", "Eight boxes on the board", "No release without a test", "Plan B for a bad day"],
  scenes: [
    {
      name: "Ask first", h2: "Five questions before you draw",
      simple: "Somebody says: \"Build me a house.\" You do not start with the roof. You ask who will live in it, how many, what it may cost, and what must never happen.",
      tech: "**Who and how many?** Customers of 200 shops, 10,000 chats a day. **What may it do?** Only answer, or also **act** (refund)? That changes everything. **What is success?** Not \"good answers\", but a number: 60% of the chats **solved without a person**, and the customer does not come back with the same question within 7 days. **What must never happen?** A promise that the shop does not keep, data of another customer. **How quick and how expensive?** First word under 2 seconds, less than 2 rupees per chat. Say also what you leave **out**: no phone, only two languages. And ask if a simple list of questions would solve half of it **without** a model.",
      say: "I clarify users and volume, what actions the bot may take, one measurable success metric with guardrails, latency and cost budgets, and what is out of scope. I also ask whether a non-AI baseline is enough.",
      draw: k => [['who, how many?', '10,000 chats a day', 'lblue'], ['answer or act?', 'refund up to 500', 'lamber'], ['what is success?', '60% solved alone', 'lgreen'], ['what must never happen?', 'a false promise', 'lterra'], ['how quick, how much?', '2 seconds, 2 rupees', 'lpurple']].map(([q, v, c], i) => k.box('q' + i, -460, -315 + i * 102, 480, 88, k.in(-220, -260 + i * 102, q, 's34'), k.C[c]) + k.arrow('a' + i, 28, -271 + i * 102, 82, -271 + i * 102) + k.box('v' + i, 92, -315 + i * 102, 368, 88, k.in(276, -260 + i * 102, v, 's32'), k.C.card)).join('') + k.t('p', 0, 232, 'and would a simple list of answers do half of it?', 's31 cd') + k.t('e', 0, 306, 'first the questions, then the boxes', 's40 cg'),
      anim: a => { for (let i = 0; i < 5; i++) { a.pop('q' + i, 0.4 + i * 1.3); a.arr('a' + i, 0.9 + i * 1.3, 0.2); a.pop('v' + i, 1.1 + i * 1.3); } a.fin('p', 7.4); a.fin('e', 8.6); }
    },
    {
      name: "The numbers", h2: "Is that much? Do the sum",
      simple: "50,000 letters a day sounds like a mountain. But a day has 86,400 seconds, so it is less than one letter each second. At noon it is six. That is a small post office.",
      tech: "10,000 chats × 5 messages = **50,000 calls** a day. Divided by 86,400 seconds: **0.6 per second**. Peak ten times more: **6 per second**. If one call takes 4 seconds, about 6 × 4 = **24 run at the same time** (Little's law). Tokens: 2,000 in and 200 out per call are **100 million in** and **10 million out** each day. With example prices of 1 dollar per million in and 5 out: 100 + 50 = **150 dollars a day**, or 1.5 cents per chat. With a cache for the fixed 1,500 tokens in front (a tenth of the price) the 100 become 25 + 7.5 = 32.5, so **82.5** in total. So traffic is no problem here, but the **bill** and the **limits per minute** of the provider are.",
      say: "50,000 calls a day is about 0.6 per second, six at peak, some 24 in flight. The token bill dominates, so I show input and output cost separately and then what prefix caching saves.",
      draw: k => `
        ${[['10,000', 'chats'], ['× 5', 'messages'], ['50,000', 'calls a day']].map(([n, t], i) => k.box('b' + i, -460 + i * 235, -315, 215, 100, k.in(-352 + i * 235, -270, n, 's38') + k.in(-352 + i * 235, -232, t, 's26 cd'), i === 2 ? k.C.focus : k.C.lblue)).join('')}${k.box('b3', 245, -315, 215, 100, k.in(352, -270, '0.6', 's38') + k.in(352, -232, 'each second', 's26 cd'), k.C.lgreen)}
        ${k.box('p0', -460, -190, 450, 84, k.in(-235, -137, 'at noon: 6 each second', 's34'), k.C.lamber)}${k.box('p1', 10, -190, 450, 84, k.in(235, -137, '6 × 4 s = 24 at once', 's34'), k.C.lamber)}
        ${k.t('h', 0, -58, 'tokens in one day, example prices', 's30 cd')}
        ${k.t('n0', -385, -4, '100 M in', 's28')}${k.box('g0', -300, -36, 500, 52, k.in(-50, 0, '100 $', 's32'), k.C.lblue, 6)}${k.t('n1', -385, 62, '10 M out', 's28')}${k.box('g1', -300, 30, 250, 52, k.in(-175, 66, '50 $', 's32'), k.C.lterra, 6)}${k.t('s', 340, 34, '150 $', 's50 ct')}
        ${k.t('n2', -385, 146, 'with cache', 's28')}${k.box('g2', -300, 112, 162, 52, k.in(-219, 148, '32.5 $', 's29'), k.C.lgreen, 6)}${k.box('g3', -130, 112, 250, 52, k.in(-5, 148, '50 $', 's32'), k.C.lterra, 6)}${k.t('s2', 340, 156, '82.5 $', 's46 cg')}
        ${k.t('q', 0, 228, 'the traffic is small, the bill is not', 's34')}${k.t('e', 0, 303, 'a sum on the board beats a feeling', 's40 cg')}`,
      anim: a => { a.pop('b0', 0.4); a.pop('b1', 0.9); a.pop('b2', 1.4); a.pop('b3', 2.2); a.pop('p0', 3); a.pop('p1', 3.7); a.fin('h', 4.7); a.fin('n0', 4.9); a.pop('g0', 5); a.fin('n1', 5.6); a.pop('g1', 5.7); a.fin('s', 6.3); a.fin('n2', 7.2); a.pop('g2', 7.3); a.pop('g3', 7.7); a.fin('s2', 8.3); a.fin('q', 9.2); a.fin('e', 10.1); }
    },
    {
      name: "The picture", h2: "Eight boxes on the board",
      simple: "A guest comes to the desk. The desk checks his ticket. A clerk decides who can help. Another one brings the papers. The expert speaks. And before the words go out, somebody reads them once more.",
      tech: "**1 Gateway**: login, limit per customer, language. **2 Check in**: is it allowed, is there an attack, hide card numbers. **3 Router**: easy question to the small model, hard one to the big one, \"I want a person\" to a person. **4 Search**: papers of **this** shop only. **5 Tools**: order status, refund with a limit. **6 Model**: writes with numbers of the papers. **7 Check out**: is each promise covered by a paper, is the form right? **8 Store**: chat, cost, time and version of each step, so you can **replay** it. The answer is **streamed**. Long work goes to a **queue**. The gateway to the models is one place of your own, so you can change the provider in one line.",
      say: "Gateway, input guard, router, permission-aware retrieval, tools, model behind an internal LLM gateway, output guard, and tracing for everything. I stream answers and queue slow work.",
      draw: k => `
        ${[['1', 'gateway', 'lblue', -460, -310], ['2', 'check in', 'lterra', -225, -310], ['3', 'router', 'focus', 10, -310], ['6', 'model', 'lpurple', 245, -310], ['4', 'search', 'lgreen', 10, -165], ['5', 'tools', 'lgreen', 245, -165], ['7', 'check out', 'lterra', -225, -165], ['8', 'store all', 'lamber', -460, -165]].map(([n, t, c, x, y], i) => k.box('b' + i, x, y, 215, 104, k.in(x + 30, y + 36, n, 's26 cd') + k.in(x + 112, y + 66, t, 's33'), k.C[c])).join('')}
        ${k.arrow('a0', -243, -258, -229, -258, k.C.ink, 4, 9)}${k.arrow('a1', -8, -258, 6, -258, k.C.ink, 4, 9)}${k.arrow('a2', 227, -258, 241, -258, k.C.ink, 4, 9)}${k.arrow('a3', 300, -169, 300, -203, k.C.green, 5, 12)}${k.arrow('a4', 190, -169, 268, -203, k.C.green, 5, 12)}${k.dot('g', -264, -293, k.C.green, 12)}
        ${k.box('p', -460, -35, 450, 84, k.in(-235, 18, 'want a person? at once', 's33'), k.C.card, 42)}${k.box('l', 10, -35, 450, 84, k.in(235, 18, 'long work: into a queue', 's33'), k.C.card, 42)}
        ${[['only this shop', 'filter in the search', 'lgreen'], ['one door to models', 'change it in one line', 'lpurple'], ['each step has', 'cost, time, version', 'lamber']].map(([n, t, c], i) => k.box('k' + i, -460 + i * 310, 80, 296, 108, k.in(-312 + i * 310, 125, n, 's31') + k.in(-312 + i * 310, 167, t, 's27 cd'), k.C[c])).join('')}
        ${k.t('q', 0, 240, 'say one sentence for each box, then go deeper', 's31')}${k.t('e', 0, 308, 'the model is one box of eight', 's42 cg')}`,
      anim: a => { a.pop('b0', 0.4); a.pop('g', 0.6); a.arr('a0', 1, 0.1); a.pop('b1', 1.1); a.arr('a1', 1.7, 0.1); a.pop('b2', 1.8); a.arr('a2', 2.4, 0.1); a.pop('b3', 2.5); a.pop('b4', 3.3); a.arr('a4', 3.6, 0.2); a.pop('b5', 4.1); a.arr('a3', 4.4, 0.2); a.pop('b6', 5.1); a.pop('b7', 5.8); a.mv('g', 6.4, 705, 0, 0.9); a.pop('p', 7.4); a.pop('l', 7.9); a.pop('k0', 8.6); a.pop('k1', 9.1); a.pop('k2', 9.6); a.fin('q', 10.4); a.fin('e', 11.2); }
    },
    {
      name: "Is it good?", h2: "No release without a test",
      simple: "The cook changes one spice. Before the soup goes to 200 shops, ten people taste the old and the new one without knowing which is which. A feeling at the stove is not enough.",
      tech: "A **prompt is code**: it has a version, a review and tests. The **golden set**: 200 real questions with the right answer, also nasty ones (attack, wrong order number, two languages). For each change it runs by itself. What code can check, code checks: form, sum, right paper. For the rest a **second model is the judge** with clear rules, and a person looks at 20 of them to see if the judge is fair. **Not worse** than before in any group: only then release, first to 5% of the chats (**canary**). **Live**: solved without a person, asked again within 7 days, thumbs down, cost per chat. Each bad chat goes into the golden set, so the same mistake never comes back unseen.",
      say: "Prompts and models are versioned and gated by an eval suite: deterministic checks first, then a calibrated LLM judge, with no regression per segment. Then canary, online metrics, and failures feed the golden set.",
      draw: k => `
        ${[['a new prompt', 'version 14', 'lpurple'], ['200 questions', 'also nasty ones', 'lblue'], ['a judge', 'and 20 by hand', 'lamber'], ['5% of chats', 'then all', 'lgreen']].map(([n, t, c], i) => k.box('s' + i, -460 + i * 235, -315, 215, 116, k.in(-352 + i * 235, -266, n, 's29') + k.in(-352 + i * 235, -224, t, 's25 cd'), k.C[c]) + (i < 3 ? k.arrow('a' + i, -242 + i * 235, -257, -229 + i * 235, -257, k.C.ink, 4, 9) : '')).join('')}
        ${k.t('h1', -200, -150, 'old', 's27 cd')}${k.t('h2', -60, -150, 'new', 's27 cd')}
        ${[['returns', '91', '94', 1], ['delivery', '88', '89', 1], ['Hindi', '86', '71', 0]].map(([n, o, w, y], i) => k.t('r' + i, -370, -98 + i * 66, n, 's31') + k.box('o' + i, -255, -134 + i * 66, 110, 54, k.in(-200, -97 + i * 66, o, 's32 m'), k.C.card, 8) + k.box('w' + i, -115, -134 + i * 66, 110, 54, k.in(-60, -97 + i * 66, w, 's32 m'), y ? k.C.lgreen : k.C.lterra, 8)).join('')}
        ${k.box('st', 60, -134, 400, 186, k.in(260, -80, 'better in two groups,', 's31') + k.in(260, -38, 'worse in one:', 's31') + k.in(260, 18, 'no release', 's40 ct'), k.C.card)}
        ${[['solved alone', 'the main number', 'lgreen'], ['asked again', 'within 7 days', 'lterra'], ['cost', 'for each chat', 'lamber']].map(([n, t, c], i) => k.box('k' + i, -460 + i * 310, 80, 296, 106, k.in(-312 + i * 310, 124, n, 's33') + k.in(-312 + i * 310, 166, t, 's27 cd'), k.C[c])).join('')}
        ${k.t('q', 0, 238, 'each bad chat becomes question 201', 's33')}${k.t('e', 0, 306, 'a prompt is code: test it', 's42 cg')}`,
      anim: a => { for (let i = 0; i < 4; i++) { a.pop('s' + i, 0.4 + i * 0.7); if (i < 3) a.arr('a' + i, 0.8 + i * 0.7, 0.1); } a.fin('h1 h2', 3.4); for (let i = 0; i < 3; i++) { a.fin('r' + i, 3.6 + i * 0.7); a.pop('o' + i, 3.7 + i * 0.7); a.pop('w' + i, 4 + i * 0.7); } a.shake('w2', 6); a.pop('st', 6.5); a.pop('k0', 7.7); a.pop('k1', 8.2); a.pop('k2', 8.7); a.fin('q', 9.5); a.fin('e', 10.4); }
    },
    {
      name: "When it fails", h2: "Plan B for a bad day",
      simple: "The star cook is ill. Do you close the restaurant? No: the second cook makes three simple dishes. And if he is ill too, a sign says honestly what is happening, and when it goes on.",
      tech: "**The provider is slow or down**: a time limit, one retry with waiting, then the **second model** of another provider (tested before!), then plain search results, then a person. A **circuit breaker** stops asking a dead service. **The model invents something**: no paper found, so it says so and hands over. Never let it promise money that no rule covers. **It loops**: a limit for steps and money. **An attack**: rights of the user, no way out. **The bill explodes**: a limit per customer and per day, an alarm at 80%. For all of it: an **off switch** without a release. When a person takes over, he sees the **whole chat** and a short summary, so nobody has to tell the story twice.",
      say: "Timeouts, one backoff retry, a tested fallback model, then degraded mode, then a human with full context. Plus step and spend limits, a kill switch, and refusing when retrieval finds nothing.",
      draw: k => `
        ${[['the big model', 'too slow', 'lpurple'], ['second provider', 'tested before', 'lblue'], ['only the papers', 'no model', 'lamber'], ['a person', 'sees the whole chat', 'lgreen']].map(([n, t, c], i) => k.box('s' + i, -460 + i * 235, -315 + i * 62, 215, 108, k.in(-352 + i * 235, -270 + i * 62, n, 's28') + k.in(-352 + i * 235, -230 + i * 62, t, 's23 cd'), k.C[c]) + (i < 3 ? k.arrow('a' + i, -262 + i * 235, -203 + i * 62, -232 + i * 235, -183 + i * 62, k.C.terra, 5, 12) : '')).join('')}${k.no('x', -460, -315, 26)}
        ${k.box('sw', -460, -100, 190, 96, k.in(-365, -58, 'off switch', 's29') + k.in(-365, -20, 'no release', 's24 cd'), k.C.lterra)}
        ${[['found nothing', 'say it, hand over', 'lblue'], ['runs in circles', 'a limit for steps', 'lterra'], ['the bill explodes', 'alarm at 80%', 'lamber']].map(([n, t, c], i) => k.box('k' + i, -460 + i * 310, 30, 296, 112, k.in(-312 + i * 310, 76, n, 's33') + k.in(-312 + i * 310, 119, t, 's28 cd'), k.C[c])).join('')}
        ${k.box('p', -460, 168, 920, 70, k.in(0, 214, 'nobody has to tell the story twice', 's34'), k.C.lgreen, 14)}
        ${k.t('e', 0, 306, 'a simple answer is better than none', 's40 cg')}`,
      anim: a => { a.pop('s0', 0.4); a.pop('x', 1.2); a.arr('a0', 1.8, 0.2); a.pop('s1', 2); a.arr('a1', 2.9, 0.2); a.pop('s2', 3.1); a.arr('a2', 4, 0.2); a.pop('s3', 4.2); a.pop('sw', 5.3); a.pop('k0', 6.4); a.pop('k1', 7.1); a.pop('k2', 7.8); a.pop('p', 8.8); a.fin('e', 9.8); }
    },
    {
      name: "45 minutes", h2: "How to spend the 45 minutes",
      simple: "A good film has a beginning, a middle and an end. Many people paint boxes for 40 minutes and never say how they would know if it works. Look at the clock.",
      tech: "**5 minutes** questions and the one number of success. **5 minutes** the sum: calls, tokens, money. **10 minutes** the picture with eight boxes, one sentence for each. **15 minutes** go **deep** into one or two boxes: the interviewer chooses, or you offer search or testing. **5 minutes** quality: golden set, canary, live numbers. **5 minutes** what can go wrong and what you would do next. Together **45**. Speak while you draw. Name the **trade** each time: \"small model first, cheaper, but I must measure the easy ones\". Say what you do **not** know and how you would find out. Start simple: one model, good search, no agent. Then make it bigger only for a reason.",
      say: "Clarify, estimate, high-level design, deep dive, evaluation, risks. I start with the simplest version that could work, state trade-offs aloud, and always end with how I would measure success.",
      draw: k => {
        const P = [['ask', 5, 'lblue'], ['sum', 5, 'lamber'], ['picture', 10, 'lgreen'], ['go deep', 15, 'focus'], ['good?', 5, 'lpurple'], ['risks', 5, 'lterra']];
        let x = -460;
        return P.map(([n, m, c], i) => { const w = m * 20.4 - 6; const s = k.box('b' + i, x, -300, w, 140, k.in(x + w / 2, -238, n, m === 5 ? 's25' : 's32') + k.in(x + w / 2, -188, String(m), 's38 cd'), k.C[c], 8); x += m * 20.4; return s; }).join('') + `
        ${k.arrow('ar', -460, -128, 460, -128, k.C.ink, 5)}${k.t('t0', -430, -88, '0', 's28 cd')}${k.t('t1', 425, -88, '45', 's28 cd')}${k.t('t2', 0, -84, 'minutes', 's28 cd')}
        ${[['say it aloud', 'while you draw', 'lblue'], ['name the trade', 'cheaper, but ...', 'lamber'], ['I do not know', 'I would test it so', 'lgreen']].map(([n, t, c], i) => k.box('k' + i, -460 + i * 310, -55, 296, 112, k.in(-312 + i * 310, -9, n, 's33') + k.in(-312 + i * 310, 34, t, 's28 cd'), k.C[c])).join('')}
        ${k.box('s0', -460, 85, 450, 110, k.in(-235, 130, 'start with this', 's33') + k.in(-235, 174, 'one model, good search', 's29 cg'), k.C.lgreen)}${k.box('s1', 10, 85, 450, 110, k.in(235, 130, 'later, for a reason', 's33') + k.in(235, 174, 'router, agent, fine-tuning', 's29 cd'), k.C.card)}
        ${k.t('q', 0, 244, 'keep the last 10 minutes for quality and risks', 's31')}${k.t('e', 0, 310, 'end with: this is how I know that it works', 's36 cg')}`;
      },
      anim: a => { for (let i = 0; i < 6; i++) a.pop('b' + i, 0.4 + i * 0.7); a.arr('ar', 4.8, 0.6); a.fin('t0 t1 t2', 5.2); a.pop('k0', 6); a.pop('k1', 6.6); a.pop('k2', 7.2); a.pop('s0', 8.1); a.pop('s1', 8.8); a.fin('q', 9.7); a.fin('e', 10.7); }
    }
  ],
  qa: [
    ["What do you ask first in an AI design round?", "Who and how many, may it act, the one number of success, what must never happen, speed and cost."],
    ["50,000 calls a day: how many per second?", "About 0.6 on average, maybe 6 at the peak."],
    ["The new prompt is better in two groups but worse in Hindi. Release?", "No. It must not be worse in any group."],
    ["The model provider is down. What happens?", "Time limit, second provider, plain search results, then a person."],
    ["What do many people forget in this round?", "To say how they would measure that it works."]
  ]
});
