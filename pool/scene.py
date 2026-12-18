from pathlib import Path
import bpy,bmesh,json,math,sys,bisect
from math import sin,cos,pi,sqrt,radians
from mathutils import Vector as V
out=Path('out/pool')
data=json.loads(Path('pool/timing.json').read_text(encoding='utf8'))
shots=data['shots']
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.engine='BLENDER_EEVEE'
scene.render.resolution_x,scene.render.resolution_y,scene.render.fps=720,1280,30
scene.frame_end=round(30*shots[-1])
scene.world=bpy.data.worlds.new('Sky');scene.world.color=(.62,.84,1)
objs=[];meshes=[];cache={};mats={};items=[];ix={}
def mat(c):
 if c not in mats:
  m=bpy.data.materials.new(hex(c));m.diffuse_color=[((c>>n&255)/255)**2.2 for n in [16,8,0]]+[1];mats[c]=m
 return mats[c]
def geom(shape,dims,r,c):
 key=(shape,dims,r,c)
 if key in cache:return cache[key]
 m=bpy.data.meshes.new(shape)
 bm=bmesh.new()
 if shape=='box':
  bmesh.ops.create_cube(bm,size=1)
  bmesh.ops.scale(bm,vec=dims,verts=list(bm.verts))
  if r:bmesh.ops.bevel(bm,geom=list(bm.edges),offset=min(r,.491*min(dims)),segments=3,profile=.5,affect='EDGES')
 elif shape=='orb':
  bmesh.ops.create_icosphere(bm,subdivisions=r,radius=1)
  bmesh.ops.scale(bm,vec=dims,verts=list(bm.verts))
 elif shape=='pin':
  bmesh.ops.create_cone(bm,cap_ends=True,segments=24,radius1=dims[0],radius2=dims[0],depth=dims[1])
 elif shape=='ring':
  R,t=dims;N=64;vs=[]
  for j in range(N):
   a=j*2*pi/N
   for k in range(8):
    b=k*pi/4;vs.append(bm.verts.new(((R+t*cos(b))*cos(a),t*sin(b),(R+t*cos(b))*sin(a))))
  for j in range(N):
   for k in range(8):bm.faces.new([vs[(x%N)*8+y%8] for x,y in [(j,k),(j+1,k),(j+1,k+1),(j,k+1)]])
  bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
 bm.to_mesh(m);bm.free();m.materials.append(mat(c));m.calc_loop_triangles()
 idx=len(meshes);meshes.append([c,[[round(x,6) for x in a.co] for a in m.vertices],[list(t.vertices) for t in m.loop_triangles]])
 cache[key]=m,idx;return m,idx
def node(p=None,xyz=(0,0,0),name='Root',mesh=(None,-1),rot=(0,0,0)):
 o=bpy.data.objects.new(name,mesh[0]);scene.collection.objects.link(o);o.parent=p;o.location=xyz;o.rotation_euler=rot
 ix[o]=len(objs);objs.append(o);items.append([ix.get(p,-1),mesh[1]])
 return o
def box(p,c,xyz,d,r=0,rot=(0,0,0)):return node(p,xyz,'Block',geom('box',d,r,c),rot)
def orb(p,c,xyz,d,n=2):return node(p,xyz,'Soft',geom('orb',d,n,c))
def pin(p,c,xyz,r,l,axis=False):return node(p,xyz,'Axle',geom('pin',(r,l),0,c),(pi/2 if axis else 0,0,0))
def ring(p,c,xyz,R,t):return node(p,xyz,'Ring',geom('ring',(R,t),0,c))
def rod(p,c,a,b,r):
 d=V(b)-V(a);m=pin(p,c,(V(a)+V(b))*.5,r,round(d.length,6));m.rotation_euler=d.to_track_quat('Z','Y').to_euler();return m
def arc(p,c,arr,r):
 for a,b in zip(arr,arr[1:]):rod(p,c,a,b,r)
 for a in arr[1:-1]:orb(p,c,a,(r,r,r))
white=0xfff6dc;cream=0xffe19a;red=0xf62e3c;mint=0x06bca9;blue=0x1878dc;sky=0x65ceff;gold=0xffbd13;honey=0xf39c2e;wood=0xb76730;brown=0x713b29;dark=0x202034;metal=0x435779;skin=0xffad72;orange=0xff7000;green=0x42c050
duo=[-1,1]
def S(x,a=0,b=1):
 u=min(1,max(0,(x-a)/(b-a)));return u*u*(3-2*u)
def L(x,y,u):return x+(y-x)*u
def show(o,b):o.scale=(1,)*3 if b else (0,)*3
def link(o,a,b):
 d=V(b)-V(a);o.location=(V(a)+V(b))/2;o.rotation_euler=d.to_track_quat('Z','Y').to_euler();o.scale.z=(d.length+.04)/.3
events=data['events']
grey=0x9eaab8;navy=0x213a61;coal=0x231d2a;stone=0xe0d0b5;shade=0xb5a68e;etch=0x746855;oak=0xe4a460;wall=0xf2d49b;pine=0x337765;rose=0xcf5941;silver=0xcaddeb;purple=0xc058b4
dyn=[];roots=[]
def mark(*aa):dyn.extend(aa)
def part(name):
 a=node(name=name);roots.append(a);mark(a);return a
def put(a,x,y,z,yaw=0,r=1):
 a.location=x,y,z;a.rotation_euler.z=yaw;a.scale=(r,)*3
def span(o,a,b):
 d=V(b)-V(a);o.location=(V(a)+V(b))/2;o.rotation_euler=d.to_track_quat('Z','Y').to_euler();o.scale.z=(d.length+.035)/.3
def face(p,baby=False,rock=False,hair=coal,dad=False):
 c=stone if rock else skin;ink=etch if rock else dark
 if rock:hair=shade
 h=node(p);box(h,c,(0,0,0),(.522,.449,.456),.071)
 box(h,hair,(0,.029,.184),(.553,.457,.164),.058)
 box(h,hair,(0,.164,.047),(.548,.178,.309),.046)
 eyes=[];brows=[]
 for s in duo:
  box(h,hair,(.245*s,.015,.078),(.067,.327,.139),.028)
  box(h,c,(.269*s,0,-.042),(.078,.108,.125),.027)
  eyes.append(box(h,ink,(.106*s,-.23,-.013),(.045,.021,.067),.01))
  if not rock:orb(eyes[-1],white,(-.008,-.014,.017),(.008,)*3)
  brows.append(box(h,hair,(s*.111,-.231,.066),(.101,.024,.021),.007))
  if not rock:box(h,0xf18465,(s*.162,-.223,-.069),(.074,.009,.016),.004)
 if dad:box(h,c,(-.099,-.246,.066),(.016,.012,.034),0,(0,-.22,0))
 if baby:
  arc(h,hair,[(-.123,-.222,.182),(-.043,-.251,.131),(.022,-.254,.123),(.059,-.25,.151),(.028,-.249,.183)],.028)
 mouth=node(h,(0,-.232,-.117))
 arc(mouth,ink if rock else 0x772f2a,[(-.061,0,.017),(-.027,0,.002),(.011,0,0),(.061,0,.017)],.008)
 talk=box(h,ink if rock else 0x692323,(0,-.233,-.112),(.072,.02,.051),.009);show(talk,False)
 return h,eyes,brows,mouth,talk
def expression(f,mood=1,say=False,blink=False):
 h,eyes,brows,mouth,talk=f
 for s,a,b in zip(duo,eyes,brows):
  a.scale.z=.09 if blink else 1
  b.rotation_euler.y=s*(.34 if mood<0 else -.07)
 mouth.scale.z=.06 if not mood else mood;mouth.scale.x=0 if say else 1
 show(talk,say)
def character(name,c,pants,hair=coal):
 a=part(name);body=node(a,(0,0,.853));f=face(body,name=='Minh',hair=hair)
 f[0].location=(0,0,.481)
 box(body,c,(0,0,0),(.448,.311,.531),.049)
 box(body,pants,(0,0,-.242),(.423,.298,.146),.032)
 if name in ['Minh','Reporter']:box(body,white,(0,-.153,0),(.147,.034,.477),.012)
 if name in ['Mother','Gran']:
  box(f[0],hair,(0,.263,.042),(.311,.229,.283),.072)
  for k in [-1,1]:box(f[0],grey,(k*.231,-.127,.117),(.041,.179,.082),.013)
 if name.startswith('Grand'):
  box(f[0],hair,(0,-.238,-.078),(.232,.039,.048),.016)
  box(f[0],c,(0,0,.234),(.59,.511,.127),.05)
  box(f[0],c,(0,-.275,.196),(.604,.204,.042),.013)
  for k in duo:box(body,shade if name=='GrandRock' else wood,(k*.112,-.169,.027),(.167,.037,.165),.013)
 arms=[];legs=[]
 for s in duo:
  arms.append([box(body,c,(0,0,0),(.132,.152,.3),.029),box(body,c,(0,0,0),(.124,.131,.3),.029),box(body,skin,(0,0,0),(.132,.145,.143),.029)])
  legs.append([box(a,skin if name=='Swim' and j==1 else pants,(0,0,0),(.178,.211,.3),.03) for j in duo]+[box(a,skin if name in ('Swim','Rest') else dark,(0,0,0),(.202,.318,.137),.029)])
 mark(body,f[0],*f[1],*f[2],*f[3:],*sum(arms,[]),*sum(legs,[]))
 return a,body,f,arms,legs
def view(c,h,d=(0,-1,.097),lens=43):return list(V(c)+V(d).normalized()*h*lens/36),list(c),lens

grass=0x8ccf42;lime=0xb7df49;fir=0x188453;deep=0x115848;path=0xce8950;mud=0x965634;asphalt=0x43506a;sun=0xffbe0b;rock=0x829098
def cone(p,c,x,y,z,r,h):
 key=('fir',c)
 if key not in cache:
  m=bpy.data.meshes.new('Fir')
  bm=bmesh.new();bmesh.ops.create_cone(bm,cap_ends=True,segments=8,radius1=1,radius2=.125,depth=1)
  bm.to_mesh(m);bm.free();m.materials.append(mat(c));m.calc_loop_triangles()
  cache[key]=m,len(meshes);meshes.append([c,[list(a.co) for a in m.vertices],[list(t.vertices) for t in m.loop_triangles]])
 o=node(p,(x,y,z),'Fir',cache[key]);o.scale=(r,r,h)
def bush(p,x,y,z,r):
 b=node(p,(x,y,z));b.scale=(r,)*3
 for j,c in enumerate([fir,0x50ac37,lime]):orb(b,c,((j-1)*.41,.14*cos(j*4),.27+.228*sin(j*2)),(.567,.527,.523))
def tuft(p,x,y,z,r):
 for k in [-1,0,1]:box(p,[lime,grass,0x62ba28][k],(x+k*r*.256,y,z+.43*r),(.184*r,.148*r,r),.018,(0,.43*k,0))
hero=character('Inventor',sun,brown)
head=hero[2][0]
box(head,orange,(0,0,.176),(.583,.52,.081),.035)
for s in duo:
 box(head,orange,(s*.123,-.256,.188),(.241,.064,.139),.031)
 box(head,0xffcd59,(s*.123,-.291,.188),(.194,.021,.096),.009)
 box(head,white,(s*.091,-.304,.194),(.021,.009,.071),.003,(0,.448,0))
def at(n,f=0):
 e=events[n];return L(e['start'],e['end'],f)
def A(n,l=0,h=1):return S(t,at(n,l),at(n,h))
def aim(eye,target,l=36):return list(eye),list(target),l

import garden
house,gardenSide,tree,seat,table=garden.build(globals())
aqua=0x19c7ec;waterBlue=0x26c9ea;glint=0x91efff;tile=0x52bdea;grout=0xb7e6f9;mem=0x105675;stoneGray=0xc2c7cb;deck=0xffedca
def put0(*parts):
 for a in parts:put(a,0,0,0)
def rect(a,c,x0,x1,y0,y1,z0,z1,r=0):
 return box(a,c,((x0+x1)/2,(y0+y1)/2,(z0+z1)/2),(x1-x0,y1-y0,z1-z0),r)
def land(p,x0,x1,y0,y1):
 for c,a,b in [(0x8b472c,-3.426,-2.624),(0xb36739,-2.624,-1.706),(0xd88648,-1.706,-.413),(mud,-.413,-.119),(grass,-.119,0)]:
  rect(p,c,x0,x1,y0,y1,a,b,.009)
def ground(name,w,l,end=-10,xmax=8):
 a=part(name)
 if w==0:land(a,-8,xmax,end,10);return a
 land(a,-8,-w,end,10)
 if xmax>0:land(a,w,xmax,end,10)
 land(a,-w,min(w,xmax),l,10)
 if end<-l:land(a,-w,min(w,xmax),end,-l)
 rect(a,path,-w,min(w,xmax),max(-l,end),l,-3.426,-1.796)
 return a
flat=ground('A Lawn',0,0)
pits=[ground('B Dig',w,l) for w,l in [(.647,.797),(1.321,2.423),(2.388,4.388)]]
for j,(w,l) in enumerate([(.647,.797),(1.321,2.423),(2.388,4.388)]):
 if j<2:rect(pits[j],path,-w,w,-l,l,-1.814,[-.479,-1.091][j])
 for k in range(18):
  r=.126+.103*cos(k)**2
  orb(pits[j],mud if k%3 else path,(w+.469+.255*sin(4*k),-l+.627+.653*cos(k),r*.591),(1.369*r,1.701*r,r))
finalYard=ground('Finished yard',2.39,4.39)
section=ground('B Section',2.39,4.39,-10,0)
# Front edge cut in the cover
poster=ground('Cover core',2.39,4.39,-2.986,8)
back=part('Horizon')
box(back,0x81c748,(0,0,-3.598),(79,79,.303))
for j in range(46):
 y=-8+(j*2.347)%16
 z=-.4-(j*.442)%2.891
 if abs(y)>4.406 or z<-1.979:orb(section,0x9a542e,(.004,y,z),(.012,.087,.044),1)
for j in range(17):orb(poster,0x93532c,(-3.572+(j*1.417)%7,-2.989,-2.04-.914*(sin(j*3)**2)),(.076,.012,.049))
def lining(name,w,d,z,th,c,mode):
 a=part(name)
 lo=-2.986 if mode=='cover' else -d
 hi=0 if mode=='cut' else w
 rect(a,c,-w,hi,lo,d,z-th,z,.006)
 rect(a,c,-w,-w+th,lo,d,z,-.005,.007)
 if hi>0:rect(a,c,w-th,w,lo,d,z,-.005,.007)
 if mode!='cover':rect(a,c,-w+th,min(hi,w-th),lo,lo+th,z,-.005,.006)
 rect(a,c,-w+th,min(hi,w-th),d-th,d,z,-.005,.006)
 return a
shells={}
for mode in ['whole','cover','cut']:
 a=part('Base')
 lo=-2.986 if mode=='cover' else -4.39
 hi=0 if mode=='cut' else 2.39
 rect(a,0x858585,-2.39,hi,lo,4.39,-1.801,-1.733)
 layers=[a,lining('Concrete',2.39,4.39,-1.453,.28,stoneGray,mode),lining('Seal',2.11,4.11,-1.396,.057,mem,mode),lining('Tile',2.053,4.053,-1.35,.053,tile,mode)]
 til=layers[3]
 for k in range(6):
  z=-.075-.237*k
  for x in ([-1.996] if hi==0 else [-1.996,1.996]):box(til,grout,(x,(max(-4,lo)+4)*.5,z),(.014,4-max(lo,-4),.014))
  box(til,grout,(-1 if hi==0 else 0,3.996,z),(2 if hi==0 else 4,.015,.014))
 for j in range(-15,16):
  if j*.25>=lo:
   for x in ([-1.995] if hi==0 else [-1.995,1.995]):box(til,grout,(x,j*.25,-.681),(.014,.015,1.332))
 for j in range(-7,1 if hi==0 else 8):box(til,grout,(j*.25,3.995,-.681),(.017,.017,1.331))
 for j in range(4):
  y=-4+j*.331
  if mode=='cover':y+=1.116
  if y<lo:continue
  rect(til,grout,-1.93,-.812,y,y+.333,-1.362,-.164-j*.252,.028)
  rect(til,0x4cb8dc,-1.91,-.819,y+.324,y+.342,-.394-j*.252,-.2-j*.252)
 if mode=='whole':
  for j in range(-7,8):box(til,grout,(j*.25,0,-1.343),(.014,8,.009))
  for j in range(-15,16):box(til,grout,(0,j*.25,-1.343),(4,.015,.009))
 if mode!='cut':
  for x in [-1.826,-.998]:
   rail=node(til,(0,1.126 if mode=='cover' else 0,0))
   arc(rail,silver,[(x,-4.356,.012),(x,-4.356,.557),(x,-4.219,.727),(x,-3.869,.727),(x,-3.726,.583),(x,-3.726,-.16)],.036)
 for s in duo:
  if s>0 and hi==0:continue
  for k in range(-5,6):
   y=k*.8
   if y+.4<lo:continue
   rect(til,deck,min(s*2,s*2.42),max(s*2,s*2.42),max(y-.396,lo),y+.396,.002,.071,.015)
  for k in range(5):
   for side in duo:
    if side<0 and mode=='cover':continue
    rect(til,deck,min(s*(.4*k+.396),s*(.4*k+.004)),max(s*(.4*k+.396),s*(.4*k+.004)),min(side*4,side*4.406),max(side*4,side*4.406),.001,.071,.012)
 shells[mode]=layers
patio=part('Paving')
for j in range(-5,6):
 for k in range(-8,12):
  if abs(j)>4 and k<9 or abs(k)>7 and abs(j)<=1:
   box(patio,0xe5ceae if (j+k)%3 else deck,(j*.542,k*.593,.012),(.536,.589,.036),.006)
for s in duo:box(patio,deck,(0,s*4.676,.018),(5.12,.525,.046))
safety=part('Gated rail');construction=part('Site rail')
def railing(root,x,y,X,Y,tmp=False):
 n=math.ceil(math.hypot(x-X,y-Y)/(1.409 if tmp else 1.693))
 for j in range(n+1):
  a,b=L(x,X,j/n),L(y,Y,j/n)
  box(root,orange if tmp else pine,(a,b,.421),(.098,.099,.869),.009)
  box(root,white if tmp else gold,(a,b,.835),(.116,.117,.097),.009)
 for z in [.289,.727]:
  rod(root,gold if tmp else pine,(x,y,z),(X,Y,z),.041 if tmp else .033)
 if not tmp:
  for j in range(n*7):
   a,b=L(x,X,j/(7*n)),L(y,Y,j/(7*n))
   pin(root,0x367364,(a,b,.398),.017,.739)
for s in duo:
 railing(safety,s*3.284,-5.093,3.284*s,5.093)
 railing(safety,s*3.284,5.093,.738*s,5.093)
 railing(construction,3.19*s,-4.999,3.19*s,4.999,True)
 railing(construction,-3.19,4.999*s,3.19,4.999*s,True)
railing(safety,-3.284,-5.093,3.284,-5.093)
railing(safety,-.719,5.093,.719,5.093)
def waterbody(name,x0,x1,y0,y1):
 a=part(name)
 rect(a,0x34c9e9 if name=='Normal water' else waterBlue,x0,x1,y0,y1,0,1)
 rect(a,glint,x0,x1,y0,y1,.981,1.002) if name!='Normal water' else None
 rect(a,0x14bde6,x0+.009,x1-.009,y0+.012,y1-.012,.995,1.005) if name!='Normal water' else None
 return a
waters={m:waterbody('Normal water' if m=='whole' else 'Water',-1.999,0 if m=='cut' else 1.999,-2.986 if m=='cover' else -3.996,3.997) for m in shells}
ripples=[]
for j in range(45):
 a=box(None,0x85eeff,(0,0,0),(.069+.118*sin(j)**2,.014,.002),.001,(0,0,.206*sin(j)))
 mark(a);roots.append(a);ripples.append(a)
def fill(m,z=-.12):
 if z<=-1.35:return
 a=waters[m];put(a,0,0,-1.35);a.scale.z=(z+1.35)/1.005
 for j,b in enumerate(ripples):
  x=-1.893+(j*1.797)%3.77;y=-3.837+(j*1.729)%7.66
  if (m=='cut' and x>-.126) or (m=='cover' and y< -2.92):continue
  put(b,x+.069*sin(2*t+j),y+.022*sin(t*2+j),z+.004,.331*sin(j),.64+.338*cos(j+t*2.991))


# Characters
rest=character('Rest',sun,brown);swim=character('Swim',sun,brown)
for a in (rest,swim):
 h=a[2][0]
 box(h,orange,(0,0,.176),(.583,.52,.081),.035)
 for s in duo:
  box(h,orange,(s*.123,-.256,.188),(.241,.064,.139),.031)
  box(h,0xffcd59,(s*.123,-.291,.188),(.194,.021,.096),.009)
  box(h,white,(s*.091,-.304,.194),(.021,.009,.071),.003,(0,.448,0))
 if a==rest:
  for leg in a[4]:box(leg[1],oak,(0,0,-.119),(.189,.226,.064),.014)
worker1=character('Pro',0x098bb6,navy);worker2=character('Crew',0xf57826,navy)
for who,c in [(worker1,white),(worker2,gold)]:
 h=who[2][0]
 box(h,c,(0,0,.224),(.612,.556,.198),.079)
 box(h,c,(0,-.053,.159),(.641,.674,.046),.017)
 for z in [.054,-.093]:box(who[1],cream,(0,-.161,z),(.439,.023,.049),.008)
def pose(w,x,y,z=0,yaw=0,nod=0,look=0,hands=None,mood=1,sit=False,roll=0,size=1.055):
 root,b,f,arms,legs=w
 put(root,x,y,z,yaw,size);root.rotation_euler.x=roll
 b.location.z=.724 if sit else .853
 f[0].rotation_euler=(nod+.021*sin(t*3.73),.041*sin(t*2),look)
 expression(f,mood,False,not thumb and cos(t*3.068+ix[root])>.996)
 f[2][0].location.z=.089 if mood<1 else .066
 for j,(s,(A,B,H),(T,K,ft)) in enumerate(zip(duo,arms,legs)):
  e=hands[j] if hands else (s*.301,-.151,-.313)
  el=(s*.314,e[1]*.533,e[2]*.477-.069)
  span(A,(s*.211,0,.149),el);span(B,el,e);H.location=e
  ft.location=(s*.123,-.501 if sit else -.069,.069)
  knee=(s*.117,-.392 if sit else -.017,.469 if sit else .327)
  span(T,(s*.114,0,b.location.z-.222),knee);span(K,knee,ft.location)
def swimmer(x,y,scale=1,hold=False):
 dz=.009*sin(t*3)
 put(raft,x,y,-.081*scale+dz,0,scale)
 h=.158+.073*S(t,at(18,.41),at(18,.9)) if hold else .011
 hands=[(s*(.305-.161*int(hold)),-.264 if hold else -.01,-.046+h*.191) for s in duo]
 pose(swim,x,y-.853*scale,.227*scale+dz,-.018,.258,.173,hands,.49 if hold else 1.38,roll=-pi/2,size=scale)
 if hold:rubber(x,y-.037*scale,.407*scale+dz+.007*sin(t*3),-.215,scale*(1.672 if thumb else 1.08))
raft=part('Float')
box(raft,0x0088bf,(0,0,0),(.966,2.092,.186),.089)
for j in range(-3,4):box(raft,0x3adfd9 if j%2 else 0x02b5c4,(j*.124,0,.053),(.123,2.014,.151),.059)
box(raft,0x65efe6,(0,.654,.137),(.781,.36,.158),.071)
duck=part('VIP')
yellow=0xffcf00;ink=0x151524
orb(duck,yellow,(0,.011,.008),(.067,.083,.049),3)
orb(duck,yellow,(0,-.036,.066),(.056,.054,.054),3)
orb(duck,yellow,(0,.075,.035),(.032,.031,.029))
for s in duo:
 orb(duck,0xffb10e,(s*.057,.012,.01),(.018,.045,.029))
 pin(duck,ink,(s*.027,-.085,.077),.026,.011,True)
 ring(duck,coal,(s*.027,-.092,.077),.025,.0028)
 box(duck,0x616177,(s*.027-.006,-.092,.086),(.013,.001,.003),.0003,(0,-.545,0))
 rod(duck,ink,(s*.051,-.084,.077),(s*.054,-.009,.078),.0032)
box(duck,ink,(0,-.087,.077),(.023,.008,.006),.002)
box(duck,orange,(0,-.095,.048),(.061,.046,.021),.009)
box(duck,0xcf440a,(0,-.114,.045),(.054,.01,.003),.001)
stain=orb(duck,0x74422a,(.036,-.095,.072),(.012,.005,.011));mark(stain)
def rubber(x,y,z,ang=0,size=1,tilt=0,dirty=False):
 put(duck,x,y,z,ang,size);duck.rotation_euler.y=tilt+.027*sin(t*4.47)
 show(stain,dirty)
puddle=part('Puddle')
for j in range(9):
 orb(puddle,0x389ba9,(.163*sin(2.71*j),.085*cos(2.71*j),.007),(.195,.194,.015))
orb(puddle,waterBlue,(0,0,.013),(.319,.241,.016),3)
for j in range(8):orb(puddle,glint,(.226*sin(j),.134*cos(j),.025),(.024,.006,.003))
bowl=part('Enamel')
pin(bowl,blue,(0,0,.036),.155,.072)
pin(bowl,0x0472c3,(0,0,.102),.199,.115)
pin(bowl,white,(0,0,.16),.205,.014)
pin(bowl,aqua,(0,0,.169),.186,.009)
bowlSlice=part('Bowl section')
box(bowlSlice,blue,(-.054,0,.013),(.133,.416,.026),.008)
box(bowlSlice,aqua,(-.055,0,.073),(.128,.37,.095))
box(bowlSlice,glint,(-.055,0,.122),(.131,.371,.005))
for s in duo:
 box(bowlSlice,blue,(-.054,.197*s,.091),(.133,.026,.169),.006)
 box(bowlSlice,white,(-.054,.197*s,.172),(.135,.031,.009))
hose=part('Inlet')
arc(hose,0x198468,[(-.552,6.12,.068),(-.552,4.595,.068),(-.552,4.216,.451),(-.552,3.441,.451),(-.552,3.441,.149)],.063)
pin(hose,grey,(-.552,3.441,.156),.081,.122)
stream=part('Jet')
pin(stream,glint,(0,0,-.5),.042,1)
soak=part('Test water')
box(soak,waterBlue,(-1.193,0,.5),(2.385,8.746,1))
box(soak,glint,(-1.192,0,.984),(2.385,8.744,.033))
damp=part('Wet sand')
for j in range(11):orb(damp,0x794027,(0,-3.686+j*.737,0),(.027,.537,.54+.35*cos(j)),2)
lump=part('Mud')
orb(lump,0x784125,(0,0,-.037),(.216,.239,.089),2)
for j in range(9):orb(lump,brown,(.122*sin(j),.185*cos(j),-.039),(.069,.077,.076))
scoop=part('Shovel')
rod(scoop,wood,(0,0,0),(0,0,1.027),.036)
box(scoop,metal,(0,0,.061),(.28,.089,.292),.039)
box(scoop,orange,(0,0,1.072),(.281,.08,.082),.021)
exc=part('Digger')
for s in duo:
 box(exc,dark,(s*.525,0,.268),(.317,1.933,.514),.184)
 for j in range(4):pin(exc,metal,(s*.688,-.645+j*.425,.286),.188,.047).rotation_euler.y=pi/2
box(exc,gold,(0,0,.772),(1.377,1.762,.571),.133)
box(exc,navy,(.144,.176,1.399),(.981,1.136,1.079),.093)
box(exc,0x69cee3,(.144,.176,1.46),(.994,1.152,.869),.096)
box(exc,gold,(.151,.171,1.976),(1.101,1.231,.147),.054)
for x in [-.307,.584]:
 for y in [-.352,.708]:box(exc,metal,(x,y,1.492),(.081,.084,.93),.017)
arc(exc,gold,[(-.471,-.371,.865),(-.628,-1.469,2.387),(-.629,-2.094,.774)],.14)
rod(exc,metal,(-.621,-.44,.764),(-.649,-1.655,1.683),.048)
box(exc,metal,(-.63,-2.094,.559),(.861,.639,.447),.079,(-.439,0,0))


# Leaf gag and cutaway circulation
def makeLeaf(p=None):
 a=part('Maple') if not p else node(p)
 for j in [-1,0,1]:
  o=orb(a,0xff5912 if j else orange,(j*.031,.011,.004),(.042,.078,.016),2);o.rotation_euler.z=-.539*j
 rod(a,brown,(0,-.104,.006),(0,.054,.024),.005)
 return a
leaf=makeLeaf()
otherLeaves=[makeLeaf() for j in range(10)]
basket=part('Trug')
pin(basket,wood,(0,0,.171),.281,.341)
for z in [.047,.266,.333]:pin(basket,oak,(0,0,z),.299,.026)
for j in range(35):
 o=makeLeaf(basket);o.location=(.231*sin(j*6.98),.119*cos(j*1.49),.356+.038*cos(j*2.629));o.rotation_euler=(.231*sin(j),.53*cos(j),j*2.83)
net=part('Net')
rod(net,0x0b70d5,(0,0,0),(1.274,0,0),.03)
hoop=ring(net,0x0084cb,(1.552,0,0),.299,.027);hoop.rotation_euler.x=pi/2
for j in range(-4,5):
 a=.063*j;w=sqrt(.087-a*a)
 for k in duo:
  aa=(1.552+a,-w,0) if k<0 else (1.552-w,a,0)
  bb=(1.552+a,w,0) if k<0 else (1.552+w,a,0)
  arc(net,0x45bce3,[aa,((aa[0]+bb[0])/2,(aa[1]+bb[1])/2,-.197*w/.3),bb],.006)
test=part('Water check')
box(test,white,(0,0,0),(.194,.101,.316),.028)
box(test,navy,(0,-.054,.042),(.168,.019,.136),.009)
arc(test,0x44f884,[(-.042,-.071,.036),(-.009,-.071,.009),(.05,-.071,.079)],.009)
pin(test,blue,(0,-.056,-.076),.025,.016,True)
sample=part('Vial')
pin(sample,silver,(0,0,.02),.027,.191);pin(sample,aqua,(0,0,-.017),.029,.096);pin(sample,white,(0,0,.122),.039,.046)
pipe=part('Preinstalled pipe');kit=part('Pump & filter');coarse=part('Skimmer')
rect(pipe,navy,-.574,.031,3.935,4.539,-.269,-.048)
rect(pipe,aqua,-.573,.037,3.935,4.539,-.226,-.116)
rect(coarse,metal,-.653,.044,4.392,5.033,-.827,-.207)
rect(coarse,0x1e6077,-.657,.051,4.448,4.978,-.733,-.185)
for j in range(8):rod(coarse,white,(.104,4.506+j*.058,-.55),(.104,4.506+j*.058,-.253),.009)
for j in range(3):rod(coarse,white,(.105,4.493,-.548+j*.122),(.105,4.921,-.548+j*.122),.009)
box(coarse,white,(.101,4.711,-.553),(.039,.496,.045))
for y in [4.427,4.987]:box(coarse,grey,(-.226,y,-.112),(.586,.055,.282))
box(coarse,grey,(-.229,4.707,.055),(.739,.703,.079),.017)
rect(kit,stoneGray,-1.323,.048,5.148,7.503,.009,.158,.027)
box(kit,0x12829d,(-.42,5.69,.488),(.673,.717,.643),.101)
pin(kit,navy,(-.042,5.712,.509),.313,.094).rotation_euler.y=pi/2
imp=node(kit,(.019,5.712,.509));mark(imp)
for j in range(6):
 a=j*pi/3
 box(imp,glint,(0,.154*sin(a),.154*cos(a)),(.016,.084,.204),.007,(-a-.236,0,0))
pin(kit,white,(.039,5.712,.509),.064,.042).rotation_euler.y=pi/2
box(kit,blue,(-.417,6.879,.862),(.862,1.022,1.386),.179)
box(kit,0x155678,(.016,6.879,.867),(.076,.911,1.214),.03)
box(kit,0x5cbdd2,(.061,6.879,.882),(.059,.786,1.013),.027)
for j in range(7):
 box(kit,0xffda78,(.111,6.879,.596+.072*j),(.066,.781,.039),.009)
pin(kit,metal,(-.371,6.87,1.62),.268,.193)
pin(kit,white,(-.374,6.87,1.757),.113,.097)
tube=[(4.707,-.684),(4.707,-1.127),(5.289,-1.127),(5.289,.511),(5.451,.511),(5.978,.511),(6.177,.511),(6.177,1.281),(6.87,1.281),(6.87,.391),(7.462,.391),(7.462,-2.112),(-4.699,-2.112),(-4.699,-.564),(-3.885,-.564)]
for j,(a,b) in enumerate(zip(tube,tube[1:])):
 if j in [4,8]:continue
 parent=pipe if j in [0,1,2,10,11,12,13] else kit
 rod(parent,navy,(.02,*a),(.02,*b),.091);rod(parent,0x1590b9,(.072,*a),(.072,*b),.069)
 for q in [a,b]:orb(parent,0x147ba8,(.061,*q),(.091,)*3)
for z in [-.49,-.65]:box(pipe,white,(.036,-3.979,z),(.126,.197,.045))
points=[(3.249,-.171),(4.694,-.171)]+tube+[(-3.11,-.564)]
dist=[0]
for a,b in zip(points,points[1:]):dist.append(dist[-1]+math.dist(a,b))
flow=[]
for j in range(62):
 a=orb(None,0x73ffff,(0,0,0),(.043,.038,.038))
 mark(a);roots.append(a);flow.append(a)
specks=[]
for j in range(8):
 a=orb(None,brown,(0,0,0),(.031,)*3);mark(a);roots.append(a);specks.append(a)
def circuit(d):
 k=min(len(points)-2,max(0,bisect.bisect_right(dist,d)-1))
 p=V(points[k]).lerp(V(points[k+1]),(d-dist[k])/(dist[k+1]-dist[k]))
 return (.187,*p)
def runFlow():
 imp.rotation_euler.x=t*6.246
 for j,a in enumerate(flow):
  d=(t*1.883+j*dist[-1]/len(flow))%dist[-1]
  put(a,*circuit(d))
 for j,a in enumerate(specks):
  u=S(t,at(14,.594)+.059*j,at(14,.733)+.036*j)
  put(a,.186,6.61+.078*j,1.304-.242*u,r=1 if t>at(14,.577) else 0)
# Bench contact props
hand=part('Sleeve')
box(hand,sun,(0,0,.306),(.161,.165,.471),.034)
box(hand,skin,(0,0,.031),(.143,.148,.158),.029)
towel=part('Cloth')
box(towel,white,(0,0,.01),(.227,.137,.034),.016)
for s in duo:box(towel,blue,(s*.083,0,.029),(.015,.136,.004))
def yard(cut=False):
 put0(back,house)
 if not cut:put0(tree,gardenSide)
 else:put0(distant)
 put(seat,-4.584,2.521,0)
 put(table,-5.942,2.304,0)
cutRail=part('Rail section')
railing(cutRail,-3.19,-4.999,-3.19,4.999,True)
for s in duo:railing(cutRail,-3.19,s*4.999,-.1,s*4.999,True)
distant=part('Orchard')
for j in range(31):
 y=j*.823-12
 box(distant,oak,(-7.846,y,.64),(.116,.804,1.29),.019)
 bush(distant,-7.167,y,0,.704)
 orb(distant,0x5eaf41 if j%2 else 0x39914d,(-9.776,y,1.223),(2.243,1.319,1.578+.824*sin(j*4)))
for j in range(8):
 x=-11.46
 pin(distant,brown,(x,3.023*j-11,2.42),.218,4.84)
 orb(distant,0x76bc46 if j%2 else 0x339e5b,(x,3.023*j-11,4.733+.811*sin(4*j)),(2.247,2.058,2.517))
def worksite():
 put0(cutRail)
 pose(worker1,-3.682,.426,0,.993,.273,.216)
 pose(worker2,-3.928,1.447,0,1.113,.219,.124)
def jet(z):
 put0(hose);put(stream,-.552,3.441,.164)
 stream.scale.z=.164-z
def finished(mode='whole',equipment=False):
 if mode=='whole':put0(finalYard,patio)
 else:put0(poster if mode=='cover' else section)
 put0(*shells[mode]);fill(mode)
 if equipment:put0(pipe,kit,coarse)
def above():return view((0,1.209,1.08),24.535,(.247,-1,1.079),37)
def cutaway():return view((-.166,.009,-.684),18.832,(1,0,.267),48)
def vip(x,y,z):return view((x,y,z+.052),.418,(.147,-1,.153),61)
def setNet(h):
 put(net,-2.466,-.219,h,-.172);net.rotation_euler.y=.513-.43*S(h,.69,1.16)
 return V(net.location)+net.rotation_euler.to_matrix()@V((1.55,0,-.052))


def reach(w,j,xyz,bend=.084):
 root,b,f,arms,legs=w
 A,B,H=arms[j]
 offset=root.rotation_euler.to_matrix().inverted()@(V(xyz)-root.location)/root.scale.x-b.location
 start=V((duo[j]*.207,0,.163))
 elbow=(start+offset)*.5+V((duo[j]*bend,0,-.064))
 span(A,start,elbow);span(B,elbow,offset);H.location=offset
def draw(n,cover=False):
 global t,i,thumb
 thumb=cover;t=n/30
 for a in roots:show(a,False)
 i=max(0,min(len(shots)-2,bisect.bisect_right(shots,t)-1))
 u=S(t,shots[i],shots[i+1]);q=t-shots[i]
 if thumb:
  put0(back,house,tree,gardenSide)
  put(house,0,.921,0,0,.861)
  finished('cover')
  swimmer(.013,.393,1.63,True)
  return view((0,.482,2.021),15.433,(.164,-1,.709),34)
 yard(i in (7,8,10,11,12,13,17,18,19))
 if i<=3:
  put0(flat);put(puddle,-4.584,1.669,.001)
  pose(rest,-4.584,2.431,.019,0,.39+.198*u,-.12,[(s*.218,-.317,-.178) for s in duo],-1,True)
  rubber(-4.584,1.659,.034,.33+.059*sin(2*t))
  if i==0:
   for leg in rest[4]:leg[2].location.z+=.146*(1-u)
   v=view((-4.584,1.914,.243-.128*u),1.146,(-.181,-1,.445),54)
  elif i==1:v=vip(-4.584,1.659,.034)
  elif i==2:v=view((-4.584,2.337,1.19),1.672-.17*u,(-.333,-1,.062),55)
  else:
   show(rest[0],False)
   a=S(u,.004,.966)
   pose(hero,-3.98,1.553+.447*a,0,-1.749,.36,-.161,[(-.313,-.448,-.197),(.07,-.469,-.217)])
   k=1-.748*a;hero[1].location.z-=.408*k
   for s,(thigh,shin,shoe) in zip(duo,hero[4]):
    knee=(s*.113,-.269*k,.332-.113*k)
    span(thigh,(s*.123,0,hero[1].location.z-.196),knee);span(shin,knee,shoe.location)
   rubber(-4.584+.499*a,1.659+.773*a,.034+.497*a+.378*sin(pi*a),.24)
   reach(hero,0,(-4.584+.499*a,1.659+.773*a,.141+.497*a+.378*sin(pi*a)))
   v=view((-4.221,1.943,.686),2.527,(-.47,-1,.382))
 elif i in (4,5,6):
  put0(pits[i-4],construction)
  rubber(-4.085,2.432,.531,.24)
  y=[-1.222,-2.893,-4.793][i-4]
  pose(hero,.146,y,0,pi-.239,.32,.149,[(-.224,-.408,.129),(-.103,-.401,-.086)])
  put(scoop,.412,y+.386,.109+.186*(1-S(q,0,.318)),.19);scoop.rotation_euler.x=.24*(1-u)
  reach(hero,0,scoop.location+scoop.rotation_euler.to_matrix()@V((0,0,.907)))
  reach(hero,1,scoop.location+scoop.rotation_euler.to_matrix()@V((0,0,.652)))
  if i==6:put(exc,3.991,1.325,0,-1.266)
  v=above()
 elif i in (7,8):
  put0(section)
  f=A(5,.021,.319);sink=A(5,.47,.946)
  z=-1.796+.333*f*(1-sink)
  if z>-1.795:
   put(soak,0,0,-1.796);soak.scale.z=z+1.796
  if t<at(5,.363):jet(z)
  else:put0(hose)
  if sink>.001:
   put(damp,0,0,-1.805-.428*sink);damp.scale.z=.517*sink
  put(lump,-.216,.224,-1.761)
  b=max(-1.676,z)
  rubber(-.211,.224,b,1.618,tilt=.355*S(sink,.57,.96),dirty=sink>.8)
  v=view((-.145,1.247,-1.199),13.911-2.061*u,(1,.013,.302),48) if i==7 else view((-.213,.219,-1.623),.538-.133*u,(1,-.113,.082),64)
 elif i==9:
  put0(flat)
  put(bowl,-5.819,2.37,.773)
  put(towel,-6.225,2.144,.772)
  a=S(u,0,.485)
  rubber(-6.224,2.143,.847+.244*(1-a),.259,dirty=u<.234)
  put(hand,-6.213,2.143,.939+.244*(1-a)+.52*S(u,.488,.869))
  v=view((-6.011,2.274,.925),1.532-.096*u,(.213,-1,.417),56)
 elif i==10:
  put0(flat)
  put(bowlSlice,-5.821,2.37,.772)
  v=view((-5.821,2.37,.861),1.049-.117*u,(1,0,.132),61)
 elif i in [11,12,13]:
  put0(section)
  worksite()
  rubber(-4.086,2.432,.532,.241)
  if i==11:v=cutaway()
  else:
   for j,f in enumerate([.016,.133,.743]):
    if t>=at(9,f):put0(shells['cut'][j])
   if t>=at(9,.461):put0(pipe,coarse)
   if i==13:
    if t>at(10,.049):put0(shells['cut'][3])
    z=L(-1.35,-.12,A(10,.297,.671))
    if at(10,.287)<t<at(10,.683):jet(z)
    fill('cut',z)
   v=cutaway()
 elif i in (14,15):
  finished()
  a=A(11,.129,.468)
  pos=setNet(.749+.312*a-.248*A(12,.022,.713))
  pose(hero,-2.756,-.079,.032,.841,.291-.239*A(12,.309,.737),.213,[(-.02,-.418,.043),(.241,-.459,-.124)],1 if t<at(11,.535) else -1)
  reach(hero,0,net.location)
  reach(hero,1,net.location+net.rotation_euler.to_matrix()@V((.259,0,0)))
  if t>at(11,.734):put(basket,-2.792,.564,.037)
  if i==14:
   p0=V((-1.159,-.487,-.102)).lerp(pos,a)
   put(leaf,*p0,.518)
   if t>at(11,.546):
    for j,b in enumerate(otherLeaves):
     put(b,-1.311+.441*sin(4*j),.117+.54*cos(j),-.105,j*1.865)
   v=view((-1.821,-.083,.426),4.601+.991*u,(.145,-1,.745),42)
  else:
   put(leaf,-2.491,-.252,1.602+1.145*(1-A(12,.072,.423)),.271)
   leaf.rotation_euler.x=1.071
   v=view((-2.594,-.119,1.241),3.073-1.48*u,(.842,-1,.069),54)
 elif i==16:
  finished('cut',True)
  pose(worker1,-1.566,5.827,0,.176,.346,.273,[(s*.168,-.438,-.126) for s in duo],.659)
  pose(worker2,-.526,7.819,0,.872,.133,.162)
  imp.rotation_euler.x=.471*t
  v=view((0,6.378,.773),5.32,(1,-.311,.191),42)
 elif i in [17,18,19]:
  finished('cut',True)
  runFlow()
  a=A(14,.016,.339)
  put(leaf,.117,2.497+2.199*a,-.113-.277*S(a,.849,1),.214,1.441)
  leaf.rotation_euler.y=.783*S(a,.816,1)
  if i==17:v=view((.017,3.693,-.196),5.664-1.077*u,(1,0,.296),57)
  if i==18:v=view((.095,5.984,-.521),6.887-.129*u,(1,-.014,.116),43)
  if i==19:v=view((.115,1.502,-.575),24.041,(1,0,.114),42)
 elif i==20:
  finished()
  a=A(15,.237,.653)
  pose(worker1,-2.431,-1.479,.014,.954,.352,.049,[(-.174,-.436,.112),(.192,-.403,-.299+.367*a)],.67,False)
  put(sample,-2.011+.052*a,-1.789,-.121+1.211*a)
  put(test,-2.178,-1.953,1.096,.467)
  reach(worker1,1,sample.location+V((.026,.048,-.019)))
  reach(worker1,0,test.location+V((-.063,.043,-.019)))
  v=view((-2.109,-1.584,.618+.531*u),3.097-1.72*u,(.804,-1,.148),48)
 elif i in (21,22,23):
  finished()
  pose(swim,-1.451,-3.784,-.234,pi,.341,0,[(s*.201,-.373,-.199) for s in duo],1,True)
  a=A(16,.021,.608)
  x=-1.454;y=-3.136+.383*a;z=.461-.581*a
  if i==23:x,y,z=.473,3.276,-.12
  rubber(x,y,z,.139+.13*sin(3*t))
  if i==21:
   reach(swim,0,(x+.061,y-.071-.495*S(a,.927,1),z+.119+S(a,.927,1)*.147))
   v=view((-1.404,-3.108,.327),2.671,(.514,1,.328),48)
  elif i==22:
   show(swim[0],False);v=vip(x,y,z)
  else:v=view((x,y,z+.043),.753-.103*u,(.21,-1,.168),53)
 else:
  finished()
  x=.258+.029*sin(2*t);y=-1.174+.043*sin(t*2)
  if i==27:
   put0(safety);put(bowl,-5.819,2.37,.773)
   swimmer(x,y,1.028,True)
   v=above()
  elif i==24:
   swimmer(x,y)
   v=view((x,y+.122,.228),2.905,(.258,-1,1.882),46)
  elif i==25:
   swimmer(x,y)
   a=min(2,int(q*3/(shots[26]-shots[25])))
   rubber(x-.743,y+1.287-.608*a,-.116,.887)
   v=view((x-.473,y+.29,.089),3.493,(-.221,-1,1.764),46)
  else:
   swimmer(x,y,1,True)
   v=view((x,y+.161,.322),1.381-.196*u,(.217,-1,.839),56)
 return v


def state(a):return [round(x,5) for x in [*a.location,*a.rotation_euler,*a.scale]]
for a in roots:show(a,False)
initial=[state(a) for a in objs]
def ancestor(a):
 while a.parent:a=a.parent
 return a
pairs=[(ix[a],a,ancestor(a)) for a in dyn]
def frame(n,cover=False):
 v=draw(n,cover);arr=[]
 for j,a,r in pairs:
  if not r.scale.x:continue
  w=state(a)
  if w!=initial[j]:arr.append([j,w])
 return v,i,arr
cover=frame(0,True)
N=scene.frame_end
frames=[frame(n) for n in range(N)]
for v,j,arr in frames:
 d=dict(arr)
 assert all(math.isfinite(x) for a in d.values() for x in a)
 if j in (4,5,6,27):assert v==above()
 if j in (11,12,13):assert v==cutaway()
 if j>=14:
  m='cut' if j in (16,17,18,19) else 'whole'
  b=d[ix[waters[m]]]
  assert abs(b[2]+1.005*b[-1]+.12)<.001
 if j in (17,18,19):assert d[ix[leaf]][1]<=4.699 and ix[kit] in d
 if j>=18 and j<=19:assert 4.45<d[ix[leaf]][1]<4.96
 if j in (22,23,25,26,27):assert ix[duck] in d
 if j==27:assert ix[safety] in d and ix[raft] in d and ix[hero[0]] not in d
(out/'audit.json').write_text(json.dumps(dict(total=N,errors={})))
(out/'scene.json').write_text(json.dumps(dict(frames=frames,thumb=cover,items=items,meshes=meshes,initial=initial),separators=(',',':')))
print(len(objs),len(dyn),N)

