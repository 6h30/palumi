import { SCHEMA_VERSION } from "../game/model";

// Kiểm tra cấu trúc save khi nhập. Không chạy mã từ file; chỉ đọc dữ liệu.
// Trả về lỗi đầu tiên tìm thấy, hoặc null nếu hợp lệ.

type Obj = Record<string, unknown>;

const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const isStr = (v: unknown): v is string => typeof v === "string";

export function validateSave(raw: unknown): string | null {
  if (!isObj(raw)) return "File không phải dữ liệu save.";
  if (raw.schema !== SCHEMA_VERSION) return `Phiên bản save không được hỗ trợ (${String(raw.schema)}).`;
  if (!isObj(raw.profile) || !isStr(raw.profile.tz) || !isNum(raw.profile.createdAt)) {
    return "Thiếu thông tin hồ sơ.";
  }
  if (!isObj(raw.wallet) || !isNum(raw.wallet.coins) || !isNum(raw.wallet.gems)) {
    return "Thiếu số dư xu/kim cương.";
  }
  if (raw.wallet.coins < 0 || raw.wallet.gems < 0) return "Số dư không hợp lệ.";
  if (!Array.isArray(raw.pets)) return "Thiếu danh sách pet.";
  for (const p of raw.pets) {
    if (!isObj(p) || !isStr(p.id) || !isStr(p.speciesId) || !isStr(p.name)) return "Pet trong save thiếu dữ liệu.";
    if (!isObj(p.needs)) return "Pet thiếu chỉ số nhu cầu.";
  }
  if (!isObj(raw.inventory)) return "Thiếu túi đồ.";
  for (const v of Object.values(raw.inventory)) {
    if (!isNum(v) || v < 0) return "Túi đồ có số lượng không hợp lệ.";
  }
  if (raw.companionId !== null && !isStr(raw.companionId)) return "Bé yêu thích không hợp lệ.";
  return null;
}
