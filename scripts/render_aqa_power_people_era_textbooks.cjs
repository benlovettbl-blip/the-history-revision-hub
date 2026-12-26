/**
 * scripts/render_aqa_power_people_era_textbooks.cjs
 *
 * Compiles 4 x 12-Page Pure-Narrative Era Textbooks for AQA GCSE 8145/2A/B:
 * Britain: Power and the people: c1170 to the present day
 *   - Part 1 (KT1): Challenging authority and feudalism, c1170–1381 (`textbook_part1`)
 *   - Part 2 (KT2): Challenging royal authority, c1500–c1800 (`textbook_part2`)
 *   - Part 3 (KT3): Reform and reformers, 1789–1900 (`textbook_part3`)
 *   - Part 4 (KT4): Equality and rights, c1900–Present (`textbook_part4`)
 *
 * Strict 12-Page Architecture (3 folded A3 sheets each, 100% pure narrative prose):
 *   - Page 1: Master Era Colour Cover (hero plate + 2-para narrative overview + 4-Enquiry TOC)
 *   - Page 2: Spec Anchor Directory + Vertical Chronological Spine + D3-Geo Era Atlas Plate
 *   - Pages 3–10: 4 × 2-Page Double-Page Pure-Narrative Spreads (Lessons 1–4 of the Part)
 *       * Lora 11.4pt pure prose, ZERO in-prose [1.1] bracket tags, clean `[X.Y]` headers
 *       * Balanced 2-column reading measure, alternating historical visual plates with captions
 *   - Page 11: Era Key Turning Points Summary & 8-Factor Thematic Bridge
 *   - Page 12: Era 24-Question Pure Retrieval Quiz (4 cards × 6 questions, zero answers printed)
 */

const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');

const ROOT = path.resolve(__dirname, '..');
const UNIT_ID = 'aqa_power_people';
const UNIT_DATA = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', `${UNIT_ID}.json`), 'utf8'));
const TOTAL_PAGES = 12;

const SCRATCH_PREVIEWS =
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\36c20233-117b-4fb5-9529-edc74c43b6e0\\scratch\\app_previews';

const ERA_TEXTBOOKS = [
  {
    partNum: 1,
    slug: 'part1',
    period: 'c1170–1381',
    title: 'Challenging Authority & Feudalism',
    subtitle: 'Part 1 Textbook • Becket, King John, Magna Carta, Simon de Montfort & 1381',
    coverImg: '/images/aqa_power_people/cover_era1_feudalism.jpg',
    atlasSvg: '/images/aqa_power_people/atlas/aqa_power_people_era_1_feudalism.svg',
    coverCaption: 'Cotton Augustus II.106 parchment manuscript of King John’s 1215 Magna Carta, sealed at Runnymede.',
    coverArchive: 'British Library / PD',
    lessonIndices: [0, 1, 2, 3],
    overviewP1:
      'In medieval England, feudal hierarchy bound peasants to lords and barons to an anointed monarch. Yet royal authority was never unlimited: Henry II clashed fatally with Archbishop Thomas Becket in 1170, while King John lost Normandy in 1204 and angered barons with eleven heavy scutage levies.',
    overviewP2:
      'Armed rebellion forced John to seal Magna Carta at Runnymede in 1215, Simon de Montfort summoned town burgesses into Parliament in 1265, and plague wage-freezes plus the 1381 Poll Tax drove Wat Tyler and John Ball onto London—slowly breaking feudal serfdom within seventy years.',
    milestones: [
      ['1170', 'Archbishop Thomas Becket murdered inside Canterbury Cathedral'],
      ['1199–1204', 'King John loses Normandy, Anjou & Maine; turns to heavy scutages'],
      ['1209–1213', 'Papal Interdict closes churches until John submits his crown'],
      ['Jul 1214', 'Crushing defeat at Battle of Bouvines sparks baronial revolt'],
      ['15 Jun 1215', 'King John seals Magna Carta Clauses 12, 39 & 40 at Runnymede'],
      ['1217–1225', 'Charter of the Forest & Henry III’s permanent Magna Carta reissue'],
      ['Apr 1258', 'Provisions of Oxford force Henry III into regular parliaments'],
      ['Jan 1265', 'Simon de Montfort summons knights & urban burgesses to Westminster'],
      ['1348–1351', 'Black Death scarcity prompts wage freeze via Statute of Labourers'],
      ['Jun 1381', 'Wat Tyler & John Ball lead Peasants’ Revolt to Mile End & Smithfield'],
    ],
    factorNotes: [
      ['The Economy', 'Scutage levies, Henry III’s Sicilian debts, 1351 wage caps, and the 1381 Poll Tax sparked every major rising.'],
      ['War & Loss', 'Defeats in Normandy (1204), Bouvines (1214), and John of Gaunt’s French war shattered royal prestige.'],
      ['Religion & Ideas', 'Becket’s martyrdom, Langton’s Clause 39, and John Ball’s egalitarian preaching justified resistance to unjust kings.'],
      ['Individuals', 'Stephen Langton, Nicola de la Haye, Simon de Montfort, and Wat Tyler shaped lasting parliamentary precedent.'],
    ],
  },
  {
    partNum: 2,
    slug: 'part2',
    period: 'c1500–c1800',
    title: 'Challenging Royal Authority',
    subtitle: 'Part 2 Textbook • Pilgrimage of Grace, Civil War, Putney Debates & 1776 Revolution',
    coverImg: '/images/aqa_power_people/cover_era2_royal_authority.jpg',
    atlasSvg: '/images/aqa_power_people/atlas/aqa_power_people_era_2_royal_authority.svg',
    coverCaption: 'Hand-coloured engraving depicting cavalry combat between Parliamentarian and Royalist forces during the English Civil War.',
    coverArchive: 'Public Domain',
    lessonIndices: [4, 5, 6, 7],
    overviewP1:
      'During the sixteenth and seventeenth centuries, Tudor and Stuart monarchs asserted sweeping royal authority. When Henry VIII dissolved northern monasteries in 1536, Robert Aske led 30,000 pilgrims southward—only for Henry to break his pardon and hang 216 protesters.',
    overviewP2:
      'Later, Charles I’s Eleven Years’ Tyranny, Ship Money, and Archbishop Laud’s reforms ignited the 1642 English Civil War, culminating in Charles I’s 1649 execution, Leveller debates at Putney, the 1689 Bill of Rights, and the 1776 American Revolution against unrepresented British taxation.',
    milestones: [
      ['Oct–Dec 1536', 'Robert Aske leads 30,000 northern rebels in the Pilgrimage of Grace'],
      ['1537', 'Henry VIII breaks Doncaster pardon, hangs 216 & expands Council of North'],
      ['1629–1640', 'Charles I’s Eleven Years’ Tyranny; John Hampden tried on Ship Money (1637)'],
      ['4 Jan 1642', 'Charles I raids House of Commons with 300 guards to arrest Five Members'],
      ['Jun 1645', 'Cromwell & Fairfax’s New Model Army crushes Royalists at Naseby'],
      ['Oct 1647', 'Putney Debates: Colonel Thomas Rainborough champions manhood voting'],
      ['30 Jan 1649', 'King Charles I tried for treason and beheaded outside Whitehall'],
      ['1688–1689', 'Glorious Revolution & English Bill of Rights lock in parliamentary rule'],
      ['1765–1776', 'Stamp Act, Boston Tea Party & Paine’s bestselling Common Sense'],
      ['3 Sep 1783', 'Treaty of Paris seals American independence & shakes Westminster'],
    ],
    factorNotes: [
      ['Religion', 'Catholic abbey devotion (1536), Puritan hostility to Laud, and 1688 fear of James II mobilised mass camps.'],
      ['Government & Law', 'Parliamentary sovereignty emerged from Ship Money, Five Members, the 1649 trial, and the 1689 Bill of Rights.'],
      ['Ideas & Print', 'Leveller tracts at Putney and Thomas Paine’s Common Sense transformed tax rows into constitutional revolutions.'],
      ['Individuals & War', 'Aske, Hampden, Pym, Cromwell, Lilburne, Rainborough, Winstanley, and Washington redrew sovereignty.'],
    ],
  },
  {
    partNum: 3,
    slug: 'part3',
    period: '1789–1900',
    title: 'Reform and Reformers',
    subtitle: 'Part 3 Textbook • Peterloo, 1832 Act, Chartism, Abolition, Tolpuddle & New Unionism',
    coverImg: '/images/aqa_power_people/cover_era3_reform.jpg',
    atlasSvg: '/images/aqa_power_people/atlas/aqa_power_people_era_3_reform.svg',
    coverCaption: 'Contemporary print of the Peterloo Massacre (16 August 1819), showing yeomanry charging Mary Fildes and Henry Hunt’s platform.',
    coverArchive: 'Manchester Libraries / PD',
    lessonIndices: [8, 9, 10, 11],
    overviewP1:
      'Industrialisation packed millions into unrepresented factory cities like Manchester and Birmingham while landed nobles guarded rotten boroughs like Old Sarum. When 60,000 families rallied for bread and votes at Peterloo in 1819, cavalry charges left eighteen dead and sparked fierce demands for parliamentary reform.',
    overviewP2:
      'Between 1807 and 1900, organised extra-parliamentary campaigns reshaped Britain: middle-class men won seats in 1832, Chartists fought for the Six Points, Olaudah Equiano, Mary Prince, and sugar boycotts destroyed slavery, and Sarah Chapman, Annie Besant, and Ben Tillett built mass New Unionism.',
    milestones: [
      ['16 Aug 1819', 'Peterloo Massacre kills 18 at Manchester; Tories pass repressive Six Acts'],
      ['Jun 1832', 'Great Reform Act scraps 56 rotten boroughs; bars workers & women'],
      ['1833', 'Factory Act restricts child mill hours; Slavery Abolition Act passes'],
      ['Mar 1834', 'Six Tolpuddle farmworkers transported; 800k petitions win 1836 pardon'],
      ['May 1838', 'William Lovett drafts People’s Charter; Newport Rising fails in Nov 1839'],
      ['1842–1847', 'Shaftesbury’s Mines & Ten Hours Acts; Anti-Corn Law repeal (1846)'],
      ['10 Apr 1848', 'Chartist Kennington rally meets 85,000 special constables'],
      ['1871–1875', 'ASE craft dues win Trade Union Act legal rights & peaceful picketing'],
      ['Jul 1888', 'Sarah Chapman & Annie Besant win Bryant & May Matchgirls’ strike'],
      ['Aug 1889', 'Ben Tillett leads East London dockers to win the sixpenny Dockers’ Tanner'],
    ],
    factorNotes: [
      ['Communication', 'Cobbett’s 2d Register, O’Connor’s Northern Star, Equiano/Prince narratives, Penny Post, and Besant’s press led campaigns.'],
      ['The Economy', '1815 Corn Law bread prices, 1834 workhouses, Tolpuddle 7-shilling pay, and "phossy jaw" fuelled protest.'],
      ['Government', 'Repressive Six Acts and 85,000 constables blocked revolt, while Disraeli’s 1867 & Gladstone’s 1872 acts enacted Chartist points.'],
      ['Individuals', 'Henry Hunt, Mary Fildes, William Cuffay, Elizabeth Heyrick, George Loveless, and Sarah Chapman widened agency.'],
    ],
  },
  {
    partNum: 4,
    slug: 'part4',
    period: 'c1900–Present',
    title: 'Equality and Rights',
    subtitle: 'Part 4 Textbook • Suffragettes, General Strike, Equal Pay, Windrush & Brixton 1981',
    coverImg: '/images/aqa_power_people/cover_era4_equality.jpg',
    atlasSvg: '/images/aqa_power_people/atlas/aqa_power_people_era_4_equality.svg',
    coverCaption: 'London Suffragette Coronation Procession carrying banners of prison sacrifice (1911).',
    coverArchive: 'LSE Library / PD',
    lessonIndices: [12, 13, 14, 15],
    overviewP1:
      'In the twentieth century, the struggle over power shifted from medieval kings to universal citizenship, fair workplaces, and equal human dignity. Peaceful NUWSS suffragists alongside militant WSPU suffragettes and one million First World War munitions women finally shattered the male voting monopoly in 1918 and 1928.',
    overviewP2:
      'Yet political voting left workplace pay and racial equality unfinished: Britain weathered the 1926 General Strike and 1984 Miners’ Strike, 187 Ford Dagenham women spurred the 1970 Equal Pay Act, and Commonwealth Windrush pioneers, Bristol Bus Boycott protesters, and the 1981 Scarman Inquiry reshaped modern civil rights.',
    milestones: [
      ['1897 & 1903', 'Fawcett unites peaceful NUWSS; Pankhursts launch militant WSPU'],
      ['1913', 'Cat and Mouse Act backlash & Emily Davison’s Derby sacrifice'],
      ['1918 & 1928', 'WWI "Canary Girls" & voter updates win 30+ vote, then equal 21+ vote'],
      ['4–12 May 1926', '1.7m strikers join General Strike; OMS & 1927 Act break union solidarity'],
      ['22 Jun 1948', 'HMT Empire Windrush docks at Tilbury; 1958 Notting Hill & Claudia Jones'],
      ['Apr–Aug 1963', 'Dr Paul Stephenson & Bristol Bus Boycott force 1965 Race Relations Act'],
      ['Jun 1968–1975', 'Rose Boland’s Dagenham strike leads to Barbara Castle’s 1970 Equal Pay Act'],
      ['1971–1978', 'Mangrove Nine acquittal (1971) & Jayaben Desai at Grunwick (1976)'],
      ['Apr–Nov 1981', 'Operation Swamp & Brixton Riots prompt Lord Scarman Report & 1984 PACE'],
      ['1984–2010', 'Thatcher crushes 1984 Miners’ Strike; 1999 Macpherson & 2010 Equality Act'],
    ],
    factorNotes: [
      ['War', 'WWI munitions work and soldier voting rolls unlocked 1918; post-WWII reconstruction invited Commonwealth Windrush nurses.'],
      ['Government', 'Churchill’s Gazette & 1927/1980s union curbs collided with Barbara Castle (1970), Wilson (1965), and 2010 Equality law.'],
      ['Communication', 'WSPU spectacles, BBC newsreels, West Indian Gazette, and television coverage of Dagenham & Brixton shifted conscience.'],
      ['Individuals', 'Sophia Duleep Singh, Hannah Mitchell, Sylvia Pankhurst, Rose Boland, Jayaben Desai, Claudia Jones & Mangrove Nine.'],
    ],
  },
];

function esc(s) {
  return String(s ?? '')
    .replace(/&(?!(?:amp|lt|gt|quot|rsquo|ldquo|rdquo|lsquo|ndash|mdash|bull|#\d+);)/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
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

function cleanPureProse(html) {
  return String(html || '')
    .replace(/<span[^>]*class=["']?para-ref["']?[^>]*>.*?<\/span>/gi, '')
    .replace(/\[\d+\.\d+\]/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

const CSS = `
  <style>
    *, *:before, *:after { box-sizing: border-box; }
    @page { size: A4 portrait; margin: 0; }
    body {
      margin: 0; padding: 0; background: #ffffff; color: #0f172a;
      font-family: 'Lora', Georgia, serif; font-size: 11.4pt; line-height: 1.54;
      -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important;
    }
    .page {
      width: 210mm; height: 297mm; max-height: 297mm;
      overflow: hidden; position: relative;
      page-break-after: always; break-after: page;
      display: flex; flex-direction: column; justify-content: space-between;
      padding: 8mm 10mm 7mm 10mm; background: #ffffff;
    }
    .page.verso { padding: 8mm 11mm 7mm 8mm; }
    .page.recto { padding: 8mm 8mm 7mm 11mm; }
    .page:last-of-type { page-break-after: avoid !important; break-after: avoid !important; }
    .page-body { flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: space-between; }
    .footer {
      border-top: 0.7px solid #cbd5e1; padding-top: 3px; margin-top: 4px;
      display: flex; justify-content: space-between; align-items: center;
      font-family: 'Inter', sans-serif; font-size: 7.7pt; color: #475569; flex-shrink: 0;
    }
    .prose-columns {
      column-count: 2; column-gap: 7.5mm; column-fill: balance;
      text-align: justify; hyphens: auto;
    }
    .narrative-block { break-inside: auto; margin-bottom: 10px; }
    .prose-col {
      font-family: 'Lora', Georgia, serif; font-size: 12.2pt; line-height: 1.56; color: #0f172a;
    }
    .prose-col p { margin: 0 0 7px 0; text-align: justify; hyphens: auto; orphans: 2; widows: 2; }
    .prose-col p:last-child { margin-bottom: 0; }
    .prose-col strong { color: #0f284e; font-weight: 700; }
    .spread-stage-q {
      break-inside: avoid; break-before: avoid;
      background: #f8fafc; border-left: 2.5px solid #0f284e; padding: 3px 6.5px;
      margin: 4.5px 0 0 0; border-radius: 0 3px 3px 0;
      display: flex; align-items: baseline; gap: 5px; line-height: 1.24;
    }
    .spread-stage-q .sq-kicker {
      font-family: 'Inter', sans-serif; font-size: 6.0pt; font-weight: 900;
      letter-spacing: 0.05em; text-transform: uppercase;
      color: #0f284e; background: #dbeafe; padding: 1px 4px; border-radius: 2px; flex-shrink: 0;
    }
    .spread-stage-q .sq-text {
      font-family: 'Inter', sans-serif; font-size: 7.7pt; font-weight: 700;
      color: #0f284e; line-height: 1.24; text-align: left;
    }
    .sec-hdr {
      break-after: avoid; break-inside: avoid;
      font-family: 'Inter', sans-serif; font-size: 8.2pt; font-weight: 900;
      color: #0f284e; text-transform: uppercase; letter-spacing: 0.3px;
      border-left: 3px solid #b91c1c; padding: 1.5px 6px;
      background: #f8fafc; margin: 0 0 4.5px 0; line-height: 1.2; text-align: left;
    }
  </style>
`;

function footer(pageNum, era, label) {
  const even = pageNum % 2 === 0;
  return even
    ? `<div class="footer"><span style="font-weight:900;color:#0f172a;">${pageNum} / ${TOTAL_PAGES}</span><span><em>${esc(label)}</em> &bull; Not endorsed by AQA</span></div>`
    : `<div class="footer"><span><em>${esc(label)}</em> &bull; HistoryStep</span><span style="font-weight:900;color:#0f172a;">${pageNum} / ${TOTAL_PAGES}</span></div>`;
}

function renderCoverPage(era) {
  const b64 = getBase64Image(era.coverImg);
  const tocCards = era.lessonIndices
    .map((li, i) => {
      const l = UNIT_DATA.lessons[li];
      const spStart = 3 + i * 2;
      const cleanT = l.title.replace(/^KT\s*\d+\.\d+:\s*/i, '');
      return `
      <div style="background:#f8fafc;border:1.2px solid #cbd5e1;border-top:3px solid #0f284e;border-radius:4px;padding:7px 9px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:3px;font-family:'Inter',sans-serif;">
          <span style="background:#0f284e;color:#fff;font-size:7.6pt;font-weight:900;padding:1px 6px;border-radius:2px;">${esc(l.prefix)}</span>
          <span style="font-size:7.6pt;font-weight:800;color:#475569;">pp. ${spStart}&ndash;${spStart + 1}</span>
        </div>
        <div style="font-family:'Playfair Display',Georgia,serif;font-size:10.0pt;font-weight:900;color:#0f172a;line-height:1.18;margin-bottom:3px;">${esc(cleanT)}</div>
        <div style="font-family:'Inter',sans-serif;font-size:7.8pt;line-height:1.28;color:#334155;">${esc(l.enquiry)}</div>
      </div>`;
    })
    .join('\n');

  return `
  <div class="page recto" id="page-1" data-department-name="The History Department">
    <div class="page-body">
      <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2.2px solid #0f284e;padding-bottom:4px;font-family:'Inter',sans-serif;">
        <span style="font-size:8.4pt;font-weight:900;letter-spacing:0.6px;text-transform:uppercase;color:#0f284e;">
          <span class="school-brand-target">The History Department</span> &bull; HistoryStep
        </span>
        <span style="background:#b91c1c;color:#ffffff;font-size:7.8pt;font-weight:900;padding:2px 8px;border-radius:3px;">
          AQA GCSE 8145/2A/B &bull; ${esc(era.period)}
        </span>
      </div>

      <div style="text-align:center;margin:6px 0 4px 0;">
        <div style="font-family:'Inter',sans-serif;font-size:8.2pt;font-weight:900;text-transform:uppercase;letter-spacing:1.2px;color:#b91c1c;">
          Britain: Power and the People &bull; Part ${era.partNum} Pure-Narrative Textbook
        </div>
        <h1 style="font-family:'Playfair Display',Georgia,serif;font-size:21.5pt;font-weight:900;color:#0f284e;margin:2px 0;">
          ${esc(era.title)}
        </h1>
        <div style="font-family:'Lora',Georgia,serif;font-style:italic;font-size:9.6pt;color:#475569;">
          ${esc(era.subtitle)}
        </div>
      </div>

      <div style="border:1.5px solid #0f284e;border-radius:5px;overflow:hidden;display:grid;grid-template-columns:86mm 1fr;background:#ffffff;">
        <div style="border-right:1.4px solid #0f284e;background:#f8fafc;display:flex;flex-direction:column;justify-content:space-between;">
          <img src="${b64}" alt="${esc(era.coverCaption)}" style="width:100%;height:76mm;object-fit:contain;background:#0f172a;display:block;">
          <div style="padding:5px 7px;font-family:'Inter',sans-serif;font-size:7.6pt;line-height:1.25;color:#334155;border-top:1px solid #cbd5e1;">
            <em>${esc(era.coverCaption)}</em> <strong>(${esc(era.coverArchive)})</strong>
          </div>
        </div>
        <div style="padding:12px 14px;display:flex;flex-direction:column;justify-content:center;gap:8px;">
          <div style="font-family:'Inter',sans-serif;font-size:7.8pt;font-weight:900;text-transform:uppercase;letter-spacing:0.6px;color:#b91c1c;">
            Historical Overview &bull; ${esc(era.period)}
          </div>
          <p style="margin:0;font-size:9.6pt;line-height:1.46;color:#1e293b;">${esc(era.overviewP1)}</p>
          <p style="margin:0;font-size:9.6pt;line-height:1.46;color:#1e293b;">${esc(era.overviewP2)}</p>
        </div>
      </div>

      <div style="margin-top:6px;">
        <div style="font-family:'Inter',sans-serif;font-size:7.8pt;font-weight:900;text-transform:uppercase;color:#0f284e;letter-spacing:0.5px;margin-bottom:4px;">
          Classroom Enquiries Included in Part ${era.partNum} (4 Double-Page Pure-Narrative Spreads)
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;">
          ${tocCards}
        </div>
      </div>
    </div>
    ${footer(1, era, `Britain: Power and the People • Part ${era.partNum} Classroom Textbook`)}
  </div>`;
}

function renderPage2SpineAndMap(era) {
  const atlasB64 = getBase64Image(era.atlasSvg);
  const milestoneHtml = era.milestones
    .map(
      ([yr, desc], i) => `
      <div style="display:flex;align-items:flex-start;gap:7px;padding:2.5px 0;${i < era.milestones.length - 1 ? 'border-bottom:0.6px dotted #cbd5e1;' : ''}">
        <span style="min-width:19mm;font-family:'Inter',sans-serif;font-size:7.4pt;font-weight:900;background:#0f284e;color:#fff;padding:1px 5px;border-radius:2px;text-align:center;flex-shrink:0;">${esc(yr)}</span>
        <span style="font-family:'Inter',sans-serif;font-size:8.0pt;line-height:1.28;color:#0f172a;font-weight:600;">${esc(desc)}</span>
      </div>`,
    )
    .join('\n');

  const factorHtml = era.factorNotes
    .map(
      ([fac, txt]) => `
      <div style="background:#f8fafc;border:1px solid #cbd5e1;border-left:3px solid #0f284e;border-radius:3px;padding:4px 7px;font-family:'Inter',sans-serif;">
        <div style="font-size:7.4pt;font-weight:900;text-transform:uppercase;color:#0f284e;">${esc(fac)}</div>
        <div style="font-size:7.4pt;line-height:1.25;color:#334155;">${esc(txt)}</div>
      </div>`,
    )
    .join('\n');

  return `
  <div class="page verso" id="page-2">
    <div class="page-body">
      <div style="border-bottom:2px solid #0f284e;padding-bottom:4px;display:flex;justify-content:space-between;align-items:baseline;">
        <h2 style="font-family:'Playfair Display',Georgia,serif;font-size:15pt;font-weight:900;color:#0f284e;margin:0;">
          Part ${era.partNum}: Geographical Atlas &amp; Chronological Spine (${esc(era.period)})
        </h2>
        <span style="font-family:'Inter',sans-serif;font-size:7.4pt;font-weight:800;color:#b91c1c;">INSIDE FRONT DIRECTORY</span>
      </div>

      <div style="border:1.3px solid #0f284e;border-radius:4px;overflow:hidden;background:#ffffff;">
        <div style="background:#0f284e;color:#fff;padding:2.5px 8px;font-family:'Inter',sans-serif;font-size:7.2pt;font-weight:900;text-transform:uppercase;">
          Part ${era.partNum} Historical Atlas &bull; Key Sites of Protest, Parliament &amp; Law
        </div>
        <img src="${atlasB64}" alt="Part ${era.partNum} Atlas" style="width:100%;height:78mm;object-fit:contain;background:#fff;display:block;padding:3px;">
      </div>

      <div style="border:1.2px solid #cbd5e1;border-radius:4px;padding:6px 9px;background:#ffffff;">
        <div style="font-family:'Inter',sans-serif;font-size:7.5pt;font-weight:900;text-transform:uppercase;color:#b91c1c;margin-bottom:3px;">
          Ten Defining Turning Points of Part ${era.partNum}
        </div>
        ${milestoneHtml}
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;">
        ${factorHtml}
      </div>
    </div>
    ${footer(2, era, `Part ${era.partNum} Spatial Atlas & Milestone Spine • Pure Narrative Companion`)}
  </div>`;
}

function renderLessonSpread(era, lessonIdx, spreadIdx) {
  const lesson = UNIT_DATA.lessons[lessonIdx];
  const versoPage = 3 + spreadIdx * 2;
  const rectoPage = versoPage + 1;
  const cleanTitle = lesson.title.replace(/^KT\s*\d+\.\d+:\s*/i, '');
  const blocks = lesson.narrative_blocks || [];

  const wbStages = Array.isArray(lesson.workbook_stages) ? lesson.workbook_stages : [];
  const cdStages = Array.isArray(lesson.causal_domino_spine?.stages) ? lesson.causal_domino_spine.stages : [];
  const getStageQ = (idx, b) => {
    const raw = (wbStages[idx] && wbStages[idx].question) || (cdStages[idx] && cdStages[idx].question) || b?.question || '';
    return String(raw).replace(/^["'“\s]+|["'”\s]+$/g, '').trim();
  };

  const renderSection = (b, bIdx) => {
    const q = getStageQ(bIdx, b);
    const qHtml = q ? `<div class="spread-stage-q spread-stage-q-bottom"><span class="sq-kicker">Check</span><span class="sq-text">${esc(q)}</span></div>` : '';
    return `
    <section class="narrative-block">
      <div class="sec-hdr">[${lesson.part_number || era.partNum}.${bIdx + 1}] ${esc(b.date)} &mdash; ${esc(b.title)}</div>
      <div class="prose-col">${cleanPureProse(b.text)}</div>
      ${qHtml}
    </section>`;
  };

  const versoHtml = `
  <div class="page recto spread-lesson-page" id="page-${versoPage}">
    <div class="page-body" style="justify-content:flex-start;gap:7px;">
      <div style="border-bottom:2px solid #0f284e;padding-bottom:5px;flex-shrink:0;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:2px;">
          <span style="background:#0f284e;color:#fff;font-family:'Inter',sans-serif;font-size:7.1pt;font-weight:900;padding:1.5px 6px;border-radius:2px;">${esc(lesson.prefix)} &bull; KEY ENQUIRY QUESTION</span>
          <span style="font-family:'Inter',sans-serif;font-size:7.6pt;font-weight:800;color:#475569;">${esc(cleanTitle)}</span>
        </div>
        <h2 style="font-family:'Playfair Display',Georgia,serif;font-size:13.0pt;font-weight:900;color:#0f284e;margin:0;line-height:1.16;">${esc(lesson.enquiry)}</h2>
      </div>

      <div class="prose-columns">
        ${renderSection(blocks[0], 0)}
        ${renderSection(blocks[1], 1)}
      </div>
    </div>
    ${footer(versoPage, era, `${lesson.prefix} Pure Narrative • Read carefully alongside your Workbook`)}
  </div>`;

  const rectoHtml = `
  <div class="page verso spread-lesson-page" id="page-${rectoPage}">
    <div class="page-body" style="justify-content:flex-start;gap:7px;">
      <div style="border-bottom:2px solid #b91c1c;padding-bottom:4px;display:flex;justify-content:space-between;align-items:baseline;flex-shrink:0;">
        <span style="background:#b91c1c;color:#fff;font-family:'Inter',sans-serif;font-size:6.9pt;font-weight:900;padding:1.5px 6px;border-radius:2px;">DECISIVE HISTORICAL MECHANISM &bull; ${esc(lesson.prefix)}</span>
        <span style="font-family:'Inter',sans-serif;font-size:7.6pt;font-weight:800;color:#0f284e;">${esc(cleanTitle)} (Continued)</span>
      </div>

      <div class="prose-columns">
        ${renderSection(blocks[2], 2)}
        ${renderSection(blocks[3], 3)}
        ${renderSection(blocks[4], 4)}
      </div>
    </div>
    ${footer(rectoPage, era, `${lesson.prefix} Pure Narrative Complete`)}
  </div>`;

  return versoHtml + rectoHtml;
}

function renderPage11Synthesis(era) {
  const rows = era.lessonIndices
    .map((li) => {
      const l = UNIT_DATA.lessons[li];
      const st = l.workbook_stages || [];
      return `
      <div style="border:1.2px solid #cbd5e1;border-left:4px solid #0f284e;border-radius:4px;padding:7px 10px;background:#ffffff;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:3px;font-family:'Inter',sans-serif;">
          <span style="font-size:8.6pt;font-weight:900;color:#0f284e;">${esc(l.prefix)}: ${esc(l.title)}</span>
          <span style="font-size:7.2pt;font-weight:800;color:#b91c1c;">5 Causal Steps</span>
        </div>
        <div style="font-family:'Lora',Georgia,serif;font-size:9.3pt;line-height:1.42;color:#1e293b;margin-bottom:3px;">
          ${st.map((s, idx) => `<strong>${idx + 1}. ${esc(s.title)} (${esc(s.date)}):</strong> ${esc(s.desc)}`).join(' ')}
        </div>
      </div>`;
    })
    .join('\n');

  return `
  <div class="page recto" id="page-11">
    <div class="page-body" style="justify-content:flex-start;gap:7px;">
      <div style="border-bottom:2px solid #0f284e;padding-bottom:4px;">
        <span style="font-family:'Inter',sans-serif;font-size:7.2pt;font-weight:900;text-transform:uppercase;color:#b91c1c;">Part ${era.partNum} Thematic Synthesis &bull; ${esc(era.period)}</span>
        <h2 style="font-family:'Playfair Display',Georgia,serif;font-size:15.5pt;font-weight:900;color:#0f284e;margin:2px 0 0 0;">
          How Events Challenged &amp; Reshaped Authority Across Part ${era.partNum}
        </h2>
      </div>
      ${rows}
      <div style="border:1.4px solid #0f284e;background:#f8fafc;border-radius:4px;padding:8px 11px;font-family:'Inter',sans-serif;font-size:8.2pt;line-height:1.38;margin-top:auto;">
        <strong>Paper 2A Thematic Transfer Note:</strong> Every stage across ${esc(era.period)} demonstrates how immediate economic pressures and religious or ideological convictions collided with crown, parliamentary, or industrial authority—yielding short-term setbacks that shaped long-term British rights.
      </div>
    </div>
    ${footer(11, era, `Part ${era.partNum} Pure Narrative Synthesis`)}
  </div>`;
}

function renderPage12RetrievalQuiz(era) {
  const blocks = era.lessonIndices
    .map((li, i) => {
      const l = UNIT_DATA.lessons[li];
      const spStart = 3 + i * 2;
      const shortT = l.title.replace(/^KT\s*\d+\.\d+:\s*/i, '').replace(/\s*\([^)]+\)$/, '');
      const qs = (l.quiz || []).filter((_, qi) => [0, 3, 7, 11, 15, 19].includes(qi)).slice(0, 6);
      return `
      <div style="border:1.3px solid #cbd5e1;border-top:3px solid #0f284e;border-radius:4px;padding:7px 9px;background:#ffffff;display:flex;flex-direction:column;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:6px;border-bottom:1px solid #e2e8f0;padding-bottom:3px;margin-bottom:5px;font-family:'Inter',sans-serif;">
          <span style="font-size:8.1pt;font-weight:900;color:#0f284e;line-height:1.18;">${esc(l.prefix)}: ${esc(shortT)}</span>
          <span style="font-size:7.6pt;font-weight:800;color:#b91c1c;white-space:nowrap;">pp. ${spStart}&ndash;${spStart + 1}</span>
        </div>
        <ol style="margin:0;padding-left:15px;font-family:'Inter',sans-serif;font-size:8.4pt;line-height:1.42;color:#1e293b;">
          ${qs.map((q) => `<li style="margin-bottom:5px;">${esc(q.question)}</li>`).join('')}
        </ol>
      </div>`;
    })
    .join('\n');

  return `
  <div class="page verso" id="page-12">
    <div class="page-body">
      <div style="border-bottom:2px solid #0f284e;padding-bottom:4px;display:flex;justify-content:space-between;align-items:baseline;">
        <div>
          <span style="font-family:'Inter',sans-serif;font-size:7.8pt;font-weight:900;text-transform:uppercase;color:#b91c1c;">Knowledge Retrieval Check &bull; 24 Core Recall Questions</span>
          <h2 style="font-family:'Playfair Display',Georgia,serif;font-size:15pt;font-weight:900;color:#0f284e;margin:1px 0 0 0;">Part ${era.partNum} Master Retrieval Quiz (${esc(era.period)})</h2>
        </div>
        <span style="font-family:'Inter',sans-serif;font-size:7.8pt;font-weight:800;color:#0f284e;">Partner Quiz / Solo Practice</span>
      </div>

      <div style="background:#f8fafc;border:1.2px solid #0f284e;border-radius:4px;padding:6px 10px;font-family:'Inter',sans-serif;font-size:8.2pt;color:#1e293b;">
        <strong>How to Use:</strong> Test yourself in pairs or write concise answers on mini-whiteboards without looking back, then verify every date and name against the cited double-page spread inside this textbook. (Zero answers printed below.)
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;flex:1;min-height:0;align-content:start;">
        ${blocks}
      </div>
    </div>
    ${footer(12, era, `Britain: Power and the People • Part ${era.partNum} Complete (${era.period})`)}
  </div>`;
}

function buildTextbookHtml(era) {
  const spreads = era.lessonIndices.map((li, i) => renderLessonSpread(era, li, i)).join('\n');
  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="UTF-8">
  <title>Britain: Power and the People — Part ${era.partNum}: ${esc(era.title)} | Classroom Textbook</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&family=Lora:ital,wght@0,500;0,600;0,700;1,400&family=Playfair+Display:ital,wght@0,700;0,900;1,700&display=swap" rel="stylesheet">
  ${CSS}
</head>
<body>
  ${renderCoverPage(era)}
  ${renderPage2SpineAndMap(era)}
  ${spreads}
  ${renderPage11Synthesis(era)}
  ${renderPage12RetrievalQuiz(era)}
</body>
</html>`;
}

async function main() {
  console.log('======================================================================');
  console.log('📖 COMPILING 4 x 12-PAGE PURE-NARRATIVE ERA TEXTBOOKS (AQA 8145/2A/B)');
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
    for (const era of ERA_TEXTBOOKS) {
      const html = buildTextbookHtml(era);
      const htmlName = `textbook_${era.slug}.html`;
      const pubHtml = path.join(pubDir, htmlName);
      const srcHtml = path.join(srcDir, htmlName);
      fs.writeFileSync(pubHtml, html, 'utf8');
      fs.writeFileSync(srcHtml, html, 'utf8');

      const page = await browser.newPage();
      await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 2 });
      await page.emulateMediaType('print');
      await page.goto(pathToFileURL(pubHtml).href, { waitUntil: 'networkidle0' });
      await page.evaluateHandle('document.fonts.ready');

      // Bidirectionally calibrate each two-column pure-narrative spread so it fills cleanly down to the footer with 0px overflow
      await page.evaluate(() => {
        const measureBottom = (root) => {
          let maxB = 0;
          root.querySelectorAll('p, .sec-hdr, .spread-stage-q').forEach((el) => {
            for (const r of el.getClientRects()) {
              if (r.width > 0 && r.height > 0 && r.bottom > maxB) maxB = r.bottom;
            }
          });
          return maxB || root.getBoundingClientRect().bottom;
        };
        document.querySelectorAll('.spread-lesson-page').forEach((pg) => {
          const body = pg.querySelector('.page-body');
          const prose = pg.querySelector('.prose-columns');
          const footerEl = pg.querySelector('.footer');
          const cols = Array.from(pg.querySelectorAll('.prose-col'));
          const paras = Array.from(pg.querySelectorAll('.prose-col p'));
          const blocks = Array.from(pg.querySelectorAll('.narrative-block'));
          const hdrs = Array.from(pg.querySelectorAll('.sec-hdr'));
          const qTexts = Array.from(pg.querySelectorAll('.spread-stage-q .sq-text'));
          if (!body || !prose || !footerEl || !cols.length) return;

          const footerTop = footerEl.getBoundingClientRect().top;
          const apply = (st) => {
            cols.forEach((c) => { c.style.fontSize = st.fs.toFixed(2) + 'pt'; c.style.lineHeight = st.lh.toFixed(2); });
            paras.forEach((p) => { p.style.marginBottom = p.nextElementSibling ? st.pMb.toFixed(1) + 'px' : '0px'; });
            blocks.forEach((b, idx) => { b.style.marginBottom = idx < blocks.length - 1 ? st.bMb.toFixed(1) + 'px' : '0px'; });
            hdrs.forEach((h) => { h.style.marginBottom = st.hMb.toFixed(1) + 'px'; });
            qTexts.forEach((qt) => { qt.style.fontSize = st.qFs.toFixed(2) + 'pt'; });
            prose.style.columnGap = st.colGap.toFixed(2) + 'mm';
            prose.style.paddingLeft = st.padX ? st.padX.toFixed(2) + 'mm' : '';
            prose.style.paddingRight = st.padX ? st.padX.toFixed(2) + 'mm' : '';
            prose.style.paddingTop = st.padTop ? st.padTop.toFixed(1) + 'px' : '';
          };
          const getGap = () => footerTop - Math.max(measureBottom(prose), prose.getBoundingClientRect().bottom);
          const fits = () => pg.scrollHeight <= pg.clientHeight + 0.5 && prose.scrollWidth <= prose.clientWidth + 2 && getGap() >= 10;

          let best = null;
          for (let fs = 11.2; fs <= 14.8 + 0.001; fs += 0.05) {
            const t = (fs - 11.2) / 3.6;
            const st = { fs, lh: 1.50 + t * 0.28, pMb: 5.5 + t * 9.5, bMb: 9.0 + t * 14.0, hMb: 3.5 + t * 3.5, qFs: 7.4 + t * 1.1, colGap: 7.5, padX: 0, padTop: 0 };
            apply(st);
            if (fits()) best = st;
            else break;
          }
          if (!best) {
            for (let fs = 11.1; fs >= 9.6 - 0.001; fs -= 0.1) {
              const t = Math.max(0, (fs - 9.6) / 1.5);
              const st = { fs, lh: 1.32 + t * 0.18, pMb: 2.5 + t * 2.5, bMb: 4.5 + t * 3.5, hMb: 2.0 + t * 1.5, qFs: 7.0 + t * 0.4, colGap: 7.0, padX: 0, padTop: 0 };
              apply(st);
              if (fits()) { best = st; break; }
            }
          }
          if (best) {
            apply(best);
            for (let s = 0; s < 32 && getGap() > 28; s++) {
              const nxt = { ...best, lh: Math.min(2.02, best.lh + 0.02), pMb: Math.min(24, best.pMb + 0.5), bMb: Math.min(38, best.bMb + 0.8), padX: Math.min(12, best.padX + 0.35), colGap: Math.min(13, best.colGap + 0.2), padTop: Math.min(28, best.padTop + 0.7) };
              apply(nxt);
              if (fits()) best = nxt;
              else {
                const vOnly = { ...best, padTop: Math.min(36, best.padTop + 1.5), bMb: Math.min(44, best.bMb + 1.5) };
                apply(vOnly);
                if (fits()) best = vOnly;
                else { apply(best); break; }
              }
            }
            apply(best);
          }
        });
      });

      const over = await page.evaluate(() =>
        Array.from(document.querySelectorAll('.page')).map((p, i) => ({
          page: i + 1,
          vOver: Math.max(0, Math.round(p.scrollHeight - p.clientHeight)),
        })),
      );
      const bad = over.filter((x) => x.vOver > 0);
      if (bad.length > 0) {
        throw new Error(`Overflow in textbook_${era.slug}: ${JSON.stringify(bad)}`);
      }

      // Bake calibrated inline typography into published HTML for 1:1 Flipbook parity
      const bakedHtml = await page.evaluate(() => '<!DOCTYPE html>\n' + document.documentElement.outerHTML);
      if (!bakedHtml.includes('file:///')) {
        fs.writeFileSync(pubHtml, bakedHtml, 'utf8');
        fs.writeFileSync(srcHtml, bakedHtml, 'utf8');
      }

      const pdfPath = path.join(pdfDir, `${UNIT_ID}_textbook_${era.slug}.pdf`);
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
        throw new Error(`Skia page count error on ${era.slug} textbook: expected ${TOTAL_PAGES}, got ${parsed.numpages}`);
      }
      const mb = (fs.statSync(pdfPath).size / (1024 * 1024)).toFixed(2);
      console.log(`✅ Verified Era Textbook [${era.slug}]: ${parsed.numpages}/${TOTAL_PAGES}p, 0px overflow (${mb} MB)`);
    }
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
