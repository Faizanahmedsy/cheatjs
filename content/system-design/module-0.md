<callout icon="" color="blue_bg">
<b>In one line.</b> A server is an ordinary computer that stays on, has an address on the internet, and runs programs that wait for requests. Everything else in backend is built on this one idea.
</callout>

## The problem

You are building a small website, and you run it on your laptop with `npm run dev`. It opens at `localhost:3000` and works perfectly. You send that link to a friend on WhatsApp. On their phone, it does not open.

Why? To answer that, you need four words that every backend conversation assumes you already know: <b>server</b>, <b>process</b>, <b>port</b> and <b>IP address</b>. This lesson gives each of them a picture.

## A server is just a computer

There is nothing magic inside a server. It has the same parts as your laptop:

| Part | What it does | Everyday picture |
| --- | --- | --- |
| CPU | Runs the instructions in your code | The cook who does the actual work |
| RAM | Holds what programs are using right now. Very fast, but it is wiped when the power goes | The kitchen counter |
| Disk | Keeps files and data even after a restart. Much slower than RAM | The store room |
| Network card | Sends and receives data over the internet | The front door of the building |
| Operating system | The program that shares all of the above between the other programs | The manager of the kitchen |

So what makes a computer a "server"? Not its hardware. Four habits:

1. <b>It stays on</b>, all day, every day.
2. <b>It has no screen or keyboard.</b> People control it from far away.
3. <b>It lives in a data centre</b>: a big building full of computers, with good power, cooling and internet.
4. <b>It can be reached from the internet</b>, because it has a public address.

Your laptop is missing the last three. That is the first half of why your friend could not open your link.

Step through the picture below. Press Next to move one idea at a time.

<div class="billu-visual" data-name="server-anatomy"></div>

## Process: a program that is running

A <b>program</b> is code sitting on the disk. It does nothing by itself, like a recipe in a book.

A <b>process</b> is that program while it is running: loaded into RAM, using the CPU, doing work. It is the recipe being cooked.

When you type `npm run dev`, you start a process. When you press Ctrl+C, the process ends. The code is still on your disk, but nothing is running any more.

One computer runs many processes at once. Your laptop right now has your browser, VS Code, Spotify and maybe a dev server. A typical web server might run:

- <b>Nginx</b>: a receptionist that receives web traffic first and forwards it
- <b>Your app</b>: the Node or FastAPI backend with your code
- <b>Postgres</b>: the database
- <b>Redis</b>: a fast cache

All four are just processes on the same computer. Later, when things grow, each one moves to its own computer. That move is a big part of system design, and we will see it in Module 4.

<callout icon="" color="yellow_bg">
<b>Why this matters at work.</b> When someone says "restart the service" or "the app crashed", they mean a process. The computer is usually still fine. Only that one running program stopped.
</callout>

## Port: a numbered door

A server can run many processes, but a request from the internet arrives at the computer as a whole. How does the computer know which process it is for?

Every process that wants to receive requests <b>listens on a port</b>: a number from 0 to 65535. Think of the computer as a building and ports as numbered doors. A request says "building X, door 443", and the operating system hands it to whichever process stands behind door 443.

Some door numbers are standard, so everyone knows where to knock:

| Port | Who usually listens there |
| --- | --- |
| 80 | Websites over plain HTTP |
| 443 | Websites over HTTPS (almost every site today) |
| 22 | SSH, the remote keyboard for a server |
| 3000, 5173, 8000 | Dev servers and app backends (just habits, nothing special) |
| 5432 | Postgres |
| 6379 | Redis |

Two rules that explain a lot of confusing errors:

1. <b>Only one process can listen on a port at a time.</b> If you start a second dev server on 3000, you get `EADDRINUSE: address already in use`. The door is taken.
2. <b>If no process listens on a port, the request is refused.</b> You see "connection refused" or "site can't be reached". Nobody answered the door.

So `localhost:3000` means: "on this computer, door 3000". That is the second half of the WhatsApp mystery.

## IP address: the building's address

An <b>IP address</b> is a computer's address on a network, written like `13.234.10.7`. A request needs it to find the right building before it can knock on a door.

Two addresses are worth knowing by heart:

- `127.0.0.1`, also called <b>localhost</b>, always means "this same computer". On your friend's phone, `localhost` means <b>their phone</b>, not your laptop. That is exactly why your link failed: you sent them the address of their own phone.
- <b>Private addresses</b> like `192.168.1.5` work only inside your home or office Wi-Fi. A <b>public address</b> can be reached from anywhere on the internet.

A server in a data centre has a public IP address. Nobody wants to type numbers, so we give it a name like `ustadbillu.in`. Turning that name back into an IP address is called DNS, and it is the start of Module 1.

<callout icon="" color="green_bg">
<b>The WhatsApp mystery, solved.</b> `localhost:3000` means "door 3000 on this same computer". On your friend's phone, that is their own phone, where nothing is listening. To share your app, it has to run on a computer with a public address, behind a door that is open to the internet. That is exactly what deploying does.
</callout>

## Client and server are roles, not machines

"Client" means <b>the one that asks</b>. "Server" means <b>the one that answers</b>. These are roles, not kinds of computer.

- Your browser asking for a page is a client. Vercel's machine answering is a server.
- When you run `npm run dev`, your laptop is a server for your own browser, at the same time.
- Your backend can be a server to the browser and a client to Postgres in the same second, because it asks the database for data.

Once you see it as roles, a big architecture diagram stops being scary: every arrow is just one process asking another process for something.

## The operating system, and why servers run Linux

The operating system shares the CPU, RAM, disk and ports between processes, starts and stops them, and keeps them from touching each other's memory.

Most servers run <b>Linux</b>: it is free, stable, light (no screen or desktop needed), and almost every backend tool is built for it first. If you use Linux or a Mac, most commands you type in the terminal work on servers too.

Since a server has no screen, people control it with <b>SSH</b>: a secure connection that gives you a terminal on the far computer, as if its keyboard were plugged into your laptop.

## Where servers live: the cloud

A data centre is expensive to build. So most companies <b>rent</b> computers from someone who already has data centres: AWS, Google Cloud, Azure.

"The cloud" simply means: <b>someone else's computers, rented by the hour, controlled over the internet.</b> Nothing more mysterious than that.

| Plain words | AWS name |
| --- | --- |
| A rented computer (a server) | EC2 instance |
| One building full of computers | Availability Zone |
| A group of nearby buildings, in one city area | Region (for example `ap-south-1`, Mumbai) |
| The firewall that decides which doors are open to the internet | Security group |
| The public address of a computer | Public IP / Elastic IP |

Hosting services such as Vercel, where Billu Class runs, also rent computers like these. They hide them from you, so you can put websites online for years without seeing a server.

## What "the server is down" can mean

This sentence covers four different problems. Knowing which one you are looking at is half of debugging.

| What broke | What you see | Picture |
| --- | --- | --- |
| The computer is off or unreachable | Request times out, nothing answers at all | The building is closed |
| The process crashed | "Connection refused" or a 502 from Nginx | The room behind the door is empty |
| The door is blocked (firewall, security group) | Request times out | The door is bricked up from outside |
| The process is alive but overloaded | Very slow pages, then timeouts or 503 | The cook has 500 orders and one stove |

## One sentence on deploying

Now you can read deploy jargon. <b>Deploying means: copy the new code onto the server, stop the old process, start a new process with the new code, and check it answers on its port.</b>

When AWS CodeDeploy says "deployment failed on instance 2", it means one of those steps went wrong on the second rented computer: the copy failed, the new process crashed on start, or the health check knocked on the port and nobody answered. Module 10 goes deep on this.

## The interview question

<b>"Your app works on your laptop, but after deploying to a server, the site doesn't open. How would you find the problem?"</b>

A strong answer walks from the outside in, exactly like the picture:

1. <b>Is the computer reachable?</b> Can I SSH into it? If not, the machine or the network is the problem.
2. <b>Is the process running?</b> Check the process list or the service status. If it crashed, read its logs; the reason is usually in the last lines.
3. <b>Is it listening on the right port, and on the right address?</b> A very common bug: the app listens on `127.0.0.1`, which only accepts requests from the same machine. It must listen on `0.0.0.0` to accept requests from outside.
4. <b>Is the door open from outside?</b> Check the firewall or security group allows that port.
5. <b>If there is a receptionist in front</b> (Nginx or a load balancer), is it forwarding to the right port?

Saying "I'd check these in order, from the network inwards" tells the interviewer you have a mental model, not a memorised checklist.

## Try it on your laptop

Five minutes in a terminal turns these words into things you have seen. Use any web project you have. On Windows, use WSL. On a Mac, use `lsof -iTCP -sTCP:LISTEN` instead of `ss -tlnp`.

1. Start your project with `npm run dev`. In another terminal, run `ss -tlnp`. Find the line with `3000`. That is your process listening on its door.
2. Run `ps aux | grep node`. That is your process in the list, with its process ID.
3. Run `curl localhost:3000`. You just acted as a client, without a browser.
4. Start a second copy with `npm run dev` in another terminal. Read the `EADDRINUSE` error: the door is taken.
5. Stop the first server with Ctrl+C, then run `curl localhost:3000` again. You get "connection refused": nobody is behind the door.

## Explain it back

Answer these out loud, in your own words, without looking. If one is hard, reread that section.

- [ ] What is the difference between a program and a process?
- [ ] Why can't two processes listen on the same port?
- [ ] Why did `localhost:3000` fail on your friend's phone?
- [ ] Client and server are roles. Give an example where one process is both.
- [ ] "The server is down." Name three different things that could have broken.
- [ ] In one sentence, what does deploying do?

## Cheat card

| Word | Plain meaning |
| --- | --- |
| Server | A computer that stays on and answers requests |
| Process | A program that is running right now |
| Port | A numbered door; one process per door |
| IP address | A computer's address on a network |
| localhost / 127.0.0.1 | This same computer |
| 0.0.0.0 | "Accept requests on every address this computer has" |
| SSH | A remote keyboard for a server |
| Cloud | Renting someone else's computers |
| EC2 instance | One rented computer on AWS |
| Security group | The firewall deciding which doors are open |
| Deploy | Copy new code, restart the process, check it answers |

<b>Next:</b> Module 1, how a request actually travels from your browser to that IP address: DNS, TCP, HTTP and HTTPS.
