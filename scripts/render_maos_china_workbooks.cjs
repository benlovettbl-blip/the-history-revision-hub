/**
 * History Revision Hub — Gold-Standard Two-Page Spread Pupil Workbook Engine
 *
 * Target: Mao's China, 1945–76 (Pearson Edexcel GCSE Paper 3, Option 32 • 1HI0/32)
 * Compiles FOUR 20-Page Colour-Cover Monochrome-Interior Booklets (KT1–KT4)
 * AND the 80-Page Combined Master Workbook (`maos_china_pupil_workbook_MASTER.pdf`):
 *   - KT1: Establishing Communist Rule, 1945–57 (20p)
 *   - KT2: Agriculture and Industry, 1949–65 (20p)
 *   - KT3: The Cultural Revolution and Its Aftermath, 1966–76 (20p)
 *   - KT4: Social and Cultural Changes, 1949–76 (20p)
 *
 * Gold Standard Invariants Enforced:
 *   - Single-layer mirrored narrow margins (@page margin: 0; verso 7/9/7/6mm; recto 7/6/7/9mm)
 *   - Split-column colour Front Cover (Eyes-First verified art, auto-sized Lora blurb >= 9pt,
 *     untruncated Pearson 1HI0/32 Topic Checklist via getCoverAutoFitScript(), 4-card Paper 3 Exam Guide)
 *   - Pure #000000 monochrome interior + Natural Earth GIS Era Atlas inside each KT Timeline Spread
 *   - Open Exercise-Book Verso Spines (16mm margin rule + data-auto-lines 8.5mm + 10-term shuffled vocab grid)
 *   - Stage 1 worked historian shorthand ONLY on KT1 Lesson 1 (Page 4)
 *   - Borderless open 8.5mm handwriting lines + unboxed bold Mark labels on all Recto & Section B pages
 *   - Page 20 Outside Back Cover & Expanded Assessment Record via renderGcseEditorialBackCover
 *   - Strict check_overflows.cjs --strict + pdf-parse (20/20p & 80/80p) + < 20 MiB Master PDF gate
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
  getCoverAutoFitScript,
} = require('./components/render_standard_cover.cjs');
const {
  renderGcseEditorialBackCover,
  getGcseBackCoverCss,
  getGcseBackCoverCustomizerScript,
} = require('./components/render_gcse_editorial_back_cover.cjs');
const {
  MAOS_CHINA_FOOTERS,
  MAOS_CHINA_KEY_TOPICS_METADATA,
} = require('./components/maos_china_workbook_metadata.cjs');
const { MAOS_CHINA_ENQUIRY_CONFIGS } = require('./components/maos_china_enquiry_configs.cjs');
const MAOS_CHINA_SECTION_B = require('./components/maos_china_section_b_data.cjs');

const ROOT = path.resolve(__dirname, '..');
const HUB_BASE = 'https://historyrevisionhub.co.uk';

const SPEC_JSON = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'public', 'data', 'specifications', 'paper3_32_maos_china.json'), 'utf8'),
);
const UNIT_DATA = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'data', 'maos_china.json'), 'utf8'),
);
const LESSON_MAP = {};
(UNIT_DATA.lessons || []).forEach((l, i) => {
  const ktNum = Math.floor(i / 4) + 1;
  const localNum = (i % 4) + 1;
  LESSON_MAP[l.id] = l;
  LESSON_MAP[`lesson_${ktNum}_${localNum}`] = l;
});

const cmeGoldenSrc = fs.readFileSync(path.join(__dirname, 'components', 'render_cme_golden_booklet.cjs'), 'utf8');
const styleBlockMatch = cmeGoldenSrc.match(/<style>[\s\S]*?<\/style>/);
if (!styleBlockMatch) throw new Error('Could not extract CSS from render_cme_golden_booklet.cjs');
const GOLDEN_STYLE = styleBlockMatch[0];

const MC_EXTRA_STYLE = `
  <style>
    .task-line, .wb-ruled-line, .cornell-row {
      height: 8.5mm !important;
      flex: none !important;
      border-bottom: 1.0px solid #000000;
      width: 100%;
      margin: 0;
      box-sizing: border-box;
    }
    svg g {
      opacity: 1 !important;
    }
    .exam-provenance-pill {
      font-family: 'Inter', sans-serif;
      font-size: 5.9pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.3px;
      padding: 1px 5px;
      border-radius: 2px;
      border: 1.2px solid #000000;
      background: #ffffff;
      color: #000000;
      white-space: nowrap;
      display: inline-block;
    }
    .exam-provenance-pill.forecast {
      background: #000000;
      color: #ffffff;
    }
    .exam-provenance-pill.unexamined {
      background: #f4f4f5;
      color: #000000;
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
    .replace(/\s*\[\d+\s*marks?(?:\s*\+\s*4(?:\s*marks?)?\s*SPaG)?\]\s*$/i, '')
    .trim();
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
    .split(/\s*(?:•|&bull;)\s*/)
    .map((s) => s.trim())
    .filter(Boolean);
  const ten = raw.slice(0, 10);
  if (ten.length < 10) return ten;
  return SHUFFLE_ORDER.map((i) => ten[i]).filter(Boolean);
}

const PROVENANCE_PILL_ROTATION = [
  { cls: 'forecast', text: 'High-Yield Focus' },
  { cls: 'unexamined', text: 'Specification Target' },
  { cls: 'forecast', text: 'High-Yield Focus' },
  { cls: 'unexamined', text: 'Specification Target' },
];

const ATLAS_BY_KT = {
  KT1: {
    svgPath: '/images/maos_china/atlas/maos_china_era_1_civil_war_1945_59.svg',
    caption: 'Cartographic Reference: Yan’an, Huaihai Campaign, Beijing, Shanghai, Tibet & Yalu River Front (1945–59)',
  },
  KT2: {
    svgPath: '/images/maos_china/atlas/maos_china_era_2_economy_famine_1949_65.svg',
    caption: 'Cartographic Reference: Anshan Steel, Five-Year Plan Sites, Xinyang & Sichuan Great Famine Belt (1949–65)',
  },
  KT3: {
    svgPath: '/images/maos_china/atlas/maos_china_era_3_cultural_rev_1966_76.svg',
    caption: 'Cartographic Reference: Tiananmen Rallies, Shanghai January Storm, Wuhan & Youth Rustication Routes (1966–76)',
  },
  KT4: {
    svgPath: '/images/maos_china/atlas/maos_china_era_4_life_society_1949_76.svg',
    caption: 'Cartographic Reference: Dazhai Model Brigade, Qingdao Mills, Qinghai Laogai & Lhasa Faith Centres (1949–76)',
  },
};

const COVER_DETAILS = {
  KT1: {
    imgRel: '/images/maos_china/cover_kt1_civil_war.jpg',
    isLandscape: true,
    alt: 'People’s Liberation Army columns marching through Beijing’s West Gate in 1949',
    title: 'People’s Liberation Army Entering Beijing Through the West Gate',
    photographer: 'Archival Press Photograph',
    date: '1949',
    repository: 'Archival Collection (Public Domain)',
    heading: 'From Civil War Victory to One-Party State',
    para1:
      'When ceasefire talks collapsed in 1946, disciplined People’s Liberation Army encirclements at Liaoshen and Huaihai—alongside rural land redistribution and runaway Nationalist hyperinflation—carried Mao Zedong to Beijing’s Tiananmen gate to proclaim the People’s Republic of China on 1 October 1949.',
    para2:
      'Across 1949–57, Beijing secured Tibet, fought US forces to a stalemate across Korea’s Yalu River, launched Three-Antis and Five-Antis purges, and reversed the brief 1957 Hundred Flowers openness into the sweeping Anti-Rightist crackdown.',
    discussionPrompt:
      'Did Mao and the CCP secure China mainly through popular reforms and Korean War patriotism, or through relentless terror and mass purges?',
    anchorDates: [
      { date: '1946–Jan 1949', event: 'Civil War resumes; PLA wins Liaoshen & Huaihai encirclements' },
      { date: '1 Oct 1949', event: 'Mao proclaims the People’s Republic of China atop Tiananmen' },
      { date: 'Oct 1950', event: 'PLA enters Tibet and crosses Yalu River into Korean War' },
      { date: '1951–1952', event: 'Suppression of Counter-Revolutionaries, Three-Antis & Five-Antis' },
      { date: 'Sep 1954', event: 'First PRC Constitution adopted; Gao Gang & Rao Shushi purged' },
      { date: 'May–Jun 1957', event: 'Hundred Flowers backlash launches Anti-Rightist Laogai exiles' },
    ],
  },
  KT2: {
    imgRel: '/images/maos_china/cover_kt2_economy_glf.jpg',
    isLandscape: true,
    alt: 'Rural backyard steel furnaces built during the 1958 Great Leap Forward campaign',
    title: 'Village Backyard Steel Furnaces During the Great Leap Forward',
    photographer: 'Archival Documentary Photograph',
    date: '1958',
    repository: 'Archival Collection (Public Domain)',
    heading: 'Utopian Ambition, Famine & Recovery',
    para1:
      'Following the 1950 Agrarian Reform Law, Speak Bitterness meetings smashed village landlordism before Mao rushed 95% of farm households into collectives by 1956—while $300m Soviet loans drove heavy industrial growth in the First Five-Year Plan.',
    para2:
      'Rejecting Soviet planning in 1958, Mao hurled villagers into 26,000 People’s Communes and 600,000 backyard furnaces. False grain quotas, Lysenko errors, and Peng Dehuai’s purge triggered the Great Famine until Liu Shaoqi and Deng Xiaoping revived private plots.',
    discussionPrompt:
      'Was the catastrophic 1959–62 Great Famine driven primarily by Mao’s utopian ideological blind spots, or by terrified local officials fabricating grain figures?',
    anchorDates: [
      { date: 'Jun 1950', event: 'Agrarian Reform Law launches Speak Bitterness land division' },
      { date: '1953–1957', event: 'First Five-Year Plan quadruples steel with Soviet engineers' },
      { date: 'Jul 1955–1956', event: 'Enforced collectivisation absorbs 95% into Higher-Stage APCs' },
      { date: 'May 1958', event: 'Great Leap Forward launches Communes & 600,000 steel furnaces' },
      { date: 'Jul 1959–1962', event: 'Lushan purge of Peng Dehuai deepens deadly rural Great Famine' },
      { date: '1961–1965', event: 'Liu Shaoqi & Deng Xiaoping close mess halls & restore private plots' },
    ],
  },
  KT3: {
    imgRel: '/images/maos_china/cover_kt3_cultural_rev.jpg',
    isLandscape: true,
    alt: 'Crowds of teenage Red Guards waving Little Red Books during a 1966 Beijing rally',
    title: 'Red Guards Assembled Beneath Chairman Mao Banners in Beijing',
    photographer: 'China Pictorial / State Press',
    date: '1966',
    repository: 'Archival Collection (Public Domain)',
    heading: 'Teenage Rebellion, Terror & Succession',
    para1:
      'Fearful that Liu Shaoqi and Deng Xiaoping were slipping toward "revisionism," Mao bypassed the Politburo in May 1966 and mobilised eleven million teenage Red Guards to smash the Four Olds, terrorise teachers, and topple Party committees.',
    para2:
      'Armed anarchy across Wuhan forced PLA troops to exile seventeen million city youths ("Up to the Mountains") as Liu died in prison. Lin Biao’s 1971 plane crash and Nixon’s 1972 summit preceded Mao’s death and the 1976 arrest of the Gang of Four.',
    discussionPrompt:
      'Did Mao launch the Cultural Revolution mainly to protect revolutionary socialism, or to destroy Liu Shaoqi and win back personal control of China?',
    anchorDates: [
      { date: 'Nov 1965', event: 'Radical attack on Wu Han’s play opens Cultural Revolution' },
      { date: 'May–Aug 1966', event: 'May Sixteenth Circular & Red August smash Four Olds' },
      { date: 'Jan 1967', event: 'Shanghai January Storm & factional fighting grip Chinese cities' },
      { date: '1968–1969', event: '17m urban youths exiled; purged President Liu Shaoqi dies in prison' },
      { date: 'Sep 1971–Feb 1972', event: 'Lin Biao dies in Mongolia crash; US President Nixon visits Mao' },
      { date: 'Sep–Oct 1976', event: 'Mao Zedong dies; Hua Guofeng arrests Jiang Qing & Gang of Four' },
    ],
  },
  KT4: {
    imgRel: '/images/maos_china/cover_kt4_life_society.jpg',
    isLandscape: true,
    alt: 'Chinese women voting at local polls in 1953 following the 1950 New Marriage Law',
    title: 'Chinese Women Casting Votes in Grass-Roots Elections',
    photographer: 'Archival State Press',
    date: '1953',
    repository: 'Archival Collection (Public Domain)',
    heading: 'Daily Transformation Under State Control',
    para1:
      'The 1950 Marriage Law outlawed arranged matches, foot-binding, and concubinage, sending women into paid mills like Hao Jianxiu’s—yet female politicians remained scarce at the top as rural patriarchy and an exhausting "double burden" endured.',
    para2:
      'Simplified Pinyin reading and 1.5 million village Barefoot Doctors doubled Chinese life expectancy to ~65 by 1976—even as 1966 school closures scarred universities, Eight Model Operas ruled theatre, and harsh campaigns closed religious sanctuaries.',
    discussionPrompt:
      'How far did Mao’s rule genuinely liberate ordinary women, villagers, and patients between 1949 and 1976 despite Cultural Revolution repression?',
    anchorDates: [
      { date: 'May 1950', event: 'New Marriage Law ends arranged marriage & expands divorce rights' },
      { date: '1950s', event: 'Winter literacy classes & simplified Pinyin spread basic reading' },
      { date: 'Mar 1959', event: 'Tibetan Uprising crushed; Buddhist monasteries suppressed' },
      { date: '1964–1965', event: 'Little Red Book distributed; June 26 Directive creates Barefoot Doctors' },
      { date: '1966–1976', event: 'Universities closed ("Lost Generation"); Eight Model Operas enforced' },
      { date: 'By 1976', event: 'Life expectancy climbs from ~35 to ~65 amidst underground faith' },
    ],
  },
};

function sanitizeArchiveText(s) {
  return String(s || '')
    .replace(/\s*\(Accession[^)]*\)/gi, '')
    .replace(/\s*\((?:Shelfmark|Catalogue|Ref)[^)]*\)/gi, '')
    .trim();
}

function collectRequiredImages(ktList) {
  const set = new Set();
  for (const ktId of ktList) {
    if (COVER_DETAILS[ktId]) set.add(COVER_DETAILS[ktId].imgRel);
    if (ATLAS_BY_KT[ktId]) set.add(ATLAS_BY_KT[ktId].svgPath);
    const sb = MAOS_CHINA_SECTION_B[ktId];
    if (sb && sb.sourceB && sb.sourceB.image) set.add(sb.sourceB.image);
    if (sb && sb.sourceC && sb.sourceC.image) set.add(sb.sourceC.image);
    for (const cfg of MAOS_CHINA_ENQUIRY_CONFIGS[ktId] || []) {
      if (cfg.fourMark && cfg.fourMark.sourceImage) {
        set.add(cfg.fourMark.sourceImage);
      }
    }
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
    if (diskPath.toLowerCase().endsWith('.svg')) {
      const svgText = fs.readFileSync(diskPath, 'utf8');
      map[rel] = `data:image/svg+xml;base64,${Buffer.from(svgText, 'utf8').toString('base64')}`;
      continue;
    }
    const buf = await sharp(diskPath)
      .flatten({ background: '#ffffff' })
      .resize({ width: 900, height: 900, fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 80, mozjpeg: true })
      .toBuffer();
    map[rel] = `data:image/jpeg;base64,${buf.toString('base64')}`;
  }
  return map;
}

function buildOption32SpecBox(ktNum) {
  const section = SPEC_JSON.sections.find((s) => s.keyTopicNumber === ktNum);
  if (!section) throw new Error(`Missing Option 32 spec section for KT ${ktNum}`);
  return {
    title: `Pearson Edexcel Specification Topic Checklist (1HI0/32) &bull; Key Topic ${ktNum}`,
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

function renderMaosChinaFrontCover(ktId, ktMeta, footerText, imgMap) {
  const ktNum = ktMeta.keyTopicNum;
  const c = COVER_DETAILS[ktId];
  const coverB64 = imgMap[c.imgRel];
  const specBox = buildOption32SpecBox(ktNum);
  const specCount = specBox.subtopics.reduce((acc, st) => acc + (st.items || []).length, 0);

  const specRowsHtml = specBox.subtopics
    .map((sub, sIdx) => {
      const hdr = `
        <tr class="spec-chk-subrow" style="background: #f1f5f9; border-bottom: 1px solid #cbd5e1; border-top: ${sIdx > 0 ? '1.1px solid #0f284e' : 'none'};">
          <td colspan="3" class="spec-chk-subhdr" style="padding: 2.2px 8px; font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px; color: #0f284e;">
            ${ktNum}.${sIdx + 1} &bull; ${esc(sub.title)}
          </td>
        </tr>`;
      const items = (sub.items || [])
        .map(
          (pt) => `
        <tr style="border-bottom: 0.75px solid #e2e8f0; background: #ffffff;">
          <td class="spec-chk-item" style="padding: 2.2px 8px; font-family: 'Inter', sans-serif; font-size: 8.3pt; line-height: 1.18; color: #0f172a; border-right: 1px solid #cbd5e1;">${esc(pt)}</td>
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
  const titlePt = fullTitle.length > 52 ? '16.5pt' : '18.2pt';

  return `
  <div class="page page-container recto-page" id="page-1">
    <div class="page-body-full" style="display: flex; flex-direction: column; justify-content: space-between; height: 100%; gap: 3.5px;">

      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #0f284e; padding-bottom: 3px; flex-shrink: 0;">
        <span data-department-name="The History Department" style="font-family: 'Inter', sans-serif; font-size: 8.5pt; font-weight: 900; letter-spacing: 0.45px; text-transform: uppercase; color: #0f284e;">
          <span class="school-brand-target">The History Department</span> &bull; The History Revision Hub
        </span>
        <span style="font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 800; text-transform: uppercase; color: #0f284e;">
          Edexcel GCSE (1HI0/32) &bull; Paper 3: Modern Depth Study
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
          Key Topic ${ktNum} &bull; ${esc(ktMeta.dateRange)} &bull; 20-Page Pupil Workbook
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
                  Mao’s China, 1945–76 Overview
                </span>
                <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; color: #0f284e; background: #f1f5f9; padding: 1px 6px; border-radius: 2px;">
                  ${esc(ktMeta.dateRange)}
                </span>
              </div>
              <h2 class="cover-overview-heading" style="font-family: 'Playfair Display', Georgia, serif; font-size: 12.0pt; font-weight: 900; color: #0f284e; margin: 0 0 3.5px 0; line-height: 1.12;">
                ${esc(c.heading)}
              </h2>
              <p class="cover-blurb-p" style="font-family: 'Lora', Georgia, serif; font-size: 9.8pt; line-height: 1.38; color: #1e293b; margin: 0 0 4px 0;">
                ${esc(c.para1)}
              </p>
              <p class="cover-blurb-p" style="font-family: 'Lora', Georgia, serif; font-size: 9.8pt; line-height: 1.38; color: #1e293b; margin: 0;">
                ${esc(c.para2)}
              </p>
            </div>
            <div data-cover-key-question style="border-left: 3.4px solid #b91c1c; background: #f8fafc; padding: 4px 7px; font-family: 'Inter', sans-serif; font-size: 8.0pt; line-height: 1.24; color: #0f172a; margin-top: 3px; flex-shrink: 0;">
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
            Edexcel 1HI0/32
          </span>
        </div>
        <div style="padding: 4px 5px; display: grid; grid-template-columns: repeat(4, 1fr); gap: 5px; background: #f8fafc;">
          <div style="background: #ffffff; border: 1.1px solid #cbd5e1; border-top: 2.6px solid #0284c7; border-radius: 3px; padding: 4px 5.5px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
              <span style="background: #0f172a; color: #38bdf8; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; padding: 0.5px 4px; border-radius: 2px;">Q1 &bull; 4m</span>
              <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; color: #0369a1;">5m</span>
            </div>
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.8pt; font-weight: 900; color: #0f284e; margin-bottom: 1.5px;">Source Inference</div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; line-height: 1.18; color: #1e293b;">Two valid deductions from Source backed by exact detail.</div>
          </div>
          <div style="background: #ffffff; border: 1.1px solid #cbd5e1; border-top: 2.6px solid #0f766e; border-radius: 3px; padding: 4px 5.5px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
              <span style="background: #0f172a; color: #5eead4; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; padding: 0.5px 4px; border-radius: 2px;">Q2 &bull; 12m</span>
              <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; color: #0f766e;">15m</span>
            </div>
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.8pt; font-weight: 900; color: #0f284e; margin-bottom: 1.5px;">Explain Why</div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; line-height: 1.18; color: #1e293b;">3 causal PEEL paragraphs + own facts + mini-judgement.</div>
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
              <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; color: #b91c1c;">55m</span>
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

      ${renderClassicFooter(1, footerText, 20)}
    </div>
  </div>`;
}

const MAOS_CHINA_SPINE_CANVAS = {
  KT1: {
    part1Range: '1945–1949',
    part1Heading: 'Civil War Collapse, Rural Land Strategy &amp; Founding of the PRC',
    part1Cue: 'Guomindang Weaknesses to the left &bull; Communist Military &amp; Political Gains to the right',
    part1Continue: 'Continues to Korean War, Mass Campaigns &amp; Hundred Flowers (Page 3) &rarr;',
    spineLeft: [
      { date: '1946–1947', title: 'Chongqing Collapse &amp; Yan’an Retreat', kt: 'KT 1.1', leftCue: '3m GMD vs 1m CCP Arms', rightCue: 'Mobile War &amp; Rural Land Backing' },
      { date: 'NOV 1948–49', title: 'Liaoshen &amp; Huaihai Encirclements', kt: 'KT 1.1', leftCue: 'Forced Conscripts &amp; Hyperinflation', rightCue: 'Lin Biao &amp; 5m Peasant Helpers' },
      { date: '1 OCT 1949', title: 'Proclamation of the PRC at Tiananmen', kt: 'KT 1.2', leftCue: 'Chiang Retreats to Taiwan', rightCue: 'Common Programme &amp; Politburo Rule' },
      { date: '1949–1951', title: 'PLA Restraint &amp; Tibet Annexation', kt: 'KT 1.2', leftCue: 'Eight Points for Attention', rightCue: 'Chamdo Advance &amp; Lhasa Pact' },
    ],
    part2Range: '1950–1957',
    part2Heading: 'Korean War, Mass Purges, Laogai Terror &amp; Hundred Flowers Backlash',
    part2Cue: 'Internal &amp; External Drives to the left &bull; One-Party Consolidation Outcomes to the right',
    spineRight: [
      { date: 'OCT 1950–53', title: 'Korean War Across Yalu River', kt: 'KT 1.3', leftCue: 'War Mobilisation &amp; US Clashes', rightCue: 'National Pride &amp; Spy Hunts' },
      { date: '1951–1952', title: 'Three-Antis, Five-Antis &amp; Terror', kt: 'KT 1.3', leftCue: 'Denunciation Rallies &amp; Fines', rightCue: 'Laogai Camps &amp; Urban Control' },
      { date: '1954–1956', title: '1954 Constitution &amp; Thought Reform', kt: 'KT 1.3–1.4', leftCue: 'Gao Gang Purged; Sufan Drive', rightCue: 'Work-Unit Danwei Policing' },
      { date: 'MAY–JUN 1957', title: 'Hundred Flowers &amp; Anti-Rightist Purge', kt: 'KT 1.4', leftCue: 'Democracy Wall Criticism', rightCue: '500,000+ Labelled &amp; Exiled' },
    ],
  },
  KT2: {
    part1Range: '1949–1957',
    part1Heading: 'Land Reform, Enforced Collectivisation &amp; First Five-Year Plan',
    part1Cue: 'Rural &amp; Industrial Goals to the left &bull; Structural Shifts Across China to the right',
    part1Continue: 'Continues to Great Leap Forward, Famine &amp; Recovery (Page 3) &rarr;',
    spineLeft: [
      { date: 'JUN 1950', title: 'Agrarian Reform &amp; Speak Bitterness', kt: 'KT 2.1', leftCue: 'Under 10% Owned 70% Land', rightCue: '40% Divided Across 300m Peasants' },
      { date: '1951–1956', title: 'Mutual Aid to Enforced Collectives', kt: 'KT 2.1', leftCue: 'Lower APCs Under 15% Voluntary', rightCue: '95%+ Absorbed Without Deeds' },
      { date: 'FEB 1950', title: 'Sino-Soviet Treaty &amp; $300m Loans', kt: 'KT 2.2', leftCue: '10,000 Soviet Engineers Arrive', rightCue: 'Anshan Steel &amp; Heavy Machinery' },
      { date: '1953–1957', title: 'First Five-Year Plan Output Surge', kt: 'KT 2.2', leftCue: 'Coal Doubled, Steel Quadrupled', rightCue: 'Urban Housing &amp; Goods Squeezed' },
    ],
    part2Range: '1958–1965',
    part2Heading: 'The Great Leap Forward, Lushan Purge, Great Famine &amp; Recovery',
    part2Cue: 'Utopian Policy Mistakes to the left &bull; Famine &amp; Pragmatic Recovery to the right',
    spineRight: [
      { date: 'MAY–AUG 1958', title: 'Communes &amp; 600k Backyard Furnaces', kt: 'KT 2.3', leftCue: '26,000 Mess-Hall Communes', rightCue: 'Smelted Pots Yield Brittle Iron' },
      { date: '1958–1959', title: 'Four Pests &amp; Lysenko Farm Errors', kt: 'KT 2.3', leftCue: 'Sparrows Killed; Deep Ploughing', rightCue: 'Locusts &amp; Ruined Crops' },
      { date: 'JUL 1959–61', title: 'Lushan Purge &amp; The Great Famine', kt: 'KT 2.3–2.4', leftCue: 'Peng Dehuai Fired; USSR Exit', rightCue: 'False Quotas Starve Millions' },
      { date: '1961–1965', title: 'Liu Shaoqi &amp; Deng Xiaoping Recovery', kt: 'KT 2.4', leftCue: 'Mess Halls &amp; Communes Shrunk', rightCue: 'Private Plots Revive Grain Supply' },
    ],
  },
  KT3: {
    part1Range: '1965–1967',
    part1Heading: 'Origins of the Cultural Revolution, Red Guards &amp; Red August Terror',
    part1Cue: 'Elite Factional Triggers to the left &bull; Street Mobilisation &amp; Violence to the right',
    part1Continue: 'Continues to Anarchy, Rustication, Lin Biao &amp; 1976 (Page 3) &rarr;',
    spineLeft: [
      { date: 'NOV 1965', title: 'Attack on Wu Han’s Hai Rui Play', kt: 'KT 3.1', leftCue: 'Mao Fears Liu–Deng Revisionism', rightCue: 'Yao Wenyuan Fires First Shot' },
      { date: 'MAY–JUL 1966', title: 'May Sixteenth Circular &amp; Swim', kt: 'KT 3.1', leftCue: 'Jiang Qing Group Bypasses Politburo', rightCue: 'Mao’s Yangtze Publicity Signal' },
      { date: 'AUG 1966', title: 'Song Binbin &amp; Smashing Four Olds', kt: 'KT 3.2', leftCue: '11m Youths at Tiananmen', rightCue: 'Struggle Sessions &amp; Qufu Raids' },
      { date: 'JAN 1967', title: 'Shanghai Storm &amp; Red Terror', kt: 'KT 3.2', leftCue: 'Lao She Driven to Death', rightCue: 'Party Committees Overthrown' },
    ],
    part2Range: '1967–1976',
    part2Heading: 'Factional Anarchy, Youth Exile, Lin Biao’s Crash &amp; Gang of Four',
    part2Cue: 'PLA Suppression &amp; Exile to the left &bull; Diplomacy &amp; 1976 Succession to the right',
    spineRight: [
      { date: '1967–1968', title: 'Wuhan Anarchy &amp; PLA Crackdown', kt: 'KT 3.2–3.3', leftCue: 'Stolen Army Guns &amp; Street Wars', rightCue: 'Revolutionary Committees Restored' },
      { date: '1968–1969', title: '17m Youths Sent Up to Mountains', kt: 'KT 3.3', leftCue: 'Liu Shaoqi Dies in Kaifeng Prison', rightCue: 'Urban Red Guards Dispersed' },
      { date: '1971–1972', title: 'Lin Biao Crash &amp; Nixon Visit', kt: 'KT 3.3', leftCue: 'Trident Down Over Mongolia', rightCue: 'Zhou Enlai Opens US Détente' },
      { date: 'APR–OCT 1976', title: 'Qingming, Mao’s Death &amp; Arrest', kt: 'KT 3.4', leftCue: 'Tiananmen Wreaths Honoured Zhou', rightCue: 'Hua Guofeng Arrests Gang of Four' },
    ],
  },
  KT4: {
    part1Range: '1949–1976',
    part1Heading: 'Propaganda, Thought Control &amp; Women’s Changing Status',
    part1Cue: 'Ideology &amp; Legal Reform to the left &bull; Lived Constraints &amp; Limits to the right',
    part1Continue: 'Continues to Education, Barefoot Doctors &amp; Faith (Page 3) &rarr;',
    spineLeft: [
      { date: '1949–1966', title: 'Cult of Mao &amp; Little Red Book', kt: 'KT 4.1', leftCue: 'Lin Biao Army Edition Spreads', rightCue: 'Mao Badges &amp; Morning Bowing' },
      { date: '1966–1976', title: 'Jiang Qing’s Eight Model Operas', kt: 'KT 4.1', leftCue: 'Old Classics &amp; Folk Art Banned', rightCue: 'Uniform Heroic Plots Nationwide' },
      { date: 'MAY 1950', title: 'Marriage Law &amp; Binding Bans', kt: 'KT 4.2', leftCue: 'Arranged Matches &amp; Concubines Ended', rightCue: 'Rural Tradition Resists Slowly' },
      { date: '1950s–1976', title: 'Female Brigades &amp; Double Burden', kt: 'KT 4.2', leftCue: 'Hao Jianxiu Cotton Mills', rightCue: 'Unshared Chores; Few Top Posts' },
    ],
    part2Range: '1949–1976',
    part2Heading: 'Literacy Drives, Barefoot Doctors &amp; Suppression of Religion',
    part2Cue: 'Public Welfare &amp; State Campaigns to the left &bull; Cultural Costs &amp; Faith Survival to the right',
    spineRight: [
      { date: '1950s', title: 'Pinyin Script &amp; Winter Schools', kt: 'KT 4.3', leftCue: 'Worker-Peasant Literacy Surges', rightCue: 'Political Texts Dominate Syllabi' },
      { date: '1966–1976', title: 'Closed Schools &amp; Lost Generation', kt: 'KT 4.3', leftCue: 'University Entrance Halted 10 Yrs', rightCue: 'Teachers Beaten; Science Harmed' },
      { date: '1965–1976', title: 'June 26 Directive &amp; Barefoot Doctors', kt: 'KT 4.3', leftCue: '1.5m Rural Village Paramedics', rightCue: 'Life Expectancy Climbs ~35 to ~65' },
      { date: '1949–1976', title: 'State Atheism, Tibet &amp; House Faith', kt: 'KT 4.4', leftCue: 'Three-Self Churches; Qufu Raids', rightCue: 'Monasteries Closed; Quiet Prayer' },
    ],
  },
};

function renderTimelineSpread(ktId, ktNum, footers, imgMap) {
  const spineCfg = MAOS_CHINA_SPINE_CANVAS[ktId];
  const atlasInfo = ATLAS_BY_KT[ktId];
  const atlasUri = atlasInfo && imgMap[atlasInfo.svgPath] ? imgMap[atlasInfo.svgPath] : '';

  const renderPart = (pageNum, isFirst) => {
    const parity = pageNum % 2 === 0 ? 'verso-page' : 'recto-page';
    const nodes = isFirst ? spineCfg.spineLeft : spineCfg.spineRight;
    const range = isFirst ? spineCfg.part1Range : spineCfg.part2Range;
    const heading = isFirst ? spineCfg.part1Heading : spineCfg.part2Heading;
    const cue = isFirst ? spineCfg.part1Cue : spineCfg.part2Cue;

    const nodesHtml = nodes
      .map(
        (n) => `
        <div style="position: relative; z-index: 2; flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; min-height: 0; padding: 4px 0;">
          <div style="display: flex; align-items: center; justify-content: center; gap: 7px; width: 100%;">
            <div style="flex: 1; text-align: right; font-family: 'Inter', sans-serif; font-size: 6.6pt; font-weight: 800; color: #000000; text-transform: uppercase; line-height: 1.14;">
              &#9666; ${n.leftCue}
            </div>
            <div style="background: #000000; color: #ffffff; padding: 4px 10px; border-radius: 18px; font-family: 'Inter', sans-serif; font-size: 7.7pt; font-weight: 900; text-align: center; white-space: nowrap; display: inline-flex; align-items: center; gap: 5px; box-shadow: 0 0 0 4px #ffffff; border: 1.5px solid #000000; flex-shrink: 0;">
              <span style="background: #ffffff; color: #000000; padding: 1px 5.5px; border-radius: 10px; font-size: 6.7pt; font-weight: 900;">${n.date}</span>
              <span>${n.title}</span>
              <span style="font-size: 6.4pt; font-weight: 700; color: #ffffff;">(${n.kt})</span>
            </div>
            <div style="flex: 1; text-align: left; font-family: 'Inter', sans-serif; font-size: 6.6pt; font-weight: 800; color: #000000; text-transform: uppercase; line-height: 1.14;">
              ${n.rightCue} &#9656;
            </div>
          </div>
        </div>`,
      )
      .join('\n');

    const atlasBoxHtml = !isFirst && atlasUri
      ? `
      <div style="border: 1.3px solid #000000; border-radius: 3px; padding: 3px 5px; background: #ffffff; margin: 2px 0 3px 0; flex-shrink: 0;">
        <div style="font-family: 'Inter', sans-serif; font-size: 6.3pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.35px; color: #000000; border-bottom: 1px solid #000000; padding-bottom: 1.5px; margin-bottom: 2px;">
          ${esc(atlasInfo.caption)}
        </div>
        <div style="text-align: center; background: #ffffff;">
          <img src="${atlasUri}" alt="${esc(atlasInfo.caption)}" style="max-height: 54mm; max-width: 100%; width: auto; height: auto; object-fit: contain; filter: grayscale(100%) contrast(1.08); display: block; margin: 0 auto;" />
        </div>
      </div>`
      : '';

    return `
  <div class="page page-container ${parity} interior-monochrome" id="page-${pageNum}">
    <div class="page-body-full" style="position: relative; display: flex; flex-direction: column; height: 100%;">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 3px; margin-bottom: 4px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.5px; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px;">
            KEY TOPIC ${ktNum} CHRONOLOGICAL SPINE &bull; PART ${isFirst ? 'I' : 'II'} (${esc(range)})
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 800; text-transform: uppercase; color: #000000;">
            Edexcel Paper 3 (1HI0/32)
          </span>
        </div>
        <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 11.2pt; font-weight: 900; color: #000000; margin: 0; line-height: 1.15;">
          ${heading}
        </h2>
        <div style="font-family: 'Inter', sans-serif; font-size: 6.5pt; font-weight: 600; color: #333333; margin-top: 1px;">
          ${cue}
        </div>
      </div>

      ${atlasBoxHtml}

      <div style="flex: 1; min-height: 0; position: relative; display: flex; flex-direction: column; justify-content: space-between; padding: 2px 0;">
        <div style="position: absolute; top: 4px; bottom: 4px; left: 50%; width: 2px; background: #000000; transform: translateX(-50%); z-index: 1;"></div>
        ${nodesHtml}
      </div>

      ${isFirst ? `<div style="text-align: right; font-family: 'Inter', sans-serif; font-size: 6.6pt; font-weight: 800; color: #000000; margin-bottom: 2px;">${spineCfg.part1Continue}</div>` : ''}
      ${renderClassicFooter(pageNum, footers[pageNum - 1], 20)}
    </div>
  </div>`;
  };

  return renderPart(2, true) + renderPart(3, false);
}

function renderEnquirySpinePage(cfg, lessonData, ktNum, pageNum, footerText) {
  const parity = pageNum % 2 === 0 ? 'verso-page' : 'recto-page';
  const lessonId = cfg.id;
  const lessonUrl = `${HUB_BASE}/?view=lessons&unit=maos_china&lesson=${lessonId}`;
  const isWorkedPage4 = ktNum === 1 && pageNum === 4;
  const rawStages = lessonData.workbook_stages || cfg.stages || [];
  const startPage = pageNum;
  const endPage = pageNum + 2;
  const spreadNum = Math.min(12, Math.max(1, Math.ceil((cfg.globalNum || 1) * 0.75)));
  const textbookPages = `pp. ${4 + (spreadNum - 1) * 2}–${5 + (spreadNum - 1) * 2}`;
  const subTitle = (lessonData.title || cfg.title || '')
    .replace(/^(?:KT|Key Topic)\s*\d+(?:\.\d+)?\s*:?\s*/i, '')
    .trim();

  const roadmapRowsHtml = rawStages
    .map((st, sIdx) => {
      const stepNum = st.step || sIdx + 1;
      const stageDate = st.date || st.dates || '';
      const qText = (st.questionHeading || st.question || st.heading || '').replace(/^\[[\d\.]+\]\s*/, '').trim();
      return `
            <div style="display: flex; align-items: baseline; gap: 6px; font-family: 'Inter', sans-serif; font-size: 7.7pt; line-height: 1.22; border-bottom: ${sIdx < rawStages.length - 1 ? '0.65px dotted #71717a' : 'none'}; padding-bottom: ${sIdx < rawStages.length - 1 ? '1.8px' : '0'};">
              <span style="font-weight: 900; font-size: 7.4pt; min-width: 18px; color: #000000;">Q${stepNum}.</span>
              <span style="font-weight: 800; font-size: 7.1pt; min-width: 72px; color: #000000; white-space: nowrap;">${esc(stageDate)}</span>
              <span style="font-weight: 700; color: #000000; flex: 1;">${esc(qText)}</span>
            </div>`;
    })
    .join('\n');

  const workedAttr = isWorkedPage4
    ? `data-worked-cue="Q1 &bull; 1945–47" data-worked-note="[MODELLED Q1 NOTE] 3m US-armed GMD vs 1m CCP; Yan'an retreat + peasant land reform built rural backing"`
    : '';

  const vocabTerms = getShuffledVocab10(cfg);
  const vocabItemsHtml = vocabTerms
    .map(
      (term) => `
        <div style="display: flex; align-items: center; gap: 3.5px; font-family: 'Inter', sans-serif; font-size: 6.0pt; font-weight: 700; color: #000000; line-height: 1.15; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
          <span style="display: inline-block; width: 8.5px; height: 8.5px; border: 1.2px solid #000000; border-radius: 1px; flex-shrink: 0; background: #ffffff;"></span>
          <span style="overflow: hidden; text-overflow: ellipsis;">${esc(term)}</span>
        </div>`,
    )
    .join('\n');

  return `
  <div class="page page-container ${parity} interior-monochrome" id="page-${pageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 3.5px; flex-shrink: 0;">
        <div style="flex: 1; min-width: 0;">
          <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 2px; flex-wrap: wrap;">
            <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; letter-spacing: 0.45px; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px;">
              KT ${ktNum}.${cfg.lessonNum} &bull; Start Here
            </span>
            <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 800; text-transform: uppercase; color: #000000;">
              Edexcel GCSE (1HI0/32) &bull; Paper 3 &bull; pp. ${startPage}&ndash;${endPage} &bull; Textbook ${textbookPages}
            </span>
          </div>
          <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.2pt; color: #000000; margin: 0 0 1px 0; font-weight: 900; line-height: 1.14;">
            ${esc(lessonData.enquiry || cfg.enquiryQuestion)}
          </h2>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 600; color: #000000; line-height: 1.14;">
            ${esc(subTitle)}
          </div>
        </div>
        <div style="flex-shrink: 0;">
          ${renderVersoLessonQr({
            unitId: 'maos_china',
            lessonId,
            hubUrl: lessonUrl,
            label: 'Digital Quiz',
            sizeMm: 13.0,
          })}
        </div>
      </div>

      <div style="border: 1.4px solid #000000; border-radius: 3px; margin-bottom: 3.5px; background: #ffffff; overflow: hidden; flex-shrink: 0;">
        <div style="background: #000000; color: #ffffff; padding: 2.5px 7px; display: flex; justify-content: space-between; align-items: center; font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.35px;">
          <span>Narrative Questions 1&ndash;5</span>
          <span style="color: #ffffff;">Jot Q1&ndash;Q5 &amp; Dates in Margin &bull; Write Notes Below</span>
        </div>
        <div style="padding: 3.5px 7px; display: flex; flex-direction: column; gap: 2px;">
          ${roadmapRowsHtml}
        </div>
      </div>

      <div style="flex: 1; min-height: 0; background: #ffffff; display: flex; flex-direction: column; overflow: hidden; margin-bottom: 4px; position: relative;">
        <div style="position: absolute; top: 0; bottom: 0; left: 16mm; width: 1.2px; background: #000000; pointer-events: none; z-index: 2;"></div>
        <div data-auto-lines data-line-height="8.5" ${workedAttr} style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
      </div>

      <div style="border: 1.3px solid #000000; border-radius: 2.5px; background: #ffffff; overflow: hidden; flex-shrink: 0; margin-bottom: 2px;">
        <div style="background: #000000; color: #ffffff; padding: 1.5px 6px; font-family: 'Inter', sans-serif; font-size: 6.0pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px; display: flex; justify-content: space-between;">
          <span>Key Specification Terms &bull; Tick Each Term Used in Your Notes</span>
          <span>${vocabTerms.length} Core Terms</span>
        </div>
        <div style="padding: 3px 6px; display: grid; grid-template-columns: repeat(5, 1fr); gap: 2.5px 5px;">
          ${vocabItemsHtml}
        </div>
      </div>

      ${renderClassicFooter(pageNum, footerText, 20)}
    </div>
  </div>`;
}

function renderModulePage2(cfg, ktNum, idxInKt, spinePageNum, pageNum, footerText) {
  const parity = pageNum % 2 === 0 ? 'verso-page' : 'recto-page';
  const provPill = PROVENANCE_PILL_ROTATION[idxInKt % PROVENANCE_PILL_ROTATION.length];
  const timelinePage = idxInKt < 2 ? 2 : 3;

  return `
  <div class="page page-container ${parity} interior-monochrome" id="page-${pageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 3.5px; gap: 6px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px;">
            KT ${ktNum}.${cfg.lessonNum} &bull; Edexcel Paper 3 Section A (1HI0/32)
          </span>
          <div style="display: flex; align-items: center; gap: 6px;">
            <span class="exam-provenance-pill ${provPill.cls}">${provPill.text}</span>
            <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 800; text-transform: uppercase;">12m &bull; 18 mins</span>
          </div>
        </div>

        <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 1.5px; gap: 8px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; text-transform: uppercase; color: #000000;">
            Question 2 &bull; Explain Why (Causation &bull; 18 mins)
          </strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; color: #000000; white-space: nowrap;">
            Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 12
          </span>
        </div>

        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.2pt; font-weight: 800; color: #000000; line-height: 1.18; margin-bottom: 3px;">
          ${formatMarksNowrap(esc(cleanStem(cfg.examStem)) + ' [12 marks]')}
        </div>

        <div style="background: #f4f4f5; border: 1px solid #000000; border-left: 3px solid #000000; padding: 2.5px 7px; margin-bottom: 3px; font-family: 'Inter', sans-serif; font-size: 6.8pt; line-height: 1.2; color: #000000;">
          <strong>You may use the following in your answer:</strong> &bull; ${esc(cfg.stimulus[0] || '')} &nbsp;&bull;&nbsp; ${esc(cfg.stimulus[1] || '')} &mdash; <em>You must also use information of your own.</em>
        </div>

        <div style="border-top: 0.8px solid #999999; border-bottom: 0.8px solid #999999; padding: 2px 0; margin-bottom: 2px; font-family: 'Inter', sans-serif; font-size: 6.45pt; line-height: 1.22; color: #000000;">
          <strong>Bridge From Page ${spinePageNum}:</strong> Select 3 causal factors with exact dates and names. &bull; <strong>Analysis Link:</strong> <em>As a result... &bull; Consequently, this meant that...</em>
        </div>

        <div style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-style: italic; color: #222222; margin-bottom: 1px; display: flex; justify-content: space-between;">
          <span>Write your response below:</span>
          <span style="font-size: 6.5pt;">(Continues on Page ${pageNum + 1})</span>
        </div>
      </div>

      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; margin: 1px 0 3px 0;"></div>

      <div style="border: 1.2px solid #000000; border-radius: 3px; padding: 3.5px 7px; background: #ffffff; display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-shrink: 0; margin-bottom: 2px;">
        <div style="display: flex; align-items: center; gap: 6px; min-width: 0;">
          <span style="font-family: 'Inter', sans-serif; font-size: 6.6pt; font-weight: 900; background: #000000; color: #ffffff; padding: 1px 5px; border-radius: 2px; text-transform: uppercase; white-space: nowrap;">
            Timeline Mission (p. ${timelinePage})
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.7pt; line-height: 1.18; color: #000000;">
            ${esc(cfg.timelineMission)}
          </span>
        </div>
        <div style="border: 1.2px solid #000000; border-radius: 2px; padding: 1px 5px; font-family: 'Inter', sans-serif; font-size: 6.5pt; font-weight: 800; white-space: nowrap; color: #000000;">
          [ &nbsp;&nbsp; ] Done
        </div>
      </div>

      ${renderClassicFooter(pageNum, footerText, 20)}
    </div>
  </div>`;
}

function renderModulePage3(cfg, ktNum, pageNum, footerText, imgMap) {
  const parity = pageNum % 2 === 0 ? 'verso-page' : 'recto-page';
  const fm = cfg.fourMark || {};
  const srcMatch = String(fm.stem || '').match(/Source\s+([A-E])/i);
  const srcLetter = srcMatch ? srcMatch[1].toUpperCase() : 'A';
  const q1Lines = Array.from({ length: 4 }, () => `<div class="task-line"></div>`).join('');
  const srcImgHtml = fm.sourceImage && imgMap[fm.sourceImage]
    ? `<div style="text-align: center; margin: 2px 0;"><img src="${imgMap[fm.sourceImage]}" alt="Source ${srcLetter}" style="max-height: 40mm; max-width: 100%; width: auto; height: auto; object-fit: contain; filter: grayscale(100%) contrast(1.12); border: 1px solid #000000; display: block; margin: 0 auto;" /></div>`
    : '';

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
          <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 1.5px; border-bottom: 0.8px solid #cbd5e1; padding-bottom: 1.5px; gap: 6px;">
            <strong style="font-family: 'Inter', sans-serif; font-size: 6.9pt; text-transform: uppercase; letter-spacing: 0.4px; color: #000000; white-space: nowrap;">SOURCE ${srcLetter}</strong>
            <span style="font-family: 'Inter', sans-serif; font-size: 6.3pt; font-style: italic; color: #1e293b;">${esc(fm.provenance || '')}</span>
          </div>
          ${srcImgHtml}
          <div style="font-family: 'Georgia', serif; font-size: 7.3pt; font-style: italic; line-height: 1.24; color: #000000;">
            ${esc(fm.sourceExcerpt || '')}
          </div>
        </div>

        <div style="border-top: 0.8px solid #999999; border-bottom: 0.8px solid #999999; padding: 1.5px 0; font-family: 'Inter', sans-serif; font-size: 6.4pt; color: #000000; margin-bottom: 1px;">
          <strong>2&times; (Inference + Supporting Detail):</strong> <em>What I can infer (1): ... Details that tell me this: ... &bull; What I can infer (2): ... Details: ...</em>
        </div>

        <div>
          ${q1Lines}
        </div>
      </div>

      ${renderClassicFooter(pageNum, footerText, 20)}
    </div>
  </div>`;
}

function renderSectionBSourceCard(src, imgMap) {
  const imgHtml =
    src.image && imgMap[src.image]
      ? `<div style="text-align: center; margin: 3px 0; background: #ffffff;">
           <img src="${imgMap[src.image]}" alt="${esc(src.heading)}" style="max-height: 40mm; max-width: 100%; width: auto; height: auto; object-fit: contain; filter: grayscale(100%) contrast(1.12); border: 1px solid #000000; border-radius: 2px; display: block; margin: 0 auto;" />
         </div>`
      : '';
  const isTextOnly = !imgHtml;
  const quoteStyle = isTextOnly
    ? "font-family: 'Georgia', serif; font-size: 7.7pt; line-height: 1.38; color: #000000; border-top: 0.8px solid #cbd5e1; padding-top: 4px;"
    : "font-family: 'Georgia', serif; font-size: 7.0pt; line-height: 1.22; color: #000000; border-top: 0.8px solid #cbd5e1; padding-top: 2px;";
  return `
        <div style="border: 1.2px solid #000000; border-radius: 3px; padding: 4px 6.5px; background: #ffffff; display: flex; flex-direction: column; justify-content: flex-start; gap: 4px;">
          <div>
            <div style="border-bottom: 1px solid #000000; padding-bottom: 1.5px; margin-bottom: 2px; display: flex; justify-content: space-between; align-items: baseline;">
              <strong style="font-family: 'Inter', sans-serif; font-size: 7.1pt; text-transform: uppercase; letter-spacing: 0.45px; color: #000000;">
                ${esc(src.tag)}
              </strong>
              <span style="font-family: 'Inter', sans-serif; font-size: 6.2pt; font-weight: 700; color: #334155;">1HI0/32</span>
            </div>
            <div style="font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 800; color: #000000; margin-bottom: 1.5px; line-height: 1.15;">
              ${esc(src.heading)}
            </div>
            ${imgHtml}
            <div style="font-family: 'Inter', sans-serif; font-size: 6.25pt; font-style: italic; color: #333333; margin-bottom: 2px; line-height: 1.16;">
              ${esc(sanitizeArchiveText(src.provenance))}
            </div>
          </div>
          <div style="${quoteStyle}">
            ${esc(src.text)}
          </div>
        </div>`;
}

function renderSectionBPages(ktId, footerTexts, imgMap) {
  const sb = MAOS_CHINA_SECTION_B[ktId];
  if (!sb) throw new Error(`Missing Section B data for ${ktId}`);

  const p16 = `
  <div class="page page-container verso-page interior-monochrome" id="page-16">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 3.5px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px; text-transform: uppercase; letter-spacing: 0.45px;">
            SECTION B: SOURCES &amp; INTERPRETATIONS CAPSTONE
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 800; text-transform: uppercase; color: #000000;">
            Key Topic ${sb.keyTopicNum} &bull; Edexcel Paper 3 (32m + 4 SPaG)
          </span>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: baseline;">
          <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.2pt; color: #000000; margin: 0; font-weight: 900; line-height: 1.15;">
            ${sb.q3a.tariff}
          </h2>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; color: #000000; white-space: nowrap;">
            Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 8
          </span>
        </div>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-bottom: 4px; flex-shrink: 0;">
        ${renderSectionBSourceCard(sb.sourceB, imgMap)}
        ${renderSectionBSourceCard(sb.sourceC, imgMap)}
      </div>

      <div style="border-top: 1.2px solid #000000; border-bottom: 1.2px solid #000000; border-left: 3.5px solid #000000; padding: 3px 7px; background: #f4f4f5; margin-bottom: 3px; flex-shrink: 0;">
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.6pt; font-weight: 800; color: #000000; margin-bottom: 1px; line-height: 1.18;">
          ${formatMarksNowrap(esc(cleanStem(sb.q3a.stem)) + ' [8 marks]')}
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 6.45pt; color: #000000; line-height: 1.18;">
          <strong>Source Utility Focus:</strong> Evaluate Content, Provenance (Nature, Origin, Purpose), and Own Knowledge for Source B, then Source C.
        </div>
      </div>

      <div style="display: flex; justify-content: space-between; align-items: baseline; font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 800; color: #000000; margin-bottom: 1px; flex-shrink: 0;">
        <span>${esc(sb.q3a.promptB)}</span>
        <span style="font-size: 6.4pt; font-style: italic;">(Source C evaluation continues on Page 17)</span>
      </div>

      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; margin: 1px 0 2px 0;"></div>

      ${renderClassicFooter(16, footerTexts[15], 20)}
    </div>
  </div>`;

  const p17 = `
  <div class="page page-container recto-page interior-monochrome" id="page-17">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="flex: 0.78; min-height: 54mm; display: flex; flex-direction: column; margin-bottom: 5px;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2px solid #000000; padding-bottom: 2px; margin-bottom: 2px; flex-shrink: 0;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; text-transform: uppercase;">
            Question 3(a) Continued: ${esc(sb.q3a.promptC)}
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
            <div style="font-family: 'Georgia', serif; font-size: 6.95pt; line-height: 1.22; color: #000000;">${esc(sb.interp1.text)}</div>
          </div>
          <div style="border: 1.2px solid #000000; border-radius: 3px; padding: 3.5px 6px; background: #ffffff;">
            <div style="border-bottom: 1px solid #000000; padding-bottom: 1.5px; margin-bottom: 2px;">
              <strong style="font-family: 'Inter', sans-serif; font-size: 7.0pt; text-transform: uppercase; color: #000000;">${esc(sb.interp2.tag)}</strong>
              <div style="font-family: 'Inter', sans-serif; font-size: 6.1pt; color: #333333; font-style: italic;">${esc(sb.interp2.author)}</div>
            </div>
            <div style="font-family: 'Georgia', serif; font-size: 6.95pt; line-height: 1.22; color: #000000;">${esc(sb.interp2.text)}</div>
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

      ${renderClassicFooter(17, footerTexts[16], 20)}
    </div>
  </div>`;

  const p18 = `
  <div class="page page-container verso-page interior-monochrome" id="page-18">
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
          <strong>Link Sources to Interpretations:</strong> Match Interpretation 1 to Source B or C (and Interpretation 2 to the other), explaining how contrasting evidence focus shapes each view.
        </div>

        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
      </div>

      <div style="flex: 1.18; min-height: 0; display: flex; flex-direction: column; border-top: 2px solid #000000; padding-top: 4px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2.5px; flex-shrink: 0;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px; text-transform: uppercase; letter-spacing: 0.4px;">
            Question 3(d) Essay Plan &amp; Opening
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 900; color: #000000; white-space: nowrap;">
            16 Marks + 4 SPaG = 20 Marks &bull; 35 mins
          </span>
        </div>

        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.8pt; font-weight: 800; color: #000000; line-height: 1.18; margin-bottom: 2.5px; flex-shrink: 0;">
          3(d) ${formatMarksNowrap(esc(cleanStem(sb.q3d.stem)) + ' [16 marks + 4 marks SPaG]')}
        </div>

        <div style="background: #f4f4f5; border: 1px solid #000000; border-left: 3px solid #000000; padding: 2.5px 7px; font-family: 'Inter', sans-serif; font-size: 6.45pt; line-height: 1.18; color: #000000; margin-bottom: 2.5px; flex-shrink: 0;">
          <strong>Criteria &amp; Thesis Setup:</strong> ${sb.planning3d ? esc(sb.planning3d.thesisPrompt) : 'Establish judgement criteria, quote Interpretations 1 &amp; 2, and deploy own knowledge.'}
        </div>

        <div style="border-top: 0.8px solid #999999; border-bottom: 0.8px solid #999999; padding: 1.5px 0; font-family: 'Inter', sans-serif; font-size: 6.35pt; color: #000000; margin-bottom: 1px; display: flex; justify-content: space-between; flex-shrink: 0;">
          <span><strong>Plan criteria, quotes &amp; begin Paragraph 1 below:</strong></span>
          <span style="font-style: italic;">(Essay continues on Page 19)</span>
        </div>

        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; margin-bottom: 2px;"></div>
      </div>

      ${renderClassicFooter(18, footerTexts[17], 20)}
    </div>
  </div>`;

  const p19 = `
  <div class="page page-container recto-page interior-monochrome" id="page-19">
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

      <div style="border: 1.2px solid #000000; border-radius: 3px; padding: 3px 7px; background: #ffffff; display: flex; justify-content: space-between; align-items: center; font-family: 'Inter', sans-serif; font-size: 6.5pt; flex-shrink: 0; margin-bottom: 2px;">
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

      ${renderClassicFooter(19, footerTexts[18], 20)}
    </div>
  </div>`;

  return p16 + p17 + p18 + p19;
}

function renderMaosChinaBackCover(ktId, ktMeta, cfgs, footerText) {
  const ktNum = ktMeta.keyTopicNum;
  const c = COVER_DETAILS[ktId];
  return renderGcseEditorialBackCover({
    unitId: 'maos_china',
    examCode: 'Edexcel GCSE (1HI0/32)',
    keyTopicNum: ktNum,
    title: ktMeta.title,
    dateRange: ktMeta.dateRange,
    unitLabel: "Mao's China, 1945–76",
    capstoneLabel: 'Paper 3 Capstone',
    capstonePages: '16–19',
    capstoneTopic: (MAOS_CHINA_SECTION_B[ktId] && MAOS_CHINA_SECTION_B[ktId].enquiryTopic) || '',
    examGuideKey: 'edexcel_p3',
    lessons: (cfgs || []).map((cfg, idx) => ({
      ...cfg,
      code: `KT${ktNum}.${cfg.lessonNum}`,
      enquiryQuestion: (LESSON_MAP[cfg.id] && LESSON_MAP[cfg.id].enquiry) || cfg.enquiryQuestion || '',
      startPage: 4 + idx * 3,
      endPage: 6 + idx * 3,
    })),
    anchorDates: (c && c.anchorDates) || [],
    totalPages: 20,
    footerHtml: renderClassicFooter(20, footerText, 20),
  });
}

function buildMaosChinaKeyTopicWorkbook(ktId, imgMap = {}) {
  const ktMeta = MAOS_CHINA_KEY_TOPICS_METADATA[ktId];
  if (!ktMeta) throw new Error(`Unknown Key Topic ID: ${ktId}`);

  const footers = MAOS_CHINA_FOOTERS[ktId];
  const ktNum = ktMeta.keyTopicNum;
  const enquiryConfigs = MAOS_CHINA_ENQUIRY_CONFIGS[ktId] || [];

  let html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Key Topic ${ktNum}: ${esc(ktMeta.title)} — Pupil Workbook (1HI0/32)</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=Playfair+Display:ital,wght@0,700;0,800;0,900;1,700;1,800&display=swap" rel="stylesheet">
  ${GOLDEN_STYLE}
  ${MC_EXTRA_STYLE}
</head>
<body>
`;

  html += renderMaosChinaFrontCover(ktId, ktMeta, footers[0], imgMap);
  html += renderTimelineSpread(ktId, ktNum, footers, imgMap);

  enquiryConfigs.forEach((cfg, idx) => {
    const spinePageNum = 4 + idx * 3;
    const qPart1PageNum = spinePageNum + 1;
    const qPart2PageNum = spinePageNum + 2;
    const lessonData = LESSON_MAP[cfg.id];
    if (!lessonData) throw new Error(`Missing lesson data for ${cfg.id}`);

    html += renderEnquirySpinePage(cfg, lessonData, ktNum, spinePageNum, footers[spinePageNum - 1]);
    html += renderModulePage2(cfg, ktNum, idx, spinePageNum, qPart1PageNum, footers[qPart1PageNum - 1]);
    html += renderModulePage3(cfg, ktNum, qPart2PageNum, footers[qPart2PageNum - 1], imgMap);
  });

  html += renderSectionBPages(ktId, footers, imgMap);
  html += renderMaosChinaBackCover(ktId, ktMeta, enquiryConfigs, footers[19]);

  html += `
  <script>
    function autoFillWritingLines() {
      document.querySelectorAll('[data-auto-lines]').forEach(function (el) {
        el.innerHTML = '';
        var availablePx = el.clientHeight;
        var lineHMm = parseFloat(el.dataset.lineHeight || '8.5');
        var lineHPx = lineHMm * (96 / 25.4);
        var count = Math.max(1, Math.floor(availablePx / lineHPx));
        var workedCue = el.dataset.workedCue || '';
        var workedNote = el.dataset.workedNote || '';
        var rows = [];
        for (var i = 0; i < count; i++) {
          if (i === 0 && workedNote) {
            rows.push(
              '<div class="task-line wb-ruled-line" style="height: ' + lineHMm + 'mm; flex: none; display: flex; align-items: flex-end; padding-bottom: 2px; font-family: Inter, sans-serif; font-style: italic; color: #334155;">' +
                '<span style="width: 16mm; flex-shrink: 0; padding: 0 2.5px 0 0; font-size: 5.9pt; font-weight: 800; color: #000000; white-space: nowrap; overflow: hidden;">' +
                workedCue +
                '</span>' +
                '<span style="flex: 1; padding: 0 6px; font-size: 6.75pt; font-weight: 600; white-space: nowrap; overflow: hidden;">' +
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
  const args = process.argv.slice(2);
  const allKts = ['KT1', 'KT2', 'KT3', 'KT4'];
  const requested = args.filter((a) => allKts.includes(a.toUpperCase())).map((a) => a.toUpperCase());
  const targets = requested.length > 0 ? requested : allKts;

  console.log(`🚀 Compiling ${targets.join(', ')} for Mao’s China (1HI0/32)...`);
  const reqImages = collectRequiredImages(targets);
  const imgMap = await buildCompressedImageMap(reqImages);
  console.log(`🖼️  Embedded ${Object.keys(imgMap).length} compressed archival assets & Natural Earth SVG atlases.`);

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
      const html = buildMaosChinaKeyTopicWorkbook(kt, imgMap);
      const pubHtml = path.join(ROOT, 'public', 'units', 'maos_china', `pupil_workbook_${kt}.html`);
      const unitHtml = path.join(ROOT, 'units', 'maos_china', `pupil_workbook_${kt}.html`);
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

      const pdfPath = path.join(ROOT, 'public', 'pdfs', `maos_china_pupil_workbook_${kt}.pdf`);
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

      const unitPdfMirror = path.join(ROOT, 'public', 'units', 'maos_china', `workbook_${kt}.pdf`);
      fs.copyFileSync(pdfPath, unitPdfMirror);

      const parsed = await pdfParse(fs.readFileSync(pdfPath));
      if (parsed.numpages !== 20) {
        throw new Error(`Skia page count mismatch for ${kt}: expected 20, got ${parsed.numpages}`);
      }
      const mb = fs.statSync(pdfPath).size / (1024 * 1024);
      if (mb >= 24) {
        throw new Error(`${kt} PDF exceeded 24 MiB threshold (${mb.toFixed(2)} MiB)`);
      }
      console.log(`✅ Compiled ${kt}: exact ${parsed.numpages}/20 pages (${mb.toFixed(2)} MiB)`);
      compiledPdfs.push(pdfPath);
    }

    if (targets.length === 4) {
      const masterHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Mao’s China, 1945–76 — Complete 80-Page Pupil Workbook (1HI0/32)</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=Playfair+Display:ital,wght@0,700;0,800;0,900;1,700;1,800&display=swap" rel="stylesheet">
  ${GOLDEN_STYLE}
  ${MC_EXTRA_STYLE}
</head>
<body>
${combinedBodyChunks.join('\n')}
  <script>
    function autoFillWritingLines() {
      document.querySelectorAll('[data-auto-lines]').forEach(function (el) {
        el.innerHTML = '';
        var availablePx = el.clientHeight;
        var lineHMm = parseFloat(el.dataset.lineHeight || '8.5');
        var lineHPx = lineHMm * (96 / 25.4);
        var count = Math.max(1, Math.floor(availablePx / lineHPx));
        var workedCue = el.dataset.workedCue || '';
        var workedNote = el.dataset.workedNote || '';
        var rows = [];
        for (var i = 0; i < count; i++) {
          if (i === 0 && workedNote) {
            rows.push(
              '<div class="task-line wb-ruled-line" style="height: ' + lineHMm + 'mm; flex: none; display: flex; align-items: flex-end; padding-bottom: 2px; font-family: Inter, sans-serif; font-style: italic; color: #334155;">' +
                '<span style="width: 16mm; flex-shrink: 0; padding: 0 2.5px 0 0; font-size: 5.9pt; font-weight: 800; color: #000000; white-space: nowrap; overflow: hidden;">' +
                workedCue +
                '</span>' +
                '<span style="flex: 1; padding: 0 6px; font-size: 6.75pt; font-weight: 600; white-space: nowrap; overflow: hidden;">' +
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
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(runWorkbookLayoutPass);
    if (document.readyState !== 'loading') runWorkbookLayoutPass();
  </script>
</body>
</html>`;

      const pubMasterHtml = path.join(ROOT, 'public', 'units', 'maos_china', 'pupil_workbook.html');
      const unitMasterHtml = path.join(ROOT, 'units', 'maos_china', 'pupil_workbook.html');
      fs.writeFileSync(pubMasterHtml, masterHtml, 'utf8');
      fs.writeFileSync(unitMasterHtml, masterHtml, 'utf8');

      const mergedDoc = await PDFDocument.create();
      for (const pdfPath of compiledPdfs) {
        const subDoc = await PDFDocument.load(fs.readFileSync(pdfPath));
        const copied = await mergedDoc.copyPages(subDoc, subDoc.getPageIndices());
        copied.forEach((p) => mergedDoc.addPage(p));
      }
      const masterPdfBytes = await mergedDoc.save({ useObjectStreams: true });
      const masterPdfPath = path.join(ROOT, 'public', 'pdfs', 'maos_china_pupil_workbook_MASTER.pdf');
      const tmpMaster = masterPdfPath + '.tmp';
      fs.writeFileSync(tmpMaster, masterPdfBytes);
      try { fs.unlinkSync(masterPdfPath); } catch {}
      fs.renameSync(tmpMaster, masterPdfPath);
      const canonicalPdf = path.join(ROOT, 'public', 'pdfs', 'maos_china_pupil_workbook.pdf');
      const tmpCanon = canonicalPdf + '.tmp';
      fs.copyFileSync(masterPdfPath, tmpCanon);
      try { fs.unlinkSync(canonicalPdf); } catch {}
      fs.renameSync(tmpCanon, canonicalPdf);

      const masterParsed = await pdfParse(fs.readFileSync(masterPdfPath));
      if (masterParsed.numpages !== 80) {
        throw new Error(`MASTER PDF page count mismatch: expected 80, got ${masterParsed.numpages}`);
      }
      const masterMb = fs.statSync(masterPdfPath).size / (1024 * 1024);
      console.log(`✅ Compiled MASTER Workbook: ${masterParsed.numpages}/80 pages (${masterMb.toFixed(2)} MiB)`);
    }
  } finally {
    await browser.close();
  }
}

if (require.main === module) {
  compileAll().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = {
  COVER_DETAILS,
  MAOS_CHINA_SPINE_CANVAS,
  renderMaosChinaBackCover,
  buildMaosChinaKeyTopicWorkbook,
};
