# Vaakya — Voice-First Bilingual Coach for India

**Vaakya** lets anyone across **India's Top 5 languages (Hindi, Bengali, Marathi, Telugu, Tamil)** learn **English**—or switch direction to learn any of those 5 languages **from English**—purely by speaking aloud with **Mitthu**, an encouraging, judgment-free parrot coach.

> Built from scratch during the hackathon (`10,500+` lines of custom TypeScript/React/Web Audio DSP code). Boots with **zero `.env` file and zero API keys** in one Docker command or on serverless hosts.

---

## Live Deployments

- **GitHub Repository:** https://github.com/AbhimanyuGit2507/Vaakya
- **Vercel URL:** *(live URL added once deployed)*
- **Render URL:** *(live URL added once deployed)*

---

## Quick Start (Zero-Key & No `.env` Required)

Vaakya runs out of the box with **zero secret keys** using **Browser Web Speech + Web Audio DSP**, **Edge Neural TTS** (`msedge-tts` across `hi-IN`, `bn-IN`, `mr-IN`, `te-IN`, `ta-IN`, `en-IN`), and the **Local Multilingual Mitthu Coach**.

### Single-Command Docker

```bash
docker compose up --build
```

Then open:
- **[http://localhost:3000](http://localhost:3000)** — Marketing overview & live `/api/health` engine readiness status
- **[http://localhost:3000/app](http://localhost:3000/app)** — Interactive mobile-first Vaakya experience

No `.env` file is needed. If cloud keys are unset, `/api/health` and the UI explicitly report `"API key not set"` for optional cloud tiers and automatically operate on the zero-key tier.

### Local Node Development

```bash
npm install
npm run dev
```

---

## Optional Environment Variables (`.env.example`)

Copy `.env.example` to `.env` only if you want optional cloud tiers; otherwise skip this step completely:

| Variable | Provider | Models Used | Role |
|---|---|---|---|
| `SARVAM_API_KEY` | Sarvam AI (Tier 1) | `saaras:v4`, `sarvam-105b-conversations`, `bulbul:v4-flash` | Indic/code-mixed STT, coaching LLM, companion TTS |
| `GROQ_API_KEY` | Groq (Tier 2) | `whisper-large-v3-turbo`, `openai/gpt-oss-120b`, `canopylabs/orpheus-v1-english` | Fast word-timestamped transcription (`verbose_json`), LLM & English TTS |
| `GEMINI_API_KEY` | Google Gemini (Tier 2) | `gemini-3.5-flash-lite` | Fast structured JSON bilingual coaching |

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
3. **Duolingo-Inspired Mobile Workspace & Dynamic Personalization:**
   - **Dynamic Name + Age Onboarding:** Automatically adapts coaching tone and starter scenarios (`kid`, `student`, `adult`) without age-bracket boxes.
   - **Stepping-Stone Learning Path:** Quick Commute Talk (Hands-Free Auto-Loop + Reverse-Parrot), Roleplay Stories, 3-Format Spoken Quiz, Live Voice Bridge, and Spoken Phrasebook with `1.0×` / `0.8×` audio replay.
4. **3-Tier Fault-Tolerant Voice Pipeline:**
   - **STT (`/api/stt`):** `Sarvam saaras:v4` → `Groq whisper-large-v3-turbo (verbose_json)` → `Web SpeechRecognition + WebAudio DSP`
   - **LLM (`/api/mitthu`):** `Sarvam sarvam-105b-conversations` → `Groq openai/gpt-oss-120b` → `Gemini gemini-3.5-flash-lite` → `Local Multilingual Mitthu Coach`
   - **TTS (`/api/tts`):** `Sarvam bulbul:v4-flash` → `Edge Neural TTS (6 Indian voices zero-key)` → `Groq Orpheus` → `Browser speechSynthesis`
