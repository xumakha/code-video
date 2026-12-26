# Film Kit: dựng phim 3D đẹp và đều tay

Đọc [cách làm](CACH-LAM.md) trước để biết quy trình và cách tự duyệt. Trang này là phần kỹ thuật.

Bộ này rút ra từ R55 “Bí mật tòa tháp 100 tầng” bản 2. Dùng cho mọi tập “Ở cái làng này” và video 3D mới, dù agent nào dựng. Phim ngang đặt `landscape: true` trong `runFilm`. Phần ánh sáng, hậu kỳ, máy quay, diễn viên, đám đông, phụ đề đã làm sẵn. Việc của bạn là kịch bản, bối cảnh riêng và dàn cảnh.

| Tệp | Dùng để |
| --- | --- |
| `kit.js` | Khung dựng: 8 đèn cố định, GTAO, bloom, chỉnh màu, khối, chữ, diễn viên, đám đông, máy quay |
| `looks.js` | 14 công thức ánh sáng theo nơi và cảm xúc, `look('controlRoom')` |
| `scenery.js` | Cỏ đung đưa, địa hình, mặt trời, núi nhiều lớp |
| `film.js` | Chạy phim từ timeline, khớp miệng, phụ đề, ảnh bìa |
| `narration.py`, `words.py` | Thu lời, mốc từng chữ, nghỉ ở dấu câu, xuất timeline |
| `render.mjs` | Ảnh thử, kiểm bước chân, xuất khung, ghép MP4 |
| `starter/` | Phim mẫu 4 cảnh chạy được. **Đọc hết trước khi dựng, rồi sao chép** |

## Các bước

```sh
cp -R series/film-kit/starter episodes/<slug>       # rồi đổi timeline trong index.html thành /out/<slug>/timeline.json
PYTHONPATH=. out/venv/bin/python series/film-kit/narration.py record episodes/<slug>
uvx --from mlx-whisper python series/film-kit/words.py episodes/<slug>
PYTHONPATH=. out/venv/bin/python series/film-kit/narration.py time episodes/<slug>
node series/film-kit/render.mjs still episodes/<slug> all .12,.5,.9      # MỞ sheet1.jpg, sheet2.jpg... ra xem
node series/film-kit/render.mjs check episodes/<slug>
node series/film-kit/render.mjs film episodes/<slug>                     # xóa out/<slug>/frames nếu lời hoặc hình đã đổi
node series/film-kit/render.mjs encode episodes/<slug> out/<slug>/mix.wav "$CODE_VIDEO_DIR/ten-phim.mp4"
```

`out/<slug>/mix.wav` là `voice.wav` đã phối nhạc (`town.mac_audio.music_bed`, `series.village_music.mix_intro`) và tiếng động đặt theo mốc phụ đề. Máy 8 GB chạy tối đa hai lệnh `film` cùng lúc, chia theo khoảng khung. `starter/` có timeline sẵn nên chạy thử được ngay, không cần giọng: `node series/film-kit/render.mjs still series/film-kit/starter all`.

## Ánh sáng

1. Mỗi cảnh cần một **nguồn sáng nhìn thấy được** trong hình (biển quảng cáo, bóng đèn, cửa sổ, màn hình, mặt trời). Đèn chính `key` chiếu từ đúng phía nguồn đó.
2. **Đối màu:** nguồn chính ấm thì viền `rim` lạnh, và ngược lại. Viền chiếu từ phía đối diện để tách người khỏi nền.
3. **Để bóng tối có chỗ:** cảnh đêm hoặc trong nhà giữ `hemi` 0,6–0,95 và `envi` 0,12–0,25. Ban ngày `hemi` khoảng 1, `key` 3–4, `envi` 0,5. Nâng cả hai cùng lúc sẽ ra hình phẳng, bệt.
4. `fog` lấy theo màu nền, độ dày 0,02–0,035 trong nhà, 0,004–0,008 ngoài trời.
5. Vật phát sáng dùng `neon(màu, 1.2–2.4)` kèm `halo`. Trên 2,5 dễ cháy trắng mất chữ.
6. Cận mặt trong bối cảnh tối cần **thêm đèn riêng cho mặt**: `scene('alley', { key: {...}, spot: {...} })`. Mặt phải sáng hơn nền. Bản sửa chỉ có hiệu lực trong cảnh đó.
7. Chỉ chỉnh đèn qua `scene(tên, thay đổi)` hoặc `K.lights`. `K.lights` đặt lại toàn bộ đèn mỗi khung nên không rò sang cảnh sau. Không tạo thêm đèn trong bối cảnh, làm vậy mỗi lần đổi cảnh phải dịch lại shader.
8. Cho ánh sáng kể chuyện: tầng nghèo cam tối, phòng bí mật xanh lạnh, tự do là nắng thật. Hai cảnh liền nhau ở hai nơi khác nhau phải khác bảng màu.

## Bối cảnh

- **Năm lớp:** vật tiền cảnh sát mép hình, nhân vật, khối lớn hai bên dẫn mắt, điểm sáng ở cuối, nền xa. Nhìn vào phải biết đang ở đâu khi che hết biển chữ.
- Mặt phẳng lớn phải có vật liệu (`K.surface(mã trong kho, lặp u, lặp v, màu)`) hoặc hình vẽ `art` + `matte`. Không để tường, sàn một màu.
- Chi tiết lặp (sóng tôn, cửa sổ, quần áo phơi, ghế, màn hình) gom bằng `batch(g)`, gọi `done()` một lần. Biến đổi bằng `rnd(i)`, không dùng `Math.random`.
- Đồ vật lấy từ kho trước: `K.props.place(g, 'furniture/...', { size, at, yaw })`, `K.assets.model(...)`. Tự ghép khối khi kho không có mẫu đạt.
- Dựng cả phía sau lưng máy nếu có cảnh cận quay ngược lại, nếu không nền sẽ đen.
- Biển chữ vẽ bằng `art` + `words`, giới hạn `max` để không tràn. Kiểm tra số dài nhất có đè lên nhãn không.
- Mỗi bối cảnh trả về `{ g, light, props?, update? }`. Vật cần cử động thì trả về luôn để cảnh điều khiển.

## Diễn hoạt nhân vật

```js
const a = act('hero', x, z, góc, 'v_ponder', { face: 'confused', head: [cúi, quay, nghiêng], t, gaze, y, shade })
reach(a, 'Right', x, y, z)          // bàn tay tới đúng điểm trong cảnh, gọi sau act
hand(a, 'Right')                    // vị trí bàn tay, để gắn đồ vật đang cầm
```

- Góc 0 nhìn về máy (+z), `PI` quay lưng lại. `head[0]` dương là ngẩng, âm là cúi.
- Mỗi cảnh trả lời ba câu: nhân vật **nhìn gì, tay chạm gì, mặt đổi lúc nào**. Đổi `face` đúng mốc `q.c(i)` của chữ gây phản ứng, không để một mặt suốt cảnh.
- Tay làm việc phải chạm thật bằng `reach`. Tầm với khoảng 1,2 đơn vị tính từ vai, xa hơn thì dời người lại gần.
- Đi, chạy: đổi `x` hoặc `z` theo `s` cùng clip `travel_walk`, `v_sprint`, tới nơi chuyển sang tư thế đứng. `render.mjs check` bắt lỗi bước tại chỗ.
- Hai người cạnh nhau dùng clip khác nhau. Đám đông dùng `K.crowd(g, n)`, thêm vài diễn viên thật ở hàng đầu.
- Clip hay dùng: `v_watch v_ponder v_peek v_doubletake` (khám phá), `v_gasp v_shock v_recoil v_freeze v_fear` (sốc, sợ), `v_sigh v_sob v_relief v_promise` (lắng), `v_give v_take v_carry v_repair v_hammer v_type v_lever` (làm việc), `v_nod v_wave v_delight v_clap_soft v_facepalm` (phản ứng).
- Mặt: `smile grin laugh calm sad cry shock fear confused angry stern`. Nữ thêm `{ eyes: 'lashes' }` trong `CAST`.
- Đồ vật có đà: bật mở dùng `back`, rơi dùng `inn`, dừng êm dùng `out`. Chuyển động nhanh đặt `q.blur = 3` hoặc `4`.

## Máy quay

- Mỗi ý một góc. Câu dài đổi góc tại `q.c(i)`: toàn cảnh, tay hoặc đồ vật, mặt phản ứng.
- Máy đi nhanh rồi dừng: `dolly(a, b, nhìnA, nhìnB, ease(q.u * 1.6), fov)`. Tránh trôi đều hết cảnh.
- Tiêu cự: toàn 44–52, trung 38–44, cận mặt 34–38. Rung `{ shake: .2–.4 }` chỉ 0,2 giây đúng lúc va chạm.
- Khung dọc 9:16: mặt nằm ở nửa trên, vùng phụ đề quanh 78% chiều cao phải thoáng. Bảng góc trên `q.floor` không đè lên mặt.
- Không lặp lại cùng một góc cho cùng một bối cảnh quá hai lần.

## Nhịp kể và lời thoại

- Chủ kênh đã phản hồi: đoạn khám phá bí mật mà nhanh là hỏng. Ưu tiên người xem kịp hiểu hơn là phim ngắn. Còn dư thời lượng dưới 3 phút thì dồn cho đoạn giữa.
- Lời kể Anh Duy của các tập dùng bộ này: 1,2 lần bản gốc, đoạn khám phá liệt kê trong `slow` ở `pace.json` còn 1,12. Trên 5,7 chữ mỗi giây là gấp.
- Mỗi câu một ý. Câu dài thì tách bằng dấu chấm. Viết đủ dấu phẩy ở chỗ người đọc cần lấy hơi. `narration.py` nới khoảng lặng ở đúng dấu câu, nơi giọng thật sự ngắt.
- Sau mỗi tiết lộ để lặng 0,5–0,9 giây ở cột `nghỉ`. Cảnh vẫn phải có gì đó thay đổi trong lúc lặng.
- Đọc lại dòng `words.py` in ra. Chữ mấu chốt nghe sai thì thu lại bằng `--seed` khác, đừng chỉ sửa phụ đề.
- Phim không nói điều hình chưa cho thấy, và hình không lộ trước điều lời sắp tiết lộ.

## Tự duyệt trước khi xuất

Mở các tệp `sheet*.jpg` và nhìn từng ảnh. Chỉ chạy lệnh thành công chưa phải là đạt.

- [ ] Che phụ đề vẫn hiểu ai đang làm gì, ở đâu
- [ ] Mặt sáng, không bị tóc, tay, đồ vật hoặc chữ che
- [ ] Có tối, có sáng, có ít nhất hai tông màu. Không cháy trắng, không nền đen trống
- [ ] Tay chạm đúng đồ, chân chạm sàn, không xuyên vật
- [ ] Biển, số, nhãn không bị cắt hoặc đè nhau
- [ ] Hai cảnh kề nhau khác góc hoặc khác bảng màu
- [ ] `check` không báo bước tại chỗ, `encode` không báo khung đen, đứng hình

`core/render/readcheck.mjs` chỉ dùng cho trang ExplainerStage. Phim dùng Film Kit thay bằng lệnh `check` và bước xem ảnh ở trên.

Cần kho cảnh ở `~/.code-video/assets/scenes` (xem `series/town-kit/scene-assets/README.md`) và kho diễn viên `out/town-library` (xem `series/town-kit/README.md`).
