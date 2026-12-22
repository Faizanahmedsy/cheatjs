<callout icon="" color="blue_bg">
<b>In one line.</b> A deadlock is a circle of tasks where each one holds something and waits for the next. Break one of four conditions and it cannot happen.
</callout>

## The example to remember

Asha sends money from account 7 to account 3. At the same moment, Ravi sends money from 3 to 7.

| Step | Asha's transfer | Ravi's transfer |
| --- | --- | --- |
| 1 | locks account 7 | locks account 3 |
| 2 | waits for account 3 | waits for account 7 |

Nobody will ever move. There is no error and no high CPU. The requests just hang, and that is how you notice it in production.

## The four conditions

All four must be true at the same time (Coffman conditions):

| Condition | Meaning | Break it by |
| --- | --- | --- |
| Mutual exclusion | Only one can use the resource | Making it shareable, for example read-only data |
| Hold and wait | Keep one, ask for another | Taking all locks at once, or none |
| No preemption | Nobody can take it away | `tryLock` with a timeout, then release and retry |
| Circular wait | A waits for B, and B waits for A | <b>One fixed order for all locks</b> |

The last fix is the one you will use at work.

```java
void transfer(Account from, Account to, int amount) {
  Account first = from.id < to.id ? from : to;    // always the smaller id first
  Account second = from.id < to.id ? to : from;
  synchronized (first) {
    synchronized (second) {
      from.balance -= amount;
      to.balance += amount;
    }
  }
}
```

Now both transfers lock account 3 first. One waits, the other finishes. There is no circle.

## Resource allocation graph

Draw tasks as circles and resources as boxes. An arrow from a resource to a task means "is held by". An arrow from a task to a resource means "wants".

- <b>No cycle</b>: no deadlock.
- <b>Cycle, and one copy of each resource</b>: deadlock.
- <b>Cycle, and several copies</b>: maybe. Someone outside the cycle may release a copy.

## Four ways to handle it

1. <b>Prevention</b>: design so that one condition is impossible. Lock ordering is prevention.
2. <b>Avoidance</b>: before giving a resource, check that the system stays in a <b>safe state</b>. This is the Banker's algorithm.
3. <b>Detection and recovery</b>: let it happen, find the cycle, stop one task. Databases do this.
4. <b>Ignore it</b>: restart if it happens. Most operating systems do this for user programs. It is called the ostrich approach.

## Banker's algorithm, by hand

A <b>safe state</b> means there is some order in which everyone can finish.

One resource type, 10 copies in total:

| Task | Has | Maximum | Still needs |
| --- | --- | --- | --- |
| P1 | 5 | 9 | 4 |
| P2 | 2 | 4 | 2 |
| P3 | 1 | 7 | 6 |

Used: 8. Free: 2.

1. P2 needs 2. We have 2, so it can finish and give back 4. Free: 4.
2. P1 needs 4. It finishes and gives back 9. Free: 9.
3. P3 needs 6. It finishes.

There is a safe order: <b>P2, P1, P3</b>. So this state is safe.

If we gave 1 more to P3 now, free would be 1. P2 still needs 2, so nobody could be sure to finish: <b>unsafe</b>. An unsafe state is not a deadlock yet, but it can become one.

In practice this is rare, because programs do not know their maximum needs in advance.

## Deadlocks in databases

This is where web developers really meet them.

- Two transactions update the same two rows in a different order.
- The database finds the cycle and <b>rolls back one of them</b> with an error, such as PostgreSQL code `40P01`.

What to do:

- Update rows in a fixed order, for example sorted by id.
- Keep transactions short. Do not call another service inside one.
- <b>Retry</b> the transaction when you get this error.
- Add an index on the columns in `WHERE`, so that fewer rows get locked (this matters a lot in MySQL).

## Deadlock, livelock, starvation

| | What happens | Everyday picture |
| --- | --- | --- |
| Deadlock | All wait, nothing moves | Two cars face to face in a narrow street |
| Livelock | All keep reacting, but no progress | Two people step left and right in a corridor |
| Starvation | One waits for ever, others go on | A polite person who never gets on the bus |

A livelock often comes from retries at the same moment. Add a small random delay.

## Interview questions

<details>
<summary>What are the four necessary conditions for a deadlock?</summary>

Mutual exclusion, hold and wait, no preemption and circular wait. All four must hold together, so breaking any one prevents deadlock.
</details>

<details>
<summary>How do you prevent deadlocks in your code?</summary>

I take locks in one global order, keep the locked part small, and use timeouts where I can. In the database I update rows in a fixed order and retry on a deadlock error.
</details>

<details>
<summary>What is the difference between prevention and avoidance?</summary>

Prevention makes one of the four conditions impossible by design. Avoidance allows all of them but checks every request, and refuses it if the state would become unsafe.
</details>

<details>
<summary>Is an unsafe state a deadlock?</summary>

No. It means the system can no longer guarantee that all tasks will finish. If tasks ask for less than their maximum, it may still end well.
</details>

<details>
<summary>A service hangs, and the CPU is low. How do you check for a deadlock?</summary>

Take a thread dump, such as `jstack` for Java, and look for threads that wait for a lock held by each other. For a database, look at the lock views and the deadlock log.
</details>

## Cheat card

| Ask | Answer |
| --- | --- |
| Conditions | Mutual exclusion, hold and wait, no preemption, circular wait |
| Best fix in code | One order for all locks |
| Banker's algorithm | Avoidance, needs the maximum in advance |
| Databases | Detect, roll back a victim, you retry |
| Cycle with one copy each | Always a deadlock |
