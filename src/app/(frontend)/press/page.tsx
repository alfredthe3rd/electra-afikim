import Link from 'next/link'

import { pageMetadata } from '@/lib/seo'

import { formatPressDate, OUTLETS, PRESS_ITEMS, type PressItem, TYPE_LABELS } from './items'

// "מהתקשורת" — design stage. Three directions live side by side behind
// ?design=a|b|c so they can be compared on the real site chrome; the approved one
// stays, the rest and the switcher go. Kept out of search until then.
export async function generateMetadata() {
  return pageMetadata({ noindex: true }, '/press', { title: 'מהתקשורת' })
}

const DESIGNS = {
  a: 'רשימה',
  b: 'כרטיסים',
  c: 'מוביל + רשימה',
} as const

type Design = keyof typeof DESIGNS

const NEW_TAB = '(נפתח בכרטיסייה חדשה)'

function ExternalArrow() {
  return (
    <svg aria-hidden="true" className="press-arrow-icon" fill="none" viewBox="0 0 24 24">
      <path
        d="M17 7 7 17M17 7H9m8 0v8"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
        transform="scale(-1 1) translate(-24 0)"
      />
    </svg>
  )
}

function Logo({ item, mono }: { item: PressItem; mono?: boolean }) {
  const outlet = OUTLETS[item.outlet]
  return (
    <img
      alt={outlet.name}
      className={`press-logo press-logo--${outlet.shape}${mono ? ' press-logo--mono' : ''}`}
      src={mono ? outlet.logoMono : outlet.logo}
    />
  )
}

function Meta({ item }: { item: PressItem }) {
  return (
    <p className="press-meta">
      <span className="press-type">{TYPE_LABELS[item.type]}</span>
      <time dateTime={item.date}>{formatPressDate(item.date)}</time>
    </p>
  )
}

/* A — editorial list: one row per item, white logos */
function DesignList({ items }: { items: PressItem[] }) {
  return (
    <ul className="press-list">
      {items.map((item, i) => (
        <li key={i}>
          <a
            aria-label={`${item.title} — ${OUTLETS[item.outlet].name} ${NEW_TAB}`}
            className="press-row"
            href={item.url}
            rel="noopener noreferrer"
            target="_blank"
          >
            <span className="press-row-logo">
              <Logo item={item} mono />
            </span>
            <span className="press-row-body">
              <span className="press-row-title">{item.title}</span>
              <Meta item={item} />
            </span>
            <span className="press-arrow">
              <ExternalArrow />
            </span>
          </a>
        </li>
      ))}
    </ul>
  )
}

/* B — card grid: full-colour logo on a white plate */
function DesignCards({ items }: { items: PressItem[] }) {
  return (
    <ul className="press-cards">
      {items.map((item, i) => (
        <li key={i}>
          <a
            aria-label={`${item.title} — ${OUTLETS[item.outlet].name} ${NEW_TAB}`}
            className="press-card"
            href={item.url}
            rel="noopener noreferrer"
            target="_blank"
          >
            <span className="press-card-plate">
              <Logo item={item} />
            </span>
            <span className="press-card-body">
              <Meta item={item} />
              <span className="press-card-title">{item.title}</span>
              <span className="press-card-more">
                לכתבה
                <ExternalArrow />
              </span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  )
}

/* C — one featured item on the brand green, the rest as a two-column list */
function DesignFeatured({ items }: { items: PressItem[] }) {
  const featured = items.find((item) => item.featured) ?? items[0]
  const rest = items.filter((item) => item !== featured)
  return (
    <>
      <a
        aria-label={`${featured.title} — ${OUTLETS[featured.outlet].name} ${NEW_TAB}`}
        className="press-featured"
        href={featured.url}
        rel="noopener noreferrer"
        target="_blank"
      >
        <span className="press-featured-logo">
          <Logo item={featured} mono />
        </span>
        <span className="press-featured-title">{featured.title}</span>
        <Meta item={featured} />
        <span className="press-featured-cta">
          לכתבה המלאה
          <ExternalArrow />
        </span>
      </a>
      <ul className="press-grid">
        {rest.map((item, i) => (
          <li key={i}>
            <a
              aria-label={`${item.title} — ${OUTLETS[item.outlet].name} ${NEW_TAB}`}
              className="press-tile"
              href={item.url}
              rel="noopener noreferrer"
              target="_blank"
            >
              <span className="press-tile-head">
                <Logo item={item} mono />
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
    </>
  )
}

export default async function PressPage({
  searchParams,
}: {
  searchParams: Promise<{ design?: string }>
}) {
  const { design: requested } = await searchParams
  const design: Design = requested && requested in DESIGNS ? (requested as Design) : 'a'

  return (
    <section className={`press-page press-page--${design}`}>
      <header className="press-head">
        <h1 className="press-title">מהתקשורת</h1>
      </header>

      {design === 'a' && <DesignList items={PRESS_ITEMS} />}
      {design === 'b' && <DesignCards items={PRESS_ITEMS} />}
      {design === 'c' && <DesignFeatured items={PRESS_ITEMS} />}

      {/* Review-only switcher between the three directions */}
      <nav aria-label="כיוון עיצוב" className="press-switcher">
        {(Object.keys(DESIGNS) as Design[]).map((key) => (
          <Link
            aria-current={key === design ? 'page' : undefined}
            href={`/press?design=${key}`}
            key={key}
            scroll={false}
          >
            {key.toUpperCase()} · {DESIGNS[key]}
          </Link>
        ))}
      </nav>
    </section>
  )
}
