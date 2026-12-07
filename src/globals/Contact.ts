import type { GlobalConfig } from 'payload'

import { GROUP, VERSIONS } from './shared'
import { LINES_HINT, optionalText, text, textarea, video } from './fields'

export const Contact: GlobalConfig = {
  slug: 'contact',
  label: 'צור קשר',
  admin: { group: GROUP },
  versions: VERSIONS,
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          name: 'page',
          label: 'תוכן העמוד',
          description: 'הטלפון והכתובת נערכים ב"הגדרות כלליות".',
          fields: [
            video('video', 'סרטון רקע'),
            text('title', 'כותרת'),
            textarea('subtitle', 'כותרת משנה', LINES_HINT),
          ],
        },
        {
          name: 'form',
          label: 'טופס',
          fields: [
            text('namePlaceholder', 'שדה שם'),
            text('phonePlaceholder', 'שדה טלפון'),
            text('emailPlaceholder', 'שדה דוא"ל'),
            text('messagePlaceholder', 'שדה הודעה'),
            text('submitLabel', 'כפתור שליחה'),
            text('sendingLabel', 'טקסט בזמן שליחה'),
            text('sentLabel', 'טקסט אחרי שליחה'),
          ],
        },
        {
          // Client, 7.12.2026: a way into the drivers/inspectors recruitment
          // campaign from the contact page. Hidden until the link is filled in.
          name: 'jobs',
          label: 'דרושים',
          description: 'כרטיס מתחת לפרטי ההתקשרות שמוביל לקמפיין הגיוס. מוצג באתר רק כשיש קישור.',
          fields: [
            { ...optionalText('title', 'כותרת'), defaultValue: 'דרושים נהגים/ות ומבקרים/ות' },
            { ...optionalText('ctaLabel', 'טקסט הכפתור'), defaultValue: 'להגשת מועמדות' },
            {
              name: 'url',
              type: 'text',
              label: 'קישור לקמפיין',
              admin: {
                description:
                  'כתובת מלאה שמתחילה ב-https://. נפתח בכרטיסייה חדשה. כל עוד השדה ריק הכרטיס מוסתר.',
              },
              validate: (value: string | null | undefined) =>
                !value || /^https?:\/\/\S+$/.test(value) || 'יש להזין כתובת מלאה שמתחילה ב-https://',
            },
          ],
        },
      ],
    },
  ],
}
