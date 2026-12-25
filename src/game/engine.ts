import {
  BATHE,
  CLEAN_OBJECT,
  CLEAN_PENALTY_ON_POOP,
  DECAY_HOURS,
  FREE_MEAL,
  GEM_TO_COIN,
  GROWTH,
  HOUSING,
  HOUSE_LEVEL,
  INCUBATOR,
  MAX_OFFLINE_DECAY_MS,
  MOOD_COOLDOWN_MS,
  NEED_START,
  PET_TOUCH,
  PLAY,
  DEV_FREE_SPECIES,
  POOP,
  QUESTS,
  RATION,
  RELATIONSHIP,
  RICE_COOKER,
  SLEEP_ENERGY_PER_HOUR,
  SLIME_ODDS,
  SNACK,
  START,
  TRANSFER,
} from "../config/gameConfig";
import { ITEMS_BY_ID, SPECIES_BY_ID } from "../config/catalog";
import { NEED_LINES, type CheckinNeed, type Mood } from "../config/dialogues";
import type { Lang } from "../i18n/lang";
import { nameError, type GameError } from "../i18n/errors";
import { pickEventLine, pickSpeciesLine } from "./dialogue";
import { newId, type CareGroup, type Memory, type Need, type Personality, type Pet, type Save } from "./model";
import { dayKey, inSleepSchedule, weekIndexOfDayKey, weekKey } from "./time";

export type Rng = () => number;

export type Outcome<T = undefined> =
  | { ok: true; save: Save; value?: T }
  | { ok: false; save: Save; error: GameError };

const MAX_PROCESSED = 200;
const MAX_LEDGER = 300;
const MAX_CARE_KEYS = 14;

const clone = <T>(v: T): T => structuredClone(v);
const clamp = (n: number, lo = 0, hi = 100) => Math.min(hi, Math.max(lo, n));

// ---------- Trung tâm: thời gian, lịch ngủ, nhu cầu ----------

function decayPet(pet: Pet, hours: number, asleep: boolean): void {
  const n = pet.needs;
  if (asleep) {
    n.food -= (100 * hours) / DECAY_HOURS.asleep.food;
    n.energy += SLEEP_ENERGY_PER_HOUR * hours;
  } else {
    n.food -= (100 * hours) / DECAY_HOURS.awake.food;
    n.energy -= (100 * hours) / DECAY_HOURS.awake.energy;
    n.fun -= (100 * hours) / DECAY_HOURS.awake.fun;
  }
  n.clean -= (100 * hours) / DECAY_HOURS.asleep.clean;
  for (const k of Object.keys(n) as Need[]) n[k] = clamp(n[k]);
}

// Cập nhật toàn bộ trạng thái đến thời điểm now. Chỉ tính nhu cầu trong tối đa 24 giờ
// đầu vắng mặt; sau đó pet nghỉ an toàn, không tăng thưởng.
export function tickInPlace(s: Save, now: number): void {
  const last = s.profile.updatedAt;
  if (now <= last) return;
  const { tz } = s.profile;
  const { sleepStartHour: a, sleepEndHour: b } = s.settings;

  if (now - last > MAX_OFFLINE_DECAY_MS) {
    for (const pet of s.pets) pet.sleepMode = "auto";
  }

  const end = Math.min(now, last + MAX_OFFLINE_DECAY_MS);
  let t = last;
  let prevSched = inSleepSchedule(t, tz, a, b);
  while (t < end) {
    const nt = Math.min(end, t + 60_000);
    const sched = inSleepSchedule(nt, tz, a, b);
    if (sched !== prevSched) {
      // Qua mốc lịch ngủ thì mọi lựa chọn ngủ/thức thủ công trở về lịch mặc định.
      for (const pet of s.pets) pet.sleepMode = "auto";
      prevSched = sched;
    }
    const hours = (nt - t) / 3_600_000;
    for (const pet of s.pets) {
      const asleep = pet.sleepMode === "sleep" || (pet.sleepMode === "auto" && sched);
      decayPet(pet, hours, asleep);
    }
    t = nt;
  }

  for (const pet of s.pets) {
    if (pet.poop === 0 && pet.poopDueAt !== null && pet.poopDueAt <= now) {
      pet.poop = 1;
      pet.poopDueAt = null;
      pet.needs.clean = clamp(pet.needs.clean - CLEAN_PENALTY_ON_POOP);
    }
  }

  accrueRiceCooker(s, now);
  s.profile.updatedAt = now;
}

// Nồi Cơm Ấm: chỉ một cá thể trưởng thành đầu tiên tạo xu, kho tối đa 90.
function accrueRiceCooker(s: Save, now: number): void {
  const source = s.pets
    .filter((p) => p.speciesId === "10-rice-cooker" && p.adultAt !== null)
    .sort((x, y) => x.createdAt - y.createdAt)[0];
  if (!source || source.adultAt === null) {
    s.riceCooker.lastCycleAt = null;
    return;
  }
  const start = Math.max(s.riceCooker.lastCycleAt ?? source.adultAt, source.adultAt);
  const cycles = Math.max(0, Math.floor((now - start) / RICE_COOKER.cycleMs));
  s.riceCooker.lastCycleAt = start + cycles * RICE_COOKER.cycleMs;
  s.riceCooker.stored = Math.min(
    RICE_COOKER.storeCap,
    s.riceCooker.stored + cycles * RICE_COOKER.incomePerCycle,
  );
}

// ---------- Helper: ví, ledger, giao dịch ----------

// Nhật ký giao dịch lưu bằng tiếng Anh (dữ liệu, không hiển thị trực tiếp).
function addLedger(s: Save, now: number, currency: "coins" | "gems", delta: number, reason: string): void {
  s.ledger.push({ id: newId("l", now, Math.random), at: now, currency, delta, reason });
  if (s.ledger.length > MAX_LEDGER) s.ledger.splice(0, s.ledger.length - MAX_LEDGER);
}

// Khóa thưởng chỉ nhận một lần (double-click, tải lại, nhiều tab). Trả về false nếu đã nhận.
function claimOnce(s: Save, key: string): boolean {
  if (s.claimed.includes(key)) return false;
  s.claimed.push(key);
  return true;
}

function grantCoins(s: Save, now: number, amount: number, reason: string, key?: string): boolean {
  if (key && !claimOnce(s, key)) return false;
  s.wallet.coins += amount;
  addLedger(s, now, "coins", amount, reason);
  return true;
}

function spendCoins(s: Save, now: number, amount: number, reason: string): GameError | null {
  if (s.wallet.coins < amount) {
    return { code: "not-enough-coins", params: { need: amount, have: s.wallet.coins } };
  }
  s.wallet.coins -= amount;
  addLedger(s, now, "coins", -amount, reason);
  return null;
}

function findPet(s: Save, petId: string): Pet | undefined {
  return s.pets.find((p) => p.id === petId);
}

export function isAsleep(s: Save, pet: Pet, now: number): boolean {
  const sched = inSleepSchedule(now, s.profile.tz, s.settings.sleepStartHour, s.settings.sleepEndHour);
  return pet.sleepMode === "sleep" || (pet.sleepMode === "auto" && sched);
}

const NOT_FOUND: GameError = { code: "not-found" };

function asleepError(pet: Pet): GameError {
  return { code: "asleep", params: { name: pet.name } };
}

// Chạy một thao tác: chống lặp theo requestId, tính thời gian trước, rollback khi lỗi.
function transact<T>(
  save: Save,
  now: number,
  requestId: string | undefined,
  run: (s: Save) => { error: GameError } | { value?: T },
): Outcome<T> {
  if (requestId && save.processed.includes(requestId)) {
    return { ok: false, save, error: { code: "already-processed" } };
  }
  const s = clone(save);
  tickInPlace(s, now);
  const result = run(s);
  if ("error" in result) return { ok: false, save, error: result.error };
  if (requestId) {
    s.processed.push(requestId);
    if (s.processed.length > MAX_PROCESSED) s.processed.splice(0, s.processed.length - MAX_PROCESSED);
  }
  return { ok: true, save: s, value: result.value };
}

export function tick(save: Save, now: number): Save {
  const s = clone(save);
  tickInPlace(s, now);
  return s;
}

// ---------- Nhiệm vụ, khám phá, quan hệ, tăng trưởng ----------

function completeDailyQuest(s: Save, now: number, key: keyof typeof QUESTS.daily): void {
  const today = dayKey(now, s.profile.tz);
  if (s.quests.dayKey !== today) s.quests = { dayKey: today, done: {} };
  if (s.quests.done[key]) return;
  s.quests.done[key] = true;
  grantCoins(s, now, QUESTS.daily[key], `Daily quest: ${key}`, `quest:${today}:${key}`);
  checkWeeklyQuest(s, now);
}

function checkWeeklyQuest(s: Save, now: number): void {
  const week = weekIndexOfDayKey(dayKey(now, s.profile.tz));
  const careDaysThisWeek = s.profile.activeCareDays.filter(
    (d) => weekIndexOfDayKey(d) === week,
  ).length;
  if (careDaysThisWeek >= QUESTS.weeklyCareDays) {
    const key = `weekly:${weekKey(now, s.profile.tz)}`;
    if (!s.claimed.includes(key)) {
      s.claimed.push(key);
      s.wallet.coins += QUESTS.weeklyReward.coins;
      s.wallet.gems += QUESTS.weeklyReward.gems;
      addLedger(s, now, "coins", QUESTS.weeklyReward.coins, "Weekly quest");
      addLedger(s, now, "gems", QUESTS.weeklyReward.gems, "Weekly quest");
    }
  }
}

function addMemory(pet: Pet, type: Memory["type"], now: number, value: string, rnd: Rng): void {
  pet.memories.push({ id: newId("m", now, rnd), type, at: now, value });
}

function addRelationship(s: Save, pet: Pet, now: number, amount: number, rnd: Rng): void {
  const today = dayKey(now, s.profile.tz);
  const used = pet.relationshipByDay[today] ?? 0;
  const gain = Math.min(amount, RELATIONSHIP.dailyCap - used);
  if (gain <= 0) return;
  const before = tierOf(pet.relationship);
  pet.relationshipByDay[today] = used + gain;
  pet.relationship += gain;
  const after = tierOf(pet.relationship);
  if (after.id !== before.id) {
    addMemory(pet, "relationship", now, after.id, rnd);
  }
}

export function tierOf(points: number) {
  let current = RELATIONSHIP.tiers[0];
  for (const tier of RELATIONSHIP.tiers) if (points >= tier.min) current = tier;
  return current;
}

function recordCare(s: Save, pet: Pet, now: number, group: CareGroup, rnd: Rng): void {
  const today = dayKey(now, s.profile.tz);
  const groups = pet.careGroups[today] ?? [];
  if (groups.includes(group)) return;
  groups.push(group);
  pet.careGroups[today] = groups;
  // Giữ lịch sử nhóm chăm sóc gọn: chỉ 14 ngày gần nhất.
  const keys = Object.keys(pet.careGroups).sort();
  for (const k of keys.slice(0, Math.max(0, keys.length - MAX_CARE_KEYS))) delete pet.careGroups[k];

  addRelationship(s, pet, now, RELATIONSHIP.perCareGroup, rnd);

  if (groups.length >= GROWTH.careGroupsPerDay && !pet.careDays.includes(today)) {
    pet.careDays.push(today);
    if (!s.profile.activeCareDays.includes(today)) s.profile.activeCareDays.push(today);
    if (s.profile.activeCareDays.length > 60) {
      s.profile.activeCareDays = s.profile.activeCareDays.slice(-60);
    }
    if (pet.careDays.length >= GROWTH.adultCareDays && pet.adultAt === null) {
      pet.adultAt = now;
      addMemory(pet, "adult", now, "", rnd);
    }
    if (pet.careDays.length === GROWTH.memoryCareDay) {
      addMemory(pet, "care-day-7", now, "", rnd);
    }
  }
}

// Sở thích được lưu theo chỉ số 0/1 (vị trí trong SPECIES.interests), không lưu chữ.
function discoverInterest(s: Save, pet: Pet, index: 0 | 1, now: number, rnd: Rng): void {
  const key = String(index);
  if (pet.discovered.includes(key)) return;
  pet.discovered.push(key);
  addMemory(pet, "discovery", now, key, rnd);
  // Mốc: khám phá 6 sở thích (theo loài) → thưởng kim cương một lần.
  const unique = new Set<string>();
  for (const p of s.pets) {
    for (const d of p.discovered) unique.add(`${p.speciesId}|${d}`);
  }
  if (unique.size >= QUESTS.interestMilestone.count && claimOnce(s, "milestone:interests6")) {
    s.wallet.gems += QUESTS.interestMilestone.gems;
    addLedger(s, now, "gems", QUESTS.interestMilestone.gems, "Interest milestone");
  }
}

// ---------- Pet: bắt đầu, chăm sóc, cảm xúc ----------

function newPet(speciesId: string, name: string, now: number, rnd: Rng): Pet {
  return {
    id: newId("pet", now, rnd),
    speciesId,
    name,
    createdAt: now,
    adultAt: null,
    needs: { ...NEED_START },
    poop: 0,
    poopDueAt: null,
    sleepMode: "auto",
    careDays: [],
    careGroups: {},
    relationship: 0,
    relationshipByDay: {},
    playCount: 0,
    discovered: [],
    accessories: [],
    memories: [],
    lastCheckinAt: null,
    lastTouchAt: null,
  };
}

export function completeOnboarding(save: Save, now: number, playerName: string): Save {
  const s = clone(save);
  s.profile.name = playerName.trim().slice(0, 20);
  s.profile.onboarded = true;
  s.profile.updatedAt = now;
  return s;
}

export function hatchSlime(
  save: Save,
  now: number,
  petName: string,
  personality: Personality,
  rnd: Rng,
  requestId?: string,
): Outcome<{ petId: string; speciesId: string }> {
  return transact(save, now, requestId, (s) => {
    if (s.flags.slimeHatched) return { error: { code: "already-hatched" } };
    const nameErr = nameError(petName);
    if (nameErr) return { error: nameErr };
    const err = spendCoins(s, now, START.slimeCost, "Open starter slime");
    if (err) return { error: err };

    // Chọn loài theo tỷ lệ đã hiển thị cho người chơi.
    const odds = SLIME_ODDS[personality];
    let roll = rnd();
    let speciesId = Object.keys(odds)[0];
    for (const [id, p] of Object.entries(odds)) {
      roll -= p;
      speciesId = id;
      if (roll < 0) break;
    }

    const pet = newPet(speciesId, petName.trim(), now, rnd);
    addMemory(pet, "met", now, speciesId, rnd);
    s.pets.push(pet);
    s.flags.slimeHatched = true;
    s.companionId = pet.id;
    if (!s.collection.met.includes(speciesId)) s.collection.met.push(speciesId);
    return { value: { petId: pet.id, speciesId } };
  });
}

export function feedPet(
  save: Save,
  now: number,
  petId: string,
  food: "kibble" | "carrot" | "free",
  rnd: Rng,
  requestId?: string,
): Outcome {
  return transact(save, now, requestId, (s) => {
    const pet = findPet(s, petId);
    if (!pet) return { error: NOT_FOUND };
    if (isAsleep(s, pet, now)) return { error: asleepError(pet) };

    if (food === "free") {
      const empty = (s.inventory.kibble ?? 0) === 0 && (s.inventory.carrot ?? 0) === 0;
      if (!empty) return { error: { code: "food-left" } };
      if (s.freeMealAt !== null && now < s.freeMealAt + FREE_MEAL.cooldownMs) {
        const minutes = Math.ceil((s.freeMealAt + FREE_MEAL.cooldownMs - now) / 60_000);
        return { error: { code: "free-meal-cooldown", params: { minutes } } };
      }
      pet.needs.food = clamp(pet.needs.food + FREE_MEAL.food);
      s.freeMealAt = now;
      // Cứu đói không trả xu, không tính nhóm chăm sóc hay nhiệm vụ.
      return { value: undefined };
    }

    if (food === "kibble") {
      if ((s.inventory.kibble ?? 0) < 1) return { error: { code: "no-kibble" } };
      s.inventory.kibble -= 1;
      pet.needs.food = clamp(pet.needs.food + RATION.food);
    } else {
      if ((s.inventory.carrot ?? 0) < 1) return { error: { code: "no-carrot" } };
      s.inventory.carrot -= 1;
      pet.needs.food = clamp(pet.needs.food + SNACK.food);
      pet.needs.fun = clamp(pet.needs.fun + SNACK.fun);
      discoverInterest(s, pet, 1, now, rnd);
    }

    if (pet.poop === 0 && pet.poopDueAt === null) {
      pet.poopDueAt = now + POOP.minMs + Math.floor(rnd() * (POOP.maxMs - POOP.minMs));
    }
    recordCare(s, pet, now, "feed", rnd);
    completeDailyQuest(s, now, "feed");
    return { value: undefined };
  });
}

export function bathePet(save: Save, now: number, petId: string, rnd: Rng, requestId?: string): Outcome {
  return transact(save, now, requestId, (s) => {
    const pet = findPet(s, petId);
    if (!pet) return { error: NOT_FOUND };
    if (isAsleep(s, pet, now)) return { error: asleepError(pet) };
    pet.needs.clean = 100;
    pet.needs.fun = clamp(pet.needs.fun + BATHE.fun);
    recordCare(s, pet, now, "hygiene", rnd);
    completeDailyQuest(s, now, "hygiene");
    return { value: undefined };
  });
}

export function cleanPoop(save: Save, now: number, petId: string, rnd: Rng, requestId?: string): Outcome {
  return transact(save, now, requestId, (s) => {
    const pet = findPet(s, petId);
    if (!pet) return { error: NOT_FOUND };
    if (pet.poop === 0) return { error: { code: "nothing-to-clean" } };
    pet.poop = 0;
    pet.needs.clean = clamp(pet.needs.clean + CLEAN_OBJECT.cleanGain);
    recordCare(s, pet, now, "hygiene", rnd);
    completeDailyQuest(s, now, "hygiene");
    return { value: undefined };
  });
}

export function playWithPet(save: Save, now: number, petId: string, rnd: Rng, requestId?: string): Outcome {
  return transact(save, now, requestId, (s) => {
    const pet = findPet(s, petId);
    if (!pet) return { error: NOT_FOUND };
    if (isAsleep(s, pet, now)) return { error: asleepError(pet) };
    if (pet.needs.energy < PLAY.energyCost) return { error: { code: "too-tired", params: { name: pet.name } } };
    pet.needs.fun = clamp(pet.needs.fun + PLAY.fun);
    pet.needs.energy = clamp(pet.needs.energy - PLAY.energyCost);
    pet.playCount += 1;
    if (pet.playCount === 1) discoverInterest(s, pet, 0, now, rnd);
    if (pet.playCount === 3) discoverInterest(s, pet, 1, now, rnd);
    recordCare(s, pet, now, "play", rnd);
    completeDailyQuest(s, now, "play");
    return { value: undefined };
  });
}

// Thưởng kim cương sau một ván trò chơi nhỏ: tối đa 3 kim cương mỗi ván.
export const MINI_GAME_MAX_GEMS = 3;

export function rewardMiniGame(save: Save, now: number, gems: number, requestId?: string): Outcome<number> {
  return transact(save, now, requestId, (s) => {
    const amount = Math.max(0, Math.min(MINI_GAME_MAX_GEMS, Math.floor(gems)));
    if (amount === 0) return { value: 0 };
    s.wallet.gems += amount;
    addLedger(s, now, "gems", amount, "Mini game");
    return { value: amount };
  });
}

export function touchPet(save: Save, now: number, petId: string, rnd: Rng): Outcome {
  return transact(save, now, undefined, (s) => {
    const pet = findPet(s, petId);
    if (!pet) return { error: NOT_FOUND };
    if (isAsleep(s, pet, now)) return { error: asleepError(pet) };
    pet.lastTouchAt = now;
    addRelationship(s, pet, now, PET_TOUCH.relationship, rnd);
    return { value: undefined };
  });
}

export function setSleep(
  save: Save,
  now: number,
  petId: string,
  mode: "sleep" | "awake",
  rnd: Rng,
  requestId?: string,
): Outcome {
  return transact(save, now, requestId, (s) => {
    const pet = findPet(s, petId);
    if (!pet) return { error: NOT_FOUND };
    pet.sleepMode = mode;
    if (mode === "sleep") recordCare(s, pet, now, "rest", rnd);
    return { value: undefined };
  });
}

// Check-in cảm xúc: tùy chọn, không trừ gì khi bỏ qua. Trả về câu phản hồi theo ngôn ngữ.
export function checkIn(
  save: Save,
  now: number,
  petId: string,
  mood: Mood,
  need: CheckinNeed,
  rnd: Rng,
  lang: Lang,
  requestId?: string,
): Outcome<{ text: string }> {
  return transact(save, now, requestId, (s) => {
    const pet = findPet(s, petId);
    if (!pet) return { error: NOT_FOUND };
    if (isAsleep(s, pet, now)) return { error: asleepError(pet) };
    if (pet.lastCheckinAt !== null && now < pet.lastCheckinAt + MOOD_COOLDOWN_MS) {
      return { error: { code: "checkin-cooldown", params: { name: pet.name } } };
    }
    pet.lastCheckinAt = now;
    addRelationship(s, pet, now, RELATIONSHIP.perInteraction, rnd);
    if (s.settings.moodHistory) s.moodLog.push({ at: now, petId, mood });
    if (s.moodLog.length > 200) s.moodLog.splice(0, s.moodLog.length - 200);
    const line = pickSpeciesLine(s, pet.speciesId, mood, rnd, lang);
    const needLines = NEED_LINES[need];
    const needLine = needLines[Math.floor(rnd() * needLines.length)][lang];
    return { value: { text: `${line} ${needLine}` } };
  });
}

export function renamePet(save: Save, now: number, petId: string, name: string): Outcome {
  return transact(save, now, undefined, (s) => {
    const pet = findPet(s, petId);
    if (!pet) return { error: NOT_FOUND };
    const err = nameError(name);
    if (err) return { error: err };
    pet.name = name.trim();
    return { value: undefined };
  });
}

export function setCompanion(save: Save, now: number, petId: string | null): Outcome {
  return transact(save, now, undefined, (s) => {
    if (petId !== null && !findPet(s, petId)) return { error: NOT_FOUND };
    s.companionId = petId;
    return { value: undefined };
  });
}

export function equipAccessory(save: Save, now: number, petId: string, itemId: string | null): Outcome {
  return transact(save, now, undefined, (s) => {
    const pet = findPet(s, petId);
    if (!pet) return { error: NOT_FOUND };
    // Mỗi phụ kiện chỉ ở một pet tại một thời điểm; mặc sang pet khác sẽ tháo khỏi pet cũ.
    for (const p of s.pets) p.accessories = p.accessories.filter((a) => a !== itemId);
    if (itemId === null) {
      pet.accessories = [];
      return { value: undefined };
    }
    if (!ITEMS_BY_ID[itemId] || ITEMS_BY_ID[itemId].kind !== "accessory") return { error: { code: "not-accessory" } };
    if ((s.inventory[itemId] ?? 0) < 1) return { error: { code: "not-owned" } };
    pet.accessories = [itemId];
    return { value: undefined };
  });
}

// ---------- Cửa hàng, chỗ ở, kim cương ----------

export function buyPet(save: Save, now: number, speciesId: string, name: string, rnd: Rng, requestId?: string): Outcome {
  return transact(save, now, requestId, (s) => {
    const species = SPECIES_BY_ID[speciesId];
    if (!species) return { error: { code: "species-unknown" } };
    if (!s.flags.slimeHatched) return { error: { code: "hatch-first" } };
    if (s.pets.length >= s.housing.slots) return { error: { code: "house-full" } };
    const nErr = nameError(name);
    if (nErr) return { error: nErr };
    const price = DEV_FREE_SPECIES.includes(speciesId) ? 0 : species.price;
    const err = spendCoins(s, now, price, `Buy ${speciesId}`);
    if (err) return { error: err };
    const pet = newPet(speciesId, name.trim(), now, rnd);
    addMemory(pet, "met", now, speciesId, rnd);
    s.pets.push(pet);
    if (!s.collection.met.includes(speciesId)) s.collection.met.push(speciesId);
    return { value: undefined };
  });
}

export function buyExpansion(save: Save, now: number, requestId?: string): Outcome {
  return transact(save, now, requestId, (s) => {
    if (s.housing.slots >= 3 + HOUSING.expansions.length) return { error: { code: "max-slots" } };
    const cost = HOUSING.expansions[s.housing.slots - 3];
    const err = spendCoins(s, now, cost, "Open extra space");
    if (err) return { error: err };
    s.housing.slots += 1;
    return { value: undefined };
  });
}

export function buyItem(save: Save, now: number, itemId: string, qty: number, requestId?: string): Outcome {
  return transact(save, now, requestId, (s) => {
    const item = ITEMS_BY_ID[itemId];
    if (!item) return { error: { code: "item-unknown" } };
    if (!Number.isInteger(qty) || qty < 1 || qty > 20) return { error: { code: "bad-quantity" } };
    if (item.coinPrice <= 0) return { error: { code: "not-for-sale" } };
    const single = item.kind === "furniture" || item.kind === "accessory";
    if (single && qty !== 1) return { error: { code: "single-item" } };
    if (single && (s.inventory[itemId] ?? 0) >= 1) return { error: { code: "already-owned" } };
    const err = spendCoins(s, now, item.coinPrice * qty, `Buy ${itemId}`);
    if (err) return { error: err };
    s.inventory[itemId] = (s.inventory[itemId] ?? 0) + qty;
    return { value: undefined };
  });
}

// ---------- Cấp của nhà ----------

// Cấp hiện tại: 1 + tổng quan hệ của mọi bé chia cho mức mỗi cấp.
export function houseLevel(save: Save): number {
  const total = save.pets.reduce((sum, p) => sum + p.relationship, 0);
  return 1 + Math.floor(total / HOUSE_LEVEL.relationshipPerLevel);
}

// Nhận thưởng cho mọi cấp chưa nhận từ lần trước.
export function claimLevelReward(save: Save, now: number, requestId?: string): Outcome<{ levels: number; coins: number; gems: number }> {
  return transact(save, now, requestId, (s) => {
    const level = houseLevel(s);
    const from = s.progress.levelClaimed;
    if (level <= from) return { error: { code: "no-level-reward" } };
    const levels = level - from;
    const coins = levels * HOUSE_LEVEL.coinsPerLevel;
    const gems = levels * HOUSE_LEVEL.gemsPerLevel;
    s.wallet.coins += coins;
    addLedger(s, now, "coins", coins, `House level ${level}`);
    s.wallet.gems += gems;
    addLedger(s, now, "gems", gems, `House level ${level}`);
    s.progress.levelClaimed = level;
    return { value: { levels, coins, gems } };
  });
}

// ---------- Trứng ấp ----------

// Chọn một món theo tỉ lệ đã công khai. rnd trong [0, 1).
export function rollEgg(eggId: string, rnd: Rng): string | null {
  const egg = INCUBATOR.eggs.find((e) => e.id === eggId);
  if (!egg) return null;
  const entries = Object.entries(egg.odds);
  const total = entries.reduce((sum, [, w]) => sum + w, 0);
  let pick = rnd() * total;
  for (const [itemId, w] of entries) {
    if (pick < w) return itemId;
    pick -= w;
  }
  return entries[entries.length - 1][0];
}

export function startEgg(save: Save, now: number, eggId: string, requestId?: string): Outcome {
  return transact(save, now, requestId, (s) => {
    const egg = INCUBATOR.eggs.find((e) => e.id === eggId);
    if (!egg) return { error: { code: "egg-unknown" } };
    if (s.incubator.jobs.length >= INCUBATOR.slots) return { error: { code: "incubator-full" } };
    const err = spendCoins(s, now, egg.coins, `Egg ${eggId}`);
    if (err) return { error: err };
    s.incubator.jobs.push({ eggId, readyAt: now + egg.hours * 3_600_000 });
    return { value: undefined };
  });
}

// Mở trứng đã nở. Món trùng với đồ đã có được đổi thành một nửa giá xu.
export function collectEgg(save: Save, now: number, index: number, rnd: Rng, requestId?: string): Outcome<{ itemId: string; refund: number }> {
  return transact(save, now, requestId, (s) => {
    const job = s.incubator.jobs[index];
    if (!job) return { error: { code: "no-egg-job" } };
    if (now < job.readyAt) return { error: { code: "egg-not-ready" } };
    const itemId = rollEgg(job.eggId, rnd);
    if (!itemId) return { error: { code: "egg-unknown" } };
    s.incubator.jobs.splice(index, 1);
    const owned = (s.inventory[itemId] ?? 0) > 0;
    if (owned) {
      const refund = Math.floor((ITEMS_BY_ID[itemId]?.coinPrice ?? 0) / 2);
      s.wallet.coins += refund;
      addLedger(s, now, "coins", refund, `Egg duplicate ${itemId}`);
      return { value: { itemId, refund } };
    }
    s.inventory[itemId] = 1;
    return { value: { itemId, refund: 0 } };
  });
}

export function exchangeGems(save: Save, now: number, amount: number, requestId?: string): Outcome {
  return transact(save, now, requestId, (s) => {
    if (!Number.isInteger(amount) || amount < GEM_TO_COIN.gemsPerExchange) return { error: { code: "bad-gem-amount" } };
    if (s.wallet.gems < amount) return { error: { code: "not-enough-gems", params: { have: s.wallet.gems } } };
    const coins = (amount / GEM_TO_COIN.gemsPerExchange) * GEM_TO_COIN.coinsPerExchange;
    s.wallet.gems -= amount;
    addLedger(s, now, "gems", -amount, "Exchange gems");
    s.wallet.coins += coins;
    addLedger(s, now, "coins", coins, "Exchange gems");
    return { value: undefined };
  });
}

export function collectRiceCooker(save: Save, now: number, requestId?: string): Outcome<number> {
  return transact(save, now, requestId, (s) => {
    const amount = Math.floor(s.riceCooker.stored);
    if (amount <= 0) return { error: { code: "no-rice-coins" } };
    s.riceCooker.stored = 0;
    s.wallet.coins += amount;
    addLedger(s, now, "coins", amount, "Collect rice cooker");
    return { value: amount };
  });
}

// Ghé sân vườn hoặc thăm hàng xóm mẫu: nhiệm vụ ngày, quà sticker tối đa 1 lần/ngày.
export function visitPlace(save: Save, now: number, kind: "garden" | "neighbor", requestId?: string): Outcome {
  return transact(save, now, requestId, (s) => {
    completeDailyQuest(s, now, "visit");
    if (kind === "neighbor") {
      const today = dayKey(now, s.profile.tz);
      if (s.neighbors.lastGiftDay !== today) {
        s.neighbors.lastGiftDay = today;
        s.inventory.heart = (s.inventory.heart ?? 0) + 1;
      }
    }
    return { value: undefined };
  });
}

export function transferPet(save: Save, now: number, petId: string, requestId?: string): Outcome<number> {
  return transact(save, now, requestId, (s) => {
    const pet = findPet(s, petId);
    if (!pet) return { error: NOT_FOUND };
    if (s.companionId === petId) return { error: { code: "unfavorite-first" } };
    if (s.pets.length <= 1) return { error: { code: "last-pet" } };
    const species = SPECIES_BY_ID[pet.speciesId];
    const share = pet.adultAt !== null ? TRANSFER.adultShare : TRANSFER.smallShare;
    const refund = Math.floor(species.price * share);
    s.pets = s.pets.filter((p) => p.id !== petId);
    for (const a of pet.accessories) s.inventory[a] = (s.inventory[a] ?? 0) + 1;
    s.wallet.coins += refund;
    addLedger(s, now, "coins", refund, `Rehome ${pet.speciesId}`);
    return { value: refund };
  });
}

export function setRoom(save: Save, room: string): Save {
  const s = clone(save);
  s.room = room;
  return s;
}

export function setSettings(save: Save, patch: Partial<Save["settings"]>): Save {
  const s = clone(save);
  s.settings = { ...s.settings, ...patch };
  return s;
}

export function clearMoodHistory(save: Save): Save {
  const s = clone(save);
  s.moodLog = [];
  return s;
}

// Lời chào theo ngữ cảnh khi mở nhà.
export function greetingFor(s: Save, pet: Pet, now: number, rnd: Rng, lang: Lang): string {
  if (isAsleep(s, pet, now)) return pickEventLine("sleep", pet.name, rnd, lang);
  if (pet.needs.food < 30) return pickEventLine("hungry", pet.name, rnd, lang);
  if (pet.lastTouchAt !== null && now - pet.lastTouchAt > 24 * 3_600_000) return pickEventLine("return", pet.name, rnd, lang);
  return pickEventLine("greet", pet.name, rnd, lang);
}

export const PERSONALITIES: Personality[] = ["playful", "gentle", "silly"];
