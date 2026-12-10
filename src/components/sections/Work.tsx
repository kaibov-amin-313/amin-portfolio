'use client'

import Link from 'next/link'
import { useRef } from 'react'
import { PROJECTS } from '@/content'
import { gsap, prefersReducedMotion, useGSAP } from '@/lib/gsap'
import ProjectVisual from '../ProjectVisual'
import SectionHead from '../SectionHead'

export default function Work() {
  const list = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      const cards = gsap.utils.toArray<HTMLElement>('[data-card]')
      // Each card sinks back as the next one slides over it. Transforms and opacity only — no clip-path —
      // so scrubbing never repaints the live canvas underneath.
      cards.slice(0, -1).forEach((card, i) => {
        gsap
          .timeline({ scrollTrigger: { trigger: cards[i + 1].parentElement, start: 'top bottom', end: 'top 6rem', scrub: true } })
          .to(card, { scale: 0.9, ease: 'none' }, 0)
          .to(card.querySelector('[data-dim]'), { opacity: 0.7, ease: 'none' }, 0)
      })
      cards.forEach((card) => {
        gsap.fromTo(
          card.querySelector('[data-visual-inner]'),
          { scale: 1.3, yPercent: 8 },
          { scale: 1, yPercent: 0, ease: 'none', scrollTrigger: { trigger: card, start: 'top bottom', end: 'top 30%', scrub: true } },
        )
      })
    },
    { scope: list },
  )

  return (
    <section id="work" aria-labelledby="work-title" className="pt-[12vh]">
      <div id="work-title">
        <SectionHead index="01" title="Selected" pixel="work" count={PROJECTS.length} />
      </div>

      <div ref={list} className="gutter mt-[8vh] pb-[10vh]">
        {PROJECTS.map((p) => (
          <div key={p.slug} className="sticky top-24 mb-[12vh] h-[calc(100svh-8rem)] last:mb-0">
            <Link
              href={`/projects/${p.slug}`}
              data-card
              data-cursor="View"
              className="group relative grid size-full origin-top grid-rows-[auto_1fr] overflow-hidden rounded-2xl border border-line bg-[#0c0c0b] lg:grid-cols-12 lg:grid-rows-1"
            >
              <div className="relative z-10 flex flex-col gap-4 p-5 md:justify-between md:gap-6 md:p-10 lg:col-span-5">
                <div className="flex items-start justify-between gap-4">
                  <span className="font-pixel text-2xl text-signal">{p.index}</span>
                  <ul className="flex min-w-0 flex-wrap justify-end gap-1.5">
                    {p.meta.map((m) => (
                      <li key={m} className="rounded-full border border-line px-3 py-1 text-[0.68rem] tracking-[0.12em] text-paper/70 uppercase">
                        {m}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3
                    className={`display transition-transform duration-700 ease-expo group-hover:translate-x-2 ${p.name.length > 10 ? 'text-[10vw] md:text-[8.5vw] lg:text-[4.6vw]' : 'text-[12.5vw] md:text-[10vw] lg:text-[5.6vw]'}`}
                  >{p.name}</h3>
                  <p className="mt-3 max-w-[34ch] text-sm leading-snug text-paper/80 md:mt-4 md:text-lg">{p.tagline}</p>
                  {p.award && (
                    <p className="font-pixel mt-5 hidden items-center gap-2 text-base text-signal md:inline-flex">
                      <span className="inline-block size-1.5 bg-signal" /> {p.award}
                    </p>
                  )}
                </div>
                <div className="hidden items-center justify-between gap-4 border-t border-line pt-5 text-xs tracking-[0.14em] uppercase md:flex">
                  <span className="hidden text-paper/60 sm:inline">
                    {p.year} — {p.meta[0]}
                  </span>
                  <span className="flex items-center gap-2 whitespace-nowrap">
                    Case study
                    <span aria-hidden className="inline-block transition-transform duration-500 ease-expo group-hover:translate-x-1.5">
                      →
                    </span>
                  </span>
                </div>
              </div>
              <div data-visual className="relative min-h-0 overflow-hidden lg:col-span-7">
                <div data-visual-inner className="size-full">
                  <div className="size-full transition-transform duration-[1.4s] ease-expo group-hover:scale-[1.03]">
                    <ProjectVisual slug={p.slug} />
                  </div>
                </div>
              </div>
              <div data-dim className="pointer-events-none absolute inset-0 z-20 bg-ink opacity-0" />
            </Link>
          </div>
        ))}
      </div>
    </section>
  )
}
