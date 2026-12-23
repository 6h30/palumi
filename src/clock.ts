// Đồng hồ của game. Chỉ dev/test mới được lùi/tiến thời gian (xem DevTools trong Cài đặt).
let offsetMs = 0;

export const nowMs = (): number => Date.now() + offsetMs;

export function shiftClock(ms: number): void {
  if (!import.meta.env.DEV) return;
  offsetMs += ms;
}

export function clockOffsetMs(): number {
  return offsetMs;
}
