// Công thức ánh sáng đã dùng thật. Lấy một mẫu gần nhất với nơi và cảm xúc của cảnh, rồi chỉnh vị trí nguồn sáng theo bối cảnh.
// hemi [trời, đất, độ sáng] · key đèn chính đổ bóng · rim viền ngược · spot đèn tụ · pts [x,y,z,màu,sáng,tầm]
// envi phản chiếu môi trường · fog [màu, độ dày] · bloom/vig/sat hậu kỳ
export const LOOKS = {
  // Ngõ tối, nguồn sáng ấm lớn ở cuối ngõ, viền lạnh sau lưng: tò mò, nghèo khó
  alleyNight: { hemi: [0x54708c, 0x33251c, 0.75], key: { c: 0xffa04a, i: 2.2, p: [0, 7.5, -9], t: [0, 0.6, 1], r: 9 }, rim: { c: 0x5aa0d8, i: 0.55, p: [-2, 6, 8], t: [0, 1, 0] }, pts: [[0, 4.6, -5.6, 0xffa13f, 55, 14], [-1.8, 2.6, 1.4, 0xff9a48, 5, 5], [1.9, 2.4, -2.6, 0xff8a3c, 5, 5]], bg: 0x070a10, fog: [0x1a1410, 0.028], envi: 0.12, bloom: 0.4, vig: 0.42 },
  // Phòng nhỏ, một bóng đèn trần, viền xanh từ cửa sổ: thân mật, tâm sự
  lampRoom: { hemi: [0x5c6c88, 0x3a281c, 0.65], key: { c: 0xffd0a0, i: 0.9, p: [3, 5, 4], t: [0, 0.8, 0], r: 5 }, spot: { c: 0xffc27a, i: 26, p: [0.5, 3.1, 0.5], t: [0.4, 0.4, 0.1], a: 1.05, pen: 0.9 }, rim: { c: 0x6fa0d8, i: 0.7, p: [-4, 3, -1], t: [0, 1, 0] }, pts: [[0.5, 2.3, 0.7, 0xffb060, 5, 6]], bg: 0x0a0806, fog: [0x1c120c, 0.03], envi: 0.13, bloom: 0.34, vig: 0.45 },
  // Xưởng máy, lò lửa cam phía sau: nặng nhọc
  factory: { spot: { c: 0xffd8b0, i: 46, p: [0.5, 4.6, 4.5], t: [0, 1.4, -2.4], a: 0.75, pen: 0.8 }, hemi: [0x8d8a92, 0x5a3c2c, 1.1], key: { c: 0xffc48a, i: 2.1, p: [-3, 8, 5], t: [0, 0, -2], r: 7 }, rim: { c: 0xff7a34, i: 1.1, p: [4, 4, -8], t: [0, 1, 0] }, pts: [[3, 1.6, -4.4, 0xff5a1a, 38, 10], [0, 5.5, -3, 0xffb060, 16, 9]], bg: 0x120c0a, fog: [0x3a2114, 0.035], envi: 0.16, bloom: 0.42, vig: 0.4 },
  // Phòng bí mật, sáng xanh hắt từ màn hình, viền ấm sau lưng: khám phá, rợn
  controlRoom: { hemi: [0x5a7fa0, 0x1c2430, 0.75], key: { c: 0x9fd8ff, i: 1.05, p: [0.5, 6, -7], t: [0, 0.8, 0], r: 6 }, rim: { c: 0xffc98a, i: 0.5, p: [2, 4, 7], t: [0, 1, 0] }, pts: [[0, 3.4, -2.9, 0x7fc8ff, 26, 9], [-2.6, 2.6, -0.8, 0x4a8fd0, 6, 6], [2.6, 2.6, -0.8, 0x4a8fd0, 6, 6]], bg: 0x04060a, fog: [0x0a1420, 0.03], envi: 0.13, bloom: 0.42, vig: 0.42 },
  // Cận đồ vật trên bàn dưới đèn soi: manh mối, tài liệu
  inspect: { hemi: [0x8fb4d0, 0x2a2622, 0.7], key: { c: 0xcfe8ff, i: 1.2, p: [-3, 7, 2], t: [0, 0, 0], r: 5 }, spot: { c: 0xffe6c0, i: 38, p: [1, 5, 1.6], t: [0, 0, 0], a: 0.62, pen: 0.9 }, bg: 0x080a0e, envi: 0.2, bloom: 0.24, vig: 0.48 },
  // Sảnh công cộng lạnh, hai đèn hiệu xanh đỏ: luật lệ, rào cản
  coldHall: { hemi: [0xcfe4f2, 0x4a5560, 1.15], key: { c: 0xf2f8ff, i: 1.7, p: [2, 7, 5], t: [0, 0, -2], r: 7 }, pts: [[-1.2, 3.4, -3, 0x4dff9a, 9, 6], [1.2, 3.4, -3, 0xff5247, 11, 6]], bg: 0x0b1017, fog: [0x18222c, 0.02], envi: 0.32, bloom: 0.3 },
  // Bệnh viện, trường học: sáng sạch, bóng nhẹ
  cleanDay: { hemi: [0xffffff, 0xa9c4cc, 1.45], key: { c: 0xffffff, i: 1.7, p: [2, 6, 5], r: 6 }, bg: 0xbfdce4, envi: 0.4 },
  // Khu mua sắm, tiệc: tím hồng, điểm neon hai bên
  neonMall: { hemi: [0xffe9ff, 0x8a5a9a, 1.25], key: { c: 0xfff0e0, i: 1.6, p: [2, 10, 4], t: [0, 0, -3], r: 8 }, pts: [[-2, 2.4, -2, 0xff6fc0, 9, 7], [2, 2.6, -3, 0x5fdcff, 9, 7]], bg: 0x9a6fb0, fog: [0xc89ad0, 0.024], envi: 0.4, bloom: 0.4 },
  // Nhà sang, trời sáng ngoài cửa kính sau lưng
  windowDay: { hemi: [0xeaf6ff, 0xc09a6a, 1.05], key: { c: 0xdff0ff, i: 2.4, p: [0.5, 5, -7], t: [0, 0, 1], r: 6 }, rim: { c: 0xffe2b8, i: 1.2, p: [3, 5, 6], t: [0, 1, 0] }, pts: [[0, 2.4, -2, 0x9fd4ff, 12, 7]], bg: 0xd9c49c, envi: 0.3, bloom: 0.3 },
  // Sảnh vàng rực, nguồn sáng khổng lồ phía sau: xa hoa, choáng ngợp
  goldenHall: { hemi: [0xffe9bd, 0xa87a3a, 1.15], key: { c: 0xffc25e, i: 3.2, p: [0, 7, -11], t: [0, 0.8, 1], r: 9 }, rim: { c: 0xfff0d2, i: 1.35, p: [2, 6, 8], t: [0, 1, 0] }, pts: [[0, 4.6, -5.4, 0xffb545, 42, 14]], bg: 0xb5782a, fog: [0xe0a050, 0.012], envi: 0.42, bloom: 0.42, vig: 0.24 },
  // Buổi sáng trong nhà, nắng xiên qua cửa sổ: bình yên
  morningRoom: { hemi: [0xffe6c0, 0x9a6a40, 0.95], key: { c: 0xffd48a, i: 4, p: [0.6, 5, -7], t: [0, 0.6, 0.5], r: 5 }, rim: { c: 0xffeeda, i: 0.9, p: [2, 4, 6], t: [0, 1, 0] }, bg: 0xffd9a0, envi: 0.35, bloom: 0.36, vig: 0.2 },
  // Hồi tưởng thảm họa: mù vàng dày, bớt màu
  toxicPast: { hemi: [0xe8c860, 0x4a3a1c, 1.0], key: { c: 0xffd070, i: 1.5, p: [-6, 9, 2], t: [0, 0, -2], r: 9 }, pts: [[0, 2, -2.6, 0xffc060, 26, 9]], bg: 0xb59a42, fog: [0xb0953e, 0.03], envi: 0.2, sat: 0.92, vig: 0.4, bloom: 0.3 },
  // Ngoài trời nắng, trời HDRI, nắng ngược chiều máy: nhẹ nhõm, vỡ òa
  sunnyField: { hemi: [0xcfe9ff, 0x7a9a4a, 0.95], key: { c: 0xfff0cc, i: 3.4, p: [5, 13, -9], t: [0, 0, 0], r: 11, far: 60 }, rim: { c: 0xdcefff, i: 1.15, p: [-3, 6, 9], t: [0, 1, 0] }, bg: 'day', env: 'day', envi: 0.5, turn: 2.2, fog: [0xc4e2f4, 0.0042], bloom: 0.3, bloomT: 1.2, vig: 0.16, sat: 1.14, aoi: 0.55 },
  // Hoàng hôn, nắng cam thấp, viền xanh: lắng, cú lật cuối
  duskField: { hemi: [0xffd8b0, 0x7a5a34, 0.85], key: { c: 0xffb868, i: 3.2, p: [5, 7, -9], t: [0, 0, 0], r: 10, far: 60 }, rim: { c: 0xbfd0ff, i: 1.1, p: [-4, 6, 8], t: [0, 1, 0] }, bg: 'dusk', env: 'dusk', envi: 0.6, fog: [0xe0a878, 0.0075], bloom: 0.36, bloomT: 1.2, vig: 0.3, sat: 1.1, aoi: 0.55 },
}
export const look = (name, over = {}) => { if (!LOOKS[name]) throw Error('không có ánh sáng ' + name); return { ...LOOKS[name], ...over } }
