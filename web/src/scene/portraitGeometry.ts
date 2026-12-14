import { BufferGeometry, Float32BufferAttribute, MathUtils } from 'three'

// Horizontal sections of Fardeen's portrait, in the 896 × 1200 artwork's
// coordinate system. Each ring runs all the way around the head or body.
type Section = [y: number, left: number, right: number, front: number, back: number]

const head: Section[] = [
  [63, 458, 460, 10, 10], [69, 416, 517, 57, -50], [83, 369, 552, 99, -91],
  [109, 312, 582, 143, -133], [155, 258, 601, 185, -164],
  [193, 235, 599, 199, -182], [205, 231, 632, 193, -188],
  [235, 226, 654, 186, -201], [272, 227, 655, 188, -207],
  [322, 233, 652, 201, -212], [384, 240, 646, 185, -209],
  [454, 249, 638, 206, -195], [520, 259, 630, 203, -176],
  [585, 272, 620, 197, -151], [638, 287, 606, 186, -121],
  [680, 315, 581, 178, -80], [718, 353, 543, 157, -24],
  [748, 399, 502, 132, 46], [760, 450, 452, 93, 93],
]

const body: Section[] = [
  [624, 373, 519, 29, -105], [743, 365, 525, 65, -95],
  [785, 361, 526, 73, -92], [811, 334, 556, 88, -95],
  [860, 274, 622, 104, -116], [903, 177, 718, 124, -141],
  [956, 78, 816, 142, -161], [1024, 53, 841, 155, -171],
  [1200, 12, 882, 176, -189], [1450, -24, 920, 190, -196],
]

const ear: Section[] = [
  [405, 223, 225, -4, -4], [414, 204, 246, 12, -23],
  [454, 190, 273, 25, -38], [507, 202, 280, 21, -34],
  [544, 231, 278, 10, -27], [557, 258, 260, -5, -5],
]

function sculpt(x: number, y: number) {
  const mid = x - 446
  const lateral = Math.abs(mid)
  const bump = (dx: number, dy: number, width: number, height: number) =>
    Math.exp(-((dx / width) ** 2 + (dy / height) ** 2))
  return 70 * bump(mid, y - 488, 53, 44)
    + 40 * bump(mid, y - 430, 36, 95)
    + 16 * bump(lateral - 112, y - 454, 60, 58)
    + 13 * bump(lateral - 94, y - 321, 68, 28)
    + 19 * bump(mid, y - 583, 104, 60)
    + 24 * bump(mid, y - 699, 75, 48)
    + 26 * bump(mid + 17, y - 165, 140, 49)
}

export function portraitGeometry(part: 'head' | 'body' | 'leftEar' | 'rightEar') {
  const sections = part === 'head' ? head : part === 'body' ? body : ear
  const segments = part === 'head' ? 144 : 64
  const rows = (sections.length - 1) * 8
  const positions: number[] = []
  const uvs: number[] = []
  const indices: number[] = []

  for (let row = 0; row <= rows; row++) {
    const index = Math.min(Math.floor(row / 8), sections.length - 2)
    const t = row / 8 - index
    const sample = (axis: number) => {
      const a = sections[Math.max(0, index - 1)][axis]
      const b = sections[index][axis]
      const c = sections[index + 1][axis]
      const d = sections[Math.min(sections.length - 1, index + 2)][axis]
      return MathUtils.lerp(b, c, t) + t * (1 - t) *
        ((1 - t) * ((c - a) / 2 - (c - b)) + t * ((c - b) - (d - b) / 2))
    }
    const y = sample(0)
    const left = sample(1)
    const right = sample(2)
    const front = sample(3)
    const back = sample(4)
    for (let column = 0; column < segments; column++) {
      const angle = column * Math.PI * 2 / segments
      const facing = Math.cos(angle)
      const sourceX = MathUtils.lerp(left, right, (1 + Math.sin(angle)) / 2)
      const x = part === 'rightEar' ? 891 - sourceX : sourceX
      let z = MathUtils.lerp(back, front, (1 + facing) / 2)
      if (part === 'head' && facing > 0) z += sculpt(x, y) * facing
      positions.push(x - 446, 600 - y, z)
      uvs.push(x / 896, 1 - Math.min(y, 1198) / 1200)
      if (row < rows) {
        const i = row * segments + column
        const j = row * segments + (column + 1) % segments
        indices.push(i, i + segments, j, j, i + segments, j + segments)
      }
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new Float32BufferAttribute(uvs, 2))
  geometry.setIndex(part === 'rightEar' ? indices.reverse() : indices)
  geometry.computeVertexNormals()
  return geometry
}
