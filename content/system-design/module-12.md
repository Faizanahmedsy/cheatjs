<callout icon="" color="blue_bg">
<b>In one line.</b> You cannot fix what you cannot see. Logs say what happened, metrics say how much, and traces say where the time went. Alert on what users feel, and read percentiles, not averages.
</callout>

## The problem

It is 2 a.m. A message arrives: "the site is slow for some students". There are 12 services, four regions and no obvious error. Nobody knows where to look, so people guess, restart things, and the problem comes back the next day.

Systems that cannot be observed cannot be fixed with confidence. This module is about building the eyes before you need them.

## Three signals

| Signal | Question it answers | What it looks like | Example tools |
| --- | --- | --- | --- |
| Logs | What exactly happened? | Lines of text or JSON, one per event | CloudWatch Logs, Datadog |
| Metrics | How much, how often, how fast? | Numbers over time | CloudWatch Metrics, Prometheus, Grafana |
| Traces | Where did the time go across services? | One request's path with timing per step | X-Ray, Jaeger, Datadog |

You usually move between them: a <b>metric</b> alarm shows something is wrong, a <b>trace</b> shows which service is slow, and the <b>logs</b> of that service show why.

## Good logs

- <b>Structured.</b> Write JSON, not sentences: `{"level":"error","msg":"payment failed","userId":42,"requestId":"r-91","ms":1830}`. Tools can search and count fields.
- <b>A request id.</b> Create one when a request enters, put it in every log line, and pass it to every service it calls. Then one search shows the whole story.
- <b>Levels.</b> `debug`, `info`, `warn`, `error`. Production usually shows `info` and above.
- <b>Never log secrets.</b> No passwords, tokens or full card numbers. Logs are copied to many places and read by many people.
- <b>Log decisions and failures, not every line</b>, or the cost explodes and the signal vanishes.

## Metrics that matter

Google's <b>four golden signals</b> are a checklist for any service:

| Signal | Meaning | Example |
| --- | --- | --- |
| Latency | How long requests take | p95 of `/api/progress` |
| Traffic | How much demand | Requests per second |
| Errors | How many fail | Share of 5xx responses |
| Saturation | How full the system is | CPU, memory, connections, queue length |

### Averages lie: use percentiles

Imagine ten requests take 100 ms each, and one takes 10 seconds. The average is about 1 second. That number describes nobody: most users saw 100 ms, and one saw 10 seconds. <b>Percentiles</b> tell the truth.

- <b>p50</b> (median): half of the requests were faster than this. The typical experience.
- <b>p95</b>: 95% were faster. The slow-ish experience.
- <b>p99</b>: 99% were faster. The worst 1%.

At scale, the slow tail matters. A page that needs 20 service calls will hit a p99 slow call in many page loads. When someone says "p99 spiked", the slowest requests got slower, even if the average barely moved.

## Tracing

When one request passes through a load balancer, an API, an auth service, a cache and a database, the total time hides which step was slow. A <b>trace</b> follows one request across all of them, with a <b>span</b> for each step: its start, its length and its parent.

<div class="billu-visual" data-name="trace-waterfall"></div>

How it works: the first service creates a trace id and passes it in a header to everything it calls. Each service records its own spans with that id. The tool assembles them into a <b>waterfall</b>, like the Network tab in your browser, but across your whole backend. Finding the slow hop takes seconds.

## Alerts

An alert should wake a person only for something that needs a human <b>now</b>.

- <b>Alert on symptoms users feel</b> (error rate, latency, failed logins), not on every cause (one server's CPU). A single high CPU may be harmless; users failing to check out never is.
- Each alert needs an <b>owner</b> and a <b>runbook</b>: a short page saying what it means and what to try first.
- Too many alerts cause <b>alert fatigue</b>: people ignore them, and the real one is missed. Delete noisy alerts.

### SLI, SLO, SLA, error budget

| Term | Plain meaning | Example |
| --- | --- | --- |
| SLI (indicator) | A number that measures good service | Share of requests answered under 300 ms |
| SLO (objective) | The target for that number, set internally | 99.9% of requests under 300 ms per month |
| SLA (agreement) | A promise to customers, with consequences | Refund if availability falls under 99.5% |
| Error budget | How much failure the SLO allows | 0.1% of requests may be slow or fail |

The error budget is a clever trade-off tool. While you have budget left, teams ship quickly. When it is used up, the team stops features and fixes reliability. It turns "be careful" into a number.

## Dashboards, on-call and incidents

- A <b>dashboard</b> shows the golden signals for each service on one page. It should answer "is it healthy?" in five seconds.
- <b>On-call</b> means one engineer is responsible for responding to alerts during a period.
- An <b>incident</b> is an event where users are hurt. Handle it in order: stop the pain first (roll back, scale up, turn off a feature flag), then find the cause.
- A <b>postmortem</b> is a written review afterwards: timeline, cause, what helped, what to change. It is <b>blameless</b>, focused on how the system allowed the mistake, not on who made it. That is how teams actually learn.

## The frontend side (you know this)

You already work on this layer from the browser:

| Frontend | Equivalent |
| --- | --- |
| Core Web Vitals (LCP, INP, CLS) | The user-felt latency metrics |
| Error tracking such as Sentry | Logs and alerts for the browser |
| Real user monitoring | Metrics measured on real devices, not your laptop |
| Source maps | Making production errors readable |

A strong full-stack answer connects them: the frontend sends the request id to the backend, so one trace goes from the user's click to the database.

## The AWS names

| In plain words | AWS service | What you will hear |
| --- | --- | --- |
| Logs, metrics, alarms | CloudWatch | "Check the CloudWatch logs" |
| Tracing across services | X-Ray | "Look at the X-Ray trace" |
| An audit trail of who changed what in AWS | CloudTrail | "Who deleted the bucket? Check CloudTrail" |
| Common third-party tools | Datadog, Grafana, Sentry, PagerDuty | Named, not AWS-specific |

## What you'll hear at work

| Someone says | It means |
| --- | --- |
| "p99 latency spiked." | The slowest 1% of requests got much slower. |
| "Check the trace." | See which service or step took the time. |
| "The alarm fired." | A metric crossed its threshold. |
| "We burned the error budget." | We used up the failures our objective allows. |
| "Grep the logs for the request id." | Search all logs for one request's story. |
| "Is it a symptom or a cause?" | Users feel the symptom; we fix the cause. |
| "Write the postmortem." | A blameless review: timeline, cause, follow-ups. |

## The interview question

<callout icon="" color="green_bg">
<b>Model answer: "Users report the app is slow. How do you investigate?"</b>

1. <b>Scope it.</b> Who is affected: everyone, one region, one feature, one device? Since when? Did something deploy or change at that time?
2. <b>Look at the dashboards.</b> Check the golden signals: latency (p50, p95, p99), traffic, errors and saturation. Is the rise at the edge, the app or the database?
3. <b>Narrow with traces.</b> Pull a few slow traces and see which span is long: a database query, a cache miss, an outside API, or time waiting in a queue.
4. <b>Read the logs</b> for that service and the request ids from slow traces, to see why.
5. <b>Form hypotheses and test them.</b> Missing index or N+1, a cache stampede, connection pool exhausted, a noisy neighbour, a slow dependency, a recent release.
6. <b>Stabilise first.</b> If a deploy correlates, roll back or turn off the feature flag. Scale out or shed load if saturated.
7. <b>Fix and follow up.</b> Fix the root cause, add an alert that would have caught it earlier, and write a blameless postmortem.
</callout>

## Explain it back

<details>
<summary>1. What do logs, metrics and traces each tell you?</summary>

Logs: what happened in detail. Metrics: how much or how often, over time. Traces: where one request spent its time across services.
</details>

<details>
<summary>2. Why is the average a bad measure of latency?</summary>

A few very slow requests distort it, and it describes no real user. Percentiles like p50 and p99 show typical and worst-case experience.
</details>

<details>
<summary>3. What is a request id used for?</summary>

It tags every log line and every service call for one request, so you can search for the entire story with one id.
</details>

<details>
<summary>4. What are the four golden signals?</summary>

Latency, traffic, errors and saturation.
</details>

<details>
<summary>5. Explain SLI, SLO and error budget with one example.</summary>

SLI: share of requests under 300 ms. SLO: 99.9% of them each month. Error budget: the 0.1% that may be slower, which guides how fast to ship.
</details>

<details>
<summary>6. Why do blameless postmortems matter?</summary>

They focus on how the system allowed the failure, so people report problems honestly and the team fixes causes instead of hiding mistakes.
</details>

## Cheat card

| Word | Plain meaning |
| --- | --- |
| Log | A record of one event |
| Metric | A number measured over time |
| Trace / span | One request's journey / one step in it |
| Request id | A label passed through every service |
| p50 / p95 / p99 | The typical, slow and slowest-1% request |
| Golden signals | Latency, traffic, errors, saturation |
| Saturation | How full a resource is |
| SLI / SLO / SLA | Measure / internal target / customer promise |
| Error budget | Failure the SLO allows |
| Runbook | A page of steps for an alert |
| Alert fatigue | Ignoring alerts because there are too many |
| Postmortem | A blameless written review of an incident |

Next: <b>Module 13</b> turns everything you have learned into a method for any design question.
