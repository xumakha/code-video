const windowMat=new T.MeshBasicMaterial({color:0xffd17f}),glow=new T.MeshBasicMaterial({color:0xffeda4})
const yard=group(),houseFront=group(),living=group(),exterior=group(),forest=group()
const picket=0xffebc6,doorX=-1.84,facade=0xf9a075,darkTrim=0x814141
const dome=mesh(world,new T.SphereGeometry(106,32,24),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:{hour:{value:0}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 d; uniform float hour;
 void main(){float k=smoothstep(-0.09,0.53,normalize(d).y);
 vec3 c=mix(mix(vec3(1.,.57,.218),vec3(.22,.46,.87),k),mix(vec3(.122,.137,.349),vec3(.009,.016,.103),k),hour);gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`}))
dome.castShadow=dome.receiveShadow=false;dome.renderOrder=-2
const stars=group()
for(let i=0;i<155;i++)oval(stars,glow,rand(-47,47),rand(7,32),rand(25,55),.044,.044,.044)
oval(stars,glow,-6.9,11.16,28,1.11,1.11,1.11);batch(stars)
b(yard,0x72af50,0,-.13,10,100,.23,80)
b(yard,0x737076,0,.002,13,99,.019,5.98)
b(yard,0xddd3ba,0,.014,9.44,58,.032,1.3)
for(let i=-9;i<=9;i++)b(yard,ivory,i*3.19,.018,13,1.73,.013,.11)
for(let j=0;j<8;j++)b(yard,0xd6b295,-1.65+.225*j,.019,.58+1.124*j,3.76,.036,1.06,.018)
for(let s of [-1,1]){
 for(let j=0;j<4;j++){
 house(yard,s*(8.64+j*7.93),19.84,j+(s>0?1:0),pi)
 tree(yard,s*(5.19+j*7.5),16.59,.99)
 house(yard,s*16,j*8-13,j+1,-s*pi/2)}
 for(let k=0;k<4;k++)tree(yard,s*(8.86+.35*k),k*4-3,1.22)
 for(let m=0;m<35;m++){
 let x=s*rand(3.82,7.1),z=rand(.18,8.41)
 mesh(yard,rock,0x4b922c,x,.095,z,.193,.21,.267)
 oval(yard,[yellow,ivory,0xff646f][m%3],x,.29,z,.077,.091,.085)}
 for(let z of [5,16]){
 let x=s*6.45
 b(yard,ink,x,2.28,z,.125,4.65,.123)
 b(yard,glow,x,4.36,z,.433,.72,.431,.048);b(yard,ink,x,4.79,z,.651,.139,.651)
 mesh(yard,cone,ink,x,5,z,.43,.36,.44)}
}
for(let i=0;i<48;i++){let z=rand(17,32),x=rand(-12,12);if(z<25&&abs(x)<1.57)continue
 let h=rand(3.97,8.44)
 b(forest,0x633a23,x,h*.31,z,.357,h*.65,.357)
 for(let j=0;j<3;j++)mesh(forest,cone,[0x103d47,0x1e6145,0x2a8267][j],x,h*(.49+j*.203),z,1.72-j*.291,h*.47,1.72-j*.291)}
b(forest,0x94795a,0,.013,24,3.77,.05,16)
batch(forest)
function fence(p,len){
 const count=Math.floor(len/.537)
 for(let j=0;j<count;j++){let x=(j+.5)*len/count-len*.5;b(p,picket,x,.668,0,.427,1.34,.159,.048)}
 for(let y of [.378,1.03])b(p,0xe8b67b,0,y,-.06,len,.133,.156)
 batch(p)
}
for(let s of [-1,1]){
 let a=group(yard,s*4.665,0,8.56);fence(a,5.88)
 a=group(yard,s*7.53,0,4.22);fence(a,8.51);a.rotation.y=pi/2
 b(yard,wood,1.66*s,.895,8.56,.31,1.83,.376,.045)
 b(yard,picket,1.66*s,1.876,8.56,.42,.18,.477,.042)}
const gate=group(yard,-1.609,0,8.56),swing=group(gate,1.604,0,0)
fence(swing,3.199);b(swing,wood,0,.677,.132,3.21,.162,.153).rotation.z=.316
batch(yard)
for(let [x,w] of [[-5.49,4],[-.124,.236],[5.89,3.24]])b(houseFront,facade,x,3.09,0,w,6.19,.33)
b(houseFront,facade,0,5.366,0,15.25,1.8,.34)
b(houseFront,facade,2.12,.592,0,4.33,1.187,.34)
for(let s of [-1,1]){
 for(let x of [-3.479,-.219])b(houseFront,darkTrim,x,2.277,s*.174,.23,4.67,.176)
 b(houseFront,darkTrim,doorX,4.47,s*.174,3.48,.23,.173)
 for(let y of [1.214,4.36])b(houseFront,ivory,2.05,y,s*.186,4.477,.202,.271,.028)
 for(let x of [.066,4.16])b(houseFront,white,x,2.85,s*.186,.159,3.26,.21)
 b(houseFront,white,2.07,3.97,s*.117,4.2,.079,.095)
 for(let x of [.84,3.43])b(houseFront,white,x,4.171,s*.103,.09,.48,.097)
}
const glass=mesh(houseFront,sheet,new T.MeshBasicMaterial({color:0x99ddff,transparent:true,opacity:.083,side:T.DoubleSide,depthWrite:false}),2.11,2.79,0,4.11,3.08,1);glass.castShadow=false
for(let x of [.19,3.98])for(let k=-1;k<=1;k++)b(houseFront,k%2?0x295d87:0x387bab,x+.154*k,2.91,-.36,.194,3.48,.241,.067)
const door=group(houseFront,-3.379,.013,0)
b(door,0x98442b,1.54,2.2,0,3.08,4.394,.212,.064)
for(let d of [-1,1]){
 for(let j of [0,1])for(let k of [0,1]){let x=.858+j*1.35,y=1.132+2.084*k
 b(door,0xc26935,x,y,d*.118,1.219,1.847,.063,.033)
 b(door,0xac522c,x,y,d*.153,1.051,1.617,.057,.024)}
 b(door,ink,2.751,1.76,d*.213,.261,.633,.089,.021)
 disk(door,2.752,1.82,d*.325,.117,.22,gold)
 b(door,0xffb139,2.53,1.82,d*.43,.619,.131,.138,.048)
}
b(door,0x343853,2.677,2.438,-.232,.754,.363,.122,.033)
b(houseFront,ink,-.187,2.438,-.274,.281,.411,.193,.034)
const bolt=group(door,2.634,2.438,-.349)
b(bolt,0xe9bd5e,0,0,0,.724,.142,.137,.028);b(bolt,gold,-.17,.094,-.082,.119,.258,.142,.031)
b(exterior,darkTrim,0,5.36,.45,15.59,.263,1.77)
for(let x of [-4.161,4.95]){
 b(exterior,ink,x,3.31,.27,.212,.89,.379);b(exterior,glow,x,3.39,.649,.42,.61,.373,.062);b(exterior,ink,x,3.766,.67,.557,.131,.559,.041)}
exterior.add(plant);plant.position.set(-4.64,0,.8);plant.scale.setScalar(1.83)
const porch=new T.PointLight(0xffbd68,18,8,1.77);world.add(porch);porch.position.set(-1.47,3.95,1.89)
const lamp=new T.PointLight(0xffd28d,23,11,1.86);world.add(lamp);lamp.position.set(.03,4.88,-3.79)
const furniture=group(living)
for(let k=0;k<13;k++)b(living,k%2?0xd99a61:0xf1b56f,0,-.094,-k*.806-.398,15.34,.18,.793)
b(living,0xffdea5,0,3.41,-10.29,15.36,12.86,.249)
for(let s of [-1,1]){b(living,0x82c8bf,s*7.48,3.2,-5.16,.188,12.43,10.66);b(living,white,s*7.32,.271,-5,.212,.54,10)}
b(living,0x007e83,-1.06,.012,-4.117,7.783,.039,4.865,.061)
for(let k=0;k<4;k++)for(let s of [-1,1])b(living,0x4ebcc3,-1.06,.041,-4.117+s*(1.862+.14*k),7.762,.014,.058)
living.add(sofa);sofa.position.set(-2.81,0,-7.5);sofa.scale.set(2.913,1.558,2.26)
let fern=plant.clone();living.add(fern);fern.scale.setScalar(2.46);fern.position.set(-6.24,0,-4.1)
for(let j=0;j<3;j++){
 let x=-4.93+2.155*j
 b(living,wood,x,4.057,-10.07,1.92,2.196,.165)
 b(living,white,x,4.057,-9.963,1.75,2.025,.063)
 b(living,[0xff9e53,0x52b9be,0x7e7acc][j],x,4.05,-9.917,1.51,1.766,.037)
 disk(living,x+.27,4.43,-9.87,.269,.061,0xffdd65)
 mesh(living,cone,0x34695c,x-.146,3.759,-9.86,.52,.936,.08)}
for(let x of [1.86,3.69,5.52]){
 b(living,0x307d83,x,1.061,-9.303,1.808,2.12,1.52,.033)
 b(living,ivory,x,2.178,-9.21,1.847,.219,1.821,.035)
 b(living,0xf8e6c2,x,4.44,-9.697,1.784,1.91,.85,.033)
 for(let y of [1.683,3.883])b(living,gold,x,y,-(y<2?8.5:9.23),.53,.081,.129)}
mesh(living,cyl,coral,1.71,2.548,-8.995,.496,.544,.496)
mesh(living,cyl,ink,1.71,2.844,-8.995,.51,.078,.51)
for(let i=0;i<3;i++)mesh(living,cyl,[0xff635e,white,0x99cbdb][i],4.23+i*.57,2.55,-8.87,.236,.614,.236)
const table=group(furniture,-.64,0,-4.279)
b(table,0x844022,0,1.078,0,3.93,.23,1.773,.061)
b(table,0xf19659,0,1.207,0,4.027,.124,1.83,.032)
for(let x of [-1.621,1.621])for(let z of [-.677,.677])b(table,wood,x,.536,z,.23,1.095,.245)
const tv=group(furniture,-4.9,0,-1.855);tv.rotation.y=pi-.48
b(tv,wood,0,.562,0,3.619,1.061,.83,.04);b(tv,black,0,2.126,0,3.494,2.095,.191,.059)
b(tv,new T.MeshBasicMaterial({color:0x3ab0dc}),0,2.13,.109,3.271,1.89,.051)
const sunTV=disk(tv,.5,2.5,.141,.3,.021,0xffda37)
for(let i=-1;i<=1;i++)mesh(tv,cone,0x7cc73f,i*.86,1.749,.178,.712,1.113,.047)
batch(living)
const bowl=group(),food=group()
mesh(bowl,new T.CylinderGeometry(.539,.425,.349,24),0xe22e32,0,.19,0)
mesh(bowl,cyl,white,0,.372,0,.558,.064,.558);mesh(bowl,cyl,0x863124,0,.408,0,.471,.022,.471)
for(let i=0;i<27;i++){let x=.38*sqrt(i/27);mesh(bowl,rock,i%2?0xc77330:0x9c5421,x*cos(2.4*i),.461-.126*x,x*sin(2.4*i),.088,.086,.093)}
mesh(food,cyl,ivory,0,0,0,.609,.109,.609);oval(food,white,.17,.162,.043,.319,.214,.301)
for(let k=0;k<7;k++)oval(food,k%2?0xdc4522:0x70c831,-.232+.149*cos(k),.131,.296*sin(k),.12,.101,.123)

