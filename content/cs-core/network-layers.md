<callout icon="" color="blue_bg">
<b>In one line.</b> Networks are built in layers. Each layer has one job, adds its own header, and trusts the layer below to carry it.
</callout>

## The post office picture

You write a letter and put it in an envelope with a name. The post office puts it in a bag with a city on it. The truck gets a paper with the next stop. Each person opens only their own envelope.

That is <b>encapsulation</b>. Watch it in [Quick Visuals chapter 5](/explainers/cs-core).

## The layers

| OSI layer | Job | Unit | Examples |
| --- | --- | --- | --- |
| 7 Application | What the user wants | Data | HTTP, DNS, SMTP |
| 6 Presentation | Format, encryption | Data | JSON, TLS (roughly) |
| 5 Session | Keep a conversation | Data | Sessions |
| 4 Transport | From app to app | Segment | TCP, UDP, ports |
| 3 Network | From network to network | Packet | IP, routers |
| 2 Data link | To the next device | Frame | Ethernet, Wi-Fi, MAC, switches |
| 1 Physical | Bits on a wire | Bits | Cable, radio |

The real internet uses the <b>TCP/IP model</b> with four layers: Link, Internet, Transport and Application. OSI is a map for talking and learning. TLS does not fit exactly into one OSI layer, so do not fight about it in an interview.

Memory line from 7 to 1: <b>A</b>ll <b>P</b>eople <b>S</b>eem <b>T</b>o <b>N</b>eed <b>D</b>ata <b>P</b>rocessing.

## IP address and MAC address

| | IP | MAC |
| --- | --- | --- |
| Says | Where you are | Which network card |
| Size | 32 bits (v4), 128 bits (v6) | 48 bits |
| Changes when you move | Yes | No (phones may use a random one) |
| Used | From start to end | Only to the next hop |

When a packet crosses three routers, the source and destination <b>IP stay the same</b> (without NAT). The <b>MAC addresses change at every hop</b>.

<b>ARP</b> connects them: "Who has 192.168.1.1? Tell me your MAC." The question goes to everyone in the local network, and the owner answers. The answer is cached.

## Subnets, step by step

`192.168.1.70/26`: what are the network, the broadcast address and the number of hosts?

1. Host bits: 32 − 26 = 6.
2. Block size: 2^6 = 64.
3. Blocks start at 0, 64, 128, 192. And 70 is in the block 64 to 127.
4. Network address: `192.168.1.64`. Broadcast: `192.168.1.127`.
5. Usable hosts: 64 − 2 = <b>62</b>, from .65 to .126.

| Prefix | Addresses | Usable | Mask ends with |
| --- | --- | --- | --- |
| /24 | 256 | 254 | .0 |
| /25 | 128 | 126 | .128 |
| /26 | 64 | 62 | .192 |
| /27 | 32 | 30 | .224 |
| /28 | 16 | 14 | .240 |

Each step makes the network half as big. In AWS, five addresses are reserved in each subnet, not two.

<b>Private ranges</b>: `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`. `127.0.0.1` is your own machine.

## Hub, switch, router

- <b>Hub</b> (layer 1): repeats everything to everyone. Not used any more.
- <b>Switch</b> (layer 2): learns which MAC is behind which port. If it does not know, it sends to all ports once.
- <b>Router</b> (layer 3): connects networks and picks the path by IP.

A router looks for the <b>longest matching prefix</b>. If both `10.0.0.0/8` and `10.1.0.0/16` match, the /16 wins, because it is more exact.

How do routers learn the ways?

- Inside one organisation: <b>OSPF</b>. Each router knows the whole map and runs Dijkstra on it.
- Between organisations: <b>BGP</b>. It shares paths and follows business rules. A wrong BGP message can take a big company off the internet.

## NAT

Your home has one public IP but many devices. The router changes the source address and port, and remembers it:

```text
192.168.1.5:3000  →  49.36.10.2:40001
192.168.1.6:3000  →  49.36.10.2:40002
```

The answer to port 40001 goes back to .5. Nobody outside can start a connection to .5, unless you add port forwarding. That is why two phones need special help (STUN, TURN) for a direct video call.

## DHCP

A new device has no address. It gets one in four steps: <b>Discover, Offer, Request, Acknowledge (DORA)</b>. With the IP it also gets the mask, the gateway and the DNS server. The address is only rented, for a <b>lease time</b>.

## ping and traceroute

- `ping` uses <b>ICMP</b>: "are you there?"
- `traceroute` uses the <b>TTL</b> field. Each router makes TTL smaller by one. At 0, the router throws the packet away and reports back. So with TTL 1, 2, 3 and so on, you find each router on the way.

The TTL also stops packets from going around for ever.

## Interview questions

<details>
<summary>Why do we need both IP and MAC addresses?</summary>

IP addresses are organised by network, so routers can find the way across the world. MAC addresses identify the next device on the local link. IP is the final address, MAC is the next stop.
</details>

<details>
<summary>Your laptop and the server are in different networks. Whose MAC is in the frame?</summary>

The MAC of the default gateway, my router. The destination IP is the server's. The laptop knows the server is outside by comparing addresses with the subnet mask.
</details>

<details>
<summary>What is the difference between a switch and a router?</summary>

A switch works at layer 2 and moves frames by MAC inside one network. A router works at layer 3 and moves packets by IP between networks.
</details>

<details>
<summary>How many usable hosts are in a /27?</summary>

5 host bits give 32 addresses. Minus network and broadcast, that is 30.
</details>

## Cheat card

| Ask | Answer |
| --- | --- |
| Units | Segment, packet, frame, bits |
| Changes per hop | MAC, not IP |
| ARP | IP → MAC in the local network |
| Router picks | Longest matching prefix |
| DHCP steps | Discover, Offer, Request, Ack |
| NAT | Many private addresses, one public |
