<callout icon="" color="blue_bg">
<b>In one line.</b> A browser turns a name into an IP address (DNS), opens a reliable connection (TCP), makes it private (TLS), then asks for the page in a fixed format (HTTP). Each step can fail in its own way, and the error code tells you which one.
</callout>

## The problem

You type `ustadbillu.in` and press Enter. About 300 milliseconds later, a page appears. Nothing on your screen explains what happened in between.

At work, people say things like "DNS hasn't propagated yet", "the cert expired", "it's a 502" and "that's a 504 from the load balancer". Each of those is one specific step of this trip breaking. In an interview, "what happens when you type a URL and press Enter?" is the most common opening question for exactly this reason.

This lesson walks the trip, one step at a time.

## Step 1: turn the name into a number (DNS)

Computers find each other by IP address, like `13.234.10.7`. People remember names, like `ustadbillu.in`. The <b>Domain Name System (DNS)</b> is the phone book that converts one into the other.

Your browser does not know the answer, so it asks a helper called a <b>DNS resolver</b>. This is usually run by your internet provider, or by a public one like `8.8.8.8` (Google) or `1.1.1.1` (Cloudflare). The resolver walks down a chain, from the most general phone book to the most specific:

1. <b>Root servers</b> know who runs each ending. Ask about `ustadbillu.in` and they say "for `.in`, ask these servers".
2. <b>TLD servers</b> (top-level domain, the ending like `.in` or `.com`) know who looks after each name. They say "for `ustadbillu.in`, ask this nameserver".
3. The site's own <b>authoritative nameserver</b> holds the real answer: "`ustadbillu.in` is at `13.234.10.7`".

The resolver hands that number back to your browser and remembers it for later. That memory is called a <b>cache</b>.

### Caching and TTL

Walking the whole chain for every request would be slow. So every answer comes with a <b>TTL</b> (time to live): "you may remember this for 300 seconds". Your browser, your computer, your router and the resolver all keep their own copy until the TTL runs out.

This is the whole secret of "DNS propagation". When you change where a name points, nobody is told. Each cache simply keeps serving the old answer until its own TTL expires. So the change "spreads" over minutes or hours, and different people see different answers meanwhile.

<callout icon="" color="yellow_bg">
<b>Practical rule.</b> Before a planned move to a new server, lower the TTL a day earlier (say, to 60 seconds). After the move, caches refresh quickly, and you can raise it again.
</callout>

### The records you will meet

A nameserver stores small entries called <b>records</b>. You have probably added some in a domain dashboard.

| Record | What it says | Example |
| --- | --- | --- |
| A | Name to an IPv4 address | `ustadbillu.in` is `13.234.10.7` |
| AAAA | Name to an IPv6 address | The same, in the longer address format |
| CNAME | This name is an alias of another name | `www` is an alias of `ustadbillu.in` |
| MX | Where this domain's email goes | Mail servers for `@ustadbillu.in` |
| TXT | Free text, used to prove ownership | The Search Console verification you added |

<div class="billu-visual" data-name="url-journey"></div>

## Step 2: open a reliable connection (TCP)

Now your browser knows the IP address. The internet cuts every message into small chunks called <b>packets</b>. Packets can arrive late, out of order, or not at all, because each one finds its own route through many routers.

<b>TCP</b> (Transmission Control Protocol) fixes that. It numbers the packets, makes sure all of them arrive, asks for missing ones again, and puts them back in order. The price is a short setup, the <b>three-way handshake</b>:

1. Browser to server: "Can we talk?" (SYN)
2. Server to browser: "Yes, I'm ready. Are you?" (SYN-ACK)
3. Browser to server: "Ready." (ACK)

That is one full round trip before any real data moves. If the server is far away, this alone costs real time. Remember this; it is why CDNs exist (Module 5).

The browser also picks a <b>port</b> on the server (from Module 0): 443 for HTTPS, 80 for HTTP.

### TCP or UDP

<b>UDP</b> is the other option. It skips the handshake, the numbering and the retries. It just throws packets and hopes. That sounds worse, but it is faster, and it is the right choice when old data is useless anyway.

| | TCP | UDP |
| --- | --- | --- |
| Delivery | All packets, in order, retried if lost | Best effort, no promise |
| Speed | Slower start, handshake first | Faster, no setup |
| Used for | Web pages, APIs, databases, email | Video calls, games, DNS lookups |

## Step 3: make it private (TLS and HTTPS)

Plain HTTP sends text anyone on the path can read. On café Wi-Fi, someone could read your password or change the page on its way to you. <b>HTTPS</b> is HTTP wrapped inside <b>TLS</b> (Transport Layer Security), which fixes both problems. The browser and server do a short <b>TLS handshake</b> first:

1. The server sends its <b>certificate</b>: a signed document saying "I am `ustadbillu.in`, and here is my public key".
2. Your browser checks the signature. Certificates are signed by <b>certificate authorities</b> (CAs), a small set of organisations your browser already trusts. If the signature is bad, expired, or for a different name, you see the scary red warning page.
3. The two sides use the certificate to agree on a secret key that only they know.
4. From now on, everything is encrypted with that key.

So TLS gives two things: <b>identity</b> (you really reached the real site) and <b>privacy</b> (nobody on the way can read or change the data).

<callout icon="" color="yellow_bg">
<b>Why "the cert expired" breaks everything.</b> Certificates have an end date, often 90 days to a year. When it passes, browsers refuse to continue, and the whole site looks down even though the server is perfectly fine. Automatic renewal (for example with AWS Certificate Manager) exists to stop this.
</callout>

## Step 4: ask for the page (HTTP)

Over that private connection, your browser finally sends an <b>HTTP request</b>. It is plain text in a fixed shape:

```text
GET /class/system-design HTTP/1.1
Host: ustadbillu.in
Accept: text/html
Cookie: session=abc123
```

The first line is the <b>method</b> and the <b>path</b>. The next lines are <b>headers</b>: small labelled notes about the request. A request can also carry a <b>body</b>, such as the JSON you send when saving a form.

The server answers with a <b>status code</b>, headers and usually a body:

```text
HTTP/1.1 200 OK
Content-Type: text/html
Cache-Control: max-age=300

<html>...the page...</html>
```

### Methods

| Method | Meaning | Safe? | Idempotent? |
| --- | --- | --- | --- |
| GET | Read something | Yes | Yes |
| POST | Create something, or run an action | No | No |
| PUT | Replace something completely | No | Yes |
| PATCH | Change part of something | No | Usually not |
| DELETE | Remove something | No | Yes |

Two words in that table matter a lot later:

- <b>Safe</b> means it only reads and changes nothing on the server. Crawlers and prefetchers may call a GET at any time, so a GET must never delete anything.
- <b>Idempotent</b> means doing it twice gives the same result as doing it once. Deleting the same item twice leaves it deleted. Posting a payment twice charges twice. Idempotency decides what is safe to retry automatically, which is the heart of Modules 6 and 9.

### Status codes: they tell you where it broke

The first digit tells you who is at fault.

| Code | Name | What it tells you |
| --- | --- | --- |
| 200 | OK | It worked |
| 201 | Created | A POST made something new |
| 204 | No Content | Worked, nothing to send back (common after DELETE) |
| 301 | Moved Permanently | Go to the new address; browsers remember |
| 304 | Not Modified | Your cached copy is still good, so no body is sent |
| 400 | Bad Request | The request itself is malformed or invalid |
| 401 | Unauthorized | We do not know who you are (not logged in) |
| 403 | Forbidden | We know who you are, and you may not do this |
| 404 | Not Found | No such page or item |
| 409 | Conflict | Clashes with current state, such as a duplicate |
| 429 | Too Many Requests | You are being rate limited (Module 9) |
| 500 | Internal Server Error | The app crashed or has a bug |
| 502 | Bad Gateway | A middle server got a broken answer from the app behind it |
| 503 | Service Unavailable | Overloaded, restarting, or no healthy server available |
| 504 | Gateway Timeout | A middle server waited too long for the app behind it |

Read them in groups. <b>4xx</b> means the request was at fault. <b>5xx</b> means the server side was at fault. Among the 5xx ones, 502 and 504 almost always mean "the thing in the middle (Nginx, a load balancer) is fine, but the app behind it is dead or too slow".

## Keeping the connection busy

Opening a connection costs a TCP handshake plus a TLS handshake. Doing that for every image and script would be painfully slow, so connections are reused.

- <b>Keep-alive</b> keeps one connection open for several requests, one after another.
- <b>HTTP/2</b> allows many requests at the same time on a single connection, so one slow file no longer blocks the rest. It is why bundling everything into one huge file matters less than it used to.
- <b>HTTP/3</b> runs on a UDP-based transport called QUIC. It sets up faster and survives a phone switching from Wi-Fi to mobile data without starting over.

You do not choose these in code. The server and browser agree on the best one, and you only need to recognise the names.

## Where the 300 milliseconds go

Each step costs time. Some figures are only rough orders of magnitude, but the shape is real.

| Step | Typical cost | Why |
| --- | --- | --- |
| DNS lookup | 0 ms if cached, 20 to 100 ms if not | Possibly several servers to ask |
| TCP handshake | 1 round trip | Waiting for one reply from the server |
| TLS handshake | 1 to 2 round trips | Agreeing on the secret key |
| Server work | A few ms to seconds | Your code and database |
| Download | Depends on size | The bytes must physically move |

A <b>round trip</b> is a message there and the answer back. Light in fibre moves about 200,000 km per second, so a round trip between India and the US is at least 150 milliseconds, no matter how fast the server is. You cannot beat physics. You can only move the server closer, which is the idea behind a CDN.

## CORS, from the server's side

If you have ever called an API from a web page, you have probably met the CORS error. Here is the server's view. A browser stops a web page from reading responses from a different origin (a different domain, port or protocol) unless that server says "yes, this origin may read me". The server says it with a response header such as `Access-Control-Allow-Origin`.

Two things are worth remembering:

1. CORS is enforced by the <b>browser</b>, to protect users. Your server and tools like `curl` ignore it completely.
2. The request often <b>reaches the server anyway</b>. For some requests, the browser first sends a small "preflight" `OPTIONS` request asking "will you allow this?". The fix for a CORS error is always on the server, never in the frontend.

## The AWS names

| In plain words | AWS service | What you will hear |
| --- | --- | --- |
| DNS phone book for your domain | Route 53 | "Add an A record in Route 53" |
| Certificates for HTTPS | AWS Certificate Manager (ACM) | "The ACM cert is attached to the load balancer" |
| Copies of your files near users | CloudFront | "It is served through CloudFront" (Module 5) |
| The middle server that forwards traffic | Application Load Balancer (ALB) | "The ALB returned a 502" (Module 4) |

## What you'll hear at work

| Someone says | It means |
| --- | --- |
| "DNS hasn't propagated yet." | Old cached answers are still alive until their TTL runs out. Wait, or check with a different resolver. |
| "The cert expired." | The TLS certificate passed its end date, so browsers refuse the site. |
| "It's a 502." | The server in the middle could not get a valid answer from the app. Check whether the app is running. |
| "It's a 504." | The app is alive but too slow. Look for a slow query or an external call. |
| "We got a 429." | A rate limit kicked in. Slow down or ask for a higher limit. |
| "Is it a CORS issue?" | The browser blocked the response because the server did not allow your origin. |
| "Put it behind the domain with a CNAME." | Point a name at another name instead of a fixed IP. |

## The interview question

<callout icon="" color="green_bg">
<b>Model answer: "What happens when you type a URL and press Enter?"</b>

1. <b>Check the caches.</b> The browser looks in its own cache, then the operating system's, for the IP address and even the page.
2. <b>DNS.</b> On a miss, the resolver walks root, then the TLD, then the site's nameserver, and caches the answer with its TTL.
3. <b>TCP.</b> The browser opens a connection to that IP on port 443 with a three-way handshake.
4. <b>TLS.</b> The server shows its certificate; the browser verifies it, and both sides agree on a key. From here, traffic is encrypted.
5. <b>HTTP request.</b> The browser sends `GET /` with headers such as cookies. On the way it may hit a CDN or load balancer before the real server.
6. <b>Server work and response.</b> The server runs its code, maybe asks a database, and returns a status code, headers and a body.
7. <b>Render.</b> The browser parses the HTML, finds more files (CSS, JS, images), fetches them over the same connection, and paints the page.
</callout>

What the interviewer listens for: caching at each layer, the reason for each step (identity, reliability, privacy), and that you can say where it could fail. Adding "a 502 here would mean the proxy could not reach the app" shows you can debug, not only recite.

## Try it yourself

Five minutes in a terminal and a browser. No code to write.

1. Run `dig ustadbillu.in` and find the A record and its TTL. Run it again and watch the TTL count down. That is the cache.
2. Run `curl -v https://ustadbillu.in 2>&1 | head -40`. You will see the TLS handshake lines, the request headers sent, and the status line.
3. Open DevTools, then the Network tab, click one request and open <b>Timing</b>. Find DNS, Initial connection, SSL, Waiting (server) and Content Download.

## Explain it back

Answer each one out loud first. Open the answer only to check.

<details>
<summary>1. Why does a DNS change "take time to spread"?</summary>

Nothing is pushed out. Every resolver and device keeps the old answer until its TTL expires, so different people see the old and new addresses for a while.
</details>

<details>
<summary>2. Why does the web use TCP and not UDP?</summary>

A web page needs every byte, in order. TCP numbers packets, retries lost ones and reorders them. UDP is for cases like video calls where a late packet is useless anyway.
</details>

<details>
<summary>3. What two things does TLS give you?</summary>

Identity (the certificate proves you reached the real site) and privacy (everything after the handshake is encrypted so nobody on the path can read or change it).
</details>

<details>
<summary>4. What is the difference between 401 and 403?</summary>

401 means the server does not know who you are, so log in. 403 means it knows who you are and you are not allowed.
</details>

<details>
<summary>5. A user sees a 504. Where do you look first?</summary>

The proxy or load balancer reached the app, but the app took too long. Look at slow queries, slow outbound calls and overloaded servers.
</details>

<details>
<summary>6. Why is a GET that deletes something a bug?</summary>

GET is meant to be safe. Browsers, crawlers and prefetchers call GETs freely, so a delete behind a GET can run without anyone choosing it.
</details>

## Cheat card

| Word | Plain meaning |
| --- | --- |
| DNS | Phone book from names to IP addresses |
| Resolver | The helper that does the DNS lookup walk for you |
| TTL | How long an answer may be remembered |
| A / CNAME / TXT | Address / alias / free-text proof records |
| Packet | One small chunk of a message |
| TCP | Reliable, ordered delivery with a handshake |
| UDP | Fast, no promises, no handshake |
| TLS | Encryption plus proof of identity |
| Certificate | A signed document proving a site's identity |
| Idempotent | Doing it twice equals doing it once |
| 4xx / 5xx | Request at fault / server at fault |
| 502 / 504 | The app behind the proxy is broken / too slow |
| CORS | Browser rule that a server relaxes with headers |

Next: <b>Module 2</b> goes inside the server and shows what the backend does with the request once it arrives.
