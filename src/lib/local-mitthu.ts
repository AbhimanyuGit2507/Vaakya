import {
  INDIC_LANGUAGES,
  detectIndicLanguageFromText,
  getTrackConfig,
  getTrackParts,
} from "./languages";
import { transliterateIndicToRoman } from "./indic-translit";
import { PHRASE_CONCEPTS, getConceptForm } from "./multilingual-catalog";
import { DEEP_SCENARIOS, QUIZ_QUESTIONS } from "./scenarios";
import type {
  IndicLanguageId,
  LanguageTrack,
  LearnerProfile,
  MitthuRequest,
  MitthuResponse,
  SpeechAnalysis,
  SuggestedPhrase,
} from "./types";

const ANY_INDIC_RE = /[\u0900-\u0CFF]/;

const COMMON_INDIC_ROMAN_WORDS = new Set([
  // Hindi / Marathi common roman tokens
  "mujhe", "mera", "meri", "mere", "main", "mai", "mi", "hum", "aap", "aapko",
  "aapse", "tum", "tumhala", "kya", "kay", "kaise", "kase", "kahan", "kuthe",
  "kab", "kewha", "kyun", "ka", "ki", "ke", "ko", "se", "pe", "par", "mein",
  "me", "madhye", "aur", "ani", "lekin", "pan", "toh", "bhi", "pan", "hai",
  "hain", "hoon", "hu", "ahe", "ahot", "tha", "thi", "the", "ho", "hoga",
  "hona", "karta", "karti", "karo", "karna", "karto", "krun", "chahiye",
  "hava", "paise", "paisa", "kaam", "kam", "naam", "naav", "dost", "mitra",
  "yaar", "bhaiya", "dada", "tai", "nahi", "nhi", "haan", "hoy", "theek",
  "chhan", "achha", "accha", "khup", "bahut", "thoda", "thode", "bilkul",
  "kripya", "krupaya", "dhanyavaad", "dhanyawad", "shukriya", "namaste",
  "namaskar", "waapas", "wapas", "parat", "kal", "udya", "aaj", "abhi",
  "ata", "dheere", "halku", "savakash", "kitne", "kitila", "chai", "chaha",
  "paani", "pani", "ghar", "raste", "pahunch", "bukhar", "taap", "dawai",
  // Bengali roman tokens
  "ami", "apni", "apnake", "tumi", "tomake", "amar", "kemon", "achhen",
  "achhi", "bhalo", "dhonnobad", "nomoshkar", "kothay", "koto", "doya",
  "kore", "dhire", "ekhon", "kalkei", "barite", "jol", "cha", "korbo",
  // Telugu roman tokens
  "nenu", "meeku", "meeru", "naaku", "namaskaram", "dhanyavadalu", "ela",
  "unnaru", "unnanu", "ekkada", "entha", "dayachesi", "nemmadiga", "tirigi",
  "repu", "ippudu", "neellu", "bagundi", "chala",
  // Tamil roman tokens
  "naan", "ungalukku", "neenga", "enna", "vanakkam", "nandri", "eppadi",
  "irukkireergal", "irukken", "enge", "evvalavu", "thayavuseithu",
  "medhuvaaga", "thirumba", "naalai", "ippo", "thanni", "nalla",
]);

const GLOSS_DICTIONARY: Array<[RegExp, string]> = [
  [/मैं|ami|mi|nenu|naan|\bmain\b/gi, "I"],
  [/आपको|आप|apnake|tumhala|meeku|ungalukku|\baapko\b/gi, "you"],
  [/कॉल|কল|कॉल|కాల్|அழை|call/gi, "call"],
  [/वापस|ফিরে|परत|తిరిగి|திரும்ப|waapas|wapas/gi, "back"],
  [/मिनट|মিনিট|मिनिट|నిమిష|நிமிட|minute|min/gi, "minutes"],
  [/अभी|এখন|आता|ఇప్పుడు|இப்போது|\babhi\b/gi, "right now"],
  [/कल|আগামীকাল|उद्या|రేపు|நாளை|\bkal\b/gi, "tomorrow"],
  [/आज|আজ|आज|ఈరోజు|இன்று|\baaj\b/gi, "today"],
  [/मदद|সাহায্য|मदत|సహాయం|உதவி|help/gi, "help"],
  [/पानी|জল|पाणी|నీళ్లు|தண்ணீர்|paani/gi, "water"],
  [/चाय|চা|चहा|టీ|டீ|chai/gi, "tea"],
  [/ज़रूरी|जरूरी|জরুরি|तातडी|అత్యవసర|அவசர|urgent/gi, "urgent"],
  [/छुट्टी|ছুটি|रजा|సెలవు|விடுமுறை|chhutti/gi, "leave"],
  [/धन्यवाद|ধন্যবাদ|धन्यवाद|ధన్యవాదాలు|நன்றி|dhanyavaad|shukriya/gi, "thank you"],
  [/नमस्ते|নমস্কার|नमस्कार|నమస్కారం|வணக்கம்|namaste|vanakkam/gi, "hello"],
  [/कृपया|দয়া করে|कृपया|దయచేసి|தயவுசெய்து|kripya/gi, "please"],
];

/**
 * Estimates target-language ratio (0–100) across Hindi, Bengali, Marathi, Telugu,
 * Tamil, and Indian English.
 */
export function computeCodeMixPercent(
  text: string,
  track: LanguageTrack
): number {
  const cleaned = text.trim();
  if (!cleaned) return 50;

  const { isToEnglish } = getTrackParts(track);
  const tokens = cleaned
    .split(/\s+/)
    .map((t) => t.replace(/[^a-zA-Z0-9\u0900-\u0CFF']/g, ""))
    .filter(Boolean);

  if (tokens.length === 0) return 50;

  let indicCount = 0;
  let englishCount = 0;
  let counted = 0;

  for (const tok of tokens) {
    if (/^\d+$/.test(tok)) continue; // numbers are language-neutral
    counted += 1;
    if (ANY_INDIC_RE.test(tok)) {
      indicCount += 1;
    } else if (COMMON_INDIC_ROMAN_WORDS.has(tok.toLowerCase())) {
      indicCount += 1;
    } else {
      englishCount += 1;
    }
  }

  if (counted === 0) return 50;

  const ratio = isToEnglish
    ? (englishCount / counted) * 100
    : (indicCount / counted) * 100;

  return Math.max(8, Math.min(100, Math.round(ratio)));
}

function getProfileCheer(
  profile: LearnerProfile,
  track: LanguageTrack,
  userName?: string
): string {
  const { indicLangId, isToEnglish } = getTrackParts(track);
  const lang = INDIC_LANGUAGES[indicLangId];
  const nameTag = userName?.trim() ? ` ${userName.trim()}` : "";

  if (!isToEnglish) {
    if (profile === "kid") return `${lang.praiseKid}${nameTag ? ` (${nameTag.trim()})` : ""}`;
    if (profile === "student") return `${lang.praiseStudent}${nameTag ? ` (${nameTag.trim()})` : ""}`;
    return `${lang.praiseAdult}${nameTag ? ` (${nameTag.trim()})` : ""}`;
  }

  if (profile === "kid") return `Yay${nameTag}! Bahut mast bola mere dost!`;
  if (profile === "student") return `Awesome clarity${nameTag}! Let's lock in the natural phrasing:`;
  return `Clear and confident${nameTag}! Here is the smoothest way to say it:`;
}

function buildDeliveryCoachingTip(
  baseTip: string,
  speechAnalysis?: SpeechAnalysis
): string {
  if (!speechAnalysis || speechAnalysis.captureSource === "text-input") {
    return baseTip;
  }
  if (speechAnalysis.speedLabel === "Rushed") {
    return `Measured ${speechAnalysis.speedWpm} WPM—slow slightly between phrases!`;
  }
  if (speechAnalysis.longHesitations >= 2) {
    return `${speechAnalysis.longHesitations} pauses detected—echo 0.8× audio once to smooth flow.`;
  }
  if (speechAnalysis.toneLabel === "Soft Voice") {
    return `Clarity ${speechAnalysis.pronunciationScore}%—project a bit louder near the mic.`;
  }
  return `${speechAnalysis.toneLabel} · ${speechAnalysis.speedWpm} WPM · Clarity ${speechAnalysis.pronunciationScore}% — ${baseTip}`;
}

function computeQuizScore(
  userText: string,
  track: LanguageTrack,
  quizPrompt?: string
): {
  stars: number;
  matchedQuestion: (typeof QUIZ_QUESTIONS)[number] | undefined;
} {
  const lower = userText.toLowerCase();
  const qpLower = quizPrompt?.toLowerCase().trim() ?? "";

  const matchedQuestion = qpLower
    ? QUIZ_QUESTIONS.find(
        (q) => q.track === track && q.prompt.toLowerCase().trim() === qpLower
      ) ??
      QUIZ_QUESTIONS.find((q) => q.prompt.toLowerCase().trim() === qpLower) ??
      QUIZ_QUESTIONS.find(
        (q) =>
          qpLower.includes(q.prompt.toLowerCase().slice(0, 22)) ||
          q.spokenPrompt.toLowerCase().includes(qpLower.slice(0, 22))
      )
    : undefined;

  if (!matchedQuestion) {
    const words = lower.split(/\s+/).filter(Boolean).length;
    return {
      stars: words >= 5 ? 5 : words >= 3 ? 4 : 3,
      matchedQuestion: undefined,
    };
  }

  let hits = 0;
  for (const kw of matchedQuestion.keywords) {
    if (lower.includes(kw.toLowerCase())) hits += 1;
  }
  const stars = hits >= 3 ? 5 : hits >= 1 ? 4 : 3;
  return { stars, matchedQuestion };
}

function buildGlossSummary(text: string): string {
  const hits: string[] = [];
  for (const [rx, en] of GLOSS_DICTIONARY) {
    if (rx.test(text) && !hits.includes(en)) {
      hits.push(en);
    }
  }
  return hits.join(" ");
}

function buildUnseenFallbackResponse(
  req: MitthuRequest,
  effectiveTrack: LanguageTrack,
  fallbackReason: string | null,
  started: number
): MitthuResponse {
  const userTrimmed = req.userText.trim();
  const { indicLangId, isToEnglish } = getTrackParts(effectiveTrack);
  const lang = INDIC_LANGUAGES[indicLangId];
  const cheer = getProfileCheer(req.profile, effectiveTrack, req.userName);
  const codeMixPercent = computeCodeMixPercent(userTrimmed, req.track);
  const romanized = ANY_INDIC_RE.test(userTrimmed)
    ? transliterateIndicToRoman(userTrimmed, indicLangId)
    : userTrimmed;

  const gloss = buildGlossSummary(userTrimmed);
  const numMatch = userTrimmed.match(/\b(\d+)\b/);

  if (isToEnglish) {
    const polishedEn = gloss
      ? `Natural meaning (${gloss}${numMatch ? ` · ${numMatch[1]}` : ""}) — say it smoothly as a complete English sentence.`
      : `Good speaking energy! Spoken "${romanized}" clearly — add a polite opener like "Excuse me," or "Could I..." to sound effortlessly fluent.`;

    const naturalEn =
      !ANY_INDIC_RE.test(userTrimmed) &&
      codeMixPercent >= 75 &&
      userTrimmed.length > 4
        ? userTrimmed.charAt(0).toUpperCase() + userTrimmed.slice(1)
        : gloss
          ? `${gloss.charAt(0).toUpperCase() + gloss.slice(1)}${numMatch ? ` (${numMatch[1]})` : ""}`
          : "Could you please help me with this?";

    return {
      ok: true,
      provider: "local-mitthu",
      model: "mitthu-coach-v2",
      latencyMs: Math.max(12, Date.now() - started),
      fallbackReason,
      replyText: `${cheer} You said: "${romanized}". ${polishedEn}`,
      spokenText: `${lang.cheerPraiseWord} You sounded very natural! Say clearly: ${naturalEn}`,
      naturalCorrection: naturalEn,
      translation: ANY_INDIC_RE.test(userTrimmed)
        ? userTrimmed
        : `Spoken: "${userTrimmed}"`,
      transliteration: romanized,
      tip: buildDeliveryCoachingTip(
        "Tip: Switch on any API key for full open-ended translation of uncommon sentences.",
        req.speechAnalysis
      ),
      codeMixPercent,
      quizScore: req.mode === "quiz" ? 4 : null,
      suggestedPhrase: {
        target: naturalEn,
        native: ANY_INDIC_RE.test(userTrimmed) ? userTrimmed : lang.defaultHelpPhrase,
        transliteration: ANY_INDIC_RE.test(userTrimmed) ? romanized : lang.defaultHelpRoman,
      },
    };
  }

  return {
    ok: true,
    provider: "local-mitthu",
    model: "mitthu-coach-v2",
    latencyMs: Math.max(12, Date.now() - started),
    fallbackReason,
    replyText: `${cheer} In ${lang.name}, a helpful everyday phrase is: "${lang.defaultHelpPhrase}" (${lang.defaultHelpRoman}).`,
    spokenText: `${lang.cheerPraiseWord} ${lang.defaultHelpPhrase}`,
    naturalCorrection: lang.defaultHelpPhrase,
    translation: userTrimmed,
    transliteration: lang.defaultHelpRoman,
    tip: buildDeliveryCoachingTip(
      `Practice one crisp ${lang.name} phrase aloud daily!`,
      req.speechAnalysis
    ),
    codeMixPercent,
    quizScore: req.mode === "quiz" ? 4 : null,
    suggestedPhrase: {
      target: lang.defaultHelpPhrase,
      native: userTrimmed,
      transliteration: lang.defaultHelpRoman,
    },
  };
}

export function runLocalMitthu(
  req: MitthuRequest,
  fallbackReason: string | null = "API key not set"
): MitthuResponse {
  const started = Date.now();
  const trackCfg = getTrackConfig(req.track);
  const { indicLangId, isToEnglish } = getTrackParts(req.track);
  const lang = INDIC_LANGUAGES[indicLangId];
  const codeMixPercent = computeCodeMixPercent(req.userText, req.track);
  const userTrimmed = req.userText.trim();
  const nameCall = req.userName?.trim() || "Dost";

  // 1. Onboarding greeting only on the very first turn
  if (req.mode === "onboarding" && (!req.history || req.history.length === 0)) {
    const enGreet = `Hi Mitthu! My name is ${nameCall} and I am excited to speak today!`;
    return {
      ok: true,
      provider: "local-mitthu",
      model: "mitthu-coach-v2",
      latencyMs: Math.max(12, Date.now() - started),
      fallbackReason,
      replyText: isToEnglish
        ? `${lang.helloWord} ${nameCall}! Great hearing your voice! Together we'll make spoken English super easy—zero fear!`
        : `${lang.helloWord} ${nameCall}! Wonderful hearing your voice! Together we'll make spoken ${lang.name} effortless and fun!`,
      spokenText: isToEnglish
        ? `${lang.cheerPraiseWord} ${nameCall}! Let us speak English together without hesitation!`
        : `${lang.helloWord} ${nameCall}! ${lang.welcomeSentence}`,
      naturalCorrection: isToEnglish ? enGreet : lang.welcomeSentence,
      translation: isToEnglish ? lang.welcomeSentence : enGreet,
      transliteration: isToEnglish ? enGreet : lang.welcomeRoman,
      tip: buildDeliveryCoachingTip(
        "Just 3 minutes of speaking aloud daily builds real fluency!",
        req.speechAnalysis
      ),
      codeMixPercent,
      quizScore: null,
      suggestedPhrase: isToEnglish
        ? {
            target: enGreet,
            native: lang.welcomeSentence,
            transliteration: lang.welcomeRoman,
          }
        : {
            target: lang.welcomeSentence,
            native: enGreet,
            transliteration: lang.welcomeRoman,
          },
    };
  }

  // 2. Spoken Quiz grading across ALL 10 tracks
  if (req.mode === "quiz") {
    const { stars, matchedQuestion } = computeQuizScore(
      userTrimmed,
      req.track,
      req.quizPrompt
    );
    const cheer = getProfileCheer(req.profile, req.track, req.userName);

    if (matchedQuestion) {
      return {
        ok: true,
        provider: "local-mitthu",
        model: "mitthu-coach-v2",
        latencyMs: Math.max(12, Date.now() - started),
        fallbackReason,
        replyText: `${cheer} (${stars}/5 ★) Ideal ${trackCfg.targetLangName}: "${matchedQuestion.idealAnswer}"`,
        spokenText: `${lang.cheerPraiseWord} You can say: ${matchedQuestion.idealAnswer}`,
        naturalCorrection: matchedQuestion.idealAnswer,
        translation: matchedQuestion.nativeMeaning,
        transliteration: matchedQuestion.transliteration,
        tip: buildDeliveryCoachingTip(
          stars === 5
            ? "Spot-on fluency! Ready for the next prompt."
            : "Great meaning! Echo once aloud for muscle memory.",
          req.speechAnalysis
        ),
        codeMixPercent,
        quizScore: stars,
        suggestedPhrase: {
          target: matchedQuestion.idealAnswer,
          native: matchedQuestion.nativeMeaning,
          transliteration: matchedQuestion.transliteration,
        },
      };
    }
  }

  // 3. Determine effective direction in Auto-Detect Live Translate mode
  let effectiveTrack: LanguageTrack = req.track;
  let effectiveIndic: IndicLanguageId = indicLangId;
  if (req.mode === "translate" && req.autoDetectHinglish) {
    const detectedScript = detectIndicLanguageFromText(userTrimmed, indicLangId);
    if (detectedScript) {
      effectiveIndic = detectedScript;
      effectiveTrack = `${detectedScript}-to-en` as LanguageTrack;
    } else {
      const toIndicRatio = computeCodeMixPercent(
        userTrimmed,
        `en-to-${indicLangId}` as LanguageTrack
      );
      effectiveTrack =
        toIndicRatio >= 45
          ? (`${indicLangId}-to-en` as LanguageTrack)
          : (`en-to-${indicLangId}` as LanguageTrack);
    }
  }

  // 4. Match rich native-script + Romanized concept catalog
  const matchedConcept = PHRASE_CONCEPTS.find((c) =>
    c.patterns.some((rx) => rx.test(userTrimmed))
  );

  if (matchedConcept) {
    const { indicLangId: outIndic, isToEnglish: outIsToEn } =
      getTrackParts(effectiveTrack);
    const outLang = INDIC_LANGUAGES[outIndic];
    const indicForm = getConceptForm(matchedConcept, effectiveIndic);
    const cheer = getProfileCheer(req.profile, effectiveTrack, req.userName);

    const targetText = outIsToEn ? matchedConcept.en : indicForm.text;
    const nativeMeaning = outIsToEn ? indicForm.text : matchedConcept.en;
    const baseTip = outIsToEn
      ? matchedConcept.tipToEn
      : matchedConcept.tipToIndic;

    return {
      ok: true,
      provider: "local-mitthu",
      model: "mitthu-coach-v2",
      latencyMs: Math.max(12, Date.now() - started),
      fallbackReason,
      replyText: outIsToEn
        ? `${cheer} Say smoothly in English: "${matchedConcept.en}"`
        : `${cheer} In natural ${outLang.name}: "${indicForm.text}" (${indicForm.roman})`,
      spokenText: `${outLang.cheerPraiseWord} ${targetText}`,
      naturalCorrection: targetText,
      translation: nativeMeaning,
      transliteration: indicForm.roman,
      tip: buildDeliveryCoachingTip(baseTip, req.speechAnalysis),
      codeMixPercent,
      quizScore: req.mode === "quiz" ? 4 : null,
      suggestedPhrase: {
        target: targetText,
        native: nativeMeaning,
        transliteration: indicForm.roman,
      },
    };
  }

  // 5. Scenario-aware coaching in Deep Mode across all 10 tracks
  if (req.mode === "deep" && req.scenarioId) {
    const sc = DEEP_SCENARIOS.find((s) => s.id === req.scenarioId);
    if (sc) {
      const opener = sc.opening[req.track];
      const cheer = getProfileCheer(req.profile, req.track, req.userName);
      const cleanEcho =
        sc.sampleReplies[req.track]?.[1] ||
        sc.sampleReplies[req.track]?.[0] ||
        opener.translation;
      const translit = ANY_INDIC_RE.test(cleanEcho)
        ? transliterateIndicToRoman(cleanEcho, indicLangId)
        : cleanEcho;

      return {
        ok: true,
        provider: "local-mitthu",
        model: "mitthu-coach-v2",
        latencyMs: Math.max(12, Date.now() - started),
        fallbackReason,
        replyText: `${cheer} In "${sc.title}", echo: "${cleanEcho}". What would you say next?`,
        spokenText: `${lang.cheerPraiseWord} Try echoing: ${cleanEcho}`,
        naturalCorrection: cleanEcho,
        translation: opener.translation,
        transliteration: translit,
        tip: buildDeliveryCoachingTip(opener.hint.slice(0, 72), req.speechAnalysis),
        codeMixPercent,
        quizScore: null,
        suggestedPhrase: {
          target: cleanEcho,
          native: opener.translation,
          transliteration: translit,
        },
      };
    }
  }

  // 6. Smart script-aware unseen utterance fallback
  return buildUnseenFallbackResponse(req, effectiveTrack, fallbackReason, started);
}

/**
 * Safely parses & validates LLM JSON output into MitthuResponse.
 */
export function normalizeMitthuPayload(
  rawText: string,
  req: MitthuRequest,
  provider: MitthuResponse["provider"],
  model: string,
  latencyMs: number
): MitthuResponse | null {
  try {
    const cleaned = rawText
      .trim()
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/```$/i, "")
      .trim();

    const firstBrace = cleaned.indexOf("{");
    const lastBrace = cleaned.lastIndexOf("}");
    const jsonSlice =
      firstBrace !== -1 && lastBrace > firstBrace
        ? cleaned.slice(firstBrace, lastBrace + 1)
        : cleaned;

    const parsed = JSON.parse(jsonSlice) as Partial<MitthuResponse>;
    if (!parsed.replyText && !parsed.spokenText) {
      return null;
    }

    const computedMix = computeCodeMixPercent(req.userText, req.track);
    const codeMixPercent =
      typeof parsed.codeMixPercent === "number" &&
      !Number.isNaN(parsed.codeMixPercent)
        ? Math.max(0, Math.min(100, Math.round(parsed.codeMixPercent)))
        : computedMix;

    const quizScore =
      req.mode === "quiz"
        ? typeof parsed.quizScore === "number" &&
          !Number.isNaN(parsed.quizScore)
          ? Math.max(1, Math.min(5, Math.round(parsed.quizScore)))
          : 4
        : null;

    const sp = parsed.suggestedPhrase;
    const suggestedPhrase: SuggestedPhrase | null =
      sp && typeof sp.target === "string" && sp.target.trim()
        ? {
            target: sp.target.trim(),
            native: (sp.native ?? parsed.translation ?? "").trim(),
            transliteration: (
              sp.transliteration ??
              parsed.transliteration ??
              ""
            ).trim(),
          }
        : null;

    return {
      ok: true,
      provider,
      model,
      latencyMs,
      fallbackReason: null,
      replyText: String(parsed.replyText ?? parsed.spokenText ?? "").trim(),
      spokenText: String(parsed.spokenText ?? parsed.replyText ?? "")
        .trim()
        .slice(0, 420),
      naturalCorrection:
        parsed.naturalCorrection === null ||
        parsed.naturalCorrection === undefined
          ? null
          : String(parsed.naturalCorrection).trim() || null,
      translation: String(parsed.translation ?? "").trim(),
      transliteration: String(parsed.transliteration ?? "").trim(),
      tip: String(
        parsed.tip ?? "Keep speaking aloud—you are building real confidence!"
      )
        .trim()
        .slice(0, 140),
      codeMixPercent,
      quizScore,
      suggestedPhrase,
    };
  } catch {
    return null;
  }
}
