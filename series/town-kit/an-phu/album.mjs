import fs from 'node:fs'
import {videoPath} from '../../../core/render/video-path.mjs'
const list=JSON.parse(fs.readFileSync('out/an-phu/places.json'))
const encoded=file=>fs.readFileSync(file).toString('base64')
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const html=`<!doctype html><html lang="vi"><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Sổ góc quay • An Bình và An Phú</title>
<style>
@font-face{font-family:Montserrat;font-weight:900;src:url(data:font/ttf;base64,${encoded('valley-ta/Montserrat-Black.ttf')})}
body{font-family:system-ui;margin:0;color:#193433;background:#f5f1e5}
main,header{max-width:1350px;padding:18px 4%;margin:auto}
h1,b,h2,button,strong{font:900 1rem Montserrat}h1{font-size:clamp(24px,4vw,52px);margin:10px 0}h2{font-size:1.45rem}
small{color:#b64327;letter-spacing:2px}nav{background:#183938;padding:14px 4%;position:sticky;top:0;z-index:1}
input,select{padding:11px;border:0;border-radius:6px;font:16px system-ui;max-width:100%;color:#1d4337}input{width:min(450px,75vw)}
section{display:grid;grid-template-columns:repeat(auto-fill,minmax(175px,1fr));gap:15px}
article{border-radius:10px;overflow:hidden;background:white;display:flex;flex-direction:column}
a{text-decoration:none;color:inherit}article:hover{outline:3px solid #d47945}
img{width:100%;display:block}b{display:block;padding:10px}p{margin:0;padding:0 10px 10px;font-size:13px}code{color:#a5462e}article[hidden]{display:none}
</style>
<header><small>Ở CÁI LÀNG NÀY　 /　SỔ GÓC QUAY</small><h1>An Bình × An Phú</h1>
Chọn ảnh để mở bản đồ tại góc quay đó. Giữ hai tệp HTML trong cùng thư mục. Trong bản đồ, nhấn M để chuyển địa điểm, H để ẩn giao diện. Các tọa độ dưới ảnh là vị trí chân diễn viên trong Three.js.</header>
<nav><input id="q" placeholder="Tìm góc quay, ví dụ 08, chợ, nhà Nam…"> <select id="v"><option value="">Cả bản đồ</option><option>An Bình</option><option>An Phú</option><option>Liên xã</option></select>　<strong style="color:white" id="count"></strong></nav><main><section>
${list.map((p,i)=>{
 const name=p.A?'An Bình':p.point?'Liên xã':'An Phú'
 return '<article data-area="'+name+'"><a href="An-Binh-An-Phu.html?portrait#'+p.id+'"><img loading="lazy" width="288" style="aspect-ratio:9/16" src="data:image/jpeg;base64,'+encoded('out/an-phu/'+i+'.jpg')+'"><b>'+esc(p.label)+'</b><p>'+name+'　<code>'+p.id+'</code></p><p>'+p.anchor.map(v=>Number(v.toFixed(2))).join(' · ')+'</p></a></article>'
}).join('')}
</section></main>
<script>
const clean=t=>t.toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').replaceAll('đ','d')
function filter(){
 let n=0
 for(const box of document.querySelectorAll('article')){
 box.hidden=!!(v.value&&v.value!==box.dataset.area)||!clean(box.textContent).includes(clean(q.value))
 if(!box.hidden)n++
 }
 document.getElementById('count').textContent=n+' / 85'
}
q.oninput=v.onchange=filter;filter()
</script></html>`
fs.writeFileSync(videoPath('So-goc-quay.html'),html)
fs.writeFileSync(videoPath('Goc-may.json'),JSON.stringify(list.map(p=>{
 const [from,to,fov]=p.camera
 return {id:p.id,label:p.label,from,to,fov,actor:p.anchor}
}),null,2))
fs.copyFileSync('valley-ta/OFL-Montserrat.txt',videoPath('OFL-Montserrat.txt'))
