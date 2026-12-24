import React, { useRef } from 'react'
import { createPortal } from 'react-dom'
import { ArrowUpRight, Cable, Unplug } from 'lucide-react'
import { stack } from './data'

export function TechIcon({ name }) {
  const [Logo, color] = stack[name]
  return <Logo color={color} aria-hidden="true" className={'tech ' + name} />
}

export function PatchTiles({ plugged, toggle, labels }) {
  const drag = useRef(null)
  const wire = useRef(null)
  const suppressClick = useRef(false)

  function begin(event, name) {
    if (event.button !== 0 || drag.current) return
    suppressClick.current = false
    const tile = event.currentTarget
    const rect = tile.getBoundingClientRect()
    drag.current = {
      name,
      id: event.pointerId,
      x: rect.x + rect.width / 2,
      y: rect.y,
      startX: event.clientX,
      startY: event.clientY,
      moved: false,
    }
    tile.setPointerCapture(event.pointerId)
  }

  function move(event) {
    const cable = drag.current
    if (cable?.id !== event.pointerId) return
    const x = event.clientX
    const y = event.clientY
    if (!cable.moved && Math.hypot(x - cable.startX, y - cable.startY) < 8) return

    const surface = wire.current
    const ctx = surface.getContext('2d')
    const rect = labels.current.socket?.getBoundingClientRect()
    const over =
      rect && x >= rect.left - 19 && x <= rect.right + 19 && y >= rect.top - 16 && y <= rect.bottom + 16

    if (!cable.moved) {
      cable.moved = true
      surface.width = window.innerWidth
      surface.height = window.innerHeight
      labels.current.socket?.classList.add('waiting')
    }

    cable.over = over
    labels.current.socket?.classList.toggle('ready', Boolean(over))
    ctx.clearRect(0, 0, surface.width, surface.height)
    const endX = over ? rect.x + rect.width * 0.5 : x
    const endY = over ? rect.y + rect.height * 0.5 : y
    const slope = Math.min(82, Math.abs(cable.y - endY) * 0.55 + 28)
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(cable.x, cable.y)
    ctx.bezierCurveTo(cable.x, cable.y + slope, endX, endY + slope, endX, endY)
    ctx.lineWidth = 9
    ctx.strokeStyle = '#332940'
    ctx.stroke()
    ctx.lineWidth = 5
    ctx.strokeStyle = stack[cable.name][1]
    ctx.stroke()
    ctx.fillStyle = '#332940'
    ctx.beginPath()
    ctx.roundRect(endX - 7, endY - 9, 14, 18, 4)
    ctx.fill()
    ctx.fillStyle = stack[cable.name][1]
    ctx.fillRect(endX - 4, endY - 6, 8, 5)
  }

  function end(event) {
    const cable = drag.current
    if (cable?.id !== event.pointerId) return
    drag.current = null
    suppressClick.current = cable.moved
    labels.current.socket?.classList.remove('waiting', 'ready')
    const surface = wire.current
    surface.getContext('2d').clearRect(0, 0, surface.width, surface.height)
    if (event.type === 'pointerup' && cable.over && cable.name !== plugged) toggle(cable.name)
  }

  return (
    <>
      {Object.keys(stack)
        .slice(0, 8)
        .map((name) => (
          <button
            key={name}
            className="patch-tile"
            style={{ '--cable': stack[name][1] }}
            onPointerDown={(event) => begin(event, name)}
            onPointerMove={move}
            onPointerUp={end}
            onPointerCancel={end}
            onLostPointerCapture={end}
            onClick={(event) => {
              if (event.detail === 0 || !suppressClick.current) toggle(name)
            }}
            aria-label={name}
            aria-pressed={plugged === name}
            data-tip={name}
          >
            <TechIcon name={name} />
          </button>
        ))}
      {createPortal(<canvas ref={wire} className="drag-cable" aria-hidden="true" />, document.body)}
    </>
  )
}

export function PatchResults({ name, connections, select, unplug }) {
  return (
    <section
      className="patch-results"
      aria-label="Connected projects"
      style={{ '--cable': stack[name][1] }}
    >
      <div className="patch-summary">
        <Cable size={16} />
        <span role="status">
          <strong>{name}</strong> plugged in
          <span className="visually-hidden">
            {' · ' + connections.length + (connections.length === 1 ? ' layer' : ' layers')}
          </span>
        </span>
        <button onClick={unplug}>
          <Unplug size={15} /> Unplug
        </button>
      </div>
      <div className="patch-connections">
        {connections.map(({ id, project, layer, index }) => (
          <button key={id + index} onClick={() => select(id, index)}>
            <span className="dot" style={{ background: project.color }} />
            <span>
              <strong>{project.name}</strong>
              <small>{layer.name}</small>
            </span>
            <ArrowUpRight size={15} />
          </button>
        ))}
      </div>
    </section>
  )
}
