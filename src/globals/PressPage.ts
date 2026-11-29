import type { GlobalConfig } from 'payload'

import { VERSIONS } from './shared'
import { text } from './fields'

// The texts around the items on /press; the items themselves are in "פריטים".
export const PressPage: GlobalConfig = {
  slug: 'press-page',
  label: 'עמוד מהתקשורת',
  admin: { group: 'מהתקשורת' },
  versions: VERSIONS,
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          name: 'page',
          label: 'תוכן העמוד',
          fields: [
            { ...text('title', 'כותרת'), defaultValue: 'מהתקשורת' },
            {
              ...text('featuredCta', 'טקסט הכפתור בפריט המוביל'),
              defaultValue: 'לכתבה המלאה',
            },
          ],
        },
      ],
    },
  ],
}
