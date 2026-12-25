from pathlib import Path
import json
exec(open('episodes/clockstudio/frames.py',encoding='utf-8-sig').read().split('def snap')[0])
folder=Path('series/village-kit')
r=json.loads(rpc('tools/call',name='search_asset',arguments=dict(studio_id=sid,scope="user",assetType="Model",query=""))['content'][0]['text'])
print('inventory',r.get('resultCount'),flush=True)
s=(folder/'library.lua').read_text(encoding='utf-8-sig')
data={}
for i in range(1,100):
 chunk=lu(s+f'\nreturn "@"..string.sub(blob,{(i-1)*7800+1},{i*7800})')
 if not chunk.startswith('@'):raise Exception(chunk[:400])
 if i==1:out=''
 out+=chunk[1:]
 if len(chunk.encode())<7801:break
data=json.loads(out)
print(len(data),len(out))
(folder/'parts.json').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')),encoding='utf8')
p.kill()
