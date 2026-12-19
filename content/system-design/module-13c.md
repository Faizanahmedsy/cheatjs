<callout icon="" color="blue_bg">
<b>In one line.</b> Eight more designs in short form: the key insight, the picture in words, and two deep dives each. Then frontend system design, the area where you are already strongest.
</callout>

## How to read this page

For each design, learn the <b>key insight</b> (the one idea that makes the answer work) and the <b>two deep dives</b>. In an interview, run the seven steps from [Module 13](/system-design/module-13), then spend your depth there. Numbers are examples.

## 8. Typeahead (autocomplete)

<b>Key insight.</b> Reads are huge and must take under 100 ms, but the data changes slowly. Precompute and cache suggestions; do not search live on every keystroke.

<b>Shape.</b> The browser sends the typed prefix. A service finds the top 5 completions for that prefix and returns them.

- <b>Deep dive 1: the data structure.</b> A <b>trie</b> (prefix tree) finds all words with a prefix quickly. Store the top suggestions at each node, so a lookup returns the answer without walking the subtree. See the [Tries lesson](/dsa-course/tries).
- <b>Deep dive 2: freshness and scale.</b> Build the trie offline from search logs (counts per query) every hour, and publish it to servers. Cache popular prefixes in Redis and the CDN. On the frontend, <b>debounce</b> keystrokes and cancel stale requests.

<b>Trade-offs.</b> Suggestions lag behind trends by up to an hour. Sharding by first letter creates hot shards ("s" is busier than "x"), so shard by hash of the prefix instead.

## 9. Web crawler

<b>Key insight.</b> It is a graph walk at huge scale, and the hard parts are politeness and not repeating work.

<b>Shape.</b> Start with seed URLs in a <b>frontier</b> (a queue of URLs to visit). Workers fetch pages, extract links, store the content, and add new links to the frontier.

- <b>Deep dive 1: not visiting twice.</b> Keep a set of seen URLs. At billions of URLs, a <b>Bloom filter</b> (a compact structure that answers "definitely not seen" or "probably seen") saves memory. Also detect duplicate content by hashing page text.
- <b>Deep dive 2: politeness and priority.</b> Obey `robots.txt`, limit requests per domain (one queue per domain, so you never hammer one site), and prioritise important or frequently changing pages. Handle traps such as endless calendars with depth limits.

<b>Trade-offs.</b> Freshness versus load on other people's sites. Store raw pages in object storage and extracted data in a database or search index.

## 10. Distributed cache or key-value store

<b>Key insight.</b> Spread keys across many machines in a way that survives machines joining and leaving: <b>consistent hashing</b> (Module 4).

<b>Shape.</b> Clients (or a proxy) hash each key onto a ring and talk to the node that owns it. Each node keeps data in memory with an eviction rule (LRU).

- <b>Deep dive 1: adding and removing nodes.</b> On a plain `hash mod N`, changing N moves almost every key. With the ring and <b>virtual nodes</b> (each machine appears at many points), only a small share moves, and load stays even.
- <b>Deep dive 2: surviving failure.</b> Keep each key on the next 2 nodes clockwise as replicas. Writes go to the owner and replicas; reads may come from any. Choose strong or eventual consistency (CAP) and say which.

<b>Trade-offs.</b> Replication adds write cost and possible stale reads. Hot keys can still overload one node; copy them or add a local cache.

## 11. Video streaming

<b>Key insight.</b> Upload once, then convert into many sizes and deliver from the edge in small chunks.

<b>Shape.</b> The upload pipeline is [Module 7](/system-design/module-7): presigned multipart upload to S3. An event queues a <b>transcoding</b> job that converts the video into several resolutions and bitrates and cuts each into short segments of a few seconds. The player downloads them from a CDN.

- <b>Deep dive 1: adaptive bitrate.</b> The player measures its bandwidth and switches between resolutions segment by segment (HLS or DASH). That is why a video drops quality instead of freezing.
- <b>Deep dive 2: the pipeline.</b> Transcoding is heavy and parallel, so split a video into chunks, process them on many workers, and stitch the results. Track status in a database (uploading, processing, ready, failed), with retries and a dead letter queue.

<b>Trade-offs.</b> Storage multiplies (every resolution is stored). Popular videos live on CDN edges; rare ones are fetched from the origin, which is slower. Cold videos can move to cheaper storage.

## 12. Payment system

<b>Key insight.</b> Correctness beats speed. Money must never be created, lost or charged twice.

<b>Shape.</b> The client calls your payment service, which talks to a provider such as Stripe. The service records every step in a database.

- <b>Deep dive 1: idempotency.</b> Every payment request carries an idempotency key ([Module 9](/system-design/module-9)). A retry returns the stored result. Without it, a timeout and a retry can double charge.
- <b>Deep dive 2: the ledger and reconciliation.</b> Do not just update a balance. Write an append-only <b>ledger</b> of entries (debit and credit, each pair in one database transaction), so the balance is the sum and every change is traceable. Nightly, <b>reconcile</b> your records against the provider's, and investigate differences. Payment state is a state machine: created, pending, succeeded, failed, refunded.

<b>Trade-offs.</b> Strong consistency means a relational database with transactions, not an eventually consistent store. External calls can time out in an unknown state, so you must be able to ask the provider "what happened to payment X?" and use webhooks to learn the outcome.

## 13. Ride-hailing (location matching)

<b>Key insight.</b> Find nearby drivers fast. That needs a spatial index, not a full scan.

<b>Shape.</b> Drivers send their location every few seconds. A rider requests a ride; the system finds the nearest available drivers, offers the ride, and tracks the trip.

- <b>Deep dive 1: finding nearby drivers.</b> Divide the map into cells with a <b>geohash</b> (a string that names a map square; nearby places share a prefix) or a similar scheme. Keep a list of drivers per cell in Redis. For a rider, check the rider's cell and the neighbours.
- <b>Deep dive 2: real-time updates.</b> Location updates are many small writes (500,000 drivers x one every 4 seconds = 125,000 a second). Keep the latest position in memory (Redis) with a TTL, and write the history to storage asynchronously. Use WebSockets to push the driver's position to the rider.

<b>Trade-offs.</b> Positions are slightly out of date by nature, which is fine. Matching must avoid offering one driver to two riders at once, which needs a short lock or an atomic claim.

## 14. Leaderboard

<b>Key insight.</b> Redis has a data type for this: the <b>sorted set</b>. It keeps members ordered by score, with fast insert, update and range queries.

<b>Shape.</b> On a score change, update the sorted set. To show the top 10, read the top range. To show "my rank", ask for that member's rank.

- <b>Deep dive 1: operations.</b> Adding or updating a score takes logarithmic time, and the top N is a direct range read. At millions of users one sorted set still works. Beyond that, shard by score range or user, and merge top lists.
- <b>Deep dive 2: periods and durability.</b> Weekly and daily boards are separate keys that expire. Redis can lose recent data on a crash, so keep the source of truth (scores or events) in a database and rebuild the board from it.

<b>Trade-offs.</b> Memory cost, and the persistence question above. For "rank among friends", build a smaller board per friend group or filter the top results.

## 15. Job scheduler (distributed cron)

<b>Key insight.</b> Each job must run <b>at the right time, exactly once in effect</b>, even though machines fail.

<b>Shape.</b> Jobs are stored with a schedule. A scheduler finds jobs due soon and puts them on a queue; workers run them and record the result.

- <b>Deep dive 1: not running twice.</b> With several scheduler nodes, two may pick the same job. Use a database row lock or lease (claim the job with a timestamp that expires) so only one wins. Make the job idempotent too, because at-least-once is the realistic guarantee.
- <b>Deep dive 2: failures and scale.</b> If a worker dies mid-job, the lease expires and the job is retried. Spread due jobs over time to avoid the "top of the hour" spike, add retries with backoff and a dead letter queue, and let users see run history.

<b>Trade-offs.</b> Second-level precision costs more polling or an in-memory timer wheel. Long jobs need heartbeats so they are not wrongly taken over.

## Frontend system design

This is where your experience counts. For frontend roles, you are asked to design a UI system, not a backend. Use the same method: clarify, then API and data, then components and state, then performance and failure.

### The method for UI questions

| Step | Ask |
| --- | --- |
| Requirements | Devices, users, offline, accessibility, how fresh the data must be |
| Data and API | What endpoints, what shapes, pagination style, real-time or polling |
| Component design | Which components, their props, where state lives |
| State | Server state versus UI state, caching, optimistic updates |
| Rendering | CSR, SSR, SSG, ISR or streaming, and why |
| Performance | Bundle size, lazy loading, virtualisation, images, Core Web Vitals |
| Resilience and accessibility | Loading, error and empty states, retries, keyboard and screen reader support |

### Rendering strategies

| Strategy | What happens | Good for |
| --- | --- | --- |
| CSR (client-side) | Browser builds the page with JavaScript | Dashboards behind login |
| SSR (server-side) | The server renders HTML for each request | Personalised pages that need SEO |
| SSG (static) | Pages built ahead at deploy time | Blogs, docs, marketing pages |
| ISR (incremental) | Static pages that regenerate in the background after a time | Product pages that change now and then |
| Streaming | The server sends HTML in pieces as it is ready | Fast first paint on slow data |

### Four common questions

<b>News feed UI.</b> Infinite scroll with cursor pagination. Render only visible items (<b>virtualisation</b>), because thousands of DOM nodes slow the page. Prefetch the next page near the end. Use optimistic updates for likes (show the change at once, roll back on failure). Keep post data normalised by id in a client cache such as TanStack Query. Show skeletons while loading.

<b>Autocomplete component.</b> Debounce input, cancel in-flight requests (`AbortController`) so old results never overwrite new, cache recent prefixes, handle keyboard navigation (arrows, Enter, Escape) with correct ARIA roles, and show loading and no-result states.

<b>Infinite list.</b> Use an `IntersectionObserver` sentinel instead of scroll listeners. Keep a stable key per item, restore scroll position when going back, and cap memory with virtualisation.

<b>Collaborative editor (high level).</b> Many people edit one document at once. Send small operations over WebSockets instead of whole documents. Conflicts are resolved by algorithms such as operational transformation or CRDTs, which make everyone's copies converge to the same text. Show cursors and presence. Save snapshots periodically, and support offline edits that merge later.

### State on the client

| Kind | Examples | Where it lives |
| --- | --- | --- |
| Server state | Posts, user profile | A fetch cache (TanStack Query), not hand-made global state |
| UI state | Modal open, selected tab | Local component state |
| Shared client state | Theme, current user | Context or a small store |
| URL state | Filters, page, search | The URL, so links can be shared |

Your habit of putting state in the right place is a design skill. Say it out loud.

## Explain it back

<details>
<summary>1. What makes a trie suit autocomplete?</summary>

It finds all words with a prefix quickly, and storing top suggestions on each node makes lookups return answers without walking the subtree.
</details>

<details>
<summary>2. Why use consistent hashing for a distributed cache?</summary>

Adding or removing a node moves only a small share of keys, so the cache does not lose most of its contents.
</details>

<details>
<summary>3. How does adaptive bitrate streaming work?</summary>

Video is stored as short segments in several quality levels, and the player picks the level for each segment from its measured bandwidth.
</details>

<details>
<summary>4. Why does a payment system use an append-only ledger?</summary>

Every change is a permanent entry, so the balance is the sum of entries and any mistake can be traced and reconciled.
</details>

<details>
<summary>5. Which Redis type suits a leaderboard and why?</summary>

A sorted set, because it keeps members ordered by score and supports fast updates, top-N reads and rank lookups.
</details>

<details>
<summary>6. For a news feed UI, what stops the page from slowing down after much scrolling?</summary>

Virtualisation: render only the items near the viewport and reuse DOM nodes.
</details>

Next: the final stretch is practice. Pick a design from 13b or 13c each day, set a 40 minute timer, and say your answer aloud before reading the page.
