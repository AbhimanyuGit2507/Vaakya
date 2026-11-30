"use client";

import React from "react";
import {
  Flame,
  Volume2,
  VolumeX,
  Mic,
  BookOpen,
  Trophy,
  ArrowLeftRight,
  Bookmark,
  Star,
  User,
  ChevronDown,
} from "lucide-react";
import { MitthuMascot } from "@/components/MitthuMascot";
import { getTrackConfig, INDIC_LANGUAGES } from "@/lib/languages";
import { DEEP_SCENARIOS } from "@/lib/scenarios";
import type { LanguageTrack, LearnerProfile, ProgressStats } from "@/lib/types";

export type MobileScreen =
  | "onboarding"
  | "home"
  | "quick"
  | "deep"
  | "quiz"
  | "translate"
  | "progress";

interface HomeHubProps {
  track: LanguageTrack;
  profile: LearnerProfile;
  userName: string;
  progress: ProgressStats | null;
  muted: boolean;
  onToggleMute: () => void;
  onOpenLanguagePicker: () => void;
  onNavigate: (screen: MobileScreen) => void;
}

export function HomeHub({
  track,
  profile,
  userName,
  progress,
  muted,
  onToggleMute,
  onOpenLanguagePicker,
  onNavigate,
}: HomeHubProps) {
  const trackCfg = getTrackConfig(track);
  const langPack = INDIC_LANGUAGES[trackCfg.indicLangId];
  const displayName = userName.trim() || "Friend";

  const todayMinutes = Math.max(
    0,
    Math.round((progress?.todaySpokenSeconds ?? 240) / 60)
  );
  const goalMinutes = progress?.dailyGoalMinutes ?? 10;
  const pct = Math.min(100, Math.round((todayMinutes / goalMinutes) * 100));
  const streak = progress?.streakDays ?? 5;
  const xpPoints = (progress?.turnsCompleted ?? 28) * 15;

  const featuredScenario = DEEP_SCENARIOS.find((s) => s.profile === profile);

  const pathNodes = [
    {
      id: "quick" as const,
      title: "3-Min Commute Talk",
      subtitle: "Active Lesson",
      Icon: Mic,
      offsetClass: "translate-x-0",
      bg: "bg-[#FF8A1E] border-[#D96B07] text-white",
      isActive: true,
    },
    {
      id: "deep" as const,
      title: featuredScenario?.title ?? "Real-Life Roleplay",
      subtitle: "Story & Echo",
      Icon: BookOpen,
      offsetClass: "-translate-x-10",
      bg: "bg-[#1CB063] border-[#14844A] text-white",
      isActive: false,
    },
    {
      id: "quiz" as const,
      title: "Oral Challenge",
      subtitle: "3-Format Quiz",
      Icon: Trophy,
      offsetClass: "translate-x-10",
      bg: "bg-[#FACC15] border-[#CA8A04] text-[#0F3D3A]",
      isActive: false,
    },
    {
      id: "translate" as const,
      title: "Live Voice Bridge",
      subtitle: trackCfg.shortLabel,
      Icon: ArrowLeftRight,
      offsetClass: "-translate-x-8",
      bg: "bg-[#1CB063] border-[#14844A] text-white",
      isActive: false,
    },
    {
      id: "progress" as const,
      title: "Phrasebook & Stats",
      subtitle: "Code-Mix Trend",
      Icon: Bookmark,
      offsetClass: "translate-x-0",
      bg: "bg-[#FFF1F4] border-[#F45D7B] text-[#CC3B58]",
      isActive: false,
    },
  ];

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-[#FFFDF7]">
      {/* Sticky Duolingo-Style Top Stats Bar */}
      <header className="px-3.5 py-2 bg-white border-b-2 border-[#E3ECE7] flex items-center justify-between gap-1.5 shrink-0">
        <button
          type="button"
          onClick={onOpenLanguagePicker}
          title="Choose Language & Direction"
          className="min-h-[38px] px-2.5 rounded-xl bg-[#FFFDF7] border-2 border-[#E3ECE7] border-b-[3px] active:border-b-2 active:translate-y-[1px] font-display text-xs font-bold text-[#0F3D3A] flex items-center gap-1 cursor-pointer transition-all shrink-0"
        >
          <span aria-hidden="true">🇮🇳</span>
          <span>{trackCfg.shortLabel}</span>
          <ChevronDown className="w-3.5 h-3.5 text-[#4B6B68]" />
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate("progress")}
            aria-label="Daily Streak"
            className="min-h-[38px] px-2.5 rounded-xl bg-[#FFF7ED] border-2 border-[#FF8A1E]/40 font-display text-xs font-bold text-[#D96B07] flex items-center gap-1 cursor-pointer"
          >
            <Flame className="w-4 h-4 fill-[#FF8A1E] text-[#FF8A1E]" />
            <span>{streak}</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate("progress")}
            aria-label="Spoken XP"
            className="min-h-[38px] px-2.5 rounded-xl bg-[#FEF9C3] border-2 border-[#FACC15] font-display text-xs font-bold text-[#CA8A04] flex items-center gap-1 cursor-pointer"
          >
            <Star className="w-3.5 h-3.5 fill-[#FACC15] text-[#CA8A04]" />
            <span>{xpPoints}</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate("progress")}
            aria-label="Profile & Settings"
            className="min-h-[38px] px-2.5 rounded-xl bg-[#DCFCE7] border-2 border-[#A7F3D0] font-display text-xs font-bold text-[#14844A] flex items-center gap-1 cursor-pointer max-w-[92px]"
          >
            <User className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{displayName}</span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? "Unmute Audio" : "Mute Audio"}
            className={`min-h-[38px] min-w-[38px] rounded-xl border-2 flex items-center justify-center cursor-pointer ${
              muted
                ? "bg-[#FFF1F4] border-[#F45D7B] text-[#CC3B58]"
                : "bg-white border-[#E3ECE7] text-[#1CB063]"
            }`}
          >
            {muted ? (
              <VolumeX className="w-4 h-4" />
            ) : (
              <Volume2 className="w-4 h-4" />
            )}
          </button>
        </div>
      </header>

      {/* Scrollable Duolingo Path Area */}
      <div className="flex-1 min-h-0 overflow-y-auto phone-scroll px-4 py-3 space-y-4">
        {/* Unit 1 Green Header Banner */}
        <div className="rounded-2xl bg-[#1CB063] border-2 border-[#14844A] border-b-[5px] text-white px-4 py-3 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="font-display text-[10px] font-bold uppercase tracking-widest text-[#DCFCE7]">
              Unit 1 · {langPack.unit1Title} · {langPack.culturalCity}
            </span>
            <h1 className="font-display text-[15px] font-bold leading-snug">
              {langPack.helloRoman}, {displayName}! Speak With Zero Fear
            </h1>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("progress")}
            aria-label="Open Phrasebook"
            className="min-w-[42px] min-h-[42px] rounded-xl bg-[#14844A] border-2 border-[#0F3D3A]/20 flex items-center justify-center text-white hover:brightness-110 cursor-pointer shrink-0"
          >
            <BookOpen className="w-5 h-5" />
          </button>
        </div>

        {/* Daily Quest Bar */}
        <button
          type="button"
          onClick={() => onNavigate("progress")}
          className="w-full text-left rounded-2xl bg-white border-2 border-[#E3ECE7] border-b-[4px] px-3.5 py-2.5 space-y-1.5 cursor-pointer hover:border-[#1CB063] transition-colors"
        >
          <div className="flex items-center justify-between text-xs">
            <span className="font-display font-bold text-[#0F3D3A]">
              Daily Spoken Goal
            </span>
            <span className="font-display font-bold text-[#14844A]">
              {todayMinutes} / {goalMinutes} min
            </span>
          </div>
          <div className="h-3 w-full rounded-full bg-[#E3ECE7] overflow-hidden p-0.5">
            <div
              style={{ width: `${Math.max(10, pct)}%` }}
              className="h-full rounded-full bg-[#1CB063] transition-all duration-500"
            />
          </div>
        </button>

        {/* Winding Duolingo Stepping-Stone Path with SOLE Mitthu Cheering */}
        <div className="relative py-3 flex flex-col items-center gap-6">
          {/* Subtle vertical spine behind nodes */}
          <div
            aria-hidden="true"
            className="absolute top-12 bottom-12 w-1.5 rounded-full bg-[#E3ECE7]"
          />

          {pathNodes.map((node, index) => {
            const Icon = node.Icon;
            return (
              <div
                key={node.id}
                className={`relative z-10 flex flex-col items-center ${node.offsetClass}`}
              >
                {/* Floating START tooltip above active node */}
                {node.isActive && (
                  <div className="mb-1.5 px-3 py-1 rounded-xl bg-white border-2 border-[#E3ECE7] border-b-[3px] font-display text-[11px] font-bold text-[#D96B07] animate-bounce">
                    START!
                  </div>
                )}

                <div className="relative flex items-center justify-center">
                  {/* Single Mitthu mascot standing beside Node 2 along the curve */}
                  {index === 1 && (
                    <div className="absolute left-[88px] -top-2 pointer-events-none">
                      <MitthuMascot state="idle" size="md" />
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => onNavigate(node.id)}
                    className={`w-[74px] h-[74px] rounded-full border-2 border-b-[7px] ${node.bg} flex items-center justify-center transition-all duration-100 hover:brightness-105 active:border-b-2 active:translate-y-[5px] cursor-pointer ${
                      node.isActive
                        ? "ring-4 ring-[#FF8A1E]/25"
                        : ""
                    }`}
                    aria-label={node.title}
                  >
                    <Icon className="w-8 h-8" />
                  </button>
                </div>

                <div className="mt-1.5 text-center">
                  <div className="font-display text-xs font-bold text-[#0F3D3A]">
                    {node.title}
                  </div>
                  <div className="text-[10px] font-bold text-[#4B6B68]">
                    {node.subtitle}
                  </div>
                </div>

                {index === 1 && (
                  <div className="mt-5 w-full max-w-[300px] rounded-2xl bg-[#FFF7ED] border-2 border-[#FF8A1E] border-b-[4px] px-3.5 py-2 text-center">
                    <div className="font-display text-[10px] font-bold uppercase tracking-widest text-[#D96B07]">
                      Unit 2 · {trackCfg.label}
                    </div>
                    <div className="font-display text-xs font-bold text-[#0F3D3A]">
                      {langPack.unit2Title}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
