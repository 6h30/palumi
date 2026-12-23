# Bộ hình tĩnh V1 — Nhà nhỏ của pet

## Phong cách

Nhà mô hình thủ công ấm áp, pet lông mềm và vật dụng bo tròn. Vải nỉ, khăn bông, gỗ mật ong, đất sét mờ. Ánh sáng dịu từ trên trái. Pet giữ nét ngố, bất đối xứng đã duyệt. Không thêm mắt hay mặt vào đồ dùng để tránh lẫn với pet chuối, dưa hấu, bánh xe và nồi cơm.

Bảng màu giao diện đề xuất: nền kem #F5E8D2, xanh xô thơm #8E9D79, tím nhạt #AA94B8, cam đất #CB826A, vàng bơ #EBCB79, chữ nâu đậm #493C36. Đây là mã màu đề xuất cho giao diện, không phải màu lấy mẫu chính xác từ ảnh.

## Tệp và trạng thái

| Tệp | Kích thước | Công dụng |
|---|---|---|
| 00-pet-reference-front-back.png | 1983×793 | Tham khảo 10 pet trước/sau; chưa phải sprite riêng |
| 01-living-room.png | 1024×1536 | Nền phòng khách ban ngày |
| 02-bedroom.png | 1024×1536 | Nền phòng ngủ buổi tối |
| 03-bathroom.png | 1024×1536 | Nền phòng tắm |
| 04-garden.png | 1024×1536 | Nền sân vườn, có thể dùng khi thăm hàng xóm |
| 05-furniture-atlas.png | 1254×1254 RGBA | 16 mẫu nội thất |
| 06-care-food-play-atlas.png | 1254×1254 RGBA | 16 mẫu thức ăn, chăm sóc, đồ chơi |
| 07-accessories-rewards-atlas.png | 1254×1254 RGBA | 16 mẫu phụ kiện, tiền tệ, hiệu ứng |

Ảnh được tạo bằng công cụ tạo ảnh tích hợp. Ba atlas đã kiểm tra định dạng RGBA và pixel góc trong suốt. Chưa kiểm tra toàn bộ viền ở kích thước hiển thị thực tế trong game.

## Danh mục atlas

Thứ tự mỗi hàng từ trái sang phải, hàng từ trên xuống dưới. Mỗi atlas có 4 hàng × 4 cột. Đây là bảng hình nguồn, chưa tách thành 48 tệp riêng hoặc đóng gói texture atlas có tọa độ chuẩn. Không giả định tâm và vùng trong suốt của từng vật phẩm chính xác bằng nhau; cần kiểm tra khi tách.

### 05 — Nội thất

1. Sofa xanh kẻ; ghế bành tím; bàn trà gỗ; giường pet tím.
2. Bồn tắm tím; khay vệ sinh xanh; đèn cam; tủ gỗ.
3. Thảm đan cam; thảm bông kem; chậu xương rồng; kệ sách.
4. Bệ bát ăn; bát nước; chăn vàng; rương kỷ vật.

### 06 — Thức ăn, chăm sóc và chơi

1. Bát hạt; cơm rau củ; cà rốt; quả đào.
2. Chai sữa; bánh cá; chai tắm; xà phòng.
3. Bàn chải; khăn tím; xẻng vệ sinh; phân cách điệu.
4. Bóng sọc; cuộn len; cần chơi lông vũ; sổ kỷ niệm.

### 07 — Phụ kiện và phần thưởng

1. Mũ bucket; mũ ngủ; nơ; khăn quàng.
2. Kính; túi đeo; vòng cổ sao; áo gile.
3. Xu; kim cương; slime bí ẩn; hộp quà.
4. Khung ảnh kỷ niệm; trái tim; tia lấp lánh; bong bóng.

## Cách dùng khi lập trình

- Chọn bố cục dọc trước. Nền tỷ lệ 2:3; với màn hình dài hơn phải kiểm tra crop, không tự kéo méo ảnh. Giữ vùng thao tác pet ở sàn trung tâm. Đặt chân pet quanh 75–82% chiều cao màn chơi để thử và điều chỉnh theo từng loài.
- Nền hiện tại là cảnh phẳng có nội thất vẽ sẵn, chưa có lớp tách để đổi toàn bộ đồ đạc. V1 có thể dùng cảnh cố định và đặt thêm đồ rời trên vùng sàn. Đừng đặt thêm sofa/bồn tắm đè lên món đã có trong nền.
- Khi cho pet vào bồn tắm hoặc giường, cần thêm lớp che phía trước hoặc tạo trạng thái tương tác riêng. Không thể dùng một ảnh nền phẳng để pet tự nằm đúng bên trong đồ vật.
- Atlas nội thất có thể dùng làm ảnh danh mục cửa hàng; tỷ lệ trong atlas không phải kích thước đặt trong cảnh.
- Phụ kiện là mẫu thiết kế chung, chưa có phiên bản vừa đúng từng pet. Cần điểm neo và điều chỉnh tỉ lệ/mask theo từng nhân vật.
- Nút, chữ tiếng Việt, thanh nhu cầu, hộp thoại, menu và trạng thái tương tác nên dựng bằng giao diện/code. Giữ chữ nâu đậm trên nền kem, nút tròn, màu tím/xanh dịu; không nhúng chữ vào hình raster.
- Xu và kim cương trong atlas là hình trang trí; số dư phải là văn bản động.
- Slime là vỏ bí ẩn, không cho thấy pet bên trong. Tương tác mở slime cần hoạt ảnh riêng.

## Phần chưa nằm trong bộ hình này

Đây là bộ nền và đồ vật tĩnh để duyệt phong cách, không phải toàn bộ tài nguyên phát hành đã hoàn thiện. Cần làm tiếp trước khi bàn giao bản triển khai hoàn chỉnh:

1. Tách và kiểm tra 48 vật phẩm thành từng PNG, tên định danh và vùng hiển thị.
2. Đã bổ sung 10 PNG pet riêng trong `pets/`, trạng thái đứng mặt trước, nền trong suốt; xem `pets/gallery.html` và `pets/manifest.json`. Cần hiệu chỉnh tỷ lệ và điểm đặt chân từng loài khi ghép cảnh; không giả định ảnh sinh ra có cùng đường chân. Góc sau hiện vẫn là bảng tham khảo, chưa xuất riêng.
3. Hoạt ảnh/trạng thái pet: đứng yên, chớp mắt, vui, buồn, mệt, ăn, chơi, tắm, ngủ, vệ sinh; các hiệu ứng và lớp che tương tác.
4. Thiết kế màn hình thực tế: nhận slime, nhà, chăm sóc, cảm xúc, cửa hàng, bộ sưu tập, kỷ niệm, hàng xóm và cài đặt.
5. Kiểm thử ghép pet/đồ vật trên nền với UI ở kích thước điện thoại; kiểm tra độ đọc, viền ảnh và điểm chạm.

Cá nhân hóa cấu trúc cơ thể (mắt, tai, đuôi, v.v.) để V2 như đã thống nhất. Mũ và quần áo là phụ kiện V1, không thay đổi thiết kế cơ thể pet.
