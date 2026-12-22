<callout icon="" color="blue_bg">
<b>In one line.</b> When threads share data, the result can depend on timing. Locks, semaphores and condition variables put the steps back in a safe order.
</callout>

## A bug that hides

Two threads add 50 to a balance of 100.

| Step | Thread 1 | Thread 2 | Balance |
| --- | --- | --- | --- |
| 1 | reads 100 | | 100 |
| 2 | | reads 100 | 100 |
| 3 | writes 150 | | 150 |
| 4 | | writes 150 | 150 |

It should be 200. The line `balance = balance + 50` looks like one step, but the CPU does three: read, add, write.

This is a <b>race condition</b>: the result depends on who runs when. It may pass 10,000 tests and fail on sale day.

## The critical section

The code that touches shared data is the <b>critical section</b>. A correct solution needs three things:

1. <b>Mutual exclusion</b>: only one thread inside.
2. <b>Progress</b>: if nobody is inside, someone who wants to enter can.
3. <b>Bounded waiting</b>: nobody waits for ever.

## The tools

### Atomic operations

The CPU can do some small actions in one step that nobody can interrupt, such as <b>compare-and-swap (CAS)</b>: "if the value is still 100, make it 150". If it is not, try again. Counters such as `AtomicInteger` use this. There is no lock and no sleeping.

### Mutex

A lock with an <b>owner</b>. The thread that locks must unlock. Others sleep.

```java
private final ReentrantLock lock = new ReentrantLock();

void deposit(int amount) {
  lock.lock();
  try {
    balance = balance + amount;
  } finally {
    lock.unlock();   // also runs after an exception
  }
}
```

### Spinlock

A lock where the waiting thread keeps checking in a loop. It is good when the wait is shorter than two context switches and there are several cores. It is bad for long waits, because it burns CPU.

### Semaphore

A <b>counter</b>. `wait()` takes one, and blocks at zero. `signal()` gives one back.

- <b>Counting semaphore</b>: allow at most N at once, such as 10 downloads.
- <b>Binary semaphore</b>: 0 or 1, often used for "it is ready".

### Mutex or semaphore?

| | Mutex | Semaphore |
| --- | --- | --- |
| It is | A lock | A counter |
| Owner | Yes, only the owner unlocks | No, any thread can signal |
| Lets in | One | N |
| Main use | Protect data | Limit or signal |

If you remember one thing: <b>a binary semaphore is not a mutex, because it has no owner</b>.

### Condition variable and monitor

Sometimes a thread must wait until something is <b>true</b>, such as "the queue is not empty". A condition variable lets it sleep and release the lock at the same time.

```java
synchronized (queue) {
  while (queue.isEmpty()) {   // while, not if
    queue.wait();             // releases the lock and sleeps
  }
  item = queue.remove();
}
```

Always use `while`. A thread can wake up without a reason (<b>spurious wakeup</b>), or another thread can take the item first.

A <b>monitor</b> is an object that joins data, a lock and its conditions. Java's `synchronized` works this way.

## Three classic problems

### Producer and consumer

One side puts items in a buffer of size N, the other takes them.

```text
empty = N, full = 0, mutex = 1

producer:            consumer:
  wait(empty)          wait(full)
  wait(mutex)          wait(mutex)
  add item             take item
  signal(mutex)        signal(mutex)
  signal(full)         signal(empty)
```

Order matters. If the producer takes the mutex first and the buffer is full, it sleeps while holding the lock, the consumer can never enter, and both wait for ever.

In real code, use a ready-made blocking queue.

### Readers and writers

Many can read together, but a writer must be alone. A <b>read-write lock</b> does this. If readers always win, a writer can starve, so many libraries let a waiting writer go before new readers.

### Dining philosophers

Five people, five forks, and each needs two. If all take the left fork first, everybody waits. Fixes: one person takes the right fork first, or only four may sit down, or take both forks at once or none.

## Where you meet this in web work

- <b>JavaScript</b> runs one piece of code at a time, so simple variables are safe. But a race is still possible across an `await`: read from the database, await, write back an old value.
- <b>Two servers</b> cannot share a mutex. Use a database transaction, a unique constraint, or an atomic update such as `UPDATE stock SET qty = qty - 1 WHERE id = 7 AND qty > 0`.
- <b>A double click on Pay</b> is a race too. Fix it with an idempotency key.

## Common mistakes

- Locking around a slow network call. Everyone waits for that network.
- Locking the write but not the read.
- Two different locks for the same data.
- `volatile` in Java makes changes <b>visible</b>, but `count++` is still not atomic.

## Interview questions

<details>
<summary>What is a race condition? Give an example.</summary>

Two threads use the same data at the same time, at least one writes, and the result depends on timing. Example: two deposits read the same balance and one update is lost. Fix it with a lock, an atomic operation or a database transaction.
</details>

<details>
<summary>What is the difference between a mutex and a semaphore?</summary>

A mutex is a lock with an owner that lets one thread in. A semaphore is a counter without an owner that lets N in, or signals between threads.
</details>

<details>
<summary>When is a spinlock better than a mutex?</summary>

When the critical section is very short and there are several cores. Then spinning for a moment costs less than sleeping and waking.
</details>

<details>
<summary>Node.js has one thread. Can it have race conditions?</summary>

Yes, between awaits. Two requests can both read stock = 1, wait, and both sell it. The fix is an atomic update or a transaction in the database.
</details>

## Cheat card

| Need | Use |
| --- | --- |
| Protect data | Mutex |
| At most N at once | Counting semaphore |
| Wait until something is true | Condition variable, in a `while` loop |
| One counter | Atomic operation |
| Many readers, few writers | Read-write lock |
| Several servers | Database transaction or atomic update |
