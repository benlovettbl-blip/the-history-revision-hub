/**
 * History Revision Hub — Golden-Template Two-Page Spread Pupil Workbook Engine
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
  WEIMAR_FOOTERS,
  WEIMAR_KEY_TOPICS_METADATA,
} = require('./components/weimar_workbook_metadata.cjs');
const { WEIMAR_ENQUIRY_CONFIGS } = require('./components/weimar_enquiry_configs.cjs');
const { WEIMAR_SECTION_B } = require('./components/weimar_section_b_data.cjs');

const ROOT = path.resolve(__dirname, '..');
const HUB_BASE = 'https://historyrevisionhub.co.uk';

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
    .replace(/\s*\[\d+\s*marks?(?:\s*\+\s*4\s*marks?\s*SPaG)?\]\s*$/i, '')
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

const PROVENANCE_PILL_ROTATION = [
  { cls: 'forecast', text: '★ High-Yield Forecast' },
  { cls: 'unexamined', text: 'Unexamined Spec Target' },
  { cls: 'forecast', text: '★ High-Yield Forecast' },
  { cls: 'unexamined', text: 'Unexamined Spec Target' },
];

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
      { date: 'Jan & Aug 1919', event: 'Spartacists crushed; Treaty of Versailles & Weimar Constitution ratified' },
      { date: 'Mar 1920', event: 'Kapp Putsch Right-wing coup defeated by workers’ general strike' },
      { date: 'Jan–Nov 1923', event: 'Franco-Belgian Ruhr invasion triggers passive resistance & hyperinflation' },
      { date: '1924 & 1929', event: 'Rentenmark, Dawes Plan (800m marks) & Young Plan steady German economy' },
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
      'Taking over Anton Drexler’s tiny Munich party in 1920, Hitler built the SA Brownshirts and Twenty-Five Point Programme—yet after the failed 1923 Munich Putsch and 1928 election flop (2.6%), the Nazis stayed sidelined.',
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
      { date: '9–10 Nov 1938', event: 'Kristallnacht pogrom burns 191+ synagogues; 30,000 Jewish men sent to camps' },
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

function collectRequiredImages(ktList) {
  const set = new Set();
  for (const ktId of ktList) {
    if (COVER_DETAILS[ktId]) set.add(COVER_DETAILS[ktId].imgRel);
    const sb = WEIMAR_SECTION_B[ktId];
    if (sb && sb.sourceB && sb.sourceB.image) set.add(sb.sourceB.image);
    if (sb && sb.sourceC && sb.sourceC.image) set.add(sb.sourceC.image);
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
    title: `Pearson Edexcel Specification Topic Checklist (1HI0/31) &bull; Key Topic ${ktNum}`,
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
function renderWeimarFrontCover(ktId, ktMeta, footerText, imgMap) {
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
          <span class="school-brand-target">The History Department</span> &bull; The History Revision Hub
        </span>
        <span style="font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 800; text-transform: uppercase; color: #0f284e;">
          Edexcel GCSE (1HI0/31) &bull; Paper 3: Modern Depth Study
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
            Edexcel 1HI0/31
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
              <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; color: #0f766e;">15m</span>
            </div>
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.8pt; font-weight: 900; color: #0f284e; margin-bottom: 1.5px;">Explain Why</div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; line-height: 1.18; color: #1e293b;">3 causal PEEL paragraphs + own facts + mini-judgement per para.</div>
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
      { date: 'JUN–AUG 1919', title: 'Versailles &ldquo;Diktat&rdquo; &amp; Constitution', kt: 'KT 1.1–1.2', leftCue: 'War Guilt &amp; &pound;6.6bn Debt', rightCue: 'PR Coalitions &amp; Article 48' },
      { date: 'JAN 1919', title: 'Spartacist Uprising &amp; Freikorps', kt: 'KT 1.2', leftCue: 'Liebknecht &amp; Luxemburg', rightCue: 'Freikorps Crush Rebellion' },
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

function renderTimelineSpread(ktId, ktNum, footers) {
  const spineCfg = WEIMAR_SPINE_CANVAS[ktId];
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
            <div style="flex: 1; text-align: right; font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 800; color: #000000; text-transform: uppercase; line-height: 1.15;">
              &#9666; ${n.leftCue}
            </div>
            <div style="background: #000000; color: #ffffff; padding: 4.5px 12px; border-radius: 20px; font-family: 'Inter', sans-serif; font-size: 8.1pt; font-weight: 900; text-align: center; white-space: nowrap; display: inline-flex; align-items: center; gap: 6px; box-shadow: 0 0 0 5px #ffffff; border: 1.5px solid #000000; flex-shrink: 0;">
              <span style="background: #ffffff; color: #000000; padding: 1.5px 6px; border-radius: 10px; font-size: 6.9pt; font-weight: 900;">${n.date}</span>
              <span>${n.title}</span>
              <span style="font-size: 6.6pt; font-weight: 700; color: #ffffff;">(${n.kt})</span>
            </div>
            <div style="flex: 1; text-align: left; font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 800; color: #000000; text-transform: uppercase; line-height: 1.15;">
              ${n.rightCue} &#9656;
            </div>
          </div>
        </div>`,
      )
      .join('\n');

    return `
  <div class="page page-container ${parity} interior-monochrome" id="page-${pageNum}">
    <div class="page-body-full" style="position: relative; display: flex; flex-direction: column; height: 100%;">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 3px; margin-bottom: 4px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 900; letter-spacing: 0.5px; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1.5px 7px; border-radius: 2px;">
            REVISION TIMELINE &bull; ${range}
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.9pt; font-weight: 800; text-transform: uppercase; color: #000000;">
            KEY TOPIC ${ktNum} &bull; SPECIFICATION SPINE (PART ${isFirst ? '1' : '2'})
          </span>
        </div>
        <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 11.4pt; color: #000000; margin: 1px 0 2px 0; font-weight: 900; line-height: 1.15;">
          ${heading}
        </h2>
        <div style="border: 1.2px solid #000000; border-radius: 2.5px; background: #ffffff; padding: 2.5px 7px; font-family: 'Inter', sans-serif; font-size: 7.2pt; color: #000000; line-height: 1.22;">
          <strong>CONSOLIDATION MIND-MAP CANVAS:</strong> Use your lesson notes and the app&rsquo;s <em>Consolidate Station</em> to grow branches off each milestone (${cue}).
        </div>
      </div>

      <div style="position: relative; flex: 1; display: flex; flex-direction: column; justify-content: space-between; min-height: 0; margin: 4px 0 2px 0;">
        <div style="position: absolute; left: 50%; top: 15px; bottom: 15px; width: 2.5px; background: #000000; transform: translateX(-50%); z-index: 1;"></div>
        ${nodesHtml}
      </div>

      <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px dashed #000000; padding-top: 2px; font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 800; color: #000000; flex-shrink: 0; margin-bottom: 1px;">
        <span>&#9666; Causes, decrees &amp; triggers left</span>
        <span>${isFirst ? spineCfg.part1Continue : `Key Topic ${ktNum} Specification Spine Complete &rarr;`}</span>
      </div>

      ${renderClassicFooter(pageNum, footers[pageNum - 1], 20)}
    </div>
  </div>`;
  };

  return renderPart(2, true) + renderPart(3, false);
}

// ============================================================================
// PAGES 4–15: 3-PAGE ENQUIRY MODULES (OPEN EXERCISE-BOOK SPINE + Q2 + Q1)
// ============================================================================
function renderEnquirySpinePage(cfg, lessonData, ktNum, pageNum, footerText) {
  const parity = pageNum % 2 === 0 ? 'verso-page' : 'recto-page';
  const lessonId = cfg.id;
  const lessonUrl = `${HUB_BASE}/?view=lessons&unit=weimar_nazi_germany&lesson=${lessonId}`;
  const isWorkedPage4 = ktNum === 1 && pageNum === 4;
  const isThematic = (lessonData.spine_mode || cfg.spineMode) === 'thematic';
  const rawStages = lessonData.workbook_stages || cfg.stages || [];
  const startPage = pageNum;
  const endPage = pageNum + 2;
  const idxInKt = (cfg.lessonNum || 1) - 1;
  const textbookPages = `pp. ${4 + idxInKt * 2}–${5 + idxInKt * 2}`;
  const subTitle = (lessonData.title || cfg.title || '')
    .replace(/^(?:KT|Key Topic)\s*\d+(?:\.\d+)?\s*:?\s*/i, '')
    .trim();

  const roadmapRowsHtml = rawStages
    .map((st, sIdx) => {
      const stepNum = st.step || sIdx + 1;
      const stageDate = isThematic
        ? st.theme || st.date || st.dates || ''
        : st.date || st.dates || st.theme || '';
      const qText = (st.questionHeading || st.question || st.heading || '').replace(/^\[[\d\.]+\]\s*/, '').trim();
      return `
            <div style="display: flex; align-items: baseline; gap: 6px; font-family: 'Inter', sans-serif; font-size: 7.8pt; line-height: 1.24; border-bottom: ${sIdx < rawStages.length - 1 ? '0.65px dotted #71717a' : 'none'}; padding-bottom: ${sIdx < rawStages.length - 1 ? '1.8px' : '0'};">
              <span style="font-weight: 900; font-size: 7.4pt; min-width: 18px; color: #000000;">Q${stepNum}.</span>
              <span style="font-weight: 800; font-size: 7.1pt; min-width: 66px; color: #000000; white-space: nowrap;">${esc(stageDate)}</span>
              <span style="font-weight: 700; color: #000000; flex: 1;">${esc(qText)}</span>
            </div>`;
    })
    .join('\n');

  const workedAttr = isWorkedPage4
    ? `data-worked-cue="Q1 &bull; 1918" data-worked-note="[MODELLED Q1 NOTE] British blockade &rarr; Turnip Winter starvation (750k+ dead) &rarr; Kiel sailors&rsquo; mutiny (3 Nov) forced surrender"`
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
              Edexcel GCSE (1HI0/31) &bull; Paper 3 &bull; pp. ${startPage}&ndash;${endPage} &bull; Textbook ${textbookPages}
            </span>
          </div>
          <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.2pt; color: #000000; margin: 0 0 1px 0; font-weight: 900; line-height: 1.14;">
            ${esc(lessonData.enquiry || lessonData.enquiry_question || cfg.enquiryQuestion)}
          </h2>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 600; color: #000000; line-height: 1.14;">
            ${esc(subTitle)}
          </div>
        </div>
        <div style="flex-shrink: 0;">
          ${renderVersoLessonQr({
            unitId: 'weimar_nazi_germany',
            lessonId,
            hubUrl: lessonUrl,
            label: 'Audio &bull; Quiz',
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
          <span>10 Core Terms</span>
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
            KT ${ktNum}.${cfg.lessonNum} &bull; Edexcel Paper 3 Section A (1HI0/31)
          </span>
          <div style="display: flex; align-items: center; gap: 6px;">
            <span class="exam-provenance-pill ${provPill.cls}">${provPill.text}</span>
            <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 800; text-transform: uppercase;">12m &bull; 15 mins</span>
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

      <div style="border: 1.2px solid #000000; border-radius: 3px; padding: 3.5px 7px; background: #ffffff; display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-shrink: 0; margin-bottom: 2px;">
        <div style="display: flex; align-items: center; gap: 6px; min-width: 0;">
          <span style="font-family: 'Inter', sans-serif; font-size: 6.6pt; font-weight: 900; background: #000000; color: #ffffff; padding: 1px 5px; border-radius: 2px; text-transform: uppercase; white-space: nowrap;">
            Timeline Mission (p. ${timelinePage})
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.7pt; line-height: 1.18; color: #000000;">
            ${cfg.timelineMission}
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
// PAGES 16–19: SECTION B CAPSTONE ASSESSMENT (1-TO-1 DIGITAL PARITY)
// ============================================================================
function renderSectionBSourceCard(src, imgMap) {
  const imgHtml =
    src.image && imgMap[src.image]
      ? `<div style="text-align: center; margin: 3px 0; background: #ffffff;">
           <img src="${imgMap[src.image]}" alt="${esc(src.heading)}" style="max-height: 42mm; max-width: 100%; width: auto; height: auto; object-fit: contain; filter: grayscale(100%) contrast(1.12); border: 1px solid #000000; border-radius: 2px; display: block; margin: 0 auto;" />
         </div>`
      : '';
  return `
        <div style="border: 1.2px solid #000000; border-radius: 3px; padding: 4px 6.5px; background: #ffffff; display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <div style="border-bottom: 1px solid #000000; padding-bottom: 1.5px; margin-bottom: 2px; display: flex; justify-content: space-between; align-items: baseline;">
              <strong style="font-family: 'Inter', sans-serif; font-size: 7.1pt; text-transform: uppercase; letter-spacing: 0.45px; color: #000000;">
                ${esc(src.tag)}
              </strong>
              <span style="font-family: 'Inter', sans-serif; font-size: 6.2pt; font-weight: 700; color: #334155;">1HI0/31</span>
            </div>
            <div style="font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 800; color: #000000; margin-bottom: 1.5px; line-height: 1.15;">
              ${esc(src.heading)}
            </div>
            ${imgHtml}
            <div style="font-family: 'Inter', sans-serif; font-size: 6.25pt; font-style: italic; color: #333333; margin-bottom: 2px; line-height: 1.16;">
              ${esc(sanitizeArchiveText(src.provenance))}
            </div>
          </div>
          <div style="font-family: 'Georgia', serif; font-size: 7.0pt; line-height: 1.22; color: #000000; border-top: 0.8px solid #cbd5e1; padding-top: 2px;">
            ${src.text}
          </div>
        </div>`;
}

function renderSectionBPages(ktId, footerTexts, imgMap) {
  const sb = WEIMAR_SECTION_B[ktId];
  if (!sb) throw new Error(`Missing Section B data for ${ktId}`);

  // PAGE 16 (VERSO): SOURCES B & C + QUESTION 3(a) START
  const p16 = `
  <div class="page page-container verso-page interior-monochrome" id="page-16">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 3.5px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px; text-transform: uppercase; letter-spacing: 0.45px;">
            SECTION B: SOURCES &amp; INTERPRETATIONS CAPSTONE
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 800; text-transform: uppercase; color: #000000;">
            Key Topic ${sb.keyTopicNum} &bull; Edexcel Paper 3 (36m + 4 SPaG)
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
          <strong>COPE Triangle (Digital Audio Tour Available):</strong> Evaluate Content + Provenance (Nature, Origin, Purpose) + Own Knowledge for Source B, then Source C.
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

  // PAGE 17 (RECTO): Q3(a) CONTINUED + INTERPRETATIONS 1 & 2 + Q3(b) [4 MARKS]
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

      ${renderClassicFooter(17, footerTexts[16], 20)}
    </div>
  </div>`;

  // PAGE 18 (VERSO): Q3(c) WHY VIEWS DIFFER [4 MARKS] + Q3(d) SETUP & OPENING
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
          3(d) ${formatMarksNowrap(esc(cleanStem(sb.q3d.stem)) + ' [16 marks + 4 marks SPaG]')}
        </div>

        <div style="background: #f4f4f5; border: 1px solid #000000; border-left: 3px solid #000000; padding: 2.5px 7px; font-family: 'Inter', sans-serif; font-size: 6.45pt; line-height: 1.18; color: #000000; margin-bottom: 2.5px; flex-shrink: 0;">
          <strong>Criteria &amp; Thesis Setup:</strong> ${sb.planning3d ? esc(sb.planning3d.thesisPrompt) : 'Establish your judgment criteria, quote Interpretations 1 &amp; 2, and apply own knowledge.'}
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

  // PAGE 19 (RECTO): Q3(d) EXTENDED EVALUATIVE ESSAY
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

// ============================================================================
// PAGE 20: EDITORIAL OUTSIDE BACK COVER (10-Q TRACKER + DIRT + ANCHOR DATES)
// ============================================================================
function renderWeimarBackCover(ktId, ktMeta, cfgs, footerText) {
  const ktNum = ktMeta.keyTopicNum;
  const c = COVER_DETAILS[ktId];
  const unitHubQrSvg = generateQrSvg(`${HUB_BASE}/?view=lessons&unit=weimar_nazi_germany&lesson=${cfgs[0].id}`);

  const lessonCardsHtml = cfgs
    .map((cfg, idx) => {
      const startPage = 4 + idx * 3;
      const endPage = startPage + 2;
      const lessonUrl = `${HUB_BASE}/?view=lessons&unit=weimar_nazi_germany&lesson=${cfg.id}`;
      const qrSvg = generateQrSvg(lessonUrl);
      const shortTitle = cfg.title.replace(/^KT\s*\d+\.\d+\s*:\s*/i, '');
      return `
      <div style="display: flex; align-items: stretch; gap: 8px; border: 1.2px solid #cbd5e1; border-left: 3.5px solid #0f284e; border-radius: 3.5px; padding: 4px 8px; background: #ffffff;">
        <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; justify-content: space-between; gap: 2.5px;">
          <div style="display: flex; align-items: baseline; justify-content: space-between; gap: 6px;">
            <div style="min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
              <span style="background: #0f284e; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; padding: 1px 5px; border-radius: 2px; margin-right: 5px;">KT ${ktNum}.${cfg.lessonNum}</span>
              <span style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.2pt; font-weight: 900; color: #0f284e;">${esc(shortTitle)}</span>
            </div>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 700; color: #475569; white-space: nowrap; flex-shrink: 0;">pp. ${startPage}&ndash;${endPage}</span>
          </div>
          <div style="display: flex; align-items: center; justify-content: space-between; background: #f8fafc; border-top: 0.9px solid #cbd5e1; border-bottom: 0.9px solid #cbd5e1; padding: 2.5px 8px; font-family: 'Inter', sans-serif;">
            <div style="display: flex; align-items: baseline; gap: 5px; font-size: 7.9pt;"><span style="font-weight: 800; text-transform: uppercase; color: #0f284e; font-size: 7.5pt;">Do Now</span><span style="font-weight: 800; color: #0f172a; min-width: 10mm; text-align: right;">/ 10</span></div>
            <div style="width: 1px; height: 10px; background: #cbd5e1;"></div>
            <div style="display: flex; align-items: baseline; gap: 5px; font-size: 7.9pt;"><span style="font-weight: 800; text-transform: uppercase; color: #0f284e; font-size: 7.5pt;">Q1 Source</span><span style="font-weight: 800; color: #0f172a; min-width: 9mm; text-align: right;">/ 4</span></div>
            <div style="width: 1px; height: 10px; background: #cbd5e1;"></div>
            <div style="display: flex; align-items: baseline; gap: 5px; font-size: 7.9pt;"><span style="font-weight: 800; text-transform: uppercase; color: #0f284e; font-size: 7.5pt;">Q2 Why</span><span style="font-weight: 800; color: #0f172a; min-width: 10mm; text-align: right;">/ 12</span></div>
            <div style="width: 1px; height: 10px; background: #cbd5e1;"></div>
            <div style="display: flex; align-items: baseline; gap: 5px; font-size: 7.9pt;"><span style="font-weight: 800; text-transform: uppercase; color: #b91c1c; font-size: 7.5pt;">10-Q Home Quiz</span><span style="font-weight: 800; color: #0f172a; min-width: 10mm; text-align: right;">/ 10</span></div>
          </div>
        </div>
        <div style="width: 16.5mm; flex-shrink: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; border-left: 1px dashed #cbd5e1; padding-left: 6px;">
          <div style="width: 13mm; height: 13mm; padding: 1.5px; border: 1px solid #0f284e; background: #ffffff;">${qrSvg}</div>
          <div data-qr-caption style="font-family: 'Inter', sans-serif; font-size: 6.2pt; font-weight: 900; letter-spacing: 0.3px; color: #0f284e; margin-top: 1.5px; text-align: center;">10-Q QUIZ</div>
        </div>
      </div>`;
    })
    .join('\n');

  const anchorDatesHtml = c.anchorDates
    .map(
      (d) => `
      <div style="display: flex; align-items: baseline; gap: 6px; font-family: 'Inter', sans-serif; font-size: 7.9pt; line-height: 1.22;">
        <span style="background: #f1f5f9; border: 0.9px solid #0f284e; color: #0f284e; font-weight: 900; font-size: 7.5pt; padding: 0.5px 5px; border-radius: 2px; white-space: nowrap; flex-shrink: 0;">${esc(d.date)}</span>
        <span style="color: #1e293b; font-weight: 600;">${esc(d.event)}</span>
      </div>`,
    )
    .join('\n');

  const linesBlock = (n) =>
    Array.from({ length: n })
      .map(() => `<div data-dirt-line style="height: 7.2mm; border-bottom: 0.85px solid #475569;"></div>`)
      .join('');

  return `
  <div class="page page-container verso-page" id="page-20" data-backcover-page data-department-name="The History Department">
    <div class="page-body-full" style="display: flex; flex-direction: column; justify-content: space-between; height: 100%; font-family: 'Inter', sans-serif; color: #0f172a;">
      <div>
        <div style="display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2.5px solid #0f284e; padding-bottom: 3.5px; margin-bottom: 4.5px;">
          <div>
            <div style="font-size: 7.6pt; font-weight: 800; letter-spacing: 0.9px; text-transform: uppercase; color: #b91c1c; margin-bottom: 1px;">
              Key Topic ${ktNum} &bull; Progress, Homework &amp; Home Revision
            </div>
            <h1 style="font-family: 'Playfair Display', Georgia, serif; font-size: 14.5pt; font-weight: 900; color: #0f284e; margin: 0; line-height: 1.06;">
              ${esc(ktMeta.title)}
            </h1>
          </div>
          <div style="text-align: right; flex-shrink: 0;">
            <div style="font-size: 9.6pt; font-weight: 900; letter-spacing: 0.65px; text-transform: uppercase; color: #0f284e;">
              <span class="school-brand-target">The History Department</span>
            </div>
            <div style="font-size: 7.6pt; font-weight: 600; color: #475569;">
              The History Revision Hub &bull; Edexcel GCSE (1HI0/31)
            </div>
          </div>
        </div>

        <div style="display: grid; grid-template-columns: 2.2fr 1fr 0.9fr 0.9fr; gap: 12px; background: #f8fafc; border: 1.2px solid #cbd5e1; border-left: 3.5px solid #0f284e; border-radius: 3px; padding: 4.5px 10px; margin-bottom: 4.5px;">
          <div style="display: flex; align-items: baseline; gap: 6px; font-size: 8.1pt; font-weight: 800; text-transform: uppercase; color: #0f284e;"><span>Name:</span><span style="flex: 1; border-bottom: 1px solid #64748b; height: 10px;"></span></div>
          <div style="display: flex; align-items: baseline; gap: 6px; font-size: 8.1pt; font-weight: 800; text-transform: uppercase; color: #0f284e;"><span>Class:</span><span style="flex: 1; border-bottom: 1px solid #64748b; height: 10px;"></span></div>
          <div style="display: flex; align-items: baseline; gap: 6px; font-size: 8.1pt; font-weight: 800; text-transform: uppercase; color: #0f284e;"><span>Target:</span><span style="flex: 1; border-bottom: 1px solid #64748b; height: 10px;"></span></div>
          <div style="display: flex; align-items: baseline; gap: 6px; font-size: 8.1pt; font-weight: 800; text-transform: uppercase; color: #0f284e;"><span>CWA:</span><span style="flex: 1; border-bottom: 1px solid #64748b; height: 10px;"></span></div>
        </div>

        <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 3px;">
          <h2 style="font-size: 8.8pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.45px; color: #0f284e; margin: 0;">
            Lesson Progress &amp; Home Quiz Tracker
          </h2>
          <span style="font-size: 7.6pt; font-weight: 600; color: #475569;">
            Scan any QR on a phone for a 2-minute 10-question quiz &amp; audio summary
          </span>
        </div>
        <div style="display: flex; flex-direction: column; gap: 4px; margin-bottom: 4.5px;">
          ${lessonCardsHtml}
        </div>
      </div>

      <div style="border: 1.3px solid #0f284e; border-radius: 4px; overflow: hidden; margin-bottom: 4.5px; flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div style="background: #0f284e; color: #ffffff; padding: 3.5px 10px; display: flex; justify-content: space-between; align-items: center; flex-shrink: 0; gap: 8px;">
          <span style="font-size: 8.1pt; font-weight: 900; letter-spacing: 0.35px; text-transform: uppercase; white-space: nowrap;">
            Whole-Topic Teacher Feedback (DIRT)
          </span>
          <div style="display: flex; gap: 12px; font-size: 7.7pt; font-weight: 800; white-space: nowrap;">
            <span>Sec B Capstone (pp. 16&ndash;19): <span style="display: inline-block; width: 9mm; border-bottom: 1px solid rgba(255,255,255,0.85); margin-left: 2px;"></span> / 36 (+4)</span>
            <span>Topic Grade: <span style="display: inline-block; width: 10mm; border-bottom: 1px solid rgba(255,255,255,0.85); margin-left: 2px;"></span></span>
          </div>
        </div>
        <div style="padding: 4.5px 10px; display: flex; flex-direction: column; justify-content: space-between; gap: 3px; flex: 1; min-height: 0;">
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px;">
            <div>
              <div style="font-size: 7.7pt; font-weight: 900; text-transform: uppercase; color: #0f284e; margin-bottom: 1px;">What Went Well (WWW)</div>
              ${linesBlock(3)}
            </div>
            <div>
              <div style="font-size: 7.7pt; font-weight: 900; text-transform: uppercase; color: #b91c1c; margin-bottom: 1px;">Priority Next Step (EBI)</div>
              ${linesBlock(3)}
            </div>
          </div>
          <div>
            <div style="font-size: 7.7pt; font-weight: 900; text-transform: uppercase; color: #0f284e; margin-bottom: 1px;">Pupil Green-Pen Response (What I will improve in my next Paper 3 answer)</div>
            ${linesBlock(4)}
          </div>
          <div style="display: grid; grid-template-columns: 1.2fr 1.2fr 0.7fr; gap: 12px; margin-top: auto; padding-top: 3.5px; border-top: 1px dashed #cbd5e1; font-size: 7.7pt; font-weight: 800; color: #334155; text-transform: uppercase;">
            <div style="display: flex; align-items: baseline; gap: 5px;"><span>Teacher:</span><span style="flex: 1; border-bottom: 1px solid #475569; height: 10px;"></span></div>
            <div style="display: flex; align-items: baseline; gap: 5px;"><span>Parent / Carer Sign:</span><span style="flex: 1; border-bottom: 1px solid #475569; height: 10px;"></span></div>
            <div style="display: flex; align-items: baseline; gap: 5px;"><span>Date:</span><span style="flex: 1; border-bottom: 1px solid #475569; height: 10px;"></span></div>
          </div>
        </div>
      </div>

      <div>
        <div style="border: 1.2px solid #cbd5e1; border-top: 2px solid #0f284e; border-radius: 3.5px; padding: 4.5px 9px; background: #ffffff; margin-bottom: 4.5px;">
          <div style="font-size: 8.1pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px; color: #0f284e; margin-bottom: 3px; display: flex; justify-content: space-between; align-items: baseline;">
            <span>Key Topic ${ktNum} &bull; Six Anchor Dates to Know Cold</span>
            <span style="font-weight: 600; text-transform: none; letter-spacing: 0; color: #64748b; font-size: 7.5pt;">Cover the events and test yourself from the dates</span>
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 3px 12px;">
            ${anchorDatesHtml}
          </div>
        </div>

        <div style="display: flex; align-items: center; justify-content: space-between; gap: 10px; background: #f8fafc; border: 1.2px solid #0f284e; border-left: 4px solid #b91c1c; border-radius: 3.5px; padding: 4.5px 10px; margin-bottom: 3.5px;">
          <div style="flex: 1;">
            <div style="font-size: 8.1pt; font-weight: 900; text-transform: uppercase; color: #0f284e; margin-bottom: 1.5px;">How Parents &amp; Carers Can Help in 5 Minutes a Week</div>
            <p style="font-size: 7.7pt; line-height: 1.28; color: #334155; margin: 0;">Point any phone camera at a lesson QR above to open a <strong>10-question retrieval quiz</strong>, <strong>audio narration</strong>, and <strong>key-term flashcards</strong> &mdash; no login needed. Ask your child to talk through the timeline (pp. 2&ndash;3) before assessments.</p>
          </div>
          <div style="display: flex; align-items: center; gap: 7px; flex-shrink: 0; padding-left: 10px; border-left: 1px solid #cbd5e1;">
            <div style="text-align: right; font-size: 7.5pt; line-height: 1.2; color: #0f284e;">
              <strong style="display: block; font-size: 7.6pt; text-transform: uppercase;">Full KT${ktNum} Hub</strong>
              Audio &bull; Tours &bull; Quizzes<br/>
              historyrevisionhub.co.uk
            </div>
            <div style="width: 14mm; height: 14mm; border: 1px solid #0f284e; padding: 1.5px; background: #ffffff;">${unitHubQrSvg}</div>
          </div>
        </div>

        ${renderClassicFooter(20, footerText, 20)}
      </div>
    </div>
  </div>`;
}

function buildWeimarKeyTopicWorkbook(ktId, imgMap = {}) {
  const ktMeta = WEIMAR_KEY_TOPICS_METADATA[ktId];
  if (!ktMeta) throw new Error(`Unknown Key Topic ID: ${ktId}`);

  const footers = WEIMAR_FOOTERS[ktId];
  const ktNum = ktMeta.keyTopicNum;
  const enquiryConfigs = WEIMAR_ENQUIRY_CONFIGS[ktId] || [];

  let html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Key Topic ${ktNum}: ${esc(ktMeta.title)} — Pupil Workbook (1HI0/31)</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=Playfair+Display:ital,wght@0,700;0,800;0,900;1,700;1,800&display=swap" rel="stylesheet">
  ${GOLDEN_STYLE}
  ${WNG_EXTRA_STYLE}
</head>
<body>
`;

  html += renderWeimarFrontCover(ktId, ktMeta, footers[0], imgMap);
  html += renderTimelineSpread(ktId, ktNum, footers);

  enquiryConfigs.forEach((cfg, idx) => {
    const spinePageNum = 4 + idx * 3;
    const qPart1PageNum = spinePageNum + 1;
    const qPart2PageNum = spinePageNum + 2;
    const lessonData = LESSON_MAP[cfg.id];
    if (!lessonData) throw new Error(`Missing lesson data for ${cfg.id}`);

    html += renderEnquirySpinePage(cfg, lessonData, ktNum, spinePageNum, footers[spinePageNum - 1]);
    html += renderModulePage2(cfg, ktNum, idx, spinePageNum, qPart1PageNum, footers[qPart1PageNum - 1]);
    html += renderModulePage3(cfg, ktNum, qPart2PageNum, footers[qPart2PageNum - 1]);
  });

  html += renderSectionBPages(ktId, footers, imgMap);
  html += renderWeimarBackCover(ktId, ktMeta, enquiryConfigs, footers[19]);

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
      if (parsed.numpages !== 20) {
        throw new Error(`❌ Skia Spillover on ${kt}: got ${parsed.numpages} pages (expected 20)!`);
      }
      if (sizeMiB >= 24) {
        throw new Error(`❌ PDF Size Gate failed on ${kt}: ${sizeMiB.toFixed(2)} MiB >= 24 MiB!`);
      }
      compiledPdfs.push(pdfPath);
      console.log(`✅ Compiled & Verified ${kt}: ${parsed.numpages}/20 pages, ${sizeMiB.toFixed(2)} MiB, 0px overflow -> ${pdfPath}`);
    }
  } finally {
    await browser.close();
  }

  if (targets.length === 4) {
    const mergedPdf = await PDFDocument.create();
    for (const p of compiledPdfs) {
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
    if (masterParsed.numpages !== 80) {
      throw new Error(`❌ Master Workbook expected 80 pages, got ${masterParsed.numpages}`);
    }
    if (masterMiB >= 18) {
      throw new Error(`❌ Master Workbook PDF too heavy: ${masterMiB.toFixed(2)} MiB >= 18 MiB`);
    }

    const sampleHtml = fs.readFileSync(path.join(ROOT, 'public', 'units', 'weimar_nazi_germany', 'pupil_workbook_KT1.html'), 'utf8');
    const headPart = sampleHtml
      .split('<body>')[0]
      .replace(/Key Topic 1:[^<]*/, 'Weimar and Nazi Germany, 1918–1939 — Complete Master Pupil Workbook (KT1–KT4 • 80 Pages)');
    const tailPart = '  <script>' + sampleHtml.split('<script>')[1];
    const masterHtml = `${headPart}<body>\n${combinedBodyChunks.join('\n')}\n${tailPart}`;
    fs.writeFileSync(path.join(ROOT, 'public', 'units', 'weimar_nazi_germany', 'pupil_workbook.html'), masterHtml, 'utf8');
    fs.writeFileSync(path.join(ROOT, 'units', 'weimar_nazi_germany', 'pupil_workbook.html'), masterHtml, 'utf8');

    console.log(
      `✅ Merged & Verified Master Pupil Workbook: ${masterParsed.numpages}/80 pages, ${masterMiB.toFixed(2)} MiB -> ${masterPdfPath}`,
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
