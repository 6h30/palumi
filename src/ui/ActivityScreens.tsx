import { useEffect, useRef, useState } from "react";
import { SPECIES_BY_ID } from "../config/catalog";
import { CHECKIN_NEEDS, MOODS, type CheckinNeed, type Mood } from "../config/dialogues";
import { FREE_MEAL, RATION, SNACK } from "../config/gameConfig";
import { bathePet, checkIn, cleanPoop, feedPet, playWithPet, setSleep, type Outcome } from "../game/engine";
import type { Pet } from "../game/model";
import { useLang } from "../i18n/LangContext";
import { Button, Icon, ItemIcon, NeedsGrid, Panel, PetPortrait, base } from "./parts";
import { emitFx, type FxKind } from "./fx";
import { playTone, type Tone } from "./sound";
import { requestKey, type ScreenProps } from "./types";

interface PetScreenProps extends ScreenProps {
  pet: Pet;
}

const pad = (h: number) => String(h).padStart(2, "0");

// Chạy một thao tác và báo kết quả thành công. Lỗi đã được App hiển thị.
// Chạy một thao tác chăm sóc; khi thành công thì báo tin, phát âm và hiệu ứng nếu có.
type Feedback = { tone: Tone; fx?: FxKind };
function useRun(notify: (m: string) => void, sound: boolean) {
  return async (label: string, job: () => Promise<Outcome<unknown> | null>, feedback?: Feedback) => {
    const out = await job();
    if (!out?.ok) return;
    notify(label);
    if (feedback) {
      playTone(feedback.tone, sound);
      if (feedback.fx) emitFx(feedback.fx);
    }
  };
}

function BackRow({ onBack, title }: { onBack: () => void; title: string }) {
  const { tr } = useLang();
  return (
    <div className="screen-head">
      <button type="button" className="icon-btn" aria-label={tr("Back", "Quay lại")} onClick={onBack}>
        <Icon name="back" size={24} />
      </button>
      <h2 className="screen-title">{title}</h2>
      <span className="icon-spacer" aria-hidden />
    </div>
  );
}

// ---------- Chăm sóc ----------

export function CareScreen(props: PetScreenProps) {
  const { save, now, act, busy, notify, pet, go } = props;
  const { lang, tr } = useLang();
  const run = useRun(notify, save.settings.sound);
  const species = SPECIES_BY_ID[pet.speciesId];
  const kibble = save.inventory.kibble ?? 0;
  const carrot = save.inventory.carrot ?? 0;
  const freeReadyAt = save.freeMealAt !== null ? save.freeMealAt + FREE_MEAL.cooldownMs : 0;
  const pantryEmpty = kibble === 0 && carrot === 0;
  const freeReady = pantryEmpty && now >= freeReadyAt;
  const asleep = pet.sleepMode === "sleep";

  return (
    <div className="stack-lg">
      <BackRow onBack={() => go("home")} title={tr(`Care for ${pet.name}`, `Chăm sóc ${pet.name}`)} />

      <Panel
        note={tr(
          `${species.name.en}. Two different care groups a day help them grow.`,
          `${species.name.vi}. Hai nhóm chăm sóc khác nhau mỗi ngày giúp bé lớn lên.`,
        )}
      >
        <div className="care-hero">
          <PetPortrait pet={pet} size={140} speciesName={species.name[lang]} />
          <NeedsGrid pet={pet} />
        </div>
      </Panel>

      <Panel
        title={tr("Feed", "Ăn")}
        note={tr(
          `Kibble: ${kibble} · Carrots: ${carrot}. Kibble +${RATION.food} food; carrot +${SNACK.food} food, +${SNACK.fun} fun.`,
          `Bát hạt: ${kibble} phần · Cà rốt: ${carrot} phần. Hạt +${RATION.food} no bụng; cà rốt +${SNACK.food} no bụng, +${SNACK.fun} vui.`,
        )}
      >
        <div className="grid-actions">
          <Button
            disabled={busy || asleep || kibble < 1}
            onClick={() =>
              void run(tr(`${pet.name} ate.`, `${pet.name} đã ăn.`), () =>
                act((s, at) => feedPet(s, at, pet.id, "kibble", Math.random, requestKey("feed-kibble", pet.id, now))),
                { tone: "tap" },
              )
            }
          >
            {tr("Kibble", "Bát hạt")}
          </Button>
          <Button
            variant="soft"
            disabled={busy || asleep || carrot < 1}
            onClick={() =>
              void run(tr(`${pet.name} had a carrot.`, `${pet.name} đã ăn cà rốt.`), () =>
                act((s, at) => feedPet(s, at, pet.id, "carrot", Math.random, requestKey("feed-carrot", pet.id, now))),
              )
            }
          >
            {tr("Carrot snack", "Ăn vặt cà rốt")}
          </Button>
        </div>
        {pantryEmpty && freeReady && (
          <div className="stack">
            <p className="note">
              {tr(`Pantry empty: a basic meal gives +${FREE_MEAL.food} food, free.`, `Túi đồ trống: bữa cơ bản miễn phí +${FREE_MEAL.food} no bụng, không trả xu.`)}
            </p>
            <Button
              variant="soft"
              disabled={busy || asleep}
              onClick={() =>
                void run(tr("Basic meal served.", "Đã ăn bữa cơ bản."), () =>
                  act((s, at) => feedPet(s, at, pet.id, "free", Math.random, requestKey("feed-free", pet.id, now))),
                )
              }
            >
              {tr("Basic meal", "Bữa cơ bản")}
            </Button>
          </div>
        )}
        {pantryEmpty && !freeReady && (
          <p className="note">
            {tr(
              `The basic meal is back in about ${Math.ceil((freeReadyAt - now) / 60_000)} min.`,
              `Bữa cơ bản sẽ có lại sau khoảng ${Math.ceil((freeReadyAt - now) / 60_000)} phút.`,
            )}
          </p>
        )}
        {asleep && <p className="note">{tr(`${pet.name} is asleep. Wake them before feeding.`, `${pet.name} đang ngủ. Hãy đánh thức trước khi cho ăn.`)}</p>}
      </Panel>

      <Panel title={tr("Clean & bathe", "Vệ sinh và tắm")}>
        <div className="grid-actions">
          <Button
            variant="soft"
            disabled={busy || asleep}
            onClick={() =>
              void run(tr(`${pet.name} is squeaky clean.`, `${pet.name} đã được tắm sạch.`), () =>
                act((s, at) => bathePet(s, at, pet.id, Math.random, requestKey("bathe", pet.id, now))),
                { tone: "chime", fx: "bath" },
              )
            }
          >
            {tr("Bathe", "Tắm")}
          </Button>
          <Button
            variant="soft"
            disabled={busy || asleep || pet.poop === 0}
            onClick={() =>
              void run(tr("Cleaned up.", "Đã dọn sạch."), () =>
                act((s, at) => cleanPoop(s, at, pet.id, Math.random, requestKey("clean", pet.id, now))),
              )
            }
          >
            {pet.poop === 0 ? tr("Nothing to clean", "Không có gì cần dọn") : tr("Clean up", "Dọn vật thể")}
          </Button>
        </div>
        <div className="item-row">
          <ItemIcon itemId="soap" size={44} />
          <ItemIcon itemId="shovel" size={44} />
          <span className="note">{tr("Soap and scoop are free and always ready.", "Xà phòng và xẻng dọn có sẵn, không tốn thêm.")}</span>
        </div>
      </Panel>

      <Panel
        title={tr("Sleep", "Giấc ngủ")}
        note={tr(
          `Sleep schedule: ${pad(save.settings.sleepStartHour)}:00–${pad(save.settings.sleepEndHour)}:00. You can put them to bed now or wake them up.`,
          `Lịch ngủ hiện tại ${pad(save.settings.sleepStartHour)}:00–${pad(save.settings.sleepEndHour)}:00. Có thể cho ngủ ngay hoặc đánh thức.`,
        )}
      >
        <div className="grid-actions">
          <Button
            variant="soft"
            disabled={busy || asleep}
            onClick={() =>
              void run(tr(`${pet.name} is going to sleep.`, `${pet.name} đi ngủ.`), () =>
                act((s, at) => setSleep(s, at, pet.id, "sleep", Math.random, requestKey("sleep", pet.id, now))),
                { tone: "warn", fx: "nap" },
              )
            }
          >
            {tr("Put to bed", "Cho ngủ")}
          </Button>
          <Button
            variant="soft"
            disabled={busy || !asleep}
            onClick={() =>
              void run(tr(`${pet.name} is awake.`, `${pet.name} đã thức dậy.`), () =>
                act((s, at) => setSleep(s, at, pet.id, "awake", Math.random, requestKey("wake", pet.id, now))),
              )
            }
          >
            {tr("Wake up", "Đánh thức")}
          </Button>
        </div>
      </Panel>
    </div>
  );
}

// ---------- Chơi (microgame ngắn, dùng chung cơ chế) ----------

const PLAY_SECONDS = 20;

export function PlayScreen(props: PetScreenProps) {
  const { pet, act, busy, notify, go, now, save } = props;
  const { lang, tr } = useLang();
  const species = SPECIES_BY_ID[pet.speciesId];
  const [running, setRunning] = useState(false);
  const [left, setLeft] = useState(PLAY_SECONDS);
  const [score, setScore] = useState(0);
  const [targets, setTargets] = useState<{ id: number; x: number; y: number }[]>([]);
  const seq = useRef(0);
  const tired = pet.needs.energy < 5;
  const asleep = pet.sleepMode === "sleep";

  // Đồng hồ đếm ngược và mục tiêu xuất hiện ngẫu nhiên trong khung chơi.
  useEffect(() => {
    if (!running) return;
    const clock = window.setInterval(() => setLeft((v) => v - 1), 1000);
    const spawn = window.setInterval(() => {
      seq.current += 1;
      const id = seq.current;
      setTargets((t) => [...t.slice(-4), { id, x: 10 + Math.random() * 80, y: 15 + Math.random() * 65 }]);
      window.setTimeout(() => setTargets((t) => t.filter((x) => x.id !== id)), 1200);
    }, 700);
    return () => {
      window.clearInterval(clock);
      window.clearInterval(spawn);
    };
  }, [running]);

  useEffect(() => {
    if (!running || left > 0) return;
    setRunning(false);
    setTargets([]);
    void (async () => {
      const out = await act((s, at) => playWithPet(s, at, pet.id, Math.random, requestKey("play", pet.id, now)));
      if (out?.ok) {
        notify(tr(`${pet.name} finished playing. Score: ${score}.`, `${pet.name} đã chơi xong. Điểm: ${score}.`));
        playTone("reward", save.settings.sound);
      }
    })();
    // Chỉ chạy khi hết giờ; các giá trị khác đã có trong closure lúc đó.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left, running]);

  const start = () => {
    setLeft(PLAY_SECONDS);
    setScore(0);
    setTargets([]);
    setRunning(true);
  };

  return (
    <div className="stack-lg">
      <BackRow onBack={() => go("home")} title={tr(`Play with ${pet.name}`, `Chơi với ${pet.name}`)} />
      <Panel note={`${species.activity[lang]}. ${species.activityHint[lang]}`}>
        <div className="mini-entry">
          <Button variant="soft" disabled={busy || asleep} onClick={() => go("minigames")}>
            {tr("Mini games", "Trò chơi nhỏ")}
          </Button>
        </div>
        <div className="play-field" aria-live="polite">
          <PetPortrait pet={pet} size={120} speciesName={species.name[lang]} />
          {running &&
            targets.map((t) => (
              <button
                key={t.id}
                type="button"
                className="target"
                style={{ left: `${t.x}%`, top: `${t.y}%` }}
                onClick={() => {
                  setScore((v) => v + 1);
                  setTargets((all) => all.filter((x) => x.id !== t.id));
                }}
                aria-label={tr("Tap the target", "Chạm vào mục tiêu")}
              >
                ✦
              </button>
            ))}
        </div>
        <p className="note">
          {running
            ? tr(`${left}s left · Score ${score}`, `Còn ${left} giây · Điểm ${score}`)
            : tr("20 seconds. Your pal gets happier and uses a bit of energy.", "Chơi 20 giây. Bé vui hơn và tốn một chút năng lượng.")}
        </p>
        {tired && !running && <p className="warning">{tr(`${pet.name} is tired. Let them rest first.`, `${pet.name} còn mệt. Hãy cho nghỉ một chút trước.`)}</p>}
        {asleep && <p className="warning">{tr(`${pet.name} is asleep. Wake them first.`, `${pet.name} đang ngủ. Hãy đánh thức trước.`)}</p>}
        <div className="grid-actions">
          <Button disabled={running || busy || tired || asleep} onClick={start}>
            {tr("Start", "Bắt đầu chơi")}
          </Button>
          <Button variant="ghost" onClick={() => go("home")} disabled={running}>
            {tr("Home", "Về nhà")}
          </Button>
        </div>
      </Panel>
    </div>
  );
}

// ---------- Together (ở cùng, cảm xúc) ----------

export function MoodScreen(props: PetScreenProps) {
  const { pet, act, busy, go, now, save } = props;
  const { lang, tr } = useLang();
  const [mood, setMood] = useState<Mood | null>(null);
  const [reply, setReply] = useState<string | null>(null);

  const cooling = pet.lastCheckinAt !== null && now < pet.lastCheckinAt + 2 * 3_600_000;

  const finish = async (need: CheckinNeed) => {
    if (!mood) return;
    const out = await act((s, at) =>
      checkIn(s, at, pet.id, mood, need, Math.random, lang, requestKey("checkin", pet.id, now)),
    );
    if (out?.ok && out.value) {
      setReply(out.value.text);
      playTone("chime", save.settings.sound);
      emitFx("cuddle");
    }
  };

  const needButtons: { id: CheckinNeed; variant: "sage" | "butter" | "primary" }[] = [
    { id: "sit", variant: "sage" },
    { id: "laugh", variant: "butter" },
    { id: "play", variant: "primary" },
  ];

  return (
    <div className="stack-lg together">
      <BackRow onBack={() => go("home")} title={tr("Together", "Ở cùng")} />

      <div
        className="together-hero"
        style={{
          backgroundImage: `url(${base}art/rooms/05-together.png)`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          borderRadius: 16,
          minHeight: 300,
        }}
      >
        <PetPortrait pet={pet} size={200} speciesName={SPECIES_BY_ID[pet.speciesId].name[lang]} />
      </div>

      {reply ? (
        <Panel title={tr(`${pet.name} says`, `${pet.name} nói`)}>
          <p className="speech-large">{reply}</p>
          <Button block onClick={() => go("home")}>
            {tr("Home", "Về nhà")}
          </Button>
        </Panel>
      ) : (
        <Panel note={tr("Optional. You can skip anytime without losing anything.", "Tùy chọn. Bạn có thể bỏ qua bất cứ lúc nào, không mất thưởng nào.")}>
          {cooling && (
            <p className="note">{tr(`${pet.name} just chatted with you. Try again later.`, `${pet.name} vừa trò chuyện với bạn. Lát nữa nhé.`)}</p>
          )}
          <h3 className="question">{tr("How are you today?", "Hôm nay bạn thế nào?")}</h3>
          <div className="mood-row" role="group" aria-label={tr("Mood", "Cảm xúc")}>
            {MOODS.map((m) => (
              <button
                key={m.id}
                type="button"
                className="mood"
                aria-pressed={mood === m.id}
                disabled={cooling || busy}
                onClick={() => setMood(m.id)}
              >
                <Icon name={m.icon} size={34} />
                <span>{m.label[lang]}</span>
              </button>
            ))}
          </div>
          <div className="stack">
            {CHECKIN_NEEDS.map((n, i) => {
              const style = needButtons[i];
              return (
                <button
                  key={n.id}
                  type="button"
                  className={`big-choice big-${style.variant}`}
                  disabled={!mood || cooling || busy}
                  onClick={() => void finish(n.id)}
                >
                  <span>{n.label[lang]}</span>
                  <span aria-hidden>›</span>
                </button>
              );
            })}
          </div>
          <Button variant="ghost" block onClick={() => go("home")}>
            {tr("Skip", "Bỏ qua")}
          </Button>
        </Panel>
      )}
    </div>
  );
}
