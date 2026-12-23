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
