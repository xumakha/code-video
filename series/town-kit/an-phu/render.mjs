import {startStaticServer} from '../../../core/render/server.mjs'
import {launchHeadlessBrowser} from '../../../core/render/browser.mjs'

import {tour} from './tour.mjs'
import fs from 'node:fs'


const browser=await launchHeadlessBrowser()
const server=await startStaticServer()
const file=process.argv[2]??'check',dir='out/an-phu/'
fs.mkdirSync(dir,{recursive:true})
try{
 const page=await browser.newPage()
 const assets=new Set()
 page.on('response',r=>{if(r.ok())assets.add(new URL(r.url()).pathname)})
 page.on('pageerror',e=>console.error(e.message,e.stack?.slice(0,340)))
 page.on('console',msg=>{if(msg.type()==='error')console.log(msg.text().slice(0,230))})
 await page.goto(server.baseUrl+'/series/town-kit/an-phu/?capture')
 await page.waitForFunction(()=>window.READY,null,{timeout:40000})
 console.log('Ready')
 fs.writeFileSync(dir+'used.json',JSON.stringify([...assets]))
 const resize=(w,h)=>page.evaluate(([w,h])=>api.resize(w,h),[w,h])
 async function snap(id,t=1,opts={}){
   const jpg=await page.evaluate(([id,t,opts])=>{
     api.draw(id,t,opts)
     return api.renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1]
   },[id,t,opts])
   return Buffer.from(jpg,'base64')
 }
 if(file==='film')await tour(page)
 if(file==='check'){
  console.log('Montserrat',await page.evaluate(()=>document.fonts.check('900 100px Montserrat','TRƯỜNG THPT AN BÌNH')))

  await resize(2400,1200)
  const atlas=await page.evaluate(async()=>{
    const T=await import('three')
    const top=new T.OrthographicCamera(-400,400,200,-200,.1,700)
    top.position.set(-218,410,4);top.up.set(0,0,-1);top.lookAt(-218,0,4)
    api.map.update(0,{id:'valley',target:[-218,0,4],wide:true,extras:false})
    api.world.fog.density=0
    api.renderer.render(api.world,top)
    return api.renderer.domElement.toDataURL('image/jpeg',.95).split(',')[1]
  })
  fs.writeFileSync(dir+'atlas.jpg',Buffer.from(atlas,'base64'))
  await resize(288,512)
  const all=await page.evaluate(()=>api.map.places.map(p=>({...p,anchor:api.map.mark(p.id),camera:api.map.shot(p.id,'wide',9/16,.38)})));fs.writeFileSync(dir+'places.json',JSON.stringify(all));for(const [i,p] of all.entries())fs.writeFileSync(dir+i+'.jpg',await snap(p.id,1.2,{nam:!p.A,progress:.38}))
  console.log(await page.evaluate(()=>api.renderer.info.render))
  await resize(1280,720)
  fs.writeFileSync(dir+'view.jpg',await snap('valley'))
  const first=await snap('home',2,{weather:'rain',nam:true})
  await snap('clinic',7)
  const second=await snap('home',2,{weather:'rain',nam:true});fs.writeFileSync(dir+'one.jpg',first);fs.writeFileSync(dir+'two.jpg',second);if(!first.equals(second))console.warn('Rain replay changed. Inspect one.jpg and two.jpg.')
 }
}finally{await browser.close();await server.close()}
