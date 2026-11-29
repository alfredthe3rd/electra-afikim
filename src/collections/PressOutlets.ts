import type { CollectionConfig } from 'payload'

// The media outlets an item on "מהתקשורת" comes from. Kept apart from the items
// so a new article from a known outlet needs no logo upload.
export const PressOutlets: CollectionConfig = {
  slug: 'press-outlets',
  labels: {
    singular: 'כלי תקשורת',
    plural: 'כלי תקשורת',
  },
  admin: {
    group: 'מהתקשורת',
    useAsTitle: 'name',
    defaultColumns: ['name', 'logo'],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      label: 'שם',
    },
    {
      name: 'logo',
      type: 'upload',
      relationTo: 'media',
      required: true,
      label: 'לוגו',
      filterOptions: { mimeType: { contains: 'image' } },
      admin: {
        description:
          'לוגו על רקע שקוף, SVG או PNG. באתר הוא נצבע בצבע אחד: לבן על הרקע הכהה וכהה על הירוק. לוגו שהאותיות בו חלולות בתוך משטח צבעוני ייראה כמלבן אחיד, לכן מעלים גרסה של האותיות בלבד.',
      },
    },
    {
      name: 'shape',
      type: 'select',
      required: true,
      defaultValue: 'wide',
      label: 'צורת הלוגו',
      options: [
        { label: 'רחב (שם כתוב)', value: 'wide' },
        { label: 'ריבועי (סמל)', value: 'square' },
      ],
      admin: {
        description: 'לוגו ריבועי מוצג מעט גבוה יותר, כדי שייראה באותו גודל כמו לוגו רחב.',
      },
    },
  ],
}
