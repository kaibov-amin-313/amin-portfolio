'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { ABOUT, AWARDS, EMAIL, GITHUB, PATH, PROJECTS, PUBLICATIONS, SECURITY, STACK } from '@/content'
import { CHANNELS } from '@/lib/channels'
import { getLenis } from '@/lib/lenis'
import { setSystem } from '@/lib/system'

type Entry = { input?: string; lines: string[] }

const HELP = [
  'whoami               who this is',
  'projects             list projects',
  'open <project>       open a case file',
  'awards               prizes and certificates',
  'publications         published work',
  'security             what is implemented in AUA',
  'path                 learning path, year by year',
  'stack                tools',
  'contact              email and GitHub',
  `goto <channel>       ${CHANNELS.map((c) => c.id).join(', ')}`,
  'crt | bw | keys on/off',
  'clear, exit',
]
const COMMANDS = ['help', 'whoami', 'projects', 'open', 'awards', 'publications', 'security', 'path', 'stack', 'contact', 'goto', 'crt', 'bw', 'keys', 'clear', 'exit']

export default function Terminal({ goTo }: { goTo: (id: string) => void }) {
  const router = useRouter()
  const dialog = useRef<HTMLDialogElement>(null)
  const output = useRef<HTMLDivElement>(null)
  const field = useRef<HTMLInputElement>(null)
  const history = useRef<string[]>([])
  const cursor = useRef(0)
  const [value, setValue] = useState('')
  const [log, setLog] = useState<Entry[]>([{ lines: ['AMIN KAIBOV / PORTFOLIO', 'Type "help" for commands, "exit" to leave.'] }])

  useEffect(() => {
    const el = dialog.current
    if (el && !el.open) el.showModal()
    // showModal focuses the first control (Close), where Enter would shut the dialog.
    field.current?.focus()
    getLenis()?.stop()
    return () => void getLenis()?.start()
  }, [])

  useEffect(() => {
    output.current?.scrollTo(0, output.current.scrollHeight)
  }, [log])

  const close = () => dialog.current?.close()

  const run = (raw: string): string[] | null => {
    const [cmd, arg] = raw.trim().toLowerCase().split(/\s+/)
    switch (cmd) {
      case 'help':
        return HELP
      case 'whoami':
        return ['Amin Kaibov — Almaty, Kazakhstan', ...ABOUT.slice(0, 2).map((a) => a.body)]
      case 'projects':
        return PROJECTS.map((p) => `${p.index}  ${p.slug.padEnd(18)} ${p.tagline}`)
      case 'open': {
        const p = PROJECTS.find((x) => x.slug === arg || x.index === arg)
        if (!p) return [`open: no such project. Try: ${PROJECTS.map((x) => x.slug).join(', ')}`]
        close()
        router.push(`/projects/${p.slug}`)
        return null
      }
      case 'awards':
        return AWARDS.map((a) => `${a.rank.padEnd(6)} ${a.title} (${a.date})`)
      case 'publications':
        return PUBLICATIONS.map((p) => `${p.title}. ${p.place}, ${p.year}, pp. ${p.pages}. ISBN ${p.isbn}`)
      case 'security':
        return SECURITY[0].points.map((p) => `- ${p}`)
      case 'path':
        return PATH.flatMap((g) => g.steps.map((s) => `${g.year}${s.approx || g.approx ? '~' : ' '} ${s.kind.padEnd(10)} ${s.title}`))
      case 'stack':
        return [STACK.join(', ')]
      case 'contact':
        return [EMAIL, GITHUB]
      case 'goto': {
        const c = CHANNELS.find((x, i) => x.id === arg || String(i) === arg)
        if (!c) return [`goto: no such channel. Try: ${CHANNELS.map((x) => x.id).join(', ')}`]
        close()
        goTo(c.id)
        return null
      }
      case 'crt':
      case 'bw':
      case 'keys':
        if (arg !== 'on' && arg !== 'off') return [`usage: ${cmd} on | ${cmd} off`]
        setSystem({ [cmd]: arg === 'on' })
        return [`${cmd}: ${arg}`]
      case 'sudo':
        return ['sudo: no token configured. Access denied, never opened.']
      case 'exit':
        close()
        return null
      default:
        return [`${cmd}: command not found. Type "help".`]
    }
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && value.trim()) {
      const input = value
      history.current.push(input)
      cursor.current = history.current.length
      setValue('')
      if (input.trim().toLowerCase() === 'clear') {
        setLog([])
        return
      }
      const lines = run(input)
      if (lines) setLog((l) => [...l, { input, lines }])
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault()
      cursor.current = Math.max(0, Math.min(history.current.length, cursor.current + (e.key === 'ArrowUp' ? -1 : 1)))
      setValue(history.current[cursor.current] ?? '')
    } else if (e.key === 'Tab' && !e.shiftKey && value) {
      const hits = COMMANDS.filter((c) => c.startsWith(value.toLowerCase()))
      if (hits.length === 1 && hits[0] !== value) {
        e.preventDefault()
        setValue(hits[0])
      }
    }
  }

  return (
    <dialog
      ref={dialog}
      aria-label="Terminal"
      onClose={() => setSystem({ terminal: false }, false)}
      onClick={(e) => e.target === dialog.current && close()}
      className="mx-auto mt-auto mb-8 h-[min(32rem,80svh)] w-full max-w-4xl border border-line bg-ink p-0 text-paper backdrop:bg-ink/70"
    >
      <div className="font-pixel flex size-full flex-col text-base leading-snug">
        <div className="flex items-center justify-between border-b border-line px-5 py-2.5 text-paper/50">
          <span>TERMINAL</span>
          <button type="button" onClick={close} className="cursor-pointer uppercase hover:text-signal">
            Close [esc]
          </button>
        </div>
        <div ref={output} data-lenis-prevent tabIndex={0} role="log" aria-label="Output" className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
          {log.map((entry, i) => (
            <div key={i} className="mb-4">
              {entry.input !== undefined && <p className="text-signal">&gt; {entry.input}</p>}
              {entry.lines.map((line, k) => (
                <p key={k} className="break-words whitespace-pre-wrap text-paper/80">
                  {line}
                </p>
              ))}
            </div>
          ))}
        </div>
        <label className="flex items-center gap-3 border-t border-line px-5 py-3">
          <span aria-hidden className="text-signal">
            &gt;
          </span>
          <span className="sr-only">Command</span>
          <input
            ref={field}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onKeyDown}
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            className="w-full bg-transparent text-base outline-none"
          />
        </label>
      </div>
    </dialog>
  )
}
