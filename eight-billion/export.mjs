import {startStaticServer,REPO_ROOT} from '../core/render/server.mjs';
import {launchHeadlessBrowser} from '../core/render/browser.mjs';
import {videoPath} from '../core/render/video-path.mjs';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import fs from 'node:fs';
const srv=await startStaticServer({rootDir:REPO_ROOT}), b=await launchHeadlessBrowser(),p=await b.newPage({viewport:{width:1080,height:1920}});
p.on('pageerror', e=>console.log(e.stack));
await p.goto(srv.baseUrl+'/eight-billion/index.html?aspect=9:16&capture=1',{waitUntil:'networkidle'});
await p.waitForFunction(()=>window.READY);
const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-vcodec','mjpeg','-framerate','30','-i','-','-i','out/eight-mix.wav','-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-af','afade=t=out:st=30.7:d=0.88','-t','31.6','-movflags','+faststart',videoPath('eight-billion.mp4')],{stdio:['pipe','ignore','inherit']});
for(let i=0;i<948;i++){
const data=await p.evaluate(async f=>{await window.seekTo(f/30);return document.querySelector('canvas').toDataURL('image/jpeg',.95).split(',')[1]},i);
const buf=Buffer.from(data,'base64');if(i===88)fs.writeFileSync(videoPath('thumbnail.jpg'),buf);
if(!ff.stdin.write(buf))await once(ff.stdin,'drain');
if(i%90===0)console.log(i,buf.length);
}
ff.stdin.end();const [code]=await once(ff,'exit');await b.close();process.exit(code)
