<callout icon="" color="blue_bg">
<b>In one line.</b> The scheduler decides which ready task gets the CPU next, and every method trades average waiting time against fairness and a quick first answer.
</callout>

## Five numbers

| Name | Meaning |
| --- | --- |
| Arrival time | When the task enters the ready queue |
| Burst time | How much CPU time it needs |
| Turnaround time | Finish − arrival |
| Waiting time | Turnaround − burst |
| Response time | First time on the CPU − arrival |

Two of these are formulas you will use in every numerical question. Learn them so well that you do not have to think.

<b>Preemptive</b> means the OS can stop a running task. <b>Non-preemptive</b> means a task runs until it finishes or waits.

## First come, first served (FCFS)

A simple queue, non-preemptive. Three tasks arrive at 0, with bursts 24, 3 and 3.

| Order | Waits | Average |
| --- | --- | --- |
| 24, 3, 3 | 0, 24, 27 | 17 |
| 3, 3, 24 | 0, 3, 6 | 3 |

The first order shows the <b>convoy effect</b>: many short tasks behind one long one.

## Shortest job first (SJF)

Pick the smallest burst. If all tasks are present, no other order gives a lower average waiting time.

Bursts 6, 8, 7 and 3 give the order 3, 6, 7, 8. Waits are 0, 3, 9 and 16, so the average is 28 ÷ 4 = <b>7</b>.

The preemptive version is <b>shortest remaining time first (SRTF)</b>.

Two problems:

- You do not know the burst in advance. Systems guess it from earlier bursts, giving more weight to the recent ones.
- Long tasks can <b>starve</b>.

## Round robin

Each task runs for a <b>time quantum</b> and then goes to the back of the queue. This gives a good response time.

Let us do one by hand. A needs 5, B needs 3, C needs 1, all arrive at 0, quantum 2.

| Time | Runs | Left after |
| --- | --- | --- |
| 0 to 2 | A | A 3 |
| 2 to 4 | B | B 1 |
| 4 to 5 | C | done |
| 5 to 7 | A | A 1 |
| 7 to 8 | B | done |
| 8 to 9 | A | done |

| Task | Finish | Turnaround | Waiting |
| --- | --- | --- | --- |
| A | 9 | 9 | 4 |
| B | 8 | 8 | 5 |
| C | 5 | 5 | 4 |

Average waiting is 13 ÷ 3 = 4.33.

The quantum is the whole design:

- Too <b>big</b>: it becomes FCFS.
- Too <b>small</b>: the time goes into context switches.

## Priority scheduling

The most important ready task runs. Two traps:

- <b>Starvation</b>: a low-priority task never runs. Fix: <b>aging</b>, which raises the priority of a task the longer it waits.
- <b>Priority inversion</b>: a high task waits for a lock held by a low task, and a medium task keeps the low one off the CPU. Fix: <b>priority inheritance</b>, so the low task borrows the high priority until it releases the lock. This stopped the Mars Pathfinder software in 1997.

## Multilevel feedback queue

This is the idea closest to real systems.

1. A new task starts in the top queue, with a short quantum.
2. If it uses the whole quantum, it moves down to a queue with a longer quantum.
3. If it gives up the CPU early, because it waits for input, it stays high.
4. From time to time, all tasks move to the top, so nobody starves.

So the system <b>learns</b> which tasks are interactive, without knowing any burst time.

## What Linux does

For normal tasks Linux tries to be <b>fair</b>. The <b>Completely Fair Scheduler (CFS)</b> tracked the <b>virtual runtime</b> of each task and ran the one with the least. A higher priority made the virtual clock run slower, so the task got more time. Since kernel 6.6 the fair scheduler is based on <b>EEVDF</b>, which also gives each task a virtual deadline. Real-time tasks have separate policies.

## Which one, when

| Need | Choose |
| --- | --- |
| Simple batch jobs | FCFS |
| Lowest average wait, bursts known | SJF |
| Interactive use | Round robin or MLFQ |
| Deadlines, control systems | Priority or real-time scheduling |

## Common mistakes

- Taking waiting time as "start − arrival". That is only true without preemption.
- Forgetting that the CPU is <b>idle</b> when no task has arrived yet.
- In round robin, putting a preempted task before a new arrival. The usual rule in exam questions: the new arrival enters the queue first.

## Interview questions

<details>
<summary>What is the difference between preemptive and non-preemptive scheduling?</summary>

In preemptive scheduling the OS can take the CPU away, for example when a time slice ends or a more important task arrives. In non-preemptive scheduling a task keeps the CPU until it finishes or blocks. Preemptive gives better response time but costs more context switches and needs care with shared data.
</details>

<details>
<summary>Why is SJF optimal for average waiting time?</summary>

Moving a short task before a long one reduces the short task's wait by more than it increases the long one's. If you keep swapping like this, you end with the shortest-first order.
</details>

<details>
<summary>How do you choose the quantum in round robin?</summary>

Much bigger than the context switch time, but small enough for a good response. A common guide is that around 80% of CPU bursts should finish inside one quantum.
</details>

<details>
<summary>What is the difference between starvation and deadlock?</summary>

In starvation a task waits because others are always chosen first, while the system still makes progress. In a deadlock, a set of tasks wait for each other and none of them can ever continue.
</details>

## Cheat card

| Method | Preemptive | Good | Bad |
| --- | --- | --- | --- |
| FCFS | No | Simple | Convoy effect |
| SJF | No | Best average wait | Needs a guess, starvation |
| SRTF | Yes | Even lower wait | Starvation |
| Round robin | Yes | Response time | Many switches |
| Priority | Both | Important first | Starvation, fix with aging |
| MLFQ | Yes | Learns, fits most uses | Many settings to tune |
