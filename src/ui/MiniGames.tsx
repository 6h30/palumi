import { useEffect, useRef, useState, type ReactElement } from "react";
import { rewardMiniGame } from "../game/engine";
import { useLang } from "../i18n/LangContext";
import { Button, Icon, Panel, base } from "./parts";
import { playTone } from "./sound";
import { requestKey, type ScreenProps } from "./types";

type GameId = "peel" | "rope" | "chef";

interface GameDef {
  id: GameId;
  title: { en: string; vi: string };
  hint: { en: string; vi: string };
  rounds: number;
  art: string; // ảnh nền phòng dùng khi chơi
}

export const MINI_GAMES: GameDef[] = [
  {
    id: "peel",
    title: { en: "Banana peel timing", vi: "Ú òa cùng Chuối" },
    hint: { en: "Tap when the marker is in the green zone.", vi: "Chạm khi vạch chạy vào vùng xanh." },
    rounds: 5,
    art: "art/rooms/01-living-room.png",
  },
  {
    id: "rope",
    title: { en: "Little jump rope", vi: "Đường lăn tí hon" },
    hint: { en: "Tap to jump when the rope swings low.", vi: "Chạm để nhảy khi dây đung xuống thấp." },
    rounds: 6,
    art: "art/rooms/04-garden.png",
  },
  {
    id: "chef",
    title: { en: "Little chef", vi: "Đầu bếp nhí" },
    hint: { en: "Remember the order of the food, then tap it.", vi: "Nhớ thứ tự các món, rồi chạm theo đúng thứ tự." },
    rounds: 4,
    art: "art/rooms/02-bedroom.png",
  },
];

const FOOD = ["🍚", "🥕", "🐟", "🍑"];
const MAX_GEMS_PER_RUN = 3;

// Điểm thành kim cương: đạt càng nhiều vòng càng được nhiều, tối đa 3.
export function gemsFor(score: number, rounds: number): number {
  return Math.round((score / rounds) * MAX_GEMS_PER_RUN);
}

type Tr = (en: string, vi: string) => string;

interface GameProps {
  onDone: (score: number) => void;
  sound: boolean;
  tr: Tr;
}

// Vạch chạy qua lại; vùng xanh ở giữa. Chạm khi vạch nằm trong vùng.
function PeelGame({ onDone, sound, tr }: GameProps) {
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [pos, setPos] = useState(0);
  const [note, setNote] = useState("");
  const tRef = useRef(0);
  const { rounds } = MINI_GAMES[0];

  useEffect(() => {
    const id = window.setInterval(() => {
      tRef.current += 0.035;
      // Sóng tam giác 0..1, lặp lại.
      const p = Math.abs(((tRef.current % 2) + 2) % 2 - 1);
      setPos(p);
    }, 30);
    return () => window.clearInterval(id);
  }, []);

  const tap = () => {
    const hit = pos > 0.42 && pos < 0.58;
    playTone(hit ? "ok" : "warn", sound);
    const next = hit ? score + 1 : score;
    setScore(next);
    setNote(hit ? tr("Nice!", "Đúng rồi!") : tr("So close, try again!", "Gần lắm, thử lại!"));
    if (round + 1 >= rounds) {
      window.setTimeout(() => onDone(next), 500);
    } else {
      setRound(round + 1);
    }
  };

  return (
    <div className="mini-field">
      <p className="note">
        {round + 1} / {rounds} · {tr(`${score} points`, `${score} điểm`)}
      </p>
      <div className="mini-track" aria-hidden>
        <div className="mini-zone" />
        <div className="mini-marker" style={{ left: `${pos * 100}%` }} />
      </div>
      <p className="note">{note}</p>
      <Button onClick={tap}>{tr("Tap", "Chạm")}</Button>
    </div>
  );
}

// Dây đung: sóng sin, chạm khi dây xuống thấp (đỉnh sóng).
function RopeGame({ onDone, sound, tr }: GameProps) {
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [swing, setSwing] = useState(0);
  const [note, setNote] = useState("");
  const tRef = useRef(0);
  const { rounds } = MINI_GAMES[1];

  useEffect(() => {
    const id = window.setInterval(() => {
      tRef.current += 0.09;
      setSwing(Math.sin(tRef.current));
    }, 30);
    return () => window.clearInterval(id);
  }, []);

  const tap = () => {
    const hit = swing > 0.85;
    playTone(hit ? "ok" : "warn", sound);
    const next = hit ? score + 1 : score;
    setScore(next);
    setNote(hit ? tr("Nice jump!", "Nhảy đẹp!") : tr("Caught the rope!", "Vướng dây rồi!"));
    if (round + 1 >= rounds) {
      window.setTimeout(() => onDone(next), 500);
    } else {
      setRound(round + 1);
    }
  };

  return (
    <div className="mini-field">
      <p className="note">
        {round + 1} / {rounds} · {tr(`${score} points`, `${score} điểm`)}
      </p>
      <div className="mini-rope" aria-hidden>
        <div className="mini-rope-line" style={{ transform: `translateY(${(1 - swing) * 40}px)` }} />
      </div>
      <p className="note">{note}</p>
      <Button onClick={tap}>{tr("Jump", "Nhảy")}</Button>
    </div>
  );
}

// Nhớ thứ tự: món hiện lần lượt, rồi chạm lại đúng thứ tự.
function ChefGame({ onDone, sound, tr }: GameProps) {
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [seq, setSeq] = useState<number[]>([]);
  const [showing, setShowing] = useState(-1);
  const [input, setInput] = useState<number[]>([]);
  const [note, setNote] = useState("");
  const { rounds } = MINI_GAMES[2];

  // Bắt đầu mỗi vòng: thêm một món vào chuỗi rồi chiếu lần lượt.
  useEffect(() => {
    const next = [...seq, Math.floor(Math.random() * FOOD.length)];
    setSeq(next);
    setInput([]);
    setShowing(-1);
    let i = 0;
    const id = window.setInterval(() => {
      if (i >= next.length) {
        window.clearInterval(id);
        setShowing(-1);
        return;
      }
      setShowing(next[i]);
      i += 1;
      window.setTimeout(() => setShowing(-1), 380);
    }, 650);
    return () => window.clearInterval(id);
    // Chỉ chạy khi sang vòng mới.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round]);

  const choose = (food: number) => {
    if (showing !== -1 || seq.length === 0) return;
    const nextInput = [...input, food];
    const k = nextInput.length - 1;
    if (seq[k] !== food) {
      playTone("warn", sound);
      setNote(tr("Wrong order, next round!", "Sai thứ tự rồi, sang vòng sau!"));
      // Sai thì vòng này không được điểm; sang vòng kế tiếp với chuỗi mới.
      advance(score);
      return;
    }
    setInput(nextInput);
    if (nextInput.length === seq.length) {
      playTone("ok", sound);
      setNote(tr("Delicious!", "Ngon quá!"));
      setScore((v) => v + 1);
      advance(score + 1);
    }
  };

  const advance = (nextScore: number) => {
    if (round + 1 >= rounds) {
      window.setTimeout(() => onDone(nextScore), 700);
    } else {
      window.setTimeout(() => {
        setRound((r) => r + 1);
        setNote("");
      }, 700);
    }
  };

  return (
    <div className="mini-field">
      <p className="note">
        {round + 1} / {rounds} · {tr(`${score} points`, `${score} điểm`)}
      </p>
      <div className="mini-food-row" aria-live="polite">
        {showing !== -1 && <span className="mini-food-show">{FOOD[showing]}</span>}
      </div>
      <div className="mini-food-pick">
        {FOOD.map((f, i) => (
          <button key={i} type="button" className="mini-food" onClick={() => choose(i)} aria-label={tr(`Food ${i + 1}`, `Món ${i + 1}`)}>
            {f}
          </button>
        ))}
      </div>
      <p className="note">{note || tr("Watch closely, then tap in the same order.", "Nhìn kỹ rồi chạm theo đúng thứ tự.")}</p>
    </div>
  );
}

const COMPONENTS: Record<GameId, (p: GameProps) => ReactElement> = {
  peel: PeelGame,
  rope: RopeGame,
  chef: ChefGame,
};

export function MiniGamesScreen(props: ScreenProps) {
  const { save, now, act, go, busy, notify, activePetId } = props;
  const { tr } = useLang();
  const petId = activePetId ?? save.companionId ?? "none";
  const [active, setActive] = useState<GameId | null>(null);
  const [result, setResult] = useState<{ score: number; gems: number } | null>(null);
  const sound = save.settings.sound;

  const finish = async (game: GameDef, score: number) => {
    const gems = gemsFor(score, game.rounds);
    const out = await act((s, at) => rewardMiniGame(s, at, gems, requestKey("mini", `${game.id}:${petId}`, now)));
    if (out?.ok) {
      notify(tr(`Mini game reward: ${out.value} gems.`, `Thưởng trò chơi: ${out.value} kim cương.`));
      playTone("reward", sound);
    }
    setResult({ score, gems: out?.ok ? (out.value ?? 0) : 0 });
    setActive(null);
  };

  const current = active ? MINI_GAMES.find((g) => g.id === active) : null;
  const Game = active ? COMPONENTS[active] : null;

  return (
    <div className="stack-lg">
      <div className="screen-head">
        <button type="button" className="icon-btn" aria-label={tr("Back", "Quay lại")} onClick={() => go("play")}>
          <Icon name="back" size={24} />
        </button>
        <h2>{tr("Mini games", "Trò chơi nhỏ")}</h2>
      </div>

      {!current && (
        <Panel note={tr("Each game gives up to 3 gems.", "Mỗi ván nhận tối đa 3 kim cương.")}>
          <div className="mini-menu">
            {MINI_GAMES.map((g) => (
              <button
                key={g.id}
                type="button"
                className="mini-card"
                disabled={busy}
                onClick={() => {
                  setResult(null);
                  setActive(g.id);
                }}
              >
                <strong>{tr(g.title.en, g.title.vi)}</strong>
                <span>{tr(g.hint.en, g.hint.vi)}</span>
              </button>
            ))}
          </div>
          {result && (
            <p className="note">
              {tr(`Score ${result.score}. Gems earned: ${result.gems}.`, `Điểm ${result.score}. Kim cương nhận được: ${result.gems}.`)}
            </p>
          )}
        </Panel>
      )}

      {current && Game && (
        <Panel title={tr(current.title.en, current.title.vi)} note={tr(current.hint.en, current.hint.vi)}>
          <div className="mini-stage" style={{ backgroundImage: `url(${base}${current.art})` }}>
            <div className="mini-shade">
              <Game onDone={(score) => void finish(current, score)} sound={sound} tr={tr} />
            </div>
          </div>
        </Panel>
      )}
    </div>
  );
}
