BE.chapter({
  n: 3, title: "Fast and cheap", lines: ["Fast", "and cheap"],
  topics: [["what you pay", "two clocks", "prompt cache"], ["the bus", "smaller numbers", "small first"]],
  example: "Running example: 1,000 questions a day for Billu's bot",
  blurb: "What a token costs, the two clocks a user feels, prompt caching, continuous batching, how much memory a model needs, and why the small model should try first.", lesson: "llm-inference",
  covers: "input and output token cost, time to first token, tokens per second, streaming, prefix and prompt caching, KV cache memory, static and continuous batching, GPU utilisation, quantization with 16, 8 and 4 bits, model routing and cascades, speculative decoding, distillation, cost per request",
  intro: "The demo costs nothing. Then 1,000 people come, the bill arrives and everybody waits. These six ideas decide if an AI product earns money, and interviewers ask about them again and again.",
  points: ["Why the answer costs more than the question", "Two clocks: first word and last word", "Same beginning, a tenth of the price", "How big is a 7 billion model?", "Let the small one try first"],
  scenes: [
    {
      name: "What you pay", h2: "You pay for each token, in and out",
      simple: "At the copy shop reading a page costs 1 coin, and writing one by hand costs 5. So a long question is not so bad. A long answer is what makes the bill big.",
      tech: "A **token** is about three quarters of an English word. You pay for tokens **in** (rules, history, papers, question) and tokens **out** (the answer). Out usually costs **about five times** more, because each word needs its own round through the whole model, while the input is read in one go. Example: 1 coin per 1,000 in, 5 per 1,000 out. A call with 3,000 in and 500 out costs 3 + 2.5 = **5.5 coins**. 1,000 calls: 5,500. Where does it hide? In a long **history** that is sent again each time, in **thinking** tokens that you never see but pay as output, and in too many search results. Write the cost of **each call** into the log.",
      say: "Cost is input tokens times input price plus output tokens times output price, and output is several times more expensive. I log tokens per feature, cap output length, and trim history and context first.",
      draw: k => `
        ${k.box('i', -460, -310, 560, 130, k.in(-180, -262, '3,000 in', 's38') + k.in(-180, -212, 'rules, history, papers, question', 's26 cd'), k.C.lblue)}${k.box('o', 110, -310, 180, 130, k.in(200, -262, '500 out', 's34') + k.in(200, -212, 'the answer', 's26 cd'), k.C.lterra)}
        ${k.t('p0', -180, -135, '1 coin per 1,000', 's30')}${k.t('p1', 220, -135, '5 coins per 1,000', 's30 ct')}
        ${k.box('ci', -460, -100, 300, 70, k.in(-310, -54, '3 coins', 's36'), k.C.lblue, 8)}${k.box('co', -150, -100, 250, 70, k.in(-25, -54, '2.5 coins', 's36'), k.C.lterra, 8)}${k.t('s', 285, -52, '= 5.5 coins', 's42')}
        ${k.t('h', 0, 30, 'where money hides', 's34')}
        ${[['the history', 'sent again each time', 'lamber'], ['thinking', 'not shown, still paid', 'lamber'], ['20 search results', '5 are enough', 'lamber']].map(([n, t, c], i) => k.box('k' + i, -460 + i * 310, 55, 296, 110, k.in(-312 + i * 310, 100, n, 's32') + k.in(-312 + i * 310, 143, t, 's27 cd'), k.C[c])).join('')}
        ${k.t('q', 0, 225, 'write the cost of each call into the log', 's32')}${k.t('e', 0, 300, 'reading is cheap, writing is expensive', 's40 cg')}`,
      anim: a => { a.pop('i', 0.4); a.fin('p0', 1); a.pop('o', 1.8); a.fin('p1', 2.4); a.pop('ci', 3.4); a.pop('co', 4); a.fin('s', 4.8); a.fin('h', 5.8); a.pop('k0', 6.2); a.pop('k1', 6.8); a.pop('k2', 7.4); a.fin('q', 8.5); a.fin('e', 9.4); }
    },
    {
      name: "Two clocks", h2: "Two clocks: the first word and the last",
      simple: "In a restaurant you do not mind if dinner takes long, when bread comes at once. The first clock runs until the bread. The second one runs until the plate is full.",
      tech: "**Time to first token** (TTFT): queue, network, and reading the whole prompt (**prefill**). A longer prompt makes it longer. Then the tokens come **one after another** (**decode**), for example 50 per second. An answer of 400 tokens: 0.6 s + 400 / 50 = **8.6 s**. With **streaming** the user reads from 0.6 s on, and 50 tokens per second is faster than people read. So measure both: TTFT for the feeling, the total for machines that wait for the full JSON. Look at **p95**, not at the average. What helps: shorter prompts, a cache, short answers (\"in three sentences\"), a smaller model, and doing independent calls **at the same time**.",
      say: "I track time to first token and tokens per second separately at p95. Streaming fixes perceived latency; for total latency I cut output length, cache the prefix, use a smaller model or parallelise calls.",
      draw: k => `
        ${k.line('ax', -440, -170, 440, -170, k.C.ink, 6)}${k.box('w', -440, -200, 56, 60, '', k.C.lterra, 6)}${Array.from({ length: 16 }, (_, i) => k.box('t' + i, -376 + i * 51, -192, 43, 44, '', k.C.lgreen, 6)).join('')}
        ${k.t('a0', -400, -230, '0.6 s', 's30 ct')}${k.t('a1', -330, -105, 'the first word', 's28 cd')}${k.t('b0', 390, -225, '8.6 s', 's34')}${k.t('b1', 370, -105, 'the last word', 's28 cd')}${k.t('m', 30, -225, '400 tokens, 50 each second', 's30 cg')}
        ${k.box('n0', -460, -65, 450, 120, k.in(-235, -18, 'without streaming', 's34') + k.in(-235, 30, '8.6 seconds of nothing', 's29 ct'), k.C.lterra)}${k.box('n1', 10, -65, 450, 120, k.in(235, -18, 'with streaming', 's34') + k.in(235, 30, 'you read after 0.6', 's29 cg'), k.C.lgreen)}
        ${[['first word', 'shorter prompt, cache', 'lblue'], ['last word', 'shorter answer', 'lamber'], ['many calls', 'at the same time', 'lpurple']].map(([n, t, c], i) => k.box('k' + i, -460 + i * 310, 80, 296, 110, k.in(-312 + i * 310, 125, n, 's33') + k.in(-312 + i * 310, 168, t, 's27 cd'), k.C[c])).join('')}
        ${k.t('q', 0, 240, 'look at the slowest 5 of 100, not at the average', 's31')}${k.t('e', 0, 308, 'bring the bread at once', 's42 cg')}`,
      anim: a => { a.draw('ax', 0.3, 0.3); a.pop('w', 0.7); a.fin('a0 a1', 1.3); for (let i = 0; i < 16; i++) a.pop('t' + i, 1.9 + i * 0.13); a.fin('m', 2.6); a.fin('b0 b1', 4.1); a.pop('n0', 5); a.pop('n1', 5.7); a.pop('k0', 6.8); a.pop('k1', 7.4); a.pop('k2', 8); a.fin('q', 8.9); a.fin('e', 9.8); }
    },
    {
      name: "Prompt cache", h2: "Same beginning, a tenth of the price",
      simple: "Each morning the teacher reads the same ten pages of rules before the lesson. If the class still remembers them from an hour ago, he starts at page eleven.",
      tech: "Reading the prompt fills a big table inside the model (the **KV cache**). If the next prompt **begins with exactly the same tokens**, the table is used again. At the large providers these tokens cost about a **tenth** or less, and the first word comes sooner. Example: 5,000 fixed tokens and 200 new ones. Without: 5,200. With cache: 500 + 200 = **700**, that is 87% less. So the **order** matters: rules, tools and papers first, the question **last**. One changed letter at the start, for example the **time of day**, and everything after it is lost. Writing into the cache can cost a little extra, and it is forgotten after some minutes.",
      say: "Prompt caching reuses the KV cache for an identical prefix, at roughly a tenth of the input price. I put stable content first and volatile content last, and keep timestamps out of the system prompt.",
      draw: k => `
        ${k.box('a0', -460, -310, 640, 84, k.in(-140, -256, 'rules, tools, papers: 5,000', 's34'), k.C.lblue, 8)}${k.box('a1', 190, -310, 270, 84, k.in(325, -256, 'question: 200', 's32'), k.C.focus, 8)}
        ${k.box('b0', -460, -200, 640, 84, k.in(-140, -146, 'the same 5,000: from the cache', 's34 cg'), k.C.lgreen, 8)}${k.box('b1', 190, -200, 270, 84, k.in(325, -146, 'question: 200', 's32'), k.C.focus, 8)}
        ${k.t('m0', -235, -60, 'without: 5,200', 's36 ct')}${k.t('m1', 235, -60, 'with: 500 + 200 = 700', 's36 cg')}
        ${k.box('c0', -460, -15, 180, 74, k.in(-370, 32, '14:32:07', 's30 m'), k.C.lterra, 8)}${k.box('c1', -270, -15, 730, 74, k.in(95, 32, 'everything behind it is new again', 's32 ct'), k.C.card, 8)}${k.no('x', -460, -15, 24)}
        ${k.box('g0', -460, 85, 600, 74, k.in(-160, 132, 'what never changes', 's32'), k.C.lblue, 8)}${k.box('g1', 150, 85, 310, 74, k.in(305, 132, 'what changes', 's32'), k.C.focus, 8)}${k.ok('y', 460, 85, 24)}
        ${k.t('q', 0, 218, 'the cache is empty again after some minutes', 's30 cd')}${k.t('e', 0, 296, 'fixed things first, new things last', 's42 cg')}`,
      anim: a => { a.pop('a0', 0.4); a.pop('a1', 1); a.fin('m0', 1.8); a.pop('b0', 3); a.pop('b1', 3.6); a.fin('m1', 4.4); a.pop('c0', 5.6); a.pop('x', 6.1); a.pop('c1', 6.4); a.pop('g0', 7.6); a.pop('g1', 8); a.pop('y', 8.5); a.fin('q', 9.1); a.fin('e', 10); }
    },
    {
      name: "The bus", h2: "Batching: do not drive one person",
      simple: "A bus with one passenger is a waste. But a bus that waits until everybody has reached the last stop is bad too. Better: when one gets off, the next one gets on, while it drives.",
      tech: "A **GPU** works on many requests at once almost as quickly as on one, because it mostly waits for **memory**. **Static batching** puts 4 requests together and waits for the longest. Short answers sit there with empty seats. **Continuous batching** looks after **each token**: who is done leaves, who waits gets the seat. Servers like **vLLM**, SGLang and TensorRT-LLM work like this, often with several times more throughput. The limit is the memory for the **KV cache** of all guests. vLLM keeps it in small **pages**, like an operating system. There is a trade: more passengers make the bus **cheaper**, but each one a bit **slower**.",
      say: "Continuous batching admits and evicts requests at every token step, so the GPU stays full. Throughput is then limited by KV cache memory, and I tune batch size against latency.",
      draw: k => {
        const st = [[5, 'lblue'], [2, 'lgreen'], [3, 'lamber'], [1, 'lpurple']];
        const co = [[[5, 'lblue'], [1, 'lterra']], [[2, 'lgreen'], [4, 'lterra']], [[3, 'lamber'], [3, 'lpurple']], [[1, 'lpurple'], [2, 'lblue'], [3, 'lgreen']]];
        const W = 66, H = 50;
        let a = '', b = '';
        st.forEach(([n, c], r) => { for (let i = 0; i < 6; i++) { if (i < n) a += k.box('s' + r + i, -455 + i * (W + 5), -255 + r * 57, W, H, '', k.C[c], 5); else if (i < 5) a += k.ring('e' + r + i, -455 + i * (W + 5), -255 + r * 57, W, H, k.C.depth, 3); } });
        co.forEach((row, r) => { let x = 0; row.forEach(([n, c]) => { for (let i = 0; i < n; i++, x++) b += k.box('c' + r + x, 35 + x * (W + 5), -255 + r * 57, W, H, '', k.C[c], 5); }); });
        return a + b + `
        ${k.t('h0', -280, -285, 'wait for the longest', 's32 ct')}${k.t('h1', 245, -285, 'fill each free seat', 's32 cg')}
        ${k.t('f0', -280, 10, '11 of 20 seats used', 's30 ct')}${k.t('f1', 245, 10, '24 of 24 seats used', 's30 cg')}
        ${[['GPU', 'loves many guests', 'lblue'], ['memory', 'the real limit', 'lterra'], ['more guests', 'cheaper, a bit slower', 'lamber']].map(([n, t, c], i) => k.box('k' + i, -460 + i * 310, 45, 296, 110, k.in(-312 + i * 310, 90, n, 's34') + k.in(-312 + i * 310, 133, t, 's27 cd'), k.C[c])).join('')}
        ${k.t('q', 0, 215, 'vLLM, SGLang and others do this for you', 's31 cd')}${k.t('e', 0, 296, 'one gets off, the next one gets on', 's42 cg')}`;
      },
      anim: a => {
        const st = [5, 2, 3, 1];
        a.fin('h0', 0.3);
        for (let i = 0; i < 5; i++) st.forEach((n, r) => { if (i < n) a.pop('s' + r + i, 0.7 + i * 0.5); else a.draw('e' + r + i, 0.7 + i * 0.5, 0.2); });
        a.fin('f0', 3.4); a.fin('h1', 4.2);
        for (let i = 0; i < 6; i++) for (let r = 0; r < 4; r++) a.pop('c' + r + i, 4.6 + i * 0.45);
        a.fin('f1', 7.4); a.pop('k0', 8); a.pop('k1', 8.5); a.pop('k2', 9); a.fin('q', 9.7); a.fin('e', 10.4);
      }
    },
    {
      name: "Smaller numbers", h2: "How much memory does a model need?",
      simple: "Write 3.14159265 or just 3.1? For the size of a table the short one is enough, and the note takes less paper. A model is only a very long list of such numbers.",
      tech: "Memory = number of weights × bytes for each. **7 billion** weights with 16 bits (2 bytes): **14 GB**. With 8 bits: 7 GB. With 4 bits: **3.5 GB**, that fits on a laptop. This is **quantization**. 8 bits lose almost nothing, 4 bits a little, below that it hurts. Newer files (GPTQ, AWQ, GGUF) store the important weights more exactly. On top comes the **KV cache** for each guest. For a model with 32 layers, 8 key heads of 128 numbers and 2 bytes: 2 × 32 × 8 × 128 × 2 = 131,072 bytes **per token**. 8,000 tokens are about **1 GB**. So 20 long chats need more memory than the model itself.",
      say: "Weights need parameters times bytes: 7B in FP16 is 14 GB, in 4 bit 3.5 GB. Then I add KV cache per concurrent user, about a gigabyte for 8,000 tokens on an 8B class model, which often dominates.",
      draw: k => `
        ${[['16 bit', 14, 460, 'lterra', 'exact'], ['8 bit', 7, 230, 'lamber', 'almost the same'], ['4 bit', 3.5, 115, 'lgreen', 'a little worse']].map(([n, g, w, c, t], i) => k.t('n' + i, -405, -262 + i * 78, n, 's31 m') + k.box('b' + i, -335, -300 + i * 78, w, 60, '', k.C[c], 8) + k.t('g' + i, -335 + w + 72, -260 + i * 78, g + ' GB', 's34') + k.t('t' + i, 370, -260 + i * 78, t, 's27 cd')).join('')}
        ${k.t('f', 0, -32, '7 billion numbers × 2 bytes = 14 GB', 's36')}
        ${k.box('m', -460, 0, 430, 170, k.in(-245, 45, 'the model, 8 bit', 's32') + k.in(-245, 110, '7 GB', 's50'), k.C.lblue)}${k.t('pl', 0, 100, '+', 's50')}${Array.from({ length: 20 }, (_, i) => k.box('u' + i, 32 + (i % 10) * 43, 5 + Math.floor(i / 10) * 60, 38, 50, k.in(51 + (i % 10) * 43, 40 + Math.floor(i / 10) * 60, '1', 's27'), k.C.lterra, 5)).join('')}${k.t('ut', 245, 160, '20 long chats: 20 GB', 's34 ct')}
        ${k.t('q', 0, 222, '8,000 tokens of one guest: about 1 GB', 's32')}${k.t('e', 0, 300, 'the guests need more room than the house', 's40 cg')}`,
      anim: a => { for (let i = 0; i < 3; i++) { a.fin('n' + i, 0.4 + i * 1.1); a.pop('b' + i, 0.6 + i * 1.1); a.fin('g' + i, 1 + i * 1.1); a.fin('t' + i, 1.2 + i * 1.1); } a.fin('f', 4.2); a.pop('m', 5.4); a.fin('pl', 6); a.pop('u*', 6.3, 0.08); a.fin('ut', 8.2); a.fin('q', 8.8); a.fin('e', 9.7); }
    },
    {
      name: "Small first", h2: "Let the small one try first",
      simple: "In a hospital you first see the nurse. She helps 80 of 100 people herself. Only the hard cases go to the professor, who costs ten times more.",
      tech: "**Routing**: a quick check decides if a question is easy or hard and picks the model. **Cascade**: the small model answers, and if it is not sure or a test fails, the big one tries. All 100 with the big one at 10 coins: 1,000. With a router: 80 × 1 + 20 × 10 = **280**, 72% less. Measure that the easy ones are really good enough. **Speculative decoding** is another trick with two models: the small one **guesses** the next 4 words, the big one checks them in **one** round. Right guesses save a round, a wrong one is replaced, so the text is the **same** as from the big one alone. **Distillation**: train a small model with the answers of the big one, if its licence allows it.",
      say: "I route easy traffic to a small model and escalate on low confidence or failed checks. Speculative decoding speeds up the big model without changing its output. I verify quality per route with evals.",
      draw: k => `
        ${k.sym('u', 'user', -410, -225, 66, 80, '100', 's34')}${k.arrow('a', -360, -225, -300, -225)}${k.box('r', -290, -275, 180, 100, k.in(-200, -215, 'router', 's34'), k.C.focus, 50)}
        ${k.arrow('a0', -102, -240, 0, -265, k.C.green, 6)}${k.box('s', 10, -315, 450, 96, k.in(235, -272, 'small: 80 easy ones', 's33') + k.in(235, -236, '1 coin each', 's27 cd'), k.C.lgreen)}${k.arrow('a1', -102, -205, 0, -168, k.C.terra)}${k.box('b', 10, -205, 450, 96, k.in(235, -162, 'big: 20 hard ones', 's33') + k.in(235, -126, '10 coins each', 's27 cd'), k.C.lterra)}
        ${k.t('m0', -235, -50, 'all big: 1,000', 's36 ct')}${k.t('m1', 235, -50, '80 + 200 = 280', 's36 cg')}
        ${k.box('g', -460, -15, 920, 200, '', k.C.card)}${k.t('g0', -330, 30, 'small one guesses', 's28 ns')}${['the', 'tea', 'is', 'cold'].map((w, i) => k.box('w' + i, -190 + i * 150, -2, 138, 50, k.in(-121 + i * 150, 34, w, 's30'), k.C.lgreen, 8)).join('')}${k.t('g1', -330, 110, 'big one checks', 's28 ns')}${[0, 1, 2].map(i => k.ok('o' + i, -121 + i * 150, 100, 22)).join('')}${k.no('x', 329, 100, 22)}${k.t('g2', 0, 165, 'three words for free, and the text is the same', 's28 cd ns')}
        ${k.t('q', 0, 232, 'measure that the easy ones are really good', 's31')}${k.t('e', 0, 306, 'the nurse first, then the professor', 's42 cg')}`,
      anim: a => { a.pop('u', 0.3); a.arr('a', 0.7, 0.2); a.pop('r', 0.9); a.arr('a0', 1.6, 0.3); a.pop('s', 1.9); a.arr('a1', 2.6, 0.3); a.pop('b', 2.9); a.fin('m0', 3.9); a.fin('m1', 4.5); a.pop('g', 5.4); a.fin('g0', 5.6); a.pop('w0 w1 w2 w3', 5.9, 0.2); a.fin('g1', 7); a.pop('o0 o1 o2', 7.3, 0.15); a.pop('x', 7.9); a.fin('g2', 8.3); a.fin('q', 9.1); a.fin('e', 10); }
    }
  ],
  qa: [
    ["Why does output cost more than input?", "Each new token needs its own round through the model. The input is read in one go."],
    ["First token after 0.6 s, 50 per second, 400 tokens. How long in total?", "8.6 seconds."],
    ["Where do you put the current time in a prompt?", "At the end. At the start it breaks the cache for all that follows."],
    ["How much memory do 7 billion weights need with 4 bits?", "3.5 GB, plus the KV cache for each user."],
    ["Does speculative decoding change the text?", "No. The big model checks every guess, so the result is its own."]
  ]
});
