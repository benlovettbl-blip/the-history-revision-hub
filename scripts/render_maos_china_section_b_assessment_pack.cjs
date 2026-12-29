#!/usr/bin/env node
/**
 * scripts/render_maos_china_section_b_assessment_pack.cjs
 *
 * Compiles the Companion Tier 3 Paper 3 Section B Assessment Pack for
 * Mao's China, 1945–76 (Pearson Edexcel GCSE History Option 32 / 1HI0/32):
 *   - 8p Loose Duplex Source & Interpretation Insert
 *   - 20p Saddle-Stitch Assessment Answer Booklet
 *   - Companion Teacher Mark Scheme & Grade 9 WAGOLLs
 *
 * Gold-Standard Paper 3 Q3(a) Audio Parity (8/8 bespoke Studio clips):
 *   - 4 visual 3-beat source_tour clips (Source B) + 4 written_utility_note clips (Source C)
 */

const { compilePaper3SectionBPack } = require('./components/render_paper3_section_b_pack.cjs');
const MAOS_CHINA_SECTION_B = require('./components/maos_china_section_b_data.cjs');

const HUB_BASE = 'https://historystep.co.uk';

const CONFIG = {
  unitId: 'maos_china',
  unitTitle: "Mao's China, 1945–76",
  dateRange: '1945–76',
  examCode: '1HI0/32',
  optionLabel: 'Option 32 (1HI0/32)',
  hubBase: HUB_BASE,
  sectionBData: MAOS_CHINA_SECTION_B,
  coverImage: {
    imgRel: '/images/maos_china/cover_kt1_civil_war.jpg',
    alt: 'People’s Liberation Army columns marching through Beijing’s West Gate in 1949',
    caption: 'PLA Entering Beijing Through the West Gate, 1949 • Archival Collection (Public Domain)',
  },
  images: [
    '/images/maos_china/l01_s1_nanjing_road_pla_1949.jpg',
    '/images/maos_china/l07_b2_soil_blast_furnaces_1958.jpg',
    '/images/maos_china/l09_banner_mao_yangtze_swim_1966.jpg',
    '/images/maos_china/l14_b3_wuhan_women_textile_1966.jpg',
  ],
  ktMeta: [
    {
      ktId: 'KT1',
      ktNum: 1,
      dateRange: '1945–57',
      lessonId: 'lesson_4',
      insertFront: 1,
      insertBack: 2,
      bookletStart: 2,
      bookletEnd: 5,
      sourceBLayout: 'photo_only',
      sourceCLayout: 'text_only',
      qrB: {
        url: `${HUB_BASE}/?unit=maos_china&lesson=lesson_4&tour=mc_kt1_wb_src_b`,
        label: 'SOURCE B<br>AUDIO TOUR',
      },
      qrC: {
        url: `${HUB_BASE}/?unit=maos_china&lesson=lesson_4&tour=mc_kt1_wb_src_c_note`,
        label: 'SOURCE C<br>AUDIO TOUR',
      },
      reminderB: 'Photograph of PLA soldiers marching peacefully along Nanjing Road, Shanghai (May 1949) — shows strict Eight Points military discipline.',
      reminderC: 'American eyewitness diary, Shanghai (Dec 1948) — describes hyperinflation, Gold Yuan collapse & secret police beating student protesters.',
    },
    {
      ktId: 'KT2',
      ktNum: 2,
      dateRange: '1949–65',
      lessonId: 'lesson_8',
      insertFront: 3,
      insertBack: 4,
      bookletStart: 6,
      bookletEnd: 9,
      sourceBLayout: 'photo_only',
      sourceCLayout: 'text_only',
      qrB: {
        url: `${HUB_BASE}/?unit=maos_china&lesson=lesson_8&tour=mc_kt2_wb_src_b`,
        label: 'SOURCE B<br>AUDIO TOUR',
      },
      qrC: {
        url: `${HUB_BASE}/?unit=maos_china&lesson=lesson_8&tour=mc_kt2_wb_src_c_note`,
        label: 'SOURCE C<br>AUDIO TOUR',
      },
      reminderB: 'Photograph of rural backyard clay blast furnaces (1958) — villagers smelt scrap pots while autumn harvests go neglected.',
      reminderC: 'Peng Dehuai confidential Lushan letter (Jul 1959) — warns Mao that cadres exaggerate harvests while peasants eat wild grass.',
    },
    {
      ktId: 'KT3',
      ktNum: 3,
      dateRange: '1966–76',
      lessonId: 'lesson_12',
      insertFront: 5,
      insertBack: 6,
      bookletStart: 10,
      bookletEnd: 13,
      sourceBLayout: 'photo_only',
      sourceCLayout: 'text_only',
      qrB: {
        url: `${HUB_BASE}/?unit=maos_china&lesson=lesson_12&tour=mc_kt3_wb_src_b`,
        label: 'SOURCE B<br>AUDIO TOUR',
      },
      qrC: {
        url: `${HUB_BASE}/?unit=maos_china&lesson=lesson_12&tour=mc_kt3_wb_src_c_note`,
        label: 'SOURCE C<br>AUDIO TOUR',
      },
      reminderB: 'Xinhua photograph of Mao swimming in the Yangtze River surrounded by young swimmers (Jul 1966) — signals vigorous political comeback.',
      reminderC: 'CCP Central Committee Sixteen Points Directive (Aug 1966) — calls to overthrow capitalist roaders and transform education & culture.',
    },
    {
      ktId: 'KT4',
      ktNum: 4,
      dateRange: '1949–76',
      lessonId: 'lesson_16',
      insertFront: 7,
      insertBack: 8,
      bookletStart: 14,
      bookletEnd: 17,
      sourceBLayout: 'photo_only',
      sourceCLayout: 'text_only',
      qrB: {
        url: `${HUB_BASE}/?unit=maos_china&lesson=lesson_16&tour=mc_kt4_wb_src_b`,
        label: 'SOURCE B<br>AUDIO TOUR',
      },
      qrC: {
        url: `${HUB_BASE}/?unit=maos_china&lesson=lesson_16&tour=mc_kt4_wb_src_c_note`,
        label: 'SOURCE C<br>AUDIO TOUR',
      },
      reminderB: 'China Pictorial photograph of women running spinning machines at Wuhan No. 2 Cotton Mill (1966) — celebrates paid industrial work.',
      reminderC: 'Henan rural woman oral memory (post-1958) — praises Marriage Law divorce rights while describing the double burden & male-led politics.',
    },
  ],
};

if (require.main === module) {
  compilePaper3SectionBPack(CONFIG).catch((err) => {
    console.error('❌ Fatal error compiling Mao’s China Section B Assessment Pack:', err);
    process.exit(1);
  });
}

module.exports = { CONFIG, compile: () => compilePaper3SectionBPack(CONFIG) };
