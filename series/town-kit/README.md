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
