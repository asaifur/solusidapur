import type { GlobalConfig } from 'payload';

export const SiteConfig: GlobalConfig = {
  slug: 'site',
  access: { read: () => true },
  fields: [
    { name: 'whatsappNumber', type: 'text', label: 'WhatsApp number (international format)' },
    { name: 'address', type: 'textarea', localized: true },
    { name: 'tagline', type: 'text', localized: true },
    {
      name: 'socials',
      type: 'array',
      fields: [
        {
          name: 'platform',
          type: 'select',
          options: [
            { label: 'Instagram', value: 'instagram' },
            { label: 'Facebook', value: 'facebook' },
            { label: 'TikTok', value: 'tiktok' },
            { label: 'YouTube', value: 'youtube' },
            { label: 'LinkedIn', value: 'linkedin' }
          ]
        },
        { name: 'url', type: 'text', required: true }
      ]
    },
    { name: 'seoTitleSuffix', type: 'text', localized: true },
    { name: 'seoDefaultDescription', type: 'textarea', localized: true }
  ]
};
