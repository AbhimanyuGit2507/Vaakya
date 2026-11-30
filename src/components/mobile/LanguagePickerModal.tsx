"use client";

import React from "react";
import { ArrowLeftRight, Check, X } from "lucide-react";
import {
  INDIC_LANGUAGE_ORDER,
  INDIC_LANGUAGES,
  getTrackParts,
  makeTrack,
} from "@/lib/languages";
import type { IndicLanguageId, LanguageTrack, TrackDirection } from "@/lib/types";

interface LanguagePickerModalProps {
  open: boolean;
  track: LanguageTrack;
  onSelectTrack: (next: LanguageTrack) => void;
  onClose: () => void;
}

export function LanguagePickerModal({
  open,
  track,
  onSelectTrack,
  onClose,
}: LanguagePickerModalProps) {
  if (!open) return null;

  const { indicLangId, direction } = getTrackParts(track);
  const currentLang = INDIC_LANGUAGES[indicLangId];

  const handlePickLang = (langId: IndicLanguageId) => {
    onSelectTrack(makeTrack(langId, direction));
  };

  const handlePickDir = (dir: TrackDirection) => {
    onSelectTrack(makeTrack(indicLangId, dir));
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Choose Language & Direction"
      className="absolute inset-0 z-40 bg-[#0F3D3A]/60 flex items-end sm:items-center justify-center p-3"
    >
      <div className="w-full rounded-3xl bg-[#FFFDF7] border-2 border-[#E3ECE7] border-b-[5px] p-4 space-y-3.5 shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-base font-bold text-[#0F3D3A]">
              Choose Language & Direction
            </h2>
            <p className="text-[11px] font-semibold text-[#4B6B68]">
              Top 5 Indian languages · Learn English or speak in any!
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close language picker"
            className="min-w-[34px] min-h-[34px] rounded-full bg-white border-2 border-[#E3ECE7] flex items-center justify-center text-[#4B6B68] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 5 Languages Grid */}
        <div className="grid grid-cols-2 gap-2">
          {INDIC_LANGUAGE_ORDER.map((id) => {
            const pack = INDIC_LANGUAGES[id];
            const active = indicLangId === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handlePickLang(id)}
                className={`p-2.5 rounded-2xl border-2 border-b-[3px] text-left flex items-center justify-between cursor-pointer active:border-b-2 active:translate-y-[1px] transition-all ${
                  active
                    ? "bg-[#DCFCE7] border-[#1CB063] text-[#14844A]"
                    : "bg-white border-[#E3ECE7] text-[#0F3D3A] hover:border-[#1CB063]/60"
                }`}
              >
                <div>
                  <div className="font-display text-xs font-bold">
                    {pack.name}
                  </div>
                  <div className="text-[11px] font-semibold text-[#4B6B68] indic-text">
                    {pack.nativeName}
                  </div>
                </div>
                {active && (
                  <span className="w-5 h-5 rounded-full bg-[#1CB063] text-white flex items-center justify-center">
                    <Check className="w-3 h-3" />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Direction Selector */}
        <div className="space-y-1.5 pt-1 border-t border-[#E3ECE7]">
          <div className="text-[10px] font-display font-bold uppercase tracking-wider text-[#4B6B68] flex items-center gap-1">
            <ArrowLeftRight className="w-3 h-3 text-[#FF8A1E]" />
            <span>Learning Direction</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handlePickDir("to-en")}
              className={`min-h-[46px] px-3 py-2 rounded-2xl border-2 border-b-[4px] font-display text-xs font-bold cursor-pointer active:border-b-2 active:translate-y-[2px] ${
                direction === "to-en"
                  ? "bg-[#1CB063] border-[#14844A] text-white"
                  : "bg-white border-[#E3ECE7] text-[#0F3D3A]"
              }`}
            >
              {currentLang.shortCode} → EN
              <span className="block text-[10px] font-semibold opacity-90">
                Learn English
              </span>
            </button>
            <button
              type="button"
              onClick={() => handlePickDir("from-en")}
              className={`min-h-[46px] px-3 py-2 rounded-2xl border-2 border-b-[4px] font-display text-xs font-bold cursor-pointer active:border-b-2 active:translate-y-[2px] ${
                direction === "from-en"
                  ? "bg-[#FF8A1E] border-[#D96B07] text-white"
                  : "bg-white border-[#E3ECE7] text-[#0F3D3A]"
              }`}
            >
              EN → {currentLang.shortCode}
              <span className="block text-[10px] font-semibold opacity-90">
                Learn {currentLang.name}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

