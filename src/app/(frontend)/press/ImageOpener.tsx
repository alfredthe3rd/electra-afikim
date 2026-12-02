'use client'

import { type ReactNode, useRef } from 'react'

// A press item with no link but an image (a TV interview screenshot): the item
// itself is a button that opens the image large in a native modal dialog —
// Esc, the close button or a click on the backdrop close it.
export function ImageOpener({
  alt,
  children,
  className,
  label,
  src,
}: {
  alt: string
  children: ReactNode
  className: string
  label: string
  src: string
}) {
  const dialog = useRef<HTMLDialogElement>(null)

  return (
    <>
      <button
        aria-haspopup="dialog"
        aria-label={label}
        className={className}
        onClick={() => dialog.current?.showModal()}
        type="button"
      >
        {children}
      </button>
      <dialog
        aria-label={alt}
        className="press-lightbox"
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close()
        }}
        ref={dialog}
      >
        <button
          aria-label="סגירה"
          className="press-lightbox-close"
          onClick={() => dialog.current?.close()}
          type="button"
        >
          <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">
            <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeLinecap="round" strokeWidth="2" />
          </svg>
        </button>
        <img alt={alt} src={src} />
      </dialog>
    </>
  )
}
