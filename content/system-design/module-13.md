<callout icon="" color="blue_bg">
<b>In one line.</b> A system design interview is a conversation, not an exam. Follow seven steps: requirements, numbers, API, data, boxes, deep dives, trade-offs. Say your reasoning out loud and the interviewer will help you.
</callout>

## The problem

The interviewer says: "Design a URL shortener." You have studied twelve modules, but the whiteboard is blank and the clock is running. Most people fail here for one reason: they jump straight to drawing boxes, without knowing what they are building or how big it must be.

The fix is a fixed method. It works for any question, so the question itself stops being scary.

## What the interviewer is judging

| They watch for | Which looks like |
| --- | --- |
| Structure | You follow a clear order, not random ideas |
| Questions | You clarify before designing |
| Numbers | You estimate scale and let it drive choices |
| Trade-offs | You say what each choice costs |
| Depth | You go deep where it is hard, not wide everywhere |
| Communication | They can follow your thinking |

There is no single right answer. A calm, reasoned design with named trade-offs beats a fancy design with none.

## The seven steps (about 45 minutes)

### 1. Clarify the requirements (5 minutes)

Never start designing yet. Ask.

- <b>Functional requirements</b>: what must it do? "Create a short link, open it, redirect." Pick the 3 to 5 core features and say what is out of scope.
- <b>Non-functional requirements</b>: how well must it do it?
  - Scale: how many users, requests per second?
  - Latency: how fast must a response be?
  - Availability: can it go down? (A URL shortener must almost never.)
  - Consistency: must everyone see the newest data at once?
  - Durability: can data ever be lost?

Questions that always help: "Who are the users?", "What is the expected scale?", "Read-heavy or write-heavy?", "Is it global?", "What matters most: speed, correctness or cost?"

### 2. Estimate (5 minutes)

Use the back-of-envelope method from Module 4. Work out requests per second, the read-to-write ratio, storage for a few years, and bandwidth. Round aggressively and state every assumption. The numbers decide which pieces you need: 20 requests a second needs no sharding; 200,000 does.

### 3. Design the API (3 minutes)

List the 3 to 6 endpoints, with method, path, inputs and outputs. For example `POST /urls` with `{ "longUrl": "..." }` returns `{ "shortCode": "aZ3x9" }`, and `GET /{shortCode}` returns a 301 or 302 redirect. This forces precision about what the system actually does.

### 4. Design the data (5 minutes)

What are the main entities, how do they relate, and which database fits? Write the key fields. State the access patterns ("look up by short code" is the hot one) and choose the store and indexes to match (Module 3).

### 5. Draw the high-level design (10 minutes)

Boxes and arrows: client, CDN or load balancer, app servers, database, cache, queue, storage. Then <b>walk one request through it</b> out loud, both a write and a read. Keep it simple first. Do not add Kafka because it sounds impressive.

### 6. Deep dive (10 minutes)

The interviewer usually points at one or two hard parts. Common ones: how to generate unique ids, how to keep the cache fresh, how to shard, how to handle a hot key, how to make delivery reliable. Bring a bottleneck up yourself if they do not.

### 7. Trade-offs, failures and next steps (5 minutes)

Name the weak points: single points of failure, what breaks at 10 times the scale, what happens during a region outage, what you would monitor, and what you would build next. Saying "this is the weak point and here is how I would fix it" shows seniority.

## Phrases that sound senior

| Instead of | Say |
| --- | --- |
| "I'll use Redis." | "Reads dominate, so I would cache in Redis with a short TTL. The cost is slightly stale data, which is fine here." |
| "We'll scale it." | "At this size one primary is enough. If writes grow 10 times, I would shard by user id." |
| "It will never fail." | "If this node dies, the load balancer routes around it. If the whole region fails, we fall back to the standby." |
| "Let's use microservices." | "I would start as one service and split out the part that needs separate scaling." |

## Common mistakes

- Drawing boxes before asking a single question.
- Skipping numbers, so the design has no reason behind it.
- Building for a billion users when the requirement is a thousand.
- Naming technologies without saying why.
- Never mentioning a trade-off, a failure, or a cost.
- Going silent for minutes while thinking. Think aloud.
- Ignoring the interviewer's hints. If they ask "what about X?", they are steering you.

## CAP, and consistency in plain words

When data is copied across several machines (replicas, shards, regions), the network between them can break. This is called a <b>partition</b>. The <b>CAP theorem</b> says that during a partition you must choose between two things:

- <b>Consistency</b>: every read sees the latest write, or an error.
- <b>Availability</b>: every request gets an answer, even if it might be old.

You cannot have both while the network is split, so partition-tolerant systems choose a side.

| Choose | You get | You give up | Example uses |
| --- | --- | --- | --- |
| Consistency (CP) | Correct data always | Some requests fail or wait during a split | Bank balances, inventory, bookings |
| Availability (AP) | Always responds | Data may be briefly stale or conflicting | Social feeds, likes, shopping carts |

Two common labels:

- <b>Strong consistency</b>: after a write completes, every reader sees it. Easier to reason about, slower and less available.
- <b>Eventual consistency</b>: copies agree "eventually", after a short delay. Faster and more available, but readers may see old data meanwhile.

You met this already as replication lag (Module 4). A good interview habit: for every feature say which one it needs. "Likes can be eventually consistent. Payments must be strongly consistent."

## A one-page checklist

Copy this onto paper before an interview.

| Step | Ask yourself |
| --- | --- |
| 1 Requirements | What exactly? How big? How fast? How available? What is out of scope? |
| 2 Estimates | Requests per second? Read to write ratio? Storage in 5 years? |
| 3 API | Which 3 to 6 endpoints? Inputs and outputs? |
| 4 Data | Entities? Keys? SQL or NoSQL? Indexes for the hot query? |
| 5 Design | Client, edge, servers, data, cache, queue. Walk one read and one write |
| 6 Deep dive | The hardest 2 parts: ids, cache, sharding, hot keys, reliability |
| 7 Wrap up | Single points of failure? 10 times the scale? Monitoring? Next steps? |

## The AWS names

| Need in a design | AWS building block |
| --- | --- |
| Entry and routing | Route 53, CloudFront, ALB, API Gateway |
| Compute | EC2, ECS Fargate, Lambda |
| Relational data | RDS, Aurora |
| Huge key-value data | DynamoDB |
| Cache | ElastiCache |
| Files | S3 |
| Async | SQS, SNS, EventBridge, Kinesis |
| Search | OpenSearch |

Naming them is a bonus. Naming the idea first ("a queue") and the AWS product second ("SQS") is the best habit.

## What you'll hear at work

| Someone says | It means |
| --- | --- |
| "What are the non-functional requirements?" | How fast, how available, how consistent, how big. |
| "Is it read-heavy or write-heavy?" | Which side of the database will be stressed first. |
| "Where is the bottleneck?" | Which part will limit throughput first. |
| "Eventual consistency is fine there." | Short staleness is acceptable for that feature. |
| "What's the blast radius?" | How much breaks if this part fails. |
| "Let's not over-engineer." | Build only for the scale we actually have. |

## The interview question

<callout icon="" color="green_bg">
<b>Model answer: "How do you approach a system design question you have never seen?"</b>

1. I ask questions to pin down features, scale and priorities, and I state what is out of scope.
2. I do rough numbers: users, requests per second, storage. They tell me what the system needs.
3. I define the API, then the data model with the access patterns that matter.
4. I draw the simplest design that meets the numbers and walk through a read and a write.
5. I deep dive on the one or two hard problems, and mention alternatives with their trade-offs.
6. I finish with failure modes, scaling limits, monitoring and what I would do next.

And throughout, I talk through my reasoning so the interviewer can steer me.
</callout>

## Explain it back

<details>
<summary>1. Why ask questions before designing?</summary>

Requirements and scale decide the design. Without them you may build the wrong thing or the wrong size, and you show weak judgement.
</details>

<details>
<summary>2. Why estimate numbers?</summary>

They tell you what you can skip and what you must handle. Twenty requests a second and two hundred thousand need very different designs.
</details>

<details>
<summary>3. What is the CAP theorem in one sentence?</summary>

During a network partition, a distributed system must choose between staying consistent and staying available.
</details>

<details>
<summary>4. Give one feature that needs strong consistency and one that tolerates eventual consistency.</summary>

Strong: account balance or seat booking. Eventual: like counts or a news feed.
</details>

<details>
<summary>5. What should the high-level design walk-through include?</summary>

One write path and one read path through the boxes, showing what each component does and why it is there.
</details>

<details>
<summary>6. Name three things to cover at the end of an answer.</summary>

Failure modes and single points of failure, what changes at ten times the scale, and monitoring and next steps.
</details>

## Cheat card

| Word | Plain meaning |
| --- | --- |
| Functional requirement | What the system does |
| Non-functional requirement | How well: speed, scale, availability |
| QPS | Queries (requests) per second |
| Read-heavy | Far more reads than writes |
| Bottleneck | The part that limits the whole system |
| Partition | A broken network link between machines |
| CAP | Consistency or availability during a partition |
| Strong consistency | Everyone sees the latest write |
| Eventual consistency | Copies agree after a short delay |
| Blast radius | How much breaks if one part fails |
| Deep dive | A detailed look at one hard part |

Next: <b>Module 13b</b> applies the method to seven classic designs, each worked out in full.
