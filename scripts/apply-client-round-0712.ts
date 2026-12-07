// One-off: Ayelet's mail of 7.12.2026 — the items that depend on us. Idempotent.
//  2. Timeline 2026: add the acquisition of מטיילי להב (November 2026), shown
//     as a bulleted list like the other years with more than one line.
//  6. "מהתקשורת": pin the Globes operator-scores item as the banner, with the
//     clipping from the client's own ad (top half of Electra_Afikim_291126_3.jpg),
//     unpin the מטיילי להב item so it falls into the dated list, and add the ice
//     article of 6.12.2026 on the 83 Yutong buses.
//
// Usage: [DRY=1] npx payload run scripts/apply-client-round-0712.ts
// DRY=1 prints what would change and writes nothing.
import path from 'path'
import { fileURLToPath } from 'url'
import { getPayload } from 'payload'

import config from '../src/payload.config'

const DRY = process.env.DRY === '1'
const HERE = path.dirname(fileURLToPath(import.meta.url))
const payload = await getPayload({ config })

// ---- 2. Timeline
const LAHAV = 'רכישת חברת מטיילי להב'
const about = await payload.findGlobal({ slug: 'about', depth: 0 })
const milestones = about.story.milestones ?? []
const m2026 = milestones.find((m) => m.year === '2026')
if (!m2026) throw new Error('timeline: no 2026 milestone')
if (m2026.lines.includes(LAHAV)) {
  console.log('2026: already has מטיילי להב')
} else {
  const next = milestones.map((m) =>
    m === m2026 ? { ...m, lines: `${m.lines.trim()}\n${LAHAV}`, bullets: true } : m,
  )
  console.log(`2026: "${m2026.lines}" → "${next.find((m) => m.year === '2026')?.lines.replace('\n', ' / ')}"`)
  if (!DRY) await payload.updateGlobal({ slug: 'about', data: { story: { ...about.story, milestones: next } }, depth: 0 })
}

// ---- 6. Press
type Doc = { id: number; featured?: boolean | null; image?: unknown }
const findPress = async (where: object) =>
  (await payload.find({ collection: 'press', where, limit: 1, depth: 0 } as never)).docs[0] as Doc | undefined

const SCORES = 'ציוני מפעילות התחב"צ נחשפים: מי במקום הראשון'
const LAHAV_ITEM = 'אלקטרה אפיקים רוכשת את מטיילי להב'
const CLIP_ALT = 'גלובס, 3.11.2026: אלקטרה אפיקים מובילה בין המפעילות הגדולות עם 84.62 נקודות'

const scores = await findPress({ title: { equals: SCORES } })
if (!scores) throw new Error('press: scores item not found')
let clip = (await payload.find({ collection: 'media', where: { alt: { equals: CLIP_ALT } }, limit: 1 })).docs[0]?.id
if (clip) console.log(`clipping exists #${clip}`)
else if (DRY) console.log('[dry] would upload globes-score-0311.jpg')
else {
  const media = await payload.create({
    collection: 'media',
    data: { alt: CLIP_ALT },
    filePath: path.join(HERE, 'press-images/globes-score-0311.jpg'),
  })
  clip = media.id
  console.log(`clipping uploaded #${media.id} ${media.filename}`)
}
console.log(`pin #${scores.id} ${SCORES} (featured ${scores.featured} → true, image → ${clip ?? '[new]'})`)
if (!DRY) await payload.update({ collection: 'press', id: scores.id, data: { featured: true, image: clip }, depth: 0 })

const lahav = await findPress({ title: { equals: LAHAV_ITEM } })
if (lahav?.featured) {
  console.log(`unpin #${lahav.id} ${LAHAV_ITEM}`)
  if (!DRY) await payload.update({ collection: 'press', id: lahav.id, data: { featured: false }, depth: 0 })
} else console.log('מטיילי להב item already unpinned')

const ICE_URL = 'https://www.ice.co.il/auto/news/article/1140355'
const ICE_TITLE = 'אלקטרה משתלטת על התחבורה בישראל: הערים שיהנו מאוטובוסים חדשים'
const ice = (await payload.find({ collection: 'press-outlets', where: { name: { equals: 'ICE' } }, limit: 1 })).docs[0]
if (!ice) throw new Error('press: outlet ICE not found')
if (await findPress({ url: { equals: ICE_URL } })) console.log('ice item exists')
else {
  console.log(`${DRY ? '[dry] would add' : 'add'} ${ICE_TITLE} (ICE, 6.12.2026)`)
  if (!DRY)
    await payload.create({
      collection: 'press',
      data: {
        title: ICE_TITLE,
        outlet: ice.id,
        type: 'article',
        date: '2026-12-06T12:00:00.000Z',
        url: ICE_URL,
        featured: false,
      },
    })
}

process.exit(0)
