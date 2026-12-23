BE.chapter({
  n: 10, title: "Joining networks", lines: ["Joining", "networks"],
  topics: [["peering", "Transit Gateway", "endpoints"], ["PrivateLink", "VPN or cable", "three front doors"]],
  example: "Running example: five offices, one old data centre, one cloud",
  blurb: "Peering and why it does not go through, Transit Gateway, gateway and interface endpoints, PrivateLink, VPN against Direct Connect, and Route 53 against CloudFront against Global Accelerator.", lesson: "transit-gateway",
  covers: "VPC peering and its limits, Transit Gateway and its route tables, gateway endpoints for S3 and DynamoDB, interface endpoints, AWS PrivateLink, Site-to-Site VPN, Direct Connect, MACsec, Direct Connect gateway, Client VPN, Global Accelerator, CloudFront and Route 53 routing",
  intro: "One network is easy. Real companies have twenty, plus an old building that nobody wants to switch off. Here are the roads between them, and which one the exam wants to hear.",
  points: ["Ten lines for five networks", "One hub instead of a spider web", "Reach S3 without the internet", "A cable or a tunnel?", "Three doors to the world"],
  scenes: [
    {
      name: "Peering", h2: "VPC peering: a door between two houses",
      simple: "Two neighbours build a door in the wall. It is cheap and quick. But you may not walk through the house of B to visit C. For that A and C need a door of their own.",
      tech: "**VPC peering** joins two networks with private addresses, also in another account or region. There is no hourly price, only the traffic, and nothing in the middle that can be too slow. The catch: it is **not transitive**. A to B and B to C does not give A to C. For **n** networks you need **n × (n − 1) / 2** connections: 5 need 10, 10 need 45. The address ranges must **not overlap**, so plan them early. After the peering you still need a **route** on both sides, and the security groups must allow the traffic (in the same region they can name the group of the other side).",
      say: "Peering is fine for a few VPCs: low cost, no bottleneck. It is not transitive and needs non-overlapping CIDRs, so beyond a handful I move to a Transit Gateway.",
      draw: k => {
        const P = [0, 1, 2, 3, 4].map(i => [-250 + 170 * Math.cos(-Math.PI / 2 + i * 2 * Math.PI / 5), -160 + 130 * Math.sin(-Math.PI / 2 + i * 2 * Math.PI / 5)].map(Math.round));
        let l = '';
        for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) l += k.line('l' + i + j, P[i][0], P[i][1], P[j][0], P[j][1], k.C.blue, 5);
        return l + P.map(([x, y], i) => k.node('n' + i, x, y, 'ABCDE'[i], 34, k.C.lblue, 34)).join('') + `
        ${k.box('c0', 40, -300, 420, 88, k.in(250, -243, '5 networks: 10 lines', 's36'), k.C.lblue)}${k.box('c1', 40, -194, 420, 88, k.in(250, -137, '10 networks: 45 lines', 's36'), k.C.lterra)}${k.t('cf', 250, -55, 'n × (n − 1) / 2', 's34 m cd')}
        ${[['A', -400], ['B', -220], ['C', -40]].map(([n, x], i) => k.box('h' + i, x - 55, 25, 110, 84, k.in(x, 81, n, 's40'), k.C.lgreen)).join('')}${k.line('g0', -345, 67, -275, 67, k.C.green, 7)}${k.line('g1', -165, 67, -95, 67, k.C.green, 7)}${k.no('x', -40, 25, 26)}${k.t('ht', 245, 60, 'A does not reach C', 's34')}${k.t('hu', 245, 102, 'by walking through B', 's29 ct')}
        ${k.box('i0', -455, 145, 270, 72, k.in(-320, 192, '10.0.0.0/16', 's32 m'), k.C.lamber)}${k.box('i1', -170, 145, 270, 72, k.in(-35, 192, '10.0.0.0/16', 's32 m'), k.C.lamber)}${k.no('y', -178, 145, 24)}${k.t('it', 285, 175, 'the same addresses:', 's30')}${k.t('iu', 285, 212, 'no door is possible', 's30 ct')}
        ${k.t('e', 0, 305, 'good for two or three, a web for ten', 's38 cg')}`;
      },
      anim: a => { a.pop('n0 n1 n2 n3 n4', 0.4, 0.1); a.draw('l01 l02 l03 l04 l12 l13 l14 l23 l24 l34', 1.1, 0.25); a.pop('c0', 2.4); a.pop('c1', 3.1); a.fin('cf', 3.7); a.pop('h0 h1 h2', 4.8, 0.1); a.draw('g0 g1', 5.3, 0.3); a.pop('x', 6); a.fin('ht hu', 6.3); a.pop('i0 i1', 7.4, 0.1); a.pop('y', 7.9); a.fin('it iu', 8.2); a.fin('e', 9.4); }
    },
    {
      name: "Transit Gateway", h2: "Transit Gateway: one big station",
      simple: "Instead of a road from each village to each other village, all roads lead to one station. There you change. And a plan on the wall says which trains may take you where.",
      tech: "A **Transit Gateway** is a router in one region. Each VPC, each VPN and each Direct Connect gets **one** attachment, so 5 networks need **5** lines, and it goes through: A reaches C over the hub. It has **route tables**, and that is the real reason to use it: production and test hang on the same hub, but test has no route to production, and both reach the office. Two hubs in two regions can be **peered**. You pay per attachment and hour, and per GB. A common design adds one **shared** network with the way out to the internet and the firewall, so not every VPC needs its own NAT.",
      say: "Transit Gateway is a regional hub-and-spoke router with route tables for segmentation. I attach VPCs, VPN and Direct Connect once, and centralise egress and inspection in a shared VPC.",
      draw: k => `
        ${k.box('h', -130, -215, 260, 110, k.in(0, -168, 'Transit', 's34') + k.in(0, -128, 'Gateway', 's34'), k.C.focus)}
        ${[['prod 1', -460, -310, 'lgreen', -260, -262, -138, -195], ['prod 2', -460, -190, 'lgreen', -260, -142, -138, -155], ['test 1', 260, -310, 'lamber', 260, -262, 138, -195], ['test 2', 260, -190, 'lamber', 260, -142, 138, -155]].map(([n, x, y, c, a, b, d, e], i) => k.line('l' + i, a, b, d, e, k.C.ink, 6) + k.box('v' + i, x, y, 200, 92, k.in(x + 100, y + 58, n, 's34'), k.C[c])).join('')}
        ${k.line('l4', 0, -97, 0, -52, k.C.ink, 6)}${k.box('o', -150, -48, 300, 84, k.in(0, 5, 'the old office', 's33'), k.C.lpurple)}
        ${k.box('r0', -460, 65, 450, 130, k.in(-235, 106, 'plan for prod', 's32') + k.in(-235, 146, 'prod and office', 's29 cg') + k.in(-235, 180, 'not test', 's27 ct'), k.C.lgreen)}${k.box('r1', 10, 65, 450, 130, k.in(235, 106, 'plan for test', 's32') + k.in(235, 146, 'test and office', 's29 cg') + k.in(235, 180, 'not prod', 's27 ct'), k.C.lamber)}
        ${k.dot('d', -360, -262, k.C.green, 14)}${k.t('q', 0, 240, '5 networks, 5 lines', 's34')}${k.t('e', 0, 308, 'the plan on the wall keeps test away from prod', 's36 cg')}`,
      anim: a => { a.pop('h', 0.4); for (let i = 0; i < 4; i++) { a.pop('v' + i, 0.9 + i * 0.4); a.draw('l' + i, 1.1 + i * 0.4, 0.3); } a.pop('o', 2.6); a.draw('l4', 2.8, 0.3); a.fin('q', 3.4); a.fly('d', [[-300, -240], [0, -160], [0, -20]], 4.4, 1.3); a.pop('r0', 6); a.pop('r1', 6.9); a.fin('e', 8.4); }
    },
    {
      name: "Endpoints", h2: "Endpoints: reach S3 without the street",
      simple: "Your kitchen and the store room are in the same building. Still you go out of the front door, around the block, and pay the guard for each bag. An endpoint is the inner door.",
      tech: "Without an endpoint a private server reaches S3 through the **NAT gateway**, and you pay for each GB. A **gateway endpoint** exists for **S3 and DynamoDB** only. It is a line in the **route table** and is **free**. An **interface endpoint** works for most other services (SQS, Secrets Manager, ECR, KMS…). It is a network card with a **private address** in your subnet, has a security group, and costs per hour and per GB. It can be reached from the office over VPN or Direct Connect; the gateway endpoint cannot. An **endpoint policy** allows only your own buckets, and a **bucket policy** can demand: only through this endpoint.",
      say: "Gateway endpoints for S3 and DynamoDB are free and route-table based. Interface endpoints are ENIs with private IPs for other services. Both keep traffic off the internet and cut NAT cost.",
      draw: k => `
        ${k.box('v', -460, -315, 520, 260, k.t('vt', -350, -278, 'your network', 's26 cd ns'), k.C.lblue)}${k.sym('s', 'server', -380, -170, 80, 112, 'private', 's26 ns')}
        ${k.arrow('a0', -330, -210, -190, -240, k.C.terra)}${k.box('n', -182, -285, 170, 76, k.in(-97, -237, 'NAT', 's32'), k.C.lterra)}${k.arrow('a1', -4, -247, 130, -247, k.C.terra)}${k.t('i', 215, -258, 'the internet', 's28 ct')}${k.t('i2', 215, -225, 'pay per GB', 's28 ct')}${k.arrow('a2', 305, -235, 372, -190, k.C.terra)}
        ${k.arrow('b0', -330, -150, -190, -120, k.C.green)}${k.box('g', -182, -165, 220, 90, k.in(-72, -110, 'endpoint', 's32'), k.C.lgreen)}${k.arrow('b1', 46, -120, 340, -140, k.C.green)}${k.t('bt', 195, -85, 'free', 's32 cg')}${k.sym('b', 'bucket', 402, -150, 96, 104, 'S3', 's30')}
        ${k.box('k0', -460, -30, 450, 210, k.in(-235, 15, 'gateway endpoint', 's35') + k.in(-235, 62, 'S3 and DynamoDB', 's29') + k.in(-235, 102, 'a line in the route table', 's28 cd') + k.in(-235, 148, 'free', 's34 cg'), k.C.lgreen)}${k.box('k1', 10, -30, 450, 210, k.in(235, 15, 'interface endpoint', 's35') + k.in(235, 62, 'most other services', 's29') + k.in(235, 102, 'a card with a private IP', 's28 cd') + k.in(235, 148, 'per hour and per GB', 's30 ct'), k.C.lamber)}
        ${k.t('q', 0, 232, 'a policy can say: only our own buckets', 's32')}${k.t('e', 0, 305, 'use the inner door', 's42 cg')}`,
      anim: a => { a.pop('v', 0.4); a.pop('s', 0.7); a.arr('a0', 1.4, 0.2); a.pop('n', 1.6); a.arr('a1', 2, 0.3); a.fin('i i2', 2.3); a.arr('a2', 2.7, 0.2); a.pop('b', 2.9); a.arr('b0', 4.4, 0.2); a.pop('g', 4.6); a.arr('b1', 5, 0.4); a.fin('bt', 5.4); a.pop('k0', 6.6); a.pop('k1', 7.5); a.fin('q', 8.6); a.fin('e', 9.5); }
    },
    {
      name: "PrivateLink", h2: "PrivateLink: one counter, not the whole house",
      simple: "A thousand customers want to use your machine. You do not give them the key of your house. You build one counter in the wall of each customer, and behind it is only the machine.",
      tech: "With **PrivateLink** you offer **one service** to other networks, also in other accounts. On your side it stands behind a **Network Load Balancer** (or a Gateway Load Balancer for firewalls). The customer creates an **interface endpoint** and sees a private address in his own network. Traffic goes only in **one direction**: he calls you, you cannot walk into his network. The address ranges **may be the same**, because nothing is really joined. That is the difference to peering, which opens the whole network. Exam words: \"share a service with **hundreds of VPCs**\", \"**overlapping** CIDR\", \"without exposing it to the internet\".",
      say: "PrivateLink exposes a single service through an interface endpoint backed by an NLB. It scales to many consumer VPCs, works with overlapping CIDRs and only allows consumer-initiated traffic.",
      draw: k => `
        ${[0, 1, 2].map(i => k.box('c' + i, -460, -315 + i * 128, 300, 112, k.in(-345, -270 + i * 128, 'customer ' + (i + 1), 's28') + k.in(-345, -232 + i * 128, '10.0.0.0/16', 's23 m cd'), k.C.lblue) + k.box('d' + i, -222, -290 + i * 128, 46, 62, '', k.C.green, 8) + k.arrow('a' + i, -150, -259 + i * 128, 50, -170 + i * 30, k.C.green)).join('')}
        ${k.box('p', 60, -315, 400, 368, k.in(260, -270, 'your network', 's30') + k.in(260, -236, '10.0.0.0/16', 's25 m cd'), k.C.lpurple)}${k.box('n', 80, -205, 130, 130, k.in(145, -150, 'load', 's28') + k.in(145, -114, 'balancer', 's28'), k.C.focus)}${k.arrow('b', 218, -140, 268, -140)}${k.sym('s', 'server', 335, -140, 100, 138, 'one service', 's28 ns')}${k.sym('x', 'db', 145, 0, 60, 60, '')}${k.sym('l', 'lock', 215, -4, 40, 50, '')}${k.t('lt', 340, 10, 'stays closed', 's26 ns cd')}
        ${k.box('k0', -460, 80, 450, 110, k.in(-235, 124, 'peering', 's36') + k.in(-235, 166, 'opens the whole house', 's28 ct'), k.C.lterra)}${k.box('k1', 10, 80, 450, 110, k.in(235, 124, 'PrivateLink', 's36') + k.in(235, 166, 'opens one counter', 's28 cg'), k.C.lgreen)}
        ${k.t('q', 0, 240, 'the same addresses on both sides are fine', 's32')}${k.t('e', 0, 308, 'they can call you, you cannot walk in', 's38 cg')}`,
      anim: a => { a.pop('p', 0.4); a.pop('s', 0.8); a.pop('n', 1.2); a.arr('b', 1.6, 0.2); a.pop('c0 c1 c2', 2.4, 0.2); a.pop('d0 d1 d2', 3.2, 0.2); a.arr('a0 a1 a2', 4, 0.4); a.pop('x', 5.2); a.pop('l', 5.5); a.fin('lt', 5.7); a.pop('k0', 6.6); a.pop('k1', 7.3); a.fin('q', 8.3); a.fin('e', 9.2); }
    },
    {
      name: "VPN or cable", h2: "To the office: a tunnel or your own cable?",
      simple: "A tunnel through the busy city is dug in an hour, but there is traffic above and below. Your own road takes weeks to build, and then every drive takes the same time.",
      tech: "**Site-to-Site VPN**: an encrypted IPsec tunnel over the **internet**, ready in minutes, two tunnels in two zones, up to 1.25 Gbps each (5 Gbps with large tunnels on a Transit Gateway). **Direct Connect**: a private line from your building to AWS, 50 Mbps to 400 Gbps, steady delay, cheaper per GB, but it takes **weeks** and is **not encrypted by itself**: add **MACsec** or a VPN over it. Strong design: two cables in two locations. Cheap design: one cable and a **VPN as backup**. A **Direct Connect gateway** reaches VPCs in other regions. **Client VPN** is for single people with a laptop.",
      say: "VPN is fast to set up and encrypted but depends on the internet. Direct Connect gives consistent bandwidth and latency but takes weeks and needs MACsec or VPN for encryption. I often use the VPN as backup.",
      draw: k => `
        ${k.sym('o', 'server', -405, -210, 90, 126, 'office', 's30')}${k.sym('c', 'cloud', 390, -210, 140, 96, 'AWS', 's30')}
        ${k.path('v', 'M-345 -240 Q -20 -365, 312 -240', k.C.amber, 10)}${k.t('vt', -16, -225, 'VPN over the internet', 's30')}${k.line('d', -345, -170, 312, -170, k.C.green, 14)}${k.t('dt', 0, -120, 'Direct Connect, your own cable', 's30 cg')}
        ${[['ready', 'in minutes', 'in weeks'], ['speed', '1.25 Gbps a tunnel', 'up to 400 Gbps'], ['every day', 'up and down', 'the same'], ['locked', 'yes', 'add MACsec or VPN']].map(([q, a, b], i) => k.t('q' + i, -390, -46 + i * 62, q, 's29 cd') + k.box('l' + i, -300, -85 + i * 62, 370, 54, k.in(-115, -48 + i * 62, a, 's29'), k.C.lamber, 8) + k.box('r' + i, 84, -85 + i * 62, 376, 54, k.in(272, -48 + i * 62, b, 's29'), k.C.lgreen, 8)).join('')}
        ${k.box('p', -400, 175, 800, 74, k.in(0, 223, 'cable for every day, VPN when it breaks', 's34'), k.C.focus, 37)}${k.t('e', 0, 312, 'need it this week? VPN', 's40 cg')}`,
      anim: a => { a.pop('o c', 0.4, 0.2); a.draw('v', 1, 0.8); a.fin('vt', 1.6); a.draw('d', 2.8, 0.8); a.fin('dt', 3.4); for (let i = 0; i < 4; i++) { a.fin('q' + i, 4.4 + i * 0.9); a.pop('l' + i, 4.6 + i * 0.9); a.pop('r' + i, 4.9 + i * 0.9); } a.pop('p', 8.6); a.fin('e', 9.7); }
    },
    {
      name: "Front doors", h2: "Three front doors to the world",
      simple: "One is a phone book: it only tells you the address. One is a small shop in your street with copies of the goods. One is a private fast road that starts at your street.",
      tech: "**Route 53** answers DNS: \"which address?\". After that it is out of the way, and a change is seen only when the **TTL** is over. **CloudFront** keeps **copies** of HTTP answers close to the user: pages, pictures, video, also APIs. **Global Accelerator** gives you **two fixed IP addresses** for the whole world. The user enters the AWS network at the nearest point and drives on the private road to the next healthy region. It keeps **no copies**, works for **TCP and UDP** (games, voice), and switches to another region in well under a minute, without waiting for DNS. All three check health and can stand together.",
      say: "Route 53 decides by DNS, CloudFront caches HTTP content at the edge, Global Accelerator gives static anycast IPs and a fast path for any TCP or UDP traffic with quick failover.",
      draw: k => `
        ${[['Route 53', 'a phone book', 'lblue'], ['CloudFront', 'a shop in your street', 'lgreen'], ['Accelerator', 'a private fast road', 'lpurple']].map(([n, t, c], i) => k.box('b' + i, -460 + i * 310, -315, 296, 330, k.in(-312 + i * 310, -268, n, 's36') + k.in(-312 + i * 310, -228, t, 's26 cd'), k.C[c])).join('')}
        ${k.sym('d', 'doc', -312, -130, 90, 104, '')}${k.t('dt', -312, -48, '203.0.113.7', 's27 m ns')}${k.t('dr', -312, -8, 'then goes away', 's25 ns cd')}
        ${k.sym('e0', 'edge', 0, -130, 120, 104, '')}${k.t('et', 0, -48, 'keeps copies', 's28 ns cg')}${k.t('er', 0, -8, 'HTTP', 's28 m ns')}
        ${k.line('r0', 200, -165, 420, -165, k.C.ink, 5)}${k.line('r1', 200, -100, 420, -100, k.C.ink, 5)}${k.dot('g', 210, -132, k.C.green, 16)}${k.t('gt', 310, -48, 'two fixed addresses', 's27 ns')}${k.t('gr', 310, -8, 'TCP, UDP', 's28 m ns')}
        ${[['pages and pictures', 'CloudFront', 'lgreen'], ['games, voice, fixed IPs', 'Accelerator', 'lpurple'], ['people by country', 'Route 53', 'lblue']].map(([q, s, c], i) => k.t('q' + i, -215, 78 + i * 66, q, 's32') + k.arrow('a' + i, -20, 68 + i * 66, 60, 68 + i * 66) + k.box('s' + i, 70, 38 + i * 66, 390, 58, k.in(265, 77 + i * 66, s, 's32'), k.C[c], 10)).join('')}
        ${k.t('e', 0, 298, 'an address, a copy, or a road', 's42 cg')}`,
      anim: a => { a.pop('b0', 0.4); a.pop('d', 0.8); a.fin('dt', 1.2); a.fin('dr', 1.7); a.pop('b1', 2.6); a.pop('e0', 3); a.fin('et er', 3.4); a.pop('b2', 4.4); a.draw('r0 r1', 4.8, 0.3); a.fly('g', [[210, -132], [410, -132]], 5.1, 0.9); a.fin('gt gr', 5.6); for (let i = 0; i < 3; i++) { a.fin('q' + i, 6.8 + i * 0.8); a.arr('a' + i, 7 + i * 0.8, 0.2); a.pop('s' + i, 7.2 + i * 0.8); } a.fin('e', 9.8); }
    }
  ],
  qa: [
    ["A peers with B, B peers with C. Can A reach C?", "No. Peering does not go through. You need another peering or a Transit Gateway."],
    ["Which services have a free gateway endpoint?", "S3 and DynamoDB."],
    ["You must share one service with 300 networks that use the same addresses. How?", "PrivateLink: an endpoint for them, a Network Load Balancer on your side."],
    ["Is Direct Connect encrypted?", "Not by itself. Add MACsec or run a VPN over it."],
    ["Two fixed IP addresses for a game server in two regions?", "Global Accelerator."]
  ]
});
