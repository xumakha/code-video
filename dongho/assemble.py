import json,re
from pathlib import Path
p=Path('out/dongho')
root=Path('dongho')
if not (p/'edit.json').exists():
 (p/'edit.json').write_text(json.dumps(dict(map=[[0,0],[132,132]],cut=131.86,duration=132)))
 (p/'cues.json').write_text(json.dumps(dict(lines=[[a,a+b] for a,b in json.loads((p/'times.json').read_text())],cues=[])))
e=json.loads((p/'edit.json').read_text())
src='\n'.join((root/i).read_text(encoding='utf-8-sig') for i in ['head.txt','sets.js','story.js','end.js']).replace('duration:132','duration:'+str(e['duration']))
(root/'index.html').write_text(src,encoding='utf8')
(p/'check.mjs').write_text(src.split('<script type="module">')[1].split('</script>')[0],encoding='utf8')
samples=[.6,3.23,4.4,6.7,9,10.33,12.11,13.2,15,16.6,18,21.84,23.6,24.8,26.7,28,30.7,33.3,36.1,37.73,39.1,43,45.7,47.3,49,52.4,53.43,56,59.17,61.65,64.7,66.76,69.73,72,74,75.55,77.5,79.1,80.4,82.1,84,87,89.5,92.5,93.76,95.32,97.68,99.29,103.6,108.34,111.66,112.51,115.76,117.76,119.41,120.97,122.015,122.42,124.27,126.47,127.98,128.45,129.9,131.2]
(p/'samples.json').write_text(json.dumps(samples))
s=Path('lang101/qa.mjs').read_text(encoding='utf-8-sig').replace('lang101','dongho')
s=re.sub(r"for\(let t of thumb.*", "for(let t of thumb?['thumb']:"+str(samples)+"){",s)
s=s.replace('window.seekTo(+t||1)',"""{const M=window.editMap;let j=M.findIndex(e=>e[0]>t);let [a,b]=M[j-1]||[0,0],[c,d]=M[j]||[132,132];window.seekTo(j>0?b+(t-a)*(d-b)/(c-a):1)}""")
(root/'index.html').write_text(src.replace('const inverse=','window.editMap=map;const inverse='),encoding='utf8')
(root/'qa.mjs').write_text(s,encoding='utf8')

