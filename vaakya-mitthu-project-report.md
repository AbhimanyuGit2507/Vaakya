# Vaakya + Mitthu — Hackathon Project Audit & Build Plan

> **Date:** November 30, 2026 | **Status:** Pre-Build Planning | **Mode:** Hackathon Sprint

---

## Executive Summary

**Vaakya** is a voice-first bilingual language-learning web app for India — Hindi ↔ English — powered by an AI parrot mascot called **Mitthu**. The architecture is well-specified, technically sound for a hackathon, and differentiated by its **resilient 3-tier voice waterfall** that makes the entire demo work with **zero API keys** (using Edge Neural TTS + Local Coach + Browser Web Speech).

The core technical risk is integration complexity across 3 STT providers, 4 LLM providers, and 4 TTS providers in a 24–48h hackathon window. The build plan below is scoped to deliver a **fully working, impressive demo** while flagging smart shortcuts.

---

## Part 1: Idea Audit

### ✅ Strengths

| Area | Assessment |
|---|---|
| **Market fit** | India has 600M+ Hindi speakers trying to learn functional English; this is a massive, underserved gap |
| **UX differentiation** | Voice-first + zero-shame pedagogy is genuinely novel vs existing apps (Duolingo is tap-heavy, not voice-first) |
| **Tech differentiation** | Multi-provider waterfall (Sarvam India-first → Groq → Gemini → Local) is a compelling, demo-able resilience story |
| **Zero-Key Mode** | Strong hackathon angle — judges can test without credentials; Edge TTS + Local Coach = 100% self-contained |
| **Dual-surface UX** | Landing page + phone-in-laptop frame is visually striking and shows strong design thinking |
| **Extensibility story** | Config-driven language expansion to Malayalam, Kannada, Tamil is a credible pitch-deck hook |
| **Code-mix handling** | Accepting Hinglish naturally and tracking Code-Mix% progression is technically sophisticated and culturally honest |

---

### ⚠️ Risks & Audit Findings

#### 🔴 High Risk

| Risk | Detail | Mitigation |
|---|---|---|
| **Model ID uncertainty** | `gemini-3.5-flash-lite` is listed as a "replacement for deprecated gemini-2.5-flash" — this naming doesn't match official Gemini model naming convention (current models are `gemini-2.0-flash-lite`, `gemini-2.5-flash`). The docs show `gemini-3.8-flash` as a current interactions model. | Use `gemini-2.0-flash-lite` as the actual fallback. The spec's label is aspirational. **Low risk to build — just fix the model string.** |
| **Groq model `openai/gpt-oss-120b`** | This model identifier follows an unusual format for Groq. Standard Groq models are `llama-3.3-70b-versatile`, `mixtral-8x7b`, etc. `openai/gpt-oss-120b` may not be live on Groq yet. | Primary: Use `llama-3.3-70b-versatile`. Secondary: `mixtral-8x7b-32768`. The spec already includes this fallback. |
| **Sarvam `sarvam-105b-conversations` availability** | This is a newer Sarvam model — verify it's on the free/trial tier before the hackathon demo. | Test with API key ASAP. Groq fallback already specified. |
| **`msedge-tts` npm package** | This is an unofficial reverse-engineered package that proxies Microsoft Edge's cloud TTS. It may rate-limit or break. | Test install and voice output early in Phase 1. Acceptable hackathon risk as it's zero-key. |

#### 🟡 Medium Risk

| Risk | Detail | Mitigation |
|---|---|---|
| **Build complexity** | The spec defines ~20 components, 6 API routes, 6 lib modules, 2 hooks — that's a full 3-week project compressed | Use the **phased build plan below** — ship a working MVP first, then layer on features |
| **Browser audio autoplay** | Chrome requires user gesture before `AudioContext` plays. Auto-Loop requires careful `AudioContext` resumption. | The `useVoiceEngine` hook's `audioUnlocked` guard is correctly specified — implement it first, it gates all voice UX |
| **MediaRecorder format** | Safari doesn't support `audio/webm` — needs `audio/mp4` fallback | The spec mentions this — ensure the codec detection logic is in Phase 1 |
| **Phone frame scaling** | `390×844` phone inside a `1366×768` laptop screen requires careful CSS — `aspect-[390/844]` with `h-[min(820px,...)]` and internal overflow scroll | Test on 1366px wide early |
| **JSON response reliability from LLMs** | All 4 LLM tiers must return structured JSON. Smaller/local models may hallucinate schema fields | Build a strict JSON parser/validator wrapper in `local-mitthu.ts` and apply it to all LLM responses |

#### 🟢 Low Risk (Well-Specified)

- `/api/health` endpoint — straightforward, well-defined contract
- `data/db.json` atomic file store — simple `fs` read/write with auto-seed
- Docker setup — standard Next.js standalone + Alpine
- Landing page design — clear spec, mostly CSS/component work
- Local Mitthu Coach — deterministic logic, guaranteed to work

---

### 🔍 Architecture Corrections

| Issue | Current Spec | Corrected |
|---|---|---|
| Gemini model name | `gemini-3.5-flash-lite` | Use `gemini-2.0-flash-lite` (or `gemini-2.5-flash` with key) |
| Groq LLM primary | `openai/gpt-oss-120b` | Use `llama-3.3-70b-versatile` as primary, `mixtral-8x7b-32768` as secondary |
| Sarvam TTS speaker | `ishita_enhi_companion` | Verify speaker name in Sarvam docs before hardcoding |
| `Groq Orpheus` TTS | `canopylabs/orpheus-v1-english` | Verify this is live on Groq; it may be `playai-tts` or similar |

---

## Part 2: Build Plan & Phases

> **Hackathon target:** 24–36 hours end-to-end. Each phase is independently demo-able.

---

### Phase Overview

```mermaid
flowchart LR
    P0["Phase 0\nScaffold & Boot\n2h"]
    P1["Phase 1\nCore Voice Engine\n4h"]
    P2["Phase 2\nMitthu Brain\n4h"]
    P3["Phase 3\nPhone UI Shell\n4h"]
    P4["Phase 4\nAll 6 Modules\n6h"]
    P5["Phase 5\nLanding Page\n3h"]
    P6["Phase 6\nTelemetry & Polish\n2h"]
    P7["Phase 7\nDocker & README\n1h"]

    P0 --> P1 --> P2 --> P3 --> P4
    P3 --> P5
    P4 --> P6 --> P7
```

---

### Phase 0 — Scaffold & Boot ⏱ ~2 hours

**Goal:** Next.js app boots, ESLint passes, all files exist (even if empty stubs).

**Deliverables:**
- [ ] `npx create-next-app@latest vaakya-mitthu --typescript --tailwind --app`
- [ ] Install deps: `lucide-react`, `msedge-tts`, `@types/node`
- [ ] Create all file stubs from the spec directory tree (empty exports OK)
- [ ] `tailwind.config.ts` — add custom colors: saffron, teal, ivory, emerald, charcoal
- [ ] `next.config.ts` — set `output: "standalone"`
- [ ] `src/lib/types.ts` — full TypeScript interfaces (`Turn`, `Telemetry`, `Profile`, `DB`, `HealthResponse`, `MitthuResponse`, `STTResponse`, `TTSResponse`)
- [ ] `src/lib/languages.ts` — hi↔en config + ml/kn/ta placeholder stubs
- [ ] `.env.example` with all 3 keys as empty strings
- [ ] `data/.gitkeep`
- [ ] `.gitignore`
- [ ] Verify: `npm run build` passes (zero errors)

**Acceptance:** `http://localhost:3000` loads (even a blank page). `/api/health` returns valid JSON.

---

### Phase 1 — Core Voice Engine ⏱ ~4 hours

**Goal:** A user can tap a button, speak, and hear a response — even with zero API keys.

**Deliverables:**

#### Backend APIs
- [ ] `GET /api/health` — full provider status JSON, never throws
- [ ] `POST /api/stt` — Sarvam → Groq → browser fallback signal (200 always)
- [ ] `POST /api/tts` — Sarvam bulbul → Edge TTS → browser fallback signal (200 always)
- [ ] `src/lib/storage.ts` — atomic `readDB()` / `writeDB()` with auto-seed

#### Client Hook
- [ ] `src/hooks/useVoiceEngine.ts`:
  - States: `idle | listening | processing | speaking | error`
  - `audioUnlocked` guard + silent AudioContext buffer trick
  - `MediaRecorder` with `audio/webm` → `audio/mp4` codec fallback
  - Browser `SpeechRecognition` auto-fallback when STT returns `fallback: "browser_speech"`
  - TTS playback via `<audio>` element with base64 src
  - Browser `speechSynthesis` fallback when TTS returns `fallback: "browser_tts"`
  - Auto-Loop logic (600ms delay + chime + re-trigger)
  - `POST /api/progress` after each turn (async, non-blocking)

**Acceptance:** A minimal test page with one button — tap → speak → Mitthu replies with Edge TTS audio. Works with zero keys.

---

### Phase 2 — Mitthu Brain ⏱ ~4 hours

**Goal:** All LLM logic works, Local Coach is robust, response schema is consistent.

**Deliverables:**

#### Backend
- [ ] `POST /api/mitthu` — full 4-tier waterfall:
  1. Sarvam `sarvam-105b-conversations`
  2. Groq `llama-3.3-70b-versatile` (not `openai/gpt-oss-120b` — verify first)
  3. Gemini `gemini-2.0-flash-lite` (not `gemini-3.5-flash-lite`)
  4. Local Mitthu Coach
- [ ] 8000ms `AbortController` per upstream call
- [ ] Strict JSON response validator (handles malformed LLM output)

#### Local Coach (`src/lib/local-mitthu.ts`)
- [ ] Code-Mix ratio calculator (Devanagari char detection + word count)
- [ ] Intent classifier: `drill | roleplay | quiz | translate | greeting`
- [ ] Response maps per profile × track × scenario
- [ ] Returns full `MitthuResponse` schema with all fields populated
- [ ] Quiz scoring (keyword/phrase matching for oral answers)

#### Prompts (`src/lib/prompts.ts`)
- [ ] Mitthu system prompt variants: `quick | deep | quiz | translate`
- [ ] Per profile modifier: `kid | student | adult`
- [ ] Per track: `hi-to-en | en-to-hi`
- [ ] JSON schema instruction embedded in every prompt

#### Scenarios (`src/lib/scenarios.ts`)
- [ ] All curated scenarios per profile:
  - Kid: 3 adventure stories
  - Student: Tech interview, viva, café ordering
  - Adult: Leave request, delivery call, pharmacy, market negotiation
- [ ] Quiz sets: "Say It Another Way", "Complete the Sentence", "Rapid-Fire"
- [ ] Quick drills: Commute-friendly short prompts per track

**Acceptance:** `POST /api/mitthu` with any input returns valid `MitthuResponse` JSON in all 4 provider scenarios (test with/without keys + simulateZeroKey=true).

---

### Phase 3 — Phone UI Shell ⏱ ~4 hours

**Goal:** The realistic phone frame and bottom-tab navigation shell work on desktop and go full-screen on mobile.

**Deliverables:**

#### Components
- [ ] `MitthuMascot.tsx` — SVG parrot with 5 states: `idle | listening | thinking | speaking | celebrating`
  - Idle: Slight sway animation
  - Listening: Ear/eye focus, subtle bounce
  - Thinking: Eyes up, thought bubble
  - Speaking: Beak opening, soundwave rings
  - Celebrating: Wings spread, confetti

- [ ] `MitthuOrb.tsx` — Tactile voice button:
  - Oversized circular button (min 80px diameter inside phone)
  - Concentric audio-reactive rings (CSS animation driven by state)
  - State-aware color: idle=teal, listening=saffron pulse, speaking=emerald glow, error=red flash
  - Tap to start/stop

- [ ] `PhoneFrame.tsx`:
  - `md+`: Renders full bezel chassis (`rounded-[48px]`, dark ring, Dynamic Island notch, status bar with real time, 5G indicator, battery icon, side buttons SVG, bottom home indicator)
  - `< md`: Renders `children` directly in `min-h-[100dvh] w-full` — no bezel
  - Internal screen area scrolls independently
  - Proper `h-[min(820px,calc(100vh-88px))] aspect-[390/844]` scaling

- [ ] `VaakyaMobileApp.tsx` — Internal phone router:
  - State: `currentScreen` — `onboarding | home | quick | deep | quiz | translate | progress`
  - Bottom nav bar (5 tabs): Home, Quick, Deep, Quiz, Translate (Progress accessible from Home)
  - Conditionally shows `OnboardingFlow` on first visit (localStorage flag)
  - Passes active `profile`, `track`, `simulateZeroKey` props to all child screens

**Acceptance:** Phone frame renders correctly on 1366px+ and disappears on mobile. Bottom nav switches between blank screen placeholders. Mascot animates through states via manual triggers.

---

### Phase 4 — All 6 App Modules ⏱ ~6 hours

**Goal:** Every module is functional end-to-end (voice in → Mitthu response → voice out).

> **Hackathon shortcut:** Build Home Hub + Quick Mode first (highest demo impact). Deep Practice and Quiz second. Translate + Progress last.

#### Priority A (Ship First — 2.5h)

- [ ] `OnboardingFlow.tsx` — 3-step voice onboarding, localStorage persistence, skip option
- [ ] `HomeHub.tsx` — Daily goal ring (SVG), streak counter, quick-launch grid, Mitthu welcome card
- [ ] `QuickMode.tsx` — Distraction-free orb UI, Auto-Loop toggle, transcript card, 0.8× replay, sample chips for mic-less testing

#### Priority B (Ship Second — 2h)

- [ ] `DeepPractice.tsx` — Profile-filtered scenario pills, voice conversation stream, Gentle Echo card, Save to Phrasebook
- [ ] `SpokenQuiz.tsx` — 3 quiz formats, oral grading, star rating celebration, score persistence

#### Priority C (Ship Last — 1.5h)

- [ ] `LiveTranslate.tsx` — Split-panel, swap button, transliteration display, Phrasebook save
- [ ] `ProgressTracker.tsx` — Stat cards, SVG Code-Mix chart, Phrasebook list with slow-replay

#### Backend Support
- [ ] `GET/POST /api/progress` — spoken minutes, streak, quiz scores, code-mix history
- [ ] `GET/POST/DELETE /api/phrasebook` — saved phrases CRUD

**Acceptance:** Full voice turn works in Quick Mode (mic or sample chip → STT → Mitthu → TTS) with all fallback tiers functional.

---

### Phase 5 — Landing Page (`/`) ⏱ ~3 hours

**Goal:** Polished marketing page that sells the product and links to `/app`.

**Deliverables:**
- [ ] `LandingPage.tsx` / `app/page.tsx`:
  - Top navbar with live `/api/health` badge
  - Hero section: headline + Mitthu mascot + phone mockup + trust badges
  - 3 Learner Profile cards with sample dialogues
  - 6 Module feature cards
  - 3-Layer Voice Stack architecture diagram (visual, not Mermaid — custom divs)
  - Live key status indicators per provider
  - Bottom CTA section
  - Footer

**Key design notes:**
- Warm Ivory `#FFFBF5` background, Saffron accents, Teal headers
- Plus Jakarta Sans + Noto Sans Devanagari fonts loaded via `next/font/google`
- Smooth scroll, scroll-triggered fade-in animations
- Fully responsive (mobile-first)

**Acceptance:** `/` looks polished, `/api/health` badge shows correct status, CTA navigates to `/app`.

---

### Phase 6 — Workspace Polish & Telemetry ⏱ ~2 hours

**Goal:** The laptop workspace (`/app`) looks like a studio, telemetry panel is live.

**Deliverables:**
- [ ] `AppWorkspace.tsx` — Deep Slate Studio `#0F172A` background with warm radial glow behind phone
- [ ] Top Studio Bar:
  - Profile pill switcher (3 options)
  - Track switcher (`HI→EN` / `EN→HI`)
  - `"Replay Onboarding"` button
  - **`"Simulate Zero-Key Mode"`** toggle — passes `simulateZeroKey: true` to all API calls
  - API Status badge

- [ ] `TelemetryPanel.tsx` (collapsible right sidebar on `lg+`):
  - Live STT/LLM/TTS provider badges (from last turn's response)
  - Turn latency breakdown bar (STT ms + LLM ms + TTS ms, animated fill)
  - Code-Mix ratio meter (percentage bar, color-coded)
  - 4 Silent-Room Test Chips (match active module + track)
  - Collapse/expand toggle with smooth animation

**Acceptance:** Simulate Zero-Key toggle causes next voice turn to use Local Coach + Edge TTS, Telemetry panel updates to show fallback providers with latency.

---

### Phase 7 — Docker & Documentation ⏱ ~1 hour

**Goal:** `docker compose up --build` works with no `.env` file.

**Deliverables:**
- [ ] `Dockerfile` — multi-stage Node 20 Alpine, Next.js standalone output, `mkdir -p /app/data`
- [ ] `docker-compose.yml` — single service, `3000:3000`, `./data:/app/data` volume, `${VAR:-}` env pattern
- [ ] `README.md`:
  - Project description + screenshots/GIF
  - API Keys table (optional — links to Sarvam, Groq, Gemini AI Studio)
  - Quick start: `docker compose up --build` → `http://localhost:3000`
  - Zero-key mode explanation
  - Architecture diagram (ASCII or screenshot)
  - Local dev: `npm install && npm run dev`
- [ ] Final `npm run build` — zero errors, zero TypeScript warnings

**Acceptance:** Fresh machine with only Docker → `docker compose up --build` → working app at `http://localhost:3000`.

---

## Part 3: Implementation Checklist (Master)

### Environment & Setup
- [ ] Node.js 20+, npm 10+
- [ ] `create-next-app` with TypeScript, Tailwind, App Router
- [ ] `msedge-tts` installed and voice output verified
- [ ] Sarvam API key obtained (free tier at [sarvam.ai](https://sarvam.ai))
- [ ] Groq API key obtained (free at [console.groq.com](https://console.groq.com))
- [ ] Gemini API key obtained (free at [aistudio.google.com](https://aistudio.google.com))

### Critical Path (Must Ship for Demo)
- [ ] `/api/health` returns valid JSON
- [ ] `/api/stt` waterfall works (at least Edge + Browser)
- [ ] `/api/mitthu` waterfall works (at least Local Coach)
- [ ] `/api/tts` waterfall works (at least Edge TTS + Browser)
- [ ] `useVoiceEngine` hook — tap → speak → respond cycle works
- [ ] `PhoneFrame` renders correctly on desktop
- [ ] `QuickMode` — full voice turn demo-able
- [ ] Landing page `/` renders
- [ ] Zero-Key mode works end-to-end

### Nice-to-Have (Ship if Time Allows)
- [ ] All 6 modules fully functional
- [ ] Progress persistence working
- [ ] Phrasebook save/delete
- [ ] Telemetry panel with live latency numbers
- [ ] Docker fully verified
- [ ] Mitthu mascot all 5 animation states

---

## Part 4: Technology Stack Reference

### Frontend
| Technology | Purpose | Why |
|---|---|---|
| Next.js 15+ App Router | Full-stack framework | SSR + API routes in one repo |
| TypeScript | Type safety | Hackathon code quality |
| Tailwind CSS | Styling | Fast UI development |
| lucide-react | Icons | Consistent, lightweight |
| Plus Jakarta Sans | Latin typography | Modern, clean |
| Noto Sans Devanagari | Hindi script | Proper Devanagari rendering |

### Backend / APIs
| Provider | Service | Model | Key |
|---|---|---|---|
| Sarvam AI | STT | `saaras:v4` | `SARVAM_API_KEY` |
| Sarvam AI | LLM | `sarvam-105b-conversations` | `SARVAM_API_KEY` |
| Sarvam AI | TTS | `bulbul:v4-flash` | `SARVAM_API_KEY` |
| Groq | STT | `whisper-large-v3-turbo` | `GROQ_API_KEY` |
| Groq | LLM | `llama-3.3-70b-versatile` | `GROQ_API_KEY` |
| Groq | TTS | `canopylabs/orpheus-v1-english` | `GROQ_API_KEY` |
| Google Gemini | LLM | `gemini-2.0-flash-lite` ⚠️ | `GEMINI_API_KEY` |
| msedge-tts | TTS | `hi-IN-SwaraNeural` / `en-IN-NeerjaNeural` | None (zero-key) |
| Browser APIs | STT | `SpeechRecognition` | None (zero-key) |
| Browser APIs | TTS | `speechSynthesis` | None (zero-key) |
| Local Coach | LLM | Deterministic engine | None (zero-key) |

> [!WARNING]
> Spec lists `gemini-3.5-flash-lite` and `openai/gpt-oss-120b` — these model IDs are **unverified**. Use `gemini-2.0-flash-lite` and `llama-3.3-70b-versatile` respectively as safe, confirmed alternatives.

### Storage
| Component | Technology | Location |
|---|---|---|
| Session state | `localStorage` | Browser |
| Persistent data | `data/db.json` (atomic JSON) | Server filesystem |
| Docker persistence | Volume mount `./data:/app/data` | Host directory |

---

## Part 5: Hackathon Execution Timeline

```mermaid
flowchart LR
    H0["Hour 0\nKickoff\nPhase 0"]
    H2["Hour 2\nScaffold Done\nPhase 1 start"]
    H6["Hour 6\nVoice Engine\nPhase 2 start"]
    H10["Hour 10\nMitthu Brain\nPhase 3 start"]
    H14["Hour 14\nPhone Shell\nPhases 4+5 parallel"]
    H22["Hour 22\nModules + Landing\nPhase 6 start"]
    H26["Hour 26\nPolish\nPhase 7"]
    H28["Hour 28\nDocker + README\nSubmit-ready"]

    H0 --> H2 --> H6 --> H10 --> H14 --> H22 --> H26 --> H28
```

| Hour | Phase | Milestone |
|---|---|---|
| 0–2 | Phase 0 | Repo scaffolded, all stubs created, `npm run dev` works |
| 2–6 | Phase 1 | Full voice turn works (mic → STT → TTS → audio), zero-key mode works |
| 6–10 | Phase 2 | Mitthu responds intelligently, Local Coach fully functional |
| 10–14 | Phase 3 | Phone frame on desktop, bottom nav, Mascot animating |
| 14–20 | Phase 4A+4B | Home Hub + Quick Mode + Deep Practice + Spoken Quiz functional |
| 20–23 | Phase 5 | Landing page complete |
| 23–25 | Phase 4C | Live Translate + Progress Tracker |
| 25–27 | Phase 6 | Telemetry panel, Zero-Key toggle, workspace polish |
| 27–28 | Phase 7 | Docker, README, final build check |

---

## Part 6: Recommended First Commands

```bash
# 1. Create the project
cd /home/abhimanyu/Projects/Vaakya
npx create-next-app@latest . --typescript --tailwind --app --src-dir --import-alias "@/*"

# 2. Install dependencies
npm install lucide-react msedge-tts

# 3. Install dev dependencies
npm install -D @types/node

# 4. Start dev server
npm run dev
```

---

## Part 7: Potential Differentiators for Judges

1. **"Simulate Zero-Key Mode" toggle** — Live demo of graceful degradation. No other hackathon project shows the fallback chain in real-time.
2. **Code-Mix % tracking** — Visualizing Hinglish → English progression is data-backed pedagogy, not gimmick.
3. **Mitthu's Gentle Echo Correction** — Zero shame, acknowledge intent, echo natural phrasing. Pedagogically defensible.
4. **India-First provider chain** — Sarvam leads, then Groq, then Gemini. Shows research into the ecosystem.
5. **Bidirectional** — HI→EN *and* EN→HI in one app. Useful for English speakers learning Hindi too.
6. **Extensible language config** — Coming Soon: Malayalam, Kannada, Tamil. Shows product roadmap thinking.
7. **Full Docker single-command deploy** — No setup friction for judges.

---

> [!TIP]
> **Hackathon focus order:** Get the voice loop working first (Phase 1). A crappy-looking app that actually talks is more impressive than a beautiful app that's silent. Voice → Polish → Features.

> [!IMPORTANT]
> **Before the hackathon starts:** Get Sarvam, Groq, and Gemini API keys. Test `msedge-tts` locally. Confirm Groq's LLM model names at [console.groq.com/docs/models](https://console.groq.com/docs/models).

---

*Report generated: November 30, 2026 | Vaakya + Mitthu Hackathon Sprint*
