# Code Video

Dự án của [xumakha](https://github.com/xumakha) để làm video giải thích bằng Three.js và Canvas. Các cảnh 3D, camera, lời đọc và phụ đề được đồng bộ theo thời gian.

## Cảnh đã dựng

| Dự án | Nội dung |
| --- | --- |
| [Đường đèo](valley-ta/) | 18 góc máy, 6 nhịp cầu, phụ đề Montserrat và giọng Tuấn Anh qua VoiceStudio cục bộ |
| [Đường đèo bản đầu](valley/) | Thuyết minh tiếng Việt bằng Edge TTS |
| [Một triệu đồng xu](penny-skyline/) | So sánh chiều cao chồng xu với thành phố |

## Chạy dự án

Cần Node.js, Chrome hoặc Edge và FFmpeg trong PATH. Các bước dựng âm thanh cần thêm Python, NumPy và SciPy.

```powershell
git clone https://github.com/xumakha/code-video.git
cd code-video
npm ci
npm run serve
```

Mở địa chỉ máy chủ in ra, sau đó vào `/valley-ta/index.html?aspect=9:16` để xem chuyển động và phụ đề. Dừng máy chủ bằng Ctrl+C.

Để xuất hình ảnh động không kèm âm thanh ở 720 × 1280, chạy

```powershell
npm run render -- valley-ta/index.html --aspect 9:16 --fps 30 --scale 0.6666666666666666
```

MP4 mặc định nằm trong **Downloads/video 3d** của tài khoản hiện tại. Dùng `--out` để chỉ định tệp khác cho CLI hoặc đặt biến môi trường `CODE_VIDEO_DIR` để thay thư mục. Dữ liệu trung gian nằm trong `out/`.

## Dựng bản có giọng Tuấn Anh

Phần này cần dự án riêng `Documents/codex-blender` với VoiceStudio và giọng `local:tuan-anh` đã cấu hình trên máy. Kho này không chứa mẫu giọng, mô hình hay thông tin đăng nhập. Chạy các lệnh sau tại thư mục gốc trên Windows.

```powershell
$python = Join-Path $HOME 'Documents/codex-blender/.venv/Scripts/python.exe'
$env:PYTHONUTF8 = '1'
& $python valley-ta/narrate.py
& $python valley-ta/align.py
python valley-ta/assemble.py
python valley-ta/music.py
node valley-ta/validate.mjs
node core/render/readcheck.mjs valley-ta/index.html --aspect both
node valley-ta/export.mjs
```

Khi đã có `out/valley-ta/mix.wav` và `valley-ta/timing.json` khớp nhau, chỉ cần chạy lại lệnh xuất cuối cùng. Tên bản hoàn chỉnh là `duong-deo-tuan-anh.mp4`.

## Nguồn và giấy phép

Phát triển từ [Explainer Video](https://github.com/doorlessai/explainer-video) của Crazy Mei theo [MIT](LICENSE). Phông Montserrat dùng [SIL Open Font License](valley-ta/OFL-Montserrat.txt).

<details>
<summary>Tài liệu và thư viện mẫu của dự án gốc</summary>
