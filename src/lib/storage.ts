import { promises as fs } from "fs";
import os from "os";
import path from "path";
import type {
  LanguageTrack,
  PhrasebookItem,
  ProgressStats,
  VaakyaDB,
} from "./types";

const PREFERRED_DATA_DIR =
  process.env.VAAKYA_DATA_DIR || path.join(process.cwd(), "data");
const FALLBACK_TMP_DIR = path.join(os.tmpdir(), "vaakya-data");
let resolvedDataDir: string | null = null;
let memoryDbFallback: VaakyaDB | null = null;

function getDbPath(dir: string): string {
  return path.join(dir, "db.json");
}

function getTodayDateString(): string {
  return new Date().toISOString().slice(0, 10);
}

function createStarterDB(): VaakyaDB {
  const today = getTodayDateString();
  const now = new Date();
  const daysAgo = (n: number) => {
    const d = new Date(now);
    d.setDate(d.getDate() - n);
    return d.toISOString().slice(0, 10);
  };

  return {
    version: 1,
    progress: {
      totalSpokenSeconds: 1440,
      todaySpokenSeconds: 240,
      dailyGoalMinutes: 10,
      streakDays: 5,
      lastActiveDate: today,
      quizzesCompleted: 3,
      quizAverageStars: 4.6,
      turnsCompleted: 28,
      codeMixHistory: [
        {
          id: "seed-1",
          date: daysAgo(5),
          label: "Day 1",
          codeMixPercent: 25,
          track: "hi-to-en",
          mode: "quick",
        },
        {
          id: "seed-2",
          date: daysAgo(4),
          label: "Day 2",
          codeMixPercent: 36,
          track: "hi-to-en",
          mode: "deep",
        },
        {
          id: "seed-3",
          date: daysAgo(3),
          label: "Day 3",
          codeMixPercent: 45,
          track: "hi-to-en",
          mode: "quick",
        },
        {
          id: "seed-4",
          date: daysAgo(2),
          label: "Day 4",
          codeMixPercent: 54,
          track: "hi-to-en",
          mode: "quiz",
        },
        {
          id: "seed-5",
          date: daysAgo(1),
          label: "Day 5",
          codeMixPercent: 63,
          track: "hi-to-en",
          mode: "deep",
        },
        {
          id: "seed-6",
          date: today,
          label: "Today",
          codeMixPercent: 72,
          track: "hi-to-en",
          mode: "quick",
        },
      ],
    },
    phrasebook: [
      {
        id: "phrase-seed-1",
        track: "hi-to-en",
        target: "Could I please take leave tomorrow for an urgent matter?",
        native: "क्या मुझे कल ज़रूरी काम के लिए छुट्टी मिल सकती है?",
        transliteration:
          "Kya mujhe kal zaroori kaam ke liye chhutti mil sakti hai?",
        category: "Workplace",
        createdAt: daysAgo(2) + "T09:15:00.000Z",
      },
      {
        id: "phrase-seed-2",
        track: "hi-to-en",
        target: "I am standing near the main gate, please call when you arrive.",
        native: "मैं मेन गेट के पास खड़ा हूँ, पहुँचकर कॉल कर दीजिए।",
        transliteration:
          "Main main gate ke paas khada hoon, pahunchkar call kar dijiye.",
        category: "Daily Calls",
        createdAt: daysAgo(1) + "T18:20:00.000Z",
      },
      {
        id: "phrase-seed-3",
        track: "hi-to-en",
        target: "Could you please explain that one more time slowly?",
        native: "क्या आप इसे एक बार फिर धीरे से समझा सकते हैं?",
        transliteration:
          "Kya aap ise ek baar phir dheere se samjha sakte hain?",
        category: "College & Viva",
        createdAt: today + "T08:00:00.000Z",
      },
      {
        id: "phrase-seed-4",
        track: "en-to-hi",
        target: "क्या आप थोड़ा धीरे बोल सकते हैं?",
        native: "Could you please speak a little more slowly?",
        transliteration: "Kya aap thoda dheere bol sakte hain?",
        category: "Everyday",
        createdAt: daysAgo(1) + "T12:10:00.000Z",
      },
      {
        id: "phrase-seed-5",
        track: "en-to-hi",
        target: "यह कितने का है? क्या थोड़ा कम हो सकता है?",
        native: "How much is this? Could the price be slightly lower?",
        transliteration:
          "Yeh kitne ka hai? Kya thoda kam ho sakta hai?",
        category: "Market",
        createdAt: today + "T09:30:00.000Z",
      },
    ],
  };
}

let writeQueue: Promise<unknown> = Promise.resolve();

function serialize<T>(fn: () => Promise<T>): Promise<T> {
  const next = writeQueue.then(fn, fn);
  writeQueue = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

async function resolveWritableDir(): Promise<string | null> {
  if (resolvedDataDir) return resolvedDataDir;
  for (const candidate of [PREFERRED_DATA_DIR, FALLBACK_TMP_DIR]) {
    try {
      await fs.mkdir(candidate, { recursive: true });
      const probe = path.join(candidate, `.write-probe-${process.pid}`);
      await fs.writeFile(probe, "ok", "utf-8");
      await fs.unlink(probe);
      resolvedDataDir = candidate;
      return candidate;
    } catch {
      // Try next writable directory (e.g. /tmp on read-only serverless FS)
    }
  }
  return null;
}

async function writeAtomic(db: VaakyaDB): Promise<void> {
  memoryDbFallback = db;
  const dir = await resolveWritableDir();
  if (!dir) return;
  const tmpPath = path.join(
    dir,
    `db.${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2, 7)}.tmp`
  );
  await fs.writeFile(tmpPath, JSON.stringify(db, null, 2), "utf-8");
  await fs.rename(tmpPath, getDbPath(dir));
}

export async function readDB(): Promise<VaakyaDB> {
  const dir = await resolveWritableDir();
  const dbPath = dir ? getDbPath(dir) : null;
  try {
    const raw = dbPath
      ? await fs.readFile(dbPath, "utf-8")
      : (() => {
          throw new Error("no disk path");
        })();
    const parsed = JSON.parse(raw) as Partial<VaakyaDB>;
    const starter = createStarterDB();
    const db: VaakyaDB = {
      version: parsed.version ?? 1,
      progress: {
        ...starter.progress,
        ...(parsed.progress ?? {}),
        codeMixHistory: Array.isArray(parsed.progress?.codeMixHistory)
          ? parsed.progress.codeMixHistory
          : starter.progress.codeMixHistory,
      },
      phrasebook: Array.isArray(parsed.phrasebook)
        ? parsed.phrasebook
        : starter.phrasebook,
    };

    const today = getTodayDateString();
    if (db.progress.lastActiveDate !== today) {
      // Reset today's counter when crossing into a new day while preserving streak
      const lastDate = new Date(db.progress.lastActiveDate + "T00:00:00Z");
      const curDate = new Date(today + "T00:00:00Z");
      const diffDays = Math.round(
        (curDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24)
      );
      if (diffDays > 1) {
        db.progress.streakDays = 1;
      }
      db.progress.todaySpokenSeconds = 0;
    }

    memoryDbFallback = db;
    return db;
  } catch {
    if (memoryDbFallback) return memoryDbFallback;
    const starter = createStarterDB();
    memoryDbFallback = starter;
    try {
      await writeAtomic(starter);
    } catch {
      // ignore write failure in memory-only environments
    }
    return starter;
  }
}

export async function checkStorageHealth(): Promise<"ok" | "error"> {
  try {
    await readDB();
    return "ok";
  } catch {
    return "error";
  }
}

export async function recordTurnProgress(input: {
  spokenSeconds?: number;
  codeMixPercent?: number;
  track?: LanguageTrack;
  mode?: string;
  quizStars?: number | null;
}): Promise<ProgressStats> {
  return serialize(async () => {
    const db = await readDB();
    const today = getTodayDateString();
    const addSeconds = Math.max(
      0,
      Math.min(600, Math.round(input.spokenSeconds ?? 18))
    );

    if (db.progress.lastActiveDate !== today) {
      const lastDate = new Date(db.progress.lastActiveDate + "T00:00:00Z");
      const curDate = new Date(today + "T00:00:00Z");
      const diffDays = Math.round(
        (curDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24)
      );
      if (diffDays === 1) {
        db.progress.streakDays += 1;
      } else if (diffDays > 1) {
        db.progress.streakDays = 1;
      }
      db.progress.todaySpokenSeconds = 0;
      db.progress.lastActiveDate = today;
    }

    db.progress.totalSpokenSeconds += addSeconds;
    db.progress.todaySpokenSeconds += addSeconds;
    db.progress.turnsCompleted += 1;

    if (
      typeof input.codeMixPercent === "number" &&
      !Number.isNaN(input.codeMixPercent)
    ) {
      const clamped = Math.max(0, Math.min(100, Math.round(input.codeMixPercent)));
      const point = {
        id: `turn-${Date.now()}`,
        date: today,
        label: `T${db.progress.turnsCompleted}`,
        codeMixPercent: clamped,
        track: input.track ?? "hi-to-en",
        mode: input.mode ?? "quick",
      };
      db.progress.codeMixHistory = [
        ...db.progress.codeMixHistory.slice(-19),
        point,
      ];
    }

    if (
      typeof input.quizStars === "number" &&
      !Number.isNaN(input.quizStars) &&
      input.quizStars > 0
    ) {
      const prevCount = db.progress.quizzesCompleted;
      const prevAvg = db.progress.quizAverageStars;
      const newCount = prevCount + 1;
      db.progress.quizzesCompleted = newCount;
      db.progress.quizAverageStars = Number(
        ((prevAvg * prevCount + input.quizStars) / newCount).toFixed(1)
      );
    }

    await writeAtomic(db);
    return db.progress;
  });
}

export async function listPhrases(
  track?: LanguageTrack
): Promise<PhrasebookItem[]> {
  const db = await readDB();
  if (!track) return db.phrasebook;
  return db.phrasebook.filter((p) => p.track === track);
}

export async function addPhrase(input: {
  track: LanguageTrack;
  target: string;
  native: string;
  transliteration?: string;
  category?: string;
}): Promise<PhrasebookItem> {
  return serialize(async () => {
    const db = await readDB();
    const existing = db.phrasebook.find(
      (p) =>
        p.track === input.track &&
        p.target.trim().toLowerCase() === input.target.trim().toLowerCase()
    );
    if (existing) {
      return existing;
    }

    const item: PhrasebookItem = {
      id: `phrase-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      track: input.track,
      target: input.target.trim(),
      native: input.native.trim(),
      transliteration: (input.transliteration ?? "").trim(),
      category: input.category ?? "Saved",
      createdAt: new Date().toISOString(),
    };

    db.phrasebook = [item, ...db.phrasebook];
    await writeAtomic(db);
    return item;
  });
}

export async function deletePhrase(id: string): Promise<boolean> {
  return serialize(async () => {
    const db = await readDB();
    const before = db.phrasebook.length;
    db.phrasebook = db.phrasebook.filter((p) => p.id !== id);
    if (db.phrasebook.length === before) {
      return false;
    }
    await writeAtomic(db);
    return true;
  });
}

