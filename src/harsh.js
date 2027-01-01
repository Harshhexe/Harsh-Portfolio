import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { group, paint, decal, shadow } from './shapes'

const V = 0.095 // Crisp tactile voxel size
const voxelGeo = new RoundedBoxGeometry(V * 0.992, V * 0.992, V * 0.992, 1, V * 0.11)

// Deterministic subtle tonal variation so flat voxel clusters look handcrafted
function jitterColor(hex, x, y, z, amount = 0.022) {
  const c = new T.Color(hex)
  const h = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453
  const f = (h - Math.floor(h) - 0.5) * 2 * amount
  c.offsetHSL(0, 0, f)
  return c
}

// Grid-keyed voxel batch: writing the same cell overwrites it so z-fighting is impossible.
function makeBatch(materialOpts = {}) {
  const cells = new Map()
  const key = (x, y, z) => `${x},${y},${z}`
  return {
    set(x, y, z, color, jitter = 0.02, sx = 1, sy = 1, sz = 1) {
      cells.set(key(x, y, z), { x, y, z, color, jitter, sx, sy, sz })
    },
    del(x, y, z) {
      cells.delete(key(x, y, z))
    },
    box(x0, x1, y0, y1, z0, z1, color, jitter = 0.02) {
      for (let x = x0; x <= x1; x++)
        for (let y = y0; y <= y1; y++)
          for (let z = z0; z <= z1; z++)
            cells.set(key(x, y, z), { x, y, z, color, jitter, sx: 1, sy: 1, sz: 1 })
    },
    build(parent, cast = true, offsetX = 0, offsetY = 0, offsetZ = 0) {
      const items = [...cells.values()]
      const mat = new T.MeshStandardMaterial({
        roughness: 0.58,
        metalness: 0.02,
        ...materialOpts,
      })
      const mesh = new T.InstancedMesh(voxelGeo, mat, items.length)
      mesh.castShadow = cast
      mesh.receiveShadow = cast
      const dummy = new T.Object3D()
      items.forEach((it, i) => {
        dummy.position.set((it.x + offsetX) * V, (it.y + offsetY) * V, (it.z + offsetZ) * V)
        dummy.scale.set(it.sx, it.sy, it.sz)
        dummy.updateMatrix()
        mesh.setMatrixAt(i, dummy.matrix)
        mesh.setColorAt(
          i,
          it.jitter ? jitterColor(it.color, it.x, it.y, it.z, it.jitter) : new T.Color(it.color),
        )
      })
      mesh.instanceMatrix.needsUpdate = true
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
      parent.add(mesh)
      return mesh
    },
  }
}

function crtTexture() {
  return paint(128, 96, (c, w, h) => {
    c.fillStyle = '#151329'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#ffffff0d'
    for (let y = 0; y < h; y += 6) c.fillRect(0, y, w, 2)
    const blocks = [
      [14, 16, 48, 8, '#b69cff'],
      [14, 30, 82, 8, '#88ffdf'],
      [26, 44, 62, 8, '#ffce73'],
      [26, 58, 44, 8, '#88ffdf'],
      [14, 72, 26, 8, '#ff7c95'],
    ]
    for (const [x, y, bw, bh, col] of blocks) {
      c.fillStyle = col
      c.fillRect(x, y, bw, bh)
    }
    c.fillStyle = '#88ffdf'
    c.fillRect(46, 72, 12, 8)
  })
}

export function harshCharacter(parent) {
  const root = group(parent, 18, -1.25, 0)
  root.visible = false
  const actor = group(root)
  actor.userData.action = 'harsh'

  // Palette matching the exact pixel Portrait in src/main.jsx
  const HAIR = '#26223a'
  const HAIR_DK = '#1b172c'
  const HAIR_HI = '#544868'
  const SKIN = '#ffbc83'
  const SKIN_SH = '#e89d65'
  const BLUSH = '#f28f8b'
  const EYE = '#161224'
  const EYE_HI = '#fff3cb'
  const HOODIE = '#956cfb'
  const HOODIE_DK = '#7045db'
  const HOODIE_HI = '#ae8dff'
  const CREAM = '#fff3cb'
  const PANTS = '#2d2846'
  const PANTS_HI = '#3f3860'
  const MUG = '#ffce73'
  const COFFEE = '#562c21'

  // Warm local stage light so the voxel diorama pops in both modes
  const stageLight = new T.PointLight('#ffdca8', 0, 12, 1.3)
  stageLight.position.set(2.4, 3.8, 3.2)
  root.add(stageLight)

  // ── 1. CHUNKY VOXEL DIORAMA ISLAND ──────────────────────────────────────
  const island = makeBatch({ roughness: 0.72 })
  for (let x = -9; x <= 9; x++) {
    for (let z = -9; z <= 9; z++) {
      if (Math.abs(x) === 9 && Math.abs(z) === 9) continue
      const checker = (x + z + 40) % 2 === 0
      island.set(x, 0, z, checker ? '#f3eeff' : '#e4dcff', 0.014)
    }
  }
  for (let x = -9; x <= 9; x++) {
    for (let z = -9; z <= 9; z++) {
      if (Math.abs(x) === 9 && Math.abs(z) === 9) continue
      island.set(x, -1, z, '#362f54', 0.02)
    }
  }
  island.box(-8, 8, -2, -2, -8, 8, '#282240', 0.02)
  island.box(-7, 7, -3, -3, -7, 7, '#1d1830', 0.02)
  for (const s of [-1, 1]) {
    for (const sz of [-1, 1]) {
      island.set(s * 8, -2, sz * 8, '#463d6d', 0.015)
    }
  }

  // Cute grounded voxel plant on back-left corner
  island.box(-7, -5, 1, 3, -7, -5, '#f5eee3', 0.015)
  island.set(-6, 3, -6, '#582f34', 0.01)
  for (const [lx, ly, lz, col] of [
    [-6, 4, -6, '#218461'],
    [-6, 5, -6, '#359668'],
    [-7, 5, -6, '#80c656'],
    [-5, 5, -6, '#5baa4c'],
    [-6, 5, -7, '#359668'],
    [-6, 5, -5, '#5baa4c'],
    [-6, 6, -6, '#80c656'],
    [-7, 6, -5, '#359668'],
    [-5, 6, -7, '#80c656'],
    [-6, 7, -5, '#5baa4c'],
  ]) {
    island.set(lx, ly, lz, col, 0.02)
  }

  // Stack of project-colored voxel books on front-left corner
  island.box(-7, -4, 1, 1, 4, 6, '#dd537e', 0.018) // Oh My Socks!
  island.box(-7, -4, 2, 2, 4, 5, '#ff8c39', 0.018) // Liquid Lyrics
  island.box(-6, -4, 3, 3, 4, 5, '#98db43', 0.018) // Blink
  island.box(-6, -5, 4, 4, 4, 5, '#df333b', 0.018) // Uncommon Co.
  island.build(root, true, 0, -0.5, 0)

  // Mini retro voxel CRT computer on right-back corner (echoes Nova!)
  const crt = group(root, 6.2 * V, 0, -4.8 * V)
  crt.rotation.y = -0.52
  const crtV = makeBatch({ roughness: 0.45 })
  crtV.box(-2, 2, 0, 0, -2, 1, '#7558a8', 0.018)
  crtV.box(-2, 2, 1, 5, -2, 1, '#bca1f9', 0.018)
  crtV.box(-2, 2, 1, 5, -3, -3, '#9580d3', 0.018)
  crtV.box(-1, 1, 2, 4, 1, 1, '#222038', 0.008)
  crtV.box(-2, 2, 0, 0, 2, 3, '#e5daff', 0.01)
  crtV.set(-1, 0, 2, '#956cfb', 0)
  crtV.set(1, 0, 3, '#ffce73', 0)
  crtV.build(crt, true, 0, 0.5, 0)
  const screenTex = crtTexture()
  const crtGlowMat = new T.MeshBasicMaterial({ map: screenTex })
  const screenPlane = decal(crt, screenTex, 3.2 * V, 2.35 * V, 0, 3.5 * V, 1.54 * V)
  screenPlane.material = crtGlowMat
  crtGlowMat.color.set('#e8fff8')

  // Glowing neon edge strip on the rim of the island
  const strip = makeBatch({
    emissive: '#956cfb',
    emissiveIntensity: 0.5,
    roughness: 0.2,
  })
  for (let x = -7; x <= 7; x++) strip.set(x, -1.5, 9.05, '#b69cff', 0, 1, 0.34, 0.3)
  for (let z = -7; z <= 7; z++) {
    strip.set(-9.05, -1.5, z, '#b69cff', 0, 0.3, 0.34, 1)
    strip.set(9.05, -1.5, z, '#b69cff', 0, 0.3, 0.34, 1)
  }
  const stripMesh = strip.build(root, false)

  shadow(root, 1.65, 1.2, 0, 0.02, 0.05, 0.38)

  // ── 2. LEGS & CHUNKY PIXEL SNEAKERS ─────────────────────────────────────
  const legs = makeBatch({ roughness: 0.68 })
  // Left leg (slightly forward)
  legs.box(-3, -1, 2, 8, -1, 1, PANTS, 0.022)
  legs.set(-2, 5, 1, PANTS_HI, 0.01)
  legs.box(-3, -1, 0, 0, -1, 2, CREAM, 0.01)
  legs.box(-3, -1, 1, 1, -1, 2, HAIR, 0.015)
  legs.box(-3, -1, 2, 2, -1, 1, HAIR, 0.015)
  legs.box(-3, -1, 1, 1, 2, 2, HOODIE, 0.01)
  legs.set(-2, 2, 1, CREAM, 0)

  // Right leg (slightly back)
  legs.box(1, 3, 2, 8, -2, 0, PANTS, 0.022)
  legs.set(2, 5, 0, PANTS_HI, 0.01)
  legs.box(1, 3, 0, 0, -2, 1, CREAM, 0.01)
  legs.box(1, 3, 1, 1, -2, 1, HAIR, 0.015)
  legs.box(1, 3, 2, 2, -2, 0, HAIR, 0.015)
  legs.box(1, 3, 1, 1, 1, 1, HOODIE, 0.01)
  legs.set(2, 2, 0, CREAM, 0)
  legs.build(actor, true, 0, 0.5, 0)

  // ── 3. TORSO (PURPLE HOODIE + NECK HEADPHONES) ──────────────────────────
  const torso = group(actor, 0, 9 * V, 0)
  const body = makeBatch({ roughness: 0.62 })
  body.box(-4, 4, 0, 0, -2, 2, HOODIE_DK, 0.02)
  for (let y = 1; y <= 8; y++) {
    for (let x = -4; x <= 4; x++) {
      for (let z = -2; z <= 2; z++) {
        if (Math.abs(x) === 4 && Math.abs(z) === 2 && (y === 1 || y === 8)) continue
        let col = HOODIE
        if (y === 8 && z === -2) col = HOODIE_DK
        else if (y >= 7 && Math.abs(x) >= 3) col = HOODIE_HI
        body.set(x, y, z, col, 0.024)
      }
    }
  }
  // Kangaroo front pocket
  body.box(-2, 2, 2, 4, 3, 3, HOODIE_DK, 0.018)
  body.set(-2, 4, 3, HOODIE, 0)
  body.set(2, 4, 3, HOODIE, 0)
  // Cream drawstrings
  for (const s of [-1, 1]) {
    body.set(s, 7, 3, CREAM, 0)
    body.set(s, 6, 3, CREAM, 0)
    body.set(s, 5, 3, '#e8dab0', 0)
  }
  // Mint pixel chest badge
  body.set(2, 6, 3, '#88ffdf', 0)
  // Draped hood behind shoulders
  body.box(-3, 3, 7, 9, -3, -3, HOODIE_DK, 0.02)
  body.box(-2, 2, 8, 9, -4, -4, HOODIE, 0.02)
  // Neck
  body.box(-1, 1, 9, 9, -1, 1, SKIN_SH, 0.015)
  // Headphones resting around neck
  for (const s of [-1, 1]) {
    body.box(s * 3, s * 3, 8, 9, 1, 2, '#35354a', 0.015)
    body.set(s * 3, 8, 2, '#8279bc', 0)
    body.set(s * 2, 8, 2, '#a48aea', 0)
  }
  body.box(-2, 2, 9, 9, -2, -2, '#6b6890', 0.015)
  body.build(torso, true, 0, 0.5, 0)

  // ── 4. LEFT ARM + PIXEL YELLOW SMILEY MUG (zero overlaps!) ──────────────
  const leftArm = group(torso, -5 * V, 7.5 * V, 0)
  const la = makeBatch({ roughness: 0.62 })
  // Shoulder + sleeve
  la.box(-1, 0, -3, 0, -1, 1, HOODIE, 0.022)
  // Ribbed cuff (separate row below sleeve!)
  la.box(-1, 0, -4, -4, -1, 1, HOODIE_DK, 0.018)
  // Hand reaching neatly forward to hold the mug
  la.box(-1, 0, -4, -3, 2, 2, SKIN, 0.018)
  // Yellow coffee mug cleanly in front of hand (z = 3..5)
  la.box(-2, 0, -4, -1, 3, 5, MUG, 0.015)
  // Coffee top overwrites the center voxel cleanly (no z-fighting!)
  la.set(-1, -1, 4, COFFEE, 0)
  // Handle attached on left exterior
  la.set(-3, -2, 4, MUG, 0)
  la.set(-3, -3, 4, MUG, 0)
  la.build(leftArm, true, 0, 0.5, 0)
  // Crisp tiny smiley pixels on front face of mug (well clear of z=5.5)
  const mugFace = makeBatch({ roughness: 0.4 })
  mugFace.set(-2, -2, 5.56, EYE, 0, 0.42, 0.5, 0.16)
  mugFace.set(0, -2, 5.56, EYE, 0, 0.42, 0.5, 0.16)
  mugFace.set(-1, -3, 5.56, EYE, 0, 0.68, 0.28, 0.16)
  mugFace.build(leftArm, false, 0, 0.5, 0)

  // Rising pixel steam cubes above the mug
  const steamCubes = []
  for (let i = 0; i < 4; i++) {
    const s = new T.Mesh(
      new RoundedBoxGeometry(V * 0.62, V * 0.62, V * 0.62, 1, V * 0.08),
      new T.MeshStandardMaterial({
        color: '#ffffff',
        emissive: '#ffffff',
        emissiveIntensity: 0.15,
        transparent: true,
        opacity: 0.72,
        roughness: 0.9,
      }),
    )
    s.position.set((-1 + (i % 2 ? 0.45 : -0.35)) * V, 0, 4 * V)
    leftArm.add(s)
    steamCubes.push(s)
  }

  // ── 5. RIGHT ARM (CLEAN GRID-ALIGNED WAVING HAND — zero gaps/overlap!) ──
  const rightArm = group(torso, 4.5 * V, 7.5 * V, 0)
  const ra = makeBatch({ roughness: 0.62 })
  // Solid shoulder cap tucked cleanly inside torso shoulder seam
  ra.box(0, 1, -1, 0, -1, 0, HOODIE, 0.02)
  // Upper raised sleeve going straight up
  ra.box(1, 2, 0, 2, -1, 0, HOODIE, 0.022)
  // Crisp cuff row (separate from sleeve!)
  ra.box(1, 2, 3, 3, -1, 0, HOODIE_DK, 0.018)
  // Clean chunky skin palm aligned on pure integer grid (zero lopsided offsets!)
  ra.box(1, 2, 4, 5, -1, 0, SKIN, 0.016)
  // Clean thumb on inner left edge facing Harsh
  ra.set(0, 4, 0, SKIN_SH, 0.01)
  // Clean chunky fingers aligned flush on top of palm (z = 0 & slightly solid)
  ra.set(1, 6, 0, SKIN, 0.01)
  ra.set(2, 6, 0, SKIN, 0.01)
  ra.set(1, 7, 0, SKIN, 0.01)
  ra.set(2, 7, 0, SKIN, 0.01)
  // Tiny subtle side pinky bump for friendly open-wave silhouette
  ra.set(3, 5, 0, SKIN, 0.01)
  ra.build(rightArm, true, 0.5, 0.5, 0.5)

  // ── 6. SOLID GRID-EXACT 3D VOXEL HEAD (ZERO OVERLAP / ZERO HOLES!) ─────
  const head = group(torso, 0, 10 * V, 0)
  const hd = makeBatch({ roughness: 0.56 })

  // Step A: Solid rounded skin head core (x: 1..12, y: 0..10, z: -3..3)
  hd.box(1, 12, 1, 10, -3, 3, SKIN, 0.018)
  // Rounded tapered chin (completely solid underneath — no hollow gap!)
  hd.box(2, 11, 0, 0, -2, 3, SKIN, 0.018)

  // Step B: Outer sculpted dark hair shell (back, top, sides — cleanly overwrites skin!)
  // Back hair wall (z = -3..-4)
  hd.box(1, 12, 2, 11, -3, -3, HAIR, 0.025)
  hd.box(2, 11, 1, 10, -4, -4, HAIR_DK, 0.022)
  hd.box(2, 11, 0, 0, -3, -3, HAIR_DK, 0.02)
  // Left & right side hair walls (tapered nicely around ears!)
  hd.box(1, 1, 5, 10, -3, 3, HAIR, 0.025)
  hd.box(12, 12, 5, 10, -3, 3, HAIR, 0.025)
  hd.box(1, 1, 2, 4, -3, 0, HAIR, 0.024)
  hd.box(12, 12, 2, 4, -3, 0, HAIR, 0.024)
  // Sideburn pixels framing the front face
  hd.box(1, 1, 3, 4, 2, 3, HAIR, 0.022)
  hd.box(12, 12, 3, 4, 2, 3, HAIR, 0.022)
  // Full rounded crown & messy top tufts
  hd.box(1, 12, 9, 11, -3, 3, HAIR, 0.026)
  hd.box(2, 11, 12, 12, -2, 2, HAIR, 0.024)
  hd.box(3, 10, 13, 13, -1, 1, HAIR, 0.02)
  // Trim outer sharp front-top corners for a crisp rounded silhouette
  for (const cx of [1, 12]) {
    hd.del(cx, 11, 3)
    hd.del(cx, 11, -3)
    hd.del(cx, 1, 3)
  }
  // Hair highlights matching #544868 from the pixel Portrait
  for (const [hx, hy, hz] of [
    [4, 12, 2],
    [5, 12, 2],
    [4, 11, 3],
    [8, 13, 1],
    [9, 12, 1],
    [9, 11, 3],
    [3, 12, 0],
    [10, 11, -1],
    [5, 13, 0],
  ]) {
    hd.set(hx, hy, hz, HAIR_HI, 0.015)
  }

  // Step C: Exact Portrait bangs shaping across the forehead (z = 3)
  hd.set(2, 9, 3, HAIR, 0.02)
  hd.set(3, 9, 3, HAIR, 0.02)
  hd.set(4, 9, 3, HAIR, 0.02)
  hd.set(9, 9, 3, HAIR, 0.02)
  hd.set(10, 9, 3, HAIR, 0.02)
  hd.set(11, 9, 3, HAIR, 0.02)
  hd.set(5, 8, 3, SKIN, 0.015)
  hd.set(6, 8, 3, SKIN, 0.015)
  hd.set(7, 8, 3, SKIN, 0.015)
  hd.set(8, 8, 3, SKIN, 0.015)
  hd.set(2, 8, 3, HAIR, 0.02)
  hd.set(3, 8, 3, HAIR, 0.02)
  hd.set(10, 8, 3, HAIR, 0.02)
  hd.set(11, 8, 3, HAIR, 0.02)
  hd.set(2, 7, 3, HAIR, 0.02)
  hd.set(11, 7, 3, HAIR, 0.02)

  // Step D: Cute cheeks, flush smile & clean tiny ears (NO floating half-voxels!)
  hd.set(3, 3, 3, BLUSH, 0.01)
  hd.set(10, 3, 3, BLUSH, 0.01)
  // Soft subtle nose tone flush on center
  hd.set(6, 3, 3, SKIN_SH, 0.008)
  hd.set(7, 3, 3, SKIN_SH, 0.008)
  // Crisp cute mouth smile pixels
  hd.set(5, 2, 3, '#7a454d', 0.008)
  hd.set(6, 2, 3, '#5a323c', 0.008)
  hd.set(7, 2, 3, '#5a323c', 0.008)
  hd.set(8, 2, 3, '#7a454d', 0.008)
  // Cute ears cleanly seated on the outer sides
  for (const [ex, shadeX] of [
    [0, 0],
    [13, 13],
  ]) {
    hd.set(ex, 3, 0, SKIN, 0.012)
    hd.set(ex, 4, 0, SKIN, 0.012)
    hd.set(shadeX, 3, 1, SKIN_SH, 0.01)
  }
  // Center the 14-wide head (x = 0..13) cleanly at x = 0 via offsetX = -6.5
  hd.build(head, true, -6.5, 0.5, 0)

  // Step E: Crisp pixel eyes + brows well in front of z = 3.5 face plane (zero z-fighting!)
  const eyeOpen = group(head)
  const eo = makeBatch({ roughness: 0.18 })
  for (const sx of [-2.4, 2.4]) {
    eo.set(sx, 5.2, 3.62, EYE, 0, 1.3, 1.8, 0.32)
    eo.set(sx - 0.28, 5.62, 3.8, EYE_HI, 0, 0.48, 0.48, 0.18)
    eo.set(sx, 6.75, 3.62, HAIR_DK, 0, 1.5, 0.42, 0.28)
  }
  eo.build(eyeOpen, false, 0, 0, 0)

  const eyeBlink = group(head)
  const eb = makeBatch({ roughness: 0.2 })
  for (const sx of [-2.4, 2.4]) {
    eb.set(sx, 5.05, 3.62, EYE, 0, 1.45, 0.36, 0.32)
    eb.set(sx, 6.75, 3.62, HAIR_DK, 0, 1.5, 0.42, 0.28)
  }
  eb.build(eyeBlink, false, 0, 0, 0)
  eyeBlink.visible = false

  // ── 7. CRISP PIXEL `+` SPARKLES ─────────────────────────────────────────
  function pixelSparkle(x, y, z, color) {
    const g = group(root, x * V, y * V, z * V)
    const mat = new T.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 0.65,
      roughness: 0.2,
    })
    const sg = new RoundedBoxGeometry(V * 0.72, V * 0.72, V * 0.72, 1, V * 0.08)
    for (const [dx, dy] of [
      [0, 0],
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const m = new T.Mesh(sg, mat)
      m.position.set(dx * V * 0.68, dy * V * 0.68, 0)
      g.add(m)
    }
    return { group: g, mat, baseY: y * V }
  }
  const sparkles = [
    pixelSparkle(-9.5, 24, 2, '#98db43'),
    pixelSparkle(9.8, 28, -2, '#b69cff'),
    pixelSparkle(10.5, 13, 4, '#ff8c39'),
  ]

  let waveStart = -5
  function wave(t) {
    waveStart = t
  }

  function animate(t, dim) {
    const react = Math.max(0, 1 - (t - waveStart) / 1.25)
    const hop = Math.sin(react * Math.PI)

    stageLight.intensity = T.MathUtils.lerp(stageLight.intensity, dim ? 11 : 2.2, 0.12)
    stripMesh.material.emissiveIntensity = T.MathUtils.lerp(
      stripMesh.material.emissiveIntensity,
      dim ? 1.55 : 0.4,
      0.12,
    )

    torso.position.y = 9 * V + (Math.round(Math.sin(t * 2.2) * 0.18 * 4) / 4) * V * 0.6 + hop * 0.24
    head.rotation.z = Math.sin(t * 1.4) * 0.04
    head.rotation.y = Math.sin(t * 0.9) * 0.06
    head.rotation.x = Math.sin(t * 1.1) * 0.025 - hop * 0.07

    const waveSpeed = react > 0 ? 12 : 3.4
    const waveAmp = react > 0 ? 0.3 : 0.15
    rightArm.rotation.z = Math.sin(t * waveSpeed) * waveAmp - 0.14

    const blinking = t % 4.3 > 4.14
    eyeOpen.visible = !blinking
    eyeBlink.visible = blinking

    steamCubes.forEach((cube, i) => {
      const p = (t * 0.55 + i * 0.25) % 1
      cube.position.y = (0.1 + p * 4.2) * V
      cube.position.x = (-1 + Math.sin(p * Math.PI * 2 + i) * 0.55) * V
      cube.scale.setScalar(Math.sin(p * Math.PI) * 0.95 + 0.05)
      cube.material.opacity = (1 - p) * 0.72
    })

    sparkles.forEach((sp, i) => {
      sp.group.position.y = sp.baseY + Math.sin(t * 1.8 + i * 2.1) * 0.14
      sp.group.rotation.y = Math.sin(t * 0.8 + i) * 0.45
      sp.mat.emissiveIntensity = (dim ? 1.35 : 0.55) + Math.sin(t * 3 + i) * 0.22
    })
  }

  return { root, actor, animate, wave }
}
