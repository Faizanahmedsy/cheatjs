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
