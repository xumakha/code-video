const navy=0x173248,aqua=0x038d96,tan=0xf3c085,lemonY=0xffbf12,fire=0xf45522,white=0xfff8e8,slate=0x475f74,sky=0x84dafa
const glow=c=>new T.MeshBasicMaterial({color:c}),ice=glow(0x64f6ff),warm=glow(0xffda79),green=glow(0x28ed96)
const A=pi/6,rad=2,flat=1.56,arc=rad*A,rise=3,mid=(rise-2*rad*(1-cos(A)))/sin(A),D=2*flat+2*arc+mid,X=flat+rad*sin(A)+mid*cos(A)/2,R=.615,loop=2*(D+pi*R),N=52,pitch=loop/N
const mod=(x,m)=>((x%m)+m)%m
function line(s){
 if(s>D/2){let [x,y]=line(D-s);return [-x,rise-y]}
 let d=s-flat
 if(d<=0)return [s-X,0]
 if(d<arc)return [-X+flat+rad*sin(d/rad),rad*(1-cos(d/rad))]
 return [(s-D/2)*cos(A),rise/2+(s-D/2)*sin(A)]
}
function path(s){
 s=mod(s,loop)
 if(s<D)return [...line(s),0]
 if(s<D+pi*R){let a=(s-D)/R;return [X+R*sin(a),rise-R+R*cos(a),-a]}
 if(s<2*D+pi*R){let [x,y]=line(2*D+pi*R-s);return [x,y-2*R,-pi]}
 let a=(loop-s)/R;return [-X-R*sin(a),-R+R*cos(a),a]
}
function locAt(s,dx=0,dy=0,z=0){let [x,y,a]=path(s);return new V(x+dx*cos(a)-dy*sin(a),y+dy*cos(a)+dx*sin(a),z)}
function tube(p,points,c,w=.025,closed=false){
 let o=mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(points,closed),points.length*2,w,8,closed),c);return o
}
const list=(n,f)=>Array.from({length:n},(_,j)=>f(j))
function slab(p,c,points,z,d){
 let shape=new T.Shape(points.map(a=>new T.Vector2(...a)))
 return mesh(p,new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false}),c,0,0,z)
}
const upway=group(),drive=group(upway),trim=group(upway),rail=group(upway),comb=group(upway),gearsets=[],mot=group(drive,X, rise-R,0)
const top=list(61,j=>line(j*D/60)),edgeShape=(h,d)=>[...top.map(([x,y])=>[x,y+h]),...top.slice().reverse().map(([x,y])=>[x,y+d])]
const glass=new T.MeshStandardMaterial({color:0x75d7ef,transparent:true,opacity:.27,depthWrite:false,side:T.DoubleSide})
const panels=[],tracks=[group(drive),group(drive)]
const rollers=[[.145,-.101,fire],[-.141,-.233,0x00a7c3]]
for(let side of duo){
 for(let [k,[dx,dy,c]] of rollers.entries()){
 const z=side*(.523+k*.091)
 tube(tracks[k],list(288,j=>locAt(j*loop/288,dx,dy-.056,z)),c,.024,true)
 if(!k)tube(drive,list(300,j=>locAt(j*loop/300,dx,dy,side*.503)),navy,.037,true)
 }
 const panel=group(trim);panels.push(panel)
 slab(panel,navy,edgeShape(.039,-1.45),side*.69-.055,.11)
 slab(panel,aqua,edgeShape(-.08,-.53),side*.69-.062,.124)
 tube(panel,top.map(([x,y])=>new V(x,y-.58,side*.762)),amber,.034)
 slab(rail,glass,edgeShape(.96,.035),side*.674-.025,.05).castShadow=false
 const pts=top.map(([x,y])=>new V(x,y+.99,side*.674))
 for(let j=1;j<=18;j++)pts.push(new V(X+.36*sin(pi*j/18),rise+.63+.36*cos(pi*j/18),side*.674))
 pts.push(new V(X-.15,rise+.245,side*.674),new V(X-.38,rise+.06,side*.674))
 for(let j=1;j<=18;j++)pts.unshift(new V(-X-.36*sin(pi*j/18),.63+.36*cos(pi*j/18),side*.674))
 pts.unshift(new V(-X+.4,.063,side*.674),new V(-X+.15,.243,side*.674))
 tube(rail,pts,0x142436,.061)
 tube(rail,top.map(([x,y])=>new V(x,y+.074,side*.64)),metal,.072)
 for(let j=0;j<=6;j++){let [x,y]=line(D*j/6);b(rail,steel,x,.51+y,side*.674,.049,.916,.049)}
 for(let end of [0,1]){
 let x=end?X:-X,y=end?rise:0
 const gear=group(drive,x,y-R,side*.49);gearsets.push(gear)
 disc(gear,navy,0,0,0,.451,.098)
 disc(gear,0xf39621,0,-side*.064,0,.365,.064)
 disc(gear,slate,0,-side*.115,0,.174,.05)
 for(let j=0;j<16;j++){let a=2*pi*j/16;b(gear,navy,.467*cos(a),.467*sin(a),0,.105,.089,.086).rotation.z=a}
 for(let j=0;j<6;j++){let a=2*pi*j/6;disc(gear,navy,.262*cos(a),-side*.105,.262*sin(a),.062,.019)}
 batch(gear)
 }
}
for(let side of duo){
 let x=side*X,y=side===1?rise:0
 disc(drive,metal,x,0,y-R,.092,1.36)
 b(comb,slate,x+side*.27,y-.042,0,1.45,.104,1.28)
 for(let j=-8;j<=8;j++)b(comb,lemonY,x-side*.5,y+.01,j*.066,.2,.021,.035)
 for(let s of duo){b(comb,metal,x-side*.26,y+.169,s*.68,.56,.35,.15,.052)
 disc(comb,amber,x-side*.28,-s*.765,y+.2,.096,.035)
 disc(comb,red,x-side*.28,-s*.79,y+.2,.064,.048)}
}
disc(mot,aqua,0,0,0,.331,.86);for(let j=-3;j<=3;j++)disc(mot,navy,0,j*.095,0,.359,.029)
b(mot,aqua,0,-.35,0,.75,.17,.72,.034);b(mot,amber,0,.3,0,.35,.23,.43,.028)
batch(comb);batch(rail)
function stepShape(yellow=false){
 let p=new T.Group()
 b(p,yellow?amber:slate,0,-.034,0,pitch-.009,.068,1.08)
 b(p,yellow?0xfba600:steel,-pitch/2+.026,-.16,0,.048,.223,1.076)
 for(let j=-8;j<=8;j++)b(p,yellow?0xffcc18:0xa0b1bd,0,.005,j*.066+.031,pitch-.01,.012,.026)
 b(p,yellow?fire:lemonY,-pitch/2+.024,.012,0,.046,.012,1.075)
 for(let side of duo){
 b(p,slate,-.041,-.14,side*.425,.32,.16,.067)
 b(p,navy,.028,-.158,side*.42,.35,.061,.07).rotation.z=.46
 for(let [k,[x,y,c]] of rollers.entries()){
 const z=side*(.523+k*.091)
 disc(p,steel,x,-.48*side,y,.023,.241)
 disc(p,navy,x,-z,y,.068,.055);disc(p,c,x,-z-.035*side,y,.054,.034);disc(p,edge,x,-z-.056*side,y,.018,.018)
 }}
 return p
}
function replicas(parent,prototype,n){
 let byType=new Map()
 for(let part of prototype.children){let key=part.geometry.uuid+part.material.uuid;if(!byType.has(key))byType.set(key,[]);part.updateMatrix();byType.get(key).push(part)}
 const sets=[...byType.values()].map(parts=>{let a=new T.InstancedMesh(parts[0].geometry,parts[0].material,n*parts.length);a.frustumCulled=false;a.castShadow=a.receiveShadow=true;parent.add(a);return [a,parts.map(p=>p.matrix)]})
 const matrix=new T.Matrix4(),tmp=new T.Matrix4()
 return (points)=>{for(let [a,mats] of sets){let j=0;for(let [x,y,angle] of points){matrix.makeRotationZ(angle);matrix.setPosition(x,y,0);for(let m of mats)a.setMatrixAt(j++,tmp.multiplyMatrices(matrix,m))}
 a.count=j;a.instanceMatrix.needsUpdate=true}}
}
const mainSteps=replicas(upway,stepShape(),N),heroStep=replicas(upway,stepShape(true),1)
const downway=group(),downSteps=replicas(downway,stepShape(),N)
downway.add(rail.clone(),trim.clone(),comb.clone());downway.position.z=1.85
const tab=group(upway)
for(let s of duo)b(tab,orange,0,1,s*.674,.123,.119,.125,.03)
const exploded=group(),sample=stepShape(true);exploded.add(sample)
for(let [k,[dx,dy,c]] of rollers.entries())for(let side of duo)tube(exploded,list(51,j=>new V((j-25)*.065+dx,dy-.065+(j-25)*.065*.577,side*(.523+k*.091))),c,.023)
const ribbon=group(),beltLength=5.92
ribbon.rotation.z=A;ribbon.position.set(0,1.5,0)
b(ribbon,navy,0,-.18,0,beltLength,.36,1.15)
for(let s of duo){disc(ribbon,slate,s*beltLength/2,0,-.18,.183,1.19);disc(ribbon,amber,s*beltLength/2,-.6,-.18,.107,.034)}
const bars=list(26,j=>b(ribbon,j%4?0x52b6bd:ivory,0,.006,0,.045,.013,1.12))
const ordinary=group()
for(let j=0;j<15;j++)b(ordinary,j%2?0xe2bc8e:0xf2d6ad,(j-7)*.36,.1*(j+1)-.06,0,.359,.2*(j+1)+.12,1.52)
batch(ordinary)

