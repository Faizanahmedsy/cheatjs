BE.chapter({
  n: 5, title: "You may also like", lines: ["You may", "also like"],
  topics: [["people like you", "hidden taste", "the funnel"], ["new guests", "what is good?", "the loop"]],
  example: "Running example: which snack should the app show to Meena?",
  blurb: "How a feed or a shop chooses for you: similar people, hidden taste in numbers, the funnel from 10 million to 10, new guests and new goods, measuring it, and the loop that feeds itself.", lesson: "ml-system-design",
  covers: "recommendation systems, collaborative filtering, item to item similarity, Jaccard and cosine, matrix factorization, embeddings, two-tower model, candidate generation, ranking and re-ranking, cold start, exploration and exploitation, bandits, precision at k and NDCG, A/B tests, position bias, feedback loops and filter bubbles",
  intro: "Reels, songs, products, news: a recommender decides what billions of people see. It is one of the most asked design questions, and it is made of six ideas that you can draw.",
  points: ["Ask people with the same taste", "Taste as two small numbers", "From 10 million to 10 in 200 milliseconds", "What do you show to a stranger?", "Why a click is not love"],
  scenes: [
    {
      name: "People like you", h2: "Ask people with the same taste",
      simple: "Asha buys chai, samosa and jalebi. Meena buys chai and samosa. So Meena would probably like jalebi too. Nobody had to know what a jalebi is.",
      tech: "This is **collaborative filtering**: learn only from who took what. **User to user**: find people with a similar basket. The **Jaccard** number: shared things / all things together. Asha and Meena share 2 of 3: 2 / 3 = **0.67**. Asha and Ravi (chai, coffee) share 1 of 4: **0.25**. **Item to item** (Amazon made it famous) asks: what is often in the same basket as this thing? That changes slowly, so you can compute it **every night** and just look it up. The big problem: the table is almost **empty**. 1 million people, 100,000 things, and each person touched only a few. And it says nothing about a new thing that nobody has bought.",
      say: "Collaborative filtering uses only interactions. Item to item similarity is stable and precomputable, so it is a strong baseline. Its limits are sparsity and cold start.",
      draw: k => {
        const H = ['chai', 'samosa', 'jalebi', 'coffee'], P = [['Asha', [1, 1, 1, 0]], ['Meena', [1, 1, 2, 0]], ['Ravi', [1, 0, 0, 1]]];
        return `
        ${H.map((h, j) => k.t('h' + j, -240 + j * 128, -285, h, 's28 cd')).join('')}
        ${P.map(([n, r], i) => k.t('n' + i, -385, -225 + i * 74, n, 's34') + r.map((v, j) => k.box('c' + i + j, -298 + j * 128, -262 + i * 74, 116, 62, v === 2 ? k.in(-240 + j * 128, -219 + i * 74, '?', 's44 ct') : '', v === 1 ? k.C.lgreen : v === 2 ? k.C.focus : k.C.card, 8)).join('')).join('')}
        ${P.map(([, r], i) => r.map((v, j) => v === 1 ? k.ok('o' + i + j, -240 + j * 128, -231 + i * 74, 19) : '').join('')).join('')}
        ${k.t('s0', 345, -190, 'share 2 of 3', 's29 cg')}${k.t('s1', 345, -148, '0.67', 's42 cg')}
        ${k.t('m', 0, 10, 'Meena is like Asha, so show jalebi', 's36')}
        ${[['person to person', 'who has my taste?', 'lblue'], ['thing to thing', 'often in one basket', 'lgreen']].map(([n, t, c], i) => k.box('k' + i, -460 + i * 470, 40, 450, 108, k.in(-235 + i * 470, 85, n, 's34') + k.in(-235 + i * 470, 128, t, 's28 cd'), k.C[c])).join('')}
        ${k.box('p', -460, 172, 920, 68, k.in(0, 217, 'the real table is almost empty', 's34'), k.C.lterra, 14)}
        ${k.t('e', 0, 305, 'nobody needs to know what a jalebi is', 's40 cg')}`;
      },
      anim: a => { const P = [[1, 1, 1, 0], [1, 1, 2, 0], [1, 0, 0, 1]]; a.fin('h0 h1 h2 h3', 0.3); P.forEach((r, i) => { a.fin('n' + i, 0.8 + i * 0.9); a.pop('c' + i + '0 c' + i + '1 c' + i + '2 c' + i + '3', 0.9 + i * 0.9, 0.05); r.forEach((v, j) => { if (v === 1) a.pop('o' + i + j, 1.2 + i * 0.9 + j * 0.08); }); }); a.flash('c00 c01 c10 c11', 4, 0.05); a.fin('s0 s1', 4.4); a.bump('c12', 5.6); a.fin('m', 6); a.pop('k0', 7); a.pop('k1', 7.7); a.pop('p', 8.6); a.fin('e', 9.6); }
    },
    {
      name: "Hidden taste", h2: "Taste as a few numbers",
      simple: "Give each snack two marks: how sweet, how spicy. Give each person the same two marks: how much they like sweet, how much spicy. Multiply and add. A high number means: show it.",
      tech: "**Matrix factorization** fills the empty table. Each person and each thing gets a short list of numbers (an **embedding**), and person × thing should give the known ratings. Nobody tells the model what the numbers mean. It **finds** them, and often you can guess later: \"sweet\", \"for children\". Meena is (0.9, 0.1). Jalebi (0.8, 0.2): 0.9 × 0.8 + 0.1 × 0.2 = **0.74**. Chilli chips (0.1, 0.9): 0.09 + 0.09 = **0.18**. Today a **two-tower** network does the same with more input: one tower reads the person (last clicks, city, hour), the other the thing (text, picture, price). The things are computed **before**, so only a nearest neighbour search is left.",
      say: "Factorization learns user and item vectors whose dot product predicts preference. Two-tower models generalise it with features, and item vectors are indexed for approximate nearest neighbour lookup.",
      draw: k => `
        ${k.line('x', -440, 60, 60, 60, k.C.ink, 6)}${k.line('y', -440, 60, -440, -300, k.C.ink, 6)}${k.t('xt', -40, 100, 'sweet', 's28 cd')}${k.t('yt', -375, -290, 'spicy', 's28 cd')}
        ${k.dot('j', -42, -2, k.C.focus, 24)}${k.t('jt', -48, -40, 'jalebi', 's29')}${k.dot('c', -390, -215, k.C.terra, 24)}${k.t('ct', -280, -205, 'chilli chips', 's29')}${k.dot('b', -190, -122, k.C.amber, 20)}${k.t('bt', -120, -112, 'bhel', 's28')}
        ${k.dot('m', 12, 29, k.C.purple, 26)}${k.t('mt', -100, 44, 'Meena', 's32 cg')}
        ${k.box('r0', 110, -310, 350, 150, k.in(285, -268, 'jalebi', 's32') + k.in(285, -224, '0.9×0.8 + 0.1×0.2', 's27 m') + k.in(285, -178, '0.74', 's42 cg'), k.C.lgreen)}${k.box('r1', 110, -145, 350, 150, k.in(285, -103, 'chilli chips', 's32') + k.in(285, -59, '0.9×0.1 + 0.1×0.9', 's27 m') + k.in(285, -13, '0.18', 's42 ct'), k.C.lterra)}
        ${k.box('t0', -460, 125, 330, 96, k.in(-295, 165, 'the person', 's32') + k.in(-295, 202, 'clicks, city, hour', 's27 cd'), k.C.lpurple)}${k.box('t1', 130, 125, 330, 96, k.in(295, 165, 'the thing', 's32') + k.in(295, 202, 'text, picture, price', 's27 cd'), k.C.lblue)}${k.arrow('a0', -122, 172, -72, 172)}${k.arrow('a1', 122, 172, 72, 172)}${k.box('d', -64, 140, 128, 66, k.in(0, 183, 'near?', 's31'), k.C.focus, 33)}
        ${k.t('e', 0, 298, 'nobody told the model what sweet is', 's40 cg')}`,
      anim: a => { a.draw('x y', 0.3, 0.4); a.fin('xt yt', 0.6); a.pop('j', 1); a.fin('jt', 1.1); a.pop('c', 1.6); a.fin('ct', 1.7); a.pop('b', 2.2); a.fin('bt', 2.3); a.pop('m', 3.2); a.fin('mt', 3.4); a.pop('r0', 4.6); a.pop('r1', 5.6); a.pop('t0', 7); a.pop('t1', 7.4); a.arr('a0 a1', 7.9, 0.2); a.pop('d', 8.2); a.fin('e', 9.4); }
    },
    {
      name: "The funnel", h2: "From 10 million to 10",
      simple: "For a job 10,000 people apply. First a quick look at the paper, then an interview for 50, then the boss chooses 3 who also fit together. Nobody interviews 10,000 people.",
      tech: "A page must be ready in about **200 ms**, so the work is done in steps. **1. Candidates**: several quick sources bring about **500**: near vectors, what friends like, new things, what is popular in your city. Nothing good may be missing here. **2. Ranking**: a heavier model gives each of the 500 a score with hundreds of features: will she click, watch to the end, buy, hide it? The final score mixes these, for example 1 × click + 5 × buy − 20 × hide. **3. Re-ranking**: rules for the whole list: not five times the same seller, nothing out of stock, one new thing. Features come from a **feature store**, so that training and live use the **same** numbers.",
      say: "I use a multi-stage funnel: candidate generation for recall from several sources, a heavier ranker for precision with a weighted multi-objective score, then re-ranking for diversity and business rules, within 200 ms.",
      draw: k => `
        ${k.path('f0', 'M-440 -310 L 60 -310 L 0 -190 L -380 -190 Z', k.C.blue, 6)}${k.path('f1', 'M-375 -170 L -5 -170 L -60 -50 L -320 -50 Z', k.C.amber, 6)}${k.path('f2', 'M-315 -30 L -65 -30 L -110 80 L -270 80 Z', k.C.green, 6)}
        ${k.t('n0', -190, -262, '10 million', 's38')}${k.t('m0', -190, -218, 'quick search', 's27 cd')}${k.t('n1', -190, -122, '500', 's42')}${k.t('m1', -190, -78, 'good model', 's27 cd')}${k.t('n2', -190, 18, '50', 's42')}${k.t('m2', -190, 60, 'rules', 's27 cd')}
        ${k.arrow('a', -190, 90, -190, 124, k.C.green, 6)}${k.box('r', -330, 132, 280, 74, k.in(-190, 182, '10 on the screen', 's32'), k.C.lgreen)}
        ${[['find', 'near, friends, new, popular', 'lblue', -310], ['score', 'click + 5 × buy − 20 × hide', 'lamber', -175], ['mix', 'not 5 of one seller', 'lgreen', -40]].map(([n, t, c, y], i) => k.box('b' + i, 90, y, 370, 118, k.in(275, y + 46, n, 's35') + k.in(275, y + 90, t, 's25 cd'), k.C[c])).join('')}
        ${k.box('t', 90, 100, 370, 106, k.in(275, 145, '20 + 100 + 10 ms', 's34') + k.in(275, 186, 'of 200 ms', 's28 cd'), k.C.card)}
        ${k.t('q', 0, 252, 'what is lost in step 1 never comes back', 's32 ct')}${k.t('e', 0, 314, 'first many and quick, then few and careful', 's36 cg')}`,
      anim: a => { a.draw('f0', 0.4, 0.5); a.fin('n0 m0', 0.8); a.pop('b0', 1.3); a.draw('f1', 2.6, 0.5); a.fin('n1 m1', 3); a.pop('b1', 3.5); a.draw('f2', 4.8, 0.5); a.fin('n2 m2', 5.2); a.pop('b2', 5.7); a.arr('a', 6.8, 0.2); a.pop('r', 7); a.pop('t', 7.8); a.fin('q', 8.7); a.fin('e', 9.7); }
    },
    {
      name: "New guests", h2: "What do you show to a stranger?",
      simple: "A stranger comes in. You know nothing. So you give him what most people like, and ask two short questions. And when a new dish is on the menu, you let a few tables try it for free.",
      tech: "**Cold start** has two sides. **New person**: show what is popular **here and now** (city, hour, phone), ask for three topics at the start, and learn from the first clicks at once. **New thing**: nobody has touched it, so use its **content**: text, picture, price, seller. That is where the two-tower model helps. Then it must get a **chance**. **Exploration**: 90% of the places for what works, 10% for things you know little about. Smarter is a **bandit** (Thompson sampling): it tries most often where it is still **unsure** and stops quickly with bad ones. Without exploration the system knows only what it always showed.",
      say: "For new users I use context and popularity plus onboarding signals; for new items, content embeddings and an exploration budget. Bandits balance exploring and exploiting better than a fixed percentage.",
      draw: k => `
        ${k.box('p', -460, -315, 450, 210, '', k.C.lblue)}${k.sym('u', 'user', -395, -215, 70, 84, 'new', 's30 ns')}${['popular here, now', 'ask for 3 topics', 'learn from click 1'].map((t, i) => k.box('p' + i, -325, -295 + i * 58, 300, 50, k.in(-175, -260 + i * 58, t, 's27'), k.C.card, 8)).join('')}
        ${k.box('t', 10, -315, 450, 210, '', k.C.lamber)}${k.box('nb', 40, -265, 80, 80, k.in(80, -212, '?', 's44'), k.C.focus, 10)}${k.t('nt', 80, -145, 'new', 's30 ns')}${['read text and picture', 'give it a chance', 'stop if nobody wants it'].map((t, i) => k.box('t' + i, 145, -295 + i * 58, 300, 50, k.in(295, -260 + i * 58, t, 's26'), k.C.card, 8)).join('')}
        ${k.t('h', 0, -45, 'ten places on the screen', 's32 cd')}${Array.from({ length: 10 }, (_, i) => k.box('s' + i, -455 + i * 92, -20, 84, 84, i === 6 ? k.in(-413 + i * 92, 37, '?', 's40') : '', i === 6 ? k.C.focus : k.C.lgreen, 10)).join('')}
        ${k.t('s9t', -230, 108, '9: what works', 's32 cg')}${k.t('s1t', 150, 108, '1: something new', 's32')}
        ${k.box('b', -460, 138, 920, 84, k.in(0, 191, 'clever: try most where you are still unsure', 's35'), k.C.lpurple, 14)}
        ${k.t('e', 0, 296, 'who never tries, never learns', 's42 cg')}`,
      anim: a => { a.pop('p', 0.4); a.pop('u', 0.6); a.pop('p0', 1.1); a.pop('p1', 1.7); a.pop('p2', 2.3); a.pop('t', 3.2); a.pop('nb', 3.4); a.fin('nt', 3.5); a.pop('t0', 3.9); a.pop('t1', 4.5); a.pop('t2', 5.1); a.fin('h', 6); for (let i = 0; i < 10; i++) a.pop('s' + i, 6.2 + (i === 6 ? 1.2 : i * 0.07)); a.fin('s9t', 7); a.fin('s1t', 7.6); a.pop('b', 8.6); a.fin('e', 9.7); }
    },
    {
      name: "What is good?", h2: "A click is not love",
      simple: "A headline that shouts gets many clicks. After three seconds everybody is gone and annoyed. If you count only clicks, you train a shouter.",
      tech: "First decide what **good** means: watched to the end, bought, came back **next week**. **Offline** you test on old data. **Precision@10**: how many of the ten were right. **NDCG** also asks **where**: a hit counts 1 / log₂(place + 1). Hits on places 1 and 3: 1 + 0.5 = 1.5. The best order (1 and 2) would give 1.63, so NDCG = **0.92**. But old data only knows what the **old** system showed. So the truth is an **A/B test**: half of the people get the new one, for one or two weeks. Look at the main number **and** at guards: returns, hidden items, speed. A better NDCG offline often wins nothing online.",
      say: "Offline I compare NDCG and recall at k on time-split data, but the decision comes from an A/B test on a long-term metric like retention, with guardrail metrics such as hides, returns and latency.",
      draw: k => `
        ${k.box('l', -460, -310, 450, 190, k.in(-235, -266, 'YOU WILL NOT BELIEVE', 's31') + k.in(-235, -205, '900 clicks', 's36 cg') + k.in(-235, -155, 'gone after 3 seconds', 's30 ct'), k.C.lterra)}${k.box('r', 10, -310, 450, 190, k.in(235, -266, 'How to make jalebi', 's31') + k.in(235, -205, '300 clicks', 's36') + k.in(235, -155, 'watched to the end', 's30 cg'), k.C.lgreen)}
        ${[['1', 1, '+ 1'], ['2', 0, ''], ['3', 1, '+ 0.5'], ['4', 0, '']].map(([p, h, v], i) => k.box('s' + i, -455 + i * 115, -90, 105, 84, k.in(-402 + i * 115, -35, p, 's38'), h ? k.C.lgreen : k.C.card, 8) + (h ? k.t('v' + i, -402 + i * 115, 36, v, 's32 cg') : '')).join('')}${k.t('nd', 235, -45, '1.5 / 1.63 = 0.92', 's38')}${k.t('nl', 235, 5, 'NDCG: hits, and how high', 's28 cd')}
        ${k.box('o', -460, 70, 450, 110, k.in(-235, 115, 'old data', 's35') + k.in(-235, 158, 'quick, but only a hint', 's28 cd'), k.C.lamber)}${k.box('a', 10, 70, 450, 110, k.in(235, 115, 'A/B test, two weeks', 's35') + k.in(235, 158, 'the truth', 's28 cg'), k.C.lgreen)}
        ${k.t('q', 0, 232, 'did she come back next week?', 's35')}${k.t('e', 0, 305, 'you get what you count', 's44 cg')}`,
      anim: a => { a.pop('l', 0.4); a.pop('r', 1.6); a.pop('s0', 3); a.fin('v0', 3.3); a.pop('s1', 3.7); a.pop('s2', 4.1); a.fin('v2', 4.4); a.pop('s3', 4.8); a.fin('nd', 5.5); a.fin('nl', 5.9); a.pop('o', 6.9); a.pop('a', 7.6); a.fin('q', 8.6); a.fin('e', 9.5); }
    },
    {
      name: "The loop", h2: "The loop that feeds itself",
      simple: "The shop puts jalebi at the front. So people buy jalebi. The list says: jalebi sells best! So it stays at the front. Perhaps the laddu at the back is better. Nobody will ever know.",
      tech: "The system learns from data that it made **itself**. **Position bias**: place 1 gets more clicks, because it is place 1. Store the place in the log and take it out of the calculation (or show a few people a mixed order). **Popularity bias**: what is big gets bigger. **Filter bubble**: after three cricket videos you see only cricket. Against it: a part of **exploration**, a rule for **variety**, a button \"less of this\", and an old group of users who always get a simple list to compare with. Data also **ages**: taste at Diwali is not taste in June, so train every day and watch for **drift**. And ask if it is good for the person, not only for the clock.",
      say: "Recommenders train on their own output, so I log positions, correct for position bias, keep exploration traffic and a holdout group, enforce diversity, and retrain often because tastes drift.",
      draw: k => `
        ${[['shown first', 0, -262, 'lblue'], ['more clicks', 250, -150, 'lgreen'], ['\"sells best!\"', 0, -38, 'lamber'], ['trained again', -250, -150, 'lpurple']].map(([t, x, y, c], i) => k.box('n' + i, x - 125, y - 38, 250, 76, k.in(x, y + 11, t, 's32'), k.C[c], 38)).join('')}
        ${k.arrow('p0', 134, -248, 222, -194, k.C.terra, 6)}${k.arrow('p1', 222, -106, 134, -52, k.C.terra, 6)}${k.arrow('p2', -134, -52, -222, -106, k.C.terra, 6)}${k.arrow('p3', -222, -194, -134, -248, k.C.terra, 6)}${k.t('c', 0, -138, 'again and again', 's28 ct')}
        ${k.box('j', -460, -310, 150, 70, k.in(-385, -264, 'jalebi', 's29'), k.C.focus)}${k.box('l', 310, -80, 150, 70, k.in(385, -34, 'laddu', 's29'), k.C.card)}${k.t('lt', 385, 22, 'never seen', 's25 ct')}
        ${[['write down the place', 'and take it out', 'lblue'], ['10% something else', 'or you learn nothing', 'lgreen'], ['less of this', 'a button for people', 'lamber']].map(([n, t, c], i) => k.box('k' + i, -460 + i * 310, 50, 296, 110, k.in(-312 + i * 310, 95, n, 's29') + k.in(-312 + i * 310, 138, t, 's27 cd'), k.C[c])).join('')}
        ${k.t('q', 0, 218, 'taste at Diwali is not taste in June: train every day', 's32')}${k.t('e', 0, 300, 'it learns from what it showed', 's42 cg')}`,
      anim: a => { a.pop('j', 0.4); a.pop('n0', 0.9); a.arr('p0', 1.5, 0.4); a.pop('n1', 1.9); a.arr('p1', 2.5, 0.4); a.pop('n2', 2.9); a.arr('p2', 3.5, 0.4); a.pop('n3', 3.9); a.arr('p3', 4.5, 0.4); a.fin('c', 4.9); a.pop('l', 5.7); a.fin('lt', 6); a.pop('k0', 7); a.pop('k1', 7.6); a.pop('k2', 8.2); a.fin('q', 9.1); a.fin('e', 10); }
    }
  ],
  qa: [
    ["What does collaborative filtering learn from?", "Only from who took what. It needs no description of the things."],
    ["Why three steps instead of one good model?", "Scoring 10 million things with a heavy model takes too long."],
    ["A new product has no clicks. What helps?", "Its content (text, picture, price) and a small part of exploration."],
    ["NDCG went up offline. Do you release?", "Only after an A/B test. Old data is just a hint."],
    ["What is position bias?", "Place 1 gets clicks because it is place 1, not because it is better."]
  ]
});
