#!/usr/bin/env node
/**
 * scripts/render_russia_section_b_assessment_pack.cjs
 *
 * Compiles the Companion Tier 3 Paper 3 Section B Assessment Pack for
 * Russia and the Soviet Union, 1917–41 (Pearson Edexcel GCSE History 1HI0/30):
 *   - 8p Loose Duplex Source & Interpretation Insert
 *   - 20p Saddle-Stitch Assessment Answer Booklet
 *   - Companion Teacher Mark Scheme & Grade 9 WAGOLLs
 *
 * Gold-Standard Paper 3 Q3(a) Audio Parity (8/8 bespoke Studio clips):
 *   - 4 visual 3-beat source_tour clips (Source B) + 4 written_utility_note clips (Source C)
 */

const { compilePaper3SectionBPack } = require('./components/render_paper3_section_b_pack.cjs');
const RUSSIA_SECTION_B = require('./components/russia_section_b_data.cjs');

const HUB_BASE = 'https://historystep.co.uk';

const CONFIG = {
  unitId: 'russia_soviet_union',
  unitTitle: 'Russia & the Soviet Union',
  dateRange: '1917–41',
  examCode: '1HI0/30',
  optionLabel: 'Option 30 (1HI0/30)',
  hubBase: HUB_BASE,
  sectionBData: RUSSIA_SECTION_B,
  coverImage: {
    imgRel: '/images/russia_soviet_union/cover_kt1_1917_revolution.jpg',
    alt: 'Armed soldiers and citizens at snowy Petrograd street barricades in early 1917',
    caption: 'Petrograd Street Barricades, Early 1917 • Archival Collection (Public Domain)',
  },
  images: [
    '/images/russia_soviet_union/l03_b3_red_guards_factory.jpg',
    '/images/russia_soviet_union/l06_src_a_bolshevik_poster_vrangel.jpg',
    '/images/russia_soviet_union/l10_b2_moscow_show_trials_1936.jpg',
    '/images/russia_soviet_union/l14_b2_dnieproges_hydro_dam.jpg',
  ],
  ktMeta: [
    {
      ktId: 'KT1',
      ktNum: 1,
      dateRange: '1917',
      lessonId: 'lesson_1_4',
      insertFront: 1,
      insertBack: 2,
      bookletStart: 2,
      bookletEnd: 5,
      sourceBLayout: 'photo_only',
      sourceCLayout: 'text_only',
      qrB: {
        url: `${HUB_BASE}/?unit=russia_soviet_union&lesson=lesson_1_4&tour=rsu_kt1_wb_src_b`,
        label: 'SOURCE B<br>AUDIO TOUR',
      },
      qrC: {
        url: `${HUB_BASE}/?unit=russia_soviet_union&lesson=lesson_1_4&tour=rsu_kt1_wb_src_c_note`,
        label: 'SOURCE C<br>AUDIO TOUR',
      },
      reminderB: 'Vulkan Factory Red Guards photograph, Petrograd (October 1917) — armed workers behind Maxim guns & banner.',
      reminderC: 'Lenin article in Rabochy Put (October 1917) — urgent call to overthrow Kerensky for peace, bread, and land.',
    },
    {
      ktId: 'KT2',
      ktNum: 2,
      dateRange: '1917–24',
      lessonId: 'lesson_2_4',
      insertFront: 3,
      insertBack: 4,
      bookletStart: 6,
      bookletEnd: 9,
      sourceBLayout: 'photo_only',
      sourceCLayout: 'text_only',
      qrB: {
        url: `${HUB_BASE}/?unit=russia_soviet_union&lesson=lesson_2_4&tour=rsu_kt2_wb_src_b`,
        label: 'SOURCE B<br>AUDIO TOUR',
      },
      qrC: {
        url: `${HUB_BASE}/?unit=russia_soviet_union&lesson=lesson_2_4&tour=rsu_kt2_wb_src_c_note`,
        label: 'SOURCE C<br>AUDIO TOUR',
      },
      reminderB: 'Dmitry Moor Red Army poster “Have You Volunteered?” (June 1920) — soldier pointing beside smoking factories.',
      reminderC: 'General Anton Denikin memoir (1922) — admits White disunity, Allied drift, and angering peasants over land.',
    },
    {
      ktId: 'KT3',
      ktNum: 3,
      dateRange: '1924–41',
      lessonId: 'lesson_3_4',
      insertFront: 5,
      insertBack: 6,
      bookletStart: 10,
      bookletEnd: 13,
      sourceBLayout: 'image_and_translation',
      sourceCLayout: 'text_only',
      qrB: {
        url: `${HUB_BASE}/?unit=russia_soviet_union&lesson=lesson_3_4&tour=rsu_kt3_wb_src_b`,
        label: 'SOURCE B<br>AUDIO TOUR',
      },
      qrC: {
        url: `${HUB_BASE}/?unit=russia_soviet_union&lesson=lesson_3_4&tour=rsu_kt3_wb_src_c_note`,
        label: 'SOURCE C<br>AUDIO TOUR',
      },
      reminderB: 'Secret Kharkiv NKVD Troika warrant (8 Nov 1937) — summary shooting sentence & property confiscation.',
      reminderC: 'British diplomat Fitzroy Maclean memoir (1951) — eyewitness account of 1938 Bukharin Moscow Show Trial.',
    },
    {
      ktId: 'KT4',
      ktNum: 4,
      dateRange: '1924–41',
      lessonId: 'lesson_4_4',
      insertFront: 7,
      insertBack: 8,
      bookletStart: 14,
      bookletEnd: 17,
      sourceBLayout: 'photo_only',
      sourceCLayout: 'text_only',
      qrB: {
        url: `${HUB_BASE}/?unit=russia_soviet_union&lesson=lesson_4_4&tour=rsu_kt4_wb_src_b`,
        label: 'SOURCE B<br>AUDIO TOUR',
      },
      qrC: {
        url: `${HUB_BASE}/?unit=russia_soviet_union&lesson=lesson_4_4&tour=rsu_kt4_wb_src_c_note`,
        label: 'SOURCE C<br>AUDIO TOUR',
      },
      reminderB: 'Dnieproges Hydroelectric Dam construction photo (1932) — cranes, concrete buttresses & temporary railways.',
      reminderC: 'Confidential British Embassy dispatch, Moscow (21 June 1932) — chaos, falsified targets & worker exhaustion.',
    },
  ],
};

if (require.main === module) {
  compilePaper3SectionBPack(CONFIG).catch((err) => {
    console.error('❌ Fatal error compiling Russia Section B Assessment Pack:', err);
    process.exit(1);
  });
}

module.exports = { CONFIG, compile: () => compilePaper3SectionBPack(CONFIG) };
