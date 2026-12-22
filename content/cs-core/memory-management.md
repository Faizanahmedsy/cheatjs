<callout icon="" color="blue_bg">
<b>In one line.</b> Programs use virtual addresses, the hardware translates them page by page, and the OS moves pages between RAM and disk so every program feels it has memory for itself.
</callout>

## Why not use real addresses?

If programs used real RAM addresses, each one would need to know where the others are. One bug could overwrite another program, or the OS.

So each process gets its own <b>virtual address space</b>. The <b>memory management unit (MMU)</b> in the CPU translates each address to a real one. Two programs can both use address 100, and they mean two different places.

This gives four things: isolation, programs bigger than RAM, sharing (one copy of a library for all), and simple loading.

## Paging

Virtual memory is cut into <b>pages</b> and RAM into <b>frames</b> of the same size, usually 4 KB. A <b>page table</b> says which frame holds which page.

An address has two parts:

```text
virtual address  = page number | offset
physical address = frame number | offset     (the offset does not change)
```

### Work one out

Page size 1 KB (1,024 bytes). Page 2 is in frame 5. Where is virtual address 2,100?

- Page number: 2,100 ÷ 1,024 = 2 (whole part).
- Offset: 2,100 − 2 × 1,024 = 52.
- Physical address: 5 × 1,024 + 52 = <b>5,172</b>.

### Size of a page table

32-bit addresses with 4 KB pages: 2^32 ÷ 2^12 = 2^20 pages, about one million. With 4 bytes per entry, that is <b>4 MB for each process</b>. This is why real page tables have <b>several levels</b>: parts of the table that are not used are not stored.

## Fragmentation

- <b>Internal</b>: space wasted <b>inside</b> a given block. You need 5 KB and get two 4 KB pages, so 3 KB is empty.
- <b>External</b>: enough free memory in total, but in small holes <b>between</b> blocks.

Paging has a little internal and no external fragmentation. <b>Segmentation</b> (pieces by meaning: code, stack, heap) has external fragmentation. Fixing external fragmentation by moving blocks together is called <b>compaction</b>.

For memory blocks of different sizes there are simple choices: <b>first fit</b> (first hole that is big enough), <b>best fit</b> (smallest that fits, leaves tiny holes) and <b>worst fit</b> (the biggest).

## The TLB

Reading the page table for every access would make memory twice as slow, or worse. The <b>TLB</b> is a tiny cache of recent translations.

Example with a one-level page table: TLB 1 ns, memory 100 ns, hit rate 90%.

- Hit: 1 + 100 = 101 ns.
- Miss: 1 + 100 (page table) + 100 (data) = 201 ns.
- Average: 0.9 × 101 + 0.1 × 201 = <b>111 ns</b>.

It works because of <b>locality</b>. <b>Temporal</b>: what you used now, you will use again soon. <b>Spatial</b>: you will soon use what is next to it. This is also why walking a 2D array row by row is faster than column by column in C.

## Page fault

Pages are loaded only when needed (<b>demand paging</b>). If the page is not in RAM:

1. The MMU raises a page fault, and the CPU enters the kernel.
2. The OS checks the address. If it is not allowed: segmentation fault, and the program ends.
3. The OS finds a free frame, or throws a page out.
4. It reads the page from disk. The process waits, and another one runs.
5. It updates the page table and runs the same instruction again.

A page fault is a normal event. But a disk is thousands of times slower than RAM, so the rate must be tiny.

## Page replacement

RAM is full. Which page goes?

| Method | Throws out | Remark |
| --- | --- | --- |
| FIFO | The oldest | Can show Belady's anomaly |
| Optimal | The one needed furthest in the future | Impossible, used to compare |
| LRU | The one not used for the longest time | Good, but exact tracking is expensive |
| Clock | Like LRU, with one reference bit | What real systems use |

### Work one out: LRU with 3 frames

Requests: 1, 2, 3, 1, 4, 2

| Request | Frames | Fault? |
| --- | --- | --- |
| 1 | 1 | Yes |
| 2 | 1 2 | Yes |
| 3 | 1 2 3 | Yes |
| 1 | 1 2 3 | No |
| 4 | 1 4 3 | Yes, 2 goes out |
| 2 | 1 4 2 | Yes, 3 goes out |

Five faults.

<b>Belady's anomaly</b>: with FIFO, more frames can give <b>more</b> faults. The requests 1 2 3 4 1 2 5 1 2 3 4 5 give 9 faults with 3 frames and 10 faults with 4. LRU never does this.

If you can code an LRU cache with a hash map and a doubly linked list, say so here. It is the same idea, and a popular coding question.

## Thrashing

If the pages that processes need now (their <b>working sets</b>) do not fit in RAM, the system spends its time moving pages. CPU use falls, and everything is slow.

Fix: run fewer processes, add memory, or stop one. On Linux, the OOM killer ends a process when memory runs out. In a container, going over the memory limit has the same end.

## Stack and heap

| | Stack | Heap |
| --- | --- | --- |
| Holds | Local variables, calls | Objects you create |
| Speed | Very fast: move one pointer | Slower: find free space |
| Freed | When the function returns | By you, or by the garbage collector |
| Typical error | Stack overflow | Memory leak, out of memory |

Stack overflow usually comes from recursion without an end. A memory leak in JavaScript is often a listener, a timer or a growing cache that nobody removes.

## Interview questions

<details>
<summary>What is virtual memory and why do we need it?</summary>

Each process gets its own address space, and the MMU maps it to physical memory page by page. It gives isolation between processes and lets programs use more memory than the machine has.
</details>

<details>
<summary>What happens on a page fault?</summary>

The CPU traps into the kernel. The OS checks that the address is valid, finds a frame, loads the page from disk, updates the page table and restarts the instruction. If the address is not valid, the process gets a segmentation fault.
</details>

<details>
<summary>Paging or segmentation?</summary>

Paging uses equal pieces and has no external fragmentation. Segmentation uses pieces with a meaning and different sizes, which is natural for protection but leaves holes. Modern systems mainly use paging.
</details>

<details>
<summary>Why is LRU not used exactly?</summary>

It would need an update on every memory access. Kernels approximate it with a reference bit that the hardware sets, as in the clock algorithm.
</details>

## Cheat card

| Ask | Answer |
| --- | --- |
| Offset for 4 KB pages | 12 bits |
| MMU | Translates virtual to physical |
| TLB | Cache of translations |
| Paging wastes | A little inside the last page |
| Belady's anomaly | FIFO only: more frames, more faults |
| Thrashing | Working sets do not fit in RAM |
