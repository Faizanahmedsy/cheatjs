/**
 * "Save a copy" on the progress page: everything the learner did, as one small file they keep.
 * Loading a copy never removes anything. It joins the file with what this browser already has.
 */
export const STUDY = "cheatjs-study-v1";
export const QUIZ = "billu-iq-stats-v1";
export const MOCKS = "billu-iq-mocks-v1";
const LISTS = ["viz-done-problems", "cheatjs:pre-dsa-checklist:v1"];
export const PAPERS = "billu-paper-saa-c03-v1";
/** Every store that holds progress. Account sync copies exactly these. */
export const KEYS = [STUDY, QUIZ, MOCKS, PAPERS, ...LISTS];

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const obj = (v: unknown): Obj => (isObj(v) ? v : {});
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : 0);

function read(key: string): unknown {
  try {
    return JSON.parse(window.localStorage.getItem(key) ?? "null");
  } catch {
    return null;
  }
}

export function makeBackup(): string {
  const data: Obj = {};
  for (const k of KEYS) {
    const v = read(k);
    if (v !== null) data[k] = v;
  }
  return JSON.stringify({ app: "billu-class", version: 1, savedAt: new Date().toISOString(), data });
}

/** For every key keep the entry that wins. */
function pick(a: Obj, b: Obj, better: (x: Obj, y: Obj) => boolean): Obj {
  const out: Obj = { ...a };
  for (const [k, v] of Object.entries(b)) if (!isObj(out[k]) || (isObj(v) && better(v, obj(out[k])))) out[k] = v;
  return out;
}

const later = (field: string) => (x: Obj, y: Obj) => num(x[field]) > num(y[field]);
const newer = (a: unknown, b: unknown, field: string) => (!isObj(b) ? a : !isObj(a) || num(b[field]) > num(a[field]) ? b : a);

function joinStudy(a: Obj, b: Obj): Obj {
  return {
    ...a,
    done: { ...obj(b.done), ...obj(a.done) },
    marks: { ...obj(b.marks), ...obj(a.marks) },
    cards: pick(obj(a.cards), obj(b.cards), later("due")),
    last: newer(a.last, b.last, "t"),
    bird: newer(a.bird, b.bird, "t"),
  };
}

function joinQuiz(a: Obj, b: Obj): Obj {
  const seen = new Set([...(Array.isArray(a.seen) ? a.seen : []), ...(Array.isArray(b.seen) ? b.seen : [])]);
  return { byQuestion: pick(obj(a.byQuestion), obj(b.byQuestion), later("at")), byTopic: pick(obj(a.byTopic), obj(b.byTopic), later("attempts")), byRole: pick(obj(a.byRole), obj(b.byRole), later("attempts")), seen: [...seen] };
}

function joinPapers(a: Obj, b: Obj): Obj {
  const share = (r: Obj) => (num(r.total) ? num(r.right) / num(r.total) : 0);
  return { ...b, ...a, attempts: pick(obj(a.attempts), obj(b.attempts), later("startedAt")), best: pick(obj(a.best), obj(b.best), (x, y) => share(x) > share(y)), last: pick(obj(a.last), obj(b.last), later("at")), course: newer(a.course, b.course, "at") };
}

function joinMocks(a: unknown, b: unknown): unknown[] {
  const all = [...(Array.isArray(a) ? a : []), ...(Array.isArray(b) ? b : [])].filter(isObj);
  const byTime = new Map(all.map((m) => [num(m.at), m]));
  return [...byTime.values()].sort((x, y) => num(y.at) - num(x.at)).slice(0, 20);
}

/** Returns false when the text is not a copy made by this page. */
export function loadBackup(text: string): boolean {
  let file: unknown;
  try {
    file = JSON.parse(text);
  } catch {
    return false;
  }
  if (!isObj(file) || file.app !== "billu-class" || !isObj(file.data)) return false;
  const from = file.data;
  const next: [string, unknown][] = [];
  if (isObj(from[STUDY])) next.push([STUDY, joinStudy(obj(read(STUDY)), from[STUDY])]);
  if (isObj(from[QUIZ])) next.push([QUIZ, joinQuiz(obj(read(QUIZ)), from[QUIZ])]);
  if (isObj(from[PAPERS])) next.push([PAPERS, joinPapers(obj(read(PAPERS)), from[PAPERS])]);
  if (Array.isArray(from[MOCKS])) next.push([MOCKS, joinMocks(read(MOCKS), from[MOCKS])]);
  for (const k of LISTS) {
    const v = from[k];
    const have = read(k);
    if (Array.isArray(v)) next.push([k, [...new Set([...(Array.isArray(have) ? have : []), ...v.filter((x) => typeof x === "string")])]]);
  }
  for (const [k, v] of next) window.localStorage.setItem(k, JSON.stringify(v));
  return true;
}
