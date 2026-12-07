// One-off (7.12.2026): designer's v6 of the walking-people video — smooth 60fps,
// and the "פשוט להגיע" tagline on the bus is no longer AI-garbled (Asaf, 6.12).
// Replaces main-walk-0612.mp4 on homepage slide 1.
// Encoded from electra-people-walking-bus-v6-smooth-60fps-1080p.mp4 (1280×704,
// 60fps kept, metadata dropped, faststart): 15.8 → 2.9 MB.
//
// Usage: FILES_DIR=<staged folder> [DRY=1] npx payload run scripts/apply-designer-walk-v6-0712.ts
// DRY=1 prints what would change and writes nothing. Safe to re-run.
import path from 'path'
import { getPayload } from 'payload'

import config from '../src/payload.config'

const DRY = process.env.DRY === '1'
const dir = process.env.FILES_DIR
if (!dir) throw new Error('FILES_DIR is not set')

const FILE = 'main-walk-v6-0712.mp4'
const ALT = 'סרטון ראשי - אנשים הולכים v6 (7.12)'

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
