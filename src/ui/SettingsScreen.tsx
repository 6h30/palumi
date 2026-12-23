import { useState } from "react";
import type { ChangeEvent } from "react";
import { Button, Confirm, Icon, Panel, fmt } from "./parts";
import type { ScreenProps } from "./types";
import { clearMoodHistory, setSettings } from "../game/engine";
import { deleteSave, exportSaveText, importSaveText, writeSave } from "../storage/store";
import { shiftClock, clockOffsetMs } from "../clock";
import { formatClock } from "../game/time";
import type { Save } from "../game/model";
import { useLang } from "../i18n/LangContext";

const HOURS = Array.from({ length: 24 }, (_, i) => i);

export function SettingsScreen(props: ScreenProps) {
  const { save, act, busy, notify, reload, now, go } = props;
  const { lang, setLang, tr } = useLang();
  const [pendingImport, setPendingImport] = useState<Save | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmClearMood, setConfirmClearMood] = useState(false);

  const patch = async (p: Partial<Save["settings"]>) => {
    const next = setSettings(save, p);
    await writeSave(next);
    notify(tr("Settings saved.", "Đã lưu cài đặt."));
    reload();
    return next;
  };

  const exportSave = () => {
    const blob = new Blob([exportSaveText(save)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `palumi-save-${formatClock(now, save.profile.tz).replace(":", "")}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const text = await file.text();
    const result = importSaveText(text);
    if (!result.ok) {
      setImportError(result.error);
      setPendingImport(null);
      return;
    }
    setImportError(null);
    setPendingImport(result.save);
  };

  const applyImport = async () => {
    if (!pendingImport) return;
    await writeSave(pendingImport);
    setPendingImport(null);
    notify(tr("Save imported. Old data was replaced.", "Đã nhập save. Dữ liệu cũ đã được thay thế."));
    reload();
  };

  return (
    <div className="stack-lg">
      <div className="screen-head">
        <button type="button" className="icon-btn" aria-label={tr("Back", "Quay lại")} onClick={() => go("home")}>
          <Icon name="back" size={24} />
        </button>
        <h2 className="screen-title">{tr("Settings", "Cài đặt")}</h2>
        <span className="icon-spacer" aria-hidden />
      </div>

      <Panel title={tr("Language", "Ngôn ngữ")}>
        <div className="segmented" role="group" aria-label={tr("Language", "Ngôn ngữ")}>
          <button type="button" className={`seg${lang === "en" ? " seg-on" : ""}`} aria-pressed={lang === "en"} onClick={() => setLang("en")}>
            English
          </button>
          <button type="button" className={`seg${lang === "vi" ? " seg-on" : ""}`} aria-pressed={lang === "vi"} onClick={() => setLang("vi")}>
            Tiếng Việt
          </button>
        </div>
      </Panel>

      <Panel
        title={tr("Mode", "Chế độ")}
        note={tr("Playing offline on this device. No account needed.", "Đang chơi cục bộ trên thiết bị này. Không cần tài khoản.")}
      >
        <ul className="plain">
          <li>{tr("Progress is saved in this browser (IndexedDB). You can export and import a JSON file.", "Lưu tiến trình trong trình duyệt (IndexedDB) và xuất/nhập save bằng file JSON.")}</li>
          <li>{tr("Neighbors are sample data, clearly labeled.", "Hàng xóm là dữ liệu mẫu được ghi nhãn rõ.")}</li>
          <li>{tr("Sign-in and cloud save: not set up, not working yet.", "Đăng nhập và lưu đám mây: chưa cấu hình, chưa hoạt động.")}</li>
          <li>{tr("Gem top-ups with real money: not open. No real money is taken.", "Nạp kim cương bằng tiền thật: chưa mở. Không thu tiền thật.")}</li>
        </ul>
      </Panel>

      <Panel
        title={tr("Sleep hours", "Giờ ngủ")}
        note={tr(
          "Default bedtime 22:00–07:00. You can change it here. Your schedule won't be penalized.",
          "Lịch ngủ mặc định 22:00–07:00. Đổi ở đây, không phạt bạn nếu lịch sinh hoạt khác.",
        )}
      >
        <div className="row">
          <label className="field">
            <span>{tr("Bedtime", "Bắt đầu ngủ")}</span>
            <select value={save.settings.sleepStartHour} disabled={busy} onChange={(e) => void patch({ sleepStartHour: Number(e.target.value) })}>
              {HOURS.map((h) => (
                <option key={h} value={h}>
                  {String(h).padStart(2, "0")}:00
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>{tr("Wake up", "Thức dậy")}</span>
            <select value={save.settings.sleepEndHour} disabled={busy} onChange={(e) => void patch({ sleepEndHour: Number(e.target.value) })}>
              {HOURS.map((h) => (
                <option key={h} value={h}>
                  {String(h).padStart(2, "0")}:00
                </option>
              ))}
            </select>
          </label>
        </div>
      </Panel>

      <Panel title={tr("Options", "Tùy chọn")}>
        <label className="toggle">
          <input type="checkbox" checked={save.settings.reduceMotion} onChange={(e) => void patch({ reduceMotion: e.target.checked })} />
          {tr("Reduce motion", "Giảm chuyển động")}
        </label>
        <label className="toggle">
          <input type="checkbox" checked={save.settings.sound} onChange={(e) => void patch({ sound: e.target.checked })} />
          {tr("Sound effects", "Âm thanh")}
        </label>
        <label className="toggle">
          <input type="checkbox" checked={save.settings.moodHistory} onChange={(e) => void patch({ moodHistory: e.target.checked })} />
          {tr("Save mood history (off by default)", "Lưu lịch sử cảm xúc (mặc định tắt)")}
        </label>
        <p className="note">
          {tr(
            "When off, moods are only used for the current session and aren't saved. Sound and notifications aren't in this version yet.",
            "Khi tắt, mood chỉ dùng trong phiên hiện tại, không ghi vào save. Âm thanh và thông báo chưa có trong bản này.",
          )}
        </p>
        <div className="grid-actions">
          <Button variant="ghost" disabled={save.moodLog.length === 0} onClick={() => setConfirmClearMood(true)}>
            {tr(`Clear mood history (${save.moodLog.length})`, `Xóa lịch sử cảm xúc (${save.moodLog.length})`)}
          </Button>
        </div>
        <p className="note">{tr("Clearing mood history doesn't remove pals or relationships.", "Xóa lịch sử cảm xúc không làm mất pet hay quan hệ.")}</p>
      </Panel>

      <Panel title={tr("Your data", "Dữ liệu")} note={tr("Export a file to back up. It contains no tokens or secret keys.", "Xuất file để sao lưu. File không chứa token hay khóa bí mật.")}>
        <div className="grid-actions">
          <Button variant="soft" onClick={exportSave}>
            {tr("Export save (.json)", "Xuất save (.json)")}
          </Button>
          <label className="btn btn-soft file-btn">
            {tr("Import save (.json)", "Nhập save (.json)")}
            <input type="file" accept="application/json,.json" onChange={(e) => void onFile(e)} hidden />
          </label>
        </div>
        {importError && (
          <p className="warning" role="alert">
            {importError}
          </p>
        )}
        {pendingImport && (
          <div className="card">
            <div className="card-body">
              <p>
                {tr(
                  `This file has ${pendingImport.pets.length} pals, ${fmt(pendingImport.wallet.coins)} coins and ${fmt(pendingImport.wallet.gems)} gems.`,
                  `File có ${pendingImport.pets.length} bé, ${fmt(pendingImport.wallet.coins)} xu và ${fmt(pendingImport.wallet.gems)} kim cương.`,
                )}
              </p>
              <p className="warning">{tr("Importing replaces all data on this device.", "Nhập sẽ thay thế toàn bộ dữ liệu hiện tại trên thiết bị này.")}</p>
              <div className="grid-actions">
                <Button variant="ghost" onClick={() => setPendingImport(null)}>
                  {tr("Cancel", "Hủy")}
                </Button>
                <Button variant="danger" onClick={() => void applyImport()}>
                  {tr("Replace data", "Thay thế dữ liệu")}
                </Button>
              </div>
            </div>
          </div>
        )}
        <div className="grid-actions">
          <Button variant="danger" onClick={() => setConfirmDelete(true)}>
            {tr("Delete all data", "Xóa toàn bộ dữ liệu")}
          </Button>
        </div>
      </Panel>

      {import.meta.env.DEV && (
        <Panel title={tr("Dev tools", "Công cụ dev")} note={tr("Only in the dev build, not in releases.", "Chỉ có trong bản chạy dev, không xuất hiện trong bản phát hành.")}>
          <p className="note">{tr(`Clock offset: ${Math.round(clockOffsetMs() / 3_600_000)} h`, `Đồng hồ lệch: ${Math.round(clockOffsetMs() / 3_600_000)} giờ`)}</p>
          <div className="grid-actions">
            <Button
              variant="soft"
              onClick={() => {
                shiftClock(3_600_000);
                notify(tr("Moved forward 1 hour.", "Đã tiến 1 giờ."));
                reload();
              }}
            >
              {tr("+1 hour", "Tiến 1 giờ")}
            </Button>
            <Button
              variant="soft"
              onClick={() => {
                shiftClock(24 * 3_600_000);
                notify(tr("Moved forward 24 hours.", "Đã tiến 24 giờ."));
                reload();
              }}
            >
              {tr("+24 hours", "Tiến 24 giờ")}
            </Button>
            <Button
              variant="soft"
              onClick={() => {
                void act((s) => ({ ok: true, save: { ...s, wallet: { ...s.wallet, coins: s.wallet.coins + 100 } }, value: undefined }));
              }}
            >
              {tr("+100 coins", "+100 xu")}
            </Button>
          </div>
        </Panel>
      )}

      {confirmClearMood && (
        <Confirm
          message={tr("Clear all mood history? Pals and relationships stay.", "Xóa toàn bộ lịch sử cảm xúc? Pet và quan hệ vẫn được giữ.")}
          confirmLabel={tr("Clear history", "Xóa lịch sử")}
          onCancel={() => setConfirmClearMood(false)}
          onConfirm={() => {
            setConfirmClearMood(false);
            void act((s) => ({ ok: true, save: clearMoodHistory(s), value: undefined }));
          }}
        />
      )}

      {confirmDelete && (
        <Confirm
          message={tr(
            "Delete all data on this device? Pals, coins and memories will be gone for good. Export a save first if you want to keep it.",
            "Xóa toàn bộ dữ liệu trên thiết bị này? Pet, xu, kỷ niệm sẽ mất và không thể hoàn tác. Hãy xuất save trước nếu muốn giữ lại.",
          )}
          confirmLabel={tr("Delete data", "Xóa dữ liệu")}
          onCancel={() => setConfirmDelete(false)}
          onConfirm={() => {
            setConfirmDelete(false);
            void deleteSave().then(() => {
              notify(tr("Data deleted.", "Đã xóa dữ liệu."));
              reload();
            });
          }}
        />
      )}
    </div>
  );
}
