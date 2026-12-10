import Image from 'next/image'
import type { Screen } from '@/content'

/** Real screenshots of a project: phone screens in a row, wide screens full width below. */
export default function ProjectScreens({ screens }: { screens: Screen[] }) {
  const phones = screens.filter((s) => s.frame === 'phone')
  const wide = screens.filter((s) => s.frame === 'wide')

  return (
    <section className="gutter pb-[14vh]" aria-labelledby="screens-title">
      <div className="grid gap-10 md:grid-cols-12">
        <h2 id="screens-title" className="label md:col-span-3">
          (Screens)
        </h2>
        <p data-reveal="fade" className="max-w-[52ch] text-lg leading-relaxed text-paper/75 md:col-span-8 md:col-start-5">
          Captured from the live demo. Everything runs in the browser on simulated data.
        </p>
      </div>

      {phones.length > 0 && (
        <ul className="-mx-[clamp(1.25rem,3.2vw,3.5rem)] mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto px-[clamp(1.25rem,3.2vw,3.5rem)] pb-2 md:mx-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:px-0">
          {phones.map((s) => (
            <li key={s.src} data-reveal="fade" className="w-[72vw] shrink-0 snap-center md:w-auto">
              <figure>
                <div className="overflow-hidden rounded-[2rem] border border-line bg-[#0b0f17] p-2">
                  <Image
                    src={s.src}
                    alt={s.alt}
                    width={s.width}
                    height={s.height}
                    sizes="(min-width: 768px) 30vw, 72vw"
                    className="h-auto w-full rounded-[1.6rem]"
                  />
                </div>
                <figcaption className="mt-4 text-sm leading-snug text-paper/60">{s.caption}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      )}

      {wide.map((s) => (
        <figure key={s.src} data-reveal="fade" className="mt-10">
          <div className="overflow-hidden rounded-2xl border border-line">
            <Image src={s.src} alt={s.alt} width={s.width} height={s.height} sizes="100vw" className="h-auto w-full" />
          </div>
          <figcaption className="mt-4 text-sm leading-snug text-paper/60">{s.caption}</figcaption>
        </figure>
      ))}
    </section>
  )
}
