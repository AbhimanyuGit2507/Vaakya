"use client";

import React from "react";
import { Loader2, Mic, Square, Volume2, RotateCcw } from "lucide-react";
import type { VoiceEngineState } from "@/lib/types";

interface MitthuOrbProps {
  state: VoiceEngineState;
  onTap: () => void;
  disabled?: boolean;
  labelOverride?: string;
  size?: "md" | "lg";
}

/**
 * Pure tactile voice/microphone control (no duplicate mascot inside the button
 * so only a single Mitthu appears on screen at any time).
 */
export function MitthuOrb({
  state,
  onTap,
  disabled = false,
  labelOverride,
  size = "lg",
}: MitthuOrbProps) {
  const isListening = state === "listening";
  const isProcessing = state === "processing";
  const isSpeaking = state === "speaking";
  const isRetry = state === "error";

  const orbClasses = isListening
    ? "bg-[#FF8A1E] border-[#D96B07] text-white"
    : isProcessing
      ? "bg-[#FACC15] border-[#CA8A04] text-[#0F3D3A]"
      : isSpeaking
        ? "bg-[#1CB063] border-[#14844A] text-white"
        : isRetry
          ? "bg-[#FFF1F4] border-[#F45D7B] text-[#CC3B58]"
          : "bg-[#1CB063] border-[#14844A] text-white";

  const statusText =
    labelOverride ??
    (isListening
      ? "Listening... Tap to finish"
      : isProcessing
        ? "Mitthu is thinking..."
        : isSpeaking
          ? "Mitthu is speaking..."
          : isRetry
            ? "Tap to speak again"
            : "Tap to Speak");

  const outerDim = size === "lg" ? "w-28 h-28" : "w-[74px] h-[74px]";
  const innerDim = size === "lg" ? "w-20 h-20" : "w-14 h-14";

  return (
    <div className="flex flex-col items-center gap-2 select-none">
      <div className={`relative flex items-center justify-center ${outerDim}`}>
        {/* Expanding Saffron-to-Emerald concentric rings when mic active */}
        {isListening && (
          <>
            <span className="absolute inset-0 rounded-full border-4 border-[#FF8A1E] bg-[#DCFCE7]/50 animate-voice-ring pointer-events-none" />
            <span className="absolute inset-0 rounded-full border-4 border-[#1CB063] animate-voice-ring-delayed pointer-events-none" />
          </>
        )}

        {isSpeaking && (
          <>
            <span className="absolute inset-0 rounded-full border-4 border-[#1CB063] bg-[#DCFCE7]/50 animate-voice-ring pointer-events-none" />
            <span className="absolute inset-0 rounded-full border-4 border-[#A7F3D0] animate-voice-ring-delayed pointer-events-none" />
          </>
        )}

        {isProcessing && (
          <span className="absolute inset-1 rounded-full border-4 border-dashed border-[#FF8A1E] animate-spin pointer-events-none" />
        )}

        <button
          type="button"
          onClick={onTap}
          disabled={disabled || isProcessing}
          aria-label={statusText}
          className={`relative z-10 ${innerDim} min-w-[48px] min-h-[48px] rounded-full border-2 border-b-[6px] ${orbClasses} flex flex-col items-center justify-center gap-1 transition-all duration-100 hover:brightness-105 active:border-b-2 active:translate-y-[4px] disabled:opacity-80 cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-[#FF8A1E]/40`}
        >
          {isListening ? (
            <>
              <div className="flex items-center gap-1 h-5">
                <span
                  className="w-1 bg-white rounded-full h-3.5 animate-soundwave"
                  style={{ animationDelay: "0ms" }}
                />
                <span
                  className="w-1 bg-white rounded-full h-5 animate-soundwave"
                  style={{ animationDelay: "120ms" }}
                />
                <span
                  className="w-1 bg-white rounded-full h-4 animate-soundwave"
                  style={{ animationDelay: "240ms" }}
                />
                <span
                  className="w-1 bg-white rounded-full h-5 animate-soundwave"
                  style={{ animationDelay: "360ms" }}
                />
              </div>
              <Square className="w-3 h-3 fill-white" />
            </>
          ) : isProcessing ? (
            <Loader2 className={size === "lg" ? "w-7 h-7 animate-spin" : "w-6 h-6 animate-spin"} />
          ) : isSpeaking ? (
            <Volume2 className={size === "lg" ? "w-7 h-7 animate-pulse" : "w-6 h-6 animate-pulse"} />
          ) : isRetry ? (
            <RotateCcw className={size === "lg" ? "w-7 h-7" : "w-6 h-6"} />
          ) : (
            <Mic className={size === "lg" ? "w-8 h-8" : "w-6 h-6"} />
          )}
        </button>
      </div>

      <span
        className={`font-display text-[11px] font-semibold tracking-wide px-3 py-0.5 rounded-full border-2 ${
          isListening
            ? "bg-[#FFF7ED] text-[#D96B07] border-[#FF8A1E]"
            : isSpeaking
              ? "bg-[#DCFCE7] text-[#14844A] border-[#1CB063]"
              : isProcessing
                ? "bg-[#FEF9C3] text-[#CA8A04] border-[#FACC15]"
                : isRetry
                  ? "bg-[#FFF1F4] text-[#CC3B58] border-[#F45D7B]"
                  : "bg-white text-[#0F3D3A] border-[#E3ECE7]"
        }`}
      >
        {statusText}
      </span>
    </div>
  );
}
