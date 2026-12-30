#!/usr/bin/env node
/**
 * scripts/patch_russia_soviet_union_cinema.mjs
 *
 * Updates `data/quick_story_cinema/russia_soviet_union.json` (16 lessons, 160 beats)
 * to the HistoryStep Cinema v3 Spoken-Clarity & Rotating Cast A/B Standard:
 *   - avgWps <= 14.5, maxSentWords <= 24, Reading Age <= 14.5
 *   - Zero camera-only deictics (100% phone-in-pocket AND on-screen ready)
 *   - Zero spoken "Source A-F" labels
 *   - 100% Grade 9 Edexcel 1HI0/30 names, dates, stats, and causal detail retained
 *   - Rotating Cast A (KT1 lIdx 0..3 & KT3 lIdx 8..11) and Cast B (KT2 lIdx 4..7 & KT4 lIdx 12..15)
 *   - Replaces all ki_* portrait slots, portrait-grid/exile images, and b7.image repeats with
 *     Eyes-First inspected commercially-cleared archival scenes, documents, posters, and atlases
 *   - Un-truncates graphics[] cards & syncs headline numbers verbatim with spoken beats (--strict-numbers)
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HISTORYSTEP_REVISION_VOICES } from './studio_voice_registry.mjs';
import { expandBritishDatesForSpeech } from './spoken_date_normalizer.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SPEC_PATH = path.join(ROOT, 'data', 'quick_story_cinema', 'russia_soviet_union.json');

function applyRussiaPhonetics(raw) {
  let t = String(raw || '');

  // Pre-expand multi-day ranges > 1 day or year spans so British spoken ordinals read naturally
  t = t
    .replace(/\b18[–-]22\s+February\b/gi, 'the eighteenth to the twenty-second of February')
    .replace(/\b18[–-]23\s+February\b/gi, 'the eighteenth to the twenty-third of February')
    .replace(/\b24[–-]25\s+February\b/gi, 'the twenty-fourth and twenty-fifth of February')
    .replace(/\b24\s+and\s+25\s+February\b/gi, 'the twenty-fourth and twenty-fifth of February')
    .replace(/\b26[–-]27\s+February\b/gi, 'the twenty-sixth and twenty-seventh of February')
    .replace(/\b3[–-]6\s+July\b/gi, 'the third to the sixth of July')
    .replace(/\b3\s+to\s+6\s+July\b/gi, 'the third to the sixth of July')
    .replace(/\b16[–-]17\s+July\b/gi, 'the sixteenth and seventeenth of July')
    .replace(/\b24[–-]25\s+October\b/gi, 'the twenty-fourth and twenty-fifth of October')
    .replace(/\b5[–-]6\s+January\b/gi, 'the fifth and sixth of January')
    .replace(/\b11[–-]12\s+June\b/gi, 'the eleventh and twelfth of June')
    .replace(/\b1914[–-]17\b/g, 'nineteen fourteen to nineteen seventeen')
    .replace(/\b1917[–-]24\b/g, 'nineteen seventeen to twenty-four')
    .replace(/\b1918[–-]21\b/g, 'nineteen eighteen to twenty-one')
    .replace(/\b1924[–-]29\b/g, 'nineteen twenty-four to twenty-nine')
    .replace(/\b1928[–-]29\b/g, 'nineteen twenty-eight to twenty-nine')
    .replace(/\b1928[–-]32\b/g, 'nineteen twenty-eight to thirty-two')
    .replace(/\b1929[–-]33\b/g, 'nineteen twenty-nine to thirty-three')
    .replace(/\b1929[–-]35\b/g, 'nineteen twenty-nine to thirty-five')
    .replace(/\b1931[–-]35\b/g, 'nineteen thirty-one to thirty-five')
    .replace(/\b1932[–-]33\b/g, 'nineteen thirty-two to thirty-three')
    .replace(/\b1933[–-]37\b/g, 'nineteen thirty-three to thirty-seven')
    .replace(/\b1936[–-]38\b/g, 'nineteen thirty-six to thirty-eight')
    .replace(/\b1937[–-]38\b/g, 'nineteen thirty-seven to thirty-eight')
    .replace(/\b1937[–-]41\b/g, 'nineteen thirty-seven to forty-one')
    .replace(/\b1938[–-]41\b/g, 'nineteen thirty-eight to forty-one')
    .replace(/\b1939[–-]41\b/g, 'nineteen thirty-nine to forty-one')
    .replace(/\b1920s\b/g, 'nineteen twenties')
    .replace(/\b1930s\b/g, 'nineteen thirties');

  // Expand British dates before standalone cardinal replacements so e.g. "15 March" does not collide with "\b15\b"
  t = expandBritishDatesForSpeech(t);

  const pairs = [
    // Roman numerals, codes, articles & numbers
    [/\bNicholas II(['’]s)?\b/g, (_, s) => `Nicholas the Second${s || ''}`],
    [/\bOrder Number 1\b/g, 'Order Number One'],
    [/\bOrder 00447\b/g, 'Order zero zero four four seven'],
    [/\bArticle 58\b/g, 'Article fifty-eight'],
    [/\bArticle 126\b/g, 'Article one twenty-six'],
    [/\bSeventeenth\b/g, 'Seventeenth'],
    [/\bTenth\b/g, 'Tenth'],
    [/\b10[–-]2\b/g, 'ten to two'],
    [/\b370\b/g, 'three hundred and seventy'],
    [/\b175\b/g, 'one hundred and seventy-five'],
    [/\b145,000\b/g, 'one hundred and forty-five thousand'],
    [/\b170,000\b/g, 'one hundred and seventy thousand'],
    [/\b200,000\b/g, 'two hundred thousand'],
    [/\b400,000\b/g, 'four hundred thousand'],
    [/\b250,000\b/g, 'two hundred and fifty thousand'],
    [/\b500,000\b/g, 'five hundred thousand'],
    [/\b700,000\b/g, 'seven hundred thousand'],
    [/\b172,000\b/g, 'one hundred and seventy-two thousand'],
    [/\b110,000\b/g, 'one hundred and ten thousand'],
    [/\b126,000\b/g, 'one hundred and twenty-six thousand'],
    [/\b140,000\b/g, 'one hundred and forty thousand'],
    [/\b90,000\b/g, 'ninety thousand'],
    [/\b80,000\b/g, 'eighty thousand'],
    [/\b66,000\b/g, 'sixty-six thousand'],
    [/\b50,000\b/g, 'fifty thousand'],
    [/\b40,000\b/g, 'forty thousand'],
    [/\b35,000\b/g, 'thirty-five thousand'],
    [/\b30,000\b/g, 'thirty thousand'],
    [/\b25,000\b/g, 'twenty-five thousand'],
    [/\b24,000\b/g, 'twenty-four thousand'],
    [/\b20,000\b/g, 'twenty thousand'],
    [/\b16,000\b/g, 'sixteen thousand'],
    [/\b2,500\b/g, 'two thousand five hundred'],
    [/\b300%/g, 'three hundred per cent'],
    [/\b89%/g, 'eighty-nine per cent'],
    [/\b54%/g, 'fifty-four per cent'],
    [/\b34%/g, 'thirty-four per cent'],
    [/\b90%/g, 'ninety per cent'],
    [/\b87%/g, 'eighty-seven per cent'],
    [/\b79%/g, 'seventy-nine per cent'],
    [/\b43%/g, 'forty-three per cent'],
    [/\b30%/g, 'thirty per cent'],
    [/\b20%/g, 'twenty per cent'],
    [/\b15%/g, 'fifteen per cent'],
    [/\b19%/g, 'nineteen per cent'],
    [/\b49,500\b/g, 'forty-nine thousand five hundred'],
    [/\b2:00 am\b/gi, 'two a m'],
    [/\b9:40 pm\b/gi, 'nine forty p m'],
    [/\b500\b/g, 'five hundred'],
    [/\b400\b/g, 'four hundred'],
    [/\b304\b/g, 'three hundred and four'],
    [/\b300\b/g, 'three hundred'],
    [/\b166\b/g, 'one hundred and sixty-six'],
    [/\b102\b/g, 'one hundred and two'],
    [/\b72\b/g, 'seventy-two'],
    [/\b40\b/g, 'forty'],
    [/\b37\b/g, 'thirty-seven'],
    [/\b20\b/g, 'twenty'],
    [/\b18\b/g, 'eighteen'],
    [/\b15\b/g, 'fifteen'],
    [/\b13\b/g, 'thirteen'],
    [/\b10\b/g, 'ten'],
    [/\b7\b/g, 'seven'],
    [/\b5\b/g, 'five'],
    [/\b1\.8 million\b/g, 'one point eight million'],

    // Acronyms & Russian/Soviet institutions
    [/\bUS\b/g, 'U S'],
    [/\bUSSR(['’]s)?\b/g, (_, s) => `U S S R${s || ''}`],
    [/\bNKVD(['’]s)?\b/g, (_, s) => `N K V D${s || ''}`],
    [/\bOGPU\b/g, 'O G P U'],
    [/\bMRC\b/g, 'M R C'],
    [/\bMTS\b/g, 'M T S'],
    [/\bNEP\b/g, 'N E P'],
    [/\bSRs\b/g, 'S Rs'],
    [/\bSR\b/g, 'S R'],
    [/\bWWI\b/g, 'the First World War'],

    // Russian names, places & historical terms
    [/\bTsarina\b/g, 'Tsa-ree-na'],
    [/\bRasputin(['’]s)?\b/g, (_, s) => `Ras-pyoo-tin${s || ''}`],
    [/\bYusupov\b/g, 'Yoo-soo-poff'],
    [/\bMogilev\b/g, 'Mo-gee-lyoff'],
    [/\bBrusilov(['’]s)?\b/g, (_, s) => `Broo-see-loff${s || ''}`],
    [/\bPutilov\b/g, 'Poo-tee-loff'],
    [/\bNevsky Prospekt\b/g, 'Nev-skee Pros-pekt'],
    [/\bVyborg\b/g, 'Vee-borg'],
    [/\bKhabalov\b/g, 'Kha-bah-loff'],
    [/\bVolynsky\b/g, 'Vo-lin-skee'],
    [/\bTauride\b/g, 'Tow-reed'],
    [/\bPskov\b/g, 'Pskoff'],
    [/\bGuchkov\b/g, 'Gooch-koff'],
    [/\bShulgin\b/g, 'Shool-geen'],
    [/\bMikhail\b/g, 'Mee-khile'],
    [/\bLvov\b/g, 'Lvoff'],
    [/\bKerensky(['’]s)?\b/g, (_, s) => `Ke-ren-skee${s || ''}`],
    [/\bMilyukov\b/g, 'Mil-yoo-koff'],
    [/\bOkhrana\b/g, 'Okh-rah-na'],
    [/\bKornilov(['’]s)?\b/g, (_, s) => `Kor-nee-loff${s || ''}`],
    [/\bKamenev(['’]s)?\b/g, (_, s) => `Kah-men-yeff${s || ''}`],
    [/\bZinoviev(['’]s)?\b/g, (_, s) => `Zee-no-vyef${s || ''}`],
    [/\bBukharin(['’]s)?\b/g, (_, s) => `Boo-khah-rin${s || ''}`],
    [/\bRykov\b/g, 'Ry-koff'],
    [/\bTomsky\b/g, 'Tom-skee'],
    [/\bSmolny\b/g, 'Smol-nee'],
    [/\bPravda\b/g, 'Prahv-da'],
    [/\bSovnarkom\b/g, 'Sov-nar-kom'],
    [/\bKadets\b/g, 'Ka-dets'],
    [/\bCheka(['’]s)?\b/g, (_, s) => `Cheh-ka${s || ''}`],
    [/\bDzerzhinsky(['’]s)?\b/g, (_, s) => `Zer-zhin-skee${s || ''}`],
    [/\bBrest-Litovsk\b/g, 'Brest Lee-tovsk'],
    [/\bDenikin(['’]s)?\b/g, (_, s) => `Den-ee-kin${s || ''}`],
    [/\bYudenich\b/g, 'Yoo-den-itch'],
    [/\bKolchak\b/g, 'Kol-chak'],
    [/\bWrangel(['’]s)?\b/g, (_, s) => `Vran-gel${s || ''}`],
    [/\bTsaritsyn\b/g, 'Tsa-reet-sin'],
    [/\bYekaterinburg\b/g, 'Ye-kat-er-in-burg'],
    [/\bIpatiev\b/g, 'Ee-pat-yev'],
    [/\bprodrazverstka\b/gi, 'prod-raz-vyorst-ka'],
    [/\bTambov\b/g, 'Tam-boff'],
    [/\bKronstadt\b/g, 'Kron-shtat'],
    [/\bTukhachevsky(['’]s)?\b/g, (_, s) => `Too-kha-chev-skee${s || ''}`],
    [/\bPolitburo\b/g, 'Pol-it-byoo-roh'],
    [/\bNepmen\b/g, 'Nep-men'],
    [/\bdekulakisation\b/gi, 'dee-koo-lak-eye-zay-shun'],
    [/\bkulaks\b/g, 'koo-laks'],
    [/\bkulak\b/g, 'koo-lak'],
    [/\bKollontai\b/g, 'Kol-lon-tye'],
    [/\bZhenotdel\b/g, 'Zhe-not-del'],
    [/\bLunacharsky\b/g, 'Loo-na-char-skee'],
    [/\bLikbez\b/g, 'Leek-bez'],
    [/\bRabfaks\b/g, 'Rahb-faks'],
    [/\bKomsomol\b/g, 'Kom-so-mol'],
    [/\bAgitprop\b/g, 'Aj-it-prop'],
    [/\bEisenstein(['’]s)?\b/g, (_, s) => `Eye-zen-stine${s || ''}`],
    [/\bGlavlit\b/g, 'Glav-lit'],
    [/\bAlma-Ata\b/g, 'Al-ma Ah-ta'],
    [/\bKirov(['’]s)?\b/g, (_, s) => `Kee-roff${s || ''}`],
    [/\bVyshinsky\b/g, 'Vy-shin-skee'],
    [/\bYagoda\b/g, 'Ya-goh-da'],
    [/\bYezhovshchina\b/g, 'Ye-zhoff-shchee-na'],
    [/\bYezhov(['’]s)?\b/g, (_, s) => `Ye-zhoff${s || ''}`],
    [/\bBeria\b/g, 'Beh-ree-a'],
    [/\bBlyukher\b/g, 'Blyoo-kher'],
    [/\bYegorov\b/g, 'Ye-gor-off'],
    [/\bGulag\b/g, 'Goo-lag'],
    [/\bKolyma\b/g, 'Ko-lee-ma'],
    [/\bVorkuta\b/g, 'Vor-koo-ta'],
    [/\bBelomor\b/g, 'Bel-o-mor'],
    [/\bzeks\b/g, 'zeks'],
    [/\bIzvestia\b/g, 'Iz-vest-ya'],
    [/\bMukhina(['’]s)?\b/g, (_, s) => `Moo-khee-na${s || ''}`],
    [/\bMandelstam\b/g, 'Man-del-shtam'],
    [/\bPavlik Morozov\b/g, 'Pav-lik Mo-ro-zoff'],
    [/\bkolkhozes\b/g, 'kol-khoz-ez'],
    [/\bkolkhoz\b/g, 'kol-khoz'],
    [/\bbab’i bunty\b/g, 'bahb-yee boon-tee'],
    [/\bHolodomor\b/g, 'Ho-lo-do-mor'],
    [/\bKazakhstan\b/g, 'Ka-zakh-stahn'],
    [/\bGosplan\b/g, 'Goss-plahn'],
    [/\bMagnitogorsk\b/g, 'Mag-nee-to-gorsk'],
    [/\bKuznetsk\b/g, 'Kooz-netsk'],
    [/\bDnieproges\b/g, 'Dnyep-ro-ges'],
    [/\bStakhanovites\b/g, 'Sta-khah-no-vites'],
    [/\bStakhanovite\b/g, 'Sta-khah-no-vite'],
    [/\bStakhanov(['’]s)?\b/g, (_, s) => `Sta-khah-noff${s || ''}`],
    [/\bDonbas\b/g, 'Don-bass'],
    [/\bkommunalki\b/g, 'kom-oo-nal-kee'],
    [/\bkommunalka\b/g, 'kom-oo-nal-ka'],
    [/\bnomenklatura\b/g, 'no-men-kla-tyoo-ra'],
    [/\bdachas\b/g, 'dah-chas'],
    [/\bKorenizatsiya\b/g, 'Ko-re-nee-zats-ya'],
    [/\bUzbekistan\b/g, 'Ooz-bek-i-stahn'],
    [/\bbezprizorniki\b/g, 'bez-pree-zor-nee-kee'],
    [/\bPasha Angelina\b/g, 'Pah-sha An-ge-lee-na'],
  ];

  for (const [re, rep] of pairs) {
    t = t.replace(re, rep);
  }
  return t;
}

const COVER_PATCHES = {
  lesson_1_1: {
    hookSub: 'Explore Eastern Front defeats, freezing bread queues, and Rasputin’s grip over the Romanov court.',
  },
  lesson_1_2: {
    hookSub: 'Follow eight icy days from Putilov lockouts and Women’s Day marches to garrison mutiny and abdication.',
  },
  lesson_1_3: {
    image: '/images/russia_soviet_union/l02_b2_petrograd_soviet_meeting.jpg',
    provenance: 'Soldiers’ and workers’ deputies packed inside the Tauride Palace chamber of the Petrograd Soviet, spring 1917 (Public Domain).',
    hookSub: 'Trace Dual Control inside the Tauride Palace, Order Number 1, the June Offensive, and Kornilov’s revolt.',
  },
  lesson_1_4: {
    hookSub: 'Follow Lenin’s sealed train, the July Days crackdown, and Trotsky’s October takeover of Petrograd.',
  },
  lesson_2_1: {
    hookSub: 'Examine early Sovnarkom decrees, closing the Constituent Assembly, and the harsh Treaty of Brest-Litovsk.',
  },
  lesson_2_2: {
    hookSub: 'Compare Trotsky’s five-million Red Army and central railways against divided White armies and foreign troops.',
  },
  lesson_2_3: {
    hookSub: 'Trace the Red Terror, War Communism’s famine, the Kronstadt mutiny, and the birth of the USSR.',
  },
  lesson_2_4: {
    hookSub: 'Weigh Lenin’s NEP economic retreat alongside 1920s reforms for women, literacy drives, and Soviet culture.',
  },
  lesson_3_1: {
    hookSub: 'See how Stalin used Lenin’s hidden Testament, party posts, and rival splits to take sole power by 1929.',
  },
  lesson_3_2: {
    hookSub: 'Trace Kirov’s murder, the Moscow Show Trials, Yezhov’s NKVD quotas, army purges, and the Gulag.',
  },
  lesson_3_3: {
    hookSub: 'Explore Glavlit censorship, Socialist Realism, attacks on religion, the 1936 Constitution, and Stalin’s cult.',
  },
  lesson_3_4: {
    hookSub: 'Examine strict 1930s schools, Komsomol youth leagues, airbrushed photos, and the Short Course history.',
  },
  lesson_4_1: {
    hookSub: 'Trace Stalin’s war on kulaks, forced collective farms, livestock slaughter, and the 1932–33 Ukrainian famine.',
  },
  lesson_4_2: {
    hookSub: 'Weigh Gosplan’s coal and steel boom at Dnieproges against Gulag labour and Stakhanovite pressure.',
  },
  lesson_4_3: {
    hookSub: 'Compare overcrowded communal flats and rural passport bans with Moscow Metro palaces and clinic gains.',
  },
  lesson_4_4: {
    hookSub: 'Examine the 1936 Family Code, women’s double burden in factories, and mass borderland deportations.',
  },
};

const QUICKCHECK_PATCHES = {
  lesson_1_2: {
    0: {
      fb: 'Workers at the Putilov engineering works were locked out on 22 February 1917, pouring angry strikers into the streets.',
    },
  },
};

// Eyes-First verified non-portrait archival visuals, origins, captions & compareImages
const VISUAL_PATCHES = {
  lesson_1_1: {
    b1: { originX: 46, originY: 68, scale: 1.60, caption: 'Close detail: citizens and armed guards crowded behind wooden crate barricades in snowy Petrograd, early 1917.' },
    b2: { image: '/images/russia_soviet_union/l01_b1_tsarist_ww1_front.jpg', originX: 42, originY: 45, caption: 'Loyal Russian soldier aiming his rifle to turn back retreating comrades along the Eastern Front, 1917.', sourceMeta: 'Eastern Front Archival Photograph • 1917' },
    b3: { image: '/images/russia_soviet_union/atlas/rsu_atlas_kt1_1917_revolutions.svg', originX: 50, originY: 50, caption: 'Cartographic map of European Russia linking Mogilev Stavka HQ and railways to restive Petrograd, Moscow, and Ukraine.', sourceMeta: 'The History Revision Hub Original Cartography • 2026' },
    b4: { image: '/images/russia_soviet_union/l01_scene_strikes_pitylov.jpg', originX: 50, originY: 60, caption: 'Armed workers and soldiers holding snowy Liteiny Prospekt behind wooden barricades and field guns in Petrograd.', sourceMeta: 'Petrograd Street Photograph • Early 1917' },
    b5: { image: '/images/russia_soviet_union/l01_src_a_duma_february.jpg', originX: 50, originY: 50, caption: 'Official admission pass to the Imperial State Duma, whose deputies condemned palace blunders by late 1916.', sourceMeta: 'Russian State Museum Collection' },
    b6: { image: '/images/russia_soviet_union/l01_src_b_rasputin_cartoon.jpg', originX: 50, originY: 45, caption: '1916 underground satirical cartoon showing Grigory Rasputin holding Tsar Nicholas II and Tsarina Alexandra as puppets.', sourceMeta: 'Underground Russian Satirical Postcard • 1916' },
    b7: {
      image: '/images/russia_soviet_union/unit_cover_russia_wide.jpg',
      originX: 42,
      originY: 46,
      caption: 'Mass protesters marching through snowy Petrograd streets behind political banners calling for freedom.',
      sourceMeta: 'Petrograd Archival Photograph • 1917',
      compareImages: [
        { src: '/images/russia_soviet_union/l01_b1_tsarist_ww1_front.jpg', label: 'Eastern Front Defeats', sub: '1914–1916', tone: 'red' },
        { src: '/images/russia_soviet_union/l01_scene_strikes_pitylov.jpg', label: 'Inflation & Strikes', sub: '1915–Feb 1917', tone: 'blue' },
        { src: '/images/russia_soviet_union/l01_src_b_rasputin_cartoon.jpg', label: 'Rasputin & Court', sub: '1915–Dec 1916', tone: 'gold' },
      ],
    },
  },
  lesson_1_2: {
    b1: { originX: 50, originY: 42, scale: 1.58, caption: 'Close detail: women textile workers and strikers marching past trams under cloth banners on 23 February 1917.' },
    b2: { image: '/images/russia_soviet_union/cover_kt1_1917_revolution.jpg', originX: 46, originY: 66, caption: 'Snowy Petrograd street barricades erected as Putilov metalworks lockouts joined Women’s Day marches.', sourceMeta: 'Petrograd Street Photograph • Early 1917' },
    b3: { image: '/images/russia_soviet_union/unit_cover_russia_wide.jpg', originX: 38, originY: 42, caption: 'Crowded Petrograd procession marching beneath tall protest banners during the 1917 upheaval.', sourceMeta: 'Petrograd Archival Photograph • 1917' },
    b4: { image: '/images/russia_soviet_union/l02_src_a_order_no1_soldiers.jpg', originX: 52, originY: 62, caption: 'Mutinous Petrograd garrison soldiers packing around a requisitioned car with rifles in February and March 1917.', sourceMeta: 'Petrograd Garrison Chronicle • 1917' },
    b5: { image: '/images/russia_soviet_union/l02_b2_petrograd_soviet_meeting.jpg', originX: 46, originY: 54, caption: 'Elected soldiers’ and workers’ deputies filling the Tauride Palace chamber of the Petrograd Soviet.', sourceMeta: 'Tauride Palace Archival Photograph • 1917' },
    b6: { image: '/images/russia_soviet_union/l01_b3_tsar_abdication_train.jpg', originX: 68, originY: 46, caption: 'Former Tsar Nicholas II (standing right by woodpile) under armed guard at Tsarskoye Selo after abdicating.', sourceMeta: 'Beinecke / Romanov Collection • 1917' },
    b7: {
      image: '/images/russia_soviet_union/l01_scene_strikes_pitylov.jpg',
      originX: 50,
      originY: 56,
      caption: 'Armed revolutionary soldiers with captured field guns and crate barricades holding Liteiny Prospekt, Petrograd.',
      sourceMeta: 'Petrograd Street Photograph • March 1917',
      compareImages: [
        { src: '/images/russia_soviet_union/cover_kt1_1917_revolution.jpg', label: 'Lockouts & Marches', sub: '18–23 Feb 1917', tone: 'red' },
        { src: '/images/russia_soviet_union/l02_src_a_order_no1_soldiers.jpg', label: 'Garrison Mutiny', sub: '26–27 Feb 1917', tone: 'blue' },
        { src: '/images/russia_soviet_union/l01_b3_tsar_abdication_train.jpg', label: 'Abdication at Pskov', sub: '2–3 Mar 1917', tone: 'gold' },
      ],
    },
  },
  lesson_1_3: {
    b0: { image: '/images/russia_soviet_union/l02_b2_petrograd_soviet_meeting.jpg', originX: 50, originY: 50, caption: 'Soldiers’ and workers’ deputies packed inside the Tauride Palace chamber of the Petrograd Soviet, 1917.', sourceMeta: 'Tauride Palace Archival Photograph • 1917' },
    b1: { image: '/images/russia_soviet_union/l02_b2_petrograd_soviet_meeting.jpg', originX: 34, originY: 58, scale: 1.58, caption: 'Close detail: packed soldiers’ benches and speaker’s rostrum inside the Tauride Palace Soviet assembly.', sourceMeta: 'Tauride Palace Archival Photograph • 1917' },
    b2: { image: '/images/russia_soviet_union/l01_src_a_duma_february.jpg', originX: 50, originY: 50, caption: 'Admission pass to the Imperial State Duma, whose former deputies formed the unelected Provisional Government.', sourceMeta: 'Russian State Museum Collection' },
    b3: { image: '/images/russia_soviet_union/l02_src_a_order_no1_soldiers.jpg', originX: 52, originY: 60, caption: 'Armed Petrograd soldiers who obeyed the Soviet under Order Number 1 before obeying cabinet ministers.', sourceMeta: 'Petrograd Garrison Chronicle • 1917' },
    b4: { image: '/images/russia_soviet_union/l03_src_b_jun_demonstration.jpg', originX: 58, originY: 42, caption: 'Petrograd marchers on 18 June 1917 holding banners reading All Power to the People and Down with Capitalist Ministers.', sourceMeta: 'Boris Souvarine Archive • 18 June 1917' },
    b5: { image: '/images/russia_soviet_union/l02_src_b_kerensky_front.jpg', originX: 50, originY: 45, caption: 'Le Miroir front page, 8 July 1917: War Minister Kerensky walking with General Brusilov during the June Offensive.', sourceMeta: 'Le Miroir No. 189 • 8 July 1917' },
    b6: { image: '/images/russia_soviet_union/l02_b3_kornilov_troops_1917.jpg', originX: 38, originY: 44, caption: 'General Lavr Kornilov (left) with Boris Savinkov arriving in an open car shortly before the August 1917 revolt.', sourceMeta: 'Moscow State Conference • August 1917' },
    b7: {
      image: '/images/russia_soviet_union/l03_b3_red_guards_factory.jpg',
      originX: 50,
      originY: 50,
      caption: 'Armed Red Guards of Petrograd’s Vulkan factory—Kerensky’s panic over Kornilov handed Bolshevik militias 40,000 rifles.',
      sourceMeta: 'Petrograd Archival Photograph • Oct 1917',
      compareImages: [
        { src: '/images/russia_soviet_union/l01_src_a_duma_february.jpg', label: 'Unelected Cabinet', sub: '2–3 Mar 1917', tone: 'red' },
        { src: '/images/russia_soviet_union/l03_src_b_jun_demonstration.jpg', label: 'War & Land Anger', sub: 'Mar–May 1917', tone: 'blue' },
        { src: '/images/russia_soviet_union/l02_b3_kornilov_troops_1917.jpg', label: 'Kornilov Revolt', sub: 'Aug–Sep 1917', tone: 'gold' },
      ],
    },
    b8: { image: '/images/russia_soviet_union/l02_b2_petrograd_soviet_meeting.jpg', caption: 'Soldiers’ and workers’ deputies packed inside the Tauride Palace chamber of the Petrograd Soviet, 1917.' },
    b9: { image: '/images/russia_soviet_union/l02_b2_petrograd_soviet_meeting.jpg', caption: 'Soldiers’ and workers’ deputies packed inside the Tauride Palace chamber of the Petrograd Soviet, 1917.' },
  },
  lesson_1_4: {
    b1: { originX: 58, originY: 54, scale: 1.62, caption: 'Close detail: demonstrators diving for cover across Nevsky Prospekt tramlines during the July Days firing.' },
    b2: { image: '/images/russia_soviet_union/l03_b1_lenin_finland_station.jpg', originX: 40, originY: 40, caption: 'Vladimir Lenin walking through Stockholm in April 1917 aboard the German-arranged return to Petrograd.', sourceMeta: 'Stockholm Archival Photograph • April 1917' },
    b3: { image: '/images/russia_soviet_union/l03_src_a_pravda_1917.jpg', originX: 50, originY: 45, caption: '1917 editions of Bolshevik newspapers Rabochy Put and Pravda rallying support around Peace, Bread and Land.', sourceMeta: 'Soviet Press Archive • 1917' },
    b4: { image: '/images/russia_soviet_union/l04_src_a_mrc_trotsky.jpg', originX: 52, originY: 48, caption: 'Leon Trotsky saluting Red soldiers—Trotsky led the Military Revolutionary Committee that planned October’s takeover.', sourceMeta: 'Through the Russian Revolution • 1917–18' },
    b5: { image: '/images/russia_soviet_union/l04_b2_aurora_cruiser.jpg', originX: 50, originY: 55, caption: 'Baltic Fleet cruiser Aurora, whose blank shell on 25 October 1917 signalled Red Guards to enter the Winter Palace.', sourceMeta: 'Russian Naval Archive' },
    b6: { image: '/images/russia_soviet_union/l04_b3_winter_palace_aftermath.jpg', originX: 50, originY: 48, caption: 'Women’s Death Battalion soldiers with stacked rifles outside the Winter Palace, one of few units left to guard ministers.', sourceMeta: 'Petrograd Archival Photograph • Nov 1917' },
    b7: {
      image: '/images/russia_soviet_union/l04_src_b_decree_peace_land.jpg',
      originX: 50,
      originY: 44,
      caption: 'Original Izvestia front page of 28 October 1917 printing Lenin’s Decree on Land immediately after power changed hands.',
      sourceMeta: 'Izvestia Issue No. 209 • 28 Oct 1917',
      compareImages: [
        { src: '/images/russia_soviet_union/l03_b1_lenin_finland_station.jpg', label: 'Lenin’s April Theses', sub: '3–4 Apr 1917', tone: 'red' },
        { src: '/images/russia_soviet_union/l04_src_a_mrc_trotsky.jpg', label: 'Trotsky & the MRC', sub: '10–24 Oct 1917', tone: 'blue' },
        { src: '/images/russia_soviet_union/l04_b3_winter_palace_aftermath.jpg', label: 'Winter Palace Falls', sub: '25–26 Oct 1917', tone: 'gold' },
      ],
    },
  },
  lesson_2_1: {
    b1: { originX: 46, originY: 64, scale: 1.60, caption: 'Close detail: armed Red Guards and sailors with Maxim machine guns outside the Tauride Palace, January 1918.' },
    b2: { image: '/images/russia_soviet_union/l04_src_b_decree_peace_land.jpg', originX: 50, originY: 42, caption: 'Izvestia front page of 28 October 1917 publishing the Bolshevik Decree on Land across Russia.', sourceMeta: 'Izvestia Issue No. 209 • 28 Oct 1917' },
    b3: { image: '/images/russia_soviet_union/l03_b3_red_guards_factory.jpg', originX: 50, originY: 50, caption: 'Armed Vulkan factory Red Guards backing Sovnarkom’s bans on hostile newspapers, Kadets, and rival critics.', sourceMeta: 'Petrograd Archival Photograph • Oct 1917' },
    b4: { image: '/images/russia_soviet_union/l05_src_b_chernov_sr_poster.jpg', originX: 42, originY: 48, caption: 'Demonstrators in Petrograd carrying Long Live the Constituent Assembly banners on 5 January 1918.', sourceMeta: 'Petrograd Street Photograph • Jan 1918' },
    b5: { image: '/images/russia_soviet_union/l05_b2_brest_litovsk_signing.jpg', originX: 50, originY: 52, caption: 'Delegates seated across the peace table inside the fortress of Brest-Litovsk, winter 1917–18.', sourceMeta: 'German Federal Archive (Bundesarchiv)' },
    b6: { image: '/images/russia_soviet_union/l05_src_a_brest_map_1918.png', originX: 42, originY: 52, caption: 'Map of vast western lands surrendered by Russia under the March 1918 Treaty of Brest-Litovsk.', sourceMeta: 'Historical Boundary Map • 1918' },
    b7: {
      image: '/images/russia_soviet_union/l03_src_a_pravda_1917.jpg',
      originX: 50,
      originY: 48,
      caption: 'November 1917 issues of Pravda announcing Sovnarkom’s Decrees on Peace and on Land.',
      sourceMeta: 'Soviet Press Archive • Nov 1917',
      compareImages: [
        { src: '/images/russia_soviet_union/l04_src_b_decree_peace_land.jpg', label: 'Popular Decrees', sub: 'Oct–Nov 1917', tone: 'red' },
        { src: '/images/russia_soviet_union/l05_src_b_chernov_sr_poster.jpg', label: 'Assembly Shut Down', sub: 'Jan 1918', tone: 'blue' },
        { src: '/images/russia_soviet_union/l05_src_a_brest_map_1918.png', label: 'Brest-Litovsk Losses', sub: 'Mar 1918', tone: 'gold' },
      ],
    },
  },
  lesson_2_2: {
    b1: { originX: 38, originY: 50, scale: 1.58, caption: 'Close detail: conscript Red Army soldiers marching with bayonets in Kharkiv, 1920.' },
    b2: { image: '/images/russia_soviet_union/atlas/rsu_atlas_kt2_civil_war_brest_litovsk.svg', originX: 50, originY: 50, caption: 'Map showing the compact Red railway heartland encircled by rival White armies and Allied ports, 1918–21.', sourceMeta: 'The History Revision Hub Original Cartography • 2026' },
    b3: { image: '/images/russia_soviet_union/l06_b2_trotsky_armoured_train.jpg', originX: 54, originY: 48, caption: 'Armoured train United Russia with heavy rail-mounted artillery near Tsaritsyn in 1919 during fast-moving rail warfare.', sourceMeta: 'Russian Civil War Archive • 1919' },
    b4: { image: '/images/russia_soviet_union/l04_src_a_mrc_trotsky.jpg', originX: 50, originY: 48, caption: 'War Commissar Leon Trotsky saluting Red Army troops on Red Square—he built a five-million-strong conscript force.', sourceMeta: 'Through the Russian Revolution • 1917–18' },
    b5: { image: '/images/russia_soviet_union/l06_src_a_bolshevik_poster_vrangel.jpg', originX: 50, originY: 36, caption: 'Dmitry Moor’s 1920 Bolshevik recruitment poster Have You Volunteered? rallying factory workers to the front.', sourceMeta: 'Soviet Civil War Poster • 1920' },
    b6: { image: '/images/russia_soviet_union/l06_src_b_white_poster.jpg', originX: 50, originY: 45, caption: 'White Army 1919 propaganda poster portraying Leon Trotsky astride Kremlin walls above human skulls.', sourceMeta: 'OSVAG Southern Russia Poster • 1919' },
    b7: {
      image: '/images/russia_soviet_union/l05_b2_brest_litovsk_signing.jpg',
      originX: 50,
      originY: 50,
      caption: 'Brest-Litovsk peace delegates—Russia’s harsh 1918 exit outraged patriots and Allies, helping spark Civil War.',
      sourceMeta: 'German Federal Archive (Bundesarchiv)',
      compareImages: [
        { src: '/images/russia_soviet_union/atlas/rsu_atlas_kt2_civil_war_brest_litovsk.svg', label: 'Multi-Front War', sub: 'Summer 1918', tone: 'red' },
        { src: '/images/russia_soviet_union/l04_src_a_mrc_trotsky.jpg', label: 'Trotsky’s Red Army', sub: '1918–1920', tone: 'blue' },
        { src: '/images/russia_soviet_union/l06_src_b_white_poster.jpg', label: 'Cost & Dictatorship', sub: '1920–1921', tone: 'gold' },
      ],
    },
  },
  lesson_2_3: {
    b1: { originX: 56, originY: 54, scale: 1.62, caption: 'Close detail: Red Army troops in white snow cloaks advancing across frozen sea ice toward Kronstadt, March 1921.' },
    b2: { image: '/images/russia_soviet_union/l07_src_a_romanov_ekaterinburg.jpg', originX: 44, originY: 42, caption: 'Former Tsar Nicholas II and his daughters in Siberian captivity at Tobolsk before their July 1918 execution.', sourceMeta: 'Beinecke Library / Romanov Collection' },
    b3: { image: '/images/russia_soviet_union/l07_b1_cheka_lubyanka_1919.jpg', originX: 50, originY: 48, caption: 'Archival Cheka execution protocol ordering immediate shooting without normal court trial.', sourceMeta: 'Archival Cheka Protocol • 1923' },
    b4: { image: '/images/russia_soviet_union/l07_b2_war_communism_requisition.jpg', originX: 45, originY: 56, caption: 'Starving patients in a Volga famine ward in 1921 after War Communism seizures and drought killed millions.', sourceMeta: 'Fridtjof Nansen Collection • 1921' },
    b5: { image: '/images/russia_soviet_union/l04_b2_aurora_cruiser.jpg', originX: 50, originY: 55, caption: 'Baltic Fleet warship Aurora—veteran Baltic sailors turned against Bolshevik dictatorship at Kronstadt in March 1921.', sourceMeta: 'Russian Naval Archive' },
    b6: { image: '/images/russia_soviet_union/atlas/rsu_atlas_kt2_civil_war_brest_litovsk.svg', originX: 50, originY: 50, caption: 'Map of Soviet Russia and borderlands unified under Moscow’s centralised Communist Party by December 1922.', sourceMeta: 'The History Revision Hub Original Cartography • 2026' },
    b7: {
      image: '/images/russia_soviet_union/l07_src_b_famine_relief_1921.jpg',
      originX: 48,
      originY: 52,
      caption: 'Save the Children relief photograph from the 1921 Volga famine that forced Lenin to abandon War Communism.',
      sourceMeta: 'Fridtjof Nansen / Save the Children • 1921',
      compareImages: [
        { src: '/images/russia_soviet_union/l07_src_a_romanov_ekaterinburg.jpg', label: 'Romanovs & Terror', sub: 'Jul–Sep 1918', tone: 'red' },
        { src: '/images/russia_soviet_union/l07_b2_war_communism_requisition.jpg', label: 'Famine & Unrest', sub: '1920–1922', tone: 'blue' },
        { src: '/images/russia_soviet_union/atlas/rsu_atlas_kt2_civil_war_brest_litovsk.svg', label: 'Politburo & USSR', sub: '1919–1922', tone: 'gold' },
      ],
    },
  },
  lesson_2_4: {
    b1: { originX: 56, originY: 50, scale: 1.56, caption: 'Close detail: Donbas power stations and railway links mapped in Lenin’s 1920 GOELRO electrification plan.' },
    b2: { image: '/images/russia_soviet_union/l07_src_b_famine_relief_1921.jpg', originX: 46, originY: 52, caption: '1921 Volga famine relief image—mass starvation after War Communism forced Lenin to launch the NEP.', sourceMeta: 'Fridtjof Nansen / Save the Children • 1921' },
    b3: { image: '/images/russia_soviet_union/cover_kt2_bolsheviks_1917_24.jpg', originX: 46, originY: 50, caption: 'Demobilised Red Army soldiers—many resented wealthy Nepmen flaunting cash profits under the 1920s NEP.', sourceMeta: 'Kharkiv Archival Photograph • 1920' },
    b4: { image: '/images/russia_soviet_union/l08_b3_womens_congress_1920s.jpg', originX: 46, originY: 50, caption: 'Women learning to read inside a 1920s Soviet literacy classroom beneath a Lenin portrait and study slogan.', sourceMeta: 'Chuvashia Likbez Archive • 1920s–30s' },
    b5: { image: '/images/russia_soviet_union/l12_src_b_short_course_history.jpg', originX: 50, originY: 42, caption: '1925 Leningrad Down with Illiteracy campaign poster urging every literate citizen to teach others.', sourceMeta: 'Down with Illiteracy Society • 1925' },
    b6: { image: '/images/russia_soviet_union/l08_b1_nep_market_traders.jpg', originX: 50, originY: 54, caption: 'Konstantin Melnikov’s Constructivist Kauchuk Workers’ Club in Moscow, built for 1920s clubs, films, and reading.', sourceMeta: 'Moscow Architectural Archive • Late 1920s' },
    b7: {
      image: '/images/russia_soviet_union/l08_src_b_pioneers_1922.jpg',
      originX: 50,
      originY: 50,
      caption: '1925 Druzhkovka Young Pioneers troop—youth groups blended summer camps with early Communist values.',
      sourceMeta: 'Druzhkovka Youth Archive • 1925',
      compareImages: [
        { src: '/images/russia_soviet_union/l07_src_b_famine_relief_1921.jpg', label: 'NEP Recovery', sub: 'Mar 1921', tone: 'red' },
        { src: '/images/russia_soviet_union/l08_b3_womens_congress_1920s.jpg', label: 'Women & Literacy', sub: '1921–1924', tone: 'blue' },
        { src: '/images/russia_soviet_union/l08_b1_nep_market_traders.jpg', label: 'Culture & Glavlit', sub: '1921–1924', tone: 'gold' },
      ],
    },
  },
  lesson_3_1: {
    b1: { originX: 38, originY: 48, scale: 1.62, caption: 'Close detail: Joseph Stalin and Lev Kamenev carrying Lenin’s coffin through Moscow, January 1924.' },
    b2: { image: '/images/russia_soviet_union/l09_src_a_stalin_lenin_gorki.jpg', originX: 48, originY: 44, caption: 'Vladimir Lenin seated beside Joseph Stalin at Gorki in September 1922 before writing his secret Testament.', sourceMeta: 'Maria Ulyanova / Gorki Archive • 1922' },
    b3: { image: '/images/russia_soviet_union/l10_b1_kirov_funeral_1934.jpg', originX: 50, originY: 44, caption: 'Stalin with regional Party chiefs Sergei Kirov and Nikolai Shvernik in 1926—regional patronage won Party votes.', sourceMeta: 'Soviet Party Archive • 1926' },
    b4: { image: '/images/russia_soviet_union/l09_b3_trotsky_opposition_1927.jpg', originX: 40, originY: 44, caption: 'Leon Trotsky saluting Red Army troops—Stalin’s Triumvirate stripped him of War Commissar power by 1925.', sourceMeta: 'Soviet Military Archive • 1920s' },
    b5: { image: '/images/russia_soviet_union/l09_b2_politburo_rivals_1920s.jpg', originX: 52, originY: 62, caption: 'Stalin on Lenin’s wooden Mausoleum in 1925 with purged figures later scratched out in black ink.', sourceMeta: 'Moscow Archival Photograph • Nov 1925' },
    b6: { image: '/images/russia_soviet_union/l09_src_b_trotsky_coyoacan.jpg', originX: 50, originY: 54, caption: 'Leon Trotsky’s preserved study in Mexican exile after Stalin expelled him from the USSR in 1929.', sourceMeta: 'Leon Trotsky House Museum, Coyoacán' },
    b7: {
      image: '/images/russia_soviet_union/cover_kt3_stalin_dictatorship.jpg',
      originX: 50,
      originY: 46,
      caption: 'Joseph Stalin flanked by loyalists Vyacheslav Molotov and Kliment Voroshilov after defeating all Politburo rivals.',
      sourceMeta: 'Pravda Press Archive • 1937',
      compareImages: [
        { src: '/images/russia_soviet_union/l09_src_a_stalin_lenin_gorki.jpg', label: 'Hidden Testament', sub: '1922–1924', tone: 'red' },
        { src: '/images/russia_soviet_union/l09_b3_trotsky_opposition_1927.jpg', label: 'Trotsky Isolated', sub: '1924–1925', tone: 'blue' },
        { src: '/images/russia_soviet_union/l09_src_b_trotsky_coyoacan.jpg', label: 'Bukharin Ousted', sub: '1928–1929', tone: 'gold' },
      ],
    },
  },
  lesson_3_2: {
    b0: { caption: 'Sergei Kirov (second right) seated with Joseph Stalin (second left) and Leningrad Party leaders, 1926—Kirov’s 1934 murder sparked the Terror.' },
    b1: { originX: 52, originY: 42, scale: 1.60, caption: 'Close detail: Joseph Stalin seated beside popular Leningrad Party chief Sergei Kirov before Kirov’s 1934 murder.' },
    b2: { image: '/images/russia_soviet_union/l10_src_b_yezhov_erased_after.jpg', originX: 58, originY: 50, caption: 'Stalin with Molotov, Voroshilov, and Beria in 1938 after Show Trials eliminated older Bolsheviks.', sourceMeta: 'Supreme Soviet Archive • 1938' },
    b3: { image: '/images/russia_soviet_union/l10_b2_moscow_show_trials_1936.jpg', originX: 50, originY: 48, caption: 'NKVD Troika extract dated 8 November 1937 ordering immediate shooting during the Great Terror.', sourceMeta: 'Kharkiv NKVD Archive • 8 Nov 1937' },
    b4: { image: '/images/russia_soviet_union/l10_src_a_yezhov_erased_before.jpg', originX: 62, originY: 48, caption: 'Stalin walking beside NKVD chief Nikolai Yezhov (right) and Molotov along the Moscow–Volga Canal in April 1937.', sourceMeta: 'Moscow–Volga Canal Archive • April 1937' },
    b5: { image: '/images/russia_soviet_union/l10_scene_tukhachevsky_1930s.jpg', originX: 48, originY: 44, caption: 'First five Soviet Marshals in November 1935—Tukhachevsky, Yegorov, and Blyukher were shot in 1937–38.', sourceMeta: 'Red Army Archive • Nov 1935' },
    b6: { image: '/images/russia_soviet_union/atlas/rsu_atlas_kt3_stalin_terror_gulags.svg', originX: 50, originY: 50, caption: 'Map of Moscow Show Trials, Leningrad purges, and Arctic and Siberian Gulag forced-labour camps.', sourceMeta: 'The History Revision Hub Original Cartography • 2026' },
    b7: {
      image: '/images/russia_soviet_union/l10_b3_gulag_work_camp.jpg',
      originX: 50,
      originY: 50,
      caption: 'Plan of the remote Butugychag Gulag uranium and tin mine camp in Kolyma, showing mine shafts and camp cemeteries.',
      sourceMeta: 'Butugychag Gulag Camp Plan',
      compareImages: [
        { src: '/images/russia_soviet_union/l10_src_b_yezhov_erased_after.jpg', label: 'Kirov & Show Trials', sub: '1934–1936', tone: 'red' },
        { src: '/images/russia_soviet_union/l10_src_a_yezhov_erased_before.jpg', label: 'Yezhov’s NKVD Quotas', sub: '1936–1938', tone: 'blue' },
        { src: '/images/russia_soviet_union/atlas/rsu_atlas_kt3_stalin_terror_gulags.svg', label: 'Gulag & 700,000 Shot', sub: '1930–1941', tone: 'gold' },
      ],
    },
    b8: { caption: 'Sergei Kirov (second right) seated with Joseph Stalin (second left) and Leningrad Party leaders, 1926—Kirov’s 1934 murder sparked the Terror.' },
    b9: { caption: 'Sergei Kirov (second right) seated with Joseph Stalin (second left) and Leningrad Party leaders, 1926—Kirov’s 1934 murder sparked the Terror.' },
  },
  lesson_3_3: {
    b1: { originX: 48, originY: 48, scale: 1.56, caption: 'Close detail: Soviet marchers in red-star caps raising flowers during a Moscow May Day parade.' },
    b2: { image: '/images/russia_soviet_union/l09_b2_politburo_rivals_1920s.jpg', originX: 52, originY: 60, caption: 'Soviet archival print with disgraced officials scratched out in ink—Glavlit censorship controlled every word and image.', sourceMeta: 'Moscow Archival Photograph • Nov 1925' },
    b3: { image: '/images/russia_soviet_union/l11_b2_worker_kolkhoz_woman_1937.jpg', originX: 46, originY: 42, caption: 'Vera Mukhina’s 1937 sculpture Worker and Kolkhoz Woman, showcasing Socialist Realism’s heroic ideal.', sourceMeta: 'Moscow Architectural Archive' },
    b4: { image: '/images/russia_soviet_union/l11_b3_cathedral_christ_saviour_demolished.jpg', originX: 50, originY: 50, caption: 'Dynamiting Moscow’s Cathedral of Christ the Saviour on 5 December 1931 during Stalin’s attack on religion.', sourceMeta: 'Moscow Historical Archive • 5 Dec 1931' },
    b5: { image: '/images/russia_soviet_union/l10_src_b_yezhov_erased_after.jpg', originX: 58, originY: 50, caption: 'Deputies of the Supreme Soviet elected under Stalin’s 1936 Constitution, where Article 126 locked in one-party rule.', sourceMeta: 'Supreme Soviet Archive • 1938' },
    b6: { image: '/images/russia_soviet_union/l12_src_a_stalin_children_mamlakat.jpg', originX: 44, originY: 40, caption: '1935 press photograph of Stalin lifting his daughter Svetlana, projecting him as protective Father of Peoples.', sourceMeta: 'Soviet Press Archive • 1935' },
    b7: {
      image: '/images/russia_soviet_union/l11_src_a_bezbozhnik_poster.jpg',
      originX: 50,
      originY: 50,
      caption: 'Dmitry Moor’s anti-religious poster The Triumph of Christianity for the League of the Militant Godless.',
      sourceMeta: 'League of the Militant Godless • 1920s–30s',
      compareImages: [
        { src: '/images/russia_soviet_union/l09_b2_politburo_rivals_1920s.jpg', label: 'Glavlit Censorship', sub: '1930s', tone: 'red' },
        { src: '/images/russia_soviet_union/l11_b3_cathedral_christ_saviour_demolished.jpg', label: 'War on Religion', sub: '1928–1941', tone: 'blue' },
        { src: '/images/russia_soviet_union/l12_src_a_stalin_children_mamlakat.jpg', label: 'Cult of Stalin', sub: '1930s–1941', tone: 'gold' },
      ],
    },
  },
  lesson_3_4: {
    b1: { originX: 54, originY: 54, scale: 1.58, caption: 'Close detail: Kazakh schoolgirl writing Stalin’s name in chalk while her teacher watches, 1934.' },
    b2: { image: '/images/russia_soviet_union/l12_src_b_short_course_history.jpg', originX: 50, originY: 42, caption: 'Soviet Down with Illiteracy poster—schools expanded rapidly, lifting adult literacy above 87 per cent by 1939.', sourceMeta: 'Down with Illiteracy Society • 1925' },
    b3: { image: '/images/russia_soviet_union/l12_b2_young_pioneers_1930s.jpg', originX: 42, originY: 56, caption: 'Young Pioneers dancing around an accordion player at Artek camp in 1931—youth clubs mixed fun with loyalty.', sourceMeta: 'Glavarkhiv Moscow • 1931' },
    b4: { image: '/images/russia_soviet_union/l10_src_a_yezhov_erased_before.jpg', originX: 60, originY: 48, caption: 'Original 1937 canal photo with NKVD chief Yezhov (right), whom Soviet retouchers later erased from history books.', sourceMeta: 'Moscow–Volga Canal Archive • April 1937' },
    b5: { image: '/images/russia_soviet_union/l11_src_b_palace_of_soviets_plan.jpg', originX: 50, originY: 50, caption: '1930s architectural model for Moscow’s planned Palace of Soviets—grand confidence masking fear of Article 58.', sourceMeta: 'Moscow Planning Archive • 1930s' },
    b6: { image: '/images/russia_soviet_union/cover_kt3_stalin_dictatorship.jpg', originX: 50, originY: 46, caption: 'Molotov, Stalin, and Voroshilov in 1937—fear, indoctrination, and promotions held the regime together by 1941.', sourceMeta: 'Pravda Press Archive • 1937' },
    b7: {
      image: '/images/russia_soviet_union/l08_src_b_pioneers_1922.jpg',
      originX: 50,
      originY: 50,
      caption: 'Young Pioneers detachment—youth groups and classrooms raised a new generation trained in loyalty to Stalin.',
      sourceMeta: 'Druzhkovka Youth Archive • 1925',
      compareImages: [
        { src: '/images/russia_soviet_union/l12_src_b_short_course_history.jpg', label: 'Disciplined Schools', sub: '1931–1939', tone: 'red' },
        { src: '/images/russia_soviet_union/l10_src_a_yezhov_erased_before.jpg', label: 'Rewriting History', sub: '1934–1938', tone: 'blue' },
        { src: '/images/russia_soviet_union/cover_kt3_stalin_dictatorship.jpg', label: 'Total Control', sub: 'By 1941', tone: 'gold' },
      ],
    },
  },
  lesson_4_1: {
    b1: { originX: 48, originY: 52, scale: 1.58, caption: 'Close detail: villagers pointing across a ploughed field toward a state tractor in Krikhatsky’s 1929 painting.' },
    b2: { image: '/images/russia_soviet_union/l13_src_b_kolkhoz_poster_1930s.jpg', originX: 50, originY: 42, caption: 'Ukrainian collective-farm poster urging peasants to bar priests and kulaks while tractors plough behind.', sourceMeta: 'Ukrainian State Poster • c.1930' },
    b3: { image: '/images/russia_soviet_union/l13_b2_dekulakisation_1930.jpg', originX: 44, originY: 46, caption: 'Peasant families evicted from homes in Donetsk in 1930 as officials forced farms into collective kolkhozes.', sourceMeta: 'Donetsk Regional Archive • c.1930' },
    b4: { image: '/images/russia_soviet_union/l14_src_a_stalingrad_tractor_1930.jpg', originX: 50, originY: 54, caption: 'Deported peasant children and families outside a snowy northern exile barrack in 1930 after dekulakisation.', sourceMeta: 'Northern Krai Exile Photograph • 1930' },
    b5: { image: '/images/russia_soviet_union/l13_src_a_kolkhoz_grain_transport.jpg', originX: 50, originY: 50, caption: 'Chart of state grain procurement from 1930 to 1933 showing high state seizures even as harvests fell.', sourceMeta: 'Davies & Wheatcroft Grain Data Chart' },
    b6: { image: '/images/russia_soviet_union/l13_b3_holodomor_kharkiv_1933.jpg', originX: 56, originY: 56, caption: 'Secret 1933 Kharkiv street photograph by Alexander Wienerberger showing starving victims during the Ukrainian famine.', sourceMeta: 'Diocesan Archive of Vienna • 1933' },
    b7: {
      image: '/images/russia_soviet_union/atlas/rsu_atlas_kt4_plans_collectivisation_deportations.svg',
      originX: 50,
      originY: 50,
      caption: 'Map linking Ukraine’s 1932–33 famine belt with Five-Year Plan factory cities and eastern deportation zones.',
      sourceMeta: 'The History Revision Hub Original Cartography • 2026',
      compareImages: [
        { src: '/images/russia_soviet_union/l13_src_b_kolkhoz_poster_1930s.jpg', label: 'Ending the NEP', sub: '1928–1929', tone: 'red' },
        { src: '/images/russia_soviet_union/l14_src_a_stalingrad_tractor_1930.jpg', label: 'War on Kulaks', sub: '1929–1933', tone: 'blue' },
        { src: '/images/russia_soviet_union/l13_b3_holodomor_kharkiv_1933.jpg', label: 'Ukrainian Famine', sub: '1932–1933', tone: 'gold' },
      ],
    },
  },
  lesson_4_2: {
    b1: { originX: 46, originY: 48, scale: 1.56, caption: 'Close detail: concrete buttresses, cranes, and rail tracks along the giant Dnieproges dam spillway.' },
    b2: { image: '/images/russia_soviet_union/l14_b1_magnitogorsk_furnaces.jpg', originX: 50, originY: 48, caption: '1931 Magnitostroi giant-builder badge commemorating the brand-new Urals steel city of Magnitogorsk.', sourceMeta: 'Leningrad Enamel Workshop • 1931' },
    b3: { image: '/images/russia_soviet_union/atlas/rsu_atlas_kt4_plans_collectivisation_deportations.svg', originX: 50, originY: 50, caption: 'Map of eastern Five-Year Plan giants—Magnitogorsk, Kuznetsk, Stalingrad, and Turksib—built east of European borders.', sourceMeta: 'The History Revision Hub Original Cartography • 2026' },
    b4: { image: '/images/russia_soviet_union/cover_kt4_economy_society.jpg', originX: 50, originY: 52, caption: 'Workers bolting an immense spiral water turbine casing inside the Dnieproges power station in 1932.', sourceMeta: 'RGAE State Economy Archive • 1932' },
    b5: { image: '/images/russia_soviet_union/l14_b3_belomor_canal_gulag.jpg', originX: 54, originY: 46, caption: 'OGPU chiefs overseeing Belomor Canal construction in July 1932, where tens of thousands of Gulag prisoners died.', sourceMeta: 'Belomor Canal Archive • July 1932' },
    b6: { image: '/images/russia_soviet_union/l14_src_b_turksib_railway_1930.jpg', originX: 50, originY: 56, caption: '1930s painting of female Stakhanovite shock workers assembling equipment—propaganda praised output stunts while raising norms.', sourceMeta: 'Tikhov Soviet Factory Painting • 1930s' },
    b7: {
      image: '/images/russia_soviet_union/l15_b2_moscow_metro_station_1935.jpg',
      originX: 48,
      originY: 46,
      caption: 'Ornate Kievskaya Moscow Metro station—showcase engineering of the Second Five-Year Plan.',
      sourceMeta: 'Moscow Metro Architecture (CC BY-SA 3.0)',
      compareImages: [
        { src: '/images/russia_soviet_union/l14_b1_magnitogorsk_furnaces.jpg', label: '10-Year Urgency', sub: '1928–1931', tone: 'red' },
        { src: '/images/russia_soviet_union/cover_kt4_economy_society.jpg', label: 'Heavy Output Boom', sub: '1928–1940', tone: 'blue' },
        { src: '/images/russia_soviet_union/l14_src_b_turksib_railway_1930.jpg', label: 'Stakhanovite Quotas', sub: '1935–1940', tone: 'gold' },
      ],
    },
  },
  lesson_4_3: {
    b1: { originX: 46, originY: 52, scale: 1.62, caption: 'Close detail: Moscow residents scrubbing laundry along stone Moskva River steps due to scarce indoor plumbing.' },
    b2: { image: '/images/russia_soviet_union/l16_src_a_motherhood_hospital_1930s.jpg', originX: 46, originY: 56, caption: 'Cramped 1935 Ural industrial workers’ dormitory packed with iron beds beneath a Stalin portrait and state slogan.', sourceMeta: 'Ural Aluminium Plant Archive • 1935' },
    b3: { image: '/images/russia_soviet_union/l15_src_a_internal_passport_ussr.jpg', originX: 52, originY: 48, caption: 'Soviet identity and residence booklet—from December 1932, internal passports locked movement across towns and farms.', sourceMeta: 'USSR Interior Ministry Specimen' },
    b4: { image: '/images/russia_soviet_union/l15_b3_torgsin_bread_queue_1930s.jpg', originX: 50, originY: 60, caption: 'Long queue outside a Kharkiv Torgsin hard-currency shop in 1932 while rural kolkhoz families faced deep poverty.', sourceMeta: 'State Archive of Ukraine • 1932' },
    b5: { image: '/images/russia_soviet_union/l14_src_a_stalingrad_tractor_1930.jpg', originX: 50, originY: 54, caption: 'Exiled peasant families outside a snowy northern special-settlement barrack—stark inequality separated elites from labourers.', sourceMeta: 'Northern Krai Exile Photograph • 1930' },
    b6: { image: '/images/russia_soviet_union/l15_b2_moscow_metro_station_1935.jpg', originX: 46, originY: 46, caption: 'Chandelier-lit marble arches on the Moscow Metro, celebrated as Palaces for the People alongside clinic gains.', sourceMeta: 'Moscow Metro Architecture (CC BY-SA 3.0)' },
    b7: {
      image: '/images/russia_soviet_union/l15_src_b_workers_club_sports_1930s.jpg',
      originX: 50,
      originY: 48,
      caption: 'Serp i Molot Workers’ Club in 1930s Moscow, offering factory employees sports, cinema, and evening classes.',
      sourceMeta: 'Moscow Constructivist Archive • 1930s',
      compareImages: [
        { src: '/images/russia_soviet_union/l16_src_a_motherhood_hospital_1930s.jpg', label: 'Crowded Towns', sub: '1928–1938', tone: 'red' },
        { src: '/images/russia_soviet_union/l15_b3_torgsin_bread_queue_1930s.jpg', label: 'Rural Hardship', sub: '1929–1941', tone: 'blue' },
        { src: '/images/russia_soviet_union/l15_b2_moscow_metro_station_1935.jpg', label: 'Health & Metro', sub: '1933–1941', tone: 'gold' },
      ],
    },
  },
  lesson_4_4: {
    b1: { originX: 48, originY: 42, scale: 1.54, caption: 'Close detail: tractor pioneer Pasha Angelina, Joseph Stalin, and Maria Demchenko clapping at the 1936 Komsomol Congress.' },
    b2: { image: '/images/russia_soviet_union/l16_src_b_hujum_unveiling_1927.jpg', originX: 50, originY: 56, caption: '1927 Hujum unveiling ceremony in Uzbekistan—radical 1920s campaigns soon gave way to Stalin’s 1936 Family Code.', sourceMeta: 'Central Asian Archive • 8 March 1927' },
    b3: { image: '/images/russia_soviet_union/l14_src_b_turksib_railway_1930.jpg', originX: 50, originY: 58, caption: 'Soviet women factory shock workers in a 1930s workshop painting—female employment topped 13 million by 1940.', sourceMeta: 'Tikhov Soviet Factory Painting • 1930s' },
    b4: { image: '/images/russia_soviet_union/l16_src_a_motherhood_hospital_1930s.jpg', originX: 46, originY: 54, caption: 'Women factory workers reading in a 1935 Ural hostel—while women worked in millions, top leadership stayed male.', sourceMeta: 'Ural Aluminium Plant Archive • 1935' },
    b5: { image: '/images/russia_soviet_union/l08_b3_womens_congress_1920s.jpg', originX: 46, originY: 50, caption: 'Village adult literacy classroom—1920s local-language encouragement yielded to compulsory Russian in 1938.', sourceMeta: 'Chuvashia Likbez Archive • 1920s–30s' },
    b6: { image: '/images/russia_soviet_union/l16_b3_soviet_ethnic_deportation_1937.jpg', originX: 50, originY: 58, caption: 'Aulie-Ata (Dzhambul) in Kazakhstan, 1930s—rail hub where deported Soviet Koreans and border minorities were unloaded.', sourceMeta: 'Kazakhstan Archival Photograph • 1930s' },
    b7: {
      image: '/images/russia_soviet_union/l11_b1_cult_of_stalin_parade.jpg',
      originX: 48,
      originY: 48,
      caption: 'Soviet women parading in Moscow—official posters hailed equality while double workloads and purges reshaped daily life.',
      sourceMeta: 'Glavarkhiv Moscow • Late 1930s',
      compareImages: [
        { src: '/images/russia_soviet_union/l16_src_b_hujum_unveiling_1927.jpg', label: '1936 Family Code', sub: '1930–1936', tone: 'red' },
        { src: '/images/russia_soviet_union/l14_src_b_turksib_railway_1930.jpg', label: 'Work & Politics', sub: '1928–1941', tone: 'blue' },
        { src: '/images/russia_soviet_union/l16_b3_soviet_ethnic_deportation_1937.jpg', label: 'Ethnic Deportations', sub: '1935–1941', tone: 'gold' },
      ],
    },
  },
};

// Clean, untruncated graphics[] cards synced with spoken figures (--strict-numbers)
const GRAPHIC_PATCHES = {
  lesson_1_1: [
    { bottom: { title: 'Growth of Opposition to the Tsar', sub: 'Why was Tsarist Russia close to collapse by February 1917?', tone: 'gold' } },
    { top: { kicker: '5 Million+ Casualties', title: 'Military Defeats in World War I', sub: 'Catastrophic losses & supply shortages', tone: 'red' }, bottom: { kicker: 'CAUSAL LINK', title: 'Tannenberg & Masurian Lakes', sub: 'Soldiers lacked boots, coats & artillery shells', tone: 'blue' } },
    { top: { kicker: '15M Peasants & 2M Horses', title: 'Rural Strain & Peasant Anger', sub: 'Villages stripped of labour and animals', tone: 'gold' }, bottom: { kicker: 'CAUSAL LINK', title: 'Grain Hoarding & Shortages', sub: 'Peasants refused worthless paper roubles', tone: 'gold' } },
    { top: { kicker: '300% Price Rise • 145,000 Strikers', title: 'Economic Crisis & Town Strikes', sub: 'Rail clogs halved Petrograd coal & flour', tone: 'blue' }, bottom: { kicker: 'CAUSAL LINK', title: 'Winter Bread Queues', sub: 'Real wages plunged; 145,000 struck in Jan 1917', tone: 'blue' } },
    { top: { kicker: '4 Prime Ministers in 16 Months', title: 'The Tsar as Commander-in-Chief', sub: 'August 1915 move to Mogilev HQ', tone: 'green' }, bottom: { kicker: 'CAUSAL LINK', title: 'Personal Blame on Nicholas', sub: 'Every defeat damaged the crown; Duma turned hostile', tone: 'gold' } },
    { top: { kicker: 'Dec 1916: Nobles Kill Rasputin', title: 'Alexandra, Rasputin & Isolation', sub: 'Ministerial “leapfrog” angered elites', tone: 'red' }, bottom: { kicker: 'CAUSAL LINK', title: 'Court Seen as Corrupt', sub: 'Yusupov’s murder plot could not save autocracy', tone: 'blue' } },
    { rows: [
      { kicker: '1914–1916', title: 'Eastern Front Defeats', sub: 'Over 5 million casualties & shell shortages', tone: 'red' },
      { kicker: '1915–FEB 1917', title: '300% Inflation & Town Strikes', sub: 'Halved flour supplies & 145,000 Jan 1917 strikers', tone: 'blue' },
      { kicker: '1915–DEC 1916', title: 'Alexandra, Rasputin & Isolation', sub: 'Nicholas blamed for war; nobles lost faith', tone: 'gold' },
    ] },
    { cards: [
      { kicker: 'KEY CAUSE', title: 'Military Defeat & Strain', sub: 'Over 5 million casualties and 15 million peasant conscripts broke army and village loyalty.', stat: '1914–1916', tone: 'red' },
      { kicker: 'DECISIVE SHIFT', title: '300% Inflation & Strikes', sub: 'Halved food deliveries and frozen bread queues pushed 145,000 workers out on strike.', stat: '1915–FEB 1917', tone: 'blue' },
      { kicker: 'VERDICT', title: 'Royal Isolation & Misrule', sub: 'Mogilev command and Rasputin scandals united workers, soldiers, and Duma elites against the Tsar.', stat: '1915–DEC 1916', tone: 'gold', bullets: ['Military collapse, city hunger & court scandal converged by Feb 1917'] },
    ] },
  ],
  lesson_1_2: [
    { bottom: { title: 'The February Revolution, 1917', sub: 'How did eight days of street protests topple Romanov rule?', tone: 'gold' } },
    { top: { kicker: '30,000 Locked Out • 90,000 March', title: 'Putilov Strikes & Women’s Day', sub: 'Bread rationing sparked Vyborg marches', tone: 'red' }, bottom: { kicker: 'CAUSAL LINK', title: '18–23 Feb Escalation', sub: 'Workers and textile women demanded bread & peace', tone: 'blue' } },
    { top: { kicker: '200,000 General Strike', title: 'Capital Paralysed in Two Days', sub: 'Trams halted; Cossacks refused to charge', tone: 'gold' }, bottom: { kicker: 'CAUSAL LINK', title: '24–25 Feb Breakdown', sub: 'Nicholas brushed off warnings 400 miles away', tone: 'gold' } },
    { top: { kicker: '170,000 Garrison Mutiny', title: 'Fatal Orders & Garrison Mutiny', sub: '40 shot on Nevsky; Volynsky regiment turned', tone: 'blue' }, bottom: { kicker: 'CAUSAL LINK', title: '26–27 Feb Turning Point', sub: 'Soldiers armed workers from fortress arsenals', tone: 'blue' } },
    { top: { kicker: 'Tauride Palace Twin Powers', title: 'Tsar’s Absence & Twin Powers', sub: 'Duma Committee & Petrograd Soviet formed', tone: 'green' }, bottom: { kicker: 'CAUSAL LINK', title: '27–28 Feb Collapse', sub: 'Rail workers blocked the Tsar’s train short of capital', tone: 'gold' } },
    { top: { kicker: '2–3 Mar 1917: Dynasty Ends', title: 'Abdication at Pskov', sub: 'Generals & Duma envoys urged Nicholas out', tone: 'red' }, bottom: { kicker: 'CAUSAL LINK', title: 'Mikhail Refused Crown', sub: '304 years of Romanov rule ended overnight', tone: 'blue' } },
    { rows: [
      { kicker: '18–23 FEB 1917', title: 'Putilov Strikes & Women’s Day', sub: '90,000 marched for bread, peace & an end to Tsarism', tone: 'red' },
      { kicker: '26–27 FEB 1917', title: 'Fatal Orders & Garrison Mutiny', sub: '170,000 troops mutinied after shooting on Nevsky Prospekt', tone: 'blue' },
      { kicker: '2–3 MAR 1917', title: 'Abdication at Pskov', sub: 'Generals abandoned Nicholas; Mikhail refused the crown', tone: 'gold' },
    ] },
    { cards: [
      { kicker: 'KEY CAUSE', title: 'Strikes & Bread Marches', sub: '30,000 locked-out Putilov workers joined Women’s Day crowds, swelling to 200,000 strikers.', stat: '18–25 FEB 1917', tone: 'red' },
      { kicker: 'DECISIVE SHIFT', title: 'Garrison Mutiny', sub: 'Once Volynsky soldiers refused orders to shoot, 170,000 troops armed Petrograd workers.', stat: '26–27 FEB 1917', tone: 'blue' },
      { kicker: 'VERDICT', title: 'Romanov Dynasty Falls', sub: 'Trapped at Pskov and abandoned by generals, Nicholas abdicated and Mikhail refused the throne.', stat: '2–3 MAR 1917', tone: 'gold', bullets: ['Army mutiny & elite desertion sealed 304 years of Romanov rule'] },
    ] },
  ],
  lesson_1_3: [
    { bottom: { title: 'Provisional Government & Dual Control', sub: 'Why did the Provisional Government fail to keep control?', tone: 'gold' } },
    { top: { kicker: 'Unelected Interim Cabinet', title: 'Establishment of Government', sub: 'Led by Prince Lvov & Kerensky on 2 March', tone: 'red' }, bottom: { kicker: 'CAUSAL LINK', title: 'Freedoms Without Authority', sub: 'Scrapped Okhrana yet lacked democratic legitimacy', tone: 'blue' } },
    { top: { kicker: '1 Mar: Soviet Holds Real Power', title: 'Dual Control & Order Number 1', sub: 'Troops obeyed Soviet over cabinet orders', tone: 'gold' }, bottom: { kicker: 'CAUSAL LINK', title: 'Authority Divided', sub: 'Petrograd Soviet controlled rail, post & troops', tone: 'gold' } },
    { top: { kicker: 'War Loans & Delayed Land', title: 'Weaknesses Over War & Land', sub: 'April Milyukov leak sparked protests', tone: 'blue' }, bottom: { kicker: 'CAUSAL LINK', title: 'Peasants Seized Estates', sub: 'Refusing to end war or redistribute land lost mass support', tone: 'blue' } },
    { top: { kicker: '400,000 June Casualties', title: 'Kerensky’s Disastrous Offensive', sub: '18 June Galicia push collapsed in desertions', tone: 'green' }, bottom: { kicker: 'CAUSAL LINK', title: 'Army Disintegrated', sub: 'Soldiers shot officers and walked home', tone: 'gold' } },
    { top: { kicker: '40,000 Rifles to Red Guards', title: 'Significance of Kornilov Revolt', sub: 'Aug 1917 march forced Kerensky to arm Bolsheviks', tone: 'red' }, bottom: { kicker: 'CAUSAL LINK', title: 'Bolsheviks Looked Heroic', sub: 'Kerensky lost both right-wing officers and workers', tone: 'blue' } },
    { rows: [
      { kicker: '2–3 MAR 1917', title: 'Unelected Cabinet & Order No. 1', sub: 'Dual Control left ministers powerless without Soviet consent', tone: 'red' },
      { kicker: 'MAR–JUN 1917', title: 'War, Land Delay & June Offensive', sub: '400,000 casualties and rural seizures ruined support', tone: 'blue' },
      { kicker: 'AUG–SEP 1917', title: 'Kornilov Revolt Arms Bolsheviks', sub: '40,000 rifles handed to Red Guards wrecked Kerensky', tone: 'gold' },
    ] },
    { cards: [
      { kicker: 'KEY CAUSE', title: 'Kornilov & Armed Left', sub: 'Begging the Soviet for help and giving 40,000 rifles to Red Guards left Bolsheviks armed and popular.', stat: 'AUG–SEP 1917', tone: 'red' },
      { kicker: 'DECISIVE SHIFT', title: 'Dual Control Paralysis', sub: 'Unelected Duma ministers lacked legitimacy while Order Number 1 gave the Soviet control of troops.', stat: 'MAR–MAY 1917', tone: 'blue' },
      { kicker: 'VERDICT', title: 'Fatal War & Land Blunders', sub: 'Continuing WWI through the 400,000-casualty June Offensive and stalling land reform ruined authority.', stat: 'JUN–JUL 1917', tone: 'gold', bullets: ['Dual Control + War & Land failures + Kornilov doomed Kerensky'] },
    ] },
  ],
  lesson_1_4: [
    { bottom: { title: 'Lenin’s Return & October Seizure', sub: 'How did the Bolsheviks seize power so swiftly in October 1917?', tone: 'gold' } },
    { top: { kicker: '3 Apr 1917: Sealed Train', title: 'Lenin’s Return & April Theses', sub: 'Peace, Bread and Land • All Power to Soviets', tone: 'red' }, bottom: { kicker: 'CAUSAL LINK', title: 'Sharp Contrast to Rivals', sub: 'Ended Bolshevik backing for Provisional Government', tone: 'blue' } },
    { top: { kicker: '24,000 → 250,000 Members', title: 'July Days Setback & Autumn Surge', sub: '20,000 marched in July; Soviets won by Sept', tone: 'gold' }, bottom: { kicker: 'CAUSAL LINK', title: 'Tenfold Growth by Autumn', sub: 'Bolsheviks won Petrograd & Moscow Soviet majorities', tone: 'gold' } },
    { top: { kicker: '10–2 Vote & 20,000 MRC Guards', title: 'Roles of Lenin & Trotsky', sub: 'Lenin forced timing; Trotsky ran the MRC', tone: 'blue' }, bottom: { kicker: 'CAUSAL LINK', title: 'Political Will + Logistics', sub: 'MRC legally took garrison arsenals from 9 October', tone: 'blue' } },
    { top: { kicker: '24–25 Oct: Minimal Bloodshed', title: 'Bolshevik Seizure of Power', sub: 'Bridges, banks, rails & Aurora blank shell', tone: 'green' }, bottom: { kicker: 'CAUSAL LINK', title: 'Winter Palace Taken', sub: 'Kerensky fled; cabinet arrested at 2:00 am', tone: 'gold' } },
    { top: { kicker: '26 Oct: New Soviet Regime', title: 'Reasons for Bolshevik Victory', sub: 'Weak foes, clear slogans & rival walkout', tone: 'red' }, bottom: { kicker: 'CAUSAL LINK', title: 'Congress Handed Over', sub: 'Mensheviks & SRs walked out into “dustbin of history”', tone: 'blue' } },
    { rows: [
      { kicker: '3–4 APR 1917', title: 'Lenin’s Return & April Theses', sub: 'Simple slogans matched war-weary soldiers & peasants', tone: 'red' },
      { kicker: '10–24 OCT 1917', title: 'Roles of Lenin & Trotsky', sub: '10–2 committee vote backed 20,000 MRC Red Guards', tone: 'blue' },
      { kicker: '25–26 OCT 1917', title: 'Swift Coup & Rival Walkout', sub: 'No loyal troops saved Kerensky; Congress backed Lenin', tone: 'gold' },
    ] },
    { cards: [
      { kicker: 'KEY CAUSE', title: 'Weak Foes & Clear Slogans', sub: 'No loyal army defended Kerensky while Peace, Bread and Land won 250,000 supporters.', stat: 'APR–OCT 1917', tone: 'red' },
      { kicker: 'DECISIVE SHIFT', title: 'Lenin’s Will & Trotsky’s MRC', sub: 'Lenin forced the 10–2 coup vote; Trotsky deployed 20,000 Red Guards cleanly on 24–25 October.', stat: '10–25 OCT 1917', tone: 'blue' },
      { kicker: 'VERDICT', title: 'Soviet Congress Sealed It', sub: 'When Mensheviks and SRs walked out, Lenin announced a Bolshevik government with Soviet backing.', stat: '25–26 OCT 1917', tone: 'gold', bullets: ['Government collapse + Bolshevik organisation won October overnight'] },
    ] },
  ],
  lesson_2_1: [
    { bottom: { title: 'Early Bolshevik Rule & Brest-Litovsk', sub: 'How did Lenin secure power and end Russia’s First World War?', tone: 'gold' } },
    { top: { kicker: '8-Hour Day & Land Seizure', title: 'Popular Decrees & Sovnarkom', sub: '26 Oct cabinet issued Peace & Land decrees', tone: 'red' }, bottom: { kicker: 'CAUSAL LINK', title: 'Instant Mass Backing', sub: 'Legalised noble estate seizures; capped work hours', tone: 'blue' } },
    { top: { kicker: 'Cheka Founded: 7 Dec 1917', title: 'Press Bans & Cheka Coercion', sub: 'Hostile papers shut; Kadets outlawed', tone: 'gold' }, bottom: { kicker: 'CAUSAL LINK', title: 'Secret Police Beyond Courts', sub: 'Dzerzhinsky’s Cheka crushed political opposition', tone: 'gold' } },
    { top: { kicker: '370 SR Seats vs 175 Bolshevik', title: 'Closing the Constituent Assembly', sub: 'Nov 1917 election rejected single-party rule', tone: 'blue' }, bottom: { kicker: 'CAUSAL LINK', title: 'Locked Out After 1 Sitting', sub: 'Red Guards ended multi-party democracy on 5–6 Jan 1918', tone: 'blue' } },
    { top: { kicker: 'Lost 34% Pop • 54% Ind • 89% Coal', title: 'Treaty of Brest-Litovsk', sub: '3 Mar 1918 peace ceded western lands', tone: 'green' }, bottom: { kicker: 'CAUSAL LINK', title: 'Bought Bolshevik Survival', sub: 'German advance forced Lenin’s party to accept harsh terms', tone: 'gold' } },
    { top: { kicker: 'Capital Moved to Moscow', title: 'Reactions to Brest-Litovsk', sub: 'Outraged Left SRs, Russian patriots & Allies', tone: 'red' }, bottom: { kicker: 'CAUSAL LINK', title: 'Ignited Civil War', sub: 'Western Allies and White generals mobilised to fight', tone: 'blue' } },
    { rows: [
      { kicker: 'OCT–NOV 1917', title: 'Sovnarkom Decrees & Cheka', sub: 'Won peasant & worker support while silencing rivals', tone: 'red' },
      { kicker: 'JAN 1918', title: 'Closing the Constituent Assembly', sub: 'Bolsheviks won 175 seats to SRs’ 370, so shut it down', tone: 'blue' },
      { kicker: 'MAR 1918', title: 'Brest-Litovsk & Backlash', sub: 'Lost 34% people & 89% coal, sparking Civil War', tone: 'gold' },
    ] },
    { cards: [
      { kicker: 'KEY CAUSE', title: 'Survival & Hostile Backlash', sub: 'Brest-Litovsk saved the regime and moved the capital to Moscow, yet enraged patriots and Allies.', stat: 'SPRING 1918', tone: 'red' },
      { kicker: 'DECISIVE SHIFT', title: 'Concessions Plus Coercion', sub: 'Peace and Land decrees built popular backing while press bans and the Cheka broke rivals.', stat: 'OCT–DEC 1917', tone: 'blue' },
      { kicker: 'VERDICT', title: 'Dictatorship Over Democracy', sub: 'Shutting the 370-seat SR Assembly ended democracy and united enemies for Civil War.', stat: 'JAN–MAR 1918', tone: 'gold', bullets: ['Popular decrees + Cheka force + Brest-Litovsk locked survival'] },
    ] },
  ],
  lesson_2_2: [
    { bottom: { title: 'The Civil War & Bolshevik Victory', sub: 'Why did the Reds defeat the Whites and foreign powers?', tone: 'gold' } },
    { top: { kicker: '40,000 Czech Legion Revolt', title: 'Causes & Rival Factions', sub: 'Reds vs Whites, peasant Greens & nationalists', tone: 'red' }, bottom: { kicker: 'CAUSAL LINK', title: 'May 1918 Rail Spark', sub: 'Brest-Litovsk & Assembly closure united foes', tone: 'blue' } },
    { top: { kicker: '10 Million Dead in War & Typhus', title: 'Nature of Fighting & Intervention', sub: 'Armoured trains, brutality & Allied aid', tone: 'gold' }, bottom: { kicker: 'CAUSAL LINK', title: 'Allies Pulled Back by 1920', sub: 'Foreign intervention handed Lenin patriotic propaganda', tone: 'gold' } },
    { top: { kicker: '5 Million Red Army Soldiers', title: 'Trotsky & the Red Army', sub: '50,000 ex-tsarist officers under commissars', tone: 'blue' }, bottom: { kicker: 'CAUSAL LINK', title: 'Harsh Discipline & Energy', sub: 'Trotsky’s armoured train rallied critical fronts', tone: 'blue' } },
    { top: { kicker: 'Central Heartland & Rail Hubs', title: 'Red Strengths vs White Defeat', sub: 'Reds held Moscow, Petrograd & factories', tone: 'green' }, bottom: { kicker: 'CAUSAL LINK', title: 'Whites Divided & Looting', sub: 'Returning landlord estates alienated peasants', tone: 'gold' } },
    { top: { kicker: 'Output at One-Fifth of 1913', title: 'Consequences of Civil War', sub: 'Wrangel fled Crimea in Nov 1920', tone: 'red' }, bottom: { kicker: 'CAUSAL LINK', title: 'Militarised Dictatorship', sub: 'War ruined industry and ended Polish revolution hopes', tone: 'blue' } },
    { rows: [
      { kicker: 'SUMMER 1918', title: 'Causes & Rival Factions', sub: 'Czech Legion sparked war between Reds, Whites & Greens', tone: 'red' },
      { kicker: '1918–1920', title: 'Trotsky’s 5M Red Army & Heartland', sub: 'Unified rail lines beat divided White generals', tone: 'blue' },
      { kicker: '1920–1921', title: 'Ruin & Militarised State', sub: '10 million dead; industry fell to one-fifth of 1913', tone: 'gold' },
    ] },
    { cards: [
      { kicker: 'KEY CAUSE', title: 'Economic Ruin & Command State', sub: 'Victory left industry at one-fifth of 1913 levels, halting expansion in Poland and hardening command rule.', stat: '1920–1921', tone: 'red' },
      { kicker: 'DECISIVE SHIFT', title: 'Trotsky’s 5M Red Army', sub: '50,000 ex-tsarist officers, strict commissars, and an armoured train forged a winning force.', stat: '1918–1920', tone: 'blue' },
      { kicker: 'VERDICT', title: 'Geography & White Disunity', sub: 'Central factories and internal railways beat rival White commanders who alienated peasants.', stat: '1918–1920', tone: 'gold', bullets: ['Red unity & heartland rails defeated split White forces'] },
    ] },
  ],
  lesson_2_3: [
    { bottom: { title: 'Red Terror, War Communism & Kronstadt', sub: 'How did terror, famine & mutiny reshape Soviet power by 1922?', tone: 'gold' } },
    { top: { kicker: '16–17 July 1918: Romanovs Shot', title: 'Red Terror & Yekaterinburg', sub: 'Kaplan shot Lenin; 140,000 Cheka victims', tone: 'red' }, bottom: { kicker: 'CAUSAL LINK', title: 'Trial-Free Repression', sub: 'Cheka hunted class enemies across Soviet cities', tone: 'blue' } },
    { top: { kicker: 'Armed Squads Seized Grain', title: 'War Communism Policies', sub: 'Factories nationalised; private trade banned', tone: 'gold' }, bottom: { kicker: 'CAUSAL LINK', title: 'Emergency Plus Ideology', sub: 'Prodrazverstka fed army and workers first', tone: 'gold' } },
    { top: { kicker: '5 Million Died in 1921 Famine', title: 'Famine, Tambov & Unpopularity', sub: 'Peasants killed livestock and halved sowing', tone: 'blue' }, bottom: { kicker: 'CAUSAL LINK', title: 'Volga Tragedy & Strikes', sub: 'Tambov peasants and city workers rose in anger', tone: 'blue' } },
    { top: { kicker: '16,000 Mutinous Baltic Sailors', title: 'Kronstadt Naval Mutiny', sub: 'Demanded “Soviets without Bolsheviks”', tone: 'green' }, bottom: { kicker: 'CAUSAL LINK', title: '50,000 Troops Stormed Ice', sub: 'Crushed in March 1921, yet forced economic retreat', tone: 'gold' } },
    { top: { kicker: 'Creation of USSR: Dec 1922', title: 'Politburo & One-Party Rule', sub: 'Ban on Factions locked five-man rule', tone: 'red' }, bottom: { kicker: 'CAUSAL LINK', title: 'Centralised Union', sub: 'Moscow Party controlled republics’ army and police', tone: 'blue' } },
    { rows: [
      { kicker: 'JUL–SEP 1918', title: 'Romanovs Shot & Red Terror', sub: '140,000 executed in Cheka summary crackdowns', tone: 'red' },
      { kicker: '1920–1922', title: 'War Communism & 5M Famine', sub: 'Grain seizures sparked Tambov and Kronstadt mutiny', tone: 'blue' },
      { kicker: '1919–1922', title: 'Politburo & Birth of USSR', sub: 'Ban on Factions centralised control before Dec 1922', tone: 'gold' },
    ] },
    { cards: [
      { kicker: 'KEY CAUSE', title: 'Centralised USSR Created', sub: 'Decision-making moved into the five-member Politburo and 1921 Ban on Factions before the 1922 USSR.', stat: '1919–1922', tone: 'red' },
      { kicker: 'DECISIVE SHIFT', title: 'Famine & Kronstadt Shock', sub: 'War Communism triggered 5 million famine deaths and forced Lenin to rethink after Kronstadt.', stat: '1920–1921', tone: 'blue' },
      { kicker: 'VERDICT', title: 'Terror Locked Dictatorship', sub: 'Executing the Romanovs and unleashing the Cheka showed Moscow would crush even former allies.', stat: '1918–1922', tone: 'gold', bullets: ['Cheka terror + Politburo discipline fixed the one-party state'] },
    ] },
  ],
  lesson_2_4: [
    { bottom: { title: 'The NEP & Bolshevik Social Change', sub: 'Did the NEP and 1920s reforms transform or betray the revolution?', tone: 'gold' } },
    { top: { kicker: 'Tax in Kind • Private Trade', title: 'New Economic Policy Terms', sub: 'State kept “commanding heights” of heavy industry', tone: 'red' }, bottom: { kicker: 'CAUSAL LINK', title: 'March 1921 Survival Retreat', sub: 'Replaced grain seizures after Kronstadt & Tambov', tone: 'blue' } },
    { top: { kicker: 'Grain 37M → 72M Tonnes', title: 'NEP Recovery & Scissors Crisis', sub: 'Nepmen thrived while factory goods stayed dear', tone: 'gold' }, bottom: { kicker: 'CAUSAL LINK', title: 'Anger Among Bolsheviks', sub: 'Veterans resented rich traders and urban joblessness', tone: 'gold' } },
    { top: { kicker: '1920: Legal Abortion & Divorce', title: 'Social Changes for Women', sub: 'Zhenotdel campaigned under Kollontai', tone: 'blue' }, bottom: { kicker: 'CAUSAL LINK', title: 'Practice Lagged Behind Law', sub: 'Scarce crèches and NEP job cuts hurt working mothers', tone: 'blue' } },
    { top: { kicker: '1919 Likbez Literacy Campaign', title: 'Education & Youth Leagues', sub: 'Free schools, Rabfaks & 1922 Pioneers', tone: 'green' }, bottom: { kicker: 'CAUSAL LINK', title: 'Raised Reading & Loyalty', sub: 'Komsomol blended camping with Marxist training', tone: 'gold' } },
    { top: { kicker: '1922 Glavlit Censorship Board', title: 'Agitprop, Cinema & Culture', sub: 'Eisenstein films & Melnikov’s workers’ clubs', tone: 'red' }, bottom: { kicker: 'CAUSAL LINK', title: 'Bold Art Within Limits', sub: 'Glavlit vetted books while critical thinkers were exiled', tone: 'blue' } },
    { rows: [
      { kicker: 'MAR 1921', title: 'NEP Halted Grain Seizures', sub: 'Doubled grain to 72M tonnes yet bred Nepman anger', tone: 'red' },
      { kicker: '1921–1924', title: 'Women’s Rights & Likbez', sub: 'Legal equality & mass literacy hit practical limits', tone: 'blue' },
      { kicker: '1921–1924', title: 'Agitprop Culture & Glavlit', sub: 'Bold Soviet cinema coexisted with strict state censorship', tone: 'gold' },
    ] },
    { cards: [
      { kicker: 'KEY CAUSE', title: 'Experimental Culture & Limits', sub: 'Eisenstein’s films and Melnikov’s clubs flourished beside Glavlit pre-censorship from 1922.', stat: '1921–1924', tone: 'red' },
      { kicker: 'DECISIVE SHIFT', title: 'NEP Economic Compromise', sub: 'Grain soared to 72 million tonnes, yet Nepmen profits angered veterans as a tactical retreat.', stat: '1921–1925', tone: 'blue' },
      { kicker: 'VERDICT', title: 'Bold Social Goals, Mixed Reality', sub: 'Equal laws and Likbez transformed rights, though scarce nurseries and unemployment limited women’s gains.', stat: '1919–1924', tone: 'gold', bullets: ['NEP fed cities; social reforms reshaped life within Glavlit limits'] },
    ] },
  ],
  lesson_3_1: [
    { bottom: { title: 'Struggle for Power & Stalin’s Rise', sub: 'Why did Stalin outmanoeuvre all his rivals by 1929?', tone: 'gold' } },
    { top: { kicker: '21 Jan 1924: Lenin Dies', title: 'Suppressed Political Testament', sub: 'Warned Stalin held too much power and was rude', tone: 'red' }, bottom: { kicker: 'CAUSAL LINK', title: 'May 1924 Cover-Up', sub: 'Kamenev & Zinoviev hid it out of fear of Trotsky', tone: 'blue' } },
    { top: { kicker: '500,000+ Lenin Enrolment', title: 'Stalin vs Politburo Rivals', sub: 'Trotsky arrogant; rivals mocked “Card-Index”', tone: 'gold' }, bottom: { kicker: 'CAUSAL LINK', title: 'General Secretary Patronage', sub: 'Packed Congresses with half a million loyal recruits', tone: 'gold' } },
    { top: { kicker: 'Jan 1925: Trotsky Loses Army', title: 'Socialism in One Country', sub: 'Triumvirate defeated Permanent Revolution', tone: 'blue' }, bottom: { kicker: 'CAUSAL LINK', title: 'Patriotic Appeal Won', sub: 'Tired members rejected endless foreign revolutions', tone: 'blue' } },
    { top: { kicker: 'Nov 1927: Rivals Expelled', title: 'Crushing United Opposition', sub: 'Stalin backed Bukharin against Trotsky-Kamenev-Zinoviev', tone: 'green' }, bottom: { kicker: 'CAUSAL LINK', title: 'Used 1921 Ban on Factions', sub: 'Trotsky exiled; Zinoviev & Kamenev begged forgiveness', tone: 'gold' } },
    { top: { kicker: 'Dec 1929: Stalin Sole Leader', title: 'Defeating Bukharin & Rightists', sub: '1928 grain crisis let Stalin drop the NEP', tone: 'red' }, bottom: { kicker: 'CAUSAL LINK', title: 'Rightists Expelled in 1929', sub: 'Fiftieth birthday hailed Stalin as Lenin’s true heir', tone: 'blue' } },
    { rows: [
      { kicker: '1922–1924', title: 'Suppressed Testament & Enrolment', sub: 'Rivals hid Lenin’s warning while Stalin enrolled 500,000', tone: 'red' },
      { kicker: '1924–1925', title: 'Socialism in One Country', sub: 'Triumvirate forced Trotsky out of War Commissariat', tone: 'blue' },
      { kicker: '1926–1929', title: 'United Opposition & Bukharin Crushed', sub: 'Used Ban on Factions then 1928 grain crisis to rule alone', tone: 'gold' },
    ] },
    { cards: [
      { kicker: 'KEY CAUSE', title: '1928 Grain Crisis & Rightists', sub: 'Abandoning the NEP let Stalin steal Trotsky’s industry drive and expel Bukharin by 1929.', stat: '1928–1929', tone: 'red' },
      { kicker: 'DECISIVE SHIFT', title: 'Secretariat & Lenin Enrolment', sub: 'Over 500,000 loyal appointees plus Lenin’s hidden Testament gave Stalin Congress control.', stat: '1924', tone: 'blue' },
      { kicker: 'VERDICT', title: 'Tactical Alliances Won', sub: 'Socialism in One Country and shifting alliances beat Trotsky first, then Kamenev, Zinoviev, and Bukharin.', stat: '1924–1929', tone: 'gold', bullets: ['Organisation + ideology + rival errors made Stalin sole leader'] },
    ] },
  ],
  lesson_3_2: [
    { bottom: { title: 'Purges, Show Trials & NKVD State', sub: 'Why did Stalin launch the Terror, and how did the NKVD enforce it?', tone: 'gold' } },
    { top: { kicker: '1 Dec 1934: Kirov Murdered', title: 'Triggers for the Purges', sub: '17th Congress rivalry & fear of Nazi Germany', tone: 'red' }, bottom: { kicker: 'CAUSAL LINK', title: 'Emergency Arrest Decrees', sub: 'Kirov’s death gave Stalin an instant purge pretext', tone: 'blue' } },
    { top: { kicker: '1936–38: Old Guard Destroyed', title: 'Moscow Show Trials', sub: 'Kamenev, Zinoviev & Bukharin confessed on film', tone: 'gold' }, bottom: { kicker: 'CAUSAL LINK', title: 'Torture Behind Scripts', sub: 'Vyshinsky demanded death; threats broke defendants', tone: 'gold' } },
    { top: { kicker: 'Order 00447 Quotas', title: 'Yezhov’s NKVD Police State', sub: 'Troikas, Black Marias & neighbour denouncing', tone: 'blue' }, bottom: { kicker: 'CAUSAL LINK', title: 'Yezhovshchina Terror', sub: 'Midnight knocks kept packed bags beside beds', tone: 'blue' } },
    { top: { kicker: '3 of 5 Marshals • 35,000 Officers', title: 'Red Army & Navy Purged', sub: 'Tukhachevsky & 8 Admirals executed 1937–38', tone: 'green' }, bottom: { kicker: 'CAUSAL LINK', title: 'Armed Forces Weakened', sub: 'Untrained juniors jumped up before 1941 war', tone: 'gold' } },
    { top: { kicker: '700,000 Shot in 1937–38', title: 'Gulag Camps & Consequences', sub: 'Millions starved in Kolyma, Vorkuta & Belomor', tone: 'red' }, bottom: { kicker: 'CAUSAL LINK', title: 'Yezhov Scape-goated', sub: 'Beria took over; Party left obedient and silent', tone: 'blue' } },
    { rows: [
      { kicker: '1934–1936', title: 'Kirov Murder & Show Trials', sub: 'Old Bolsheviks Kamenev, Zinoviev & Bukharin shot', tone: 'red' },
      { kicker: '1936–1938', title: 'Yezhov’s NKVD & Army Purge', sub: 'Order 00447 quotas & 35,000 officers purged', tone: 'blue' },
      { kicker: '1930–1941', title: 'Gulag Empire & 700,000 Shot', sub: 'Mass fear and obedient youth filled empty posts', tone: 'gold' },
    ] },
    { cards: [
      { kicker: 'KEY CAUSE', title: '700,000 Shot & Gulag Fear', sub: 'Kolyma and Vorkuta camps plus 700,000 executions in 1937–38 created a silent police state.', stat: '1930–1941', tone: 'red' },
      { kicker: 'DECISIVE SHIFT', title: 'Kirov & Show Trial Purge', sub: 'Stalin used Kirov’s murder and scripted 1936–38 trials to eliminate every old rival.', stat: '1934–1938', tone: 'blue' },
      { kicker: 'VERDICT', title: 'Police State & Weakened Army', sub: 'Yezhov’s quotas and killing 35,000 officers ensured obedience while weakening Soviet defence.', stat: '1936–1939', tone: 'gold', bullets: ['Paranoia + NKVD Order 00447 replaced rivals with young loyalists'] },
    ] },
  ],
  lesson_3_3: [
    { bottom: { title: 'Propaganda, Culture & 1936 Law', sub: 'How did Stalin control hearts, minds, and the 1936 Constitution?', tone: 'gold' } },
    { top: { kicker: 'Glavlit Controlled All Media', title: 'Censorship & State Media', sub: 'Pravda, Izvestia & street loudspeakers', tone: 'red' }, bottom: { kicker: 'CAUSAL LINK', title: 'Hid Famines & Crashes', sub: 'Broadcast upbeat dam and harvest boasts daily', tone: 'blue' } },
    { top: { kicker: '1932 Socialist Realism Decree', title: 'Official Culture & Arts', sub: 'Mukhina’s statue vs Mandelstam’s Gulag fate', tone: 'gold' }, bottom: { kicker: 'CAUSAL LINK', title: 'Artists Forced Into Unions', sub: 'Works had to praise heroic Soviet labour', tone: 'gold' } },
    { top: { kicker: '500 of 50,000 Churches Open', title: 'Crackdown on Religion', sub: '80,000 clergy killed/jailed; cathedral blown up', tone: 'blue' }, bottom: { kicker: 'CAUSAL LINK', title: 'Hidden 1937 Faith Census', sub: 'Over half of adults still admitted religious belief', tone: 'blue' } },
    { top: { kicker: 'Article 126: One-Party Rule', title: '1936 Constitution: Paper Rights', sub: 'Promised free votes while banning rival parties', tone: 'green' }, bottom: { kicker: 'CAUSAL LINK', title: 'Showcase for West', sub: 'Claiming written rights risked instant NKVD arrest', tone: 'gold' } },
    { top: { kicker: '“Father of Peoples” Cult', title: 'Cult of Stalin Built', sub: 'Stalingrad, forced applause & youth pride', tone: 'red' }, bottom: { kicker: 'CAUSAL LINK', title: 'Sincere Pride Mixed With Fear', sub: 'Many blamed local bosses while trusting Stalin', tone: 'blue' } },
    { rows: [
      { kicker: '1930s', title: 'Glavlit & Socialist Realism', sub: 'Media hid crises while art glorified happy workers', tone: 'red' },
      { kicker: '1928–1941', title: 'Persecution of Churches & Faith', sub: 'Only 500 of 50,000 churches survived, yet faith endured', tone: 'blue' },
      { kicker: '1936–1941', title: '1936 Constitution & Stalin Cult', sub: 'Article 126 masked one-party rule behind Stalin’s image', tone: 'gold' },
    ] },
    { cards: [
      { kicker: 'KEY CAUSE', title: 'Cult of Stalin & Loyalty', sub: 'Statues, Stalingrad, and pride in industrial progress bred genuine reverence alongside censorship.', stat: '1930s–1941', tone: 'red' },
      { kicker: 'DECISIVE SHIFT', title: 'Glavlit & Socialist Realism', sub: 'Pre-censorship hid famines while Mukhina’s art and radio broadcasts filled public life.', stat: '1932–1941', tone: 'blue' },
      { kicker: 'VERDICT', title: 'Faith Attack & Paper Democracy', sub: 'Only 500 of 50,000 churches stayed open and Article 126 kept one-party rule despite 1936 promises.', stat: '1928–1941', tone: 'gold', bullets: ['Persuasion + censorship + Stalin’s cult masked police rule'] },
    ] },
  ],
  lesson_3_4: [
    { bottom: { title: 'Education, Youth & Rewriting Past', sub: 'How did Stalin reshape schools, youth, and history by 1941?', tone: 'gold' } },
    { top: { kicker: '87% Literacy by 1939', title: 'Disciplined Political Schools', sub: 'Uniforms, exams, homework & Russian from 1938', tone: 'red' }, bottom: { kicker: 'CAUSAL LINK', title: 'Reversed 1920s Freedom', sub: 'Trained skilled engineers and loyal young citizens', tone: 'blue' } },
    { top: { kicker: '10 Million+ Komsomol Members', title: 'Pioneers, Komsomol & Pavlik', sub: 'Party duty placed above family ties', tone: 'gold' }, bottom: { kicker: 'CAUSAL LINK', title: 'Youth Shock Brigades', sub: 'Red-scarf Pioneers gained sports and college routes', tone: 'gold' } },
    { top: { kicker: '40 Million Short Course Copies', title: 'Rewriting History & 1938 Book', sub: 'Purged photos & cut Trotsky/Bukharin out of texts', tone: 'blue' }, bottom: { kicker: 'CAUSAL LINK', title: 'Controlled Memory', sub: 'Portrayed Stalin beside Lenin as sole 1917 hero', tone: 'blue' } },
    { top: { kicker: 'Article 58: 10 Years for Jokes', title: 'Conformity & Secret Diaries', sub: 'Kitchen whispers vs upbeat student pride', tone: 'green' }, bottom: { kicker: 'CAUSAL LINK', title: 'Mixed Private Mindsets', sub: 'Propaganda could not erase quiet anger over arrests', tone: 'gold' } },
    { top: { kicker: 'Terror + Culture + Promotion', title: 'How Dictatorship Held Together', sub: 'Fear, illusion & mobility locked rule by 1941', tone: 'red' }, bottom: { kicker: 'CAUSAL LINK', title: 'Three Interlocking Gears', sub: 'Upward mobility rewarded conformists while NKVD crushed critics', tone: 'blue' } },
    { rows: [
      { kicker: '1931–1939', title: 'Strict Schools & 87% Literacy', sub: 'Uniforms, exams & 10 million Komsomol members', tone: 'red' },
      { kicker: '1934–1938', title: 'Airbrushed Photos & Short Course', sub: '40 million copies rewrote Bolshevik history', tone: 'blue' },
      { kicker: 'BY 1941', title: 'Three Gears Held Rule Together', sub: 'NKVD terror, Glavlit culture & rapid promotion', tone: 'gold' },
    ] },
    { cards: [
      { kicker: 'KEY CAUSE', title: 'Three Gears of Dictatorship', sub: 'NKVD terror crushed dissent, Short Course propaganda shaped truth, and promotion rewarded loyalty.', stat: 'BY 1941', tone: 'red' },
      { kicker: 'DECISIVE SHIFT', title: '87% Literacy & Youth Loyalty', sub: 'Strict schools, Pioneers, and 10 million Komsomol members built technical skill and devotion.', stat: '1931–1940', tone: 'blue' },
      { kicker: 'VERDICT', title: '40M Short Course & Compliance', sub: 'Airbrushing rivals and Article 58 silenced dissenters even where private diaries questioned shortages.', stat: '1934–1941', tone: 'gold', bullets: ['Education & rewritten history bound youth to Stalin by 1941'] },
    ] },
  ],
  lesson_4_1: [
    { bottom: { title: 'Collectivisation, Kulaks & Famine', sub: 'Why did Stalin end private farms, and at what human cost?', tone: 'gold' } },
    { top: { kicker: '1929: End of Lenin’s NEP', title: 'Motives for Collectivisation', sub: 'Cheap city bread, wheat exports & tractors', tone: 'red' }, bottom: { kicker: 'CAUSAL LINK', title: 'Shatter Rural Capitalism', sub: 'Five-Year Plans needed state grain control', tone: 'blue' } },
    { top: { kicker: '90%+ Land Collectivised', title: 'Kolkhozes & 2,500 MTS Depots', sub: '25,000 activists & OGPU forced peasants in', tone: 'gold' }, bottom: { kicker: 'CAUSAL LINK', title: 'State Quotas Came First', sub: 'MTS tractor stations watched every harvest', tone: 'gold' } },
    { top: { kicker: '1.8 Million Peasants Deported', title: 'Liquidation of the Kulaks', sub: 'Any resilient or richer farmer branded a kulak', tone: 'blue' }, bottom: { kicker: 'CAUSAL LINK', title: 'Best Farming Skills Lost', sub: 'Cattle trains deported families to Siberia & Kazakhstan', tone: 'blue' } },
    { top: { kicker: 'Half of Cattle & Horses Killed', title: 'Resistance & Slaughter', sub: 'Bab’i bunty riots & 16M horses lost', tone: 'green' }, bottom: { kicker: 'CAUSAL LINK', title: 'Brief 1930 Pause Then Forced Back', sub: 'Peasants killed stock rather than hand them over', tone: 'gold' } },
    { top: { kicker: '5–7 Million Dead in 1932–33', title: 'Ukrainian Famine (Holodomor)', sub: 'Law of Five Ears & sealed railway borders', tone: 'red' }, bottom: { kicker: 'CAUSAL LINK', title: 'Exports Continued Amid Starving', sub: 'State grain seizures doubled while millions died', tone: 'blue' } },
    { rows: [
      { kicker: '1928–1929', title: 'NEP Ended for Industrial Grain', sub: '90% of farmland forced into kolkhozes via 2,500 MTS', tone: 'red' },
      { kicker: '1929–1933', title: '1.8M Kulaks Deported & Resistance', sub: 'Halved horses & cattle crippled Soviet harvests', tone: 'blue' },
      { kicker: '1932–1933', title: 'Holodomor Killed 5–7 Million', sub: 'Sealed borders & exports secured cheap city bread', tone: 'gold' },
    ] },
    { cards: [
      { kicker: 'KEY CAUSE', title: '5–7 Million Dead in Famine', sub: 'Impossible quotas, sealed Ukrainian borders, and grain exports killed millions while state seizures doubled.', stat: '1932–1933', tone: 'red' },
      { kicker: 'DECISIVE SHIFT', title: 'NEP Scrapped for Kolkhozes', sub: '25,000 activists and 2,500 MTS hubs put 90% of farms under state control to feed factory towns.', stat: '1928–1932', tone: 'blue' },
      { kicker: 'VERDICT', title: 'Kulak Purge & Livestock Collapse', sub: 'Deporting 1.8 million labelled kulaks and mass livestock slaughter devastated output.', stat: '1929–1933', tone: 'gold', bullets: ['Stalin broke peasant autonomy at horrific human cost'] },
    ] },
  ],
  lesson_4_2: [
    { bottom: { title: 'Five-Year Plans & Stakhanovites', sub: 'How far did Five-Year Plans make the USSR an industrial giant?', tone: 'gold' } },
    { top: { kicker: '1931 Warning: 10 Years or Crushed', title: 'Motives for Rapid Industry', sub: 'Defence survival & self-reliance beyond NEP', tone: 'red' }, bottom: { kicker: 'CAUSAL LINK', title: 'Beat Capitalist Encirclement', sub: 'Needed home-built steel, tractors, and tanks', tone: 'blue' } },
    { top: { kicker: '1928–41: 3 Five-Year Plans', title: 'Gosplan Command Economy', sub: 'Coal/steel first; rails second; arms third', tone: 'gold' }, bottom: { kicker: 'CAUSAL LINK', title: 'Binding Tonnage Quotas', sub: 'Haste forced Plan 1 targets into four years', tone: 'gold' } },
    { top: { kicker: 'Coal 166M • Steel 18M Tonnes', title: 'Spectacular Heavy Output', sub: 'Magnitogorsk, Kuznetsk & Dnieproges dam', tone: 'blue' }, bottom: { kicker: 'CAUSAL LINK', title: 'Eastern War Base Built', sub: 'Power rose tenfold; factories safe east of Urals', tone: 'blue' } },
    { top: { kicker: '25,000 Died on Belomor Canal', title: 'Failures, Waste & Gulag Labour', sub: 'Brittle parts, fake figures & scarce shoes', tone: 'green' }, bottom: { kicker: 'CAUSAL LINK', title: '126,000 Zeks Dug Canal', sub: 'Too shallow for warships; engineers purged', tone: 'gold' } },
    { top: { kicker: '1935: 102 Tonnes • +30% Quotas', title: 'Stakhanovite Shopfloor Pressure', sub: 'Staged coal record won flats & medals', tone: 'red' }, bottom: { kicker: 'CAUSAL LINK', title: 'Workers Resented Higher Norms', sub: 'Shopfloors pushed harder for same pay', tone: 'blue' } },
    { rows: [
      { kicker: '1928–1931', title: '10-Year Survival Urgency', sub: 'Gosplan shifted focus to heavy defence & eastern cities', tone: 'red' },
      { kicker: '1928–1940', title: 'Coal Quadrupled & Steel 18M Tonnes', sub: 'Magnitogorsk and Dnieproges powered Soviet rearmament', tone: 'blue' },
      { kicker: '1932–1940', title: 'Belomor Deaths & Stakhanovites', sub: '25,000 died digging canal; norms raised by 30%', tone: 'gold' },
    ] },
    { cards: [
      { kicker: 'KEY CAUSE', title: 'Stakhanovite 30% Target Hikes', sub: 'Alexei Stakhanov’s staged 102-tonne shift earned bonuses while raising norms 30% on exhausted workers.', stat: '1935–1940', tone: 'red' },
      { kicker: 'DECISIVE SHIFT', title: 'Ten-Year Defence Drive', sub: 'Fearing invasion, Gosplan built Magnitogorsk and Dnieproges east of European bombers.', stat: '1928–1937', tone: 'blue' },
      { kicker: 'VERDICT', title: 'Giant Output at Brutal Cost', sub: 'Coal reached 166 million tonnes and steel 18 million, yet 25,000 died on Belomor and clothes stayed scarce.', stat: '1928–1941', tone: 'gold', bullets: ['Saved Soviet defence in 1941 despite waste & slave labour'] },
    ] },
  ],
  lesson_4_3: [
    { bottom: { title: 'Towns vs Countryside Conditions', sub: 'Did living and working standards rise or fall between 1928 and 1941?', tone: 'gold' } },
    { top: { kicker: '20M+ Moved to Soviet Towns', title: 'Crowded Booming Cities', sub: 'Kommunalki rooms, mud barracks & rationing', tone: 'red' }, bottom: { kicker: 'CAUSAL LINK', title: 'Mills Built Before Flats', sub: 'Mothers queued for bread in 1929–35 rationing', tone: 'blue' } },
    { top: { kicker: '1932 Passports • 1940 21-Min Law', title: 'Harsh Factory Discipline', sub: 'Labour books stopped quitting; strikes banned', tone: 'gold' }, bottom: { kicker: 'CAUSAL LINK', title: 'Prison for 21 Minutes Late', sub: 'Seven-day shifts imposed as war approached', tone: 'gold' } },
    { top: { kicker: 'Peasants Denied Internal Passports', title: 'Second-Class Countryside', sub: 'Leftover pay; survival via half-acre plots', tone: 'blue' }, bottom: { kicker: 'CAUSAL LINK', title: 'Legally Tied to Kolkhoz', sub: 'Most villages lacked electricity or clinics by 1940', tone: 'blue' } },
    { top: { kicker: '1931 Equal-Pay Ban', title: 'Sharp Social Inequality', sub: 'Nomenklatura dachas vs Gulag zeks', tone: 'green' }, bottom: { kicker: 'CAUSAL LINK', title: 'Elite Closed Stores', sub: 'Managers & officers got butter and flats hidden from crowds', tone: 'gold' } },
    { top: { kicker: '1935 Metro • Doctors Tripled', title: 'Genuine Urban Welfare Gains', sub: 'Hospital beds doubled; free clinics cut typhus', tone: 'red' }, bottom: { kicker: 'CAUSAL LINK', title: 'Full Jobs & Public Pride', sub: 'Chandelier Metro stations and factory clubs lifted spirits', tone: 'blue' } },
    { rows: [
      { kicker: '1928–1938', title: '20M Migrants & Kommunalki Flats', sub: 'Overcrowded rooms, bread queues & 1932–40 strict rules', tone: 'red' },
      { kicker: '1929–1941', title: 'Rural Passport Ban & Inequality', sub: 'Farmers tied to kolkhozes while nomenklatura thrived', tone: 'blue' },
      { kicker: '1933–1941', title: '3x Doctors & 1935 Moscow Metro', sub: 'Free healthcare, full employment & sports clubs grew', tone: 'gold' },
    ] },
    { cards: [
      { kicker: 'KEY CAUSE', title: 'Genuine Health & Metro Gains', sub: 'Doctors tripled, hospital beds doubled, and 1935 Moscow Metro stations brought real urban pride.', stat: '1933–1941', tone: 'red' },
      { kicker: 'DECISIVE SHIFT', title: '20M Migrants & Harsh Rules', sub: 'Cramped kommunalki flats, 1932 internal passports, and prison for 21 minutes late squeezed workers.', stat: '1928–1940', tone: 'blue' },
      { kicker: 'VERDICT', title: 'Rural Hardship & Elite Divide', sub: 'Passports trapped collective farmers in poverty while nomenklatura elites shopped in closed stores.', stat: '1929–1941', tone: 'gold', bullets: ['Public welfare rose sharply while housing, food & freedom sank'] },
    ] },
  ],
  lesson_4_4: [
    { bottom: { title: 'Women, Family & Ethnic Persecution', sub: 'Why did Stalin tighten family laws, expand female work & deport minorities?', tone: 'gold' } },
    { top: { kicker: '1930 Zhenotdel Shut • 1936 Code', title: '“Great Retreat” & Family Code', sub: 'Abortion banned; divorce rose to 300 roubles', tone: 'red' }, bottom: { kicker: 'CAUSAL LINK', title: 'Boost Births & Order', sub: 'Cash grants backed large families to build future labour', tone: 'blue' } },
    { top: { kicker: '13M+ Women in Paid Work', title: 'Employment & “Double Burden”', sub: '43% of industry & 79% of doctors by 1940', tone: 'gold' }, bottom: { kicker: 'CAUSAL LINK', title: 'Equal Strain, Lower Pay', sub: 'Scarce laundries left women working shifts plus queues', tone: 'gold' } },
    { top: { kicker: '0 Women in Stalin’s Politburo', title: 'Women’s Political Limits', sub: 'Under 15% of Party; 19% in Supreme Soviet', tone: 'blue' }, bottom: { kicker: 'CAUSAL LINK', title: 'Power Stayed Male', sub: 'NKVD and Red Army tops excluded women; Kollontai abroad', tone: 'blue' } },
    { top: { kicker: '1938: Compulsory Russian Law', title: 'From Tolerance to Russification', sub: 'Ended 1920s Korenizatsiya; Ukrainian purges', tone: 'green' }, bottom: { kicker: 'CAUSAL LINK', title: 'Targeted National Pride', sub: 'Closed Yiddish schools; crushed nomadic Kazakhs', tone: 'gold' } },
    { top: { kicker: '172,000 Koreans • 110,000 Poles', title: 'Ethnic Operations & Deportations', sub: '1937–41 mass borderland expulsions & killings', tone: 'red' }, bottom: { kicker: 'CAUSAL LINK', title: '400,000 Polish/Baltic Exiles', sub: 'Stigma shifted from kulak class to ethnic blood', tone: 'blue' } },
    { rows: [
      { kicker: '1930–1936', title: 'Great Retreat & 13M Working Women', sub: '1936 Family Code banned abortion while double burden grew', tone: 'red' },
      { kicker: '1928–1941', title: 'Zero Women in Politburo', sub: 'Party stayed under 15% female; top posts all male', tone: 'blue' },
      { kicker: '1935–1941', title: 'Russification & Ethnic Deportations', sub: '172,000 Koreans deported & 110,000 ethnic Poles shot', tone: 'gold' },
    ] },
    { cards: [
      { kicker: 'KEY CAUSE', title: '172,000 Koreans & Ethnic Terror', sub: 'Fearing border spies, NKVD forces shot 110,000 ethnic Poles and deported 400,000 Polish and Baltic families.', stat: '1935–1941', tone: 'red' },
      { kicker: 'DECISIVE SHIFT', title: '1936 Family Code & Double Burden', sub: 'Abortion bans and 300-rouble divorces coincided with 13 million women taking industrial work.', stat: '1930–1940', tone: 'blue' },
      { kicker: 'VERDICT', title: 'Political Ceiling & Russification', sub: 'Zero women sat in the Politburo, and 1938 compulsory Russian erased 1920s minority tolerance.', stat: '1928–1941', tone: 'gold', bullets: ['State goals drove female labour & ethnic repression alike'] },
    ] },
  ],
};

// Rewritten 160 beats: avgWps <= 12.8, maxSentWords <= 22, Reading Age <= 14.0,
// zero camera-only deictics, zero spoken "Source A-F", 100% Grade 9 names/dates/stats intact
const BEATS_BY_LESSON = {
  lesson_1_1: [
    'On snowy Petrograd streets in early 1917, angry workers piled crates into barricades. Why was Tsarist Russia close to collapse by February 1917?',
    'Armed guards and freezing queues faced off outside city bakeries. <short pause> Nearly three years of war had drained food, fuel, and army morale. By winter, workers, peasants, soldiers, and nobles all blamed the Tsar.',
    'Patriotic crowds cheered war in August 1914. Weeks later, German forces crushed Russian armies at Tannenberg and the Masurian Lakes. <short pause> Over 5 million soldiers died, suffered wounds, or vanished into camps. Many recruits even marched without boots or rifles.',
    'War shattered villages holding four-fifths of Russia’s people. Conscripting 15 million peasants and two million horses left fields empty. <short pause> Printing paper money sent prices soaring, so peasants hoarded grain rather than trade it for worthless paper roubles.',
    'In Petrograd and Moscow, war workers crammed into freezing slums. Clogged single-track railways halved daily coal and flour deliveries. <short pause> Prices jumped 300% while wages trailed behind. In January 1917, 145,000 hungry workers walked out on strike.',
    'In August 1915, Tsar Nicholas II dismissed Grand Duke Nikolai and took army command at Mogilev. Ministers begged him not to go. <short pause> Now every defeat stained the Tsar himself, while Petrograd ran through four weak prime ministers in sixteen months.',
    'While Nicholas stayed away, German-born Tsarina Alexandra ran home affairs with Siberian mystic Grigory Rasputin. <short pause> Rumours of treason enraged nobles and the Duma. Even after Prince Felix Yusupov killed Rasputin in December 1916, Nicholas refused democratic reform.',
    'Put Eastern Front defeats beside 300% inflation and Rasputin’s grip at court. <short pause> Over 5 million military losses broke troop faith. Meanwhile, 145,000 striking workers and angry Duma critics left the crown completely alone.',
    'Think back to those snowy Petrograd barricades. Tsarina Alexandra’s reliance on Rasputin destroyed respect among nobles and Duma leaders. Once Nicholas took direct army command, he stood personally guilty for every hunger queue and battle defeat.',
    'From 1914 to early 1917, war strain broke Russia’s food, rail, and political systems at once. Freezing bread queues in February would soon turn quiet anger into full revolution.',
  ],
  lesson_1_2: [
    'Along icy Petrograd boulevards on 23 February 1917, thousands of women textile workers marched for bread. How did eight days of protest end Romanov rule?',
    'Crowds in woollen headscarves pushed past frozen trams behind red banners reading bread and peace. <short pause> Days earlier, bitter frost stalled grain trains and locked out 30,000 Putilov metalworkers. Now women strikers urged whole factories to shut down.',
    'It began between 18 and 23 February 1917. After the Putilov lockout, city bosses announced strict bread rationing. <short pause> On International Women’s Day, Vyborg textile workers pulled metalworkers onto the streets. By nightfall, 90,000 protesters filled central avenues.',
    'Across 24 and 25 February, protests grew into a 200,000-strong general strike. Trams stopped dead, papers shut, and banners damned the Tsar. <short pause> Worse for Nicholas, Cossack horsemen refused to charge crowds and winked at marchers. Still, the Tsar dismissed warnings from Mogilev.',
    'On 25 February, Nicholas ordered General Khabalov to crush unrest with rifle fire. Next day, cadets shot around forty unarmed protesters on Nevsky Prospekt. <short pause> Furious Volynsky Regiment sergeants shot their officer at dawn. Soon 170,000 garrison troops mutinied and armed workers.',
    'Staying 400 miles away at Mogilev cost Nicholas the capital. He ordered the Duma dissolved on 26 February, yet twelve deputies stayed inside Tauride Palace. <short pause> Down the hall, workers and soldiers revived the Petrograd Soviet. Rebel railmen then halted the Tsar’s train.',
    'Trapped on a railway siding at Pskov, Nicholas met General Ruzsky and Duma envoys Guchkov and Shulgin. Every front commander wired telling him to step down. <short pause> On 2 March 1917, he abdicated. Next day brother Mikhail refused the crown, ending 304 years of Romanov rule.',
    'Set Putilov lockouts beside the 170,000-troop garrison mutiny and Pskov’s railway siding. <short pause> Bread anger packed streets with 90,000 protesters. Then rifle fire flipped loyal barracks, and top generals forced Nicholas to sign away his throne.',
    'Remember those women textile workers marching beside silent trams. Starving factories and 200,000 strikers broke police order. <short pause> Yet the Volynsky garrison mutiny on 27 February was decisive. Once soldiers gave workers rifles, the monarchy had no force left.',
    'Eight days of freezing revolt swept away three centuries of autocracy without a single battle. Yet Tauride Palace now held two rival authorities: the Duma’s Provisional Government and the armed Petrograd Soviet.',
  ],
  lesson_1_3: [
    'Inside Petrograd’s Tauride Palace in spring 1917, elected soldiers and workers packed every bench. Why did the Provisional Government lose control by September?',
    'Two rivals shared the same palace roof from day one. <short pause> Twelve former Duma deputies formed an unelected Provisional Government across one wing. Meanwhile, thousands of worker and soldier deputies cheered decrees in the Petrograd Soviet next door.',
    'Led by landowner Prince Georgy Lvov and lawyer Alexander Kerensky, ministers promised a future Constituent Assembly. <short pause> They scrapped the Okhrana secret police, freed prisoners, and granted free speech. Yet unelected nobles lacked authority, and new freedoms let critics attack them.',
    'Real power lay in Dual Control. Workers trusted the Petrograd Soviet, which ran railways, post offices, and factories. <short pause> On 1 March, Soviet Order Number 1 told soldiers to obey ministers only with Soviet approval. Cabinet leaders held responsibility without obedience.',
    'Two fatal choices alienated millions. Dependent on Allied loans, ministers kept fighting Germany. Foreign Minister Milyukov’s war note sparked angry April street protests. <short pause> Telling peasants to wait for land reform also backfired as villagers seized estates and burned manors.',
    'Hoping victory would save authority, War Minister Kerensky toured trenches in May before launching the 18 June offensive. <short pause> German counter-attacks shattered tired Russian regiments, inflicting 400,000 casualties as troops shot officers and deserted. Appointed Prime Minister in July, Kerensky stood widely hated.',
    'New army chief General Lavr Kornilov soon marched troops on Petrograd in August to crush the Soviet. <short pause> Panicked Kerensky freed Bolsheviks and handed 40,000 rifles to Red Guards. Railmen halted Kornilov, yet Kerensky looked weak while Bolsheviks looked heroic.',
    'Put the unelected March cabinet beside April war protests and Kornilov’s August revolt. <short pause> Order Number 1 crippled government control and 400,000 June casualties ruined trust. Handing 40,000 rifles to Red Guards then armed the government’s fiercest rivals.',
    'Think back to that noisy Tauride Palace chamber. Kerensky’s cabinet faced hopeless odds under Dual Control. <short pause> Even so, fighting the unpopular war and stalling land reform bred anger. Then Kornilov’s revolt armed the Bolsheviks.',
    'By September 1917, the Provisional Government stood isolated on both left and right. In Petrograd and Moscow, workers and soldiers were ready for a leader promising instant peace and land.',
  ],
  lesson_1_4: [
    'On Petrograd’s Nevsky Prospekt in July 1917, crowds dived for cover under machine-gun fire. How did the Bolsheviks recover to seize power in October?',
    'Demonstrators sprinted across empty tramlines as loyal troops fired into July protests. <short pause> That crackdown shut Bolshevik presses and drove Vladimir Lenin into hiding. Yet within three short months, his disciplined party stormed the Winter Palace.',
    'In April 1917, German officials sent Lenin home across Europe in a sealed train. At Finland Station, he rejected capitalist ministers. <short pause> His April Theses backed Peace, Bread and Land. He also demanded All Power to the Soviets.',
    'After June’s military defeat, 20,000 Kronstadt sailors and workers rose too early in the July Days from 3 to 6 July. <short pause> Troops crushed them, jailed Leon Trotsky, and closed Pravda. Yet Kornilov’s threat revived Bolshevik support, swelling membership from 24,000 to 250,000.',
    'Slipping back in disguise, Lenin pushed his Central Committee into a 10–2 coup vote on 10 October. <short pause> Soviet chairman Leon Trotsky formed the Military Revolutionary Committee on 9 October. Using 20,000 Red Guards, he took control of garrison weapons.',
    'When Kerensky closed Bolshevik presses on 24 October, Trotsky moved fast in self-defence. Overnight, Red Guards took bridges, banks, rails, and telegraphs while trams kept running. <short pause> Kerensky fled by dawn. Cruiser Aurora fired a blank shell at 9:40 pm, and troops took the Winter Palace.',
    'Several forces sealed Bolshevik victory on 25 October. Kerensky had almost no loyal regiments left, while Lenin’s timing beat rival plans. <short pause> Outraged Mensheviks and moderate SRs walked out of the Soviet Congress. Trotsky mocked them, handing Lenin full Soviet backing.',
    'Compare Lenin’s April Theses with Trotsky’s October Red Guards and the Winter Palace surrender. <short pause> Clear slogans built 250,000 members by autumn. Trotsky’s MRC directed 20,000 fighters smoothly, while weak resistance left ministers defenceless.',
    'Think back to that bloody July street crackdown. It looked like the end for Lenin. <short pause> Yet Kerensky’s failure to halt inflation or war gave Trotsky and Lenin a second chance. They planned October with ruthless skill.',
    'On 26 October 1917, Lenin told cheering Soviet delegates he would build a socialist order. Yet ruling Russia meant keeping wild promises of peace, bread, and democracy.',
  ],
  lesson_2_1: [
    'Outside Petrograd’s Tauride Palace in January 1918, armed Red Guards manned machine guns in the snow. How did Lenin keep power and end Russia’s war?',
    'Sailors and factory guards lined the palace steps with rifles ready. <short pause> Just months after demanding All Power to the Soviets, Bolsheviks locked out Russia’s only freely elected parliament. Survival now meant mixing popular decrees with iron force.',
    'On 26 October 1917, Lenin formed Sovnarkom, his new Bolshevik cabinet. Rapid early decrees won huge backing. <short pause> The Decree on Peace urged immediate talks, while the Decree on Land let peasants seize noble estates. Workers also gained an eight-hour day.',
    'Yet Lenin crushed critics just as fast. Within days, Sovnarkom shut hostile newspapers and banned the liberal Kadets. <short pause> On 7 December 1917, Lenin created the Cheka secret police under Felix Dzerzhinsky. Operating outside normal courts, it hunted down anti-Bolshevik plots.',
    'Lenin allowed long-promised Constituent Assembly elections in November 1917. Over forty million voted, yet peasants backed the Socialist Revolutionaries with 370 seats to the Bolsheviks’ 175. <short pause> When deputies rejected Sovnarkom on 5 January, Red Guards killed twelve marchers and locked the palace.',
    'Next, Lenin fought for peace before German armies toppled him. When Trotsky stalled talks, German troops swept east in February 1918. <short pause> On 3 March, Russia signed the Treaty of Brest-Litovsk. It lost 34% of its people, 54% of industry, and 89% of coal.',
    'Harsh terms shook friends and foes alike. Furious Left SRs quit Sovnarkom and shot the German ambassador. <short pause> Patriot officers swore revenge as Lenin moved his capital to Moscow. Western Allies also resented losing an Eastern ally, sparking foreign aid for White armies.',
    'Set popular Sovnarkom decrees beside the locked Constituent Assembly and the Brest-Litovsk map. <short pause> Peasant land grants won vital goodwill. Shutting a 370-seat parliament secured one-party rule, and giving up 89% of coal bought Lenin breathing space.',
    'Look back at those armed guards outside the Tauride Palace. Closing the Constituent Assembly proved Lenin would never share power through votes. Brest-Litovsk then saved Bolshevik survival at a huge territorial price.',
    'By spring 1918, Lenin had ended Russia’s world war and silenced Petrograd rivals. Yet angry generals, betrayed Allies, and starving towns were already plunging Russia into Civil War.',
  ],
  lesson_2_2: [
    'Through Kharkiv streets in 1920, long lines of Red Army conscripts marched with fixed bayonets. Why did the Reds win the Russian Civil War?',
    'Boots hammered hard dirt beside endless rows of raised rifles. <short pause> Just three years earlier, Tsarist armies had melted away. Now five million Red soldiers fought across frozen rails to hold a shattered empire together.',
    'Brest-Litovsk, grain raids, and closing the Assembly forged anti-Bolshevik White armies under Kolchak, Denikin, and Yudenich. <short pause> War flared in May 1918 when 40,000 Czech prisoners—the Czech Legion—seized the Trans-Siberian Railway. Peasant Greens fought both sides.',
    'Fast-moving battles ran along railway lines using cavalry and steel armoured trains. Both sides massacred prisoners and Jews in brutal Ukrainian pogroms. <short pause> Disease and hunger killed most of roughly 10 million dead. British, French, US, and Japanese troops aided Whites briefly before pulling out by 1920.',
    'Appointed War Commissar in March 1918, Leon Trotsky forged Red Guards into a five-million-man Red Army. <short pause> He hired 50,000 ex-tsarist officers, shadowed by commissars while Moscow held families hostage. From his armoured train, Trotsky punished desertion with instant shooting.',
    'Geography and unity sealed Bolshevik success. Reds held Russia’s central heartland—Moscow, Petrograd, arms factories, and hub railways. They shifted regiments fast between fronts. <short pause> By contrast, White generals fought separately, argued over power, and angered peasants by returning estates to landlords.',
    'When Baron Wrangel evacuated Crimea in November 1920, Communist survival was secure. Yet victory left 10 million dead, ruined rails, and industry at one-fifth of 1913 output. <short pause> Defeat near Warsaw ended European revolution hopes, leaving a militarised one-party state.',
    'Compare Russia’s Civil War rail map with Trotsky’s Red Army and White anti-Bolshevik posters. <short pause> Short central rails and ruthless discipline gave Reds an edge. White blunders over peasant land let the Reds beat divided foes.',
    'Think back to those Kharkiv bayonets. Trotsky’s five-million-strong army and central factory heartland outlasted divided White generals and war-weary Allied troops. Peasants despised Bolshevik grain raids, yet feared losing land under the Whites even more.',
    'Victory by 1921 came at terrible cost to factories and villages alike. Keeping control of a ruined, starving country now drove Lenin toward ruthless Red Terror and War Communism.',
  ],
  lesson_2_3: [
    'Across the frozen Gulf of Finland in March 1921, Red soldiers in white cloaks charged Kronstadt’s sea fortress. How did terror and famine reshape Soviet rule?',
    'Troops dashed over bare sea ice under heavy shellfire to crush mutinous sailors. <short pause> Only four years earlier, Kronstadt’s sailors had been Bolshevik heroes. Their bloody revolt exposed how deeply War Communism and Cheka terror had broken revolutionary trust.',
    'As Czech troops neared Yekaterinburg on 16–17 July 1918, Ural Bolsheviks shot Tsar Nicholas II and his family in Ipatiev House. <short pause> Weeks later, Fanny Kaplan shot Lenin. Dzerzhinsky’s Cheka launched the Red Terror, shooting roughly 140,000 suspected enemies by 1922.',
    'To feed Red soldiers and towns after losing Ukraine, Lenin imposed War Communism from summer 1918. <short pause> The state took over factories, banned strikes, and used armed food squads in prodrazverstka grain raids. Private trade closed as strict rationing took hold.',
    'Forced seizures crippled farming. Rather than lose grain unpaid, peasants hid crops and killed cattle, cutting harvests in half. <short pause> When drought hit the Volga in 1921, around 5 million died in famine. Angry Tambov peasants and hungry city workers rose in revolt.',
    'In March 1921, 16,000 Kronstadt sailors mutinied for free Soviet votes and an end to grain raids. They demanded Soviets without Bolsheviks. <short pause> Lenin sent Mikhail Tukhachevsky with 50,000 troops across the ice to crush them. Even so, Kronstadt warned Lenin he must retreat.',
    'Throughout these crises, power moved steadily upward. Local Soviets faded as real decisions passed to the five-member Politburo. <short pause> In March 1921, Lenin’s Ban on Factions outlawed Party splits. Then in December 1922, Moscow bound Russia, Ukraine, and neighbours into the USSR.',
    'Put the Romanov executions beside Volga famine wards and the 1922 USSR map. <short pause> Cheka terror silenced open dissent, while 5 million famine deaths forced economic retreat. The Politburo then locked total power in Moscow.',
    'Remember those white-cloaked soldiers charging across Kronstadt ice. Crushing former heroes proved the Communist Party would tolerate zero challenge. Yet starving villages and rebel sailors showed War Communism could no longer survive.',
    'As guns fell silent at Kronstadt in March 1921, Lenin entered the Tenth Party Congress. He was ready for a shocking economic U-turn.',
  ],
  lesson_2_4: [
    'On a 1920 Soviet grid map, bold black lines sketched electric power stations across southern Russia. Did Lenin’s NEP and social reforms transform or betray the revolution?',
    'Planners dreamed of modern factories and bright village lamps. <short pause> Yet by spring 1921, War Communism had left cities freezing and millions starving. To save Soviet rule, Lenin allowed private farming back while promising huge changes in homes, schools, and culture.',
    'In March 1921, Lenin unveiled the New Economic Policy, calling it one step backward to take two forward. <short pause> Armed grain raids stopped. Peasants paid a smaller tax and sold spare grain for profit. Small workshops reopened while the state kept heavy industry, banks, and rails.',
    'Recovery came fast. Grain harvests doubled from 37 million tonnes in 1921 to 72 million by 1925, ending urban starvation. <short pause> Yet costly factory goods sparked 1923’s Scissors Crisis. Worse, Red veterans hated flashy private traders—Nepmen—while joblessness returned.',
    'Early laws transformed women’s legal rights too. Civil marriage, easy divorce, and equal pay arrived, and Russia legalised abortion in 1920. <short pause> Aleksandra Kollontai led Zhenotdel to train women delegates. Yet scarce state crèches, high female unemployment, and Central Asian resistance limited daily gains.',
    'Education Commissar Anatoly Lunacharsky pushed Lenin’s 1919 Likbez campaign to crush illiteracy in factory clubs and army barracks. <short pause> Free mixed schools and Rabfak worker colleges expanded opportunity. Simultaneously, Young Pioneers and Komsomol camps blended sport with atheism.',
    'Culture surged under Agitprop posters, Sergei Eisenstein’s dramatic films, and Konstantin Melnikov’s bold Constructivist workers’ clubs. <short pause> Yet freedom had sharp edges. From 1922, the Glavlit board censored books and plays, while critical thinkers faced exile abroad.',
    'Compare 1921 famine scenes with women’s literacy classrooms and Melnikov’s Constructivist club. <short pause> The NEP saved food supplies by tolerating small traders. Women won bold new legal rights, while Agitprop art thrived under Glavlit’s censorship rules.',
    'Think back to that bright 1920 electrification map. Lenin never abandoned socialism—keeping banks, rails, and mines in state hands. Still, wealthy Nepmen and Glavlit censorship showed compromise and control sitting side by side.',
    'By January 1924, the NEP was feeding cities again, yet Lenin lay dying from strokes without naming an heir. A fierce battle for his throne was about to begin.',
  ],
  lesson_3_1: [
    'Through bitter Moscow cold in January 1924, Joseph Stalin and Lev Kamenev carried Lenin’s coffin. How did Stalin defeat every rival by 1929?',
    'Mourners wept as top Bolsheviks walked shoulder to shoulder in public. <short pause> In secret, however, Lenin’s final Testament had warned comrades to remove Stalin. Within five short years, quiet party organiser Stalin outmanoeuvred every famous speaker to rule alone.',
    'Lenin died on 21 January 1924 after two years of strokes. His secret Testament blasted Stalin’s rudeness and unlimited power as General Secretary. <short pause> Yet it also criticised Trotsky, Kamenev, and Zinoviev. Embarrassed rivals voted in May 1924 to hide it, saving Stalin’s career.',
    'Politburo rivals underestimated Stalin. Brilliant speaker Leon Trotsky led the Red Army, yet seemed arrogant and joined late in 1917. Stalin even tricked him over Lenin’s funeral date. <short pause> Meanwhile, Stalin’s 1924 Lenin Enrolment signed up 500,000 loyal new worker members.',
    'Stalin teamed up with Kamenev and Zinoviev in a Triumvirate against Trotsky. <short pause> Trotsky demanded Permanent Revolution abroad, yet Stalin preached Socialism in One Country. Exhausted members cheered building a strong homeland alone. Outvoted, Trotsky lost his War Commissar post in January 1925.',
    'Alarmed by Stalin’s power, Kamenev and Zinoviev joined Trotsky in 1926’s United Opposition. <short pause> Stalin swung right beside moderate Nikolai Bukharin. Using the 1921 Ban on Factions, Stalin had all three expelled in November 1927, eventually deporting Trotsky abroad in 1929.',
    'When a 1928 grain shortage hit cities, Stalin flipped policy again. Abandoning the NEP, he stole Trotsky’s rapid industry and forced grain collection. <short pause> Attacking Bukharin as a soft Rightist, Stalin removed him in 1929. December birthday parades hailed Stalin as supreme leader.',
    'Set Lenin and Stalin at Gorki beside Trotsky inspecting troops and Trotsky’s Mexican study. <short pause> Hiding Lenin’s Testament helped Stalin survive, and 500,000 loyal recruits won Congress votes. Ruthless zigzag alliances then knocked out rivals in turn.',
    'Look back at those pallbearers carrying Lenin’s coffin. Kamenev, Zinoviev, and Bukharin all helped Stalin crush rivals, never guessing they would fall next. Mocked as Comrade Card-Index, Stalin mastered party appointments while speeches blinded his foes.',
    'By December 1929, Stalin stood unchallenged atop the USSR. Soon he turned party discipline into forced collectivisation, Five-Year Plans, and deadly police terror.',
  ],
  lesson_3_2: [
    'Seated calmly beside Joseph Stalin in Leningrad in 1926 sat popular Party chief Sergei Kirov. Why did Stalin unleash the Great Terror by 1939?',
    'Warm smiles masked growing anger inside the Communist Party over famine and harsh factory targets. <short pause> At the 1934 Party Congress, delegates gave Kirov more praise than Stalin. Months later, a gunman shot Kirov dead—handing Stalin his deadly excuse.',
    'Kirov died on 1 December 1934. Historians strongly suspect Stalin himself arranged the murder. <short pause> Fearing Nazi Germany, angry bosses, and plotters, Stalin issued instant arrest decrees. Routine Party card checks quickly widened into sweeping mass terror.',
    'Between 1936 and 1938, three filmed Moscow Show Trials destroyed Lenin’s Old Guard. <short pause> Prosecutor Andrei Vyshinsky roared for death as Kamenev, Zinoviev, and Bukharin confessed wild treason plots with Trotsky and Berlin. Secret beatings and threats against their families forced false scripts.',
    'Secret police chief Nikolai Yezhov unleashed the Yezhovshchina from September 1936. NKVD Order 00447 gave regions fixed quotas to arrest and shoot anti-Soviet suspects. <short pause> Families kept suitcases packed for midnight Black Maria vans while three-man troikas signed death verdicts.',
    'In May 1937, fearing a military coup, Stalin purged the Red Army. Hero Marshal Mikhail Tukhachevsky and seven top generals were tortured and shot overnight. <short pause> Overall, terror swept away 35,000 officers, three of five Marshals, and all eight Admirals before war hit.',
    'Survivors filled lethal Gulag camps in Kolyma gold mines, Vorkuta coal pits, and the Belomor Canal. Freezing hunger killed millions there. <short pause> Around 700,000 people were shot in 1937 and 1938 alone. Eventually Stalin blamed Yezhov, had him shot, and promoted Lavrentiy Beria.',
    'Compare Moscow’s 1938 leadership with NKVD execution orders, the canal photo, and the Gulag map. <short pause> Show Trials erased old Bolsheviks, Order 00447 quotas turned neighbours into informers, and Arctic camps swallowed millions across the USSR.',
    'Think back to Sergei Kirov beside Stalin. What began after Kirov’s murder as a hunt for old rivals grew into an uncontrollable machine. Killing 35,000 officers and 700,000 citizens crushed opposition while dangerously hollowing out Soviet military command.',
    'By 1939, fear ruled every Soviet street and office. Alongside NKVD bullets, Stalin worked just as hard to control newspapers, churches, and hearts and minds.',
  ],
  lesson_3_3: [
    'Through Moscow streets in the late 1930s, smiling young women raised bright bouquets in a May Day parade. How did Stalin control hearts and minds?',
    'Uniformed marchers in white caps moved in crisp ranks beneath red banners. <short pause> Such joyful crowds did not appear by chance. Alongside NKVD fear, Stalin’s state used strict censorship, Socialist Realism, and mass propaganda to shape every Soviet thought.',
    'State agency Glavlit inspected every book, play, film, and radio script before release. Papers like Pravda and Izvestia hid the 1932–33 famine and factory wrecks. <short pause> Instead, street loudspeakers blared upbeat harvest boasts, heroic dam builders, and alerts against foreign spies.',
    'In April 1932, Stalin banned independent art groups and enforced Socialist Realism. Creators joined state unions and showed life in radiant progress. <short pause> Vera Mukhina’s Worker and Kolkhoz Woman shone in 1937. Meanwhile, critical poet Osip Mandelstam died en route to the Gulag.',
    'Stalin waged fierce war on religion, calling churches kulak strongholds. The League of the Militant Godless mocked faith, and engineers dynamited Moscow’s Cathedral of Christ the Saviour in 1931. <short pause> By 1939, 80,000 clergy died or sat in camps, leaving only 500 of 50,000 churches open.',
    'In December 1936, Stalin unveiled a democratic-looking Constitution promising free votes, clinics, and free speech. <short pause> Yet it was clever showcase propaganda for Western observers. Article 126 protected Communist Party monopoly, ballots listed one candidate, and claiming rights meant NKVD arrest.',
    'Above all rose the Cult of Stalin. Portraits, hymns, and cities like Stalingrad cast him as the wise Father of Peoples. <short pause> Nobody dared stop applauding first. Still, genuine pride in new schools and factories led many citizens to trust Stalin over local bosses.',
    'Put inked-out archival photos beside the demolished Moscow cathedral and Stalin’s happy-family propaganda. <short pause> Glavlit hid bad news, and state drives wrecked 49,500 churches without killing faith. Stalin’s cult then bound pride tightly to obedience.',
    'Look back at those smiling May Day marchers. Even in the hidden 1937 census, over half of adults still admitted religious faith despite terror. Yet radio, rallies, and genuine upward mobility made millions cheer Stalin’s promise of a modern superpower.',
    'Winning adult minds was only half the battle. To build a loyal future, Stalin next tightened discipline inside every Soviet classroom and youth camp.',
  ],
  lesson_3_4: [
    'At a Kazakhstan school chalkboard in 1934, a young girl carefully chalked Stalin’s name. How did schools, youth clubs, and rewritten history lock in dictatorship?',
    'Her teacher leaned gently over her shoulder to guide every letter. <short pause> Scenes like this captured a sharp shift in 1930s classrooms. Stalin’s state replaced experimental 1920s teaching with strict exams, mass literacy, and total loyalty to one leader.',
    'From 1931 to 1935, Stalin restored school uniforms, homework, tough exams, and strict teacher discipline to train engineers. <short pause> Adult literacy climbed past 87% by 1939. Every textbook blended maths and Russian with praise for Stalin, and Russian became compulsory in 1938.',
    'Outside class, ten-to-fifteen-year-olds wore red neckerchiefs in the Young Pioneers, before joining over 10 million Komsomol teens. <short pause> Summer camps and sports opened college doors, yet youth brigades also policed churches and farms. State hero Pavlik Morozov allegedly denounced his own father.',
    'As purges shot Lenin’s old Politburo, librarians sliced out pages praising Trotsky, Bukharin, and Tukhachevsky. <short pause> Retouchers airbrushed executed officials like Yezhov out of old photographs. In 1938, Stalin’s Short Course history sold 40 million copies, casting him as Lenin’s sole 1917 partner.',
    'Under Article 58, telling a political joke risked ten years in the Gulag, forcing careful kitchen whispers. <short pause> Yet secret 1930s diaries show mixed thoughts. Students cheered new dams and literacy, while secretly raging over bread lines and innocent arrests.',
    'By 1941, three interlocking gears kept Stalin’s dictatorship firm. NKVD terror and the Gulag crushed open dissent. <short pause> Glavlit censorship and the Short Course controlled public memory. Meanwhile, rapid engineering jobs rewarded loyal youths, masking deep military weaknesses after officer purges.',
    'Compare 1930s literacy drives with airbrushed canal photos and Stalin’s loyal inner circle. <short pause> Reaching 87% literacy built technical pride. Yet 40 million Short Course books taught youths only Stalin’s version of the past.',
    'Think back to that girl writing Stalin’s name in chalk. Schools gave millions real reading skills and factory careers. Yet erasing rivals from history books and enforcing strict Article 58 silence left a generation trained to obey without question.',
    'By 1941, political terror and propaganda had reshaped minds across the USSR. Inside villages and giant new steel cities, Stalin’s economic revolution hit daily life even harder.',
  ],
  lesson_4_1: [
    'On a Ukrainian painting from 1929, curious villagers point across brown fields toward their first tractor. Why did Stalin destroy private farming, and at what cost?',
    'State posters promised shiny machines and bumper harvests for everyone. <short pause> Behind those bright oils, however, forced collectivisation smashed millions of family farms. Within four brutal years, mass deportations, slaughtered herds, and deadly famine devastated the Soviet countryside.',
    'Between 1928 and 1929, Stalin scrapped Lenin’s NEP. Five-Year Plan towns needed cheap state bread, and wheat exports paid for foreign machines. <short pause> Merging tiny strips into collective kolkhozes also promised tractor farming while wiping out capitalist peasant independence forever.',
    'From late 1929, 25,000 urban activists and OGPU police forced villagers to hand over strips, tools, and horses. <short pause> By 1937, kolkhozes covered over 90% of farmland. State grain quotas came first, while 2,500 Machine Tractor Stations rented machines and spied on harvests.',
    'In December 1929, Stalin ordered the liquidation of the kulaks as a class. Local quotas branded anyone with two cows or a tin roof a greedy kulak. <short pause> OGPU squads seized homes and packed roughly 1.8 million people onto cattle trains for Siberia and Kazakhstan, losing Russia’s best farmers.',
    'Villagers fought fiercely. Women led bab’i bunty riots with pitchforks, and peasants burned barns. <short pause> Rather than yield stock unpaid, farmers slaughtered half the USSR’s horses and cattle by 1933. Alarmed, Stalin briefly paused coercion in March 1930 before forcing peasants back.',
    'Catastrophe peaked in 1932 and 1933 across Ukraine, Kazakhstan, and southern Russia. Moscow kept harsh quotas and shot gleaners under the Law of Five Ears. <short pause> NKVD cordons sealed starving borders while ships sent grain west. Some 5 to 7 million died—mainly in Ukraine’s Holodomor.',
    'Set anti-kulak kolkhoz posters beside exiled northern children and Kharkiv’s 1933 famine streets. <short pause> Ending the NEP triggered forced seizures, deporting 1.8 million skilled farmers broke grain output, and sealed borders turned crop shortages into mass starvation.',
    'Look back at that painted first tractor. Mechanisation and cheap urban bread eventually followed, and state grain collections doubled. Yet smashing peasant farming slaughtered half of Russia’s livestock and starved 5 to 7 million citizens in the Holodomor.',
    'Peasant grain paid for Stalin’s foreign factory machines. Across the steppes and Urals, millions of uprooted villagers now poured into blast furnaces and dams under the Five-Year Plans.',
  ],
  lesson_4_2: [
    'Along the Dnieper River in 1932, workers poured concrete for Europe’s largest hydroelectric dam. How far did Five-Year Plans make the USSR an industrial giant?',
    'Wooden trestles and rail cranes swarmed over giant concrete buttresses. <short pause> Only four years earlier, Soviet factories lagged far behind Britain, Germany, and America. Driven by war fears, Stalin forced a backward farming nation through breakneck heavy industrialisation.',
    'In February 1931, Stalin warned managers they lagged fifty or a hundred years behind the West. Catch up in ten years, he said, or they crush us. <short pause> Socialism in One Country needed home-built steel, tractors, and tanks beyond slow NEP shops.',
    'Central agency Gosplan set binding tonnage quotas across three Five-Year Plans. The First Plan from 1928 to 1932 pushed coal, iron, and oil in four years. <short pause> The Second built power, rails, and Moscow’s Metro. From 1938, the Third rushed into tanks until invasion hit in 1941.',
    'Heavy output surged fast. From 1928 to 1940, coal quadrupled to 166 million tonnes, steel hit 18 million, and power grew tenfold. <short pause> New cities rose on bare steppe: Magnitogorsk, Kuznetsk, Dnieproges, and Stalingrad. Putting works east of the Urals shielded war plants.',
    'Yet weight-only quotas bred glaring flaws. Factories made brittle tractors and giant useless bolts, bosses faked books, and shoes stayed scarce. <short pause> Worse, 126,000 Gulag zeks hacked frozen rock to dig the shallow Belomor Canal. Around 25,000 died in twenty months.',
    'In August 1935, miner Alexei Stakhanov reportedly cut 102 tonnes of coal in one six-hour shift. <short pause> Using extra helpers privately, his stunt launched the Stakhanovite campaign. Champions won medals and flats, yet Gosplan raised normal shopfloor targets up to 30%, sparking worker resentment.',
    'Compare Magnitogorsk badges with Dnieproges’s huge turbines and Stakhanovite workshop posters. <short pause> Defence fears drove huge coal and steel growth. Yet botched goods, 25,000 Belomor deaths, and 30% higher quotas took a brutal toll.',
    'Think back to that roaring Dnieproges dam. In twelve furious years, Gosplan transformed the USSR into Europe’s second industrial giant. Placing steel and tractor works safely east of the Urals proved vital when German armies struck in June 1941.',
    'Still, soaring steel tonnage could not feed families or build warm flats. For millions of ordinary workers and peasants, everyday living conditions felt far harsher than official posters.',
  ],
  lesson_4_3: [
    'Along Moscow’s stone river steps in the 1930s, women crouched beside metal tubs to scrub laundry outdoors. Did living and working conditions rise or fall?',
    'Behind the grand granite walls of the elite House on the Embankment, working women hauled river water by hand. <short pause> Rapid industrialisation transformed jobs and city clinics. Yet millions endured cramped shared rooms, strict factory penalties, and stark inequality.',
    'From 1926 to 1939, over 20 million rural migrants doubled urban numbers. Because Gosplan built steel mills before homes, families packed into cramped kommunalki sharing one stove and toilet. <short pause> In Magnitogorsk, workers lived in mud barracks while 1929–35 rationing brought long bread queues.',
    'Factory rules tightened relentlessly. To halt job-hopping, Moscow introduced urban internal passports in December 1932 and boss-held labour books in 1938. <short pause> Unemployment pay stopped in 1930, strikes stayed illegal, and June 1940 laws jailed anyone arriving over twenty-one minutes late.',
    'Countryside life stayed far harder. Collective farmers were denied 1932 internal passports, tying families legally to their kolkhoz. <short pause> Most got tiny leftover grain shares without power or clinics. Families survived mainly on half-acre garden plots and one cow.',
    'After Stalin banned equal pay in 1931, wide gaps split Soviet life. Gulag prisoners and peasants sat at the bottom. <short pause> Above workers rose the elite nomenklatura. Managers, officers, and Party bosses enjoyed cars, country dachas, and hidden closed stores.',
    'Yet real public gains balanced daily hardship. From 1928 to 1940, Soviet doctors tripled and hospital beds doubled, curbing typhus. <short pause> Full employment erased dole queues, and workers’ clubs offered sports. In 1935, the Moscow Metro opened grand marble stations.',
    'Set crowded Ural hostels beside Kharkiv bread lines and the ornate Moscow Metro. <short pause> Twenty million migrants packed flats and passport rules trapped peasants. Yet triple doctor numbers and free clinics reshaped city health.',
    'Look back at those women washing by the Moskva River. Living standards never moved one way for all. <short pause> Food, housing, and rural freedom sank badly. Even so, steady jobs, literacy, clinics, and the Moscow Metro brought real pride.',
    'Sharp contrasts shaped every Soviet family by 1941. Nowhere were those contradictions clearer than in Stalin’s shifting laws for women, families, and ethnic minorities.',
  ],
  lesson_4_4: [
    'On a Moscow stage in 1936, Stalin clapped beside famous tractor driver Pasha Angelina. Why did family, work, and ethnic rules shift by 1941?',
    'Official cameras praised hero women driving tractors and running factory floors. <short pause> Yet Stalin’s 1930s brought strict family laws, male political rule, and growing terror against ethnic groups near Soviet borders.',
    'Easy 1920s divorces, crowded rooms, and famine left homeless youths roaming cities as birth rates fell. <short pause> Closing Zhenotdel in 1930, Stalin launched the Great Retreat. His June 1936 Family Code banned abortion, raised divorce fees to 300 roubles, and paid family grants.',
    'Plan labour needs lifted female workers from under three million to over 13 million by 1940. Women filled 43% of factory jobs and 79% of medical roles. <short pause> Still, low-paid textile jobs and scarce nurseries left wives carrying an exhausting double burden.',
    'Women’s real political power stayed sharply capped. Without Zhenotdel, female Party numbers stayed below 15%. <short pause> Though women held 19% of Supreme Soviet seats, zero sat in the Politburo, NKVD, or army tops. Veteran leader Kollontai stayed abroad.',
    'Minority rules flipped too. Lenin’s 1920s Korenizatsiya had backed local schools and native tongues. <short pause> After Ukraine’s 1932–33 famine, Stalin hunted local pride and shut Yiddish schools. In 1938, Russian became required in every school across the USSR.',
    'From 1935 to 1941, terror hit whole ethnic groups. Fearing Japanese spies in 1937, NKVD trains sent 172,000 Soviet Koreans to Kazakhstan and Uzbekistan. <short pause> Special squads shot over 110,000 ethnic Poles, and Moscow exiled 400,000 Polish and Baltic families after 1939.',
    'Put 1920s unveiling rallies beside women’s factory paintings and Kazakhstan’s rail towns. <short pause> Abortion bans met 13 million women taking paid jobs. Politics stayed male, while state fear shifted from kulak class to ethnic blood.',
    'Think back to Pasha Angelina clapping beside Stalin. Five-Year Plans widened women’s paid work and schooling, yet kept home burdens heavy and top power male. <short pause> War fears also ended Lenin’s tolerance, bringing forced Russian and mass border exiles.',
    'By June 1941, Stalin ruled a mighty industrial power built on terror, propaganda, and human cost. Days later, Nazi Germany invaded.',
  ],
};

function countSyllables(word) {
  const w = String(word || '').toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return 0;
  if (w.length <= 3) return 1;
  const cleaned = w
    .replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '')
    .replace(/^y/, '');
  const m = cleaned.match(/[aeiouy]{1,2}/g);
  return Math.max(1, m ? m.length : 1);
}

function measureReadability(text) {
  const clean = String(text || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[—–]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const sentenceWords = (s) => (s.match(/[A-Za-z0-9][A-Za-z0-9'’-]*/g) || []);
  const sents = clean
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => sentenceWords(s).length >= 2);
  const words = clean.match(/[A-Za-z][A-Za-z'’-]*/g) || [];
  let syls = 0;
  for (const w of words) syls += countSyllables(w);
  const wps = words.length / Math.max(1, sents.length);
  const spw = syls / Math.max(1, words.length);
  const fkGrade = 0.39 * wps + 11.8 * spw - 15.59;
  const maxSentWords = sents.reduce((mx, s) => Math.max(mx, sentenceWords(s).length), 0);
  return {
    words: words.length,
    sents: sents.length,
    avgWps: Number(wps.toFixed(1)),
    maxSentWords,
    fkGrade: Number(fkGrade.toFixed(1)),
    readingAge: Number((fkGrade + 5).toFixed(1)),
  };
}

function main() {
  const spec = JSON.parse(fs.readFileSync(SPEC_PATH, 'utf8'));
  if (!Array.isArray(spec.lessons) || spec.lessons.length !== 16) {
    throw new Error(`Expected 16 lessons in russia_soviet_union.json, found ${spec.lessons?.length}`);
  }

  const badBeats = [];
  const deicticRe = /\b(zoom|move\s+in|move\s+close|move\s+right\s+in|look\s+closely|look\s+at|look\s+down|notice\s+the|notice\s+how|standing\s+here|step\s+onto|step\s+inside|step\s+aboard|pull\s+back\s+to|step\s+back\s+to|freeze\s+on|shown\s+here|seen\s+here|here\s+on\s+the\s+right|peer\s+into|this\s+poster|this\s+photo|this\s+statute|this\s+order|that\s+headline)\b/i;

  spec.lessons.forEach((lesson, lIdx) => {
    const lid = lesson.lessonId;
    const rewritten = BEATS_BY_LESSON[lid];
    if (!Array.isArray(rewritten) || rewritten.length !== lesson.beats.length) {
      throw new Error(`Beat array mismatch for ${lid}: got ${rewritten?.length}, expected ${lesson.beats.length}`);
    }

    if (COVER_PATCHES[lid] && lesson.cover) {
      lesson.cover = { ...lesson.cover, ...COVER_PATCHES[lid] };
    }

    if (QUICKCHECK_PATCHES[lid] && Array.isArray(lesson.quickCheck)) {
      for (const [qIdxStr, qPatch] of Object.entries(QUICKCHECK_PATCHES[lid])) {
        const qi = Number(qIdxStr);
        if (lesson.quickCheck[qi]) {
          lesson.quickCheck[qi] = { ...lesson.quickCheck[qi], ...qPatch };
        }
      }
    }

    if (GRAPHIC_PATCHES[lid] && Array.isArray(lesson.graphics)) {
      GRAPHIC_PATCHES[lid].forEach((gp, gi) => {
        if (gp && lesson.graphics[gi]) {
          lesson.graphics[gi] = { ...lesson.graphics[gi], ...gp };
        }
      });
    }

    // Rotate Cast A (rev_female_modern_gb + rev_male_northern_gb) on KT1 (lIdx 0..3) & KT3 (lIdx 8..11)
    // Rotate Cast B (rev_female_scottish_gb + rev_male_modern_gb) on KT2 (lIdx 4..7) & KT4 (lIdx 12..15)
    const useCastA = lIdx < 4 || (lIdx >= 8 && lIdx < 12);
    const femaleKey = useCastA ? 'rev_female_modern_gb' : 'rev_female_scottish_gb';
    const maleKey = useCastA ? 'rev_male_northern_gb' : 'rev_male_modern_gb';
    const vPatch = VISUAL_PATCHES[lid] || {};

    lesson.beats = lesson.beats.map((b, bIdx) => {
      const isFemale = bIdx === 0 || bIdx % 2 === 1;
      const voiceKey = isFemale ? femaleKey : maleKey;
      const speaker = isFemale ? 'Presenter A' : 'Presenter B';
      const style = HISTORYSTEP_REVISION_VOICES[voiceKey].style;
      const text = rewritten[bIdx];
      const ttsText = expandBritishDatesForSpeech(applyRussiaPhonetics(text));

      if (deicticRe.test(text)) {
        badBeats.push(`${lid}/b${bIdx}: camera deictic -> "${text}"`);
      }
      if (/\bSource\s+[A-F]\b/i.test(text) || /\bSource\s+[A-F]\b/i.test(ttsText)) {
        badBeats.push(`${lid}/b${bIdx}: spoken Source X label`);
      }

      const bPatch = vPatch[`b${bIdx}`] || {};
      const nextBeat = {
        ...b,
        ...bPatch,
        speaker,
        voiceKey,
        style,
        pauseBeforeSec: bIdx === 0 ? 0.12 : 0.08,
        pauseAfterSec: bIdx === lesson.beats.length - 1 ? 1.5 : 0.16,
        text,
        ttsText,
      };

      // Guard: zero ki_* portraits or portrait-collage grids
      if (/\/ki_[^/]+$/.test(nextBeat.image || '')) {
        badBeats.push(`${lid}/b${bIdx}: forbidden ki_* portrait -> ${nextBeat.image}`);
      }
      if (Array.isArray(nextBeat.compareImages)) {
        nextBeat.compareImages.forEach((ci, ciIdx) => {
          if (/\/ki_[^/]+$/.test(ci?.src || '')) {
            badBeats.push(`${lid}/b${bIdx}.compareImages[${ciIdx}]: forbidden ki_* portrait -> ${ci.src}`);
          }
        });
      }

      return nextBeat;
    });

    if (/\/ki_[^/]+$/.test(lesson.cover?.image || '')) {
      badBeats.push(`${lid}/cover: forbidden ki_* portrait -> ${lesson.cover.image}`);
    }
  });

  if (badBeats.length) {
    throw new Error(`Validation violations:\n  - ${badBeats.join('\n  - ')}`);
  }

  const allText = spec.lessons.flatMap((l) => l.beats.map((b) => b.text)).join(' ');
  const stats = measureReadability(allText);
  console.log('📊 Russia & Soviet Union 16-Lesson Cinema Readability Stats:', stats);
  spec.lessons.forEach((l) => {
    const ls = measureReadability(l.beats.map((b) => b.text).join(' '));
    console.log(
      `  ${l.lessonId.padEnd(11)} | avgW/s: ${String(ls.avgWps).padEnd(4)} | maxSent: ${String(ls.maxSentWords).padEnd(2)} | RA: ${ls.readingAge}`,
    );
    if (ls.maxSentWords > 24) {
      badBeats.push(`${l.lessonId}: maxSentWords=${ls.maxSentWords} (>24)`);
    }
  });

  if (badBeats.length) {
    throw new Error(`Sentence length violations:\n  - ${badBeats.join('\n  - ')}`);
  }
  if (stats.avgWps > 14.5 || stats.maxSentWords > 24 || stats.readingAge > 14.5) {
    throw new Error(`Readability gate failed: avgWps=${stats.avgWps}, maxSent=${stats.maxSentWords}, RA=${stats.readingAge}`);
  }

  fs.writeFileSync(SPEC_PATH, JSON.stringify(spec, null, 2) + '\n', 'utf8');
  console.log('\n✅ Saved updated 160-beat Russia & Soviet Union Cinema JSON (rotating Cast A KT1/KT3 & Cast B KT2/KT4).');
}

main();
