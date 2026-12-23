import { EVENT_LINES, SPECIES_LINES, type Mood } from "../config/dialogues";
import type { Lang } from "../i18n/lang";
import type { Save } from "./model";

const RECENT_LIMIT = 12;

function fill(text: string, name: string): string {
  return text.replace("{name}", name);
}

function pickFrom<T>(items: T[], rnd: () => number): T {
  return items[Math.floor(rnd() * items.length)];
}

// Chọn câu cho loài theo mood, tránh lặp các câu vừa dùng khi còn lựa chọn khác.
// Nếu hết câu phù hợp thì quay vòng lại từ đầu (có kiểm soát, không lặp ngay).
export function pickSpeciesLine(
  s: Save,
  speciesId: string,
  mood: Mood,
  rnd: () => number,
  lang: Lang,
): string {
  const candidates = SPECIES_LINES.filter(
    (l) => l.speciesId === speciesId && l.moods.includes(mood),
  );
  if (candidates.length === 0) return lang === "en" ? "I'm here with you." : "Mình đang ở đây với bạn.";
  const fresh = candidates.filter((l) => !s.dialogue.recent.includes(l.id));
  const line = pickFrom(fresh.length > 0 ? fresh : candidates, rnd);
  s.dialogue.recent = [...s.dialogue.recent, line.id].slice(-RECENT_LIMIT);
  return line.text[lang];
}

// Câu nói ngẫu nhiên khi pet tự trò chuyện hoặc được chạm. Không ghi vào save,
// nên không ảnh hưởng đến lịch sử câu đã dùng của check-in.
export function randomSpeciesLine(speciesId: string, rnd: () => number, lang: Lang): string {
  const lines = SPECIES_LINES.filter((l) => l.speciesId === speciesId);
  return lines.length === 0 ? "..." : pickFrom(lines, rnd).text[lang];
}

export function pickEventLine(
  kind: keyof typeof EVENT_LINES,
  name: string,
  rnd: () => number,
  lang: Lang,
): string {
  return fill(pickFrom([...EVENT_LINES[kind]], rnd)[lang], name);
}
