import {startStaticServer} from '../core/render/server.mjs'
import {launchHeadlessBrowser} from '../core/render/browser.mjs'
import {videoPath} from '../core/render/video-path.mjs'
import fs from 'node:fs'
import {spawn,execFileSync} from 'node:child_process'
import {once} from 'node:events'
const mode=process.argv[2]||'sheet', full=mode==='final',fps=full?30:12,dir='out/town/',srv=await startStaticServer(),browser=await launchHeadlessBrowser()
const page=await browser.newPage()
page.on('pageerror',x=>console.error(x));page.on('console',x=>{if(x.type()==='error')console.error(x.text().slice(-660))})
try{
await page.goto(srv.baseUrl+'/midnight/index.html?capture=1&aspect=9:16&scale='+(full||mode==='thumb'?2/3:1/3)+(mode==='thumb'?'&thumb=1':''))
await page.waitForFunction(()=>window.READY===true)
const get=async(t,png=false)=>Buffer.from(await page.evaluate(([t,png])=>window.snap(t,png),[t,png]),'base64')
if(mode==='qa'){
 const qa=await page.evaluate(()=>window.inspectWorld())
 console.log(qa.errors,qa.samples,qa.minFoot,qa.maxFoot)
 fs.writeFileSync(dir+'geometry.json',JSON.stringify(qa,null,2))
 for(let i=0;i<3;i++)fs.writeFileSync(dir+'plan'+i+'.png',Buffer.from(await page.evaluate(i=>window.planView(i),i),'base64'))
 if(qa.errors.length)process.exitCode=1
}else if(mode==='sheet'){
 const times=process.argv.slice(3).map(Number)
 if(!times.length)times.push(0,2,4.6,5.8,6.44,8.2,9.37,12,15,18,21.58,23.23,24.14,25.71,26.33,27.73,30.6,33.4,34.7,37,39.1,40.7,41.7,43,45.07,47.54,51.2,54.1,57,60.5,63.54,65,67,70,74,78.75)
 for(let i=0;i<times.length;i++)fs.writeFileSync(dir+'shot'+i+'.jpg',await get(times[i]))
 execFileSync('ffmpeg',['-loglevel','error','-y','-i',dir+'shot%d.jpg','-vf','scale=174:310,tile=6x'+Math.ceil(times.length/6),'-frames:v','1','-q:v','2',dir+'sheet.jpg'])
}else if(mode==='thumb'){
 fs.writeFileSync(dir+'thumb.png',await get(33.5,true))
 fs.copyFileSync(dir+'thumb.png',videoPath('Sau-12-gio-dem.png'))
}else{
 const bounds=[0,4,10,14.33,21,26,32,36,40,44,49,56,60,64,68,73,77,80].map(n=>Math.round(n*fps))
 const files=[]
 if(full)fs.copyFileSync(dir+'town.srt',videoPath('Sau-12-gio-dem.srt'))
 for(let n=1;n<bounds.length;n++){
 const file=mode+n+'.mp4';files.push("file '"+file+"'")
 if(fs.existsSync(dir+file)&&(!process.argv[3]||!process.argv.slice(3).includes(''+n)))continue
 const proc=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate',''+fps,'-vcodec','mjpeg','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-threads','4','-crf',full?'15':'20','-preset','veryfast','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',dir+'temp'+file],{stdio:['pipe','ignore','inherit']})
 for(let i=bounds[n-1];i<bounds[n];i++)if(!proc.stdin.write(await get(i/fps)))await once(proc.stdin,'drain')
 proc.stdin.end();if((await once(proc,'exit'))[0])throw Error(file)
 fs.renameSync(dir+'temp'+file,dir+file);console.log('shot',n,bounds[n])
 }
 fs.writeFileSync(dir+mode+'.list',files.join('\n'))
 execFileSync('ffmpeg',['-loglevel','error','-y','-f','concat','-safe','0','-i',dir+mode+'.list','-i',dir+'mix.wav','-c:v','copy','-c:a','aac','-b:a','192k','-t','80','-movflags','+faststart',full?videoPath('Sau-12-gio-dem.mp4'):dir+'preview.mp4'])
}
}finally{await browser.close();await srv.close()}
