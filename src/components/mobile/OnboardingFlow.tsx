"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Minus,
  Plus,
  Send,
  Sparkles,
  Volume2,
} from "lucide-react";
import { MitthuMascot } from "@/components/MitthuMascot";
import { MitthuOrb } from "@/components/MitthuOrb";
import {
  INDIC_LANGUAGE_ORDER,
  INDIC_LANGUAGES,
  LANGUAGE_TRACKS,
  UPCOMING_LANGUAGES,
  getTrackConfig,
  getTrackParts,
  makeTrack,
} from "@/lib/languages";
import type {
  LanguageTrack,
  LearnerProfile,
  MascotState,
  MitthuResponse,
  SpeechAnalysis,
  VoiceEngineState,
} from "@/lib/types";
import type { VoiceTurnOptions } from "@/hooks/useVoiceEngine";
import { SpeechFeedbackPill } from "./SpeechFeedbackPill";

export function deriveProfileFromAge(age: number): LearnerProfile {
  if (age <= 12) return "kid";
  if (age <= 24) return "student";
  return "adult";
}

interface OnboardingFlowProps {
  track: LanguageTrack;
  userName: string;
  userAge: number;
  profile: LearnerProfile;
  micLangMode: "en" | "native";
  onToggleMicLangMode: () => void;
  onChangeTrack: (track: LanguageTrack) => void;
  onChangeUserMeta: (name: string, age: number) => void;
  voiceState: VoiceEngineState;
  audioUnlocked: boolean;
  onUnlockAudio: () => Promise<void>;
  onSpeakText: (
    text: string,
    opts?: { languageCode?: string; pace?: number }
  ) => Promise<unknown>;
  onToggleListening: (opts: VoiceTurnOptions) => void;
  onSendTextTurn: (
    text: string,
    opts: VoiceTurnOptions
  ) => Promise<MitthuResponse | null>;
  onComplete: () => void;
}

interface Step3Turn {
  role: "user" | "assistant";
  content: string;
}

export function OnboardingFlow({
  track,
  userName,
  userAge,
  profile,
  micLangMode,
  onToggleMicLangMode,
  onChangeTrack,
  onChangeUserMeta,
  voiceState,
  onUnlockAudio,
  onSpeakText,
  onToggleListening,
  onSendTextTurn,
  onComplete,
}: OnboardingFlowProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [greeted, setGreeted] = useState(false);
  const [userMessage, setUserMessage] = useState("");
  const [speechAnalysis, setSpeechAnalysis] = useState<SpeechAnalysis | null>(
    null
  );
  const [mitthuReply, setMitthuReply] = useState<MitthuResponse | null>(null);
  const [history, setHistory] = useState<Step3Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [celebratingPulse, setCelebratingPulse] = useState(false);
  const pulseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const trackCfg = getTrackConfig(track);
  const { indicLangId, direction } = getTrackParts(track);
  const indicLang = INDIC_LANGUAGES[indicLangId];
  const cleanName = userName.trim();
  const displayName = cleanName || "Friend";

  const triggerCelebratePulse = () => {
    if (pulseTimerRef.current) clearTimeout(pulseTimerRef.current);
    setCelebratingPulse(true);
    pulseTimerRef.current = setTimeout(() => {
      setCelebratingPulse(false);
    }, 2600);
  };

  useEffect(() => {
    return () => {
      if (pulseTimerRef.current) clearTimeout(pulseTimerRef.current);
    };
  }, []);

  const turnOpts: VoiceTurnOptions = {
    mode: history.length === 0 ? "onboarding" : "quick",
    track,
    profile,
    history,
    onTranscript: (t, sa) => {
      setUserMessage(t);
      if (sa) setSpeechAnalysis(sa);
    },
    onMitthuResponse: (res, spoken, sa) => {
      setMitthuReply(res);
      if (sa) setSpeechAnalysis(sa);
      setHistory((prev) => [
        ...prev.slice(-6),
        { role: "user", content: spoken },
        { role: "assistant", content: res.replyText },
      ]);
      triggerCelebratePulse();
    },
  };

  const personalizedGreetText =
    direction === "to-en"
      ? `${indicLang.helloWord} ${displayName}! ${indicLang.welcomeSentence} Ask me anything or say your first sentence aloud!`
      : `${indicLang.helloRoman} ${displayName}! I am Mitthu. Today we start speaking natural ${indicLang.name} together!`;

  const personalizedSpeakText =
    direction === "to-en"
      ? `${indicLang.helloWord} ${displayName}! Let us practice speaking English together with zero fear.`
      : `${indicLang.helloWord} ${displayName}! Tell me what you want to say first.`;

  const playWelcomeGreeting = async () => {
    await onUnlockAudio();
    setGreeted(true);
    await onSpeakText(personalizedSpeakText, {
      languageCode: direction === "to-en" ? indicLang.bcp47 : "en-IN",
      pace: 1.0,
    });
    triggerCelebratePulse();
  };

  const handleEnterMeetMitthu = () => {
    setStep(3);
    setMitthuReply(null);
    setUserMessage("");
    setHistory([]);
    void playWelcomeGreeting();
  };

  const handleQuickGreetingChip = async (phrase: string) => {
    await onUnlockAudio();
    setGreeted(true);
    await onSendTextTurn(phrase, turnOpts);
  };

  const handleSubmitDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setDraft("");
    await onUnlockAudio();
    setGreeted(true);
    await onSendTextTurn(text, turnOpts);
  };

  const handleAgeChange = (nextAge: number) => {
    const clamped = Math.max(5, Math.min(95, Math.round(nextAge || 18)));
    onChangeUserMeta(userName, clamped);
  };

  const getDynamicBubbleForAge = () => {
    const who = cleanName ? `${cleanName}` : "friend";
    if (userAge <= 12) {
      return `Yay ${who}! Let's go on playful story adventures & speak with zero fear!`;
    }
    if (userAge <= 24) {
      return `Hey ${who}! Ready for effortless café chats, college vivas & interviews?`;
    }
    return `${indicLang.helloRoman} ${who}! Let's build fast commute & confident everyday speaking!`;
  };

  // True Duolingo dynamic emote state priority: active voice states always override celebration
  const mascotState: MascotState =
    voiceState === "listening"
      ? "listening"
      : voiceState === "processing"
        ? "thinking"
        : voiceState === "speaking"
          ? "speaking"
          : voiceState === "error"
            ? "retry"
            : celebratingPulse || (step === 2 && Boolean(cleanName))
              ? "celebrating"
              : "idle";

  const progressPct = step === 1 ? 34 : step === 2 ? 68 : 100;

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-[#FFFDF7] px-4 py-3 overflow-y-auto phone-scroll">
      {/* Duolingo-style Top Progress Bar */}
      <div className="flex items-center gap-2.5 mb-2.5 shrink-0">
        {step > 1 ? (
          <button
            type="button"
            onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
            aria-label="Go back"
            className="min-w-[36px] min-h-[36px] rounded-full hover:bg-[#E3ECE7]/50 flex items-center justify-center text-[#4B6B68] hover:text-[#0F3D3A] cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        ) : (
          <div className="w-4" />
        )}

        <div className="flex-1 h-3.5 rounded-full bg-[#E3ECE7] overflow-hidden p-0.5">
          <div
            style={{ width: `${progressPct}%` }}
            className="h-full rounded-full bg-[#1CB063] transition-all duration-300 relative"
          >
            <span className="block h-1 mx-1.5 mt-0.5 rounded-full bg-white/35" />
          </div>
        </div>

        <button
          type="button"
          onClick={onComplete}
          className="min-h-[36px] px-2 font-display text-xs font-semibold text-[#4B6B68] hover:text-[#0F3D3A] cursor-pointer"
        >
          Skip
        </button>
      </div>

      {/* STEP 1: Pick Top 5 Indian Language + Bidirectional Track */}
      {step === 1 && (
        <div className="flex-1 flex flex-col justify-between gap-2">
          <div>
            <div className="flex justify-center mb-1">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/logo.webp"
                alt="Vaakya"
                width={732}
                height={617}
                className="h-11 w-auto object-contain"
              />
            </div>

            <h1 className="font-display text-lg font-bold text-[#0F3D3A] text-center leading-tight">
              What do you want to speak?
            </h1>
            <p className="text-[11px] font-semibold text-[#4B6B68] text-center mt-0.5">
              Pick from India’s Top 5 languages — learn either way aloud.
            </p>

            {/* 5 Indian Language Pills */}
            <div className="mt-2.5 flex flex-wrap justify-center gap-1.5">
              {INDIC_LANGUAGE_ORDER.map((langId) => {
                const pack = INDIC_LANGUAGES[langId];
                const active = indicLangId === langId;
                return (
                  <button
                    key={langId}
                    type="button"
                    onClick={() => onChangeTrack(makeTrack(langId, direction))}
                    className={`min-h-[38px] px-3 py-1 rounded-2xl border-2 border-b-[3px] active:border-b-2 active:translate-y-[1px] font-display text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                      active
                        ? "bg-[#1CB063] border-[#14844A] text-white"
                        : "bg-white border-[#E3ECE7] text-[#0F3D3A] hover:border-[#1CB063]/60"
                    }`}
                  >
                    <span>{pack.name}</span>
                    <span
                      className={`text-[11px] font-bold indic-text ${
                        active ? "text-[#DCFCE7]" : "text-[#4B6B68]"
                      }`}
                    >
                      {pack.nativeName}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Bidirectional Pair Cards for Chosen Language */}
            <div className="mt-2.5 space-y-2">
              {(["to-en", "from-en"] as const).map((dir) => {
                const candidate = makeTrack(indicLangId, dir);
                const item = LANGUAGE_TRACKS[candidate];
                const active = track === candidate;
                return (
                  <button
                    key={candidate}
                    type="button"
                    onClick={() => onChangeTrack(candidate)}
                    className={`w-full text-left p-3 rounded-2xl border-2 border-b-[4px] transition-all min-h-[58px] cursor-pointer active:border-b-2 active:translate-y-[2px] ${
                      active
                        ? "border-[#1CB063] bg-[#DCFCE7]/55"
                        : "border-[#E3ECE7] bg-white hover:bg-[#DCFCE7]/20"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-sm font-bold text-[#0F3D3A]">
                        {item.label}
                      </span>
                      <span
                        className={`font-display text-[11px] font-semibold px-2.5 py-0.5 rounded-full border shrink-0 ${
                          active
                            ? "bg-[#1CB063] border-[#14844A] text-white"
                            : "bg-[#FFFDF7] border-[#E3ECE7] text-[#4B6B68]"
                        }`}
                      >
                        {item.shortLabel}
                      </span>
                    </div>
                    <p className="text-[11px] font-semibold text-[#4B6B68] mt-1 leading-snug">
                      {item.description}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="mt-2.5 px-3 py-2 rounded-2xl bg-white border-2 border-[#E3ECE7] border-b-[3px] flex flex-wrap items-center justify-between gap-1.5">
              <span className="font-display text-[10px] font-semibold text-[#14844A] uppercase tracking-wider">
                Soon:
              </span>
              <div className="flex flex-wrap gap-1">
                {UPCOMING_LANGUAGES.map((lang) => (
                  <span
                    key={lang.code}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#DCFCE7]/55 border border-[#A7F3D0] text-[10px] font-bold text-[#0F3D3A] indic-text"
                  >
                    {lang.name} ({lang.nativeName})
                  </span>
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setStep(2)}
            className="btn-vaakya-primary w-full min-h-[48px] !py-2.5 text-sm flex items-center justify-center gap-2 shrink-0"
          >
            <span>Continue</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* STEP 2: Dynamic Name & Age Personalization (Single Mitthu + Speech Bubble) */}
      {step === 2 && (
        <div className="flex-1 flex flex-col justify-between gap-3">
          <div className="space-y-4">
            <div className="flex items-center gap-3 pt-1">
              <MitthuMascot
                state={mascotState}
                size="md"
                className="shrink-0"
              />
              <div className="relative flex-1 rounded-2xl bg-white border-2 border-[#E3ECE7] border-b-[4px] p-3">
                <p className="text-xs font-bold text-[#0F3D3A] leading-relaxed">
                  {getDynamicBubbleForAge()}
                </p>
              </div>
            </div>

            {/* Name Input */}
            <div className="card-vaakya !p-4 space-y-2">
              <label
                htmlFor="vaakya-name-input"
                className="block font-display text-sm font-bold text-[#0F3D3A]"
              >
                What should Mitthu call you?
              </label>
              <input
                id="vaakya-name-input"
                type="text"
                value={userName}
                onChange={(e) =>
                  onChangeUserMeta(e.target.value.slice(0, 32), userAge)
                }
                placeholder="Enter your first name (e.g. Aarav, Priya)"
                className="w-full min-h-[48px] px-3.5 rounded-2xl bg-[#FFFDF7] border-2 border-[#E3ECE7] focus:border-[#1CB063] focus:outline-none text-sm font-bold text-[#0F3D3A] placeholder:text-[#4B6B68]/60"
              />
            </div>

            {/* Age Stepper + Slider */}
            <div className="card-vaakya !p-4 space-y-3">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="vaakya-age-input"
                  className="font-display text-sm font-bold text-[#0F3D3A]"
                >
                  How old are you?
                </label>
                <span className="font-display text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#DCFCE7] border border-[#A7F3D0] text-[#14844A]">
                  Adapts automatically
                </span>
              </div>

              <div className="flex items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() => handleAgeChange(userAge - 1)}
                  aria-label="Decrease age"
                  className="min-w-[48px] min-h-[48px] rounded-2xl bg-[#FFFDF7] border-2 border-[#E3ECE7] border-b-[4px] active:border-b-2 active:translate-y-[2px] flex items-center justify-center text-[#0F3D3A] cursor-pointer"
                >
                  <Minus className="w-5 h-5" />
                </button>

                <input
                  id="vaakya-age-input"
                  type="number"
                  min={5}
                  max={95}
                  value={userAge}
                  onChange={(e) =>
                    handleAgeChange(parseInt(e.target.value, 10))
                  }
                  className="w-24 min-h-[52px] text-center rounded-2xl bg-[#DCFCE7]/60 border-2 border-[#1CB063] font-display text-2xl font-bold text-[#0F3D3A] focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />

                <button
                  type="button"
                  onClick={() => handleAgeChange(userAge + 1)}
                  aria-label="Increase age"
                  className="min-w-[48px] min-h-[48px] rounded-2xl bg-[#FFFDF7] border-2 border-[#E3ECE7] border-b-[4px] active:border-b-2 active:translate-y-[2px] flex items-center justify-center text-[#0F3D3A] cursor-pointer"
                >
                  <Plus className="w-5 h-5" />
                </button>
              </div>

              <input
                type="range"
                min={5}
                max={80}
                value={Math.min(80, Math.max(5, userAge))}
                onChange={(e) =>
                  handleAgeChange(parseInt(e.target.value, 10))
                }
                aria-label="Select age slider"
                className="w-full accent-[#1CB063] cursor-pointer"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleEnterMeetMitthu}
            className="btn-vaakya-saffron w-full min-h-[52px] text-sm flex items-center justify-center gap-2"
          >
            <span>Meet Mitthu</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* STEP 3: Live 2-Way Greeting + Dynamic Emotes + Spoken & Typed Input */}
      {step === 3 && (
        <div className="flex-1 flex flex-col justify-between gap-2">
          <div className="flex flex-col items-center text-center space-y-2">
            {/* Single Animated Mitthu with true live emote states */}
            <MitthuMascot state={mascotState} size="md" />

            <div className="w-full rounded-2xl bg-white border-2 border-[#E3ECE7] border-b-[4px] p-3 text-left space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-sm font-bold text-[#0F3D3A]">
                  {mitthuReply
                    ? `Mitthu to ${displayName}`
                    : `${indicLang.helloRoman} ${displayName}!`}
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    void (mitthuReply
                      ? onSpeakText(
                          mitthuReply.spokenText || mitthuReply.replyText,
                          { pace: 1.0 }
                        )
                      : playWelcomeGreeting())
                  }
                  aria-label="Replay Mitthu greeting"
                  className="min-h-[28px] px-2.5 rounded-full bg-[#DCFCE7] border border-[#1CB063] text-[#14844A] font-display text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <Volume2 className="w-3 h-3" />
                  <span>{greeted ? "Replay" : "Greet"}</span>
                </button>
              </div>
              <p className="text-xs font-semibold text-[#4B6B68] leading-relaxed indic-text">
                {mitthuReply ? mitthuReply.replyText : personalizedGreetText}
              </p>
              {mitthuReply?.tip && (
                <p className="text-[11px] font-semibold text-[#14844A]">
                  {mitthuReply.tip}
                </p>
              )}
            </div>

            {userMessage && (
              <div className="w-full space-y-1.5 text-left">
                <div className="px-3 py-1.5 rounded-2xl bg-[#DCFCE7] border-2 border-[#1CB063] text-xs font-semibold text-[#0F3D3A] indic-text">
                  <span className="font-display font-bold text-[#14844A]">
                    {displayName}:{" "}
                  </span>
                  {userMessage}
                </div>
                {speechAnalysis &&
                  speechAnalysis.captureSource !== "text-input" && (
                    <SpeechFeedbackPill analysis={speechAnalysis} />
                  )}
              </div>
            )}

            {/* Pure Tactile Mic Button + Mic Language Pill */}
            <div className="flex flex-col items-center gap-1.5 pt-0.5">
              <MitthuOrb
                state={voiceState}
                onTap={() => onToggleListening(turnOpts)}
                size="md"
                labelOverride={
                  voiceState === "listening"
                    ? "Listening... Tap to Send"
                    : voiceState === "processing"
                      ? "Mitthu is thinking..."
                      : "Speak to Mitthu"
                }
              />
              <button
                type="button"
                onClick={onToggleMicLangMode}
                className="min-h-[28px] px-2.5 rounded-full bg-white border border-[#E3ECE7] font-display text-[10px] font-bold text-[#4B6B68] hover:border-[#1CB063] cursor-pointer"
              >
                Mic Input:{" "}
                <span className="text-[#14844A]">
                  {micLangMode === "en" ? "English" : indicLang.name}
                </span>{" "}
                (tap to switch)
              </button>
            </div>

            {/* Typed Message Box so user can talk via voice OR typing */}
            <form
              onSubmit={(e) => void handleSubmitDraft(e)}
              className="w-full flex gap-1.5 pt-0.5"
            >
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={`Type to Mitthu in English or ${indicLang.name}...`}
                className="flex-1 min-h-[42px] px-3 rounded-2xl bg-white border-2 border-[#E3ECE7] text-xs font-semibold text-[#0F3D3A] focus:outline-none focus:border-[#1CB063]"
              />
              <button
                type="submit"
                aria-label="Send message to Mitthu"
                className="min-h-[42px] min-w-[44px] rounded-2xl bg-[#1CB063] border-2 border-[#14844A] border-b-[4px] active:border-b-2 active:translate-y-[2px] text-white flex items-center justify-center cursor-pointer transition-all"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>

            {!mitthuReply && (
              <div className="w-full flex flex-wrap justify-center gap-1.5">
                {[
                  `Hi Mitthu, I'm ${displayName}! What will you teach me?`,
                  `Tell me a useful ${trackCfg.targetLangName} phrase!`,
                ].map((phrase) => (
                  <button
                    key={phrase}
                    type="button"
                    onClick={() => void handleQuickGreetingChip(phrase)}
                    className="min-h-[32px] px-2.5 py-1 rounded-full bg-white border-2 border-[#E3ECE7] border-b-[3px] hover:border-[#1CB063] text-[10px] font-bold text-[#0F3D3A] cursor-pointer transition-all"
                  >
                    {phrase}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onComplete}
            className="btn-vaakya-primary w-full min-h-[48px] !py-2.5 text-sm flex items-center justify-center gap-2 shrink-0"
          >
            <Sparkles className="w-4 h-4 text-[#FACC15]" />
            <span>
              {mitthuReply ? "Start Learning Path" : "Continue to Learning Path"}
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
