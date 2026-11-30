"use client";

import React, { useState } from "react";
import { Activity, ChevronDown, ChevronUp, Gauge, Mic, Volume2 } from "lucide-react";
import type { SpeechAnalysis } from "@/lib/types";

interface SpeechFeedbackPillProps {
  analysis: SpeechAnalysis;
}

export function SpeechFeedbackPill({ analysis }: SpeechFeedbackPillProps) {
  const [expanded, setExpanded] = useState(false);

  if (analysis.captureSource === "text-input") {
    return (
      <div className="rounded-2xl bg-[#FFFDF7] border-2 border-[#E3ECE7] px-3 py-1.5 flex items-center justify-between gap-2">
        <span className="text-[10px] font-semibold text-[#4B6B68] flex items-center gap-1.5">
          <Mic className="w-3 h-3 text-[#FF8A1E]" />
          <span>{analysis.deliveryTip}</span>
        </span>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-white border-2 border-[#E3ECE7] border-b-[3px] p-2.5 space-y-2">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="w-full flex items-center justify-between gap-2 text-left cursor-pointer"
      >
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-display text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#DCFCE7] border border-[#A7F3D0] text-[#14844A] inline-flex items-center gap-1">
            <Volume2 className="w-2.5 h-2.5" />
            {analysis.toneLabel}
          </span>
          <span className="font-display text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FFF7ED] border border-[#FF8A1E]/40 text-[#D96B07] inline-flex items-center gap-1">
            <Gauge className="w-2.5 h-2.5" />
            {analysis.speedWpm} WPM
          </span>
          <span className="font-display text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FEF9C3] border border-[#FACC15] text-[#CA8A04] inline-flex items-center gap-1">
            <Activity className="w-2.5 h-2.5" />
            Rhythm {analysis.rhythmScore}%
          </span>
          <span className="font-display text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#E3ECE7]/60 text-[#0F3D3A]">
            Clarity {analysis.pronunciationScore}%
          </span>
        </div>

        <span className="text-[#4B6B68] shrink-0">
          {expanded ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </span>
      </button>

      {expanded && (
        <div className="pt-1.5 border-t border-[#E3ECE7] space-y-2 text-[11px]">
          <div className="grid grid-cols-2 gap-1.5">
            <div className="rounded-xl bg-[#FFFDF7] border border-[#E3ECE7] p-2">
              <div className="text-[9px] font-display font-bold uppercase text-[#4B6B68]">
                Tone & Intonation
              </div>
              <div className="font-bold text-[#0F3D3A] mt-0.5">
                {analysis.toneLabel}
              </div>
              <div className="text-[10px] font-semibold text-[#4B6B68]">
                {analysis.pitchMeanHz ? `${analysis.pitchMeanHz} Hz` : "Voice OK"}
                {analysis.pitchRangeSemitones !== null
                  ? ` · ${analysis.pitchRangeSemitones} st span`
                  : ""}
              </div>
            </div>

            <div className="rounded-xl bg-[#FFFDF7] border border-[#E3ECE7] p-2">
              <div className="text-[9px] font-display font-bold uppercase text-[#4B6B68]">
                Pace & Rhythm
              </div>
              <div className="font-bold text-[#0F3D3A] mt-0.5">
                {analysis.speedWpm} WPM · {analysis.rhythmLabel}
              </div>
              <div className="text-[10px] font-semibold text-[#4B6B68]">
                {analysis.pauseCount} pause{analysis.pauseCount === 1 ? "" : "s"}
                {analysis.longHesitations > 0
                  ? ` · ${analysis.longHesitations} hesitate`
                  : ""}
              </div>
            </div>
          </div>

          {analysis.wordFeedback && analysis.wordFeedback.length > 0 && (
            <div className="space-y-1">
              <div className="text-[9px] font-display font-bold uppercase text-[#4B6B68]">
                Word-Level Clarity Match ({analysis.targetMatchPercent ?? 0}%)
              </div>
              <div className="flex flex-wrap gap-1">
                {analysis.wordFeedback.map((wf, idx) => (
                  <span
                    key={`${wf.word}-${idx}`}
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                      wf.status === "clear"
                        ? "bg-[#DCFCE7] border-[#1CB063] text-[#14844A]"
                        : wf.status === "close"
                          ? "bg-[#FEF9C3] border-[#FACC15] text-[#CA8A04]"
                          : "bg-[#FFF1F4] border-[#F45D7B] text-[#CC3B58]"
                    }`}
                  >
                    {wf.word}
                  </span>
                ))}
              </div>
            </div>
          )}

          <p className="text-[10px] font-semibold text-[#14844A]">
            {analysis.deliveryTip} · via {analysis.sttProvider} (
            {analysis.captureSource})
          </p>
        </div>
      )}
    </div>
  );
}

