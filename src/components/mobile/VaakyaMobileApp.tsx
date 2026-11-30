"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import {
  Map,
  Mic,
  BookOpen,
  Trophy,
  ArrowLeftRight,
} from "lucide-react";
import { useVoiceEngine } from "@/hooks/useVoiceEngine";
import { isValidTrack, swapTrackDirection } from "@/lib/languages";
import { DEEP_SCENARIOS } from "@/lib/scenarios";
import type {
  HealthResponse,
  LanguageTrack,
  ProgressStats,
} from "@/lib/types";
import { OnboardingFlow, deriveProfileFromAge } from "./OnboardingFlow";
import { HomeHub, type MobileScreen } from "./HomeHub";
import { QuickMode } from "./QuickMode";
import { DeepPractice } from "./DeepPractice";
import { SpokenQuiz } from "./SpokenQuiz";
import { LiveTranslate } from "./LiveTranslate";
import { ProgressTracker } from "./ProgressTracker";
import { LanguagePickerModal } from "./LanguagePickerModal";

const ONBOARDING_STORAGE_KEY = "vaakya_onboarded_v1";
const USER_META_STORAGE_KEY = "vaakya_user_v1";
const TRACK_STORAGE_KEY = "vaakya_track_v1";

const subscribeNoop = () => () => {};

function getClientOnboardedSnapshot(): boolean {
  try {
    return window.localStorage.getItem(ONBOARDING_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

function getClientUserMetaSnapshot(): string {
  try {
    return window.localStorage.getItem(USER_META_STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
}

function getClientTrackSnapshot(): LanguageTrack {
  try {
    const raw = window.localStorage.getItem(TRACK_STORAGE_KEY);
    return isValidTrack(raw) ? raw : "hi-to-en";
  } catch {
    return "hi-to-en";
  }
}

export function VaakyaMobileApp() {
  const isHydrated = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );
  const storedOnboarded = useSyncExternalStore(
    subscribeNoop,
    getClientOnboardedSnapshot,
    () => false
  );
  const storedUserRaw = useSyncExternalStore(
    subscribeNoop,
    getClientUserMetaSnapshot,
    () => ""
  );
  const storedTrack = useSyncExternalStore(
    subscribeNoop,
    getClientTrackSnapshot,
    () => "hi-to-en" as LanguageTrack
  );

  const initialUser = useMemo(() => {
    try {
      if (storedUserRaw) {
        const parsed = JSON.parse(storedUserRaw) as {
          name?: string;
          age?: number;
        };
        return {
          name: typeof parsed.name === "string" ? parsed.name : "",
          age:
            typeof parsed.age === "number" && parsed.age >= 5
              ? parsed.age
              : 22,
        };
      }
    } catch {
      // ignore
    }
    return { name: "", age: 22 };
  }, [storedUserRaw]);

  const [trackOverride, setTrackOverride] = useState<LanguageTrack | null>(
    null
  );
  const [userMetaOverride, setUserMetaOverride] = useState<{
    name: string;
    age: number;
  } | null>(null);
  const [simulateZeroKey, setSimulateZeroKey] = useState(false);
  const [screenOverride, setScreenOverride] = useState<MobileScreen | null>(
    null
  );
  const [languagePickerOpen, setLanguagePickerOpen] = useState(false);
  const [autoLoop, setAutoLoop] = useState(false);
  const [muted, setMuted] = useState(false);
  const [cloudSttAvailable, setCloudSttAvailable] = useState(false);
  const [progress, setProgress] = useState<ProgressStats | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>("");

  const track = trackOverride ?? storedTrack;
  const activeUser = userMetaOverride ?? initialUser;
  const userName = activeUser.name;
  const userAge = activeUser.age;
  const profile = deriveProfileFromAge(userAge);

  const screen: MobileScreen =
    screenOverride ?? (storedOnboarded ? "home" : "onboarding");

  const effectiveScenarioId = useMemo(() => {
    const match = DEEP_SCENARIOS.find(
      (s) => s.id === selectedScenarioId && s.profile === profile
    );
    if (match) return match.id;
    return (
      DEEP_SCENARIOS.find((s) => s.profile === profile)?.id ??
      "adult-leave-request"
    );
  }, [profile, selectedScenarioId]);

  useEffect(() => {
    let active = true;
    fetch("/api/progress", { cache: "no-store" })
      .then((r) => r.json())
      .then((data: { ok: boolean; progress?: ProgressStats }) => {
        if (active && data.ok && data.progress) {
          setProgress(data.progress);
        }
      })
      .catch(() => {});

    fetch("/api/health", { cache: "no-store" })
      .then((r) => r.json())
      .then((h: HealthResponse) => {
        if (active) {
          setCloudSttAvailable(
            Boolean(
              h.providers?.sarvam?.configured || h.providers?.groq?.configured
            )
          );
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [refreshTick]);

  const voice = useVoiceEngine({
    track,
    profile,
    userName,
    userAge,
    simulateZeroKey,
    cloudSttAvailable,
    autoLoop: screen === "quick" ? autoLoop : false,
    muted,
    onProgressUpdated: () => {
      setRefreshTick((t) => t + 1);
    },
  });

  const navigateTo = useCallback(
    (next: MobileScreen) => {
      voice.stopAll();
      setScreenOverride(next);
    },
    [voice]
  );

  const handleSelectTrack = useCallback((next: LanguageTrack) => {
    setTrackOverride(next);
    try {
      window.localStorage.setItem(TRACK_STORAGE_KEY, next);
    } catch {
      // ignore
    }
  }, []);

  const handleSwapDirection = useCallback(() => {
    handleSelectTrack(swapTrackDirection(track));
  }, [handleSelectTrack, track]);

  const handleChangeUserMeta = (name: string, age: number) => {
    const next = { name, age };
    setUserMetaOverride(next);
    try {
      window.localStorage.setItem(USER_META_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const completeOnboarding = () => {
    try {
      window.localStorage.setItem(ONBOARDING_STORAGE_KEY, "true");
      window.localStorage.setItem(
        USER_META_STORAGE_KEY,
        JSON.stringify(activeUser)
      );
      window.localStorage.setItem(TRACK_STORAGE_KEY, track);
    } catch {
      // ignore
    }
    navigateTo("home");
  };

  if (!isHydrated) {
    return (
      <div className="flex-1 flex items-center justify-center bg-[#FFFDF7] font-display text-xs font-semibold text-[#4B6B68]">
        Waking up Mitthu...
      </div>
    );
  }

  return (
    <div className="relative flex-1 min-h-0 flex flex-col bg-[#FFFDF7]">
      {screen === "onboarding" && (
        <OnboardingFlow
          track={track}
          userName={userName}
          userAge={userAge}
          profile={profile}
          onChangeTrack={handleSelectTrack}
          onChangeUserMeta={handleChangeUserMeta}
          voiceState={voice.state}
          audioUnlocked={voice.audioUnlocked}
          micLangMode={voice.micLangMode}
          onToggleMicLangMode={voice.toggleMicLangMode}
          onUnlockAudio={voice.unlockAudio}
          onSpeakText={voice.speakText}
          onToggleListening={voice.toggleListening}
          onSendTextTurn={voice.sendTextTurn}
          onComplete={completeOnboarding}
        />
      )}

      {screen === "home" && (
        <HomeHub
          track={track}
          profile={profile}
          userName={userName}
          progress={progress}
          muted={muted}
          onToggleMute={() => setMuted((m) => !m)}
          onOpenLanguagePicker={() => setLanguagePickerOpen(true)}
          onNavigate={navigateTo}
        />
      )}

      {screen === "quick" && (
        <QuickMode
          track={track}
          profile={profile}
          autoLoop={autoLoop}
          onToggleAutoLoop={() => setAutoLoop((v) => !v)}
          voiceState={voice.state}
          audioUnlocked={voice.audioUnlocked}
          micLangMode={voice.micLangMode}
          onToggleMicLangMode={voice.toggleMicLangMode}
          interimTranscript={voice.interimTranscript}
          errorMessage={voice.errorMessage}
          onUnlockAudio={voice.unlockAudio}
          onToggleListening={voice.toggleListening}
          onSendTextTurn={voice.sendTextTurn}
          onSpeakText={voice.speakText}
        />
      )}

      {screen === "deep" && (
        <DeepPractice
          track={track}
          profile={profile}
          selectedScenarioId={effectiveScenarioId}
          onSelectScenarioId={setSelectedScenarioId}
          voiceState={voice.state}
          onToggleListening={voice.toggleListening}
          onSendTextTurn={voice.sendTextTurn}
          onSpeakText={voice.speakText}
          onPhraseSaved={() => setRefreshTick((t) => t + 1)}
        />
      )}

      {screen === "quiz" && (
        <SpokenQuiz
          track={track}
          profile={profile}
          voiceState={voice.state}
          onToggleListening={voice.toggleListening}
          onSendTextTurn={voice.sendTextTurn}
          onSpeakText={voice.speakText}
          onPhraseSaved={() => setRefreshTick((t) => t + 1)}
        />
      )}

      {screen === "translate" && (
        <LiveTranslate
          track={track}
          profile={profile}
          onSwapTrack={handleSwapDirection}
          onOpenLanguagePicker={() => setLanguagePickerOpen(true)}
          voiceState={voice.state}
          onToggleListening={voice.toggleListening}
          onSendTextTurn={voice.sendTextTurn}
          onSpeakText={voice.speakText}
          onPhraseSaved={() => setRefreshTick((t) => t + 1)}
        />
      )}

      {screen === "progress" && (
        <ProgressTracker
          userName={userName}
          userAge={userAge}
          profile={profile}
          track={track}
          simulateZeroKey={simulateZeroKey}
          onChangeUserMeta={handleChangeUserMeta}
          onOpenLanguagePicker={() => setLanguagePickerOpen(true)}
          onToggleZeroKey={() => setSimulateZeroKey((v) => !v)}
          onReplayOnboarding={() => navigateTo("onboarding")}
          onBackHome={() => navigateTo("home")}
          onSpeakText={voice.speakText}
          refreshTick={refreshTick}
        />
      )}

      {/* Duolingo-Style 5-Tab Bottom Navigation Bar */}
      {screen !== "onboarding" && (
        <nav
          aria-label="Mobile Navigation"
          className="bg-white border-t-2 border-[#E3ECE7] px-1.5 py-1 grid grid-cols-5 gap-1 shrink-0"
        >
          {(
            [
              { id: "home", label: "Learn", Icon: Map },
              { id: "quick", label: "Speak", Icon: Mic },
              { id: "deep", label: "Roleplay", Icon: BookOpen },
              { id: "quiz", label: "Quiz", Icon: Trophy },
              { id: "translate", label: "Bridge", Icon: ArrowLeftRight },
            ] as const
          ).map(({ id, label, Icon }) => {
            const active =
              screen === id || (id === "home" && screen === "progress");
            return (
              <button
                key={id}
                type="button"
                onClick={() => navigateTo(id)}
                className={`min-h-[48px] rounded-2xl border-2 flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer ${
                  active
                    ? "text-[#14844A] bg-[#DCFCE7] border-[#1CB063]"
                    : "text-[#4B6B68] border-transparent hover:text-[#0F3D3A] hover:bg-[#FFFDF7]"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="font-display text-[10px] font-semibold">
                  {label}
                </span>
              </button>
            );
          })}
        </nav>
      )}

      <LanguagePickerModal
        open={languagePickerOpen}
        track={track}
        onSelectTrack={handleSelectTrack}
        onClose={() => setLanguagePickerOpen(false)}
      />
    </div>
  );
}
