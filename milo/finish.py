from pathlib import Path
def edit(name,*pairs):
 p=Path('milo')/name
 s=p.read_text(encoding='utf-8-sig')
 for a,b in pairs:
  assert a in s,a
  s=s.replace(a,b)
 p.write_text(s,encoding='utf8')
edit('phone.js',
 ('4.69,1.138,.231','4.69,1.918,.226'),
 ('-3.47+1.416*lunge','-3.47+1.724*lunge'),
 ('1.32+.126*lunge+.44*away','1.32-.219*lunge+.414*away'),
 ('if(t<3.61){frontStreet();onFace','if(t<3.61){frontStreet();dog.root.visible=false;onFace'),
 ('if(t<5.88){living.visible=false;','if(t<5.88){furniture.visible=false;'),
 ('if(t<7.41){living.visible=false;','if(t<7.41){furniture.visible=false;'),
 ('if(t<9.71){living.visible=false;m.root.visible=false;windowShot([-.59,2.086,2.51],4.76)','if(t<9.71){living.visible=false;m.root.visible=false;windowShot([-1.123,2.086,2.51],5.53)'),
 ('frontStreet();h.root.visible','frontStreet();h.root.visible') if False else ('living.visible=true;back();h.root.visible=m.root.visible=food.visible=false;focus(dog.skull','living.visible=true;houseFront.visible=exterior.visible=t>=33.75;h.root.visible=m.root.visible=food.visible=false;focus(dog.skull'),
 ('t>=33.75','false'))
edit('plot.js',
 ('if(t>95){table.visible=false;food.visible=false}', 'if(t>95){table.visible=false;food.visible=false;tv.visible=false}'),
 ('t>=66&&t<72.8','t>=66&&t<72.8'),
 ('living.visible=false;h.head.visible=false;shot(-.597,2.419,-.433,go(57.88,60.12,2.672,1.523),pi-.67,.37)','furniture.visible=false;h.head.visible=false;aim(h,1,latchPoint().add(new V(-.376,-.37,-.053)),q(57.89,58.34));shot(-.623,2.443,-.433,go(57.88,60.12,2.316,1.357),pi-.864,.353)'),
 ('living.visible=false;h.head.visible=m.head.visible=false;shot(-.495,2.414,-.555,1.91,pi+.25,.56)','furniture.visible=false;h.head.visible=m.head.visible=false;shot(-.544,2.416,-.555,1.766,pi+.047,.856)'),
 ('-1.46','-1.46') if False else ("h.body.position.y-=.449*pat;h.body.rotation.x=.108*pat","h.body.position.y-=.349*pat;h.body.rotation.x=.076*pat"),
 ("h.head.rotation.x=.114+.456*pat","h.head.rotation.x=.114+.206*pat"),
 ("aim(h,1,loc(dog.skull,0,.498","aim(h,1,loc(dog.skull,0,.518"),
 ("-.127,.207","-.371,.248"),
 ("loc(m.body,0,.354,.982).lerp(new V(.781,.036,-1.631)","loc(m.body,0,.483,1.37).lerp(new V(.638,.036,-1.344)"),
 ("new V(.067,.172,j?.397:-.397)","new V(.214,.121,j?.552:-.552)"),
 ("4.14-2.379*walk","4.14-2.379*walk"),
 ("else if(t<97.74){back();shot(m.root.position.x-.411,2.116,m.root.position.z+.208,go(95,97.74,4.8,3.89),-.426,.111)}","else if(t<97.74){back();shot(m.root.position.x-.596,1.995,m.root.position.z+.334,go(95,97.74,4.5,3.62),-.918,.193)}"),
 ("else if(t<99.49){back();shot(.59,.818,-1.694,3.627,.234,.212)}","else if(t<99.49){back();shot(.647,.907,-1.467,3.306,-.13,.46)}"),
 ("else if(t<108.38){back();h.root.visible=false;view([-4.86,1.78,-.549],[1.699,2.201,-1.62],24.5)}","else if(t<108.38){h.root.visible=false;view([-4.618,2.07,-.765],[1.722,2.215,-1.853],26.75)}"),
 ("else if(t<111.81){back();onFace(m,go(108.38,111.81,2.78,1.651),-1.218,.123)}","else if(t<111.81){onFace(m,go(108.38,111.81,2.78,1.651),-1.418,.07)}"),
 ("else {back();focus(dog.skull,go(111.81,112.78,1.94,1.571),.289,.02)}","else {m.root.visible=false;onFace(h,2.43,.038,.157);focus(dog.skull,go(111.81,112.78,2.04,1.739),1.049,.103)}"),
 ("-.97*guard","-.251*guard"),
 ("-.38*guard","+.268*guard"),
 ("1.15);shot(.034","1.115);shot(.034"))
edit('home.js',('for(let k=0;k<13;k++)b(living','for(let k=0;k<13;k++)b(living'))

