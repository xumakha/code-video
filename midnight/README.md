# Sau 12 giờ đêm

Chạy các lệnh dưới đây từ thư mục gốc của code-video trên máy Mac đã dựng phim. Phần hình dùng Three.js và WebGL. Phần âm thanh được ghép khi xuất MP4. Bản HTML dùng để xem bố cục và hoạt hình.

## Dựng lại từ dữ liệu có sẵn

```sh
source out/venv/bin/activate
node midnight/export.mjs qa
node core/render/readcheck.mjs midnight/index.html --aspect both
node midnight/export.mjs sheet
node midnight/export.mjs preview
node midnight/export.mjs final
node midnight/export.mjs thumb
```

Các đoạn hình đã render nằm ở `out/town/`. Truyền số shot để dựng lại, ví dụ `node midnight/export.mjs final 8 9 10`. Sau khi thay đổi toàn bộ phim, dùng `node midnight/export.mjs final {1..17}` trong zsh. Quá trình ghép phim luôn dùng bản phối mới nhất. Tệp cuối nằm ở thư mục mặc định của `videoPath`.

## Âm thanh

Bản thoại, giọng tham chiếu, kịch bản riêng và mô hình chỉ lưu cục bộ. Không đưa các tệp này lên Git. `out/town/brief.txt` là kịch bản người dùng đã cung cấp. `voices.py` dùng VoiceStudio và bộ đọc OmniVoice GGUF cục bộ đã cài trên máy này. Script giữ lại các câu đã thu. File alt9.wav là lần đọc thứ hai của câu trước màn hé lộ nhân vật. Nếu thu mới, kiểm tra lại thời lượng và các mốc trong `score.py`.

```sh
source out/venv/bin/activate
python midnight/voices.py
python midnight/score.py
ffmpeg -y -i out/town/sound.wav -af 'loudnorm=I=-14:TP=-1.6:LRA=8' -ar 48000 out/town/mix.wav
```

`track.json` lưu mức âm thanh theo khung hình và mốc phụ đề. Khi thay thoại, cần render lại các shot liên quan. VoiceStudio đánh dấu mô hình này dành cho sử dụng phi thương mại. Kiểm tra quyền sử dụng mô hình và giọng trước khi khai thác thương mại.
