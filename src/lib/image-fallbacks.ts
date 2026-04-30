/**
 * Slug → local image path fallbacks.
 *
 * The Astro reference site (still served from Vercel) ships these specific
 * photos for each pillar / category card; the Next.js port pulls images
 * from Payload, but the seeded Payload DB doesn't have heroImage populated
 * for every doc yet. When that's missing we fall back to the locally
 * fetched WordPress source so cards never render image-less.
 *
 * Source: scripts/fetch-assets.mjs ASSETS catalog. Files live in
 * public/images/source/ after `npm run fetch-assets`.
 */

const IMG = (file: string) => `/images/source/${file}`;

/** Pillar slug → photo. Keys match the Payload services collection slugs. */
export const PILLAR_PHOTOS: Record<string, string> = {
  'pillar-fabrikasi': IMG('pillar-fabrikasi-Stove_4_burner_fryer_griddle__charcoal_grill.jpg'),
  'pillar-ducting':   IMG('pillar-ducting-IMG-20211219-WA0021.jpg'),
  'pillar-gas':       IMG('pillar-gas-Central_gas__bypass_4-1024x768.jpg'),
};

/** Category slug → cover photo. Keys match the Payload services collection slugs. */
export const CATEGORY_PHOTOS: Record<string, string> = {
  'cooking-equipment': IMG('cat-cooking-Stove_6_burner_3.jpg'),
  'working-equipment': IMG('cat-working-Work_table_with_2_undershelf__double_overshelf.jpg'),
  'washing-equipment': IMG('cat-washing-Double-Sink_solusi_dapur_restoran.jpg'),
  'baking-equipment':  IMG('cat-baking-Deck_oven_sinmag.jpg'),
  'bar-display':       IMG('cat-bar-Cocktail_station_1-scaled.jpeg'),
  'instalasi-gas':     IMG('cat-gas-Panel_alarm.jpg'),
  'fresh-air':         IMG('cat-fresh-air-Kitchen_area_11.jpg'),
  'ducting':           IMG('cat-ducting-IMG-20211219-WA0022.jpg'),
};

/** Client slug → logo path. */
export const CLIENT_LOGOS: Record<string, string> = {
  'puput': IMG('client-puput-puput.jpg'),
};

/** Default hero image used by the home page when no override is provided. */
export const HERO_DEFAULT = IMG('hero-kitchen-7-Kitchen_area_7.jpg');

/** Catch-all helper — returns a fallback for the given slug or undefined. */
export function pillarPhoto(slug: string | undefined): string | undefined {
  return slug ? PILLAR_PHOTOS[slug] : undefined;
}

export function categoryPhoto(slug: string | undefined): string | undefined {
  return slug ? CATEGORY_PHOTOS[slug] : undefined;
}

export function clientLogo(slug: string | undefined): string | undefined {
  return slug ? CLIENT_LOGOS[slug] : undefined;
}

/**
 * Slug → blueprint kind for the technical line drawing shown on the resting
 * face of each model card. Mapping mirrors the Astro `src/content/services/*.md`
 * frontmatter `blueprintKey:` exactly.
 */
const PILLAR_BLUEPRINTS: Record<string, string> = {
  'pillar-fabrikasi': 'workTable',
  'pillar-ducting':   'hood',
  'pillar-gas':       'gas',
};

const CATEGORY_BLUEPRINTS: Record<string, string> = {
  'cooking-equipment': 'stove',
  'working-equipment': 'workTable',
  'washing-equipment': 'sink',
  'baking-equipment':  'oven',
  'bar-display':       'bar',
  'instalasi-gas':     'gas',
  'fresh-air':         'freshAir',
  'ducting':           'duct',
};

export function pillarBlueprint(slug: string | undefined): string | undefined {
  return slug ? PILLAR_BLUEPRINTS[slug] : undefined;
}

export function categoryBlueprint(slug: string | undefined): string | undefined {
  return slug ? CATEGORY_BLUEPRINTS[slug] : undefined;
}

/**
 * Default client roster matching the deployed Astro reference.
 * Used when the Payload `clients` collection has fewer than 8 entries so the
 * marquee track has enough width to scroll seamlessly.
 */
export const CLIENT_FALLBACK_NAMES: ReadonlyArray<string> = [
  'Puput',
  'Pagi Sore',
  'Don',
  'Altamuq',
  'Hafiz',
  'Mendoan',
  'Nusantara',
  'Sky',
];

/**
 * Per-pillar gallery image lists mirroring the Astro `pillarGallery` map
 * from the now-deleted `src/lib/images.ts`. Order matches the deployed
 * reference (captured by inspecting the live Astro site).
 */
const PILLAR_GALLERIES: Record<string, ReadonlyArray<string>> = {
  'pillar-fabrikasi': [
    IMG('cook-kwali-single-Single-kwali-range-n-stock-pot.jpg'),
    IMG('cook-grill-Grill_arang_with_burner_1.jpg'),
    IMG('cook-charcoal-grill-Gas_charcoal_grill_3.jpg'),
    IMG('cook-stock-pot-Stock_pot_6.jpg'),
  ],
  'pillar-ducting': [
    IMG('field-3-IMG-20200628-WA0067.jpg'),
    IMG('kitchen-area-5-Kitchen_area_5.jpg'),
    IMG('kitchen-design-Kitchen_desain.jpg'),
  ],
  'pillar-gas': [
    IMG('pillar-gas-Central_gas__bypass_4-1024x768.jpg'),
    IMG('gas-panel-bypass-Panel_alarm__bypass.jpg'),
    IMG('gas-panel-2-Panel_alarm_2.jpg'),
  ],
};

/**
 * Per-category gallery image lists mirroring the Astro `categoryGallery` map
 * from the now-deleted `src/lib/images.ts`. Order matches the deployed
 * reference (each gallery captured by inspecting the live Astro site).
 */
const CATEGORY_GALLERIES: Record<string, ReadonlyArray<string>> = {
  'cooking-equipment': [
    IMG('cook-stove-table-Stove_table_with_gas_header_1-1024x768.jpg'),
    IMG('cook-stove-table-2-Stove_table_with_gas_header_2-1024x768-1160x665.jpg'),
    IMG('cook-kwali-double-Double_kwali_range_blower.jpg'),
    IMG('cook-kwali-large-Single_kwali_range_Large.jpg'),
    IMG('cook-fryer-kwali-Fryer__double_kwali_range.jpg'),
    IMG('cook-kwali-single-Single-kwali-range-n-stock-pot.jpg'),
    IMG('cook-grill-Grill_arang_with_burner_1.jpg'),
    IMG('cook-grill-basket-Grill_arang_with_basket.jpg'),
    IMG('cook-griddle-Gas_griddle_1.jpg'),
    IMG('cook-kwali-stainless-Single_sink_2_solusi_dapur_restoran.jpg'),
    IMG('cook-kwali-stainless-2-76845e3f-d4e6-409b-884c-14cccc82de7a.jpg'),
    IMG('cook-stockpot-backsplash-6085cbbb-bec8-4836-a606-6eede9f2750d.jpg'),
  ],
  'working-equipment': [
    IMG('work-corner-table-Work_table__corner_table.jpg'),
    IMG('work-table-undershelf-Work_table_with_undershelf_2.jpg'),
    IMG('work-table-2-undershelf-Work_table_with_2_undershelf.jpg'),
    IMG('work-prep-double-over-Preparation_table_with_undershelf__double_over_shelf.jpg'),
    IMG('work-prep-with-sink-Preparation_table_with_sink__undershelf_2.jpg'),
    IMG('work-trolley-Trolley_3_rack_1.jpg'),
  ],
  'washing-equipment': [
    IMG('wash-area-washing-area.jpg'),
    IMG('wash-double-gutter-Double_sink__gutter_solusi_dapur_restoran.jpg'),
    IMG('wash-double-sink-2-cf81d2c0-9f80-4fd9-9727-599af6702152.jpg'),
    IMG('wash-single-Single_sink__solid_wall_shelf.jpg'),
    IMG('wash-double-cabinet-Double_Sink_w_cabinet_cover_solusi_dapur_restoran.jpg'),
  ],
  'baking-equipment': [
    IMG('bake-deck-oven-2-Deck_oven_sinmag_2.jpg'),
    IMG('bake-oven-unit-IMG-20200821-WA0041.jpg'),
    IMG('bake-gas-deck-oven-IMG-20200725-WA0027.jpg'),
    IMG('bake-dish-trolley-Trolley_3_rack_7.jpg'),
    IMG('bake-gastronorm-trolley-Gastronorm-Trolley-Round-Corner-TJ-GTR-470-1.jpg'),
    IMG('bake-proofer-36-Tray-Proofer.jpg'),
    IMG('bake-convection-gas-oven-17-7844345.jpg'),
  ],
  'bar-display': [
    IMG('bar-chiller-Under_counter_chiller_brace.jpg'),
    IMG('bar-bain-marie-Bain_marie_pan.jpg'),
    IMG('bar-tray-IMG-20200821-WA0005.jpg'),
  ],
  'instalasi-gas': [
    IMG('gas-central-bypass-Central_gas__bypass_4-1024x768.jpg'),
    IMG('gas-panel-bypass-Panel_alarm__bypass.jpg'),
    IMG('gas-panel-2-Panel_alarm_2.jpg'),
    IMG('field-1-IMG-20210204-WA0048.jpg'),
    IMG('gas-pipe-routing-IMG-20210204-WA0046.jpg'),
    IMG('field-2-IMG-20200818-WA0020.jpg'),
    IMG('field-3-IMG-20200628-WA0067.jpg'),
    IMG('gas-install-IMG-20200628-WA0049.jpg'),
  ],
  'fresh-air': [
    IMG('kitchen-area-16-Kitchen_area_16.jpg'),
    IMG('kitchen-area-3-Kitchen_area_3.jpg'),
  ],
  'ducting': [
    IMG('field-1-IMG-20210204-WA0048.jpg'),
    IMG('field-2-IMG-20200818-WA0020.jpg'),
  ],
};

export function categoryGallery(slug: string | undefined): ReadonlyArray<string> {
  return slug ? (CATEGORY_GALLERIES[slug] ?? []) : [];
}

export function pillarGallery(slug: string | undefined): ReadonlyArray<string> {
  return slug ? (PILLAR_GALLERIES[slug] ?? []) : [];
}

export function serviceGallery(slug: string | undefined, isPillar: boolean): ReadonlyArray<string> {
  return isPillar ? pillarGallery(slug) : categoryGallery(slug);
}

/** Default cover used by the article index + article detail when missing. */
export const ARTICLE_DEFAULT_COVER = IMG('article-mbg-mbg.jpg');
