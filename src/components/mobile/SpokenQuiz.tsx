"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  BookmarkPlus,
  Star,
  Volume2,
  Send,
} from "lucide-react";
import { MitthuMascot } from "@/components/MitthuMascot";
import { MitthuOrb } from "@/components/MitthuOrb";
import { QUIZ_QUESTIONS } from "@/lib/scenarios";
import type {
  LanguageTrack,
  LearnerProfile,
  MitthuResponse,
  QuizFormat,
  SpeechAnalysis,
  VoiceEngineState,
} from "@/lib/types";
import type { VoiceTurnOptions } from "@/hooks/useVoiceEngine";
import { SpeechFeedbackPill } from "./SpeechFeedbackPill";

interface SpokenQuizProps {
  track: LanguageTrack;
  profile: LearnerProfile;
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

const FORMAT_TABS: Array<{ id: QuizFormat; label: string; badge: string }> = [
  { id: "rephrase", label: "Say Another Way", badge: "Translate" },
  { id: "complete", label: "Complete Aloud", badge: "Fill Blank" },
  { id: "rapid", label: "Rapid-Fire", badge: "Everyday" },
];

export function SpokenQuiz({
  track,
  profile,
  voiceState,
  onToggleListening,
  onSendTextTurn,
  onSpeakText,
  externalSample,
  onPhraseSaved,
}: SpokenQuizProps) {
  const [format, setFormat] = useState<QuizFormat>("rephrase");
  const [quizSession, setQuizSession] = useState<{
    key: string;
    questionIdx: number;
    userAnswer: string;
    speechAnalysis: SpeechAnalysis | null;
    result: MitthuResponse | null;
    saved: boolean;
  }>({
    key: `${track}:rephrase`,
    questionIdx: 0,
    userAnswer: "",
    speechAnalysis: null,
    result: null,
    saved: false,
  });
  const [draft, setDraft] = useState("");
  const lastExternalIdRef = useRef<number>(0);

  const sessionKey = `${track}:${format}`;
  const isCurrentSession = quizSession.key === sessionKey;
  const questionIdx = isCurrentSession ? quizSession.questionIdx : 0;
  const userAnswer = isCurrentSession ? quizSession.userAnswer : "";
  const speechAnalysis = isCurrentSession ? quizSession.speechAnalysis : null;
  const result = isCurrentSession ? quizSession.result : null;
  const saved = isCurrentSession ? quizSession.saved : false;

  const questions = useMemo(() => {
    const filtered = QUIZ_QUESTIONS.filter(
      (q) => q.track === track && q.format === format
    );
    return filtered.length > 0
      ? filtered
      : QUIZ_QUESTIONS.filter((q) => q.track === track);
  }, [track, format]);

  const currentQ = questions[questionIdx % Math.max(1, questions.length)];

  const turnOpts: VoiceTurnOptions = {
    mode: "quiz",
    track,
    profile,
    quizFormat: format,
    quizPrompt: currentQ?.prompt,
    expectedText: currentQ?.idealAnswer,
    onTranscript: (t, sa) =>
      setQuizSession((prev) => ({
        key: sessionKey,
        questionIdx: prev.key === sessionKey ? prev.questionIdx : 0,
        userAnswer: t,
        speechAnalysis: sa ?? (prev.key === sessionKey ? prev.speechAnalysis : null),
        result: prev.key === sessionKey ? prev.result : null,
        saved: false,
      })),
    onMitthuResponse: (res, spoken, sa) => {
      setQuizSession((prev) => ({
        key: sessionKey,
        questionIdx: prev.key === sessionKey ? prev.questionIdx : 0,
        userAnswer: spoken || (prev.key === sessionKey ? prev.userAnswer : ""),
        speechAnalysis: sa ?? (prev.key === sessionKey ? prev.speechAnalysis : null),
        result: res,
        saved: false,
      }));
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

  const handleSelectFormat = (nextFormat: QuizFormat) => {
    setFormat(nextFormat);
    setQuizSession({
      key: `${track}:${nextFormat}`,
      questionIdx: 0,
      userAnswer: "",
      speechAnalysis: null,
      result: null,
      saved: false,
    });
  };

  const handleNext = () => {
    setQuizSession({
      key: sessionKey,
      questionIdx: questionIdx + 1,
      userAnswer: "",
      speechAnalysis: null,
      result: null,
      saved: false,
    });
  };

  const handleSavePhrase = async () => {
    if (!result?.suggestedPhrase?.target) return;
    try {
      const resp = await fetch("/api/phrasebook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          track,
          target: result.suggestedPhrase.target,
          native: result.suggestedPhrase.native || result.translation,
          transliteration:
            result.suggestedPhrase.transliteration || result.transliteration,
          category: "Quiz",
        }),
      });
      if (resp.ok) {
        setQuizSession((prev) => ({
          ...prev,
          key: sessionKey,
          saved: true,
        }));
        onPhraseSaved?.();
      }
    } catch {
      // ignore
    }
  };

  const stars = result?.quizScore ?? 0;
  const needsGentleRetry = result !== null && stars < 4;

  const activeMascotState = result
    ? needsGentleRetry
      ? "retry"
      : "celebrating"
    : voiceState === "listening"
      ? "listening"
      : voiceState === "processing"
        ? "thinking"
        : voiceState === "speaking"
          ? "speaking"
          : voiceState === "error"
            ? "retry"
            : "idle";

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-[#FFFDF7] px-4 py-3 overflow-y-auto phone-scroll space-y-3">
      {/* 3 Oral Quiz Format Tabs */}
      <div className="grid grid-cols-3 gap-1.5">
        {FORMAT_TABS.map((tab) => {
          const active = format === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleSelectFormat(tab.id)}
              className={`min-h-[46px] px-2 py-1.5 rounded-2xl border-2 border-b-[4px] active:border-b-2 active:translate-y-[2px] text-center transition-all cursor-pointer ${
                active
                  ? "bg-[#FF8A1E] border-[#D96B07] text-white"
                  : "bg-white border-[#E3ECE7] text-[#0F3D3A] hover:border-[#1CB063]"
              }`}
            >
              <div className="font-display text-[11px] font-bold leading-tight">
                {tab.label}
              </div>
              <div
                className={`text-[9px] font-bold mt-0.5 ${
                  active ? "text-white/95" : "text-[#4B6B68]"
                }`}
              >
                {tab.badge}
              </div>
            </button>
          );
        })}
      </div>

      {/* Duolingo Progress + SOLE Mitthu Speech Bubble */}
      {currentQ && (
        <div className="space-y-2">
          <div className="flex gap-1">
            {questions.map((q, idx) => (
              <span
                key={q.id}
                className={`h-2 flex-1 rounded-full ${
                  idx === questionIdx % questions.length
                    ? "bg-[#FF8A1E]"
                    : idx < questionIdx % questions.length
                      ? "bg-[#1CB063]"
                      : "bg-[#E3ECE7]"
                }`}
              />
            ))}
          </div>

          <div className="flex items-start gap-2.5">
            {!result && (
              <MitthuMascot
                state={activeMascotState}
                size="sm"
                className="shrink-0 mt-1 !w-14 !h-14"
              />
            )}

            <div className="flex-1 card-vaakya !p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-display text-[10px] font-bold uppercase tracking-wider text-[#14844A] bg-[#DCFCE7] border border-[#A7F3D0] px-2.5 py-0.5 rounded-full">
                  Prompt {(questionIdx % questions.length) + 1} of{" "}
                  {questions.length}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    void onSpeakText(currentQ.spokenPrompt, { pace: 1.0 })
                  }
                  className="min-h-[34px] px-3 rounded-full bg-[#1CB063] border-2 border-[#14844A] border-b-[3px] active:border-b-2 active:translate-y-[1px] text-white font-display text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition-all"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Ask Aloud</span>
                </button>
              </div>

              <p className="text-sm font-extrabold text-[#0F3D3A] leading-relaxed indic-text">
                {currentQ.prompt}
              </p>
              <p className="text-[11px] font-semibold text-[#4B6B68]">
                <span className="font-display font-bold text-[#D96B07]">
                  Hint:{" "}
                </span>
                {currentQ.hint}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Voice Answer / Result Area */}
      {!result ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-3 py-1">
          <MitthuOrb
            state={voiceState}
            onTap={() => onToggleListening(turnOpts)}
            size="lg"
            labelOverride={
              voiceState === "listening"
                ? "Speaking Answer... Tap to Grade"
                : "Tap & Answer Aloud"
            }
          />

          {currentQ && (
            <button
              type="button"
              onClick={() =>
                void onSendTextTurn(currentQ.idealAnswer, turnOpts)
              }
              className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-white border-2 border-[#E3ECE7] border-b-[4px] hover:border-[#1CB063] active:border-b-2 active:translate-y-[2px] text-[11px] font-bold text-[#4B6B68] hover:text-[#0F3D3A] cursor-pointer transition-all"
            >
              Demo Answer: “{currentQ.idealAnswer.slice(0, 38)}...”
            </button>
          )}
        </div>
      ) : (
        <div
          className={
            needsGentleRetry
              ? "card-vaakya-retry space-y-2.5"
              : "card-vaakya-correct space-y-2.5"
          }
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <MitthuMascot state={activeMascotState} size="sm" />
              <div>
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      className={`w-4 h-4 ${
                        n <= stars
                          ? "fill-[#FACC15] text-[#CA8A04]"
                          : "text-[#E3ECE7]"
                      }`}
                    />
                  ))}
                </div>
                <span
                  className={`font-display text-[11px] font-bold ${
                    needsGentleRetry ? "text-[#CC3B58]" : "text-[#14844A]"
                  }`}
                >
                  {needsGentleRetry
                    ? `${stars}/5 Stars · Nice Try, Echo With Mitthu!`
                    : `${stars}/5 Stars · Oral Check Passed!`}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                void onSpeakText(result.spokenText || result.replyText, {
                  pace: 0.8,
                })
              }
              className="min-h-[36px] px-2.5 rounded-full bg-white border-2 border-[#FF8A1E] text-[#D96B07] font-display text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>0.8×</span>
            </button>
          </div>

          {userAnswer && (
            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold text-[#4B6B68] bg-white px-3 py-2 rounded-2xl border-2 border-[#E3ECE7] indic-text">
                <strong className="font-display text-[#0F3D3A]">
                  You said:{" "}
                </strong>
                {userAnswer}
              </div>
              {speechAnalysis && (
                <SpeechFeedbackPill analysis={speechAnalysis} />
              )}
            </div>
          )}

          <p className="text-xs font-bold text-[#0F3D3A] leading-relaxed indic-text">
            {result.replyText}
          </p>

          <div className="flex items-center justify-between gap-2 pt-1">
            {result.suggestedPhrase?.target && (
              <button
                type="button"
                onClick={() => void handleSavePhrase()}
                className={`min-h-[42px] px-3 rounded-2xl font-display text-xs font-semibold flex items-center gap-1.5 border-2 border-b-[4px] active:border-b-2 active:translate-y-[2px] cursor-pointer transition-all ${
                  saved
                    ? "bg-[#1CB063] border-[#14844A] text-white"
                    : "bg-white border-[#1CB063] text-[#14844A]"
                }`}
              >
                {saved ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Saved</span>
                  </>
                ) : (
                  <>
                    <BookmarkPlus className="w-3.5 h-3.5" />
                    <span>Save Phrase</span>
                  </>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={handleNext}
              className="btn-vaakya-saffron flex-1 min-h-[44px] !py-2.5 !px-4 text-xs flex items-center justify-center gap-1.5"
            >
              <span>Next Prompt</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Optional mini text input fallback */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!draft.trim()) return;
          const m = draft.trim();
          setDraft("");
          void onSendTextTurn(m, turnOpts);
        }}
        className="flex gap-1.5 pt-1"
      >
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Or type quiz answer if mic is off..."
          className="flex-1 min-h-[44px] px-3 rounded-2xl bg-white border-2 border-[#E3ECE7] text-xs font-semibold text-[#0F3D3A] focus:outline-none focus:border-[#1CB063]"
        />
        <button
          type="submit"
          aria-label="Submit quiz answer"
          className="min-h-[44px] min-w-[46px] rounded-2xl bg-[#1CB063] border-2 border-[#14844A] border-b-[4px] active:border-b-2 active:translate-y-[2px] text-white flex items-center justify-center cursor-pointer transition-all"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
