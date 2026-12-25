import { useMemo } from "react";
import { ITEMS_BY_ID, ROOMS, SPECIES_BY_ID } from "../config/catalog";
import { claimLevelReward, cleanPoop, feedPet, greetingFor, houseLevel, isAsleep, visitPlace } from "../game/engine";
import { HOUSE_LEVEL } from "../config/gameConfig";
import { dayKey, formatClock } from "../game/time";
import { useLang } from "../i18n/LangContext";
import { ActivityIcon, Button, NeedPill, Panel, base, needStatus } from "./parts";
import { PetActor } from "./PetActor";
import { RoomFx, RoomLight } from "./RoomFx";
import { requestKey, type ScreenProps } from "./types";

export function HomeScreen(props: ScreenProps) {
  const { save, now, act, go, busy, activePetId, setActivePetId, notify } = props;
  const { lang, tr } = useLang();
  const pet = save.pets.find((p) => p.id === (activePetId ?? save.companionId)) ?? save.pets[0];
  const room = ROOMS.find((r) => r.id === save.room) ?? ROOMS[0];

  // Lời chào chọn một lần cho mỗi pet (theo ngôn ngữ hiện tại).
  const greeting = useMemo(
    () => (pet ? greetingFor(save, pet, now, Math.random, lang) : ""),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [pet?.id, lang],
  );

  if (!pet) {
    return (
      <Panel title={tr("The house is empty", "Nhà còn trống")}>
        <p>{tr("Open your first slime to get a friend.", "Hãy mở slime khởi đầu để có bạn đầu tiên.")}</p>
      </Panel>
    );
  }
  const species = SPECIES_BY_ID[pet.speciesId];
  const asleep = isAsleep(save, pet, now);
  const hungry = needStatus(pet.needs.food) !== "ok";
  const careToday = Math.min(2, (pet.careGroups[dayKey(now, save.profile.tz)] ?? []).length);

  const setRoom = (roomId: (typeof ROOMS)[number]["id"]) =>
    act((s) => ({ ok: true, save: { ...s, room: roomId }, value: undefined }));

  const visitGarden = async () => {
    const out = await act((s, at) => visitPlace(s, at, "garden", requestKey("visit", "garden", now)));
    if (out?.ok) notify(tr("You visited the garden. Daily quest updated.", "Bạn đã ghé sân vườn. Nhiệm vụ ngày đã được ghi nhận."));
  };

  const feedNow = async () => {
    const out = await act((s, at) =>
      feedPet(s, at, pet.id, "kibble", Math.random, requestKey("feed-kibble", pet.id, now)),
    );
    if (out?.ok) notify(tr(`${pet.name} ate.`, `${pet.name} đã ăn.`));
  };

  const cleanNow = async () => {
    const out = await act((s, at) => cleanPoop(s, at, pet.id, Math.random, requestKey("clean", pet.id, now)));
    if (out?.ok) notify(tr("Cleaned up.", "Đã dọn sạch."));
  };

  const level = houseLevel(save);
  const levelPending = level > save.progress.levelClaimed;

  return (
    <div className="home">
      {levelPending && (
        <div className="level-banner" role="status">
          <span>
            {tr(
              `Your home reached level ${level}!`,
              `Nhà của bạn đã lên cấp ${level}!`,
            )}
          </span>
          <Button
            variant="primary"
            disabled={busy}
            onClick={() =>
              void act((s, at) => claimLevelReward(s, at, requestKey("level", String(level), now))).then((out) => {
                if (out?.ok && out.value)
                  notify(
                    tr(
                      `Reward: ${out.value.coins} coins, ${out.value.gems} gem.`,
                      `Thưởng: ${out.value.coins} xu, ${out.value.gems} kim cương.`,
                    ),
                  );
              })
            }
          >
            {tr(`Claim ${HOUSE_LEVEL.coinsPerLevel} coins`, `Nhận ${HOUSE_LEVEL.coinsPerLevel} xu`)}
          </Button>
        </div>
      )}
      <div className="needs-row" aria-label={tr("Needs", "Nhu cầu")}>
        {(Object.keys(pet.needs) as (keyof typeof pet.needs)[]).map((k) => (
          <NeedPill key={k} need={k} value={pet.needs[k]} />
        ))}
      </div>

      <div
        className={`room${save.settings.reduceMotion ? " no-motion" : ""}`}
        style={{ backgroundImage: `url(${base}${room.image})` }}
        role="img"
        aria-label={tr(
          `${room.name.en}: ${pet.name} ${asleep ? "is sleeping" : "is here"}`,
          `${room.name.vi}: ${pet.name} ${asleep ? "đang ngủ" : "đang ở đây"}`,
        )}
      >
        <div className="room-shade" />
        <RoomLight now={now} />
        <RoomFx />
        <PetActor
          key={pet.id}
          pet={pet}
          asleep={asleep}
          reduceMotion={save.settings.reduceMotion}
          greeting={`${pet.name}: ${greeting}`}
          speciesName={species.name[lang]}
        />
        {asleep && <p className="sleep-banner">{tr("Sleeping. Wake them to play.", "Đang ngủ. Đánh thức để chơi.")}</p>}
        {hungry && !asleep && <p className="hint-chip">{tr("Hungry", "Đang đói")}</p>}
        {(pet.poop === 1 || pet.careDays.length === 0) && (
          <p className="hint-chip">
            {pet.poop === 1 ? tr("Needs cleaning", "Cần dọn") : tr("Feed first, then play", "Cho ăn trước, rồi chơi")}
          </p>
        )}
      </div>

      <div className="pet-meta">
        <div>
          <h2 className="pet-name">{pet.name}</h2>
          <p className="note">
            {species.name[lang]} · {pet.adultAt ? tr("Grown up", "Đã trưởng thành") : tr(`Care day ${pet.careDays.length}/3`, `Ngày chăm sóc ${pet.careDays.length}/3`)} ·{" "}
            {asleep ? tr("Sleeping", "Đang ngủ") : tr("Awake", "Đang thức")}
          </p>
          {pet.accessories[0] && ITEMS_BY_ID[pet.accessories[0]] && (
            <p className="note">{tr(`Wearing ${ITEMS_BY_ID[pet.accessories[0]].name.en}`, `Đang mặc ${ITEMS_BY_ID[pet.accessories[0]].name.vi}`)}</p>
          )}
        </div>
        <span className="pill">{tr(`Today ${careToday}/2 care groups`, `Hôm nay ${careToday}/2 nhóm chăm sóc`)}</span>
      </div>

      <div className="quick-actions" role="group" aria-label={tr("Quick actions", "Thao tác nhanh")}>
        <button type="button" className="quick" disabled={busy || asleep} onClick={() => void feedNow()}>
          <ActivityIcon name="feed" />
          <span>{tr("Feed", "Cho ăn")}</span>
        </button>
        <button type="button" className="quick" disabled={busy} onClick={() => go("care")}>
          <ActivityIcon name="bathe" />
          <span>{tr("Care", "Chăm sóc")}</span>
        </button>
        <button type="button" className="quick" disabled={asleep} onClick={() => go("play")}>
          <ActivityIcon name="play" />
          <span>{tr("Play", "Chơi")}</span>
        </button>
        <button type="button" className="quick" disabled={asleep} onClick={() => go("mood")}>
          <ActivityIcon name="together" />
          <span>{tr("Together", "Ở cùng")}</span>
        </button>
      </div>

      {pet.poop === 1 && (
        <div className="stack">
          <Button variant="sage" block disabled={busy || asleep} onClick={() => void cleanNow()}>
            {tr("Clean up", "Dọn vật thể")}
          </Button>
        </div>
      )}

      <div className="home-links">
        <Button variant="ghost" onClick={() => go("quests")}>
          {tr("Quests", "Nhiệm vụ")}
        </Button>
        <Button variant="ghost" onClick={() => go("neighbors")}>
          {tr("Neighbors", "Hàng xóm")}
        </Button>
        <Button variant="ghost" onClick={() => go("collection")}>
          {tr("Collection", "Bộ sưu tập")}
        </Button>
      </div>

      {save.pets.length > 1 && (
        <div className="room-picks" role="group" aria-label={tr("Choose a pal", "Chọn bé")}>
          {save.pets.map((p) => (
            <Button key={p.id} variant={p.id === pet.id ? "primary" : "ghost"} onClick={() => setActivePetId(p.id)}>
              {p.name}
            </Button>
          ))}
        </div>
      )}

      <div className="room-picks" role="group" aria-label={tr("Rooms", "Phòng")}>
        {ROOMS.map((r) => (
          <Button
            key={r.id}
            variant={r.id === room.id ? "primary" : "ghost"}
            onClick={() => {
              void setRoom(r.id);
              if (r.id === "garden") void visitGarden();
            }}
          >
            {r.name[lang]}
          </Button>
        ))}
      </div>
      <p className="note">
        {tr(
          `Days reset at 4:00 your time (now ${formatClock(now, save.profile.tz)}).`,
          `Ngày chơi mới bắt đầu lúc 04:00 theo giờ của bạn (bây giờ ${formatClock(now, save.profile.tz)}).`,
        )}
      </p>
    </div>
  );
}

