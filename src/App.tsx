import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { loadSave, writeSave, isPersistent } from "./storage/store";
import { createSave, type Save } from "./game/model";
import { completeOnboarding, hatchSlime, PERSONALITIES, tick, type Outcome } from "./game/engine";
import { nowMs } from "./clock";
import { SLIME_ODDS, START } from "./config/gameConfig";
import { SPECIES_BY_ID } from "./config/catalog";
import { Button, Icon, Panel, fmt, petImage } from "./ui/parts";
import { requestKey, type Act, type Screen } from "./ui/types";
import { HomeScreen } from "./ui/HomeScreen";
import { CareScreen, MoodScreen, PlayScreen } from "./ui/ActivityScreens";
import { MiniGamesScreen } from "./ui/MiniGames";
import { ShopScreen, WardrobeScreen, PetsScreen, CollectionScreen, MemoriesScreen, QuestsScreen, NeighborsScreen } from "./ui/ManageScreens";
import { SettingsScreen } from "./ui/SettingsScreen";
import { PERSONALITY_LABEL, PERSONALITY_NOTE } from "./ui/labels";
import { useLang } from "./i18n/LangContext";
import { errorText, nameError, type GameError } from "./i18n/errors";
import { base } from "./ui/parts";

type Toast = { kind: "error"; error: GameError } | { kind: "text"; text: string };

// Thanh điều hướng dưới: bốn tab như mockup. Cài đặt mở từ biểu tượng bánh răng trên cùng.
const TABS: { id: Screen; icon: string; label: { en: string; vi: string } }[] = [
  { id: "home", icon: "home", label: { en: "Home", vi: "Nhà" } },
  { id: "pets", icon: "pals", label: { en: "Pals", vi: "Các bé" } },
  { id: "shop", icon: "shop", label: { en: "Shop", vi: "Cửa hàng" } },
  { id: "memories", icon: "memories", label: { en: "Memories", vi: "Kỷ niệm" } },
];

export default function App() {
  const { lang, setLang, tr } = useLang();
  const [save, setSave] = useState<Save | null>(null);
  const [loading, setLoading] = useState(true);
  const [screen, setScreen] = useState<Screen>("home");
  const [activePetId, setActivePetId] = useState<string | null>(null);
  const [now, setNow] = useState(nowMs());
  const [toast, setToast] = useState<Toast | null>(null);
  const [busy, setBusy] = useState(false);
  const [revealed, setRevealed] = useState<string | null>(null);
  const saveRef = useRef<Save | null>(null);
  const queue = useRef<Promise<unknown>>(Promise.resolve());

  const reload = useCallback(async () => {
    let loaded = await loadSave();
    if (!loaded) {
      // Chưa có dữ liệu (lần đầu hoặc sau khi xóa): tạo save mới để bắt đầu chào mừng.
      loaded = createSave(nowMs(), Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC", Math.random);
      await writeSave(loaded);
    }
    saveRef.current = loaded;
    setSave(loaded);
    setNow(nowMs());
    setLoading(false);
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  // Cập nhật hiển thị định kỳ; trạng thái thật chỉ đổi khi có thao tác hoặc mở lại.
  useEffect(() => {
    const id = window.setInterval(() => setNow(nowMs()), 15_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(id);
  }, [toast]);

  const view = useMemo(() => (save ? tick(save, now) : null), [save, now]);

  const act: Act = useCallback(
    <T,>(fn: (s: Save, at: number) => Outcome<T>) => {
      const job = queue.current.then(async (): Promise<Outcome<T> | null> => {
        const latest = (await loadSave()) ?? saveRef.current;
        if (!latest) return null;
        const at = nowMs();
        const out = fn(latest, at);
        if (out.ok) {
          saveRef.current = out.save;
          await writeSave(out.save);
          setSave(out.save);
          setNow(at);
        } else {
          setToast({ kind: "error", error: out.error });
        }
        return out;
      });
      queue.current = job.catch(() => undefined);
      setBusy(true);
      void job.finally(() => setBusy(false));
      return job;
    },
    [],
  );

  const notify = useCallback((text: string) => setToast({ kind: "text", text }), []);

  if (loading || !view) {
    return (
      <div className="app app-center">
        <p>{tr("Opening your little house…", "Đang mở nhà nhỏ…")}</p>
      </div>
    );
  }

  if (!view.profile.onboarded) {
    return <Welcome act={act} onDone={() => setNow(nowMs())} notify={notify} />;
  }
  if (revealed) {
    return <Reveal speciesId={revealed} onEnter={() => setRevealed(null)} />;
  }
  if (!view.flags.slimeHatched) {
    return <Hatch save={view} now={now} act={act} busy={busy} notify={notify} onHatched={setRevealed} />;
  }

  const props = {
    save: view,
    now,
    act,
    busy,
    go: setScreen,
    notify,
    activePetId,
    setActivePetId,
    reload,
  };

  const petForScreens = view.pets.find((p) => p.id === (activePetId ?? view.companionId));
  const topTab = TABS.some((t) => t.id === screen) ? screen : null;

  return (
    <div className="app">
      <header className="topbar">
        <img className="logo" src={`${base}art/ui/palumi-logo.png`} alt="Palumi" height={36} />
        <div className="wallet" aria-label={tr("Balance", "Số dư")}>
          <span className="badge">
            <Icon name="coin" size={20} />
            {fmt(view.wallet.coins)}
          </span>
          <span className="badge">
            <Icon name="gem" size={20} />
            {fmt(view.wallet.gems)}
          </span>
        </div>
        <div className="top-actions">
          <div className="lang-toggle" role="group" aria-label={tr("Language", "Ngôn ngữ")}>
            <button type="button" aria-pressed={lang === "en"} onClick={() => setLang("en")}>
              EN
            </button>
            <button type="button" aria-pressed={lang === "vi"} onClick={() => setLang("vi")}>
              VI
            </button>
          </div>
          <button
            type="button"
            className="icon-btn"
            aria-label={tr("Settings", "Cài đặt")}
            aria-pressed={screen === "settings"}
            onClick={() => setScreen("settings")}
          >
            <Icon name="settings" size={24} />
          </button>
        </div>
      </header>

      {!isPersistent() && (
        <p className="warning" role="status">
          {tr(
            "This browser can't save long-term. Progress will be lost when you close the page.",
            "Trình duyệt không lưu được dữ liệu lâu dài. Tiến trình sẽ mất khi đóng trang.",
          )}
        </p>
      )}

      <main className="content" aria-busy={busy}>
        {screen === "home" && <HomeScreen {...props} />}
        {screen === "care" && petForScreens && <CareScreen {...props} pet={petForScreens} />}
        {screen === "play" && petForScreens && <PlayScreen {...props} pet={petForScreens} />}
        {screen === "minigames" && <MiniGamesScreen {...props} />}
        {screen === "mood" && petForScreens && <MoodScreen {...props} pet={petForScreens} />}
        {screen === "shop" && <ShopScreen {...props} />}
        {screen === "wardrobe" && <WardrobeScreen {...props} />}
        {screen === "pets" && <PetsScreen {...props} />}
        {screen === "collection" && <CollectionScreen {...props} />}
        {screen === "memories" && <MemoriesScreen {...props} />}
        {screen === "quests" && <QuestsScreen {...props} />}
        {screen === "neighbors" && <NeighborsScreen {...props} />}
        {screen === "settings" && <SettingsScreen {...props} />}
        {(screen === "care" || screen === "play" || screen === "mood") && !petForScreens && (
          <Panel title={tr("No pal yet", "Chưa có pet")}>
            <p>{tr("Open your first slime to get started.", "Hãy mở slime khởi đầu trước.")}</p>
          </Panel>
        )}
      </main>

      {topTab !== null && (
        <nav className="tabbar" aria-label={tr("Main navigation", "Điều hướng chính")}>
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`tab${screen === t.id ? " tab-on" : ""}`}
              aria-current={screen === t.id ? "page" : undefined}
              onClick={() => setScreen(t.id)}
            >
              <Icon name={t.icon} size={26} />
              <span>{t.label[lang]}</span>
            </button>
          ))}
        </nav>
      )}

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast.kind === "error" ? errorText(toast.error, lang) : toast.text}
        </div>
      )}
    </div>
  );
}

// ---------- Chào mừng ----------

function Welcome({
  act,
  onDone,
  notify,
}: {
  act: Act;
  onDone: () => void;
  notify: (m: string) => void;
}) {
  const { tr } = useLang();
  const [name, setName] = useState("");
  const [step, setStep] = useState<"intro" | "name">("intro");
  const [pending, setPending] = useState(false);

  const start = async () => {
    const trimmed = name.trim();
    if (!trimmed) return notify(tr("Please enter your name.", "Hãy nhập tên của bạn."));
    setPending(true);
    const out = await act((s, now) => ({
      ok: true,
      save: completeOnboarding(s, now, trimmed),
      value: undefined,
    }));
    setPending(false);
    if (out?.ok) onDone();
  };

  return (
    <div className="app app-center">
      <div className="welcome">
        <img className="hero-pet" src={petImage("02-teal-cat")} alt="Fluffy Cat" width={180} height={180} />
        <img className="logo logo-lg" src={`${base}art/ui/palumi-logo.png`} alt="Palumi" />
        {step === "intro" && (
          <>
            <p>
              {tr(
                "Open a slime, welcome a little friend home, and make a memory together every day.",
                "Mở một chiếc slime, đón một người bạn nhỏ về nhà, và cùng nhau tạo kỷ niệm mỗi ngày.",
              )}
            </p>
            <p className="note">
              {tr(
                "You start with 100 coins, 10 gems, a basic set of things and 6 meals.",
                "Bạn bắt đầu với 100 xu, 10 kim cương, bộ đồ cơ bản và 6 phần ăn.",
              )}
            </p>
            <div className="stack">
              <Button block onClick={() => setStep("name")}>
                {tr("Play on this device", "Chơi ngay trên máy này")}
              </Button>
              <Button block variant="ghost" disabled title={tr("Sign-in isn't set up yet", "Chưa cấu hình dịch vụ đăng nhập")}>
                {tr("Log in (not set up yet)", "Đăng nhập (chưa cấu hình)")}
              </Button>
            </div>
            <p className="note">
              {tr(
                "This mode saves on this device, no account needed. Gem top-ups aren't open and no real money is taken.",
                "Chế độ này lưu trên thiết bị này, không cần tài khoản. Nạp kim cương chưa mở và không thu tiền thật.",
              )}
            </p>
          </>
        )}
        {step === "name" && (
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault();
              void start();
            }}
          >
            <label className="field">
              <span>{tr("Your name", "Tên của bạn")}</span>
              <input
                value={name}
                maxLength={20}
                onChange={(e) => setName(e.target.value)}
                autoFocus
                autoComplete="given-name"
              />
            </label>
            <Button block disabled={pending} onClick={() => void start()}>
              {tr("Continue", "Tiếp tục")}
            </Button>
          </form>
        )}
        <p className="note">
          {tr(
            "We'll ask about notifications after you've learned the game. You can say no.",
            "Xin thông báo sau khi bạn đã hiểu game, và bạn có quyền từ chối.",
          )}
        </p>
      </div>
    </div>
  );
}

function Reveal({ speciesId, onEnter }: { speciesId: string; onEnter: () => void }) {
  const { lang, tr } = useLang();
  const species = SPECIES_BY_ID[speciesId];
  return (
    <div className="app app-center">
      <div className="welcome">
        <img className="hero-pet" src={petImage(speciesId)} alt={species.name[lang]} width={200} height={200} />
        <h1>{tr(`You got a ${species.name.en}!`, `Bạn đã nhận ${species.name.vi}!`)}</h1>
        <p>
          {species.personality[lang]}.{" "}
          {tr("Feed and play with them to get to know each other.", "Hãy cho bé ăn và chơi cùng để làm quen nhé.")}
        </p>
        <Button block onClick={onEnter}>
          {tr("Go home", "Vào nhà")}
        </Button>
      </div>
    </div>
  );
}

// ---------- Mở slime khởi đầu ----------

function Hatch({
  save,
  now,
  act,
  busy,
  notify,
  onHatched,
}: {
  save: Save;
  now: number;
  act: Act;
  busy: boolean;
  notify: (m: string) => void;
  onHatched: (speciesId: string) => void;
}) {
  const { lang, tr } = useLang();
  const [personality, setPersonality] = useState<(typeof PERSONALITIES)[number]>("gentle");
  const [petName, setPetName] = useState("");

  const canAfford = save.wallet.coins >= START.slimeCost;

  const hatch = async () => {
    const err = nameError(petName);
    if (err) return notify(errorText(err, lang));
    const out = await act((s, at) =>
      hatchSlime(s, at, petName, personality, Math.random, requestKey("hatch", "start", now)),
    );
    if (out?.ok && out.value) onHatched(out.value.speciesId);
  };

  return (
    <div className="app">
      <header className="topbar">
        <strong className="brand">{tr("Open a slime", "Mở slime")}</strong>
        <span className="wallet">
          <span className="badge">
            <Icon name="coin" size={20} />
            {fmt(save.wallet.coins)}
          </span>
        </span>
      </header>
      <main className="content">
        <Panel
          title={tr("Choose a personality", "Chọn tính cách slime")}
          note={tr(
            "Opening a slime costs 90 coins, one time only. All three can hatch all three pals; the rates are the usual trend.",
            "Mở slime tốn 90 xu, chỉ một lần. Ba lựa chọn đều có thể ra cả ba bé; tỷ lệ dưới đây là xu hướng của lượt chọn.",
          )}
        >
          <div className="stack">
            {PERSONALITIES.map((p) => {
              const o = SLIME_ODDS[p];
              return (
                <label key={p} className={`choice${personality === p ? " choice-on" : ""}`}>
                  <input
                    type="radio"
                    name="personality"
                    checked={personality === p}
                    onChange={() => setPersonality(p)}
                  />
                  <span>
                    <strong>{PERSONALITY_LABEL[p][lang]}</strong>
                    <br />
                    <small>{PERSONALITY_NOTE[p][lang]}</small>
                    <br />
                    <small>
                      Peach Bunny {Math.round((o["01-pink-rabbit"] ?? 0) * 100)}% · Fluffy Cat {Math.round((o["02-teal-cat"] ?? 0) * 100)}% ·
                      Striped Cat {Math.round((o["03-purple-cat"] ?? 0) * 100)}%
                    </small>
                  </span>
                </label>
              );
            })}
          </div>
        </Panel>
        <Panel title={tr("Name your pal", "Đặt tên cho bé")}>
          <label className="field">
            <span>{tr("Name (up to 12 characters)", "Tên (tối đa 12 ký tự)")}</span>
            <input value={petName} maxLength={12} onChange={(e) => setPetName(e.target.value)} />
          </label>
          {!canAfford && (
            <p className="warning">{tr("You need at least 90 coins to open a slime.", "Bạn cần ít nhất 90 xu để mở slime.")}</p>
          )}
          <Button block disabled={busy || !canAfford} onClick={() => void hatch()}>
            {tr("Open slime (90 coins)", "Mở slime (90 xu)")}
          </Button>
        </Panel>
      </main>
    </div>
  );
}
