import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowUpRight,
  ArrowLeft,
  Box,
  Layers,
  Layers2,
  Folder,
  User,
  VolumeX,
  AudioLines,
  Plus,
  Minus,
  RotateCcw,
  Rotate3d,
  Grid2X2,
  X,
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
  Monitor,
  Smartphone,
  Play,
  Images,
  Cable,
  Columns2,
  Mail,
  Heart,
} from 'lucide-react'
import { FaGithub, FaInstagram } from 'react-icons/fa'
import { projects, entries, stack, github, instagram, email, toolConnections } from './data'
import { PatchTiles, PatchResults, TechIcon } from './patch'
import { play, sound } from './audio'
import { workbench } from './scene'
import { Analytics } from '@vercel/analytics/react'
import '@fontsource-variable/dm-sans'
import './style.css'

function Portrait() {
  const rows = [
    '     11111    ',
    '   111111111  ',
    '  11121112111 ',
    ' 111112111111 ',
    ' 1111133111311',
    ' 1113333333311',
    ' 1133333333331',
    ' 1131111311111',
    '13431311314111',
    '13331111311111',
    ' 113333333331 ',
    '  11333113311 ',
    '   111333111  ',
    '  1551111551  ',
    ' 155555555551 ',
  ]
  return (
    <span className="portrait" aria-hidden="true">
      {rows
        .join('')
        .split('')
        .map((n, i) => (
          <i
            key={i}
            style={{
              background: ['transparent', '#26223a', '#544868', '#ffbc83', '#fff3cb', '#956cfb'][+n],
            }}
          />
        ))}
    </span>
  )
}
function IconButton({ title, children, ...props }) {
  return (
    <button className="icon" aria-label={title} title={title} {...props}>
      {children}
    </button>
  )
}
function ContactLinks() {
  return (
    <div className="links">
      <a className="email-link" href={'mailto:' + email}>
        <Mail /> {email}
      </a>
      <a href={github} target="_blank" rel="noreferrer">
        <FaGithub /> GitHub <ArrowUpRight />
      </a>
      <a href={instagram} target="_blank" rel="noreferrer">
        <FaInstagram /> Instagram <ArrowUpRight />
      </a>
    </div>
  )
}
function Sheet({ title, close, children, className, controls }) {
  const ref = useRef()
  useEffect(() => {
    const el = ref.current
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      className={className}
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
      aria-labelledby="heading"
    >
      <section className="sheet">
        <div className="sheetTitle">
          <h2 id="heading">{title}</h2>
          {controls}
          <IconButton title="Close" onClick={close}>
            <X />
          </IconButton>
        </div>
        {children}
      </section>
    </dialog>
  )
}

function ProjectLayers({ layers, active, inspect, plugged, technology }) {
  return (
    <div className="layers">
      {layers.map((layer, index) => (
        <div
          key={layer.name}
          className={
            'layer ' +
            (active === index ? 'active' : '') +
            (layer.tools.includes(plugged) ? ' connected-layer' : '')
          }
        >
          <button onClick={() => inspect(index)} aria-expanded={active === index}>
            <span>0{index + 1}</span>
            {layer.name}
            <ChevronDown />
          </button>
          {active === index && <p>{layer.text}</p>}
          <div className="chips">
            {layer.tools.map((name) =>
              technology ? (
                <button key={name} onClick={() => technology(name)}>
                  <TechIcon name={name} /> {name}
                </button>
              ) : (
                <span key={name}>
                  <TechIcon name={name} /> {name}
                </span>
              ),
            )}
          </div>
        </div>
      ))}
    </div>
  )
}

function ProjectPreview({ project, selectedLayer, plugged, close }) {
  const [phone, setPhone] = useState(false)
  const [split, setSplit] = useState(true)
  const [active, setActive] = useState(selectedLayer ?? 0)
  const [reload, setReload] = useState(0)
  const [loading, setLoading] = useState(true)
  const url = project.demo || project.url
  const controls = (
    <div className="preview-actions">
      <button
        className="preview-split"
        aria-pressed={split}
        onClick={() => {
          play('snap')
          setSplit(!split)
        }}
      >
        <Columns2 /> <span>Two-screen</span>
      </button>
      {url && (
        <>
          <IconButton
            className="icon preview-size"
            title={phone ? 'Desktop view' : 'Mobile view'}
            onClick={() => setPhone(!phone)}
          >
            {phone ? <Monitor /> : <Smartphone />}
          </IconButton>
          <IconButton
            title="Reload preview"
            onClick={() => {
              setLoading(true)
              setReload(reload + 1)
            }}
          >
            <RotateCcw />
          </IconButton>
          <a href={url} target="_blank" rel="noreferrer" aria-label="Open in new tab">
            <span>Open site</span> <ArrowUpRight />
          </a>
        </>
      )}
    </div>
  )
  return (
    <Sheet className="preview" title={project.name} controls={controls} close={close}>
      <div className={'preview-workspace' + (split ? ' split' : '')}>
        <div className="preview-stage">
          {url ? (
            <>
              {loading && <span role="status">Loading preview…</span>}
              <iframe
                key={reload}
                className={phone ? 'phone' : ''}
                title={project.name + ' live preview'}
                src={url}
                onLoad={() => setLoading(false)}
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
              />
            </>
          ) : (
            <img
              src="/projects/blink-preview.jpg"
              alt="Blink countdown, first launch, and What’s New screens"
            />
          )}
        </div>
        {split && (
          <aside className="preview-layers" aria-labelledby="preview-layers-title" tabIndex={0}>
            <h3 id="preview-layers-title">
              <Layers /> Project layers
            </h3>
            <ProjectLayers
              layers={project.layers}
              active={active}
              inspect={(index) => {
                play('pop')
                setActive(active === index ? null : index)
              }}
              plugged={plugged}
            />
          </aside>
        )}
      </div>
    </Sheet>
  )
}

const nav = [
  ['Workbench', Box],
  ['Projects', Folder],
  ['Stack', Layers],
  ['About', User],
]
function App() {
  const [page, setPage] = useState('Workbench')
  const [project, setProject] = useState(null)
  const [tool, setTool] = useState(null)
  const [layer, setLayer] = useState(null)
  const [pull, setPull] = useState(0)
  const [enabled, setEnabled] = useState(sound.enabled)
  const [zoom, setZoom] = useState(1)
  const [dark, setDark] = useState(false)
  const [hover, setHover] = useState(null)
  const [fallback, setFallback] = useState(false)
  const [copied, setCopied] = useState(false)
  const canvas = useRef(),
    staticDesk = useRef(),
    scene = useRef(),
    labels = useRef({}),
    events = useRef({}),
    back = useRef()
  const data = projects[project]
  const about = page === 'About'
  const [plugged, setPlugged] = useState(null)
  const [pets, setPets] = useState(0)
  const connections = React.useMemo(() => toolConnections(plugged), [plugged])
  function separate(value) {
    setPull(value)
    if (value === 0) setLayer(null)
  }
  function inspect(i) {
    if (i == null) return
    play(pull < 0.5 ? 'open' : 'pop')
    setLayer(layer === i ? null : i)
    setPull(1)
  }
  function reset() {
    scene.current?.reset()
    setZoom(1)
  }
  function toggleDark() {
    play('switch')
    setDark((current) => !current)
  }
  function select(id, index = null) {
    play('slide')
    reset()
    setPage('Workbench')
    setTool(null)
    setHover(null)
    setProject(id)
    setLayer(index)
    setPull(index === null ? 0 : 1)
  }
  function navigate(next) {
    play('press')
    setTool(null)
    setHover(null)
    setPage(next)
    if (next === 'Workbench') {
      setProject(null)
      separate(0)
      reset()
    }
  }
  function close() {
    play('snap')
    if (page !== 'Workbench') {
      setPage('Workbench')
      setTool(null)
    } else navigate('Workbench')
  }
  function technology(name) {
    play('pop')
    setHover(null)
    setPage('Stack')
    setTool(name)
  }
  function toggleSound() {
    sound.toggle()
    setEnabled(sound.enabled)
  }
  function petCasper() {
    play('pop')
    setPets((count) => count + 1)
  }
  function patch(name) {
    play(name ? 'switch' : 'snap')
    setPlugged(name)
  }
  function openProject(id) {
    select(id, connections.find((connection) => connection.id === id)?.index ?? null)
  }
  events.current = {
    select: openProject,
    layer: inspect,
    action(id) {
      if (id === 'casper') petCasper()
      else if (id === 'audio') toggleSound()
      else if (id === 'mouse') {
        play('slide')
        reset()
      } else if (id === 'keyboard') {
        ;['key', 'tick', 'tap', 'switch', 'snap', 'press'].forEach((clip, i) =>
          setTimeout(() => play(clip), i * 76),
        )
      } else if (id === 'lamp') toggleDark()
      else if (id === 'harsh') play('pop')
      else play('pop')
    },
  }
  useEffect(() => {
    const img = staticDesk.current
    const button = labels.current.casper
    if (!fallback || !img || !button) return
    // Match the cat projected into the 16 by 9 fallback render.
    function positionCat() {
      const { left, top, width, height } = img.getBoundingClientRect()
      button.style.left = left + width * 0.2113 + 'px'
      button.style.top = top + height * 0.711 + 'px'
      button.style.width = width * 0.149 + 'px'
      button.style.height = height * 0.158 + 'px'
    }
    const observer = new ResizeObserver(positionCat)
    observer.observe(img)
    window.addEventListener('resize', positionCat)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', positionCat)
    }
  }, [fallback, project, plugged])
  useEffect(() => {
    if (!window.WebGL2RenderingContext) {
      setFallback(true)
      return
    }
    try {
      scene.current = workbench(canvas.current, {
        labels: labels.current,
        play,
        select: (id) => events.current.select(id),
        pull: separate,
        action: (id) => events.current.action(id),
        layer: (i) => events.current.layer(i),
      })
    } catch (err) {
      console.error(err)
      setFallback(true)
    }
    return () => scene.current?.destroy()
  }, [])
  useEffect(() => {
    if (scene.current)
      Object.assign(scene.current.state, {
        selected: project,
        pull,
        hover,
        layer,
        zoom,
        dark,
        about: page === 'About',
      })
  }, [project, pull, hover, layer, zoom, dark, page])
  useEffect(() => {
    if (!scene.current) return
    scene.current.state.patch = plugged && {
      name: plugged,
      color: stack[plugged][1],
      projects: connections.map(({ id }) => id),
    }
  }, [plugged, connections])
  useEffect(() => {
    if (layer !== null && project) {
      document.querySelector('.layer.active')?.scrollIntoView({ block: 'nearest' })
    }
  }, [layer, project, page])
  useEffect(() => {
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.content = dark ? '#0b0816' : '#e3e5ff'
  }, [dark])
  useEffect(() => {
    if (project && page === 'Workbench') back.current?.focus({ preventScroll: true })
    function escape(e) {
      if (e.key !== 'Escape') return
      if (page === 'About') navigate('Workbench')
      else if (page !== 'Workbench') return
      else if (data) close()
      else if (plugged) patch(null)
    }
    document.addEventListener('keydown', escape)
    return () => document.removeEventListener('keydown', escape)
  }, [project, page, plugged])
  function step(dir) {
    const index = entries.findIndex(([id]) => id === project)
    openProject(entries[(index + dir + entries.length) % entries.length][0])
  }
  function projectRows(filter) {
    const rows = filter
      ? toolConnections(filter)
      : entries.map(([id, project]) => ({ id, project, index: null }))
    return (
      <div className="rows">
        {rows.map(({ id, project: p, layer, index }) => (
          <button key={id + index} onClick={() => select(id, index)}>
            <span className="dot" style={{ background: p.color }} />
            <span>
              <strong>{p.name}</strong>
              <small>{layer?.name ?? p.category}</small>
              {layer && <span className="usage">{layer.text}</span>}
            </span>
            <ArrowUpRight />
          </button>
        ))}
      </div>
    )
  }
  const sheet = page !== 'Workbench' && !about
  return (
    <main
      className={[
        about ? 'about-mode' : data ? 'focused' : plugged ? 'patched' : '',
        dark ? 'dark' : '',
      ].filter(Boolean).join(' ')}
      onPointerOver={(e) => {
        const button = e.target.closest('button,a')
        if (e.pointerType === 'mouse' && button && !button.contains(e.relatedTarget)) play('tick')
      }}
    >
      <canvas ref={canvas} aria-label="Interactive 3D workbench" />
      <header>
        <button className="brand" onClick={() => navigate('Workbench')}>
          <Portrait />
          Harsh<span>.</span>
        </button>
        <nav>
          {nav.map(([name, Icon]) => (
            <button
              key={name}
              aria-current={name === (data && !sheet ? 'Projects' : page) ? 'page' : undefined}
              onClick={() => navigate(name)}
            >
              <Icon />
              {name}
            </button>
          ))}
        </nav>
        <div className="right">
          <IconButton
            title={enabled ? 'Mute sounds' : 'Enable sounds'}
            onClick={toggleSound}
            aria-pressed={enabled}
          >
            {enabled ? <AudioLines /> : <VolumeX />}
          </IconButton>
          <button className="primary" aria-label="Get in touch" onClick={() => navigate('Contact')}>
            Get in touch <ArrowUpRight />
          </button>
        </div>
      </header>
      {!data && !about && (
        <>
          <div className={'labels ' + (fallback ? 'static' : '')}>
            {fallback && <img ref={staticDesk} src="/desk.webp" alt="Harsh’s workbench" />}
            {entries.map(([id, p]) => (
              <div
                className={
                  'anchor ' +
                  id +
                  (plugged ? (connections.some((item) => item.id === id) ? ' match' : ' dim') : '')
                }
                key={id}
                ref={(el) => (labels.current[id] = el)}
              >
                <button
                  style={{ '--color': p.color }}
                  onPointerEnter={() => setHover(id)}
                  onPointerLeave={() => setHover(null)}
                  onClick={() => openProject(id)}
                >
                  <span className="dot" />
                  {p.name}
                  <ArrowUpRight />
                </button>
              </div>
            ))}
          </div>
          <button
            className="pet-casper"
            ref={(el) => (labels.current.casper = el)}
            aria-label="Pet Casper"
            onClick={() => {
              scene.current?.pet()
              petCasper()
            }}
          >
            <span className="casper-label">
              <Heart aria-hidden="true" /> Casper
            </span>
            {pets > 0 && (
              <span className="pet-heart" key={pets} aria-hidden="true">
                ♥
              </span>
            )}
          </button>
          <span className="visually-hidden" role="status">
            {pets > 0 && 'Casper curls up happily. Pets given: ' + pets}
          </span>
          <button
            ref={(el) => (labels.current.socket = el)}
            className={'patch-socket' + (fallback ? ' fallback' : '')}
            aria-label={plugged ? 'Unplug ' + plugged : 'Open tool stack'}
            onClick={() => (plugged ? patch(null) : navigate('Stack'))}
            style={{ '--cable': plugged ? stack[plugged][1] : '#8564d4' }}
          >
            <Cable />
          </button>
          {plugged ? (
            <PatchResults
              name={plugged}
              connections={connections}
              select={select}
              unplug={() => patch(null)}
            />
          ) : (
            <p className="patch-hint">Pick a tool or drag it to the socket</p>
          )}
          <footer>
            <div className="guide">
              {!fallback && (
                <>
                  <Rotate3d /> Drag to rotate
                </>
              )}
            </div>
            <div className="dock" aria-label="Languages and tools">
              <PatchTiles
                plugged={plugged}
                toggle={(name) => patch(name === plugged ? null : name)}
                labels={labels}
              />
              <i />
              <button
                aria-label="Full stack"
                data-tip="View all tools"
                onClick={() => navigate('Stack')}
              >
                <Grid2X2 />
              </button>
            </div>
            {!fallback && (
              <div className="controls">
                <div>
                  <IconButton
                    title="Zoom out"
                    disabled={zoom <= 0.8}
                    onClick={() => {
                      play('key')
                      setZoom(Math.max(0.8, zoom - 0.1))
                    }}
                  >
                    <Minus />
                  </IconButton>
                  <IconButton
                    title="Zoom in"
                    disabled={zoom >= 1.3}
                    onClick={() => {
                      play('key')
                      setZoom(Math.min(1.3, zoom + 0.1))
                    }}
                  >
                    <Plus />
                  </IconButton>
                </div>
                <IconButton
                  title="Reset view"
                  onClick={() => {
                    play('slide')
                    reset()
                  }}
                >
                  <RotateCcw />
                </IconButton>
              </div>
            )}
          </footer>
        </>
      )}
      {data && !about && (
        <>
          {fallback && (
            <div className="cutaway">
              {data.layers.map((l, i) => (
                <button
                  key={i}
                  aria-label={'Inspect ' + l.name}
                  onClick={() => inspect(i)}
                  style={{
                    zIndex: 3 - i,
                    transform:
                      'translateX(' +
                      (i - 1) * (8 + pull * 63) +
                      '%) scale(' +
                      (layer === i ? 1.1 : 1) +
                      ')',
                  }}
                >
                  <img src={'/' + project + i + '.webp'} alt="" draggable={false} />
                </button>
              ))}
            </div>
          )}
          {!fallback &&
            data.layers.map((item, i) => (
              <button
                key={i}
                ref={(el) => (labels.current[i] = el)}
                aria-label={'Inspect ' + item.name}
                className={'marker ' + (layer === i ? 'active' : '')}
                onClick={() => inspect(i)}
              >
                0{i + 1}
              </button>
            ))}
          <button ref={back} className="back" onClick={close}>
            <ArrowLeft />
            Workbench
          </button>
          <div className="pull">
            {!fallback && (
              <span className="gesture">
                {pull > 0.5 ? 'Drag sideways to rotate' : 'Drag up to separate the layers'}
              </span>
            )}
            <button
              className="primary"
              onClick={() => {
                play(pull > 0.5 ? 'snap' : 'open')
                separate(pull > 0.5 ? 0 : 1)
              }}
            >
              <Layers2 />
              {pull > 0.5 ? 'Reassemble' : 'Pull apart'}
            </button>
            <input
              type="range"
              min="0"
              max="100"
              value={Math.round(pull * 100)}
              aria-label="Layer separation"
              onChange={(e) => separate(+e.target.value / 100)}
            />
          </div>
          <aside className="detail" key={project}>
            <div className="category">
              <span className="dot" style={{ background: data.color }} />
              {data.category}
              <div className="arrows">
                <IconButton title="Previous project" onClick={() => step(-1)}>
                  <ChevronLeft />
                </IconButton>
                <IconButton title="Next project" onClick={() => step(1)}>
                  <ChevronRight />
                </IconButton>
              </div>
            </div>
            <h1>{data.name}</h1>
            <p>{data.description}</p>
            <button className="primary demo" onClick={() => navigate('Preview')}>
              {data.url ? <Play /> : <Images />}
              {data.demo ? 'Try web dashboard' : data.url ? 'Live preview' : 'View app screens'}
            </button>
            <ProjectLayers
              layers={data.layers}
              active={layer}
              inspect={inspect}
              plugged={plugged}
              technology={technology}
            />
            <div className="links">
              {data.repo && (
                <a href={github + '/' + data.repo} target="_blank" rel="noreferrer">
                  <FaGithub />
                  Source <ArrowUpRight />
                </a>
              )}
              {data.url && (
                <a href={data.url} target="_blank" rel="noreferrer">
                  Visit site <ArrowUpRight />
                </a>
              )}
            </div>
          </aside>
        </>
      )}
      {about && (
        <>
          <button ref={back} className="back about-back" onClick={() => navigate('Workbench')}>
            <ArrowLeft />
            Workbench
          </button>
          <section className="about-stage" aria-labelledby="about-heading">
            <h1 id="about-heading">
              Hey, I’m Harsh<span>.</span>
            </h1>
            <p className="about-lead">
              I build apps and websites for web, mobile, and macOS. Usually stuff I wanted to use
              myself.
            </p>
            <p>
              Blink only stays open for ten minutes a day. Liquid Lyrics puts the words first. Nova
              is my take on a macOS browser. I just like trying ideas and sweating the small details.
            </p>
            <div className="about-tags" aria-label="Focus areas">
              <span>Web · React</span>
              <span>Mobile · Expo</span>
              <span>Desktop · Electron</span>
              <span>Motion · 3D</span>
            </div>
            <div className="about-actions">
              <button className="primary" onClick={() => navigate('Projects')}>
                Explore my projects <ArrowRight />
              </button>
              <button className="about-secondary" onClick={() => navigate('Stack')}>
                <Layers /> View my stack
              </button>
            </div>
            <ContactLinks />
          </section>
          {fallback ? (
            <div className="about-fallback-portrait" aria-hidden="true">
              <Portrait />
            </div>
          ) : (
            <p className="about-hint">
              <Rotate3d /> Drag to spin · Click Harsh to wave
            </p>
          )}
        </>
      )}
      {page === 'Preview' ? (
        <ProjectPreview project={data} selectedLayer={layer} plugged={plugged} close={close} />
      ) : (
        sheet && (
          <Sheet
            title={
              {
                Projects: 'Projects',
                Stack: 'My stack',
                Contact: 'Get in touch',
              }[page]
            }
            close={close}
          >
            {page === 'Projects' && projectRows()}
            {page === 'Stack' && (
              <>
                <div className="chips stack">
                  {Object.keys(stack).map((name) => (
                    <button key={name} aria-pressed={tool === name} onClick={() => technology(name)}>
                      <TechIcon name={name} />
                      {name}
                    </button>
                  ))}
                </div>
                <h3>{tool ? 'Where I use ' + tool : 'Choose a tool to see where I use it.'}</h3>
                {tool && (
                  <button
                    className="primary patch-tool"
                    onClick={() => {
                      navigate('Workbench')
                      patch(tool)
                    }}
                  >
                    <Cable /> Plug in {tool}
                  </button>
                )}
                {tool && projectRows(tool)}
              </>
            )}
            {page === 'Contact' && (
              <>
                <p>
                  Have a project in mind or a question about something on the desk? Send me an email or a
                  message on Instagram.
                </p>
                <ContactLinks />
                <button
                  className="copy"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText('@har3hhhhh')
                      setCopied(true)
                      play('pop')
                      setTimeout(() => setCopied(false), 1800)
                    } catch {
                      window.prompt('Instagram handle', '@har3hhhhh')
                    }
                  }}
                >
                  {copied ? <Check /> : <Copy />}
                  {copied ? 'Copied' : '@har3hhhhh'}
                </button>
              </>
            )}
          </Sheet>
        )
      )}
    </main>
  )
}
createRoot(document.getElementById('root')).render(
  <>
    <App />
    <Analytics />
  </>
)
