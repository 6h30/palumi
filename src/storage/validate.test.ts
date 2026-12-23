import { describe, expect, it } from "vitest";
import { createSave } from "../game/model";
import { validateSave } from "./validate";
import { importSaveText, exportSaveText } from "./store";

describe("nhập và xuất save", () => {
  const save = createSave(Date.UTC(2026, 9, 28), "Asia/Ho_Chi_Minh", () => 0.5);

  it("nhận save hợp lệ và xuất rồi nhập lại giữ nguyên dữ liệu", () => {
    const text = exportSaveText(save);
    const result = importSaveText(text);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.save.wallet).toEqual(save.wallet);
  });

  it("từ chối JSON hỏng và sai phiên bản", () => {
    expect(importSaveText("{not json").ok).toBe(false);
    expect(validateSave({ ...save, schema: 99 })).not.toBeNull();
  });

  it("từ chối số dư âm hoặc pet thiếu dữ liệu", () => {
    expect(validateSave({ ...save, wallet: { coins: -1, gems: 0 } })).not.toBeNull();
    expect(validateSave({ ...save, pets: [{ id: "x" }] })).not.toBeNull();
  });
});
