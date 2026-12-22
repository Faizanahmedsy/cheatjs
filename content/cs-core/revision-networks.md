<callout icon="" color="blue_bg">
<b>In one line.</b> All of computer networks on one page for the evening before the interview. Cover the right side and say it aloud.
</callout>

## The layers

| Layer | Unit | Address | Device |
| --- | --- | --- | --- |
| Application | Data | Name, URL | |
| Transport | Segment | Port | |
| Network | Packet | IP | Router |
| Data link | Frame | MAC | Switch |
| Physical | Bits | | Hub, cable |

## Say it in one line

| Term | One line |
| --- | --- |
| ARP | IP → MAC in the local network |
| DHCP | Gives a new device its IP: Discover, Offer, Request, Ack |
| NAT | Many private addresses behind one public address |
| DNS | Name → IP: root, TLD, authoritative |
| TCP | Ordered, reliable stream with a connection |
| UDP | Quick messages without a promise |
| Sliding window | Many segments on the way at once |
| Flow control | Protects the receiver (rwnd) |
| Congestion control | Protects the network (cwnd) |
| TLS | Proves who the server is and encrypts |
| CDN | Copies of files close to the user |
| QUIC | Reliable streams over UDP, used by HTTP/3 |
| BGP | How big networks tell each other the way |

## Differences

| A | B | The difference |
| --- | --- | --- |
| TCP | UDP | Reliable and ordered / quick, no promise |
| IP | MAC | Final address / next stop |
| Switch | Router | Same network / between networks |
| 401 | 403 | Not logged in / not allowed |
| 502 | 504 | Bad answer / too slow |
| HTTP/2 | HTTP/3 | One loss stops all / one loss stops one stream |
| Symmetric | Asymmetric | One key, fast / two keys, slow |
| Recursive | Iterative DNS | "Give me the answer" / "Who knows it?" |

## Open a URL: the chain

DNS → TCP → TLS → HTTP request → CDN or load balancer → app → cache or database → response → DOM and CSSOM → layout → paint

## Numbers

| What | Value |
| --- | --- |
| TCP / UDP header | 20+ / 8 bytes |
| IPv4 / IPv6 / MAC | 32 / 128 / 48 bits |
| /24, /26, /28 usable hosts | 254, 62, 14 |
| Ports | 22 SSH, 53 DNS, 80 HTTP, 443 HTTPS, 5432 PostgreSQL |
| Private ranges | 10/8, 172.16/12, 192.168/16 |

## Lists to know by heart

- <b>Open</b>: SYN, SYN-ACK, ACK
- <b>Close</b>: FIN, ACK, FIN, ACK
- <b>Congestion</b>: slow start, congestion avoidance, fast retransmit, fast recovery
- <b>TLS gives</b>: privacy, integrity, identity
- <b>Idempotent</b>: GET, PUT, DELETE. Not POST

## Ten quick questions

1. What changes at each hop, IP or MAC? <b>MAC.</b>
2. Why three messages and not two? <b>Both start numbers must be confirmed.</b>
3. What do three duplicate ACKs mean? <b>Loss: send again now.</b>
4. Who stays in TIME_WAIT? <b>The side that closed first.</b>
5. Many CLOSE_WAIT? <b>Our app does not close connections.</b>
6. Is the `#fragment` sent to the server? <b>No.</b>
7. Which route does a router choose? <b>The longest matching prefix.</b>
8. How does traceroute work? <b>With TTL 1, 2, 3 and so on.</b>
9. TLS 1.3 handshake? <b>One round trip.</b>
10. More than 65,535 connections on one port? <b>Yes, a connection is four values.</b>

Test yourself: [networks quiz](/interview-quiz?topic=networks).
