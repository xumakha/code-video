import {startStaticServer,REPO_ROOT} from '../core/render/server.mjs';
import {launchHeadlessBrowser} from '../core/render/browser.mjs';
import fs from 'node:fs';
const s=await startStaticServer({rootDir:REPO_ROOT}),b=await launchHeadlessBrowser(),p=await b.newPage({viewport:{width:720,height:1280}});
p.on('pageerror',e=>console.error(e.message,e.stack));p.on('console',m=>{if(m.type()==='error')console.error(m.text())});
for(const thumb of [false,true]){
await p.goto(s.baseUrl+'/milo/index.html?aspect=9:16&capture=1'+(thumb?'&thumb=1':''),{waitUntil:'networkidle'});
await p.waitForFunction(()=>window.READY,null,{timeout:9000});
for(let t of thumb?['thumb']:[0.2, 2.55, 4.52, 5.5, 6.59, 8.6, 10.52, 12.92, 15.1, 18, 20.67, 22.22, 23.8, 25.13, 26.53, 27.74, 30.47, 31.67, 32.53, 35.62, 36.84, 38.47, 40.28, 42.36, 45, 47.14, 48.45, 50.14, 51.77, 53.31, 54.68, 57.32, 58.77, 60.82, 62.34, 64.69, 66.43, 67.13, 69.5, 73.55, 75.63, 78.78, 81.74, 84.35, 86.45, 87.74, 89.89, 91, 92.89, 94.57, 96.13, 97.77, 98.83, 99.92, 100.81, 102.73, 104.36, 105.92, 107, 108, 109.5, 111.48, 112.33, 112.97]){
 const data=await p.evaluate(t=>{window.seekTo(+t||1);const a=document.createElement('canvas');a.width=720;a.height=1280;a.getContext('2d').drawImage(document.getElementById('explainer-canvas'),0,0,720,1280);return a.toDataURL('image/jpeg',.96).split(',')[1]},t);
 fs.writeFileSync('out/milo/qa'+t+'.jpg',Buffer.from(data,'base64'))
}}
await b.close();process.exit()
