"use client";

import { useEffect, useState } from "react";
import { canSpeak, rankVoices, readVoiceName, saveVoiceName, sampleVoice } from "./narrator";

/** The browser voices the Listen buttons share (same list and same saved choice in every lab). */
export function useVoices() {
  const [voiceOk, setVoiceOk] = useState(false);
  const [voiceList, setVoiceList] = useState<string[]>([]);
  const [voiceName, setName] = useState("");
  useEffect(() => {
    setVoiceOk(canSpeak());
    const load = () => {
      const r = rankVoices();
      setVoiceList(r.map((v) => v.name));
      setName(readVoiceName() || r[0]?.name || "");
    };
    load();
    if (canSpeak()) window.speechSynthesis.addEventListener("voiceschanged", load);
    return () => {
      if (canSpeak()) window.speechSynthesis.removeEventListener("voiceschanged", load);
    };
  }, []);
  const pick = (n: string) => {
    setName(n);
    saveVoiceName(n);
    sampleVoice();
  };
  return { voiceOk, voiceList, voiceName, pick };
}
