import {startStaticServer,REPO_ROOT} from '../core/render/server.mjs'
import {launchHeadlessBrowser} from '../core/render/browser.mjs'
import fs from 'node:fs'
const srv=await startStaticServer({rootDir:REPO_ROOT}),browser=await launchHeadlessBrowser()
const page=await browser.newPage({viewport:{width:1080,height:1920}})
page.on('pageerror',e=>console.error(e.stack))
try{
const source=fs.readFileSync('valley-ta/index.html','utf8')
await page.route('**/valley-ta/index.html*',route=>route.fulfill({contentType:'text/html; charset=utf-8',body:source.replace('st.start(update);',`
window.evaluateScene=()=>{
 const audit={...window.qa,frames:0,driving:0,oldRoad:0,maxWheelError:0,maxOldError:0,maxBankIntrusion:0};
 function need(x,msg){if(!x)throw Error(msg)}
 let prev=-100;
 const render=draw;draw=()=>{};
 for(let x=-35.99;x<36;x+=.1){
  audit.maxBankIntrusion=Math.max(audit.maxBankIntrusion,cutY(x,ground(x,0),0)-10.9);
  if(cutY(x,ground(x,0),0)>10.9)audit.cutStart=Math.min(audit.cutStart??36,Math.abs(x))
 }
 for(let f=0;f<Math.round(shots.at(-1)*30);f++){
  let t=f/30;update(t);audit.frames++;
  const i=shots.findLastIndex(q=>q<=t);
  if(i<7)need(!build.visible,'early reveal');
  if(i>=7&&i<13)need(!auto.visible,'vehicle during build')
  for(let j=0;j<6;j++){
    let a=spans[j];if(a.slab.visible)need(a.beam.visible,'slab')
    if(a.beam.visible)need(piers[j].cap.visible&&piers[j+1].cap.visible,'girder')
    if(a.rail.visible)need(a.slab.visible,'rails')
  }
  if(i>=13&&i<=15){
   const {x,y,z}=auto.position;
   need(x>prev&&z+.81<2.83&&spans.every(a=>a.rail.visible&&a.paint.visible)&&base.visible,'lane or stage')
   if(prev>-99)need(x-prev<.35,'trajectory')
   prev=x;audit.driving++;
   for(let w of wheels){
    audit.maxWheelError=Math.max(audit.maxWheelError,Math.abs(y+w.position.y-.34-12.15));
    need(Math.abs(-w.rotation.z*.34-x-54)<.0001,'wheel motion')
   }
  }
  if(i===2){
   audit.oldRoad++;
   for(let w of wheels){
    const v=w.getWorldPosition(new V())
    need(Math.abs(path(v.x)-v.z)<2.25,'old lane')
    audit.maxOldError=Math.max(audit.maxOldError,Math.abs(ground(v.x,v.z)+.069-(v.y-.34*Math.hypot(1,(ground(v.x+.12,v.z)-ground(v.x-.12,v.z))/.24))))
   }
  }
 }
 draw=render;return audit
};
st.start(update);`)}))
await page.goto(srv.baseUrl+'/valley-ta/index.html?capture=1&aspect=9%3A16')
await page.waitForFunction(()=>window.READY)
const report=await page.evaluate(()=>window.evaluateScene())
console.log(report);fs.writeFileSync('out/valley-ta/checks.json',JSON.stringify(report,null,2))
}finally{await browser.close();await srv.close()}
