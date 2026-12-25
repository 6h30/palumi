import type { Outcome } from "../game/engine";
import type { Save } from "../game/model";

export type Screen =
  | "home"
  | "care"
  | "play"
  | "minigames"
  | "mood"
  | "shop"
  | "wardrobe"
  | "pets"
  | "collection"
  | "memories"
  | "quests"
  | "neighbors"
  | "settings";

// Thực hiện một thao tác lên bản save mới nhất, rồi ghi lại. Trả về null nếu đang bận.
export type Act = <T>(fn: (s: Save, now: number) => Outcome<T>) => Promise<Outcome<T> | null>;

export interface ScreenProps {
  save: Save;
  now: number;
  act: Act;
  busy: boolean;
  go: (screen: Screen) => void;
  notify: (message: string) => void;
  activePetId: string | null;
  setActivePetId: (id: string | null) => void;
  reload: () => void;
}

// Khóa thao tác theo cửa sổ 1,5 giây: nhấn đúp không nhận hai lần cùng một việc.
export function requestKey(action: string, subject: string, now: number): string {
  return `${action}:${subject}:${Math.floor(now / 1500)}`;
}
