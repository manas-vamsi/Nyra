import {
  Mic,
  Brain,
  Zap,
  ShieldCheck,
  Cpu,
  Plug,
  type LucideIcon,
} from "lucide-react";

export const SITE = {
  name: "NYRA",
  agent: "Riya",
  wake: "Hey Riya",
  tagline: "Your voice. Her intelligence.",
  description:
    "NYRA is a local-first voice AI agent. Wake her, ask in plain language, and watch real tasks happen — found, booked, ordered, done. No cloud bills. No data leaving your machine.",
  email: "hello@nyra.ai",
  github: "https://github.com/manas-vamsi/Nyra",
  year: 2026,
};

export interface NavLink {
  label: string;
  href: string;
}

export const NAV: NavLink[] = [
  { label: "Capabilities", href: "#capabilities" },
  { label: "How it works", href: "#how" },
  { label: "Showcase", href: "#showcase" },
  { label: "Pricing", href: "#pricing" },
  { label: "Demo", href: "/demo" },
];

export interface Capability {
  icon: LucideIcon;
  title: string;
  copy: string;
  tag: string;
}

export const CAPABILITIES: Capability[] = [
  {
    icon: Mic,
    title: "Natural wake & talk",
    copy: "Just say “Hey Riya.” On-device wake word and voice-activity detection keep her ready without streaming your room to the cloud.",
    tag: "Voice",
  },
  {
    icon: Brain,
    title: "A reasoning agent",
    copy: "Riya plans multi-step tasks, picks the right tools, and adapts when reality changes — not a scripted chatbot.",
    tag: "Intelligence",
  },
  {
    icon: Zap,
    title: "Real task execution",
    copy: "Orders, bookings, searches, navigation, reminders. She doesn't just answer questions — she gets things done.",
    tag: "Action",
  },
  {
    icon: ShieldCheck,
    title: "Confirms before acting",
    copy: "Anything that spends money or can't be undone waits for your “yes.” Safety is the default, not a setting.",
    tag: "Safety",
  },
  {
    icon: Cpu,
    title: "100% local & private",
    copy: "Speech, reasoning and voice all run on your own machine with open models. Zero cloud cost, zero data leaks.",
    tag: "Privacy",
  },
  {
    icon: Plug,
    title: "Tools via MCP",
    copy: "Maps, search, browser, calendar — every tool is a hot-swappable MCP server. Mock today, the real thing tomorrow.",
    tag: "Extensible",
  },
];

export interface Step {
  n: string;
  title: string;
  copy: string;
  stack: string;
}

export const STEPS: Step[] = [
  {
    n: "01",
    title: "Wake",
    copy: "“Hey Riya” fires a wake word entirely on-device. Nothing is recorded or sent anywhere until you actually ask for something.",
    stack: "openWakeWord · Silero VAD",
  },
  {
    n: "02",
    title: "Understand",
    copy: "Your speech becomes text in under a second, with the intent and key details pulled out and structured.",
    stack: "whisper.cpp · faster-whisper",
  },
  {
    n: "03",
    title: "Reason",
    copy: "A local language model plans the steps and decides which tools to call to actually accomplish the request.",
    stack: "Ollama · LangGraph · ReAct",
  },
  {
    n: "04",
    title: "Act",
    copy: "Riya executes — calling MCP tools, free public APIs, or driving a real browser on permitted sites.",
    stack: "MCP · browser-use · OSRM",
  },
  {
    n: "05",
    title: "Confirm",
    copy: "She speaks the result back in a natural voice and always asks first before doing anything irreversible.",
    stack: "Kokoro · Piper TTS",
  },
];

export interface UseCase {
  q: string;
  a: string;
  tag: string;
}

export const USE_CASES: UseCase[] = [
  { q: "Order my usual biryani", a: "Found your spot, added the family pack, holding checkout for your OK.", tag: "Food" },
  { q: "Pharmacy open now, near me", a: "Two within 2 km — routing you to the closest 24/7 one.", tag: "Maps" },
  { q: "Do I need an umbrella today?", a: "Yes — 80% rain after 4pm. I set a reminder to grab one.", tag: "Weather" },
  { q: "Summarize my unread emails", a: "12 unread, 3 need replies. Here's the gist of each.", tag: "Inbox" },
  { q: "Book a cab to the airport at 6", a: "Quote saved. Say the word and I'll confirm the booking.", tag: "Travel" },
  { q: "Focus mode for 25 minutes", a: "Lo-fi on, notifications muted, timer running. Go.", tag: "Focus" },
];

export interface Stat {
  v: string;
  l: string;
}

export const STATS: Stat[] = [
  { v: "100%", l: "Runs locally" },
  { v: "$0", l: "Cloud cost" },
  { v: "<1s", l: "To first word" },
  { v: "OSS", l: "Open source" },
];

export interface Tier {
  name: string;
  price: string;
  period: string;
  blurb: string;
  features: string[];
  cta: string;
  highlight: boolean;
}

export const PRICING: Tier[] = [
  {
    name: "Open Source",
    price: "Free",
    period: "forever",
    blurb: "Everything, self-hosted. Bring your own machine.",
    features: ["All voice + agent features", "Local models via Ollama", "Every MCP tool", "Community support"],
    cta: "Star on GitHub",
    highlight: false,
  },
  {
    name: "Early Access",
    price: "$0",
    period: "during beta",
    blurb: "Be first when the guided, hosted experience lands.",
    features: ["One-click setup", "Optional hosted models", "Priority roadmap input", "Private Discord"],
    cta: "Join the waitlist",
    highlight: true,
  },
  {
    name: "Self-Host Plus",
    price: "Custom",
    period: "for teams",
    blurb: "Multi-user, admin controls and white-glove help.",
    features: ["Team workspaces", "SSO & admin", "Custom tools", "Dedicated support"],
    cta: "Talk to us",
    highlight: false,
  },
];

export const MARQUEE = [
  "Voice-first",
  "Local & private",
  "Agentic",
  "Open source",
  "Zero cloud",
  "Real tasks",
  "MCP tools",
  "Always ready",
];
