/**
 * Stub voice agent — Phase 1 only.
 * Canned, intent-matched replies so the voice UI feels alive before the real
 * local pipeline (Ollama + MCP) is wired in Phase 2/3. Swap `respond()` for a
 * call into apps/server later; the UI contract stays the same.
 */

export interface Intent {
  match: RegExp;
  reply: string;
}

const INTENTS: Intent[] = [
  {
    match: /\b(biryani|food|order|eat|hungry|dinner|lunch|pizza)\b/i,
    reply:
      "On it. I found your usual spot, added the family pack to the cart, and I'm holding checkout for your confirmation. Want me to place it?",
  },
  {
    match: /\b(pharmacy|medicine|chemist|drug ?store|clinic)\b/i,
    reply:
      "There are two pharmacies open now within 2 kilometres. The closest is 24/7 — I'm routing you there. Shall I start navigation?",
  },
  {
    match: /\b(weather|umbrella|rain|cold|hot|temperature|forecast)\b/i,
    reply:
      "It's 24 degrees and clear now, but there's an 80 percent chance of rain after 4pm. I'd carry an umbrella — I set a reminder so you don't forget.",
  },
  {
    match: /\b(email|inbox|mail|messages|unread)\b/i,
    reply:
      "You have 12 unread emails. Three look like they need a reply today. I can read you the highlights or draft responses — which would you like?",
  },
  {
    match: /\b(cab|taxi|uber|ride|airport|flight|drive)\b/i,
    reply:
      "I've got a quote for a cab to the airport at 6pm. It's about 35 minutes with current traffic. Say the word and I'll confirm the booking.",
  },
  {
    match: /\b(timer|focus|pomodoro|remind|reminder|alarm)\b/i,
    reply:
      "Done. Focus mode is on — lo-fi playing, notifications muted, and a 25-minute timer is running. I'll chime when it's time for a break.",
  },
  {
    match: /\b(music|play|song|playlist|spotify)\b/i,
    reply:
      "Starting your focus playlist now, kept low so we can still talk. Want me to skip anything or turn it up?",
  },
  {
    match: /\b(navigate|directions|route|map|near ?me|where)\b/i,
    reply:
      "Found it. It's a 12-minute drive from here — I've plotted the fastest route avoiding the highway closure. Ready when you are.",
  },
  {
    match: /\b(who are you|what can you do|help|hello|hi|hey|riya)\b/i,
    reply:
      "I'm Riya — your local voice agent. I can find things, book and order, navigate, manage reminders and more, all on your machine. Try “order my usual biryani.”",
  },
  {
    match: /\b(buy|pay|purchase|transfer|send money|book)\b/i,
    reply:
      "I've prepared everything and paused right before the payment. I never spend money without a clear yes — should I go ahead and confirm?",
  },
];

const FALLBACKS = [
  "Got it. In the full version I'd reason through that and call the right tools to do it for you — for now I'm running on canned replies while the local pipeline is wired up.",
  "I hear you. Once my local models are connected I'll actually carry that out, step by step, and confirm before anything irreversible.",
  "Noted. This is a preview, so I'm responding from a script — but the real Riya would plan that task and get it done locally.",
];

export const SUGGESTIONS = [
  "Order my usual biryani",
  "Find a pharmacy open now",
  "Do I need an umbrella today?",
  "Set a 25-minute focus timer",
];

/** Return the agent's canned reply for a given user utterance. */
export function respond(input: string, name = "Riya"): string {
  const text = input.trim();
  const out = (s: string) => s.replace(/Riya/g, name);
  if (!text) return out(FALLBACKS[0]);
  for (const intent of INTENTS) {
    if (intent.match.test(text)) return out(intent.reply);
  }
  // deterministic-ish fallback based on length so repeat inputs vary
  return out(FALLBACKS[text.length % FALLBACKS.length]);
}

/** Rough "thinking" latency to mimic on-device inference (ms). */
export function thinkingDelay(): number {
  return 1100 + Math.floor((typeof performance !== "undefined" ? performance.now() : 0) % 900);
}
