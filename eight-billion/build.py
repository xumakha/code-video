from pathlib import Path
import json
src=Path('styles/wealth-scale-skyscraper/demo/index.html').read_text(encoding='utf8').splitlines()
def lines(a,b):return '\n'.join(src[a-1:b])+'\n'
html=lines(1,15).replace('How Many Million-Dollar Cubes Make a Billion?', 'How Much Space Would Eight Billion People Take?')+"""
const shots=[
[0,'8 BILLION PEOPLE','HOW MUCH SPACE?'],
[3,'1 m²','ONE PERSON'],
[5.8,'1,000 × 1,000','PEOPLE'],
[9.5,'1 MILLION','IN 1 km²'],
[12.9,'100 km','ONE ROW'],
[16.1,'80 ROWS','100 km × 80 km'],
[18.6,'8,000 km²','8 BILLION PEOPLE'],
[22.6,'2 m × 2 m','PER PERSON'],
[25.1,'32,000 km²','200 km × 160 km'],
[26.85,'STANDING ROOM','ONLY'],
[29,'WHAT ABOUT','THE HOUSES?']
].map(([start,title,note])=>({start,title,note}));
const st=new ExplainerStage({id:'eight-billion',title:document.title,duration:31.6,fps:30,bg:'#040710',chapters:shots});
"""+lines(37,213)+lines(265,265)+'const lots=[];\n'+lines(314,505)+lines(507,542)+lines(582,637)
html+=r"""
const words=WORDS;
const gold=new THREE.MeshStandardMaterial({color:0xffbc21,roughness:.36,metalness:.32});
const tile=mesh(ingot,gold,0,.028,0);tile.scale.set(.25,.05,.25);
observer.position.set(0,.054,0);observer.rotation.y=-.28;
const rng=createRng(81),bodies=[],heads=[],legs=[],pads=[];
for(let z=0;z<35;z++)for(let x=0;x<35;x++){
 const X=(x-17)*.25,Z=(z-17)*.25-2,h=.38+rng()*.09;
 pads.push([X,.018,Z,.244,.034,.244,0xffc232]);
 bodies.push([X,h*.66,Z,.132,h*.4,.086,[0xe45830,0x2474bf,0xffb723,0x1ba893,0xf7e8d4][Math.floor(rng()*5)]]);
 heads.push([X,h*.94,Z,.039,.047,.039,[0x724333,0xedae7d,0x442825][Math.floor(rng()*3)]]);
 for(const d of [-1,1])legs.push([X+.032*d,h*.285,Z,.048,h*.46,.055,0x223650]);
}
const crowd=[batch(pads,white),batch(bodies,white),batch(heads,white,new THREE.IcosahedronGeometry(1,1)),batch(legs,white)];
const plots=[],marks=[];
for(let j=0;j<80;j++)for(let k=0;k<100;k++){
 const x=(k-49.5)*.112,z=(j-39.5)*.112-1.9;
 plots.push([x,.065,z,.106,.13,.106,((k/10|0)+(j/10|0))%2?0xffbc19:0xffdf62]);
}
const grid=batch(plots,white);grid.castShadow=false;grid.frustumCulled=false;
const plate=mesh(ingot,new THREE.MeshStandardMaterial({color:0x123454}),0,.32,-1.9);
plate.scale.set(11.62,.39,9.4);
const plane=new THREE.Group();scene.add(plane);plane.add(grid,plate);grid.position.y=.52;
const block=mesh(ingot,gold,0,.19,-1.9);block.scale.set(8.7,.38,8.7);
const cells=[];
for(let j=0;j<10;j++)for(let k=0;k<10;k++)cells.push([(k-4.5)*.851,.39,(j-4.5)*.851-1.9,.824,.02,.824,(k+j)%2?0xffce43:0xf8ad1c]);
const mosaic=batch(cells,white);
const homes=new THREE.Group();scene.add(homes);
for(let j=0;j<4;j++)for(let k=0;k<5;k++){
 let x=(k-2)*1.85,z=1-j*1.7;
 mesh(box,white,x,.52,z,homes).scale.set(1.4,1.04,1.18);
 const roof=mesh(new THREE.ConeGeometry(1.19,.68,4),new THREE.MeshStandardMaterial({color:0xc44825}),x,1.36,z,homes);roof.rotation.y=Math.PI/4;
 mesh(box,asphalt,x,.33,z+.6,homes).scale.set(.31,.66,.03);
 for(let d of [-1,1])mesh(box,light,x+.44*d,.57,z+.6,homes).scale.set(.29,.34,.03);
}
const limits=[0,4,7,9,12,15,17,21,25,29,33,36,38,41,44,46,50,53,55,57,60,63,66,70,73,75,78,81];
function captions(t){
 let n=words.findIndex(w=>w.start<=t&&t<w.end);if(n<0)n=words.findLastIndex(w=>w.end<=t&&t-w.end<.18);if(n<0)return;
 const k=limits.findIndex(v=>v>n),a=limits[k-1],b=limits[k];
 const group=words.slice(a,b),font='Arial',size=st.isPortrait?51:43;
 ctx.font='900 '+size+'px Arial';
 const widths=group.map(w=>ctx.measureText(w.text).width+29);
 let x=(st.W-widths.reduce((a,b)=>a+b,0))/2,y=st.safe.bottom-29;
 group.forEach((w,j)=>{
 if(j+a===n){ctx.fillStyle='#ee630b';ctx.beginPath();ctx.roundRect(x,y-size*.72,widths[j],size*1.42,15);ctx.fill()}
 st.drawText(w.text,x+widths[j]/2,y,{size,family:font,weight:900,align:'center',baseline:'middle',color:'#fff',strokeColor:'#10131b',strokeWidth:3,role:'caption'});x+=widths[j]});
}
st.start(t=>{
 const i=shots.findLastIndex(s=>s.start<=t),q=shots[i],u=(t-q.start)/((shots[i+1]?.start??31.6)-q.start),v=smoothstep(0,1,u);
 const {W,H,safe:s,isPortrait:p}=st;
 const sky=i===0||i>=4&&i<=8;
 const focus=(x,y,z,yaw,pitch,d)=>aim(new V(x,y,z),yaw,pitch,d*(p?1.73:1),42,.5,.502);
 observer.visible=tile.visible=i===1;
 crowd.forEach((b,k)=>{b.visible=i===2||i===9;b.count=(k===3?2:1)*Math.ceil(1225*(i===2?.05+.95*smoothstep(0,.74,u):1))});
 block.visible=mosaic.visible=i===3;plane.visible=sky;
 homes.visible=i===10;homes.scale.y=.01+.99*smoothstep(0,.46,u);
 grid.scale.z=i===4?3-2*smoothstep(.72,1,u):1;grid.position.z=(grid.scale.z-1)*6.324;grid.count=i===4?Math.max(1,Math.ceil(100*smoothstep(0,.77,u))):i===5?100+Math.floor(7900*smoothstep(0,.94,u)):8000;
 const grow=i===7?1+smoothstep(.08,1,u):i===8?2:1;
 plane.scale.set(grow,1,grow);plane.position.set(0,i===7||i===8?7.8:1.3,(grow-1)*1.9);
 if(i===0)focus(0,1,-2,-.54+.36*u,.57+.17*u,26-7*v);
 if(i===1)focus(0,.25,0,.49-.88*u,.27+.65*v,.84+.17*u);
 if(i===2)focus(0,.18,-2,-.45+.54*u,.34+v*.86,6+9*v);
 if(i===3)focus(0,.25,-1.9,.12-.24*u,1.43-.46*u,14.5+.9*u);
 if(i===4)focus(0,1.8,-4,.18-.18*u,1.02+.34*u,16.4+1.7*u);
 if(i===5)focus(0,1.7,-1.9,0,1.35+.18*u,18.1-.45*u);
 if(i===6)focus(0,1.75,-1.9,-.04-.47*u,1.19-.53*u,18+3*u);
 if(i===7||i===8)focus(0,8.1,-1.9,.14-.22*u,1.23+.2*u,34.5+1.6*u);
 if(i===9)focus(0,.34,-2,.15-.4*u,.59-.34*u,9-5*v);
 if(i===10)focus(0,.8,-1.7,-.43+.5*u,.48+.21*u,14+4*u);
 traffic.forEach((car,j)=>{const sign=j%2?1:-1;car.position.set(sign*((Math.floor(j/2)*7.8+t*2.5+6)%31.2-15.6),0,3.4+sign*.71)});
 sun.intensity=3.65;rim.intensity=3.3;hemi.intensity=.84;
 if(world.canvas.width!==W||world.canvas.height!==H)renderer.setSize(W,H,false);
 background(t,sky,0);renderer.render(scene,camera);ctx.drawImage(world.canvas,0,0);
 ctx.fillStyle=gradient(ctx,H,[[0,'#02091fde'],[.33,'#02091f00'],[.62,'#02091f00'],[1,'#02091fd9']]);ctx.fillRect(0,0,W,H);
 if([0,1,4,6,10].includes(i)){
 const end=i===1?screen(.12,.06,0):i===4?screen((grid.count-50)*.112,1.98,-6.32):screen(1,i===10?1.8:1.95,-1.8);
 arrow([W*.84,H*.255],[W*.84,H*.34],end,p?21:17,1);
 }
 label(q.title,W*.5,s.top+(p?102:68),p?162:121,s.w*.96,'title');
 label(q.note,W*.5,s.bottom-(p?214:139),p?89:75,s.w*.93,'quantity',-.055);
 captions(t);
 ctx.strokeStyle='#ffeb28';ctx.lineWidth=5;ctx.strokeRect(2.5,2.5,W-5,H-5)
});
</script></body></html>
""".replace('WORDS',Path('out/eight-words.json').read_text())
Path('eight-billion/index.html').write_text(html,encoding='utf8')

