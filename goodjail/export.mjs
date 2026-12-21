import {startStaticServer} from '../core/render/server.mjs'
import {launchHeadlessBrowser} from '../core/render/browser.mjs'
import {videoPath} from '../core/render/video-path.mjs'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {spawn,execFileSync} from 'node:child_process'
import {once} from 'node:events'
process.env.CODE_VIDEO_DIR ||= path.join(os.homedir(),'Downloads','video 3d','nha-tu-danh-cho-nguoi-tot')
const dir='out/goodjail/',mode=process.argv[2]||'sheet',full=mode==='final',name='Nha-tu-danh-cho-nguoi-tot'
const {shots,draft}=JSON.parse(fs.readFileSync(dir+'plan.json'))
if(full&&(draft||!JSON.parse(fs.readFileSync(dir+'check.json')).passed))throw Error('Complete sound and QA first')
const srv=await startStaticServer(),browser=await launchHeadlessBrowser()
try{
const page=await browser.newPage()
page.on('pageerror',x=>console.error(x));page.on('console',x=>{if(x.type()==='error')console.error(x.text().slice(-550))})
await page.goto(srv.baseUrl+'/goodjail/index.html?capture=1&aspect=9:16&scale='+(full||mode==='thumb'?2/3:1/3)+(mode==='thumb'?'&thumb=1':''))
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
 .6,1.9,2.93,3.86,4.82,5.86,6.58,7.44,8.53,9.41,10.43,11.78,12.93,13.78,15.18,16.26,17.59,18.62,20.91,21.92,22.89,24.19,26.11,27.81,29.77,31.93,32.83,34.1,35.2,36.68,
 37.66,38.97,40.13,41.52,42.77,43.97,44.92,46.21,47.87,49.91,51.12,52.97,54.13,55.01,56.23,58.25,59.65,61.09,61.93,62.99,64.21,65.38,67.81,68.66,69.83,71.21,72.73,74.12,75.98,78.67,
 80.43,81.32,82.64,83.31,84.86,85.75,86.51,87.61,88.73,90.63,91.76,92.61,94.21,95.31,96.78,97.92,99.29,100.53,102.07,103.84,104.92,106.04,107.26,108.19,109.66,110.57,111.81,112.39,113.5,114.83,
 115.31,116.26,117.18,118.23,119.27,120.43,121.65,122.63,123.41,124.54,125.73,126.56,127.33,128.22,129.46,130.69,131.64,132.33,133.24,134.15,135.53]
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
