"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { BookmarkPlus, Check, Send, Sparkles, Volume2 } from "lucide-react";
import { MitthuMascot } from "@/components/MitthuMascot";
import { MitthuOrb } from "@/components/MitthuOrb";
import { DEEP_SCENARIOS, getSampleChips } from "@/lib/scenarios";
import type {
  ConversationEntry,
  LanguageTrack,
  LearnerProfile,
  MitthuResponse,
  VoiceEngineState,
} from "@/lib/types";
import type { VoiceTurnOptions } from "@/hooks/useVoiceEngine";
import { SpeechFeedbackPill } from "./SpeechFeedbackPill";

interface DeepPracticeProps {
  track: LanguageTrack;
  profile: LearnerProfile;
  selectedScenarioId: string;
  onSelectScenarioId: (id: string) => void;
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

export function DeepPractice({
  track,
  profile,
  selectedScenarioId,
  onSelectScenarioId,
  voiceState,
  onToggleListening,
  onSendTextTurn,
  onSpeakText,
  externalSample,
  onPhraseSaved,
}: DeepPracticeProps) {
  const profileScenarios = useMemo(
    () => DEEP_SCENARIOS.filter((s) => s.profile === profile),
    [profile]
  );

  const activeScenario = useMemo(
    () =>
      profileScenarios.find((s) => s.id === selectedScenarioId) ??
      profileScenarios[0],
    [profileScenarios, selectedScenarioId]
  );

  const convoKey = `${activeScenario?.id ?? "default"}:${track}`;
  const [entriesByKey, setEntriesByKey] = useState<
    Record<string, ConversationEntry[]>
  >({});
  const [savedKeys, setSavedKeys] = useState<Record<string, boolean>>({});
  const [draft, setDraft] = useState("");
  const lastExternalIdRef = useRef<number>(0);

  const entries = useMemo(() => {
    const existing = entriesByKey[convoKey];
    if (existing && existing.length > 0) return existing;
    if (!activeScenario) return [];
    const opener = activeScenario.opening[track];
    return [
      {
        id: `open-${activeScenario.id}-${track}`,
        role: "assistant" as const,
        text: opener.prompt,
        spokenText: opener.spokenPrompt,
        translation: opener.translation,
        tip: opener.hint,
        timestamp: 0,
      },
    ];
  }, [activeScenario, convoKey, entriesByKey, track]);

  const turnOpts: VoiceTurnOptions = {
    mode: "deep",
    track,
    profile,
    scenarioId: activeScenario?.id,
    expectedText: activeScenario?.sampleReplies[track]?.[1],
    history: entries.slice(-6).map((e) => ({
      role: e.role,
      content: e.text,
    })),
    onMitthuResponse: (res, userText, speechAnalysis) => {
      const now = Date.now();
      setEntriesByKey((prev) => {
        const base =
          prev[convoKey] && prev[convoKey].length > 0
            ? prev[convoKey]
            : entries;
        return {
          ...prev,
          [convoKey]: [
            ...base,
            {
              id: `u-${now}`,
              role: "user",
              text: userText,
              codeMixPercent: res.codeMixPercent,
              speechAnalysis,
              timestamp: now,
            },
            {
              id: `a-${now + 1}`,
              role: "assistant",
              text: res.replyText,
              spokenText: res.spokenText,
              naturalCorrection: res.naturalCorrection,
              translation: res.translation,
              transliteration: res.transliteration,
              tip: res.tip,
              suggestedPhrase: res.suggestedPhrase,
              provider: res.provider,
              timestamp: now + 1,
            },
          ],
        };
      });
    },
  };

  const handleSavePhrase = async (
    key: string,
    target: string,
    nativeText: string,
    transliteration: string
  ) => {
    if (!target.trim()) return;
    try {
      const resp = await fetch("/api/phrasebook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          track,
          target,
          native: nativeText || target,
          transliteration,
          category: activeScenario?.category ?? "Roleplay",
        }),
      });
      if (resp.ok) {
        setSavedKeys((prev) => ({ ...prev, [key]: true }));
        onPhraseSaved?.();
      }
    } catch {
      // ignore network issue
    }
  };

  const chips = useMemo(
    () => getSampleChips("deep", track, profile, activeScenario?.id),
    [track, profile, activeScenario?.id]
  );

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
            : "idle";

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-[#FFFDF7]">
      {/* Profile-Filtered Horizontal Scenario Pills + SOLE Mitthu Coach Header */}
      <div className="px-3 pt-2.5 pb-2 border-b-2 border-[#E3ECE7] bg-white shrink-0 space-y-2">
        <div className="flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
          {profileScenarios.map((sc) => {
            const active = sc.id === activeScenario?.id;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => onSelectScenarioId(sc.id)}
                className={`shrink-0 min-h-[38px] px-3 py-1 rounded-full font-display text-xs font-semibold flex items-center gap-1.5 border-2 border-b-[3px] active:border-b-2 active:translate-y-[1px] transition-all cursor-pointer ${
                  active
                    ? "bg-[#1CB063] text-white border-[#14844A]"
                    : "bg-[#FFFDF7] text-[#0F3D3A] border-[#E3ECE7] hover:border-[#1CB063]"
                }`}
              >
                <span>{sc.emoji}</span>
                <span>{sc.title}</span>
              </button>
            );
          })}
        </div>

        {activeScenario && (
          <div className="flex items-center gap-2.5 px-1">
            <MitthuMascot
              state={mascotState}
              size="sm"
              className="shrink-0 !w-11 !h-11"
            />
            <div className="min-w-0">
              <div className="font-display text-xs font-bold text-[#0F3D3A] truncate">
                {activeScenario.title}
              </div>
              <div className="text-[11px] font-semibold text-[#4B6B68] truncate">
                {activeScenario.subtitle}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Spoken Turn Stream (NO duplicate Mitthu avatars inside bubbles) */}
      <div className="flex-1 min-h-0 overflow-y-auto phone-scroll px-3.5 py-3 space-y-3">
        {entries.map((entry) => {
          if (entry.role === "user") {
            return (
              <div key={entry.id} className="space-y-1.5">
                <div className="flex justify-end">
                  <div className="max-w-[85%] rounded-3xl rounded-tr-sm bg-[#FF8A1E] border-2 border-[#D96B07] border-b-[4px] text-white px-4 py-2.5 text-xs">
                    <p className="font-bold leading-relaxed indic-text">
                      {entry.text}
                    </p>
                    {typeof entry.codeMixPercent === "number" && (
                      <span className="inline-block mt-1 font-display text-[10px] font-semibold bg-white/25 px-2 py-0.5 rounded-full">
                        Target Mix {entry.codeMixPercent}%
                      </span>
                    )}
                  </div>
                </div>
                {entry.speechAnalysis && (
                  <SpeechFeedbackPill analysis={entry.speechAnalysis} />
                )}
              </div>
            );
          }

          const phraseToSave =
            entry.suggestedPhrase?.target || entry.naturalCorrection || "";
          const saveKey = entry.id;
          const isSaved = Boolean(savedKeys[saveKey]);
          const replayBody = entry.spokenText || entry.text;

          return (
            <div key={entry.id} className="space-y-2.5">
              <div className="max-w-[94%] rounded-3xl rounded-tl-sm bg-white border-2 border-[#E3ECE7] border-b-[5px] px-4 py-3 text-xs">
                <p className="text-[#0F3D3A] font-bold leading-relaxed indic-text">
                  {entry.text}
                </p>
                {entry.translation && (
                  <p className="mt-1 text-[11px] font-semibold text-[#4B6B68] indic-text">
                    {entry.translation}
                  </p>
                )}

                <div className="mt-2 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void onSpeakText(replayBody, { pace: 1.0 })}
                    className="min-h-[32px] px-2.5 rounded-full bg-[#DCFCE7] border border-[#1CB063] text-[#14844A] font-display text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Volume2 className="w-3 h-3" />
                    <span>1.0×</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void onSpeakText(replayBody, { pace: 0.8 })}
                    className="min-h-[32px] px-2.5 rounded-full bg-[#FFF7ED] border border-[#FF8A1E] text-[#D96B07] font-display text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Volume2 className="w-3 h-3" />
                    <span>0.8× Slow</span>
                  </button>
                </div>
              </div>

              {/* Gentle Echo Card */}
              {(entry.naturalCorrection || entry.suggestedPhrase) && (
                <div className="card-vaakya-correct !p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-[10px] font-bold uppercase tracking-wider text-[#14844A] flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-[#FF8A1E]" />
                      Gentle Echo
                    </span>
                    {phraseToSave && (
                      <button
                        type="button"
                        onClick={() =>
                          void handleSavePhrase(
                            saveKey,
                            phraseToSave,
                            entry.suggestedPhrase?.native ||
                              entry.translation ||
                              "",
                            entry.suggestedPhrase?.transliteration ||
                              entry.transliteration ||
                              ""
                          )
                        }
                        className={`min-h-[32px] px-2.5 rounded-full font-display text-[11px] font-semibold flex items-center gap-1 border-2 border-b-[3px] active:border-b-2 active:translate-y-[1px] cursor-pointer transition-all ${
                          isSaved
                            ? "bg-[#1CB063] border-[#14844A] text-white"
                            : "bg-white border-[#1CB063] text-[#14844A] hover:bg-[#1CB063] hover:text-white"
                        }`}
                      >
                        {isSaved ? (
                          <>
                            <Check className="w-3 h-3" />
                            <span>Saved</span>
                          </>
                        ) : (
                          <>
                            <BookmarkPlus className="w-3 h-3" />
                            <span>+ Save</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                  <p className="text-xs font-extrabold text-[#0F3D3A] indic-text">
                    “{entry.naturalCorrection || entry.suggestedPhrase?.target}”
                  </p>
                  {(entry.suggestedPhrase?.native || entry.translation) && (
                    <p className="text-[11px] text-[#14844A] font-bold indic-text">
                      {entry.suggestedPhrase?.native || entry.translation}
                    </p>
                  )}
                  {entry.transliteration && (
                    <p className="text-[11px] font-medium text-[#4B6B68] italic">
                      {entry.transliteration}
                    </p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Bottom Pure Mic Dock + Sample Chips */}
      <div className="px-3 py-2 bg-white border-t-2 border-[#E3ECE7] space-y-2 shrink-0">
        <div className="flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
          {chips.map((chip) => (
            <button
              key={chip.text}
              type="button"
              onClick={() => void onSendTextTurn(chip.text, turnOpts)}
              className="shrink-0 min-h-[34px] px-3 py-1 rounded-full bg-[#FFFDF7] border-2 border-[#E3ECE7] border-b-[3px] hover:border-[#1CB063] active:border-b-2 active:translate-y-[1px] font-display text-[11px] font-semibold text-[#0F3D3A] cursor-pointer transition-all"
            >
              {chip.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <MitthuOrb
            state={voiceState}
            onTap={() => onToggleListening(turnOpts)}
            size="md"
            labelOverride={
              voiceState === "listening" ? "Tap to Send" : "Speak Reply"
            }
          />
          <form onSubmit={handleSubmitDraft} className="flex-1 flex gap-1.5">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Or type roleplay reply..."
              className="flex-1 min-w-0 min-h-[44px] px-3 rounded-2xl bg-[#FFFDF7] border-2 border-[#E3ECE7] text-xs font-semibold text-[#0F3D3A] focus:outline-none focus:border-[#1CB063]"
            />
            <button
              type="submit"
              aria-label="Send reply"
              className="min-h-[44px] min-w-[46px] rounded-2xl bg-[#1CB063] border-2 border-[#14844A] border-b-[4px] active:border-b-2 active:translate-y-[2px] text-white flex items-center justify-center cursor-pointer transition-all"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
