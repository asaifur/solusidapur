/**
 * migrate-content.mjs
 * One-shot migration: Astro markdown/JSON content → Payload v3 Local API.
 *
 * Run via:  npm run migrate:content
 * (requires DATABASE_URI + PAYLOAD_SECRET in .env.local)
 *
 * Order: clients → articles → services → site
 * Idempotent: find-by-slug then update, else create.
 */

import { getPayload } from 'payload';
import { createRequire } from 'module';
import { readFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

// Load .env.local BEFORE we dynamically import payload.config.ts (which reads
// process.env.PAYLOAD_SECRET / DATABASE_URI at module-load time). Static
// imports are hoisted, so we can't put env-load code "before" them — we must
// use a dynamic import for the config below.
{
  const here = dirname(fileURLToPath(import.meta.url));
  const envPath = join(here, '..', '.env.local');
  if (existsSync(envPath)) {
    const raw = readFileSync(envPath, 'utf8');
    for (const line of raw.split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*)\s*$/i);
      if (m && process.env[m[1]] === undefined) {
        let v = m[2];
        if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
          v = v.slice(1, -1);
        }
        process.env[m[1]] = v;
      }
    }
  }
}

const config = (await import('../src/payload.config.ts')).default;

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const ROOT = join(__dirname, '..');

// gray-matter loaded via require (it's CJS)
const require = createRequire(import.meta.url);
const matter = require('gray-matter');

// ─── Locale definitions (mirrors src/lib/i18n.ts) ───────────────────────────
const LOCALES = ['id', 'en', 'zh', 'ja', 'ko', 'ar'];
const NON_DEFAULT_LOCALES = ['en', 'zh', 'ja', 'ko', 'ar'];

// ─── Utility helpers ─────────────────────────────────────────────────────────

function slugFromFilename(filename) {
  return filename.replace(/\.(md|json)$/, '');
}

/**
 * Map markdown `kind` + `slug` → Payload category select value.
 */
function categoryFromSlug(slug, kind) {
  if (kind === 'pillar') return 'pillar';
  const MAP = {
    'cooking-equipment': 'cooking',
    'working-equipment': 'working',
    'washing-equipment': 'washing',
    'baking-equipment': 'baking',
    'bar-display': 'bar-display',
    'instalasi-gas': 'instalasi-gas',
    'fresh-air': 'fresh-air',
    'ducting': 'ducting',
  };
  const cat = MAP[slug];
  if (!cat) throw new Error(`Unknown slug for category mapping: ${slug}`);
  return cat;
}

/**
 * Flatten the source address object into a single textarea string.
 */
function flattenAddress(addr) {
  const { street, neighborhood, district, city, postalCode, region, country } = addr;
  return [
    street,
    neighborhood,
    district,
    `${city} ${postalCode}`.trim(),
    region,
    country,
  ]
    .filter(Boolean)
    .join(', ');
}

/**
 * Transform site.json `social` object → Payload socials array.
 * Only maps platforms that exist in the schema select options.
 * `twitter` is omitted (not in schema).
 */
function mapSocialsObjectToArray(social) {
  const ALLOWED = new Set(['instagram', 'facebook', 'tiktok', 'youtube', 'linkedin']);
  return Object.entries(social)
    .filter(([platform, url]) => ALLOWED.has(platform) && url)
    .map(([platform, url]) => ({ platform, url }));
}

/**
 * Build a minimal Lexical JSON document from a markdown string.
 * Single root node containing one or more paragraph children.
 * Returns null if md is empty/blank.
 */
function markdownToLexical(md) {
  if (!md || !md.trim()) return null;

  // Split on double newlines to get rough paragraphs; keep each as text
  const paragraphs = md
    .trim()
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const children = paragraphs.map((text) => ({
    type: 'paragraph',
    version: 1,
    children: [
      {
        type: 'text',
        version: 1,
        text,
        format: 0,
        style: '',
        mode: 'normal',
        detail: 0,
      },
    ],
    direction: null,
    format: '',
    indent: 0,
    textFormat: 0,
    textStyle: '',
  }));

  return {
    root: {
      type: 'root',
      version: 1,
      children,
      direction: null,
      format: '',
      indent: 0,
    },
  };
}

/**
 * Convert an array of raw item strings to the Payload `items` array shape.
 */
function itemsToPayload(rawItems) {
  if (!rawItems || !rawItems.length) return [];
  return rawItems.map((item) => ({ item: String(item) }));
}

// ─── Helpers to read source files ────────────────────────────────────────────

function readMarkdown(filepath) {
  const raw = readFileSync(filepath, 'utf8');
  const parsed = matter(raw);
  return { frontmatter: parsed.data, body: parsed.content };
}

function readJson(filepath) {
  return JSON.parse(readFileSync(filepath, 'utf8'));
}

// ─── Upsert helpers ───────────────────────────────────────────────────────────

async function upsertClient(payload, slug, data) {
  const existing = await payload.find({
    collection: 'clients',
    where: { slug: { equals: slug } },
    limit: 1,
  });
  if (existing.docs.length > 0) {
    const id = existing.docs[0].id;
    await payload.update({ collection: 'clients', id, data });
    console.log(`  [client] updated: ${slug} (id=${id})`);
  } else {
    const created = await payload.create({ collection: 'clients', data: { slug, ...data } });
    console.log(`  [client] created: ${slug} (id=${created.id})`);
  }
}

async function upsertArticle(payload, slug, data) {
  const existing = await payload.find({
    collection: 'articles',
    where: { slug: { equals: slug } },
    limit: 1,
  });
  if (existing.docs.length > 0) {
    const id = existing.docs[0].id;
    await payload.update({ collection: 'articles', id, data, locale: data._locale });
    console.log(`  [article] updated locale=${data._locale}: ${slug} (id=${id})`);
  } else {
    const { _locale, ...rest } = data;
    const created = await payload.create({ collection: 'articles', data: { slug, ...rest }, locale: _locale });
    console.log(`  [article] created locale=${_locale}: ${slug} (id=${created.id})`);
  }
}

async function upsertService(payload, slug, data, locale) {
  const existing = await payload.find({
    collection: 'services',
    where: { slug: { equals: slug } },
    limit: 1,
  });
  if (existing.docs.length > 0) {
    const id = existing.docs[0].id;
    await payload.update({ collection: 'services', id, data, locale });
    console.log(`  [service] updated locale=${locale}: ${slug} (id=${id})`);
  } else {
    const created = await payload.create({ collection: 'services', data: { slug, ...data }, locale });
    console.log(`  [service] created locale=${locale}: ${slug} (id=${created.id})`);
  }
}

// ─── Migration phases ─────────────────────────────────────────────────────────

async function migrateClients(payload) {
  console.log('\n=== Migrating Clients ===');
  const clientsDir = join(ROOT, 'src/content/clients');
  const files = ['don.json', 'pagi-sore.json', 'puput.json'];

  for (const file of files) {
    const filepath = join(clientsDir, file);
    if (!existsSync(filepath)) {
      console.log(`  [client] SKIP (missing): ${file}`);
      continue;
    }
    const src = readJson(filepath);
    const slug = slugFromFilename(file);

    const data = {
      name: src.name,
      blurb: src.blurb || '',
      // `sector` and `year` are not in the Payload schema — logged for awareness
      order: 0,
    };

    if (src.sector || src.year) {
      console.log(`  [client] note: ${slug} has sector="${src.sector}" year=${src.year} — not in schema, skipping`);
    }

    await upsertClient(payload, slug, data);
  }
}

async function migrateArticles(payload) {
  console.log('\n=== Migrating Articles ===');
  const articlesDir = join(ROOT, 'src/content/articles');
  const baseSlugs = [
    'ducting-untuk-pemula',
    'gas-komersil-keselamatan',
    'panduan-memilih-grade-stainless',
  ];

  for (const slug of baseSlugs) {
    const idFile = join(articlesDir, `${slug}.md`);
    if (!existsSync(idFile)) {
      console.log(`  [article] SKIP (missing id base): ${slug}.md`);
      continue;
    }

    const { frontmatter: fm, body } = readMarkdown(idFile);

    // `id` locale — create/update with all non-localized fields too
    const baseData = {
      publishedAt: fm.date ? new Date(fm.date).toISOString() : new Date().toISOString(),
      author: fm.author || 'Solusi Dapur Restoran',
      tags: Array.isArray(fm.tags) ? fm.tags.map((t) => ({ tag: String(t) })) : [],
    };

    const idLocaleData = {
      ...baseData,
      title: fm.title || slug,
      excerpt: fm.excerpt || '',
      body: markdownToLexical(body),
      _locale: 'id',
    };

    await upsertArticle(payload, slug, idLocaleData);

    // Other locales — update only the localized fields
    for (const locale of NON_DEFAULT_LOCALES) {
      const localeFile = join(articlesDir, locale, `${slug}.md`);
      if (!existsSync(localeFile)) {
        console.log(`  [article] no locale file for ${locale}/${slug}.md — skipping`);
        continue;
      }
      const { frontmatter: lfm, body: lbody } = readMarkdown(localeFile);

      // After the `id` create above the doc always exists; update locale fields
      const existing = await payload.find({
        collection: 'articles',
        where: { slug: { equals: slug } },
        limit: 1,
      });
      if (!existing.docs.length) {
        console.log(`  [article] cannot find doc to update locale=${locale}: ${slug}`);
        continue;
      }
      const id = existing.docs[0].id;
      await payload.update({
        collection: 'articles',
        id,
        locale,
        data: {
          title: lfm.title || fm.title || slug,
          excerpt: lfm.excerpt || '',
          body: markdownToLexical(lbody),
        },
      });
      console.log(`  [article] updated locale=${locale}: ${slug} (id=${id})`);
    }
  }
}

async function migrateServices(payload) {
  console.log('\n=== Migrating Services ===');
  const servicesDir = join(ROOT, 'src/content/services');
  const serviceFiles = [
    'baking-equipment.md',
    'bar-display.md',
    'cooking-equipment.md',
    'ducting.md',
    'fresh-air.md',
    'instalasi-gas.md',
    'pillar-ducting.md',
    'pillar-fabrikasi.md',
    'pillar-gas.md',
    'washing-equipment.md',
    'working-equipment.md',
  ];

  // Import page-copy locale maps dynamically.
  // page-copy.ts is TypeScript — tsx handles transpilation.
  // We need serviceCopy(locale, slug) from there.
  const pageCopyModule = await import('../src/lib/page-copy.ts');
  const { serviceCopy } = pageCopyModule;

  for (const file of serviceFiles) {
    const filepath = join(servicesDir, file);
    if (!existsSync(filepath)) {
      console.log(`  [service] SKIP (missing): ${file}`);
      continue;
    }

    const { frontmatter: fm, body } = readMarkdown(filepath);
    const slug = slugFromFilename(file);
    let category;
    try {
      category = categoryFromSlug(slug, fm.kind);
    } catch (e) {
      console.log(`  [service] SKIP — ${e.message}`);
      continue;
    }

    // ── id locale (canonical) ──────────────────────────────────────────────
    const idCopy = serviceCopy('id', slug);
    const idData = {
      category,
      order: typeof fm.order === 'number' ? fm.order : 0,
      title: idCopy?.title || fm.title || slug,
      eyebrow: idCopy?.eyebrow || fm.eyebrow || '',
      blurb: idCopy?.blurb || fm.blurb || '',
      description: idCopy?.description || fm.description || '',
      specs: idCopy?.specs ?? (Array.isArray(fm.specs) ? fm.specs : []),
      items: itemsToPayload(idCopy?.items ?? fm.items ?? []),
      body: markdownToLexical(body),
    };

    await upsertService(payload, slug, idData, 'id');

    // ── other locales ──────────────────────────────────────────────────────
    const existing = await payload.find({
      collection: 'services',
      where: { slug: { equals: slug } },
      limit: 1,
    });
    if (!existing.docs.length) {
      console.log(`  [service] cannot find doc after id create for: ${slug}`);
      continue;
    }
    const docId = existing.docs[0].id;

    for (const locale of NON_DEFAULT_LOCALES) {
      const lCopy = serviceCopy(locale, slug);
      if (!lCopy) {
        console.log(`  [service] no page-copy for locale=${locale}: ${slug} — skipping`);
        continue;
      }
      await payload.update({
        collection: 'services',
        id: docId,
        locale,
        data: {
          title: lCopy.title || idData.title,
          eyebrow: lCopy.eyebrow || idData.eyebrow || '',
          blurb: lCopy.blurb || '',
          description: lCopy.description || '',
          specs: lCopy.specs ?? [],
          items: itemsToPayload(lCopy.items ?? []),
        },
      });
      console.log(`  [service] updated locale=${locale}: ${slug} (id=${docId})`);
    }
  }
}

async function migrateSite(payload) {
  console.log('\n=== Migrating Site Global ===');
  const siteFile = join(ROOT, 'src/content/site.json');
  if (!existsSync(siteFile)) {
    console.log('  [site] SKIP — site.json not found');
    return;
  }
  const src = readJson(siteFile);

  const address = flattenAddress(src.address);
  const socials = mapSocialsObjectToArray(src.social || {});

  // Write id locale (also sets non-localized fields)
  await payload.updateGlobal({
    slug: 'site',
    locale: 'id',
    data: {
      whatsappNumber: src.phoneRaw || src.phone || '',
      address,
      tagline: src.tagline || '',
      socials,
    },
  });
  console.log('  [site] updated locale=id');

  // Other locales: only tagline + address are localized — populate with id
  // values as fallback; callers can override later.
  for (const locale of NON_DEFAULT_LOCALES) {
    await payload.updateGlobal({
      slug: 'site',
      locale,
      data: {
        // tagline & address are localized but we have no translations yet —
        // leave empty so Payload's fallback (id) applies.
        tagline: '',
        address: '',
      },
    });
    console.log(`  [site] updated locale=${locale} (empty tagline/address — will fallback to id)`);
  }
}

// ─── Entry point ─────────────────────────────────────────────────────────────

async function main() {
  console.log('Booting Payload Local API…');
  const payload = await getPayload({ config });
  console.log('Payload ready.');

  await migrateClients(payload);
  await migrateArticles(payload);
  await migrateServices(payload);
  await migrateSite(payload);

  console.log('\nMigration complete.');
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
