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
