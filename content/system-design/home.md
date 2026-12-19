<callout icon="" color="blue_bg">
<b>Who this is for.</b> You build frontends well, but when people talk about servers, databases, load balancers or "the deploy failed on the second instance", there is no picture in your head. This track builds that picture, one problem at a time, without asking you to become a backend coder.
</callout>

## How every lesson works

We follow one app, Billu Class itself, as it grows from 1 user to 10 million. Each time it breaks, we learn the fix. Every lesson follows the same six steps:

1. <b>The problem.</b> Something real goes wrong.
2. <b>Why the simple fix fails.</b> The first idea everyone has, and where it stops working.
3. <b>The real fix, from first principles.</b> In plain words, with a picture you can step through.
4. <b>The AWS name.</b> What the same idea is called at work, so the jargon finally has a meaning.
5. <b>The interview question.</b> How it gets asked, and how a strong answer sounds.
6. <b>Explain it back.</b> A few questions to answer out loud. If you can't, read that part again.

## The depth we aim for

Not every detail of every topic. That would take years and most of it never comes up. For each topic you should be able to:

| Level | What it means |
| --- | --- |
| Explain it | Say what it is in plain words, like to a junior |
| Know why it exists | What problem it solves, and what breaks without it |
| Know the trade-off | What it costs, and when not to use it |
| Use it in a design | "I'd put a cache here because…" in an interview or a meeting |

Writing the code or tuning it in production is out of scope. If a topic clicks and you want more, go deeper; this is the order, not a ceiling.

## How to study this

- Read <b>one module a day</b>. Each takes 25 to 35 minutes.
- After each one, answer the "Explain it back" questions <b>out loud</b>, before opening the hidden answers. If you cannot say it, read that part again.
- Use the cheat card at the end of each module as your revision sheet. Read all of them the night before an interview.
- From Module 13 on, practise: pick a design, set a 40 minute timer, and explain it aloud to a wall, a friend or a voice recorder.

## The full syllabus

| Module | Topic | What you'll finally get |
| --- | --- | --- |
| [0](/system-design/module-0) | What a server really is | Processes, ports, IP addresses. A server is just a computer running your code |
| [1](/system-design/module-1) | How the internet moves a request | DNS, TCP, HTTP, HTTPS: what happens when you type a URL |
| [2](/system-design/module-2) | One server, one app | What happens inside the backend; why servers should be stateless |
| [3](/system-design/module-3) | Databases | SQL vs NoSQL, indexes, transactions, why databases get slow |
| [4](/system-design/module-4) | Scaling | Load balancers, replicas, sharding, back-of-envelope numbers |
| [5](/system-design/module-5) | Caching and CDN | Redis, CloudFront, and the problem of stale data |
| [6](/system-design/module-6) | Async work | Queues, workers and events: "do it later, not now" |
| [7](/system-design/module-7) | Files and storage | S3, presigned URLs, multipart upload of a 200 GB file |
| [8](/system-design/module-8) | Identity | Sessions, JWT, OAuth, RBAC |
| [9](/system-design/module-9) | Protecting the system | Rate limiting, retries, idempotency, circuit breakers |
| [10](/system-design/module-10) | Deploying code | CI/CD, Docker, CodeDeploy, environments |
| [11](/system-design/module-11) | AWS as a map | VPC, IAM and the services that matter |
| [12](/system-design/module-12) | Knowing when it breaks | Logs, metrics, tracing, alerts |
| [13](/system-design/module-13) | The interview method | Seven steps for any design question, CAP |
| [13b](/system-design/module-13b) | Seven classic designs | URL shortener, notifications, chat, news feed and more |
| [13c](/system-design/module-13c) | More designs and frontend design | Typeahead, crawler, payments, streaming, UI system design |

All modules are live. Read them in order the first time, because each one starts where the previous one broke.

## Pair it with DSA

Coding rounds and design rounds are asked together. The [DSA course](/dsa-course) covers the data structure and algorithm side, and its interview playbook has a combined revision plan.
