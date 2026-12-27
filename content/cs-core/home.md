<callout icon="" color="blue_bg">
<b>In one line.</b> The four computer science subjects that product companies ask about, in plain words: operating systems, computer networks, DBMS and object-oriented design, each with interview answers you can say aloud and a one-page revision sheet.
</callout>

## Who this is for

You are a student or a working developer who never studied these subjects properly, or studied them only for the exam. In many software interviews, 10 to 30 minutes often go to "tell me the difference between a process and a thread" or "what happens when a page is not in memory". This course gets you ready for that.

## How to use it

1. <b>See</b> the chapter in the [CS Core Quick Visuals](/explainers/cs-core). It takes about 10 minutes and gives you the picture.
2. <b>Learn</b> the lesson here. Every lesson ends with interview questions. Cover the answer, say it aloud, then check.
3. <b>Practise</b> with the quiz: [operating systems](/interview-quiz?topic=os), [networks](/interview-quiz?topic=networks), [databases](/interview-quiz?topic=databases) and [OOP](/interview-quiz?topic=oop).
4. <b>Revise</b> with the revision sheet on the evening before the interview.

## What gets asked, and how deep

| Subject | What is usually asked | Ask yourself |
| --- | --- | --- |
| Operating systems | Processes, threads, locks, deadlock, memory | Can I explain a race condition with an example? |
| Networks | What happens when you open a URL, TCP, DNS, TLS | Can I go down each layer without stopping? |
| DBMS | Indexes, transactions, isolation, SQL queries | Can I say why this query is slow? |
| OOP and design | Four ideas, SOLID, patterns, one small design | Can I design a parking lot in 40 minutes? |

If you have only three evenings: do processes and threads, synchronization, TCP, indexes, transactions and SOLID.

## A two-week plan

| Days | Do this |
| --- | --- |
| 1 to 4 | Operating systems lessons and quiz |
| 5 to 7 | Networks lessons and quiz |
| 8 to 11 | DBMS lessons, and write 10 SQL queries by hand |
| 12 to 13 | OOP lessons, and one full design |
| 14 | All four revision sheets, then a [mock interview](/interview-quiz) |

## How to answer a theory question

Use four steps, in about 40 seconds:

1. Say <b>what it is</b> in one sentence.
2. Say <b>why it exists</b>: which problem it solves.
3. Give <b>one example</b>, from your own work if you can.
4. Say <b>one cost or limit</b>.

Example: "A thread is a path of execution inside a process. It lets one program do several things while sharing memory. For example, a server can handle requests in a pool of threads. The cost is that shared data needs locks."

That last sentence is what makes you sound like an engineer and not like a textbook.
