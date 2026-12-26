import * as T from 'three'
import { GLTFLoader } from '/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
export async function sceneAssets(base = '/external/') {
  const catalog = await (await fetch(base + 'catalog.json')).json()
  const cache = new Map(),
    loader = new GLTFLoader(),
    images = new T.TextureLoader(),
    used = new Set()
  const once = (k, f) => {
    if (!cache.has(k)) cache.set(k, f())
    return cache.get(k)
  }
  async function model(parent, id, x, y, z, size, yaw = 0) {
    const obj = (
      await once(id, () => loader.loadAsync(base + catalog[id].file))
    ).scene.clone()
    obj.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true
        o.receiveShadow = true
      }
    })
    obj.updateMatrixWorld(true)
    const a = new T.Box3().setFromObject(obj, true),
      b = a.getCenter(new T.Vector3()),
      v = a.getSize(new T.Vector3())
    b.y = a.min.y
    obj.position.sub(b)
    const g = new T.Group()
    g.name = id
    g.add(obj)
    g.position.set(x, y, z)
    g.rotation.y = yaw
    g.scale.setScalar(size / Math.max(...v.toArray()))
    parent.add(g)
    g.userData.dim = v.multiplyScalar(g.scale.x).toArray()
    used.add(id)
    return g
  }
  async function texture(id, type = 'Diffuse') {
    const name = catalog[id][type]
    const t = await once(name, () => images.loadAsync(base + name))
    t.wrapS = t.wrapT = T.RepeatWrapping
    t.anisotropy = 4
    if (type === 'Diffuse') t.colorSpace = T.SRGBColorSpace
    used.add(id)
    return t
  }
  return {
    catalog,
    model,
    texture,
    used,
    credits: () =>
      [...used]
        .sort()
        .map((id) => {
          let a = catalog[id]
          return [a.title, a.author, a.license, a.source].join(' • ')
        })
        .join('\n'),
  }
}
