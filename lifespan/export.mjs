import {startStaticServer} from '../core/render/server.mjs'
import {launchHeadlessBrowser} from '../core/render/browser.mjs'
import {videoPath} from '../core/render/video-path.mjs'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {spawn,execFileSync} from 'node:child_process'
import {once} from 'node:events'
process.env.CODE_VIDEO_DIR ||= path.join(os.homedir(),'Downloads','video 3d','cua-hang-ban-tuoi-tho')
const dir='out/lifespan/',mode=process.argv[2]||'sheet',full=mode==='final',name='Cua-hang-ban-tuoi-tho'
const {shots,draft}=JSON.parse(fs.readFileSync(dir+'plan.json'))
if(full&&(draft||!JSON.parse(fs.readFileSync(dir+'check.json')).passed))throw Error('Complete sound and QA first')
const srv=await startStaticServer(),browser=await launchHeadlessBrowser()
try{
const page=await browser.newPage()
page.on('pageerror',x=>console.error(x));page.on('console',x=>{if(x.type()==='error')console.error(x.text().slice(-550))})
await page.goto(srv.baseUrl+'/lifespan/index.html?capture=1&aspect=9:16&scale='+(full||mode==='thumb'?2/3:1/3)+(mode==='thumb'?'&thumb=1':''))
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
 .28,.89,1.73,2.93,3.95,4.46,5.11,6.66,8.23,9.43,10.35,11.7,13.2,14.3,16.16,17.05,18.45,19.65,20.44,21.67,22.95,24.48,26.58,28.43,29.72,31.55,32.6,33.59,34.7,36.45,
 37.83,39.33,40.7,42.23,43.34,44.13,45.38,46.11,46.77,48.04,49,51.43,53.67,55.76,56.63,57.28,58.05,59.26,60.6,61.6,62.59,63.31,64.51,65.53,66.65,68.07,69.5,70.66,71.86,72.74,
 73.53,74.33,75,75.91,76.86,77.74,78.92,81.33,83.35,84.18,85.07,86.5,87.96,89.18,90.52,91.64,93.34,94.85,96.03,97.58,98.84,99.9,101.26,104.63,106.9,108.28,109.7,111.01,112.23,113.35,
 114.13,115.73,117.73,118.34,118.77,119.36,120.51,121.97,123.01,123.96,124.78,125.69,126.49,127.62,128.31,129.63,130.86,131.56,132.26,133.64,134.49,135.64,136.6,137.79]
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
