<callout icon="" color="blue_bg">
<b>In one line.</b> When one machine is not enough, you add more of them behind a load balancer. That is easy for stateless servers and hard for databases, which need copies (replicas) or splitting (sharding). Always ask: "what if this box dies?"
</callout>

## The problem

It is exam week. Billu Class normally has 500 students online. Today 50,000 open it within the same hour. The one server hits 100% CPU, answers get slower, then it crashes. Nobody can use the site, including the students who got in early.

How do you survive a crowd bigger than any single machine can handle?

## Two ways to grow

| | Vertical scaling (scale up) | Horizontal scaling (scale out) |
| --- | --- | --- |
| What you do | Buy a bigger machine | Add more machines |
| Effort | Almost none: resize and restart | Needs a redesign (stateless, load balancer) |
| Limit | The biggest machine that exists | Almost none |
| If it dies | Everything dies | The others keep going |
| Cost curve | Gets steeply expensive at the top | Roughly linear |

Vertical scaling is the right first move for a small app. Horizontal scaling is what large systems do. It needs the lesson from Module 2: servers must be <b>stateless</b>, so that any copy can answer any request.

## The load balancer

Once there are three servers, who decides which one gets each request? A <b>load balancer</b> sits in front of them with one public address. It accepts every request and passes each to a healthy server.

<div class="billu-visual" data-name="load-balancer"></div>

### How it picks a server

| Algorithm | How it chooses | Good when |
| --- | --- | --- |
| Round robin | Takes servers in turn: 1, 2, 3, 1, 2, 3 | Requests cost about the same |
| Least connections | Sends to the server with fewest open requests | Requests vary in length |
| Hashing (for example on client IP or user id) | The same key always goes to the same server | You need the same user on the same server |

### Health checks

The load balancer pings each server (for example `GET /health` every 10 seconds). If a server fails a few checks in a row, it is marked <b>unhealthy</b> and gets no traffic. When it recovers, it is added back. Users never see the dead server. This is the biggest practical gain of a load balancer.

### Layer 4 or layer 7

| | Layer 4 (network) | Layer 7 (application) |
| --- | --- | --- |
| Looks at | IP and port only | The whole HTTP request: path, headers, cookies |
| Can do | Very fast forwarding | Route `/api` to one group and `/images` to another, terminate TLS |
| Example | AWS Network Load Balancer | AWS Application Load Balancer |

Most web apps use layer 7 because routing by path is so useful.

### Sticky sessions

A load balancer can be told to always send one user to the same server. That "fixes" apps that keep sessions in memory, but it undoes the point: uneven load, and the user is logged out if that server dies. The better fix is to make the servers stateless. Avoid sticky sessions in new designs.

## Auto scaling

People do not use the site evenly: it is busy before exams and quiet at night. Paying for 20 servers all day is wasteful, and 3 servers will not survive exam week.

<b>Auto scaling</b> adds servers when load rises and removes them when it falls. You set a minimum, a maximum and a rule, such as "keep average CPU near 60%". Things to know:

- A new server needs time to start, install the app and pass health checks. Scaling is not instant, so a sudden spike can still hurt. Teams scale a little early, or add servers before known events.
- Scale on what really hurts, such as requests per server or queue length. CPU alone can mislead.
- The maximum protects your bill from runaway loops and attacks.

## The database becomes the bottleneck

Now 20 app servers all talk to one database. The servers scaled, the database did not. Two main tools help.

### Read replicas

Most apps read far more than they write: many students view lessons, few save progress. A <b>read replica</b> is a copy of the database that receives every change from the <b>primary</b> and serves read queries only.

- Writes go to the primary. Reads are spread over the replicas.
- Add more replicas, handle more reads.
- A replica is also a backup, ready to be promoted if the primary dies.

The catch is <b>replication lag</b>. A change takes a short time (often milliseconds, sometimes seconds under load) to reach a replica. A student saves a lesson as done, the page reloads, the read hits a replica that has not caught up, and the lesson looks undone. This is the "I saved but I don't see it" bug.

The usual fix, <b>read your own writes</b>: right after a user writes, read from the primary for a short time (or for that user's data), and use replicas for everyone else's data and for pages where staleness is harmless.

### Sharding

If even writes are too many for one primary, or the data no longer fits on one machine, you <b>shard</b>: split the data across several databases, each holding a slice.

The <b>shard key</b> decides which slice a row lives in. For Billu Class, `user_id` is natural: users 1 to 1 million on shard A, the next million on shard B, and so on, or `user_id mod 4` to spread evenly.

<div class="billu-visual" data-name="replicas-and-shards"></div>

Sharding is powerful and painful, so teams delay it:

| Pain | Why |
| --- | --- |
| Hot shard | If one shard key gets most of the traffic (a celebrity user), that shard drowns while others idle |
| Cross-shard queries | "Top 10 students overall" now needs to ask every shard and merge |
| Cross-shard transactions | Keeping two shards consistent is hard |
| Re-sharding | Adding a shard means moving data, with the app running |

Good shard keys spread load evenly and keep most queries inside one shard.

### Consistent hashing

Spreading with `user_id mod 4` has a nasty flaw: change 4 to 5 and almost every row changes shard. <b>Consistent hashing</b> avoids that. Imagine a circle (a ring). Place each server at several points on the ring, and place each key on the ring too. A key belongs to the first server clockwise from it. Add a server, and it takes over only the keys between it and its neighbour. Only a small share of data moves. You will see this again in Module 13, for caches and key-value stores.

## Single points of failure

A <b>single point of failure</b> (SPOF) is any one thing whose failure takes the whole system down. A good habit when you look at any diagram: point at each box and ask "what if this dies?"

| Box | If it dies | Fix |
| --- | --- | --- |
| One app server | Site down | Several servers behind a load balancer |
| The load balancer | Site down | Managed load balancers run across several machines automatically |
| One database | Site down, data at risk | A standby copy that takes over automatically |
| One data centre | Everything in it is down | Spread across Availability Zones |

An <b>Availability Zone</b> (AZ) is a separate data centre in the same region, with its own power and network. Running servers and the database in at least two AZs means one building's failure does not end the site. This is called <b>high availability</b>.

## Back-of-envelope estimation

Interviewers ask "how many servers do you need?" They want to see you reason with round numbers, not an exact answer. Learn the habit.

<b>Powers of ten you can rely on:</b>

| Number | Remember it as |
| --- | --- |
| 1 day | about 100,000 seconds (86,400) |
| 1 million | 10 to the power 6 |
| 1 billion | 10 to the power 9 |
| 1 KB, 1 MB, 1 GB, 1 TB | each is about 1,000 times the one before |

<b>Worked example (all numbers are examples).</b> Billu Class has 1 million students, and 10% (100,000) use it on a normal day. Each user makes about 20 requests a day.

1. Requests per day: 100,000 x 20 = 2 million.
2. Per second on average: 2 million / 100,000 seconds = about 20 requests a second.
3. Peak is often 5 to 10 times the average, so plan for about 200 a second.
4. If one server handles about 100 requests a second, you need at least 2, and 4 to be safe and survive one failing.
5. Storage: if each student saves 1 KB of progress per day, that is 100,000 x 1 KB = 100 MB a day, about 36 GB a year. A single database holds that easily.

The point of the exercise: this system does not need sharding. Estimates tell you what you can skip.

## The AWS names

| In plain words | AWS service | What you will hear |
| --- | --- | --- |
| Load balancer for HTTP | Application Load Balancer (ALB) | "It is behind the ALB" |
| Load balancer for raw TCP, very fast | Network Load Balancer (NLB) | "Use an NLB for the game server" |
| The group of servers behind it | Target group | "The target is unhealthy" |
| Add and remove servers automatically | Auto Scaling Group (ASG) | "The ASG scaled out to 8" |
| A second data centre copy | Multi-AZ | "RDS is Multi-AZ" |
| Read-only database copy | RDS read replica | "Send reports to the replica" |
| A cloud database built to scale reads | Aurora | "We moved to Aurora" |

## What you'll hear at work

| Someone says | It means |
| --- | --- |
| "It's behind the ALB." | Traffic reaches it through the load balancer, not directly. |
| "The target is unhealthy." | The health check on that server is failing, so it gets no traffic. |
| "Scale out." | Add more servers (not a bigger one). |
| "There's replica lag." | The copy is a little behind the primary, so reads can be stale. |
| "That's a single point of failure." | If that one thing dies, the whole system is down. |
| "Put it in two AZs." | Run it in two separate data centres for availability. |
| "Which shard key?" | What do we split the data by, and will it spread load evenly? |

## The interview question

<callout icon="" color="green_bg">
<b>Model answer: "Your app grows from 1,000 to 1 million users. How does the architecture change?"</b>

1. <b>Stage 1, up to a few thousand.</b> One server with the app and database. Simple. Add monitoring and backups.
2. <b>Stage 2, tens of thousands.</b> Separate the database onto its own machine. Make the app stateless. Add a CDN for static files (Module 5).
3. <b>Stage 3, hundreds of thousands.</b> Load balancer plus several app servers across two AZs, with auto scaling. A cache (Redis) to take repeated reads off the database. Read replicas for read-heavy traffic.
4. <b>Stage 4, millions.</b> Move slow work to queues and workers (Module 6). Shard the database if one primary cannot take the writes. Consider splitting a very busy feature into its own service.
5. <b>Always.</b> Remove single points of failure, estimate before adding anything, and add each piece only when a measurement shows the need.
</callout>

## Try it yourself

An estimation exercise, no tools. Answers are hidden.

Billu Class has 200,000 daily active students. Each uploads one 2 MB profile photo on signup only (assume 1,000 signups a day) and views 30 pages a day, with each page about 500 KB. Estimate (a) requests per second at average, assuming a page is 1 request for simplicity, and (b) data sent out per day.

<details>
<summary>Check the answer</summary>

(a) 200,000 x 30 = 6 million page views a day. Divide by about 100,000 seconds: about 60 a second average, so plan for about 300-600 at peak. (b) 6 million x 500 KB = 3,000,000,000 KB = about 3 TB out per day. That is why a CDN matters.
</details>

## Explain it back

<details>
<summary>1. Why can you not just add servers if your app keeps sessions in memory?</summary>

A second server will not know about sessions held by the first, so users get logged out. Make servers stateless first by moving sessions to a shared store.
</details>

<details>
<summary>2. What does a load balancer's health check do?</summary>

It regularly pings each server. Servers that fail get no traffic until they recover, so users do not see dead machines.
</details>

<details>
<summary>3. What is replication lag, and how can it hurt users?</summary>

A replica receives changes a moment after the primary. A read right after a write may return old data, so the user thinks the save failed.
</details>

<details>
<summary>4. What makes a good shard key?</summary>

It spreads data and traffic evenly and keeps most queries within one shard. A key that concentrates traffic on a few values makes hot shards.
</details>

<details>
<summary>5. Why does consistent hashing help when you add a server?</summary>

Only the keys near the new server on the ring move, instead of nearly all keys, so far less data has to be reshuffled.
</details>

<details>
<summary>6. How do you survive a whole data centre failing?</summary>

Run servers and the database across at least two Availability Zones, with a load balancer routing around the failed one.
</details>

## Cheat card

| Word | Plain meaning |
| --- | --- |
| Vertical scaling | A bigger machine |
| Horizontal scaling | More machines |
| Load balancer | One address that spreads requests across servers |
| Health check | A regular "are you alive?" ping |
| Sticky session | Always the same server for one user (avoid) |
| Auto scaling | Servers added and removed by load |
| Replica | A read-only copy of the database |
| Replication lag | The delay before a copy sees a change |
| Shard | One slice of a split database |
| Shard key | The field that decides the slice |
| SPOF | A single point of failure |
| AZ | One data centre in a region |
| Peak factor | Peak traffic compared to average, often 5 to 10 times |

Next: <b>Module 5</b> removes most of that database load with one idea: do not compute the same answer twice.
