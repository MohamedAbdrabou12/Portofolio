import { useEffect, useRef } from 'react'

/**
 * Hero background: slowly drifting nodes joined by faint links ("signal through noise").
 * Decorative (aria-hidden). Pauses when off-screen or the tab is hidden, and renders a
 * single static frame under prefers-reduced-motion. Colours follow the active theme.
 */
export function SignalField({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let w = 0
    let h = 0
    let raf = 0
    let visible = true
    type P = { x: number; y: number; vx: number; vy: number; r: number }
    let points: P[] = []

    const colors = () => {
      const s = getComputedStyle(document.documentElement)
      return { a: s.getPropertyValue('--accent').trim(), s: s.getPropertyValue('--signal').trim() }
    }
    let palette = colors()

    const seed = () => {
      const rect = canvas.getBoundingClientRect()
      w = rect.width
      h = rect.height
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const count = Math.round(Math.min(70, Math.max(24, (w * h) / 16000)))
      points = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.18,
        vy: (Math.random() - 0.5) * 0.18,
        r: Math.random() * 1.4 + 0.6,
      }))
    }

    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      const max = 140
      for (let i = 0; i < points.length; i++) {
        const p = points[i]!
        for (let j = i + 1; j < points.length; j++) {
          const q = points[j]!
          const d = Math.hypot(p.x - q.x, p.y - q.y)
          if (d < max) {
            ctx.globalAlpha = (1 - d / max) * 0.22
            ctx.strokeStyle = palette.a
            ctx.lineWidth = 0.8
            ctx.beginPath()
            ctx.moveTo(p.x, p.y)
            ctx.lineTo(q.x, q.y)
            ctx.stroke()
          }
        }
      }
      for (const p of points) {
        ctx.globalAlpha = 0.55
        ctx.fillStyle = palette.s
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
    }

    const step = () => {
      for (const p of points) {
        p.x += p.vx
        p.y += p.vy
        if (p.x < -10) p.x = w + 10
        if (p.x > w + 10) p.x = -10
        if (p.y < -10) p.y = h + 10
        if (p.y > h + 10) p.y = -10
      }
      draw()
      if (visible && !document.hidden) raf = requestAnimationFrame(step)
    }

    const start = () => {
      cancelAnimationFrame(raf)
      if (reduce) draw()
      else raf = requestAnimationFrame(step)
    }

    seed()
    start()

    const ro = new ResizeObserver(() => {
      seed()
      if (reduce) draw()
    })
    ro.observe(canvas)
    const io = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting
      if (visible) start()
    })
    io.observe(canvas)
    const onVis = () => !document.hidden && visible && start()
    document.addEventListener('visibilitychange', onVis)
    const mo = new MutationObserver(() => {
      palette = colors()
      if (reduce) draw()
    })
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      mo.disconnect()
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [])

  return <canvas ref={ref} aria-hidden="true" className={className} />
}
