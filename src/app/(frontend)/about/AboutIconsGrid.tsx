'use client'

import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Fragment, useEffect, useRef } from 'react'

import { mediaUrl, splitWords } from '@/lib/media'
import type { About } from '@/payload-types'

import { useReveal } from '../useReveal'

type IconItem = NonNullable<About['icons']['items']>[number]

gsap.registerPlugin(ScrollTrigger)

const COLS = 4

// Mobile only: a row that doesn't fill up leaves an empty lattice cell, which
// carries the brand symbol (client, 25.11.2026). Desktop centres a short row
// instead (client, 3.12.2026).
function BrandMark() {
  return <img alt="" className="about-icon-brand-mark" src="/about%20page/brand-mark.png" />
}

export function AboutIconsGrid({ data }: { data: About['icons'] }) {
  const ICONS = data.items ?? []
  const TITLE_WORDS = splitWords(data.title)
  const { ref: sectionRef, visible } = useReveal<HTMLElement>()
  const gridRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!gridRef.current || !sectionRef.current) return

    const ctx = gsap.context(() => {
      // Both the desktop grid and its .lattice-m mobile twin live in the DOM;
      // animate only the visible set, or the stagger burns its first slots on
      // display:none cells and the reveal starts seconds late.
      const items = Array.from(
        sectionRef.current?.querySelectorAll('.about-icon-item') ?? [],
      ).filter((el) => (el as HTMLElement).offsetParent !== null)
      if (!items.length) return

      gsap.set(items, { opacity: 0, y: 30 })

      ScrollTrigger.create({
        once: true,
        onEnter: () => {
          gsap.to(items, { duration: 0.8, ease: 'power3.out', opacity: 1, stagger: 0.1, y: 0 })
        },
        start: 'top 80%',
        trigger: sectionRef.current,
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  const buildRows = (cols: number): (IconItem | null)[][] => {
    const result: (IconItem | null)[][] = []
    for (let i = 0; i < ICONS.length; i += cols) {
      const row: (IconItem | null)[] = ICONS.slice(i, i + cols)
      while (row.length < cols) row.push(null)
      result.push(row)
    }
    return result
  }

  const mobileRows = buildRows(2)

  // Desktop rows without null padding: a short row is centred, not filled.
  const desktopRows: IconItem[][] = []
  for (let i = 0; i < ICONS.length; i += COLS) desktopRows.push(ICONS.slice(i, i + COLS))

  /** One lattice row: side, pad, icons (2 half-columns each), pad, side.
   *  'top'/'bottom' are the short spacer rows that run the row's lines out. */
  const latticeRow = (row: IconItem[], kind: 'bottom' | 'content' | 'top') => {
    const pad = COLS - row.length // half-columns on each side
    const spacer = kind !== 'content'
    const edge = kind === 'bottom' ? '' : ' lat-b'
    const cellClass = spacer ? 'about-icons-spacer-row' : 'about-icon-item'
    return (
      <>
        <div className={`${spacer ? 'about-icons-spacer-row' : 'about-icons-spacer-side'}${edge}`} />
        {pad > 0 && <div className={`about-icons-pad${spacer ? ' about-icons-spacer-row' : ''}${edge}`} style={{ gridColumn: `span ${pad}` }} />}
        {row.map((icon, ci) => (
          <div
            className={`${cellClass}${edge} lat-l${ci === 0 ? ' lat-r' : ''}`}
            key={`${kind}-${icon.id}`}
            style={{ gridColumn: 'span 2' }}
          >
            {!spacer && (
              <>
                <img alt="" className="about-icon-img" src={mediaUrl(icon.icon)} />
                <p className="about-icon-label">{icon.label}</p>
              </>
            )}
          </div>
        ))}
        {pad > 0 && <div className={`about-icons-pad${spacer ? ' about-icons-spacer-row' : ''}${edge}`} style={{ gridColumn: `span ${pad}` }} />}
        <div className={`${spacer ? 'about-icons-spacer-row' : 'about-icons-spacer-side'}${edge}`} />
      </>
    )
  }

  return (
    <section className={`about-icons-section${visible ? ' is-visible' : ''}`} ref={sectionRef}>
      <h2 className="about-icons-title">
        {TITLE_WORDS.map((word, i) => (
          <Fragment key={i}>
            <span className="word-mask">
              <span
                className="word-inner"
                style={{ transitionDelay: `${i * 0.1}s` }}
              >
                {word}
              </span>
            </span>
            {i < TITLE_WORDS.length - 1 && ' '}
          </Fragment>
        ))}
      </h2>
      {/* Desktop: rows of up to COLS icons; a short last row is centred by
          half-column pads (a brick lattice) instead of leaving an empty
          cell — client, 3.12.2026. The grid has 2×COLS half-columns between
          two side columns, each icon spans two. Every cell carries its own
          dashed edges (lat-b/-l/-r), so the vertical lines follow each row;
          the spacer rows above and below continue the first/last row's
          lines outward. */}
      <div className="about-icons-grid" ref={gridRef}>
        {desktopRows.map((row, ri) => {
          const first = ri === 0
          const last = ri === desktopRows.length - 1
          return (
            <Fragment key={`row-${ri}`}>
              {first && latticeRow(row, 'top')}
              {latticeRow(row, 'content')}
              {last && latticeRow(row, 'bottom')}
            </Fragment>
          )
        })}
      </div>

      {/* Mobile twin: the same spacer-grid lattice at two columns (see
          .lattice-m in styles.css). CSS shows exactly one grid per
          breakpoint, so SSR and client always agree. */}
      <div className="lattice-m">
        {Array.from({ length: 4 }).map((_, i) => (
          <div className="lattice-m-spacer-row" key={`m-top-${i}`} />
        ))}

        {mobileRows.map((row, ri) => (
          <Fragment key={`m-row-${ri}`}>
            <div />
            {row.map((icon, ci) => (
              <div
                className="about-icon-item"
                key={icon ? icon.id : `m-empty-${ri}-${ci}`}
              >
                {icon ? (
                  <>
                    <img alt="" className="about-icon-img" src={mediaUrl(icon.icon)} />
                    <p className="about-icon-label">{icon.label}</p>
                  </>
                ) : (
                  <BrandMark />
                )}
              </div>
            ))}
            <div />
          </Fragment>
        ))}

        {Array.from({ length: 4 }).map((_, i) => (
          <div className="lattice-m-spacer-row" key={`m-bottom-${i}`} />
        ))}
      </div>
    </section>
  )
}
