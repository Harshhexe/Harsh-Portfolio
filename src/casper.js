import * as T from 'three'
import { ball, box, mesh, group, paint, shadow, tube } from './shapes'

const white = '#f4ebdf'
const blush = '#f29992'
const ink = '#3f3244'

function wovenRug(desk) {
  const weave = paint(1614, 984, (ctx, w, h) => {
    ctx.fillStyle = '#cb7980'
    ctx.fillRect(0, 0, w, h)
    for (const [inset, line, color] of [
      [7, 14, '#a65364'],
      [20, 7, '#ffccac'],
      [53, 49, '#ac5368'],
      [86, 6, '#ffd7b6'],
      [99, 3, '#fcb59d'],
    ]) {
      ctx.strokeStyle = color
      ctx.lineWidth = line
      ctx.strokeRect(inset, inset, w - 2 * inset, h - 2 * inset)
    }
    function diamond(x, y, size, color) {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(Math.PI / 4)
      ctx.fillStyle = color
      ctx.fillRect(-size / 2, -size / 2, size, size)
      ctx.restore()
    }
    for (let side = 0; side < 2; side++) {
      for (let i = 0; i <= 30; i++) {
        const color = i % 2 ? '#ef9785' : '#ffdeba'
        diamond(53 + (i * (w - 106)) / 30, side ? h - 53 : 53, i % 2 ? 11 : 22, color)
      }
      for (let i = 1; i < 18; i++)
        diamond(side ? w - 53 : 53, 53 + (i * (h - 106)) / 18, i % 2 ? 11 : 22, '#ffcfb0')
    }
    for (let row = 0; row < 6; row++) {
      for (let col = 0; col < 10; col++) {
        const x = 156 + col * 144,
          y = 142 + row * 140
        diamond(x, y, 34, '#d98886')
        diamond(x, y, 17, '#c2727e')
      }
    }
    for (let i = 0; i < h; i += 3) {
      ctx.fillStyle = i % 2 ? '#fff4db16' : '#4a1a2a14'
      ctx.fillRect(0, i, w, 1)
    }
    for (let i = 0; i < w; i += 3) {
      ctx.fillStyle = '#602c3f0f'
      ctx.fillRect(i, 0, 1, h)
    }
  })
  const rug = group(desk, 0, -1.325, 0.66)
  box(rug, new T.MeshStandardMaterial({ map: weave, roughness: 1 }), 13.45, 0.085, 8.2, 0, 0, 0, 0.04)
  // Instance the twisted yarn at the edges to keep the rug to two draw calls.
  const fringe = new T.InstancedMesh(
    new T.CapsuleGeometry(0.023, 0.18, 2, 6),
    new T.MeshStandardMaterial({ color: '#ffe2c5' }),
    208,
  )
  const strand = new T.Object3D()
  let index = 0
  for (const side of [-1, 1]) {
    for (let i = 0; i < 104; i++) {
      strand.position.set(6.79 * side, 0, (i - 51.5) * 0.078)
      strand.rotation.set(0, Math.sin(i * 7) * 0.105, Math.PI / 2)
      strand.scale.y = 1 + Math.sin(i * 4) * 0.134
      strand.updateMatrix()
      fringe.setMatrixAt(index++, strand.matrix)
    }
  }
  rug.add(fringe)
}

function ears(head, side) {
  const ear = group(head, side * 0.3, 0.24, -0.05)
  ear.rotation.z = -side * 0.38
  const shape = new T.Shape()
  shape.moveTo(-0.18, 0)
  shape.quadraticCurveTo(-0.14, 0.22, -0.027, 0.37)
  shape.quadraticCurveTo(0, 0.397, 0.027, 0.37)
  shape.quadraticCurveTo(0.15, 0.2, 0.18, 0)
  shape.closePath()
  const outer = new T.ExtrudeGeometry(shape, {
    depth: 0.064,
    bevelThickness: 0.046,
    bevelSize: 0.033,
    bevelSegments: 5,
  })
  mesh(ear, outer, white, 0, 0, 0)
  const inner = mesh(ear, new T.ShapeGeometry(shape), blush, 0, 0.044, 0.112)
  inner.scale.set(0.69, 0.72, 1)
  return ear
}

function face(head) {
  const skull = ball(head, white, 0.535, 0.409, 0.432, 0, 0.04, 0)
  // Widen the cheeks and taper the crown.
  const geo = skull.geometry.clone()
  const vertices = geo.attributes.position
  for (let i = 0; i < vertices.count; i++) {
    const y = vertices.getY(i)
    vertices.setX(i, vertices.getX(i) * (1 - 0.19 * y))
  }
  geo.computeVertexNormals()
  skull.geometry = geo
  for (const s of [-1, 1]) {
    tube(
      head,
      ink,
      [
        [s * 0.092, 0.067, 0.431],
        [s * 0.18, 0.037, 0.415],
        [s * 0.271, 0.081, 0.372],
        [s * 0.299, 0.108, 0.348],
      ],
      0.016,
    )
    ball(head, blush, 0.075, 0.029, 0.018, s * 0.287, -0.014, 0.36).rotation.y = s * 0.48
    ball(head, '#fff7e9', 0.112, 0.085, 0.064, s * 0.077, -0.076, 0.389)
    tube(
      head,
      ink,
      [
        [0, -0.068, 0.46],
        [s * 0.04, -0.104, 0.454],
        [s * 0.083, -0.086, 0.456],
      ],
      0.008,
    )
    for (let i = 0; i < 3; i++) {
      tube(
        head,
        '#967975',
        [
          [s * 0.265, -0.079 - i * 0.036, 0.366],
          [s * 0.41, -0.071 - i * 0.065, 0.37],
          [s * 0.606, -0.04 - i * 0.098, 0.337],
        ],
        0.006,
      )
    }
  }
  ball(head, '#a15e66', 0.051, 0.034, 0.03, 0, -0.042, 0.448)
}

export function sleepingCat(desk) {
  wovenRug(desk)
  const nook = group(desk, -3.92, -1.265, 3.52)
  nook.rotation.y = 0.49
  shadow(nook, 3.07, 1.9, 0.04, 0.004, 0.01, 0.78)
  const cat = group(nook)
  cat.userData.action = 'casper'
  const body = group(cat, 0.08, 0, -0.12)
  ball(body, white, 0.99, 0.48, 0.63, 0.055, 0.435, -0.086)
  ball(body, '#eee3d8', 0.526, 0.419, 0.54, 0.658, 0.37, 0.09)
  ball(body, '#f4e7da', 0.5, 0.19, 0.245, 0.365, 0.167, 0.384).rotation.y = 0.2
  const tail = group(cat, 0.86, 0.149, -0.05)
  const path = new T.CatmullRomCurve3(
    [
      [0.045, 0.22, -0.27],
      [0.29, 0.117, 0.04],
      [0.25, 0.04, 0.39],
      [-0.05, 0.021, 0.659],
      [-0.49, 0.017, 0.75],
      [-0.85, 0.025, 0.69],
      [-0.97, 0.055, 0.617],
    ].map((pt) => new T.Vector3(...pt)),
  )
  const tailShape = new T.TubeGeometry(path, 64, 0.139, 18, false)
  const fur = tailShape.attributes.position
  for (let i = 0; i < fur.count; i++) {
    const t = tailShape.attributes.uv.getX(i)
    const center = path.getPointAt(t)
    const v = new T.Vector3().fromBufferAttribute(fur, i).lerp(center, 0.32 * t ** 4)
    fur.setXYZ(i, v.x, v.y, v.z)
  }
  mesh(tail, tailShape, '#f8eedf', 0, 0, 0)
  ball(tail, '#f8eedf', 0.096, 0.096, 0.096, -0.97, 0.055, 0.617)
  for (const x of [-0.776, -0.454]) {
    ball(cat, white, 0.18, 0.117, 0.235, x, 0.116, 0.49)
    for (const dx of [-0.075, 0, 0.075]) ball(cat, white, 0.073, 0.072, 0.095, x + dx, 0.086, 0.64)
  }
  const head = group(cat, -0.605, 0.461, 0.212)
  head.rotation.order = 'YXZ'
  head.rotation.y = 0.14
  head.rotation.x = -0.27
  const left = ears(head, -1)
  ears(head, 1)
  face(head)
  function animate(time, petAge) {
    const reaction = Math.max(0, 1 - petAge / 1.65)
    const stretch = Math.sin(reaction * Math.PI)
    body.scale.y = 1 + 0.033 * Math.sin(time * 2.38)
    head.position.y = 0.461 + stretch * 0.153
    head.rotation.z = 0.118 + stretch * 0.19
    head.rotation.x = -0.27 - stretch * 0.21
    left.rotation.z = 0.38 + reaction * Math.sin(petAge * 17) * 0.27
    tail.rotation.x = -stretch * 0.18
    tail.rotation.y = reaction * Math.sin(petAge * 9) * 0.17
  }
  return { cat, animate }
}
