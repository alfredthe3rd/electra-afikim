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
    description: 'הפריטים מוצגים מהחדש לישן. כל פריט צריך קישור לכתבה, או תמונה כשאין קישור.',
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
      label: 'תאריך פרסום',
      admin: {
        date: { pickerAppearance: 'dayOnly', displayFormat: 'dd/MM/yyyy' },
        description: 'קובע את מקום הפריט ברשימה. אם התאריך לא ידוע, משאירים ריק: הפריט יוצג בסוף הרשימה, בלי תאריך.',
      },
    },
    {
      name: 'url',
      type: 'text',
      label: 'קישור לכתבה',
      admin: {
        description:
          'כתובת מלאה שמתחילה ב-https://. נפתח בכרטיסייה חדשה. אם אין קישור, חובה להעלות תמונה.',
      },
      validate: (value: string | null | undefined, { siblingData }: { siblingData: { image?: unknown } }) => {
        if (!value) return siblingData?.image ? true : 'יש להזין קישור או להעלות תמונה'
        return /^https?:\/\/\S+$/.test(value) || 'יש להזין כתובת מלאה שמתחילה ב-https://'
      },
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      label: 'תמונה',
      filterOptions: { mimeType: { contains: 'image' } },
      admin: {
        description:
          'לפריט בלי קישור, למשל צילום מסך מראיון בטלוויזיה: מוצגת בפריט ונפתחת בגדול בלחיצה. בפריט המוביל התמונה מוצגת בבאנר לצד הטקסט. לא מעלים תמונות מכתבות בלי אישור, הזכויות עליהן של כלי התקשורת.',
      },
    },
    {
      name: 'featured',
      type: 'checkbox',
      label: 'פריט מוביל',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description:
          'נעוץ בגדול בראש העמוד, בלי קשר לתאריך. אם מסומנים כמה פריטים, יוצג החדש מביניהם. אם אף פריט לא מסומן, יוצג החדש ביותר.',
      },
    },
  ],
}
