import type { ReactNode } from 'react'

import { getCms, getGlobal } from '@/lib/content'
import { mediaAlt, mediaUrl } from '@/lib/media'
import { pageMetadata } from '@/lib/seo'
import type { Press, PressOutlet } from '@/payload-types'

import { ImageOpener } from './ImageOpener'

// "מהתקשורת": one featured item on the brand green, the rest as a two-column
// list (direction C, approved 29.11.2026). Items live in the "פריטים" collection.
// The featured item is pinned by its checkbox, so it stays on top whatever its
// date; the list under it runs newest first.
// An item with a link opens its source in a new tab. An item with no link but
// an image (a TV interview screenshot the client supplied, 2.12.2026) shows the
// image and opens it large. Article images may not be used, so otherwise an item
// shows its outlet's logo only, painted white (dark on the green).

export async function generateMetadata() {
  const { meta, page } = await getGlobal('press-page')
  return pageMetadata(meta, '/press', { title: page.title })
}

const TYPE_LABELS: Record<Press['type'], string> = {
  article: 'כתבה',
  interview: 'ראיון',
  tv: 'טלוויזיה',
}

const dateFormat = new Intl.DateTimeFormat('he-IL', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'Asia/Jerusalem',
})

const outletOf = (item: Press): PressOutlet | null =>
  typeof item.outlet === 'object' ? item.outlet : null

const describe = (item: Press) => {
  const outlet = outletOf(item)
  return `${item.title}${outlet ? ` — ${outlet.name}` : ''}`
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

function ExpandIcon() {
  return (
    <svg aria-hidden="true" className="press-arrow-icon" fill="none" viewBox="0 0 24 24">
      <path
        d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
    </svg>
  )
}

function ItemIcon({ item }: { item: Press }) {
  return item.url ? <ExternalArrow /> : <ExpandIcon />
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
      {item.date && (
        <time dateTime={item.date.slice(0, 10)}>{dateFormat.format(new Date(item.date))}</time>
      )}
    </p>
  )
}

function Thumb({ item }: { item: Press }) {
  const src = mediaUrl(item.image)
  if (!src) return null
  return <img alt="" className="press-thumb" src={src} />
}

/** The item's clickable surface: a link out, an image opener, or a plain block. */
function ItemShell({
  children,
  className,
  item,
}: {
  children: ReactNode
  className: string
  item: Press
}) {
  if (item.url)
    return (
      <a
        aria-label={`${describe(item)} (נפתח בכרטיסייה חדשה)`}
        className={className}
        href={item.url}
        rel="noopener noreferrer"
        target="_blank"
      >
        {children}
      </a>
    )
  const src = mediaUrl(item.image)
  if (src)
    return (
      <ImageOpener
        alt={mediaAlt(item.image) || item.title}
        className={className}
        label={`${describe(item)} (הגדלת התמונה)`}
        src={src}
      >
        {children}
      </ImageOpener>
    )
  return <div className={className}>{children}</div>
}

export default async function PressPage() {
  const [{ page }, payload] = await Promise.all([getGlobal('press-page'), getCms()])
  const { docs } = await payload.find({ collection: 'press', depth: 2, limit: 500 })
  // Newest first; items whose date is unknown go last (Postgres would put them first).
  const items = docs.sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''))

  // The newest item marked as featured; failing that, the newest item.
  const featured = items.find((item) => item.featured) ?? items[0]
  const rest = items.filter((item) => item !== featured)
  // The pinned item may carry an image the client supplied (the Globes
  // clipping from their own ad, 7.12.2026); it sits beside the text.
  const featuredImage = featured ? mediaUrl(featured.image) : null

  return (
    <section className="press-page">
      <h1 className="press-title">{page.title}</h1>

      {featured && (
        <ItemShell
          className={`press-featured${featuredImage ? ' press-featured--image' : ''}`}
          item={featured}
        >
          {featuredImage && (
            <span className="press-featured-media">
              <img alt={mediaAlt(featured.image) || featured.title} src={featuredImage} />
            </span>
          )}
          <span className="press-featured-logo">
            <Logo item={featured} />
          </span>
          <span className="press-featured-title">{featured.title}</span>
          <Meta item={featured} />
          <span className="press-featured-cta">
            {featured.url ? page.featuredCta : 'להגדלת התמונה'}
            <ItemIcon item={featured} />
          </span>
        </ItemShell>
      )}

      {rest.length > 0 && (
        <ul className="press-grid">
          {rest.map((item) => (
            <li key={item.id}>
              <ItemShell className="press-tile" item={item}>
                <span className="press-tile-head">
                  <Logo item={item} />
                  <span className="press-arrow">
                    <ItemIcon item={item} />
                  </span>
                </span>
                <Thumb item={item} />
                <span className="press-tile-title">{item.title}</span>
                <Meta item={item} />
              </ItemShell>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
