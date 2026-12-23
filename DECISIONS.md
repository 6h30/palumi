# Quyết định và mặc định đã chọn

Các con số ở đây là mặc định để triển khai và thử, lấy từ brief. Chưa qua chơi thử và cân bằng. Mọi giá trị nằm trong `src/config/gameConfig.ts`.

## Luật đã triển khai

| Hạng mục | Mặc định | Ghi chú |
|---|---|---|
| Tiền khởi đầu | 100 xu, 10 kim cương | Có 6 phần hạt, bát nước, giường, khay, đồ chơi, xà phòng, bàn chải, xẻng |
| Slime khởi đầu | 90 xu, một lần | Tỷ lệ theo tính cách lấy từ brief; ba loài 100/300/500 xu |
| Nhu cầu, thức | No bụng 12 giờ, năng lượng 16 giờ, sạch sẽ và vui 48 giờ về 0 | Thang 0–100 |
| Nhu cầu, ngủ | No bụng 24 giờ; năng lượng +12,5 mỗi giờ; sạch sẽ 48 giờ | Vui không giảm khi ngủ |
| Vắng mặt | Chỉ tính biến động tối đa 24 giờ đầu | Sau đó pet nghỉ an toàn, không tăng thưởng |
| Lịch ngủ | 22:00–07:00, đổi được trong Cài đặt | Qua mốc lịch, mọi lựa chọn ngủ/thức thủ công trở về mặc định |
| Ngày game | Reset 04:00 theo múi giờ tài khoản | Lưu timestamp UTC, ghi múi giờ lúc tạo save |
| Trưởng thành | 3 ngày chăm sóc (không cần liên tiếp) | Một ngày tính khi đủ 2 nhóm: ăn, vệ sinh/tắm, chơi, ngủ |
| Kỷ niệm | Ngày chăm sóc thứ 7 | Cùng với mốc trưởng thành, khám phá, đạt cấp quan hệ |
| Quan hệ | +2 mỗi nhóm chăm sóc khác nhau, +2 mỗi lần tương tác, trần 10 điểm/pet/ngày | Cấp 0 / 30 / 100 / 250 |
| Nhiệm vụ ngày | 20 xu mỗi việc (ăn, chơi, tắm/dọn, ghé sân vườn/hàng xóm), tối đa 80 | Không nhân theo số pet |
| Nhiệm vụ tuần | 5 ngày chăm sóc trong tuần: 100 xu + 2 kim cương | Tuần bắt đầu thứ Hai |
| Mốc khó | 6 sở thích đã khám phá: 4 kim cương một lần | Đếm theo loài |
| Đổi tiền | 1 kim cương = 10 xu, một chiều | Số nguyên |
| Nồi Cơm Ấm | 30 xu mỗi 24 giờ khi trưởng thành, kho tối đa 90 | Chỉ tính một bé đầu tiên đã trưởng thành |
| Chỗ ở | 3 chỗ mở sẵn; chỗ 4, 5, 6 giá 500, 1.000, 2.000 xu | |
| Chuyển nhượng | Hoàn 40% giá gốc (bé nhỏ) hoặc 60% (đã trưởng thành), làm tròn xuống | Không chuyển bé yêu thích hoặc bé cuối cùng |
| Bữa cơ bản | +25 no bụng, hồi 30 phút, chỉ khi túi trống | Không trả xu, không tính quan hệ hay nhiệm vụ |
| Ăn | Bát hạt 5 xu, +50 no bụng; cà rốt 3 xu, +15 no bụng, +5 vui | Mỗi lần ăn đặt hẹn vệ sinh 30–90 phút |
| Vệ sinh | Tối đa một vật thể mỗi bé, trừ 15 sạch sẽ khi xuất hiện | |

## Quyết định kỹ thuật

- **Không dùng LLM.** Hội thoại viết sẵn, chọn theo loài, mood và lịch sử gần đây (12 câu).
- **Giao dịch.** Mỗi thao tác có `requestId` theo cửa sổ 1,5 giây, để nhấn đúp không thu hai lần. Đã lưu 200 mã gần nhất trong save. Thưởng nhiệm vụ và mốc có khóa riêng, nên không nhận hai lần dù tải lại.
- **Đọc lại trước khi ghi.** Mỗi thao tác đọc save mới nhất từ IndexedDB rồi mới áp dụng, nên nhiều tab ít ghi đè nhau hơn.
- **Thời gian không phụ thuộc tab đang mở.** Mỗi lần mở lại hoặc thao tác, trạng thái được tính lại theo chênh lệch timestamp.
- **Nhập save** kiểm tra cấu trúc và không chạy mã từ file. Trước khi ghi đè có xác nhận.
- **Save không chứa token hoặc khóa bí mật.**
- **Dev tools** (tiến đồng hồ, cộng xu) chỉ xuất hiện trong `npm run dev`.

## Thay đổi so với brief

- Trò chơi tương tác dùng một cơ chế chung (chạm vào mục tiêu trong 20 giây), không phải 10 microgame riêng. Tên và lời hướng dẫn khác nhau theo loài.
- Hội thoại: 10 câu mỗi loài (đủ 100), mỗi mood có ít nhất 5 câu cho từng loài. Phản hồi theo nhu cầu (ngồi cùng, làm mình cười, chơi một chút) là câu dùng chung, chưa viết riêng từng loài.
- Đồ trang trí mua được hiển thị trong kho và cửa hàng, chưa đặt tự do trong phòng.
- Hàng xóm là hai dữ liệu mẫu có nhãn rõ. Quà là sticker, tối đa một cái mỗi ngày.

## Chưa làm trong V1

- Chế độ trực tuyến: đăng nhập, lưu đám mây, hàng xóm thật, backend, schema và migration phía máy chủ. Không có khóa dịch vụ nào trong dự án.
- Nạp tiền thật, sandbox thanh toán, webhook. Bản này hiển thị "Chưa mở nạp tiền" và không có nút nạp giả.
- Service worker và chạy offline khi tải lại. Có manifest để cài như ứng dụng.
- Hoạt ảnh pet riêng (chớp mắt, ăn, tắm, ngủ) và mặt sau. Nguồn ảnh chưa có các trạng thái này.
- Âm thanh, thông báo.
- Tách 48 vật phẩm thành PNG riêng và điều chỉnh điểm chân từng loài khi ghép cảnh. Hiện dùng cắt theo ô atlas.
- Phụ kiện khớp từng loài. Hiện mọi phụ kiện mặc được cho mọi loài.
- Bồn tắm và giường trong cảnh chưa có lớp che để pet nằm trong đó.
- Kiểm thử trên điện thoại thật, bàn phím, giảm chuyển động, offline và lỗi 404 ảnh.

## Điều kiện còn thiếu để vận hành thật

1. Chọn nhà cung cấp đăng nhập và lưu đám mây, cấp khóa cho môi trường thử.
2. Quyết định bảng giá và nhà cung cấp thanh toán, rồi làm luồng sandbox trước khi chạm tiền thật.
3. Chơi thử để cân bằng nhịp kinh tế: pet 300–500 xu trong vài ngày, pet 10.000 xu trong thời gian dài hơn.
4. Bổ sung hoạt ảnh pet và kiểm tra ảnh trên nhiều màn hình.
