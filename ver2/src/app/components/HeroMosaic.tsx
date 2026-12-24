import { useEffect, useRef } from "react"

export default function HeroMosaic() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return

    let width = 0
    let height = 0
    let frameId = 0
    let visible = true
    let lastFrame = 0
    let startedAt = performance.now()
    let dragging = false
    const editedCells = new Map<string, number>()

    const hash = (x: number, y: number) => {
      const value = Math.sin(x * 127.1 + y * 311.7 + 19.19) * 43758.5453
      return value - Math.floor(value)
    }

    const smooth = (value: number) => value * value * (3 - 2 * value)

    const valueNoise = (x: number, y: number) => {
      const x0 = Math.floor(x)
      const y0 = Math.floor(y)
      const tx = smooth(x - x0)
      const ty = smooth(y - y0)
      const top = hash(x0, y0) * (1 - tx) + hash(x0 + 1, y0) * tx
      const bottom = hash(x0, y0 + 1) * (1 - tx) + hash(x0 + 1, y0 + 1) * tx
      return top * (1 - ty) + bottom * ty
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = rect.width
      height = rect.height
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      startedAt = performance.now()
    }

    const drawCheckerboard = (
      left: number,
      top: number,
      cellSize: number,
      firstColor: string,
      secondColor: string,
      offsetX: number,
      offsetY: number,
    ) => {
      const mini = 3
      ctx.fillStyle = firstColor
      ctx.fillRect(left, top, cellSize, cellSize)
      ctx.fillStyle = secondColor
      for (let y = 0; y < cellSize; y += mini) {
        for (let x = 0; x < cellSize; x += mini) {
          if (((Math.floor((x + offsetX) / mini) + Math.floor((y + offsetY) / mini)) & 1) === 0) {
            ctx.fillRect(left + x, top + y, mini, mini)
          }
        }
      }
    }

    const draw = (now: number) => {
      if (!visible) return
      if (now - lastFrame < 1000 / 24) {
        frameId = requestAnimationFrame(draw)
        return
      }
      lastFrame = now

      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      const drift = reduceMotion ? 0 : (now - startedAt) * 0.004
      const cell = 22
      const cols = Math.ceil(width / cell)
      const rows = Math.ceil(height / cell)

      const hero = canvas.closest("#home")
      const canvasRect = canvas.getBoundingClientRect()
      const textRects = hero
        ? Array.from(hero.querySelectorAll("h1, h1 + p, h1 + p + button")).map((element) => {
            const rect = element.getBoundingClientRect()
            return {
              left: rect.left - canvasRect.left - 44,
              top: rect.top - canvasRect.top - 44,
              right: rect.right - canvasRect.left + 44,
              bottom: rect.bottom - canvasRect.top + 44,
            }
          })
        : []

      ctx.clearRect(0, 0, width, height)

      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const left = col * cell
          const top = row * cell
          const intersectsText = textRects.some((rect) => {
            const centerX = left + cell / 2
            const centerY = top + cell / 2
            const rx = (rect.right - rect.left) / 2
            const ry = (rect.bottom - rect.top) / 2
            const cx = rect.left + rx
            const cy = rect.top + ry
            const ellipse = ((centerX - cx) ** 2) / (rx * rx) + ((centerY - cy) ** 2) / (ry * ry)
            const softenedEdge = hash(col + 11, row + 17) * 0.28
            return ellipse < 1.08 + softenedEdge
          })

          if (intersectsText) {
            ctx.fillStyle = "#fffdf8"
            ctx.fillRect(left, top, cell, cell)
          } else if (editedCells.has(`${col}:${row}`)) {
            const paintedAt = editedCells.get(`${col}:${row}`)!
            const age = now - paintedAt

            if (age < 900) {
              const pattern = hash(col * 7 + 5, row * 9 + 11)
              if (pattern < 0.42) {
                ctx.fillStyle = "#fffdf8"
                ctx.fillRect(left, top, cell, cell)
              } else if (pattern < 0.72) {
                drawCheckerboard(left, top, cell, "#fffdf8", "#fcebf9", col * 2, row * 2)
              } else {
                ctx.fillStyle = "#fcebf9"
                ctx.fillRect(left, top, cell, cell)
              }
            } else if (age < 2200) {
              const fade = (age - 900) / 1300
              const pattern = hash(col * 7 + 5, row * 9 + 11)
              if (pattern < 0.55 + fade * 0.25) {
                ctx.fillStyle = "#fffdf8"
                ctx.fillRect(left, top, cell, cell)
              } else {
                drawCheckerboard(left, top, cell, "#fffdf8", "#fcebf9", col * 2, row * 2)
              }
            } else {
              editedCells.delete(`${col}:${row}`)
            }
          } else {
            const noise = valueNoise((left + drift) / 76, top / 76)
            const bottomProgress = row / Math.max(1, rows - 1)
            const fadeStart = 0.90
            const fadeAmount = bottomProgress <= fadeStart
              ? 0
              : Math.pow((bottomProgress - fadeStart) / (1 - fadeStart), 0.82)
            const fadesToWhite = hash(col * 3 + 8, row * 5 + 13) < fadeAmount

            if (fadesToWhite) {
              ctx.fillStyle = "#fffdf8"
              ctx.fillRect(left, top, cell, cell)
            } else if (noise < 0.18) {

              ctx.fillStyle = "#fad2f2"
              ctx.fillRect(left, top, cell, cell)
            } else if (noise < 0.38) {
              drawCheckerboard(left, top, cell, "#fad2f2", "#fcebf9", col * 2, row * 2)
            } else if (noise < 0.58) {
              ctx.fillStyle = "#fcebf9"
              ctx.fillRect(left, top, cell, cell)
            } else if (noise < 0.78) {
              drawCheckerboard(left, top, cell, "#fcebf9", "#fffdf8", col * 2, row * 2)
            } else {
              ctx.fillStyle = "#fffdf8"
              ctx.fillRect(left, top, cell, cell)
            }
          }
        }
      }

      if (!reduceMotion) frameId = requestAnimationFrame(draw)
    }

    const paintAtPointer = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      const localX = event.clientX - rect.left
      const localY = event.clientY - rect.top
      const centerCol = Math.floor(localX / 22)
      const centerRow = Math.floor(localY / 22)
      const brushRadius = 2

      for (let row = centerRow - brushRadius; row <= centerRow + brushRadius; row++) {
        for (let col = centerCol - brushRadius; col <= centerCol + brushRadius; col++) {
          if (col >= 0 && row >= 0 && col < Math.ceil(width / 22) && row < Math.ceil(height / 22)) {
            editedCells.set(`${col}:${row}`, performance.now())
          }
        }
      }
    }

    const hero = canvas.closest("#home") as HTMLElement | null
    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse" && event.button !== 0) return
      dragging = true
      hero?.setPointerCapture(event.pointerId)
      paintAtPointer(event)
      event.preventDefault()
    }
    const onPointerMove = (event: PointerEvent) => {
      if (!dragging) return
      paintAtPointer(event)
      event.preventDefault()
    }
    const onPointerUp = (event: PointerEvent) => {
      dragging = false
      if (hero?.hasPointerCapture(event.pointerId)) hero.releasePointerCapture(event.pointerId)
    }

    hero?.addEventListener("pointerdown", onPointerDown)
    hero?.addEventListener("pointermove", onPointerMove)
    hero?.addEventListener("pointerup", onPointerUp)
    hero?.addEventListener("pointercancel", onPointerUp)

    const resizeObserver = new ResizeObserver(() => {
      cancelAnimationFrame(frameId)
      resize()
      if (visible) frameId = requestAnimationFrame(draw)
    })
    resizeObserver.observe(canvas)

    const intersectionObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      cancelAnimationFrame(frameId)
      if (visible) frameId = requestAnimationFrame(draw)
    })
    intersectionObserver.observe(canvas)

    resize()
    frameId = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(frameId)
      hero?.removeEventListener("pointerdown", onPointerDown)
      hero?.removeEventListener("pointermove", onPointerMove)
      hero?.removeEventListener("pointerup", onPointerUp)
      hero?.removeEventListener("pointercancel", onPointerUp)
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
    }
  }, [])

  return <canvas ref={canvasRef} className="hero-mosaic-canvas" aria-hidden="true" />
}

export function GreenMosaicBand({ position }: { position: "top" | "bottom" }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return

    let width = 0
    let height = 0
    let frameId = 0
    let visible = true
    let lastFrame = 0
    let startedAt = performance.now()

    const hash = (x: number, y: number) => {
      const value = Math.sin(x * 127.1 + y * 311.7 + 19.19) * 43758.5453
      return value - Math.floor(value)
    }

    const smooth = (value: number) => value * value * (3 - 2 * value)

    const valueNoise = (x: number, y: number) => {
      const x0 = Math.floor(x)
      const y0 = Math.floor(y)
      const tx = smooth(x - x0)
      const ty = smooth(y - y0)
      const top = hash(x0, y0) * (1 - tx) + hash(x0 + 1, y0) * tx
      const bottom = hash(x0, y0 + 1) * (1 - tx) + hash(x0 + 1, y0 + 1) * tx
      return top * (1 - ty) + bottom * ty
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = rect.width
      height = rect.height
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      startedAt = performance.now()
    }

    const drawCheckerboard = (
      left: number,
      top: number,
      size: number,
      firstColor: string,
      secondColor: string,
      offsetX: number,
      offsetY: number,
    ) => {
      const mini = 3
      ctx.fillStyle = firstColor
      ctx.fillRect(left, top, size, size)
      ctx.fillStyle = secondColor
      for (let y = 0; y < size; y += mini) {
        for (let x = 0; x < size; x += mini) {
          if (((Math.floor((x + offsetX) / mini) + Math.floor((y + offsetY) / mini)) & 1) === 0) {
            ctx.fillRect(left + x, top + y, mini, mini)
          }
        }
      }
    }

    const draw = (now: number) => {
      if (!visible) return
      if (now - lastFrame < 1000 / 24) {
        frameId = requestAnimationFrame(draw)
        return
      }
      lastFrame = now

      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      const drift = reduceMotion ? 0 : (now - startedAt) * 0.004
      const cell = 22
      const cols = Math.ceil(width / cell)
      const rows = Math.ceil(height / cell)

      ctx.clearRect(0, 0, width, height)

      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const left = col * cell
          const top = row * cell
          const noise = valueNoise((left + drift) / 76, top / 76)
          const rowProgress = row / Math.max(1, rows - 1)
          const greenAmount = position === "top"
            ? rowProgress
            : 1 - rowProgress
          const blend = hash(col * 5 + 3, row * 7 + 9)

          if (blend > greenAmount) {
            ctx.fillStyle = "#fffdf8"
            ctx.fillRect(left, top, cell, cell)
          } else if (noise < 0.18) {
            ctx.fillStyle = "#4d9254"
            ctx.fillRect(left, top, cell, cell)
          } else if (noise < 0.38) {
            drawCheckerboard(left, top, cell, "#4d9254", "#71c48a", col * 2, row * 2)
          } else if (noise < 0.58) {
            ctx.fillStyle = "#71c48a"
            ctx.fillRect(left, top, cell, cell)
          } else if (noise < 0.78) {
            drawCheckerboard(left, top, cell, "#71c48a", "#fffdf8", col * 2, row * 2)
          } else {
            ctx.fillStyle = "#fffdf8"
            ctx.fillRect(left, top, cell, cell)
          }
        }
      }

      if (!reduceMotion) frameId = requestAnimationFrame(draw)
    }

    const resizeObserver = new ResizeObserver(() => {
      cancelAnimationFrame(frameId)
      resize()
      if (visible) frameId = requestAnimationFrame(draw)
    })
    resizeObserver.observe(canvas)

    const intersectionObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      cancelAnimationFrame(frameId)
      if (visible) frameId = requestAnimationFrame(draw)
    })
    intersectionObserver.observe(canvas)

    resize()
    frameId = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(frameId)
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
    }
  }, [])

  return <canvas ref={canvasRef} className={`green-mosaic-band green-mosaic-band-${position}`} aria-hidden="true" />
}
