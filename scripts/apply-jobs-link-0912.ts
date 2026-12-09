// One-off (9.12.2026): the recruitment campaign link Ayelet sent on 8.12 for the
// contact page's jobs card (panel: צור קשר > דרושים). The card shows once url is set.
//
// Usage: [DRY=1] npx payload run scripts/apply-jobs-link-0912.ts
// DRY=1 prints what would change and writes nothing. Safe to re-run.
import { getPayload } from 'payload'

import config from '../src/payload.config'

const DRY = process.env.DRY === '1'
const URL = 'https://electra-afikim-school.vercel.app/bus-drivers/'

const payload = await getPayload({ config })

const contact = await payload.findGlobal({ slug: 'contact', depth: 0 })
console.log(`jobs: title "${contact.jobs?.title}", cta "${contact.jobs?.ctaLabel}", url ${contact.jobs?.url ?? null} → ${URL}`)

if (!DRY) {
  await payload.updateGlobal({ slug: 'contact', data: { jobs: { ...contact.jobs, url: URL } }, depth: 0 })
  const after = await payload.findGlobal({ slug: 'contact', depth: 0 })
  console.log(`written: jobs.url ${after.jobs?.url}; page.video ${JSON.stringify(after.page.video)}`)
}
process.exit(0)
