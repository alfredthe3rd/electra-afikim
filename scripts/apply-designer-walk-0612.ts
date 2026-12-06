// One-off (6.12.2026): the walking-people video without logos on the shirts.
// Round 3.12 left it open — the designer had sent only a still PNG. The video
// replaces "סרטון ראשי - אנשים הולכים (25.11)" on homepage slide 1.
// Encoded from the designer's runway-Realisti.mp4 (1280×704, audio and cover
// art dropped, faststart): 6.1 → 2.0 MB.
//
// Usage: FILES_DIR=<staged folder> [DRY=1] npx payload run scripts/apply-designer-walk-0612.ts
// DRY=1 prints what would change and writes nothing. Safe to re-run.
import path from 'path'
import { getPayload } from 'payload'

import config from '../src/payload.config'

const DRY = process.env.DRY === '1'
const dir = process.env.FILES_DIR
if (!dir) throw new Error('FILES_DIR is not set')

const FILE = 'main-walk-0612.mp4'
const ALT = 'סרטון ראשי - אנשים הולכים בלי לוגו (6.12)'

const payload = await getPayload({ config })

type MediaDoc = { id: number }
const idOf = (m: unknown) => (typeof m === 'object' && m ? (m as MediaDoc).id : (m as number))

const existing = await payload.find({ collection: 'media', where: { alt: { equals: ALT } }, limit: 1 })
let walkVideo = existing.docs[0]?.id ?? -1
if (existing.docs[0]) {
  console.log(`media exists: #${walkVideo}`)
} else if (DRY) {
  console.log(`[dry] would upload ${FILE}`)
} else {
  const media = await payload.create({ collection: 'media', data: { alt: ALT }, filePath: path.join(dir, FILE) })
  walkVideo = media.id
  console.log(`uploaded → #${media.id} ${media.filename}`)
}

const home = await payload.findGlobal({ slug: 'home', depth: 0 })
const slides = home.divisions.slides
const iWalk = slides.findIndex((s) => s.text.includes('תחבורה ציבורית'))
if (iWalk < 0) throw new Error('no transit slide')
console.log(`walk slide #${iWalk + 1}: video ${idOf(slides[iWalk].video)} → ${walkVideo}, focus ${slides[iWalk].videoFocus}`)

const nextSlides = slides.map((s, i) => ({
  defaultVideo: s.defaultVideo,
  id: s.id,
  logo: idOf(s.logo),
  text: s.text,
  video: i === iWalk ? walkVideo : s.video ? idOf(s.video) : null,
  videoFocus: s.videoFocus ?? 'center',
}))

if (!DRY) {
  await payload.updateGlobal({ slug: 'home', data: { divisions: { ...home.divisions, slides: nextSlides } }, depth: 0 })
  const after = await payload.findGlobal({ slug: 'home', depth: 0 })
  console.log(`written: slide #${iWalk + 1} video ${idOf(after.divisions.slides[iWalk].video)}`)
}
process.exit(0)
