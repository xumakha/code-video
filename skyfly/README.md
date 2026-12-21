# Thanh máu khổng lồ · Bản con muỗi

Bản phim Three.js có 16 cảnh, dài 177 giây. Tệp MP4 dọc 720 × 1280 có phụ đề sẵn trên hình. Thư mục xuất là `~/Downloads/video 3d/thanh-mau-khong-lo-con-muoi/`. Bản 12 cảnh trước đây nằm trong dự án `skyhp` riêng.

## Dựng lại trên máy Mac

Kịch bản trong `out/skyfly/brief.txt`. Hồ sơ Anh Duy đọc phần kể và thoại của Duy. Phúc dùng mẫu giọng cục bộ `out/promise/6`. Các tệp WAV đã qua một lần tăng tốc 1,15×. Giữ các bản thu hiện tại và các tệp thay thế `alt33.wav`, `alt49.wav`, `alt51.wav` để tái tạo đúng nhịp. Nhạc nền lấy từ `~/.code-video/temporex-numbers.mp3` qua `town.mac_audio.music_bed`.

```sh
set -e
export PATH="$PWD/out/venv/bin:$PATH"
python -B -m skyfly.voices
python -B skyfly/plan.py
python -B -m skyfly.score
ffmpeg -v error -y -i out/skyfly/rough.wav -af 'loudnorm=I=-14:TP=-1.6:LRA=8' -ar 48000 out/skyfly/mix.wav
node skyfly/export.mjs sheet
node skyfly/export.mjs thumb
node skyfly/export.mjs qa
node core/render/readcheck.mjs skyfly/index.html --aspect both >out/skyfly/check.json
node skyfly/export.mjs final 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16
python -B skyfly/verify.py
```

Khi chỉnh một số cảnh, chỉ truyền số thứ tự các cảnh cần dựng lại sau `final`. Nếu chỉnh âm thanh riêng, bỏ các số để dùng lại toàn bộ phần hình. Bước cuối giải mã 5.310 khung hình, đối chiếu phụ đề với 55 câu gốc và đo âm lượng.
