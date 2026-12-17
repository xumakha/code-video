import {startStaticServer} from '../core/render/server.mjs'
import {launchHeadlessBrowser} from '../core/render/browser.mjs'
import {videoPath} from '../core/render/video-path.mjs'
import fs from 'node:fs'
import {spawn,execFileSync} from 'node:child_process'
import {once} from 'node:events'
const mode=process.argv[2]||'sheet', full=mode==='final',fps=full?30:12,dir='out/promise/',srv=await startStaticServer(),browser=await launchHeadlessBrowser()
const page=await browser.newPage()
page.on('pageerror',x=>console.error(x));page.on('console',x=>{if(x.type()==='error')console.error(x.text().slice(-660))})
try{
const {frames,shots,events,draft}=JSON.parse(fs.readFileSync(dir+"plan.json"))
if(full&&draft)throw Error("Draft timings")
await page.goto(srv.baseUrl+'/promise/index.html?capture=1&aspect=9:16&scale='+(full||mode==='thumb'?2/3:1/3)+(mode==='thumb'?'&thumb=1':''))
await page.waitForFunction(()=>window.READY===true,null,{timeout:90000})
const get=async(t,png=false)=>Buffer.from(await page.evaluate(([t,png])=>window.snap(t,png),[t,png]),'base64')
if(mode==='reel'){
 const ranges=[...events.map(o=>[o.time-.51,o.time+.77]),...[ [49,1,3.8],[50,1.86,5.42],[19,.15,1.55],[20,0,2.79],[35,3.12,4.93],[37,2,6.86],[38,0,7.78],[40,.09,1.7],[41,1.28,3.55],[48,9.12,11.63]].map(([id,x,y])=>{let o=shots.find(s=>s.id===id);return [o.start+x,o.start+y]})].sort((a,b)=>a[0]-b[0])
 const p=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','12','-vcodec','mjpeg','-i','-','-pix_fmt','yuv420p','-c:v','libx264','-preset','veryfast','-crf','18',dir+'reel.mp4'],{stdio:['pipe','ignore','inherit']})
 for(let [x,y] of ranges)for(let z=x;z<y;z+=1/12)if(!p.stdin.write(await get(z)))await once(p.stdin,'drain')
 p.stdin.end();if((await once(p,'exit'))[0])throw Error('reel')
}else if(['qa','sheet','details'].includes(mode)){
 const qa=await page.evaluate(()=>window.inspectWorld())
 console.log(qa.errors,qa.frames,qa.contacts)
 fs.writeFileSync(dir+'geometry.json',JSON.stringify(qa,null,2))
 if(mode!=='qa'){
 const times=mode==='sheet'?shots.flatMap(o=>[o.at+(o.sayEnd-o.at)*.46,o.end-.34]):process.argv.slice(3).map(k=>{let [id,offset]=k.split(':').map(Number);return shots.find(o=>o.id===id).start+offset})
 for(let i=0;i<times.length;i++){
 fs.writeFileSync(dir+mode+i+'.jpg',await get(times[i]))
 if((i+1)%36===0||i===times.length-1){
 let a=36*Math.floor(i/36)
 execFileSync('ffmpeg',['-loglevel','error','-y','-start_number',''+a,'-i',dir+mode+'%d.jpg','-vf','scale=162:288,tile=6x'+Math.ceil((i-a+1)/6),'-frames:v','1','-q:v','2',dir+mode+'-grid'+a+'.jpg'])
 console.log('grid',a)
 }}
 }
}else if(mode==='thumb'){
 fs.writeFileSync(dir+'thumb.png',await get(33.5,true))
 fs.copyFileSync(dir+'thumb.png',videoPath('Moi-loi-hua.png'))
}else{
 const bounds=[0,...shots.map(o=>Math.round(o.end*fps))]
 const files=[]
 if(full)fs.copyFileSync(dir+'film.srt',videoPath('Moi-loi-hua.srt'))
 for(let n=1;n<bounds.length;n++){
 const file=(full?'pose2-':mode)+n+'.mp4';files.push("file '"+file+"'")
 if(fs.existsSync(dir+file)&&(!process.argv[3]||!process.argv.slice(3).includes(''+n)))continue
 const proc=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate',''+fps,'-vcodec','mjpeg','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-threads','4','-crf',full?'15':'20','-preset','veryfast','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',dir+'temp'+file],{stdio:['pipe','ignore','inherit']})
 for(let i=bounds[n-1];i<bounds[n];i++)if(!proc.stdin.write(await get(i/fps)))await once(proc.stdin,'drain')
 proc.stdin.end();if((await once(proc,'exit'))[0])throw Error(file)
 fs.renameSync(dir+'temp'+file,dir+file);console.log('shot',n,bounds[n])
 }
 fs.writeFileSync(dir+mode+'.list',files.join('\n'))
 execFileSync('ffmpeg',['-loglevel','error','-y','-f','concat','-safe','0','-i',dir+mode+'.list','-i',dir+'mix.wav','-c:v','copy','-c:a','aac','-b:a','192k','-t',''+(frames/30),'-movflags','+faststart',full?videoPath('Moi-loi-hua.mp4'):dir+'preview.mp4'])
}
}finally{await browser.close();await srv.close()}
