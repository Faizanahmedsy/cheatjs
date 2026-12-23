BE.chapter({
  n: 1, title: "Layers and addresses", lines: ["Layers and", "addresses"],
  topics: [["layers", "IP and MAC", "subnets"], ["switch, router", "NAT, DHCP", "DNS"]],
  example: "Running example: sending a parcel",
  blurb: "Layers, IP and MAC, subnets, switches and routers, NAT, DHCP and DNS.", lesson: "network-layers",
  covers: "OSI and TCP/IP, encapsulation, IP and MAC, ARP, subnets, switch and router, NAT, DHCP, DNS",
  intro: "The internet works like the post: envelopes inside envelopes, addresses, and offices that pass parcels on. Each layer has one job and does not care about the others.",
  points: ["OSI and TCP/IP layers", "Why there are two addresses", "Reading a subnet such as /26", "Switch against router", "How your home shares one address"],
  scenes: [
    {
      name: "Layers", h2: "Layers: envelopes inside envelopes",
      simple: "You put a letter in an envelope and write a name. The post puts it in a bag with a city. The truck adds a road number. At the end, each one opens only its own envelope.",
      tech: "The **OSI** model has 7 layers: Physical, Data Link, Network, Transport, Session, Presentation, Application. The real internet uses **TCP/IP** with 4: Link, Internet, Transport, Application. Going down, each layer adds a **header**: this is **encapsulation**. Names: **segment** (TCP), **packet** (IP), **frame** (link). Addresses: **port** at transport, **IP** at network, **MAC** at data link. Switches work at layer 2, routers at layer 3.",
      say: "Each layer adds its own header and serves the layer above. TCP gives segments with ports, IP gives packets with IP addresses, and the link layer gives frames with MAC addresses.",
      draw: k => `
        ${[['application', 'your message', k.C.lgreen], ['transport', 'adds ports', k.C.lblue], ['network', 'adds IP addresses', k.C.lamber], ['link', 'adds MAC addresses', k.C.lpurple]].map(([n, d, c], i) => k.box('l' + i, -430, -310 + i * 96, 330, 84, k.in(-265, -272 + i * 96, n, 's32') + k.in(-265, -242 + i * 96, d, 's24 cd'), c, 12)).join('')}
        ${k.box('w3', -60, -22, 490, 84, k.in(-15, 32, 'MAC', 's26'), k.C.lpurple, 10)}${k.box('w2', 35, -118, 395, 84, k.in(75, -64, 'IP', 's30'), k.C.lamber, 10)}${k.box('w1', 120, -214, 310, 84, k.in(165, -160, 'TCP', 's28'), k.C.lblue, 10)}${k.box('w0', 215, -310, 215, 84, k.in(322, -256, 'hello', 's34'), k.C.lgreen, 10)}
        ${k.t('n1', 322, -160, 'segment', 's28 cd')}${k.t('n2', 280, -64, 'packet', 's28 cd')}${k.t('n3', 240, 32, 'frame', 's28 cd')}
        ${k.box('o', -430, 110, 860, 95, k.in(0, 170, 'OSI has 7 layers, the real internet uses 4', 's34'), k.C.card)}
        ${k.t('e', 0, 280, 'each layer adds one envelope', 's38 cg')}`,
      anim: a => { for (let i = 0; i < 4; i++) { a.pop('l' + i, 0.5 + i * 1.3); a.pop('w' + i, 1 + i * 1.3); if (i) a.fin('n' + i, 1.3 + i * 1.3); } a.pop('o', 6.6); a.fin('e', 7.8); }
    },
    {
      name: "Two addresses", h2: "IP and MAC: why two addresses?",
      simple: "The IP address is the address on the parcel: it stays the same from start to end. The MAC address is the name of the next driver: it changes at each stop.",
      tech: "An **IP address** is logical and shows **where** a device is. IPv4 has 32 bits, IPv6 has 128. A **MAC address** has 48 bits and belongs to the network card; it is used only inside one local network. **ARP** asks \"who has this IP?\" with a broadcast, and the owner replies with its MAC. For another network, the packet goes to the MAC of the **default gateway**. On the way the **IP addresses stay the same** (without NAT), and the MAC addresses change at every hop.",
      say: "IP gets the packet to the right network from end to end. MAC gets the frame to the next hop. ARP finds the MAC for an IP in the local network.",
      draw: k => `
        ${k.sym('a', 'laptop', -370, -190, 150, 100, '')}${k.sym('r1', 'lb', -110, -190, 120, 70, 'router')}${k.sym('r2', 'lb', 140, -190, 120, 70, 'router')}${k.sym('b', 'server', 380, -190, 86, 120, '')}
        ${k.arrow('h0', -285, -190, -182, -190)}${k.arrow('h1', -40, -190, 70, -190)}${k.arrow('h2', 210, -190, 325, -190)}
        ${k.t('i', -430, -40, 'IP', 's40 st')}${k.box('ip', -300, -85, 700, 72, k.in(50, -37, 'from A to B: the same all the way', 's32'), k.C.lgreen, 36)}
        ${k.t('m', -430, 55, 'MAC', 's40 st')}${['next: router 1', 'next: router 2', 'next: B'].map((s, i) => k.box('m' + i, -300 + i * 240, 10, 220, 72, k.in(-190 + i * 240, 56, s, 's28'), [k.C.lblue, k.C.lamber, k.C.lpurple][i], 36)).join('')}
        ${k.box('q', -430, 125, 860, 90, k.in(0, 182, 'ARP: "who has 192.168.1.1? Tell me your MAC."', 's30'), k.C.card)}
        ${k.t('e', 0, 290, 'IP: final address · MAC: next stop', 's38 cg')}`,
      anim: a => { a.pop('a r1 r2 b', 0.4, 0.08); a.fin('i', 1.5); a.pop('ip', 1.6); a.fin('m', 2.6); for (let i = 0; i < 3; i++) { a.arr('h' + i, 3 + i * 1.1, 0.5); a.pop('m' + i, 3.2 + i * 1.1); } a.pop('q', 6.8); a.fin('e', 8.2); }
    },
    {
      name: "Subnets", h2: "Subnets: reading 192.168.1.0/26",
      simple: "A phone number has a city part and a person part. The number after the slash says how long the city part is. The rest is for people.",
      tech: "An IPv4 address has **32 bits**. `/26` means 26 **network** bits, so 6 **host** bits: 2⁶ = **64 addresses**. Two are special: the first is the **network address** and the last is the **broadcast address**, so **62** hosts. The mask is 255.255.255.**192**. Blocks start at 0, 64, 128 and 192. So 192.168.1.70/26 is in the block 64 to 127. Private ranges: 10.0.0.0/8, 172.16.0.0/12 and 192.168.0.0/16.",
      say: "A /26 leaves 6 host bits, so 64 addresses and 62 usable hosts. Blocks go up in steps of 64, so .70 is in the .64 network with broadcast .127.",
      draw: k => `
        ${k.box('n', -430, -300, 700, 100, k.in(-80, -236, '26 network bits', 's38'), k.C.lblue, 12)}${k.box('h', 276, -300, 154, 100, k.in(353, -250, '6 host', 's30') + k.in(353, -218, 'bits', 's26'), k.C.focus, 12)}
        ${k.t('c', 0, -140, '2⁶ = 64 addresses, 62 for devices', 's38')}
        ${['0–63', '64–127', '128–191', '192–255'].map((s, i) => k.box('b' + i, -430 + i * 218, -95, 206, 95, k.in(-327 + i * 218, -35, s, 's36'), k.C.card, 12)).join('')}
        ${k.ptr('p', -109, 32, '.70 lives here', false, k.C.terra)}
        ${k.pill('f', -220, 145, '.64 = the network', k.C.lamber, 30)}${k.pill('l', 220, 145, '.127 = broadcast', k.C.lamber, 30)}
        ${k.t('t', 0, 225, '/24 → 256 · /25 → 128 · /26 → 64 · /27 → 32', 's32 cd')}
        ${k.t('e', 0, 300, 'one more bit = half the size', 's36 cg')}`,
      anim: a => { a.pop('n', 0.4); a.pop('h', 1); a.fin('c', 2.2); a.pop('b0 b1 b2 b3', 3.4, 0.12); a.fill('b1', 5, 'lgreen'); a.fin('p', 5.1); a.pop('f', 6.2); a.pop('l', 6.7); a.fin('t', 7.8); a.fin('e', 8.8); }
    },
    {
      name: "Switch, router", h2: "Hub, switch, router",
      simple: "A hub shouts to everyone in the room. A switch knows who sits where and speaks to one person. A router is the door to other rooms.",
      tech: "A **hub** (layer 1) repeats the signal to all ports. A **switch** (layer 2) learns which **MAC** is on which port and sends the frame only there. A **router** (layer 3) connects different networks and chooses the path by **IP**, using a **routing table** and the **longest prefix match**. Inside a company, routers often use **OSPF** (link state). Between companies on the internet they use **BGP** (path vector). A **broadcast** stays inside its network: routers do not pass it on.",
      say: "A switch forwards frames by MAC inside one network. A router forwards packets by IP between networks, using the longest matching prefix.",
      draw: k => `
        ${[['hub', 'shouts to all'], ['switch', 'knows the MAC'], ['router', 'knows the way']].map(([n, d], i) => { const X = -290 + i * 290; return k.pill('h' + i, X, -230, n, [k.C.lterra, k.C.lblue, k.C.lgreen][i], 38) + [-85, 0, 85].map((dx, j) => k.sym('u' + i + j, i === 2 ? 'cloud' : 'laptop', X + dx, -45, i === 2 ? 90 : 72, i === 2 ? 56 : 48, '') + k.line('l' + i + j, X + dx * 0.4, -195, X + dx, -80, k.C.depth, 5, false)).join('') + k.t('d' + i, X, 45, d, 's30'); }).join('')}
        ${[0, 1, 2, 3, 4].map(i => k.dot('o' + i, 0, -230, k.C.terra, 15)).join('')}
        ${k.box('r', -430, 95, 860, 110, k.in(0, 140, 'inside a company: OSPF', 's32') + k.in(0, 182, 'between companies on the internet: BGP', 's30'), k.C.lamber)}
        ${k.t('e', 0, 280, 'switch: same network · router: other networks', 's34 cg')}`,
      anim: a => { for (let i = 0; i < 3; i++) { const t = 0.4 + i * 2.1; a.pop('h' + i, t); a.draw('l' + i + '0 l' + i + '1 l' + i + '2', t + 0.3, 0.3); a.pop('u' + i + '0 u' + i + '1 u' + i + '2', t + 0.5, 0.05); a.fin('d' + i, t + 0.8); const X = -290 + i * 290; if (i === 0) for (let j = 0; j < 3; j++) a.fly('o' + j, [[X, -230], [X - 85 + j * 85, -60]], t + 1.1, 0.5); else a.fly('o' + (i + 2), [[X, -230], [X + 85 * (i === 1 ? 1 : -1), -60]], t + 1.1, 0.5); } a.pop('r', 7); a.fin('e', 8.4); }
    },
    {
      name: "NAT and DHCP", h2: "NAT and DHCP: your home network",
      simple: "A big office has one public phone number. The front desk knows which desk each call is for. And on the first day, someone gives you your desk number.",
      tech: "**DHCP** gives a new device its IP, mask, gateway and DNS server, in four steps: **Discover, Offer, Request, Acknowledge (DORA)**. **NAT** lets many private addresses share **one public IP**. The router changes the source address and **port**, and remembers this in a table, so replies find the right device. Outside cannot start a connection unless you add **port forwarding**. NAT saves IPv4 addresses, and **IPv6** does not need it for that.",
      say: "DHCP gives each device its address with Discover, Offer, Request, Ack. NAT maps many private address and port pairs to one public address with different ports.",
      draw: k => `
        ${[0, 1].map(i => k.sym('d' + i, 'phone', -380, -220 + i * 150, 70, 120, '') + k.t('i' + i, -330, -225 + i * 150, '192.168.1.' + (5 + i), 's26 m st')).join('')}
        ${k.box('r', -80, -270, 280, 250, k.in(60, -225, 'router table', 's28') + k.in(60, -160, '.5:3000 → 40001', 's24 m') + k.in(60, -110, '.6:3000 → 40002', 's24 m') + k.in(60, -50, 'one public IP', 's26 cd'), k.C.focus)}
        ${k.sym('w', 'cloud', 360, -145, 170, 100, 'internet', 's28')}
        ${k.arrow('a', 205, -145, 268, -145)}
        ${k.dot('x', -380, -220, k.C.blue, 17)}${k.dot('y', -380, -70, k.C.green, 17)}
        ${k.t('h', -430, 65, 'DHCP', 's34 st')}${['Discover', 'Offer', 'Request', 'Ack'].map((s, i) => k.pill('p' + i, [-225, -45, 135, 315][i], 54, s, i % 2 ? k.C.lgreen : k.C.lblue, 28)).join('')}
        ${k.t('q', 0, 140, '"any address for me?"  "take .5"  "yes please"  "it is yours"', 's26 cd')}
        ${k.t('e', 0, 235, 'many devices, one public address', 's38 cg')}`,
      anim: a => { a.pop('d0 d1', 0.4, 0.1); a.fin('h', 1); for (let i = 0; i < 4; i++) a.pop('p' + i, 1.2 + i * 0.6); a.fin('q', 3.6); a.fin('i0 i1', 4); a.pop('r', 5); a.arr('a', 5.6, 0.4); a.pop('w', 5.8); a.fly('x', [[-380, -220], [60, -165], [360, -145]], 6.6, 0.6); a.fly('y', [[-380, -70], [60, -115], [360, -145]], 7.4, 0.6); a.fin('e', 9); }
    },
    {
      name: "DNS", h2: "DNS: from a name to a number",
      simple: "You do not know the number of the shop, so you ask. One person says who knows about \".in\" shops, the next says who knows this shop, and he gives you the number.",
      tech: "Your device asks a **resolver** (your provider, or 8.8.8.8). That is a **recursive** query: \"give me the final answer\". If it is not in the cache, the resolver asks the **root**, then the **TLD** server (.in), then the **authoritative** server of the domain. These are **iterative** queries. Answers are cached for their **TTL**. Records: **A** (IPv4), **AAAA** (IPv6), **CNAME** (another name), **MX** (mail), **NS**, **TXT**. DNS uses UDP port 53, and TCP for big answers.",
      say: "The resolver asks root, TLD and authoritative servers in turn, and caches the answer for the TTL. The client query is recursive, and the resolver's queries are iterative.",
      draw: k => `
        ${k.sym('u', 'laptop', -370, -180, 150, 100, 'you', 's28')}${k.box('r', -200, -250, 230, 130, k.in(-85, -190, 'resolver', 's36') + k.in(-85, -150, 'has a cache', 's24 cd'), k.C.focus)}
        ${[['root', 'who knows .in?'], ['.in server', 'who knows ustadbillu?'], ['ustadbillu.in', 'what is the IP?']].map(([n, q], i) => k.box('s' + i, 180, -310 + i * 120, 250, 96, k.in(305, -268 + i * 120, n, 's30') + k.in(305, -236 + i * 120, q, 's20 cd'), [k.C.lblue, k.C.lamber, k.C.lgreen][i]) + k.arrow('a' + i, 35, -200 + i * 14, 170, -262 + i * 120)).join('')}
        ${k.arrow('q', -290, -185, -212, -185)}
        ${k.t('ip', -85, -70, '76.76.21.21', 's34 m cg')}
        ${['A: a number', 'CNAME: another name', 'MX: mail'].map((s, i) => k.pill('p' + i, [-315, 0, 310][i], 120, s, k.C.card, 28)).join('')}
        ${k.t('t', 0, 195, 'TTL: how long to remember the answer', 's32 ca')}
        ${k.t('e', 0, 275, 'root → .in → the domain', 's38 cg')}`,
      anim: a => { a.pop('u', 0.4); a.pop('r', 0.8); a.arr('q', 1.3, 0.4); for (let i = 0; i < 3; i++) { a.pop('s' + i, 2.2 + i * 1.3); a.arr('a' + i, 2.5 + i * 1.3, 0.5); } a.fin('ip', 6.2); a.bump('u', 6.8, 1.1); a.pop('p0 p1 p2', 7.4, 0.08); a.fin('t', 8.6); a.fin('e', 9.6); }
    }
  ],
  qa: [
    ["Which address changes at every hop?", "The MAC address. The IP address stays the same, unless NAT changes it."],
    ["How many devices fit in a /26?", "62: 64 addresses minus the network and broadcast addresses."],
    ["What is the job of ARP?", "It finds the MAC address for an IP in the local network."],
    ["Switch or router: which uses IP addresses?", "The router (layer 3). A switch uses MAC addresses (layer 2)."],
    ["What are the four steps of DHCP?", "Discover, Offer, Request, Acknowledge."]
  ]
});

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

BE.chapter({
  n: 5, title: "Sockets, DNS records and HTTP", lines: ["Sockets,", "DNS, HTTP"],
  topics: [["ports and sockets", "DNS records", "methods"], ["cookies", "browser cache", "proxies, CDN"]],
  example: "Running example: one browser and Billu's shop",
  blurb: "Ports and sockets, DNS records, HTTP methods, cookies, cache headers, and forward and reverse proxies.", lesson: "tcp-and-udp",
  covers: "ports, sockets and the four-tuple, listening and connected sockets, epoll, DNS record types A, AAAA, CNAME, MX, TXT, NS and TTL, HTTP request and response, safe and idempotent methods, cookies with HttpOnly, Secure and SameSite, Cache-Control, ETag and 304, forward proxy, reverse proxy and CDN",
  intro: "This is the part of networking that you use every day as a web developer. Interviewers like small, exact questions here: what is a socket, which method is idempotent, what does 304 mean.",
  points: ["How one port serves thousands of people", "Six DNS records to know", "Safe and idempotent methods", "Cookie flags that stop attacks", "How the browser avoids a download"],
  scenes: [
    {
      name: "Sockets", h2: "One port, thousands of visitors",
      simple: "A company has one phone number, but many people can call at the same time. Each call is a separate conversation, because every caller has a different number.",
      tech: "A **port** is a number from 0 to 65535 that names an app on a machine: 443 for HTTPS, 5432 for PostgreSQL. A **socket** is one end of a connection. A TCP connection is known by **four values**: client IP, client port, server IP, server port. So one server port can hold thousands of connections, because the client side is always different. One **listening** socket accepts, and each client gets its own **connected** socket. A server like nginx or Node watches them all with `epoll` and needs no thread per connection.",
      say: "A TCP connection is identified by source IP, source port, destination IP and destination port. That is why one server port can handle thousands of clients.",
      draw: k => `
        ${[['203.0.113.7', '51000'], ['203.0.113.7', '51001'], ['198.51.100.4', '51000']].map(([ip, p], i) => k.box('c' + i, -460, -270 + i * 130, 300, 105, k.in(-310, -225 + i * 130, ip, 's28 m') + k.in(-310, -186 + i * 130, 'port ' + p, 's28 m'), [k.C.lblue, k.C.lblue, k.C.lgreen][i]) + k.line('l' + i, -156, -217 + i * 130, 116, -90 + (i - 1) * 50, [k.C.blue, k.C.blue, k.C.green][i], 6)).join('')}
        ${k.box('s', 120, -200, 340, 220, k.in(290, -150, 'server', 's36') + k.in(290, -105, '192.0.2.10', 's28 m') + k.in(290, -68, 'port 443', 's30 m'), k.C.focus)}${k.seq('n', 290, -10, ['1 connection', '2 connections', '3 connections'], 's32 ns')}
        ${k.t('q', -310, 160, 'same IP, other port', 's28 cd')}${k.t('q2', 100, 90, 'same port, other IP: fine', 's28 st cd')}
        ${k.t('t', 0, 225, 'the four values together are unique', 's36')}${k.t('e', 0, 300, 'the port is not used up by one visitor', 's34 cg')}`,
      anim: a => { a.pop('s', 0.4); a.pop('c0', 1.2); a.draw('l0', 1.6, 0.5); a.seq('n', 0, 2); a.pop('c1', 3); a.draw('l1', 3.4, 0.5); a.seq('n', 1, 3.8); a.fin('q', 4); a.pop('c2', 5); a.draw('l2', 5.4, 0.5); a.seq('n', 2, 5.8); a.fin('q2', 6); a.fin('t', 7.2); a.fin('e', 8.2); }
    },
    {
      name: "DNS records", h2: "Six DNS records you should know",
      simple: "A phone book page for one family: the number of the house, a second number, \"see also uncle\", where to send letters, a small note, and who keeps this page.",
      tech: "**A**: name to IPv4. **AAAA**: name to IPv6. **CNAME**: this name is another name. It is not allowed at the bare domain (`shop.in`), so providers offer **ALIAS** records. **MX**: the mail server. **TXT**: free text, used to prove that you own a domain and for email rules (**SPF**, **DKIM**). **NS**: which name servers are responsible. Each record has a **TTL** in seconds: how long others may remember it. Before you move a site, lower the TTL one day earlier, so that the change arrives quickly.",
      say: "A and AAAA map to IPs, CNAME points to another name, MX is for mail, TXT for verification and SPF, NS for the name servers. The TTL decides how long an answer is cached.",
      draw: k => [['A', 'name to IPv4', '192.0.2.10', 'lgreen'], ['AAAA', 'name to IPv6', '2001:db8::10', 'lgreen'], ['CNAME', 'another name', 'shop.host.com', 'lblue'], ['MX', 'mail server', 'mail.shop.in', 'lamber'], ['TXT', 'a note', 'v=spf1 ...', 'lpurple'], ['NS', 'who keeps it', 'ns1.dns.com', 'lterra']].map(([n, d, v, c], i) => k.box('r' + i, -460 + (i % 2) * 470, -310 + (i >> 1) * 140, 450, 122, k.in(-385 + (i % 2) * 470, -238 + (i >> 1) * 140, n, n.length > 4 ? 's34' : 's40') + k.in(-160 + (i % 2) * 470, -262 + (i >> 1) * 140, d, 's28') + k.in(-160 + (i % 2) * 470, -220 + (i >> 1) * 140, v, 's26 m cd'), k.C[c])).join('') + k.t('t', 0, 165, 'TTL 300: remember it for 5 minutes', 's34') + k.pill('p', 0, 235, 'moving a site? lower the TTL a day before', k.C.focus, 30) + k.t('e', 0, 320, '', 's30'),
      anim: a => { for (let i = 0; i < 6; i++) a.pop('r' + i, 0.5 + i * 1); a.fin('t', 7); a.pop('p', 8); }
    },
    {
      name: "Methods", h2: "HTTP methods: safe and idempotent",
      simple: "\"What is on the menu?\" can be asked ten times. \"Turn off the light\" said twice is the same as once. \"Bring me a tea\" said twice brings two teas.",
      tech: "A **request** has a method, a path, headers and maybe a body. A **safe** method does not change anything: **GET**, **HEAD**, **OPTIONS**. An **idempotent** method has the same effect when it is repeated: the safe ones, plus **PUT** (replace) and **DELETE**. **POST** is neither: two requests can create two orders. **PATCH** changes a part and is not idempotent in general. This matters for **retries**: a browser or proxy may repeat an idempotent request after an error, but for a POST you need an **idempotency key**.",
      say: "GET is safe. PUT and DELETE are idempotent, POST is not. So retries of GET, PUT and DELETE are fine, and for POST I use an idempotency key.",
      draw: k => `
        ${['', 'changes nothing', 'twice = once'].map((s, i) => s ? k.t('h' + i, i === 1 ? 40 : 320, -285, s, 's30') : '').join('')}
        ${[['GET', 'read', 1, 1], ['PUT', 'replace', 0, 1], ['DELETE', 'remove', 0, 1], ['PATCH', 'change a part', 0, 0], ['POST', 'create', 0, 0]].map(([m, d, s, i2], i) => k.box('m' + i, -460, -260 + i * 88, 350, 74, k.in(-370, -212 + i * 88, m, 's32 m') + k.in(-205, -213 + i * 88, d, 's25 cd'), [k.C.lgreen, k.C.lblue, k.C.lblue, k.C.lamber, k.C.lterra][i], 12) + (s ? k.ok('a' + i, 40, -223 + i * 88, 27) : k.no('a' + i, 40, -223 + i * 88, 27)) + (i2 ? k.ok('b' + i, 320, -223 + i * 88, 27) : k.no('b' + i, 320, -223 + i * 88, 27))).join('')}
        ${k.t('t', 0, 235, 'POST twice: two orders', 's34 ct')}${k.t('e', 0, 305, 'so give the order a key, and the second one is ignored', 's32 cg')}`,
      anim: a => { a.fin('h1 h2', 0.4); for (let i = 0; i < 5; i++) { a.pop('m' + i, 0.9 + i * 1.2); a.pop('a' + i, 1.3 + i * 1.2); a.pop('b' + i, 1.6 + i * 1.2); } a.shake('m4', 7.2); a.fin('t', 7.4); a.fin('e', 8.5); }
    },
    {
      name: "Cookies", h2: "Cookies: the wrist band",
      simple: "At a festival you show your ticket once and get a wrist band. After that you only show the band. If somebody steals the band, he is you. So the band must be hard to steal.",
      tech: "HTTP has no memory: each request stands alone. The server sends `Set-Cookie`, and the browser adds the cookie to every later request to this site. Four settings matter. **HttpOnly**: JavaScript cannot read it, so **XSS** cannot steal it. **Secure**: only over HTTPS. **SameSite**: `Lax` or `Strict` stops other sites from sending it, which blocks most **CSRF**. **Max-Age**: how long it lives. A cookie holds about **4 KB**. `localStorage` holds more, but every script on the page can read it, so it is a bad place for a login token.",
      say: "I store the session in a cookie with HttpOnly, Secure and SameSite. HttpOnly protects from XSS theft, SameSite from CSRF. I do not keep tokens in localStorage.",
      draw: k => `
        ${k.sym('b', 'laptop', -370, -210, 180, 114, 'browser', 's28')}${k.sym('s', 'server', 370, -215, 96, 134, 'shop', 's28')}
        ${k.arrow('a1', -250, -260, 290, -260, k.C.ink, 6)}${k.t('t1', 20, -280, '1. login', 's28')}${k.arrow('a2', 290, -205, -250, -205, k.C.green, 6)}${k.t('t2', 20, -220, '2. Set-Cookie: sid=abc', 's26 m cg')}${k.arrow('a3', -250, -150, 290, -150, k.C.ink, 6)}${k.t('t3', 20, -165, '3. every request: sid=abc', 's26 m')}
        ${[['HttpOnly', 'scripts cannot read it', 'XSS'], ['Secure', 'only with HTTPS', 'spying'], ['SameSite', 'not from other sites', 'CSRF']].map(([n, d, x], i) => k.box('f' + i, -450 + i * 305, -40, 285, 190, k.in(-307 + i * 305, 8, n, 's32 m') + k.in(-307 + i * 305, 55, d, 's25 cd') + k.in(-307 + i * 305, 118, 'stops ' + x, 's30 cg'), [k.C.lblue, k.C.lgreen, k.C.lamber][i])).join('')}
        ${k.t('e', 0, 245, 'localStorage: every script can read it', 's34 ct')}${k.t('e2', 0, 305, 'so a login does not belong there', 's30')}`,
      anim: a => { a.pop('b s', 0.4, 0.1); a.arr('a1', 1, 0.5); a.fin('t1', 1.1); a.arr('a2', 2.1, 0.5); a.fin('t2', 2.2); a.arr('a3', 3.2, 0.5); a.fin('t3', 3.3); a.pop('f0', 4.6); a.pop('f1', 5.7); a.pop('f2', 6.8); a.fin('e', 8.2); a.fin('e2', 9); }
    },
    {
      name: "Browser cache", h2: "The browser cache: do not ask twice",
      simple: "You keep yesterday's newspaper. If it is still good, you read it at home. If you are not sure, you call the shop: \"is number 57 still the newest?\" and he says \"yes\", which is quicker than a new paper.",
      tech: "`Cache-Control: max-age=60` means: use your copy for 60 seconds **without asking**. After that the browser asks with the **ETag** it got before: `If-None-Match: \"57\"`. If nothing changed, the server answers **304 Not Modified** without a body. `no-store` means never save it. `no-cache` means save it, but ask each time. Files with a **hash** in the name, like `app.3f9a.js`, get one year and `immutable`, because a new version has a new name. The HTML itself is asked for each time.",
      say: "max-age lets the browser reuse a copy without a request. Then an ETag check gives a 304 if nothing changed. Hashed assets are cached for a year, HTML is revalidated.",
      draw: k => `
        ${k.sym('b', 'laptop', -370, -200, 180, 114, '')}${k.sym('s', 'server', 370, -205, 96, 134, '')}
        ${k.box('c', -455, -100, 180, 80, k.in(-365, -50, 'copy: 57', 's30'), k.C.lgreen, 12)}
        ${k.seq('m', 20, -290, ['first time: full download', 'inside 60 seconds: no request at all', 'later: "is 57 still new?"', 'answer 304: yes, use your copy'], 's34')}
        ${k.dot('d', 370, -205, k.C.amber, 28)}${k.dot('q', -270, -205, k.C.ink, 12)}${k.dot('r', 300, -205, k.C.green, 12)}
        ${k.ok('o', -280, -110, 28)}
        ${[['app.3f9a.js', 'one year', 'lgreen'], ['index.html', 'ask each time', 'lamber'], ['my orders', 'no-store', 'lterra']].map(([n, d, c], i) => k.box('f' + i, -450 + i * 305, 40, 285, 120, k.in(-307 + i * 305, 92, n, 's30 m') + k.in(-307 + i * 305, 138, d, 's28 cd'), k.C[c])).join('')}
        ${k.t('e', 0, 255, 'no-cache does not mean "do not save", it means "ask first"', 's32 ct')}`,
      anim: a => { a.pop('b s', 0.4, 0.1); a.seq('m', 0, 0.9); a.fly('d', [[370, -205], [-370, -205]], 1.3, 0.9); a.pop('c', 2.3); a.seq('m', 1, 3.4); a.pop('o', 3.8); a.bump('c', 3.9, 1.12); a.seq('m', 2, 5.2); a.fly('q', [[-270, -205], [310, -205]], 5.4, 0.7); a.seq('m', 3, 6.4); a.fly('r', [[310, -205], [-270, -205]], 6.6, 0.5); a.bump('c', 7.2, 1.12); a.pop('f0', 8); a.pop('f1', 8.6); a.pop('f2', 9.2); a.fin('e', 10.2); }
    },
    {
      name: "Proxies", h2: "Forward proxy, reverse proxy, CDN",
      simple: "A forward proxy works for the guests: your office asks for you. A reverse proxy works for the shop: a doorman who sends you to the right counter. A CDN is a small shop near your home.",
      tech: "A **forward proxy** stands in front of **clients**: company filters, a cache, or to hide the client. A **reverse proxy** stands in front of **servers**: nginx, a load balancer or an API gateway. It ends TLS, spreads the load, compresses and hides the real servers. A **CDN** is a reverse proxy in hundreds of cities. It keeps copies near the users: a **hit** never reaches your server. `s-maxage` is the time for the CDN, and `stale-while-revalidate` gives the old copy at once and gets a new one in the background.",
      say: "A forward proxy acts for the client, a reverse proxy acts for the server. A CDN is a reverse proxy with caches close to users, so most requests never reach the origin.",
      draw: k => `
        ${k.t('h1', -455, -285, 'forward proxy', 's32 st')}${[0, 1].map(i => k.sym('u' + i, 'user', -400, -205 + i * 95, 50, 60, '')).join('')}${k.box('f', -270, -215, 180, 90, k.in(-180, -158, 'office', 's32'), k.C.lblue)}${k.sym('n', 'edge', 60, -170, 90, 90, 'internet', 's26')}
        ${k.arrow('a0', -370, -200, -278, -178)}${k.arrow('a1', -370, -115, -278, -158)}${k.arrow('a2', -82, -170, 5, -170)}${k.t('t1', 300, -160, 'hides the clients', 's30 cd')}
        ${k.t('h2', -455, 25, 'reverse proxy, CDN', 's32 st')}${k.sym('w', 'edge', -400, 110, 90, 90, 'internet', 's26')}${k.box('r', -270, 65, 180, 90, k.in(-180, 122, 'CDN', 's34'), k.C.focus)}${[0, 1].map(i => k.sym('s' + i, 'server', 60, 60 + i * 110, 66, 92, '')).join('')}
        ${k.arrow('b0', -345, 110, -278, 110)}${k.arrow('b1', -82, 95, 18, 65)}${k.arrow('b2', -82, 125, 18, 160)}${k.t('t2', 300, 90, 'hides the servers', 's30 cd')}
        ${k.dot('h', -400, 110, k.C.green, 16)}${k.pill('hit', 300, 150, 'hit: 10 ms', k.C.lgreen, 30)}
        ${k.t('e', 0, 290, 'who does it work for? client or server', 's36 cg')}`,
      anim: a => { a.fin('h1', 0.4); a.pop('u0 u1', 0.6, 0.1); a.pop('f', 1.1); a.arr('a0 a1', 1.6, 0.4); a.pop('n', 2.1); a.arr('a2', 2.4, 0.4); a.fin('t1', 3); a.fin('h2', 4.2); a.pop('w', 4.4); a.pop('r', 4.9); a.arr('b0', 5.3, 0.3); a.pop('s0 s1', 5.7, 0.1); a.arr('b1 b2', 6.1, 0.4); a.fin('t2', 6.8); a.fly('h', [[-400, 110], [-180, 110], [-400, 110]], 7.7, 0.45); a.pop('hit', 8.3); a.fin('e', 9.3); }
    }
  ],
  qa: [
    ["How can one server port hold thousands of connections?", "A connection is known by four values: both IPs and both ports. The client side is always different."],
    ["Can you put a CNAME on the bare domain?", "Not in standard DNS. Providers offer ALIAS or flattened records for this."],
    ["Which methods are idempotent?", "GET, HEAD, OPTIONS, PUT and DELETE. POST is not."],
    ["What does 304 mean?", "Nothing changed, use your saved copy. The answer has no body."],
    ["no-cache or no-store?", "no-cache: save it but ask before each use. no-store: never save it."]
  ]
});

BE.chapter({
  n: 6, title: "Network security", lines: ["Network", "security"],
  topics: [["encryption", "hash, signature", "certificates"], ["man in the middle", "DDoS", "firewall, VPN"]],
  example: "Running example: Meena pays in Billu's shop from a cafe",
  blurb: "Shared and public keys, hashes and signatures, certificates, man in the middle, DDoS, firewalls and VPN.", lesson: "tcp-and-udp",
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
