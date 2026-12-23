import { useEffect, useState } from "react";
import { daylightAt } from "./daylight";
import { onFx, takePendingFx, type FxKind } from "./fx";

// Ánh sáng theo giờ, vẽ đè lên nền phòng (không chặn thao tác chạm).
export function RoomLight({ now }: { now: number }) {
  const d = daylightAt(new Date(now));
  return (
    <>
      <div className="room-night" style={{ opacity: d.shade * 0.5 }} />
      <div className="room-sun" style={{ opacity: d.sun * 0.85 }} />
      <div className="room-lamp" style={{ opacity: d.lamp * 0.8 }} />
    </>
  );
}

interface Particle {
  id: number;
  kind: FxKind;
  left: number;
  delay: number;
}

const LIFE_MS = 3200;
const COUNT: Record<FxKind, number> = { bath: 9, cuddle: 6, nap: 3 };
const GLYPH: Record<FxKind, string> = { bath: "", cuddle: "♥", nap: "z" };

// Hiệu ứng ngắn khi có hành động: bọt (tắm), tim (ở cùng), chữ z (ngủ).
export function RoomFx() {
  const [items, setItems] = useState<Particle[]>([]);

  useEffect(() => {
    let seq = 0;
    const spawn = (kind: FxKind) => {
      const batch: Particle[] = Array.from({ length: COUNT[kind] }, (_, i) => ({
        id: ++seq,
        kind,
        left: 15 + Math.random() * 70,
        delay: i * 0.12,
      }));
      setItems((cur) => [...cur, ...batch]);
      window.setTimeout(() => {
        const ids = new Set(batch.map((b) => b.id));
        setItems((cur) => cur.filter((p) => !ids.has(p.id)));
      }, LIFE_MS + 400);
    };
    // Hiệu ứng vừa xảy ra ở màn khác (ví dụ vừa tắm xong) thì phát khi phòng hiện lại.
    takePendingFx().forEach(spawn);
    return onFx(spawn);
  }, []);

  return (
    <div className="room-fx" aria-hidden>
      {items.map((p) => (
        <span
          key={p.id}
          className={`fx fx-${p.kind}`}
          style={{ left: `${p.left}%`, animationDelay: `${p.delay}s` }}
        >
          {GLYPH[p.kind]}
        </span>
      ))}
    </div>
  );
}
