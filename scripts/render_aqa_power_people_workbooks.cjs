/**
 * scripts/render_aqa_power_people_workbooks.cjs
 *
 * Compiles 4 x 16-Page Era Pupil Workbooks for AQA GCSE (9–1) History
 * Paper 2 Section A Option AB (8145/2A/B):
 * Britain: Power and the people: c1170 to the present day.
 *
 *   - Part 1 (KT1): Challenging Authority & Feudalism (c1170–1381) -> pupil_workbook_part1
 *   - Part 2 (KT2): Challenging Royal Authority (c1500–c1800)      -> pupil_workbook_part2
 *   - Part 3 (KT3): Reform and Reformers (1789–1900)               -> pupil_workbook_part3
 *   - Part 4 (KT4): Equality and Rights (c1900–Present)            -> pupil_workbook_part4
 *
 * Dec 2026 Gold Standard Print Architecture:
 *   - Page 1 (Recto): Split-Column Colour Cover + White-Label Department Target
 *   - Pages 2–3 (Verso + Recto): Spec Anchors, Multi-Perspective Voices & D3-Geo Era Atlas
 *   - Pages 4–11: 4 × 2-Page Double-Page Lesson Spreads
 *       * Verso (pp. 4, 6, 8, 10): renderGcseOpenVerso (All-5-at-Top Open 8.5mm Lines; Stage 1 worked Cornell ONLY on Part 1 p.4)
 *       * Recto (pp. 5, 7, 9, 11): Topic-Led Deep Thinking Task + Monochrome Graphic + In-Workbook Exam Practice (Q1/Q2/Q3) + 8.5mm Lines
 *   - Page 12 (Verso): 7-Factor Thematic Transfer Matrix Across the Era
 *   - Pages 13–14 (Recto + Verso): Dedicated 2-Page AQA Paper 2A Q4 (16m + 4 SPaG) 7-Factor Essay Spread
 *   - Page 15 (Recto): Era Retrieval Quick-Check (12 core recall checks)
 *   - Page 16 (Verso): renderGcseEditorialBackCover (examGuideKey: 'aqa_p2a')
 */

const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const {
  renderGcseOpenVerso,
  getGcseOpenVersoScript,
} = require('./components/render_gcse_open_verso.cjs');
const {
  renderGcseEditorialBackCover,
  getGcseBackCoverCss,
  getGcseBackCoverCustomizerScript,
} = require('./components/render_gcse_editorial_back_cover.cjs');

const ROOT = path.resolve(__dirname, '..');
const UNIT_ID = 'aqa_power_people';
const HUB_BASE = 'https://historystep.co.uk';
const TOTAL_PAGES = 16;
const SCRATCH_PREVIEWS =
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\36c20233-117b-4fb5-9529-edc74c43b6e0\\scratch\\app_previews';

const UNIT_DATA = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', `${UNIT_ID}.json`), 'utf8'));

function esc(s) {
  return String(s ?? '')
    .replace(/&(?!(?:amp|lt|gt|quot|rsquo|ldquo|rdquo|lsquo|ndash|mdash|bull|#\d+);)/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function stripTags(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&rsquo;/g, '’')
    .replace(/&ndash;/g, '–')
    .replace(/&mdash;/g, '—')
    .replace(/&ldquo;/g, '“')
    .replace(/&rdquo;/g, '”')
    .replace(/\s+/g, ' ')
    .trim();
}

function getBase64Image(relPath) {
  if (!relPath) return '';
  const clean = relPath.replace(/^\/+/, '');
  const full = path.join(ROOT, 'public', clean);
  if (!fs.existsSync(full)) return '';
  const ext = path.extname(full).toLowerCase();
  if (ext === '.svg') {
    const raw = fs.readFileSync(full, 'utf8');
    return `data:image/svg+xml;base64,${Buffer.from(raw).toString('base64')}`;
  }
  const mime = ext === '.png' ? 'image/png' : 'image/jpeg';
  return `data:${mime};base64,${fs.readFileSync(full).toString('base64')}`;
}

const ERA_WORKBOOKS = [
  {
    partNum: 1,
    slug: 'part1',
    period: 'c1170–1381',
    title: 'Challenging Authority & Feudalism',
    subtitle: 'Part 1 Workbook • Constraints on Kingship, Magna Carta, Parliament & 1381',
    coverImg: '/images/aqa_power_people/cover_era1_feudalism.jpg',
    atlasSvg: '/images/aqa_power_people/atlas/aqa_power_people_era_1_feudalism.svg',
    coverCaption: 'Cotton Augustus II.106 manuscript of King John’s 1215 Magna Carta.',
    coverArchive: 'British Library / PD',
    blurb:
      'Trace how feudal oaths, military humiliation at Bouvines, and baronial defiance forged Magna Carta at Runnymede in 1215—before Simon de Montfort’s 1265 Parliament and the 1381 Peasants’ Revolt challenged noble monopoly over power and law.',
    lessonIndices: [0, 1, 2, 3],
    specBullets: [
      { code: '1.1', title: 'Constraints on Kingship (c1170–1215)', pages: 'pp. 4–5', spec: 'Becket, feudal scutages, Normandy & Runnymede barons' },
      { code: '1.2', title: 'Magna Carta: Terms & Legacy (1215–1225)', pages: 'pp. 6–7', spec: 'Clauses 12, 39, 40 & 61; 1217 Charter & 1225 reissue' },
      { code: '1.3', title: 'Origins of Parliament (1258–1265)', pages: 'pp. 8–9', spec: 'Provisions of Oxford, Simon de Montfort & burgesses' },
      { code: '1.4', title: 'The Peasants’ Revolt (1348–1381)', pages: 'pp. 10–11', spec: 'Black Death, 1381 Poll Tax, Wat Tyler & John Ball' },
    ],
    anchorDates: [
      { date: '1170', event: 'Murder of Becket limits Crown' },
      { date: '1214', event: 'Bouvines defeat sparks revolt' },
      { date: '1215', event: 'Magna Carta sealed 15 June' },
      { date: '1258', event: 'Provisions of Oxford passed' },
      { date: '1265', event: 'Montfort calls burgesses to MPs' },
      { date: '1381', event: 'Wat Tyler & Peasants’ Revolt' },
    ],
    keyVoices: [
      'Archbishop Stephen Langton & Nicola de la Haye (Lincoln 1217)',
      'Simon de Montfort & Knights/Burgesses (1265 Commons)',
      'Priest John Ball, Wat Tyler & Essex/Kent Villagers (1381)',
    ],
    factorMatrix: [
      ['War', 'Normandy loss (1204), Bouvines defeat (1214), and French war debt provoked tax refusal.'],
      ['Religion', 'Becket’s martyrdom, Langton’s Clause 39, and John Ball’s sermons justified resisting kings.'],
      ['The Economy', 'Eleven scutage levies, Poitevin grants, 1351 wage caps, and the 1381 Poll Tax fuelled defiance.'],
      ['Government', 'Baronial councils (1215), Oxford Parliaments (1258), and sheriffs enforcing 1381 repression.'],
      ['Ideas', 'Customary counsel, lawful judgement of peers, no taxation without consent, and early equality.'],
      ['Communication', 'Runnymede copies read aloud in counties; John Ball’s rhyming couplets spread across Kent.'],
      ['Individuals', 'Henry II, King John, Stephen Langton, Henry III, Simon de Montfort, and Wat Tyler.'],
    ],
    workbookQuip: 'For AQA 8145/2A/B • Part 1 Pupil Workbook (c1170–1381)',
  },
  {
    partNum: 2,
    slug: 'part2',
    period: 'c1500–c1800',
    title: 'Challenging Royal Authority',
    subtitle: 'Part 2 Workbook • Pilgrimage of Grace, Civil War, Radicalism & 1776',
    coverImg: '/images/aqa_power_people/cover_era2_royal_authority.jpg',
    atlasSvg: '/images/aqa_power_people/atlas/aqa_power_people_era_2_royal_authority.svg',
    coverCaption: 'Hand-coloured engraving of English Civil War cavalry combat (1642–45).',
    coverArchive: 'Public Domain',
    blurb:
      'Examine how northern Catholics tested Henry VIII in 1536, why Divine Right collapsed into Civil War and Charles I’s 1649 regicide, how Putney Levellers imagined manhood suffrage, and how American colonists rejected unrepresented Crown taxation.',
    lessonIndices: [4, 5, 6, 7],
    specBullets: [
      { code: '2.1', title: 'Pilgrimage of Grace (1536–1537)', pages: 'pp. 4–5', spec: 'Monasteries, Robert Aske, Doncaster pardon & 216 hangings' },
      { code: '2.2', title: 'English Revolution Causes (1629–1646)', pages: 'pp. 6–7', spec: 'Divine Right, Ship Money, Laud & New Model Army' },
      { code: '2.3', title: 'Radicalism & Regicide (1647–1689)', pages: 'pp. 8–9', spec: 'Putney Levellers, Diggers, Charles I trial & Commonwealth' },
      { code: '2.4', title: 'American Revolution (1765–1783)', pages: 'pp. 10–11', spec: 'Stamp Act, Tea Party, Thomas Paine & British impact' },
    ],
    anchorDates: [
      { date: '1536', event: 'Pilgrimage of Grace marches south' },
      { date: '1637', event: 'John Hampden fights Ship Money' },
      { date: '1645', event: 'New Model Army wins at Naseby' },
      { date: '1647', event: 'Putney Debates & Leveller pleas' },
      { date: '1649', event: 'Execution of King Charles I' },
      { date: '1776', event: 'American Declaration & Paine' },
    ],
    keyVoices: [
      'Robert Aske & Northern Commons (1536 Pontefract Articles)',
      'Colonel Thomas Rainborough, Elizabeth Lilburne & Gerrard Winstanley',
      'John Hampden, Phillis Wheatley & Colonial Patriots (1765–83)',
    ],
    factorMatrix: [
      ['Religion', 'Defense of parish abbeys (1536), Puritan backlash against Laud (1637), and 1688 Toleration.'],
      ['The Economy', '1536 subsidy taxes, Ship Money inland levies, and 1765–73 colonial Stamp/Tea duties.'],
      ['Government', 'Henry VIII’s Council of the North, 1649 High Court trial, Cromwell’s Major-Generals, 1689 Bill.'],
      ['War', 'Scottish Bishops’ Wars (1640), Naseby (1645), Seven Years’ War debt & Saratoga/Yorktown (1777–81).'],
      ['Ideas', 'Divine Right of Kings challenged by Putney equality and "No taxation without representation".'],
      ['Communication', 'Thomason newsbooks, Leveller agreements, and Thomas Paine’s 150,000-copy Common Sense.'],
      ['Individuals', 'Henry VIII, Robert Aske, Charles I, Oliver Cromwell, Thomas Rainborough & George Washington.'],
    ],
    workbookQuip: 'For AQA 8145/2A/B • Part 2 Pupil Workbook (c1500–c1800)',
  },
  {
    partNum: 3,
    slug: 'part3',
    period: '1789–1900',
    title: 'Reform and Reformers',
    subtitle: 'Part 3 Workbook • Franchise Reform, Chartism, Campaigners & New Unionism',
    coverImg: '/images/aqa_power_people/cover_era3_reform.jpg',
    atlasSvg: '/images/aqa_power_people/atlas/aqa_power_people_era_3_reform.svg',
    coverCaption: 'Contemporary hand-coloured print of the Peterloo Massacre (16 August 1819).',
    coverArchive: 'Manchester / PD',
    blurb:
      'Investigate how industrial cities broke "Old Corruption" via Peterloo and the 1832 Reform Act, why Chartism trained millions across Britain, how abolitionists and factory reformers used peaceful persuasion, and how unskilled workers built New Unionism.',
    lessonIndices: [8, 9, 10, 11],
    specBullets: [
      { code: '3.1', title: 'Franchise & 1832 Reform Act', pages: 'pp. 4–5', spec: 'Rotten boroughs, Peterloo 1819, Bristol 1831 & 1832 Act' },
      { code: '3.2', title: 'Chartism (1838–1848)', pages: 'pp. 6–7', spec: 'Six Points, Moral vs Physical Force, Newport & 1848' },
      { code: '3.3', title: '19th-Century Campaign Groups', pages: 'pp. 8–9', spec: 'Anti-Slavery, Anti-Corn Law, Factory & Social reformers' },
      { code: '3.4', title: 'Trade Unions & New Unionism', pages: 'pp. 10–11', spec: 'Tolpuddle 1834, 1888 Matchgirls & 1889 Dock Strike' },
    ],
    anchorDates: [
      { date: '1819', event: 'Peterloo Massacre (Manchester)' },
      { date: '1832', event: 'Great Reform Act drops boroughs' },
      { date: '1833', event: 'Slavery Abolition & Factory Act' },
      { date: '1834', event: 'Six Tolpuddle Martyrs exiled' },
      { date: '1848', event: 'Third Chartist Petition rejected' },
      { date: '1888', event: 'Matchgirls spark New Unionism' },
    ],
    keyVoices: [
      'Mary Fildes, Henry Hunt, William Cuffay & Female Chartists',
      'Olaudah Equiano, Mary Prince, Elizabeth Heyrick & Child Mill Workers',
      'George & Betsy Loveless, Sarah Chapman, Annie Besant & Ben Tillett',
    ],
    factorMatrix: [
      ['Communication', 'Cobbett’s 2d Register, Northern Star, Penny Post leaflets, & Annie Besant’s press exposés.'],
      ['The Economy', '1815 Corn Law bread prices, 1834 workhouse hardship, 7s wages, and phossy-jaw factory fines.'],
      ['Government', 'Six Acts repression vs Earl Grey (1832), Disraeli (1867), Gladstone (1872 Secret Ballot).'],
      ['Ideas', 'Charter Six Points, end of laissez-faire workplace indifference, and solidarity of unskilled unions.'],
      ['Chance', 'Cholera outbreaks & Irish Famine (1845) pushed Peel’s sanitary and Corn Law repeals urgently.'],
      ['War & Peace', 'Napoleonic demobilisation unemployment ignited post-1815 radical crowds at Spa Fields & Peterloo.'],
      ['Individuals', 'Wilberforce, Equiano, Lord Shaftesbury, Elizabeth Fry, William Lovett, O’Connor & Sarah Chapman.'],
    ],
    workbookQuip: 'For AQA 8145/2A/B • Part 3 Pupil Workbook (1789–1900)',
  },
  {
    partNum: 4,
    slug: 'part4',
    period: 'c1900–Present',
    title: 'Equality and Rights',
    subtitle: 'Part 4 Workbook • Suffrage, Equal Pay, General Strike & Minority Rights',
    coverImg: '/images/aqa_power_people/cover_era4_equality.jpg',
    atlasSvg: '/images/aqa_power_people/atlas/aqa_power_people_era_4_equality.svg',
    coverCaption: 'London Suffragette Procession carrying the 690 Imprisonments banner (1911).',
    coverArchive: 'LSE Library / PD',
    blurb:
      'Analyse the final modern surge towards democracy and civil equality: peaceful Suffragists, militant Suffragettes and WWI work, the 1926 and 1984 miners’ strikes, Ford Dagenham’s 1968 equal pay campaign, and Black and Asian struggles from Windrush to Scarman.',
    lessonIndices: [12, 13, 14, 15],
    specBullets: [
      { code: '4.1', title: 'Women’s Suffrage (1897–1928)', pages: 'pp. 4–5', spec: 'NUWSS, WSPU, Cat & Mouse, WWI work, 1918 & 1928' },
      { code: '4.2', title: 'Equal Pay & Liberation (1960s–80s)', pages: 'pp. 6–7', spec: 'Ford 1968 strike, 1970/75 equality acts & Greenham' },
      { code: '4.3', title: 'Workers’ Rights & Strikes (1926–90s)', pages: 'pp. 8–9', spec: 'General Strike 1926, Grunwick & 1984 Miners’ Strike' },
      { code: '4.4', title: 'Minority Rights & Scarman (1948–2010)', pages: 'pp. 10–11', spec: 'Windrush, Bristol 1963, Brixton 1981 & Equality Acts' },
    ],
    anchorDates: [
      { date: '1918', event: 'Women 30+ win parliamentary vote' },
      { date: '1926', event: 'Nine-day General Strike collapses' },
      { date: '1948', event: 'Empire Windrush docks at Tilbury' },
      { date: '1963', event: 'Bristol Bus Boycott forces change' },
      { date: '1968', event: 'Ford strike sparks 1970 Equal Pay' },
      { date: '1981', event: 'Brixton Uprising & Scarman Report' },
    ],
    keyVoices: [
      'Sophia Duleep Singh, Hannah Mitchell, Sylvia Pankhurst & Canary Girls',
      'Rose Boland (Ford Dagenham), Jayaben Desai (Grunwick) & Miners’ Wives',
      'Sam King, Claudia Jones, Dr Paul Stephenson & the Mangrove Nine',
    ],
    factorMatrix: [
      ['War', 'WWI munitions/nursing shattered female incapacity myths; WWII labour gaps brought Windrush arrivals.'],
      ['Government', 'Cat & Mouse Act, 1927 & 1980–84 union curbs vs Castle (1970), Wilson (1965) & 2010 Equality Act.'],
      ['Communication', 'WSPU spectacles, Churchill’s British Gazette, television coverage of 1968 Dagenham & 1981 Brixton.'],
      ['The Economy', '1926 coal wage cuts, 15% women’s pay gap at Ford (1968), pit closures (1984) & 1981 youth recession.'],
      ['Ideas', 'Anti-racist civil rights inspired by US boycotts; second-wave feminism & union ballot reforms.'],
      ['Chance', 'Emily Davison’s 1913 Derby death; cold winter electricity reserves shaping 1979 vs 1984 outcomes.'],
      ['Individuals', 'Fawcett, Pankhursts, Rose Boland, Barbara Castle, Thatcher, Scargill, Stephenson & Scarman.'],
    ],
    workbookQuip: 'For AQA 8145/2A/B • Part 4 Pupil Workbook (c1900–Present)',
  },
];

const CSS = `
  <style>
    *, *:before, *:after { box-sizing: border-box; }
    @page { size: A4 portrait; margin: 0; }
    body {
      margin: 0; padding: 0; background: #ffffff; color: #000000;
      font-family: 'Inter', sans-serif;
      -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important;
    }
    .page-container {
      width: 210mm; height: 297mm; max-height: 297mm;
      overflow: hidden; position: relative; background: #ffffff;
      page-break-after: always; break-after: page;
      display: flex; flex-direction: column;
    }
    .page-container:last-of-type { page-break-after: avoid !important; break-after: avoid !important; }
    .recto-page { padding: 7mm 6mm 7mm 9mm; }
    .verso-page { padding: 7mm 9mm 7mm 6mm; }
    .interior-monochrome { color: #000000 !important; }
    .interior-monochrome * { color: #000000; border-color: #000000; }
    .interior-monochrome [style*="background: #000000"],
    .interior-monochrome [style*="background: #000000"] *,
    .interior-monochrome [style*="background:#000000"],
    .interior-monochrome [style*="background:#000000"] * {
      color: #ffffff !important;
    }
    .wb-footer {
      border-top: 0.9px solid #000000; padding-top: 2.5px; margin-top: 3px;
      display: flex; justify-content: space-between; align-items: center;
      font-family: 'Inter', sans-serif; font-size: 7.6pt; color: #000000; flex-shrink: 0;
    }
    .wb-footer-cover {
      border-top: 0.9px solid #cbd5e1; padding-top: 3px; margin-top: 4px;
      display: flex; justify-content: space-between; align-items: center;
      font-family: 'Inter', sans-serif; font-size: 7.7pt; color: #334155; flex-shrink: 0;
    }
    .mono-sec-hdr {
      background: #000000; color: #ffffff !important;
      padding: 2px 7px; font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 900;
      text-transform: uppercase; letter-spacing: 0.35px;
      display: flex; justify-content: space-between; align-items: center;
    }
    .mono-sec-hdr * { color: #ffffff !important; }
    .mono-panel {
      border: 1.4px solid #000000; border-radius: 3px; background: #ffffff; overflow: hidden; flex-shrink: 0;
    }
    ${getGcseBackCoverCss()}
  </style>
`;

function renderFooterStrip(pageNum, era, isColourCover = false) {
  const cls = isColourCover ? 'wb-footer-cover' : 'wb-footer';
  const even = pageNum % 2 === 0;
  return even
    ? `<div class="${cls}"><span style="font-weight:900;">${pageNum} / ${TOTAL_PAGES}</span><span>${esc(era.workbookQuip)} &bull; HistoryStep</span></div>`
    : `<div class="${cls}"><span>${esc(era.workbookQuip)} &bull; HistoryStep</span><span style="font-weight:900;">${pageNum} / ${TOTAL_PAGES}</span></div>`;
}

function renderPage1Cover(era) {
  const b64 = getBase64Image(era.coverImg);
  const specRows = era.specBullets
    .map(
      (b) => `
      <div style="border-bottom:1px solid #e2e8f0;padding:4px 0;">
        <div style="display:flex;justify-content:space-between;align-items:baseline;font-family:'Inter',sans-serif;">
          <span style="font-size:8.4pt;font-weight:900;color:#0f284e;">${esc(b.code)} &bull; ${esc(b.title)}</span>
          <span style="font-size:7.9pt;font-weight:800;color:#b91c1c;">${esc(b.pages)}</span>
        </div>
        <div style="font-family:'Inter',sans-serif;font-size:7.9pt;line-height:1.25;color:#334155;">${esc(b.spec)}</div>
      </div>`,
    )
    .join('\n');

  const voicesRows = era.keyVoices
    .map((v) => `<li style="margin-bottom:2px;">${esc(v)}</li>`)
    .join('');

  return `
  <div class="page page-container recto-page" id="page-1" data-department-name="The History Department">
    <div style="flex:1;min-height:0;display:flex;flex-direction:column;justify-content:space-between;">
      <div>
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2.4px solid #0f284e;padding-bottom:4px;font-family:'Inter',sans-serif;">
          <span style="font-size:8.4pt;font-weight:900;letter-spacing:0.6px;text-transform:uppercase;color:#0f284e;">
            <span class="school-brand-target">The History Department</span> &bull; HistoryStep
          </span>
          <span style="background:#b91c1c;color:#ffffff;font-size:7.9pt;font-weight:900;padding:2px 8px;border-radius:3px;">
            For AQA GCSE 8145/2A/B &bull; PART ${era.partNum} OF 4
          </span>
        </div>

        <div style="text-align:center;margin:6px 0 5px 0;">
          <div style="font-family:'Inter',sans-serif;font-size:8.0pt;font-weight:900;text-transform:uppercase;letter-spacing:1.1px;color:#b91c1c;">
            Britain: Power and the People (${esc(era.period)}) &bull; Pupil Workbook
          </div>
          <h1 style="font-family:'Playfair Display',Georgia,serif;font-size:21pt;font-weight:900;color:#0f284e;margin:2px 0;">
            ${esc(era.title)}
          </h1>
          <div style="font-family:'Lora',Georgia,serif;font-style:italic;font-size:9.5pt;color:#334155;">
            ${esc(era.subtitle)}
          </div>
        </div>
      </div>

      <div style="border:1.6px solid #0f284e;border-radius:5px;overflow:hidden;display:grid;grid-template-columns:82mm 1fr;background:#ffffff;">
        <div style="border-right:1.4px solid #0f284e;background:#f8fafc;display:flex;flex-direction:column;justify-content:center;">
          <img src="${b64}" alt="${esc(era.coverCaption)}" style="width:100%;height:60mm;object-fit:contain;background:#f8fafc;padding:4px;display:block;">
          <div style="padding:5px 7px;font-family:'Inter',sans-serif;font-size:7.6pt;line-height:1.25;color:#334155;border-top:1px solid #cbd5e1;margin-top:auto;">
            <em>${esc(era.coverCaption)}</em> <strong>(${esc(era.coverArchive)})</strong>
          </div>
        </div>
        <div style="padding:10px 12px;display:flex;flex-direction:column;justify-content:center;gap:6px;">
          <div style="font-family:'Inter',sans-serif;font-size:7.8pt;font-weight:900;text-transform:uppercase;letter-spacing:0.5px;color:#b91c1c;">
            Historical Overview &bull; ${esc(era.period)}
          </div>
          <p style="margin:0;font-family:'Lora',Georgia,serif;font-size:9.3pt;line-height:1.44;color:#0f172a;">
            ${esc(era.blurb)}
          </p>
          <div style="background:#f8fafc;border-left:3px solid #0f284e;padding:5px 8px;border-radius:2px;">
            <div style="font-family:'Inter',sans-serif;font-size:7.8pt;font-weight:900;text-transform:uppercase;color:#0f284e;margin-bottom:2px;">
              Multi-Perspective Historical Voices
            </div>
            <ul style="margin:0;padding-left:14px;font-family:'Inter',sans-serif;font-size:7.8pt;line-height:1.28;color:#1e293b;">
              ${voicesRows}
            </ul>
          </div>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:1.28fr 1fr;gap:8px;align-items:stretch;">
        <div style="border:1.3px solid #cbd5e1;border-top:3.5px solid #0f284e;border-radius:4px;padding:7px 10px;background:#ffffff;">
          <div style="font-family:'Inter',sans-serif;font-size:8.0pt;font-weight:900;text-transform:uppercase;color:#0f284e;margin-bottom:3px;">
            Inside Part ${era.partNum}: Four Enquiry Spreads &amp; Essay
          </div>
          ${specRows}
          <div style="padding-top:4px;font-family:'Inter',sans-serif;font-size:7.9pt;font-weight:800;color:#b91c1c;">
            Plus: Factor Transfer (p.12) &bull; Q4 Essay Spread (pp.13–14) &bull; Recall Check (p.15)
          </div>
        </div>

        <div style="border:1.5px solid #0f284e;border-radius:4px;background:#f8fafc;padding:9px 11px;display:flex;flex-direction:column;justify-content:space-between;">
          <div>
            <div style="font-family:'Inter',sans-serif;font-size:8.2pt;font-weight:900;text-transform:uppercase;color:#0f284e;border-bottom:1.5px solid #0f284e;padding-bottom:3px;margin-bottom:8px;">
              Pupil Booklet Record
            </div>
            <div style="font-family:'Inter',sans-serif;font-size:8.3pt;font-weight:700;color:#1e293b;display:flex;flex-direction:column;gap:9px;">
              <div style="display:flex;align-items:baseline;gap:5px;"><span>Name:</span><span style="flex:1;border-bottom:1px solid #0f284e;"></span></div>
              <div style="display:flex;align-items:baseline;gap:5px;"><span>Class:</span><span style="flex:1;border-bottom:1px solid #0f284e;"></span></div>
              <div style="display:flex;align-items:baseline;gap:5px;"><span>Teacher:</span><span style="flex:1;border-bottom:1px solid #0f284e;"></span></div>
              <div style="display:flex;align-items:baseline;gap:5px;"><span>Target Grade:</span><span style="flex:1;border-bottom:1px solid #0f284e;"></span></div>
            </div>
          </div>
          <div style="border-top:1px dashed #94a3b8;padding-top:6px;font-family:'Inter',sans-serif;font-size:7.8pt;line-height:1.28;color:#334155;">
            <strong>How This Booklet Works:</strong> Verso pages capture live 5-question notes alongside your Teacher/Textbook; Recto pages challenge you to think graphically and write timed AQA Paper 2A answers.
          </div>
        </div>
      </div>
    </div>
    ${renderFooterStrip(1, era, true)}
  </div>`;
}

function renderPages2And3AtlasAndSpec(era) {
  const atlasB64 = getBase64Image(era.atlasSvg);
  const specCards = era.lessonIndices
    .map((li, idx) => {
      const l = UNIT_DATA.lessons[li];
      const st = l.workbook_stages || [];
      return `
      <div class="mono-panel" style="margin-bottom:5px;">
        <div class="mono-sec-hdr">
          <span>${esc(l.prefix)} &bull; ${esc(l.title.replace(/^KT\s*\d+\.\d+:\s*/i, ''))}</span>
          <span>pp. ${4 + idx * 2}&ndash;${5 + idx * 2}</span>
        </div>
        <div style="padding:4.5px 7px;font-size:7.4pt;line-height:1.28;">
          <div style="font-weight:800;margin-bottom:2px;">Enquiry: ${esc(l.enquiry)}</div>
          <div>${st.map((s, si) => `<strong>${si + 1}. ${esc(s.title)}:</strong> ${esc(s.desc)}`).join(' ')}</div>
        </div>
      </div>`;
    })
    .join('\n');

  const p2Html = `
  <div class="page page-container verso-page interior-monochrome" id="page-2">
    <div style="flex:1;min-height:0;display:flex;flex-direction:column;justify-content:space-between;">
      <div>
        <div style="border-bottom:2px solid #000000;padding-bottom:3px;margin-bottom:5px;display:flex;justify-content:space-between;align-items:baseline;">
          <h2 style="font-family:'Playfair Display',Georgia,serif;font-size:14pt;font-weight:900;margin:0;">
            Part ${era.partNum} Specification Map &amp; Causal Architecture
          </h2>
          <span style="font-size:7.4pt;font-weight:900;text-transform:uppercase;">Inside Front Guide</span>
        </div>
        ${specCards}
      </div>

      <div class="mono-panel">
        <div class="mono-sec-hdr"><span>Self-Test Check: Match Shuffled Dates to Events Across ${esc(era.period)}</span><span>Pre-Unit Diagnostic</span></div>
        <div style="padding:5px 8px;font-size:7.4pt;">
          <div style="font-weight:800;margin-bottom:4px;border-bottom:0.8px solid #000000;padding-bottom:2px;">
            Date Bank (Shuffled): ${[...era.anchorDates].sort((a, b) => String(a.event).localeCompare(String(b.event))).map((d) => esc(d.date)).join(' &bull; ')}
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px 12px;">
            ${era.anchorDates
              .map(
                (d, di) => `<div style="display:flex;gap:6px;align-items:baseline;border-bottom:0.8px dotted #000000;padding-bottom:2px;">
                  <span style="font-weight:900;min-width:14mm;border-bottom:1px solid #000000;display:inline-block;height:3.8mm;"></span>
                  <span>${di + 1}. ${esc(d.event)}</span>
                </div>`,
              )
              .join('')}
          </div>
        </div>
      </div>
    </div>
    ${renderFooterStrip(2, era, false)}
  </div>`;

  const p3Html = `
  <div class="page page-container recto-page interior-monochrome" id="page-3">
    <div style="flex:1;min-height:0;display:flex;flex-direction:column;justify-content:space-between;gap:5px;">
      <div style="border-bottom:2px solid #000000;padding-bottom:3px;display:flex;justify-content:space-between;align-items:baseline;">
        <h2 style="font-family:'Playfair Display',Georgia,serif;font-size:14pt;font-weight:900;margin:0;">
          Part ${era.partNum} Historical Atlas &amp; Analytical Tasks
        </h2>
        <span style="font-size:7.4pt;font-weight:900;text-transform:uppercase;">Spatial Literacy • D3-Geo</span>
      </div>

      <div class="mono-panel">
        <div class="mono-sec-hdr"><span>Geographical Map &bull; Key Protest, Parliament &amp; Legal Flashpoints</span><span>Reference Plate</span></div>
        <div style="padding:4px;background:#ffffff;">
          <img src="${atlasB64}" alt="Part ${era.partNum} Spatial Atlas" style="width:100%;height:112mm;object-fit:contain;display:block;filter:grayscale(100%) contrast(1.12);">
        </div>
      </div>

      <div class="mono-panel" style="flex:1;min-height:0;display:flex;flex-direction:column;">
        <div class="mono-sec-hdr"><span>Map Observation &amp; Regional Distribution Check</span><span>3 Short Tasks</span></div>
        <div style="padding:6px 9px;display:flex;flex-direction:column;flex:1;min-height:0;gap:5px;font-size:7.8pt;">
          <div><strong>1. Spatial Pattern:</strong> Why did protests in ${esc(era.period)} erupt where they did? Which regions challenged London or Westminster most sharply?</div>
          <div style="border-bottom:1px solid #000000;height:6mm;"></div>
          <div style="border-bottom:1px solid #000000;height:6mm;"></div>
          <div><strong>2. Communication &amp; Spread:</strong> Pick two numbered sites on the atlas and note how news, petitions, or laws travelled between them.</div>
          <div style="border-bottom:1px solid #000000;height:6mm;"></div>
          <div style="border-bottom:1px solid #000000;height:6mm;"></div>
          <div><strong>3. Early Prediction:</strong> Which Part ${era.partNum} location seems most decisive for widening ordinary citizens’ rights, and why?</div>
          <div data-auto-lines data-line-height="8.5" style="flex:1;min-height:0;display:flex;flex-direction:column;"></div>
        </div>
      </div>
    </div>
    ${renderFooterStrip(3, era, false)}
  </div>`;

  return p2Html + p3Html;
}

function renderConceptOrganiserGraphic(lesson) {
  const blocks = lesson.narrative_blocks || [];
  const wBlock = blocks.find((b) => b && b.concept_widget);
  if (!wBlock || !wBlock.concept_widget) {
    return '<div style="padding:5px;font-size:7.5pt;">Summarise the key causal links across Stages 1–5 in one crisp analytical sentence below.</div>';
  }
  const cw = wBlock.concept_widget;
  const layout = cw.layout || cw.type || 'matrix';

  if (layout === 'pyramid' && Array.isArray(cw.tiers)) {
    return `
      <div style="display:flex;flex-direction:column;gap:2.5px;align-items:center;">
        ${cw.tiers
          .slice(0, 4)
          .map((t, i) => {
            const wPct = [68, 80, 90, 100][i] || 100;
            return `<div style="width:${wPct}%;border:1.1px solid #000000;background:${i === 0 ? '#f4f4f5' : '#ffffff'};padding:2.5px 6px;border-radius:2px;font-size:6.8pt;line-height:1.2;">
              <strong>[${esc(t.badge || `Tier ${i + 1}`)}] ${esc(t.title)}:</strong> ${esc(stripTags(t.role || t.detail || ''))}
            </div>`;
          })
          .join('')}
      </div>`;
  }

  if (layout === 'domino' && Array.isArray(cw.nodes)) {
    const nodes = cw.nodes.slice(0, 4);
    return `
      <div style="display:grid;grid-template-columns:repeat(${nodes.length}, 1fr);gap:4px;">
        ${nodes
          .map(
            (n, i) => `<div style="border:1.1px solid #000000;border-radius:2px;padding:3.5px 5px;background:${i === nodes.length - 1 ? '#f4f4f5' : '#ffffff'};">
              <div style="font-size:6.5pt;font-weight:900;text-transform:uppercase;border-bottom:0.8px solid #000000;padding-bottom:1px;margin-bottom:1.5px;">${esc(n.date || `Step ${i + 1}`)}</div>
              <div style="font-size:6.9pt;font-weight:900;line-height:1.15;margin-bottom:1px;">${esc(n.title)}</div>
              <div style="font-size:6.7pt;line-height:1.2;">${esc(stripTags(n.detail || n.summary || ''))}</div>
            </div>`,
          )
          .join('')}
      </div>`;
  }

  if (layout === 'clash' && cw.sides && Array.isArray(cw.rows)) {
    return `
      <div style="border:1.1px solid #000000;border-radius:2px;overflow:hidden;">
        <div style="display:grid;grid-template-columns:28mm 1fr 1fr;background:#f4f4f5;border-bottom:1px solid #000000;font-size:6.8pt;font-weight:900;">
          <div style="padding:2.5px 4px;border-right:1px solid #000000;">Flashpoint</div>
          <div style="padding:2.5px 5px;border-right:1px solid #000000;">${esc(cw.sides.a)}</div>
          <div style="padding:2.5px 5px;">${esc(cw.sides.b)}</div>
        </div>
        ${cw.rows
          .slice(0, 3)
          .map(
            (r) => `<div style="display:grid;grid-template-columns:28mm 1fr 1fr;border-bottom:0.7px dotted #000000;font-size:6.7pt;line-height:1.18;">
              <div style="padding:2px 4px;font-weight:800;border-right:1px solid #000000;">${esc(r.criterion)}</div>
              <div style="padding:2px 5px;border-right:1px solid #000000;">${esc(stripTags(r.a))}</div>
              <div style="padding:2px 5px;">${esc(stripTags(r.b))}</div>
            </div>`,
          )
          .join('')}
      </div>`;
  }

  if (layout === 'scale' && Array.isArray(cw.bars)) {
    return `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;">
        ${cw.bars
          .slice(0, 4)
          .map(
            (b) => `<div style="border:1.1px solid #000000;padding:3px 5px;border-radius:2px;">
              <div style="display:flex;justify-content:space-between;font-size:6.6pt;font-weight:900;margin-bottom:2px;">
                <span>${esc(b.label)}</span>
                <span>${esc(b.value_label || `${b.percent || 50}%`)}</span>
              </div>
              <div style="height:3.5px;border:0.8px solid #000000;margin-bottom:2px;">
                <div style="height:100%;width:${Math.min(100, Math.max(15, Number(b.percent) || 50))}%;background:#000000;"></div>
              </div>
              <div style="font-size:6.6pt;line-height:1.18;">${esc(stripTags(b.detail || ''))}</div>
            </div>`,
          )
          .join('')}
      </div>`;
  }

  if (layout === 'continuity' && Array.isArray(cw.shift_nodes)) {
    const sn = cw.shift_nodes.slice(0, 4);
    return `
      <div style="display:flex;flex-direction:column;gap:3px;">
        <div style="display:grid;grid-template-columns:repeat(${sn.length}, 1fr);gap:4px;">
          ${sn
            .map(
              (n) => `<div style="border:1.1px solid #000000;padding:3px 5px;border-radius:2px;">
                <div style="font-size:6.5pt;font-weight:900;border-bottom:0.7px dotted #000000;">${esc(n.date)}</div>
                <div style="font-size:6.9pt;font-weight:900;margin-top:1px;">${esc(n.title)}</div>
                <div style="font-size:6.6pt;line-height:1.18;">${esc(stripTags(n.detail || ''))}</div>
              </div>`,
            )
            .join('')}
        </div>
        ${cw.continuity_anchor ? `<div style="background:#f4f4f5;border:0.9px solid #000000;padding:2px 5px;font-size:6.7pt;"><strong>Ongoing Thread:</strong> ${esc(stripTags(cw.continuity_anchor))}</div>` : ''}
      </div>`;
  }

  if (layout === 'ripple' && Array.isArray(cw.bands)) {
    return `
      <div style="display:grid;grid-template-columns:repeat(${Math.min(3, cw.bands.length)}, 1fr);gap:4px;">
        ${cw.bands
          .slice(0, 3)
          .map(
            (b, i) => `<div style="border:1.1px solid #000000;padding:3.5px 5px;border-radius:2px;background:${i === 0 ? '#f4f4f5' : '#ffffff'};">
              <div style="font-size:6.5pt;font-weight:900;text-transform:uppercase;border-bottom:0.8px solid #000000;margin-bottom:1.5px;">${esc(b.horizon)}</div>
              <div style="font-size:6.9pt;font-weight:900;margin-bottom:1px;">${esc(b.title)}</div>
              <div style="font-size:6.6pt;line-height:1.18;">${esc(stripTags(b.detail || ''))}</div>
            </div>`,
          )
          .join('')}
      </div>`;
  }

  const cards = (cw.cards || cw.items || cw.nodes || []).slice(0, 4);
  return `
    <div style="display:grid;grid-template-columns:repeat(${Math.min(4, Math.max(2, cards.length))}, 1fr);gap:4px;">
      ${cards
        .map(
          (c, i) => `<div style="border:1.1px solid #000000;border-radius:2px;padding:3.5px 5px;background:${i === 0 ? '#f4f4f5' : '#ffffff'};">
            <div style="font-size:6.5pt;font-weight:900;text-transform:uppercase;border-bottom:0.7px dotted #000000;padding-bottom:1px;margin-bottom:1.5px;">${esc(c.badge || c.label || `Card ${i + 1}`)}</div>
            <div style="font-size:6.9pt;font-weight:900;line-height:1.15;margin-bottom:1px;">${esc(c.title || '')}</div>
            <div style="font-size:6.6pt;line-height:1.18;">${esc(stripTags(c.summary || c.text || c.detail || ''))}</div>
          </div>`,
        )
        .join('\n')}
    </div>`;
}

function getSourceLetterForExam(examQ, lesson) {
  if (examQ.source_stimuli && examQ.source_stimuli[0] && examQ.source_stimuli[0].label) {
    const lbl = examQ.source_stimuli[0].label;
    const m = String(lbl).match(/Source\s+([A-E])/i);
    if (m) return m[1].toUpperCase();
  }
  const mQ = String(examQ.question || '').match(/Source\s+([A-E])/i);
  if (mQ) return mQ[1].toUpperCase();
  return 'A';
}

function renderExamTaskBox(lesson, era) {
  const epList = Array.isArray(lesson.exam_practice) ? lesson.exam_practice : lesson.exam_practice?.questions || [];
  const wbExam =
    epList.find(
      (q) =>
        q.inWorkbook &&
        (q.type === 'aqa_utility_8' || q.type === 'aqa_significance_8' || q.type === 'aqa_compare_8'),
    ) || epList[0];

  if (!wbExam) return '';

  let stimulusHtml = '';
  if (wbExam.type === 'aqa_utility_8') {
    const letter = getSourceLetterForExam(wbExam, lesson);
    const srcIdx = Math.max(0, ['A', 'B', 'C', 'D', 'E'].indexOf(letter));
    const srcObj = (lesson.sources || [])[srcIdx] || (lesson.sources || [])[0] || {};
    const extractText = stripTags(srcObj.quote || srcObj.content || srcObj.text || '');
    const srcImgPath =
      (wbExam.source_stimuli && wbExam.source_stimuli[0] && wbExam.source_stimuli[0].image) ||
      (srcObj.type === 'image' ? srcObj.content : '');

    if (srcImgPath && /\.(jpg|jpeg|png|webp|svg)$/i.test(srcImgPath)) {
      const b64 = getBase64Image(srcImgPath);
      stimulusHtml = `
        <div style="display:grid;grid-template-columns:46mm 1fr;gap:7px;border:1px solid #000000;padding:4px;margin-bottom:4px;background:#ffffff;">
          <img src="${b64}" alt="Source ${letter}" style="width:100%;height:29mm;object-fit:contain;filter:grayscale(100%) contrast(1.1);background:#f4f4f5;">
          <div style="font-size:7.1pt;line-height:1.25;">
            <strong>Source ${letter} (${esc(srcObj.title || 'Primary Record')}):</strong> ${esc(srcObj.caption || extractText.slice(0, 260))}
          </div>
        </div>`;
    } else if (extractText) {
      stimulusHtml = `
        <div style="border:1px solid #000000;border-left:3.5px solid #000000;padding:4px 7px;margin-bottom:4px;background:#f4f4f5;font-size:7.2pt;line-height:1.28;">
          <strong>Source ${letter} (${esc(srcObj.title || 'Primary Extract')}):</strong> &ldquo;${esc(extractText.slice(0, 320))}${extractText.length > 320 ? '&hellip;' : ''}&rdquo;
        </div>`;
    }
  }

  const scaff = (wbExam.scaffolding || []).slice(0, 2);
  return `
    <div style="display:flex;flex-direction:column;flex:1;min-height:0;gap:3.5px;">
      <div class="mono-sec-hdr">
        <span>${esc(wbExam.workbook_badge || wbExam.question_type || 'AQA Paper 2A Practice')}</span>
        <span>${esc(wbExam.tariff || '8 Marks · 10 mins')}</span>
      </div>
      <div style="font-family:'Playfair Display',Georgia,serif;font-size:9.3pt;font-weight:900;line-height:1.18;">
        ${esc(wbExam.question)}
      </div>
      ${stimulusHtml}
      <div style="font-size:7.1pt;line-height:1.24;padding:3px 6px;border:0.9px dashed #000000;">
        <strong>Plan &amp; Technique:</strong> ${esc(wbExam.examiner_tip || wbExam.prompt || '')}
        ${scaff.length ? `<br><strong>Prompts:</strong> ${scaff.map((s) => esc(s)).join(' &bull; ')}` : ''}
      </div>
      <div data-auto-lines data-line-height="8.5" style="flex:1;min-height:0;display:flex;flex-direction:column;"></div>
    </div>`;
}

function renderEnquirySpread(era, lessonIdx, localIdx) {
  const lesson = UNIT_DATA.lessons[lessonIdx];
  const versoPageNum = 4 + localIdx * 2;
  const rectoPageNum = versoPageNum + 1;
  const cleanSub = lesson.title.replace(/^KT\s*\d+\.\d+:\s*/i, '');
  const isWorked = era.partNum === 1 && localIdx === 0;

  const vocabTerms = (lesson.vocab || [])
    .slice(0, 10)
    .map((v) => (typeof v === 'string' ? v : v.term || v.word || ''))
    .filter(Boolean);

  const versoHtml = renderGcseOpenVerso({
    unitId: UNIT_ID,
    lessonId: lesson.id,
    pageNum: versoPageNum,
    totalPages: TOTAL_PAGES,
    code: `${lesson.prefix} &bull; Enquiry ${String(lessonIdx + 1).padStart(2, '0')}`,
    inquiryQuestion: lesson.enquiry,
    subTitle: cleanSub,
    textbookPages: `pp. ${3 + localIdx * 2}–${4 + localIdx * 2}`,
    hubUrl: `${HUB_BASE}/?view=lessons&unit=${UNIT_ID}&lesson=${lesson.id}`,
    stages: lesson.workbook_stages || [],
    spineMode: 'chronological',
    vocabBank: vocabTerms,
    workedCue: isWorked ? 'c1170' : '',
    workedNote: isWorked
      ? 'Feudal crown grants &rarr; 1170 Becket crisis limits kings &rarr; 1204 Normandy loss'
      : '',
    footerHtml: renderFooterStrip(versoPageNum, era, false),
  });

  const cw = (lesson.narrative_blocks || []).find((b) => b && b.concept_widget)?.concept_widget;
  const cwTitle = cw ? cw.title || 'Analytical Organiser' : 'Analytical Synthesis';
  const dtPrompt = cw?.discussion_prompt || cw?.hinge_question || `Use Stages 1–5 to weigh how and why authority changed in ${cleanSub}.`;

  const rectoHtml = `
  <div class="page page-container recto-page interior-monochrome" id="page-${rectoPageNum}">
    <div style="flex:1;min-height:0;display:flex;flex-direction:column;justify-content:space-between;gap:4px;">
      <div style="border-bottom:1.8px solid #000000;padding-bottom:2.5px;display:flex;justify-content:space-between;align-items:baseline;">
        <span style="font-family:'Playfair Display',Georgia,serif;font-size:10.5pt;font-weight:900;">${esc(lesson.prefix)} Deep Thinking &amp; Exam Practice</span>
        <span style="font-size:7.2pt;font-weight:800;">Complete After Notes on p. ${versoPageNum}</span>
      </div>

      <div class="mono-panel">
        <div class="mono-sec-hdr" style="gap: 10px;">
          <span style="flex: 1; min-width: 0;">Topic-Led Deep Thinking Task &bull; ${esc(cwTitle)}</span>
          <span style="flex-shrink: 0; white-space: nowrap;">Analytical Organiser</span>
        </div>
        <div style="padding:4.5px 7px;display:flex;flex-direction:column;gap:4px;">
          ${renderConceptOrganiserGraphic(lesson)}
          <div style="font-size:7.3pt;line-height:1.25;border-top:0.8px solid #000000;padding-top:3px;">
            <strong>Class Discussion / Synthesis Task:</strong> ${esc(dtPrompt)}
          </div>
          <div style="border-bottom:1px solid #000000;height:6.5mm;"></div>
          <div style="border-bottom:1px solid #000000;height:6.5mm;"></div>
        </div>
      </div>

      ${renderExamTaskBox(lesson, era)}
    </div>
    ${renderFooterStrip(rectoPageNum, era, false)}
  </div>`;

  return versoHtml + rectoHtml;
}

function renderPage12FactorMatrix(era) {
  const rows = era.factorMatrix
    .map(
      ([fac, note]) => `
      <tr>
        <td style="font-weight:900;width:28mm;background:#f4f4f5;padding:4px 6px;border:1px solid #000000;vertical-align:top;">${esc(fac)}</td>
        <td style="padding:4px 7px;border:1px solid #000000;vertical-align:top;line-height:1.28;">${esc(note)}</td>
        <td style="width:48mm;border:1px solid #000000;vertical-align:top;padding:3px 6px;"></td>
      </tr>`,
    )
    .join('\n');

  return `
  <div class="page page-container verso-page interior-monochrome" id="page-12">
    <div style="flex:1;min-height:0;display:flex;flex-direction:column;justify-content:space-between;gap:5px;">
      <div style="border-bottom:2px solid #000000;padding-bottom:3px;display:flex;justify-content:space-between;align-items:baseline;">
        <h2 style="font-family:'Playfair Display',Georgia,serif;font-size:14pt;font-weight:900;margin:0;">
          Part ${era.partNum}: 7-Factor Thematic Workout (${esc(era.period)})
        </h2>
        <span style="font-size:7.4pt;font-weight:900;text-transform:uppercase;">AQA Paper 2A Factors</span>
      </div>

      <div style="border:1.2px solid #000000;padding:5px 8px;background:#f4f4f5;font-size:7.6pt;line-height:1.3;">
        <strong>Task Instructions:</strong> AQA Paper 2A Question 4 asks you to weigh the 7 official factors — <em>War, Religion, Government, Communication, The Economy, Ideas</em> and <em>The Role of the Individual</em> — across time. In the right-hand column below, add one extra named example, date, or historical turning point from Part ${era.partNum}.
      </div>

      <table style="width:100%;border-collapse:collapse;font-size:7.6pt;flex:1;">
        <thead>
          <tr style="background:#000000;color:#ffffff;">
            <th style="text-align:left;padding:4px 6px;border:1px solid #000000;color:#ffffff !important;">Spec Factor</th>
            <th style="text-align:left;padding:4px 7px;border:1px solid #000000;color:#ffffff !important;">How Factor Drove Change in Part ${era.partNum} (${esc(era.period)})</th>
            <th style="text-align:left;padding:4px 6px;border:1px solid #000000;color:#ffffff !important;">Your Second Example &amp; Impact Note</th>
          </tr>
        </thead>
        <tbody>
          ${rows}
        </tbody>
      </table>

      <div class="mono-panel" style="height:49mm;display:flex;flex-direction:column;">
        <div class="mono-sec-hdr"><span>Comparative Priority Rank &bull; Which Two Factors Mattered Most in Part ${era.partNum}?</span><span>Synthesis</span></div>
        <div style="padding:5px 8px;display:flex;flex-direction:column;flex:1;min-height:0;">
          <div style="font-size:7.5pt;margin-bottom:2px;">Decide which factor acted as the underlying driver vs immediate trigger, explaining how two factors worked together:</div>
          <div data-auto-lines data-line-height="8.5" style="flex:1;min-height:0;display:flex;flex-direction:column;"></div>
        </div>
      </div>
    </div>
    ${renderFooterStrip(12, era, false)}
  </div>`;
}

function renderPages13To14Q4Spread(era) {
  const capstoneIdx = era.lessonIndices[3];
  const capstoneLesson = UNIT_DATA.lessons[capstoneIdx];
  const capEpList = Array.isArray(capstoneLesson.exam_practice) ? capstoneLesson.exam_practice : capstoneLesson.exam_practice?.questions || [];
  const q4 =
    capEpList.find(
      (q) => q.type === 'aqa_factors_16_spag' || q.type === 'aqa_factor_essay_16',
    ) || {
      question:
        'Has Government been the main factor in changing the relationship between rulers and people in Britain since c1170? Explain your answer with reference to Government and other factors.',
      examiner_tip:
        'Weigh the named factor against two other factors across at least two Parts of the specification, explaining causal links.',
      scaffolding: [
        'Paragraph 1: Named Factor across 2+ eras (precision dates & outcomes)',
        'Paragraph 2: Two Competing Factors compared against named factor',
        'Paragraph 3: Sustained comparative conclusion deciding most decisive driver',
      ],
    };

  const p13Html = `
  <div class="page page-container recto-page interior-monochrome" id="page-13">
    <div style="flex:1;min-height:0;display:flex;flex-direction:column;justify-content:space-between;gap:4px;">
      <div style="border-bottom:2px solid #000000;padding-bottom:3px;display:flex;justify-content:space-between;align-items:baseline;">
        <h2 style="font-family:'Playfair Display',Georgia,serif;font-size:13.5pt;font-weight:900;margin:0;">
          Paper 2A Thematic Essay Spread: Part ${era.partNum} Extended Response
        </h2>
        <span style="font-size:7.4pt;font-weight:900;border:1.2px solid #000000;padding:1px 6px;">16m + 4 SPaG &bull; 25 mins</span>
      </div>

      <div class="mono-panel">
        <div class="mono-sec-hdr"><span>Question 4 Essay Stimulus &bull; Planning Matrix (Continue on p. 14)</span><span>AO1/AO2 + 4 SPaG</span></div>
        <div style="padding:6px 9px;">
          <div style="font-family:'Playfair Display',Georgia,serif;font-size:10.3pt;font-weight:900;line-height:1.22;margin-bottom:4px;">
            ${esc(q4.question)}
          </div>
          <div style="font-size:7.3pt;line-height:1.28;border-top:0.8px dotted #000000;padding-top:3px;margin-bottom:4px;">
            <strong>Examiner Calibration:</strong> ${esc(q4.examiner_tip)}
          </div>
          <div style="display:grid;grid-template-columns:repeat(3, 1fr);gap:5px;">
            ${(q4.scaffolding || [])
              .slice(0, 3)
              .map(
                (s, idx) => `<div style="border:1px solid #000000;padding:3.5px 5px;font-size:6.9pt;line-height:1.22;background:${idx === 0 ? '#f4f4f5' : '#ffffff'};">
                  <strong>Step ${idx + 1}:</strong> ${esc(s)}
                </div>`,
              )
              .join('')}
          </div>
        </div>
      </div>

      <div style="font-size:7.5pt;font-weight:800;border-bottom:1.2px solid #000000;padding-bottom:2px;">
        Begin Q4 Extended Essay Below (Named Factor &bull; Competing Factors &bull; Sustained Judgement on p. 14):
      </div>
      <div data-auto-lines data-line-height="8.5" style="flex:1;min-height:0;display:flex;flex-direction:column;"></div>
    </div>
    ${renderFooterStrip(13, era, false)}
  </div>`;

  const p14Html = `
  <div class="page page-container verso-page interior-monochrome" id="page-14">
    <div style="flex:1;min-height:0;display:flex;flex-direction:column;justify-content:space-between;gap:4px;">
      <div style="border-bottom:2px solid #000000;padding-bottom:3px;display:flex;justify-content:space-between;align-items:baseline;">
        <span style="font-family:'Playfair Display',Georgia,serif;font-size:11.5pt;font-weight:900;">Question 4 Essay Continuation &amp; Judgement</span>
        <span style="font-size:7.3pt;font-weight:900;">Check SPaG (4 Marks): Spelling, Punctuation &amp; Spec Terms</span>
      </div>
      <div data-auto-lines data-line-height="8.5" style="flex:1;min-height:0;display:flex;flex-direction:column;"></div>
      <div style="border:1.3px solid #000000;padding:4px 8px;display:flex;justify-content:space-between;align-items:center;font-size:7.4pt;font-weight:800;flex-shrink:0;">
        <span>Self-Check Before Hand-In:</span>
        <span>[ &nbsp; ] Named factor analysed</span>
        <span>[ &nbsp; ] 2+ other factors compared</span>
        <span>[ &nbsp; ] Precise dates &amp; individuals</span>
        <span>[ &nbsp; ] Clear relative judgement</span>
      </div>
    </div>
    ${renderFooterStrip(14, era, false)}
  </div>`;

  return p13Html + p14Html;
}

function renderPage15CloseCheck(era) {
  const qs = era.lessonIndices
    .flatMap((li, idx) => {
      const l = UNIT_DATA.lessons[li];
      const picks = (l.quiz || []).filter((_, qi) => [1, 6, 12, 18].includes(qi)).slice(0, 4);
      return picks.map((q) => ({ code: l.prefix, page: `p.${4 + idx * 2}`, q: q.question }));
    })
    .slice(0, 16);

  const mid = Math.ceil(qs.length / 2);
  const renderCol = (slice, startNum) =>
    slice
      .map(
        (item, idx) => `
        <div style="border-bottom:1.1px solid #000000;padding:4px 0 3px 0;">
          <div style="font-size:7.5pt;font-weight:800;line-height:1.22;margin-bottom:5px;">
            <span style="font-weight:900;">${startNum + idx}. [${esc(item.code)}]</span> ${esc(item.q)}
          </div>
          <div style="border-bottom:0.9px solid #000000;height:8.5mm;"></div>
          <div style="border-bottom:0.9px solid #000000;height:8.5mm;"></div>
        </div>`,
      )
      .join('\n');

  return `
  <div class="page page-container recto-page interior-monochrome" id="page-15">
    <div style="flex:1;min-height:0;display:flex;flex-direction:column;justify-content:space-between;">
      <div>
        <div style="border-bottom:2px solid #000000;padding-bottom:3px;margin-bottom:5px;display:flex;justify-content:space-between;align-items:baseline;">
          <h2 style="font-family:'Playfair Display',Georgia,serif;font-size:14pt;font-weight:900;margin:0;">
            Part ${era.partNum} Close Check: 16 Rapid Recall Questions
          </h2>
          <span style="font-size:7.4pt;font-weight:900;text-transform:uppercase;">Complete Without Looking Back</span>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;">
          <div>${renderCol(qs.slice(0, mid), 1)}</div>
          <div>${renderCol(qs.slice(mid), mid + 1)}</div>
        </div>
      </div>

      <div style="border:1.3px solid #000000;padding:5px 9px;background:#f4f4f5;display:flex;justify-content:space-between;align-items:center;font-size:7.8pt;font-weight:800;">
        <span>Check your 16 answers in your Pure-Narrative Textbook or Online Hub Quiz</span>
        <span>Score: _____ / 16</span>
      </div>
    </div>
    ${renderFooterStrip(15, era, false)}
  </div>`;
}

function renderPage16BackCover(era) {
  const mappedLessons = era.lessonIndices.map((li, localIdx) => {
    const l = UNIT_DATA.lessons[li];
    const pStart = 4 + localIdx * 2;
    return {
      id: l.id,
      code: l.prefix,
      subTitle: l.title.replace(/^KT\s*\d+\.\d+:\s*/i, ''),
      enquiryQuestion: l.enquiry,
      pages: `pp. ${pStart}&ndash;${pStart + 1}`,
      startPage: pStart,
      endPage: pStart + 1,
    };
  });

  return renderGcseEditorialBackCover({
    unitId: UNIT_ID,
    examCode: 'AQA 8145/2A/B',
    keyTopicNum: era.partNum,
    kicker: `Part ${era.partNum} (${era.period}) &bull; Progress, Feedback &amp; Revision Record`,
    datesTitle: `Part ${era.partNum} (${era.period}) &bull; Six Anchor Dates to Know Cold`,
    hubLabel: `Full Part ${era.partNum} Hub`,
    title: era.title,
    lessons: mappedLessons,
    anchorDates: era.anchorDates,
    examGuideKey: 'aqa_p2a',
    totalPages: TOTAL_PAGES,
    footerHtml: renderFooterStrip(16, era, true),
  });
}

function buildWorkbookHtml(era) {
  const spreads = era.lessonIndices.map((li, i) => renderEnquirySpread(era, li, i)).join('\n');
  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="UTF-8">
  <title>Britain: Power and the People — Part ${era.partNum}: ${esc(era.title)} | Pupil Workbook</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&family=Lora:ital,wght@0,500;0,600;0,700;1,400&family=Playfair+Display:ital,wght@0,700;0,900;1,700&display=swap" rel="stylesheet">
  ${CSS}
</head>
<body>
  ${renderPage1Cover(era)}
  ${renderPages2And3AtlasAndSpec(era)}
  ${spreads}
  ${renderPage12FactorMatrix(era)}
  ${renderPages13To14Q4Spread(era)}
  ${renderPage15CloseCheck(era)}
  ${renderPage16BackCover(era)}
  <script>
    ${getGcseOpenVersoScript()}
    ${getGcseBackCoverCustomizerScript()}
  </script>
</body>
</html>`;
}

async function main() {
  console.log('======================================================================');
  console.log('📘 COMPILING 4 x 16-PAGE ERA PUPIL WORKBOOKS (AQA 8145/2A/B)');
  console.log('======================================================================\n');

  const pubDir = path.join(ROOT, 'public', 'units', UNIT_ID);
  const srcDir = path.join(ROOT, 'units', UNIT_ID);
  const pdfDir = path.join(ROOT, 'public', 'pdfs');
  fs.mkdirSync(pubDir, { recursive: true });
  fs.mkdirSync(srcDir, { recursive: true });
  fs.mkdirSync(pdfDir, { recursive: true });
  fs.mkdirSync(SCRATCH_PREVIEWS, { recursive: true });

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    for (const era of ERA_WORKBOOKS) {
      const html = buildWorkbookHtml(era);
      const htmlName = `pupil_workbook_${era.slug}.html`;
      const pubHtml = path.join(pubDir, htmlName);
      const srcHtml = path.join(srcDir, htmlName);
      fs.writeFileSync(pubHtml, html, 'utf8');
      fs.writeFileSync(srcHtml, html, 'utf8');

      const page = await browser.newPage();
      await page.setViewport({ width: 1200, height: 1697, deviceScaleFactor: 2 });
      await page.goto(pathToFileURL(pubHtml).href, { waitUntil: 'networkidle0' });
      await page.evaluateHandle('document.fonts.ready');

      const over = await page.evaluate(() =>
        Array.from(document.querySelectorAll('.page-container')).map((p, i) => ({
          page: i + 1,
          vOver: Math.max(0, Math.round(p.scrollHeight - p.clientHeight)),
        })),
      );
      const bad = over.filter((x) => x.vOver > 0);
      if (bad.length > 0) {
        throw new Error(`Overflow in pupil_workbook_${era.slug}: ${JSON.stringify(bad)}`);
      }

      const pagesToSnap = era.slug === 'part1' ? [1, 3, 4, 5, 12, 13, 16] : [1, 16];
      for (const p of pagesToSnap) {
        const el = await page.$('#page-' + p);
        if (el) {
          await el.screenshot({
            path: path.join(SCRATCH_PREVIEWS, `wb_${era.slug}_p${String(p).padStart(2, '0')}.png`),
          });
        }
      }

      const pdfPath = path.join(pdfDir, `${UNIT_ID}_pupil_workbook_${era.slug}.pdf`);
      await page.pdf({
        path: pdfPath,
        format: 'A4',
        printBackground: true,
        preferCSSPageSize: true,
        margin: { top: 0, right: 0, bottom: 0, left: 0 },
      });
      await page.close();

      const parsed = await pdfParse(fs.readFileSync(pdfPath));
      if (parsed.numpages !== TOTAL_PAGES) {
        throw new Error(
          `Skia page count mismatch on ${era.slug}: expected ${TOTAL_PAGES}, got ${parsed.numpages}`,
        );
      }
      const mb = (fs.statSync(pdfPath).size / (1024 * 1024)).toFixed(2);
      console.log(
        `✅ Verified Era Workbook [${era.slug}]: ${parsed.numpages}/${TOTAL_PAGES}p, 0px overflow (${mb} MB)`,
      );
    }
  } finally {
    await browser.close();
  }
}

module.exports = { ERA_WORKBOOKS, main };

if (require.main === module) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
