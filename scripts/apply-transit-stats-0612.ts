// One-off (6.12.2026, client via WhatsApp): the "אלקטרה אפיקים" division's
// "פעילות במספרים" — lines 2200 → 250, transit clusters 2200 → 5. The other
// stats are untouched.
//
// Usage: [DRY=1] npx payload run scripts/apply-transit-stats-0612.ts
// DRY=1 prints what would change and writes nothing. Safe to re-run.
import { getPayload } from 'payload'

import config from '../src/payload.config'

const DRY = process.env.DRY === '1'
const SLUG = 'אלקטרה-אפיקים'
const NEXT: Record<string, string> = {
  'מספר קווים': '250',
  'מספר אשכולות תחבורה': '5',
}

const payload = await getPayload({ config })

const found = await payload.find({ collection: 'divisions', where: { slug: { equals: SLUG } }, limit: 1, depth: 0 })
const division = found.docs[0]
if (!division) throw new Error(`no division ${SLUG}`)
const stats = division.statsByNumbers ?? []
for (const title of Object.keys(NEXT)) {
  if (!stats.some((s) => s.title === title)) throw new Error(`no stat "${title}"`)
}

const nextStats = stats.map((s) => {
  const number = s.title && s.title in NEXT ? NEXT[s.title] : s.number
  console.log(`  ${s.title}: ${JSON.stringify(s.number)}${number !== s.number ? ` → ${number}` : ''}`)
  return { ...s, number }
})

if (!DRY) {
  await payload.update({ collection: 'divisions', id: division.id, data: { statsByNumbers: nextStats }, depth: 0 })
  const after = await payload.findByID({ collection: 'divisions', id: division.id, depth: 0 })
  console.log('written:', (after.statsByNumbers ?? []).map((s) => `${s.title}=${s.number}`).join(', '))
}
process.exit(0)
