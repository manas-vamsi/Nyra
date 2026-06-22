import { create } from "zustand";

export type AgentState = "idle" | "listening" | "thinking" | "speaking";

export interface ChatMessage {
  id: string;
  role: "user" | "riya";
  text: string;
  tools?: string[]; // tool names the agent invoked for this reply
}

export interface PendingAction {
  tool: string;
  summary: string;
  message: string; // the original user message to replay with confirm=true
}

interface AppState {
  /* lifecycle */
  ready: boolean; // preloader finished
  setReady: (v: boolean) => void;

  /* capability flags (set once on mount) */
  reduceMotion: boolean;
  setReduceMotion: (v: boolean) => void;
  lowPower: boolean; // weak GPU / coarse pointer → lighter visuals
  setLowPower: (v: boolean) => void;

  /* personalization */
  agentName: string; // the assistant's name (default "Riya")
  setAgentName: (v: string) => void;

  /* agent (tool-using) mode */
  agentMode: boolean; // route through /v1/agent so it can take actions
  setAgentMode: (v: boolean) => void;
  pendingAction: PendingAction | null; // a sensitive action awaiting confirm
  setPendingAction: (a: PendingAction | null) => void;

  /* navigation */
  menuOpen: boolean;
  setMenuOpen: (v: boolean) => void;
  toggleMenu: () => void;

  /* voice agent */
  agentState: AgentState;
  setAgentState: (s: AgentState) => void;
  messages: ChatMessage[];
  pushMessage: (m: ChatMessage) => void;
  clearMessages: () => void;
  interim: string; // live (interim) speech transcript
  setInterim: (v: string) => void;
}

export const useAppStore = create<AppState>((set) => ({
  ready: false,
  setReady: (v) => set({ ready: v }),

  reduceMotion: false,
  setReduceMotion: (v) => set({ reduceMotion: v }),
  lowPower: false,
  setLowPower: (v) => set({ lowPower: v }),

  agentName: "Riya",
  setAgentName: (v) => {
    const name = v.slice(0, 24);
    try {
      if (typeof window !== "undefined")
        localStorage.setItem("nyra:agentName", name);
    } catch {}
    set({ agentName: name });
  },

  agentMode: false,
  setAgentMode: (v) => {
    try {
      if (typeof window !== "undefined")
        localStorage.setItem("nyra:agentMode", v ? "1" : "0");
    } catch {}
    set({ agentMode: v });
  },
  pendingAction: null,
  setPendingAction: (a) => set({ pendingAction: a }),

  menuOpen: false,
  setMenuOpen: (v) => set({ menuOpen: v }),
  toggleMenu: () => set((s) => ({ menuOpen: !s.menuOpen })),

  agentState: "idle",
  setAgentState: (s) => set({ agentState: s }),
  messages: [],
  pushMessage: (m) => set((s) => ({ messages: [...s.messages, m] })),
  clearMessages: () => set({ messages: [] }),
  interim: "",
  setInterim: (v) => set({ interim: v }),
}));
