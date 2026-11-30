import type {
  IndicLanguageId,
  LanguageTrack,
  LearnerProfile,
  TrackDirection,
} from "./types";

export interface IndicLanguagePack {
  id: IndicLanguageId;
  shortCode: string;
  name: string;
  nativeName: string;
  scriptName: string;
  bcp47: string;
  whisperCode: string;
  mixLabel: string;
  scriptRegex: RegExp;
  edgeVoiceFemale: string;
  edgeVoiceMale: string;
  sarvamSpeaker: string | null;
  helloWord: string;
  helloRoman: string;
  culturalCity: string;
  unit1Title: string;
  unit2Title: string;
  welcomeSentence: string;
  welcomeRoman: string;
  praiseKid: string;
  praiseStudent: string;
  praiseAdult: string;
  cheerPraiseWord: string;
  defaultHelpPhrase: string;
  defaultHelpRoman: string;
}

export interface TrackConfig {
  id: LanguageTrack;
  indicLangId: IndicLanguageId;
  direction: TrackDirection;
  isToEnglish: boolean;
  label: string;
  shortLabel: string;
  description: string;
  nativeLangName: string;
  nativeScriptName: string;
  targetLangName: string;
  nativeBcp47: string;
  targetBcp47: string;
  sttHint: string;
  ttsDefaultLang: string;
  ttsEdgeVoiceTarget: string;
  ttsEdgeVoiceNative: string;
  sampleGreeting: string;
  status: "active";
}

export interface UpcomingLanguageConfig {
  code: string;
  name: string;
  nativeName: string;
  bcp47: string;
  pairTrack: string;
  edgeVoice: string;
  status: "coming-soon";
}

export interface ProfileConfig {
  id: LearnerProfile;
  label: string;
  ageGroup: string;
  tagline: string;
  mitthuPersona: string;
  voiceTone: string;
  accentColor: string;
  sampleDialogue: {
    user: string;
    mitthu: string;
  };
}

export const INDIC_LANGUAGES: Record<IndicLanguageId, IndicLanguagePack> = {
  hi: {
    id: "hi",
    shortCode: "HI",
    name: "Hindi",
    nativeName: "हिन्दी",
    scriptName: "हिन्दी",
    bcp47: "hi-IN",
    whisperCode: "hi",
    mixLabel: "Hinglish",
    scriptRegex: /[\u0900-\u097F]/,
    edgeVoiceFemale: "hi-IN-SwaraNeural",
    edgeVoiceMale: "hi-IN-MadhurNeural",
    sarvamSpeaker: "ishita_enhi_companion",
    helloWord: "नमस्ते",
    helloRoman: "Namaste",
    culturalCity: "Delhi & Jaipur",
    unit1Title: "Everyday Confidence & Calls",
    unit2Title: "Delhi Metro, Office & Chai Stall",
    welcomeSentence:
      "अरे वाह! आपकी आवाज़ सुनकर बहुत अच्छा लगा। चलिए बिना झिझक बोलते हैं!",
    welcomeRoman:
      "Arre wah! Aapki awaaz sunkar bahut achha laga! Chaliye bina jhijhak bolte hain.",
    praiseKid: "शाबाश छोटे दोस्त! बहुत प्यारा बोला!",
    praiseStudent: "ज़बरदस्त प्रवाह! बिल्कुल नेचुरल लग रहा है!",
    praiseAdult: "बहुत बढ़िया! आपने बिल्कुल स्पष्ट और विनम्रता से कहा।",
    cheerPraiseWord: "अरे वाह!",
    defaultHelpPhrase: "क्या आप इसमें मेरी मदद कर सकते हैं?",
    defaultHelpRoman: "Kya aap ismein meri madad kar sakte hain?",
  },
  bn: {
    id: "bn",
    shortCode: "BN",
    name: "Bengali",
    nativeName: "বাংলা",
    scriptName: "বাংলা",
    bcp47: "bn-IN",
    whisperCode: "bn",
    mixLabel: "Benglish",
    scriptRegex: /[\u0980-\u09FF]/,
    edgeVoiceFemale: "bn-IN-TanishaaNeural",
    edgeVoiceMale: "bn-IN-BashkarNeural",
    sarvamSpeaker: null,
    helloWord: "নমস্কার",
    helloRoman: "Nomoshkar",
    culturalCity: "Kolkata & Howrah",
    unit1Title: "Warm Greetings & Daily Flow",
    unit2Title: "Park Street Café, Metro & Office",
    welcomeSentence:
      "দারুণ! আপনার কণ্ঠ শুনে খুব ভালো লাগলো। চলুন ভয় ছাড়াই কথা শুরু করি!",
    welcomeRoman:
      "Darun! Apnar kontho shune khub bhalo laglo! Cholun bhoy chharai kotha shuru kori.",
    praiseKid: "বাহ দারুণ বন্ধু! খুব সুন্দর বলেছ!",
    praiseStudent: "অসাধারণ! একদম স্বাভাবিক শোনাচ্ছে!",
    praiseAdult: "খুব সুন্দর! আপনি খুব স্পষ্ট এবং ভদ্রভাবে বলেছেন।",
    cheerPraiseWord: "দারুণ!",
    defaultHelpPhrase: "আপনি কি এতে আমাকে সাহায্য করতে পারবেন?",
    defaultHelpRoman: "Apni ki ete amake sahajjo korte parben?",
  },
  mr: {
    id: "mr",
    shortCode: "MR",
    name: "Marathi",
    nativeName: "मराठी",
    scriptName: "मराठी",
    bcp47: "mr-IN",
    whisperCode: "mr",
    mixLabel: "Marathish",
    scriptRegex: /[\u0900-\u097F]/,
    edgeVoiceFemale: "mr-IN-AarohiNeural",
    edgeVoiceMale: "mr-IN-ManoharNeural",
    sarvamSpeaker: null,
    helloWord: "नमस्कार",
    helloRoman: "Namaskar",
    culturalCity: "Pune & Mumbai",
    unit1Title: "Clear Everyday Speaking",
    unit2Title: "Pune IT Park, Local Train & Market",
    welcomeSentence:
      "अरे वा! तुमचा आवाज ऐकून खूप छान वाटले. चला बिनधास्त बोलायला सुरुवात करूया!",
    welcomeRoman:
      "Arre wa! Tumcha aawaj aikun khup chhan watle! Chala bindhast bolayala suruwat karuya.",
    praiseKid: "शाब्बास मित्रा! खूप छान बोललास!",
    praiseStudent: "मस्त फ्लो आहे! अगदी सहज वाटत आहे!",
    praiseAdult: "खूप छान! तुम्ही अगदी स्पष्ट आणि नम्रपणे बोललात.",
    cheerPraiseWord: "खूप छान!",
    defaultHelpPhrase: "तुम्ही मला यात मदत करू शकाल का?",
    defaultHelpRoman: "Tumhi mala yaat madat karu shakal ka?",
  },
  te: {
    id: "te",
    shortCode: "TE",
    name: "Telugu",
    nativeName: "తెలుగు",
    scriptName: "తెలుగు",
    bcp47: "te-IN",
    whisperCode: "te",
    mixLabel: "Tenglish",
    scriptRegex: /[\u0C00-\u0C7F]/,
    edgeVoiceFemale: "te-IN-ShrutiNeural",
    edgeVoiceMale: "te-IN-MohanNeural",
    sarvamSpeaker: null,
    helloWord: "నమస్కారం",
    helloRoman: "Namaskaram",
    culturalCity: "Hyderabad & Vizag",
    unit1Title: "Confident Daily Conversations",
    unit2Title: "Hitec City Standup, Tiffin & Travel",
    welcomeSentence:
      "చాలా బాగుంది! మీ గొంతు వినడం చాలా సంతోషంగా ఉంది. భయం లేకుండా మాట్లాడదాం!",
    welcomeRoman:
      "Chala bagundi! Mee gonthu vinadam chala santhoshanga undi! Bhayam lekunda matladadam.",
    praiseKid: "భలే చెప్పావు నేస్తం! సూపర్!",
    praiseStudent: "సూపర్ ఫ్లో! చాలా సహజంగా ఉంది!",
    praiseAdult: "చాలా బాగుంది! మీరు చాలా స్పష్టంగా మరియు మర్యాదగా చెప్పారు.",
    cheerPraiseWord: "చాలా బాగుంది!",
    defaultHelpPhrase: "దయచేసి నాకు ఇందులో సహాయం చేయగలరా?",
    defaultHelpRoman: "Dayachesi naaku indulo sahayam cheyagalara?",
  },
  ta: {
    id: "ta",
    shortCode: "TA",
    name: "Tamil",
    nativeName: "தமிழ்",
    scriptName: "தமிழ்",
    bcp47: "ta-IN",
    whisperCode: "ta",
    mixLabel: "Tanglish",
    scriptRegex: /[\u0B80-\u0BFF]/,
    edgeVoiceFemale: "ta-IN-PallaviNeural",
    edgeVoiceMale: "ta-IN-ValluvarNeural",
    sarvamSpeaker: null,
    helloWord: "வணக்கம்",
    helloRoman: "Vanakkam",
    culturalCity: "Chennai & Madurai",
    unit1Title: "Confident Everyday Speech",
    unit2Title: "T. Nagar Shops, Filter Coffee & Express",
    welcomeSentence:
      "அருமை! உங்கள் குரலைக் கேட்க மகிழ்ச்சியாக உள்ளது. தயக்கமின்றி பேசத் தொடங்கலாம்!",
    welcomeRoman:
      "Arumai! Ungal kuralai ketka magizhchiyaaga ulladhu! Thayakkam indri pesalaam.",
    praiseKid: "சபாஷ் நண்பா! சூப்பரா பேசினே!",
    praiseStudent: "செம ஃப்ளோ! ரொம்ப இயல்பா இருக்கு!",
    praiseAdult: "மிக நன்று! மிகவும் தெளிவாகவும் பணிவாகவும் பேசினீர்கள்.",
    cheerPraiseWord: "மிக நன்று!",
    defaultHelpPhrase: "தயவுசெய்து எனக்கு இதில் உதவ முடியுமா?",
    defaultHelpRoman: "Thayavuseithu enaku idhil udhava mudiyuma?",
  },
};

export const INDIC_LANGUAGE_ORDER: IndicLanguageId[] = [
  "hi",
  "bn",
  "mr",
  "te",
  "ta",
];

function buildTrackConfig(
  indicLangId: IndicLanguageId,
  direction: TrackDirection
): TrackConfig {
  const lang = INDIC_LANGUAGES[indicLangId];
  const isToEnglish = direction === "to-en";
  const id = (
    isToEnglish ? `${indicLangId}-to-en` : `en-to-${indicLangId}`
  ) as LanguageTrack;

  return {
    id,
    indicLangId,
    direction,
    isToEnglish,
    label: isToEnglish
      ? `Learn English via ${lang.name}`
      : `Learn ${lang.name} via English`,
    shortLabel: isToEnglish
      ? `${lang.shortCode} → EN`
      : `EN → ${lang.shortCode}`,
    description: isToEnglish
      ? `Speak naturally in ${lang.name} or ${lang.mixLabel}; Mitthu helps you flow into confident English.`
      : `Start in comfortable English; Mitthu gently guides you into warm, everyday spoken ${lang.name}.`,
    nativeLangName: isToEnglish ? lang.name : "English",
    nativeScriptName: isToEnglish ? lang.nativeName : "English",
    targetLangName: isToEnglish ? "English" : lang.name,
    nativeBcp47: isToEnglish ? lang.bcp47 : "en-IN",
    targetBcp47: isToEnglish ? "en-IN" : lang.bcp47,
    sttHint: isToEnglish ? lang.bcp47 : "en-IN",
    ttsDefaultLang: lang.bcp47,
    ttsEdgeVoiceTarget: isToEnglish
      ? "en-IN-NeerjaExpressiveNeural"
      : lang.edgeVoiceFemale,
    ttsEdgeVoiceNative: isToEnglish
      ? lang.edgeVoiceFemale
      : "en-IN-NeerjaExpressiveNeural",
    sampleGreeting: isToEnglish
      ? `${lang.helloRoman} dost! Main Mitthu hoon—let's speak with zero fear!`
      : `${lang.helloRoman} friend! I am Mitthu. Let's speak natural ${lang.name} step by step!`,
    status: "active",
  };
}

export const LANGUAGE_TRACKS: Record<LanguageTrack, TrackConfig> = {
  "hi-to-en": buildTrackConfig("hi", "to-en"),
  "en-to-hi": buildTrackConfig("hi", "from-en"),
  "bn-to-en": buildTrackConfig("bn", "to-en"),
  "en-to-bn": buildTrackConfig("bn", "from-en"),
  "mr-to-en": buildTrackConfig("mr", "to-en"),
  "en-to-mr": buildTrackConfig("mr", "from-en"),
  "te-to-en": buildTrackConfig("te", "to-en"),
  "en-to-te": buildTrackConfig("te", "from-en"),
  "ta-to-en": buildTrackConfig("ta", "to-en"),
  "en-to-ta": buildTrackConfig("ta", "from-en"),
};

export const ALL_TRACK_IDS = Object.keys(LANGUAGE_TRACKS) as LanguageTrack[];

export function isValidTrack(value: unknown): value is LanguageTrack {
  return typeof value === "string" && value in LANGUAGE_TRACKS;
}

export function getTrackParts(track: LanguageTrack): {
  indicLangId: IndicLanguageId;
  direction: TrackDirection;
  isToEnglish: boolean;
} {
  const cfg = LANGUAGE_TRACKS[track] ?? LANGUAGE_TRACKS["hi-to-en"];
  return {
    indicLangId: cfg.indicLangId,
    direction: cfg.direction,
    isToEnglish: cfg.isToEnglish,
  };
}

export function makeTrack(
  indicLangId: IndicLanguageId,
  direction: TrackDirection
): LanguageTrack {
  return (
    direction === "to-en" ? `${indicLangId}-to-en` : `en-to-${indicLangId}`
  ) as LanguageTrack;
}

export function swapTrackDirection(track: LanguageTrack): LanguageTrack {
  const { indicLangId, direction } = getTrackParts(track);
  return makeTrack(indicLangId, direction === "to-en" ? "from-en" : "to-en");
}

/**
 * Detects which Indian script appears inside mixed text (useful for routing
 * Edge Neural TTS, Web SpeechSynthesis, and code-mix detection).
 */
export function detectIndicLanguageFromText(
  text: string,
  preferredIndic?: IndicLanguageId
): IndicLanguageId | null {
  if (/[\u0980-\u09FF]/.test(text)) return "bn";
  if (/[\u0C00-\u0C7F]/.test(text)) return "te";
  if (/[\u0B80-\u0BFF]/.test(text)) return "ta";
  if (/[\u0900-\u097F]/.test(text)) {
    return preferredIndic === "mr" ? "mr" : "hi";
  }
  return null;
}

export function detectBcp47FromText(
  text: string,
  fallbackBcp47 = "en-IN",
  preferredIndic?: IndicLanguageId
): string {
  const effectivePreferred =
    preferredIndic ??
    (fallbackBcp47.toLowerCase().startsWith("mr") ? "mr" : undefined);
  const detectedIndic = detectIndicLanguageFromText(text, effectivePreferred);
  if (detectedIndic) {
    return INDIC_LANGUAGES[detectedIndic].bcp47;
  }
  return fallbackBcp47 || "en-IN";
}

export function getVoiceForBcp47(languageCode: string): {
  bcp47: string;
  edgeVoice: string;
  sarvamSpeaker: string | null;
  whisperCode: string;
} {
  const lower = (languageCode || "en-IN").toLowerCase();
  const matched = INDIC_LANGUAGE_ORDER.map((id) => INDIC_LANGUAGES[id]).find(
    (pack) =>
      lower === pack.bcp47.toLowerCase() || lower.startsWith(pack.id + "-") || lower === pack.id
  );
  if (matched) {
    return {
      bcp47: matched.bcp47,
      edgeVoice: matched.edgeVoiceFemale,
      sarvamSpeaker: matched.sarvamSpeaker,
      whisperCode: matched.whisperCode,
    };
  }
  return {
    bcp47: "en-IN",
    edgeVoice: "en-IN-NeerjaExpressiveNeural",
    sarvamSpeaker: "ishita_enhi_companion",
    whisperCode: "en",
  };
}

/**
 * Config-driven placeholders proving pan-India expansion beyond the Top 5
 * active languages requires only adding entries here + catalog columns.
 */
export const UPCOMING_LANGUAGES: UpcomingLanguageConfig[] = [
  {
    code: "ml",
    name: "Malayalam",
    nativeName: "മലയാളം",
    bcp47: "ml-IN",
    pairTrack: "ml-to-en",
    edgeVoice: "ml-IN-SobhanaNeural",
    status: "coming-soon",
  },
  {
    code: "kn",
    name: "Kannada",
    nativeName: "ಕನ್ನಡ",
    bcp47: "kn-IN",
    pairTrack: "kn-to-en",
    edgeVoice: "kn-IN-SapnaNeural",
    status: "coming-soon",
  },
  {
    code: "gu",
    name: "Gujarati",
    nativeName: "ગુજરાતી",
    bcp47: "gu-IN",
    pairTrack: "gu-to-en",
    edgeVoice: "gu-IN-DhwaniNeural",
    status: "coming-soon",
  },
];

export const LEARNER_PROFILES: Record<LearnerProfile, ProfileConfig> = {
  kid: {
    id: "kid",
    label: "Kid",
    ageGroup: "Ages 5–12",
    tagline: "Playful stories, magic words & cheerful cheers",
    mitthuPersona: "Playful story buddy",
    voiceTone: "Warm, upbeat, simple short words, high praise",
    accentColor: "#1CB063",
    sampleDialogue: {
      user: "Mitthu, mera favorite colour mango yellow hai!",
      mitthu:
        "Wah! You can say: 'My favorite color is mango yellow!' Try saying it with me!",
    },
  },
  student: {
    id: "student",
    label: "Student",
    ageGroup: "Ages 13–24",
    tagline: "College vivas, tech interviews & social confidence",
    mitthuPersona: "Friendly college senior",
    voiceTone:
      "Relatable, encouraging peer coach, modern everyday phrasing",
    accentColor: "#FF8A1E",
    sampleDialogue: {
      user: "Sir ko explain karna hai ki project time pe submit hoga.",
      mitthu:
        "Smooth! Try saying: 'Sir, I will make sure the project is submitted on time.'",
    },
  },
  adult: {
    id: "adult",
    label: "Adult",
    ageGroup: "Ages 25+ · Commute & Work",
    tagline: "Fast commute drills, boss calls, delivery & clinic talks",
    mitthuPersona: "Respectful practical coach",
    voiceTone: "Polite, crisp, real-world workplace & daily-life phrasing",
    accentColor: "#0F3D3A",
    sampleDialogue: {
      user: "Mujhe kal urgent kaam hai, boss se leave chahiye.",
      mitthu:
        "Bilkul clear! Aap bol sakte hain: 'Could I please take leave tomorrow for an urgent matter?'",
    },
  },
};

export function getTrackConfig(track: LanguageTrack): TrackConfig {
  return LANGUAGE_TRACKS[track] ?? LANGUAGE_TRACKS["hi-to-en"];
}

export function getIndicPack(indicLangId: IndicLanguageId): IndicLanguagePack {
  return INDIC_LANGUAGES[indicLangId] ?? INDIC_LANGUAGES.hi;
}

export function getProfileConfig(profile: LearnerProfile): ProfileConfig {
  return LEARNER_PROFILES[profile] ?? LEARNER_PROFILES.adult;
}
