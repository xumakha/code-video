const glow=c=>new T.MeshBasicMaterial({color:c}),light=glow(0xffe889),foam=glow(0xbbfaff),mint=glow(0x30efeb),blue=0x098ec5,cyan=0x25bdd4,steel=0x374f63,navy=0x132e47,brick=0xda4328,yellow=0xffb423,wood=0x995330,stone=0xbcc7ce,white=0xfdf8dc
const list=(n,f)=>Array.from({length:n},(_,k)=>f(k)),sides=[-1,1]
function drum(p,c,x,y,z,r,h){return mesh(p,cyl,c,x,y,z,r,h,r)}
function disc(p,c,x,y,z,r,h){let a=drum(p,c,x,y,z,r,h);a.rotation.x=pi/2;return a}
function rod(p,c,a,d,r){const v=new V(...a),w=new V(...d),l=w.clone().sub(v),o=drum(p,c,0,0,0,r,l.length());o.position.lerpVectors(v,w,.5);o.quaternion.setFromUnitVectors(new V(0,1,0),l.normalize());return o}
function pipe(p,c,pts,r){let curve=new T.CatmullRomCurve3(pts.map(a=>new V(...a)));mesh(p,new T.TubeGeometry(curve,48,r,16,false),c);return curve}
function wedge(p,pts,z,d,c){return mesh(p,new T.ExtrudeGeometry(new T.Shape(pts.map(a=>new T.Vector2(...a))),{depth:d,bevelEnabled:false}),c,0,0,z)}
const scene=group(),town=group(scene),dam=group(scene),lake=group(scene),mill=group(scene,-1.9,1.1,7),wheel=group(mill),house=group(scene,1.76,0,3.14),spill=group(dam),cables=group(scene),lights=[]
b(scene,0x0789bd,0,-.43,12,7,.86,24);b(lake,0x168fbf,0,-.49,-11.6,10,1,23.35)
for(let s of sides){
 b(scene,0x7db65a,s*9,.014,12,11,.5,24)
 b(scene,0x598746,s*10.1,.05,-11,10.3,.48,22)
 for(let j=0;j<46;j++){
 let x=s*rand(6.78,13.5),z=rand(-21,2.1),r=rand(1.91,4.73)
 mesh(scene,rock,j%3?0x587a72:0x445863,x,.4,z,r,rand(5.2,9.2),r).rotation.y=j
 }
 for(let j=0;j<62;j++){
 let x=s*rand(3.99,11),z=rand(.64,21)
 if(s===1&&x<9.4&&z>4&&z<16)continue
 let h=rand(.58,1.42)
 b(scene,wood,x,.26+.53*h,z,.17,1.06*h,.17)
 for(let k=0;k<3;k++)mesh(scene,cone,[0x17645a,0x21805c,0x55a64c][k],x,.26+h*(1.07+k*.51),z,(.69-k*.11)*h,1.29*h,(.69-k*.11)*h)
 }
 for(let j=0;j<54;j++)mesh(scene,rock,j%2?0x8a988f:0x596e77,s*rand(3.31,3.56),.09,rand(0,23),.33,.27,.46).rotation.y=j
}
for(let j=0;j<10;j++){
 let x=4.99+j%2*2.88,z=5.46+Math.floor(j/2)*2.26,p=group(town,x,.27,z)
 b(p,[0xffdb99,0xffaf75,0xfff2c6][j%3],0,.65,0,1.84,1.32,1.39)
 const pane=glow(0x183550);lights.push(pane)
 for(let s of sides){b(p,j%3?brick:0x356377,s*.526,1.51,0,1.26,.14,1.68).rotation.z=-s*.47
 b(p,white,s*.591,.71,.711,.416,.51,.06);b(p,pane,s*.591,.71,.754,.328,.41,.036)
 b(p,pane,-.935,.71,.326*s,.047,.45,.36)}
 b(p,wood,0,.472,.72,.458,.94,.075);b(p,stone,.53,1.74,-.3,.24,.69,.29);batch(p)
}
b(town,soil,6.43,.273,9.68,.77,.022,12)
for(let j=0;j<5;j++)b(town,soil,6.3,.278,6.49+2.26*j,5.6,.031,.44)
for(let j=0;j<4;j++){
 let z=3.39+j*3.43,x=j?3.91:2.03
 b(cables,wood,x,1.61,z,.117,3.2,.13);b(cables,steel,x,3.07,z,1,.12,.15)
 for(let s of sides){
 b(cables,white,x+s*.39,3.22,z,.106,.23,.103)
 if(j<3)pipe(cables,navy,[[x+s*.39,3.32,z],[(x+3.91)/2+s*.39,2.97,z+1.71],[3.91+s*.39,3.32,z+3.43]],.021)
 }}
const signal=list(17,j=>mesh(cables,rock,light,0,0,0,.086,.086,.086))
for(let j=0;j<14;j++){let x=(j-6.5)*.75
 let w=wedge(dam,[[0,-.32],[0,5.3],[.91,5.3],[2.68,-.32]],-.373,.746,j%2?stone:0xa9b8c0)
 w.rotation.y=-pi/2;w.position.x=x
}
for(let s of sides){b(dam,steel,s*3.51,5.34,.52,3.64,.17,1.08);b(dam,white,s*3.51,5.56,1,3.64,.23,.092)}
for(let j=0;j<4;j++){b(dam,white,-2.98+j*1.02,3.1,1.73,.17,5.65,.422).rotation.x=-.307}
b(house,white,0,1,0,2.59,2.02,1.78);b(house,brick,0,2.04,0,2.84,.24,2.01)
for(let j=-2;j<=2;j++)b(house,0x207ca0,j*.45,1.36,.91,.32,.7,.058)
b(house,navy,0,.24,.92,1.54,.53,.11)
for(let j=0;j<3;j++){
 let x=-2.46+1.02*j
 b(spill,0x36d3ea,x,2.7,1.98,.899,5.33,.148).rotation.x=-.337
 b(spill,cyan,x,5.226,.5,.899,.073,1.41)
}
const spray=list(85,j=>mesh(spill,rock,j%2?foam:cyan,0,0,0,.095,.084,.21))
const streaks=list(142,j=>{let o=b(j<80?scene:lake,j%4?0x48b8db:foam,rand(-3.21,3.21),.019,0,.047,.018,rand(.13,.815));o.userData.offset=rand(0,23);return o})
const rainGeo=new T.BufferGeometry(),drops=[]
for(let j=0;j<1200;j++){let x=rand(-8,8),y=rand(0,18),z=rand(-6,8);drops.push(x,y,z,x+.053,y-.32,z)}
rainGeo.setAttribute('position',new T.Float32BufferAttribute(drops,3));const rain=new T.LineSegments(rainGeo,new T.LineBasicMaterial({color:0xc6ebff,transparent:true,opacity:.62}));scene.add(rain)
for(let s of sides){
 const o=mesh(wheel,new T.TorusGeometry(1.12,.074,8,44),wood,s*.515,0,0);o.rotation.y=pi/2
 b(mill,wood,s*.75,-.61,0,.168,1.65,.196)
}
for(let j=0;j<14;j++){let a=j*pi/7;b(wheel,0xf3ac54,0,1.18*cos(a),1.18*sin(a),1.22,.34,.11).rotation.x=a
 for(let s of sides)b(wheel,wood,.49*s,.54*cos(a),.54*sin(a),.086,1.08,.079).rotation.x=a}
rod(mill,steel,[-2.56,0,0],[.96,0,0],.124);b(mill,stone,-2.35,-.68,0,1.19,.35,1.24);rod(mill,0x008c91,[-2.83,0,0],[-1.87,0,0],.54)
for(let o of [town,wheel,mill,house,dam])batch(o)

