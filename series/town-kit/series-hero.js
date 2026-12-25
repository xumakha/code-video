// Default lead from Vẽ gì được nấy. Keep the original hair and outfit.
export async function seriesHero(lib, parent, rig) {
  return lib.actor(parent, 'jax', { hair: 'jax', rig, eyes: 'classic', size: 1 })
}
