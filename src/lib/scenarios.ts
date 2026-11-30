import {
  INDIC_LANGUAGE_ORDER,
  INDIC_LANGUAGES,
  getTrackParts,
} from "./languages";
import { PHRASE_CONCEPTS, getConceptForm } from "./multilingual-catalog";
import type {
  LanguageTrack,
  LearnerProfile,
  QuizFormat,
} from "./types";

export interface DeepScenario {
  id: string;
  profile: LearnerProfile;
  title: string;
  subtitle: string;
  emoji: string;
  category: string;
  opening: Record<
    LanguageTrack,
    {
      prompt: string;
      spokenPrompt: string;
      translation: string;
      hint: string;
    }
  >;
  sampleReplies: Record<LanguageTrack, string[]>;
}

export interface QuizQuestion {
  id: string;
  format: QuizFormat;
  track: LanguageTrack;
  prompt: string;
  spokenPrompt: string;
  hint: string;
  idealAnswer: string;
  nativeMeaning: string;
  transliteration: string;
  keywords: string[];
}

export interface QuickDrillPrompt {
  id: string;
  track: LanguageTrack;
  prompt: string;
  reverseParrotPhrase: string;
  meaning: string;
  transliteration: string;
}

export interface SampleChip {
  label: string;
  text: string;
}

interface ScenarioTemplate {
  id: string;
  profile: LearnerProfile;
  title: string;
  subtitle: string;
  emoji: string;
  category: string;
  conceptId: string;
  enPromptToEn: string;
  enSpokenToEn: string;
  enHintToEn: string;
  enRepliesToEn: [string, string];
  enPromptToIndic: string;
  enSpokenToIndic: string;
}

const SCENARIO_TEMPLATES: ScenarioTemplate[] = [
  // KID SCENARIOS (3)
  {
    id: "kid-mango-tree",
    profile: "kid",
    title: "Lost Mango Tree Adventure",
    subtitle: "Help Mitthu find the golden mango!",
    emoji: "🥭",
    category: "Story",
    conceptId: "kids-mango-story",
    enPromptToEn:
      "Hey explorer! The naughty monkey hid our golden mango! Tell me in English: Where should we look first—near the river or behind the big tree?",
    enSpokenToEn:
      "Hey friend! The naughty monkey hid our golden mango! Tell me in English: Where should we look first?",
    enHintToEn: "Try: 'My favorite fruit is mango—let's look near the river!'",
    enRepliesToEn: [
      "Mera favorite mango river ke paas hoga!",
      "Let's look near the big tree by the river!",
    ],
    enPromptToIndic:
      "A friendly monkey hid our golden mango! Tell Mitthu your favorite fruit and ask to play near the river",
    enSpokenToIndic:
      "A monkey hid our golden mango! Tell Mitthu your favorite fruit and invite me to play!",
  },
  {
    id: "kid-rocket-moon",
    profile: "kid",
    title: "Rocket to the Moon",
    subtitle: "Greet your space crew and count down",
    emoji: "🚀",
    category: "Adventure",
    conceptId: "warm-greeting",
    enPromptToEn:
      "Zoom! You just landed on the Moon Base! Greet your space crew in English and ask how everyone is doing!",
    enSpokenToEn:
      "Zoom! You landed on the moon! Greet your space crew in English!",
    enHintToEn: "Try: 'Hello everyone! Nice to meet you—how are you doing today?'",
    enRepliesToEn: [
      "Hello crew, how are you today?",
      "Hello! Nice to meet you—how are you doing today?",
    ],
    enPromptToIndic:
      "You just met a friendly astronaut! Say hello warmly and ask how they are doing",
    enSpokenToIndic:
      "Rocket launch time! Greet your astronaut friend warmly!",
  },
  {
    id: "kid-new-friend",
    profile: "kid",
    title: "New Friend at School",
    subtitle: "Thank a classmate and invite them to play",
    emoji: "🎒",
    category: "Social",
    conceptId: "thank-you",
    enPromptToEn:
      "Your new classmate just shared their umbrella in the rain! Thank them warmly in English!",
    enSpokenToEn:
      "A classmate shared their umbrella with you! Say thank you warmly in English!",
    enHintToEn: "Try: 'Thank you so much—I really appreciate your help!'",
    enRepliesToEn: [
      "Thank you friend, aapne bahut help ki!",
      "Thank you so much—I really appreciate your help!",
    ],
    enPromptToIndic:
      "Your friend helped carry your heavy school bag! Say thank you warmly",
    enSpokenToIndic:
      "Your friend helped you today! Say thank you warmly!",
  },

  // STUDENT SCENARIOS (3)
  {
    id: "student-tech-interview",
    profile: "student",
    title: "Tech Interview Intro",
    subtitle: "Confident 30-second self-introduction",
    emoji: "💻",
    category: "Career",
    conceptId: "tech-interview",
    enPromptToEn:
      "I'm your friendly interviewer today! Tell me briefly about your favorite voice or software project you built.",
    enSpokenToEn:
      "Welcome to the interview! Tell me briefly about one project you enjoyed building.",
    enHintToEn: "Try: 'I built a voice-first language app with an offline fallback for reliability.'",
    enRepliesToEn: [
      "Maine ek voice learning app project banaya hai offline support ke saath.",
      "I built a voice-first language app with an offline fallback for reliability.",
    ],
    enPromptToIndic:
      "Explain your college project to a local mentor clearly without technical jargon",
    enSpokenToIndic:
      "Explain your college project clearly to a local mentor!",
  },
  {
    id: "student-college-viva",
    profile: "student",
    title: "College Viva Clarification",
    subtitle: "Ask a mentor to repeat slowly & politely",
    emoji: "🎓",
    category: "Campus",
    conceptId: "speak-slowly",
    enPromptToEn:
      "External examiner mode ON! Wait—the audio crackled on campus Wi-Fi. Politely ask the professor to speak slowly and repeat the question.",
    enSpokenToEn:
      "Campus audio is breaking up! Politely ask the examiner to repeat the question slowly.",
    enHintToEn: "Try: 'Could you please speak a little slowly and repeat that?'",
    enRepliesToEn: [
      "Sir thoda dheere repeat kar sakte hain please?",
      "Could you please speak a little slowly and repeat that?",
    ],
    enPromptToIndic:
      "Your professor is speaking very fast in viva—politely ask them to speak a bit slower",
    enSpokenToIndic:
      "Politely ask your mentor to speak a little more slowly!",
  },
  {
    id: "student-cafe-order",
    profile: "student",
    title: "Ordering at a New Café",
    subtitle: "Customize your tea or coffee naturally",
    emoji: "☕",
    category: "Social",
    conceptId: "cafe-chai-order",
    enPromptToEn:
      "Welcome to Bean & Chai! What would you like to order today, and how much sugar would you like?",
    enSpokenToEn:
      "Welcome to Bean and Chai! Order your favorite tea or coffee with less sugar!",
    enHintToEn: "Try: 'Could I get one hot ginger tea with less sugar, please?'",
    enRepliesToEn: [
      "Ek adrak chai kam sugar ke saath milegi please?",
      "Could I get one hot ginger tea with less sugar, please?",
    ],
    enPromptToIndic:
      "You're at a busy local stall—order one ginger tea with less sugar smoothly",
    enSpokenToIndic:
      "Order one hot ginger tea with less sugar!",
  },

  // ADULT SCENARIOS (4)
  {
    id: "adult-leave-request",
    profile: "adult",
    title: "Polite Leave Request to Boss",
    subtitle: "Clear, respectful request for tomorrow off",
    emoji: "📅",
    category: "Workplace",
    conceptId: "leave-request",
    enPromptToEn:
      "Morning! You need tomorrow off for an urgent family errand. Tell your manager politely in English.",
    enSpokenToEn:
      "You need tomorrow off for an urgent family matter. How will you ask your manager politely?",
    enHintToEn: "Try: 'Could I please take leave tomorrow for an urgent matter?'",
    enRepliesToEn: [
      "Sir kal urgent kaam hai, mujhe leave chahiye.",
      "Could I please take leave tomorrow for an urgent matter?",
    ],
    enPromptToIndic:
      "You need urgent leave tomorrow—make a polite, respectful request",
    enSpokenToIndic:
      "Politely request leave for tomorrow because of urgent work!",
  },
  {
    id: "adult-callback-5min",
    profile: "adult",
    title: "Quick Callback in 5 Minutes",
    subtitle: "Busy-day call etiquette with colleagues",
    emoji: "📞",
    category: "Workplace",
    conceptId: "callback-5min",
    enPromptToEn:
      "A coworker calls while you're stepping into a meeting. Tell them you'll call them back in 5 minutes!",
    enSpokenToEn:
      "A colleague just called while you are busy! Tell them you will call back in 5 minutes.",
    enHintToEn: "Try: 'I will call you back in 5 minutes.'",
    enRepliesToEn: [
      "मैं आपको 5 मिनट में वापस कॉल करता हूं",
      "I will call you back in 5 minutes.",
    ],
    enPromptToIndic:
      "Tell your colleague politely that you'll call back in five minutes",
    enSpokenToIndic:
      "Tell your colleague you will call them back in 5 minutes!",
  },
  {
    id: "adult-delivery-gate",
    profile: "adult",
    title: "Delivery Rider Coordination",
    subtitle: "Guide a parcel rider cleanly at the gate",
    emoji: "📦",
    category: "Daily Calls",
    conceptId: "delivery-gate",
    enPromptToEn:
      "Your parcel rider is calling from outside the apartment! Give clear instructions about the main gate.",
    enSpokenToEn:
      "Your delivery rider is calling! Tell them about standing near the main gate.",
    enHintToEn: "Try: 'I am standing near the main gate with your parcel, please call.'",
    enRepliesToEn: [
      "Main main gate ke paas khada hoon, call kar lena.",
      "I am standing near the main gate, please call when you arrive.",
    ],
    enPromptToIndic:
      "Tell your delivery rider you're waiting near the main gate and ask them to call",
    enSpokenToIndic:
      "Guide your delivery rider to call when reaching the main gate!",
  },
  {
    id: "adult-clinic-visit",
    profile: "adult",
    title: "Doctor & Pharmacy Visit",
    subtitle: "Describe mild fever & check tablet timing",
    emoji: "🩺",
    category: "Health",
    conceptId: "doctor-clinic",
    enPromptToEn:
      "Hello! I'm Dr. Rao. Tell me what symptoms you noticed since last night and ask about medicine timing.",
    enSpokenToEn:
      "Hello! Tell the doctor about your mild fever and ask whether to take medicine after food.",
    enHintToEn: "Try: 'I have had a mild fever since last night; do I take this after food?'",
    enRepliesToEn: [
      "Kal raat se halka fever hai, medicine khane ke baad leni hai?",
      "I have had a mild fever since last night; do I take this after food?",
    ],
    enPromptToIndic:
      "Describe mild fever since last night and confirm whether to take tablets after food",
    enSpokenToIndic:
      "Tell the doctor about a mild fever and check medicine timing!",
  },
];

function getConceptById(id: string) {
  return PHRASE_CONCEPTS.find((c) => c.id === id) ?? PHRASE_CONCEPTS[0];
}

function buildDeepScenarios(): DeepScenario[] {
  return SCENARIO_TEMPLATES.map((tpl) => {
    const concept = getConceptById(tpl.conceptId);
    const opening = {} as DeepScenario["opening"];
    const sampleReplies = {} as DeepScenario["sampleReplies"];

    for (const langId of INDIC_LANGUAGE_ORDER) {
      const lang = INDIC_LANGUAGES[langId];
      const form = getConceptForm(concept, langId);
      const toEn = `${langId}-to-en` as LanguageTrack;
      const fromEn = `en-to-${langId}` as LanguageTrack;

      opening[toEn] = {
        prompt: tpl.enPromptToEn,
        spokenPrompt: tpl.enSpokenToEn,
        translation: form.text,
        hint: tpl.enHintToEn,
      };
      sampleReplies[toEn] = [
        langId === "hi" ? tpl.enRepliesToEn[0] : form.roman,
        tpl.enRepliesToEn[1],
      ];

      opening[fromEn] = {
        prompt: `${tpl.enPromptToIndic} in natural ${lang.name}!`,
        spokenPrompt: `${tpl.enSpokenToIndic} Say it in natural ${lang.name}!`,
        translation: form.text,
        hint: `Try (${lang.name}): '${form.roman}'`,
      };
      sampleReplies[fromEn] = [form.roman, form.text];
    }

    return {
      id: tpl.id,
      profile: tpl.profile,
      title: tpl.title,
      subtitle: tpl.subtitle,
      emoji: tpl.emoji,
      category: tpl.category,
      opening,
      sampleReplies,
    };
  });
}

export const DEEP_SCENARIOS: DeepScenario[] = buildDeepScenarios();

const QUIZ_SLOTS: Array<{
  format: QuizFormat;
  conceptId: string;
  completeBlankEn: string;
  completeBlankIndicHint: string;
  rapidLabel: string;
}> = [
  {
    format: "rephrase",
    conceptId: "leave-request",
    completeBlankEn: "Could I please take ___ tomorrow for an urgent matter?",
    completeBlankIndicHint: "Use the polite leave word!",
    rapidLabel: "Ask manager politely for tomorrow off",
  },
  {
    format: "rephrase",
    conceptId: "callback-5min",
    completeBlankEn: "I will ___ you back in 5 minutes.",
    completeBlankIndicHint: "Use 'call'!",
    rapidLabel: "Tell someone you'll call back in 5 minutes",
  },
  {
    format: "complete",
    conceptId: "traffic-late",
    completeBlankEn: "I am stuck in ___, so I will reach in ten minutes.",
    completeBlankIndicHint: "Say the delay reason!",
    rapidLabel: "Give a clear 10-minute ETA in traffic",
  },
  {
    format: "complete",
    conceptId: "speak-slowly",
    completeBlankEn: "Could you please speak a little ___ and repeat that?",
    completeBlankIndicHint: "Ask them to slow down!",
    rapidLabel: "Ask someone politely to slow down",
  },
  {
    format: "rapid",
    conceptId: "thank-you",
    completeBlankEn: "Thank you so much—I really ___ your help!",
    completeBlankIndicHint: "Say 'appreciate'!",
    rapidLabel: "Express warm gratitude for help",
  },
  {
    format: "rapid",
    conceptId: "metro-direction",
    completeBlankEn: "Excuse me, could you tell me where the ___ station is?",
    completeBlankIndicHint: "Ask about the metro station!",
    rapidLabel: "Ask politely where the metro station is",
  },
  {
    format: "rephrase",
    conceptId: "ask-price",
    completeBlankEn: "How ___ does this cost?",
    completeBlankIndicHint: "Ask the price politely!",
    rapidLabel: "Ask the price at a local shop",
  },
  {
    format: "complete",
    conceptId: "warm-greeting",
    completeBlankEn: "Hello! Nice to meet you—___ are you doing today?",
    completeBlankIndicHint: "Ask how they are!",
    rapidLabel: "Greet someone warmly and ask how they are",
  },
];

function extractKeywords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[.,?!।—'"]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 2);
}

function buildQuizQuestions(): QuizQuestion[] {
  const out: QuizQuestion[] = [];
  for (const langId of INDIC_LANGUAGE_ORDER) {
    const lang = INDIC_LANGUAGES[langId];
    for (let i = 0; i < QUIZ_SLOTS.length; i += 1) {
      const slot = QUIZ_SLOTS[i];
      const concept = getConceptById(slot.conceptId);
      const form = getConceptForm(concept, langId);

      // <lang> -> EN
      const toEnTrack = `${langId}-to-en` as LanguageTrack;
      out.push({
        id: `q-${langId}-en-${slot.format}-${i}`,
        format: slot.format,
        track: toEnTrack,
        prompt:
          slot.format === "complete"
            ? `Complete aloud in English: '${slot.completeBlankEn}'`
            : slot.format === "rapid"
              ? `Rapid Fire: ${slot.rapidLabel}`
              : `Say in natural English (${lang.name}): '${form.roman}'`,
        spokenPrompt:
          slot.format === "complete"
            ? `Complete aloud in English: ${slot.completeBlankEn.replace("___", "blank")}`
            : `How do you say this naturally in English: ${concept.en}`,
        hint:
          slot.format === "complete"
            ? slot.completeBlankIndicHint
            : `Try: '${concept.en}'`,
        idealAnswer: concept.en,
        nativeMeaning: form.text,
        transliteration: form.roman,
        keywords: Array.from(
          new Set([...extractKeywords(concept.en), ...extractKeywords(form.roman)])
        ).slice(0, 10),
      });

      // EN -> <lang>
      const enToTrack = `en-to-${langId}` as LanguageTrack;
      out.push({
        id: `q-en-${langId}-${slot.format}-${i}`,
        format: slot.format,
        track: enToTrack,
        prompt:
          slot.format === "complete"
            ? `Say the full ${lang.name} phrase aloud: '${concept.en}'`
            : slot.format === "rapid"
              ? `Rapid Fire (${lang.name}): ${slot.rapidLabel}`
              : `Say in natural ${lang.name}: '${concept.en}'`,
        spokenPrompt: `How do you say in warm ${lang.name}: ${concept.en}`,
        hint: `Try (${lang.name}): '${form.roman}'`,
        idealAnswer: form.text,
        nativeMeaning: concept.en,
        transliteration: form.roman,
        keywords: Array.from(
          new Set([
            ...extractKeywords(form.text),
            ...extractKeywords(form.roman),
            ...extractKeywords(concept.en),
          ])
        ).slice(0, 10),
      });
    }
  }
  return out;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = buildQuizQuestions();

function buildQuickDrills(): QuickDrillPrompt[] {
  const coreConceptIds = [
    "callback-5min",
    "leave-request",
    "traffic-late",
    "cafe-chai-order",
    "speak-slowly",
    "delivery-gate",
    "ask-price",
    "thank-you",
  ];
  const drills: QuickDrillPrompt[] = [];

  for (const langId of INDIC_LANGUAGE_ORDER) {
    const lang = INDIC_LANGUAGES[langId];
    for (const cid of coreConceptIds) {
      const c = getConceptById(cid);
      const form = getConceptForm(c, langId);

      drills.push({
        id: `qd-${langId}-to-en-${cid}`,
        track: `${langId}-to-en` as LanguageTrack,
        prompt: `How would you say naturally in English (${lang.name}): '${form.roman}'?`,
        reverseParrotPhrase: c.en,
        meaning: form.text,
        transliteration: form.roman,
      });

      drills.push({
        id: `qd-en-to-${langId}-${cid}`,
        track: `en-to-${langId}` as LanguageTrack,
        prompt: `How would you say warmly in ${lang.name}: '${c.en}'?`,
        reverseParrotPhrase: form.text,
        meaning: c.en,
        transliteration: form.roman,
      });
    }
  }

  return drills;
}

export const QUICK_DRILLS: QuickDrillPrompt[] = buildQuickDrills();

const CONCEPT_CHIP_LABELS: Record<string, string> = {
  "callback-5min": "5-min call",
  "leave-request": "Urgent leave",
  "delivery-gate": "Delivery gate",
  "traffic-late": "Traffic ETA",
  "tech-interview": "Project intro",
  "cafe-chai-order": "Chai order",
  "speak-slowly": "Speak slowly",
  "kids-mango-story": "Mango story",
  "warm-greeting": "Say hello",
  "thank-you": "Thank you",
};

export function getSampleChips(
  mode: string,
  track: LanguageTrack,
  profile: LearnerProfile,
  scenarioId?: string
): SampleChip[] {
  const { indicLangId, isToEnglish } = getTrackParts(track);
  const lang = INDIC_LANGUAGES[indicLangId];

  if (mode === "translate") {
    const pickIds = ["callback-5min", "leave-request", "delivery-gate", "speak-slowly"];
    return pickIds.map((cid) => {
      const c = getConceptById(cid);
      const form = getConceptForm(c, indicLangId);
      return {
        label: CONCEPT_CHIP_LABELS[cid] ?? c.category,
        text: isToEnglish ? form.text : c.en,
      };
    });
  }

  if (mode === "deep" && scenarioId) {
    const found = DEEP_SCENARIOS.find((s) => s.id === scenarioId);
    if (found) {
      const replies = found.sampleReplies[track];
      return [
        { label: `${lang.mixLabel} try`, text: replies[0] },
        { label: "Confident try", text: replies[1] },
        {
          label: "Ask Mitthu hint",
          text: isToEnglish
            ? `Mitthu, how do I say this naturally in English?`
            : `Mitthu, how do I say this warmly in ${lang.name}?`,
        },
        {
          label: "Speak slowly",
          text: getConceptForm(getConceptById("speak-slowly"), indicLangId).roman,
        },
      ];
    }
  }

  if (mode === "quiz") {
    const pickIds = ["leave-request", "callback-5min", "traffic-late", "thank-you"];
    return pickIds.map((cid) => {
      const c = getConceptById(cid);
      const form = getConceptForm(c, indicLangId);
      return {
        label: CONCEPT_CHIP_LABELS[cid] ?? c.category,
        text: isToEnglish ? c.en : form.roman,
      };
    });
  }

  // Quick Mode per profile
  const byProfile: Record<LearnerProfile, string[]> = {
    kid: ["kids-mango-story", "warm-greeting", "thank-you", "cafe-chai-order"],
    student: ["callback-5min", "tech-interview", "cafe-chai-order", "speak-slowly"],
    adult: ["callback-5min", "leave-request", "delivery-gate", "traffic-late"],
  };

  return byProfile[profile].map((cid) => {
    const c = getConceptById(cid);
    const form = getConceptForm(c, indicLangId);
    return {
      label: CONCEPT_CHIP_LABELS[cid] ?? c.category,
      text: isToEnglish ? form.text : c.en,
    };
  });
}

export function getExpectedTextForContext(opts: {
  mode: string;
  track: LanguageTrack;
  scenarioId?: string;
  quizPrompt?: string;
  subMode?: string;
  reverseParrotPhrase?: string;
}): string | undefined {
  if (opts.reverseParrotPhrase) return opts.reverseParrotPhrase;

  if (opts.mode === "quiz" && opts.quizPrompt) {
    const qLower = opts.quizPrompt.toLowerCase();
    const match = QUIZ_QUESTIONS.find(
      (q) => q.track === opts.track && q.prompt.toLowerCase() === qLower
    );
    if (match) return match.idealAnswer;
  }

  if (opts.mode === "deep" && opts.scenarioId) {
    const sc = DEEP_SCENARIOS.find((s) => s.id === opts.scenarioId);
    if (sc) return sc.sampleReplies[opts.track]?.[1];
  }

  return undefined;
}
