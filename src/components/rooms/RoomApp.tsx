"use client";

import "../interview-quiz/quiz.css";
import "./rooms.css";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { CourseSectionInfo } from "@/data/exam-papers/types";
import { withBase } from "@/lib/base-path";
import { newCode, readCode } from "@/lib/rooms/code";
import { joinRoom, openRoom, type HostClient, type RoomClient, type Status } from "@/lib/rooms/net";
import { cleanName, MAX_NAME, newRoom, type Room, type RoomView } from "@/lib/rooms/state";
import { keyFor, loadHosting, loadName, newKey, saveHosting, saveName, wasInRoom } from "@/lib/rooms/storage";
import { FIREBASE } from "@/lib/sync/config";
import { useSync } from "@/lib/sync/client";
import { HostSetup } from "./HostSetup";
import { RoomScreen, type Actions } from "./RoomScreen";

const ENDED: Partial<Record<Status, string>> = {
  removed: "The host removed you from this room.",
  full: "This room is full.",
  closed: "The host closed this room.",
  taken: "This room is already open in another tab. Close that tab, or make a new room.",
  unsupported: "This browser cannot connect to other people. Try the newest Chrome, Edge, Firefox or Safari.",
};

const linkFor = (code: string) => `${window.location.origin}${withBase("/quiz-room")}?room=${code}`;
const setAddress = (code: string | null) => window.history.replaceState(window.history.state, "", `${withBase("/quiz-room")}${code ? `?room=${code}` : ""}`);

function Invite({ code }: { code: string }) {
  const [note, setNote] = useState("");
  const link = linkFor(code);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setNote("Copied. Paste it in your group chat.");
    } catch {
      setNote("Your browser did not allow copying. Select the link and copy it.");
    }
  };
  const share = () => navigator.share({ title: "Quiz room on Billu Class", text: `Join my quiz room. Code: ${code}`, url: link }).catch(() => {});
  return (
    <section className="iq-card rm-invite" aria-labelledby="rm-i">
      <h2 id="rm-i">Invite people</h2>
      <p className="rm-code" aria-label={`Room code ${code.split("").join(" ")}`}>{code}</p>
      <p className="rm-link">{link}</p>
      <div className="iq-actions">
        <button type="button" className="iq-btn iq-btn-primary" onClick={copy}>Copy invite link</button>
        {typeof navigator.share === "function" && <button type="button" className="iq-btn" onClick={share}>Share</button>}
      </div>
      <p className="iq-hintline" role="status">{note || "They open the link, check their name and join. No sign up."}</p>
    </section>
  );
}

/** The name starts as the last one used here, or the name on the account of someone who is signed in. */
function NameField({ name, onChange }: { name: string; onChange: (name: string) => void }) {
  return (
    <label className="rm-field">
      <span className="iq-field-label">Your name</span>
      <input value={name} maxLength={MAX_NAME} autoComplete="name" placeholder="The name others will see" onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

export function RoomApp({ sections }: { sections: readonly CourseSectionInfo[] }) {
  const { user } = useSync();
  const [ready, setReady] = useState(false);
  const [invited, setInvited] = useState<string | null>(null);
  const [typed, setTyped] = useState("");
  const [name, setName] = useState("");
  const edited = useRef(false);
  const [view, setView] = useState<RoomView | null>(null);
  const [status, setStatus] = useState<Status | null>(null);
  const [problem, setProblem] = useState("");
  const client = useRef<RoomClient | null>(null);
  const [host, setHost] = useState<HostClient | null>(null);

  const listener = useCallback(() => {
    // A client that was closed may still have a last word. Only the newest one is listened to.
    const mine = {};
    current.current = mine;
    return {
      view: (v: RoomView) => current.current === mine && setView(v),
      status: (s: Status) => {
        if (current.current !== mine) return;
        setStatus(s);
        if (ENDED[s]) {
          setProblem(ENDED[s]!);
          setView(null);
          setHost(null);
          client.current = null;
        }
      },
    };
  }, []);
  const current = useRef<object | null>(null);

  const openAsHost = useCallback((room: Room) => {
    setProblem("");
    const c = openRoom(room, listener(), { save: saveHosting });
    client.current = c;
    setHost(c);
    setAddress(room.code);
  }, [listener]);

  const joinAs = useCallback((code: string, as: string) => {
    setProblem("");
    setInvited(code);
    setAddress(code);
    client.current = joinRoom(code, keyFor(code), as, listener());
  }, [listener]);

  useEffect(() => {
    const code = readCode(new URLSearchParams(window.location.search).get("room") ?? "");
    const saved = loadHosting();
    const last = loadName();
    if (last) {
      edited.current = true;
      setName(last);
    }
    if (saved && (!code || code === saved.code)) openAsHost(saved);
    else if (code) {
      setInvited(code);
      // A reload in the middle of a quiz goes straight back in.
      if (last && wasInRoom(code)) joinAs(code, last);
    }
    setReady(true);
    return () => {
      // Leaving the page by a menu link. The host's room stays saved in this tab and opens again with the page.
      current.current = null;
      const c = client.current as RoomClient & Partial<HostClient> | null;
      client.current = null;
      if (c?.pause) c.pause();
      else c?.close();
    };
  }, [joinAs, openAsHost]);

  useEffect(() => {
    if (!edited.current && user?.name) setName(cleanName(user.name));
  }, [user]);

  const back = () => {
    client.current?.close();
    client.current = null;
    current.current = null;
    setHost(null);
    setView(null);
    setStatus(null);
    setInvited(null);
    setAddress(null);
  };
  const leave = () => {
    if (window.confirm(host ? "Close this room for everyone?" : "Leave this room?")) back();
  };

  // Closing the host's tab ends the quiz for everyone, so the browser asks first.
  const hosting = !!host && !!view && view.people.length > 1;
  useEffect(() => {
    if (!hosting) return;
    const ask = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", ask);
    return () => window.removeEventListener("beforeunload", ask);
  }, [hosting]);

  const screen = view ? `${view.phase}-${view.phase === "revealed" ? "" : view.index}` : "";
  useEffect(() => {
    if (screen && !screen.startsWith("revealed")) window.scrollTo({ top: 0 });
  }, [screen]);

  const good = cleanName(name);
  const typedCode = readCode(typed);
  const rename = (n: string) => {
    edited.current = true;
    setName(n);
  };
  const create = () => {
    saveName(good);
    openAsHost(newRoom(newCode(), newKey(), good));
  };
  const enter = (code: string) => {
    saveName(good);
    joinAs(code, good);
  };

  const act: Actions = {
    pick: (ids) => client.current?.pick(ids),
    reveal: () => client.current?.reveal(),
    ...(host ? { next: host.next, again: host.again, remove: host.remove } : {}),
  };

  return (
    <main className="iq" aria-busy={!ready}>
      <div className="iq-wrap">
        <header className="iq-head">
          <div>
            <h1 className="iq-title">Quiz room</h1>
            <p className="iq-sub">{view ? <>Room <b>{view.code}</b></> : "Answer the same questions with friends, then see who picked what."}</p>
          </div>
          {(view || status === "connecting" || status === "missing") && <button type="button" className="iq-btn" onClick={leave}>{host ? "Close room" : "Leave"}</button>}
          {!view && !status && <Link href="/interview-quiz" className="iq-btn">Practise alone</Link>}
        </header>

        {problem && <p className="rm-note" role="alert">{problem}</p>}
        {view && status === "lost" && <p className="rm-note" role="status">Connection lost. Trying to get you back in.</p>}
        {host && status === "connecting" && <p className="rm-note" role="status">Opening the room. The invite works in a moment.</p>}

        {view ? (
          <RoomScreen
            view={view}
            act={act}
            lobby={host ? (
              <>
                <Invite code={view.code} />
                <HostSetup sections={sections} people={view.people.length} onStart={host.start} />
              </>
            ) : <section className="iq-card" role="status"><h2>You are in</h2><p className="iq-sub">The quiz starts when the host presses Start.</p></section>}
          />
        ) : !ready ? (
          <p className="iq-loading">Opening</p>
        ) : status === "connecting" || status === "missing" ? (
          <section className="iq-card" role="status">
            <h2>{status === "missing" ? "Cannot find this room yet" : "Joining the room"}</h2>
            <p className="iq-sub">{status === "missing" ? "Ask the host to keep their tab open and check the code. Some office and college networks block direct connections: try mobile data. This page keeps trying." : "This takes a few seconds."}</p>
          </section>
        ) : invited ? (
          <form className="iq-card rm-form" onSubmit={(e) => { e.preventDefault(); if (good) enter(invited); }}>
            <h2>Join room {invited}</h2>
            <NameField name={name} onChange={rename} />
            <div className="iq-actions">
              <button type="submit" className="iq-btn iq-btn-primary" disabled={!good}>Join</button>
              <button type="button" className="iq-btn" onClick={() => { setProblem(""); back(); }}>Make my own room</button>
            </div>
          </form>
        ) : (
          <div className="iq-card rm-form">
            <NameField name={name} onChange={rename} />
            <div className="rm-ways">
              <section aria-labelledby="rm-new">
                <h2 id="rm-new">Make a room</h2>
                <p className="iq-sub">You pick the questions and send the invite.</p>
                <button type="button" className="iq-btn iq-btn-primary" disabled={!good} onClick={create}>Make a room</button>
              </section>
              <form aria-labelledby="rm-old" onSubmit={(e) => { e.preventDefault(); if (good && typedCode) enter(typedCode); }}>
                <h2 id="rm-old">Join a room</h2>
                <label className="rm-field"><span className="iq-sub">Type the code or paste the link.</span><input value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" autoCapitalize="characters" spellCheck={false} /></label>
                <button type="submit" className="iq-btn" disabled={!good || !typedCode}>Join</button>
              </form>
            </div>
            {!good && <p className="iq-hintline">Add your name first.</p>}
          </div>
        )}

        {host && view && <p className="iq-hintline">Keep this tab open: the room runs in your browser. People in the room connect to you directly, so your network address is visible to their browsers.</p>}
        {!view && ready && <p className="iq-hintline">Rooms connect browsers directly, so the people in a room can see each other&apos;s network address as in a video call. Nothing you answer is saved on a server.{FIREBASE && !user ? " Signed in on My progress? Your account name is filled in for you." : ""}</p>}
      </div>
    </main>
  );
}
