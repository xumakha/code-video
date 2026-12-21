import {startStaticServer} from '../core/render/server.mjs'
import {launchHeadlessBrowser} from '../core/render/browser.mjs'
import {videoPath} from '../core/render/video-path.mjs'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {spawn,execFileSync} from 'node:child_process'
import {once} from 'node:events'
process.env.CODE_VIDEO_DIR ||= path.join(os.homedir(),'Downloads','video 3d','thanh-mau-khong-lo-con-muoi')
const dir='out/skyfly/',mode=process.argv[2]||'sheet',full=mode==='final',name='Thanh-mau-khong-lo-con-muoi'
const {shots,draft}=JSON.parse(fs.readFileSync(dir+'plan.json'))
if(full&&(draft||!JSON.parse(fs.readFileSync(dir+'check.json')).passed))throw Error('Complete sound and QA first')
const srv=await startStaticServer(),browser=await launchHeadlessBrowser()
try{
const page=await browser.newPage()
page.on('pageerror',x=>console.error(x));page.on('console',x=>{if(x.type()==='error')console.error(x.text().slice(-550))})
await page.goto(srv.baseUrl+'/skyfly/index.html?capture=1&aspect=9:16&scale='+(full||mode==='thumb'?2/3:1/3)+(mode==='thumb'?'&thumb=1':''))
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
1.2,3.55,10.57,14.69,16.23,16.99,17.61,18.92,22.26,27.32,29.18,31,33.45,34.76,36.64,38.7,41.56,45.7,49.15,50.67,52.38,53.5,55.23,56.71,58.52,61.93,65.75,68.52,72.18,76.1,16.32,17.23,38.67,52.42,56.63,61.47,76.8,78.54,79.19,80.43,80.74,81.93,82.41,83.38,84.15,85.61,85.93,87.23,88.85,89.2,90.93,91.45,92.52,93.59,93.84,94.54,95.48,96.3,97.28,98.81,99.95,101.76,102.31,103.51,103.92,104.52,105.35,105.64,105.93,106.24,106.94,107.44,108.25,109.16,109.99,110.62,111.08,111.96,112.87,91.56,92.48,93.32,95.42,98.13,101.66,103.71,104.71,105.46,105.91,106.54,112.2,113.166,113.96,114.37,114.96,115.71,116.69,117.27,118.21,118.94,119.8,120.65,121.2,121.91,122.92,124.4,125.2,126.76,129.03,113.74,114.3,115.21,116.48,118.75,119.63,120.89,121.97,122.74,124.38,126.88,129.53,130.18,131.23,132.51,133.45,133.85,134.29,135.06,136.23,137.98,139.14,140.95,142.2,143.74,144.71,145.83,147.31,148.91,149.96,150.91,152.51,154.26,155.18,156.31,157.67,158.62,159.38,160.14,161.41,162.55,163.2,164.82,165.92,166.13,167.53,168.47,169.12,170.12,170.68,171.22,171.83,172.47,173.62,174.67,175.12,175.61,176.12,176.71,176.94]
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
