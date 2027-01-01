import * as T from 'three'
import { sleepingCat } from './casper'
import {
  box,
  ball,
  cylinder,
  ring,
  tube,
  group,
  mesh,
  paint,
  shadow,
  finish,
  dark,
  ivory,
  lilac,
  yellow,
  pink,
} from './shapes'

function wood() {
  const map = paint(1024, 512, (c, w, h) => {
    c.fillStyle = '#e9ab70'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 3200; i++) {
      c.strokeStyle = i % 3 ? '#9642220e' : '#fff4d82b'
      const x = Math.random() * w,
        y = Math.random() * h
      c.lineWidth = Math.random() ** 4 * 2 + 0.3
      c.beginPath()
      c.moveTo(x, y)
      c.quadraticCurveTo(x + 140, y - 2, x + Math.random() * 570, y + 1)
      c.stroke()
    }
  })
  return new T.MeshStandardMaterial({ map, roughness: 0.68 })
}
function table(desk) {
  const maple = wood()
  box(desk, maple, 12.2, 0.52, 5.34, 0, -0.26, 0, 0.214)
  box(desk, '#bc724d', 11.84, 0.19, 5, 0, -0.526, 0, 0.09)
  shadow(desk, 15.9, 8.6, 0.35, -1.27, 0.03, 0.33)
  for (const x of [-5.24, 5.24])
    for (const z of [-1.94, 1.94]) {
      cylinder(desk, '#b16947', 0.395, 0.755, x, -0.86, z, 0.286)
      cylinder(desk, '#54313b', 0.283, 0.094, x, -1.217, z, 0.265)
      shadow(desk, 2.6, 1.68, x, -1.27, z, 0.48)
      shadow(desk, 1.1, 1, x, -1.26, z, 0.65)
    }
  box(desk, '#328888', 5.88, 0.075, 2.53, 0.03, 0.037, 1.067)
  box(desk, '#76c9bb', 5.89, 0.065, 2.52, 0.03, 0.077, 1.067)
  box(desk, '#a9ead1', 5.77, 0.014, 2.4, 0.03, 0.106, 1.067)
  box(desk, '#77cdbf', 5.73, 0.014, 2.36, 0.03, 0.111, 1.067)
  shadow(desk, 5.3, 2.86, 0, 0.009, -1, 0.74)
  shadow(desk, 3.8, 1.92, 0, 0.015, -1.24, 0.8)
}

function keys(parent) {
  const p = group(parent, -0.32, 0.125, 1.24)
  p.rotation.y = 0.024
  p.userData.action = 'keyboard'
  shadow(p, 4.83, 2.1, 0, 0.002, 0.08, 0.76)
  box(p, '#9080b2', 3.48, 0.195, 1.29, 0, 0.119, 0, 0.095)
  box(p, '#e5daff', 3.5, 0.137, 1.29, 0, 0.2, 0, 0.066)
  box(p, '#514863', 3.34, 0.069, 1.118, 0, 0.254, 0)
  const keys = []
  for (let row = 0; row < 5; row++) {
    let x = -1.63
    for (let col = 0; col < 15; col++) {
      let span = 1
      if (row === 4 && col === 4) span = 6
      if (row === 3 && col === 12) span = 3
      if (row === 2 && col === 13) span = 2
      const color =
        row === 0 && col === 0
          ? pink
          : row === 2 && col === 13
            ? yellow
            : row === 4 || col === 0 || col >= 13 || (row === 0 && col >= 11)
              ? lilac
              : ivory
      const w = span * 0.217
      const cap = box(p, color, w - 0.016, 0.145, 0.2, x + w / 2, 0.345, (row - 2) * 0.218, 0.026)
      keys.push(cap)
      if (row < 4) {
        const mark = box(cap, '#79678f', 0.058, 0.006, 0.03, 0, 0.073, -0.022)
        mark.rotation.y = 0.2
      }
      col += span - 1
      x += w
    }
  }
  tube(
    parent,
    '#ede1ff',
    [
      [-0.7, 0.27, 0.65],
      [-1.05, 0.19, 0.38],
      [-1.86, 0.184, 0.17],
      [-1.98, 0.114, -0.38],
      [-1.1, 0.2, -0.97],
    ],
    0.041,
  )
  const mouse = group(parent, 2.13, 0.12, 1.17)
  mouse.rotation.y = -0.12
  mouse.userData.action = 'mouse'
  shadow(mouse, 1.26, 1.68, 0, 0.005, 0, 0.74)
  ball(mouse, '#8976ae', 0.392, 0.208, 0.563, 0, 0.18, 0)
  ball(mouse, ivory, 0.39, 0.263, 0.558, 0, 0.228, 0)
  ball(mouse, lilac, 0.059, 0.105, 0.143, 0, 0.454, -0.144)
  tube(
    parent,
    '#5a485f',
    [
      [2.17, 0.235, 0.73],
      [2.18, 0.19, 0.3],
      [1.88, 0.17, -0.05],
      [1.83, 0.12, -0.66],
      [1.17, 0.17, -0.87],
    ],
    0.03,
  )
  return keys
}

function plant(desk) {
  const p = group(desk, -4.37, 0, -1.25)
  p.userData.action = 'plant'
  shadow(p, 2.2, 1.85, 0, 0.01, 0, 0.63)
  cylinder(p, ivory, 0.615, 0.91, 0, 0.47, 0, 0.456)
  ring(p, ivory, 0.579, 0.065, 0, 0.92, 0).rotation.x = Math.PI / 2
  cylinder(p, '#582f34', 0.539, 0.03, 0, 0.93, 0)
  for (let i = 0; i < 34; i++) {
    const a = (i * Math.PI) / 17
    const rib = cylinder(p, '#fce9d0', 0.028, 0.745, Math.sin(a) * 0.53, 0.474, Math.cos(a) * 0.53)
    rib.rotation.order = 'YXZ'
    rib.rotation.y = a
    rib.rotation.x = 0.17
  }
  const leaves = group(p, 0, 0.89, 0)
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4,
      angle = 0.29 + i * 0.064,
      length = 1.06 + 0.92 * (1 - i / 14)
    const leaf = group(leaves)
    leaf.rotation.order = 'YXZ'
    leaf.rotation.y = a
    leaf.rotation.x = angle
    ball(
      leaf,
      ['#359668', '#80c656', '#218461', '#5baa4c'][i % 4],
      0.14,
      length * 0.5,
      0.224,
      0,
      length * 0.46,
      0,
    ).rotation.y = a * 0.33
  }
  return leaves
}
function mug(desk) {
  const p = group(desk, -3.48, 0.01, 1.89)
  p.userData.action = 'coffee'
  p.rotation.y = 0.47
  const glaze = finish('#ffce73', 0.27)
  shadow(p, 1.82, 1.45, 0, 0, 0, 0.72)
  cylinder(p, glaze, 0.472, 0.865, 0, 0.46, 0, 0.44)
  ring(p, glaze, 0.424, 0.055, 0, 0.88, 0).rotation.x = Math.PI / 2
  ring(p, glaze, 0.28, 0.079, -0.481, 0.5, 0)
  cylinder(p, '#562c21', 0.381, 0.027, 0, 0.897, 0)
  ring(p, '#ad6439', 0.345, 0.012, 0, 0.916, 0).rotation.x = Math.PI / 2
  for (const v of [-1, 1]) ball(p, dark, 0.035, 0.076, 0.024, v * 0.163, 0.55, 0.432)
  tube(
    p,
    dark,
    [
      [-0.124, 0.4, 0.441],
      [0, 0.315, 0.459],
      [0.124, 0.4, 0.441],
    ],
    0.019,
  )
  return p
}
function headphones(desk) {
  const p = group(desk, 3.88, 0.02, 1.32)
  p.userData.action = 'audio'
  p.rotation.y = -0.45
  shadow(p, 2.47, 2.4, 0, 0.008, 0, 0.53)
  const rubber = finish('#35354a', 0.73)
  const path = []
  for (let i = 0; i <= 28; i++) {
    const a = -1.78 + (i * 3.56) / 28
    path.push([Math.sin(a) * 0.865, 0.26 + Math.cos(a) * 0.085, -Math.cos(a) * 0.827])
  }
  tube(p, rubber, path, 0.121)
  tube(
    p,
    '#6b6890',
    path.map(([x, y, z]) => [x * 1.075, y + 0.04, z * 1.075]),
    0.072,
  )
  for (const v of [-1, 1]) {
    const ear = group(p, 0.661 * v, 0.42, 0.429)
    ear.rotation.z = v * 0.18
    ear.rotation.y = -v * 0.27
    cylinder(ear, dark, 0.417, 0.357, 0, 0, 0).rotation.z = Math.PI / 2
    cylinder(ear, '#8279bc', 0.338, 0.16, v * 0.201, 0, 0).rotation.z = Math.PI / 2
    cylinder(ear, lilac, 0.281, 0.06, v * 0.287, 0, 0).rotation.z = Math.PI / 2
    ring(ear, rubber, 0.303, 0.132, -v * 0.181, 0, 0).rotation.y = Math.PI / 2
    box(ear, '#686384', 0.14, 0.19, 0.49, v * 0.128, -0.049, -0.41)
  }
  tube(
    desk,
    dark,
    [
      [4.58, 0.3, 1.6],
      [4.82, 0.1, 0.55],
      [4.43, 0.07, 0.19],
      [4.29, 0.07, -0.72],
      [4.11, 0.51, -0.91],
    ],
    0.034,
  )
  return p
}

function lamp(desk) {
  // Tall standing arc floor lamp resting on the floor beside the left edge of the rug
  const p = group(desk, -7.52, -1.365, -0.8)
  p.userData.action = 'lamp'
  shadow(p, 1.85, 1.48, 0, 0.01, 0, 0.56)

  const brass = finish('#d9a774', 0.32, 0.28)
  const brassDark = finish('#aa7648', 0.42, 0.24)
  const marble = finish('#2f2940', 0.48, 0.06)
  const shadeOuter = new T.MeshStandardMaterial({
    color: '#f4edff',
    emissive: '#ffcb6b',
    emissiveIntensity: 0,
    roughness: 0.44,
  })
  const shadeInner = new T.MeshStandardMaterial({
    color: '#fff1cc',
    emissive: '#ffcf70',
    emissiveIntensity: 0,
    roughness: 0.72,
    side: T.BackSide,
  })
  const bulbMat = new T.MeshStandardMaterial({
    color: '#fff9e8',
    emissive: '#ffe094',
    emissiveIntensity: 0,
    roughness: 0.18,
  })
  const switchMat = new T.MeshStandardMaterial({
    color: '#e87a90',
    emissive: '#ffbe55',
    emissiveIntensity: 0,
    roughness: 0.32,
  })

  // Heavy weighted floor base
  cylinder(p, marble, 0.51, 0.15, 0, 0.075, 0, 0.55)
  ring(p, brass, 0.51, 0.022, 0, 0.145, 0).rotation.x = Math.PI / 2
  cylinder(p, brassDark, 0.145, 0.12, 0, 0.19, 0, 0.185)
  // Step-on foot pedal switch on base
  cylinder(p, marble, 0.095, 0.055, 0.28, 0.17, 0.24, 0.105)
  cylinder(p, switchMat, 0.058, 0.032, 0.28, 0.2, 0.24)

  // Tall sweeping brass arc pole curving high over the left side of the desk
  const polePath = [
    [0, 0.2, 0],
    [0, 2.25, 0],
    [0.05, 4.15, 0.03],
    [0.42, 5.32, 0.18],
    [1.08, 5.5, 0.34],
    [1.56, 5.12, 0.44],
    [1.62, 4.72, 0.46],
  ]
  tube(p, brass, polePath, 0.068)
  // Mid-pole brass sleeve collar & upper joint detail
  cylinder(p, brassDark, 0.092, 0.22, 0, 2.35, 0)
  ring(p, brassDark, 0.088, 0.02, 0.05, 4.08, 0.03).rotation.x = Math.PI / 2

  // Swiveling big mid-century dome head hanging high above the left side of the desk
  const head = group(p, 1.62, 4.72, 0.46)
  head.rotation.z = 0.08
  head.rotation.x = -0.05
  ball(head, brassDark, 0.095, 0.095, 0.095, 0, 0, 0)
  cylinder(head, brass, 0.135, 0.2, 0, -0.1, 0, 0.21)
  ring(head, brassDark, 0.17, 0.02, 0, -0.15, 0).rotation.x = Math.PI / 2

  // Big rounded bell shade, open at the bottom (bottom-to-top for outward normals)
  const profile = [
    new T.Vector2(0.62, -0.58),
    new T.Vector2(0.58, -0.46),
    new T.Vector2(0.49, -0.3),
    new T.Vector2(0.36, -0.15),
    new T.Vector2(0.24, -0.05),
    new T.Vector2(0.16, 0),
  ]
  const outerGeo = new T.LatheGeometry(profile, 40)
  const innerGeo = new T.LatheGeometry(
    profile.map((v) => new T.Vector2(Math.max(0.1, v.x - 0.015), v.y + 0.005)),
    40,
  )
  mesh(head, outerGeo, shadeOuter, 0, -0.14, 0)
  const shadeInnerMesh = mesh(head, innerGeo, shadeInner, 0, -0.14, 0)
  shadeInnerMesh.castShadow = false
  shadeInnerMesh.receiveShadow = false

  // Thick brass rim around the bottom lip
  ring(head, brass, 0.62, 0.028, 0, -0.72, 0).rotation.x = Math.PI / 2

  // Big frosted glowing globe bulb inside the shade
  const bulbMesh = ball(head, bulbMat, 0.165, 0.19, 0.165, 0, -0.49, 0)
  bulbMesh.castShadow = false
  bulbMesh.receiveShadow = false

  // Warm wide point light just beneath the shade mouth
  const bulb = new T.PointLight('#ffdca0', 0, 24, 1.2)
  bulb.position.set(0, -0.82, 0)
  head.add(bulb)
  return { group: p, head, light: bulb, shadeOuter, shadeInner, bulbMat, switchMat }
}

export function furniture(parent) {
  const desk = group(parent)
  table(desk)
  const casper = sleepingCat(desk)
  const caps = keys(desk),
    leaves = plant(desk),
    cup = mug(desk),
    phones = headphones(desk),
    lampObj = lamp(desk)
  const {
    group: lampGroup,
    head: lampHead,
    light: bulb,
    shadeOuter,
    shadeInner,
    bulbMat,
    switchMat,
  } = lampObj
  shadow(desk, 2.33, 1.6, -2.94, 0.01, -0.04, 0.72)
  shadow(desk, 3.07, 1.87, 3.12, 0.011, -0.99, 0.74)
  shadow(desk, 2.14, 1.46, -5.14, 0.01, 1.25, 0.65)
  shadow(desk, 2.14, 1.47, 5.18, 0.01, -1.14, 0.71)
  const stand = group(desk, -2.89, 0.01, -0.037)
  stand.rotation.y = 0.57
  box(stand, '#e86875', 1.59, 0.19, 1.04, 0, 0.106, 0, 0.09)
  box(stand, '#ff98a2', 1.51, 0.19, 0.25, 0, 0.272, 0.394, 0.069)
  box(stand, '#e9687e', 0.82, 0.85, 0.31, 0, 0.547, -0.232).rotation.x = -0.2
  const actionStart = {}
  function respond(id, t) {
    actionStart[id] = t
  }
  function animate(t, hover) {
    const age = (id) => Math.min(1, (t - (actionStart[id] ?? -5)) * 1.4)
    const bounce = (id) => Math.sin(Math.PI * age(id))
    casper.animate(t, Math.max(0, t - (actionStart.casper ?? -5)))
    leaves.rotation.z = Math.sin(t * 1.5) * 0.029 + Math.sin(age('plant') * 14) * bounce('plant') * 0.3
    cup.position.y = 0.01 + bounce('coffee') * 0.54 + (hover === 'coffee' ? 0.065 : 0)
    cup.rotation.z = bounce('coffee') * 0.19
    phones.position.y = 0.02 + bounce('audio') * 0.38
    lampHead.rotation.z =
      0.08 + Math.sin(age('lamp') * 9) * 0.1 * bounce('lamp') + (hover === 'lamp' ? 0.05 : 0)
    lampHead.rotation.x = -0.05 + (hover === 'lamp' ? -0.04 : 0)
    lampGroup.position.y = -1.365
    const glow = Math.min(1, bulb.intensity / 12)
    shadeOuter.emissiveIntensity = glow * 0.22
    shadeInner.emissiveIntensity = glow * 1.25
    bulbMat.emissiveIntensity = glow * 1.9
    switchMat.emissiveIntensity = glow * 1.0
    caps.forEach((cap, i) => {
      cap.position.y = 0.345 - Math.max(0, 1 - Math.abs(i / 65 - age('keyboard')) * 14) * 0.079
    })
  }
  return { desk, respond, animate, casper: casper.cat, lampLight: bulb }
}
