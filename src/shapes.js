import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const geometries = new Map()
const materials = new Map()
function geometry(id, create) {
  if (!geometries.has(id)) geometries.set(id, create())
  return geometries.get(id)
}
export function finish(color, roughness = 0.54, metalness = 0) {
  if (color.isMaterial) return color
  const key = [color, roughness, metalness].join()
  if (!materials.has(key))
    materials.set(key, new T.MeshStandardMaterial({ color, roughness, metalness }))
  return materials.get(key)
}
function place(parent, object, x, y, z) {
  parent.add(object)
  object.position.set(x, y, z)
  return object
}
export function group(parent, x = 0, y = 0, z = 0) {
  return place(parent, new T.Group(), x, y, z)
}
export function mesh(parent, geo, color, x, y, z) {
  const object = new T.Mesh(geo, finish(color))
  object.castShadow = object.receiveShadow = true
  return place(parent, object, x, y, z)
}
export function box(p, c, w, h, d, x = 0, y = 0, z = 0, r = 0.04) {
  const geo = geometry(
    ['box', w, h, d, r].join(),
    () => new RoundedBoxGeometry(w, h, d, r > 0.09 ? 5 : 2, r),
  )
  return mesh(p, geo, c, x, y, z)
}
export function ball(p, c, w, h, d, x, y, z) {
  const o = mesh(
    p,
    geometry('ball', () => new T.SphereGeometry(1, 32, 20)),
    c,
    x,
    y,
    z,
  )
  o.scale.set(w, h, d)
  return o
}
export function cylinder(p, c, r, h, x, y, z, bottom = r) {
  return mesh(
    p,
    geometry(['cyl', r, h, bottom].join(), () => new T.CylinderGeometry(r, bottom, h, 48)),
    c,
    x,
    y,
    z,
  )
}
export function ring(p, c, r, t, x, y, z) {
  return mesh(
    p,
    geometry(['ring', r, t].join(), () => new T.TorusGeometry(r, t, 12, 64)),
    c,
    x,
    y,
    z,
  )
}
export function tube(p, c, points, r = 0.03) {
  const path = new T.CatmullRomCurve3(points.map((pt) => new T.Vector3(...pt)))
  return mesh(p, new T.TubeGeometry(path, points.length * 9, r, 10, false), c, 0, 0, 0)
}
export function paint(w, h, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d'), w, h)
  const tex = new T.CanvasTexture(canvas)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 8
  return tex
}
export function decal(p, texture, w, h, x, y, z) {
  const m = new T.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false })
  const object = mesh(
    p,
    geometry('flat', () => new T.PlaneGeometry()),
    m,
    x,
    y,
    z,
  )
  object.scale.set(w, h, 1)
  object.castShadow = object.receiveShadow = false
  return object
}
export function print(p, text, c, w, h, x, y, z) {
  return decal(
    p,
    paint(512, 128, (ctx) => {
      ctx.font = 'bold 95px monospace'
      ctx.fillStyle = c
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(text, 256, 67, 500)
    }),
    w,
    h,
    x,
    y,
    z,
  )
}
const shade = paint(256, 256, (ctx) => {
  const grad = ctx.createRadialGradient(128, 128, 0, 128, 128, 128)
  grad.addColorStop(0, '#321534')
  grad.addColorStop(0.44, '#341d3d94')
  grad.addColorStop(0.73, '#42193035')
  grad.addColorStop(1, '#3e1b4300')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 256, 256)
})
export function shadow(p, w, d, x, y, z, amount = 0.5) {
  const s = decal(p, shade, w, d, x, y, z)
  s.material.opacity = amount
  s.rotation.x = -Math.PI / 2
  return s
}
export const dark = '#29253b',
  ivory = '#fff2de',
  lilac = '#a48aea',
  purple = '#6947b7',
  pink = '#ff7c95',
  yellow = '#ffb323'
