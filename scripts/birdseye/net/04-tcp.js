BE.chapter({
  n: 4, title: "TCP and the web", lines: ["TCP and", "the web"],
  topics: [["TCP or UDP", "handshake", "loss"], ["flow control", "congestion", "HTTP, TLS"]],
  example: "Running example: a phone call and a postcard",
  blurb: "TCP or UDP, the handshake, lost packets, flow and congestion control, TLS and HTTP/3.", lesson: "tcp-and-udp",
  covers: "TCP and UDP, three-way handshake, retransmission, flow and congestion control, TLS, HTTP/1.1, HTTP/2, HTTP/3",
  intro: "IP can lose packets, repeat them or mix the order. TCP repairs all of that. How it does this is one of the most asked topics in network rounds.",
  points: ["When to use TCP or UDP", "Why three messages to start", "What happens when a packet is lost", "Two ways to slow down", "From HTTP/1.1 to HTTP/3"],
  scenes: [
    {
      name: "TCP or UDP", h2: "TCP or UDP: call or postcard?",
      simple: "TCP is a phone call: you check that the other person hears you, and you repeat lost words. UDP is a postcard: quick and cheap, but it may not arrive.",
      tech: "**TCP**: connection, **ordered**, **reliable**, with flow and congestion control. The header is **at least 20 bytes**. Used by web pages, email, files and databases. **UDP**: no connection, no order, no repeat, header **8 bytes**. Used by DNS, live calls, games and as the base of **QUIC** (HTTP/3). UDP is not \"bad\": an app that needs something special can add its own rules on top. In a live call, a late packet is useless, so repeating it does not help.",
      say: "I use TCP when every byte must arrive in order. I use UDP when low delay matters more than a lost packet, as in live video, or when the app adds its own reliability, as QUIC does.",
      draw: k => `
        ${k.box('t', -430, -310, 410, 360, k.in(-225, -255, 'TCP', 's46') + ['connection first', 'in order', 'repeats lost data', '20 byte header'].map((s, i) => k.in(-225, -190 + i * 48, s, 's30')).join('') + k.in(-225, 20, 'web, email, files', 's28 cg'), k.C.lblue)}
        ${k.box('u', 20, -310, 410, 360, k.in(225, -255, 'UDP', 's46') + ['just send', 'no order', 'lost is lost', '8 byte header'].map((s, i) => k.in(225, -190 + i * 48, s, 's30')).join('') + k.in(225, 20, 'live calls, games, DNS', 's28 cg'), k.C.lamber)}
        ${k.box('q', -430, 85, 860, 100, k.in(0, 146, 'late data is useless? → UDP', 's36'), k.C.card)}
        ${k.t('e', 0, 270, 'HTTP/3 uses UDP and adds its own safety', 's34 cg')}`,
      anim: a => { a.pop('t', 0.5); a.pop('u', 2.5); a.pop('q', 4.8); a.fin('e', 6.4); }
    },
    {
      name: "Handshake", h2: "Three messages to say hello",
      simple: "\"Can you hear me?\" \"Yes. Can you hear me?\" \"Yes.\" After three messages, both sides know that both directions work.",
      tech: "**SYN** (my start number is x), **SYN-ACK** (I got x, mine is y), **ACK** (I got y). It checks both directions and agrees on the **sequence numbers**. With **two** messages, the server would not know if its number arrived, and an old late SYN could open a false connection. Closing usually needs **four** messages (FIN, ACK, FIN, ACK), because each side closes its own direction. The side that closes first waits in **TIME_WAIT**. A **SYN flood** attack sends many SYNs and never finishes; **SYN cookies** help.",
      say: "SYN, SYN-ACK, ACK. Both sides exchange and confirm start sequence numbers. Closing takes four messages because each direction is closed separately.",
      draw: k => `
        ${k.t('c', -330, -310, 'client', 's34')}${k.t('s', 330, -310, 'server', 's34')}${k.line('lc', -330, -285, -330, 85, k.C.ink, 6)}${k.line('ls', 330, -285, 330, 85, k.C.ink, 6)}
        ${k.arrow('a1', -320, -250, 318, -190, k.C.blue, 7)}${k.arrow('a2', 320, -150, -318, -90, k.C.green, 7)}${k.arrow('a3', -320, -50, 318, 10, k.C.blue, 7)}
        ${k.pill('p1', 0, -222, 'SYN: my number is 100', k.C.lblue, 28)}${k.pill('p2', 0, -122, 'SYN-ACK: got it, mine is 700', k.C.lgreen, 28)}${k.pill('p3', 0, -22, 'ACK: got 700', k.C.lblue, 28)}
        ${k.t('o', 0, 70, 'connected', 's40 cg')}
        ${k.box('f', -430, 115, 860, 95, k.in(0, 174, 'goodbye: FIN, ACK, FIN, ACK (each side closes)', 's32'), k.C.lamber)}
        ${k.t('e', 0, 285, 'two messages are not enough: is my answer heard?', 's32')}`,
      anim: a => { a.fin('c s', 0.4); a.draw('lc ls', 0.6, 0.6); a.arr('a1', 1.5, 0.7); a.pop('p1', 1.8); a.arr('a2', 3, 0.7); a.pop('p2', 3.3); a.arr('a3', 4.5, 0.7); a.pop('p3', 4.8); a.fin('o', 5.8); a.pop('f', 7); a.fin('e', 8.4); }
    },
    {
      name: "Loss", h2: "A packet is lost: what now?",
      simple: "You send numbered pages. Your friend says \"I am waiting for page 2\" again and again. So you send only page 2 again.",
      tech: "The receiver sends **ACKs** with the number of the **next byte it needs** (cumulative). If a segment is lost, later ones cause **duplicate ACKs**. After **three** duplicates the sender does a **fast retransmit**, without waiting. If no ACK comes at all, a **timeout** (based on the measured round-trip time) triggers a resend. **Selective ACK (SACK)** tells exactly which parts arrived. A **sliding window** lets the sender have many segments on the way, not only one.",
      say: "TCP numbers bytes and uses cumulative ACKs. Three duplicate ACKs trigger a fast retransmit, and a timeout is the backup.",
      draw: k => `
        ${k.cells('p', [1, 2, 3, 4, 5], -400, -290, 100, { h: 90, fs: 40, gap: 12, fill: k.C.lblue })}${k.t('s', 290, -232, 'sent', 's32')}
        ${k.no('x', -238, -170, 28)}${k.t('xl', -238, -112, 'lost', 's28 ct')}
        ${k.cells('r', [1, '', 3, 4, 5], -400, -75, 100, { h: 90, fs: 40, gap: 12, fill: k.C.lgreen })}${k.t('rt', 290, -17, 'received', 's32')}
        ${k.dot('d', -238, -245, k.C.amber, 20)}
        ${['need 2', 'need 2', 'need 2'].map((s, i) => k.pill('n' + i, -250 + i * 250, 85, s, k.C.lterra, 32)).join('')}
        ${k.t('f', 0, 165, 'said three times → send 2 again at once', 's34')}
        ${k.pill('g', 0, 235, 'the window: many packets on the way', k.C.lamber, 30)}
        ${k.t('e', 0, 315, 'no answer at all? wait, then send again', 's30 cd')}`,
      anim: a => { a.pop('p_*', 0.4, 0.12); a.fin('s', 1); a.pop('r_0', 1.8); a.fin('rt', 1.9); a.pop('x', 2.5); a.fin('xl', 2.6); a.pop('r_1', 2.8); a.fill('r_1', 2.9, 'card'); for (let i = 0; i < 3; i++) { a.pop('r_' + (i + 2), 3.6 + i * 0.7); a.pop('n' + i, 3.9 + i * 0.7); } a.fin('f', 6.2); a.fly('d', [[-238, -245], [-238, -30]], 7, 0.7); a.fill('r_1', 7.7, 'focus'); a.bump('r_1', 7.8, 1.15); a.pop('g', 8.8); a.fin('e', 9.6); }
    },
    {
      name: "Slow down", h2: "Two reasons to slow down",
      simple: "Pour water slowly if the cup is small. That protects your friend. Also drive slowly if the road is full. That protects everyone.",
      tech: "**Flow control** protects the **receiver**: it sends its free buffer size, the **receive window (rwnd)**. **Congestion control** protects the **network**: the sender keeps a **congestion window (cwnd)**. The limit is the smaller of the two. **Slow start** doubles cwnd each round trip until a threshold. Then it grows by one segment each round trip (**congestion avoidance**). On three duplicate ACKs, cwnd is cut in half. On a timeout it goes back to the start. Linux uses **CUBIC** by default, and **BBR** measures the speed of the path.",
      say: "Flow control protects the receiver with rwnd. Congestion control protects the network with cwnd: slow start, then linear growth, then cut on loss.",
      draw: k => `
        ${k.line('ax', -400, 60, 400, 60, k.C.ink, 6)}${k.line('ay', -400, 60, -400, -290, k.C.ink, 6)}${k.t('y', -385, -300, 'speed', 's28 st')}${k.t('x', 340, 100, 'time', 's28')}
        ${k.path('g1', 'M-395,52 C-330,45 -290,20 -260,-110', k.C.green, 9)}${k.path('g2', 'M-260,-110 L-20,-240', k.C.blue, 9)}${k.path('g3', 'M-20,-240 L-20,-100', k.C.terra, 9)}${k.path('g4', 'M-20,-100 L220,-230', k.C.blue, 9)}${k.path('g5', 'M220,-230 L220,50', k.C.terra, 9)}${k.path('g6', 'M220,50 C290,40 330,10 355,-90', k.C.green, 9)}
        ${k.t('t1', -230, 30, 'slow start: doubles', 's26 st cg')}${k.t('t2', -170, -225, '+1 each time', 's26')}${k.t('t3', 30, -45, 'loss: cut in half', 's26 ct')}${k.t('t4', 330, -245, 'timeout: from zero', 's24 ct')}
        ${k.box('f', -430, 125, 410, 110, k.in(-225, 172, 'flow control', 's34') + k.in(-225, 212, 'the receiver is full', 's26 cd'), k.C.lgreen)}${k.box('c', 20, 125, 410, 110, k.in(225, 172, 'congestion control', 's34') + k.in(225, 212, 'the road is full', 's26 cd'), k.C.lamber)}
        ${k.t('e', 0, 300, 'the smaller limit wins', 's36 cg')}`,
      anim: a => { a.draw('ax ay', 0.4, 0.5); a.fin('x y', 0.8); a.draw('g1', 1.4, 0.9); a.fin('t1', 1.8); a.draw('g2', 2.6, 1); a.fin('t2', 3); a.draw('g3', 3.9, 0.3); a.fin('t3', 4.1); a.draw('g4', 4.8, 1); a.draw('g5', 6, 0.4); a.fin('t4', 6.2); a.draw('g6', 6.9, 0.9); a.pop('f', 8); a.pop('c', 8.7); a.fin('e', 9.8); }
    },
    {
      name: "TLS", h2: "TLS: the secret in public",
      simple: "Two people in a crowd want a shared secret. Each mixes a secret colour with a public one and shows only the mix. Both can make the same final colour, and nobody else can.",
      tech: "HTTPS is HTTP inside **TLS**. It gives **privacy**, **integrity** (nobody changed it) and **identity**. The server sends a **certificate** signed by a **certificate authority**, so you know who it is. Both sides make a shared key with **Diffie-Hellman**. Then data uses a fast **symmetric** key (AES), because **asymmetric** maths is slow. **TLS 1.3** needs one round trip, TLS 1.2 needs two. New keys for each session give **forward secrecy**: stealing the server key later does not open old traffic.",
      say: "Asymmetric cryptography proves identity and agrees on a key, and then a symmetric key encrypts the data because it is fast. TLS 1.3 does it in one round trip.",
      draw: k => `
        ${k.t('c', -330, -310, 'browser', 's34')}${k.t('s', 330, -310, 'server', 's34')}
        ${k.dot('c1', -330, -230, k.C.blue, 42)}${k.dot('s1', 330, -230, k.C.terra, 42)}
        ${k.arrow('a1', -270, -250, 268, -250, k.C.blue, 6)}${k.arrow('a2', 270, -195, -268, -195, k.C.terra, 6)}${k.t('m1', 0, -265, 'my mix', 's28')}${k.t('m2', 0, -155, 'my mix + certificate', 's28')}
        ${k.dot('k1', -330, -75, k.C.purple, 42)}${k.dot('k2', 330, -75, k.C.purple, 42)}${k.t('kt', 0, -65, 'the same key on both sides', 's34 cg')}
        ${k.sym('l', 'lock', 0, 5, 60, 80, '')}
        ${['private', 'not changed', 'really the server'].map((s, i) => k.pill('p' + i, [-315, -65, 245][i], 110, s, k.C.lgreen, 30)).join('')}
        ${k.box('b', -430, 160, 860, 80, k.in(0, 212, 'slow maths to agree on a key, fast maths for the data', 's30'), k.C.lamber)}
        ${k.t('e', 0, 310, 'HTTPS = HTTP inside TLS', 's36')}`,
      anim: a => { a.fin('c s', 0.4); a.fin('c1 s1', 0.8); a.arr('a1', 1.6, 0.7); a.fin('m1', 1.8); a.arr('a2', 2.8, 0.7); a.fin('m2', 3); a.fin('k1 k2', 4.2); a.fin('kt', 4.6); a.pop('l', 5.4); a.pop('p0 p1 p2', 6.2, 0.1); a.pop('b', 7.8); a.fin('e', 9); }
    },
    {
      name: "HTTP versions", h2: "HTTP/1.1, 2 and 3",
      simple: "One checkout with one line. Then one checkout that serves many people at once, but a fall blocks all. Then separate lanes: one fall blocks only its own lane.",
      tech: "**HTTP/1.1** keeps the connection open, but answers come one after another, so browsers open about 6 connections. **HTTP/2** sends many streams on **one** TCP connection (**multiplexing**) in binary, with compressed headers. But one lost TCP packet holds up **all** streams: **head-of-line blocking**. **HTTP/3** runs on **QUIC** over UDP: each stream recovers alone, TLS 1.3 is built in, setup is faster, and the connection survives a change from Wi-Fi to mobile data.",
      say: "HTTP/2 multiplexes over one TCP connection but still has head-of-line blocking in TCP. HTTP/3 uses QUIC over UDP, so a lost packet delays only its own stream.",
      draw: k => `
        ${[['HTTP/1.1', 'one after another'], ['HTTP/2', 'many on one TCP road'], ['HTTP/3', 'many separate lanes']].map(([n, d], i) => k.t('n' + i, -430, -285 + i * 175, n, 's34 st') + k.t('d' + i, 430, -285 + i * 175, d, 's26 en cd') + k.box('r' + i, -430, -265 + i * 175, 860, 105, i === 2 ? `<line x1="-425" y1="${-230 + i * 175}" x2="425" y2="${-230 + i * 175}" stroke="${k.C.ink}" stroke-width="3" stroke-dasharray="14 10"/><line x1="-425" y1="${-195 + i * 175}" x2="425" y2="${-195 + i * 175}" stroke="${k.C.ink}" stroke-width="3" stroke-dasharray="14 10"/>` : '', [k.C.lterra, k.C.lamber, k.C.lgreen][i], 12)).join('')}
        ${[0, 1, 2].map(i => k.dot('a' + i, -400, -212, [k.C.blue, k.C.green, k.C.purple][i], 15) + k.dot('b' + i, -400, -72 + i * 35, [k.C.blue, k.C.green, k.C.purple][i], 14) + k.dot('c' + i, -400, 103 + i * 35, [k.C.blue, k.C.green, k.C.purple][i], 14)).join('')}
        ${k.no('x2', 60, -37, 26)}${k.no('x3', 60, 103, 20)}
        ${k.t('e', 0, 270, 'HTTP/3: a lost packet stops only its own lane', 's34 cg')}`,
      anim: a => { for (let i = 0; i < 3; i++) { a.fin('n' + i + ' d' + i, 0.4 + i * 3); a.pop('r' + i, 0.5 + i * 3); } for (let i = 0; i < 3; i++) { a.fly('a' + i, [[-400, -212], [400, -212]], 1.2 + i * 0.6, 0.6); a.fly('b' + i, [[-400, -72 + i * 35], [20, -72 + i * 35]], 4.2, 0.7, true); } a.pop('x2', 5); a.shake('r1', 5.2); for (let i = 0; i < 3; i++) a.fly('c' + i, i ? [[-400, 103 + i * 35], [400, 103 + i * 35]] : [[-400, 103], [30, 103]], 7.2, i ? 1 : 0.6, true); a.pop('x3', 7.9); a.fin('e', 9); }
    }
  ],
  qa: [
    ["Why three messages and not two?", "With two, the server does not know that its own sequence number arrived."],
    ["What do three duplicate ACKs mean?", "A segment was probably lost. The sender repeats it at once."],
    ["Flow control or congestion control: which protects the receiver?", "Flow control, with the receive window."],
    ["Why does TLS use two kinds of encryption?", "Asymmetric to prove identity and agree on a key, symmetric for the data because it is fast."],
    ["What problem does HTTP/3 solve?", "Head-of-line blocking in TCP: one lost packet no longer stops all streams."]
  ]
});
