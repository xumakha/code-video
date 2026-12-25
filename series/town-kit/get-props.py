"""Fetch the local Town Kit props. Run from repo root with Python + requests."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import json,requests,re,time,hashlib
from urllib.parse import quote
root=Path(__file__).resolve().parent/'local-props'
root.mkdir(parents=True,exist_ok=True)
rev='3694c6879e487c108f55677be7dd2ca75b07cc3b'
packs={
 'city-suburban':' '.join('building-type-'+c for c in 'abcdefghijklmno')+' tree-large planter fence-low',
 'city-commercial':'building-a building-c building-f building-h building-j building-skyscraper-a building-skyscraper-d',
 'furniture':'''bathroomSink bathroomSinkSquare bathtub shower toilet bathroomMirror washer dryer
 bedBunk bedDouble bedSingle lampRoundTable lampRoundFloor loungeSofa loungeChair televisionModern televisionVintage radio
 kitchenFridge kitchenFridgeLarge kitchenSink kitchenStove kitchenBlender kitchenMicrowave kitchenCoffeeMachine kitchenCabinet
 desk laptop chairDesk computerScreen computerKeyboard computerMouse chair books bookcaseOpen sideTable table tableRound tableCoffee
 cardboardBoxOpen cardboardBoxClosed trashcan pottedPlant ceilingFan bench bear rugRectangle''',
 'mini-market':'cash-register display-bread display-fruit freezer freezers-standing shelf-bags shelf-boxes shopping-basket shopping-cart',
 'survival':'bucket tool-axe tool-hammer tool-hoe tool-pickaxe tool-shovel workbench tent campfire-pit fish bottle barrel chest resource-planks resource-stone tree-log',
 'car':'delivery firetruck garbage-truck police race sedan-sports sedan taxi tractor tractor-shovel truck van suv',
 'food':'''apple banana bread broccoli burger-cheese cake-birthday carrot cabbage cheese coconut egg fish grapes hot-dog rice-ball salad sandwich pumpkin
 bowl-soup bowl plate cup-tea can bottle-ketchup cooking-knife cooking-spoon frying-pan pot cutting-board chopstick chocolate fries carton''',
 'factory':'cog-a conveyor conveyor-long-sides crane lever-single machine machine-connection-pipe button-floor-round pipe-glass-large-bend',
 'nature':'canoe cactus_short campfire_logs bridge_wood rock_largeA tree_oak tree_palm',
}
poly={'faucet':'cSdeSixvkMt','kitchen-tap':'cW3fnGvJu2G','basin-tap':'fMsbxbVj-sK','balloon':'d1gDDhM7pTf','balloons':'eRag_AC3KiS','balloon-alt':'9x7F2FaiIHl','hot-air-balloon':'7Fej0Jd3_Di','wrench':'POJHQLnLvB','saw':'rbZHkFchEk','mallet':'OwK7SlAysq','ladder':'p1RR8Ls9EH','toolbox':'3ImQcIK0Gp','crowbar':'MkTjC7C7bN','sledgehammer':'yfAhQ8PECT','pipes':'GB6AFkoiZb'}
poly.update(dict(bike='19VoUuA2pcN',motorbike='j20srJUjpB',phone='k2kgBepoMU',smartphone='4DRZmTs3jq',backpack='vF7TuXCPDH',bag='Wq1JPPqHZS',ricecooker='b1UsSWf1sy',chicken='ineV9pU5VL',market='0TsHLxX6CB',stalls='fmHUuX9AS3',book='JjaLifEZON',crops='Ro6K0Yg7mx',barn='q1N3xn2SpC',silo='5GhLrv5Ce3',farm='nELNHkk0Uh',gold='O8IbRMytLf',moneybag='vFFblhnHtb',coin='7IrL01B97W',clock='y5f363OS9C',timer='wZOaCBBiJ9',telescope='RjyTCQvA8b'))
poly.update(dict(cottage='YDGLLT0emC',house='roqiHdrpgc',townhouse='imVkxz7oZD',villa='RSwoYSLblu',shed='HTx7PZt6Zm',cabin='oJJIRwv6Bo',shop='sDQJBImZuw',countryhouse='L7h0SjZX2K',well='QlqncKYxXb',bamboo='xBPj13w3JQ',bamboogrove='FUgtfvqgMx',palm='A6cKJYFsIb',flowers='NBUxHir6FJ',hedge='U1ymDy8tbY',lilypad='TI6ukUlsLh',fountain='WHc7dwttlk',waterTower='tMK8bhapAK',waterTank='XVB8vUbnZb',powerline='TYK3rPu7E5',antenna='Fbdg52kqJ6',fence='e02PFKKhbr',bench='jLxjFxFRpw',lamp='nFwrlcLvM5',lantern='3jzk3YShv1',schooldesk='6PbVkqPzEU'))
poly.update(dict(schoolbus='2_1dZHNPJqJ',rabbit='irZjWFARyl',cap='aaC5GgcWEhM',cell='MYa3uWdwPU',solar='ah89Y79JdT',dam='R17ff2k5aE',ambulance='8NOFImgkI5N',footbridge='j4KsIuJYnq',bus2='8xacyNqdJ3t'))
poly.update(dict(goldbar='hUGdwBznGN',drapes='kkeII96j9N',gem='kbgiCMzdxg',ingots='3jRhAgbc6t',onion='AGppEeLlph',spot='Thhuwj9HCg',stage='dGRAisemWy',tissues='dS4MQQH5EM'))
poly.update({"cinema":"dld8Okgvz4V","cinemaB":"c-5balfj4bu","cinemaC":"cbks0DZ25y3","coffeeShop":"FDG8rFhvv7","cafeB":"3UkBPfkJwu6","popcorn":"3wfnERy7Ylh","popcart":"1T9untmohmj","cat":"qKICY6xla2","frappe":"ZvYPiZeN0V","printer":"77K2TCL5Lz","bookstack":"dxt7dETAy9","stand":"DGIM5HGISb","filmcam":"3-paG1j-iYS","booth":"4NizXJZsuO2"})
poly.update(dict(cupwin='fLy8KmmD1t',vhs='8vBswoRHx8o',vcr='aKbbEPJanoJ',dslr='0nfSsetwy0Z',glove='35PCBHLrd4',boxingring='52-2oyc8wzE'))
def fetch(url):
 for attempt in range(3):
  try:
   res=requests.get(url,timeout=24)
   res.raise_for_status()
   return res.content
  except requests.RequestException:
   if attempt==2 or res_status(locals().get('res'))==404:raise
   time.sleep(1+attempt)
def res_status(r):return getattr(r,'status_code',None)
def save(path,data):
 path.parent.mkdir(parents=True,exist_ok=True)
 tmp=path.with_suffix(path.suffix+'.part')
 tmp.write_bytes(data)
 tmp.replace(path)
def get(task):
 group,name=task
 path=root/group/(name+'.glb')
 try:
  if group=='poly':
   url='https://poly.pizza/m/'+poly[name]
   meta=path.with_suffix('.json')
   if not meta.exists():
    html=fetch(url).decode()
    model=json.JSONDecoder().raw_decode(html.split('window.__SERVER_APP_STATE__ =')[1].strip())[0]['initialData']['model']
    assert model['PublicID']==poly[name] and model['Licence'] in ('CC0 1.0','CC-BY 3.0')
    save(meta,json.dumps(dict(title=model['Title'],author=model['Creator']['Username'],license=model['Licence'],source=url,download='https://static.poly.pizza/'+model['ResourceID']+'.glb')).encode())
   item=json.loads(meta.read_bytes())
  else:
   base=f'https://cdn.jsdelivr.net/gh/shorepine/kenney@{rev}/3d/{group}/'
   item=dict(title=name,author='Kenney',license='CC0 1.0',source=f'https://github.com/shorepine/kenney/tree/{rev}/3d/{group}',download=base+name+'.glb')
  b=path.read_bytes() if path.exists() else fetch(item['download'])
  assert b[:4]==b'glTF' and int.from_bytes(b[8:12],'little')==len(b)
  gltf=json.loads(b[20:20+int.from_bytes(b[12:16],'little')])
  assert not any('uri' in v for v in gltf['buffers'])
  for tex in gltf.get('images',[]):
   if 'uri' not in tex:continue
   ref=tex['uri']
   assert group!='poly' and re.fullmatch(r'[A-Za-z0-9_ /-]+\.png',ref) and not ref.startswith('/')
   target=path.parent/ref
   with lock:
    if not target.exists():
     data=fetch(base+quote(ref))
     assert data.startswith(b'\x89PNG')
     save(target,data)
  if not path.exists():save(path,b)
  item.update(file=path.relative_to(root).as_posix(),sha256=hashlib.sha256(b).hexdigest())
  return group+'/'+name,item
 except Exception as e:print('FAIL',group,name,str(e)[:120],flush=True)
if __name__=='__main__':
 from threading import Lock
 lock=Lock()
 tasks=[('poly',k) for k in poly]+[(g,n) for g,ns in packs.items() for n in ns.split()]
 with ThreadPoolExecutor(6) as pool:items=dict(x for x in pool.map(get,tasks) if x)
 save(root/'catalog.json',json.dumps(items,ensure_ascii=False,indent=1).encode())
 print(len(items),'of',len(tasks))
 if len(items)!=len(tasks):raise SystemExit(1)
