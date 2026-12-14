import { useMemo, useRef, type MutableRefObject } from 'react'
import { useFrame, useLoader } from '@react-three/fiber'
import { Group, SRGBColorSpace, TextureLoader, Vector2 } from 'three'
import { portraitGeometry } from './portraitGeometry'

const portraitUrl = `${import.meta.env.BASE_URL}images/avatar.jpg`
const parts = ['body', 'leftEar', 'rightEar', 'head'] as const

const vertexShader = `
  varying vec2 artwork;
  varying vec3 surface;
  void main() {
    artwork = uv;
    surface = normalMatrix * normal;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }
`

const portraitShader = `
  varying vec2 artwork;
  varying vec3 surface;
  uniform sampler2D portrait;
  uniform bool isHead;

  void main() {
    vec2 pixel = vec2(artwork.x * 896., (1. - artwork.y) * 1200.);
    if (isHead && pixel.y > 362. && pixel.y < 411.) {
      // Curved lid edges traced from the original portrait. The eyeballs
      // turn behind these openings, so the lids and eyebrows stay still.
      float x = pixel.x < 446. ? pixel.x - 357. : 535. - pixel.x;
      float u = x / 41.;
      float arch = sqrt(max(0., 1. - u * u));
      float upper = 396. + 3. * u - 29. * arch;
      float lower = 396. + 3. * u + 11. * arch;
      if (pixel.y > upper && pixel.y < lower) discard;
    }
    vec3 n = normalize(surface);
    vec3 color = texture2D(portrait, artwork).rgb;
    float rim = pow(1. - clamp(n.z, 0., 1.), 3.);
    color *= 0.98 + 0.08 * n.x + 0.06 * n.y;
    color += vec3(0.026, 0.038, 0.052) * rim;
    gl_FragColor = vec4(color, 1.);
    #include <colorspace_fragment>
  }
`

const eyeShader = `
  varying vec3 surface;
  varying vec2 artwork;
  uniform sampler2D portrait;
  void main() {
    vec2 disk = (artwork - 0.5) * vec2(540., 270.);
    float radius = length(disk);
    vec3 white = mix(vec3(0.34, 0.26, 0.19), vec3(0.72, 0.63, 0.49),
                     smoothstep(0.64, 1., normalize(surface).z));
    white *= 1. - 0.42 * smoothstep(0.02, 0.31, normalize(surface).y);
    vec2 irisUV = vec2(362. + disk.x, 813. + disk.y) / vec2(896., 1200.);
    vec3 iris = texture2D(portrait, irisUV).rgb;
    vec3 color = mix(iris, white, smoothstep(16.8, 18.2, radius));
    gl_FragColor = vec4(color, 1.);
    #include <colorspace_fragment>
  }
`

export default function AvatarBust({ gaze }: { gaze: MutableRefObject<Vector2> }) {
  const portrait = useLoader(TextureLoader, portraitUrl)
  const eyes = useRef<Group>(null)
  const surfaces = useMemo(() => parts.map((part) => ({
    part,
    geometry: portraitGeometry(part),
    uniforms: { portrait: { value: portrait }, isHead: { value: part === 'head' } },
  })), [portrait])
  const eyeUniforms = useMemo(() => ({ portrait: { value: portrait } }), [portrait])
  portrait.colorSpace = SRGBColorSpace

  useFrame(() => {
    eyes.current?.children.forEach((eye, index) => {
      eye.rotation.set(-gaze.current.y * 0.115, gaze.current.x * 0.225 + (index ? -0.06 : 0.06), 0)
    })
  })

  return (
    <group scale={0.0026}>
      {surfaces.map(({ part, geometry, uniforms }) => (
        <mesh key={part} geometry={geometry}>
          <shaderMaterial uniforms={uniforms} vertexShader={vertexShader} fragmentShader={portraitShader} />
        </mesh>
      ))}
      {/* Draw eyes first so the face masks the spheres outside the lid openings. */}
      <group ref={eyes}>
        {[-89, 89].map((x) => (
          <group key={x} position={[x, 213, 94]}>
            <mesh renderOrder={-1} rotation={[0, -Math.PI / 2, 0]}>
              <sphereGeometry args={[86, 64, 40]} />
              <shaderMaterial depthWrite={false} uniforms={eyeUniforms} vertexShader={vertexShader} fragmentShader={eyeShader} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  )
}
