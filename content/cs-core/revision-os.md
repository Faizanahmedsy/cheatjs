<callout icon="" color="blue_bg">
<b>In one line.</b> All of operating systems on one page for the evening before the interview. Cover the right side and say it aloud.
</callout>

## Say it in one line

| Term | One line |
| --- | --- |
| Process | A running program with its own memory |
| Thread | A path of work inside a process. Shares the heap, has its own stack |
| PCB | The OS record of a process: state, registers, memory, files |
| Context switch | Save one task, load another. No useful work |
| System call | Asking the kernel to do something |
| Race condition | The result depends on timing |
| Critical section | Code that touches shared data |
| Mutex | A lock with an owner, one at a time |
| Semaphore | A counter without an owner, N at a time |
| Deadlock | A circle of tasks that wait for each other |
| Starvation | One task waits for ever, others go on |
| Virtual memory | Each process has its own address space, mapped to RAM |
| Page fault | The page is not in RAM, so the OS loads it |
| TLB | A cache of address translations |
| Thrashing | Only moving pages, no work |
| Zombie | Finished, but not collected by the parent |
| Copy-on-write | Share pages until someone writes |
| Inode | File data without the name |

## Differences

| A | B | The difference |
| --- | --- | --- |
| Process | Thread | Own memory / shared memory |
| Concurrency | Parallelism | In progress together / at the same instant |
| Mutex | Binary semaphore | Owner / no owner |
| Spinlock | Mutex | Keeps checking / sleeps |
| Paging | Segmentation | Equal pieces / pieces by meaning |
| Internal | External fragmentation | Waste inside a block / holes between blocks |
| Preemptive | Non-preemptive | OS can take the CPU / task gives it back |
| Prevention | Avoidance | Break a condition / check each request |
| Hard link | Soft link | Same inode / a path to a name |

## Formulas

- Turnaround = finish − arrival
- Waiting = turnaround − burst
- Response = first run − arrival
- Physical address = frame × page size + offset
- Average memory time = hit rate × (TLB + memory) + miss rate × (TLB + 2 × memory), with a one-level table
- n forks in a row → 2 to the power n processes

## Lists to know by heart

- <b>Deadlock</b>: mutual exclusion, hold and wait, no preemption, circular wait
- <b>Critical section</b>: mutual exclusion, progress, bounded waiting
- <b>States</b>: new, ready, running, waiting, terminated
- <b>IPC</b>: pipe, message queue, shared memory, socket, signal
- <b>Scheduling</b>: FCFS, SJF, SRTF, round robin, priority, MLFQ
- <b>Page replacement</b>: FIFO, optimal, LRU, clock

## Ten quick questions

1. After waiting, does a process go to running? <b>No, to ready.</b>
2. Fix for starvation? <b>Aging.</b>
3. Fix for priority inversion? <b>Priority inheritance.</b>
4. Best fix for deadlock in code? <b>Same lock order everywhere.</b>
5. Which method shows Belady's anomaly? <b>FIFO.</b>
6. Offset bits for a 4 KB page? <b>12.</b>
7. Fastest IPC? <b>Shared memory.</b>
8. Why `while` and not `if` around `wait()`? <b>Spurious wakeups.</b>
9. How does one thread serve 10,000 connections? <b>epoll and an event loop.</b>
10. Is a page fault an error? <b>No, unless the address is not valid.</b>

Test yourself: [operating systems quiz](/interview-quiz?topic=os).
