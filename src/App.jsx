import React, { useEffect, useRef, useState } from 'react'
import { projects, art } from './projects.js'
import { createWorld } from './world/createWorld.js'

const hintText = [
  'Hover over the front door to open it, then step inside',
  '',
  'Hover over a chair and click it to take a seat. The EXIT door is at the back on the right',
  '',
  'Come back any time',
]
const stepNames = ['Arrive', 'Enter', 'Take a seat', 'View', 'Exit']
const photoStyle = { width: '100%', height: '100%', objectFit: 'contain', background: '#f6f1e6', display: 'block' }

export default function App() {
  // What the visitor sees. The 3D scene reads and changes these through `host`.
  const [scene, setSceneState] = useState('porch')
  const [idx, setIdx] = useState(0)
  const [sub, setSub] = useState(0)
  const [stepN, setStepN] = useState(0)
  const [hint, setHint] = useState(hintText[0])
  const [loading, setLoading] = useState('')
  const [fadeOn, setFadeOn] = useState(false)

  // Refs hold the latest values for the scene and for keyboard handlers.
  const sceneRef = useRef('porch')
  const idxRef = useRef(0)
  const subRef = useRef(0)
  const worldRef = useRef(null)
  const canvasRef = useRef(null)
  const tipRef = useRef(null)
  const galleryRef = useRef(null)
  const swipe = useRef(null)

  const setIdxBoth = (i) => { idxRef.current = i; setIdx(i) }
  const setSubBoth = (k) => { subRef.current = k; setSub(k) }
  const stepTo = (n, hintIndex = n) => { setStepN(n); setHint(hintText[hintIndex] || '') }

  function applyScene(s) {
    sceneRef.current = s
    setSceneState(s)
    document.body.dataset.s = s
    const w = worldRef.current
    if (s === 'porch') { w?.toPorch(); stepTo(0) }
    if (s === 'room') stepTo(2)
    if (s === 'seated') stepTo(3)
    if (s === 'viewing') stepTo(3)
    if (s === 'bye') { w?.toPorch(); stepTo(5, 4) }
  }

  function fade(fn) {
    setFadeOn(true)
    setTimeout(() => { fn(); setTimeout(() => setFadeOn(false), 120) }, 650)
  }

  // Leaving: stand up first if seated, then walk out through the exit door.
  function leave() {
    const w = worldRef.current
    if (!w) { applyScene('bye'); return }
    const out = () => {
      sceneRef.current = 'leaving'
      document.body.dataset.s = 'leaving'
      setHint('Heading out through the exit…')
      w.leaveRoom(() => fade(() => applyScene('bye')))
    }
    const s = sceneRef.current
    if (s === 'seated' || s === 'viewing') { applyScene('seated'); w.stand(out) }
    else if (s === 'room') out()
  }

  // Arrows loop through the photos of the open frame, then start again at the first.
  // A frame with a single picture moves on to the next frame instead.
  function go(d) {
    const p = projects[idxRef.current]
    if (p.more) {
      const n = p.more.length
      setSubBoth((subRef.current + d + n) % n)
      return
    }
    const ni = (idxRef.current + d + projects.length) % projects.length
    setIdxBoth(ni)
    setSubBoth(0)
  }

  // Build the 3D world once, then start on the porch.
  useEffect(() => {
    const world = createWorld({
      canvas: canvasRef.current,
      tipEl: tipRef.current,
      loadingEl: { set textContent(v) { setLoading(v) }, remove() { setLoading('') } },
      projects,
      hintText,
      art,
      getScene: () => sceneRef.current,
      setScene: applyScene,
      getIdx: () => idxRef.current,
      selectProject: (i) => { setIdxBoth(i); setSubBoth(0) },
      steps: (n) => stepTo(n),
      hint: (t) => setHint(t),
      leave,
      fade,
    })
    worldRef.current = world
    applyScene('porch')
    requestAnimationFrame(() => requestAnimationFrame(() => canvasRef.current?.classList.add('ready')))
    return () => {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Keyboard: arrows move between photos and projects, Escape returns to the seat.
  useEffect(() => {
    const onKey = (e) => {
      if (sceneRef.current !== 'viewing') return
      if (e.key === 'ArrowLeft') go(-1)
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'Escape') applyScene('seated')
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Keep the open frame's gallery at the top, and the chosen thumbnail in view.
  useEffect(() => {
    if (scene === 'viewing' && galleryRef.current) galleryRef.current.scrollTop = 0
  }, [scene])
  useEffect(() => {
    document.querySelector('.thumb.cur')?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' })
  }, [idx])

  const p = projects[idx]
  const photo = p.more ? p.more[sub] : p.img
  const viewing = scene === 'viewing'

  return (
    <>
      <header>
        <h1>Hall of <span>Fame</span></h1>
        <ol className="steps">
          {stepNames.map((name, i) => (
            <li key={name} className={i < stepN ? 'done' : i === stepN ? 'now' : ''}>{name}</li>
          ))}
        </ol>
      </header>

      <div id="world">
        {loading && <div className="loading">{loading}</div>}
        <canvas id="gl" ref={canvasRef} aria-label="A 3D front porch with a wooden door that opens into a conference room with a long dark table, black leather chairs, framed projects and an exit door" />
      </div>
      <div className="tip" ref={tipRef} />
      <div className="hint" role="status">{hint}</div>

      <div className="seatbar">
        <span>You're seated. Point at a frame to view it, or hover the EXIT door to leave</span>
        <button className="btn" onClick={() => worldRef.current?.stand()}>Stand up</button>
      </div>

      <section className={'gallery' + (viewing ? ' on' : '')} id="gallery" ref={galleryRef}
        aria-label="Hall of Fame gallery" aria-hidden={!viewing}
        onPointerDown={(e) => { swipe.current = { x: e.clientX, y: e.clientY, t: performance.now() } }}
        onPointerUp={(e) => {
          const s = swipe.current; swipe.current = null
          if (!s || performance.now() - s.t > 700 || e.target.closest('.thumbs, .strip')) return
          const dx = e.clientX - s.x, dy = e.clientY - s.y
          if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1)
        }}>
        <div className="viewer">
          <button className="nav" aria-label="Previous project" onClick={() => go(-1)}>‹</button>
          <article className="piece">
            <div className="bigframe">
              <div className="mat">
                {photo
                  ? <img src={photo} alt={p.title} style={photoStyle} />
                  : <div style={{ width: '100%', height: '100%' }} dangerouslySetInnerHTML={{ __html: art(p, true) }} />}
              </div>
            </div>
            <div className="plaque">
              <span className="count">{idx + 1} of {projects.length}</span>
              <h2>{p.title}</h2>
              <div className="who">{p.who} · {p.year}</div>
              {p.award && <div className="award">{p.award}</div>}
              <p>{p.captions ? p.captions[sub] : p.text}</p>
              <ul className="tags">{p.tags.map((t) => <li key={t}>{t}</li>)}</ul>
            </div>
            {p.more && (
              <div className="strip">
                {p.more.map((src, k) => (
                  <img key={src} src={src} alt={`${p.title} photo ${k + 1}`}
                    className={k === sub ? 'cur' : ''} onClick={() => setSubBoth(k)} />
                ))}
              </div>
            )}
          </article>
          <button className="nav" aria-label="Next project" onClick={() => go(1)}>›</button>
        </div>
        <div>
          <div className="thumbs">
            {projects.map((q, i) => (
              <button key={q.mark} className={'thumb' + (i === idx ? ' cur' : '')} aria-label={q.title}
                onClick={() => { setIdxBoth(i); setSubBoth(0) }} dangerouslySetInnerHTML={{ __html: art(q) }} />
            ))}
          </div>
          <div className="bar">
            <button className="btn" onClick={() => applyScene('seated')}>Close frame</button>
          </div>
          <p className="sample">Placeholders for now: send your graduation photo, certificates and project pictures to replace them.</p>
        </div>
      </section>

      <section className={'scene' + (scene === 'bye' ? ' on' : '')} id="bye" aria-label="Goodbye">
        <div className="farewell"><div>
          <h2>Thanks for visiting</h2>
          <p>You've seen every frame in the Hall of Fame. The door is always open when you want to come back.</p>
          <button className="btn gold" onClick={() => { setIdxBoth(0); applyScene('porch') }}>Visit again</button>
        </div></div>
      </section>
      <div id="fade" className={fadeOn ? 'on' : ''} />
    </>
  )
}
