from pathlib import Path
import json,re
root=Path('milo');p=Path('out/milo')
s='\n'.join((root/f).read_text(encoding='utf-8-sig') for f in ['parts.txt','milo.js','home.js','phone.js','plot.js']).replace("loadAsync('/dongho/","loadAsync('/milo/")
(root/'index.html').write_text(s,encoding='utf8')
(p/'check.mjs').write_text(s.split('<script type="module">')[1].split('</script>')[0],encoding='utf8')
samples=[.2,2.55,4.52,5.5,6.59,8.6,10.52,12.92,15.1,18,20.67,22.22,23.8,25.13,26.53,27.74,30.47,31.67,32.53,35.62,36.84,38.47,40.28,42.36,45,47.14,48.45,50.14,51.77,53.31,54.68,57.32,58.77,60.82,62.34,64.69,66.43,67.13,69.5,73.55,75.63,78.78,81.74,84.35,86.45,87.74,89.89,91,92.89,94.57,96.13,97.77,98.83,99.92,100.81,102.73,104.36,105.92,107,108,109.5,111.48,112.33,112.97]
(p/'samples.json').write_text(json.dumps(samples))
s=Path('lang101/qa.mjs').read_text(encoding='utf-8-sig').replace('lang101','milo')
s=re.sub(r"for\(let t of thumb.*", "for(let t of thumb?['thumb']:"+str(samples)+"){",s)
(root/'qa.mjs').write_text(s,encoding='utf8')
(root/'sheet.py').write_text(Path('dongho/sheet.py').read_text(encoding='utf-8-sig').replace('dongho','milo'),encoding='utf8')

