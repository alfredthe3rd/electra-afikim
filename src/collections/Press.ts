import type { CollectionConfig } from 'payload'

// Items on "מהתקשורת" (/press). Each one links out to the source in a new tab —
// there is no page per item. Article images may not be used (copyright), so an
// item shows its outlet's logo only.
export const Press: CollectionConfig = {
  slug: 'press',
  labels: {
    singular: 'פריט',
    plural: 'פריטים',
  },
  defaultSort: '-date',
  admin: {
    group: 'מהתקשורת',
    useAsTitle: 'title',
    defaultColumns: ['title', 'outlet', 'date', 'featured'],
    description: 'הפריטים מוצגים מהחדש לישן. פריט ללא קישור לא מעלים.',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      label: 'כותרת',
    },
    {
      type: 'row',
      fields: [
        {
          name: 'outlet',
          type: 'relationship',
          relationTo: 'press-outlets',
          required: true,
          label: 'כלי תקשורת',
          admin: { width: '50%' },
        },
        {
          name: 'type',
          type: 'select',
          required: true,
          defaultValue: 'article',
          label: 'סוג',
          options: [
            { label: 'כתבה', value: 'article' },
            { label: 'ראיון', value: 'interview' },
            { label: 'טלוויזיה', value: 'tv' },
          ],
          admin: { width: '50%' },
        },
      ],
    },
    {
      name: 'date',
      type: 'date',
      required: true,
      label: 'תאריך פרסום',
      admin: {
        date: { pickerAppearance: 'dayOnly', displayFormat: 'dd/MM/yyyy' },
      },
    },
    {
      name: 'url',
      type: 'text',
      required: true,
      label: 'קישור לכתבה',
      admin: { description: 'כתובת מלאה שמתחילה ב-https://. נפתח בכרטיסייה חדשה.' },
      validate: (value: string | null | undefined) =>
        /^https?:\/\/\S+$/.test(value ?? '') || 'יש להזין כתובת מלאה שמתחילה ב-https://',
    },
    {
      name: 'featured',
      type: 'checkbox',
      label: 'פריט מוביל',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description:
          'מוצג בגדול בראש העמוד. אם מסומנים כמה פריטים, יוצג החדש מביניהם. אם אף פריט לא מסומן, יוצג החדש ביותר.',
      },
    },
  ],
}
