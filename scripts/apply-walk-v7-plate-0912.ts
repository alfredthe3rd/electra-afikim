// One-off (9.12.2026): designer's v7 of the walking-people video — the bus licence
// plate is now a realistic 8-digit Israeli plate (Ayelet, 8.12). Replaces v6
// (main-walk-v6-0712.mp4) everywhere it runs: homepage slide 1, about hero, contact.
// Encoded from electra-people-walking-bus-v7-plate-60fps-1080p.mp4 the same way as v6
// (1280×704, 60fps, metadata dropped, faststart).
//
// Usage: FILES_DIR=<staged folder> [DRY=1] npx payload run scripts/apply-walk-v7-plate-0912.ts
// DRY=1 prints what would change and writes nothing. Safe to re-run.
import path from 'path'
import { getPayload } from 'payload'

import config from '../src/payload.config'

const DRY = process.env.DRY === '1'
const dir = process.env.FILES_DIR
if (!dir) throw new Error('FILES_DIR is not set')

const FILE = 'main-walk-v7-0912.mp4'
const ALT = 'סרטון ראשי - אנשים הולכים v7 (9.12)'

const payload = await getPayload({ config })

type MediaDoc = { id: number }
const idOf = (m: unknown) => (typeof m === 'object' && m ? (m as MediaDoc).id : (m as number))

const existing = await payload.find({ collection: 'media', where: { alt: { equals: ALT } }, limit: 1 })
let v7 = existing.docs[0]?.id ?? -1
if (existing.docs[0]) {
  console.log(`media exists: #${v7}`)
} else if (DRY) {
  console.log(`[dry] would upload ${FILE}`)
} else {
  const media = await payload.create({ collection: 'media', data: { alt: ALT }, filePath: path.join(dir, FILE) })
  v7 = media.id
  console.log(`uploaded → #${media.id} ${media.filename}`)
}

// Homepage: the transit slide.
const home = await payload.findGlobal({ slug: 'home', depth: 0 })
const slides = home.divisions.slides
const iWalk = slides.findIndex((s) => s.text.includes('תחבורה ציבורית'))
if (iWalk < 0) throw new Error('no transit slide')
console.log(`home slide #${iWalk + 1}: video ${idOf(slides[iWalk].video)} → ${v7}`)
const nextSlides = slides.map((s, i) => ({
  defaultVideo: s.defaultVideo,
  id: s.id,
  logo: idOf(s.logo),
  text: s.text,
  video: i === iWalk ? v7 : s.video ? idOf(s.video) : null,
  videoFocus: s.videoFocus ?? 'center',
}))

const about = await payload.findGlobal({ slug: 'about', depth: 0 })
console.log(`about.hero.video: ${idOf(about.hero?.video)} → ${v7}`)
const contact = await payload.findGlobal({ slug: 'contact', depth: 0 })
console.log(`contact.page.video: ${idOf(contact.page?.video)} → ${v7}`)

if (!DRY) {
  await payload.updateGlobal({ slug: 'home', data: { divisions: { ...home.divisions, slides: nextSlides } }, depth: 0 })
  await payload.updateGlobal({ slug: 'about', data: { hero: { ...about.hero, video: v7 } }, depth: 0 })
  await payload.updateGlobal({ slug: 'contact', data: { page: { ...contact.page, video: v7 } }, depth: 0 })
  const [h, a, c] = await Promise.all([
    payload.findGlobal({ slug: 'home', depth: 0 }),
    payload.findGlobal({ slug: 'about', depth: 0 }),
    payload.findGlobal({ slug: 'contact', depth: 0 }),
  ])
  console.log(`written: home ${idOf(h.divisions.slides[iWalk].video)}, about ${idOf(a.hero?.video)}, contact ${idOf(c.page?.video)}`)
}
process.exit(0)
