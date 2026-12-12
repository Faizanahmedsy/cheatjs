<callout icon="⭐" color="blue_bg">
<b>Single source of truth.</b> Everything for the SAA-C03 exam lives on this page and its subpages. If it is not here, it is not part of the plan.
</callout>

<table-of-contents />

## 📋 Exam at a glance

| Item | Detail |
| --- | --- |
| Exam code | SAA-C03 (Solutions Architect – Associate) |
| Questions | 65 total: 50 scored + 15 unscored (you can't tell which ones are unscored) |
| Question types | Multiple choice (1 right out of 4) and multiple response (2+ right out of 5+) |
| Time | 130 minutes (about 2 minutes per question) |
| Passing score | 720 out of 1000 (scaled score) |
| Negative marking | None. A blank answer is just wrong, so <b>never leave a question blank</b> |
| Scoring | You need to pass the whole exam, not each domain separately |
| Fee | USD 150 (check when booking) |

## 🗺️ How to use this page

1. Read the <b>Scenario Question Playbook</b> subpage first. It teaches you how to think like the exam.
2. Study domain by domain (Domain 1 → 4). Domain 1 is the biggest (30%).
3. Use the <b>AWS Services Encyclopedia</b> subpage whenever you meet a service name you don't know.
4. Tick the progress tracker below as each topic is done.

## 📊 Progress tracker

- [ ] Scenario Question Playbook read
- [ ] Services Encyclopedia skimmed once
- [x] Domain 1 · 1.1 Secure access to AWS resources
- [x] Domain 1 · 1.2 Secure workloads and applications
- [x] Domain 1 · 1.3 Data security controls
- [x] Domain 2 · 2.1 Scalable and loosely coupled architectures
- [ ] Domain 2 · 2.2 Highly available and fault-tolerant architectures
- [ ] Domain 3 · 3.1 High-performing storage
- [ ] Domain 3 · 3.2 High-performing compute
- [ ] Domain 3 · 3.3 High-performing databases
- [ ] Domain 3 · 3.4 High-performing networks
- [ ] Domain 3 · 3.5 Data ingestion and transformation
- [ ] Domain 4 · 4.1 Cost-optimized storage
- [ ] Domain 4 · 4.2 Cost-optimized compute
- [ ] Domain 4 · 4.3 Cost-optimized databases
- [ ] Domain 4 · 4.4 Cost-optimized networks
- [ ] Full practice test 1 (score: \_\_ )
- [ ] Full practice test 2 (score: \_\_ )
- [ ] Full practice test 3 (score: \_\_ )

## 📚 Full syllabus (official SAA-C03 exam guide)

The exam has <b>4 domains</b> (chapters). Each domain has <b>task statements</b> (topics). The % shows how much of the exam comes from that domain.

| Domain | Weight | In simple words |
| --- | --- | --- |
| 1. Design Secure Architectures | 30% | Keep the bad people out and the data safe |
| 2. Design Resilient Architectures | 26% | Keep the app running even when things break or traffic jumps |
| 3. Design High-Performing Architectures | 24% | Make it fast — pick the right storage, compute, database, network |
| 4. Design Cost-Optimized Architectures | 20% | Get the same result for the least money |

### Domain 1 — Design Secure Architectures (30%)

<b>1.1 Design secure access to AWS resources</b>

- Simple words: who is allowed to enter which room, and how we check their ID.
- Topics: IAM users, groups, roles, policies · least privilege · MFA for root and users · STS, role switching, cross-account access · IAM Identity Center (SSO) and federation · AWS Organizations, SCPs, Control Tower · resource policies · shared responsibility model · Regions and AZs.

<b>1.2 Design secure workloads and applications</b>

- Simple words: building walls, gates and guards around your app and network.
- Topics: VPC security — security groups, NACLs, route tables, NAT gateways · public vs private subnets · Shield, WAF, Secrets Manager, Cognito, GuardDuty, Macie · DDoS and SQL injection threats · secure external connections (VPN, Direct Connect) · service endpoints, ports and protocols.

<b>1.3 Determine appropriate data security controls</b>

- Simple words: locking the data itself, so even if someone gets in, they can't read it.
- Topics: encryption at rest (KMS) and in transit (ACM / TLS) · key policies and key rotation · certificate renewal · backups and replication · data lifecycle, retention, classification · compliance needs.

### Domain 2 — Design Resilient Architectures (26%)

<b>2.1 Design scalable and loosely coupled architectures</b>

- Simple words: build the app like LEGO blocks so one block breaking or getting busy doesn't stop the rest.
- Topics: API Gateway · SQS, SNS, EventBridge (pub/sub, event-driven) · Step Functions · microservices (stateless vs stateful) · horizontal vs vertical scaling · caching and CDN · ALB load balancing · multi-tier apps · Lambda, Fargate (serverless) · ECS, EKS (containers) · read replicas · Transfer Family · purpose-built services.

<b>2.2 Design highly available and/or fault-tolerant architectures</b>

- Simple words: always have a spare tyre, a backup generator and a second shop in another city.
- Topics: Regions, AZs, Route 53 failover · disaster recovery (backup & restore, pilot light, warm standby, active-active) · RPO and RTO · no single point of failure · Multi-AZ and multi-Region services · RDS Proxy · service quotas and throttling · storage durability and replication · immutable infrastructure and automation · X-Ray observability · managed AI services (Comprehend, Polly) · making legacy apps more reliable.

### Domain 3 — Design High-Performing Architectures (24%)

<b>3.1 High-performing and scalable storage</b>

- Simple words: choose the right kind of cupboard — a shared almirah, a personal locker, or an endless warehouse.
- Topics: object vs file vs block storage · S3, EFS, EBS, FSx · hybrid storage · storage that grows with future needs.

<b>3.2 High-performing and elastic compute</b>

- Simple words: choose the right worker, and hire more or fewer of them automatically.
- Topics: EC2 instance types · EC2 Auto Scaling and AWS Auto Scaling · scaling metrics and triggers · Lambda (including memory sizing), Fargate · Batch, EMR · edge and distributed computing · decoupling so parts scale on their own.

<b>3.3 High-performing databases</b>

- Simple words: pick the right type of register for the job and keep the most-used pages on your desk.
- Topics: relational vs NoSQL vs in-memory vs serverless databases · RDS engines (MySQL vs PostgreSQL etc.) · Aurora vs DynamoDB · read replicas · ElastiCache caching · RDS Proxy and connections · IOPS and capacity planning · read-heavy vs write-heavy patterns · homogeneous vs heterogeneous migrations.

<b>3.4 High-performing and scalable networks</b>

- Simple words: design the roads, highways and flyovers so traffic moves fast from anywhere in the world.
- Topics: CloudFront, Global Accelerator · subnet tiers, routing, IP addressing (CIDR) · ALB / NLB · VPN, Direct Connect, PrivateLink · global, hybrid and multi-tier network designs.

<b>3.5 High-performing data ingestion and transformation</b>

- Simple words: collect huge amounts of data, clean it, store it and show it as charts.
- Topics: Kinesis (streaming) · DataSync, Storage Gateway (transfer) · Glue (ETL, CSV → Parquet) · Athena, Lake Formation, Amazon Quick (analytics and dashboards) · EMR · data lakes and securing them · throughput and ingestion frequency.

### Domain 4 — Design Cost-Optimized Architectures (20%)

<b>4.1 Cost-optimized storage</b>

- Simple words: keep daily-use things in the cupboard and old things in the cheap godown.
- Topics: S3 storage classes and lifecycle rules · Glacier tiers · EBS types (SSD vs HDD) · Requester Pays · backup and archive choices · cheapest data transfer method · Cost Explorer, Budgets, Cost and Usage Report, tags.

<b>4.2 Cost-optimized compute</b>

- Simple words: rent, lease or bargain-buy computers depending on how long and how reliably you need them.
- Topics: On-Demand vs Reserved Instances vs Savings Plans vs Spot · instance family and size (right-sizing) · Lambda vs EC2 vs Fargate on cost · ALB vs NLB vs Gateway Load Balancer · horizontal vs vertical scaling · hibernation · Outposts and edge.

<b>4.3 Cost-optimized databases</b>

- Simple words: don't pay for a big database that sits idle.
- Topics: DynamoDB vs RDS on cost · serverless databases · caching to save money · backup and retention policies · columnar and time-series formats · schema and data migration.

<b>4.4 Cost-optimized networks</b>

- Simple words: data travelling costs money — choose the cheapest route.
- Topics: NAT gateway (one shared vs one per AZ) · Direct Connect vs VPN vs internet · data transfer costs (AZ-to-AZ, Region-to-Region, internet) · VPC endpoints · Transit Gateway vs VPC peering · CDN caching · bandwidth sizing · throttling.