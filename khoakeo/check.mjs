import {launchHeadlessBrowser} from '../core/render/browser.mjs'
import {startStaticServer} from '../core/render/server.mjs'
import fs from 'node:fs'
let s=await startStaticServer(),b=await launchHeadlessBrowser(),p=await b.newPage({viewport:{width:1080,height:1920}})
p.on('pageerror',e=>console.log(e.message))
await p.goto(s.baseUrl+'/khoakeo/index.html?aspect=9:16&capture=1')
await p.waitForFunction(()=>window.READY,null,{timeout:5000})
let data=await p.evaluate(()=>{let a=document.createElement('canvas');a.width=1100;a.height=1564;let c=a.getContext('2d');[1,6,13.5,16,21,24,27,31,35,44,48,57.7,63,70,77,85,88,89,90.5,94].forEach((t,i)=>{window.seekTo(t);c.drawImage(document.querySelector('#explainer-canvas'),i%5*220,Math.floor(i/5)*391,220,391)});return a.toDataURL('image/jpeg',.93).split(',')[1]})
fs.writeFileSync('out/khoakeo/check.jpg',Buffer.from(data,'base64'));await b.close();await s.close()
