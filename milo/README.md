# Con chó không bao giờ nhận nhầm chủ

Bản dọc 720 × 1280, 30 FPS, dài 113 giây. Mã Three.js dùng hệ tọa độ của dự án Code Video. Chạy lệnh từ thư mục D:/code-video. Đường dẫn xuất mặc định là D:/Downloads/video 30/milo.

## Dựng lại từ nguồn cục bộ

Giữ nguyên thư mục out/milo để dùng lại thoại, hiệu ứng và các khung hình đã dựng. Các tệp parts.txt, milo.js, home.js, phone.js và plot.js lần lượt chứa phần dựng hình dùng chung, nhân vật, bối cảnh, cuộc gọi và diễn biến câu chuyện. Chỉnh trực tiếp các tệp đó rồi chạy các lệnh dưới đây. Nếu cần phối âm lại từ các bản thoại hiện có, chạy `python milo/sound.py` trước.

```
python milo/assemble.py
node milo/qa.mjs
python milo/sheet.py
node milo/replay-test.mjs
node core/render/readcheck.mjs milo --aspect both
node milo/export.mjs
python milo/verify.py
```

## Nguồn

- Bộ khung và vật liệu nhân vật kế thừa từ dongho. Hàm makeDog trong milo.js tạo chú chó với các khớp chân, tai, hàm và đuôi. Chuyển động hàm theo biên độ âm thanh của Milo.
- Sofa và chậu cây lấy từ D:/assets/generated/inventor-toy-v1. Tệp GLB gốc được giữ nguyên.
- Giọng Tuấn Anh từ VoiceStudio. Mốc từ do Faster Whisper nhận dạng, các âm tiết của tên Milo được gộp. Giọng nhân vật dùng cùng mẫu với cao độ khác nhau.
- Nhạc TEMPOREX do người dùng cung cấp, giữ nhịp gốc và tắt trước giây 104.
- [Hiệu ứng âm thanh chó của Mixkit](https://mixkit.co/free-sound-effects/dog/) gồm Medium size angry dog bark (54), Angry and agitated dog growling (53), Aggressive medium sized dog growling (56), Horde of barking dogs (60), Annoyed big dog barking (51) và Big tired dog panting (52). Các tệp âm thanh dùng để phối nằm ở out/milo.

