import type { Bi, Lang } from "./lang";
import { pick } from "./lang";

// Lỗi của engine trả về mã và tham số, không trả về câu chữ. Giao diện dịch mã theo ngôn ngữ.
export type ErrorCode =
  | "already-processed"
  | "not-found"
  | "asleep"
  | "already-hatched"
  | "name-empty"
  | "name-too-long"
  | "not-enough-coins"
  | "food-left"
  | "free-meal-cooldown"
  | "no-kibble"
  | "no-carrot"
  | "nothing-to-clean"
  | "too-tired"
  | "checkin-cooldown"
  | "not-accessory"
  | "not-owned"
  | "species-unknown"
  | "hatch-first"
  | "house-full"
  | "max-slots"
  | "item-unknown"
  | "egg-unknown"
  | "incubator-full"
  | "egg-not-ready"
  | "no-egg-job"
  | "no-level-reward"
  | "bad-quantity"
  | "not-for-sale"
  | "single-item"
  | "already-owned"
  | "bad-gem-amount"
  | "not-enough-gems"
  | "no-rice-coins"
  | "unfavorite-first"
  | "last-pet";

export interface GameError {
  code: ErrorCode;
  params?: Record<string, string | number>;
}

type Text = (p: Record<string, string | number>) => Bi;

const TEXT: Record<ErrorCode, Text> = {
  "already-processed": () => ({ en: "This action was already done.", vi: "Thao tác này đã được xử lý." }),
  "not-found": () => ({ en: "This pal could not be found.", vi: "Không tìm thấy pet này." }),
  asleep: (p) => ({
    en: `${p.name} is asleep. Wake them up first.`,
    vi: `${p.name} đang ngủ. Hãy đánh thức trước.`,
  }),
  "already-hatched": () => ({ en: "You already opened your first slime.", vi: "Bạn đã mở slime khởi đầu rồi." }),
  "name-empty": () => ({ en: "Please give your pal a name.", vi: "Hãy đặt tên cho bé." }),
  "name-too-long": () => ({ en: "Names can be up to 12 characters.", vi: "Tên tối đa 12 ký tự." }),
  "not-enough-coins": (p) => ({
    en: `Not enough coins: need ${p.need}, you have ${p.have}.`,
    vi: `Thiếu xu: cần ${p.need}, đang có ${p.have}.`,
  }),
  "food-left": () => ({ en: "You still have food. Use it first.", vi: "Còn thức ăn trong túi, hãy dùng trước." }),
  "free-meal-cooldown": (p) => ({
    en: `The basic meal is back in ${p.minutes} min.`,
    vi: `Bữa cơ bản sẽ có lại sau ${p.minutes} phút.`,
  }),
  "no-kibble": () => ({ en: "Out of kibble. Buy more or use the basic meal.", vi: "Hết bát hạt. Hãy mua thêm hoặc dùng bữa cơ bản." }),
  "no-carrot": () => ({ en: "Out of carrots. Buy more in the shop.", vi: "Hết cà rốt. Mua thêm ở cửa hàng." }),
  "nothing-to-clean": () => ({ en: "Nothing to clean up yet.", vi: "Chưa có gì cần dọn." }),
  "too-tired": (p) => ({
    en: `${p.name} is tired. Let them rest for a bit.`,
    vi: `${p.name} còn mệt. Cho nghỉ một chút đã.`,
  }),
  "checkin-cooldown": (p) => ({
    en: `${p.name} just chatted with you. Try again later.`,
    vi: `${p.name} vừa trò chuyện với bạn. Lát nữa nhé.`,
  }),
  "not-accessory": () => ({ en: "This item can't be worn.", vi: "Đồ này không mặc được." }),
  "not-owned": () => ({ en: "You don't own this yet.", vi: "Bạn chưa sở hữu món này." }),
  "species-unknown": () => ({ en: "This species isn't in the shop.", vi: "Loài này không có trong cửa hàng." }),
  "hatch-first": () => ({ en: "Open your first slime before buying pals.", vi: "Hãy mở slime khởi đầu trước." }),
  "house-full": () => ({ en: "The house is full. Open more space first.", vi: "Nhà đã đầy chỗ. Hãy mở thêm chỗ trước." }),
  "max-slots": () => ({ en: "The house already has every space.", vi: "Nhà đã mở tối đa chỗ." }),
  "item-unknown": () => ({ en: "This item doesn't exist.", vi: "Vật phẩm không tồn tại." }),
  "egg-unknown": () => ({ en: "This egg doesn't exist.", vi: "Trứng này không tồn tại." }),
  "incubator-full": () => ({ en: "Both incubator slots are busy.", vi: "Cả hai ngăn ấp đang bận." }),
  "egg-not-ready": () => ({ en: "The egg isn't ready yet.", vi: "Trứng chưa nở." }),
  "no-level-reward": () => ({ en: "No new level to claim yet.", vi: "Chưa có cấp mới để nhận thưởng." }),
  "no-egg-job": () => ({ en: "Nothing is incubating there.", vi: "Ngăn ấp này đang trống." }),
  "bad-quantity": () => ({ en: "Invalid quantity.", vi: "Số lượng không hợp lệ." }),
  "not-for-sale": () => ({ en: "This item isn't for sale.", vi: "Vật phẩm này không bán." }),
  "single-item": () => ({ en: "You can only buy one of these.", vi: "Chỉ mua một món này." }),
  "already-owned": () => ({ en: "You already own this.", vi: "Bạn đã sở hữu món này." }),
  "bad-gem-amount": () => ({ en: "Enter a valid number of gems.", vi: "Nhập số kim cương hợp lệ." }),
  "not-enough-gems": (p) => ({ en: `You only have ${p.have} gems.`, vi: `Chỉ có ${p.have} kim cương.` }),
  "no-rice-coins": () => ({ en: "The rice cooker has no coins yet.", vi: "Nồi cơm chưa có xu để thu." }),
  "unfavorite-first": () => ({
    en: "Remove the favorite mark before rehoming.",
    vi: "Hãy bỏ đánh dấu bé yêu thích trước khi chuyển nhượng.",
  }),
  "last-pet": () => ({ en: "You can't rehome your last pal.", vi: "Không thể chuyển nhượng bé cuối cùng." }),
};

export function errorText(err: GameError, lang: Lang): string {
  return pick(TEXT[err.code](err.params ?? {}), lang);
}

export function nameError(name: string): GameError | null {
  const trimmed = name.trim();
  if (trimmed.length === 0) return { code: "name-empty" };
  if (trimmed.length > 12) return { code: "name-too-long" };
  return null;
}
