"""Read geometry and shot metadata only. Scripts from the place are never run."""
from pathlib import Path
import json
import sys
import xml.etree.ElementTree as ET

source = Path(sys.argv[1]) if len(sys.argv)>1 else Path.home()/'Downloads/Lang_An_Binh.rbxlx'
root = ET.parse(source).find(".//Item[@class='Workspace']/Item[@class='Model']")
out = Path(__file__).resolve().parents[3]/'out/an-phu'
out.mkdir(exist_ok=True, parents=True)
def prop(el,k):
    return el.find("Properties/*[@name='"+k+"']")
def text(el,k,default=''):
    v=prop(el,k)
    return v.text if v is not None else default
def arr(el,k):
    return [float(n.text) for n in prop(el,k)]
def name(el):
    return text(el,'Name')

parts=[]
shots=[]
actors=[]
for group in root.findall('Item'):
    district=name(group)
    if district=='00_Camera':
        for folder in group.findall('Item'):
            row={name(el):arr(el,'CFrame')[:3] if el.get('class')=='Part' else float(text(el,'Value')) for el in folder.findall('Item')}
            shots.append(dict(id=name(folder)[:2],label=name(folder).strip(),**row))
        continue
    if district=='16_DienVien':
        for npc in group.findall('Item'):
            boots=[arr(el,'CFrame') for el in npc.findall('Item') if name(el)=='Quan']
            if len(boots)==2:
                actors.append([(a+b)*.5 for a,b in zip(*boots)][:3])
        continue
    for el in group.iter('Item'):
        if el.get('class')!='Part' or float(text(el,'Transparency','0'))>=1:continue
        cf=arr(el,'CFrame')
        size=arr(el,'size')
        data=[int(text(el,'shape')),int(text(el,'Color3uint8'))&0xffffff,cf,size,int(text(el,'Material')),text(el,'CastShadow','true')=='true']
        label=el.find(".//Item[@class='TextLabel']")
        if label is not None:
            data.append([text(label,'Text'),arr(label,'TextColor3')])
        parts.append(data)
assert len(shots)==45 and len(actors)==15 and len(parts)>7000
(out/'an-binh.json').write_text(json.dumps(dict(shots=shots,parts=parts,actors=actors),ensure_ascii=False,separators=(',',':')),encoding='utf8')
print(len(parts),'parts,',len(shots),'shots,',len(actors),'actors')
