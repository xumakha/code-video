import {startStaticServer,REPO_ROOT} from '../core/render/server.mjs';
import {launchHeadlessBrowser} from '../core/render/browser.mjs';
import assert from 'node:assert/strict';
const s=await startStaticServer({rootDir:REPO_ROOT}),b=await launchHeadlessBrowser();
try {
 const p=await b.newPage({viewport:{width:720,height:1280}});
 await p.goto(s.baseUrl+'/lang101/index.html?aspect=9:16&capture=1',{waitUntil:'networkidle'});
 await p.waitForFunction(()=>window.READY);
 const result=await p.evaluate(()=>{
   function sample(t){window.seekTo(t);return document.querySelector('#explainer-canvas').toDataURL('image/jpeg',.95)}
   const frames=[5.5,19,29,43,60,83,101,113,119],before=frames.map(sample);
   return frames.filter((t,i)=>sample(t)!==before[i]);
 });
 console.log('Frames with history-dependent rendering',result);
 assert.deepEqual(result,[]);
} finally {await b.close();await s.close()}
