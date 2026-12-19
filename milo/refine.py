from pathlib import Path
def patch(name,*pairs):
 p=Path('milo')/name
 s=p.read_text(encoding='utf-8-sig')
 for a,b in pairs:
  assert a in s,a
  s=s.replace(a,b)
 p.write_text(s,encoding='utf8')
patch('phone.js',
 ('frontStreet();focus(dog.skull,go(0','frontStreet();f.root.visible=m.root.visible=false;focus(dog.skull,go(0'),
 ('4.7,1.397,.095','4.47,1.844,.249'),
 ('m.body.rotation.y=.08;shot(-.59,2.396,-.345,1.69,pi+.18,.147)','m.body.rotation.y=.08;aim(m,1,latchPoint().add(new V(-.23,-.33,-.05)));shot(-.63,2.43,-.345,1.493,pi-.75,.258)'),
 ('living.visible=false;windowShot','living.visible=false;m.root.visible=false;windowShot'),
 ("mobile(t,.15,2.42,1.34,pi,-.056", "living.visible=true;m.root.visible=false;mobile(t,.15,2.42,-3.13,0,-.056"),
 ("1.137),pi-.02,.051","1.137),-.02,.051"),
 ("frontStreet();let approach","houseFront.visible=false;living.visible=false;exterior.visible=false;let approach"),
 ('treat.position.z-=.298','treat.position.z-=.316;treat.position.x-=.249'),
 ('treat,go(24.2,26.17,2.16,1.109),1.741,.156','treat,go(24.2,26.17,2.107,1.26),-1.732,.247'),
 ('else focus(dog.skull,2.21,.4,.029)','else {f.root.visible=bag.visible=false;focus(dog.skull,2.093,.421,.029)}'),
 ('else{frontStreet();focus(dog.skull,go(32','else{frontStreet();h.root.visible=m.root.visible=food.visible=false;focus(dog.skull,go(32'))
patch('plot.js',
 ("const step=q", "fx+=3.33*(q(73.14,74.64)-q(80.14,82.27))\n const step=q"),
 ('f.head.rotation.y=-.513*(q(60.25,62)-q(80,81.12))','f.head.rotation.y=-.513*(q(60.25,62)-q(73,74.44))+.188*q(73.23,75);if(t>73)f.root.rotation.y+=.183*q(73.23,75)*(1-behind)'),
 ("if(t<37.74)","food.visible=t>=66&&t<72.8; if(t>37.73&&t<41.68||t>74.64&&t<87.38)h.root.visible=false; if(t<37.74)"),
 ("h.root.position.z+1.36],21","h.root.position.z+1.36],21"),
 ("windowShot([.591,1.94,4.18],5.23-.73*q(37.75,39.8))","windowShot([.591,1.94,4.18],5.27-.63*q(37.75,39.8))"),
 ('frontStreet();focus(dog.skull,go(39','frontStreet();bag.visible=f.root.visible=false;focus(dog.skull,go(39'),
 ('frontStreet();focus(treat,go(48.3,50.69,2.463,1.062),pi-.692,.06)','frontStreet();dog.root.visible=false;focus(treat,go(48.3,50.69,2.03,1.16),pi+.89,.052)'),
 ('frontStreet();focus(dog.skull,go(50.69','frontStreet();bag.visible=f.root.visible=treat.visible=false;focus(dog.skull,go(50.69'),
 ('frontStreet();shot(.253,1.386,3.35,4.76,1.37,.182)','frontStreet();shot(.253,1.386,3.35,4.29,-1.58,.182)'),
 ('frontStreet();shot(.11,.337,3.39,2.416,-.111,.083)','frontStreet();bag.visible=f.root.visible=false;shot(.11,.478,3.42,2.129,-.15,.143)'),
 ('aim(h,1,latchPoint(),','aim(h,1,latchPoint().add(new V(-.13,-.317,0)),'),
 ('aim(m,0,latchPoint(),','aim(m,0,latchPoint().add(new V(.15,-.29,-.103)),'),
 ('living.visible=false;shot(-.69,2.423,-.432,go(57.88,60.12,3.443,1.284),pi+.328,.126)','living.visible=false;h.head.visible=false;shot(-.597,2.419,-.433,go(57.88,60.12,2.672,1.523),pi-.67,.37)'),
 ('living.visible=false;shot(-.455,2.444,-.605,1.793,pi-.21,.096)','living.visible=false;h.head.visible=m.head.visible=false;shot(-.495,2.414,-.555,1.91,pi+.25,.56)'),
 ('back();onFace(h,go(63.51,66,2.483,1.878),.762,.002)','back();m.root.visible=false;h.root.rotation.y=.423;h.head.rotation.y=.274;onFace(h,go(63.51,66,2.483,1.878),.623,.002)'),
 ('back();focus(phone,1.429','back();h.root.visible=false;focus(phone,1.429'),
 ('back();phone.visible=false;onFace(h,2.589,-.116,.021)','back();phone.visible=false;h.root.rotation.y=go(72.8,74.64,.781,.093);h.head.rotation.y=.026;onFace(h,2.363,.181,.013)'),
 ('windowShot([-1.641,2.719,1.071],4.411)','windowShot([1.491,2.719,1.071],3.572)'),
 ('pi-.721,.024','pi-.121,.024'),
 ('h.root.visible=false; if(t<37.74)', 'h.root.visible=false; if(t<37.74)'),
 ('if(t<87.38){living.visible=false;', 'if(t<87.38){living.visible=false;h.root.visible=false;'),
 ('living.visible=false;focus(dog.skull,go(90.59','living.visible=false;h.root.visible=false;focus(dog.skull,go(90.59'),
 ('back();focus(dog.tail,go(99.49,101.18,1.926,1.368),-1.003,.139)','back();h.root.visible=false;focus(dog.tail,go(99.49,101.18,2.179,1.643),-.418,.169)'),
 ('back();view([-3.199,1.06,-1.184],[1.53,2.163,-1.736],22.41)','back();h.root.visible=false;view([-4.176,1.17,-.383],[1.699,2.204,-1.88],24.5)'),
 ('onFace(m,go(108.38,111.81,2.78,1.651),-1.303,-.091)','onFace(m,go(108.38,111.81,2.78,1.651),-1.218,-.019)'),
 ('frame(43.13);frontStreet();','frame(43.13);frontStreet();dog.root.visible=true;'),
 ('if(!thumb&&t>=112.8)', 'h.head.visible=m.head.visible=true;dog.root.scale.setScalar(1);if(!thumb&&t>=112.8)'),
 ('dog.act(1,-.183,4.033,pi-.216','dog.act(1,-.457,4.204,pi-.216'),
 ('dog.root.scale.setScalar(1.18);shot(.122,2.138,4.76,2.961,pi+.064,.067,28)','dog.root.scale.setScalar(1.15);shot(.034,2.067,4.76,3.243,pi+.064,.021,28)'))

