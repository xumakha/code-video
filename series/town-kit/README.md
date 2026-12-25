# Town Kit cho series làng

Dùng với createVillage trong Three.js. Ví dụ chạy được ở series/check.html.
Tạo cảnh và poseTrack một lần trước khi bắt đầu render.

```js
import { street, ground, clinic, poseTrack } from './town-kit/index.js'

const road = await street(rig, world)
const react = poseTrack([
  [0, { lean: -0.1, turn: 0.32, right: -0.8 }],
  [0.45, { lean: 0, turn: 0, right: 0 }],
])
// Trong mỗi frame, sau rig.begin(t)
rig.person(nam, 0, 0, 0, 'shock')
react(nam, t - startOfShot)
```

Dùng giây và radian. Gọi hiệu ứng một lần sau person hoặc walk, trước reach.
Các kênh gồm lean, spin, rock, nod, turn, tilt, left, right, leftOut và rightOut.
Tư thế đích được giữ cho đến khi có khóa mới. Đầu trễ 1 frame, tay trễ 2 frame ở 30 fps.

Dùng await ground('grass', 12, 8, 4) để tạo vật liệu cho bề mặt 12 × 8,
lặp mỗi 4 đơn vị. Có thêm asphalt và concrete. Tái sử dụng vật liệu cùng kích thước.
Gọi material.dispose() khi bỏ vật liệu để giải phóng cả hai texture.

Trong cảnh bệnh viện, gọi const { room, bed, cabinet } = clinic(rig, world).
Đặt room.position tại mặt sàn. Có thể di chuyển từng món riêng.

## Nguồn

- Town Story Engine, bounce/core/anim.py và bounce/STYLE.md cho thông số
  chuyển động. Bản JavaScript tính trực tiếp theo thời gian để hỗ trợ tua.
- Giường khám và tủ thuốc chuyển từ bounce/render/proplib.py sang Three.js.
  Xem LICENSE cho thông báo MIT của Town Story Engine.
- Vật liệu ambientCG theo CC0, xem ground/LICENSES.md.
- Không phụ thuộc Roblox Studio, Blender hoặc thư mục Town Story Engine bên ngoài.

## Kiểm tra

```sh
node --test series/town-kit/test.mjs
node series/preview.mjs lang
node core/render/readcheck.mjs series/check.html --aspect both
```

## Thư viện diễn viên và đạo cụ cục bộ

Chạy từ thư mục gốc sau khi cài phụ thuộc của project. Cần Python có NumPy.
Bộ nhập chạy các module Python chuyển động của Town Story Engine. Chỉ trỏ
đến bản nguồn tin cậy. Nếu bỏ đường dẫn, công cụ tìm town-story-engine-main
nằm cạnh project này.

```sh
python series/town-kit/import_town.py ../town-story-engine-main
npm run town:cast
npm run town:verify -- --film
```

Trên Windows có thể thay python bằng out/venv/Scripts/python.exe và npm bằng npm.cmd.
Lệnh town:cast phục vụ trang chọn nhân vật tại http://127.0.0.1:18846/series/town-kit/cast.html.
Đổi cổng qua TOWN_PORT. Lệnh town:verify chạy độc lập và tạo các bảng ảnh trong
out/town-library. Tùy chọn --film xuất thêm video mẫu 12 giây không âm thanh bằng FFmpeg.

```js
import { townLibrary } from './town-kit/library.js'
import { townSet } from './town-kit/sets.js'

const lib = await townLibrary()
const school = await townSet(lib, rig, world, 'school')
const mai = await lib.actor(world, 'lily', {
  clothes: 'nora', hair: 'mom', rig, eyes: 'lashes'
})
mai.root.position.set(0, 0, 0)
const mug = lib.prop(world, 'mug')
mai.hold(mug, 'Right')
const cues = [
  { start: 0, clip: 'idle', face: 'smile' },
  { start: 1, end: 3, clip: 'bounce_nod', face: 'happy', series: false }
]
// Trong vòng lặp, sau rig.begin(t), truyền các lượt thoại riêng của Mai.
mai.perform(t, cues, [{start: 1, end: 2, fps: 5, amp: [0, .4, .8, .2, 0]}])
```

- Truyền rig để dùng nét mặt series, eyes chọn classic hoặc lashes. Bỏ rig
  hoặc đặt series thành false để dùng biểu cảm từ project nguồn. Chọn original
  cho mặt mặc định, classic/happy cho biến thể cổ điển. Khẩu hình dùng biên độ
  đã chuẩn hóa theo từng mẫu. API play nhận thời gian cục bộ và perform nhận
  thời gian toàn phim. Đặt blend bằng 0 khi chuyển cảnh cứng.
- Danh mục lib.catalog chứa actors, faces, clips, props, models, sounds, fonts,
  seats, surfaces và sets. Tạo model bằng await lib.model(world, tên hoặc ID).
  Dùng ID khi tên trùng nhau. Xem stats.mesh_fail và stats.skipped để kiểm tra
  dữ liệu thiếu của model nguồn. Chỉ street, school và clinic là cảnh 3D lắp sẵn.
  Các mục sets khác là thông tin bố trí gốc theo trục Z hướng lên.
- Tệp âm thanh nằm trong out/town-library/sfx. lib.sound trả đường dẫn WAV.
  Nhạc nền và giọng đọc vẫn theo quy trình của từng series.
- Nguồn chuyển động từ bounce/core, bounce/moves và assets/anims/r6.json.
  Mã dựng đạo cụ chuyển từ bounce/render/proplib.py. Xem LICENSE.
  Các vật phẩm Roblox, hiệu ứng âm thanh và phông chữ giữ điều khoản nguồn.
  Không đưa out/town-library, dữ liệu riêng hoặc bản render vào Git.
