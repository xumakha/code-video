import {startStaticServer,REPO_ROOT} from '../core/render/server.mjs';
import {launchHeadlessBrowser} from '../core/render/browser.mjs';
import {videoPath} from '../core/render/video-path.mjs';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
process.env.CODE_VIDEO_DIR ||= 'D:/Downloads/video 30/dong-ho-dem-nguoc';
const base='out/dongho/',dest=videoPath('Dong-ho-dem-nguoc.mp4'),dir=base+createHash('sha256').update(fs.readFileSync('dongho/index.html')).update(fs.readFileSync(base+'cues.json')).digest('hex').slice(0,10)+'/';
fs.mkdirSync(dir,{recursive:true});
const s=await startStaticServer({rootDir:REPO_ROOT}),b=await launchHeadlessBrowser(),p=await b.newPage({viewport:{width:720,height:1280}}),errors=[];
p.on('pageerror',e=>errors.push(e.message));
for(const thumb of [true,false]){
await p.goto(s.baseUrl+'/dongho/index.html?aspect=9:16&capture=1'+(thumb?'&thumb=1':''),{waitUntil:'networkidle'});
await p.waitForFunction(()=>window.READY);
await p.evaluate(()=>{let a=document.createElement('canvas');a.width=720;a.height=1280;let g=a.getContext('2d',{alpha:false});g.imageSmoothingQuality='high';window.capture=i=>{window.seekTo(i/30);g.drawImage(document.getElementById('explainer-canvas'),0,0,720,1280);return a.toDataURL('image/jpeg',.965).split(',')[1]}});
for(let i=0;i<(thumb?1:3531);i++){
 const path=thumb?videoPath('thumbnail.jpg'):dir+String(i).padStart(4,'0')+'.jpg';
 if(!thumb&&fs.existsSync(path))continue;
 const frame=Buffer.from(await p.evaluate(i=>window.capture(i),i),'base64');
 if(errors.length)throw new Error(errors.join(' '));
 fs.writeFileSync(path+'.tmp',frame);fs.renameSync(path+'.tmp',path);
 if(i%300===0)console.log('frame',i)
}}
await b.close();await s.close();
execFileSync('ffmpeg',['-y','-v','error','-framerate','30','-i',dir+'%04d.jpg','-i',base+'final.wav','-vf','scale=out_color_matrix=bt709:in_range=full:out_range=tv,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','16','-color_primaries','bt709','-colorspace','bt709','-color_trc','bt709','-c:a','aac','-b:a','192k','-movflags','+faststart','-t','117.7',dest],{stdio:'inherit'});
execFileSync('ffmpeg',['-y','-v','error','-i',dest,'-i',base+'clean.wav','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart',videoPath('Dong-ho-dem-nguoc-khong-nhac.mp4')],{stdio:'inherit'});
console.log(dest);process.exit(0)
