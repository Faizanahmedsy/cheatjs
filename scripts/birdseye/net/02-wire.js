BE.chapter({
  n: 2, title: "On the wire: Ethernet and Wi-Fi", lines: ["Ethernet", "and Wi-Fi"],
  topics: [["frames", "error checks", "collisions"], ["switch", "VLAN", "latency"]],
  example: "Running example: people talking in one room",
  blurb: "Frames, parity and CRC, collisions on cable and Wi-Fi, how a switch learns, VLANs, and bandwidth against latency.", lesson: "network-layers",
  covers: "Ethernet frame, MTU, parity, checksum, CRC, Hamming code, CSMA/CD and CSMA/CA, MAC address table, flooding, spanning tree, VLAN and trunk, bandwidth, latency, propagation and transmission delay",
  intro: "Before the internet there is the cable or the air next to you. This is the data link layer. It is small and simple, and theory rounds like it because the ideas are clear.",
  points: ["What a frame looks like", "How to notice a broken bit", "What happens when two talk at once", "How a switch learns who is where", "Why a fast line can still feel slow"],
  scenes: [
    {
      name: "Frame", h2: "A frame: bits with an envelope",
      simple: "You send a long letter by post. The post office accepts only small envelopes, so you cut the letter into pieces. Each envelope has a sender, a receiver and a seal.",
      tech: "The **data link layer** cuts the stream of bits into **frames**. An Ethernet frame has a **destination MAC**, a **source MAC**, a **type** (for example IPv4), the **data** and a check value at the end, the **FCS** (a CRC). The data can be up to **1500 bytes**: this is the **MTU**. A bigger IP packet must be split (**fragmentation**), or the sender must use smaller ones. TCP agrees on a segment size that fits, the **MSS**, usually 1460 bytes: 1500 minus 20 for IP and 20 for TCP.",
      say: "A frame carries destination and source MAC, a type, up to 1500 bytes of data and a CRC. The MTU of 1500 gives a TCP segment size of 1460 bytes.",
      draw: k => `
        ${[['to MAC', '6', 'lblue', 150], ['from MAC', '6', 'lblue', 165], ['type', '2', 'lpurple', 110], ['data', 'up to 1500', 'lamber', 330], ['CRC', '4', 'lgreen', 115]].map(([n, b, c, w], i, all) => { const x = -450 + all.slice(0, i).reduce((s, q) => s + q[3] + 6, 0); return k.box('f' + i, x, -200, w, 120, k.in(x + w / 2, -145, n, 's32') + k.in(x + w / 2, -102, b, 's26 cd'), k.C[c], 8); }).join('')}
        ${k.t('b', -300, -40, 'sizes in bytes', 's26 cd')}
        ${k.box('ip', -40, 40, 100, 70, k.in(10, 86, 'IP 20', 's28'), k.C.focus, 8)}${k.box('tcp', 66, 40, 110, 70, k.in(121, 86, 'TCP 20', 's28'), k.C.focus, 8)}${k.box('dt', 182, 40, 240, 70, k.in(302, 86, 'your data 1460', 's28'), k.C.card, 8)}
        ${k.path('z', 'M10,-78 L-40,38 M334,-78 L422,38', k.C.depth, 4)}
        ${k.t('t', -290, 85, '1500 - 20 - 20 = 1460', 's32')}
        ${k.t('e', 0, 220, 'too big for one envelope? cut it', 's38 cg')}`,
      anim: a => { for (let i = 0; i < 5; i++) a.pop('f' + i, 0.5 + i * 0.7); a.fin('b', 4); a.bump('f3', 4.8, 1.05); a.draw('z', 5.3, 0.6); a.pop('ip', 5.9); a.pop('tcp', 6.4); a.pop('dt', 6.9); a.fin('t', 7.6); a.fin('e', 8.6); }
    },
    {
      name: "Errors", h2: "Finding a broken bit",
      simple: "You send seven coins and write \"the number of heads is even\". If one coin turns over on the way, the number is odd, and your friend knows that something is wrong.",
      tech: "**Parity** adds one bit so that the number of ones is even. It finds one flipped bit, but not two. A **checksum** adds up the words. IP, TCP and UDP use it. A **CRC** divides the bits like a long division and sends the **remainder**. It finds nearly all burst errors, so Ethernet uses it. These only **detect**. A frame with a wrong CRC is thrown away, and TCP sends the data again. **Hamming code** adds several parity bits, so it can also **correct** one wrong bit. ECC memory does this.",
      say: "Parity finds a single flipped bit, a CRC finds burst errors and is used by Ethernet, and Hamming codes can correct one bit. Ethernet only detects and drops, TCP resends.",
      draw: k => `
        ${k.t('h', 0, -310, 'parity: the number of ones must be even', 's34')}
        ${k.cells('a', ['1', '0', '1', '1', '0', '1', '0'], -340, -280, 80, { h: 80 })}${k.box('p', 235, -280, 80, 80, k.in(275, -228, '0', 's32 m'), k.C.focus, 10)}${k.t('pt', 275, -170, 'parity', 's26 cd')}${k.t('s0', -60, -160, 'four ones: even, good', 's30 cg')}
        ${k.cells('b', ['1', '0', '0', '1', '0', '1', '0', '0'], -340, -110, 80, { h: 80 })}${k.t('s1', -20, 10, 'three ones: odd, a bit is broken', 's30 ct')}
        ${[['parity', 'finds 1 bit', 'lamber'], ['CRC', 'finds bursts', 'lblue'], ['Hamming', 'repairs 1 bit', 'lgreen']].map(([n, d, c], i) => k.box('m' + i, -430 + i * 293, 60, 274, 130, k.in(-293 + i * 293, 112, n, 's36') + k.in(-293 + i * 293, 160, d, 's28 cd'), k.C[c])).join('')}
        ${k.t('e', 0, 275, 'Ethernet only throws away, TCP sends it again', 's34')}`,
      anim: a => { a.fin('h', 0.4); a.pop('a_*', 0.7, 0.07); a.pop('p', 1.8); a.fin('pt', 2); a.fin('s0', 2.4); a.pop('b_*', 3.6, 0.05); a.fill('b_2', 4.4, 'red'); a.shake('b_2', 4.4); a.fin('s1', 5); a.pop('m0', 6.2); a.pop('m1', 6.9); a.pop('m2', 7.6); a.fin('e', 8.7); }
    },
    {
      name: "Collisions", h2: "Two people talk at the same time",
      simple: "In a dark room you listen first. If it is quiet, you talk. If two start together, both stop and wait for a random time. On Wi-Fi you cannot hear the clash, so you ask first.",
      tech: "On old Ethernet with **hubs**, all computers shared one cable. **CSMA/CD**: listen, send, and if you detect a **collision**, stop and wait a random time that gets longer: **exponential backoff**. Today each cable goes to a **switch** and is **full duplex**, so there are no collisions. A Wi-Fi radio cannot hear others while it sends, so it uses **CSMA/CA** (avoidance): wait a random time **before** sending, and the receiver confirms each frame with an **ACK**. With **RTS/CTS** a station can also reserve the air.",
      say: "CSMA/CD detects collisions and backs off, but switched full-duplex Ethernet has none. Wi-Fi cannot detect them, so CSMA/CA waits first and needs an ACK for every frame.",
      draw: k => `
        ${k.t('h1', -235, -305, 'cable with a hub', 's34')}${k.t('h2', 235, -305, 'Wi-Fi', 's34')}
        ${k.line('w', -430, -150, -40, -150, k.C.ink, 7)}${[0, 1].map(i => k.node('n' + i, -400 + i * 330, -220, 'AB'[i], 38, k.C.lblue, 32)).join('')}${k.dot('d0', -400, -150, k.C.blue, 18)}${k.dot('d1', -70, -150, k.C.green, 18)}
        <g id="s${k.i}_x" class="pp" opacity="0"><polygon points="-235,-205 -218,-170 -180,-178 -200,-146 -172,-120 -212,-122 -230,-88 -246,-122 -288,-116 -262,-146 -288,-176 -250,-170" fill="${k.C.terra}" stroke="${k.C.ink}" stroke-width="4" stroke-linejoin="round"/></g>
        ${k.seq('m', -235, -45, ['listen', 'both send: crash', 'wait a random time'], 's32')}
        ${k.node('r', 235, -190, 'router', 62, k.C.focus, 28)}${k.node('c', 70, -110, 'C', 38, k.C.lblue, 32)}${k.node('d', 400, -110, 'D', 38, k.C.lblue, 32)}${k.line('wall', 235, -120, 235, -60, k.C.depth, 10)}
        ${k.t('hid', 235, -20, 'C and D cannot hear each other', 's28 ct')}
        ${['1. wait first', '2. send', '3. get an ACK'].map((s, i) => k.pill('p' + i, 235, 45 + i * 65, s, k.C.lgreen, 30)).join('')}
        ${k.pill('q', -235, 45, 'CSMA/CD: detect', k.C.lblue, 30)}${k.pill('q2', -235, 110, 'a switch: no crash at all', k.C.lgreen, 28)}
        ${k.t('e', 0, 290, 'cable: notice the crash. air: avoid the crash', 's34 cg')}`,
      anim: a => { a.fin('h1', 0.4); a.draw('w', 0.5, 0.4); a.pop('n0 n1', 0.8, 0.1); a.seq('m', 0, 1.2); a.seq('m', 1, 2.2); a.fly('d0', [[-400, -150], [-245, -150]], 2.2, 0.7); a.fly('d1', [[-70, -150], [-220, -150]], 2.2, 0.7); a.pop('x', 2.9); a.shake('x', 3); a.out('x', 3.9); a.seq('m', 2, 4); a.pop('q', 4.6); a.pop('q2', 5.3); a.fin('h2', 6.2); a.pop('r c d', 6.4, 0.1); a.draw('wall', 6.9, 0.3); a.fin('hid', 7.1); a.pop('p0', 7.8); a.pop('p1', 8.4); a.pop('p2', 9); a.fin('e', 9.8); }
    },
    {
      name: "Switch", h2: "How a switch learns",
      simple: "A new receptionist does not know who sits where. When a letter comes from room 3, she notes: \"Asha is in room 3\". If she does not know the receiver, she asks in every room.",
      tech: "A **switch** keeps a **MAC address table**: which address is behind which **port**. It learns from the **source** address of each frame. If the destination is in the table, the frame goes to that one port only. If not, the switch **floods** it to all ports except the one it came from. Old entries are removed after a few minutes (300 seconds is a common default). If switches are connected in a **circle**, flooded frames run for ever: a **broadcast storm**. The **Spanning Tree Protocol** switches off some links to break the loop.",
      say: "A switch learns source MACs per port and forwards to one port. Unknown destinations are flooded. Spanning tree disables redundant links so there is no loop.",
      draw: k => `
        ${k.box('s', -200, -190, 260, 110, k.in(-70, -122, 'switch', 's38'), k.C.focus)}
        ${[['A', -420, -260], ['B', -420, -20], ['C', 230, -260], ['D', 230, -20]].map(([n, x, y], i) => k.node('n' + i, x, y, n, 44, k.C.lblue, 36) + k.line('l' + i, x < 0 ? x + 46 : x - 46, y + (y < -100 ? 12 : -12), x < 0 ? -202 : 62, y < -100 ? -160 : -110, k.C.ink, 5)).join('')}
        ${k.t('pn', -70, -215, 'ports 1 to 4', 's26 cd')}
        ${k.box('t', 300, -200, 170, 180, k.in(385, -162, 'table', 's30'), k.C.card)}${k.t('t1', 385, -115, 'A = 1', 's30 m')}${k.t('t2', 385, -70, 'D = 4', 's30 m')}
        ${[0, 1, 2, 3].map(i => k.dot('d' + i, -420, -260, k.C.amber, 16)).join('')}${k.dot('b', 230, -20, k.C.green, 16)}${k.dot('g', -420, -260, k.C.amber, 16)}
        ${k.seq('m', -70, 60, ['A writes to D. where is D?', 'not in the table: ask everybody', 'D answers, now it is known', 'next time: only port 4'], 's34')}
        ${k.pill('p', 0, 160, 'switches in a circle: frames run for ever', k.C.lterra, 30)}${k.t('e', 0, 265, 'spanning tree switches off one link', 's34 cg')}`,
      anim: a => { a.pop('s', 0.4); a.pop('n0 n1 n2 n3', 0.8, 0.1); a.draw('l0 l1 l2 l3', 1.3, 0.3); a.fin('pn', 1.6); a.pop('t', 1.8); a.seq('m', 0, 2.3); a.fly('d0', [[-420, -260], [-70, -135]], 2.6, 0.6); a.fin('t1', 3.2); a.seq('m', 1, 3.8); a.fly('d1', [[-70, -135], [-420, -20]], 4.1, 0.6); a.fly('d2', [[-70, -135], [230, -260]], 4.1, 0.6); a.fly('d3', [[-70, -135], [230, -20]], 4.1, 0.6); a.seq('m', 2, 5.4); a.fly('b', [[230, -20], [-70, -135], [-420, -260]], 5.6, 0.5); a.fin('t2', 6.2); a.seq('m', 3, 7); a.fly('g', [[-420, -260], [-70, -135], [230, -20]], 7.2, 0.5); a.pop('p', 8.6); a.fin('e', 9.4); }
    },
    {
      name: "VLAN", h2: "VLAN: one switch, separate networks",
      simple: "One big office room, but the finance team and the guests must not hear each other. You give them coloured badges. People with different colours cannot talk, although they share the room.",
      tech: "A **VLAN** divides one switch into several separate networks. Each port gets a **VLAN number**. A broadcast stays inside its VLAN, so there is less noise and more safety. Between two switches one cable can carry many VLANs: a **trunk**. Each frame then gets a small **tag** (802.1Q) with the VLAN number. To go from one VLAN to another, traffic must pass a **router** or a layer 3 switch, and there a **firewall** rule can decide.",
      say: "A VLAN splits a switch into separate broadcast domains. A trunk link carries many VLANs with 802.1Q tags, and traffic between VLANs needs a router.",
      draw: k => `
        ${[0, 1].map(j => k.box('s' + j, -430 + j * 510, -210, 350, 100, k.in(-255 + j * 510, -148, 'switch ' + (j + 1), 's32'), k.C.card)).join('')}
        ${[0, 1, 2, 3].map(i => k.pill('u' + i, [-355, -165, 155, 345][i], -290, ['finance', 'guest', 'finance', 'guest'][i], i % 2 ? k.C.lgreen : k.C.lpurple, 30) + k.line('l' + i, [-355, -165, 155, 345][i], -262, [-355, -165, 155, 345][i], -212, i % 2 ? k.C.green : k.C.purple, 8)).join('')}
        ${k.line('t', -78, -160, 78, -160, k.C.ink, 12)}${k.t('tt', 0, -185, 'trunk', 's28')}
        ${k.dot('a', -355, -262, k.C.purple, 16)}${k.dot('b', -165, -262, k.C.green, 16)}
        ${k.pill('x1', -220, -45, 'VLAN 10: finance', k.C.lpurple, 32)}${k.pill('x2', 220, -45, 'VLAN 20: guest', k.C.lgreen, 32)}
        ${k.arrow('no', -60, -45, 60, -45, k.C.terra, 6)}${k.no('n', 0, -45, 28)}
        ${k.box('r', -160, 30, 320, 90, k.in(0, 86, 'router + firewall', 's34'), k.C.focus)}${k.path('p', 'M-250,-15 C-250,75 -220,75 -168,75 M162,75 C220,75 250,75 250,-12', k.C.ink, 6)}
        ${k.t('e', 0, 205, 'the only way between them is the router', 's36 cg')}`,
      anim: a => { a.pop('s0 s1', 0.4, 0.15); a.pop('u0 u1 u2 u3', 1, 0.12); a.draw('l0 l1 l2 l3', 1.7, 0.3); a.draw('t', 2.2, 0.4); a.fin('tt', 2.4); a.fly('a', [[-355, -262], [-355, -160], [155, -160], [155, -262]], 3, 0.45); a.fly('b', [[-165, -262], [-165, -160], [345, -160], [345, -262]], 4.4, 0.45); a.pop('x1', 5.8); a.pop('x2', 6.2); a.arr('no', 6.8, 0.3); a.pop('n', 7.1); a.pop('r', 7.9); a.draw('p', 8.3, 0.7); a.fin('e', 9.2); }
    },
    {
      name: "Latency", h2: "Bandwidth and latency are not the same",
      simple: "A truck full of hard disks carries more data than your internet line. But the first byte arrives after two days. A wide road does not make the way shorter.",
      tech: "**Bandwidth** is how many bits per second fit in. **Latency** is how long one bit needs. The delay has four parts. **Transmission**: size divided by bandwidth. **Propagation**: distance divided by speed, in glass about **200,000 km per second**, so 1 ms for each 200 km. **Processing** in each router, and **queuing** when a line is full. From India to the US and back takes about **200 ms**, and no amount of money changes that. So for small requests, reduce **round trips** and bring data **closer** with a CDN.",
      say: "Bandwidth is the width of the pipe, latency is its length. Light in fibre needs about 1 ms per 200 km, so for small requests I reduce round trips and use a CDN.",
      draw: k => `
        ${k.t('h1', -450, -290, 'bandwidth: how wide', 's34 st')}${k.box('b1', -450, -265, 700, 100, '', k.C.lblue, 50)}${[0, 1, 2, 3, 4, 5].map(i => k.dot('d' + i, -420, -240 + (i % 3) * 25, k.C.blue, 11)).join('')}
        ${k.t('h2', -450, -110, 'latency: how long', 's34 st')}${k.box('b2', -450, -85, 900, 44, '', k.C.lamber, 22)}${k.dot('s', -430, -63, k.C.terra, 14)}
        ${k.sym('u', 'user', -400, 55, 66, 80, '')}${k.sym('v', 'server', 400, 50, 64, 90, '')}${k.line('ln', -350, 60, 350, 60, k.C.ink, 5, true)}${k.dot('q', -350, 60, k.C.green, 16)}${k.t('km', 0, 45, 'Mumbai to New York: 12,500 km', 's30')}
        ${k.t('ms', 0, 115, 'there and back: about 200 ms', 's32 ct')}
        ${k.pill('p1', -230, 195, 'fewer round trips', k.C.lgreen, 32)}${k.pill('p2', 230, 195, 'data closer: CDN', k.C.lgreen, 32)}
        ${k.t('e', 0, 300, 'you can buy bandwidth, you cannot buy a shorter distance', 's32')}`,
      anim: a => { a.fin('h1', 0.4); a.pop('b1', 0.6); for (let i = 0; i < 6; i++) a.fly('d' + i, [[-420, -240 + (i % 3) * 25], [220, -240 + (i % 3) * 25]], 1.1 + (i > 2 ? 0.5 : 0), 1.1); a.fin('h2', 2.9); a.pop('b2', 3.1); a.fly('s', [[-430, -63], [430, -63]], 3.6, 1.6); a.pop('u v', 5.2, 0.1); a.show('ln', 5.4); a.fin('km', 5.6); a.fly('q', [[-350, 60], [350, 60], [-350, 60]], 6, 0.9); a.fin('ms', 7.8); a.pop('p1', 8.6); a.pop('p2', 9.2); a.fin('e', 10); }
    }
  ],
  qa: [
    ["What is the MTU of Ethernet?", "1500 bytes of data in one frame. A TCP segment then carries up to 1460 bytes."],
    ["Can parity find two flipped bits?", "No. Two flips keep the number of ones even or odd as before."],
    ["Why does Wi-Fi use CSMA/CA and not CSMA/CD?", "A radio cannot hear a collision while it is sending, so it must avoid it."],
    ["What does a switch do with an unknown address?", "It floods the frame to all other ports and learns from the answer."],
    ["Why is a faster line not always faster?", "For small requests the time is mostly latency, and that depends on distance and round trips."]
  ]
});
