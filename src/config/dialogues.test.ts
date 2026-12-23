import { describe, expect, it } from "vitest";
import { MOODS, SPECIES_LINES } from "./dialogues";
import { SPECIES } from "./catalog";

describe("nội dung hội thoại", () => {
  it("mỗi loài có đúng 10 câu đặc trưng", () => {
    for (const species of SPECIES) {
      const count = SPECIES_LINES.filter((l) => l.speciesId === species.id).length;
      expect(count, species.id).toBe(10);
    }
  });

  it("mỗi loài có ít nhất 5 câu riêng cho từng mood", () => {
    for (const species of SPECIES) {
      for (const mood of MOODS) {
        const count = SPECIES_LINES.filter(
          (l) => l.speciesId === species.id && l.moods.includes(mood.id),
        ).length;
        expect(count, `${species.id} / ${mood.id}`).toBeGreaterThanOrEqual(5);
      }
    }
  });

  it("mỗi câu có đủ bản tiếng Anh và tiếng Việt", () => {
    for (const line of SPECIES_LINES) {
      expect(line.text.en.length, line.id).toBeGreaterThan(0);
      expect(line.text.vi.length, line.id).toBeGreaterThan(0);
    }
  });

  it("không có câu nào gây tội lỗi hoặc dọa bỏ đi", () => {
    const banned = /\b(abandon|leave you|guilt|die|dying|ignore you|don't care)\b/i;
    for (const line of SPECIES_LINES) {
      expect(line.text.en, line.id).not.toMatch(banned);
    }
  });
});

