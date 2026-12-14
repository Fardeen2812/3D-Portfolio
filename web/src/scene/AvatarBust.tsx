import { useEffect, useMemo, type MutableRefObject } from 'react'
import { useLoader } from '@react-three/fiber'
import { Mesh, MeshStandardMaterial, SRGBColorSpace, TextureLoader, Vector2 } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

const MODEL_URL = `${import.meta.env.BASE_URL}models/me.glb`
const PORTRAIT_URL = `${import.meta.env.BASE_URL}images/avatar.jpg`
const FRONT_ANGLE = -0.92

export default function AvatarBust({ gaze }: { gaze: MutableRefObject<Vector2> }) {
  const { scene } = useLoader(GLTFLoader, MODEL_URL)
  const portrait = useLoader(TextureLoader, PORTRAIT_URL)
  const { model, materials } = useMemo(() => {
    const model = scene.clone(true)
    const materials: MeshStandardMaterial[] = []
    portrait.colorSpace = SRGBColorSpace
    model.traverse((object) => {
      if (!(object instanceof Mesh && object.material instanceof MeshStandardMaterial)) return
      const material = object.material.clone()
      material.metalness = 0
      material.roughness = 0.78
      // The GLB atlas loses the cheek lettering. Project the original artwork
      // in model space and blend back to the atlas around the ears and neck.
      material.onBeforeCompile = (shader) => {
        shader.uniforms.portrait = { value: portrait }
        shader.uniforms.gaze = { value: gaze.current }
        shader.uniforms.frontAngle = { value: FRONT_ANGLE }
        shader.vertexShader = `
          uniform float frontAngle;
          varying vec3 face;
          ${shader.vertexShader}
        `.replace('#include <begin_vertex>', `
          #include <begin_vertex>
          float c = cos(frontAngle), s = sin(frontAngle);
          face = vec3(c * position.x + s * position.z, position.y,
                      c * position.z - s * position.x);
        `)
        shader.fragmentShader = `
          uniform sampler2D portrait;
          uniform vec2 gaze;
          varying vec3 face;
          ${shader.fragmentShader}
        `.replace('#include <map_fragment>', `
          #include <map_fragment>
          vec2 uv = vec2(0.5 + (face.x + 0.007) * 1.09, 0.497 + face.y * 0.92);
          vec2 eye = vec2(uv.x < 0.5 ? 0.403 : 0.591, 0.678);
          float iris = 1.0 - smoothstep(0.52, 1.0, length((uv - eye) / vec2(0.044, 0.019)));
          uv -= iris * gaze * vec2(0.009, 0.003);
          float weight = smoothstep(0.07, 0.15, face.z)
                       * smoothstep(-0.09, 0.015, face.y)
                       * (1.0 - smoothstep(0.16, 0.207, abs(face.x + 0.007)))
                       * (1.0 - smoothstep(0.30, 0.38, face.y));
          diffuseColor.rgb = mix(diffuseColor.rgb, texture2D(portrait, uv).rgb, weight);
        `)
      }
      object.material = material
      materials.push(material)
    })
    return { model, materials }
  }, [scene, portrait, gaze])

  useEffect(() => () => materials.forEach((material) => material.dispose()), [materials])

  return (
    <group scale={2.95} rotation={[0, FRONT_ANGLE, 0]}>
      <primitive object={model} />
    </group>
  )
}
