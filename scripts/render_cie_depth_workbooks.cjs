/**
 * Shared Parameterized 32-Page Flagship Pupil Workbook Compiler
 * for Cambridge IGCSE History (0470/0977) Depth Studies (`cie_germany`, `cie_russia`, `cie_usa`, `cie_ww1`).
 * Usage: node scripts/render_cie_depth_workbooks.cjs <unit_id>
 */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { generateQrSvg } = require('./components/render_standard_cover.cjs');
const {
  renderGcseEditorialBackCover,
  getGcseBackCoverCss,
  getGcseBackCoverCustomizerScript,
} = require('./components/render_gcse_editorial_back_cover.cjs');
const { renderGcseOpenVerso, getGcseOpenVersoScript } = require('./components/render_gcse_open_verso.cjs');

const ROOT = path.resolve(__dirname, '..');
const HUB_BASE = 'https://historystep.co.uk';
const TOTAL_PAGES = 32;
const SCRATCH_PREVIEWS = 'C:\\Users\\fives\\.gemini\\antigravity\\brain\\fc0eacf3-170c-4629-8dd7-1e7f0c9e55c8\\scratch\\print_previews';

const WB_CONFIGS = {
  cie_germany: {
    examGuideKey: 'cie_0470_depth_b',
    title: 'Germany, 1918–45',
    shortBadge: 'For Cambridge IGCSE (0470/0977) • Depth Study B',
    heroKicker: 'Cambridge IGCSE Depth Study B Pupil Workbook • 32 Pages • Zero SPaG Marks',
    heroSub: 'Weimar Republic • Hitler’s Rise • Police State & Holocaust • Daily Life & Total War',
    heroGrad: 'linear-gradient(135deg, #0f172a 0%, #991b1b 100%)',
    accent: '#991b1b',
    accentSoft: '#fef2f2',
    accentBorder: '#fecaca',
    footerTitle: 'Germany, 1918–45 (Depth Study B)',
    plateCaption: 'Berlin crowds along Unter den Linden supporting the Ebert–Scheidemann republic, winter 1918–1919 (Public Domain).',
    spotPoints: [
      'Republican banners reading “For Ebert–Scheidemann, against terror!” amid Berlin’s turbulent November 1918 revolution.',
      'Germany swung from democratic hope in 1918–19 through hyperinflation, Great Depression, and legal dictatorship by 1934.',
      'Twelve years of Nazi control ended in Holocaust atrocities, bombed cities, and unconditional surrender in May 1945.',
    ],
    discussionPrompt: 'Across 1918–1945, what broke Weimar democracy more decisively: built-in constitutional flaws, the Great Depression, or elite miscalculation?',
    focusHeaders: [
      'Focus 1: Was the Weimar Republic doomed from the start? (1918–1929)',
      'Focus 2: Why was Hitler able to dominate Germany by 1934?',
      'Focus 3: How effectively did the Nazis control Germany, 1933–45?',
      'Focus 4: What was it like to live in Nazi Germany? (1933–1945)',
    ],
    workedCue: 'Nov 1918',
    workedNote: 'Naval blockade + Kiel Mutiny → Kaiser abdicates 9 Nov → Ebert signs Armistice → stab-in-the-back myth',
    spineI: 'Master Revision Spine • Part I: Focuses 1–2 (1918–1934)',
    spineII: 'Master Revision Spine • Part II: Focuses 3–4 (1933–1945)',
    chronoEvents: ['Kiel Mutiny & Armistice (1918)', 'Treaty of Versailles signed (1919)', 'Ruhr Crisis & Hyperinflation (1923)', 'Munich Putsch & Mein Kampf (1923–24)', 'Dawes Plan & Locarno Pact (1924–25)', 'Wall Street Crash (1929)', 'Hitler Appointed Chancellor (Jan 1933)', 'Enabling Act & Long Knives (1933–34)', 'Nuremberg Laws & Kristallnacht (1935–38)', 'Wannsee & Holocaust (1942–45)', 'White Rose & July Bomb Plot (1943–44)', 'Dresden & Collapse (May 1945)'],
    plannerBoxes: ['F1: Was Weimar Doomed?', 'F1: Golden Twenties Real?', 'F2: Why Hitler Chancellor?', 'F3: Informers vs Camps?', 'F3: Resistance Effective?', 'F4: Workers Better Off?'],
    miniMockA: 'Describe the main features of the Weimar Constitution (1919).',
    miniMockB: 'Why did Nazi election support surge between 1929 and July 1932?',
    miniMockC: '‘Total War destroyed genuine Nazi support by May 1945.’ How far do you agree?',
    anchorDates: [
      { date: '9–11 Nov 1918', event: 'Abdication & Armistice' },
      { date: '28 Jun 1919', event: 'Treaty of Versailles' },
      { date: 'Oct 1929', event: 'Wall Street Crash' },
      { date: '30 Jan 1933', event: 'Hitler Chancellor' },
      { date: '9–10 Nov 1938', event: 'Kristallnacht' },
      { date: '8 May 1945', event: 'Unconditional surrender' },
    ],
  },
  cie_russia: {
    examGuideKey: 'cie_0470_depth_c',
    title: 'Russia, 1905–41',
    shortBadge: 'For Cambridge IGCSE (0470/0977) • Depth Study C',
    heroKicker: 'Cambridge IGCSE Depth Study C Pupil Workbook • 32 Pages • Zero SPaG Marks',
    heroSub: 'Tsarist Autocracy • 1917 Revolutions • Bolshevik Survival • Stalin’s Terror & Plans',
    heroGrad: 'linear-gradient(135deg, #1e1b4b 0%, #b91c1c 100%)',
    accent: '#b91c1c',
    accentSoft: '#fef2f2',
    accentBorder: '#fecaca',
    footerTitle: 'Russia, 1905–41 (Depth Study C)',
    plateCaption: 'Peace demonstration in Petrograd, December 1917, marking the dramatic transition from Romanov empire to Soviet state (Public Domain).',
    spotPoints: [
      'Mass revolutionary banners and crowds filling Petrograd streets amid the collapse of Tsarism and the First World War.',
      'Between 1905 and 1924, Russia moved from autocracy through two 1917 revolutions, Civil War, and Lenin’s NEP.',
      'Stalin transformed the USSR into an industrial giant—bought through collectivisation famine, purges, and Gulags.',
    ],
    discussionPrompt: 'Across 1905–1941, did Russia undergo genuine liberation—or exchange Tsarist autocracy for an even harsher dictatorship?',
    focusHeaders: [
      'Focus 1: Why did the Tsarist regime collapse in 1917? (1905–1917)',
      'Focus 2: How did the Bolsheviks gain and consolidate power? (1917–1924)',
      'Focus 3: How did Stalin gain and hold on to power? (1924–1941)',
      'Focus 4: What was the impact of Stalin’s economic policies? (1928–1941)',
    ],
    workedCue: '1905',
    workedNote: 'Autocracy + Okhrana + Russification → poor peasants (mir) + 11-hr factory shifts → Liberals, SRs, Mensheviks, Bolsheviks',
    spineI: 'Master Revision Spine • Part I: Focuses 1–2 (1905–1924)',
    spineII: 'Master Revision Spine • Part II: Focuses 3–4 (1924–1941)',
    chronoEvents: ['Bloody Sunday & Oct Manifesto (1905)', 'Lena Goldfields massacre (1912)', 'March Revolution & Abdication (1917)', 'April Theses & Kornilov Affair (1917)', 'Nov Seizure & Sovnarkom (1917)', 'Treaty of Brest-Litovsk (Mar 1918)', 'Kronstadt Mutiny & NEP (1921)', 'Stalin defeats all rivals (1924–29)', 'Collectivisation & Holodomor (1929–33)', 'Kirov Murder & Show Trials (1934–38)', 'Stalin Constitution & Great Retreat (1936)', 'Five-Year Plans peak (1928–41)'],
    plannerBoxes: ['F1: Why 1917 Fell?', 'F2: Why Reds Won?', 'F2: Why NEP Needed?', 'F3: Why Stalin Won?', 'F4: Holodomor Cause?', 'F4: Plans Success?'],
    miniMockA: 'Describe the main terms of the Treaty of Brest-Litovsk (March 1918).',
    miniMockB: 'Why was Stalin able to defeat Leon Trotsky in the leadership struggle?',
    miniMockC: '‘Collectivisation was a total disaster for the Soviet Union.’ How far do you agree?',
    anchorDates: [
      { date: '22 Jan 1905', event: 'Bloody Sunday' },
      { date: '15 Mar 1917', event: 'Tsar abdicates' },
      { date: '6–7 Nov 1917', event: 'Bolshevik seizure' },
      { date: 'Mar 1921', event: 'Kronstadt & NEP' },
      { date: '1 Dec 1934', event: 'Kirov assassinated' },
      { date: '1932–1933', event: 'Holodomor famine' },
    ],
  },
  cie_usa: {
    examGuideKey: 'cie_0470_depth_d',
    title: 'The United States, 1919–41',
    shortBadge: 'For Cambridge IGCSE (0470/0977) • Depth Study D',
    heroKicker: 'Cambridge IGCSE Depth Study D Pupil Workbook • 32 Pages • Zero SPaG Marks',
    heroSub: '1920s Boom & Inequality • Roaring Twenties & Intolerance • Crash & Depression • New Deal',
    heroGrad: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%)',
    accent: '#1e3a8a',
    accentSoft: '#eff6ff',
    accentBorder: '#bfdbfe',
    footerTitle: 'The United States, 1919–41 (Depth Study D)',
    plateCaption: 'Henry Ford’s moving assembly line at Highland Park, Michigan—pioneering fast, standardised mass production in the 1920s (Public Domain).',
    spotPoints: [
      'Workers standing beside identical Model T chassis as moving belts slashed build times from twelve hours to ninety-three minutes.',
      'Between 1919 and 1929, booming cars and credit sat beside struggling farms, Prohibition crime, and fierce racial intolerance.',
      'The 1929 Wall Street Crash triggered 12 million jobless and Dust Bowl exile—leading to FDR’s New Deal and 1941 war orders.',
    ],
    discussionPrompt: 'Across 1919–1941, did the New Deal truly solve the Great Depression—or did wartime orders finish what peacetime reform began?',
    focusHeaders: [
      'Focus 1: How far did the US economy boom in the 1920s? (1919–1929)',
      'Focus 2: How far did US society change in the 1920s? (1919–1929)',
      'Focus 3: What were the causes and consequences of the Wall Street Crash? (1929–1933)',
      'Focus 4: How successful was the New Deal? (1933–1941)',
    ],
    workedCue: '1914–1922',
    workedNote: 'WWI Allied profits + coal/oil/electricity → laissez-faire + Fordney tariff → ads + hire purchase credit',
    spineI: 'Master Revision Spine • Part I: Focuses 1–2 (1919–1929)',
    spineII: 'Master Revision Spine • Part II: Focuses 3–4 (1929–1941)',
    chronoEvents: ['Fordney-McCumber tariff & boom (1922)', 'Model T mass production peak (1920s)', 'Prohibition & Volstead Act (1920–33)', 'Immigration Quotas & KKK peak (1924–25)', 'Scopes Monkey Trial (1925)', 'Black Thursday & Tuesday (Oct 1929)', 'Bank collapses & Hoovervilles (1929–33)', 'Bonus Army & FDR landslide (1932)', 'Hundred Days & TVA dams (1933)', 'Second New Deal & Social Security (1935)', 'Schechter & court-packing (1935–37)', 'Lend-Lease & Pearl Harbor (1941)'],
    plannerBoxes: ['F1: Boom Causes?', 'F1: Who Missed Out?', 'F2: Why Dry Law Failed?', 'F3: Crash Causes?', 'F4: 1st vs 2nd Deal?', 'F4: Deal Success?'],
    miniMockA: 'Describe how Prohibition led to organised crime during the 1920s.',
    miniMockB: 'Why did President Hoover lose the 1932 election by a landslide?',
    miniMockC: '‘The New Deal was a complete success.’ How far do you agree?',
    anchorDates: [
      { date: 'Jan 1920', event: 'Prohibition begins' },
      { date: '1924', event: 'Quota Act (1890 base)' },
      { date: '29 Oct 1929', event: 'Black Tuesday crash' },
      { date: 'Jul 1932', event: 'Bonus Army cleared' },
      { date: '4 Mar 1933', event: 'FDR takes office' },
      { date: '7 Dec 1941', event: 'Pearl Harbor attack' },
    ],
  },
  cie_ww1: {
    examGuideKey: 'cie_0470_depth_a',
    title: 'The First World War, 1914–18',
    shortBadge: 'For Cambridge IGCSE (0470/0977) • Depth Study A',
    heroKicker: 'Cambridge IGCSE Depth Study A Pupil Workbook • 32 Pages • Zero SPaG Marks',
    heroSub: 'Western Front Stalemate • Global & Naval War • Home Fronts • 1918 Armistice',
    heroGrad: 'linear-gradient(135deg, #0f172a 0%, #7f1d1d 100%)',
    accent: '#7f1d1d',
    accentSoft: '#fef2f2',
    accentBorder: '#fecaca',
    footerTitle: 'The First World War, 1914–18 (Depth Study A)',
    plateCaption: 'British infantry resting along a trench road near Ginchy during the Battle of the Somme, September 1916 (Public Domain).',
    spotPoints: [
      'Exhausted soldiers sheltering beside trench walls after months of grinding artillery attrition.',
      'Between 1914 and 1918, fighting spread across Western trenches, Russia, Gallipoli, Africa, oceans, and civilian kitchens.',
      'US entry, combined-arms Hundred Days tactics, blockade hunger, and the Kiel Mutiny ended fighting on 11 November 1918.',
    ],
    discussionPrompt: 'Across 1914–1918, did battlefield breakthroughs or home-front endurance decide Germany’s surrender on 11 November 1918?',
    focusHeaders: [
      'Focus 1: Why did the war on the Western Front become stalemated? (1914–1917)',
      'Focus 2: How important were the other fronts & global war? (1914–1918)',
      'Focus 3: How important were the home fronts? (1914–1918)',
      'Focus 4: Why did Germany ask for an armistice in 1918? (1917–1918)',
    ],
    workedCue: 'Aug–Sep 1914',
    workedNote: 'Belgian resistance + BEF + fast Russian attack → troops diverted east → Marne halt → trenches to North Sea',
    spineI: 'Master Revision Spine • Part I: Focuses 1–2 (1914–1918)',
    spineII: 'Master Revision Spine • Part II: Focuses 3–4 (1914–1918)',
    chronoEvents: ['Schlieffen Plan & Marne (1914)', 'Trench stalemate & gas (1914–15)', 'Verdun, Somme & Jutland (1916)', 'Passchendaele mud (1917)', 'Gallipoli & Arab Revolt (1915–18)', 'Brest-Litovsk exit (Mar 1918)', 'DORA, conscription & women (1914–18)', 'Turnip Winter & blockade (1916–17)', 'US entry & convoys (1917)', 'Spring Offensive (Mar 1918)', 'Allied Hundred Days (Aug 1918)', 'Kiel Mutiny & Armistice (Nov 1918)'],
    plannerBoxes: ['F1: Why Stalemate?', 'F1: Attrition Cost?', 'F2: Sea & Blockade?', 'F3: Home Front Strain?', 'F4: USA Impact?', 'F4: Why Armistice?'],
    miniMockA: 'Describe how the Allied convoy system protected merchant shipping in 1917–1918.',
    miniMockB: 'Why did Russia collapse out of the First World War by March 1918?',
    miniMockC: '‘Internal revolution was the main reason Germany signed the Armistice.’ How far do you agree?',
    anchorDates: [
      { date: '4 Aug 1914', event: 'Britain declares war' },
      { date: '1 Jul 1916', event: 'Somme opening day' },
      { date: '6 Apr 1917', event: 'USA declares war' },
      { date: '3 Mar 1918', event: 'Brest-Litovsk signed' },
      { date: '8 Aug 1918', event: 'Battle of Amiens' },
      { date: '11 Nov 1918', event: 'Compiègne Armistice' },
    ],
  },
};

function esc(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function getBase64Image(relPath) {
  if (!relPath) return '';
  const cand = path.join(ROOT, 'public', relPath.replace(/^\//, ''));
  if (fs.existsSync(cand) && fs.statSync(cand).isFile()) {
    return `data:${path.extname(cand).toLowerCase() === '.png' ? 'image/png' : 'image/jpeg'};base64,` + fs.readFileSync(cand).toString('base64');
  }
  return '';
}
function cleanStem(q) {
  return String(q || '').replace(/\s*\[\d+\s*marks?\]\s*$/i, '').trim();
}

const cmeGoldenSrc = fs.readFileSync(path.join(ROOT, 'scripts', 'components', 'render_cme_golden_booklet.cjs'), 'utf8');
const GOLDEN_STYLE = cmeGoldenSrc.match(/<style>[\s\S]*?<\/style>/)[0];

function buildWorkbookData(unitId) {
  const unitData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', `${unitId}.json`), 'utf8'));
  const lessons = unitData.lessons.map((lesson, idx) => {
    const num = idx + 1;
    const qs = lesson.exam_practice.questions;
    return {
      id: lesson.id, lessonId: lesson.id, slug: lesson.slug, num, code: lesson.prefix,
      subTitle: lesson.title.replace(/^KT\s*\d+\.\d+:\s*/, ''),
      inquiryQuestion: lesson.enquiry,
      textbookPages: `pp. ${num * 2 + 2}–${num * 2 + 3}`,
      leftPage: 2 + idx * 2, rightPage: 3 + idx * 2,
      stages: lesson.narrative_blocks.map((b, sIdx) => ({ num: sIdx + 1, title: b.title, date: b.date, question: b.question, questionHeading: b.question, cue: b.date })),
      spineMode: 'chronological',
      vocabBank: (lesson.vocab || []).map((v) => v.term).slice(0, 8),
      qDesc: qs[0], qSecond: qs[1], qThird: qs[2], sources: lesson.sources || [],
    };
  });
  return { unitData, lessons };
}

function renderFooter(pageNum, cfg) {
  if (pageNum % 2 === 0) {
    return `<div class="page-footer-strip"><span class="footer-page-num">Page ${pageNum} of ${TOTAL_PAGES}</span><span class="footer-quip" style="text-align:right;">For Cambridge IGCSE History (0470/0977) &bull; ${esc(cfg.footerTitle)}</span></div>`;
  }
  return `<div class="page-footer-strip"><span class="footer-quip" style="text-align:left;">HistoryStep &bull; Independent IGCSE Workbook (Not Endorsed by Cambridge)</span><span class="footer-page-num">Page ${pageNum} of ${TOTAL_PAGES}</span></div>`;
}

function renderFrontCover(unitId, unitData, lessons, cfg) {
  const coverB64 = getBase64Image(unitData.cover_image);
  const hubQr = generateQrSvg(`${HUB_BASE}/?view=lessons&unit=${unitId}`);
  const plcRows = lessons.map((l, idx) => {
    const hdr = idx % 3 === 0 ? `
      <tr style="background:${cfg.accentSoft}; border-top:1px solid ${cfg.accentBorder}; border-bottom:1px solid ${cfg.accentBorder};">
        <td colspan="3" style="padding:3px 7px; font-family:'Inter',sans-serif; font-size:7.8pt; font-weight:900; color:${cfg.accent}; text-transform:uppercase; letter-spacing:0.25px; line-height:1.15;">${esc(cfg.focusHeaders[idx / 3])}</td>
      </tr>` : '';
    return `${hdr}
      <tr style="border-bottom:0.8px solid #cbd5e1; background:#ffffff;">
        <td style="padding:2.8px 7px; font-family:'Inter',sans-serif; font-size:8.5pt; line-height:1.2; color:#0f172a; border-right:1px solid #cbd5e1;">
          <strong style="color:${cfg.accent};">${esc(l.code)}</strong> &bull; <span style="font-weight:700;">${esc(l.subTitle)}</span> <span style="color:#64748b; font-weight:600; font-size:7.8pt;">(pp. ${l.leftPage}&ndash;${l.rightPage})</span>
        </td>
        <td style="width:14mm; text-align:center; vertical-align:middle; border-right:1px solid #cbd5e1;"><span style="display:inline-block; width:10px; height:10px; border:1.2px solid #0f172a; border-radius:2px; background:#fff;"></span></td>
        <td style="width:14mm; text-align:center; vertical-align:middle;"><span style="display:inline-block; width:10px; height:10px; border:1.2px solid #0f172a; border-radius:2px; background:#fff;"></span></td>
      </tr>`;
  }).join('');

  const qStrip = [
    ['P1 (a) &bull; Recall &amp; Describe', '4m (~5m)', '#0f766e', '#ccfbf1', 'Four concise, accurate factual points from knowledge. Zero SPaG marks.'],
    ['P1 (b) &bull; Explain Why', '6m (~10m)', '#0369a1', '#e0f2fe', 'Two developed causal reasons clearly linked to the question. Zero SPaG marks.'],
    ['P1 (c) &bull; How Far Do You Agree?', '10m (~14m)', '#b45309', '#fef3c7', 'Both sides weighed with evidence + a direct supported verdict. Zero SPaG marks.'],
    ['P4 &bull; Account &amp; Discussion', '15m + 25m', '#991b1b', '#fee2e2', 'P4(a) 15m AO1 sequenced account; P4(b) 25m AO2 balanced facets. Zero SPaG.'],
  ].map(([t, m, col, bg, desc]) => `
    <div style="border:1.1px solid #0f172a; border-top:2.5px solid ${col}; border-radius:3px; padding:3.2px 6px; background:#fff;">
      <div style="display:flex; justify-content:space-between; align-items:center; font-family:'Inter',sans-serif; margin-bottom:1.5px; gap:4px;"><strong style="font-size:7.5pt; color:#0f172a; text-transform:uppercase;">${t}</strong><span style="font-size:7.5pt; font-weight:900; background:${bg}; color:${col}; padding:0.5px 4.5px; border-radius:2px; white-space:nowrap;">${m}</span></div>
      <div style="font-family:'Inter',sans-serif; font-size:7.5pt; color:#334155; line-height:1.16;">${desc}</div>
    </div>`).join('');

  return `
  <div class="page page-container front-cover-page" id="page-1" style="padding:4mm 6.5mm; background:#fff;">
    <div class="page-body-full" style="display:flex; flex-direction:column; height:100%; gap:4px;">
      <div data-department-name="The History Department" style="display:flex; justify-content:space-between; align-items:center; border-bottom:2.5px solid ${cfg.accent}; padding-bottom:2px; flex-shrink:0;">
        <div style="font-family:'Inter',sans-serif; font-size:7.7pt; font-weight:900; color:${cfg.accent}; text-transform:uppercase; letter-spacing:0.4px;"><span class="school-brand-target">The History Department</span> &bull; HISTORYSTEP</div>
        <div style="font-family:'Inter',sans-serif; font-size:7.5pt; font-weight:800; color:#fff; background:${cfg.accent}; padding:1.5px 8px; border-radius:2px; text-transform:uppercase;">${esc(cfg.shortBadge)}</div>
      </div>
      <div style="background:${cfg.heroGrad}; color:#fff; border-radius:4px; padding:6px 11px; flex-shrink:0;">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px;">
          <div style="min-width:0; flex:1;">
            <div style="font-family:'Inter',sans-serif; font-size:7.5pt; font-weight:800; text-transform:uppercase; letter-spacing:0.5px; color:#fcd34d; margin-bottom:2px;">${esc(cfg.heroKicker)}</div>
            <h1 style="font-family:'Playfair Display',Georgia,serif; font-size:18pt; font-weight:900; margin:0 0 2px; line-height:1.06; color:#fff;">${esc(cfg.title)}</h1>
            <div style="font-family:'Inter',sans-serif; font-size:7.8pt; color:#e2e8f0;">${esc(cfg.heroSub)}</div>
          </div>
          <div style="display:flex; flex-direction:column; align-items:center; background:#fff; padding:2.5px; border-radius:3px; flex-shrink:0;">
            <div style="width:14mm; height:14mm;">${hubQr}</div>
            <span data-qr-caption style="font-family:'Inter',sans-serif; font-size:5.6pt; font-weight:900; color:#0f172a; text-transform:uppercase; margin-top:1px;">Audio &bull; App</span>
          </div>
        </div>
        <div style="display:grid; grid-template-columns:1.4fr 0.9fr 0.7fr; gap:8px; margin-top:5px; padding-top:4px; border-top:1px solid rgba(255,255,255,0.28); font-family:'Inter',sans-serif; font-size:7.7pt; font-weight:700;">
          <div style="display:flex; align-items:baseline; gap:5px;"><span>Name:</span><span class="line" style="flex:1; border-bottom:1.2px solid #fff; height:10px; display:inline-block;"></span></div>
          <div style="display:flex; align-items:baseline; gap:5px;"><span>Class:</span><span class="line" style="flex:1; border-bottom:1.2px solid #fff; height:10px; display:inline-block;"></span></div>
          <div style="display:flex; align-items:baseline; gap:5px;"><span>Target:</span><span class="line" style="flex:1; border-bottom:1.2px solid #fff; height:10px; display:inline-block;"></span></div>
        </div>
      </div>
      <div style="display:grid; grid-template-columns:1.05fr 0.95fr; gap:7px; border:1.3px solid #0f172a; border-radius:4px; padding:5px; background:#f8fafc; flex-shrink:0;">
        <div style="display:flex; flex-direction:column;">
          <div style="height:41mm; background:#0f172a; border-radius:3px; overflow:hidden;"><img src="${coverB64}" alt="${esc(cfg.title)}" style="display:block; width:100%; height:100%; object-fit:cover; object-position:center 35%;"></div>
          <div style="font-family:'Inter',sans-serif; font-size:7.5pt; color:#334155; margin-top:2px; line-height:1.15;"><strong>Archival Plate:</strong> ${esc(cfg.plateCaption)}</div>
        </div>
        <div style="display:flex; flex-direction:column; justify-content:space-between; gap:4px; font-family:'Inter',sans-serif;">
          <div>
            <div style="font-size:7.5pt; font-weight:900; text-transform:uppercase; color:#b45309; letter-spacing:0.3px; margin-bottom:2px;">Look Closely &bull; 3 Details to Spot</div>
            <ul style="margin:0; padding-left:13px; font-size:7.6pt; line-height:1.22; color:#0f172a;">${cfg.spotPoints.map((p) => `<li style="margin-bottom:2.5px;">${esc(p)}</li>`).join('')}</ul>
          </div>
          <div style="border:1.2px solid ${cfg.accent}; border-left:3.5px solid #b45309; background:#fff; border-radius:3px; padding:3.5px 6px;">
            <div style="font-size:7.5pt; font-weight:900; text-transform:uppercase; color:${cfg.accent}; margin-bottom:1px;">Class Discussion Prompt</div>
            <div style="font-family:'Playfair Display',Georgia,serif; font-size:7.9pt; font-weight:700; font-style:italic; color:#0f172a; line-height:1.2;">${esc(cfg.discussionPrompt)}</div>
          </div>
        </div>
      </div>
      <div style="border:1.3px solid #0f172a; border-radius:4px; overflow:hidden; flex:1; min-height:0; display:flex; flex-direction:column;">
        <div style="background:${cfg.accent}; color:#fff; padding:2.8px 7px; font-family:'Inter',sans-serif; font-size:7.6pt; font-weight:900; text-transform:uppercase; display:flex; justify-content:space-between; flex-shrink:0;">
          <span>Course Contents &amp; Topic Checklist &bull; Cambridge 0470 / 0977 (${esc(unitData.period)})</span><span>Tick as You Master Each Enquiry</span>
        </div>
        <table style="width:100%; height:100%; border-collapse:collapse; flex:1;">
          <thead><tr style="background:#f1f5f9; border-bottom:1.1px solid #0f172a; font-family:'Inter',sans-serif; font-size:7.5pt; text-transform:uppercase; color:#0f172a; height:5.8mm;"><th style="padding:1.5px 7px; text-align:left; border-right:1px solid #cbd5e1;">Focus Point &amp; Enquiry Spread</th><th style="padding:1.5px; text-align:center; border-right:1px solid #cbd5e1; width:14mm;">Taught</th><th style="padding:1.5px; text-align:center; width:14mm;">Revised</th></tr></thead>
          <tbody>${plcRows}</tbody>
        </table>
      </div>
      <div style="flex-shrink:0;">
        <div style="font-family:'Inter',sans-serif; font-size:7.5pt; font-weight:900; text-transform:uppercase; color:${cfg.accent}; margin-bottom:2px; display:flex; justify-content:space-between;"><span>Cambridge IGCSE (0470/0977) Depth Study Exam Tariffs</span><span>Paper 1 Sec B (20m) &bull; Paper 4 (40m) &bull; Zero SPaG</span></div>
        <div style="display:grid; grid-template-columns:repeat(2,1fr); gap:4px;">${qStrip}</div>
      </div>
      <div style="text-align:center; font-family:'Inter',sans-serif; font-size:7.5pt; color:#475569; flex-shrink:0;">Independent HistoryStep resource aligned to Cambridge IGCSE (0470/0977) &bull; Not endorsed by Cambridge International Education</div>
    </div>
  </div>`;
}

function renderLessonSpread(unitId, l, cfg) {
  const versoHtml = renderGcseOpenVerso({
    unitId, lessonId: l.lessonId, pageNum: l.leftPage, totalPages: TOTAL_PAGES,
    code: `${l.code} &bull; Enquiry ${String(l.num).padStart(2, '0')}`,
    inquiryQuestion: l.inquiryQuestion, subTitle: l.subTitle, textbookPages: l.textbookPages,
    hubUrl: `${HUB_BASE}/?view=lessons&unit=${unitId}&lesson=${l.lessonId}`,
    stages: l.stages, spineMode: l.spineMode, vocabBank: l.vocabBank,
    workedCue: l.leftPage === 2 ? cfg.workedCue : '',
    workedNote: l.leftPage === 2 ? cfg.workedNote : '',
    pageStyle: 'padding: 4mm 6mm;',
    footerHtml: renderFooter(l.leftPage, cfg),
  });
  const q1 = l.qDesc;
  const q2 = l.qThird || l.qSecond;
  const isP4 = q2.marks >= 15;
  const targetMins = q2.time_minutes || (isP4 ? 35 : 14);
  const rectoHtml = `
  <div class="page page-container recto-page interior-monochrome" id="page-${l.rightPage}" style="padding:4mm 6mm;">
    <div class="page-body-full" style="display:flex; flex-direction:column; height:100%;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:2px solid #000; padding-bottom:2px; margin-bottom:4px; flex-shrink:0;">
        <span style="font-family:'Inter',sans-serif; font-size:7.1pt; font-weight:900; text-transform:uppercase;">${esc(l.code)} &bull; Cambridge 0470/0977 ${isP4 ? 'Paper 1 (a) + Paper 4 (b)' : 'Paper 1'} Practice (Zero SPaG)</span>
        <span style="font-family:'Inter',sans-serif; font-size:6.8pt; font-weight:800;">${q1.marks + q2.marks} Marks Total</span>
      </div>
      <div style="border:1.3px solid #000; border-radius:3px; padding:4px 7px; margin-bottom:4px; flex-shrink:0;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:2px;">
          <strong style="font-family:'Inter',sans-serif; font-size:7.0pt; text-transform:uppercase;">Task 1 &bull; Paper 1 (a) Recall &amp; Describe (5 mins)</strong>
          <span style="font-family:'Inter',sans-serif; font-size:6.9pt; font-weight:900; border:1.2px solid #000; padding:0.5px 6px; border-radius:2px; background:#f4f4f5;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
        </div>
        <div style="font-family:'Playfair Display',Georgia,serif; font-size:8.4pt; font-weight:800; line-height:1.18; margin-bottom:2px;">${esc(cleanStem(q1.question))} <span style="white-space:nowrap;">[4 marks]</span></div>
        <div style="height:8.5mm; border-bottom:1.05px solid #000;"></div><div style="height:8.5mm; border-bottom:1.05px solid #000;"></div><div style="height:8.5mm; border-bottom:1.05px solid #000;"></div><div style="height:8.5mm; border-bottom:1.05px solid #000;"></div>
      </div>
      <div style="border:1.4px solid #000; border-radius:3px; display:flex; flex-direction:column; flex:1; min-height:0; overflow:hidden; margin-bottom:3px;">
        <div style="display:flex; justify-content:space-between; align-items:center; padding:3.5px 7px; border-bottom:1.2px solid #000; background:#f4f4f5;">
          <strong style="font-family:'Inter',sans-serif; font-size:7.0pt; text-transform:uppercase;">Task 2 &bull; ${isP4 ? 'Paper 4 (b) Extended Discussion' : 'Paper 1 (c) Balanced Evaluation'} (${targetMins} mins)</strong>
          <span style="font-family:'Inter',sans-serif; font-size:6.9pt; font-weight:900; border:1.2px solid #000; padding:0.5px 6px; border-radius:2px; background:#fff;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / ${q2.marks}</span>
        </div>
        <div style="padding:4px 7px; border-bottom:1px solid #000; font-family:'Playfair Display',Georgia,serif; font-size:8.4pt; font-weight:800; line-height:1.18;">${esc(cleanStem(q2.question))} <span style="white-space:nowrap;">[${q2.marks} marks]</span></div>
        <div style="padding:2px 7px; border-bottom:1px solid #000; font-family:'Inter',sans-serif; font-size:6.2pt; background:#fff;"><strong>Method Check:</strong> ${isP4 ? '4+ balanced analytical paragraphs exploring multiple facets + direct substantiated judgement (plan on separate paper if needed).' : 'Paragraph 1: Support statement. Paragraph 2: Counter-argument. Paragraph 3: Direct judgement.'} <strong>Zero SPaG marks.</strong></div>
        <div data-auto-lines data-line-height="8.5" style="flex:1; min-height:0; display:flex; flex-direction:column; padding:0 6px;"></div>
      </div>
      ${renderFooter(l.rightPage, cfg)}
    </div>
  </div>`;
  return versoHtml + rectoHtml;
}

function buildWorkbookHtml(unitId) {
  const cfg = WB_CONFIGS[unitId];
  const { unitData, lessons } = buildWorkbookData(unitId);
  const mkNodes = (slice) => slice.map((l) => `
    <div style="border:1.2px solid #000; border-radius:3px; padding:4px 7px; display:flex; flex-direction:column; flex:1; min-height:0;">
      <div style="font-family:'Inter',sans-serif; font-size:7.2pt; font-weight:900; border-bottom:1px solid #000; padding-bottom:1.5px; margin-bottom:2px;">${esc(l.code)} &bull; ${esc(l.subTitle)}</div>
      <div style="font-family:'Inter',sans-serif; font-size:6.2pt; margin-bottom:2px;"><strong>Cause &rarr; Turning Point &rarr; Consequence:</strong></div>
      <div style="flex:1; border-bottom:0.9px dashed #000; min-height:7mm;"></div><div style="flex:1; border-bottom:0.9px dashed #000; min-height:7mm;"></div>
    </div>`).join('');

  const backCover = renderGcseEditorialBackCover({
    unitId, examCode: 'CIE 0470/0977', kicker: 'Course Revision Record &bull; Progress, Feedback &amp; Home Study',
    datesTitle: 'Course Chronology &bull; Six Anchor Dates to Know Cold', hubLabel: 'Full Course Hub',
    title: cfg.title, lessons: lessons.map((l) => ({ ...l, id: l.id || l.lessonId })),
    anchorDates: cfg.anchorDates, examGuideKey: cfg.examGuideKey || 'cie_0470_core', totalPages: TOTAL_PAGES,
    footerHtml: renderFooter(32, cfg),
  });
  const stripChronoYears = (s) => String(s || '').replace(/\s*\([^)]*\d{4}[^)]*\)\s*/g, ' ').replace(/\s{2,}/g, ' ').trim();
  const shuffledChrono = [7, 2, 10, 0, 5, 11, 3, 8, 1, 6, 9, 4].filter((i) => i < cfg.chronoEvents.length).map((i) => stripChronoYears(cfg.chronoEvents[i]));

  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>${esc(cfg.title)} &bull; 32-Page Pupil Workbook</title><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Lora:ital,wght@0,500;0,600;0,700;1,400&family=Playfair+Display:wght@700;800;900&display=swap" rel="stylesheet">${GOLDEN_STYLE}<style>${getGcseBackCoverCss()}</style></head><body>`
    + renderFrontCover(unitId, unitData, lessons, cfg)
    + lessons.map((l) => renderLessonSpread(unitId, l, cfg)).join('')
    + `<div class="page page-container verso-page interior-monochrome" id="page-26" style="padding:4mm 6mm;"><div class="page-body-full" style="display:flex; flex-direction:column; height:100%; gap:4px;"><div style="border-bottom:2px solid #000; padding-bottom:2px;"><strong style="font-family:'Inter',sans-serif; font-size:8.4pt; text-transform:uppercase;">${esc(cfg.spineI)}</strong></div><div style="display:flex; flex-direction:column; gap:5px; flex:1; min-height:0;">${mkNodes(lessons.slice(0, 6))}</div>${renderFooter(26, cfg)}</div></div>`
    + `<div class="page page-container recto-page interior-monochrome" id="page-27" style="padding:4mm 6mm;"><div class="page-body-full" style="display:flex; flex-direction:column; height:100%; gap:4px;"><div style="border-bottom:2px solid #000; padding-bottom:2px;"><strong style="font-family:'Inter',sans-serif; font-size:8.4pt; text-transform:uppercase;">${esc(cfg.spineII)}</strong></div><div style="display:flex; flex-direction:column; gap:5px; flex:1; min-height:0;">${mkNodes(lessons.slice(6, 12))}</div>${renderFooter(27, cfg)}</div></div>`
    + `<div class="page page-container verso-page interior-monochrome" id="page-28" style="padding:4mm 6mm;"><div class="page-body-full" style="display:flex; flex-direction:column; height:100%; gap:4px;"><div style="border-bottom:2px solid #000; padding-bottom:2px;"><strong style="font-family:'Inter',sans-serif; font-size:8.4pt; text-transform:uppercase;">Synoptic Chronology Workout &bull; Sequence 12 Key Turning Points (${esc(unitData.period)})</strong></div><table style="width:100%; border-collapse:collapse; font-family:'Inter',sans-serif; font-size:7.2pt; flex:1;"><thead><tr style="background:#f4f4f5;"><th style="border:1.1px solid #000; padding:3px; width:14mm;">Order</th><th style="border:1.1px solid #000; padding:3px; width:24mm;">Year</th><th style="border:1.1px solid #000; padding:3px; text-align:left;">Event &amp; One-Line Causal Link to Next Turning Point</th></tr></thead><tbody>${shuffledChrono.map((ev) => `<tr><td style="border:1px solid #000;"></td><td style="border:1px solid #000;"></td><td style="border:1px solid #000; padding:3px 6px;"><strong>${esc(ev)}:</strong></td></tr>`).join('')}</tbody></table>${renderFooter(28, cfg)}</div></div>`
    + `<div class="page page-container recto-page interior-monochrome" id="page-29" style="padding:4mm 6mm;"><div class="page-body-full" style="display:flex; flex-direction:column; height:100%; gap:4px;"><div style="border-bottom:2px solid #000; padding-bottom:2px;"><strong style="font-family:'Inter',sans-serif; font-size:8.4pt; text-transform:uppercase;">Paper 1 (c) &amp; Paper 4 (b) Comparison Planner &bull; Weighing Both Sides</strong></div><div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; flex:1; min-height:0;">${cfg.plannerBoxes.map((t) => `<div style="border:1.2px solid #000; border-radius:3px; padding:4px 6px; display:flex; flex-direction:column;"><strong style="font-family:'Inter',sans-serif; font-size:7.1pt; border-bottom:1px solid #000; padding-bottom:2px; margin-bottom:2px;">${esc(t)}</strong><div style="font-family:'Inter',sans-serif; font-size:6.2pt;">Factor A / Agree:</div><div style="flex:1; border-bottom:0.8px dashed #000;"></div><div style="font-family:'Inter',sans-serif; font-size:6.2pt; margin-top:2px;">Factor B / Disagree:</div><div style="flex:1; border-bottom:0.8px dashed #000;"></div><div style="font-family:'Inter',sans-serif; font-size:6.2pt; margin-top:2px;">My Verdict:</div><div style="flex:1; border-bottom:0.8px dashed #000;"></div></div>`).join('')}</div>${renderFooter(29, cfg)}</div></div>`
    + `<div class="page page-container verso-page interior-monochrome" id="page-30" style="padding:4mm 6mm;"><div class="page-body-full" style="display:flex; flex-direction:column; height:100%;"><div style="display:flex; justify-content:space-between; border-bottom:2px solid #000; padding-bottom:2px; margin-bottom:4px;"><strong style="font-family:'Inter',sans-serif; font-size:7.5pt; text-transform:uppercase;">Closed-Book Mini-Mock &bull; Cambridge Paper 1 Sec B (20 Marks &bull; 30 mins)</strong><span style="font-family:'Inter',sans-serif; font-size:7.0pt; font-weight:900;">Zero SPaG</span></div><div style="border:1.3px solid #000; border-radius:3px; padding:4px 7px; margin-bottom:5px;"><div style="display:flex; justify-content:space-between; margin-bottom:2px;"><strong style="font-family:'Inter',sans-serif; font-size:7.0pt;">(a) ${esc(cfg.miniMockA)}</strong><span style="font-family:'Inter',sans-serif; font-size:6.9pt; font-weight:900;">[4 marks]</span></div><div style="height:8.5mm; border-bottom:1.05px solid #000;"></div><div style="height:8.5mm; border-bottom:1.05px solid #000;"></div><div style="height:8.5mm; border-bottom:1.05px solid #000;"></div><div style="height:8.5mm; border-bottom:1.05px solid #000;"></div><div style="height:8.5mm; border-bottom:1.05px solid #000;"></div></div><div style="border:1.3px solid #000; border-radius:3px; display:flex; flex-direction:column; flex:1; min-height:0; padding:4px 7px;"><div style="display:flex; justify-content:space-between; margin-bottom:2px;"><strong style="font-family:'Inter',sans-serif; font-size:7.0pt;">(b) ${esc(cfg.miniMockB)}</strong><span style="font-family:'Inter',sans-serif; font-size:6.9pt; font-weight:900;">[6 marks]</span></div><div data-auto-lines data-line-height="8.5" style="flex:1; min-height:0;"></div></div>${renderFooter(30, cfg)}</div></div>`
    + `<div class="page page-container recto-page interior-monochrome" id="page-31" style="padding:4mm 6mm;"><div class="page-body-full" style="display:flex; flex-direction:column; height:100%;"><div style="border:1.5px solid #000; border-radius:3px; padding:4.5px 8px; margin-bottom:4px; background:#fff;"><div style="display:flex; justify-content:space-between; margin-bottom:2px;"><strong style="font-family:'Inter',sans-serif; font-size:7.1pt; text-transform:uppercase;">(c) Extended Judgement Essay (14 mins &bull; Unscaffolded)</strong><span style="font-family:'Inter',sans-serif; font-size:7.1pt; font-weight:900; border:1.2px solid #000; padding:0.5px 6px; border-radius:2px; background:#f4f4f5;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 10</span></div><div style="font-family:'Playfair Display',Georgia,serif; font-size:8.9pt; font-weight:900; line-height:1.2;">${esc(cfg.miniMockC)} [10 marks]</div></div><div data-auto-lines data-line-height="8.5" style="flex:1; min-height:0; margin-bottom:4px;"></div><div style="border:1.3px solid #000; border-radius:3px; padding:4px 8px; background:#f4f4f5; margin-bottom:2px;"><div style="font-family:'Inter',sans-serif; font-size:6.8pt; font-weight:900; margin-bottom:2px;">POST-MOCK GREEN-PEN FEEDBACK (DIRT) &bull; Total: ______ / 20</div><div style="font-family:'Inter',sans-serif; font-size:6.5pt; font-weight:700;">Strength (WWW): ____________________________________________________________________________</div><div style="font-family:'Inter',sans-serif; font-size:6.5pt; font-weight:700; margin-top:4px;">Target (EBI): _______________________________________________________________________________</div></div>${renderFooter(31, cfg)}</div></div>`
    + backCover + `<script>${getGcseOpenVersoScript()}${getGcseBackCoverCustomizerScript()}</script></body></html>`;
}

async function compileWorkbook(unitId) {
  if (!WB_CONFIGS[unitId]) throw new Error(`Unknown CIE Depth workbook unit: ${unitId}`);
  const html = buildWorkbookHtml(unitId);
  const pubHtml = path.join(ROOT, 'public', 'units', unitId, 'pupil_workbook.html');
  const srcHtml = path.join(ROOT, 'units', unitId, 'pupil_workbook.html');
  const pdfPath = path.join(ROOT, 'public', 'pdfs', `${unitId}_pupil_workbook.pdf`);
  fs.mkdirSync(path.dirname(pubHtml), { recursive: true });
  fs.mkdirSync(path.dirname(srcHtml), { recursive: true });
  fs.mkdirSync(path.dirname(pdfPath), { recursive: true });
  fs.mkdirSync(SCRATCH_PREVIEWS, { recursive: true });
  fs.writeFileSync(pubHtml, html, 'utf8');
  fs.writeFileSync(srcHtml, html, 'utf8');

  execSync(`node "${path.join(ROOT, 'scripts', 'check_overflows.cjs')}" "${pubHtml}" --strict`, { stdio: 'inherit' });
  const chromePath = process.env.PUPPETEER_EXECUTABLE_PATH || (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe') ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' : undefined);
  const browser = await puppeteer.launch({ headless: 'new', executablePath: chromePath, args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  try {
    const page = await browser.newPage();
    await page.goto('file:///' + pubHtml.replace(/\\/g, '/'), { waitUntil: 'networkidle0', timeout: 60000 });
    await page.evaluateHandle('document.fonts.ready');
    await page.evaluate(() => {
      if (typeof window.autoFillWritingLines === 'function') window.autoFillWritingLines();
      if (typeof window.fillGcseBackCoverLines === 'function') window.fillGcseBackCoverLines();
    });
    await page.pdf({ path: pdfPath, format: 'A4', printBackground: true, preferCSSPageSize: true, timeout: 120000 });
    await page.setViewport({ width: 1122, height: 1587, deviceScaleFactor: 2 });
    for (const pNum of [1, 2, 3, 30, 31, 32]) {
      const el = await page.$('#page-' + pNum);
      if (el) await el.screenshot({ path: path.join(SCRATCH_PREVIEWS, `${unitId}_wb_p${String(pNum).padStart(2, '0')}.png`) });
    }
    await page.close();
  } finally {
    await browser.close();
  }
  const parsed = await pdfParse(fs.readFileSync(pdfPath));
  if (parsed.numpages !== TOTAL_PAGES) throw new Error(`Skia spillover: got ${parsed.numpages}p (expected ${TOTAL_PAGES}p)`);
  console.log(`✅ Compiled 32p Pupil Workbook (${parsed.numpages}/32p, ${(fs.statSync(pdfPath).size / 1048576).toFixed(2)} MB) -> ${pdfPath}`);
}

module.exports = { buildWorkbookData, buildWorkbookHtml, compileWorkbook, WB_CONFIGS };
if (require.main === module) {
  const uid = process.argv[2];
  if (!uid) { console.error('Usage: node scripts/render_cie_depth_workbooks.cjs <unit_id>'); process.exit(1); }
  compileWorkbook(uid).catch((e) => { console.error(e); process.exit(1); });
}
