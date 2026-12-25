// Grid centres leave a 10-unit road corridor and an open stage on the south.
export const places=[
 ['forest','Rừng tre',-80,-84],['warehouse','Kho bỏ hoang',-40,-84],['factory','Xưởng sản xuất',0,-84],['lab','Viện nghiên cứu',40,-84],['energy','Đồi điện gió',80,-84],
 ['stadium','Sân bóng',-80,-44],['school','Trường học',-40,-44],['hall','Ủy ban xã',0,-44],['hospital','Bệnh viện',40,-44],['police','Công an xã',80,-44],
 ['alley','Xóm nhỏ',-80,-4],['home','Nhà Nam',-40,-4],['square','Quảng trường',0,-4],['market','Chợ An Phú',40,-4],['shops','Phố dịch vụ',80,-4],
 ['pond','Ao sen',-80,36],['temple','Đình làng',-40,36],['gate','Cổng làng',0,36],['food','Phố ẩm thực',40,36],['station','Bến xe',80,36],
 ['paddy','Cánh đồng',-80,103],['farm','Nông trại',-40,103],['pier','Bến thuyền',40,103],['orchard','Vườn cây',80,103],
 ['bridge','Cầu An Phú',0,72],['coast','Bãi biển',138,36],['dunes','Đồi cát',126,-73],
 ['classroom','Trong lớp học',-40,-44],['clinic','Phòng khám',40,-44],['living','Phòng khách nhà Nam',-40,-4],['bedroom','Phòng ngủ của Nam',-40,-4],['office','Phòng trưởng làng',0,-44],
 ['overview','Toàn cảnh',0,0]
].map(([id,label,x,z])=>({id,label,x,z,inside:['classroom','clinic','living','bedroom','office'].includes(id)}))
export function location(id){
 const p=places.find(v=>v.id===id)
 if(!p)throw Error('Unknown location: '+id)
 return p
}
export function mark(id){
 const {x,z,inside}=location(id)
 if(inside)return [x,.03,z-3]
 if(id==='bridge')return [0,.1,72]
 if(id==='coast')return [138,0,36]
 if(id==='pier')return [40,0,89]
 return [x,.02,z+7]
}
export function shot(id,mode='wide',aspect=9/16){
 const [x,y,z]=mark(id),p=location(id),portrait=aspect<1
 const d=portrait?1:.76
 if(id==='overview')return [[98,153,211],[0,0,-6],51]
 if(mode==='map')return [[x+21,43,p.z+38],[x,0,p.z],48]
 if(mode==='close')return [[x+.38,y+1.93,z+2.85],[x,y+1.86,z],34]
 if(mode==='actor')return [[x+.7,y+1.61,z+5.18*d],[x,y+1.26,z],43]
 if(p.inside&&id!=='office')return [[x+.38,1.85,z+5.31],[x,1.55,z-1.4],56]
 if(id==='coast')return [[126,4,41],[147,1,32],53]
 if(id==='bridge')return [[-12,8,85],[1,2,68],52]
 if(id==='pier')return [[39,4.5,96],[40,1,81],48]
 if(id==='hospital'||id==='lab'||id==='hall')return [[x+.82,4.4,z+9.2],[x,3.36,p.z-1],56]
 if(id==='square')return [[2,9.6,16],[0,3.2,-4],57]
 if(id==='office')return [[x,1.88,z+5.3],[x,1.91,z-1.4],62]
 if(id==='forest')return [[x,3,z+6],[x,2,p.z-5],54]
 if(id==='pond')return [[x+2,7,z+10],[x,1,p.z-4],54]
 if(id==='home')return [[x+.65,3.4,z+8],[x,2.44,p.z],54]
 if(id==='temple')return [[x+1.6,5,z+14],[x,4.57,p.z],52]
 if(id==='stadium')return [[x+2,13,z+8],[x,1,p.z-2],58]
 if(id==='energy')return [[x+1.7,11.5,z+18],[x,10,p.z-1],54]
 if(id==='gate')return [[1,4.3,58],[0,4.4,35],46]

 if(id==='paddy'||id==='dunes')return [[x+12,10,p.z+24],[x,3,p.z-2],52]
 return [[x+.72,3.83,z+8*d],[x,2.87,p.z-2],54]
}
