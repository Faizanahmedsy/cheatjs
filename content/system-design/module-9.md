<callout icon="" color="blue_bg">
<b>In one line.</b> Protect your system from too many requests (rate limits), slow partners (timeouts), temporary failures (retries with backoff), double actions (idempotency keys) and failing dependencies (circuit breakers), so one problem cannot become a total outage.
</callout>

## The problem

Two things went wrong at Billu Class in the same week.

1. A bot tried 10,000 passwords a minute on the login page. The database was busy with login checks, and real students could not log in.
2. The email provider became slow. Each request waited 30 seconds for it. Within minutes every server connection was stuck waiting, and the whole site was down, including pages that never sent an email.

Both are the same lesson: a system must defend itself, from outside abuse and from its own dependencies.

## Rate limiting

A <b>rate limiter</b> caps how many requests someone may make in a time window. It protects against abuse and bugs, keeps usage fair, and controls cost (for example, calls to a paid AI API).

- <b>Who</b> is limited: per user id, per API key, per IP address, or per route. Login attempts are often limited per account and per IP.
- <b>What the client sees</b>: status <b>429 Too Many Requests</b>, usually with a `Retry-After` header telling it when to try again, and headers showing the limit and the remaining allowance.

### Algorithms

| Algorithm | How it works | Strength | Weakness |
| --- | --- | --- | --- |
| Fixed window | Count requests per clock minute; reset at the boundary | Very simple, tiny memory | A burst at the edge: 100 at 10:00:59 and 100 at 10:01:00 is 200 in two seconds |
| Sliding window log | Store the time of each request; count those in the last 60 s | Exact | Memory grows with traffic |
| Sliding window counter | Blend the previous and current window counts | Smooth and cheap | Approximate |
| Token bucket | A bucket refills with tokens at a steady rate; each request takes one | Allows short bursts, easy to explain | Needs two values per user |
| Leaky bucket | Requests enter a queue that drains at a fixed rate | Perfectly smooth output | Bursts wait or are dropped |

<b>Token bucket</b> is the default to recommend. Picture a bucket holding up to 10 tokens. Every second one token is added, until full. Each request removes a token. A user who rests can burst 10 requests, then is held to 1 per second. When the bucket is empty, the request gets a 429.

<div class="billu-visual" data-name="token-bucket"></div>

### Where to put it

| Place | Good for |
| --- | --- |
| API gateway or load balancer | Coarse limits per key or IP, before traffic reaches your code |
| WAF (web application firewall) | Blocking abusive patterns and bad IPs |
| App middleware | Fine rules, such as "5 login attempts per account per 15 minutes" |

With many servers, the counters must be shared, or each server would count separately. The standard approach is <b>Redis</b>: increment a counter and set its expiry in one atomic step. Atomic matters. If two servers read the count, add one and write it back separately, they can both read 9 and both write 10, letting extra requests slip through. Redis scripts or atomic commands avoid that race.

### When the limiter itself fails

If Redis is down, should requests be allowed or blocked? <b>Fail open</b> (allow) keeps the site working but unprotected. <b>Fail closed</b> (block) protects but causes an outage. Choose by risk: fail open for a general API, fail closed for something like a payment endpoint or SMS sending. Say this out loud in interviews.

## Timeouts

Every call to something else, whether another service, the database or an external API, needs a <b>timeout</b>: the longest you will wait.

Without one, a slow dependency makes your requests hang. Hanging requests hold connections, threads and memory. When enough pile up, your server has no capacity left, and it fails for all traffic. That is exactly the email provider story above.

Rules of thumb: set a timeout on every outbound call, keep it shorter than the timeout of whoever is calling you, and pick it from real measurements (a little above the normal slow case), not guesses.

## Retries with backoff

Many failures are brief: a network blip, a server restarting. Trying again often works. But careless retries make things worse.

- <b>Only retry what is safe.</b> Reading data (GET) is safe. Retrying a "charge this card" request might charge twice, unless it is idempotent (next section).
- <b>Back off.</b> Wait longer after each failure: 1 second, then 2, then 4, then 8. This is <b>exponential backoff</b>. It gives the failing service room to recover.
- <b>Add jitter.</b> Randomise each wait a little. Without jitter, 10,000 clients that failed together all retry at the same second and knock the service over again. That pile-up is a <b>retry storm</b>.
- <b>Stop eventually.</b> A maximum number of tries and a maximum total time.

```js
// Retry with exponential backoff and jitter
async function withRetry(task, maxTries = 4) {
  for (let attempt = 1; attempt <= maxTries; attempt++) {
    try {
      return await task();
    } catch (error) {
      if (attempt === maxTries) throw error;          // give up, tell the caller
      const base = 2 ** attempt * 100;                // 200, 400, 800 ms ...
      const wait = base + Math.random() * base;       // jitter: random extra up to the same amount
      await new Promise((resolve) => setTimeout(resolve, wait));
    }
  }
}
```

## Idempotency keys

A student double-clicks "Pay". Two requests leave the browser. Or the network drops after the server charged the card, so the client retries. How do you avoid charging twice?

An <b>idempotency key</b> is a unique id the client creates for one logical action (for example a random UUID when the Pay button first appears) and sends with every attempt, in a header. The server keeps a record of keys it has already handled:

1. First request with key K: do the work, store the result under K.
2. A repeat with key K: do nothing new, return the stored result.

Payment providers like Stripe work exactly this way. On the frontend side, this is the proper fix behind "disable the button after the first click". Disabling is a courtesy; the key is the guarantee.

## Circuit breaker

If a dependency is clearly broken, hammering it with requests and waiting for timeouts wastes your resources and prevents its recovery. A <b>circuit breaker</b> works like the fuse in your house.

| State | What happens |
| --- | --- |
| Closed | Normal. Calls go through. Failures are counted |
| Open | Too many failures. Calls fail immediately without trying, for a cool-down time |
| Half-open | After the cool-down, let a few test calls through. If they succeed, close the circuit. If not, open it again |

The benefit: your own requests fail fast instead of hanging, and the broken service gets quiet time to recover.

<div class="billu-visual" data-name="circuit-breaker"></div>

## Degrade gracefully

When a dependency fails, the whole feature should not fail with it.

- <b>Fallbacks</b>: if recommendations are down, show popular lessons. If the leaderboard service is down, show the last cached copy.
- <b>Bulkheads</b>: separate resources so one failing part cannot drain everything. Give email calls their own small connection pool, so even if all of them hang, the rest of the site has capacity. The name comes from ship compartments.
- <b>Load shedding</b>: when overloaded, reject low-priority work early (with a 503) to keep important requests healthy.

## The basic security layer

| Defence | What it stops |
| --- | --- |
| WAF | Common attacks like SQL injection patterns, bad bots |
| DDoS protection | Huge floods of traffic from many machines |
| Input validation | Malformed or malicious data reaching your logic |
| Parameterised queries | SQL injection |
| HTTPS everywhere | Eavesdropping and tampering |

## The AWS names

| In plain words | AWS service | What you will hear |
| --- | --- | --- |
| Throttle requests at the front door | API Gateway throttling | "Set a throttle on the stage" |
| Firewall rules for web traffic | AWS WAF | "Add a WAF rate rule" |
| Protection from floods | AWS Shield | "Shield Advanced is on" |
| Shared counters | ElastiCache (Redis) | Where limiter counts live |

## What you'll hear at work

| Someone says | It means |
| --- | --- |
| "We're getting 429s." | A rate limit is rejecting requests. Slow down or raise the limit. |
| "Add backoff with jitter." | Retry with growing, randomised waits so retries do not stampede. |
| "The circuit is open." | The breaker has stopped calls to a failing dependency for now. |
| "Pass an idempotency key." | Send a unique id so repeats are not processed twice. |
| "Set a timeout on that client." | Make the call fail after a set time instead of hanging. |
| "Fail open or closed?" | If the protection breaks, do we allow or block traffic? |

## The interview question

<callout icon="" color="green_bg">
<b>Model answer: "Design a rate limiter."</b>

1. <b>Requirements.</b> What are we limiting (user, IP, API key)? Do limits differ per plan or per route? Is it one data centre or global? What happens when the limit is hit (429 with `Retry-After`)? How strict must counts be?
2. <b>Where it sits.</b> In front of the application, at the API gateway or as middleware, so rejected traffic costs almost nothing.
3. <b>Algorithm.</b> Token bucket. It allows small bursts, uses two numbers per key (tokens and last refill time), and is easy to explain and tune. I would mention sliding window counter as an alternative.
4. <b>Storage.</b> Redis, since it is fast and shared. The key is like `rate:user42:/login`. Refill and consume run in one atomic Lua script so concurrent requests cannot both pass.
5. <b>Distribution.</b> All app servers talk to the same Redis cluster, sharded by key (consistent hashing) for scale. Cross-region needs a decision: a local limit per region is usually enough.
6. <b>Responses.</b> 429 plus `Retry-After`, `X-RateLimit-Limit` and `X-RateLimit-Remaining`.
7. <b>Failure.</b> If Redis is down: fail open for ordinary APIs, fail closed for sensitive ones like login or SMS.
8. <b>Extras.</b> Different limits per plan, a stricter limit on failed logins, an allow-list for internal services, and metrics on how many requests are rejected.
</callout>

## Explain it back

<details>
<summary>1. Why is a fixed window rate limiter imperfect?</summary>

Counts reset at the boundary, so a user can send a full allowance just before and just after it, doubling the rate for a moment.
</details>

<details>
<summary>2. How does a token bucket work?</summary>

Tokens refill at a steady rate up to a maximum. Each request takes one. An empty bucket means 429. Resting users can burst up to the bucket size.
</details>

<details>
<summary>3. Why must every outbound call have a timeout?</summary>

A slow dependency would otherwise make requests hang, using up connections and threads until your own service fails.
</details>

<details>
<summary>4. Why add jitter to retry delays?</summary>

Without it, clients that failed together retry together, overloading the service again. Random delays spread the retries out.
</details>

<details>
<summary>5. How does an idempotency key stop a double charge?</summary>

The client sends the same unique key on each attempt. The server stores the result under that key and returns it for repeats instead of charging again.
</details>

<details>
<summary>6. Describe the three circuit breaker states.</summary>

Closed: calls pass and failures are counted. Open: calls fail instantly for a cool-down. Half-open: a few test calls decide whether to close or reopen.
</details>

## Cheat card

| Word | Plain meaning |
| --- | --- |
| Rate limit | A cap on requests per time |
| 429 | Too many requests |
| Token bucket | Refilling tokens; each request spends one |
| Fail open / closed | Allow / block when protection is down |
| Timeout | Maximum wait for a call |
| Backoff | Waiting longer after each retry |
| Jitter | Random extra delay |
| Retry storm | Many clients retrying together |
| Idempotency key | A unique id making repeats harmless |
| Circuit breaker | Stops calls to a failing service for a while |
| Bulkhead | Separate resources so failures stay contained |
| Fallback | A cheaper answer when the real one fails |
| WAF | A firewall for web requests |

Next: <b>Module 10</b> covers how code reaches production safely, the module for your CodeDeploy questions.
