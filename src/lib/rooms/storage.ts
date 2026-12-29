import type { Room } from "./state";
import { DEFAULT_CHOICE, type Choice } from "./questions";
import { cleanName } from "./state";
import { TOPIC_IDS } from "@/data/interview-quiz/types";

const NAME = "billu-room-name";
const CHOICE = "billu-room-choice";
/** Per tab, so two tabs are two people and a reload stays the same person. */
const HOSTING = "billu-room-hosting";
const KEY = "billu-room-key-";

const read = (box: () => Storage, key: string) => {
  try {
    return box().getItem(key);
  } catch {
    return null;
  }
};
const write = (box: () => Storage, key: string, value: string | null) => {
  try {
    if (value === null) box().removeItem(key);
    else box().setItem(key, value);
  } catch {}
};
const local = () => localStorage;
const tab = () => sessionStorage;

export const newKey = () => [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, "0")).join("");

export function keyFor(code: string): string {
  const old = read(tab, KEY + code);
  if (old) return old;
  const key = newKey();
  write(tab, KEY + code, key);
  return key;
}
export const wasInRoom = (code: string) => read(tab, KEY + code) !== null;

export const loadName = () => cleanName(read(local, NAME));
export const saveName = (name: string) => write(local, NAME, cleanName(name) || null);

export function loadChoice(): Choice {
  try {
    const c = { ...DEFAULT_CHOICE, ...JSON.parse(read(local, CHOICE) ?? "{}") } as Choice;
    const topics = TOPIC_IDS.filter((t) => c.topics.includes(t));
    return { bank: c.bank === "aws" ? "aws" : "quiz", topics: topics.length ? topics : DEFAULT_CHOICE.topics, aws: c.aws.length ? c.aws : DEFAULT_CHOICE.aws, count: [5, 10, 20, 30].includes(c.count) ? c.count : 10 };
  } catch {
    return DEFAULT_CHOICE;
  }
}
export const saveChoice = (c: Choice) => write(local, CHOICE, JSON.stringify(c));

export function loadHosting(): Room | null {
  try {
    const room = JSON.parse(read(tab, HOSTING) ?? "null") as Room | null;
    // Nobody is connected right after a reload. They come back by themselves.
    return room?.members?.length ? { ...room, members: room.members.map((m, i) => ({ ...m, online: i === 0 })) } : null;
  } catch {
    return null;
  }
}
export const saveHosting = (room: Room | null) => write(tab, HOSTING, room && JSON.stringify(room));
