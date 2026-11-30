"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Mic,
  Cpu,
  Volume2,
  Zap,
  BookOpen,
  HelpCircle,
  ArrowLeftRight,
  BarChart3,
  Sparkles,
  CheckCircle2,
  ShieldCheck,
  Globe,
} from "lucide-react";
import { MitthuMascot } from "@/components/MitthuMascot";
import {
  INDIC_LANGUAGE_ORDER,
  INDIC_LANGUAGES,
  LEARNER_PROFILES,
  UPCOMING_LANGUAGES,
} from "@/lib/languages";
import type { HealthResponse, LearnerProfile } from "@/lib/types";

const MODULE_CARDS = [
  {
    title: "Top 5 Indian Languages",
    desc: "Learn English from Hindi, Bengali, Marathi, Telugu, or Tamil—or flip direction to speak any of the 5.",
    Icon: Sparkles,
    badge: "Bidirectional",
    color: "text-[#D96B07] bg-[#FFF7ED] border-[#FF8A1E]/40",
  },
  {
    title: "Real-Time Delivery Coach",
    desc: "Measures tone/pitch, speed (WPM), speaking rhythm, and word pronunciation clarity even in zero-key mode.",
    Icon: Zap,
    badge: "Mic + DSP",
    color: "text-[#D96B07] bg-[#FFF7ED] border-[#FF8A1E]/40",
  },
  {
    title: "Deep Practice Roleplays",
    desc: "Profile-tailored stories & real Indian calls with Gentle Echo cards and 0.8× slow replay.",
    Icon: BookOpen,
    badge: "Zero Shame",
    color: "text-[#14844A] bg-[#DCFCE7] border-[#A7F3D0]",
  },
  {
    title: "3-Format Spoken Quiz",
    desc: "Say It Another Way, Complete Aloud, and Rapid-Fire oral drills graded on meaning & clarity.",
    Icon: HelpCircle,
    badge: "Oral Grading",
    color: "text-[#CA8A04] bg-[#FEF9C3] border-[#FACC15]",
  },
  {
    title: "Live Voice Bridge",
    desc: "Instant bidirectional EN ⇄ HI/BN/MR/TE/TA voice bridge with script transliteration & saved audio.",
    Icon: ArrowLeftRight,
    badge: "10 Tracks",
    color: "text-[#14844A] bg-[#DCFCE7] border-[#A7F3D0]",
  },
  {
    title: "Code-Mix & Phrasebook",
    desc: "Track your target-language ratio climb over sessions and replay saved phrases anytime.",
    Icon: BarChart3,
    badge: "Persisted",
    color: "text-[#CC3B58] bg-[#FFF1F4] border-[#F45D7B]/50",
  },
];

export function LandingPage() {
  const [health, setHealth] = useState<HealthResponse | null>(null);

  useEffect(() => {
    fetch("/api/health", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: HealthResponse) => setHealth(d))
      .catch(() => {});
  }, []);

  const anyCloud = Boolean(
    health?.providers.sarvam.configured ||
      health?.providers.groq.configured ||
      health?.providers.gemini.configured
  );

  return (
    <div className="min-h-screen bg-[#FFFDF7] text-[#0F3D3A] flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-[#FFFDF7] border-b-2 border-[#E3ECE7]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-[72px] flex items-center justify-between gap-4">
          <Link
            href="/"
            aria-label="Vaakya Home"
            className="flex items-center py-1.5 shrink-0"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/logo.webp"
              alt="Vaakya"
              width={732}
              height={617}
              className="h-12 sm:h-14 w-auto object-contain"
            />
          </Link>

          <nav className="hidden md:flex items-center gap-6 font-display text-sm font-semibold text-[#4B6B68]">
            <a
              href="#profiles"
              className="hover:text-[#0F3D3A] transition-colors"
            >
              Profiles
            </a>
            <a
              href="#features"
              className="hover:text-[#0F3D3A] transition-colors"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="hover:text-[#0F3D3A] transition-colors"
            >
              How It Works
            </a>
            <a
              href="#voice-stack"
              className="hover:text-[#0F3D3A] transition-colors"
            >
              Voice Stack
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <span
              className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-display text-xs font-semibold border-2 ${
                anyCloud
                  ? "bg-[#DCFCE7] border-[#1CB063] text-[#14844A]"
                  : "bg-[#DCFCE7] border-[#A7F3D0] text-[#0F3D3A]"
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-[#1CB063] animate-pulse" />
              {health
                ? anyCloud
                  ? "Voice Stack Ready"
                  : "Zero-Key Fallback Active"
                : "Checking Engine..."}
            </span>

            <Link
              href="/app"
              className="btn-vaakya-primary !py-2.5 !px-5 !rounded-full text-sm inline-flex items-center gap-1.5"
            >
              <span>Launch App</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b-2 border-[#E3ECE7]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 lg:py-16 grid lg:grid-cols-12 gap-10 items-center">
          {/* Left Column */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#DCFCE7] border-2 border-[#A7F3D0] font-display text-xs font-semibold text-[#14844A]">
              <Sparkles className="w-3.5 h-3.5 text-[#FF8A1E]" />
              <span>Voice-First · Code-Mix Friendly · Built for India</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#0F3D3A] leading-[1.12]">
              Speak Across India with{" "}
              <span className="text-[#FF8A1E]">Zero Fear.</span>
            </h1>

            <p className="text-base sm:text-lg font-semibold text-[#4B6B68] leading-relaxed max-w-xl">
              Meet <strong className="text-[#0F3D3A]">Mitthu</strong>, your
              warm AI parrot voice tutor for English ↔ Hindi, Bengali, Marathi,
              Telugu & Tamil. Real-time coaching on meaning, tone, pace, rhythm,
              and pronunciation—zero shaming.
            </p>

            <div className="flex flex-wrap items-center gap-3.5">
              <Link
                href="/app"
                className="btn-vaakya-saffron text-base inline-flex items-center gap-2"
              >
                <span>Open Interactive App</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#voice-stack"
                className="btn-vaakya-ghost text-base inline-flex items-center gap-2"
              >
                <span>Explore Architecture</span>
              </a>
            </div>

            {/* Trust Badges */}
            <div className="flex flex-wrap gap-2.5 pt-1">
              {[
                "5 Indic Languages ⇄ EN",
                "Tone, Pace & Clarity DSP",
                "Zero-Key Docker Ready",
              ].map((badge) => (
                <span
                  key={badge}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border-2 border-[#E3ECE7] border-b-[4px] font-display text-xs font-semibold text-[#0F3D3A]"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#1CB063]" />
                  {badge}
                </span>
              ))}
            </div>
          </div>

          {/* Right Column: Elevated Flat-Vector Phone Preview */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-full max-w-[338px] rounded-[40px] bg-[#0F3D3A] border-2 border-[#1E5652] p-3 phone-chassis-shadow md:rotate-1 hover:rotate-0 transition-transform duration-200">
              <div className="rounded-[30px] bg-[#FFFDF7] p-4 space-y-3.5">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-1 rounded-full bg-[#DCFCE7] border border-[#1CB063] text-[#14844A] font-display text-[10px] font-bold">
                    HI → EN · Gentle Echo
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-[#FEF9C3] border border-[#FACC15] text-[#CA8A04] font-display text-[10px] font-bold">
                    Code-Mix 68%
                  </span>
                </div>

                <div className="card-vaakya !p-3 flex items-center gap-3">
                  <MitthuMascot state="speaking" size="md" />
                  <div>
                    <p className="font-display text-xs font-bold text-[#0F3D3A]">
                      Mitthu is coaching
                    </p>
                    <p className="text-[11px] font-semibold text-[#4B6B68]">
                      Sarvam + Edge Neural TTS
                    </p>
                    <div className="flex items-center gap-1 mt-1.5 h-4">
                      {[10, 16, 12, 16, 9, 14].map((h, i) => (
                        <span
                          key={i}
                          className="w-1.5 rounded-full bg-[#1CB063] animate-soundwave"
                          style={{
                            height: `${h}px`,
                            animationDelay: `${i * 90}ms`,
                          }}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Sample Hinglish Bubble */}
                <div className="flex justify-end">
                  <div className="bg-[#FF8A1E] border-2 border-[#D96B07] border-b-[4px] text-white rounded-3xl rounded-tr-sm px-3.5 py-2 text-xs font-bold max-w-[88%]">
                    “Mujhe kal urgent kaam hai, boss se leave chahiye.”
                  </div>
                </div>

                {/* Mitthu Gentle Echo Bubble */}
                <div className="card-vaakya-correct !p-3 space-y-1">
                  <span className="font-display text-[10px] font-bold uppercase tracking-wider text-[#14844A]">
                    Mitthu Gentle Echo
                  </span>
                  <p className="text-xs font-extrabold text-[#0F3D3A]">
                    “Could I please take leave tomorrow for an urgent matter?”
                  </p>
                  <p className="text-[11px] font-semibold text-[#4B6B68] indic-text">
                    अरे वाह! बिल्कुल साफ़ कहा — try repeating it once aloud!
                  </p>
                </div>

                <Link
                  href="/app"
                  className="btn-vaakya-primary w-full !py-2.5 !px-4 text-xs flex items-center justify-center gap-1.5"
                >
                  <Mic className="w-3.5 h-3.5" />
                  <span>Try Live inside Interactive Phone →</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Learner Profiles Strip */}
      <section
        id="profiles"
        className="max-w-6xl mx-auto px-4 sm:px-6 py-14 w-full"
      >
        <div className="text-center max-w-2xl mx-auto mb-9">
          <span className="inline-block font-display text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#DCFCE7] border border-[#A7F3D0] text-[#14844A]">
            Adaptive Personas
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F3D3A] mt-2">
            Tailored for Kids, Students & Working Adults
          </h2>
          <p className="text-sm font-semibold text-[#4B6B68] mt-2">
            Mitthu shifts tone, vocabulary, and roleplay stories to match your
            stage of life.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {(["kid", "student", "adult"] as LearnerProfile[]).map((key) => {
            const p = LEARNER_PROFILES[key];
            return (
              <div
                key={p.id}
                className="card-vaakya flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-display text-lg font-bold text-[#0F3D3A]">
                      {p.label}
                    </span>
                    <span
                      className="font-display text-xs font-semibold px-3 py-1 rounded-full text-white border-2 border-[#0F3D3A]/20"
                      style={{ backgroundColor: p.accentColor }}
                    >
                      {p.ageGroup}
                    </span>
                  </div>
                  <p className="font-display text-xs font-semibold text-[#14844A] mt-1">
                    Persona: {p.mitthuPersona}
                  </p>
                  <p className="text-sm font-semibold text-[#4B6B68] mt-2">
                    {p.tagline}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#FFFDF7] border-2 border-[#E3ECE7] p-3 space-y-2 text-xs">
                  <div>
                    <span className="font-display font-bold text-[#D96B07]">
                      Learner:{" "}
                    </span>
                    <span className="font-semibold text-[#0F3D3A]">
                      “{p.sampleDialogue.user}”
                    </span>
                  </div>
                  <div>
                    <span className="font-display font-bold text-[#14844A]">
                      Mitthu:{" "}
                    </span>
                    <span className="font-semibold text-[#4B6B68]">
                      “{p.sampleDialogue.mitthu}”
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6 Voice-First Modules Grid */}
      <section
        id="features"
        className="bg-white border-y-2 border-[#E3ECE7] py-14"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="inline-block font-display text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#FFF7ED] border border-[#FF8A1E]/40 text-[#D96B07]">
              6 Voice-First Modules
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F3D3A] mt-2">
              Every Screen Designed for Speaking, Not Typing
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {MODULE_CARDS.map(({ title, desc, Icon, badge, color }) => (
              <div
                key={title}
                className="bg-[#FFFDF7] rounded-3xl border-2 border-[#E3ECE7] border-b-[5px] p-5 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`w-11 h-11 rounded-2xl border-2 flex items-center justify-center ${color}`}
                  >
                    <Icon className="w-5 h-5" />
                  </span>
                  <span className="font-display text-[11px] font-semibold px-3 py-1 rounded-full bg-white border-2 border-[#E3ECE7] text-[#4B6B68]">
                    {badge}
                  </span>
                </div>
                <h3 className="font-display text-base font-bold text-[#0F3D3A]">
                  {title}
                </h3>
                <p className="text-sm font-semibold text-[#4B6B68] leading-relaxed">
                  {desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="max-w-6xl mx-auto px-4 sm:px-6 py-12 w-full"
      >
        <div className="rounded-3xl bg-[#1CB063] border-2 border-[#14844A] border-b-[6px] text-white p-6 sm:p-8 grid md:grid-cols-3 gap-6 items-center">
          <div>
            <span className="inline-block font-display text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#DCFCE7] text-[#14844A]">
              Gentle Echo Pedagogy
            </span>
            <h2 className="font-display text-2xl font-bold mt-2">
              How Mitthu Builds Fluency
            </h2>
          </div>
          <div className="bg-white text-[#0F3D3A] rounded-2xl border-2 border-[#14844A] border-b-[4px] p-4 space-y-1">
            <div className="font-display text-xs font-bold text-[#D96B07]">
              1. Speak Hinglish Naturally
            </div>
            <p className="text-xs font-semibold text-[#4B6B68] leading-relaxed">
              Mix Hindi & English effortlessly. Code-mix recognition captures
              your real intent without forcing textbook grammar.
            </p>
          </div>
          <div className="bg-white text-[#0F3D3A] rounded-2xl border-2 border-[#14844A] border-b-[4px] p-4 space-y-1">
            <div className="font-display text-xs font-bold text-[#14844A]">
              2. Hear Natural Echo + 0.8× Replay
            </div>
            <p className="text-xs font-semibold text-[#4B6B68] leading-relaxed">
              Mitthu praises your clarity, echoes the natural phrase aloud, and
              lets you save & replay at normal or slow speed.
            </p>
          </div>
        </div>
      </section>

      {/* Resilient 3-Layer Voice Stack Section */}
      <section
        id="voice-stack"
        className="max-w-6xl mx-auto px-4 sm:px-6 pb-14 w-full space-y-6"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="font-display text-xs font-bold uppercase tracking-wider text-[#14844A]">
              Resilient Multi-Provider Waterfall
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F3D3A] mt-1">
              Zero-Key Safe Architecture
            </h2>
            <p className="text-sm font-semibold text-[#4B6B68] mt-1">
              India-first Sarvam AI leads, Groq & Gemini accelerate, and Edge
              Neural TTS + Local Mitthu guarantee zero downtime.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              {
                name: "Sarvam AI",
                ok: health?.providers.sarvam.configured,
                zeroKey: false,
              },
              {
                name: "Groq",
                ok: health?.providers.groq.configured,
                zeroKey: false,
              },
              {
                name: "Gemini",
                ok: health?.providers.gemini.configured,
                zeroKey: false,
              },
              { name: "Edge Neural TTS", ok: true, zeroKey: true },
              { name: "Local Coach", ok: true, zeroKey: true },
            ].map((p) => (
              <span
                key={p.name}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-display text-xs font-semibold border-2 ${
                  p.ok
                    ? "bg-[#DCFCE7] border-[#1CB063] text-[#14844A]"
                    : "bg-white border-[#E3ECE7] text-[#4B6B68]"
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    p.ok ? "bg-[#1CB063]" : "bg-[#FACC15]"
                  }`}
                />
                {p.name}:{" "}
                {p.ok
                  ? p.zeroKey
                    ? "Zero-Key Ready"
                    : "Configured"
                  : "API key not set"}
              </span>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {/* STT */}
          <div className="card-vaakya space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="w-10 h-10 rounded-2xl bg-[#FFF7ED] border-2 border-[#FF8A1E]/40 text-[#D96B07] flex items-center justify-center">
                <Mic className="w-5 h-5" />
              </span>
              <div>
                <h3 className="font-display text-sm font-bold text-[#0F3D3A]">
                  1. Speech-to-Text
                </h3>
                <p className="text-[11px] font-bold text-[#4B6B68]">
                  POST /api/stt
                </p>
              </div>
            </div>
            <ol className="space-y-2 text-xs font-semibold">
              <li className="p-2.5 rounded-2xl bg-[#FFFDF7] border-2 border-[#E3ECE7]">
                <strong className="text-[#0F3D3A]">Tier 1:</strong> Sarvam{" "}
                <code>saaras:v4</code> (codemix + timings)
              </li>
              <li className="p-2.5 rounded-2xl bg-[#FFFDF7] border-2 border-[#E3ECE7]">
                <strong className="text-[#0F3D3A]">Tier 2:</strong> Groq{" "}
                <code>whisper-large-v3-turbo</code> (word timings + logprob)
              </li>
              <li className="p-2.5 rounded-2xl bg-[#DCFCE7] border-2 border-[#1CB063]">
                <strong className="text-[#14844A]">Tier 3 (Zero-Key):</strong>{" "}
                Browser Web Speech + Web Audio DSP (Pitch/WPM/Rhythm)
              </li>
            </ol>
          </div>

          {/* LLM */}
          <div className="card-vaakya space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="w-10 h-10 rounded-2xl bg-[#DCFCE7] border-2 border-[#A7F3D0] text-[#14844A] flex items-center justify-center">
                <Cpu className="w-5 h-5" />
              </span>
              <div>
                <h3 className="font-display text-sm font-bold text-[#0F3D3A]">
                  2. Mitthu Tutor LLM
                </h3>
                <p className="text-[11px] font-bold text-[#4B6B68]">
                  POST /api/mitthu
                </p>
              </div>
            </div>
            <ol className="space-y-2 text-xs font-semibold">
              <li className="p-2.5 rounded-2xl bg-[#FFFDF7] border-2 border-[#E3ECE7]">
                <strong className="text-[#0F3D3A]">Tier 1:</strong> Sarvam{" "}
                <code>sarvam-105b-conversations</code>
              </li>
              <li className="p-2.5 rounded-2xl bg-[#FFFDF7] border-2 border-[#E3ECE7]">
                <strong className="text-[#0F3D3A]">Tier 2:</strong> Groq{" "}
                <code>openai/gpt-oss-120b</code> → Gemini{" "}
                <code>gemini-3.5-flash-lite</code>
              </li>
              <li className="p-2.5 rounded-2xl bg-[#DCFCE7] border-2 border-[#1CB063]">
                <strong className="text-[#14844A]">Tier 3 (Zero-Key):</strong>{" "}
                Local Deterministic Mitthu Coach
              </li>
            </ol>
          </div>

          {/* TTS */}
          <div className="card-vaakya space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="w-10 h-10 rounded-2xl bg-[#FEF9C3] border-2 border-[#FACC15] text-[#CA8A04] flex items-center justify-center">
                <Volume2 className="w-5 h-5" />
              </span>
              <div>
                <h3 className="font-display text-sm font-bold text-[#0F3D3A]">
                  3. Text-to-Speech
                </h3>
                <p className="text-[11px] font-bold text-[#4B6B68]">
                  POST /api/tts
                </p>
              </div>
            </div>
            <ol className="space-y-2 text-xs font-semibold">
              <li className="p-2.5 rounded-2xl bg-[#FFFDF7] border-2 border-[#E3ECE7]">
                <strong className="text-[#0F3D3A]">Tier 1:</strong> Sarvam{" "}
                <code>bulbul:v4-flash</code> (ishita_enhi_companion)
              </li>
              <li className="p-2.5 rounded-2xl bg-[#DCFCE7] border-2 border-[#1CB063]">
                <strong className="text-[#14844A]">Tier 2 (Zero-Key):</strong>{" "}
                Edge Neural TTS (Hindi, Bengali, Marathi, Telugu, Tamil & EN)
              </li>
              <li className="p-2.5 rounded-2xl bg-[#FFFDF7] border-2 border-[#E3ECE7]">
                <strong className="text-[#0F3D3A]">Tier 3:</strong> Browser{" "}
                <code>speechSynthesis</code>
              </li>
            </ol>
          </div>
        </div>

        {/* Active Top 5 Languages + Config-Driven Regional Expansion */}
        <div className="card-vaakya flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="w-11 h-11 rounded-2xl bg-[#DCFCE7] border-2 border-[#A7F3D0] text-[#14844A] flex items-center justify-center shrink-0">
              <Globe className="w-5 h-5" />
            </span>
            <div>
              <h3 className="font-display text-sm font-bold text-[#0F3D3A]">
                Top 5 Languages Active + Pan-India Config
              </h3>
              <p className="text-xs font-semibold text-[#4B6B68]">
                Active: Hindi, Bengali, Marathi, Telugu & Tamil ↔ English ·{" "}
                <code>src/lib/languages.ts</code>
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {INDIC_LANGUAGE_ORDER.map((id) => {
              const lang = INDIC_LANGUAGES[id];
              return (
                <span
                  key={lang.id}
                  className="px-3 py-1.5 rounded-full bg-[#DCFCE7] border-2 border-[#1CB063] text-xs font-bold text-[#14844A] indic-text"
                >
                  {lang.name} ({lang.nativeName}) ⇄ EN
                </span>
              );
            })}
            {UPCOMING_LANGUAGES.map((l) => (
              <span
                key={l.code}
                className="px-3 py-1.5 rounded-full bg-[#FFFDF7] border-2 border-[#E3ECE7] text-xs font-bold text-[#0F3D3A] indic-text"
              >
                {l.name} ({l.nativeName}) ·{" "}
                <span className="text-[#4B6B68]">Soon</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="bg-[#0F3D3A] text-white py-12 border-t-4 border-[#1CB063]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#1CB063]/20 border border-[#1CB063] font-display text-xs font-semibold text-[#DCFCE7]">
            <ShieldCheck className="w-4 h-4 text-[#FACC15]" />
            <span>Single-Command Docker & Zero-Key Safe</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold">
            Ready to speak with Mitthu?
          </h2>
          <p className="text-sm font-semibold text-[#E3ECE7] max-w-lg mx-auto">
            Launch the interactive Vaakya app on desktop or mobile—personalize
            Mitthu with your name & age and start speaking right away.
          </p>
          <Link
            href="/app"
            className="btn-vaakya-saffron text-base inline-flex items-center gap-2"
          >
            <span>Launch Vaakya App</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <footer className="bg-[#092927] text-[#A7F3D0]/80 text-xs font-semibold py-7 px-4 text-center border-t border-white/10">
        <div className="inline-flex items-center justify-center bg-[#FFFDF7] px-4 py-2 rounded-2xl border-2 border-[#1CB063] mb-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/logo.webp"
            alt="Vaakya"
            width={732}
            height={617}
            className="h-11 w-auto object-contain"
          />
        </div>
        <p>
          Vaakya · Voice-First Bilingual Coach for India · Next.js App Router +
          Sarvam AI + Groq + Gemini + Edge Neural TTS
        </p>
      </footer>
    </div>
  );
}
