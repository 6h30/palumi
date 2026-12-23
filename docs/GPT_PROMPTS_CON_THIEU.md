# Prompt GPT — ảnh còn thiếu cho Palumi

Ngày kiểm tra: 2026-12-17. Tài liệu này bổ sung cho `IMAGE_PROMPTS_GPT.md`. Mỗi mục dưới đây là ảnh thực sự còn thiếu hoặc cần làm thêm, không gồm ảnh đã có.

## Đã có, không cần tạo lại

| Hạng mục | Vị trí | Ghi chú |
|---|---|---|
| 10 pet (phía trước) | `public/art/pets/*.png` | Đủ. Chuẩn màu và đuôi là `02-teal-cat.png`. |
| 48 vật phẩm | `public/art/atlas/` (3 sheet, mỗi sheet 16 ô) | Đủ về số lượng. Chỉ cần prompt riêng nếu ô nào xấu, xem mục C. |
| 4 phòng | `public/art/rooms/01..04` | Có sẵn: phòng khách, phòng ngủ, phòng tắm, vườn. |
| 28 icon giao diện | `public/art/icons/*.svg` | Có sẵn, gồm mood (happy, sad, worried, tired, okay) và hoạt động (food, bath, potty, play, hug, moon). |

## Thiếu: A. Phòng "Together" (`05-together.png`)

Màn "Together" hiện chưa có nền riêng. Cần một ảnh.

**Prompt (gửi kèm phần "Phong cách chung" trong `IMAGE_PROMPTS_GPT.md`):**

```
Vertical room backdrop, aspect ratio 2:3 (1024×1536). Corner view of a cozy lilac room: lilac lavender
wall with a soft arched niche, a cream round window, a potted green plant in a terracotta pot, a small
wooden shelf, and a round cream rug on the floor. Warm light from the upper left. Leave the middle-lower
40% of the image empty so a small character can stand there. No characters, no text, no logos.
3D rendered toy-like miniature style, soft plush and matte clay materials, warm cream and lilac palette.
```

Lưu thành `public/art/rooms/05-together.png`.

## Thiếu: B. Góc nhìn nghiêng và sau cho 10 pet

Game đã có tính năng xoay nhân vật 2D, nhưng hiện chỉ làm được bằng cách lật và bóp. Cần thêm góc nhìn nghiêng để xoay thật. Làm cho từng pet, mỗi pet hai ảnh: nghiêng 3/4 phải và phía sau.

**Mẫu prompt (thay `[tên pet]` và mô tả lấy từ bảng ở `IMAGE_PROMPTS_GPT.md` mục A):**

```
Full-body [tên pet], [mô tả ngoại hình lấy từ bảng mục A], shown from the side view at 3/4 angle facing right.
Standing upright, centered, transparent background (PNG with alpha), enough empty space around it, no cropping of feet,
no props, no shadow on the ground. Keep exactly the same colors, proportions, and materials as the front
reference image. [Gửi kèm ảnh front của pet này làm tham chiếu.]
```

Với góc phía sau, đổi câu đầu thành "shown from the back view, facing away from the camera".

Đặt tên: `public/art/pets/<ID>-side.png` và `public/art/pets/<ID>-back.png`, ví dụ `02-teal-cat-side.png`.

## Thiếu: C. Phòng phụ (tùy chọn)

`06-living-lilac.png`: biến thể phòng khách với tường tím oải hương nhạt, sofa kẻ xanh lá, đèn bàn cam, kệ gỗ. Dùng prompt C2 trong `IMAGE_PROMPTS_GPT.md`.

## Tùy chọn: D. Icon hoạt động (chỉ nếu muốn thay icon có sẵn)

Các icon hiện có ở `public/art/icons/` là icon giao diện đơn giản. Nếu muốn bộ hoạt động dễ thương hơn, dùng các prompt sau. Mỗi ảnh là một đối tượng, nền trong suốt, 512×512.

Phong cách: giống phong cách chung, một hình chính to, đơn giản, một chi tiết kể chuyện.

1. **Cho ăn (`feed.png`):** bát tròn đầy hạt màu vàng, một con cá nhỏ nhảy ra khỏi bát.
2. **Tắm (`bathe.png`):** bồn tắm tròn màu ngọc, đầy bọt trắng, có vòi sen bên trên.
3. **Dọn dẹp (`clean.png`):** miếng bọt biển vàng, có vài bọt xanh lấp lánh bên cạnh.
4. **Ngủ (`sleep.png`):** trăng lưỡi liềm vàng, có ba chữ Z nhỏ bay lên.
5. **Chơi (`play.png`):** quả bóng đỏ sọc, có hai vạch chuyển động phía sau.
6. **Ở cùng nhau (`together.png`):** hai khối tròn màu cam và ngọc, phía trên là trái tim đỏ.

## Tùy chọn: E. Vật phẩm xấu cần làm lại

Nếu sau khi xem atlas bạn thấy ô nào xấu, gửi tên món (theo bảng mục B trong `IMAGE_PROMPTS_GPT.md`) và dùng lại prompt của món đó. Đặt tên `public/art/items/<item-id>.png`.

## Gửi lại cho tôi

Gửi các file PNG vừa tạo. Mình sẽ đặt đúng vị trí, kiểm tra kích thước và tên file, rồi nối vào game.
