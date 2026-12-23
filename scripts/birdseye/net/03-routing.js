BE.chapter({
  n: 3, title: "Routing: finding the way", lines: ["Routing:", "finding the way"],
  topics: [["routing table", "TTL", "traceroute"], ["OSPF and RIP", "BGP", "IPv6"]],
  example: "Running example: a parcel from Ahmedabad to a shop far away",
  blurb: "Longest prefix match, hop by hop delivery, ping and traceroute, OSPF and RIP, BGP between companies, and IPv6.", lesson: "network-layers",
  covers: "routing table, default gateway, longest prefix match, hops, TTL, ICMP, ping, traceroute, distance vector and link state routing, RIP, OSPF, BGP, autonomous systems, IPv6, unicast, broadcast, multicast and anycast",
  intro: "Nobody on the internet knows the complete way to your server. Each router knows only the next step. It sounds like it could never work, and it works billions of times per second.",
  points: ["How a router picks a line", "What changes at every hop", "How traceroute tricks the routers", "Two ways to learn the map", "How big networks talk to each other"],
  scenes: [
    {
      name: "Routing table", h2: "The most exact line wins",
      simple: "A post office has a list: \"Gujarat: truck 1\", \"Ahmedabad: truck 2\", \"everything else: truck 3\". A letter to Ahmedabad fits two lines. The more exact line wins, so it takes truck 2.",
      tech: "A **routing table** maps address blocks to the **next hop**. For each packet the router looks for all lines that match the destination and takes the one with the **longest prefix**: `/24` beats `/16`, and `/16` beats `/8`. If nothing else fits, the **default route** `0.0.0.0/0` is used. Your laptop does the same. If the address is in its own subnet, it sends directly, after an **ARP** request. If not, it sends to the **default gateway**, which is your router.",
      say: "A router uses longest prefix match, so the most specific route wins. The default route 0.0.0.0/0 catches the rest, and on a laptop it points to the gateway.",
      draw: k => `
        ${k.pill('p', 0, -290, 'to 10.1.5.9', k.C.focus, 38, true)}
        ${[['10.0.0.0/8', 'router A'], ['10.1.0.0/16', 'router B'], ['10.1.5.0/24', 'router C'], ['0.0.0.0/0', 'internet']].map(([n, r], i) => k.box('r' + i, -400, -215 + i * 92, 460, 78, k.in(-170, -165 + i * 92, n, 's34 m'), k.C.card, 12) + k.arrow('a' + i, 70, -176 + i * 92, 160, -176 + i * 92, k.C.ink, 6) + k.pill('h' + i, 290, -176 + i * 92, r, k.C.lblue, 32)).join('')}
        ${[0, 1, 2, 3].map(i => k.ok('o' + i, -440, -176 + i * 92, 24)).join('')}
        ${k.t('t', 0, 200, 'four lines fit, /24 is the most exact', 's36')}${k.t('e', 0, 280, 'longest prefix wins', 's42 cg')}`,
      anim: a => { a.pop('p', 0.4); a.pop('r0 r1 r2 r3', 0.9, 0.15); a.arr('a0 a1 a2 a3', 1.8, 0.3); a.pop('h0 h1 h2 h3', 2.2, 0.15); for (let i = 0; i < 4; i++) a.pop('o' + i, 3.6 + i * 0.5); a.fin('t', 6); a.dim('r0 a0 h0 o0 r1 a1 h1 o1 r3 a3 h3 o3', 6.8, 0.3); a.fill('r2', 6.9, 'lgreen'); a.bump('h2', 7.2, 1.15); a.fin('e', 8); }
    },
    {
      name: "Hop by hop", h2: "At every hop: new envelope, same letter",
      simple: "The letter inside has your friend's address and never changes. But each truck puts it into a new bag with \"from this office, to the next office\". The bag changes, the letter does not.",
      tech: "The **IP addresses** stay the same from start to end (except with NAT). The **MAC addresses** change at **every hop**, because each frame is only for the next device. Each router removes the frame, looks at the IP address, reduces the **TTL** by one, and puts the packet into a new frame. When the TTL reaches **0**, the router throws the packet away and tells the sender. This stops packets that run in a circle. Typical start values are **64** and **128**.",
      say: "IP addresses stay end to end, MAC addresses change on each hop. Every router decrements the TTL, and at zero it drops the packet, so loops cannot last for ever.",
      draw: k => `
        ${k.sym('u', 'laptop', -420, -200, 120, 76, '')}${[0, 1].map(i => k.node('r' + i, -140 + i * 280, -200, 'R' + (i + 1), 50, k.C.focus, 34)).join('')}${k.sym('s', 'server', 420, -200, 74, 104, '')}
        ${k.line('l0', -355, -200, -192, -200, k.C.ink, 5)}${k.line('l1', -88, -200, 88, -200, k.C.ink, 5)}${k.line('l2', 192, -200, 378, -200, k.C.ink, 5)}
        ${k.dot('d', -420, -200, k.C.green, 18)}
        ${k.box('o', -330, -100, 660, 180, k.in(-225, -58, 'envelope', 's28 cd'), k.C.lamber)}${k.box('n', -150, -40, 460, 100, k.in(80, 4, 'letter: to 203.0.113.5', 's30 m') + '', k.C.card, 12)}
        ${k.seq('m', 100, -58, ['from laptop, to R1', 'from R1, to R2', 'from R2, to server'], 's30')}${k.seq('t', 80, 44, ['TTL 64', 'TTL 63', 'TTL 62'], 's30 ct m')}
        ${k.t('t1', 0, 150, 'MAC: new at every hop', 's34 ca')}${k.t('t2', 0, 200, 'IP: the same until the end', 's34 cg')}
        ${k.t('e', 0, 290, 'TTL 0? thrown away, so nothing runs in a circle for ever', 's32')}`,
      anim: a => { a.pop('u r0 r1 s', 0.4, 0.1); a.draw('l0 l1 l2', 0.9, 0.4); a.pop('o', 1.6); a.pop('n', 1.9); a.seq('m', 0, 2.3); a.seq('t', 0, 2.3); a.fly('d', [[-420, -200], [-140, -200]], 2.7, 0.9, true); a.seq('m', 1, 3.8); a.seq('t', 1, 3.8); a.flash('o', 3.8, 'terra', 1); a.fly('d', [[-140, -200], [140, -200]], 4.4, 0.9, true); a.seq('m', 2, 5.5); a.seq('t', 2, 5.5); a.flash('o', 5.5, 'terra', 1); a.fly('d', [[140, -200], [420, -200]], 6.1, 0.9, true); a.fin('t1', 7.3); a.fin('t2', 8); a.fin('e', 9); }
    },
    {
      name: "Traceroute", h2: "Ping and traceroute",
      simple: "Ping calls \"are you there?\" and measures the time to the answer. Traceroute sends letters that may travel only 1 step, then 2, then 3. Each office that throws one away writes back.",
      tech: "**Ping** uses **ICMP** echo messages: it shows if a host answers, the **round trip time** and lost packets. **Traceroute** uses a trick with the TTL. It sends packets with TTL **1**, **2**, **3** and so on. The router where the TTL reaches zero answers \"time exceeded\", and so shows its address. Stars (`* * *`) mean no answer, often because of a **firewall**, and are not always a problem. No ping does not prove that a server is down: many block ICMP. Then test the port, for example with `curl`.",
      say: "Ping sends ICMP echo to measure reachability and round trip time. Traceroute raises the TTL step by step, so each router on the path reveals itself.",
      draw: k => `
        ${k.sym('u', 'laptop', -420, -215, 120, 76, '')}${[0, 1, 2].map(i => k.node('r' + i, -190 + i * 190, -215, 'R' + (i + 1), 46, k.C.focus, 32)).join('')}${k.sym('s', 'server', 420, -215, 74, 104, '')}${k.line('l', -355, -170, 380, -170, k.C.depth, 4)}
        ${[0, 1, 2, 3].map(i => k.dot('d' + i, -420, -215, k.C.green, 16)).join('')}
        ${k.code('c', -440, -90, ['$ traceroute ustadbillu.in', '1  192.168.1.1      2 ms', '2  10.20.0.1       11 ms', '3  * * *', '4  76.76.21.21     38 ms'], 560, 26)}
        ${['TTL 1', 'TTL 2', 'TTL 3', 'TTL 4'].map((s, i) => k.pill('t' + i, 270, -40 + i * 58, s, i === 2 ? k.C.lterra : k.C.lgreen, 28)).join('')}
        ${k.t('q', 0, 215, 'stars: this router does not answer, often fine', 's30 cd')}
        ${k.t('e', 0, 295, 'no ping does not mean the server is down', 's34 ct')}`,
      anim: a => { a.pop('u r0 r1 r2 s', 0.4, 0.1); a.draw('l', 0.9, 0.5); a.pop('c', 1.4); a.hl('c', 1, 2.2, 26); a.pop('t0', 2.3); a.fly('d0', [[-420, -215], [-190, -215], [-420, -215]], 2.4, 0.5); a.hl('c', 2, 3.7, 26); a.pop('t1', 3.8); a.fly('d1', [[-420, -215], [0, -215], [-420, -215]], 3.9, 0.6); a.hl('c', 3, 5.4, 26); a.pop('t2', 5.5); a.fly('d2', [[-420, -215], [190, -215]], 5.6, 0.8); a.shake('r2', 6.4); a.hl('c', 4, 7, 26); a.pop('t3', 7.1); a.fly('d3', [[-420, -215], [420, -215], [-420, -215]], 7.2, 0.8); a.fin('q', 8.9); a.fin('e', 9.7); }
    },
    {
      name: "OSPF and RIP", h2: "How routers learn the map",
      simple: "RIP: you ask your neighbour \"how far is the station from you?\" and add one. OSPF: everybody tells everybody about their own roads, so each one draws the full map and finds the best way.",
      tech: "**Distance vector** (**RIP**): each router knows only distances and tells its neighbours. This is **Bellman-Ford**. It is simple, but bad news travels slowly: **count to infinity**. RIP allows at most **15** hops. **Link state** (**OSPF**): each router sends the state of its own links to all others, and each one runs **Dijkstra** on the complete map. It reacts quickly and uses a **cost**, for example from the bandwidth. OSPF is used **inside** one company, and big networks are split into **areas**.",
      say: "RIP is distance vector: neighbours share distances, Bellman-Ford, 15 hops at most. OSPF is link state: everybody has the full map and runs Dijkstra, so it converges faster.",
      draw: k => {
        const P = { A: [-380, -140], B: [-180, -270], C: [-180, -10], D: [40, -140] }, E = [['A', 'B', 1], ['A', 'C', 5], ['B', 'D', 1], ['C', 'D', 1], ['B', 'C', 1]];
        return E.map(([a, b]) => k.line(a + b, P[a][0], P[a][1], P[b][0], P[b][1], k.C.ink, 5)).join('') + k.path('best', 'M-380,-140 L-180,-270 L40,-140', k.C.green, 14) + E.map(([a, b, w]) => k.pill('w' + a + b, (P[a][0] + P[b][0]) / 2, (P[a][1] + P[b][1]) / 2, w, k.C.card, 24)).join('') + Object.keys(P).map(n => k.node('n' + n, P[n][0], P[n][1], n, 42, k.C.lblue, 34)).join('') +
          k.box('m', 160, -300, 300, 330, k.in(310, -250, 'RIP asks', 's32') + k.in(310, -200, '"how far are you?"', 's26 cd') + k.in(310, -140, 'B: D is 1 away', 's28') + k.in(310, -95, 'so for me: 2', 's28 cg') + k.in(310, -30, 'knows no map', 's28 ct'), k.C.lamber) +
          k.box('o', 160, -300, 300, 330, k.in(310, -250, 'OSPF knows', 's32') + k.in(310, -200, 'all roads and costs', 's26 cd') + k.in(310, -140, 'A, C, D = 6', 's28 ct') + k.in(310, -95, 'A, B, D = 2', 's28 cg') + k.in(310, -30, 'Dijkstra', 's30'), k.C.lgreen) +
          k.pill('p1', -230, 130, 'RIP: Bellman-Ford, 15 hops', k.C.lamber, 28) + k.pill('p2', 230, 130, 'OSPF: Dijkstra, full map', k.C.lgreen, 28) + k.t('e', 0, 245, 'a link breaks: OSPF finds a new way in seconds', 's34 cg');
      },
      anim: a => { a.draw('AB AC BD CD BC', 0.4, 0.5); a.pop('nA nB nC nD', 0.7, 0.1); a.pop('wAB wAC wBD wCD wBC', 1.3, 0.1); a.pop('m', 2.3); a.pop('p1', 3.6); a.out('m', 5.4); a.pop('o', 5.6); a.draw('best', 6.8, 0.8); a.pop('p2', 7.7); a.fin('e', 8.8); }
    },
    {
      name: "BGP", h2: "BGP: how companies connect",
      simple: "Inside a city you choose the shortest road. Between countries you also look at visas, prices and friendships. The way is decided by agreements, not only by distance.",
      tech: "The internet is made of more than **75,000** networks called **autonomous systems** (AS): providers, clouds and companies. They tell each other with **BGP**: \"I can reach these addresses, and the path is AS 1, 2, 3\". A router prefers routes by **policy** first (who pays whom), then by the **shorter AS path**. BGP trusts what others say. If somebody announces the wrong addresses, traffic goes to the wrong place: a **BGP hijack** or leak. In **2021** Facebook removed its own routes by mistake, and all its apps were gone for about six hours.",
      say: "BGP connects autonomous systems. It is a path vector protocol where policy comes before path length. Since it is based on trust, a wrong announcement can redirect or remove traffic.",
      draw: k => {
        const P = { you: [-390, -120], air: [-180, -230], tata: [-180, 0], ix: [60, -230], net: [60, 0], shop: [320, -120] }, L = { you: 'you', air: 'AS 10', tata: 'AS 20', ix: 'AS 30', net: 'AS 40', shop: 'shop' };
        const E = [['you', 'air'], ['you', 'tata'], ['air', 'ix'], ['tata', 'net'], ['ix', 'shop'], ['net', 'shop'], ['air', 'net']];
        return E.map(([a, b]) => k.line(a + '-' + b, P[a][0], P[a][1], P[b][0], P[b][1], k.C.ink, 5)).join('') + Object.keys(P).map(n => k.node('n' + n, P[n][0], P[n][1], L[n], 58, n === 'shop' ? k.C.focus : n === 'you' ? k.C.lgreen : k.C.lblue, 28)).join('') + k.dot('d', -390, -120, k.C.green, 18) +
          k.t('a', 330, -215, '"I am 10.8.0.0/16"', 's28') + k.no('x', 320, -120, 40) +
          k.t('t1', 0, 105, 'path: 10, 30, shop', 's34 cg') + k.pill('p1', -220, 180, '1. agreements', k.C.lamber, 32) + k.pill('p2', 220, 180, '2. shorter path', k.C.lamber, 32) + k.t('e', 0, 285, '2021: Facebook took back its own routes and was gone', 's32 ct');
      },
      anim: a => { a.pop('nyou nair ntata nix nnet nshop', 0.4, 0.1); a.draw('you-air you-tata air-ix tata-net ix-shop net-shop air-net', 1, 0.4); a.fin('a', 1.9); a.flash('nshop', 2.1, 'terra', 1); a.flash('nix nnet', 2.7, 'terra', 1); a.flash('nair ntata', 3.3, 'terra', 1); a.fly('d', [[-390, -120], [-180, -230], [60, -230], [320, -120]], 4.4, 0.6); a.fin('t1', 5.4); a.pop('p1', 6.4); a.pop('p2', 7.1); a.pop('x', 8.4); a.dim('nshop ix-shop net-shop a', 8.6, 0.3); a.fin('e', 9); }
    },
    {
      name: "IPv6", h2: "IPv6, and four ways to send",
      simple: "The city has no house numbers left, so many families share one door. IPv6 prints so many new numbers that every grain of sand could have one.",
      tech: "**IPv4** has 32 bits: about **4.3 billion** addresses, which are used up. That is why we need NAT. **IPv6** has **128 bits**, written as `2001:db8::1`, where `::` stands for a run of zeros. Most systems use both: **dual stack**. **Unicast** goes to one receiver, **broadcast** to all in the network (IPv6 has none), **multicast** to a group that joined, and **anycast** to the **nearest** of many servers with the same address. DNS servers such as `1.1.1.1` and CDNs use anycast.",
      say: "IPv6 has 128-bit addresses, so NAT is not needed. Anycast means many servers share one address and routing takes you to the nearest, which is how 1.1.1.1 and CDNs work.",
      draw: k => `
        ${k.pill('a', -230, -290, '203.0.113.34', k.C.lamber, 34, true)}${k.t('a1', -230, -230, 'IPv4: 32 bits, 4.3 billion', 's28 ct')}${k.pill('b', 230, -290, '2001:db8::1', k.C.lgreen, 34, true)}${k.t('b1', 230, -230, 'IPv6: 128 bits, enough', 's28 cg')}
        ${['unicast', 'broadcast', 'multicast', 'anycast'].map((n, i) => { const x = -345 + i * 230, R = [[-60, 40], [0, 40], [60, 40], [-30, 100], [30, 100]], hit = [[1], [0, 1, 2, 3, 4], [0, 4], [3]][i]; return k.box('c' + i, x - 108, -180, 216, 330, k.in(x, -135, n, 's32'), k.C.card) + k.dot('s' + i, x, -85, k.C.terra, 16) + R.map(([dx, dy], j) => k.dot('r' + i + j, x + dx, dy - 20, hit.includes(j) ? k.C.green : k.C.depth, 14) + (hit.includes(j) ? k.line('l' + i + j, x, -68, x + dx, dy - 36, k.C.green, 5) : '')).join(''); }).join('')}
        ${['one', 'everybody', 'a group', 'the nearest'].map((s, i) => k.t('t' + i, -345 + i * 230, 132, s, 's28')).join('')}
        ${k.t('e', 0, 250, '1.1.1.1 is one address on hundreds of servers', 's34 cg')}`,
      anim: a => { a.pop('a', 0.4); a.fin('a1', 0.8); a.pop('b', 1.6); a.fin('b1', 2); [0, 1, 2, 3].forEach(i => { const t = 3 + i * 1.3; a.pop('c' + i, t); a.fin('s' + i + ' r' + i + '0 r' + i + '1 r' + i + '2 r' + i + '3 r' + i + '4', t + 0.3); a.draw([['l01'], ['l10', 'l11', 'l12', 'l13', 'l14'], ['l20', 'l24'], ['l33']][i].join(' '), t + 0.6, 0.4); a.fin('t' + i, t + 0.8); }); a.fin('e', 8.8); }
    }
  ],
  qa: [
    ["Two routes match: /16 and /24. Which one is used?", "The /24, because it is more exact. This is longest prefix match."],
    ["Which address changes at every hop?", "The MAC address. The IP address stays the same, except with NAT."],
    ["What does the TTL protect from?", "From packets that run in a circle for ever. At zero the packet is thrown away."],
    ["OSPF or BGP?", "OSPF inside one organisation, to find the cheapest path. BGP between organisations, where agreements matter."],
    ["How can one IP address be on many servers?", "With anycast. Routing sends each user to the nearest one."]
  ]
});
