import fs from 'node:fs'
import {videoPath} from '../../core/render/video-path.mjs'
import {names,categories,tag} from './prop-names.mjs'
const list=JSON.parse(fs.readFileSync('out/prop-source/results.json'))
const indices={}
const rows=Object.entries(list).map(([id,item])=>{
 const group=id.split('/')[0],i=indices[group]??0
 indices[group]=i+1
 const label=names[group].split('|')[i],type=group==='poly'?tag(i):categories[group]
 if(!label||!type)throw Error(id)
 return {id,label,type,...item}
})
for(const [g,n] of Object.entries(names))if(n.split('|').length!==indices[g])throw Error(g)
const page=fs.readFileSync('series/town-kit/prop-catalog.html','utf8')
const out=videoPath('Kho-dao-cu.html')
fs.writeFileSync(out,page.replace('/*DATA*/[]',()=>JSON.stringify(rows).replaceAll('<','\\u003c')))
fs.writeFileSync('series/town-kit/local-props/names.json',JSON.stringify(Object.fromEntries(rows.map(({id,label})=>[id,label])),null,1))
console.log(out,rows.length)
