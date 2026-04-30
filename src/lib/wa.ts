import site from '../content/site.json' with { type: 'json' };

/**
 * Build a WhatsApp deeplink with a prefilled message.
 * Uses the international wa.me format which works across mobile + desktop.
 */
export function buildWA(message?: string, phone: string = site.whatsappRaw): string {
  const base = `https://wa.me/${phone}`;
  if (!message) return base;
  return `${base}?text=${encodeURIComponent(message)}`;
}

/**
 * Section-aware message templates. Pass minimal vars; the template provides shape.
 */
export const waMessages = {
  generic: () =>
    `Halo Solusi Dapur Restoran, saya ingin bertanya seputar layanan dapur komersial.`,

  hero: () =>
    `Halo Solusi Dapur Restoran, saya ingin diskusikan rencana dapur saya. Mohon info lebih lanjut.`,

  pillar: (pillar: string) =>
    `Halo Solusi Dapur Restoran, saya tertarik dengan layanan ${pillar}. Mohon info lebih lanjut.`,

  category: (category: string) =>
    `Halo Solusi Dapur Restoran, saya tertarik dengan kategori ${category}. Mohon kirim katalog & estimasi.`,

  product: (product: string) =>
    `Halo Solusi Dapur Restoran, saya ingin tanya tentang ${product}. Mohon info ukuran, material, dan harga.`,

  consultation: () =>
    `Halo Solusi Dapur Restoran, saya ingin konsultasi gratis & desain 3D layout dapur.`,

  contactForm: (params: { name?: string; topic?: string; brief?: string }) => {
    const lines = [
      `Halo Solusi Dapur Restoran,`,
      params.name ? `Nama: ${params.name}` : null,
      params.topic ? `Topik: ${params.topic}` : null,
      params.brief ? `Brief:\n${params.brief}` : null,
      ``,
      `Mohon balasannya, terima kasih.`,
    ].filter(Boolean);
    return lines.join('\n');
  },
} as const;

export type WAMessageBuilder = keyof typeof waMessages;
