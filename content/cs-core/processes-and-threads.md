<callout icon="" color="blue_bg">
<b>In one line.</b> A process is a running program with its own memory. A thread is one path of work inside it. Threads share memory, so they are fast and also dangerous.
</callout>

## The picture first

Think of a restaurant. The recipe book is the <b>program</b>. A kitchen where someone is cooking from that book is a <b>process</b>. The cooks in that kitchen are <b>threads</b>: they share the fridge and the stove, but each one remembers their own step.

Watch it move in [Quick Visuals chapter 1](/explainers/cs-core).

## What a process has

Each process has its own <b>address space</b> with four parts:

| Part | Holds | Grows? |
| --- | --- | --- |
| Code (text) | The machine instructions, read-only | No |
| Data | Global and static variables | No |
| Heap | Memory you ask for: `malloc`, `new`, JS objects | Up, while running |
| Stack | Function calls, local variables, return addresses | Down, with each call |

The operating system keeps a <b>process control block (PCB)</b> for each process. It holds the process ID, the state, the saved registers and program counter, memory information, open files and the priority.

## What threads share

| Shared by all threads | Private to each thread |
| --- | --- |
| Code | Stack |
| Global data | Registers |
| Heap | Program counter |
| Open files | Thread ID, thread-local data |

This table is the most asked question in OS rounds. A quick way to remember it: <b>share the heap, keep your own stack</b>.

## Process or thread: which one?

| | Process | Thread |
| --- | --- | --- |
| Memory | Separate | Shared |
| Creation and switch | Slower | Faster |
| Communication | IPC: pipe, socket, shared memory | Just read the same variable |
| A crash | Usually hurts only itself | Can end the whole process |
| Use it when | You need safety and isolation | You need speed and shared data |

Chrome puts sites in separate processes, so one bad page does not break the others. A Java web server uses many threads, so each request can share caches and connection pools.

## The states of a process

New → Ready → Running → Terminated, with a side trip to Waiting.

- <b>Ready</b>: has everything except a CPU.
- <b>Running</b>: on a CPU now.
- <b>Waiting</b> (blocked): needs something that is not ready, such as data from a disk or the network.

Two moves people get wrong:

- When the time slice ends, a running process goes to <b>ready</b>, not to waiting.
- When the disk answers, a waiting process goes to <b>ready</b>, not to running. The scheduler picks it later.

## Context switch

To run another task, the OS saves the registers of the current one and loads those of the next. No useful work is done during this time.

A switch between two <b>processes</b> costs more than a switch between two <b>threads</b> of one process. The address space changes, so the cached address translations (the TLB) may be lost and the CPU caches hold the wrong data.

This is why "just add more threads" stops helping. With 1,000 busy threads on 8 cores, a lot of time goes into switching.

## fork and exec

On Linux, `fork()` creates a copy of the current process. It returns <b>twice</b>: 0 in the child, and the child's ID in the parent. `exec()` replaces the current program with another one. A shell does both: fork, then exec in the child.

```c
#include <stdio.h>
#include <unistd.h>

int main() {
  fork();
  fork();
  printf("hi\n");   // printed 4 times
  return 0;
}
```

Each `fork` doubles the number of processes, so n forks in a row give 2 to the power n. Here 2 × 2 = 4.

Copying all memory would be slow, so Linux uses <b>copy-on-write</b>: both processes share the same pages until one of them writes.

## Zombie and orphan

- <b>Zombie</b>: has finished, but the parent has not called `wait()` to read its exit status. It uses no memory except its entry in the process table. Thousands of zombies can fill that table.
- <b>Orphan</b>: the parent ended first. It is adopted by `init` (process 1) or a similar process, which will collect it.

## User threads and kernel threads

<b>Kernel threads</b> are known to the OS, so they can run on different cores. <b>User threads</b> (green threads, coroutines) are managed by a library or a language runtime. They are very cheap, but if one makes a blocking system call in a simple design, all of them stop.

Modern runtimes mix both. Go runs many goroutines on a few kernel threads. Java 21 has virtual threads that work in a similar way.

## Where Node.js fits

Your JavaScript runs on <b>one</b> thread with an event loop. File work and some crypto run in a small pool of threads inside libuv, 4 by default. Network calls use the OS and do not need a thread each.

So Node is great when requests mostly <b>wait</b>, and poor when they <b>compute</b>. For heavy computing use worker threads or a separate service.

## Common mistakes

- Saying "threads have their own heap". They share it.
- Mixing up <b>concurrency</b> (many tasks in progress, maybe on one core) and <b>parallelism</b> (many tasks at the same instant, on several cores).
- Saying a context switch and a mode switch are the same. A system call enters the kernel, but it may return to the same process.

## Interview questions

<details>
<summary>What is the difference between a process and a thread?</summary>

A process has its own address space. A thread is a unit of execution inside a process and shares its code, data, heap and files, but has its own stack and registers. Threads are cheaper to create and switch, but one bad thread can break the whole process.
</details>

<details>
<summary>Why does each thread need its own stack?</summary>

Each thread is in the middle of different function calls with different local variables and return addresses. If they shared one stack, they would overwrite each other's calls.
</details>

<details>
<summary>When would you choose processes over threads?</summary>

When isolation matters: running untrusted code, protecting the rest from a crash or a memory leak, or getting around a runtime lock such as the classic Python GIL.
</details>

<details>
<summary>How many threads should a thread pool have?</summary>

For CPU-heavy work, about the number of cores. For work that mostly waits, more: a common starting point is cores × (1 + wait time ÷ compute time). Then measure.
</details>

<details>
<summary>How can processes communicate?</summary>

Pipes, message queues, shared memory, sockets and signals. Shared memory is the fastest because the kernel does not copy the data, but it needs a semaphore or mutex.
</details>

## Cheat card

| Ask | Answer |
| --- | --- |
| Shared by threads | Code, data, heap, files |
| Private to a thread | Stack, registers, program counter |
| After waiting | Ready, never straight to running |
| n forks in a row | 2 to the power n processes |
| Zombie | Finished, not collected by the parent |
| Costly part of a process switch | New address space, cold TLB and caches |
