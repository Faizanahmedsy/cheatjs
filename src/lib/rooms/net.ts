/**
 * The connections of a quiz room, over WebRTC. Everyone connects straight to the host's browser.
 * PeerJS's free server only introduces the browsers to each other; the quiz itself does not pass through it.
 */
import type { DataConnection, Peer, PeerOptions } from "peerjs";
import { again, hostId, join, leave, next, pick, remove, reveal, start, viewFor, type FullQuestion, type Room, type RoomView } from "./state";

export type Status = "connecting" | "open" | "lost" | "missing" | "full" | "removed" | "closed" | "taken" | "unsupported";

export interface RoomClient {
  pick(ids: string[]): void;
  reveal(): void;
  /** Leaves for good. */
  close(): void;
}

export interface HostClient extends RoomClient {
  start(questions: FullQuestion[]): void;
  next(): void;
  again(): void;
  remove(id: string): void;
  /** Stops here but keeps the room: the others wait until this tab opens it again. */
  pause(): void;
}

export interface Listener {
  view(view: RoomView): void;
  status(status: Status): void;
}

export interface NetOptions {
  makePeer?: (id: string | undefined, options?: PeerOptions) => Promise<Peer>;
  /** Called with the room after each change, so that a reload can bring it back. */
  save?: (room: Room | null) => void;
  beat?: number;
}

const defaultPeer = async (id: string | undefined, options?: PeerOptions) => {
  const { Peer } = await import("peerjs");
  return id ? new Peer(id, options) : new Peer(options as PeerOptions);
};

const PREFIX = "billu-class-room-";
const BEAT = 5000;
/** The biggest message a guest may send. A name and an answer are far smaller. */
const MAX_IN = 2000;

type FromGuest = { t: "hi"; key: string; name: string } | { t: "pick"; q: number; ids: string[] } | { t: "reveal"; q: number } | { t: "pong" } | { t: "bye" };
type FromHost = { t: "view"; view: RoomView } | { t: "refused"; why: "full" | "removed" } | { t: "closed" } | { t: "ping" };

function read<T>(data: unknown, max: number): T | null {
  if (typeof data !== "string" || data.length > max) return null;
  try {
    const m = JSON.parse(data);
    return m && typeof m === "object" ? (m as T) : null;
  } catch {
    return null;
  }
}

const say = (conn: DataConnection, message: FromGuest | FromHost) => {
  if (conn.open) void conn.send(JSON.stringify(message));
};

export function openRoom(first: Room, on: Listener, { makePeer = defaultPeer, save, beat = BEAT }: NetOptions = {}): HostClient {
  let room = first;
  let peer: Peer | null = null;
  let closed = false;
  let retry: ReturnType<typeof setTimeout> | undefined;
  let tries = 0;
  const me = hostId(room);
  /** One live connection per person. */
  const lines = new Map<string, DataConnection>();
  const heard = new Map<DataConnection, number>();

  const change = (to: Room) => {
    if (closed || to === room) return;
    room = to;
    save?.(room);
    on.view(viewFor(room, me));
    for (const [id, conn] of lines) say(conn, { t: "view", view: viewFor(room, id) });
  };

  const drop = (conn: DataConnection) => {
    heard.delete(conn);
    for (const [id, line] of lines) {
      if (line !== conn) continue;
      lines.delete(id);
      change(leave(room, id));
    }
    conn.close();
  };

  const accept = (conn: DataConnection) => {
    let id: string | null = null;
    heard.set(conn, Date.now());
    conn.on("data", (data) => {
      const m = read<FromGuest>(data, MAX_IN);
      if (!m || closed) return;
      heard.set(conn, Date.now());
      if (m.t === "hi" && !id && typeof m.key === "string" && m.key.length >= 16 && m.key.length <= 64) {
        const got = join(room, m.key, m.name);
        if ("refused" in got) {
          say(conn, { t: "refused", why: got.refused });
          setTimeout(() => drop(conn), 1000);
          return;
        }
        // The host's own place cannot be taken over.
        if (got.id === me) return drop(conn);
        id = got.id;
        const old = lines.get(id);
        lines.set(id, conn);
        if (old && old !== conn) {
          heard.delete(old);
          old.close();
        }
        change(got.room);
        return;
      }
      if (!id || lines.get(id) !== conn) return;
      if (m.t === "pick") {
        const to = pick(room, id, m.q, m.ids);
        // An answer that came too late: show this person what counts.
        if (to === room) say(conn, { t: "view", view: viewFor(room, id) });
        else change(to);
      } else if (m.t === "reveal") change(reveal(room, m.q));
      else if (m.t === "bye") drop(conn);
    });
    conn.on("close", () => drop(conn));
    conn.on("error", () => drop(conn));
  };

  const connect = async () => {
    on.status("connecting");
    try {
      const p = await makePeer(PREFIX + room.code);
      if (closed) return p.destroy();
      peer = p;
      p.on("open", () => {
        tries = 0;
        on.status("open");
      });
      p.on("connection", accept);
      // The introducing server went away. People who are in stay in; new ones need it back.
      p.on("disconnected", () => {
        if (closed || p.destroyed) return;
        clearTimeout(retry);
        retry = setTimeout(() => !closed && !p.destroyed && p.disconnected && p.reconnect(), 2000);
      });
      p.on("error", (e: Error & { type?: string }) => {
        if (closed) return;
        if (e.type === "browser-incompatible") return on.status("unsupported");
        if (!p.destroyed && !["unavailable-id", "network", "server-error", "socket-error", "socket-closed"].includes(e.type ?? "")) return;
        // After a reload the server may still hold the old place for a while.
        if (e.type === "unavailable-id" && ++tries > 20) return on.status("taken");
        on.status("connecting");
        clearTimeout(retry);
        retry = setTimeout(() => {
          if (closed) return;
          if (p.destroyed) void connect();
          else if (p.disconnected) p.reconnect();
        }, 3000);
      });
    } catch {
      clearTimeout(retry);
      retry = setTimeout(() => !closed && void connect(), 3000);
    }
  };

  const heart = setInterval(() => {
    const now = Date.now();
    for (const [conn, at] of [...heard]) {
      if (now - at > beat * 5) drop(conn);
      else say(conn, { t: "ping" });
    }
  }, beat);

  save?.(room);
  on.view(viewFor(room, me));
  void connect();

  const stop = () => {
    closed = true;
    clearInterval(heart);
    clearTimeout(retry);
  };

  return {
    pick: (ids) => change(pick(room, me, room.index, ids)),
    reveal: () => change(reveal(room, room.index)),
    start: (questions) => change(start(room, questions)),
    next: () => change(next(room)),
    again: () => change(again(room)),
    remove: (id) => {
      const conn = lines.get(id);
      lines.delete(id);
      if (conn) {
        say(conn, { t: "refused", why: "removed" });
        heard.delete(conn);
        setTimeout(() => conn.close(), 1000);
      }
      change(remove(room, id));
    },
    close: () => {
      if (closed) return;
      stop();
      for (const conn of heard.keys()) say(conn, { t: "closed" });
      save?.(null);
      // Leaves the last message a moment to go out.
      setTimeout(() => peer?.destroy(), 500);
      on.status("closed");
    },
    pause: () => {
      stop();
      peer?.destroy();
    },
  };
}

export function joinRoom(code: string, key: string, name: string, on: Listener, { makePeer = defaultPeer, beat = BEAT }: NetOptions = {}): RoomClient {
  let peer: Peer | null = null;
  let conn: DataConnection | null = null;
  let over = false;
  let wasIn = false;
  let misses = 0;
  let view: RoomView | null = null;
  let heard = 0;
  let began = 0;
  let retry: ReturnType<typeof setTimeout> | undefined;

  const end = (status: Status) => {
    if (over) return;
    over = true;
    clearInterval(heart);
    clearTimeout(retry);
    on.status(status);
    const p = peer;
    setTimeout(() => p?.destroy(), 500);
  };

  /** Starts from zero after a pause. Once someone was in, it keeps trying: the host may only have reloaded. */
  const again = () => {
    if (over) return;
    conn = null;
    peer?.destroy();
    peer = null;
    on.status(wasIn ? "lost" : ++misses >= 4 ? "missing" : "connecting");
    clearTimeout(retry);
    retry = setTimeout(() => void connect(), wasIn ? 2000 : 3000);
  };

  const connect = async () => {
    if (over) return;
    began = Date.now();
    let p: Peer;
    try {
      p = await makePeer(undefined);
    } catch {
      return again();
    }
    if (over) return p.destroy();
    peer = p;
    const mine = () => peer === p && !over;
    p.on("error", (e: Error & { type?: string }) => {
      if (!mine()) return;
      if (e.type === "browser-incompatible") return end("unsupported");
      // Already talking to the host: trouble with the introducing server does not matter.
      if (!conn?.open) again();
    });
    p.on("open", () => {
      if (!mine() || conn) return;
      const c = p.connect(PREFIX + code, { reliable: true });
      conn = c;
      c.on("open", () => {
        heard = Date.now();
        say(c, { t: "hi", key, name });
      });
      c.on("data", (data) => {
        if (!mine() || conn !== c) return;
        const m = read<FromHost>(data, 300_000);
        if (!m) return;
        heard = Date.now();
        if (m.t === "ping") say(c, { t: "pong" });
        else if (m.t === "refused") end(m.why === "full" ? "full" : "removed");
        else if (m.t === "closed") end("closed");
        else if (m.t === "view" && m.view && Array.isArray(m.view.people)) {
          wasIn = true;
          misses = 0;
          view = m.view;
          on.status("open");
          on.view(view);
        }
      });
      const gone = () => mine() && conn === c && again();
      c.on("close", gone);
      c.on("error", gone);
    });
  };

  const heart = setInterval(() => {
    if (over || !peer) return;
    const now = Date.now();
    if (conn?.open ? now - heard > beat * 4 : now - began > beat * 4) again();
  }, beat);

  on.status("connecting");
  void connect();

  return {
    pick: (ids) => conn && view && say(conn, { t: "pick", q: view.index, ids }),
    reveal: () => conn && view && say(conn, { t: "reveal", q: view.index }),
    close: () => {
      if (conn) say(conn, { t: "bye" });
      end("closed");
    },
  };
}
