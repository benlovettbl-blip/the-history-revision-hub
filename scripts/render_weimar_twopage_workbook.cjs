/**
 * HistoryStep — Golden-Template Two-Page Spread Pupil Workbook Engine
 *
 * Target: Weimar and Nazi Germany, 1918–1939 (Pearson Edexcel GCSE Paper 3, 1HI0/31)
 * Compiles FOUR 20-Page Colour-Cover Monochrome-Interior Booklets (KT1–KT4)
 * AND the 80-Page Combined Master Workbook (`weimar_nazi_germany_pupil_workbook_MASTER.pdf`):
 *   - KT1: The Weimar Republic, 1918–29 (20p)
 *   - KT2: Hitler’s Rise to Power, 1919–33 (20p)
 *   - KT3: Nazi Control and Dictatorship, 1933–39 (20p)
 *   - KT4: Life in Nazi Germany, 1933–39 (20p)
 *
 * Gold Standard Invariants Enforced:
 *   - Single-layer mirrored narrow margins (@page margin: 0; verso 7/9/7/6mm; recto 7/6/7/9mm)
 *   - Split-column colour Front Cover (zero sidebars, Eyes-First verified art, auto-sized Lora blurb >= 9pt,
 *     untruncated Pearson 1HI0/31 Topic Checklist via getCoverAutoFitScript(), 4-card Paper 3 Exam Guide)
 *   - Pure #000000 monochrome interior (zero grey boxes around writing lines)
 *   - Open Exercise-Book Verso Spines (16mm margin rule + data-auto-lines 8.5mm + 10-term shuffled vocab grid)
 *   - Stage 1 worked historian shorthand ONLY on KT1 Lesson 1 (Page 4)
 *   - Borderless open 8.5mm handwriting lines + unboxed bold Mark labels on all Recto & Section B pages
 *   - 1-to-1 digital parity on Capstone Section B Q3(a) Sources B & C with Triangle Audio Tours & Provenance Notes
 *   - Editorial Outside Back Cover (Page 20): 4× 10-Q Lesson QR Cards, DIRT Action Plan, 6 Anchor Dates, Parent Guide
 *   - Strict check_overflows.cjs --strict + pdf-parse (20/20p & 80/80p) + < 18 MiB Master PDF gate
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { PDFDocument } = require('pdf-lib');
const sharp = require('sharp');
const {
  renderVersoLessonQr,
  generateQrSvg,
  getCoverAutoFitScript,
} = require('./components/render_standard_cover.cjs');
const {
  renderGcseEditorialBackCover,
  getGcseBackCoverCss,
  getGcseBackCoverCustomizerScript,
} = require('./components/render_gcse_editorial_back_cover.cjs');
const {
  WEIMAR_FOOTERS,
  WEIMAR_KEY_TOPICS_METADATA,
} = require('./components/weimar_workbook_metadata.cjs');
const { WEIMAR_ENQUIRY_CONFIGS } = require('./components/weimar_enquiry_configs.cjs');
const { WEIMAR_SECTION_B } = require('./components/weimar_section_b_data.cjs');

const ROOT = path.resolve(__dirname, '..');
const HUB_BASE = 'https://historystep.co.uk';

const SPEC_JSON = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'public', 'data', 'specifications', 'paper3_31_weimar_nazi_germany.json'), 'utf8'),
);
const UNIT_DATA = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'data', 'weimar_nazi_germany.json'), 'utf8'),
);
const LESSON_MAP = Object.fromEntries((UNIT_DATA.lessons || []).map((l) => [l.id, l]));

const cmeGoldenSrc = fs.readFileSync(path.join(__dirname, 'components', 'render_cme_golden_booklet.cjs'), 'utf8');
const styleBlockMatch = cmeGoldenSrc.match(/<style>[\s\S]*?<\/style>/);
if (!styleBlockMatch) throw new Error('Could not extract CSS from render_cme_golden_booklet.cjs');
const GOLDEN_STYLE = styleBlockMatch[0];

const WNG_EXTRA_STYLE = `
  <style>
    .task-line, .wb-ruled-line, .cornell-row {
      height: 8.5mm !important;
      flex: none !important;
      border-bottom: 1.0px solid #000000;
      width: 100%;
      margin: 0;
      box-sizing: border-box;
    }
    @media print {
      .page:last-of-type, .a4-page:last-of-type {
        page-break-after: avoid !important;
        break-after: avoid !important;
      }
    }
    ${getGcseBackCoverCss()}
  </style>
`;

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function cleanStem(q) {
  return String(q || '')
    .replace(/^(?:Q?\d+(?:\([a-d]\))?\.?\s*)/i, '')
    .replace(/\s*\[\d+\s*marks?(?:\s*\+\s*\d+\s*(?:marks?\s*)?SPaG)?\]\s*$/i, '')
    .trim();
}

const WEIMAR_V3_FOOTERS = {
  KT1: [
    'Weimar & Nazi Germany • Key Topic 1 • GCSE v3 Skills-First Workbook • HistoryStep',
    '“Chronology is critical: Spartacist Uprising January 1919 before Versailles June 1919 and Weimar Constitution August 1919.”',
    '“Article 48: The emergency power built into Weimar’s constitution—know how it worked alongside Proportional Representation.”',
    '“Proportional Representation: Dozens of splinter parties turned Reichstag lawmaking into fragile short-lived coalitions.”',
    '“Paper 3 Q1 (4m): Deduce in your own words from Source A and pair each inference with one exact visual detail.”',
    '“Spartacist Uprising Jan 1919: Liebknecht and Luxemburg murdered; Ebert’s reliance on the Freikorps deepened bitterness.”',
    '“Paper 3 Q2 (12m): Write 3 linked causal paragraphs tied directly to the question focus—no ranking or conclusion needed.”',
    '“Stresemann stabilised the mark with the Rentenmark, yet Dawes Plan loans tied German recovery directly to Wall Street.”',
    '“AO3 Source Utility: Always weigh Content, one specific Provenance point (NOP), and Contextual Knowledge—never guess bias.”',
    '“Golden Twenties: Modern Berlin embraced the ‘New Woman’ and Bauhaus design, while conservative rural Germany pushed back.”',
    '“Paper 3 Q3(b) (4m): Name the overarching clash of view and back both interpretations with brief exact quotes.”',
    'Key Topic 1 Mastery Complete • GCSE v3 12-Page Skills Workbook • Digital Quizzing & Exam Trainer Hub',
  ],
  KT2: [
    'Weimar & Nazi Germany • Key Topic 2 • GCSE v3 Skills-First Workbook • HistoryStep',
    '“DAP to NSDAP (1919–20): Hitler harnessed Versailles anger, the 25-Point Programme, and SA street intimidation.”',
    '“Great Depression (1929–32): Recalled US loans triggered 6m unemployed, Article 48 rule, and Nazi electoral breakthrough.”',
    '“Munich Origins: Separate early beer-hall radicalism from mass electoral support after the 1929 Wall Street Crash.”',
    '“Paper 3 Q1 (4m): Deduce in your own words from Source A and pair each inference with one exact visual detail.”',
    '“Munich Putsch (Nov 1923): A failed coup turned into a propaganda trial—leading to Mein Kampf and the legal ballot-box path.”',
    '“Paper 3 Q2 (12m): Write 3 linked causal paragraphs tied directly to the question focus—no ranking or conclusion needed.”',
    '“Lean Years to Crash (1924–32): 12 Reichstag seats in May 1928 soared to 230 seats in July 1932 once slump hit.”',
    '“AO3 Source Utility: Always weigh Content, one specific Provenance point (NOP), and Contextual Knowledge—never guess bias.”',
    '“Backstairs Intrigue (Jan 1933): Papen and Hindenburg mistakenly believed they could ‘box in’ Hitler inside a conservative cabinet.”',
    '“Paper 3 Q3(c) (4m): Link each historian’s view to contrasting evidence (Source B vs Source C) with brief quotes.”',
    'Key Topic 2 Mastery Complete • GCSE v3 12-Page Skills Workbook • Digital Quizzing & Exam Trainer Hub',
  ],
  KT3: [
    'Weimar & Nazi Germany • Key Topic 3 • GCSE v3 Skills-First Workbook • HistoryStep',
    '“Consolidating Dictatorship (1933–34): Reichstag Fire, Enabling Act, Night of the Long Knives, and the personal Army Oath.”',
    '“Control & Dissent (1933–39): Police state terror, church agreements, Goebbels propaganda, and youth non-conformity.”',
    '“Enabling Act (23 Mar 1933): Passed under SA intimidation at the Kroll Opera House, ending Weimar parliamentary rule.”',
    '“Paper 3 Q1 (4m): Deduce in your own words from Source A and pair each inference with one exact visual detail.”',
    '“Police State & Churches: SS, Gestapo, Dachau, and People’s Courts intimidated opposition alongside Reich Church pressure.”',
    '“Paper 3 Q2 (12m): Write 3 linked causal paragraphs tied directly to the question focus—no ranking or conclusion needed.”',
    '“Propaganda & Censorship: Goebbels paired Opernplatz book burnings and press bans with staged rallies and mass radio.”',
    '“AO3 Source Utility: Always weigh Content, one specific Provenance point (NOP), and Contextual Knowledge—never guess bias.”',
    '“Opposition 1933–39: Confessing Church clergy, Edelweiss Pirates, and Swing Youth showed conformity was never total.”',
    '“Paper 3 Q3(d) Micro-Lab: State clear criteria, weigh both interpretations with proof, and sustain a balanced judgement.”',
    'Key Topic 3 Mastery Complete • GCSE v3 12-Page Skills Workbook • Digital Quizzing & Exam Trainer Hub',
  ],
  KT4: [
    'Weimar & Nazi Germany • Key Topic 4 • GCSE v3 Skills-First Workbook • HistoryStep',
    '“Women, Youth & Work (1933–39): Marriage loans, Hitler Youth, nazified schools, RAD labour, and invisible unemployment.”',
    '“Living Standards & Terror: KdF leisure rewards alongside frozen wages, Nuremberg Race Laws, and Kristallnacht (1938).”',
    '“Kinder, Küche, Kirche: Early bans on married women in professions reversed after 1937 as rearmament demanded labour.”',
    '“Paper 3 Q1 (4m): Deduce in your own words from Source A and pair each inference with one exact visual detail.”',
    '“Nazi Youth Policy: Hitler Youth, BDM, and nazified curricula sought to shape future soldiers and mothers from childhood.”',
    '“Paper 3 Q2 (12m): Write 3 linked causal paragraphs tied directly to the question focus—no ranking or conclusion needed.”',
    '“Employment & Rights: Free trade unions were crushed in May 1933 and replaced by the DAF alongside KdF leisure schemes.”',
    '“AO3 Source Utility: Always weigh Content, one specific Provenance point (NOP), and Contextual Knowledge—never guess bias.”',
    '“Escalating Persecution: 1933 boycott and 1935 Nuremberg Laws escalated into the violent Kristallnacht pogrom (Nov 1938).”',
    '“Paper 3 Q3(d) Micro-Lab: State clear criteria, weigh both interpretations with proof, and sustain a balanced judgement.”',
    'Key Topic 4 Mastery Complete • GCSE v3 12-Page Skills Workbook • Digital Quizzing & Exam Trainer Hub',
  ],
};

function renderQrBadgeV3(url, label = 'AUDIO TOUR', sizeMm = 15.0) {
  const qrSvg = generateQrSvg(url);
  return `
    <div data-qr-url="${esc(url)}" style="width: ${sizeMm + 2.5}mm; flex-shrink: 0; display: flex; flex-direction: column; align-items: center; gap: 1.5px;">
      <div style="width: ${sizeMm}mm; height: ${sizeMm}mm; border: 1.1px solid #000000; padding: 1px; background: #ffffff; box-sizing: border-box;">
        ${qrSvg}
      </div>
      <div style="font-family: 'Inter', sans-serif; font-size: 6.2pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.15px; color: #000000; text-align: center; line-height: 1.14;">
        ${label}
      </div>
    </div>`;
}

function getStresemannCompactExcerpt(fullText) {
  const raw = String(fullText || '');
  const s1 = 'German foreign policy must for the foreseeable future pursue three great objectives.';
  const s2 = 'Third, the adjustment of our eastern frontiers: the recovery of Danzig and the Polish Corridor, and a revision of the frontier in Upper Silesia.';
  const s3 = 'But the principal thing is the liberation of our soil from foreign military occupation. We must first get the strangler off our throat. For this reason, German diplomacy must at present proceed with finesse and avoid catastrophic military confrontations.';
  if (raw.includes('three great objectives') && raw.includes('strangler off our throat')) {
    return `${s1} [&hellip;] ${s2} [&hellip;] ${s3}`;
  }
  return esc(raw);
}

function getCompactSourceExtract(fullText, maxChars = 340) {
  const clean = String(fullText || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= maxChars) return esc(clean);
  const cut = clean.slice(0, maxChars);
  const lastPeriod = cut.lastIndexOf('.');
  return esc(lastPeriod > maxChars * 0.65 ? cut.slice(0, lastPeriod + 1) : cut + '…');
}

function formatMarksNowrap(text) {
  return String(text || '').replace(
    /\[(\d+\s*marks?(?:\s*\+\s*\d+\s*(?:marks?\s*)?SPaG)?)\]/gi,
    '<span style="white-space: nowrap;">[$1]</span>',
  );
}

const SHUFFLE_ORDER = [4, 1, 8, 2, 6, 0, 9, 3, 7, 5];

function getShuffledVocab10(cfg) {
  const raw = String(cfg.wordBank || '')
    .split(/\s*&bull;\s*/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (cfg.id === 'lesson_1_1' && !raw.includes('Philipp Scheidemann')) {
    raw.push('Philipp Scheidemann');
  }
  const ten = raw.slice(0, 10);
  if (ten.length < 10) return ten;
  return SHUFFLE_ORDER.map((i) => ten[i]).filter(Boolean);
}

// Eyes-First Verified Cover Artwork, Overview Copy & 6 Anchor Dates per Key Topic
const COVER_DETAILS = {
  KT1: {
    imgRel: '/images/weimar_kt1_cover.jpg',
    isLandscape: false,
    alt: 'Philipp Scheidemann proclaims the German Republic from a Reichstag window above crowds in Berlin on 9 November 1918',
    title: 'Philipp Scheidemann Proclaims the German Republic from the Reichstag',
    photographer: 'Contemporary Press Photograph',
    date: '9 November 1918',
    repository: 'Bundesarchiv, Berlin (Public Domain)',
    heading: 'Crisis, Survival & the Golden Twenties',
    para1:
      'Born out of naval mutiny and defeat in November 1918, Germany’s new Weimar Republic survived the hated Versailles ‘Diktat’, Spartacist and Freikorps coups, the 1923 Ruhr crisis, and catastrophic hyperinflation.',
    para2:
      'Under Gustav Stresemann from 1924 to 1929, US Dawes Plan loans, the Locarno Treaties, welfare reforms, and Bauhaus modernism stabilised democracy—yet extremist resentment simmered beneath prosperity.',
    discussionPrompt:
      'Did Weimar’s survival between 1918 and 1929 prove democratic strength, or did prosperity merely mask fatal constitutional flaws?',
    anchorDates: [
      { date: '9–11 Nov 1918', event: 'Kaiser abdicates; Scheidemann declares Republic; Armistice signed' },
      { date: 'Jan, Jun & Aug 1919', event: 'Spartacists crushed; Versailles (Jun) & Weimar Constitution (Aug)' },
      { date: 'Mar 1920', event: 'Kapp Putsch Right-wing coup defeated by workers’ general strike' },
      { date: 'Jan–Nov 1923', event: 'Franco-Belgian Ruhr invasion triggers passive resistance & hyperinflation' },
      { date: '1923–24 & 1929', event: 'Rentenmark (Nov 1923), Dawes Plan (800m marks) & Young Plan steady economy' },
      { date: '1925–1928', event: 'Locarno Pact (1925), League of Nations seat (1926) & Kellogg-Briand Pact' },
    ],
  },
  KT2: {
    imgRel: '/images/weimar_kt2_cover.jpg',
    isLandscape: true,
    alt: 'Crowds queuing outside the Sparkasse der Stadt Berlin municipal bank during the July 1931 banking collapse, guarded by Weimar police',
    title: 'Berliners Queue Outside the Sparkasse Municipal Bank Under Police Guard',
    photographer: 'Georg Pahl',
    date: 'July 1931',
    repository: 'Bundesarchiv, Berlin (Public Domain)',
    heading: 'From Fringe Beer Halls to the Chancellery',
    para1:
      'Reshaping Anton Drexler’s tiny Munich party from 1920 before taking control in 1921, Hitler built the SA Brownshirts and Twenty-Five Point Programme—yet after the failed 1923 Munich Putsch and 1928 election flop (2.6%), the Nazis stayed sidelined.',
    para2:
      'When the 1929 Wall Street Crash plunged six million into unemployment, Goebbels’s propaganda, fears of Communism, and Hindenburg and Papen’s backstairs intrigue placed Hitler in the Chancellery on 30 January 1933.',
    discussionPrompt:
      'Was Hitler’s rise to power driven mainly by Great Depression mass appeal, or by conservative elites miscalculating they could control him?',
    anchorDates: [
      { date: '1919–1920', event: 'Hitler joins DAP, drafts 25-Point Programme & founds NSDAP & SA (1921)' },
      { date: '8–9 Nov 1923', event: 'Munich Putsch fails; Hitler uses trial platform & writes Mein Kampf' },
      { date: '1926 & 1928', event: 'Bamberg Conference enforces Führerprinzip; Nazis win only 2.6% (1928)' },
      { date: 'Oct 1929', event: 'Wall Street Crash recalls US loans; unemployment hits 6 million by 1932' },
      { date: 'Jul & Nov 1932', event: 'Nazis surge to 230 seats (July), dip to 196 (Nov) under Brüning/Papen chaos' },
      { date: '30 Jan 1933', event: 'Hindenburg appoints Hitler Chancellor in Papen’s ‘backstairs deal’' },
    ],
  },
  KT3: {
    imgRel: '/images/weimar_kt3_cover.jpg',
    isLandscape: true,
    alt: 'Massed SA and SS columns on the Nuremberg Rally parade ground with huge vertical swastika banners, September 1934',
    title: 'SA and SS Regiments Massed at the Nuremberg Reichsparteitag Rally',
    photographer: 'Heinrich Hoffmann Archive',
    date: 'September 1934',
    repository: 'Bundesarchiv, Berlin (Public Domain)',
    heading: 'Dictatorship, Terror & Controlled Minds',
    para1:
      'Within eighteen months of January 1933, Hitler exploited the Reichstag Fire, forced through the Enabling Act, smashed trade unions and rival parties via Gleichschaltung, purged Röhm’s SA, and merged President and Chancellor.',
    para2:
      'Himmler’s SS, Gestapo informers, concentration camps, and Nazi courts enforced fear while Goebbels’s radio, press, art bans, and rallies shaped conformity—yet pastors and rebellious youth still resisted.',
    discussionPrompt:
      'Did the Third Reich rest chiefly on terror from the Gestapo and camps, or on consent manufactured by propaganda and economic relief?',
    anchorDates: [
      { date: 'Feb–Mar 1933', event: 'Reichstag Fire Decree (28 Feb) & Enabling Act (23 Mar) grant decree power' },
      { date: 'May–Jul 1933', event: 'Unions abolished (DAF), parties banned & Concordat signed with Vatican' },
      { date: 'Jun–Aug 1934', event: 'Night of the Long Knives crushes SA; Hindenburg dies; Army swears oath' },
      { date: '1933–1939', event: 'Dachau camp, Gestapo surveillance, People’s Court & Confessing Church clash' },
      { date: 'Aug 1936', event: 'Berlin Olympics showcase regime prestige; Goebbels censors arts & radio' },
      { date: '1937–1939', event: 'Papal encyclical; Edelweiss Pirates & Swing Youth reject regimentation' },
    ],
  },
  KT4: {
    imgRel: '/images/weimar_kt4_cover.jpg',
    isLandscape: false,
    alt: 'Uniformed Hitler Youth boys giving the Nazi salute before League of German Maidens (BDM) girls holding swastika flags, 1938',
    title: 'Hitler Youth (HJ) and League of German Maidens (BDM) Flagbearers in Uniform',
    photographer: 'Contemporary Colour Press Plate',
    date: '1938',
    repository: 'Bundesarchiv, Berlin (Public Domain)',
    heading: 'Daily Life Under Totalitarian Rule',
    para1:
      'Nazi social policy prized ‘Kinder, Küche, Kirche’ for mothers, drilled boys and girls in militarised Hitler Youth groups and Nazified classrooms, and cut official joblessness through RAD labour, autobahns, and rearmament.',
    para2:
      'Yet longer factory hours, Strength Through Joy control, and ‘invisible unemployment’ shadowed workers’ gains—while escalating anti-Semitic boycotts, the 1935 Nuremberg Laws, and the 1938 Kristallnacht pogrom stripped minorities of rights.',
    discussionPrompt:
      'Who gained and who paid the human price inside Nazi Germany’s Volksgemeinschaft (‘People’s Community’) between 1933 and 1939?',
    anchorDates: [
      { date: 'Apr–Jul 1933', event: 'Jewish shop boycott (1 Apr); Sterilisation Law & Marriage Loans begin' },
      { date: '1933–1936', event: 'DAF replaces unions; RAD work service & Kraft durch Freude (KdF) launched' },
      { date: '1935', event: 'Nuremberg Laws strip Jewish citizenship & ban marriage; conscription returns' },
      { date: '1936–1939', event: 'Rearmament & Duty Year reverse female work ban; HJ made compulsory (1939)' },
      { date: '9–10 Nov 1938', event: 'Kristallnacht: 191+ synagogues burned (over 1,000 damaged); 30,000 men arrested' },
      { date: '1938–1939', event: '1bn mark fine on Jewish community; wages held down despite long hours' },
    ],
  },
};

function sanitizeArchiveText(s) {
  return String(s || '')
    .replace(/\s*\(Accession[^)]*\)/gi, '')
    .replace(/\s*\((?:Shelfmark|Catalogue|Ref)[^)]*\)/gi, '')
    .replace(/\bBA\s*183-[A-Z0-9-]+/gi, 'Bundesarchiv')
    .replace(/\bBA-KOBLENZ\b/gi, 'Bundesarchiv')
    .trim();
}

const WORKBOOK_VISUAL_ASSETS = {
  KT1: [
    '/images/weimar_spartacist_barricades_rolls_1919.jpg',
    '/images/weimar_dawes_bond_1924.jpg',
  ],
  KT2: [
    '/images/hitler_munich_1920s.jpg',
    '/images/nazi_poster_our_last_hope.jpg',
  ],
  KT3: [
    '/images/kroll_opera_enabling_act_1933.jpg',
    '/images/weimar_nazi_germany/kt3/wng_l11_cameo_book_burning_opernplatz_1933.jpg',
  ],
  KT4: [
    '/images/weimar_nazi_germany/kt4/wng_kt4_l13_cameo_mutter_und_kind_1934.jpg',
    '/images/upgraded/gcse-p3/weimar_l15_banner_kdf_ship_passengers_1934.jpg',
  ],
};

function collectRequiredImages(ktList) {
  const set = new Set();
  for (const ktId of ktList) {
    if (COVER_DETAILS[ktId]) set.add(COVER_DETAILS[ktId].imgRel);
    for (const rel of WORKBOOK_VISUAL_ASSETS[ktId] || []) set.add(rel);
  }
  return Array.from(set);
}

async function buildCompressedImageMap(relPaths) {
  const map = {};
  for (const rel of relPaths) {
    if (!rel || map[rel]) continue;
    const clean = rel.replace(/^\//, '');
    const candidates = [
      path.join(ROOT, 'public', clean),
      path.join(ROOT, clean),
      path.join(ROOT, 'public', 'images', path.basename(clean)),
    ];
    const diskPath = candidates.find((p) => fs.existsSync(p) && fs.statSync(p).isFile());
    if (!diskPath) {
      throw new Error(`Missing visual asset on disk: ${rel}`);
    }
    const buf = await sharp(diskPath)
      .flatten({ background: '#ffffff' })
      .resize({ width: 960, height: 960, fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 82, mozjpeg: true })
      .toBuffer();
    map[rel] = `data:image/jpeg;base64,${buf.toString('base64')}`;
  }
  return map;
}

function buildOption31SpecBox(ktNum) {
  const section = SPEC_JSON.sections.find((s) => s.keyTopicNumber === ktNum);
  if (!section) throw new Error(`Missing Option 31 spec section for KT ${ktNum}`);
  return {
    title: `Hub GCSE Topic Checklist • Aligned to Edexcel 1HI0/31 (Key Topic ${ktNum})`,
    subtopics: (section.topics || []).map((t) => ({
      title: t.title.replace(/^\d+\.\s*/, ''),
      items: t.points || [],
    })),
  };
}

function renderClassicFooter(pageNum, text, totalPages = 20) {
  const isEven = pageNum % 2 === 0;
  return isEven
    ? `
      <div class="page-footer-strip">
        <span class="footer-page-num" style="margin-right: 8px;">${pageNum}/${totalPages}</span>
        <span class="footer-quip" style="text-align: right; flex: 1;">${esc(text)}</span>
      </div>`
    : `
      <div class="page-footer-strip">
        <span class="footer-quip" style="text-align: left; flex: 1; margin-right: 8px;">${esc(text)}</span>
        <span class="footer-page-num">${pageNum}/${totalPages}</span>
      </div>`;
}

// ============================================================================
// PAGE 1: SPLIT-COLUMN COLOUR FRONT COVER (GOLDEN STANDARD — ZERO SIDEBARS)
// ============================================================================
function renderWeimarFrontCover(ktId, ktMeta, footerText, imgMap, totalPages = 20) {
  const ktNum = ktMeta.keyTopicNum;
  const c = COVER_DETAILS[ktId];
  const coverB64 = imgMap[c.imgRel];
  const specBox = buildOption31SpecBox(ktNum);
  const specCount = specBox.subtopics.reduce((acc, st) => acc + (st.items || []).length, 0);

  const specRowsHtml = specBox.subtopics
    .map((sub, sIdx) => {
      const hdr = `
        <tr class="spec-chk-subrow" style="background: #f1f5f9; border-bottom: 1px solid #cbd5e1; border-top: ${sIdx > 0 ? '1.1px solid #0f284e' : 'none'};">
          <td colspan="3" class="spec-chk-subhdr" style="padding: 2.5px 8px; font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px; color: #0f284e;">
            ${ktNum}.${sIdx + 1} &bull; ${esc(sub.title)}
          </td>
        </tr>`;
      const items = (sub.items || [])
        .map(
          (pt) => `
        <tr style="border-bottom: 0.75px solid #e2e8f0; background: #ffffff;">
          <td class="spec-chk-item" style="padding: 2.5px 8px; font-family: 'Inter', sans-serif; font-size: 8.6pt; line-height: 1.2; color: #0f172a; border-right: 1px solid #cbd5e1;">${esc(pt)}</td>
          <td style="width: 46px; text-align: center; vertical-align: middle; border-right: 1px solid #cbd5e1;"><div class="spec-chk-box" style="width: 11px; height: 11px; border: 1.3px solid #0f284e; border-radius: 1.5px; margin: 0 auto; background: #ffffff;"></div></td>
          <td style="width: 46px; text-align: center; vertical-align: middle;"><div class="spec-chk-box" style="width: 11px; height: 11px; border: 1.3px solid #0f284e; border-radius: 1.5px; margin: 0 auto; background: #ffffff;"></div></td>
        </tr>`,
        )
        .join('');
      return hdr + items;
    })
    .join('');

  const imgColW = c.isLandscape ? '80mm' : '58mm';
  const heroBoxH = specCount >= 10 ? (c.isLandscape ? '66mm' : '68mm') : c.isLandscape ? '72mm' : '74mm';
  const fullTitle = `Key Topic ${ktNum}: ${ktMeta.title}`;
  const titlePt = fullTitle.length > 52 ? '17.0pt' : '18.2pt';

  return `
  <div class="page page-container recto-page" id="page-1">
    <div class="page-body-full" style="display: flex; flex-direction: column; justify-content: space-between; height: 100%; gap: 3.5px;">

      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #0f284e; padding-bottom: 3px; flex-shrink: 0;">
        <span data-department-name="The History Department" style="font-family: 'Inter', sans-serif; font-size: 8.5pt; font-weight: 900; letter-spacing: 0.45px; text-transform: uppercase; color: #0f284e;">
          <span class="school-brand-target">The History Department</span> &bull; HistoryStep
        </span>
        <span style="font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 800; text-transform: uppercase; color: #0f284e;">
          For Edexcel GCSE (1HI0/31) &bull; Paper 3: Modern Depth Study
        </span>
      </div>

      <div style="padding: 1px 0 1px 0; flex-shrink: 0;">
        <div style="display: grid; grid-template-columns: 2.2fr 1.1fr 1.3fr; gap: 16px; font-family: 'Inter', sans-serif; font-size: 8.1pt;">
          <div style="display: flex; align-items: baseline;">
            <strong style="text-transform: uppercase; width: 46px; font-size: 7.7pt; color: #0f284e; font-weight: 800;">Name:</strong>
            <div style="flex: 1; border-bottom: 1.2px solid #0f284e; height: 12px;"></div>
          </div>
          <div style="display: flex; align-items: baseline;">
            <strong style="text-transform: uppercase; width: 44px; font-size: 7.7pt; color: #0f284e; font-weight: 800;">Class:</strong>
            <div style="flex: 1; border-bottom: 1.2px solid #0f284e; height: 12px;"></div>
          </div>
          <div style="display: flex; align-items: baseline;">
            <strong style="text-transform: uppercase; width: 60px; font-size: 7.7pt; color: #0f284e; font-weight: 800;">Teacher:</strong>
            <div style="flex: 1; border-bottom: 1.2px solid #0f284e; height: 12px;"></div>
          </div>
        </div>
      </div>

      <div style="text-align: center; margin: 0; flex-shrink: 0;">
        <div style="color: #b91c1c; font-family: 'Inter', sans-serif; font-size: 8.1pt; font-weight: 900; text-transform: uppercase; letter-spacing: 1.0px; margin-bottom: 1px;">
          Key Topic ${ktNum} &bull; ${esc(ktMeta.dateRange)} &bull; ${totalPages === 12 ? '12-Page Skills Pupil Workbook' : `${totalPages}-Page Pupil Workbook`}
        </div>
        <h1 style="font-family: 'Playfair Display', Georgia, serif; font-size: ${titlePt}; line-height: 1.08; color: #0f284e; margin: 0 0 2px 0; font-weight: 900;">
          ${esc(fullTitle)}
        </h1>
        <div style="font-family: 'Lora', Georgia, serif; font-size: 8.5pt; color: #334155; font-style: italic; font-weight: 600;">
          ${esc(ktMeta.subtitle)}
        </div>
      </div>

      <div style="border: 1.5px solid #0f284e; border-radius: 4px; overflow: hidden; background: #ffffff; flex-shrink: 0;">
        <div style="display: grid; grid-template-columns: ${imgColW} 1fr; height: ${heroBoxH}; background: #ffffff;">
          <div style="background: #ffffff; border-right: 1.4px solid #0f284e; padding: 3.5px; display: flex; justify-content: center; align-items: center; overflow: hidden;">
            <img src="${coverB64}" alt="${esc(c.alt)}" style="max-width: 100%; max-height: 100%; width: auto; height: auto; object-fit: contain; display: block;">
          </div>
          <div data-cover-hero-right style="padding: 7px 11px; display: flex; flex-direction: column; justify-content: space-between; background: #ffffff; height: 100%; min-height: 0; box-sizing: border-box; overflow: hidden;">
            <div data-cover-blurb-box style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; overflow: hidden;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2.5px; flex-shrink: 0;">
                <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; letter-spacing: 0.65px; text-transform: uppercase; color: #0f284e;">
                  Modern Depth Study Overview
                </span>
                <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; color: #0f284e; background: #f1f5f9; padding: 1px 6px; border-radius: 2px;">
                  ${esc(ktMeta.dateRange)}
                </span>
              </div>
              <h2 class="cover-overview-heading" style="font-family: 'Playfair Display', Georgia, serif; font-size: 12.0pt; font-weight: 900; color: #0f284e; margin: 0 0 3.5px 0; line-height: 1.12;">
                ${esc(c.heading)}
              </h2>
              <p class="cover-blurb-p" style="font-family: 'Lora', Georgia, serif; font-size: 10.0pt; line-height: 1.4; color: #1e293b; margin: 0 0 4px 0;">
                ${esc(c.para1)}
              </p>
              <p class="cover-blurb-p" style="font-family: 'Lora', Georgia, serif; font-size: 10.0pt; line-height: 1.4; color: #1e293b; margin: 0;">
                ${esc(c.para2)}
              </p>
            </div>
            <div data-cover-key-question style="border-left: 3.4px solid #b91c1c; background: #f8fafc; padding: 4px 7px; font-family: 'Inter', sans-serif; font-size: 8.0pt; line-height: 1.26; color: #0f172a; margin-top: 3px; flex-shrink: 0;">
              <strong style="color: #b91c1c; text-transform: uppercase;">Key Question:</strong> <em>${esc(c.discussionPrompt)}</em>
            </div>
          </div>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center; font-family: 'Inter', sans-serif; font-size: 7.5pt; color: #0f284e; padding: 2.5px 8px; border-top: 1.4px solid #0f284e; background: #ffffff; gap: 8px;">
          <span><em>${esc(c.title)}</em> &mdash; ${esc(c.photographer)} (${esc(c.date)})</span>
          <span style="font-weight: 700; color: #334155; white-space: nowrap;">${esc(c.repository)}</span>
        </div>
      </div>

      <div style="border: 1.4px solid #0f284e; border-radius: 4px; overflow: hidden; background: #ffffff; flex-shrink: 0;">
        <div style="background: #0f284e; color: #ffffff; padding: 2.5px 9px; display: flex; justify-content: space-between; align-items: center;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.45px; color: #ffffff;">
            Paper 3 Modern Depth Study Exam Guide &bull; 52 Marks &bull; 1h 30m
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 700; color: #cbd5e1; text-transform: uppercase;">
            For Edexcel 1HI0/31
          </span>
        </div>
        <div style="padding: 4px 5px; display: grid; grid-template-columns: repeat(4, 1fr); gap: 5px; background: #f8fafc;">
          <div style="background: #ffffff; border: 1.1px solid #cbd5e1; border-top: 2.6px solid #0284c7; border-radius: 3px; padding: 4px 5.5px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
              <span style="background: #0f172a; color: #38bdf8; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; padding: 0.5px 4px; border-radius: 2px;">Q1 &bull; 4m</span>
              <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; color: #0369a1;">5m</span>
            </div>
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.8pt; font-weight: 900; color: #0f284e; margin-bottom: 1.5px;">Source Inference</div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; line-height: 1.18; color: #1e293b;">Two valid deductions from Source A backed by exact detail.</div>
          </div>
          <div style="background: #ffffff; border: 1.1px solid #cbd5e1; border-top: 2.6px solid #0f766e; border-radius: 3px; padding: 4px 5.5px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
              <span style="background: #0f172a; color: #5eead4; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; padding: 0.5px 4px; border-radius: 2px;">Q2 &bull; 12m</span>
              <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; color: #0f766e;">18m</span>
            </div>
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.8pt; font-weight: 900; color: #0f284e; margin-bottom: 1.5px;">Explain Why</div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; line-height: 1.18; color: #1e293b;">3 linked causal paragraphs + own knowledge tied to the question.</div>
          </div>
          <div style="background: #ffffff; border: 1.1px solid #cbd5e1; border-top: 2.6px solid #2563eb; border-radius: 3px; padding: 4px 5.5px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
              <span style="background: #0f172a; color: #60a5fa; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; padding: 0.5px 4px; border-radius: 2px;">Q3(a) &bull; 8m</span>
              <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; color: #1d4ed8;">15m</span>
            </div>
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.8pt; font-weight: 900; color: #0f284e; margin-bottom: 1.5px;">Source Utility</div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; line-height: 1.18; color: #1e293b;">Judge Sources B &amp; C on content, provenance &amp; own knowledge.</div>
          </div>
          <div style="background: #ffffff; border: 1.1px solid #cbd5e1; border-top: 2.6px solid #b91c1c; border-radius: 3px; padding: 4px 5.5px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
              <span style="background: #0f172a; color: #fca5a5; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; padding: 0.5px 4px; border-radius: 2px;">3(b–d) &bull; 28m</span>
              <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; color: #b91c1c;">52m</span>
            </div>
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.8pt; font-weight: 900; color: #0f284e; margin-bottom: 1.5px;">Interpretations</div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; line-height: 1.18; color: #1e293b;">Difference (4m), reason why (4m) &amp; verdict essay (16m+4 SPaG).</div>
          </div>
        </div>
      </div>

      <div data-cover-checklist-box style="border: 1.4px solid #0f284e; border-radius: 4px; overflow: hidden; flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <table data-cover-checklist-table style="width: 100%; height: 100%; border-collapse: collapse; font-family: 'Inter', sans-serif;">
          <thead>
            <tr style="border-bottom: 1.4px solid #0f284e; background: #0f284e; color: #ffffff;">
              <th style="padding: 3px 8px; text-align: left; font-size: 7.8pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.35px; border-right: 1px solid rgba(255,255,255,0.25);">
                ${specBox.title}
              </th>
              <th style="padding: 3px 2px; width: 46px; text-align: center; font-size: 7.5pt; font-weight: 900; text-transform: uppercase; border-right: 1px solid rgba(255,255,255,0.25);">Learnt</th>
              <th style="padding: 3px 2px; width: 46px; text-align: center; font-size: 7.5pt; font-weight: 900; text-transform: uppercase;">Revised</th>
            </tr>
          </thead>
          <tbody>
            ${specRowsHtml}
          </tbody>
        </table>
      </div>

      ${renderClassicFooter(1, footerText, totalPages)}
    </div>
  </div>`;
}

// ============================================================================
// PAGES 2–3: CENTER-SPINE REVISION TIMELINE SPREAD (PURE MONOCHROME)
// ============================================================================
const WEIMAR_SPINE_CANVAS = {
  KT1: {
    part1Range: '1918–1922',
    part1Heading: 'Revolution, Constitution &amp; Early Political Uprisings',
    part1Cue: 'War Legacy &amp; Crisis Triggers to the left &bull; Constitutional &amp; Political Shifts to the right',
    part1Continue: 'Continues to 1923 Crises, Stresemann &amp; Golden Twenties (Page 3) &rarr;',
    spineLeft: [
      { date: 'NOV 1918', title: 'Abdication, Republic &amp; Armistice', kt: 'KT 1.1', leftCue: 'Blockade &amp; Kiel Mutiny', rightCue: 'Ebert-Groener Army Pact' },
      { date: 'JAN 1919', title: 'Spartacist Uprising &amp; Freikorps', kt: 'KT 1.2', leftCue: 'Liebknecht &amp; Luxemburg', rightCue: 'Freikorps Crush Rebellion' },
      { date: 'JUN–AUG 1919', title: 'Versailles &ldquo;Diktat&rdquo; &amp; Constitution', kt: 'KT 1.1–1.2', leftCue: 'War Guilt &amp; &pound;6.6bn Debt', rightCue: 'PR Coalitions &amp; Article 48' },
      { date: '1920–22', title: 'Kapp Putsch &amp; Assassinations', kt: 'KT 1.2', leftCue: 'Reichswehr Refusal &amp; Kapp', rightCue: 'General Strike &amp; Murders' },
    ],
    part2Range: '1923–1929',
    part2Heading: '1923 Hyperinflation, Stresemann&rsquo;s Recovery &amp; Golden Twenties',
    part2Cue: 'Economic &amp; Diplomatic Policies to the left &bull; Social &amp; Political Impacts to the right',
    spineRight: [
      { date: '1923', title: 'Ruhr Invasion &amp; Hyperinflation', kt: 'KT 1.2', leftCue: 'French Occupation &amp; Strike', rightCue: 'Savings Wiped Out &amp; Debtors' },
      { date: '1923–29', title: 'Rentenmark, Dawes &amp; Young Plans', kt: 'KT 1.3', leftCue: 'Currency &amp; 800m US Loans', rightCue: 'Fragile US Loan Dependence' },
      { date: '1925–28', title: 'Locarno, League &amp; Kellogg-Briand', kt: 'KT 1.3', leftCue: 'Western Borders Agreed', rightCue: 'League Council Seat (1926)' },
      { date: '1924–29', title: 'Wages, &ldquo;New Woman&rdquo; &amp; Bauhaus Art', kt: 'KT 1.4', leftCue: '1927 Welfare &amp; Female Vote', rightCue: 'Cabaret vs Rural Backlash' },
    ],
  },
  KT2: {
    part1Range: '1919–1928',
    part1Heading: 'Early Nazi Party Growth, Munich Putsch &amp; The Lean Years',
    part1Cue: 'Ideology &amp; Party Tactics to the left &bull; Consequences &amp; Turning Points to the right',
    part1Continue: 'Continues to Depression, Elections &amp; Chancellorship (Page 3) &rarr;',
    spineLeft: [
      { date: '1919–20', title: 'DAP to NSDAP &amp; 25-Point Programme', kt: 'KT 2.1', leftCue: 'Drexler &amp; Hitler Oratory', rightCue: 'Anti-Versailles &amp; Racial Law' },
      { date: '1921', title: 'F&uuml;hrerprinzip &amp; SA Brownshirts', kt: 'KT 2.1', leftCue: 'Swastika &amp; Party Paper', rightCue: 'R&ouml;hm SA Street Intimidation' },
      { date: 'NOV 1923', title: 'Munich Putsch, Trial &amp; Mein Kampf', kt: 'KT 2.2', leftCue: 'Kahr, Ludendorff &amp; Clash', rightCue: 'Trial Platform &amp; Landsberg' },
      { date: '1924–28', title: 'Bamberg Conference &amp; Lean Years', kt: 'KT 2.2', leftCue: 'Gauleiters, SS &amp; Legal Path', rightCue: 'May 1928 Election: 2.6% Vote' },
    ],
    part2Range: '1929–JAN 1933',
    part2Heading: 'Great Depression, Electoral Surge &amp; Backstairs Intrigue',
    part2Cue: 'Economic Crisis &amp; Campaigning to the left &bull; Electoral &amp; Elite Shifts to the right',
    spineRight: [
      { date: '1929–32', title: 'Wall Street Crash &amp; 6m Unemployed', kt: 'KT 2.3', leftCue: 'US Loans Recalled &amp; Slump', rightCue: 'Br&uuml;ning Cuts &amp; Article 48' },
      { date: '1930–32', title: 'Goebbels Propaganda &amp; Broad Appeal', kt: 'KT 2.3', leftCue: 'KPD Fear &amp; &ldquo;Work and Bread&rdquo;', rightCue: 'Mittelstand, Farmers &amp; Youth' },
      { date: '1932', title: 'Presidential &amp; Reichstag Elections', kt: 'KT 2.4', leftCue: 'July Peak: 230 Nazi Seats', rightCue: 'Nov Drop to 196 Seats' },
      { date: 'JAN 1933', title: 'Backstairs Plot: Hitler Chancellor', kt: 'KT 2.4', leftCue: 'Papen vs Schleicher Rivalry', rightCue: 'Hindenburg Appoints Hitler' },
    ],
  },
  KT3: {
    part1Range: '1933–AUG 1934',
    part1Heading: 'Destroying Democracy, Purging the SA &amp; The Police State',
    part1Cue: 'Legal &amp; Terror Mechanisms to the left &bull; Political &amp; Social Control to the right',
    part1Continue: 'Continues to Churches, Propaganda &amp; Youth Opposition (Page 3) &rarr;',
    spineLeft: [
      { date: 'FEB 1933', title: 'Reichstag Fire &amp; Emergency Decree', kt: 'KT 3.1', leftCue: 'Van der Lubbe Arson Arrest', rightCue: 'Civil Rights Ended &amp; KPD Ban' },
      { date: 'MAR–JUL 1933', title: 'Enabling Act &amp; Gleichschaltung', kt: 'KT 3.1', leftCue: 'Rule by Decree (4 Years)', rightCue: 'Unions &amp; Rival Parties Banned' },
      { date: 'JUN–AUG 1934', title: 'Night of Long Knives &amp; Army Oath', kt: 'KT 3.1', leftCue: 'R&ouml;hm &amp; SA Leaders Purged', rightCue: 'Hindenburg Dies: F&uuml;hrer Oath' },
      { date: '1933–39', title: 'SS, Gestapo, Camps &amp; Nazi Courts', kt: 'KT 3.2', leftCue: 'Himmler, Heydrich &amp; Dachau', rightCue: 'Informers &amp; People&rsquo;s Court' },
    ],
    part2Range: '1933–1939',
    part2Heading: 'Church Policy, Goebbels Propaganda &amp; Youth Opposition',
    part2Cue: 'Censorship &amp; Indoctrination to the left &bull; Conformity &amp; Dissent to the right',
    spineRight: [
      { date: '1933–39', title: 'Concordat, Reich &amp; Confessing Church', kt: 'KT 3.2–3.4', leftCue: '1933 Vatican Pact &amp; M&uuml;ller', rightCue: 'Niem&ouml;ller &amp; Papal Encyclical' },
      { date: '1933–39', title: 'Censorship, Radio &amp; 1936 Olympics', kt: 'KT 3.3', leftCue: 'Volksempf&auml;nger &amp; Press Law', rightCue: 'Nuremberg Rallies &amp; Showcase' },
      { date: '1933–39', title: 'Nazi Control of Culture &amp; The Arts', kt: 'KT 3.3', leftCue: 'Reich Chamber &amp; Book Fires', rightCue: '&ldquo;Degenerate Art&rdquo; vs Speer' },
      { date: '1933–39', title: 'Conformity &amp; Youth Opposition', kt: 'KT 3.4', leftCue: 'Fear &amp; SPD Underground', rightCue: 'Edelweiss Pirates &amp; Swing Youth' },
    ],
  },
  KT4: {
    part1Range: '1933–1939',
    part1Heading: 'Women, Youth Indoctrination, Schools &amp; Falling Unemployment',
    part1Cue: 'Nazi Policies &amp; Organisations to the left &bull; Social &amp; Economic Impacts to the right',
    part1Continue: 'Continues to Worker Living Standards &amp; Racial Persecution (Page 3) &rarr;',
    spineLeft: [
      { date: '1933–39', title: 'Nazi Policies Towards Women', kt: 'KT 4.1', leftCue: 'Marriage Loans &amp; Medals', rightCue: 'Lebensborn &amp; 1937 Labour Turn' },
      { date: '1933–39', title: 'Hitler Youth (HJ) &amp; Girls&rsquo; BDM', kt: 'KT 4.2', leftCue: 'Schirach &amp; Military Drill', rightCue: 'Domestic Duty &amp; 1939 Law' },
      { date: '1933–39', title: 'Nazified Schools &amp; Curriculum', kt: 'KT 4.2', leftCue: 'Teachers&rsquo; League (NSLB)', rightCue: 'Eugenics, PE &amp; Elite Napolas' },
      { date: '1933–39', title: 'RAD, Autobahns &amp; Rearmament', kt: 'KT 4.3', leftCue: 'Public Works &amp; Conscription', rightCue: '&ldquo;Invisible Unemployment&rdquo;' },
    ],
    part2Range: '1933–1939',
    part2Heading: 'Worker Living Standards &amp; Escalating Racial Persecution',
    part2Cue: 'Labour &amp; Racial Laws to the left &bull; Living Standards &amp; Terror to the right',
    spineRight: [
      { date: '1933–39', title: 'DAF, Strength Through Joy &amp; Wages', kt: 'KT 4.3', leftCue: 'Unions Banned &amp; Longer Hours', rightCue: 'KdF Leisure &amp; VW Car Scheme' },
      { date: '1933', title: 'Shop Boycott &amp; Forced Sterilisation', kt: 'KT 4.4', leftCue: 'April 1933 Boycott &amp; Purges', rightCue: '1933 Sterilisation Law' },
      { date: '1933–35', title: 'Minorities &amp; Nuremberg Race Laws', kt: 'KT 4.4', leftCue: 'Roma, Gay Men &amp; Disabled', rightCue: 'Citizenship &amp; Marriage Ban' },
      { date: 'NOV 1938', title: 'Kristallnacht Pogrom &amp; Expulsion', kt: 'KT 4.4', leftCue: 'Synagogues &amp; 30k Arrested', rightCue: '1bn Mark Fine &amp; Emigration' },
    ],
  },
};

function renderTimelineSpread(ktId, ktNum, footers, totalPages = 12) {
  const spineCfg = WEIMAR_SPINE_CANVAS[ktId];
  const isV3 = true;
  const cueFs = isV3 ? '8.0pt' : '6.7pt';
  const pillFs = isV3 ? '8.8pt' : '8.1pt';
  const dateFs = isV3 ? '7.6pt' : '6.9pt';
  const ktFs = isV3 ? '7.2pt' : '6.6pt';
  const instrFs = isV3 ? '8.4pt' : '7.2pt';
  const h2Fs = isV3 ? '12.6pt' : '11.4pt';
  const footCueFs = isV3 ? '7.7pt' : '6.7pt';

  const renderPart = (pageNum, isFirst) => {
    const parity = pageNum % 2 === 0 ? 'verso-page' : 'recto-page';
    const nodes = isFirst ? spineCfg.spineLeft : spineCfg.spineRight;
    const range = isFirst ? spineCfg.part1Range : spineCfg.part2Range;
    const heading = isFirst ? spineCfg.part1Heading : spineCfg.part2Heading;
    const cue = isFirst ? spineCfg.part1Cue : spineCfg.part2Cue;

    const nodesHtml = nodes
      .map(
        (n) => `
        <div style="position: relative; z-index: 2; flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; min-height: 0; padding: 6px 0;">
          <div style="display: flex; align-items: center; justify-content: center; gap: 8px; width: 100%;">
            <div style="flex: 1; text-align: right; font-family: 'Inter', sans-serif; font-size: ${cueFs}; font-weight: 800; color: #000000; text-transform: uppercase; line-height: 1.2;">
              &#9666; ${n.leftCue}
            </div>
            <div style="background: #000000; color: #ffffff; padding: ${isV3 ? '5.5px 13px' : '4.5px 12px'}; border-radius: 20px; font-family: 'Inter', sans-serif; font-size: ${pillFs}; font-weight: 900; text-align: center; white-space: nowrap; display: inline-flex; align-items: center; gap: 6px; box-shadow: 0 0 0 5px #ffffff; border: 1.5px solid #000000; flex-shrink: 0;">
              <span style="background: #ffffff; color: #000000; padding: 1.5px 6.5px; border-radius: 10px; font-size: ${dateFs}; font-weight: 900;">${n.date}</span>
              <span>${n.title}</span>
              <span style="font-size: ${ktFs}; font-weight: 700; color: #ffffff;">(${n.kt})</span>
            </div>
            <div style="flex: 1; text-align: left; font-family: 'Inter', sans-serif; font-size: ${cueFs}; font-weight: 800; color: #000000; text-transform: uppercase; line-height: 1.2;">
              ${n.rightCue} &#9656;
            </div>
          </div>
        </div>`,
      )
      .join('\n');

    return `
  <div class="page page-container ${parity} interior-monochrome" id="page-${pageNum}">
    <div class="page-body-full" style="position: relative; display: flex; flex-direction: column; height: 100%;">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 3.5px; margin-bottom: 4px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2.5px;">
          <span style="font-family: 'Inter', sans-serif; font-size: ${isV3 ? '8.4pt' : '8.0pt'}; font-weight: 900; letter-spacing: 0.45px; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1.5px 7px; border-radius: 2px;">
            REVISION TIMELINE &bull; ${range}
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: ${isV3 ? '8.2pt' : '7.9pt'}; font-weight: 800; text-transform: uppercase; color: #000000;">
            KEY TOPIC ${ktNum} &bull; SPECIFICATION SPINE (PART ${isFirst ? '1' : '2'})
          </span>
        </div>
        <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: ${h2Fs}; color: #000000; margin: 1px 0 3px 0; font-weight: 900; line-height: 1.15;">
          ${heading}
        </h2>
        <div style="border: 1.2px solid #000000; border-radius: 2.5px; background: #ffffff; padding: 3px 8px; font-family: 'Inter', sans-serif; font-size: ${instrFs}; color: #000000; line-height: 1.26;">
          <strong>CONSOLIDATION MIND-MAP CANVAS:</strong> Use your lesson notes to grow key-term and consequence branches off each milestone (${cue}).
        </div>
      </div>

      <div style="position: relative; flex: 1; display: flex; flex-direction: column; justify-content: space-between; min-height: 0; margin: 4px 0 2px 0;">
        <div style="position: absolute; left: 50%; top: 15px; bottom: 15px; width: 2.5px; background: #000000; transform: translateX(-50%); z-index: 1;"></div>
        ${nodesHtml}
      </div>

      <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px dashed #000000; padding-top: 2.5px; font-family: 'Inter', sans-serif; font-size: ${footCueFs}; font-weight: 800; color: #000000; flex-shrink: 0; margin-bottom: 1.5px;">
        <span>&#9666; Causes, decrees &amp; triggers left</span>
        <span>${isFirst ? spineCfg.part1Continue : `Key Topic ${ktNum} Specification Spine Complete &rarr;`}</span>
      </div>

      ${renderClassicFooter(pageNum, footers[pageNum - 1], totalPages)}
    </div>
  </div>`;
  };

  return renderPart(2, true) + renderPart(3, false);
}

// ============================================================================
// PAGES 4–15: 3-PAGE ENQUIRY MODULES (OPEN EXERCISE-BOOK SPINE + Q2 + Q1)
// ============================================================================
function renderEnquirySpinePage(cfg, lessonData, ktNum, pageNum, footerText, isV3ExamLab = false, totalPages = 20) {
  const parity = pageNum % 2 === 0 ? 'verso-page' : 'recto-page';
  const lessonId = cfg.id;
  const lessonUrl = `${HUB_BASE}/?view=lessons&unit=weimar_nazi_germany&lesson=${lessonId}`;
  const isWorkedPage4 = ktNum === 1 && pageNum === 4;
  const isThematic = (lessonData.spine_mode || cfg.spineMode) === 'thematic';
  const rawStages = lessonData.workbook_stages || cfg.stages || [];
  const startPage = pageNum;
  const endPage = isV3ExamLab ? pageNum + 1 : pageNum + 2;
  const idxInKt = (cfg.lessonNum || 1) - 1;
  const textbookPages = `pp. ${4 + idxInKt * 2}–${5 + idxInKt * 2}`;
  const subTitle = (lessonData.title || cfg.title || '')
    .replace(/^(?:KT|Key Topic)\s*\d+(?:\.\d+)?\s*:?\s*/i, '')
    .trim();

  const marginMm = isV3ExamLab ? 26 : 16;
  const h2Fs = isV3ExamLab ? '13.4pt' : '12.2pt';
  const badgeFs = isV3ExamLab ? '8.0pt' : '7.0pt';
  const metaFs = isV3ExamLab ? '7.8pt' : '6.8pt';
  const subFs = isV3ExamLab ? '8.6pt' : '7.5pt';
  const nqHdrFs = isV3ExamLab ? '7.8pt' : '6.7pt';
  const nqNumFs = isV3ExamLab ? '8.7pt' : '7.4pt';
  const nqDateFs = isV3ExamLab ? '8.2pt' : '7.1pt';
  const nqTextFs = isV3ExamLab ? '9.0pt' : '7.8pt';
  const vocabFs = isV3ExamLab ? '8.6pt' : '7.8pt';
  const vocabCols = isV3ExamLab ? 3 : 4;

  const roadmapRowsHtml = rawStages
    .map((st, sIdx) => {
      const stepNum = st.step || sIdx + 1;
      const stageDate = isThematic
        ? st.theme || st.date || st.dates || ''
        : st.date || st.dates || st.theme || '';
      const qText = (st.questionHeading || st.question || st.heading || '').replace(/^\[[\d\.]+\]\s*/, '').trim();
      return `
            <div style="display: flex; align-items: baseline; gap: ${isV3ExamLab ? '7px' : '6px'}; font-family: 'Inter', sans-serif; font-size: ${nqTextFs}; line-height: ${isV3ExamLab ? '1.26' : '1.24'}; border-bottom: ${sIdx < rawStages.length - 1 ? '0.65px dotted #71717a' : 'none'}; padding-bottom: ${sIdx < rawStages.length - 1 ? (isV3ExamLab ? '2.5px' : '1.8px') : '0'};">
              <span style="font-weight: 900; font-size: ${nqNumFs}; min-width: ${isV3ExamLab ? '22px' : '18px'}; color: #000000;">Q${stepNum}.</span>
              <span style="font-weight: 800; font-size: ${nqDateFs}; min-width: ${isV3ExamLab ? '76px' : '66px'}; color: #000000; white-space: nowrap;">${esc(stageDate)}</span>
              <span style="font-weight: 700; color: #000000; flex: 1;">${esc(qText)}</span>
            </div>`;
    })
    .join('\n');

  const workedAttr = isWorkedPage4
    ? `data-worked-cue="Q1 &bull; 1918" data-worked-margin="${marginMm}" data-worked-note="[MODELLED Q1 NOTE] Blockade &rarr; Turnip Winter (750k+ dead) &rarr; Kiel mutiny (3 Nov) forced surrender"`
    : '';

  const vocabTerms = getShuffledVocab10(cfg);
  const vocabItemsHtml = vocabTerms
    .map(
      (term) => `
        <div style="display: flex; align-items: center; gap: 5px; font-family: 'Inter', sans-serif; font-size: ${vocabFs}; font-weight: 700; color: #000000; line-height: 1.24;">
          <span style="display: inline-block; width: ${isV3ExamLab ? '11px' : '10px'}; height: ${isV3ExamLab ? '11px' : '10px'}; border: 1.25px solid #000000; border-radius: 1.2px; flex-shrink: 0; background: #ffffff;"></span>
          <span>${esc(term)}</span>
        </div>`,
    )
    .join('\n');

  return `
  <div class="page page-container ${parity} interior-monochrome" id="page-${pageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; border-bottom: 2px solid #000000; padding-bottom: 3px; margin-bottom: 4px; flex-shrink: 0;">
        <div style="flex: 1; min-width: 0;">
          <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 2.5px; flex-wrap: wrap;">
            <span style="font-family: 'Inter', sans-serif; font-size: ${badgeFs}; font-weight: 900; letter-spacing: 0.45px; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1.5px 6.5px; border-radius: 2px;">
              KT ${ktNum}.${cfg.lessonNum} &bull; Start Here
            </span>
            <span style="font-family: 'Inter', sans-serif; font-size: ${metaFs}; font-weight: 800; text-transform: uppercase; color: #000000;">
              Edexcel GCSE (1HI0/31) &bull; Paper 3 &bull; pp. ${startPage}&ndash;${endPage} &bull; Textbook ${textbookPages}
            </span>
          </div>
          <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: ${h2Fs}; color: #000000; margin: 0 0 2.5px 0; font-weight: 900; line-height: 1.15;">
            ${esc(lessonData.enquiry || lessonData.enquiry_question || cfg.enquiryQuestion)}
          </h2>
          <div style="font-family: 'Inter', sans-serif; font-size: ${subFs}; font-weight: 600; color: #000000; line-height: 1.18;">
            ${esc(subTitle)}
          </div>
        </div>
        <div style="flex-shrink: 0;">
          ${renderVersoLessonQr({
            unitId: 'weimar_nazi_germany',
            lessonId,
            hubUrl: lessonUrl,
            label: 'Audio &bull; Quiz',
            sizeMm: isV3ExamLab ? 14.0 : 13.0,
          })}
        </div>
      </div>

      <div style="border: 1.4px solid #000000; border-radius: 3px; margin-bottom: 4px; background: #ffffff; overflow: hidden; flex-shrink: 0;">
        <div style="background: #000000; color: #ffffff; padding: 3px 8px; display: flex; justify-content: space-between; align-items: center; font-family: 'Inter', sans-serif; font-size: ${nqHdrFs}; font-weight: 900; text-transform: uppercase; letter-spacing: 0.35px;">
          <span>Narrative Questions 1&ndash;5</span>
          <span style="color: #ffffff;">Jot Q1&ndash;Q5 &amp; Dates in Margin &bull; Write Notes Below</span>
        </div>
        <div style="padding: ${isV3ExamLab ? '4.5px 8px' : '3.5px 7px'}; display: flex; flex-direction: column; gap: ${isV3ExamLab ? '2.5px' : '2px'};">
          ${roadmapRowsHtml}
        </div>
      </div>

      <div style="flex: 1; min-height: 0; background: #ffffff; display: flex; flex-direction: column; overflow: hidden; margin-bottom: 4px; position: relative;">
        <div style="position: absolute; top: 0; bottom: 0; left: ${marginMm}mm; width: 1.25px; background: #000000; pointer-events: none; z-index: 2;"></div>
        <div data-auto-lines data-line-height="8.5" ${workedAttr} style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
      </div>

      <div style="border: 1.3px solid #000000; border-radius: 2.5px; background: #ffffff; overflow: hidden; flex-shrink: 0; margin-bottom: 2px;">
        <div style="background: #000000; color: #ffffff; padding: 2.5px 8px; font-family: 'Inter', sans-serif; font-size: ${isV3ExamLab ? '7.8pt' : '6.8pt'}; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px; display: flex; justify-content: space-between;">
          <span>Key Specification Terms &bull; Tick Each Term Used in Your Notes</span>
          <span>10 Core Terms</span>
        </div>
        <div style="padding: ${isV3ExamLab ? '5px 8px' : '4px 7px'}; display: grid; grid-template-columns: repeat(${vocabCols}, 1fr); gap: ${isV3ExamLab ? '4px 10px' : '3px 8px'};">
          ${vocabItemsHtml}
        </div>
      </div>

      ${renderClassicFooter(pageNum, footerText, totalPages)}
    </div>
  </div>`;
}

function renderModulePage2(cfg, ktNum, idxInKt, spinePageNum, pageNum, footerText) {
  const parity = pageNum % 2 === 0 ? 'verso-page' : 'recto-page';

  return `
  <div class="page page-container ${parity} interior-monochrome" id="page-${pageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 3.5px; gap: 6px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px;">
            KT ${ktNum}.${cfg.lessonNum} &bull; Paper 3 Section A (1HI0/31)
          </span>
          <div style="display: flex; align-items: center; gap: 6px;">
            <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 800; text-transform: uppercase;">For Edexcel GCSE (9&ndash;1) &bull; 12m &bull; 15 mins</span>
          </div>
        </div>

        <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 1.5px; gap: 8px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; text-transform: uppercase; color: #000000;">
            Question 2 &bull; Explain Why (Causation &bull; 15 mins)
          </strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; color: #000000; white-space: nowrap;">
            Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 12
          </span>
        </div>

        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.2pt; font-weight: 800; color: #000000; line-height: 1.18; margin-bottom: 3px;">
          ${formatMarksNowrap(esc(cleanStem(cfg.examStem)) + ' [12 marks]')}
        </div>

        <div style="background: #f4f4f5; border: 1px solid #000000; border-left: 3px solid #000000; padding: 2.5px 7px; margin-bottom: 3px; font-family: 'Inter', sans-serif; font-size: 6.8pt; line-height: 1.2; color: #000000;">
          <strong>You may use the following in your answer:</strong> &bull; ${esc(cfg.stimulus[0])} &nbsp;&bull;&nbsp; ${esc(cfg.stimulus[1])} &mdash; <em>You must also use information of your own.</em>
        </div>

        <div style="border-top: 0.8px solid #999999; border-bottom: 0.8px solid #999999; padding: 2px 0; margin-bottom: 2px; font-family: 'Inter', sans-serif; font-size: 6.45pt; line-height: 1.22; color: #000000;">
          <strong>Bridge From Page ${spinePageNum}:</strong> Pick 3 causal factors with exact dates and names. &bull; <strong>Mini-Judgement Link:</strong> <em>Consequently... &bull; Therefore, this explains why...</em>
        </div>

        <div style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-style: italic; color: #222222; margin-bottom: 1px; display: flex; justify-content: space-between;">
          <span>Write your response below:</span>
          <span style="font-size: 6.5pt;">(Continues on Page ${pageNum + 1})</span>
        </div>
      </div>

      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; margin: 1px 0 3px 0;"></div>

      ${renderClassicFooter(pageNum, footerText, 20)}
    </div>
  </div>`;
}

// ============================================================================
// GCSE v3 EXAM-LAB RIGHT RECTO PAGES (KT1 PILOT: PAGES 5, 7, 9, 11)
// Top ~30% Step 1 (Paper 3 Skill Scaffold + Source/Visual + Live QR)
// Bottom ~70% Step 2 (Borderless 8.5mm Ruled Writing Lines + Exact Tariff)
function renderModulePage3(cfg, ktNum, pageNum, footerText) {
  const parity = pageNum % 2 === 0 ? 'verso-page' : 'recto-page';
  const fm = cfg.fourMark || {};
  const srcMatch = String(fm.stem || '').match(/Source\s+([A-D])/i);
  const srcLetter = srcMatch ? srcMatch[1].toUpperCase() : 'A';
  const q1Lines = Array.from({ length: 4 }, () => `<div class="task-line"></div>`).join('');

  return `
  <div class="page page-container ${parity} interior-monochrome" id="page-${pageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 2px; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px;">
          KT ${ktNum}.${cfg.lessonNum} &bull; Question 2 Continued
        </span>
        <span style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 800; text-transform: uppercase;">
          Complete 3 Linked Paragraphs &amp; Verdict
        </span>
      </div>

      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; margin: 1px 0 6px 0;"></div>

      <div style="flex-shrink: 0; border-top: 2px solid #000000; padding-top: 5px; margin-bottom: 2px;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 2px; gap: 8px;">
          <div style="display: flex; align-items: center; gap: 6px;">
            <span style="background: #000000; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; padding: 1px 6px; border-radius: 2px; text-transform: uppercase; letter-spacing: 0.4px;">
              Question 1 &bull; Source Inference (4 Marks &bull; 5 Mins)
            </span>
          </div>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; color: #000000; white-space: nowrap;">
            Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 4
          </span>
        </div>

        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.8pt; font-weight: 800; color: #000000; line-height: 1.18; margin-bottom: 3px;">
          ${formatMarksNowrap(esc(cleanStem(fm.stem)) + ' [4 marks]')}
        </div>

        <div style="border: 1.2px solid #000000; border-left: 3.5px solid #000000; border-radius: 3px; padding: 4px 7px; background: #ffffff; margin-bottom: 3px;">
          <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 1.5px; border-bottom: 0.8px solid #cbd5e1; padding-bottom: 1.5px;">
            <strong style="font-family: 'Inter', sans-serif; font-size: 6.9pt; text-transform: uppercase; letter-spacing: 0.4px; color: #000000;">SOURCE ${srcLetter}</strong>
            <span style="font-family: 'Inter', sans-serif; font-size: 6.4pt; font-style: italic; color: #1e293b;">${fm.provenance || ''}</span>
          </div>
          <div style="font-family: 'Georgia', serif; font-size: 7.4pt; font-style: italic; line-height: 1.25; color: #000000;">
            ${fm.sourceExcerpt || ''}
          </div>
        </div>

        <div style="border-top: 0.8px solid #999999; border-bottom: 0.8px solid #999999; padding: 1.5px 0; font-family: 'Inter', sans-serif; font-size: 6.4pt; color: #000000; margin-bottom: 1px;">
          <strong>2&times; (Inference + Supporting Detail):</strong> <em>What I can infer (1): ... Details in the source that tell me this: ... &bull; What I can infer (2): ... Details in the source: ...</em>
        </div>

        <div>
          ${q1Lines}
        </div>
      </div>

      ${renderClassicFooter(pageNum, footerText, 20)}
    </div>
  </div>`;
}

// ============================================================================
// GCSE v3 12-PAGE SKILLS-FIRST RIGHT RECTO PAGES (KT1–KT4: PAGES 5, 7, 9, 11)
// 4 Reusable Templates with 0% Source Overlap vs Assessment Pack
// ============================================================================
const V3_LAB_CONFIGS = {
  // --- Q1 SOURCE INFERENCE LABS (PAGE 5) ---
  lesson_1_1: {
    template: 'q1_source_lab',
    imgRel: '/images/weimar_spartacist_barricades_rolls_1919.jpg',
    imgAlt: 'Armed workers and soldiers behind newsprint barricades in Berlin, winter 1918–1919',
    imgCaption: 'Source A: Armed Workers &amp; Soldiers in Berlin, Winter 1918&ndash;19 (Bundesarchiv)',
    imgMaxH: '50mm',
    colW: '66mm',
    tourId: 'wng_l01_src',
    notes: [
      ['1', 'Barricades &amp; Weapons', 'What do the rifles and newsprint rolls show about order in Berlin?'],
      ['2', 'Mix of Figures', 'Look at uniforms beside civilian coats. What does this suggest?'],
      ['3', 'Street Atmosphere', 'How does the scene show the fragility of the new Republic?'],
      ['4', 'Exact Visual Detail', 'Note two concrete details you can cite directly (no outside facts).'],
    ],
  },
  lesson_2_1: {
    template: 'q1_source_lab',
    imgRel: '/images/hitler_munich_1920s.jpg',
    imgAlt: 'Adolf Hitler seated with NSDAP followers and uniformed SA men in a Munich beer hall, 1923',
    imgCaption: 'Source A: Hitler with NSDAP Followers &amp; SA Men, Munich Beer Hall (1923)',
    imgMaxH: '48mm',
    colW: '70mm',
    tourId: 'wng_l05_src',
    notes: [
      ['1', 'Uniforms &amp; Medals', 'What do the caps, war medals, and armband show about members?'],
      ['2', 'Setting &amp; Mood', 'Notice the beer mugs and checked cloth. What does this suggest?'],
      ['3', 'Central Figure', 'How are men positioned around Hitler? What does that imply?'],
      ['4', 'Exact Visual Detail', 'Note two concrete details you can cite directly (no outside facts).'],
    ],
  },
  lesson_3_1: {
    template: 'q1_source_lab',
    imgRel: '/images/kroll_opera_enabling_act_1933.jpg',
    imgAlt: 'Enabling Act session inside the Kroll Opera House, Berlin, 23 March 1933',
    imgCaption: 'Source A: Enabling Act Session, Kroll Opera House, Berlin (23 March 1933)',
    imgMaxH: '48mm',
    colW: '70mm',
    tourId: 'wng_l09_src',
    notes: [
      ['1', 'Back-Wall Banner', 'What does the giant swastika banner behind the podium show?'],
      ['2', 'Speaker &amp; Deputies', 'Compare Hitler at the lectern with the packed seated rows.'],
      ['3', 'Uniformed Presence', 'Who sits and stands along the raised platform and sides?'],
      ['4', 'Exact Visual Detail', 'Note two concrete details you can cite directly (no outside facts).'],
    ],
  },
  lesson_4_1: {
    template: 'q1_source_lab',
    imgRel: '/images/weimar_nazi_germany/kt4/wng_kt4_l13_cameo_mutter_und_kind_1934.jpg',
    imgAlt: 'Official 1934 NSV welfare poster depicting a smiling mother beside a boy waving swastika flags',
    imgCaption: 'Source A: NSV Poster &lsquo;Mutter und Kind&rsquo;, Werner Beucke (1934)',
    imgMaxH: '50mm',
    colW: '56mm',
    tourId: 'wng_l13_cameo',
    notes: [
      ['1', 'Mother&rsquo;s Pose', 'How is the woman portrayed beside her child? What role is praised?'],
      ['2', 'Child &amp; Flags', 'Look at the boy&rsquo;s expression and flags. What does this suggest?'],
      ['3', 'Poster Slogan', 'Note &ldquo;Germany must grow stronger&rdquo; &amp; &ldquo;Donate for Mother &amp; Child&rdquo;.'],
      ['4', 'Exact Visual Detail', 'Note two concrete details you can cite directly (no outside facts).'],
    ],
  },

  // --- Q2 EXPLAIN WHY (12m) LABS (PAGE 7) ---
  lesson_1_2: { template: 'q2_explain_why', notesPage: 6, eqIdx: 2 },
  lesson_2_2: { template: 'q2_explain_why', notesPage: 6, eqIdx: 2 },
  lesson_3_2: { template: 'q2_explain_why', notesPage: 6, eqIdx: 2 },
  lesson_4_2: { template: 'q2_explain_why', notesPage: 6, eqIdx: 2 },

  // --- Q3(a) SINGLE-SOURCE UTILITY LABS (PAGE 9, 0% OVERLAP WITH ASSESSMENT PACK) ---
  lesson_1_3: {
    template: 'q3a_utility_lab',
    badgeRight: 'Recovery, 1924&ndash;1929',
    scopeCue: 'Audio Tour under Source B covers this bond only',
    imgRel: '/images/weimar_dawes_bond_1924.jpg',
    imgAlt: 'German External Loan 1924 $1,000 7% Gold Bond Certificate',
    imgCaption: 'Source B: $1,000 7% Dawes Plan Gold Bond, New York (Oct 1924)',
    imgMaxH: '52mm',
    colW: '56mm',
    tourId: 'wng_l03_src',
    srcBNotes: [
      ['1', 'Content &bull; What It Shows', 'What does this bond prove about US financial backing in 1924?'],
      ['2', 'Provenance &bull; Nature &amp; Origin', 'Why does a J.P. Morgan legal bond carry strong weight?'],
      ['3', 'Context &bull; Check p. 8 Notes', 'Which 1924&ndash;29 recovery facts support or qualify this bond?'],
      ['4', 'Limits &bull; What It Hides', 'What vulnerability is invisible on a Wall Street certificate?'],
    ],
    srcCId: 'weimar_l3_source_c',
    srcCTitle: 'Step 2 &bull; Source C: Stresemann&rsquo;s Confidential Letter (7 September 1925)',
    srcCExcerptMode: 'stresemann',
    srcCTableHeaders: ['Content &bull; Key Claim', 'Provenance &bull; Private Letter (NOP)', 'Context &bull; Locarno &amp; League'],
    step3Topic: 'Weimar&rsquo;s recovery (1924&ndash;1929)',
  },
  lesson_2_3: {
    template: 'q3a_utility_lab',
    badgeRight: 'Great Depression, 1929&ndash;1932',
    scopeCue: 'Audio Tour under Source B covers this poster only',
    imgRel: '/images/nazi_poster_our_last_hope.jpg',
    imgAlt: 'NSDAP 1932 election poster reading Unsere letzte Hoffnung: HITLER',
    imgCaption: 'Source B: Mj&ouml;lnir, &lsquo;Unsere letzte Hoffnung: HITLER&rsquo; Poster (1932)',
    imgMaxH: '51mm',
    colW: '52mm',
    tourId: 'wng_l07_src',
    srcBNotes: [
      ['1', 'Content &bull; What It Shows', 'Which groups and emotions does this poster target?'],
      ['2', 'Provenance &bull; Nature &amp; Purpose', 'Why is a 1932 election poster useful despite being propaganda?'],
      ['3', 'Context &bull; Check p. 8 Notes', 'Link to 6m unemployed, &ldquo;Work and Bread&rdquo;, and July 1932 votes.'],
      ['4', 'Limits &bull; What It Hides', 'What cannot a campaign poster prove about real voter motives?'],
    ],
    srcCId: 'weimar_l7_source_crash_effects',
    srcCTitle: 'Step 2 &bull; Source C: Berlin Police President Report (November 1930)',
    srcCMaxChars: 440,
    srcCTableHeaders: ['Content &bull; Key Fact', 'Provenance &bull; Police Report (NOP)', 'Context &bull; Crash &amp; Slump'],
    step3Topic: 'the growth of Nazi support (1929&ndash;1932)',
  },
  lesson_3_3: {
    template: 'q3a_utility_lab',
    badgeRight: 'Propaganda &amp; Censorship, 1933&ndash;1939',
    scopeCue: 'Audio Tour under Source B covers this photo only',
    imgRel: '/images/weimar_nazi_germany/kt3/wng_l11_cameo_book_burning_opernplatz_1933.jpg',
    imgAlt: 'SA stormtroopers and students marching past burning books on Berlin Opernplatz, 10 May 1933',
    imgCaption: 'Source B: Opernplatz Book Burning, Berlin (10 May 1933)',
    imgMaxH: '49mm',
    colW: '68mm',
    tourId: 'wng_l11_cameo',
    srcBNotes: [
      ['1', 'Content &bull; What It Shows', 'What does the public bonfire and uniform march show about censorship?'],
      ['2', 'Provenance &bull; Nature &amp; Origin', 'Why is a 1933 Berlin press photo useful for staging and spectacle?'],
      ['3', 'Context &bull; Check p. 8 Notes', 'Link to Goebbels, Reich Chamber of Culture, and banned authors.'],
      ['4', 'Limits &bull; What It Hides', 'What private reactions does a crowd photograph leave out?'],
    ],
    srcCId: 'weimar_l11_source_c',
    srcCTitle: 'Step 2 &bull; Source C: William L. Shirer, Berlin Diary (September 1934)',
    srcCExcerptText: 'He is restoring pageantry and colour and mystical excitement to a people whose lives have been drab and gray since the defeat of 1918. When he entered the stadium, a sea of arms went up and a roar of &ldquo;Heil!&rdquo; shook the earth. [&hellip;] The vast night assemblies under the giant searchlights&mdash;Speer&rsquo;s &ldquo;cathedral of light&rdquo;&mdash;produce an optical and acoustic hypnosis that overwhelms individual critical thought.',
    srcCTableHeaders: ['Content &bull; Key Claim', 'Provenance &bull; US Diary (NOP)', 'Context &bull; Rallies &amp; Hitler Myth'],
    step3Topic: 'how Nazi propaganda shaped attitudes (1933&ndash;1939)',
  },
  lesson_4_3: {
    template: 'q3a_utility_lab',
    badgeRight: 'Workers &amp; Living Standards, 1933&ndash;1939',
    scopeCue: 'Audio Tour under Source B covers this photo only',
    imgRel: '/images/upgraded/gcse-p3/weimar_l15_banner_kdf_ship_passengers_1934.jpg',
    imgAlt: 'Holidaymakers and brass orchestra aboard a Strength Through Joy cruise ship, c. 1934',
    imgCaption: 'Source B: &lsquo;Strength Through Joy&rsquo; (KdF) Cruise Ship Deck (c. 1934)',
    imgMaxH: '48mm',
    colW: '68mm',
    tourId: 'wng_l15_banner',
    srcBNotes: [
      ['1', 'Content &bull; What It Shows', 'What leisure image does this cruise deck orchestra promote?'],
      ['2', 'Provenance &bull; Nature &amp; Purpose', 'Why might a 1934 press photo highlight smart crowds and music?'],
      ['3', 'Context &bull; Check p. 8 Notes', 'Link to KdF schemes, Beauty of Labour, and who actually sailed.'],
      ['4', 'Limits &bull; What It Hides', 'Notice officials at the rail. What everyday limits are hidden?'],
    ],
    srcCId: 'weimar_l15_source_a',
    srcCTitle: 'Step 2 &bull; Source C: Robert Ley Proclamation on Trade Unions (2 May 1933)',
    srcCExcerptText: 'German workers! Your institutions are sacred and inviolable to us National Socialists. [&hellip;] But we must tear down the barriers of class struggle, the Marxist party hatred, and the corrupt trade union bosses who have divided the German nation. In their place arises the German Labour Front (DAF)&mdash;a united community of all productive Germans, [&hellip;] united in iron loyalty to the F&uuml;hrer!',
    srcCTableHeaders: ['Content &bull; Key Claim', 'Provenance &bull; May 1933 Decree (NOP)', 'Context &bull; DAF &amp; Lost Rights'],
    step3Topic: 'the experiences of German workers (1933&ndash;1939)',
  },

  // --- INTERPRETATIONS LABS (PAGE 11 — ROTATING Q3b, Q3c, Q3d MICRO-LAB) ---
  lesson_1_4: {
    template: 'interp_lab',
    mode: 'q3b',
    enquiryHeading: 'Enquiry Focus: Differing Views on the Position of Women in Weimar Germany, 1924&ndash;1929',
    eqIdx: 4,
    notesPage: 10,
  },
  lesson_2_4: {
    template: 'interp_lab',
    mode: 'q3c',
    enquiryHeading: 'Enquiry Focus: Differing Views on How Hitler Became Chancellor in January 1933',
    eqIdx: 5,
    notesPage: 10,
    srcBShortLabel: 'Source B &bull; Nov 1932 Reichstag Return',
    srcBShortText: 'NSDAP: 196 seats (down from 230 in July); KPD: 100 seats; SPD: 121. Extreme right &amp; left held 296 of 584 seats, blocking any stable democratic coalition.',
    srcCShortLabel: 'Source C &bull; Franz von Papen (Jan 1933)',
    srcCShortText: '&ldquo;In my cabinet he is completely boxed in... Within two months, we will have pushed Hitler so far into a corner that he will squeak!&rdquo;',
  },
  lesson_3_4: {
    template: 'interp_lab',
    mode: 'q3d_micro',
    enquiryHeading: 'Enquiry Focus: Differing Views on Religious Opposition to the Nazi Regime, 1933&ndash;1939',
    eqIdx: 6,
    notesPage: 10,
    criteriaHint: 'What counts as &ldquo;opposition&rdquo; (spiritual independence vs political challenge)?',
  },
  lesson_4_4: {
    template: 'interp_lab',
    mode: 'q3d_micro',
    enquiryHeading: 'Enquiry Focus: Differing Views on the Significance of &lsquo;Kristallnacht&rsquo; in the Persecution of Jewish People, 1933&ndash;1939',
    eqIdx: 6,
    notesPage: 10,
    criteriaHint: 'Nov 1938 physical terror &amp; camps vs 1933&ndash;35 legal exclusion (Nuremberg Laws).',
  },
};

function renderWeimarV3ExamLabRecto(cfg, lessonData, ktNum, pageNum, footerText, imgMap, totalPages = 12) {
  const qs = (lessonData.exam_practice && lessonData.exam_practice.questions) || [];
  const lessonId = cfg.id;
  const lab = V3_LAB_CONFIGS[lessonId];
  if (!lab) throw new Error(`Missing V3_LAB_CONFIGS entry for ${lessonId}`);

  const fixedLines = (count) =>
    Array.from({ length: count }, () => '<div class="task-line wb-ruled-line" style="height: 8.5mm; flex: none;"></div>').join('');

  const headerBar = (badgeText, skillLabel, timingLabel) => `
    <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #000000; padding-bottom: 3px; margin-bottom: 6px; flex-shrink: 0;">
      <span style="font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.35px; color: #000000;">
        <span style="background: #000000; color: #ffffff; padding: 1.5px 6px; border-radius: 2px; margin-right: 6px;">${badgeText}</span>
        ${skillLabel}
      </span>
      <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; text-transform: uppercase; color: #000000; white-space: nowrap;">
        ${timingLabel}
      </span>
    </div>`;

  // ---------- TEMPLATE 1 (p. 5): Source A Visual Notes + Official Edexcel 4-Part Q1 ----------
  if (lab.template === 'q1_source_lab') {
    const qVisual = qs[0];
    const imgSrc = imgMap[lab.imgRel];
    if (!imgSrc) throw new Error(`Missing compressed image in imgMap: ${lab.imgRel}`);
    const tourUrl = `${HUB_BASE}/?unit=weimar_nazi_germany&lesson=${lessonId}&tour=${lab.tourId}`;

    const sourceNoteCard = ([num, title, prompt]) => `
      <div style="display: flex; flex-direction: column;">
        <div style="font-family: 'Inter', sans-serif; font-size: 9.0pt; font-weight: 900; color: #000000; margin-bottom: 1px;">${num}. ${title}</div>
        <div style="font-family: 'Inter', sans-serif; font-size: 8.4pt; line-height: 1.2; color: #000000; margin-bottom: 1px;">${prompt}</div>
        ${fixedLines(3)}
      </div>`;

    return `
  <div class="page page-container recto-page interior-monochrome" id="page-${pageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      ${headerBar(`KT ${ktNum}.${cfg.lessonNum} &bull; Source Lab`, 'Q1 Source Inference (AO3)', '4 Marks &bull; 5 Mins')}

      <div style="flex-shrink: 0; border-bottom: 1.8px solid #000000; padding-bottom: 6px; margin-bottom: 6px;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 5px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 8.6pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px;">
            Step 1 &bull; Study Source A &amp; Complete the Four Notes Around It
          </strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 700; color: #000000;">
            Scan under Source A for Audio Tour
          </span>
        </div>

        <div style="display: grid; grid-template-columns: 1fr ${lab.colW} 1fr; gap: 10px; align-items: stretch;">
          <div style="display: flex; flex-direction: column; justify-content: space-between; gap: 10px;">
            ${sourceNoteCard(lab.notes[0])}
            ${sourceNoteCard(lab.notes[1])}
          </div>

          <div style="display: flex; flex-direction: column; align-items: center; justify-content: flex-start; gap: 4px; background: #ffffff;">
            <img src="${imgSrc}" alt="${esc(lab.imgAlt)}" style="width: 100%; max-height: ${lab.imgMaxH}; object-fit: contain; filter: grayscale(100%) contrast(1.08); display: block; border: none;" />
            <div style="font-family: 'Inter', sans-serif; font-size: 7.9pt; font-weight: 700; line-height: 1.18; text-align: center; color: #000000;">
              ${lab.imgCaption}
            </div>
            <div style="margin-top: 2px;">
              ${renderQrBadgeV3(tourUrl, 'SOURCE A<br>AUDIO TOUR', 15.0)}
            </div>
          </div>

          <div style="display: flex; flex-direction: column; justify-content: space-between; gap: 10px;">
            ${sourceNoteCard(lab.notes[2])}
            ${sourceNoteCard(lab.notes[3])}
          </div>
        </div>
      </div>

      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px; margin-bottom: 2px; flex-shrink: 0;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 8.6pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px;">
            Step 2 &bull; Question 1: Source Inference (Edexcel Paper 3 Layout)
          </strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 8.8pt; font-weight: 900; white-space: nowrap;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
        </div>

        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.0pt; font-weight: 800; line-height: 1.24; color: #000000; margin-bottom: 3px; flex-shrink: 0;">
          ${formatMarksNowrap(esc(cleanStem(qVisual.question)) + ' [4 marks]')}
        </div>

        <div style="font-family: 'Inter', sans-serif; font-size: 8.3pt; line-height: 1.24; color: #000000; border-top: 0.9px solid #000000; border-bottom: 0.9px solid #000000; padding: 3px 0; margin-bottom: 6px; flex-shrink: 0;">
          <strong>AO3 Method:</strong> Deduce in your own words (never describe literally) and back each point with one exact visual detail. <strong>Zero own knowledge.</strong>
        </div>

        <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; gap: 5px;">
          <div style="display: flex; flex-direction: column; gap: 5px;">
            <div>
              <div style="font-family: 'Inter', sans-serif; font-size: 9.0pt; font-weight: 900; color: #000000; margin-bottom: 1px;">(i) What I can infer:</div>
              ${fixedLines(3)}
            </div>
            <div>
              <div style="font-family: 'Inter', sans-serif; font-size: 9.0pt; font-weight: 800; color: #000000; margin-bottom: 1px;">Details in the source that tell me this:</div>
              ${fixedLines(3)}
            </div>
          </div>

          <div style="border-top: 1.3px solid #000000; margin: 4px 0;"></div>

          <div style="display: flex; flex-direction: column; gap: 5px;">
            <div>
              <div style="font-family: 'Inter', sans-serif; font-size: 9.0pt; font-weight: 900; color: #000000; margin-bottom: 1px;">(ii) What I can infer:</div>
              ${fixedLines(3)}
            </div>
            <div>
              <div style="font-family: 'Inter', sans-serif; font-size: 9.0pt; font-weight: 800; color: #000000; margin-bottom: 1px;">Details in the source that tell me this:</div>
              ${fixedLines(3)}
            </div>
          </div>
        </div>
      </div>

      ${renderClassicFooter(pageNum, footerText, totalPages)}
    </div>
  </div>`;
  }

  // ---------- TEMPLATE 2 (p. 7): Authentic Paper 3 Q2 Causation Lab (Zero Decorative Images) ----------
  if (lab.template === 'q2_explain_why') {
    const q2 = qs.find((q) => q.type === '12-mark') || qs[1];
    const stimBullets = q2.stimulus || cfg.stimulus || [];
    const trainerUrl = `${HUB_BASE}/?view=exam-trainer&unit=weimar_nazi_germany&lesson=${lessonId}&eq=${lab.eqIdx}`;

    return `
  <div class="page page-container recto-page interior-monochrome" id="page-${pageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      ${headerBar(`KT ${ktNum}.${cfg.lessonNum} &bull; Exam Practice`, 'Q2 Explain Why (AO1 + AO2)', '12 Marks &bull; 18 Mins')}

      <div data-v3-step1 style="flex-shrink: 0; margin-bottom: 6px;">
        <div style="display: grid; grid-template-columns: 1fr 18mm; gap: 10px; align-items: start; margin-bottom: 8px;">
          <div>
            <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px; margin-bottom: 2px;">
              <strong style="font-family: 'Inter', sans-serif; font-size: 8.6pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px;">
                Question 2 &bull; Explain Why (Causation)
              </strong>
              <span style="font-family: 'Inter', sans-serif; font-size: 8.8pt; font-weight: 900; white-space: nowrap;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 12</span>
            </div>
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.4pt; font-weight: 800; line-height: 1.24; color: #000000; margin-bottom: 6px;">
              ${formatMarksNowrap(esc(cleanStem(q2.question)) + ' [12 marks]')}
            </div>
            <div style="border-top: 1.1px solid #000000; border-bottom: 1.1px solid #000000; border-left: 3.5px solid #000000; padding: 5px 9px; font-family: 'Inter', sans-serif; font-size: 9.1pt; line-height: 1.34; color: #000000; background: #ffffff;">
              <strong>You may use the following in your answer:</strong><br>
              &bull; ${esc(stimBullets[0] || '')} &nbsp;&nbsp;&nbsp;&bull;&nbsp;&nbsp;&nbsp; ${esc(stimBullets[1] || '')}<br>
              <em>You must also use information of your own.</em>
            </div>
          </div>

          <div style="padding-top: 2px;">
            ${renderQrBadgeV3(trainerUrl, 'EXAM<br>MODELS', 14.5)}
          </div>
        </div>

        <div style="margin-bottom: 7px;">
          <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 3px;">
            <strong style="font-family: 'Inter', sans-serif; font-size: 8.5pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px;">
              Step 1 &bull; Quick 3-Cause Plan (Zero Pre-Filled Answers)
            </strong>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 700; color: #000000;">
              Draw dates &amp; facts from Lesson Notes (p. ${lab.notesPage})
            </span>
          </div>
          <table style="width: 100%; border-collapse: collapse; table-layout: fixed; border: 1.2px solid #000000;">
            <thead>
              <tr style="border-bottom: 1.2px solid #000000; background: #ffffff;">
                <th style="font-family: 'Inter', sans-serif; font-size: 8.6pt; font-weight: 900; text-transform: uppercase; text-align: left; padding: 4px 7px; border-right: 1px solid #000000;">Cause 1 &bull; Factor</th>
                <th style="font-family: 'Inter', sans-serif; font-size: 8.6pt; font-weight: 900; text-transform: uppercase; text-align: left; padding: 4px 7px; border-right: 1px solid #000000;">Cause 2 &bull; Factor</th>
                <th style="font-family: 'Inter', sans-serif; font-size: 8.6pt; font-weight: 900; text-transform: uppercase; text-align: left; padding: 4px 7px;">Cause 3 &bull; Own Knowledge</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style="height: 26mm; border-right: 1px solid #000000; padding: 4px 7px; vertical-align: top;">&nbsp;</td>
                <td style="height: 26mm; border-right: 1px solid #000000; padding: 4px 7px; vertical-align: top;">&nbsp;</td>
                <td style="height: 26mm; padding: 4px 7px; vertical-align: top;">&nbsp;</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div style="border-top: 1.6px solid #000000; padding-top: 5px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 8.5pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px;">
            Step 2 &bull; Written Response
          </strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 8.2pt; color: #000000; margin-left: 6px;">
            Write 3 linked causal paragraphs tied to the question focus &mdash; no ranking needed. <em>(Use an exercise sheet if you need extra lines.)</em>
          </span>
        </div>
      </div>

      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>

      ${renderClassicFooter(pageNum, footerText, totalPages)}
    </div>
  </div>`;
  }

  // ---------- TEMPLATE 3 (p. 9): AO3 Single-Source Utility Notes Practice Lab ----------
  if (lab.template === 'q3a_utility_lab') {
    const srcC = (lessonData.sources || []).find((s) => s.id === lab.srcCId) || {};
    const imgSrc = imgMap[lab.imgRel];
    if (!imgSrc) throw new Error(`Missing compressed image in imgMap: ${lab.imgRel}`);
    const tourUrl = `${HUB_BASE}/?unit=weimar_nazi_germany&lesson=${lessonId}&tour=${lab.tourId}`;
    const excerptHtml = lab.srcCExcerptMode === 'stresemann'
      ? getStresemannCompactExcerpt(srcC.text || '')
      : lab.srcCExcerptText
        ? lab.srcCExcerptText
        : getCompactSourceExtract(srcC.text || '', lab.srcCMaxChars || 360);

    const ao3NoteCard = ([num, title, prompt]) => `
      <div style="display: flex; flex-direction: column;">
        <div style="font-family: 'Inter', sans-serif; font-size: 9.0pt; font-weight: 900; color: #000000; margin-bottom: 1px;">${num}. ${title}</div>
        <div style="font-family: 'Inter', sans-serif; font-size: 8.3pt; line-height: 1.2; color: #000000; margin-bottom: 1px;">${prompt}</div>
        ${fixedLines(3)}
      </div>`;

    return `
  <div class="page page-container recto-page interior-monochrome" id="page-${pageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      ${headerBar(`KT ${ktNum}.${cfg.lessonNum} &bull; Utility Lab`, 'AO3 Source Interrogation Practice', lab.badgeRight)}

      <div style="flex-shrink: 0; border-bottom: 1.8px solid #000000; padding-bottom: 7px; margin-bottom: 7px;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 4px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 8.6pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px;">
            Step 1 &bull; Study Source B &amp; Complete the Four Notes Around It
          </strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 700; color: #000000;">
            ${lab.scopeCue}
          </span>
        </div>

        <div style="display: grid; grid-template-columns: 1fr ${lab.colW} 1fr; gap: 10px; align-items: stretch;">
          <div style="display: flex; flex-direction: column; justify-content: space-between; gap: 9px;">
            ${ao3NoteCard(lab.srcBNotes[0])}
            ${ao3NoteCard(lab.srcBNotes[1])}
          </div>

          <div style="display: flex; flex-direction: column; align-items: center; justify-content: flex-start; gap: 3px; background: #ffffff;">
            <img src="${imgSrc}" alt="${esc(lab.imgAlt)}" style="width: 100%; max-height: ${lab.imgMaxH}; object-fit: contain; filter: grayscale(100%) contrast(1.1); display: block; border: none;" />
            <div style="font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 700; line-height: 1.16; text-align: center; color: #000000;">
              ${lab.imgCaption}
            </div>
            <div style="margin-top: 2px;">
              ${renderQrBadgeV3(tourUrl, 'SOURCE B<br>AUDIO TOUR', 14.5)}
            </div>
          </div>

          <div style="display: flex; flex-direction: column; justify-content: space-between; gap: 9px;">
            ${ao3NoteCard(lab.srcBNotes[2])}
            ${ao3NoteCard(lab.srcBNotes[3])}
          </div>
        </div>
      </div>

      <div style="flex-shrink: 0; border-bottom: 1.6px solid #000000; padding-bottom: 7px; margin-bottom: 7px;">
        <div style="font-family: 'Inter', sans-serif; font-size: 8.6pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px; margin-bottom: 2px;">
          ${lab.srcCTitle}
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 8.1pt; font-style: italic; color: #000000; margin-bottom: 4px;">
          ${esc(srcC.intro || '')}
        </div>
        <div style="font-family: 'Lora', Georgia, serif; font-size: 9.6pt; line-height: 1.36; color: #000000; margin-bottom: 7px;">
          &ldquo;${excerptHtml}&rdquo;
        </div>

        <table style="width: 100%; border-collapse: collapse; table-layout: fixed; border: 1.2px solid #000000;">
          <thead>
            <tr style="border-bottom: 1.2px solid #000000; background: #ffffff;">
              <th style="font-family: 'Inter', sans-serif; font-size: 8.4pt; font-weight: 900; text-transform: uppercase; text-align: left; padding: 3.5px 6px; border-right: 1px solid #000000;">${lab.srcCTableHeaders[0]}</th>
              <th style="font-family: 'Inter', sans-serif; font-size: 8.4pt; font-weight: 900; text-transform: uppercase; text-align: left; padding: 3.5px 6px; border-right: 1px solid #000000;">${lab.srcCTableHeaders[1]}</th>
              <th style="font-family: 'Inter', sans-serif; font-size: 8.4pt; font-weight: 900; text-transform: uppercase; text-align: left; padding: 3.5px 6px;">${lab.srcCTableHeaders[2]}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style="border-right: 1px solid #000000; padding: 2px 6px 4px; vertical-align: top;">${fixedLines(3)}</td>
              <td style="border-right: 1px solid #000000; padding: 2px 6px 4px; vertical-align: top;">${fixedLines(3)}</td>
              <td style="padding: 2px 6px 4px; vertical-align: top;">${fixedLines(3)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div data-v3-step1 style="flex-shrink: 0; margin-bottom: 3px;">
          <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 2px;">
            <strong style="font-family: 'Inter', sans-serif; font-size: 8.6pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px;">
              Step 3 &bull; Single-Source Utility Paragraph Practice
            </strong>
            <span style="display: inline-flex; align-items: center; gap: 8px; font-family: 'Inter', sans-serif; font-size: 8.3pt; font-weight: 800; color: #000000;">
              <span>Choose ONE:</span>
              <span style="display: inline-flex; align-items: center; gap: 3.5px;"><span style="display: inline-block; width: 10.5px; height: 10.5px; border: 1.25px solid #000000; border-radius: 1.2px; background: #ffffff;"></span> Source B</span>
              <span style="display: inline-flex; align-items: center; gap: 3.5px;"><span style="display: inline-block; width: 10.5px; height: 10.5px; border: 1.25px solid #000000; border-radius: 1.2px; background: #ffffff;"></span> Source C</span>
            </span>
          </div>
          <div style="font-family: 'Inter', sans-serif; font-size: 8.4pt; font-weight: 600; line-height: 1.24; color: #000000;">
            Write ONE focused utility paragraph on your chosen source for ${lab.step3Topic}: integrate <strong>Content + 1 specific Provenance point (NOP) + Contextual Knowledge.</strong> In the real exam, always evaluate Sources B and C separately&mdash;never combine them. <em>(Full 8-mark Q3(a) exam practice sits in the Paper 3 Assessment Pack.)</em>
          </div>
        </div>
        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
      </div>

      ${renderClassicFooter(pageNum, footerText, totalPages)}
    </div>
  </div>`;
  }

  // ---------- TEMPLATE 4A (p. 11, KT1): Interpretations Audit + Focused Q3(b) (4m) ----------
  const trainerUrl = `${HUB_BASE}/?view=exam-trainer&unit=weimar_nazi_germany&lesson=${lessonId}&eq=${lab.eqIdx}`;

  if (lab.mode === 'q3b') {
    const q3b = qs.find((q) => q.type === 'interp_diff_4m') || qs[3];
    const interps = q3b.interpretations || [];

    return `
  <div class="page page-container recto-page interior-monochrome" id="page-${pageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      ${headerBar(`KT ${ktNum}.${cfg.lessonNum} &bull; Interpretations Lab`, 'Q3(b) Main Difference (AO4)', '4 Marks &bull; 5 Mins')}

      <div style="flex-shrink: 0; margin-bottom: 6px;">
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.8pt; font-weight: 900; line-height: 1.18; color: #000000; margin-bottom: 2px;">
          ${lab.enquiryHeading}
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 8.4pt; line-height: 1.24; color: #000000; border-bottom: 1.0px solid #000000; padding-bottom: 3.5px;">
          Read Interpretations 1 and 2 below, complete the comparison table in Step 1, then answer the 4-mark Question 3(b) main-difference task in Step 2.
        </div>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 8px; flex-shrink: 0;">
        ${interps
          .slice(0, 2)
          .map(
            (it, idx) => `
          <div style="border-top: 2.3px solid #000000; padding-top: 4px;">
            <div style="font-family: 'Inter', sans-serif; font-size: 8.8pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px; color: #000000;">
              Interpretation ${idx + 1}
            </div>
            <div style="font-family: 'Inter', sans-serif; font-size: 8.0pt; font-style: italic; color: #000000; border-bottom: 0.9px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px;">
              ${esc(it.provenance || '')}
            </div>
            <div style="font-family: 'Lora', Georgia, serif; font-size: 9.4pt; line-height: 1.35; color: #000000;">
              &ldquo;${esc(it.content || '')}&rdquo;
            </div>
          </div>`,
          )
          .join('')}
      </div>

      <div style="margin-bottom: 8px; flex-shrink: 0;">
        <div style="font-family: 'Inter', sans-serif; font-size: 8.6pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px; margin-bottom: 3.5px;">
          Step 1 &bull; Audit Both Historians&rsquo; Views (Compare Against p. ${lab.notesPage} Notes)
        </div>
        <table style="width: 100%; border-collapse: collapse; table-layout: fixed; border: 1.2px solid #000000;">
          <thead>
            <tr style="border-bottom: 1.2px solid #000000; background: #ffffff;">
              <th style="width: 38mm; font-family: 'Inter', sans-serif; font-size: 8.6pt; font-weight: 900; text-transform: uppercase; text-align: left; padding: 4px 7px; border-right: 1px solid #000000;">AO4 Check</th>
              <th style="font-family: 'Inter', sans-serif; font-size: 8.6pt; font-weight: 900; text-transform: uppercase; text-align: left; padding: 4px 7px; border-right: 1px solid #000000;">Interpretation 1</th>
              <th style="font-family: 'Inter', sans-serif; font-size: 8.6pt; font-weight: 900; text-transform: uppercase; text-align: left; padding: 4px 7px;">Interpretation 2</th>
            </tr>
          </thead>
          <tbody>
            <tr style="border-bottom: 1.1px solid #000000;">
              <td style="padding: 4px 7px; vertical-align: top; border-right: 1px solid #000000;">
                <div style="font-family: 'Inter', sans-serif; font-size: 8.9pt; font-weight: 900; margin-bottom: 1.5px;">Main View &amp; Quote</div>
                <div style="font-family: 'Inter', sans-serif; font-size: 8.2pt; line-height: 1.22;">What is the core claim? Lift 1 brief exact quote.</div>
              </td>
              <td style="padding: 2px 7px 4px; vertical-align: top; border-right: 1px solid #000000;">${fixedLines(3)}</td>
              <td style="padding: 2px 7px 4px; vertical-align: top;">${fixedLines(3)}</td>
            </tr>
            <tr>
              <td style="padding: 4px 7px; vertical-align: top; border-right: 1px solid #000000;">
                <div style="font-family: 'Inter', sans-serif; font-size: 8.9pt; font-weight: 900; margin-bottom: 1.5px;">Included &amp; Left Out</div>
                <div style="font-family: 'Inter', sans-serif; font-size: 8.2pt; line-height: 1.22;">Which women back this view &mdash; and who is missed?</div>
              </td>
              <td style="padding: 2px 7px 4px; vertical-align: top; border-right: 1px solid #000000;">${fixedLines(3)}</td>
              <td style="padding: 2px 7px 4px; vertical-align: top;">${fixedLines(3)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; border-top: 1.6px solid #000000; padding-top: 6px;">
        <div data-v3-step1 style="display: grid; grid-template-columns: 1fr 17.5mm; gap: 8px; align-items: start; flex-shrink: 0; margin-bottom: 3px;">
          <div>
            <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px; margin-bottom: 2px;">
              <strong style="font-family: 'Inter', sans-serif; font-size: 8.6pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px;">
                Step 2 &bull; Question 3(b): Main Difference (4 Marks &bull; 5 Mins)
              </strong>
              <span style="font-family: 'Inter', sans-serif; font-size: 8.8pt; font-weight: 900; white-space: nowrap;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
            </div>
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.7pt; font-weight: 800; line-height: 1.22; color: #000000; margin-bottom: 2.5px;">
              ${formatMarksNowrap(esc(cleanStem(q3b.question).replace(/^Question\s+3\(b\):\s*/i, '')) + ' [4 marks]')}
            </div>
            <div style="font-family: 'Inter', sans-serif; font-size: 8.2pt; line-height: 1.22; color: #000000;">
              <strong>AO4 Rule:</strong> State the overarching clash in your first sentence, then quote both views briefly. Zero provenance or own knowledge.
            </div>
          </div>
          <div>
            ${renderQrBadgeV3(trainerUrl, 'EXAM<br>MODELS', 14.0)}
          </div>
        </div>

        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
      </div>

      ${renderClassicFooter(pageNum, footerText, totalPages)}
    </div>
  </div>`;
  }

  // ---------- TEMPLATE 4B (p. 11, KT2): Q3(c) Why Views Differ + Source Matching (4m) ----------
  if (lab.mode === 'q3c') {
    const q3c = qs.find((q) => q.type === 'interp_why_4m') || qs[4];
    const interps = q3c.interpretations || [];

    return `
  <div class="page page-container recto-page interior-monochrome" id="page-${pageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      ${headerBar(`KT ${ktNum}.${cfg.lessonNum} &bull; Interpretations Lab`, 'Q3(c) Why Views Differ (AO4)', '4 Marks &bull; 5 Mins')}

      <div style="flex-shrink: 0; margin-bottom: 5px;">
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.7pt; font-weight: 900; line-height: 1.18; color: #000000; margin-bottom: 2px;">
          ${lab.enquiryHeading}
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 8.3pt; line-height: 1.22; color: #000000; border-bottom: 1.0px solid #000000; padding-bottom: 3px;">
          Read Interpretations 1 and 2, match Sources B and C to the historian who weighted each piece of evidence (Step 1), then answer Question 3(c) (Step 2).
        </div>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 11px; margin-bottom: 6px; flex-shrink: 0;">
        ${interps
          .slice(0, 2)
          .map(
            (it, idx) => `
          <div style="border-top: 2.3px solid #000000; padding-top: 3.5px;">
            <div style="font-family: 'Inter', sans-serif; font-size: 8.7pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px; color: #000000;">
              Interpretation ${idx + 1}
            </div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.9pt; font-style: italic; color: #000000; border-bottom: 0.9px solid #000000; padding-bottom: 2px; margin-bottom: 3.5px;">
              ${esc(it.provenance || '')}
            </div>
            <div style="font-family: 'Lora', Georgia, serif; font-size: 9.0pt; line-height: 1.3; color: #000000;">
              &ldquo;${esc(it.content || '')}&rdquo;
            </div>
          </div>`,
          )
          .join('')}
      </div>

      <div style="margin-bottom: 7px; flex-shrink: 0;">
        <div style="font-family: 'Inter', sans-serif; font-size: 8.5pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px; margin-bottom: 3px;">
          Step 1 &bull; Match Sources B &amp; C to Each Historian (Check p. ${lab.notesPage} Notes)
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 9px; margin-bottom: 5px;">
          <div style="border: 1.0px solid #000000; padding: 4px 6px; background: #ffffff;">
            <div style="font-family: 'Inter', sans-serif; font-size: 7.9pt; font-weight: 900; text-transform: uppercase; margin-bottom: 1.5px;">${lab.srcBShortLabel}</div>
            <div style="font-family: 'Lora', Georgia, serif; font-size: 8.3pt; line-height: 1.24; color: #000000;">${lab.srcBShortText}</div>
          </div>
          <div style="border: 1.0px solid #000000; padding: 4px 6px; background: #ffffff;">
            <div style="font-family: 'Inter', sans-serif; font-size: 7.9pt; font-weight: 900; text-transform: uppercase; margin-bottom: 1.5px;">${lab.srcCShortLabel}</div>
            <div style="font-family: 'Lora', Georgia, serif; font-size: 8.3pt; line-height: 1.24; color: #000000;">${lab.srcCShortText}</div>
          </div>
        </div>
        <table style="width: 100%; border-collapse: collapse; table-layout: fixed; border: 1.2px solid #000000;">
          <thead>
            <tr style="border-bottom: 1.2px solid #000000; background: #ffffff;">
              <th style="font-family: 'Inter', sans-serif; font-size: 8.3pt; font-weight: 900; text-transform: uppercase; text-align: left; padding: 3.5px 6px; border-right: 1px solid #000000;">Link Source to Interp 1 &amp; Quote</th>
              <th style="font-family: 'Inter', sans-serif; font-size: 8.3pt; font-weight: 900; text-transform: uppercase; text-align: left; padding: 3.5px 6px;">Link Source to Interp 2 &amp; Quote</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style="padding: 2px 6px 4px; vertical-align: top; border-right: 1px solid #000000;">${fixedLines(3)}</td>
              <td style="padding: 2px 6px 4px; vertical-align: top;">${fixedLines(3)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; border-top: 1.6px solid #000000; padding-top: 5px;">
        <div data-v3-step1 style="display: grid; grid-template-columns: 1fr 17.5mm; gap: 8px; align-items: start; flex-shrink: 0; margin-bottom: 3px;">
          <div>
            <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px; margin-bottom: 2px;">
              <strong style="font-family: 'Inter', sans-serif; font-size: 8.6pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px;">
                Step 2 &bull; Question 3(c): Why Views Differ (4 Marks &bull; 5 Mins)
              </strong>
              <span style="font-family: 'Inter', sans-serif; font-size: 8.8pt; font-weight: 900; white-space: nowrap;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
            </div>
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.5pt; font-weight: 800; line-height: 1.22; color: #000000; margin-bottom: 2px;">
              ${formatMarksNowrap(esc(cleanStem(q3c.question).replace(/^Question\s+3\(c\):\s*/i, '')) + ' [4 marks]')}
            </div>
            <div style="font-family: 'Inter', sans-serif; font-size: 8.1pt; line-height: 1.22; color: #000000;">
              <strong>AO4 Rule:</strong> Link each historian to the contrasting evidence they weighted (Source B vs Source C) with brief quotes. Never guess author bias.
            </div>
          </div>
          <div>
            ${renderQrBadgeV3(trainerUrl, 'EXAM<br>MODELS', 14.0)}
          </div>
        </div>

        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
      </div>

      ${renderClassicFooter(pageNum, footerText, totalPages)}
    </div>
  </div>`;
  }

  // ---------- TEMPLATE 4C (p. 11, KT3 & KT4): Q3(d) Balanced Verdict Paragraph Micro-Lab ----------
  const q3d = qs.find((q) => q.type === 'verdict_16m') || qs[5];
  const interps = q3d.interpretations || [];

  return `
  <div class="page page-container recto-page interior-monochrome" id="page-${pageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      ${headerBar(`KT ${ktNum}.${cfg.lessonNum} &bull; Interpretations Lab`, 'Q3(d) Verdict Micro-Lab (AO4)', 'Skill Practice &bull; 10 Mins')}

      <div style="flex-shrink: 0; margin-bottom: 5px;">
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.6pt; font-weight: 900; line-height: 1.18; color: #000000; margin-bottom: 2px;">
          ${lab.enquiryHeading}
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 8.3pt; line-height: 1.22; color: #000000; border-bottom: 1.0px solid #000000; padding-bottom: 3px;">
          Read Interpretations 1 and 2, plan criteria and counter-evidence in Step 1, then draft ONE balanced judgement paragraph in Step 2.
        </div>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 11px; margin-bottom: 7px; flex-shrink: 0;">
        ${interps
          .slice(0, 2)
          .map(
            (it, idx) => `
          <div style="border-top: 2.3px solid #000000; padding-top: 3.5px;">
            <div style="font-family: 'Inter', sans-serif; font-size: 8.7pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px; color: #000000;">
              Interpretation ${idx + 1}
            </div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.9pt; font-style: italic; color: #000000; border-bottom: 0.9px solid #000000; padding-bottom: 2px; margin-bottom: 3.5px;">
              ${esc(it.provenance || '')}
            </div>
            <div style="font-family: 'Lora', Georgia, serif; font-size: 8.95pt; line-height: 1.3; color: #000000;">
              &ldquo;${esc(it.content || '')}&rdquo;
            </div>
          </div>`,
          )
          .join('')}
      </div>

      <div style="margin-bottom: 7px; flex-shrink: 0;">
        <div style="font-family: 'Inter', sans-serif; font-size: 8.5pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px; margin-bottom: 3px;">
          Step 1 &bull; Plan Your Criteria &amp; Weigh Both Historians (Compare Against p. ${lab.notesPage} Notes)
        </div>
        <table style="width: 100%; border-collapse: collapse; table-layout: fixed; border: 1.2px solid #000000;">
          <thead>
            <tr style="border-bottom: 1.2px solid #000000; background: #ffffff;">
              <th style="font-family: 'Inter', sans-serif; font-size: 8.2pt; font-weight: 900; text-transform: uppercase; text-align: left; padding: 3.5px 6px; border-right: 1px solid #000000;">1. Criteria (How to Judge)</th>
              <th style="font-family: 'Inter', sans-serif; font-size: 8.2pt; font-weight: 900; text-transform: uppercase; text-align: left; padding: 3.5px 6px; border-right: 1px solid #000000;">2. Support Interp 2 + Proof</th>
              <th style="font-family: 'Inter', sans-serif; font-size: 8.2pt; font-weight: 900; text-transform: uppercase; text-align: left; padding: 3.5px 6px;">3. Counter with Interp 1 + Proof</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style="padding: 2px 6px 4px; vertical-align: top; border-right: 1px solid #000000;">
                <div style="font-family: 'Inter', sans-serif; font-size: 7.7pt; color: #000000; line-height: 1.16; margin-bottom: 1px;">${lab.criteriaHint}</div>
                ${fixedLines(3)}
              </td>
              <td style="padding: 2px 6px 4px; vertical-align: top; border-right: 1px solid #000000;">
                <div style="font-family: 'Inter', sans-serif; font-size: 7.7pt; color: #000000; line-height: 1.16; margin-bottom: 1px;">1 quote + 1 precise fact &amp; date.</div>
                ${fixedLines(3)}
              </td>
              <td style="padding: 2px 6px 4px; vertical-align: top;">
                <div style="font-family: 'Inter', sans-serif; font-size: 7.7pt; color: #000000; line-height: 1.16; margin-bottom: 1px;">1 quote + 1 precise fact &amp; date.</div>
                ${fixedLines(3)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; border-top: 1.6px solid #000000; padding-top: 5px;">
        <div data-v3-step1 style="display: grid; grid-template-columns: 1fr 17.5mm; gap: 8px; align-items: start; flex-shrink: 0; margin-bottom: 3px;">
          <div>
            <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px; margin-bottom: 2px;">
              <strong style="font-family: 'Inter', sans-serif; font-size: 8.6pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px;">
                Step 2 &bull; Q3(d) Balanced Verdict Paragraph Practice (Skill Micro-Lab)
              </strong>
              <span style="font-family: 'Inter', sans-serif; font-size: 8.2pt; font-weight: 800; white-space: nowrap;">Micro-Lab</span>
            </div>
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.4pt; font-weight: 800; line-height: 1.22; color: #000000; margin-bottom: 2px;">
              ${formatMarksNowrap(esc(cleanStem(q3d.question).replace(/^Question\s+3\(d\):\s*/i, '')))}
            </div>
            <div style="font-family: 'Inter', sans-serif; font-size: 8.05pt; line-height: 1.22; color: #000000;">
              <strong>AO4 Micro-Lab:</strong> Write ONE balanced judgement paragraph stating your criteria, weighing both interpretations with precise context, and noting how one historian conveys their view. <em>(Full 16m+4 SPaG essays sit in the Paper 3 Assessment Pack.)</em>
            </div>
          </div>
          <div>
            ${renderQrBadgeV3(trainerUrl, 'EXAM<br>MODELS', 14.0)}
          </div>
        </div>

        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
      </div>

      ${renderClassicFooter(pageNum, footerText, totalPages)}
    </div>
  </div>`;
}

// ============================================================================
// PAGES 16–19: SECTION B CAPSTONE ASSESSMENT (1-TO-1 DIGITAL PARITY)
// ============================================================================
function renderSectionBSourceCard(src, imgMap, isV3ExamLab = false, tourId = '') {
  const imgStyle = isV3ExamLab
    ? 'max-height: 39mm; max-width: 100%; width: auto; height: auto; object-fit: contain; filter: grayscale(100%) contrast(1.1); border: none; display: block; margin: 0 auto;'
    : 'max-height: 42mm; max-width: 100%; width: auto; height: auto; object-fit: contain; filter: grayscale(100%) contrast(1.12); border: 1px solid #000000; border-radius: 2px; display: block; margin: 0 auto;';
  const imgHtml =
    src.image && imgMap[src.image]
      ? `<div style="text-align: center; margin: 2.5px 0; background: #ffffff;">
           <img src="${imgMap[src.image]}" alt="${esc(src.heading)}" style="${imgStyle}" />
         </div>`
      : '';
  const isTextOnly = !imgHtml;
  const quoteStyle = isTextOnly
    ? "font-family: 'Georgia', serif; font-size: 7.7pt; line-height: 1.38; color: #000000; border-top: 0.8px solid #cbd5e1; padding-top: 4px;"
    : "font-family: 'Georgia', serif; font-size: 6.95pt; line-height: 1.22; color: #000000; border-top: 0.8px solid #cbd5e1; padding-top: 2px;";
  const tourQrRow =
    isV3ExamLab && tourId
      ? `<div style="display: flex; align-items: center; gap: 6px; margin-bottom: 2px;">
           ${renderQrBadgeV3(`${HUB_BASE}/?unit=weimar_nazi_germany&lesson=lesson_1_2&tour=${tourId}`, 'AUDIO<br>TOUR', 12.5)}
           <div style="font-family: 'Inter', sans-serif; font-size: 6.1pt; font-style: italic; color: #000000; line-height: 1.15; flex: 1;">
             ${esc(sanitizeArchiveText(src.provenance))}
           </div>
         </div>`
      : `<div style="font-family: 'Inter', sans-serif; font-size: 6.25pt; font-style: italic; color: #333333; margin-bottom: 2px; line-height: 1.16;">
           ${esc(sanitizeArchiveText(src.provenance))}
         </div>`;
  return `
        <div style="border: 1.2px solid #000000; border-radius: 3px; padding: 4px 6.5px; background: #ffffff; display: flex; flex-direction: column; justify-content: flex-start; gap: 3px;">
          <div>
            <div style="border-bottom: 1px solid #000000; padding-bottom: 1.5px; margin-bottom: 2px; display: flex; justify-content: space-between; align-items: baseline;">
              <strong style="font-family: 'Inter', sans-serif; font-size: 7.1pt; text-transform: uppercase; letter-spacing: 0.45px; color: #000000;">
                ${esc(src.tag)}
              </strong>
              <span style="font-family: 'Inter', sans-serif; font-size: 6.2pt; font-weight: 700; color: #334155;">1HI0/31</span>
            </div>
            <div style="font-family: 'Inter', sans-serif; font-size: 6.65pt; font-weight: 800; color: #000000; margin-bottom: 1.5px; line-height: 1.15;">
              ${esc(src.heading)}
            </div>
            ${imgHtml}
            ${tourQrRow}
          </div>
          <div style="${quoteStyle}">
            ${src.text}
          </div>
        </div>`;
}

function renderWeimarKt1V3SectionBPages(ktId, footerTexts, imgMap) {
  const sb = WEIMAR_SECTION_B[ktId];
  if (!sb) throw new Error(`Missing Section B data for ${ktId}`);
  const totalPages = 20;

  const bar = (badgeText, rightText) => `
    <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #000000; padding-bottom: 3px; margin-bottom: 6px; flex-shrink: 0;">
      <span style="font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.35px; color: #000000;">
        <span style="background: #000000; color: #ffffff; padding: 1.5px 6px; border-radius: 2px; margin-right: 6px;">${badgeText}</span>
      </span>
      <span style="font-family: 'Inter', sans-serif; font-size: 7.7pt; font-weight: 800; text-transform: uppercase; color: #000000; white-space: nowrap;">
        ${rightText}
      </span>
    </div>`;

  const centeredPhotoPanel = (src, tourId, qrLabel, maxW, maxH) => `
    <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: space-between; padding: 7px 0;">
      <div style="flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; border-bottom: 1.5px solid #000000; padding-bottom: 2px; margin-bottom: 3px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 9.8pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px; color: #000000;">${esc(src.tag)}</strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 800; color: #000000;">Edexcel 1HI0/31</span>
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 8.6pt; font-style: italic; line-height: 1.24; color: #000000;">
          ${esc(sanitizeArchiveText(src.provenance))}
        </div>
      </div>

      <div style="flex: 1; min-height: 0; display: flex; align-items: center; justify-content: center; padding: 6px 24mm;">
        <img src="${imgMap[src.image]}" alt="${esc(src.heading)}" style="max-width: ${maxW}; max-height: ${maxH}; width: auto; height: auto; object-fit: contain; filter: grayscale(100%) contrast(1.1); display: block; margin: 0 auto; border: none;" />
      </div>

      <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; flex-shrink: 0; gap: 2px;">
        ${renderQrBadgeV3(`${HUB_BASE}/?unit=weimar_nazi_germany&lesson=lesson_1_2&tour=${tourId}`, qrLabel, 14.5)}
      </div>
    </div>`;

  // PAGE 12 (VERSO): Q3(a) QUESTION AT TOP + CENTERED SOURCES B & C PHOTOS (ZERO BACKGROUND PARAGRAPHS)
  const p12 = `
  <div class="page page-container verso-page interior-monochrome" id="page-12">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      ${bar('SECTION B EXAM UNIT &bull; QUESTION 3(a)', '8 Marks &bull; 15 Mins')}
      <div style="flex-shrink: 0; margin-bottom: 5px;">
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.3pt; font-weight: 800; line-height: 1.24; color: #000000; margin-bottom: 4px;">
          3(a) ${formatMarksNowrap(esc(cleanStem(sb.q3a.stem)) + ' [8 marks]')}
        </div>
        <div style="border-top: 1.1px solid #000000; border-bottom: 1.1px solid #000000; border-left: 3.5px solid #000000; padding: 4px 8px; font-family: 'Inter', sans-serif; font-size: 8.5pt; line-height: 1.26; color: #000000;">
          <strong>Annotate directly around both photographs below</strong> with arrows and pen notes, then write your full 8-mark answer on <strong>Page 13 (facing page)</strong>.
        </div>
      </div>

      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column;">
        ${centeredPhotoPanel(sb.sourceB, 'wng_kt1_wb_src_b', 'SOURCE B<br>AUDIO TOUR', '82mm', '58mm')}
        <div style="border-top: 1.8px solid #000000; flex-shrink: 0;"></div>
        ${centeredPhotoPanel(sb.sourceC, 'wng_kt1_wb_src_c', 'SOURCE C<br>AUDIO TOUR', '72mm', '58mm')}
      </div>

      ${renderClassicFooter(12, footerTexts[11], totalPages)}
    </div>
  </div>`;

  // PAGE 13 (RECTO): FULL UNCLUTTERED QUESTION 3(a) ANSWER PAGE (FACING PAGE 12)
  const p13 = `
  <div class="page page-container recto-page interior-monochrome" id="page-13">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      ${bar('Question 3(a) &bull; Source Utility Response', '8 Marks &bull; 15 Mins')}
      <div data-v3-step1 style="flex-shrink: 0; margin-bottom: 3px;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px; margin-bottom: 3px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 8.6pt; font-weight: 900; text-transform: uppercase;">Use your annotated Sources B &amp; C on Page 12 opposite</strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 8.9pt; font-weight: 900; white-space: nowrap;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 8</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.1pt; font-weight: 800; line-height: 1.22; color: #000000; margin-bottom: 4px;">
          3(a) ${formatMarksNowrap(esc(cleanStem(sb.q3a.stem)) + ' [8 marks]')}
        </div>
        <div style="border-top: 1.1px solid #000000; border-bottom: 1.1px solid #000000; border-left: 3.5px solid #000000; padding: 4px 8px; font-family: 'Inter', sans-serif; font-size: 8.5pt; line-height: 1.26; color: #000000; margin-bottom: 4px;">
          <strong>AO3 Utility Focus:</strong> Evaluate Source B, then Source C: integrate <strong>Content + 1 specific Provenance point (Nature, Origin, or Purpose) + Contextual Knowledge.</strong> Do not compare sources or add an overall conclusion. <em>(Extra lines on pp. 18&ndash;19.)</em>
        </div>
      </div>
      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
      ${renderClassicFooter(13, footerTexts[12], totalPages)}
    </div>
  </div>`;

  // PAGE 14 (VERSO): INTERPRETATIONS 1 & 2 ANNOTATION SHEET + COMPACT SOURCE B/C REMINDER
  const p14 = `
  <div class="page page-container verso-page interior-monochrome" id="page-14">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      ${bar('Section B &bull; Historical Interpretations 1 &amp; 2', 'Use Opposite for Q3(b) &amp; Q3(c) (Page 15)')}
      <div style="flex-shrink: 0; margin-bottom: 4px;">
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.8pt; font-weight: 900; line-height: 1.18; color: #000000; margin-bottom: 2px;">
          Enquiry Focus: Differing Views on the Challenges Facing the Weimar Republic, 1919&ndash;1923
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 8.4pt; line-height: 1.24; color: #000000; border-bottom: 1.1px solid #000000; padding-bottom: 4px;">
          Annotate all around both centred interpretations below with arrows and pen notes, then answer <strong>Question 3(b)</strong> and <strong>Question 3(c)</strong> on <strong>Page 15 opposite</strong>.
        </div>
      </div>

      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div style="flex: 1; min-height: 0; display: flex; align-items: center; justify-content: center; padding: 6px 0;">
          <div style="width: 120mm; max-width: 120mm; border: 1.2px solid #000000; border-top: 2.5px solid #000000; padding: 7px 11px; background: #ffffff;">
            <div style="font-family: 'Inter', sans-serif; font-size: 9.2pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.35px; color: #000000; margin-bottom: 1.5px;">${esc(sb.interp1.tag)}</div>
            <div style="font-family: 'Inter', sans-serif; font-size: 8.3pt; font-style: italic; color: #000000; border-bottom: 0.9px solid #000000; padding-bottom: 2.5px; margin-bottom: 4.5px;">${esc(sb.interp1.author)}</div>
            <div style="font-family: 'Lora', Georgia, serif; font-size: 9.7pt; line-height: 1.42; color: #000000;">${sb.interp1.text}</div>
          </div>
        </div>

        <div style="border-top: 1.8px solid #000000; flex-shrink: 0;"></div>

        <div style="flex: 1; min-height: 0; display: flex; align-items: center; justify-content: center; padding: 6px 0;">
          <div style="width: 120mm; max-width: 120mm; border: 1.2px solid #000000; border-top: 2.5px solid #000000; padding: 7px 11px; background: #ffffff;">
            <div style="font-family: 'Inter', sans-serif; font-size: 9.2pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.35px; color: #000000; margin-bottom: 1.5px;">${esc(sb.interp2.tag)}</div>
            <div style="font-family: 'Inter', sans-serif; font-size: 8.3pt; font-style: italic; color: #000000; border-bottom: 0.9px solid #000000; padding-bottom: 2.5px; margin-bottom: 4.5px;">${esc(sb.interp2.author)}</div>
            <div style="font-family: 'Lora', Georgia, serif; font-size: 9.7pt; line-height: 1.42; color: #000000;">${sb.interp2.text}</div>
          </div>
        </div>
      </div>

      <div style="flex-shrink: 0; border-top: 1.8px solid #000000; padding-top: 5px; margin-bottom: 2px;">
        <div style="font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px; margin-bottom: 3px;">
          Quick Source Reminder for Q3(c) Opposite &bull; Full Annotated Photographs on Page 12
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; font-family: 'Inter', sans-serif; font-size: 8.4pt; line-height: 1.28; color: #000000;">
          <div style="border-left: 3px solid #000000; padding-left: 7px;">
            <strong>Source B:</strong> Kapp Putsch Freikorps photograph, Berlin (March 1920) &mdash; armed rebels occupying the government quarter.
          </div>
          <div style="border-left: 3px solid #000000; padding-left: 7px;">
            <strong>Source C:</strong> Hyperinflation photograph, Berlin (Autumn 1923) &mdash; children stacking worthless Reichsbank banknotes.
          </div>
        </div>
      </div>

      ${renderClassicFooter(14, footerTexts[13], totalPages)}
    </div>
  </div>`;

  // PAGE 15 (RECTO): QUESTIONS 3(b) [4m] + 3(c) [4m] FACING INTERPRETATIONS 1 & 2
  const p15 = `
  <div class="page page-container recto-page interior-monochrome" id="page-15">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      ${bar('Questions 3(b) &amp; 3(c) &bull; Interpretations (AO4)', '4 + 4 Marks &bull; 10 Mins')}

      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px; margin-bottom: 2px; flex-shrink: 0;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 8.6pt; font-weight: 900; text-transform: uppercase;">Question 3(b) &bull; Main Difference (4 Marks &bull; 5 Mins)</strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 8.8pt; font-weight: 900; white-space: nowrap;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.9pt; font-weight: 800; line-height: 1.24; color: #000000; margin-bottom: 3px; flex-shrink: 0;">
          3(b) ${formatMarksNowrap(esc(cleanStem(sb.q3b.stem)) + ' [4 marks]')}
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 8.3pt; line-height: 1.24; color: #000000; border-top: 0.9px solid #000000; border-bottom: 0.9px solid #000000; padding: 2.5px 0; margin-bottom: 3px; flex-shrink: 0;">
          <strong>Mark Scheme Law:</strong> Name ONE main difference in overall argument, then back BOTH views on Page 14 with brief exact quotes. Zero provenance or own knowledge.
        </div>
        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
      </div>

      <div style="border-top: 1.8px solid #000000; margin: 7px 0; flex-shrink: 0;"></div>

      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px; margin-bottom: 2px; flex-shrink: 0;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 8.6pt; font-weight: 900; text-transform: uppercase;">Question 3(c) &bull; Why Views Differ (4 Marks &bull; 5 Mins)</strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 8.8pt; font-weight: 900; white-space: nowrap;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.9pt; font-weight: 800; line-height: 1.24; color: #000000; margin-bottom: 3px; flex-shrink: 0;">
          3(c) ${formatMarksNowrap(esc(cleanStem(sb.q3c.stem)) + ' [4 marks]')}
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 8.3pt; line-height: 1.24; color: #000000; border-top: 0.9px solid #000000; border-bottom: 0.9px solid #000000; padding: 2.5px 0; margin-bottom: 3px; flex-shrink: 0;">
          <strong>Link Sources to Interpretations:</strong> Match Sources B &amp; C (reminder on Page 14) to Interpretations 1 &amp; 2, explaining how contrasting source weight shapes each historian&rsquo;s view. Never guess author bias.
        </div>
        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
      </div>

      ${renderClassicFooter(15, footerTexts[14], totalPages)}
    </div>
  </div>`;

  // PAGE 16 (VERSO): QUESTION 3(d) — RECAP + BLANK 3-COL PLAN + OPENING
  const p16 = `
  <div class="page page-container verso-page interior-monochrome" id="page-16">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      ${bar('Question 3(d) &bull; Evaluative Essay (1 of 2)', '16 Marks + 4 SPaG = 20 Marks &bull; 25 Mins')}
      <div data-v3-step1 style="flex-shrink: 0; margin-bottom: 3px;">
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.2pt; font-weight: 800; line-height: 1.24; color: #000000; margin-bottom: 5px;">
          3(d) ${formatMarksNowrap(esc(cleanStem(sb.q3d.stem)) + ' [16 marks + 4 SPaG]')}
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; border-top: 1.0px solid #000000; border-bottom: 1.0px solid #000000; padding: 4px 0; margin-bottom: 5px; font-family: 'Inter', sans-serif; font-size: 8.3pt; line-height: 1.26; color: #000000;">
          <div><strong>Interp 1 Recap (Full text p. 14):</strong> Political violence, right- and left-wing uprisings, and army disloyalty (Kapp Putsch) pushed Weimar close to collapse.</div>
          <div><strong>Interp 2 Recap (Full text p. 14):</strong> Economic disaster (reparations, Ruhr crisis, hyperinflation) ruined the middle class and alienated citizens more deeply.</div>
        </div>

        <div style="border-left: 3.5px solid #000000; padding: 3px 8px; font-family: 'Inter', sans-serif; font-size: 8.4pt; line-height: 1.26; color: #000000; margin-bottom: 6px;">
          <strong>Criteria &amp; Evaluation Law:</strong> Evaluate BOTH Interpretation 2 and Interpretation 1 with precise contextual knowledge, note <strong>how each historian conveys their view</strong> (tone, emphasis, chosen details), and sustain a justified verdict.
        </div>

        <table style="width: 100%; border-collapse: collapse; table-layout: fixed; border: 1.2px solid #000000; margin-bottom: 6px;">
          <thead>
            <tr style="border-bottom: 1.2px solid #000000; background: #ffffff;">
              <th style="font-family: 'Inter', sans-serif; font-size: 8.4pt; font-weight: 900; text-transform: uppercase; text-align: left; padding: 3.5px 7px; border-right: 1px solid #000000;">Support Interp 2 (Economic)</th>
              <th style="font-family: 'Inter', sans-serif; font-size: 8.4pt; font-weight: 900; text-transform: uppercase; text-align: left; padding: 3.5px 7px; border-right: 1px solid #000000;">Evaluate Interp 1 (Political)</th>
              <th style="font-family: 'Inter', sans-serif; font-size: 8.4pt; font-weight: 900; text-transform: uppercase; text-align: left; padding: 3.5px 7px;">My Criteria &amp; Verdict</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style="height: 25mm; border-right: 1px solid #000000; padding: 4px 7px; vertical-align: top;">&nbsp;</td>
              <td style="height: 25mm; border-right: 1px solid #000000; padding: 4px 7px; vertical-align: top;">&nbsp;</td>
              <td style="height: 25mm; padding: 4px 7px; vertical-align: top;">&nbsp;</td>
            </tr>
          </tbody>
        </table>

        <div style="display: flex; justify-content: space-between; align-items: baseline; font-family: 'Inter', sans-serif; font-size: 8.5pt; font-weight: 800; color: #000000;">
          <span>Begin your essay below:</span>
          <span style="font-size: 8.0pt; font-style: italic; font-weight: 600;">(Continues on Page 17 opposite &bull; extra lines pp. 18&ndash;19)</span>
        </div>
      </div>
      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
      ${renderClassicFooter(16, footerTexts[15], totalPages)}
    </div>
  </div>`;

  // PAGE 17 (RECTO): QUESTION 3(d) CONTINUED & FINAL VERDICT (2 of 2)
  const p17 = `
  <div class="page page-container recto-page interior-monochrome" id="page-17">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      ${bar('Question 3(d) Continued &bull; Final Verdict (2 of 2)', 'AO4: &nbsp;&nbsp;&nbsp;/ 16 &nbsp;|&nbsp; SPaG: &nbsp;&nbsp;/ 4 &nbsp;|&nbsp; Total: &nbsp;&nbsp;&nbsp;/ 20')}
      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; margin-bottom: 4px;"></div>
      <div style="border: 1.3px solid #000000; border-radius: 3px; padding: 5px 9px; background: #ffffff; display: flex; justify-content: space-between; align-items: center; font-family: 'Inter', sans-serif; font-size: 8.1pt; flex-shrink: 0; margin-bottom: 2px;">
        <div style="display: flex; gap: 10px; flex-wrap: wrap;">
          <strong>Level 4 Check:</strong>
          <span>[ &nbsp; ] Criteria Stated</span>
          <span>[ &nbsp; ] Both Ints &amp; How Conveyed</span>
          <span>[ &nbsp; ] Contextual Proof</span>
          <span>[ &nbsp; ] Sustained Verdict</span>
        </div>
        <div style="white-space: nowrap;">
          <strong>Signed:</strong> ________________
        </div>
      </div>
      ${renderClassicFooter(17, footerTexts[16], totalPages)}
    </div>
  </div>`;

  // PAGE 18 (VERSO): EXAM CONTINUATION & REDRAFTING (1 of 2)
  const p18 = `
  <div class="page page-container verso-page interior-monochrome" id="page-18">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      ${bar('Exam Continuation &amp; Redrafting (1 of 2)', 'Extra Lines for Q2, Q3(a), or Q3(d)')}
      <div style="display: flex; justify-content: space-between; align-items: baseline; border-bottom: 1.2px solid #000000; padding-bottom: 4px; margin-bottom: 2px; font-family: 'Inter', sans-serif; font-size: 8.8pt; font-weight: 800; color: #000000; flex-shrink: 0;">
        <span>Continuing Question #: _____________________</span>
        <span>From Page: _________</span>
      </div>
      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
      ${renderClassicFooter(18, footerTexts[17], totalPages)}
    </div>
  </div>`;

  // PAGE 19 (RECTO): EXAM CONTINUATION & REDRAFTING (2 of 2)
  const p19 = `
  <div class="page page-container recto-page interior-monochrome" id="page-19">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      ${bar('Exam Continuation &amp; Redrafting (2 of 2)', 'Extra Lines &amp; Feedback Improvements')}
      <div style="display: flex; justify-content: space-between; align-items: baseline; border-bottom: 1.2px solid #000000; padding-bottom: 4px; margin-bottom: 2px; font-family: 'Inter', sans-serif; font-size: 8.8pt; font-weight: 800; color: #000000; flex-shrink: 0;">
        <span>Question # / Feedback Target: ________________________</span>
        <span>From Page: _________</span>
      </div>
      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
      ${renderClassicFooter(19, footerTexts[18], totalPages)}
    </div>
  </div>`;

  return p12 + p13 + p14 + p15 + p16 + p17 + p18 + p19;
}

function renderSectionBPages(ktId, footerTexts, imgMap, isV3ExamLab = false) {
  if (isV3ExamLab && ktId === 'KT1') {
    return renderWeimarKt1V3SectionBPages(ktId, footerTexts, imgMap);
  }
  const sb = WEIMAR_SECTION_B[ktId];
  if (!sb) throw new Error(`Missing Section B data for ${ktId}`);

  const basePage = 16;
  const totalPages = 20;
  const q3aTariff = sb.q3a.tariff;
  const q3aFocusText = 'Evaluate Content, Provenance (Nature, Origin, Purpose), and Own Knowledge for Source B, then Source C.';
  const q3aPromptB = sb.q3a.promptB;
  const q3aPromptC = sb.q3a.promptC;
  const q3dSetupText = sb.planning3d
    ? sb.planning3d.thesisPrompt
    : 'Establish your judgment criteria, quote Interpretations 1 & 2, and apply own knowledge.';
  const bTourId = '';
  const cTourId = '';

  const p16 = `
  <div class="page page-container verso-page interior-monochrome" id="page-${basePage}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 3.5px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px; text-transform: uppercase; letter-spacing: 0.45px;">
            SECTION B: SOURCES &amp; INTERPRETATIONS CAPSTONE
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 800; text-transform: uppercase; color: #000000;">
            Key Topic ${sb.keyTopicNum} &bull; Paper 3 (32m + 4 SPaG)
          </span>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: baseline;">
          <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.2pt; color: #000000; margin: 0; font-weight: 900; line-height: 1.15;">
            ${q3aTariff}
          </h2>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; color: #000000; white-space: nowrap;">
            Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 8
          </span>
        </div>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-bottom: 4px; flex-shrink: 0;">
        ${renderSectionBSourceCard(sb.sourceB, imgMap, false, bTourId)}
        ${renderSectionBSourceCard(sb.sourceC, imgMap, false, cTourId)}
      </div>

      <div style="border-top: 1.2px solid #000000; border-bottom: 1.2px solid #000000; border-left: 3.5px solid #000000; padding: 3px 7px; background: #f4f4f5; margin-bottom: 3px; flex-shrink: 0;">
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.6pt; font-weight: 800; color: #000000; margin-bottom: 1px; line-height: 1.18;">
          ${formatMarksNowrap(esc(cleanStem(sb.q3a.stem)) + ' [8 marks]')}
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 6.4pt; color: #000000; line-height: 1.18;">
          <strong>Source Utility Focus:</strong> ${esc(q3aFocusText)}
        </div>
      </div>

      <div style="display: flex; justify-content: space-between; align-items: baseline; font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 800; color: #000000; margin-bottom: 1px; flex-shrink: 0;">
        <span>${esc(q3aPromptB)}</span>
        <span style="font-size: 6.35pt; font-style: italic;">(Source C evaluation continues on Page ${basePage + 1})</span>
      </div>

      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; margin: 1px 0 2px 0;"></div>

      ${renderClassicFooter(basePage, footerTexts[basePage - 1], totalPages)}
    </div>
  </div>`;

  const p17 = `
  <div class="page page-container recto-page interior-monochrome" id="page-${basePage + 1}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="flex: 0.78; min-height: 54mm; display: flex; flex-direction: column; margin-bottom: 5px;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2px solid #000000; padding-bottom: 2px; margin-bottom: 2px; flex-shrink: 0;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; text-transform: uppercase;">
            Question 3(a) Continued: ${esc(q3aPromptC)}
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; white-space: nowrap;">
            Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 8
          </span>
        </div>
        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
      </div>

      <div style="flex: 1.22; min-height: 0; display: flex; flex-direction: column; border-top: 2px solid #000000; padding-top: 4px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 3px; flex-shrink: 0;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px; text-transform: uppercase; letter-spacing: 0.4px;">
            Historical Interpretations 1 and 2
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 800; color: #000000;">
            AO4 &bull; How &amp; Why Historians Differ
          </span>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-bottom: 4px; flex-shrink: 0;">
          <div style="border: 1.2px solid #000000; border-radius: 3px; padding: 3.5px 6px; background: #ffffff;">
            <div style="border-bottom: 1px solid #000000; padding-bottom: 1.5px; margin-bottom: 2px;">
              <strong style="font-family: 'Inter', sans-serif; font-size: 7.0pt; text-transform: uppercase; color: #000000;">${esc(sb.interp1.tag)}</strong>
              <div style="font-family: 'Inter', sans-serif; font-size: 6.1pt; color: #333333; font-style: italic;">${esc(sb.interp1.author)}</div>
            </div>
            <div style="font-family: 'Georgia', serif; font-size: 6.95pt; line-height: 1.22; color: #000000;">${sb.interp1.text}</div>
          </div>
          <div style="border: 1.2px solid #000000; border-radius: 3px; padding: 3.5px 6px; background: #ffffff;">
            <div style="border-bottom: 1px solid #000000; padding-bottom: 1.5px; margin-bottom: 2px;">
              <strong style="font-family: 'Inter', sans-serif; font-size: 7.0pt; text-transform: uppercase; color: #000000;">${esc(sb.interp2.tag)}</strong>
              <div style="font-family: 'Inter', sans-serif; font-size: 6.1pt; color: #333333; font-style: italic;">${esc(sb.interp2.author)}</div>
            </div>
            <div style="font-family: 'Georgia', serif; font-size: 6.95pt; line-height: 1.22; color: #000000;">${sb.interp2.text}</div>
          </div>
        </div>

        <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 1.5px; gap: 8px; flex-shrink: 0;">
          <span style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.6pt; font-weight: 800; color: #000000; line-height: 1.18;">
            3(b) ${formatMarksNowrap(esc(cleanStem(sb.q3b.stem)) + ' [4 marks]')}
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; white-space: nowrap;">
            Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 4
          </span>
        </div>

        <div style="border-top: 0.8px solid #999999; border-bottom: 0.8px solid #999999; padding: 1.5px 0; font-family: 'Inter', sans-serif; font-size: 6.35pt; color: #000000; margin-bottom: 1px; flex-shrink: 0;">
          <strong>Mark Scheme Law:</strong> Name ONE main difference in overall argument, then back BOTH views with exact quotes from Interpretations 1 and 2.
        </div>

        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; margin-bottom: 2px;"></div>
      </div>

      ${renderClassicFooter(basePage + 1, footerTexts[basePage], totalPages)}
    </div>
  </div>`;

  const p18 = `
  <div class="page page-container verso-page interior-monochrome" id="page-${basePage + 2}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="flex: 0.82; min-height: 60mm; display: flex; flex-direction: column; margin-bottom: 6px;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 3px; flex-shrink: 0;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; text-transform: uppercase;">
            ${sb.q3c.tariff}
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; white-space: nowrap;">
            Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 4
          </span>
        </div>

        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.8pt; font-weight: 800; color: #000000; line-height: 1.18; margin-bottom: 2.5px; flex-shrink: 0;">
          3(c) ${formatMarksNowrap(esc(cleanStem(sb.q3c.stem)) + ' [4 marks]')}
        </div>

        <div style="border-top: 0.8px solid #999999; border-bottom: 0.8px solid #999999; padding: 2px 0; font-family: 'Inter', sans-serif; font-size: 6.45pt; color: #000000; margin-bottom: 2px; flex-shrink: 0;">
          <strong>Link Sources to Interpretations:</strong> Match Interpretation 1 to Source B or C (and Interpretation 2 to the other), explaining how contrasting source weight shapes each historian&rsquo;s view.
        </div>

        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
      </div>

      <div style="flex: 1.18; min-height: 0; display: flex; flex-direction: column; border-top: 2px solid #000000; padding-top: 4px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2.5px; flex-shrink: 0;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px; text-transform: uppercase; letter-spacing: 0.4px;">
            Question 3(d) Essay Plan &amp; Opening
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 900; color: #000000; white-space: nowrap;">
            16 Marks + 4 SPaG = 20 Marks &bull; 25 mins
          </span>
        </div>

        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.8pt; font-weight: 800; color: #000000; line-height: 1.18; margin-bottom: 2.5px; flex-shrink: 0;">
          3(d) ${formatMarksNowrap(esc(cleanStem(sb.q3d.stem)) + ' [16 marks + 4 SPaG]')}
        </div>

        <div style="background: #f4f4f5; border: 1px solid #000000; border-left: 3px solid #000000; padding: 2.5px 7px; font-family: 'Inter', sans-serif; font-size: 6.45pt; line-height: 1.18; color: #000000; margin-bottom: 2.5px; flex-shrink: 0;">
          <strong>Criteria &amp; Evaluation Law:</strong> ${esc(q3dSetupText)}
        </div>

        <div style="border-top: 0.8px solid #999999; border-bottom: 0.8px solid #999999; padding: 1.5px 0; font-family: 'Inter', sans-serif; font-size: 6.35pt; color: #000000; margin-bottom: 1px; display: flex; justify-content: space-between; flex-shrink: 0;">
          <span><strong>Plan criteria, quotes &amp; begin Paragraph 1 below:</strong></span>
          <span style="font-style: italic;">(Essay continues on Page ${basePage + 3})</span>
        </div>

        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; margin-bottom: 2px;"></div>
      </div>

      ${renderClassicFooter(basePage + 2, footerTexts[basePage + 1], totalPages)}
    </div>
  </div>`;

  const p19 = `
  <div class="page page-container recto-page interior-monochrome" id="page-${basePage + 3}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 2.5px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; text-transform: uppercase;">
            Question 3(d) Continued &bull; Evaluative Essay [16 + 4 SPaG]
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; white-space: nowrap;">
            AO4: &nbsp;&nbsp;&nbsp; / 16 &nbsp;|&nbsp; SPaG: &nbsp;&nbsp; / 4 &nbsp;|&nbsp; Total: &nbsp;&nbsp;&nbsp; / 20
          </span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.2pt; font-weight: 800; color: #000000; margin-bottom: 2px; line-height: 1.18;">
          ${esc(cleanStem(sb.q3d.stem))}
        </div>
      </div>

      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; margin: 1px 0 3px 0;"></div>

      <div style="border: 1.2px solid #000000; border-radius: 3px; padding: 3px 7px; background: #ffffff; display: flex; justify-content: space-between; align-items: center; font-family: 'Inter', sans-serif; font-size: 6.45pt; flex-shrink: 0; margin-bottom: 2px;">
        <div style="display: flex; gap: 7px;">
          <strong>Band 4 Check:</strong>
          <span>[ &nbsp; ] Criteria Stated</span>
          <span>[ &nbsp; ] Both Ints Quoted</span>
          <span>[ &nbsp; ] Contextual Proof</span>
          <span>[ &nbsp; ] Sustained Verdict</span>
        </div>
        <div>
          <strong>Signed:</strong> ___________________
        </div>
      </div>

      ${renderClassicFooter(basePage + 3, footerTexts[basePage + 2], totalPages)}
    </div>
  </div>`;

  return p16 + p17 + p18 + p19;
}

// ============================================================================
// PAGE 20: EDITORIAL OUTSIDE BACK COVER (10-Q TRACKER + DIRT + ANCHOR DATES)
// ============================================================================
function renderWeimarBackCover(ktId, ktMeta, cfgs, footerText, isV3ExamLab = false, totalPages = 20) {
  const ktNum = ktMeta.keyTopicNum;
  const c = COVER_DETAILS[ktId];
  return renderGcseEditorialBackCover({
    unitId: 'weimar_nazi_germany',
    examCode: 'Edexcel GCSE (1HI0/31)',
    keyTopicNum: ktNum,
    title: ktMeta.title,
    examGuideKey: 'edexcel_p3',
    lessons: (cfgs || []).map((cfg, idx) => ({
      ...cfg,
      code: `KT${ktNum}.${cfg.lessonNum}`,
      enquiryQuestion: (LESSON_MAP[cfg.id] && LESSON_MAP[cfg.id].enquiry) || cfg.enquiryQuestion || '',
      startPage: isV3ExamLab ? 4 + idx * 2 : 4 + idx * 3,
      endPage: isV3ExamLab ? 5 + idx * 2 : 6 + idx * 3,
    })),
    anchorDates: (c && c.anchorDates) || [],
    totalPages,
    footerHtml: renderClassicFooter(totalPages, footerText, totalPages),
  });
}

function buildWeimarKeyTopicWorkbook(ktId, imgMap = {}) {
  const ktMeta = WEIMAR_KEY_TOPICS_METADATA[ktId];
  if (!ktMeta) throw new Error(`Unknown Key Topic ID: ${ktId}`);

  const isV3ExamLab = true;
  const totalPages = 12;
  const footers = WEIMAR_V3_FOOTERS[ktId];
  const ktNum = ktMeta.keyTopicNum;
  const enquiryConfigs = WEIMAR_ENQUIRY_CONFIGS[ktId] || [];

  let html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Key Topic ${ktNum}: ${esc(ktMeta.title)} — Pupil Workbook (12-Page Skills Edition, 1HI0/31)</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=Playfair+Display:ital,wght@0,700;0,800;0,900;1,700;1,800&display=swap" rel="stylesheet">
  ${GOLDEN_STYLE}
  ${WNG_EXTRA_STYLE}
</head>
<body>
`;

  html += renderWeimarFrontCover(ktId, ktMeta, footers[0], imgMap, totalPages);
  html += renderTimelineSpread(ktId, ktNum, footers, totalPages);

  enquiryConfigs.forEach((cfg, idx) => {
    const lessonData = LESSON_MAP[cfg.id];
    if (!lessonData) throw new Error(`Missing lesson data for ${cfg.id}`);

    if (isV3ExamLab) {
      const spinePageNum = 4 + idx * 2;
      const labPageNum = spinePageNum + 1;
      html += renderEnquirySpinePage(cfg, lessonData, ktNum, spinePageNum, footers[spinePageNum - 1], true, totalPages);
      html += renderWeimarV3ExamLabRecto(cfg, lessonData, ktNum, labPageNum, footers[labPageNum - 1], imgMap, totalPages);
    } else {
      const spinePageNum = 4 + idx * 3;
      const qPart1PageNum = spinePageNum + 1;
      const qPart2PageNum = spinePageNum + 2;
      html += renderEnquirySpinePage(cfg, lessonData, ktNum, spinePageNum, footers[spinePageNum - 1], false, totalPages);
      html += renderModulePage2(cfg, ktNum, idx, spinePageNum, qPart1PageNum, footers[qPart1PageNum - 1]);
      html += renderModulePage3(cfg, ktNum, qPart2PageNum, footers[qPart2PageNum - 1]);
    }
  });

  if (!isV3ExamLab) {
    html += renderSectionBPages(ktId, footers, imgMap, false);
  }
  html += renderWeimarBackCover(ktId, ktMeta, enquiryConfigs, footers[totalPages - 1], isV3ExamLab, totalPages);

  html += `
  <script>
    function autoFillWritingLines() {
      // Absorb remainder px (> 18px) into [data-v3-step1] bottom padding so every 8.5mm line stays exact with <= 18px footer gap
      document.querySelectorAll('.page').forEach(function (pg) {
        var step1 = pg.querySelector('[data-v3-step1]');
        var lineBoxes = pg.querySelectorAll('[data-auto-lines]');
        if (step1 && !step1.dataset.baseMarginSaved) {
          step1.dataset.baseMarginBottom = String(parseFloat(window.getComputedStyle(step1).marginBottom) || 5);
          step1.dataset.baseMarginSaved = '1';
        }
        if (step1) {
          step1.style.marginBottom = step1.dataset.baseMarginBottom + 'px';
        }
        if (step1 && lineBoxes.length > 0) {
          var lineHPx0 = parseFloat(lineBoxes[0].dataset.lineHeight || '8.5') * (96 / 25.4);
          var totalRem = 0;
          lineBoxes.forEach(function (lb) {
            var h = lb.clientHeight;
            totalRem += Math.max(0, h - Math.floor(h / lineHPx0) * lineHPx0);
          });
          if (totalRem > 14) {
            var addPx = Math.min(22, Math.max(0, Math.ceil(totalRem - 10)));
            step1.style.marginBottom = (parseFloat(step1.dataset.baseMarginBottom) + addPx) + 'px';
          }
        }
      });

      document.querySelectorAll('[data-auto-lines]').forEach(function (el) {
        el.innerHTML = '';
        var availablePx = el.clientHeight;
        var lineHMm = parseFloat(el.dataset.lineHeight || '8.5');
        var lineHPx = lineHMm * (96 / 25.4);
        var count = Math.max(1, Math.floor(availablePx / lineHPx));
        var workedCue = el.dataset.workedCue || '';
        var workedMargin = el.dataset.workedMargin || '16';
        var workedNote = el.dataset.workedNote || '';
        var rows = [];
        for (var i = 0; i < count; i++) {
          if (i === 0 && workedNote) {
            rows.push(
              '<div class="task-line wb-ruled-line" style="height: ' + lineHMm + 'mm; flex: none; display: flex; align-items: flex-end; padding-bottom: 2px; font-family: Inter, sans-serif; font-style: italic; color: #334155;">' +
                '<span style="width: ' + workedMargin + 'mm; flex-shrink: 0; padding: 0 4px 0 0; font-size: ' + (workedMargin === '26' ? '7.6pt' : '5.9pt') + '; font-weight: 800; color: #000000; white-space: nowrap; overflow: hidden;">' +
                workedCue +
                '</span>' +
                '<span style="flex: 1; padding: 0 6px; font-size: ' + (workedMargin === '26' ? '7.9pt' : '6.75pt') + '; font-weight: 600; white-space: nowrap; overflow: hidden;">' +
                workedNote +
                '</span></div>'
            );
          } else {
            rows.push('<div class="task-line wb-ruled-line" style="height: ' + lineHMm + 'mm; flex: none;"></div>');
          }
        }
        el.innerHTML = rows.join('');
      });
    }
    ${getCoverAutoFitScript()}
    ${getGcseBackCoverCustomizerScript()}
    function runWorkbookLayoutPass() {
      autoFitCoverTypography();
      autoFillWritingLines();
    }
    window.addEventListener('DOMContentLoaded', runWorkbookLayoutPass);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(runWorkbookLayoutPass);
    }
    if (document.readyState !== 'loading') runWorkbookLayoutPass();
  </script>
</body>
</html>`;

  return html;
}

async function compileAll() {
  const arg = process.argv[2] || 'all';
  const targets = arg.toLowerCase() === 'all' ? ['KT1', 'KT2', 'KT3', 'KT4'] : [arg.toUpperCase()];
  const imgMap = await buildCompressedImageMap(collectRequiredImages(targets));

  const chromePath =
    process.env.PUPPETEER_EXECUTABLE_PATH ||
    (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
      ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
      : undefined);

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: chromePath,
    args: ['--allow-file-access-from-files', '--no-sandbox', '--disable-setuid-sandbox'],
  });

  const compiledPdfs = [];
  const combinedBodyChunks = [];

  try {
    for (const kt of targets) {
      const html = buildWeimarKeyTopicWorkbook(kt, imgMap);
      const pubHtml = path.join(ROOT, 'public', 'units', 'weimar_nazi_germany', `pupil_workbook_${kt}.html`);
      const unitHtml = path.join(ROOT, 'units', 'weimar_nazi_germany', `pupil_workbook_${kt}.html`);
      fs.mkdirSync(path.dirname(pubHtml), { recursive: true });
      fs.mkdirSync(path.dirname(unitHtml), { recursive: true });
      fs.writeFileSync(pubHtml, html, 'utf8');
      fs.writeFileSync(unitHtml, html, 'utf8');

      const bodyInner = ((html.match(/<body>([\s\S]*?)<script>/) || [])[1] || '').replace(
        /id="page-(\d+)"/g,
        `id="${kt}-page-$1"`,
      );
      combinedBodyChunks.push(bodyInner);

      const page = await browser.newPage();
      await page.goto('file:///' + pubHtml.replace(/\\/g, '/'), { waitUntil: 'networkidle0', timeout: 60000 });
      await page.evaluateHandle('document.fonts.ready');
      await page.evaluate(() => {
        if (typeof window.autoFitCoverTypography === 'function') window.autoFitCoverTypography();
        if (typeof window.autoFillWritingLines === 'function') window.autoFillWritingLines();
      });

      const checkOverflowsScript = path.join(ROOT, 'scripts', 'check_overflows.cjs');
      execSync(`node "${checkOverflowsScript}" "${pubHtml}" --strict`, { stdio: 'inherit' });

      const pdfPath = path.join(ROOT, 'public', 'pdfs', `weimar_nazi_germany_pupil_workbook_${kt}.pdf`);
      fs.mkdirSync(path.dirname(pdfPath), { recursive: true });
      const pdfBuf = await page.pdf({
        format: 'A4',
        printBackground: true,
        preferCSSPageSize: true,
        timeout: 120000,
      });
      const tmpPdf = pdfPath + '.tmp';
      fs.writeFileSync(tmpPdf, pdfBuf);
      try { fs.unlinkSync(pdfPath); } catch {}
      fs.renameSync(tmpPdf, pdfPath);
      await page.close();

      const unitPdfMirror = path.join(ROOT, 'public', 'units', 'weimar_nazi_germany', `workbook_${kt}.pdf`);
      fs.copyFileSync(pdfPath, unitPdfMirror);

      const pdfBytes = fs.readFileSync(pdfPath);
      const sizeMiB = pdfBytes.length / (1024 * 1024);
      const parsed = await pdfParse(pdfBytes);
      const expPages = 12;
      if (parsed.numpages !== expPages) {
        throw new Error(`❌ Skia Spillover on ${kt}: got ${parsed.numpages} pages (expected ${expPages})!`);
      }
      if (sizeMiB >= 24) {
        throw new Error(`❌ PDF Size Gate failed on ${kt}: ${sizeMiB.toFixed(2)} MiB >= 24 MiB!`);
      }
      compiledPdfs.push(pdfPath);
      console.log(`✅ Compiled & Verified ${kt}: ${parsed.numpages}/${expPages} pages, ${sizeMiB.toFixed(2)} MiB, 0px overflow -> ${pdfPath}`);
    }
  } finally {
    await browser.close();
  }

  const allKts = ['KT1', 'KT2', 'KT3', 'KT4'];
  const allKtPdfPaths = allKts.map((k) => path.join(ROOT, 'public', 'pdfs', `weimar_nazi_germany_pupil_workbook_${k}.pdf`));
  const shouldMergeMaster =
    targets.length === 4 || (targets.includes('KT1') && allKtPdfPaths.every((p) => fs.existsSync(p)));

  if (shouldMergeMaster) {
    const mergedPdf = await PDFDocument.create();
    const expectedMasterPages = 48; // 4 × 12 pages (Skills-First GCSE v3)
    for (const p of allKtPdfPaths) {
      const doc = await PDFDocument.load(fs.readFileSync(p));
      const copied = await mergedPdf.copyPages(doc, doc.getPageIndices());
      copied.forEach((pg) => mergedPdf.addPage(pg));
    }
    const masterBytes = await mergedPdf.save({ useObjectStreams: true });
    const masterPdfPath = path.join(ROOT, 'public', 'pdfs', 'weimar_nazi_germany_pupil_workbook_MASTER.pdf');
    const masterLowerPath = path.join(ROOT, 'public', 'pdfs', 'weimar_nazi_germany_pupil_workbook_master.pdf');
    const canonicalPdfPath = path.join(ROOT, 'public', 'pdfs', 'weimar_nazi_germany_pupil_workbook.pdf');
    for (const destPath of [masterPdfPath, masterLowerPath, canonicalPdfPath]) {
      const tmpDest = destPath + '.tmp';
      fs.writeFileSync(tmpDest, masterBytes);
      try { fs.unlinkSync(destPath); } catch {}
      fs.renameSync(tmpDest, destPath);
    }

    const masterMiB = masterBytes.length / (1024 * 1024);
    const masterParsed = await pdfParse(fs.readFileSync(masterPdfPath));
    if (masterParsed.numpages !== expectedMasterPages) {
      throw new Error(`❌ Master Workbook expected ${expectedMasterPages} pages, got ${masterParsed.numpages}`);
    }
    if (masterMiB >= 18) {
      throw new Error(`❌ Master Workbook PDF too heavy: ${masterMiB.toFixed(2)} MiB >= 18 MiB`);
    }

    if (targets.length === 4) {
      const sampleHtml = fs.readFileSync(path.join(ROOT, 'public', 'units', 'weimar_nazi_germany', 'pupil_workbook_KT1.html'), 'utf8');
      const headPart = sampleHtml
        .split('<body>')[0]
        .replace(/Key Topic 1:[^<]*/, `Weimar and Nazi Germany, 1918–1939 — Complete Master Pupil Workbook (KT1–KT4 • ${expectedMasterPages} Pages)`);
      const tailPart = '  <script>' + sampleHtml.split('<script>')[1];
      const masterHtml = `${headPart}<body>\n${combinedBodyChunks.join('\n')}\n${tailPart}`;
      fs.writeFileSync(path.join(ROOT, 'public', 'units', 'weimar_nazi_germany', 'pupil_workbook.html'), masterHtml, 'utf8');
      fs.writeFileSync(path.join(ROOT, 'units', 'weimar_nazi_germany', 'pupil_workbook.html'), masterHtml, 'utf8');
    } else {
      const ktHtmlChunks = allKts.map((k) => {
        const raw = fs.readFileSync(path.join(ROOT, 'public', 'units', 'weimar_nazi_germany', `pupil_workbook_${k}.html`), 'utf8');
        return ((raw.match(/<body>([\s\S]*?)<script>/) || [])[1] || '').replace(/id="page-(\d+)"/g, `id="${k}-page-$1"`);
      });
      const sampleHtml = fs.readFileSync(path.join(ROOT, 'public', 'units', 'weimar_nazi_germany', 'pupil_workbook_KT1.html'), 'utf8');
      const headPart = sampleHtml
        .split('<body>')[0]
        .replace(/Key Topic 1:[^<]*/, `Weimar and Nazi Germany, 1918–1939 — Complete Master Pupil Workbook (KT1–KT4 • ${expectedMasterPages} Pages)`);
      const tailPart = '  <script>' + sampleHtml.split('<script>')[1];
      const masterHtml = `${headPart}<body>\n${ktHtmlChunks.join('\n')}\n${tailPart}`;
      fs.writeFileSync(path.join(ROOT, 'public', 'units', 'weimar_nazi_germany', 'pupil_workbook.html'), masterHtml, 'utf8');
      fs.writeFileSync(path.join(ROOT, 'units', 'weimar_nazi_germany', 'pupil_workbook.html'), masterHtml, 'utf8');
    }

    console.log(
      `✅ Merged & Verified Master Pupil Workbook: ${masterParsed.numpages}/${expectedMasterPages} pages, ${masterMiB.toFixed(2)} MiB -> ${masterPdfPath}`,
    );
  }
}

module.exports = {
  COVER_DETAILS,
  WEIMAR_SPINE_CANVAS,
  buildWeimarKeyTopicWorkbook,
  compileAll,
};

if (require.main === module) {
  compileAll().catch((err) => {
    console.error('❌ Fatal error in Weimar workbook generator:', err);
    process.exit(1);
  });
}
