import {startStaticServer,REPO_ROOT} from '../core/render/server.mjs'
import {launchHeadlessBrowser} from '../core/render/browser.mjs'
import fs from 'node:fs'
const server=await startStaticServer({rootDir:REPO_ROOT}),browser=await launchHeadlessBrowser()
try{
 const page=await browser.newPage({viewport:{width:1080,height:1920}})
 page.on('pageerror',err=>console.error(err.stack))
 await page.goto(server.baseUrl+'/crane/index.html?capture=1&aspect=9%3A16&audit=1')
 await page.waitForFunction(()=>window.READY)
 const audit=await page.evaluate(()=>window.audit())
 console.log(audit)
 fs.writeFileSync('out/crane/audit.json',JSON.stringify(audit,null,2))
 if(Object.keys(audit.errors).length)process.exitCode=1
}finally{await browser.close();await server.close()}
