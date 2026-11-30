export type LearnerProfile = "kid" | "student" | "adult";

export type IndicLanguageId = "hi" | "bn" | "mr" | "te" | "ta";

export type TrackDirection = "to-en" | "from-en";

export type LanguageTrack =
  | "hi-to-en"
  | "en-to-hi"
  | "bn-to-en"
  | "en-to-bn"
  | "mr-to-en"
  | "en-to-mr"
  | "te-to-en"
  | "en-to-te"
  | "ta-to-en"
  | "en-to-ta";

export type MitthuMode =
  | "onboarding"
  | "quick"
  | "deep"
  | "quiz"
  | "translate";

export type QuickSubMode = "daily" | "reverse-parrot";

export type QuizFormat = "rephrase" | "complete" | "rapid";

export type MascotState =
  | "idle"
  | "listening"
  | "thinking"
  | "speaking"
  | "celebrating"
  | "retry";

export type VoiceEngineState =
  | "idle"
  | "listening"
  | "processing"
  | "speaking"
  | "error";

export interface SpeechWordTiming {
  word: string;
  startSec: number;
  endSec: number;
}

export interface WordPronunciationFeedback {
  word: string;
  status: "clear" | "close" | "retry";
}

export interface SpeechAnalysis {
  captureSource: "mic-dsp" | "mic-and-asr" | "text-input";
  sttProvider: "sarvam" | "groq" | "browser" | "sample-chip";
  durationMs: number;
  activeSpeechMs: number;
  wordCount: number;
  speedWpm: number;
  speedLabel: "Slow" | "Steady" | "Lively" | "Rushed" | "Text Input";
  rhythmScore: number;
  rhythmLabel: "Smooth" | "Natural Pauses" | "Choppy" | "Text Input";
  pauseCount: number;
  longHesitations: number;
  toneLabel:
    | "Confident & Expressive"
    | "Calm & Steady"
    | "Monotone"
    | "Soft Voice"
    | "Text Input";
  pitchMeanHz: number | null;
  pitchRangeSemitones: number | null;
  energyDb: number | null;
  pronunciationScore: number;
  pronunciationLabel:
    | "Crisp & Clear"
    | "Good Clarity"
    | "Slow Down & Enunciate"
    | "Text Practice";
  asrConfidence: number | null;
  articulationScore: number | null;
  targetMatchPercent: number | null;
  wordFeedback?: WordPronunciationFeedback[];
  deliveryTip: string;
}

export interface SuggestedPhrase {
  target: string;
  native: string;
  transliteration: string;
}

export interface ChatTurnInput {
  role: "user" | "assistant";
  content: string;
}

export interface MitthuRequest {
  mode: MitthuMode;
  track: LanguageTrack;
  profile: LearnerProfile;
  userName?: string;
  userAge?: number;
  scenarioId?: string;
  subMode?: QuickSubMode;
  userText: string;
  expectedText?: string;
  history?: ChatTurnInput[];
  quizPrompt?: string;
  quizFormat?: QuizFormat;
  simulateZeroKey?: boolean;
  autoDetectHinglish?: boolean;
  speechAnalysis?: SpeechAnalysis;
}

export interface MitthuResponse {
  ok: boolean;
  provider: "sarvam" | "groq" | "gemini" | "local-mitthu";
  model: string;
  latencyMs: number;
  fallbackReason: string | null;
  replyText: string;
  spokenText: string;
  naturalCorrection: string | null;
  translation: string;
  transliteration: string;
  tip: string;
  codeMixPercent: number;
  quizScore: number | null;
  suggestedPhrase: SuggestedPhrase | null;
}

export interface STTResponse {
  ok: boolean;
  transcript: string;
  languageCode?: string;
  provider: "sarvam" | "groq" | "browser" | "none";
  model?: string;
  fallback?: "browser_speech";
  reason?: string | null;
  latencyMs: number;
  wordTimings?: SpeechWordTiming[];
  acousticStats?: {
    avgLogProb?: number | null;
    noSpeechProb?: number | null;
    speechDurationSec?: number | null;
    languageProbability?: number | null;
  };
}

export interface TTSRequest {
  text: string;
  languageCode?: string;
  preferredIndicLang?: string;
  pace?: number;
  profile?: LearnerProfile;
  simulateZeroKey?: boolean;
}

export interface TTSResponse {
  ok: boolean;
  provider: "sarvam" | "edge-tts" | "groq" | "browser";
  model?: string;
  audioBase64?: string;
  mimeType?: string;
  fallback?: "browser_tts";
  reason?: string | null;
  latencyMs: number;
}

export interface HealthResponse {
  status: "ok";
  storage: "ok" | "error";
  providers: {
    sarvam: {
      configured: boolean;
      status: string;
      models: { stt: string; llm: string; tts: string };
    };
    groq: {
      configured: boolean;
      status: string;
      models: { stt: string; llm: string; tts: string };
    };
    gemini: {
      configured: boolean;
      status: string;
      models: { llm: string };
    };
    edgeTts: {
      configured: boolean;
      status: string;
    };
    localCoach: {
      configured: boolean;
      status: string;
    };
  };
}

export interface TurnTelemetry {
  sttProvider: string;
  sttModel?: string;
  sttMs: number;
  llmProvider: string;
  llmModel?: string;
  llmMs: number;
  ttsProvider: string;
  ttsModel?: string;
  ttsMs: number;
  totalMs: number;
  codeMixPercent: number;
  speechAnalysis?: SpeechAnalysis;
  fallbackReason?: string | null;
  timestamp: number;
}

export interface PhrasebookItem {
  id: string;
  track: LanguageTrack;
  target: string;
  native: string;
  transliteration: string;
  category?: string;
  createdAt: string;
}

export interface CodeMixSessionPoint {
  id: string;
  date: string;
  label: string;
  codeMixPercent: number;
  track: LanguageTrack;
  mode: string;
}

export interface ProgressStats {
  totalSpokenSeconds: number;
  todaySpokenSeconds: number;
  dailyGoalMinutes: number;
  streakDays: number;
  lastActiveDate: string;
  quizzesCompleted: number;
  quizAverageStars: number;
  turnsCompleted: number;
  codeMixHistory: CodeMixSessionPoint[];
}

export interface VaakyaDB {
  version: number;
  progress: ProgressStats;
  phrasebook: PhrasebookItem[];
}

export interface ConversationEntry {
  id: string;
  role: "user" | "assistant";
  text: string;
  spokenText?: string;
  naturalCorrection?: string | null;
  translation?: string;
  transliteration?: string;
  tip?: string;
  codeMixPercent?: number;
  speechAnalysis?: SpeechAnalysis;
  suggestedPhrase?: SuggestedPhrase | null;
  provider?: string;
  timestamp: number;
}
