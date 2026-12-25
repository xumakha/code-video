import subprocess,json,zipfile,concurrent.futures,re
from pathlib import Path
root=Path.home()/'.code-video/assets/village'
d=Path('out/village-kit')
def fetch(pack):
 url='https://kenney.nl/assets/'+pack
 def get(path,*args):return subprocess.check_output(['curl.exe','-fsSL','--max-time','70','-A','Mozilla/5.0','-e',url,path,*args])
 z=d/(pack+'.zip')
 try:
  if not z.exists():
   link=json.loads(get('https://kenney.nl/download-link/'+('assets/'+pack).encode().hex()))['url']
   assert link.startswith('https://kenney.nl/')
   get(link,'-o',str(z))
  with zipfile.ZipFile(z) as a:
   license=next(a.read(f) for f in a.namelist() if f.lower().endswith('license.txt'))
   assert b'CC0' in license or b'Creative Commons Zero' in license
   dest=root/pack;dest.mkdir(parents=True,exist_ok=True)
   (dest/'License.txt').write_bytes(license)
   (dest/'source.txt').write_text(url)
   for f in a.namelist():
    if f.lower().endswith(('.glb','.gltf','.bin','.png')) and ('glb format/' in f.lower() or 'gltf' in f.lower() or f.lower().endswith('.glb')):
     target=dest/('Textures' if '/textures/' in f.lower() else '')/Path(f).name
     target.parent.mkdir(exist_ok=True)
     target.write_bytes(a.read(f))
   print(pack,len(list(dest.glob('*.gl*'))),flush=True)
 except Exception as ex:print(pack,str(ex)[:90])
with concurrent.futures.ThreadPoolExecutor(4) as pool:list(pool.map(fetch,'nature-kit city-kit-suburban city-kit-roads city-kit-commercial car-kit food-kit'.split()))
