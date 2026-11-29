// Design-stage data for the "מהתקשורת" page, taken from the client's Google Doc
// (29.11.2026). Once a direction is approved this moves into a Payload
// collection and this file goes away.
//
// Images from the articles may not be used (copyright) — each item shows its
// outlet's logo only. Every item links out to the source in a new tab.

export type PressOutlet = {
  name: string
  /** Full-colour logo, for light surfaces */
  logo: string
  /** Logo whose dark parts become white under the `.press-logo--mono` filter */
  logoMono: string
  /** Visual weight: wide wordmarks render shorter than square marks */
  shape: 'wide' | 'square'
}

export const OUTLETS = {
  calcalist: {
    name: 'כלכליסט',
    logo: '/press-logos/calcalist.svg',
    logoMono: '/press-logos/calcalist-mono.svg',
    shape: 'wide',
  },
  globes: {
    name: 'גלובס',
    logo: '/press-logos/globes.svg',
    logoMono: '/press-logos/globes.svg',
    shape: 'wide',
  },
  icar: {
    name: 'ICAR',
    logo: '/press-logos/icar.svg',
    logoMono: '/press-logos/icar.svg',
    shape: 'wide',
  },
  israelHayom: {
    name: 'ישראל היום',
    logo: '/press-logos/israel-hayom.svg',
    logoMono: '/press-logos/israel-hayom-mono.svg',
    shape: 'wide',
  },
  ice: { name: 'ICE', logo: '/press-logos/ice.png', logoMono: '/press-logos/ice.png', shape: 'square' },
  kan11: { name: 'כאן 11', logo: '/press-logos/kan11.png', logoMono: '/press-logos/kan11.png', shape: 'wide' },
} satisfies Record<string, PressOutlet>

export type PressType = 'article' | 'interview' | 'tv'

export const TYPE_LABELS: Record<PressType, string> = {
  article: 'כתבה',
  interview: 'ראיון',
  tv: 'טלוויזיה',
}

export type PressItem = {
  title: string
  outlet: keyof typeof OUTLETS
  /** ISO date, from the article's own published-time metadata */
  date: string
  type: PressType
  url: string
  featured?: boolean
}

const ITEMS: PressItem[] = [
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

/** Newest first */
export const PRESS_ITEMS = [...ITEMS].sort((a, b) => b.date.localeCompare(a.date))

const dateFormat = new Intl.DateTimeFormat('he-IL', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'Asia/Jerusalem',
})

export function formatPressDate(iso: string) {
  return dateFormat.format(new Date(`${iso}T12:00:00Z`))
}
