import {startStaticServer,REPO_ROOT} from '../core/render/server.mjs';
import {launchHeadlessBrowser} from '../core/render/browser.mjs';
import fs from 'node:fs';
fs.mkdirSync('out/valley-ta',{recursive:true})
const srv=await startStaticServer({rootDir:REPO_ROOT}),browser=await launchHeadlessBrowser();
const page=await browser.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1/3});
page.on('pageerror',e=>console.error(e.stack));
async function open(q=''){await page.goto(srv.baseUrl+'/valley-ta/index.html?capture=1&aspect='+(q.includes('block')?'16%3A9':'9%3A16')+q);await page.waitForFunction(()=>window.READY===true,null,{timeout:12000})}
async function png(t,name){
 const data=await page.evaluate(t=>{window.seekTo(t);return document.querySelector('#explainer-canvas').toDataURL().split(',')[1]},t);
 fs.writeFileSync('out/valley-ta/'+name+'.png',Buffer.from(data,'base64'))}
try{
if(process.argv[2]=='block'){for(let i=1;i<=3;i++){await open('&block='+i);await png(0,'b'+i)}}
else{await open();const {shots}=JSON.parse(fs.readFileSync('valley-ta/timing.json','utf8'));
 console.log(await page.evaluate(()=>window.qa));
 let n=0;for(const [i,a] of shots.slice(0,-1).entries())for(const u of (process.argv[2]=='full'?[.01,.5,.98]:[.62]))await png(a+(shots[i+1]-a)*u,'c'+n++);
 await open('&thumb=1');await png(1,'cover')}
}finally{await browser.close();srv.close();process.exit()}
