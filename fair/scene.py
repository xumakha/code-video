from pathlib import Path
import bpy,bmesh,json,math,sys,bisect
from math import sin,cos,pi,sqrt,radians
from mathutils import Vector as V
out=Path('out/fair')
data=json.loads(Path('fair/timing.json').read_text(encoding='utf8'))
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
fair=node(name='Fair');ground=box(fair,0x8ec659,(0,0,-.11),(150,110,.22))
tower=node(fair,(-7,1,0),'100 steps')
for j in range(10):
 s=(-1)**j;xx=.9*(j%2)
 for k in range(10):
  y=.32*(k if s==1 else 9-k);h=(10*j+k+1)*.173
  box(tower,mint if j==0 and k==2 else 0xd58c47,(xx,y,h-.07),(1.16,.34,.14),.021)
 for side in duo:
  x=xx+.564*side
  rod(tower,brown,(x,-.15,j*1.73+.107+(1-s)*.79),(x,3.05,j*1.73+.11+(1+s)*.79),.064)
  for k in [0,3,6,9]:
   y=.32*(k if s==1 else 9-k);h=(10*j+k+1)*.173
   if j or k>2:pin(tower,wood,(x,y,h+.39),.035,.81)
  k=0 if j else 3
  rod(tower,wood,(x,.32*(k if s==1 else 9),j*1.73+.96+.173*k),(x,.32*(9 if s==1 else 0),j*1.73+2.517),.057)
 box(tower,wood,(.45,3.495 if s==1 else -.61,1.73*(j+1)-.081),(2.35,.916,.162))
post=node(tower)
for x in [-.81,1.69]:
 for y in [-1,3.97]:box(post if y==-1 and x>0 else tower,brown,(x,y,8.72),(.187,.18,17.44))
box(tower,wood,(.45,1.52,17.44),(2.92,5.5,.252))
pin(tower,brown,(1,-.15,18.59),.048,2.1)
box(tower,mint,(1.865,-.15,19.18),(1.73,.071,.857),.04)
box(fair,0xeac182,(0,-2,-.004),(43,2.2,.019))
def booth(x,y,c):
 a=node(fair,(x,y,0))
 box(a,c,(0,0,.552),(3.7,1.8,1.104),.048);box(a,cream,(0,0,1.11),(3.89,1.9,.109))
 for j in duo:
  for k in duo:pin(a,wood,(1.73*j,k*.778,1.78),.072,1.53)
 for j in range(-4,5):
  for s in duo:box(a,c if j%2 else white,(.46*j,s*.58,2.65),(.461,1.384,.147),.025,(-s*.511,0,0))
  box(a,c if j%2 else white,(.46*j,-1.155,2.19),(.462,.108,.364),.051)
 for j in range(6):
  k=j%3;z=j//3
  orb(a,[red,gold,mint][k],(-.98+k*.32,-.641,1.32+z*.265),(.159,.153,.165))
 return a
booths=[booth(x,y,c) for x,y,c in [(-7,-5,red),(6.5,6,mint),(-5.8,7,orange)]]
for x in [-7.77,-6.94]:
 pin(fair,wood,(x,-3.724,.34),.365,.68)
 for h in [.124,.548]:pin(fair,brown,(x,-3.724,h),.371,.059)
for i in range(15):
 x=2.57*i-18
 pin(fair,wood,(x,19,1.5),.213,3)
 orb(fair,[0x3eac72,0x70b047,0x40966c][i%3],(x,19,3.5),(1.84,1.65,2.22))
for i in range(8):
 x=-2.2+.38*(i%4);z=2.61+.65*(i//4)+.28*sin(2*i)
 rod(fair,white,(-1.79,6,1.1),(x,6,z),.012);orb(fair,[blue,red,gold,mint][i%4],(x,6,z),(.245,.23,.312))
for x in [-9,8]:pin(fair,brown,(x,7.87,2.34),.049,4.68)
pennants=node(fair)
for i in range(32):
 x=-9+17*i/32;z=4.64-1.28*sin(i*pi/32)
 rod(pennants,brown,(x,7.87,z),(x+17/32,7.87,4.64-1.28*sin((i+1)*pi/32)),.014)
 for j in range(6):box(pennants,[red,white,mint,gold][i%4],(x,7.87,z-.062*j),(.372-.059*j,.02,.066))
cart=node(fair,name='Ice cream')
box(cart,0x86ead9,(0,0,.848),(1.67,.76,.816),.064)
box(cart,white,(0,0,1.254),(1.782,.812,.12),.034)
for s in duo:pin(cart,wood,(s*.69,0,1.784),.045,1.03)
for j in range(-3,4):
 box(cart,red if j%2 else white,(j*.288,0,2.294),(.288,1.3,.123),.02)
 box(cart,red if j%2 else white,(j*.288,-.591,2.167),(.286,.11,.243),.054)
wheels=[]
for s in duo:
 w=node(cart,(0,.457*s,.435));wheels.append(w)
 ring(w,brown,(0,0,0),.386,.049)
 for j in range(10):rod(w,wood,(0,0,0),(.37*sin(pi*j/5),0,.37*cos(pi*j/5)),.022)
 pin(w,gold,(0,0,0),.096,.143,True)
dot=pin(wheels[0],red,(0,-.055,-.386),.052,.01,True)

test=node(name='Test rig')
rotor=node(test,(0,0,1.06),'Rim')
ring(rotor,0xaf6128,(0,0,0),.8,.037)
ring(rotor,cream,(0,-.012,0),.762,.01)
for j in range(12):
 a=j*pi/6
 rod(rotor,wood,(0,0,0),(.797*sin(a),0,-.797*cos(a)),.021)
 pin(rotor,gold,(.797*sin(a),-.038,-.797*cos(a)),.019,.018,True)
for s in duo:
 rod(test,metal,(s*.451,.205,.065),(0,.205,1.06),.047)
 box(test,metal,(.452*s,.223,.034),(.31,.425,.068),.015)
pin(test,metal,(0,.074,1.06),.087,.41,True);pin(test,red,(0,-.145,1.06),.068,.036,True)
pivot=node(rotor,(0,-.178,-.8),'Pivot')
pin(pivot,metal,(0,.068,0),.012,.331,True)
pin(pivot,sky,(0,0,0),.024,.063,True)
pin(pivot,bronze:=0xc37124,(0,-.041,0),.015,.028,True)
lock=box(pivot,red,(0,-.067,.03),(.029,.023,.087),.005)
pin(lock,red,(0,-.014,-.032),.022,.018,True)
seat=node(pivot,name='Free seat')
box(seat,blue,(0,0,-.211),(.26,.134,.018),.005)
box(seat,blue,(0,.057,-.146),(.244,.021,.138),.008)
for s in duo:
 rod(seat,blue,(s*.119,0,-.211),(s*.119,0,0),.008)
 rod(seat,blue,(s*.119,0,0),(0,0,0),.008)
 rod(seat,blue,(s*.094,0,-.193),(s*.094,-.146,-.149),.005)
tray=box(seat,cream,(0,-.153,-.144),(.224,.101,.009),.004)
ring(seat,0xefbf61,(0,-.153,-.139),.022,.0017).rotation_euler.x=pi/2
belt=box(seat,white,(0,-.056,-.151),(.219,.01,.022),.005)
box(belt,bronze,(0,-.008,0),(.031,.008,.023),.003)
bear=node(name='Honey')
orb(bear,honey,(0,0,.047),(.047,.039,.053),3)
orb(bear,honey,(0,0,.111),(.067,.047,.047),3)
orb(bear,cream,(0,-.043,.101),(.031,.013,.019))
orb(bear,dark,(0,-.055,.107),(.008,.004,.005))
arc(bear,brown,[(.013*sin(a*.34),-.056,.1-.009*cos(a*.34)) for a in range(-4,5)],.0013)
for s in duo:
 orb(bear,honey,(s*.05,0,.142),(.019,.015,.019))
 orb(bear,brown,(s*.05,-.011,.142),(.012,.005,.011))
 orb(bear,dark,(s*.03,-.043,.121),(.006,.005,.008));orb(bear,white,(s*.031,-.048,.124),(.002,)*3)
 orb(bear,brown,(s*.034,-.038,.019),(.023,.021,.019))
 orb(bear,honey,(s*.049,-.018,.049),(.017,.019,.029))
 orb(bear,mint,(s*.015,-.043,.074),(.017,.008,.011))
tie=node(bear,(0,-.047,.073))
for s in duo:box(tie,mint,(.007*s,0,-.009),(.008,.004,.018),.001,(0,-s*.18,0))
orb(bear,blue,(0,-.05,.073),(.007,)*3)
tag=box(bear,white,(.056,0,.036),(.021,.003,.012))
ring(bear,bronze,(0,0,.176),.012,.0026)
box(bear,brown,(0,0,.159),(.008,.01,.013))
ball=node(name='Rubber')
orb(ball,0xf5102c,(0,0,0),(.032,)*3,4)
ring(ball,white,(0,0,0),.0315,.00165).rotation_euler=(0,0,1.1)
finger=node(name='Finger')
box(finger,skin,(0,-.082,0),(.014,.193,.014),.006)
box(finger,skin,(.032,-.197,-.035),(.096,.087,.093),.021)
box(finger,gold,(.117,-.244,-.04),(.118,.097,.092),.021)
dog=node(name='Muc');fur=0x28283a
box(dog,fur,(0,.094,.222),(.259,.443,.239),.082)
box(dog,white,(0,-.112,.223),(.136,.057,.179),.027)
pin(dog,green,(0,-.043,.341),.151,.053)
pin(dog,gold,(0,-.196,.312),.037,.017,True)
dh=node(dog,(0,-.096,.461))
box(dh,fur,(0,0,0),(.352,.286,.286),.078)
box(dh,0x434458,(0,-.151,-.049),(.163,.096,.102),.04)
orb(dh,0x090918,(0,-.207,-.029),(.053,.03,.034))
ear=[];paws=[]
for s in duo:
 ear.append(box(dh,0x191c2d,(s*.146,.01,.124),(.114,.137,.162),.046))
 orb(dh,0x0a0a16,(s*.081,-.143,.025),(.028,.023,.042))
 orb(dh,white,(s*.081-.005,-.163,.041),(.011,)*3)
 for y in [-.064,.241]:
  leg=node(dog,(s*.085,y,0));paws.append(leg)
  box(leg,fur,(0,0,.126),(.074,.089,.243),.021)
  box(leg,fur,(0,-.026,.037),(.092,.134,.074),.024)
tail=node(dog,(0,.281,.221))
arc(tail,fur,[(0,0,0),(0,.157,.066),(0,.238,.189),(0,.229,.282)],.035)
man=node(name='Inventor');body=node(man,(0,0,.64));head=node(body,(0,0,.763))
box(body,gold,(0,0,.317),(.494,.324,.567),.054)
box(body,brown,(0,0,.028),(.454,.303,.17),.034)
box(head,skin,(0,0,0),(.657,.548,.548),.076)
box(head,dark,(0,.036,.217),(.696,.567,.224),.062)
box(head,dark,(0,.194,.074),(.673,.218,.323),.046)
box(head,orange,(0,-.274,.189),(.74,.076,.056))
eyes=[];brows=[];legs=[];arms=[]
for s in duo:
 box(head,skin,(s*.333,0,-.052),(.085,.1,.145),.033)
 box(head,orange,(s*.17,-.27,.19),(.289,.086,.162),.034)
 box(head,metal,(s*.17,-.319,.19),(.223,.02,.112),.008)
 box(head,sky,(s*.17,-.33,.19),(.041,.009,.102),.003,(0,-.47,0))
 eyes.append(box(head,dark,(s*.132,-.277,-.028),(.061,.031,.086),.014))
 brows.append(box(head,dark,(s*.132,-.282,.061),(.129,.032,.026),.011))
 legs.append([box(man,brown,(0,0,0),(.193,.213,.31),.021) for j in duo]+[box(man,dark,(0,0,0),(.225,.329,.14),.032)])
 arms.append([box(man,c,(0,0,0),(.164,.176,.295),.03) for c in [gold,skin]]+[box(man,skin,(0,0,0),(.182,.18,.193),.039)])
mouth=box(head,0x7d3524,(0,-.284,-.158),(.113,.026,.078),.012)
smile=node(head);arc(smile,brown,[(-.082,-.288,-.134),(0,-.29,-.171),(.082,-.288,-.134)],.014)
sweat=orb(head,sky,(.263,-.281,.021),(.024,.015,.055))

ride=node(None,(0,11,0),'Giant')
hub=node(ride,(0,0,9.6))
pods=[]
for s in duo:
 y=1.15*s
 for R,c in [(7.2,red),(6.83,white)]:ring(hub,c,(0,y,0),R,.12)
 for j in range(16):
  a=j*pi/8
  rod(hub,0x169ba9,(0,y,0),(7.2*sin(a),y,-7.2*cos(a)),.074)
  pin(hub,gold,(7.2*sin(a),y,-7.2*cos(a)),.168,.32,True)
 for k in duo:
  rod(ride,metal,(k*4.38,s*1.59,.26),(0,s*1.59,9.6),.237)
  box(ride,0xa6aab2,(k*4.38,s*1.59,.249),(1.7,1.27,.497),.123)
 pin(ride,red,(0,1.83*s,9.6),.861,.245,True)
 pin(ride,gold,(0,1.98*s,9.6),.551,.177,True)
pin(ride,metal,(0,0,9.6),.456,3.9,True)
for j in range(8):
 c=[blue,red,gold,mint][j%4];a=j*pi/4
 pod=node(ride,name='Cabin');pods.append(pod)
 pin(pod,metal,(0,0,0),.088,2.48,True)
 box(pod,c,(0,0,-.178),(2.24,1.8,.241),.098)
 box(pod,c,(0,0,-2.16),(2.24,1.8,.08),.021)
 box(pod,c,(0,.837,-1.74),(2.24,.118,.79))
 for s in duo:
  box(pod,c,(1.039*s,0,-1.74),(.153,1.8,.793),.053)
  for k in duo:pin(pod,white,(1.022*s,k*.833,-1.164),.052,1.921)
  box(pod,cream,(1.043*s,0,-1.359),(.162,1.81,.087),.027)
 gate=node(pod,(-1.028,-.849,-1.742))
 box(gate,c,(1.028,0,0),(2.056,.1,.774),.039)
 box(gate,white,(1.028,0,.36),(2.059,.114,.071))
 box(gate,gold,(1.935,-.078,.28),(.181,.058,.179),.023)
 if not j:door=gate
box(ride,wood,(0,-2.28,.14),(6,2.62,.28))
box(ride,oak:=0xde9752,(0,-5.083,.121),(2.6,3.04,.028),0,(.091,0,0))
for x in [-2.71,2.71]:
 for j in range(6):pin(ride,mint,(x,-1.25-j*.427,.72),.047,1.02)
 rod(ride,mint,(x,-1.25,1.233),(x,-3.39,1.233),.045)
def S(x,a=0,b=1):
 u=min(1,max(0,(x-a)/(b-a)));return u*u*(3-2*u)
def L(x,y,u):return x+(y-x)*u
def show(o,b):o.scale=(1,)*3 if b else (0,)*3
def link(o,a,b):
 d=V(b)-V(a);o.location=(V(a)+V(b))/2;o.rotation_euler=d.to_track_quat('Z','Y').to_euler();o.scale.z=(d.length+.04)/.3
def person(x,y,z,yaw=0,sit=False,frown=False,t=0,walk=0):
 man.location=x,y,z;man.rotation_euler.z=yaw
 h=.64 if not sit else .101
 body.location.z=h;body.rotation_euler.x=.138+.043*sin(10*t) if frown else 0
 head.rotation_euler.x=.09 if frown else -.033
 show(mouth,frown);show(smile,not frown);show(sweat,frown)
 for j,s in enumerate(duo):
  eyes[j].scale.z=.07 if cos(3*t)>.994 else 1
  brows[j].rotation_euler.y=s*.28 if frown else -.067*s
  a,b,f=legs[j]
  knee=(s*.122,-.321 if sit else -.038+walk*s*.16,h-.015 if sit else .341)
  foot=(s*.122,-.472 if sit else walk*s*.24,.072-.346 if sit else .072)
  link(a,(s*.122,0,h),knee);link(b,knee,foot);f.location=foot
  A,B,F=arms[j]
  elbow=(s*.306,-.212,h+.203) if sit else (s*.331,.06-walk*s*.13,h+.183)
  hand=(s*.146,-.392,h+.533) if sit and j==0 else (s*.318,-.228 if sit else -.098,h-.01 if sit else h-.121)
  link(A,(s*.229,0,h+.432),elbow);link(B,elbow,hand);F.location=hand
def muc(x,y,yaw,t,tilt=0,wag=1,jump=0):
 dog.location=x,y,jump;dog.rotation_euler.z=yaw;dh.rotation_euler=(-tilt,.084*sin(t*4),.08*sin(3*t))
 tail.rotation_euler.y=1.17*wag*sin(19*t);tail.rotation_euler.z=wag*.67*sin(19*t)
 ear[0].rotation_euler.y=-.42;ear[1].rotation_euler=(.58,1.346+wag*.122*sin(18*t),0)
def local(x,z,q):return (x*cos(q)-z*sin(q),x*sin(q)+z*cos(q))
def rig(a,q,slide=0):
 rotor.rotation_euler.y=-a;seat.rotation_euler.y=a-q
 x,z=.8*sin(a),1.06-.8*cos(a)
 dx,dz=local(0,-.202,q)
 bear.location=x+dx,-.178,z+dz;bear.rotation_euler.y=-q
 dx,dz=local(slide,-.107,q)
 ball.location=x+dx,-.331,z+dz
 return x,z

def pose(t,thumb=False,pair=None):
 i=4 if thumb else min(36,bisect.bisect_right(shots,t)-1)
 u=.44 if thumb else (t-shots[i])/(shots[i+1]-shots[i]);e=S(u)
 show(post,i not in [3,35]);show(test,9<=i<=28 and i not in [17,19,27]);show(fair,i not in [0,16,26,19]);show(booths[0],i not in [2,3,6,7,8,35] and not thumb)
 show(ride,i>=30 and i not in [33,35]);show(cart,True)
 show(dog,i in [1,9,15,17,27,29,36] or thumb)
 show(man,i in [2,3,4,7,9,17,23,31,32,33,34,35,36])
 show(bear,i in [0,19] or 9<=i<=28 and i not in [17,20,27])
 show(finger,i in [10,11,12,18,19,20,21,22,23,28])
 show(ball,i in [12,13,14,15,17,23,24,25,26,28,29,36] or thumb)
 show(lock,i<=17 or i==20);show(belt,i!=18)
 person(1.415,-.261,0,-.65,t=t);muc(-.816,-.333,1.23,t)
 cart.location=(-9.82,3.07,.005) if thumb else (-4,-1.809,.005)
 show(pennants,i!=36);show(booths[1],i!=36)
 for w in wheels:w.rotation_euler.y=0
 for j,pod in enumerate(pods):
  a=j*pi/4+(pi+.117*(t-shots[36]) if i>=33 else 0)
  pod.location=7.2*sin(a),0,9.6-7.2*cos(a)
 hub.rotation_euler.y=-a+7*pi/4
 door.rotation_euler.z=-1.45*(1-(e if i==32 else float(i>32)))
 a=q=0;slide=0;ball.rotation_euler.y=0
 if i in [0,16,26]:a=pi
 if i in [13,24]:a=.235*e
 if i in [14,25]:
  v=t-shots[i];a=.235+.262*v
  if v>1.17:a=.54154+.262*(v-1.17)+.619*(v-1.17)**2
  if i==25 and v>1.10:a=1.455+.643*(v-1.1)
  if i==14:slide=-.114*min(1,v/.468)**2
 if i==15:a=L(1.186,pi,e)
 if i==22:
  d=t-shots[22]-2.47
  q=radians(12*S(d,-.671,0) if d<=0 else 12-17*S(d,0,.541)+7*S(d,.541,1.087)-2*S(d,1.087,1.61))
 elif i<=16:q=a
 elif i in [24,25]:q=.023*sin(5*(t-shots[24]))
 if pair is not None:a,q=pair;show(test,True);show(bear,True);show(ball,q==0);show(lock,t==shots[13])
 x,z=rig(a,q,slide);tie.rotation_euler.y=q;tag.rotation_euler.y=q+.87
 focus=None
 def view(c,h,offset=(0,-1,.111),lens=43):
  nonlocal focus
  focus=[list(V(c)+V(offset).normalized()*h*lens/36),list(c),lens]
 def close():
  view((x,-.242,z-.108*cos(q)),.629,(-.224,-1,.334 if i==26 else -.142),63)
 if i in [0,16,26]:
  show(test,True);close()
 elif i==1:
  muc(0,0,.169,t,0,1,.056*abs(sin(t*9)))
  view((.04,.079,.184),1.067,(1,-.344,.067),58)
 elif i==2:
  person(-7,.539,.007,pi,t=t)
  view((-6.6,2.12,11.9-8.34*S(u,.36,1)),22.4-12.83*S(u,.37,1),(.354,-1,-.29),32)
 elif i in [3,35]:
  f=min(2.999,u*3);k=int(f);v=S(f-k,0,.74)
  person(-7,1.64-.32*(3-k-v),.173*(k+v),pi,t=t)
  for j,(A,B,F) in enumerate(legs):
   step=k-1 if j!=k%2 else L(max(-1,k-2),k,v)
   y=1+.32*step;foot=(duo[j]*.119,man.location.y-y,.072+.173*(step+1)-man.location.z+(.114*sin(v*pi) if j==k%2 else 0))
   F.location=foot;link(B,(foot[0],foot[1]-.071,.345),foot)
  view((-7,1.113+.37*u,.433+.29*u),1.842,(1,-.641,.218),46)
 elif i in [4,5,7]:
  person(-7,1.641,.519,0,thumb or i!=7,thumb or (i==4 and u<.725),t)
  if i==7:
   person(-7,1.641,.519,0,True,False,t);head.rotation_euler.x=-.431+.504*e
   for j,m in enumerate(eyes):m.location.z=-.063+.055*e
   view((-7,1.381,1.376),1.607,(.346,-1,.041),56)
  elif i==5:view((-7,-3.576,1.091),3.686,(0,1,.024),36)
  elif thumb:
   muc(-6.174,.951,-.19,t,.371);ball.location=(-6.28,.542,.032)
   view((-6.904,1.32,1.55),4.93,(.389,-1,-.031),36)
  else:view((-7,1.451,1.107),2.784,(.33,-1,.095),42)
 elif i in [6,8]:
  a0=(-2.97*(1-e) if i==6 else pi*S(u,.064,.827))
  cart.location.x=-5.36+.435*a0
  for w in wheels:w.rotation_euler.y=a0
  view((cart.location.x,-2.26,1.196 if i==6 else .49),4.38 if i==6 else 1.921,(.13,-1,.034),46)
 elif i==9:view((.269,0,.953),5.989,(.177,-1,.153),39)
 elif i in [10,20]:
  k=e if i==20 else 0;lock.location.x=.214*k
  finger.location=(.214*k,-.26,.273)
  view((0,-.194,.269),.329 if i==20 else .409,(.591,-1,.342),61)
 elif i in [11,21]:
  belt.scale.x=S(u,.124,.52)
  finger.location=(.106*(1-e),-.256,.117-.362*S(u,.45,.745))
  if i==21:bear.location.z+=.241*(1-S(u,.011,.396))
  view((0,-.212,.159),.521,(.239,-1,.061),63)
 elif i==23 and u<.31:
  show(dog,True);muc(-.866,-.74,.51,t,-.46);ball.location=(-.745,-.904,.032+.127*S(u,.164,.318));finger.rotation_euler.z=1.21;finger.rotation_euler.x=-.591;finger.location=ball.location+V((.02,-.013,.021+.099*(1-S(u,.011,.16))))
  view((-.727,-.94,.218),.971,(-.231,-1,.463),56)
 elif i in [12,23,28]:
  k=S(u,.32 if i==23 else .09,.718 if i==23 else .624) if i!=28 else 1-S(u,.32,.89)
  ball.location.z+=.171*(1-k);ball.location.x+=.119*(1-k)
  finger.location=ball.location+V((.023,-.023,.016+.266*(S(u,.625,1) if i!=28 else 1-S(u,.01,.312))))
  view((.014,-.21,.17),.722,(-.28,-1,.376),57)
 elif i in [13,24]:view((.169,0,.898),3.874,(.044,-1,.081),43)
 elif i in [14,25]:
  v=t-shots[i]
  if i==14 and v>.468:
   d=v-.468;aa=.235+.262*.468
   xx,zz=local(-.114,-.107,aa);x0=.8*sin(aa)+xx;z0=1.06-.8*cos(aa)+zz
   first=sqrt(2*(z0-.032)/9.81)
   h=max(.032,z0-4.905*d*d)
   for onset,dur in [(first,.236),(first+.236,.126)]:
    if onset<=d<=onset+dur:h=.032+4.905*(d-onset)*(onset+dur-d)
   ball.location=(x0-.571*d,-.331-.168*d,h);ball.rotation_euler.y=-16*d
  if v<.988:view((x-.071,-.287,z-.109),.765,(-.212,-1,.428),58)
  elif i==14:view((ball.location.x,-.492,.111),.643,(0,-1,.226),53)
  elif v<1.1:view((x,-.22,z-.115),.669,(0,-1,.381),58)
  else:view((.66,0,1.057),2.274,(.14,-1,.09),43)
 elif i==15:
  muc(-1.099,-.625,1.399,t,-.512);ball.location=(-.706-.059*e,-.645,.032)
  view((-1.076,-.522,.253),1.48,(.362,-1,.174),47)
 elif i==17:
  person(.529,-.478,0,t=t)
  muc(-1.111+.943*S(u,0,.694),-.578,1.317,t,-.68+.958*S(u,.49,.731))
  ball.location=(-.767+1.166*S(u,.012,.704),-.632,.032);ball.rotation_euler.y=ball.location.x*31
  view((-.762+.86*e,-.631,.305),2.153,(.038,-1,.271),42)
 elif i in [18,19]:
  if i==18:
   lift=.243*S(u,.23,.89);bear.location.z+=lift;bear.location.y-=.31*S(u,0,.41)
   view((0,bear.location.y,.185+lift),.663,(-.884,-1,.234),62)
  else:
   theta=2*pi*S(u,.066,.926);bear.location=(.138*sin(theta),0,2.41-.153*cos(theta))
   bear.rotation_euler.y=.062*sin(theta*2)
   view((0,0,2.513),1.038,(0,-1,-.226),56)
  finger.location=bear.location+V((0,0,.176))
 elif i==22:
  finger.location=(.143+.39*S(d,0,.17),-.193,.097)
  view((0,-.206,.151),.669,(.087,-1,.183),62)
 elif i==27:
  muc(0,0,.086,t,.38-.983*S(u,0,.387)+.987*S(u,.49,.835),1-S(u,.262,.418))
  view((0,-.081,.386),1.286,(.488,-1,.159),51)
 elif i==29:
  muc(-.967,-.561,1.12,t,-.286,S(u,.144,.344))
  ball.location=(.177-.928*S(u,0,.771),-.673,.032+.142*max(0,1-u*3)**2+.073*max(0,sin((u-.332)*pi/.192))*(u<.523)+.018*max(0,sin((u-.523)*pi/.122))*(u<.645))
  ball.rotation_euler.y=ball.location.x*31
  show(finger,u<.2);finger.location=(.196+.544*S(u,0,.181),-.694,.168)
  view((-.424-.375*e,-.6,.254),2.428,(.222,-1,.193),42)
 elif i==30:view((0,10,2.276),2.115,(.2,-1,.02),58)
 elif i==31:
  person(0,9.11+1.89*e,.28,pi,t=t,walk=sin(u*pi*6))
  view((0,10.421,1.182),4.535,(.314,-1,.119),39)
 elif i==32:
  person(0,11,.28,t=t);view((.427,10.03,1.061),2.884,(.151,-1,.27),55)
 elif i==33:
  person(-.424,10.831,14.68,t=t)
  view((-5.3,-1.27,3.52),18.87,(5.3,11.67,12.38),35)
 elif i==34:
  person(0,11,14.68,t=t);view((0,10.892,15.987),1.817,(.15,-1,.05),46)
 elif i==36:
  a=pi+.117*(t-shots[36]);person(7.2*sin(a),11,7.48-7.2*cos(a),t=t)
  muc(4.05,-5.55,.18,t,.014,.118);ball.location=(4.065,-5.84,.032);dog.scale.z=.641;dog.scale.y=1.21
  view((0,11,8.51),34.23,(.24,-1,-.217),30)
 if i==27 and u>.775:tail.rotation_euler=(0,0,0)
 if pair is not None:view((.075,0,1.057),4.331,(.086,-1,.025),42)
 return focus,i

cam=bpy.data.objects.new('Director',bpy.data.cameras.new('Portrait'));scene.collection.objects.link(cam);scene.camera=cam
cam.data.sensor_fit='VERTICAL';cam.data.sensor_height=36;cam.data.clip_start=.004
sun=bpy.data.objects.new('Sun',bpy.data.lights.new('Sun','SUN'));scene.collection.objects.link(sun);sun.data.energy=3;sun.rotation_euler=(.41,-.5,-.36)
dyn=[fair,booths[0],test,rotor,seat,ball,lock,bear,belt,finger,dog,dh,tail,*ear,cart,*wheels,ride,hub,*pods,door,man,body,head,mouth,smile,sweat,*eyes,*brows,*sum(legs,[]),*sum(arms,[]),booths[1],pennants,tie,tag,post]
def state(o):return list(o.location)+list(o.rotation_euler)+list(o.scale)
initial=[state(o) for o in objs]
def frame(t,thumb=False,pair=None):
 for o in dyn:
  a=initial[ix[o]];o.location=a[:3];o.rotation_euler=a[3:6];o.scale=a[6:]
 f,i=pose(t,thumb,pair)
 return [f,i,[[round(v,6) for v in state(o)] for o in dyn]]
frames=[frame(n/30) for n in range(scene.frame_end)]
checks=[frame(shots[13 if j==0 else 24],False,(a,q)) for a in (0,pi/2,pi) for j,q in enumerate((a,0))]
thumb=frame(.19,True)
pack=dict(items=items,meshes=meshes,initial=initial,dyn=[ix[o] for o in dyn],frames=frames,checks=checks,thumb=thumb)
(out/'scene.json').write_text(json.dumps(pack,separators=(',',':')))
print('Geometry',len(items),len(meshes),len(frames),flush=True)
if '--save' in sys.argv:
 for k,o in enumerate(dyn):
  for j,key in enumerate(['location','rotation_euler','scale']):
   vals=[a[2][k][3*j:3*j+3] for a in frames]
   if all(v==vals[0] for v in vals):setattr(o,key,vals[0]);continue
   for n,v in enumerate(vals):
    if n and n+1<len(vals) and v==vals[n-1]==vals[n+1]:continue
    setattr(o,key,v);o.keyframe_insert(key,frame=n+1)
 for n,((a,b,l),_,_) in enumerate(frames):
  cam.location=a;cam.rotation_euler=(V(b)-V(a)).to_track_quat('-Z','Y').to_euler();cam.data.lens=l
  for key in ['location','rotation_euler']:cam.keyframe_insert(key,frame=n+1)
  cam.data.keyframe_insert('lens',frame=n+1)
 scene.frame_set(1);bpy.ops.wm.save_as_mainfile(filepath=str((out/'fair.blend').resolve()),compress=True)
