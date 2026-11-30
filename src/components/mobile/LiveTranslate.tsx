"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpDown,
  BookmarkPlus,
  Check,
  ChevronDown,
  Send,
  Sparkles,
  Volume2,
} from "lucide-react";
import { MitthuMascot } from "@/components/MitthuMascot";
import { MitthuOrb } from "@/components/MitthuOrb";
import { INDIC_LANGUAGES, getTrackConfig, getTrackParts } from "@/lib/languages";
import { getSampleChips } from "@/lib/scenarios";
import type {
  LanguageTrack,
  LearnerProfile,
  MitthuResponse,
  SpeechAnalysis,
  VoiceEngineState,
} from "@/lib/types";
import type { VoiceTurnOptions } from "@/hooks/useVoiceEngine";
import { SpeechFeedbackPill } from "./SpeechFeedbackPill";

interface LiveTranslateProps {
  track: LanguageTrack;
  profile: LearnerProfile;
  onSwapTrack: () => void;
  onOpenLanguagePicker: () => void;
  voiceState: VoiceEngineState;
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
  onPhraseSaved?: () => void;
}

export function LiveTranslate({
  track,
  profile,
  onSwapTrack,
  onOpenLanguagePicker,
  voiceState,
  onToggleListening,
  onSendTextTurn,
  onSpeakText,
  externalSample,
  onPhraseSaved,
}: LiveTranslateProps) {
  const [autoDetect, setAutoDetect] = useState(true);
  const [sourceText, setSourceText] = useState("");
  const [speechAnalysis, setSpeechAnalysis] = useState<SpeechAnalysis | null>(
    null
  );
  const [result, setResult] = useState<MitthuResponse | null>(null);
  const [saved, setSaved] = useState(false);
  const [draft, setDraft] = useState("");
  const lastExternalIdRef = useRef<number>(0);

  const trackCfg = getTrackConfig(track);
  const { indicLangId, isToEnglish } = getTrackParts(track);
  const indicLang = INDIC_LANGUAGES[indicLangId];

  const sourceLabel = isToEnglish
    ? `${indicLang.name} / ${indicLang.mixLabel}`
    : "English";
  const targetLabel = isToEnglish
    ? "Natural English"
    : `${indicLang.name} (${indicLang.nativeName})`;

  const turnOpts: VoiceTurnOptions = {
    mode: "translate",
    track,
    profile,
    autoDetectHinglish: autoDetect,
    onTranscript: (t, sa) => {
      setSourceText(t);
      if (sa) setSpeechAnalysis(sa);
    },
    onMitthuResponse: (res, _u, sa) => {
      setResult(res);
      if (sa) setSpeechAnalysis(sa);
      setSaved(false);
    },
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

  const chips = useMemo(
    () => getSampleChips("translate", track, profile),
    [track, profile]
  );

  const translatedMain =
    result?.suggestedPhrase?.target ||
    result?.naturalCorrection ||
    result?.replyText ||
    "";

  const handleSave = async () => {
    if (!translatedMain) return;
    try {
      const resp = await fetch("/api/phrasebook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          track,
          target: translatedMain,
          native: sourceText || result?.translation || translatedMain,
          transliteration:
            result?.transliteration ||
            result?.suggestedPhrase?.transliteration ||
            "",
          category: "Live Translate",
        }),
      });
      if (resp.ok) {
        setSaved(true);
        onPhraseSaved?.();
      }
    } catch {
      // ignore
    }
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-[#FFFDF7] px-4 py-3 overflow-y-auto phone-scroll space-y-2.5">
      {/* Header: Voice Bridge + 5-Language Picker + Auto-Detect Toggle */}
      <div className="flex items-center justify-between gap-1.5">
        <div className="flex items-center gap-1.5 min-w-0">
          <MitthuMascot
            state={
              voiceState === "speaking"
                ? "speaking"
                : voiceState === "listening"
                  ? "listening"
                  : voiceState === "error"
                    ? "retry"
                    : "idle"
            }
            size="sm"
            className="!w-8 !h-8 shrink-0"
          />
          <button
            type="button"
            onClick={onOpenLanguagePicker}
            className="min-h-[34px] px-2.5 rounded-full bg-white border-2 border-[#E3ECE7] font-display text-xs font-bold text-[#0F3D3A] flex items-center gap-1 cursor-pointer hover:border-[#1CB063] truncate"
          >
            <span>Bridge · {trackCfg.shortLabel}</span>
            <ChevronDown className="w-3 h-3 text-[#4B6B68] shrink-0" />
          </button>
        </div>
        <button
          type="button"
          onClick={() => setAutoDetect((v) => !v)}
          aria-pressed={autoDetect}
          className={`min-h-[34px] px-2.5 rounded-full border-2 border-b-[3px] active:border-b-2 active:translate-y-[1px] font-display text-[10px] font-semibold flex items-center gap-1 cursor-pointer transition-all shrink-0 ${
            autoDetect
              ? "bg-[#DCFCE7] border-[#1CB063] text-[#14844A]"
              : "bg-white border-[#E3ECE7] text-[#4B6B68]"
          }`}
        >
          <Sparkles className="w-3 h-3 text-[#FF8A1E]" />
          <span>Auto: {autoDetect ? "ON" : "OFF"}</span>
        </button>
      </div>

      {/* Top Panel: Source Language */}
      <div className="card-vaakya !p-3 min-h-[82px] shrink-0 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="font-display text-[10px] font-bold uppercase tracking-wider text-[#D96B07] bg-[#FFF7ED] px-2.5 py-0.5 rounded-full">
            Speak in {sourceLabel}
          </span>
          {sourceText && (
            <button
              type="button"
              onClick={() =>
                void onSpeakText(sourceText, {
                  languageCode: trackCfg.nativeBcp47,
                })
              }
              className="min-h-[30px] px-2.5 rounded-full bg-[#FFFDF7] border-2 border-[#E3ECE7] font-display text-[10px] font-semibold text-[#4B6B68] flex items-center gap-1 cursor-pointer"
            >
              <Volume2 className="w-3 h-3" />
              <span>Hear</span>
            </button>
          )}
        </div>
        <p className="text-sm font-bold text-[#0F3D3A] mt-1.5 indic-text">
          {sourceText || "Tap the voice orb below or tap a quick phrase..."}
        </p>
      </div>

      {/* Swap Direction Button */}
      <div className="flex justify-center shrink-0 z-10">
        <button
          type="button"
          onClick={onSwapTrack}
          aria-label="Swap source and target language"
          className="btn-vaakya-primary min-h-[40px] !rounded-full !py-1.5 !px-4 flex items-center gap-2 text-xs"
        >
          <ArrowUpDown className="w-4 h-4" />
          <span>
            {isToEnglish
              ? `${indicLang.shortCode} ⇄ EN`
              : `EN ⇄ ${indicLang.shortCode}`}
          </span>
        </button>
      </div>

      {/* Bottom Panel: Target Translation */}
      <div className="card-vaakya-correct !p-3 min-h-[108px] shrink-0 flex flex-col justify-between space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="font-display text-[10px] font-bold uppercase tracking-wider text-[#14844A] bg-white border border-[#A7F3D0] px-2.5 py-0.5 rounded-full">
            {targetLabel}
          </span>
          {translatedMain && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() =>
                  void onSpeakText(translatedMain, { pace: 1.0 })
                }
                className="min-h-[32px] px-2.5 rounded-full bg-white border border-[#1CB063] text-[#14844A] font-display text-[10px] font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Volume2 className="w-3 h-3" />
                <span>1.0×</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  void onSpeakText(translatedMain, { pace: 0.8 })
                }
                className="min-h-[32px] px-2.5 rounded-full bg-[#FFF7ED] border border-[#FF8A1E] text-[#D96B07] font-display text-[10px] font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Volume2 className="w-3 h-3" />
                <span>0.8×</span>
              </button>
            </div>
          )}
        </div>

        <div>
          <p className="text-sm font-extrabold text-[#0F3D3A] leading-relaxed indic-text">
            {translatedMain ||
              "Natural translation + pronunciation will appear here."}
          </p>
          {result?.transliteration && (
            <p className="text-xs font-semibold text-[#4B6B68] italic mt-1">
              {result.transliteration}
            </p>
          )}
        </div>

        {translatedMain && (
          <div className="flex items-center justify-between pt-1">
            <span className="text-[10px] font-bold text-[#4B6B68]">
              {result?.provider} · {result?.latencyMs}ms
            </span>
            <button
              type="button"
              onClick={() => void handleSave()}
              className={`min-h-[36px] px-3 rounded-full font-display text-[11px] font-semibold flex items-center gap-1 border-2 border-b-[3px] active:border-b-2 active:translate-y-[1px] cursor-pointer transition-all ${
                saved
                  ? "bg-[#1CB063] border-[#14844A] text-white"
                  : "bg-white border-[#1CB063] text-[#14844A]"
              }`}
            >
              {saved ? (
                <>
                  <Check className="w-3 h-3" />
                  <span>Saved</span>
                </>
              ) : (
                <>
                  <BookmarkPlus className="w-3 h-3" />
                  <span>Save to Phrasebook</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Voice Delivery Feedback Pill */}
      {speechAnalysis && <SpeechFeedbackPill analysis={speechAnalysis} />}

      {/* Push-to-Talk & Sample Chips */}
      <div className="flex flex-col items-center gap-2 pt-1">
        <MitthuOrb
          state={voiceState}
          onTap={() => onToggleListening(turnOpts)}
          size="md"
          labelOverride={
            voiceState === "listening"
              ? "Listening... Tap to Translate"
              : "Tap to Speak & Translate"
          }
        />

        <div className="w-full flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
          {chips.map((c) => (
            <button
              key={c.text}
              type="button"
              onClick={() => void onSendTextTurn(c.text, turnOpts)}
              className="shrink-0 min-h-[36px] px-3 py-1 rounded-full bg-white border-2 border-[#E3ECE7] border-b-[3px] hover:border-[#1CB063] active:border-b-2 active:translate-y-[1px] font-display text-[11px] font-semibold text-[#0F3D3A] cursor-pointer transition-all"
            >
              {c.label}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!draft.trim()) return;
            const m = draft.trim();
            setDraft("");
            void onSendTextTurn(m, turnOpts);
          }}
          className="w-full flex gap-1.5"
        >
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Type phrase to translate..."
            className="flex-1 min-h-[44px] px-3 rounded-2xl bg-white border-2 border-[#E3ECE7] text-xs font-semibold text-[#0F3D3A] focus:outline-none focus:border-[#1CB063]"
          />
          <button
            type="submit"
            aria-label="Translate text"
            className="min-h-[44px] min-w-[46px] rounded-2xl bg-[#1CB063] border-2 border-[#14844A] border-b-[4px] active:border-b-2 active:translate-y-[2px] text-white flex items-center justify-center cursor-pointer transition-all"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
