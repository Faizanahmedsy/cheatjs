BE.chapter({
  n: 5, title: "Sockets, DNS records and HTTP", lines: ["Sockets,", "DNS, HTTP"],
  topics: [["ports and sockets", "DNS records", "methods"], ["cookies", "browser cache", "proxies, CDN"]],
  example: "Running example: one browser and Billu's shop",
  blurb: "Ports and sockets, DNS records, HTTP methods, cookies, cache headers, and forward and reverse proxies.", lesson: "tcp-and-udp",
  covers: "ports, sockets and the four-tuple, listening and connected sockets, epoll, DNS record types A, AAAA, CNAME, MX, TXT, NS and TTL, HTTP request and response, safe and idempotent methods, cookies with HttpOnly, Secure and SameSite, Cache-Control, ETag and 304, forward proxy, reverse proxy and CDN",
  intro: "This is the part of networking that you use every day as a web developer. Interviewers like small, exact questions here: what is a socket, which method is idempotent, what does 304 mean.",
  points: ["How one port serves thousands of people", "Six DNS records to know", "Safe and idempotent methods", "Cookie flags that stop attacks", "How the browser avoids a download"],
  scenes: [
    {
      name: "Sockets", h2: "One port, thousands of visitors",
      simple: "A company has one phone number, but many people can call at the same time. Each call is a separate conversation, because every caller has a different number.",
      tech: "A **port** is a number from 0 to 65535 that names an app on a machine: 443 for HTTPS, 5432 for PostgreSQL. A **socket** is one end of a connection. A TCP connection is known by **four values**: client IP, client port, server IP, server port. So one server port can hold thousands of connections, because the client side is always different. One **listening** socket accepts, and each client gets its own **connected** socket. A server like nginx or Node watches them all with `epoll` and needs no thread per connection.",
      say: "A TCP connection is identified by source IP, source port, destination IP and destination port. That is why one server port can handle thousands of clients.",
      draw: k => `
        ${[['203.0.113.7', '51000'], ['203.0.113.7', '51001'], ['198.51.100.4', '51000']].map(([ip, p], i) => k.box('c' + i, -460, -270 + i * 130, 300, 105, k.in(-310, -225 + i * 130, ip, 's28 m') + k.in(-310, -186 + i * 130, 'port ' + p, 's28 m'), [k.C.lblue, k.C.lblue, k.C.lgreen][i]) + k.line('l' + i, -156, -217 + i * 130, 116, -90 + (i - 1) * 50, [k.C.blue, k.C.blue, k.C.green][i], 6)).join('')}
        ${k.box('s', 120, -200, 340, 220, k.in(290, -150, 'server', 's36') + k.in(290, -105, '192.0.2.10', 's28 m') + k.in(290, -68, 'port 443', 's30 m'), k.C.focus)}${k.seq('n', 290, -10, ['1 connection', '2 connections', '3 connections'], 's32 ns')}
        ${k.t('q', -310, 160, 'same IP, other port', 's28 cd')}${k.t('q2', 100, 90, 'same port, other IP: fine', 's28 st cd')}
        ${k.t('t', 0, 225, 'the four values together are unique', 's36')}${k.t('e', 0, 300, 'the port is not used up by one visitor', 's34 cg')}`,
      anim: a => { a.pop('s', 0.4); a.pop('c0', 1.2); a.draw('l0', 1.6, 0.5); a.seq('n', 0, 2); a.pop('c1', 3); a.draw('l1', 3.4, 0.5); a.seq('n', 1, 3.8); a.fin('q', 4); a.pop('c2', 5); a.draw('l2', 5.4, 0.5); a.seq('n', 2, 5.8); a.fin('q2', 6); a.fin('t', 7.2); a.fin('e', 8.2); }
    },
    {
      name: "DNS records", h2: "Six DNS records you should know",
      simple: "A phone book page for one family: the number of the house, a second number, \"see also uncle\", where to send letters, a small note, and who keeps this page.",
      tech: "**A**: name to IPv4. **AAAA**: name to IPv6. **CNAME**: this name is another name. It is not allowed at the bare domain (`shop.in`), so providers offer **ALIAS** records. **MX**: the mail server. **TXT**: free text, used to prove that you own a domain and for email rules (**SPF**, **DKIM**). **NS**: which name servers are responsible. Each record has a **TTL** in seconds: how long others may remember it. Before you move a site, lower the TTL one day earlier, so that the change arrives quickly.",
      say: "A and AAAA map to IPs, CNAME points to another name, MX is for mail, TXT for verification and SPF, NS for the name servers. The TTL decides how long an answer is cached.",
      draw: k => [['A', 'name to IPv4', '192.0.2.10', 'lgreen'], ['AAAA', 'name to IPv6', '2001:db8::10', 'lgreen'], ['CNAME', 'another name', 'shop.host.com', 'lblue'], ['MX', 'mail server', 'mail.shop.in', 'lamber'], ['TXT', 'a note', 'v=spf1 ...', 'lpurple'], ['NS', 'who keeps it', 'ns1.dns.com', 'lterra']].map(([n, d, v, c], i) => k.box('r' + i, -460 + (i % 2) * 470, -310 + (i >> 1) * 140, 450, 122, k.in(-385 + (i % 2) * 470, -238 + (i >> 1) * 140, n, n.length > 4 ? 's34' : 's40') + k.in(-160 + (i % 2) * 470, -262 + (i >> 1) * 140, d, 's28') + k.in(-160 + (i % 2) * 470, -220 + (i >> 1) * 140, v, 's26 m cd'), k.C[c])).join('') + k.t('t', 0, 165, 'TTL 300: remember it for 5 minutes', 's34') + k.pill('p', 0, 235, 'moving a site? lower the TTL a day before', k.C.focus, 30) + k.t('e', 0, 320, '', 's30'),
      anim: a => { for (let i = 0; i < 6; i++) a.pop('r' + i, 0.5 + i * 1); a.fin('t', 7); a.pop('p', 8); }
    },
    {
      name: "Methods", h2: "HTTP methods: safe and idempotent",
      simple: "\"What is on the menu?\" can be asked ten times. \"Turn off the light\" said twice is the same as once. \"Bring me a tea\" said twice brings two teas.",
      tech: "A **request** has a method, a path, headers and maybe a body. A **safe** method does not change anything: **GET**, **HEAD**, **OPTIONS**. An **idempotent** method has the same effect when it is repeated: the safe ones, plus **PUT** (replace) and **DELETE**. **POST** is neither: two requests can create two orders. **PATCH** changes a part and is not idempotent in general. This matters for **retries**: a browser or proxy may repeat an idempotent request after an error, but for a POST you need an **idempotency key**.",
      say: "GET is safe. PUT and DELETE are idempotent, POST is not. So retries of GET, PUT and DELETE are fine, and for POST I use an idempotency key.",
      draw: k => `
        ${['', 'changes nothing', 'twice = once'].map((s, i) => s ? k.t('h' + i, i === 1 ? 40 : 320, -285, s, 's30') : '').join('')}
        ${[['GET', 'read', 1, 1], ['PUT', 'replace', 0, 1], ['DELETE', 'remove', 0, 1], ['PATCH', 'change a part', 0, 0], ['POST', 'create', 0, 0]].map(([m, d, s, i2], i) => k.box('m' + i, -460, -260 + i * 88, 350, 74, k.in(-370, -212 + i * 88, m, 's32 m') + k.in(-205, -213 + i * 88, d, 's25 cd'), [k.C.lgreen, k.C.lblue, k.C.lblue, k.C.lamber, k.C.lterra][i], 12) + (s ? k.ok('a' + i, 40, -223 + i * 88, 27) : k.no('a' + i, 40, -223 + i * 88, 27)) + (i2 ? k.ok('b' + i, 320, -223 + i * 88, 27) : k.no('b' + i, 320, -223 + i * 88, 27))).join('')}
        ${k.t('t', 0, 235, 'POST twice: two orders', 's34 ct')}${k.t('e', 0, 305, 'so give the order a key, and the second one is ignored', 's32 cg')}`,
      anim: a => { a.fin('h1 h2', 0.4); for (let i = 0; i < 5; i++) { a.pop('m' + i, 0.9 + i * 1.2); a.pop('a' + i, 1.3 + i * 1.2); a.pop('b' + i, 1.6 + i * 1.2); } a.shake('m4', 7.2); a.fin('t', 7.4); a.fin('e', 8.5); }
    },
    {
      name: "Cookies", h2: "Cookies: the wrist band",
      simple: "At a festival you show your ticket once and get a wrist band. After that you only show the band. If somebody steals the band, he is you. So the band must be hard to steal.",
      tech: "HTTP has no memory: each request stands alone. The server sends `Set-Cookie`, and the browser adds the cookie to every later request to this site. Four settings matter. **HttpOnly**: JavaScript cannot read it, so **XSS** cannot steal it. **Secure**: only over HTTPS. **SameSite**: `Lax` or `Strict` stops other sites from sending it, which blocks most **CSRF**. **Max-Age**: how long it lives. A cookie holds about **4 KB**. `localStorage` holds more, but every script on the page can read it, so it is a bad place for a login token.",
      say: "I store the session in a cookie with HttpOnly, Secure and SameSite. HttpOnly protects from XSS theft, SameSite from CSRF. I do not keep tokens in localStorage.",
      draw: k => `
        ${k.sym('b', 'laptop', -370, -210, 180, 114, 'browser', 's28')}${k.sym('s', 'server', 370, -215, 96, 134, 'shop', 's28')}
        ${k.arrow('a1', -250, -260, 290, -260, k.C.ink, 6)}${k.t('t1', 20, -280, '1. login', 's28')}${k.arrow('a2', 290, -205, -250, -205, k.C.green, 6)}${k.t('t2', 20, -220, '2. Set-Cookie: sid=abc', 's26 m cg')}${k.arrow('a3', -250, -150, 290, -150, k.C.ink, 6)}${k.t('t3', 20, -165, '3. every request: sid=abc', 's26 m')}
        ${[['HttpOnly', 'scripts cannot read it', 'XSS'], ['Secure', 'only with HTTPS', 'spying'], ['SameSite', 'not from other sites', 'CSRF']].map(([n, d, x], i) => k.box('f' + i, -450 + i * 305, -40, 285, 190, k.in(-307 + i * 305, 8, n, 's32 m') + k.in(-307 + i * 305, 55, d, 's25 cd') + k.in(-307 + i * 305, 118, 'stops ' + x, 's30 cg'), [k.C.lblue, k.C.lgreen, k.C.lamber][i])).join('')}
        ${k.t('e', 0, 245, 'localStorage: every script can read it', 's34 ct')}${k.t('e2', 0, 305, 'so a login does not belong there', 's30')}`,
      anim: a => { a.pop('b s', 0.4, 0.1); a.arr('a1', 1, 0.5); a.fin('t1', 1.1); a.arr('a2', 2.1, 0.5); a.fin('t2', 2.2); a.arr('a3', 3.2, 0.5); a.fin('t3', 3.3); a.pop('f0', 4.6); a.pop('f1', 5.7); a.pop('f2', 6.8); a.fin('e', 8.2); a.fin('e2', 9); }
    },
    {
      name: "Browser cache", h2: "The browser cache: do not ask twice",
      simple: "You keep yesterday's newspaper. If it is still good, you read it at home. If you are not sure, you call the shop: \"is number 57 still the newest?\" and he says \"yes\", which is quicker than a new paper.",
      tech: "`Cache-Control: max-age=60` means: use your copy for 60 seconds **without asking**. After that the browser asks with the **ETag** it got before: `If-None-Match: \"57\"`. If nothing changed, the server answers **304 Not Modified** without a body. `no-store` means never save it. `no-cache` means save it, but ask each time. Files with a **hash** in the name, like `app.3f9a.js`, get one year and `immutable`, because a new version has a new name. The HTML itself is asked for each time.",
      say: "max-age lets the browser reuse a copy without a request. Then an ETag check gives a 304 if nothing changed. Hashed assets are cached for a year, HTML is revalidated.",
      draw: k => `
        ${k.sym('b', 'laptop', -370, -200, 180, 114, '')}${k.sym('s', 'server', 370, -205, 96, 134, '')}
        ${k.box('c', -455, -100, 180, 80, k.in(-365, -50, 'copy: 57', 's30'), k.C.lgreen, 12)}
        ${k.seq('m', 20, -290, ['first time: full download', 'inside 60 seconds: no request at all', 'later: "is 57 still new?"', 'answer 304: yes, use your copy'], 's34')}
        ${k.dot('d', 370, -205, k.C.amber, 28)}${k.dot('q', -270, -205, k.C.ink, 12)}${k.dot('r', 300, -205, k.C.green, 12)}
        ${k.ok('o', -280, -110, 28)}
        ${[['app.3f9a.js', 'one year', 'lgreen'], ['index.html', 'ask each time', 'lamber'], ['my orders', 'no-store', 'lterra']].map(([n, d, c], i) => k.box('f' + i, -450 + i * 305, 40, 285, 120, k.in(-307 + i * 305, 92, n, 's30 m') + k.in(-307 + i * 305, 138, d, 's28 cd'), k.C[c])).join('')}
        ${k.t('e', 0, 255, 'no-cache does not mean "do not save", it means "ask first"', 's32 ct')}`,
      anim: a => { a.pop('b s', 0.4, 0.1); a.seq('m', 0, 0.9); a.fly('d', [[370, -205], [-370, -205]], 1.3, 0.9); a.pop('c', 2.3); a.seq('m', 1, 3.4); a.pop('o', 3.8); a.bump('c', 3.9, 1.12); a.seq('m', 2, 5.2); a.fly('q', [[-270, -205], [310, -205]], 5.4, 0.7); a.seq('m', 3, 6.4); a.fly('r', [[310, -205], [-270, -205]], 6.6, 0.5); a.bump('c', 7.2, 1.12); a.pop('f0', 8); a.pop('f1', 8.6); a.pop('f2', 9.2); a.fin('e', 10.2); }
    },
    {
      name: "Proxies", h2: "Forward proxy, reverse proxy, CDN",
      simple: "A forward proxy works for the guests: your office asks for you. A reverse proxy works for the shop: a doorman who sends you to the right counter. A CDN is a small shop near your home.",
      tech: "A **forward proxy** stands in front of **clients**: company filters, a cache, or to hide the client. A **reverse proxy** stands in front of **servers**: nginx, a load balancer or an API gateway. It ends TLS, spreads the load, compresses and hides the real servers. A **CDN** is a reverse proxy in hundreds of cities. It keeps copies near the users: a **hit** never reaches your server. `s-maxage` is the time for the CDN, and `stale-while-revalidate` gives the old copy at once and gets a new one in the background.",
      say: "A forward proxy acts for the client, a reverse proxy acts for the server. A CDN is a reverse proxy with caches close to users, so most requests never reach the origin.",
      draw: k => `
        ${k.t('h1', -455, -285, 'forward proxy', 's32 st')}${[0, 1].map(i => k.sym('u' + i, 'user', -400, -205 + i * 95, 50, 60, '')).join('')}${k.box('f', -270, -215, 180, 90, k.in(-180, -158, 'office', 's32'), k.C.lblue)}${k.sym('n', 'edge', 60, -170, 90, 90, 'internet', 's26')}
        ${k.arrow('a0', -370, -200, -278, -178)}${k.arrow('a1', -370, -115, -278, -158)}${k.arrow('a2', -82, -170, 5, -170)}${k.t('t1', 300, -160, 'hides the clients', 's30 cd')}
        ${k.t('h2', -455, 25, 'reverse proxy, CDN', 's32 st')}${k.sym('w', 'edge', -400, 110, 90, 90, 'internet', 's26')}${k.box('r', -270, 65, 180, 90, k.in(-180, 122, 'CDN', 's34'), k.C.focus)}${[0, 1].map(i => k.sym('s' + i, 'server', 60, 60 + i * 110, 66, 92, '')).join('')}
        ${k.arrow('b0', -345, 110, -278, 110)}${k.arrow('b1', -82, 95, 18, 65)}${k.arrow('b2', -82, 125, 18, 160)}${k.t('t2', 300, 90, 'hides the servers', 's30 cd')}
        ${k.dot('h', -400, 110, k.C.green, 16)}${k.pill('hit', 300, 150, 'hit: 10 ms', k.C.lgreen, 30)}
        ${k.t('e', 0, 290, 'who does it work for? client or server', 's36 cg')}`,
      anim: a => { a.fin('h1', 0.4); a.pop('u0 u1', 0.6, 0.1); a.pop('f', 1.1); a.arr('a0 a1', 1.6, 0.4); a.pop('n', 2.1); a.arr('a2', 2.4, 0.4); a.fin('t1', 3); a.fin('h2', 4.2); a.pop('w', 4.4); a.pop('r', 4.9); a.arr('b0', 5.3, 0.3); a.pop('s0 s1', 5.7, 0.1); a.arr('b1 b2', 6.1, 0.4); a.fin('t2', 6.8); a.fly('h', [[-400, 110], [-180, 110], [-400, 110]], 7.7, 0.45); a.pop('hit', 8.3); a.fin('e', 9.3); }
    }
  ],
  qa: [
    ["How can one server port hold thousands of connections?", "A connection is known by four values: both IPs and both ports. The client side is always different."],
    ["Can you put a CNAME on the bare domain?", "Not in standard DNS. Providers offer ALIAS or flattened records for this."],
    ["Which methods are idempotent?", "GET, HEAD, OPTIONS, PUT and DELETE. POST is not."],
    ["What does 304 mean?", "Nothing changed, use your saved copy. The answer has no body."],
    ["no-cache or no-store?", "no-cache: save it but ask before each use. no-store: never save it."]
  ]
});
