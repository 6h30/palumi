// Ngôn ngữ giao diện. Tiếng Anh là mặc định; người chơi đổi sang tiếng Việt bằng nút trên thanh trên.
// Đây là tùy chọn của thiết bị (localStorage), không phải dữ liệu chơi nên không nằm trong save.

export type Lang = "en" | "vi";

// Một chuỗi có hai ngôn ngữ. Dùng cho dữ liệu cấu hình (loài, vật phẩm, hội thoại...).
export interface Bi {
  en: string;
  vi: string;
}

export const LANG_KEY = "palumi-lang";

export function readLang(): Lang {
  try {
    const v = window.localStorage.getItem(LANG_KEY);
    return v === "vi" ? "vi" : "en";
  } catch {
    return "en";
  }
}

export function writeLang(lang: Lang): void {
  try {
    window.localStorage.setItem(LANG_KEY, lang);
  } catch {
    // Không lưu được thì vẫn đổi ngôn ngữ trong phiên hiện tại.
  }
}

export function pick(text: Bi, lang: Lang): string {
  return text[lang];
}
