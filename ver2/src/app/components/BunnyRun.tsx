import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'

type Mode = 'ready' | 'playing' | 'paused' | 'finished'
type Thing = { id: number; x: number; kind: 'mushroom' | 'carrot' | 'moth'; tall?: boolean; grounded?: boolean }
type Run = {
  mode: Mode
  height: number
  velocity: number
  ducking: boolean
  distance: number
  carrots: number
  things: Thing[]
  spawnIn: number
  serial: number
}

export type BunnyMotion = Pick<Run, 'distance' | 'height' | 'velocity' | 'ducking'> & { still: boolean }

const ground = 244
const bestKey = 'bunny-run-session-best'
const minObstacleGap = 310
const mothTop = 43
const mothBottom = 18
const openingThingCount = 4
const carrotLift = (thing: Thing) => thing.grounded ? 22 : 77

function initialRun(mode: Mode = 'ready', width = 960): Run {
  const first = Math.max(235, width * 0.73)
  const second = Math.max(first + minObstacleGap, width * 0.91)
  return {
    mode,
    height: 0,
    velocity: 0,
    ducking: false,
    distance: 0,
    carrots: 0,
    things: [
      { id: 0, x: first, kind: 'mushroom' },
      { id: 1, x: first - 97, kind: 'carrot', grounded: true },
      { id: 2, x: second, kind: 'mushroom', tall: true },
      { id: 3, x: second - 19, kind: 'carrot' },
    ],
    spawnIn: Math.max(0, second - (width + 36) + minObstacleGap + 45),
    serial: openingThingCount,
  }
}

const scoreOf = (run: Run) => Math.floor(run.distance / 12) + run.carrots * 25
const formatScore = (score: number) => String(score).padStart(4, '0')
const bunnyX = (width: number) => Math.min(112, width * 0.19)

function advance(run: Run, dt: number, width: number): Run {
  if (dt <= 0) return run
  const speed = 235 + Math.min(190, run.distance / 75)
  const dx = speed * dt
  const height = Math.max(0, run.height + run.velocity * dt)
  const velocity = height > 0 ? run.velocity - 1180 * dt : 0
  const bunnyHeight = run.ducking && height === 0 ? 15 : 24
  const x = bunnyX(width)
  let spawnIn = run.spawnIn - dx
  let serial = run.serial
  let carrots = run.carrots
  let hit = false
  const things = run.things.flatMap((thing) => {
    const next = { ...thing, x: thing.x - dx }
    if (next.x < -40) return []
    if (next.kind === 'mushroom' && next.x < x + 36 && next.x + 25 > x + 9 && height < (next.tall ? 29 : 22)) {
      hit = true
    }
    if (next.kind === 'moth' && next.x < x + 36 && next.x + 32 > x + 9 && height < mothTop && height + bunnyHeight > mothBottom) {
      hit = true
    }
    if (next.kind === 'carrot' && next.x < x + 41 && next.x + 19 > x + 5) {
      const lift = carrotLift(next)
      if (height < lift - 1 && height + bunnyHeight > lift - 23) {
        carrots += 1
        return []
      }
    }
    return [next]
  })
  if (spawnIn <= 0) {
    const entry = width + 36
    const spawnX = things.reduce((x, thing) => thing.kind !== 'carrot' ? Math.max(x, thing.x + minObstacleGap) : x, entry)
    const spawnMoth = serial === openingThingCount || Math.random() < 0.3
    if (spawnMoth) {
      things.push({ id: serial++, x: spawnX, kind: 'moth' })
    } else {
      things.push({ id: serial++, x: spawnX, kind: 'mushroom', tall: Math.random() > 0.48 })
    }
    const pickupRoll = Math.random()
    if (pickupRoll < 0.41) {
      things.push({ id: serial++, x: spawnX + 150 + Math.random() * 42, kind: 'carrot', grounded: true })
    } else if (!spawnMoth && pickupRoll < 0.83) {
      things.push({ id: serial++, x: spawnX - 19, kind: 'carrot' })
    }
    spawnIn = spawnX - entry + Math.max(minObstacleGap, speed * (1.24 + Math.random() * 0.63))
  }
  return { ...run, mode: hit ? 'finished' : 'playing', height, velocity, distance: run.distance + dx, carrots, things, spawnIn, serial }
}

function Carrot() {
  return (
    <>
      <path fill="#9dd4ad" d="M13 6V2h3v3h3V1h4v4h-3v3h-4v3h-4V8h-2V4h3z" />
      <path fill="#f5a679" d="M10 7h5v2h4v5h-3v3h-3v3H9v2H3v-4h2v-4h2v-4h3z" />
      <path fill="#bf685a" d="M10 12h3v2h-3zM6 16h3v2H6zM13 17h3v-3h2v-3h1v3h-3v3h-3v3H9v2H3v-2h6v-3z" />
    </>
  )
}

const basketCarrots = [[10, 5], [18, 3], [3, 8], [25, 7]] as const

function CarrotBasket({ count }: { count: number }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 36 32" className="h-9 w-10 shrink-0" shapeRendering="crispEdges">
      <path fill="#9c6845" d="M6 19V10h2V7h3V5h3V4h8v1h3v2h3v3h2v9h-3v-8h-2V8h-3V7h-8v1h-3v3H9v8z" />
      <path fill="#80543b" d="M3 17h30v5H3z" />
      {basketCarrots.slice(0, count).map(([x, y], index) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <path fill="#4d9254" d="M0 1h2v2h1V0h2v3h1V1h2v3H6v2H2V4H0z" />
          <path fill={index % 2 ? '#eb985f' : '#f4aa71'} d="M2 5h5v2h1v3H7v3H6v3H4v-2H3v-3H2V9H1V7h1z" />
          <path fill="#b66c4a" d="M2 8h2v1H2zM5 11h2v1H5z" />
        </g>
      ))}
      <path fill="#b2794f" d="M4 21h28v4h-2v3h-2v2H8v-2H6v-3H4z" />
      <path fill="#e2ae78" d="M7 22h22v3h-2v3H9v-3H7z" />
      <path fill="#c38b5e" d="M9 23h18v1H9zM11 25h14v1H11zM12 22h1v6h-1zM17 22h1v6h-1zM22 22h1v6h-1z" />
      <path fill="#c58d60" d="M2 18h32v4H2z" />
      <path fill="#efbf8b" d="M3 18h30v1H3z" />
    </svg>
  )
}

function Mushroom() {
  return (
    <>
      <path fill="#edc0cb" d="M10 13h8v9h3v4H8v-4h2z" />
      <path fill="#d48ab0" d="M9 1h11v2h4v3h3v4h2v6H1v-6h2V6h3V3h3z" />
      <path fill="#ac668e" d="M1 13h28v3H1z" />
      <path fill="#fae0e7" d="M8 5h4v3H8zM17 4h4v4h-4zM21 10h4v2h-4zM5 10h3v2H5z" />
    </>
  )
}

function Moth({ wingsUp = true }: { wingsUp?: boolean }) {
  return (
    <>
      <path fill="#946282" d={wingsUp
        ? 'M12 14H9V11H6V8H4V3H6V1H12V3H16V6H19V10H21V8H24V6H29V8H32V13H29V16H25V18H12Z'
        : 'M12 13H8v-2H4v3H2v5h3v3h6v2h6v-3h6v-2h5v-2h4v-4h-3v-2h-7v2Z'} />
      <path fill="#f7c6e2" d={wingsUp ? 'M8 5h4v3H8zM12 8h4v3h-4zM25 9h3v3h-3z' : 'M6 15h4v3H6zM11 18h4v3h-4zM24 14h4v3h-4z'} />
      <path fill="#66475e" d="M3 13h3v-2h3v2h5v2h8v2h4v3h-7v2H8v-2H4v-2H1v-3h2zM1 9h2v2h2v2H3v-2H1z" />
      <path fill="#fffdf8" d="M5 15h2v2H5z" />
    </>
  )
}

function PixelIcon({ name }: { name: 'jump' | 'mushroom' | 'carrot' | 'moth' }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 30 28" className="h-6 w-6 shrink-0" shapeRendering="crispEdges">
      {name === 'mushroom' ? <Mushroom /> : name === 'carrot' ? <g transform="translate(3 3)"><Carrot /></g> : name === 'moth' ? <g transform="translate(0 3) scale(.9)"><Moth /></g> : (
        <path fill="currentColor" d="M13 4h4v3h3v3h3v4h-4v-3h-2v12h-4V11h-2v3H7v-4h3V7h3z" />
      )}
    </svg>
  )
}

const stars = [
  [37, 40, 2], [74, 90, 2], [131, 63, 3], [173, 31, 2], [219, 127, 2], [265, 65, 2], [313, 32, 2],
  [348, 109, 3], [418, 51, 2], [473, 91, 2], [524, 30, 3], [578, 115, 2], [629, 55, 2],
  [697, 31, 2], [730, 104, 3], [784, 34, 2], [843, 135, 2], [884, 43, 3], [924, 96, 2],
]

function Meadow() {
  return (
    <svg aria-hidden="true" viewBox="0 0 960 300" preserveAspectRatio="none" shapeRendering="crispEdges" className="absolute inset-0 h-full w-full">
      <rect width="960" height="300" fill="var(--color-bunny)" />
      {stars.map(([x, y, size]) => <rect key={x} x={x} y={y} width={size} height={size} fill={size === 3 ? '#d29bc3' : '#edcce3'} />)}
      <path fill="#dfadd2" d="M152 91h3v6h6v3h-6v6h-3v-6h-6v-3h6zM879 71h2v5h5v2h-5v5h-2v-5h-5v-2h5z" />
      <path fill="#efc5df" d="M0 171h30v-10h30v-10h39v-12h35v-10h51v10h32v12h32v14h37v10h35v12h49v-12h38v-14h33v-11h46v10h35v14h41v9h50v-13h32v-13h37v-10h34v-12h46v-9h33v10h35v12h39v12h41v-12h50v95H0z" />
      <path fill="#d7dbb9" d="M0 204h43v-10h31v-11h53v-9h52v9h38v10h38v11h57v-8h54v-8h38v8h46v8h54v12h51v-10h41v-13h53v-8h46v8h46v11h52v-15h41v-8h54v8h43v14h29v42H0z" />
      <path fill="#96bb90" d="M0 227h47v-5h43v-6h54v5h38v7h48v-4h47v-7h54v7h66v5h71v-4h53v-7h45v7h58v4h76v-5h64v-9h53v7h57v6h54v-5h42v-6h20v28H0z" />
      <rect y="244" width="960" height="56" fill="var(--color-foreground)" />
      <path fill="#74a978" d="M22 257h28v2H22zM98 272h14v2H98zM154 252h38v2h-38zM201 283h21v2h-21zM277 263h28v2h-28zM347 253h54v2h-54zM465 279h27v2h-27zM541 264h24v2h-24zM608 254h49v2h-49zM708 280h21v2h-21zM768 259h31v2h-31zM830 252h56v2h-56zM905 274h30v2h-30z" />
      <path fill="var(--color-foreground)" d="M52 242h3v-6h3v6h4v2H52zM307 244v-4h4v-4h3v8zM666 244v-4h4v-5h3v9zM913 244v-6h3v3h5v3z" />
    </svg>
  )
}

function Moon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 60 60" shapeRendering="crispEdges" className="pointer-events-none absolute top-[14%] right-[12.5%] size-[clamp(2.25rem,7vw,4rem)]">
      <path fill="var(--color-background)" d="M20 1h20v4h9v6h6v9h4v20h-4v9h-6v6h-9v4H20v-4h-9v-6H5v-9H1V20h4v-9h6V5h9Z" />
      <path fill="#f2ece9" d="M5 26h12v4h11v3H5zM6 41h21v3h11v3H11v-3H6zM35 15h18v4H35z" />
    </svg>
  )
}

const primaryButton = 'inline-flex min-h-11 items-center justify-center gap-2.5 bg-bunny px-6 py-2 text-base font-bold text-foreground hover:bg-[#f1bce7]'
const tips = [
  { icon: 'mushroom', title: 'Jump over mushrooms', text: 'Space, ↑, or tap the field' },
  { icon: 'moth', title: 'Duck under moths', text: 'Hold the Down Arrow (↓)' },
  { icon: 'carrot', title: 'Collect carrots', text: '+25 points each' },
] as const

export default function BunnyRun({ renderBunny, onClose }: { renderBunny: (motion: BunnyMotion) => ReactNode; onClose?: () => void }) {
  const modal = useRef<HTMLDialogElement>(null)
  const [run, setRun] = useState(() => initialRun())
  const engine = useRef(run)
  const [best, setBest] = useState(() => {
    try { return Number(window.sessionStorage.getItem(bestKey)) || 0 } catch { return 0 }
  })
  const [width, setWidth] = useState(960)
  const field = useRef<HTMLDivElement>(null)
  const jumpButton = useRef<HTMLButtonElement>(null)
  const actionButton = useRef<HTMLButtonElement>(null)
  const focusAction = useRef(false)
  const focusField = useRef(false)
  const score = scoreOf(run)

  useEffect(() => {
    document.documentElement.dataset.bunnyGame = "true"
    window.dispatchEvent(new CustomEvent("bunnygamechange"))
    return () => {
      delete document.documentElement.dataset.bunnyGame
      window.dispatchEvent(new CustomEvent("bunnygamechange"))
    }
  }, [])

  const closeGame = () => {
    try {
      window.sessionStorage.setItem(bestKey, String(Math.max(best, scoreOf(engine.current))))
    } catch { /* Storage can be disabled. */ }
    modal.current?.close()
    onClose?.()
  }

  useLayoutEffect(() => {
    const dialog = modal.current
    if (!dialog) return
    dialog.showModal()
    actionButton.current?.focus({ preventScroll: true })
    return () => { if (dialog.open) dialog.close() }
  }, [])

  const update = useCallback((next: Run) => {
    engine.current = next
    setRun(next)
  }, [])

  useEffect(() => {
    const previous = document.title
    document.title = 'Bunny Run'
    return () => { document.title = previous }
  }, [])

  useEffect(() => {
    const element = field.current
    if (!element) return
    const resize = () => {
      const w = Math.round(element.clientWidth / Math.max(1, element.clientHeight) * 300)
      if (w > 0) setWidth(w)
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (run.mode === 'playing' && focusField.current) {
      focusField.current = false
      jumpButton.current?.focus({ preventScroll: true })
    } else if (run.mode !== 'playing' && focusAction.current) {
      focusAction.current = false
      actionButton.current?.focus({ preventScroll: true })
    }
  }, [run.mode])

  useEffect(() => {
    if (run.mode !== 'playing') return
    let frame: number
    let previous: number | undefined
    const tick = (now: number) => {
      if (engine.current.mode !== 'playing') return
      const next = advance(engine.current, Math.min((now - (previous ?? now)) / 1000, 0.032), width)
      previous = now
      if (next.mode === 'finished') {
        focusAction.current = field.current?.contains(document.activeElement) ?? false
        const result = scoreOf(next)
        setBest((old) => Math.max(old, result))
      }
      update(next)
      if (next.mode === 'playing') frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [run.mode, width, update])

  useEffect(() => {
    try { window.sessionStorage.setItem(bestKey, String(best)) } catch { /* Storage can be disabled. */ }
  }, [best])

  const act = useCallback(() => {
    const current = engine.current
    if (current.mode === 'playing') {
      if (current.height === 0 && current.velocity === 0) update({ ...current, velocity: 465, ducking: false })
    } else {
      focusField.current = true
      update(current.mode === 'paused' ? { ...current, mode: 'playing' } : initialRun('playing', width))
    }
  }, [update, width])

  const duck = useCallback((ducking: boolean) => {
    const current = engine.current
    if (current.mode !== 'playing') return
    if (ducking !== current.ducking) update({ ...current, ducking })
  }, [update])

  const pause = useCallback(() => {
    if (engine.current.mode !== 'playing') return
    focusAction.current = true
    update({ ...engine.current, mode: 'paused', ducking: false })
  }, [update])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return
      if (event.key.toLowerCase() === 'p') {
        if (event.repeat) return
        if (engine.current.mode === 'playing') pause()
        else if (engine.current.mode === 'paused') act()
        return
      }
      const target = event.target
      if (target instanceof HTMLElement && target.closest('input, textarea, select, [contenteditable]')) return
      if (event.key === 'ArrowDown' && engine.current.mode === 'playing') {
        event.preventDefault()
        if (!event.repeat) duck(true)
        return
      }
      if (event.code !== 'Space' && event.key !== 'ArrowUp') return
      if (event.code === 'Space' && target instanceof HTMLElement && target.closest('a, button') && target !== jumpButton.current) return
      event.preventDefault()
      if (!event.repeat) act()
    }
    const onKeyUp = (event: KeyboardEvent) => { if (event.key === 'ArrowDown') duck(false) }
    const onVisibility = () => { if (document.hidden) pause() }
    window.addEventListener('keydown', onKey)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', pause)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', pause)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [act, duck, pause])

  const scene = run.mode === 'ready' ? initialRun('ready', width) : run
  const overlay = run.mode === 'paused'
    ? { title: 'Taking a breather?', copy: 'Your run is paused.', button: 'Resume run' }
    : run.mode === 'finished'
      ? { title: 'End of the trail!', copy: `${score} points · ${run.carrots} ${run.carrots === 1 ? 'carrot' : 'carrots'} collected`, button: 'Play again' }
      : { title: 'Ready to hop?', copy: '', button: 'Start game' }

  return (
    <dialog
      ref={modal}
      aria-label="Bunny Run"
      onCancel={(event) => { event.preventDefault(); closeGame() }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-[860px] overflow-y-auto bg-background p-4 font-sans text-foreground shadow-[0_24px_70px_#23402928] backdrop:bg-[#294f35]/20 sm:p-8"
    >
      <section aria-label="Bunny Run game">
          <div className="mb-2 flex flex-wrap items-center gap-x-2 gap-y-1 sm:gap-x-4">
            <p className="flex items-center gap-1.5 text-sm font-semibold"><CarrotBasket count={run.carrots} /> <span className="tabular-nums">{run.carrots}</span> <span className="sr-only sm:not-sr-only">{run.carrots === 1 ? 'carrot' : 'carrots'}</span></p>
            <dl className="ml-auto flex items-center gap-2 text-sm sm:gap-6">
              <div className="flex items-baseline gap-1.5">
                <dt>Score</dt><dd className="text-lg font-bold tabular-nums">{formatScore(score)}</dd>
              </div>
              <div className="flex items-baseline gap-1.5">
                <dt title="Best score this browser tab">Best</dt><dd className="text-lg font-bold tabular-nums">{formatScore(Math.max(best, score))}</dd>
              </div>
            </dl>
            <button type="button" aria-label="Close Bunny Run" onClick={closeGame} className="grid size-11 shrink-0 place-items-center bg-transparent text-foreground transition-colors hover:bg-accent">
              <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="square"><path d="m6 6 12 12M18 6 6 18" /></svg>
            </button>
          </div>

          <div ref={field} className="relative isolate h-[clamp(220px,44dvh,340px)] overflow-hidden">
            <Meadow />
            <Moon />
            <svg aria-hidden="true" viewBox={`0 0 ${width} 300`} preserveAspectRatio="none" shapeRendering="crispEdges" className="pointer-events-none absolute inset-0 h-full w-full">
              {scene.things.map((thing) => thing.kind === 'carrot' ? (
                <g key={thing.id} transform={`translate(${Math.round(thing.x)} ${ground - carrotLift(thing)})`}>
                  <Carrot />
                </g>
              ) : thing.kind === 'moth' ? (
                <g key={thing.id} transform={`translate(${Math.round(thing.x)} ${ground - mothTop})`}>
                  <Moth wingsUp={Math.floor(scene.distance / 22) % 2 === 0} />
                </g>
              ) : (
                <g key={thing.id} transform={`translate(${Math.round(thing.x)} ${ground - (thing.tall ? 34 : 26)}) scale(1 ${thing.tall ? 34 / 26 : 1})`}>
                  <Mushroom />
                </g>
              ))}
              <g transform={`translate(${Math.round(bunnyX(width))} ${Math.round(ground - 30 - run.height)})`}>
                {renderBunny({ distance: run.distance, height: run.height, velocity: run.velocity, ducking: run.ducking, still: run.mode === 'ready' || run.mode === 'finished' })}
              </g>
            </svg>

            {run.mode === 'playing' ? (
              <>
                <button type="button" ref={jumpButton} aria-label="Jump" onClick={act} className="absolute inset-0 h-full w-full cursor-pointer touch-manipulation focus-visible:outline-offset-[-4px]" />
                <button type="button" onClick={pause} className="absolute top-2 right-2 grid size-11 place-items-center bg-background hover:bg-[#e9f2e2] sm:top-3 sm:right-3" aria-label="Pause run" aria-keyshortcuts="P" title="Pause (P)">
                  <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" fill="currentColor"><path d="M1 0h3v12H1zM8 0h3v12H8z" /></svg>
                </button>
              </>
            ) : (
              <div className="absolute inset-x-2 top-[39%] mx-auto w-fit max-w-[calc(100%-1rem)] min-h-[220px] -translate-y-1/2 flex flex-col items-center justify-center bg-background px-7 py-8 text-center sm:px-10 sm:py-10">
                <p role="status" className="text-[clamp(1.4rem,4.5vw,2rem)] leading-none font-bold tracking-tight">{overlay.title}</p>
                {overlay.copy && <p className="mt-4 text-sm sm:text-base">{overlay.copy}</p>}
                <button ref={actionButton} type="button" onClick={act} className={`${primaryButton} mt-5`}>
                  <svg aria-hidden="true" viewBox="0 0 12 12" className="size-3.5" shapeRendering="crispEdges"><path fill="currentColor" d="M2 1h2v1h2v1h2v1h2v1h1v2h-1v1H8v1H6v1H4v1H2z" /></svg>
                  {overlay.button}
                </button>
              </div>
            )}
          </div>

      </section>

      <section aria-label="How to play" className="mt-3 grid gap-2 sm:mt-5 sm:grid-cols-3 sm:gap-4">
        {tips.map((tip) => (
          <div key={tip.title} className="flex items-center gap-2">
            <PixelIcon name={tip.icon} />
            <div className="flex flex-wrap items-baseline gap-x-2 sm:block">
              <h2 className="text-sm leading-tight font-bold sm:text-base">{tip.title}</h2>
              <p className="text-sm leading-snug">{tip.text}</p>
            </div>
          </div>
        ))}
      </section>
    </dialog>
  )
}
