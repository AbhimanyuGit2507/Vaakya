# Vaakya — Voice-First Bilingual Coach for India

**Vaakya** lets anyone across **India's Top 5 languages (Hindi, Bengali, Marathi, Telugu, Tamil)** learn **English**—or switch direction to learn any of those 5 languages **from English**—purely by speaking aloud with **Mitthu**, an encouraging, judgment-free parrot coach.

> Built from scratch during the hackathon (`10,500+` lines of custom TypeScript/React/Web Audio DSP code). Boots with **zero `.env` file and zero API keys** in one Docker command or on serverless hosts.

---

## Live Deployments

- **GitHub Repository:** https://github.com/AbhimanyuGit2507/Vaakya
- **Vercel URL:** https://vaakya-eight.vercel.app
- **Render URL:** https://vaakya-co8x.onrender.com

---

## Quick Start with Docker (1-Command Zero-Key Setup)

Vaakya runs out of the box with **zero `.env` file and zero API keys** using **Browser Web Speech + Web Audio DSP**, **Segmented Multi-Voice Edge Neural TTS** (`hi-IN-SwaraNeural`, `bn-IN-TanishaaNeural`, `mr-IN-AarohiNeural`, `te-IN-ShrutiNeural`, `ta-IN-PallaviNeural` + `en-IN-NeerjaExpressiveNeural`), and the **Local Multilingual Mitthu Coach**.

### 1. Prerequisites

Ensure Docker Engine (or Docker Desktop on macOS / Windows) and Docker Compose v2 are installed:

```bash
docker --version
docker compose version
```

### 2. Clone & Start the App (No `.env` Required)

```bash
git clone https://github.com/AbhimanyuGit2507/Vaakya.git
cd Vaakya
docker compose up --build
```

*(To run in the background instead, use `docker compose up -d --build`.)*

Wait ~15 seconds for Next.js standalone startup and the built-in container healthcheck (`docker compose ps` will show `(healthy)`), then open:

- **[http://localhost:3000](http://localhost:3000)** — Landing overview & live `/api/health` engine readiness status
- **[http://localhost:3000/app](http://localhost:3000/app)** — Interactive mobile-first Vaakya voice coach

> **Microphone note:** `http://localhost:3000` is treated as a browser secure context in Chrome/Edge, so microphone speech capture and Web Audio DSP telemetry work immediately when you grant mic access.

### 3. Verify Running Container & Zero-Key Readiness

```bash
docker compose ps
curl -s http://localhost:3000/api/health
```

- Without any `.env` file or keys, `/api/health` returns HTTP `200`, `"storage": "ok"`, `"edgeTts": "available (zero-key)"`, `"localCoach": "available (zero-key)"`, and `"API key not set"` for optional cloud tiers.
- Phrasebook & streak persistence are stored cleanly inside the managed Docker named volume `vaakya_data` (`/app/data/db.json`), avoiding host file-permission issues across Linux, macOS, and Windows.

### 4. Useful Docker Commands & Troubleshooting

| Task | Command |
|---|---|
| Run detached in background | `docker compose up -d --build` |
| Stream server logs | `docker compose logs -f vaakya` |
| Stop containers (keep saved phrasebook data) | `docker compose down` |
| Stop containers and reset saved data volume | `docker compose down -v` |
| Run on a different host port if `3000` is busy | `docker build -t vaakya . && docker run -p 3001:3000 vaakya` |
| Enable optional cloud AI keys with Docker | `cp .env.example .env` (add real keys), then `docker compose up -d` |

---

## Local Node.js Setup (Without Docker)

Requires **Node.js 20+** and npm:

```bash
git clone https://github.com/AbhimanyuGit2507/Vaakya.git
cd Vaakya
npm ci
npm run build
npm run start
```

Or for hot-reload development:

```bash
npm ci
npm run dev
```

Open **[http://localhost:3000](http://localhost:3000)** (landing) or **[http://localhost:3000/app](http://localhost:3000/app)** (app).

---

## Optional Environment Variables (`.env.example`)

Copy `.env.example` to `.env` **only** if you want optional cloud tiers; otherwise skip this step completely:

| Variable | Provider | Models Used | Role |
|---|---|---|---|
| `SARVAM_API_KEY` | Sarvam AI (Tier 1) | `saaras:v4`, `sarvam-105b-conversations`, `bulbul:v4-flash` | Indic/code-mixed STT, coaching LLM, companion TTS |
| `GROQ_API_KEY` | Groq (Tier 2) | `whisper-large-v3-turbo`, `openai/gpt-oss-120b`, `canopylabs/orpheus-v1-english` | Fast word-timestamped transcription (`verbose_json`), LLM & English TTS |
| `GEMINI_API_KEY` | Google Gemini (Tier 2) | `gemini-3.5-flash-lite` | Fast structured JSON bilingual coaching |

*(Note: Placeholder strings starting with `your_` from `.env.example` are safely ignored automatically.)*

---

## Key Capabilities Built

1. **Bidirectional Top 5 Indian Languages ↔ English (10 Active Tracks):**
   - `HI ↔ EN` (`hi-IN`), `BN ↔ EN` (`bn-IN`), `MR ↔ EN` (`mr-IN`), `TE ↔ EN` (`te-IN`), `TA ↔ EN` (`ta-IN`), plus config-driven extension hooks in [`src/lib/languages.ts`](src/lib/languages.ts).
2. **Real-Time Speech Delivery & Pronunciation Analysis (All Tiers Including Free Tier):**
   - [`src/lib/audio-analysis.ts`](src/lib/audio-analysis.ts) attaches a `25 Hz` Web Audio `AnalyserNode` (`AudioContext`) to capture real acoustic frames during **both** Cloud `MediaRecorder` and Free Browser `Web SpeechRecognition`:
     - **Speed:** Active speech WPM (`Slow`, `Steady`, `Lively`, `Rushed`).
     - **Speaking Rhythm:** Fluency score (`0–100`), pause & hesitation counting, merged with Groq Whisper word timestamps when configured.
     - **Tone & Intonation:** Autocorrelation F0 pitch contour (`72–420 Hz`), semitone span, and voiced dBFS energy.
     - **Pronunciation Clarity:** Consonant crispness (`2.2–6 kHz` energy ratio), ASR confidence/logprobs, and phonetic word-level alignment (`alignWordsPhonetic`).
3. **Segmented Bilingual Multi-Voice Neural TTS & Script-Locked STT:**
   - `/api/tts` automatically splits mixed-script replies into Indic segments (`hi-IN-SwaraNeural`, `bn-IN-TanishaaNeural`, `mr-IN-AarohiNeural`, `te-IN-ShrutiNeural`, `ta-IN-PallaviNeural`) and English segments (`en-IN-NeerjaExpressiveNeural`), synthesizing concurrently and concatenating seamlessly.
   - 1-tap `🎙️ English / <Native>` microphone mode prevents English words from being mis-transliterated into regional scripts.
4. **Duolingo-Inspired Mobile Workspace & Dynamic Personalization:**
   - **Dynamic Name + Age Onboarding:** Immediately unlocks audio and plays Mitthu's personalized voice greeting, with live `idle` / `listening` / `thinking` / `speaking` / `celebrating` emotes and multi-turn typed or spoken chat.
   - **Stepping-Stone Learning Path:** Unit 1 & Unit 2 regional curriculum, Quick Commute Talk (Auto-Loop + Reverse-Parrot), Roleplay Stories, 3-Format Spoken Quiz, Live Voice Bridge, and Spoken Phrasebook with `1.0×` / `0.8×` replay.
5. **3-Tier Fault-Tolerant Voice Pipeline:**
   - **STT (`/api/stt`):** `Sarvam saaras:v4` → `Groq whisper-large-v3-turbo (verbose_json)` → `Web SpeechRecognition + WebAudio DSP`
   - **LLM (`/api/mitthu`):** `Sarvam sarvam-105b-conversations` → `Groq openai/gpt-oss-120b` → `Gemini gemini-3.5-flash-lite` → `Local Multilingual Mitthu Coach`
   - **TTS (`/api/tts`):** `Sarvam bulbul:v4-flash` → `Segmented Edge Neural TTS (zero-key)` → `Groq Orpheus` → `Browser speechSynthesis`
