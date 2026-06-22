# NYRA — the "turn off Wi-Fi" demo video

**Goal:** in 60–90 seconds, prove the one thing no cloud assistant can claim —
*it's private and it's yours, and here's the proof.* This single clip is your
most shareable launch asset (HN, Reddit, X, Product Hunt thumbnail).

**Format:** screen recording of `/demo` + a webcam corner (optional) + your real
voice. No music needed; if you add it, keep it low. Record at 1080p, 30fps.
Keep it **under 90s** — the first 5 seconds decide whether it spreads.

**Tools (all free):** OBS Studio (capture), any phone for the Wi-Fi reveal,
Shotcut/CapCut (trim). Total cost: $0.

---

## The hook (0:00–0:06) — lead with the payoff, not the setup

> On screen: NYRA `/demo`, orb idle. Big and clean.
> **VO:** "This is a voice assistant that runs entirely on my laptop. Watch — I'm
> going to unplug the internet, and it'll keep working."

Do **not** open with "Hi, today I want to show you…". Open with the claim.

## Beat 1 — it actually does things (0:06–0:30)

> Flip on **Agent mode**. Speak naturally, one task per breath:
> - "What time is it in Tokyo?" → answer + `clock` chip
> - "What's 18% of 2,450?" → answer + `calculator` chip
> - "Remember my coffee order is a flat white." → `saved to memory` chip
>
> **VO:** "It's not just chat — it uses tools. And every action it takes shows up
> right here." (point at the tool chips)

Why this beat: kills the #1 complaint about cloud assistants — "it can't actually
*do* anything." Show the chips; they're proof of real tool calls.

## Beat 2 — the confirm gate (0:30–0:45)

> Say: "Create a file called todo.txt with my plan for today."
> The **Confirm card** appears. Pause on it.
>
> **VO:** "Anything that writes, deletes, or spends money asks me first. It
> can't go rogue." (click **Confirm**, file appears in the Files tab)

Why: trust. This is the antidote to "AI agents are scary." Let the card breathe
on screen for a full 2 seconds.

## Beat 3 — THE MOMENT (0:45–1:05) — turn off Wi-Fi

> Physically toggle Wi-Fi off (show the menu bar / phone in frame). The status
> chip can show offline.
>
> **VO:** "Now we're fully offline. No cloud. No internet." (pause)
> Then: "What time is it, and what's my coffee order?"
> → It answers instantly, recalls the flat white.
>
> **VO:** "Still works. Because it was never talking to anyone but me."

This is the climax. Make the Wi-Fi-off action **unambiguous and visible** — that's
the proof people screenshot and argue about in the comments. Hold for impact.

## Close (1:05–1:20) — name it, then the ask

> Rename the agent in the UI (Riya → your name). It updates everywhere.
>
> **VO:** "It's yours — you even name it. It's free, it's open source, and it
> never phones home. Link in the description."

End card (3s, static): **NYRA · runs on your machine · github.com/manas-vamsi/Nyra**

---

## Editing checklist
- [ ] First 5s contain the claim + the promise of the Wi-Fi reveal
- [ ] Tool chips clearly visible (zoom/crop if needed)
- [ ] Wi-Fi-off moment is obvious on camera (the whole video hinges on it)
- [ ] No dead air; cut every pause >1s except the deliberate ones above
- [ ] Captions burned in (most people watch muted) — CapCut auto-captions are fine
- [ ] Under 90s for X/Reddit; a 3–5 min "how I built it" cut works for YouTube
- [ ] Export 1080p MP4; also grab a 3s GIF of the Wi-Fi moment for the README

## Repurpose the one recording into
- **README GIF** — the Wi-Fi-off moment (3s loop)
- **X post** — full 80s clip + the thread in `launch-posts.md`
- **r/LocalLLaMA** — same clip, native upload (don't link out; Reddit buries links)
- **YouTube** — longer "private JARVIS, no internet" cut riding the self-hosted-AI wave
- **Product Hunt / Peerlist / Fazier** — the clip as the gallery hero
