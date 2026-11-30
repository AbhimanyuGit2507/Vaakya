"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Mic,
  Volume2,
  Zap,
  BookOpen,
  HelpCircle,
  ArrowLeftRight,
  BarChart3,
  Sparkles,
  CheckCircle2,
  HeartHandshake,
  Globe,
  GraduationCap,
  Briefcase,
  Users,
  Award,
} from "lucide-react";
import { MitthuMascot } from "@/components/MitthuMascot";
import {
  INDIC_LANGUAGE_ORDER,
  INDIC_LANGUAGES,
  LEARNER_PROFILES,
  UPCOMING_LANGUAGES,
} from "@/lib/languages";
import type { LearnerProfile } from "@/lib/types";

const MODULE_CARDS = [
  {
    title: "Two-Way Regional Paths",
    desc: "Learn English starting from Hindi, Bengali, Marathi, Telugu, or Tamil—or switch direction anytime to learn an Indian language from English.",
    Icon: Sparkles,
    badge: "Both Ways",
    color: "text-[#D96B07] bg-[#FFF7ED] border-[#FF8A1E]/40",
  },
  {
    title: "Instant Speaking Evaluation",
    desc: "Get encouraging, easy-to-read feedback on your confidence tone, speaking pace, natural rhythm, and word pronunciation clarity after every line.",
    Icon: Zap,
    badge: "Clarity & Pace",
    color: "text-[#D96B07] bg-[#FFF7ED] border-[#FF8A1E]/40",
  },
  {
    title: "Real-Life School & Work Roleplays",
    desc: "Rehearse classroom answers, interview intros, boss leave requests, doctor visits, and delivery calls before facing them in real life.",
    Icon: BookOpen,
    badge: "Real Situations",
    color: "text-[#14844A] bg-[#DCFCE7] border-[#A7F3D0]",
  },
  {
    title: "Playful Oral Challenges",
    desc: "Say sentences your own way, finish phrases out loud, and build quick speaking reflexes—evaluated on meaning, never textbook perfection.",
    Icon: HelpCircle,
    badge: "Speak to Pass",
    color: "text-[#CA8A04] bg-[#FEF9C3] border-[#FACC15]",
  },
  {
    title: "Everyday Voice Bridge",
    desc: "Speak naturally in your mother tongue and hear polite, natural phrasing in the language you need—ready to replay clearly when someone calls.",
    Icon: ArrowLeftRight,
    badge: "Daily Helper",
    color: "text-[#14844A] bg-[#DCFCE7] border-[#A7F3D0]",
  },
  {
    title: "Growth Tracker & Phrasebook",
    desc: "Watch your comfort in speaking full target-language sentences grow each week and replay saved phrases at 1.0× normal or 0.8× slow speed.",
    Icon: BarChart3,
    badge: "Your Progress",
    color: "text-[#CC3B58] bg-[#FFF1F4] border-[#F45D7B]/50",
  },
];

const INCLUSION_SPOTLIGHTS = [
  {
    audience: "School Children",
    ageTag: "Ages 6–13",
    title: "Speak in Class Without Stage Fear",
    desc: "Helps students from regional-medium homes gain joy and fluency through story adventures, gentle pronunciation hints, and zero red-ink shaming.",
    skillCheck: "Evaluates word clarity & reading smoothness aloud",
    Icon: GraduationCap,
    pillBg: "bg-[#FFF7ED] text-[#D96B07] border-[#FF8A1E]/40",
  },
  {
    audience: "College & First-Job Youth",
    ageTag: "Ages 14–22",
    title: "Ace Interviews & Viva Explanations",
    desc: "Practice introducing your projects, clarifying viva questions politely, and speaking steadily without freezing mid-sentence.",
    skillCheck: "Evaluates speaking speed (WPM), pauses & confidence",
    Icon: Award,
    pillBg: "bg-[#DCFCE7] text-[#14844A] border-[#1CB063]/40",
  },
  {
    audience: "Workers, Artisans & Staff",
    ageTag: "Daily Work",
    title: "Handle Calls, Clients & Supervisors Easily",
    desc: "Designed for delivery partners, technicians, nurses, shopkeepers, and office teams practicing 3-minute polite work calls on breaks.",
    skillCheck: "Evaluates politeness, clarity & practical call readiness",
    Icon: Briefcase,
    pillBg: "bg-[#FEF9C3] text-[#CA8A04] border-[#FACC15]",
  },
  {
    audience: "Families & City Movers",
    ageTag: "Across States",
    title: "Connect Warmly in a New City",
    desc: "Moving to Bengaluru, Pune, Chennai, Kolkata, or Delhi? Switch direction anytime to speak respectful Hindi, Bengali, Marathi, Telugu, or Tamil.",
    skillCheck: "Builds conversational comfort with 0.8× slow voice guides",
    Icon: Users,
    pillBg: "bg-[#FFF1F4] text-[#CC3B58] border-[#F45D7B]/40",
  },
];

const EVALUATION_PILLARS = [
  {
    label: "Tone & Confidence",
    detail: "Encourages steady, expressive delivery instead of quiet hesitation.",
    scoreSample: "Warm & Expressive",
  },
  {
    label: "Speaking Speed",
    detail: "Spots if you are rushing from nerves and guides an easy natural pace.",
    scoreSample: "Steady 124 WPM",
  },
  {
    label: "Flow & Rhythm",
    detail: "Tracks mid-sentence pauses so everyday lines roll off smoothly.",
    scoreSample: "Rhythm 88%",
  },
  {
    label: "Word Clarity",
    detail: "Highlights which exact words to hear again slowly at 0.8× speed.",
    scoreSample: "Clarity 91%",
  },
];

export function LandingPage() {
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
              href="#inclusive-education"
              className="hover:text-[#0F3D3A] transition-colors"
            >
              Who It Helps
            </a>
            <a
              href="#practice"
              className="hover:text-[#0F3D3A] transition-colors"
            >
              Skill Evaluation
            </a>
            <a
              href="#how-it-works"
              className="hover:text-[#0F3D3A] transition-colors"
            >
              How It Works
            </a>
            <a
              href="#languages"
              className="hover:text-[#0F3D3A] transition-colors"
            >
              Languages
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-display text-xs font-semibold border-2 bg-[#DCFCE7] border-[#1CB063] text-[#14844A]">
              <span className="w-2.5 h-2.5 rounded-full bg-[#1CB063] animate-pulse" />
              Mitthu Is Listening & Ready
            </span>

            <Link
              href="/app"
              className="btn-vaakya-primary !py-2.5 !px-5 !rounded-full text-sm inline-flex items-center gap-1.5"
            >
              <span>Start Speaking</span>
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
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#DCFCE7] border-2 border-[#1CB063] font-display text-xs sm:text-sm font-bold text-[#14844A]">
              <Sparkles className="w-4 h-4 text-[#FF8A1E]" />
              <span>Learning Indic Languages the Right Way</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#0F3D3A] leading-[1.12]">
              Speak Across India with{" "}
              <span className="text-[#FF8A1E]">Zero Fear.</span>
            </h1>

            <p className="text-base sm:text-lg font-semibold text-[#4B6B68] leading-relaxed max-w-xl">
              Meet <strong className="text-[#0F3D3A]">Mitthu</strong>—an
              inclusive spoken-language companion built so{" "}
              <strong className="text-[#0F3D3A]">
                school children, college students, and working professionals
              </strong>{" "}
              can practice and evaluate their Hindi, Bengali, Marathi, Telugu,
              Tamil & English out loud, without judgment.
            </p>

            <div className="flex flex-wrap items-center gap-3.5">
              <Link
                href="/app"
                className="btn-vaakya-saffron text-base inline-flex items-center gap-2"
              >
                <span>Start Speaking with Mitthu</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#inclusive-education"
                className="btn-vaakya-ghost text-base inline-flex items-center gap-2"
              >
                <span>See Who Vaakya Helps</span>
              </a>
            </div>

            {/* Product-First Trust Badges */}
            <div className="flex flex-wrap gap-2.5 pt-1">
              {[
                "5 Indian Languages ⇄ English",
                "Instant Speaking Evaluation",
                "Inclusive for Schools & Workplaces",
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
                    Hindi → English · Work Call
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-[#FEF9C3] border border-[#FACC15] text-[#CA8A04] font-display text-[10px] font-bold">
                    Clarity 91%
                  </span>
                </div>

                <div className="card-vaakya !p-3 flex items-center gap-3">
                  <MitthuMascot state="speaking" size="md" />
                  <div>
                    <p className="font-display text-xs font-bold text-[#0F3D3A]">
                      Mitthu is coaching
                    </p>
                    <p className="text-[11px] font-semibold text-[#4B6B68]">
                      Natural Voice · 1.0× & 0.8× Slow Replay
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

                {/* Sample Bilingual Bubble */}
                <div className="flex justify-end">
                  <div className="bg-[#FF8A1E] border-2 border-[#D96B07] border-b-[4px] text-white rounded-3xl rounded-tr-sm px-3.5 py-2 text-xs font-bold max-w-[88%]">
                    “Sir, kal urgent family kaam hai, mujhe leave chahiye.”
                  </div>
                </div>

                {/* Delivery Evaluation Mini Strip */}
                <div className="flex flex-wrap gap-1.5">
                  <span className="px-2 py-0.5 rounded-full bg-[#DCFCE7] text-[#14844A] font-display text-[10px] font-bold">
                    Steady 124 WPM
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-[#FFF7ED] text-[#D96B07] font-display text-[10px] font-bold">
                    Rhythm 88%
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-[#FEF9C3] text-[#CA8A04] font-display text-[10px] font-bold">
                    Warm & Polite
                  </span>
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
                    बहुत बढ़िया! Clear & respectful — repeat once more at your natural pace!
                  </p>
                </div>

                <Link
                  href="/app"
                  className="btn-vaakya-primary w-full !py-2.5 !px-4 text-xs flex items-center justify-center gap-1.5"
                >
                  <Mic className="w-3.5 h-3.5" />
                  <span>Try Speaking Live with Mitthu →</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Inclusive Education Spotlight */}
      <section
        id="inclusive-education"
        className="max-w-6xl mx-auto px-4 sm:px-6 py-14 w-full space-y-10"
      >
        <div className="text-center max-w-3xl mx-auto space-y-2.5">
          <span className="inline-block font-display text-xs font-bold uppercase tracking-wider px-3.5 py-1 rounded-full bg-[#DCFCE7] border border-[#A7F3D0] text-[#14844A]">
            Inclusive Language Education for All
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F3D3A]">
            Built for School Children, College Youth & Everyday Workers
          </h2>
          <p className="text-sm sm:text-base font-semibold text-[#4B6B68] leading-relaxed">
            Real confidence shouldn&apos;t belong only to expensive city schools.
            Vaakya lets every learner start in the mother tongue they already
            think in—and step-by-step evaluate and strengthen their real spoken
            skills.
          </p>
        </div>

        {/* 4 Real-World Inclusion Cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {INCLUSION_SPOTLIGHTS.map(
            ({ audience, ageTag, title, desc, skillCheck, Icon, pillBg }) => (
              <div
                key={audience}
                className="bg-white rounded-3xl border-2 border-[#E3ECE7] border-b-[5px] p-5 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`w-10 h-10 rounded-2xl border-2 flex items-center justify-center ${pillBg}`}
                    >
                      <Icon className="w-5 h-5" />
                    </span>
                    <span className="font-display text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#FFFDF7] border border-[#E3ECE7] text-[#4B6B68]">
                      {ageTag}
                    </span>
                  </div>

                  <div>
                    <div className="font-display text-xs font-bold uppercase tracking-wider text-[#14844A]">
                      {audience}
                    </div>
                    <h3 className="font-display text-base font-bold text-[#0F3D3A] mt-0.5 leading-snug">
                      {title}
                    </h3>
                  </div>

                  <p className="text-xs sm:text-sm font-semibold text-[#4B6B68] leading-relaxed">
                    {desc}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#FFFDF7] border-2 border-[#E3ECE7] px-3 py-2 text-[11px] font-bold text-[#0F3D3A] flex items-start gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#1CB063] shrink-0 mt-0.5" />
                  <span>{skillCheck}</span>
                </div>
              </div>
            )
          )}
        </div>

        {/* Sample Adaptive Conversations by Life Stage */}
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
                    Coaching Style: {p.mitthuPersona}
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

      {/* Skill Evaluation & Voice-First Practice Modules */}
      <section
        id="practice"
        className="bg-white border-y-2 border-[#E3ECE7] py-14"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="inline-block font-display text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#FFF7ED] border border-[#FF8A1E]/40 text-[#D96B07]">
              Learn & Evaluate Your Skills
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F3D3A]">
              Designed for Speaking Out Loud—And Measuring Real Progress
            </h2>
            <p className="text-sm font-semibold text-[#4B6B68]">
              Every spoken reply gives clear, kind evaluation you can act on
              immediately—no confusing grammar marks or silent memorization.
            </p>
          </div>

          {/* 4 Speaking Evaluation Metrics Strip */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {EVALUATION_PILLARS.map((item) => (
              <div
                key={item.label}
                className="rounded-2xl bg-[#FFFDF7] border-2 border-[#1CB063]/35 border-b-[4px] p-4 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-sm font-bold text-[#0F3D3A]">
                    {item.label}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-[#DCFCE7] text-[#14844A] font-display text-[10px] font-bold shrink-0">
                    {item.scoreSample}
                  </span>
                </div>
                <p className="text-xs font-semibold text-[#4B6B68] leading-relaxed">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>

          {/* 6 Practice Experiences */}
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
        <div className="rounded-3xl bg-[#1CB063] border-2 border-[#14844A] border-b-[6px] text-white p-6 sm:p-8 space-y-6">
          <div className="max-w-2xl">
            <span className="inline-block font-display text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#DCFCE7] text-[#14844A]">
              Learning Indic Languages the Right Way
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold mt-2">
              Three Gentle Steps from Hesitation to Natural Flow
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            <div className="bg-white text-[#0F3D3A] rounded-2xl border-2 border-[#14844A] border-b-[4px] p-4 space-y-1.5">
              <div className="font-display text-xs font-bold text-[#D96B07]">
                1. Speak the Way India Really Talks
              </div>
              <p className="text-xs font-semibold text-[#4B6B68] leading-relaxed">
                Mix Hindi, Bengali, Marathi, Telugu, or Tamil with English
                freely. Never wait until your sentence is &ldquo;perfect&rdquo;
                before hitting speak.
              </p>
            </div>

            <div className="bg-white text-[#0F3D3A] rounded-2xl border-2 border-[#14844A] border-b-[4px] p-4 space-y-1.5">
              <div className="font-display text-xs font-bold text-[#14844A]">
                2. Evaluate Clarity, Pace & Tone
              </div>
              <p className="text-xs font-semibold text-[#4B6B68] leading-relaxed">
                See immediately how steady your pace, pauses, and clarity
                sounded—alongside a natural, polite version you can trust in real
                calls.
              </p>
            </div>

            <div className="bg-white text-[#0F3D3A] rounded-2xl border-2 border-[#14844A] border-b-[4px] p-4 space-y-1.5">
              <div className="font-display text-xs font-bold text-[#0F3D3A]">
                3. Listen Slowly & Keep It Forever
              </div>
              <p className="text-xs font-semibold text-[#4B6B68] leading-relaxed">
                Tap <Volume2 className="inline w-3.5 h-3.5 text-[#1CB063]" />{" "}
                0.8× slow voice or 1.0× natural voice, repeat aloud once, and
                save useful everyday phrases into your personal phrasebook.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Inclusive Access & Pan-India Language Strip (Replaced tech stack completely) */}
      <section
        id="languages"
        className="max-w-6xl mx-auto px-4 sm:px-6 pb-14 w-full space-y-6"
      >
        <div className="max-w-2xl">
          <span className="font-display text-xs font-bold uppercase tracking-wider text-[#14844A]">
            Accessible Education Without Barriers
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F3D3A] mt-1">
            Respectful to Every Accent. Built for Everyday India.
          </h2>
          <p className="text-sm font-semibold text-[#4B6B68] mt-1">
            Whether practiced in a school classroom, evening community center,
            or on a 5-minute work break—your mother tongue is respected as a
            strength, never a flaw.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          <div className="card-vaakya space-y-2.5">
            <div className="flex items-center gap-2.5">
              <span className="w-10 h-10 rounded-2xl bg-[#FFF7ED] border-2 border-[#FF8A1E]/40 text-[#D96B07] flex items-center justify-center">
                <HeartHandshake className="w-5 h-5" />
              </span>
              <h3 className="font-display text-sm font-bold text-[#0F3D3A]">
                Mother-Tongue First Dignity
              </h3>
            </div>
            <p className="text-xs font-semibold text-[#4B6B68] leading-relaxed">
              True bilingual confidence starts from what you already know. Learn
              English from your home language—or learn Indian languages from
              English with equal respect.
            </p>
          </div>

          <div className="card-vaakya space-y-2.5">
            <div className="flex items-center gap-2.5">
              <span className="w-10 h-10 rounded-2xl bg-[#DCFCE7] border-2 border-[#A7F3D0] text-[#14844A] flex items-center justify-center">
                <BarChart3 className="w-5 h-5" />
              </span>
              <h3 className="font-display text-sm font-bold text-[#0F3D3A]">
                Actionable Skill Evaluation
              </h3>
            </div>
            <p className="text-xs font-semibold text-[#4B6B68] leading-relaxed">
              Clear feedback on pace, pauses, pronunciation clarity, and target
              vocabulary growth helps learners, parents, and mentors track real
              spoken improvement.
            </p>
          </div>

          <div className="card-vaakya space-y-2.5">
            <div className="flex items-center gap-2.5">
              <span className="w-10 h-10 rounded-2xl bg-[#FEF9C3] border-2 border-[#FACC15] text-[#CA8A04] flex items-center justify-center">
                <Mic className="w-5 h-5" />
              </span>
              <h3 className="font-display text-sm font-bold text-[#0F3D3A]">
                Practice Anywhere, Voice or Text
              </h3>
            </div>
            <p className="text-xs font-semibold text-[#4B6B68] leading-relaxed">
              Speak hands-free on a quiet walk or type silently during a noisy
              bus commute—every screen responds smoothly in natural spoken
              audio.
            </p>
          </div>
        </div>

        {/* Active Top 5 Languages + Upcoming Indian Languages */}
        <div className="card-vaakya flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="w-11 h-11 rounded-2xl bg-[#DCFCE7] border-2 border-[#A7F3D0] text-[#14844A] flex items-center justify-center shrink-0">
              <Globe className="w-5 h-5" />
            </span>
            <div>
              <h3 className="font-display text-sm font-bold text-[#0F3D3A]">
                5 Major Indian Languages Ready Both Ways — More Coming Soon
              </h3>
              <p className="text-xs font-semibold text-[#4B6B68]">
                Learn English from your language, or speak Hindi, Bengali,
                Marathi, Telugu & Tamil starting from English.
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
            <Sparkles className="w-4 h-4 text-[#FACC15]" />
            <span>Learning Indic Languages the Right Way</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold">
            Your Voice Belongs in Every Classroom & Workplace.
          </h2>
          <p className="text-sm font-semibold text-[#E3ECE7] max-w-lg mx-auto">
            Enter your name, pick your language, and speak your first real-world
            sentence with Mitthu in under 30 seconds.
          </p>
          <Link
            href="/app"
            className="btn-vaakya-saffron text-base inline-flex items-center gap-2"
          >
            <span>Start Speaking with Mitthu</span>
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
          Vaakya — Learning Indic Languages the Right Way · Inclusive Spoken
          Language Education for School Children, Students & Workers Across
          India
        </p>
      </footer>
    </div>
  );
}
