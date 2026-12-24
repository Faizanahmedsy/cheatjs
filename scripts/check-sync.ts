/** Account sync must never lose progress. Two pretend browsers share one pretend account. */
import assert from "node:assert/strict";
import { MOCKS, PAPERS, QUIZ, STUDY } from "../src/lib/backup";
import { type Box, type Cloud, DELETED, forgetMeta, isDirty, readMeta, syncOnce } from "../src/lib/sync/engine";

function browser(): Box {
  const m = new Map<string, string>();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k) };
}

function server() {
  const docs = new Map<string, string>();
  let writes = 0;
  const cloud: Cloud = {
    async update(uid, change) {
      const next = change(docs.has(uid) ? docs.get(uid)! : null);
      if (next !== null) {
        docs.set(uid, next);
        writes++;
      }
    },
  };
  return { cloud, docs, writes: () => writes };
}

const put = (b: Box, k: string, v: unknown) => b.setItem(k, JSON.stringify(v));
const get = (b: Box, k: string) => JSON.parse(b.getItem(k) ?? "null");
const study = (done: Record<string, number>) => ({ done, marks: {}, cards: {} });
const ticks = (b: Box) => Object.keys(get(b, STUDY)?.done ?? {}).sort();
const tick = (b: Box, key: string, t = 1) => put(b, STUDY, study({ ...(get(b, STUDY)?.done ?? {}), [key]: t }));
const untick = (b: Box, key: string) => {
  const done = { ...get(b, STUDY).done };
  delete done[key];
  put(b, STUDY, study(done));
};

const cases: [string, () => Promise<void>][] = [
  ["first sign in uploads, second device gets both", async () => {
    const s = server(), phone = browser(), laptop = browser();
    tick(phone, "a");
    tick(laptop, "b");
    await syncOnce(s.cloud, phone, "u1", true);
    await syncOnce(s.cloud, laptop, "u1", true);
    await syncOnce(s.cloud, phone, "u1");
    assert.deepEqual(ticks(phone), ["a", "b"]);
    assert.deepEqual(ticks(laptop), ["a", "b"]);
  }],
  ["nothing new means nothing written", async () => {
    const s = server(), phone = browser();
    tick(phone, "a");
    await syncOnce(s.cloud, phone, "u1", true);
    assert.equal(isDirty(phone), false);
    await syncOnce(s.cloud, phone, "u1");
    assert.equal(s.writes(), 1);
  }],
  ["an un-tick and a reset travel to the other device", async () => {
    const s = server(), phone = browser(), laptop = browser();
    tick(phone, "a");
    tick(phone, "b");
    put(phone, QUIZ, { byQuestion: { q1: { at: 1, last: "correct" } }, byTopic: {}, byRole: {}, seen: ["q1"] });
    await syncOnce(s.cloud, phone, "u1", true);
    await syncOnce(s.cloud, laptop, "u1", true);
    untick(laptop, "a");
    laptop.removeItem(QUIZ);
    await syncOnce(s.cloud, laptop, "u1");
    await syncOnce(s.cloud, phone, "u1");
    assert.deepEqual(ticks(phone), ["b"]);
    assert.deepEqual(Object.keys(get(phone, QUIZ)?.byQuestion ?? {}), []);
    assert.deepEqual(get(phone, QUIZ)?.seen ?? [], []);
  }],
  ["work on both devices at once is all kept", async () => {
    const s = server(), phone = browser(), laptop = browser();
    tick(phone, "a");
    await syncOnce(s.cloud, phone, "u1", true);
    await syncOnce(s.cloud, laptop, "u1", true);
    tick(phone, "p");
    tick(laptop, "l");
    put(phone, "viz-done-problems", ["two-sum"]);
    put(laptop, "viz-done-problems", ["3sum"]);
    put(phone, MOCKS, [{ at: 1, correct: 3 }]);
    put(laptop, MOCKS, [{ at: 2, correct: 4 }]);
    await syncOnce(s.cloud, phone, "u1");
    await syncOnce(s.cloud, laptop, "u1");
    await syncOnce(s.cloud, phone, "u1");
    for (const b of [phone, laptop]) {
      assert.deepEqual(ticks(b), ["a", "l", "p"]);
      assert.deepEqual([...get(b, "viz-done-problems")].sort(), ["3sum", "two-sum"]);
      assert.deepEqual(get(b, MOCKS).map((m: { at: number }) => m.at), [2, 1]);
    }
  }],
  ["two tries of one exam paper are never mixed", async () => {
    const s = server(), phone = browser(), laptop = browser();
    const paper = (startedAt: number, id: string) => ({ attempts: { exam1: { startedAt, spentMs: 5, order: [id], picked: { [id]: ["a"] }, locked: [id] } }, best: {}, last: {}, options: { mode: "learn", timer: false } });
    put(phone, PAPERS, paper(10, "old"));
    put(laptop, PAPERS, paper(20, "new"));
    await syncOnce(s.cloud, phone, "u1", true);
    await syncOnce(s.cloud, laptop, "u1", true);
    await syncOnce(s.cloud, phone, "u1");
    assert.deepEqual(get(phone, PAPERS).attempts.exam1.order, ["new"]);
    assert.deepEqual(Object.keys(get(phone, PAPERS).attempts.exam1.picked), ["new"]);
  }],
  ["a second account on the same phone does not get the first one's progress", async () => {
    const s = server(), phone = browser();
    tick(phone, "mine");
    await syncOnce(s.cloud, phone, "u1", true);
    tick(phone, "after-sign-out");
    await syncOnce(s.cloud, phone, "u2", true);
    assert.deepEqual(ticks(phone), ["after-sign-out"]);
    assert.ok(!s.docs.get("u2")!.includes('"mine"'));
    assert.ok(s.docs.get("u1")!.includes('"mine"'));
  }],
  ["reset while signed out, then sign in again: the account gives it back", async () => {
    const s = server(), phone = browser();
    tick(phone, "a");
    await syncOnce(s.cloud, phone, "u1", true);
    put(phone, STUDY, study({}));
    await syncOnce(s.cloud, phone, "u1", true);
    assert.deepEqual(ticks(phone), ["a"]);
  }],
  ["a deleted account copy is not put back by another device", async () => {
    const s = server(), phone = browser(), laptop = browser();
    tick(phone, "a");
    await syncOnce(s.cloud, phone, "u1", true);
    await syncOnce(s.cloud, laptop, "u1", true);
    await s.cloud.update("u1", () => DELETED);
    forgetMeta(phone);
    assert.deepEqual(await syncOnce(s.cloud, laptop, "u1"), { ok: false, deleted: true });
    assert.equal(s.docs.get("u1"), DELETED);
    assert.deepEqual(ticks(laptop), ["a"]);
  }],
  ["a failed sync changes nothing", async () => {
    const phone = browser();
    tick(phone, "a");
    const offline: Cloud = { update: async () => { throw new Error("offline"); } };
    await assert.rejects(syncOnce(offline, phone, "u1", true));
    assert.deepEqual(ticks(phone), ["a"]);
    assert.equal(readMeta(phone), null);
  }],
  ["a copy that cannot be read is never written over", async () => {
    const s = server(), phone = browser();
    s.docs.set("u1", "not json");
    tick(phone, "a");
    await assert.rejects(syncOnce(s.cloud, phone, "u1", true));
    assert.equal(s.docs.get("u1"), "not json");
  }],
  ["a damaged store in the browser does not erase the account", async () => {
    const s = server(), phone = browser();
    tick(phone, "a");
    await syncOnce(s.cloud, phone, "u1", true);
    phone.setItem(STUDY, "{broken");
    await syncOnce(s.cloud, phone, "u1");
    assert.deepEqual(ticks(phone), ["a"]);
    assert.ok(s.docs.get("u1")!.includes('"a"'));
  }],
  ["work done while the account is answering is kept", async () => {
    const s = server(), phone = browser();
    tick(phone, "a");
    const slow: Cloud = {
      update: async (uid, change) => {
        await s.cloud.update(uid, change);
        tick(phone, "during");
      },
    };
    await syncOnce(slow, phone, "u1", true);
    assert.deepEqual(ticks(phone), ["a", "during"]);
    assert.equal(isDirty(phone), true);
    await syncOnce(s.cloud, phone, "u1");
    assert.ok(s.docs.get("u1")!.includes('"during"'));
  }],
];

async function main() {
  let failed = 0;
  for (const [name, run] of cases) {
    try {
      await run();
    } catch (e) {
      failed++;
      console.error(`✗ ${name}\n  ${(e as Error).message.split("\n").slice(0, 8).join("\n  ")}`);
    }
  }
  console.log(`Sync checks: ${cases.length - failed}/${cases.length} passed`);
  if (failed) process.exit(1);
}
void main();
