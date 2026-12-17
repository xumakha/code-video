# Xe muốn qua sông, tàu cũng muốn qua thì sao?!

Bản 9:16 dựng trên Three.js trong ExplainerStage. Tọa độ mô hình là (ngang kênh, dọc kênh, cao độ). Hàm pt ánh xạ thành (x, z, -y). Mặt cắt thuyền nhỏ, cầu dốc đề xuất, mô hình ròng rọc và ảnh bìa có trạng thái riêng. Chuyển động nhịp, cáp, bánh và đối trọng cùng lấy hành trình từ biến lift. Mô hình chỉ dùng cho hoạt hình.

## Dựng lại

Chạy ở thư mục gốc. Dùng môi trường Python của codex-blender cho hai lệnh đầu. Các tệp thu âm lưu trong out/lift. Khi thay lời đọc, tạo lại đoạn âm thanh tương ứng và sửa nhóm phụ đề trong schedule.py.

```powershell
& ../codex-blender/.venv/Scripts/python.exe lift/narrate.py
& ../codex-blender/.venv/Scripts/python.exe lift/align.py
python lift/schedule.py
python lift/music.py
node lift/preview.mjs full block
node lift/validate.mjs
node core/render/readcheck.mjs lift/index.html --aspect both > out/lift/readcheck.log
node lift/export.mjs
```

## Kiểm tra bản dựng

- 7 cảnh, 20 góc máy, 47 đoạn phụ đề. Bản dọc H.264 và tiếng AAC stereo cùng dài 72,467 giây, 2.174 khung hình ở 30 fps.
- Xem các góc từ trên, ngang, chéo, bảng 60 ảnh thử và ảnh trích từ MP4. Đã nghe bản phối cuối. Nhạc nền thấp hơn giọng khoảng 22,8 dB RMS khi có lời.
- Đã kiểm tra thứ tự dừng xe, đóng chắn, nâng cầu, tàu đi qua, hạ cầu, mở chắn. Validator đo khe hở của mô hình, tiếp xúc bánh xe, mặt đường, đáy kênh, vị trí đối trọng và hai đầu cáp. Không phát hiện lỗi nghiêm trọng trong các phép kiểm tra đã chạy.
- Thời điểm từ “còn” ở cảnh cuối được nội suy. Chữ trong file SRT khớp toàn bộ lời thoại. Không đo chi phí sản xuất.
