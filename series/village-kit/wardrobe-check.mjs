import {launchHeadlessBrowser} from '../../core/render/browser.mjs'
import {videoPath} from '../../core/render/video-path.mjs'
const b=await launchHeadlessBrowser()
try{
 const p=await b.newPage({viewport:{width:1680,height:980}})
 p.on('pageerror',console.error)
 await p.goto('http://127.0.0.1:18836/series/village-kit/wardrobe.html')
 await p.waitForFunction(()=>window.READY,null,{timeout:10000})
 await p.screenshot({path:videoPath('trang-phuc.png'),fullPage:true})
}finally{await b.close()}
