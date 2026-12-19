import type { Scene } from "./StepScene";
import { SCENES_A } from "./scenes-a";
import { SCENES_B } from "./scenes-b";
import { SCENES_C } from "./scenes-c";
import { SCENES_D } from "./scenes-d";

/**
 * Every System Design lesson picture, by name. A lesson's markdown places one with
 * <div class="billu-visual" data-name="server-anatomy"></div>.
 */
export const SCENES: Record<string, Scene> = {
  ...SCENES_A,
  ...SCENES_B,
  ...SCENES_C,
  ...SCENES_D,
  "server-anatomy": {
    title: "What a server really is",
    width: 760,
    height: 420,
    boxes: [
      { id: "server", kind: "frame", x: 360, y: 30, w: 380, h: 370, label: "Server", sub: "a computer in a data centre" },
      { id: "you", x: 20, y: 180, w: 130, h: 70, label: "Your browser", sub: "laptop or phone" },
      { id: "net", x: 195, y: 185, w: 120, h: 60, label: "Internet", sub: "the roads" },
      { id: "ip", kind: "sign", x: 450, y: 44, w: 200, h: 32, label: "IP 13.234.10.7" },
      { id: "cpu", x: 380, y: 96, w: 105, h: 52, label: "CPU", sub: "does the work" },
      { id: "ram", x: 497, y: 96, w: 105, h: 52, label: "RAM", sub: "fast, forgets" },
      { id: "disk", x: 614, y: 96, w: 105, h: 52, label: "Disk", sub: "slow, remembers" },
      { id: "nginx", x: 380, y: 182, w: 160, h: 62, label: "Nginx", sub: "door 443" },
      { id: "app", x: 560, y: 182, w: 160, h: 62, label: "Your app (Node)", sub: "door 3000" },
      { id: "pg", x: 380, y: 272, w: 160, h: 62, label: "Postgres", sub: "door 5432" },
      { id: "redis", x: 560, y: 272, w: 160, h: 62, label: "Redis", sub: "door 6379" },
    ],
    phone: {
      width: 400,
      height: 470,
      at: {
        net: [24, 14, 172, 62],
        you: [204, 14, 172, 62],
        server: [10, 104, 380, 352],
        ip: [100, 118, 200, 32],
        cpu: [22, 166, 116, 56],
        ram: [142, 166, 116, 56],
        disk: [262, 166, 116, 56],
        nginx: [22, 246, 174, 66],
        app: [204, 246, 174, 66],
        pg: [22, 332, 174, 66],
        redis: [204, 332, 174, 66],
      },
    },
    lines: [
      ["you", "net"],
      ["net", "nginx"],
    ],
    steps: [
      { text: "This is a server. It is just a computer, with no screen or keyboard, sitting in a data centre and switched on all the time.", focus: ["server"] },
      { text: "It has parts like your laptop: a CPU that does the work, RAM that is fast but forgets when power goes, and a disk that is slow but remembers.", focus: ["cpu", "ram", "disk"] },
      { text: "It has an address on the internet, called an IP address. Like a building's street address, it tells requests where to go.", focus: ["ip"] },
      { text: "Inside, several programs are running at the same time. A running program is called a process. One computer, many processes.", focus: ["nginx", "app", "pg", "redis"] },
      { text: "Each process waits behind a numbered door called a port. The IP finds the building, the port finds the room.", focus: ["nginx", "app", "pg", "redis"] },
      { text: "You open the website. Your request travels over the internet to the IP address and knocks on door 443, the normal door for HTTPS.", focus: ["you", "nginx"], packet: ["you", "net", "nginx"] },
      { text: "Nginx is a receptionist. It does not run your code; it passes the request to your app, waiting on door 3000.", focus: ["nginx", "app"], packet: ["nginx", "app"] },
      { text: "Your app runs your code on the CPU, keeps working data in RAM, and asks Postgres on door 5432 for the saved data.", focus: ["app", "pg", "cpu", "ram"], packet: ["app", "pg", "app"] },
      { text: "The answer goes back the same way to your browser. That whole trip, there and back, is one request.", focus: ["you"], packet: ["app", "nginx", "net", "you"], packetKind: "response" },
      { text: "If your app's process crashes, nothing is waiting behind door 3000. The computer is still on, but the site fails. That is what people mean by \"the server is down\".", broken: ["app"], focus: ["nginx"], packet: ["you", "net", "nginx"] },
    ],
  },
};
