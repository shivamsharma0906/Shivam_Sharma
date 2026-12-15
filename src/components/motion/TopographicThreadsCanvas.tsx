import { useEffect, useRef } from 'react'
import { getAdaptiveTier } from '../../lib/devicePerformance'

export interface TopographicThreadsCanvasProps {
  reducedMotion: boolean
}

function fbm(x: number, y: number, t: number): number {
  const a = Math.sin(x * 1.15 + t * 0.42) * Math.cos(y * 1.05 - t * 0.28)
  const b = 0.55 * Math.sin((x * 1.9 - y * 1.35) + t * 0.31)
  const c = 0.28 * Math.cos(x * 2.8 + y * 2.4 - t * 0.55)
  return a + b + c
}

/**
 * Interactive procedural contour / React Bits Threads background:
 * - Renders continuous slowly flowing elevation threads matching --mid / --red tokens
 * - Distorts around the live cursor & decays smooth radial ripple pulses
 * - Respects prefers-reduced-motion (draws a single static crisp frame) & pauses when tab hidden
 */
export function TopographicThreadsCanvas({ reducedMotion }: TopographicThreadsCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined
    const ctx = canvas.getContext('2d')
    if (!ctx) return undefined

    let raf = 0
    let w = 0
    let h = 0
    let dpr = 1
    let hidden = document.hidden

    const pointer = {
      x: -9999,
      y: -9999,
      tx: -9999,
      ty: -9999,
      energy: 0,
      rippleX: 0,
      rippleY: 0,
      rippleAge: 99,
    }

    const palette = {
      line: 'rgba(77, 74, 78, 0.24)',
      accent: 'rgba(224, 49, 63, 0.26)',
    }

    const syncThemeColors = () => {
      const isNight = document.documentElement.getAttribute('data-theme') === 'night'
      if (isNight) {
        palette.line = 'rgba(165, 162, 168, 0.16)'
        palette.accent = 'rgba(255, 90, 102, 0.24)'
      } else {
        palette.line = 'rgba(77, 74, 78, 0.22)'
        palette.accent = 'rgba(224, 49, 63, 0.24)'
      }
    }
    syncThemeColors()

    let tier = getAdaptiveTier()
    const resize = () => {
      tier = getAdaptiveTier()
      const maxDpr = tier === 'high' ? 1.5 : tier === 'mid' ? 1.25 : 1
      dpr = Math.min(window.devicePixelRatio || 1, maxDpr)
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = Math.max(1, Math.round(w * dpr))
      canvas.height = Math.max(1, Math.round(h * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()

    const isNarrow = w <= 768
    let LINES = tier === 'low' || isNarrow ? 7 : tier === 'mid' ? 9 : 13
    let STEPS = tier === 'low' || isNarrow ? 20 : tier === 'mid' ? 30 : 44

    const drawFrame = (timeSec: number) => {
      if (!w || !h) return
      ctx.clearRect(0, 0, w, h)

      // Smooth cursor catch-up
      if (pointer.tx > -5000) {
        if (pointer.x < -5000) {
          pointer.x = pointer.tx
          pointer.y = pointer.ty
        } else {
          pointer.x += (pointer.tx - pointer.x) * 0.12
          pointer.y += (pointer.ty - pointer.y) * 0.12
        }
      }
      pointer.energy *= 0.965
      pointer.rippleAge = Math.min(12, pointer.rippleAge + 0.018)

      const scrollOffset = (window.scrollY || 0) * 0.0007

      for (let i = 0; i < LINES; i++) {
        const norm = i / (LINES - 1)
        const baseY = h * (0.06 + norm * 0.92)
        const isCrimsonBand = i === 3 || i === 9
        ctx.beginPath()
        ctx.strokeStyle = isCrimsonBand ? palette.accent : palette.line
        ctx.lineWidth = isCrimsonBand ? 1.15 : 0.95

        for (let s = 0; s <= STEPS; s++) {
          const u = s / STEPS
          const px = u * w
          const nx = u * 3.4
          const ny = norm * 2.6 + scrollOffset
          const wave = fbm(nx, ny, timeSec * 0.55 + i * 0.17)
          let py = baseY + wave * (22 + norm * 16) + Math.sin(u * Math.PI * 2 + i) * 10

          if (!reducedMotion && pointer.x > -2000 && pointer.energy > 0.01) {
            const dx = px - pointer.x
            const dy = py - pointer.y
            const dist = Math.hypot(dx, dy)
            if (dist < 240) {
              const falloff = Math.pow(1 - dist / 240, 2)
              const push = Math.sin(dist * 0.045 - timeSec * 3.2) * 20 * falloff * pointer.energy
              py += push + (dy >= 0 ? 12 : -12) * falloff * pointer.energy
            }
          }

          if (!reducedMotion && pointer.rippleAge < 3.4) {
            const rDist = Math.hypot(px - pointer.rippleX, py - pointer.rippleY)
            const waveFront = pointer.rippleAge * 260
            const band = Math.exp(-Math.pow((rDist - waveFront) / 56, 2))
            py += Math.sin((rDist - waveFront) * 0.08) * band * (1 - pointer.rippleAge / 3.4) * 18
          }

          if (s === 0) ctx.moveTo(px, py)
          else ctx.lineTo(px, py)
        }
        ctx.stroke()
      }
    }

    if (reducedMotion) {
      drawFrame(0.8)
      const onThemeOrResize = () => {
        syncThemeColors()
        resize()
        drawFrame(0.8)
      }
      window.addEventListener('resize', onThemeOrResize, { passive: true })
      window.addEventListener('themechange', onThemeOrResize)
      return () => {
        window.removeEventListener('resize', onThemeOrResize)
        window.removeEventListener('themechange', onThemeOrResize)
      }
    }

    // Paint crisp initial frame synchronously; start continuous ambient rAF on interaction or after initial boot settle
    drawFrame(0.8)
    const startTime = performance.now()
    let lastDraw = 0
    let startTimer = 0
    let scrollResumeTimer = 0
    let scrolling = false
    let loopStarted = false
    let slowFrames = 0
    const isCoarseMobile =
      isNarrow && (tier === 'low' || window.matchMedia?.('(pointer: coarse)').matches)

    const cancelLoop = () => {
      if (raf) {
        window.cancelAnimationFrame(raf)
        raf = 0
      }
      loopStarted = false
    }

    const loop = (now: number) => {
      if (hidden || scrolling) {
        raf = 0
        loopStarted = false
        return
      }
      const activeRipple = pointer.energy > 0.03 || pointer.rippleAge < 3.0
      if (isCoarseMobile && !activeRipple) {
        raf = 0
        loopStarted = false
        return
      }

      raf = window.requestAnimationFrame(loop)
      const minStep = pointer.energy > 0.04 ? 20 : tier === 'low' ? 66 : 42
      if (now - lastDraw < minStep) return
      lastDraw = now
      const t0 = performance.now()
      drawFrame((now - startTime) / 1000)
      if (performance.now() - t0 > 12) {
        slowFrames++
        if (slowFrames > 10 && STEPS > 16) {
          STEPS = 16
          LINES = Math.min(LINES, 6)
        }
      } else {
        slowFrames = 0
      }
    }

    const ensureLoop = () => {
      if (loopStarted || hidden || scrolling) return
      loopStarted = true
      raf = window.requestAnimationFrame(loop)
    }

    if (!isCoarseMobile) {
      startTimer = window.setTimeout(ensureLoop, 1200)
    }

    const onScroll = () => {
      // Pause canvas repaints during active scroll so GPU backdrop-filter blurs never churn mid-scroll
      scrolling = true
      cancelLoop()
      window.clearTimeout(scrollResumeTimer)
      scrollResumeTimer = window.setTimeout(() => {
        scrolling = false
        drawFrame((performance.now() - startTime) / 1000)
        if (!isCoarseMobile) ensureLoop()
      }, 140)
    }

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || scrolling) return
      pointer.tx = e.clientX
      pointer.ty = e.clientY
      pointer.energy = Math.min(1, pointer.energy + 0.25)
      ensureLoop()
    }

    const onPointerDown = (e: PointerEvent) => {
      pointer.rippleX = e.clientX
      pointer.rippleY = e.clientY
      pointer.rippleAge = 0
      pointer.energy = 1
      ensureLoop()
    }

    const onVis = () => {
      hidden = document.hidden
      if (hidden) cancelLoop()
      else if (!isCoarseMobile && !scrolling) ensureLoop()
    }

    const onTheme = () => {
      syncThemeColors()
      drawFrame((performance.now() - startTime) / 1000)
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerdown', onPointerDown, { passive: true })
    window.addEventListener('resize', resize, { passive: true })
    document.addEventListener('visibilitychange', onVis)
    window.addEventListener('themechange', onTheme)

    return () => {
      window.clearTimeout(startTimer)
      window.clearTimeout(scrollResumeTimer)
      window.cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', onVis)
      window.removeEventListener('themechange', onTheme)
    }
  }, [reducedMotion])

  return (
    <canvas
      ref={canvasRef}
      className="rg-topo-canvas"
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        zIndex: 0,
        pointerEvents: 'none',
        contain: 'strict',
      }}
    />
  )
}
