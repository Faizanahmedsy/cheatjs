BE.chapter({
  n: 1, title: "The AWS world and who may enter", lines: ["The AWS world", "and its keys"],
  topics: [["regions", "zones", "edge"], ["shared duty", "IAM", "roles", "policies"]],
  example: "Running example: Billu opens an online shop on AWS",
  blurb: "Regions, zones and edge, shared responsibility, IAM roles and policies.", lesson: "iam",
  covers: "regions, Availability Zones, edge locations, shared responsibility, IAM users, groups, roles, policy evaluation",
  intro: "Before any service, learn two things: where your things run, and who is allowed to touch them. Most AWS interview answers start here.",
  points: ["Regions, Availability Zones and edge locations", "What AWS protects and what you protect", "Users, groups and roles", "How a policy decides yes or no"],
  scenes: [
    {
      name: "Regions", h2: "Regions and Availability Zones",
      simple: "A Region is a city where AWS has many buildings, for example Mumbai. A zone is a separate group of buildings in that city, with its own power. If one loses power, the others still work.",
      tech: "A **Region** (such as `ap-south-1`, Mumbai) has at least three **Availability Zones**. Each AZ is one or more data centres with separate power, cooling and network, joined by fast private links. Run production in **two or more AZs** for high availability. Choose the Region by **distance to users**, **data laws**, **price** and **which services exist there**. Most services belong to one Region. IAM, Route 53 and CloudFront are global.",
      say: "I run across at least two Availability Zones, so the loss of one data centre does not stop the app. I choose the Region by user location, compliance and cost.",
      draw: k => `
        ${k.box('r', -430, -290, 860, 400, k.in(-250, -240, 'Region: Mumbai', 's36'), k.C.lblue, 30)}
        ${[-280, 0, 280].map((x, i) => k.box('z' + i, x - 125, -205, 250, 280, k.in(x, -160, 'Zone ' + 'ABC'[i], 's32'), k.C.card, 22) + k.sym('s' + i, 'server', x, -50, 100, 140, '')).join('')}
        ${k.line('l1', -155, 45, -125, 45, k.C.green, 9)}${k.line('l2', 125, 45, 155, 45, k.C.green, 9)}
        ${k.no('x', -280, -50, 42)}${k.t('d', -280, 55, 'power cut', 's28 ct')}
        ${k.sym('u', 'user', 0, 225, 80, 96, '')}${k.arrow('a0', -30, 180, -230, 90, k.C.ink, 6)}${k.arrow('a1', 0, 170, 0, 88, k.C.green, 7)}${k.arrow('a2', 30, 180, 230, 90, k.C.green, 7)}
        ${k.t('e', 0, 335, 'one zone fails, the shop stays open', 's36 cg')}`,
      anim: a => { a.pop('r', 0.4); a.pop('z0 z1 z2', 1, 0.15); a.pop('s0 s1 s2', 1.6, 0.15); a.show('l1 l2', 2.4); a.draw('l1 l2', 2.4, 0.4); a.pop('u', 3.2); a.arr('a0 a1 a2', 3.6, 0.5); a.shake('z0 s0', 5.4); a.pop('x', 5.8); a.fin('d', 6); a.dim('s0 a0', 6.2, 0.25); a.bump('s1 s2', 7, 1.15); a.fin('e', 7.6); }
    },
    {
      name: "Edge", h2: "Edge locations: a small shop near you",
      simple: "The factory is in Mumbai, but there is a small shop with popular goods in your town. You buy there and do not travel to Mumbai.",
      tech: "AWS has hundreds of **edge locations** in many cities, far more than Regions. **CloudFront** (the CDN) keeps copies of files there, and **Route 53** answers DNS from there. The first visitor in a city gets a **cache miss**, and the file comes from the origin. The next visitors get a **hit**, close to them. Your app does not run its servers at the edge. Only caching, DNS, protection and small functions run there.",
      say: "Regions and zones are where my app runs. Edge locations are for caching and DNS close to users, through CloudFront and Route 53.",
      draw: k => `
        ${k.box('o', -440, -160, 230, 230, k.in(-325, -115, 'Mumbai', 's32'), k.C.lblue)}${k.sym('b', 'bucket', -325, -15, 110, 124, '')}
        ${k.sym('e', 'edge', 20, -45, 150, 150, 'edge in Berlin')}
        ${k.sym('u1', 'user', 360, -160, 80, 96, 'first visitor')}${k.sym('u2', 'user', 360, 60, 80, 96, 'next visitors')}
        ${k.line('l1', -205, -45, -60, -45, k.C.depth, 5, true)}${k.line('l2', 95, -70, 310, -150, k.C.depth, 5, true)}${k.line('l3', 95, -20, 310, 50, k.C.depth, 5, true)}
        ${k.dot('d1', 310, -150, k.C.terra, 17)}${k.dot('d2', 310, 50, k.C.green, 17)}
        ${k.pill('t1', 160, -230, 'miss: 150 ms', k.C.lterra, 30)}${k.pill('t2', 160, 175, 'hit: 10 ms', k.C.lgreen, 30)}
        ${k.t('q', 0, -320, 'a visitor in Berlin opens the shop', 's34')}
        ${k.t('z', 0, 330, 'first visit fills the copy, later visits are quick', 's34 cg')}`,
      anim: a => { a.fin('q', 0.4); a.pop('o b', 0.7, 0.1); a.pop('e', 1.2); a.pop('u1', 1.6); a.show('l1 l2', 2, 0.9); a.fly('d1', [[310, -150], [20, -45], [-325, -15], [20, -45], [310, -150]], 2.6, 0.65); a.pop('t1', 5.3); a.bump('e', 4.7);
        a.pop('u2', 6.2); a.show('l3', 6.4, 0.9); a.fly('d2', [[310, 50], [20, -45], [310, 50]], 6.9, 0.4); a.pop('t2', 7.8); a.fin('z', 8.7); }
    },
    {
      name: "Shared duty", h2: "Shared responsibility: who protects what",
      simple: "You rent a flat. The owner looks after the building, the walls and the main gate. You must lock your own door and not give your keys to strangers.",
      tech: "AWS is responsible for security **of** the cloud: buildings, hardware, network and the managed service itself. You are responsible for security **in** the cloud: your data, IAM permissions, network rules, encryption choices and your code. The line moves with the service. On **EC2** you patch the operating system. On **RDS** AWS patches it. On **Lambda** you mainly care for code and permissions.",
      say: "AWS secures the infrastructure and I secure what I put on it. The more managed the service is, the less I have to patch.",
      draw: k => `
        ${k.box('y', -400, -290, 800, 210, k.in(0, -235, 'You', 's46'), k.C.lamber)}${k.box('w', -400, -20, 800, 210, k.in(0, 35, 'AWS', 's46'), k.C.lblue)}
        ${['your data', 'permissions', 'your code'].map((s, i) => k.pill('a' + i, -260 + i * 260, -155, s, k.C.card, 32)).join('')}
        ${['buildings', 'hardware', 'network'].map((s, i) => k.pill('b' + i, -260 + i * 260, 115, s, k.C.card, 32)).join('')}
        ${k.t('m', 0, 265, 'the operating system?', 's34')}
        ${k.pill('p1', -200, 325, 'EC2: you', k.C.lamber, 32)}${k.pill('p2', 200, 325, 'RDS, Lambda: AWS', k.C.lblue, 32)}`,
      anim: a => { a.pop('w', 0.5); a.pop('b0 b1 b2', 1.1, 0.3); a.pop('y', 2.8); a.pop('a0 a1 a2', 3.4, 0.3); a.flash('y', 5, 'terra'); a.fin('m', 5.9); a.pop('p1', 6.7); a.pop('p2', 7.4); }
    },
    {
      name: "IAM", h2: "IAM: people, groups and roles",
      simple: "A person has a badge with their name. A group is a department, so everybody in it gets the same access. A role is a visitor vest: you wear it for a short time and give it back.",
      tech: "An **IAM user** has long-term credentials. A **group** gives the same policies to many users. A **role** has no password: a person, a service or another account **assumes** it and gets **temporary credentials** that expire. Apps on EC2, ECS and Lambda should always use roles, never stored keys. For people, use **IAM Identity Center** with company login. Protect the **root user** with MFA, and do not use it for daily work.",
      say: "Applications get IAM roles with temporary credentials, so there are no keys to leak. People sign in with SSO, and the root user is locked away with MFA.",
      draw: k => `
        ${k.sym('u', 'user', -320, -200, 100, 120, 'user', 's32')}${k.box('g', -110, -280, 220, 170, k.in(0, -80, '', 's24'), k.C.lpurple)}${[-60, 0, 60].map((x, i) => k.sym('g' + i, 'user', x, -195, 56, 68, '')).join('')}${k.t('gt', 0, -75, 'group', 's32')}
        ${k.sym('r', 'key', 320, -200, 150, 75, 'role', 's32')}
        ${k.sym('s', 'server', -320, 110, 110, 154, 'my app')}${k.sym('b', 'bucket', 320, 110, 130, 146, 'S3')}
        ${k.pill('k', -20, 40, 'temporary key: 1 hour', k.C.lgreen, 30)}${k.arrow('a1', -240, 110, 235, 110, k.C.green, 8, 28)}
        ${k.pill('n', -20, 185, 'no password in the code', k.C.card, 28)}
        ${k.t('e', 0, 335, 'apps use roles, never stored keys', 's36 cg')}`,
      anim: a => { a.pop('u', 0.4); a.pop('g', 1.2); a.pop('g0 g1 g2', 1.5, 0.12); a.fin('gt', 1.8); a.pop('r', 2.6); a.pop('s', 3.8); a.pop('b', 4.2); a.mv('r', 5, -640, 210, 0.9); a.bump('s', 5.9); a.pop('k', 6.2); a.arr('a1', 6.8, 0.8); a.fill('n', 7.8, 'lamber'); a.pop('n', 7.8); a.fin('e', 8.8); }
    },
    {
      name: "Policy", h2: "How a policy says yes or no",
      simple: "The guard has a rule book. If no rule says you may enter, the answer is no. If one rule says \"never\", the answer is no, even if ten others say yes.",
      tech: "A **policy** is JSON with **Effect** (Allow or Deny), **Action** (such as `s3:GetObject`), **Resource** (an ARN) and an optional **Condition**. The order: an **explicit Deny** always wins, then an **Allow** is needed, and otherwise the default is **implicit deny**. Follow **least privilege**: only the actions and resources that are needed, not `*`. A role also has a **trust policy**, which says who may assume it.",
      say: "Everything is denied by default. An allow opens it, and an explicit deny always wins. I give each role only the actions and resources it needs.",
      draw: k => `
        ${k.code('c', -450, -300, ['{', '  "Effect": "Allow",', '  "Action": "s3:GetObject",', '  "Resource": "shop-photos/*"', '}'], 510, 26)}
        ${k.sym('g', 'gate', 290, -190, 200, 200, 'IAM')}
        ${k.box('q1', -440, 0, 560, 80, k.in(-160, 50, 'read a photo in shop-photos', 's32'), k.C.card)}${k.box('q2', -440, 105, 560, 80, k.in(-160, 155, 'delete a photo', 's32'), k.C.card)}${k.box('q3', -440, 210, 560, 80, k.in(-160, 260, 'read, but there is a Deny rule', 's32'), k.C.card)}
        ${k.ok('y1', 185, 40, 32)}${k.no('n2', 185, 145, 32)}${k.no('n3', 185, 250, 32)}
        ${k.t('t1', 240, 50, 'allowed', 's30 st cg')}${k.t('t2', 240, 155, 'no rule: no', 's30 st ct')}${k.t('t3', 240, 260, 'Deny wins', 's30 st ct')}
        ${k.t('e', 0, 355, 'the default answer is always no', 's34')}`,
      anim: a => { a.pop('c', 0.4); a.pop('g', 1); [1, 2, 3].forEach(n => a.hl('c', n, 1 + n * 0.7, 26)); a.pop('q1', 3.8); a.pop('y1', 4.6); a.fin('t1', 4.8); a.pop('q2', 5.6); a.pop('n2', 6.4); a.fin('t2', 6.6); a.pop('q3', 7.4); a.pop('n3', 8.2); a.fin('t3', 8.4); a.fin('e', 9.2); }
    }
  ],
  qa: [
    ["Region or Availability Zone: which one protects you from a power cut in one building?", "Using two or more Availability Zones."],
    ["Why use a role and not an access key on EC2?", "A role gives temporary credentials that rotate, so no secret is stored."],
    ["One policy allows and another denies. What happens?", "Denied. An explicit deny always wins."],
    ["Who patches the operating system on EC2?", "You do. On RDS and Lambda, AWS does it."],
    ["What are edge locations for?", "Caching with CloudFront and DNS with Route 53, close to users."]
  ]
});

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

BE.chapter({
  n: 3, title: "Compute: where your code runs", lines: ["Compute: where", "your code runs"],
  topics: [["EC2", "load balancer", "Auto Scaling"], ["Lambda", "containers", "price", "choose"]],
  example: "Running example: Billu's shop on a normal day and on sale day",
  blurb: "EC2, load balancers, Auto Scaling, Lambda, containers on Fargate, and price.", lesson: "ec2",
  covers: "EC2, ALB and NLB, Auto Scaling, Lambda, ECS, Fargate and EKS, On-Demand, Savings Plans and Spot",
  intro: "AWS gives you many ways to run code. They differ in one question: how much do you want to look after yourself?",
  points: ["EC2: a computer you rent", "Load balancer and Auto Scaling", "Lambda: code without servers", "Containers on ECS and Fargate", "Paying less, and choosing well"],
  scenes: [
    {
      name: "EC2", h2: "EC2: rent a computer",
      simple: "You rent a car. You choose the size, you drive, and you look after it. You pay while you have it, also when it stands still.",
      tech: "**EC2** gives you a virtual server. An **AMI** is the image it starts from. The **instance type** sets CPU and memory: `t` for small and uneven load, `m` for general use, `c` for CPU, `r` for memory, `g` and `p` for GPUs. **User data** is a script that runs at first start. The disk is an **EBS** volume. You patch the system yourself. Connect with **Session Manager** and keep the SSH port closed.",
      say: "EC2 gives full control of the machine, and with it the work of patching and scaling. I use it when I need special software or steady heavy load.",
      draw: k => `
        ${k.box('a', -440, -260, 230, 170, k.in(-325, -190, 'AMI', 's46') + k.in(-325, -140, 'the image', 's28 cd'), k.C.lpurple)}
        ${k.arrow('r', -195, -175, -90, -175, k.C.ink, 8, 28)}
        ${k.sym('s', 'server', 30, -170, 150, 210, '')}${k.sym('d', 'db', 300, -170, 120, 134, 'EBS disk')}${k.line('l', 110, -170, 235, -170, k.C.ink, 6)}
        ${[['t3.small', 60, k.C.lgreen], ['m7i.large', 110, k.C.lamber], ['c7i.4xlarge', 170, k.C.lterra]].map(([n, h, c], i) => `<g id="s${k.i}_t${i}" class="pp" opacity="0"><rect class="bx" x="${-330 + i * 240}" y="${200 - h}" width="180" height="${h}" rx="14" fill="${c}" stroke="${k.C.ink}" stroke-width="4"/>${k.in(-240 + i * 240, 235, n, 's28 m')}</g>`).join('')}
        ${k.t('q', 0, -5, '', 's28')}${k.pill('p', 0, 300, 'you choose, you patch, you pay by the second', k.C.card, 30)}`,
      anim: a => { a.pop('a', 0.4); a.arr('r', 1.2, 0.5); a.pop('s', 1.8); a.bump('s', 2.5); a.draw('l', 3, 0.4); a.pop('d', 3.3); a.pop('t0', 4.5); a.pop('t1', 5.3); a.pop('t2', 6.1); a.pop('p', 7.4); }
    },
    {
      name: "Load balancer", h2: "Load balancer: share the work",
      simple: "At the airport one person stands at the front of the queue and sends you to a free counter. If a counter closes, nobody is sent there.",
      tech: "The **Application Load Balancer** works with HTTP. It can route by **path** (`/api`) or host, ends HTTPS, and sends requests to a **target group**. **Health checks** call a path such as `/health` and remove broken targets. The **Network Load Balancer** works with TCP and UDP, has very low latency, and offers fixed IPs. Both run in several zones. For sessions, keep state in Redis and avoid sticky sessions.",
      say: "I put an ALB in front with health checks, so broken instances get no traffic. I choose an NLB for raw TCP, extreme load or fixed IPs.",
      draw: k => `
        ${k.sym('u', 'user', -390, -60, 90, 108, 'visitors')}${k.sym('lb', 'lb', -130, -60, 200, 112, 'load balancer')}
        ${[-250, -60, 130].map((y, i) => k.line('l' + i, -25, -60, 210, y, k.C.depth, 5, true) + k.sym('s' + i, 'server', 260, y, 84, 118, '') + k.t('n' + i, 320, y + 10, 'app ' + (i + 1), 's28 st') + k.ok('o' + i, 215, y - 45, 20)).join('')}
        ${k.no('x', 215, -105, 24)}${[0, 1, 2, 3, 4, 5].map(i => k.dot('d' + i, -340, -60, k.C.amber, 15)).join('')}
        ${k.pill('h', -130, 110, 'GET /health', k.C.lgreen, 28, true)}
        ${k.pill('p1', -220, 270, 'ALB: reads HTTP, routes by path', k.C.lblue, 26)}${k.pill('p2', 235, 270, 'NLB: TCP, very fast', k.C.lamber, 26)}
        ${k.t('e', 0, 350, 'a broken server gets no visitors', 's34 cg')}`,
      anim: a => { const Y = [-250, -60, 130]; a.pop('u', 0.4); a.pop('lb', 0.8); a.pop('s0 s1 s2', 1.2, 0.12); a.fin('n0 n1 n2', 1.5); a.show('l0 l1 l2', 1.8); a.pop('h', 2.4); a.pop('o0 o1 o2', 2.9, 0.12);
        [0, 1, 2].forEach(i => a.fly('d' + i, [[-340, -60], [-130, -60], [215, Y[i]]], 3.7 + i * 0.5, 0.45)); a.shake('s1', 5.8); a.out('o1', 6); a.pop('x', 6.1); a.dim('s1 l1 n1', 6.3, 0.25);
        [0, 2, 0].forEach((s, i) => a.fly('d' + (3 + i), [[-340, -60], [-130, -60], [215, Y[s]]], 6.9 + i * 0.5, 0.45)); a.pop('p1', 8.9); a.pop('p2', 9.3); a.fin('e', 10); }
    },
    {
      name: "Auto Scaling", h2: "Auto Scaling: more help in the rush",
      simple: "On sale day, Billu calls more helpers. At night he sends them home. If a helper gets sick, a new one comes. He never pays ten people to watch an empty shop.",
      tech: "An **Auto Scaling group** has a **minimum**, a **desired** and a **maximum** size. **Target tracking** holds a metric near a goal, such as 50% CPU. **Scheduled scaling** prepares for a known rush. It also **replaces** unhealthy instances and spreads them over zones. Servers must be **stateless**, since any one can disappear. Starting a server takes minutes, so scale early or use a ready-made AMI.",
      say: "I use target tracking on CPU or requests per target, and scheduled scaling before known peaks. Instances must be stateless, because the group can remove any of them.",
      draw: k => `
        ${k.line('ax', -430, -40, 430, -40, k.C.ink, 5)}${k.path('g', 'M-420,-70 C-280,-75 -200,-90 -120,-220 C-60,-310 60,-310 120,-220 C200,-90 280,-75 420,-70', k.C.terra, 9)}
        ${k.t('l', -420, -290, 'visitors', 's28 st ct')}${['morning', 'sale: 7 pm', 'night'].map((s, i) => k.t('t' + i, -330 + i * 330, 0, s, 's28 cd')).join('')}
        ${[0, 1, 2, 3, 4, 5, 6, 7].map(i => k.sym('s' + i, 'server', -368 + i * 105, 110, 76, 106, '')).join('')}
        ${k.seq('c', 0, 235, ['2 servers', '8 servers', '2 servers'], 's46')}
        ${k.pill('p1', -290, 315, 'min 2', k.C.card, 30)}${k.pill('p2', 0, 315, 'target: 50% CPU', k.C.lamber, 30)}${k.pill('p3', 290, 315, 'max 10', k.C.card, 30)}`,
      anim: a => { a.draw('ax', 0.4, 0.5); a.fin('l t0 t1 t2', 0.8); a.pop('s0 s1', 1.2); a.seq('c', 0, 1.4); a.pop('p1 p2 p3', 2, 0.15); a.draw('g', 3, 5); a.pop('s2 s3 s4 s5 s6 s7', 4, 0.2); a.seq('c', 1, 5); a.bump('c_1', 5.1, 1.2); [7, 6, 5, 4, 3, 2].forEach((n, i) => a.out('s' + n, 6.8 + i * 0.18)); a.seq('c', 2, 7.9); a.bump('c_2', 8, 1.15); }
    },
    {
      name: "Lambda", h2: "Lambda: code without a server",
      simple: "You take a taxi. You pay for the ride, not for the car. No ride, no cost. But for a journey of two days, a taxi is the wrong choice.",
      tech: "**Lambda** runs a function when an **event** arrives: an HTTP call through API Gateway, a file in S3, a message in SQS, or a schedule. It scales by itself and costs nothing when idle. Limits: **30 minutes** per run and up to **10 GB** of memory. A **cold start** adds delay after a quiet time. Many copies at once can use up **database connections**, so use **RDS Proxy**. Keep it stateless.",
      say: "Lambda suits short, event-driven work with uneven traffic. I watch the 30 minute limit, cold starts and database connections.",
      draw: k => `
        ${k.sym('e0', 'bucket', -360, -250, 90, 100, '')}${k.t('l0', -300, -245, 'new photo', 's28 st')}${k.sym('e1', 'queue', -350, -110, 150, 50, '')}${k.t('l1', -265, -102, 'message', 's28 st')}${k.sym('e2', 'bell', -360, 30, 80, 86, '')}${k.t('l2', -300, 40, 'every night', 's28 st')}
        ${[-230, -110, 10].map((y, i) => k.box('f' + i, 120, y - 45, 260, 90, k.in(250, y + 12, 'function', 's34'), k.C.focus)).join('')}
        ${k.arrow('a0', -140, -250, 110, -230)}${k.arrow('a1', -130, -110, 110, -110)}${k.arrow('a2', -120, 30, 110, 10)}
        ${k.t('z', 250, 110, 'no events: no cost', 's32 cg')}
        ${k.pill('p1', -270, 200, 'max 30 minutes', k.C.lterra, 30)}${k.pill('p2', 20, 200, 'cold start', k.C.lamber, 30)}${k.pill('p3', 285, 200, 'scales alone', k.C.lgreen, 30)}
        ${k.t('q', 0, 310, 'short jobs and uneven traffic: a great fit', 's34')}`,
      anim: a => { for (let i = 0; i < 3; i++) { const t = 0.5 + i * 1.5; a.pop('e' + i, t); a.fin('l' + i, t + 0.1); a.arr('a' + i, t + 0.5, 0.5); a.pop('f' + i, t + 1); } a.dim('f0 f1 f2', 5.6, 0.2); a.fin('z', 5.9); a.pop('p1', 7); a.pop('p2', 7.5); a.pop('p3', 8); a.fin('q', 8.9); }
    },
    {
      name: "Containers", h2: "Containers: ECR, ECS and Fargate",
      simple: "You pack your app and everything it needs in one box. The box runs the same way everywhere. Then you hand the box to a company, and they find a truck for it.",
      tech: "Build a **Docker image** and push it to **ECR**. In **ECS**, a **task definition** says which image, CPU, memory, variables and role to use. A **service** keeps the wanted number of **tasks** running behind the ALB. With **Fargate** there are no servers to manage. With the **EC2 launch type** you manage instances, which can be cheaper for large steady load. **EKS** is managed Kubernetes: more power, and more to learn.",
      say: "For most teams I choose ECS on Fargate: push the image to ECR, define a task, and let the service keep it running behind an ALB. EKS is for teams that need Kubernetes.",
      draw: k => `
        ${k.sym('l', 'laptop', -370, -190, 180, 114, 'your code')}${k.sym('c', 'crate', -120, -190, 130, 102, 'image')}${k.box('e', 60, -270, 170, 150, k.in(145, -180, 'ECR', 's40'), k.C.lpurple)}
        ${k.arrow('a1', -270, -190, -195, -190)}${k.arrow('a2', -45, -190, 52, -190)}${k.arrow('a3', 145, -110, 60, -25)}
        ${k.box('s', -330, -10, 660, 220, k.in(-190, 35, 'ECS service', 's32'), k.C.lblue)}
        ${[0, 1, 2].map(i => k.sym('t' + i, 'crate', -170 + i * 180, 120, 120, 95, '')).join('')}
        ${k.pill('w', 170, 25, 'keep 3 running', k.C.card, 26)}
        ${k.pill('p1', -200, 275, 'Fargate: no servers', k.C.lgreen, 30)}${k.pill('p2', 200, 275, 'EKS: Kubernetes', k.C.lamber, 30)}
        ${k.t('q', 0, 355, 'a box stops? ECS starts a new one', 's32 cg')}`,
      anim: a => { a.pop('l', 0.4); a.arr('a1', 1, 0.4); a.pop('c', 1.4); a.arr('a2', 2.1, 0.4); a.pop('e', 2.5); a.arr('a3', 3.4, 0.5); a.pop('s', 3.8); a.pop('w', 4.3); a.pop('t0 t1 t2', 4.7, 0.25); a.shake('t1', 6.2); a.dim('t1', 6.5, 0.1); a.fin('t1', 7.3); a.bump('t1', 7.4, 1.2); a.fin('q', 7.7); a.pop('p1', 8.6); a.pop('p2', 9.1); }
    },
    {
      name: "Choose", h2: "Which one, and at what price?",
      simple: "A taxi, a rented car, or a car you book for a year. The right choice depends on how often you drive.",
      tech: "**On-Demand**: full price, no promise, for unknown load. **Savings Plans** or **Reserved**: promise 1 or 3 years and pay much less, for steady load. **Spot**: spare capacity with up to 90% off, but AWS can take it back with a **2 minute** warning, for batch jobs and CI. Pick the service this way: short and event-driven is **Lambda**, a normal web app is **Fargate**, special software or full control is **EC2**.",
      say: "Steady base load goes on a Savings Plan, spikes on On-Demand, and interruptible jobs on Spot. I choose Lambda, Fargate or EC2 by run time, traffic shape and control.",
      draw: k => `
        ${[['short, by event', 'Lambda', k.C.focus], ['a normal web app', 'Fargate', k.C.lblue], ['full control', 'EC2', k.C.lgreen]].map(([q, s, c], i) => k.pill('q' + i, -230, -300 + i * 95, q, k.C.card, 34) + k.arrow('a' + i, -55, -300 + i * 95, 85, -300 + i * 95) + k.pill('s' + i, 240, -300 + i * 95, s, c, 36)).join('')}
        ${[['On-Demand', 240, k.C.lterra, 'unknown load'], ['Savings Plan', 140, k.C.lamber, 'steady load'], ['Spot', 45, k.C.lgreen, 'can be stopped']].map(([n, h, c, d], i) => `<g id="s${k.i}_b${i}" class="pp" opacity="0"><rect class="bx" x="${-390 + i * 290}" y="${245 - h}" width="200" height="${h}" rx="14" fill="${c}" stroke="${k.C.ink}" stroke-width="4"/>${k.in(-290 + i * 290, 285, n, 's32')}${k.in(-290 + i * 290, 322, d, 's24 cd')}</g>`).join('')}
        ${k.t('p', 60, 40, 'price', 's28 cd')}`,
      anim: a => { for (let i = 0; i < 3; i++) { a.pop('q' + i, 0.4 + i * 1.2); a.arr('a' + i, 0.8 + i * 1.2, 0.35); a.pop('s' + i, 1.1 + i * 1.2); } a.pop('b0', 4.8); a.fin('p', 5); a.pop('b1', 5.7); a.pop('b2', 6.6); a.shake('b2', 7.6); }
    }
  ],
  qa: [
    ["What does a health check do?", "It finds broken targets, so the load balancer stops sending them traffic."],
    ["Why must Auto Scaling servers be stateless?", "Any of them can be removed, so sessions and files must live somewhere else."],
    ["A job runs for 1 hour. Lambda?", "No, the limit is 30 minutes. Use Fargate or AWS Batch."],
    ["What is Fargate?", "A way to run containers on ECS or EKS without managing servers."],
    ["What suits Spot Instances?", "Work that can stop and start again, such as batch jobs and CI."]
  ]
});

BE.chapter({
  n: 4, title: "Storage and databases", lines: ["Storage", "and databases"],
  topics: [["S3", "classes", "presigned URL"], ["EBS and EFS", "RDS", "DynamoDB", "cache"]],
  example: "Running example: photos, orders and carts in Billu's shop",
  blurb: "S3 classes, presigned uploads, EBS and EFS, RDS, DynamoDB keys and caching.", lesson: "s3",
  covers: "S3 and storage classes, presigned URLs and multipart upload, EBS, EFS, RDS Multi-AZ and read replicas, DynamoDB keys, ElastiCache",
  intro: "Different things need different places. A photo, an order and a shopping cart should not live in the same store. This chapter shows where each one belongs, and why.",
  points: ["S3 and its price classes", "Uploads that skip your server", "Disk, shared folder or object store", "RDS: standby and read copies", "DynamoDB keys and caching"],
  scenes: [
    {
      name: "S3", h2: "S3: a huge store with labels",
      simple: "You hand over a box with a label. Later you show the label and get the box back. You never ask which shelf it was on. Boxes you rarely need go to a cheaper room far away.",
      tech: "**S3** stores **objects** in **buckets**, found by a **key**. It is designed for **eleven nines** of durability, because copies are kept in at least three zones. Classes: **Standard** (often used), **Infrequent Access** (cheap to keep, pay per read) and **Glacier** (archive, minutes to hours). **Lifecycle rules** move old objects by themselves. **Versioning** protects against overwriting and deleting. Reads after a write are **strongly consistent**.",
      say: "I store files in S3 and keep only the key in the database. Lifecycle rules move old objects to cheaper classes, and versioning protects against mistakes.",
      draw: k => `
        ${k.sym('b', 'bucket', -330, -190, 170, 190, '')}${k.t('k', -210, -200, 'photos/chai.jpg', 's32 st m')}${k.t('k2', -210, -155, 'the key is the label', 's28 st cd')}
        ${[['Standard', 'used often', 210, k.C.lterra], ['Infrequent', 'once a month', 125, k.C.lamber], ['Glacier', 'archive', 45, k.C.lblue]].map(([n, d, h, c], i) => `<g id="s${k.i}_c${i}" class="pp" opacity="0"><rect class="bx" x="${-400 + i * 290}" y="${190 - h}" width="220" height="${h}" rx="16" fill="${c}" stroke="${k.C.ink}" stroke-width="4"/>${k.in(-290 + i * 290, 232, n, 's34')}${k.in(-290 + i * 290, 270, d, 's26 cd')}</g>`).join('')}
        ${k.t('p', 330, 30, 'price to keep 1 GB', 's26 cd')}
        ${k.sym('d', 'doc', -290, -70, 70, 86, '')}
        ${k.t('e', 0, 345, 'a lifecycle rule moves old files by itself', 's34 cg')}`,
      anim: a => { a.pop('b', 0.4); a.fin('k', 1); a.fin('k2', 1.4); a.pop('c0', 2.6); a.pop('c1', 3.2); a.pop('c2', 3.8); a.fin('p', 4.2); a.pop('d', 5); a.mv('d', 5.8, 290, 80, 0.9); a.mv('d', 7.2, 580, 160, 0.9); a.fin('e', 8.4); }
    },
    {
      name: "Presigned URL", h2: "Uploads that skip your server",
      simple: "The office gives you a pass that opens one locker for five minutes. You put your parcel there yourself. Nobody in the office has to carry it.",
      tech: "The browser asks your API for permission. The API checks the user and returns a **presigned URL**, which is a normal S3 link with a signature and an expiry time. The browser then sends the file **straight to S3**. For big files use **multipart upload**: parts go in parallel, and only failed parts are sent again. A single PUT is limited to **5 GB**. When the file arrives, an **S3 event** can start a Lambda to resize it.",
      say: "My API only authorises the upload and returns a presigned URL. The file goes straight to S3, with multipart for large files, so my servers never carry the bytes.",
      draw: k => `
        ${k.sym('l', 'laptop', -340, -60, 210, 133, 'browser')}${k.sym('s', 'server', 30, -250, 100, 140, '')}${k.t('st', 100, -240, 'your API', 's28 st')}${k.sym('b', 'bucket', 340, -40, 160, 180, 'S3')}
        ${k.arrow('a1', -260, -150, -35, -245)}${k.arrow('a2', -35, -200, -230, -115, k.C.green, 6)}${k.arrow('a3', -210, -40, 240, -40, k.C.green, 10, 32)}
        ${k.t('t1', -250, -230, '1. may I?', 's28 ca')}${k.t('t2', -20, -130, '2. a pass for 5 minutes', 's28 st cg')}${k.t('t3', 10, 10, '3. the file goes straight', 's28')}
        ${k.cells('p', ['1', '2', '3', '4', '5'], -200, 90, 80, { fs: 36, fill: k.C.lamber })}${k.no('x', 0, 200, 22)}${k.t('t4', 40, 210, 'send only part 3 again', 's28 st ct')}
        ${k.t('e', 0, 320, '200 GB, and your server carried nothing', 's34 cg')}`,
      anim: a => { a.pop('l', 0.4); a.pop('s', 0.8); a.fin('st', 0.9); a.pop('b', 1.2); a.arr('a1', 2, 0.6); a.fin('t1', 2.1); a.arr('a2', 3.3, 0.6); a.fin('t2', 3.5); a.arr('a3', 4.8, 1); a.fin('t3', 5); a.pop('p_*', 6.2, 0.15); a.fill('p_0 p_1 p_3 p_4', 7.3, 'lgreen'); a.fill('p_2', 7.3, 'lterra'); a.pop('x', 7.5); a.fin('t4', 7.8); a.fill('p_2', 8.9, 'lgreen'); a.bump('p_2', 8.9, 1.2); a.out('x', 8.9); a.fin('e', 9.6); }
    },
    {
      name: "EBS and EFS", h2: "Disk, shared folder or object store?",
      simple: "EBS is the hard disk inside your laptop. EFS is the shared folder of the office. S3 is a store you reach by link from anywhere.",
      tech: "**EBS** is block storage for one instance, in **one AZ**. Use it for boot disks and databases, and make **snapshots** for backup. **EFS** is a network file system that **many instances in several zones** can mount together, and it grows by itself. **S3** is object storage reached by API, the cheapest and most scalable. **Instance store** is a very fast local disk, but its data is **lost** when the instance stops.",
      say: "One server needs a disk: EBS. Many servers share files: EFS. For uploads, images and backups I prefer S3.",
      draw: k => `
        ${[-300, 0, 300].map((x, i) => k.box('b' + i, x - 135, -290, 270, 440, k.in(x, -240, ['EBS', 'EFS', 'S3'][i], 's46') + k.in(x, 115, ['one disk', 'shared folder', 'object store'][i], 's30 cd'), [k.C.lamber, k.C.lgreen, k.C.lblue][i], 24)).join('')}
        ${k.sym('e1', 'server', -300, -130, 80, 112, '')}${k.line('l0', -300, -70, -300, -20, k.C.ink, 6)}${k.sym('e2', 'db', -300, 25, 80, 90, '')}
        ${[-70, 0, 70].map((x, i) => k.sym('f' + i, 'server', x, -130, 58, 82, '') + k.line('m' + i, x, -85, 0, -20, k.C.ink, 5)).join('')}${k.sym('fd', 'doc', 0, 25, 72, 88, '')}
        ${k.sym('g1', 'cloud', 300, -140, 150, 88, '')}${k.line('l1', 300, -95, 300, -40, k.C.ink, 6)}${k.sym('g2', 'bucket', 300, 20, 90, 100, '')}
        ${['one server, one zone', 'many servers, many zones', 'anyone with a link'].map((s, i) => k.pill('p' + i, -300 + i * 300, 210, s, k.C.card, 21)).join('')}
        ${k.t('e', 0, 315, 'uploads on one disk? the other servers cannot see them', 's32 ct')}`,
      anim: a => { a.pop('b0', 0.4); a.pop('e1', 0.9); a.draw('l0', 1.3, 0.3); a.pop('e2', 1.5); a.pop('p0', 2.1); a.pop('b1', 3); a.pop('f0 f1 f2', 3.5, 0.12); a.draw('m0 m1 m2', 4.1, 0.4); a.pop('fd', 4.4); a.pop('p1', 5); a.pop('b2', 5.9); a.pop('g1', 6.4); a.draw('l1', 6.8, 0.3); a.pop('g2', 7); a.pop('p2', 7.6); a.fin('e', 8.6); }
    },
    {
      name: "RDS", h2: "RDS: a standby is not a read copy",
      simple: "Multi-AZ is the spare tyre: you hope you never need it. Read replicas are extra cash counters: they serve customers every day.",
      tech: "**RDS** runs Postgres, MySQL and others, with backups and patching done for you. **Multi-AZ** keeps a **synchronous** standby in another zone and fails over by itself, usually within a minute or two. In the classic setup it serves no reads. **Read replicas** copy **asynchronously**, so they can lag, and they share the read load. **Aurora** keeps its storage in three zones, and its replicas can do both jobs. Neither replaces **backups**: a wrong DELETE is copied too.",
      say: "Multi-AZ is for availability, with a synchronous standby. Read replicas are for read traffic and can lag. I still need backups with point-in-time recovery.",
      draw: k => `
        ${k.sym('a', 'server', -370, -130, 90, 126, 'app')}${k.sym('p', 'db', -60, -130, 140, 156, 'primary')}${k.sym('s', 'db', 310, -240, 110, 122, 'standby')}${k.sym('r', 'db', 310, 30, 110, 122, 'read replica')}
        ${k.arrow('w', -300, -130, -145, -130, k.C.ink, 7)}${k.arrow('c1', 25, -160, 240, -230, k.C.green, 7)}${k.arrow('c2', 25, -95, 240, 10, k.C.focusD, 6)}
        ${k.t('t1', 100, -245, 'waits for the copy', 's26 cg')}${k.t('t2', 60, 40, 'a moment later', 's26 ca')}
        ${k.path('rd', 'M-370,10 C-300,170 80,190 235,70', k.C.blue, 7)}${k.t('t3', -170, 165, 'reads', 's28 cd')}
        ${k.no('x', -60, -130, 44)}${k.path('fo', 'M-330,-190 C-250,-340 80,-370 245,-275', k.C.green, 8)}${k.t('t4', -60, -355, 'failover', 's30 cg')}
        ${k.pill('p1', -220, 250, 'Multi-AZ: stay alive', k.C.lgreen, 30)}${k.pill('p2', 220, 250, 'replica: read more', k.C.lamber, 30)}
        ${k.t('e', 0, 340, 'and still keep backups', 's32 ct')}`,
      anim: a => { a.pop('a', 0.4); a.pop('p', 0.8); a.arr('w', 1.3, 0.5); a.pop('s', 2.2); a.arr('c1', 2.6, 0.6); a.fin('t1', 3); a.pop('r', 4); a.arr('c2', 4.4, 0.6); a.fin('t2', 4.8); a.draw('rd', 5.4, 0.8); a.fin('t3', 5.8); a.shake('p', 6.8); a.pop('x', 7.1); a.dim('w c1 t1', 7.3, 0.2); a.draw('fo', 7.7, 0.8); a.fin('t4', 8.1); a.bump('s', 8.5, 1.2); a.pop('p1', 9.2); a.pop('p2', 9.6); a.fin('e', 10.3); }
    },
    {
      name: "DynamoDB", h2: "DynamoDB: choose the key well",
      simple: "A post office sorts letters by postcode into many boxes. If everyone in the country had the same postcode, one box would overflow while the others stayed empty.",
      tech: "**DynamoDB** is a managed key-value and document store with very steady speed at any size. The **partition key** is hashed to choose where an item lives, so it needs **many different, evenly used values**. The optional **sort key** orders items inside a partition: `userId` + `orderDate` gives one user's orders by date. **Query** reads one partition and is cheap. **Scan** reads everything, so avoid it. A **GSI** supports another access pattern. There are no joins, so list your **queries first**.",
      say: "I start from the access patterns. A high-cardinality partition key avoids hot partitions, the sort key gives ordering, and a GSI serves other queries.",
      draw: k => `
        ${k.t('h1', -230, -325, 'key = status', 's34 ct')}${k.t('h2', 230, -325, 'key = userId', 's34 cg')}${k.line('v', 0, -350, 0, 130, k.C.depth, 4, true)}
        ${[0, 1, 2].map(i => k.box('a' + i, -420 + i * 135, -60, 120, 150, '', k.C.card, 14) + k.box('b' + i, 40 + i * 135, -60, 120, 150, '', k.C.card, 14)).join('')}
        ${[0, 1, 2, 3, 4, 5].map(i => k.dot('d' + i, -230, -270, k.C.terra, 17) + k.dot('e' + i, 235, -270, k.C.green, 17)).join('')}
        ${k.t('t1', -230, 130, 'one box is on fire', 's30 ct')}${k.t('t2', 235, 130, 'evenly spread', 's30 cg')}
        ${k.box('q', -400, 175, 800, 90, k.in(0, 230, 'userId = 42, sorted by orderDate', 's34 m'), k.C.lamber)}
        ${k.t('e', 0, 330, 'write down your queries first, then the keys', 's34')}`,
      anim: a => { a.fin('h1', 0.4); a.pop('a0 a1 a2', 0.7, 0.1); for (let i = 0; i < 6; i++) a.fly('d' + i, [[-230, -270], [-395 + (i % 3) * 35, 65 - Math.floor(i / 3) * 40]], 1.4 + i * 0.3, 0.45, true); a.fill('a0', 3.4, 'lterra'); a.shake('a0', 3.5); a.fin('t1', 3.7);
        a.show('v', 4.4); a.fin('h2', 4.6); a.pop('b0 b1 b2', 4.8, 0.1); for (let i = 0; i < 6; i++) a.fly('e' + i, [[235, -270], [75 + (i % 3) * 135 + (i > 2 ? 45 : 0), 60]], 5.4 + i * 0.3, 0.45, true); a.fill('b0 b1 b2', 7.4, 'lgreen'); a.fin('t2', 7.6); a.pop('q', 8.4); a.fin('e', 9.3); }
    },
    {
      name: "Cache", h2: "ElastiCache: keep hot things close",
      simple: "The shopkeeper keeps the best-selling biscuit on the counter. He does not walk to the store room for each customer.",
      tech: "**ElastiCache** is managed **Valkey, Redis OSS or Memcached** in memory, with answers in about a millisecond or less. The usual pattern is **cache-aside**: look in the cache, on a miss read the database, then store the value with a **TTL**. When the data changes, **delete the key**. Valkey and Redis also suit **sessions**, rate limits and leaderboards. Plan for a cache that is empty or down, so that the database is not flooded.",
      say: "I use cache-aside with a TTL and delete the key on writes. Sessions and rate limits also live there, which keeps my app servers stateless.",
      draw: k => `
        ${k.sym('a', 'server', -340, -90, 110, 154, 'app')}${k.sym('c', 'cache', 0, -230, 190, 148, 'cache')}${k.sym('d', 'db', 330, -30, 130, 145, 'database')}
        ${k.arrow('m1', -270, -140, -105, -215)}${k.no('x', -190, -240, 24)}${k.arrow('m2', -270, -60, 250, -30, k.C.terra, 6)}${k.arrow('m3', 265, -90, 100, -190, k.C.green, 6)}
        ${k.t('t1', 0, 10, 'miss: 20 ms', 's30 ct')}${k.t('t3', 260, -190, 'store it', 's28 cg')}
        ${k.dot('h', -270, -140, k.C.green, 18)}${k.pill('t2', -170, 105, 'next time: under 1 ms', k.C.lgreen, 32)}
        ${['sessions', 'rate limits', 'top sellers'].map((s, i) => k.pill('p' + i, -260 + i * 260, 220, s, k.C.lamber, 32)).join('')}
        ${k.t('e', 0, 325, 'data changed? delete the key', 's34 cg')}`,
      anim: a => { a.pop('a', 0.4); a.pop('c', 0.8); a.pop('d', 1.2); a.arr('m1', 2, 0.5); a.pop('x', 2.6); a.arr('m2', 3.3, 0.8); a.fin('t1', 3.8); a.arr('m3', 4.8, 0.6); a.fin('t3', 5.1); a.out('x', 5.8); a.fly('h', [[-270, -140], [-60, -220], [-270, -140]], 6, 0.35); a.pop('t2', 6.8); a.pop('p0 p1 p2', 7.8, 0.2); a.fin('e', 9); }
    }
  ],
  qa: [
    ["How do users upload big files safely?", "With a presigned URL and multipart upload, straight to S3."],
    ["Multi-AZ or read replica for more read traffic?", "Read replica. Multi-AZ is for failover."],
    ["Can two servers in different zones share one EBS volume?", "Not normally. Use EFS or S3."],
    ["What makes a bad DynamoDB partition key?", "Few values or uneven use, such as status or today's date."],
    ["Do replicas replace backups?", "No. A wrong delete is copied to the replicas."]
  ]
});

BE.chapter({
  n: 5, title: "Messages: services that do not wait", lines: ["Messages:", "nobody waits"],
  topics: [["SQS", "visibility", "dead letters"], ["SNS fan-out", "EventBridge", "Step Functions"]],
  example: "Running example: one order, many jobs",
  blurb: "SQS, visibility timeout, dead letters, SNS fan-out, EventBridge and Step Functions.", lesson: "messaging",
  covers: "SQS, visibility timeout and idempotency, dead-letter queues, SNS fan-out, EventBridge, Kinesis, Step Functions and sagas",
  intro: "When a customer pays, the shop must send an email, update stock and create an invoice. If all of that happens while the customer waits, the shop is slow and easy to break. Messages fix this.",
  points: ["A queue between two services", "Why a message can arrive twice", "What to do with messages that always fail", "One event, many listeners", "Long flows with steps"],
  scenes: [
    {
      name: "SQS", h2: "SQS: a queue between two services",
      simple: "The waiter puts the order slip on a rail and goes to the next table. The cook takes slips one by one. On a busy night the rail gets longer, but no order is lost.",
      tech: "**SQS** keeps messages until a consumer handles and **deletes** them. The producer does not wait, so a slow or broken consumer does not stop it. Workers can scale with the **queue length**. **Standard** queues have nearly unlimited throughput, deliver **at least once**, and keep the order only roughly. **FIFO** queues keep the order inside a group and remove duplicates, with lower throughput. Messages stay for 4 days by default, and up to 14.",
      say: "I put SQS between the API and slow work. The API answers at once, spikes wait in the queue, and workers scale by queue length.",
      draw: k => `
        ${k.sym('a', 'server', -380, -130, 100, 140, 'API')}${k.box('q', -240, -190, 430, 120, '', k.C.card, 60)}${k.t('qt', -25, -215, 'SQS', 's34')}
        ${[0, 1, 2, 3, 4].map(i => k.dot('m' + i, -330, -130, k.C.amber, 22)).join('')}
        ${[0, 1].map(i => k.sym('w' + i, 'server', 340, -230 + i * 190, 90, 126, '')).join('')}${k.t('wt', 340, 60, 'workers', 's28')}
        ${k.pill('r', -330, 60, 'reply: 50 ms', k.C.lgreen, 30)}
        ${k.pill('p1', -210, 190, 'standard: fast, may repeat', k.C.lamber, 28)}${k.pill('p2', 220, 190, 'FIFO: exact order', k.C.lblue, 28)}
        ${k.t('e', 0, 305, 'busy night? the queue gets longer, nothing is lost', 's32 cg')}`,
      anim: a => { a.pop('a', 0.4); a.pop('q', 0.8); a.fin('qt', 1); a.pop('w0', 1.4); a.fin('wt', 1.6); for (let i = 0; i < 5; i++) a.fly('m' + i, [[-330, -130], [135 - i * 80, -130]], 2.2 + i * 0.35, 0.6, true); a.pop('r', 3); a.pop('w1', 4.9);
        [[0, -230], [1, -40], [2, -230], [3, -40]].forEach(([m, y], i) => a.fly('m' + m, [[135 - m * 80, -130], [330, y]], 5.6 + i * 0.6, 0.5)); a.pop('p1', 8.4); a.pop('p2', 8.9); a.fin('e', 9.7); }
    },
    {
      name: "Visibility", h2: "Why a message can arrive twice",
      simple: "You take a slip, and a 30 second timer starts. If you are not finished in time, the slip goes back on the rail, and another cook starts the same dish.",
      tech: "When a worker receives a message, it becomes hidden for the **visibility timeout** (30 seconds by default). If the worker does not **delete** it in time, it appears again. So set the timeout **well above** the usual processing time, or extend it while working. A worker can also crash after the work but before the delete. That is why every consumer must be **idempotent**: handling the same message twice has the same effect as once, for example by storing the message ID.",
      say: "SQS is at least once, so I make consumers idempotent and set the visibility timeout above the processing time.",
      draw: k => `
        ${k.box('q', -440, -230, 240, 130, k.in(-320, -255, '', 's28'), k.C.card, 60)}${k.t('qt', -320, -255, 'queue', 's30')}
        ${k.sym('w1', 'server', 20, -230, 90, 126, '')}${k.t('t1', 85, -220, 'worker 1: needs 60 s', 's30 st')}${k.sym('w2', 'server', 20, 10, 90, 126, '')}${k.t('t2', 85, 20, 'worker 2: takes it too', 's30 st ct')}
        ${k.dot('m', -320, -165, k.C.amber, 26)}${k.dot('n', -320, -165, k.C.amber, 26)}
        <g id="s${k.i}_b" class="pp" opacity="0"><rect x="85" y="-195" width="330" height="36" rx="18" fill="${k.C.card}" stroke="${k.C.ink}" stroke-width="4"/></g><g id="s${k.i}_f" opacity="0"><rect class="bx" x="89" y="-191" width="4" height="28" rx="14" fill="${k.C.terra}"/></g>
        ${k.t('t3', 250, -115, '30 s timer', 's28 cd')}
        ${k.pill('p1', -230, 165, 'timer longer than the work', k.C.lgreen, 27)}${k.pill('p2', 235, 165, 'remember the message ID', k.C.lamber, 27)}
        ${k.t('e', 0, 280, 'twice must feel like once: idempotent', 's36 cg')}`,
      anim: a => { a.pop('q', 0.4); a.fin('qt', 0.5); a.pop('w1', 0.9); a.fin('t1', 1); a.pop('w2', 1.3); a.fly('m', [[-320, -165], [10, -230]], 2, 0.7, true); a.pop('b', 2.8); a.fin('f t3', 2.9); a.grow('f', 3, { width: 322 }, 2.4); a.shake('b', 5.4); a.fly('n', [[10, -200], [-320, -165]], 5.7, 0.5, true); a.fly('n', [[-320, -165], [10, 10]], 6.5, 0.7, true); a.fin('t2', 7.2); a.pop('p1', 8); a.pop('p2', 8.5); a.fin('e', 9.3); }
    },
    {
      name: "Dead letters", h2: "Dead-letter queue: the problem tray",
      simple: "One slip cannot be read. The cook tries three times, then puts it in a tray for the manager and goes on. Otherwise the kitchen would stop because of one bad slip.",
      tech: "A **poison message** fails each time, for example because of bad data. Set **maxReceiveCount**, such as 3 or 5. After that SQS moves the message to a **dead-letter queue**. Put a CloudWatch **alarm** on that queue, look at the messages, fix the bug, and send them back with **redrive**. For errors that may pass, such as a timeout of another service, wait longer between tries: **exponential backoff** with some **jitter**.",
      say: "After a few failed attempts the message moves to a dead-letter queue with an alarm. I fix the cause and redrive, so one bad message never blocks the rest.",
      draw: k => `
        ${k.box('q', -440, -210, 260, 130, '', k.C.card, 60)}${k.t('qt', -310, -235, 'queue', 's30')}${k.sym('w', 'server', 130, -145, 110, 154, 'worker')}
        ${k.seq('c', -70, -220, ['try 1', 'try 2', 'try 3'], 's40 ct')}
        ${k.no('x', 210, -210, 30)}
        ${k.box('d', -440, 60, 420, 130, k.in(-190, 135, 'dead-letter queue', 's32'), k.C.lterra, 60)}${k.sym('b', 'bell', 80, 120, 80, 86, '')}${k.t('bt', 140, 130, 'alarm: please look', 's30 st')}
        ${k.dot('m', -310, -145, k.C.terra, 26)}${k.dot('g1', -310, -145, k.C.green, 22)}${k.dot('g2', -310, -145, k.C.green, 22)}
        ${k.t('e', 0, 300, 'one bad message must not stop the others', 's34 cg')}`,
      anim: a => { a.pop('q', 0.4); a.fin('qt', 0.5); a.pop('w', 0.8); for (let i = 0; i < 3; i++) { const t = 1.5 + i * 1.5; a.seq('c', i, t); a.fly('m', [[-310, -145], [120, -145], [-310, -145]], t, 0.6, true); a.pop('x', t + 0.6); a.out('x', t + 1.1); } a.pop('d', 6); a.fly('m', [[-310, -145], [-385, 125]], 6.5, 0.7, true); a.pop('b', 7.4); a.fin('bt', 7.6); a.shake('b', 7.8); a.fly('g1', [[-310, -145], [120, -145]], 8.6, 0.5); a.fly('g2', [[-310, -145], [120, -145]], 9.1, 0.5); a.fin('e', 9.8); }
    },
    {
      name: "SNS fan-out", h2: "SNS and SQS: one event, many listeners",
      simple: "The head teacher makes one announcement. Each class writes it in its own notebook. If one class is on a trip, it reads the notebook later.",
      tech: "**SNS** is publish and subscribe: one message goes to **all** subscribers at once. SNS itself does not store it for slow ones. So connect it to **one SQS queue per service**. This is called **fan-out**. Email can be down for an hour while stock and billing continue, and its queue waits. To add analytics later, add a new queue. The order service does not change. **Filter policies** send only matching messages to a queue.",
      say: "I publish the event once to SNS and give each consumer its own SQS queue, so consumers fail and scale independently.",
      draw: k => `
        ${k.sym('o', 'server', -390, -50, 90, 126, 'orders')}${k.box('s', -240, -110, 160, 130, k.in(-160, -32, 'SNS', 's46'), k.C.focus)}${k.arrow('a', -335, -50, -250, -50)}
        ${['email', 'stock', 'billing'].map((n, i) => { const y = -250 + i * 165; return k.arrow('b' + i, -72, -45, 45, y) + k.sym('q' + i, 'queue', 150, y, 190, 64, '') + k.sym('w' + i, 'server', 330, y, 70, 98, '') + k.t('t' + i, 380, y + 10, n, 's28 st'); }).join('')}
        ${[0, 1, 2].map(i => k.dot('d' + i, -160, -45, k.C.green, 17)).join('')}${k.no('x', 330, -250, 30)}
        ${k.pill('p1', -210, 215, 'SNS: tell everyone', k.C.focus, 30)}${k.pill('p2', 210, 215, 'SQS: keep it safe', k.C.lgreen, 30)}
        ${k.t('e', 0, 315, 'email is down? its messages wait, the rest goes on', 's32 cg')}`,
      anim: a => { a.pop('o', 0.4); a.arr('a', 0.9, 0.4); a.pop('s', 1.2); for (let i = 0; i < 3; i++) { a.arr('b' + i, 1.9 + i * 0.25, 0.4); a.pop('q' + i + ' w' + i, 2.3 + i * 0.25); a.fin('t' + i, 2.5 + i * 0.25); }
        a.shake('w0', 3.7); a.pop('x', 4); for (let i = 0; i < 3; i++) a.fly('d' + i, i ? [[-160, -45], [150, -250 + i * 165], [320, -250 + i * 165]] : [[-160, -45], [150, -250]], 4.8, 0.7, !i); a.bump('w1 w2', 6.2, 1.15); a.pop('p1', 7.2); a.pop('p2', 7.7); a.fin('e', 8.6); }
    },
    {
      name: "Which one", h2: "SQS, SNS, EventBridge or Kinesis?",
      simple: "A letter for one person, an announcement for all, a secretary who sorts the post by rules, or a river of data that many people can read again.",
      tech: "**SQS**: one job, one worker, stored until done. **SNS**: push one message to many at once. **EventBridge**: an event bus with **rules** on the content, many AWS and partner sources, and schedules. **Kinesis Data Streams**: an ordered stream that keeps records (24 hours by default), so several consumers can read and **replay** it, for clicks, logs and live analytics. Kafka (**MSK**) is similar.",
      say: "Work to be done goes to SQS, notifications to SNS, content-based routing to EventBridge, and ordered high-volume streams that need replay to Kinesis.",
      draw: k => [['one job, one worker', 'SQS', k.C.lgreen], ['tell many at once', 'SNS', k.C.focus], ['route by rules', 'EventBridge', k.C.lpurple], ['a stream to replay', 'Kinesis', k.C.lblue]].map(([q, s, c], i) => k.pill('q' + i, -230, -270 + i * 130, q, k.C.card, 34) + k.arrow('a' + i, -10, -270 + i * 130, 95, -270 + i * 130) + k.pill('s' + i, 265, -270 + i * 130, s, c, 38)).join('') + k.t('e', 0, 280, 'ask: who reads it, how many times?', 's36 cg'),
      anim: a => { for (let i = 0; i < 4; i++) { a.pop('q' + i, 0.5 + i * 1.5); a.arr('a' + i, 1 + i * 1.5, 0.4); a.pop('s' + i, 1.4 + i * 1.5); } a.fin('e', 7.4); }
    },
    {
      name: "Step Functions", h2: "Step Functions: a plan with steps",
      simple: "Buying a trip has steps: pay, book the flight, book the hotel. If the hotel is full, cancel the flight and give the money back. Someone must hold the plan.",
      tech: "**Step Functions** runs a **state machine**: steps in order or in parallel, with waiting, retries and error paths, and you can see where each run is. For work over several services there is no single database transaction, so use a **saga**: each step has a **compensating action** that undoes it. It can wait for hours or days, for example for a person to approve. This also gets around the 30 minute limit of a single Lambda.",
      say: "For a multi-step flow I use Step Functions as a saga: each step has a compensating action, with retries and a clear history of every run.",
      draw: k => `
        ${['pay', 'book flight', 'book hotel'].map((s, i) => k.box('b' + i, -430 + i * 300, -250, 240, 110, k.in(-310 + i * 300, -182, s, 's36'), k.C.card)).join('')}
        ${k.arrow('a0', -185, -195, -138, -195)}${k.arrow('a1', 115, -195, 162, -195)}
        ${k.ok('o0', -205, -255, 26)}${k.ok('o1', 95, -255, 26)}${k.no('x', 395, -255, 26)}
        ${['refund', 'cancel flight'].map((s, i) => k.box('c' + i, -430 + i * 300, 20, 240, 110, k.in(-310 + i * 300, 88, s, 's36'), k.C.lterra)).join('')}
        ${k.path('r0', 'M290,-130 C290,75 230,75 125,75', k.C.terra, 7)}${k.arrow('r1', -135, 75, -183, 75, k.C.terra, 7)}
        ${k.t('t', 330, 40, 'full!', 's34 ct')}
        ${k.pill('p1', -220, 225, 'forward: do the step', k.C.lgreen, 30)}${k.pill('p2', 220, 225, 'back: undo the step', k.C.lterra, 30)}
        ${k.t('e', 0, 325, 'this pattern is called a saga', 's34')}`,
      anim: a => { a.pop('b0 b1 b2', 0.4, 0.15); a.arr('a0 a1', 1.1, 0.4); a.fill('b0', 2, 'lgreen'); a.pop('o0', 2.1); a.fill('b1', 3.1, 'lgreen'); a.pop('o1', 3.2); a.fill('b2', 4.2, 'lterra'); a.pop('x', 4.3); a.shake('b2', 4.4); a.fin('t', 4.7); a.draw('r0', 5.3, 0.8); a.pop('c1', 6); a.dim('o1', 6.3, 0.2); a.arr('r1', 6.8, 0.4); a.pop('c0', 7.1); a.dim('o0', 7.4, 0.2); a.pop('p1', 8.2); a.pop('p2', 8.7); a.fin('e', 9.5); }
    }
  ],
  qa: [
    ["Why does a message sometimes arrive twice?", "The visibility timeout ended before it was deleted, or the worker crashed before the delete."],
    ["What does idempotent mean?", "Doing it twice has the same result as doing it once."],
    ["One event, three services. What do you use?", "SNS with one SQS queue per service."],
    ["Where do messages go that always fail?", "To a dead-letter queue, with an alarm on it."],
    ["When is Kinesis better than SQS?", "When you need an ordered stream that several consumers can read and replay."]
  ]
});

BE.chapter({
  n: 6, title: "Ship it, watch it, put it together", lines: ["Ship it,", "watch it, join it"],
  topics: [["CI/CD", "blue and green", "monitoring"], ["secrets", "cost", "full design"]],
  example: "Running example: a new version of Billu's shop on a Friday",
  blurb: "CI/CD, blue/green, CloudWatch and CloudTrail, secrets, cost, and the full design.", lesson: "cloudwatch",
  covers: "CodePipeline, CodeBuild, CodeDeploy, blue/green and canary, CloudWatch, CloudTrail, Secrets Manager, cost control, three-tier architecture",
  intro: "You know the parts. Now you release code safely, notice problems early, keep the bill small, and join everything into one design you can draw in an interview.",
  points: ["A pipeline from Git to production", "Releases you can undo", "CloudWatch and CloudTrail", "Secrets and cost", "The full three-tier picture"],
  scenes: [
    {
      name: "Pipeline", h2: "CI/CD: from Git to production",
      simple: "A factory line. The code goes in at one end. It is tested, packed and delivered at the other end. If a test fails, the line stops, and customers notice nothing.",
      tech: "**CodePipeline** connects the stages. **CodeBuild** installs, runs tests and builds, for example a Docker image that goes to **ECR**. **CodeDeploy** releases it to EC2, ECS or Lambda. Many teams use **GitHub Actions** for the build and log in to AWS with **OIDC** and an IAM role, so no keys are stored. Describe the infrastructure as code with **CloudFormation**, **CDK** or **Terraform**, so each environment is the same.",
      say: "Every push is tested and built once into an image. The same image goes to staging and then production. The pipeline uses OIDC, so there are no long-term AWS keys.",
      draw: k => `
        ${[['push', 'Git', k.C.card], ['build', 'CodeBuild', k.C.lamber], ['deploy', 'CodeDeploy', k.C.lblue]].map(([s, n, c], i) => k.box('b' + i, -440 + i * 310, -210, 250, 160, k.in(-315 + i * 310, -135, s, 's46') + k.in(-315 + i * 310, -85, n, 's28 cd'), c)).join('')}
        ${k.arrow('a0', -180, -130, -138, -130)}${k.arrow('a1', 130, -130, 172, -130)}
        ${k.box('p', -440, -290, 870, 56, k.in(0, -252, 'CodePipeline', 's28'), k.C.lpurple, 28)}
        ${k.sym('c', 'crate', -315, 60, 110, 86, '')}${k.pill('t', -5, 60, 'tests', k.C.card, 32)}${k.sym('s', 'server', 305, 60, 90, 126, '')}
        ${k.no('x', 60, 25, 24)}${k.ok('o', 60, 25, 24)}
        ${k.t('m', 0, 170, 'red test: the line stops', 's30 ct')}
        ${k.pill('r1', -200, 250, 'GitHub Actions + OIDC', k.C.lgreen, 28)}${k.pill('r2', 230, 250, 'infrastructure as code', k.C.lamber, 28)}
        ${k.t('e', 0, 345, 'build once, release the same image everywhere', 's32 cg')}`,
      anim: a => { a.pop('p', 0.4); a.pop('b0', 0.8); a.arr('a0', 1.3, 0.3); a.pop('b1', 1.6); a.arr('a1', 2.1, 0.3); a.pop('b2', 2.4); a.pop('c', 3.1); a.pop('t', 3.4); a.mv('c', 4, 180, 0, 0.7); a.pop('x', 4.8); a.fin('m', 4.9); a.shake('c', 5); a.mv('c', 5.8, 0, 0, 0.6); a.out('x m', 6.4); a.mv('c', 6.9, 180, 0, 0.6); a.pop('o', 7.6); a.pop('s', 7.9); a.mv('c', 8.1, 500, 0, 0.9); a.bump('s', 9); a.pop('r1', 9.4); a.pop('r2', 9.8); a.fin('e', 10.5); }
    },
    {
      name: "Blue and green", h2: "A release you can undo in seconds",
      simple: "Open a second kitchen with the new menu and test it. Then turn the sign at the door. If the food is bad, turn the sign back.",
      tech: "**Blue/green**: the old version (blue) keeps running next to the new one (green). Traffic switches, and going back is quick. **Canary**: send 5 or 10% first, watch, then the rest. **Rolling**: replace a few servers at a time, with no extra cost but a slower way back. CodeDeploy can **roll back by itself** when a **CloudWatch alarm** fires. Database changes must work with **both** versions: add first, remove later.",
      say: "I use blue/green or canary with an alarm that triggers automatic rollback. Schema changes are backward compatible, so old and new code can run together.",
      draw: k => `
        ${k.sym('u', 'user', -390, -100, 90, 108, 'visitors')}${k.sym('l', 'lb', -150, -100, 180, 101, '')}
        ${k.box('b', 60, -290, 360, 170, k.in(290, -190, 'blue: v1', 's36'), k.C.lblue)}${k.sym('b1', 'server', 130, -205, 80, 112, '')}${k.box('g', 60, -60, 360, 170, k.in(290, 40, 'green: v2', 's36'), k.C.lgreen)}${k.sym('g1', 'server', 130, 25, 80, 112, '')}
        ${k.arrow('ab', -55, -120, 50, -200, k.C.blue, 9, 28)}${k.arrow('ag', -55, -80, 50, 10, k.C.green, 9, 28)}
        ${k.line('ln', -335, -100, -250, -100, k.C.ink, 7)}
        ${k.seq('p', -150, 10, ['100% to v1', '10% to v2', '100% to v2'], 's36')}
        ${k.sym('al', 'bell', -330, 200, 80, 86, '')}${k.t('at', -270, 210, 'errors go up? go back to blue', 's30 st ct')}
        ${k.t('e', 0, 330, 'the database must work with both versions', 's32 cg')}`,
      anim: a => { a.pop('u l', 0.4, 0.15); a.draw('ln', 0.8, 0.3); a.pop('b b1', 1.2, 0.1); a.arr('ab', 1.8, 0.4); a.seq('p', 0, 2.2); a.pop('g g1', 3.2, 0.1); a.seq('p', 1, 4.6); a.arr('ag', 4.6, 0.5); a.seq('p', 2, 6.2); a.dim('ab b b1', 6.3, 0.35); a.bump('g1', 6.6); a.pop('al', 7.6); a.shake('al', 8); a.fin('at', 8); a.fin('e', 9.2); }
    },
    {
      name: "Monitoring", h2: "CloudWatch and CloudTrail",
      simple: "CloudWatch is the heart monitor in a hospital. CloudTrail is the visitor book at the door: who came, when, and what they did.",
      tech: "**CloudWatch** collects **metrics** (CPU, errors, latency), **logs**, **dashboards** and **alarms**. Alarm on what users feel: error rate and p95 latency, not only CPU. **CloudTrail** records **who called which API**, when and from where. Event history keeps 90 days, so create a **trail** to S3 for longer. **X-Ray** follows one request through many services. **AWS Config** shows how a resource changed over time.",
      say: "CloudWatch tells me how the system feels, and CloudTrail tells me who did what. My alarms are on error rate and p95 latency, because users feel those.",
      draw: k => `
        ${k.box('a', -440, -290, 420, 330, k.in(-230, -240, 'CloudWatch', 's38'), k.C.lgreen)}${k.path('h', 'M-410,-90 H-330 L-305,-150 L-270,-20 L-240,-90 H-190 L-165,-170 L-130,-10 L-100,-90 H-50', k.C.terra, 8)}${k.t('at', -230, 20, 'how is it?', 's30 ns cd')}
        ${k.box('b', 20, -290, 420, 330, k.in(230, -240, 'CloudTrail', 's38'), k.C.lamber)}${['09:01  ravi  login', '09:04  ravi  delete', '09:10  ci  deploy'].map((s, i) => k.t('r' + i, 45, -170 + i * 60, s, 's30 st m ns')).join('')}${k.t('bt', 230, 20, 'who did it?', 's30 ns cd')}
        ${k.sym('n', 'bell', -330, 150, 90, 96, '')}${k.t('nt', -265, 160, 'alarm: errors above 1%', 's32 st')}
        ${k.t('q', 0, 260, 'who deleted the security group? CloudTrail', 's34')}${k.t('e', 0, 335, 'alarm on what users feel', 's34 cg')}`,
      anim: a => { a.pop('a', 0.4); a.draw('h', 1, 2); a.fin('at', 2.6); a.pop('n', 3.4); a.shake('n', 3.9); a.fin('nt', 3.9); a.pop('b', 5); a.fin('r0', 5.5); a.fin('r1', 6); a.fin('r2', 6.5); a.fin('bt', 7); a.fin('q', 7.8); a.bump('r1', 8.2, 1.1); a.fin('e', 9); }
    },
    {
      name: "Secrets and cost", h2: "Keep secrets safe and the bill small",
      simple: "Do not write the locker code on the wall, and switch off the lights when you leave the room.",
      tech: "Keep passwords in **Secrets Manager** (it can rotate them) or **Parameter Store**, and let the app read them with its role. **KMS** holds the encryption keys. For cost, set a **budget** alarm on day one. The usual surprises are **NAT gateway** traffic, idle load balancers and databases, old snapshots, logs kept for ever, and data sent between zones or to the internet. Use tags to see which team spends what, and turn off test environments at night.",
      say: "Secrets live in Secrets Manager and are read through an IAM role. For cost I start with budgets and tags, then right-size, use Savings Plans and remove idle resources.",
      draw: k => `
        ${k.box('c', -440, -290, 330, 130, k.in(-275, -215, 'password in Git', 's34'), k.C.lterra)}${k.no('x', -120, -290, 30)}
        ${k.box('s', 90, -290, 340, 130, k.in(272, -214, 'Secrets Manager', 's32'), k.C.lgreen)}${k.sym('l', 'lock', 120, -290, 60, 80, '')}${k.arrow('a', -95, -225, 80, -225, k.C.green, 8, 28)}
        ${k.t('b', -440, -90, 'where the money goes', 's30 st cd')}
        ${[['NAT traffic', 330], ['idle database', 260], ['old snapshots', 170], ['endless logs', 120]].map(([n, w], i) => k.t('t' + i, -440, -28 + i * 66, n, 's30 st') + `<g id="s${k.i}_b${i}" opacity="0"><rect class="bx" x="-200" y="${-60 + i * 66}" width="${w}" height="44" rx="10" fill="${k.C.focus}" stroke="${k.C.ink}" stroke-width="4"/></g>`).join('')}
        ${k.sym('n', 'bell', 330, 50, 100, 107, 'budget alarm', 's30')}
        ${k.t('e', 0, 300, 'set a budget alarm on the first day', 's36 cg')}`,
      anim: a => { a.pop('c', 0.4); a.pop('x', 1); a.pop('s l', 1.9, 0.1); a.arr('a', 2.4, 0.6); a.fin('b', 3.6); for (let i = 0; i < 4; i++) { a.fin('t' + i + ' b' + i, 4 + i * 0.6); } a.pop('n', 6.6); a.shake('n', 7.1); [0, 1, 2, 3].forEach((i, x) => { a.grow('b' + i, 7.6 + x * 0.15, { width: 50 }, 0.8); a.fill('b' + i, 7.8 + x * 0.15, 'lgreen'); }); a.fin('e', 9); }
    },
    {
      name: "Full design", h2: "The whole shop in one picture",
      simple: "Follow one visitor from the street to the safe. Only the front door faces the street, there are two of everything important, and slow work goes to the back room.",
      tech: "The path: **Route 53**, then **CloudFront** (with WAF), the **ALB** in public subnets, app tasks on **Fargate** in private subnets over **two zones**, and **RDS Multi-AZ**. Static files come from **S3**. **ElastiCache** holds sessions and hot data. Slow work goes to **SQS** and workers. Security groups are chained, secrets come from Secrets Manager, and CloudWatch watches all of it. Draw it in this order, and explain **why** each part is there.",
      say: "Users reach CloudFront, then an ALB. The app runs in private subnets across two zones, with RDS Multi-AZ, a cache for hot data and SQS for slow work. Each layer accepts traffic only from the one before it.",
      draw: k => `
        ${k.sym('u', 'user', -430, -150, 70, 84, '')}${k.sym('c', 'edge', -290, -150, 100, 100, 'CDN', 's24')}${k.sym('s3', 'bucket', -290, 60, 80, 90, 'files', 's24')}
        ${k.box('v', -190, -330, 640, 490, '', k.C.lblue, 26)}${k.t('vt', -170, -295, 'VPC, two zones', 's24 st')}
        ${k.sym('l', 'lb', -90, -150, 130, 73, 'ALB', 's24')}
        ${k.sym('a1', 'pod', 90, -230, 90, 90, '')}${k.sym('a2', 'pod', 90, -80, 90, 90, 'app', 's24')}
        ${k.sym('r', 'cache', 280, -245, 100, 78, 'cache', 's24')}${k.sym('d', 'db', 260, -70, 84, 94, 'primary', 's24')}${k.sym('d2', 'db', 385, -70, 84, 94, 'standby', 's24')}
        ${k.sym('q', 'queue', 90, 95, 140, 47, '')}${k.sym('w', 'pod', 280, 95, 80, 80, '')}${k.t('wt', 330, 105, 'worker', 's24 st')}
        ${k.line('l1', -390, -150, -345, -150, k.C.ink, 5)}${k.line('l2', -235, -150, -160, -150, k.C.ink, 5)}${k.line('l3', -290, -65, -290, 10, k.C.ink, 5)}${k.line('l4', -22, -160, 42, -225, k.C.ink, 5)}${k.line('l5', -22, -140, 42, -90, k.C.ink, 5)}${k.line('l6', 138, -230, 225, -240, k.C.ink, 5)}${k.line('l7', 138, -80, 212, -75, k.C.ink, 5)}${k.line('l8', 305, -70, 340, -70, k.C.green, 7)}${k.line('l9', 90, 5, 90, 68, k.C.ink, 5)}${k.line('l10', 162, 95, 238, 95, k.C.ink, 5)}
        ${k.dot('x', -430, -150, k.C.terra, 16)}${k.dot('y', 90, -80, k.C.amber, 16)}
        ${k.pill('p1', -290, 230, 'two of everything', k.C.lgreen, 27)}${k.pill('p2', 5, 230, 'private inside', k.C.lamber, 27)}${k.pill('p3', 295, 230, 'slow work waits', k.C.lpurple, 27)}
        ${k.t('e', 0, 325, 'draw it in this order and explain each part', 's32 cg')}`,
      anim: a => { a.pop('u', 0.3); a.draw('l1', 0.6, 0.2); a.pop('c', 0.8); a.draw('l3', 1.2, 0.2); a.pop('s3', 1.4); a.pop('v', 2); a.fin('vt', 2.2); a.draw('l2', 2.4, 0.2); a.pop('l', 2.6); a.draw('l4 l5', 3.1, 0.3); a.pop('a1 a2', 3.4, 0.1); a.draw('l7', 4, 0.2); a.pop('d', 4.2); a.draw('l8', 4.6, 0.2); a.pop('d2', 4.8); a.draw('l6', 5.2, 0.2); a.pop('r', 5.4); a.draw('l9', 5.9, 0.2); a.pop('q', 6.1); a.draw('l10', 6.5, 0.2); a.pop('w', 6.7); a.fin('wt', 6.8);
        a.fly('x', [[-430, -150], [-290, -150], [-90, -150], [90, -80], [260, -70]], 7.4, 0.45); a.fly('y', [[90, -80], [90, 95], [280, 95]], 9, 0.5); a.pop('p1', 9.8); a.pop('p2', 10.2); a.pop('p3', 10.6); a.fin('e', 11.2); }
    }
  ],
  qa: [
    ["Which service actually releases the build to servers?", "CodeDeploy. CodeBuild builds and tests, and CodePipeline connects the steps."],
    ["Blue/green or rolling: which one goes back faster?", "Blue/green, because the old version is still running."],
    ["Who deleted the security group? Where do you look?", "In CloudTrail."],
    ["Where does the database password live?", "In Secrets Manager or Parameter Store, read through an IAM role."],
    ["Name the path of a request in a three-tier AWS app.", "Route 53, CloudFront, ALB, app in private subnets, then cache and RDS."]
  ]
});
