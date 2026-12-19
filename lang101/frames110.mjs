import {startStaticServer,REPO_ROOT} from '../core/render/server.mjs';
import {launchHeadlessBrowser} from '../core/render/browser.mjs';

import fs from 'node:fs';
import {createHash} from 'node:crypto';

const base='out/lang101/',dir=base+'110-'+createHash('sha256').update(fs.readFileSync('lang101/index.html')).update(fs.readFileSync(base+'cues.json')).digest('hex').slice(0,10)+'/';
fs.mkdirSync(dir,{recursive:true});
const s=await startStaticServer({rootDir:REPO_ROOT}),b=await launchHeadlessBrowser(),p=await b.newPage({viewport:{width:720,height:1280}}),errors=[];
p.on('pageerror',e=>errors.push(e.message));
{
await p.goto(s.baseUrl+'/lang101/index.html?aspect=9:16&capture=1',{waitUntil:'networkidle'});
await p.waitForFunction(()=>window.READY);
await p.evaluate(()=>{let a=document.createElement('canvas');a.width=720;a.height=1280;let g=a.getContext('2d',{alpha:false});g.imageSmoothingQuality='high';window.capture=i=>{window.seekTo(i*11/300);g.drawImage(document.getElementById('explainer-canvas'),0,0,720,1280);return a.toDataURL('image/jpeg',.965).split(',')[1]}});
for(let i=0;i<3355;i++){
 const path=dir+String(i).padStart(4,'0')+'.jpg';
 if(fs.existsSync(path))continue;
 const frame=Buffer.from(await p.evaluate(i=>window.capture(i),i),'base64');
 if(errors.length)throw new Error(errors.join(' '));
 fs.writeFileSync(path+'.tmp',frame);fs.renameSync(path+'.tmp',path);
 if(i%300===0)console.log('frame',i)
}}
await b.close();await s.close();
console.log(dir);process.exit(0)
