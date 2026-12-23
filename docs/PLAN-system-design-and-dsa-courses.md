# Plan: two full courses in Billu Class

Written 19 Dec 2026 for Faizan. Planned by Claude Opus 5.5, to be executed by Claude Sonnet 5.5 (or any model) one session at a time.

The two courses:

1. **Backend and System Design**, at `/class/system-design`. 14 modules, from "what a server is" to answering any system design interview question. Module 0 is already live.
2. **DSA, the full course**, at `/class/dsa-course`. 32 lessons in 7 parts, from Big-O to advanced graphs and DP. It is the teaching spine; it links into the Visual Lab (174 runnable problems) and Deep Dive (78 step-lessons) that already exist instead of rebuilding them.

---

## 0. Read this first (for the executing model)

### 0.1 Who the learner is

- Faizan, 23, about 3 years as a frontend engineer (React, Next.js, TypeScript). Strong at frontend, weak at backend, self-rated DSA 5/10.
- Goal: pass product-company interviews (Software Engineer, Frontend-leaning SWE, Forward Deployed Engineer) and understand backend talk at work.
- He does **not** want to learn to code backend. He wants a picture of how systems work, deep enough to explain, choose and defend designs.
- He reads mostly on his phone. He learns from plain words plus pictures. He prefers detailed explanations in simple language.
- Both courses are also Ustad Billu brand content: the site exists to pull people to the YouTube channel, so quality must be public-grade.

### 0.2 Non-negotiable rules for every lesson

1. **Plain English, layman first, then the real term.** Introduce every word before using it. No jargon without a one-line meaning beside it.
2. **Problem first.** Every lesson starts with something going wrong, never with a definition.
3. **Depth bar** (agreed with Faizan): for every topic he must be able to (a) explain it, (b) say why it exists, (c) name the trade-off, (d) use it in a design answer. Stop there. No production tuning, no internals that never come up.
4. **Sentences under 25 words, paragraphs of 3 sentences or fewer.** Tables for comparisons. Numbered lists for steps.
5. **Code is JavaScript** (site and channel rule). DSA lessons show JavaScript; Java is optional and only as a collapsed "Same in Java" block (see decision D3).
6. **Every concept gets a picture or a table**: a step-through scene, a table, or a link to a Visual Lab / Deep Dive item.
7. **No made-up numbers presented as facts.** Use round, clearly-illustrative numbers ("say 1,000 requests a second") and say they are examples. Latency/size figures may use widely known orders of magnitude (RAM ~100 ns, SSD ~100 µs, cross-continent ~150 ms).
8. **No emoji in lesson text** (tracks are `plain: true`).
9. **Commit as Faizan Ahmed** `119733178+Faizanahmedsy@users.noreply.github.com`, no AI attribution lines, push to `main` (auto-deploys).

### 0.3 How the code works today (already built, do not rebuild)

- Track definition: `src/lib/aws-v2/pages.ts` (`SYSTEM_DESIGN_TRACK`, `ALL_TRACKS`, `trackById`). A track with `notionId: ""` reads straight from `content/<dir>/<slug>.md`; Notion is never called.
- Page list: `content/system-design/pages.json`. One entry per lesson. `group: "Modules"`, slug `module-N`.
- Routes: `src/app/system-design/{layout,page,[slug]/page}.tsx`.
- Markdown renderer: `src/components/aws-v2/Markdown.tsx`. Supports GFM tables, raw HTML, `<callout color="blue_bg|yellow_bg|green_bg|red_bg">`, and lesson pictures via `<div class="billu-visual" data-name="SCENE_NAME"></div>`.
- Pictures: `src/components/system-design/StepScene.tsx` (the engine) + `scenes.ts` (data). A scene = boxes + lines + steps; each step has `text`, `focus`, `broken`, `packet` (path of box ids), `packetKind`. Optional `phone` layout repositions boxes for narrow screens.
- Subject door: `src/lib/subjects.ts` (`system-design` entry).
- Nav label: `V2Nav.tsx` shows "Module N" for `group: "Modules"`.

### 0.4 Definition of done for one lesson

- [ ] `content/<dir>/<slug>.md` written to the lesson template (section 3) and the module's outline in this plan.
- [ ] Entry added to `pages.json` with `title`, `subtitle`, `blurb`, `weight` (reading time), `snapshotEditedAt`.
- [ ] Its scene(s) added to `scenes.ts` with a `phone` layout, and placed in the markdown.
- [ ] `pnpm typecheck` and `pnpm build` pass.
- [ ] Screenshots checked in a headless Chrome (`/usr/bin/google-chrome`, Playwright) at 1280 px and 390 px: no text outside boxes, no overlapping labels, picture readable on the phone.
- [ ] Self-review against the checklist in section 7.
- [ ] Track home "full syllabus" table updated ("live" marked).
- [ ] Committed and pushed; send Faizan the live link and a 3-line summary.

---

## 1. Decisions Faizan should confirm before execution

| # | Decision | Recommendation | Why |
| --- | --- | --- | --- |
| D1 | Build order between the two courses | **Interleave**: 1 System Design module + 1 DSA lesson per session | Both are interview-critical; interleaving keeps both moving and avoids burnout on one |
| D2 | DSA course URL | New track at `/dsa-course`, DSA door's "Notes" tab renamed "Course" and pointed there; old `/dsa` notes moved to the Archived menu after Part 2 is live | Avoids breaking the old `/dsa?topic=` page and its links while the new course fills up |
| D3 | DSA code language | **JavaScript in the lesson** (runs in the Visual Lab), plus a collapsed "Same in Java" block for the template code only | Site/channel rule is JS; his interview plan says Java for LeetCode, so Java templates help without doubling the text |
| D4 | Pace | Build at most 2 lessons ahead of what he has read | The goal is learning, not a finished site. Unread lessons are wasted effort and pile up review debt |
| D5 | Review gate | He reads each lesson and says "next" or lists changes before the next one in that course is built | His standing preference: approve before the next build |
| D6 | Before 30 Dec | Priority order is in section 6.2 (what matters for interviews first) | 11 days cannot cover 46 lessons plus learning them |

If Faizan has not answered, use the recommendations.

---

## 2. Engine upgrades needed (do these once, in the first session that needs them)

The current `StepScene` handles boxes, a moving packet and broken boxes. Several modules need more. Add these to the `Scene`/`SceneStep` types, all optional and backward compatible:

| Feature | Field | Used by |
| --- | --- | --- |
| Boxes that appear or disappear per step | `step.show?: string[]`, `step.hide?: string[]`; box `hiddenAtStart?: boolean` | Scaling (servers added), caching, sharding, queues |
| A badge on a box per step (a number or short word) | `step.badges?: Record<boxId, string>` | Rate limiter tokens, queue length, cache hit/miss, replica lag, connection counts |
| Several packets at once | `step.packets?: { path: string[]; kind?: "request" \| "response" \| "fail" }[]` | Load balancer spreading traffic, fan-out, thundering herd |
| Label change per step | `step.labels?: Record<boxId, { label?: string; sub?: string }>` | Deploy versions (v1 to v2), DB row values, JWT contents |
| Highlighted line | `step.lineFocus?: [string, string][]` | Showing which link is used |
| A third packet colour for failures | `packetKind: "fail"` (red-grey, with a small ✕ at the end) | Timeouts, rate-limited (429), dropped messages |

Rules: keep all of this in `StepScene.tsx`; scenes stay pure data in `scenes.ts` (split into `scenes/module-N.ts` files once it passes ~600 lines, re-exported from `scenes.ts`). Never add per-lesson drawing code.

Also add, once:

- **Interview answer card**: a callout style for model answers. Use `<callout color="green_bg">` with a bold first line "Model answer". No new component needed.
- **Collapsible blocks**: check that raw `<details><summary>` renders in `Markdown.tsx`; if not, add styling. Used for "Same in Java", "Go deeper" and hidden answers in "Explain it back".
- **Hidden answers**: each "Explain it back" question gets its answer in a `<details>` so he can check himself.

---

## 3. Lesson templates

### 3.1 System Design lesson template (follow Module 0's shape)

```
<callout blue_bg> In one line: the whole lesson in one sentence. </callout>

## The problem                 (Billu Class at scale X breaks in a concrete way)
## Why the simple fix fails    (the first idea, and where it stops working)
## [3 to 6 concept sections]   (each: plain picture, then the real term, then a table or list)
<div class="billu-visual" data-name="..."></div>   (1 scene minimum, 2 maximum)
## The trade-offs              (table: option, good at, bad at, pick it when)
## The AWS names               (table: plain words, AWS service, what you'd hear at work)
## What you'll hear at work    (5 to 8 real sentences colleagues say, decoded)
## The interview question      (the question, then a model answer walked step by step)
## Try it yourself             (optional, 5 to 15 minutes, laptop or browser only, no backend coding)
## Explain it back             (5 to 7 questions, answers hidden in <details>)
## Cheat card                  (table: word, plain meaning; 8 to 14 rows)
Next: one line pointing to the next module.
```

Target length: 2,500 to 4,000 words, 20 to 30 minutes reading.

### 3.2 DSA lesson template

```
<callout blue_bg> In one line: what this pattern is and the one signal that tells you to use it. </callout>

## The problem                 (one real LeetCode-style problem, stated plainly)
## The slow way first          (brute force, its Big-O, why it is too slow at n = 100,000)
## The idea                    (the insight in plain words + a picture or Deep Dive link)
## The template                (JavaScript, descriptive variable names, comments on every non-obvious line)
<details><summary>Same in Java</summary> ... </details>
## Dry run                     (table: step, variables, what changed; or a link to the problem in the Visual Lab)
## How to spot it              (3 to 6 signals in the question text: "sorted array", "subarray sum", "k-th largest"...)
## Variations                  (each variation in 2 to 4 lines with what changes in the template)
## Mistakes people make        (off-by-one, empty input, duplicates, overflow, etc.)
## Complexity                  (time and space, and WHY, in one sentence each)
## Practice ladder             (table: #, problem, difficulty, LeetCode number, Visual Lab link if one exists, what it trains)
## Explain it back             (5 questions, answers in <details>)
## Cheat card
```

Practice ladder: 6 to 12 problems per lesson, easy to hard. Some seeds below (252, 253, 269, 286, 323, 1135, 1136) are LeetCode Premium: mark them "Premium" and add a free equivalent beside them (the same problem on LintCode or NeetCode, if it exists). Link Visual Lab items (`/visualizer?...` per its existing URL scheme; find ids in `src/lib/visualizer/problems-*.ts`) and Deep Dive items (`/deep-dive/<slug>`). Only link items that exist; never invent ids.

Target length: 1,800 to 3,000 words.

---

## 4. Course 1: Backend and System Design (14 modules)

The running story: **Billu Class grows from 1 user to 10 million.** Each module opens at a size where the previous design breaks. Keep the numbers consistent across modules:

| Module | Billu Class at this point |
| --- | --- |
| 0-2 | Runs on one laptop, then one rented server |
| 3 | 5,000 students, data needs a proper database |
| 4 | 50,000 students during exam week; one server dies |
| 5 | 500,000 students; database is the bottleneck |
| 6 | Sending certificates and emails makes pages slow |
| 7 | Students upload notes, videos, and a 200 GB lecture archive |
| 8 | Teachers, students and admins need different powers |
| 9 | A bot hammers the login page |
| 10 | 10 developers ship code daily without breaking it |
| 11 | The whole thing, mapped onto AWS |
| 12 | Something is slow at 2 a.m. and nobody knows what |
| 13 | Interview mode: design any system using all of the above |

### Module 0: What a server really is (LIVE)

Done. Keep as the reference shape. Later small fixes only if Faizan asks.

### Module 1: How the internet moves a request

- **Problem**: you type `ustadbillu.in` and a page appears in 300 ms. What happened in between? The interview classic "what happens when you type a URL".
- **Sections**
  1. Names to numbers: DNS. Resolver, root, `.in` servers, the site's nameserver; caching and TTL; why DNS changes "take time to spread". Records: A, AAAA, CNAME, MX, TXT (he has used TXT for Search Console; use that).
  2. Packets and TCP: data is cut into packets; TCP adds order, retries and the 3-way handshake; UDP skips that (video calls, games, DNS). Ports again (link to Module 0).
  3. HTTPS: TLS handshake in plain words (prove identity with a certificate, agree a secret key); certificates and who signs them; why HTTP alone is unsafe on café Wi-Fi.
  4. HTTP itself: request line, headers, body; methods (GET, POST, PUT, PATCH, DELETE) and what "safe" and "idempotent" mean; status code families with the 10 he will meet (200, 201, 204, 301, 304, 400, 401, 403, 404, 409, 429, 500, 502, 503, 504) and what each says about WHERE it broke.
  5. Keeping connections: keep-alive, HTTP/2 (many requests on one connection), HTTP/3 (over UDP), in two short paragraphs. Why browsers open few connections.
  6. Where time goes: a latency table (DNS, TCP, TLS, server work, download) and the "speed of light" limit, which motivates CDNs in Module 5.
  7. CORS from the server's view, briefly: he has met it as a frontend dev; show it is the browser enforcing a server-declared rule.
- **Scenes**: `url-journey` (browser, resolver cache, root, TLD, nameserver, server; steps: cache miss walk, answer, TCP handshake as 3 packets, TLS, HTTP request, response). `status-codes` is a table, not a scene.
- **AWS names**: Route 53 (DNS), ACM (certificates), CloudFront (later).
- **At work**: "DNS hasn't propagated yet", "the cert expired", "it's a 502, so the app behind Nginx is down", "504 means the upstream timed out".
- **Interview**: "What happens when you type a URL and press Enter?" Model answer in 7 steps, with what an interviewer listens for (caching at each layer, TLS, status codes).
- **Try it**: `dig ustadbillu.in`, `curl -v https://ustadbillu.in` (read the TLS and headers), browser DevTools Network tab "Timing" for one request.

### Module 2: One server, one app (what a backend actually does)

- **Problem**: Billu Class needs logins and saved progress. That needs code running on the server, not just files. What does that code do when a request arrives?
- **Sections**
  1. Static vs dynamic: files served as-is vs code that builds an answer per request. Where Next.js sits (static pages, server components, API routes) so he connects it to what he knows.
  2. The life of a request inside the app: router, middleware (logging, auth check, body parsing), handler/controller, service/business logic, data access, response. One table mapping each layer to Express/Nest/FastAPI words without code.
  3. APIs as contracts: request shape, response shape, versioning, error format. JSON. Validation at the edge.
  4. Doing many things at once: threads vs Node's event loop in plain words (one fast waiter vs many waiters); what "blocking" means and why a slow CPU loop freezes a Node server; I/O wait vs CPU work.
  5. State and why servers must be **stateless**: session in memory breaks with 2 servers; where state goes instead (database, cache, cookie/token). This sets up Module 4.
  6. Configuration: environment variables, secrets, why `.env` never goes in git, dev vs staging vs prod.
  7. Talking to other services: the backend as a client (calling Stripe, sending email, calling an LLM API); timeouts introduced (detail in Module 9).
- **Scenes**: `inside-the-app` (request enters, passes middleware boxes, auth fails path with 401, handler, DB, response). `event-loop` (one waiter, a queue of orders, I/O handed to the kitchen, waiter keeps serving; then one CPU-heavy order blocks everything).
- **AWS names**: EC2 (where it runs), Lambda (functions instead of a server, preview), Secrets Manager / Parameter Store.
- **At work**: "add it as middleware", "that endpoint is blocking the event loop", "it works locally, check the env vars on staging", "the service is stateless so we can scale it".
- **Interview**: "Your Node API becomes slow when one report endpoint is called. Why, and how do you fix it?" (CPU blocking, move to a worker/queue, preview Module 6.)
- **Try it**: open DevTools on any app and map a real request to router, handler and response; read a JSON error body.

### Module 3: Databases

- **Problem**: 5,000 students; progress saved in a JSON file corrupts when two people save at once, and finding one student means reading the whole file.
- **Sections**
  1. What a database gives you over files: safe concurrent writes, fast lookup, durability, a query language.
  2. Relational model: tables, rows, columns, primary keys, foreign keys, joins. Billu Class schema as the example: `users`, `courses`, `lessons`, `progress`. Normalisation in plain words (store each fact once) and when to denormalise.
  3. SQL in 10 queries he can read (SELECT, WHERE, JOIN, GROUP BY, ORDER BY, LIMIT, INSERT, UPDATE, DELETE, COUNT). Reading level only.
  4. **Indexes**: the book index picture; B-tree idea without internals; why a query goes from a full table scan to milliseconds; the cost (slower writes, more storage); composite indexes and the leftmost rule; how to tell if an index is used (`EXPLAIN`, reading level).
  5. **Transactions and ACID**: money transfer example; atomic, consistent, isolated, durable each in one line; isolation problems (dirty read, lost update) in a plain table; locks and why two edits to one row wait.
  6. Common slowness: N+1 queries (he will have caused this with ORMs; show it in React terms: a fetch per list item), missing index, `SELECT *`, too many connections and why connection pools exist.
  7. NoSQL families: key-value (Redis, DynamoDB), document (MongoDB), wide-column (Cassandra), graph (Neo4j), search (Elasticsearch/OpenSearch). For each: shape of data, good at, bad at, real example.
  8. Choosing: a decision table (need joins and transactions, use SQL; huge scale simple lookups, key-value; flexible documents; full-text search; etc.). "Postgres is the default until you have a reason."
  9. Migrations: changing the schema safely on a live app (add column nullable, backfill, then enforce); why "never rename a column in one step".
  10. Backups and point-in-time restore, in one short section.
- **Scenes**: `index-lookup` (full scan touching every row vs index jumping to one row; badges show rows read). `transaction` (transfer: debit, crash, rollback vs commit). `n-plus-one` (1 query for list then N queries vs 1 join).
- **AWS names**: RDS / Aurora (managed Postgres/MySQL), DynamoDB, ElastiCache (Module 5), OpenSearch.
- **At work**: "add an index on that column", "it's an N+1", "run the migration before the deploy", "we hit max connections", "use a transaction there".
- **Interview**: "Design the database for Billu Class progress tracking" (tables, keys, indexes, why), and "SQL or NoSQL for X?" with a reasoned answer.
- **Try it**: an online Postgres playground (e.g. a browser SQL sandbox) running 5 queries on a tiny `students` table; `EXPLAIN` before and after an index.

### Module 4: Scaling

- **Problem**: exam week, 50,000 students at once; the one server hits 100% CPU, then crashes, and the site is gone for everyone.
- **Sections**
  1. Vertical scaling (bigger machine): easy, has a ceiling, single point of failure.
  2. Horizontal scaling (more machines): needs statelessness (link Module 2).
  3. **Load balancer**: what it does, algorithms (round robin, least connections, hashing), health checks, removing a dead server; L4 vs L7 in plain words; sticky sessions and why to avoid them.
  4. Auto scaling: add servers when busy, remove when quiet; min/max; warm-up time; scaling on CPU vs request count.
  5. The database becomes the bottleneck: **read replicas** (copies for reads), replication lag and the "I saved but don't see it" bug; read-your-own-writes fix.
  6. **Sharding**: splitting data by a key (user id); choosing a shard key; hot shards; why cross-shard queries and re-sharding hurt; consistent hashing in plain words (the ring), introduced here, used again in Module 13.
  7. Single points of failure: list every box in the diagram and ask "what if this dies?"; redundancy across Availability Zones.
  8. Back-of-envelope estimation: requests per second from daily users, storage per year, bandwidth. Worked example with Billu Class numbers. This is an interview skill; include a reusable mini-table of powers of ten.
- **Scenes**: `load-balancer` (traffic to one server overloaded, add LB + 3 servers, packets spread, one server breaks, health check removes it, traffic continues). `replicas-and-shards` (primary + replicas with lag badge; then shard by user id range).
- **AWS names**: ALB/NLB, Auto Scaling Group, Target Group, health check, Multi-AZ, RDS read replica, Aurora.
- **At work**: "it's behind the ALB", "the target is unhealthy", "scale out", "replica lag", "that's a single point of failure", "put it in two AZs".
- **Interview**: "Your app goes from 1,000 to 1 million users. Walk me through how the architecture changes." Model answer as stages.
- **Try it**: none required; optional estimation exercise with answers hidden.

### Module 5: Caching and CDN

- **Problem**: 500,000 students; the same leaderboard query runs 2,000 times a second and the database is at 90%.
- **Sections**
  1. What a cache is: keep a copy of an answer closer and faster; hit, miss, hit ratio. Latency table again (RAM vs network vs disk).
  2. Layers of cache: browser cache (Cache-Control, ETag, 304; he knows some of this), CDN, server memory, shared cache (Redis), database's own cache.
  3. **CDN**: copies of static files near users; edge locations; cache keys; invalidation; why Vercel feels fast.
  4. Redis as a shared cache: key-value in RAM; TTL; what else Redis is used for (sessions, rate limits, queues, leaderboards with sorted sets).
  5. Patterns: cache-aside (most common), write-through, write-back; table of trade-offs.
  6. **Invalidation and stale data**: the hard problem; TTL vs explicit delete; "delete on write".
  7. Cache failure modes: thundering herd/stampede (many misses at once), cache penetration (keys that never exist), hot keys; fixes in one line each (locking, jittered TTL, caching empties).
  8. Eviction: LRU in plain words, and a link to the Deep Dive `lru-cache` lesson (DSA crossover).
- **Scenes**: `cache-aside` (miss path to DB and fill; hit path direct; badge with hit ratio rising). `cdn-edge` (user in Mumbai vs origin in the US; first request slow, next fast from edge).
- **AWS names**: CloudFront, ElastiCache (Redis/Valkey), S3 + CloudFront for static.
- **At work**: "it's cached at the edge", "bust the cache", "the TTL is too long", "we got a cache stampede after the deploy".
- **Interview**: "The leaderboard is slow. Where would you cache, and how do you keep it fresh?"
- **Try it**: DevTools Network, look at `cache-control`, `age` and `x-vercel-cache` headers on ustadbillu.in; reload and compare.

### Module 6: Async work (queues, workers, events)

- **Problem**: when a student finishes a course, the app generates a PDF certificate and sends an email inside the request; the page hangs 8 seconds and sometimes fails.
- **Sections**
  1. Sync vs async: "do it now and make them wait" vs "write it down, do it later". Restaurant order slip picture.
  2. **Message queue**: producer, queue, consumer/worker; the job leaves the request path; the user gets "done, we'll email you".
  3. Delivery guarantees in plain words: at-most-once, at-least-once (the normal one), exactly-once (mostly a myth); acknowledgements and visibility timeout.
  4. **Retries and idempotency**: why a job may run twice; idempotency keys; the "send email twice" bug.
  5. Dead letter queue: where jobs go after too many failures.
  6. Pub/sub and events: one event, many listeners (certificate service, analytics, email); fan-out; queue vs topic table.
  7. Event streaming (Kafka-style log) briefly: ordered, replayable; when it is used.
  8. Cron and scheduled jobs; background workers vs serverless functions.
  9. Backpressure: the queue grows faster than workers; scale workers on queue length.
- **Scenes**: `queue-worker` (request drops a job, returns fast; worker picks up; one job fails, retries, then DLQ; queue length badge). `pub-sub` (one event fans out to three consumers).
- **AWS names**: SQS, SNS, EventBridge, Kinesis / MSK (Kafka), Lambda as a consumer, Step Functions (one line).
- **At work**: "push it to the queue", "the DLQ is filling up", "make the consumer idempotent", "publish an event", "the worker is lagging".
- **Interview**: "Design a notification system that sends email, SMS and push." Model answer using queues per channel, retries, user preferences, rate limits.
- **Try it**: none; a thought exercise: list 5 things in FieldTrack 360 or Intelliwealth that should be async.

### Module 7: Files and storage

- **Problem**: students upload notes and videos; storing them on the app server's disk breaks as soon as there are 2 servers, and a 200 GB lecture archive upload fails at 70%.
- **Sections**
  1. Three kinds of storage: block (a disk attached to one server), file (a shared folder), object (S3: files by key, unlimited, over HTTP). Table.
  2. Why object storage for user uploads; buckets, keys, metadata; it is not a real folder tree.
  3. **Presigned URLs**: the browser uploads straight to S3 with a short-lived signed permission; the server never touches the bytes. Download links the same way.
  4. **Multipart upload** for big files: split into parts (for example 100 MB), upload in parallel, retry only failed parts, then "complete"; resumable uploads; checksums. The full **200 GB answer** lives here.
  5. After upload: events trigger processing (thumbnails, virus scan, video transcoding) through the queue from Module 6.
  6. Delivery: CDN in front of storage; signed/expiring links for private files; range requests for video seeking.
  7. Storage classes and lifecycle (hot vs cold, archive after 90 days), costs in plain words.
  8. Security: private by default, public-bucket mistakes, block public access.
- **Scenes**: `presigned-upload` (browser asks API for URL, API returns signed URL, browser uploads to S3 directly, S3 event to worker). `multipart` (file split into parts, parallel packets, one part fails and only it retries, complete).
- **AWS names**: S3, presigned URL, multipart upload, S3 Transfer Acceleration, S3 event notifications, Glacier, EBS/EFS (block/file).
- **At work**: "generate a presigned URL", "the bucket isn't public", "use multipart above 100 MB", "lifecycle it to Glacier".
- **Interview**: "How would you let users upload a 200 GB file to S3?" Full model answer: presigned multipart, part size and count, parallelism, resumability, checksums, completion, post-processing, failure cases, cost. And "Design a YouTube-like upload pipeline" as a stretch.

### Module 8: Identity (authentication and authorisation)

- **Problem**: teachers must edit lessons, students must only see their own progress, admins can do everything, and a student once changed a URL id and saw someone else's data.
- **Sections**
  1. Authentication (who are you) vs authorisation (what may you do). One-line definitions, then examples.
  2. Passwords done right: hashing with salt (bcrypt/argon2 named, not taught), never stored plain, why "forgot password" sends a link not your password.
  3. **Sessions vs tokens**: server-side session id in a cookie vs JWT; what is inside a JWT (header, payload, signature) and that it is readable but not forgeable; expiry and refresh tokens; where to store on the frontend (httpOnly cookie vs localStorage, XSS/CSRF trade-off; he will be asked this as a frontend dev).
  4. **OAuth 2.0 and "Login with Google"**: the redirect dance in plain words; authorisation code flow with PKCE; OpenID Connect adds identity. Roles: user, client app, auth server, resource server.
  5. **RBAC**: roles, permissions, role-permission and user-role tables; checking a permission in middleware; the schema; ABAC/ReBAC in a short "when RBAC isn't enough" (ownership rules like "only your own progress").
  6. The IDOR bug (the URL id bug from the problem): always check ownership on the server, never trust the frontend.
  7. Service-to-service auth: API keys, short-lived credentials; never hardcode keys.
  8. SSO and MFA in a short paragraph each.
- **Scenes**: `session-vs-jwt` (two lanes side by side: session lookup in store vs token verified by signature with no lookup; then revocation problem for JWT). `oauth-flow` (user, app, Google, back with code, exchange for token). `rbac-check` (request with role badge passes or fails the permission gate).
- **AWS names**: Cognito, IAM (for machines and people at AWS; full treatment in Module 11), KMS (one line).
- **At work**: "the token expired, refresh it", "that's an authz bug, not authn", "add a permission check", "use the role from the JWT claims", "rotate the key".
- **Interview**: "Design RBAC for a multi-tenant SaaS (companies, admins, members)." Model answer: tables, permission checks, tenant isolation, caching permissions, audit log.

### Module 9: Protecting the system

- **Problem**: a bot tries 10,000 passwords a minute on the login page, and when the email provider was slow last week, every request hung and the whole site went down.
- **Sections**
  1. **Rate limiting**: why (abuse, fairness, cost); limit by user, IP or API key; what the client sees (429, `Retry-After`).
  2. Algorithms, each with a picture: fixed window (and its burst at the edge), sliding window log, sliding window counter, **token bucket** (the default), leaky bucket. Table: memory, accuracy, bursts.
  3. Where it lives: API gateway, load balancer/WAF, app middleware; distributed rate limiting with Redis (atomic increment with expiry); race conditions in plain words.
  4. **Timeouts**: every outbound call needs one; what happens without them (threads/connections pile up).
  5. **Retries with exponential backoff and jitter**; retry storms; only retry safe/idempotent operations (link Module 1 and 6).
  6. **Idempotency keys** for payments and "submit" buttons (frontend double-click link).
  7. Circuit breaker: stop calling a failing service for a while; open, half-open, closed in plain words.
  8. Graceful degradation and fallbacks (show cached leaderboard if the service is down); bulkheads (one slow feature must not sink everything).
  9. Basic security layer: WAF, DDoS protection, input validation, in a short table.
- **Scenes**: `token-bucket` (bucket with token badge refilling each second; requests take tokens; empty bucket returns 429 as fail packets). `circuit-breaker` (calls to a failing service, breaker opens, fast-fail, half-open test, closes).
- **AWS names**: API Gateway throttling, AWS WAF, Shield, ElastiCache for counters.
- **At work**: "we're getting 429s", "add backoff with jitter", "the circuit is open", "pass an idempotency key", "set a timeout on that client".
- **Interview**: "Design a rate limiter." Full model answer: requirements, algorithm choice (token bucket) and why, data in Redis, distributed concerns, headers, per-tier limits, failure mode (fail open vs closed).

### Module 10: Deploying code (the module for his work pain)

- **Problem**: 10 developers push code daily. Someone deploys straight from their laptop, the site breaks, and nobody knows which change did it or how to go back.
- **Sections**
  1. The path from commit to production: git push, CI (install, lint, test, build), artifact, deploy, verify. One picture.
  2. **Build and artifact**: what "build" produces (a bundle, a zip, a Docker image); why you build once and deploy the same artifact everywhere.
  3. **Docker** in plain words: an image is a packed lunchbox with the app and everything it needs; a container is that lunchbox opened and running; Dockerfile layers; image registry. Container vs virtual machine table.
  4. Environments: dev, staging, production; config differs, artifact does not; preview deployments (he uses Vercel previews; connect it).
  5. **CI/CD**: continuous integration vs continuous delivery vs deployment; pipelines; GitHub Actions example read line by line (reading level).
  6. **Deployment strategies**: in-place, rolling (one server at a time), blue/green (two full environments, switch traffic), canary (5% first). Table of risk, speed, cost, rollback.
  7. **How AWS CodeDeploy works**: application, deployment group, the agent on each EC2 instance, `appspec.yml` and its lifecycle hooks (ApplicationStop, BeforeInstall, AfterInstall, ApplicationStart, ValidateService), why "failed on instance 2" happens and how to read the logs. Also CodePipeline and CodeBuild placement.
  8. Health checks and automatic rollback; migrations vs deploy order (link Module 3).
  9. Feature flags: deploy code turned off, turn on later; separating deploy from release.
  10. Orchestration preview: ECS/Fargate and Kubernetes in plain words (who restarts containers, places them, scales them); serverless deploys (Lambda, Vercel) as "someone else runs the servers".
- **Scenes**: `pipeline` (commit, CI steps lighting up, one test fails and stops the line, fixed, artifact, deploy). `rolling-vs-bluegreen` (servers switching v1 to v2 one by one with label changes; then two environments and a traffic switch). `codedeploy-hooks` (lifecycle hooks as steps on one instance; ValidateService fails, instance marked failed, rollback).
- **AWS names**: CodePipeline, CodeBuild, CodeDeploy, ECR, ECS, Fargate, EKS, Elastic Beanstalk, Lambda, CloudFormation/CDK (infra as code, one paragraph).
- **At work**: decode at least 10 phrases, for example "the pipeline is red", "the AfterInstall hook timed out", "roll back to the last green build", "it's in staging", "bump the image tag", "canary is at 10%".
- **Interview**: "How would you set up deployments so a bad release can't take down production?" Model answer: CI gates, artifact, staging, canary/blue-green, health checks, auto rollback, feature flags, migrations.
- **Try it**: open the Billu Class repo's Vercel deployment list and the build log for one deploy; read a GitHub Actions file from any public repo; optional: run `docker run hello-world` on his Ubuntu laptop.

### Module 11: AWS as a map

- **Problem**: in meetings people say "it's in a private subnet behind the NAT, the Lambda reads from SQS and writes to DynamoDB" and it is a wall of names.
- **Sections**
  1. How AWS is organised: accounts, regions, Availability Zones, edge locations.
  2. **Networking without fear**: VPC (your private network), subnets (public vs private), route tables, internet gateway, NAT gateway, security groups vs NACLs. One picture of a standard 3-tier VPC.
  3. **IAM**: users, roles, policies; least privilege; why services use roles not keys; reading one policy JSON at reading level.
  4. The service map: a big table grouped by job (compute, storage, database, networking, messaging, deploy, monitoring, security, AI) with "plain words" and "use it when" for about 30 services. Mark the 15 that matter most.
  5. Three reference architectures drawn and explained: (a) classic web app (Route 53, CloudFront, ALB, EC2/ECS in private subnets, RDS Multi-AZ, ElastiCache, S3); (b) serverless (API Gateway, Lambda, DynamoDB, S3, SQS); (c) the 200 GB upload pipeline from Module 7.
  6. Costs in plain words: what is charged (compute time, storage, data out), the NAT gateway surprise, free tier.
  7. Link to the existing AWS SAA notes and AWS Lab in Billu Class for depth.
- **Scenes**: `vpc-map` (internet, IGW, public subnet with ALB and NAT, private subnet with app and DB; request path and an outbound call via NAT). `three-tier` reference.
- **At work**: decode the meeting sentence from the problem, word by word.
- **Interview**: "Draw the AWS architecture for a typical web app and explain each piece." Model answer.

### Module 12: Knowing when it breaks (observability)

- **Problem**: at 2 a.m. the site is slow for some students in some regions and nobody knows where.
- **Sections**
  1. The three signals: logs (what happened), metrics (how much, how often), traces (where the time went across services). Table.
  2. Good logs: structured JSON, request id, levels, never log secrets or passwords.
  3. Metrics that matter: the four golden signals (latency, traffic, errors, saturation); p50/p95/p99 and why averages lie (with a tiny worked example).
  4. Tracing: a request id passed through every service; spans; finding the slow hop.
  5. Alerts: alert on symptoms users feel; SLI, SLO, SLA and error budgets in plain words; avoiding alert fatigue.
  6. Dashboards and on-call; incidents and blameless postmortems (one short section).
  7. Frontend observability link: Web Vitals, error tracking (Sentry), real user monitoring. He knows this side; connect it.
- **Scenes**: `trace-waterfall` (one request across LB, API, auth service, DB, cache with time badges; the slow span lights up). `p99` could be a table.
- **AWS names**: CloudWatch (logs, metrics, alarms), X-Ray, CloudTrail (who did what), plus common third-party tools (Datadog, Grafana, Sentry) by name only.
- **At work**: "p99 latency spiked", "check the trace", "the alarm fired", "we burned the error budget", "grep the logs for the request id".
- **Interview**: "Users report the app is slow. How do you investigate?" Model answer from symptoms to cause.

### Module 13: The interview method and classic designs

This module is long; split it into **13a, 13b, 13c** pages (slugs `module-13`, `module-13b`, `module-13c`) if it passes 5,000 words.

- **13a The method** (works for any question, about 45 minutes in an interview):
  1. Clarify requirements: functional, non-functional (scale, latency, availability, consistency), out of scope. Questions to always ask.
  2. Estimate: users, requests per second, storage, bandwidth (from Module 4).
  3. API design: the 3 to 6 endpoints.
  4. Data model: tables/collections and keys; SQL or NoSQL and why.
  5. High-level design: draw the boxes, walk one request.
  6. Deep dives: the 2 hardest parts (the interviewer usually picks).
  7. Trade-offs, bottlenecks, failure modes, what you'd do next.
  Include: a printable checklist, common mistakes (jumping to boxes, no numbers, no trade-offs), phrases that show seniority, and CAP theorem / consistency models (strong vs eventual) explained here in plain words with examples.
- **13b Classic designs, each as a full worked answer** (requirements, estimates, API, data model, diagram scene, deep dives, trade-offs):
  1. URL shortener
  2. Rate limiter (summary, links to Module 9)
  3. File upload / 200 GB to S3 (summary, links to Module 7)
  4. Notification system
  5. Chat app (WebSockets, presence, message storage, delivery receipts)
  6. News feed / timeline (fan-out on write vs read)
  7. RBAC for multi-tenant SaaS (summary, links to Module 8)
- **13c More designs, shorter** (key insight, diagram, 2 deep dives each):
  8. Typeahead / autocomplete (trie link to DSA course)
  9. Web crawler
  10. Distributed cache / key-value store (consistent hashing)
  11. Video streaming (upload pipeline, transcoding, adaptive bitrate, CDN)
  12. Payment system (idempotency, ledger, reconciliation)
  13. Ride-hailing / location matching (geohash, real-time updates)
  14. Leaderboard (Redis sorted sets)
  15. Job scheduler / distributed cron
  Plus a **frontend system design** section (his strength, often asked for frontend SWE roles): design a news feed UI, an autocomplete component, an infinite list, a collaborative editor at a high level; rendering strategies (CSR, SSR, SSG, ISR, streaming), state management, caching on the client, performance budgets, accessibility. Link to his existing frontend notes if any exist in the repo.
- **Real-time comms** (WebSocket vs long polling vs SSE) is taught inside the chat design, with a comparison table.
- **Scenes**: one per classic design in 13b (`design-url-shortener`, `design-chat`, `design-feed`, `design-notifications`), reusing the engine.

### System Design track home updates

- Replace the static "Progress" checklist with nothing: the HubCards already list lessons and "Mark as done" exists on each page. Keep the syllabus table, mark live modules.
- Add a short "How to study this" box: read one module a day, do "Explain it back" out loud, revisit cheat cards before interviews.

---

## 5. Course 2: DSA, the full course (32 lessons in 7 parts)

### 5.1 What already exists and how the course uses it

| Asset | Where | What it is | How the course uses it |
| --- | --- | --- | --- |
| Visual Lab | `/visualizer` | 174 JS problems that run line by line, Pre-DSA and Levels 1-3 | Every lesson's practice ladder links the matching lab problems; dry runs point there |
| Deep Dive | `/deep-dive/<slug>` | 78 isometric step-lessons (list below) | "The idea" section links the matching Deep Dive for the picture, instead of drawing a new scene |
| Old DSA notes | `/dsa?topic=` | Older notes and a Pre-DSA checklist | Superseded by this course; archive after Part 2 is live (D2) |

Deep Dive slugs available today (link only these): bubble-sort, selection-sort, insertion-sort, merge-sort, quick-sort, counting-sort, two-pointers, sliding-window, prefix-sum, kadane, sort-colors, trapping-rain-water, product-except-self, merge-intervals, binary-search, search-rotated-array, binary-search-on-answer, single-number-xor, course-schedule-cycle, is-graph-bipartite, alien-dictionary, swim-in-rising-water, minimum-height-trees, rotting-oranges, dijkstra, cheapest-flights, course-schedule, kruskal, prim, word-ladder, critical-connections, lru-cache, subsets-backtracking, permutations, n-queens, memoization, climbing-stairs, house-robber, coin-change, longest-increasing-subsequence, word-break, longest-palindromic-substring, longest-common-subsequence, edit-distance, knapsack-01, unique-paths, reverse-linked-list, fast-slow-pointers, merge-two-sorted-lists, remove-nth-from-end, valid-parentheses, monotonic-stack, largest-rectangle-histogram, min-stack, sliding-window-maximum, hash-map-internals, two-sum-hash, group-anagrams, longest-consecutive-sequence, number-of-islands, floyd-warshall, tree-traversals, level-order-bfs, max-depth, invert-binary-tree, validate-bst, bst-search-insert, lowest-common-ancestor, tree-diameter, heap-push-pop, kth-largest, median-two-heaps, merge-k-sorted-lists, trie, segment-tree, union-find.

Gaps with no Deep Dive yet (use a StepScene or table instead; add a Deep Dive later only if Faizan asks): Big-O, recursion call stack, binary tree construction, BST delete, topological sort by Kahn (partly covered by course-schedule), bit manipulation beyond XOR, greedy, intervals beyond merge, string matching (KMP/Rabin-Karp), Fenwick tree, matrix problems, math (GCD, sieve, modular arithmetic).

### 5.2 Track setup (first DSA session)

- Add `DSA_COURSE_TRACK` in `src/lib/aws-v2/pages.ts`: `id: "dsa-course"`, `base: "/dsa-course"`, `dir: "dsa-course"`, `label: "DSA: the full course"`, `shortLabel: "DSA Course"`, `groups: ["Start here", "Parts"]`, `unitName: "Part"` is wrong here because lessons are many per part; instead add group names per part: `groups: ["Start here", "Part 1: Foundations", "Part 2: Arrays and hashing", "Part 3: Linear structures", "Part 4: Trees", "Part 5: Graphs", "Part 6: Recursion, backtracking and DP", "Part 7: Advanced and interview"]`, and extend the `group` union type to accept these strings (change the union to `string` if cleaner, and update `V2Nav` so lesson labels use the page title, not "Part N"). Add to `ALL_TRACKS`.
- Routes `src/app/dsa-course/...` copied from the system-design routes.
- Subject door: in `subjects.ts` DSA entry, change the "Notes" tab to `{ kind: "read", label: "Course", href: "/dsa-course", match: ["/dsa-course/"] }`. Keep Visual Lab and Deep Dive tabs. Update the DSA blurb to mention the course.
- `FooterGate`, sitemap, search index: same pattern as system-design (sitemap needs the base added).
- Lesson slugs: short and stable, for example `big-o`, `arrays-strings`, `hashing`.

### 5.3 Course home page (`content/dsa-course/home.md`)

- In one line: from zero to interview-ready, pattern by pattern, with every idea runnable in the Visual Lab.
- How each lesson works (template from 3.2 in plain words).
- **The interview method for coding rounds** (short here, full in lesson 7.4): understand, examples, brute force, optimise, code, test, complexity.
- **Pattern finder table**: "if the question says X, try Y" (about 25 rows). This is the single most valuable page for him; it links into every lesson.
- Syllabus table (all 32 lessons) and a suggested schedule (section 6).
- Links to Visual Lab, Deep Dive and the LeetCode Ki Soch playlist (Ustad Billu promotion, non-distracting).

### 5.4 The 32 lessons

For each lesson: the core problem, what to teach, linked Deep Dives, practice ladder seeds (LeetCode numbers; executor completes to 6-12 and maps to Visual Lab ids where they exist).

#### Part 1: Foundations

**1.1 `big-o` How to measure code: Big-O.**
Teach: counting steps as input grows; O(1), O(log n), O(n), O(n log n), O(n²), O(2ⁿ), O(n!) with a "how long for n = 10, 1,000, 100,000" table; dropping constants; best/average/worst; space complexity; amortised (array push) in plain words; **reading constraints to pick the target complexity** (n ≤ 20 means exponential is fine; n ≤ 10⁵ needs n log n; n ≤ 10⁹ needs log n or math). Scene: `growth-race` (bars or boxes growing per step). Practice: count complexity of 10 small JS snippets (answers hidden).

**1.2 `recursion` Recursion and the call stack.**
Teach: function calling itself; base case and progress; the call stack as a pile of plates (scene `call-stack`); recursion tree for Fibonacci and why it explodes (link Deep Dive `memoization`); recursion vs loops; stack overflow; tail of the lesson: how to "trust the recursion" (leap of faith) for trees. Practice: 509, 206 recursive, 344, 50, 21 recursive, 104.

**1.3 `js-for-dsa` JavaScript toolkit for DSA.**
Teach: arrays (push/pop O(1), shift/unshift O(n)), strings are immutable (build with arrays and join), Map vs object, Set, sorting numbers correctly (`(a, b) => a - b`), there is no built-in heap/queue (show a tiny queue with a head pointer and a MinHeap class to reuse), integer limits and BigInt, `Math.floor` for mid, 2D arrays without the shared-row bug. Java equivalents table (ArrayList, HashMap, HashSet, ArrayDeque, PriorityQueue). Practice: none; it is a reference page.

#### Part 2: Arrays and hashing

**2.1 `arrays-strings` Arrays and strings basics.**
Teach: memory picture (contiguous boxes), index access O(1), insert/delete in middle O(n); in-place edits; reversing; frequency counting with an array of 26; string building. Deep Dive: none needed. Practice: 26, 27, 88, 189, 283, 344, 125, 14.

**2.2 `hashing` Hash maps and sets.**
Teach: how a hash map works (link `hash-map-internals`), O(1) average and why worst case exists; patterns: counting, seen-before, complement lookup (two sum), grouping by a key (anagrams), mapping index. Deep Dives: `hash-map-internals`, `two-sum-hash`, `group-anagrams`, `longest-consecutive-sequence`. Practice: 1, 217, 242, 49, 347, 128, 380, 560 (preview of prefix sum).

**2.3 `two-pointers` Two pointers.**
Teach: opposite ends on sorted data; same-direction (slow/fast write pointer); why it turns O(n²) into O(n); three-sum via sort + two pointers; partitioning (Dutch flag). Deep Dives: `two-pointers`, `sort-colors`, `trapping-rain-water`. Practice: 167, 125, 15, 11, 42, 75, 26, 977.

**2.4 `sliding-window` Sliding window.**
Teach: fixed size vs variable size; the expand-right, shrink-left template; what goes in the window state (sum, count map); "longest/shortest subarray/substring with condition"; when it does NOT work (negative numbers with sums, use prefix sums). Deep Dives: `sliding-window`, `sliding-window-maximum`. Practice: 643, 3, 424, 567, 76, 209, 1004, 239.

**2.5 `prefix-sum` Prefix sums and difference arrays.**
Teach: running totals; range sum in O(1); subarray sum equals k with a hash map of prefix counts; 2D prefix sums briefly; difference array for range updates. Deep Dives: `prefix-sum`, `product-except-self`. Practice: 303, 560, 724, 238, 523, 974, 304, 1094.

**2.6 `kadane-and-intervals` Kadane, intervals and sweep.**
Teach: maximum subarray (link `kadane`); intervals: sort by start, merge, insert, overlap counting with a sweep line (meeting rooms); non-overlapping intervals as greedy (link to 7.1). Deep Dives: `kadane`, `merge-intervals`. Practice: 53, 152, 56, 57, 435, 252, 253, 986.

**2.7 `sorting` Sorting algorithms, and when sorting is the trick.**
Teach: why you rarely write a sort but must know them; bubble/selection/insertion in one table; merge sort (divide and conquer, stable, O(n log n)); quick sort (pivot, partition, average vs worst); counting sort for small ranges; stability; "sort first" as a pattern; custom comparators; quickselect for k-th element. Deep Dives: all six sort slugs. Practice: 912, 75, 179, 215 (quickselect), 148, 853, 1365, 451.

**2.8 `binary-search` Binary search, including on the answer.**
Teach: the invariant-based template (lo, hi, while lo < hi or lo <= hi, pick one and explain why); first/last occurrence; rotated arrays; **binary search on the answer** (minimum capacity, Koko bananas): monotonic yes/no function; avoiding infinite loops and off-by-one. Deep Dives: `binary-search`, `search-rotated-array`, `binary-search-on-answer`. Practice: 704, 35, 34, 153, 33, 74, 875, 1011, 4 (hard, optional).

**2.9 `matrix` Matrices (2D grids).**
Teach: rows/cols, directions array, bounds checks, spiral, rotate in place, set zeroes, search a sorted matrix; grids as graphs (preview of Part 5). Practice: 54, 48, 73, 240, 36, 289.

#### Part 3: Linear structures

**3.1 `linked-lists` Linked lists.**
Teach: nodes and pointers (picture); dummy head trick; reverse (iterative and recursive); fast/slow pointers (middle, cycle detection, cycle start); merging; removing nth from end. Deep Dives: `reverse-linked-list`, `fast-slow-pointers`, `merge-two-sorted-lists`, `remove-nth-from-end`. Practice: 206, 21, 141, 876, 19, 234, 143, 2, 142, 25 (hard).

**3.2 `stacks` Stacks and monotonic stacks.**
Teach: LIFO; matching brackets; undo; evaluating expressions; **monotonic stack** for next greater element and histogram; min stack. Deep Dives: `valid-parentheses`, `monotonic-stack`, `largest-rectangle-histogram`, `min-stack`. Practice: 20, 155, 150, 739, 496, 503, 84, 394, 71.

**3.3 `queues-deques` Queues, deques and monotonic deques.**
Teach: FIFO; JS queue without `shift` (head pointer); deque; sliding window maximum with a monotonic deque; circular queue. Deep Dive: `sliding-window-maximum`. Practice: 232, 225, 622, 239, 933, 1438.

**3.4 `heaps` Heaps and priority queues.**
Teach: a tree stored in an array; push/pop O(log n); min vs max; top-k pattern (keep a heap of size k); k-way merge; two heaps for a running median; scheduling problems. Provide a reusable `MinHeap` in JS (from 1.3). Deep Dives: `heap-push-pop`, `kth-largest`, `median-two-heaps`, `merge-k-sorted-lists`. Practice: 703, 215, 347, 973, 23, 295, 621, 1046, 767.

#### Part 4: Trees

**4.1 `binary-trees` Binary trees and traversals.**
Teach: vocabulary (root, leaf, height, depth); DFS orders (pre, in, post) recursive and iterative with a stack; BFS level order with a queue; the "return something up" recursion pattern (height, diameter, balanced); path problems. Deep Dives: `tree-traversals`, `level-order-bfs`, `max-depth`, `invert-binary-tree`, `tree-diameter`. Practice: 104, 226, 100, 101, 102, 543, 110, 199, 112, 124 (hard).

**4.2 `bst` Binary search trees.**
Teach: the ordering rule; search/insert/delete; inorder gives sorted order; validate with ranges; k-th smallest; LCA in a BST vs a normal tree. Deep Dives: `validate-bst`, `bst-search-insert`, `lowest-common-ancestor`. Practice: 700, 701, 98, 230, 235, 236, 450, 108.

**4.3 `tree-construction` Building and serialising trees.**
Teach: build from preorder + inorder; serialise/deserialise; flatten to list; using indexes and a map for speed. Practice: 105, 106, 297, 114, 572.

**4.4 `tries` Tries.**
Teach: prefix tree picture; insert/search/startsWith; word search with a trie; autocomplete (link System Design 13c typeahead). Deep Dive: `trie`. Practice: 208, 211, 212, 14, 1268.

#### Part 5: Graphs

**5.1 `graph-basics` Graph basics, BFS and DFS.**
Teach: nodes and edges; directed/undirected, weighted; adjacency list vs matrix; building a graph from an edge list; DFS (recursive and stack) and BFS (queue) with a visited set; connected components; grids as graphs; multi-source BFS. Deep Dives: `number-of-islands`, `rotting-oranges`. Practice: 200, 733, 695, 133, 994, 417, 130, 547, 286 or 542.

**5.2 `topological-sort` Topological sort and cycle detection.**
Teach: dependencies (courses, build steps); Kahn's algorithm (in-degree queue) and DFS-based order; detecting cycles in directed graphs (three colours); alien dictionary. Deep Dives: `course-schedule`, `course-schedule-cycle`, `alien-dictionary`, `minimum-height-trees`. Practice: 207, 210, 269, 310, 802, 1136.

**5.3 `union-find` Union-Find (disjoint set).**
Teach: groups that merge; find with path compression; union by rank; counting components; cycle in an undirected graph; redundant connection; accounts merge. Deep Dive: `union-find`. Practice: 547, 684, 323, 721, 1319, 990.

**5.4 `shortest-paths` Shortest paths.**
Teach: unweighted means BFS; weighted non-negative means Dijkstra with a heap; negative edges and Bellman-Ford (brief); limited stops (Bellman-Ford style); all pairs with Floyd-Warshall (brief); 0-1 BFS (brief); word ladder as BFS. Deep Dives: `dijkstra`, `cheapest-flights`, `floyd-warshall`, `word-ladder`, `swim-in-rising-water`. Practice: 743, 787, 1631, 1514, 127, 778, 1334.

**5.5 `mst-and-advanced-graphs` Minimum spanning trees and more.**
Teach: MST with Kruskal (sort edges + union-find) and Prim (heap); bipartite check (two colours); bridges and articulation points (brief, link `critical-connections`). Deep Dives: `kruskal`, `prim`, `is-graph-bipartite`, `critical-connections`. Practice: 1584, 1135, 785, 886, 1192.

#### Part 6: Recursion, backtracking and dynamic programming

**6.1 `backtracking` Backtracking.**
Teach: choose, explore, un-choose; the decision tree picture; subsets, permutations, combinations, combination sum; pruning; N-Queens; word search on a grid; complexity of backtracking. Deep Dives: `subsets-backtracking`, `permutations`, `n-queens`. Practice: 78, 90, 46, 47, 39, 40, 77, 17, 79, 51, 131.

**6.2 `dp-intro` Dynamic programming: the idea.**
Teach: overlapping subproblems and optimal substructure in plain words; from recursion to memoization to tabulation to space optimisation, shown on Fibonacci/climbing stairs; the **5-step DP recipe** (define the state in words, the choice, the recurrence, base cases, order of filling); how to spot DP ("count ways", "min/max", "can you reach"). Deep Dives: `memoization`, `climbing-stairs`. Practice: 70, 746, 509, 1137.

**6.3 `dp-1d` 1D DP.**
Teach: house robber (take or skip), decode ways, coin change (min coins and count ways), word break, LIS (O(n²) then the O(n log n) idea), jump game. Deep Dives: `house-robber`, `coin-change`, `word-break`, `longest-increasing-subsequence`. Practice: 198, 213, 91, 322, 518, 139, 300, 55, 45, 152.

**6.4 `dp-2d` 2D DP: grids and two strings.**
Teach: grid paths (unique paths, min path sum, with obstacles); two-string DP (LCS, edit distance, distinct subsequences); the table picture and filling order. Deep Dives: `unique-paths`, `longest-common-subsequence`, `edit-distance`. Practice: 62, 63, 64, 1143, 72, 115, 221, 97.

**6.5 `dp-knapsack` Knapsack family.**
Teach: 0/1 knapsack (take item once) vs unbounded (coin change); partition equal subset sum; target sum; the 1D rolling array and why the loop goes backwards for 0/1. Deep Dive: `knapsack-01`. Practice: 416, 494, 1049, 518, 322, 474.

**6.6 `dp-advanced` DP on strings, intervals and trees.**
Teach: palindromes (expand around centre vs DP; link `longest-palindromic-substring`); interval DP (burst balloons, matrix chain idea); DP on trees (house robber III, tree diameter link); state machines (stock buy/sell with cooldown); bitmask DP briefly (when n ≤ 20). Practice: 5, 647, 516, 312, 337, 309, 123, 1235 (weighted job scheduling).

#### Part 7: Advanced and interview

**7.1 `greedy` Greedy algorithms.**
Teach: make the best local choice, and when that is provably safe (exchange argument in plain words); interval scheduling, jump game, gas station, task scheduler, partition labels; greedy vs DP table. Practice: 55, 45, 134, 763, 435, 452, 621, 846, 1899.

**7.2 `bits-and-math` Bit manipulation and maths.**
Teach: binary in plain words; AND, OR, XOR, shifts; tricks (XOR to find the single number, `n & (n - 1)`, checking a bit, counting bits); maths toolkit: GCD, primes with the sieve, modular arithmetic for "answer mod 1e9+7", fast power. Deep Dive: `single-number-xor`. Practice: 136, 191, 338, 268, 190, 371, 204, 50.

**7.3 `advanced-structures` Advanced structures (know they exist).**
Teach at "explain and recognise" depth only: segment tree (range query + update), Fenwick tree, LRU cache (hash map + doubly linked list), string matching (KMP and rolling hash idea), ordered sets. Deep Dives: `segment-tree`, `lru-cache`. Practice: 146, 307, 28, 460 (optional), 715 (optional).

**7.4 `interview-playbook` The coding interview playbook.**
Teach: the 45-minute plan (clarify 5 min, examples, brute force out loud, optimise, code, test with edge cases, complexity); what to say while thinking; edge case checklist (empty, one element, duplicates, negatives, overflow, sorted/reversed); how to get unstuck (try the pattern finder, simplify, solve by hand); communicating trade-offs; machine coding vs DSA rounds; how to practise (spaced repetition, re-solve after 3 and 7 days, timing yourself). Include the **final revision list**: the 75 most important problems across all lessons, grouped by pattern, each with a one-line key idea.

**7.5 `revision-sheet` One-page revision sheet.**
All templates side by side (two pointers, sliding window, binary search, BFS, DFS, topo sort, union-find, Dijkstra, backtracking, DP recipe), complexity cheat table, and the pattern finder table again. For the night before an interview.

---

## 6. Execution plan

### 6.1 Session plan (one session = one prompt to Sonnet)

Each session builds at most 2 lessons and ends with a push and links. Faizan reads, then says "next" or lists changes (D5).

| Session | System Design | DSA |
| --- | --- | --- |
| 1 | Engine upgrades (section 2) + Module 1 | DSA track setup (5.2) + course home (5.3) |
| 2 | Module 2 | 1.1 Big-O |
| 3 | Module 3 | 2.2 Hashing (+ 1.3 JS toolkit if short) |
| 4 | Module 4 | 2.3 Two pointers |
| 5 | Module 5 | 2.4 Sliding window |
| 6 | Module 6 | 2.8 Binary search |
| 7 | Module 7 | 5.1 Graph basics |
| 8 | Module 8 | 6.2 DP idea + 6.3 1D DP |
| 9 | Module 9 | 4.1 Binary trees |
| 10 | Module 13a (the method) | 7.4 Interview playbook |
| 11 | Module 10 | 3.1 Linked lists |
| 12 | Module 11 | 3.2 Stacks |
| 13 | Module 12 | 3.4 Heaps |
| 14 | Module 13b | 6.1 Backtracking |
| 15 | Module 13c | 5.2 Topological sort + 5.3 Union-Find |
| 16 | track home polish | 2.5, 2.6 |
| 17 |  | 2.7, 2.1, 2.9 |
| 18 |  | 4.2, 4.3, 4.4 |
| 19 |  | 5.4, 5.5 |
| 20 |  | 6.4, 6.5 |
| 21 |  | 6.6, 7.1 |
| 22 |  | 7.2, 7.3 |
| 23 |  | 1.2, 7.5, archive old `/dsa` notes (D2) |

Order logic: the interview-heaviest topics come first (sessions 1-10 cover the core of both courses); reference and advanced lessons come last. Session 10 puts both "method" lessons in his hands early.

### 6.2 If the 30 Dec deadline is the priority

Sessions 1-10 are the "interview core". If time runs short, stop building after session 10 and switch to practice: mock interviews using the Module 13 method and the DSA playbook, plus the practice ladders from the lessons already built. A finished course that he has not studied is worth less than half a course he has.

### 6.3 Prompt to give the executing model each session

> Read `docs/PLAN-system-design-and-dsa-courses.md` in the Billu Class repo (github.com/Faizanahmedsy/cheatjs). Execute **Session N** from section 6.1 exactly as the plan says: follow sections 0, 2 and 3, the outline for each lesson, and the definition of done (0.4). Do not build lessons from other sessions. When done, push to main and send me the live links and a short summary.

For changes after his review:

> Read the plan in `docs/PLAN-system-design-and-dsa-courses.md`. In lesson `<slug>`, make these changes: ... Keep everything else as it is. Push and send me the link.

---

## 7. Self-review checklist (run before every push)

Content:

- [ ] Opens with a concrete problem, not a definition.
- [ ] Every technical word is explained in plain words the first time it appears.
- [ ] Each section answers: what is it, why does it exist, what does it cost, when to use it.
- [ ] Trade-off table present. AWS names table present (System Design). Practice ladder present (DSA).
- [ ] Interview section has a model answer a candidate could say out loud, in order.
- [ ] "Explain it back" answers are hidden and correct.
- [ ] No invented statistics presented as fact; example numbers are labelled as examples.
- [ ] Links to Visual Lab / Deep Dive / other lessons all exist (grep the ids).
- [ ] JavaScript code runs (paste it into Node with a small test), uses descriptive names, has comments on non-obvious lines.

Reading on a phone:

- [ ] No paragraph over 3 sentences; no sentence over 25 words (spot-check).
- [ ] Tables have at most 4 columns (wider tables break on phones); split if needed.
- [ ] Scenes checked at 390 px wide with the `phone` layout: all text inside boxes, nothing overlapping, packet path visible.

Build:

- [ ] `pnpm typecheck`, `pnpm build` pass.
- [ ] Desktop and phone screenshots looked at, not just generated.

---

## 8. Things not to do

- Do not redesign the existing Visual Lab or Deep Dive (Faizan's standing instruction).
- Do not put lesson content in Notion; these tracks read from the repo.
- Do not add a new drawing component per lesson; extend the engine once (section 2) and write scenes as data.
- Do not write all lessons in one session or ahead of his reading (D4).
- Do not use Python in code samples.
- Do not add emoji, hype words, or "In this lesson we will…" openings.
