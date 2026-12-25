import * as T from 'three'

// Angles in degrees. Each row describes an acting beat, in the avatar's space.
// right, left, bow, nod, look, head tilt, right spread, left spread,
// stride, stance, lift, roll, yaw, lateral, forward, right/left hip flexion.
export const motions = {}
let category
const rest = [0,0,0,0,0,0,4,4]
function add(id,title,face,seconds,...keys){
  const loop=seconds<0
  const frames=loop?[...keys,keys[0]]:[rest,...keys,rest]
  motions['v_'+id]={title,category,face,duration:Math.abs(seconds),loop,frames}
}
category='Trò chuyện'
add('explain','Giải thích','happy',2,[55,12,5,6,14],[82,44,2,-8,-15,0,22,18],[31,68,6,9,-18],[19,25])
add('debate','Tranh luận','angry',1.6,[52,15,-6,-9,9],[96,23,17,6,0,0,0,24],[54,62,8],[91,20,14,4])
add('refuse','Lắc đầu từ chối','neutral',1.5,[65,68,-7,0,31],[79,72,-4,0,-34],[67,69,-3,1,22],[30,36,0,2,-9])
add('shrug','Nhún vai','sus',1.5,[26,30,5,9],[48,51,-6,0,7,17,64,62],[41,47,-3,0,14,14,52,57])
add('promise','Hứa danh dự','happy',1.7,[41,2,2],[139,6,0,-5,0,0,13,7],[146,8,4,9],[134,1,0,1])
add('whisper','Ghé tai thì thầm','sus',2,[32,0,4,0,30],[109,8,11,-7,36,11,-20,4,0,0,0,9,23],[112,3,14,1,34,13,-22],[98,10,13,-4,29,8,-21])
add('interrupt','Xin phát biểu','happy',1.6,[66,3,4],[171,12,-3,-8,8,4,9],[153,4,2,1,19,4,19],[173,3,1,-5])
add('scold','Chỉ tay mắng','furious',1.7,[120,10,-4],[88,11,13],[116,8,1],[86,6,16],[98,3,8])
add('invite','Mời vào','happy',2,[46,35,0,0,23],[75,12,7,0,35,3,44,7,0,0,0,0,24],[37,2,16,-6,43,0,76],[29,6,8,4,29,0,63])
add('ponder','Ngẫm nghĩ','sus',2.6,[66,12,1,8],[104,26,3,14,18,8,-29],[108,24,4,9,25,5,-32],[102,28,1,-14,-12,-7,-28],[75,19])
category='Cảm xúc'
add('belly','Ôm bụng cười','joy',-1.2,[57,52,14,4,0,0,-31,-28],[65,58,32,7,3,0,-33,-27],[49,48,17,-7,0,3,-32,-26],[69,65,36,6,-6,-2,-29,-31])
add('sob','Nấc nghẹn','cry',-1.8,[114,109,15,14,0,6,-23,-26],[119,115,22,19,0,2,-27,-28],[110,114,16,8,0,-4,-25,-24],[116,112,24,18,0,2,-24,-26])
add('sulk','Giận dỗi','angry',2,[50,52,0,8],[69,67,-5,0,38,0,-42,-42,0,0,0,0,28],[69,67,-7,-11,41,8,-42,-42,0,0,0,0,28])
add('delight','Nhảy mừng','joy',1.45,[-29,-31,15],[142,136,-5,-14,0,0,33,31,16,16,.84],[81,75,18,8],[160,165,0,-9,0,0,12,15,0,4,.36],[30,32,13])
add('shy','Ngượng ngùng','blushing',2.4,[16,22,3,18,21],[24,19,7,24,34,13,-20,-24],[98,17,7,14,26,12,-27,-16],[83,13,5,15,6,9,-24])
add('sigh','Thở dài','sad',2.3,[4,8,-7,-18,0,0,12,13],[0,3,-9,-20],[14,19,16,26],[14,16,13,24])
add('stomp','Giậm chân','angry',1.42,[34,57,-7,6,0,0,14,12,0,0,0,9,0,0,0,47],[4,5,12,14],[56,29,-5,0,0,0,15,11,0,0,0,-9,0,0,0,0,53],[9,5,11,16])
add('shock','Giật bắn mình','shock',1.32,[9,6,3],[99,102,-16,-13,0,4,42,37,13,12,.48],[75,92,-8,10,0,5,28,36],[66,70,-9,4])
add('fear','Run cầm cập','terror',-.54,[84,81,11,-7,9,4,-14,-18],[88,83,14,-6,0,-4,-16,-14],[79,84,12,-8,-6,3,-17,-16],[86,89,15,-4,8,-3,-15,-17])
add('relief','Thở phào','happy',2,[10,20,-9,-12],[60,14,-8,-15,4,6,-30],[73,11,11,9,0,-3,-35],[51,9,7,4,0,2,-25])
category='Phản ứng hài'
add('doubletake','Nhìn lại lần hai','shock',1.7,[0,6,0,0,51],[5,1,0,1,5],[28,19,-9,-7,64,8,14,23,0,0,0,0,18],[32,21,-12,0,58,13])
add('facepalm','Vỗ trán','sad',2,[76,0,-5],[132,0,11,16,0,0,-25],[128,0,17,22,0,6,-27],[122,0,18,26,0,9,-28])
add('peek','Hé mắt nhìn','sus',2,[111,114,6,4,0,0,-19,-18],[110,114,8,8,0,4,-21,-19],[85,115,8,2,18,12,17,-23],[109,111,9,7,0,1,-21,-22])
add('dizzy','Say xẩm','dizzy',-2.2,[13,-9,6,8,32,14,16,34,0,8,0,12],[6,15,-11,-14,0,4,32,21],[7,10,0,9,-33,-18,35,19,0,8,0,-14],[8,-8,14,18,-12,-6,31,22])
add('flex','Khoe cơ bắp','smug',2.1,[41,39,6],[129,127,-6,-9,21,0,57,59],[118,126,-4,0,-27,4,63,53],[132,130,-7,-14,0,2,60,60])
add('sneaklook','Lấm lét','sus',2.3,[24,4,12,2,51],[20,2,9,-4,59,6,0,0,0,0,0,0,21],[1,20,11,1,-54,-5],[5,18,13,-4,-62,0,0,0,0,0,0,0,-18])
add('recoil','Né sang bên','shock',1.21,[3,2,0],[75,112,-11,2,-19,23,20,12,0,15,0,-23,0,.5],[48,73,-6,6,-16,14,12,9,0,12,0,-16])
add('freeze','Đứng hình giữa bước','blank',1.8,[-41,34,8,0,15,0,5,5,29],[-41,34,8,0,15,0,5,5,29],[-41,34,8,0,15,0,5,5,29],[-41,34,8,0,-31,0,5,5,29])
add('shriek','Hét lên trời','scream',1.9,[20,18,18,29],[31,34,16,21],[45,39,-22,-42,0,0,50,52,0,13],[30,35,-19,-44,0,0,53,49,0,13])
add('flop','Ngã ngửa','dizzy',2.35,[72,74,-18],[91,94,-52,4],[18,17,-89,4,0,0,37,41],[8,9,-90,0],[23,25,-86,15],[58,65,-43,8])
category='Di chuyển'
for(const [key,title,period,stride,arms,bow,spread,hop,mood] of [
 ['sprint','Chạy nước rút',.54,56,64,22,7,.36,'angry'],['flee','Chạy hoảng',.47,47,32,13,32,.31,'terror'],
 ['tiptoe','Rón rén',1.26,22,21,16,21,.06,'sus'],['march','Đi duyệt binh',.94,53,47,-4,4,.09,'neutral'],
 ['trudge','Lê bước',1.58,17,13,18,4,0,'sad'],['skip','Chạy chân sáo',.89,38,32,2,43,.51,'joy'],
 ['carry','Đi bê thùng',1.1,28,4,4,1,.02,'neutral'],['rush','Lao về trước',.63,45,12,28,14,.16,'angry'],
 ['prance','Bước kiêu hãnh',1.2,36,41,-7,14,.1,'smug'],['stagger','Đi loạng choạng',1.7,27,24,12,47,.04,'dizzy']]){
 const base={flee:123,carry:74,rush:-37,tiptoe:33}[key]??0
 const frame=(s,h)=>[base-s*arms,base+s*arms,bow+3*h,key==='prance'?-15:-bow*.5,6*s,3*s,spread+h*6,spread+h*6,stride*s,0,hop*h,s*(key==='stagger'?17:3),-s*8]
 add(key,title,mood,-period,frame(1,0),frame(0,1),frame(-1,0),frame(0,key==='skip'?.21:1))
}

category='Sinh hoạt'
add('eat','Ăn từng miếng','happy',-1.6,[58,71,6,12,0,0,-9,-18],[109,68,9,8,0,0,-28,-15],[105,66,3,5,0,1,-26,-14],[62,68,0,12])
add('drink','Uống nước','happy',2,[50,0,0,12],[111,4,-3,-8,0,0,-24],[129,1,-9,-24,0,0,-22],[105,2,-4,1,0,0,-20])
add('phone','Nghe điện thoại','neutral',-2.8,[124,4,1,0,14,11],[125,37,5,8,13,8],[122,7,0,-5,9,14],[124,2,0,6,17,7])
add('text','Nhắn tin','happy',-.95,[81,76,7,19,0,0,-27,-22],[75,83,9,23,3,0,-24,-25],[82,75,6,17,0,4,-26,-23])
add('selfie','Chụp ảnh tự sướng','grin',2.4,[71,14,4],[112,144,-4,-7,13,14,4,27],[114,147,-6,-8,17,16,5,23],[114,147,-6,-8,17,16,5,23])
add('sleep','Nằm ngủ','sleep',-3.5,[7,19,-89,3,32,0,11,9],[12,21,-87,5,33,0,11,9])
add('yawn','Ngáp vươn vai','sleep',2.65,[59,13,13,11],[110,39,1,-4,0,0,-27,20],[172,160,-13,-21,0,7,22,18],[165,174,-9,-17,0,-6,26,22])
add('door','Kéo cửa','neutral',1.78,[48,0,3,0,17],[84,3,12,5,9],[63,22,-5,3,28,0,38,5,0,0,0,0,21],[31,6,-6,4,37,0,64,9])
add('read','Đọc sách','neutral',-3,[64,66,6,16,11,0,-11,-12],[62,67,5,19,-12,0,-10,-13],[71,68,8,14,9,0,-15,-11])
add('sit','Ngồi đung đưa chân','happy',-1.75,[22,19,4,7,15,0,2,3,0,0,.37,0,0,0,86,76],[18,23,0,-8,-9,4,3,3,0,0,.37,0,0,0,77,87])
category='Lao động'
add('hammer','Đóng đinh','neutral',-.73,[149,56,-6,19],[52,63,22,9],[64,60,19,15])
add('mine','Bổ cuốc','angry',-1.17,[156,151,-14,3,0,0,-16,-14],[99,92,6,4],[39,42,41,2,0,0,-17,-19],[55,61,33,0])
add('dig','Xúc đất','neutral',-1.88,[29,57,33,12],[43,61,45],[78,96,7,2,37,0,0,0,0,12,0,1,35],[98,114,-8,3,42,4,26,5,0,11,0,0,58])
add('sweep','Quét sân','neutral',-1.54,[37,50,19,14,19,0,3,-35,0,7,0,0,29],[44,53,24,12],[49,39,17,14,-19,0,-34,0,0,7,0,0,-31])
add('draw','Vẽ lên bảng','happy',-1.72,[101,5,6,0,18,0,3],[116,8,8,-9,11,6,-14],[84,7,5,4,6,1,-22],[95,9,6,3,17,0,14])
add('type','Gõ bàn phím','neutral',-.57,[55,62,12,9,0,0,-16,-18],[61,54,11,8,0,0,-17,-15],[58,65,13,11,4,0,-14,-13])
add('lift','Nhấc thùng','pain',2.6,[21,19,47,7],[33,35,55,0,0,0,-11,-11],[59,63,21,-7],[71,72,-6,12],[44,42,32,5])
add('lever','Gạt cần','neutral',1.58,[109,8,13],[121,13,10,0,17],[48,25,-9,15,18],[38,19,-11,19])
add('fish','Quăng cần câu','happy',2.3,[83,64,5],[187,139,-14,-12],[99,93,17,-16],[80,57,12,2],[69,39,7,6])
add('repair','Vặn ốc','sus',-.86,[76,85,14,12,9,2,-19,-12,0,0,0,0,9],[87,77,11,7,8,-7,-4,-10,0,0,0,0,-6])
category='Hành động'
add('jump','Nhảy vượt rào','happy',1.24,[-48,-46,26],[134,123,3,-9,0,0,13,12,15,0,.89],[95,105,13,0,0,0,18,16,0,0,1.42,0,0,0,52,36],[39,48,21,9,0,0,21,22,11,0,.36],[-28,-27,28])
add('fall','Vấp ngã','pain',2.2,[-34,38,21,0,0,0,7,6,31],[91,77,47],[164,161,87,0],[147,162,90,3],[139,140,85,-29],[69,63,52,-17])
add('crawl','Bò trườn','neutral',-1.34,[165,72,86,-39,12,2,12,24,7,4],[111,118,83,-36,0],[79,162,87,-38,-11,1,18,10,-8,5],[119,107,85,-35,1])
add('climb','Leo thang','neutral',-1.47,[153,79,8,-23,14,0,0,0,0,0,0,0,4,0,0,0,54],[106,116,3,-21],[79,154,7,-17,-12,0,0,0,0,0,0,0,-4,0,0,57,0],[115,112,2,-22])
add('fly','Bay siêu nhân','grin',-2.1,[170,-13,75,-54,0,0,2,6,5,0,1.38,4],[177,-4,82,-59,6,0,1,10,0,0,1.76,-5])
add('kick','Đá bóng','angry',1.16,[42,-33,12,16,0,0,21,29,-34],[55,-44,14,12,0,0,28,34,0,0,0,0,13,0,0,-57],[0,56,-13,7,0,0,25,13,0,0,0,0,-11,0,0,74],[8,44,-9,4,0,0,34,17,0,0,0,0,-8,0,0,29])
add('throw','Ném dép','angry',1.49,[52,32,0,0,11],[197,78,-8,-8,24,0,28,4,0,14,0,0,32],[95,24,17,-6,2,0,-9,13,11,0,0,0,-19],[33,-11,28,-14,0,0,-22,29])
add('dodge','Cúi né','shock',1.22,[21,12,-7],[6,2,65,-21,21,0,23,17,0,32],[3,5,74,-19,-16,0,18,17,0,28],[18,14,31,-13])
add('blast','Bay văng','terror',1.94,[24,25,9],[85,94,-31,9,0,0,35,39,8,8,.9,8,0,0,-1],[119,93,-65,19,0,0,13,22,14,6,1.08,8,0,0,-2],[9,22,-87,0,0,0,31,21,0,0,0,0,0,0,-2],[43,51,-49,3,0,0,5,7,0,0,0,0,0,0,-1])
add('kneel','Quỳ cầu xin','cry',2.28,[46,44,17],[89,87,13,-24,0,0,-29,-28,0,0,0,0,0,0,-72,-71],[97,95,18,-37,0,0,-27,-29,0,0,0,0,0,0,-86,-86],[71,75,21,-21,0,0,-22,-23,0,0,0,0,0,0,-65,-65])
category='Tương tác'
add('shake','Bắt tay','happy',1.9,[58,2,5],[76,5,8],[66,2,8,11],[76,1,8],[66,2,7,8],[49,0,5])
add('hug','Ôm bạn','happy',2.3,[67,66,2,0,0,0,41,39],[89,88,8,0,17,8,8,8],[94,93,9,3,19,12,-3,-3],[90,89,8,0,17,8,4,3],[59,61,3,1,0,0,31,28])
add('push','Đẩy ra','angry',1.35,[58,58,-7],[89,91,17,1],[92,96,18,6],[62,71,9,9])
add('give','Trao món đồ','happy',2.05,[51,48,0,18],[78,78,10,4,0,0,-14,-14],[80,81,10,1,0,0,-13,-13],[42,39,7,9])
add('take','Nhận quà','grin',2.05,[8,17,4,14],[72,73,12,12,0,0,-15,-15],[69,68,8,15,0,0,-19,-17],[65,64,-4,24,0,0,-32,-34])
add('five','Đập tay','joy',1.44,[39,8,0,0,0,0,30],[132,14,1,-9,0,0,6],[126,12,3,-7],[143,11,-5,-9,0,0,27])
add('pat','Vỗ vai','happy',1.72,[92,3,0,0,21],[80,7,7,11,17],[102,3,4,0,21],[84,8,8,5,18])
add('bow','Cúi chào','neutral',2,[2,3,9,4],[0,0,39,6],[1,0,41,7],[2,4,18,5])
add('apology','Cúi đầu xin lỗi','sad',2.22,[12,14,9,19],[19,20,26,23,0,4,-21,-23],[18,18,32,23,0,2,-19,-20],[16,18,18,21])
add('protect','Dang tay che chắn','angry',1.89,[29,26,3,0,-28],[3,8,6,0,31,0,86,89,0,12],[6,9,4,0,9,0,88,91,0,17])
category='Vỗ tay'
for(const [id,label,pitch,bow,turn,roll,pace] of [
 ['soft','Nhẹ nhàng',52,5,0,0,.68],['high','Trên đầu',151,-5,4,0,.56],
 ['side','Nghiêng trái',89,3,21,9,.49],['fast','Dồn dập',77,11,-8,0,.34],
 ['slow','Chậm rãi',71,-6,12,0,.96],['low','Ngang bụng',41,9,4,-4,.59],
 ['proud','Tự hào',94,-9,-16,4,.77],['lean','Nghiêng phải',101,4,-12,-9,.51],
 ['kid','Nhún nhảy',110,0,0,0,.44],['nod','Gật gù',66,14,0,3,.81]]){
 const pose=(spread,beat)=>[pitch+beat*4,pitch+beat*4,bow,beat*(id==='nod'?14:4),turn,roll,spread,spread,0,0,id==='kid'?.12*beat:0,roll*.4]
 add('clap_'+id,'Vỗ tay · '+label,id==='slow'?'neutral':'happy',-pace,pose(9,0),pose(-50,1),pose(-44,.9))
}
category='Khán giả'
add('watch','Chăm chú','neutral',-3.5,[4,6,6,-3,9],[7,9,10,-8,0],[6,5,5,-4,-11])
add('murmur','Xì xào','sus',-2.3,[46,8,3,2,47,7],[64,0,8,-6,54,13],[21,2,5,4,12])
add('nod','Gật đồng tình','happy',-1.9,[7,3,3,-5],[9,4,7,13],[4,3,3,-6],[5,7,4,11],[6,6,1,1])
add('chant','Hô vang','joy',-.91,[89,37,10],[164,51,-6,-17],[128,31,-2,-11])
add('wave','Vẫy cổ vũ','grin',-1.43,[162,6,2,-8,2,0,35],[160,9,0,-4,4,5,-9],[151,12,1,-7,0,0,45],[169,2,0,0,1,0,-12])
add('salute','Chào nghiêm','neutral',2.1,[72,0,0,0,0,0,35],[133,0,-3,0,0,0,-17],[133,0,-3,0,0,0,-17],[87,2,0,0,0,0,25])
add('shade','Che nắng nhìn xa','sus',-3.2,[132,2,6,-11,28,3,-16],[136,5,8,-17,2,0,-20],[129,4,5,-9,-22,4,-27])
add('gasp','Che miệng','shock',1.63,[45,31,-7],[108,104,-9,-1,0,0,-25,-24],[110,105,-7,5,8,6,-26,-23],[83,89,-4,8])
add('lean','Nghiêng nhìn qua vai','sus',-2.8,[7,2,7,5,20,-8,4,21,0,9,0,8],[4,12,9,2,31,-11,2,32,0,13,0,18],[1,8,4,0,10,-3,6,12,0,8,0,4])
add('cheer','Hai tay cổ vũ','joy',-1.26,[115,122,3,1,0,0,47,52],[161,154,-8,-18,0,0,26,35,0,7,.16],[137,131,-3,-9,0,0,38,46])


const rad=Math.PI/180
const bones=['Torso','Head','Right Arm','Left Arm','Right Leg','Left Leg']
const pivots=[[0,0,0],[0,1,0],[1,.5,0],[-1,.5,0],[.5,-1,0],[-.5,-1,0]]
const boxes=[[0,0,0,1,1,.5],[0,.5,0,.91,.5,.91],[.5,-.5,0,.5,1,.5],[-.5,-.5,0,.5,1,.5],[0,-1,0,.5,1,.5],[0,-1,0,.5,1,.5]]
function pose(values){
  const [r,l,bow,nod,turn,tilt,ro,lo,step,stance,lift,roll,yaw,x,z,rHip,lHip]=values
  const angles=[[-bow,-yaw,roll],[-nod,-turn,tilt],[r,0,ro],[l,0,-lo],
    [step+bow+rHip,0,stance],[-step+bow+lHip,0,-stance]]
  const qs=angles.map(([a,b,c])=>new T.Quaternion().setFromEuler(new T.Euler(a*rad,b*rad,c*rad,'YXZ')))
  // Keep the lowest corner of the R6 boxes on the floor, including prone poses.
  let bottom=Infinity
  const m=new T.Matrix4(),rotation=new T.Quaternion(),pivot=new T.Vector3()
  for(let i=0;i<6;i++){
    const [cx,cy,cz,w,h,d]=boxes[i]
    pivot.fromArray(pivots[i]).applyQuaternion(qs[0])
    rotation.copy(qs[i])
    if(i)rotation.premultiply(qs[0])
    const e=m.makeRotationFromQuaternion(rotation).elements
    bottom=Math.min(bottom,pivot.y+e[1]*cx+e[5]*cy+e[9]*cz-Math.abs(e[1])*w-Math.abs(e[5])*h-Math.abs(e[9])*d)
  }
  return qs.map((q,i)=>({q,p:new T.Vector3(i?0:x,i?0:lift-bottom-3,i?0:-z)}))
}

export function compileMotion(key){
  const {frames,face,duration,loop}=motions[key]
  const steps=Math.ceil(duration*60), times=[],faces=[],tracks=Object.fromEntries(bones.map(b=>[b,[]]))
  for(let i=0;i<=steps;i++){
    const at=i/steps*(frames.length-1), j=Math.min(frames.length-2,Math.floor(at))
    const f=at-j
    const w=loop ? f-.55*Math.sin(f*2*Math.PI)/(2*Math.PI) : f*f*(3-2*f)
    const values=Array.from({length:17},(_,k)=>T.MathUtils.lerp(frames[j][k]??0,frames[j+1][k]??0,w))
    const sample=pose(values)
    bones.forEach((b,k)=>tracks[b].push(sample[k]))
    times.push(duration*i/steps)
    faces.push(!loop && (i/steps<.09||i/steps>.94)?'neutral':face)
  }
  return {duration,loop,tracks,times,faces}
}

const groups={
  applause:Object.keys(motions).filter(k=>k.startsWith('v_clap_')),
  audience:['watch','nod','murmur','lean','shade','wave','salute','gasp','chant','cheer'],
  celebration:['cheer','clap_high','chant','skip','wave','delight','clap_kid','flex','clap_side','prance'],
  surprise:['shock','gasp','doubletake','recoil','freeze','fear','peek','shrug','facepalm','dizzy'],
  conversation:['explain','nod','ponder','refuse','shrug','watch','debate','lean','promise','interrupt']
}
export const groupNames=Object.keys(groups)
// Pass the cast in screen order. Each member gets a distinct action, timing and gaze.
export function ensemble(actors,group,t,seed=0,overrides=[]){
  if(!Object.hasOwn(groups,group))throw new RangeError('Unknown group '+group)
  const keys=groups[group], used=[]
  actors.forEach((actor,i)=>{
    const slot=(i+Math.abs(Math.floor(seed)))%keys.length
    const id=keys[slot],key=id.startsWith('v_')?id:'v_'+id
    const delay=(i*7%11)*.041, rate=.93+(i*3%8)*.021
    const offset=motions[key].loop?motions[key].duration*((i*13)%19)/19:0
    actor.play(key,Math.max(0,t-delay)*rate+offset,{clock:t,blink:true,blinkOffset:i*.47,gaze:(i%3-1)*.1,...overrides[i]})
    used.push(key)
  })
  return used
}


export const pairs={
  handshake:['Bắt tay','shake','nod',1.17],
  greeting:['Chào nhau','bow','salute',1.94],
  handoff:['Trao quà','give','take',1.56],
  collision:['Đẩy và ngã','push','blast',1.58],
  apology:['Xin lỗi và đáp lời','apology','nod',1.74],
  argument:['Tranh luận','debate','refuse',2.12],
  embrace:['Ôm nhau','hug','relief',1.62],
  highfive:['Đập tay','five','wave',1.07]
}
// Pose two characters under the same parent. No previous-frame state is read.
export function duet(a,b,id,t,prop){
  if(!Object.hasOwn(pairs,id))throw new RangeError('Unknown pair '+id)
  const [,first,second,gap]=pairs[id]
  const smooth=(lo,hi)=>T.MathUtils.smoothstep(t,lo,hi)
  const meet=smooth(.08,.68)*(1-smooth(1.24,1.88))
  const d=gap-(id==='embrace'?1.02*meet:id==='handoff'?.28*meet:0)
  a.root.position.set(-d/2,0,0)
  b.root.position.set(d/2,0,0)
  a.root.rotation.y=Math.PI/2
  b.root.rotation.y=-Math.PI/2
  a.play('v_'+first,t,{blink:true})
  b.play('v_'+second,Math.max(0,t-(id==='collision'?.48:.12)),{blink:true,blinkOffset:1.1})
  if(id==='embrace'){
    b.joints['Left Arm'].rotation.x+=1.57*meet
    b.joints['Right Arm'].rotation.x+=.8*meet
    a.joints.Head.rotation.z+=.29*meet
    b.joints.Head.rotation.z+=.28*meet
  }
  if(id==='handshake'||id==='highfive'){
    const high=id==='highfive',f=high?smooth(.06,.58)*(1-smooth(.88,1.36)):meet
    const pitch=high?2.11:1.26+.08*Math.sin(15*t)
    for(const [i,actor] of [a,b].entries()){
      const arm=actor.joints['Right Arm']
      const target=new T.Quaternion().setFromEuler(new T.Euler(pitch,0,-.84))
      arm.quaternion.slerp(target,f)
      actor.joints.Torso.quaternion.slerp(new T.Quaternion(),f);actor.joints.Torso.position.multiplyScalar(1-f)
      if(i)actor.joints.Head.rotation.y+=.12*f
    }
  }
  if(id==='handoff'&&prop){
    const hand=actor=>{
      const p=new T.Vector3()
      for(const side of ['Right Arm','Left Arm']){
        const v=actor.parts[side].localToWorld(new T.Vector3(0,-.95,-.31))
        p.add(actor.root.parent.worldToLocal(v))
      }
      return p.multiplyScalar(.5)
    }
    prop.position.copy(hand(a)).lerp(hand(b),smooth(.85,1.24))
    prop.position.y+=.15
    prop.visible=true
  }
}
