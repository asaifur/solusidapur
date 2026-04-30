import type { CollectionConfig } from 'payload';
import { lexicalEditor } from '@payloadcms/richtext-lexical';

export const Services: CollectionConfig = {
  slug: 'services',
  access: { read: () => true },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'category', 'order', '_status'] },
  versions: { drafts: true },
  fields: [
    { name: 'slug', type: 'text', required: true, unique: true, index: true },
    {
      name: 'category',
      type: 'select',
      required: true,
      options: [
        { label: 'Pillar', value: 'pillar' },
        { label: 'Cooking', value: 'cooking' },
        { label: 'Working', value: 'working' },
        { label: 'Washing', value: 'washing' },
        { label: 'Baking', value: 'baking' },
        { label: 'Bar / Display', value: 'bar-display' },
        { label: 'Gas Installation', value: 'instalasi-gas' },
        { label: 'Fresh Air', value: 'fresh-air' },
        { label: 'Ducting', value: 'ducting' }
      ]
    },
    { name: 'order', type: 'number', defaultValue: 0 },
    { name: 'title', type: 'text', localized: true, required: true },
    { name: 'eyebrow', type: 'text', localized: true },
    { name: 'blurb', type: 'textarea', localized: true },
    { name: 'description', type: 'textarea', localized: true },
    { name: 'heroImage', type: 'upload', relationTo: 'media' },
    {
      name: 'gallery',
      type: 'array',
      fields: [
        { name: 'image', type: 'upload', relationTo: 'media', required: true },
        { name: 'caption', type: 'text', localized: true }
      ]
    },
    {
      name: 'specs',
      type: 'array',
      localized: true,
      fields: [
        { name: 'k', type: 'text', required: true },
        { name: 'v', type: 'text', required: true }
      ]
    },
    {
      name: 'items',
      type: 'array',
      localized: true,
      fields: [{ name: 'item', type: 'text', required: true }]
    },
    { name: 'body', type: 'richText', localized: true, editor: lexicalEditor() },
    { name: 'seoTitle', type: 'text', localized: true },
    { name: 'seoDescription', type: 'textarea', localized: true }
  ]
};
