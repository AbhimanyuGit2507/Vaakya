"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Repeat,
  Send,
  Volume2,
  Sparkles,
  RefreshCw,
} from "lucide-react";
import { MitthuOrb } from "@/components/MitthuOrb";
import { MitthuMascot } from "@/components/MitthuMascot";
import { QUICK_DRILLS, getSampleChips } from "@/lib/scenarios";
import { getTrackConfig } from "@/lib/languages";
import type {
  LanguageTrack,
  LearnerProfile,
  MitthuResponse,
  QuickSubMode,
  SpeechAnalysis,
  VoiceEngineState,
} from "@/lib/types";
import type { VoiceTurnOptions } from "@/hooks/useVoiceEngine";
import { SpeechFeedbackPill } from "./SpeechFeedbackPill";

interface QuickModeProps {
  track: LanguageTrack;
  profile: LearnerProfile;
  autoLoop: boolean;
  onToggleAutoLoop: () => void;
  voiceState: VoiceEngineState;
  audioUnlocked: boolean;
  micLangMode: "en" | "native";
  onToggleMicLangMode: () => void;
  interimTranscript: string;
  errorMessage: string | null;
  onUnlockAudio: () => Promise<void>;
  onToggleListening: (opts: VoiceTurnOptions) => void;
  onSendTextTurn: (
    text: string,
    opts: VoiceTurnOptions
  ) => Promise<MitthuResponse | null>;
  onSpeakText: (
    text: string,
    opts?: { languageCode?: string; pace?: number }
  ) => Promise<unknown>;
  externalSample?: { id: number; text: string } | null;
}

export function QuickMode({
  track,
  profile,
  autoLoop,
  onToggleAutoLoop,
  voiceState,
  audioUnlocked,
  micLangMode,
  onToggleMicLangMode,
  interimTranscript,
  errorMessage,
  onUnlockAudio,
  onToggleListening,
  onSendTextTurn,
  onSpeakText,
  externalSample,
}: QuickModeProps) {
  const [subMode, setSubMode] = useState<QuickSubMode>("daily");
  const [drillIdx, setDrillIdx] = useState(0);
  const [lastUserText, setLastUserText] = useState("");
  const [lastSpeechAnalysis, setLastSpeechAnalysis] =
    useState<SpeechAnalysis | null>(null);
  const [lastReply, setLastReply] = useState<MitthuResponse | null>(null);
  const [history, setHistory] = useState<
    Array<{ role: "user" | "assistant"; content: string }>
  >([]);
  const [draft, setDraft] = useState("");
  const lastExternalIdRef = useRef<number>(0);

  const trackCfg = getTrackConfig(track);
  const drills = useMemo(
    () => QUICK_DRILLS.filter((d) => d.track === track),
    [track]
  );
  const activeDrill = drills[drillIdx % Math.max(1, drills.length)];
  const chips = useMemo(
    () => getSampleChips("quick", track, profile),
    [track, profile]
  );

  const turnOpts: VoiceTurnOptions = {
    mode: "quick",
    track,
    profile,
    subMode,
    expectedText: activeDrill?.reverseParrotPhrase,
    history,
    onTranscript: (t, sa) => {
      setLastUserText(t);
      if (sa) setLastSpeechAnalysis(sa);
    },
    onMitthuResponse: (res, spoken, sa) => {
      setLastReply(res);
      if (sa) setLastSpeechAnalysis(sa);
      setHistory((prev) => [
        ...prev.slice(-6),
        { role: "user", content: spoken },
        { role: "assistant", content: res.replyText },
      ]);
    },
  };

  const handleChip = (text: string) => {
    void onSendTextTurn(text, turnOpts);
  };

  useEffect(() => {
    if (
      externalSample &&
      externalSample.id !== lastExternalIdRef.current
    ) {
      lastExternalIdRef.current = externalSample.id;
      void onSendTextTurn(externalSample.text, turnOpts);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalSample]);

  const handleSubmitDraft = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    const msg = draft.trim();
    setDraft("");
    void onSendTextTurn(msg, turnOpts);
  };

  const mascotState =
    voiceState === "listening"
      ? "listening"
      : voiceState === "processing"
        ? "thinking"
        : voiceState === "speaking"
          ? "speaking"
          : voiceState === "error"
            ? "retry"
            : lastReply
              ? "celebrating"
              : "idle";

  const bubblePrompt = lastReply
    ? lastReply.replyText
    : subMode === "reverse-parrot"
      ? activeDrill?.reverseParrotPhrase
      : activeDrill?.prompt;

  const hearText = lastReply
    ? lastReply.spokenText || lastReply.replyText
    : subMode === "reverse-parrot"
      ? activeDrill?.reverseParrotPhrase || ""
      : activeDrill?.prompt || "";

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-[#FFFDF7] px-4 py-3 overflow-y-auto phone-scroll justify-between gap-2.5">
      {/* Top Controls: Mode Pill + Auto-Loop */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex rounded-full bg-white border-2 border-[#E3ECE7] p-0.5">
            <button
              type="button"
              onClick={() => setSubMode("daily")}
              className={`min-h-[34px] px-3 rounded-full font-display text-[11px] font-semibold transition-colors cursor-pointer ${
                subMode === "daily"
                  ? "bg-[#1CB063] text-white"
                  : "text-[#4B6B68] hover:text-[#0F3D3A]"
              }`}
            >
              Daily Chat
            </button>
            <button
              type="button"
              onClick={() => setSubMode("reverse-parrot")}
              className={`min-h-[34px] px-3 rounded-full font-display text-[11px] font-semibold transition-colors cursor-pointer ${
                subMode === "reverse-parrot"
                  ? "bg-[#FF8A1E] text-white"
                  : "text-[#4B6B68] hover:text-[#0F3D3A]"
              }`}
            >
              Reverse-Parrot
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleAutoLoop}
            aria-pressed={autoLoop}
            className={`min-h-[36px] px-2.5 rounded-full border-2 border-b-[3px] active:border-b-2 active:translate-y-[1px] font-display text-[11px] font-semibold flex items-center gap-1 transition-all cursor-pointer ${
              autoLoop
                ? "bg-[#DCFCE7] border-[#1CB063] text-[#14844A]"
                : "bg-white border-[#E3ECE7] text-[#4B6B68]"
            }`}
          >
            <Repeat className="w-3.5 h-3.5" />
            <span>Auto {autoLoop ? "ON" : "OFF"}</span>
          </button>

          <button
            type="button"
            onClick={onToggleMicLangMode}
            title="Switch primary microphone speech script"
            className={`min-h-[36px] px-2.5 rounded-full border-2 border-b-[3px] active:border-b-2 active:translate-y-[1px] font-display text-[11px] font-semibold flex items-center gap-1 transition-all cursor-pointer ${
              micLangMode === "en"
                ? "bg-[#EEF7FF] border-[#7DD3FC] text-[#0369A1]"
                : "bg-[#FFF7ED] border-[#FF8A1E] text-[#D96B07]"
            }`}
          >
            <span>
              🎙️ {micLangMode === "en" ? "English" : trackCfg.nativeLangName}
            </span>
          </button>
        </div>

        {/* Audio Unlock Banner */}
        {!audioUnlocked && (
          <button
            type="button"
            onClick={() => void onUnlockAudio()}
            className="w-full min-h-[38px] px-3 py-1.5 rounded-2xl bg-[#FEF9C3] border-2 border-[#FACC15] border-b-[3px] active:border-b-2 active:translate-y-[1px] font-display text-[11px] font-semibold text-[#0F3D3A] flex items-center justify-center gap-2 cursor-pointer transition-all"
          >
            <Volume2 className="w-4 h-4 text-[#CA8A04]" />
            <span>Tap once to unlock hands-free voice</span>
          </button>
        )}

        {/* Duolingo-Style SOLE Mitthu + Speech Bubble */}
        <div className="flex items-start gap-2.5 pt-1">
          <MitthuMascot
            state={mascotState}
            size="md"
            className="shrink-0 mt-1"
          />

          <div className="flex-1 min-w-0 rounded-3xl rounded-tl-sm bg-white border-2 border-[#E3ECE7] border-b-[5px] p-3.5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <span className="font-display text-[10px] font-bold uppercase tracking-wider text-[#14844A] bg-[#DCFCE7] px-2 py-0.5 rounded-full whitespace-nowrap shrink-0">
                {lastReply
                  ? "Mitthu Says"
                  : subMode === "reverse-parrot"
                    ? "Repeat After Mitthu"
                    : "Commute Prompt"}
              </span>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => void onSpeakText(hearText, { pace: 1.0 })}
                  className="min-h-[30px] px-2 rounded-full bg-[#DCFCE7] border border-[#1CB063] text-[#14844A] font-display text-[10px] font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Volume2 className="w-3 h-3" />
                  <span>1.0×</span>
                </button>
                <button
                  type="button"
                  onClick={() => void onSpeakText(hearText, { pace: 0.8 })}
                  className="min-h-[30px] px-2 rounded-full bg-[#FFF7ED] border border-[#FF8A1E] text-[#D96B07] font-display text-[10px] font-semibold cursor-pointer"
                >
                  0.8×
                </button>
                {!lastReply && (
                  <button
                    type="button"
                    onClick={() => setDrillIdx((i) => i + 1)}
                    aria-label="Next commute prompt"
                    className="min-h-[30px] min-w-[30px] rounded-full bg-[#FFFDF7] border-2 border-[#E3ECE7] text-[#4B6B68] flex items-center justify-center cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>

            <p className="text-xs font-bold text-[#0F3D3A] leading-relaxed indic-text">
              {bubblePrompt}
            </p>

            {!lastReply && subMode === "reverse-parrot" && activeDrill && (
              <p className="text-[11px] font-semibold text-[#4B6B68] indic-text">
                {activeDrill.meaning}
              </p>
            )}

            {lastReply?.tip && (
              <p className="text-[11px] font-semibold text-[#14844A] flex items-center gap-1 pt-0.5">
                <Sparkles className="w-3 h-3 shrink-0 text-[#FF8A1E]" />
                <span>{lastReply.tip}</span>
              </p>
            )}
          </div>
        </div>

        {/* User Spoken Pill + Speech Delivery Telemetry + Gentle Echo Card */}
        {lastUserText && (
          <div className="space-y-1.5">
            <div className="flex justify-end">
              <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-[#FF8A1E] border-2 border-[#D96B07] border-b-[3px] text-white px-3 py-1.5 text-xs font-bold indic-text">
                “{lastUserText}”
              </div>
            </div>
            {lastSpeechAnalysis && (
              <SpeechFeedbackPill analysis={lastSpeechAnalysis} />
            )}
          </div>
        )}

        {lastReply?.naturalCorrection && (
          <div className="card-vaakya-correct !p-3 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <span className="font-display text-[10px] font-bold uppercase tracking-wider text-[#14844A]">
                Natural Echo · Mix {lastReply.codeMixPercent}%
              </span>
              <p className="text-xs font-extrabold text-[#0F3D3A] indic-text">
                “{lastReply.naturalCorrection}”
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Pure Tactile Mic Button (NO second Mitthu!) */}
      <div className="flex flex-col items-center justify-center py-1">
        <MitthuOrb
          state={voiceState}
          onTap={() => onToggleListening(turnOpts)}
          size="lg"
        />

        {interimTranscript && (
          <p className="mt-1.5 text-xs font-bold text-[#D96B07] text-center px-3">
            “{interimTranscript}”
          </p>
        )}

        {errorMessage && (
          <p className="mt-1.5 text-[11px] font-semibold text-[#0F3D3A] bg-[#FFF1F4] border-2 border-[#F45D7B] rounded-2xl px-3 py-1.5 text-center">
            {errorMessage}
          </p>
        )}
      </div>

      {/* Quick Chips & Text Fallback */}
      <div className="space-y-2">
        <div className="flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
          {chips.map((chip) => (
            <button
              key={chip.text}
              type="button"
              onClick={() => handleChip(chip.text)}
              className="shrink-0 min-h-[34px] px-3 py-1 rounded-full bg-white border-2 border-[#E3ECE7] border-b-[3px] hover:border-[#1CB063] active:border-b-2 active:translate-y-[1px] font-display text-[11px] font-semibold text-[#0F3D3A] cursor-pointer transition-all"
            >
              {chip.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmitDraft} className="flex gap-1.5">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={`Or type ${trackCfg.nativeLangName} / ${trackCfg.targetLangName} if mic is off...`}
            className="flex-1 min-h-[42px] px-3 rounded-2xl bg-white border-2 border-[#E3ECE7] text-xs font-semibold text-[#0F3D3A] placeholder:text-[#4B6B68]/60 focus:outline-none focus:border-[#1CB063]"
          />
          <button
            type="submit"
            aria-label="Send message"
            className="min-h-[42px] min-w-[44px] rounded-2xl bg-[#1CB063] border-2 border-[#14844A] border-b-[4px] active:border-b-2 active:translate-y-[2px] text-white flex items-center justify-center cursor-pointer transition-all"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
