# Nhà tù dành cho người tốt

Phim ngắn Three.js gồm 13 cảnh, 136 giây, 30 khung hình mỗi giây. Bản xuất dọc 720 × 1280 có phụ đề tiếng Việt trực tiếp trên hình. Tệp SRT đi kèm dùng khi cần chỉnh sửa.

## Dựng lại từ thư mục gốc

Kịch bản và các bản thu lưu riêng trong `out/goodjail/`. Lệnh tạo giọng đọc dùng hồ sơ Anh Duy trên Mac và hai mẫu cục bộ `out/promise/9` (cảnh sát) và `out/promise/6` (bạn tù). Kịch bản gốc ở `out/goodjail/brief.txt`. Nhạc nền lấy từ `~/.code-video/background.mp3`. Các tệp âm thanh, mô hình và kịch bản giữ trên máy.

```sh
set -e
export PATH="$PWD/out/venv/bin:$PATH"
python -B -m goodjail.voices
python -B goodjail/plan.py
python -B -m goodjail.score
ffmpeg -v error -y -i out/goodjail/rough.wav -af 'loudnorm=I=-14:TP=-1.6:LRA=8' -ar 48000 out/goodjail/mix.wav
node goodjail/export.mjs sheet
node goodjail/export.mjs thumb
node goodjail/export.mjs qa
node core/render/readcheck.mjs goodjail/index.html --aspect both >out/goodjail/check.json
node goodjail/export.mjs final 1 2 3 4 5 6 7 8 9 10 11 12 13
python -B goodjail/verify.py
```

`plan.py` ưu tiên các bản đã duyệt mang tên `altN.wav`. Các câu 8, 31, 42 và 43 được tạo lại. Câu 8 đã rút ngắn khoảng nghỉ giữa hai tiếng “tội phạm”. Câu 23 và 24 đã cắt tiếng thừa ở đầu. Hãy giữ các bản này để dựng lại đúng nhịp. Khi sửa một vài cảnh, truyền số thứ tự cảnh cho lệnh `final`. Lệnh sẽ sử dụng lại các đoạn đã xuất khác.

Lệnh kiểm tra giải mã toàn bộ video, đối chiếu 46 câu với phụ đề, đo âm lượng và lưu ảnh kiểm tra trong `out/goodjail/`. Bốn khung hình cuối cắt đen theo kịch bản.
