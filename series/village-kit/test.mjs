import {launchHeadlessBrowser} from '../../core/render/browser.mjs'
const b=await launchHeadlessBrowser()
try{
 const p=await b.newPage({viewport:{width:720,height:1280}})
 p.on('pageerror',console.error)
 p.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,120))})
 await p.goto('http://127.0.0.1:18836/series/village-kit/preview.html')
 await p.waitForFunction(()=>window.READY,null,{timeout:7000})
 for(let t of [0,4,7]){await p.evaluate(t=>seek(t),t);await p.screenshot({path:'out/village-kit/'+t+'.jpg',quality:95})}
}finally{await b.close()}
