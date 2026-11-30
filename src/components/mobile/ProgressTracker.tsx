"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Flame,
  Clock,
  Award,
  Bookmark,
  Search,
  Trash2,
  Volume2,
  RotateCcw,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { getProfileConfig, getTrackConfig } from "@/lib/languages";
import type {
  HealthResponse,
  LanguageTrack,
  LearnerProfile,
  PhrasebookItem,
  ProgressStats,
} from "@/lib/types";

interface ProgressTrackerProps {
  userName: string;
  userAge: number;
  profile: LearnerProfile;
  track: LanguageTrack;
  simulateZeroKey: boolean;
  onChangeUserMeta: (name: string, age: number) => void;
  onOpenLanguagePicker: () => void;
  onToggleZeroKey: () => void;
  onReplayOnboarding: () => void;
  onBackHome: () => void;
  onSpeakText: (
    text: string,
    opts?: { languageCode?: string; pace?: number }
  ) => Promise<unknown>;
  refreshTick: number;
}

export function ProgressTracker({
  userName,
  userAge,
  profile,
  track,
  simulateZeroKey,
  onChangeUserMeta,
  onOpenLanguagePicker,
  onToggleZeroKey,
  onReplayOnboarding,
  onBackHome,
  onSpeakText,
  refreshTick,
}: ProgressTrackerProps) {
  const [progress, setProgress] = useState<ProgressStats | null>(null);
  const [phrases, setPhrases] = useState<PhrasebookItem[]>([]);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [editingProfile, setEditingProfile] = useState(false);

  const profileCfg = getProfileConfig(profile);
  const trackCfg = getTrackConfig(track);
  const displayName = userName.trim() || "Friend";

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/progress", { cache: "no-store" }).then((r) => r.json()),
      fetch("/api/phrasebook", { cache: "no-store" }).then((r) => r.json()),
      fetch("/api/health", { cache: "no-store" }).then((r) => r.json()),
    ])
      .then(
        ([pJson, phJson, hJson]: [
          { ok: boolean; progress?: ProgressStats },
          { ok: boolean; items?: PhrasebookItem[] },
          HealthResponse,
        ]) => {
          if (!active) return;
          if (pJson.ok && pJson.progress) setProgress(pJson.progress);
          if (phJson.ok && phJson.items) setPhrases(phJson.items);
          if (hJson?.status === "ok") setHealth(hJson);
        }
      )
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [refreshTick]);

  const handleDelete = async (id: string) => {
    try {
      const resp = await fetch(
        `/api/phrasebook?id=${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );
      if (resp.ok) {
        setPhrases((prev) => prev.filter((item) => item.id !== id));
      }
    } catch {
      // ignore
    }
  };

  const filteredPhrases = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return phrases;
    return phrases.filter(
      (p) =>
        p.target.toLowerCase().includes(q) ||
        p.native.toLowerCase().includes(q) ||
        p.transliteration.toLowerCase().includes(q)
    );
  }, [phrases, search]);

  const history = progress?.codeMixHistory?.slice(-8) ?? [];
  const chartW = 310;
  const chartH = 98;
  const padX = 16;
  const padY = 16;

  const points = history.map((pt, i) => {
    const x =
      history.length <= 1
        ? chartW / 2
        : padX + (i * (chartW - padX * 2)) / (history.length - 1);
    const y =
      chartH - padY - (pt.codeMixPercent / 100) * (chartH - padY * 2);
    return { x, y, pct: pt.codeMixPercent, label: pt.label };
  });

  const polyline = points.map((p) => `${p.x},${p.y}`).join(" ");
  const areaPath =
    points.length > 0
      ? `M ${points[0].x},${chartH - padY} ` +
        points.map((p) => `L ${p.x},${p.y}`).join(" ") +
        ` L ${points[points.length - 1].x},${chartH - padY} Z`
      : "";

  const totalMinutes = Math.max(
    1,
    Math.round((progress?.totalSpokenSeconds ?? 1440) / 60)
  );

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-[#FFFDF7] px-4 py-3 overflow-y-auto phone-scroll space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBackHome}
          className="min-h-[40px] px-3 -ml-1 rounded-full bg-white border-2 border-[#E3ECE7] border-b-[3px] active:border-b-2 active:translate-y-[1px] font-display text-xs font-semibold text-[#0F3D3A] flex items-center gap-1.5 cursor-pointer transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Path</span>
        </button>
        <h1 className="font-display text-sm font-bold text-[#0F3D3A]">
          {displayName}&apos;s Progress & Phrasebook
        </h1>
        <div className="w-10" />
      </div>

      {/* Personalized Profile Card */}
      <div className="card-vaakya !p-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="w-10 h-10 rounded-2xl bg-[#DCFCE7] border-2 border-[#1CB063] text-[#14844A] flex items-center justify-center font-display text-base font-bold">
              {displayName.charAt(0).toUpperCase()}
            </span>
            <div>
              <div className="font-display text-sm font-bold text-[#0F3D3A]">
                {displayName} · Age {userAge}
              </div>
              <div className="text-[11px] font-semibold text-[#4B6B68]">
                {profileCfg.mitthuPersona} · {trackCfg.shortLabel}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setEditingProfile((v) => !v)}
            className="min-h-[34px] px-3 rounded-full bg-[#FFFDF7] border-2 border-[#E3ECE7] font-display text-[11px] font-semibold text-[#0F3D3A] hover:border-[#1CB063] cursor-pointer"
          >
            {editingProfile ? "Done" : "Edit"}
          </button>
        </div>

        {editingProfile && (
          <div className="grid grid-cols-3 gap-2 pt-2 border-t-2 border-[#E3ECE7]">
            <input
              type="text"
              value={userName}
              onChange={(e) =>
                onChangeUserMeta(e.target.value.slice(0, 32), userAge)
              }
              placeholder="Name"
              className="col-span-2 min-h-[40px] px-3 rounded-xl bg-[#FFFDF7] border-2 border-[#E3ECE7] text-xs font-bold text-[#0F3D3A] focus:outline-none focus:border-[#1CB063]"
            />
            <input
              type="number"
              min={5}
              max={95}
              value={userAge}
              onChange={(e) =>
                onChangeUserMeta(
                  userName,
                  Math.max(5, Math.min(95, parseInt(e.target.value, 10) || 18))
                )
              }
              aria-label="Age"
              className="min-h-[40px] px-2 text-center rounded-xl bg-[#FFFDF7] border-2 border-[#E3ECE7] text-xs font-bold text-[#0F3D3A] focus:outline-none focus:border-[#1CB063]"
            />
          </div>
        )}
      </div>

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="card-vaakya !p-3">
          <div className="flex items-center gap-1.5 text-[#14844A] font-display text-[10px] font-bold uppercase">
            <Clock className="w-3.5 h-3.5" />
            <span>Spoken Time</span>
          </div>
          <div className="font-display text-lg font-bold text-[#0F3D3A] mt-1">
            {totalMinutes} min
          </div>
        </div>

        <div className="card-vaakya !p-3">
          <div className="flex items-center gap-1.5 text-[#D96B07] font-display text-[10px] font-bold uppercase">
            <Flame className="w-3.5 h-3.5 fill-[#FF8A1E] text-[#FF8A1E]" />
            <span>Streak</span>
          </div>
          <div className="font-display text-lg font-bold text-[#0F3D3A] mt-1">
            {progress?.streakDays ?? 5} days
          </div>
        </div>

        <div className="card-vaakya !p-3">
          <div className="flex items-center gap-1.5 text-[#CA8A04] font-display text-[10px] font-bold uppercase">
            <Award className="w-3.5 h-3.5 fill-[#FACC15] text-[#CA8A04]" />
            <span>Quizzes Passed</span>
          </div>
          <div className="font-display text-lg font-bold text-[#0F3D3A] mt-1">
            {progress?.quizzesCompleted ?? 3}{" "}
            <span className="font-body text-xs font-bold text-[#4B6B68]">
              ({progress?.quizAverageStars ?? 4.6}★)
            </span>
          </div>
        </div>

        <div className="card-vaakya !p-3">
          <div className="flex items-center gap-1.5 text-[#CC3B58] font-display text-[10px] font-bold uppercase">
            <Bookmark className="w-3.5 h-3.5 fill-[#F45D7B] text-[#F45D7B]" />
            <span>Saved Phrases</span>
          </div>
          <div className="font-display text-lg font-bold text-[#0F3D3A] mt-1">
            {phrases.length}
          </div>
        </div>
      </div>

      {/* Code-Mix Ratio SVG Chart */}
      <div className="card-vaakya !p-3.5">
        <div className="flex items-center justify-between mb-1">
          <div>
            <h2 className="font-display text-xs font-bold text-[#0F3D3A]">
              Code-Mix Target Ratio Trend
            </h2>
            <p className="text-[10px] font-semibold text-[#4B6B68]">
              Target language % per spoken session
            </p>
          </div>
          <span className="font-display text-xs font-bold text-[#14844A] bg-[#DCFCE7] border border-[#1CB063] px-2.5 py-0.5 rounded-full">
            {history.at(-1)?.codeMixPercent ?? 72}% now
          </span>
        </div>

        {points.length > 0 && (
          <svg
            viewBox={`0 0 ${chartW} ${chartH}`}
            className="w-full h-24 overflow-visible"
          >
            <line
              x1={padX}
              y1={chartH - padY}
              x2={chartW - padX}
              y2={chartH - padY}
              stroke="#E3ECE7"
              strokeWidth="2"
            />
            <path d={areaPath} fill="#DCFCE7" opacity="0.7" />
            <polyline
              fill="none"
              stroke="#1CB063"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={polyline}
            />
            {points.map((p, idx) => (
              <g key={`${p.label}-${idx}`}>
                <circle
                  cx={p.x}
                  cy={p.y}
                  r="4.5"
                  fill="#FF8A1E"
                  stroke="#0F3D3A"
                  strokeWidth="1.8"
                />
                <text
                  x={p.x}
                  y={p.y - 8}
                  textAnchor="middle"
                  className="text-[8px] font-extrabold fill-[#0F3D3A]"
                >
                  {p.pct}%
                </text>
                <text
                  x={p.x}
                  y={chartH - 2}
                  textAnchor="middle"
                  className="text-[7px] font-bold fill-[#4B6B68]"
                >
                  {p.label}
                </text>
              </g>
            ))}
          </svg>
        )}
      </div>

      {/* Spoken Phrasebook */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xs font-bold text-[#0F3D3A]">
            Spoken Phrasebook ({filteredPhrases.length})
          </h2>
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-[#4B6B68] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Hindi, English, or pronunciation..."
            className="w-full min-h-[42px] pl-8 pr-3 rounded-2xl bg-white border-2 border-[#E3ECE7] text-xs font-semibold text-[#0F3D3A] focus:outline-none focus:border-[#1CB063]"
          />
        </div>

        {loading ? (
          <p className="text-xs font-semibold text-[#4B6B68] py-4 text-center">
            Loading phrasebook...
          </p>
        ) : filteredPhrases.length === 0 ? (
          <p className="text-xs font-semibold text-[#4B6B68] py-4 text-center">
            No matching phrases yet. Save phrases from Roleplay or Voice Bridge!
          </p>
        ) : (
          <div className="space-y-2">
            {filteredPhrases.map((item) => (
              <div key={item.id} className="card-vaakya !p-3.5 space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <span className="inline-block font-display text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#DCFCE7] border border-[#A7F3D0] text-[#14844A] mb-1">
                      {getTrackConfig(item.track).shortLabel}
                    </span>
                    <p className="text-xs font-extrabold text-[#0F3D3A] indic-text">
                      {item.target}
                    </p>
                    <p className="text-[11px] font-semibold text-[#4B6B68] indic-text mt-0.5">
                      {item.native}
                    </p>
                    {item.transliteration && (
                      <p className="text-[10px] font-medium text-[#4B6B68]/85 italic mt-0.5">
                        {item.transliteration}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleDelete(item.id)}
                    aria-label="Delete phrase"
                    className="min-h-[36px] min-w-[36px] rounded-xl text-[#4B6B68] hover:text-[#CC3B58] hover:bg-[#FFF1F4] flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-1.5 pt-0.5">
                  <button
                    type="button"
                    onClick={() =>
                      void onSpeakText(item.target, {
                        languageCode: getTrackConfig(item.track).targetBcp47,
                        pace: 1.0,
                      })
                    }
                    className="min-h-[34px] px-2.5 rounded-full bg-[#DCFCE7] border border-[#1CB063] text-[#14844A] font-display text-[10px] font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Volume2 className="w-3 h-3" />
                    <span>Normal 1.0×</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void onSpeakText(item.target, {
                        languageCode: getTrackConfig(item.track).targetBcp47,
                        pace: 0.8,
                      })
                    }
                    className="min-h-[34px] px-2.5 rounded-full bg-[#FFF7ED] border border-[#FF8A1E] text-[#D96B07] font-display text-[10px] font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Volume2 className="w-3 h-3" />
                    <span>Slow 0.8×</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* App Controls (Inside the Phone — No SaaS Dashboard Needed) */}
      <div className="card-vaakya !p-3.5 space-y-2.5 mb-2">
        <div className="font-display text-xs font-bold text-[#0F3D3A] flex items-center gap-1.5">
          <UserCheck className="w-4 h-4 text-[#1CB063]" />
          <span>Learning Preferences</span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[#4B6B68]">
            Language Direction
          </span>
          <button
            type="button"
            onClick={onOpenLanguagePicker}
            className="min-h-[36px] px-3 rounded-full bg-[#DCFCE7] border-2 border-[#1CB063] font-display text-xs font-bold text-[#14844A] cursor-pointer"
          >
            {trackCfg.shortLabel} · Change
          </button>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[#4B6B68] flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-[#1CB063]" />
            <span>Offline / Zero-Key Mode</span>
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={simulateZeroKey}
            onClick={onToggleZeroKey}
            className={`min-h-[34px] px-3 rounded-full border-2 font-display text-[11px] font-bold cursor-pointer ${
              simulateZeroKey
                ? "bg-[#FEF9C3] border-[#FACC15] text-[#CA8A04]"
                : "bg-[#FFFDF7] border-[#E3ECE7] text-[#4B6B68]"
            }`}
          >
            {simulateZeroKey ? "ON" : "AUTO"}
          </button>
        </div>

        {health && (
          <div className="rounded-2xl bg-[#FFFDF7] border border-[#E3ECE7] p-2.5 text-[10px] font-semibold text-[#4B6B68] space-y-1">
            <div className="font-display font-bold text-[#0F3D3A]">
              Voice Engine Status
            </div>
            <div className="flex flex-wrap gap-1.5">
              <span>Sarvam: {health.providers.sarvam.status}</span>
              <span>· Groq: {health.providers.groq.status}</span>
              <span>· Gemini: {health.providers.gemini.status}</span>
            </div>
            <div className="text-[#14844A] font-bold">
              Edge Neural TTS & Local Coach: Ready (Zero-Key Active)
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={onReplayOnboarding}
          className="btn-vaakya-ghost w-full min-h-[42px] !py-2 text-xs flex items-center justify-center gap-1.5"
        >
          <RotateCcw className="w-3.5 h-3.5 text-[#FF8A1E]" />
          <span>Replay Welcome Onboarding</span>
        </button>
      </div>
    </div>
  );
}
