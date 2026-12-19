import {startStaticServer,REPO_ROOT} from '../core/render/server.mjs';
import {launchHeadlessBrowser} from '../core/render/browser.mjs';
import assert from 'node:assert/strict';
const s=await startStaticServer({rootDir:REPO_ROOT}),b=await launchHeadlessBrowser();
try {
 const p=await b.newPage({viewport:{width:720,height:1280}});
 await p.goto(s.baseUrl+'/milo/index.html?aspect=9:16&capture=1',{waitUntil:'networkidle'});
 await p.waitForFunction(()=>window.READY);
 const result=await p.evaluate(()=>{
   function sample(t){window.seekTo(t);const a=document.createElement('canvas');a.width=360;a.height=640;const c=a.getContext('2d');c.drawImage(document.querySelector('#explainer-canvas'),0,0,360,640);return c.getImageData(0,0,360,640).data}
   const frames=[.7,3.98,6.3,9.1,15.76,21.2,24.9,28.4,32.1,38.48,43.04,49.01,55.14,58.1,62.49,69.2,73.42,77.12,80.62,82.43,86.13,90.09,93.7,96.84,99.63,102.21,104.58,106.91,109.46,112.47],before=frames.map(sample);
   return frames.filter((t,i)=>{let curr=sample(t),large=0,total=0;for(let j=0;j<curr.length;j++){let d=Math.abs(curr[j]-before[i][j]);total+=d;if(d>10)large++}return large>8||total/curr.length>0.005});
 });
 console.log('Frames with history-dependent rendering',result);
 assert.deepEqual(result,[]);
} finally {await b.close();await s.close()}
