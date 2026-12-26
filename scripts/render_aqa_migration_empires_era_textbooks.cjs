/**
 * scripts/render_aqa_migration_empires_era_textbooks.cjs
 *
 * Compiles 4 x 12-Page Pure-Narrative Era Textbooks for AQA GCSE 8145/2A/C:
 * Britain: Migration, empires and the people: c790 to the present day
 *   - Part 1 (KT1): Conquered and conquerors, c790–c1500 (`textbook_part1`)
 *   - Part 2 (KT2): Looking west, c1500–c1800 (`textbook_part2`)
 *   - Part 3 (KT3): Expansion and empire, c1800–c1900 (`textbook_part3`)
 *   - Part 4 (KT4): Britain in the 20th century, c1900–Present (`textbook_part4`)
 */

const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');

const ROOT = path.resolve(__dirname, '..');
const UNIT_ID = 'aqa_migration_empires';
const UNIT_DATA = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', `${UNIT_ID}.json`), 'utf8'));
const TOTAL_PAGES = 12;

const SCRATCH_PREVIEWS =
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\b0629015-9acc-43a7-978b-c986bed10c65\\scratch\\app_previews';

const ERA_TEXTBOOKS = [
  {
    partNum: 1,
    slug: 'part1',
    period: 'c790–c1500',
    title: 'Conquered and Conquerors',
    subtitle: 'Part 1 Textbook • Vikings & Danelaw, Cnut & Emma, 1066, Ireland & Hundred Years’ War',
    coverImg: '/images/aqa_migration_empires/l01_banner_viking_longship.jpg',
    atlasSvg: '/images/aqa_migration_empires/atlas/era1_conquered_conquerors.svg',
    coverCaption: 'Reconstructed clinker-built Viking longship built to cross the North Sea and shallow English rivers.',
    coverArchive: 'Public Domain',
    lessonIndices: [0, 1, 2, 3],
    overviewP1:
      'From 793, Scandinavian longships raided English monasteries before scarce Nordic farmland drove the Great Heathen Army of 865 to conquer eastern England. Alfred of Wessex survived at Athelney, won at Edington (878), and raised fortified burhs while Jorvik grew into a lively North Sea trading city.',
    overviewP2:
      'Later, King Cnut and Queen Emma of Normandy linked England into a Scandinavian North Sea Empire before William of Normandy’s 1066 victory and 1086 Domesday Book tied Britain to France—forcing English monarchs through Ireland (1169), Magna Carta (1215), and the Hundred Years’ War until 1453 birthed a distinct English identity.',
    milestones: [
      ['Jun 793', 'Viking longships strike Lindisfarne Priory in Northumbria'],
      ['865–878', 'Great Heathen Army lands; Alfred defeats Guthrum at Edington'],
      ['c886–954', 'Watling Street Danelaw boundary set; York joins Wessex by 954'],
      ['1016–1035', 'King Cnut & Emma of Normandy build the North Sea Empire'],
      ['Oct 1066', 'Hastings ends Anglo-Saxon rule; 200 Norman barons seize land'],
      ['1086', 'William’s Domesday Book surveys manors; Rouen Jews settle London'],
      ['1154–1171', 'Henry II’s Angevin Empire forms; Strongbow & Crown enter Ireland'],
      ['1204–1215', 'King John loses Normandy at Bouvines (1214); seals Magna Carta'],
      ['1337–1420', 'Edward III opens Hundred Years’ War; Henry V wins Agincourt'],
      ['1429–1453', 'Joan of Arc & royal cannons push England back to Calais by 1453'],
    ],
    factorNotes: [
      ['War', 'Edington (878), Hastings (1066), Bouvines (1214), and Castillon (1453) repeatedly pivoted England between Scandinavia, France, and island nationhood.'],
      ['Economic Resources', 'Nordic soil shortages, Jorvik trade, Rouen financiers, Gascon wine, and Flemish weavers finishing English cloth reshaped towns.'],
      ['Government', 'Alfred’s burhs, William’s Domesday Book, Magna Carta (1215), and the 1362 Statute of Pleading hardened island law and identity.'],
      ['Individuals', 'King Alfred, Emma of Normandy, Henry II, Aoife MacMurrough, King John, Henry V, Joan of Arc, and Geoffrey Chaucer.'],
    ],
  },
  {
    partNum: 2,
    slug: 'part2',
    period: 'c1500–c1800',
    title: 'Looking West',
    subtitle: 'Part 2 Textbook • Sugar & Slavery, North America, US Independence, Huguenots & Clearances',
    coverImg: '/images/aqa_migration_empires/l06_banner_mayflower_plymouth_harbor.jpg',
    atlasSvg: '/images/aqa_migration_empires/atlas/era2_looking_west.svg',
    coverCaption: 'The Mayflower arriving in Plymouth Harbor (1620), carrying Pilgrim Fathers toward New England.',
    coverArchive: 'Public Domain',
    lessonIndices: [4, 5, 6, 7],
    overviewP1:
      'Shut out of Spanish silver, Tudor privateers like Francis Drake and slaver John Hawkins turned toward Atlantic plunder and human trafficking after 1562. Sugar settlements in Barbados (1627) and Jamaica (1655) chained millions across the Middle Passage while transforming Liverpool docks, banks, and British sugar diets.',
    overviewP2:
      'Farther north, Virginia tobacco and the 1620 Pilgrim Fathers built colonies shaped by Powhatan diplomacy, indentured servants, and deadly conflict until the 1775–83 War of Independence severed America—shifting imperial rule toward India and Botany Bay even as Huguenot refugees, Ulster plantations, and Highland Clearances transformed Britain.',
    milestones: [
      ['1562–1585', 'John Hawkins launches English slave trade; Raleigh funds Roanoke'],
      ['1607–1614', 'Jamestown founded; Chief Powhatan’s maize & Rolfe’s tobacco'],
      ['1609–1620', 'Ulster Plantations built in Ireland; Mayflower reaches Plymouth'],
      ['1627–1672', 'Barbados sugar boom; Jamaica seized (1655); Royal African Company'],
      ['1685–1694', '50,000 Huguenots enrich Spitalfields silk & Bank of England'],
      ['1739–1746', 'Queen Nanny wins Maroon treaties; Culloden breaks Highland clans'],
      ['1763–1776', 'Stamp Act, Boston Tea Party & Paine’s Common Sense spark revolt'],
      ['1777–1783', 'Saratoga draws France; Yorktown & Treaty of Paris free USA'],
      ['1783–1815', '80,000 Loyalists & 3,000 Black Loyalists reach Nova Scotia'],
      ['1760s–1850', 'Highland Clearances replace crofters with Cheviot sheep flocks'],
    ],
    factorNotes: [
      ['Economic Resources', 'Barbados cane sugar, Virginian sweet tobacco, London coffee-house tea, and Yorkshire wool rents moved millions across oceans.'],
      ['Religion', 'Puritan flight aboard the Mayflower, Louis XIV ending the Edict of Nantes (1685), and James I’s 1609 Ulster Plantations shaped communities.'],
      ['War & Ideas', 'Queen Nanny’s resistance, Thomas Paine’s Common Sense, French naval blockades at Yorktown, and Equiano’s abolition voice rewrote freedom.'],
      ['Individuals', 'John Hawkins, Chief Powhatan, Matoaka, Queen Nanny, Olaudah Equiano, Anna Maria Garthwaite, Thomas Paine, and Donald MacLeod.'],
    ],
  },
  {
    partNum: 3,
    slug: 'part3',
    period: 'c1800–c1900',
    title: 'Expansion and Empire',
    subtitle: 'Part 3 Textbook • East India Company, 1857 Rebellion, Scramble for Africa & Victorian Migration',
    coverImg: '/images/aqa_migration_empires/l10_banner_relief_of_lucknow_1857.jpg',
    atlasSvg: '/images/aqa_migration_empires/atlas/era3_expansion_empire.svg',
    coverCaption: 'Relief of Lucknow during the 1857 Indian Rebellion, which ended East India Company rule.',
    coverArchive: 'Public Domain',
    lessonIndices: [8, 9, 10, 11],
    overviewP1:
      'Blocked in America after 1783, Britain turned east. Robert Clive won Plassey (1757) and Bengal’s Diwani taxes (1765) before Westminster tightened oversight via Pitt’s 1784 India Act and Lancashire cotton ruined Bengal muslin weavers—fuelling the explosive 1857 Indian Rebellion and direct Queen Victoria Raj rule in 1858.',
    overviewP2:
      'Opening Egypt’s Suez Canal (1869) pulled Britain into the 1884 Berlin Scramble for Africa, Maxim-gun conquests, Cecil Rhodes’s South African diamond mines, and the bitter 1899–1902 Boer War—while domestic industry, the 1845 Irish Famine, 1881 Russian pogroms, Australian transportation, and the Uganda Railway reshaped migration inside Britain and the Empire.',
    milestones: [
      ['1757–1765', 'Robert Clive wins Plassey & East India Company takes Bengal Diwani'],
      ['1784–1788', 'Pitt’s India Act checks EIC; First Fleet sails convicts to Botany Bay'],
      ['1845–1852', 'Irish Famine drives migrants to Liverpool navvy & mill jobs'],
      ['1857–1858', 'Meerut & Rani Lakshmibai’s uprising leads to 1858 British Raj'],
      ['1867–1882', 'Kimberley diamonds found; Suez opens (1869); Britain takes Egypt'],
      ['1881–1905', 'Russian pogroms swell Whitechapel before 1905 Aliens Act limits entry'],
      ['1884–1885', 'Berlin Conference partitions Africa; Indian National Congress born'],
      ['1890s', '32,000 Punjabi & Gujarati workers lay Britain’s Uganda Railway'],
      ['1898–1902', 'Maxim guns win Omdurman; Boer War camps kill 48,000 civilians'],
      ['1899–1901', 'Social Darwinist ads peak as Emily Hobhouse exposes camp horrors'],
    ],
    factorNotes: [
      ['Economic Resources', 'Bengal tax revenue, Dhaka-to-Lancashire textile shifts, South African diamonds/gold, and Victorian factory navvy wages drove movement.'],
      ['Science & Technology', 'Enfield rifles, 25,000 miles of Indian railways, the Suez Canal, steamships, and Maxim machine guns enabled rapid global domination.'],
      ['Ideas & Propaganda', 'Imperial adverts like Pears’ Soap, Rudyard Kipling, and false Social Darwinism masked exploitation until Hobhouse’s camp report.'],
      ['Individuals', 'Robert Clive, Warren Hastings, Rani Lakshmibai, Dadabhai Naoroji, Cecil Rhodes, Emily Hobhouse, and Israel Zangwill.'],
    ],
  },
  {
    partNum: 4,
    slug: 'part4',
    period: 'c1900–Present',
    title: 'Britain in the 20th Century',
    subtitle: 'Part 4 Textbook • End of Empire, Windrush & Asians, Falklands & Commonwealth, Europe & Brexit',
    coverImg: '/images/aqa_migration_empires/unit_cover_empire_windrush.jpg',
    atlasSvg: '/images/aqa_migration_empires/atlas/era4_britain_20c.svg',
    coverCaption: 'HMT Empire Windrush (1948), symbol of global Commonwealth journeys reshaping modern Britain.',
    coverArchive: 'Public Domain',
    lessonIndices: [12, 13, 14, 15],
    overviewP1:
      'Over a million Indian, African, and Caribbean troops defended Britain in two World Wars, yet 1945 bankruptcy and America’s veto during the 1956 Suez Crisis stripped away global supremacy—speeding Indian Partition (1947), Ghana’s freedom (1957), and Kenya’s independence (1963) under Gandhi, Nkrumah, and Kenyatta.',
    overviewP2:
      'Empire soon came home as 1948 Windrush pioneers, South Asian mill workers, and 28,000 expelled Ugandan Asians rebuilt cities while fighting racism through Claudia Jones’s Carnival, the Bristol Bus Boycott, and Grunwick—alongside the modern Commonwealth, 1982 Falklands War, 1973 EEC entry, post-2004 Eastern European arrivals, and the 2016 Brexit vote.',
    milestones: [
      ['1914–1945', 'Million+ colonial troops fight; WWII debts leave Britain exhausted'],
      ['Aug 1947', 'Gandhi’s protests & Attlee withdrawal split India & Pakistan'],
      ['Jun 1948', 'Nationality Act & Empire Windrush bring 492 pioneers to Tilbury'],
      ['1949–1956', 'London Declaration shapes Commonwealth; 1956 Suez ends lone power'],
      ['1957–1963', 'Nkrumah wins Ghana freedom; Kenyatta leads Kenya; Bristol Boycott'],
      ['1958–1978', 'Claudia Jones launches Carnival; Jayaben Desai leads Grunwick'],
      ['Aug 1972', 'Idi Amin expels 80,000 Asians; 28,000 rebuild Leicester’s Golden Mile'],
      ['Jan 1973', 'Edward Heath takes Britain into EEC; 67% back staying in 1975'],
      ['Apr–Jun 1982', 'Thatcher’s Task Force frees Falklands; Hong Kong returns (1997)'],
      ['1989–2020', 'Cold War ends; 2004 EU migration surges before 2016 Brexit vote'],
    ],
    factorNotes: [
      ['War', 'Two World Wars bankrupted the Treasury, Suez exposed US dependence, 1982 Falklands boosted Tory pride, and global wars drove asylum arrivals.'],
      ['Government Laws', 'From the 1948 Nationality Act and 1962–71 immigration limits to 1965–76 Race Relations Acts, 1973 EEC entry, and 2020 Brexit.'],
      ['Nationalism & Rights', 'Anti-colonial leaders (Gandhi, Nkrumah, Kenyatta) and UK civil rights activists (Jones, Stephenson, Desai) won lasting equality.'],
      ['Economic Change', 'NHS and transport labour gaps, Leicester Asian enterprise, Boston agricultural work, and Brussels trade ties shaped modern life.'],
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
          <span style="background:#0f284e;color:#fff;font-size:7.6pt;font-weight:900;padding:1px 6px;border-radius:2px;">${esc(l.key_topic)}</span>
          <span style="font-size:7.6pt;font-weight:800;color:#475569;">pp. ${spStart}&ndash;${spStart + 1}</span>
        </div>
        <div style="font-family:'Playfair Display',Georgia,serif;font-size:9.6pt;font-weight:900;color:#0f172a;line-height:1.18;margin-bottom:3px;">${esc(cleanT)}</div>
        <div style="font-family:'Inter',sans-serif;font-size:7.6pt;line-height:1.28;color:#334155;">${esc(l.key_enquiry)}</div>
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
          AQA GCSE 8145/2A/C &bull; ${esc(era.period)}
        </span>
      </div>

      <div style="text-align:center;margin:6px 0 4px 0;">
        <div style="font-family:'Inter',sans-serif;font-size:8.2pt;font-weight:900;text-transform:uppercase;letter-spacing:1.2px;color:#b91c1c;">
          Britain: Migration, Empires and the People &bull; Part ${era.partNum} Pure-Narrative Textbook
        </div>
        <h1 style="font-family:'Playfair Display',Georgia,serif;font-size:21.5pt;font-weight:900;color:#0f284e;margin:2px 0;">
          ${esc(era.title)}
        </h1>
        <div style="font-family:'Lora',Georgia,serif;font-style:italic;font-size:9.4pt;color:#475569;">
          ${esc(era.subtitle)}
        </div>
      </div>

      <div style="border:1.5px solid #0f284e;border-radius:5px;overflow:hidden;display:grid;grid-template-columns:86mm 1fr;background:#ffffff;">
        <div style="border-right:1.4px solid #0f284e;background:#f8fafc;display:flex;flex-direction:column;justify-content:space-between;">
          <img src="${b64}" alt="${esc(era.coverCaption)}" style="width:100%;height:76mm;object-fit:contain;background:#0f172a;display:block;">
          <div style="padding:5px 7px;font-family:'Inter',sans-serif;font-size:7.5pt;line-height:1.25;color:#334155;border-top:1px solid #cbd5e1;">
            <em>${esc(era.coverCaption)}</em> <strong>(${esc(era.coverArchive)})</strong>
          </div>
        </div>
        <div style="padding:12px 14px;display:flex;flex-direction:column;justify-content:center;gap:8px;">
          <div style="font-family:'Inter',sans-serif;font-size:7.8pt;font-weight:900;text-transform:uppercase;letter-spacing:0.6px;color:#b91c1c;">
            Historical Overview &bull; ${esc(era.period)}
          </div>
          <p style="margin:0;font-size:9.5pt;line-height:1.45;color:#1e293b;">${esc(era.overviewP1)}</p>
          <p style="margin:0;font-size:9.5pt;line-height:1.45;color:#1e293b;">${esc(era.overviewP2)}</p>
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
    ${footer(1, era, `Britain: Migration, Empires & the People • Part ${era.partNum} Classroom Textbook`)}
  </div>`;
}

function renderPage2SpineAndMap(era) {
  const atlasB64 = getBase64Image(era.atlasSvg);
  const milestoneHtml = era.milestones
    .map(
      ([yr, desc], i) => `
      <div style="display:flex;align-items:flex-start;gap:7px;padding:2.4px 0;${i < era.milestones.length - 1 ? 'border-bottom:0.6px dotted #cbd5e1;' : ''}">
        <span style="min-width:21mm;font-family:'Inter',sans-serif;font-size:7.3pt;font-weight:900;background:#0f284e;color:#fff;padding:1px 5px;border-radius:2px;text-align:center;flex-shrink:0;">${esc(yr)}</span>
        <span style="font-family:'Inter',sans-serif;font-size:7.9pt;line-height:1.26;color:#0f172a;font-weight:600;">${esc(desc)}</span>
      </div>`,
    )
    .join('\n');

  const factorHtml = era.factorNotes
    .map(
      ([fac, txt]) => `
      <div style="background:#f8fafc;border:1px solid #cbd5e1;border-left:3px solid #0f284e;border-radius:3px;padding:4px 7px;font-family:'Inter',sans-serif;">
        <div style="font-size:7.4pt;font-weight:900;text-transform:uppercase;color:#0f284e;">${esc(fac)}</div>
        <div style="font-size:7.3pt;line-height:1.24;color:#334155;">${esc(txt)}</div>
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
          Part ${era.partNum} Historical Atlas &bull; Key Migrations, Empires &amp; Turning Points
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
      <div class="sec-hdr">[${era.partNum}.${bIdx + 1}] ${esc(b.title)}</div>
      <div class="prose-col">${cleanPureProse(b.text)}</div>
      ${qHtml}
    </section>`;
  };

  const versoHtml = `
  <div class="page recto spread-lesson-page" id="page-${versoPage}">
    <div class="page-body" style="justify-content:flex-start;gap:7px;">
      <div style="border-bottom:2px solid #0f284e;padding-bottom:5px;flex-shrink:0;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:2px;">
          <span style="background:#0f284e;color:#fff;font-family:'Inter',sans-serif;font-size:7.1pt;font-weight:900;padding:1.5px 6px;border-radius:2px;">${esc(lesson.key_topic)} &bull; KEY ENQUIRY QUESTION</span>
          <span style="font-family:'Inter',sans-serif;font-size:7.4pt;font-weight:800;color:#475569;">${esc(cleanTitle)}</span>
        </div>
        <h2 style="font-family:'Playfair Display',Georgia,serif;font-size:12.6pt;font-weight:900;color:#0f284e;margin:0;line-height:1.16;">${esc(lesson.key_enquiry)}</h2>
      </div>

      <div class="prose-columns">
        ${renderSection(blocks[0], 0)}
        ${renderSection(blocks[1], 1)}
      </div>
    </div>
    ${footer(versoPage, era, `${lesson.key_topic} Pure Narrative • Read carefully alongside your Workbook`)}
  </div>`;

  const rectoHtml = `
  <div class="page verso spread-lesson-page" id="page-${rectoPage}">
    <div class="page-body" style="justify-content:flex-start;gap:7px;">
      <div style="border-bottom:2px solid #b91c1c;padding-bottom:4px;display:flex;justify-content:space-between;align-items:baseline;flex-shrink:0;">
        <span style="background:#b91c1c;color:#fff;font-family:'Inter',sans-serif;font-size:6.9pt;font-weight:900;padding:1.5px 6px;border-radius:2px;">DECISIVE HISTORICAL MECHANISM &bull; ${esc(lesson.key_topic)}</span>
        <span style="font-family:'Inter',sans-serif;font-size:7.4pt;font-weight:800;color:#0f284e;">${esc(cleanTitle)} (Continued)</span>
      </div>

      <div class="prose-columns">
        ${renderSection(blocks[2], 2)}
        ${renderSection(blocks[3], 3)}
        ${renderSection(blocks[4], 4)}
      </div>
    </div>
    ${footer(rectoPage, era, `${lesson.key_topic} Pure Narrative Complete`)}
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
          <span style="font-size:8.4pt;font-weight:900;color:#0f284e;">${esc(l.key_topic)}: ${esc(l.title)}</span>
          <span style="font-size:7.1pt;font-weight:800;color:#b91c1c;">5 Causal Steps</span>
        </div>
        <div style="font-family:'Lora',Georgia,serif;font-size:9.1pt;line-height:1.40;color:#1e293b;margin-bottom:2px;">
          ${st.map((s, idx) => `<strong>${idx + 1}. ${esc(s.title)}:</strong> ${esc((s.triggers || []).join(', '))}.`).join(' ')}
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
          How Migration, Conquest &amp; Empire Reshaped Britain Across Part ${era.partNum}
        </h2>
      </div>
      ${rows}
      <div style="border:1.4px solid #0f284e;background:#f8fafc;border-radius:4px;padding:8px 11px;font-family:'Inter',sans-serif;font-size:8.1pt;line-height:1.38;margin-top:auto;">
        <strong>Paper 2A Thematic Transfer Note:</strong> Every stage across ${esc(era.period)} shows how economic resources, war, religion, government, technology, ideas, and individuals interacted—driving migration both into and out of Britain while reshaping national identity.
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
      const qs = (l.quiz || []).filter((_, qi) => [0, 4, 8, 12, 16, 19].includes(qi)).slice(0, 6);
      return `
      <div style="border:1.3px solid #cbd5e1;border-top:3px solid #0f284e;border-radius:4px;padding:7px 9px;background:#ffffff;display:flex;flex-direction:column;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:6px;border-bottom:1px solid #e2e8f0;padding-bottom:3px;margin-bottom:5px;font-family:'Inter',sans-serif;">
          <span style="font-size:8.0pt;font-weight:900;color:#0f284e;line-height:1.18;">${esc(l.key_topic)}: ${esc(shortT)}</span>
          <span style="font-size:7.6pt;font-weight:800;color:#b91c1c;white-space:nowrap;">pp. ${spStart}&ndash;${spStart + 1}</span>
        </div>
        <ol style="margin:0;padding-left:15px;font-family:'Inter',sans-serif;font-size:8.3pt;line-height:1.40;color:#1e293b;">
          ${qs.map((q) => `<li style="margin-bottom:4.5px;">${esc(q.q || q.question)}</li>`).join('')}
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

      <div style="background:#f8fafc;border:1.2px solid #0f284e;border-radius:4px;padding:6px 10px;font-family:'Inter',sans-serif;font-size:8.1pt;color:#1e293b;">
        <strong>How to Use:</strong> Test yourself in pairs or write concise answers on mini-whiteboards without looking back, then verify every date and name against the cited double-page spread inside this textbook. (Zero answers printed below.)
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;flex:1;min-height:0;align-content:start;">
        ${blocks}
      </div>
    </div>
    ${footer(12, era, `Britain: Migration, Empires & the People • Part ${era.partNum} Complete (${era.period})`)}
  </div>`;
}

function buildTextbookHtml(era) {
  const spreads = era.lessonIndices.map((li, i) => renderLessonSpread(era, li, i)).join('\n');
  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="UTF-8">
  <title>Britain: Migration, Empires &amp; the People — Part ${era.partNum}: ${esc(era.title)} | Classroom Textbook</title>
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
  console.log('📖 COMPILING 4 x 12-PAGE PURE-NARRATIVE ERA TEXTBOOKS (AQA 8145/2A/C)');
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
