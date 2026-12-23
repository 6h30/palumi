import type { Personality } from "../game/model";
import type { Bi } from "../i18n/lang";

export const PERSONALITY_LABEL: Record<Personality, Bi> = {
  playful: { en: "Playful", vi: "Tinh nghịch" },
  gentle: { en: "Gentle", vi: "Dịu dàng" },
  silly: { en: "Silly", vi: "Ngố đáng yêu" },
};

export const PERSONALITY_NOTE: Record<Personality, Bi> = {
  playful: { en: "Often hatches energetic pals.", vi: "Hay ra những bé nhiều năng lượng." },
  gentle: { en: "Often hatches Peach Bunnies. Soft and calm.", vi: "Hay ra Thỏ Đào, nhẹ nhàng và êm ái." },
  silly: { en: "Often hatches Striped Cats. Puzzled and unbothered.", vi: "Hay ra Mèo Sọc, ngơ ngác và tỉnh bơ." },
};
