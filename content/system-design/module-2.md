<callout icon="" color="blue_bg">
<b>In one line.</b> A backend is a program that waits for requests, runs a chain of steps (check who you are, validate, do the work, talk to the database) and returns an answer. To scale it later, it must keep no memory of you between requests: it must be <b>stateless</b>.
</callout>

## The problem

So far Billu Class is just files. A page is a page; every visitor gets the same thing. Now you want logins, saved progress and a "continue where you left off" button.

That needs code that runs <b>on the server</b>, once per request, and builds a different answer for each person. What does that code actually do from the moment a request arrives to the moment the answer leaves?

## Static and dynamic

A <b>static</b> response is a file that already exists, sent as it is. A built Next.js page, an image, a CSS file. It is fast and cheap because there is nothing to compute.

A <b>dynamic</b> response is built at request time by running code. "Your progress: 12 of 40 lessons" depends on who is asking and what the database says right now.

You already use both in Next.js. Statically generated pages are static. API routes (`/api/progress`), Server Components that read a database, and Server Actions are dynamic. The backend behind a React app is simply "the dynamic part, run on a server you control".

## The life of one request

Inside a typical backend, a request passes through layers in a fixed order. Frameworks use different names, but the shape is the same.

| Layer | What it does | Plain picture |
| --- | --- | --- |
| Router | Picks which code handles this method and path | The receptionist who reads the form and sends you to the right desk |
| Middleware | Steps that run before every handler: log the request, check login, read the body, limit abuse | The security gate every visitor walks through |
| Handler (controller) | Reads the request and calls the right logic | The desk clerk |
| Service (business logic) | The real rules: "a student can only mark a lesson done once" | The expert behind the desk |
| Data access | Talks to the database or other services | The person who fetches files from the archive |
| Response | Builds status code, headers and JSON body | The reply letter |

In Express this is `app.use(...)` for middleware and `app.get(...)` for handlers. In NestJS it is guards, controllers and services. In FastAPI it is dependencies and path functions. The names change; the layers do not.

<div class="billu-visual" data-name="inside-the-app"></div>

### Why layers

Each layer has one job, so each can change without breaking the rest. Swap the database and only data access changes. Add a login check once and every route gets it. When something fails, the status code tells you the layer: a 401 came from the auth middleware, a 400 from validation, a 500 from deeper inside.

## APIs are contracts

The frontend and backend are built by different people at different times. The <b>API</b> is the written agreement between them: what you send, and what you get back.

- <b>Request shape.</b> Method, path, query parameters and JSON body. For example `POST /api/progress` with `{ "lessonId": "module-1" }`.
- <b>Response shape.</b> The JSON you will receive on success, with fixed field names.
- <b>Error shape.</b> Failures should look the same everywhere, for example `{ "error": { "code": "LESSON_NOT_FOUND", "message": "..." } }`, so the frontend can handle them in one place.
- <b>Validation at the edge.</b> Never trust incoming data. Check types and limits as soon as the request arrives, and return a 400 with a clear message.
- <b>Versioning.</b> Old apps in people's pockets keep calling old shapes. Breaking changes go to a new path such as `/v2/...`, and the old one stays until nobody uses it.

REST (resources and methods), GraphQL (one endpoint, the client picks fields) and RPC styles like gRPC are different ways to design this contract. For interviews, REST over JSON is the default unless there is a reason to pick another.

## Doing many things at once

One server gets many requests together. How does a program handle ten at once?

- <b>Thread per request.</b> The server gives each request its own worker (a thread) that does everything for it, including waiting. Simple, but each waiting worker costs memory.
- <b>Event loop (Node).</b> One worker takes requests in turn. When a request needs to wait (for the database, a network call, a file), it hands the waiting to the system and moves on to the next request. When the answer is ready, the worker comes back and finishes that request.

A restaurant explains it well. A thread-per-request kitchen hires one waiter per table. The event-loop kitchen has one very fast waiter who writes down an order, gives it to the kitchen, and serves the next table while the food cooks.

### The catch: blocking

The one waiter is only fast if they never stand still. Waiting for the database is fine, because it is handed off. But heavy <b>CPU work</b> inside the waiter, such as building a huge report, resizing an image or a loop over a million items, keeps them busy. Every other request waits behind it.

| Kind of slow | Example | Effect on the event loop |
| --- | --- | --- |
| I/O wait | Database query, API call, file read | Fine: the loop serves others meanwhile |
| CPU work | Big JSON parse, image resize, a tight loop | Blocks everyone until it ends |

The fixes are the ones you will hear at work: move heavy work to a separate worker process, push it to a queue (Module 6), or run more copies of the server.

<div class="billu-visual" data-name="event-loop"></div>

## State, and why servers must forget you

<b>State</b> is anything the server remembers between requests. The classic case: you log in, and the server keeps "this user is logged in" in its memory.

With one server, that works. With two, it breaks:

1. Request 1 goes to Server A. You log in; A remembers you.
2. Request 2 goes to Server B. B has never heard of you, so it asks you to log in again.

The same happens if the server restarts: its memory is wiped. So a scalable backend is <b>stateless</b>: each request carries everything needed to handle it, and anything that must be remembered lives somewhere shared.

| What to remember | Where it goes |
| --- | --- |
| User data, progress, orders | The database (Module 3) |
| Fast temporary data, sessions | A shared cache such as Redis (Module 5) |
| Who you are | A cookie or token sent with each request (Module 8) |
| Big files | Object storage such as S3 (Module 7) |

Now any server can answer any request, and a dead one can be replaced without anyone noticing. This one rule makes load balancing (Module 4) possible.

## Configuration and secrets

The same code runs in different places. Only the settings differ.

- <b>Environment variables</b> hold settings: database address, API keys, feature switches. The code reads `process.env.DATABASE_URL`, and each environment sets its own value.
- <b>Secrets</b> are the sensitive ones: passwords, tokens, signing keys. They never go into git, not even in a private repo, because git history is forever. The `.env` file is for your laptop only and is listed in `.gitignore`.
- <b>Environments</b> are dev (your laptop), staging (a copy of production for testing) and production (real users). Same code, different settings.

"It works locally but not on staging" is, very often, a missing or wrong environment variable. Check that before anything else.

## The backend as a client

Your backend also calls other services: a payment provider, an email service, an LLM API, another team's API. From their point of view, your server is just another client.

Two rules start here and grow in later modules:

1. <b>Every outgoing call needs a timeout.</b> Without one, a slow partner makes your requests hang forever, and they pile up until your server dies.
2. <b>Outside services fail.</b> Plan for the error case: retry, fall back, or tell the user. Module 9 covers how.

## The AWS names

| In plain words | AWS service | What you will hear |
| --- | --- | --- |
| A rented computer that runs your app | EC2 | "The API runs on two EC2 instances" |
| Run a function without managing a server | Lambda | "That endpoint is a Lambda" |
| A place for secrets | Secrets Manager, Parameter Store | "Read it from Secrets Manager, not the env file" |
| Run containers without managing servers | ECS with Fargate | Module 10 |

Lambda is worth one more line. It runs your code only when a request comes, and you pay per use. It is naturally stateless, since nothing you store in memory is guaranteed to be there next time.

## What you'll hear at work

| Someone says | It means |
| --- | --- |
| "Add it as middleware." | Put the check or step in the chain that runs before every handler. |
| "That endpoint is blocking the event loop." | Heavy CPU work inside a request is freezing all other requests. |
| "It works locally, check the env vars on staging." | A setting differs between environments. |
| "The service is stateless, so we can scale it." | No server remembers anything, so we can add or remove copies freely. |
| "Validate at the edge." | Check the input as it enters the system, before any logic runs. |
| "We are on v1 of that API." | The contract has a version, and breaking changes need a new one. |

## The interview question

<callout icon="" color="green_bg">
<b>Model answer: "Your Node API becomes very slow whenever one report endpoint is called. Why, and how would you fix it?"</b>

1. <b>Diagnose.</b> Node runs JavaScript on one thread. If the report builds a huge result with CPU work, that thread is busy and every other request waits. I would confirm it with a profile and by checking that slowness hits all endpoints at the same time.
2. <b>Quick relief.</b> Run several copies of the server behind a load balancer, so one slow request blocks only one copy.
3. <b>Proper fix.</b> Take the heavy work off the request path. The endpoint drops a job on a queue and returns "your report is being prepared". A separate worker builds it and stores the file, and the user gets a link or a notification.
4. <b>Also check.</b> Whether the database query behind it is slow (add an index, avoid loading everything), and whether the report can be cached or computed on a schedule.
5. <b>Trade-off.</b> The queue adds moving parts and makes the result asynchronous, so the UI needs a "pending" state.
</callout>

## Try it yourself

Open DevTools on any web app you use, go to Network, and click one `fetch` request.

1. Name the <b>method</b>, the <b>path</b> and the <b>status</b>. Which layer would produce a 401 here?
2. Read the JSON response. Is the error shape consistent when you trigger a failure (for example a wrong password)?
3. Find any request with a `Cookie` or `Authorization` header. That is how a stateless server knows who you are.

## Explain it back

<details>
<summary>1. List the layers a request passes through inside a backend, in order.</summary>

Router, middleware (logging, auth, body parsing), handler, service logic, data access, then the response is built and returned.
</details>

<details>
<summary>2. Why can a CPU-heavy endpoint freeze a whole Node server, but a slow database query does not?</summary>

The database wait is handed off, so the single thread serves other requests meanwhile. CPU work runs on that thread itself, so nothing else can run until it finishes.
</details>

<details>
<summary>3. What does "stateless" mean, and what breaks without it?</summary>

The server keeps no memory of users between requests. If it did, a second server or a restart would not know the user, so you could not scale out safely.
</details>

<details>
<summary>4. Where does state go in a stateless design?</summary>

Into shared systems: the database for durable data, a shared cache for sessions and temporary data, and a token or cookie carried by the client.
</details>

<details>
<summary>5. Why must secrets never be committed to git?</summary>

Git keeps history forever and many people can read it. A leaked key must then be rotated. Secrets belong in environment variables or a secrets manager.
</details>

<details>
<summary>6. Why does every outgoing call need a timeout?</summary>

Without one, a slow partner makes your requests wait indefinitely. They pile up and use all your connections, and your own service goes down.
</details>

## Cheat card

| Word | Plain meaning |
| --- | --- |
| Static / dynamic | A fixed file / an answer built per request |
| Router | Chooses the code for a method and path |
| Middleware | A step that runs before the handler on many routes |
| Handler | The function that answers one route |
| API | The contract between frontend and backend |
| Validation | Checking input before using it |
| Event loop | One worker that hands waiting off and keeps going |
| Blocking | CPU work that stops the loop for everyone |
| Stateless | The server remembers nothing between requests |
| Env variable | A setting that differs per environment |
| Staging | A copy of production for testing |
| Timeout | Maximum time to wait for another service |

Next: <b>Module 3</b> gives the backend a proper memory: databases.
