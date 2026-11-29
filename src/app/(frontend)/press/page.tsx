import { getCms, getGlobal } from '@/lib/content'
import { mediaUrl } from '@/lib/media'
import { pageMetadata } from '@/lib/seo'
import type { Press, PressOutlet } from '@/payload-types'

// "מהתקשורת": one featured item on the brand green, the rest as a two-column
// list (direction C, approved 29.11.2026). Items live in the "פריטים" collection,
// each linking out to its source in a new tab. Article images may not be used,
// so an item shows its outlet's logo only, painted white (dark on the green).

export async function generateMetadata() {
  const { meta, page } = await getGlobal('press-page')
  return pageMetadata(meta, '/press', { title: page.title })
}

const TYPE_LABELS: Record<Press['type'], string> = {
  article: 'כתבה',
  interview: 'ראיון',
  tv: 'טלוויזיה',
}

const NEW_TAB = '(נפתח בכרטיסייה חדשה)'

const dateFormat = new Intl.DateTimeFormat('he-IL', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'Asia/Jerusalem',
})

const outletOf = (item: Press): PressOutlet | null =>
  typeof item.outlet === 'object' ? item.outlet : null

const linkLabel = (item: Press) => {
  const outlet = outletOf(item)
  return `${item.title}${outlet ? ` — ${outlet.name}` : ''} ${NEW_TAB}`
}

function ExternalArrow() {
  return (
    <svg aria-hidden="true" className="press-arrow-icon" fill="none" viewBox="0 0 24 24">
      <path
        d="M7 7l10 10M7 7h8M7 7v8"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
    </svg>
  )
}

function Logo({ item }: { item: Press }) {
  const outlet = outletOf(item)
  const src = mediaUrl(outlet?.logo)
  if (!outlet || !src) return null
  return <img alt={outlet.name} className={`press-logo press-logo--${outlet.shape}`} src={src} />
}

function Meta({ item }: { item: Press }) {
  return (
    <p className="press-meta">
      <span className="press-type">{TYPE_LABELS[item.type]}</span>
      <time dateTime={item.date.slice(0, 10)}>{dateFormat.format(new Date(item.date))}</time>
    </p>
  )
}

export default async function PressPage() {
  const [{ page }, payload] = await Promise.all([getGlobal('press-page'), getCms()])
  const { docs: items } = await payload.find({
    collection: 'press',
    depth: 2,
    limit: 500,
    sort: '-date',
  })

  // The newest item marked as featured; failing that, the newest item.
  const featured = items.find((item) => item.featured) ?? items[0]
  const rest = items.filter((item) => item !== featured)

  return (
    <section className="press-page">
      <h1 className="press-title">{page.title}</h1>

      {featured && (
        <a
          aria-label={linkLabel(featured)}
          className="press-featured"
          href={featured.url}
          rel="noopener noreferrer"
          target="_blank"
        >
          <span className="press-featured-logo">
            <Logo item={featured} />
          </span>
          <span className="press-featured-title">{featured.title}</span>
          <Meta item={featured} />
          <span className="press-featured-cta">
            {page.featuredCta}
            <ExternalArrow />
          </span>
        </a>
      )}

      {rest.length > 0 && (
        <ul className="press-grid">
          {rest.map((item) => (
            <li key={item.id}>
              <a
                aria-label={linkLabel(item)}
                className="press-tile"
                href={item.url}
                rel="noopener noreferrer"
                target="_blank"
              >
                <span className="press-tile-head">
                  <Logo item={item} />
                  <span className="press-arrow">
                    <ExternalArrow />
                  </span>
                </span>
                <span className="press-tile-title">{item.title}</span>
                <Meta item={item} />
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
