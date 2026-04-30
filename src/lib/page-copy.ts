/**
 * Shared per-locale copy for the long-form pages whose content does not
 * fit cleanly inside the t() flat-key dictionary — service pillar / category
 * cards, hero copy, gallery hint, related-section labels, etc.
 *
 * Indonesian (id) is the canonical source — every other locale mirrors its
 * shape. The runtime `pageCopy(locale)` getter falls back to ID for any
 * missing slug so partial translations never break the build.
 */

import type { Locale } from './i18n';

/* ----------------------------- Service copy ---------------------------- */

export interface ServiceCopy {
  title: string;
  blurb: string;
  description?: string;
  eyebrow?: string;
  /** Technical spec table — overrides the MDX frontmatter for the page locale. */
  specs?: Array<{ k: string; v: string }>;
  /** Equipment items list — overrides the MDX frontmatter for the page locale. */
  items?: string[];
}

type ServiceMap = Record<string, ServiceCopy>;

const services_id: ServiceMap = {
  'pillar-fabrikasi': { title: 'Fabrikasi Stainless Custom', eyebrow: 'Pilar / 01',
    blurb: 'Working table, sink, rak, trolley, hood — semuanya 304/316 food-grade, dirakit di workshop Depok.',
    description: 'Dari sketsa awal sampai unit terpasang. Tim fabrikasi internal kami mengerjakan setiap kebutuhan stainless custom — working table, sink, rak penyimpanan, trolley, hood — sesuai geometri dan alur kerja dapur Anda.' },
  'pillar-ducting': { title: 'Instalasi Ducting & Hood', eyebrow: 'Pilar / 02',
    blurb: 'Exhaust hood, ducting galvanil/stainless, blower & fresh air. Dapur tetap dingin, asap tertangkap di sumbernya.',
    description: 'Sistem exhaust hood + ducting yang dirancang dengan perhitungan CFM, pressure-drop, dan routing efisien. Termasuk fire damper, akses cleaning, dan keseimbangan tekanan ruang dapur vs ruang makan.' },
  'pillar-gas': { title: 'Instalasi Gas Komersil', eyebrow: 'Pilar / 03',
    blurb: 'Pipa LPG/PNG, regulator, safety valve, leak test & commissioning. Standar safety tinggi untuk skala kecil sampai besar.',
    description: 'Instalasi gas komersil dengan pipa SCH 40/80, regulator dual-stage, safety valve solenoid, dan emergency shut-off. Termasuk pressurised leak test, commissioning, dan dokumen safety lengkap untuk audit.' },
  'cooking-equipment':  { title: 'Cooking Equipment',  eyebrow: 'Kategori / 01', blurb: 'Kompor industri, oven, fryer, griddle, salamander — burner solid, kontrol presisi, output kelas restoran.' },
  'working-equipment':  { title: 'Working Equipment',  eyebrow: 'Kategori / 02', blurb: 'Working table, prep counter, rak penyimpanan, trolley — tulang punggung alur kerja dapur manapun.' },
  'washing-equipment':  { title: 'Washing Equipment',  eyebrow: 'Kategori / 03', blurb: 'Sink, dishwasher, soak tank, dish trolley — area pencucian yang efisien dan higienis.' },
  'baking-equipment':   { title: 'Baking Equipment',   eyebrow: 'Kategori / 04', blurb: 'Deck oven, rotary, mixer, dough sheeter, proofer — alur kerja pastry & roti lengkap di standar industri.' },
  'bar-display':        { title: 'Bar & Display Equipment', eyebrow: 'Kategori / 05', blurb: 'Bar counter, ice well, display chiller, garnish station — front-of-house yang berbicara.' },
  'instalasi-gas':      { title: 'Instalasi Gas',      eyebrow: 'Kategori / 06', blurb: 'Pipa, regulator, safety valve, leak test, commissioning. Aman untuk operasional 12+ jam non-stop.' },
  'fresh-air':          { title: 'Fresh Air System',   eyebrow: 'Kategori / 07', blurb: 'Make-up air, inline fan, filter, kontrol tekanan ruang. Dapur sejuk tanpa AC bocor ke ruang makan.' },
  'ducting':            { title: 'Ducting',            eyebrow: 'Kategori / 08', blurb: 'Ducting galvanil & stainless, fire damper, akses cleaning, jalur rapi sampai outlet rooftop.' },
};

const services_en: ServiceMap = {
  'pillar-fabrikasi': { title: 'Custom Stainless Fabrication', eyebrow: 'Pillar / 01',
    blurb: 'Work tables, sinks, racks, trolleys, hoods — all food-grade 304/316, assembled at our Depok workshop.',
    description: 'From initial sketch through installed unit. Our in-house fabrication team builds every custom stainless need — work tables, sinks, storage racks, trolleys, hoods — to fit your kitchen geometry and workflow.',
    specs: [
      { k: 'Material', v: 'SS 201 / 304 / 316' },
      { k: 'Plate thickness', v: '1.0 — 2.0 mm' },
      { k: 'Standard', v: 'Food-grade · NSF' },
      { k: 'Lead time', v: '7 — 21 days' },
    ],
    items: [
      'Work tables (1, 2, 3 layer)',
      'Sinks: single / double / triple bowl',
      'Storage racks & dish trolleys',
      'Custom hoods (wall / island)',
      'Trolleys & dispenser cabinets',
    ],
  },
  'pillar-ducting': { title: 'Ducting & Hood Installation', eyebrow: 'Pillar / 02',
    blurb: 'Exhaust hoods, galvanil/stainless ducting, blowers & fresh air. Kitchens stay cool, smoke captured at the source.',
    description: 'Exhaust hood + ducting systems engineered with CFM math, pressure-drop accounting, and efficient routing. Includes fire dampers, cleaning access, and pressure balance between kitchen and dining area.',
    specs: [
      { k: 'Hood material', v: 'SS 304 / Galvanil' },
      { k: 'Duct diameter', v: '8" — 24"' },
      { k: 'Blower', v: 'Inline / centrifugal' },
      { k: 'Access', v: 'Inspection door' },
    ],
    items: [
      'Wall / island / back-shelf hoods',
      'Galvanil & SS 304 ducting',
      'Inline / centrifugal blowers',
      'Fresh-air make-up systems',
      'Grease filter & inspection doors',
    ],
  },
  'pillar-gas': { title: 'Commercial Gas Installation', eyebrow: 'Pillar / 03',
    blurb: 'LPG/PNG piping, regulators, safety valves, leak tests & commissioning. High safety standards from small to large operations.',
    description: 'Commercial gas with SCH 40/80 piping, dual-stage regulators, solenoid valves, and emergency shut-off. Includes pressurised leak test, commissioning, and full safety documentation for audits.',
    specs: [
      { k: 'Piping', v: 'SCH 40 / SCH 80' },
      { k: 'Pressure', v: '20 — 40 mbar' },
      { k: 'Safety', v: 'Solenoid + ESD' },
      { k: 'Testing', v: '1-hour leak test' },
    ],
    items: [
      'Copper / SCH 40 / SCH 80 piping',
      'Dual-stage regulators',
      'Safety solenoid valve',
      'Emergency shut-off (ESD)',
      'Leak test & commissioning',
    ],
  },
  'cooking-equipment': { title: 'Cooking Equipment', eyebrow: 'Category / 01',
    blurb: 'Industrial stoves, ovens, fryers, griddles, salamanders — solid burners, precise control, restaurant-grade output.',
    specs: [
      { k: 'Fuel', v: 'LPG / PNG / Electric' },
      { k: 'Burner', v: 'Heavy-duty cast iron' },
      { k: 'Body', v: 'SS 304' },
    ],
    items: [
      '1 / 2 / 4 / 6-burner stoves',
      'Convection & combi ovens',
      'Deep fryers (single / double tank)',
      'Griddles, salamanders, char-broilers',
      'Steamers & bain-maries',
    ],
  },
  'working-equipment': { title: 'Working Equipment', eyebrow: 'Category / 02',
    blurb: 'Work tables, prep counters, storage racks, trolleys — the backbone of any kitchen workflow.',
    specs: [
      { k: 'Height', v: '85 — 90 cm' },
      { k: 'Top plate', v: 'SS 304, 1.2 mm' },
      { k: 'Feet', v: 'Adjustable bullet feet' },
    ],
    items: [
      'Work tables, 1 / 2 / 3 layer',
      'Prep counters with drawers',
      '4-tier racks (wall / standing)',
      'Multi-level trolleys',
      'Dispenser & mobile cabinets',
    ],
  },
  'washing-equipment': { title: 'Washing Equipment', eyebrow: 'Category / 03',
    blurb: 'Sinks, dishwashers, soak tanks, dish trolleys — an efficient, hygienic dish-room.',
    specs: [
      { k: 'Bowl', v: 'Single / double / triple' },
      { k: 'Drain', v: '1.5" — 2"' },
      { k: 'Faucet', v: 'Pre-rinse spray' },
    ],
    items: [
      'Sinks: single / double / triple',
      'Pre-wash soak tanks',
      'Dish tables, in / out',
      'Glass & dish racks',
      'Commercial dishwashers (option)',
    ],
  },
  'baking-equipment': { title: 'Baking Equipment', eyebrow: 'Category / 04',
    blurb: 'Deck ovens, rotaries, mixers, dough sheeters, proofers — a complete pastry & bread workflow at industrial standard.',
    specs: [
      { k: 'Temperature', v: '50 — 350 °C' },
      { k: 'Control', v: 'Digital + steam' },
      { k: 'Capacity', v: '1 — 16 trays' },
    ],
    items: [
      'Deck ovens (1 / 2 / 3 deck)',
      'Rotary convection ovens',
      'Spiral / planetary mixers',
      'Dough sheeters & dividers',
      'Proofers & cooling racks',
    ],
  },
  'bar-display': { title: 'Bar & Display Equipment', eyebrow: 'Category / 05',
    blurb: "Bar counters, ice wells, display chillers, garnish stations — front-of-house that speaks.",
    specs: [
      { k: 'Top', v: 'SS 304 / solid surface' },
      { k: 'Cooling', v: 'Static / forced' },
      { k: 'LED', v: 'Optional warm 2700K' },
    ],
    items: [
      'Custom bar counters',
      'Ice wells & speed rails',
      'Display chiller showcases',
      'Garnish stations',
      'Cake displays with LED',
    ],
  },
  'instalasi-gas': { title: 'Gas Installation', eyebrow: 'Category / 06',
    blurb: 'Pipework, regulators, safety valves, leak tests, commissioning. Safe for 12+ hour non-stop service.',
    specs: [
      { k: 'Piping', v: 'SCH 40 / SCH 80' },
      { k: 'Pressure', v: '20 — 40 mbar' },
      { k: 'Safety', v: 'Solenoid + ESD' },
    ],
    items: [
      'SCH 40 / SCH 80 gas piping',
      'Dual-stage regulators',
      'Solenoid & safety valves',
      'Manifold & distribution',
      'Leak test + certificate',
    ],
  },
  'fresh-air': { title: 'Fresh Air System', eyebrow: 'Category / 07',
    blurb: 'Make-up air, inline fans, filters, room-pressure control. Cool kitchens without leaking AC into the dining area.',
    specs: [
      { k: 'Air volume', v: '500 — 5000 CFM' },
      { k: 'Filter', v: 'Pre + HEPA optional' },
      { k: 'Balance', v: 'Negative pressure' },
    ],
    items: [
      'Make-up air units',
      'Inline / roof fans',
      'Pre & HEPA filters',
      'Room-pressure sensors',
      'Diffusers & dampers',
    ],
  },
  'ducting': { title: 'Ducting', eyebrow: 'Category / 08',
    blurb: 'Galvanil & stainless ducting, fire dampers, cleaning access, neatly routed all the way to the rooftop outlet.',
    specs: [
      { k: 'Material', v: 'Galvanil 0.6 / SS 0.8' },
      { k: 'Joints', v: 'TDF / flange' },
      { k: 'Insulation', v: 'Glasswool 25 mm optional' },
    ],
    items: [
      'Galvanil & stainless ducting',
      'Fire & volume dampers',
      'Inspection door every 3 m',
      'Thermal & acoustic insulation',
      'Rooftop / side-wall outlets',
    ],
  },
};

const services_zh: ServiceMap = {
  'pillar-fabrikasi': { title: '不锈钢定制制造', eyebrow: '支柱 / 01',
    blurb: '操作台、水槽、货架、推车、抽油烟机 — 全部为 304/316 食品级,在德波克工坊组装。',
    description: '从草图到安装就位。我们的内部制造团队按您的厨房几何和动线打造每一件定制不锈钢设备 — 操作台、水槽、储物架、推车、抽油烟机。',
    specs: [
      { k: '材料', v: 'SS 201 / 304 / 316' },
      { k: '板材厚度', v: '1.0 — 2.0 mm' },
      { k: '标准', v: '食品级 · NSF' },
      { k: '交付周期', v: '7 — 21 天' },
    ],
    items: [
      '操作台(单层/双层/三层)',
      '水槽(单槽/双槽/三槽)',
      '储物架与餐具推车',
      '定制抽油烟机(壁挂/岛式)',
      '推车与配药柜',
    ],
  },
  'pillar-ducting': { title: '管道与抽油烟机安装', eyebrow: '支柱 / 02',
    blurb: '抽油烟机、镀锌/不锈钢管道、风机和新风。厨房保持凉爽,烟雾在源头被捕获。',
    description: '排烟罩 + 管道系统,使用 CFM 计算、压差核算和高效布线。包含防火阀、清洗口、厨房与就餐区的压力平衡。',
    specs: [
      { k: '抽油烟机材料', v: 'SS 304 / 镀锌' },
      { k: '管道直径', v: '8" — 24"' },
      { k: '风机', v: '管道式 / 离心式' },
      { k: '维护', v: '检修门' },
    ],
    items: [
      '壁挂 / 岛式 / 后置抽油烟机',
      '镀锌与 SS 304 管道',
      '管道式 / 离心式风机',
      '新风补给系统',
      '油脂过滤器与检修门',
    ],
  },
  'pillar-gas': { title: '商用燃气安装', eyebrow: '支柱 / 03',
    blurb: 'LPG/PNG 管道、调压器、安全阀、泄漏测试与调试。从小型到大型经营都达到高安全标准。',
    description: '采用 SCH 40/80 管道、双级调压器、电磁阀和紧急切断。包含压力泄漏测试、调试和完整的安全文档以备审计。',
    specs: [
      { k: '管道', v: 'SCH 40 / SCH 80' },
      { k: '压力', v: '20 — 40 mbar' },
      { k: '安全', v: '电磁阀 + ESD' },
      { k: '测试', v: '1 小时泄漏测试' },
    ],
    items: [
      '铜管 / SCH 40 / SCH 80 管道',
      '双级调压器',
      '安全电磁阀',
      '紧急切断装置(ESD)',
      '泄漏测试与调试',
    ],
  },
  'cooking-equipment': { title: '烹饪设备', eyebrow: '类别 / 01',
    blurb: '工业灶具、烤箱、油炸炉、煎扒炉、上火烤炉 — 稳固燃烧器、精确控制、餐厅级产出。',
    specs: [
      { k: '燃料', v: 'LPG / PNG / 电' },
      { k: '燃烧器', v: '重型铸铁' },
      { k: '机身', v: 'SS 304' },
    ],
    items: [
      '1 / 2 / 4 / 6 头灶具',
      '对流烤箱与组合烤箱',
      '油炸炉(单缸 / 双缸)',
      '煎扒炉、上火烤炉、炭烤炉',
      '蒸柜与保温柜',
    ],
  },
  'working-equipment': { title: '操作设备', eyebrow: '类别 / 02',
    blurb: '操作台、备餐柜台、储物架、推车 — 任何厨房动线的骨干。',
    specs: [
      { k: '高度', v: '85 — 90 cm' },
      { k: '台面', v: 'SS 304,1.2 mm' },
      { k: '脚部', v: '可调子弹脚' },
    ],
    items: [
      '操作台(1 / 2 / 3 层)',
      '带抽屉的备餐柜台',
      '4 层货架(壁挂 / 落地)',
      '多层推车',
      '配药柜与移动柜',
    ],
  },
  'washing-equipment': { title: '清洗设备', eyebrow: '类别 / 03',
    blurb: '水槽、洗碗机、浸泡槽、餐具推车 — 高效卫生的洗涤区。',
    specs: [
      { k: '水槽', v: '单 / 双 / 三槽' },
      { k: '排水', v: '1.5" — 2"' },
      { k: '龙头', v: '预冲洗喷嘴' },
    ],
    items: [
      '水槽(单 / 双 / 三槽)',
      '预洗浸泡槽',
      '出入餐具台',
      '玻璃杯和餐盘架',
      '商用洗碗机(可选)',
    ],
  },
  'baking-equipment': { title: '烘焙设备', eyebrow: '类别 / 04',
    blurb: '层炉、旋转烤炉、和面机、压面机、醒发箱 — 工业标准的完整面包糕点流程。',
    specs: [
      { k: '温度', v: '50 — 350 °C' },
      { k: '控制', v: '数字 + 蒸汽' },
      { k: '容量', v: '1 — 16 盘' },
    ],
    items: [
      '层炉(1 / 2 / 3 层)',
      '旋转对流烤炉',
      '螺旋 / 行星式搅拌机',
      '压面机与分块机',
      '醒发箱与冷却架',
    ],
  },
  'bar-display': { title: '吧台与展示设备', eyebrow: '类别 / 05',
    blurb: '吧台、冰井、展示冷柜、配料台 — 会说话的前厅。',
    specs: [
      { k: '台面', v: 'SS 304 / 实体面材' },
      { k: '冷却', v: '静态 / 强制' },
      { k: 'LED', v: '可选 2700K 暖色' },
    ],
    items: [
      '定制吧台',
      '冰井与速取轨',
      '展示冷柜',
      '配料工作台',
      '带 LED 的蛋糕展示柜',
    ],
  },
  'instalasi-gas': { title: '燃气安装', eyebrow: '类别 / 06',
    blurb: '管道、调压器、安全阀、泄漏测试、调试。可安全支撑 12 小时以上不间断营业。',
    specs: [
      { k: '管道', v: 'SCH 40 / SCH 80' },
      { k: '压力', v: '20 — 40 mbar' },
      { k: '安全', v: '电磁阀 + ESD' },
    ],
    items: [
      'SCH 40 / SCH 80 燃气管道',
      '双级调压器',
      '电磁阀与安全阀',
      '分流器与配气',
      '泄漏测试 + 证书',
    ],
  },
  'fresh-air': { title: '新风系统', eyebrow: '类别 / 07',
    blurb: '补给气、管道风机、过滤器、室压控制。厨房凉爽,空调不会泄漏到就餐区。',
    specs: [
      { k: '风量', v: '500 — 5000 CFM' },
      { k: '过滤', v: '初效 + 可选 HEPA' },
      { k: '平衡', v: '负压' },
    ],
    items: [
      '新风补给机组',
      '管道风机 / 屋顶风机',
      '初效与 HEPA 过滤器',
      '室内压力传感器',
      '风口与风阀',
    ],
  },
  'ducting': { title: '管道', eyebrow: '类别 / 08',
    blurb: '镀锌与不锈钢管道、防火阀、清洁口,一路整洁通向屋顶出风口。',
    specs: [
      { k: '材料', v: '镀锌 0.6 / SS 0.8' },
      { k: '接头', v: 'TDF / 法兰' },
      { k: '保温', v: '可选 25mm 玻璃棉' },
    ],
    items: [
      '镀锌与不锈钢管道',
      '防火阀与风量阀',
      '每 3 米检修门',
      '保温与隔音',
      '屋顶 / 侧墙出风口',
    ],
  },
};

const services_ja: ServiceMap = {
  'pillar-fabrikasi': { title: 'カスタム ステンレス製作', eyebrow: '柱 / 01',
    blurb: 'ワークテーブル・シンク・ラック・トロリー・フード — すべて 304/316 食品グレード、デポック工房で組立。',
    description: '初期スケッチから設置完了まで。社内製作チームがキッチン形状と動線に合わせて、ワークテーブル・シンク・収納ラック・トロリー・フードを一品一様で製作します。',
    specs: [
      { k: '材料', v: 'SS 201 / 304 / 316' },
      { k: '板厚', v: '1.0 — 2.0 mm' },
      { k: '基準', v: '食品グレード · NSF' },
      { k: '納期', v: '7 — 21 日' },
    ],
    items: [
      'ワークテーブル(1 / 2 / 3 段)',
      'シンク(シングル / ダブル / トリプル)',
      '収納ラック・食器トロリー',
      'カスタム フード(壁面 / アイランド)',
      'トロリー・ディスペンサー キャビネット',
    ],
  },
  'pillar-ducting': { title: 'ダクト・フード工事', eyebrow: '柱 / 02',
    blurb: '排気フード、亜鉛/ステンレスダクト、ブロワー・給気。厨房は涼しく、煙は発生源で捕集。',
    description: 'CFM 計算、圧損計算、効率的なルーティングで設計された排気フード + ダクトシステム。防火ダンパー、清掃口、厨房と客席の圧力バランスを含みます。',
    specs: [
      { k: 'フード材質', v: 'SS 304 / 亜鉛メッキ' },
      { k: 'ダクト径', v: '8" — 24"' },
      { k: 'ブロワー', v: 'インライン / 遠心' },
      { k: 'メンテ', v: '点検口' },
    ],
    items: [
      '壁面 / アイランド / バックシェルフ フード',
      '亜鉛・SS 304 ダクト',
      'インライン / 遠心ブロワー',
      '給気システム',
      'グリスフィルター・点検口',
    ],
  },
  'pillar-gas': { title: '業務用ガス設備', eyebrow: '柱 / 03',
    blurb: 'LPG/PNG 配管、調整器、安全弁、漏洩試験・試運転。小規模から大規模まで高い安全基準。',
    description: 'SCH 40/80 配管、二段式レギュレータ、電磁弁、緊急遮断弁を採用。加圧漏洩試験、試運転、監査用の完全な安全文書付き。',
    specs: [
      { k: '配管', v: 'SCH 40 / SCH 80' },
      { k: '圧力', v: '20 — 40 mbar' },
      { k: '安全', v: '電磁弁 + ESD' },
      { k: '試験', v: '1 時間漏洩試験' },
    ],
    items: [
      '銅管 / SCH 40 / SCH 80 配管',
      '二段式レギュレータ',
      '安全電磁弁',
      '緊急遮断装置(ESD)',
      '漏洩試験・試運転',
    ],
  },
  'cooking-equipment': { title: '調理機器', eyebrow: 'カテゴリー / 01',
    blurb: '業務用ストーブ、オーブン、フライヤー、グリドル、サラマンダー — 堅牢なバーナー、精密制御、レストラン水準の出力。',
    specs: [
      { k: '燃料', v: 'LPG / PNG / 電気' },
      { k: 'バーナー', v: '重量級鋳鉄' },
      { k: 'ボディ', v: 'SS 304' },
    ],
    items: [
      '1 / 2 / 4 / 6 口コンロ',
      'コンベクション・コンビ オーブン',
      'ディープフライヤー(シングル/ダブル槽)',
      'グリドル、サラマンダー、チャーブロイラー',
      'スチーマー・ベインマリー',
    ],
  },
  'working-equipment': { title: '作業機器', eyebrow: 'カテゴリー / 02',
    blurb: 'ワークテーブル、プレップカウンター、収納ラック、トロリー — あらゆるキッチン動線の骨格。',
    specs: [
      { k: '高さ', v: '85 — 90 cm' },
      { k: '天板', v: 'SS 304、1.2 mm' },
      { k: '脚', v: '調整式バレットフィート' },
    ],
    items: [
      'ワークテーブル(1 / 2 / 3 段)',
      '引き出し付きプレップカウンター',
      '4 段ラック(壁面 / 据置)',
      'マルチレベル トロリー',
      'ディスペンサー・モバイル キャビネット',
    ],
  },
  'washing-equipment': { title: '洗浄機器', eyebrow: 'カテゴリー / 03',
    blurb: 'シンク、食洗機、浸漬槽、食器トロリー — 効率的で衛生的な洗浄エリア。',
    specs: [
      { k: '槽数', v: 'シングル / ダブル / トリプル' },
      { k: '排水', v: '1.5" — 2"' },
      { k: '水栓', v: 'プレリンス スプレー' },
    ],
    items: [
      'シンク(シングル / ダブル / トリプル)',
      '前洗浸漬槽',
      'ディッシュテーブル(イン / アウト)',
      'グラス・食器ラック',
      '業務用食洗機(オプション)',
    ],
  },
  'baking-equipment': { title: '製パン機器', eyebrow: 'カテゴリー / 04',
    blurb: 'デッキオーブン、ロータリー、ミキサー、ドーシーター、プルーファー — 工業基準の完全なペストリー&パンの流れ。',
    specs: [
      { k: '温度', v: '50 — 350 °C' },
      { k: '制御', v: 'デジタル + スチーム' },
      { k: '容量', v: '1 — 16 トレイ' },
    ],
    items: [
      'デッキオーブン(1 / 2 / 3 段)',
      'ロータリー コンベクション オーブン',
      'スパイラル / プラネタリー ミキサー',
      'ドーシーター・ディバイダー',
      'プルーファー・冷却ラック',
    ],
  },
  'bar-display': { title: 'バー・ディスプレイ機器', eyebrow: 'カテゴリー / 05',
    blurb: 'バーカウンター、アイスウェル、ディスプレイチラー、ガーニッシュステーション — 語りかけるフロント。',
    specs: [
      { k: '天板', v: 'SS 304 / ソリッドサーフェス' },
      { k: '冷却', v: 'スタティック / 強制' },
      { k: 'LED', v: '暖色 2700K オプション' },
    ],
    items: [
      'カスタム バーカウンター',
      'アイスウェル・スピードレール',
      'ディスプレイ チラー ショーケース',
      'ガーニッシュ ステーション',
      'LED 付きケーキ ディスプレイ',
    ],
  },
  'instalasi-gas': { title: 'ガス工事', eyebrow: 'カテゴリー / 06',
    blurb: '配管、調整器、安全弁、漏洩試験、試運転。12 時間超のノンストップ営業も安全に。',
    specs: [
      { k: '配管', v: 'SCH 40 / SCH 80' },
      { k: '圧力', v: '20 — 40 mbar' },
      { k: '安全', v: '電磁弁 + ESD' },
    ],
    items: [
      'SCH 40 / SCH 80 ガス配管',
      '二段式レギュレータ',
      '電磁弁・安全弁',
      'マニホールド・配管',
      '漏洩試験 + 証明書',
    ],
  },
  'fresh-air': { title: '給気システム', eyebrow: 'カテゴリー / 07',
    blurb: '給気、インラインファン、フィルター、室圧制御。エアコンを客席へ漏らさず厨房は涼しく。',
    specs: [
      { k: '風量', v: '500 — 5000 CFM' },
      { k: 'フィルター', v: 'プレ + HEPA オプション' },
      { k: 'バランス', v: '負圧' },
    ],
    items: [
      '給気ユニット',
      'インライン / ルーフ ファン',
      'プレ・HEPA フィルター',
      '室圧センサー',
      'ディフューザー・ダンパー',
    ],
  },
  'ducting': { title: 'ダクト', eyebrow: 'カテゴリー / 08',
    blurb: '亜鉛・ステンレスダクト、防火ダンパー、清掃口、屋上排気口まで整然と配管。',
    specs: [
      { k: '材質', v: '亜鉛 0.6 / SS 0.8' },
      { k: '継手', v: 'TDF / フランジ' },
      { k: '断熱', v: 'グラスウール 25 mm オプション' },
    ],
    items: [
      '亜鉛・ステンレス ダクト',
      '防火・風量ダンパー',
      '3 m ごとの点検口',
      '熱・吸音断熱',
      '屋上 / 側壁排気口',
    ],
  },
};

const services_ar: ServiceMap = {
  'pillar-fabrikasi': { title: 'تصنيع ستانلس مخصص', eyebrow: 'الركن / 01',
    blurb: 'طاولات عمل، أحواض، رفوف، عربات، شفاطات — كلها 304/316 صالحة للأطعمة، مجمَّعة في ورشة ديبوك.',
    description: 'من الرسم الأولي إلى الوحدة المركَّبة. يصنع فريقنا الداخلي كل احتياج ستانلس مخصص — طاولات عمل، أحواض، رفوف تخزين، عربات، شفاطات — وفق هندسة مطبخك ومسار العمل.',
    specs: [
      { k: 'المادة', v: 'SS 201 / 304 / 316' },
      { k: 'سُمك اللوح', v: '1.0 — 2.0 mm' },
      { k: 'المعيار', v: 'صالح للأطعمة · NSF' },
      { k: 'مدة التنفيذ', v: '7 — 21 يوم' },
    ],
    items: [
      'طاولات عمل (1 / 2 / 3 طبقات)',
      'أحواض (مفرد / مزدوج / ثلاثي)',
      'رفوف تخزين وعربات صحون',
      'شفاطات مخصصة (جدارية / جزيرة)',
      'عربات وخزائن موزِّعة',
    ],
  },
  'pillar-ducting': { title: 'تركيب المجاري والشفاطات', eyebrow: 'الركن / 02',
    blurb: 'شفاطات الطرد، مجاري مجلفنة/ستانلس، مراوح وغاز هواء نقي. يبقى المطبخ بارداً والدخان يُلتقط عند مصدره.',
    description: 'أنظمة شفاطات + مجاري مهندسة بحساب CFM وفقد الضغط ومسارات فعّالة. تشمل صمامات حريق، فتحات تنظيف، وتوازن ضغط بين المطبخ وقاعة الطعام.',
    specs: [
      { k: 'مادة الشفاط', v: 'SS 304 / مجلفن' },
      { k: 'قطر المجرى', v: '8" — 24"' },
      { k: 'المروحة', v: 'خطية / طاردة' },
      { k: 'الصيانة', v: 'فتحة تفتيش' },
    ],
    items: [
      'شفاطات جدارية / جزيرة / خلفية',
      'مجاري مجلفنة و SS 304',
      'مراوح خطية / طاردة',
      'أنظمة هواء تعويض',
      'فلاتر دهون وفتحات تفتيش',
    ],
  },
  'pillar-gas': { title: 'تركيب الغاز التجاري', eyebrow: 'الركن / 03',
    blurb: 'أنابيب LPG/PNG، منظمات، صمامات أمان، اختبار تسرب وتشغيل. معايير سلامة عالية لجميع المقاسات.',
    description: 'غاز تجاري بأنابيب SCH 40/80، منظمات مزدوجة المرحلة، صمامات سولينويد، وقاطع طوارئ. يشمل اختبار تسرب بالضغط، تشغيل، وتوثيق كامل للسلامة للتدقيق.',
    specs: [
      { k: 'الأنابيب', v: 'SCH 40 / SCH 80' },
      { k: 'الضغط', v: '20 — 40 mbar' },
      { k: 'السلامة', v: 'سولينويد + ESD' },
      { k: 'الاختبار', v: 'اختبار تسرّب 1 ساعة' },
    ],
    items: [
      'أنابيب نحاس / SCH 40 / SCH 80',
      'منظمات ثنائية المرحلة',
      'صمام سولينويد للسلامة',
      'قاطع طوارئ (ESD)',
      'اختبار تسرّب وتشغيل',
    ],
  },
  'cooking-equipment': { title: 'معدات الطهي', eyebrow: 'الفئة / 01',
    blurb: 'مواقد صناعية، أفران، قلّايات، صفائح طهي، شواية علوية — حارقات متينة، تحكم دقيق، إنتاج بمستوى المطاعم.',
    specs: [
      { k: 'الوقود', v: 'LPG / PNG / كهرباء' },
      { k: 'الحارق', v: 'حديد زهر متين' },
      { k: 'الهيكل', v: 'SS 304' },
    ],
    items: [
      'مواقد 1 / 2 / 4 / 6 شعلات',
      'أفران حمل وكومبي',
      'قلّايات (خزان مفرد/مزدوج)',
      'صفائح طهي وشواية علوية وفحم',
      'فروم بخار وحافظات حرارة',
    ],
  },
  'working-equipment': { title: 'معدات العمل', eyebrow: 'الفئة / 02',
    blurb: 'طاولات عمل، طاولات تحضير، رفوف تخزين، عربات — العمود الفقري لأي مطبخ.',
    specs: [
      { k: 'الارتفاع', v: '85 — 90 cm' },
      { k: 'سطح العمل', v: 'SS 304، 1.2 mm' },
      { k: 'الأرجل', v: 'أرجل قابلة للتعديل' },
    ],
    items: [
      'طاولات عمل (1 / 2 / 3 طبقات)',
      'طاولات تحضير بأدراج',
      'رفوف 4 طبقات (جدارية / مستقلة)',
      'عربات متعددة المستويات',
      'موزّعات وخزائن متحركة',
    ],
  },
  'washing-equipment': { title: 'معدات الغسيل', eyebrow: 'الفئة / 03',
    blurb: 'أحواض، غسالات صحون، أحواض نقع، عربات صحون — منطقة غسل فعالة وصحية.',
    specs: [
      { k: 'الحوض', v: 'مفرد / مزدوج / ثلاثي' },
      { k: 'التصريف', v: '1.5" — 2"' },
      { k: 'الحنفية', v: 'رشاش شطف مسبق' },
    ],
    items: [
      'أحواض (مفرد / مزدوج / ثلاثي)',
      'أحواض نقع للغسيل المسبق',
      'طاولات صحون داخل/خارج',
      'رفوف أكواب وصحون',
      'غسالات صحون تجارية (اختياري)',
    ],
  },
  'baking-equipment': { title: 'معدات الخبز', eyebrow: 'الفئة / 04',
    blurb: 'أفران أرضية، أفران دوارة، عجّانات، فرّادات عجين، مخمّرات — منظومة كاملة للخبز والمعجنات بمعايير صناعية.',
    specs: [
      { k: 'الحرارة', v: '50 — 350 °C' },
      { k: 'التحكم', v: 'رقمي + بخار' },
      { k: 'السعة', v: '1 — 16 صينية' },
    ],
    items: [
      'أفران أرضية (1 / 2 / 3 طوابق)',
      'أفران حمل دوارة',
      'عجّانات حلزونية / كوكبية',
      'فرّادات عجين ومقسّمات',
      'مخمّرات وأرفف تبريد',
    ],
  },
  'bar-display': { title: 'البار والعرض', eyebrow: 'الفئة / 05',
    blurb: 'كاونترات بار، آبار ثلج، براد عرض، محطات تزيين — واجهة تتكلم.',
    specs: [
      { k: 'السطح', v: 'SS 304 / سطح صلب' },
      { k: 'التبريد', v: 'ساكن / قسري' },
      { k: 'LED', v: 'دافئ 2700K اختياري' },
    ],
    items: [
      'كاونترات بار مخصصة',
      'آبار ثلج وقضبان سرعة',
      'براد عرض شوكيس',
      'محطات تزيين',
      'عرض كيك بإضاءة LED',
    ],
  },
  'instalasi-gas': { title: 'تركيب الغاز', eyebrow: 'الفئة / 06',
    blurb: 'أنابيب، منظمات، صمامات أمان، اختبار تسرب، تشغيل. آمن لتشغيل 12+ ساعة بلا توقف.',
    specs: [
      { k: 'الأنابيب', v: 'SCH 40 / SCH 80' },
      { k: 'الضغط', v: '20 — 40 mbar' },
      { k: 'السلامة', v: 'سولينويد + ESD' },
    ],
    items: [
      'أنابيب غاز SCH 40 / SCH 80',
      'منظمات ثنائية المرحلة',
      'صمامات سولينويد وأمان',
      'مانيفولد وتوزيع',
      'اختبار تسرّب + شهادة',
    ],
  },
  'fresh-air': { title: 'نظام الهواء النقي', eyebrow: 'الفئة / 07',
    blurb: 'هواء تعويضي، مراوح خطية، فلاتر، تحكم بضغط الغرفة. مطابخ باردة دون تسرب التكييف للقاعة.',
    specs: [
      { k: 'حجم الهواء', v: '500 — 5000 CFM' },
      { k: 'الفلتر', v: 'أوّلي + HEPA اختياري' },
      { k: 'التوازن', v: 'ضغط سالب' },
    ],
    items: [
      'وحدات هواء تعويضي',
      'مراوح خطية / سطحية',
      'فلاتر أوّلية و HEPA',
      'حساسات ضغط الغرفة',
      'موزّعات هواء وصمامات',
    ],
  },
  'ducting': { title: 'المجاري', eyebrow: 'الفئة / 08',
    blurb: 'مجاري مجلفنة وستانلس، صمامات حريق، فتحات تنظيف، مسار مرتب حتى مخرج السطح.',
    specs: [
      { k: 'المادة', v: 'مجلفن 0.6 / SS 0.8' },
      { k: 'الوصلات', v: 'TDF / فلانش' },
      { k: 'العزل', v: 'صوف زجاجي 25 mm اختياري' },
    ],
    items: [
      'مجاري مجلفنة وستانلس',
      'صمامات حريق وحجم',
      'فتحة تفتيش كل 3 م',
      'عزل حراري وصوتي',
      'مخارج سطحية / جدارية',
    ],
  },
};

const services_ko: ServiceMap = {
  'pillar-fabrikasi': { title: '맞춤 스테인리스 제작', eyebrow: '기둥 / 01',
    blurb: '워크 테이블, 싱크, 선반, 트롤리, 후드 — 모두 304/316 식품 등급, 데폭 워크숍에서 조립.',
    description: '초기 스케치부터 설치 완료까지. 사내 제작 팀이 주방 형상과 동선에 맞춰 맞춤형 스테인리스 — 워크 테이블, 싱크, 수납 선반, 트롤리, 후드 — 를 제작합니다.',
    specs: [
      { k: '소재', v: 'SS 201 / 304 / 316' },
      { k: '판 두께', v: '1.0 — 2.0 mm' },
      { k: '기준', v: '식품 등급 · NSF' },
      { k: '리드 타임', v: '7 — 21일' },
    ],
    items: [
      '워크 테이블(1 / 2 / 3단)',
      '싱크(단/이중/삼중)',
      '수납 선반과 식기 트롤리',
      '맞춤 후드(벽면 / 아일랜드)',
      '트롤리와 디스펜서 캐비닛',
    ],
  },
  'pillar-ducting': { title: '덕트 및 후드 설치', eyebrow: '기둥 / 02',
    blurb: '배기 후드, 갈바닐/스테인리스 덕트, 송풍기, 급기. 주방은 시원하게, 연기는 발생원에서 포집.',
    description: 'CFM 계산, 압력 손실 분석, 효율적인 라우팅으로 설계된 배기 후드와 덕트 시스템. 방화 댐퍼, 청소 접근부, 주방과 객석 간 압력 균형 포함.',
    specs: [
      { k: '후드 소재', v: 'SS 304 / 갈바닐' },
      { k: '덕트 직경', v: '8" — 24"' },
      { k: '송풍기', v: '인라인 / 원심형' },
      { k: '유지보수', v: '점검구' },
    ],
    items: [
      '벽면 / 아일랜드 / 백쉘프 후드',
      '갈바닐과 SS 304 덕트',
      '인라인 / 원심 송풍기',
      '보충 공기 시스템',
      '그리스 필터와 점검구',
    ],
  },
  'pillar-gas': { title: '상업용 가스 설치', eyebrow: '기둥 / 03',
    blurb: 'LPG/PNG 배관, 레귤레이터, 안전 밸브, 누출 시험 및 시운전. 소규모부터 대규모까지 높은 안전 기준.',
    description: 'SCH 40/80 배관, 2단 레귤레이터, 솔레노이드 밸브, 비상 차단 장치를 사용하는 상업용 가스. 가압 누출 시험, 시운전, 감사용 완전한 안전 문서를 포함합니다.',
    specs: [
      { k: '배관', v: 'SCH 40 / SCH 80' },
      { k: '압력', v: '20 — 40 mbar' },
      { k: '안전', v: '솔레노이드 + ESD' },
      { k: '시험', v: '1시간 누출 시험' },
    ],
    items: [
      '구리관 / SCH 40 / SCH 80 배관',
      '2단 레귤레이터',
      '안전 솔레노이드 밸브',
      '비상 차단 장치(ESD)',
      '누출 시험 및 시운전',
    ],
  },
  'cooking-equipment': { title: '쿠킹 장비', eyebrow: '카테고리 / 01',
    blurb: '산업용 스토브, 오븐, 프라이어, 그리들, 살라만더 — 견고한 버너, 정밀 제어, 레스토랑 수준의 출력.',
    specs: [
      { k: '연료', v: 'LPG / PNG / 전기' },
      { k: '버너', v: '중량급 주철' },
      { k: '본체', v: 'SS 304' },
    ],
    items: [
      '1 / 2 / 4 / 6구 스토브',
      '컨벡션 및 콤비 오븐',
      '딥 프라이어(단/이중 탱크)',
      '그리들, 살라만더, 차브로일러',
      '스티머와 베인 마리',
    ],
  },
  'working-equipment': { title: '워킹 장비', eyebrow: '카테고리 / 02',
    blurb: '워크 테이블, 준비대, 수납 선반, 트롤리 — 모든 주방 동선의 척추.',
    specs: [
      { k: '높이', v: '85 — 90 cm' },
      { k: '상판', v: 'SS 304, 1.2 mm' },
      { k: '다리', v: '조절식 불릿 풋' },
    ],
    items: [
      '워크 테이블(1 / 2 / 3단)',
      '서랍이 있는 준비대',
      '4단 선반(벽 / 스탠딩)',
      '다단 트롤리',
      '디스펜서와 모바일 캐비닛',
    ],
  },
  'washing-equipment': { title: '워싱 장비', eyebrow: '카테고리 / 03',
    blurb: '싱크, 식기세척기, 침지조, 식기 트롤리 — 효율적이고 위생적인 세척 구역.',
    specs: [
      { k: '볼', v: '단/이중/삼중' },
      { k: '배수', v: '1.5" — 2"' },
      { k: '수전', v: '예비 헹굼 스프레이' },
    ],
    items: [
      '싱크(단/이중/삼중)',
      '예비 세척 침지조',
      '식기 테이블(인/아웃)',
      '글라스와 식기 랙',
      '상업용 식기세척기(옵션)',
    ],
  },
  'baking-equipment': { title: '베이킹 장비', eyebrow: '카테고리 / 04',
    blurb: '데크 오븐, 로터리, 믹서, 도우 시터, 발효기 — 산업 수준의 완성된 페이스트리·빵 워크플로우.',
    specs: [
      { k: '온도', v: '50 — 350 °C' },
      { k: '제어', v: '디지털 + 스팀' },
      { k: '용량', v: '1 — 16 트레이' },
    ],
    items: [
      '데크 오븐(1 / 2 / 3단)',
      '로터리 컨벡션 오븐',
      '스파이럴 / 플래너터리 믹서',
      '도우 시터와 디바이더',
      '발효기와 냉각 랙',
    ],
  },
  'bar-display': { title: '바 및 디스플레이 장비', eyebrow: '카테고리 / 05',
    blurb: '바 카운터, 아이스 웰, 디스플레이 칠러, 가니쉬 스테이션 — 말하는 프론트.',
    specs: [
      { k: '상판', v: 'SS 304 / 솔리드 서피스' },
      { k: '냉각', v: '정적 / 강제' },
      { k: 'LED', v: '옵션 웜 2700K' },
    ],
    items: [
      '맞춤 바 카운터',
      '아이스 웰과 스피드 레일',
      '디스플레이 칠러 쇼케이스',
      '가니쉬 스테이션',
      'LED 케이크 디스플레이',
    ],
  },
  'instalasi-gas': { title: '가스 설치', eyebrow: '카테고리 / 06',
    blurb: '배관, 레귤레이터, 안전 밸브, 누출 시험, 시운전. 12시간 이상 무중단 영업도 안전합니다.',
    specs: [
      { k: '배관', v: 'SCH 40 / SCH 80' },
      { k: '압력', v: '20 — 40 mbar' },
      { k: '안전', v: '솔레노이드 + ESD' },
    ],
    items: [
      'SCH 40 / SCH 80 가스 배관',
      '2단 레귤레이터',
      '솔레노이드와 안전 밸브',
      '매니폴드와 분배',
      '누출 시험 + 인증서',
    ],
  },
  'fresh-air': { title: '급기 시스템', eyebrow: '카테고리 / 07',
    blurb: '보충 공기, 인라인 팬, 필터, 실내 압력 제어. 에어컨이 객석으로 새지 않으면서 주방은 시원하게.',
    specs: [
      { k: '풍량', v: '500 — 5000 CFM' },
      { k: '필터', v: '프리 + HEPA 옵션' },
      { k: '균형', v: '음압' },
    ],
    items: [
      '보충 공기 유닛',
      '인라인 / 루프 팬',
      '프리·HEPA 필터',
      '실내 압력 센서',
      '디퓨저와 댐퍼',
    ],
  },
  'ducting': { title: '덕트', eyebrow: '카테고리 / 08',
    blurb: '갈바닐 및 스테인리스 덕트, 방화 댐퍼, 청소 접근부, 옥상 배출구까지 깔끔한 배관.',
    specs: [
      { k: '소재', v: '갈바닐 0.6 / SS 0.8' },
      { k: '접합', v: 'TDF / 플랜지' },
      { k: '단열', v: '글라스울 25mm 옵션' },
    ],
    items: [
      '갈바닐 및 스테인리스 덕트',
      '방화 및 풍량 댐퍼',
      '3m마다 점검구',
      '단열 및 흡음',
      '옥상 / 측벽 배출구',
    ],
  },
};

const servicesByLocale: Record<Locale, ServiceMap> = {
  id: services_id, en: services_en, zh: services_zh, ja: services_ja, ko: services_ko, ar: services_ar,
};

export function serviceCopy(locale: Locale, slug: string): ServiceCopy | undefined {
  return servicesByLocale[locale]?.[slug] ?? servicesByLocale.id[slug];
}

export function servicesAll(locale: Locale): ServiceMap {
  return { ...servicesByLocale.id, ...servicesByLocale[locale] };
}

/* ----------------------------- Static page bits ----------------------- */

export interface AboutCopy {
  hero: { num: string; title: string; lead: (legalName: string, year: number) => string };
  story: {
    num1: string; h1: string; p1: (district: string, city: string) => string; p2: string; strong: string;
    num2: string; h2: string; items: { k: string; v: string }[];
  };
  strip: { num: string; h: string; p1: string };
  values: { num: string; h: string; items: { n: string; h: string; p: string }[] };
  milestones: { num: string; h: string; items: { y: string; t: string; d: string }[] };
  cta: { num: string; eyebrow: string; title: string; body: string };
}

export const aboutCopy: Record<Locale, AboutCopy> = {
  id: {
    hero: { num: '— / Tentang', title: 'Sebuah workshop. Bukan template.',
      lead: (legal, year) => `${legal} beroperasi di Depok sejak ${year}. Kami fabrikasi peralatan stainless untuk dapur komersial — restoran, hotel, cloud kitchen, catering, bar — sambil menangani ducting hood dan instalasi gas.` },
    story: {
      num1: '01 / Cerita', h1: 'Berawal dari satu mesin bending.',
      p1: (district, city) => `Pendiri Solusi Dapur Restoran memulai workshop kecil di ${district}, ${city}, dengan satu mesin bending dan dua tukang las. Order pertama: working table & sink untuk warung Padang. Dari situ, jaringan klien tumbuh organik — restoran, hotel, cloud kitchen.`,
      p2: 'Pelajaran sepuluh tahun di workshop sederhana: ',
      strong: 'material yang tepat, sambungan rapi, dan dokumen lengkap',
      num2: '02 / Kapabilitas', h2: 'Tiga lini, satu workshop.',
      items: [
        { k: 'Fabrikasi stainless 201/304/316', v: 'Working table, sink, hood, trolley, custom' },
        { k: 'Ducting & fresh air', v: 'Galvanil, SS 304, blower inline/centrifugal' },
        { k: 'Gas LPG/PNG', v: 'SCH 40/80, regulator, safety, leak test' },
        { k: 'Konsultasi & desain 3D', v: 'Layout 2D + render 3D, gratis untuk klien' },
      ],
    },
    strip: { num: '03 / Workshop', h: 'Tapos · Depok.', p1: 'Workshop produksi kami di Tapos, Depok — area light-industrial selatan Jakarta. Anda dipersilakan datang melihat proses fabrikasi; kami suka klien yang peduli detail.' },
    values: { num: '04 / Pegangan', h: 'Empat hal yang kami pegang.', items: [
      { n: '01', h: 'Material yang tepat', p: 'Bukan stainless paling murah — tapi yang sesuai fungsi. 304 untuk basah, 316 untuk lingkungan keras.' },
      { n: '02', h: 'Sambungan rapi', p: 'Las penuh, gerinda halus, brushed finish. Tidak ada celah air, tidak ada sarang bakteri.' },
      { n: '03', h: 'Satu titik kontak', p: 'Satu PM dari konsultasi sampai serah terima. Anda tidak ditarik antar kontraktor.' },
      { n: '04', h: 'Dokumen lengkap', p: 'Layout, P&ID gas, leak test report, manual operasional. Bukan pasang-tinggal.' },
    ] },
    milestones: { num: '05 / Linimasa', h: 'Sepuluh tahun, dalam beberapa baris.', items: [
      { y: '2016', t: 'Workshop dibuka', d: 'Mulai dengan satu mesin bending dan dua tukang las stainless di Depok.' },
      { y: '2018', t: 'Spesialisasi ducting', d: 'Menambah kapabilitas ducting & exhaust hood untuk dapur restoran skala menengah.' },
      { y: '2020', t: 'Sertifikasi gas komersil', d: 'Lisensi instalasi LPG/PNG; tim safety bersertifikat.' },
      { y: '2022', t: '100+ proyek selesai', d: 'Restoran, hotel, dan cloud kitchen di lebih dari 12 kota di Indonesia.' },
      { y: '2024', t: 'Layanan desain 3D', d: 'Konsultasi gratis + desain layout 3D untuk klien fabrikasi.' },
      { y: '2026', t: 'Workshop Tapos diperluas', d: 'Workshop produksi diperluas; kapasitas kini 30+ unit per bulan.' },
    ] },
    cta: { num: '06 / Kontak', eyebrow: 'Kunjungi workshop', title: 'Lihat sendiri proses fabrikasi.',
      body: 'Anda dipersilakan datang ke workshop kami di Tapos, Depok. Kami suka klien yang peduli detail — tiap tahap, dari cutting sampai brushing, terbuka untuk dilihat.' },
  },
  en: {
    hero: { num: '— / About', title: 'A workshop. Not a template.',
      lead: (legal, year) => `${legal} has been operating in Depok since ${year}. We fabricate stainless steel equipment for commercial kitchens — restaurants, hotels, cloud kitchens, caterers, bars — and handle ducting hoods and gas installation alongside.` },
    story: {
      num1: '01 / Story', h1: 'It started with one bending machine.',
      p1: (district, city) => `The founder of Solusi Dapur Restoran started a small workshop in ${district}, ${city}, with one bending machine and two welders. First order: a work table & sink for a Padang food stall. From there, the client network grew organically — restaurants, hotels, cloud kitchens.`,
      p2: 'Lesson from a decade in a humble workshop: ',
      strong: 'the right material, clean joints, and complete documentation',
      num2: '02 / Capability', h2: 'Three lines, one workshop.',
      items: [
        { k: 'Stainless 201/304/316 fabrication', v: 'Work tables, sinks, hoods, trolleys, custom' },
        { k: 'Ducting & fresh air', v: 'Galvanil, SS 304, inline/centrifugal blowers' },
        { k: 'LPG/PNG gas', v: 'SCH 40/80, regulators, safety, leak test' },
        { k: 'Consultation & 3D design', v: '2D layout + 3D render, free for clients' },
      ],
    },
    strip: { num: '03 / Workshop', h: 'Tapos · Depok.', p1: "Our production workshop is in Tapos, Depok — a light-industrial area south of Jakarta. You're welcome to visit and watch the fabrication process; we like clients who care about the detail." },
    values: { num: '04 / What We Hold To', h: 'Four things we stand by.', items: [
      { n: '01', h: 'The right material', p: "Not the cheapest stainless — the one that fits the function. 304 for wet, 316 for harsh environments." },
      { n: '02', h: 'Clean joints', p: 'Full welds, smooth grind, brushed finish. No water gaps, no bacteria reservoirs.' },
      { n: '03', h: 'One point of contact', p: "A single PM from consultation through handover. You're not pulled between contractors." },
      { n: '04', h: 'Complete documents', p: 'Layout, gas P&ID, leak test report, operations manual. Not just install and leave.' },
    ] },
    milestones: { num: '05 / Timeline', h: 'A decade, in a handful of rows.', items: [
      { y: '2016', t: 'Workshop opens', d: 'Started with one bending machine and two stainless welders in Depok.' },
      { y: '2018', t: 'Ducting specialty added', d: 'Added ducting & exhaust hood capability for mid-scale restaurant kitchens.' },
      { y: '2020', t: 'Commercial gas certification', d: 'LPG/PNG installation license; certified safety team.' },
      { y: '2022', t: '100+ projects completed', d: 'Restaurants, hotels, and cloud kitchens across more than 12 cities in Indonesia.' },
      { y: '2024', t: '3D-design service launched', d: 'Free consultation + 3D layout design for fabrication clients.' },
      { y: '2026', t: 'Tapos workshop expanded', d: 'Production workshop scaled up; capacity now 30+ units per month.' },
    ] },
    cta: { num: '06 / Contact', eyebrow: 'Visit the workshop', title: 'See the fabrication process for yourself.',
      body: "You're welcome to visit our workshop in Tapos, Depok. We like clients who care about the detail — every stage, from cutting through brushing, is open to view." },
  },
  zh: {
    hero: { num: '— / 关于', title: '一座工坊。不是模板。',
      lead: (legal, year) => `${legal} 自 ${year} 年起在德波克运营。我们为商用厨房 — 餐厅、酒店、云厨房、餐饮、酒吧 — 定制不锈钢设备,并同时承接排烟管道与燃气安装。` },
    story: {
      num1: '01 / 故事', h1: '始于一台折弯机。',
      p1: (district, city) => `Solusi Dapur Restoran 的创始人在 ${city} ${district} 区开始了一个小工坊,只有一台折弯机和两名焊工。第一单:为一家巴东餐馆做的工作台和水槽。客户网络由此自然成长 — 餐厅、酒店、云厨房。`,
      p2: '在朴素工坊里十年的经验告诉我们:',
      strong: '正确的材料、整洁的焊缝和完整的文档',
      num2: '02 / 能力', h2: '三条线,一个工坊。',
      items: [
        { k: '不锈钢 201/304/316 制造', v: '工作台、水槽、抽油烟机、推车、定制' },
        { k: '管道与新风', v: '镀锌、SS 304、管道/离心风机' },
        { k: 'LPG/PNG 燃气', v: 'SCH 40/80、调压器、安全、泄漏测试' },
        { k: '咨询与 3D 设计', v: '2D 平面 + 3D 渲染,客户免费' },
      ],
    },
    strip: { num: '03 / 工坊', h: 'Tapos · 德波克。', p1: '我们的生产工坊位于德波克 Tapos — 雅加达南部的轻工业区。欢迎来现场参观制造过程;我们喜欢关注细节的客户。' },
    values: { num: '04 / 坚持', h: '我们坚守的四件事。', items: [
      { n: '01', h: '合适的材料', p: '不是最便宜的不锈钢 — 而是适合功能的材料。304 用于湿区,316 用于恶劣环境。' },
      { n: '02', h: '整洁的焊缝', p: '满焊、细磨、拉丝处理。没有缝隙,没有细菌温床。' },
      { n: '03', h: '一个对接人', p: '一位 PM 从咨询到交付全程跟进。客户不会在多个分包商之间被推来推去。' },
      { n: '04', h: '完整的文档', p: '布局图、燃气 P&ID、泄漏测试报告、操作手册。绝不安装完就走。' },
    ] },
    milestones: { num: '05 / 时间线', h: '十年,几行字。', items: [
      { y: '2016', t: '工坊开张', d: '在德波克从一台折弯机和两名不锈钢焊工开始。' },
      { y: '2018', t: '管道专业化', d: '为中型餐厅厨房新增管道与排烟罩能力。' },
      { y: '2020', t: '商用燃气认证', d: 'LPG/PNG 安装许可证;经过认证的安全团队。' },
      { y: '2022', t: '完成 100+ 项目', d: '遍及印尼 12 个以上城市的餐厅、酒店和云厨房。' },
      { y: '2024', t: '推出 3D 设计服务', d: '为制造客户提供免费咨询 + 3D 布局设计。' },
      { y: '2026', t: 'Tapos 工坊扩建', d: '生产工坊扩容;月产能 30+ 台。' },
    ] },
    cta: { num: '06 / 联系', eyebrow: '参观工坊', title: '亲眼看看制造过程。',
      body: '欢迎莅临我们位于德波克 Tapos 的工坊。我们喜欢关注细节的客户 — 从切割到拉丝,每一道工序都对您开放。' },
  },
  ja: {
    hero: { num: '— / 会社案内', title: '工房。テンプレートではなく。',
      lead: (legal, year) => `${legal} は ${year} 年からデポックで操業しています。レストラン、ホテル、クラウドキッチン、ケータリング、バーといった業務用キッチン向けにステンレス機器を製作し、ダクトフードやガス工事も併せて手掛けます。` },
    story: {
      num1: '01 / 物語', h1: '一台の曲げ機から始まった。',
      p1: (district, city) => `Solusi Dapur Restoran の創業者は、${city} の ${district} に小さな工房を開きました。曲げ機 1 台と溶接工 2 名でのスタートです。最初の受注はパダン料理店向けのワークテーブルとシンク。そこから取引先は自然と広がりました — レストラン、ホテル、クラウドキッチン。`,
      p2: '質素な工房で過ごした 10 年が教えてくれたこと: ',
      strong: '適切な材料、整った接合部、完全な書類',
      num2: '02 / 能力', h2: '3 つのライン、1 つの工房。',
      items: [
        { k: 'ステンレス 201/304/316 製作', v: 'ワークテーブル、シンク、フード、トロリー、カスタム' },
        { k: 'ダクト・給気', v: '亜鉛、SS 304、インライン/遠心ブロワー' },
        { k: 'LPG/PNG ガス', v: 'SCH 40/80、レギュレータ、安全、漏洩試験' },
        { k: '相談・3D 設計', v: '2D レイアウト + 3D レンダー、お客様には無料' },
      ],
    },
    strip: { num: '03 / 工房', h: 'Tapos · デポック。', p1: 'デポック・Tapos に生産工房があります — ジャカルタ南部の軽工業エリア。製作工程をぜひご見学ください。細部にこだわるお客様を歓迎します。' },
    values: { num: '04 / 守ること', h: '我々が貫く 4 つのこと。', items: [
      { n: '01', h: '適切な材料', p: '最も安いステンレスではなく、用途に合うものを。湿潤部は 304、過酷環境は 316。' },
      { n: '02', h: '整った接合部', p: '完全溶接、滑らかな研磨、ヘアライン仕上げ。水の溜まる隙間も菌の温床もなし。' },
      { n: '03', h: '一人の窓口', p: '相談から引渡しまで専属 PM。複数の業者間で振り回されません。' },
      { n: '04', h: '完備した書類', p: 'レイアウト、ガス P&ID、漏洩試験レポート、運用マニュアル。設置して終わりではありません。' },
    ] },
    milestones: { num: '05 / 沿革', h: '10 年を、わずか数行で。', items: [
      { y: '2016', t: '工房開業', d: 'デポックで曲げ機 1 台、ステンレス溶接工 2 名でスタート。' },
      { y: '2018', t: 'ダクト分野追加', d: '中規模レストラン向けにダクト・排気フード能力を追加。' },
      { y: '2020', t: '業務用ガス認証取得', d: 'LPG/PNG 設置ライセンス取得、認定された安全チーム。' },
      { y: '2022', t: '100 件超の実績', d: 'インドネシア 12 都市以上のレストラン、ホテル、クラウドキッチン。' },
      { y: '2024', t: '3D 設計サービス開始', d: '製作客様向けの相談無料 + 3D レイアウト設計。' },
      { y: '2026', t: 'Tapos 工房拡張', d: '生産工房を拡張、生産能力は月 30 台超に。' },
    ] },
    cta: { num: '06 / お問い合わせ', eyebrow: '工房見学', title: '製作工程をご自身の目で。',
      body: 'デポック・Tapos の工房へぜひお越しください。細部に気を配るお客様を歓迎します — 切断から研磨まですべての工程を公開しています。' },
  },
  ko: {
    hero: { num: '— / 회사 소개', title: '워크숍. 템플릿이 아닙니다.',
      lead: (legal, year) => `${legal}은 ${year}년부터 데폭에서 운영해 왔습니다. 레스토랑, 호텔, 클라우드 키친, 케이터링, 바와 같은 상업용 주방을 위한 스테인리스 장비를 제작하며, 덕트 후드와 가스 설치도 함께 처리합니다.` },
    story: {
      num1: '01 / 이야기', h1: '한 대의 절곡기에서 시작되었습니다.',
      p1: (district, city) => `Solusi Dapur Restoran의 창업자는 ${city}의 ${district}에서 절곡기 한 대와 용접공 두 명으로 작은 워크숍을 시작했습니다. 첫 주문: 파당 음식점을 위한 워크 테이블과 싱크. 거기서부터 고객 네트워크는 자연스럽게 성장했습니다 — 레스토랑, 호텔, 클라우드 키친.`,
      p2: '소박한 워크숍에서 보낸 10년의 교훈: ',
      strong: '적합한 소재, 깔끔한 접합부, 완전한 문서',
      num2: '02 / 역량', h2: '세 라인, 하나의 워크숍.',
      items: [
        { k: '스테인리스 201/304/316 제작', v: '워크 테이블, 싱크, 후드, 트롤리, 맞춤' },
        { k: '덕트 및 급기', v: '갈바닐, SS 304, 인라인/원심 송풍기' },
        { k: 'LPG/PNG 가스', v: 'SCH 40/80, 레귤레이터, 안전, 누출 시험' },
        { k: '상담 및 3D 설계', v: '2D 평면도 + 3D 렌더, 고객 무료' },
      ],
    },
    strip: { num: '03 / 워크숍', h: 'Tapos · 데폭.', p1: '저희 생산 워크숍은 자카르타 남쪽의 경공업 지역인 데폭 Tapos에 있습니다. 제작 과정을 직접 보러 오시는 것을 환영합니다 — 디테일에 신경 쓰는 고객을 좋아합니다.' },
    values: { num: '04 / 우리가 지키는 것', h: '우리가 지키는 네 가지.', items: [
      { n: '01', h: '적합한 소재', p: '가장 저렴한 스테인리스가 아닌, 용도에 맞는 소재. 습식은 304, 가혹한 환경은 316.' },
      { n: '02', h: '깔끔한 접합부', p: '완전 용접, 매끄러운 연마, 헤어라인 마감. 물 고임 없음, 박테리아 저장소 없음.' },
      { n: '03', h: '단일 연락 창구', p: '상담부터 인계까지 단일 PM. 여러 하청업체 사이에서 휘둘리지 않습니다.' },
      { n: '04', h: '완전한 문서', p: '도면, 가스 P&ID, 누출 시험 보고서, 운영 매뉴얼. 설치만 하고 떠나지 않습니다.' },
    ] },
    milestones: { num: '05 / 타임라인', h: '10년, 몇 줄에 담아.', items: [
      { y: '2016', t: '워크숍 오픈', d: '데폭에서 절곡기 한 대와 스테인리스 용접공 두 명으로 시작.' },
      { y: '2018', t: '덕트 전문성 추가', d: '중규모 레스토랑 주방을 위한 덕트 및 배기 후드 역량 추가.' },
      { y: '2020', t: '상업용 가스 인증', d: 'LPG/PNG 설치 면허 및 인증된 안전 팀.' },
      { y: '2022', t: '100건 이상 프로젝트 완료', d: '인도네시아 12개 이상 도시의 레스토랑, 호텔, 클라우드 키친.' },
      { y: '2024', t: '3D 설계 서비스 시작', d: '제작 고객을 위한 무료 상담과 3D 레이아웃 설계.' },
      { y: '2026', t: 'Tapos 워크숍 확장', d: '생산 워크숍 확장; 월 30대 이상 생산 능력.' },
    ] },
    cta: { num: '06 / 문의', eyebrow: '워크숍 방문', title: '제작 과정을 직접 확인하세요.',
      body: '데폭 Tapos에 있는 저희 워크숍을 방문하실 수 있습니다. 디테일에 신경 쓰는 고객을 환영합니다 — 절단부터 연마까지 모든 단계가 공개되어 있습니다.' },
  },
  ar: {
    hero: { num: '— / من نحن', title: 'ورشة. لا قالب.',
      lead: (legal, year) => `${legal} تعمل في ديبوك منذ عام ${year}. نصنع معدات الستانلس للمطابخ التجارية — مطاعم وفنادق ومطابخ سحابية ومتعهدي طعام وبارات — ونتولى أيضاً تركيب الشفاطات والمجاري والغاز.` },
    story: {
      num1: '01 / القصة', h1: 'بدأت بآلة ثني واحدة.',
      p1: (district, city) => `بدأ مؤسس Solusi Dapur Restoran ورشة صغيرة في ${district} بـ ${city}، بآلة ثني واحدة وعاملي لحام. أول طلب: طاولة عمل وحوض لمطعم بادانغ. ومن هناك نمت شبكة العملاء طبيعياً — مطاعم وفنادق ومطابخ سحابية.`,
      p2: 'درس عقد في ورشة متواضعة: ',
      strong: 'المادة الصحيحة والوصلات النظيفة والوثائق الكاملة',
      num2: '02 / القدرات', h2: 'ثلاثة خطوط، ورشة واحدة.',
      items: [
        { k: 'تصنيع ستانلس 201/304/316', v: 'طاولات عمل، أحواض، شفاطات، عربات، مخصص' },
        { k: 'مجاري وهواء نقي', v: 'مجلفن، SS 304، مراوح خطية/طاردة' },
        { k: 'غاز LPG/PNG', v: 'SCH 40/80، منظمات، أمان، اختبار تسرب' },
        { k: 'استشارات وتصميم 3D', v: 'مخطط 2D + رندر 3D، مجاناً للعملاء' },
      ],
    },
    strip: { num: '03 / الورشة', h: 'تابوس · ديبوك.', p1: 'ورشة الإنتاج في تابوس، ديبوك — منطقة صناعية خفيفة جنوب جاكرتا. ندعوك للزيارة ومشاهدة عملية التصنيع؛ نحب العملاء الذين يهتمون بالتفاصيل.' },
    values: { num: '04 / ما نلتزم به', h: 'أربعة أمور نقف خلفها.', items: [
      { n: '01', h: 'المادة الصحيحة', p: 'ليس الأرخص بل المناسب للوظيفة. 304 للأماكن الرطبة، 316 للبيئات القاسية.' },
      { n: '02', h: 'وصلات نظيفة', p: 'لحامات كاملة، صنفرة ناعمة، نهاية مصقولة. لا فجوات ماء ولا خزانات بكتيريا.' },
      { n: '03', h: 'نقطة اتصال واحدة', p: 'مدير مشروع واحد من الاستشارة إلى التسليم. لا تشتت بين مقاولين.' },
      { n: '04', h: 'وثائق كاملة', p: 'مخطط، P&ID للغاز، تقرير اختبار التسرب، دليل تشغيل. ليس فقط التركيب والمغادرة.' },
    ] },
    milestones: { num: '05 / الجدول الزمني', h: 'عقد، في أسطر معدودة.', items: [
      { y: '2016', t: 'افتتاح الورشة', d: 'البداية بآلة ثني واحدة وعاملي لحام ستانلس في ديبوك.' },
      { y: '2018', t: 'إضافة تخصص المجاري', d: 'إضافة قدرة المجاري والشفاطات للمطابخ متوسطة الحجم.' },
      { y: '2020', t: 'شهادة الغاز التجاري', d: 'رخصة تركيب LPG/PNG؛ فريق أمان معتمد.' },
      { y: '2022', t: 'أكثر من 100 مشروع', d: 'مطاعم وفنادق ومطابخ سحابية في 12+ مدينة بإندونيسيا.' },
      { y: '2024', t: 'إطلاق خدمة التصميم 3D', d: 'استشارة مجانية + تصميم 3D لعملاء التصنيع.' },
      { y: '2026', t: 'توسيع ورشة تابوس', d: 'توسعة ورشة الإنتاج؛ السعة الآن 30+ وحدة شهرياً.' },
    ] },
    cta: { num: '06 / تواصل', eyebrow: 'زر الورشة', title: 'شاهد عملية التصنيع بنفسك.',
      body: 'مرحب بك في ورشتنا في تابوس، ديبوك. نحب العملاء الذين يهتمون بالتفاصيل — كل مرحلة، من القطع حتى الصقل، مفتوحة للمعاينة.' },
  },
};

/* ----------------------------- Services index page ------------------- */

export interface ServicesIndexCopy {
  hero: { num: string; titleHtml: string; lead: string };
  pillars: { num: string; h: string; cta: string; hint: string };
  cats: { num: string; h: string; lead: string; cta: string };
  cta: { num: string; eyebrow: string; title: string; body: string };
}

export const servicesIndexCopy: Record<Locale, ServicesIndexCopy> = {
  id: {
    hero: { num: '— / Layanan', titleHtml: 'Tiga pilar.<br/>Delapan kategori.',
      lead: 'Dari tiga pilar besar (fabrikasi, ducting, gas) sampai kategori alat spesifik. Tiap halaman membawa spec, daftar item, dan tombol WhatsApp dengan pesan ter-prefil.' },
    pillars: { num: '01 / Pilar', h: 'Tiga lini, satu workshop.', cta: 'Pelajari', hint: 'Hover untuk foto' },
    cats: { num: '02 / Kategori', h: 'Delapan kategori alat.', lead: 'Klik kategori untuk melihat spec lengkap, daftar item, dan tombol WhatsApp dengan pesan ter-prefil.', cta: 'Pelajari' },
    cta: { num: '03 / Diskusi', eyebrow: 'Brief Anda', title: 'Belum yakin mulai dari mana?',
      body: 'Kirim foto/sketsa lokasi dan kapasitas yang ditarget. Kami balas dalam 24 jam dengan rekomendasi pilar/kategori yang relevan.' },
  },
  en: {
    hero: { num: '— / Services', titleHtml: 'Three pillars.<br/>Eight categories.',
      lead: 'From the three big pillars (fabrication, ducting, gas) down to specific equipment categories. Each page carries spec, item lists, and a WhatsApp button with a pre-filled message.' },
    pillars: { num: '01 / Pillars', h: 'Three lines, one workshop.', cta: 'Learn more', hint: 'Hover for photo' },
    cats: { num: '02 / Categories', h: 'Eight equipment categories.', lead: 'Click a category for full spec, item list, and a WhatsApp button with a pre-filled message.', cta: 'Learn more' },
    cta: { num: '03 / Discussion', eyebrow: 'Your brief', title: 'Not sure where to start?',
      body: "Send photos or a sketch of the location and the capacity you're targeting. We'll reply within 24 hours with relevant pillar/category recommendations." },
  },
  zh: {
    hero: { num: '— / 服务', titleHtml: '三大支柱。<br/>八大类别。',
      lead: '从三大支柱(制造、管道、燃气)细化到具体设备类别。每个页面都包含规格、项目列表,以及预填消息的 WhatsApp 按钮。' },
    pillars: { num: '01 / 支柱', h: '三条线,一个工坊。', cta: '了解更多', hint: '悬停查看照片' },
    cats: { num: '02 / 类别', h: '八大设备类别。', lead: '点击类别查看完整规格、项目清单和带预填消息的 WhatsApp 按钮。', cta: '了解更多' },
    cta: { num: '03 / 沟通', eyebrow: '您的需求', title: '不确定从哪里开始?',
      body: '发送现场照片或草图以及目标容量。我们将在 24 小时内回复相关支柱/类别推荐。' },
  },
  ja: {
    hero: { num: '— / サービス', titleHtml: '3 つの柱。<br/>8 つのカテゴリー。',
      lead: '3 つの大きな柱(製作・ダクト・ガス)から個別の設備カテゴリーまで。各ページには仕様、品目一覧、テキスト入力済みの WhatsApp ボタンを掲載しています。' },
    pillars: { num: '01 / 柱', h: '3 つのライン、1 つの工房。', cta: '詳しく見る', hint: 'ホバーで写真表示' },
    cats: { num: '02 / カテゴリー', h: '8 つの設備カテゴリー。', lead: '各カテゴリーをクリックすると、詳細仕様、品目一覧、テキスト入力済みの WhatsApp ボタンが表示されます。', cta: '詳しく見る' },
    cta: { num: '03 / ご相談', eyebrow: 'ブリーフ', title: 'どこから始めるか分からない?',
      body: '現場の写真・スケッチと目標容量をお送りください。24 時間以内に該当する柱/カテゴリーの提案を返信します。' },
  },
  ko: {
    hero: { num: '— / 서비스', titleHtml: '세 개의 기둥.<br/>여덟 카테고리.',
      lead: '세 가지 큰 기둥(제작, 덕트, 가스)부터 구체적인 장비 카테고리까지. 각 페이지에는 사양, 품목 목록, 사전 작성된 메시지가 있는 WhatsApp 버튼이 포함되어 있습니다.' },
    pillars: { num: '01 / 기둥', h: '세 라인, 하나의 워크숍.', cta: '자세히 보기', hint: '호버하여 사진 보기' },
    cats: { num: '02 / 카테고리', h: '여덟 가지 장비 카테고리.', lead: '카테고리를 클릭하여 전체 사양, 품목 목록, 사전 작성된 메시지가 있는 WhatsApp 버튼을 확인하세요.', cta: '자세히 보기' },
    cta: { num: '03 / 상담', eyebrow: '요구사항', title: '어디서부터 시작해야 할지 모르세요?',
      body: '현장 사진이나 스케치, 목표 용량을 보내주세요. 24시간 이내에 적절한 기둥/카테고리 추천으로 답변드립니다.' },
  },
  ar: {
    hero: { num: '— / الخدمات', titleHtml: 'ثلاثة أركان.<br/>ثماني فئات.',
      lead: 'من الأركان الثلاثة الكبرى (تصنيع، مجاري، غاز) إلى فئات معدات محددة. كل صفحة تحمل المواصفات، قوائم الأصناف، وزر واتساب برسالة جاهزة.' },
    pillars: { num: '01 / الأركان', h: 'ثلاثة خطوط، ورشة واحدة.', cta: 'اعرف المزيد', hint: 'مرر للصورة' },
    cats: { num: '02 / الفئات', h: 'ثماني فئات للمعدات.', lead: 'انقر على فئة لعرض المواصفات الكاملة وقائمة الأصناف وزر واتساب برسالة جاهزة.', cta: 'اعرف المزيد' },
    cta: { num: '03 / المحادثة', eyebrow: 'متطلباتك', title: 'لست متأكداً من أين تبدأ؟',
      body: 'أرسل صور أو رسومات للموقع والطاقة المستهدفة. سنرد خلال 24 ساعة بترشيحات الأركان/الفئات المناسبة.' },
  },
};

/* ----------------------------- Services [slug] page ------------------ */

export interface ServiceDetailCopy {
  askPrefix: string;       /* "Ask about " — concatenated with title */
  allCategories: string;   /* "← All Categories" */
  spec: string;
  specTitle: string;
  gallery: string;
  galleryTitle: string;
  galleryLead: string;
  items: string;
  itemsTitle: string;
  ask: string;             /* "Ask ›" — short button */
  more: string;
  otherPillars: string;
  otherCategories: string;
  briefFor: string;        /* "Brief for " */
  ctaTitle: string;
  ctaBody: string;
}

export const serviceDetailCopy: Record<Locale, ServiceDetailCopy> = {
  id: { askPrefix: 'Tanya tentang ', allCategories: '← Semua Kategori', spec: '/ Spec', specTitle: 'Spec teknis.',
    gallery: '/ Gallery', galleryTitle: 'Sample produk.',
    galleryLead: 'Beberapa item yang sudah kami fabrikasi untuk klien — variasi ukuran, konfigurasi, dan finish.',
    items: '/ Item', itemsTitle: 'Item yang kami fabrikasi.', ask: 'Tanya ›',
    more: '/ Lainnya', otherPillars: 'Pilar lainnya.', otherCategories: 'Kategori lainnya.',
    briefFor: 'Brief untuk ', ctaTitle: 'Kirim ukuran & jumlah.',
    ctaBody: 'Sertakan dimensi ruang, kapasitas yang ditarget, dan deadline instalasi. Tim kami balas dengan opsi & estimasi dalam 24 jam.' },
  en: { askPrefix: 'Ask about ', allCategories: '← All Categories', spec: '/ Spec', specTitle: 'Technical spec.',
    gallery: '/ Gallery', galleryTitle: 'Sample products.',
    galleryLead: "A few of the items we've fabricated for clients — variations of size, configuration, and finish.",
    items: '/ Items', itemsTitle: 'Items we fabricate.', ask: 'Ask ›',
    more: '/ More', otherPillars: 'Other pillars.', otherCategories: 'Other categories.',
    briefFor: 'Brief for ', ctaTitle: 'Send sizes & quantities.',
    ctaBody: 'Include space dimensions, target capacity, and your installation deadline. Our team replies with options & estimate within 24 hours.' },
  zh: { askPrefix: '咨询 ', allCategories: '← 全部类别', spec: '/ 规格', specTitle: '技术规格。',
    gallery: '/ 画廊', galleryTitle: '产品样例。',
    galleryLead: '我们为客户制造的部分产品 — 尺寸、配置和表面处理的不同变体。',
    items: '/ 项目', itemsTitle: '我们制造的项目。', ask: '咨询 ›',
    more: '/ 更多', otherPillars: '其他支柱。', otherCategories: '其他类别。',
    briefFor: '针对 ', ctaTitle: '发送尺寸和数量。',
    ctaBody: '包括空间尺寸、目标容量和安装截止日期。我们的团队将在 24 小时内回复方案和报价。' },
  ja: { askPrefix: 'について問い合わせる: ', allCategories: '← すべてのカテゴリー', spec: '/ 仕様', specTitle: '技術仕様。',
    gallery: '/ ギャラリー', galleryTitle: '製品サンプル。',
    galleryLead: 'お客様向けに製作した一部の品目 — サイズ、構成、仕上げのバリエーション。',
    items: '/ 品目', itemsTitle: '製作する品目。', ask: '問合せ ›',
    more: '/ その他', otherPillars: 'その他の柱。', otherCategories: 'その他のカテゴリー。',
    briefFor: 'ブリーフ: ', ctaTitle: 'サイズと数量をお送りください。',
    ctaBody: '空間寸法、目標容量、設置期限を含めてください。チームが 24 時間以内にオプションと見積もりを返信します。' },
  ko: { askPrefix: '문의: ', allCategories: '← 모든 카테고리', spec: '/ 사양', specTitle: '기술 사양.',
    gallery: '/ 갤러리', galleryTitle: '제품 샘플.',
    galleryLead: '고객을 위해 제작한 일부 품목 — 크기, 구성, 마감의 다양한 변형.',
    items: '/ 품목', itemsTitle: '제작 품목.', ask: '문의 ›',
    more: '/ 더 보기', otherPillars: '다른 기둥.', otherCategories: '다른 카테고리.',
    briefFor: '요구사항: ', ctaTitle: '크기와 수량을 보내주세요.',
    ctaBody: '공간 치수, 목표 용량, 설치 마감일을 포함해주세요. 저희 팀이 24시간 이내에 옵션과 견적으로 답변드립니다.' },
  ar: { askPrefix: 'اسأل عن ', allCategories: '← كل الفئات', spec: '/ المواصفات', specTitle: 'المواصفات الفنية.',
    gallery: '/ المعرض', galleryTitle: 'عينات المنتجات.',
    galleryLead: 'بعض الأصناف التي صنعناها للعملاء — تنويعات في الحجم والتكوين والنهاية.',
    items: '/ الأصناف', itemsTitle: 'أصناف نقوم بتصنيعها.', ask: 'اسأل ›',
    more: '/ المزيد', otherPillars: 'أركان أخرى.', otherCategories: 'فئات أخرى.',
    briefFor: 'متطلبات ', ctaTitle: 'أرسل المقاسات والكميات.',
    ctaBody: 'أرفق أبعاد المكان والطاقة المستهدفة وموعد التركيب. سيرد فريقنا بخيارات وتقدير خلال 24 ساعة.' },
};

/* ----------------------------- Contact page -------------------------- */

export interface ContactCopy {
  hero: { num: string; title: string; lead: string };
  info: { num: string; workshop: string; phone: string; email: string; hours: string; hoursValue: string;
    social: string; map: string; chat: string };
  form: { num: string; h: string; sub: string;
    nameLabel: string; namePh: string;
    topicLabel: string; topicPick: string;
    topics: string[];
    briefLabel: string; briefPh: string;
    consent: string; submit: string;
    or1: string; or2: string;
    waSalute: string; waName: string; waTopic: string; waBrief: string; waClose: string;
  };
}

export const contactCopy: Record<Locale, ContactCopy> = {
  id: {
    hero: { num: '— / Kontak', title: 'Brief singkat. Balasan cepat.',
      lead: 'Kami hampir selalu balas via WhatsApp pada jam kerja. Untuk brief yang lebih lengkap, gunakan form di bawah — isi yang esensial dan pesan rapi tersusun langsung ke WhatsApp.' },
    info: { num: '01 / Workshop', workshop: 'Workshop', phone: 'Telepon · WhatsApp',
      email: 'Email', hours: 'Jam Operasional', hoursValue: 'Sen–Sab, 08:00–17:00 WIB (UTC+7)',
      social: 'Sosial', map: 'Lokasi workshop', chat: 'Chat WhatsApp' },
    form: { num: '02 / Brief', h: 'Kirim brief. Kami balas via WhatsApp.',
      sub: 'Form ini tidak POST ke server — klik kirim akan membuka WhatsApp dengan pesan rapi siap kirim.',
      nameLabel: 'Nama / Bisnis', namePh: 'misalnya Restoran Anda',
      topicLabel: 'Topik', topicPick: '— Pilih topik —',
      topics: ['Fabrikasi stainless custom', 'Instalasi ducting & hood', 'Instalasi gas komersil',
        'Konsultasi & desain 3D', 'Cooking equipment', 'Working equipment', 'Washing equipment',
        'Baking equipment', 'Bar & display', 'Lainnya'],
      briefLabel: 'Brief singkat', briefPh: 'Lokasi, dimensi ruang, kapasitas, deadline instalasi…',
      consent: 'Saya setuju mengirim brief ini ke Solusi Dapur Restoran via WhatsApp.',
      submit: 'Kirim Brief',
      or1: 'Atau langsung ', or2: 'kirim pesan via WhatsApp',
      waSalute: 'Halo Solusi Dapur Restoran,', waName: 'Nama:', waTopic: 'Topik:', waBrief: 'Brief:', waClose: 'Mohon balasan, terima kasih.' },
  },
  en: {
    hero: { num: '— / Contact', title: 'A short brief. Fast reply.',
      lead: "We almost always reply on WhatsApp during work hours. For a fuller brief, use the form below — fill in the essentials and a clean message is composed straight to WhatsApp." },
    info: { num: '01 / Workshop', workshop: 'Workshop', phone: 'Phone · WhatsApp',
      email: 'Email', hours: 'Hours', hoursValue: 'Mon–Sat, 08:00–17:00 (Jakarta · UTC+7)',
      social: 'Social', map: 'Workshop location', chat: 'Chat on WhatsApp' },
    form: { num: '02 / Brief', h: 'Send a brief. We reply on WhatsApp.',
      sub: 'This form does not POST to a server — clicking send opens WhatsApp with a clean message ready to fire.',
      nameLabel: 'Name / Business', namePh: 'e.g. Your Restaurant',
      topicLabel: 'Topic', topicPick: '— Pick a topic —',
      topics: ['Custom stainless fabrication', 'Ducting & hood installation', 'Commercial gas installation',
        'Consultation & 3D design', 'Cooking equipment', 'Working equipment', 'Washing equipment',
        'Baking equipment', 'Bar & display', 'Other'],
      briefLabel: 'Short brief', briefPh: 'Location, room dimensions, capacity, install deadline...',
      consent: 'I agree to send this brief to Solusi Dapur Restoran on WhatsApp.',
      submit: 'Send Brief',
      or1: 'Or just ', or2: 'message us freely on WhatsApp',
      waSalute: 'Hello Solusi Dapur Restoran,', waName: 'Name:', waTopic: 'Topic:', waBrief: 'Brief:', waClose: 'Looking forward to your reply, thank you.' },
  },
  zh: {
    hero: { num: '— / 联系', title: '简短需求。快速回复。',
      lead: '我们工作时间几乎都通过 WhatsApp 回复。如需更完整的需求,请使用下方表单 — 填写要点,系统会自动组成整洁的 WhatsApp 消息。' },
    info: { num: '01 / 工坊', workshop: '工坊', phone: '电话 · WhatsApp',
      email: '邮箱', hours: '营业时间', hoursValue: '周一–周六 08:00–17:00(雅加达时间 · UTC+7)',
      social: '社交', map: '工坊位置', chat: 'WhatsApp 聊天' },
    form: { num: '02 / 需求', h: '发送需求。我们用 WhatsApp 回复。',
      sub: '此表单不向服务器提交 — 点击发送会打开 WhatsApp 并填好消息。',
      nameLabel: '姓名 / 公司', namePh: '例如:您的餐厅',
      topicLabel: '主题', topicPick: '— 选择主题 —',
      topics: ['不锈钢定制制造', '管道与抽油烟机安装', '商用燃气安装', '咨询与 3D 设计',
        '烹饪设备', '操作设备', '清洗设备', '烘焙设备', '吧台与展示', '其他'],
      briefLabel: '简短需求', briefPh: '位置、空间尺寸、容量、安装截止日期……',
      consent: '我同意通过 WhatsApp 将此需求发送给 Solusi Dapur Restoran。',
      submit: '发送需求',
      or1: '或直接 ', or2: '通过 WhatsApp 自由聊天',
      waSalute: '您好 Solusi Dapur Restoran,', waName: '姓名:', waTopic: '主题:', waBrief: '需求:', waClose: '期待您的回复,谢谢。' },
  },
  ja: {
    hero: { num: '— / お問い合わせ', title: '短いブリーフ。素早い返信。',
      lead: '営業時間内であれば、ほぼ常に WhatsApp で返信しています。より詳細なブリーフは下のフォームをご利用ください — 必要事項を入力すれば、整った WhatsApp メッセージが直接組み立てられます。' },
    info: { num: '01 / 工房', workshop: '工房', phone: '電話 · WhatsApp',
      email: 'メール', hours: '営業時間', hoursValue: '月–土 08:00–17:00（ジャカルタ時間 · UTC+7）',
      social: 'ソーシャル', map: '工房の場所', chat: 'WhatsApp で連絡' },
    form: { num: '02 / ブリーフ', h: 'ブリーフをお送りください。WhatsApp で返信します。',
      sub: 'このフォームはサーバへ送信しません — 送信ボタンを押すと、整ったメッセージで WhatsApp が開きます。',
      nameLabel: '名前 / 屋号', namePh: '例:あなたのレストラン',
      topicLabel: 'トピック', topicPick: '— トピックを選択 —',
      topics: ['カスタム ステンレス製作', 'ダクト・フード工事', '業務用ガス工事', '相談・3D 設計',
        '調理機器', '作業機器', '洗浄機器', '製パン機器', 'バー・ディスプレイ', 'その他'],
      briefLabel: '短いブリーフ', briefPh: '場所、室寸、容量、設置期限…',
      consent: 'このブリーフを Solusi Dapur Restoran へ WhatsApp で送ることに同意します。',
      submit: 'ブリーフを送信',
      or1: 'または ', or2: 'WhatsApp で自由にメッセージ',
      waSalute: 'Solusi Dapur Restoran 御中、', waName: '名前:', waTopic: 'トピック:', waBrief: 'ブリーフ:', waClose: 'ご返信をお待ちしております。よろしくお願いいたします。' },
  },
  ko: {
    hero: { num: '— / 문의', title: '간단한 요구사항. 빠른 답변.',
      lead: '업무 시간 동안 대부분 WhatsApp으로 답변드립니다. 더 상세한 요구사항은 아래 양식을 사용하세요 — 핵심 사항을 채우면 깔끔한 메시지가 WhatsApp으로 바로 작성됩니다.' },
    info: { num: '01 / 워크숍', workshop: '워크숍', phone: '전화 · WhatsApp',
      email: '이메일', hours: '운영 시간', hoursValue: '월–토, 08:00–17:00 (자카르타 · UTC+7)',
      social: '소셜', map: '워크숍 위치', chat: 'WhatsApp 채팅' },
    form: { num: '02 / 요구사항', h: '요구사항을 보내주세요. WhatsApp으로 답변드립니다.',
      sub: '이 양식은 서버로 POST되지 않습니다 — 보내기를 클릭하면 깔끔한 메시지가 작성된 WhatsApp이 열립니다.',
      nameLabel: '이름 / 사업체', namePh: '예: 귀하의 레스토랑',
      topicLabel: '주제', topicPick: '— 주제 선택 —',
      topics: ['맞춤 스테인리스 제작', '덕트 및 후드 설치', '상업용 가스 설치',
        '상담 및 3D 설계', '쿠킹 장비', '워킹 장비', '워싱 장비',
        '베이킹 장비', '바 및 디스플레이', '기타'],
      briefLabel: '간단한 요구사항', briefPh: '위치, 공간 치수, 용량, 설치 마감일…',
      consent: 'WhatsApp으로 Solusi Dapur Restoran에 이 요구사항을 보내는 데 동의합니다.',
      submit: '요구사항 보내기',
      or1: '또는 ', or2: 'WhatsApp으로 자유롭게 메시지',
      waSalute: '안녕하세요 Solusi Dapur Restoran,', waName: '이름:', waTopic: '주제:', waBrief: '요구사항:', waClose: '답변 기다리겠습니다, 감사합니다.' },
  },
  ar: {
    hero: { num: '— / تواصل', title: 'متطلبات قصيرة. رد سريع.',
      lead: 'نرد دائماً تقريباً عبر واتساب خلال ساعات العمل. لمتطلبات أوفى، استخدم النموذج أدناه — املأ الأساسيات، وستُكوَّن رسالة نظيفة جاهزة على واتساب.' },
    info: { num: '01 / الورشة', workshop: 'الورشة', phone: 'الهاتف · واتساب',
      email: 'البريد', hours: 'الساعات', hoursValue: 'الإثنين–السبت 08:00–17:00 (توقيت جاكرتا · UTC+7)',
      social: 'وسائل التواصل', map: 'موقع الورشة', chat: 'تواصل عبر واتساب' },
    form: { num: '02 / المتطلبات', h: 'أرسل المتطلبات. نرد عبر واتساب.',
      sub: 'لا يقوم النموذج بإرسال POST لخادم — الضغط على إرسال يفتح واتساب برسالة جاهزة.',
      nameLabel: 'الاسم / النشاط', namePh: 'مثلاً: اسم مطعمك',
      topicLabel: 'الموضوع', topicPick: '— اختر موضوعاً —',
      topics: ['تصنيع ستانلس مخصص', 'تركيب المجاري والشفاطات', 'تركيب الغاز التجاري',
        'الاستشارة والتصميم 3D', 'معدات الطهي', 'معدات العمل', 'معدات الغسيل',
        'معدات الخبز', 'البار والعرض', 'أخرى'],
      briefLabel: 'متطلبات قصيرة', briefPh: 'الموقع، أبعاد الغرفة، السعة، موعد التركيب…',
      consent: 'أوافق على إرسال هذه المتطلبات إلى Solusi Dapur Restoran عبر واتساب.',
      submit: 'أرسل المتطلبات',
      or1: 'أو تواصل ', or2: 'بحرية عبر واتساب',
      waSalute: 'مرحباً Solusi Dapur Restoran،', waName: 'الاسم:', waTopic: 'الموضوع:', waBrief: 'المتطلبات:', waClose: 'بانتظار ردكم، شكراً.' },
  },
};

/* ----------------------------- 404 page ------------------------------ */

export interface NotFoundCopy {
  num: string;
  title: string;
  lead: string;
  home: string;
  services: string;
}

export const notFoundCopy: Record<Locale, NotFoundCopy> = {
  id: { num: '404 / Off-blueprint', title: 'Halaman ini tidak ada di blueprint.',
    lead: 'URL mungkin salah, atau halaman dipindahkan. Coba kembali ke beranda, atau lihat layanan kami.',
    home: '← Kembali ke Beranda', services: 'Lihat Layanan' },
  en: { num: '404 / Off-blueprint', title: "This page isn't on the blueprint.",
    lead: 'The URL might be wrong, or the page may have moved. Try heading back to the homepage, or browse our services.',
    home: '← Back to Home', services: 'See Services' },
  zh: { num: '404 / 不在蓝图上', title: '此页面不在蓝图中。',
    lead: 'URL 可能错误,或页面已迁移。请返回首页,或浏览我们的服务。',
    home: '← 返回首页', services: '查看服务' },
  ja: { num: '404 / 設計図にありません', title: 'このページは設計図にありません。',
    lead: 'URL が誤っているか、ページが移動した可能性があります。ホームに戻るか、サービスをご覧ください。',
    home: '← ホームへ戻る', services: 'サービスを見る' },
  ko: { num: '404 / 도면에 없음', title: '이 페이지는 도면에 없습니다.',
    lead: 'URL이 잘못되었거나 페이지가 이동되었을 수 있습니다. 홈으로 돌아가거나 서비스를 둘러보세요.',
    home: '← 홈으로', services: '서비스 보기' },
  ar: { num: '404 / خارج المخطط', title: 'هذه الصفحة ليست في المخطط.',
    lead: 'قد يكون الرابط خاطئاً، أو ربما تم نقل الصفحة. عُد إلى الصفحة الرئيسية، أو تصفّح خدماتنا.',
    home: '← العودة إلى الرئيسية', services: 'استعرض الخدمات' },
};

/* ----------------------------- Articles -------------------------- */

export interface ArticlesIndexCopy {
  num: string;
  title: string;
  lead: string;
  noticeStrong: string;
  noticeBody: string;
  more: string;
  otherTitle: string;
  read: string;
  featuredPrefix: string;
  cta: { num: string; eyebrow: string; title: string; body: string };
}

export const articlesIndexCopy: Record<Locale, ArticlesIndexCopy> = {
  id: { num: '— / Artikel', title: 'Catatan dari workshop.',
    lead: 'Material, instalasi, safety, dan praktik terbaik. Ditulis tim kami — bukan content marketing.',
    noticeStrong: '', noticeBody: '',
    more: '/ Lainnya', otherTitle: 'Artikel lainnya.', read: 'Baca artikel',
    featuredPrefix: 'Featured · ',
    cta: { num: '/ Topik', eyebrow: 'Saran artikel', title: 'Ada topik dapur yang ingin kami bahas?',
      body: 'Kirim pertanyaan teknis Anda — material, ducting, gas, apapun seputar dapur komersial. Pertanyaan klien sering kami jadikan topik artikel.' } },
  en: { num: '— / Articles', title: 'Notes from the workshop.',
    lead: 'Materials, installation, safety, and best-practice. Written by our team — not content marketing.',
    noticeStrong: '',
    noticeBody: '',
    more: '/ More', otherTitle: 'Other articles.', read: 'Read article',
    featuredPrefix: 'Featured · ',
    cta: { num: '/ Topics', eyebrow: 'Article requests', title: "Have a kitchen topic you'd like us to cover?",
      body: 'Send your technical questions — materials, ducting, gas, anything around commercial kitchens. We often turn client questions into article topics.' } },
  zh: { num: '— / 文章', title: '工坊笔记。',
    lead: '材料、安装、安全、最佳实践。由我们的团队撰写 — 不是内容营销。',
    noticeStrong: '',
    noticeBody: '',
    more: '/ 更多', otherTitle: '其他文章。', read: '阅读文章',
    featuredPrefix: '精选 · ',
    cta: { num: '/ 主题', eyebrow: '文章建议', title: '有想让我们写的厨房话题?',
      body: '发送您的技术问题 — 材料、管道、燃气,商用厨房相关皆可。客户问题常成为我们的文章主题。' } },
  ja: { num: '— / 記事', title: '工房からのノート。',
    lead: '材料、設置、安全、ベストプラクティス。チーム執筆 — マーケティング記事ではありません。',
    noticeStrong: '',
    noticeBody: '',
    more: '/ その他', otherTitle: 'その他の記事。', read: '記事を読む',
    featuredPrefix: '注目 · ',
    cta: { num: '/ トピック', eyebrow: '記事のご要望', title: '取り上げてほしいキッチン トピックは?',
      body: '材料、ダクト、ガス、業務用キッチンに関するご質問をお送りください。お客様の質問はしばしば記事のトピックになります。' } },
  ko: { num: '— / 아티클', title: '워크숍에서의 노트.',
    lead: '소재, 설치, 안전, 모범 사례. 저희 팀이 직접 작성합니다 — 콘텐츠 마케팅이 아닙니다.',
    noticeStrong: '',
    noticeBody: '',
    more: '/ 더 보기', otherTitle: '다른 아티클.', read: '아티클 읽기',
    featuredPrefix: '추천 · ',
    cta: { num: '/ 주제', eyebrow: '아티클 요청', title: '저희가 다뤘으면 하는 주방 주제가 있나요?',
      body: '소재, 덕트, 가스, 상업용 주방과 관련된 모든 기술적 질문을 보내주세요. 고객의 질문이 종종 아티클 주제가 됩니다.' } },
  ar: { num: '— / المقالات', title: 'ملاحظات من الورشة.',
    lead: 'مواد، تركيب، سلامة، وأفضل الممارسات. كتبها فريقنا — لا تسويق محتوى.',
    noticeStrong: '',
    noticeBody: '',
    more: '/ المزيد', otherTitle: 'مقالات أخرى.', read: 'اقرأ المقالة',
    featuredPrefix: 'مميَّز · ',
    cta: { num: '/ المواضيع', eyebrow: 'اقتراح موضوع', title: 'هل لديك موضوع مطبخ تودّ تغطيته؟',
      body: 'أرسل أسئلتك التقنية — مواد، مجاري، غاز، أي شيء حول المطابخ التجارية. كثيراً ما نحوّل أسئلة العملاء إلى مواضيع مقالات.' } },
};

export const articleNoticeCopy: Record<Locale, { strong: string; body: string }> = {
  id: { strong: '', body: '' },
  en: { strong: 'Note:', body: " this article is published in Bahasa Indonesia. English translation coming soon — your browser's translate function should work in the meantime." },
  zh: { strong: '注意:', body: '本文章以印尼语发布。中文翻译即将推出 — 期间可使用浏览器自动翻译功能。' },
  ja: { strong: 'お知らせ:', body: 'この記事はインドネシア語で公開されています。日本語訳は近日公開予定 — 当面はブラウザの自動翻訳機能をご利用ください。' },
  ko: { strong: '안내:', body: ' 이 아티클은 현재 인도네시아어로 게시되어 있습니다. 한국어 번역은 곧 제공될 예정입니다 — 그동안은 브라우저 번역 기능을 사용하실 수 있습니다.' },
  ar: { strong: 'ملاحظة:', body: 'تُنشر هذه المقالة باللغة الإندونيسية حالياً. الترجمة العربية قريباً — يمكنك في الوقت الحالي استخدام الترجمة التلقائية للمتصفح.' },
};

/* ----------------------------- Article list translations -------------
 * The article body remains in Bahasa Indonesia, but the LIST view shows
 * a translated title + excerpt + tags so the index page reads correctly
 * in every locale. Falls back to the MDX frontmatter (id) for missing
 * slugs so adding a new article never breaks the build.
 */

export interface ArticleListTr {
  title: string;
  excerpt: string;
  tags?: string[];
}

const articleTr_id: Record<string, ArticleListTr> = {};
const articleTr_en: Record<string, ArticleListTr> = {
  'ducting-untuk-pemula': {
    title: 'Kitchen Ducting for Beginners: 5 Things People Get Wrong',
    excerpt: 'The five most common mistakes when installing a hood — from undersized ducts to forgotten cleaning access.',
    tags: ['ducting', 'hood', 'installation'],
  },
  'gas-komersil-keselamatan': {
    title: 'Commercial Gas Installation: Non-Negotiable Safety Standards',
    excerpt: "What separates a safe commercial gas install from a dangerous one — and what you should demand from your contractor.",
    tags: ['gas', 'safety', 'compliance'],
  },
  'panduan-memilih-grade-stainless': {
    title: 'Choosing a Stainless Grade: 201 vs 304 vs 316',
    excerpt: 'The three most common stainless grades in commercial kitchens — and when to use which, without overspending or underbuilding.',
    tags: ['material', 'stainless', 'guide'],
  },
};
const articleTr_zh: Record<string, ArticleListTr> = {
  'ducting-untuk-pemula': {
    title: '厨房排烟管道入门:5 个常见错误',
    excerpt: '安装抽油烟机时最常见的五个错误 — 从管径过小到遗漏清洗口。',
    tags: ['管道', '抽油烟机', '安装'],
  },
  'gas-komersil-keselamatan': {
    title: '商用燃气安装:不可妥协的安全标准',
    excerpt: '安全的商用燃气安装与危险安装的区别 — 以及您应该向承包商要求什么。',
    tags: ['燃气', '安全', '合规'],
  },
  'panduan-memilih-grade-stainless': {
    title: '不锈钢等级选择:201 vs 304 vs 316',
    excerpt: '商用厨房中最常见的三种不锈钢等级 — 何时使用哪种,既不超支也不偷工。',
    tags: ['材料', '不锈钢', '指南'],
  },
};
const articleTr_ja: Record<string, ArticleListTr> = {
  'ducting-untuk-pemula': {
    title: '初めての厨房ダクト:よくある 5 つの誤り',
    excerpt: '排気フード設置でよくある 5 つの失敗 — サイズ不足から清掃口の忘れまで。',
    tags: ['ダクト', 'フード', '設置'],
  },
  'gas-komersil-keselamatan': {
    title: '業務用ガス工事:譲れない安全基準',
    excerpt: '安全な業務用ガス工事と危険な工事の違い — 業者に何を要求すべきか。',
    tags: ['ガス', '安全', 'コンプライアンス'],
  },
  'panduan-memilih-grade-stainless': {
    title: 'ステンレス グレードの選び方:201 vs 304 vs 316',
    excerpt: '業務用厨房で最も使われる 3 グレード — 過剰投資にも手抜きにもならない選び方。',
    tags: ['材料', 'ステンレス', 'ガイド'],
  },
};
const articleTr_ko: Record<string, ArticleListTr> = {
  'ducting-untuk-pemula': {
    title: '주방 덕트 입문: 자주 틀리는 5가지',
    excerpt: '후드 설치 시 가장 흔한 5가지 실수 — 너무 작은 덕트부터 잊어버린 청소 접근부까지.',
    tags: ['덕트', '후드', '설치'],
  },
  'gas-komersil-keselamatan': {
    title: '상업용 가스 설치: 타협할 수 없는 안전 기준',
    excerpt: '안전한 상업용 가스 설치와 위험한 설치의 차이 — 그리고 시공사에 요구해야 할 사항.',
    tags: ['가스', '안전', '컴플라이언스'],
  },
  'panduan-memilih-grade-stainless': {
    title: '스테인리스 등급 선택: 201 vs 304 vs 316',
    excerpt: '상업용 주방에서 가장 흔한 세 가지 스테인리스 등급 — 과지출이나 부실 시공 없이 어떤 것을 언제 사용할지.',
    tags: ['소재', '스테인리스', '가이드'],
  },
};
const articleTr_ar: Record<string, ArticleListTr> = {
  'ducting-untuk-pemula': {
    title: 'مجاري المطبخ للمبتدئين: 5 أخطاء شائعة',
    excerpt: 'أكثر خمسة أخطاء شيوعاً عند تركيب الشفاطات — من المجاري الضيقة إلى نسيان فتحات التنظيف.',
    tags: ['مجاري', 'شفاطات', 'تركيب'],
  },
  'gas-komersil-keselamatan': {
    title: 'تركيب الغاز التجاري: معايير سلامة غير قابلة للتفاوض',
    excerpt: 'ما يميّز تركيب الغاز التجاري الآمن عن الخطير — وما يجب أن تطلبه من المقاول.',
    tags: ['غاز', 'سلامة', 'الامتثال'],
  },
  'panduan-memilih-grade-stainless': {
    title: 'اختيار درجة الستانلس: 201 مقابل 304 مقابل 316',
    excerpt: 'أكثر ثلاث درجات ستانلس شيوعاً في المطابخ التجارية — ومتى تستخدم أيها دون إفراط ولا تقصير.',
    tags: ['مواد', 'ستانلس', 'دليل'],
  },
};

const articleTrByLocale: Record<Locale, Record<string, ArticleListTr>> = {
  id: articleTr_id, en: articleTr_en, zh: articleTr_zh, ja: articleTr_ja, ko: articleTr_ko, ar: articleTr_ar,
};

export function articleListCopy(
  locale: Locale,
  slug: string,
  fallback: { title: string; excerpt: string; tags?: string[] },
): ArticleListTr {
  const tr = articleTrByLocale[locale]?.[slug];
  return {
    title: tr?.title ?? fallback.title,
    excerpt: tr?.excerpt ?? fallback.excerpt,
    tags: tr?.tags ?? fallback.tags ?? [],
  };
}

/* Article id helpers — canonical articles live at the root of the
 * content/articles/ collection (id like "panduan-memilih-grade-stainless");
 * translated bodies live in subdirectories per locale (id like
 * "zh/panduan-memilih-grade-stainless"). */

export function isCanonicalArticleId(id: string): boolean {
  return !id.includes('/');
}

export function canonicalSlug(id: string): string {
  // Strip leading "{locale}/" if present, then drop ".md"/".mdx" extension.
  return id.replace(/^(en|zh|ja|ko|ar)\//, '').replace(/\.(md|mdx)$/, '');
}

export function localizedArticleId(locale: Locale, slug: string): string {
  // The DEFAULT_LOCALE has no prefix; everything else is "{locale}/{slug}".
  return locale === 'id' ? slug : `${locale}/${slug}`;
}
