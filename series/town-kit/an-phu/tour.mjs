import {videoPath} from '../../../core/render/video-path.mjs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'

const route=[
 ['01','An Bình',3],
 ['02','Cổng làng',2.5],
 ['11','Phố buôn bán',2.5],
 ['08','Lớp 10A2',2],
 ['22','Quảng trường',2],
 ['42','Cầu đỏ',2],
 ['ferry','Sông nối hai làng',3,[-253,15,69],[-188,11,70],[-146,1,70],[-114,1,70]],
 ['road','Đường liên xã',4,[-246,9,12],[-122,6,12],[-171,3,12],[-81,3,12]],
 ['gate','An Phú',2.5,[.3,5,57],[.15,4,49],[0,4,36],[0,4,36]],
 ['market','Chợ An Phú',2.5,[.3+40,3,11],[40,2,3.3],[40,2,-6],[40,2,-6]],
 ['home','Nhà Nam',2.5,[-41,3,11],[-39,2.7,4.7],[-40,2,-4],[-40,2,-4]],
 ['life','Máy bán tuổi thọ',2,[46.6,2.4,-33],[46.8,2.1,-35],[47,2,-39],[47,2,-39]],
 ['temple','Đình làng',2.5,[-45,6,59],[-41,5,52],[-40,4,36],[-40,4,36]],
 ['paddy','Cánh đồng',2.5,[-90,10,118],[-80,7,114],[-76,1,89],[-74,1,90]],
 ['bridge','Bến sông',3,[-23,9,78],[-9,6,79],[4,3,72],[14,2,72]],
 ['overview','Chiều xuống',3,[77,99,140],[50,115,150],[0,0,13],[0,0,11]]
]
export async function tour(page){
 const fps=24
 const proc=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-i','pipe:0','-c:v','libx264','-threads','4','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart',videoPath('Tham-quan.mp4')],{stdio:['pipe','ignore','inherit']})
 const finished=once(proc,'close')
 let n=0
 try{
  await page.evaluate(()=>{
   api.resize(1280,720)
   window.tourCanvas=document.createElement('canvas')
   tourCanvas.width=1280;tourCanvas.height=720
  })
  for(const row of route){
   const count=row[2]*fps
   for(let j=0;j<count;j++,n++){
    const image=await page.evaluate(([row,t,u])=>{
     const [id,label,,a,b,c,d]=row
     const interp=(v,w)=>v.map((x,i)=>x+(w[i]-x)*u)
     const opts={progress:u*.74,traffic:false,weather:['bridge','paddy','overview'].includes(id)?'sunset':'day',extras:id!=='road'}
     if(a){opts.from=interp(a,b);opts.to=interp(c,d)}
     if(id==='home'||id==='gate')opts.nam=true
     api.draw(id,t,opts)
     const ctx=tourCanvas.getContext('2d')
     ctx.drawImage(api.renderer.domElement,0,0)
     const shade=ctx.createLinearGradient(0,550,0,720)
     shade.addColorStop(0,'rgba(0,16,23,0)');shade.addColorStop(1,'rgba(0,16,23,.78)')
     ctx.fillStyle=shade;ctx.fillRect(0,550,1280,170)
     ctx.fillStyle='#ffd569';ctx.fillRect(51,621,6,56)
     ctx.fillStyle='#fffcec';ctx.font='900 36px Montserrat';ctx.fillText(label,75,666)
     return tourCanvas.toDataURL('image/jpeg',.955).split(',')[1]
    },[row,n/fps,j/(count-1)])
    if(!proc.stdin.write(Buffer.from(image,'base64')))await once(proc.stdin,'drain')
   }
   console.log(row[0],n)
  }
 }finally{proc.stdin.end()}
 if((await finished)[0])throw Error('Encoding failed')
}
