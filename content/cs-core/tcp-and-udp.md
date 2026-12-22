<callout icon="" color="blue_bg">
<b>In one line.</b> IP can lose, repeat or mix up packets. TCP repairs that with numbers, answers and windows. UDP leaves it to the app.
</callout>

## TCP or UDP

| | TCP | UDP |
| --- | --- | --- |
| Connection | Yes, with a handshake | No |
| Order | Kept | Not kept |
| Lost data | Sent again | Lost |
| Header | 20 bytes or more | 8 bytes |
| Unit | A stream of bytes | Separate messages |
| Used by | Web, email, SSH, databases | DNS, calls, games, QUIC |

The question behind it: <b>is late data still useful?</b> A late piece of a file is still needed: TCP. A late piece of a video call is useless: UDP.

A small but important point: TCP is a <b>stream</b>. If you send "hello" and "world", the other side may read "helloworld" or "hel" and "loworld". The app must mark where a message ends.

## The three-way handshake

```text
client → server   SYN      seq = 100
server → client   SYN-ACK  seq = 700, ack = 101
client → server   ACK      ack = 701
```

After this, both sides know that both directions work, and both know the other's start number.

<b>Why not two?</b> The server would not know that its number arrived. And an old SYN that arrives late could open a connection that nobody wants.

<b>Why random start numbers?</b> So that an attacker cannot guess them and add false data, and old packets are not mixed with a new connection.

A <b>SYN flood</b> sends many SYNs and never answers, so the server's list of half-open connections fills up. <b>SYN cookies</b> let the server store nothing until the last ACK comes.

## Closing: four messages

Each side closes its own direction: FIN, ACK, then FIN, ACK. In between, one side can still send. This is a <b>half-closed</b> connection.

The side that closes first stays in <b>TIME_WAIT</b> for a short time (60 seconds on Linux). It can then repeat the last ACK if it was lost, and late packets can die. A server that opens and closes thousands of short connections can run out of ports. The fix is to <b>reuse connections</b>: keep-alive and connection pools.

If you see many connections in <b>CLOSE_WAIT</b>, the other side has closed and <b>your app forgot to close</b>. That is a bug in the code.

## How lost data is repaired

- Each byte has a <b>sequence number</b>.
- The ACK says which byte is needed next: "everything before 2,000 is here".
- <b>Three duplicate ACKs</b> → send the missing part at once (<b>fast retransmit</b>).
- <b>No ACK at all</b> → send again after a <b>timeout</b>. The timeout follows the measured round-trip time.

The <b>sliding window</b> lets the sender have many segments on the way without waiting for each answer. Without it, a long line would be almost empty.

### A useful sum

Bandwidth 100 Mbit/s, round-trip time 80 ms. How much data can be on the way?

100,000,000 × 0.08 = 8,000,000 bits = <b>1 MB</b>. This is the <b>bandwidth-delay product</b>. If the window is only 64 KB, you get at most 64 KB per 80 ms, about 6.5 Mbit/s, even on a fast line.

## Flow control and congestion control

These two are mixed up all the time.

| | Flow control | Congestion control |
| --- | --- | --- |
| Protects | The receiver | The network |
| Problem | "My buffer is full" | "The road is full" |
| Tool | Receive window (rwnd), sent in each ACK | Congestion window (cwnd), kept by the sender |

The sender may send the <b>smaller</b> of the two.

How cwnd changes (classic TCP Reno):

1. <b>Slow start</b>: begin small, and double each round trip.
2. <b>Congestion avoidance</b>: after a threshold, add one segment each round trip.
3. Three duplicate ACKs: cut in <b>half</b>, and continue from there.
4. Timeout: back to the beginning.

So every new connection is slow at first. This is another reason to reuse connections.

Linux uses <b>CUBIC</b> by default. <b>BBR</b>, from Google, measures the speed of the path and does not wait for loss.

## Ports and sockets

A port is a number from 0 to 65,535 that finds the right app on a machine.

A TCP connection is identified by <b>four values</b>: source IP, source port, destination IP, destination port. So a server can have hundreds of thousands of connections on the single port 443.

Ports to know: 22 SSH, 25 SMTP, 53 DNS, 80 HTTP, 443 HTTPS, 3306 MySQL, 5432 PostgreSQL, 6379 Redis.

## Interview questions

<details>
<summary>Why does TCP need a three-way handshake?</summary>

Both sides must exchange start sequence numbers and know that the other received them. That takes three messages. With two, the server cannot be sure its number arrived.
</details>

<details>
<summary>What is the difference between flow control and congestion control?</summary>

Flow control stops a fast sender from flooding a slow receiver, using the receive window. Congestion control stops all senders from flooding the network, using the congestion window.
</details>

<details>
<summary>Can you build something reliable on UDP?</summary>

Yes. QUIC does it: numbers, ACKs, retransmission and congestion control in user space, for each stream. HTTP/3 uses it.
</details>

<details>
<summary>Can a server handle more than 65,535 connections on one port?</summary>

Yes. A connection is identified by four values, and the clients have different IPs and ports. The limit is memory and file descriptors.
</details>

<details>
<summary>You see thousands of CLOSE_WAIT connections. What is wrong?</summary>

The other side closed, but our program never called close. It is a connection leak in our code, usually a missing close on an error path.
</details>

## Cheat card

| Ask | Answer |
| --- | --- |
| Open | SYN, SYN-ACK, ACK |
| Close | FIN, ACK, FIN, ACK |
| Lost, seen quickly | Three duplicate ACKs |
| rwnd / cwnd | Receiver / network |
| TIME_WAIT | The side that closed first |
| CLOSE_WAIT piles up | Your app does not close |
