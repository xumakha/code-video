import fs from 'node:fs'
const {frames,checks}=JSON.parse(fs.readFileSync('out/fair/scene.json'))
const {shots,events}=JSON.parse(fs.readFileSync('fair/timing.json'))
const errors={},total=frames.length
let clearance=100,deck=100,seen=0
function check(v,k){if(!v)errors[k]=(errors[k]||0)+1}
for(const [n,[cam,i,states]] of frames.entries()){
 const [fair,booth,test,rim,seat,ball,lock,bear]=states
 const a=-rim[4],q=a-seat[4]
 check(cam[0].every(Number.isFinite),'camera')
 if(test[6]&&i===22)check(1.06-.8*Math.cos(a)-.22*Math.cos(q)-.13*Math.abs(Math.sin(q))>.017,'swing clearance')
 if(test[6]&&i!==22)clearance=Math.min(clearance,1.06-.8*Math.cos(a)-.22*Math.cos(q)-.13*Math.abs(Math.sin(q)))
 if(i===0||i===16)check(!ball[6]&&Math.abs(q-Math.PI)<1e-5,'inversion')
 if(i>=24&&i<=26)check(Math.abs(q)<.035&&ball[6]&&Math.abs(ball[2]-(1.06-.8*Math.cos(a)-.107*Math.cos(q)))<.00001,'stability')
 if(i===14)check(ball[2]>=.0319,'bounce')
 if(i===36){
  seen++
  for(const p of states.slice(20,28)){
    check(Math.abs(Math.hypot(p[0],p[2]-9.6)-7.2)<.0001&&p.slice(3,6).every(x=>x===0),'cabins')
    deck=Math.min(deck,p[2]-2.2)
  }
 }
}
for(let k=0;k<6;k+=2)check(checks[k][2][3][4]===checks[k+1][2][3][4],'paired angles')
for(let j=0;j<40;j++){
 const [c,,m]=frames[Math.round(shots[13]*30)+j],[c2,,m2]=frames[Math.round(shots[24]*30)+j]
 check(JSON.stringify(c)===JSON.stringify(c2)&&m[3][4]===m2[3][4],'comparison')
}
check(clearance>.031&&deck>.199,'clearance')
check(total===Math.round(shots.at(-1)*30)&&total<=2700&&total>=2400&&events.length===20,'duration')
console.log({total,errors,clearance,deck,seen})
if(Object.keys(errors).length)process.exitCode=1
fs.writeFileSync('out/fair/audit.json',JSON.stringify({errors,total,clearance,deck,seen}))
