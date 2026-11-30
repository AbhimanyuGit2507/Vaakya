import type { IndicLanguageId } from "./types";

interface ScriptTable {
  base: number;
  vowels: Record<string, string>;
  matras: Record<string, string>;
  consonants: Record<string, string>;
  signs: Record<string, string>;
  digits: string;
  halant: number;
}

const DEVANAGARI: ScriptTable = {
  base: 0x0900,
  halant: 0x094d,
  digits: "०१२३४५६७८९",
  vowels: {
    "अ": "a", "आ": "aa", "इ": "i", "ई": "ee", "उ": "u", "ऊ": "oo",
    "ऋ": "ri", "ए": "e", "ऐ": "ai", "ओ": "o", "औ": "au", "ऑ": "o",
  },
  matras: {
    "ा": "aa", "ि": "i", "ी": "ee", "ु": "u", "ू": "oo", "ृ": "ri",
    "े": "e", "ै": "ai", "ो": "o", "ौ": "au", "ॉ": "o",
  },
  consonants: {
    "क": "k", "ख": "kh", "ग": "g", "घ": "gh", "ङ": "ng",
    "च": "ch", "छ": "chh", "ज": "j", "झ": "jh", "ञ": "ny",
    "ट": "t", "ठ": "th", "ड": "d", "ढ": "dh", "ण": "n",
    "त": "t", "थ": "th", "द": "d", "ध": "dh", "न": "n",
    "प": "p", "फ": "ph", "ब": "b", "भ": "bh", "म": "m",
    "य": "y", "र": "r", "ल": "l", "व": "v", "श": "sh",
    "ष": "sh", "स": "s", "ह": "h", "ळ": "l", "क्ष": "ksh",
    "ज्ञ": "gya", "ड़": "d", "ढ़": "dh", "ज़": "z", "फ़": "f",
    "क़": "q", "ख़": "kh", "ग़": "gh",
  },
  signs: { "ं": "n", "ँ": "n", "ः": "h", "़": "" },
};

const BENGALI: ScriptTable = {
  base: 0x0980,
  halant: 0x09cd,
  digits: "০১২৩৪৫৬৭৮৯",
  vowels: {
    "অ": "o", "আ": "aa", "ই": "i", "ঈ": "ee", "উ": "u", "ঊ": "oo",
    "ঋ": "ri", "এ": "e", "ঐ": "oi", "ও": "o", "ঔ": "ou",
  },
  matras: {
    "া": "aa", "ি": "i", "ী": "ee", "ু": "u", "ূ": "oo", "ৃ": "ri",
    "ে": "e", "ৈ": "oi", "ো": "o", "ৌ": "ou",
  },
  consonants: {
    "ক": "k", "খ": "kh", "গ": "g", "ঘ": "gh", "ঙ": "ng",
    "চ": "ch", "ছ": "chh", "জ": "j", "ঝ": "jh", "ঞ": "ny",
    "ট": "t", "ঠ": "th", "ড": "d", "ঢ": "dh", "ণ": "n",
    "ত": "t", "থ": "th", "দ": "d", "ধ": "dh", "ন": "n",
    "প": "p", "ফ": "ph", "ব": "b", "ভ": "bh", "ম": "m",
    "য": "j", "র": "r", "ল": "l", "শ": "sh", "ষ": "sh",
    "স": "s", "হ": "h", "ড়": "r", "ঢ়": "rh", "য়": "y", "ৎ": "t",
  },
  signs: { "ং": "ng", "ঁ": "n", "ঃ": "h", "়": "" },
};

const TELUGU: ScriptTable = {
  base: 0x0c00,
  halant: 0x0c4d,
  digits: "౦౧౨౩౪౫౬౭౮౯",
  vowels: {
    "అ": "a", "ఆ": "aa", "ఇ": "i", "ఈ": "ee", "ఉ": "u", "ఊ": "oo",
    "ఋ": "ru", "ఎ": "e", "ఏ": "ae", "ఐ": "ai", "ఒ": "o", "ఓ": "oo", "ఔ": "au",
  },
  matras: {
    "ా": "aa", "ి": "i", "ీ": "ee", "ు": "u", "ూ": "oo", "ృ": "ru",
    "ె": "e", "ే": "ae", "ై": "ai", "ొ": "o", "ో": "oo", "ౌ": "au",
  },
  consonants: {
    "క": "k", "ఖ": "kh", "గ": "g", "ఘ": "gh", "ఙ": "ng",
    "చ": "ch", "ఛ": "chh", "జ": "j", "ఝ": "jh", "ఞ": "ny",
    "ట": "t", "ఠ": "th", "డ": "d", "ఢ": "dh", "ణ": "n",
    "త": "t", "థ": "th", "ద": "d", "ధ": "dh", "న": "n",
    "ప": "p", "ఫ": "ph", "బ": "b", "భ": "bh", "మ": "m",
    "య": "y", "ర": "r", "ల": "l", "వ": "v", "శ": "sh",
    "ష": "sh", "స": "s", "హ": "h", "ళ": "l", "ఱ": "r",
  },
  signs: { "ం": "m", "ః": "h" },
};

const TAMIL: ScriptTable = {
  base: 0x0b80,
  halant: 0x0bcd,
  digits: "௦௧௨௩௪௫௬௭௮௯",
  vowels: {
    "அ": "a", "ஆ": "aa", "இ": "i", "ஈ": "ee", "உ": "u", "ஊ": "oo",
    "எ": "e", "ஏ": "ae", "ஐ": "ai", "ஒ": "o", "ஓ": "oo", "ஔ": "au",
  },
  matras: {
    "ா": "aa", "ி": "i", "ీ": "ee", "ு": "u", "ூ": "oo",
    "ெ": "e", "ே": "ae", "ை": "ai", "ொ": "o", "ோ": "oo", "ௌ": "au",
  },
  consonants: {
    "க": "k", "ங": "ng", "ச": "ch", "ஞ": "ny", "ட": "t", "ண": "n",
    "த": "th", "ந": "n", "ன": "n", "ப": "p", "ம": "m", "ய": "y",
    "ர": "r", "ற": "r", "ல": "l", "ள": "l", "ழ": "zh", "வ": "v",
    "ஜ": "j", "ஷ": "sh", "ஸ": "s", "ஹ": "h",
  },
  signs: { "ஃ": "h", "ஂ": "m" },
};

function pickTableForChar(code: number, preferredIndic?: IndicLanguageId): ScriptTable | null {
  if (code >= 0x0900 && code <= 0x097f) return DEVANAGARI;
  if (code >= 0x0980 && code <= 0x09ff) return BENGALI;
  if (code >= 0x0c00 && code <= 0x0c7f) return TELUGU;
  if (code >= 0x0b80 && code <= 0x0bff) return TAMIL;
  if (preferredIndic === "bn") return BENGALI;
  if (preferredIndic === "te") return TELUGU;
  if (preferredIndic === "ta") return TAMIL;
  return null;
}

/**
 * Lightweight Unicode syllable Romanizer for Hindi/Marathi (Devanagari),
 * Bengali, Telugu, and Tamil scripts so unseen utterances still receive
 * a helpful Roman pronunciation guide offline.
 */
export function transliterateIndicToRoman(
  text: string,
  preferredIndic?: IndicLanguageId
): string {
  const chars = Array.from(text);
  let out = "";

  for (let i = 0; i < chars.length; i += 1) {
    const ch = chars[i];
    const code = ch.charCodeAt(0);
    const tbl = pickTableForChar(code, preferredIndic);

    if (!tbl || code < 0x0900) {
      out += ch === "।" ? "." : ch;
      continue;
    }

    const digitIdx = tbl.digits.indexOf(ch);
    if (digitIdx !== -1) {
      out += String(digitIdx);
      continue;
    }

    if (tbl.vowels[ch]) {
      out += tbl.vowels[ch];
      continue;
    }

    if (tbl.signs[ch] !== undefined) {
      out += tbl.signs[ch];
      continue;
    }

    if (tbl.consonants[ch]) {
      let base = tbl.consonants[ch];
      // Look ahead for nukta + matra/halant
      let next = chars[i + 1];
      if (next && tbl.signs[next] === "") {
        const composed = ch + next;
        if (tbl.consonants[composed]) base = tbl.consonants[composed];
        i += 1;
        next = chars[i + 1];
      }

      if (next && next.charCodeAt(0) === tbl.halant) {
        out += base;
        i += 1;
      } else if (next && tbl.matras[next]) {
        out += base + tbl.matras[next];
        i += 1;
      } else {
        // Inherent vowel at non-final or medial position (Bengali defaults 'o', others 'a')
        const nextNext = chars[i + 1];
        const endOfWord = !nextNext || /[\s.,?!।]/.test(nextNext);
        const inherent = tbl === BENGALI ? "o" : "a";
        out += endOfWord && tbl === DEVANAGARI ? base : base + inherent;
      }
      continue;
    }

    if (tbl.matras[ch]) {
      out += tbl.matras[ch];
      continue;
    }

    if (code !== tbl.halant) {
      out += ch;
    }
  }

  return out.replace(/\s+/g, " ").trim();
}
