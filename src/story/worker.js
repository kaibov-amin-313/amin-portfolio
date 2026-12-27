// Computes the point clouds away from the page's own thread. land.js and scenes.js are placed above this in the build.
onmessage = async (e) => {
  try {
    const f = new FontFace('Inter', `url(${asset('font/inter.woff2')})`, { weight: '100 900' })
    self.fonts.add(await f.load())
  } catch {}
  for (let i = 0; i < SCENES.length - 1; i++) {
    const a = build((p) => SCENES[i](p, e.data))
    postMessage([i, a.buffer], [a.buffer])
  }
  postMessage(0)
}
