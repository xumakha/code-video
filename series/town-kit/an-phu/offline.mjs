import fs from 'node:fs'
import path from 'node:path'
import {gzipSync} from 'node:zlib'
import {pathToFileURL} from 'node:url'
import {videoPath} from '../../../core/render/video-path.mjs'
import {launchHeadlessBrowser} from '../../../core/render/browser.mjs'

const dir='out/an-phu/'
const main='/series/town-kit/an-phu/'
const read=p=>fs.readFileSync('.'+p,'utf8')
const sources=JSON.parse(fs.readFileSync(dir+'used.json'))
const library={}
const modules={}
const pack=buf=>gzipSync(buf,{level:6}).toString('base64')
function compile(text,p){
 return text.replace(/(from\s*['"])([^'"]+)(['"])/g,(all,a,b,c)=>{
  if(b==='three')return a+'vfs:/node_modules/three/build/three.module.js'+c
  if(!b.startsWith('.')&&!b.startsWith('/'))return all
  return a+'vfs:'+path.posix.resolve(path.posix.dirname(p),b)+c
 }).replace('fetch(base + name)','fetch(globalThis.vfs[base + name])')
 .replace('loader.loadAsync(base + name)','loader.loadAsync(globalThis.vfs[base + name])')
 .replace("fetch('/out/an-phu/an-binh.json')","fetch(globalThis.vfs['/out/an-phu/an-binh.json'])")
 .replace("new URL('./ground/' + kind + '_' + suffix + '.jpg', import.meta.url)","new URL(globalThis.vfs['/series/town-kit/ground/'+kind+'_'+suffix+'.jpg'])")
 .replace("'url(/valley-ta/Montserrat-Black.ttf)'","'url('+globalThis.vfs['/valley-ta/Montserrat-Black.ttf']+')'")
}
for(const p of [...sources,'/out/an-phu/atlas.jpg']){
 if(p===main)continue
 if(!/^\/(series\/|node_modules\/three\/|out\/town-library\/|out\/an-phu\/(?:an-binh.json|atlas.jpg)$|valley-ta\/Montserrat-Black.ttf$)/.test(p)||p.includes('..'))throw Error(p)
 if(p.endsWith('.js'))modules['vfs:'+p]=pack(compile(read(p),p))
 else library[p]=pack(fs.readFileSync('.'+p))
}
const html=read(main+'index.html')
const entry=html.split('<script type="module">')[1].split('</script>')[0]
const prefix=html.split('<script type="module">')[0].replace(/<script type="importmap">.*?<\/script>/,'')
const boot=`<script>
(async()=>{
 const data=${JSON.stringify(library)}
 const js=${JSON.stringify(modules)}
 const unpack=async (v,type)=>{
   const arr=Uint8Array.from(atob(v),c=>c.charCodeAt(0))
   const stream=new Blob([arr]).stream().pipeThrough(new DecompressionStream('gzip'))
   return URL.createObjectURL(new Blob([await new Response(stream).arrayBuffer()],{type}))
 }
 const types={jpg:'image/jpeg',png:'image/png',ttf:'font/ttf',json:'application/json'}
 globalThis.vfs={}
 for(const name in data)globalThis.vfs[name]=await unpack(data[name],types[name.split('.').pop()]||'application/octet-stream')
 globalThis.atlasURL=vfs['/out/an-phu/atlas.jpg']
 const imports={}
 for(const name in js)imports[name]=await unpack(js[name],'text/javascript')
 const map=document.createElement('script')
 map.type='importmap';map.textContent=JSON.stringify({imports});document.head.append(map)
 const entry=document.createElement('script')
 entry.type='module';entry.textContent=${JSON.stringify(compile(entry,main+'index.html'))};document.body.append(entry)
})().catch(e=>document.querySelector('#load').textContent=e.message)
</script></body></html>`
const filename=videoPath('An-Binh-An-Phu.html')
fs.writeFileSync(filename,prefix+boot)
fs.copyFileSync(dir+'atlas.jpg',videoPath('Toan-canh.jpg'))
console.log('HTML MB',Math.round(fs.statSync(filename).size/1e6))
const browser=await launchHeadlessBrowser()
try{
 const page=await browser.newPage({viewport:{width:1440,height:900}})
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message.slice(0,200))})
 page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,220))})
 await page.context().setOffline(true)
 await page.goto(pathToFileURL(filename).href)
 await page.waitForFunction(()=>window.READY,null,{timeout:20000})
 console.log(await page.evaluate(()=>[api.map.places.length,document.fonts.check('900 48px Montserrat','ĐÌNH AN BÌNH')]))
 await page.click('#atlas')
 await page.waitForFunction(()=>document.querySelector('#plan img')?.naturalWidth)
 await page.screenshot({path:dir+'nav.jpg'})
 await page.locator('#plan button').first().click()
 await page.click('#play')
 await page.waitForTimeout(400)
 await page.click('#portrait')
 await page.selectOption('#place','classroom')
 await page.click('#nam')
 await page.selectOption('#weather','night')
 await page.selectOption('#place','gate')
 await page.screenshot({path:dir+'ui.jpg'})
 if(errors.length)throw Error(errors.join(','))
}finally{await browser.close()}
