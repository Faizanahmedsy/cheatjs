/** The rules of a quiz room: nobody sees an answer early, and the reveal waits for everyone. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { newCode, readCode } from "../src/lib/rooms/code";
import { drawQuestions } from "../src/lib/rooms/questions";
import { again, everyoneAnswered, join, leave, newRoom, next, pick, remove, reveal, start, viewFor, type FullQuestion, type Room } from "../src/lib/rooms/state";

const q = (id: string, correct: string[]): FullQuestion => ({ id, tag: "T", text: id, options: ["a", "b", "c", "d", "e"].map((o) => ({ id: o, text: o })), choose: correct.length, answer: { correct, answer: "SECRET", simple: "", detail: "", why: {}, tip: "" } });
const into = (room: Room, key: string, name: string) => {
  const got = join(room, key, name);
  assert.ok("room" in got);
  return got.room;
};
const three = () => into(into(newRoom("ABCDEF", "host-key", "Asha"), "k2", "Rahul"), "k3", "rahul");

test("two people with one name can be told apart, and a name is never empty or huge", () => {
  assert.deepEqual(three().members.map((m) => m.name), ["Asha", "Rahul", "rahul 2"]);
  assert.equal(into(three(), "k4", " \n ").members[3].name, "Guest");
  assert.equal(into(three(), "k4", "x".repeat(500)).members[3].name.length, 24);
});

test("the reveal waits for everyone, then shows who picked what", () => {
  let r = start(three(), [q("one", ["b"]), q("two", ["a", "c"])]);
  r = pick(r, "p1", 0, ["b"]);
  r = pick(r, "p2", 0, ["a"]);
  assert.equal(everyoneAnswered(r), false);
  assert.equal(reveal(r, 0), r);
  // Nothing about the answer, or what others picked, leaves the host.
  const before = JSON.stringify(viewFor(r, "p3"));
  assert.ok(!before.includes("SECRET") && !before.includes("correct") && !before.includes("key"));
  assert.deepEqual(viewFor(r, "p3").mine, []);
  assert.deepEqual(viewFor(r, "p3").people.map((p) => p.answered), [true, true, false]);
  r = pick(r, "p2", 0, ["b"]); // changed before the reveal
  r = pick(r, "p3", 0, ["c"]);
  assert.equal(viewFor(r, "p3").ready, true);
  assert.equal(reveal(r, 1), r); // a late press for another question
  r = reveal(r, 0);
  assert.deepEqual(viewFor(r, "p3").reveal?.picks, { p1: ["b"], p2: ["b"], p3: ["c"] });
  assert.deepEqual(r.members.map((m) => m.score), [1, 1, 0]);
  assert.equal(pick(r, "p3", 0, ["b"]), r); // too late
  assert.equal(reveal(r, 0), r); // a second press does not count twice
  r = next(r);
  assert.deepEqual([r.phase, r.index, r.picks], ["question", 1, {}]);
  assert.equal(pick(r, "p1", 1, ["a"]), r); // needs two
  assert.equal(pick(r, "p1", 1, ["a", "a"]), r);
  assert.equal(pick(r, "p1", 1, ["a", "zz"]), r);
  r = pick(r, "p1", 1, ["c", "a"]);
  assert.deepEqual(r.picks.p1, ["a", "c"]);
  assert.deepEqual(pick(r, "p1", 1, []).picks, {});
  r = next(reveal(pick(pick(r, "p2", 1, ["a", "b"]), "p3", 1, ["a", "c"]), 1));
  assert.equal(r.phase, "done");
  assert.deepEqual(viewFor(r, "p1").people.map((p) => p.score), [2, 1, 1]);
  assert.deepEqual([again(r).phase, again(r).members.length], ["lobby", 3]);
});

test("someone who drops out is not waited for, and comes back with their score", () => {
  let r = start(three(), [q("one", ["b"])]);
  r = pick(pick(r, "p1", 0, ["b"]), "p2", 0, ["b"]);
  r = leave(r, "p3");
  assert.equal(everyoneAnswered(r), true);
  r = leave(reveal(r, 0), "p2");
  const back = join(r, "k2", "Rahul");
  assert.ok("room" in back);
  assert.deepEqual([back.id, back.room.members[1].score, back.room.members[1].name], ["p2", 1, "Rahul"]);
  assert.equal(leave(r, "p1"), r);
});

test("a removed person cannot come back, and the host cannot be removed", () => {
  const r = remove(three(), "p2");
  assert.deepEqual(join(r, "k2", "Rahul"), { refused: "removed" });
  assert.equal(remove(r, "p1"), r);
  assert.equal(into(r, "k9", "New").members.at(-1)!.id, "p4");
});

test("codes can be typed, pasted as a link, and are refused when wrong", () => {
  for (let i = 0; i < 200; i++) {
    const c = newCode();
    assert.equal(readCode(c), c);
  }
  assert.equal(readCode(" abc-def "), "ABCDEF");
  assert.equal(readCode("https://ustadbillu.in/class/quiz-room?room=ABCDEF"), "ABCDEF");
  assert.equal(readCode("ABC"), null);
  assert.equal(readCode("ABCDE0"), null);
});

test("both question banks fit a room", async () => {
  const quiz = await drawQuestions({ bank: "quiz", topics: ["react", "os"], aws: [], count: 30 });
  const aws = await drawQuestions({ bank: "aws", topics: [], aws: ["easy", "s:iam", "s:vpc"], count: 1000 });
  assert.equal(quiz.length, 30);
  assert.ok(aws.some((x) => x.choose > 1) && aws.some((x) => x.id.startsWith("saa-c-")));
  for (const x of [...quiz, ...aws]) {
    assert.equal(x.answer.correct.length, x.choose, x.id);
    assert.ok(x.answer.correct.every((c) => x.options.some((o) => o.id === c)) && x.answer.answer && x.text, x.id);
  }
});
