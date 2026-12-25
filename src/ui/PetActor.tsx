import { useCallback, useEffect, useRef, useState } from "react";
import { randomSpeciesLine } from "../game/dialogue";
import type { Pet } from "../game/model";
import { useLang } from "../i18n/LangContext";
import { ItemIcon } from "./parts";
import { SpritePet, headPoint, type SpriteClip } from "./SpritePet";

const TAP_CLIPS: SpriteClip[] = ["jump-spin", "wave"];

// Chỗ mặc của từng phụ kiện trên người bé.
const OUTFIT_SLOT: Record<string, "head" | "face" | "neck"> = {
  "bucket-hat": "head",
  "sleep-cap": "head",
  bow: "head",
  glasses: "face",
  scarf: "neck",
  bag: "neck",
  "star-necklace": "neck",
  vest: "neck",
};

// Kích thước pet trong phòng (px), lớn hơn 1,5 lần so với trước (220).
const PET_SIZE = 330;

// Vị trí tính theo phần trăm chiều rộng phòng. Pet đi trong dải này để không lấn mép.
const MIN_X = 30;
const MAX_X = 70;
const SPEED = 0.6; // % mỗi 100 ms, khoảng 6% chiều rộng mỗi giây
const STEP_MS = 100;
const TYPE_MS = 35; // mỗi chữ hiện ra trong bong bóng lời nói
const HOLD_MS = 4000; // thời gian giữ lời nói sau khi hiện đủ
const WANDER_MIN_MS = 4000;
const WANDER_MAX_MS = 9000;
const CHAT_MIN_MS = 18000;
const CHAT_MAX_MS = 30000;
const TURN_FLIP_MS = 300;
const TURN_END_MS = 650;

interface Props {
  pet: Pick<Pet, "id" | "speciesId" | "name" | "poop" | "accessories">;
  asleep: boolean;
  reduceMotion: boolean;
  greeting: string;
  speciesName: string;
}

const between = (min: number, max: number, rnd: () => number) => min + rnd() * (max - min);

// Pet đứng yên, đi qua lại trong phòng, quay đầu và nói chuyện.
// Trạng thái chuyển động chỉ nằm trên màn hình, không ghi vào save.
export function PetActor({ pet, asleep, reduceMotion, greeting }: Props) {
  const { lang } = useLang();
  const [x, setX] = useState(50);
  const [dir, setDir] = useState<1 | -1>(1);
  const [target, setTarget] = useState<number | null>(null);
  const [turning, setTurning] = useState(false);
  const [line, setLine] = useState<string | null>(greeting);
  const [shown, setShown] = useState(0);
  const [tapClip, setTapClip] = useState<SpriteClip | null>(null);
  const tapCount = useRef(0);
  const finishTap = useCallback(() => setTapClip(null), []);
  const xRef = useRef(x);
  const turnTimers = useRef<number[]>([]);

  const walking = target !== null;

  // Chữ hiện dần; khi người dùng bật giảm chuyển động thì hiện đủ ngay.
  useEffect(() => {
    if (line === null) return;
    if (shown < line.length) {
      if (reduceMotion) {
        setShown(line.length);
        return;
      }
      const id = window.setTimeout(() => setShown((n) => n + 1), TYPE_MS);
      return () => window.clearTimeout(id);
    }
    const id = window.setTimeout(() => setLine(null), HOLD_MS);
    return () => window.clearTimeout(id);
  }, [line, shown, reduceMotion]);

  const speak = (text: string) => {
    setLine(text);
    setShown(0);
  };

  // Lời chào mới khi đổi pet.
  useEffect(() => {
    speak(greeting);
  }, [greeting]);

  // Tự trò chuyện định kỳ khi pet đang thức.
  useEffect(() => {
    if (asleep) return;
    let id = 0;
    const schedule = () => {
      id = window.setTimeout(() => {
        speak(randomSpeciesLine(pet.speciesId, Math.random, lang));
        schedule();
      }, between(CHAT_MIN_MS, CHAT_MAX_MS, Math.random));
    };
    schedule();
    return () => window.clearTimeout(id);
  }, [asleep, pet.speciesId]);

  // Quay đầu: thu hẹp theo chiều ngang, đổi hướng ở giữa động tác.
  const turn = () => {
    turnTimers.current.forEach((t) => window.clearTimeout(t));
    setTurning(true);
    turnTimers.current = [
      window.setTimeout(() => setDir((d) => (d === 1 ? -1 : 1)), TURN_FLIP_MS),
      window.setTimeout(() => setTurning(false), TURN_END_MS),
    ];
  };

  useEffect(() => () => turnTimers.current.forEach((t) => window.clearTimeout(t)), []);

  // Chọn điểm đến ngẫu nhiên sau một khoảng nghỉ.
  useEffect(() => {
    if (asleep || reduceMotion || target !== null || turning) return;
    const id = window.setTimeout(() => {
      const next = between(MIN_X, MAX_X, Math.random);
      if (Math.abs(next - xRef.current) < 5) return;
      setDir(next > xRef.current ? 1 : -1);
      setTarget(next);
    }, between(WANDER_MIN_MS, WANDER_MAX_MS, Math.random));
    return () => window.clearTimeout(id);
  }, [asleep, reduceMotion, target, turning]);

  // Đi tới điểm đến từng bước nhỏ.
  useEffect(() => {
    if (target === null) return;
    const id = window.setInterval(() => {
      const d = target - xRef.current;
      if (Math.abs(d) <= SPEED) {
        xRef.current = target;
        setX(target);
        setTarget(null);
        // Thỉnh thoảng quay lại khi tới nơi để trông tự nhiên hơn.
        if (Math.random() < 0.4) turn();
        return;
      }
      const next = xRef.current + Math.sign(d) * SPEED;
      xRef.current = next;
      setX(next);
    }, STEP_MS);
    return () => window.clearInterval(id);
  }, [target]);

  // Dừng đi khi pet ngủ.
  useEffect(() => {
    if (asleep && target !== null) setTarget(null);
  }, [asleep, target]);

  const onTap = () => {
    if (asleep) return;
    if (!reduceMotion) {
      setTapClip(TAP_CLIPS[tapCount.current % TAP_CLIPS.length]);
      tapCount.current += 1;
    }
    turn();
    speak(randomSpeciesLine(pet.speciesId, Math.random, lang));
  };

  // Trang phục đang mặc (tối đa một món), vẽ ở đầu bé; đổi hướng cùng bé.
  const outfit = pet.accessories[0] ?? null;
  const head = headPoint(pet.speciesId, PET_SIZE);
  const OUTFIT_PX = Math.round(PET_SIZE * 0.42);
  const slot = OUTFIT_SLOT[outfit ?? ""] ?? "head";
  // Vị trí dọc theo từng chỗ mặc: đội đầu trên đỉnh, kính ngang mắt, khăn/vòng cổ dưới đầu.
  const dy = slot === "face" ? OUTFIT_PX * 0.05 : slot === "neck" ? OUTFIT_PX * 0.55 : -OUTFIT_PX * 0.5;

  const classes = ["pet-actor"];
  if (walking && !asleep) classes.push("is-walking");
  if (turning) classes.push("is-turning");
  if (asleep) classes.push("is-asleep");

  return (
    <div className="pet-stage" style={{ left: `${x}%` }}>
      {line !== null && (
        <div className="bubble" role="status" aria-live="polite">
          {line.slice(0, shown)}
        </div>
      )}
      <div className="pet-facing" style={{ transform: `scaleX(${dir})` }}>
        {outfit && (
          <span
            className="pet-outfit"
            aria-hidden
            style={{ left: `calc(50% + ${head.x - PET_SIZE / 2}px)`, top: head.y + dy }}
          >
            <ItemIcon itemId={outfit} size={OUTFIT_PX} />
          </span>
        )}
        <button type="button" className={classes.join(" ")} onClick={onTap} aria-label={`${pet.name}: chạm để trò chuyện`}>
          <SpritePet
            speciesId={pet.speciesId}
            clip={tapClip ?? (walking && !asleep ? "walk" : "idle")}
            size={PET_SIZE}
            onDone={finishTap}
          />
        </button>
      </div>
      {pet.poop === 1 && (
        <span className="poop-tag" role="img" aria-label="Có vật thể cần dọn">
          💩
        </span>
      )}
      {asleep && (
        <span className="zz" aria-hidden>
          Z z
        </span>
      )}
    </div>
  );
}


