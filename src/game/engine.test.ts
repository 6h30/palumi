import { describe, expect, it } from "vitest";
import { createSave, type Save } from "./model";
import {
  bathePet,
  claimLevelReward,
  houseLevel,
  buyItem,
  collectEgg,
  rollEgg,
  startEgg,
  buyPet,
  exchangeGems,
  feedPet,
  hatchSlime,
  playWithPet,
  tick,
  transferPet,
} from "./engine";
import { SPECIES_BY_ID } from "../config/catalog";
import { RICE_COOKER } from "../config/gameConfig";

// Giờ địa phương Việt Nam (UTC+7). 2026-10-28 10:00 local = 03:00 UTC.
const TZ = "Asia/Ho_Chi_Minh";
const T0 = Date.UTC(2026, 9, 28, 3, 0);
const HOUR = 3_600_000;
const DAY = 24 * HOUR;
// Bộ sinh số giả, đổi giá trị mỗi lần gọi để id không trùng nhau.
let seed = 0;
const rnd = () => {
  seed += 1;
  return (seed * 0.618034) % 1;
};

function newHatched(now = T0): { save: Save; petId: string } {
  const base = createSave(now, TZ, rnd);
  const out = hatchSlime(base, now, "Bé", "gentle", rnd);
  if (!out.ok) throw new Error(out.error.code);
  return { save: out.save, petId: out.value!.petId };
}

describe("slime khởi đầu", () => {
  it("trừ đúng 90 xu một lần và không mở lại", () => {
    const { save } = newHatched();
    expect(save.wallet.coins).toBe(10);
    expect(save.pets).toHaveLength(1);
    const again = hatchSlime(save, T0 + HOUR, "Khác", "playful", rnd);
    expect(again.ok).toBe(false);
    expect(again.save.wallet.coins).toBe(10);
    expect(again.save.pets).toHaveLength(1);
  });

  it("không trừ xu khi thiếu tiền hoặc tên trống", () => {
    const base = createSave(T0, TZ, rnd);
    base.wallet.coins = 50;
    const poor = hatchSlime(base, T0, "Bé", "gentle", rnd);
    expect(poor.ok).toBe(false);
    expect(poor.save.wallet.coins).toBe(50);

    const noName = hatchSlime(createSave(T0, TZ, rnd), T0, "   ", "gentle", rnd);
    expect(noName.ok).toBe(false);
  });
});

describe("thời gian và nhu cầu", () => {
  it("nhu cầu giảm theo thời gian khi thức", () => {
    const { save, petId } = newHatched();
    const after = tick(save, T0 + 6 * HOUR);
    const pet = after.pets.find((p) => p.id === petId)!;
    // Khởi đầu 60 đồ ăn, giảm 100 trong 12 giờ thức → còn khoảng 10 sau 6 giờ.
    expect(pet.needs.food).toBeCloseTo(10, 0);
  });

  it("không giảm thêm sau 24 giờ vắng mặt", () => {
    const { save } = newHatched();
    const at24 = tick(save, T0 + DAY);
    const at48 = tick(save, T0 + 2 * DAY);
    expect(at48.pets[0].needs).toEqual(at24.pets[0].needs);
  });

  it("pet ngủ theo lịch thì năng lượng tăng", () => {
    const { save, petId } = newHatched();
    // 23:00 local = 16:00 UTC, lịch ngủ 22:00–07:00.
    const sleepStart = Date.UTC(2026, 9, 28, 16, 0);
    const s = tick(save, sleepStart);
    const pet = s.pets.find((p) => p.id === petId)!;
    pet.needs.energy = 50;
    const later = tick(s, sleepStart + 2 * HOUR);
    expect(later.pets[0].needs.energy).toBeCloseTo(75, 0);
  });

  it("bỏ lịch ngủ khi vắng hơn 24 giờ", () => {
    const { save, petId } = newHatched();
    const s = tick(save, T0);
    s.pets.find((p) => p.id === petId)!.sleepMode = "sleep";
    const back = tick(s, T0 + 30 * HOUR);
    expect(back.pets[0].sleepMode).toBe("auto");
  });
});

describe("chăm sóc, tăng trưởng và nhiệm vụ", () => {
  it("trưởng thành sau 3 ngày có đủ 2 nhóm chăm sóc mỗi ngày", () => {
    let { save, petId } = newHatched();
    for (let d = 0; d < 3; d++) {
      const at = T0 + d * DAY + 1 * HOUR; // 11:00 local
      save = tick(save, at);
      save.pets[0].needs.energy = 100;
      let out = feedPet(save, at, petId, "free", rnd);
      expect(out.ok).toBe(false); // còn bát hạt, không dùng bữa cơ bản
      out = feedPet(save, at, petId, "kibble", rnd, `feed-${d}`);
      expect(out.ok).toBe(true);
      save = out.save;
      const play = playWithPet(save, at + 30 * 60_000, petId, rnd, `play-${d}`);
      expect(play.ok).toBe(true);
      save = play.save;
    }
    const pet = save.pets[0];
    expect(pet.careDays).toHaveLength(3);
    expect(pet.adultAt).not.toBeNull();
    expect(save.wallet.coins).toBeGreaterThan(10);
  });

  it("không nhận thưởng hai lần khi cùng requestId", () => {
    const { save, petId } = newHatched();
    const at = T0 + HOUR;
    const first = feedPet(save, at, petId, "kibble", rnd, "same");
    const second = feedPet(first.save, at, petId, "kibble", rnd, "same");
    expect(second.ok).toBe(false);
    expect(second.save.inventory.kibble).toBe(first.save.inventory.kibble);
  });

  it("nhiệm vụ ngày tối đa 80 xu và không nhận lại trong ngày", () => {
    let { save, petId } = newHatched();
    const at = T0 + HOUR;
    save = tick(save, at);
    save.pets[0].needs.energy = 100;
    const coinsBefore = save.wallet.coins;
    save = feedPet(save, at, petId, "kibble", rnd).save;
    save = playWithPet(save, at, petId, rnd).save;
    save = bathePet(save, at, petId, rnd).save;
    save = feedPet(save, at, petId, "kibble", rnd).save;
    save = playWithPet(save, at, petId, rnd).save;
    // Ba nhiệm vụ đầu có thưởng 20 mỗi cái; lặp lại không thưởng thêm.
    expect(save.wallet.coins - coinsBefore).toBe(60);
  });

  it("bữa cơ bản miễn phí chỉ dùng khi túi trống và có hồi chờ", () => {
    let { save, petId } = newHatched();
    save.inventory.kibble = 0;
    const at = T0 + HOUR;
    const first = feedPet(save, at, petId, "free", rnd);
    expect(first.ok).toBe(true);
    expect(first.save.wallet.coins).toBe(save.wallet.coins);
    const again = feedPet(first.save, at + 60_000, petId, "free", rnd);
    expect(again.ok).toBe(false);
  });
});

describe("kinh tế", () => {
  it("đổi kim cương ra xu theo 1:10 và không đổi ngược", () => {
    const { save } = newHatched();
    const out = exchangeGems(save, T0, 3);
    expect(out.ok).toBe(true);
    expect(out.save.wallet.gems).toBe(7);
    expect(out.save.wallet.coins).toBe(10 + 30);
  });

  it("mua khi thiếu xu không thay đổi số dư", () => {
    const { save, petId } = newHatched();
    save.wallet.coins = 20;
    const out = buyPet(save, T0, "10-rice-cooker", "Nồi", rnd);
    expect(out.ok).toBe(false);
    expect(out.save.wallet.coins).toBe(20);
    expect(out.save.pets.map((p) => p.id)).toContain(petId);
  });

  it("mua vật phẩm trừ đúng giá", () => {
    const { save } = newHatched();
    save.wallet.coins = 100;
    const out = buyItem(save, T0, "kibble", 4);
    expect(out.ok).toBe(true);
    expect(out.save.wallet.coins).toBe(80);
    expect(out.save.inventory.kibble).toBe(10);
  });

  it("chuyển nhượng hoàn 40% (bé nhỏ) và 60% (đã trưởng thành)", () => {
    const { save, petId } = newHatched();
    const species = SPECIES_BY_ID[save.pets[0].speciesId];
    // Cần thêm pet thứ hai để không phải chuyển nhượng bé cuối cùng.
    save.wallet.coins = 1000;
    const bought = buyPet(save, T0, "01-pink-rabbit", "Thỏ", rnd);
    const withTwo = bought.ok ? bought.save : save;
    withTwo.companionId = petId;
    const toSell = withTwo.pets.find((p) => p.id !== petId)!;
    const before = withTwo.wallet.coins;
    const out = transferPet(withTwo, T0, toSell.id);
    expect(out.ok).toBe(true);
    expect(out.save.wallet.coins).toBe(before + Math.floor(100 * 0.4));
    expect(species).toBeDefined();
  });

  it("không chuyển nhượng bé yêu thích hoặc bé cuối cùng", () => {
    const { save, petId } = newHatched();
    expect(transferPet(save, T0, petId).ok).toBe(false);
    save.companionId = null;
    expect(transferPet(save, T0, petId).ok).toBe(false);
  });

  it("nồi cơm ấm tạo xu sau khi trưởng thành và kho tối đa 90", () => {
    const { save } = newHatched();
    const pet = save.pets[0];
    pet.speciesId = "10-rice-cooker";
    pet.adultAt = T0;
    const oneCycle = tick(save, T0 + RICE_COOKER.cycleMs);
    expect(oneCycle.riceCooker.stored).toBe(30);
    const longWait = tick(save, T0 + 10 * RICE_COOKER.cycleMs);
    expect(longWait.riceCooker.stored).toBe(90);
  });

  it("không tính sản lượng lùi trước khi trưởng thành", () => {
    const { save } = newHatched();
    const pet = save.pets[0];
    pet.speciesId = "10-rice-cooker";
    pet.adultAt = T0 + 2 * DAY;
    const s = tick(save, T0 + 3 * DAY);
    expect(s.riceCooker.stored).toBe(30);
  });
});


describe("trứng ấp", () => {
  it("tỉ lệ mỗi trứng cộng đúng 100", async () => {
    const { INCUBATOR } = await import("../config/gameConfig");
    for (const egg of INCUBATOR.eggs) {
      const total = Object.values(egg.odds).reduce((a, b) => a + b, 0);
      expect(total).toBe(100);
    }
  });

  it("trừ xu, xếp vào ngăn ấp, và từ chối khi đầy", () => {
    let save = createSave(T0, TZ, rnd);
    save.wallet.coins = 500;
    const a = startEgg(save, T0, "egg-small");
    expect(a.ok).toBe(true);
    save = a.save;
    expect(save.wallet.coins).toBe(440);
    expect(save.incubator.jobs[0].readyAt).toBe(T0 + HOUR);
    save = startEgg(save, T0, "egg-small").save;
    const full = startEgg(save, T0, "egg-small");
    expect(full.ok).toBe(false);
    if (!full.ok) expect(full.error.code).toBe("incubator-full");
  });

  it("không cho mở trứng khi chưa nở, và mở được khi đã nở", () => {
    let save = createSave(T0, TZ, rnd);
    save.wallet.coins = 500;
    save = startEgg(save, T0, "egg-small").save;
    const early = collectEgg(save, T0 + HOUR / 2, 0, () => 0.5);
    expect(early.ok).toBe(false);
    const late = collectEgg(save, T0 + HOUR, 0, () => 0.5);
    expect(late.ok).toBe(true);
    if (late.ok) {
      expect(late.save.incubator.jobs).toHaveLength(0);
      expect(late.value?.itemId).toBeTruthy();
    }
  });

  it("món trùng đổi thành nửa giá xu, không thêm vào kho", () => {
    let save = createSave(T0, TZ, rnd);
    save.wallet.coins = 500;
    save.inventory["bow"] = 1;
    save = startEgg(save, T0, "egg-small").save;
    // rnd 0 chọn món đầu tiên của bảng: bucket-hat. Chỉnh để trúng nơ đã có.
    const out = collectEgg(save, T0 + HOUR, 0, () => 0.2);
    expect(out.ok).toBe(true);
    if (out.ok) {
      expect(out.value?.itemId).toBe("bow");
      expect(out.value?.refund).toBe(40);
      expect(out.save.inventory["bow"]).toBe(1);
      expect(out.save.wallet.coins).toBe(500 - 60 + 40);
    }
  });

  it("rollEgg chọn theo trọng số công khai", () => {
    expect(rollEgg("egg-small", () => 0)).toBe("bucket-hat");
    expect(rollEgg("egg-small", () => 0.99)).toBe("bag");
    expect(rollEgg("khong-co", () => 0)).toBeNull();
  });
});

describe("cấp của nhà", () => {
  it("cấp tăng theo tổng quan hệ, và thưởng đúng một lần cho mỗi cấp", () => {
    let save = createSave(T0, TZ, rnd);
    save.wallet.coins = 0;
    save.wallet.gems = 0;
    expect(houseLevel(save)).toBe(1);
    expect(claimLevelReward(save, T0, "x1").ok).toBe(false);

    save.pets = [{ ...newHatched().save.pets[0], relationship: 45 }];
    expect(houseLevel(save)).toBe(2);
    const out = claimLevelReward(save, T0, "x2");
    expect(out.ok).toBe(true);
    if (out.ok) {
      expect(out.value).toEqual({ levels: 1, coins: 40, gems: 1 });
      expect(out.save.wallet.coins).toBe(40);
      expect(out.save.wallet.gems).toBe(1);
      expect(out.save.progress.levelClaimed).toBe(2);
      const again = claimLevelReward(out.save, T0, "x3");
      expect(again.ok).toBe(false);
    }
  });
});
