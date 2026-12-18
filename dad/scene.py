from pathlib import Path
import bpy,bmesh,json,math,sys,bisect
from math import sin,cos,pi,sqrt,radians
from mathutils import Vector as V
out=Path('out/dad')
data=json.loads(Path('dad/timing.json').read_text(encoding='utf8'))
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
def father(rock=False):
 a=part('BO_CHO_CON' if rock else 'Hung')
 c=stone if rock else white;n=shade if rock else navy;sk=stone if rock else skin;ss=stone if rock else grey
 body=node(a,(0,0,.733));box(body,c,(0,0,0),(.534,.358,.593),.062)
 pin(body,n,(0,0,.283),.159,.046)
 box(body,n,(0,0,-.263),(.487,.347,.169),.04)
 f=face(a,rock=rock,dad=True)
 arms=[];legs=[]
 for s in duo:
  arms.append([box(a,c,(0,0,0),(.176,.186,.3),.04),box(a,sk,(0,0,0),(.132,.134,.3),.035),box(a,sk,(0,0,0),(.107,.144,.182),.036)])
  box(arms[-1][-1],sk,(-s*.046,-.041,.069),(.05,.087,.081),.015)
  legs.append([box(a,n,(0,0,0),(.207,.216,.3),.042) for j in duo]+[node(a)])
  foot=legs[-1][-1];box(foot,ss,(0,-.061,.066),(.174,.336,.132),.042)
  pin(foot,ss,(0,0,.133),.091,.159)
  for z in [.139,.183]:pin(foot,shade if rock else navy,(0,0,z),.094,.017)
  if s==1:
   ring(foot,etch if rock else navy,(-.034,-.225,.066),.047,.01)
   orb(foot,sk,(-.034,-.238,.065),(.039,.033,.04),3)
 if not rock:mark(body,f[0],*f[1],*f[2],*f[3:],*sum(arms,[]),*sum(legs,[]))
 return a,body,f,arms,legs
F=father();D=father(True)
def kneel(r,open=1,hug=0,say=False):
 a,b,f,arms,legs=r
 b.location=(0,-.087*open-.104*hug,.708-.123*(1-open)-.075*hug)
 b.rotation_euler.x=.16*open+.216*hug
 f[0].location=(0,-.185*open-.117*hug,1.186-.128*(1-open)-.157*hug)
 f[0].rotation_euler=(.301+.081*hug,.019,.188)
 expression(f,1,say)
 for s,(A,B,H),(T,K,foot) in zip(duo,arms,legs):
  elbow=(s*(.349-.092*hug),-.353-.036*hug,.608-.085*hug)
  hand=(s*(.365-.196*hug),-.664+.021*hug,.541-.061*hug)
  hand=(hand[0],L(-.287,hand[1],open),L(.366,hand[2],open))
  span(A,(s*.249,b.location.y-.046,b.location.z+.148),elbow);span(B,elbow,hand);H.location=hand;H.rotation_euler.x=-.41
  knee=(s*.16,-.314,.113 if s<0 else .113+.314*open)
  foot.location=(s*.16,.126 if s<0 else .126-.486*open,0)
  span(T,(s*.134,-.022,.489-.09*(1-open)),knee);span(K,knee,(s*.16,foot.location.y,.154))
kneel(D)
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
M=character('Minh',blue,metal);G=character('Grand',0x989345,brown,grey);W=character('Gran',0x7eb967,navy,grey);R=character('Reporter',brown,navy);A=character('Mother',rose,navy)
P=[character('Guest',c,metal,brown) for c in (mint,orange)]
def pose(a,x,y,yaw=0,mood=1,look=0,nod=0,hands=None,size=1,k=0,walk=0):
 root,b,f,arms,legs=a
 put(root,x,y,0,yaw,size)
 b.location.z=.853-.369*k;b.rotation_euler.x=.19*k
 f[0].rotation_euler=(nod if thumb or a==G2 or a==G else nod+.019*sin(t*3.13+ix[root]),0,look)
 expression(f,mood,not thumb and any(e['who']=={'Minh':'Minh','Reporter':'Phóng viên','Mother':'Mẹ'}.get(root.name) and e['start']<=t<e['end'] for e in events) and sin(t*19)>.039,not thumb and a!=G and cos(t*2.311+ix[root])>.994)
 for j,(s,(U,Lw,H),(T,K,foot)) in enumerate(zip(duo,arms,legs)):
  end=hands[j] if hands and hands[j] else (s*.307,-.127-walk*s*.119,-.317)
  el=(s*.317,end[1]*.458,min(.171,end[2]*.51-.019))
  span(U,(s*.209,0,.16),el);span(Lw,el,end);H.location=end
  foot.location=(s*.117,-.071+s*walk*.181,.069)
  knee=(s*.117,-.043-.238*k,.346-.149*k)
  span(T,(s*.113,0,b.location.z-.217),knee);span(K,knee,foot.location)


t=0;thumb=False
G2=character('GrandRock',shade,shade,shade)
for o in objs[ix[G2[0]]:]:
 j=items[ix[o]][1]
 if j<0:continue
 color=meshes[j][0]
 c={dark:etch,grey:shade,shade:shade,0x772f2a:etch}.get(color,stone)
 o.data=o.data.copy();o.data.materials[0]=mat(c)
 items[ix[o]][1]=len(meshes);meshes.append([c,*meshes[j][1:]])
def spread(a,x=0):
 pose(a,x,0,hands=[(s*.717,-.341,.143) for s in duo])
 expression(a[2],1.68)
spread(G2)
fish=part('Big catch')
orb(fish,silver,(0,-.407,1),(.636,.113,.182),3)
for s in duo:box(fish,metal,(.601,-.404,1+s*.058),(.195,.064,.109),.019,(0,-s*.576,0))
orb(fish,navy,(-.481,-.484,1.043),(.026,)*3)
for i in range(5):box(fish,0x7fa9ca,(-.209+.107*i,-.518,1.036),(.035,.011,.146),.005,(0,.272,0))
baby=part('Minh baby')
bb=node(baby,(0,0,.328));bf=face(bb,True);bf[0].scale=(.658,)*3;bf[0].location.z=.273
box(bb,blue,(0,0,0),(.277,.243,.302),.078)
box(bb,sky,(0,-.119,.019),(.159,.025,.148),.01)
for s in duo:pin(bb,gold,(s*.058,-.134,.066),.018,.013,True)
babyLimbs=[]
for s in duo:
 babyLimbs.append([box(baby,blue,(0,0,0),(.103,.122,.3),.027),box(baby,skin,(0,0,0),(.104,.155,.075),.024),box(bb,blue,(0,0,0),(.096,.114,.3),.022),box(bb,skin,(0,0,0),(.089,.096,.098),.024)])
mark(bb,bf[0],*bf[1],*bf[3:],*sum(babyLimbs,[]))
def step(a,b):
 return S(t,a,b)
def film():
 global pause
 put(room,0,0,0);put(past,0,0,0)
 start=lambda n:events[n]['start']
 left,right=[step(start(n)-.314,start(n)+.105) for n in (19,20)]
 hold=start(20)+.705
 hug=step(hold,hold+.918)
 opening=step(shots[23],shots[23]+1.22)
 put(F[0],.41-.414*hug,0,0,-1.36)
 kneel(F,opening,hug,any(e['start']<=t<min(e['end'],start(20)+.285 if j==20 else e['end']) for j,e in enumerate(events) if e['who']=='Bố') and sin(t*20)>.023)
 put(baby,-.83,0,0,1.43)
 bb.location.y=-.163*(left+right)
 bb.location.z=.328+.022*(sin(pi*left)+sin(pi*right))
 bb.rotation_euler=(.034+.131*hug,.16*(sin(pi*left)-sin(pi*right))+.079*sin(12*t)*sin(pi*step(start(20),hold)),0)
 bf[0].rotation_euler=(-.275+.303*hug,0,-.22)
 expression(bf,1.67,(t<start(19)-.35 or hug>.8) and sin(t*15)>.07)
 for s,(leg,ft,arm,palm),u in zip(duo,babyLimbs,[right,left]):
  ft.location=(s*.068,-.033-.323*u,.038+.064*sin(pi*u))
  span(leg,(s*.069,bb.location.y,bb.location.z-.098),ft.location)
  reach=step(start(19)-.46,start(19)+.08)
  palm.location=(s*(.202-.069*hug),L(.293 if s<0 else -.086,-.191,reach),.098+.053*sin(4*t)*(1-hug))
  span(arm,(s*.108,0,.082),palm.location)
def last():
 end=events[-1]['end']
 u=step(end+.26,end+1.02);k=step(end+.63,end+2.16)
 pose(M,-.51,0,1.57,1 if k>.817 else 0,-.248,.013+.248*S(t,events[31]['start'],end)+.028*sin(t*2.59),[(s*.275,-.117-.181*k,-.301+.45*k) for s in duo])
 _,b,f,arms,legs=M
 b.location=(0,-.22*u-.045*k,.853-.506*k+.023*sin(pi*u))
 b.rotation_euler.x=.34*k
 f[0].rotation_euler=(.15+.175*k,-.084*k,-.264-1.061*k)
 f[0].location=(0,0,.481-.113*k)
 if k>.816:expression(f,.57,False,True)
 for s,(T,K,ft) in zip(duo,legs):
  ft.location=(s*.114,-.071-(.403*u if s==1 else 0),.069+(.093*sin(pi*u) if s==1 else 0))
  knee=(s*.126,-.043-(.486 if s==1 else .211)*k-.183*sin(pi*u)*(s==1),.346-(.245 if s<0 else .12)*k+.104*sin(pi*u)*(s==1))
  span(T,(s*.113,b.location.y+.06*k,b.location.z-.192),knee);span(K,knee,ft.location)

street=part('Garden')
box(street,0xc7ae90,(0,0,-.077),(30,25,.113))
for i in range(-12,13):
 for j in range(-7,5):box(street,[0xe3cdb3,0xdbc5a9,0xe4c9aa,0xedd8bf][(i*i+2*j+i*j)%4],(i*.541+.27*(j%2),.384*j,-.031),(.536,.378,.062),.009)
for x in [-4.3,-1.26,2.31,5.12]:
 box(street,wall,(x,1.72,.94),(.354,.38,1.88),.019)
 for z,c,w in [(1.88,white,.428),(1.97,rose,.485),(.145,oak,.386)]:box(street,c,(x,1.72,z),(w,w,.131),.017)
for x in [-2.78,.525,3.715]:
 box(street,wall,(x,1.81,.412),(2.86,.229,.812),.012)
 box(street,white,(x,1.81,.811),(2.92,.296,.115),.012)
 for j in range(-10,11):
  z=1.54+.21*cos(.235*j)
  box(street,pine if j%2 else 0x3c866c,(x+j*.141,1.745,.5*z),(.134,.114,z),.021)
 for z in [.254,1.274]:box(street,0x285955,(x,1.673,z),(2.87,.078,.117),.009)
for x in [-3,1,4.88]:
 box(street,0xffeaca,(x,5.49,1.576),(3.74,3.136,3.152))
 for s in duo:
  box(street,rose,(x,5.49+s*.91,3.63),(4.07,2.292,.178),.028,(-s*.563,0,0))
  box(street,white,(x+s*.87,3.88,2.292),(.912,.133,1.18),.007)
  box(street,0x72bad0,(x+s*.87,3.804,2.292),(.813,.074,1.066))
  box(street,white,(x+s*.87,3.76,2.292),(.045,.045,1.066))
for x in [-4.35,-1.92,2.27,4.47]:
 pin(street,brown,(x,3,1.4),.142,2.8)
 for i in range(11):orb(street,[0x719a3d,0x489050,0x97ba42][i%3],(x+.732*sin(5*i),3+.618*cos(i),2.96+.59*sin(4*i)),(.832,.785,.832))
 for i in range(9):
  orb(street,[pine,0x6c9d36,0xa8c64e][i%3],(x+.327*cos(i*5),1.153+.19*sin(i),.164+.093*cos(i)),(.233,.24,.224))
garden=part('Bougainvillea')
for i in range(9):
 for j in range(-6,7):box(garden,[0xb96349,0xd88553,0xc47551][(i+j)%3],(j*.361+.18*(i%2),1.304,.068+i*.136),(.354,.274,.131),.009)
for i in range(53):
 x=-2+i*.08
 orb(garden,0x386e41,(x,1.224,1.393+.157*sin(4*x)),(.21,.224,.31))
 for j in range(3):orb(garden,[purple,0x922584,0xeb67aa][(j+i)%3],(x+.097*sin(i),1.027+.078*sin(j),1.385+.162*sin(4*x)+.1*sin(i*7+j)),(.085,)*3,1)
base=part('Plinth')
box(base,shade,(.33,0,.003),(1.18,1.096,.014),.005)


room=part('At home');past=part('Past');today=part('Today')
box(room,wood,(0,0,-.121),(22,17,.2))
for i in range(-13,8):box(room,[0xcb8653,0xe49e64,0xd99157][i%3],(0,i*.287,-.015),(12,.282,.03))
box(room,0x3e978c,(0,2.39,2),(15,.264,4))
box(room,pine,(0,2.186,.083),(15,.099,.166))
for x in [1.327,1.976]:
 for z in [1.322,2.12]:
  box(room,white,(x,2.131,z),(.667,.106,.839))
  box(room,0xabddff,(x,2.054,z),(.609,.086,.759))
box(room,white,(1.636,2.066,.873),(1.574,.379,.094),.019)
for x in [.822,2.45]:
 for j in range(4):pin(room,cream,(x+j*.067,2,1.806),.059,1.981)
for j in range(7):pin(past,[0xedb864,0xffedbb,0xd07040][j%3],(0,0,.003+.001*j),1.428-.081*j,.006)
for s in duo:
 for u in duo:box(past,brown,(-1.293+.198*s,.179*u,.221),(.055,.055,.442),.006)
box(past,rose,(-1.293,0,.442),(.523,.511,.122),.034)
box(past,rose,(-1.52,0,.61),(.096,.512,.513),.037)
for x in [-1.9,.443]:
 box(room,brown,(x,1.774,1.157),(.11,.667,2.322),.017)
box(room,0x81472d,(-.733,2.068,1.157),(2.326,.069,2.306))
for z in [.067,.733,1.49,2.331]:
 box(room,wood,(-.731,1.767,z),(2.535,.721,.082),.012)
box(room,wood,(-.73,1.751,.388),(2.31,.626,.652),.035)
for s in duo:pin(room,gold,(-.73+s*.101,1.412,.442),.034,.061,True)
def cup(p,x,y,z,r,c,sticks=False):
 a=node(p,(x,y,z));a.scale=(r,)*3
 box(a,navy,(0,0,.034),(.245,.189,.068),.009)
 box(a,c,(0,-.099,.034),(.107,.011,.041))
 pin(a,c,(0,0,.156),.039,.197)
 orb(a,c,(0,0,.301),(.139,.139,.157))
 pin(a,c,(0,0,.369),.143,.144)
 pin(a,brown,(0,0,.442),.131,.003)
 for s in duo:ring(a,c,(.139*s,0,.343),.078,.017)
 if sticks:
  for i in range(10):rod(a,brown if i%2 else wood,(0,0,.401),(.17*sin(i*4),.078*cos(i),.851+.053*cos(i)),.014)
for i in range(5):
 cup(room if i in [1,4] else today,-1.626+.449*i,1.767,1.533,1.3+.254*cos(i*3),gold if i%3 else silver)
cup(today,-1.57,1.753,.776,1.22,gold)
cup(today,-1.094,1.578,.776,.753,silver,True)
screens=[]
def screen(p,x,y,z,w,h,j):
 a=node(p,(x,y,z));screens.append([ix[a],w,h,j])
def framepic(p,j):
 box(p,wood,(0,0,0),(.465,.042,.368),.011)
 box(p,white,(0,-.022,0),(.424,.009,.332))
 screen(p,0,-.029,0,.4,.3,j)
def stand(j):
 a=part('Family picture')
 for s in duo:rod(a,wood,(.147*s,0,0),(.112*s,0,.515),.022)
 box(a,oak,(0,0,.353),(.507,.119,.043),.007)
 framepic(node(a,(0,0,.555)),j)
 return a
first=stand(0);printPhoto=stand(2)
framepic(node(today,(-.641,1.615,.96)),1)
tape=part('Star VHS')
box(tape,dark,(0,0,0),(.301,.061,.189),.011)
screen(tape,-.041,-.032,0,.171,.128,1)
box(tape,white,(.093,-.032,.023),(.094,.006,.107))
for i in range(5):
 u=2*pi*i/5
 box(tape,red,(.094+.014*sin(u),-.039,.022+.014*cos(u)),(.014,.006,.055),.003,(0,u,0))
tv=part('Television')
box(tv,brown,(0,.095,.209),(1.47,.612,.418),.035)
box(tv,dark,(0,0,.531),(1.09,.415,.226),.026)
box(tv,coal,(0,-.21,.542),(.394,.015,.092),.009)
pin(tv,red,(.423,-.216,.541),.033,.024,True)
box(tv,metal,(0,.018,1.054),(1.203,.508,.825),.069)
box(tv,coal,(-.066,-.229,1.054),(1.011,.067,.764),.032)
screen(tv,-.066,-.266,1.054,.934,.701,4)
for z in [1.139,1.284]:pin(tv,grey,(.504,-.238,z),.053,.042,True)
for j in range(8):box(tv,coal,(.498,-.233,.795+.026*j),(.099,.022,.013))
remote=part('Remote')
box(remote,metal,(0,0,0),(.143,.084,.303),.016)
for i in range(4):
 for s in duo:pin(remote,red if i==3 else white,(s*.029,-.046,-.096+i*.063),.019,.01,True)
arena=part('Ring');champ=part('Champion');ref=character('Judge',white,coal)
box(arena,navy,(0,0,-.058),(10,10,.116))
box(arena,0x192947,(0,3.21,1),(19,.32,6))
for z,c in zip([.555,.915,1.288],[red,white,blue]):rod(arena,c,(-3,.819,z),(3,.819,z),.029)
for i in range(22):
 x=(i-11)*.235
 orb(arena,metal,(x,1.813,.833+.163*sin(i)),(.109,.114,.136))
 box(arena,metal,(x,1.824,.469),(.236,.224,.461),.021)
 pin(arena,white,(x,2.931,2.111+.189*cos(i*.317)),.078,.044,True)
cf=face(champ,dad=True);cf[0].location.z=1.515
box(champ,skin,(0,0,1.031),(.601,.341,.638),.061)
box(champ,navy,(0,0,.718),(.553,.389,.351),.029)
def makeBelt(p):
 box(p,brown,(0,0,0),(.604,.066,.179),.027)
 for s in duo:pin(p,honey,(s*.207,-.038,0),.076,.033,True)
 pin(p,gold,(0,-.048,0),.158,.045,True)
 ring(p,cream,(0,-.077,0),.123,.012)
 for i in range(5):box(p,honey,(.035*sin(i*pi*.4),-.078,.035*cos(i*pi*.4)),(.028,.014,.116),.004,(0,i*pi*.4,0))
makeBelt(node(champ,(0,-.208,.823)))
belt=part('Prize');makeBelt(belt)
gloves=[]
for s in duo:
 box(champ,skin,(s*.149,0,.328),(.204,.209,.614),.044)
 box(champ,navy,(s*.142,0,.567),(.249,.281,.252),.022)
 box(champ,gold,(s*.142,0,.467),(.251,.287,.059),.009)
 box(champ,red,(s*.147,-.072,.111),(.221,.31,.222),.046)
 a=node(champ,(s*.312,0,1.274));gloves.append(a);mark(a)
 box(a,skin,(s*.109,0,.197),(.184,.198,.54),.061,(0,s*.45,0))
 box(a,red,(s*.214,0,.564),(.252,.269,.311),.08)
 box(a,white,(s*.214,0,.447),(.259,.271,.068),.021)
def win(u):
 put(arena,0,0,0);put(champ,.198,0,0)
 gloves[0].rotation_euler.x=1.92*(1-u)
 gloves[1].rotation_euler.x=2.11
 pose(ref,-.708,.025,.1,1,.56,0,[None,(.362,-.106-.481*sin(1.92*(1-u)),.415+.416*cos(1.92*(1-u)))],.983)
cam=part('Camera')
box(cam,coal,(0,0,0),(.344,.157,.216),.024)
box(cam,dark,(0,0,.119),(.126,.12,.069),.01)
for y,c,r in [(-.12,metal,.089),(-.178,dark,.077),(-.216,0x529ad7,.066)]:pin(cam,c,(0,y,0),r,.084,True)
for s in duo:rod(R[1],red,(.104*s,-.169,.232),(.157*s,-.189,-.083),.013)
phones=[]
for s in duo:
 a=part('Phone');phones.append(a)
 box(a,coal,(0,0,0),(.171,.033,.313),.014)
 screen(a,0,-.018,0,.154,.226,3)
 pin(a,grey,(0,-.018,-.135),.009,.006,True)
cloth=[]
for j,z in enumerate([.134,.294,.777]):
 a=part('Cloth');cloth.append(a)
 for i in range(16):
  x=(i-7.5)*.081
  h=1.595-.39*x*x-.31*max(0,-x)-z
  box(a,[0x496578,0x5b8293,0x759aa4,0x5b8293][i%4],(x+.251,0,z+h/2),(.129,1.185+.061*sin(i*1.65),h),.061)


def view(c,h,d=(0,-1,.097),lens=43):return list(V(c)+V(d).normalized()*h*lens/36),list(c),lens
def yard():
 put(street,0,0,0)
def statue():
 yard();put(D[0],.41,0,0,-1.36);put(base,0,0,0)
def gardenSet():
 yard();put(garden,0,0,0)
def interior():
 put(room,0,0,0);put(today,0,0,0)
def photo():
 put(printPhoto,.901,-.439,0,-.46)
def high():return view((.225,0,.736),2.619,(-1.4,-1,1.044),39)
def footage():return view((-.106,0,.717),1.702,(-.158,-1,.091),43)
def reporter(x,y,r=.83,h=1,walk=0):
 pose(R,x,y,r,.55,-.17,.378*(1-h),[(-.218,-.382,.42*h),(.218,-.382,.42*h)],1.066,walk=walk)
 put(cam,x+.414*sin(r),y-.414*cos(r),.917+.436*h,r)
def draw(n,cover=False,special=0):
 global t,thumb
 t=n/30;thumb=cover
 for a in roots:show(a,False)
 i=min(len(shots)-2,bisect.bisect_right(shots,t)-1)
 u=S(t,shots[i],shots[i+1]);p=t-shots[i]
 if cover:
  statue();pose(M,-.647,.473,.408,-1,.59,.33,[(-.273,-.366,.073),(.273,-.366,.073)])
  put(belt,-.504,.144,.912,.408)
  return view((-.102,0,1.292),4.024,(-.381,-1,.102),39),-1
 if special:
  if special==1:gardenSet();spread(G);put(fish,0,0,0);v=view((0,-.199,1.086),1.364)
  if special==2:win(1);v=view((-.067,0,1.253),1.72)
  if special==3:film();v=footage()
  if special==4:statue();v=high()
  if special==5:film();v=view((.368,0,.707),1.63,(-.39,-1,.038))
  return v,-special
 if i<5:
  gardenSet()
  put(G2[0],0,0,0)
  if i in (2,3):put(first,.969,-.375,0,-.119,1.37)
  if i==0:
   a=S(p,.08,4.96)
   v=view((0,-.184,1.044-.158*a),1.472+2.02*a,(-.286+.244*a,-1,.023+.093*a),44)
  if i==1:
   pose(M,-1.031,-.398,.793,1,.216+.247*u,-.033,[None,(.411,-.287-.271*S(u,0,.59),-.098+.403*S(u,0,.59))])
   v=view((-.565,-.184,1.115),2.813,(-.23,-1,.104))
  if i==2:v=view((.196+.587*u,-.179,1.08-.279*u),3.15-1.15*u,(-.19,-1,.041))
  if i==3:v=view((.971,-.414,.763),1.461-.146*u,(-.156,-1,.026),61)
  if i==4:
   show(G2[0],False)
   a=S(u,.169,.683);d=.363+.272*a+.122*S(u,.744,.847)
   pose(W,-.246,0,.054,2,.185,.031*sin(5*t),[(s*d,-.243,.123+.056*a) for s in duo],.94)
   pose(M,.781,.206,-.717,1.923,-.382,.085+.133*S(u,.73,.87)*abs(sin(t*6)),[(-.118,-.326,.312),None])
   v=view((.04,0,1.097),3.926-.102*u,(.078,-1,.01))
 elif i<7:
  interior();put(tape,.045,1.536,.876)
  if i==5:v=view((-1.103,1.517,1.093),1.044+.682*u,(-.223,-1,.179),57)
  else:v=view((-.41+.171*u,1.607,1.126-.124*u),2.272-.596*u,(.16,-1,.179))
 elif i==7:
  yard();a=S(u,0,.13)-S(u,.34,.67)
  pose(M,-.574,0,.269,-1 if u>.32 else 1,.586,.254*(1-a),[(-.362,-.228,.829*a-.123),None])
  v=view((-.305,0,1.021),2.906-.212*u)
 elif i==8:
  yard();reporter(-.246-.733*u,-.891,2.501,.19,sin(u*7))
  pose(P[0],.454+.393*u,-.919,-2.704,walk=sin(u*6))
  v=view((0,-.891,.258),1.776+.311*u,(.1,-1,.236))
 elif i==9:
  statue();v=view((.225,0,.736),2.877-.258*u,(-1.4,-1,1.044),39)
 elif i in (10,11):
  yard()
  reporter(-.413,0,.207,1-S(p,.351,1.023) if i==10 else 0)
  if i==10:
   R[2][0].rotation_euler.x=.158*(1-S(p,.886,1.41));R[2][0].rotation_euler.z=.141*S(p,.91,1.47)
  if i==11:
   put(phones[0],-.236,-.442,1.134,-2.799)
   pose(R,-.413,0,.219,.26,-.136,.475,[(-.052,-.465,.19+.024*sin(16*t)),(.134,-.404,.237)],1.066)
   put(cam,-.357,-.185,.78,.214)
  pose(M,.454,-.21,-.416,-1,-.693+.236*u,.084*u)
  v=view((-.383,0,1.302),1.532+.475*u) if i==10 else view((.019+.157*u,-.141,1.267),2.412-.57*u,(.146,-1,.053))
 elif i==12:
  yard()
  for j,s in enumerate(duo):
   pose(P[j],s*.417,.471,-s*.426,0,0,.439,[(k*.126,-.44,.11) for k in duo])
   put(phones[j],s*.114,0,.936+s*.024*sin(t*2),-.113*s,1.066)
   for side,arm in zip(duo,P[j][3]):
    pos=V((s*.114+.097*side,.058,.871+s*.024*sin(t*2)))-P[j][0].location
    pos.rotate(P[j][0].rotation_euler.to_matrix().inverted());pos-=P[j][1].location
    arm[2].location=pos;span(arm[1],(side*.307,-.242,-.021),pos)
  v=view((0,0,.965),.915-.096*u,(.116,-1,.011),49)
 elif i in range(13,17):
  statue()
  a=S(u,.036,.861) if i==13 else 1
  put(cloth[2 if a<.413 else 0 if i<14 else 1],0,0,.809*(1-a) if a>.413 else .462*(1-a))
  pose(M,-.631,-.441,.946,-1,.294 if i!=15 else -.375,.339 if i<15 else -.153,[(-.17,-.477,.583-.739*a),(.148,-.47,.596-.621*a)],k=S(u,.529,.991) if i==13 else 1)
  if i==13:
   if a<.413:cloth[2].scale.z=1.07
   v=view((-.082,-.143,.984-.252*u),3.279-.313*u,(-.304,-1,.138))
  if i==14:
   show(M[0],False)
   v=view((-.114,-.249,.101),.651-.127*u,(-1,-.803,.121),57)
  if i>=15:
   pose(A,.434,-.887,-1.916,1,.316,.249+.16*u,[( -.153,-.32,-.265),(.076,-.549,-.206)],k=.666 if i==15 else 1)
   if i==16:
    show(M[0],False)
    reach=S(u,.183,.422)*(1-S(u,.81,.999))
    U,Lw,H=A[3][1]
    target=V((-.154,-.305,.077))-A[0].location
    target.rotate(A[0].rotation_euler.to_matrix().inverted());target-=A[1].location;target.rotate(A[1].rotation_euler.to_matrix().inverted())
    H.location=H.location.lerp(target,reach);span(Lw,(.308,-.211,-.093),H.location)
   v=view((-.096,-.502,.803),3.106,(-.132,-1,.197)) if i==15 else view((.213-.36*S(u,.189,.486),-.594+.289*S(u,.189,.486),.681-.538*S(u,.189,.486)),2.913-1.984*S(u,.189,.486),(-1,-.652,.099))
 elif i in (17,18):
  interior()
  if i==17:
   put(tape,.045,1.536-.418*u,.876+.255*u)
   pose(A,.623,1.017,-1.814,1,.114,.236,[( -.144,-.593,-.061+.23*u),(.158,-.583,-.041+.23*u)])
   v=view((.031,1.427-.37*u,.937+.216*u),1.355-.394*u,(-.373,-1,.171),52)
  else:
   put(tv,0,.471,0);a=S(u,.219,.78)
   put(tape,0,-.116+.521*a,.542)
   tape.rotation_euler.x=-a*1.57
   pose(M,.552,-.334,-2.728,0,-.162,.328,[None,(.279,-.497,.068)],k=1)
   v=view((.054,.163,.583),1.151+.395*u,(-.339,-1,.19))
 elif i==19:
  win(S(u,.396,.737));v=view((-.174,0,1.161),3.263-.208*u)
 elif i==20:
  interior();a=S(u,.282,.582)
  pose(M,-.411,0,.246,0,.022,.247,[None,(.233,-.365,.1)])
  pose(A,.409,0,-.231,.43,-.171,.236,[(-.261,-.414,.314-.145*a),None])
  put(remote,-.061,-.46,.981,.187)
  v=view((0,-.429,1.036+.139*u),1.306+.814*u,(-.056,-1,.167),51)
 elif i in (21,27):
  interior();put(tv,0,.311,0)
  v=view((-.065,.044,1.054),2.291-.486*u,(.042,-1,.018),49)
 elif i in (22,23,24,25):
  film()
  if i<24:
   show(baby,False)
   v=view((.244,0,.682+.05*(i==23)),2.128+.082*(i==23),(-.602,-1,.036))
  if i==24:
   a=S(p,0,1.174)
   v=view((.248-.384*a,0,.736),2.067+1.378*a,(-.158,-1,.091))
  if i==25:
   bf[0].rotation_euler.x+=.063*sin(t*8.62);F[2][0].rotation_euler.x+=.025*sin(t*4.631)
   v=view((-.351,0,.792),1.855-.209*u,(-.241,-1,.028),51)
 elif i==26:
  interior();pose(M,0,0,0,.59,-.166,.074-.109*u,[( -.209,-.429,.125),None])
  put(remote,-.214,-.466,.986)
  v=view((0,-.136,1.315),1.159+.603*u,(-.14,-1,.059),56)
 elif i in (28,29):
  statue()
  if i==28:
   a=S(u,.016,.68)
   put(cloth[1],0,0,-.182*a,r=1 if a<.93 else 0)
   cloth[1].scale.z=1-.934*a
   v=view((-.194,-.461,.542),.867,(-.537,-1,.006),55)
  else:v=view((.156,-.039,1.182),1.259-.139*u,(-1,-.498,-.333),59)
 elif i in range(30,35):
  statue();photo()
  if i==30:
   pose(A,1.433,-.282,-.814,1,-.157,.44,[(-.116,-.436,.243+.022*u),(.146,-.512,.087)],k=1)
   reporter(-1.543+.482*u,-1.207,.991,S(u,.55,.93),sin(6*u))
   v=view((-.101,-.343,.716),5.433-.11*u,(-.211,-1,.195))
  if i==31:
   show(printPhoto,False);v=high()
  if i==32:
   show(D[0],False);show(printPhoto,False)
   reporter(-.474-.186*S(u,.52,.99),.247*S(u,.52,.99),.246,1-S(u,.061,.448)+S(u,.78,1),sin(9*u)*S(u,.49,.86))
   pose(M,.432,-.146,-.326,0,-.636,.066,[( -.289,-.549,.136),None])
   v=view((-.083,-.136,1.183),3.072+.433*u)
  if i==33:v=view((.901,-.465,.564),1.052-.175*u,(-.474,-1,.053),58)
  if i==34:
   a=S(u,.004,.326)+S(u,.452,.838)
   v=view((.242+.039*a,-.201,.679),2.573+.416*a,(-1.214,-1,.403))
 else:
  statue();photo();last()
  v=view((.179,0,.771),4.088,(-.158,-1,.091))
 return v,i


def state(a):return [round(x,5) for x in [*a.location,*a.rotation_euler,*a.scale]]
for a in roots:show(a,False)
initial=[state(a) for a in objs]
def ancestor(a):
 while a.parent:a=a.parent
 return a
pairs=[(ix[a],a,ancestor(a)) for a in dyn]
def frame(n,cover=False,special=0):
 v,i=draw(n,cover,special)
 states=[]
 for j,a,r in pairs:
  if not r.scale.x:continue
  w=state(a)
  if w!=initial[j]:states.append([j,w])
 return v,i,states
pause=round(30*(events[20]['start']+.376))
checks=[frame(pause if i<5 else round(30*shots[22]),False,i) for i in range(1,6)]
assert all(state(a)==initial[ix[a]] for a in objs[ix[D[0]]+1:ix[M[0]]])
cover=frame(0,True)
N=scene.frame_end
frames=[]
draft='--draft' in sys.argv
for n in range(N):
 if draft and n%4 and n not in [round(30*a) for a in shots]:frames.append(None)
 else:frames.append(frame(n))
if not draft:
 starts={};contacts={};onfloor={}
 watched=[babyLimbs[1][1],babyLimbs[0][1],M[4][1][2]]
 for k,(v,shot,arr) in enumerate(frames):
  d=dict(arr)
  assert all(math.isfinite(n) for state_ in d.values() for n in state_)
  if ix[D[0]] in d:
   assert d[ix[D[0]]]==[.41,0,0,0,0,-1.36,1,1,1]
   assert all(ix[o] not in d for o in objs[ix[D[0]]+1:ix[M[0]]])
  assert (ix[baby] not in d) or shot in [24,25]
  assert (ix[printPhoto] not in d) or shot>=30
  for j,foot in enumerate(watched):
   if shot not in ([24,25] if j<2 else [35]):continue
   curr=d.get(ix[foot],initial[ix[foot]])[2] < (.0381 if j<2 else .0691)
   if curr and onfloor.get(j,True)==False:contacts.setdefault(j,[]).append(k)
   onfloor[j]=curr
  if k==pause:
   assert arr==checks[2][2]
   assert d[ix[F[0]]]==[.41,0,0,0,0,-1.36,1,1,1]
   for live,stat in [(F[1],D[1]),(F[2][0],D[2][0])]+list(zip(sum(F[3]+F[4],[]),sum(D[3]+D[4],[]))):
    assert d.get(ix[live],initial[ix[live]])==initial[ix[stat]]
 assert [len(contacts[j]) for j in range(3)]==[1,1,1],contacts
 for j,cue in enumerate([events[19]['start']+.105,events[20]['start']+.105,events[-1]['end']+1.02]):
  assert abs(contacts[j][0]/30-cue)<.05
 assert N-contacts[2][0]>=75
 (out/'audit.json').write_text(json.dumps(dict(total=N,errors={},contacts=contacts,pause=pause)))
(out/'scene.json').write_text(json.dumps(dict(frames=frames,thumb=cover,checks=checks,items=items,meshes=meshes,initial=initial,screens=screens,dyn=[ix[a] for a in dyn],pause=pause),separators=(',',':')))
print(len(objs),len(dyn),N,pause,flush=True)

