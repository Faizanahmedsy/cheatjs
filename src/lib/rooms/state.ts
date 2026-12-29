/**
 * The rules of a quiz room. Plain data in, plain data out: no network and no screen.
 * The whole room lives in the host's browser. Everyone else only gets a `RoomView`, which holds
 * nobody's answers and no right answer until the answers are revealed.
 */

export const MAX_PEOPLE = 30;
export const MAX_NAME = 24;

export interface RoomCode {
  language: "js" | "ts" | "tsx" | "sql" | "json" | "bash" | "http" | "text";
  code: string;
  caption?: string;
}

export interface RoomQuestion {
  id: string;
  /** Subject and topic, shown above the question. */
  tag: string;
  text: string;
  code?: RoomCode;
  options: { id: string; text: string }[];
  /** How many options to pick. */
  choose: number;
}

export interface RoomAnswer {
  correct: string[];
  answer: string;
  simple: string;
  detail: string;
  /** Why an option is right or wrong. */
  why: Record<string, string>;
  tip: string;
}

export interface FullQuestion extends RoomQuestion {
  answer: RoomAnswer;
}

export type Phase = "lobby" | "question" | "revealed" | "done";

interface Member {
  /** What the others see. */
  id: string;
  /** Known only to this person's browser and the host, so nobody can come back as someone else. */
  key: string;
  name: string;
  online: boolean;
  score: number;
}

export interface Room {
  code: string;
  phase: Phase;
  /** The first one is the host. */
  members: Member[];
  questions: FullQuestion[];
  index: number;
  /** Member id to picked option ids, for the question on screen. */
  picks: Record<string, string[]>;
  removed: string[];
  /** Counts up, so an id is never used twice. */
  joined: number;
}

export interface PersonView {
  id: string;
  name: string;
  host: boolean;
  online: boolean;
  answered: boolean;
  score: number;
}

export interface RoomView {
  code: string;
  phase: Phase;
  me: string;
  people: PersonView[];
  index: number;
  total: number;
  question?: RoomQuestion;
  mine: string[];
  /** Everyone who is here has answered. */
  ready: boolean;
  /** Only after the reveal. */
  reveal?: RoomAnswer & { picks: Record<string, string[]> };
}

export const cleanName = (name: unknown) => (typeof name === "string" ? [...name.replace(/[\p{C}\s]+/gu, " ").trim()].slice(0, MAX_NAME).join("").trim() : "");

/** Two people called Rahul become "Rahul" and "Rahul 2", or the reveal would not say who is who. */
function freeName(room: Room, wanted: unknown, self?: string) {
  const name = cleanName(wanted) || "Guest";
  const taken = new Set(room.members.filter((m) => m.id !== self).map((m) => m.name.toLowerCase()));
  if (!taken.has(name.toLowerCase())) return name;
  for (let n = 2; ; n++) if (!taken.has(`${name} ${n}`.toLowerCase())) return `${name} ${n}`;
}

export function newRoom(code: string, key: string, name: string): Room {
  return { code, phase: "lobby", members: [{ id: "p1", key, name: cleanName(name) || "Host", online: true, score: 0 }], questions: [], index: 0, picks: {}, removed: [], joined: 1 };
}

export const hostId = (room: Room) => room.members[0].id;

/** A new person, or the same browser coming back after a reload or a lost connection. */
export function join(room: Room, key: string, name: unknown): { room: Room; id: string } | { refused: "full" | "removed" } {
  if (room.removed.includes(key)) return { refused: "removed" };
  const back = room.members.find((m) => m.key === key);
  if (back) return { id: back.id, room: { ...room, members: room.members.map((m) => (m === back ? { ...m, online: true, name: freeName(room, name, m.id) } : m)) } };
  if (room.members.filter((m) => m.online).length >= MAX_PEOPLE) return { refused: "full" };
  const id = `p${room.joined + 1}`;
  return { id, room: { ...room, joined: room.joined + 1, members: [...room.members, { id, key, name: freeName(room, name), online: true, score: 0 }] } };
}

/** In the lobby a person who leaves is gone. During a quiz they keep their score for when they come back. */
export function leave(room: Room, id: string): Room {
  if (id === hostId(room)) return room;
  if (room.phase === "lobby") return { ...room, members: room.members.filter((m) => m.id !== id) };
  return { ...room, members: room.members.map((m) => (m.id === id ? { ...m, online: false } : m)) };
}

export function remove(room: Room, id: string): Room {
  const who = room.members.find((m) => m.id === id);
  if (!who || id === hostId(room)) return room;
  const { [id]: _, ...picks } = room.picks;
  return { ...room, picks, removed: [...room.removed, who.key], members: room.members.filter((m) => m !== who) };
}

export function start(room: Room, questions: FullQuestion[]): Room {
  if (!questions.length) return room;
  return { ...room, phase: "question", questions, index: 0, picks: {}, members: room.members.filter((m) => m.online).map((m) => ({ ...m, score: 0 })) };
}

/** An answer can change until the reveal. An empty list takes it back. */
export function pick(room: Room, id: string, index: unknown, ids: unknown): Room {
  const q = room.questions[room.index];
  if (room.phase !== "question" || index !== room.index || !q || !Array.isArray(ids) || !room.members.some((m) => m.id === id)) return room;
  if (ids.length === 0) {
    const { [id]: _, ...picks } = room.picks;
    return { ...room, picks };
  }
  const chosen = q.options.map((o) => o.id).filter((o) => ids.includes(o));
  if (chosen.length !== q.choose || ids.length !== q.choose) return room;
  return { ...room, picks: { ...room.picks, [id]: chosen } };
}

/** People who lost their connection are not waited for. */
export const everyoneAnswered = (room: Room) => room.phase === "question" && room.members.every((m) => !m.online || m.id in room.picks);

export const isRight = (picked: readonly string[] | undefined, correct: readonly string[]) => !!picked && picked.length === correct.length && correct.every((c) => picked.includes(c));

/** Anyone may press the button, but it only works once everyone has answered. */
export function reveal(room: Room, index: unknown): Room {
  if (index !== room.index || !everyoneAnswered(room)) return room;
  const { correct } = room.questions[room.index].answer;
  return { ...room, phase: "revealed", members: room.members.map((m) => (isRight(room.picks[m.id], correct) ? { ...m, score: m.score + 1 } : m)) };
}

export function next(room: Room): Room {
  if (room.phase !== "revealed") return room;
  if (room.index + 1 >= room.questions.length) return { ...room, phase: "done" };
  return { ...room, phase: "question", index: room.index + 1, picks: {} };
}

/** Back to the lobby with the same people, for another quiz. */
export const again = (room: Room): Room => ({ ...room, phase: "lobby", questions: [], index: 0, picks: {}, members: room.members.filter((m) => m.online) });

export function viewFor(room: Room, id: string): RoomView {
  const { phase, index } = room;
  const full = phase === "question" || phase === "revealed" ? room.questions[index] : undefined;
  const view: RoomView = {
    code: room.code,
    phase,
    me: id,
    index,
    total: room.questions.length,
    mine: room.picks[id] ?? [],
    ready: everyoneAnswered(room),
    people: room.members.map((m, i) => ({ id: m.id, name: m.name, host: i === 0, online: m.online, answered: m.id in room.picks, score: m.score })),
  };
  if (full) {
    const { answer, ...question } = full;
    view.question = question;
    if (phase === "revealed") view.reveal = { ...answer, picks: room.picks };
  }
  return view;
}
