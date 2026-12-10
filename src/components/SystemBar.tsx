'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'
import { CHANNELS } from '@/lib/channels'
import { prefersReducedMotion } from '@/lib/gsap'
import { scrollToTarget } from '@/lib/lenis'
import { restoreSystem, setSystem, useSystem } from '@/lib/system'
import Terminal from './Terminal'

const two = (n: number) => String(Math.floor(n)).padStart(2, '0')
const button = 'cursor-pointer px-1 py-2 uppercase transition-colors hover:text-signal'

export default function SystemBar() {
  const { crt, bw, keys, terminal } = useSystem()
  const pathname = usePathname()
  const router = useRouter()
  const clock = useRef<HTMLSpanElement>(null)
  const flash = useRef<HTMLDivElement>(null)
  const [channel, setChannel] = useState(0)
  const home = pathname === '/'

  useEffect(() => {
    restoreSystem()
    const started = performance.now()
    const tick = () => {
      const s = (performance.now() - started) / 1000
      if (clock.current) clock.current.textContent = `${two(s / 3600)}:${two((s / 60) % 60)}:${two(s % 60)}`
    }
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    if (!home) return
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setChannel(CHANNELS.findIndex((c) => c.id === e.target.id))
      },
      { rootMargin: '-45% 0px -54% 0px' },
    )
    CHANNELS.forEach((c) => {
      const el = document.getElementById(c.id)
      if (el) io.observe(el)
    })
    return () => io.disconnect()
  }, [home])

  const goTo = useCallback(
    (id: string) => {
      if (!home) {
        router.push(`/#${id}`)
        return
      }
      if (!prefersReducedMotion()) flash.current?.animate([{ opacity: 0.22 }, { opacity: 0 }], { duration: 320, easing: 'ease-out' })
      history.replaceState(null, '', `#${id}`)
      scrollToTarget(`#${id}`, true)
    },
    [home, router],
  )

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat || !keys) return
      if (target.closest('input, textarea, select, dialog, pre, [contenteditable]') || document.querySelector('dialog[open]')) return
      if (document.documentElement.classList.contains('is-loading')) return

      // Physical key codes, so the shortcuts also work on a Russian layout.
      const digit = /^Digit([0-5])$/.exec(e.code)
      if (digit) goTo(CHANNELS[Number(digit[1])].id)
      else if (e.code === 'KeyB') setSystem({ bw: !bw })
      else if (e.code === 'KeyC') setSystem({ crt: !crt })
      else if (e.code === 'Backquote' || e.code === 'IntlBackslash' || ['`', '~', 'ё', 'Ё'].includes(e.key)) {
        e.preventDefault()
        setSystem({ terminal: true })
      } else if (home && (e.code === 'ArrowRight' || e.code === 'ArrowLeft')) {
        const next = channel + (e.code === 'ArrowRight' ? 1 : -1)
        if (CHANNELS[next]) goTo(CHANNELS[next].id)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [bw, channel, crt, goTo, home, keys])

  return (
    <>
      <div ref={flash} aria-hidden className="pointer-events-none fixed inset-0 z-[55] bg-[url(/noise.png)] opacity-0" />
      <div
        role="toolbar"
        aria-label="Display controls"
        className="gutter font-pixel fixed inset-x-0 bottom-0 z-[45] flex h-8 items-center justify-between gap-4 border-t border-line bg-ink text-sm leading-none whitespace-nowrap text-paper/70"
      >
        <p className="flex items-center gap-4">
          <span className="flex items-center gap-2">
            <span aria-hidden className="size-1.5 rounded-full bg-signal" />
            <span ref={clock} className="tabular-nums">
              00:00:00
            </span>
          </span>
          <span>{home ? `CH ${two(channel)} ${CHANNELS[channel].name}` : 'CASE FILE'}</span>
        </p>
        <p aria-hidden className="hidden text-paper/40 lg:block">
          {keys ? '0–5 / ← → CHANNEL' : 'KEYS [OFF]'}
        </p>
        <div className="flex items-center gap-2 sm:gap-4">
          <button type="button" aria-pressed={bw} onClick={() => setSystem({ bw: !bw })} className={`${button} hidden sm:block`}>
            B&amp;W [{bw ? 'ON' : 'OFF'}]
          </button>
          <button type="button" aria-pressed={crt} onClick={() => setSystem({ crt: !crt })} className={button}>
            CRT [{crt ? 'ON' : 'OFF'}]
          </button>
          <button type="button" aria-haspopup="dialog" onClick={() => setSystem({ terminal: true })} className={button}>
            &gt;_ <span className="hidden sm:inline">Terminal</span>
          </button>
        </div>
      </div>
      {terminal && <Terminal goTo={goTo} />}
    </>
  )
}
