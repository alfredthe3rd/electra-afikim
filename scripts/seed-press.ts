// First content for "מהתקשורת" (/press), from the client's Google Doc of
// 29.11.2026. Idempotent: outlets are matched by name, items by url + title.
// Dates come from each article's own published-time metadata (the doc had none).
//
// Usage: [DRY=1] npx payload run scripts/seed-press.ts
// Logos are read from scripts/press-logos — single-colour versions, since the
// site paints them white / dark (Calcalist and Israel Hayom without their red box).
import path from 'path'
import { fileURLToPath } from 'url'
import { getPayload } from 'payload'

import config from '../src/payload.config'

const DRY = process.env.DRY === '1'
const LOGOS = path.join(path.dirname(fileURLToPath(import.meta.url)), 'press-logos')

const OUTLETS = [
  { key: 'calcalist', name: 'כלכליסט', file: 'calcalist.svg', shape: 'wide' },
  { key: 'globes', name: 'גלובס', file: 'globes.svg', shape: 'wide' },
  { key: 'icar', name: 'ICAR', file: 'icar.svg', shape: 'wide' },
  { key: 'israelHayom', name: 'ישראל היום', file: 'israel-hayom.svg', shape: 'wide' },
  { key: 'ice', name: 'ICE', file: 'ice.png', shape: 'square' },
  { key: 'kan11', name: 'כאן 11', file: 'kan11.png', shape: 'wide' },
] as const

type OutletKey = (typeof OUTLETS)[number]['key']

const ITEMS: {
  title: string
  outlet: OutletKey
  date: string
  type: 'article' | 'interview' | 'tv'
  url: string
  featured?: boolean
}[] = [
  {
    title: 'אלקטרה אפיקים רוכשת את מטיילי להב',
    outlet: 'calcalist',
    date: '2026-08-05',
    type: 'article',
    url: 'https://www.calcalist.co.il/market/article/ozq7oqhgf',
    featured: true,
  },
  {
    title: 'ציוני מפעילות התחב"צ נחשפים: מי במקום הראשון',
    outlet: 'globes',
    date: '2026-11-03',
    type: 'article',
    url: 'https://www.globes.co.il/news/article.aspx?did=1001561938',
  },
  {
    title:
      'כ-290 אוטובוסים, יותר ממיליארד שקל: הזוכה במכרז להפעלת התחבורה הציבורית בבנימין ובמעלה אדומים',
    outlet: 'globes',
    date: '2026-10-26',
    type: 'article',
    url: 'https://www.globes.co.il/news/article.aspx?did=1001560837',
  },
  {
    title: 'ראיון של טל כהן, מנכ"ל אלקטרה אפיקים, בווינט',
    outlet: 'icar',
    date: '2026-09-09',
    type: 'interview',
    url: 'https://www.icar.co.il/magazine_9.26/hkk8airdgg/',
  },
  {
    title: 'ייתכן שלא תהיה ברירה אלא לגייס נהגי אוטובוס זרים',
    outlet: 'icar',
    date: '2026-09-09',
    type: 'interview',
    url: 'https://www.icar.co.il/magazine_9.26/hkk8airdgg/',
  },
  {
    title: 'הנער שהתאהב באוטובוס שבו הוא נוסע: ראיון עם מנהלת השירות ב"כאן בשלוש"',
    outlet: 'kan11',
    date: '2026-04-30',
    type: 'tv',
    url: 'https://mediaforest-group.com/watch_externals?channel_id=MFISR_TV_KAN_11&stime=2026-04-30T15-55-46&duration=30&type=.mp4',
  },
  {
    title: 'התשובה למחסור במורי נהיגה? כך מנסים למשוך מועמדים חדשים לענף',
    outlet: 'israelHayom',
    date: '2026-08-27',
    type: 'article',
    url: 'https://www.israelhayom.co.il/news/transportation/article/21291917',
  },
  {
    title: 'הנוסעים שלא מתקפים על הכוונת: צעד ראשון מסוגו באוטובוסים בישראל',
    outlet: 'israelHayom',
    date: '2026-10-25',
    type: 'article',
    url: 'https://www.israelhayom.co.il/tech/tech-news/article/21704500',
  },
  {
    title: 'עדכוני קווים לפורים',
    outlet: 'ice',
    date: '2026-02-26',
    type: 'article',
    url: 'https://www.ice.co.il/auto/news/article/1104305',
  },
  {
    title: 'קווי לילה',
    outlet: 'ice',
    date: '2026-06-15',
    type: 'article',
    url: 'https://www.ice.co.il/auto/news/article/1116951',
  },
]

const payload = await getPayload({ config })

const outletIds = {} as Record<OutletKey, number>
for (const outlet of OUTLETS) {
  const found = await payload.find({
    collection: 'press-outlets',
    where: { name: { equals: outlet.name } },
    limit: 1,
    depth: 0,
  })
  if (found.docs[0]) {
    outletIds[outlet.key] = found.docs[0].id
    console.log(`outlet exists: ${outlet.name} #${found.docs[0].id}`)
    continue
  }
  if (DRY) {
    console.log(`[dry] would create outlet ${outlet.name} with ${outlet.file}`)
    continue
  }
  const logo = await payload.create({
    collection: 'media',
    data: { alt: `לוגו ${outlet.name}` },
    filePath: path.join(LOGOS, outlet.file),
  })
  const created = await payload.create({
    collection: 'press-outlets',
    data: { name: outlet.name, logo: logo.id, shape: outlet.shape },
  })
  outletIds[outlet.key] = created.id
  console.log(`outlet created: ${outlet.name} #${created.id} (logo #${logo.id} ${logo.filename})`)
}

for (const item of ITEMS) {
  const found = await payload.find({
    collection: 'press',
    where: { and: [{ url: { equals: item.url } }, { title: { equals: item.title } }] },
    limit: 1,
    depth: 0,
  })
  if (found.docs[0]) {
    console.log(`item exists: #${found.docs[0].id} ${item.title}`)
    continue
  }
  if (DRY) {
    console.log(`[dry] would create item ${item.date} ${item.title}`)
    continue
  }
  const created = await payload.create({
    collection: 'press',
    data: {
      title: item.title,
      outlet: outletIds[item.outlet],
      // Noon UTC keeps the calendar day the same in Israel in any season.
      date: `${item.date}T12:00:00.000Z`,
      type: item.type,
      url: item.url,
      featured: item.featured ?? false,
    },
  })
  console.log(`item created: #${created.id} ${item.title}`)
}

process.exit(0)
