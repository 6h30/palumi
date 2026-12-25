import { useEffect } from "react";
import { base } from "./parts";

// Bộ animation 2D của từng bé: mỗi clip là một WebP động, nền trong suốt, khung 512 px, chạy 30 khung/giây.
// Điểm đứng của bé nằm ở chân trong khung (đo từ khung idle).
const FEET_IN_FRAME = 0.806;

// Tâm thân theo chiều ngang của từng bé trong khung (đo từ khung idle), để bé đứng giữa stage.
const CENTER_X: Record<string, number> = {
  "01-pink-rabbit": 0.515,
  "02-teal-cat": 0.407,
  "03-purple-cat": 0.448,
  "04-green-unicorn": 0.497,
  "05-yellow-penguin": 0.515,
  "06-blue-axolotl": 0.477,
  "07-banana": 0.519,
  "08-watermelon": 0.505,
  "09-tire": 0.5,
  "10-rice-cooker": 0.496,
};

// Phóng khung: cùng một hệ số cho mọi bé để tỉ lệ giữa các bé được giữ nguyên.
const FRAME_SCALE = 1.3;
// Chân bé đặt ở tỉ lệ này của phòng hiển thị.
const TARGET_FEET = 0.945;

// Thời lượng một lượt của clip chạy một lần (ms), theo JSON gốc.
const ONE_SHOT_MS = 2400;


// Vị trí đỉnh đầu của từng bé trong khung idle 512 px (đo từ alpha của khung 0): [x giữa đầu, y đỉnh đầu].
// Dùng để đặt trang phục lên đầu bé. Đo lại nếu đổi tranh.
export const HEAD_ANCHOR: Record<string, [number, number]> = {
  "01-pink-rabbit": [275, 88],
  "02-teal-cat": [193, 139],
  "03-purple-cat": [255, 71],
  "04-green-unicorn": [259, 150],
  "05-yellow-penguin": [255, 191],
  "06-blue-axolotl": [258, 159],
  "07-banana": [278, 94],
  "08-watermelon": [255, 142],
  "09-tire": [256, 172],
  "10-rice-cooker": [254, 86],
};

// Toạ độ đầu trong ô của bé (px), cùng hệ với SpritePet khi cùng size.
export function headPoint(speciesId: string, size: number): { x: number; y: number } {
  const frameSize = FRAME_SCALE * size;
  const cx = CENTER_X[speciesId] ?? 0.5;
  const left = size / 2 - cx * frameSize;
  const top = TARGET_FEET * size - FEET_IN_FRAME * frameSize;
  const [hx, hy] = HEAD_ANCHOR[speciesId] ?? [256, 100];
  return { x: left + (hx * frameSize) / 512, y: top + (hy * frameSize) / 512 };
}

export const SPRITE_SPECIES = Object.keys(CENTER_X);

export type SpriteClip = "idle" | "walk" | "jump-spin" | "wave";

const ONE_SHOT: Record<SpriteClip, boolean> = {
  idle: false,
  walk: false,
  "jump-spin": true,
  wave: true,
};

interface Props {
  speciesId: string;
  clip: SpriteClip;
  size: number;
  // Gọi khi clip chạy một lần đã xong.
  onDone?: () => void;
}

export function SpritePet({ speciesId, clip, size, onDone }: Props) {
  // Clip một lần: hết thời lượng thì báo xong.
  useEffect(() => {
    if (!ONE_SHOT[clip]) return;
    const id = window.setTimeout(() => onDone?.(), ONE_SHOT_MS);
    return () => window.clearTimeout(id);
  }, [clip, onDone]);

  const frameSize = FRAME_SCALE * size;
  const cx = CENTER_X[speciesId] ?? 0.5;
  const left = size / 2 - cx * frameSize;
  const feetY = TARGET_FEET * size;
  const top = feetY - FEET_IN_FRAME * frameSize;

  return (
    <span
      className="sprite-pet"
      role="img"
      aria-hidden
      style={{
        width: size,
        height: size,
        backgroundImage: `url(${base}art/anim/${speciesId}/webp/${speciesId}-${clip}.webp)`,
        backgroundSize: `${frameSize}px ${frameSize}px`,
        backgroundPosition: `${left}px ${top}px`,
        backgroundRepeat: "no-repeat",
      }}
    >
      {/* Bóng nằm đúng dưới chân bé, không lơ lửng. */}
      <span
        className="sprite-shadow"
        aria-hidden
        style={{ top: feetY - size * 0.02, left: size * 0.22, width: size * 0.56, height: size * 0.07 }}
      />
    </span>
  );
}
