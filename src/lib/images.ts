/**
 * Centralized image registry — Astro requires static imports for `astro:assets`,
 * so all photos that any page uses live here as named exports. Components then
 * map service slugs / pillar slugs to the right ImageMetadata.
 *
 * Files live in /public/images/source/, downloaded via scripts/fetch-assets.mjs.
 */
import type { ImageMetadata } from 'astro';

// === Hero candidates ===
import heroKitchen7 from '../../public/images/source/hero-kitchen-7-Kitchen_area_7.jpg';
import heroKitchen15 from '../../public/images/source/hero-kitchen-15-Kitchen_area_15.jpg';
import heroDesign from '../../public/images/source/hero-design-1-2-2-600x650.jpg';
import heroWorkshop from '../../public/images/source/hero-workshop-Work_shop_2.jpg';

// === Pillar (3) ===
import pillarFabrikasi from '../../public/images/source/pillar-fabrikasi-Stove_4_burner_fryer_griddle__charcoal_grill.jpg';
import pillarDucting from '../../public/images/source/pillar-ducting-IMG-20211219-WA0021.jpg';
import pillarGas from '../../public/images/source/pillar-gas-Central_gas__bypass_4-1024x768.jpg';

// === Category covers (8) ===
import catCooking from '../../public/images/source/cat-cooking-Stove_6_burner_3.jpg';
import catWorking from '../../public/images/source/cat-working-Work_table_with_2_undershelf__double_overshelf.jpg';
import catWashing from '../../public/images/source/cat-washing-Double-Sink_solusi_dapur_restoran.jpg';
import catBaking from '../../public/images/source/cat-baking-Deck_oven_sinmag.jpg';
import catBar from '../../public/images/source/cat-bar-Cocktail_station_1-scaled.jpeg';
import catGas from '../../public/images/source/cat-gas-Panel_alarm.jpg';
import catFreshAir from '../../public/images/source/cat-fresh-air-Kitchen_area_11.jpg';
import catDucting from '../../public/images/source/cat-ducting-IMG-20211219-WA0022.jpg';

// === Working — gallery extras ===
import workCorner from '../../public/images/source/work-corner-table-Work_table__corner_table.jpg';
import workPrepDouble from '../../public/images/source/work-prep-double-over-Preparation_table_with_undershelf__double_over_shelf.jpg';
import workPrepSink from '../../public/images/source/work-prep-with-sink-Preparation_table_with_sink__undershelf_2.jpg';
import workTrolley from '../../public/images/source/work-trolley-Trolley_3_rack_1.jpg';

// === Cooking — gallery extras ===
import cookStoveTable from '../../public/images/source/cook-stove-table-Stove_table_with_gas_header_1-1024x768.jpg';
import cookKwaliDouble from '../../public/images/source/cook-kwali-double-Double_kwali_range_blower.jpg';
import cookKwaliSingle from '../../public/images/source/cook-kwali-single-Single-kwali-range-n-stock-pot.jpg';
import cookNoodle from '../../public/images/source/cook-noodle-Noodle_boiler_6_hole_with_pasta_5.jpg';
import cookGrill from '../../public/images/source/cook-grill-Grill_arang_with_burner_1.jpg';
import cookGriddle from '../../public/images/source/cook-griddle-Gas_griddle_1.jpg';
import cookStockPot from '../../public/images/source/cook-stock-pot-Stock_pot_6.jpg';
import cookCharcoalGrill from '../../public/images/source/cook-charcoal-grill-Gas_charcoal_grill_3.jpg';

// === Washing — gallery extras ===
import washArea from '../../public/images/source/wash-area-washing-area.jpg';
import washDoubleGutter from '../../public/images/source/wash-double-gutter-Double_sink__gutter_solusi_dapur_restoran.jpg';
import washDoubleCabinet from '../../public/images/source/wash-double-cabinet-Double_Sink_w_cabinet_cover_solusi_dapur_restoran.jpg';
import washSingle from '../../public/images/source/wash-single-Single_sink__solid_wall_shelf.jpg';

// === Baking ===
import bakeDeck2 from '../../public/images/source/bake-deck-oven-2-Deck_oven_sinmag_2.jpg';
import bakeProofer from '../../public/images/source/bake-proofer-36-Tray-Proofer.jpg';

// === Bar ===
import barChiller from '../../public/images/source/bar-chiller-Under_counter_chiller_brace.jpg';
import barBainMarie from '../../public/images/source/bar-bain-marie-Bain_marie_pan.jpg';

// === Gas ===
import gasCentralBypass from '../../public/images/source/gas-central-bypass-Central_gas__bypass_4-1024x768.jpg';
import gasPanelBypass from '../../public/images/source/gas-panel-bypass-Panel_alarm__bypass.jpg';
import gasPanel2 from '../../public/images/source/gas-panel-2-Panel_alarm_2.jpg';

// === Workshop / field ===
import field1 from '../../public/images/source/field-1-IMG-20210204-WA0048.jpg';
import field2 from '../../public/images/source/field-2-IMG-20200818-WA0020.jpg';
import field3 from '../../public/images/source/field-3-IMG-20200628-WA0067.jpg';
import kitchenArea3 from '../../public/images/source/kitchen-area-3-Kitchen_area_3.jpg';
import kitchenArea5 from '../../public/images/source/kitchen-area-5-Kitchen_area_5.jpg';
import kitchenArea16 from '../../public/images/source/kitchen-area-16-Kitchen_area_16.jpg';
import kitchenDesign from '../../public/images/source/kitchen-design-Kitchen_desain.jpg';

// === About ===
import aboutHalf from '../../public/images/source/about-half-about-half-img1.jpg';
import aboutTeam from '../../public/images/source/about-team-about-img4.jpg';

// === Article ===
import articleMbg from '../../public/images/source/article-mbg-mbg.jpg';
import articleStainlessBrushed from '../../public/images/source/article-stainless-brushed.jpg';

export const heroes = {
  kitchen7: heroKitchen7,
  kitchen15: heroKitchen15,
  design: heroDesign,
  workshop: heroWorkshop,
};

export const pillars: Record<string, ImageMetadata> = {
  'pillar-fabrikasi': pillarFabrikasi,
  'pillar-ducting': pillarDucting,
  'pillar-gas': pillarGas,
};

/** Per-category cover photo — keyed by service collection slug. */
export const categoryCovers: Record<string, ImageMetadata> = {
  'cooking-equipment': catCooking,
  'working-equipment': catWorking,
  'washing-equipment': catWashing,
  'baking-equipment': catBaking,
  'bar-display': catBar,
  'instalasi-gas': catGas,
  'fresh-air': catFreshAir,
  ducting: catDucting,
};

/** Per-category gallery — 3-4 product shots shown on /services/[slug]/. */
export const categoryGallery: Record<string, ImageMetadata[]> = {
  'cooking-equipment': [cookStoveTable, cookKwaliDouble, cookNoodle, cookGriddle],
  'working-equipment': [workPrepDouble, workCorner, workPrepSink, workTrolley],
  'washing-equipment': [washArea, washDoubleGutter, washSingle, washDoubleCabinet],
  'baking-equipment': [bakeDeck2, bakeProofer],
  'bar-display': [barChiller, barBainMarie],
  'instalasi-gas': [gasCentralBypass, gasPanelBypass, gasPanel2],
  'fresh-air': [kitchenArea16, kitchenArea3],
  ducting: [field1, field2],
  // pillars use the same gallery pool
  'pillar-fabrikasi': [cookKwaliSingle, cookGrill, cookCharcoalGrill, cookStockPot],
  'pillar-ducting': [field3, kitchenArea5, kitchenDesign],
  'pillar-gas': [gasCentralBypass, gasPanelBypass, gasPanel2],
};

export const aboutImages = {
  half: aboutHalf,
  team: aboutTeam,
  workshop: heroWorkshop,
  detail: heroDesign,
  field: field2,
};

export const articleCovers = {
  mbg: articleMbg,
  stainlessBrushed: articleStainlessBrushed,
};

/** Per-article cover photo — keyed by canonical article slug.
 * Falls back to a representative kitchen image for slugs without a
 * specific cover yet. */
export const articleCoverBySlug: Record<string, ImageMetadata> = {
  'panduan-memilih-grade-stainless': articleStainlessBrushed,
  'ducting-untuk-pemula': field3,
  'gas-komersil-keselamatan': gasCentralBypass,
};

export const accentImages = {
  kitchenArea3,
  kitchenArea5,
  kitchenArea16,
  kitchenDesign,
};
