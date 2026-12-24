const clips = new Map()
export const sound = {
  enabled: localStorage.getItem('workbench-sound') !== 'off',
  ready: false,
  toggle() {
    sound.enabled = !sound.enabled
    localStorage.setItem('workbench-sound', sound.enabled ? 'on' : 'off')
    if (!sound.enabled) clips.forEach((a) => a.pause())
    else play('switch')
  },
}
window.addEventListener('pointerdown', () => (sound.ready = true), { once: true })
window.addEventListener('keydown', () => (sound.ready = true), { once: true })
export function play(name) {
  if (!sound.enabled || !sound.ready) return
  if (!clips.has(name)) clips.set(name, new Audio('/sounds/' + name + '.mp3'))
  const clip = clips.get(name)
  clip.volume = name === 'tick' ? 0.12 : name === 'pop' ? 0.23 : 0.45
  clip.currentTime = 0
  clip.play().catch(() => {})
}
