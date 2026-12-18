const study=group(),desk=group(study),student=character("Minh",0xf6a71b,navy,0x402830,0xffbc88,1.54)
study.add(student.root);student.apron.visible=false
student.root.position.set(.17,0,-.27)
const shadeBlue=0x2e5776
b(study,0x294259,0,1.5,-1.52,8,5,.13)
b(study,0x84543b,0,-.06,0,8,.12,7)
for(let k=-2;k<=2;k++)b(study,0x3a5466,k*1.07,1.54,-1.42,.046,3.3,.033)
b(study,wood,-.61,1.53,-1.33,1.94,1.86,.11)
b(study,0x18305a,-.61,1.53,-1.26,1.78,1.72,.05)
for(let k=0;k<26;k++)b(study,light,rand(-1.44,.23),rand(1.12,2.27),-1.22,.019,.018,.017)
for(let k=0;k<4;k++){
 let x=-1.27+.426*k
 b(study,navy,x,.885,-1.16,.4,.39,.035)
 b(study,brick,x,1.04,-1.12,.42,.092,.051)
 for(let s of sides)b(study,lights[k],x+s*.091,.911,-1.089,.106,.117,.04)
}
for(let k=-1;k<=1;k++)b(study,wood,-.61+.89*k,1.53,-1.044,.046,1.82,.069)
b(study,wood,-.61,1.54,-1.01,1.91,.058,.058)
b(desk,wood,0,.73,.48,2.43,.16,1.02,.04)
b(desk,0xe4a76e,0,.807,.48,2.44,.029,1.02)
for(let s of sides){
 b(desk,0x1c6574,.15+.215*s,.85,.54,.445,.049,.58,.013).rotation.z=s*.069
 b(desk,white,.15+.215*s,.884,.54,.413,.048,.56,.016).rotation.z=s*.069
 for(let k=0;k<9;k++)b(desk,steel,.15+.211*s,.912,.324+.051*k,k%3?.339:.25,.003,.011).rotation.z=s*.069
 b(desk,wood,s*1.01,.374,.57,.131,.74,.139)
}
drum(desk,navy,-.69,.849,.365,.19,.05)
rod(desk,0x0e777c,[-.69,.86,.365],[-.81,1.41,.32],.034)
rod(desk,0x229293,[-.81,1.41,.32],[-.49,1.54,.395],.036)
mesh(desk,new T.CylinderGeometry(.101,.241,.23,24),0x18a2a4,-.49,1.459,.395)
const bulbMat=glow(0xffdf74),orb=new T.SphereGeometry(1,20,14)
mesh(desk,orb,bulbMat,-.49,1.309,.395,.094,.098,.094)
const lamp=new T.PointLight(0xffcb73,1.45,2.45);lamp.position.set(-.43,1.214,.42);desk.add(lamp)
batch(study);batch(desk)
const twig=group(scene,.32,.066,7.93)
for(let s of sides)mesh(scene,rock,0x788686,.32+s*.83,.021,7.93,.48,.381,.569)
rod(twig,wood,[-.75,0,0],[.75,0,0],.071)
for(let k=0;k<5;k++){
 let x=-.48+k*.243,a=k*1.24
 rod(twig,0xb66c35,[x,0,0],[x+.114,.35*cos(a),.35*sin(a)],.038)
}
const board=group(scene,-4.49,.31,8.51)
b(board,wood,0,.41,0,1.66,.22,.64,.043)
const lamps=list(4,j=>{
 let p=group(board,(j-1.5)*.389,.52,0),m=glow(0x506579)
 drum(p,steel,0,.086,0,.084,.166)
 mesh(p,orb,m,0,.272,0,.154,.174,.154)
 return {p,m}
})
pipe(board,navy,[[0,.41,0],[-.36,.569,-.62],[0,.75,-1.33]],.027)
const demo=group(),testWheel=group(demo,0,1.035,0),jug=group(demo)
b(demo,shadeBlue,0,-.11,0,16,.16,12)
b(demo,0x174064,0,2,-1.13,15,9,.15)
for(let k=0;k<14;k++)b(demo,0x2b5375,0,k*.35,-1.04,12,.015,.018)
for(let z of [-.37,.37]){
 mesh(testWheel,new T.TorusGeometry(.776,.041,8,40),wood,0,0,z)
 rod(demo,steel,[0,0,z*1.5],[0,1.04,z*1.5],.069)
 rod(demo,steel,[0,1.04,z*1.5],[.38,0,z*1.5],.04)
}
for(let j=0;j<10;j++){
 let p=group(testWheel);p.rotation.z=j*pi/5
 b(p,j===0?brick:0xf29838,.78,0,0,.263,.076,.76,.014)
 for(let z of [-.319,.319])b(p,wood,.37,0,z,.75,.055,.05)
}
disc(testWheel,0xd59030,0,0,0,.136,1.27)
b(demo,0x0c8aaf,0,.023,0,2.72,.09,1.54)
for(let s of sides)b(demo,steel,0,.067,s*.784,2.79,.116,.072)
mesh(jug,new T.CylinderGeometry(.267,.211,.53,20,1,true),new T.MeshStandardMaterial({color:0xf77942,side:T.DoubleSide}),0,0,0)
drum(jug,brick,0,-.254,0,.218,.039)
mesh(jug,new T.TorusGeometry(.168,.033,8,24),brick,.289,0,0)
const contents=drum(jug,cyan,0,.18,0,.249,.091)
const pouring=list(36,j=>mesh(demo,rock,j%3?cyan:foam,0,0,0,.041,.088,.046))
const marker=list(16,k=>mesh(demo,rock,light,0,0,0,.041,.041,.041))


