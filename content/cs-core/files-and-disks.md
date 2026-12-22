<callout icon="" color="blue_bg">
<b>In one line.</b> A file system turns a disk full of numbered blocks into names and folders, and the kernel hides how slow the disk is with caching and clever waiting.
</callout>

## Inode: the file without its name

On Linux, each file has an <b>inode</b>. It holds the size, owner, permissions, times and the places of the data blocks. It does <b>not</b> hold the name.

A <b>folder</b> is a small table: name → inode number.

This explains many things:

- Renaming a big file inside one disk is instant. Only the table changes.
- A disk can have free space and still refuse new files, because the inodes are used up. Check with `df -i`.

## Hard link and soft link

| | Hard link | Soft (symbolic) link |
| --- | --- | --- |
| It is | Another name for the same inode | A small file that holds a path |
| If the original name is deleted | The data stays | The link is broken |
| Across disks | No | Yes |
| To a folder | Normally no | Yes |

The data is removed only when the <b>last</b> name is gone and no process has the file open. That is why deleting a huge log file may free no space until you restart the program that writes it.

## How blocks are placed

- <b>Contiguous</b>: all blocks together. Fast to read, but files are hard to grow.
- <b>Linked</b>: each block points to the next. Easy to grow, slow to jump into the middle.
- <b>Indexed</b>: a list of all blocks in one place, like an inode. Good for both.

Modern file systems such as ext4 store <b>extents</b>: "from block 1000, 200 blocks". This is short and fast.

## File descriptor

When you open a file, the kernel gives your process a small number. That is the <b>file descriptor</b>. 0 is input, 1 is output, 2 is errors. Sockets are file descriptors too.

"Too many open files" means your process reached its limit. Usually the reason is a leak: connections or files that are opened and never closed.

## The page cache

When you read a file, Linux keeps it in free RAM. The second read is much faster. When you write, the data goes to this cache first and reaches the disk a little later.

So after `write()` returns, a power cut can still lose the data. `fsync()` forces it to the disk. Databases call `fsync` on their log for each commit, and that is where a big part of the commit time goes.

A <b>journal</b> protects the file system itself: the change is written to a log first, so after a crash the structure can be repaired quickly. Databases use the same idea, see [transactions](/cs-core/transactions).

## Five ways to wait for input and output

This topic connects the OS to backend work, so it is asked a lot.

| Way | What happens |
| --- | --- |
| Blocking | The thread sleeps until the data is there |
| Non-blocking | The call returns at once: "not ready". You ask again |
| Multiplexing | One call, `epoll`, watches thousands of sockets and tells you which are ready |
| Signal | The kernel sends a signal when ready. Rare |
| Asynchronous | The kernel does everything and tells you when it is finished. `io_uring` on Linux |

One thread per connection does not work well for 10,000 connections. <b>epoll</b> lets one thread serve them all. Nginx, Redis and Node.js are built on this idea.

`select` and `poll` check the whole list each time, O(n). `epoll` returns only the ready ones.

## Disk scheduling

On a spinning disk, the head must move, so order matters:

| Method | Idea |
| --- | --- |
| FCFS | In order of arrival |
| SSTF | The nearest one first. Far ones can starve |
| SCAN | Move like a lift: up, then down |
| C-SCAN | One direction, then jump back. More even waiting |

On an SSD nothing moves, so this matters little. SSDs have another problem: they must erase a whole block before writing again, so the controller spreads writes around (<b>wear levelling</b>).

## RAID in four lines

| Level | Idea | Can lose |
| --- | --- | --- |
| 0 | Split data over disks, fast | 0 disks |
| 1 | Mirror | 1 of 2 |
| 5 | Split with parity | 1 disk |
| 10 | Mirror, then split | 1 in each pair |

RAID is <b>not a backup</b>. If you delete a file, it is deleted on all disks.

## Interview questions

<details>
<summary>What is an inode?</summary>

A structure with the metadata of a file and the location of its blocks: size, owner, permissions and times. The name is not inside. It is in the folder, which maps names to inode numbers.
</details>

<details>
<summary>Disk is full, you delete a 50 GB log, and it is still full. Why?</summary>

A process still has the file open, so the inode is alive. Find it with `lsof | grep deleted`, then restart the process or make it reopen the log.
</details>

<details>
<summary>How can one Node.js thread handle thousands of connections?</summary>

It does not wait for any single one. The event loop uses epoll to watch all sockets and runs the callback of those that are ready. Most connections are idle at any moment.
</details>

<details>
<summary>Is the data safe when write() returns?</summary>

Not always. It may be only in the page cache. `fsync` makes sure it reached the disk.
</details>

## Cheat card

| Ask | Answer |
| --- | --- |
| Where is the file name? | In the folder, not in the inode |
| Hard link | Same inode, another name |
| Safe on disk | After `fsync` |
| Many connections, one thread | `epoll` |
| Too many open files | File descriptor limit, often a leak |
