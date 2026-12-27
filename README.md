# Amin Kaibov, portfolio

The home page is one scroll through the years: point clouds in WebGL2, a chrome guide that answers questions, project
pages and a one-page overview. It is plain JavaScript with no runtime dependencies. Next.js serves it, sets the security
headers, redirects old links and renders the 404 page.

## Run

```bash
npm install
npm run dev      # http://localhost:3000, rerun `npm run story` after editing src/story
npm run build && npm start
npm run lint     # oxlint + tsc
```

## Structure

- `src/story/chapters.js`: the chapters, the guide's lines and its short answers.
- `src/story/facts.js`: case pages, prizes, courses, skills. Facts are repeated in both files, so change them together.
- `src/story/body.html`, `style.css`, `main.js`: markup, styles, scrolling, dialogs, the assistant.
- `src/story/scenes.js`, `engine.js`: the point clouds and how they are drawn. `worker.js` computes them on a second thread.
- `src/story/metal.js`, `buddy.js`, `letters.js`, `carousel.js`: the metal slab, the guide, the chrome letters, the project reel.
- `src/story/assets/`: recordings, certificates, voice clips, fonts. Reference a file as `asset('dir/name')`.
- `scripts/build-story.mjs`: joins it all into `public/index.html` and `public/story/` with hashed names.
- `next.config.ts`: headers, the strict policy of the home page, redirects from the previous version.

## Notes

- Inline scripts and inline styles are blocked by the home page's policy. Set styles from JavaScript (`element.style`).
- The guide's voice was recorded with Kokoro-82M (voice af_bella). If a spoken line changes, its clip in
  `src/story/assets/voice/` must be recorded again.
- basis33 is under the MIT licence, Inter under the SIL Open Font License.
- `prefers-reduced-motion` turns off smooth scrolling, the intro and moving scenes.
