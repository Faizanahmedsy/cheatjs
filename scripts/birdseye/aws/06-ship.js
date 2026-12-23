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
