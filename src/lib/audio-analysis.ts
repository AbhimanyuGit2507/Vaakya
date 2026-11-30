import type {
  SpeechAnalysis,
  SpeechWordTiming,
  WordPronunciationFeedback,
} from "./types";

export interface AcousticFrame {
  timeMs: number;
  rms: number;
  dbfs: number;
  highFreqRatio: number;
  f0Hz: number | null;
  voiced: boolean;
}

export interface SpeechAnalyzeInput {
  transcript: string;
  sttProvider: SpeechAnalysis["sttProvider"];
  durationMs: number;
  frames?: AcousticFrame[];
  wordTimings?: SpeechWordTiming[];
  asrConfidence?: number | null;
  alternativeAgreement?: number | null;
  avgLogProb?: number | null;
  noSpeechProb?: number | null;
  languageProbability?: number | null;
  expectedText?: string;
}

/**
 * Estimates fundamental frequency F0 (Hz) via normalized autocorrelation
 * on a short PCM frame. Works safely on any standard 16kHz-48kHz audio context.
 */
export function detectPitchAutocorrelation(
  samples: ArrayLike<number>,
  sampleRate: number
): { f0Hz: number | null; rms: number } {
  const n = samples.length;
  if (n < 128 || sampleRate <= 0) {
    return { f0Hz: null, rms: 0 };
  }

  let sumSq = 0;
  let mean = 0;
  for (let i = 0; i < n; i += 1) {
    mean += samples[i];
  }
  mean /= n;

  for (let i = 0; i < n; i += 1) {
    const v = samples[i] - mean;
    sumSq += v * v;
  }
  const rms = Math.sqrt(sumSq / n);
  if (rms < 0.012) {
    return { f0Hz: null, rms };
  }

  const minLag = Math.max(8, Math.floor(sampleRate / 420)); // ~420 Hz upper speech bound
  const maxLag = Math.min(n - 2, Math.floor(sampleRate / 72)); // ~72 Hz lower speech bound
  if (maxLag <= minLag) {
    return { f0Hz: null, rms };
  }

  let bestLag = -1;
  let bestCorr = 0;

  for (let lag = minLag; lag <= maxLag; lag += 1) {
    let num = 0;
    let denA = 0;
    let denB = 0;
    const limit = n - lag;
    for (let i = 0; i < limit; i += 1) {
      const a = samples[i] - mean;
      const b = samples[i + lag] - mean;
      num += a * b;
      denA += a * a;
      denB += b * b;
    }
    const denom = Math.sqrt(denA * denB);
    const corr = denom > 1e-9 ? num / denom : 0;
    if (corr > bestCorr) {
      bestCorr = corr;
      bestLag = lag;
    }
  }

  if (bestLag > 0 && bestCorr >= 0.42) {
    const f0Hz = sampleRate / bestLag;
    if (f0Hz >= 72 && f0Hz <= 420) {
      return { f0Hz: Math.round(f0Hz), rms };
    }
  }

  return { f0Hz: null, rms };
}

function normalizeToken(word: string): string {
  return word
    .toLowerCase()
    .replace(/[^a-z0-9\u0900-\u0CFF']/gi, "")
    .trim();
}

function phoneticSkeleton(word: string): string {
  const clean = normalizeToken(word);
  if (!clean) return "";
  // Works primarily on Roman/English tokens; preserves Indic unicode cleanly
  if (/[\u0900-\u0CFF]/.test(clean)) {
    return clean;
  }
  return clean
    .replace(/ph/g, "f")
    .replace(/v/g, "w")
    .replace(/z/g, "j")
    .replace(/[ckq]+/g, "k")
    .replace(/([a-z])\1+/g, "$1")
    .replace(/[aeiouy]/g, "");
}

function editDistance(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  const dp = Array.from({ length: a.length + 1 }, () =>
    new Array<number>(b.length + 1).fill(0)
  );
  for (let i = 0; i <= a.length; i += 1) dp[i][0] = i;
  for (let j = 0; j <= b.length; j += 1) dp[0][j] = j;

  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[a.length][b.length];
}

/**
 * Aligns spoken tokens against an expected phrase using normalized edit
 * distance + consonant skeleton similarity to highlight clear vs blurred words.
 */
export function alignWordsPhonetic(
  spokenText: string,
  expectedText?: string
): {
  targetMatchPercent: number | null;
  wordFeedback: WordPronunciationFeedback[];
} {
  if (!expectedText || !expectedText.trim()) {
    return { targetMatchPercent: null, wordFeedback: [] };
  }

  const spokenTokens = spokenText
    .split(/\s+/)
    .map(normalizeToken)
    .filter(Boolean);
  const expectedRaw = expectedText
    .split(/\s+/)
    .map((w) => ({ raw: w.replace(/^["'“”]+|["'“”.,?!]+$/g, ""), norm: normalizeToken(w) }))
    .filter((x) => x.norm.length > 0);

  if (expectedRaw.length === 0) {
    return { targetMatchPercent: null, wordFeedback: [] };
  }

  let scoreSum = 0;
  const wordFeedback: WordPronunciationFeedback[] = expectedRaw.map((exp) => {
    const expSkel = phoneticSkeleton(exp.norm);
    let bestStatus: WordPronunciationFeedback["status"] = "retry";

    for (const sp of spokenTokens) {
      if (sp === exp.norm) {
        bestStatus = "clear";
        break;
      }
      const dist = editDistance(sp, exp.norm);
      const maxLen = Math.max(sp.length, exp.norm.length, 1);
      const sim = 1 - dist / maxLen;
      const spSkel = phoneticSkeleton(sp);
      const skelMatch =
        (expSkel.length >= 2 && spSkel === expSkel && sim >= 0.45) ||
        (expSkel.length >= 4 && editDistance(spSkel, expSkel) <= 1);

      if (sim >= 0.8) {
        bestStatus = "clear";
        break;
      }
      if (sim >= 0.55 || skelMatch) {
        bestStatus = "close";
      }
    }

    scoreSum += bestStatus === "clear" ? 1 : bestStatus === "close" ? 0.65 : 0;
    return {
      word: exp.raw || exp.norm,
      status: bestStatus,
    };
  });

  const targetMatchPercent = Math.round((scoreSum / expectedRaw.length) * 100);
  return { targetMatchPercent, wordFeedback };
}

function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  const idx = Math.min(
    sorted.length - 1,
    Math.max(0, Math.floor((sorted.length - 1) * p))
  );
  return sorted[idx];
}

/**
 * Computes Tone, Speed, Speaking Rhythm, and Pronunciation scores cleanly
 * across ALL STT providers (Sarvam, Groq verbose_json, Free Web Speech, and text chips).
 */
export function analyzeSpeechDelivery(input: SpeechAnalyzeInput): SpeechAnalysis {
  const words = input.transcript
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const wordCount = words.length;
  const { targetMatchPercent, wordFeedback } = alignWordsPhonetic(
    input.transcript,
    input.expectedText
  );

  // Honest non-mic fallback when typed or tapped via sample chips
  if (input.sttProvider === "sample-chip") {
    return {
      captureSource: "text-input",
      sttProvider: "sample-chip",
      durationMs: 0,
      activeSpeechMs: 0,
      wordCount,
      speedWpm: 0,
      speedLabel: "Text Input",
      rhythmScore: 0,
      rhythmLabel: "Text Input",
      pauseCount: 0,
      longHesitations: 0,
      toneLabel: "Text Input",
      pitchMeanHz: null,
      pitchRangeSemitones: null,
      energyDb: null,
      pronunciationScore: targetMatchPercent ?? 0,
      pronunciationLabel: "Text Practice",
      asrConfidence: null,
      articulationScore: null,
      targetMatchPercent,
      wordFeedback: wordFeedback.length > 0 ? wordFeedback : undefined,
      deliveryTip:
        "Tap the green Mic button to get real-time Tone, Speed, Rhythm & Pronunciation analysis!",
    };
  }

  const frames = input.frames ?? [];
  const hasDspFrames = frames.length >= 4;
  const hasWordTimings = Boolean(input.wordTimings && input.wordTimings.length >= 2);
  const captureSource: SpeechAnalysis["captureSource"] =
    hasDspFrames &&
    (input.asrConfidence !== null ||
      input.avgLogProb !== null ||
      hasWordTimings)
      ? "mic-and-asr"
      : "mic-dsp";

  // 1. Duration & active speaking span (prefer real Whisper word bounds or DSP voiced bounds)
  const rawDurationMs = Math.max(800, Math.round(input.durationMs || 1800));
  let activeSpeechMs = Math.round(rawDurationMs * 0.78);
  let pauseCount = 0;
  let longHesitations = 0;

  if (hasDspFrames) {
    const voicedFrames = frames.filter((f) => f.voiced);
    if (voicedFrames.length >= 2) {
      const firstVoiced = voicedFrames[0].timeMs;
      const lastVoiced = voicedFrames[voicedFrames.length - 1].timeMs;
      const spanMs = Math.max(650, lastVoiced - firstVoiced + 120);
      const dtAvg =
        frames.length > 1
          ? Math.max(25, (frames[frames.length - 1].timeMs - frames[0].timeMs) / (frames.length - 1))
          : 40;
      activeSpeechMs = Math.max(
        500,
        Math.min(spanMs, Math.round(voicedFrames.length * dtAvg))
      );

      // Measure silence gaps strictly inside speech span
      let currentSilenceStart: number | null = null;
      for (const f of frames) {
        if (f.timeMs < firstVoiced || f.timeMs > lastVoiced) continue;
        if (!f.voiced) {
          if (currentSilenceStart === null) currentSilenceStart = f.timeMs;
        } else if (currentSilenceStart !== null) {
          const gapMs = f.timeMs - currentSilenceStart;
          if (gapMs >= 240) pauseCount += 1;
          if (gapMs >= 680) longHesitations += 1;
          currentSilenceStart = null;
        }
      }
    }
  } else if (hasWordTimings && input.wordTimings) {
    const wts = input.wordTimings;
    const span = Math.max(
      0.6,
      wts[wts.length - 1].endSec - wts[0].startSec
    );
    activeSpeechMs = Math.round(span * 1000);
    for (let i = 1; i < wts.length; i += 1) {
      const gap = (wts[i].startSec - wts[i - 1].endSec) * 1000;
      if (gap >= 240) pauseCount += 1;
      if (gap >= 680) longHesitations += 1;
    }
  }

  // Prefer word timing gap counts when Groq verbose_json returned exact word intervals
  if (hasDspFrames && hasWordTimings && input.wordTimings && input.wordTimings.length >= 2) {
    const wts = input.wordTimings;
    let wPause = 0;
    let wLong = 0;
    for (let i = 1; i < wts.length; i += 1) {
      const gap = (wts[i].startSec - wts[i - 1].endSec) * 1000;
      if (gap >= 220) wPause += 1;
      if (gap >= 650) wLong += 1;
    }
    pauseCount = Math.max(pauseCount, wPause);
    longHesitations = Math.max(longHesitations, wLong);
  }

  // 2. Speaking Speed (WPM) using active span so leading/trailing click latency doesn't distort WPM
  const effectiveSec = Math.max(
    1.1,
    activeSpeechMs > 0 && hasDspFrames
      ? Math.max(activeSpeechMs / 1000, wordCount * 0.34)
      : rawDurationMs / 1000
  );
  const rawWpm = Math.round((wordCount / effectiveSec) * 60);
  const speedWpm = Math.max(35, Math.min(240, rawWpm));
  const speedLabel: SpeechAnalysis["speedLabel"] =
    speedWpm < 88
      ? "Slow"
      : speedWpm <= 152
        ? "Steady"
        : speedWpm <= 188
          ? "Lively"
          : "Rushed";

  // 3. Tone, Energy & Intonation Contour
  const voicedF0 = frames
    .filter((f) => f.voiced && typeof f.f0Hz === "number" && f.f0Hz > 0)
    .map((f) => f.f0Hz as number)
    .sort((a, b) => a - b);

  const pitchMeanHz =
    voicedF0.length >= 3 ? Math.round(percentile(voicedF0, 0.5)) : null;

  let pitchRangeSemitones: number | null = null;
  if (voicedF0.length >= 5) {
    const p10 = Math.max(60, percentile(voicedF0, 0.1));
    const p90 = Math.max(p10, percentile(voicedF0, 0.9));
    pitchRangeSemitones = Number((12 * Math.log2(p90 / p10)).toFixed(1));
  }

  const voicedDb = frames
    .filter((f) => f.voiced && Number.isFinite(f.dbfs))
    .map((f) => f.dbfs);
  const energyDb =
    voicedDb.length >= 2
      ? Math.round(voicedDb.reduce((a, b) => a + b, 0) / voicedDb.length)
      : null;

  let toneLabel: SpeechAnalysis["toneLabel"] = "Calm & Steady";
  if (energyDb !== null && energyDb < -36) {
    toneLabel = "Soft Voice";
  } else if (pitchRangeSemitones !== null) {
    if (pitchRangeSemitones >= 3.2) {
      toneLabel = "Confident & Expressive";
    } else if (pitchRangeSemitones < 1.3 && wordCount >= 4) {
      toneLabel = "Monotone";
    } else {
      toneLabel = "Calm & Steady";
    }
  } else if (wordCount >= 4 && speedLabel === "Steady") {
    toneLabel = "Calm & Steady";
  }

  // 4. Speaking Rhythm (0..100 fluency)
  const expectedPaceScore =
    speedWpm >= 95 && speedWpm <= 165
      ? 92
      : speedWpm >= 75 && speedWpm <= 185
        ? 80
        : 66;
  const hesitationPenalty = longHesitations * 12 + Math.max(0, pauseCount - 2) * 5;
  const toneBonus = toneLabel === "Confident & Expressive" ? 6 : 0;
  const rhythmScore = Math.max(
    42,
    Math.min(99, Math.round(expectedPaceScore - hesitationPenalty + toneBonus))
  );
  const rhythmLabel: SpeechAnalysis["rhythmLabel"] =
    rhythmScore >= 82
      ? "Smooth"
      : rhythmScore >= 64
        ? "Natural Pauses"
        : "Choppy";

  // 5. Pronunciation Clarity & Composite Confidence
  // Combines real ASR confidence (Web Speech confidence OR Groq avgLogProb),
  // real DSP consonant articulation ratio, and phonetic alignment if prompt exists.
  let asrConfidence: number | null = null;
  if (typeof input.asrConfidence === "number" && input.asrConfidence > 0) {
    asrConfidence = Math.min(1, Math.max(0.1, input.asrConfidence));
  } else if (typeof input.avgLogProb === "number") {
    // Whisper avg_logprob typically spans [-1.5 .. -0.05] -> map cleanly to [0.25 .. 0.98]
    const mapped = Math.exp(input.avgLogProb);
    asrConfidence = Math.min(0.99, Math.max(0.25, Number(mapped.toFixed(2))));
  } else if (typeof input.languageProbability === "number") {
    asrConfidence = Math.min(0.99, Math.max(0.3, input.languageProbability));
  }

  const voicedHighFreq = frames.filter((f) => f.voiced && f.highFreqRatio > 0);
  let articulationScore: number | null = null;
  if (voicedHighFreq.length >= 3) {
    const avgHf =
      voicedHighFreq.reduce((acc, f) => acc + f.highFreqRatio, 0) /
      voicedHighFreq.length;
    // Healthy consonant crispness ratio typically falls in 0.14..0.55
    const hfNorm = Math.min(1, Math.max(0, (avgHf - 0.06) / 0.34));
    const energyMargin = energyDb !== null ? Math.min(1, Math.max(0, (energyDb + 42) / 26)) : 0.72;
    articulationScore = Math.round(52 + hfNorm * 28 + energyMargin * 18);
  }

  const altBonus =
    typeof input.alternativeAgreement === "number"
      ? (input.alternativeAgreement - 0.5) * 14
      : 0;

  const components: number[] = [];
  if (asrConfidence !== null) components.push(asrConfidence * 100 + altBonus);
  if (articulationScore !== null) components.push(articulationScore);
  if (targetMatchPercent !== null) components.push(targetMatchPercent);

  const rawPron =
    components.length > 0
      ? components.reduce((a, b) => a + b, 0) / components.length
      : rhythmScore;

  const noSpeechPenalty =
    typeof input.noSpeechProb === "number" && input.noSpeechProb > 0.5 ? 10 : 0;

  const pronunciationScore = Math.max(
    45,
    Math.min(99, Math.round(rawPron - noSpeechPenalty))
  );
  const pronunciationLabel: SpeechAnalysis["pronunciationLabel"] =
    pronunciationScore >= 84
      ? "Crisp & Clear"
      : pronunciationScore >= 68
        ? "Good Clarity"
        : "Slow Down & Enunciate";

  // Actionable, grounded micro-coaching tip
  let deliveryTip =
    "Great vocal projection and steady pacing—keep speaking naturally!";
  if (toneLabel === "Soft Voice") {
    deliveryTip =
      "Speak slightly louder and closer to the mic so consonant endings land crisply.";
  } else if (speedLabel === "Rushed") {
    deliveryTip =
      `You spoke fast at ${speedWpm} WPM—breathe between clauses for crystal clarity.`;
  } else if (longHesitations >= 2) {
    deliveryTip =
      `Detected ${longHesitations} longer pauses—echo Mitthu's 0.8× audio once to smooth the flow.`;
  } else if (toneLabel === "Monotone") {
    deliveryTip =
      "Add slight pitch rise on key words and questions to sound expressive!";
  } else if (targetMatchPercent !== null && targetMatchPercent < 75) {
    deliveryTip =
      "Good effort! Tap 0.8× audio to lock in the highlighted words.";
  } else if (pronunciationScore >= 85 && rhythmScore >= 82) {
    deliveryTip =
      `Crisp articulation (${pronunciationScore}%) at ${speedWpm} WPM with natural intonation!`;
  }

  return {
    captureSource,
    sttProvider: input.sttProvider,
    durationMs: rawDurationMs,
    activeSpeechMs,
    wordCount,
    speedWpm,
    speedLabel,
    rhythmScore,
    rhythmLabel,
    pauseCount,
    longHesitations,
    toneLabel,
    pitchMeanHz,
    pitchRangeSemitones,
    energyDb,
    pronunciationScore,
    pronunciationLabel,
    asrConfidence,
    articulationScore,
    targetMatchPercent,
    wordFeedback: wordFeedback.length > 0 ? wordFeedback : undefined,
    deliveryTip,
  };
}

/**
 * Browser-only lightweight DSP session capturing real 25 Hz time/frequency frames
 * alongside BOTH Cloud MediaRecorder and Zero-Key Web SpeechRecognition.
 */
export class AcousticRecorderSession {
  private ctx: AudioContext | null = null;
  private source: MediaStreamAudioSourceNode | null = null;
  private analyser: AnalyserNode | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private startedAt = 0;
  private frames: AcousticFrame[] = [];
  private timeBuf: Float32Array<ArrayBuffer> | null = null;
  private freqBuf: Uint8Array<ArrayBuffer> | null = null;

  start(stream: MediaStream, existingCtx?: AudioContext | null): boolean {
    try {
      if (typeof window === "undefined") return false;
      const Win = window as Window & { webkitAudioContext?: typeof AudioContext };
      const Ctx = window.AudioContext || Win.webkitAudioContext;
      if (!Ctx) return false;

      const ctx = existingCtx && existingCtx.state !== "closed" ? existingCtx : new Ctx();
      if (ctx.state === "suspended") {
        void ctx.resume();
      }
      this.ctx = ctx;

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      analyser.smoothingTimeConstant = 0.2;
      source.connect(analyser);

      this.source = source;
      this.analyser = analyser;
      this.timeBuf = new Float32Array(analyser.fftSize) as Float32Array<ArrayBuffer>;
      this.freqBuf = new Uint8Array(analyser.frequencyBinCount) as Uint8Array<ArrayBuffer>;
      this.frames = [];
      this.startedAt = performance.now();

      this.timer = setInterval(() => this.sampleFrame(), 40);
      return true;
    } catch {
      this.stop();
      return false;
    }
  }

  private sampleFrame() {
    if (!this.analyser || !this.ctx || !this.timeBuf || !this.freqBuf) return;
    this.analyser.getFloatTimeDomainData(this.timeBuf);
    this.analyser.getByteFrequencyData(this.freqBuf);

    const sr = this.ctx.sampleRate || 48000;
    const { f0Hz, rms } = detectPitchAutocorrelation(this.timeBuf, sr);
    const dbfs = Math.max(-80, Math.round(20 * Math.log10(Math.max(rms, 1e-4))));

    // Consonant articulation ratio: 2.2kHz..6kHz energy vs 100Hz..2.2kHz
    const binHz = sr / this.analyser.fftSize;
    const lowStart = Math.max(1, Math.floor(100 / binHz));
    const midSplit = Math.floor(2200 / binHz);
    const highEnd = Math.min(this.freqBuf.length - 1, Math.floor(6000 / binHz));

    let lowMidSum = 0;
    let highSum = 0;
    for (let i = lowStart; i < midSplit; i += 1) {
      lowMidSum += this.freqBuf[i];
    }
    for (let i = midSplit; i <= highEnd; i += 1) {
      highSum += this.freqBuf[i];
    }
    const lowAvg = lowMidSum / Math.max(1, midSplit - lowStart);
    const highAvg = highSum / Math.max(1, highEnd - midSplit + 1);
    const highFreqRatio = lowAvg > 1 ? Number((highAvg / lowAvg).toFixed(3)) : 0;

    const voiced = rms >= 0.015 || f0Hz !== null;
    this.frames.push({
      timeMs: Math.round(performance.now() - this.startedAt),
      rms: Number(rms.toFixed(4)),
      dbfs,
      highFreqRatio,
      f0Hz,
      voiced,
    });
  }

  stop(): { frames: AcousticFrame[]; durationMs: number } {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    const durationMs = this.startedAt
      ? Math.max(400, Math.round(performance.now() - this.startedAt))
      : 0;
    try {
      this.source?.disconnect();
    } catch {
      // ignore disconnect errors
    }
    this.source = null;
    this.analyser = null;
    this.timeBuf = null;
    this.freqBuf = null;
    return {
      frames: this.frames,
      durationMs,
    };
  }
}
