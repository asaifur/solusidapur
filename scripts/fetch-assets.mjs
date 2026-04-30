/**
 * One-shot fetcher for source images from solusidapurrestoran.com.
 * Downloads to public/images/source/ and writes a manifest.
 *
 * Usage: node scripts/fetch-assets.mjs
 */
import { mkdir, writeFile, access, constants } from 'node:fs/promises';
import { dirname, join, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const OUT_DIR = join(ROOT, 'public', 'images', 'source');
const MANIFEST = join(ROOT, 'src', 'content', 'image-manifest.json');

const BASE = 'https://www.solusidapurrestoran.com/wp-content/uploads/';

/**
 * Curated catalog — strategic image choices per use case.
 * key: stable handle used in code; url: absolute source; alt: a11y text.
 */
const ASSETS = [
  // === Brand ===
  { key: 'logo', url: `${BASE}2026/01/cropped-Image-logo-2.jpg`, alt: 'Solusi Dapur Restoran logo' },

  // === Hero candidates ===
  { key: 'hero-kitchen-7', url: `${BASE}2026/01/Kitchen_area_7.jpg`, alt: 'Dapur komersial yang difabrikasi Solusi Dapur Restoran' },
  { key: 'hero-kitchen-15', url: `${BASE}2026/01/Kitchen_area_15.jpg`, alt: 'Dapur komersial dengan hood exhaust' },
  { key: 'hero-design-1', url: `${BASE}2026/01/2-2-600x650.jpg`, alt: 'Detail fabrikasi stainless' },
  { key: 'hero-workshop', url: `${BASE}2026/01/Work_shop_2.jpg`, alt: 'Workshop fabrikasi di Depok' },

  // === Pillar photos (3) ===
  { key: 'pillar-fabrikasi', url: `${BASE}2026/01/Stove_4_burner_fryer_griddle__charcoal_grill.jpg`, alt: 'Fabrikasi peralatan masak custom: stove + fryer + griddle + grill' },
  { key: 'pillar-ducting', url: `${BASE}2026/01/IMG-20211219-WA0021.jpg`, alt: 'Instalasi ducting dan exhaust hood' },
  { key: 'pillar-gas', url: `${BASE}2026/01/Central_gas__bypass_4-1024x768.jpg`, alt: 'Instalasi gas komersial dengan central + bypass' },

  // === Category photos (8) ===
  { key: 'cat-cooking', url: `${BASE}2026/01/Stove_6_burner_3.jpg`, alt: 'Cooking equipment — stove 6 burner' },
  { key: 'cat-working', url: `${BASE}2026/01/Work_table_with_2_undershelf__double_overshelf.jpg`, alt: 'Working equipment — work table dengan 2 undershelf dan double overshelf' },
  { key: 'cat-washing', url: `${BASE}2026/01/Double-Sink_solusi_dapur_restoran.jpg`, alt: 'Washing equipment — double sink stainless' },
  { key: 'cat-baking', url: `${BASE}2026/01/Deck_oven_sinmag.jpg`, alt: 'Baking equipment — deck oven Sinmag' },
  { key: 'cat-bar', url: `${BASE}2026/01/Cocktail_station_1-scaled.jpeg`, alt: 'Bar equipment — cocktail station custom' },
  { key: 'cat-gas', url: `${BASE}2026/01/Panel_alarm.jpg`, alt: 'Instalasi gas — panel alarm + safety' },
  { key: 'cat-fresh-air', url: `${BASE}2026/01/Kitchen_area_11.jpg`, alt: 'Fresh air system terintegrasi dengan dapur' },
  { key: 'cat-ducting', url: `${BASE}2026/01/IMG-20211219-WA0022.jpg`, alt: 'Ducting galvanil dan stainless' },

  // === Working — gallery extras ===
  { key: 'work-corner-table', url: `${BASE}2026/01/Work_table__corner_table.jpg`, alt: 'Corner table custom' },
  { key: 'work-prep-double-over', url: `${BASE}2026/01/Preparation_table_with_undershelf__double_over_shelf.jpg`, alt: 'Preparation table dengan undershelf dan double over shelf' },
  { key: 'work-prep-with-sink', url: `${BASE}2026/01/Preparation_table_with_sink__undershelf_2.jpg`, alt: 'Preparation table dengan sink dan undershelf' },
  { key: 'work-trolley', url: `${BASE}2026/01/Trolley_3_rack_1.jpg`, alt: 'Trolley 3 rack stainless' },

  // === Cooking — gallery extras ===
  { key: 'cook-stove-table', url: `${BASE}2026/01/Stove_table_with_gas_header_1-1024x768.jpg`, alt: 'Stove table dengan gas header' },
  { key: 'cook-kwali-double', url: `${BASE}2026/01/Double_kwali_range_blower.jpg`, alt: 'Double kwali range dengan blower' },
  { key: 'cook-kwali-single', url: `${BASE}2026/01/Single-kwali-range-n-stock-pot.jpg`, alt: 'Single kwali range + stock pot' },
  { key: 'cook-noodle', url: `${BASE}2026/01/Noodle_boiler_6_hole_with_pasta_5.jpg`, alt: 'Noodle boiler 6 hole + pasta cooker' },
  { key: 'cook-grill', url: `${BASE}2026/01/Grill_arang_with_burner_1.jpg`, alt: 'Grill arang dengan burner' },
  { key: 'cook-griddle', url: `${BASE}2026/01/Gas_griddle_1.jpg`, alt: 'Gas griddle' },
  { key: 'cook-stock-pot', url: `${BASE}2026/01/Stock_pot_6.jpg`, alt: 'Stock pot stainless' },
  { key: 'cook-charcoal-grill', url: `${BASE}2026/01/Gas_charcoal_grill_3.jpg`, alt: 'Gas charcoal grill' },

  // === Washing — gallery extras ===
  { key: 'wash-area', url: `${BASE}2026/01/washing-area.jpg`, alt: 'Area washing — dish room' },
  { key: 'wash-double-gutter', url: `${BASE}2026/01/Double_sink__gutter_solusi_dapur_restoran.jpg`, alt: 'Double sink dengan gutter' },
  { key: 'wash-double-cabinet', url: `${BASE}2026/01/Double_Sink_w_cabinet_cover_solusi_dapur_restoran.jpg`, alt: 'Double sink dengan cabinet cover' },
  { key: 'wash-single', url: `${BASE}2026/01/Single_sink__solid_wall_shelf.jpg`, alt: 'Single sink dengan solid wall shelf' },

  // === Baking — gallery extras ===
  { key: 'bake-deck-oven-2', url: `${BASE}2026/01/Deck_oven_sinmag_2.jpg`, alt: 'Deck oven Sinmag — varian 2' },
  { key: 'bake-proofer', url: `${BASE}2026/02/36-Tray-Proofer.jpg`, alt: 'Proofer 36 tray' },

  // === Bar/Display extras ===
  { key: 'bar-chiller', url: `${BASE}2026/01/Under_counter_chiller_brace.jpg`, alt: 'Under counter chiller dengan brace' },
  { key: 'bar-bain-marie', url: `${BASE}2026/01/Bain_marie_pan.jpg`, alt: 'Bain marie pan' },

  // === Gas extras ===
  { key: 'gas-central-bypass', url: `${BASE}2026/01/Central_gas__bypass_4-1024x768.jpg`, alt: 'Central gas dengan bypass' },
  { key: 'gas-panel-bypass', url: `${BASE}2026/01/Panel_alarm__bypass.jpg`, alt: 'Panel alarm + bypass' },
  { key: 'gas-panel-2', url: `${BASE}2026/01/Panel_alarm_2.jpg`, alt: 'Panel alarm — varian' },

  // === Workshop / Field photos ===
  { key: 'field-1', url: `${BASE}2026/01/IMG-20210204-WA0048.jpg`, alt: 'Lapangan: instalasi di lokasi klien' },
  { key: 'field-2', url: `${BASE}2026/01/IMG-20200818-WA0020.jpg`, alt: 'Lapangan: dapur produksi' },
  { key: 'field-3', url: `${BASE}2026/01/IMG-20200628-WA0067.jpg`, alt: 'Lapangan: kitchen setup lengkap' },
  { key: 'kitchen-area-3', url: `${BASE}2026/01/Kitchen_area_3.jpg`, alt: 'Kitchen area — dapur restoran' },
  { key: 'kitchen-area-5', url: `${BASE}2026/01/Kitchen_area_5.jpg`, alt: 'Kitchen area — restaurant kitchen' },
  { key: 'kitchen-area-16', url: `${BASE}2026/01/Kitchen_area_16.jpg`, alt: 'Kitchen area — restaurant kitchen' },
  { key: 'kitchen-design', url: `${BASE}2026/01/Kitchen_desain.jpg`, alt: 'Desain layout dapur' },

  // === About page ===
  { key: 'about-half', url: `${BASE}2026/01/about-half-img1.jpg`, alt: 'Tentang kami — workshop' },
  { key: 'about-team', url: `${BASE}2026/01/about-img4.jpg`, alt: 'Tentang kami — tim' },

  // === Article cover candidates ===
  { key: 'article-mbg', url: `${BASE}2026/02/mbg.jpg`, alt: 'Program Makan Bergizi Gratis' },

  // === Legacy / clients ===
  { key: 'client-puput', url: `${BASE}2026/01/puput.jpg`, alt: 'Klien: Puput' },

  // === Cooking — extra samples from production category page ===
  { key: 'cook-stove-table-2', url: `${BASE}2026/01/Stove_table_with_gas_header_2-1024x768-1160x665.jpg`, alt: 'Stove table dengan gas header — varian 2' },
  { key: 'cook-kwali-large', url: `${BASE}2026/01/Single_kwali_range_Large.jpg`, alt: 'Kwali range stainless ukuran besar' },
  { key: 'cook-fryer-kwali', url: `${BASE}2026/01/Fryer__double_kwali_range.jpg`, alt: 'Fryer dengan double kwali range' },
  { key: 'cook-grill-basket', url: `${BASE}2026/01/Grill_arang_with_basket.jpg`, alt: 'Grill arang dengan basket' },
  { key: 'cook-kwali-stainless', url: `${BASE}2026/01/Single_sink_2_solusi_dapur_restoran.jpg`, alt: 'Big kwali range stainless' },
  { key: 'cook-kwali-stainless-2', url: `${BASE}2026/01/76845e3f-d4e6-409b-884c-14cccc82de7a.jpg`, alt: 'Kwali range stainless' },
  { key: 'cook-stockpot-backsplash', url: `${BASE}2026/01/6085cbbb-bec8-4836-a606-6eede9f2750d.jpg`, alt: 'Gas stock pot dengan backsplash' },

  // === Working — extra samples from production category page ===
  { key: 'work-table-undershelf', url: `${BASE}2026/01/Work_table_with_undershelf_2.jpg`, alt: 'Work table dengan undershelf' },
  { key: 'work-table-2-undershelf', url: `${BASE}2026/01/Work_table_with_2_undershelf.jpg`, alt: 'Work table dengan 2 undershelf' },

  // === Washing — extra samples from production category page ===
  { key: 'wash-double-sink-2', url: `${BASE}2026/01/cf81d2c0-9f80-4fd9-9727-599af6702152.jpg`, alt: 'Double sink stainless — varian' },

  // === Baking — extra samples from production category page ===
  { key: 'bake-oven-unit', url: `${BASE}2026/01/IMG-20200821-WA0041.jpg`, alt: 'Oven unit lengkap' },
  { key: 'bake-gas-deck-oven', url: `${BASE}2026/01/IMG-20200725-WA0027.jpg`, alt: 'Gas deck oven' },
  { key: 'bake-dish-trolley', url: `${BASE}2026/02/Trolley_3_rack_7.jpg`, alt: 'Dish trolley 3 rack' },
  { key: 'bake-gastronorm-trolley', url: `${BASE}2026/02/Gastronorm-Trolley-Round-Corner-TJ-GTR-470-1.jpg`, alt: 'Gastronorm trolley round corner' },
  { key: 'bake-convection-gas-oven', url: `${BASE}2026/02/17-7844345.jpg`, alt: 'Convection gas oven' },

  // === Bar/Display — extra samples from production category page ===
  { key: 'bar-tray', url: `${BASE}2026/02/IMG-20200821-WA0005.jpg`, alt: 'Tray display stainless' },

  // === Gas — extra samples from production category page ===
  { key: 'gas-pipe-routing', url: `${BASE}2026/01/IMG-20210204-WA0046.jpg`, alt: 'Routing pipa gas di lapangan' },
  { key: 'gas-install', url: `${BASE}2026/01/IMG-20200628-WA0049.jpg`, alt: 'Instalasi gas — foto lapangan' },
];

async function exists(p) {
  try {
    await access(p, constants.F_OK);
    return true;
  } catch {
    return false;
  }
}

function safeFilename(asset) {
  const remoteName = basename(new URL(asset.url).pathname);
  return `${asset.key}-${remoteName}`;
}

async function fetchOne(asset) {
  const filename = safeFilename(asset);
  const out = join(OUT_DIR, filename);
  const rel = `/images/source/${filename}`;

  if (await exists(out)) {
    console.log(`  · cached  ${asset.key.padEnd(24)} → ${rel}`);
    return { ...asset, file: filename, path: rel, status: 'cached' };
  }

  try {
    console.log(`  ↓ fetching ${asset.key.padEnd(24)} ← ${asset.url}`);
    const res = await fetch(asset.url, {
      headers: { 'user-agent': 'Mozilla/5.0 (compatible; SolusiDapurFetcher/1.0)' },
      redirect: 'follow',
    });
    if (!res.ok) {
      console.warn(`    ✗ HTTP ${res.status}`);
      return { ...asset, file: null, path: null, status: `http-${res.status}` };
    }
    const buf = Buffer.from(await res.arrayBuffer());
    await writeFile(out, buf);
    console.log(`    ✓ saved (${(buf.length / 1024).toFixed(1)} KB)`);
    return { ...asset, file: filename, path: rel, status: 'ok' };
  } catch (err) {
    console.warn(`    ✗ ${err.message}`);
    return { ...asset, file: null, path: null, status: 'error' };
  }
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  console.log(`\n→ Fetching ${ASSETS.length} assets to ${OUT_DIR}\n`);

  const results = [];
  for (const asset of ASSETS) {
    results.push(await fetchOne(asset));
  }

  const manifest = {
    fetchedAt: new Date().toISOString(),
    base: BASE,
    items: results.reduce((acc, r) => {
      acc[r.key] = { url: r.url, file: r.file, path: r.path, alt: r.alt, status: r.status };
      return acc;
    }, {}),
  };

  await mkdir(dirname(MANIFEST), { recursive: true });
  await writeFile(MANIFEST, JSON.stringify(manifest, null, 2) + '\n');

  const ok = results.filter((r) => r.status === 'ok' || r.status === 'cached').length;
  console.log(`\n✓ Manifest: ${MANIFEST}`);
  console.log(`✓ ${ok}/${results.length} assets available\n`);

  const failed = results.filter((r) => r.status !== 'ok' && r.status !== 'cached');
  if (failed.length) {
    console.log('Failed:');
    failed.forEach((r) => console.log(`  - ${r.key} (${r.status}): ${r.url}`));
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
