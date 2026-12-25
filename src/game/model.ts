import { CONFIG_VERSION, START, SLEEP_SCHEDULE_DEFAULT } from "../config/gameConfig";
import { ACTIVE_ROOM_DEFAULT } from "../config/catalog";

export const SCHEMA_VERSION = 1;

export type Need = "food" | "energy" | "clean" | "fun";
export type SleepMode = "auto" | "sleep" | "awake";
export type CareGroup = "feed" | "hygiene" | "play" | "rest";
export type Mood = "happy" | "ok" | "sad" | "tired" | "worried";
export type Personality = "playful" | "gentle" | "silly";

// Kỷ niệm lưu loại và giá trị kèm theo (không lưu chữ hiển thị), để giao diện dịch khi hiển thị.
// value: loài (met), chỉ số sở thích 0/1 (discovery), id cấp quan hệ (relationship); còn lại là chuỗi rỗng.
export interface Memory {
  id: string;
  type: "met" | "adult" | "care-day-7" | "relationship" | "discovery";
  at: number;
  value: string;
}

export interface Pet {
  id: string;
  speciesId: string;
  name: string;
  createdAt: number;
  adultAt: number | null;
  needs: Record<Need, number>;
  poop: 0 | 1;
  poopDueAt: number | null;
  sleepMode: SleepMode;
  careDays: string[];
  careGroups: Record<string, CareGroup[]>;
  relationship: number;
  relationshipByDay: Record<string, number>;
  playCount: number;
  discovered: string[];
  accessories: string[];
  memories: Memory[];
  lastCheckinAt: number | null;
  lastTouchAt: number | null;
}

export interface LedgerEntry {
  id: string;
  at: number;
  currency: "coins" | "gems";
  delta: number;
  reason: string;
}

export interface Settings {
  sleepStartHour: number;
  sleepEndHour: number;
  reduceMotion: boolean;
  sound: boolean;
  notifications: boolean;
  moodHistory: boolean;
}

export interface Save {
  schema: number;
  configVersion: number;
  profile: {
    id: string;
    name: string;
    tz: string;
    createdAt: number;
    updatedAt: number;
    onboarded: boolean;
    activeCareDays: string[];
    mode: "local";
  };
  wallet: { coins: number; gems: number };
  ledger: LedgerEntry[];
  claimed: string[];
  processed: string[];
  inventory: Record<string, number>;
  housing: { slots: number };
  pets: Pet[];
  companionId: string | null;
  collection: { met: string[] };
  flags: { slimeHatched: boolean };
  riceCooker: { stored: number; lastCycleAt: number | null };
  incubator: { jobs: { eggId: string; readyAt: number }[] };
  progress: { levelClaimed: number };
  freeMealAt: number | null;
  quests: { dayKey: string | null; done: Record<string, true> };
  dialogue: { recent: string[] };
  moodLog: { at: number; petId: string; mood: Mood }[];
  neighbors: { lastGiftDay: string | null };
  room: string;
  settings: Settings;
}

export function newId(prefix: string, now: number, rnd: () => number): string {
  return `${prefix}-${now.toString(36)}-${Math.floor(rnd() * 1e9).toString(36)}`;
}

export function createSave(now: number, tz: string, rnd: () => number = Math.random): Save {
  return {
    schema: SCHEMA_VERSION,
    configVersion: CONFIG_VERSION,
    profile: {
      id: newId("p", now, rnd),
      name: "",
      tz,
      createdAt: now,
      updatedAt: now,
      onboarded: false,
      activeCareDays: [],
      mode: "local",
    },
    wallet: { coins: START.coins, gems: START.gems },
    ledger: [],
    claimed: [],
    processed: [],
    inventory: {
      kibble: START.rations,
      "water-bowl": START.bowls,
      "pet-bed": 1,
      "litter-tray": 1,
      "striped-ball": 1,
      soap: 1,
      brush: 1,
      shovel: 1,
    },
    housing: { slots: 3 },
    pets: [],
    companionId: null,
    collection: { met: [] },
    flags: { slimeHatched: false },
    riceCooker: { stored: 0, lastCycleAt: null },
    incubator: { jobs: [] },
    progress: { levelClaimed: 1 },
    freeMealAt: null,
    quests: { dayKey: null, done: {} },
    dialogue: { recent: [] },
    moodLog: [],
    neighbors: { lastGiftDay: null },
    room: ACTIVE_ROOM_DEFAULT,
    settings: {
      sleepStartHour: SLEEP_SCHEDULE_DEFAULT.startHour,
      sleepEndHour: SLEEP_SCHEDULE_DEFAULT.endHour,
      reduceMotion: false,
      sound: true,
      notifications: false,
      moodHistory: false,
    },
  };
}
