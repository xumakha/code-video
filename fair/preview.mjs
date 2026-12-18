import {startStaticServer,REPO_ROOT} from '../core/render/server.mjs'
import {launchHeadlessBrowser} from '../core/render/browser.mjs'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
const dir='out/fair/',srv=await startStaticServer({rootDir:REPO_ROOT}),browser=await launchHeadlessBrowser()
const page=await browser.newPage({viewport:{width:1080,height:1920}})
const wide=process.argv.includes('wide'),full=process.argv.includes('full')
page.on('pageerror',err=>console.log(err.stack))
async function open(q=''){
 await page.goto(srv.baseUrl+'/fair/index.html?capture=1&aspect='+(wide||q.includes('angle')?'16%3A9':'9%3A16')+q);
 await page.waitForFunction(()=>window.READY,null,{timeout:8000})}
async function capture(t,name,w){
 const data=await page.evaluate(([t,w])=>{
 if(t<0)window.checkFrame(-t-1);else window.seekTo(t);const src=document.getElementById('explainer-canvas'),c=document.createElement('canvas');
 c.width=w;c.height=Math.round(w*src.height/src.width);
 const ctx=c.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(src,0,0,c.width,c.height);
 return c.toDataURL().split(',')[1]},[t,w])
 fs.writeFileSync(dir+name+'.png',Buffer.from(data,'base64'))}
function sheet(src,filter,name){execFileSync('ffmpeg',['-loglevel','error','-y','-i',dir+src+'%d.png','-vf',filter,'-frames:v','1',dir+name+'.png'])}
try{
 if(process.argv.includes('block')){
 
 
 await open('&thumb=1');await capture(0,'thumbnail',720)
 }
 await open()
 const {shots}=JSON.parse(fs.readFileSync('fair/timing.json','utf8'))
 for(let i=0;i<6;i++)await capture(-1-i,'check'+i,360)
 sheet('check','scale=208:370,tile=2x3','pairs')
 const prefix=wide?'w':full?'f':'p'
 let n=0
 for(const [i,a] of shots.slice(0,-1).entries())for(const u of full?[.012,.5,.985]:[.59])await capture(a+u*(shots[i+1]-a),prefix+n++,wide?640:360)
 sheet(prefix,wide?'scale=300:168,tile=4x7':full?'scale=108:192,tile=12x10':'scale=166:296,tile=8x5',wide?'wide':full?'all':'preview')
}finally{await browser.close();await srv.close()}
