"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AcousticRecorderSession,
  analyzeSpeechDelivery,
  type AcousticFrame,
} from "@/lib/audio-analysis";
import {
  INDIC_LANGUAGES,
  detectBcp47FromText,
  getTrackConfig,
  getTrackParts,
} from "@/lib/languages";
import type {
  LanguageTrack,
  LearnerProfile,
  MitthuMode,
  MitthuResponse,
  QuickSubMode,
  QuizFormat,
  STTResponse,
  SpeechAnalysis,
  TTSResponse,
  TurnTelemetry,
  VoiceEngineState,
} from "@/lib/types";

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence?: number;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  0: SpeechRecognitionAlternativeLike;
  [idx: number]: SpeechRecognitionAlternativeLike | undefined;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: ((ev: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstance;

interface WindowWithSpeech extends Window {
  SpeechRecognition?: SpeechRecognitionCtor;
  webkitSpeechRecognition?: SpeechRecognitionCtor;
  webkitAudioContext?: typeof AudioContext;
}

export interface VoiceTurnOptions {
  mode: MitthuMode;
  track: LanguageTrack;
  profile: LearnerProfile;
  scenarioId?: string;
  subMode?: QuickSubMode;
  expectedText?: string;
  history?: Array<{ role: "user" | "assistant"; content: string }>;
  quizPrompt?: string;
  quizFormat?: QuizFormat;
  autoDetectHinglish?: boolean;
  pace?: number;
  onMitthuResponse?: (
    res: MitthuResponse,
    userText: string,
    speechAnalysis?: SpeechAnalysis
  ) => void;
  onTranscript?: (transcript: string, speechAnalysis?: SpeechAnalysis) => void;
}

export interface UseVoiceEngineParams {
  track: LanguageTrack;
  profile: LearnerProfile;
  userName?: string;
  userAge?: number;
  simulateZeroKey: boolean;
  cloudSttAvailable: boolean;
  autoLoop?: boolean;
  muted?: boolean;
  onTelemetry?: (telemetry: TurnTelemetry) => void;
  onProgressUpdated?: () => void;
}

function computeAltAgreement(first: string, second?: string): number | null {
  if (!second || !second.trim()) return null;
  const a = new Set(first.toLowerCase().split(/\s+/).filter(Boolean));
  const b = new Set(second.toLowerCase().split(/\s+/).filter(Boolean));
  if (a.size === 0 || b.size === 0) return null;
  let shared = 0;
  for (const w of a) if (b.has(w)) shared += 1;
  return Number((shared / Math.max(a.size, b.size)).toFixed(2));
}

export function useVoiceEngine({
  track,
  profile,
  userName,
  userAge,
  simulateZeroKey,
  cloudSttAvailable,
  autoLoop = false,
  muted = false,
  onTelemetry,
  onProgressUpdated,
}: UseVoiceEngineParams) {
  const [state, setState] = useState<VoiceEngineState>("idle");
  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastSpeechAnalysis, setLastSpeechAnalysis] =
    useState<SpeechAnalysis | null>(null);
  const [micLangOverride, setMicLangOverride] = useState<
    "en" | "native" | null
  >(null);
  const forceBrowserSttRef = useRef(false);

  const { indicLangId, isToEnglish } = getTrackParts(track);
  const micLangMode: "en" | "native" =
    micLangOverride ?? (isToEnglish ? "en" : "native");
  const resolvedSttBcp47 =
    micLangMode === "en" ? "en-IN" : INDIC_LANGUAGES[indicLangId].bcp47;
  const toggleMicLangMode = useCallback(() => {
    setMicLangOverride((prev) => {
      const cur = prev ?? (getTrackParts(track).isToEnglish ? "en" : "native");
      return cur === "en" ? "native" : "en";
    });
  }, [track]);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const dspSessionRef = useRef<AcousticRecorderSession | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const autoLoopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mountedRef = useRef(true);
  const activeTurnOptsRef = useRef<VoiceTurnOptions | null>(null);
  const autoLoopRef = useRef(autoLoop);
  const mutedRef = useRef(muted);
  const simulateZeroKeyRef = useRef(simulateZeroKey);
  const cloudSttRef = useRef(cloudSttAvailable);

  useEffect(() => {
    autoLoopRef.current = autoLoop;
  }, [autoLoop]);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  useEffect(() => {
    simulateZeroKeyRef.current = simulateZeroKey;
    if (!simulateZeroKey) {
      forceBrowserSttRef.current = false;
    }
  }, [simulateZeroKey]);

  useEffect(() => {
    cloudSttRef.current = cloudSttAvailable;
  }, [cloudSttAvailable]);

  const clearAutoLoopTimer = useCallback(() => {
    if (autoLoopTimerRef.current) {
      clearTimeout(autoLoopTimerRef.current);
      autoLoopTimerRef.current = null;
    }
  }, []);

  const stopPlayback = useCallback(() => {
    if (audioElRef.current) {
      audioElRef.current.onended = null;
      audioElRef.current.onerror = null;
      audioElRef.current.pause();
      audioElRef.current.src = "";
      audioElRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  const stopDspAndStream = useCallback((): {
    frames: AcousticFrame[];
    durationMs: number;
  } => {
    let result: { frames: AcousticFrame[]; durationMs: number } = {
      frames: [],
      durationMs: 0,
    };
    if (dspSessionRef.current) {
      result = dspSessionRef.current.stop();
      dspSessionRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    return result;
  }, []);

  const stopRecordingHardware = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onresult = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.abort();
      } catch {
        // ignore abort errors
      }
      recognitionRef.current = null;
    }
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // ignore stop errors
      }
    }
    stopDspAndStream();
  }, [stopDspAndStream]);

  const stopAll = useCallback(() => {
    clearAutoLoopTimer();
    stopRecordingHardware();
    stopPlayback();
    if (mountedRef.current) {
      setState("idle");
      setInterimTranscript("");
    }
  }, [clearAutoLoopTimer, stopPlayback, stopRecordingHardware]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      clearAutoLoopTimer();
      stopRecordingHardware();
      stopPlayback();
    };
  }, [clearAutoLoopTimer, stopPlayback, stopRecordingHardware]);

  const unlockAudio = useCallback(async () => {
    if (typeof window === "undefined") return;
    try {
      const Win = window as WindowWithSpeech;
      const Ctx = window.AudioContext || Win.webkitAudioContext;
      if (Ctx) {
        if (!audioCtxRef.current || audioCtxRef.current.state === "closed") {
          audioCtxRef.current = new Ctx();
        }
        if (audioCtxRef.current.state === "suspended") {
          await audioCtxRef.current.resume();
        }
        const buffer = audioCtxRef.current.createBuffer(1, 1, 22050);
        const source = audioCtxRef.current.createBufferSource();
        source.buffer = buffer;
        source.connect(audioCtxRef.current.destination);
        source.start(0);
      }
      setAudioUnlocked(true);
    } catch {
      setAudioUnlocked(true);
    }
  }, []);

  const playChime = useCallback(() => {
    try {
      const ctx = audioCtxRef.current;
      if (!ctx || mutedRef.current || ctx.state === "closed") return;
      if (ctx.state === "suspended") {
        void ctx.resume();
      }
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.exponentialRampToValueAtTime(659.25, now + 0.11);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.08, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.24);
    } catch {
      // ignore chime failure
    }
  }, []);

  const speakWithBrowserSynthesis = useCallback(
    (text: string, fallbackLang: string, pace: number): Promise<void> => {
      return new Promise((resolve) => {
        if (
          typeof window === "undefined" ||
          !("speechSynthesis" in window) ||
          mutedRef.current
        ) {
          resolve();
          return;
        }
        const { indicLangId } = getTrackParts(track);
        const targetLang = detectBcp47FromText(text, fallbackLang, indicLangId);

        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = targetLang;
        utter.rate = Math.max(0.6, Math.min(1.5, pace));

        const voices = window.speechSynthesis.getVoices();
        const exact = voices.find((v) =>
          v.lang.toLowerCase().startsWith(targetLang.toLowerCase())
        );
        const langPrefix = voices.find((v) =>
          v.lang.toLowerCase().startsWith(targetLang.slice(0, 2).toLowerCase())
        );
        const india = voices.find((v) => v.lang.toLowerCase().includes("-in"));
        if (exact) utter.voice = exact;
        else if (langPrefix) utter.voice = langPrefix;
        else if (india) utter.voice = india;

        utter.onend = () => resolve();
        utter.onerror = () => resolve();
        window.speechSynthesis.speak(utter);
      });
    },
    [track]
  );

  const speakText = useCallback(
    async (
      text: string,
      opts?: { languageCode?: string; pace?: number }
    ): Promise<{ provider: string; model?: string; latencyMs: number }> => {
      const started = Date.now();
      if (!text.trim() || mutedRef.current) {
        return { provider: mutedRef.current ? "muted" : "none", latencyMs: 0 };
      }

      const trackCfg = getTrackConfig(track);
      const { indicLangId } = getTrackParts(track);
      const languageCode = detectBcp47FromText(
        text,
        opts?.languageCode ?? trackCfg.targetBcp47,
        indicLangId
      );
      const pace = opts?.pace ?? 1.0;

      if (mountedRef.current) {
        setState("speaking");
      }

      try {
        const resp = await fetch("/api/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text,
            languageCode,
            preferredIndicLang: indicLangId,
            pace,
            profile,
            simulateZeroKey: simulateZeroKeyRef.current,
          }),
        });

        const data = (await resp.json()) as TTSResponse;

        if (data.ok && data.audioBase64) {
          await new Promise<void>((resolve) => {
            stopPlayback();
            const mime = data.mimeType || "audio/mpeg";
            const audio = new Audio(`data:${mime};base64,${data.audioBase64}`);
            audioElRef.current = audio;
            audio.onended = () => resolve();
            audio.onerror = async () => {
              await speakWithBrowserSynthesis(text, languageCode, pace);
              resolve();
            };
            audio.play().catch(async () => {
              await speakWithBrowserSynthesis(text, languageCode, pace);
              resolve();
            });
          });

          if (mountedRef.current) setState("idle");
          return {
            provider: data.provider,
            model: data.model,
            latencyMs: data.latencyMs ?? Date.now() - started,
          };
        }

        await speakWithBrowserSynthesis(text, languageCode, pace);
        if (mountedRef.current) setState("idle");
        return {
          provider: "browser",
          model: "window.speechSynthesis",
          latencyMs: Date.now() - started,
        };
      } catch {
        await speakWithBrowserSynthesis(text, languageCode, pace);
        if (mountedRef.current) setState("idle");
        return {
          provider: "browser",
          model: "window.speechSynthesis",
          latencyMs: Date.now() - started,
        };
      }
    },
    [profile, speakWithBrowserSynthesis, stopPlayback, track]
  );

  const startListeningRef = useRef<(opts: VoiceTurnOptions) => Promise<void>>(
    async () => {}
  );

  const runTurnWithText = useCallback(
    async (
      userText: string,
      opts: VoiceTurnOptions,
      sttMeta?: {
        provider: string;
        model?: string;
        latencyMs: number;
        speechAnalysis?: SpeechAnalysis;
      }
    ): Promise<MitthuResponse | null> => {
      const turnStarted = Date.now();
      const cleaned = userText.trim();
      if (!cleaned) {
        if (mountedRef.current) setState("idle");
        return null;
      }

      const speechAnalysis =
        sttMeta?.speechAnalysis ??
        analyzeSpeechDelivery({
          transcript: cleaned,
          sttProvider: "sample-chip",
          durationMs: 0,
          expectedText: opts.expectedText,
        });

      clearAutoLoopTimer();
      opts.onTranscript?.(cleaned, speechAnalysis);
      if (mountedRef.current) {
        setLastSpeechAnalysis(speechAnalysis);
        setState("processing");
        setErrorMessage(null);
      }

      try {
        const llmResp = await fetch("/api/mitthu", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode: opts.mode,
            track: opts.track,
            profile: opts.profile,
            userName,
            userAge,
            scenarioId: opts.scenarioId,
            subMode: opts.subMode,
            userText: cleaned,
            expectedText: opts.expectedText,
            history: opts.history ?? [],
            quizPrompt: opts.quizPrompt,
            quizFormat: opts.quizFormat,
            simulateZeroKey: simulateZeroKeyRef.current,
            autoDetectHinglish: opts.autoDetectHinglish,
            speechAnalysis,
          }),
        });

        const mitthu = (await llmResp.json()) as MitthuResponse;
        opts.onMitthuResponse?.(mitthu, cleaned, speechAnalysis);

        const spoken = mitthu.spokenText || mitthu.replyText;
        const { targetBcp47, indicLangId } = {
          ...getTrackConfig(opts.track),
          ...getTrackParts(opts.track),
        };
        const ttsMeta = await speakText(spoken, {
          languageCode: detectBcp47FromText(spoken, targetBcp47, indicLangId),
          pace: opts.pace ?? 1.0,
        });

        const sttMs = sttMeta?.latencyMs ?? 0;
        const llmMs = mitthu.latencyMs ?? 0;
        const ttsMs = ttsMeta.latencyMs ?? 0;

        onTelemetry?.({
          sttProvider: sttMeta?.provider ?? "sample-chip",
          sttModel: sttMeta?.model,
          sttMs,
          llmProvider: mitthu.provider,
          llmModel: mitthu.model,
          llmMs,
          ttsProvider: ttsMeta.provider,
          ttsModel: ttsMeta.model,
          ttsMs,
          totalMs: Date.now() - turnStarted + sttMs,
          codeMixPercent: mitthu.codeMixPercent,
          speechAnalysis,
          fallbackReason: mitthu.fallbackReason,
          timestamp: Date.now(),
        });

        const estimatedSeconds = Math.max(
          8,
          Math.min(
            60,
            speechAnalysis.activeSpeechMs > 0
              ? Math.round(speechAnalysis.activeSpeechMs / 1000) + 6
              : Math.round(cleaned.split(/\s+/).length * 2.2) + 8
          )
        );
        fetch("/api/progress", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            spokenSeconds: estimatedSeconds,
            codeMixPercent: mitthu.codeMixPercent,
            track: opts.track,
            mode: opts.mode,
            quizStars: mitthu.quizScore,
          }),
        })
          .then(() => {
            onProgressUpdated?.();
          })
          .catch(() => {});

        if (mountedRef.current) {
          setState("idle");
        }

        if (autoLoopRef.current && mountedRef.current && opts.mode === "quick") {
          clearAutoLoopTimer();
          autoLoopTimerRef.current = setTimeout(() => {
            if (mountedRef.current && autoLoopRef.current) {
              playChime();
              void startListeningRef.current(activeTurnOptsRef.current ?? opts);
            }
          }, 700);
        }

        return mitthu;
      } catch (err) {
        if (mountedRef.current) {
          setState("error");
          setErrorMessage(
            err instanceof Error ? err.message : "Voice turn failed"
          );
        }
        return null;
      }
    },
    [
      clearAutoLoopTimer,
      onProgressUpdated,
      onTelemetry,
      playChime,
      speakText,
      userAge,
      userName,
    ]
  );

  const startBrowserSpeechRecognition = useCallback(
    async (opts: VoiceTurnOptions) => {
      const Win = window as WindowWithSpeech;
      const SpeechRec = Win.SpeechRecognition || Win.webkitSpeechRecognition;

      if (!SpeechRec) {
        setState("error");
        setErrorMessage(
          "Mic speech recognition unavailable in this browser. Tap a sample chip or type below!"
        );
        return;
      }

      stopRecordingHardware();

      // Open a passive Web Audio DSP stream alongside Web SpeechRecognition so
      // FREE zero-key users also get real Tone, Speed, Rhythm, and Clarity feedback!
      if (
        typeof navigator !== "undefined" &&
        navigator.mediaDevices?.getUserMedia
      ) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({
            audio: {
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true,
            },
          });
          mediaStreamRef.current = stream;
          const dsp = new AcousticRecorderSession();
          if (dsp.start(stream, audioCtxRef.current)) {
            dspSessionRef.current = dsp;
          }
        } catch {
          // Restricted environments may deny concurrent mic stream; SpeechRecognition still works!
        }
      }

      const rec = new SpeechRec();
      recognitionRef.current = rec;
      rec.lang =
        opts.mode === "translate"
          ? getTrackConfig(opts.track).nativeBcp47
          : resolvedSttBcp47;
      rec.interimResults = true;
      rec.continuous = false;
      rec.maxAlternatives = 3;

      const recStarted = Date.now();
      let latestTranscript = "";
      let bestConfidence: number | null = null;
      let altAgreement: number | null = null;
      let handled = false;

      const finalizeTurn = (finalText: string) => {
        const dspOut = stopDspAndStream();
        const wallDuration = Math.max(
          dspOut.durationMs,
          Date.now() - recStarted
        );
        const speechAnalysis = analyzeSpeechDelivery({
          transcript: finalText,
          sttProvider: "browser",
          durationMs: wallDuration,
          frames: dspOut.frames,
          asrConfidence: bestConfidence,
          alternativeAgreement: altAgreement,
          expectedText: opts.expectedText,
        });

        void runTurnWithText(finalText, opts, {
          provider: "browser",
          model:
            dspOut.frames.length >= 4
              ? "Web Speech + WebAudio DSP"
              : "Web SpeechRecognition",
          latencyMs: Date.now() - recStarted,
          speechAnalysis,
        });
      };

      rec.onresult = (event: SpeechRecognitionEventLike) => {
        let full = "";
        let hasFinal = false;
        let confSum = 0;
        let confCount = 0;
        let alt0 = "";
        let alt1 = "";

        for (let i = 0; i < event.results.length; i += 1) {
          const r = event.results[i];
          const top = r[0]?.transcript ?? "";
          full += top;
          if (typeof r[0]?.confidence === "number" && r[0].confidence > 0) {
            confSum += r[0].confidence;
            confCount += 1;
          }
          if (r[1]?.transcript) {
            alt0 += top + " ";
            alt1 += r[1].transcript + " ";
          }
          if (r.isFinal) hasFinal = true;
        }

        if (confCount > 0) {
          bestConfidence = Number((confSum / confCount).toFixed(2));
        }
        if (alt1.trim()) {
          altAgreement = computeAltAgreement(alt0, alt1);
        }

        latestTranscript = full.trim();
        if (mountedRef.current) {
          setInterimTranscript(latestTranscript);
        }
        if (hasFinal && latestTranscript && !handled) {
          handled = true;
          try {
            rec.stop();
          } catch {
            // ignore
          }
          setInterimTranscript("");
          finalizeTurn(latestTranscript);
        }
      };

      rec.onerror = (ev: SpeechRecognitionErrorEventLike) => {
        if (handled) return;
        handled = true;
        stopDspAndStream();
        if (mountedRef.current) {
          setInterimTranscript("");
          if (ev.error === "no-speech" || ev.error === "aborted") {
            setState("idle");
          } else {
            setState("error");
            setErrorMessage(
              `Microphone error (${ev.error}). You can tap any sample chip below!`
            );
          }
        }
      };

      rec.onend = () => {
        recognitionRef.current = null;
        if (!handled) {
          handled = true;
          if (latestTranscript) {
            setInterimTranscript("");
            finalizeTurn(latestTranscript);
          } else {
            stopDspAndStream();
            if (mountedRef.current) {
              setInterimTranscript("");
              setState("idle");
            }
          }
        }
      };

      setState("listening");
      setInterimTranscript("");
      setErrorMessage(null);
      rec.start();
    },
    [resolvedSttBcp47, runTurnWithText, stopDspAndStream, stopRecordingHardware]
  );

  const startListening = useCallback(
    async (opts: VoiceTurnOptions) => {
      await unlockAudio();
      clearAutoLoopTimer();
      stopPlayback();
      activeTurnOptsRef.current = opts;
      setErrorMessage(null);

      const useCloudStt =
        cloudSttRef.current &&
        !simulateZeroKeyRef.current &&
        !forceBrowserSttRef.current;

      if (!useCloudStt) {
        await startBrowserSpeechRecognition(opts);
        return;
      }

      if (
        typeof navigator === "undefined" ||
        !navigator.mediaDevices?.getUserMedia ||
        typeof MediaRecorder === "undefined"
      ) {
        await startBrowserSpeechRecognition(opts);
        return;
      }

      try {
        stopRecordingHardware();
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        });
        mediaStreamRef.current = stream;

        const dsp = new AcousticRecorderSession();
        if (dsp.start(stream, audioCtxRef.current)) {
          dspSessionRef.current = dsp;
        }

        const preferredMime = MediaRecorder.isTypeSupported(
          "audio/webm;codecs=opus"
        )
          ? "audio/webm;codecs=opus"
          : MediaRecorder.isTypeSupported("audio/webm")
            ? "audio/webm"
            : MediaRecorder.isTypeSupported("audio/mp4")
              ? "audio/mp4"
              : "";

        const recorder = preferredMime
          ? new MediaRecorder(stream, { mimeType: preferredMime })
          : new MediaRecorder(stream);

        mediaRecorderRef.current = recorder;
        chunksRef.current = [];
        const recordStartedAt = Date.now();

        recorder.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) {
            chunksRef.current.push(ev.data);
          }
        };

        recorder.onstop = async () => {
          const dspOut = stopDspAndStream();
          mediaRecorderRef.current = null;

          const blob = new Blob(chunksRef.current, {
            type: recorder.mimeType || "audio/webm",
          });
          chunksRef.current = [];

          if (blob.size < 400) {
            if (mountedRef.current) setState("idle");
            return;
          }

          if (mountedRef.current) setState("processing");

          const fd = new FormData();
          fd.append(
            "audio",
            blob,
            blob.type.includes("mp4") ? "speech.mp4" : "speech.webm"
          );
          fd.append("language", "auto");
          fd.append("mode", "codemix");
          fd.append(
            "simulateZeroKey",
            simulateZeroKeyRef.current ? "true" : "false"
          );

          try {
            const sttResp = await fetch("/api/stt", {
              method: "POST",
              body: fd,
            });
            const sttData = (await sttResp.json()) as STTResponse;

            if (sttData.ok && sttData.transcript.trim()) {
              const durationMs = Math.max(
                dspOut.durationMs,
                Date.now() - recordStartedAt
              );
              const speechAnalysis = analyzeSpeechDelivery({
                transcript: sttData.transcript,
                sttProvider:
                  sttData.provider === "sarvam" || sttData.provider === "groq"
                    ? sttData.provider
                    : "browser",
                durationMs,
                frames: dspOut.frames,
                wordTimings: sttData.wordTimings,
                avgLogProb: sttData.acousticStats?.avgLogProb,
                noSpeechProb: sttData.acousticStats?.noSpeechProb,
                languageProbability: sttData.acousticStats?.languageProbability,
                expectedText: opts.expectedText,
              });

              await runTurnWithText(sttData.transcript, opts, {
                provider: sttData.provider,
                model: sttData.model,
                latencyMs: sttData.latencyMs,
                speechAnalysis,
              });
              return;
            }

            forceBrowserSttRef.current = true;
            if (mountedRef.current) {
              setState("idle");
              setErrorMessage(
                "Cloud STT unavailable—switched mic to Free Browser Speech + DSP. Tap mic once more or use a sample chip!"
              );
            }
          } catch {
            forceBrowserSttRef.current = true;
            if (mountedRef.current) {
              setState("idle");
              setErrorMessage(
                "Cloud STT unreachable—tap mic again to use Free Browser Speech + DSP."
              );
            }
          }
        };

        setState("listening");
        recorder.start(250);
      } catch {
        if (mountedRef.current) {
          setState("error");
          setErrorMessage(
            "Mic access blocked or unavailable. Use the sample chips or quick text box below!"
          );
        }
      }
    },
    [
      clearAutoLoopTimer,
      runTurnWithText,
      startBrowserSpeechRecognition,
      stopDspAndStream,
      stopPlayback,
      stopRecordingHardware,
      unlockAudio,
    ]
  );

  useEffect(() => {
    startListeningRef.current = startListening;
  }, [startListening]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      return;
    }
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state === "recording"
    ) {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        setState("idle");
      }
      return;
    }
    setState("idle");
  }, []);

  const toggleListening = useCallback(
    (opts: VoiceTurnOptions) => {
      if (state === "listening") {
        stopListening();
      } else if (state === "idle" || state === "error") {
        void startListening(opts);
      } else if (state === "speaking") {
        stopPlayback();
        void startListening(opts);
      }
    },
    [startListening, state, stopListening, stopPlayback]
  );

  const sendTextTurn = useCallback(
    async (text: string, opts: VoiceTurnOptions) => {
      await unlockAudio();
      return runTurnWithText(text, opts, {
        provider: "sample-chip",
        model: "silent-room-input",
        latencyMs: 0,
      });
    },
    [runTurnWithText, unlockAudio]
  );

  return {
    state,
    audioUnlocked,
    interimTranscript,
    errorMessage,
    lastSpeechAnalysis,
    micLangMode,
    toggleMicLangMode,
    unlockAudio,
    startListening,
    stopListening,
    toggleListening,
    speakText,
    sendTextTurn,
    stopAll,
    clearError: () => setErrorMessage(null),
  };
}
