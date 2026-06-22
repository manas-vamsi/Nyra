"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useAppStore } from "@/lib/store";
import { audioBus } from "@/lib/audio";
import { askAgent, askAgentTool, type AgentTurn } from "@/lib/agentClient";
import { getHealth, transcribeAudio, ttsAudio } from "@/lib/voiceClient";
import { uid } from "@/lib/utils";

/* Minimal Web Speech API typings (browser fallback). */
interface SRAlternative {
  transcript: string;
}
interface SRResult {
  0: SRAlternative;
  isFinal: boolean;
}
interface SREvent {
  resultIndex: number;
  results: ArrayLike<SRResult>;
}
interface SRInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((e: SREvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}
type SRCtor = new () => SRInstance;

function getSRCtor(): SRCtor | undefined {
  const w = window as unknown as {
    SpeechRecognition?: SRCtor;
    webkitSpeechRecognition?: SRCtor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition;
}

function pickMime(): string {
  if (typeof MediaRecorder === "undefined") return "";
  const types = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/ogg;codecs=opus",
    "audio/mp4",
  ];
  for (const t of types) {
    try {
      if (MediaRecorder.isTypeSupported(t)) return t;
    } catch {}
  }
  return "";
}

function playAudio(blob: Blob): Promise<void> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);
    const done = () => {
      URL.revokeObjectURL(url);
      resolve();
    };
    audio.onended = done;
    audio.onerror = done;
    audio.play().catch(done);
  });
}

export function useVoiceAgent() {
  const setAgentState = useAppStore((s) => s.setAgentState);
  const pushMessage = useAppStore((s) => s.pushMessage);
  const setInterim = useAppStore((s) => s.setInterim);

  const [micDenied, setMicDenied] = useState(false);
  const [connected, setConnected] = useState(false);
  const [mcpReady, setMcpReady] = useState(false);

  const caps = useRef({ stt: false, tts: false });
  const mode = useRef<"server" | "browser">("browser");
  const recorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const sr = useRef<SRInstance | null>(null);
  const finalRef = useRef("");
  const interimRef = useRef("");

  useEffect(() => {
    let active = true;
    // Continuously detect whichever path is available, so the app adapts live
    // when the local server / network comes or goes — no reload needed.
    const refresh = () => {
      getHealth().then((h) => {
        if (!active) return;
        setConnected(!!h?.ollama);
        setMcpReady(!!h?.mcp);
        caps.current = { stt: !!h?.stt, tts: !!h?.tts };
      });
    };
    refresh();
    const id = window.setInterval(refresh, 12000);
    window.addEventListener("online", refresh);
    window.addEventListener("offline", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      active = false;
      window.clearInterval(id);
      window.removeEventListener("online", refresh);
      window.removeEventListener("offline", refresh);
      window.removeEventListener("focus", refresh);
      try {
        recorder.current?.stop();
      } catch {}
      try {
        sr.current?.stop();
      } catch {}
      audioBus.stop();
      window.speechSynthesis?.cancel();
    };
  }, []);

  const speak = useCallback(async (text: string) => {
    // Prefer local Piper TTS when available
    if (caps.current.tts) {
      try {
        const blob = await ttsAudio(text);
        await playAudio(blob);
        return;
      } catch {
        /* fall back to browser speech */
      }
    }
    await new Promise<void>((resolve) => {
      const synth = window.speechSynthesis;
      if (!synth) {
        window.setTimeout(resolve, Math.min(2600, 600 + text.length * 28));
        return;
      }
      synth.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 1.02;
      u.pitch = 1.06;
      const voices = synth.getVoices();
      const pick =
        voices.find(
          (v) =>
            /female|samantha|zira|aria|jenny|libby|sonia/i.test(v.name) &&
            /^en/i.test(v.lang),
        ) || voices.find((v) => /^en/i.test(v.lang));
      if (pick) u.voice = pick;
      u.onend = () => resolve();
      u.onerror = () => resolve();
      synth.speak(u);
    });
  }, []);

  const priorTurns = (): AgentTurn[] =>
    useAppStore
      .getState()
      .messages.slice(-8)
      .map((m) => ({
        role: m.role === "riya" ? "assistant" : "user",
        content: m.text,
      }));

  const run = useCallback(
    async (text: string) => {
      const clean = text.trim();
      if (!clean) return;
      const { agentMode, setPendingAction } = useAppStore.getState();
      const prior = priorTurns();
      pushMessage({ id: uid(), role: "user", text: clean });
      setAgentState("thinking");

      if (agentMode) {
        const [res] = await Promise.all([
          askAgentTool(clean, prior),
          new Promise((r) => setTimeout(r, 450)),
        ]);
        setConnected(res.source === "agent" || res.source === "ollama");
        if (res.needsConfirm && res.action) {
          // Stash the action; UI shows a confirm card. Don't act yet.
          setPendingAction({
            tool: res.action.tool,
            summary: res.action.summary,
            message: clean,
          });
          const ask =
            res.reply ||
            `This will ${res.action.summary.toLowerCase()} and can't be undone. Want me to go ahead?`;
          pushMessage({ id: uid(), role: "riya", text: ask });
          setAgentState("speaking");
          await speak(ask);
          setAgentState("idle");
          return;
        }
        pushMessage({
          id: uid(),
          role: "riya",
          text: res.reply,
          tools: res.toolsUsed,
        });
        setAgentState("speaking");
        await speak(res.reply);
        setAgentState("idle");
        return;
      }

      const [{ reply, source }] = await Promise.all([
        askAgent(clean, prior),
        new Promise((r) => setTimeout(r, 450)),
      ]);
      setConnected(source === "ollama");
      pushMessage({ id: uid(), role: "riya", text: reply });
      setAgentState("speaking");
      await speak(reply);
      setAgentState("idle");
    },
    [pushMessage, setAgentState, speak],
  );

  /** Resolve a pending sensitive action: replay it with confirm=true (or cancel). */
  const resolvePending = useCallback(
    async (approve: boolean) => {
      const { pendingAction, setPendingAction } = useAppStore.getState();
      if (!pendingAction) return;
      setPendingAction(null);
      if (!approve) {
        const msg = "Okay, I've cancelled that — nothing was done.";
        pushMessage({ id: uid(), role: "riya", text: msg });
        await speak(msg);
        return;
      }
      setAgentState("thinking");
      const res = await askAgentTool(pendingAction.message, priorTurns(), true);
      setConnected(res.source === "agent" || res.source === "ollama");
      pushMessage({
        id: uid(),
        role: "riya",
        text: res.reply || "Done.",
        tools: res.toolsUsed,
      });
      setAgentState("speaking");
      await speak(res.reply || "Done.");
      setAgentState("idle");
    },
    [pushMessage, setAgentState, speak],
  );

  const startListening = useCallback(async () => {
    finalRef.current = "";
    interimRef.current = "";
    setInterim("");
    const ok = await audioBus.start();
    if (!ok) {
      setMicDenied(true);
      setAgentState("idle");
      return false;
    }
    setAgentState("listening");

    // Local STT path: record the mic and transcribe on stop
    const mime = pickMime();
    const stream = audioBus.getStream();
    if (caps.current.stt && stream && mime) {
      try {
        const rec = new MediaRecorder(stream, { mimeType: mime });
        chunks.current = [];
        rec.ondataavailable = (e) => {
          if (e.data && e.data.size) chunks.current.push(e.data);
        };
        rec.start();
        recorder.current = rec;
        mode.current = "server";
        return true;
      } catch {
        /* fall through to browser STT */
      }
    }

    // Browser SpeechRecognition fallback
    mode.current = "browser";
    const SR = getSRCtor();
    if (SR) {
      try {
        const rec = new SR();
        rec.lang = "en-US";
        rec.interimResults = true;
        rec.continuous = true;
        rec.onresult = (e: SREvent) => {
          let interimText = "";
          for (let i = e.resultIndex; i < e.results.length; i++) {
            const r = e.results[i];
            if (r.isFinal) finalRef.current += r[0].transcript;
            else interimText += r[0].transcript;
          }
          interimRef.current = interimText;
          setInterim((finalRef.current + " " + interimText).trim());
        };
        rec.onerror = () => {};
        rec.start();
        sr.current = rec;
      } catch {
        /* STT optional */
      }
    }
    return true;
  }, [setAgentState, setInterim]);

  const stopListening = useCallback(
    async (fallback?: string) => {
      let text = "";

      if (mode.current === "server" && recorder.current) {
        const rec = recorder.current;
        text = await new Promise<string>((resolve) => {
          rec.onstop = async () => {
            const blob = new Blob(chunks.current, {
              type: rec.mimeType || "audio/webm",
            });
            audioBus.stop();
            try {
              resolve(await transcribeAudio(blob));
            } catch {
              resolve("");
            }
          };
          try {
            rec.stop();
          } catch {
            audioBus.stop();
            resolve("");
          }
        });
        recorder.current = null;
      } else {
        if (sr.current) {
          try {
            sr.current.stop();
          } catch {}
          sr.current = null;
        }
        audioBus.stop();
        text = (finalRef.current || interimRef.current).trim();
      }

      setInterim("");
      const finalText = (text || fallback || "").trim();
      if (finalText) await run(finalText);
      else setAgentState("idle");
    },
    [run, setAgentState, setInterim],
  );

  return {
    micDenied,
    connected,
    mcpReady,
    startListening,
    stopListening,
    run,
    resolvePending,
    speak,
  };
}
