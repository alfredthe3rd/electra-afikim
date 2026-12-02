// Client reply of 2.12.2026 on "מהתקשורת". Idempotent.
//  1. Items 4 and 5 are the same interview (ICAR is part of ynet): keep one,
//     titled with the headline + who was interviewed.
//  2. The Channel 13 interview has no link — the client's screenshot only, and
//     no known date (shown without one, at the end of the list).
//
// Usage: [DRY=1] npx payload run scripts/press-update-0212.ts
import path from 'path'
import { fileURLToPath } from 'url'
import { getPayload } from 'payload'

import config from '../src/payload.config'

const DRY = process.env.DRY === '1'
const HERE = path.dirname(fileURLToPath(import.meta.url))

const TAL_DUPLICATE = 'ראיון של טל כהן, מנכ"ל אלקטרה אפיקים, בווינט'
const TAL_OLD = 'ייתכן שלא תהיה ברירה אלא לגייס נהגי אוטובוס זרים'
const TAL_NEW = 'ייתכן שלא תהיה ברירה אלא לגייס נהגי אוטובוס זרים: ראיון עם טל כהן, מנכ"ל אלקטרה אפיקים'

const CH13_OUTLET = 'חדשות 13'
const CH13_TITLE = 'ראיון של ישראל בושרי אצל אלי ראכלין בחדשות 13'

const payload = await getPayload({ config })
const one = async (collection: 'press' | 'press-outlets', where: object) =>
  (await payload.find({ collection, where, limit: 1, depth: 0 } as never)).docs[0] as
    | { id: number }
    | undefined

// 1. Merge the two Tal Cohen items
const duplicate = await one('press', { title: { equals: TAL_DUPLICATE } })
if (duplicate) {
  console.log(`${DRY ? '[dry] would delete' : 'delete'} #${duplicate.id} ${TAL_DUPLICATE}`)
  if (!DRY) await payload.delete({ collection: 'press', id: duplicate.id })
} else console.log('duplicate already gone')

const tal = await one('press', { title: { equals: TAL_OLD } })
if (tal) {
  console.log(`${DRY ? '[dry] would retitle' : 'retitle'} #${tal.id} → ${TAL_NEW}`)
  if (!DRY) await payload.update({ collection: 'press', id: tal.id, data: { title: TAL_NEW } })
} else console.log('Tal item already retitled')

// 2. Channel 13 interview
let outlet = await one('press-outlets', { name: { equals: CH13_OUTLET } })
if (!outlet && !DRY) {
  const logo = await payload.create({
    collection: 'media',
    data: { alt: `לוגו ${CH13_OUTLET}` },
    filePath: path.join(HERE, 'press-logos/channel13.png'),
  })
  outlet = await payload.create({
    collection: 'press-outlets',
    data: { name: CH13_OUTLET, logo: logo.id, shape: 'square' },
  })
  console.log(`outlet created: ${CH13_OUTLET} #${outlet.id} (logo #${logo.id})`)
} else console.log(outlet ? `outlet exists #${outlet.id}` : `[dry] would create outlet ${CH13_OUTLET}`)

const interview = await one('press', { title: { equals: CH13_TITLE } })
if (interview) console.log(`item exists #${interview.id}`)
else if (DRY) console.log(`[dry] would create ${CH13_TITLE}`)
else if (outlet) {
  const image = await payload.create({
    collection: 'media',
    data: { alt: 'ישראל בושרי בראיון לאלי ראכלין בחדשות 13' },
    filePath: path.join(HERE, 'press-images/ch13-bushari.png'),
  })
  const created = await payload.create({
    collection: 'press',
    data: { title: CH13_TITLE, outlet: outlet.id, type: 'tv', image: image.id, featured: false },
  })
  console.log(`item created #${created.id} (image #${image.id} ${image.filename})`)
}

process.exit(0)
