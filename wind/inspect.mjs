export function inspect({T,V,pt,world,ground,heightAt,man,house,farm,mag,trial,cord,cables,shots,update,W,H,project,xyz,fan,laundry}){
 const errors={},total=Math.round(shots.at(-1)*30),check=(ok,key,val)=>{if(!ok)errors[key]??=val??true}
 let rays=0,clearance=Infinity,gap=Infinity,phase=0,maxFootError=0,firstLight,firstHouse
 world.updateMatrixWorld(true)
 check(pt(1,2,3).equals(new V(1,3,-2)),'fixture')
 for(const [x,y,w,d] of [...farm.map(m=>[m.x,m.y,3.5,3.5]),[house.position.x,-house.position.z,4.5,3.5]]){
 for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
 const a=x+w*i/2,b=y+d*j/2
 const ray=new T.Raycaster(pt(a,b,60),new V(0,-1,0))
 const h=ray.intersectObject(ground,false)[0]?.point.y
 rays++
 check(Math.abs(h-heightAt(a,b))<.005&&Math.abs(h-heightAt(x,y))<.065,'foundation',[a,b,h,heightAt(x,y)])}}
 for(const {base,foot,tower,yaw,rotor,wings} of farm){
 check(Math.abs(foot.position.y+.3)<.001&&yaw.position.y===25&&rotor.position.z===3.1,'mount')
 for(let k=0;k<36;k++){
 rotor.rotation.z=k*Math.PI/18
 base.updateMatrixWorld(true)
 for(const wing of wings){
 const p=wing.geometry.attributes.position
 for(let j=0;j<p.count;j++){
 const a=new V().fromBufferAttribute(p,j).applyMatrix4(wing.matrixWorld)
 clearance=Math.min(clearance,a.y-heightAt(a.x,-a.z))
 gap=Math.min(gap,Math.hypot(a.x-base.position.x,a.z-base.position.z)-1.45)
 }} }}
 check(clearance>9&&gap>1,'sweep',[clearance,gap])
 check(Math.hypot(.458,.259)<.827-.251*.825,'magnet')
 check(Math.abs(cables[1].at(-1)[2]-.999)<.02&&cables[0].at(-1)[0]===1.135&&cables[1][0][0]===1.495,'sockets')
 for(let f=0;f<total;f++){
 const m=update(f/30,true),{i,rotation,brightness,smallSpeed,connected,lit,generated,charge,rpm}=m
 const a=farm[0]
 check(!brightness||connected&&smallSpeed>.39&&cord.visible,'lamp',f)
 check(!lit||generated&&charge>.81&&i>=20,'house',f)
 check(!charge||generated,'storage',f)
 if(brightness)firstLight??=f
 if(lit)firstHouse??=f
 check(mag.rotation.z===trial.rotation.z,'drive',f)
 check(rotation>=phase&&rotation-phase<.043&&a.rotor.rotation.z===-rotation&&rpm<=15,'spin',f)
 phase=rotation
 check(!rotation||a.yaw.rotation.y===0&&a.wings.every(w=>w.visible),'assembly',f)
 check(a.base.visible===(i>=13)&&farm.slice(1).every(m=>m.base.visible===(i>=22)),'montage',f)
 if(i===21)check(fan.visible,'callback',f)
 if(man.visible){
 for(const x of [-.143,.143]){
 const b=man.localToWorld(pt(x,0,0))
 const floor=[1,20].includes(i)?.15:i>=3&&i<=10?.04:heightAt(b.x,-b.z)
 maxFootError=Math.max(maxFootError,Math.abs(floor-b.y))
 check(Math.abs(floor-b.y)<.041,'feet',[f,i,b.y,floor])}}
 if(i===23){
 for(const v of [a.base.position,a.rotor.localToWorld(pt(0,0,12).applyAxisAngle(new V(0,0,1),rotation))]){
 const [x,y]=project(...xyz(v));check(y>.045*H&&y<.79*H&&x>.06*W&&x<.94*W,'safe',[x/W,y/H])}}
 }
 check(firstLight<firstHouse&&phase>0,'events')
 return {errors,total,rays,clearance,gap,maxFootError,firstLight,firstHouse}
}
