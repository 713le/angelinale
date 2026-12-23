import { useEffect, useState, useSyncExternalStore } from "react"
import { useNavigate } from "react-router"
import { motion } from "motion/react"
import { useInView } from "../hooks"
import { BG, FG, AC, BDRC, MONO } from "../constants"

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

function FooterBunny() {
  const [paused, setPaused] = useState(false)
  const [frame, setFrame] = useState(0)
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

  if (reduceMotion) return <span className="block w-[22rem] sm:w-[28rem] lg:w-[32rem]">{bunny}</span>

  return (
    <button
      type="button"
      aria-label={paused ? "Play bunny animation" : "Pause bunny animation"}
      title={paused ? "Play bunny animation" : "Pause bunny animation"}
      onClick={() => setPaused((value) => !value)}
      className="block w-[22rem] cursor-pointer rounded-sm sm:w-[28rem] lg:w-[32rem]"
    >
      {bunny}
    </button>
  )
}

export default function Footer() {
  const { ref, vis } = useInView("-40px")
  const [heartFilled, setHeartFilled] = useState(false)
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
          <FooterBunny />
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
            </div>
          </div>

          <p className="mt-10 flex items-center gap-1 text-[0.64rem] uppercase leading-none sm:text-[0.75rem]"
            style={{ fontFamily: MONO, color: "color-mix(in srgb, var(--foreground) 72%, transparent)" }}>
            Designed & built with
            <button
              type="button"
              aria-pressed={heartFilled}
              onClick={() => setHeartFilled((prev) => !prev)}
              className="inline-flex border-0 bg-transparent p-0"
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
    </footer>
  )
}
