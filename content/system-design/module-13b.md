<callout icon="" color="blue_bg">
<b>In one line.</b> Seven classic designs, each worked through the seven steps. Read one, close the page, then try to redraw it from memory and say it out loud.
</callout>

## How to use this page

Each design follows the same order from [Module 13](/system-design/module-13): requirements, numbers, API, data, boxes, deep dives, trade-offs. All numbers are examples to practise with, not facts about any real company.

Do not memorise the answers. Memorise the <b>reasoning</b>: which requirement caused which choice.

## 1. URL shortener

<b>Requirements.</b> Create a short link for a long URL, redirect from short to long, optional custom alias and expiry. Redirects must be very fast and almost never fail. Out of scope: analytics dashboards.

<b>Numbers.</b> Say 100 million new links a month and a read-to-write ratio of 100 to 1.
- Writes: 100 million / 2.5 million seconds per month = about 40 a second.
- Reads: 100 times that = about 4,000 a second average, maybe 20,000 at peak.
- Storage: 500 bytes per link x 100 million x 12 months x 5 years = about 3 TB. Small.
- Conclusion: read-heavy, small data. Cache heavily, and a single database can nearly do it.

<b>API.</b> `POST /urls { longUrl, alias?, expiresAt? }` returns `{ shortCode }`. `GET /{shortCode}` returns a redirect (302 if you want to count clicks, 301 if it can be cached forever).

<b>Data.</b> One table: `short_code` (primary key), `long_url`, `created_at`, `expires_at`, `owner_id`. The only hot query is "find by short_code", so a key-value store like DynamoDB or an indexed SQL table works well.

<div class="billu-visual" data-name="design-url-shortener"></div>

<b>Deep dive: making the short code.</b>

| Option | How | Trade-off |
| --- | --- | --- |
| Hash the long URL and take 7 characters | MD5 or SHA, cut and encode | Collisions possible, so check and retry |
| Counter converted to base 62 | 1, 2, 3 become `1`, `2`, `3` in 62 characters (0-9, a-z, A-Z) | No collisions. But codes are guessable, and a single counter is a bottleneck |
| Pre-generated key service | A service hands out unused random keys in batches | No collisions, fast, a little more to run |

Seven base-62 characters give 62 to the power 7, about 3.5 trillion codes, far more than the 6 billion links in this example. For the counter, give each app server a block of numbers (say 1,000 at a time) so they do not fight over one counter.

<b>Deep dive: speed.</b> Put the mapping in Redis (cache-aside), and in front of it a CDN for popular codes. Hot links stay in memory. Only a miss touches the database.

<b>Trade-offs.</b> 301 is cheaper (browsers cache it) but you lose click counts. Random codes are not guessable but need a collision check. Expired links need a background cleanup job.

## 2. Rate limiter

Summary only; the full answer is in [Module 9](/system-design/module-9).

- Token bucket per user or IP, state in Redis, atomic refill-and-take in one script.
- Sits at the gateway or as middleware. Returns 429 with `Retry-After`.
- Decide fail open or fail closed if Redis is down.
- One line to remember: <b>"Token bucket in Redis, at the edge, atomic updates, limits per tier."</b>

## 3. File upload (200 GB to S3)

Summary only; the full answer is in [Module 7](/system-design/module-7).

- Presigned multipart upload straight from the browser to S3, 100 MB parts, 5 to 10 in parallel, retry only failed parts, resume by listing parts, then complete.
- An S3 event goes to a queue; workers scan or process; the database row moves from "uploading" to "ready".
- One line to remember: <b>"Keep my servers out of the data path; parts make it fast and resumable."</b>

## 4. Notification system

<b>Requirements.</b> Send email, SMS and push messages from other services, respect user preferences, support urgent and bulk messages, avoid duplicates, report delivery status.

<b>Numbers.</b> 10 million users, 5 notifications a day each = 50 million a day, about 600 a second average, 5,000 at a burst (a big announcement).

<b>API.</b> `POST /notifications { userId, template, data, channel?, priority }`, and `GET /notifications/{id}` for status.

<b>Data.</b> `preferences(user_id, channel, enabled, quiet_hours)`, `templates`, `notifications(id, user_id, channel, status, created_at)`. Preferences are read often, so cache them.

<div class="billu-visual" data-name="design-notifications"></div>

<b>Flow.</b> The API validates, checks preferences, creates a record, and puts a message on the right queue: one queue per channel and one for each priority. Workers render the template, call the provider (email service, SMS gateway, push service), and update the status.

<b>Deep dives.</b>
- <b>No duplicates.</b> Each notification has an id used as an idempotency key; workers check before sending.
- <b>Failures.</b> Retry with backoff and jitter, then a dead letter queue, and fall back to another provider.
- <b>Protection.</b> Per-user limits (a bug must not send 500 messages), per-provider limits, and a circuit breaker around each provider.
- <b>Bulk sends.</b> A big campaign is split into batches and fed slowly into the bulk queue, so it cannot delay urgent login codes.

<b>Trade-offs.</b> Asynchronous, so a code may arrive seconds late. At-least-once delivery means rare duplicates unless the provider supports idempotency. Priority queues add complexity but protect urgent messages.

## 5. Chat application

<b>Requirements.</b> One-to-one and group messages, delivered in real time, history stored, online status, delivery and read receipts. Messages must never be lost.

<b>Numbers.</b> 50 million daily users sending 40 messages each = 2 billion messages a day, about 23,000 a second average. Each message is about 100 bytes: 200 GB a day. That is a lot of writes and storage.

<b>Real-time connection: three options.</b>

| Method | How it works | Good at | Bad at |
| --- | --- | --- | --- |
| Short polling | Client asks every few seconds | Dead simple | Wasteful, slow to show messages |
| Long polling | Client asks; server holds the request until there is news | Works everywhere | Extra connections, reconnect gaps |
| WebSocket | One persistent two-way connection | Instant, efficient for chat | Servers must hold millions of open connections |
| SSE (server-sent events) | One-way stream from server to client | Simple, good for feeds | Only server to client |

Chat uses <b>WebSockets</b>.

<div class="billu-visual" data-name="design-chat"></div>

<b>Flow.</b> Each user connects to a <b>chat gateway</b> server over a WebSocket. When Asha sends a message to Ravi, the gateway saves it, finds which gateway Ravi is connected to (a lookup table in Redis: user to server), and forwards it there. If Ravi is offline, the message waits in storage and a push notification is sent.

<b>Data.</b> Messages are written very often and read as "the latest N in a conversation", so a wide-column or key-value store partitioned by `conversation_id` and sorted by time (Cassandra, DynamoDB) fits better than one SQL table. Users and groups stay in SQL.

<b>Deep dives.</b>
- <b>Ordering.</b> Within a conversation, use a per-conversation sequence number or time-ordered ids, so everyone sees the same order.
- <b>Delivery receipts.</b> Sent, delivered and read are small events sent back along the same path.
- <b>Presence.</b> Clients send heartbeats; Redis holds "last seen" with a short TTL. Do not broadcast every change to everyone; send it to a user's open chats.
- <b>Groups.</b> A group message fans out to each member's connection. For huge groups, fan out through a queue.
- <b>Scale.</b> Each gateway holds tens of thousands of connections. Add more and keep the user-to-server map in Redis.

<b>Trade-offs.</b> WebSockets are stateful, so load balancing and deploys must handle reconnects. Strong ordering across devices is costly; per-conversation ordering is enough.

## 6. News feed

<b>Requirements.</b> A user sees recent posts from people they follow, newest or ranked first, loading fast.

<b>Numbers.</b> 100 million users, 500 followed on average, feed opened 10 times a day. The read traffic is huge compared with posting.

<b>The central question: when to build the feed?</b>

| Approach | How | Good at | Bad at |
| --- | --- | --- | --- |
| Fan-out on read (pull) | When you open the feed, fetch recent posts of everyone you follow and merge | No work on posting; always fresh | Slow reads: 500 lookups per feed |
| Fan-out on write (push) | When someone posts, copy the post id into each follower's prepared feed | Reads are instant: one list | A celebrity with 50 million followers makes 50 million writes |
| Hybrid | Push for ordinary users; pull the few celebrities at read time and merge | Fast reads, bounded writes | More complex |

<div class="billu-visual" data-name="design-feed"></div>

<b>Data.</b> `posts(id, author_id, text, created_at)` in a scalable store, a `follows(follower_id, followee_id)` table, and each user's prepared feed as a list of post ids in Redis. The feed holds ids only; the post bodies come from a cache keyed by id.

<b>Deep dives.</b> Ranking (recent first, or a score), pagination with a cursor instead of page numbers (new posts would shift page numbers), caching hot posts, and unfollow or delete handling (remove from feeds lazily when read).

<b>Trade-offs.</b> Push gives speed at the cost of storage and delayed writes for popular accounts; the hybrid is the usual answer. Feeds are eventually consistent, and that is fine.

## 7. RBAC for a multi-tenant SaaS

Summary only; the full answer is in [Module 8](/system-design/module-8).

- Tenant id on every row and every query, enforced in one place.
- Memberships table links user, tenant and role; roles map to permissions; checks in middleware with cached permissions.
- Ownership checks for "only your own records", and an audit log.
- One line to remember: <b>"Isolate tenants first, then roles and permissions, then audit."</b>

## Explain it back

<details>
<summary>1. Why is a URL shortener a read-heavy design, and what does that imply?</summary>

Redirects vastly outnumber creations, so cache the mapping in Redis and a CDN, and keep the write path simple.
</details>

<details>
<summary>2. How do you generate unique short codes without collisions?</summary>

Convert a unique counter to base 62, handing each server a block of numbers, or use a key service that pre-generates unused keys.
</details>

<details>
<summary>3. Why does a notification system use one queue per channel?</summary>

A slow or failing provider, such as SMS, then cannot block other channels, and each can scale and retry on its own.
</details>

<details>
<summary>4. Why WebSockets for chat, not polling?</summary>

They keep one open two-way connection, so messages are pushed instantly without constant requests.
</details>

<details>
<summary>5. Fan-out on write versus on read: when does each break?</summary>

Fan-out on write breaks for accounts with millions of followers because one post causes millions of writes. Fan-out on read breaks because each feed load needs hundreds of lookups.
</details>

<details>
<summary>6. How would you keep message order in a chat?</summary>

Order within each conversation using a sequence number or time-ordered ids assigned when messages are stored.
</details>

Next: <b>Module 13c</b> covers eight more designs in short form, plus frontend system design.
