import fs from 'node:fs'
import path from 'node:path'
import {gzipSync} from 'node:zlib'
import {pathToFileURL} from 'node:url'
import {videoPath} from '../../core/render/video-path.mjs'
import {launchHeadlessBrowser} from '../../core/render/browser.mjs'
import {startStaticServer} from '../../core/render/server.mjs'

const main='/series/town-kit/motions.html'
const browser=await launchHeadlessBrowser()
const server=await startStaticServer()
const entry=fs.readFileSync('.'+main,'utf8')
const files={}
try{
  const p=await browser.newPage()
  p.on('response',r=>{
    const key=new URL(r.url()).pathname
    if(!r.ok()||!/^\/(node_modules\/three|series|out\/town-library)\//.test(key)||key===main)return
    const data=fs.readFileSync('.'+key)
    files[key]=gzipSync(data).toString('base64')
  })
  p.on('pageerror',e=>console.error(e.message))
  await p.goto(server.baseUrl+main+'?capture')
  await p.waitForFunction(()=>window.ready,null,{timeout:15000})
  const prefix=entry.split('<script type=module>')[0].replace(/<script type=importmap>.*?<\/script>/,'')
  const mainCode=entry.split('<script type=module>')[1].split('</script>')[0]
  const imports={}
  const resolve=(text,id)=>text.replace(/(from\s*['"])([^'"]+)(['"])/g,(all,before,key,after)=>{
    const abs=key==='three'?'/node_modules/three/build/three.module.js':path.posix.resolve(path.posix.dirname(id),key)
    if(!files[abs]&&!imports["town:"+abs])return all
    return before+'town:'+abs+after
  }).replaceAll('base + name)','globalThis.files[base + name])')
  for(const key of Object.keys(files)){
    if(!key.endsWith('.js'))continue
    imports['town:'+key]=gzipSync(resolve(fs.readFileSync('.'+key,'utf8'),key)).toString('base64')
    delete files[key]
  }
  const boot=`<script>
  (async()=>{
    async function unpack(data,type){
      const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0))
      const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
      return URL.createObjectURL(new Blob([await new Response(stream).arrayBuffer()],{type}))
    }
    globalThis.files={}
    const assets=${JSON.stringify(files)},modules=${JSON.stringify(imports)},imports={}
    for(const [k,v] of Object.entries(assets))files[k]=await unpack(v,k.endsWith('.png')?'image/png':'application/json')
    for(const [k,v] of Object.entries(modules))imports[k]=await unpack(v,'text/javascript')
    const map=document.createElement('script')
    map.type='importmap';map.textContent=JSON.stringify({imports});document.head.append(map)
    const code=document.createElement('script')
    code.type='module';code.textContent=${JSON.stringify(resolve(mainCode,main))};document.body.append(code)
  })().catch(e=>document.querySelector('#msg').textContent=e.message)
  </script></html>`
  const out=videoPath('Town-Kit-100.html')
  fs.writeFileSync(out,prefix+boot)
  const offline=await browser.newPage()
  offline.on('pageerror',e=>console.error(e.message))
  await offline.route(/^https?:/,r=>r.abort())
  await offline.goto(pathToFileURL(out).href)
  await offline.waitForFunction(()=>window.ready,null,{timeout:15000})
  console.log(out,await offline.evaluate(()=>window.count))
}finally{await server.close();await browser.close()}
