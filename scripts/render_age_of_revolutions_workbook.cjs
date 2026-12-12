/**
 * scripts/render_age_of_revolutions_workbook.cjs
 *
 * Compiler for KS3 Tier 2 #3:
 *   `age_of_revolutions` — Age of Revolutions & Votes for Women (1789–1928)
 *
 * Uses the unified Core KS3 Edition v2 + Unexpected Museum Engine (`scripts/components/render_core_ks3_workbook.cjs`):
 *   - Page 1: Full-Colour Dual-Perspective Archival Cover (Storming of the Bastille 1789 + Coronation Procession 1911)
 *   - Pages 2–9: Enquiries 1–4 Facing Spreads (1p Notes + 1p Fluid Content-First Monochrome Task with Mandatory HW QRs)
 *   - Pages 10–11: Full-Colour Sheet 5 Centrefold Contrast (1789 March on Versailles vs 1911 Women’s Coronation Procession + R2 Audio Tours)
 *   - Pages 12–17: Enquiries 5–7 Facing Spreads (1p Notes + 1p Fluid Content-First Monochrome Task with Mandatory HW QRs)
 *   - Page 18: The Unexpected Museum Finale (6 unseen everyday material-culture objects, zero lesson overlap, >= 9.0pt)
 *   - Page 19: Open Unlabelled Response & Notes Page (30 x 8.5mm ruled lines)
 *   - Page 20: Shared Editorial Back Cover
 */

const fs = require('fs');
const path = require('path');
const { compileCoreKs3Workbook } = require('./components/render_core_ks3_workbook.cjs');

const ROOT = path.resolve(__dirname, '..');

function inlineNapoleonMapSvg() {
  const svgPath = path.join(ROOT, 'public', 'images', 'age_of_revolutions', 'maps', 'aor_enq3_napoleonic_europe_1812_mono.svg');
  if (!fs.existsSync(svgPath)) return '';
  return fs
    .readFileSync(svgPath, 'utf8')
    .replace(/<\?xml[^>]*\?>\s*/g, '')
    .replace(/<svg\b([^>]*)>/, '<svg$1 style="width:100%;height:auto;max-height:48mm;display:block;">');
}

const config = {
  unitId: 'age_of_revolutions',
  totalPages: 20,
  dateRange: '1789–1928',
  unitTitle: 'Age of Revolutions & Votes for Women',
  subtitle: 'Barricades, Abolition & the Ballot Box: Citizens Claim Rights',
  versoKickerMeta: 'KS3 · Years 8 & 9 · Core Edition',
  overviewHeading: 'OVERVIEW · 1789–1928',
  secondOverviewPara:
    'From 1789 to 1928, citizens broke open closed rulebooks across Paris barricades, Saint-Domingue plantations, Chartist halls, and Westminster streets until equal parliamentary democracy arrived.',
  versoNoteRows: 23,
  showRightPageWriteUpStrip: false,
  showSharedWriteUpSpread: false,
  getLessonBasePage: (idx) => (idx < 4 ? 2 + idx * 2 : 12 + (idx - 4) * 2),
  coverDiptych: {
    layout: 'side-by-side',
    left: {
      badge: '1789 • PARIS STREETS',
      imagePath: '/images/age_of_revolutions/l01_banner_bastille_1789.jpg',
      alt: 'Jean-Pierre Houël, The Storming of the Bastille on 14 July 1789',
      caption: '<strong>1789 • The Bastille:</strong> Crowds stormed royal fortresses to break absolute rule.',
      objectPosition: 'center center',
    },
    right: {
      badge: '1911 • LONDON STREETS',
      imagePath: '/images/age_of_revolutions/l06_banner_coronation_procession_1911.jpg',
      alt: 'Women’s Coronation Procession passing Trafalgar Square on 17 June 1911',
      caption: '<strong>1911 • Trafalgar Square:</strong> Forty thousand women marched calmly for equal votes.',
      objectPosition: 'center 35%',
    },
    creditLine:
      'Commercial-cleared holdings: Bibliothèque nationale de France, Musée du Louvre, Prado, Rijksmuseum & LSE Women’s Library.',
  },
  workedStage1Model: [
    { cue: 'Pre-1789', note: '3 Estates: clergy/nobles dodged tax → 98% Third Estate paid dues' },
    { cue: '1788–May 89', note: 'US war debt + hail famine → bread 80% wages → Estates voted 2–1' },
    { cue: 'Oct 1789', note: '7,000 women marched to Versailles → king moved inside Paris' },
  ],
  mapRenderer: (_cfg, mapCfg) => {
    if (mapCfg && mapCfg.mapId === 'enq3_napoleon') {
      return inlineNapoleonMapSvg();
    }
    return '';
  },
  centrefold: {
    afterLessonIndex: 4,
    coverDirectoryTitle: 'CENTREFOLD CONTRAST · 1789 vs 1911',
    coverDirectorySub: 'Paris Market Women (1789) vs London Coronation Parade (1911)',
    left: {
      pageNum: 10,
      kicker: 'Enquiry Contrast • Revolutionary Paris, 1789',
      heading: 'Women’s March on Versailles (5 October 1789)',
      imagePath: '/images/age_of_revolutions/l01_b5_womens_march_versailles_1789.jpg',
      imageAlt: 'Armed Paris market women dragging brass cannon along the road to Versailles on 5 October 1789',
      captionHtml:
        'Contemporary French etching (1789, Public Domain). Hungry Paris market sellers marched twelve miles in rain to force Louis XVI into Paris.',
      clues: [
        { title: 'Left & Front', detail: 'Spot the weapons and drum carried at the head of the crowd.' },
        { title: 'Centre Ropes', detail: 'Look at what the market women are hauling along the road.' },
        { title: 'On Horseback', detail: 'Notice the plumed rider — who controls the march?' },
      ],
      lessonNum: 1,
      tourId: 'aor_cf_versailles_1789',
      tourLabel: '(3 Beats · 0:38)',
      narratorLabel: 'Guided Audio Tour · British Female Historian',
      tourShortTitle: '5 October 1789 March',
      contextHeading: 'Historical Context',
      contextHtml:
        'Bread remained scarce even after the Bastille fell. <strong>7,000 Paris market women</strong> rejected polite waiting and forced “the baker” back inside Paris city limits.',
      prompt1: '1. Notice the clothing, pikes, and cannon above. How did 1789 women show political power on open roads?',
      prompt2: '2. Why was bringing Louis XVI to Paris a bigger blow to royal authority than passing petitions?',
      prompt2Hint: 'Use evidence from both the picture and your Page 2 notes.',
      footerHint: 'Centrefold Left · Compare with London’s 1911 Coronation Procession on Page 11.',
    },
    right: {
      pageNum: 11,
      kicker: 'Enquiry Contrast • Suffrage London, 1911',
      heading: 'Women’s Coronation Procession (17 June 1911)',
      imagePath: '/images/age_of_revolutions/l06_banner_coronation_procession_1911.jpg',
      imageAlt: 'Over forty thousand women marching in clean white columns through Trafalgar Square in June 1911',
      captionHtml:
        'Trafalgar Square photograph (LSE Women’s Library, Public Domain). Days before King George V’s coronation, over 40,000 women marched seven miles.',
      clues: [
        { title: 'Uniform Ranks', detail: 'Spot how the marchers dress and line up down Whitehall.' },
        { title: 'Banners & Flags', detail: 'Look closely for different suffrage groups marching together.' },
        { title: 'Crowded Pavements', detail: 'Notice the onlookers gathered beneath Nelson’s Column.' },
      ],
      lessonNum: 6,
      tourId: 'aor_cf_coronation_1911',
      tourLabel: '(3 Beats · 0:48)',
      narratorLabel: 'Guided Audio Tour · British Male Historian',
      tourShortTitle: '1911 Coronation March',
      contextHeading: 'Historical Context',
      contextHtml:
        'Seeking all-party support during a truce, <strong>NUWSS and WSPU united</strong> in calm pageantry—showing discipline months before Asquith’s delays sparked 1912 arson.',
      prompt1: '1. Inspect the wide street and clean uniforms. Why did 1911 organisers choose calm display over weapons?',
      prompt2: '2. COMPARE 1789 & 1911: Why did Paris women achieve immediate results in 1789 while 1911 women waited until 1918–1928?',
      prompt2Hint: 'Compare state power, tactics, and male MPs across both pages.',
      footerHint: 'Centrefold Right · Open Page 12 to trace how petitions split into “Deeds, not words”.',
    },
  },
  backCover: {
    yearLabel: 'KS3 · Tier 2',
    anchorDates: [
      { date: '1789', event: 'Bastille & Rights' },
      { date: '1793–94', event: 'Terror & Abolition' },
      { date: '1804–15', event: 'Napoleon’s Code & Fall' },
      { date: '1830–48', event: 'Barricades & 1832 Act' },
      { date: '1903–13', event: 'WSPU & Cat & Mouse' },
      { date: '1918–28', event: 'Equal Franchise Won' },
    ],
  },
};

(async () => {
  try {
    await compileCoreKs3Workbook(config);
  } catch (err) {
    console.error('❌ Compilation failed:', err);
    process.exit(1);
  }
})();
