import * as T from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { computer, phone, player, sockBox, brandBook } from './devices'
import { furniture } from './desk'
import { patchPanel } from './patch-panel'
import { harshCharacter } from './harsh'

const clamp = T.MathUtils.clamp,
  mix = T.MathUtils.lerp
const home = -0.235
const positions = {
  blink: [-2.89, 1.51, 0.025, 0.51, -0.198],
  nova: [0, 1.71, -1.018, 0.09, -0.025],
  lyrics: [3.12, 0.91, -0.925, 0.045, -0.39, 0.88],
  socks: [-5.14, 0.951, 1.25, 0.34, -0.055],
  uncommon: [5.18, 0.95, -1.14, -0.08, -0.085, 0.92],
}
export function workbench(canvas, events) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.type = T.VSMShadowMap
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-7, 7, 4, -4, 0.1, 100)
  const room = new RoomEnvironment()
  const pmrem = new T.PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(room, 0.02).texture
  scene.environmentIntensity = 0.36
  room.dispose()
  pmrem.dispose()
  const key = new T.DirectionalLight('#fff1df', 1.74)
  key.position.set(-5, 9, 4)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  Object.assign(key.shadow.camera, { left: -8, right: 8, bottom: -7, top: 7, near: 1, far: 28 })
  key.shadow.radius = 8
  key.shadow.blurSamples = 12
  key.shadow.bias = -0.00035
  key.shadow.normalBias = 0.012
  const rim = new T.DirectionalLight('#fff2ff', 1.13)
  rim.position.set(4, 4, -5)
  const hemi = new T.HemisphereLight('#e7efff', '#ffcadf', 0.83)
  scene.add(key, rim, hemi)
  const set = furniture(scene)
  const bulb = set.lampLight
  const panel = patchPanel(set.desk)
  const harsh = harshCharacter(scene)
  const devices = {
    blink: phone(scene),
    nova: computer(scene),
    lyrics: player(scene),
    socks: sockBox(scene),
    uncommon: brandBook(scene),
  }
  const state = { selected: null, pull: 0, layer: null, hover: null, zoom: 1, patch: null, about: false }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  let width,
    height,
    px,
    drag,
    hover,
    frame,
    previous = 0,
    turn = home,
    tilt = 0.48,
    angle = turn,
    elevation = tilt,
    focus = 0,
    aboutFocus = 0,
    pull = 0,
    zoom = 1,
    patchView = 0,
    spin = -0.48,
    spinGoal = spin,
    harshSpin = 0.34,
    harshSpinGoal = harshSpin
  let current = null,
    changingUntil = 0
  let lastScene = ''
  // Keep the HTML project buttons aligned with the 3D devices as the camera moves.
  const pins = []
  function positionPins() {
    const top = clamp(height * 0.038, 20, 48) + 67
    const center = clamp(pins[1].x, 200, width - 240)
    pins.forEach(({ label, id, x, y }) => {
      // Offset the front-row labels so they do not cover the taller devices.
      const offsets = { blink: -18, nova: 0, lyrics: 20, socks: -62, uncommon: 23 }
      const left = clamp(id === 'nova' ? center : x + offsets[id], 110, width - 114)
      const defaultLength = clamp(height * 0.062, 33, 69)
      // Stagger the book and radio pills because their pins sit at similar heights.
      const length = id === 'uncommon' ? defaultLength + 58 : id === 'socks' ? 24 : defaultLength
      const line = Math.min(length, y - top - 45)
      label.style.setProperty('--pin-x', x + 'px')
      label.style.setProperty('--pin-y', y + 'px')
      label.style.setProperty('--line', line + 'px')
      label.style.setProperty('--dx', left - x + 'px')
      const rise = Math.max(1, line)
      label.style.setProperty('--leader-length', Math.hypot(x - left, rise) + 'px')
      label.style.setProperty('--leader-angle', Math.atan2(x - left, -rise) + 'rad')
    })
  }
  const axis = new T.Vector3(0, 1, 0)
  const point = new T.Vector3()
  const ray = new T.Raycaster()
  function resize() {
    width = canvas.clientWidth
    height = canvas.clientHeight
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2, 2400 / width))
    renderer.setSize(width, height, false)
  }
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  resize()
  function render(ms) {
    frame = requestAnimationFrame(render)
    const t = ms / 1000,
      dt = Math.min(0.06, t - previous)
    // Only rebuild the shadow map while large objects are moving.
    const signature = [
      width,
      height,
      state.selected,
      state.pull,
      state.layer,
      state.hover,
      hover,
      state.zoom,
      state.patch?.name,
      state.dark,
      state.about,
      turn,
      tilt,
      spinGoal,
      harshSpinGoal,
    ].join()
    if (lastScene !== signature) {
      lastScene = signature
      changingUntil = t + 0.85
    }
    const changing = t < changingUntil
    if (dt < (changing || aboutFocus > 0.05 ? 1 / 62 : 1 / 25)) return
    renderer.shadowMap.needsUpdate = changing
    previous = t
    const ease = reduce.matches ? 1 : 1 - Math.exp(-dt * 10)
    const dim = !!state.dark
    scene.environmentIntensity = mix(scene.environmentIntensity, dim ? 0.16 : 0.36, ease)
    key.intensity = mix(key.intensity, dim ? 0.62 : 1.74, ease)
    key.color.set(dim ? '#8a82b5' : '#fff1df')
    rim.intensity = mix(rim.intensity, dim ? 0.42 : 1.13, ease)
    rim.color.set(dim ? '#9588c9' : '#fff2ff')
    hemi.color.set(dim ? '#4e4670' : '#e7efff')
    hemi.groundColor.set(dim ? '#1f162b' : '#ffcadf')
    hemi.intensity = mix(hemi.intensity, dim ? 0.56 : 0.83, ease)
    bulb.intensity = mix(bulb.intensity, dim ? 12 : 0, ease)
    const landscape = height < 530 && width >= 560
    const small = width < (landscape ? 560 : 760)
    const placePins = width > 850 && height > 530
    pins.length = 0
    if (state.selected) current = state.selected
    const active = devices[current]
    focus = mix(focus, state.selected ? 1 : 0, ease)
    aboutFocus = mix(aboutFocus, state.about ? 1 : 0, ease)
    pull = mix(pull, state.pull, Math.min(ease * 1.13, 1))
    spin = mix(spin, spinGoal, ease)
    harshSpin = mix(harshSpin, harshSpinGoal, ease)
    angle = mix(angle, turn, ease)
    zoom = mix(zoom, state.zoom, ease)
    patchView = mix(patchView, state.patch ? 1 : 0, ease)
    elevation = mix(elevation, tilt, ease)
    const camAngle = mix(mix(elevation, 0.22, focus), 0.24, aboutFocus)
    const camX = mix(0, 18, aboutFocus)
    const camTargetY = aboutFocus * 0.25
    camera.position.set(camX, 18 * Math.sin(camAngle) + camTargetY, 18 * Math.cos(camAngle))
    camera.lookAt(camX, camTargetY, 0)
    const viewWidth = small ? width * 0.94 : width - Math.min(480, width * 0.43) - 64
    const viewHeight = small ? Math.min(height * 0.36, 320) : height - (landscape ? 124 : 230)
    const fullScale = Math.min(
      width / (small ? 17.6 : 17.8),
      (height - (landscape ? 183 : small ? 247 : 245)) / 9.2,
      136,
    )
    const aboutViewWidth = small ? width * 0.92 : Math.min(width * 0.54, 760)
    const aboutViewHeight = small ? Math.min(height * 0.46, 360) : height - (landscape ? 100 : 150)
    const aboutPx = Math.min(aboutViewWidth / 3.2, Math.max(24, aboutViewHeight) / 3.55)
    px = mix(
      mix(
        Math.max(18, fullScale) * zoom * (1 - 0.12 * patchView),
        Math.min(viewWidth / 7.2, Math.max(24, viewHeight) / 4.6),
        focus,
      ),
      aboutPx,
      aboutFocus,
    )
    const left = small ? 0 : -(width - viewWidth) / 2 + 12
    const top = small ? height * 0.5 - viewHeight * 0.5 - 80 : 2
    const aboutOffsetX = small ? 0 : -width * 0.21
    const aboutOffsetY = small ? height * 0.24 : px * 0.22
    const offsetX = mix(left * focus, aboutOffsetX, aboutFocus),
      offsetY = mix(
        mix(
          px * 0.56 + (small && height < 650 ? -22 : -8) + (small ? 21 : 45) * patchView,
          top,
          focus,
        ),
        aboutOffsetY,
        aboutFocus,
      )
    camera.left = (-width / 2 - offsetX) / px
    camera.right = (width / 2 - offsetX) / px
    camera.top = (height / 2 - offsetY) / px
    camera.bottom = (-height / 2 - offsetY) / px
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    const base = -0.65 - (small ? 0.14 : 0)
    set.desk.position.y = base - focus * 10
    set.desk.rotation.y = angle
    set.desk.visible = focus < 0.92 && aboutFocus < 0.96
    set.animate(reduce.matches ? 0 : t, state.hover || hover)
    harsh.root.visible = aboutFocus > 0.01
    if (harsh.root.visible) {
      harsh.root.rotation.y = mix(0.25, harshSpin, aboutFocus)
      harsh.animate(reduce.matches ? 0 : t, dim)
    }
    panel.animate(state.patch, t, reduce.matches)
    panel.placeControl(events.labels.socket, camera, width, height)
    const petButton = events.labels.casper
    if (petButton) {
      point.set(0, 0.43, 0.05)
      set.casper.localToWorld(point).project(camera)
      petButton.style.left = ((point.x + 1) * width) / 2 + 'px'
      petButton.style.width = px * 2.38 + 'px'
      petButton.style.height = px * 1.42 + 'px'
      petButton.style.top = ((1 - point.y) * height) / 2 + 'px'
    }
    for (const [id, device] of Object.entries(devices)) {
      const { root, parts, w, h, depth } = device
      const [x, y, z, yaw, pitch, deskScale = 1] = positions[id]
      const selected = active === device
      root.visible = selected ? aboutFocus < 0.96 : focus < 0.92 && aboutFocus < 0.96
      if (!root.visible) continue
      const hot = (state.hover || hover) === id
      const lift = hot && !state.selected ? 0.135 : 0
      root.userData.lift = mix(root.userData.lift || 0, lift, ease)
      point.set(x, y + base + root.userData.lift, z).applyAxisAngle(axis, angle)
      root.position.copy(point)
      root.rotation.order = 'YXZ'
      root.rotation.set(pitch, angle + yaw, 0)
      root.scale.setScalar(deskScale)
      if (selected) {
        // Fit all three devices to the same inspection area regardless of desk scale.
        const size = 3.53 / Math.max(w, h)
        const explodedSize = 2.79 / Math.max(w, h)
        root.position.multiplyScalar(1 - focus)
        root.rotation.y = mix(angle + yaw, spin - 0.36 * pull, focus)
        root.rotation.x = mix(pitch, -0.086, focus)
        root.scale.setScalar(mix(deskScale, mix(size, explodedSize, pull), focus))
      } else root.position.y -= focus * 10
      parts.forEach((part, i) => {
        const spread = selected ? pull * focus : 0
        if (i === 1) part.visible = spread > 0.018
        part.position.z = part.userData.home + (1 - i) * spread * (2.09 / root.scale.x - depth * 0.27)
        part.position.y = (1 - i) * spread * 0.23
        const target = 1 + (state.layer === i ? 0.075 * spread : 0)
        part.scale.setScalar(mix(part.scale.x, target, ease))
        const marker = events.labels[i]
        if (selected && marker) {
          part.updateWorldMatrix(true, false)
          point
            .set(0, h * 0.49, 0)
            .applyMatrix4(part.matrixWorld)
            .project(camera)
          marker.style.left = (point.x + 1) * width * 0.5 + 'px'
          marker.style.top = (1 - point.y) * height * 0.5 + 'px'
          marker.style.visibility =
            spread > 0.7 && Math.abs(Math.sin(root.rotation.y)) > 0.42 ? 'visible' : 'hidden'
        }
      })
      device.animate(reduce.matches ? 0 : t, hot || (state.layer === 0 && selected))
      const label = events.labels[id]
      if (label && !state.selected && placePins) {
        root.updateMatrixWorld()
        point
          .set(0, h * 0.475, 0)
          .applyMatrix4(root.matrixWorld)
          .project(camera)
        pins.push({ label, id, x: (point.x + 1) * width * 0.5, y: (1 - point.y) * height * 0.5 })
      }
    }
    if (pins.length === Object.keys(devices).length) positionPins()
    if (focus < 0.001 && !state.selected) current = null
    renderer.render(scene, camera)
  }
  function pick(e) {
    const rect = canvas.getBoundingClientRect()
    ray.setFromCamera(
      { x: ((e.clientX - rect.left) * 2) / width - 1, y: 1 - ((e.clientY - rect.top) * 2) / height },
      camera,
    )
    const hits = ray.intersectObjects(
      state.about
        ? [harsh.actor]
        : state.selected
          ? [devices[state.selected].root]
          : [set.desk, ...Object.values(devices).map((d) => d.root)],
    )
    const hit = hits.find(
      (h) =>
        h.object.parent.visible && (!h.object.material.transparent || h.object.material.opacity === 1),
    )
    let layer
    for (let obj = hit?.object; obj; obj = obj.parent) {
      layer ??= obj.userData.layer
      const id = obj.userData.id || obj.userData.action
      if (id) return { id, layer }
    }
  }
  canvas.onpointerdown = (e) => {
    if (e.button !== 0 || drag) return
    drag = {
      pointer: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      turn,
      tilt,
      spin: spinGoal,
      harshSpin: harshSpinGoal,
      hit: pick(e),
      pull: state.pull,
    }
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove = (e) => {
    if (!drag) {
      if (e.pointerType === 'touch') return
      const next = pick(e)?.id
      if (next && hover !== next) events.play('tick')
      hover = next
      canvas.style.cursor = hover ? 'pointer' : 'grab'
      return
    }
    if (e.pointerId !== drag.pointer) return
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y
    if (!drag.moved && Math.hypot(dx, dy) < 5) return
    if (!drag.moved) {
      events.play('press')
      drag.moved = true
      drag.separate = state.selected && Math.abs(dy) > Math.abs(dx)
    }
    canvas.style.cursor = 'grabbing'
    if (state.about) {
      harshSpinGoal = drag.harshSpin + dx * 0.011
    } else if (state.selected) {
      if (drag.separate) events.pull(clamp(drag.pull - dy / Math.min(160, height * 0.21), 0, 1))
      else spinGoal = drag.spin + dx * 0.011
    } else {
      turn = clamp(drag.turn + dx * 0.005, -0.77, 0.77)
      tilt = clamp(drag.tilt + dy * 0.003, 0.26, 0.73)
    }
  }
  canvas.onpointerup = (e) => {
    if (drag?.pointer !== e.pointerId) return
    const { hit, moved } = drag
    drag = null
    canvas.style.cursor = 'grab'
    if (!moved && hit) {
      if (state.about && hit.id === 'harsh') {
        changingUntil = previous + 1.3
        harsh.wave(previous)
        events.action('harsh')
      } else if (state.selected) events.layer(hit.layer)
      else if (devices[hit.id]) events.select(hit.id)
      else {
        changingUntil = previous + 0.86
        set.respond(hit.id, previous)
        events.action(hit.id)
      }
    }
  }
  canvas.onpointercancel = () => (drag = null)
  canvas.onpointerleave = () => (hover = null)
  frame = requestAnimationFrame(render)
  return {
    state,
    pet() {
      changingUntil = previous + 0.86
      set.respond('casper', previous)
    },
    reset() {
      turn = home
      tilt = 0.48
      spinGoal = -0.48
      harshSpinGoal = 0.34
      state.zoom = 1
    },
    destroy() {
      cancelAnimationFrame(frame)
      observer.disconnect()
      renderer.dispose()
    },
  }
}
