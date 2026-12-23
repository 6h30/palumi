import { DAY_RESET_HOUR } from "../config/gameConfig";

// Thời gian được lưu bằng timestamp UTC (ms). Ngày game tính theo múi giờ của tài khoản,
// reset lúc DAY_RESET_HOUR:00. Không dùng múi giờ máy chủ.

export interface LocalParts {
  year: number;
  month: number; // 1..12
  day: number;
  hour: number; // 0..23
  minute: number;
}

const formatterCache = new Map<string, Intl.DateTimeFormat>();

function formatterFor(tz: string): Intl.DateTimeFormat {
  let f = formatterCache.get(tz);
  if (!f) {
    f = new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    });
    formatterCache.set(tz, f);
  }
  return f;
}

export function localParts(ms: number, tz: string): LocalParts {
  const parts = formatterFor(tz).formatToParts(new Date(ms));
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return {
    year: get("year"),
    month: get("month"),
    day: get("day"),
    hour: get("hour"),
    minute: get("minute"),
  };
}

// Khóa ngày game, ví dụ "2026-10-28". Trước DAY_RESET_HOUR thì vẫn thuộc ngày hôm trước.
export function dayKey(ms: number, tz: string): string {
  const p = localParts(ms - DAY_RESET_HOUR * 3600_000, tz);
  return `${p.year}-${String(p.month).padStart(2, "0")}-${String(p.day).padStart(2, "0")}`;
}

export function dayNumberOf(key: string): number {
  const [y, m, d] = key.split("-").map(Number);
  return Date.UTC(y, m - 1, d) / 86400_000;
}

// Số thứ tự tuần (tuần bắt đầu từ thứ Hai) của một khóa ngày "YYYY-MM-DD".
export function weekIndexOfDayKey(key: string): number {
  // 1970-01-01 là thứ Năm; dịch +3 để tuần bắt đầu thứ Hai.
  return Math.floor((dayNumberOf(key) + 3) / 7);
}

export function weekKey(ms: number, tz: string): string {
  return `W${weekIndexOfDayKey(dayKey(ms, tz))}`;
}

// Giờ thập phân theo múi giờ tài khoản, ví dụ 22.5 là 22:30.
export function fractionalHour(ms: number, tz: string): number {
  const p = localParts(ms, tz);
  return p.hour + p.minute / 60;
}

export function inSleepSchedule(
  ms: number,
  tz: string,
  startHour: number,
  endHour: number,
): boolean {
  const h = fractionalHour(ms, tz);
  if (startHour === endHour) return false;
  if (startHour < endHour) return h >= startHour && h < endHour;
  // Lịch qua nửa đêm, ví dụ 22:00–07:00.
  return h >= startHour || h < endHour;
}

export function formatClock(ms: number, tz: string): string {
  const p = localParts(ms, tz);
  return `${String(p.hour).padStart(2, "0")}:${String(p.minute).padStart(2, "0")}`;
}

// Thời điểm reset tiếp theo (mốc DAY_RESET_HOUR:00 kế tiếp) để hiển thị "làm mới lúc ...".
export function nextDayResetAt(ms: number, tz: string): number {
  const p = localParts(ms, tz);
  let candidate = ms - (p.hour * 60 + p.minute) * 60_000; // 00:00 hôm nay (xấp xỉ theo phút)
  candidate += DAY_RESET_HOUR * 3600_000;
  if (candidate <= ms) candidate += 86400_000;
  // Hiệu chỉnh nếu múi giờ lệch do DST/giây nhuận: đưa về đúng mốc giờ local.
  for (let i = 0; i < 3; i++) {
    const c = localParts(candidate, tz);
    const drift = (DAY_RESET_HOUR - c.hour) * 60 + (0 - c.minute);
    if (drift === 0) break;
    candidate += drift * 60_000;
  }
  return candidate;
}
