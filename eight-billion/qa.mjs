import {startStaticServer,REPO_ROOT} from '../core/render/server.mjs';
import {launchHeadlessBrowser} from '../core/render/browser.mjs';
const srv=await startStaticServer({rootDir:REPO_ROOT}), b=await launchHeadlessBrowser(),p=await b.newPage({viewport:{width:1080,height:1920}});
p.on('pageerror', e=>console.log(e.stack));p.on('console',e=>console.log(e.text().slice(0,150)));
await p.goto(srv.baseUrl+'/eight-billion/index.html?aspect=9:16&capture=1',{waitUntil:'networkidle'});
for(let t of [1,4,8,11,15,18,21,25.6,28,30]){await p.evaluate(t=>window.seekTo(t),t);await p.screenshot({path:'out/eight-'+t+'.jpg'})}
await b.close();process.exit()
