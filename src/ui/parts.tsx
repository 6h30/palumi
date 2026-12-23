import type { ReactNode } from "react";
import { ITEMS_BY_ID, SPECIES_BY_ID, type ItemDef } from "../config/catalog";
import type { Need, Pet } from "../game/model";
import { useLang } from "../i18n/LangContext";

export const base = import.meta.env.BASE_URL;

export function petImage(speciesId: string): string {
  return `${base}art/pets/${speciesId}.png`;
}

export function fmt(n: number): string {
  return Math.floor(n).toLocaleString("en-US");
}

// Icon SVG từ bộ design-ui-v1 (public/art/icons).
export function Icon({ name, size = 24 }: { name: string; size?: number }) {
  return <img className="ic" src={`${base}art/icons/${name}.svg`} alt="" width={size} height={size} />;
}

// Icon hoạt động dạng PNG (512×512, nền trong suốt), dùng ở thao tác nhanh.
export function ActivityIcon({ name, size = 34 }: { name: string; size?: number }) {
  return <img className="ic" src={`${base}art/icons/${name}.png`} alt="" width={size} height={size} />;
}

export function Button(props: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  variant?: "primary" | "soft" | "ghost" | "danger" | "sage" | "butter";
  title?: string;
  block?: boolean;
}) {
  const v = props.variant ?? "primary";
  return (
    <button
      type="button"
      className={`btn btn-${v}${props.block ? " btn-block" : ""}`}
      onClick={props.onClick}
      disabled={props.disabled}
      title={props.title}
    >
      {props.children}
    </button>
  );
}

export function Panel(props: { title?: string; children: ReactNode; note?: string }) {
  return (
    <section className="panel">
      {props.title && <h2 className="panel-title">{props.title}</h2>}
      {props.note && <p className="note">{props.note}</p>}
      {props.children}
    </section>
  );
}

// Trạng thái hiển thị: dưới 30 cần chăm, dưới 10 rất cần chăm.
export function needStatus(value: number): "ok" | "low" | "very-low" {
  if (value < 10) return "very-low";
  if (value < 30) return "low";
  return "ok";
}

// Icon cho từng nhu cầu trong bộ design-ui-v1.
export const NEED_ICON: Record<Need, string> = {
  food: "food",
  energy: "moon",
  clean: "bath",
  fun: "heart",
};

export function useNeedLabel(): Record<Need, string> {
  const { tr } = useLang();
  return {
    food: tr("Food", "No bụng"),
    energy: tr("Energy", "Năng lượng"),
    clean: tr("Clean", "Sạch sẽ"),
    fun: tr("Fun", "Vui vẻ"),
  };
}

// Thanh nhu cầu dạng viên thuốc, dùng ở đầu màn nhà.
export function NeedPill({ need, value }: { need: Need; value: number }) {
  const labels = useNeedLabel();
  const status = needStatus(value);
  return (
    <div className={`need-pill need-${status}`} title={`${labels[need]}: ${Math.round(value)}`}>
      <Icon name={NEED_ICON[need]} size={20} />
      <div className="need-track" role="meter" aria-label={labels[need]} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value)}>
        <div className="need-fill" style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
      </div>
    </div>
  );
}

export function NeedBar({ need, value }: { need: Need; value: number }) {
  const labels = useNeedLabel();
  const status = needStatus(value);
  return (
    <div className={`need need-${status}`}>
      <div className="need-head">
        <span>{labels[need]}</span>
        <span className="need-value">{Math.round(value)}</span>
      </div>
      <div className="need-track" role="meter" aria-label={labels[need]} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value)}>
        <div className="need-fill" style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
      </div>
    </div>
  );
}

export function NeedsGrid({ pet }: { pet: Pet }) {
  return (
    <div className="needs-grid">
      {(Object.keys(pet.needs) as Need[]).map((k) => (
        <NeedBar key={k} need={k} value={pet.needs[k]} />
      ))}
    </div>
  );
}

// Ảnh vật phẩm lấy từ atlas 4×4, dùng background-position để cắt đúng ô.
export function ItemIcon({ itemId, size = 56 }: { itemId: string; size?: number }) {
  const { lang } = useLang();
  const item: ItemDef | undefined = ITEMS_BY_ID[itemId];
  if (!item) return null;
  const atlasFile = {
    furniture: "art/atlas/05-furniture-atlas.png",
    care: "art/atlas/06-care-food-play-atlas.png",
    accessory: "art/atlas/07-accessories-rewards-atlas.png",
  }[item.atlas];
  const [c, r] = item.cell;
  return (
    <span
      className="item-icon"
      role="img"
      aria-label={item.name[lang]}
      style={{
        width: size,
        height: size,
        backgroundImage: `url(${base}${atlasFile})`,
        backgroundSize: "400% 400%",
        backgroundPosition: `${(c / 3) * 100}% ${(r / 3) * 100}%`,
      }}
    />
  );
}

export function PetPortrait({
  pet,
  size = 160,
  speciesName,
}: {
  pet: Pick<Pet, "speciesId"> & { name?: string };
  size?: number;
  speciesName?: string;
}) {
  const { lang } = useLang();
  const species = SPECIES_BY_ID[pet.speciesId];
  const name = speciesName ?? species.name[lang];
  const label = pet.name ? `${pet.name} (${name})` : name;
  return (
    <img
      className="pet-portrait"
      src={petImage(pet.speciesId)}
      alt={label}
      width={size}
      height={size}
      loading="lazy"
    />
  );
}

export function Confirm(props: {
  message: ReactNode;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const { tr } = useLang();
  return (
    <div className="modal-backdrop" role="presentation">
      <div className="modal" role="dialog" aria-modal="true">
        <div className="modal-body">{props.message}</div>
        <div className="modal-actions">
          <Button variant="ghost" onClick={props.onCancel}>
            {tr("Cancel", "Hủy")}
          </Button>
          <Button variant="danger" onClick={props.onConfirm}>
            {props.confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
