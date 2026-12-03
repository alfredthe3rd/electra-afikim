// One-off (client round 3.12.2026): the content half of the round. Code
// changes (wide-screen vw sizing, bigger about wheel) ship with the build.
//   - homepage "אודות בקצרה" title → "אקוסיסטם שלם של פתרונות תחבורה מתקדמים"
//   - homepage college slide: the designer's classroom video, focus 'top'
//     (the 16:10 mobile crop of the square source cut the screen at the top)
// Not here: the walking-people video without shirt logos — the designer sent
// a still PNG; waiting for the video.
//
// Usage: FILES_DIR=<staged folder> [DRY=1] npx payload run scripts/apply-client-round-0312.ts
// DRY=1 prints what would change and writes nothing. Safe to re-run.
import path from 'path'
import { getPayload } from 'payload'

import config from '../src/payload.config'

const DRY = process.env.DRY === '1'
const dir = process.env.FILES_DIR
if (!dir) throw new Error('FILES_DIR is not set')

const TITLE = 'אקוסיסטם שלם של פתרונות תחבורה מתקדמים'
const COLLEGE_ALT = 'סרטון מכללה - כיתת לימוד (3.12)'

const payload = await getPayload({ config })

type MediaDoc = { id: number }
const idOf = (m: unknown) => (typeof m === 'object' && m ? (m as MediaDoc).id : (m as number))

const existing = await payload.find({ collection: 'media', where: { alt: { equals: COLLEGE_ALT } }, limit: 1 })
let collegeVideo = existing.docs[0]?.id ?? -1
if (existing.docs[0]) {
  console.log(`media exists: #${collegeVideo}`)
} else if (DRY) {
  console.log('[dry] would upload college-home-0312.mp4')
} else {
  const media = await payload.create({
    collection: 'media',
    data: { alt: COLLEGE_ALT },
    filePath: path.join(dir, 'college-home-0312.mp4'),
  })
  collegeVideo = media.id
  console.log(`uploaded → #${media.id} ${media.filename}`)
}

const home = await payload.findGlobal({ slug: 'home', depth: 0 })
const slides = home.divisions.slides
const iCollege = slides.findIndex((s) => s.text.includes('במכללה'))
if (iCollege < 0) throw new Error('no college slide')
console.log(`title: "${home.about.title}" → "${TITLE}"`)
console.log(`college slide #${iCollege + 1}: video ${idOf(slides[iCollege].video)} → ${collegeVideo}, focus ${slides[iCollege].videoFocus} → top`)

const nextSlides = slides.map((s, i) => ({
  defaultVideo: s.defaultVideo,
  id: s.id,
  logo: idOf(s.logo),
  text: s.text,
  video: i === iCollege ? collegeVideo : s.video ? idOf(s.video) : null,
  videoFocus: i === iCollege ? ('top' as const) : (s.videoFocus ?? 'center'),
}))

if (!DRY) {
  await payload.updateGlobal({
    slug: 'home',
    data: { about: { ...home.about, title: TITLE }, divisions: { ...home.divisions, slides: nextSlides } },
    depth: 0,
  })
  const after = await payload.findGlobal({ slug: 'home', depth: 0 })
  console.log(`written: title "${after.about.title}", college video ${idOf(after.divisions.slides[iCollege].video)} focus ${after.divisions.slides[iCollege].videoFocus}`)
}
process.exit(0)
