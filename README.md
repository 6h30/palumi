# Nhà nhỏ có bạn — V1 (chế độ cục bộ)

Game nuôi pet web, ưu tiên màn hình dọc, chạy hoàn toàn trên trình duyệt. Không cần tài khoản hay khóa dịch vụ.

Các quyết định và con số mặc định nằm trong [DECISIONS.md](DECISIONS.md). Brief gốc: [docs/GAME_BRIEF_V1.md](docs/GAME_BRIEF_V1.md).

## Công nghệ

- TypeScript, React 18, Vite 5 (phiên bản đã ghim trong `package.json`)
- Giao diện HTML/CSS, ảnh pet và phòng dùng PNG trong `public/art/`
- Lưu tiến trình bằng IndexedDB, xuất/nhập save bằng file JSON
- Kiểm thử logic bằng Vitest

## Lệnh

Yêu cầu Node.js 20 trở lên (đã kiểm tra với Node 24).

```bash
npm install        # cài phụ thuộc
npm run dev        # chạy bản dev, mặc định http://localhost:5173
npm test           # chạy test logic (thời gian giả, giao dịch, kinh tế, save)
npm run build      # kiểm tra kiểu và build bản phát hành vào dist/
npm run preview    # xem thử bản build
```

## Cấu trúc

| Đường dẫn | Nội dung |
|---|---|
| `src/config/gameConfig.ts` | Mọi con số cân bằng: giá, tỷ lệ, thời gian, nhiệm vụ, chỗ ở |
| `src/config/catalog.ts` | 10 loài pet, 48 vật phẩm (ô atlas), 4 phòng, hàng xóm mẫu |
| `src/config/dialogues.ts` | 100 câu đặc trưng (10 mỗi loài), phản hồi theo nhu cầu và sự kiện |
| `src/game/engine.ts` | Toàn bộ luật: thời gian, nhu cầu, chăm sóc, kinh tế, giao dịch |
| `src/game/time.ts` | Ngày game theo múi giờ tài khoản, reset 04:00, lịch ngủ qua nửa đêm |
| `src/storage/` | IndexedDB, kiểm tra và nhập/xuất save |
| `src/ui/` | Các màn hình, giao diện chung |
| `docs/` | Brief và ghi chú tài nguyên gốc |

## Cấu hình

Đặt số liệu trong `src/config/gameConfig.ts`. Thay đổi giá trị ở đây không cần sửa logic.

Bản V1 này không có biến môi trường bắt buộc. Khi thêm chế độ trực tuyến sau này, tạo `.env.example` không chứa bí mật và đặt khóa ở `.env.local`.

## Kiểm thử đã chạy

- `npm test`: 23 test, đạt. Bao gồm slime khởi đầu trừ đúng 90 xu một lần, nhu cầu theo thời gian, lịch ngủ qua nửa đêm, cắt 24 giờ vắng mặt, trưởng thành sau 3 ngày chăm sóc, chống nhận thưởng hai lần theo `requestId`, trần nhiệm vụ 80 xu/ngày, đổi kim cương 1:10, chuyển nhượng 40%/60%, nồi cơm 30 xu/24 giờ với trần 90, mỗi loài có đủ 10 câu và ≥5 câu cho từng mood, kiểm tra save khi nhập.
- `npm run build`: đạt, không lỗi kiểu.
- Trình duyệt (kích thước điện thoại 375×812): màn chào mừng, mở slime, về nhà, cho ăn, tắm, màn chăm sóc, cửa hàng, nhiệm vụ, cài đặt đều hiển thị. Dữ liệu sau khi tải lại trang vẫn còn.

Chưa chạy: kiểm tra trên thiết bị thật, các kích thước 390 và 430 px, bàn phím, giảm chuyển động, kiểm tra ảnh 404 và offline một cách có hệ thống.

## Giới hạn

Xem chi tiết ở phần cuối [DECISIONS.md](DECISIONS.md). Tóm tắt:

- Chưa có chế độ trực tuyến: đăng nhập, lưu đám mây, hàng xóm thật đều chưa cấu hình.
- Chưa có nạp tiền. Không có nút nạp giả.
- Chưa có service worker, nên chưa chạy offline khi tải lại. Có manifest để cài như ứng dụng.
- Chưa có hoạt ảnh riêng cho pet (ăn, tắm, ngủ, chớp mắt). Pet chỉ có chuyển động nhẹ bằng code.
- Chưa có âm thanh.
- Mỗi trò chơi tương tác dùng chung một cơ chế chạm vào mục tiêu, khác nhau ở tên và lời hướng dẫn.
- Vật phẩm trong atlas được cắt bằng `background-position`, chưa tách thành PNG riêng.
- Phụ kiện là mẫu chung, chưa khớp từng loài.
