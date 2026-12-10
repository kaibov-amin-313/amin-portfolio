'use client'

import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '@/lib/gsap'

const CELL = 11
const SHADES = 24
const FRAME_MS = 1000 / 30
const CYCLE_MS = 16000

// The app's four alert levels and colours (CASCADE src/engine/model.ts).
const LEVELS = [
  { word: 'NORMAL', color: '#2E9E5B' },
  { word: 'ADVISORY', color: '#F2C230' },
  { word: 'WATCH', color: '#F07B1F' },
  { word: 'WARNING', color: '#D7263D' },
]
// GCI below this on a station is the app's "coherence broken" signal.
const GCI_BROKEN = 0.55

// Three inks, each quantised to SHADES alphas, so a frame costs at most 3 × SHADES fills.
const ink = (rgb: string, lo: number, hi: number) =>
  Array.from({ length: SHADES }, (_, k) => `rgba(${rgb},${(lo + (k / (SHADES - 1)) * (hi - lo)).toFixed(3)})`)
const ASH = ink('236,235,230', 0.08, 0.78)
const ROCK = ink('236,235,230', 0.1, 0.62)
const HOT = ink('255,77,46', 0.35, 1)

// Gas stations on the slopes, as fractions of the slope from the crater (x: −1 left … 1 right, d: 0 rim … 1 base).
const STATIONS = [
  { x: -0.34, d: 0.32, s: 0.9 },
  { x: 0.28, d: 0.26, s: 1.1 },
  { x: -0.62, d: 0.66, s: 0.7 },
  { x: 0.58, d: 0.6, s: 0.8 },
]

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/** Unrest over one cycle: calm, building, eruption, settling. */
function intensityAt(t: number) {
  const p = (t % CYCLE_MS) / CYCLE_MS
  return 0.04 + 0.96 * (smooth(0.12, 0.7, p) - smooth(0.86, 0.99, p))
}

/**
 * Merapi as a live dot-matrix: an ash plume that grows with unrest and drifts downwind,
 * lava down the slopes at the top level, and stations whose gas coherence (GCI) falls apart.
 * An illustration of what CASCADE watches, not live data.
 */
export default function VolcanoField({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const cvs = ref.current!
    const ctx = cvs.getContext('2d')!
    const reduced = prefersReducedMotion()
    const pixel = getComputedStyle(cvs).getPropertyValue('--font-basis33') || 'monospace'
    let raf = 0
    let last = 0
    let visible = false
    let w = 0
    let h = 0
    let cols = 0
    let rows = 0
    let waveFrom = -1
    let prevLevel = 0
    const buckets = { ash: [] as number[][], rock: [] as number[][], hot: [] as number[][] }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio, 1.5)
      w = cvs.clientWidth
      h = cvs.clientHeight
      cvs.width = Math.round(w * dpr)
      cvs.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      cols = Math.ceil(w / CELL)
      rows = Math.ceil(h / CELL)
    }

    const render = (t: number, still = false) => {
      const I = still ? 0.72 : intensityAt(t)
      const level = I < 0.25 ? 0 : I < 0.5 ? 1 : I < 0.8 ? 2 : 3
      if (level === 3 && prevLevel < 3) waveFrom = t
      prevLevel = level

      const cx = w * 0.5
      const craterY = h * 0.5
      const base = h * 1.06
      const halfBase = Math.max(w * 0.62, h * 0.66)
      const rim = 0.06
      // Stratovolcano profile: steep near the summit, flattening towards the base, with a rough skyline.
      const slopeY = (px: number) => {
        const off = (px - cx) / halfBase
        const u = Math.abs(off) * (off > 0 ? 0.92 : 1) // the east flank runs a little longer
        const rough = Math.sin(px * 0.047) * 3 + Math.sin(px * 0.017 + 1.3) * 7 * Math.min(1, u * 3)
        if (u < rim) return craterY + 9 * (1 - Math.abs(u / rim - 0.5) * 2) // the crater notch
        return craterY + (base - craterY) * Math.pow((u - rim) / (1 - rim), 0.62) + rough
      }
      const tt = t * 0.001

      // Plume: puffs leave the crater, rise, swell, drift on the wind and spread into an umbrella at the top.
      const top = (craterY - h * 0.07) * (0.32 + 0.68 * I)
      const puffs: number[] = [] // x, y, rx, ry, strength
      const PUFFS = 22
      for (let k = 0; k < PUFFS; k++) {
        const a = (tt / 6.5 + k / PUFFS) % 1
        const spread = smooth(0.55, 1, a)
        const r = (CELL * 1.6 + a * w * 0.13) * (0.45 + 0.75 * I)
        puffs.push(
          cx + w * 0.2 * Math.pow(a, 1.7) * (0.5 + 0.5 * I) + Math.sin(k * 2.4 + tt * 0.7) * r * 0.35,
          craterY - Math.pow(a, 0.75) * top,
          r * (1 + 1.6 * spread * I),
          r * (1 - 0.35 * spread * I),
          Math.pow(1 - a, 0.9) * (0.45 + 0.75 * I),
        )
      }

      for (const k of ['ash', 'rock', 'hot'] as const) buckets[k] = Array.from({ length: SHADES }, () => [])
      const put = (kind: keyof typeof buckets, v: number, px: number, py: number) => {
        if (v <= 0.03) return
        buckets[kind][Math.min(SHADES - 1, Math.round(Math.min(1, v) * (SHADES - 1)))].push(px, py)
      }

      for (let r = 0; r < rows; r++) {
        const py = (r + 0.5) * CELL
        for (let c = 0; c < cols; c++) {
          const px = (c + 0.5) * CELL
          const ground = slopeY(px)

          if (py >= ground) {
            // Rock: lit from the upper left, gullies running down the flanks.
            const off = (px - cx) / halfBase
            const light = off < 0 ? 1 : 0.62
            const gully = Math.pow(Math.sin(off * 34 + (py - craterY) * 0.004) * 0.5 + 0.5, 3)
            const depth = Math.min(1, (py - ground) / (h * 0.34))
            const edge = py - ground < CELL ? 0.25 : 0
            put('rock', light * (0.8 - 0.42 * depth - 0.25 * gully) + edge, px, py)

            // Lava at the top level: channels from the rim that advance down the face.
            if (I > 0.6) {
              const reach = smooth(0.6, 0.97, I) * 0.8
              const down = (py - craterY) / (base - craterY)
              if (down < reach) {
                for (const lean of [-0.62, -0.08, 0.55]) {
                  const lx = cx + lean * (py - craterY) * 0.95 + Math.sin(py * 0.045 + lean * 9) * 9
                  const d = Math.abs(px - lx) / (6 + 10 * (1 - down))
                  if (d < 1) put('hot', (1 - d) * (1.25 - down / reach) * (0.8 + 0.2 * Math.sin(tt * 4 - py * 0.09)), px, py)
                }
              }
            }
            continue
          }

          let v = 0
          for (let k = 0; k < puffs.length; k += 5) {
            const dx = (px - puffs[k]) / puffs[k + 2]
            const dy = (py - puffs[k + 1]) / puffs[k + 3]
            const d2 = dx * dx + dy * dy
            if (d2 < 4) v += Math.exp(-d2 * 1.4) * puffs[k + 4]
          }
          if (v < 0.03) continue
          const rise = py + tt * 30
          const n = (Math.sin(px * 0.043 + rise * 0.037) + Math.sin(px * 0.019 - rise * 0.051 + 1.7)) / 2
          // Soft saturation plus strong texture, so the dense core still reads as billowing ash, not a block.
          v = (1 - Math.exp(-v * 1.3)) * (0.42 + 0.58 * (0.5 + 0.5 * n))
          const nearVent = (craterY - py) / (top * 0.22)
          if (nearVent < 1 && I > 0.45) put('hot', v * (1 - nearVent) * 1.6 * smooth(0.45, 0.9, I), px, py)
          put('ash', Math.min(1, v), px, py)
        }
      }

      ctx.clearRect(0, 0, w, h)

      // Crater glow, stronger with unrest.
      const glow = ctx.createRadialGradient(cx, craterY, 0, cx, craterY, Math.max(w, h) * (0.1 + 0.12 * I))
      glow.addColorStop(0, `rgba(255,77,46,${(0.03 + 0.24 * I * I).toFixed(3)})`)
      glow.addColorStop(1, 'rgba(255,77,46,0)')
      ctx.fillStyle = glow
      ctx.fillRect(0, 0, w, h)

      // Hazard zones around the crater, as on the app's map.
      ctx.save()
      ctx.setLineDash([2, 6])
      ctx.lineWidth = 1
      ctx.strokeStyle = 'rgba(236,235,230,0.12)'
      for (const r of [0.22, 0.42, 0.66]) {
        ctx.beginPath()
        ctx.arc(cx, craterY, r * Math.max(w, h), 0, Math.PI * 2)
        ctx.stroke()
      }
      ctx.restore()
      if (waveFrom >= 0 && !still) {
        const p = (t - waveFrom) / 2600
        if (p < 1) {
          ctx.strokeStyle = `rgba(255,77,46,${(0.7 * (1 - p)).toFixed(3)})`
          ctx.lineWidth = 1.5
          ctx.beginPath()
          ctx.arc(cx, craterY, p * 0.7 * Math.max(w, h), 0, Math.PI * 2)
          ctx.stroke()
        }
      }

      const draw = (kind: keyof typeof buckets, palette: string[], scale: number) => {
        for (let k = 0; k < SHADES; k++) {
          const pts = buckets[kind][k]
          if (!pts.length) continue
          const size = 0.8 + (k / (SHADES - 1)) * CELL * scale
          const half = size / 2
          ctx.fillStyle = palette[k]
          ctx.beginPath()
          for (let p = 0; p < pts.length; p += 2) ctx.rect(pts[p] - half, pts[p + 1] - half, size, size)
          ctx.fill()
        }
      }
      draw('rock', ROCK, 0.46)
      draw('ash', ASH, 0.62)
      draw('hot', HOT, 0.62)

      // Stations: GCI falls as unrest builds; below the threshold they turn red.
      ctx.font = `13px ${pixel}`
      // On a narrow card only the two upper stations fit without their labels colliding.
      STATIONS.slice(0, w < 560 ? 2 : STATIONS.length).forEach((s, i) => {
        const sx = cx + s.x * Math.min(halfBase * 0.9, w * 0.44)
        const sy = slopeY(sx) - 4
        const gci = Math.max(0.12, 0.88 - 0.62 * I * s.s + 0.02 * Math.sin(tt * 1.3 + i * 2))
        const broken = gci < GCI_BROKEN
        ctx.fillStyle = broken ? '#ff4d2e' : '#ecebe6'
        ctx.fillRect(sx - 3, sy - 3, 6, 6)
        const label = `ST-${String(i + 1).padStart(2, '0')} GCI ${gci.toFixed(2)}`
        // Label on the outer side unless it would leave the frame; then on the inner side.
        const tw = ctx.measureText(label).width
        const right = s.x > 0 ? sx + 9 + tw < w - 8 : sx - 9 - tw < 8
        ctx.textAlign = right ? 'left' : 'right'
        ctx.fillText(label, sx + (right ? 9 : -9), sy - 7)
      })
      ctx.textAlign = 'left'

      // The level scale.
      const pad = Math.max(16, w * 0.03)
      const barY = h - pad - 22
      const fade = ctx.createLinearGradient(0, barY - 40, 0, h)
      fade.addColorStop(0, 'rgba(8,9,11,0)')
      fade.addColorStop(0.45, 'rgba(8,9,11,0.92)')
      fade.addColorStop(1, 'rgba(8,9,11,1)')
      ctx.fillStyle = fade
      ctx.fillRect(0, barY - 40, w, h - barY + 40)
      const seg = (w - pad * 2 - 12) / 4
      LEVELS.forEach((l, i) => {
        ctx.globalAlpha = i <= level ? 1 : 0.22
        ctx.fillStyle = l.color
        ctx.fillRect(pad + i * (seg + 4), barY, seg, 3)
        ctx.fillStyle = i === level ? '#ecebe6' : 'rgba(236,235,230,0.45)'
        ctx.globalAlpha = 1
        ctx.fillText(l.word, pad + i * (seg + 4), barY + 20)
      })
    }

    const loop = (t: number) => {
      if (t - last >= FRAME_MS) {
        last = t
        render(t)
      }
      if (visible && !reduced) raf = requestAnimationFrame(loop)
    }

    resize()
    render(reduced ? 0 : performance.now(), reduced)
    const ro = new ResizeObserver(() => {
      resize()
      render(performance.now(), reduced)
    })
    ro.observe(cvs)
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      cancelAnimationFrame(raf)
      if (visible && !reduced) raf = requestAnimationFrame(loop)
    })
    io.observe(cvs)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
    }
  }, [])

  return <canvas ref={ref} aria-hidden className={`size-full ${className}`} />
}
