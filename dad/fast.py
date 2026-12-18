from pathlib import Path
p=Path("out/dad-fast")
p.mkdir(exist_ok=True)
for name in ["schedule.py","music.py","scene.py","index.html","export.mjs","verify.py","preview.mjs"]:
 s=Path("dad",name).read_text(encoding="utf-8-sig")
 s=s.replace("dad/timing.json","dad-fast/timing.json").replace("dad/index.html","dad-fast/index.html").replace("out/dad","out/dad-fast").replace("'dad-fast/","'out/dad-fast/").replace("'/dad-fast/","'/out/dad-fast/").replace("from '../core","from '../../core")
 if name=="schedule.py":
  s=s.replace(" speed=1"," speed=1.25").replace("src=p/","src=Path('out/dad')/").replace("else p/f","else Path('out/dad')/f")
  s=s[:s.index(" t+=d+")]+""" t+=d+{3:.34,5:.38,6:.42,8:.31,11:.24,13:.32,14:.38,16:.33,17:.43,18:.91,19:.6,20:1.58,21:.26,22:.79,24:.36,25:1.12,27:.35,28:.64,29:.34,30:.37,31:3.06}.get(i,.22)
"""+s[s.index("for i,e in enumerate(events):"):]
  s=s[:s.index(" dt=extra")]+s[s.index(" clips[i]="):]
  s=s.replace("+4.32","+3.06").replace("at(5)-.52","at(5)-.16").replace("at(6)-.45","at(6)-.12").replace("at(14)-.58","at(14)-.18").replace("at(26)-.54","at(26)-.14").replace("at(29)-.59","at(29)-.19")
 if name=="scene.py":
  s=s.replace("assert N-contacts[2][0]>=75","assert N-contacts[2][0]>=60 and N-30*events[-1]['end']>=75").replace("hold+.918","hold+.77").replace("0,1.174","0,.743").replace(".08,4.96",".08,3.93")
 if name=="music.py":s=s.replace("end(22)+.386","end(22)+.111").replace("end(18)+.269","end(18)+.095")
 if name=="export.mjs":
  s=s.replace("buc-tuong-cua-bo.mp4","buc-tuong-cua-bo-nhanh.mp4")
  s=s[:s.index("for(const [src,ext]")]+"""fs.copyFileSync(out+'buc-tuong-cua-bo.srt',videoPath('buc-tuong-cua-bo-nhanh.srt'))
"""+s[s.index("console.log('Encoded"):]
 if name=="verify.py":
  s=s.replace("buc-tuong-cua-bo.mp4","buc-tuong-cua-bo-nhanh.mp4").replace("f.with_suffix('.txt')","d/'buc-tuong-cua-bo.txt'").replace("f.with_suffix('.png')","d/'buc-tuong-cua-bo.png'").replace('4.28<=','3.03<=').replace('<=4.37','<=3.09')
 (p/name).write_text(s,encoding="utf8")

