// Articulated dog. Head, jaw, ears and legs are children of the spine.
function makeDog(parent){
 const amber=0xdb8126,honey=0xffb549,tan=0xffd48a,chestnut=0x8e411b,coal=0x251625
 const root=group(parent),spine=group(root,0,.688,0),skull=group(spine,0,.53,.639)
 b(spine,amber,0,.026,0,.831,.759,1.456,.181)
 b(spine,honey,0,-.08,.35,.842,.657,.823,.168)
 b(spine,tan,0,-.099,.662,.647,.659,.297,.095)
 b(spine,0xe7182b,0,.235,.611,.983,.217,.823,.086)
 disk(spine,0,.175,1.035,.099,.045,0xffcc2c)
 b(skull,honey,0,.123,0,1.136,.933,.946,.195)
 b(skull,amber,-.249,.135,.396,.476,.654,.178,.082).rotation.z=-.163
 b(skull,tan,.018,.389,.422,.181,.392,.137,.065).rotation.z=.064
 const ears=[],eyes=[],brows=[],legs=[]
 for(let s of [-1,1]){
 let ea=group(skull,s*.458,.514,.003);ears.push(ea)
 b(ea,chestnut,s*.161,-.297,.048,.364,.779,.571,.105).rotation.z=-s*.129
 b(ea,0x76341d,s*.139,-.562,.065,.311,.271,.525,.103)
 let eyeGroup=group(skull,s*.252,.157,.49);eyes.push(eyeGroup)
 oval(eyeGroup,coal,0,0,0,.121,.154,.053);oval(eyeGroup,white,-.027,.061,.047,.037,.044,.013)
 oval(eyeGroup,0xffc58a,.024,-.079,.047,.022,.015,.009)
 brows.push(b(skull,0x60321a,s*.255,.37,.512,.226,.05,.05,.022))
 for(let z of [-.478,.467]){
 let l=group(spine,s*.278,-.093,z),joint=group(l,0,-.23,0)
 b(l,amber,0,-.128,0,.278,.366,.331,.07);b(joint,honey,0,-.121,0,.249,.358,.266,.062)
 b(joint,tan,0,-.302,.049,.284,.154,.38,.051)
 legs.push({l,joint,s,z})}
 }
 const jaw=group(skull,0,-.147,.401)
 b(jaw,coal,0,-.054,.19,.518,.125,.396,.05)
 b(jaw,tan,0,-.116,.175,.553,.116,.404,.05)
 const tongue=b(jaw,0xff7085,0,.014,.34,.236,.069,.333,.033)
 const teeth=group(skull)
 b(skull,tan,0,-.051,.583,.642,.258,.386,.098)
 b(skull,coal,0,.023,.766,.289,.165,.14,.057)
 oval(skull,0x786477,-.042,.066,.832,.069,.021,.009)
 for(let s of [-1,1]){let tooth=mesh(teeth,cone,white,.187*s,-.199,.707,.051,.154,.056);tooth.rotation.z=pi
 for(let k=0;k<3;k++)oval(skull,0xaf672b,s*(.18+.046*k),-.06-.038*(k%2),.767,.012,.012,.008)}
 const tail=group(spine,0,.171,-.646)
 b(tail,amber,0,.147,-.296,.215,.242,.693,.097).rotation.x=.44
 b(tail,tan,0,.377,-.683,.226,.229,.342,.094).rotation.x=.66
 const ridge=group(spine)
 for(let k=0;k<5;k++)mesh(ridge,cone,amber,0,.43,-.49+.19*k,.134,.265,.16).rotation.x=-.64
 function act(t,x,z,yaw,opt={}){
 let {gait=0,angry=0,wag=0,up=0,lay=0,tilt=0,pitch=0,turn=0,earsUp=0,jump=0,bark=0,crouch=0,happy=0,closed=0}=opt
 root.position.set(x,.019+jump,z);root.rotation.y=yaw
 let a=sin(t*15.6),breath=sin(5*t)
 spine.position.y=.699+.076*gait*abs(a)-.278*lay+.018*breath-.105*crouch+.1*up
 spine.rotation.x=.183*crouch-.48*up+.053*gait*a
 skull.rotation.set(pitch+.031*breath-.151*bark-.23*crouch+.31*up,turn,tilt)
 skull.position.z=.635+.073*bark;skull.position.y=.54+.041*breath-.18*lay+.035*bark
 jaw.rotation.x=.022+.201*angry+.433*happy+.506*bark+.051*angry*sin(30*t)
 teeth.visible=angry>.32;tongue.visible=happy>0
 ridge.visible=angry>.62
 tail.rotation.y=.95*wag*sin(16*t)+.114*sin(t*2)*(1-angry)*(1-lay)
 tail.rotation.x=.36*wag-.39*lay-.28*angry
 for(let i=0;i<2;i++){
 let sign=i?1:-1
 ears[i].rotation.z=sign*(.17+.87*earsUp+.17*bark+.244*gait*abs(a))
 ears[i].rotation.x=-.16+.1*gait*a
 eyes[i].scale.y=1-.911*closed;brows[i].rotation.z=sign*(.53*angry-.116*happy)
 brows[i].position.y=.375-.034*angry+.034*earsUp}
 for(let {l,joint,s,z} of legs){let cycle=s*Math.sign(z)*a*gait
 l.rotation.x=cycle*.69-Math.sign(z)*lay*1.13-(z>0?.85:0)*up-(z>0?.67:.04)*crouch
 joint.rotation.x=max(0,cycle)*.57+.22*up+.18*lay}
 }
 return {root,spine,skull,tail,act}
}
const dog=makeDog(world),h=person(world,'boy'),f=person(world,'dad',2),m=person(world,'mom',3)
const bag=group(),treat=group()
b(bag,0x753921,0,0,0,1.24,.86,.381,.072)
b(bag,0x994826,0,.221,.021,1.26,.39,.381,.064)
b(bag,gold,0,.046,.234,.21,.172,.064,.027)
for(let s of [-1,1]){b(bag,0x482a21,s*.193,.499,0,.066,.172,.105,.021);b(bag,0x552b1e,s*.41,0,.209,.072,.761,.028)}
b(bag,0x512821,0,.579,0,.461,.075,.104,.031)
b(treat,0x9d4d15,0,0,0,.555,.166,.137,.039)
for(let d of [-1,1])for(let j of [-1,1])oval(treat,0xf0a137,.26*d,.074*j,0,.105,.105,.076)
for(let j=-1;j<=1;j++)for(let d of [-1,1])disk(treat,j*.109,0,d*.069,.025,.013,0xffd98c)
function carry(a,drop=0,point=null){
 bag.visible=true;bag.position.copy(hand(a,0));bag.position.y-=.516
 if(point)bag.position.lerp(point,drop)
 bag.rotation.set(.02,a.root.rotation.y*(1-drop)+.22*drop,.053*sin(a.legs[1].rotation.x*3))
}
function at(obj,vec){obj.position.copy(vec);obj.visible=true}
function focus(obj,w,angle=0,pitch=0){shot(...loc(obj).toArray(),w,angle,pitch)}
function onFace(a,w,angle=0,pitch=0){focus(a.head,w,angle,pitch)}
function aim(a,j,target,k=1){reach(a.arms[j],target,k)}
function relax(a,t,n=1){a.body.position.y+=.023*sin(t*3.8)*n;a.head.rotation.z=.05*sin(t*2.66)*n}

