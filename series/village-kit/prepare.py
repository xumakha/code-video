from pathlib import Path
import json,shutil,struct,sys
root=Path(__file__).resolve().parent/'kenney'
if not root.is_dir():root=Path.home()/'.code-video/assets/village'
out=Path('out/village-kit')
out.mkdir(parents=True,exist_ok=True)
index={}
for file in sorted(root.glob('*/*.glb')):
 data=file.read_bytes()
 assert data[:4]==b'glTF' and len(data)==struct.unpack_from('<I',data,8)[0]
 doc=json.loads(data[20:20+struct.unpack_from('<I',data,12)[0]])
 assert doc['meshes']
 for item in doc.get('images',[])+doc.get('buffers',[]):
  uri=item.get('uri','')
  if uri and not uri.startswith('data:'):
   assert (file.parent/uri).exists(),(file,uri)
 key=file.relative_to(root).as_posix()[:-4]
 index[key]=len(data)
 if len(sys.argv)==1 or key in sys.argv[1:]:
  dest=out/(key+'.glb')
  dest.parent.mkdir(exist_ok=True)
  if (file.parent/'Textures').exists() and not (dest.parent/'Textures').exists():shutil.copytree(file.parent/'Textures',dest.parent/'Textures')
  if not dest.exists() or dest.stat().st_size!=len(data):shutil.copyfile(file,dest)
assert index
(out/'catalog.json').write_text(json.dumps(index,indent=2))
print(len(index),sum(index.values()))
