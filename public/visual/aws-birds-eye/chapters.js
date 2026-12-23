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

BE.chapter({
  n: 7, title: "Keep the wrong people out", lines: ["Keep the wrong", "people out"],
  topics: [["temporary keys", "KMS", "WAF and Shield"], ["Cognito", "many accounts", "find problems"]],
  example: "Running example: a stranger tries every door of Billu's shop",
  blurb: "Temporary keys instead of passwords, KMS and envelope encryption, WAF and Shield, Cognito, many accounts with SCPs, and the services that find problems.", lesson: "kms",
  covers: "IAM roles and STS temporary credentials, cross-account access, IAM Identity Center, KMS keys and envelope encryption, SSE-S3 and SSE-KMS, AWS WAF, Shield and Shield Advanced, Cognito user pools and identity pools, AWS Organizations and service control policies, GuardDuty, Inspector, Macie, Security Hub and AWS Config",
  intro: "Security is the first pillar in the exam and in real life. The rule behind every answer is the same: give as little as possible, for as short as possible, and write down everything.",
  points: ["Why a key in the code is the worst idea", "How one key protects a million files", "Three guards in front of the shop", "Who logs in: a customer or a worker?", "Eight services that sound alike"],
  scenes: [
    {
      name: "Temporary keys", h2: "Temporary keys instead of passwords",
      simple: "A hotel does not give you a metal key for life. You get a card that opens your room until Sunday. If you lose it, it is worthless on Monday.",
      tech: "An **IAM role** has permissions but no password. Whoever is **trusted** may take it and gets **temporary** credentials from **STS**, valid from 15 minutes to 12 hours. An EC2 instance uses an **instance profile**, a Lambda its **execution role**, an ECS task its **task role**. Never put access keys into the code, the AMI or environment files. **Cross-account**: account B makes a role that trusts account A, and A calls `sts:AssumeRole`. For a foreign company add an **external ID**, against the \"confused deputy\". **People** log in with **IAM Identity Center** (single sign-on), not with an IAM user for each account.",
      say: "Workloads assume IAM roles and get short-lived STS credentials, so no long-term keys are stored. For cross-account access I create a role with a trust policy, and people sign in through IAM Identity Center.",
      draw: k => `
        ${k.box('e', -460, -290, 190, 100, k.in(-365, -230, 'EC2', 's36'), k.C.lblue)}${k.arrow('a0', -262, -240, -160, -240)}${k.box('s', -150, -290, 190, 100, k.in(-55, -230, 'STS', 's36'), k.C.focus)}${k.arrow('a1', 48, -240, 150, -240, k.C.green, 6)}${k.box('k', 160, -290, 300, 100, k.in(310, -246, 'temporary key', 's30') + k.in(310, -210, 'ends in 1 hour', 's26 cg'), k.C.lgreen)}
        ${k.t('r', -210, -300, 'the role', 's26 cd')}
        ${k.code('c', -460, -150, ['AWS_SECRET_KEY = "wJal..."'], 560, 30)}${k.no('x', 100, -150, 28)}${k.t('xt', 295, -113, 'works for ever', 's31 ct')}
        ${k.box('A', -460, -50, 200, 110, k.in(-360, 0, 'account A', 's30') + k.in(-360, 40, 'asks', 's25 cd'), k.C.lblue)}${k.arrow('x1', -252, 5, -138, 5)}${k.t('x2', -195, -15, 'AssumeRole', 's21 m')}${k.box('B', -130, -50, 260, 110, k.in(0, 0, 'role in B', 's30') + k.in(0, 40, 'trusts A', 's25 cg'), k.C.lgreen)}${k.box('P', 170, -50, 290, 110, k.in(315, 0, 'people', 's30') + k.in(315, 40, 'Identity Center', 's27 cd'), k.C.lpurple)}
        ${k.t('q', 0, 125, 'EC2: instance profile · Lambda: execution role · ECS: task role', 's29')}
        ${k.box('f', -330, 155, 660, 80, k.in(0, 206, 'foreign company? add an external ID', 's32'), k.C.lamber, 40)}${k.t('e2', 0, 300, 'a role, never a key in the code', 's40 cg')}`,
      anim: a => { a.pop('e', 0.4); a.arr('a0', 0.9, 0.2); a.fin('r', 1); a.pop('s', 1.2); a.arr('a1', 1.8, 0.3); a.pop('k', 2.1); a.pop('c', 3.2); a.pop('x', 3.9); a.fin('xt', 4.1); a.pop('A', 5); a.arr('x1', 5.4, 0.2); a.fin('x2', 5.5); a.pop('B', 5.7); a.pop('P', 6.6); a.fin('q', 7.6); a.pop('f', 8.4); a.fin('e2', 9.4); }
    },
    {
      name: "KMS", h2: "KMS: a key for the key",
      simple: "Each letter goes into its own small box with its own small key. All the small keys are locked in one big safe that never leaves the bank. To open a letter, you ask the bank to open one small key.",
      tech: "**KMS** holds a key that never leaves the service. It encrypts only small things, up to **4 KB**. For big data there is **envelope encryption**: KMS makes a **data key**, you encrypt the file with it, and store the **encrypted** data key next to the file. **S3**: **SSE-S3** is the default since 2023, keys managed by S3. **SSE-KMS**: you control who may use the key, and **CloudTrail** logs each use. **SSE-C**: you bring the key each time. A normal KMS key lives in **one region** (copies need a multi-Region key). To share an encrypted snapshot with another account, use a **customer managed** key and allow it in the key policy.",
      say: "KMS uses envelope encryption: a data key encrypts the object and the KMS key encrypts the data key. I choose SSE-KMS when I need control and an audit trail, and customer managed keys to share across accounts.",
      draw: k => `
        ${k.box('v', -460, -310, 260, 230, k.in(-330, -265, 'KMS', 's38'), k.C.focus)}${k.sym('big', 'key', -330, -200, 130, 76, 'never leaves', 's26')}
        ${k.arrow('a0', -192, -200, -100, -200)}${k.sym('dk', 'key', -40, -200, 90, 52, 'data key', 's26')}${k.arrow('a1', 18, -200, 100, -200)}${k.sym('d', 'doc', 160, -205, 90, 108, 'file', 's26')}
        ${k.box('o', 250, -310, 210, 230, k.in(355, -265, 'S3', 's34'), k.C.lblue)}${k.sym('d2', 'doc', 315, -190, 66, 80, '')}${k.sym('l', 'lock', 315, -180, 34, 42, '')}${k.sym('dk2', 'key', 405, -190, 66, 38, '')}${k.t('ot', 355, -105, 'both locked', 's24 ns cd')}
        ${[['SSE-S3', 'the default', 'lgreen'], ['SSE-KMS', 'your rules, a log', 'lblue'], ['SSE-C', 'you bring the key', 'lamber']].map(([n, t, c], i) => k.box('k' + i, -460 + i * 310, -40, 296, 115, k.in(-312 + i * 310, 10, n, 's36') + k.in(-312 + i * 310, 54, t, 's27 cd'), k.C[c])).join('')}
        ${k.box('q', -460, 105, 920, 80, k.in(0, 156, 'share an encrypted snapshot: customer managed key + key policy', 's30'), k.C.lpurple, 14)}
        ${k.t('t', 0, 230, 'a KMS key lives in one region', 's30 ct')}${k.t('e', 0, 305, 'one safe, and a small key for every file', 's38 cg')}`,
      anim: a => { a.pop('v', 0.4); a.pop('big', 0.8); a.arr('a0', 1.8, 0.3); a.pop('dk', 2.1); a.arr('a1', 2.8, 0.3); a.pop('d', 3.1); a.pop('o', 3.9); a.pop('d2 l', 4.3, 0.1); a.pop('dk2', 4.8); a.fin('ot', 5.1); a.pop('k0', 6); a.pop('k1', 6.6); a.pop('k2', 7.2); a.pop('q', 8.1); a.fin('t', 8.8); a.fin('e', 9.6); }
    },
    {
      name: "At the door", h2: "Three guards at the front door",
      simple: "The first one stops a mob that wants to block the door. The second one looks into the bags. The third one counts how often the same man comes back.",
      tech: "**Shield Standard** is free and always on: it stops common network floods (layers 3 and 4). **Shield Advanced** is paid: more protection, help from the response team, and cost protection. **AWS WAF** reads the HTTP request (layer 7): SQL injection, cross-site scripting, countries, bad bots, and **rate-based rules** (\"more than 2,000 requests in 5 minutes from one IP\"). It sits on **CloudFront**, **ALB**, API Gateway or Cognito, **not** on a Network Load Balancer. **Firewall Manager** sets the same rules in all accounts. **Network Firewall** protects a whole VPC. Behind them the security groups allow only CloudFront or the ALB.",
      say: "Shield handles layer 3 and 4 floods, WAF filters layer 7 with managed and rate-based rules on CloudFront or the ALB, and Firewall Manager applies them across accounts.",
      draw: k => `
        ${[0, 1, 2, 3].map(i => k.dot('m' + i, -430, -290 + i * 60, k.C.terra, 18)).join('')}${k.sym('g', 'user', -430, -20, 50, 60, 'guest', 's26')}
        ${[['Shield', 'floods', 'L3, L4', 'lblue'], ['WAF', 'bad requests', 'L7', 'lpurple'], ['rate rule', 'too many', 'per IP', 'lamber']].map(([n, d, l, c], i) => k.box('w' + i, -340 + i * 190, -310, 170, 330, k.in(-255 + i * 190, -262, n, 's31') + k.in(-255 + i * 190, -222, d, 's25 cd') + k.in(-255 + i * 190, 0, l, 's27 m'), k.C[c])).join('')}
        ${k.sym('s', 'server', 370, -150, 110, 154, 'shop', 's30')}${[0, 1, 2].map(i => k.no('x' + i, -255 + i * 190, [-150, -110, -70][i], 26)).join('')}${k.dot('ok', -430, -20, k.C.green, 18)}
        ${k.t('p', 0, 75, 'WAF sits on: CloudFront, ALB, API Gateway', 's31')}${k.t('p2', 0, 122, 'not on a Network Load Balancer', 's29 ct')}
        ${[['Firewall Manager', 'the same rules in all accounts'], ['Network Firewall', 'for a whole VPC']].map(([n, d], i) => k.box('k' + i, -460 + i * 470, 150, 450, 96, k.in(-235 + i * 470, 192, n, 's32') + k.in(-235 + i * 470, 229, d, 's26 cd'), k.C.lblue)).join('')}
        ${k.t('e', 0, 312, 'stop it at the edge, far away from your servers', 's36 cg')}`,
      anim: a => { a.pop('m0 m1 m2 m3 g', 0.4, 0.08); a.pop('s', 0.9); a.pop('w0', 1.4); a.mv('m0', 2, 175, 0, 0.5); a.pop('x0', 2.4); a.out('m0', 2.5); a.pop('w1', 3.2); a.mv('m1 m2', 3.8, 365, 0, 0.7); a.pop('x1', 4.4); a.out('m1 m2', 4.5); a.pop('w2', 5.2); a.mv('m3', 5.8, 555, 0, 0.8); a.pop('x2', 6.5); a.out('m3', 6.6); a.fly('ok', [[-430, -20], [370, -130]], 7, 1); a.fin('p', 8.2); a.fin('p2', 8.7); a.pop('k0 k1', 9.2, 0.2); a.fin('e', 10.2); }
    },
    {
      name: "Cognito", h2: "Cognito: customers log in",
      simple: "The user pool is the guest book: name, password, \"this is really Meena\". The identity pool is the key counter: for this Meena, here is a small key to her own locker, for one hour.",
      tech: "**User pool**: sign up, sign in, MFA, forgotten password, login with Google or a company (SAML). It returns **JWT** tokens. API Gateway and ALB can check them **without your code**. **Identity pool**: changes a token into **temporary AWS credentials**, so the app can go directly to S3 or DynamoDB, only to its own folder. In most apps the user pool alone is enough. The exam question: \"users must **log in**\" is the user pool, \"users must **access AWS resources directly**\" is the identity pool. For **employees** in the AWS console: **IAM Identity Center**, never Cognito.",
      say: "A user pool authenticates and issues JWTs, an identity pool exchanges a token for temporary AWS credentials. Customers use Cognito, employees use IAM Identity Center.",
      draw: k => `
        ${k.sym('u', 'phone', -420, -200, 74, 118, 'Meena', 's28')}
        ${k.box('p', -310, -300, 300, 170, k.in(-160, -250, 'user pool', 's36') + k.in(-160, -205, 'who are you?', 's28 cd') + k.in(-160, -155, 'JWT', 's34 m cg'), k.C.lgreen)}${k.arrow('a0', -372, -210, -318, -210)}
        ${k.arrow('a1', -2, -250, 90, -250)}${k.box('g', 100, -300, 360, 100, k.in(280, -240, 'API Gateway checks it', 's31'), k.C.lblue)}
        ${k.arrow('a2', -160, -122, -160, -72)}${k.box('i', -310, -64, 300, 170, k.in(-160, -14, 'identity pool', 's34') + k.in(-160, 32, 'what may you touch?', 's27 cd') + k.in(-160, 82, 'temporary key', 's30 cg'), k.C.lamber)}
        ${k.arrow('a3', -2, 20, 90, 20)}${k.sym('b', 'bucket', 160, 15, 90, 96, '')}${k.t('bt', 330, 25, 'only /meena/', 's30 m')}
        ${[['log in', 'user pool', 'lgreen'], ['go to S3 directly', 'identity pool', 'lamber'], ['employees', 'Identity Center', 'lpurple']].map(([n, d, c], i) => k.box('k' + i, -460 + i * 310, 135, 296, 100, k.in(-312 + i * 310, 179, n, 's30') + k.in(-312 + i * 310, 217, d, 's28 cd'), k.C[c])).join('')}
        ${k.t('e', 0, 305, 'first: who are you. then: what may you touch', 's36 cg')}`,
      anim: a => { a.pop('u', 0.4); a.arr('a0', 1, 0.2); a.pop('p', 1.2); a.arr('a1', 2.4, 0.3); a.pop('g', 2.7); a.arr('a2', 4, 0.3); a.pop('i', 4.3); a.arr('a3', 5.4, 0.3); a.pop('b', 5.7); a.fin('bt', 6); a.pop('k0', 7); a.pop('k1', 7.6); a.pop('k2', 8.2); a.fin('e', 9.3); }
    },
    {
      name: "Many accounts", h2: "Many accounts, one set of house rules",
      simple: "Each child has an own room and does what it likes there. But the house rules hang on the front door: no fire in any room. Even the oldest child cannot allow it.",
      tech: "An **account** is the strongest wall in AWS: use one for production, one for tests, one for logs. **AWS Organizations** joins them: one bill, volume prices, shared Reserved Instances. **Organizational units** (OU) are folders. A **service control policy** (SCP) is a **limit** for all accounts below: \"only the region Mumbai\", \"nobody may switch off CloudTrail\". It **gives nothing**: a permission needs an Allow in IAM **and** no block by the SCP. It binds even the **root** user of member accounts, but not the management account. **Control Tower** sets all this up with good defaults. **RAM** shares things such as subnets.",
      say: "I separate workloads by account and set guardrails with SCPs in Organizations. An SCP never grants anything; the effective permission is the intersection of the SCP and IAM policies.",
      draw: k => `
        ${k.box('o', -130, -315, 260, 70, k.in(0, -270, 'Organization', 's31'), k.C.focus, 12)}${[['prod', -330, 'lgreen'], ['test', 0, 'lblue'], ['logs', 330, 'lamber']].map(([n, x, c], i) => k.box('a' + i, x - 120, -170, 240, 90, k.in(x, -115, n, 's34'), k.C[c]) + k.line('l' + i, 0, -243, x, -170, k.C.ink, 5)).join('')}
        ${k.box('scp', -460, -60, 920, 66, k.in(0, -16, 'SCP: only Mumbai, nobody stops CloudTrail', 's31 ct'), k.C.lterra, 10)}
        ${k.box('v0', -430, 35, 340, 150, '', k.C.lblue, 75)}${k.box('v1', -220, 35, 340, 150, '', k.C.lamber, 75)}${k.box('v2', -212, 54, 114, 112, k.in(-155, 120, 'both', 's30'), k.C.lgreen, 56)}${k.t('t0', -320, 120, 'SCP', 's34 ns')}${k.t('t1', 15, 120, 'IAM', 's34 ns')}${k.t('t2', 300, 100, 'allowed only', 's32')}${k.t('t3', 300, 142, 'where both say yes', 's30 cg')}
        ${k.t('q', 0, 235, 'an SCP gives nothing, it only limits', 's32')}${k.t('e', 0, 305, 'even root in an account must obey', 's38 cg')}`,
      anim: a => { a.pop('o', 0.4); a.draw('l0 l1 l2', 0.9, 0.3); a.pop('a0 a1 a2', 1.2, 0.15); a.pop('scp', 3); a.pop('v0', 4.4); a.fin('t0', 4.6); a.pop('v1', 5.2); a.fin('t1', 5.4); a.pop('v2', 6.2); a.fin('t2 t3', 6.5); a.fin('q', 7.8); a.fin('e', 9); }
    },
    {
      name: "Find problems", h2: "Eight names that sound alike",
      simple: "One listens at the wall for strange noises. One checks the locks of the windows. One looks through the papers for passports. One writes down how each room looked yesterday.",
      tech: "**GuardDuty**: watches logs (CloudTrail, VPC flow logs, DNS) and reports strange **behaviour**, such as a machine that talks to a known bad address. **Inspector**: known **weak points** in software on EC2, container images and Lambda. **Macie**: **personal data** in S3. **Security Hub**: one screen for all findings. **Detective**: follows one incident back. **AWS Config**: how a resource **looked** and if it follows your rules (\"no open bucket\"), with automatic repair. **CloudTrail**: **who** did what. **Access Analyzer**: what is open to the outside. For each, remember the one word.",
      say: "GuardDuty detects threats from behaviour, Inspector finds vulnerabilities, Macie finds sensitive data in S3, Config checks configuration and compliance, CloudTrail shows who did it, and Security Hub collects everything.",
      draw: k => [['GuardDuty', 'strange behaviour', 'lterra'], ['Inspector', 'weak software', 'lamber'], ['Macie', 'personal data in S3', 'lpurple'], ['Security Hub', 'all on one screen', 'focus'], ['Config', 'how does it look?', 'lblue'], ['CloudTrail', 'who did it?', 'lblue'], ['Detective', 'how did it happen?', 'lgreen'], ['Access Analyzer', 'open to outside?', 'lgreen']].map(([n, d, c], i) => k.box('s' + i, -460 + (i % 2) * 470, -315 + (i >> 1) * 128, 450, 112, k.in(-235 + (i % 2) * 470, -266 + (i >> 1) * 128, n, 's36') + k.in(-235 + (i % 2) * 470, -224 + (i >> 1) * 128, d, 's29 cd'), k.C[c])).join('') + k.t('e', 0, 265, 'remember one word for each name', 's40 cg'),
      anim: a => { for (let i = 0; i < 8; i++) a.pop('s' + i, 0.4 + i * 1); a.fin('e', 9); }
    }
  ],
  qa: [
    ["How does code on EC2 get its rights?", "From an IAM role in the instance profile, with temporary keys."],
    ["SSE-S3 or SSE-KMS?", "SSE-KMS if you need your own key rules and a log of each use."],
    ["Can you put WAF on a Network Load Balancer?", "No. Use CloudFront, an ALB or API Gateway."],
    ["User pool or identity pool?", "User pool: log in. Identity pool: temporary AWS keys."],
    ["Does an SCP give permissions?", "No. It only sets a limit."]
  ]
});

BE.chapter({
  n: 8, title: "A shop without servers", lines: ["A shop", "without servers"],
  topics: [["the whole path", "API Gateway", "cold starts"], ["answer first", "streams", "where it hurts"]],
  example: "Running example: 40 orders on Tuesday, 4,000 on Diwali",
  blurb: "One serverless order app from the phone to the table: API Gateway, Lambda and its limits, SQS and S3 events, DynamoDB Streams, and the four places where it hurts.", lesson: "api-gateway",
  covers: "serverless architecture with CloudFront, S3, API Gateway, Lambda and DynamoDB, REST and HTTP and WebSocket APIs, authorizers, throttling and usage plans, cold starts, provisioned and reserved concurrency, SnapStart, SQS with Lambda, partial batch response, S3 event notifications, DynamoDB Streams, RDS Proxy, Lambda in a VPC",
  intro: "Serverless does not mean that there are no computers. It means that they are not your problem. You will follow one order through the whole path, and then see the four places where people get into trouble.",
  points: ["One order from the phone to the table", "What the front desk checks for you", "Why the first call is slow", "Answer first, work later", "Four problems and their fixes"],
  scenes: [
    {
      name: "The whole path", h2: "One order, five services, no server",
      simple: "Billu rents no shop. He rents a cook for each single cup of chai. On a quiet Tuesday he pays for 40 cups. On Diwali 4,000 cooks are there, and the next morning they are gone.",
      tech: "**S3** holds the pages and **CloudFront** brings them close to the guest. The app calls **API Gateway**, it starts a **Lambda** function, and the function writes to **DynamoDB**. Each part grows by itself and lives in several Availability Zones without any work from you. You pay per request, per millisecond and per GB, so a test environment that nobody uses costs almost nothing. The price for this: more limits, more small parts, and a **trace** (X-Ray) becomes important, because one order passes through five services.",
      say: "A classic serverless stack is S3 and CloudFront for the front end, API Gateway, Lambda and DynamoDB for the API. It scales by itself, is multi-AZ by default, and costs almost nothing when idle.",
      draw: k => `
        ${k.sym('u', 'phone', -420, -170, 74, 118, 'order', 's28')}
        ${k.arrow('a0', -372, -215, -330, -255)}${k.box('cf', -320, -310, 220, 96, k.in(-210, -252, 'CloudFront', 's33'), k.C.lblue)}${k.arrow('a1', -92, -262, -8, -262)}${k.box('s3', 0, -310, 200, 96, k.in(100, -268, 'S3', 's34') + k.in(100, -232, 'the pages', 's25 cd'), k.C.lgreen)}
        ${k.arrow('a2', -372, -130, -330, -112)}${k.box('ag', -320, -160, 220, 96, k.in(-210, -102, 'API Gateway', 's32'), k.C.lpurple)}${k.arrow('a3', -92, -112, -8, -112)}${k.box('la', 0, -160, 200, 96, k.in(100, -118, 'Lambda', 's34') + k.in(100, -82, 'your code', 's25 cd'), k.C.focus)}${k.arrow('a4', 208, -112, 252, -112)}${k.box('dy', 260, -160, 200, 96, k.in(360, -118, 'DynamoDB', 's32') + k.in(360, -82, 'the orders', 's25 cd'), k.C.lamber)}
        ${k.t('t0', -290, 15, 'Tuesday: 40 orders', 's30')}${k.box('q0', -110, -22, 46, 46, '', k.C.focus, 9)}${k.t('t1', -290, 88, 'Diwali: 4,000 orders', 's30')}${Array.from({ length: 10 }, (_, i) => k.box('d' + i, -110 + i * 56, 51, 46, 46, '', k.C.focus, 9)).join('')}
        ${[['no server to patch', 'lgreen'], ['no order, no cost', 'lgreen'], ['grows by itself', 'lgreen']].map(([t, c], i) => k.box('p' + i, -460 + i * 310, 135, 296, 76, k.in(-312 + i * 310, 184, t, 's30'), k.C[c])).join('')}
        ${k.t('e', 0, 300, 'you rent the cook, not the kitchen', 's40 cg')}`,
      anim: a => { a.pop('u', 0.4); a.arr('a0', 0.8, 0.2); a.pop('cf', 1); a.arr('a1', 1.4, 0.2); a.pop('s3', 1.6); a.arr('a2', 2.6, 0.2); a.pop('ag', 2.8); a.arr('a3', 3.2, 0.2); a.pop('la', 3.4); a.arr('a4', 3.8, 0.2); a.pop('dy', 4); a.fin('t0', 5); a.pop('q0', 5.3); a.fin('t1', 6); for (let i = 0; i < 10; i++) a.pop('d' + i, 6.3 + i * 0.1); a.pop('p0 p1 p2', 8, 0.3); a.fin('e', 9.6); }
    },
    {
      name: "Front desk", h2: "API Gateway: the front desk",
      simple: "Before a guest reaches the cook, the front desk asks four things. Who are you? Are you too fast? Is your form complete? Do we already know the answer? Many guests never reach the kitchen.",
      tech: "**API Gateway** can check a **JWT** (for example from Cognito), an IAM signature, or call your own **Lambda authorizer**. **Throttling** answers with **429** when it is too much, and a **usage plan** with API keys gives each customer a limit. REST APIs can also **cache** answers and check the request against a schema. **HTTP API**: cheaper and faster, fewer features. **REST API**: keys, cache, WAF. **WebSocket API**: the server can send first, for a chat. A call may take **29 seconds** by default, then the guest gets a **504**. For longer work, answer at once and use a queue.",
      say: "API Gateway handles auth, throttling, validation and caching before my code runs. I use HTTP APIs by default, REST APIs when I need keys, caching or WAF, and I never run long jobs behind the 29 second limit.",
      draw: k => `
        ${k.sym('u', 'user', -420, -215, 60, 74, 'guest', 's28')}
        ${[['who are', 'you?', 'JWT', 'lpurple'], ['are you', 'too fast?', '429', 'lterra'], ['is the form', 'complete?', '400', 'lamber'], ['known', 'answer?', 'cache', 'lblue']].map(([q, u, r, c], i) => k.box('c' + i, -360 + i * 168, -305, 158, 170, k.in(-281 + i * 168, -260, q, 's28') + k.in(-281 + i * 168, -226, u, 's28') + k.in(-281 + i * 168, -164, r, 's32 m'), k.C[c])).join('')}
        ${k.arrow('a', 318, -215, 352, -215)}${k.box('l', 360, -280, 100, 130, k.in(410, -205, 'code', 's30'), k.C.focus)}${k.dot('g', -420, -110, k.C.green, 15)}
        ${[['HTTP API', 'cheap and simple', 'lgreen'], ['REST API', 'keys, cache, WAF', 'lblue'], ['WebSocket', 'server speaks first', 'lpurple']].map(([n, t, c], i) => k.box('k' + i, -460 + i * 310, -75, 296, 112, k.in(-312 + i * 310, -27, n, 's36') + k.in(-312 + i * 310, 16, t, 's27 cd'), k.C[c])).join('')}
        ${k.line('ax', -400, 120, 330, 120, k.C.ink, 6)}${k.box('b', -400, 92, 480, 56, '', k.C.lgreen, 8)}${k.t('bt', -160, 130, 'you have time', 's28 ns')}${k.line('m', 80, 80, 80, 160, k.C.terra, 8)}${k.t('mt', 80, 195, '29 seconds', 's30 ct')}${k.t('mz', 250, 90, '504', 's38 ct m')}
        ${k.t('q', 0, 248, 'longer work? answer 202 and use a queue', 's32')}${k.t('e', 0, 310, 'most bad guests never reach your code', 's38 cg')}`,
      anim: a => { a.pop('u', 0.4); for (let i = 0; i < 4; i++) a.pop('c' + i, 0.9 + i * 0.8); a.arr('a', 4.2, 0.2); a.pop('l', 4.4); a.fly('g', [[-420, -110], [410, -120]], 4.6, 0.9); a.pop('k0 k1 k2', 5.8, 0.4); a.draw('ax', 7.4, 0.3); a.pop('b', 7.7); a.fin('bt', 7.9); a.draw('m', 8.4, 0.2); a.fin('mt mz', 8.6); a.fin('q', 9.4); a.fin('e', 10.2); }
    },
    {
      name: "Cold start", h2: "Why the first call is slow",
      simple: "The first guest in the morning waits: the cook must unlock the door and light the stove. The next guest gets chai at once. If ten guests come together, ten cooks unlock ten doors.",
      tech: "A **cold start** loads your code, starts the runtime and runs the lines **outside** the handler. The environment then stays for a while and serves the next calls quickly. Make it smaller: a small package, few libraries, connections opened outside the handler. **Provisioned concurrency** keeps environments ready (costs money while idle), **SnapStart** starts from a saved picture (Java, Python, .NET). **Copies at once = requests per second × seconds per call**: 200 × 0.25 = 50. The normal limit of an account is **1,000** per region (a new one can start lower). **Reserved concurrency** gives one function a part of it, and is also its maximum.",
      say: "Concurrency is request rate times duration. Provisioned concurrency removes cold starts for critical paths, and reserved concurrency guarantees and caps a function so it cannot starve others.",
      draw: k => `
        ${k.t('l0', -380, -262, 'first call', 's30')}${k.box('b0', -290, -300, 200, 60, k.in(-190, -260, 'get code', 's27'), k.C.lterra, 8)}${k.box('b1', -84, -300, 200, 60, k.in(16, -260, 'start', 's27'), k.C.lamber, 8)}${k.box('b2', 122, -300, 130, 60, k.in(187, -260, 'work', 's27'), k.C.lgreen, 8)}
        ${k.t('l1', -380, -182, 'next call', 's30')}${k.box('b3', -290, -220, 130, 60, k.in(-225, -180, 'work', 's27'), k.C.lgreen, 8)}${k.t('l2', 70, -180, 'the stove is still hot', 's30 cg')}
        ${k.box('f', -460, -130, 920, 96, k.in(0, -70, '200 per second × 0.25 seconds = 50 copies', 's38'), k.C.focus)}
        ${[['provisioned', 'always ready', 'costs money while idle', 'lgreen'], ['reserved', 'a fixed part', 'also the maximum', 'lblue'], ['SnapStart', 'start from a picture', 'Java, Python, .NET', 'lpurple']].map(([n, t, u, c], i) => k.box('k' + i, -460 + i * 310, -5, 296, 150, k.in(-312 + i * 310, 45, n, 's36') + k.in(-312 + i * 310, 88, t, 's28') + k.in(-312 + i * 310, 124, u, 's25 cd'), k.C[c])).join('')}
        ${k.t('q', 0, 200, 'one account, one region: 1,000 copies', 's32')}${k.t('q2', 0, 248, 'one hungry function can eat them all', 's30 ct')}${k.t('e', 0, 312, 'open connections outside the handler', 's36 cg')}`,
      anim: a => { a.fin('l0', 0.4); a.pop('b0', 0.8); a.pop('b1', 1.5); a.pop('b2', 2.2); a.fin('l1', 3.2); a.pop('b3', 3.5); a.fin('l2', 3.9); a.pop('f', 5); a.pop('k0', 6.4); a.pop('k1', 7); a.pop('k2', 7.6); a.fin('q', 8.5); a.fin('q2', 9); a.fin('e', 9.9); }
    },
    {
      name: "Answer first", h2: "Answer first, work later",
      simple: "The waiter writes your order on a slip, says thank you and goes. He does not stand at your table until the dal is ready. If one slip cannot be read, only that slip goes back.",
      tech: "The function behind the API only checks the order, puts it into **SQS** and answers **202**. A second function gets the messages in **batches** (for example 10). If one of ten fails, without extra care all ten come back. So report **only the failed ones** (partial batch response). After the last try the message goes to the **dead-letter queue**. Set the **visibility timeout** of the queue to about **six times** the timeout of the function. An upload works the same way: **S3** sends an event, a function makes the small picture. Write it to **another** bucket or folder, or you start yourself in a circle.",
      say: "I return 202 and push work to SQS. The consumer uses partial batch responses, a dead-letter queue, a visibility timeout of six times the function timeout, and idempotent handlers.",
      draw: k => `
        ${k.sym('u', 'phone', -420, -225, 70, 112, '')}${k.arrow('a0', -372, -245, -300, -245)}${k.arrow('r', -300, -195, -372, -195, k.C.green)}${k.t('rt', -340, -155, '202', 's28 cg m')}
        ${k.box('f0', -290, -290, 170, 130, k.in(-205, -235, 'Lambda 1', 's30') + k.in(-205, -195, 'check', 's26 cd'), k.C.focus)}${k.arrow('a1', -112, -225, -62, -225)}
        ${k.cells('q', ['1', '2', '3', '4'], -52, -255, 58, { h: 62, fs: 28, gap: 6, fill: k.C.lblue })}${k.t('qt', 76, -165, 'SQS', 's28 cd')}${k.arrow('a2', 212, -225, 262, -225)}${k.box('f1', 272, -290, 188, 130, k.in(366, -235, 'Lambda 2', 's30') + k.in(366, -195, 'a batch of 4', 's25 cd'), k.C.focus)}
        ${k.t('x', -175, -92, 'number 3 fails:', 's32 ct')}${k.box('o0', -460, -65, 450, 90, k.in(-235, -26, 'all 4 come back', 's32') + k.in(-235, 9, 'mail goes out twice', 's26 ct'), k.C.lterra)}${k.box('o1', 10, -65, 450, 90, k.in(235, -26, 'only 3 comes back', 's32') + k.in(235, 9, 'partial batch response', 's26 cg'), k.C.lgreen)}
        ${k.box('d', -460, 50, 450, 74, k.in(-235, 98, 'still bad? dead-letter queue', 's29'), k.C.lamber)}${k.box('v', 10, 50, 450, 74, k.in(235, 98, 'visibility = 6 × function time', 's29'), k.C.lblue)}
        ${k.sym('s', 'bucket', -410, 195, 76, 82, '')}${k.arrow('a3', -360, 195, -290, 195)}${k.box('f2', -280, 158, 200, 76, k.in(-180, 206, 'Lambda 3', 's30'), k.C.focus)}${k.arrow('a4', -72, 195, -2, 195)}${k.sym('s2', 'bucket', 50, 195, 76, 82, '')}${k.t('s3', 285, 188, 'another bucket,', 's29')}${k.t('s4', 285, 224, 'or it never stops', 's29 ct')}
        ${k.t('e', 0, 312, 'the guest never waits for the kitchen', 's38 cg')}`,
      anim: a => { a.pop('u', 0.3); a.arr('a0', 0.7, 0.2); a.pop('f0', 0.9); a.arr('a1', 1.4, 0.2); a.pop('q_*', 1.6, 0.15); a.fin('qt', 1.8); a.arr('r', 2.4, 0.3); a.fin('rt', 2.6); a.arr('a2', 3.3, 0.2); a.pop('f1', 3.5); a.flash('q_2', 4.4); a.fin('x', 4.5); a.pop('o0', 5.1); a.pop('o1', 5.9); a.pop('d', 6.8); a.pop('v', 7.4); a.pop('s', 8.2); a.arr('a3', 8.5, 0.2); a.pop('f2', 8.7); a.arr('a4', 9.1, 0.2); a.pop('s2', 9.3); a.fin('s3 s4', 9.6); a.fin('e', 10.6); }
    },
    {
      name: "Streams", h2: "DynamoDB Streams: a change tells the others",
      simple: "Each time a line in the order book changes, a small bell rings. The mail boy, the counter and the search clerk all hear it. The cashier who wrote the line need not run to them.",
      tech: "A **stream** holds each change of an item (new, changed, deleted) for **24 hours**, in order for the same key. You choose what is in it: the key, the **new** picture, the **old** one, or both. **Lambda** reads it without extra servers. Typical use: send a mail when the status changes, keep a **counter** or a copy for search (OpenSearch), react when **TTL** deletes an old item. This solves a hard problem: writing to the table **and** sending an event are never half done, because the event comes from the write. A record can be handled twice, so the handler must be **idempotent**. More than two readers: use Kinesis or EventBridge Pipes.",
      say: "With DynamoDB Streams the write itself produces the event, so I avoid dual writes. Lambda consumes it to update counters, search or send notifications, and handlers are idempotent.",
      draw: k => `
        ${k.box('t', -460, -310, 330, 250, k.in(-295, -268, 'orders', 's32') + k.in(-370, -210, '16', 's30 m') + k.in(-230, -210, 'ready', 's28'), k.C.card)}${k.box('row', -444, -190, 298, 52, k.in(-370, -154, '17', 's30 m'), k.C.lamber, 6)}${k.seq('st', -230, -154, ['paid', 'packed'], 's30')}${k.t('r3', -370, -92, '18', 's30 m')}${k.t('r4', -230, -92, 'new', 's28')}
        ${k.arrow('a0', -122, -164, -58, -164)}${k.box('s', -50, -250, 200, 172, k.in(50, -206, 'stream', 's32') + k.in(50, -160, 'old: paid', 's27 m') + k.in(50, -120, 'new: packed', 's27 m'), k.C.lblue)}
        ${[['mail: it is packed', -292, 'lgreen'], ['counter + 1', -196, 'lpurple'], ['search copy', -100, 'focus']].map(([t, y, c], i) => k.arrow('w' + i, 158, -164, 214, y, k.C.ink, 4, 14) + k.box('c' + i, 222, y - 38, 238, 76, k.in(341, y + 10, t, 's27'), k.C[c])).join('')}
        ${k.t('h', 0, 0, '24 hours, in order for the same key', 's32')}
        ${k.box('n0', -460, 35, 450, 110, k.in(-235, 80, 'save + send yourself', 's32') + k.in(-235, 122, 'crash between? half done', 's27 ct'), k.C.lterra)}${k.box('n1', 10, 35, 450, 110, k.in(235, 80, 'save, the stream sends', 's32') + k.in(235, 122, 'never half done', 's27 cg'), k.C.lgreen)}
        ${k.t('q', 0, 205, 'a record can come twice: handle it only once', 's32')}${k.t('e', 0, 290, 'the change itself rings the bell', 's40 cg')}`,
      anim: a => { a.pop('t', 0.4); a.fin('r3 r4', 0.7); a.pop('row', 0.9); a.seq('st', 0, 1.1); a.seq('st', 1, 2.4); a.arr('a0', 3.2, 0.3); a.pop('s', 3.5); for (let i = 0; i < 3; i++) { a.arr('w' + i, 4.6 + i * 0.7, 0.2); a.pop('c' + i, 4.8 + i * 0.7); } a.fin('h', 7.2); a.pop('n0', 7.9); a.pop('n1', 8.6); a.fin('q', 9.4); a.fin('e', 10.3); }
    },
    {
      name: "Where it hurts", h2: "Four places where it hurts",
      simple: "500 cooks want water at once, but the house has one small tap. A cook in the locked cellar cannot buy sugar. And a cook who is paid by the minute is wrong for a wedding of three days.",
      tech: "**1.** Each copy opens its own database connection. 500 copies kill a small Postgres. **RDS Proxy** keeps a small pool and shares it, or use DynamoDB. **2.** A function **inside a VPC** reaches private databases, but not the internet. It needs a **NAT gateway**, or an **endpoint** for S3 and DynamoDB. If it needs no private resource, leave it outside. **3.** Longer than **30 minutes** (15 before November 2026): **Fargate**, **AWS Batch**, or cut it into steps with **Step Functions**. **4.** The same high load all day: containers or EC2 with a savings plan are often cheaper.",
      say: "I protect relational databases with RDS Proxy, attach a function to a VPC only when it needs private resources, move long jobs to Fargate or Batch, and compare cost for steady traffic.",
      draw: k => [['500 copies, 100 connections', 'RDS Proxy'], ['in a VPC, no internet', 'NAT or endpoint'], ['a job of 2 hours', 'Fargate or Batch'], ['busy all day long', 'containers, EC2']].map(([p, f], i) => k.box('p' + i, -460, -310 + i * 128, 500, 108, k.in(-210, -243 + i * 128, p, 's33'), k.C.lterra) + k.arrow('a' + i, 50, -256 + i * 128, 110, -256 + i * 128) + k.box('f' + i, 120, -310 + i * 128, 340, 108, k.in(290, -243 + i * 128, f, 's34'), k.C.lgreen)).join('') + k.t('e', 0, 280, 'serverless has limits. Know them before launch day', 's36 cg'),
      anim: a => { for (let i = 0; i < 4; i++) { a.pop('p' + i, 0.4 + i * 2); a.arr('a' + i, 1.1 + i * 2, 0.3); a.pop('f' + i, 1.4 + i * 2); } a.fin('e', 9); }
    }
  ],
  qa: [
    ["What does API Gateway answer when a caller is too fast?", "429, too many requests. The function is not started."],
    ["How many copies for 200 calls per second of 0.25 seconds?", "50. Rate times duration."],
    ["Reserved or provisioned concurrency?", "Reserved: a guaranteed part and a maximum. Provisioned: started and ready, no cold start."],
    ["One message of a batch fails. What do you do?", "Report only that one as failed, so the others do not run again."],
    ["Lambda and Postgres: what is the danger?", "Too many connections. Put RDS Proxy between them."]
  ]
});

BE.chapter({
  n: 9, title: "Databases up close", lines: ["Databases", "up close"],
  topics: [["which one", "standby", "Aurora"], ["capacity", "indexes", "moving"]],
  example: "Running example: the order book of 200 shops",
  blurb: "Eight databases and the one sentence for each, three kinds of standby, the six copies of Aurora, DynamoDB capacity with real numbers, indexes, and moving a database while the shop is open.", lesson: "rds",
  covers: "choosing between RDS, Aurora, DynamoDB, ElastiCache, Redshift, OpenSearch, Neptune, DocumentDB and Keyspaces, Multi-AZ instance and Multi-AZ cluster, failover times, read replicas, Aurora storage quorum, writer and reader endpoints, Aurora Serverless and Global Database, DynamoDB RCU and WCU, on-demand capacity, GSI and LSI, DAX, TTL, global tables, DMS with change data capture",
  intro: "In every system design round somebody asks: which database, and what happens when it breaks? This chapter gives you the numbers behind the answer.",
  points: ["Eight databases, one sentence each", "60 seconds or 35 seconds?", "Why Aurora keeps six copies", "160 or 80 units: a small calculation", "Move without closing the shop"],
  scenes: [
    {
      name: "Which one", h2: "Which database for which question?",
      simple: "You do not keep fish in the bookshelf and books in the fridge. First ask what you will look for, and how. Then the right cupboard is almost clear.",
      tech: "Rows that belong together, and joins: **RDS** or **Aurora**. A known key, huge load, steady speed: **DynamoDB**. Very hot data in memory: **ElastiCache**. Reports over years of data: **Redshift**, which stores columns. Words in a text and logs: **OpenSearch**. Relations over many steps (\"friends of friends\", fraud): **Neptune**, a graph database. You have code for **MongoDB**: **DocumentDB**. Code for **Cassandra**: **Keyspaces**. Big systems use **several**: orders in Aurora, sessions in ElastiCache, search in OpenSearch. One of them is the **source of truth**, and the others can be built again from it.",
      say: "I start from the access pattern: joins and transactions go to Aurora, key-based access at scale to DynamoDB, analytics to Redshift, search to OpenSearch, and I name one source of truth.",
      draw: k => [['joins and money', 'RDS, Aurora', 'lblue'], ['key, huge load', 'DynamoDB', 'lamber'], ['very hot, in memory', 'ElastiCache', 'lterra'], ['reports over years', 'Redshift', 'lpurple'], ['words in a text', 'OpenSearch', 'focus'], ['friends of friends', 'Neptune', 'lgreen'], ['code for MongoDB', 'DocumentDB', 'lblue'], ['code for Cassandra', 'Keyspaces', 'lblue']].map(([q, s, c], i) => { const x = -460 + (i % 2) * 470, y = -315 + (i >> 1) * 128; return k.box('s' + i, x, y, 450, 112, k.in(x + 225, y + 48, s, 's36') + k.in(x + 225, y + 90, q, 's29 cd'), k.C[c]); }).join('') + k.t('e', 0, 262, 'first the question, then the database', 's40 cg'),
      anim: a => { for (let i = 0; i < 8; i++) a.pop('s' + i, 0.4 + i * 0.95); a.fin('e', 8.8); }
    },
    {
      name: "Standby", h2: "Three kinds of second database",
      simple: "A second driver who only sits there and takes the wheel if the first one faints. Two second drivers who also carry bags meanwhile. And helpers who only carry bags and are sometimes a step behind.",
      tech: "**Multi-AZ instance**: one standby in another zone, each write waits for both. It takes no reads. Failover usually **60 to 120 seconds**. **Multi-AZ cluster** (MySQL, Postgres): **two** standbys that also answer reads, failover usually **under 35 seconds**. **Read replicas** (up to 15 for MySQL and Postgres): copied a little **later**, for read load, also in another region, and you can promote one by hand. The **DNS name** stays the same after a failover, so the app must only connect again. Keep the DNS time in the app short, or put **RDS Proxy** in front, which hides most of the break.",
      say: "Multi-AZ is for availability with synchronous replication, read replicas are for read scaling with lag. A Multi-AZ cluster gives readable standbys and faster failover, and RDS Proxy shortens the interruption.",
      draw: k => `
        ${[['Multi-AZ', 'lblue'], ['Multi-AZ cluster', 'lgreen'], ['read replicas', 'lamber']].map(([n, c], i) => k.box('b' + i, -460 + i * 310, -315, 296, 400, k.in(-312 + i * 310, -270, n, 's34'), k.C[c])).join('')}
        ${[0, 1, 2].map(i => k.sym('m' + i, 'db', -312 + i * 310, -196, 84, 84, '')).join('')}
        ${k.sym('s0', 'db', -312, -52, 72, 72, '')}${k.arrow('w0', -312, -148, -312, -98, k.C.green)}
        ${k.sym('s1', 'db', -60, -52, 72, 72, '')}${k.sym('s2', 'db', 60, -52, 72, 72, '')}${k.arrow('w1', -14, -148, -48, -98, k.C.green)}${k.arrow('w2', 14, -148, 48, -98, k.C.green)}
        ${k.sym('r0', 'db', 220, -52, 60, 60, '')}${k.sym('r1', 'db', 308, -52, 60, 60, '')}${k.sym('r2', 'db', 396, -52, 60, 60, '')}${k.arrow('w3', 290, -148, 236, -96, k.C.terra)}${k.arrow('w4', 308, -148, 308, -96, k.C.terra)}${k.arrow('w5', 326, -148, 380, -96, k.C.terra)}
        ${[['no reads', 's28 ct'], ['both answer reads', 's28 cg'], ['a little behind', 's28 ct']].map(([t, c], i) => k.t('t' + i, -312 + i * 310, 14, t, c + ' ns')).join('')}${[['60 to 120 s', 's33'], ['under 35 s', 's33 cg'], ['you promote', 's33']].map(([t, c], i) => k.t('u' + i, -312 + i * 310, 62, t, c + ' ns')).join('')}
        ${k.box('d', -460, 110, 920, 84, k.in(0, 163, 'the name stays the same: the app only connects again', 's33'), k.C.focus, 14)}
        ${k.t('q', 0, 240, 'safe from a broken zone, or fast for many readers?', 's32')}${k.t('e', 0, 308, 'a standby is not a backup', 's40 cg')}`,
      anim: a => { a.pop('b0', 0.4); a.pop('m0', 0.7); a.arr('w0', 1.1, 0.3); a.pop('s0', 1.4); a.fin('t0', 1.8); a.fin('u0', 2.2); a.pop('b1', 3.2); a.pop('m1', 3.5); a.arr('w1 w2', 3.9, 0.3); a.pop('s1 s2', 4.2); a.fin('t1', 4.6); a.fin('u1', 5); a.pop('b2', 6); a.pop('m2', 6.3); a.arr('w3 w4 w5', 6.7, 0.3); a.pop('r0 r1 r2', 7, 0.1); a.fin('t2', 7.5); a.fin('u2', 7.9); a.pop('d', 8.8); a.fin('q', 9.5); a.fin('e', 10.4); }
    },
    {
      name: "Aurora", h2: "Aurora: many cooks, one pantry",
      simple: "Usually each cook has his own pantry and copies it from the first cook. In this house all cooks use one big pantry. It keeps everything six times, in three buildings.",
      tech: "**Aurora** separates the computers from the storage. The storage keeps **six copies in three zones**, repairs itself and grows alone, up to 256 TiB. A write counts when **4 of 6** say yes, a read needs **3 of 6**. So a whole zone may fail and you can still **write**; a zone plus one more copy, and you can still **read**. Up to **15 readers** share the same storage, so they are only milliseconds behind, and one of them takes over in usually under 30 seconds. **Writer endpoint** for writes, **reader endpoint** for reads. **Serverless** grows and shrinks with the load. **Global Database** copies to other regions, usually in less than a second.",
      say: "Aurora decouples compute from a shared, six-way replicated volume with a 4 of 6 write quorum. Replicas have very low lag and double as failover targets, and Global Database covers another region.",
      draw: k => `
        ${k.box('w', -460, -310, 240, 96, k.in(-340, -268, 'writer', 's34') + k.in(-340, -232, 'one', 's25 cd'), k.C.focus)}${[0, 1, 2].map(i => k.box('r' + i, -200 + i * 222, -310, 212, 96, k.in(-94 + i * 222, -268, 'reader', 's34') + k.in(-94 + i * 222, -232, i === 2 ? 'up to 15' : ' ', 's25 cd'), k.C.lblue)).join('')}
        ${k.arrow('a0', -340, -206, -340, -142, k.C.terra, 6)}${[0, 1, 2].map(i => k.arrow('b' + i, -94 + i * 222, -142, -94 + i * 222, -206, k.C.green)).join('')}
        ${k.box('v', -460, -132, 920, 180, '', k.C.lgreen)}${[0, 1, 2].map(z => k.box('z' + z, -440 + z * 302, -112, 286, 140, k.in(-297 + z * 302, -78, 'zone ' + 'ABC'[z], 's27 cd'), k.C.card)).join('')}${[0, 1, 2, 3, 4, 5].map(i => k.sym('c' + i, 'db', -355 + (i >> 1) * 302 + (i % 2) * 116, -22, 62, 62, '')).join('')}
        ${k.no('x0', -355, -22, 24)}${k.no('x1', -239, -22, 24)}${k.no('x2', -53, -22, 24)}
        ${k.box('p0', -460, 72, 450, 92, k.in(-235, 110, 'one zone gone: 4 left', 's32') + k.in(-235, 147, 'write and read', 's27 cg'), k.C.lgreen)}${k.box('p1', 10, 72, 450, 92, k.in(235, 110, 'and one more: 3 left', 's32') + k.in(235, 147, 'read only', 's27 ct'), k.C.lamber)}
        ${k.t('q', 0, 218, 'write: 4 of 6   ·   read: 3 of 6', 's36')}${k.t('e', 0, 298, 'one pantry for all the cooks', 's40 cg')}`,
      anim: a => { a.pop('v', 0.4); a.pop('z0 z1 z2', 0.7, 0.15); a.pop('c0 c1 c2 c3 c4 c5', 1.2, 0.1); a.pop('w', 2.4); a.arr('a0', 2.8, 0.3); a.pop('r0 r1 r2', 3.6, 0.15); a.arr('b0 b1 b2', 4.2, 0.3); a.fin('q', 5.2); a.pop('x0 x1', 6.2, 0.1); a.pop('p0', 6.7); a.pop('x2', 7.8); a.pop('p1', 8.2); a.fin('e', 9.6); }
    },
    {
      name: "Capacity", h2: "DynamoDB: count the boxes",
      simple: "The lift takes boxes of 4 kilos. A parcel of 6 kilos needs two boxes, because half a box does not exist. If you accept a parcel that may be one minute old, two of them go for the price of one.",
      tech: "One **read unit** (RCU) is one **strongly consistent** read per second of up to **4 KB**, or **two** eventually consistent ones. One **write unit** (WCU) is one write per second of up to **1 KB**. Always **round up** per item. 80 reads per second of 6 KB: 6 / 4 is 2 units, so 160. Eventually consistent: 80. 40 writes of 1.5 KB: 2 units each, so 80. A transaction costs double. **On-demand** mode: pay per request, no planning, good for new or jumpy load. **Provisioned** with auto scaling: cheaper for steady load. One **partition** gives at most 3,000 read and 1,000 write units, so a bad key becomes a **hot partition**.",
      say: "I round item size up to 4 KB for reads and 1 KB for writes, and halve reads if eventual consistency is fine. On-demand for unpredictable traffic, provisioned with auto scaling for steady traffic.",
      draw: k => `
        ${k.t('h0', -235, -282, '80 reads per second, 6 KB', 's32')}${k.box('a0', -400, -255, 150, 84, k.in(-325, -203, '4 KB', 's30 m'), k.C.lblue, 8)}${k.box('a1', -240, -255, 75, 84, k.in(-202, -203, '2', 's30 m'), k.C.lblue, 8)}${k.ring('a2', -240, -255, 150, 84, k.C.depth, 4)}
        ${k.t('m0', -235, -122, '2 units × 80 = 160', 's36 cg')}${k.t('m1', -235, -78, 'a little old is fine: 80', 's30 cd')}
        ${k.t('h1', 235, -282, '40 writes per second, 1.5 KB', 's32')}${k.box('b0', 100, -255, 120, 84, k.in(160, -203, '1 KB', 's30 m'), k.C.lamber, 8)}${k.box('b1', 230, -255, 60, 84, k.in(260, -203, '.5', 's28 m'), k.C.lamber, 8)}${k.ring('b2', 230, -255, 120, 84, k.C.depth, 4)}
        ${k.t('m2', 235, -122, '2 units × 40 = 80', 's36 cg')}${k.t('m3', 235, -78, 'always round up', 's30 cd')}
        ${k.box('o', -460, -45, 450, 110, k.in(-235, 0, 'on-demand', 's36') + k.in(-235, 42, 'new or jumpy load', 's28 cd'), k.C.lpurple)}${k.box('p', 10, -45, 450, 110, k.in(235, 0, 'provisioned', 's36') + k.in(235, 42, 'steady load, cheaper', 's28 cd'), k.C.lgreen)}
        ${k.t('q', 0, 118, 'one partition: 3,000 read, 1,000 write units', 's32')}
        ${[['shop 1', 420, 'lterra'], ['shop 2', 90, 'lgreen'], ['shop 3', 60, 'lgreen']].map(([n, w, c], i) => k.t('n' + i, -390, 166 + i * 38, n, 's26') + k.box('g' + i, -320, 144 + i * 38, w, 28, '', k.C[c], 5)).join('')}${k.t('g', 285, 170, 'hot partition', 's32 ct')}${k.t('gg', 285, 208, 'choose a better key', 's28 cg')}
        ${k.t('e', 0, 310, 'half a box does not exist', 's38 cg')}`,
      anim: a => { a.fin('h0', 0.4); a.draw('a2', 0.8, 0.3); a.pop('a0', 1); a.pop('a1', 1.4); a.fin('m0', 2.2); a.fin('m1', 3); a.fin('h1', 4); a.draw('b2', 4.4, 0.3); a.pop('b0', 4.6); a.pop('b1', 5); a.fin('m2', 5.7); a.fin('m3', 6.3); a.pop('o', 7.1); a.pop('p', 7.7); a.fin('q', 8.5); a.fin('n0 n1 n2', 9); a.pop('g0 g1 g2', 9.2, 0.3); a.fin('g gg', 10); a.fin('e', 10.8); }
    },
    {
      name: "Indexes", h2: "A second order for the same book",
      simple: "The guest book is sorted by guest. \"Show me all open orders\" would mean reading every page. So a helper keeps a second book, sorted by status. It is a moment behind the first one.",
      tech: "The table has the key `customer` + `date`. For \"all open orders\" you need a **global secondary index** (GSI): another partition key, its own capacity, can be added **at any time**, and is always **eventually consistent**. A **local secondary index** (LSI) keeps the same partition key with another sort key. It must be made **with the table**, but it can read strongly. Trick: a **sparse** index holds only items that have the attribute, so only open orders are in it. More helpers: **DAX**, a cache in front, answers in microseconds. **TTL** deletes old items for free. **Global tables** allow writes in several regions; by default the last write wins.",
      say: "I add a GSI for each extra access pattern and accept eventual consistency there. LSIs must be created with the table. Sparse indexes keep small sets, such as open orders, cheap to query.",
      draw: k => `
        ${k.box('t', -460, -310, 430, 270, k.in(-245, -268, 'table: by customer', 's31') + ['asha   packed', 'meena  open', 'ravi   packed', 'zoya   open'].map((r, i) => k.in(-245, -218 + i * 48, r, 's30 m')).join(''), k.C.card)}
        ${k.arrow('a', -22, -175, 42, -175, k.C.green, 6)}${k.t('at', 10, -205, 'copy', 's25 cd')}
        ${k.box('g', 50, -310, 410, 270, k.in(255, -268, 'GSI: by status', 's31'), k.C.lgreen)}${k.box('g0', 80, -235, 350, 60, k.in(255, -195, 'open  meena', 's30 m'), k.C.card, 8)}${k.box('g1', 80, -160, 350, 60, k.in(255, -120, 'open  zoya', 's30 m'), k.C.card, 8)}${k.t('gt', 255, -62, 'only open orders', 's27 cg ns')}
        ${[['GSI', 'another key, any time', 'a moment behind', 'lgreen'], ['LSI', 'same key, other order', 'only with a new table', 'lamber']].map(([n, x, y, c], i) => k.box('k' + i, -460 + i * 470, -10, 450, 130, k.in(-235 + i * 470, 32, n, 's36 m') + k.in(-235 + i * 470, 70, x, 's28') + k.in(-235 + i * 470, 104, y, 's26 cd'), k.C[c])).join('')}
        ${[['DAX', 'microseconds'], ['TTL', 'deletes old items'], ['global tables', 'write in 2 regions']].map(([n, d], i) => k.box('h' + i, -460 + i * 310, 145, 296, 96, k.in(-312 + i * 310, 186, n, 's32') + k.in(-312 + i * 310, 223, d, 's26 cd'), k.C.lblue)).join('')}
        ${k.t('e', 0, 308, 'one index for each new question', 's40 cg')}`,
      anim: a => { a.pop('t', 0.4); a.arr('a', 2, 0.4); a.fin('at', 2.2); a.pop('g', 2.5); a.pop('g0', 3); a.pop('g1', 3.4); a.fin('gt', 3.9); a.pop('k0', 5); a.pop('k1', 5.8); a.pop('h0 h1 h2', 7, 0.5); a.fin('e', 9.2); }
    },
    {
      name: "Moving", h2: "Move the database while the shop is open",
      simple: "First you carry the old books to the new shop. Meanwhile a boy writes down each new line and brings it after them. When both books are equal, you change the sign on the door.",
      tech: "**DMS** (Database Migration Service) does it in two parts: **full load** copies all rows, and **change data capture** (CDC) reads the transaction log and brings each new change after it. When the delay is near zero, you stop writes for a minute, check the counts, and point the app to the new database. The same kind of database (Postgres to Aurora Postgres) is easy. A different one (Oracle to Postgres) first needs the **Schema Conversion Tool** for tables and procedures. Keep the old one for some days as a way **back**. For files, not databases: **DataSync**. For whole servers: **Application Migration Service**.",
      say: "I use DMS with full load plus change data capture, SCT when the engine changes, validate row counts, cut over in a short window, and keep a rollback path.",
      draw: k => `
        ${k.sym('o', 'db', -370, -210, 130, 130, 'old: Oracle', 's30')}${k.sym('n', 'db', 370, -210, 130, 130, 'new: Aurora', 's30')}${k.box('m', -90, -265, 180, 110, k.in(0, -198, 'DMS', 's38'), k.C.focus)}
        ${k.arrow('a0', -292, -235, -100, -235, k.C.blue, 6)}${k.arrow('a1', 100, -235, 292, -235, k.C.blue, 6)}${k.t('l0', -195, -258, 'all rows', 's27 cd')}${k.arrow('b0', -292, -180, -100, -180, k.C.green, 6)}${k.arrow('b1', 100, -180, 292, -180, k.C.green, 6)}${k.t('l1', -195, -138, 'each change', 's27 cg')}${k.dot('d0', -300, -180, k.C.green, 13)}${k.dot('d1', -300, -180, k.C.green, 13)}
        ${k.box('s', -210, -100, 420, 68, k.in(0, -57, 'other kind of database? SCT first', 's25'), k.C.lpurple, 34)}
        ${k.line('ax', -460, 60, 460, 60, k.C.ink, 5)}${[['full load', -390, 'blue'], ['catch up', -130, 'green'], ['stop writes', 130, 'terra'], ['open again', 390, 'green']].map(([t, x, c], i) => k.dot('p' + i, x, 60, k.C[c], 16) + k.t('q' + i, x, 20, t, 's28')).join('')}${k.t('q5', 130, 112, 'a minute', 's26 ct')}
        ${[['files', 'DataSync', 'lblue'], ['whole servers', 'Application Migration', 'lblue'], ['the old one', 'keep it for some days', 'lamber']].map(([n, d, c], i) => k.box('k' + i, -460 + i * 310, 135, 296, 100, k.in(-312 + i * 310, 178, n, 's31') + k.in(-312 + i * 310, 216, d, 's26 cd'), k.C[c])).join('')}
        ${k.t('e', 0, 308, 'closed for a minute, not for a weekend', 's38 cg')}`,
      anim: a => { a.pop('o', 0.4); a.pop('n', 0.8); a.pop('m', 1.2); a.arr('a0', 1.8, 0.3); a.arr('a1', 2.1, 0.3); a.fin('l0', 2.2); a.arr('b0', 3.2, 0.3); a.arr('b1', 3.5, 0.3); a.fin('l1', 3.6); a.fly('d0', [[-300, -180], [300, -180]], 4, 1.1); a.fly('d1', [[-300, -180], [300, -180]], 4.5, 1.1); a.pop('s', 5.8); a.draw('ax', 6.6, 0.4); for (let i = 0; i < 4; i++) { a.pop('p' + i, 6.9 + i * 0.6); a.fin('q' + i, 7 + i * 0.6); } a.fin('q5', 8.3); a.pop('k0 k1 k2', 9.2, 0.3); a.fin('e', 10.6); }
    }
  ],
  qa: [
    ["Does a Multi-AZ standby answer reads?", "In the classic setup no. In a Multi-AZ cluster the two standbys do."],
    ["How many of the six copies must confirm a write in Aurora?", "Four. For a read three are enough."],
    ["80 strongly consistent reads per second of 6 KB. How many RCU?", "160. Each item needs 2 units."],
    ["GSI or LSI: which can you add later?", "Only a GSI. An LSI is made together with the table."],
    ["How do you move a live database with little downtime?", "DMS with full load and change data capture, then a short switch."]
  ]
});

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

BE.chapter({
  n: 11, title: "When a whole region is gone", lines: ["When a whole", "region is gone"],
  topics: [["RPO and RTO", "four plans", "pilot light"], ["the switch", "safe backups", "nines"]],
  example: "Running example: 10:00 in the morning, the main region does not answer",
  blurb: "RPO and RTO on a clock, the four recovery plans and their price, what runs in a pilot light and a warm standby, the switch with Route 53, backups that nobody can delete, and how to count nines.", lesson: "backup",
  covers: "disaster recovery on AWS, RPO and RTO, backup and restore, pilot light, warm standby, multi-site active-active, Route 53 failover routing and health checks, Aurora Global Database, S3 Cross-Region Replication, S3 versioning and Object Lock, AWS Backup and Vault Lock, availability in series and in parallel",
  intro: "The exam loves this chapter, and so does every bank. Two questions decide everything: how much may we lose, and how long may we be closed? The answer has a price.",
  points: ["Two numbers that decide everything", "Four plans from cheap to instant", "What is on and what is off", "How long the switch really takes", "Why three times 99.9 is not 99.9"],
  scenes: [
    {
      name: "RPO and RTO", h2: "How much is lost, how long are we closed?",
      simple: "You write your diary each night. The bag with it is stolen in the morning. The pages since last night are gone: that is the first number. Buying a new bag takes until noon: that is the second.",
      tech: "**RPO** (recovery point objective): how much **data** may be lost, measured in time, back to the last copy. **RTO** (recovery time objective): how long the **service** may be down. Both are wishes of the business, not of the technicians, and each kind of data can have its own: orders five minutes, holiday photos one day. A backup every night gives an RPO of up to **24 hours**. Asynchronous copies give seconds. **Zero** loss needs a synchronous copy, which works between zones, but is slow between regions. Smaller numbers cost more, so always ask first: what does one hour closed cost us?",
      say: "RPO is the maximum acceptable data loss, RTO the maximum acceptable downtime. I ask the business for both per system, then pick the cheapest strategy that meets them.",
      draw: k => `
        ${k.line('ax', -440, -150, 440, -150, k.C.ink, 7)}
        ${[['02:00', -380, 'green', 'last copy'], ['10:00', 40, 'terra', 'it breaks'], ['13:00', 370, 'green', 'open again']].map(([t, x, c, w], i) => k.dot('p' + i, x, -150, k.C[c], 20) + k.t('t' + i, x, -200, t, 's40 m') + k.t('w' + i, x, -252, w, 's30 cd')).join('')}
        ${k.box('l', -380, -110, 410, 88, k.in(-175, -53, '8 hours of orders lost', 's34'), k.C.lterra, 10)}${k.box('d', 50, -110, 320, 88, k.in(210, -53, '3 hours closed', 's34'), k.C.lamber, 10)}
        ${k.t('lt', -175, 28, 'RPO: how much may be lost?', 's34 ct')}${k.t('dt', 215, 72, 'RTO: how long may we be closed?', 's32')}
        ${[['a copy each night', 'up to 24 hours', 'lterra'], ['a copy that follows', 'seconds', 'lamber'], ['written in both at once', 'zero', 'lgreen']].map(([n, v, c], i) => k.box('k' + i, -460 + i * 310, 110, 296, 116, k.in(-312 + i * 310, 156, n, 's27') + k.in(-312 + i * 310, 202, v, 's33'), k.C[c])).join('')}
        ${k.t('e', 0, 302, 'the shop owner decides both numbers', 's40 cg')}`,
      anim: a => { a.draw('ax', 0.3, 0.6); a.pop('p0', 1); a.fin('t0 w0', 1.1); a.pop('p1', 2); a.fin('t1 w1', 2.1); a.shake('p1', 2.4); a.pop('p2', 3.4); a.fin('t2 w2', 3.5); a.pop('l', 4.4); a.fin('lt', 5); a.pop('d', 6); a.fin('dt', 6.6); a.pop('k0', 7.6); a.pop('k1', 8.2); a.pop('k2', 8.8); a.fin('e', 9.9); }
    },
    {
      name: "Four plans", h2: "Four plans, from cheap to instant",
      simple: "Your shop burns down. Do you have the recipe in a bank box? A small stove that is always warm? A second small shop? Or two full shops that sell every day?",
      tech: "**Backup and restore**: only copies in another region. After the disaster you build everything new from code (CloudFormation). Hours, very cheap. **Pilot light**: the **database** runs and follows, the servers are switched off. Tens of minutes. **Warm standby**: a **small** but complete copy runs all the time and only has to grow. Minutes. **Multi-site active-active**: both regions serve customers now. Seconds, the most expensive, and hard, because data is written in two places. For the exam read the numbers in the question and take the **cheapest** plan that still fits. Several zones in one region protect against a broken building, not a broken region.",
      say: "Backup and restore for hours, pilot light for tens of minutes, warm standby for minutes, active-active for near zero. I choose the cheapest one that meets the RTO and RPO.",
      draw: k => `
        ${[['backup', 'only copies', 'hours', 60, 'lblue'], ['pilot light', 'database runs', '10 to 60 min', 120, 'lgreen'], ['warm standby', 'small, complete', 'minutes', 210, 'lamber'], ['active-active', 'both sell', 'seconds', 330, 'lterra']].map(([n, w, t, h, c], i) => k.box('b' + i, -460 + i * 235, 60 - h, 215, h, '', k.C[c]) + k.t('n' + i, -352 + i * 235, 102, n, 's30') + k.t('w' + i, -352 + i * 235, 138, w, 's26 cd') + k.t('t' + i, -352 + i * 235, 182, t, 's32 cg')).join('')}
        ${k.t('c', -300, -275, 'what it costs', 's34 ct')}${k.arrow('ca', -330, -205, -60, -270, k.C.terra, 6)}
        ${k.t('q', 0, 245, 'take the cheapest one that is fast enough', 's34')}${k.t('e', 0, 312, 'fast is expensive', 's42 cg')}`,
      anim: a => { for (let i = 0; i < 4; i++) { a.pop('b' + i, 0.5 + i * 1.5); a.fin('n' + i, 0.8 + i * 1.5); a.fin('w' + i, 1.1 + i * 1.5); a.fin('t' + i, 1.5 + i * 1.5); } a.fin('c', 7); a.arr('ca', 7.2, 0.5); a.fin('q', 8.3); a.fin('e', 9.3); }
    },
    {
      name: "What runs", h2: "Pilot light or warm standby: what is on?",
      simple: "In the first house only the little flame of the boiler burns. To shower you must first heat the water. In the second house a small shower already runs. You only open the tap wider.",
      tech: "In both the **data** must already be there: **Aurora Global Database** (usually under a second behind), an RDS **cross-region read replica**, **DynamoDB global tables**, and **S3 Cross-Region Replication** (it copies only **new** objects; older ones need a batch job). **Pilot light**: no server runs, the Auto Scaling group stands at **0**, images (AMI, containers) are already copied. **Warm standby**: 2 servers instead of 20, a real request works at any moment, so you can test it each day. Do not forget the small things: **secrets**, **KMS keys**, certificates and **service quotas** must exist in the second region too.",
      say: "Pilot light keeps the data layer live and compute at zero. Warm standby runs a scaled-down full stack. Both need images, secrets, keys, certificates and quotas ready in the second region.",
      draw: k => `
        ${[['main region', -460, 'lblue'], ['pilot light', -150, 'lgreen'], ['warm standby', 160, 'lamber']].map(([n, x, c], i) => k.box('b' + i, x, -315, 300, 400, k.in(x + 150, -272, n, 's34'), k.C[c])).join('')}
        ${Array.from({ length: 6 }, (_, i) => k.sym('m' + i, 'server', -390 + (i % 3) * 80, -190 + (i > 2 ? 90 : 0), 54, 72, '')).join('')}${k.sym('d0', 'db', -310, 25, 90, 90, '')}
        ${[0, 1, 2].map(i => k.ring('o' + i, -107 + i * 80, -226, 54, 72, k.C.depth, 4)).join('')}${k.t('ot', 0, -110, 'servers: 0', 's30 ct ns')}${k.sym('d1', 'db', 0, 25, 90, 90, '')}
        ${k.sym('s0', 'server', 270, -190, 54, 72, '')}${k.sym('s1', 'server', 350, -190, 54, 72, '')}${k.t('st', 310, -110, 'servers: 2', 's30 cg ns')}${k.sym('d2', 'db', 310, 25, 90, 90, '')}
        ${k.arrow('r0', -255, 25, -55, 25, k.C.green, 6)}${k.path('r1', 'M-262 58 C -150 140, 170 140, 256 62', k.C.green, 6)}
        ${k.t('rt', 0, 150, 'the data follows all the time', 's32 cg')}
        ${k.box('f', -460, 170, 920, 76, k.in(0, 219, 'copy these too: images, secrets, keys, certificates, limits', 's32'), k.C.lpurple, 14)}
        ${k.t('e', 0, 312, 'the data first, the servers can come later', 's38 cg')}`,
      anim: a => { a.pop('b0', 0.4); a.pop('m0 m1 m2 m3 m4 m5', 0.7, 0.08); a.pop('d0', 1.4); a.pop('b1', 2.4); a.draw('o0 o1 o2', 2.8, 0.3); a.fin('ot', 3.2); a.pop('d1', 3.6); a.arr('r0', 4, 0.4); a.pop('b2', 5); a.pop('s0 s1', 5.4, 0.1); a.fin('st', 5.7); a.pop('d2', 6); a.draw('r1', 6.4, 0.5); a.fin('rt', 7.1); a.pop('f', 8); a.fin('e', 9.3); }
    },
    {
      name: "The switch", h2: "The switch: how long does it really take?",
      simple: "A boy knocks at the shop door every 30 seconds. After three times without an answer he changes the sign at the corner. But people who read the old sign a moment ago still walk the wrong way.",
      tech: "A **Route 53 health check** asks every **30 seconds** (or 10, for more money). After **3** misses it says unhealthy, and the **failover** record gives out the second address. Then clients still use the old answer until the **TTL** ends. So 3 × 30 + 60 = **150 seconds**. With 10 second checks: 90. **Global Accelerator** needs no DNS change and is quicker. Before the switch: is the second database **promoted** to writer? Does it have all the rows? Is there enough capacity? Many companies let a person press the button, because a **false alarm** is also a disaster. **Practise** it each quarter. A plan that nobody has tried is only a wish.",
      say: "Failover time is detection plus DNS TTL: three missed 30 second checks plus a 60 second TTL is about two and a half minutes. I promote the database first and rehearse the failover regularly.",
      draw: k => `
        ${k.sym('u', 'user', -410, -190, 70, 86, 'guest', 's28')}${k.box('r', -250, -245, 210, 110, k.in(-145, -178, 'Route 53', 's34'), k.C.focus)}${k.arrow('a', -365, -190, -260, -190)}
        ${k.box('m', 130, -315, 330, 100, k.in(295, -253, 'main region', 's34'), k.C.lterra)}${k.box('s', 130, -165, 330, 100, k.in(295, -103, 'second region', 's34'), k.C.lgreen)}${k.no('x', 130, -315, 28)}${k.arrow('b0', -32, -215, 118, -262, k.C.terra)}${k.arrow('b1', -32, -165, 118, -118, k.C.green, 6)}
        ${[0, 1, 2].map(i => k.no('k' + i, 0 + i * 44, -300, 17)).join('')}
        ${k.box('t0', -460, -30, 184, 84, k.in(-368, 24, '30 s', 's32'), k.C.lterra, 6)}${k.box('t1', -270, -30, 184, 84, k.in(-178, 24, '30 s', 's32'), k.C.lterra, 6)}${k.box('t2', -80, -30, 184, 84, k.in(12, 24, '30 s', 's32'), k.C.lterra, 6)}${k.box('t3', 110, -30, 350, 84, k.in(285, 24, 'TTL 60 s', 's32'), k.C.lamber, 6)}
        ${k.t('q', -178, 95, 'three knocks, no answer', 's28 cd')}${k.t('q1', 285, 95, 'the old sign still works', 's28 cd')}
        ${k.t('sum', 0, 155, '3 × 30 + 60 = 150 seconds', 's40')}
        ${k.box('p', -460, 185, 920, 68, k.in(0, 230, 'first promote the database, then change the sign', 's32'), k.C.lpurple, 14)}${k.t('e', 0, 312, 'practise it before you need it', 's40 cg')}`,
      anim: a => { a.pop('u', 0.3); a.pop('r', 0.6); a.arr('a', 0.9, 0.2); a.pop('m', 1.1); a.arr('b0', 1.4, 0.3); a.pop('s', 1.8); a.pop('x', 2.8); a.pop('k0', 3.4); a.pop('t0', 3.4); a.pop('k1', 4.1); a.pop('t1', 4.1); a.pop('k2', 4.8); a.pop('t2', 4.8); a.fin('q', 5.1); a.out('b0', 5.6); a.arr('b1', 5.8, 0.4); a.pop('t3', 6.2); a.fin('q1', 6.5); a.fin('sum', 7.4); a.pop('p', 8.4); a.fin('e', 9.5); }
    },
    {
      name: "Safe backups", h2: "A backup that nobody can delete",
      simple: "A thief who has the key of the house also has the key of the safe in it. So the second copy lies in another house, behind a clock lock. Not even the owner can open it before the time.",
      tech: "Attackers delete the backups **first**. Three rules: another **account**, another **region**, and a **lock**. **AWS Backup** makes plans for RDS, DynamoDB, EFS, EBS and more in one place, copies across accounts and regions, and **Vault Lock** in compliance mode cannot be opened even by root once its waiting time is over. For **S3**: **versioning** (a delete only puts a marker on top), and **Object Lock**: **governance** mode lets special people through, **compliance** mode lets nobody. RDS and DynamoDB have **point-in-time recovery** up to 35 days back, exact to the second. It always restores into a **new** database. And test it: a backup is good only after a **restore** has worked.",
      say: "I copy backups to a separate account and region with AWS Backup, protect them with Vault Lock or S3 Object Lock in compliance mode, use point-in-time recovery, and test restores.",
      draw: k => `
        ${k.box('h', -460, -310, 330, 220, k.in(-295, -268, 'your account', 's30'), k.C.lblue)}${k.sym('d', 'db', -370, -180, 84, 84, '')}${k.sym('b', 'doc', -230, -180, 66, 84, '')}${k.t('bt', -295, -108, 'data and copy', 's26 ns cd')}${k.no('x', -370, -180, 24)}${k.no('y', -230, -180, 24)}
        ${k.arrow('a', -122, -200, -42, -200, k.C.green, 6)}
        ${k.box('o', -34, -310, 494, 220, k.in(213, -268, 'other account, other region', 's30'), k.C.lgreen)}${k.sym('c', 'doc', 80, -175, 76, 96, '')}${k.sym('l', 'lock', 170, -175, 60, 76, '')}${k.t('lt', 335, -185, 'locked for', 's29 ns')}${k.t('lu', 335, -145, '30 days', 's36 ns cg')}${k.ok('ok', 460, -310, 26)}
        ${[['governance', 'special people may', 'lamber'], ['compliance', 'nobody, not even root', 'lgreen']].map(([n, t, c], i) => k.box('g' + i, -460 + i * 470, -60, 450, 100, k.in(-235 + i * 470, -18, n, 's34') + k.in(-235 + i * 470, 22, t, 's28 cd'), k.C[c])).join('')}
        ${[['versioning', 'delete = a marker'], ['any second', 'up to 35 days back'], ['new database', 'after each restore']].map(([n, t], i) => k.box('k' + i, -460 + i * 310, 65, 296, 105, k.in(-312 + i * 310, 109, n, 's32') + k.in(-312 + i * 310, 149, t, 's27 cd'), k.C.lpurple)).join('')}
        ${k.t('q', 0, 230, 'never tried to restore? Then you have no backup', 's34')}${k.t('e', 0, 306, 'another house, and a clock lock', 's40 cg')}`,
      anim: a => { a.pop('h', 0.4); a.pop('d', 0.7); a.pop('b', 1.1); a.fin('bt', 1.3); a.pop('o', 2); a.arr('a', 2.4, 0.3); a.pop('c', 2.8); a.pop('l', 3.3); a.fin('lt lu', 3.6); a.pop('x y', 4.8, 0.2); a.shake('h', 4.9); a.pop('ok', 5.6); a.pop('g0', 6.4); a.pop('g1', 7); a.pop('k0 k1 k2', 7.9, 0.3); a.fin('q', 9.3); a.fin('e', 10.1); }
    },
    {
      name: "Nines", h2: "Counting nines",
      simple: "Three friends each come on time 9 days of 10. Only if all three must be there, it often fails. If one of three is enough, it almost never fails.",
      tech: "**In a row** you multiply: a request needs the load balancer, the server and the database, each 99.9%: 0.999 × 0.999 × 0.999 = **99.7%**. Each new part in the chain makes it worse. **Side by side** you multiply the **failures**: two servers with 99% each, one is enough: 1 − 0.01 × 0.01 = **99.99%**. That is why you put servers in two zones. In time per year: 99% is 3.65 **days**, 99.9% is 8.8 **hours**, 99.99% is 53 **minutes**, 99.999% is about 5 **minutes**. Careful: the calculation is true only if they do not break **together**, for example because of the same bad release.",
      say: "Serial availability multiplies, so chains get weaker. Redundant components multiply failure rates, so two 99 percent instances give 99.99, if failures are independent. Four nines is about 53 minutes a year.",
      draw: k => `
        ${k.t('h0', -235, -282, 'all three must work', 's32')}${[0, 1, 2].map(i => k.box('r' + i, -455 + i * 152, -255, 130, 90, k.in(-390 + i * 152, -198, '99.9', 's34 m'), k.C.lamber)).join('')}${k.arrow('c0', -322, -210, -306, -210, k.C.ink, 4, 9)}${k.arrow('c1', -170, -210, -154, -210, k.C.ink, 4, 9)}${k.t('m0', -235, -105, '99.7 %', 's50 ct')}
        ${k.t('h1', 235, -282, 'one of two is enough', 's32')}${k.box('s0', 100, -262, 270, 56, k.in(235, -222, '99', 's34 m'), k.C.lgreen)}${k.box('s1', 100, -196, 270, 56, k.in(235, -156, '99', 's34 m'), k.C.lgreen)}${k.t('m1', 235, -85, '99.99 %', 's50 cg')}
        ${k.t('y', 0, -10, 'closed in one year', 's32 cd')}
        ${[['99 %', '3.65 days', 'lterra'], ['99.9 %', '8.8 hours', 'lamber'], ['99.99 %', '53 minutes', 'lgreen'], ['99.999 %', '5 minutes', 'lgreen']].map(([n, t, c], i) => k.box('n' + i, -460 + i * 233, 15, 221, 130, k.in(-350 + i * 233, 68, n, 's36') + k.in(-350 + i * 233, 118, t, 's31'), k.C[c])).join('')}
        ${k.t('q', 0, 205, 'a bad release breaks both at the same time', 's32 ct')}${k.t('e', 0, 295, 'a chain gets weaker, a pair gets stronger', 's40 cg')}`,
      anim: a => { a.fin('h0', 0.4); a.pop('r0', 0.8); a.arr('c0', 1.1, 0.1); a.pop('r1', 1.2); a.arr('c1', 1.5, 0.1); a.pop('r2', 1.6); a.fin('m0', 2.4); a.fin('h1', 3.6); a.pop('s0 s1', 4, 0.2); a.fin('m1', 4.9); a.fin('y', 6); for (let i = 0; i < 4; i++) a.pop('n' + i, 6.4 + i * 0.5); a.fin('q', 8.9); a.fin('e', 9.8); }
    }
  ],
  qa: [
    ["A backup each night at 02:00. What is the worst RPO?", "Almost 24 hours: all data since the last copy."],
    ["RTO 15 minutes, as cheap as possible. Which plan?", "Usually a warm standby. A pilot light if starting the servers fits into the 15 minutes."],
    ["What runs in a pilot light?", "The data: a database that follows. The servers are at zero."],
    ["Does S3 replication copy old objects?", "Not by itself, only new ones. For old ones run a batch replication job."],
    ["Three parts in a row with 99.9 percent each?", "About 99.7 percent."]
  ]
});

BE.chapter({
  n: 12, title: "Data and AI on AWS", lines: ["Data", "and AI on AWS"],
  topics: [["streams", "data lake", "warehouse"], ["which tool", "ready AI", "Bedrock"]],
  example: "Running example: what 200 shops sold in one year",
  blurb: "Kinesis shards with real numbers, a data lake with S3, Glue and Athena, why Parquet and partitions save money, Redshift, the tools with one word each, eight ready AI services, and Bedrock against SageMaker.", lesson: "kinesis",
  covers: "Kinesis Data Streams and shards, Amazon Data Firehose, Managed Service for Apache Flink, MSK, data lake on S3, AWS Glue catalog and ETL, Athena cost, Parquet and partitions, Lake Formation, Redshift and column storage, EMR, Amazon Quick, Rekognition, Textract, Transcribe, Polly, Translate, Comprehend, Lex, Personalize, Amazon Bedrock and SageMaker AI",
  intro: "The last part of the exam sounds like a list of brand names. It is easier when you follow the data: it arrives, it is stored, somebody asks a question, and a model learns from it.",
  points: ["5,000 clicks per second: how many shards?", "One question for 1 TB or for 0.3 GB", "Rows for the shop, columns for the boss", "Eight AI services, one word each", "Rent a model or train your own"],
  scenes: [
    {
      name: "Streams", h2: "Kinesis: a belt that keeps what passed",
      simple: "In a queue the letter is gone when somebody takes it. On this belt it stays for a day, and three people can look at the same letter. If one of them sleeps, he winds the belt back.",
      tech: "**Kinesis Data Streams** has **shards**. One shard takes **1,000 records** or **1 MB** per second, whichever is reached first, and gives out 2 MB per second. 5,000 clicks of 0.5 KB: by count 5 shards, by size 2.5 MB, so 3. Take the bigger: **5**. The **partition key** chooses the shard, and only **inside** a shard the order is kept. Data stays **24 hours**, up to 365 days, and can be read again. On-demand mode counts the shards for you. **Data Firehose** needs no code: it collects and drops the data into S3, Redshift or OpenSearch. **Apache Flink** calculates while the data flows. **MSK** is Kafka, run by AWS.",
      say: "I size a stream by the larger of records per second over 1,000 and MB per second. Data Streams for custom, replayable, ordered consumers, Firehose for simple delivery to S3 or Redshift.",
      draw: k => `
        ${Array.from({ length: 5 }, (_, i) => k.box('s' + i, -250, -315 + i * 52, 340, 44, '', k.C.lblue, 22) + [0, 1, 2, 3].map(j => k.dot('d' + i + j, -220 + j * 62 + (i % 2) * 26, -293 + i * 52, [k.C.amber, k.C.green, k.C.terra, k.C.purple, k.C.blue][i], 11)).join('')).join('')}
        ${k.t('c', -365, -190, '5,000', 's44')}${k.t('c2', -365, -152, 'clicks a second', 's26 cd')}${k.t('sh', -80, -26, '5 shards', 's34 cg')}
        ${[['live screen', -315], ['fraud check', -225], ['copy to S3', -135]].map(([t, y], i) => k.arrow('a' + i, 100, -210, 192, y + 40, k.C.ink, 4, 14) + k.box('r' + i, 200, y, 260, 78, k.in(330, y + 50, t, 's31'), k.C.lgreen)).join('')}
        ${k.box('m0', -460, 5, 450, 96, k.in(-235, 45, '5,000 records: 5 shards', 's33') + k.in(-235, 83, 'by count', 's26 cd'), k.C.focus)}${k.box('m1', 10, 5, 450, 96, k.in(235, 45, '2.5 MB: 3 shards', 's33') + k.in(235, 83, 'by size', 's26 cd'), k.C.card)}
        ${[['Data Streams', 'read again, in order', 'lblue'], ['Firehose', 'no code, into S3', 'lgreen'], ['Flink', 'calculate on the way', 'lpurple']].map(([n, t, c], i) => k.box('k' + i, -460 + i * 310, 125, 296, 104, k.in(-312 + i * 310, 169, n, 's33') + k.in(-312 + i * 310, 209, t, 's27 cd'), k.C[c])).join('')}
        ${k.t('e', 0, 302, 'the belt keeps a whole day', 's42 cg')}`,
      anim: a => { a.fin('c c2', 0.3); a.pop('s0 s1 s2 s3 s4', 0.8, 0.15); for (let i = 0; i < 5; i++) a.pop([0, 1, 2, 3].map(j => 'd' + i + j).join(' '), 1.6 + i * 0.15, 0.1); a.fin('sh', 2.8); for (let i = 0; i < 3; i++) { a.arr('a' + i, 3.6 + i * 0.6, 0.2); a.pop('r' + i, 3.8 + i * 0.6); } a.pop('m0', 6); a.pop('m1', 6.7); a.pop('k0', 7.8); a.pop('k1', 8.4); a.pop('k2', 9); a.fin('e', 10); }
    },
    {
      name: "Data lake", h2: "One question: 1 TB or 0.3 GB?",
      simple: "All papers of the year lie in one big hall. To find the sales of one day you could read every page. Or somebody sorts them by day, and puts each column into its own folder.",
      tech: "A **data lake** is just files in **S3**. The **Glue** crawler looks at them and writes a table into the **Data Catalog**. **Athena** then asks with normal **SQL**, no server, and you pay per **TB that is read**. So read less. **Partition** by day: the folder `day=2026-12-23` alone, 1 TB / 365 is about **2.8 GB**. **Parquet** stores columns: a question that needs 2 of 20 columns reads about a tenth, **0.28 GB**. Compression helps again. A **Glue ETL** job changes CSV to Parquet. Also avoid thousands of tiny files. **Lake Formation** decides who may see which table, column or row.",
      say: "S3 holds the data, Glue catalogs and converts it, Athena queries it with SQL and bills per TB scanned. Partitioning and Parquet cut the scanned data, and the cost, by orders of magnitude.",
      draw: k => `
        ${[['S3', 'the files', 'lgreen'], ['Glue', 'what is inside', 'lblue'], ['Athena', 'ask with SQL', 'focus']].map(([n, t, c], i) => k.box('b' + i, -460 + i * 320, -315, 280, 100, k.in(-320 + i * 320, -272, n, 's36') + k.in(-320 + i * 320, -234, t, 's27 cd'), k.C[c]) + (i < 2 ? k.arrow('a' + i, -174 + i * 320, -265, -146 + i * 320, -265, k.C.ink, 5, 14) : '')).join('')}
        ${[['read everything', 860, '1 TB', 'lterra', 'ct'], ['only one day', 40, '2.8 GB', 'lamber', ''], ['and only 2 columns', 14, '0.28 GB', 'lgreen', 'cg']].map(([n, w, v, c, t], i) => k.t('n' + i, -330, -163 + i * 98, n, 's28 cd') + k.box('g' + i, -460, -148 + i * 98, w, 50, '', k.C[c], Math.min(8, w / 3)) + k.t('v' + i, i === 0 ? -30 : -460 + w + 100, -112 + i * 98, v, 's36 ns ' + t)).join('')}
        ${k.code('c', -460, 135, ["SELECT sum(price) FROM sales", "WHERE day = '2026-12-23'"], 560, 28)}${k.t('p', 290, 170, 'partition by day', 's31')}${k.t('q', 290, 214, 'store as Parquet', 's31 cg')}
        ${k.t('e', 0, 312, 'you pay for what you read', 's42 cg')}`,
      anim: a => { a.pop('b0', 0.4); a.arr('a0', 0.9, 0.2); a.pop('b1', 1.1); a.arr('a1', 1.6, 0.2); a.pop('b2', 1.8); a.pop('c', 2.8); a.fin('n0', 4); a.pop('g0', 4.2); a.fin('v0', 4.6); a.fin('p', 5.6); a.fin('n1', 5.8); a.pop('g1', 6); a.fin('v1', 6.4); a.fin('q', 7.4); a.fin('n2', 7.6); a.pop('g2', 7.8); a.fin('v2', 8.2); a.fin('e', 9.4); }
    },
    {
      name: "Warehouse", h2: "Rows for the shop, columns for the boss",
      simple: "The seller needs one full bill: who, what, how much. The boss needs only the prices, but of a million bills. If all prices stand together in one line, the boss is done quickly.",
      tech: "The shop database (**OLTP**: Aurora, DynamoDB) writes and reads **single rows**, thousands per second. The boss asks for sums over years (**OLAP**). A big report on the shop database makes the shop slow, so it goes to a **warehouse**: **Redshift**. It stores **columns**, which are read alone and compress well, and it shares the work between many nodes. **Redshift Serverless** needs no cluster. **Spectrum** asks files in S3 directly. **Zero-ETL** brings the data from Aurora without a pipeline of your own. Athena or Redshift? A question **now and then** over files: Athena. **Many** people, complex joins, all day: Redshift.",
      say: "OLTP systems are row based for single records, warehouses are columnar for aggregates. I keep analytics off the production database: Athena for ad hoc queries on S3, Redshift for heavy, frequent BI.",
      draw: k => {
        const D = [['17', 'asha', '40'], ['18', 'meena', '95'], ['19', 'ravi', '20']];
        const cell = (id, x, y, t, c) => k.box(id, x, y, 104, 56, k.in(x + 52, y + 38, t, 's28'), k.C[c], 5);
        return `
        ${k.t('h0', -250, -282, 'the shop: one full row', 's32')}${D.map((r, i) => r.map((t, j) => cell('a' + i + j, -412 + j * 108, -250 + i * 62, t, i === 1 ? 'focus' : 'card')).join('')).join('')}
        ${k.t('h1', 250, -282, 'the boss: one column', 's32')}${D.map((r, i) => r.map((t, j) => cell('b' + i + j, 80 + j * 122, -250 + i * 62, t, j === 2 ? 'focus' : 'card')).join('')).join('')}
        ${k.t('r0', -250, -22, 'Aurora, DynamoDB', 's34 cg')}${k.t('r1', 250, -22, 'Redshift: 155', 's34 cg')}
        ${k.box('x', -460, 10, 920, 76, k.in(0, 59, 'a big report on the shop database makes the shop slow', 's32'), k.C.lterra, 14)}
        ${[['now and then', 'Athena over S3', 'lgreen'], ['all day, many people', 'Redshift', 'lpurple']].map(([q, s, c], i) => k.box('k' + i, -460 + i * 470, 110, 450, 112, k.in(-235 + i * 470, 156, s, 's35') + k.in(-235 + i * 470, 200, q, 's28 cd'), k.C[c])).join('')}
        ${k.t('e', 0, 300, 'do not ask the seller to count the year', 's38 cg')}`;
      },
      anim: a => { a.fin('h0', 0.3); for (let i = 0; i < 3; i++) a.pop(['a' + i + 0, 'a' + i + 1, 'a' + i + 2].join(' '), 0.7 + i * 0.3, 0.08); a.fin('r0', 2); a.fin('h1', 3); for (let i = 0; i < 3; i++) a.pop(['b' + i + 0, 'b' + i + 1, 'b' + i + 2].join(' '), 3.4 + i * 0.3, 0.08); a.bump('b02', 4.8); a.bump('b12', 5.1); a.bump('b22', 5.4); a.fin('r1', 5.9); a.pop('x', 7); a.pop('k0', 8); a.pop('k1', 8.7); a.fin('e', 9.7); }
    },
    {
      name: "Which tool", h2: "Eight data tools, one word each",
      simple: "In the exam the question describes a job, and the four answers are brand names. So learn the job, not the brand.",
      tech: "**Glue**: clean and change data, and the list of all tables. **Athena**: SQL on files. **EMR**: big **Spark** or Hadoop jobs with your own settings. **MSK**: **Kafka** without running it yourself. **Lake Formation**: **rights** on tables, columns and rows. **OpenSearch**: search in text and logs. **Amazon Quick** (before: QuickSight): **charts** for people without SQL. **DataSync**: move **files** from the office to S3 or EFS. Typical traps: \"existing Kafka code\" is MSK, not Kinesis. \"Existing Spark jobs with full control\" is EMR. \"No servers, only from time to time\" is Glue or Athena.",
      say: "Glue for ETL and the catalog, EMR for Spark with full control, MSK for Kafka, Lake Formation for fine-grained access, OpenSearch for search, Quick for dashboards.",
      draw: k => [['Glue', 'clean and list', 'lblue'], ['Athena', 'SQL on files', 'focus'], ['EMR', 'big Spark jobs', 'lterra'], ['MSK', 'Kafka', 'lpurple'], ['Lake Formation', 'who may see what', 'lgreen'], ['OpenSearch', 'search texts, logs', 'lamber'], ['Amazon Quick', 'charts for all', 'lgreen'], ['DataSync', 'bring files in', 'lblue']].map(([n, d, c], i) => { const x = -460 + (i % 2) * 470, y = -315 + (i >> 1) * 128; return k.box('s' + i, x, y, 450, 112, k.in(x + 225, y + 48, n, 's36') + k.in(x + 225, y + 90, d, 's29 cd'), k.C[c]); }).join('') + k.t('e', 0, 262, 'learn the job, not the brand', 's40 cg'),
      anim: a => { for (let i = 0; i < 8; i++) a.pop('s' + i, 0.4 + i * 0.95); a.fin('e', 8.8); }
    },
    {
      name: "Ready AI", h2: "AI that is already trained",
      simple: "You do not raise a cow to drink one cup of milk. For the common jobs there is a ready service: send it a picture, a sound or a text, and it answers.",
      tech: "**Rekognition**: what is on a **picture** or video, faces, forbidden content. **Textract**: reads **forms** and tables from a scan, not only letters. **Transcribe**: **speech to text**. **Polly**: **text to speech**. **Translate**: languages. **Comprehend**: mood, names and personal data in a **text**. **Lex**: a **chat bot** with steps, for voice too. **Personalize**: \"you may also like\". You call an API, pay per use, and need no data scientist. They fit together: a call center uses Transcribe for the text, Comprehend for the mood, and Translate for the boss in another country. If the question says \"**least effort**\", take a ready one.",
      say: "For standard tasks I use managed AI services by API: Transcribe for speech, Comprehend for sentiment, Textract for documents, Rekognition for images. No model to train or host.",
      draw: k => `
        ${[['Rekognition', 'pictures', 'lblue'], ['Textract', 'forms in a scan', 'lblue'], ['Transcribe', 'speech to text', 'lgreen'], ['Polly', 'text to speech', 'lgreen'], ['Comprehend', 'mood of a text', 'lamber'], ['Translate', 'languages', 'lamber'], ['Lex', 'chat bot', 'lpurple'], ['Personalize', 'you may also like', 'lpurple']].map(([n, d, c], i) => { const x = -460 + (i % 2) * 470, y = -315 + (i >> 1) * 104; return k.box('s' + i, x, y, 450, 92, k.in(x + 225, y + 41, n, 's34') + k.in(x + 225, y + 76, d, 's27 cd'), k.C[c]); }).join('')}
        ${k.sym('p', 'phone', -430, 190, 50, 80, '')}${[['Transcribe', -385], ['Comprehend', -115], ['angry', 180]].map(([t, x], i) => k.arrow('a' + i, x, 190, x + 40, 190, k.C.ink, 5, 14) + k.box('f' + i, x + 48, 155, i === 2 ? 225 : 212, 70, k.in(x + 48 + (i === 2 ? 112 : 106), 201, t, 's30' + (i === 2 ? ' ct' : '')), i === 2 ? k.C.lterra : k.C.card)).join('')}
        ${k.t('e', 0, 302, 'least effort? take the ready one', 's40 cg')}`,
      anim: a => { for (let i = 0; i < 8; i++) a.pop('s' + i, 0.4 + i * 0.7); a.pop('p', 6.6); for (let i = 0; i < 3; i++) { a.arr('a' + i, 7 + i * 0.6, 0.2); a.pop('f' + i, 7.2 + i * 0.6); } a.fin('e', 9.6); }
    },
    {
      name: "Bedrock", h2: "Bedrock or SageMaker: rent or train?",
      simple: "For a wedding you can hire a famous cook for one evening. You tell him your wishes and give him your recipes to read. Or you run a cooking school for years and train your own.",
      tech: "**Bedrock** gives you large models from several companies through **one API**, no servers, pay per token. **Knowledge Bases** let the model read your documents (**RAG**), **Guardrails** block forbidden topics and personal data, **AgentCore** runs agents with tools. Your prompts are not used to train the models. **SageMaker AI** is the workshop: prepare data, **train**, tune, host and watch **your own** model, for example a forecast from your sales. Order of steps: first a good **prompt**, then **RAG**, then **fine-tuning**, and only at the end your own model. Each step costs more money and time than the one before.",
      say: "Bedrock when a foundation model by API is enough, with Knowledge Bases for RAG and Guardrails for safety. SageMaker AI when I need to train and host my own model. I go prompt, RAG, fine-tune, custom.",
      draw: k => `
        ${k.box('b', -460, -315, 450, 250, k.in(-235, -268, 'Bedrock', 's40') + k.in(-235, -228, 'rent a model', 's29 cd'), k.C.lgreen)}${[['Knowledge Bases', 'your papers'], ['Guardrails', 'not allowed'], ['AgentCore', 'uses tools']].map(([n, d], i) => k.t('b' + i, -332, -180 + i * 44, n, 's26 ns') + k.t('c' + i, -105, -180 + i * 44, d, 's26 ns cd')).join('')}
        ${k.box('s', 10, -315, 450, 250, k.in(235, -268, 'SageMaker AI', 's40') + k.in(235, -228, 'train your own', 's29 cd'), k.C.lpurple)}${[['data', 80], ['train', 185], ['tune', 290], ['host', 395]].map(([t, x], i) => k.box('t' + i, x - 46, -185, 92, 66, k.in(x, -142, t, 's27'), k.C.card, 8)).join('')}
        ${[['prompt', 90, 'lgreen'], ['RAG', 140, 'lblue'], ['fine-tuning', 195, 'lamber'], ['own model', 250, 'lterra']].map(([n, h, c], i) => k.box('l' + i, -460 + i * 233, 220 - h, 221, h, k.in(-350 + i * 233, 220 - h + 52, n, 's33'), k.C[c])).join('')}
        ${k.t('q', -290, 20, 'try this first', 's30 cg')}${k.arrow('qa', -330, 36, -350, 116, k.C.green)}
        ${k.t('e', 0, 300, 'climb only as high as you must', 's42 cg')}`,
      anim: a => { a.pop('b', 0.4); for (let i = 0; i < 3; i++) a.fin('b' + i + ' c' + i, 0.9 + i * 0.6); a.pop('s', 3.2); a.pop('t0 t1 t2 t3', 3.7, 0.25); for (let i = 0; i < 4; i++) a.pop('l' + i, 5.6 + i * 0.7); a.fin('q', 8.6); a.arr('qa', 8.8, 0.3); a.fin('e', 9.8); }
    }
  ],
  qa: [
    ["5,000 records per second of 0.5 KB. How many shards?", "5. By count 5, by size 3, take the bigger."],
    ["Data Streams or Firehose for a simple copy into S3?", "Firehose. It needs no code."],
    ["How do you make Athena cheaper?", "Read less: partitions, Parquet, compression."],
    ["Existing Spark jobs with full control?", "EMR. Without servers and settings: Glue."],
    ["Speech of customers to a mood, with least effort?", "Transcribe, then Comprehend."]
  ]
});
