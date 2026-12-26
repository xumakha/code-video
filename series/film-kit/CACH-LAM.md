# Cách làm một video đẹp, từ kịch bản tới tệp cuối

Tài liệu dạy cách nghĩ và cách tự kiểm, dùng cho mọi video. README cùng thư mục là phần kỹ thuật. Ví dụ lấy từ hai bản dựng của cùng một kịch bản, “Bí mật tòa tháp 100 tầng”: bản đầu đúng quy trình mà vẫn xấu, bản hai đạt.

## Nguyên tắc gốc

**Lệnh chạy xong chưa phải là cảnh đẹp.** Vòng làm việc của từng cảnh: viết → chụp ảnh thử → mở ảnh ra nhìn → gọi tên lỗi → sửa → chụp lại. Lặp tới khi không còn lỗi nào gọi được tên. Không xuất cả phim khi còn cảnh chưa ai nhìn. Trong bản hai, mọi cảnh đều được xem bằng ảnh thử và rất nhiều cảnh phải sửa.

## 1. Mổ kịch bản trước khi viết mã

Viết ra giấy nháp, trả lời từng câu:

1. Người xem tin gì ở giây 10, và sự thật là gì? Vật nào trong hình chứng minh sự thật đó?
2. Ai cản nhân vật ở cao trào? Nếu không có ai, thêm một lực cản ngắn.
3. Có con số, mốc thời gian, sức chứa nào mâu thuẫn không?
4. Mỗi nhân vật biết gì, vào lúc nào? Có ai thản nhiên trước điều họ phải thấy không?
5. Câu nào nghe nhầm được? “Một nút ghi âm một” nghe thành nút ghi âm. Đổi thành “Bên dưới là một nút bấm. Tầng âm một.”
6. Hình có lộ kết trước lời không? Bản đầu cho thấy hàng trăm nắp hầm sớm 10 giây, mất cú lật.

Giữ ý, nhân vật và cú kết của chủ kênh. Vá lỗ hổng bằng câu ngắn, rồi báo rõ câu nào đã thêm hoặc đổi.

## 2. Lập bảng cảnh

Mỗi câu kể một dòng. Không để trống cột nào:

| Mã | Người xem phải hiểu | Nơi, bảng màu | Hình ở mỗi mảnh chữ | Mặt, tay | Góc máy | Tiếng |
| --- | --- | --- | --- | --- | --- | --- |
| minus | Có tầng bị giấu | Cabin, cam tối | c0 tay cạy tấm sắt · c1 tấm sắt rơi · c3 nút −1 sáng đỏ | tay chạm mép tấm sắt | trung → cận nút, fov 40 → 34 | kim loại, trầm sau chữ “một” |

- Nếu cột “hình” chỉ là “nhân vật đứng nói”, nghĩ lại. Câu “bụi dày đến mức in cả dấu tay” phải thấy bàn tay để lại dấu.
- Đếm số cảnh dùng chung một góc. Quá hai lần thì đổi. Bản đầu dùng một bảng điều khiển sáu lần.
- Tô màu cột bảng màu. Phim phải đi qua nhiều vùng màu, không phải một tông suốt.
- “Đám đông” cần hàng chục người, không phải hai.

## 3. Lời kể trước, hình theo sau

- Viết câu ngắn, một ý, đủ dấu phẩy và chấm. Đọc to: hụt hơi thì tách.
- Đoạn mở nhanh vừa. Đoạn khám phá bí mật chậm nhất, lặng 0,5–0,9 giây sau mỗi tiết lộ. Đoạn hành động nhanh lại. Đoạn cảm xúc chậm và thưa chữ.
- Đo từng câu theo chữ mỗi giây. Câu nào vượt 5,7 thì rút lời hoặc hạ tốc độ, không để riêng nó gấp.
- Cho máy nghe lại từng câu và cả đoạn đã có nhạc. Khi một chữ bị nghe sai, nghe riêng giọng không nhạc để biết lỗi do giọng hay do nhạc che, rồi mới sửa đúng chỗ.
- Khóa lời xong mới xuất hình. Đổi lời là phải xuất lại các khung phía sau.
- **Giãn hay rút nhịp xong phải xem lại mọi cảnh.** Khi R55 dài thêm 22 giây, đám đông vào trễ, một cái đầu che kín máy và mặt nhân vật đi vào vùng tối, dù trước đó các cảnh ấy đều đạt. Chuyển động có điểm bắt đầu và kết thúc phải tính theo `s` của cảnh, không theo `q.t` toàn phim. `q.t` chỉ dành cho thứ lặp mãi như gió, đèn nháy.

## 4. Dựng bối cảnh theo thứ tự

1. Đặt nhân vật và máy trước. Chỉ dựng thứ máy nhìn thấy, cộng phía sau lưng nếu có cảnh quay ngược.
2. Khối lớn dẫn mắt về một điểm. Chụp thử khi mới chỉ có khối.
3. Nguồn sáng thấy được trong hình, rồi lấy mẫu gần nhất trong `looks.js`.
4. Vật liệu cho mặt phẳng lớn, chi tiết lặp có biến đổi, đồ vật kể chuyện về người sống ở đó.
5. Tiền cảnh sát mép, sương nhẹ cho nền xa.

So hai cách làm cùng một câu “người nghèo sống ở tầng một”:

- Kém: sàn xám, tường xám, biển ghi TẦNG 1, đèn trắng đều.
- Đạt: ngõ hẹp nhà tôn chồng năm tầng, quần áo phơi, dây điện chùng, nền đá ướt hắt ánh cam từ biển quảng cáo mặt trời khổng lồ ở cuối ngõ, viền lạnh sau lưng mẹ. Mẹ ngẩng nhìn, chỉ thấy lưng.

## 5. Chỉ đạo diễn xuất

Mỗi hành động có ba phần: **chuẩn bị, chạm, hệ quả**. Cho hệ quả đủ thời gian để nhìn.

```js
// Kém: đứng yên, một mặt, đạo cụ tự mở
act('hero', 0, 0, 0, 'idle', { face: 'shock' })

// Đạt: nhìn xuống, tay nâng nắp, mở có đà, mặt đổi đúng lúc thấy bên trong
const mở = back(span(s, q.c(1), q.c(1) + 0.4)); l.lid.rotation.x = -1.9 * mở
act('hero', 0.3, -0.62, 0, 'idle', { face: s > q.c(2) ? 'confused' : 'calm', head: [-0.32] })
reach(K.cast.hero, 'Left', 0.62, 1.24 + 0.34 * mở, 0.12 - 0.3 * mở)
```

Hai người trong khung: một người hành động, người kia phản ứng, lệch nhau một nhịp. Cảm xúc lớn thì bớt cử động. Mẹ đứng im trước đồng cỏ mạnh hơn mẹ nhảy lên.

## 6. Nhìn ảnh và gọi tên lỗi

| Nhìn thấy | Nguyên nhân thường gặp | Sửa |
| --- | --- | --- |
| Phẳng, bệt | `hemi`, `envi` cao, đèn chính cùng phía máy | Hạ hai số đó, đưa `key` sang bên hoặc ra sau, thêm `rim` khác màu |
| Mặt tối, nền sáng | Nguồn sáng sau lưng | Thêm `spot` riêng cho cảnh cận, chiếu 30–45° từ phía máy |
| Cháy trắng, mất chữ | `neon` hoặc bloom quá tay | `neon` dưới 2, hạ `bloom` hoặc nâng `bloomT` |
| Gắt một màu cam, xanh | Đèn màu đậm chiếu vật cùng màu | Giảm sáng đèn, đổi vật sang màu trầm, thêm viền đối màu |
| Nền đen trống sau cận mặt | Chưa dựng phía sau lưng máy | Dựng thêm vài lớp hoặc xoay góc |
| Trông như đồ chơi rỗng | Thiếu chi tiết lặp và tiền cảnh | `batch` chi tiết, thêm vật sát mép hình |
| Không biết nhìn vào đâu | Nhiều thứ sáng ngang nhau | Chỉ giữ một điểm sáng nhất, tối phần còn lại |
| Tay lơ lửng cạnh đồ vật | Điểm `reach` ngoài tầm | Dời nhân vật hoặc đồ vật, không kéo dài tay |
| Tóc, nắp hộp, bảng che mặt | Máy quá thấp hoặc chính diện | Nâng máy, lệch 20–30°, chụp cả đầu và cuối đường máy |
| Đèn hoặc trời của cảnh trước còn sót | Chỉnh đèn ngoài `scene` | Chỉ chỉnh qua `scene(tên, thay đổi)` |
| Đám đông vắng hoặc đứng sai chỗ sau khi đổi nhịp | Vị trí tính theo `q.t` | Tính theo `s`, chụp lại đầu, giữa, cuối |
| Đọc không kịp | Mảnh chữ dưới 0,38 giây | Gộp mảnh hoặc giãn lời |

## 7. Duyệt cả phim

1. `check` không báo bước tại chỗ. Xem ảnh toàn bộ cảnh, cạnh nhau, tìm hai cảnh liền giống nhau.
2. Xuất, ghép, rồi trích ảnh từ **MP4 cuối**, không phải từ trang thử. Sửa một đoạn thì xóa khung đoạn đó và xuất lại riêng.
3. Âm lượng chung khoảng −14 LUFS, đỉnh dưới −1 dBFS. Cho máy nghe lại lời trên bản đã phối.
4. Xem đầu, giữa, cuối ở tốc độ thật. Giữa phim là chỗ người xem bỏ đi: có đang dồn quá nhiều thông tin không?
5. Báo thật: đã kiểm bằng gì, chưa kiểm được gì, còn điểm nào chưa ưng.

## 8. Học tiếp sau mỗi phim

Khi chủ kênh góp ý hoặc tự phát hiện lỗi có thể lặp lại, thêm một dòng vào bảng ở mục 6 hoặc README. Có công thức sáng mới dùng tốt thì thêm vào `looks.js`. Bối cảnh hoặc hiệu ứng dùng lại được thì tách vào `scenery.js`. Không chép kịch bản hay hình trích phim vào đây.

## Theo loại video

- **Ở cái làng này:** toàn bộ tài liệu này và quy tắc nhân vật trong AGENTS.md.
- **Bạn đã phát minh ra:** áp dụng mục 1, 2, 4, 6, 7, 8 và `looks.js` làm bảng màu tham khảo. Giữ `createInvention`, giọng, nhạc, nhịp đọc và quy định không tiếng động của series.
- **Video 3D khác, cả 16:9:** dùng Film Kit với `landscape: true` trong `runFilm`. Dàn lại góc máy cho khung ngang, không cắt từ khung dọc. Giọng và nhạc theo AGENTS.md.
- **Video đồ họa 2D:** áp dụng mục 1, 2, 3, 6, 7. Một điểm nhấn mỗi lúc, nền có chiều sâu, chuyển động có chuẩn bị và hệ quả.
