"""Prepare a local Three.js library from a trusted Town Story Engine checkout."""
import json
import math
from pathlib import Path
import random
import shutil
import sys
import numpy as np

root = Path(__file__).resolve().parents[2]
src = Path(sys.argv[1]).resolve() if len(sys.argv)>1 else root.parent/'town-story-engine-main'
assets = src/'assets'
out = root/'out/town-library'
out.mkdir(parents=True, exist_ok=True)
def read(path):
    return json.loads(path.read_text('utf-8-sig'))
def save(name, data):
    (out/name).write_text(json.dumps(data, separators=(',',':'),allow_nan=False),'utf8')
def files(folder, suffix):
    return sorted(p.stem for p in (assets/folder).glob('*.'+suffix))

catalog = {'actors':{}, 'models':{}, 'faces':{}, 'sounds':files('sfx','wav'), 'fonts':files('fonts','ttf')}
for folder in ['avatars_classic','generated/faces','generated/faces_classic','sfx','fonts','anims']:
    shutil.copytree(assets/folder,out/folder,dirs_exist_ok=True)
for name in ['faces','faces_classic']:
    catalog['faces'][name] = files('generated/'+name,'png')
for path in sorted((assets/'avatars_classic').glob('*/avatar.json')):
    a = read(path)
    assert a['rig']=='R6'
    name = path.parent.name
    for item in [*a['parts'].values(),*a['accessories']]:
        if item['texture']:
            assert (path.parent/item['texture']).is_file(), name
    catalog['actors'][name] = dict(role=read(src/'avatars_classic'/f'{name}.json')['role'],
                                   height=a['height'], accessories=[v['name'] for v in a['accessories']])
for path in sorted((assets/'models').glob('*/model.json')):
    info=read(path)
    key=path.parent.name
    dest=out/'models'/key
    dest.mkdir(parents=True, exist_ok=True)
    for tex in path.parent.glob('*.png'):
        shutil.copy(tex,dest/tex.name)
    # Blender Z-up to Three Y-up. Preserve triangle winding and UVs.
    parts=[]
    with np.load(path.with_suffix('.npz'),allow_pickle=False) as arrays, (dest/'mesh.bin').open('wb') as f:
        for k in arrays.files:
            if not k.endswith('_v'): continue
            kind=k[:-2]
            idx=arrays[kind+'_f'].reshape(-1)
            points=arrays[k][idx][:,[0,2,1]].copy()
            points[:,2]*=-1
            part=dict(kind=kind,count=len(points))
            if kind+'_uv' in arrays:
                tex=next(t for t in info['textured'] if t['index']==int(kind[1:]))
                part.update(tex=tex['tex'],tint=tex['color'])
                attr=arrays[kind+'_uv'][idx]
            else:
                c=arrays[kind+'_c']
                attr=np.repeat(np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4),3,axis=0)
            np.column_stack((points,attr)).astype('<f4').tofile(f)
            parts.append(part)
    catalog['models'][key]=dict(name=info['name'],parts=parts,stats=info['stats'],size=info['size_studs'])
# Bake original Bounce poses offline. Only import the trusted project's motion modules.
sys.dont_write_bytecode=True
sys.path[:0]=[str(src/'bounce'/d) for d in ['core','moves']]
import anim,act,jump,fall,sit,walk,setinfo
catalog['sets']=setinfo.SETS
motions={}
R=np.array([[1,0,0],[0,0,1],[0,-1,0]])
actions=[act.point,act.wave,act.shock,act.nod,act.lift,act.slap,jump.jump,jump.hop,
         jump.tantrum_hops,jump.pop_up,fall.trip_fall,fall.fall_back,fall.hit_react,
         fall.collapse_sit,sit.sit,sit.attitude]
tasks = { 'bounce_'+fn.__name__:fn for fn in actions }
for pose in act.POSES:
    tasks['pose_'+pose] = lambda a,t,k=pose:act.pose(a,t,k)
for kind in ['scrub','headscrub','swat','draw','tantrum']:
    tasks['loop_'+kind] = lambda a,t,k=kind:act.loop(a,t,t+1.6,k) or t+1.6
for gait in walk.P['gaits']:
    tasks['travel_'+gait] = lambda a,t,k=gait:walk.walk(a,t,0,8,gait=k)
for key,fn in tasks.items():
    random.seed(36)
    a=anim.Actor('player')
    end=fn(a,0.12)
    seq=[]
    for i in range(math.ceil((end+.35)*30)+1):
        t=i/30
        state=a.world(t)
        frame={}
        for joint,e in state['eul'].items():
            matrix=R@np.array(anim.joint_matrix(joint,e))@R.T
            pos=[0,0,0]
            if joint=='Torso':
                yaw=state['yaw']
                c,s=math.cos(yaw),math.sin(yaw)
                matrix=np.array([[c,0,s],[0,1,0],[-s,0,c]])@matrix
                pos=list(R@state['loc'])
            frame[joint]=[round(float(x),5) for x in [*pos,*matrix.flat]]
        seq.append([a.face_at(t),frame])
    motions[key]=seq
save('bounce.json',motions)
import inspect
from unittest.mock import patch
import propinfo
sys.path.insert(0,str(src/'bounce/render'))
# Record the original builders' primitive calls without creating Blender objects.
with patch.dict(sys.modules,{'bpy':object(), 'sets':object(), 'bmesh':object()}):
    import proplib
class Record:
    def __init__(self):
        self.items=[]
    def __getattr__(self,kind):
        sig=inspect.signature(getattr(proplib.Kit,kind))
        def emit(*args,**kwargs):
            call=sig.bind(self,*args,**kwargs)
            call.apply_defaults()
            data=dict(call.arguments)
            del data['self']
            self.items.append(dict(kind=kind,**data))
        return emit
def slice_builder(k):
    k.items.append(dict(kind='slice',loc=[0,0,0],rot=[0,0,0],color='#f59e0b',rough=.6,emit=0))
    k.box((1,.18,.14),(0,.66,.07),'#d97706',bevel=.06)
    for x,y in [(-.15,.3),(.15,.25),(0,-.05),(.05,.45)]:
        k.cyl(.09,.03,(x,y,.1),'#b91c1c',bevel=0)
proplib.pizza_slice=slice_builder
catalog['props']={}
for name,builder in proplib.BUILDERS.items():
    k=Record()
    random.seed(36)
    (slice_builder if name=='pizza_slice' else builder)(k)
    catalog['props'][name]=dict(info=propinfo.PROPS.get(name,{}),items=k.items)
catalog['seats']=propinfo.SEATS
catalog['surfaces']=propinfo.SURFACES
catalog['clips']=list(read(assets/'anims/r6.json'))+list(motions)
save('catalog.json',catalog)
for k,v in catalog.items():print(k,len(v))
