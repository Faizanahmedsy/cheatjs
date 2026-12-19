import type { Scene } from "./StepScene";

/** Pictures for Modules 5 to 9. */
export const SCENES_B: Record<string, Scene> = {
  "cdn-edge": {
    title: "A CDN: copies near the user",
    width: 760,
    height: 300,
    boxes: [
      { id: "user", x: 20, y: 110, w: 130, h: 72, label: "Student", sub: "in Delhi" },
      { id: "edge", x: 270, y: 110, w: 170, h: 72, label: "CDN edge", sub: "Delhi location" },
      { id: "origin", x: 570, y: 110, w: 170, h: 72, label: "Origin server", sub: "far away, in the US" },
    ],
    lines: [
      ["user", "edge"],
      ["edge", "origin"],
    ],
    steps: [
      { text: "Without a CDN, every student's request travels all the way to your origin server. For a student in Delhi and a server in the US, that is a long way.", focus: ["user", "origin"], packet: ["user", "edge", "origin"], badges: { origin: "180 ms away" } },
      { text: "With a CDN, there is a server near the student, called an edge location. The first student asks it for the logo. It does not have it yet: a miss.", focus: ["user", "edge"], packet: ["user", "edge"], badges: { edge: "MISS" } },
      { text: "The edge fetches the file from the origin once and keeps a copy.", focus: ["edge", "origin"], packet: ["edge", "origin", "edge"], lineFocus: [["edge", "origin"]] },
      { text: "It sends the file to the student. The first request was slow, but only the first.", focus: ["user"], packet: ["edge", "user"], packetKind: "response" },
      { text: "The next student nearby asks for the same file. The edge has it: a hit. It answers in a few milliseconds and never bothers the origin.", focus: ["user", "edge"], packet: ["user", "edge", "user"], packetKind: "response", badges: { edge: "HIT", origin: "not touched" } },
      { text: "The cached copy lives until its time to live runs out, or until you invalidate it. After that, the edge fetches a fresh one.", focus: ["edge"], badges: { edge: "TTL: 1 hour" } },
    ],
  },

  "cache-aside": {
    title: "Cache-aside: check the cache first",
    width: 760,
    height: 300,
    boxes: [
      { id: "app", x: 20, y: 110, w: 150, h: 72, label: "App server", sub: "needs the leaderboard" },
      { id: "cache", x: 300, y: 110, w: 170, h: 72, label: "Redis cache", sub: "fast, in memory" },
      { id: "db", x: 600, y: 110, w: 140, h: 72, label: "Database", sub: "slow query" },
    ],
    lines: [
      ["app", "cache"],
      ["app", "db"],
    ],
    steps: [
      { text: "A request needs the weekly leaderboard. The app does not go to the database first. It asks the cache.", focus: ["app", "cache"], packet: ["app", "cache"] },
      { text: "The cache is empty for this key. That is a miss.", focus: ["cache"], broken: ["cache"], badges: { cache: "MISS" } },
      { text: "So the app runs the slow database query this one time.", focus: ["app", "db"], packet: ["app", "db", "app"], badges: { db: "heavy query" } },
      { text: "It stores the result in the cache with a TTL of 60 seconds, then answers the student.", focus: ["app", "cache"], packet: ["app", "cache"], packetKind: "response", badges: { cache: "saved 60 s" } },
      { text: "The next 2,000 requests this second find the answer in the cache. Hits are fast, and the database sees none of them.", focus: ["app", "cache"], packets: [{ path: ["app", "cache", "app"], kind: "response" }, { path: ["app", "cache", "app"], kind: "response" }, { path: ["app", "cache", "app"], kind: "response" }], badges: { cache: "HIT", db: "idle" } },
      { text: "After 60 seconds the copy expires, the next request misses, and the cycle repeats. The data is at most a minute old.", focus: ["cache"], badges: { cache: "expired" } },
    ],
  },

  "queue-worker": {
    title: "A queue and a worker",
    width: 760,
    height: 340,
    boxes: [
      { id: "web", x: 10, y: 130, w: 150, h: 72, label: "Web server", sub: "answers fast" },
      { id: "queue", x: 270, y: 130, w: 170, h: 72, label: "Queue", sub: "certificate jobs" },
      { id: "worker", x: 560, y: 40, w: 180, h: 72, label: "Worker", sub: "makes the PDF, sends email" },
      { id: "dlq", x: 560, y: 240, w: 180, h: 72, label: "Dead letter queue", sub: "jobs that keep failing" },
    ],
    lines: [
      ["web", "queue"],
      ["queue", "worker"],
      ["queue", "dlq"],
    ],
    steps: [
      { text: "A student finishes a course. The web server saves progress, then writes one small note on the queue: make a certificate for student 42.", focus: ["web", "queue"], packet: ["web", "queue"], badges: { queue: "1 job" } },
      { text: "The web server replies at once: done, we will email you. The student waits a fraction of a second, not 8 seconds.", focus: ["web"], packet: ["queue", "web"], packetKind: "response", badges: { web: "replied" } },
      { text: "A worker, a separate program, takes the job off the queue. The queue hides it for 30 seconds so no other worker takes it.", focus: ["queue", "worker"], packet: ["queue", "worker"], badges: { queue: "hidden 30 s" } },
      { text: "The worker makes the PDF and sends the email, then tells the queue: done. The queue deletes the job.", focus: ["worker", "queue"], packet: ["worker", "queue"], packetKind: "response", badges: { queue: "0 jobs" } },
      { text: "Another day, the email provider is down. The worker fails. It does not confirm, so after 30 seconds the job reappears and is retried.", broken: ["worker"], focus: ["queue"], packet: ["worker", "queue"], packetKind: "fail", badges: { queue: "retry 2" } },
      { text: "After several failed tries, the job moves to the dead letter queue so it stops blocking others. A person or an alert looks at it.", focus: ["dlq"], packet: ["queue", "dlq"], packetKind: "fail", badges: { dlq: "1 failed" } },
      { text: "If jobs arrive faster than the worker finishes them, the queue grows. Add more workers. That is how you scale without touching the web servers.", focus: ["queue", "worker"], badges: { queue: "400 jobs", worker: "x5 copies" } },
    ],
  },

  "pub-sub": {
    title: "Publish and subscribe: one event, many listeners",
    width: 760,
    height: 340,
    boxes: [
      { id: "pub", x: 10, y: 130, w: 160, h: 72, label: "Course service", sub: "course finished" },
      { id: "topic", x: 250, y: 130, w: 170, h: 72, label: "Topic", sub: "course.completed" },
      { id: "mail", x: 560, y: 20, w: 180, h: 62, label: "Email service", sub: "send certificate" },
      { id: "stats", x: 560, y: 140, w: 180, h: 62, label: "Analytics", sub: "count completion" },
      { id: "board", x: 560, y: 250, w: 180, h: 62, label: "Leaderboard", sub: "add points" },
    ],
    lines: [
      ["pub", "topic"],
      ["topic", "mail"],
      ["topic", "stats"],
      ["topic", "board"],
    ],
    steps: [
      { text: "Many things should happen when a course is finished. The course service does not want to know about all of them.", focus: ["pub"] },
      { text: "It publishes one event to a topic: course.completed for student 42. That is all it does.", focus: ["pub", "topic"], packet: ["pub", "topic"] },
      { text: "Everything subscribed to that topic gets its own copy. This spreading out is called fan-out.", focus: ["topic", "mail", "stats", "board"], packets: [{ path: ["topic", "mail"] }, { path: ["topic", "stats"] }, { path: ["topic", "board"] }] },
      { text: "Each listener reacts in its own way, at its own speed. If analytics is slow, email is not affected.", focus: ["mail", "stats", "board"], badges: { mail: "sent", stats: "+1", board: "+50 pts" } },
      { text: "Adding a fourth reaction, such as unlocking the next course, means adding a subscriber. The course service does not change.", focus: ["topic"] },
    ],
  },

  "presigned-upload": {
    title: "Upload straight to S3 with a presigned URL",
    width: 760,
    height: 330,
    boxes: [
      { id: "browser", x: 10, y: 120, w: 140, h: 72, label: "Browser", sub: "has the file" },
      { id: "api", x: 250, y: 20, w: 170, h: 66, label: "Your API", sub: "checks login" },
      { id: "s3", x: 560, y: 120, w: 180, h: 72, label: "S3 bucket", sub: "private" },
      { id: "worker", x: 250, y: 240, w: 170, h: 66, label: "Worker", sub: "scan, thumbnail" },
    ],
    lines: [
      ["browser", "api"],
      ["browser", "s3"],
      ["s3", "worker"],
    ],
    steps: [
      { text: "A student wants to upload notes. The browser asks your API: may I upload notes.pdf?", focus: ["browser", "api"], packet: ["browser", "api"] },
      { text: "The API checks the student is logged in and the file is allowed. Then it signs a link for one exact object that works for 10 minutes.", focus: ["api"], packet: ["api", "browser"], packetKind: "response", badges: { api: "signs URL" } },
      { text: "The browser uploads the file straight to S3 using that link. The bytes never pass through your servers.", focus: ["browser", "s3"], packet: ["browser", "s3"], lineFocus: [["browser", "s3"]], badges: { s3: "receiving" } },
      { text: "S3 stores the file and announces it with an event: new object created.", focus: ["s3", "worker"], packet: ["s3", "worker"], badges: { s3: "stored" } },
      { text: "A worker picks up the event, scans the file, makes a thumbnail, and marks the upload as ready in the database.", focus: ["worker"], badges: { worker: "ready" } },
    ],
  },

  "multipart": {
    title: "Multipart upload of a 200 GB file",
    width: 760,
    height: 330,
    boxes: [
      { id: "file", x: 10, y: 120, w: 150, h: 72, label: "200 GB file", sub: "in the browser" },
      { id: "p1", x: 270, y: 20, w: 170, h: 56, label: "Part 1", sub: "100 MB" },
      { id: "p2", x: 270, y: 130, w: 170, h: 56, label: "Part 2", sub: "100 MB" },
      { id: "p3", x: 270, y: 240, w: 170, h: 56, label: "Part 3", sub: "and 1,997 more" },
      { id: "s3", x: 560, y: 120, w: 180, h: 72, label: "S3", sub: "assembles the parts" },
    ],
    lines: [
      ["file", "p1"],
      ["file", "p2"],
      ["file", "p3"],
      ["p1", "s3"],
      ["p2", "s3"],
      ["p3", "s3"],
    ],
    steps: [
      { text: "One huge upload is fragile: a dropped connection at 70% means starting over. So we cut the file into 100 MB parts, about 2,000 of them.", focus: ["file", "p1", "p2", "p3"] },
      { text: "The browser uploads several parts at the same time, each with its own signed link. Parallel parts use the full bandwidth.", focus: ["p1", "p2", "p3"], packets: [{ path: ["p1", "s3"] }, { path: ["p2", "s3"] }, { path: ["p3", "s3"] }] },
      { text: "Part 2 fails halfway because the network blinked.", broken: ["p2"], focus: ["s3"], packet: ["p2", "s3"], packetKind: "fail", badges: { p2: "failed" } },
      { text: "Only part 2 is sent again, 100 MB, not 200 GB. The other parts are safe in S3.", focus: ["p2", "s3"], packet: ["p2", "s3"], packetKind: "response", badges: { p2: "retried OK" } },
      { text: "If the laptop closes, the browser can later ask S3 which parts it already has, and continue from there. That is a resumable upload.", focus: ["s3"], badges: { s3: "1,134 of 2,000" } },
      { text: "When all parts are there, the browser sends the list of part numbers and fingerprints, and S3 joins them into one 200 GB object.", focus: ["s3"], packet: ["file", "s3"], badges: { s3: "complete" } },
    ],
  },

  "session-vs-jwt": {
    title: "Session lookup or signed token",
    width: 760,
    height: 340,
    boxes: [
      { id: "browser", x: 10, y: 130, w: 140, h: 72, label: "Browser", sub: "holds a cookie" },
      { id: "server", x: 260, y: 130, w: 160, h: 72, label: "Server", sub: "any copy" },
      { id: "store", x: 560, y: 40, w: 180, h: 66, label: "Session store", sub: "Redis: abc123 = user 42" },
      { id: "key", x: 560, y: 240, w: 180, h: 66, label: "Signing key", sub: "known only to servers" },
    ],
    lines: [
      ["browser", "server"],
      ["server", "store"],
      ["server", "key"],
    ],
    steps: [
      { text: "Way 1, a session. After login the browser holds a random id: abc123. It means nothing by itself.", focus: ["browser"], badges: { browser: "cookie: abc123" } },
      { text: "On every request the server takes the id and looks it up in a shared store: abc123 is user 42, a teacher.", focus: ["server", "store"], packet: ["browser", "server", "store", "server"], lineFocus: [["server", "store"]] },
      { text: "Strength: logging someone out is instant. Delete the entry. Cost: one lookup per request, and a store to keep running.", focus: ["store"], badges: { store: "entry deleted" } },
      { text: "Way 2, a JWT. The browser holds a token that carries the facts: user 42, role teacher, expires in 15 minutes, plus a signature.", focus: ["browser"], labels: { browser: { sub: "holds a JWT" } }, badges: { browser: "JWT" } },
      { text: "The server does not look anything up. It checks the signature with its key. If the token was changed, the signature fails.", focus: ["server", "key"], packet: ["browser", "server", "key", "server"], lineFocus: [["server", "key"]] },
      { text: "Strength: no store, scales easily. Weakness: you cannot cancel a JWT before it expires, so keep it short and use a refresh token.", focus: ["server"], badges: { server: "stateless" } },
    ],
  },

  "oauth-flow": {
    title: "Login with Google (OAuth code flow)",
    width: 760,
    height: 340,
    boxes: [
      { id: "user", x: 10, y: 130, w: 130, h: 72, label: "You", sub: "in the browser" },
      { id: "app", x: 280, y: 20, w: 170, h: 66, label: "Billu Class", sub: "the app" },
      { id: "google", x: 280, y: 240, w: 170, h: 66, label: "Google login", sub: "auth server" },
      { id: "api", x: 570, y: 130, w: 170, h: 72, label: "Google API", sub: "has your profile" },
    ],
    lines: [
      ["user", "app"],
      ["user", "google"],
      ["app", "google"],
      ["google", "api"],
    ],
    steps: [
      { text: "You click Continue with Google. Billu Class does not ask for a password. It sends you to Google and says who it is and what it wants: your name and email.", focus: ["user", "app"], packet: ["app", "user", "google"] },
      { text: "You log in at Google, on Google's own page, and approve. Billu Class never sees your password.", focus: ["user", "google"], badges: { google: "you approve" } },
      { text: "Google sends you back to Billu Class with a short-lived one-time code in the address.", focus: ["google", "user", "app"], packet: ["google", "user", "app"], badges: { app: "code received" } },
      { text: "Billu Class's server swaps the code for an access token, directly with Google, using its own secret. The browser never sees the token.", focus: ["app", "google"], packet: ["app", "google", "app"], lineFocus: [["app", "google"]] },
      { text: "It uses the token to ask the Google API for your name and email.", focus: ["app", "api"], packet: ["app", "google", "api"] },
      { text: "Billu Class now knows who you are and starts its own session for you. Login is done.", focus: ["app", "user"], packet: ["app", "user"], packetKind: "response", badges: { user: "logged in" } },
    ],
  },

  "rbac-check": {
    title: "Checking a permission",
    width: 760,
    height: 320,
    boxes: [
      { id: "req", x: 10, y: 120, w: 150, h: 72, label: "Request", sub: "PUT /lessons/7" },
      { id: "gate", x: 250, y: 120, w: 170, h: 72, label: "Permission check", sub: "needs lesson.edit" },
      { id: "roles", x: 540, y: 20, w: 190, h: 66, label: "Roles", sub: "teacher: read, edit" },
      { id: "handler", x: 540, y: 230, w: 190, h: 66, label: "Handler", sub: "edits the lesson" },
    ],
    lines: [
      ["req", "gate"],
      ["gate", "roles"],
      ["gate", "handler"],
    ],
    steps: [
      { text: "A request wants to edit lesson 7. Before any work happens, a check runs: this route needs the permission lesson.edit.", focus: ["req", "gate"], packet: ["req", "gate"] },
      { text: "The check finds the user's role from the login: teacher. It asks which permissions a teacher has.", focus: ["gate", "roles"], packet: ["gate", "roles", "gate"], badges: { req: "role: teacher" } },
      { text: "Teachers have lesson.read and lesson.edit. The permission is there, so the request goes through.", focus: ["gate", "handler"], packet: ["gate", "handler"], badges: { gate: "allowed" } },
      { text: "Now a student sends the same request. Their role has only lesson.read.", focus: ["gate", "roles"], packet: ["gate", "roles", "gate"], labels: { roles: { sub: "student: read" } }, badges: { req: "role: student" } },
      { text: "The permission is missing. The check answers 403 Forbidden and the handler never runs.", broken: ["gate"], packet: ["gate", "req"], packetKind: "fail", badges: { gate: "403" } },
      { text: "Even a teacher must also own the lesson to edit it. That second check, ownership, is code inside the handler, and it stops the URL-id bug.", focus: ["handler"], badges: { handler: "owner check" } },
    ],
  },

  "token-bucket": {
    title: "A token bucket rate limiter",
    width: 760,
    height: 300,
    boxes: [
      { id: "user", x: 10, y: 110, w: 140, h: 72, label: "Requests", sub: "from one user" },
      { id: "bucket", x: 260, y: 100, w: 220, h: 92, label: "Token bucket", sub: "holds up to 5 tokens" },
      { id: "api", x: 600, y: 110, w: 140, h: 72, label: "Your API", sub: "does the work" },
    ],
    lines: [
      ["user", "bucket"],
      ["bucket", "api"],
    ],
    steps: [
      { text: "Each user has a bucket that holds up to 5 tokens. A token is permission for one request. The bucket starts full.", focus: ["bucket"], badges: { bucket: "5 tokens" } },
      { text: "A request arrives and takes one token. It passes to the API.", focus: ["user", "bucket", "api"], packet: ["user", "bucket", "api"], badges: { bucket: "4 tokens" } },
      { text: "A burst: four more requests at once. All four are allowed, because the bucket had tokens saved up.", focus: ["bucket", "api"], packets: [{ path: ["user", "bucket", "api"] }, { path: ["user", "bucket", "api"] }, { path: ["user", "bucket", "api"] }], badges: { bucket: "0 tokens" } },
      { text: "The bucket is empty. The next request is refused with 429 Too Many Requests and a Retry-After hint.", broken: ["bucket"], packet: ["user", "bucket"], packetKind: "fail", badges: { bucket: "429" } },
      { text: "Every second, one token drips back into the bucket, up to the maximum of 5. The user can send 1 request per second again.", focus: ["bucket"], badges: { bucket: "1 token" } },
      { text: "That is the design: short bursts are fine, but the long-term rate cannot exceed the refill speed. A bot hammering the login page gets almost nothing through.", focus: ["bucket", "api"], packet: ["user", "bucket", "api"], badges: { bucket: "0 tokens" } },
    ],
  },

  "circuit-breaker": {
    title: "A circuit breaker",
    width: 760,
    height: 300,
    boxes: [
      { id: "app", x: 10, y: 110, w: 140, h: 72, label: "Your app", sub: "calls out" },
      { id: "breaker", x: 270, y: 110, w: 170, h: 72, label: "Circuit breaker", sub: "CLOSED" },
      { id: "email", x: 580, y: 110, w: 160, h: 72, label: "Email provider", sub: "healthy" },
    ],
    lines: [
      ["app", "breaker"],
      ["breaker", "email"],
    ],
    steps: [
      { text: "Normally the breaker is closed. Calls go through to the email provider, and it counts failures.", focus: ["app", "breaker", "email"], packet: ["app", "breaker", "email"], labels: { breaker: { sub: "CLOSED" } } },
      { text: "The provider starts failing. Each call waits, then errors. The breaker counts: 1, 2, 3, 4, 5 failures in a row.", broken: ["email"], focus: ["breaker"], packet: ["app", "breaker", "email"], packetKind: "fail", labels: { email: { sub: "failing" } }, badges: { breaker: "5 failures" } },
      { text: "Too many failures. The breaker opens, like a fuse. Calls now fail immediately and never reach the provider.", broken: ["breaker"], labels: { breaker: { sub: "OPEN" } }, packet: ["app", "breaker"], packetKind: "fail" },
      { text: "Your app returns fast with a fallback, such as saving the email to send later, instead of hanging for 30 seconds. The provider gets quiet time to recover.", focus: ["app"], badges: { app: "fallback" } },
      { text: "After a cool-down, the breaker goes half-open and lets one test call through.", focus: ["breaker"], labels: { breaker: { sub: "HALF-OPEN" } }, packet: ["app", "breaker", "email"], badges: { breaker: "test call" } },
      { text: "The test succeeds, so the breaker closes and normal traffic resumes. If it had failed, the breaker would have opened again.", focus: ["app", "breaker", "email"], packet: ["email", "breaker", "app"], packetKind: "response", labels: { breaker: { sub: "CLOSED" }, email: { sub: "healthy" } } },
    ],
  },
};
