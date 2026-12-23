import { createSave, SCHEMA_VERSION, type Save } from "../game/model";
import { validateSave } from "./validate";

// Lưu cục bộ bằng IndexedDB. Mỗi thao tác đọc bản mới nhất, áp dụng, rồi ghi lại,
// nên nhiều tab ít ghi đè nhau hơn. Nếu trình duyệt không có IndexedDB thì chạy tạm
// trong bộ nhớ và báo cho người chơi.

const DB_NAME = "nha-nho-co-ban";
const STORE = "saves";
const KEY = "current";

let dbPromise: Promise<IDBDatabase> | null = null;
let memoryFallback: Save | null = null;
let fallbackUsed = false;

export function isPersistent(): boolean {
  return !fallbackUsed;
}

function openDb(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      if (typeof indexedDB === "undefined") {
        reject(new Error("no-indexeddb"));
        return;
      }
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    dbPromise.catch(() => {
      dbPromise = null;
    });
  }
  return dbPromise;
}

function withStore<T>(mode: IDBTransactionMode, fn: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return openDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const tx = db.transaction(STORE, mode);
        const req = fn(tx.objectStore(STORE));
        tx.oncomplete = () => resolve(req.result);
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
      }),
  );
}

function fallback(reason: unknown): void {
  fallbackUsed = true;
  console.warn("Không dùng được IndexedDB, chạy tạm trong bộ nhớ:", reason);
}

// Đọc save hiện có; nếu chưa có thì trả về null để giao diện bắt đầu mới.
export async function loadSave(): Promise<Save | null> {
  try {
    const raw = await withStore<unknown>("readonly", (s) => s.get(KEY));
    if (raw === undefined) return null;
    return normalize(raw as Save);
  } catch (e) {
    fallback(e);
    return memoryFallback;
  }
}

export async function writeSave(save: Save): Promise<void> {
  memoryFallback = save;
  try {
    await withStore("readwrite", (s) => s.put(save, KEY));
  } catch (e) {
    fallback(e);
  }
}

export async function deleteSave(): Promise<void> {
  memoryFallback = null;
  try {
    await withStore("readwrite", (s) => s.delete(KEY));
  } catch (e) {
    fallback(e);
  }
}

// Điền các trường cấp cao còn thiếu (ví dụ save cũ) để logic không gặp undefined.
function normalize(raw: Save): Save {
  const base = createSave(Date.now(), raw.profile?.tz ?? "UTC");
  return { ...base, ...renameSpecies(raw), schema: SCHEMA_VERSION } as Save;
}

// Mã loài đổi theo bộ animation mới; save cũ được đổi mã trước khi dùng.
const SPECIES_RENAMES: Record<string, string> = {
  "01-rabbit": "01-pink-rabbit",
  "03-striped-cat": "03-purple-cat",
  "04-bear": "04-green-unicorn",
  "05-penguin": "05-yellow-penguin",
  "06-axolotl": "06-blue-axolotl",
  "09-wheel": "09-tire",
};

function renameSpecies(raw: Save): Save {
  let text = JSON.stringify(raw);
  for (const [oldId, newId] of Object.entries(SPECIES_RENAMES)) {
    text = text.split(`"${oldId}"`).join(`"${newId}"`);
  }
  return JSON.parse(text) as Save;
}

export type ImportResult = { ok: true; save: Save } | { ok: false; error: string };

export function importSaveText(text: string): ImportResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, error: "File không đọc được (không phải JSON)." };
  }
  const error = validateSave(parsed);
  if (error) return { ok: false, error };
  return { ok: true, save: normalize(parsed as Save) };
}

export function exportSaveText(save: Save): string {
  // Save không chứa token hay khóa bí mật; chỉ có dữ liệu chơi.
  return JSON.stringify(save, null, 2);
}
