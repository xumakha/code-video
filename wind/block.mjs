import {startStaticServer,REPO_ROOT} from '../core/render/server.mjs'
import {launchHeadlessBrowser} from '../core/render/browser.mjs'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
const dir='out/wind/',srv=await startStaticServer({rootDir:REPO_ROOT}),browser=await launchHeadlessBrowser()
const page=await browser.newPage({viewport:{width:1080,height:1920}})
const wide=process.argv.includes('wide'),full=process.argv.includes('full')
page.on('pageerror',err=>console.log(err.stack))
async function open(q=''){
 await page.goto(srv.baseUrl+'/out/wind/block.html?capture=1&aspect='+(wide||q.includes('angle')?'16%3A9':'9%3A16')+q);
 await page.waitForFunction(()=>window.READY,null,{timeout:8000})}
async function capture(t,name,w){
 const data=await page.evaluate(([t,w])=>{
 window.seekTo(t);const src=document.getElementById('explainer-canvas'),c=document.createElement('canvas');
 c.width=w;c.height=Math.round(w*src.height/src.width);
 const ctx=c.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(src,0,0,c.width,c.height);
 return c.toDataURL().split(',')[1]},[t,w])
 fs.writeFileSync(dir+name+'.png',Buffer.from(data,'base64'))}
function sheet(src,filter,name){execFileSync('ffmpeg',['-loglevel','error','-y','-i',dir+src+'%d.png','-vf',filter,'-frames:v','1',dir+name+'.png'])}
try{
 if(process.argv.includes('block')){
 for(let i=1;i<=3;i++){await open('&angle='+i);await capture(0,'block'+(i-1),640)}
 sheet('block','scale=450:254,tile=1x3','site')
}
}finally{await browser.close();await srv.close()}
