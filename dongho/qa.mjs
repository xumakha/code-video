import {startStaticServer,REPO_ROOT} from '../core/render/server.mjs';
import {launchHeadlessBrowser} from '../core/render/browser.mjs';
import fs from 'node:fs';
const s=await startStaticServer({rootDir:REPO_ROOT}),b=await launchHeadlessBrowser(),p=await b.newPage({viewport:{width:720,height:1280}});
p.on('pageerror',e=>console.error(e.message,e.stack));p.on('console',m=>{if(m.type()==='error')console.error(m.text())});
for(const thumb of [false,true]){
await p.goto(s.baseUrl+'/dongho/index.html?aspect=9:16&capture=1'+(thumb?'&thumb=1':''),{waitUntil:'networkidle'});
await p.waitForFunction(()=>window.READY,null,{timeout:9000});
for(let t of thumb?['thumb']:[0.6, 3.23, 4.4, 6.7, 9, 10.33, 12.11, 13.2, 15, 16.6, 18, 21.84, 23.6, 24.8, 26.7, 28, 30.7, 33.3, 36.1, 37.73, 39.1, 43, 45.7, 47.3, 49, 52.4, 53.43, 56, 59.17, 61.65, 64.7, 66.76, 69.73, 72, 74, 75.55, 77.5, 79.1, 80.4, 82.1, 84, 87, 89.5, 92.5, 93.76, 95.32, 97.68, 99.29, 103.6, 108.34, 111.66, 112.51, 115.76, 117.76, 119.41, 120.97, 122.015, 122.42, 124.27, 126.47, 127.98, 128.45, 129.9, 131.2]){
 const data=await p.evaluate(t=>{{const M=window.editMap;let j=M.findIndex(e=>e[0]>t);let [a,b]=M[j-1]||[0,0],[c,d]=M[j]||[132,132];window.seekTo(j>0?b+(t-a)*(d-b)/(c-a):1)};const a=document.createElement('canvas');a.width=720;a.height=1280;a.getContext('2d').drawImage(document.getElementById('explainer-canvas'),0,0,720,1280);return a.toDataURL('image/jpeg',.96).split(',')[1]},t);
 fs.writeFileSync('out/dongho/qa'+t+'.jpg',Buffer.from(data,'base64'))
}}
await b.close();process.exit()
