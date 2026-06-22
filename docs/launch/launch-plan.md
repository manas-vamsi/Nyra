# NYRA — the $0 launch plan

A realistic, no-budget plan grounded in how indie AI/dev tools actually get
traction in 2025–26: **niche technical communities beat broad launch platforms**,
and one great demo asset does most of the work. Ride the "self-hosted AI goes
mainstream" wave (the PewDiePie moment) with the thing that crowd lacks — a
polished, personal, non-technical-friendly assistant.

**Total spend: $0.** Time, taste, and showing up are the only inputs.

---

## Phase 0 — Make the asset (before announcing anything)

The goal of phase 0 is one screenshot-worthy repo and one shareable video.

- [ ] Repo is presentable: the new `README.md` renders well, has the demo GIF at top
- [ ] Record the demo per [`demo-script.md`](demo-script.md) — the Wi-Fi-off clip
- [ ] Add the 3s Wi-Fi-off GIF to the README hero
- [ ] `npm run build` passes; `/demo` works end-to-end on a clean machine
- [ ] Enable **GitHub Sponsors** on your account (`.github/FUNDING.yml` is ready)
- [ ] Write the posts from [`launch-posts.md`](launch-posts.md) and sit on them
- [ ] Pick a launch weekday (Tue–Thu best)

**Do not announce until the demo video exists.** It's 80% of the launch.

## Phase 1 — Seed the right community (days 1–3)

Start narrow and authentic. One post, fully present in the comments.

- [ ] **r/LocalLLaMA** — the bullseye. Native video upload, honest tone. (post in `launch-posts.md`)
- [ ] Spend the day replying to every comment; convert feedback → GitHub issues
- [ ] Soft mentions where relevant: r/selfhosted, r/privacy (not the same day, not spammy)

Goal: real feedback + the first wave of stars from the exact right people.

## Phase 2 — The launch spike (day ~5–7)

- [ ] **Show HN** ("Show HN: NYRA – …") on a weekday ~8–10am ET. Post the author
      first-comment immediately. Answer everything for the next 3–4 hours.
- [ ] Same morning: **X thread** with the video (thread in `launch-posts.md`)
- [ ] Same day: **Peerlist** + **Fazier** (over-perform Product Hunt for dev tools)
- [ ] Watch GitHub stars → the stars-beget-trending flywheel

A solid HN front-page hit ≈ a few hundred stars in a week. The video + honesty
are what carry it.

## Phase 3 — Compound (ongoing, still $0)

Momentum comes from shipping in public, not from one big day.

- [ ] **Ship an MCP server a week** (maps, email, git…) and post each — drop-in
      via `mcp.json`, so each is cheap content + SEO ("NYRA + <tool>")
- [ ] Short YouTube cut: "I built a private JARVIS that works with no internet"
      — pitch it to local-AI YouTubers for coverage
- [ ] Build a tiny home (GitHub Discussions or a Discord); turn issues into a roadmap
- [ ] "Build in public" updates with real numbers — itself becomes content
- [ ] Convert: stars → Sponsors → (later) a one-time **Pro** unlock

---

## Monetization (when you're ready — no upfront cost)

The open-core path that actually earns for indie devs:

1. **Open-core + one-time Pro license** (primary). Core stays AGPL/free; a
   perpetual one-time unlock (~$39–79) for premium extras — advanced memory,
   a curated MCP "skill" marketplace, multiple personas/voices, custom wake word,
   device sync. License *per major version* (own forever, pay for the next major).
2. **GitHub Sponsors** (immediate, already wired). Tiered perks (name in app,
   priority issues). Won't fund full-time alone but funds early + signals momentum.
3. **B2B / white-label** (later, highest ceiling). Privacy-regulated orgs (legal,
   health, EU SMBs) need on-prem "data never leaves" AI — sell a branded
   deployment + support. AGPL core keeps this lever; commercial license available.

Deliberately **skip a hosted tier early** — it needs servers (cost) and
contradicts the privacy story.

---

## What "good" looks like (sanity targets, not promises)
- Phase 1: a real thread with substantive comments; first ~50–150 stars
- Phase 2: HN front page for a few hours; a few hundred stars cumulatively
- Phase 3: steady star growth from weekly ships; first sponsors

## The one-line bet
Ride the self-hosted-AI wave with the one thing that crowd lacks — *a beautiful,
personal, private assistant that anyone can run* — and monetize via open-core Pro
+ sponsors now, B2B privacy/white-label later.

## Honest caveats
- A no-budget solo launch lives or dies on **reliability** and the **demo**. Nail
  five tools that always work before adding more (the "half-working" trap that
  sinks even Alexa+).
- Don't fake traction (no vote rings). It backfires in exactly these communities.
- Replying well > posting widely. Depth beats spray.
