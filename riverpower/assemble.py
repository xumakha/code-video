from pathlib import Path
d=Path("riverpower")
p=Path("AGENTS.md")
a=p.read_text("utf-8-sig").replace("B?n ?? ph?t minh ra","Bạn đã phát minh ra").replace("(b?n)","(bạn)").replace("Tu?n Anh","Tuấn Anh")
p.write_text(a,"utf8")
def read(f):return Path(f).read_text("utf-8-sig")
s=read("hydro/index.html").replace("hydro","riverpower")
rig=read("escalator/base.txt")
rig=rig[rig.index("const pt="):rig.index("const disc=")]+rig[rig.index("function arc3"):rig.index("function dial")]+"""const edge=white,amber=yellow,orange=brick,duo=sides,lemon=yellow,oak=wood,walnut=wood,night=ink;
"""+rig[rig.index("const people="):]
s=s[:s.index("function update(t)")]+rig+read("riverpower/experiment.js")+"\n"+s[s.index("function update(t)"):]
s=s[:s.index(" const i=thumb")]+""" const j=thumb?34:min(34,shots.findLastIndex(x=>x<=t)),u=thumb?.5:(t-shots[j])/(shots[j+1]-shots[j]),e=(a=0,b=1)=>S(a,b,u)
 const i=[0,3,3,3,0,6,6,6,6,6,1,1,1,1,1,1,6,6,6,6,6,7,7,8,9,10,11,12,14,15,16,19,20,20,28][j]
"""+s[s.index(" const indoor="):]
s=s.replace('i===19||i===20','i===19||i===20').replace('i===20&&k<=u*16','i===20&&k<=u*11').replace('i===3&&k<=1','i===3&&k<=1').replace('spill.visible=i>=26','spill.visible=false')
s=s[:s.index(" view(pos,target,mm,span);draw()")]+read('riverpower/direction.js')+"""
 view(pos,target,mm,span);draw()
"""+s[s.index(' const shade='):]
s=s[:s.index(' if(thumb){text')]+"""
 if(thumb){text('ĐIỆN TỪ',521,103,'#fff',727);text('DÒNG SÔNG?',649,98,'#ffcb37',743)}
 else{
 if(j===16||j===17)tag(j===16?'LẦN 1':'LẦN 2 • CÙNG LƯỢNG NƯỚC')
 if(j===25){
 tag('CHÊNH LỆCH MỰC NƯỚC')
 const [x,y]=project(-2.11,4.78,.62),[,yy]=project(-2.11,.13,.62)
 g.save();g.strokeStyle='#ffd94b';g.lineWidth=.006*H;g.beginPath();g.moveTo(x,y);g.lineTo(x,yy)
 for(let a of [y,yy]){g.moveTo(x-H*.022,a);g.lineTo(x+H*.022,a)}g.stroke();g.restore()}
 if(j===28&&u>.42)tag('TUA-BIN')
 if(j===30&&u>.3)tag('MÁY PHÁT ĐIỆN')
 if(j===34)tag('ĐẬP THỦY ĐIỆN')
 captions(t)}
}
st.start(update)
</script></body></html>"""
s=s.replace("if(s===1&&x<9.4&&z>4&&z<16)continue","if((s===1&&x<9.4&&z>4&&z<16)||(s===-1&&x>-6.5&&z>5.2&&z<12.2))continue")
(d/'index.html').write_text(s,'utf8')

