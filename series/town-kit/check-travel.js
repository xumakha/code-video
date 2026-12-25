// Sample world-space displacement before rendering a story.
export function checkTravel(times, sample) {
  const moving = /^(?:v_)?(sprint|march|skip|prance|rush|flee|tiptoe|trudge|stagger)$/
  const tracks = new Map()
  for (let i=0;i<times.length-1;i++) {
    for(let frame=0;frame<=10;frame++) {
      const poses=new Map()
      sample(i,times[i]+(times[i+1]-times[i])*(frame+.01)/10.02,
        (id,action,x,z,phase)=>poses.set(id,{action,x,z,phase}))
      for (const [id,p] of poses) {
        if(!moving.test(p.action))continue
        const key=[i,id,p.action].join('/')
        const a=tracks.get(key)??{distance:0,stalled:0}
        if(a.last && a.frame===frame-1){
          const d=Math.hypot(p.x-a.last.x,p.z-a.last.z)
          a.distance+=d
          if(d<.01 && Math.abs(p.phase-a.last.phase)>.015)a.stalled++
        }
        Object.assign(a,{last:p,frame})
        tracks.set(key,a)
      }
    }
  }
  for(const [key,a] of tracks)if(a.stalled>=2)throw Error('Moving pose without travel '+key)
  return Array.from(tracks,([key,a])=>[key,Number(a.distance.toFixed(2))])
}
