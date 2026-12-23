// Hiệu ứng trong phòng (bọt khi tắm, tim khi ở cùng, thở khi ngủ).
// Màn hành động phát ra một sự kiện; khung phòng nghe và hiện hiệu ứng vài giây.
// Nếu phòng chưa hiện (người chơi đang ở màn khác) thì hiệu ứng được giữ lại một lúc để phát khi mở phòng.
export type FxKind = "bath" | "nap" | "cuddle";

type Listener = (kind: FxKind) => void;
const listeners = new Set<Listener>();
let pending: { kind: FxKind; at: number }[] = [];
const KEEP_MS = 4000;

export function emitFx(kind: FxKind): void {
  const at = Date.now();
  pending = [...pending.filter((p) => at - p.at < KEEP_MS), { kind, at }];
  listeners.forEach((l) => l(kind));
}

export function onFx(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

// Lấy các hiệu ứng còn mới và xoá khỏi hàng đợi.
export function takePendingFx(): FxKind[] {
  const at = Date.now();
  const fresh = pending.filter((p) => at - p.at < KEEP_MS).map((p) => p.kind);
  pending = [];
  return fresh;
}
