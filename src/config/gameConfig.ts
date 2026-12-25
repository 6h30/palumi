// Mọi con số cân bằng của V1 nằm ở đây. Đây là mặc định để triển khai và thử,
// chưa phải dữ liệu kinh doanh đã kiểm chứng (xem DECISIONS.md).

export const CONFIG_VERSION = 1;

export const START = {
  coins: 100,
  gems: 10,
  rations: 6,
  bowls: 1,
  slimeCost: 90,
};

// Nhu cầu ban đầu của pet mới nở.
export const NEED_START = { food: 60, energy: 100, clean: 100, fun: 80 };

export const GEM_TO_COIN = { gemsPerExchange: 1, coinsPerExchange: 10 };

export const RATION = { coinPrice: 5, food: 50 };
export const SNACK = { coinPrice: 3, food: 15, fun: 5 };
export const FREE_MEAL = { food: 25, cooldownMs: 30 * 60 * 1000 };

export const BATHE = { fun: 5 };
export const CLEAN_OBJECT = { cleanGain: 10 };
export const PLAY = { fun: 20, energyCost: 5 };
export const PET_TOUCH = { relationship: 1 };

// Nhu cầu: thời gian (giờ) để giảm 100 điểm.
export const DECAY_HOURS = {
  awake: { food: 12, energy: 16, clean: 48, fun: 48 },
  asleep: { food: 24, clean: 48 },
};
export const SLEEP_ENERGY_PER_HOUR = 12.5;
export const CLEAN_PENALTY_ON_POOP = 15;
export const MAX_OFFLINE_DECAY_MS = 24 * 60 * 60 * 1000;

export const POOP = { minMs: 30 * 60 * 1000, maxMs: 90 * 60 * 1000 };

export const SLEEP_SCHEDULE_DEFAULT = { startHour: 22, endHour: 7 };
export const DAY_RESET_HOUR = 4;

// Trưởng thành và kỷ niệm theo số ngày chăm sóc (không cần liên tiếp).
export const GROWTH = {
  careGroupsPerDay: 2,
  adultCareDays: 3,
  memoryCareDay: 7,
};

export const RELATIONSHIP = {
  perCareGroup: 2,
  perInteraction: 2,
  dailyCap: 10,
  tiers: [
    { id: "new", name: "Mới quen", min: 0 },
    { id: "familiar", name: "Quen thuộc", min: 30 },
    { id: "close", name: "Thân thiết", min: 100 },
    { id: "soulmate", name: "Tri kỷ", min: 250 },
  ],
};

export const QUESTS = {
  daily: { feed: 20, play: 20, hygiene: 20, visit: 20 },
  weeklyCareDays: 5,
  weeklyReward: { coins: 100, gems: 2 },
  interestMilestone: { count: 6, gems: 4 },
};

export const HOUSING = {
  startSlots: 3,
  // Chi phí mở chỗ thứ 4, 5, 6.
  expansions: [500, 1000, 2000],
};

// Hoàn xu khi chuyển nhượng: tỷ lệ trên giá gốc loài, làm tròn xuống.
export const TRANSFER = { smallShare: 0.4, adultShare: 0.6 };

// Chỉ bản dev: các loài này nhận nuôi miễn phí để thử bản 3D. Bản phát hành luôn rỗng.
export const DEV_FREE_SPECIES: readonly string[] = import.meta.env.DEV ? ["02-teal-cat"] : [];

export const SLIME_ODDS: Record<
  "playful" | "gentle" | "silly",
  Record<string, number>
> = {
  playful: { "01-pink-rabbit": 0.3, "02-teal-cat": 0.5, "03-purple-cat": 0.2 },
  gentle: { "01-pink-rabbit": 0.6, "02-teal-cat": 0.3, "03-purple-cat": 0.1 },
  silly: { "01-pink-rabbit": 0.2, "02-teal-cat": 0.3, "03-purple-cat": 0.5 },
};

// Trứng ấp: chỉ ra phụ kiện, không ra bé. Tỉ lệ công khai ngay trong cửa hàng.
// Trùng món đã có thì đổi thành xu (một nửa giá gốc), nên không bao giờ mất tiền.
export const INCUBATOR = {
  slots: 2,
  eggs: [
    {
      id: "egg-small",
      coins: 60,
      hours: 1,
      odds: { "bucket-hat": 20, "bow": 20, "scarf": 20, "sleep-cap": 20, "glasses": 10, "bag": 10 },
    },
    {
      id: "egg-big",
      coins: 150,
      hours: 4,
      odds: { "bucket-hat": 5, "bow": 5, "scarf": 5, "sleep-cap": 5, "glasses": 15, "bag": 15, "star-necklace": 25, "vest": 25 },
    },
  ] as { id: string; coins: number; hours: number; odds: Record<string, number> }[],
};

// Cấp của cả nhà: tổng quan hệ của mọi bé chia cho mức này. Mỗi cấp mới có thưởng.
export const HOUSE_LEVEL = { relationshipPerLevel: 40, coinsPerLevel: 40, gemsPerLevel: 1 };

export const RICE_COOKER = {
  incomePerCycle: 30,
  cycleMs: 24 * 60 * 60 * 1000,
  storeCap: 90,
};

export const MOOD_COOLDOWN_MS = 2 * 60 * 60 * 1000;
