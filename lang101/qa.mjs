import {startStaticServer,REPO_ROOT} from '../core/render/server.mjs';
import {launchHeadlessBrowser} from '../core/render/browser.mjs';
import fs from 'node:fs';
const s=await startStaticServer({rootDir:REPO_ROOT}),b=await launchHeadlessBrowser(),p=await b.newPage({viewport:{width:720,height:1280}});
p.on('pageerror',e=>console.error(e.message,e.stack));p.on('console',m=>{if(m.type()==='error')console.error(m.text())});
for(const thumb of [false,true]){
await p.goto(s.baseUrl+'/lang101/index.html?aspect=9:16&capture=1'+(thumb?'&thumb=1':''),{waitUntil:'networkidle'});
await p.waitForFunction(()=>window.READY,null,{timeout:9000});
for(let t of thumb?['thumb']:[1.8,5.5,8.9,12.8,15,18,21,24,27,29.9,31.8,33.8,37.6,39.4,40.7,42,45,48,51,54,57,59,64,68,71.8,74,78,81,83,87.94,89,95,97,103,105,108,110,113,116,120]){
 const data=await p.evaluate(t=>{window.seekTo(+t||1);const a=document.createElement('canvas');a.width=720;a.height=1280;a.getContext('2d').drawImage(document.getElementById('explainer-canvas'),0,0,720,1280);return a.toDataURL('image/jpeg',.96).split(',')[1]},t);
 fs.writeFileSync('out/lang101/qa'+t+'.jpg',Buffer.from(data,'base64'))
}}
await b.close();process.exit()
