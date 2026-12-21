import {startStaticServer} from '../core/render/server.mjs'
import {launchHeadlessBrowser} from '../core/render/browser.mjs'
import {videoPath} from '../core/render/video-path.mjs'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {spawn,execFileSync} from 'node:child_process'
import {once} from 'node:events'
process.env.CODE_VIDEO_DIR ||= path.join(os.homedir(),'Downloads','video 3d','thanh-mau-khong-lo')
const dir='out/skyhp/',mode=process.argv[2]||'sheet',full=mode==='final',name='Thanh-mau-khong-lo'
const {shots,draft}=JSON.parse(fs.readFileSync(dir+'plan.json'))
if(full&&(draft||!JSON.parse(fs.readFileSync(dir+'check.json')).passed))throw Error('Complete sound and QA first')
const srv=await startStaticServer(),browser=await launchHeadlessBrowser()
try{
const page=await browser.newPage()
page.on('pageerror',x=>console.error(x));page.on('console',x=>{if(x.type()==='error')console.error(x.text().slice(-550))})
await page.goto(srv.baseUrl+'/skyhp/index.html?capture=1&aspect=9:16&scale='+(full||mode==='thumb'?2/3:1/3)+(mode==='thumb'?'&thumb=1':''))
await page.waitForFunction(()=>window.READY===true,null,{timeout:27000})
const get=async(t,png=false)=>Buffer.from(await page.evaluate(([t,png])=>window.snap(t,png),[t,png]),'base64')
if(mode==='thumb'){
 fs.writeFileSync(dir+'thumb.png',await get(36.1,true))
}else if(mode==='qa'){
 let r=await page.evaluate(()=>window.inspectFilm())
 console.log(r)
 fs.writeFileSync(dir+'contacts.json',JSON.stringify(r,null,2))
}else if(!full){
 const times=process.argv.slice(3).length?process.argv.slice(3).map(Number):[
 .53,1.8,2.59,3.18,3.58,4.52,5.39,6.97,8.42,9.63,10.76,11.52,12.47,13.39,14.25,15.63,16.1,17.47,18.59,19.93,20.76,21.41,22.13,23.97,25.13,26.9,27.92,28.69,29.66,30.79,
 31.71,32.73,33.94,35.85,37.63,38.71,39.99,41.34,41.63,42.17,43.35,44.93,45.69,46.48,47.51,48.54,49.65,50.84,51.77,52.91,53.68,54.63,55.91,57.18,58.58,59.47,60.59,61.63,62.53,63.43,
 64.48,65.84,67.68,68.84,69.68,70.69,71.82,73.15,74.39,75.61,76.45,77.48,78.3,79.6,80.67,81.94,83.77,84.69,85.35,86.28,87.43,88.63,89.61,90.56,91.47,92.24,93.66,94.18,95.63,96.82,
 97.41,98.7,99.7,100.53,102.41,103.5,104.56,106.16,107.89,109.45,110.04,111.47,112.34,114.51,115.72,116.62,117.59,118.69,119.92,120.51,121.6,122.6,123.88,124.43,125.63,126.66,127.51,128.52,129.23,129.81]
 for(let i=0;i<times.length;i++){
 fs.writeFileSync(dir+mode+i+'.jpg',await get(times[i]))
 if((i+1)%30===0||i===times.length-1){
 const a=30*Math.floor(i/30)
 execFileSync('ffmpeg',['-loglevel','error','-y','-start_number',''+a,'-i',dir+mode+'%d.jpg','-vf','scale=180:320,tile=6x'+Math.ceil((i-a+1)/6),'-frames:v','1','-q:v','2',dir+mode+'-grid'+a+'.jpg'])
 console.log('grid',a,times.slice(a,i+1))
 }
 }
}else{
 const files=[]
 for(let o of shots){
 const file='ch'+o.id+'.mp4'
 files.push("file '"+file+"'")
 if(fs.existsSync(dir+file)&&!process.argv.slice(3).includes(''+o.id))continue
 const proc=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-threads','4','-crf','15','-preset','veryfast','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',dir+'work'+file],{stdio:['pipe','ignore','inherit']})
 for(let i=o.start*30;i<o.end*30;i++)if(!proc.stdin.write(await get(i/30)))await once(proc.stdin,'drain')
 proc.stdin.end();if((await once(proc,'exit'))[0])throw Error(file)
 fs.renameSync(dir+'work'+file,dir+file);console.log('Completed',o.id,o.end*30)
 }
 fs.writeFileSync(dir+'film.list',files.join('\n'))
 execFileSync('ffmpeg',['-v','error','-y','-f','concat','-safe','0','-i',dir+'film.list','-i',dir+'mix.wav','-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart',videoPath(name+'.mp4')])
 for(const [a,b] of [['film.srt',name+'.srt'],['thumb.png',name+'.png']])fs.copyFileSync(dir+a,videoPath(b))
}
}finally{await browser.close();await srv.close()}
