BE.chapter({
  n: 6, title: "Network security", lines: ["Network", "security"],
  topics: [["encryption", "hash, signature", "certificates"], ["man in the middle", "DDoS", "firewall, VPN"]],
  example: "Running example: Meena pays in Billu's shop from a cafe",
  blurb: "Shared and public keys, hashes and signatures, certificates, man in the middle, DDoS, firewalls and VPN.", lesson: "url-to-page",
  covers: "symmetric and asymmetric encryption, AES, RSA and elliptic curves, key exchange, hashing, digital signatures, certificates and certificate authorities, man in the middle, DNS spoofing, DDoS and SYN flood, stateful firewalls, WAF and VPN",
  intro: "Meena uses the free Wi-Fi of a cafe and pays with her card. Anybody in that room can receive her packets. Here is why they still cannot read or change them.",
  points: ["Two kinds of keys", "What a hash can prove", "Why you trust a site you never saw", "How an attacker sits in the middle", "What a firewall and a VPN really do"],
  scenes: [
    {
      name: "Two kinds of keys", h2: "One shared key, or a pair of keys",
      simple: "One key for the same box: quick, but how do you give it to your friend safely? Or: you hand out open padlocks to everyone. Anyone can close one, but only you have the key.",
      tech: "**Symmetric** encryption uses one key for both directions: **AES**, **ChaCha20**. It is very fast, but both sides need the same secret. **Asymmetric** encryption uses a pair: what the **public key** locks, only the **private key** opens (**RSA**, elliptic curves). It is slow, so it is only used at the start. In **TLS 1.3** both sides create a fresh shared key with **ECDHE**: each sends a public part, and both calculate the same secret. Then AES protects the data. The keys are new for each connection: **forward secrecy**.",
      say: "TLS uses asymmetric crypto to agree on a key and to prove identity, and then fast symmetric crypto for the data. Ephemeral keys give forward secrecy.",
      draw: k => `
        ${k.t('h1', -230, -285, 'one shared key', 's34')}${k.sym('d1', 'doc', -400, -200, 70, 84, '')}${k.sym('l1', 'lock', -230, -200, 70, 84, '')}${k.sym('d2', 'doc', -60, -200, 70, 84, '')}${k.arrow('a1', -355, -200, -285, -200)}${k.arrow('a2', -180, -200, -110, -200)}${k.sym('k1', 'key', -320, -100, 60, 40, '')}${k.sym('k2', 'key', -140, -100, 60, 40, '')}${k.t('t1', -230, -40, 'fast: AES', 's30 cg')}
        ${k.t('h2', 260, -285, 'a pair of keys', 's34')}${k.sym('l2', 'lock', 150, -190, 80, 96, 'public', 's28')}${k.sym('k3', 'key', 370, -190, 100, 60, 'private', 's28')}${k.t('t2', 260, -40, 'slow: RSA, curves', 's30 ct')}
        ${k.line('z', 60, -300, 60, -20, k.C.depth, 4)}
        ${k.pill('p1', -310, 70, '1. agree on a key', k.C.lpurple, 30)}${k.pill('p2', -30, 70, '2. AES', k.C.lgreen, 30)}${k.pill('p3', 280, 70, '3. throw the key away', k.C.lamber, 30)}
        ${k.arrow('b1', -160, 70, -110, 70)}${k.arrow('b2', 44, 70, 98, 70)}
        ${k.t('t', 0, 165, 'TLS uses both', 's40 cg')}${k.t('e', 0, 245, 'a key stolen next year does not open the chat of today', 's32')}`,
      anim: a => { a.fin('h1', 0.4); a.pop('d1', 0.6); a.pop('k1', 1); a.arr('a1', 1.2, 0.3); a.pop('l1', 1.4); a.arr('a2', 1.9, 0.3); a.pop('k2', 1.9); a.pop('d2', 2.3); a.fin('t1', 2.8); a.draw('z', 3.4, 0.3); a.fin('h2', 3.6); a.pop('l2', 4); a.pop('k3', 4.6); a.fin('t2', 5.2); a.pop('p1', 6.2); a.arr('b1', 6.6, 0.2); a.pop('p2', 6.8); a.arr('b2', 7.2, 0.2); a.pop('p3', 7.4); a.fin('t', 8.2); a.fin('e', 9); }
    },
    {
      name: "Hash and signature", h2: "Hash and signature",
      simple: "A hash is a finger print of a text: change one letter and it looks completely different. A signature is that finger print, sealed with your own stamp that only you have.",
      tech: "A **hash** such as **SHA-256** turns any input into 256 bits. The same input gives the same hash, you cannot go back, and nobody can find two inputs with the same hash in practice. It proves that nothing **changed**. An **HMAC** adds a shared secret, so it also proves who sent it: webhooks use this. A **digital signature** is made with the **private** key and checked with the **public** key. For **passwords**, SHA-256 is too fast. Use a slow hash with a **salt**: **bcrypt** or **argon2**.",
      say: "A hash gives integrity. A signature is made with the private key and verified with the public key, so it also gives authenticity. Passwords need bcrypt or argon2 with a salt, not plain SHA-256.",
      draw: k => `
        ${k.box('a', -450, -300, 300, 80, k.in(-300, -248, 'pay 100', 's36 m'), k.C.card, 12)}${k.arrow('x1', -140, -260, -40, -260)}${k.box('ha', -30, -300, 480, 80, k.in(210, -248, '7c1e 90ab 44f2 ...', 's34 m'), k.C.lgreen, 12)}
        ${k.box('b', -450, -190, 300, 80, k.in(-300, -138, 'pay 900', 's36 m'), k.C.card, 12)}${k.arrow('x2', -140, -150, -40, -150)}${k.box('hb', -30, -190, 480, 80, k.in(210, -138, 'e05b 1d37 c8a9 ...', 's34 m'), k.C.lterra, 12)}
        ${k.t('t', 0, -55, 'one digit changed, a completely new hash', 's32')}
        ${k.sym('d', 'doc', -400, 60, 76, 92, '')}${k.sym('pk', 'key', -240, 60, 90, 54, 'private', 's28')}${k.box('s', -110, 15, 200, 90, k.in(-10, 72, 'signature', 's32'), k.C.lpurple)}${k.sym('pb', 'key', 200, 60, 90, 54, 'public', 's28')}${k.ok('o', 350, 60, 40)}
        ${k.arrow('y1', -352, 60, -298, 60)}${k.arrow('y2', -184, 60, -118, 60)}${k.arrow('y3', 98, 60, 144, 60)}${k.arrow('y4', 256, 60, 302, 60)}
        ${k.t('p1', -240, 215, 'hash: nothing changed', 's30 cg')}${k.t('p2', 230, 215, 'signature: it was really you', 's30 cg')}
        ${k.t('e', 0, 295, 'passwords: bcrypt or argon2, never plain SHA-256', 's34 ct')}`,
      anim: a => { a.pop('a', 0.4); a.arr('x1', 0.8, 0.3); a.pop('ha', 1.1); a.pop('b', 1.9); a.arr('x2', 2.3, 0.3); a.pop('hb', 2.6); a.fin('t', 3.2); a.pop('d', 4.4); a.arr('y1', 4.7, 0.2); a.pop('pk', 4.9); a.arr('y2', 5.3, 0.2); a.pop('s', 5.5); a.arr('y3', 6.1, 0.2); a.pop('pb', 6.3); a.arr('y4', 6.7, 0.2); a.pop('o', 6.9); a.fin('p1', 7.6); a.fin('p2', 8.2); a.fin('e', 9.2); }
    },
    {
      name: "Certificates", h2: "Certificates: who says that you are you?",
      simple: "You do not know this man, but he shows a passport. You do not know the officer who signed it, but you trust the country behind it. So you trust the man.",
      tech: "A **certificate** says: \"this public key belongs to `shop.in`\", and it is signed by a **certificate authority** (CA). Your device has about **150 trusted root** certificates. A root signs an **intermediate**, and that one signs the site: the **chain of trust**. The browser checks the signature, the **name**, the **dates** and if it was withdrawn. The free **Let's Encrypt** first checks that you control the domain. If your server forgets to send the intermediate, some devices show an error, even though it works in your browser.",
      say: "A certificate binds a public key to a domain and is signed by a CA. The browser verifies the chain up to a trusted root, plus the name and the dates.",
      draw: k => `
        ${[['root CA', 'already on your phone', 'lgreen'], ['intermediate CA', 'signed by the root', 'lblue'], ['shop.in', 'signed by the intermediate', 'focus']].map(([n, d, c], i) => k.box('c' + i, -460 + i * 60, -300 + i * 145, 430, 115, k.in(-245 + i * 60, -250 + i * 145, n, 's36') + k.in(-245 + i * 60, -208 + i * 145, d, 's26 cd'), k.C[c])).join('')}
        ${k.arrow('a0', -300, -178, -300, -160, k.C.ink, 6)}${k.arrow('a1', -240, -33, -240, -15, k.C.ink, 6)}
        ${k.box('b', 170, -300, 290, 405, k.in(315, -250, 'browser checks', 's32'), k.C.card)}
        ${['signed?', 'right name?', 'still valid?', 'not withdrawn?'].map((s, i) => k.t('q' + i, 240, -178 + i * 72, s, 's30 st') + k.ok('o' + i, 205, -188 + i * 72, 20)).join('')}
        ${k.sym('l', 'lock', -390, 200, 60, 72, '')}${k.t('t', -330, 210, 'the lock means: private and really shop.in', 's32 st cg')}
        ${k.t('e', 0, 300, 'it does not mean that the shop is honest', 's34 ct')}`,
      anim: a => { a.pop('c0', 0.4); a.arr('a0', 1.1, 0.2); a.pop('c1', 1.3); a.arr('a1', 2, 0.2); a.pop('c2', 2.2); a.pop('b', 3.2); for (let i = 0; i < 4; i++) { a.fin('q' + i, 3.9 + i * 0.9); a.pop('o' + i, 4.2 + i * 0.9); } a.pop('l', 7.8); a.fin('t', 8); a.fin('e', 9.2); }
    },
    {
      name: "Man in the middle", h2: "A stranger in the middle",
      simple: "You give your letter to a friendly man who says \"I am the post office\". He reads it, changes a number, closes it again and sends it on. Both sides notice nothing.",
      tech: "On a public Wi-Fi an attacker can offer a network with the same name, answer **ARP** questions with his own address (**ARP spoofing**), or send wrong **DNS** answers. Now all your packets go through him: **man in the middle**. With **HTTPS** he sees only which site you visit, because he has no valid certificate, and the browser stops with a warning. So never click it away. **HSTS** tells the browser to use only HTTPS for this site, so he cannot push you back to HTTP. **DoH** encrypts the DNS questions too.",
      say: "TLS defeats a man in the middle because he cannot present a valid certificate. HSTS stops the downgrade to HTTP, and that is why certificate errors must never be ignored.",
      draw: k => `
        ${k.sym('u', 'phone', -400, -190, 70, 114, 'Meena', 's28')}${k.sym('x', 'user', 0, -190, 90, 108, '"Free Wi-Fi"', 's28')}${k.sym('s', 'server', 400, -190, 84, 118, 'shop', 's28')}
        ${k.arrow('a1', -345, -190, -70, -190, k.C.terra, 6)}${k.arrow('a2', 70, -190, 335, -190, k.C.terra, 6)}
        ${k.seq('m1', -205, -215, ['pay 100', 'x8#f!2'], 's32 m')}${k.seq('m2', 205, -215, ['pay 900', 'x8#f!2'], 's32 m')}
        ${k.box('h1', -450, -10, 430, 150, k.in(-235, 40, 'http', 's40 m') + k.in(-235, 95, 'he reads and changes it', 's30 ct'), k.C.lterra)}
        ${k.box('h2', 20, -10, 430, 150, k.in(235, 40, 'https', 's40 m') + k.in(235, 95, 'he sees only noise', 's30 cg'), k.C.lgreen)}
        ${k.box('w', -330, 175, 660, 70, k.in(0, 221, 'warning: this certificate is not valid', 's32'), k.C.focus, 14)}
        ${k.t('e', 0, 305, 'this warning is the alarm. never click it away', 's34 ct')}`,
      anim: a => { a.pop('u s', 0.4, 0.2); a.pop('x', 1.2); a.arr('a1', 1.8, 0.4); a.seq('m1', 0, 2.1); a.arr('a2', 2.7, 0.4); a.seq('m2', 0, 3); a.pop('h1', 3.8); a.seq('m1', 1, 5.4); a.seq('m2', 1, 5.7); a.pop('h2', 6.1); a.pop('w', 7.6); a.fin('e', 8.7); }
    },
    {
      name: "DDoS", h2: "DDoS: too many guests at once",
      simple: "Ten thousand people stand in your tea stall and order nothing. Real guests cannot come in. You cannot make the stall bigger so fast, so a guard far outside must sort them out.",
      tech: "A **DDoS** attack uses many hacked machines (a **botnet**). **Volume** attacks fill the line. A **SYN flood** opens half connections and never finishes them. The answer is **SYN cookies**: the server saves nothing until the handshake is complete. **Application** attacks send normal looking requests to slow pages. Defence works in layers: a **CDN** or scrubbing service takes the traffic far away from you, a **WAF** blocks patterns, **rate limits** count per user, and caches make requests cheap. Your origin accepts only traffic from the CDN.",
      say: "I put a CDN with DDoS protection in front, hide the origin, add rate limits and a WAF, and use SYN cookies against SYN floods. Expensive endpoints get stricter limits.",
      draw: k => `
        ${Array.from({ length: 12 }, (_, i) => k.dot('b' + i, -430 + (i % 3) * 55, -270 + ((i / 3) | 0) * 62, k.C.terra, 17)).join('')}${k.sym('g', 'user', -375, 70, 60, 72, 'real guest', 's28')}
        ${['CDN', 'WAF', 'rate limit'].map((s, i) => k.box('l' + i, -200 + i * 150, -290, 118, 440, '', [k.C.lblue, k.C.lpurple, k.C.lamber][i]) + k.t('n' + i, -141 + i * 150, 185, s, 's30')).join('')}
        ${k.sym('s', 'server', 390, -80, 96, 134, 'shop', 's30')}${k.dot('d', -375, 70, k.C.green, 18)}
        ${[0, 1, 2].map(i => k.no('x' + i, -141 + i * 150, [-200, -140, -80][i], 30)).join('')}
        ${k.t('e', 0, 275, 'stop it early and far away from your server', 's36 cg')}`,
      anim: a => { a.pop(Array.from({ length: 12 }, (_, i) => 'b' + i).join(' '), 0.4, 0.05); a.pop('g', 1.2); a.pop('s', 1.5); for (let i = 0; i < 3; i++) { a.pop('l' + i, 2 + i * 0.4); a.fin('n' + i, 2.2 + i * 0.4); } a.mv([0, 1, 2, 3, 4, 5, 6, 7].map(i => 'b' + i).join(' '), 4, 170, 0, 0.8); a.pop('x0', 4.8); a.out([0, 1, 2, 3, 4, 5, 6, 7].map(i => 'b' + i).join(' '), 5); a.mv('b8 b9 b10', 5.5, 330, 0, 0.8); a.pop('x1', 6.3); a.out('b8 b9 b10', 6.5); a.mv('b11', 6.9, 440, 0, 0.8); a.pop('x2', 7.7); a.out('b11', 7.9); a.fly('d', [[-375, 70], [390, -60]], 8.2, 1.2); a.fin('e', 9.6); }
    },
    {
      name: "Firewall and VPN", h2: "Firewall and VPN",
      simple: "A firewall is a guard with a list: who may come in at which door. A VPN is a private tunnel from your home into the office, so you walk as if you sat inside.",
      tech: "A **firewall** allows or blocks by IP, port and protocol. A **stateful** one remembers connections, so the answer to your own request may come back in. AWS **security groups** are stateful, network ACLs are **stateless**. A **WAF** reads HTTP and blocks attacks such as SQL injection. A **VPN** (**WireGuard**, **IPsec**) wraps each packet, encrypts it and sends it to a gateway that opens it inside the company. Many companies now use **zero trust**: being inside the network is not enough, and every request must show who it is.",
      say: "A stateful firewall tracks connections, so replies are allowed automatically. A VPN encapsulates and encrypts packets to a gateway. Zero trust checks identity on every request instead of trusting the network.",
      draw: k => `
        ${k.box('n', 80, -310, 380, 290, '', k.C.lgreen)}${k.t('n1', 270, -265, 'office network', 's30')}${k.sym('d', 'db', 370, -150, 84, 90, '')}${k.sym('s', 'server', 190, -150, 74, 104, '')}
        ${k.box('f', 20, -310, 46, 290, '', k.C.terra, 8)}${k.t('f1', 43, 15, 'firewall', 's28')}
        ${k.sym('b', 'user', -390, -240, 56, 68, '')}${k.arrow('a1', -340, -240, 5, -240, k.C.terra, 6)}${k.no('x', -30, -240, 28)}${k.t('b1', -200, -265, 'port 5432?', 's28 ct')}
        ${k.sym('h', 'laptop', -390, -100, 120, 76, 'home', 's28')}${k.box('t', -310, -130, 440, 60, k.in(-140, -90, 'VPN tunnel', 's30'), k.C.lpurple, 30)}${k.dot('p', -390, -100, k.C.green, 16)}
        ${[['firewall', 'which door is open'], ['WAF', 'what is in the request'], ['VPN', 'a private way in'], ['zero trust', 'prove who you are']].map(([a, b], i) => k.box('r' + i, -455 + (i % 2) * 465, 60 + (i >> 1) * 95, 445, 80, k.in(-355 + (i % 2) * 465, 111 + (i >> 1) * 95, a, 's30') + k.in(-140 + (i % 2) * 465, 110 + (i >> 1) * 95, b, 's25 cd'), k.C.lamber, 14)).join('')}
        ${k.t('e', 0, 310, 'inside the office is not the same as trusted', 's34 cg')}`,
      anim: a => { a.pop('n', 0.4); a.fin('n1', 0.6); a.pop('s d', 0.8, 0.1); a.pop('f', 1.3); a.fin('f1', 1.5); a.pop('b', 2.2); a.arr('a1', 2.5, 0.4); a.fin('b1', 2.6); a.pop('x', 3); a.pop('h', 4); a.pop('t', 4.6); a.fly('p', [[-390, -100], [190, -100]], 5.2, 1); a.pop('r0', 6.6); a.pop('r1', 7.2); a.pop('r2', 7.8); a.pop('r3', 8.4); a.fin('e', 9.4); }
    }
  ],
  qa: [
    ["Why does TLS use two kinds of encryption?", "Asymmetric to agree on a key and prove identity, symmetric for the data, because it is much faster."],
    ["Which key makes a signature?", "The private key. Everybody can check it with the public key."],
    ["What does a certificate prove?", "That this public key belongs to this domain name. It says nothing about honesty."],
    ["How does HTTPS stop a man in the middle?", "He has no valid certificate for the name, so the browser refuses the connection."],
    ["Stateful or stateless firewall?", "A stateful one remembers connections and lets the answers back in. A stateless one needs a rule for both directions."]
  ]
});
