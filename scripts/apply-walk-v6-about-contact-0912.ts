// One-off (9.12.2026): the /about hero and /contact still ran the old walking-people
// video, with the logo on the shirts (Ayelet, 7.12, item 4). Point both at the same
// v6 media the homepage transit slide already uses (apply-designer-walk-v6-0712.ts).
// No upload: the media doc exists.
//
// Usage: [DRY=1] npx payload run scripts/apply-walk-v6-about-contact-0912.ts
// DRY=1 prints what would change and writes nothing. Safe to re-run.
import { getPayload } from 'payload'

import config from '../src/payload.config'

const DRY = process.env.DRY === '1'
const ALT = 'סרטון ראשי - אנשים הולכים v6 (7.12)'

const payload = await getPayload({ config })

type MediaDoc = { id: number; filename?: string }
const idOf = (m: unknown) => (typeof m === 'object' && m ? (m as MediaDoc).id : (m as number | null))

const found = await payload.find({ collection: 'media', where: { alt: { equals: ALT } }, limit: 1 })
const v6 = found.docs[0]
if (!v6) throw new Error(`no media with alt "${ALT}"`)
console.log(`v6 media: #${v6.id} ${v6.filename}`)

const about = await payload.findGlobal({ slug: 'about', depth: 0 })
const contact = await payload.findGlobal({ slug: 'contact', depth: 0 })
console.log(`about.hero.video: ${idOf(about.hero.video)} → ${v6.id}`)
console.log(`contact.page.video: ${idOf(contact.page.video)} → ${v6.id}`)

if (!DRY) {
  await payload.updateGlobal({ slug: 'about', data: { hero: { ...about.hero, video: v6.id } }, depth: 0 })
  await payload.updateGlobal({ slug: 'contact', data: { page: { ...contact.page, video: v6.id } }, depth: 0 })
  const a = await payload.findGlobal({ slug: 'about', depth: 0 })
  const c = await payload.findGlobal({ slug: 'contact', depth: 0 })
  console.log(`written: about.hero.video ${idOf(a.hero.video)}, contact.page.video ${idOf(c.page.video)}`)
  console.log(`untouched: about.vision.video ${idOf(a.vision.video)}`)
}
process.exit(0)
