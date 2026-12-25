import { useState, type ReactNode } from "react";
import type { Bi } from "../i18n/lang";
import { DEV_FREE_SPECIES, HOUSING, INCUBATOR, QUESTS, RICE_COOKER, GEM_TO_COIN, TRANSFER } from "../config/gameConfig";
import { ITEMS, ITEMS_BY_ID, OUTFIT_SLOT, RARITY_LABEL, SPECIES, SPECIES_BY_ID, SAMPLE_NEIGHBORS, type ItemDef } from "../config/catalog";
import {
  buyExpansion,
  buyItem,
  buyPet,
  collectEgg,
  collectRiceCooker,
  equipAccessory,
  startEgg,
  exchangeGems,
  renamePet,
  setCompanion,
  transferPet,
  visitPlace,
} from "../game/engine";
import { dayKey, nextDayResetAt, weekIndexOfDayKey, formatClock } from "../game/time";
import { useLang } from "../i18n/LangContext";
import { nameError as validateNameError } from "../i18n/errors";
import { Button, Confirm, Icon, ItemIcon, NeedsGrid, Panel, PetPortrait, fmt } from "./parts";
import { outfitDy } from "./PetActor";
import { SpritePet, headPoint } from "./SpritePet";
import { requestKey, type ScreenProps } from "./types";

const BackRow = ({ onBack, title }: { onBack: () => void; title: string }) => {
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
};

// ---------- Cửa hàng ----------

type ShopTab = "food" | "home" | "outfits" | "eggs";

export function ShopScreen(props: ScreenProps) {
  const { save, act, busy, notify, now, go, activePetId } = props;
  const { tr } = useLang();
  const [tab, setTab] = useState<ShopTab>("food");
  // Bé đang chọn để thử và mặc trang phục.
  const dressPet = save.pets.find((p) => p.id === (activePetId ?? save.companionId)) ?? save.pets[0];
  const [gemAmount, setGemAmount] = useState(1);

  const buy = async (job: () => Promise<{ ok: boolean } | null>, label: string) => {
    const out = await job();
    if (out?.ok) notify(label);
  };

  const foodItems = ITEMS.filter((i) => ["food", "toy"].includes(i.kind) && i.coinPrice > 0);
  const furniture = ITEMS.filter((i) => i.kind === "furniture");
  const accessories = ITEMS.filter((i) => i.kind === "accessory");

  const TABS: { id: ShopTab; label: string; icon: string }[] = [
    { id: "food", label: tr("Food", "Thức ăn"), icon: "food" },
    { id: "home", label: tr("Home", "Nhà"), icon: "home" },
    { id: "outfits", label: tr("Outfits", "Trang phục"), icon: "shirt" },
    { id: "eggs", label: tr("Eggs", "Trứng"), icon: "shop" },
  ];

  return (
    <div className="stack-lg shop">
      <div className="shop-head">
        <h2 className="screen-title">{tr("Little things, big joy.", "Những điều nhỏ, niềm vui lớn.")}</h2>
      </div>

      <div className="segmented" role="tablist" aria-label={tr("Shop sections", "Mục cửa hàng")}>
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            className={`seg${tab === t.id ? " seg-on" : ""}`}
            onClick={() => setTab(t.id)}
          >
            <Icon name={t.icon} size={22} />
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {tab === "food" && (
        <ItemGrid
          items={foodItems}
          owned={(id) => save.inventory[id] ?? 0}
          render={(item) => (
            <div className="grid-actions">
              <Button
                variant="soft"
                disabled={busy}
                onClick={() =>
                  void buy(() => act((s, at) => buyItem(s, at, item.id, 1, requestKey("buy", item.id, now))), tr(`Bought ${item.name.en}.`, `Đã mua ${item.name.vi}.`))
                }
              >
                {tr("Buy 1", "Mua 1")}
              </Button>
              <Button
                variant="soft"
                disabled={busy}
                onClick={() =>
                  void buy(() => act((s, at) => buyItem(s, at, item.id, 5, requestKey("buy5", item.id, now))), tr(`Bought 5 ${item.name.en}.`, `Đã mua 5 ${item.name.vi}.`))
                }
              >
                {tr("Buy 5", "Mua 5")}
              </Button>
            </div>
          )}
        />
      )}

      {tab === "home" && (
        <ItemGrid
          items={furniture}
          owned={(id) => save.inventory[id] ?? 0}
          render={(item) => (
            <Button
              variant="primary"
              block
              disabled={busy || (save.inventory[item.id] ?? 0) > 0}
              onClick={() =>
                void buy(() => act((s, at) => buyItem(s, at, item.id, 1, requestKey("buy", item.id, now))), tr(`Bought ${item.name.en}.`, `Đã mua ${item.name.vi}.`))
              }
            >
              {(save.inventory[item.id] ?? 0) > 0 ? tr("Owned", "Đã sở hữu") : tr(`Buy · ${fmt(item.coinPrice)}`, `Mua · ${fmt(item.coinPrice)}`)}
            </Button>
          )}
        />
      )}

      {tab === "outfits" && (
        <div className="stack-lg">
          {dressPet ? (
            <p className="note">
              {tr(`Trying on for ${dressPet.name}. Buying an outfit puts it on straight away.`, `Đang thử cho ${dressPet.name}. Mua xong sẽ mặc luôn.`)}
            </p>
          ) : (
            <p className="note">{tr("Adopt a pal first to try outfits.", "Nhận nuôi một bé để thử trang phục.")}</p>
          )}
          <Button variant="ghost" block onClick={() => go("wardrobe")}>
            {tr("Open wardrobe →", "Mở tủ đồ →")}
          </Button>
          <ItemGrid
            items={accessories}
            owned={(id) => save.inventory[id] ?? 0}
            render={(item) => {
              const owned = (save.inventory[item.id] ?? 0) > 0;
              const worn = dressPet?.accessories.includes(item.id) ?? false;
              if (!owned) {
                return (
                  <Button
                    variant="primary"
                    block
                    disabled={busy || !dressPet}
                    onClick={() => {
                      if (!dressPet) return;
                      const petId = dressPet.id;
                      void (async () => {
                        const bought = await act((s, at) => buyItem(s, at, item.id, 1, requestKey("buy", item.id, now)));
                        if (!bought?.ok) return;
                        const put = await act((s, at) => equipAccessory(s, at, petId, item.id));
                        notify(
                          put?.ok
                            ? tr(`${item.name.en} bought and on ${dressPet.name}.`, `Đã mua ${item.name.vi}, ${dressPet.name} đã mặc.`)
                            : tr(`Bought ${item.name.en}.`, `Đã mua ${item.name.vi}.`),
                        );
                      })();
                    }}
                  >
                    {tr(`Buy & wear · ${fmt(item.coinPrice)}`, `Mua và mặc · ${fmt(item.coinPrice)}`)}
                  </Button>
                );
              }
              return (
                <Button
                  variant={worn ? "soft" : "primary"}
                  block
                  disabled={busy || !dressPet}
                  onClick={() => {
                    if (!dressPet) return;
                    void act((s, at) => equipAccessory(s, at, dressPet.id, worn ? null : item.id)).then((out) => {
                      if (out?.ok) notify(worn ? tr("Outfit removed.", "Đã tháo phụ kiện.") : tr("Outfit on.", "Đã mặc phụ kiện."));
                    });
                  }}
                >
                  {worn ? tr("Wearing · take off", "Đang mặc · tháo ra") : tr("Wear", "Mặc")}
                </Button>
              );
            }}
          />
        </div>
      )}

      {tab === "eggs" && <EggPanel props={props} dressPetId={dressPet?.id ?? null} />}

      <Panel
        title={tr("Exchange gems", "Đổi kim cương")}
        note={tr(
          `1 gem = ${GEM_TO_COIN.coinsPerExchange} coins. One-way for now. Gem top-ups with real money aren't open.`,
          `1 kim cương = ${GEM_TO_COIN.coinsPerExchange} xu. Chỉ đổi một chiều. Nạp kim cương bằng tiền thật chưa mở.`,
        )}
      >
        <div className="row">
          <input
            type="number"
            min={1}
            max={save.wallet.gems}
            value={gemAmount}
            onChange={(e) => setGemAmount(Math.floor(Number(e.target.value)) || 0)}
            aria-label={tr("Gems to exchange", "Số kim cương muốn đổi")}
          />
          <Button
            variant="sage"
            disabled={busy || gemAmount < 1 || gemAmount > save.wallet.gems}
            onClick={() =>
              void buy(
                () => act((s, at) => exchangeGems(s, at, gemAmount, requestKey("exchange", String(gemAmount), now))),
                tr(`Exchanged ${gemAmount} gems.`, `Đã đổi ${gemAmount} kim cương.`),
              )
            }
          >
            {tr(`Exchange ${gemAmount}`, `Đổi ${gemAmount}`)}
          </Button>
        </div>
      </Panel>

      <Button variant="ghost" block onClick={() => go("pets")}>
        {tr("Get a new pal →", "Thêm bé mới →")}
      </Button>
    </div>
  );
}

const EGG_NAMES: Record<string, Bi> = {
  "egg-small": { en: "Small egg", vi: "Trứng nhỏ" },
  "egg-big": { en: "Big egg", vi: "Trứng lớn" },
};

// Thời gian còn lại dạng ngắn gọn.
function fmtRemain(ms: number, lang: "en" | "vi"): string {
  const mins = Math.max(0, Math.ceil(ms / 60_000));
  if (mins >= 60) {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return lang === "en" ? `${h}h ${m}m` : `${h} giờ ${m} phút`;
  }
  return lang === "en" ? `${mins} min` : `${mins} phút`;
}

// Ấp trứng: trứng chỉ ra phụ kiện, có hẹn giờ và tỉ lệ công khai.
function EggPanel({ props, dressPetId }: { props: ScreenProps; dressPetId: string | null }) {
  const { save, act, busy, notify, now } = props;
  const { lang, tr } = useLang();
  const jobs = save.incubator.jobs;
  const full = jobs.length >= INCUBATOR.slots;

  const collect = (index: number) => {
    void act((s, at) => collectEgg(s, at, index, Math.random, requestKey("collect", String(index), now))).then((out) => {
      if (!out?.ok || !out.value) return;
      const item = ITEMS_BY_ID[out.value.itemId];
      const name = item?.name[lang] ?? out.value.itemId;
      notify(
        out.value.refund > 0
          ? tr(`${name} was already yours. Got ${out.value.refund} coins instead.`, `${name} bạn đã có. Đổi được ${out.value.refund} xu.`)
          : tr(`You got ${name}!`, `Bạn nhận được ${name}!`),
      );
    });
  };

  return (
    <div className="stack-lg">
      <Panel title={tr("Incubator", "Ngăn ấp")} note={tr(`${jobs.length} of ${INCUBATOR.slots} busy`, `${jobs.length}/${INCUBATOR.slots} ngăn đang bận`)}>
        <div className="product-grid">
          {Array.from({ length: INCUBATOR.slots }, (_, i) => {
            const job = jobs[i];
            if (!job) {
              return (
                <article key={i} className="product">
                  <p className="note">{tr("Empty", "Trống")}</p>
                </article>
              );
            }
            const ready = now >= job.readyAt;
            return (
              <article key={i} className="product">
                <h3>{EGG_NAMES[job.eggId]?.[lang] ?? job.eggId}</h3>
                <p className="price">{ready ? tr("Ready!", "Đã nở!") : tr(`Hatches in ${fmtRemain(job.readyAt - now, lang)}`, `Nở sau ${fmtRemain(job.readyAt - now, lang)}`)}</p>
                <Button variant={ready ? "primary" : "soft"} block disabled={busy || !ready} onClick={() => collect(i)}>
                  {tr("Open", "Mở")}
                </Button>
              </article>
            );
          })}
        </div>
      </Panel>

      <div className="product-grid">
        {INCUBATOR.eggs.map((egg) => (
          <article key={egg.id} className="product">
            <h3>{EGG_NAMES[egg.id]?.[lang] ?? egg.id}</h3>
            <p className="price">
              <Icon name="coin" size={18} />
              {fmt(egg.coins)} · {tr(`${egg.hours}h`, `${egg.hours} giờ`)}
            </p>
            <ul className="odds">
              {Object.entries(egg.odds).map(([itemId, pct]) => (
                <li key={itemId}>
                  {ITEMS_BY_ID[itemId]?.name[lang] ?? itemId}: {pct}%
                </li>
              ))}
            </ul>
            <Button variant="primary" block disabled={busy || full} onClick={() => void act((s, at) => startEgg(s, at, egg.id, requestKey("egg", egg.id, now))).then((out) => { if (out?.ok) notify(tr("Egg is incubating.", "Trứng đang ấp.")); })}>
              {full ? tr("Both slots busy", "Hai ngăn đang bận") : tr(`Incubate · ${fmt(egg.coins)}`, `Ấp · ${fmt(egg.coins)}`)}
            </Button>
          </article>
        ))}
      </div>
      <p className="note">
        {tr(
          "Eggs only hold outfits, never pals. Odds are shown above. A repeat outfit turns into half its coin price.",
          "Trứng chỉ ra trang phục, không ra bé. Tỉ lệ ghi ngay trên. Món trùng được đổi thành một nửa giá xu.",
        )}
      </p>
      {dressPetId === null && <p className="note">{tr("Adopt a pal to dress them.", "Nhận nuôi một bé để mặc đồ.")}</p>}
    </div>
  );
}

// Tủ đồ: xem trước bé và mặc từng món theo chỗ mặc.
export function WardrobeScreen(props: ScreenProps) {
  const { save, act, busy, notify, go, activePetId } = props;
  const { lang, tr } = useLang();
  const pet = save.pets.find((p) => p.id === (activePetId ?? save.companionId)) ?? save.pets[0];

  if (!pet) {
    return (
      <div className="stack-lg">
        <BackRow onBack={() => go("shop")} title={tr("Wardrobe", "Tủ đồ")} />
        <p className="note">{tr("Adopt a pal first.", "Nhận nuôi một bé trước.")}</p>
      </div>
    );
  }

  const PREVIEW = 240;
  const worn = pet.accessories[0] ?? null;
  const owned = Object.entries(save.inventory)
    .filter(([id, count]) => count > 0 && ITEMS_BY_ID[id]?.kind === "accessory")
    .map(([id]) => id);

  const wear = (itemId: string | null) => {
    void act((s, at) => equipAccessory(s, at, pet.id, itemId)).then((out) => {
      if (!out?.ok) return;
      notify(itemId ? tr("Outfit on.", "Đã mặc.") : tr("Outfit removed.", "Đã tháo."));
    });
  };

  const px = Math.round(PREVIEW * 0.42);
  const point = headPoint(pet.speciesId, PREVIEW);
  const SLOTS: { id: "head" | "face" | "neck"; label: Bi }[] = [
    { id: "head", label: { en: "Head", vi: "Đầu" } },
    { id: "face", label: { en: "Face", vi: "Mặt" } },
    { id: "neck", label: { en: "Neck", vi: "Cổ" } },
  ];

  return (
    <div className="stack-lg">
      <BackRow onBack={() => go("shop")} title={tr("Wardrobe", "Tủ đồ")} />
      <div className="wardrobe-stage" style={{ width: PREVIEW, height: PREVIEW }} role="img" aria-label={tr(`${pet.name} wearing ${worn ?? "nothing"}`, `${pet.name} đang mặc ${worn ?? "không gì"}`)}>
        <SpritePet speciesId={pet.speciesId} clip="idle" size={PREVIEW} />
        {worn && ITEMS_BY_ID[worn] && (
          <span className="pet-outfit" style={{ left: point.x, top: point.y + outfitDy(OUTFIT_SLOT[worn] ?? "head", px) }}>
            <ItemIcon itemId={worn} size={px} />
          </span>
        )}
      </div>
      <p className="note" style={{ textAlign: "center" }}>
        {worn && ITEMS_BY_ID[worn]
          ? tr(`${pet.name} is wearing ${ITEMS_BY_ID[worn].name.en}.`, `${pet.name} đang mặc ${ITEMS_BY_ID[worn].name.vi}.`)
          : tr(`${pet.name} is wearing nothing.`, `${pet.name} chưa mặc gì.`)}
      </p>
      {worn && (
        <Button variant="ghost" block disabled={busy} onClick={() => wear(null)}>
          {tr("Take off", "Tháo ra")}
        </Button>
      )}
      {owned.length === 0 && (
        <p className="note">{tr("No outfits yet. Buy them in the shop or open an egg.", "Chưa có trang phục. Mua ở cửa hàng hoặc mở trứng.")}</p>
      )}
      {SLOTS.map((slot) => {
        const items = owned.filter((id) => (OUTFIT_SLOT[id] ?? "head") === slot.id);
        if (items.length === 0) return null;
        return (
          <Panel key={slot.id} title={slot.label[lang]}>
            <div className="product-grid">
              {items.map((id) => {
                const on = worn === id;
                return (
                  <button
                    key={id}
                    type="button"
                    className={`item-btn wardrobe-item${on ? " item-on" : ""}`}
                    aria-pressed={on}
                    disabled={busy}
                    onClick={() => wear(on ? null : id)}
                  >
                    <ItemIcon itemId={id} size={56} />
                    <span>{ITEMS_BY_ID[id].name[lang]}</span>
                  </button>
                );
              })}
            </div>
          </Panel>
        );
      })}
    </div>
  );
}

function ItemGrid({
  items,
  owned,
  render,
}: {
  items: ItemDef[];
  owned: (id: string) => number;
  render: (item: ItemDef) => ReactNode;
}) {
  const { lang, tr } = useLang();
  return (
    <div className="product-grid">
      {items.map((item) => (
        <article key={item.id} className="product">
          <div className="product-art">
            <ItemIcon itemId={item.id} size={96} />
          </div>
          <h3>{item.name[lang]}</h3>
          <p className="price">
            <Icon name="coin" size={18} />
            {item.coinPrice > 0 ? fmt(item.coinPrice) : tr("Free", "Miễn phí")}
            {owned(item.id) > 0 ? <span className="owned"> · {tr(`own ${owned(item.id)}`, `có ${owned(item.id)}`)}</span> : null}
          </p>
          {render(item)}
        </article>
      ))}
    </div>
  );
}

// ---------- Các bé: danh sách, thêm bé, chỗ ở, phụ kiện, chuyển nhượng ----------

export function PetsScreen(props: ScreenProps) {
  const { save, act, busy, notify, now, setActivePetId, go } = props;
  const { lang, tr } = useLang();
  const [confirmFor, setConfirmFor] = useState<string | null>(null);
  const [renaming, setRenaming] = useState<Record<string, string>>({});
  const [newNames, setNewNames] = useState<Record<string, string>>({});

  const ownedAccessories = Object.entries(save.inventory).filter(
    ([id, count]) => count > 0 && ITEMS.some((i) => i.id === id && i.kind === "accessory"),
  );

  const target = save.pets.find((p) => p.id === confirmFor);

  return (
    <div className="stack-lg">
      <div className="screen-head">
        <h2 className="screen-title">{tr("Your pals", "Các bé của bạn")}</h2>
        <Button variant="ghost" onClick={() => go("collection")}>
          {tr("Collection", "Bộ sưu tập")}
        </Button>
      </div>
      <Panel note={tr(`${save.pets.length} pals · ${save.housing.slots} spaces`, `${save.pets.length} bé · ${save.housing.slots} chỗ`)}>
        <p className="note">
          {tr("Each pal has their own needs and still gets cared for when they aren't your favorite.", "Mỗi bé có nhu cầu riêng và vẫn được chăm sóc khi không phải bé yêu thích.")}
        </p>
      </Panel>

      {save.pets.map((pet) => {
        const sp = SPECIES_BY_ID[pet.speciesId];
        const isCompanion = save.companionId === pet.id;
        const adult = pet.adultAt !== null;
        const name = renaming[pet.id] ?? pet.name;
        return (
          <Panel key={pet.id} title={`${pet.name} · ${sp.name[lang]}`}>
            <div className="pet-row">
              <PetPortrait pet={pet} size={96} speciesName={sp.name[lang]} />
              <div className="card-body">
                <p className="note">
                  {adult ? tr("Grown up", "Đã trưởng thành") : tr(`Care day ${pet.careDays.length}/3`, `Ngày chăm sóc ${pet.careDays.length}/3`)} ·{" "}
                  {isCompanion ? tr("Favorite", "Bé yêu thích") : tr("At home", "Ở nhà chung")}
                </p>
                <NeedsGrid pet={pet} />
              </div>
            </div>

            <div className="grid-actions">
              <Button
                variant={isCompanion ? "ghost" : "sage"}
                disabled={busy}
                onClick={() =>
                  void act((s, at) => setCompanion(s, at, isCompanion ? null : pet.id)).then((out) => {
                    if (out?.ok && !isCompanion) setActivePetId(pet.id);
                  })
                }
              >
                {isCompanion ? tr("Unmark favorite", "Bỏ đánh dấu") : tr("Make favorite", "Đặt làm bé yêu thích")}
              </Button>
              <Button
                variant="soft"
                onClick={() => {
                  setActivePetId(pet.id);
                  go("home");
                }}
              >
                {tr("View", "Xem bé")}
              </Button>
            </div>

            <label className="field">
              <span>{tr("Rename (up to 12 characters)", "Đổi tên (tối đa 12 ký tự)")}</span>
              <div className="row">
                <input maxLength={12} value={name} onChange={(e) => setRenaming({ ...renaming, [pet.id]: e.target.value })} />
                <Button
                  variant="soft"
                  disabled={busy || validateNameError(name) !== null || name.trim() === pet.name}
                  onClick={() =>
                    void act((s, at) => renamePet(s, at, pet.id, name)).then((out) => {
                      if (out?.ok) notify(tr("Renamed.", "Đã đổi tên."));
                    })
                  }
                >
                  {tr("Save", "Lưu")}
                </Button>
              </div>
            </label>

            <div className="field">
              <span>{tr("Outfit", "Trang phục")}</span>
              {ownedAccessories.length === 0 && (
                <p className="note">{tr("No outfits yet. Visit the shop to get some.", "Bạn chưa có phụ kiện. Ghé cửa hàng để mua.")}</p>
              )}
              <div className="item-row">
                {ownedAccessories.map(([id]) => {
                  const equipped = pet.accessories.includes(id);
                  return (
                    <button
                      key={id}
                      type="button"
                      className={`item-btn${equipped ? " item-on" : ""}`}
                      aria-pressed={equipped}
                      disabled={busy}
                      aria-label={ITEMS.find((i) => i.id === id)?.name[lang]}
                      onClick={() =>
                        void act((s, at) => equipAccessory(s, at, pet.id, equipped ? null : id)).then((out) => {
                          if (out?.ok) notify(equipped ? tr("Outfit removed.", "Đã tháo phụ kiện.") : tr("Outfit on.", "Đã mặc phụ kiện."));
                        })
                      }
                    >
                      <ItemIcon itemId={id} size={48} />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid-actions">
              <Button variant="danger" disabled={busy || isCompanion || save.pets.length <= 1} onClick={() => setConfirmFor(pet.id)}>
                {tr("Rehome", "Tìm nhà mới")}
              </Button>
            </div>
            {isCompanion && <p className="note">{tr("Unmark favorite before rehoming.", "Bỏ đánh dấu bé yêu thích trước khi tìm nhà mới.")}</p>}
          </Panel>
        );
      })}

      <Panel title={tr("Get a new pal", "Thêm bé mới")} note={tr("Prices and personality are shown before you buy.", "Giá, ảnh và tính cách hiển thị rõ trước khi mua.")}>
        <div className="product-grid">
          {SPECIES.map((sp) => {
            const owned = save.pets.filter((p) => p.speciesId === sp.id).length;
            const name = newNames[sp.id] ?? sp.name[lang];
            return (
              <article key={sp.id} className="product">
                <div className="product-art">
                  <PetPortrait pet={{ speciesId: sp.id }} size={96} speciesName={sp.name[lang]} />
                </div>
                <h3>{sp.name[lang]}</h3>
                <p className="note">
                  {RARITY_LABEL[sp.rarity][lang]} · {sp.personality[lang]}
                </p>
                <p className="price">
                  {DEV_FREE_SPECIES.includes(sp.id) ? (
                    tr("Free (dev build)", "Miễn phí (bản dev)")
                  ) : (
                    <>
                      <Icon name="coin" size={18} />
                      {fmt(sp.price)}
                    </>
                  )}
                  {owned > 0 ? <span className="owned"> · {tr(`own ${owned}`, `có ${owned}`)}</span> : null}
                </p>
                <input
                  maxLength={12}
                  value={name}
                  aria-label={tr("Name", "Tên")}
                  onChange={(e) => setNewNames({ ...newNames, [sp.id]: e.target.value })}
                />
                <Button
                  variant="primary"
                  block
                  disabled={busy}
                  onClick={() =>
                    void act((s, at) => buyPet(s, at, sp.id, name || sp.name[lang], Math.random, requestKey("buy-pet", sp.id, now))).then((out) => {
                      if (out?.ok) notify(tr(`Adopted ${sp.name.en}.`, `Đã có ${sp.name.vi}.`));
                    })
                  }
                >
                  {tr("Adopt", "Nhận nuôi")}
                </Button>
              </article>
            );
          })}
        </div>
      </Panel>

      <Panel title={tr("Housing", "Chỗ ở")} note={tr("You start with 3 spaces. Open more for more pals.", "Bạn bắt đầu với 3 chỗ. Mở thêm để có chỗ cho nhiều bé.")}>
        <p>{tr(`${save.pets.length} pals in ${save.housing.slots} spaces.`, `${save.pets.length} bé đang ở trong ${save.housing.slots} chỗ.`)}</p>
        {save.housing.slots < 3 + HOUSING.expansions.length ? (
          <Button
            disabled={busy}
            onClick={() =>
              void act((s, at) => buyExpansion(s, at, requestKey("expand", String(s.housing.slots), now))).then((out) => {
                if (out?.ok) notify(tr("Added a space.", "Đã mở thêm một chỗ."));
              })
            }
          >
            {tr(
              `Open space ${save.housing.slots + 1} (${fmt(HOUSING.expansions[save.housing.slots - 3])})`,
              `Mở chỗ thứ ${save.housing.slots + 1} (${fmt(HOUSING.expansions[save.housing.slots - 3])} xu)`,
            )}
          </Button>
        ) : (
          <p className="note">{tr("All spaces are open.", "Nhà đã mở đủ chỗ.")}</p>
        )}
      </Panel>

      {target && (
        <Confirm
          message={
            <>
              <p>{tr(`Rehome ${target.name}?`, `Tìm nhà mới cho ${target.name}?`)}</p>
              <p>
                {tr(
                  `You get back ${fmt(Math.floor(SPECIES_BY_ID[target.speciesId].price * (target.adultAt !== null ? TRANSFER.adultShare : TRANSFER.smallShare)))} coins (${target.adultAt !== null ? "60%" : "40%"} of the price). Outfits go back to your bag. This pal can't be bought back.`,
                  `Bạn nhận lại ${fmt(Math.floor(SPECIES_BY_ID[target.speciesId].price * (target.adultAt !== null ? TRANSFER.adultShare : TRANSFER.smallShare)))} xu (${target.adultAt !== null ? "60%" : "40%"} giá gốc). Phụ kiện về túi. Không có nút mua lại bé này.`,
                )}
              </p>
            </>
          }
          confirmLabel={tr("Confirm rehome", "Xác nhận chuyển nhượng")}
          onCancel={() => setConfirmFor(null)}
          onConfirm={() => {
            const id = target.id;
            setConfirmFor(null);
            void act((s, at) => transferPet(s, at, id, requestKey("transfer", id, now))).then((out) => {
              if (out?.ok) notify(tr(`Rehomed. You got ${fmt(out.value ?? 0)} coins.`, `Đã chuyển nhượng. Nhận ${fmt(out.value ?? 0)} xu.`));
            });
          }}
        />
      )}
    </div>
  );
}

// ---------- Bộ sưu tập ----------

export function CollectionScreen(props: ScreenProps) {
  const { save, go } = props;
  const { lang, tr } = useLang();
  const met = new Set(save.collection.met);
  return (
    <div className="stack-lg">
      <BackRow onBack={() => go("pets")} title={tr("Collection", "Bộ sưu tập")} />
      <Panel note={tr(`Met ${met.size}/${SPECIES.length} kinds. Silhouettes are kinds you haven't met.`, `Đã gặp ${met.size}/${SPECIES.length} loài. Bóng mờ là loài chưa gặp.`)}>
        <div className="product-grid">
          {SPECIES.map((sp) => {
            const have = met.has(sp.id);
            const discovered = new Set(save.pets.filter((p) => p.speciesId === sp.id).flatMap((p) => p.discovered));
            return (
              <article key={sp.id} className={`product${have ? "" : " product-locked"}`}>
                <div className="product-art">
                  <PetPortrait pet={{ speciesId: sp.id }} size={88} speciesName={have ? sp.name[lang] : tr("Not met", "Chưa gặp")} />
                </div>
                <h3>{have ? sp.name[lang] : "???"}</h3>
                {have ? (
                  <>
                    <p className="note">
                      {RARITY_LABEL[sp.rarity][lang]} · {sp.personality[lang]}
                    </p>
                    <p className="note">
                      {tr("Likes", "Sở thích")}:{" "}
                      {sp.interests
                        .map((interest, i) => (discovered.has(String(i)) ? interest[lang] : tr("not found yet", "chưa khám phá")))
                        .join(" · ")}
                    </p>
                  </>
                ) : (
                  <p className="note">{tr("Not met yet", "Chưa gặp")}</p>
                )}
              </article>
            );
          })}
        </div>
      </Panel>
    </div>
  );
}

// ---------- Kỷ niệm ----------

const TIER_LABEL: Record<string, { en: string; vi: string }> = {
  new: { en: "New friend", vi: "Mới quen" },
  familiar: { en: "Familiar", vi: "Quen thuộc" },
  close: { en: "Close", vi: "Thân thiết" },
  soulmate: { en: "Soulmate", vi: "Tri kỷ" },
};

export function MemoriesScreen(props: ScreenProps) {
  const { save, go } = props;
  const { lang, tr } = useLang();
  const all = save.pets
    .flatMap((p) => p.memories.map((m) => ({ ...m, petName: p.name, speciesId: p.speciesId })))
    .sort((a, b) => b.at - a.at);

  const describe = (m: (typeof all)[number]): string => {
    switch (m.type) {
      case "met":
        return tr(`Met ${SPECIES_BY_ID[m.value]?.name.en ?? "a pal"}`, `Gặp ${SPECIES_BY_ID[m.value]?.name.vi ?? "bé"}`);
      case "adult":
        return tr("Grew up", "Đã trưởng thành");
      case "care-day-7":
        return tr("Seventh care day", "Ngày chăm sóc thứ bảy");
      case "relationship": {
        const t = TIER_LABEL[m.value] ?? { en: m.value, vi: m.value };
        return tr(`Reached ${t.en}`, `Đạt mức ${t.vi}`);
      }
      case "discovery": {
        const interest = SPECIES_BY_ID[m.speciesId]?.interests[Number(m.value)];
        return interest ? tr(`Discovered: ${interest.en}`, `Khám phá: ${interest.vi}`) : tr("Discovered a like", "Khám phá sở thích");
      }
    }
  };

  return (
    <div className="stack-lg">
      <div className="screen-head">
        <h2 className="screen-title">{tr("Memories", "Kỷ niệm")}</h2>
        <Button variant="ghost" onClick={() => go("quests")}>
          {tr("Quests", "Nhiệm vụ")}
        </Button>
      </div>
      <Panel
        note={
          save.settings.moodHistory
            ? tr("Mood history is on.", "Lịch sử cảm xúc đang bật.")
            : tr("Mood history is off. Only milestones are saved.", "Lịch sử cảm xúc đang tắt: chỉ kỷ niệm mốc được lưu.")
        }
      >
        {all.length === 0 && <p>{tr("No memories yet. Spend a few days with your pal.", "Chưa có kỷ niệm. Hãy chăm bé thêm vài ngày nhé.")}</p>}
        <ol className="timeline">
          {all.map((m) => (
            <li key={m.id}>
              <strong>{m.petName}</strong> · {describe(m)}
              <div className="note">{new Date(m.at).toLocaleDateString(lang === "en" ? "en-US" : "vi-VN")}</div>
            </li>
          ))}
        </ol>
      </Panel>
    </div>
  );
}

// ---------- Nhiệm vụ ----------

export function QuestsScreen(props: ScreenProps) {
  const { save, now, act, busy, notify, go } = props;
  const { tr } = useLang();
  const today = dayKey(now, save.profile.tz);
  const done = save.quests.dayKey === today ? save.quests.done : {};
  const dailyLabels: Record<keyof typeof QUESTS.daily, string> = {
    feed: tr("Feed a pal once", "Cho một bé ăn"),
    play: tr("Play with a pal", "Chơi với một bé"),
    hygiene: tr("Bathe or clean up", "Tắm hoặc dọn vệ sinh"),
    visit: tr("Visit the garden or a neighbor", "Ghé sân vườn hoặc thăm hàng xóm"),
  };
  const week = weekIndexOfDayKey(today);
  const weekDays = save.profile.activeCareDays.filter((d) => weekIndexOfDayKey(d) === week).length;
  const discovered = new Set<string>();
  for (const p of save.pets) for (const d of p.discovered) discovered.add(`${p.speciesId}|${d}`);
  const resetAt = nextDayResetAt(now, save.profile.tz);

  const collect = () =>
    act((s, at) => collectRiceCooker(s, at, requestKey("collect-rice", "x", now))).then((out) => {
      if (out?.ok) notify(tr(`Collected ${out.value} coins from the rice cooker.`, `Đã thu ${out.value} xu từ nồi cơm.`));
    });

  const cookers = save.pets.filter((p) => p.speciesId === "10-rice-cooker");

  return (
    <div className="stack-lg">
      <BackRow onBack={() => go("home")} title={tr("Quests", "Nhiệm vụ")} />
      <Panel
        title={tr("Daily", "Hằng ngày")}
        note={tr(
          `Resets at ${formatClock(resetAt, save.profile.tz)}. Up to 80 coins a day, not multiplied by your pals.`,
          `Làm mới lúc ${formatClock(resetAt, save.profile.tz)}. Tối đa 80 xu mỗi ngày, không nhân theo số bé.`,
        )}
      >
        <ul className="checklist">
          {(Object.keys(QUESTS.daily) as (keyof typeof QUESTS.daily)[]).map((k) => (
            <li key={k} className={done[k] ? "is-done" : ""}>
              <span>{done[k] ? "✓" : "○"}</span> {dailyLabels[k]} <span className="note">+{QUESTS.daily[k]}</span>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel title={tr("Weekly", "Hằng tuần")} note={tr("Have 5 care days this week, not necessarily in a row.", "Đạt 5 ngày chăm sóc trong tuần, không cần liên tiếp.")}>
        <p>
          {tr(
            `${Math.min(weekDays, QUESTS.weeklyCareDays)}/${QUESTS.weeklyCareDays} days · reward ${QUESTS.weeklyReward.coins} coins and ${QUESTS.weeklyReward.gems} gems`,
            `${Math.min(weekDays, QUESTS.weeklyCareDays)}/${QUESTS.weeklyCareDays} ngày · thưởng ${QUESTS.weeklyReward.coins} xu và ${QUESTS.weeklyReward.gems} kim cương`,
          )}
        </p>
      </Panel>

      <Panel title={tr("Milestone", "Mốc khó")} note={tr("Discover 6 likes for a one-time gem reward.", "Khám phá 6 sở thích, thưởng kim cương một lần.")}>
        <p>
          {tr(
            `${Math.min(discovered.size, QUESTS.interestMilestone.count)}/${QUESTS.interestMilestone.count} likes · reward ${QUESTS.interestMilestone.gems} gems`,
            `${Math.min(discovered.size, QUESTS.interestMilestone.count)}/${QUESTS.interestMilestone.count} sở thích · thưởng ${QUESTS.interestMilestone.gems} kim cương`,
          )}
        </p>
      </Panel>

      <Panel
        title={tr("Rice Cooker", "Nồi Cơm Ấm")}
        note={
          cookers.length === 0
            ? tr("Raise a Warm Rice Cooker to adulthood for passive coins.", "Nuôi một Nồi Cơm Ấm đến khi trưởng thành để có xu thụ động.")
            : tr(
                `Makes ${RICE_COOKER.incomePerCycle} coins every 24 hours. Stores up to ${RICE_COOKER.storeCap}. Only one counts.`,
                `Tạo ${RICE_COOKER.incomePerCycle} xu mỗi 24 giờ, kho tối đa ${RICE_COOKER.storeCap} xu. Chỉ tính một bé.`,
              )
        }
      >
        <p>{tr(`In the pot: ${fmt(save.riceCooker.stored)} coins`, `Trong kho: ${fmt(save.riceCooker.stored)} xu`)}</p>
        <Button disabled={busy || save.riceCooker.stored < 1} onClick={() => void collect()}>
          {tr("Collect", "Thu xu")}
        </Button>
      </Panel>
    </div>
  );
}

// ---------- Hàng xóm (dữ liệu mẫu) ----------

export function NeighborsScreen(props: ScreenProps) {
  const { save, now, act, busy, notify, go } = props;
  const { lang, tr } = useLang();
  const today = dayKey(now, save.profile.tz);
  const giftClaimed = save.neighbors.lastGiftDay === today;

  return (
    <div className="stack-lg">
      <BackRow onBack={() => go("home")} title={tr("Neighbors", "Hàng xóm")} />
      <Panel
        note={tr(
          "Sample data to try things out. No real players or social features yet.",
          "Đây là dữ liệu mẫu để thử tính năng. Không có người chơi thật và chưa kết nối mạng xã hội.",
        )}
      >
        <div className="card-list">
          {SAMPLE_NEIGHBORS.map((n) => (
            <article key={n.id} className="card">
              <div className="card-body">
                <h3>{n.name[lang]}</h3>
                <p className="note">{n.note[lang]}</p>
                <Button
                  variant="soft"
                  disabled={busy}
                  onClick={() =>
                    void act((s, at) => visitPlace(s, at, "neighbor", requestKey("visit-neighbor", n.id, now))).then((out) => {
                      if (out?.ok)
                        notify(
                          giftClaimed
                            ? tr("You visited. Today's sticker is already claimed.", "Bạn đã ghé thăm. Quà hôm nay đã nhận.")
                            : tr("You visited and got a decorative sticker.", "Bạn đã ghé thăm và nhận một sticker trang trí."),
                        );
                    })
                  }
                >
                  {tr("Visit", "Ghé thăm")}
                </Button>
              </div>
            </article>
          ))}
        </div>
        <p className="note">
          {tr("One decorative sticker a day. Stickers can't be sold or swapped for coins.", "Mỗi ngày nhận tối đa một sticker trang trí; sticker không bán và không đổi xu.")}
        </p>
      </Panel>
    </div>
  );
}

