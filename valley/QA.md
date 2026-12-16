# Khi bạn quá lười đi đường đèo!

Bản dọc 720 × 1280, 30 fps, 2.272 khung hình, thời lượng 75,73 giây. Dựng với Three.js và explainer-video. Nhân vật khối và cử động được dựng riêng bằng mã. Giọng tổng hợp vi-VN-NamMinhNeural ở tốc độ gốc.

- **A · Bố cục.** Đã dựng và xem ba góc thử từ trên, bên hông và chéo. Đã sửa chỗ cỏ xuyên đường.
- **B · Hình học.** Kiểm tra 273 vị trí bằng raycast, đối chiếu với cao độ nội suy. Năm chân trụ ở cao độ 4,224 / 0 / 0 / 0 / 4,224. Đã hạ phần đất sát hai mố để tránh dầm. Kiểm tra mặt cắt dọc sau khi chỉnh không còn báo đất lấn dầm. Đây là mô hình minh họa, không kiểm định chịu lực.
- **C · Chuyển động.** Chạy lại trạng thái của 2.272 khung hình. Kiểm tra trình tự dựng, làn, bước dịch chuyển, góc quay bánh trên tuyến mới và cao độ bánh trên đường cũ theo độ dốc cục bộ. Đã sửa chỗ lệch bánh. Xem số đo trong out/valley/checks.json. Chưa kiểm tra mọi va chạm giữa các tam giác.
- **D · Hình ảnh.** Đã xem 54 ảnh mẫu, chỉnh góc cận nhân vật, góc theo xe, toàn cảnh và kiểm tra thêm tám ảnh lấy từ MP4. Readcheck đạt ở 9:16 và 16:9. Bộ dò ảnh tĩnh nhạy với các cảnh góc cao ở giây 48–54 và 58–59. Đã kiểm tra riêng, thấy vạch đường, lan can xuất hiện theo đợt và xe di chuyển. Cảnh 5C giữ hình khoảng một giây sau khi lắp xong.
- **E · Xuất bản.** Đã đối chiếu 43 cụm phụ đề với bảy đoạn kịch bản. Tên phát minh chỉ có trong câu cuối. Đã giải mã video và đo âm thanh stereo 48 kHz, −14,4 LUFS, đỉnh thật −1,7 dBTP. Không nghe kiểm âm thủ công. Không xác nhận riêng sắc thái vùng miền. Không có màn tiêu đề hoặc outro.

## Dựng lại từ thư mục gốc

Giữ bản âm thanh out/valley/mix.wav, cần có ffmpeg trong PATH.

```powershell
node valley/validate.mjs
node core/render/readcheck.mjs valley/index.html --aspect both
node valley/preview.mjs full
node valley/export.mjs
```
