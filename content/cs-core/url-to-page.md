<callout icon="" color="blue_bg">
<b>In one line.</b> "What happens when you type a URL and press Enter?" is the most famous network question, because one answer shows DNS, TCP, TLS, HTTP, servers and the browser.
</callout>

## The short answer (30 seconds)

"The browser finds the IP with DNS, opens a TCP connection, agrees on keys with TLS, and sends an HTTP request. A load balancer passes it to a server, which may read a cache or a database and returns HTML. The browser builds the page and loads CSS, JavaScript and images."

Say this first. Then ask: "Which part should I go deeper into?"

## The long answer

### 1. The browser reads the URL

`https://ustadbillu.in/class?x=1#top` has a scheme, a host, a path, a query and a fragment. The <b>fragment is never sent</b> to the server.

If the site is on the <b>HSTS</b> list, the browser uses HTTPS even if you typed http. It also checks its cache and any service worker first.

### 2. DNS: name to number

It looks in order: browser cache, OS cache and hosts file, then the <b>resolver</b>. If the resolver does not know:

1. A <b>root</b> server says who handles `.in`.
2. The <b>TLD</b> server for `.in` says who handles `ustadbillu.in`.
3. The <b>authoritative</b> server gives the IP.

Your question to the resolver is <b>recursive</b>: do all the work for me. The questions from the resolver are <b>iterative</b>: each server only points to the next.

| Record | Holds |
| --- | --- |
| A / AAAA | IPv4 / IPv6 address |
| CNAME | Another name |
| MX | Mail server |
| NS | Who is authoritative |
| TXT | Free text, for proofs and mail rules |

The <b>TTL</b> says how long to cache. Before you move a site, make the TTL small a day earlier.

### 3. TCP

Three messages, one round trip. HTTP/3 uses QUIC and joins this step with the next one.

### 4. TLS

1. The browser sends the versions and ciphers it knows, and its key share.
2. The server answers with its key share and its <b>certificate</b>.
3. The browser checks the certificate: right name, not expired, signed by a known authority.
4. Both sides calculate the same <b>session key</b> with Diffie-Hellman.

TLS 1.3 needs one round trip. After this, all data uses fast <b>symmetric</b> encryption.

Why both kinds? <b>Asymmetric</b> encryption (public and private key) solves "how do strangers agree on a secret" but is slow. <b>Symmetric</b> is fast but both need the same key. So use the first to agree on the key for the second.

### 5. The HTTP request

```http
GET /class HTTP/1.1
Host: ustadbillu.in
Accept: text/html
Cookie: session=abc
```

On the way it may meet a <b>CDN</b> (answers from a nearby cache), a <b>load balancer</b>, a <b>reverse proxy</b>, the app, a cache such as Redis, and the database.

### 6. The answer

| Code | Meaning |
| --- | --- |
| 200, 201, 204 | OK, created, no content |
| 301, 302, 304 | Moved for ever, moved for now, not changed |
| 400, 401, 403, 404, 409, 429 | Bad request, not logged in, not allowed, not found, conflict, too many |
| 500, 502, 503, 504 | Server error, bad gateway, not available, gateway timeout |

502 or 504? With <b>502</b> the proxy got a bad answer from the app, or none because it crashed. With <b>504</b> the app was too slow.

### 7. The browser draws

HTML → DOM. CSS → CSSOM. Together they make the render tree. Then <b>layout</b> (where is everything), <b>paint</b> and <b>composite</b>. A script without `defer` or `async` stops the HTML parser.

## HTTP versions

| | HTTP/1.1 | HTTP/2 | HTTP/3 |
| --- | --- | --- | --- |
| Runs on | TCP | TCP | QUIC over UDP |
| Requests at once | One per connection | Many streams | Many streams |
| Lost packet | Stops that connection | Stops <b>all</b> streams | Stops one stream |
| Headers | Text | Compressed | Compressed |

## Methods: safe and idempotent

- <b>Safe</b>: only reads. GET, HEAD.
- <b>Idempotent</b>: doing it twice has the same effect as once. GET, PUT, DELETE.
- POST is neither. That is why payment APIs use an <b>idempotency key</b>.

## Cookies, sessions, tokens

HTTP has no memory (it is <b>stateless</b>). A cookie carries an ID with each request.

- <b>Session</b>: the ID points to data on the server. Easy to cancel.
- <b>JWT</b>: signed data inside the token. The server stores nothing, but it is hard to cancel before it expires.

For cookies: `HttpOnly` (JavaScript cannot read it), `Secure` (only HTTPS), `SameSite` (helps against CSRF).

## The page is slow: use the same list

This turns theory into a senior answer. Check each step in the browser's network tab:

| Slow part | Think about |
| --- | --- |
| DNS | Too many domains, short TTL |
| Connect, TLS | Far server, no reuse. Use a CDN |
| Waiting (TTFB) | Slow app or query. Add an index or a cache |
| Download | Big files. Compress, resize images |
| Drawing | Too much JavaScript, layout shifts |

More on servers and scaling is in [System Design](/system-design).

## Interview questions

<details>
<summary>How does HTTPS stop someone in the middle?</summary>

The certificate proves who the server is, signed by an authority the browser trusts. The keys are agreed with Diffie-Hellman, so someone who only listens cannot calculate them, and changes to the data are detected.
</details>

<details>
<summary>What is forward secrecy?</summary>

Each session uses new temporary keys. If the server's private key is stolen later, old recorded traffic still cannot be read.
</details>

<details>
<summary>What is the difference between 401 and 403?</summary>

401: I do not know who you are, please log in. 403: I know who you are, and you may not do this.
</details>

<details>
<summary>Why is HTTP/3 built on UDP?</summary>

TCP lives in the kernel and in network devices, so it is very hard to change, and it keeps one order for all bytes. QUIC over UDP can give each stream its own order and can be updated with the browser.
</details>

## Cheat card

| Step | Word to say |
| --- | --- |
| Name | DNS: root, TLD, authoritative |
| Connect | TCP handshake |
| Secret | TLS: certificate, key exchange |
| Ask | HTTP request |
| Work | CDN, load balancer, app, cache, database |
| Draw | DOM, CSSOM, layout, paint |
