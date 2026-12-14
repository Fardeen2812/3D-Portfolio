import { useEffect, useMemo } from 'react'
import { useLoader } from '@react-three/fiber'
import { Box3, Mesh, MeshStandardMaterial, Vector3 } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

const MODEL_URL = `${import.meta.env.BASE_URL}models/me.glb`

export default function AvatarBust() {
  const { scene } = useLoader(GLTFLoader, MODEL_URL)
  const { model, center, scale, materials } = useMemo(() => {
    const model = scene.clone(true)
    const materials: MeshStandardMaterial[] = []
    model.traverse((object) => {
      if (object instanceof Mesh && object.material instanceof MeshStandardMaterial) {
        // The base color is baked into the model texture. Render it as a matte surface.
        object.material = object.material.clone()
        object.material.metalness = 0
        materials.push(object.material)
      }
    })
    const bounds = new Box3().setFromObject(model)
    return {
      model,
      materials,
      center: bounds.getCenter(new Vector3()).negate(),
      scale: 2.95 / bounds.getSize(new Vector3()).y,
    }
  }, [scene])

  useEffect(() => () => materials.forEach((material) => material.dispose()), [materials])

  return (
    <group scale={scale}>
      <primitive object={model} position={center} />
    </group>
  )
}
