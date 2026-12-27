<callout icon="" color="blue_bg">
<b>In one line.</b> A cache keeps a copy of an answer somewhere closer and faster, so you do not compute or fetch it again. It makes systems quick and cheap, and it introduces one hard problem: the copy can go stale.
</callout>

## The problem

Billu Class now has 500,000 students. The home page shows a leaderboard: "Top 10 learners this week". Building it needs a heavy database query. Every visitor triggers that query, about 2,000 times a second, and the answer is the same for everyone and changes only once a minute.

The database sits at 90% load, calculating the same thing thousands of times. What if it computed it once and everyone reused the result?

## What a cache is

A <b>cache</b> is a fast place that stores copies of answers you recently needed. The next time someone asks, you check the cache first.

- <b>Hit</b>: the answer is in the cache. Fast and cheap.
- <b>Miss</b>: it is not. You do the slow work, then store the result for next time.
- <b>Hit ratio</b>: the share of requests that are hits. A 95% hit ratio means the database only sees 1 in 20 requests.

Caching works because of a simple truth: speeds differ enormously between places data can live.

| Where the data is | Rough time to get it |
| --- | --- |
| In your program's memory (RAM) | around 100 nanoseconds |
| In a shared cache over the network (Redis) | around 1 millisecond |
| In a database on disk | several milliseconds, more under load |
| In another continent | 100 to 200 milliseconds |

These are rough orders of magnitude, but the gaps are real: each step down is about 10 to 1,000 times slower. A cache moves the answer up a step.

## Caches at every layer

A request can be answered at several places, and each one is a cache. The closer to the user, the faster, and the more load it removes from everything behind it.

| Layer | What it stores | Who controls it |
| --- | --- | --- |
| Browser cache | Files and responses on the user's device | Your response headers |
| CDN | Files and pages in data centres near users | CDN rules and headers |
| Server memory | Data inside one server's RAM | Your code |
| Shared cache (Redis) | Data shared by all your servers | Your code |
| Database cache | Recently read data pages | The database itself |

### The browser cache and headers

You know part of this already. A server tells the browser how long a file may be reused with headers:

- `Cache-Control: max-age=3600` means "reuse this for an hour without asking".
- `ETag` is a fingerprint of the file. The browser later asks "is it still this fingerprint?", and the server replies <b>304 Not Modified</b> with no body if so. A cheap check instead of a full download.
- `Cache-Control: no-store` means never keep it, for private data.

Build tools put a hash in file names (`app.3f9a1c.js`) so the file can be cached for a year, and a new build gets a new name.

## CDN: copies near the user

If your server is in Mumbai and a student is in Delhi, each request travels about 1,200 km. For a student in the US it is far worse, and the round trip alone costs well over 100 ms. A <b>CDN</b> (Content Delivery Network) is a worldwide set of servers, called <b>edge locations</b>, that keep copies of your files.

1. The first user in a region asks the edge. It has no copy (miss), fetches it from your <b>origin</b> server, and keeps it.
2. Everyone else nearby gets it from the edge in a few milliseconds (hit). Your origin is not touched.

<div class="billu-visual" data-name="cdn-edge"></div>

A CDN also absorbs traffic spikes and attacks, and holds the TLS connection near the user so handshakes are faster. This is a large part of why Vercel and Netlify sites feel quick.

CDNs cache by a <b>cache key</b>, usually the URL (sometimes plus chosen headers or cookies). Two URLs that look different are two cache entries, so avoid putting random values in the URL of cacheable files.

To replace a cached file before its time is up, you <b>invalidate</b> it, which asks the CDN to drop the copy. Most teams prefer versioned file names, so they never need to.

## Redis as a shared cache

For dynamic data like the leaderboard, you cache inside your own system. <b>Redis</b> is the most common choice: a very fast key-value store that keeps data in RAM and is shared by all your servers (which is why it works with stateless servers).

```js
// The idea of cache-aside, in plain JavaScript
async function getLeaderboard() {
  const cached = await redis.get("leaderboard:week");
  if (cached) return JSON.parse(cached);          // hit: fast path

  const rows = await db.query(TOP_10_QUERY);       // miss: do the slow work
  await redis.set("leaderboard:week", JSON.stringify(rows), { EX: 60 }); // keep for 60 s
  return rows;
}
```

Reading it: look in the cache. If there, return it. If not, ask the database, store the answer with an expiry of 60 seconds, return it. `EX: 60` is the <b>TTL</b>, the same idea as in DNS.

Redis is used for more than caching. It is the usual home for sessions, rate-limit counters (Module 9), simple queues, and leaderboards (it has a built-in sorted set type that keeps scores in order).

<div class="billu-visual" data-name="cache-aside"></div>

## Patterns for using a cache

| Pattern | How it works | Good at | Watch out for |
| --- | --- | --- | --- |
| Cache-aside | The app checks the cache, and on a miss loads from the database and fills the cache | Simple, most common, cache can fail without taking you down | The first request after expiry is slow |
| Write-through | Every write goes to the cache and database together | Cache is always fresh | Slower writes, caches data nobody reads |
| Write-back | Write to the cache first, save to the database later | Very fast writes | Data can be lost if the cache dies before saving |

Cache-aside is the default answer in interviews. Mention the other two as options and say when you would pick them.

## The hard part: stale data

There are only two hard things in computer science: cache invalidation and naming things. A cache copy goes <b>stale</b> when the real data changes and the copy does not. Options:

| Strategy | How | Trade-off |
| --- | --- | --- |
| Short TTL | Let the copy expire in seconds or minutes | Simple. Users may see old data until it expires |
| Delete on write | When data changes, delete its cache key so the next read refills it | Fresh, but you must find every key that holds that data |
| Update on write | Write the new value into the cache too | Fresh, easy to get wrong if two writers race |

Ask how stale is acceptable. A leaderboard 60 seconds old is fine. A bank balance is not. The business answer decides the design, not the technology.

## When caches fail

Caches create their own failure modes. Know their names; they appear in interviews.

| Problem | What happens | Fix |
| --- | --- | --- |
| Stampede (thundering herd) | A popular key expires; 5,000 requests all miss at once and hit the database together | One request rebuilds while others wait (a lock); add random jitter to TTLs so keys do not expire together |
| Penetration | Requests for keys that never exist (an attacker asking for random ids) always miss and hit the database | Cache the "not found" answer briefly; validate ids first |
| Hot key | One key gets enormous traffic and overloads the single Redis node holding it | Keep a short copy in each app server's memory, or copy the key under several names |
| Cache down | Redis restarts and every request now hits the database | Keep the database able to survive; warm the cache; protect with rate limits |

## Eviction: what to throw away

A cache has limited memory. When full, it must drop something. The usual rule is <b>LRU</b> (least recently used): throw away whatever has gone longest without being touched. It is implemented with a hash map and a linked list, and appears as the "LRU cache" interview problem. See the step-by-step in the in-depth visual: [LRU cache](/deep-dive/lru-cache).

## The AWS names

| In plain words | AWS service | What you will hear |
| --- | --- | --- |
| A CDN | CloudFront | "It is served through CloudFront" |
| Managed Redis or Memcached | ElastiCache | "Put it in ElastiCache" |
| Static files from a bucket, via the CDN | S3 with CloudFront | "The frontend is S3 behind CloudFront" |
| A cache built into DynamoDB | DAX | Rare; know it exists |

## What you'll hear at work

| Someone says | It means |
| --- | --- |
| "It's cached at the edge." | The CDN is serving its own copy, not asking your server. |
| "Bust the cache." | Force a fresh copy: invalidate the CDN entry or change the URL. |
| "The TTL is too long." | Users see old data for too long after a change. |
| "We got a stampede after the deploy." | The cache was emptied and every request hit the database together. |
| "What's the hit ratio?" | How often the cache saves us a trip. Low means it is not helping. |
| "Is it okay if it's slightly stale?" | The key design question for any cache. |

## The interview question

<callout icon="" color="green_bg">
<b>Model answer: "The leaderboard page is slow and the database is overloaded. Where would you cache, and how do you keep it fresh?"</b>

1. <b>Clarify.</b> How fresh must it be? Say a minute is fine. How read-heavy is it? Very.
2. <b>Cache the computed result in Redis</b> under a key like `leaderboard:week` with a 60-second TTL, using cache-aside. All app servers share it.
3. <b>Even better, compute it in the background.</b> A scheduled job rebuilds it every minute so users never trigger the expensive query.
4. <b>Add the layers around it.</b> Send `Cache-Control: max-age=30` so browsers and the CDN reuse the response for a short time too.
5. <b>Handle the failure modes.</b> Jitter the TTL and use a lock so one request rebuilds on a miss (stampede). Make sure the system survives a cold cache.
6. <b>Trade-off.</b> Users may see data up to a minute old, and there is one more system to run. That is acceptable for a leaderboard.
</callout>

## Try it yourself

1. Open DevTools, then Network, on `ustadbillu.in`. Click the main document and read the response headers. Find `cache-control`, `age` and anything with `cache` in its name, such as `x-vercel-cache`.
2. Reload the page. Did a header change from MISS to HIT? Did `age` grow?
3. Open a hashed JS file and look at its `cache-control`. Why can it be cached for a year?

## Explain it back

<details>
<summary>1. What are a cache hit, a miss and a hit ratio?</summary>

A hit finds the answer in the cache. A miss does not, so the slow path runs and the result is stored. The hit ratio is the share of requests that are hits.
</details>

<details>
<summary>2. Why does a CDN make sites faster for far-away users?</summary>

It keeps copies of files at edge locations near users, so requests avoid the long round trip to the origin, and the origin gets far fewer requests.
</details>

<details>
<summary>3. Describe cache-aside in three steps.</summary>

Check the cache. On a miss, read from the database and store the result with a TTL. Return it. Later requests hit the cache.
</details>

<details>
<summary>4. What is a cache stampede and how do you reduce it?</summary>

Many requests miss at the same moment after a popular key expires and hit the database together. Use a lock so one request rebuilds, and add jitter to TTLs.
</details>

<details>
<summary>5. How can cached data be kept fresh?</summary>

Use a short TTL, delete the key when the data changes, or update the cache on write. Choose by how stale the business can tolerate.
</details>

<details>
<summary>6. What does LRU eviction do?</summary>

When the cache is full, it removes the entry that has gone unused the longest.
</details>

## Cheat card

| Word | Plain meaning |
| --- | --- |
| Cache | A faster copy of an answer |
| Hit / miss | Found in cache / not found |
| Hit ratio | Share of requests served by the cache |
| TTL | How long a copy may live |
| CDN | Servers near users holding copies of files |
| Edge | A CDN location close to users |
| Origin | Your real server behind the CDN |
| Redis | A fast, shared, in-memory key-value store |
| Cache-aside | App checks cache, fills it on a miss |
| Stale | A copy that no longer matches the real data |
| Invalidate | Remove a copy so it gets refreshed |
| Stampede | Many misses at once overload the database |
| LRU | Evict the least recently used entry |

Next: <b>Module 6</b> deals with work that should not happen while the user waits.
