import {startStaticServer,REPO_ROOT} from '../core/render/server.mjs';
import {launchHeadlessBrowser} from '../core/render/browser.mjs';
import assert from 'node:assert/strict';
const s=await startStaticServer({rootDir:REPO_ROOT}),b=await launchHeadlessBrowser();
try {
 const p=await b.newPage({viewport:{width:720,height:1280}});
 await p.goto(s.baseUrl+'/dongho/index.html?aspect=9:16&capture=1',{waitUntil:'networkidle'});
 await p.waitForFunction(()=>window.READY);
 const result=await p.evaluate(()=>{
   function sample(t){window.seekTo(t);const a=document.createElement('canvas');a.width=360;a.height=640;const c=a.getContext('2d');c.drawImage(document.querySelector('#explainer-canvas'),0,0,360,640);return c.getImageData(0,0,360,640).data}
   const frames=[1.3,6,9,11.93,19,29,36,43,47,50.12,56,59.14,64,68,74,78,83,87,92,101,108.1,113,116],before=frames.map(sample);
   return frames.filter((t,i)=>{let curr=sample(t),large=0,total=0;for(let j=0;j<curr.length;j++){let d=Math.abs(curr[j]-before[i][j]);total+=d;if(d>10)large++}return large>8||total/curr.length>0.005});
 });
 console.log('Frames with history-dependent rendering',result);
 assert.deepEqual(result,[]);
} finally {await b.close();await s.close()}
