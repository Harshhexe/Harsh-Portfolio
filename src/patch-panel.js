import * as T from 'three'
import { box, cylinder, group, print, ring, tube } from './shapes'

const socket = [0, 0.07, 2.86]

// Cables run along the edge of the mat and end beside each device.
const routes = {
  blink: [
    [-0.33, 0.12, 2.48],
    [-2.57, 0.16, 2.22],
    [-2.77, 0.15, 0.84],
    [-2.34, 0.22, 0.36],
  ],
  nova: [
    [-0.12, 0.12, 2.47],
    [-1.95, 0.14, 1.96],
    [-2.19, 0.14, 0.29],
    [-1.79, 0.23, -0.24],
  ],
  lyrics: [
    [0.22, 0.12, 2.47],
    [2.64, 0.14, 2.24],
    [2.71, 0.15, 0.46],
    [2.98, 0.23, -0.02],
  ],
  socks: [
    [-0.54, 0.12, 2.49],
    [-3.53, 0.14, 2.48],
    [-4.68, 0.14, 2.14],
    [-4.7, 0.24, 1.55],
  ],
  uncommon: [
    [0.5, 0.12, 2.49],
    [3.99, 0.14, 2.42],
    [4.92, 0.14, 1.6],
    [5.11, 0.16, 0.34],
    [5.28, 0.23, -0.8],
  ],
}

export function patchPanel(desk) {
  const hub = group(desk, 0, 0.07, 2.66)
  const housing = '#39324c'
  const trim = '#b9abd3'
  box(hub, housing, 1.63, 0.31, 0.4, 0, 0, 0, 0.062)
  box(hub, '#59506e', 1.48, 0.217, 0.044, 0, 0.004, 0.198)
  ring(hub, trim, 0.082, 0.023, 0, 0, 0.225)
  cylinder(hub, '#201925', 0.068, 0.026, 0, 0, 0.22).rotation.x = Math.PI / 2
  print(hub, 'PATCH', '#f3eaff', 0.51, 0.085, -0.442, 0.007, 0.228)

  const glow = new T.MeshStandardMaterial({
    color: '#b8a3fc',
    emissive: '#b8a3fc',
    emissiveIntensity: 0.3,
  })
  cylinder(hub, glow, 0.029, 0.025, 0.49, 0.009, 0.225).rotation.x = Math.PI / 2
  const plug = group(hub, 0, 0, 0.269)
  cylinder(plug, glow, 0.084, 0.13, 0, 0, 0.01).rotation.x = Math.PI / 2
  cylinder(plug, housing, 0.059, 0.16, 0, 0, 0.12).rotation.x = Math.PI / 2

  const lines = Object.entries(routes).map(([id, route]) => {
    const cable = tube(desk, glow, [[route[0][0], 0.08, 2.6], ...route], 0.037)
    const [x, y, z] = route.at(-1)
    const port = group(desk, x, y, z)
    cylinder(port, housing, 0.103, 0.145, 0, -0.08, 0)
    cylinder(port, glow, 0.072, 0.044, 0, 0.001, 0)
    cable.userData.length = cable.geometry.index.count
    cable.visible = port.visible = false
    return { id, cable, port }
  })
  let connected = null
  let started = 0
  const projected = new T.Vector3()

  return {
    animate(patch, time, reduced) {
      if (patch !== connected) {
        connected = patch
        started = time
        const color = patch?.color ?? '#988aac'
        glow.color.set(color)
        glow.emissive.set(color)
      }
      const phase = reduced ? 1 : Math.min(1, (time - started) * 2.6)
      const progress = 1 - (1 - phase) ** 2
      plug.visible = Boolean(patch)
      plug.position.z = 0.269 + (1 - progress) * 0.41
      glow.emissiveIntensity = patch ? 0.55 + (1 - progress) * 0.85 : 0.25
      for (const { id, cable, port } of lines) {
        cable.visible = patch?.projects.includes(id) ?? false
        port.visible = cable.visible && progress > 0.83
        if (cable.visible) {
          const count = Math.floor((cable.userData.length * progress) / 3) * 3
          cable.geometry.setDrawRange(0, count)
        }
      }
    },
    placeControl(button, camera, width, height) {
      if (!button) return
      projected.set(...socket)
      desk.localToWorld(projected).project(camera)
      button.style.setProperty('--socket-x', `${((projected.x + 1) * width) / 2}px`)
      button.style.setProperty('--socket-y', `${((1 - projected.y) * height) / 2}px`)
    },
  }
}
