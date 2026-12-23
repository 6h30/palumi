import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { readLang, writeLang, type Lang } from "./lang";

interface LangValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  // Chọn chuỗi theo ngôn ngữ hiện tại. Tiếng Anh là bản gốc của giao diện.
  tr: (en: string, vi: string) => string;
}

const LangContext = createContext<LangValue | null>(null);

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(readLang);

  const setLang = useCallback((next: Lang) => {
    writeLang(next);
    setLangState(next);
  }, []);

  const value = useMemo<LangValue>(
    () => ({
      lang,
      setLang,
      tr: (en: string, vi: string) => (lang === "en" ? en : vi),
    }),
    [lang, setLang],
  );

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang(): LangValue {
  const v = useContext(LangContext);
  if (!v) throw new Error("useLang phải nằm trong LangProvider");
  return v;
}
