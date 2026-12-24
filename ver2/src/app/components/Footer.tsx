import { useEffect, useRef, useState, useSyncExternalStore } from "react"
import { useNavigate } from "react-router"
import { motion } from "motion/react"
import { useInView } from "../hooks"
import { BG, FG, AC, BDRC, MONO } from "../constants"
import BunnyRun, { type BunnyMotion } from "./BunnyRun"

export const BUNNY_POSES = [
  {
    silhouette: "M7 23H9V20H12V18H17V17H22V18H24V15H25V13H23V11H21V9H20V7H22V8H24V10H26V11H27V9H26V6H25V4H28V6H29V9H30V11H32V12H34V14H36V16H35V18H32V21H31V25H32V28H34V30H29V29H27V25H25V27H23V28H26V30H12V29H9V27H6V26H5V24H7Z",
    eye: [32, 14],
  },
  {
    silhouette: "M6 24H8V22H11V19H15V18H22V19H26V17H27V15H25V13H23V11H21V9H24V10H26V12H28V13H29V11H28V9H27V7H30V9H31V11H32V13H35V15H37V17H39V19H38V21H34V23H32V26H34V28H36V30H29V29H26V27H23V29H19V30H12V29H10V27H6V26H5V24Z",
    eye: [35, 17],
  },
  {
    silhouette: "M8 23H10V20H12V17H15V15H19V14H25V13H27V10H25V8H23V6H22V4H25V5H27V7H29V8H30V6H29V4H28V2H31V4H32V6H33V8H36V10H38V12H40V14H38V16H34V18H35V20H38V22H39V24H35V23H32V21H30V22H27V23H23V25H20V27H17V29H12V27H14V25H10V26H7V25H6V23Z",
    eye: [36, 12],
  },
  {
    silhouette: "M6 13H9V12H13V10H17V9H23V10H27V9H30V8H31V7H29V5H27V3H30V4H32V6H34V7H35V5H33V3H32V1H35V3H36V5H38V7H40V9H42V11H44V13H43V15H38V17H40V19H43V21H46V23H42V22H39V21H36V19H33V17H30V18H24V17H20V16H17V17H14V19H11V21H7V19H9V17H11V15H6Z",
    eye: [40, 11],
  },
  {
    silhouette: "M6 15H9V16H12V14H16V13H22V14H26V15H29V14H32V12H30V10H28V8H26V6H29V7H31V9H33V10H34V8H33V6H32V4H35V6H36V8H37V10H39V12H41V14H43V16H42V18H38V20H39V23H41V25H43V27H39V26H36V24H34V22H32V24H29V25H26V24H23V22H20V20H17V21H14V23H10V22H8V20H11V18H7V17H6Z",
    eye: [39, 14],
  },
  {
    silhouette: "M7 23H10V21H12V19H16V18H23V19H27V18H29V15H27V13H25V11H23V9H26V10H28V12H30V13H31V11H30V9H29V7H32V9H33V11H34V13H37V15H39V17H41V19H40V21H36V24H35V27H37V28H39V30H32V29H30V26H28V27H24V29H21V30H14V29H11V27H8V26H6V24H7Z",
    eye: [37, 17],
  },
]

const MOTION_QUERY = "(prefers-reduced-motion: reduce)"

function subscribeToMotion(onChange: () => void) {
  const media = window.matchMedia(MOTION_QUERY)
  media.addEventListener("change", onChange)
  return () => media.removeEventListener("change", onChange)
}

function prefersReducedMotion() {
  return window.matchMedia(MOTION_QUERY).matches
}

function FooterBunny({ onOpenGame }: { onOpenGame: () => void }) {
  const [paused, setPaused] = useState(false)
  const [frame, setFrame] = useState(0)
  const [calloutVisible, setCalloutVisible] = useState(false)
  const reduceMotion = useSyncExternalStore(subscribeToMotion, prefersReducedMotion, () => true)

  useEffect(() => {
    if (paused || reduceMotion) return
    const interval = window.setInterval(() => {
      setFrame((current) => (current + 1) % BUNNY_POSES.length)
    }, 175)
    return () => window.clearInterval(interval)
  }, [paused, reduceMotion])

  useEffect(() => {
    if (reduceMotion) setFrame(0)
  }, [reduceMotion])

  const pose = BUNNY_POSES[frame]
  const bunny = (
    <svg
      viewBox="0 0 50 32"
      width="416"
      height="266"
      shapeRendering="crispEdges"
      className="block h-auto w-full"
      role={reduceMotion ? "img" : undefined}
      aria-label={reduceMotion ? "Pink pixel bunny" : undefined}
      aria-hidden={!reduceMotion || undefined}
    >
      <path d={`${pose.silhouette} M${pose.eye[0]} ${pose.eye[1]}h1v1h-1Z`} fill={AC} fillRule="evenodd" />
    </svg>
  )

  if (reduceMotion) return (
    <button type="button" aria-label="Open Bunny Run game" onClick={onOpenGame}
      onMouseEnter={() => setCalloutVisible(true)} onMouseLeave={() => setCalloutVisible(false)}
      className="relative block w-[22rem] cursor-pointer rounded-sm sm:w-[28rem] lg:w-[32rem]">
      {bunny}
      <span className={`pointer-events-none absolute z-50 -top-14 left-1/2 -translate-x-1/2 whitespace-nowrap transition-all duration-200 ${calloutVisible ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"}`}>
        <span className="block bg-accent px-3 py-2 text-xs font-bold uppercase tracking-wide text-foreground">Click me!</span>
        <svg aria-hidden="true" width="14" height="8" viewBox="0 0 14 8" className="mx-auto block"><path d="M0 0h14L7 8Z" fill={AC} /></svg>
      </span>
    </button>
  )

  return (
    <button
      type="button"
      aria-label="Open Bunny Run game"
      title="Play Bunny Run"
      onClick={onOpenGame}
      onMouseEnter={() => setCalloutVisible(true)} onMouseLeave={() => setCalloutVisible(false)}
      className="relative block w-[22rem] cursor-pointer rounded-sm sm:w-[28rem] lg:w-[32rem]"
    >
      {bunny}
      <span className={`pointer-events-none absolute z-50 -top-14 left-1/2 -translate-x-1/2 whitespace-nowrap transition-all duration-200 ${calloutVisible ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"}`}>
        <span className="block bg-accent px-3 py-2 text-xs font-bold uppercase tracking-wide text-foreground">Click me!</span>
        <svg aria-hidden="true" width="14" height="8" viewBox="0 0 14 8" className="mx-auto block"><path d="M0 0h14L7 8Z" fill={AC} /></svg>
      </span>
    </button>
  )
}

function GameBunny({ height, velocity, ducking, distance, still }: {
  height: number
  velocity: number
  ducking: boolean
  distance: number
  still: boolean
}) {
  if (still) {
    const { silhouette, eye: [x, y] } = BUNNY_POSES[0]
    return <path d={`${silhouette} M${x} ${y}h1v1h-1Z`} fill="var(--color-background)" fillRule="evenodd" />
  }
  if (ducking && height === 0) {
    const { silhouette, eye: [x, y] } = BUNNY_POSES[1]
    return <g transform="translate(0 12) scale(1 .6)"><path d={`${silhouette} M${x} ${y}h1v1h-1Z`} fill="var(--color-background)" fillRule="evenodd" /></g>
  }
  const pose = height > 0
    ? velocity > 290 ? 2 : velocity > -160 ? 3 : 4
    : [1, 2, 5, 0][Math.floor(distance / 17) % 4] ?? 0
  const { silhouette, eye: [x, y] } = BUNNY_POSES[pose]
  return <path d={`${silhouette} M${x} ${y}h1v1h-1Z`} fill="var(--color-background)" fillRule="evenodd" />
}

type BunnyGameMode = "ready" | "playing" | "paused" | "finished"
type BunnyGameThing = {
  id: number
  x: number
  kind: "mushroom" | "carrot" | "moth"
  tall?: boolean
}

function BunnyGameModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const frameRef = useRef(0)
  const nextIdRef = useRef(4)
  const [mode, setMode] = useState<BunnyGameMode>("ready")
  const [height, setHeight] = useState(0)
  const [velocity, setVelocity] = useState(0)
  const [ducking, setDuck] = useState(false)
  const heightRef = useRef(0)
  const velocityRef = useRef(0)
  const duckingRef = useRef(false)
  const [distance, setDistance] = useState(0)
  const [carrots, setCarrots] = useState(0)
  const [things, setThings] = useState<BunnyGameThing[]>([
    { id: 0, x: 700, kind: "mushroom" },
    { id: 1, x: 605, kind: "carrot" },
    { id: 2, x: 1010, kind: "mushroom", tall: true },
  ])
  const [spawnIn, setSpawnIn] = useState(260)

  useEffect(() => {
    if (!open) return
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [open])

  const close = () => {
    dialogRef.current?.close()
    setMode("ready")
    onClose()
  }

  const start = () => {
    heightRef.current = 0
    velocityRef.current = 0
    duckingRef.current = false
    setHeight(0)
    setVelocity(0)
    setDuck(false)
    setDistance(0)
    setCarrots(0)
    setThings([
      { id: 0, x: 700, kind: "mushroom" },
      { id: 1, x: 605, kind: "carrot" },
      { id: 2, x: 1010, kind: "mushroom", tall: true },
    ])
    setSpawnIn(260)
    nextIdRef.current = 4
    setMode("playing")
  }

  const jump = () => {
    if (mode === "playing") {
      if (heightRef.current === 0 && velocityRef.current === 0) {
        velocityRef.current = 465
        setVelocity(465)
      }
      duckingRef.current = false
      setDuck(false)
    } else if (mode === "ready" || mode === "finished") {
      start()
    } else if (mode === "paused") {
      setMode("playing")
    }
  }

  useEffect(() => {
    if (mode !== "playing") return
    let previous: number | undefined
    let duckNow = false
    const tick = (now: number) => {
      const dt = Math.min((now - (previous ?? now)) / 1000, 0.032)
      previous = now

      heightRef.current = Math.max(0, heightRef.current + velocityRef.current * dt)
      if (heightRef.current > 0) velocityRef.current -= 1180 * dt
      else velocityRef.current = 0
      setHeight(heightRef.current)
      setVelocity(velocityRef.current)

      setDistance((current) => current + 235 * dt)
      setSpawnIn((oldSpawn) => oldSpawn - 235 * dt)

      setThings((oldThings) => {
        let collected = 0
        let hit = false
        const next = oldThings
          .map((thing) => ({ ...thing, x: thing.x - 235 * dt }))
          .filter((thing) => {
            if (thing.x < -40) return false
            if (thing.kind === "carrot" && thing.x < 153 && thing.x + 19 > 110) {
              const lift = 77
              if (heightRef.current < lift - 1 && heightRef.current + (duckingRef.current ? 15 : 24) > lift - 23) {
                collected += 1
                return false
              }
            }
            if (thing.kind === "mushroom" && thing.x < 148 && thing.x + 25 > 119 && heightRef.current < (thing.tall ? 29 : 22)) hit = true
            if (thing.kind === "moth" && thing.x < 148 && thing.x + 32 > 119 && heightRef.current < 43 && heightRef.current + (duckingRef.current ? 15 : 24) > 18) hit = true
            return true
          })

        if (collected) setCarrots((current) => current + collected)
        if (hit) setMode("finished")
        return next
      })

      frameRef.current = requestAnimationFrame(tick)
    }
    frameRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frameRef.current)
  }, [mode])

  useEffect(() => {
    if (mode !== "playing" || spawnIn > 0) return
    const id = nextIdRef.current++
    setThings((old) => [
      ...old,
      Math.random() > 0.3
        ? { id, x: 1000, kind: "mushroom", tall: Math.random() > 0.5 }
        : { id, x: 1000, kind: "moth" },
      ...(Math.random() > 0.35 ? [{ id: nextIdRef.current++, x: 1150, kind: "carrot" as const }] : []),
    ])
    setSpawnIn(420 + Math.random() * 220)
  }, [mode, spawnIn])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === " " || event.key === "ArrowUp") {
        event.preventDefault()
        if (!event.repeat) jump()
      } else if (event.key === "ArrowDown") {
        event.preventDefault()
        if (mode === "playing") {
          duckingRef.current = true
          setDuck(true)
        }
      } else if (event.key.toLowerCase() === "p" && mode === "playing") {
        setMode("paused")
      }
    }
    const onKeyUp = (event: KeyboardEvent) => {
      if (event.key === "ArrowDown") {
        duckingRef.current = false
        setDuck(false)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    window.addEventListener("keyup", onKeyUp)
    return () => {
      window.removeEventListener("keydown", onKeyDown)
      window.removeEventListener("keyup", onKeyUp)
    }
  }, [mode, height])

  const score = Math.floor(distance / 12) + carrots * 25
  if (!open) return null
  return (
    <dialog
      ref={dialogRef}
      aria-label="Bunny Run"
      onCancel={(event) => { event.preventDefault(); close() }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-[860px] overflow-y-auto border-0 bg-background p-4 text-meadow-ink shadow-[0_24px_70px_#23402928] backdrop:bg-[#294f35]/20 sm:p-8"
      style={{ fontFamily: MONO }}
    >
      <div className="mb-3 flex items-center justify-between">
        <div className="text-sm font-bold uppercase tracking-wide">Bunny Run</div>
        <button type="button" aria-label="Close Bunny Run" onClick={close} className="grid size-11 place-items-center bg-accent text-foreground">
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m6 6 12 12M18 6 6 18" /></svg>
        </button>
      </div>

      <div className="mb-3 flex items-center justify-between text-sm">
        <span>Carrots: {carrots}</span>
        <span className="tabular-nums">Score: {String(score).padStart(4, "0")}</span>
      </div>

      <div
        className="relative h-[clamp(220px,44dvh,340px)] overflow-hidden border-2 border-foreground"
        style={{ background: "var(--color-bunny)" }}
        onPointerDown={(event) => {
          event.preventDefault()
          jump()
        }}
      >
        <svg aria-hidden="true" viewBox="0 0 960 300" preserveAspectRatio="none" shapeRendering="crispEdges" className="absolute inset-0 h-full w-full">
          <rect width="960" height="300" fill="#f1c4df" />
          <rect x="37" y="40" width="2" height="2" fill="#edcce3" />
          <rect x="131" y="63" width="3" height="3" fill="#d29bc3" />
          <rect x="265" y="65" width="2" height="2" fill="#edcce3" />
          <rect x="524" y="30" width="3" height="3" fill="#d29bc3" />
          <rect x="697" y="31" width="2" height="2" fill="#edcce3" />
          <rect x="843" y="135" width="2" height="2" fill="#edcce3" />
          <path fill="#efc5df" d="M0 171h30v-10h30v-10h39v-12h35v-10h51v10h32v12h32v14h37v10h35v12h49v-12h38v-14h33v-11h46v10h35v14h41v9h50v-13h32v-13h37v-10h34v-12h46v-9h33v10h35v12h39v12h41v-12h50v95H0z" />
          <path fill="#d7dbb9" d="M0 204h43v-10h31v-11h53v-9h52v9h38v10h38v11h57v-8h54v-8h38v8h46v8h54v12h51v-10h41v-13h53v-8h46v8h46v11h52v-15h41v-8h54v8h43v14h29v42H0z" />
          <path fill="#96bb90" d="M0 227h47v-5h43v-6h54v5h38v7h48v-4h47v-7h54v7h66v5h71v-4h53v-7h45v7h58v4h76v-5h64v-9h53v7h57v6h54v-5h42v-6h20v28H0z" />
          <rect y="244" width="960" height="56" fill={FG} />
          {things.map((thing) => (
            <g key={thing.id} transform={`translate(${Math.round(thing.x)} ${thing.kind === "moth" ? 90 : thing.kind === "carrot" ? 205 : 218})`}>
              {thing.kind === "mushroom" ? (
                <>
                  <rect x="8" y="0" width="14" height={thing.tall ? 32 : 24} fill="#edc0cb" />
                  <rect x="2" y="-10" width="26" height="14" fill="#d48ab0" />
                  <rect x="6" y="-6" width="5" height="4" fill="#fae0e7" />
                </>
              ) : thing.kind === "moth" ? (
                <>
                  <rect x="8" y="8" width="16" height="12" fill="#66475e" />
                  <rect x="2" y="2" width="10" height="10" fill="#946282" />
                  <rect x="20" y="2" width="10" height="10" fill="#946282" />
                </>
              ) : (
                <>
                  <rect x="6" y="8" width="8" height="18" fill="#f4aa71" />
                  <rect x="4" y="2" width="4" height="8" fill="#4d9254" />
                  <rect x="10" y="0" width="4" height="9" fill="#4d9254" />
                </>
              )}
            </g>
          ))}
          <g transform={`translate(112 ${220 - height - 30})`}>
            <GameBunny height={height} velocity={velocity} ducking={ducking} distance={distance} still={mode === "ready" || mode === "finished"} />
          </g>
        </svg>

        {mode !== "playing" && (
          <div className="absolute inset-x-2 top-1/2 mx-auto w-fit max-w-[calc(100%-1rem)] -translate-y-1/2 bg-background px-5 py-4 text-center">
            <p className="text-xl font-bold">
              {mode === "ready" ? "Ready to hop?" : mode === "paused" ? "Taking a breather?" : "End of the trail!"}
            </p>
            <p className="mt-1 text-sm">
              {mode === "ready" ? "Jump over mushrooms and duck under moths." : mode === "paused" ? "Your run is paused." : `${score} points · ${carrots} carrots collected`}
            </p>
            <button type="button" onClick={jump} className="mt-3 inline-flex min-h-11 items-center justify-center bg-bunny px-6 py-2 text-sm font-bold text-meadow-ink hover:bg-[#f1bce7]">
              {mode === "ready" ? "Start game" : mode === "paused" ? "Resume run" : "Play again"}
            </button>
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-3 text-xs font-bold uppercase tracking-wide">
        <span>Space / ↑ Jump</span>
        <span>Hold ↓ Duck</span>
        <button type="button" onClick={() => mode === "playing" ? setMode("paused") : mode === "paused" && setMode("playing")} className="ml-auto">
          {mode === "playing" ? "Pause (P)" : mode === "paused" ? "Resume (P)" : ""}
        </button>
      </div>
    </dialog>
  )
}

export default function Footer() {
  const { ref, vis } = useInView("-40px")
  const [heartFilled, setHeartFilled] = useState(false)
  const [gameOpen, setGameOpen] = useState(false)
  const navigate = useNavigate()

  const goToSection = (anchor: string) => {
    navigate("/")
    window.setTimeout(() => {
      document.getElementById(anchor)?.scrollIntoView({ behavior: "smooth" })
    }, 50)
  }

  const goToDoodle = () => navigate("/doodle")

  return (
    <footer className="border-t-2 border-foreground bg-background text-foreground" style={{ background: BG, color: FG }}>
      <motion.div
        ref={ref as React.RefObject<HTMLDivElement>}
        className="grid gap-10 px-5 py-12 sm:px-8 md:grid-cols-[minmax(220px,0.75fr)_minmax(0,1.25fr)] md:px-12 md:py-16 lg:py-20"
        initial={{ opacity: 0, y: 16 }}
        animate={vis ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-end justify-start">
          <FooterBunny onOpenGame={() => setGameOpen(true)} />
        </div>

        <div className="min-w-0">
          <h2
            className="mb-8 text-[clamp(3rem,6vw,5.5rem)] font-extrabold uppercase leading-[0.82]"
            style={{ fontFamily: MONO, color: FG }}
          >
            Angelina Le
          </h2>

          <div className="grid grid-cols-2 gap-8 border-t-2 border-foreground pt-5">
            <div className="flex flex-col gap-2">
              <button type="button" onClick={() => goToSection("work")} className="w-fit text-sm font-bold uppercase tracking-wide transition-colors hover:text-accent">
                Projects
              </button>
              <button type="button" onClick={() => goToSection("about")} className="w-fit text-sm font-bold uppercase tracking-wide transition-colors hover:text-accent">
                About
              </button>
              <button type="button" onClick={() => goToSection("resume")} className="w-fit text-sm font-bold uppercase tracking-wide transition-colors hover:text-accent">
                Experience
              </button>
              <button type="button" onClick={goToDoodle} className="w-fit text-sm font-bold uppercase tracking-wide transition-colors hover:text-accent">
                Doodle
              </button>
            </div>

            <div className="flex flex-col gap-2">
              <a href="https://www.linkedin.com/in/angelinavle/" target="_blank" rel="noopener noreferrer" className="w-fit text-sm font-bold uppercase tracking-wide transition-colors hover:text-accent">
                LinkedIn
              </a>
              <a href="mailto:angelinale13@gmail.com" className="w-fit text-sm font-bold uppercase tracking-wide transition-colors hover:text-accent">
                Email
              </a>
              <a href="https://www.instagram.com/angvi.design/" target="_blank" rel="noopener noreferrer" className="w-fit text-sm font-bold uppercase tracking-wide transition-colors hover:text-accent">
                Instagram
              </a>
              <a href="https://medium.com/@avl227" target="_blank" rel="noopener noreferrer" className="w-fit text-sm font-bold uppercase tracking-wide transition-colors hover:text-accent">
                Medium
              </a>
            </div>
          </div>

          <p className="mt-10 flex items-center gap-1 text-[0.64rem] uppercase leading-none sm:text-[0.75rem]"
            style={{ fontFamily: MONO, color: FG }}>
            Designed & built with
            <button
              type="button"
              aria-pressed={heartFilled}
              onClick={() => setHeartFilled((prev) => !prev)}
              className="inline-flex translate-y-px border-0 bg-transparent p-0"
              title={heartFilled ? "Unfill heart" : "Fill heart"}
              style={{ lineHeight: 0, color: FG }}
            >
              <svg width="13" height="13" viewBox="0 0 30 30" fill={heartFilled ? AC : "none"} xmlns="http://www.w3.org/2000/svg" stroke="currentColor"
                strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3 9.24 3 10.91 3.81 12 5.09 13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5 22 12.28 18.6 15.36 13.45 19.99 12 21.35Z" />
              </svg>
            </button>
            by Angelina Le. ©2026
          </p>
        </div>
      </motion.div>
      {gameOpen && (
        <BunnyRun
          onClose={() => setGameOpen(false)}
          renderBunny={(motion) => (
            <GameBunny
              height={motion.height}
              velocity={motion.velocity}
              ducking={motion.ducking}
              distance={motion.distance}
              still={motion.still}
            />
          )}
        />
      )}
    </footer>
  )
}
