// Builds the home page: node scripts/build-story.mjs (runs before `next dev` and `next build`).
// src/story/*.js are plain scripts that share one scope, joined in the order below. asset('dir/file') in JS or CSS
// becomes the file's URL in public/story/, with a content hash in its name so it can be cached for good.
import { createHash } from 'node:crypto'
import { copyFileSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { basename, extname, join } from 'node:path'
import vm from 'node:vm'

const SRC = 'src/story'
const OUT = 'public/story'
const URL_ = 'https://amin-kaibov.vercel.app'
const APP = ['media', 'land', 'glyphs', 'metal', 'buddy', 'scenes', 'engine', 'chapters', 'facts', 'carousel', 'letters', 'main']
const WORKER = ['land', 'scenes', 'worker']

rmSync(OUT, { recursive: true, force: true })
mkdirSync(OUT, { recursive: true })

const read = (f) => readFileSync(join(SRC, f), 'utf8')
const hashed = (name, data) => {
  const ext = extname(name)
  return `${basename(name, ext)}.${createHash('sha256').update(data).digest('hex').slice(0, 10)}${ext}`
}
const assets = {}
for (const dir of readdirSync(join(SRC, 'assets'))) {
  if (dir.startsWith('.')) continue
  for (const file of readdirSync(join(SRC, 'assets', dir))) {
    if (file.startsWith('.')) continue
    const from = join(SRC, 'assets', dir, file)
    const name = hashed(file, readFileSync(from))
    copyFileSync(from, join(OUT, name))
    assets[`${dir}/${file}`] = `/story/${name}`
  }
}
const used = new Set()
const link = (s, quote) =>
  s.replace(/asset\('([^']+)'\)/g, (_, k) => {
    if (!assets[k]) throw new Error(`No such file: ${SRC}/assets/${k}`)
    used.add(k)
    return quote + assets[k] + quote
  })
const emit = (name, text) => {
  const file = hashed(name, text)
  writeFileSync(join(OUT, file), text)
  return `/story/${file}`
}
const join_ = (names) => names.map((n) => link(read(`${n}.js`), "'")).join('\n')

const shim = 'const document={createElement:()=>new OffscreenCanvas(1,1)};\n'
const worker = emit('worker.js', shim + join_(WORKER))
const app = emit('app.js', `const WORKER='${worker}';\n${join_(APP)}`)
const css = emit('style.css', link(read('style.css'), ''))

// The same facts as plain HTML, for browsers without JavaScript and for crawlers that do not run it
const facts = vm.runInNewContext(`${join_(['media', 'chapters', 'facts'])};({CH,CASE,PRIZE,COURSES,SKILL,EMAIL,GH,LI})`)
const { CH, CASE, PRIZE, COURSES, SKILL, EMAIL, GH, LI } = facts
const list = (a) => `<ul>${a.map((x) => `<li>${x}</li>`).join('')}</ul>`
const plain = `<div class="plain"><h1>Amin Kaibov</h1><p>Final-year student at Lyceum No. 166 in Almaty, Kazakhstan. I build systems that warn people in time, and I am applying to study AI engineering and cybersecurity.</p><p><a href="mailto:${EMAIL}">${EMAIL}</a> <a href="${GH}">GitHub</a> <a href="${LI}">LinkedIn</a></p><h2>Projects</h2>${list(CH.filter((c) => c.img).map((c) => `<a href="${c.u}">${c.n}</a>. ${c.lead} ${CASE[c.img].role}.`))}<h2>Prizes</h2>${list(PRIZE.map((p) => `${p[0]}: ${p[1]}. ${p[2]}. ${p[3]}`))}<h2>Research</h2><p>Search for earthquake precursors. ${CH.find((c) => c.n === 'Earthquakes').b}</p><h2>Skills</h2>${list(SKILL.map((s) => `${s[0]}: ${s[1]}`))}<h2>Courses</h2>${list(COURSES.map((c) => `${c[0]}: ${c[1]}. ${c[2]}`))}</div>`

const title = 'Amin Kaibov: AI, security and early-warning systems'
const about =
  'Amin Kaibov, a final-year student in Almaty, builds systems that warn people in time: air sensors, volcano alerts, flight models. Projects, prizes and research.'
const person = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Amin Kaibov',
  url: URL_,
  sameAs: [GH, LI],
  address: { '@type': 'PostalAddress', addressLocality: 'Almaty', addressCountry: 'KZ' },
}
const pre = (k, as, more = '') => `<link rel="preload" href="${assets[k]}" as="${as}"${more}>`
const html = `<!doctype html>
<html lang="en" class="l"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><meta name="description" content="${about}"><link rel="canonical" href="${URL_}/">
<meta name="theme-color" content="#f3f3f0"><link rel="icon" href="/favicon.ico" sizes="32x32"><link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta property="og:type" content="website"><meta property="og:url" content="${URL_}/"><meta property="og:title" content="${title}"><meta property="og:description" content="${about}"><meta property="og:image" content="${URL_}/og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
${pre('font/inter.woff2', 'font', ' type="font/woff2" crossorigin')}
<link rel="stylesheet" href="${css}"><script src="${app}" defer></script>
<script type="application/ld+json">${JSON.stringify(person).replace(/</g, '\\u003c')}</script></head>
${read('body.html').replace(/<noscript>.*?<\/noscript>/s, `<noscript>${plain}</noscript>`)}</body></html>
`
if (/<script(?![^>]*(src=|ld\+json))|\son\w+=|\sstyle=/i.test(html)) throw new Error('Inline code or styles would be blocked by the CSP')
writeFileSync('public/index.html', html)
const idle = Object.keys(assets).filter((k) => !used.has(k))
if (idle.length) console.warn('Unused assets:', idle.join(', '))
console.log(`story: ${Object.keys(assets).length} assets, app ${(read('main.js').length / 1024) | 0} KB main script, ${html.length} B page`)
