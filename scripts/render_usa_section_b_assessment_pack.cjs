#!/usr/bin/env node
/**
 * scripts/render_usa_section_b_assessment_pack.cjs
 *
 * Compiles the Companion Tier 3 Paper 3 Section B Assessment Pack for
 * Conflict at Home and Abroad: the USA, 1954–1975 (Pearson Edexcel GCSE History 1HI0/33):
 *   - 8p Loose Duplex Source & Interpretation Insert
 *   - 20p Saddle-Stitch Assessment Answer Booklet
 *   - Companion Teacher Mark Scheme & Grade 9 WAGOLLs
 *
 * Gold-Standard Paper 3 Q3(a) Audio Parity (8/8 bespoke Studio clips):
 *   - 8 written_utility_note Examiner's Provenance Notes across KT1–KT4 (Sources B & C)
 */

const { compilePaper3SectionBPack } = require('./components/render_paper3_section_b_pack.cjs');
const { USA_SECTION_B } = require('./components/usa_section_b_data.cjs');

const HUB_BASE = 'https://historystep.co.uk';

const CONFIG = {
  unitId: 'usa',
  unitTitle: 'The USA: Conflict at Home & Abroad',
  dateRange: '1954–75',
  examCode: '1HI0/33',
  optionLabel: 'Option 33 (1HI0/33)',
  hubBase: HUB_BASE,
  sectionBData: USA_SECTION_B,
  coverImage: {
    imgRel: '/units/usa/assets/sources/march-on-washington-crowd.jpg',
    alt: 'Mass civil rights assembly surrounding the Reflecting Pool at the Lincoln Memorial, 28 August 1963',
    caption: 'March on Washington for Jobs and Freedom, 28 Aug 1963 • USIA / National Archives',
  },
  images: [],
  ktMeta: [
    {
      ktId: 'KT1',
      ktNum: 1,
      dateRange: '1954–60',
      lessonId: 'lesson_1_3',
      insertFront: 1,
      insertBack: 2,
      bookletStart: 2,
      bookletEnd: 5,
      sourceBLayout: 'text_only',
      sourceCLayout: 'text_only',
      qrB: {
        url: `${HUB_BASE}/?unit=usa&lesson=lesson_1_3&tour=usa_kt1_wb_src_b_note`,
        label: 'SOURCE B<br>AUDIO TOUR',
      },
      qrC: {
        url: `${HUB_BASE}/?unit=usa&lesson=lesson_1_3&tour=usa_kt1_wb_src_c_note`,
        label: 'SOURCE C<br>AUDIO TOUR',
      },
      reminderB: 'Jo Ann Robinson &amp; Women&rsquo;s Political Council boycott flyer (2 Dec 1955) — calls all Black riders off buses (75% of fares).',
      reminderC: 'Dr Martin Luther King Jr. Holt Street speech (5 Dec 1955) — frames protest around Christian love, non-violence &amp; citizenship.',
    },
    {
      ktId: 'KT2',
      ktNum: 2,
      dateRange: '1960–75',
      lessonId: 'lesson_2_4',
      insertFront: 3,
      insertBack: 4,
      bookletStart: 6,
      bookletEnd: 9,
      sourceBLayout: 'text_only',
      sourceCLayout: 'text_only',
      qrB: {
        url: `${HUB_BASE}/?unit=usa&lesson=lesson_2_4&tour=usa_kt2_wb_src_b_note`,
        label: 'SOURCE B<br>AUDIO TOUR',
      },
      qrC: {
        url: `${HUB_BASE}/?unit=usa&lesson=lesson_2_4&tour=usa_kt2_wb_src_c_note`,
        label: 'SOURCE C<br>AUDIO TOUR',
      },
      reminderB: 'Kerner Commission Report (Mar 1968) — warns of &ldquo;two societies, separate and unequal&rdquo;; blames ghetto poverty &amp; police bias.',
      reminderC: 'Stokely Carmichael Chicago speech (Jul 1966) — rejects non-violence, champions Black Power &amp; community self-defence.',
    },
    {
      ktId: 'KT3',
      ktNum: 3,
      dateRange: '1954–68',
      lessonId: 'lesson_3_3',
      insertFront: 5,
      insertBack: 6,
      bookletStart: 10,
      bookletEnd: 13,
      sourceBLayout: 'text_only',
      sourceCLayout: 'text_only',
      qrB: {
        url: `${HUB_BASE}/?unit=usa&lesson=lesson_3_3&tour=usa_kt3_wb_src_b_note`,
        label: 'SOURCE B<br>AUDIO TOUR',
      },
      qrC: {
        url: `${HUB_BASE}/?unit=usa&lesson=lesson_3_3&tour=usa_kt3_wb_src_c_note`,
        label: 'SOURCE C<br>AUDIO TOUR',
      },
      reminderB: 'US Marine Lt. Philip Caputo memoir (1977) — details search-and-destroy limits, hidden traps &amp; burning huts alienating peasants.',
      reminderC: 'Vietcong fighter Vo Thi Mo oral history (1982) — describes 200km Cu Chi tunnels, punji traps &amp; high morale against draftees.',
    },
    {
      ktId: 'KT4',
      ktNum: 4,
      dateRange: '1968–75',
      lessonId: 'lesson_4_1',
      insertFront: 7,
      insertBack: 8,
      bookletStart: 14,
      bookletEnd: 17,
      sourceBLayout: 'text_only',
      sourceCLayout: 'text_only',
      qrB: {
        url: `${HUB_BASE}/?unit=usa&lesson=lesson_4_1&tour=usa_kt4_wb_src_b_note`,
        label: 'SOURCE B<br>AUDIO TOUR',
      },
      qrC: {
        url: `${HUB_BASE}/?unit=usa&lesson=lesson_4_1&tour=usa_kt4_wb_src_c_note`,
        label: 'SOURCE C<br>AUDIO TOUR',
      },
      reminderB: 'CBS anchor Walter Cronkite broadcast (27 Feb 1968) — declares Vietnam &ldquo;mired in stalemate&rdquo; after the Tet Offensive.',
      reminderC: 'SDS anti-draft campus flyer (Oct 1969) — attacks student deferments, rising deaths &amp; calls for nationwide Moratorium.',
    },
  ],
};

if (require.main === module) {
  compilePaper3SectionBPack(CONFIG).catch((err) => {
    console.error('❌ Fatal error compiling USA Section B Assessment Pack:', err);
    process.exit(1);
  });
}

module.exports = { CONFIG, compile: () => compilePaper3SectionBPack(CONFIG) };
