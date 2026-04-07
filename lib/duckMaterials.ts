import * as THREE from 'three'

// P1 material overrides — dark body, purple palette
export const P1_MATERIALS: Record<string, THREE.MeshStandardMaterial> = {
  default_body: new THREE.MeshStandardMaterial({
    color: new THREE.Color('#1A1520'),
    roughness: 0.8,
    metalness: 0.05,
    envMapIntensity: 0.6,
  }),
  default_trim: new THREE.MeshStandardMaterial({
    color: new THREE.Color('#9381FF'),
    roughness: 0.25,
    metalness: 0.7,
    emissive: new THREE.Color('#6B5CE7'),
    emissiveIntensity: 0.3,
    envMapIntensity: 1.0,
  }),
  default_eyes: new THREE.MeshStandardMaterial({
    color: new THREE.Color('#B8B8FF'),
    emissive: new THREE.Color('#9381FF'),
    emissiveIntensity: 2.5,
    roughness: 0.0,
    metalness: 0.0,
  }),
  default_tongue: new THREE.MeshStandardMaterial({
    color: new THREE.Color('#FF7070'),
    roughness: 0.4,
    metalness: 0.0,
  }),
}

// P2 material overrides — dark body, peach/gold palette
export const P2_MATERIALS: Record<string, THREE.MeshStandardMaterial> = {
  default_body: new THREE.MeshStandardMaterial({
    color: new THREE.Color('#1E1810'),
    roughness: 0.82,
    metalness: 0.05,
    envMapIntensity: 0.6,
  }),
  default_trim: new THREE.MeshStandardMaterial({
    color: new THREE.Color('#C8A86B'),
    roughness: 0.12,
    metalness: 0.95,
    emissive: new THREE.Color('#8B6914'),
    emissiveIntensity: 0.2,
    envMapIntensity: 1.2,
  }),
  default_eyes: new THREE.MeshStandardMaterial({
    color: new THREE.Color('#FFEEDD'),
    emissive: new THREE.Color('#FFD8BE'),
    emissiveIntensity: 2.2,
    roughness: 0.0,
    metalness: 0.0,
  }),
  default_tongue: new THREE.MeshStandardMaterial({
    color: new THREE.Color('#FF7070'),
    roughness: 0.4,
    metalness: 0.0,
  }),
}

// Maps exact GLB material names → override key
const MATERIAL_NAME_MAP: Record<string, keyof typeof P1_MATERIALS> = {
  'model_eyes_material':                                         'default_eyes',
  'model_body_material':                                         'default_body',
  'model_aiStandardSurface6':                                    'default_trim',
  'model_tongue_material':                                       'default_tongue',
  // P2 variants
  'duck_animation_model_st_character_aiStandardSurface7':        'default_body',
  'duck_animation1_model_aiStandardSurface5':                    'default_trim',
}

export function applyDuckMaterials(object: THREE.Object3D, side: 'p1' | 'p2'): void {
  const materialSet = side === 'p1' ? P1_MATERIALS : P2_MATERIALS

  object.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return
    if (!child.material) return

    const mats = Array.isArray(child.material) ? child.material : [child.material]
    const replaced = mats.map((mat) => {
      const name = (mat as THREE.MeshStandardMaterial).name
      if (!name) return mat
      const key = MATERIAL_NAME_MAP[name]
      return key ? materialSet[key] : mat
    })

    child.material = Array.isArray(child.material) ? replaced : replaced[0]
    child.castShadow    = true
    child.receiveShadow = true
  })
}
