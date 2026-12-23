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
