BE.chapter({
  n: 4, title: "Pictures and sound", lines: ["Pictures", "and sound"],
  topics: [["from noise", "words steer", "small rooms"], ["a picture as words", "sound", "search by photo"]],
  example: "Running example: a poster for Billu's stall, and orders by voice",
  blurb: "How a picture grows out of noise, how words steer it, why it is painted in a small room, how a model reads a photo as 196 words, speech to text and back, and searching with a picture.", lesson: "architectures",
  covers: "diffusion models, forward and reverse process, denoising steps, classifier-free guidance, text encoder and cross-attention, latent diffusion and VAE, vision transformer patches, multimodal language models, spectrograms, speech recognition with Whisper, text to speech, voice assistant latency, CLIP and a shared embedding space, image search",
  intro: "Text was only the beginning. The same few ideas (turn it into numbers, predict, repeat) also make pictures and voices. You need no mathematics to understand the plan.",
  points: ["Why the start is only noise", "What the guidance slider does", "48 times less work", "A photo is 196 words", "A voice bot has 3 delays"],
  scenes: [
    {
      name: "From noise", h2: "A picture that grows out of noise",
      simple: "Throw sand on a drawing, a little more each time, until you see only sand. Now practise the other way: look at the sandy picture and guess which grains do not belong there. Whoever can do that can start with pure sand.",
      tech: "This is **diffusion**. In **training** you add noise to millions of pictures in steps, and the model learns one thing: \"which noise was added?\". To **create**, you start with pure random noise, let the model guess the noise, take a little of it away, and repeat, for example **20 to 50** times. First the rough shapes appear, the fine details at the end. Another **seed** (the first noise) gives another picture, the same seed gives the same one again. Newer methods (**flow matching**, distilled models) need only **1 to 8** steps. A text model writes from left to right. Diffusion works on the **whole** picture at once.",
      say: "Diffusion models learn to predict the noise added to an image. Generation starts from random noise and removes it over a few dozen steps; newer distilled or flow matching models need only a few.",
      draw: k => {
        const N = [44, 30, 17, 7, 0], X = [-440, -254, -68, 118, 304];
        const cup = (x, i) => `${k.box('c' + i, x + 38, -232, 62, 66, '', k.C.focus, 10)}${k.path('h' + i, `M${x + 100} -216 q 26 14 0 36`, k.C.ink, 6)}`;
        const grain = (x, i, n) => Array.from({ length: n }, (_, j) => k.dot('g' + i + '_' + j, x + 14 + ((j * 47 + i * 13) % 112), -272 + ((j * 71 + i * 29) % 128), [k.C.ink, k.C.depth, k.C.blue, k.C.terra][j % 4], 7)).join('');
        return `
        ${X.map((x, i) => k.box('f' + i, x, -288, 140, 160, '', k.C.card, 8) + (i > 0 ? cup(x, i) : '') + grain(x, i, N[i])).join('')}
        ${X.slice(0, 4).map((x, i) => k.arrow('a' + i, x + 146, -208, x + 180, -208, k.C.green, 5, 13)).join('')}
        ${k.t('s0', -370, -92, 'only noise', 's28 cd')}${k.t('s1', 2, -92, 'take a little away, again and again', 's28 cg')}${k.t('s2', 380, -92, 'a cup', 's28 cd')}
        ${k.box('t', -460, -60, 450, 120, k.in(-235, -14, 'training', 's36') + k.in(-235, 34, 'which noise did I add?', 's30 cd'), k.C.lblue)}${k.box('u', 10, -60, 450, 120, k.in(235, -14, 'creating', 's36') + k.in(235, 34, '20 to 50 small steps', 's30 cd'), k.C.lgreen)}
        ${[['another start', 'another picture', 'lamber'], ['the same start', 'the same picture', 'lamber'], ['new models', 'only 1 to 8 steps', 'lpurple']].map(([n, d, c], i) => k.box('k' + i, -460 + i * 310, 85, 296, 108, k.in(-312 + i * 310, 130, n, 's32') + k.in(-312 + i * 310, 172, d, 's28 cd'), k.C[c])).join('')}
        ${k.t('q', 0, 245, 'first the rough shape, the details at the end', 's32')}${k.t('e', 0, 310, 'learn to clean, and you can paint', 's40 cg')}`;
      },
      anim: a => { const N = [44, 30, 17, 7, 0]; for (let i = 0; i < 5; i++) { const t = 0.4 + i * 1.1; a.pop('f' + i, t); if (i) { a.pop('c' + i, t + 0.3); a.draw('h' + i, t + 0.4, 0.2); } if (N[i]) a.pop('g' + i + '_*', t + 0.2, 0.01); if (i < 4) a.arr('a' + i, t + 0.9, 0.2); } a.fin('s0', 0.9); a.fin('s1', 2.6); a.fin('s2', 5.2); a.pop('t', 6); a.pop('u', 6.8); a.pop('k0', 7.8); a.pop('k1', 8.3); a.pop('k2', 8.8); a.fin('q', 9.6); a.fin('e', 10.5); }
    },
    {
      name: "Words steer", h2: "How your words steer the brush",
      simple: "Two painters guess the next stroke. One knows your wish, the other one does not. Look at the difference between them, and go seven steps in that direction. The picture then really looks like your wish.",
      tech: "A **text encoder** turns \"red cup, morning light\" into numbers. In each step the image model looks at them with **cross-attention**: each spot of the picture asks which words matter here. With **classifier-free guidance** the model guesses twice, once **with** the text and once **without**. Result = without + s × (with − without). Without 2, with 3, s = 7: 2 + 7 × 1 = **9**. A small s: free and creative, but it ignores you. A large s: exact, but hard colours and strange shapes. Often 3 to 8 is good. More control: a **sketch** or a pose (ControlNet), a starting picture (image to image), or a small **LoRA** for your own style.",
      say: "Text is encoded and injected by cross-attention. Classifier-free guidance extrapolates from the unconditional to the conditional prediction; higher scale means closer to the prompt but less natural images.",
      draw: k => `
        ${k.box('w', -460, -310, 450, 76, k.in(-235, -261, '\"red cup, morning light\"', 's33'), k.C.card, 38)}${k.arrow('wa', 0, -272, 66, -272)}${k.box('n', 76, -310, 384, 76, k.in(268, -261, '0.8  -0.2  0.5 ...', 's32 m'), k.C.lpurple, 10)}
        ${k.box('p0', -460, -200, 280, 110, k.in(-320, -155, 'without text', 's32') + k.in(-320, -108, '2', 's42 m'), k.C.lblue)}${k.box('p1', -160, -200, 280, 110, k.in(-20, -155, 'with text', 's32') + k.in(-20, -108, '3', 's42 m'), k.C.lgreen)}${k.arrow('pa', 130, -145, 190, -145, k.C.green, 6)}${k.box('p2', 200, -200, 260, 110, k.in(330, -155, 'go 7 times', 's32') + k.in(330, -108, '9', 's42 m cg'), k.C.focus)}
        ${k.t('f', 0, -38, '2 + 7 × (3 − 2) = 9', 's42 m')}
        ${k.line('ax', -400, 40, 400, 40, k.C.ink, 8)}${k.box('z', -170, 24, 240, 32, '', k.C.green, 16)}${k.dot('d', -40, 40, k.C.focus, 22)}${k.t('z0', -375, 92, 'does not listen', 's28 ct')}${k.t('z1', -50, 92, '3 to 8 is good', 's28 cg')}${k.t('z2', 350, 92, 'too strict, ugly', 's28 ct')}
        ${[['a sketch', 'keeps the pose', 'lblue'], ['a first picture', 'change only this', 'lblue'], ['LoRA', 'your own style', 'lpurple']].map(([n, t, c], i) => k.box('k' + i, -460 + i * 310, 125, 296, 106, k.in(-312 + i * 310, 169, n, 's33') + k.in(-312 + i * 310, 211, t, 's27 cd'), k.C[c])).join('')}
        ${k.t('e', 0, 303, 'follow the difference that your words make', 's38 cg')}`,
      anim: a => { a.pop('w', 0.4); a.arr('wa', 1, 0.2); a.pop('n', 1.2); a.pop('p0', 2.2); a.pop('p1', 3); a.arr('pa', 3.8, 0.2); a.pop('p2', 4); a.fin('f', 4.8); a.draw('ax', 5.8, 0.4); a.pop('z', 6.1); a.pop('d', 6.4); a.fin('z0 z1 z2', 6.8); a.pop('k0', 7.8); a.pop('k1', 8.3); a.pop('k2', 8.8); a.fin('e', 9.8); }
    },
    {
      name: "Small rooms", h2: "Painting in a small room",
      simple: "An architect does not build ten houses to try ten ideas. He works on a small model on the table, and only the last one is built in full size.",
      tech: "A picture of 512 × 512 points with 3 colours has **786,432** numbers. Doing 30 steps on all of them is slow. So an **encoder** first makes a small, dense version, the **latent**: 64 × 64 × 4 = **16,384** numbers, **48 times** fewer. Noise and cleaning happen there. At the end a **decoder** (from the same **VAE**) makes the full picture out of it. This idea is called **latent diffusion**, and it made pictures possible on a normal graphics card. Newer models replace the old U-Net by a **transformer** (DiT). **Video** is the same with one more direction: time. All frames are cleaned together, so that the cup does not change its colour.",
      say: "Latent diffusion runs denoising in a compressed VAE space, 48 times smaller for a 512 image, then decodes once. Diffusion transformers now replace the U-Net, and video adds a time axis.",
      draw: k => `
        ${k.box('b0', -460, -300, 230, 230, k.in(-345, -235, '512 × 512 × 3', 's26 m') + k.in(-345, -170, '786,432', 's42') + k.in(-345, -125, 'numbers', 's27 cd'), k.C.lterra)}${k.arrow('a0', -220, -185, -140, -185, k.C.green, 6)}${k.t('t0', -180, -205, 'pack', 's27 cd')}
        ${k.box('l', -130, -245, 260, 120, k.in(0, -200, '64 × 64 × 4', 's28 m') + k.in(0, -150, '16,384', 's40 cg'), k.C.lgreen)}${k.arrow('a1', 140, -185, 220, -185, k.C.green, 6)}${k.t('t1', 180, -205, 'unpack', 's27 cd')}
        ${k.box('b1', 230, -300, 230, 230, '', k.C.card)}${k.box('cu', 285, -240, 100, 108, '', k.C.focus, 14)}${k.path('ch', 'M385 -214 q 40 24 0 58', k.C.ink, 8)}
        ${k.path('lp', 'M-50 -118 C -70 -70, 70 -70, 50 -118', k.C.terra, 6)}${k.t('lt', 0, -45, '30 steps, only here', 's31 ct')}
        ${k.box('m', -330, 0, 660, 90, k.in(0, 58, '786,432 / 16,384 = 48 times less', 's36'), k.C.focus, 45)}
        ${[['decoder', 'only once, at the end', 'lblue'], ['transformer', 'does the cleaning', 'lblue'], ['video', 'all frames together', 'lpurple']].map(([n, t, c], i) => k.box('k' + i, -460 + i * 310, 115, 296, 106, k.in(-312 + i * 310, 159, n, 's33') + k.in(-312 + i * 310, 201, t, 's27 cd'), k.C[c])).join('')}
        ${k.t('e', 0, 298, 'try it on the small model, build it once', 's40 cg')}`,
      anim: a => { a.pop('b0', 0.4); a.arr('a0', 1.4, 0.3); a.fin('t0', 1.5); a.pop('l', 1.8); a.draw('lp', 2.8, 0.6); a.fin('lt', 3.2); a.bump('l', 3.6); a.bump('l', 4.1); a.arr('a1', 4.8, 0.3); a.fin('t1', 4.9); a.pop('b1', 5.2); a.pop('cu', 5.5); a.draw('ch', 5.7, 0.2); a.pop('m', 6.6); a.pop('k0', 7.7); a.pop('k1', 8.2); a.pop('k2', 8.7); a.fin('e', 9.7); }
    },
    {
      name: "A picture as words", h2: "How a chat model sees a photo",
      simple: "Cut the photo into small tiles and lay them in a row, like words in a sentence. The model reads tile after tile, then your question. For it a photo is just a strange long sentence.",
      tech: "A **vision transformer** cuts a picture of 224 × 224 into tiles of 16 × 16: 14 × 14 = **196** tiles. Each tile becomes a vector, with its place in the picture. A small adapter brings these vectors into the space of the language model. Then picture tokens and text tokens stand in **one row**, and attention works over all of them. So you can ask: \"what is the sum on this bill?\". Larger pictures cost **more tokens**, so they cost money: crop to the part that matters. Weak points: tiny text, counting many things, exact places. For a bill let it answer in a fixed form (JSON) and **check** the sum with normal code.",
      say: "Images are split into patches, embedded and projected into the LLM's token space, so text and image share one sequence. I crop and size images deliberately, ask for structured output and validate it.",
      draw: k => {
        const I = Array.from({ length: 16 }, (_, i) => i);
        return `
        ${I.map(i => k.box('t' + i, -450 + (i % 4) * 58, -300 + (i >> 2) * 58, 54, 54, '', [5, 6, 9, 10].includes(i) ? k.C.focus : [7].includes(i) ? k.C.lterra : i > 11 ? k.C.lamber : k.C.lblue, 5)).join('')}
        ${k.t('n', -334, -40, '14 × 14 = 196 tiles', 's28 cg')}${k.arrow('a', -205, -185, -135, -185, k.C.green, 6)}
        ${k.box('r', -125, -250, 585, 130, '', k.C.card)}${I.slice(4, 11).map((v, i) => k.box('r' + i, -108 + i * 50, -212, 44, 54, '', [5, 6, 9, 10].includes(v) ? k.C.focus : v === 7 ? k.C.lterra : k.C.lblue, 5)).join('')}${['what', 'is', 'it?'].map((w, i) => k.box('w' + i, 252 + i * 68, -212, 62, 54, k.in(283 + i * 68, -176, w, 's23'), k.C.lpurple, 5)).join('')}${k.t('rt', 167, -80, 'one long row: tiles, then your question', 's28 cd')}
        ${k.box('m', -125, -45, 585, 72, k.in(167, 2, 'the same model that reads text', 's33'), k.C.lpurple, 14)}
        ${[['large photo', 'more tiles, more money', 'lamber'], ['good at', 'what is it? read a bill', 'lgreen'], ['weak at', 'counting, tiny text', 'lterra']].map(([n, t, c], i) => k.box('k' + i, -460 + i * 310, 55, 296, 108, k.in(-312 + i * 310, 100, n, 's33') + k.in(-312 + i * 310, 142, t, 's26 cd'), k.C[c])).join('')}
        ${k.box('v', -460, 188, 920, 66, k.in(0, 232, 'let it fill a form, then check the sum with normal code', 's32'), k.C.lblue, 14)}
        ${k.t('e', 0, 312, 'a photo is only a strange long sentence', 's38 cg')}`;
      },
      anim: a => { a.pop('t*', 0.4, 0.05); a.fin('n', 1.5); a.arr('a', 2.3, 0.3); a.pop('r', 2.6); a.pop('r0 r1 r2 r3 r4 r5 r6', 2.9, 0.1); a.pop('w0 w1 w2', 3.8, 0.15); a.fin('rt', 4.4); a.pop('m', 5.2); a.pop('k0', 6.4); a.pop('k1', 7); a.pop('k2', 7.6); a.pop('v', 8.6); a.fin('e', 9.7); }
    },
    {
      name: "Sound", h2: "From voice to text and back",
      simple: "A sheet of music shows sound as a picture: high notes above, time from left to right. The computer draws such a sheet of your voice, 100 columns each second, and reads the words from it.",
      tech: "The microphone gives **16,000** numbers per second. A **spectrogram** turns them into a picture: how strong is each pitch, **100 columns** per second. **Whisper** reads 30 seconds (3,000 columns) and writes text, in many languages. Back again: **text to speech** first makes such a picture or audio tokens, and a **vocoder** turns them into a wave. A classic **voice bot** has three parts, and the delays **add up**: hear 0.3 s + think 0.7 s + speak 0.2 s = **1.2 s**. People expect an answer within about one second, so let each part **stream** to the next one. Speech-to-speech models do it in one. Also needed: know when the guest has **finished**, and stop when he interrupts.",
      say: "Audio becomes a mel spectrogram, about 100 frames per second, decoded to text. A voice agent chains speech recognition, an LLM and speech synthesis, so I stream between stages and handle turn taking and barge-in.",
      draw: k => {
        const H = [20, 46, 30, 62, 38, 70, 26, 54, 34, 60, 22, 44, 28, 58, 18];
        return `
        ${k.sym('u', 'user', -425, -230, 56, 68, '')}${H.map((h, i) => k.box('w' + i, -372 + i * 18, -230 - h / 2, 11, h, '', k.C.blue, 4)).join('')}${k.t('wt', -240, -160, '16,000 numbers a second', 's25 cd')}
        ${k.arrow('a0', -92, -230, -32, -230, k.C.green, 5)}${Array.from({ length: 40 }, (_, i) => k.box('s' + i, -20 + (i % 10) * 22, -282 + Math.floor(i / 10) * 26, 21, 25, '', [k.C.card, k.C.lamber, k.C.focus, k.C.terra][(i * 7 + (i >> 2)) % 4], 1)).join('')}${k.t('st', 90, -145, '100 columns a second', 's25 cd')}
        ${k.arrow('a1', 208, -230, 262, -230, k.C.green, 5)}${k.box('x', 270, -270, 190, 80, k.in(365, -220, '\"two teas\"', 's30'), k.C.lgreen)}
        ${[['hear', '0.3 s', 'lblue'], ['think', '0.7 s', 'lpurple'], ['speak', '0.2 s', 'lgreen']].map(([n, t, c], i) => k.box('p' + i, [-460, -180, 260][i], -95, [270, 430, 200][i], 110, k.in([-325, 35, 360][i], -50, n, 's34') + k.in([-325, 35, 360][i], -5, t, 's34 m'), k.C[c])).join('')}
        ${k.t('m', 0, 65, '0.3 + 0.7 + 0.2 = 1.2 seconds', 's38')}
        ${[['start early', 'speak the first sentence', 'lgreen'], ['has he finished?', 'or only a pause?', 'lamber'], ['he interrupts', 'stop at once', 'lamber']].map(([n, t, c], i) => k.box('k' + i, -460 + i * 310, 95, 296, 108, k.in(-312 + i * 310, 140, n, 's31') + k.in(-312 + i * 310, 182, t, 's26 cd'), k.C[c])).join('')}
        ${k.t('q', 0, 250, 'one second of silence already feels long', 's31')}${k.t('e', 0, 312, 'a voice is a picture, a picture becomes words', 's36 cg')}`;
      },
      anim: a => { a.pop('u', 0.3); a.pop('w*', 0.6, 0.05); a.fin('wt', 1.4); a.arr('a0', 1.8, 0.2); a.pop('s*', 2, 0.02); a.fin('st', 2.9); a.arr('a1', 3.3, 0.2); a.pop('x', 3.6); a.pop('p0', 4.8); a.pop('p1', 5.4); a.pop('p2', 6); a.fin('m', 6.8); a.pop('k0', 7.6); a.pop('k1', 8.1); a.pop('k2', 8.6); a.fin('q', 9.4); a.fin('e', 10.3); }
    },
    {
      name: "Search by photo", h2: "Words and pictures on one map",
      simple: "On a big map each photo gets a place, and each sentence too. The photo of a red cup and the words \"red cup\" get the same corner. Then you can ask with words and find photos, without any labels.",
      tech: "**CLIP** has two encoders, one for text, one for pictures. It saw hundreds of millions of pictures with their captions and learned: the **right** pair close together, all others far apart (**contrastive** training). After it both live in **one space**. So you can search photos with words, search with a **photo** (\"where can I buy this lamp?\"), find **duplicates**, or sort without training: is it closer to \"a cup\" or to \"a plate\"? For a shop: compute the vectors of all products once, store them in the vector index, and compare only the question. It is weak with **counting** and with small differences (left, right, not). For your own products it often pays to fine-tune it a little.",
      say: "CLIP trains an image and a text encoder contrastively into one embedding space, which gives text to image search, visual search, deduplication and zero-shot classification on top of the same vector index.",
      draw: k => `
        ${k.box('m', -460, -315, 560, 330, '', k.C.card)}
        ${k.box('i0', -400, -270, 56, 52, '', k.C.terra, 10)}${k.path('ih', 'M-344 -258 q 22 12 0 28', k.C.ink, 5)}${k.t('t0', -262, -238, '\"red cup\"', 's30 cg ns')}
        ${k.box('i1', -110, -160, 30, 84, '', k.C.blue, 6)}${k.t('t1', 10, -110, '\"bottle\"', 's30 cg ns')}
        ${k.dot('i2', -360, -70, k.C.amber, 30)}${k.t('t2', -260, -60, '\"orange\"', 's30 cg ns')}
        ${k.dot('q', 30, -280, k.C.purple, 18)}${k.ring('qr', -425, -290, 250, 96, k.C.green, 6)}
        ${k.box('w', 130, -315, 330, 90, k.in(295, -258, '\"something to drink from\"', 's25'), k.C.lpurple)}${k.t('w1', 295, -185, 'nobody wrote a label,', 's28')}${k.t('w2', 295, -145, 'still it is found', 's28 cg')}
        ${k.box('r0', 130, -115, 330, 60, k.in(295, -75, 'right pair: together', 's28'), k.C.lgreen, 10)}${k.box('r1', 130, -45, 330, 60, k.in(295, -5, 'all others: apart', 's28'), k.C.lterra, 10)}
        ${[['ask with words', 'find photos', 'lblue'], ['ask with a photo', 'find the same lamp', 'lblue'], ['cup or plate?', 'which one is nearer', 'lamber']].map(([n, t, c], i) => k.box('k' + i, -460 + i * 310, 40, 296, 108, k.in(-312 + i * 310, 85, n, 's31') + k.in(-312 + i * 310, 127, t, 's27 cd'), k.C[c])).join('')}
        ${k.box('v', -460, 172, 920, 66, k.in(0, 216, 'turn the products into numbers once, then only the question', 's31'), k.C.lpurple, 14)}
        ${k.t('e', 0, 302, 'one map for words and pictures', 's42 cg')}`,
      anim: a => { a.pop('m', 0.4); a.pop('i0', 0.9); a.draw('ih', 1, 0.2); a.fin('t0', 1.5); a.pop('i1', 2.1); a.fin('t1', 2.6); a.pop('i2', 3.2); a.fin('t2', 3.7); a.pop('r0', 4.4); a.pop('r1', 4.9); a.pop('w', 5.7); a.pop('q', 5.9); a.fly('q', [[30, -280], [-300, -242]], 6.2, 0.7); a.draw('qr', 6.9, 0.4); a.fin('w1 w2', 7.2); a.pop('k0', 8); a.pop('k1', 8.5); a.pop('k2', 9); a.pop('v', 9.7); a.fin('e', 10.6); }
    }
  ],
  qa: [
    ["What does a diffusion model learn?", "To see which noise was added to a picture. Taking it away step by step creates one."],
    ["Guidance is very high. What happens?", "It follows the words exactly, but the picture looks hard and unnatural."],
    ["How many tiles has 224 × 224 with tiles of 16?", "14 × 14 = 196."],
    ["Where does the delay of a voice bot come from?", "Hearing, thinking and speaking add up. Stream from one to the next."],
    ["How can you search photos without labels?", "Put words and photos into one space, for example with CLIP, and look for the nearest."]
  ]
});
