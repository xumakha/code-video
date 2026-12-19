import {startStaticServer,REPO_ROOT} from '../core/render/server.mjs';
import {launchHeadlessBrowser} from '../core/render/browser.mjs';
import fs from 'node:fs';import assert from 'node:assert/strict';
const s=await startStaticServer({rootDir:REPO_ROOT}),b=await launchHeadlessBrowser();
try {
 const p=await b.newPage({viewport:{width:720,height:1280}});
 await p.goto(s.baseUrl+'/dongho/index.html?aspect=9:16&capture=1',{waitUntil:'networkidle'});
 await p.waitForFunction(()=>window.READY);
 const result=await p.evaluate(()=>{
   function sample(t){window.seekTo(t);return document.querySelector('#explainer-canvas').toDataURL('image/jpeg',.95)}
   const frames=[1.3,6,9,11.93,19,29,36,43,47,50.12,56,59.14,64,68,74,78,83,87,92,101,108.1,113,116],before=frames.map(sample);
   return frames.map((t,i)=>[t,before[i],sample(t)]).filter(r=>r[1]!==r[2]);
 });
 for(let [t,a,b] of result){for(let [i,im] of [a,b].entries())fs.writeFileSync('out/dongho/dif'+t+'-'+i+'.jpg',Buffer.from(im.split(',')[1],'base64'))}
 console.log(result.map(r=>r[0]))
} finally {await b.close();await s.close()}
