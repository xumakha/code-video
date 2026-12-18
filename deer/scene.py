from pathlib import Path
import bpy,bmesh,json,math,sys,bisect
from math import sin,cos,pi,sqrt,radians
from mathutils import Vector as V
out=Path('out/deer')
data=json.loads(Path('deer/timing.json').read_text(encoding='utf8'))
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
  legs.append([box(a,pants,(0,0,0),(.178,.211,.3),.03) for j in duo]+[box(a,white if name=='Minh' else dark,(0,0,0),(.202,.318,.137),.029)])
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
def tree(p,x,y,r,k):
 a=node(p,(x,y,8));a.scale=(r,)*3
 pin(a,brown,(0,0,1.56),.236,3.12)
 if k==4:
  for j in range(7):
   q=(1.021*cos(j*2.35),1.025*sin(j*2.35),3.264+1.02*sin(j*5))
   rod(a,brown,(0,0,1.24),q,.149)
   orb(a,[0xdc67dd,0x9854cf,0xb249c3][j%3],q,(1.201,1.174,1.071))
  return
 if k==3:
  for s in duo:rod(a,brown,(0,0,.49),(s*.924,0,3.877),.239)
 for j,c in enumerate([[deep,fir,0x49ac58],[0x135348,0x128065,0x25a376],[0x408537,0x6aa82d,grass]][k%3]):cone(a,c,0,0,2.16+j*1.158,1.77-j*.331,2.22)
def tuft(p,x,y,z,r):
 for k in [-1,0,1]:box(p,[lime,grass,0x62ba28][k],(x+k*r*.256,y,z+.43*r),(.184*r,.148*r,r),.018,(0,.43*k,0))
def road(p,l,model=False):
 box(p,asphalt,(0,0,-.117),(7.21,l,.234))
 for j in range(-int(l/10),int(l/10)+1):
  if abs(5*j)<l/2-.97:box(p,white,(0,5*j,.009),(.136,2.14,.018))
 for s in duo:
  box(p,white,(s*3.374,0,.01),(.127,l,.019))
  box(p,grey,(s*4.305,0,-.123),(1.41,l,.245))
  box(p,rock,(s*6.5,0,-.219),(3,l,.431))
  w=5.1 if model else 54
  x=s*(8+w/2)
  for z,h,c in [(2.51,5.32,rock),(6.29,2.23,mud),(7.687,.626,grass)]:box(p,c,(x,0,z),(w,l,h),.069)
  box(p,path,(s*(8+w*.5),0,8.013),(w,4,.043),.021)
  if not model:
   for j in range(-15,16):
    y=j*3.45
    if abs(y)>11:
     box(p,rock if j%2 else grey,(s*7.325,y,1.554),(2.406,3.576,3.277+.433*sin(j)),.196)
     orb(p,rock,(s*6.454,y,.466),(1.238,1.83,.847))
     bush(p,s*8.76,y,8,.85)
     box(p,white,(s*4.106,y,.345),(.144,.151,.69),.027)
     box(p,orange,(s*4.106,y,.51),(.161,.163,.161))
forest=part('Pine forest');road(forest,204)
trees=part('Pines')
for s in duo:
 for j in range(48):
  x=11.74+((j*17)%26)+1.687*cos(j*2.14)
  y=6.458+((j*13)%35)+1.088*sin(j)
  tree(trees,s*x,y,.85+.67*(1+sin(j*6.711+s)),j%3)
 for j in range(27):
  x=9.5+(j*13%21)+.7*sin(j);y=2.569+((j*7)%9)+cos(j)*.22
  bush(trees,s*x,y,8,.48+.39*sin(j)**2)
  tuft(trees,s*x,-y,8,.267+.214*sin(j)**2)
 for j in range(28):
  x=9+(j*17%24)*.62
  tuft(trees,x*s,2.252+.292*sin(j),8,.149+.19*cos(j)**2)
  if j%2:orb(trees,lime,(x*s,-2.61,8.074),(.371,.165,.086))
tree(trees,-15,4,1.316,3);tree(trees,17,4,1.271,4)
for j in range(12):
 x=15+sin(5*j)*2
 y=2.53+cos(j)*.392
 pin(trees,deep,(x,y,8.194),.021,.384)
 orb(trees,0xec79ef,(x,y,8.391),(.121,.122,.119))
def fence(p,a,b):
 n=math.ceil((V(b)-V(a)).length/2.18)
 for j in range(n+1):
  x,y,z=V(a).lerp(V(b),j/n)
  box(p,brown,(x,y,z+.602),(.144,.144,1.225),.014)
  box(p,oak,(x,y,z+1.206),(.177,.177,.101),.015)
 for h in [.365,.976]:
  A=V(a);B=V(b);A.z+=h;B.z+=h
  rod(p,wood,A,B,.074)
 for j in range(n*3):
  v=V(a).lerp(V(b),(j+.5)/(3*n));v.z+=.668;pin(p,metal,v,.013,.625)
old=part('Old fence');new=part('Funnel');edges=part('Guard')
for s in duo:
 fence(old,(9*s,-34,8),(9*s,34,8))
 for k in duo:
  fence(new,(9*s,34*k,8),(9*s,13*k,8))
  fence(new,(9*s,13*k,8),(8*s,9.69*k,8))
  for j in range(10):
   x=s*(j+.5)
   bush(edges,x,8.27*k,8,.891+.23*sin(j))
   orb(edges,grass,(x,8.478*k,8.096),(1.277,1.36,.47))
 fence(new,(-8,s*9.69,8),(8,s*9.69,8))
 for j in range(15):tuft(edges,-7.4+j,3.562*s+.79*sin(4*j),8,.294)
def abut(p,length):
 for s in duo:
  box(p,0xb9c5c9,(s*7.506,0,3.1),(1.034,length,6.2),.044)
  box(p,silver,(s*7.476,0,5.976),(1.178,length+.018,.447),.048)
def beam(p,length):
 box(p,0xe1e5dd,(0,0,6.7),(16,length,1),.063)
 for s in duo:box(p,grey,(0,s*length/2,6.414),(15.996,.036,.096))
def soil(p,length):
 box(p,mud,(0,0,7.493),(16,length,.606),.029)
 box(p,grass,(0,0,7.897),(16,length,.206),.027)
 box(p,path,(0,0,8.013),(16.02,4,.043),.012)
bridge=part('Wildlife crossing');abut(bridge,20);beam(bridge,20);soil(bridge,20)
marks=[]
for j in range(3):
 a=part('Tracks');marks.append(a)
 for k in range(6):
  g=node(a,(-9.668-k*.668,.252*(-1)**k+(j-1)*.789,8.041))
  g.rotation_euler.z=sin(k*5+j)*.208
  for s in duo:
   o=orb(g,0x633928,(0,s*.058,0),(.139,.044,.011))
   o.rotation_euler.z=-s*.204
sign=part('Arrow')
box(sign,wood,(0,0,.625),(.127,.132,1.25),.017)
box(sign,brown,(0,0,.939),(1.069,.154,.459),.035)
box(sign,wood,(0,-.066,.939),(1.009,.047,.403),.016)
box(sign,sun,(0,-.108,.939),(.776,.059,.082),.016)
for s in duo:
 box(sign,sun,(.265,-.108,.939+.081*s),(.294,.061,.084),.014,(0,s*.624,0))
 pin(sign,cream,(-.437,-.101,.939+s*.141),.022,.027,True)
for j in range(8):tuft(sign,.29*cos(j*3),-.217+.096*sin(j),0,.194+.115*sin(j)**2)


def vehicle(color):
 a=part('Car')
 box(a,color,(0,0,.717),(1.856,4.056,.922),.198)
 box(a,cream,(0,.222,1.413),(1.711,2.376,.907),.181)
 box(a,0x2b6071,(0,.221,1.446),(1.742,2.476,.685),.132)
 box(a,0xffefc7,(0,.221,1.834),(1.764,2.419,.152),.073)
 box(a,coal,(0,-2.017,.666),(.867,.067,.293),.029)
 box(a,silver,(0,-2.01,.439),(1.721,.131,.139),.043)
 wheels=[]
 for s in duo:
  box(a,white,(s*.653,-2.024,.841),(.363,.131,.264),.058)
  box(a,red,(s*.655,2.019,.837),(.311,.089,.236),.041)
  box(a,color,(s*.914,-.758,1.248),(.224,.218,.171),.059)
  box(a,cream,(s*.867,.081,1.474),(.062,.094,.618))
  for k in duo:
   box(a,cream,(s*.813,.22+k*1.129,1.447),(.131,.161,.632),.027)
   w=node(a,(s*.882,k*1.322,.401));wheels.append(w);mark(w)
   for c,x,r,l in [(coal,0,.401,.287),(silver,.151,.239,.033),(dark,.172,.091,.036)]:pin(w,c,(s*x,0,0),r,l).rotation_euler.y=pi/2
   for j in range(5):box(w,metal,(s*.174,.163*cos(j*pi*.4),.163*sin(j*pi*.4)),(.019,.062,.062),.008)
 return a,wheels
redCar=vehicle(0xef2832);blueCar=vehicle(0x2280e0)
def drive(y,other=False,z=0):
 a,ww=blueCar if other else redCar
 put(a,1.8 if other else -1.8,y,z,pi if other else 0)
 for w in ww:w.rotation_euler.x=(y if other else -y)/.401
def deer(c,calf=False):
 a=part('Fawn' if calf else 'Doe')
 b=node(a,(0,0,.839))
 box(b,c,(0,0,0),(1.026,.383,.487),.147)
 box(b,cream,(.081,0,-.159),(.818,.345,.186),.079)
 neck=node(b,(.324,0,.09));box(neck,c,(.108,0,.255),(.263,.27,.667),.091,(0,.391,0))
 box(neck,cream,(.201,0,.224),(.139,.217,.586),.056,(0,.388,0))
 h=node(neck,(.215,0,.552))
 box(h,c,(0,0,0),(.438,.358,.401),.099)
 box(h,0xf9cf8d,(.211,0,-.072),(.292,.279,.219),.078)
 box(h,coal,(.342,0,-.046),(.102,.206,.113),.044)
 jaw=box(h,0xe4ad71,(.195,0,-.158),(.263,.237,.092),.035)
 tail=node(b,(-.471,0,.087))
 box(tail,c,(-.053,0,.074),(.133,.133,.236),.05,(0,-.571,0))
 box(tail,white,(-.125,0,.173),(.119,.119,.124),.046,(0,-.571,0))
 ears=[];legs=[]
 for s in duo:
  e=node(h,(-.086,.116*s,.136));ears.append(e)
  if not calf:e.scale=(.797,)*3
  orb(e,c,(0,0,.174),(.074,.107,.221))
  orb(e,0xe98774,(.046,0,.17),(.047,.074,.177))
  orb(h,coal,(.076,.175*s,.027),(.049,.026,.066))
  orb(h,white,(.091,.198*s,.054),(.015,)*3)
  if calf:
   for x,z in [(-.326,.015),(-.136,.106),(.033,-.015)]:orb(b,white,(x,.193*s,z),(.066,.019,.069))
  for k in duo:
   leg=[box(a,c,(0,0,0),(.12,.117,.3),.032),box(a,0xa86639,(0,0,0),(.074,.079,.3),.024),box(a,0x382635,(0,0,0),(.126,.099,.117),.022)]
   legs.append((s,k,*leg));mark(*leg)
 mark(b,neck,h,jaw,tail,*ears)
 return a,b,neck,h,jaw,tail,ears,legs
mom=deer(0xbc6032);adult=deer(0x894529);kid=deer(0xd87a37,True)
leaf=node(kid[3],(.117,-.032,.199));mark(leaf)
orb(leaf,lime,(0,0,0),(.143,.077,.029));rod(leaf,fir,(-.154,0,.003),(.129,0,.03),.009)
def walk(d,x,y,dist=0,down=0,chew=0,yaw=0,r=1,wooden=False,alert=0):
 a,b,neck,h,jaw,tail,ears,legs=d
 r*=.679 if d==kid else 1
 put(a,x+dist,y,8.035 if abs(y)<=2 else 8,yaw,r)
 phase=dist/r/1.156
 move=int(dist!=0)
 b.location.z=.839+.024*sin(phase*4*pi)*move
 neck.rotation_euler.y=.039+.036*sin(t*3)*(not wooden)+2.015*down
 h.rotation_euler=(0,-1.294*down-.087*alert,.054*sin(t*2)*(not wooden))
 jaw.location.z=-.158-.044*chew*abs(sin(17*t))
 tail.rotation_euler.y=.168*sin(6*t)*(not wooden)
 for s,e in zip(duo,ears):e.rotation_euler=(-s*(.673-.384*alert),-.471+.121*sin(4*t)*(not wooden),s*.416)
 for s,k,up,lo,ft in legs:
  u=(phase+.5*(s>0)+.32*(k>0))%1
  if u<.61:dx=.305-u;lift=0
  else:dx=-.305+S(u,.61,1)-(u-.61);lift=.129*sin(pi*(u-.61)/.39)
  ft.location=(.343*k+move*1.156*dx,s*.118,.0585+move*lift)
  knee=(.342*k+move*.511*dx-.061*k,s*.119,.389+move*.56*lift)
  span(up,(.339*k,s*.117,b.location.z-.043),knee);span(lo,knee,ft.location)
 if d==kid:show(leaf,i==3)
hero=character('Inventor',sun,brown)
head=hero[2][0]
box(head,orange,(0,0,.176),(.583,.52,.081),.035)
for s in duo:
 box(head,orange,(s*.123,-.256,.188),(.241,.064,.139),.031)
 box(head,0xffcd59,(s*.123,-.291,.188),(.194,.021,.096),.009)
 box(head,white,(s*.091,-.304,.194),(.021,.009,.071),.003,(0,.448,0))
def person(x,y,yaw,look,nod,hands=None,mood=1):
 root,b,f,arms,legs=hero
 put(root,x,y,8.034 if abs(y)<2 else 8,yaw,1.061)
 f[0].rotation_euler=(nod,0,look)
 expression(f,mood,False,not thumb and cos(4*t)>.996)
 if mood<=0:f[2][0].location.z=.092
 else:f[2][0].location.z=.066
 for j,(s,(A,B,H),(T,K,ft)) in enumerate(zip(duo,arms,legs)):
  e=hands[j] if hands else (s*.304,-.161,-.301)
  el=(s*.339,e[1]*.47,e[2]*.5-.058)
  span(A,(s*.204,0,.18),el);span(B,el,e);H.location=e
  ft.location=(s*.112,-.06,.069)
  span(T,(s*.112,0,.667),(s*.111,0,.361));span(K,(s*.111,0,.361),ft.location)
mapBoard=part('Map')
box(mapBoard,white,(0,0,0),(.634,.035,.47),.013)
for s in duo:box(mapBoard,grass,(s*.174,-.022,-.037),(.224,.01,.333),.004)
box(mapBoard,asphalt,(0,-.022,-.032),(.085,.012,.347))
arc(mapBoard,mud,[(-.231,-.037,-.098),(-.144,-.037,-.068),(-.107,-.037,.124),(-.051,-.037,.174),(.047,-.037,.174),(.119,-.037,.136),(.153,-.037,-.052),(.219,-.037,-.08)],.012)
for s in duo:
 for j in range(3):pin(mapBoard,fir,(s*(.176+j*.032),-.038,.073-.053*j),.024,.022,True)
ferns=part('Ferns')
for j in range(13):bush(ferns,-.985+j*.18,0,0,.459+.19*cos(j*2.6))


table=part('Test bench');road(table,32,True)
box(table,oak,(0,0,-.962),(29.3,36,1.56),.379)
box(table,brown,(0,0,-1.857),(28.9,35.6,.475),.189)
box(table,0x6cb09c,(0,0,-4),(215,212,2))
for j in range(-6,7):
 box(table,wood,(j*2.163,0,-.172),(.049,35.4,.018))
fill=[]
for j in range(3):
 a=part('Plug');fill.append(a)
 h=[2.476,5.236,8][j]
 box(a,mud,(0,0,h*.5),(16,8,h),.131)
 for k in duo:
  for r in range(6):orb(a,path,(-6.31+r*2.41,4*k,1.12+.8*sin(r)),(.365,.051,.178),1)
supports=part('Supports');abut(supports,8)
slab=part('Deck');beam(slab,8)
top=part('Earth');soil(top,8)
spade=part('Spade')
box(spade,silver,(0,0,.308),(1.353,1.492,.278),.131)
rod(spade,wood,(0,0,.339),(0,3.102,.389),.166)
box(spade,orange,(0,3.213,.376),(1.12,.321,.382),.108)
hand=part('Yellow sleeve')
box(hand,sun,(0,0,8.24),(6.3,6.4,9.716),1.067)
box(hand,skin,(0,0,1.978),(5.554,4.419,4.3),1.056)
box(hand,skin,(2.644,-1.03,.893),(1.841,2.12,3.097),.654)
finger=box(hand,skin,(-1.06,-1.317,-.91),(1.784,1.794,3.972),.733);mark(finger)
def put0(*parts):
 for a in parts:put(a,0,0,0)
def world(after=False):
 put0(forest,trees)
 if after:put0(bridge,new,edges)
 else:put0(old)
def at(n,f=0):
 e=events[n];return L(e['start'],e['end'],f)
def A(n,l=0,h=1):return S(t,at(n,l),at(n,h))
def aim(eye,target,l=36):return list(eye),list(target),l
poster=part('Thumbnail road')
box(poster,rock,(0,0,3.421),(16,169,6.913))
box(poster,asphalt,(0,0,6.782),(7.221,165,.4))
for j in range(30):box(poster,white,(0,j*4-60,6.998),(.128,2,.026))
for s in duo:box(poster,white,(s*3.368,0,6.999),(.171,126,.032))
cuff=part('Cuff')
box(cuff,sun,(0,0,0),(8,3.5,3.7),.79)
for j in range(23):
 x=-7.89+j*.715
 for s in duo:
  tuft(edges,x,2.222*s,8,.269+.149*cos(2*j))
  if j%2:bush(edges,x,3.49*s,8,.612+.115*sin(j))
def draw(n,cover=False):
 global t,i,thumb
 thumb=cover;t=n/30
 for a in roots:show(a,False)
 show(finger,False)
 i=max(0,min(len(shots)-2,bisect.bisect_right(shots,t)-1))
 u=S(t,shots[i],shots[i+1]);q=t-shots[i]
 if cover:
  world()
  person(-11.816,-1.11,.228,.589,.152,[(-.324,-.122,-.201),(.507,-.417,.154)],-1)
  put(sign,-10.907,-1.018,8.034,.084)
  walk(kid,-10.065,-1.409,down=1,yaw=pi+.076,r=1.072,alert=.89)
  put0(poster);drive(13.321,z=6.996);redCar[0].location.x=-2.53
  return view((-10.962,-1.227,9.396),5.107,(-.369,-1,.206),40)
 if i<9:world()
 elif i<15:put0(table)
 else:world(True)
 if i==0:
  y=6-8.7*q;drive(y);drive(y+9.12+13*q,True)
  v=view((-1.936,y-.446,.883),4.459+.756*u,(-.618,-1,-.023),38)
 elif i==1:
  a=S(u,.234,.865)
  person(-12.411,-2.626,.297,-.441+1.176*a,-.086+.513*a,mood=1.54 if a<.46 else 0)
  v=view((-12.392,-2.626,9.329),1.857-.561*u,(-.172,-1,.067),58)
 elif i==2:
  person(-12.411,-2.204,.297,.729,.373,mood=0)
  put(marks[0],0,-.624,0)
  v=view((-12.344,-1.651,8.08),2.26-.396*u,(.167,1,1.945),58)
 elif i==3:
  walk(kid,-13,0,yaw=-1.113,alert=.732)
  kid[0].location.z-=.277*(1-u)
  put(ferns,-12.881,-.693,8.034)
  v=view((-12.842,-.468,8.692+.268*u),1.572-.202*u,(.176,-1,.03),59)
 elif i==4:
  walk(mom,-11.64,.528,.739*u,r=1.126)
  walk(adult,-13.348,.069,.816*u,r=1.126)
  walk(kid,-12.021,-.784,.557*u,alert=.383,r=1.126)
  drive(8*(at(3,.879)-t));drive(-19+3*q,True)
  v=view((.437,0,6.28),58.978+6.164*u,(-.111,-1,1.553),30)
 elif i==5:
  person(-12,-2.544,.048,.05,.328,[(-.298,-.419,.122),(.298,-.419,.122)])
  put(mapBoard,-11.976,-3.015,9.032,.052)
  v=view((-11.972,-2.892,9.249-.176*u),2.305-.883*u,(.031,-1,.203),55)
 elif i in [6,17,18,19]:
  a=A(5,.45,.691) if i==6 else 1-A(15,.419,.747)
  j=A(5,.047,.418) if i==6 else 0
  put(sign,-13,-2.197,8,1.571)
  dist=0
  if i==17:
   walk(mom,-12.79,.788,q*.911+.01)
   walk(adult,-14.652,.087,q*.921+.034)
  if i==19:dist=.036+q*1.622
  walk(kid,-12.617,-3.011,dist,down=a,chew=int(a>.891),yaw=1.768*(1-S(u,0,.48) if i==19 else 1),alert=j if i==6 else .655)
  if i==17:v=view((-12.734+1.807*u,-1.16,8.879),8.543,(.589,-1,.213))
  elif i==19:v=view((-12.461+dist,-2.979,8.542),2.776,(.116,-1,.139),56)
  else:v=view((-12.834,-2.704,8.636),3.639-.212*u,(1,-.196,.139),32)
 elif i==7:
  for j in range(1+int(u>.193)+int(u>.666)):put0(marks[j])
  v=view((-11.73,.104,8.28),6.183,(-1,-.23,.402),43)
 elif i==8:
  put0(*marks)
  v=view((0,0,6.705),52.93+4*u,(0,-.223,1),32)
 elif i==9:
  d=1-S(u,.029,.438)
  walk(kid,-10.481,0,r=3.299,wooden=True)
  kid[0].location.z+=d*5.2
  drive(12.224,z=4.139*(1-S(u,.47,.804)))
  put(hand,-10.384+8.594*S(u,.346,.632),12.204*S(u,.346,.632),11.384+6.58*d-9.499*S(u,.412,.781)+15*S(u,.791,1))
  v=view((0,0,4.631),57.13,(.026,-.169-.479*u,1),34)
 elif i in [10,11,12,13,14]:
  dy=11.817-5.54*A(9,.487,.697)
  if i<=12:
   z=24.61*A(10,.112,.731)
   put(fill[0 if t<at(9,.084) else 1 if t<at(9,.197) else 2],0,0,z)
   if i==10:
    x=-10.481+20.858*A(9,.227,.544)
    walk(kid,x,0,r=3.299,wooden=True)
    put(hand,x,.548,11.828,r=.491)
    v=view((0,0,5.237),48.606,(-.109,-1,1.522),33)
   elif i==11:
    put(hand,3.88,8.623,.697+16.183*abs(2*A(9,.541,.819)-1),r=.527)
    put(cuff,-4.17,14.41,.581)
    v=view((-.34,6.66,2.737),19.263,(-.368,1,.572),37)
   else:
    put(hand,0,0,7.99+z)
    v=view((0,0,4.881),38.148,(.161,1,.298),33)
  else:
   put0(supports)
   if t>=at(11,.291):put(slab,0,0,3.817*(1-A(11,.291,.381)))
   if t>at(11,.535):put(top,0,0,2.413*(1-A(11,.535,.643)))
   if i==13:
    show(finger,True);put(hand,1.037,-2.251,10.969+3.817*(1-A(11,.291,.381))+.801*A(11,.501,.598)+2.413*(A(11,.469,.535)-A(11,.535,.643)))
    v=view((0,0,4.154),40.899-.639*u,(.086,-1,.227),37)
   else:
    dy=6.277-16.306*u
    v=view((-.528,-3.1,3.1),32.336-1.671*u,(.235,-1,.219),36)
  drive(dy)
  if i>10:put(spade,2.362,7.323,7.741*(1-A(9,.541,.667)),.244)
 elif i==15:v=view((4.3+3.021*u,1.246,8.661),6.371,(-1,-.155,.036),34)
 elif i==16:v=view((-8.616,.752,8.318),42.676,(.067,-.916,1.967),34)
 elif i==20:
  y=-5.827-6.16*q;drive(y)
  v=view((-1.899,y-.644,1.064),5.442+.55*u,(-.396,-1,.073),43)
 elif i==21:
  x=14.74+.923*q
  walk(kid,14.74,1.784,.923*q,.034,0,.18)
  v=view((x+.116,1.963,8.215),1.507+.241*u,(-.17,-1,.167),59)
 else:
  drive(-10.981-2.628*q);drive(-17.19+5.488*q,True)
  for j,d in enumerate([mom,adult,kid]):walk(d,12.883-j*2.255,.731-j*.924,.081+.946*q,r=1.126)
  v=view((2.752,-2,5.64),59.964-2.173*u,(-.105,-1,.644),29)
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
 assert (ix[bridge] in d)==(j>=15)
 if j in (11,12):assert d[ix[redCar[0]]][1]>=6.05
 if j==22:
  assert ix[redCar[0]] in d and all(ix[a[0]] in d and d[ix[a[0]]][0]>8 for a in (mom,adult,kid))
 if j==14:assert all(ix[k] in d for k in [slab,top,supports])
(out/'audit.json').write_text(json.dumps(dict(total=N,errors={})))
(out/'scene.json').write_text(json.dumps(dict(frames=frames,thumb=cover,items=items,meshes=meshes,initial=initial),separators=(',',':')))
print(len(objs),len(dyn),N)

