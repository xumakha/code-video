# Cảnh làng dùng trong Three.js

Sáu gói Kenney CC0 nằm trong series/village-kit/kenney. Nếu thiếu thư mục này, công cụ dùng ~/.code-video/assets/village. Mỗi gói có License.txt và source.txt. Chạy python series/village-kit/prepare.py từ thư mục dự án để kiểm tra GLB và chép sang out/village-kit sau khi dọn out. Chỉ chạy download.py khi thiếu kho gốc. Không cần mở Roblox Studio.

Trong tập mới, gọi hàm sau một lần sau khi tạo scene và rig.

```js
import { villageSquare } from '/series/village-kit/scenery.js'
const square = await villageSquare(scene, rig)
// Trong seek(t)
square.seek(t)
```

Dùng square.root.visible để đổi bối cảnh. Đường chạy dọc Z. Xem preview.html cho ví dụ. Có thể tạo bố cục khác bằng villageAssets([...]) và put(parent, id, x, z, height, yaw, y). Dùng khóa trong catalog.json không kèm đuôi .glb. Các model khối trong parts.json được tạo riêng bằng Studio. Dùng wardrobe.js cho các khóa wear/. Giữ rig cũ cho toàn bộ nhân vật.


## Quần áo

Gọi ngay sau khi tạo nhân vật, trước khi gắn phụ kiện riêng. Dùng cùng mã trang phục và màu trong các cảnh và thumbnail. Chọn theo tuổi, nghề, hoàn cảnh. Không đổi màu ngẫu nhiên theo khung hình. Xem wardrobe.html để đối chiếu tên trong outfits.

```js
import {loadWardrobe} from '/series/village-kit/wardrobe.js'
const {wear,undress,outfits} = await loadWardrobe()
wear(nam,'hoodie',{shirt:'146576',pants:'282942',trim:'ffe98e'})
wear(mom,'vendor')
```

Gọi undress(nam) để trả lại bộ gốc. wear tự tháo bộ trước. Dùng cùng createVillage, hero, actor, haircut và thiết lập mắt hiện tại.
