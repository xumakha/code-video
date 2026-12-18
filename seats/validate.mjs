import {startStaticServer,REPO_ROOT} from '../core/render/server.mjs'
import {launchHeadlessBrowser} from '../core/render/browser.mjs'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
const dir='out/seats/',srv=await startStaticServer({rootDir:REPO_ROOT}),browser=await launchHeadlessBrowser()
const page=await browser.newPage({viewport:{width:1080,height:1920}})
const wide=process.argv.includes('wide'),full=process.argv.includes('full')
page.on('pageerror',err=>console.log(err.stack))
async function open(q=''){
 await page.goto(srv.baseUrl+'/seats/index.html?capture=1&aspect='+(wide||q.includes('angle')?'16%3A9':'9%3A16')+q);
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
 await open()
 const result=await page.evaluate(()=>window.test())
 console.log(result);fs.writeFileSync(dir+'audit.json',JSON.stringify(result))
 if(Object.keys(result.errors).length)process.exitCode=1
 const timing=JSON.parse(fs.readFileSync('seats/timing.json','utf8'))
 for(const [i,t] of [timing.shots[14]+1.9,...[0,.32,.68,.85,.91,1.03].map(x=>x+timing.hits[1])].entries())await capture(t,'test'+i,360)
 sheet('test','scale=180:320,tile=7x1','goals')
}finally{await browser.close();await srv.close()}