BE.chapter({
  n: 2, title: "Networking: your private town", lines: ["Networking:", "your private town"],
  topics: [["VPC", "subnets", "NAT"], ["security groups", "DNS", "CloudFront"]],
  example: "Running example: the streets and gates around Billu's shop",
  blurb: "VPC, public and private subnets, NAT, security groups, Route 53 and CloudFront.", lesson: "vpc",
  covers: "VPC, subnets, internet gateway, NAT gateway, security groups and network ACLs, Route 53 routing, CloudFront with a private bucket",
  intro: "The VPC is where many people get lost. Think of it as a small town with a wall: some streets reach the main road, others do not, and every house has a guard.",
  points: ["A VPC and its subnets", "Internet gateway and NAT gateway", "Security groups and network ACLs", "How a name becomes an address"],
  scenes: [
    {
      name: "VPC", h2: "VPC and subnets: public and private streets",
      simple: "Your town has a wall. The public street is next to the main gate, so visitors can reach the shop front. The private street is behind it, where you keep the safe.",
      tech: "A **VPC** is your own private network in a Region, with an address range such as `10.0.0.0/16`. **Subnets** are smaller parts of it, and each one lives in **one AZ**. A subnet is **public** if its **route table** sends internet traffic to an **internet gateway**. Otherwise it is **private**. Put only the load balancer in public subnets. App servers and databases belong in private ones. Create each kind in at least two zones.",
      say: "A subnet is public only because its route table points to an internet gateway. I keep app servers and databases in private subnets.",
      draw: k => `
        ${k.box('v', -400, -230, 800, 500, '', k.C.lblue, 30)}${k.t('vt', -380, -185, 'VPC 10.0.0.0/16', 's30 st')}
        ${k.box('p', -365, -160, 730, 180, k.in(-210, -115, 'public subnet', 's30'), k.C.lgreen)}${k.box('q', -365, 50, 730, 190, k.in(-205, 95, 'private subnet', 's30'), k.C.lamber)}
        ${k.sym('g', 'gate', 0, -290, 110, 110, '')}${k.t('gt', 80, -285, 'internet gateway', 's28 st')}
        ${k.sym('lb', 'lb', 60, -65, 170, 95, '')}${k.t('lt', 165, -55, 'load balancer', 's28 st')}
        ${k.sym('s', 'server', -10, 145, 90, 126, '')}${k.t('st', 45, 155, 'app', 's28 st')}${k.sym('d', 'db', 215, 145, 100, 112, '')}${k.t('dt', 275, 155, 'data', 's28 st')}
        ${k.dot('x', -440, -330, k.C.green, 18)}${k.dot('y', 440, 140, k.C.terra, 18)}${k.no('n', 385, 140, 28)}
        ${k.t('e', 0, 340, 'the road to the gate makes a subnet public', 's34 cg')}`,
      anim: a => { a.pop('v', 0.4); a.fin('vt', 0.8); a.pop('p', 1.3); a.pop('q', 1.7); a.pop('g', 2.4); a.fin('gt', 2.5); a.pop('lb', 3.1); a.fin('lt', 3.2); a.pop('s', 3.8); a.fin('st', 3.9); a.pop('d', 4.2); a.fin('dt', 4.3); a.fly('x', [[-440, -330], [0, -300], [60, -65], [-10, 145], [215, 145]], 5, 0.6); a.fly('y', [[470, 140], [400, 140]], 7.6, 0.6); a.pop('n', 8.2); a.fin('e', 9); }
    },
    {
      name: "NAT", h2: "NAT gateway: go out, but nobody comes in",
      simple: "The cook in the back kitchen can call the supplier. But strangers cannot call the cook, because the phone only works for outgoing calls.",
      tech: "Private servers still need the internet, for example to download updates or call a payment API. A **NAT gateway** sits in a **public** subnet and has a public IP. Private subnets send outgoing traffic to it. Replies come back, but nobody outside can **start** a connection. It costs money per hour and per GB. For **S3 and DynamoDB**, use a free **gateway endpoint**, so this traffic stays inside AWS and skips the NAT.",
      say: "Private instances reach the internet through a NAT gateway, outbound only. For S3 I add a gateway endpoint to avoid NAT data charges.",
      draw: k => `
        ${k.sym('w', 'cloud', 0, -270, 230, 130, '')}${k.t('wt', 0, -265, 'internet', 's28 ns')}
        ${k.box('p', -420, -165, 840, 160, k.in(-300, -115, 'public', 's30'), k.C.lgreen)}${k.box('q', -420, 40, 840, 180, k.in(-300, 90, 'private', 's30'), k.C.lamber)}
        ${k.box('n', -110, -135, 220, 100, k.in(0, -72, 'NAT', 's40'), k.C.focus)}${k.sym('s', 'server', 0, 130, 100, 140, '')}
        ${k.dot('d', 0, 100, k.C.green, 18)}${k.dot('r', 0, -260, k.C.blue, 18)}${k.dot('x', 230, -270, k.C.terra, 18)}${k.no('no', 250, -170, 30)}
        ${k.t('t1', 130, -20, '', 's28')}${k.t('t2', 75, 140, 'needs an update', 's28 st')}${k.t('t3', 290, -100, 'stranger: blocked', 's28 ct')}
        ${k.sym('b', 'bucket', 330, 300, 90, 100, '')}${k.path('ep', 'M50,170 C120,300 200,300 280,300', k.C.green, 7)}${k.t('t4', 60, 335, 'S3 endpoint: no NAT, no extra cost', 's28 en cg')}`,
      anim: a => { a.pop('w', 0.4); a.fin('wt', 0.5); a.pop('p q', 0.9, 0.2); a.pop('n', 1.6); a.pop('s', 2); a.fin('t2', 2.4); a.fly('d', [[0, 90], [0, -85], [0, -250]], 3.2, 0.7); a.fly('r', [[0, -250], [0, -85], [0, 90]], 4.8, 0.7); a.bump('s', 6.2, 1.12); a.fly('x', [[320, -290], [250, -175]], 6.8, 0.6); a.pop('no', 7.4); a.fin('t3', 7.5); a.pop('b', 8.5); a.draw('ep', 8.8, 0.8); a.fin('t4', 9.4); }
    },
    {
      name: "Security groups", h2: "Security groups: a guard at each door",
      simple: "Each house has a guard with a list: \"let in people from the shop, on door 5432\". The guard remembers who entered, so they can leave without being asked again.",
      tech: "A **security group** is a firewall around a resource. It has only **allow** rules and is **stateful**: replies pass by themselves. Best practice is to **chain** them: the app allows traffic only from the load balancer's group, and the database only from the app's group. A **network ACL** works at the subnet, is **stateless**, has numbered allow and **deny** rules, and needs a rule for return traffic. Use it mainly to block an IP range.",
      say: "I chain security groups: the database accepts port 5432 only from the app's security group. They are stateful, while network ACLs are stateless and work on the subnet.",
      draw: k => `
        ${[['lb', 'lb', -330, 170, 95, 'load balancer', 'from: anyone, 443', k.C.lblue], ['s', 'server', 0, 100, 140, 'app', 'from: load balancer', k.C.lgreen], ['d', 'db', 330, 120, 134, 'database', 'from: app, 5432', k.C.lamber]].map(([id, sy, x, w, h, n, r, c]) => k.box('g' + id, x - 140, -230, 280, 300, '', c, 26) + k.sym(id, sy, x, -110, w, h, n, 's28') + k.pill('r' + id, x, 110, r, k.C.card, 25)).join('')}
        ${k.arrow('a1', -185, -110, -145, -110, k.C.green, 7)}${k.arrow('a2', 145, -110, 185, -110, k.C.green, 7)}
        ${k.path('h', 'M-330,-245 C-250,-370 250,-370 330,-245', k.C.terra, 7)}${k.no('n', 0, -335, 32)}
        ${k.pill('p1', -225, 220, 'security group: remembers', k.C.lgreen, 28)}${k.pill('p2', 225, 220, 'network ACL: does not', k.C.lterra, 28)}
        ${k.t('e', 0, 325, 'each layer trusts only the layer before it', 's34 cg')}`,
      anim: a => { a.pop('glb', 0.4); a.pop('lb', 0.6); a.pop('rlb', 1.1); a.arr('a1', 1.8); a.pop('gs', 2.1); a.pop('s', 2.3); a.pop('rs', 2.8); a.arr('a2', 3.6); a.pop('gd', 3.9); a.pop('d', 4.1); a.pop('rd', 4.6); a.draw('h', 5.8, 0.9); a.pop('n', 6.6); a.pop('p1', 7.6); a.pop('p2', 8.2); a.fin('e', 9); }
    },
    {
      name: "Route 53", h2: "Route 53: from a name to an address",
      simple: "You save friends by name, and the phone finds the number. Route 53 is that contact list for websites. It can also give a different number if the first one does not answer.",
      tech: "**Route 53** is AWS's DNS. An **alias record** points your domain to an ALB or CloudFront, works on the root domain, and is free to query. Routing policies: **simple**, **weighted** (split by percent, good for a canary), **latency** (fastest Region), **failover** (backup when a **health check** fails) and **geolocation** (by country). Clients keep the answer for the **TTL**, so lower it before you move a site.",
      say: "I use an alias record to my load balancer or CloudFront. For two Regions I choose latency routing with health checks, and weighted routing for a gradual release.",
      draw: k => `
        ${k.sym('l', 'laptop', -340, -170, 200, 126, 'shop.com ?')}
        ${k.box('r', -120, -260, 240, 170, k.in(0, -190, 'Route 53', 's36') + k.in(0, -145, 'name to address', 's24 cd'), k.C.lpurple)}
        ${k.sym('a', 'server', 330, -190, 90, 126, 'Mumbai')}${k.sym('b', 'server', 330, 60, 90, 126, 'Ireland')}
        ${k.line('l1', -230, -175, -125, -175, k.C.depth, 5, true)}${k.line('l2', 125, -190, 275, -190, k.C.depth, 5, true)}${k.line('l3', 115, -100, 275, 40, k.C.depth, 5, true)}
        ${k.dot('d', -230, -175, k.C.amber, 17)}${k.dot('d2', -230, -175, k.C.amber, 17)}${k.no('x', 330, -190, 36)}${k.t('f', 80, 10, 'failover', 's30 ct')}
        ${['latency: the fastest', 'weighted: 90 and 10', 'failover: a backup', 'geolocation: by country'].map((s, i) => k.pill('p' + i, i % 2 ? 60 : -270, 135 + Math.floor(i / 2) * 75, s, [k.C.lgreen, k.C.lamber, k.C.lterra, k.C.lblue][i], 26)).join('')}
        ${k.t('e', 0, 335, 'health checks decide who gets traffic', 's34 cg')}`,
      anim: a => { a.pop('l', 0.4); a.pop('r', 1); a.pop('a b', 1.6, 0.15); a.show('l1 l2 l3', 2.2); a.fly('d', [[-230, -175], [0, -175], [285, -190]], 2.9, 0.6); a.bump('a', 4.1, 1.15); a.shake('a', 5); a.pop('x', 5.3); a.dim('l2', 5.4, 0.2); a.fly('d2', [[-230, -175], [0, -150], [285, 50]], 6, 0.6); a.fin('f', 6.8); a.bump('b', 7.2, 1.15); a.pop('p0 p1 p2 p3', 7.8, 0.25); a.fin('e', 9.6); }
    },
    {
      name: "CloudFront", h2: "CloudFront with a locked bucket",
      simple: "The store room stays locked. Only the delivery company has the key. Customers get goods from the shop near them and never see the store room.",
      tech: "Put **CloudFront** in front of a private S3 bucket and allow only it with **Origin Access Control**. HTTPS uses a free certificate from **ACM**, which must be created in `us-east-1` for CloudFront. Give files with a hash in the name a **one year** cache, and `index.html` a very short one, so that a new release shows at once. CloudFront can also stand in front of the ALB, and **WAF** can block bad requests there.",
      say: "Static files stay in a private bucket behind CloudFront with Origin Access Control. Hashed assets get a long cache, and index.html a short one.",
      draw: k => `
        ${k.sym('u', 'user', -370, -110, 100, 120, 'visitor')}${k.sym('c', 'edge', -20, -110, 170, 170, 'CloudFront')}${k.sym('b', 'bucket', 340, -110, 150, 168, 'private bucket')}${k.sym('k', 'lock', 410, -190, 60, 80, '')}
        ${k.arrow('a1', -300, -110, -120, -110, k.C.green, 7)}${k.arrow('a2', 75, -110, 250, -110, k.C.green, 7)}
        ${k.path('h', 'M-370,-190 C-250,-340 200,-340 330,-210', k.C.terra, 6)}${k.no('n', -20, -305, 30)}
        ${k.box('f1', -420, 100, 400, 90, k.in(-220, 157, 'app.4f9c.js: 1 year', 's30 m'), k.C.lgreen)}${k.box('f2', 20, 100, 400, 90, k.in(220, 157, 'index.html: short', 's30 m'), k.C.lamber)}
        ${k.t('m', 0, 250, 'new release = new file names', 's32')}${k.t('e', 0, 330, 'visitors never touch the bucket', 's34 cg')}`,
      anim: a => { a.pop('u c b', 0.4, 0.25); a.pop('k', 1.4); a.arr('a1', 2, 0.6); a.arr('a2', 2.8, 0.6); a.draw('h', 4, 0.8); a.pop('n', 4.7); a.pop('f1', 5.8); a.pop('f2', 6.4); a.fin('m', 7.3); a.fin('e', 8.2); }
    }
  ],
  qa: [
    ["What makes a subnet public?", "A route to an internet gateway in its route table."],
    ["Where does a NAT gateway sit?", "In a public subnet. Private subnets send outgoing traffic to it."],
    ["Stateful or stateless: security group?", "Stateful. Replies are allowed automatically."],
    ["Which Route 53 policy sends 10% to a new version?", "Weighted."],
    ["How do you stop people from opening your bucket directly?", "Keep it private, and let only CloudFront read it with Origin Access Control."]
  ]
});
