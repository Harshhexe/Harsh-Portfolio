import * as T from 'three'
import {
  group,
  box,
  ball,
  cylinder,
  ring,
  paint,
  decal,
  print,
  finish,
  dark,
  ivory,
  lilac,
  purple,
  pink,
  yellow,
} from './shapes'

function screw(p, x, y, z) {
  const metal = finish('#a5a1b4', 0.38, 0.6)
  cylinder(p, metal, 0.041, 0.012, x, y, z).rotation.x = Math.PI / 2
  box(p, dark, 0.056, 0.009, 0.005, x, y, z + 0.007).rotation.z = 0.75
}

function board(p, w, h) {
  const pcb = group(p)
  box(p, '#23675f', w, h, 0.055)
  for (const side of [-1, 1]) {
    for (const v of [-1, 1]) screw(p, side * (w / 2 - 0.11), v * (h / 2 - 0.11), 0.03)
    for (let i = 0; i < 13; i++) {
      const y = (i - 6) * h * 0.061
      box(pcb, '#5caa85', w * 0.78, 0.014, 0.006, 0, y, 0.03)
      box(pcb, '#ebba6b', 0.082, 0.048, 0.018, side * (w * 0.5 - 0.06), y, 0.036)
      if (i % 2 === 0) box(pcb, ivory, 0.09, 0.055, 0.04, side * w * 0.34, y, 0.05)
    }
  }
  const size = Math.min(w, h) * 0.46
  box(pcb, '#172638', size, size, 0.095, 0, 0, 0.08)
  box(pcb, '#354158', size * 0.88, size * 0.88, 0.02, 0, 0, 0.135)
  print(pcb, '</>', '#c3ecde', size * 0.83, size * 0.32, 0, 0, 0.15)
  for (const v of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      box(pcb, dark, w * 0.085, h * 0.105, 0.06, (i - 2.5) * w * 0.12, v * h * 0.353, 0.06)
      box(pcb, '#d7c492', 0.04, 0.07, 0.03, (i - 2.5) * size * 0.14, v * size * 0.51, 0.068)
    }
  }
}
function housing(back, id, w, h, z) {
  const plate = group(back, 0, 0, z)
  const tint = { blink: '#585673', nova: '#75549b', lyrics: '#a44d22' }[id]
  box(plate, tint, w * 0.77, h * 0.74, 0.024)
  for (const x of [-1, 1]) for (const y of [-1, 1]) screw(plate, x * w * 0.34, y * h * 0.32, 0.017)
  const inner = group(plate, 0, 0, 0.02)
  if (id === 'blink') {
    box(inner, dark, 0.76, 1.19, 0.023)
    print(inner, 'Li-ion', '#d7d6ed', 0.63, 0.13, 0, 0.15, 0.014)
    for (let i = 0; i < 5; i++)
      box(inner, '#a19ab2', 0.39 + (i % 3) * 0.074, 0.012, 0.005, 0, -0.16 - i * 0.054, 0.012)
    for (const v of [-1, 1]) ring(inner, '#b9b2c6', 0.097, 0.024, 0.19 * v, 0.714, 0.008)
  } else if (id === 'nova') {
    cylinder(inner, '#483066', 0.875, 0.044, 0, 0, 0).rotation.x = Math.PI / 2
    for (let i = 0; i < 7; i++) {
      const blade = group(inner)
      blade.rotation.z = (i * 2 * Math.PI) / 7
      ball(blade, '#8970bc', 0.18, 0.34, 0.043, 0, 0.495, 0.035).rotation.z = 0.4
    }
    cylinder(inner, dark, 0.208, 0.075, 0, 0, 0.06).rotation.x = Math.PI / 2
    for (const v of [-1, 1])
      for (let j = 0; j < 9; j++)
        box(inner, '#412b58', 0.151, 0.05, 0.03, v * 1.055, (j - 4) * 0.14, 0.02)
  } else {
    for (const x of [-0.4, 0.4]) {
      cylinder(inner, dark, 0.34, 0.04, x, 0.06, 0.03).rotation.x = Math.PI / 2
      ring(inner, '#c79463', 0.26, 0.037, x, 0.06, 0.057)
      cylinder(inner, ivory, 0.09, 0.07, x, 0.06, 0.039).rotation.x = Math.PI / 2
    }
    box(inner, '#ffc95e', 1.3, 0.074, 0.045, 0, -0.41, 0.01)
  }
}
function device(parent, id, w, h, depth) {
  const root = group(parent)
  root.userData.id = id
  const parts = [group(root, 0, 0, depth / 2), group(root), group(root, 0, 0, -depth / 2)]
  parts.forEach((p, i) => {
    p.userData.layer = i
    p.userData.home = p.position.z
  })
  return { root, parts, w, h, depth, animate: () => {} }
}

function electronicDevice(parent, id, w, h, depth) {
  const model = device(parent, id, w, h, depth)
  const [, circuit, back] = model.parts
  board(circuit, w * 0.9, h * 0.91)
  housing(back, id, w, h, { nova: 0.595, blink: 0.08, lyrics: 0.18 }[id])
  return model
}

function faceTexture(closed, smile) {
  return paint(768, 534, (c, w, h) => {
    c.beginPath()
    c.roundRect(0, 0, w, h, 63)
    c.clip()
    const grad = c.createLinearGradient(0, 0, 120, h)
    grad.addColorStop(0, '#141329')
    grad.addColorStop(0.52, '#242340')
    grad.addColorStop(1, '#373554')
    c.fillStyle = grad
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#ffffff0b'
    for (let y = 0; y < h; y += 6) c.fillRect(0, y, w, 2)
    c.fillStyle = '#ffffff0c'
    c.beginPath()
    c.moveTo(0, 0)
    c.lineTo(490, 0)
    c.lineTo(0, 280)
    c.fill()
    c.fillStyle = '#ffffff1c'
    c.beginPath()
    c.roundRect(40, 34, 154, 14, 7)
    c.fill()
    function pixel(x, y, width, height, color) {
      c.shadowColor = color
      c.shadowBlur = 22
      c.fillStyle = color
      c.fillRect(x, y, width, height)
    }
    const green = '#88ffdf'
    for (const x of [227, 541]) {
      if (closed) pixel(x - 41, 235, 82, 20, green)
      else if (smile) {
        pixel(x - 40, 213, 20, 40, green)
        pixel(x - 20, 193, 40, 20, green)
        pixel(x + 20, 213, 20, 40, green)
      } else {
        pixel(x - 26, 167, 52, 106, green)
        pixel(x - 16, 157, 32, 126, green)
      }
      pixel(x + (x < 300 ? -89 : 20), 304, 69, 22, '#ff95bb')
    }
    for (const [x, y, a, b] of [
      [318, 300, 21, 32],
      [339, 330, 22, 19],
      [361, 349, 46, 19],
      [407, 330, 22, 19],
      [429, 300, 21, 32],
    ])
      pixel(x, y, a, b, green)
  })
}
export function computer(parent) {
  const d = electronicDevice(parent, 'nova', 3.45, 2.96, 1.02)
  const [front, , back] = d.parts
  box(back, '#9580d3', 3.27, 2.76, 1.36, 0, 0, -0.1, 0.26)
  box(back, '#8268bc', 3.37, 2.86, 0.15, 0, 0, 0.36, 0.065)
  box(back, '#bda2fc', 3.36, 2.83, 0.23, 0, 0, 0.23, 0.11)
  for (let i = -6; i <= 6; i++) {
    box(back, purple, 0.076, 0.6, 0.018, i * 0.155, 0.55, -0.782)
    for (const v of [-1, 1]) box(back, '#65498f', 0.016, 0.52, 0.048, v * 1.636, 0.52, i * 0.069 - 0.18)
  }
  box(back, '#7558a8', 2.48, 0.34, 1.52, 0, -1.44, 0.04, 0.13)
  box(back, '#af96e7', 2.75, 0.23, 1.73, 0, -1.59, 0.04, 0.105)
  box(front, '#bca1f9', 3.45, 2.96, 1.14, 0, 0, 0.01, 0.235)
  box(front, '#9072ce', 3.09, 2.29, 0.19, 0, 0.19, 0.533, 0.095)
  box(front, '#544773', 2.98, 2.18, 0.18, 0, 0.19, 0.585, 0.09)
  box(front, finish(dark, 0.2), 2.88, 2.08, 0.2, 0, 0.19, 0.62, 0.1)
  const expressions = [faceTexture(), faceTexture(true), faceTexture(false, true)]
  const face = decal(front, expressions[0], 2.79, 1.99, 0, 0.19, 0.725)
  for (let i = 0; i < 6; i++) box(front, '#68558b', 0.052, 0.204, 0.03, -1.28 + i * 0.108, -1.115, 0.577)
  box(front, '#8566b8', 0.85, 0.095, 0.03, 0.39, -1.11, 0.575)
  box(front, dark, 0.77, 0.038, 0.02, 0.39, -1.11, 0.59)
  ball(front, new T.MeshBasicMaterial({ color: '#9affce' }), 0.049, 0.049, 0.029, 0.99, -1.115, 0.589)
  cylinder(front, purple, 0.162, 0.06, 1.31, -1.11, 0.585).rotation.x = Math.PI / 2
  cylinder(front, '#ffe8b7', 0.121, 0.094, 1.31, -1.11, 0.62).rotation.x = Math.PI / 2
  for (const v of [-1, 1]) screw(front, v * 1.3, 1.17, -0.567)
  d.animate = (t, active) => {
    face.material.map = expressions[t % 4.5 > 4.32 ? 1 : active ? 2 : 0]
  }
  return d
}

export function phone(parent) {
  const d = electronicDevice(parent, 'blink', 1.33, 2.47, 0.14)
  const [front, , back] = d.parts
  box(back, '#6a6891', 1.33, 2.47, 0.17, 0, 0, -0.008, 0.084)
  box(back, '#b4b6ef', 1.29, 2.43, 0.055, 0, 0, -0.084)
  box(back, '#938dbd', 0.62, 0.64, 0.1, 0.248, 0.83, -0.14)
  for (const y of [0.7, 0.96])
    cylinder(back, dark, 0.118, 0.065, 0.32, y, -0.202).rotation.x = Math.PI / 2
  box(front, finish('#444158', 0.24, 0.45), 1.34, 2.48, 0.15, 0, 0, 0, 0.074)
  box(front, '#12151b', 1.28, 2.43, 0.07, 0, 0, 0.06)
  box(front, '#817f94', 0.038, 0.39, 0.072, 0.671, 0.32, 0)
  const tex = paint(320, 628, (c, w, h) => {
    c.beginPath()
    c.roundRect(0, 0, w, h, 34)
    c.clip()
    const g = c.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, '#242923')
    g.addColorStop(0.19, '#111310')
    g.addColorStop(0.62, '#111310')
    g.addColorStop(1, '#293a21')
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#060707'
    c.beginPath()
    c.roundRect(114, 12, 92, 24, 12)
    c.fill()
    c.fillStyle = 'white'
    c.font = 'bold 17px Arial'
    c.fillText('9:41', 24, 32)
    c.fillRect(265, 19, 26, 12)
    c.textAlign = 'center'
    c.font = '900 53px Arial'
    c.fillText('BLINK', 160, 411)
    c.fillStyle = '#d5ff8a'
    c.beginPath()
    c.roundRect(81, 500, 158, 52, 30)
    c.fill()
    c.fillStyle = '#192516'
    c.font = 'bold 25px monospace'
    c.fillText('10:00', 160, 534)
    c.fillStyle = 'white'
    c.fillRect(104, 601, 112, 6)
  })
  decal(front, tex, 1.207, 2.34, 0, 0, 0.097)
  const icon = new T.TextureLoader().load('/blink.png')
  icon.colorSpace = T.SRGBColorSpace
  const eye = decal(front, icon, 0.82, 0.82, 0, 0.27, 0.1)
  d.animate = (t, active) => {
    eye.scale.y = 0.82 * (active ? 1.1 : 1 + 0.025 * Math.sin(t * 3))
  }
  return d
}

export function player(parent) {
  const d = electronicDevice(parent, 'lyrics', 2.4, 1.91, 0.35)
  const [front, , back] = d.parts
  box(back, '#df6321', 2.38, 1.9, 0.42, 0, 0, -0.05, 0.11)
  box(back, '#66332c', 2.39, 1.87, 0.06, 0, 0, 0.15)
  for (let i = 0; i < 8; i++) box(back, dark, 0.7, 0.04, 0.022, 0, i * 0.091 - 0.36, -0.26)
  box(front, '#ff8e2e', 2.42, 1.92, 0.35, 0, 0, 0.012, 0.14)
  box(front, '#ffb345', 2.27, 1.69, 0.093, 0, -0.027, 0.174, 0.046)
  box(front, '#693732', 2.01, 1.067, 0.077, 0, 0.082, 0.229, 0.038)
  box(front, ivory, 1.9, 0.959, 0.042, 0, 0.083, 0.267)
  for (let i = 0; i < 3; i++)
    box(front, [pink, '#ff9036', yellow][i], 1.89, 0.07, 0.006, 0, -0.29 + i * 0.07, 0.29)
  box(front, dark, 1.53, 0.51, 0.048, 0, 0.112, 0.31)
  const reels = []
  for (const v of [-1, 1]) {
    const reel = group(front, v * 0.48, 0.11, 0.343)
    reels.push(reel)
    ring(reel, ivory, 0.146, 0.041, 0, 0, 0)
    for (let j = 0; j < 6; j++) {
      const tooth = group(reel)
      tooth.rotation.z = (j * Math.PI) / 3
      box(tooth, ivory, 0.043, 0.074, 0.027, 0, 0.108, 0.008)
    }
  }
  print(front, 'STEREO', dark, 0.566, 0.13, -0.57, 0.464, 0.302)
  for (let i = 0; i < 8; i++) box(front, dark, 0.037, 0.186, 0.018, 0.3 + i * 0.089, -0.578, 0.222)
  print(front, 'PLAY ▶', dark, 0.77, 0.16, -0.54, -0.576, 0.23)
  for (let i = 0; i < 5; i++)
    box(back, i === 4 ? '#fc5052' : dark, 0.276, 0.171, 0.309, i * 0.326 - 0.68, 1, -0.046)
  for (const side of [-1, 1]) for (const v of [-1, 1]) screw(front, side * 1.019, 0.713 * v, 0.23)
  let lastTime = 0
  d.animate = (t, active) => {
    const delta = Math.min(t - lastTime, 0.1)
    reels.forEach((o) => (o.rotation.z -= delta * (active ? 2 : 0.35)))
    lastTime = t
  }
  return d
}

function projectTexture(name) {
  const texture = new T.TextureLoader().load('/projects/' + name)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

export function sockBox(parent) {
  const model = device(parent, 'socks', 1.48, 1.91, 0.28)
  const [front, tray, back] = model.parts
  const berry = '#a62252'
  const blush = '#ffc0d2'
  const photo = projectTexture('socks-pair.webp')
  box(front, berry, 1.48, 1.91, 0.24, 0, 0, 0, 0.075)
  box(front, '#c23766', 1.36, 1.78, 0.026, 0, 0, 0.12, 0.037)
  box(front, blush, 1.13, 1.08, 0.057, 0, -0.207, 0.138, 0.03)
  decal(front, photo, 1.015, 1.015, 0, -0.207, 0.17)
  decal(front, projectTexture('socks-logo.png'), 1.19, 0.574, 0, 0.566, 0.151)
  print(front, 'MIX & MATCH', '#fff5e6', 0.88, 0.114, 0, -0.805, 0.149)

  box(tray, '#f1acbd', 1.38, 1.82, 0.09, 0, 0, 0, 0.04)
  for (const [index, x] of [-0.31, 0.31].entries()) {
    const swatch = group(tray, x, 0.01, 0.086)
    swatch.rotation.z = index === 0 ? 0.1 : -0.1
    box(swatch, index ? '#fce6d5' : '#fa91aa', 0.52, 1.36, 0.062)
    for (let stripe = 0; stripe < 6; stripe++) {
      box(swatch, index ? '#db6f7d' : '#a03367', 0.478, 0.085, 0.012, 0, stripe * 0.16 - 0.48, 0.038)
    }
    box(swatch, ivory, 0.544, 0.23, 0.076, 0, 0.1, 0.02)
    print(swatch, index ? 'R' : 'L', berry, 0.12, 0.13, 0, 0.1, 0.06)
  }
  box(back, berry, 1.48, 1.91, 0.24, 0, 0, -0.008, 0.07)
  box(back, '#812040', 1.23, 1.65, 0.022, 0, 0, 0.117, 0.04)
  box(back, ivory, 0.85, 1.16, 0.032, 0, 0, 0.151, 0.031)
  print(back, 'SOCK CLUB', berry, 0.74, 0.12, 0, 0.33, 0.174)
  for (let row = 0; row < 5; row++) {
    box(back, '#d3949a', 0.61 - (row % 3) * 0.084, 0.017, 0.008, 0, 0.145 - row * 0.082, 0.174)
  }
  return model
}

export function brandBook(parent) {
  const model = device(parent, 'uncommon', 1.62, 2.05, 0.27)
  const [cover, pages, back] = model.parts
  const red = '#b71d32'
  const paper = '#f5e9d6'
  box(cover, red, 1.62, 2.05, 0.089, 0, 0, 0.029, 0.033)
  const stripes = paint(352, 464, (ctx, w, h) => {
    ctx.fillStyle = '#ad1e32'
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = '#ed333e'
    for (let x = 0; x < w; x += 44) ctx.fillRect(x, 0, 21, h)
  })
  decal(cover, stripes, 1.5, 1.943, 0.013, 0, 0.078)
  decal(cover, projectTexture('uncommon-wordmark.svg'), 1.22, 0.843, 0.046, 0.095, 0.082)
  print(cover, 'THE PORTFOLIO', '#ffdfc9', 0.9, 0.109, 0.053, -0.773, 0.082)

  box(pages, paper, 1.53, 1.97, 0.143, 0.016, 0, 0, 0.029)
  const spread = paint(420, 540, (ctx, w, h) => {
    ctx.fillStyle = '#f4eee4'
    ctx.fillRect(0, 0, w, h)
    ctx.font = 'bold 42px Georgia'
    ctx.fillStyle = '#241915'
    ctx.fillText('The portfolio.', 34, 74)
    const palette = ['#d07b55', '#75899a', '#f19ab5', '#94a887', '#8380a3']
    const names = ['Proteiin Mate', 'CoreScale', 'Oh My Socks!', 'Ride Mate', 'PM Console']
    names.forEach((name, row) => {
      const y = 100 + row * 78
      ctx.fillStyle = palette[row]
      ctx.fillRect(35, y, 95, 55)
      ctx.fillStyle = '#241915'
      ctx.font = 'bold 23px sans-serif'
      ctx.fillText(name, 152, y + 25)
      ctx.fillStyle = '#cec2b4'
      ctx.fillRect(152, y + 40, 106 + (row % 3) * 28, 4)
    })
  })
  decal(pages, spread, 1.41, 1.83, 0.017, 0, 0.077)
  for (let row = 0; row < 5; row++) {
    box(back, paper, 1.5, 0.85, 0.024, 0, -0.16, 0.091 + row * 0.004, 0.006)
  }
  box(back, '#8e172d', 1.62, 2.05, 0.102, 0, 0, 0.035, 0.037)
  box(back, '#84172c', 0.16, 2.05, 0.39, -0.74, 0, 0.133, 0.052)
  box(back, paper, 1.12, 1.34, 0.03, 0.091, -0.051, 0.12)
  print(back, '▲', '#292021', 0.77, 0.31, 0.091, 0.154, 0.144)
  print(back, 'VERCEL', '#292021', 0.71, 0.13, 0.091, -0.135, 0.144)
  return model
}
