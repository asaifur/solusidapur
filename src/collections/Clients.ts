import type { CollectionConfig } from 'payload';

export const Clients: CollectionConfig = {
  slug: 'clients',
  access: { read: () => true },
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'order'] },
  fields: [
    { name: 'slug', type: 'text', required: true, unique: true, index: true },
    { name: 'name', type: 'text', required: true },
    { name: 'logo', type: 'upload', relationTo: 'media' },
    { name: 'order', type: 'number', defaultValue: 0 },
    { name: 'blurb', type: 'textarea', localized: true },
    { name: 'caseStudyUrl', type: 'text' }
  ]
};
