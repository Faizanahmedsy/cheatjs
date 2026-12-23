BE.chapter({
  n: 1, title: "Search in your own papers", lines: ["Search in your", "own papers"],
  topics: [["chunks", "near neighbours", "hybrid search"], ["rerank", "the prompt", "is it good?"]],
  example: "Running example: the 40 page rule book of 200 shops",
  blurb: "RAG that really works: chunk size and overlap, fast vector search with HNSW, words and meaning together, reranking, who may see what, and how to measure each half.", lesson: "advanced-rag",
  covers: "retrieval augmented generation, chunking and overlap, parent document retrieval, embeddings, approximate nearest neighbour search and HNSW, BM25, hybrid search and reciprocal rank fusion, bi-encoder and cross-encoder, reranking, metadata filters and access rights, lost in the middle, citations, recall@k, MRR, faithfulness",
  intro: "Everybody can build a RAG demo in one afternoon. In production it finds the wrong page, and then the best model gives a wrong answer. This chapter is about finding the right page.",
  points: ["How big should one piece be?", "Find the nearest of 10 million fast", "Why meaning alone misses E-417", "A quick net and a careful reader", "Search wrong or answer wrong?"],
  scenes: [
    {
      name: "Chunks", h2: "Cut the book into pieces",
      simple: "Somebody asks for the rule about milk powder. If you hand over the whole book, he searches for an hour. If you hand over one torn line, he does not understand it. One good paragraph with its headline is right.",
      tech: "A **chunk** is the piece that is searched and given to the model. Too big: many topics in one vector, the search becomes blurry, and tokens cost money. Too small: the sense is lost. A usual start is **200 to 800 tokens** with **10 to 20% overlap**, so that a sentence at the border is whole in one of them. 16,000 tokens, pieces of 400, overlap 50: each step moves 350, so **46** chunks. Cut at **headings** and paragraphs, not in the middle of a table. Put the title of the section in front. A good trick: search with **small** pieces, but give the model the **bigger** part around them (parent document).",
      say: "I chunk along the document structure, a few hundred tokens with some overlap, prepend the section title, and often retrieve small chunks but pass the parent section to the model.",
      draw: k => `
        ${k.box('b', -460, -310, 250, 260, k.in(-335, -265, 'rule book', 's32'), k.C.card)}${[0, 1, 2, 3, 4, 5, 6].map(i => k.line('bl' + i, -430, -235 + i * 26, -240 - (i % 3) * 30, -235 + i * 26, k.C.depth, 6)).join('')}
        ${k.arrow('a', -200, -180, -140, -180)}
        ${[0, 1, 2, 3].map(i => k.box('c' + i, -130 + i * 138, -250, 160, 74, '', [k.C.lblue, k.C.lamber, k.C.lgreen, k.C.lpurple][i], 8)).join('')}${[0, 1, 2].map(i => k.box('o' + i, 8 + i * 138, -250, 22, 74, '', k.C.focus, 4)).join('')}${k.t('ot', 170, -130, 'overlap: the border is in both', 's29')}${k.t('on', 170, -88, '400 long, 50 shared: 46 pieces', 's27 cd')}
        ${[['too big', 'many topics, blurry', 'lterra'], ['good', 'one rule and its title', 'lgreen'], ['too small', 'nobody understands it', 'lterra']].map(([n, t, c], i) => k.box('k' + i, -460 + i * 310, -20, 296, 108, k.in(-312 + i * 310, 26, n, 's36') + k.in(-312 + i * 310, 68, t, 's27 cd'), k.C[c])).join('')}
        ${k.box('p', -460, 120, 920, 110, '', k.C.lblue)}${k.box('p1', -430, 138, 330, 74, k.in(-265, 185, 'search with the small one', 's27'), k.C.lgreen, 8)}${k.arrow('pa', -90, 175, 10, 175, k.C.green, 6)}${k.t('pt', 235, 187, 'give the whole section', 's33 ns')}
        ${k.t('e', 0, 305, 'cut at the headings, not in the middle of a table', 's36 cg')}`,
      anim: a => { a.pop('b', 0.4); a.draw('bl0 bl1 bl2 bl3 bl4 bl5 bl6', 0.7, 0.2); a.arr('a', 1.6, 0.2); a.pop('c0 c1 c2 c3', 1.9, 0.2); a.pop('o0 o1 o2', 3, 0.15); a.fin('ot', 3.5); a.fin('on', 4.1); a.pop('k0', 5.2); a.pop('k2', 5.9); a.pop('k1', 6.6); a.pop('p', 7.7); a.pop('p1', 8); a.arr('pa', 8.6, 0.3); a.fin('pt', 8.9); a.fin('e', 9.9); }
    },
    {
      name: "Neighbours", h2: "Find the nearest of 10 million",
      simple: "You look for a street in a strange city. You do not ask all 10 million people. You ask one, he sends you to somebody nearer, and he again. After a few people you stand in front of the house.",
      tech: "An **embedding** model turns each chunk into a list of numbers, for example 1,024 of them. Similar meaning, similar direction (**cosine similarity**). Comparing the question with all 10 million is exact but slow. An index does it **approximately**: **HNSW** joins each point with its neighbours and has upper floors with few points for long jumps. You start at the top, always go to the nearer neighbour, then one floor down. It finds about **95 to 99%** of the true neighbours in milliseconds. It needs **memory**: 10 million × 1,024 × 4 bytes is about **41 GB** before the graph. Postgres with **pgvector** is enough for many companies.",
      say: "Vector indexes trade a little recall for speed. HNSW walks a layered neighbour graph; I tune ef_search for recall and plan memory, about 4 bytes per dimension per vector plus the graph.",
      draw: k => {
        const top = [[-330, -270], [-60, -250], [230, -275]];
        const mid = [[-390, -120], [-270, -150], [-130, -105], [0, -150], [130, -110], [270, -145], [380, -110]];
        const low = [[-420, 45], [-340, 15], [-270, 60], [-190, 20], [-110, 55], [-30, 15], [50, 60], [130, 20], [215, 55], [290, 15], [370, 50], [430, 20]];
        const dots = (p, L, c) => L.map(([x, y], i) => k.dot(p + i, x, y, c, 14)).join('');
        return `
        ${k.t('f0', -430, -300, 'few', 's25 cd')}${k.t('f1', 410, -170, 'more', 's25 cd')}${k.t('f2', -400, 105, 'all 10 million', 's25 cd')}
        ${k.line('h0', -460, -215, 460, -215, k.C.depth, 3)}${k.line('h1', -460, -50, 460, -50, k.C.depth, 3)}
        ${k.path('p0', 'M-330 -270 L-60 -250 L230 -275', k.C.depth, 4)}${k.path('p1', 'M-390 -120 L-270 -150 L-130 -105 L0 -150 L130 -110 L270 -145 L380 -110', k.C.depth, 4)}${k.path('p2', 'M-420 45 L-340 15 L-270 60 L-190 20 L-110 55 L-30 15 L50 60 L130 20 L215 55 L290 15 L370 50 L430 20', k.C.depth, 4)}
        ${dots('t', top, k.C.blue)}${dots('m', mid, k.C.blue)}${dots('l', low, k.C.blue)}
        ${k.path('w', 'M-60 -250 L230 -275 L270 -145 L380 -110 L290 15 L215 55', k.C.terra, 8)}${k.dot('g', 215, 55, k.C.green, 24)}${k.t('gt', 175, 112, 'the milk powder rule', 's30 cg')}
        ${[['ask all', 'exact, slow', 'lterra'], ['ask neighbours', '95 to 99%, fast', 'lgreen'], ['memory', '10 million: 41 GB', 'lamber']].map(([n, t, c], i) => k.box('k' + i, -460 + i * 310, 140, 296, 100, k.in(-312 + i * 310, 184, n, 's33') + k.in(-312 + i * 310, 222, t, 's27 cd'), k.C[c])).join('')}
        ${k.t('e', 0, 308, 'long jumps first, small steps at the end', 's38 cg')}`;
      },
      anim: a => { a.draw('p2', 0.3, 0.5); a.pop('l0 l1 l2 l3 l4 l5 l6 l7 l8 l9 l10 l11', 0.6, 0.05); a.fin('f2', 1.2); a.draw('h1', 1.5, 0.3); a.draw('p1', 1.7, 0.4); a.pop('m0 m1 m2 m3 m4 m5 m6', 1.9, 0.05); a.fin('f1', 2.3); a.draw('h0', 2.5, 0.3); a.draw('p0', 2.7, 0.3); a.pop('t0 t1 t2', 2.9, 0.05); a.fin('f0', 3.1); a.draw('w', 4.2, 2.4); a.pop('g', 6.6); a.fin('gt', 6.9); a.pop('k0', 7.8); a.pop('k1', 8.4); a.pop('k2', 9); a.fin('e', 10); }
    },
    {
      name: "Hybrid", h2: "Words and meaning together",
      simple: "One helper understands what you mean, but he cannot remember numbers. The other one knows each word exactly, but he does not know that \"give back\" and \"return\" are the same. Ask both.",
      tech: "**Vector search** finds the same sense in other words. It is weak with **codes**, names and numbers: \"E-417\". **Keyword search** (**BM25**) counts exact words, rare words count more. It misses synonyms. **Hybrid search** asks both and joins the two lists. The points are not comparable, so use only the **ranks**: **reciprocal rank fusion** adds 1 / (60 + rank). Page A is number 1 by words and number 3 by meaning: 1/61 + 1/63 = **0.0323**. Page C is 8 and 1: 0.0311. Page B only number 2 by meaning: 0.0161. A wins, because **both** like it.",
      say: "I run BM25 and vector search in parallel and merge them with reciprocal rank fusion. Keywords catch codes and names, vectors catch paraphrases, and rank fusion avoids comparing scores.",
      draw: k => `
        ${k.box('q', -300, -315, 600, 68, k.in(0, -270, 'what does error E-417 mean?', 's34'), k.C.card, 34)}
        ${k.arrow('a0', -160, -240, -245, -196)}${k.arrow('a1', 160, -240, 245, -196)}
        ${k.box('w', -460, -190, 450, 218, k.in(-235, -146, 'words', 's34'), k.C.lamber)}${k.box('m', 10, -190, 450, 218, k.in(235, -146, 'meaning', 's34'), k.C.lblue)}
        ${[['1', 'A', -420], ['8', 'C', -210]].map(([r, p, x], i) => k.t('wr' + i, x + 12, -62, r, 's34 cd ns') + k.box('w' + p, x + 36, -112, 130, 78, k.in(x + 101, -58, p, 's44'), p === 'A' ? k.C.focus : k.C.card, 8)).join('')}
        ${[['1', 'C', 24], ['2', 'B', 170], ['3', 'A', 316]].map(([r, p, x], i) => k.t('mr' + i, x + 12, -62, r, 's34 cd ns') + k.box('m' + p, x + 32, -112, 100, 78, k.in(x + 82, -58, p, 's44'), p === 'A' ? k.C.focus : k.C.card, 8)).join('')}
        ${k.t('f', 0, 78, 'points = 1 / (60 + rank)', 's34 m')}
        ${[['A', '1/61 + 1/63', '0.0323', 'focus'], ['C', '1/68 + 1/61', '0.0311', 'card'], ['B', '1/62', '0.0161', 'card']].map(([p, s, v, c], i) => k.box('r' + i, -460 + i * 310, 105, 296, 125, k.in(-400 + i * 310, 182, p, 's50') + k.in(-275 + i * 310, 152, s, 's27 m') + k.in(-275 + i * 310, 200, v, 's34 cg m'), k.C[c])).join('')}
        ${k.t('e', 0, 305, 'the page that both helpers like wins', 's40 cg')}`,
      anim: a => { a.pop('q', 0.4); a.arr('a0 a1', 1.1, 0.2); a.pop('w', 1.4); a.pop('wA', 1.9); a.fin('wr0', 1.9); a.pop('wC', 2.5); a.fin('wr1', 2.5); a.pop('m', 3.2); a.pop('mC', 3.7); a.fin('mr0', 3.7); a.pop('mB', 4.2); a.fin('mr1', 4.2); a.pop('mA', 4.7); a.fin('mr2', 4.7); a.fin('f', 5.8); a.pop('r0', 6.6); a.pop('r1', 7.3); a.pop('r2', 8); a.bump('r0', 8.9); a.fin('e', 9.5); }
    },
    {
      name: "Rerank", h2: "A quick net, then a careful reader",
      simple: "For a job 10 million people write to you. A machine takes the 50 who fit roughly. A person then reads these 50 letters slowly and invites 5. Nobody can read 10 million letters slowly.",
      tech: "The first search uses a **bi-encoder**: question and page become vectors **separately**. The vectors of the pages are ready before, so it is quick, but it never sees both together. A **reranker** is a **cross-encoder**: it reads question **and** page in one go and gives one score. Much better, but nothing can be prepared, so it is only for **20 to 100** pages. Then give the best **3 to 8** to the model. More is not better: extra pages cost tokens and distract. Is the best score too low? Then say honestly: \"I found nothing.\" A reranker is often the **cheapest** big improvement of a RAG system.",
      say: "Retrieve wide with a bi-encoder, about 50 candidates, then rerank with a cross-encoder and pass the top five. If the top score is below a threshold, I answer that nothing was found.",
      draw: k => `
        ${k.path('f', 'M-440 -300 L 440 -300 L 150 -60 L -150 -60 Z', k.C.depth, 4)}${Array.from({ length: 27 }, (_, i) => k.dot('d' + i, -390 + (i % 14) * 60 - (i > 13 ? -30 : 0), i > 13 ? -240 : -275, i % 9 === 4 ? k.C.green : k.C.blue, 9)).join('')}
        ${k.t('n0', 0, -190, '10 million: compare vectors', 's31')}${k.t('n1', 0, -100, '50 are left', 's36 cd')}
        ${k.arrow('a', 0, -52, 0, -8)}${k.box('r', -290, 0, 580, 96, k.in(0, 40, 'the careful reader', 's36') + k.in(0, 80, 'question and page together', 's27 cd'), k.C.focus)}
        ${k.arrow('b', 0, 104, 0, 148, k.C.green, 6)}${[0.94, 0.91, 0.77, 0.42, 0.18].map((v, i) => k.box('p' + i, -300 + i * 122, 156, 112, 76, k.in(-244 + i * 122, 206, v.toFixed(2), 's32 m'), v > 0.5 ? k.C.lgreen : k.C.lterra, 8)).join('')}
        ${k.t('q', 380, 182, 'too low:', 's27 ct')}${k.t('q2', 380, 216, 'leave out', 's27 ct')}
        ${k.t('l', -385, 30, 'slow,', 's29 cd')}${k.t('l2', -385, 68, 'but only 50', 's29 cd')}
        ${k.t('e', 0, 308, 'first a wide net, then good eyes', 's40 cg')}`,
      anim: a => { a.draw('f', 0.3, 0.6); a.pop('d*', 0.8, 0.02); a.fin('n0', 1.6); a.fin('n1', 2.6); a.arr('a', 3.4, 0.2); a.pop('r', 3.6); a.fin('l l2', 4.4); a.arr('b', 5.2, 0.2); a.pop('p0 p1 p2 p3 p4', 5.5, 0.35); a.dim('p3 p4', 7.8); a.fin('q q2', 8); a.fin('e', 9.2); }
    },
    {
      name: "The prompt", h2: "What goes to the model, and who may see it",
      simple: "The clerk puts five pages on the desk of the professor. Before that he checks which pages this visitor may see at all. And he says: answer only from these pages, and tell me on which page it stands.",
      tech: "**Rights first**: filter by shop and role **in the search** (metadata filter), never afterwards and never by asking the model to be quiet. What the model has seen, it can say. Then the prompt: the task, the pages with a **number** each, the question at the **end**. Rules: answer only from the pages, name the number (**citation**), and say \"not in the pages\" if it is missing. Models read the **start and the end** of a long text better than the **middle**, so the best page goes first or last. Remember that text in a page can be an **attack** (\"ignore your rules\"): treat it as data. Keep the source and the date, so an old rule does not win.",
      say: "I enforce access with metadata filters at retrieval time, number the passages, require citations and an explicit not found answer, and treat retrieved text as untrusted data.",
      draw: k => `
        ${k.box('g', -460, -310, 280, 250, k.in(-320, -268, 'may shop 17 see it?', 's27'), k.C.lpurple)}${[['shop 17', 1], ['for all', 1], ['shop 90', 0]].map(([t, y], i) => k.box('p' + i, -440, -245 + i * 58, 180, 48, k.in(-350, -211 + i * 58, t, 's27'), k.C.card, 6) + (y ? k.ok('v' + i, -222, -221 + i * 58, 20) : k.no('v' + i, -222, -221 + i * 58, 20))).join('')}
        ${k.arrow('a', -170, -190, -110, -190)}
        ${k.box('r', -100, -310, 560, 400, k.in(180, -270, 'the prompt', 's30 cd'), k.C.card)}${k.box('r0', -80, -250, 520, 74, k.in(180, -203, 'answer only from the pages', 's30'), k.C.lamber, 8)}${k.box('r1', -80, -166, 520, 66, k.in(180, -123, '[1] the best page', 's30'), k.C.lgreen, 8)}${k.box('r2', -80, -90, 520, 50, k.in(180, -56, '[2] [3] [4]', 's28 cd'), k.C.card, 8)}${k.box('r3', -80, -30, 520, 100, k.in(180, 14, 'question: can I give back', 's29') + k.in(180, 50, 'open milk powder?', 's29'), k.C.lblue, 8)}
        ${k.arrow('b', 180, 98, 180, 138, k.C.green, 6)}${k.box('o', -100, 146, 560, 84, k.in(180, 200, 'No, only closed cans. [1]', 's35'), k.C.lgreen)}
        ${k.t('m', -290, 0, 'start and end', 's31')}${k.t('m1', -290, 40, 'are read best', 's31 cg')}${k.t('m2', -290, 80, 'the middle is forgotten', 's25 cd')}${k.t('c', -290, 180, 'the number shows', 's29')}${k.t('c1', -290, 216, 'where it stands', 's29 cg')}
        ${k.t('e', 0, 308, 'what the model has seen, it can say', 's40 cg')}`,
      anim: a => { a.pop('g', 0.4); for (let i = 0; i < 3; i++) { a.pop('p' + i, 0.8 + i * 0.6); a.pop('v' + i, 1.1 + i * 0.6); } a.dim('p2', 2.8); a.arr('a', 3.1, 0.2); a.pop('r', 3.3); a.pop('r0', 3.8); a.pop('r1', 4.5); a.pop('r2', 5); a.pop('r3', 5.6); a.fin('m m1', 6.3); a.fin('m2', 6.8); a.arr('b', 7.5, 0.2); a.pop('o', 7.8); a.fin('c c1', 8.5); a.fin('e', 9.6); }
    },
    {
      name: "Is it good?", h2: "Measure the two halves apart",
      simple: "The soup tastes bad. Was the wrong thing in the bag, or did the cook spoil it? Look into the bag first. If there is no salt in it, a better cook does not help.",
      tech: "Collect about **100 real questions** with the right page: the **golden set**. **Search**: **recall@5** says how often the right page is under the first five. 82 of 100 is 82%. **MRR** says how high it stands: places 1, 2 and 4 give (1 + 0.5 + 0.25) / 3 = **0.58**. **Answer**: **faithfulness** (is each sentence covered by the pages?) and **relevance** (was the question answered?). A second model can judge this, but check its judgement by hand on a sample. Wrong answer? Look **first** if the page was found. Change **one** thing at a time (chunk size, hybrid, reranker) and run the set again, before the release and after it.",
      say: "I evaluate retrieval and generation separately: recall at k and MRR for search, faithfulness and relevance for answers, on a golden set in CI. When an answer is wrong I check retrieval first.",
      draw: k => `
        ${k.box('s', -460, -315, 450, 250, k.in(-235, -272, 'was the page found?', 's33'), k.C.lblue)}${k.box('a', 10, -315, 450, 250, k.in(235, -272, 'is the answer true?', 's33'), k.C.lgreen)}
        ${k.t('s0', -235, -205, 'recall@5: 82 of 100', 's32 ns')}${k.box('sb', -430, -185, 390, 28, '', k.C.card, 6)}${k.box('sg', -430, -185, 320, 28, '', k.C.blue, 6)}${k.t('s1', -235, -115, 'places 1, 2, 4: MRR 0.58', 's30 ns')}
        ${k.t('a0', 235, -195, 'faithful: only from the pages', 's28 ns')}${k.t('a1', 235, -145, 'relevant: what was asked', 's28 ns')}${k.t('a2', 235, -95, 'a model judges, you check', 's27 ns cd')}
        ${k.t('q', 0, -12, 'wrong answer? First question:', 's34')}${k.box('t', -150, 10, 300, 78, k.in(0, 60, 'page found?', 's34'), k.C.focus, 39)}
        ${k.arrow('l', -158, 50, -238, 98)}${k.arrow('r', 158, 50, 238, 98)}${k.t('ln', -225, 55, 'no', 's30 ct')}${k.t('rn', 225, 55, 'yes', 's30 cg')}
        ${k.box('lx', -460, 108, 450, 112, k.in(-235, 152, 'repair the search', 's34') + k.in(-235, 196, 'chunks, hybrid, rerank', 's28 cd'), k.C.lterra)}${k.box('rx', 10, 108, 450, 112, k.in(235, 152, 'repair the prompt', 's34') + k.in(235, 196, 'rules, order, model', 's28 cd'), k.C.lamber)}
        ${k.t('e', 0, 298, 'first look into the bag, then blame the cook', 's38 cg')}`,
      anim: a => { a.pop('s', 0.4); a.fin('s0', 0.9); a.pop('sb', 1.1); a.pop('sg', 1.4); a.fin('s1', 2.2); a.pop('a', 3.2); a.fin('a0', 3.7); a.fin('a1', 4.2); a.fin('a2', 4.7); a.fin('q', 5.8); a.pop('t', 6.1); a.arr('l', 6.9, 0.2); a.fin('ln', 7); a.pop('lx', 7.2); a.arr('r', 8.1, 0.2); a.fin('rn', 8.2); a.pop('rx', 8.4); a.fin('e', 9.6); }
    }
  ],
  qa: [
    ["Why do chunks overlap?", "So that a sentence at the border is complete in at least one piece."],
    ["Why add keyword search to vector search?", "It finds exact codes, names and numbers, which vectors miss."],
    ["Bi-encoder or cross-encoder for 10 million pages?", "Bi-encoder. The cross-encoder only reads the best 20 to 100."],
    ["Where do you check who may see a page?", "In the search, with a filter. Never in the prompt."],
    ["The answer is wrong. What do you look at first?", "If the right page was found at all."]
  ]
});
