# BRIEF TRIỂN KHAI GAME V1 — NHÀ NHỎ CÓ BẠN

Tên làm việc, có thể đổi sau. Ngôn ngữ mặc định: tiếng Việt. Chủ sản phẩm muốn Claude Code triển khai một game chơi được xuyên suốt, dùng bộ hình đính kèm, không dừng ở bản giao diện minh họa.

## 0. Cách đọc và quyền quyết định

- Các quyết định nền tảng ở mục 1 đã được chủ sản phẩm đồng ý qua trao đổi.
- Các con số cụ thể ở các mục sau là **mặc định triển khai được đề xuất trong brief này**, chưa qua chơi thử và cân bằng. Đặt trong cấu hình tập trung, không coi là dữ liệu kinh doanh đã kiểm chứng.
- Claude được tự xử lý lựa chọn kỹ thuật và chi tiết nhỏ để hoàn thành V1. Ghi các thay đổi có ảnh hưởng đến luật trong DECISIONS.md. Không tự mở rộng sang V2.
- Nếu workspace đã có ứng dụng, kiểm tra cấu trúc và hướng dẫn dự án trước, tận dụng nền hiện có. Không ghi đè công việc khác.
- Chỉ hỏi khi thiếu thông tin thực sự chặn công việc; thiếu khóa dịch vụ không chặn việc hoàn thiện và kiểm thử bản chạy cục bộ.

## 1. Định hướng sản phẩm đã chốt

| Hạng mục | Yêu cầu |
|---|---|
| Cảm giác cốt lõi | Pet là người bạn đồng hành, có tính cách, phản hồi cảm xúc và cùng người chơi tạo kỷ niệm. |
| Động lực dài hạn | Gắn bó với bé yêu thích, khám phá tính cách và sở thích, sưu tầm thêm pet, trang trí nhà. |
| Hình ảnh | 10 pet ngộ nghĩnh đã duyệt; nhà mô hình ấm áp, chất liệu vải/nỉ, gỗ và đất sét mờ. |
| Chăm sóc | Ăn, vệ sinh, tắm, chơi, mặc đồ và ngủ. Thiết kế cho 1–2 lần ghé/ngày, khoảng 3–5 phút/lần. |
| Tuổi thọ | Không chết vì già, đói hoặc vắng người chơi. Bỏ luật chết sau 7 ngày và trả tiền để sống lâu hơn. |
| Tăng trưởng | Trưởng thành sau 3 ngày có chăm sóc. Ngày chăm sóc thứ 7 có kỷ niệm riêng. |
| Quan hệ | Pet cơ bản cũng có thể đạt cấp tình cảm cao nhất. Không bán tình cảm bằng kim cương. |
| Tiền tệ | Xu và kim cương. Ban đầu 100 xu + 10 kim cương. V1 chỉ đổi kim cương sang xu với tỷ lệ 1:10. |
| Pet đầu | Một lượt slime 90 xu, chỉ ra pet có giá gốc 100–500 xu; tặng đồ thiết yếu và thức ăn 3 ngày. |
| Truyền kì | Có thể tạo xu giới hạn. Chưa tự tạo kim cương trong V1. |
| Cá nhân hóa | Tên, pet yêu thích, quần áo, đồ dùng trong V1. Chỉnh mắt/tai/đuôi/màu/cấu trúc cơ thể để V2. |
| Tình cảm | Hội thoại có ngữ cảnh được viết sẵn; chưa cần AI chat tự do. Không trách móc hoặc gây áp lực khi người chơi nghỉ. |

## 2. Sản phẩm phải bàn giao

Xây game web responsive ưu tiên màn hình dọc, có thể cài như PWA. Mục tiêu đầu tiên là một bản V1 chạy ổn định trên máy tính và điện thoại, lưu được tiến trình, hoàn thành toàn bộ vòng chơi.

Chọn một kiến trúc gọn nếu làm mới: TypeScript, React, công cụ build nhẹ, UI HTML/CSS cho chữ và menu, lớp ảnh 2D cho phòng/pet. Không bắt buộc 3D thật hoặc engine nặng. Ghim phiên bản khi khởi tạo và ghi lệnh chạy trong README.

Hai chế độ phải phân biệt rõ:

| Chế độ | Yêu cầu |
|---|---|
| Cục bộ, không cần tài khoản | Chơi đầy đủ phần nuôi pet, bộ sưu tập, cửa hàng, kỷ niệm, nhiệm vụ; lưu IndexedDB, có xuất/nhập save. Hàng xóm là dữ liệu mẫu được ghi nhãn rõ. Nạp tiền không thu tiền thật. |
| Trực tuyến | Có lớp tích hợp backend, schema/migration và hướng dẫn cấu hình cho đăng nhập, lưu tài khoản, hàng xóm thật. Chỉ báo đã hoạt động khi được cấu hình và kiểm thử. Không giả lập người chơi thật hoặc báo thanh toán thành công giả. |

Bản chưa có khóa dịch vụ vẫn phải chơi được ở chế độ cục bộ. Việc chạy được bản cục bộ không đồng nghĩa đã sẵn sàng vận hành nạp tiền thật hoặc mạng xã hội thật.

## 3. Luồng người chơi

1. Mở game → chọn chơi ngay cục bộ hoặc đăng nhập nếu dịch vụ có sẵn.
2. Chào mừng ngắn → nhận 100 xu, 10 kim cương, bộ vật dụng cơ bản, 6 khẩu phần thức ăn.
3. Chọn một nhóm tính cách cho slime: Tinh nghịch / Dịu dàng / Ngố đáng yêu. Hiển thị rõ tập pet và tỷ lệ.
4. Mở slime tốn 90 xu → nhận 1 pet → đặt tên → hoàn thành lần cho ăn và tương tác đầu tiên.
5. Vào nhà: thấy pet, tình trạng, lời chào, hành động chăm sóc, chuyển phòng và menu chính.
6. Check-in cảm xúc → chọn cách ở cùng → phản hồi riêng của pet.
7. Làm nhiệm vụ, nhận xu, khám phá sở thích, mua thêm pet và đồ, mở kỷ niệm.
8. Quay lại ngày sau: lời chào theo ngữ cảnh, tiến trình đã lưu và nội dung mới có thể khám phá.

Không chặn màn hình đầu bằng yêu cầu đăng ký, xin thông báo hoặc cửa sổ nạp tiền. Xin thông báo sau khi người chơi hiểu game, có quyền từ chối.

## 4. Thời gian và trạng thái

### Quy tắc ngày

- Lưu timestamp UTC; ghi múi giờ ban đầu của save/tài khoản để tính ngày, không dùng múi giờ máy chủ.
- Đặt lại nhiệm vụ theo mốc 04:00 tại múi giờ tài khoản. Hiển thị thời gian tới lượt mới. Đây là lựa chọn triển khai, không bắt người chơi thức lúc 04:00.
- Mỗi ngày hoạt động chỉ tăng trưởng 1 lần khi đã hoàn thành ít nhất 2 nhóm chăm sóc khác nhau. Trò chuyện và kiểm tra mood là lựa chọn, không bắt buộc để trưởng thành hoặc kiếm phần thưởng cơ bản.
- `activeCareDays >= 3`: trưởng thành. `activeCareDays >= 7`: mở kỷ niệm ngày 7 một lần. Không ép phải liên tiếp.
- Tuổi lịch, số ngày chăm sóc và cấp quan hệ là ba dữ liệu khác nhau.

### Nhu cầu, thang 0–100

| Chỉ số | Mặc định để thử |
|---|---|
| No bụng | Khi thức giảm 100 điểm/12 giờ; khi ngủ giảm 100 điểm/24 giờ. |
| Năng lượng | Khi thức giảm 100 điểm/16 giờ; ngủ tăng 12,5 điểm/giờ, tối đa 100. |
| Sạch sẽ | Giảm 100 điểm/48 giờ; phát sinh vệ sinh làm giảm thêm 15. |
| Vui vẻ | Giảm 100 điểm/48 giờ khi thức; không giảm khi ngủ. |

- Trạng thái hiển thị: dưới 30 cần chăm; dưới 10 rất cần chăm. Bằng 0 pet chỉ nằm nghỉ/ít chơi, không chết hay mất tài sản.
- Không dùng hoạt cảnh xỉu đáng sợ. Có thể dùng dáng nằm mệt và lời mời cho ăn nhẹ nhàng.
- Xử lý thời gian theo chênh lệch timestamp khi mở lại, không phụ thuộc vào tab phải đang chạy.
- Sau 24 giờ vắng mặt, các nhu cầu ngừng giảm và pet ở trạng thái nghỉ an toàn. Chỉ tính biến động của tối đa 24 giờ đầu vắng mặt, không tăng thưởng/điểm quan hệ tự động.
- Khi quay lại, khôi phục lịch ngủ bình thường và chào đón; không trừ cấp quan hệ.
- Chọn lịch ngủ mặc định 22:00–07:00, cho phép đổi. Có thể cho ngủ ngay hoặc đánh thức; không phạt người có lịch sinh hoạt khác.
- Pet ngủ vẫn cho phép xem shop, album, nhà chung. Chặn hành động không tương thích bằng lời giải thích ngắn, có nút đánh thức nếu phù hợp.

## 5. Hành động chăm sóc

| Hành động | Tác dụng mặc định | Điều kiện |
|---|---|---|
| Ăn khẩu phần | +50 no bụng | Trừ 1 thức ăn thực có trong túi. 6 phần khởi đầu tương đương 3 ngày nếu dùng 2 phần/ngày. |
| Ăn vặt | +15 no bụng, +5 vui | Không thay thế thưởng ngày; sở thích chỉ thêm hoạt cảnh. |
| Tắm | Sạch về 100, +5 vui | Hiệu ứng bọt 5–8 giây, không tiêu hao đồ trang trí; có xà phòng cơ bản miễn phí. |
| Dọn vệ sinh | Xóa vật thể phân, +10 sạch | 2–3 giây; mỗi pet tối đa 1 vật thể chờ dọn, không chất đống sau khi vắng mặt. |
| Chơi | +20 vui, -5 năng lượng | 20–40 giây; mỗi loài có nét riêng, có thể chơi lại không nhận xu vô hạn. |
| Vuốt ve | Phản ứng ngắn | Có giới hạn điểm quan hệ theo ngày, không khóa việc vuốt ve. |
| Ngủ | Hồi năng lượng theo thời gian | Hiển thị trạng thái, thời gian ước tính tới đầy; không bắt xem đếm ngược. |
| Thay đồ | Áp dụng phụ kiện đã sở hữu | Xem trước, mặc, tháo; không phá nhận diện loài. |

Sau mỗi lần ăn, hẹn một lần đi vệ sinh sau 30–90 phút; nếu đã có một vật thể hoặc một lượt chờ thì không tạo thêm. Trạng thái phải nhất quán sau khi mở lại game.

Túi trống luôn có lựa chọn bữa cơ bản miễn phí +25 no bụng, hồi 30 phút, không bán hoặc tích trữ. Cứu đói không trả xu/điểm quan hệ và không được dùng để lặp kiếm thưởng. Khi tất cả pet cùng cần ăn, cho phép chăm theo nhóm, xử lý từng khoản tiêu hao rõ ràng.

## 6. 10 pet và giá trị riêng

Tên dưới đây là tên loài/tên gợi ý, người chơi có thể đổi tên từng bé. Số lượng trong bộ sưu tập tính theo loài; dữ liệu mỗi cá thể dùng ID riêng.

| ID ảnh | Loài / tên gợi ý | Giá xu | Nhóm | Tính cách và hoạt động riêng |
|---|---|---:|---|---|
| 01-rabbit | Thỏ Đào | 100 | Cơ bản | Hơi lười, hài khô; nhảy bắt cà rốt giả trong trò chạm nhịp. |
| 02-teal-cat | Mèo Bông | 300 | Cơ bản | Tò mò, ít lời; dùng đuôi chạm đồ chơi, đoán đồ sau hộp. |
| 03-striped-cat | Mèo Sọc | 500 | Cơ bản | Ngơ ngác, tỉnh bơ; trò tìm hình khác nhau rất ngắn. |
| 04-bear | Gấu Mầm | 1.000 | Hiếm | Nhút nhát, dịu dàng; ngồi thở cùng người chơi với vòng tròn lên xuống. |
| 05-penguin | Chim Bơ | 1.500 | Hiếm | Vụng về, nhiệt tình; trượt bắt ngôi sao, không game over nặng nề. |
| 06-axolotl | Kỳ Giông Mây | 2.000 | Hiếm | Vui vẻ, mơ màng; chạm bong bóng theo màu. |
| 07-banana | Chuối Chu | 3.000 | Đặc biệt | Hài hước, hay trượt; bắt chuối giữ thăng bằng bằng vài thao tác. |
| 08-watermelon | Dưa Tròn | 4.000 | Đặc biệt | Điềm tĩnh, nói ít; lăn chậm qua đường vẽ đơn giản. |
| 09-wheel | Bánh Xe Lăn | 6.000 | Đặc biệt | Hiếu động; lăn nhặt vật trong màn 30 giây. |
| 10-rice-cooker | Nồi Cơm Ấm | 10.000 | Truyền kì | Ấm áp, hơi buồn ngủ; xếp nguyên liệu nấu bữa ăn bằng kéo thả. |

Các trò trên là microgame/hoạt động ngắn, không phải 10 game lớn. Làm bằng bộ tương tác đơn giản dùng chung và nội dung riêng; có điều khiển chạm lẫn chuột, tùy chọn giảm chuyển động. Hoạt động thở chỉ để thư giãn, không tuyên bố tác dụng điều trị.

Mỗi loài có ít nhất 2 sở thích được khám phá qua đồ ăn/đồ chơi; lưu khám phá, có hoạt cảnh riêng và album. Không dùng sở thích làm điều kiện sinh tồn hoặc khóa hội thoại.

## 7. Slime đầu tiên và nhận thêm pet

Mặc định tỷ lệ, hiển thị trước khi mở:

| Lựa chọn tính cách | Thỏ 100 xu | Mèo xanh 300 xu | Mèo sọc 500 xu |
|---|---:|---:|---:|
| Tinh nghịch | 30% | 50% | 20% |
| Dịu dàng | 60% | 30% | 10% |
| Ngố đáng yêu | 20% | 30% | 50% |

Đây là xu hướng của lượt chọn, không thay đổi tính cách cố định của loài. Nói rõ cả ba lựa chọn đều có thể ra cả ba pet. Lưu kết quả và trừ xu như một giao dịch không lặp; tải lại không mở lại.

V1 chỉ có **một lượt slime khởi đầu**. Các pet sau mua trực tiếp bằng xu với ảnh, giá và tính cách công khai. Không thêm gacha kim cương. Có thể sở hữu cá thể cùng loài, nhưng số chỗ ở và chi phí phải được kiểm tra trước mua.

## 8. Kinh tế thử nghiệm

### Tài nguyên và nhiệm vụ

- Ban đầu: 100 xu, 10 kim cương; slime trừ 90 xu còn 10 xu. Tặng bát ăn, nước, giường, đồ chơi và vật dụng vệ sinh thiết yếu; không buộc mua mới để chơi.
- Thức ăn tiêu chuẩn: 5 xu/phần, 2 phần/ngày cho 1 pet nếu không dùng bữa dự phòng. Giá đồ ăn/đồ dùng để trong catalog cấu hình.
- Nhiệm vụ ngày tài khoản: hoàn thành một lần cho ăn +20 xu; chơi với một pet +20; tắm hoặc dọn vệ sinh +20; ghé sân vườn hoặc thăm hàng xóm +20. Tổng tối đa 80 xu/ngày. Có thể làm trong một lần ghé, không nhân lên theo số pet.
- Lời mời check-in cảm xúc luôn tùy chọn, không trả xu cho mức buồn, không yêu cầu viết chuyện riêng để nhận thưởng.
- Đạt 5 ngày chăm sóc trong tuần, không cần liên tiếp: 100 xu + 2 kim cương, nhận một lần/tuần.
- Nhiệm vụ khó: ví dụ khám phá 6 sở thích hoặc chăm sóc 3 loài đạt trưởng thành, thưởng 3–5 kim cương một lần theo mốc; ghi rõ tiêu chí và không tái nhận.
- Microgame chỉ đóng góp nhiệm vụ ngày, không là nguồn xu vô hạn.
- Đổi tiền: số nguyên kim cương >=1, 1 kim cương → 10 xu. Hiển thị số dư trước/sau; không đổi ngược trong V1.

Với 1 pet và thu đủ 80 xu/ngày, chi khoảng 10 xu thức ăn, còn khoảng 70 xu trước chi tiêu khác. Đây là đường cơ sở để kiểm thử: pet 300–500 xu là mục tiêu vài ngày, pet 10.000 xu là mục tiêu dài hạn hơn nhiều; phải đánh giá nhịp này trước phát hành, không mặc định đã hấp dẫn. Không khóa mọi nội dung mới sau việc mua pet đắt.

### Truyền kì

- Nồi Cơm Ấm trưởng thành tạo 30 xu mỗi chu kỳ 24 giờ.
- Chỉ tính một cá thể truyền kì làm nguồn thu trên tài khoản; nuôi nhiều không nhân sản lượng.
- Kho tích tối đa 90 xu, ngừng khi đầy; cho thu cả trong một lần ghé. Không vượt giới hạn bằng đổi pet đồng hành, bán/mua lại hoặc tải lại.
- Pet truyền kì mới không được tính sản lượng lùi trước lúc sở hữu/trưởng thành. Sinh xu không làm tăng quan hệ.
- Chưa sản xuất kim cương trong V1.

### Chỗ ở và chuyển nhượng

- Mở đầu 3 chỗ; mở thêm chỗ 4 giá 500 xu, chỗ 5 giá 1.000, chỗ 6 giá 2.000. Đây là mặc định thử, không đòi sở hữu cả 10 cùng lúc để hoàn thành bộ sưu tập.
- Một pet đồng hành đang chọn; pet khác sống ở nhà chung và có thể chăm nhóm, mỗi bé có nhu cầu riêng. Đổi pet đồng hành không đặt lại đồng hồ hay thưởng.
- Tìm nhà mới qua hệ thống: pet nhỏ nhận 40% giá gốc, trưởng thành nhận 60%, làm tròn xuống. Không phụ thuộc vào số xu từng trả khuyến mại.
- Không chuyển nhượng bé cuối cùng. Bé yêu thích phải bỏ đánh dấu rồi xác nhận riêng. Hộp xác nhận hiển thị ảnh, tên và số xu nhận; không thu kim cương để hủy.
- Đồ mặc được tháo về túi; đồ nội thất vẫn thuộc tài khoản. Kỷ niệm và dấu đã gặp loài vẫn được giữ; không có nút mua lại chính cá thể đã chuyển nhượng trong V1.
- Không có chợ người chơi, đấu giá, lai giống hoặc mua-nuôi-bán sinh lời chắc chắn trong V1.

## 9. Quan hệ và cảm xúc — phần quan trọng nhất

### Cấp quan hệ mỗi cá thể

| Cấp | Điểm tích lũy | Mở nội dung |
|---|---:|---|
| Mới quen | 0 | Lời chào, chăm sóc cơ bản. |
| Quen thuộc | 30 | Phản ứng riêng với sở thích. |
| Thân thiết | 100 | Quà kỷ niệm, chuyện riêng ngắn. |
| Tri kỷ | 250 | Hoạt cảnh chào đón riêng, kỷ niệm quan trọng. |

- Mặc định +2 cho mỗi nhóm chăm sóc khác nhau/ngày, +2 cho tương tác cùng pet; tối đa 10 điểm/pet/ngày.
- Click liên tục, hết rồi cho ăn thêm, đổi qua lại pet hoặc mua đồ không bỏ qua giới hạn. Các pet có cùng trần và ngưỡng, bất kể độ hiếm.
- Quan hệ không giảm khi nghỉ chơi, không đổi thành tiền và không mua bằng kim cương.

### Cuộc gặp cảm xúc

1. Pet chào theo giờ/lần quay lại/lịch sử gặp nhau, không nói người chơi bỏ rơi mình.
2. Hỏi ngắn, có nút bỏ qua: Vui / Bình thường / Buồn / Mệt / Lo.
3. Chọn nhu cầu: Ngồi cùng / Làm mình cười / Chơi một chút.
4. Pet phản hồi bằng câu phù hợp tính cách và hành động ngắn. Không tự suy đoán chẩn đoán hoặc ép chia sẻ.
5. Một số mốc tạo kỷ niệm, không tạo liên tục làm ngập album.

V1 dùng engine hội thoại có điều kiện, không gọi LLM. Lưu ID câu, điều kiện và lịch sử gần đây để tránh lặp ngay; nếu hết câu phù hợp thì cho phép quay vòng có kiểm soát.

Yêu cầu nội dung khi bàn giao: **10 câu đặc trưng mỗi loài, tổng 100 câu**, cộng phản hồi chung theo mood và ít nhất 5 phản hồi riêng theo mood cho mỗi loài. Có lời chào ban đầu, trở lại sau nghỉ, lúc ngủ, đói, vừa trưởng thành và khi mở kỷ niệm. Đặt toàn bộ trong dữ liệu tiếng Việt, không rải string trong UI.

Ví dụ cùng tình huống mệt:

- Mèo Sọc: “Ừm… hôm nay mình cho phép hai đứa cùng lười.”
- Nồi Cơm Ấm: “Ngồi đây nghỉ một chút nhé. Mình giữ chỗ ấm cho bạn.”
- Chuối Chu: “Mình vừa trượt một cái. Bạn có muốn chấm điểm pha đó không?”

Không viết câu gây tội lỗi, độc quyền tình cảm, dọa bỏ đi hoặc nói chỉ pet mới hiểu người chơi. Cảm giác là một người bạn ấm áp, có chút hài hước; không thay thế quan hệ ngoài đời.

### Trí nhớ và quyền riêng tư

- Mặc định lưu tên gọi, tên pet, ngày gặp, sở thích đã khám phá và các mốc quan hệ.
- Lưu lịch sử cảm xúc là tùy chọn riêng, mặc định tắt. Khi tắt chỉ dùng lựa chọn hiện tại trong phiên; không đưa mood vào log/analytics hoặc xuất save.
- Có nút xem/xóa lịch sử cảm xúc; việc xóa không làm mất pet hay cấp quan hệ. Chưa cần ô nhật ký tự do trong V1.

## 10. Màn hình và hành vi bắt buộc

| Màn hình | Nội dung và thao tác |
|---|---|
| Chào mừng / nhận slime | Quà ban đầu, lựa chọn tính cách, tỷ lệ, mở slime, đặt tên; chịu tải lại an toàn. |
| Nhà | Pet lớn rõ, lời chào, 4 chỉ số, số dư, nút tương tác chính và đổi phòng. |
| Ăn | Túi thức ăn, số lượng, giá, cho ăn, thiếu thức ăn, bữa dự phòng. |
| Tắm / vệ sinh | Phòng tắm, cọ/bọt/khăn, dọn vật thể, phản hồi rõ sau thao tác. |
| Ngủ | Lịch ngủ, ngủ ngay/đánh thức, hồi năng lượng, vẫn mở menu được. |
| Chơi | Chọn hoạt động loài, hướng dẫn 1 câu, hoàn thành/quay lại, phản hồi và giới hạn thưởng. |
| Ở cùng / cảm xúc | Check-in tùy chọn, 3 cách ở cùng, phản hồi có ngữ cảnh và bỏ qua. |
| Nhà chung | Pet sở hữu, chỉ số, chọn đồng hành, chăm nhóm, mở chỗ ở. |
| Bộ sưu tập | 10 loài, đã gặp/chưa gặp, mô tả, độ hiếm và sở thích; ảnh bóng chưa gặp. |
| Cửa hàng | Pet mua trực tiếp; thức ăn, nội thất, trang phục; số dư, đã sở hữu, thiếu tiền/chỗ. |
| Tủ đồ / trang trí | Xem trước, mặc/tháo, vị trí đặt đồ được cho phép, lưu và khôi phục. |
| Kỷ niệm | Album theo cá thể và thời gian, mốc gặp/trưởng thành/tuần đầu/quan hệ/sở thích. |
| Nhiệm vụ | Ngày, tuần, mốc khó; tiến độ, phần thưởng, nhận một lần. |
| Hàng xóm | Bản mẫu ghi nhãn hoặc dữ liệu thật; gửi lời chào có sẵn, ghé chơi, tối đa 1 quà nhỏ/ngày/tài khoản. |
| Cài đặt | Âm thanh, giảm chuyển động, giờ ngủ, thông báo, mood history, xuất/nhập save, xóa dữ liệu có xác nhận. |

Nếu thêm quà hàng xóm: chỉ là sticker trang trí không bán/đổi xu; không làm nguồn tiền phụ vô hạn. Không cần chat tự do, nhắn tin riêng, bảng xếp hạng hoặc feed công khai trong V1.

Mọi nút phải có tác dụng hoặc có lý do rõ khi chưa khả dụng. Cần đủ trạng thái thiếu xu, túi trống, nhà đầy, dữ liệu đang tải/lỗi, mất mạng và nhận thưởng rồi. Không để các menu chỉ là tranh tĩnh.

## 11. Hình ảnh có sẵn và cách sử dụng

Đọc `art/README.md`, `art/pets/README.md`, `art/pets/manifest.json` và xem ảnh trước khi triển khai.

| Nhóm | Tài nguyên thực tế |
|---|---|
| Pet | 10 PNG riêng nền trong suốt, 1254×1254, trạng thái đứng mặt trước trong `art/pets/`. |
| Tham khảo | Bảng 10 pet trước/sau trong `art/00-pet-reference-front-back.png`. |
| Nền | 4 nền dọc 1024×1536: living-room, bedroom, bathroom, garden. |
| Nội thất | Atlas 4×4 với 16 mẫu; thứ tự và tên ở README. |
| Chăm sóc / chơi / ăn | Atlas 4×4 với 16 mẫu. |
| Phụ kiện / phần thưởng | Atlas 4×4 với 16 mẫu. |

**Sửa mèo xanh:** `art/pets/02-teal-cat.png` trong gói này là bản mới, đuôi sọc liền mạch cuộn nhẹ ở chóp. Bảng 10 pet và một số mô tả cũ còn đuôi xoắn vòng lớn; ưu tiên PNG riêng đã sửa, không phục hồi chi tiết lỗi. Phần sửa đuôi được tạo bằng công cụ tạo ảnh tích hợp.

### Xử lý tài nguyên khi triển khai

- Tách 48 ô vật phẩm thành PNG riêng bằng xử lý ảnh xác định, giữ kênh alpha, kiểm tra viền và khoảng cách; chủ sản phẩm cho phép Claude thực hiện bước kỹ thuật này theo brief. Không tạo lại thiết kế nếu chỉ cần tách/căn ảnh.
- Atlas không phải lưới đóng gói chính xác tuyệt đối: đo vùng hiển thị, tránh cắt sát hoặc cắt sang vật kế bên. Đặt tên ổn định và ghi manifest ánh xạ.
- Nền đã có nội thất cố định vẽ sẵn. V1 chỉ thêm/thay đồ trong vùng đặt cho phép; không hứa người chơi thay sofa cố định bằng cách chồng một sofa mới lên nó.
- Ghép thử từng pet trên 4 nền; tính điểm chân theo phần hữu hình, giữ tỷ lệ, không kéo dãn mèo dài hoặc dưa tròn. Thêm bóng mềm bằng code để pet đứng trên sàn.
- Khi vào giường/bồn tắm, cần lớp che hợp lý hoặc một chế độ tương tác riêng trên panel. Không để pet nổi trước mặt bồn rồi gọi là đang ngâm trong bồn.
- Trang phục là hình mẫu, chưa khớp từng loài. Tạo điểm neo phụ kiện theo cá thể/loài và preview; loại không tương thích hiển thị rõ trước mua, không bán món không mặc được cho pet hiện tại mà không giải thích.
- Mặt sau riêng, các biểu cảm và hoạt ảnh theo khung hình **chưa được cung cấp**. Không báo chúng đã tồn tại.
- V1 có thể tạo phản hồi bằng chuyển động 2D tinh tế: nhún, nghiêng, hơi thở, tim, bọt, Z khi ngủ và lời thoại. Phân biệt rõ đây là chuyển động ảnh tĩnh. Nếu không có sprite chớp mắt/biểu cảm, không tự vẽ khuôn mặt mới đè sai ảnh; dùng tư thế và hiệu ứng phù hợp.
- Không đổi pet thành thú bông baby đại trà; chỉ thỏ và chim cánh cụt có răng hô. Mèo tím sọc thay cún, không thêm lại cún.

### Giao diện

Nền kem `#F5E8D2`, xanh `#8E9D79`, tím `#AA94B8`, cam đất `#CB826A`, vàng bơ `#EBCB79`, chữ nâu `#493C36`. Mã là token đề xuất cho UI. Menu và chữ dựng bằng code để sắc nét; font hỗ trợ đầy đủ tiếng Việt. Nút bo tròn, ít lớp, pet là trọng tâm. Các hành động chính có nhãn chữ, không chỉ icon.

Ưu tiên thử ở bề rộng 360, 390, 430 px và desktop. Tối thiểu vùng chạm 44×44 px. Hỗ trợ bàn phím cho menu và form, trạng thái focus, tương phản dễ đọc, giảm chuyển động. Dùng tiếng Việt tự nhiên, không đưa chi tiết kỹ thuật vào màn hình người chơi.

## 12. Lưu dữ liệu và kiến trúc

Tách logic game khỏi component và hiệu ứng. Tất cả giá, phần thưởng, tỷ lệ, thời gian, catalog và nội dung hội thoại ở cấu hình có phiên bản.

Các thực thể tối thiểu:

- Profile: ID, tên, múi giờ, thời điểm bắt đầu, trạng thái onboarding.
- Wallet / Ledger: số dư và giao dịch, lý do, khóa chống lặp, timestamp.
- PetDefinition: loài, giá, nhóm hiếm, ảnh, tính cách, sở thích, hoạt động.
- PetInstance: ID cá thể, tên, chủ sở hữu, timestamps, chỉ số, lịch ngủ, số ngày chăm, quan hệ, đồ mặc, đồng hành/yêu thích, tình trạng chuyển nhượng.
- Inventory / ItemDefinition: vật phẩm, số lượng, loại tiêu hao/đồ bền, điều kiện tương thích.
- RoomLayout: phòng, các vị trí đặt thêm, đồ đang đặt.
- QuestProgress / RewardClaim: kỳ ngày/tuần, tiến độ và đã nhận.
- Memory / Discovery: cá thể, loại mốc, ID nội dung, thời gian.
- DialogueHistory: ID các câu vừa dùng, không lưu mood khi chưa được phép.
- Settings / SaveMetadata: version, lịch, lựa chọn riêng tư, schema migration.
- Online-only: friend relation, public home snapshot, visit/gift records.

Yêu cầu kỹ thuật:

- Giao dịch mua/đổi/nhận thưởng/onboarding chống double-click, reload và nhiều tab; giao dịch thất bại không trừ tiền mà thiếu vật phẩm.
- Backend trực tuyến xác thực quyền sở hữu; số dư, kết quả slime, cooldown và giới hạn thưởng do máy chủ kiểm tra. Không tin giá/giờ do trình duyệt gửi.
- Cục bộ có giới hạn chống lặp hợp lý nhưng không tuyên bố chống sửa save tuyệt đối. Không cho import save cục bộ vào tài khoản có tiền thật để tạo số dư.
- Save có version và migration. Xuất save không chứa token/khóa bí mật. Import xác thực cấu trúc, không chạy mã từ file; cho xem trước và xác nhận trước ghi đè.
- Nạp ảnh lazy-load, có bản tối ưu cho màn chơi và ảnh gốc giữ làm nguồn, không tải tất cả ảnh gốc ngay màn đầu.
- Cho phép dùng lại các nhu cầu/bộ điều khiển microgame và component chung; không dựng một hệ thống quá lớn cho V1.

## 13. Tiền thật và dịch vụ ngoài

Nạp tiền là hướng kinh doanh dự kiến, chưa có bảng giá tiền thật, nhà cung cấp thanh toán hoặc khóa dịch vụ được chốt.

- Hoàn thiện adapter và UI hợp lý. Bản cục bộ dùng màn “Chưa mở nạp tiền”; công cụ cộng số dư chỉ ở dev/test, không nút nạp giả ở bản phát hành.
- Nếu thực hiện luồng thanh toán sandbox, ghi nhãn sandbox, tạo đơn phía máy chủ, xác minh webhook và khóa chống cộng tiền hai lần. Chỉ đánh dấu thanh toán thật sẵn sàng sau khi cấu hình và kiểm thử dịch vụ thật.
- Không tự đặt mức tiền VND thành luật đã được duyệt. Không yêu cầu người dùng gửi khóa vào chat.
- Tương tự với đăng nhập, lưu đám mây, thông báo nền và hàng xóm: báo chính xác trạng thái cục bộ/demo/online. Không dùng dữ liệu giả để tuyên bố kết nối thành công.

## 14. Thứ tự triển khai

1. Kiểm kê tài nguyên, chuẩn hóa tên, tách atlas, ghép pet lên nền; xác định asset còn thiếu.
2. Game state, lưu/khôi phục, thời gian, wallet và onboarding chống lặp.
3. Chăm sóc, lịch ngủ, phản hồi hoạt ảnh nhẹ và nhà chung.
4. Tính cách, hội thoại, mood tùy chọn, quan hệ, sở thích và kỷ niệm.
5. Catalog, mua bán, đồ mặc, trang trí, nhiệm vụ và pet truyền kì.
6. Các microgame, hàng xóm mẫu rồi adapter online nếu có cấu hình.
7. UI responsive, âm thanh có bật/tắt, offline/PWA và tối ưu ảnh.
8. Kiểm thử hoàn chỉnh, sửa lỗi, tài liệu và báo cáo giới hạn vận hành.

Không dừng sau bước dựng giao diện. Sau mỗi phần phải chạy được và lưu được. Nếu thiếu dịch vụ ngoài, hoàn thành phần độc lập và ghi rõ yêu cầu cấu hình còn lại.

## 15. Tiêu chí nghiệm thu

### Luật và dữ liệu

- Tạo save mới đúng 100 xu + 10 kim cương. Mở slime chỉ trừ 90 xu một lần, kết quả thuộc 3 loài 100–500 xu; reload giữ kết quả.
- Sau lần đầu còn 10 xu, 10 kim cương và có đủ đồ thiết yếu + 6 phần ăn. Hướng dẫn ăn đầu tiên trừ đúng 1 phần.
- Đổi 1 kim cương cộng đúng 10 xu; không có đổi ngược. Mua khi thiếu tiền/chỗ không làm thay đổi số dư.
- Không nhận thưởng hai lần khi double-click, tải lại hoặc mở hai tab. Không tăng trưởng hai lần trong cùng ngày game.
- Kiểm thử 12 giờ, 24 giờ, 7 ngày offline và lịch ngủ qua nửa đêm; không có chỉ số âm, chết pet hay cộng thu nhập vô hạn.
- Ngày chăm thứ 3 trưởng thành; ngày thứ 7 có kỷ niệm một lần. Nghỉ một ngày không xóa tiến trình.
- Mỗi cá thể có nhu cầu/quan hệ riêng; đổi đồng hành không đặt lại các giới hạn.
- Chuyển nhượng đúng 40%/60%, trả phụ kiện, không bán pet cuối; lịch sử loài và kỷ niệm còn lại.
- Nồi cơm chỉ tạo xu khi trưởng thành, 30/24 giờ, trần 90, giới hạn nguồn thu toàn tài khoản.

### Cảm xúc và trải nghiệm

- 10 loài đủ 100 câu đặc trưng; các mood có phản hồi, có bỏ qua và không bị mất thưởng chăm sóc.
- Câu thoại có khác biệt tính cách, không lặp ngay cùng một câu khi còn lựa chọn phù hợp.
- Tắt lưu mood không ghi mood vào save lâu dài/analytics; xóa mood không xóa quan hệ hoặc pet.
- Người chơi nghỉ nhiều ngày nhận lời chào ấm áp, không bị đe dọa, thu phí cứu pet hoặc mất cấp.
- Tất cả 10 pet hiển thị toàn thân đúng tỷ lệ, đuôi mèo xanh dùng bản sửa, chữ tiếng Việt không lỗi, không che nút ở màn nhỏ.
- Đồ mặc vừa pet hoặc báo tương thích trước mua. Tắm/ngủ có phản hồi nhìn thấy được, không chỉ thay số.

### Chất lượng triển khai

- Có kiểm thử logic thời gian, giao dịch, rewards, growth và save migration bằng đồng hồ giả; không phải chờ 3 ngày thật.
- Có kiểm thử luồng mở game → slime → ăn → chơi → mua → lưu → mở lại, và luồng offline dài.
- Kiểm thử build, lỗi console, responsive, assets 404, offline và bàn phím. Báo chính xác những gì đã chạy, không ghi pass khi chưa chạy.
- Tạo công cụ thời gian/số dư test chỉ trong dev, không lộ ở production build.
- Online/payment chỉ coi là hoàn tất nếu có cấu hình và bằng chứng thử luồng tương ứng. Các luồng còn demo ghi rõ.

## 16. Tệp cuối Claude cần bàn giao

1. Mã nguồn ứng dụng và toàn bộ tài nguyên đã chuẩn hóa.
2. README với lệnh cài, chạy dev, build, test và cấu hình.
3. `.env.example` không chứa bí mật; schema/migrations và adapter online nếu triển khai.
4. Catalog pet/items, cấu hình cân bằng và dữ liệu hội thoại tách riêng.
5. Báo cáo kiểm thử, ảnh chụp các màn chính và danh sách giới hạn thật.
6. DECISIONS.md nêu mặc định đã chọn, thay đổi luật nếu có, và điều kiện còn thiếu để vận hành thật.

## 17. Ngoài phạm vi V1

Chỉnh cấu trúc pet từ mắt/tai/đuôi/màu, sinh pet tùy biến, lai giống, AI chat tự do, giọng nói AI, 3D tự do, chợ mua bán người chơi, chat xã hội tự do, tính năng trị liệu, tiền mã hóa và kim cương tự sinh vô hạn. Không đưa thêm các phần này trong lúc hoàn thiện vòng chơi V1.
