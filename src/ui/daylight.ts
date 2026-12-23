// Ánh sáng trong phòng theo giờ: bóng tối nhẹ ban đêm, nắng vàng qua cửa ban ngày,
// và đèn ấm buổi tối. Nội suy tuyến tính giữa các mốc giờ.
export interface Daylight {
  shade: number; // 0 = sáng, 1 = tối nhất (màu xanh đêm)
  sun: number; // 0..1 độ mạnh của vệt nắng
  lamp: number; // 0..1 độ mạnh của đèn ấm
}

const KEYS: [hour: number, shade: number, sun: number, lamp: number][] = [
  [0, 0.7, 0, 0.9],
  [5, 0.55, 0, 0.5],
  [6.25, 0.1, 0.85, 0.1],
  [8, 0, 0.78, 0],
  [16, 0, 0.74, 0.05],
  [17.25, 0.2, 0.14, 0.6],
  [18.75, 0.5, 0, 0.9],
  [21.5, 0.65, 0, 0.9],
  [24, 0.7, 0, 0.9],
];

export function daylightAt(date: Date): Daylight {
  const h = date.getHours() + date.getMinutes() / 60;
  let i = 1;
  while (i < KEYS.length - 1 && KEYS[i][0] < h) i++;
  const a = KEYS[i - 1];
  const b = KEYS[i];
  const q = (h - a[0]) / (b[0] - a[0]);
  const u = q * q * (3 - 2 * q);
  const mix = (x: number, y: number) => x + (y - x) * u;
  return { shade: mix(a[1], b[1]), sun: mix(a[2], b[2]), lamp: mix(a[3], b[3]) };
}
