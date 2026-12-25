// Short silent test, anchored to the same time base as production shots.
export async function makeDemo(lib,world,rig,cam,renderer,light,sets){
  const [boy,girl,dad]=await Promise.all([
    lib.actor(world,'kai',{rig,clothes:'red'}),
    lib.actor(world,'lily',{rig,eyes:'lashes',hair:'mom',clothes:'nora'}),
    lib.actor(world,'gary',{rig,clothes:'dad_rain'})
  ])
  return t=>{
    const n=Math.floor(t/2)%6, u=t%2
    sets.street.visible=n===0||n===5
    sets.school.visible=n===1||n===2
    sets.clinic.visible=n===3||n===4
    for(const a of [boy,girl,dad])a.root.visible=false
    function show(a,x,angle,clip,face,series=true,talk=false){
      a.root.visible=true
      a.root.position.set(x,0,0)
      a.root.rotation.y=angle
      a.play(clip,u,{face,series,clock:t,blink:true,amp:talk?Math.abs(Math.sin(t*12))*.89:0})
    }
    let y=1.32,z=6.7,x=0
    if(n===0){
      show(boy,-.86+.48*u,.52,'walk','smile')
      show(girl,1.26,-.88,'idle','smile')
      x=-.38+.45*u;z=9.2
    }else if(n===1){
      show(girl,0,-.2,'bounce_wave','smile',true,true)
      y=1.87;z=4.8-u*.54
    }else if(n===2){
      show(boy,0,.22,'bounce_shock','shock',false)
      y=1.94;z=3.5-u*.42
    }else if(n===3){
      show(dad,0,.18,'bounce_point','angry',true,true)
      y=2;z=6.8-u*.38
    }else if(n===4){
      show(girl,0,-.21,'bounce_nod',u<.86?'worried':'joy',false)
      y=1.95;z=3.3
    }else{
      show(boy,-.98,.15,'bounce_jump','laugh')
      show(girl,.99,-.2,'clap','grin',false)
      z=10.9+u*.17;y=1.59
    }
    cam.position.set(x+.3-.25*u,y+.18,z)
    cam.lookAt(x,y,0)
    light(x)
    renderer.render(world,cam)
  }
}
