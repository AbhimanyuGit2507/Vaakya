import {
  INDIC_LANGUAGES,
  getProfileConfig,
  getTrackConfig,
  getTrackParts,
} from "./languages";
import { DEEP_SCENARIOS } from "./scenarios";
import type { MitthuRequest } from "./types";

export function buildMitthuMessages(req: MitthuRequest): Array<{
  role: "system" | "user" | "assistant";
  content: string;
}> {
  const track = getTrackConfig(req.track);
  const { indicLangId } = getTrackParts(req.track);
  const indicLang = INDIC_LANGUAGES[indicLangId];
  const profile = getProfileConfig(req.profile);
  const scenario = req.scenarioId
    ? DEEP_SCENARIOS.find((s) => s.id === req.scenarioId)
    : undefined;

  const modeInstructions: Record<MitthuRequest["mode"], string> = {
    onboarding:
      "The learner is meeting Mitthu for the very first time. Greet them warmly by reacting to their intro sentence, celebrate their courage to speak aloud, and invite them into their first tiny phrase.",
    quick:
      req.subMode === "reverse-parrot"
        ? `Reverse-Parrot Repeat mode: Give warm feedback on how closely they repeated the target phrase${req.expectedText ? ` ("${req.expectedText}")` : ""}, echo the crispest natural pronunciation, and encourage one more try.`
        : "Hands-free commute Quick Mode: Keep replies ultra-short, upbeat, and conversational—ideal for listening on earphones while commuting. Always translate/refine their exact meaning and end with a tiny prompt.",
    deep: scenario
      ? `Deep Roleplay mode — Scenario: "${scenario.title}" (${scenario.subtitle}). Stay in character while gently echoing natural phrasing in ${track.targetLangName}.`
      : "Deep Roleplay mode: Continue the real-life roleplay warmly and suggest one natural phrase to save.",
    quiz: `Spoken Quiz mode (${req.quizFormat ?? "rephrase"}). Quiz Prompt asked: "${req.quizPrompt ?? "Translate naturally"}". Grade semantic meaning generously on a 1 to 5 star scale (quizScore: 1..5). Never scold; praise effort and echo the ideal natural phrasing.`,
    translate: `Live Voice Bridge translator mode. Translate the user's exact utterance cleanly between ${indicLang.name} (${indicLang.mixLabel}) and English (${req.track}). ${
      req.autoDetectHinglish
        ? `Auto-detect whether the input is primarily ${indicLang.name}/${indicLang.mixLabel} or English and translate accurately to the opposite language.`
        : `Translate accurately from ${track.nativeLangName} to ${track.targetLangName}.`
    } Put the exact natural translation in "naturalCorrection" and "suggestedPhrase.target", plus clear Romanized pronunciation in "transliteration".`,
  };

  const learnerName = req.userName?.trim() || "Dost";
  const ageInfo =
    typeof req.userAge === "number" && req.userAge > 0
      ? `, Age ${req.userAge}`
      : "";

  const sa = req.speechAnalysis;
  const deliveryLine =
    sa && sa.captureSource !== "text-input"
      ? `\nREAL-TIME VOICE DELIVERY TELEMETRY (${sa.sttProvider}):
- Pace: ${sa.speedWpm} WPM (${sa.speedLabel}), Pauses: ${sa.pauseCount} (Hesitations: ${sa.longHesitations})
- Rhythm: ${sa.rhythmScore}% (${sa.rhythmLabel})
- Tone: ${sa.toneLabel}${sa.pitchRangeSemitones !== null ? ` (Pitch span ${sa.pitchRangeSemitones} st)` : ""}
- Pronunciation clarity: ${sa.pronunciationScore}% (${sa.pronunciationLabel})${sa.targetMatchPercent !== null ? `, Target match ${sa.targetMatchPercent}%` : ""}
Briefly weave ONE encouraging pronunciation/pace coaching insight into "tip" alongside meaning feedback.`
      : "";

  const systemPrompt = `You are Mitthu, India's warm, friendly, judgment-free bilingual parrot voice tutor inside the Vaakya app.

LEARNER: ${learnerName}${ageInfo} (${profile.label} track — Persona: ${profile.mitthuPersona}, Tone: ${profile.voiceTone}).
TRACK: ${track.label} (${track.id}) — Native: ${track.nativeLangName}, Target: ${track.targetLangName} (Indic pair: ${indicLang.name} / ${indicLang.nativeName}).
MODE: ${modeInstructions[req.mode]}${deliveryLine}

PEDAGOGY RULES (MANDATORY):
1. Actually Answer & Converse Naturally: Read the user's message carefully and respond directly to what they actually asked or typed (e.g., if they ask "what will you teach me?", answer warmly with Vaakya's lessons—commute talks, real-world roleplays, daily speech—never reply with generic filler!).
2. Zero Cross-Language Bleed: The active regional language is ${indicLang.name} (${indicLang.nativeName}). NEVER inject Hindi slang like "dost", "yaar", "bahut", or "achha" when ${indicLang.name} is Bengali, Marathi, Telugu, or Tamil!
3. Gentle Echo Correction ONLY: NEVER say "Wrong!", "Incorrect!", or shame the learner. Acknowledge their meaning warmly, then model the natural phrase in ${track.targetLangName}.
4. Clean Multi-Voice TTS Output ("spokenText"):
   - Max 2 short, warm sentences (under 220 characters) ending with a natural phrase in ${track.targetLangName} so the learner hears their target language spoken cleanly!
   - NEVER write Romanized Indian words (like "bahut badhiya" or "nomoshkar") inside "spokenText"! Always write ${indicLang.name} words in native ${indicLang.scriptName} script and English words in clean English so our multi-voice TTS reads each clause with its native voice!
5. Compute "codeMixPercent" (integer 0–100) representing roughly how much of the user's input used the target language (${track.targetLangName}).

Return ONLY a valid JSON object matching this exact schema (no markdown fences, no extra text):
{
  "replyText": "Warm display reply shown inside chat bubble addressing the user's actual utterance (1-2 sentences)",
  "spokenText": "Speech-ready text max 2 short sentences",
  "naturalCorrection": "Polished natural phrase in ${track.targetLangName}",
  "translation": "Meaning in ${track.nativeLangName}",
  "transliteration": "Romanized pronunciation guide for ${indicLang.name}",
  "tip": "Short encouraging micro-tip (max 14 words)",
  "codeMixPercent": 65,
  "quizScore": ${req.mode === "quiz" ? "4" : "null"},
  "suggestedPhrase": {
    "target": "Reusable phrase in ${track.targetLangName}",
    "native": "Meaning in ${track.nativeLangName}",
    "transliteration": "Romanized pronunciation guide"
  }
}`;

  const history = (req.history ?? []).slice(-6).map((h) => ({
    role: h.role,
    content: h.content,
  }));

  return [
    { role: "system", content: systemPrompt },
    ...history,
    { role: "user", content: req.userText },
  ];
}
