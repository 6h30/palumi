// Âm thanh nhẹ bằng WebAudio, tạo trực tiếp bằng dao động sin (không cần tệp âm thanh).
// Chỉ phát sau khi người chơi đã chạm màn hình lần đầu (trình duyệt chặn âm thanh trước đó).
export type Tone = "tap" | "ok" | "warn" | "reward" | "chime";

let ctx: AudioContext | null = null;

export function wakeSound(): void {
  try {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!ctx && AC) ctx = new AC();
    if (ctx && ctx.state === "suspended") void ctx.resume();
  } catch {
    ctx = null;
  }
}

const NOTES: Record<Tone, number[]> = {
  tap: [523],
  ok: [659],
  warn: [262],
  chime: [659, 880],
  reward: [523, 659, 784, 1046],
};

export function playTone(tone: Tone, enabled: boolean): void {
  if (!enabled || !ctx || ctx.state !== "running") return;
  const audio = ctx;
  NOTES[tone].forEach((hz, i) => {
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    const t = audio.currentTime + 0.085 * i;
    osc.type = "sine";
    osc.frequency.value = hz;
    gain.gain.setValueAtTime(0.00001, t);
    gain.gain.linearRampToValueAtTime(0.08, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.00001, t + 0.26);
    osc.connect(gain).connect(audio.destination);
    osc.start(t);
    osc.stop(t + 0.27);
  });
}
