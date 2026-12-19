from pathlib import Path
p=Path('lang101/index.html')
s=p.read_text(encoding='utf-8-sig')
def rep(a,b):
 global s
 assert a in s,a
 s=s.replace(a,b)
rep('35,98','67,176')
rep('0,.765,63','0,.864,37')
rep('shot(9.09,3.17','shot(6.5,3.28')
rep('5.18,1.89),-.74','5.18,1.89),-.57')
rep('4.29,9)','4.29,6.5)')
rep('5.29),2.6','5.29),.31')
rep('go(26,28.55,-3.9,.27)+.87*fall-.52*up','go(26,28.55,-3.9,-.86)+.32*fall+1.16*up')
rep('go(28.52,29.4,1.32,.69),1.82,go(28.52,29.8,4.2,3.41),-.15','go(28.52,29.4,1.32,.82),2.65,go(28.52,29.8,5.2,4.6),-.63')
rep('h.root.rotation.x=1.39','h.root.rotation.x=1.48')
rep('t<30.5?.85','t<30.5?1.17')
rep('shot(.39,2.43,.04,go(17,19.7,2.87,4.5),-.53,.07)','shot(.39,2.43,.04,go(17,19.7,2.87,4.5),.24,.07)')
rep('else if(t<19.75)',"else if(t>18.66&&t<19.75)shot(9.9,3.76,0,6.45,-pi/2,0,22);else if(t<19.75)")
rep('3.59,2.47),pi-.42','3.59,2.47),pi+.64')
rep('if(t>=69.88','if(t>=72.23&&t<76.88)tripod.visible=false;\n if(t>=69.88')
rep('4.86,4.07','4.86,4.07')
rep("H*.802","H*.886")
rep('let n=','let n=') if 'let n=' in s else None
rep("a.arms[0].rotation.x=-.69*q(98.55,100)","a.arms[0].rotation.x=-.42*q(98.55,100)")
rep("-.98*q(98.22,99.71)","-1.8*q(98.22,99.71)")
rep("m.arms[1].rotation.z=.22+.66*q(38.53,39.31);","""m.arms[1].rotation.z=.12+.11*q(38.53,39.31);
  if(t>=38.53){m.arms[1].rotation.x=-1.34*q(38.53,39.48);m.arms[1].rotation.z=-.13*q(38.53,39.48)}
  if(t>31.32&&t<34.7){let a=q(31.32,33)-q(33.58,34.7);m.arms[1].rotation.set(-2.05*a,0,.51*a);m.root.position.x+=.31*a}""")
rep('shot(-.41,1.91,2.24,1.95,.12,.3)','shot(-.27,1.89,2.25,1.43,-.3,.42)')
rep("for(let j=0;j<3;j++){\n let chain", "for(let j=0;j<(z===-24?1:3);j++){\n let chain")
rep("let chain=group(p,0,0,z+5+j*8)","let chain=group(p,0,0,z+(z===-24?3:5)+j*8)")
rep('plane.visible','plane.visible') if 'plane.visible' in s else None
rep('a.head.rotation.x=turn*Math.atan2(y+.43,8-z)','a.head.rotation.x=turn*Math.atan2(y+.43,8-z)')
rep('-.93*q(79,80)','-1.34*q(79,80)')
rep('-1.23*q(79.14,80)','-.55*q(79.14,80)')
rep('-.066','-.066') if '-.066' in s else None
rep('m.head.rotation.x=.27','m.head.rotation.x=.21')
rep('2.87,4.5','2.87,4.5')
p.write_text(s,encoding='utf8')
