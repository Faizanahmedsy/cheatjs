<callout icon="" color="blue_bg">
<b>In one line.</b> If something is slow or can fail and the user does not need the result right now, write it down on a queue and let a worker do it later. This keeps pages fast and lets failures be retried safely, as long as the work is idempotent.
</callout>

## The problem

When a student finishes a course, Billu Class does four things inside the same request: saves the progress, generates a PDF certificate (3 seconds), uploads it, and sends an email through an outside provider (2 seconds). The student stares at a spinner for 8 seconds. Last week the email provider was slow, so the request failed after the progress had already been saved, and the student saw an error for something that had half worked.

The student only needs "done, we will email you". The rest can happen without anyone watching.

## Sync and async

<b>Synchronous</b> means "do it now, and make the caller wait for the result". <b>Asynchronous</b> means "note that it needs doing, reply straight away, and do it in the background".

A restaurant shows the difference. In a sync kitchen, the waiter stands at the stove until your dish is ready. In an async kitchen, the waiter writes an order slip, pins it to the board, and goes back to the tables. The cook picks up slips one by one.

## The message queue

A <b>message queue</b> is that order board. Three parts:

- <b>Producer</b>: the code that adds a job, such as the request handler. It writes the message and moves on.
- <b>Queue</b>: the board. It stores messages safely until someone takes them.
- <b>Consumer (worker)</b>: a separate program that takes a message, does the work, and tells the queue it is done.

<div class="billu-visual" data-name="queue-worker"></div>

What you gain:

| Benefit | Why |
| --- | --- |
| Fast responses | The request only drops a small message |
| Failures are contained | If the email provider is down, the job waits and retries; the student is not affected |
| Smoothing spikes | A burst of 10,000 jobs queues up and is worked off steadily instead of crashing the server |
| Independent scaling | Add more workers when the queue grows, without touching the web servers |

What you pay: the result is not immediate, so the UI needs a "processing" state, and there are more parts to run and monitor.

## What if a job fails or runs twice

Real systems break in the middle of things. A worker takes a message, sends the email, then crashes before telling the queue "done". What should the queue do? It cannot know whether the email went out.

### Delivery guarantees

| Guarantee | Meaning | Problem |
| --- | --- | --- |
| At most once | Delivered zero or one times | A job can be lost |
| At least once | Delivered one or more times | A job can run twice |
| Exactly once | Delivered exactly one time | Very hard in practice; usually it is at-least-once plus careful handling |

Most queues, including SQS, give <b>at least once</b>. The mechanism is the <b>visibility timeout</b>: when a worker takes a message, the queue hides it for, say, 30 seconds. If the worker confirms (acknowledges) it in time, the message is deleted. If not, the message reappears and another worker gets it. That is how nothing is lost, and also why a job can run twice.

### Idempotency: the answer to duplicates

Since a job may run twice, make running it twice harmless. That is <b>idempotency</b>, the word from Module 1. A common way:

1. Give each job a unique id (for example `certificate-email:user42:course7`).
2. Before doing the work, check whether that id was already done. If yes, skip.
3. Record the id when finished.

Without this, students get the certificate email twice, or are charged twice. This one habit is what interviewers mean when they say "make the consumer idempotent".

### Retries and the dead letter queue

When a job fails, retry it, ideally with growing delays (Module 9 covers backoff). But some jobs will never succeed, such as a message with bad data. After a set number of attempts, move it to a <b>dead letter queue</b> (DLQ), a side box for failed messages. A person or tool inspects it later. A growing DLQ is a clear alarm that something is wrong.

## Events and pub/sub

A queue has one consumer group per message: one worker takes each job. Sometimes many different things should react to the same fact. When a student finishes a course, you may want to send an email, update analytics, update the leaderboard and unlock the next course.

<b>Publish and subscribe (pub/sub)</b> handles that. The producer publishes one <b>event</b> ("course.completed") to a <b>topic</b>. Everyone subscribed gets their own copy. The producer does not know or care who listens, so adding a new reaction means adding a listener, not changing the checkout code. Spreading one event to many is called <b>fan-out</b>.

<div class="billu-visual" data-name="pub-sub"></div>

| | Queue | Topic (pub/sub) |
| --- | --- | --- |
| Each message is handled by | One worker | Every subscriber |
| Used for | Distributing work | Announcing that something happened |
| AWS | SQS | SNS or EventBridge |

A common combination: publish to an SNS topic, and have several SQS queues subscribed, one per interested service. Each service then gets its own queue, retries and DLQ.

## Event streaming (Kafka-style)

A normal queue deletes a message once it is handled. An <b>event stream</b> (Kafka, AWS Kinesis) is more like a long, ordered log that keeps events for days. Consumers read at their own pace and can <b>replay</b> from any point. It suits very high volumes, analytics pipelines and rebuilding data. For interviews: use a queue to hand out tasks, use a stream when you need ordering, replay, or many consumers reading the same history.

## Scheduled jobs

Some work is triggered by time, not by a user: nightly reports, expiring trials, weekly emails. This is a <b>cron job</b> (a schedule like "every day at 2 a.m."). Run it so that only one copy fires: with several servers, a naive cron runs on all of them. Managed schedulers (EventBridge Scheduler) solve this.

## Workers or serverless functions

A worker can be a program that runs all the time and polls the queue, or a Lambda function triggered by each message. Always-on workers suit steady, heavy work. Lambda suits bursty, short jobs, with no servers to manage.

## Backpressure

If messages arrive faster than workers process them, the queue grows. A bit is fine; a queue that keeps growing means you are falling behind. The usual response is to scale workers based on <b>queue length</b>, and to put a limit on the producer side so the system does not accept more than it can ever finish. Queue length and age of the oldest message are the two numbers to watch.

## The AWS names

| In plain words | AWS service | What you will hear |
| --- | --- | --- |
| A message queue | SQS | "Push it to the queue" |
| Publish to many listeners | SNS | "Publish to the topic" |
| An event bus with routing rules | EventBridge | "An EventBridge rule triggers the Lambda" |
| Streaming log | Kinesis, MSK (managed Kafka) | "The clickstream goes through Kinesis" |
| Code that runs per message | Lambda | "A Lambda consumes the queue" |
| Chaining steps with retries | Step Functions | One line: "an orchestrated workflow" |

## What you'll hear at work

| Someone says | It means |
| --- | --- |
| "Push it to the queue." | Do not do it in the request; add a message for a worker. |
| "The DLQ is filling up." | Jobs keep failing after all retries. Something is broken. |
| "Make the consumer idempotent." | Running the same message twice must not cause harm. |
| "Publish an event." | Announce that something happened; interested services will react. |
| "The worker is lagging." | The queue has more messages than workers can handle. |
| "It's at-least-once." | Duplicates are possible, so plan for them. |

## The interview question

<callout icon="" color="green_bg">
<b>Model answer: "Design a notification system that sends email, SMS and push notifications."</b>

1. <b>Requirements.</b> Which channels, how many per day, are some urgent (login codes) and some bulk (newsletters), must users be able to opt out, and is delivery guaranteed?
2. <b>Entry point.</b> Other services call a Notification API with "user, template, data". It validates, checks the user's preferences, and puts a message on a queue. It replies immediately.
3. <b>One queue per channel.</b> Email, SMS and push each get their own queue and workers, so a slow SMS provider cannot block email. Separate high-priority and bulk queues.
4. <b>Workers</b> render the template, call the provider (SES, an SMS gateway, push service) and record the result.
5. <b>Reliability.</b> At-least-once delivery with retries and backoff, idempotency keys so users never get duplicates, a dead letter queue for repeated failures, and alerts on queue age.
6. <b>Protection.</b> Per-user rate limits (so one bug cannot spam a user) and provider rate limits (Module 9).
7. <b>Data.</b> Store notification status for support questions ("did my code go out?"), and keep user preferences in a database, cached.
8. <b>Trade-offs.</b> Delivery is asynchronous and may be delayed; exactly-once is not promised. Say how you handle duplicates instead.
</callout>

## Try it yourself

No tools. Take a product you know, such as FieldTrack 360 or Intelliwealth. List five actions that happen inside a single request today, and mark which ones should instead go to a queue. A good test: "does the user need the result before the page loads, and can it be retried safely?"

## Explain it back

<details>
<summary>1. What is the difference between sync and async work?</summary>

Sync makes the caller wait for the result. Async records the work, replies at once, and does it in the background.
</details>

<details>
<summary>2. Why can a message be delivered twice?</summary>

If a worker takes it and dies before acknowledging, the visibility timeout expires and the message reappears for another worker. Queues choose this over losing messages.
</details>

<details>
<summary>3. What is idempotency and how do you achieve it for a job?</summary>

Doing it twice has the same effect as once. Give each job a unique id, check it before working, and record it when done.
</details>

<details>
<summary>4. What is a dead letter queue?</summary>

A side queue for messages that failed too many times, kept for inspection instead of retrying forever.
</details>

<details>
<summary>5. When would you use pub/sub instead of a queue?</summary>

When one event should trigger several independent reactions. A queue gives each message to one worker; a topic gives a copy to every subscriber.
</details>

<details>
<summary>6. What do you watch to know a queue system is healthy?</summary>

Queue length, the age of the oldest message, the failure rate, and the DLQ size.
</details>

## Cheat card

| Word | Plain meaning |
| --- | --- |
| Producer | Adds a message |
| Consumer / worker | Takes and handles messages |
| Queue | A safe waiting line of messages |
| Ack | "I finished it", so delete the message |
| Visibility timeout | How long a taken message is hidden before reappearing |
| At-least-once | Never lost, maybe duplicated |
| Idempotent | Safe to run twice |
| DLQ | Where repeatedly failing messages go |
| Pub/sub | One event, many listeners |
| Fan-out | Spreading one event to many consumers |
| Stream | An ordered, replayable log of events |
| Backpressure | Producers outpace consumers |
| Cron | A job triggered by the clock |

Next: <b>Module 7</b> takes on files, including how to upload a 200 GB file.
