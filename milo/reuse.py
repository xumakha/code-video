from pathlib import Path
import re,shutil,json
root=Path('milo')
a=Path('dongho/head.txt').read_text(encoding='utf-8-sig')
b=Path('dongho/sets.js').read_text(encoding='utf-8-sig')
for file in ('sofa.glb','potted-plant.glb'):
 shutil.copyfile(Path('D:/assets/generated/inventor-toy-v1')/file,root/file)
a=a.replace('Chiếc đồng hồ đếm ngược','Milo').replace('dongho','milo').replace('duration:132','duration:113').replace('{cues,lines}','{cues,lines,barks}').replace('P?72:54','P?74:54')
a=a[:a.index('function plaza')]+a[a.index('function shot'):]
a=a.replace("const dial=watch(arms[1]),hands","const hands").replace("scale,dial,hands","scale,hands")
a=a.replace('0x317ed3','0xfff8e9').replace('0xffedc2','0xff90af').replace('0x261d2a','0x151323').replace('0x141225','0x582c1c').replace('0x654135','0x1a1a27').replace('0x133647','0xfff5ef').replace('0x084955','0xe76086').replace('0x975a32','0xffb8c5').replace('0x225d9a','0xd4e2e8').replace('0x254c88','0xd2d8ea').replace('0xa3d9ff','0xe0e4f5')
a=a.replace('if(dad){for(let s','''if(mom){b(head,hm,0,-.125,-.573,1.411,1.82,.49,.212)
 for(let k of [-1,1]){b(head,hm,k*.62,-.26,-.04,.234,1.56,.771,.115).rotation.z=.12*k;oval(head,0xffb454,k*.645,-.13,.36,.061,.071,.066)}}
 if(dad){b(body,0x164599,0,.719,.418,.212,.872,.043,.032);b(body,0x2667be,0,1.12,.447,.208,.222,.054,.02).rotation.z=.78;b(body,0x164599,0,.29,.419,.162,.162,.041).rotation.z=.785;
 for(let s''')
a=a.replace("a.rotation.set(0,0,0);a.scale","a.rotation.set(0,0,0,'XYZ');a.scale")
a=a.replace('const h=group(p,x,0,z);','const h=group(p,x,0,z);').replace('0x38648e','windowMat')
a+=b[:b.index('function watch')]+b[b.index('function fingers'):b.index('const outside=')]+b[b.index('function disk'):b.index('disk(clock')]+b[b.index('const loc='):b.index('function closeDial')]+b[b.index('function sit'):b.index('function raise')]+'\nfunction arc(k){return 4*k*(1-k)}\n'
a=a.replace('new T.Fog(0xcbe3ea,67,176)','new T.Fog(0xcbe3ea,14,49)')
(root/'parts.txt').write_text(a,encoding='utf8')
p=Path('out/milo')
if not (p/'cues.json').exists():
 (p/'cues.json').write_text(json.dumps(dict(cues=[],lines=[[a,a+b] for a,b in json.loads((p/'times.json').read_text())],barks=[0]*3390)))
s=Path('dongho/export.mjs').read_text(encoding='utf-8-sig').replace('dongho','milo').replace('dong-ho-dem-nguoc','milo').replace('Dong-ho-dem-nguoc','Milo').replace('3531','3390').replace('117.7','113')
(root/'export.mjs').write_text(s,encoding='utf8')
