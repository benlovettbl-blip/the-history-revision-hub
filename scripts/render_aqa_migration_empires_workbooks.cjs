/**
 * scripts/render_aqa_migration_empires_workbooks.cjs
 *
 * Compiles 4 x 16-Page Era Pupil Workbooks for AQA GCSE (9–1) History
 * Paper 2 Section A Option AC (8145/2A/C):
 * Britain: Migration, empires and the people: c790 to the present day.
 *
 *   - Part 1 (KT1): Conquered and Conquerors (c790–c1500) -> pupil_workbook_part1
 *   - Part 2 (KT2): Looking West (c1500–c1800)               -> pupil_workbook_part2
 *   - Part 3 (KT3): Expansion and Empire (c1800–c1900)       -> pupil_workbook_part3
 *   - Part 4 (KT4): Britain in the 20th Century (1900–Now)   -> pupil_workbook_part4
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
const UNIT_ID = 'aqa_migration_empires';
const HUB_BASE = 'https://historystep.co.uk';
const TOTAL_PAGES = 16;
const SCRATCH_PREVIEWS =
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\b0629015-9acc-43a7-978b-c986bed10c65\\scratch\\app_previews';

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
    period: 'c790–c1500',
    title: 'Conquered and Conquerors',
    subtitle: 'Part 1 Workbook • Vikings & Danelaw, Cnut & Emma, 1066, Ireland & Hundred Years’ War',
    coverImg: '/images/aqa_migration_empires/l01_banner_viking_longship.jpg',
    atlasSvg: '/images/aqa_migration_empires/atlas/era1_conquered_conquerors.svg',
    coverCaption: 'Reconstructed clinker-built Viking longship crossing shallow English rivers and North Sea lanes.',
    coverArchive: 'Public Domain',
    blurb:
      'Trace how Norse raiders turned coastal strikes into the Danelaw before Alfred saved Wessex, why King Cnut and Emma of Normandy bridged Scandinavian and French crowns, and how 1066, Ireland’s Pale, and losing France forged a proud English identity by 1453.',
    lessonIndices: [0, 1, 2, 3],
    specBullets: [
      { code: '1.1', title: 'Vikings, Danelaw & Alfred (c790–954)', pages: 'pp. 4–5', spec: '793 Lindisfarne, 865 Great Heathen Army, Edington & Jorvik' },
      { code: '1.2', title: 'Cnut, Emma & Norman Kingdom (1002–87)', pages: 'pp. 6–7', spec: 'Danegeld, North Sea Empire, 1066 Hastings & Domesday' },
      { code: '1.3', title: 'Angevin Empire, Ireland & John (1154–1215)', pages: 'pp. 8–9', spec: 'Henry II & Eleanor, Strongbow in Ireland & 1204 Normandy loss' },
      { code: '1.4', title: 'Hundred Years’ War & Identity (1337–1453)', pages: 'pp. 10–11', spec: 'Crécy, Agincourt, Joan of Arc, cloth weavers & 1362 Statute' },
    ],
    anchorDates: [
      { date: '793', event: 'Vikings attack Lindisfarne Priory' },
      { date: '878', event: 'Alfred wins Battle of Edington' },
      { date: '1016', event: 'Cnut & Emma forge North Sea realm' },
      { date: '1066', event: 'William wins Hastings & takes London' },
      { date: '1204', event: 'King John loses Normandy to Philip II' },
      { date: '1453', event: 'War ends; distinct English identity' },
    ],
    keyVoices: [
      'King Alfred, Ohthere of Hålogaland & Jorvik Craft Workers',
      'Queen Emma of Normandy, Orderic Vitalis & Rouen Jewish Financiers',
      'Aoife MacMurrough, Gaelic Annals of Loch Cé & Joan of Arc',
    ],
    factorMatrix: [
      ['War', '865 Great Heathen Army, Hastings (1066), Bouvines (1214), and Crécy/Castillon forced border pivots.'],
      ['Religion', 'Monastic raids, Guthrum’s Christian baptism, papal backing in 1066 & Joan of Arc’s Orléans revival.'],
      ['Government', 'Alfred’s burhs & Watling Street law, 1086 Domesday survey, Magna Carta & 1362 Statute of Pleading.'],
      ['Economic Resources', 'Thin Nordic land hunger, Cuerdale silver trade, Rouen finance, Cotswold wool & Flemish cloth weavers.'],
      ['Science & Tech', 'Clinker-built Viking longships, Norman motte-and-bailey castles, Welsh longbows & 1450s cannons.'],
      ['Ideas', 'Dual English/Danish wergild, colonial claims over Ireland & emergent English-language identity.'],
      ['Role of Individuals', 'Alfred, King Cnut, Emma of Normandy, Henry II, Strongbow & Aoife, King John, Henry V & Chaucer.'],
    ],
    workbookQuip: 'For AQA 8145/2A/C • Part 1 Pupil Workbook (c790–c1500)',
  },
  {
    partNum: 2,
    slug: 'part2',
    period: 'c1500–c1800',
    title: 'Looking West',
    subtitle: 'Part 2 Workbook • Sugar & Slavery, North America, US Independence, Huguenots & Clearances',
    coverImg: '/images/aqa_migration_empires/l06_banner_mayflower_plymouth_harbor.jpg',
    atlasSvg: '/images/aqa_migration_empires/atlas/era2_looking_west.svg',
    coverCaption: 'The Mayflower anchoring near Plymouth Rock in Massachusetts (1620).',
    coverArchive: 'Public Domain',
    blurb:
      'Examine how Tudor privateering and John Hawkins’s slave voyages fuelled sugar empires in Barbados, how tobacco and Puritan faith built colonies shaped by Indigenous diplomacy, and how 1783 US loss coincided with Huguenot arrival, Ulster planting, and Highland Clearances.',
    lessonIndices: [4, 5, 6, 7],
    specBullets: [
      { code: '2.1', title: 'Sugar & the Caribbean (c1562–1750)', pages: 'pp. 4–5', spec: 'Hawkins, Barbados/Jamaica sugar, Middle Passage & Equiano' },
      { code: '2.2', title: 'Colonisation in North America (1585–1676)', pages: 'pp. 6–7', spec: 'Roanoke, Jamestown, Powhatan, commodities & Pilgrims' },
      { code: '2.3', title: 'Loss of American Colonies (1763–1783)', pages: 'pp. 8–9', spec: 'Stamp Act, Paine, Saratoga, Yorktown & Black Loyalists' },
      { code: '2.4', title: 'Huguenots, Ulster & Clearances (c1600–1815)', pages: 'pp. 10–11', spec: '1685 Edict, Spitalfields silk, 1609 Ulster & Cheviot sheep' },
    ],
    anchorDates: [
      { date: '1562', event: 'John Hawkins starts English slaving' },
      { date: '1607', event: 'Jamestown planted in Chesapeake' },
      { date: '1609', event: 'James I launches Ulster Plantations' },
      { date: '1620', event: 'Mayflower Pilgrims reach Plymouth' },
      { date: '1685', event: '50,000 Huguenots reach Britain' },
      { date: '1783', event: 'Treaty of Paris frees Thirteen Colonies' },
    ],
    keyVoices: [
      'Queen Nanny of Jamaica’s Maroons, Mary Prince & Olaudah Equiano',
      'Chief Powhatan, Matoaka (Pocahontas) & Indentured Youth Richard Frethorne',
      'Mohawk Leader Joseph Brant, Huguenot Silk Master Garthwaite & Donald MacLeod',
    ],
    factorMatrix: [
      ['War', 'Spanish silver raids, 1655 Jamaica capture, Powhatan/King Philip’s Wars, Culloden & US Revolution.'],
      ['Religion', '1620 Pilgrim Fathers fleeing Church rules, 1609 Protestant Ulster & 1685 Huguenot flight from Louis XIV.'],
      ['Government', 'Royal African Company (1672), Stamp Act taxes, Dunmore’s Proclamation & 1784 imperial turn east.'],
      ['Economic Resources', 'Barbados sugar, Liverpool/Lloyd’s finance, Virginia tobacco, Spitalfields silk & Cheviot wool rents.'],
      ['Science & Tech', 'Ocean navigation, copper-sheathed ship hulls, cane boiling mills & colonial printing presses.'],
      ['Ideas', 'Racial Slave Codes, Thomas Paine’s Common Sense, "No taxation without representation" & abolitionism.'],
      ['Role of Individuals', 'John Hawkins, Queen Nanny, Equiano, Matoaka, Joseph Brant, Thomas Paine & Donald MacLeod.'],
    ],
    workbookQuip: 'For AQA 8145/2A/C • Part 2 Pupil Workbook (c1500–c1800)',
  },
  {
    partNum: 3,
    slug: 'part3',
    period: 'c1800–c1900',
    title: 'Expansion and Empire',
    subtitle: 'Part 3 Workbook • India, 1857 Rebellion, Scramble for Africa, Boer War & Victorian Migrants',
    coverImg: '/images/aqa_migration_empires/l10_banner_relief_of_lucknow_1857.jpg',
    atlasSvg: '/images/aqa_migration_empires/atlas/era3_expansion_empire.svg',
    coverCaption: 'The 1857 Indian Rebellion shook Company power and ushered in Queen Victoria’s British Raj.',
    coverArchive: 'Public Domain',
    blurb:
      'Trace Britain’s eastern pivot from Clive’s Bengal taxes and Lancashire cotton dominance to the 1857 Rebellion and direct Crown Raj—alongside the Suez Canal, Scramble for Africa, Boer War camps, convict transportation, and Irish, Jewish, and South Asian migration.',
    lessonIndices: [8, 9, 10, 11],
    specBullets: [
      { code: '3.1', title: 'Expansion in India: EIC, Clive & Hastings', pages: 'pp. 4–5', spec: '1757 Plassey, 1765 Diwani taxes, 1784 India Act & muslin' },
      { code: '3.2', title: 'The Indian Rebellion (1857–1885)', pages: 'pp. 6–7', spec: 'Dalhousie, Enfield cartridges, Lakshmibai & 1858 British Raj' },
      { code: '3.3', title: 'Expansion in Africa & Boer War (1869–1902)', pages: 'pp. 8–9', spec: 'Suez, 1884 Berlin, Rhodes, Maxim guns & Hobhouse’s camps' },
      { code: '3.4', title: 'Victorian Internal & Imperial Migrants', pages: 'pp. 10–11', spec: 'Rural-urban shift, Irish Famine, 1905 Aliens Act & Botany Bay' },
    ],
    anchorDates: [
      { date: '1757', event: 'Robert Clive wins Battle of Plassey' },
      { date: '1788', event: 'First Fleet lands convicts in Australia' },
      { date: '1845', event: 'Irish Famine spurs port migration' },
      { date: '1857', event: 'Indian Rebellion rocks Company rule' },
      { date: '1869', event: 'Suez Canal opens shortcut to India' },
      { date: '1899', event: 'Boer War & 1905 Aliens Act follow' },
    ],
    keyVoices: [
      'Rani Lakshmibai of Jhansi, Sepoy Sita Ram Pande & Dadabhai Naoroji',
      'Zulu King Cetshwayo, Humanitarian Emily Hobhouse & Cecil Rhodes',
      'Skibbereen Famine Mourners, Whitechapel Author Zangwill & Uganda Railway Workers',
    ],
    factorMatrix: [
      ['War', 'Plassey, 1857 Meerut–Delhi war, Isandlwana (1879), Omdurman (1898) & 1899–1902 Boer War camps.'],
      ['Religion', 'Missionary schools in India, 1857 Enfield religious rumours & David Livingstone’s African missions.'],
      ['Government', 'Pitt’s 1784 India Act, Doctrine of Lapse, 1858 Government of India Act, Transportation & 1905 Aliens Act.'],
      ['Economic Resources', 'Diwani land taxes, Lancashire vs Dhaka cloth, palm oil, Kimberley diamonds & Transvaal gold, Irish Famine & Uganda Railway.'],
      ['Science & Tech', 'Steamships, Indian telegraph lines, 25,000 miles of Raj rails, Enfield rifles & Maxim machine guns.'],
      ['Ideas', 'Victorian imperial propaganda (Pears’ Soap), Rudyard Kipling, Social Darwinism & Said’s Orientalism.'],
      ['Role of Individuals', 'Clive, Hastings, Rani Lakshmibai, Livingstone, Rhodes, Emily Hobhouse, Naoroji & Israel Zangwill.'],
    ],
    workbookQuip: 'For AQA 8145/2A/C • Part 3 Pupil Workbook (c1800–c1900)',
  },
  {
    partNum: 4,
    slug: 'part4',
    period: 'c1900–Present',
    title: 'Britain in the 20th Century',
    subtitle: 'Part 4 Workbook • Decolonisation, Windrush & Asians, Falklands, Commonwealth & Brexit',
    coverImg: '/images/aqa_migration_empires/unit_cover_empire_windrush.jpg',
    atlasSvg: '/images/aqa_migration_empires/atlas/era4_britain_20c.svg',
    coverCaption: 'HMT Empire Windrush (1948) docking with Caribbean pioneers arriving as UK citizens.',
    coverArchive: 'Public Domain',
    blurb:
      'Discover how two World Wars, Indian and African nationalism, and the 1956 Suez Crisis ended formal empire, how Windrush and Ugandan Asian citizens remade British cities and civil rights, and how Falklands, Commonwealth, and EU entry–Brexit reshaped modern Britain.',
    lessonIndices: [12, 13, 14, 15],
    specBullets: [
      { code: '4.1', title: 'End of Empire: Gandhi, Suez & Africa', pages: 'pp. 4–5', spec: 'WW1/WW2 debt, 1947 Partition, 1956 Suez, Ghana & Kenya' },
      { code: '4.2', title: 'Windrush, Claudia Jones & Idi Amin (1948–78)', pages: 'pp. 6–7', spec: '1948 Nationality Act, Carnival, Bristol Boycott & Leicester Asians' },
      { code: '4.3', title: 'Commonwealth & Falklands War (1949–97)', pages: 'pp. 8–9', spec: '56 equal states, apartheid sanctions, 1982 Falklands & Hong Kong' },
      { code: '4.4', title: 'Britain, Cold War, EU & Brexit (1947–2020)', pages: 'pp. 10–11', spec: '1973 EEC entry, 1989 Cold War end, 2004 Poles, non-EU & Brexit' },
    ],
    anchorDates: [
      { date: '1947', event: 'India & Pakistan Partitioned (Aug)' },
      { date: '1948', event: 'Empire Windrush docks at Tilbury' },
      { date: '1956', event: 'Suez Crisis ends lone UK power' },
      { date: '1972', event: 'Idi Amin expels Ugandan Asians' },
      { date: '1982', event: 'Britain recaptures Falklands' },
      { date: '2016', event: '51.9% vote for EU Brexit (left 2020)' },
    ],
    keyVoices: [
      'Mahatma Gandhi, Kwame Nkrumah, Jomo Kenyatta & Julius Nyerere',
      'RAF Veteran Sam King, Claudia Jones, Jayaben Desai & Baroness Lawrence',
      'Kindertransport Children, 1947 Polish Airmen & Lincolnshire EU Migrant Workers',
    ],
    factorMatrix: [
      ['War', 'WWI & WWII colonial troops and bankruptcy, 1956 Suez failure, 1952–60 Mau Mau & 1982 Falklands War.'],
      ['Government', '1948 Nationality Act, 1962–71 curbs vs 1965–76 Race Relations Acts, 1973 EEC entry & 2020 Brexit.'],
      ['Ideas & Identity', 'Anti-colonial nationalism (Gandhi, Nkrumah), anti-apartheid sanctions, civic anti-racism & sovereignty.'],
      ['Economic Resources', 'NHS & bus shortages in 1948, 1950s Commonwealth wool/auto work, Leicester Golden Mile & 2004 EU trade.'],
      ['Science & Tech', 'Ocean liners (HMT Empire Windrush, 1948), 1972 Ugandan Asian airlifts, Exocet missiles (1982) & modern digital NHS staffing.'],
      ['Religion', 'Church sanctuary & anti-racist faith networks, multi-faith mosques, gurdwaras & mandirs reshaping post-war British cities.'],
      ['Role of Individuals', 'Gandhi, Nasser, Nkrumah, Kenyatta, Claudia Jones, Paul Stephenson, Jayaben Desai, Amin & Thatcher.'],
    ],
    workbookQuip: 'For AQA 8145/2A/C • Part 4 Pupil Workbook (c1900–Present)',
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
            For AQA GCSE 8145/2A/C &bull; PART ${era.partNum} OF 4
          </span>
        </div>

        <div style="text-align:center;margin:6px 0 5px 0;">
          <div style="font-family:'Inter',sans-serif;font-size:8.0pt;font-weight:900;text-transform:uppercase;letter-spacing:1.1px;color:#b91c1c;">
            Britain: Migration, Empires &amp; the People (${esc(era.period)}) &bull; Pupil Workbook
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
          <span>${esc(l.key_topic)} &bull; ${esc(l.title.replace(/^KT\s*\d+\.\d+:\s*/i, ''))}</span>
          <span>pp. ${4 + idx * 2}&ndash;${5 + idx * 2}</span>
        </div>
        <div style="padding:4.5px 7px;font-size:7.3pt;line-height:1.28;">
          <div style="font-weight:800;margin-bottom:2px;">Enquiry: ${esc(l.key_enquiry)}</div>
          <div>${st.map((s, si) => `<strong>${si + 1}. ${esc(s.title)}:</strong> ${esc((s.triggers || []).slice(0, 2).join(', '))}.`).join(' ')}</div>
        </div>
      </div>`;
    })
    .join('\n');

  const p2Html = `
  <div class="page page-container verso-page interior-monochrome" id="page-2">
    <div style="flex:1;min-height:0;display:flex;flex-direction:column;justify-content:space-between;gap:5px;">
      <div>
        <div style="border-bottom:2px solid #000000;padding-bottom:3px;margin-bottom:5px;display:flex;justify-content:space-between;align-items:baseline;">
          <h2 style="font-family:'Playfair Display',Georgia,serif;font-size:14pt;font-weight:900;margin:0;">
            Part ${era.partNum} Specification Map &amp; Causal Architecture
          </h2>
          <span style="font-size:7.4pt;font-weight:900;text-transform:uppercase;">Inside Front Guide</span>
        </div>
        ${specCards}
      </div>

      <div class="mono-panel" style="flex:1;display:flex;flex-direction:column;">
        <div class="mono-sec-hdr"><span>Pre-Unit Prior Knowledge &amp; Big-Picture Hypotheses (${esc(era.period)})</span><span>Baseline Retrieval</span></div>
        <div style="padding:5px 8px;flex:1;display:flex;flex-direction:column;gap:3px;font-size:7.3pt;line-height:1.25;">
          <div><strong>1. Push &amp; Pull Patterns:</strong> Which economic, political, or religious forces drove migration or empire in Part ${era.partNum}?</div>
          <div style="border-bottom:0.9px solid #000000;height:7.5mm;"></div>
          <div style="border-bottom:0.9px solid #000000;height:7.5mm;"></div>
          <div style="margin-top:2px;"><strong>2. Impact on Britain &amp; Identity:</strong> How did migrant groups or imperial ties reshape Britain’s economy, laws, or culture?</div>
          <div style="border-bottom:0.9px solid #000000;height:7.5mm;"></div>
          <div style="border-bottom:0.9px solid #000000;height:7.5mm;"></div>
          <div style="margin-top:2px;"><strong>3. Continuity vs Turning Point:</strong> Name one major turning point in ${esc(era.period)} and note what stayed similar.</div>
          <div style="border-bottom:0.9px solid #000000;height:7.5mm;"></div>
        </div>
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
        <div class="mono-sec-hdr"><span>Geographical Map &bull; Key Migrations, Empires &amp; Routes</span><span>Reference Plate</span></div>
        <div style="padding:4px;background:#ffffff;">
          <img src="${atlasB64}" alt="Part ${era.partNum} Spatial Atlas" style="width:100%;height:112mm;object-fit:contain;display:block;filter:grayscale(100%) contrast(1.12);">
        </div>
      </div>

      <div class="mono-panel" style="flex:1;min-height:0;display:flex;flex-direction:column;">
        <div class="mono-sec-hdr"><span>Map Observation &amp; Regional Distribution Check</span><span>3 Short Tasks</span></div>
        <div style="padding:6px 9px;display:flex;flex-direction:column;flex:1;min-height:0;gap:5px;font-size:7.8pt;">
          <div><strong>1. Push &amp; Pull Geography:</strong> Why did movement in ${esc(era.period)} follow these exact sea or land routes?</div>
          <div style="border-bottom:1px solid #000000;height:6mm;"></div>
          <div style="border-bottom:1px solid #000000;height:6mm;"></div>
          <div><strong>2. Cross-Border Contact:</strong> Pick two numbered sites on the atlas and note what traded or clashed between them (note Indigenous or dual names where shown).</div>
          <div style="border-bottom:1px solid #000000;height:6mm;"></div>
          <div style="border-bottom:1px solid #000000;height:6mm;"></div>
          <div><strong>3. Early Judgement:</strong> Which Part ${era.partNum} location seems most decisive for reshaping British identity, and why?</div>
          <div data-auto-lines data-line-height="8.5" style="flex:1;min-height:0;display:flex;flex-direction:column;"></div>
        </div>
      </div>
    </div>
    ${renderFooterStrip(3, era, false)}
  </div>`;

  return p2Html + p3Html;
}

function renderConceptOrganiserGraphic(lesson) {
  const cw = lesson.concept_widget || (lesson.narrative_blocks || []).find((b) => b && b.concept_widget)?.concept_widget;
  if (!cw) {
    return '<div style="padding:5px;font-size:7.5pt;">Summarise the key causal links across Stages 1–5 in one crisp analytical sentence below.</div>';
  }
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

function getSourceLetterForExam(qStem) {
  const mQ = String(qStem || '').match(/Source\s+([A-E])/i);
  return mQ ? mQ[1].toUpperCase() : 'A';
}

function renderExamTaskBox(lesson) {
  const epList = Array.isArray(lesson.exam_practice) ? lesson.exam_practice : lesson.exam_practice?.questions || [];
  const wbExam = epList[0];
  if (!wbExam) return '';

  const qType = wbExam.question_type || wbExam.type || 'aqa_utility_8';
  const qText = wbExam.stem || wbExam.question || '';
  const marksLbl = wbExam.marks === 20 ? '16 Marks + 4 SPaG · 25 mins' : `${wbExam.marks || 8} Marks · 10 mins`;
  const badgeLbl =
    qType === 'aqa_utility_8'
      ? 'AQA Paper 2A • Q1 Source Utility'
      : qType === 'aqa_significance_8'
        ? 'AQA Paper 2A • Q2 Significance'
        : qType === 'aqa_compare_8'
          ? 'AQA Paper 2A • Q3 Similarity / Difference'
          : 'AQA Paper 2A • Q4 7-Factor Essay';

  let stimulusHtml = '';
  if (qType === 'aqa_utility_8') {
    const letter = getSourceLetterForExam(qText);
    const srcIdx = Math.max(0, ['A', 'B', 'C', 'D', 'E'].indexOf(letter));
    const srcObj = (lesson.sources || [])[srcIdx] || (lesson.sources || [])[0] || {};
    const extractText = stripTags(srcObj.excerpt || srcObj.text || srcObj.extract || '');
    const srcImgPath = srcObj.image || '';

    if (srcImgPath && /\.(jpg|jpeg|png|webp|svg)$/i.test(srcImgPath)) {
      const b64 = getBase64Image(srcImgPath);
      stimulusHtml = `
        <div style="display:grid;grid-template-columns:34mm 1fr;gap:7px;border:1px solid #000000;padding:4px;margin-bottom:4px;background:#ffffff;">
          <img src="${b64}" alt="Source ${letter}" style="width:100%;height:29mm;object-fit:contain;filter:grayscale(100%) contrast(1.1);background:#ffffff;">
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

  return `
    <div style="display:flex;flex-direction:column;flex:1;min-height:0;gap:3.5px;">
      <div class="mono-sec-hdr">
        <span>${esc(badgeLbl)}</span>
        <span>${esc(marksLbl)}</span>
      </div>
      <div style="font-family:'Playfair Display',Georgia,serif;font-size:9.3pt;font-weight:900;line-height:1.18;">
        ${esc(qText)}
      </div>
      ${stimulusHtml}
      <div style="font-size:7.1pt;line-height:1.24;padding:3px 6px;border:0.9px dashed #000000;">
        <strong>Plan &amp; Technique (${esc(wbExam.ao || 'AO1/AO2/AO3')}):</strong> ${esc(
          qType === 'aqa_utility_8'
            ? 'Compare specific source details against provenance (who, when, purpose) using exact historical dates.'
            : qType === 'aqa_significance_8'
              ? 'Analyse BOTH short-term and long-term historical significance using named individuals, events, and dates.'
              : qType === 'aqa_compare_8'
                ? 'Develop TWO clear, well-evidenced points of similarity or difference directly comparing both periods.'
                : 'Weigh the named factor explicitly against two other AQA factors across eras, ending with a sustained judgement.'
        )}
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

  const mappedStages = (lesson.workbook_stages || []).map((st) => ({
    ...st,
    questionHeading: st.questionHeading || st.question,
  }));

  const versoHtml = renderGcseOpenVerso({
    unitId: UNIT_ID,
    lessonId: lesson.id,
    pageNum: versoPageNum,
    totalPages: TOTAL_PAGES,
    code: `${lesson.key_topic} &bull; Enquiry ${String(lessonIdx + 1).padStart(2, '0')}`,
    inquiryQuestion: lesson.key_enquiry,
    subTitle: cleanSub,
    textbookPages: `pp. ${3 + localIdx * 2}–${4 + localIdx * 2}`,
    hubUrl: `${HUB_BASE}/?view=lessons&unit=${UNIT_ID}&lesson=${lesson.id}`,
    stages: mappedStages,
    spineMode: 'chronological',
    vocabBank: vocabTerms,
    workedCue: isWorked ? '793 AD' : '',
    workedNote: isWorked
      ? 'Shallow longships &rarr; hit Lindisfarne silver &rarr; divided Anglo-Saxon kings'
      : '',
    footerHtml: renderFooterStrip(versoPageNum, era, false),
  });

  const cw = lesson.concept_widget;
  const cwTitle = cw ? cw.title || 'Analytical Organiser' : 'Analytical Synthesis';
  const dtPrompt = cw?.discussion_prompt || `Use Stages 1–5 to weigh what pushed change most sharply in ${cleanSub}.`;

  const rectoHtml = `
  <div class="page page-container recto-page interior-monochrome" id="page-${rectoPageNum}">
    <div style="flex:1;min-height:0;display:flex;flex-direction:column;justify-content:space-between;gap:4px;">
      <div style="border-bottom:1.8px solid #000000;padding-bottom:2.5px;display:flex;justify-content:space-between;align-items:baseline;">
        <span style="font-family:'Playfair Display',Georgia,serif;font-size:10.5pt;font-weight:900;">${esc(lesson.key_topic)} Deep Thinking &amp; Exam Practice</span>
        <span style="font-size:7.2pt;font-weight:800;">Complete After Notes on p. ${versoPageNum}</span>
      </div>

      <div class="mono-panel">
        <div class="mono-sec-hdr">
          <span>Topic-Led Deep Thinking Task &bull; ${esc(cwTitle)}</span>
          <span>Analytical Organiser</span>
        </div>
        <div style="padding:4.5px 7px;display:flex;flex-direction:column;gap:4px;">
          ${renderConceptOrganiserGraphic(lesson)}
          <div style="font-size:7.3pt;line-height:1.25;border-top:0.8px solid #000000;padding-top:3px;">
            <strong>Class Discussion / Synthesis Task:</strong> ${esc(dtPrompt.replace(/^Class\s+Discussion:\s*/i, ''))}
          </div>
          <div style="border-bottom:1px solid #000000;height:6.5mm;"></div>
          <div style="border-bottom:1px solid #000000;height:6.5mm;"></div>
        </div>
      </div>

      ${renderExamTaskBox(lesson)}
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
        <td style="font-weight:900;width:30mm;background:#f4f4f5;padding:4px 6px;border:1px solid #000000;vertical-align:top;">${esc(fac)}</td>
        <td style="padding:4px 7px;border:1px solid #000000;vertical-align:top;line-height:1.28;">${esc(note)}</td>
        <td style="width:46mm;border:1px solid #000000;vertical-align:top;padding:3px 6px;"></td>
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

      <div style="border:1.2px solid #000000;padding:5px 8px;background:#f4f4f5;font-size:7.5pt;line-height:1.3;">
        <strong>Task Instructions:</strong> AQA Paper 2A Question 4 asks you to weigh <em>War, Religion, Government, Economic Resources, Science &amp; Technology, Ideas (Imperialism, Social Darwinism, Civilisation)</em> and <em>Role of Individuals</em> across time. In the right column, add one extra named event, date, or person from Part ${era.partNum}.
      </div>

      <table style="width:100%;border-collapse:collapse;font-size:7.5pt;flex:1;">
        <thead>
          <tr style="background:#000000;color:#ffffff;">
            <th style="text-align:left;padding:4px 6px;border:1px solid #000000;color:#ffffff !important;">Spec Factor</th>
            <th style="text-align:left;padding:4px 7px;border:1px solid #000000;color:#ffffff !important;">How Factor Shaped Migration &amp; Empire in Part ${era.partNum} (${esc(era.period)})</th>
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
          <div style="font-size:7.5pt;margin-bottom:2px;">Decide which factor acted as the long-term engine vs immediate trigger, explaining how two factors interacted:</div>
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
    capEpList.find((q) => (q.question_type || q.type) === 'aqa_factors_16_spag') || {
      stem: 'Has war been the main factor in shaping migration and empire from c790 to the present day? Explain your answer with reference to war and other factors.',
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
          <div style="font-family:'Playfair Display',Georgia,serif;font-size:10.1pt;font-weight:900;line-height:1.22;margin-bottom:4px;">
            ${esc(q4.stem || q4.question)}
          </div>
          <div style="font-size:7.3pt;line-height:1.28;border-top:0.8px dotted #000000;padding-top:3px;margin-bottom:4px;">
            <strong>Examiner Calibration:</strong> Weigh the named factor explicitly against 2 other official factors across at least two chronological periods, justifying your comparative verdict.
          </div>
          <div style="display:grid;grid-template-columns:repeat(3, 1fr);gap:5px;">
            <div style="border:1px solid #000000;padding:3.5px 5px;font-size:6.9pt;line-height:1.22;background:#f4f4f5;"><strong>Step 1:</strong> Analyse Named Factor across 2+ Parts with exact dates</div>
            <div style="border:1px solid #000000;padding:3.5px 5px;font-size:6.9pt;line-height:1.22;background:#ffffff;"><strong>Step 2:</strong> Compare 2 Competing AQA Factors directly</div>
            <div style="border:1px solid #000000;padding:3.5px 5px;font-size:6.9pt;line-height:1.22;background:#ffffff;"><strong>Step 3:</strong> Deliver sustained comparative judgement + SPaG</div>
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
      return picks.map((q) => ({ code: l.key_topic, page: `p.${4 + idx * 2}`, q: q.q || q.question }));
    })
    .slice(0, 16);

  const mid = Math.ceil(qs.length / 2);
  const renderCol = (slice, startNum) =>
    slice
      .map(
        (item, idx) => `
        <div style="border-bottom:1.1px solid #000000;padding:4px 0 3px 0;">
          <div style="font-size:7.4pt;font-weight:800;line-height:1.22;margin-bottom:5px;">
            <span style="font-weight:900;">${startNum + idx}. [${esc(item.code)}]</span> ${esc(item.q)}
          </div>
          <div style="border-bottom:0.9px dotted #000000;height:6mm;"></div>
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
      code: l.key_topic,
      subTitle: l.title.replace(/^KT\s*\d+\.\d+:\s*/i, ''),
      enquiryQuestion: l.key_enquiry,
      pages: `pp. ${pStart}&ndash;${pStart + 1}`,
      startPage: pStart,
      endPage: pStart + 1,
    };
  });

  return renderGcseEditorialBackCover({
    unitId: UNIT_ID,
    examCode: 'AQA 8145/2A/C',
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
  <title>Britain: Migration, Empires &amp; the People — Part ${era.partNum}: ${esc(era.title)} | Pupil Workbook</title>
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
  console.log('📘 COMPILING 4 x 16-PAGE ERA PUPIL WORKBOOKS (AQA 8145/2A/C)');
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
