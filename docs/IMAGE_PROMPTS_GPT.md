# Yêu cầu tạo ảnh cho GPT — Palumi

Dùng các prompt dưới đây để tạo ảnh còn thiếu. Gửi **phần "Phong cách chung" trước**, rồi gửi từng prompt cụ thể. Giữ cùng một phong cách cho mọi ảnh.

## Phong cách chung (gửi kèm mỗi prompt)

```
3D rendered toy-like cartoon, soft plush / felt / matte clay materials, visible fabric fur texture,
soft warm diffused light from upper left, gentle soft shadows, clean composition,
warm cream-and-lilac palette (cream #FFF7EA, lilac #80658F, sage #63724B, butter #F7E3A6, terracotta #CB826A, ink #493C36),
cozy handmade miniature-house feeling, no text, no logos, no watermarks, no signatures.
Do not copy any existing character or artist's design.
```

## A. Nhân vật (10 pet) — mỗi loài một ảnh

Yêu cầu chung: **toàn thân, đứng thẳng, nhìn thẳng ra phía trước**, nền **trong suốt** (PNG có alpha), chừa đủ khoảng trống quanh nhân vật, không cắt chân, không vật phụ. Giữ đúng tỷ lệ và dáng ngộ nghĩnh của từng loài. Mặt đơn giản: hai mắt tròn và đôi khi miệng nhỏ.

| ID | Loài | Mô tả |
|---|---|---|
| 01-rabbit | Thỏ Đào (Peach Bunny) | Thỏ tròn màu đào hồng, tai dài cụp nhẹ, hơi lười, chân nhỏ tròn. |
| 02-teal-cat | Mèo Bông (Fluffy Cat) | Mèo lông xanh ngọc, **đuôi sọc liền mạch, chỉ cong nhẹ ở chóp** (KHÔNG đuôi xoắn tròn to), tai nhọn, chân tròn màu cam. |
| 03-striped-cat | Mèo Sọc (Striped Cat) | Mèo **tím sọc vàng kem**, thân dài, đuôi sọc, chân vàng tròn, ánh mắt ngơ ngác. |
| 04-bear | Gấu Mầm (Sprout Bear) | Gấu tròn màu kem/nâu nhạt, hơi nhút nhát, có mầm nhỏ trên đầu. |
| 05-penguin | Chim Bơ (Butter Penguin) | Chim cánh cụt vàng bơ, răng hô nhỏ, bụng kem, chân cam. |
| 06-axolotl | Kỳ Giông Mây (Cloud Axolotl) | Kỳ giông xanh lam nhạt, có mang lông xù hai bên, miệng cười nhẹ. |
| 07-banana | Chuối Chu (Banana Bub) | Quả chuối vàng cong, mặt đơn giản, hơi nghiêng như sắp trượt. |
| 08-watermelon | Dưa Tròn (Round Melon) | Quả dưa hấu tròn, vỏ sọc xanh, mặt điềm tĩnh. **Không đuôi, không tay.** |
| 09-wheel | Bánh Xe Lăn (Rolling Wheel) | Bánh xe tròn màu xanh/cam, có mặt, có vành nổi, hiếu động. |
| 10-rice-cooker | Nồi Cơm Ấm (Warm Rice Cooker) | Nồi cơm điện bo tròn màu kem, nắp có hơi nước nhỏ bay lên, mặt ấm áp, hơi buồn ngủ. |

Ghi chú: đây là nhân vật chính, phải giống phong cách chung nhất. Ảnh mèo xanh đã có trong `art/pets/02-teal-cat.png` — dùng làm chuẩn về màu và đuôi.

## B. Vật phẩm (48 món) — mỗi món một ảnh

Yêu cầu chung: **một món duy nhất**, góc chéo nhẹ 3/4, căn giữa, nền **trong suốt**, kích thước 512×512 px, không bóng đổ nền ngoài chỗ đặt, không chữ, không người.

### Nội thất (16)
1. Plaid Sofa — sofa kẻ ô xanh lá và kem, bo tròn, nỉ.
2. Lilac Armchair — ghế bành tím nỉ, bo tròn.
3. Wood Coffee Table — bàn trà tròn gỗ mộc, 3 chân.
4. Lilac Pet Bed — giường tròn tím nỉ có gối.
5. Lilac Bathtub — bồn tắm nhỏ tím, bo tròn.
6. Sage Litter Tray — khay vệ sinh xanh sage, thấp.
7. Amber Lamp — đèn bàn cam, chụp vải kem.
8. Wood Cabinet — tủ gỗ nhỏ hai cánh.
9. Orange Rug — thảm tròn đan cam.
10. Cream Rug — thảm bông kem tròn.
11. Cactus Pot — chậu xương rồng tròn đất nung.
12. Bookshelf — kệ sách gỗ, vài cuốn sách.
13. Food Stand — bệ gỗ nhỏ nâng bát.
14. Water Bowl — bát nước sứ kem.
15. Yellow Blanket — chăn vàng bo tròn.
16. Memory Chest — rương gỗ nhỏ có khóa, màu ấm.

### Ăn, chăm sóc, chơi (16)
17. Kibble — bát hạt gỗ/sứ đầy hạt.
18. Veggie Rice — bát cơm rau củ.
19. Carrot — củ cà rốt cam tươi.
20. Peach — quả đào hồng.
21. Milk — chai sữa nhỏ.
22. Fish Cake — bánh cá tròn.
23. Shampoo — chai dầu gội nhỏ màu tím.
24. Soap — miếng xà phòng tròn.
25. Brush — bàn chải lông mềm.
26. Purple Towel — khăn tím cuộn.
27. Scoop — xẻng nhỏ.
28. Mess — một đống nhỏ cần dọn, vẽ đơn giản, không chữ.
29. Striped Ball — bóng sọc tròn.
30. Yarn Ball — cuộn len.
31. Feather Wand — cần lông vũ.
32. Memory Book — sổ bìa nỉ có dải.

### Phụ kiện và phần thưởng (16)
33. Bucket Hat — mũ vành tròn.
34. Sleep Cap — mũ ngủ có tai.
35. Bow — nơ nhỏ.
36. Scarf — khăn quàng dài.
37. Glasses — kính tròn gọng mảnh.
38. Little Bag — túi đeo nhỏ.
39. Star Necklace — dây vòng cổ mặt sao.
40. Vest — áo gile.
41. Coin — đồng xu vàng.
42. Gem — viên kim cương tím nhạt.
43. Mystery Slime — vỏ slime bí ẩn, **không thấy bên trong**.
44. Gift Box — hộp quà nhỏ có nơ.
45. Photo Frame — khung ảnh nỉ.
46. Heart Sticker — trái tim.
47. Sparkle — ngôi sao lấp lánh.
48. Bubble — bong bóng.

## C. Nền phòng

### C1. Phòng "Together" (màn ở cùng)
Nền dọc tỷ lệ **2:3** (1024×1536), nhìn vào góc phòng: **tường tím oải hương có vòm cong**, cửa sổ kem, cây xanh trong chậu đất, kệ gỗ nhỏ, thảm tròn kem dưới sàn. Ánh sáng ấm từ bên trái. **Không có nhân vật.** Chừa trống khoảng 40% ở giữa-dưới để đặt pet.

### C2. Phòng khách với tường tím (biến thể)
Cùng bố cục phòng khách hiện có, nhưng tường **tím oải hương nhạt** thay cho kem. Sofa kẻ xanh lá, đèn bàn cam, kệ gỗ. Nền dọc 2:3 (1024×1536), không có nhân vật.

## Đặt tên file khi nhận về

- Pet: `public/art/pets/<ID>.png` (ví dụ `01-rabbit.png`), PNG trong suốt.
- Vật phẩm: `public/art/items/<item-id>.png`, ví dụ `sofa.png`, `kibble.png`, `mystery-slime.png` (id xem trong `src/config/catalog.ts`).
- Nền: `public/art/rooms/05-together.png` (C1) và `public/art/rooms/06-living-lilac.png` (C2).

Khi nhận file, gửi lại cho tôi và tôi sẽ nối vào game (đổi `ItemIcon` và `PetPortrait` sang file riêng, bỏ cắt atlas).
