/**
 * scripts/render_migrants_britain_workbooks.cjs
 *
 * Compiles the FIVE Golden-Template Monochrome Pupil Workbooks (KT1–KT4 16p + KT5 Notting Hill 20p)
 * AND the 84-Page Combined Master Workbook for Pearson Edexcel GCSE (9–1) History
 * Paper 1 Option 13 (1HI0/13): Migrants in Britain, c800–present & Notting Hill, c1948–c1970:
 *
 *  1. `migrants_britain_pupil_workbook_medieval.pdf`      (16p — KT1: c800–c1500, Section B)
 *  2. `migrants_britain_pupil_workbook_early_modern.pdf`  (16p — KT2: c1500–c1700, Section B)
 *  3. `migrants_britain_pupil_workbook_18th_19th.pdf`     (16p — KT3: c1700–c1900, Section B)
 *  4. `migrants_britain_pupil_workbook_modern.pdf`        (16p — KT4: c1900–present, Section B)
 *  5. `migrants_britain_pupil_workbook_notting_hill.pdf`  (20p — KT5: Notting Hill c1948–c1970, Western Front Section A Blueprint)
 *  + `migrants_britain_pupil_workbook.pdf` / `_master.pdf` (84p combined, < 18 MiB)
 *
 * Enforces:
 *  - Single-layer mirrored narrow margins (@page margin: 0; verso 7mm 9mm 7mm 6mm; recto 7mm 6mm 7mm 9mm)
 *  - Split-column colour Front Covers (zero sidebars, uncropped contain artwork, 100% Spec Checklist)
 *  - Pure #000000 monochrome interior (zero grey boxes around writing lines)
 *  - Borderless open 8.5mm handwriting lines + unboxed bold Mark labels
 *  - Stage 1 worked historian shorthand on Medieval Enquiry 1 (Page 2) ONLY
 *  - 1-to-1 digital parity on KT5 Q2(a) Sources A & B with Triangle Source Tours & Examiner's Provenance Notes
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

const ROOT = path.resolve(__dirname, '..');
const HUB_BASE = 'https://historyrevisionhub.co.uk';
const SPEC_JSON = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'public', 'data', 'specifications', 'paper1_13_migrants_britain.json'), 'utf8'),
);

const cmeGoldenSrc = fs.readFileSync(path.join(__dirname, 'components', 'render_cme_golden_booklet.cjs'), 'utf8');
const styleBlockMatch = cmeGoldenSrc.match(/<style>[\s\S]*?<\/style>/);
if (!styleBlockMatch) throw new Error('Could not extract CSS from render_cme_golden_booklet.cjs');
const GOLDEN_STYLE = styleBlockMatch[0];

const MB_EXTRA_STYLE = `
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

function stripTags(s) {
  return String(s ?? '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanQuestionStem(q) {
  return String(q || '')
    .replace(/^(?:Q?\d+(?:\([a-c]\))?(?:\((?:i|ii)\))?\.?\s*)/i, '')
    .replace(/\s*\[\d+\s*marks?(?:\s*\+\s*4\s*marks?\s*SPaG)?\]\s*$/i, '')
    .trim();
}

function formatMarksNowrap(text) {
  return String(text || '').replace(
    /\[(\d+\s*marks?(?:\s*\+\s*\d+\s*(?:marks?\s*)?SPaG)?)\]/gi,
    '<span style="white-space: nowrap;">[$1]</span>',
  );
}

const RAW_LESSON_VOCAB_10 = {
  0: ['Lindisfarne 793', 'Great Heathen Army', 'Danelaw', 'Danegeld', 'St Brice’s Day', 'King Cnut', '1066 Conquest', 'Feudalism', 'Flemish mercenaries', 'Breton lords'],
  1: ['Rouen Jews', 'Royal chattels', 'Usury', 'Aaron of Lincoln', 'Licoricia', '1337 Invitation', 'John Kempe', 'Broadcloth', 'Lombard bankers', 'Hanseatic Steelyard'],
  2: ['1190 York Massacre', 'Statute of Jewry', '1290 Expulsion', '1381 Flemish killings', 'Letters of Denization', '1440 Alien Subsidy', 'Old Norse words', 'Witan / Law', 'Weaving guilds', 'Black Death 1348'],
  3: ['Jorvik 866', 'Coppergate', 'River Ouse & Foss', 'Amber & jet', 'Silver pennies', 'Torksey winter camp', 'Anglo-Scandinavian', 'Parish churches', '954 Eric Bloodaxe', 'St Mary Castlegate'],
  4: ['Reformation', '1550 Stranger Church', 'Duke of Alba', 'Huguenots', 'John Blanke', 'Jacques Francis', 'Reasonable Blackman', 'East India Co.', 'Royal African Co.', '1656 Readmission'],
  5: ['Evil May Day 1517', 'Egyptians Acts', 'Gypsies / Romani', 'Letters Patent', 'Statute of Artificers', 'Cornelius Vermuyden', 'Fenland drainage', 'Creechurch Lane', '1689 Toleration', 'Poor relief chests'],
  6: ['Sandwich 1561', 'River Wantsum', 'New draperies', 'Bays and says', 'Market gardening', 'St Clement’s Church', 'Canterbury 1575', 'Cathedral crypt', 'Silk & bombazine', 'Walloon consistory'],
  7: ['1685 Fontainebleau', 'Dragonnades', '£40,000 Royal Brief', 'Spitalfields', 'Master silk weavers', 'James Houblon', 'Henri Portal', 'French Hospital', 'Watchmaking', 'Soho & Wandsworth'],
  8: ['Industrial Revolution', '1845–52 Great Famine', 'Irish navvies', 'Somerset Case 1772', '1807 & 1833 Acts', 'Lascars', 'Ayahs', '1881 Pogroms', 'Pale of Settlement', 'Open borders'],
  9: ['Olaudah Equiano', 'Ignatius Sancho', 'Mary Seacole', 'Orientalism', 'Strangers’ Home', 'Ayahs’ Home Hackney', 'Karl Marx', 'Clerkenwell Italians', 'German scholars', 'Punch stereotypes'],
  10: ['Albert Dock', 'Coffin ships 1847', 'Scotland Road', 'Cellar dwellings', 'Casual dockers', 'Irish typhus', 'Orange–Green riots', 'Dr William Duncan', 'Pitt St Chinatown', 'Black Atlantic sailors'],
  11: ['Whitechapel', 'Spitalfields', 'Subdividing tailoring', 'Rothschild Buildings', 'Jewish Free School', 'Board of Guardians', 'Yiddish theatre', 'Charles Booth', 'British Brothers’ League', 'Stepney 1902'],
  12: ['1905 Aliens Act', 'Belgian refugees', 'Enemy internment', '1919 Port riots', 'Kindertransport', 'Polish Resettlement', '1948 Nationality Act', 'HMT Empire Windrush', '1962–71 Acts', '2004 EU A8 wave'],
  13: ['1936 Cable Street', 'NHS recruitment', 'London Transport', 'Colour bar', '1965 Race Relations', '1968 & 1976 Acts', 'Rivers of Blood 1968', 'National Front', 'Grunwick 1976–78', 'Jayaben Desai'],
  14: ['St Pauls Bristol', 'Bristol Omnibus Co.', 'Tilling Group', 'TGWU union', 'Roy Hackett', 'Owen Henry', 'Paul Stephenson', 'Guy Bailey', 'Learie Constantine', '28 August 1963'],
  15: ['Highfields', 'Hosiery & footwear', 'Idi Amin 1972', '90-day expulsion', 'Mercury warning ad', 'Uganda Board', 'Belgrave Road', 'Golden Mile', 'Diwali celebrations', 'Plural city'],
  16: ['HMOs', 'Colville & Golborne', '5-year council rule', '1957 Rent Act', 'Peter Rachman', 'Furnished loophole', 'Rent Tribunal', 'Bruce Kenrick', '1963 NHHT', 'Portobello Road'],
  17: ['All Saints Road', 'Pardner (sou-sou)', 'Banker & hand', 'Shebeens', 'Count Suckle', 'Calypso & ska', 'Saltfish & yams', 'Mangrove No. 8', 'Domino clubs', 'Westbourne Park'],
  18: ['Teddy Boys', 'Bramley Road', 'Aug–Sept 1958 Riots', 'Justice Salmon', '4-year sentences', 'Kelso Cochrane', '17 May 1959', 'Kensal Green', 'Oswald Mosley UM', '1959 Election'],
  19: ['Claudia Jones', 'West Indian Gazette', 'St Pancras 1959', 'Rhaune Laslett 1966', 'Russell Henderson', 'Frank Crichlow', 'British Black Panthers', '9 Aug 1970 March', 'Mangrove Nine', '55-day Old Bailey'],
};

const SHUFFLE_ORDER = [4, 1, 8, 2, 6, 0, 9, 3, 7, 5];

function getShuffledVocab10(globalIdx) {
  const raw = RAW_LESSON_VOCAB_10[globalIdx] || [];
  return SHUFFLE_ORDER.map((i) => raw[i]).filter(Boolean);
}

const PROVENANCE_PILL_ROTATION = [
  { cls: 'forecast', text: '★ High-Yield Forecast' },
  { cls: 'unexamined', text: 'Unexamined Spec Target' },
  { cls: 'forecast', text: '★ High-Yield Forecast' },
  { cls: 'unexamined', text: 'Unexamined Spec Target' },
];

async function buildCompressedImageMap(relPaths) {
  const map = {};
  for (const rel of relPaths) {
    if (!rel || map[rel]) continue;
    const clean = rel.replace(/^\//, '');
    const diskPath = path.join(ROOT, 'public', clean);
    if (!fs.existsSync(diskPath)) {
      throw new Error(`Missing visual asset on disk: ${diskPath}`);
    }
    const buf = await sharp(diskPath)
      .resize({ width: 960, height: 960, fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 82, mozjpeg: true })
      .toBuffer();
    map[rel] = `data:image/jpeg;base64,${buf.toString('base64')}`;
  }
  return map;
}

// Extras enabling 4-page-per-lesson Western Front parity across Notting Hill (KT5 — pp. 4–19)
const NOTTING_HILL_4P_EXTRAS = {
  lesson_17: {
    partC: 'Describe one feature of Portobello Road market in Notting Hill during the 1950s and 1960s. [2 marks]',
    partCName: 'Portobello Road Market in Notting Hill',
    partCAnswer: 'One feature of Portobello Road market was becoming a vibrant multicultural supply line where Caribbean food stalls selling yams, green bananas, plantains, and saltfish traded alongside Irish, Jewish, and English traders, turning the street into a daily meeting hub.',
    followUpC: {
      badge: 'SOURCE C',
      subtitle: 'Pearl Jephcott, A Troubled Area: Notes on Notting Hill (LSE Study)',
      date: '1964',
      type: 'written',
      extract: 'In one four-storey Colville house built for a single Victorian household, nineteen adults and eleven children occupy eleven separately let rooms. There is no bath anywhere in the house, one basement cold tap, and a single lavatory in the backyard whose door lacks a bolt. Because the rooms contain a bed and table they count as “furnished”, leaving West Indian tenants paying four pounds ten shillings a week afraid to approach the Rent Tribunal.',
      stem: 'How could you follow up Source C to find out more about housing problems faced by Caribbean migrants in Notting Hill in the 1950s and early 1960s?',
      followupTable: {
        detail: '“Because the rooms contain a bed and table they count as ‘furnished’, leaving West Indian tenants paying four pounds ten shillings a week afraid to approach the Rent Tribunal.”',
        question: 'How many Notting Hill tenants appealed to the local Rent Tribunal between 1957 and 1964, and what proportion suffered retaliatory eviction?',
        source_type: 'Royal Borough of Kensington Public Health / Sanitary Inspector reports, Rent Tribunal case registers, and early Notting Hill Housing Trust (NHHT) purchase ledgers (1958–64, RBKC Local Studies Archive).',
        how_helps: 'Sanitary inspection records and tribunal logs reveal whether Jephcott’s £4 10s figure was typical across Colville Ward and show how landlords used the 1957 Rent Act ‘furnished’ loophole to block complaints.',
      },
    },
    followUpD: {
      badge: 'SOURCE D',
      subtitle: 'Oral Memoir of a Trinidadian Railway Worker in St Stephen’s Gardens & Reverend Bruce Kenrick’s NHHT Appeal',
      date: '1958 / 1963',
      type: 'written',
      extract: 'Every boarding-house card in Paddington and Hammersmith said “No Coloureds” or “Europeans Only”. When you went to Rachman’s office on Westbourne Grove, he never asked your colour so long as Friday’s five pounds was paid on the nail. Yet rain dripped onto our baby’s cot, Alsatian dogs barked on the stairs when he wanted controlled white tenants out, and complaining meant finding your padlock changed.',
      stem: 'How could you follow up Source D to find out more about how Peter Rachman operated his slum property empire and how residents fought back?',
      followupTable: {
        detail: '“Alsatian dogs barked on the stairs when he wanted controlled white tenants out, and complaining meant finding your padlock changed.”',
        question: 'Which companies did Peter Rachman use to obscure ownership of Colville and St Stephen’s Gardens properties, and how effectively did the 1965 Rent Act stop intimidation?',
        source_type: '1963 Parliamentary Select Committee / Milner Holland Committee evidence on Housing in Greater London and Kensington County Court eviction files (RBKC / TNA HLG).',
        how_helps: 'The Milner Holland Committee evidence uncovers shell company deeds, harassment complaints, and official comparisons of Notting Hill overcrowding against other London boroughs.',
      },
    },
  },
  lesson_18: {
    partC: 'Describe one feature of Caribbean cafes, social clubs, or barbershops in Notting Hill during the 1960s. [2 marks]',
    partCName: 'Caribbean Cafes, Clubs & Barbershops',
    partCAnswer: 'One feature of W11’s Caribbean cafes and barbershops—such as Frank Crichlow’s El Rio on Westbourne Park Road and Mangrove on All Saints Road—was acting as warm, colour-bar-free daytime community hubs offering familiar food, job leads, housing warnings, and Domino club camaraderie.',
    followUpC: {
      badge: 'SOURCE C',
      subtitle: 'Internal Metropolitan Police F Division Report on Basement ‘Blues Parties’ (TNA MEPO 2)',
      date: '1961',
      type: 'written',
      extract: 'Every Saturday night between forty and eighty West Indians and young white women pack into basement rooms around Powis Terrace and Talbot Road where custom-built amplified gramophones play imported Jamaican records until four in the morning and bottled beer and curried goat are sold without a justices’ licence. Uniform patrols pay frequent visits to break up these noisy gatherings.',
      stem: 'How could you follow up Source C to find out more about the policing of Caribbean cafes, shebeens, and clubs in Notting Hill in the 1960s?',
      followupTable: {
        detail: '“Uniform patrols pay frequent visits to break up these noisy gatherings.”',
        question: 'How frequently did Notting Hill police raid Caribbean-run cafes and basement clubs between 1960 and 1970, and how many raids actually found illegal drugs or serious offences?',
        source_type: 'Notting Hill Police Station (F Division) Occurrence Books, Refreshment House prosecution registers, and community oral history interviews (1960–70, TNA MEPO 2 & RBKC Archives).',
        how_helps: 'Police occurrence books and magistrates’ fine ledgers establish exact raid dates and acquittal/conviction rates, testing whether policing targeted Black social life disproportionately.',
      },
    },
    followUpD: {
      badge: 'SOURCE D',
      subtitle: 'Jamaican Bus Conductor at Westbourne Park Garage Recalling ‘Pardner’ Savings',
      date: 'c1962 (1998 Archive)',
      type: 'written',
      extract: 'When I walked into Barclays on Ladbroke Grove in 1960 wearing my smart London Transport uniform to ask for a three-hundred-pound house deposit loan, the manager shook his head before I even sat down. So twenty of us at Westbourne Park Garage threw five pounds every Friday to Auntie Mae as banker; when my twentieth week came, that hundred-pound draw plus my wife’s nursing draw bought the lease on our house.',
      stem: 'How could you follow up Source D to find out more about how Caribbean migrants used mutual-aid saving networks to overcome mortgage exclusion in Notting Hill?',
      followupTable: {
        detail: '“twenty of us at Westbourne Park Garage threw five pounds every Friday to Auntie Mae as banker… bought the lease on our house.”',
        question: 'How widespread were ‘pardner’ savings circles among West London transport and NHS staff in the 1950s–60s, and did they significantly raise Black homeownership in W11?',
        source_type: 'Kensington Rate Books / 1961–71 Census housing tenure tables and Black Cultural Archives oral history collections from Westbourne Park transport staff.',
        how_helps: 'Rate books and census tenure tables reveal exact changes in owner-occupation vs private landlordism around Colville and Powis wards alongside firsthand banker accounts.',
      },
    },
  },
  lesson_19: {
    partC: 'Describe one feature of Oswald Mosley’s 1959 election campaign in Notting Hill. [2 marks]',
    partCName: 'Oswald Mosley’s 1959 Election Defeat',
    partCAnswer: 'One feature was that fascist leader Oswald Mosley stood for Kensington North in October 1959 on a forced-repatriation Union Movement platform, but multi-racial anti-racist campaigning and local outrage over Kelso Cochrane’s murder crushed him to bottom of the poll with 2,821 votes (8.1%).',
    followUpC: {
      badge: 'SOURCE C',
      subtitle: 'West Indian Gazette Editorial on Kelso Cochrane’s Murder (Claudia Jones)',
      date: 'June 1959',
      type: 'written',
      extract: 'Kelso Cochrane walked home from hospital with a bandaged thumb and empty pockets, his wallet and clothes untouched upon the Southam Street pavement while “Keep Britain White” slogans of the White Defence League disfigured walls yards away. Yet within hours senior police officers assured reporters the killing was merely an attempted robbery! Denying racial murder neither calms fear nor catches fascist killers.',
      stem: 'How could you follow up Source C to find out more about how police investigated racial violence and the murder of Kelso Cochrane in Notting Hill in 1958–59?',
      followupTable: {
        detail: '“within hours senior police officers assured reporters the killing was merely an attempted robbery”',
        question: 'Why did senior detectives publicly deny a racial motive in Kelso Cochrane’s murder despite eyewitness accounts and local fascist activity?',
        source_type: 'Declassified Metropolitan Police CID murder investigation files and Home Office correspondence on Kelso Cochrane (The National Archives, MEPO 2/9854 & HO 325, May–Dec 1959).',
        how_helps: 'Internal CID witness statements and private memos to the Home Secretary reveal suspects’ links to the White Defence League and whether senior officers deliberately downplayed race in press briefings.',
      },
    },
    followUpD: {
      badge: 'SOURCE D',
      subtitle: 'Kensington News and West London Times Report on Kelso Cochrane’s Funeral',
      date: '6 June 1959',
      type: 'written',
      extract: 'Over twelve hundred mourners walked five abreast up Ladbroke Grove behind the flower-laden hearse toward Kensal Green Cemetery—West Indian busmen and nurses in dark suits side by side with white Irish and English mothers from Golborne and Portobello Road. As the silent column passed Notting Hill Police Station, shopkeepers stood bareheaded on the pavement in quiet solidarity.',
      stem: 'How could you follow up Source D to find out more about cross-racial community responses and anti-fascist organising in Notting Hill during 1959?',
      followupTable: {
        detail: '“Over twelve hundred mourners walked five abreast up Ladbroke Grove… West Indian busmen and nurses side by side with white Irish and English mothers”',
        question: 'Which local church groups, trade unions, and community committees joined the Inter-Racial Friendship Co-ordinating Council in June–October 1959?',
        source_type: 'Minutes of the North Kensington Inter-Racial Council, Kensington North October 1959 General Election agents’ pamphlets, and local church newsletters (RBKC Local Studies).',
        how_helps: 'Committee minutes and election circulars show how grassroots Black–white coalition building translated public grief at Cochrane’s funeral into active anti-Mosley campaigning.',
      },
    },
  },
  lesson_20: {
    partC: 'Describe one feature of the later development of the Notting Hill Carnival in the 1960s. [2 marks]',
    partCName: '1966 Outdoor Fayre & Steelband Parade',
    partCAnswer: 'One feature of the later development of the Notting Hill Carnival was Rhaune Laslett’s September 1966 street festival (the Notting Hill Fayre), bringing Irish, Caribbean, Asian, and English residents together outdoors in Tavistock Square before Trinidadian musician Russell Henderson spontaneously led his steelband parading through Portobello Road.',
    followUpC: {
      badge: 'SOURCE C',
      subtitle: 'Confidential Home Office / Metropolitan Police Memo on Mangrove Nine Verdict (TNA HO 325 / MEPO 31)',
      date: 'December 1970',
      type: 'written',
      extract: 'Following twelve searches of Frank Crichlow’s Mangrove restaurant on All Saints Road which yielded no prohibited drugs, the acquittal of all nine defendants on the count of incitement to riot—coupled with Judge Clarke’s public remark that the trial had “regrettably shown evidence of racial hatred on both sides”—has caused grave concern at New Scotland Yard, as Black Power speakers are already hailing the verdict as proof of police prejudice in F Division.',
      stem: 'How could you follow up Source C to find out more about Black activism and police harassment of the Mangrove Restaurant in Notting Hill, 1968–70?',
      followupTable: {
        detail: '“twelve searches of Frank Crichlow’s Mangrove restaurant on All Saints Road which yielded no prohibited drugs”',
        question: 'On what grounds did Notting Hill officers obtain twelve separate search warrants against 8 All Saints Road when previous raids repeatedly found zero drugs?',
        source_type: 'Notting Hill Police Station (F Division) search-warrant applications, PC Frank Pulley’s pocketbook/witness depositions, and Kensington Council Catering Licensing minutes (1968–70, TNA CRIM 1/5261 & RBKC Archives).',
        how_helps: 'Warrant applications and trial depositions reveal the exact allegations presented to magistrates before each raid and cross-examination inconsistencies exposed by Howe and Jones-LeCointe.',
      },
    },
    followUpD: {
      badge: 'SOURCE D',
      subtitle: 'Claudia Jones’s Foreword to the 1959 Caribbean Carnival Souvenir Brochure (St Pancras Town Hall)',
      date: 'January 1959',
      type: 'written',
      extract: 'If then, this Caribbean Carnival has evoked the wholehearted response from the peoples from all the Islands of the Caribbean in the new West Indies Federation, this is itself testament to the role of the arts in bringing people together for common combat against racial discrimination and intolerance, showing Britain the dignity and vitality of West Indian culture.',
      stem: 'How could you follow up Source D to find out more about how Claudia Jones used the 1959 Carnival and West Indian Gazette to challenge discrimination?',
      followupTable: {
        detail: '“testament to the role of the arts in bringing people together for common combat against racial discrimination”',
        question: 'How much money did ticket sales and souvenir adverts from the 1959 Carnival raise, and how did the West Indian Gazette use those funds to support Notting Hill defendants?',
        source_type: 'Back issues of the West Indian Gazette and Afro-Asian Caribbean News (Feb–Dec 1959) and BBC Television Panorama / News broadcasts from St Pancras Town Hall (British Library / BBC Archive).',
        how_helps: 'Subsequent 1959 issues of the Gazette list legal-defence fund donations, circulation figures, and follow-up campaigns directly linking Caribbean arts to civil rights.',
      },
    },
  },
};

function buildOption13SpecBox(ktNum) {
  const sec = SPEC_JSON.sections.find((s) => Number(s.keyTopicNumber) === Number(ktNum));
  const label = ktNum === 5 ? 'Section A: Notting Hill' : `Key Topic ${ktNum}`;
  return {
    title: `Pearson Edexcel GCSE (1HI0/13) Topic Checklist • ${label}`,
    subtopics: (sec ? sec.topics : []).map((t) => ({
      title: String(t.title || '').replace(/^(?:\d+\.)?\d+\.?\s*/, '').trim(),
      items: (t.points || []).map((p) => String(p || '').trim()),
    })),
  };
}

function renderClassicFooter(pageNum, booklet, totalPages = 16) {
  if (pageNum === totalPages) {
    return `
      <div class="page-footer-strip">
        <span class="footer-page-num">Page ${pageNum} of ${totalPages}</span>
        <span class="footer-quip" style="text-align: right;">Edexcel &amp; Pearson Edexcel are registered trademarks of Pearson Education Ltd. Independent publication; not endorsed by Pearson.</span>
      </div>`;
  }
  const isEven = pageNum % 2 === 0;
  if (isEven) {
    return `
      <div class="page-footer-strip">
        <span class="footer-page-num">Page ${pageNum} of ${totalPages}</span>
        <span class="footer-quip" style="text-align: right;">${booklet.runningFooterLeft}</span>
      </div>`;
  }
  return `
      <div class="page-footer-strip">
        <span class="footer-quip" style="text-align: left;">${booklet.runningFooterRight}</span>
        <span class="footer-page-num">Page ${pageNum} of ${totalPages}</span>
      </div>`;
}

const ERA_METADATA = {
  medieval: {
    id: 'medieval',
    keyTopicNum: 1,
    isHistoricEnv: false,
    totalPages: 16,
    dateRange: 'c800–c1500',
    title: 'Migration in Medieval England, c800–c1500',
    subtitle: 'Vikings, Normans, Jewish Communities, Flemish Weavers, Lombards, Hanseatic Merchants & Viking York',
    runningFooterLeft: 'Pearson Edexcel GCSE History (1HI0/13) • Migrants in Britain, c800–present',
    runningFooterRight: 'Key Topic 1: Migration in Medieval England, c800–c1500',
    lessonIndices: [0, 1, 2, 3],
    anchorDates: [
      { date: '865–878', event: 'Great Heathen Army captures Jorvik; Treaty of Wedmore creates Danelaw' },
      { date: '1066–70', event: 'Norman Conquest replaces English elites; William I invites Rouen Jews' },
      { date: '1190', event: 'York Pogrom inside Clifford’s Tower after debts &amp; Crusading fever' },
      { date: '1290', event: 'Edward I issues Edict of Expulsion turning instead to Lombard bankers' },
      { date: '1337', event: 'Edward III protects John Kempe &amp; Flemish broadcloth master weavers' },
      { date: '1381–1474', event: 'London Flemish killings (1381); Utrecht seals Steelyard trade (1474)' },
    ],
    cover: {
      imgRel: '/images/migrants_britain/l04_b1_york_coppergate_helmet.jpg',
      isLandscape: false,
      alt: 'Eighth-century Coppergate Helmet excavated among Anglo-Scandinavian craft workshops in York (Jorvik), York Castle Museum',
      photographer: 'York Museums Trust',
      date: 'c750–775 (excavated 1982)',
      repository: 'York Castle Museum (CC BY-SA 4.0)',
      heading: 'Conquest, Royal Charters & North Sea Trade',
      para1: 'Between 800 and 1500, migration reshaped England through armed invasions by Vikings and Normans alongside targeted royal invitations to Rouen Jewish financiers, Italian Lombard bankers, German Hanseatic merchants, and Flemish master weavers.',
      para2: 'While Viking Jorvik blended English and Scandinavian craft communities, shifting Crown finances and guild rivalries sparked heavy taxes, Letters of Denization, the 1381 London murders, and the 1290 Expulsion.',
      title: 'The Coppergate Helmet — Excavated Among Jorvik’s Craft Workshops',
      discussionPrompt: 'Why were some medieval migrant groups welcomed with royal charters while others faced heavy taxes, violence, or the 1290 Expulsion?',
      hubUrl: `${HUB_BASE}/?view=lessons&unit=migrants_britain&lesson=lesson_1`,
    },
    centrefold: {
      subtitle: 'KEY TOPIC 1 MASTER TIMELINE (c800–c1500)',
      titleLeft: 'Vikings, Danelaw, Norman Conquest & Royal Finance',
      titleRight: '1290 Expulsion, Flemish Weavers, Hanseatic League & Jorvik',
      qrUrl: `${HUB_BASE}/?view=lessons&unit=migrants_britain`,
      leftBoxes: [
        { boxNum: 1, date: '793–878', title: 'Great Army & Danelaw', kt: 'KT 1.1', leftCue: '865 Overwintering for Land', rightCue: 'Treaty of Wedmore & Norse Law', teacherLeft: 'Shifting from coastal raids to settlement in 865, Danish armies seized fertile eastern farmland.', teacherRight: 'Alfred’s 878 treaty established the Danelaw with Scandinavian sokemen, -by villages, and Old Norse words.' },
        { boxNum: 2, date: '866–954', title: 'Viking York (Jorvik)', kt: 'KT 1.3', leftCue: 'Ouse/Foss Trade & Coppergate', rightCue: '10,000–15,000 Urban Boom', teacherLeft: 'Captured in Nov 866, Jorvik linked Dublin, Scandinavia, the Rhineland, and Samarkand silk/silver routes.', teacherRight: 'Coppergate street-front workshops boomed in iron, leather, glass, and coin minting alongside Christian churches.' },
        { boxNum: 3, date: '1066–1100', title: 'Normans & Rouen Jews', kt: 'KT 1.1', leftCue: 'Feudal Elite & Flemish Troops', rightCue: 'Invited Jewish Royal Lenders', teacherLeft: 'William I replaced Saxon lords with French barons and settled Flemish soldiers/weavers in Wales and shires.', teacherRight: 'Forbidden usury themselves, Christian kings invited Rouen Jews under royal charters to fund castles and abbeys.' },
        { boxNum: 4, date: '1190–1290', title: 'Pogroms to 1290 Expulsion', kt: 'KT 1.2', leftCue: 'York 1190, Tallages & 1275 Act', rightCue: 'Edward I Expels ~3,000 Jews', teacherLeft: 'Crusade-era massacres (York 1190), heavy tallages, and the 1275 Statute of Jewry impoverished Anglo-Jewry.', teacherRight: 'Turning to Italian Lombard bankers (Riccardi), Edward I issued Europe’s first state Edict of Expulsion in 1290.' },
      ],
      rightBoxes: [
        { boxNum: 5, date: '1290s–1400s', title: 'Lombard Bankers', kt: 'KT 1.1', leftCue: 'Bardi, Peruzzi & Bills', rightCue: 'Lombard Street Finance', teacherLeft: 'Catholic merchant-bankers from Lucca and Florence lent to Edward I–III against English wool customs.', teacherRight: 'Gave London Lombard Street, double-entry bookkeeping, and £ sterling symbols while facing occasional defaults.' },
        { boxNum: 6, date: '1337–1370s', title: 'Edward III & Flemish Weavers', kt: 'KT 1.1/2', leftCue: 'John Kempe Royal Protection', rightCue: 'Raw Wool → Broadcloth Boom', teacherLeft: 'Edward III promised Low Countries weavers safe conduct, fair franchises, and marriage rights in 1337.', teacherRight: 'Transformed England from a raw-wool exporter into Europe’s premier producer of finished woollen broadcloth.' },
        { boxNum: 7, date: '1381 & 1440', title: 'Guild Hostility & Denization', kt: 'KT 1.2', leftCue: '1381 Peasants’ Revolt Murders', rightCue: 'Denization vs Alien Subsidies', teacherLeft: 'Resentful London weavers used the ‘bread and cheese’ shibboleth to kill dozens of Flemings in June 1381.', teacherRight: 'Wealthier artisans bought royal Letters of Denization while 1440 Alien Subsidies taxed foreign householders.' },
        { boxNum: 8, date: '1303–1474', title: 'Hanseatic Steelyard', kt: 'KT 1.1/2', leftCue: 'Baltic Timber, Furs & Wax', rightCue: '1474 Treaty of Utrecht', teacherLeft: 'German Hanseatic merchants ran a walled Thames enclave at the Steelyard with their own alderman and guildhall.', teacherRight: 'Backing Edward IV in 1471 secured sweeping customs privileges under the 1474 Treaty of Utrecht.' },
      ],
    },
    workout: {
      kicker: 'Key Topic 1 Consolidation • Chronology & Causation',
      titleLeft: 'Sequencing Medieval Migration, Jorvik & Royal Policy (865–1474)',
      specColLabel: 'Key Topic 1 Medieval Event (c800–c1500)',
      chronologyItems: [
        { letter: 'A', event: 'King Edward I issues the Edict of Expulsion banishing England’s remaining Jewish population', year: '1290', order: 5 },
        { letter: 'B', event: 'Viking Great Heathen Army captures York (Jorvik) and begins permanent eastern settlement', year: '865–866', order: 1 },
        { letter: 'C', event: 'Treaty of Utrecht confirms German Hanseatic merchants’ autonomous privileges at the London Steelyard', year: '1474', order: 8 },
        { letter: 'D', event: 'King Edward III invites Flemish master weaver John Kempe and Low Countries clothworkers', year: '1337', order: 6 },
        { letter: 'E', event: 'Duke William of Normandy conquers England and invites Jewish financiers from Rouen', year: '1066–70', order: 3 },
        { letter: 'F', event: 'Anti-Jewish rioters and indebted barons besiege York’s Jewish community inside Clifford’s Tower', year: '1190', order: 4 },
        { letter: 'G', event: 'King Alfred and Guthrum agree the Danelaw boundary across eastern and northern England', year: '878', order: 2 },
        { letter: 'H', event: 'Rebels in London murder dozens of Flemish weavers during the Peasants’ Revolt', year: '1381', order: 7 },
      ],
      causeConsequenceRows: [
        { cause: '1. Christian canon law forbids Christians from lending money at interest (usury) after 1066', prompt: 'Explain why Norman kings invited Jewish communities from Rouen and protected them as royal chattels:', answer: 'William I and Henry I needed liquid silver credit to build stone castles and cathedrals while taxing Jewish loans directly.' },
        { cause: '2. Henry III imposes crushing tallages and Italian Lombard bankers offer Edward I huge loans (1270s–90)', prompt: 'Explain the consequence for England’s Jewish population in 1275 and 1290:', answer: 'Impoverished Jews were barred from moneylending by the 1275 Statute of Jewry and expelled completely by Edward I in 1290.' },
        { cause: '3. Political unrest and guild strife disrupt cloth towns in Flanders while Edward III seeks higher customs (1337)', prompt: 'Explain how Flemish weavers transformed England’s medieval economy:', answer: 'Protected Flemish masters taught broadcloth weaving across East Anglia and the West Country, shifting exports from raw wool to cloth.' },
        { cause: '4. Scandinavian rulers connect Jorvik’s Ouse river wharves to North Sea and Baltic trade routes (866–954)', prompt: 'Explain how Viking rule reshaped York’s economy and urban layout:', answer: 'Planned street-front tenements like Coppergate boomed with specialist metal, amber, comb, and coin workshops.' },
      ],
      titleRight: 'Paper 1 Section B Question 3 Comparison Drills (4 + 4 = 8 Marks)',
      drill1: {
        question: 'Explain one way in which the reasons for Viking migration (c800–c1066) were similar to the reasons for Norman migration (1066–c1100). [4 marks]',
        wagoll: 'One clear similarity was the pursuit of wealth, landownership, and political power through armed military conquest. From 865 onward, Viking armies invaded Anglo-Saxon kingdoms to carve out fertile arable estates and tribute across the Danelaw and Jorvik. Similarly, in 1066 Duke William led Norman, Breton, and Flemish soldiers across the Channel to seize the English Crown and redistribute over 90 per cent of English estates as feudal fiefs.',
      },
      drill2: {
        question: 'Explain one way in which the experience of Jewish migrants in the thirteenth century was different from the experience of other European traders and financiers in the fourteenth century. [4 marks]',
        wagoll: 'One major difference was their religious status and long-term treatment by the Crown. Thirteenth-century Jews were non-Christian ‘royal chattels’ forced to wear yellow/white tabulae badges, barred from moneylending in 1275, and expelled permanently in 1290. By contrast, other European merchants and bankers—such as fourteenth-century Italian Lombard financiers—shared England’s Catholic faith, received royal customs collector posts, and settled permanently around Lombard Street through Letters of Denization.',
      },
    },
    miniMock: {
      title: 'Key Topic 1 Assessment: Migration in Medieval England, c800–c1500',
      q3: {
        stem: 'Explain one way in which the impact of Viking settlers on medieval England (c800–1066) was different from the impact of Flemish weavers in the fourteenth century. [4 marks]',
        wagoll: 'One major difference lay between transforming regional governance and everyday language versus revolutionising export manufacturing. Across the Danelaw (c800–1066), Viking settlers reshaped English law, county administration (ridings and wapentakes), and everyday speech—leaving over 1,000 Old Norse words such as ‘sky’ and ‘law’ plus hundreds of -by and -thorpe village names. By contrast, fourteenth-century Flemish weavers invited in 1337 primarily transformed urban craft production, shifting England from exporting raw fleeces to manufacturing finished woollen broadcloth.',
      },
      q4: {
        tariff: 'Question 4 &bull; Explain Why [12 Marks]',
        stem: 'Explain why the city of York grew into such an important centre of migration and trade under the Vikings (c866–954). [12 marks]',
        stimulus: ['rivers Ouse and Foss and North Sea trade', 'craft workshops at Coppergate'],
        wagoll: 'First, York’s strategic river geography at the confluence of the Ouse and Foss turned Jorvik into the natural maritime crossroads of the Viking world. Captured by the Great Heathen Army in November 866, deep tidal access via the Humber allowed shallow-draught Scandinavian knarr cargo ships to link Jorvik directly with Dublin, Norway, Denmark, Rhineland wine ports, Baltic amber coasts, and even Silk Road silver networks.<br><br>Second, intensive specialist craft production reorganised along planned street tenements such as Coppergate attracted skilled migrant and local artisans alike. Excavations reveal tightly packed timber workshops turning out iron knives, padlocks, double-sided deer-antler combs, turned wooden bowls, leather shoes, glass beads, and high-purity silver pennies struck by royal moneyers—supporting a booming population of 10,000–15,000.<br><br>Finally, pragmatic Anglo-Scandinavian governance and religious accommodation fostered stability that encouraged merchants and families to settle permanently. Rather than destroying English institutions, Scandinavian kings partnered with the Archbishop of York, minted Christian ‘St Peter’ coins, intermarried with Northumbrian families, and farmed fertile Vale of York hinterlands to feed the growing city.',
      },
    },
  },

  early_modern: {
    id: 'early_modern',
    keyTopicNum: 2,
    isHistoricEnv: false,
    totalPages: 16,
    dateRange: 'c1500–c1700',
    title: 'Migration in Early Modern England, c1500–c1700',
    subtitle: 'Reformation Refugees, Free Black Tudors, Gypsies, 1656 Readmission, Sandwich, Canterbury & Huguenots',
    runningFooterLeft: 'Pearson Edexcel GCSE History (1HI0/13) • Migrants in Britain, c800–present',
    runningFooterRight: 'Key Topic 2: Migration in Early Modern England, c1500–c1700',
    lessonIndices: [4, 5, 6, 7],
    anchorDates: [
      { date: '1507–17', event: 'John Blanke wage petition (1507); London Evil May Day riots (1517)' },
      { date: '1550', event: 'Edward VI charters Austin Friars Dutch &amp; French Stranger Churches' },
      { date: '1561–75', event: 'Flemish/Walloon weavers revive Sandwich (1561) &amp; Canterbury (1575)' },
      { date: '1626–50s', event: 'Cornelius Vermuyden drains the Fens amid local ‘Fen Tiger’ sabotage' },
      { date: '1655–56', event: 'Cromwell’s informal Jewish readmission after Menasseh ben Israel plea' },
      { date: '1685–94', event: 'Fontainebleau sparks Huguenot influx; Bank of England founded (1694)' },
    ],
    cover: {
      imgRel: '/images/migrants_britain/ki_john_blanke_tournament_roll.jpg',
      isLandscape: true,
      alt: 'Illuminated detail of royal trumpeter John Blanke on horseback from the 1511 Westminster Tournament Roll (College of Arms)',
      photographer: 'Tudor Court Heraldic Artists',
      date: '1511',
      repository: 'College of Arms, London (Public Domain)',
      heading: 'Black Tudors, Stranger Churches & Refuge',
      para1: 'Religious persecution in Europe turned Protestant England into a haven for tens of thousands of Flemish, Walloon, and French Huguenot refugees—whose ‘new draperies’, Spitalfields silks, Fenland drainage, and finance reshaped the economy.',
      para2: 'At the same time, Tudor ports and courts welcomed free waged Black subjects such as trumpeter John Blanke, while chartered East India and Royal African ventures tied Britain to global trade and coerced bondage.',
      title: 'John Blanke Riding in Royal Livery — 1511 Westminster Tournament Roll',
      discussionPrompt: 'Did religious solidarity or economic skill matter more in shaping how early modern England treated newcomers between 1500 and 1700?',
      hubUrl: `${HUB_BASE}/?view=lessons&unit=migrants_britain&lesson=lesson_5`,
    },
    centrefold: {
      subtitle: 'KEY TOPIC 2 MASTER TIMELINE (c1500–c1700)',
      titleLeft: 'Black Tudors, Stranger Churches, Gypsies & Sandwich/Canterbury',
      titleRight: 'Fen Drainage, Global Companies, 1656 Readmission & Huguenots',
      qrUrl: `${HUB_BASE}/?view=lessons&unit=migrants_britain`,
      leftBoxes: [
        { boxNum: 1, date: '1507–1547', title: 'Free Black Tudors', kt: 'KT 2.1/2', leftCue: 'John Blanke Royal Trumpeter', rightCue: 'Jacques Francis & Blackman', teacherLeft: 'John Blanke petitioned Henry VIII in 1507 to double his court wage to 16d daily and married with royal gifts.', teacherRight: 'Salvage diver Jacques Francis testified on the Mary Rose (1547) and silk-weaver Reasonable Blackman ran a Southwark workshop.' },
        { boxNum: 2, date: '1517 & 1550', title: 'Evil May Day to Stranger Charter', kt: 'KT 2.1/2', leftCue: '1517 London Apprentice Riots', rightCue: 'Edward VI 1550 Austin Friars', teacherLeft: 'Resentful London apprentices attacked foreign artisans on Evil May Day 1517 until royal troops restored order.', teacherRight: 'In 1550 Protestant King Edward VI chartered Dutch and French Stranger churches with autonomous worship.' },
        { boxNum: 3, date: '1530–1562', title: 'Tudor Egyptians Acts', kt: 'KT 2.2', leftCue: 'Romani (‘Gypsy’) Travellers', rightCue: 'Deportation & Felony Laws', teacherLeft: 'Nomadic Romani families worked seasonal harvests, horse-trading, and rural entertainment.', teacherRight: 'Tudor statutes (1530, 1554, 1562) branded unsettled ‘Egyptians’ vagrants facing seizure of goods or execution.' },
        { boxNum: 4, date: '1561 & 1575', title: 'Sandwich & Canterbury Weavers', kt: 'KT 2.3', leftCue: 'Alba’s Terror & 1561 Patent', rightCue: 'New Draperies & Silk Crypt', teacherLeft: 'Fleeing Spanish Catholic rule, Flemish and Walloon Strangers settled in Sandwich (1561) and Canterbury (1575).', teacherRight: 'Lightweight bays/says, market gardening, and silk looms revived both Kentish towns’ economies.' },
      ],
      rightBoxes: [
        { boxNum: 5, date: '1600–1672', title: 'Global Trading Companies', kt: 'KT 2.1', leftCue: 'East India Co. (1600) Ayahs/Sailors', rightCue: 'Royal African Co. & Slavery', teacherLeft: 'Returning East India merchants brought early Indian domestic servants (ayahs) and lascar mariners to London.', teacherRight: 'Stuart involvement in the Royal African Company (1660/72) tied ports to plantation slavery and coerced African arrivals.' },
        { boxNum: 6, date: '1626–1650s', title: 'Vermuyden Drains the Fens', kt: 'KT 2.2', leftCue: 'Dutch Hydraulic Engineers', rightCue: 'Arable Land vs Fen Tigers', teacherLeft: 'Charles I commissioned Cornelius Vermuyden and Dutch/Walloon labourers to cut straight drainage channels.', teacherRight: 'Reclaimed 40,000+ fertile acres while sparking sabotage from local commoners losing fishing and wildfowling.' },
        { boxNum: 7, date: '1655–1656', title: 'Jewish Readmission', kt: 'KT 2.1/2', leftCue: 'Menasseh ben Israel Petition', rightCue: 'Creechurch Lane Synagogue', teacherLeft: 'Amsterdam Rabbi Menasseh ben Israel petitioned Oliver Cromwell at the Dec 1655 Whitehall Conference.', teacherRight: 'Informal 1656 readmission allowed Sephardic merchants to open Creechurch Lane synagogue and Mile End cemetery.' },
        { boxNum: 8, date: '1685–1700', title: 'Huguenot Refuge & Silk', kt: 'KT 2.3', leftCue: 'Fontainebleau & £40k Brief', rightCue: 'Spitalfields, Paper & Finance', teacherLeft: 'Louis XIV’s 1685 revocation drove 40,000–50,000 skilled French Calvinists to England, giving English the word ‘refugee’.', teacherRight: 'Boosted Spitalfields silk, Henri Portal’s banknote paper, watchmaking, and Bank of England Governor James Houblon.' },
      ],
    },
    workout: {
      kicker: 'Key Topic 2 Consolidation • Chronology & Causation',
      titleLeft: 'Sequencing Early Modern Refuge, Trade & Settlement (1507–1694)',
      specColLabel: 'Key Topic 2 Early Modern Event (c1500–c1700)',
      chronologyItems: [
        { letter: 'A', event: 'Louis XIV issues the Edict of Fontainebleau, driving 40,000–50,000 Huguenots to England', year: '1685', order: 7 },
        { letter: 'B', event: 'Royal trumpeter John Blanke successfully petitions Henry VIII to double his daily court wages', year: '1507', order: 1 },
        { letter: 'C', event: 'Oliver Cromwell permits informal Jewish readmission after Menasseh ben Israel’s petition', year: '1655–56', order: 6 },
        { letter: 'D', event: 'Queen Elizabeth I grants Letters Patent inviting Flemish weavers to settle in Sandwich', year: '1561', order: 4 },
        { letter: 'E', event: 'London apprentices riot against foreign merchants and artisans on Evil May Day', year: '1517', order: 2 },
        { letter: 'F', event: 'Huguenot financier Sir James Houblon becomes first Governor of the new Bank of England', year: '1694', order: 8 },
        { letter: 'G', event: 'King Edward VI charters London’s Dutch and French Protestant Stranger churches', year: '1550', order: 3 },
        { letter: 'H', event: 'Charles I hires Dutch engineer Cornelius Vermuyden to drain Hatfield Chase and the Fens', year: '1626', order: 5 },
      ],
      causeConsequenceRows: [
        { cause: '1. Sandwich’s medieval harbour silts up along the River Wantsum by the 1550s', prompt: 'Explain why town leaders petitioned Queen Elizabeth I in 1561 and what followed:', answer: 'Elizabeth’s Letters Patent invited Flemish Strangers whose ‘new draperies’ and market gardening revived Sandwich’s economy.' },
        { cause: '2. Nomadic Romani (‘Gypsy’) families live outside fixed parish poor-law and manor control', prompt: 'Explain how Tudor authorities responded across the Egyptians Acts of 1530, 1554, and 1562:', answer: 'Parliament criminalised itinerant ‘Egyptians’ with confiscation, deportation, or felony execution unless they settled.' },
        { cause: '3. Louis XIV billets brutal dragonnades on Protestant homes and revokes the Edict of Nantes (1685)', prompt: 'Explain how English monarchs, churches, and towns responded to Huguenot arrivals:', answer: 'Public collections under Royal Briefs raised £40,000+, funding Spitalfields, Soho, and Canterbury Huguenot workshops.' },
        { cause: '4. England establishes the East India Company (1600) and Royal African Company (1660/72)', prompt: 'Explain how chartered global trade changed who arrived in seventeenth-century English ports:', answer: 'Merchants brought Indian ayahs and lascars while Atlantic slave-trading shifted African arrivals from free Tudors toward bondage.' },
      ],
      titleRight: 'Paper 1 Section B Question 3 Comparison Drills (4 + 4 = 8 Marks)',
      drill1: {
        question: 'Explain one way in which the treatment of Flemish weavers in Sandwich (1561–1600) was similar to the treatment of Huguenot refugees in England (1685–1700). [4 marks]',
        wagoll: 'One clear similarity was active royal protection combined with freedom to worship in their own Protestant congregations. In 1561 Queen Elizabeth I issued Letters Patent granting Sandwich’s Flemish Strangers dedicated churches and rights to weave ‘new draperies’. Similarly, after 1685 Charles II, James II, and William III issued Royal Briefs raising over £40,000 and licensing dozens of French Huguenot churches across Spitalfields and Soho.',
      },
      drill2: {
        question: 'Explain one way in which the experience of migrants from Africa in sixteenth-century England was different from the experience of other minority migrant groups in sixteenth-century England. [4 marks]',
        wagoll: 'One sharp difference was their legal acceptance inside English courts, parishes, and waged trades. Migrants from Africa in sixteenth-century England—such as royal trumpeter John Blanke, salvage witness Jacques Francis, and silk-weaver Reasonable Blackman—worked freely for wages, testified in courts, and received Christian parish baptisms and burials. By contrast, Parliament singled out nomadic Gypsies under the Egyptians Acts (1530–62) for banishment or execution as vagrants.',
      },
    },
    miniMock: {
      title: 'Key Topic 2 Assessment: Migration in Early Modern England, c1500–c1700',
      q3: {
        stem: 'Explain one way in which the experience of Jewish communities in England in the 1650s–1690s was different from their experience in the late thirteenth century (1275–1290). [4 marks]',
        wagoll: 'One fundamental difference lay between state persecution ending in total expulsion versus growing religious toleration and commercial security. Between 1275 and 1290, Edward I barred Jews from moneylending under the Statute of Jewry, taxed them heavily, and expelled the entire community of ~3,000. By contrast, after Oliver Cromwell’s informal 1656 readmission, Sephardic Jews openly opened Creechurch Lane synagogue in London, acquired a burial ground, and kept royal protection under Charles II and William III.',
      },
      q4: {
        tariff: 'Question 4 &bull; Explain Why [12 Marks]',
        stem: 'Explain why Huguenot migrants made such a major impact on English industry, finance, and society in the late seventeenth century. [12 marks]',
        stimulus: ['Spitalfields silk weaving and luxury crafts', 'Royal Briefs and Protestant sympathy'],
        wagoll: 'First, Huguenots arrived with world-leading artisanal skills and capital across luxury textiles, paper, and precision instruments that transformed English manufacturing. Settling densely in Spitalfields, Canterbury, and Wandsworth after 1685, master weavers like James Leman introduced figured silk brocades, velvets, and ribbons that broke France’s luxury monopoly, while Huguenot craftsmen pioneered fine silverwork (Paul de Lamerie’s family tradition), watchmaking, glassblowing, and Henri Portal’s watermarked Bank of England paper.<br><br>Second, Huguenot merchants and financiers injected vital expertise and capital directly into England’s ‘Financial Revolution’. Drawing on international Calvinist family networks in Amsterdam and Geneva, Huguenot investors subscribed roughly £100,000 to help found the Bank of England in 1694—whose first Governor, Sir James Houblon, came from a prominent French-Flemish Protestant family.<br><br>Finally, generous royal and public welcome paired with tight-knit church institutions enabled rapid integration without social marginalisation. Royal Briefs raised over £40,000 in charitable relief alongside the French Hospital (‘La Providence’), while over thirty new French churches in London supported schools and mutual aid as English adopted the very word ‘refugee’.',
      },
    },
  },

  '18th_19th': {
    id: '18th_19th',
    keyTopicNum: 3,
    isHistoricEnv: false,
    totalPages: 16,
    dateRange: 'c1700–c1900',
    title: 'Migration in 18th- & 19th-Century Britain, c1700–c1900',
    subtitle: 'Industrialisation, Abolition, Lascars & Ayahs, Victorian Liverpool & the Jewish East End',
    runningFooterLeft: 'Pearson Edexcel GCSE History (1HI0/13) • Migrants in Britain, c800–present',
    runningFooterRight: 'Key Topic 3: Migration in 18th- & 19th-Century Britain, c1700–c1900',
    lessonIndices: [8, 9, 10, 11],
    anchorDates: [
      { date: '1772–1833', event: 'Somerset Ruling (1772); Equiano’s book (1789); Slave Trade &amp; Slavery Acts' },
      { date: '1826–1905', event: 'Victorian open-border era (no peacetime passports) until 1905 Aliens Act' },
      { date: '1845–52', event: 'Irish Great Famine brings 300,000+ via Liverpool; Dr Duncan appointed (1847)' },
      { date: '1855–57', event: 'Mary Seacole in Crimea (1855); Strangers’ Home Limehouse opens (1857)' },
      { date: '1881', event: 'Russian pogroms trigger 120,000+ Eastern European Jewish arrivals' },
      { date: '1901–02', event: 'Stepney British Brothers’ League campaigns against East End ‘aliens’' },
    ],
    cover: {
      imgRel: '/images/migrants_britain/l12_b1_petticoat_lane_phil_may_1897.jpg',
      isLandscape: false,
      alt: 'Phil May illustration in Punch’s Almanack for 1898 showing crowded Petticoat Lane garment stalls and East End Jewish traders in 1897',
      photographer: 'Philip May (Punch’s Almanack for 1898)',
      date: '1897',
      repository: 'Wikimedia Commons / Punch Archive (Public Domain)',
      heading: 'Ports of Empire, Famine & Petticoat Lane',
      para1: 'Victorian open borders (1826–1905) and industrial growth drew Irish famine refugees, German merchants, Clerkenwell Italians, African-Caribbean abolitionists, South Asian lascars and ayahs, and 120,000+ Jewish refugees fleeing Tsarist pogroms.',
      para2: 'In bustling port wards around Liverpool’s Albert Dock and London’s Petticoat Lane, newcomers built mutual-aid institutions while confronting cellar slums, Orientalist attitudes, and British Brothers’ League hostility.',
      title: '“Scene I — Petticoat Lane” — Punch’s Almanack Drawn by Phil May (1897)',
      discussionPrompt: 'Why did Britain keep completely open borders between 1826 and 1905 yet end the century campaigning for the 1905 Aliens Act?',
      hubUrl: `${HUB_BASE}/?view=lessons&unit=migrants_britain&lesson=lesson_9`,
    },
    centrefold: {
      subtitle: 'KEY TOPIC 3 MASTER TIMELINE (c1700–c1900)',
      titleLeft: 'Abolitionists, Open Borders, Irish Famine & Liverpool',
      titleRight: 'Lascars, Ayahs, Seacole & the Jewish East End',
      qrUrl: `${HUB_BASE}/?view=lessons&unit=migrants_britain`,
      leftBoxes: [
        { boxNum: 1, date: '1772–1833', title: 'Somerset, Sancho & Equiano', kt: 'KT 3.1/2', leftCue: '1772 Somerset Ruling', rightCue: 'Sons of Africa & 1807/1833', teacherLeft: 'Lord Mansfield ruled enslaved James Somerset could not be forcibly deported from England to Jamaica.', teacherRight: 'Ignatius Sancho (voter/writer) and Olaudah Equiano’s 1789 autobiography propelled 1807/1833 abolition.' },
        { boxNum: 2, date: '1826–1905', title: 'Open Borders & Exiles', kt: 'KT 3.1', leftCue: 'Zero Peacetime Passports', rightCue: 'Karl Marx & Mazzini in Soho', teacherLeft: 'Once Napoleonic Aliens Acts lapsed in 1826, Victorian Britain refused to expel or block foreign arrivals.', teacherRight: 'Political refugees like Karl Marx (Das Kapital, Soho/British Museum) and Giuseppe Mazzini worked freely.' },
        { boxNum: 3, date: '1845–1852', title: 'Great Famine & Navvies', kt: 'KT 3.1/2', leftCue: '1M+ Flee Potato Blight', rightCue: 'Canals, Railways & Sectarianism', teacherLeft: 'Starvation and evictions drove Irish families across to Liverpool, Glasgow, Manchester, and Cardiff.', teacherRight: 'Irish navvies dug Britain’s railways while facing anti-Catholic riots and hostile Punch cartoons.' },
        { boxNum: 4, date: '1847–1890s', title: 'Case Study: Liverpool', kt: 'KT 3.3', leftCue: 'Scotland Rd Cellars & Duncan', rightCue: 'Kru Sailors & Pitt St Chinatown', teacherLeft: 'Over 300,000 Irish arrivals in 1847 overwhelmed cellars, prompting Dr William Duncan’s public health appointment.', teacherRight: 'Blue Funnel steamships and Elder Dempster lines created thriving Chinese and West African sailor communities.' },
      ],
      rightBoxes: [
        { boxNum: 5, date: '1850s–1890s', title: 'Lascars, Ayahs & Seacole', kt: 'KT 3.1/2', leftCue: 'Limehouse & Hackney Homes', rightCue: 'Seacole & Orientalist Gaze', teacherLeft: 'Thousands of South Asian lascar seamen and Indian ayahs worked imperial routes, sheltered in Limehouse and Hackney.', teacherRight: 'Mary Seacole ran Crimea’s British Hotel (1855) while ‘Orientalist’ exhibitions exoticised Asian cultures.' },
        { boxNum: 6, date: '1858–1890s', title: 'German & Italian Settlers', kt: 'KT 3.1/2', leftCue: '1858 Jewish MP Relief & Germans', rightCue: 'Clerkenwell ‘Little Italy’', teacherLeft: 'Lionel de Rothschild entered Parliament (1858); German bakers, clerks, and chemists (Brunner Mond) thrived.', teacherRight: 'Italian organ-grinders, ice-cream vendors, and mosaic artisans built Clerkenwell around St Peter’s Church.' },
        { boxNum: 7, date: '1881–1900', title: 'Case Study: Jewish East End', kt: 'KT 3.3', leftCue: 'Russian Pogroms → Whitechapel', rightCue: 'Tailoring, JFS & Rothschild Flats', teacherLeft: 'Tsar Alexander II’s 1881 assassination sparked pogroms and May Laws, pushing 120,000+ Jews to Britain.', teacherRight: 'Subdividing coat workshops, Jewish Free School (4,000 pupils), and Anglo-Jewish self-help reshaped Stepney.' },
        { boxNum: 8, date: '1901–1903', title: 'British Brothers’ League', kt: 'KT 3.2/3', leftCue: '45,000 Petition Signatures', rightCue: 'Royal Commission on Alien Immig.', teacherLeft: 'Blaming East End Jews for ‘key-money’ rents and sweatshops, BBL rallies demanded border restrictions.', teacherRight: 'The 1903 Royal Commission paved the way directly for Parliament’s 1905 Aliens Act.' },
      ],
    },
    workout: {
      kicker: 'Key Topic 3 Consolidation • Chronology & Causation',
      titleLeft: 'Sequencing Industrial, Imperial & Refugee Migration (1772–1902)',
      specColLabel: 'Key Topic 3 Industrial/Imperial Event (c1700–c1900)',
      chronologyItems: [
        { letter: 'A', event: 'British Brothers’ League rallies in Stepney demand laws halting Eastern European Jewish immigration', year: '1901–02', order: 8 },
        { letter: 'B', event: 'Lord Mansfield’s Somerset ruling establishes that enslaved people cannot be forcibly removed from England', year: '1772', order: 1 },
        { letter: 'C', event: 'Potato blight triggers the Great Famine, driving over 300,000 Irish migrants through Liverpool in 1847 alone', year: '1845–47', order: 4 },
        { letter: 'D', event: 'Olaudah Equiano publishes his bestselling abolitionist Interesting Narrative across Britain', year: '1789', order: 2 },
        { letter: 'E', event: 'Jamaican-Scottish nurse Mary Seacole establishes the ‘British Hotel’ near Balaclava in the Crimea', year: '1855', order: 5 },
        { letter: 'F', event: 'Assassination of Tsar Alexander II unleashes pogroms across the Russian Pale of Settlement', year: '1881', order: 7 },
        { letter: 'G', event: 'Strangers’ Home for Asiatics, Africans and South Sea Islanders opens at West India Dock Road, Limehouse', year: '1857', order: 6 },
        { letter: 'H', event: 'Parliament abolishes slavery throughout the British Empire after decades of campaigning', year: '1833', order: 3 },
      ],
      causeConsequenceRows: [
        { cause: '1. Opening of the Suez Canal (1869) and steamship expansion multiply voyages from India and China', prompt: 'Explain the consequence for port districts such as Limehouse, Hackney, and Liverpool’s Pitt Street:', answer: 'Growing numbers of South Asian lascars, stranded Indian ayahs, and Chinese sailors formed permanent dockside communities.' },
        { cause: '2. Over 300,000 destitute Irish famine refugees land at Liverpool in 1847 amid damp cellar housing', prompt: 'Explain both the public-health reform and the social tensions triggered in Liverpool:', answer: 'Liverpool appointed Britain’s first Medical Officer of Health (Dr Duncan) while typhus fears and Orange–Green riots surged.' },
        { cause: '3. Established Anglo-Jewish leaders (Rothschilds, Montefiores) worry East End poverty will spark antisemitism', prompt: 'Explain the network of self-help and ‘anglicisation’ institutions built in Whitechapel and Spitalfields:', answer: 'They funded Rothschild Buildings model flats, the Jewish Soup Kitchen, Board of Guardians loans, and the 4,000-pupil JFS.' },
        { cause: '4. Edward Said’s concept of ‘Orientalism’: Victorian exhibitions and newspapers portray Asia as exotic yet inferior', prompt: 'Explain how imperial attitudes created contradictory treatment of South Asian migrants in Britain:', answer: 'Queen Victoria honoured munshi Abdul Karim while ordinary lascars received one-fifth white sailors’ pay and cramped quarters.' },
      ],
      titleRight: 'Paper 1 Section B Question 3 Comparison Drills (4 + 4 = 8 Marks)',
      drill1: {
        question: 'Explain one way in which the experience of Irish migrants in nineteenth-century Liverpool (c1845–1900) was similar to the experience of Jewish migrants in the East End of London in the late nineteenth century. [4 marks]',
        wagoll: 'One clear similarity was severe urban overcrowding paired with scapegoating for housing and job pressures. In Liverpool after 1845, impoverished Irish families crowded damp Scotland Road cellar dwellings and competed for casual dock shifts amid hostile press stereotypes. Similarly, in Whitechapel and Spitalfields after 1881, Russian Jewish families packed subdivided rookeries and tailoring workshops while the British Brothers’ League blamed them for high ‘key-money’ rents.',
      },
      drill2: {
        question: 'Explain one way in which the role of the government toward migration in c1826–1900 was different from the role of the monarchy in c1550–1700. [4 marks]',
        wagoll: 'One major difference lay between laissez-faire open borders without state direction versus targeted royal charters and religious regulation. Between 1550 and 1700, monarchs actively regulated newcomers through Letters Patent (Sandwich 1561), Royal Briefs for Huguenots, and restrictive Egyptians Acts. By contrast, between 1826 and 1900 Victorian governments enforced zero peacetime passport controls, neither funding refugees with state grants nor expelling a single person.',
      },
    },
    miniMock: {
      title: 'Key Topic 3 Assessment: Migration in 18th- & 19th-Century Britain, c1700–c1900',
      q3: {
        stem: 'Explain one way in which the economic contribution of Huguenot migrants (c1685–1700) was similar to the economic contribution of Jewish migrants in the East End of London (c1881–1900). [4 marks]',
        wagoll: 'One striking similarity was how both refugee communities transformed Spitalfields and East London’s clothing and textile trades. After 1685, French Huguenot master weavers turned Spitalfields into Europe’s leading centre of figured silk weaving. Similarly, in the same Spitalfields and Whitechapel streets after 1881, Russian and Polish Jewish tailors pioneered subdividing workshop production of affordable ready-made coats, boots, and garments.',
      },
      q4: {
        tariff: 'Question 4 &bull; Explain Why [12 Marks]',
        stem: 'Explain why Liverpool grew into such a major and diverse centre of migration during the nineteenth century. [12 marks]',
        stimulus: ['the Great Famine in Ireland (1845–52)', 'transatlantic and imperial steamship trade'],
        wagoll: 'First, Liverpool’s geographical proximity across the Irish Sea and cheap deck fares made it the primary landing port for over a million Irish refugees fleeing the Great Famine of 1845–52. When potato blight ruined subsistence plots and landlords evicted tenant families, steam packets carried destitute arrivals into Clarence Dock for a few shillings; while many re-embarked for America, tens of thousands settled permanently around Vauxhall and Scotland Road so that by 1851 over twenty-two per cent of Liverpool’s population was Irish-born.<br><br>Second, Liverpool’s vast expansion of wet docks—from Albert Dock (1846) along seven miles of Mersey quays—generated relentless demand for casual manual labour, ship-repairers, and warehousing crews. Handling raw Lancashire cotton imports and global manufactured exports required thousands of daily dockers, carters, and coal-heavers alongside Welsh builders, Scottish engineers, and European transmigrants.<br><br>Finally, global imperial shipping lines anchored permanent Black, South Asian, and Chinese maritime communities inside Victorian Liverpool. Elder Dempster’s West African palm-oil steamers employed skilled Kru seamen from Sierra Leone and Liberia; Indian lascars crewed eastern freighters; and Alfred Holt’s Blue Funnel Line sailing to Shanghai and Hong Kong established Pitt Street as Europe’s oldest Chinatown.',
      },
    },
  },

  modern: {
    id: 'modern',
    keyTopicNum: 4,
    isHistoricEnv: false,
    totalPages: 16,
    dateRange: 'c1900–present',
    title: 'Migration in Modern Britain, c1900–present',
    subtitle: '1905 Aliens Act, World Wars, Windrush & NHS, Race Relations Acts, 1963 Bristol & Leicester',
    runningFooterLeft: 'Pearson Edexcel GCSE History (1HI0/13) • Migrants in Britain, c800–present',
    runningFooterRight: 'Key Topic 4: Migration in Modern Britain, c1900–present',
    lessonIndices: [12, 13, 14, 15],
    anchorDates: [
      { date: '1905', event: 'Aliens Act ends Victorian open-border immigration system' },
      { date: '1938–47', event: 'Kindertransport (~10,000 children); 1947 Polish Resettlement Act' },
      { date: 'June 1948', event: 'British Nationality Act (CUKC); HMT Empire Windrush docks at Tilbury' },
      { date: '1962–71', event: 'Commonwealth Immigrants Acts (1962, 1968) &amp; 1971 ‘patrial’ rule' },
      { date: '1963–76', event: 'Bristol Bus Boycott victory (1963); Race Relations Acts (1965, 1968, 1976)' },
      { date: '1972 &amp; 2004', event: 'Ugandan Asian arrivals in Leicester (1972); EU A8 free movement (2004)' },
    ],
    cover: {
      imgRel: '/images/migrants_britain/unit_cover_hmt_empire_windrush.jpg',
      isLandscape: true,
      alt: 'Royal Navy photograph of troopship HMT Empire Windrush at sea, which brought post-war Caribbean citizens to Tilbury Docks on 22 June 1948',
      photographer: 'Royal Navy Official Photographer',
      date: 'c1948',
      repository: 'Imperial War Museums (Public Domain)',
      heading: 'Citizenship, Rebuilding & Equal Rights',
      para1: 'From the 1905 Aliens Act through two World Wars, post-1948 NHS and transport recruitment, Ugandan Asian arrivals in Leicester, and 2004 EU migration, the twentieth century transformed British citizenship and border law.',
      para2: 'Migrant communities and civil-rights pioneers countered ‘colour bars’ through landmarks such as the 1963 Bristol Bus Boycott and Jayaben Desai’s Grunwick strike, driving the 1965, 1968, and 1976 Race Relations Acts.',
      title: 'HMT Empire Windrush at Sea — Tilbury Arrival, 22 June 1948',
      discussionPrompt: 'Why did British governments actively recruit Commonwealth workers after 1948 yet pass increasingly strict immigration controls from 1962 onward?',
      hubUrl: `${HUB_BASE}/?view=lessons&unit=migrants_britain&lesson=lesson_13`,
    },
    centrefold: {
      subtitle: 'KEY TOPIC 4 MASTER TIMELINE (c1900–PRESENT)',
      titleLeft: '1905 Aliens Act, World Wars, Windrush & the NHS',
      titleRight: '1963 Bristol Boycott, Race Relations Acts, Leicester & EU',
      qrUrl: `${HUB_BASE}/?view=lessons&unit=migrants_britain`,
      leftBoxes: [
        { boxNum: 1, date: '1905–1919', title: 'Aliens Act & WWI Shock', kt: 'KT 4.1/2', leftCue: '1905 Aliens Act Ends Open Door', rightCue: 'Belgians, Internment & 1919 Riots', teacherLeft: 'Immigration officers could refuse ‘undesirable’ or destitute steerage passengers while keeping a refugee clause.', teacherRight: 'WWI brought 250,000 Belgians alongside German internment (Isle of Man) and 1919 racist port riots in Cardiff/Liverpool.' },
        { boxNum: 2, date: '1936–1947', title: 'Cable St, Kindertransport & Poles', kt: 'KT 4.1/2', leftCue: '1936 Cable St & ~10k Children', rightCue: '1947 Polish Resettlement Act', teacherLeft: '100,000 East Enders blocked Mosley’s BUF (1936); Britain admitted ~10,000 Jewish Kindertransport children (1938–39).', teacherRight: 'Around 150,000 Polish Armed Forces veterans and families settled permanently under the 1947 Act.' },
        { boxNum: 3, date: 'JUNE–JULY 1948', title: 'Nationality Act, Windrush & NHS', kt: 'KT 4.1/2', leftCue: 'CUKC Citizenship & Tilbury', rightCue: 'NHS & Transport Recruitment', teacherLeft: 'The 1948 BNA confirmed equal citizenship across Empire/Commonwealth as HMT Empire Windrush docked on 22 June.', teacherRight: 'Severe labour shortages led the NHS, London Transport, and textile mills to recruit in the Caribbean and South Asia.' },
        { boxNum: 4, date: 'APR–AUG 1963', title: 'Case Study: Bristol Bus Boycott', kt: 'KT 4.3', leftCue: 'Guy Bailey Refused Interview', rightCue: 'WIDC & Stephenson End Colour Bar', teacherLeft: 'Bristol Omnibus Co. operated a TGWU-backed colour bar refusing Black drivers and conductors.', teacherRight: 'Four months of boycott led by Hackett, Henry, Bailey, and Stephenson forced total victory on 28 August 1963.' },
      ],
      rightBoxes: [
        { boxNum: 5, date: '1962–1971', title: 'Commonwealth Immigration Controls', kt: 'KT 4.1', leftCue: '1962 Vouchers & 1968 Kenyan Act', rightCue: '1971 ‘Patrial’ Immigration Act', teacherLeft: 'Work vouchers (1962) and UK-ancestry rules (1968) restricted New Commonwealth British passport-holders.', teacherRight: 'The 1971 Act replaced automatic right of abode with ‘patrial’ status and temporary work permits.' },
        { boxNum: 6, date: '1965–1978', title: 'Race Relations Acts & Grunwick', kt: 'KT 4.2', leftCue: '1965, 1968 & 1976 Equality Laws', rightCue: 'Powell (1968), NF & Jayaben Desai', teacherLeft: 'Outlawed public discrimination (1965), housing/job bars (1968), and indirect racism via the CRE (1976).', teacherRight: 'Countered Enoch Powell’s 1968 speech and NF marches while Jayaben Desai led the 1976–78 Grunwick strike.' },
        { boxNum: 7, date: '1945–1980s', title: 'Case Study: Asians in Leicester', kt: 'KT 4.3', leftCue: '1972 Idi Amin Ugandan Expulsion', rightCue: 'Hosiery Revival & Golden Mile', teacherLeft: 'Despite Leicester Council’s Uganda Argus warning advert, thousands of Ugandan Asian families settled in Highfields/Belgrave.', teacherRight: 'Family businesses revived empty textile mills and turned Belgrave Road into Britain’s vibrant ‘Golden Mile’.' },
        { boxNum: 8, date: '1973–2020', title: 'EU Free Movement & Brexit', kt: 'KT 4.1', leftCue: '2004 A8 Eastern European Wave', rightCue: 'Syrian/Ukrainian Refuge & Points', teacherLeft: 'Joining the EEC (1973) and opening labour markets to 8 Eastern European states in 2004 brought Polish/Baltic workers nationwide.', teacherRight: 'Post-2016 Brexit introduced a global points-based system alongside Syrian, Hong Kong BNO, and Ukrainian humanitarian schemes.' },
      ],
    },
    workout: {
      kicker: 'Key Topic 4 Consolidation • Chronology & Causation',
      titleLeft: 'Sequencing Modern Laws, Civil Rights & Case Studies (1905–2004)',
      specColLabel: 'Key Topic 4 Modern Britain Event (c1900–present)',
      chronologyItems: [
        { letter: 'A', event: 'Eight Eastern European nations (A8) join the EU with immediate right to work in Britain', year: '2004', order: 8 },
        { letter: 'B', event: 'Parliament passes the Aliens Act, ending Victorian open-border immigration', year: '1905', order: 1 },
        { letter: 'C', event: 'Bristol Bus Boycott forces Bristol Omnibus Company to abolish its colour bar', year: 'Apr–Aug 1963', order: 5 },
        { letter: 'D', event: 'Kindertransport rescue brings nearly 10,000 mostly Jewish children from Nazi territory', year: '1938–39', order: 2 },
        { letter: 'E', event: 'Idi Amin expels Ugandan Asians, accelerating South/East African Asian settlement in Leicester', year: 'Aug 1972', order: 7 },
        { letter: 'F', event: 'British Nationality Act confirms CUKC status as HMT Empire Windrush docks at Tilbury', year: 'June 1948', order: 4 },
        { letter: 'G', event: 'First Race Relations Act bans racial discrimination in public places and creates Race Relations Board', year: '1965', order: 6 },
        { letter: 'H', event: 'Polish Resettlement Act funds housing and work for ~150,000 Polish Armed Forces veterans', year: '1947', order: 3 },
      ],
      causeConsequenceRows: [
        { cause: '1. Post-1945 reconstruction and the July 1948 launch of the NHS create severe labour shortages', prompt: 'Explain how British public services actively recruited across the Caribbean and South Asia:', answer: 'London Transport opened Barbados offices (1956) and the NHS recruited thousands of Caribbean nurses and South Asian doctors.' },
        { cause: '2. Bristol Omnibus Company cancels qualified applicant Guy Bailey’s interview upon learning he is Black (1963)', prompt: 'Explain both the local victory in August 1963 and the wider national legislative consequence in 1965:', answer: 'Four months of boycott ended Bristol’s bus colour bar and directly influenced Harold Wilson’s 1965 Race Relations Act.' },
        { cause: '3. Ugandan dictator Idi Amin gives 60,000+ Asian residents 90 days to leave Uganda (August 1972)', prompt: 'Explain why Leicester Council’s newspaper advert backfired and how newcomers transformed Leicester:', answer: 'Publicity highlighted Leicester’s existing Gujarati networks; families revived derelict hosiery mills and Belgrave Road.' },
        { cause: '4. Enoch Powell’s April 1968 ‘Rivers of Blood’ speech and 1970s National Front marches inflame racial tension', prompt: 'Explain how migrant communities and allies resisted workplace exploitation and street fascism:', answer: 'South Asian women led by Jayaben Desai struck at Grunwick (1976–78) while Rock Against Racism and ANL countered the NF.' },
      ],
      titleRight: 'Paper 1 Section B Question 3 Comparison Drills (4 + 4 = 8 Marks)',
      drill1: {
        question: 'Explain one way in which the government’s response to refugees from Europe after the Second World War (1947) was different from its response to Commonwealth citizens from Africa in 1968. [4 marks]',
        wagoll: 'One sharp difference lay between state-funded settlement legislation and emergency legislation restricting entry. Under the 1947 Polish Resettlement Act, Parliament funded hostels, language classes, and employment to help ~150,000 Polish soldiers and families settle permanently in Britain. By contrast, when Kenyan Asians holding UK passports fled Africanisation policies in 1968, Parliament rushed through the Commonwealth Immigrants Act 1968 within days to strip non-‘patrial’ citizens of automatic entry.',
      },
      drill2: {
        question: 'Explain one way in which the impact of Flemish weavers on sixteenth-century Sandwich was similar to the impact of Asian migrants on Leicester in the 1970s. [4 marks]',
        wagoll: 'One clear similarity was how skilled refugee families revitalised a struggling local urban economy through textile and commercial enterprise. After 1561, Flemish Protestant refugees revived Sandwich’s silted port economy by introducing lucrative ‘new draperies’ and market gardening. Similarly, after 1972 East African Asian families bought vacant hosiery and knitwear factories in Leicester and transformed run-down Belgrave Road into the thriving ‘Golden Mile’.',
      },
    },
    miniMock: {
      title: 'Key Topic 4 Assessment: Migration in Modern Britain, c1900–present',
      q3: {
        stem: 'Explain one way in which the reasons for Jewish migration to Britain in 1938–39 were similar to the reasons for Jewish migration to Britain in 1881–1905. [4 marks]',
        wagoll: 'One powerful similarity was flight as refugees escaping state-backed antisemitic violence and persecution in mainland Europe. Between 1881 and 1905, over 120,000 Russian and Polish Jews fled Tsarist pogroms and the restrictive 1882 May Laws across the Pale of Settlement. Similarly, in 1938–39 following Nazi Germany’s November Pogrom (Kristallnacht) and Nuremberg persecution, nearly 10,000 Jewish children were sent to Britain via the Kindertransport for physical survival.',
      },
      q4: {
        tariff: 'Question 4 &bull; Explain Why [12 Marks]',
        stem: 'Explain why Asian migrants were able to establish a thriving, influential community in Leicester from 1945 onward. [12 marks]',
        stimulus: ['arrival of Ugandan Asians in 1972', 'hosiery factories and Belgrave Road businesses'],
        wagoll: 'First, post-war industrial demand in Leicester’s hosiery, knitwear, and footwear factories attracted early Punjabi and Gujarati workers from India and Pakistan in the 1950s–60s, laying down vital kinship, housing, and religious networks in Highfields and Spinney Hills before larger East African arrivals began.<br><br>Second, the arrival of thousands of Kenyan and Ugandan Asians—especially after Idi Amin’s 90-day expulsion order in August 1972—injected exceptional commercial experience, professional qualifications, and English-speaking family enterprise. Ironically, Leicester City Council’s September 1972 advert in the <em>Uganda Argus</em> warning refugees away only advertised that Leicester already possessed established Gujarati temples, mosques, and schools, drawing ~10,000 Ugandan Asians by the end of the 1970s.<br><br>Finally, Asian entrepreneurs pooled family capital and long hours to rescue derelict inner-city textile mills and transform decaying Belgrave Road into the celebrated ‘Golden Mile’ of sari emporia, goldsmiths, and restaurants—turning initial council hostility into civic pride, Asian city councillors, and Europe’s largest Diwali street celebrations outside India.',
      },
    },
  },

  notting_hill: {
    id: 'notting_hill',
    keyTopicNum: 5,
    isHistoricEnv: true,
    totalPages: 20,
    dateRange: 'c1948–c1970',
    title: 'Notting Hill, c1948–c1970 (Historic Environment)',
    subtitle: 'HMOs & Rachman • Portobello & All Saints Rd • 1958 Riots & Kelso Cochrane • Carnival & Mangrove Nine',
    runningFooterLeft: 'Pearson Edexcel GCSE History (1HI0/13) • Paper 1 Section A Historic Environment',
    runningFooterRight: 'Notting Hill, c1948–c1970 (4p-per-Enquiry Blueprint • Sources & Follow-Up)',
    lessonIndices: [16, 17, 18, 19],
    anchorDates: [
      { date: '1957', event: 'Rent Act creates furnished-room loophole exploited by Peter Rachman' },
      { date: 'Aug–Sept 1958', event: 'Notting Hill Racial Riots; Justice Salmon jails 9 attackers for 4 years' },
      { date: 'Jan &amp; May 1959', event: 'Claudia Jones’s St Pancras Carnival (Jan); Kelso Cochrane murder (17 May)' },
      { date: '1963', event: 'Rev. Bruce Kenrick founds Notting Hill Housing Trust (NHHT)' },
      { date: 'Sept 1966', event: 'Rhaune Laslett’s Notting Hill Fayre &amp; Henderson’s steelband march' },
      { date: 'Aug–Dec 1970', event: 'Mangrove Nine march (9 Aug) &amp; 55-day Old Bailey riot acquittals' },
    ],
    cover: {
      imgRel: '/images/migrants_britain/l17_banner_portobello_road_market_notting_hill.jpg',
      isLandscape: true,
      alt: 'Busy street market scene along Portobello Road in Notting Hill, North Kensington W11',
      photographer: 'Cristian Bortes',
      date: '2008 (depicting c1950s–present corridor)',
      repository: 'Wikimedia Commons (CC BY 2.0)',
      heading: 'Slums, Resilience & Civil Rights in W11',
      para1: 'After 1948, colour bars and Kensington’s five-year council residency rule steered Caribbean newcomers into crowded Victorian terraces around Colville, Golborne, and Portobello Road—where landlords like Peter Rachman exploited the 1957 Rent Act.',
      para2: 'Residents fought back through ‘pardner’ savings pools, Bruce Kenrick’s 1963 Housing Trust, basement sound systems, the 1959/1966 Carnival, solidarity after Kelso Cochrane’s 1959 murder, and the 1970 Mangrove Nine Old Bailey victory.',
      title: 'Portobello Road Market, Notting Hill W11 — Heartbeat of the Community',
      discussionPrompt: 'How did W11’s Caribbean community transform overcrowded slum streets into an enduring hub of Carnival and British civil rights?',
      hubUrl: `${HUB_BASE}/?view=lessons&unit=migrants_britain&lesson=lesson_17`,
    },
    spineNodes: [
      { num: 1, date: '1948–1957', title: 'Caribbean Arrival & Colville HMOs', kt: 'KT 5.1', leftCue: '‘No Coloureds’ & 5-Yr Council Rule', rightCue: 'Subdivided Terraces & Shared Taps', teacherLeft: 'Private colour bars and Kensington’s 5-year residency barrier pushed Black workers into Colville and Golborne rooms.', teacherRight: 'Victorian four-storey houses held 20–30 tenants sharing one cold basement tap and unbolted yard toilet.' },
      { num: 2, date: '1957–1963', title: 'Peter Rachman & Bruce Kenrick’s NHHT', kt: 'KT 5.1', leftCue: '1957 Rent Act Furnished Loophole', rightCue: 'Dec 1963 NHHT Fair-Rent Homes', teacherLeft: 'Peter Rachman intimidated controlled white tenants out, charging Black families £4–£6 for damp ‘furnished’ rooms.', teacherRight: 'Minister Bruce Kenrick raised £7,000+ to found NHHT in Dec 1963, converting slums for ~1,000 residents.' },
      { num: 3, date: '1950s–1968', title: 'Portobello Rd, ‘Pardner’ & All Saints Rd', kt: 'KT 5.1', leftCue: 'Weekly Sou-Sou Savings Pools', rightCue: 'Shebeens, Calypso, Ska & Mangrove', teacherLeft: 'Excluded from bank loans, 20 neighbours pooled £5 ‘hands’ to buy W11 leases and patronised Portobello market.', teacherRight: 'Count Suckle’s sound systems, cafes, and Frank Crichlow’s El Rio & Mangrove (1968) anchored W11 culture.' },
      { num: 4, date: 'AUG–SEPT 1958', title: 'Notting Hill Racial Riots', kt: 'KT 5.1', leftCue: 'Latimer/Bramley Rd Teddy Boy Mobs', rightCue: 'Blenheim Cres Defence & Justice Salmon', teacherLeft: 'Seven nights of white mob violence hit Black homes around Bramley Road; residents organised community defence.', teacherRight: 'Justice Salmon jailed 9 white attackers for 4 years, while police denied racism and arrested Black defenders.' },
      { num: 5, date: 'MAY–OCT 1959', title: 'Kelso Cochrane & Oswald Mosley Defeated', kt: 'KT 5.1', leftCue: '17 May Murder & Police ‘Robbery’ Claim', rightCue: '1,200 Mourners & 8.1% Mosley Defeat', teacherLeft: 'Antiguan carpenter Kelso Cochrane’s unsolved Southam St murder exposed police denial despite WDL slogans.', teacherRight: '1,200 Black and white mourners marched to Kensal Green; voters humiliated fascist Mosley in October 1959.' },
      { num: 6, date: '1959–DEC 1970', title: 'Carnival Roots & The Mangrove Nine Trial', kt: 'KT 5.1/2', leftCue: 'Claudia Jones (1959) & Laslett (1966)', rightCue: '12 Raids → 55-Day Old Bailey Victory', teacherLeft: 'Jones’s 1959 indoor Carnival and Laslett/Henderson’s 1966 street Fayre turned W11 into Britain’s Carnival capital.', teacherRight: 'After 12 empty raids and a 9 Aug 1970 march, all Mangrove Nine won riot acquittals and exposed Met Police prejudice.' },
    ],
  },
};

function buildLessonConfig(lesson, globalIdx, idxInKt, ktNum, eraMeta) {
  const code = `KT ${ktNum}.${idxInKt + 1}`;
  const isSecA = ktNum === 5;
  const startPage = isSecA ? 4 + idxInKt * 4 : idxInKt === 3 ? 10 : 2 + idxInKt * 2;
  const endPage = isSecA ? startPage + 3 : startPage + 1;
  const pages = `pp. ${startPage}–${endPage}`;
  const textbookPages = `pp. ${4 + idxInKt * 2}–${5 + idxInKt * 2}`;
  const subTitle = lesson.title
    .replace(/^(?:KT|Key Topic)\s*\d+(?:\.\d+)?(?:[–-]\d+(?:\.\d+)?)?\s*:?\s*/i, '')
    .trim();
  const qs = (lesson.exam_practice && lesson.exam_practice.questions) || [];
  const provPill = PROVENANCE_PILL_ROTATION[idxInKt % PROVENANCE_PILL_ROTATION.length];

  const stages = (lesson.workbook_stages || []).map((st, sIdx) => ({
    step: sIdx + 1,
    date: st.date || st.dates || '',
    theme: st.theme || '',
    question: st.questionHeading || st.question,
  }));

  if (isSecA) {
    const q1 = qs.find((q) => q.type === 'features_4m' || q.marks === 4) || {};
    const q2a = qs.find((q) => q.type === 'utility_8m' || q.marks === 8) || {};
    const q2b = qs.find((q) => q.type === 'followup_4m') || qs[2] || {};
    const feats = q1.features || [];
    const extra = NOTTING_HILL_4P_EXTRAS[lesson.id];

    const q2aSrcA = (q2a.sources && q2a.sources[0]) || {};
    const q2aSrcB = (q2a.sources && q2a.sources[1]) || {};

    return {
      isHistoricEnv: true,
      code,
      startPage,
      endPage,
      pages,
      lessonId: lesson.id,
      inquiryQuestion: lesson.enquiry || lesson.enquiry_question,
      subTitle,
      textbookPages,
      provPill,
      spineMode: lesson.spine_mode || 'chronological',
      stages,
      vocabBank: getShuffledVocab10(globalIdx),
      sourceA: {
        id: q2aSrcA.id,
        title: q2aSrcA.title || 'Source A',
        provenance: q2aSrcA.citation || q2aSrcA.provenance || '',
        caption: q2aSrcA.caption || '',
        image: q2aSrcA.image || q2aSrcA.src || null,
        text: stripTags(q2aSrcA.content || q2aSrcA.text || ''),
      },
      sourceB: {
        id: q2aSrcB.id,
        title: q2aSrcB.title || 'Source B',
        provenance: q2aSrcB.citation || q2aSrcB.provenance || '',
        image: q2aSrcB.image || q2aSrcB.src || null,
        text: stripTags(q2aSrcB.content || q2aSrcB.text || ''),
      },
      q1: {
        intro: 'Describe one feature of each aspect of Notting Hill, c1948–c1970:',
        partA: `Describe one feature of ${feats[0] ? feats[0].name : 'aspect 1'}. [2 marks]`,
        partB: `Describe one feature of ${feats[1] ? feats[1].name : 'aspect 2'}. [2 marks]`,
        partC: extra.partC,
        features: [
          ...feats.slice(0, 2),
          { name: extra.partCName, answer: extra.partCAnswer },
        ],
        model: q1.model || '',
      },
      q2a: {
        stem: `${cleanQuestionStem(q2a.question || '')} [8 marks]`,
        model: q2a.model || '',
      },
      q2b: {
        stem: `${cleanQuestionStem(q2b.question || '')} [4 marks]`,
        model: q2b.model || '',
        followUpParts: q2b.followUpParts || [],
      },
      followUpC: extra.followUpC,
      followUpD: extra.followUpD,
      extended: { extType: 'Q2', extLabel: 'Q2(a)+2(b)', marks: 16 },
    };
  }

  const q3 = qs.find((q) => q.marks === 4 || /similarity|difference/i.test(q.type || '')) || {};
  const q4 = qs.find((q) => q.marks === 12 || /explain/i.test(q.type || '')) || null;
  const q5 = qs.find((q) => q.marks === 16 || /evaluative/i.test(q.type || '')) || null;
  const chosenExt = q5 || q4 || {};
  const isEval = Boolean(q5);

  return {
    isHistoricEnv: false,
    code,
    startPage,
    endPage,
    pages,
    lessonId: lesson.id,
    inquiryQuestion: lesson.enquiry || lesson.enquiry_question,
    subTitle,
    textbookPages,
    provPill,
    spineMode: lesson.spine_mode || 'chronological',
    stages,
    vocabBank: getShuffledVocab10(globalIdx),
    q3: {
      isDifference: /different/i.test(q3.question || ''),
      question: `${cleanQuestionStem(q3.question || '')} [4 marks]`,
      wagoll: q3.model || '',
    },
    extended: isEval
      ? {
          type: 'evaluative_16',
          marks: 20,
          extType: 'Q5',
          extLabel: 'Q5 Essay',
          scoreBoxText: 'Mark: &nbsp;&nbsp;&nbsp; / 16 &nbsp;+&nbsp; SPaG: &nbsp;&nbsp; / 4',
          tariff: 'Question 5 &bull; How Far Do You Agree? (25 mins &bull; 16m + 4 SPaG)',
          stem: `${cleanQuestionStem(chosenExt.question)} [16 marks + 4 marks SPaG]`,
          stimulus: chosenExt.stimulus || chosenExt.bullet_points || [],
          wagoll: chosenExt.model || '',
        }
      : {
          type: 'explain_12',
          marks: 12,
          extType: 'Q4',
          extLabel: 'Q4 Why',
          scoreBoxText: 'Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 12',
          tariff: 'Question 4 &bull; Explain Why (18 mins &bull; 12 Marks)',
          stem: `${cleanQuestionStem(chosenExt.question)} [12 marks]`,
          stimulus: chosenExt.stimulus || chosenExt.bullet_points || [],
          wagoll: chosenExt.model || '',
        },
  };
}

// ============================================================================
// PAGE 1: SPLIT-COLUMN COLOUR FRONT COVER (WESTERN FRONT STANDARD — ZERO SIDEBARS)
// ============================================================================
function renderMbFrontCover(booklet, imgMap) {
  const c = booklet.cover;
  const coverB64 = imgMap[c.imgRel];
  const specBox = buildOption13SpecBox(booklet.keyTopicNum);
  const totalPages = booklet.totalPages;
  const paperSec = booklet.isHistoricEnv
    ? 'Paper 1 Section A: Historic Environment'
    : 'Paper 1 Section B: Thematic Study';
  const guideHeader = booklet.isHistoricEnv
    ? 'Paper 1 Section A Exam Guide &bull; 16 Marks &bull; 25 Mins'
    : 'Paper 1 Section B Exam Guide &bull; 36 Marks &bull; 50 Mins';

  const specRowsHtml = specBox.subtopics
    .map((sub, sIdx) => {
      const hdr = `
        <tr class="spec-chk-subrow" style="background: #f1f5f9; border-bottom: 1px solid #cbd5e1; border-top: ${sIdx > 0 ? '1.1px solid #0f284e' : 'none'};">
          <td colspan="3" class="spec-chk-subhdr" style="padding: 3.5px 9px; font-family: 'Inter', sans-serif; font-size: 8.2pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.35px; color: #0f284e;">
            ${booklet.keyTopicNum}.${sIdx + 1} &bull; ${esc(sub.title)}
          </td>
        </tr>`;
      const items = (sub.items || [])
        .map(
          (pt) => `
        <tr style="border-bottom: 0.75px solid #e2e8f0; background: #ffffff;">
          <td class="spec-chk-item" style="padding: 3.5px 9px; font-family: 'Inter', sans-serif; font-size: 9.0pt; line-height: 1.24; color: #0f172a; border-right: 1px solid #cbd5e1;">${esc(pt)}</td>
          <td style="width: 48px; text-align: center; vertical-align: middle; border-right: 1px solid #cbd5e1;"><div class="spec-chk-box" style="width: 12px; height: 12px; border: 1.4px solid #0f284e; border-radius: 1.5px; margin: 0 auto; background: #ffffff;"></div></td>
          <td style="width: 48px; text-align: center; vertical-align: middle;"><div class="spec-chk-box" style="width: 12px; height: 12px; border: 1.4px solid #0f284e; border-radius: 1.5px; margin: 0 auto; background: #ffffff;"></div></td>
        </tr>`,
        )
        .join('');
      return hdr + items;
    })
    .join('');

  const guideCardsHtml = booklet.isHistoricEnv
    ? `
      <div style="background: #ffffff; border: 1.2px solid #cbd5e1; border-top: 2.8px solid #0284c7; border-radius: 3px; padding: 5px 7px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
          <span style="background: #0f172a; color: #38bdf8; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; padding: 1px 5px; border-radius: 2px;">Q1 &bull; 4 MARKS</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; color: #0369a1;">5 mins</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.5pt; font-weight: 900; color: #0f172a; margin-bottom: 2px;">Describe Two Features</div>
        <div style="font-family: 'Inter', sans-serif; font-size: 7.8pt; line-height: 1.26; color: #1e293b;">Two separate 2-mark features (1a &amp; 1b). Name 1 valid feature and add 1 sentence of specific W11 detail each.</div>
      </div>
      <div style="background: #ffffff; border: 1.2px solid #cbd5e1; border-top: 2.8px solid #2563eb; border-radius: 3px; padding: 5px 7px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
          <span style="background: #0f172a; color: #60a5fa; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; padding: 1px 5px; border-radius: 2px;">Q2(a) &bull; 8 MARKS</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; color: #1d4ed8;">12 mins</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.5pt; font-weight: 900; color: #0f172a; margin-bottom: 2px;">How Useful Are Sources A &amp; B?</div>
        <div style="font-family: 'Inter', sans-serif; font-size: 7.8pt; line-height: 1.26; color: #1e293b;">Evaluate both sources using content, provenance (nature, origin, purpose), and own W11 knowledge.</div>
      </div>
      <div style="background: #ffffff; border: 1.2px solid #cbd5e1; border-top: 2.8px solid #d97706; border-radius: 3px; padding: 5px 7px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
          <span style="background: #0f172a; color: #fbbf24; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; padding: 1px 5px; border-radius: 2px;">Q2(b) &bull; 4 MARKS</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; color: #b45309;">8 mins</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.5pt; font-weight: 900; color: #0f172a; margin-bottom: 2px;">Follow-Up Enquiry</div>
        <div style="font-family: 'Inter', sans-serif; font-size: 7.8pt; line-height: 1.26; color: #1e293b;">Pick 1 detail from the source, ask a linked question, name a specific archive, and explain how it helps.</div>
      </div>`
    : `
      <div style="background: #ffffff; border: 1.2px solid #cbd5e1; border-top: 2.8px solid #0284c7; border-radius: 3px; padding: 5px 7px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
          <span style="background: #0f172a; color: #38bdf8; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; padding: 1px 5px; border-radius: 2px;">Q3 &bull; 4 MARKS</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; color: #0369a1;">5 mins</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.5pt; font-weight: 900; color: #0f172a; margin-bottom: 2px;">Similarity or Difference</div>
        <div style="font-family: 'Inter', sans-serif; font-size: 7.9pt; line-height: 1.26; color: #1e293b;">Explain one clear similarity or difference across two eras, supporting BOTH periods with exact detail.</div>
      </div>
      <div style="background: #ffffff; border: 1.2px solid #cbd5e1; border-top: 2.8px solid #0f766e; border-radius: 3px; padding: 5px 7px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
          <span style="background: #0f172a; color: #5eead4; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; padding: 1px 5px; border-radius: 2px;">Q4 &bull; 12 MARKS</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; color: #0f766e;">18 mins</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.5pt; font-weight: 900; color: #0f172a; margin-bottom: 2px;">Explain Why (Causation)</div>
        <div style="font-family: 'Inter', sans-serif; font-size: 7.9pt; line-height: 1.26; color: #1e293b;">Write 3 PEEL paragraphs explaining why change or continuity happened, adding own knowledge beyond stimulus.</div>
      </div>
      <div style="background: #ffffff; border: 1.2px solid #cbd5e1; border-top: 2.8px solid #b91c1c; border-radius: 3px; padding: 5px 7px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
          <span style="background: #0f172a; color: #fca5a5; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; padding: 1px 5px; border-radius: 2px;">Q5/Q6 &bull; 16m + 4</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; color: #b91c1c;">30 mins</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.5pt; font-weight: 900; color: #0f172a; margin-bottom: 2px;">Verdict Essay (+ SPaG)</div>
        <div style="font-family: 'Inter', sans-serif; font-size: 7.9pt; line-height: 1.26; color: #1e293b;">Choose Q5 or Q6. Weigh the stated factor against rival factors across the era to reach a sustained judgement.</div>
      </div>`;

  const imgColW = booklet.isHistoricEnv ? '72mm' : c.isLandscape ? '84mm' : '64mm';
  const heroBoxH = booklet.isHistoricEnv ? '64mm' : c.isLandscape ? '76mm' : '84mm';
  const titlePt = booklet.title.length > 50 ? '17.6pt' : '18.8pt';

  return `
  <div class="page page-container recto-page" id="page-1">
    <div class="page-body-full" style="display: flex; flex-direction: column; justify-content: space-between; height: 100%; gap: ${booklet.isHistoricEnv ? '3.5px' : '4.5px'};">

      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #0f284e; padding-bottom: 3px; flex-shrink: 0;">
        <span data-department-name="The History Department" style="font-family: 'Inter', sans-serif; font-size: 8.6pt; font-weight: 900; letter-spacing: 0.5px; text-transform: uppercase; color: #0f284e;">
          <span class="school-brand-target">The History Department</span> &bull; The History Revision Hub
        </span>
        <span style="font-family: 'Inter', sans-serif; font-size: 8.2pt; font-weight: 800; text-transform: uppercase; color: #0f284e;">
          Edexcel GCSE (1HI0/13) &bull; ${paperSec}
        </span>
      </div>

      <div style="padding: 1px 0 2px 0; flex-shrink: 0;">
        <div style="display: grid; grid-template-columns: 2.2fr 1.1fr 1.3fr; gap: 16px; font-family: 'Inter', sans-serif; font-size: 8.2pt;">
          <div style="display: flex; align-items: baseline;">
            <strong style="text-transform: uppercase; width: 46px; font-size: 7.8pt; color: #0f284e; font-weight: 800;">Name:</strong>
            <div style="flex: 1; border-bottom: 1.2px solid #0f284e; height: 13px;"></div>
          </div>
          <div style="display: flex; align-items: baseline;">
            <strong style="text-transform: uppercase; width: 44px; font-size: 7.8pt; color: #0f284e; font-weight: 800;">Class:</strong>
            <div style="flex: 1; border-bottom: 1.2px solid #0f284e; height: 13px;"></div>
          </div>
          <div style="display: flex; align-items: baseline;">
            <strong style="text-transform: uppercase; width: 60px; font-size: 7.8pt; color: #0f284e; font-weight: 800;">Teacher:</strong>
            <div style="flex: 1; border-bottom: 1.2px solid #0f284e; height: 13px;"></div>
          </div>
        </div>
      </div>

      <div style="text-align: center; margin: 0; flex-shrink: 0;">
        <div style="color: #b91c1c; font-family: 'Inter', sans-serif; font-size: 8.2pt; font-weight: 900; text-transform: uppercase; letter-spacing: 1.1px; margin-bottom: 1px;">
          Key Topic ${booklet.keyTopicNum} &bull; ${esc(booklet.dateRange)} &bull; ${totalPages}-Page Pupil Workbook
        </div>
        <h1 style="font-family: 'Playfair Display', Georgia, serif; font-size: ${titlePt}; line-height: 1.1; color: #0f284e; margin: 0 0 2px 0; font-weight: 900;">
          ${esc(booklet.title)}
        </h1>
        <div style="font-family: 'Lora', Georgia, serif; font-size: 8.6pt; color: #334155; font-style: italic; font-weight: 600;">
          ${esc(booklet.subtitle)}
        </div>
      </div>

      <div style="border: 1.5px solid #0f284e; border-radius: 4px; overflow: hidden; background: #ffffff; flex-shrink: 0;">
        <div style="display: grid; grid-template-columns: ${imgColW} 1fr; height: ${heroBoxH}; background: #ffffff;">
          <div style="background: #ffffff; border-right: 1.4px solid #0f284e; padding: 3.5px; display: flex; justify-content: center; align-items: center; overflow: hidden;">
            <img src="${coverB64}" alt="${esc(c.alt)}" style="max-width: 100%; max-height: 100%; width: auto; height: auto; object-fit: contain; display: block;">
          </div>
          <div data-cover-hero-right style="padding: ${booklet.isHistoricEnv ? '6px 10px' : '8px 12px'}; display: flex; flex-direction: column; justify-content: space-between; background: #ffffff; height: 100%; min-height: 0; box-sizing: border-box; overflow: hidden;">
            <div data-cover-blurb-box style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; overflow: hidden;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 3px; flex-shrink: 0;">
                <span style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; letter-spacing: 0.7px; text-transform: uppercase; color: #0f284e;">
                  ${booklet.isHistoricEnv ? 'Historic Environment Overview' : 'Thematic Period Overview'}
                </span>
                <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; color: #0f284e; background: #f1f5f9; padding: 1px 6px; border-radius: 2px;">
                  ${esc(booklet.dateRange)}
                </span>
              </div>
              <h2 class="cover-overview-heading" style="font-family: 'Playfair Display', Georgia, serif; font-size: 12.6pt; font-weight: 900; color: #0f284e; margin: 0 0 4px 0; line-height: 1.14;">
                ${esc(c.heading)}
              </h2>
              <p class="cover-blurb-p" style="font-family: 'Lora', Georgia, serif; font-size: 10.2pt; line-height: 1.42; color: #1e293b; margin: 0 0 5px 0;">
                ${esc(c.para1)}
              </p>
              <p class="cover-blurb-p" style="font-family: 'Lora', Georgia, serif; font-size: 10.2pt; line-height: 1.42; color: #1e293b; margin: 0;">
                ${esc(c.para2)}
              </p>
            </div>
            <div data-cover-key-question style="border-left: 3.4px solid #b91c1c; background: #f8fafc; padding: 4.5px 8px; font-family: 'Inter', sans-serif; font-size: 8.2pt; line-height: 1.3; color: #0f172a; margin-top: 4px; flex-shrink: 0;">
              <strong style="color: #b91c1c; text-transform: uppercase;">Key Question:</strong> <em>${esc(c.discussionPrompt)}</em>
            </div>
          </div>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center; font-family: 'Inter', sans-serif; font-size: 7.5pt; color: #0f284e; padding: 2.5px 8px; border-top: 1.4px solid #0f284e; background: #ffffff; gap: 8px;">
          <span><em>${esc(c.title)}</em> \u2014 ${esc(c.photographer)} (${esc(c.date)})</span>
          <span style="font-weight: 700; color: #334155; white-space: nowrap;">${esc(c.repository)}</span>
        </div>
      </div>

      <div style="border: 1.4px solid #0f284e; border-radius: 4px; overflow: hidden; background: #ffffff; flex-shrink: 0;">
        <div style="background: #0f284e; color: #ffffff; padding: 3px 9px; display: flex; justify-content: space-between; align-items: center;">
          <span style="font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.45px; color: #ffffff;">
            ${guideHeader}
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 700; color: #cbd5e1; text-transform: uppercase;">
            Edexcel 1HI0/13
          </span>
        </div>
        <div style="padding: 4px 6px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; background: #f8fafc;">
          ${guideCardsHtml}
        </div>
      </div>

      <div data-cover-checklist-box style="border: 1.4px solid #0f284e; border-radius: 4px; overflow: hidden; flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <table data-cover-checklist-table style="width: 100%; height: 100%; border-collapse: collapse; font-family: 'Inter', sans-serif;">
          <thead>
            <tr style="border-bottom: 1.4px solid #0f284e; background: #0f284e; color: #ffffff;">
              <th style="padding: 3.5px 9px; text-align: left; font-size: 8.0pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px; border-right: 1px solid rgba(255,255,255,0.25);">
                ${esc(specBox.title)}
              </th>
              <th style="padding: 3.5px 2px; width: 50px; text-align: center; font-size: 7.5pt; font-weight: 900; text-transform: uppercase; border-right: 1px solid rgba(255,255,255,0.25);">Learnt</th>
              <th style="padding: 3.5px 2px; width: 50px; text-align: center; font-size: 7.5pt; font-weight: 900; text-transform: uppercase;">Revised</th>
            </tr>
          </thead>
          <tbody>
            ${specRowsHtml}
          </tbody>
        </table>
      </div>

      ${renderClassicFooter(1, booklet, totalPages)}
    </div>
  </div>`;
}

// ============================================================================
// KT5 PAGES 2–3: 2-PAGE REVISION TIMELINE & CENTER-SPINE MIND-MAP CANVAS
// (Exact Western Front Standard: 3 Milestones per Page, Zero Giveaways)
// ============================================================================
function renderKt5TimelineSpread(booklet) {
  const nodes = booklet.spineNodes;
  const renderPart = (pageNum, isFirst) => {
    const parity = pageNum % 2 === 0 ? 'verso-page' : 'recto-page';
    const slice = isFirst ? nodes.slice(0, 3) : nodes.slice(3, 6);
    const subPeriod = isFirst ? '1948&ndash;1968' : '1958&ndash;1970';
    const subHeading = isFirst
      ? 'Revision Timeline: Colville HMOs, Rachman, NHHT &amp; Caribbean Culture'
      : 'Revision Timeline: 1958 Riots, Kelso Cochrane, Carnival &amp; Mangrove Nine';

    const nodesHtml = slice
      .map(
        (b) => `
        <div style="position: relative; z-index: 2; flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; min-height: 0; padding: 8px 0;">
          <div style="display: flex; align-items: center; justify-content: center; gap: 10px; width: 100%;">
            <div style="flex: 1; text-align: right; font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 700; color: #000000; text-transform: uppercase; letter-spacing: 0.3px;">
              &#9666; ${esc(b.leftCue)}
            </div>
            <div style="background: #000000; color: #ffffff; padding: 5px 13px; border-radius: 20px; font-family: 'Inter', sans-serif; font-size: 8.3pt; font-weight: 900; text-align: center; white-space: nowrap; display: inline-flex; align-items: center; gap: 7px; box-shadow: 0 0 0 6px #ffffff; border: 1.5px solid #000000; flex-shrink: 0;">
              <span style="background: #ffffff; color: #000000; padding: 1.5px 6.5px; border-radius: 10px; font-size: 7.1pt; font-weight: 900;">${esc(b.date)}</span>
              <span>${esc(b.title)}</span>
              <span style="font-size: 6.7pt; font-weight: 700; color: #ffffff;">(${esc(b.kt)})</span>
            </div>
            <div style="flex: 1; text-align: left; font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 700; color: #000000; text-transform: uppercase; letter-spacing: 0.3px;">
              ${esc(b.rightCue)} &#9656;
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
            REVISION TIMELINE &bull; ${subPeriod}
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 800; text-transform: uppercase; color: #000000;">
            NOTTING HILL, c1948&ndash;c1970 (PAPER 1 SECTION A)
          </span>
        </div>
        <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 11.4pt; color: #000000; margin: 1px 0 0 0; font-weight: 900; line-height: 1.15;">
          ${subHeading}
        </h2>
      </div>

      <div style="position: relative; flex: 1; display: flex; flex-direction: column; justify-content: space-between; min-height: 0; margin: 6px 0 2px 0;">
        <div style="position: absolute; left: 50%; top: 15px; bottom: 15px; width: 2.5px; background: #000000; transform: translateX(-50%); z-index: 1;"></div>
        ${nodesHtml}
      </div>

      <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px dashed #000000; padding-top: 2px; font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 800; color: #000000; flex-shrink: 0; margin-bottom: 1px;">
        <span>&#9666; Branch housing, laws &amp; causes to the left</span>
        <span>${isFirst ? 'Continues on Page 3 (1958&ndash;1970) &rarr;' : 'Use Consolidate Station to grow branches &#9656;'}</span>
      </div>

      ${renderClassicFooter(pageNum, booklet, 20)}
    </div>
  </div>`;
  };

  return renderPart(2, true) + renderPart(3, false);
}

// ============================================================================
// OPEN EXERCISE-BOOK VERSO SPINE (16MM MARGIN + OPEN 8.5MM LINES)
// ============================================================================
function renderEnquirySpinePage(cfg, pageNum, booklet, totalPages = 16) {
  const pageParityClass = pageNum % 2 === 0 ? 'verso-page' : 'recto-page';
  const lessonUrl = `${HUB_BASE}/?view=lessons&unit=migrants_britain&lesson=${cfg.lessonId}`;
  const isWorkedPage2 = booklet.keyTopicNum === 1 && pageNum === 2;
  const isThematic = cfg.spineMode === 'thematic';

  const roadmapRowsHtml = cfg.stages
    .map((st, sIdx) => {
      const stageDate = isThematic ? st.theme || st.date || '' : st.date || st.theme || '';
      return `
            <div style="display: flex; align-items: baseline; gap: 6px; font-family: 'Inter', sans-serif; font-size: 7.9pt; line-height: 1.24; border-bottom: ${sIdx < cfg.stages.length - 1 ? '0.65px dotted #71717a' : 'none'}; padding-bottom: ${sIdx < cfg.stages.length - 1 ? '1.8px' : '0'};">
              <span style="font-weight: 900; font-size: 7.5pt; min-width: 18px; color: #000000;">Q${st.step}.</span>
              <span style="font-weight: 800; font-size: 7.2pt; min-width: 68px; color: #000000; white-space: nowrap;">${esc(stageDate)}</span>
              <span style="font-weight: 700; color: #000000; flex: 1;">${esc(st.question)}</span>
            </div>`;
    })
    .join('\n');

  const workedAttr = isWorkedPage2
    ? `data-worked-cue="Q1. c800–1066" data-worked-note="[MODELLED Q1 NOTE] Fast clinker longships raided Lindisfarne (793) &rarr; Great Army (865) seized fertile Danelaw farmland"`
    : '';

  const vocabItemsHtml = (cfg.vocabBank || [])
    .slice(0, 10)
    .map(
      (term) => `
        <div style="display: flex; align-items: center; gap: 3.5px; font-family: 'Inter', sans-serif; font-size: 6.1pt; font-weight: 700; color: #000000; line-height: 1.15; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
          <span style="display: inline-block; width: 8.5px; height: 8.5px; border: 1.2px solid #000000; border-radius: 1px; flex-shrink: 0; background: #ffffff;"></span>
          <span style="overflow: hidden; text-overflow: ellipsis;">${esc(term)}</span>
        </div>`,
    )
    .join('\n');

  return `
  <div class="page page-container ${pageParityClass} interior-monochrome" id="page-${pageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 3.5px; flex-shrink: 0;">
        <div style="flex: 1; min-width: 0;">
          <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 2px; flex-wrap: wrap;">
            <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; letter-spacing: 0.45px; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px;">
              ${cfg.code} &bull; Start Here
            </span>
            <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 800; text-transform: uppercase; color: #000000;">
              Edexcel GCSE (1HI0/13) &bull; ${booklet.isHistoricEnv ? 'Paper 1 Section A' : 'Paper 1 Section B'} &bull; ${cfg.pages} &bull; Textbook ${cfg.textbookPages}
            </span>
          </div>
          <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.2pt; color: #000000; margin: 0 0 1px 0; font-weight: 900; line-height: 1.14;">
            ${esc(cfg.inquiryQuestion)}
          </h2>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 600; color: #000000; line-height: 1.14;">
            ${esc(cfg.subTitle)}
          </div>
        </div>
        <div style="flex-shrink: 0;">
          ${renderVersoLessonQr({
            unitId: 'migrants_britain',
            lessonId: cfg.lessonId,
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

      ${renderClassicFooter(pageNum, booklet, totalPages)}
    </div>
  </div>`;
}

// ============================================================================
// KT1–KT4 THEMATIC RECTO PAGE (BORDERLESS OPEN 8.5MM LINES & UNBOXED MARKS)
// ============================================================================
function renderThematicRectoPage(cfg, rightPageNum, booklet, totalPages = 16) {
  const rx = cfg.extended;
  const compLabel = cfg.q3.isDifference ? 'Difference Across Two Eras' : 'Similarity Across Two Eras';
  const totalRectoMarks = 4 + rx.marks;
  const totalRectoMins = rx.marks === 20 ? 30 : 23;

  const rxConnectives = rx.type === 'evaluative_16'
    ? 'On the one hand, the stated factor was decisive because... &bull; However, an equally influential factor was... &bull; Overall, while... acted as a catalyst, the underlying driver was...'
    : 'One major reason why this occurred was... &bull; Consequently, authorities responded by... &bull; Furthermore, independent own knowledge shows that...';

  const stimulusHtml =
    Array.isArray(rx.stimulus) && rx.stimulus.length >= 2
      ? `<div style="background: #f4f4f5; border: 1px solid #000000; border-left: 3px solid #000000; padding: 2.5px 7px; margin-top: 2.5px; font-family: 'Inter', sans-serif; font-size: 6.8pt; line-height: 1.18; color: #000000;">
          <strong>You may use the following in your answer:</strong> &bull; ${esc(rx.stimulus[0])} &nbsp;&bull;&nbsp; ${esc(rx.stimulus[1])} &mdash; <em>You must also use information of your own.</em>
        </div>`
      : '';

  return `
  <div class="page page-container recto-page interior-monochrome" id="page-${rightPageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px; flex-shrink: 0; gap: 6px;">
        <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px;">
          ${cfg.code} &bull; Edexcel Paper 1 Section B (1HI0/13) Exam Practice
        </span>
        <div style="display: flex; align-items: center; gap: 6px;">
          <span class="exam-provenance-pill ${cfg.provPill.cls}">${cfg.provPill.text}</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 800; text-transform: uppercase;">${totalRectoMarks}m &bull; ${totalRectoMins}m</span>
        </div>
      </div>

      <!-- Q3 Short Comparison Task (Open 8.5mm Lines + Unboxed Mark) -->
      <div style="padding: 1px 0 5px 0; border-bottom: 1.8px solid #000000; margin-bottom: 5px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 1.5px; gap: 8px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; text-transform: uppercase; color: #000000;">
            Question 3 &bull; ${compLabel} (5 mins)
          </strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; color: #000000; white-space: nowrap;">
            Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 4
          </span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.8pt; font-weight: 800; color: #000000; line-height: 1.18; margin-bottom: 2px;">
          ${formatMarksNowrap(esc(cfg.q3.question))}
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 6.35pt; color: #000000; border-top: 0.8px solid #999999; border-bottom: 0.8px solid #999999; padding: 1.5px 0; margin-bottom: 1px;">
          <strong>Bridge From Left Page:</strong> State ONE clear ${cfg.q3.isDifference ? 'contrasting' : 'shared'} category (1–2m), then prove it with specific named evidence from <strong>BOTH named eras</strong> (3–4m).
        </div>
        <div class="task-line"></div>
        <div class="task-line"></div>
        <div class="task-line"></div>
        <div class="task-line"></div>
      </div>

      <!-- Extended Essay Prompt (Q4 12m or Q5 16m+4 SPaG) -->
      <div style="padding: 1px 0 3px 0; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 1.5px; gap: 8px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; text-transform: uppercase; color: #000000;">
            ${rx.tariff}
          </strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; color: #000000; white-space: nowrap;">
            ${rx.scoreBoxText}
          </span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.9pt; font-weight: 800; color: #000000; line-height: 1.18;">
          ${formatMarksNowrap(esc(rx.stem))}
        </div>
        ${stimulusHtml}
      </div>

      <div style="border-top: 0.8px solid #999999; border-bottom: 0.8px solid #999999; padding: 2px 0; margin-bottom: 2px; font-family: 'Inter', sans-serif; font-size: 6.45pt; line-height: 1.22; color: #000000; flex-shrink: 0;">
        <div><strong>Bridge From Page ${cfg.startPage}:</strong> Select 3 dates, statutes, or case studies from your notes. &bull; <strong>Analytical Connectives:</strong> <em>${rxConnectives}</em></div>
      </div>

      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; margin-bottom: 2px;"></div>

      ${renderClassicFooter(rightPageNum, booklet, totalPages)}
    </div>
  </div>`;
}

// ============================================================================
// KT5 NOTTING HILL 4-PAGE-PER-LESSON EXAM PAGES (EXACT WESTERN FRONT BLUEPRINT)
// ============================================================================
function renderNottingHillExamPages(cfg, page2Num, page3Num, page4Num, booklet, imgMap, totalPages = 20) {
  const b64A = cfg.sourceA.image ? imgMap[cfg.sourceA.image] : '';
  const srcACap = cfg.sourceA.caption || `${cfg.sourceA.title} (${cfg.sourceA.provenance})`;
  const cleanBTitle = cfg.sourceB.title.replace(/^Source\s+[A-Z]:\s*/i, '').replace(/^From\s+/i, '').replace(/\.+\s*$/, '');
  const cleanBProv = String(cfg.sourceB.provenance || '').replace(/\.+\s*$/, '');
  const srcBProv = cleanBProv ? `From ${cleanBTitle} \u2014 ${cleanBProv}.` : `${cleanBTitle}.`;

  const featureList = [
    { label: '1(a)', q: cfg.q1.partA },
    { label: '1(b)', q: cfg.q1.partB },
    { label: '1(c)', q: cfg.q1.partC },
  ];

  const featuresHtml = featureList
    .map(
      (f, idx) => `
        <div style="margin-bottom: ${idx < featureList.length - 1 ? '7px' : '0'};">
          <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 10px; margin-bottom: 2px;">
            <span style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.2pt; font-weight: 800; color: #000000; line-height: 1.18;">
              ${f.label} ${formatMarksNowrap(esc(f.q))}
            </span>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; white-space: nowrap; flex-shrink: 0;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 2</span>
          </div>
          <div style="border-bottom: 1.0px solid #000000; height: 8.5mm;"></div>
          <div style="border-bottom: 1.0px solid #000000; height: 8.5mm;"></div>
          <div style="border-bottom: 1.0px solid #000000; height: 8.5mm;"></div>
        </div>`,
    )
    .join('\n');

  const renderFollowUpLines = (sourceLetter) => `
      <div style="display: flex; flex-direction: column; flex: 1; justify-content: space-between; gap: 3px; font-family: 'Inter', sans-serif;">
        <div>
          <div style="font-size: 7.7pt; font-weight: 800; color: #000000; margin-bottom: 1px;">Detail in ${sourceLetter} that I would follow up:</div>
          <div style="height: 8.5mm; border-bottom: 1.0px solid #000000;"></div>
          <div style="height: 8.5mm; border-bottom: 1.0px solid #000000;"></div>
        </div>
        <div>
          <div style="font-size: 7.7pt; font-weight: 800; color: #000000; margin-bottom: 1px;">Question I would ask:</div>
          <div style="height: 8.5mm; border-bottom: 1.0px solid #000000;"></div>
          <div style="height: 8.5mm; border-bottom: 1.0px solid #000000;"></div>
        </div>
        <div>
          <div style="font-size: 7.7pt; font-weight: 800; color: #000000; margin-bottom: 1px;">What type of source I could use:</div>
          <div style="height: 8.5mm; border-bottom: 1.0px solid #000000;"></div>
          <div style="height: 8.5mm; border-bottom: 1.0px solid #000000;"></div>
        </div>
        <div>
          <div style="font-size: 7.7pt; font-weight: 800; color: #000000; margin-bottom: 1px;">How this might help answer my question:</div>
          <div style="height: 8.5mm; border-bottom: 1.0px solid #000000;"></div>
          <div style="height: 8.5mm; border-bottom: 1.0px solid #000000;"></div>
        </div>
      </div>`;

  const renderFollowUpSourceCard = (src) => {
    const labelClean = src.badge.replace(/^SOURCE\s+/i, 'Source ');
    const subClean = String(src.subtitle || '').replace(/\.+\s*$/, '');
    const dateClean = String(src.date || '').replace(/\.+\s*$/, '');
    return `
          <div style="border: 1.3px solid #000000; padding: 4.5px 8px; background: #ffffff; margin-bottom: 4px; flex-shrink: 0;">
            <div style="font-family: 'Inter', sans-serif; font-size: 7.4pt; line-height: 1.24; color: #000000; margin-bottom: 2px;">
              <strong>${esc(labelClean)}:</strong> From ${esc(subClean)} (${esc(dateClean)}).
            </div>
            <div style="font-family: 'Inter', sans-serif; font-size: 8.1pt; line-height: 1.32; color: #000000; font-weight: 400;">
              &ldquo;${esc(src.extract)}&rdquo;
            </div>
          </div>`;
  };

  return `
  <!-- MODULE PAGE 2 (RECTO): SOURCES A & B + Q2(a) SOURCE UTILITY [8m] (PAGE ${page2Num}) -->
  <div class="page page-container recto-page interior-monochrome" id="page-${page2Num}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px; gap: 6px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; letter-spacing: 0.4px; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1.5px 7px; border-radius: 2px;">
            ${cfg.code} &bull; Paper 1 Section A Source Utility
          </span>
          <span class="exam-provenance-pill ${cfg.provPill.cls}">${cfg.provPill.text}</span>
        </div>

        <div style="display: grid; grid-template-columns: 1.10fr 0.90fr; gap: 6px; margin-bottom: 4px;">
          <div style="border: 1.3px solid #000000; padding: 5px 7px; background: #ffffff; display: flex; flex-direction: column; gap: 3px;">
            <div style="font-family: 'Inter', sans-serif; font-size: 7.3pt; line-height: 1.24; color: #000000;">
              <strong>Source A:</strong> ${esc(srcACap)}
            </div>
            <div style="flex: 1; min-height: 52mm; max-height: 60mm; display: flex; align-items: center; justify-content: center; overflow: hidden; background: #ffffff;">
              <img src="${b64A}" alt="${esc(cfg.sourceA.title)}" class="archival-image" style="max-width: 100%; max-height: 100%; object-fit: contain; filter: grayscale(100%) contrast(1.12); display: block;">
            </div>
          </div>

          <div style="border: 1.3px solid #000000; padding: 5px 8px; background: #ffffff; display: flex; flex-direction: column; gap: 3px;">
            <div style="font-family: 'Inter', sans-serif; font-size: 7.3pt; line-height: 1.24; color: #000000;">
              <strong>Source B:</strong> ${esc(srcBProv)}
            </div>
            <div style="font-family: 'Inter', sans-serif; font-size: 8.1pt; line-height: 1.32; color: #000000; font-weight: 400;">
              &ldquo;${esc(cfg.sourceB.text)}&rdquo;
            </div>
          </div>
        </div>

        <div style="padding: 2px 0 3px 0;">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 10px;">
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.2pt; font-weight: 800; color: #000000; line-height: 1.18; flex: 1;">
              Q2(a). ${formatMarksNowrap(esc(cfg.q2a.stem.replace(/^2\(a\)\.?\s*/i, '')))}
            </div>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; color: #000000; white-space: nowrap; flex-shrink: 0;">
              Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 8
            </span>
          </div>
        </div>

        <div style="border-top: 0.8px solid #999999; border-bottom: 0.8px solid #999999; padding: 2px 0; margin-bottom: 2px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 6.7pt; text-transform: uppercase; margin-right: 4px; color: #000000;">Analytical Connectives:</strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.5pt; font-style: italic; color: #222222; line-height: 1.2;">Source A is useful because its content reveals... &bull; However, its origin and purpose mean that... &bull; Cross-referencing with Notting Hill facts from Page ${cfg.startPage} confirms...</span>
        </div>
      </div>

      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; margin: 1px 0 2px 0;"></div>

      ${renderClassicFooter(page2Num, booklet, totalPages)}
    </div>
  </div>

  <!-- MODULE PAGE 3 (VERSO): Q2(a) CONTINUED + 3x Q1 FEATURE DRILLS [6m] (PAGE ${page3Num}) -->
  <div class="page page-container verso-page interior-monochrome" id="page-${page3Num}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 3px;">
          <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.8pt; color: #000000; margin: 0; font-weight: 800; line-height: 1.15;">
            ${esc(cfg.subTitle)}
          </h2>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.4px; white-space: nowrap;">
            Question 2(a) Continued &amp; Question 1
          </span>
        </div>
      </div>

      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; margin: 1px 0 7px 0;"></div>

      <div style="flex-shrink: 0; margin-bottom: 3px; border-top: 2px solid #000000; padding-top: 5px;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 5px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px;">
            Question 1 Practice [6 marks] &bull; ${esc(cfg.q1.intro)}
          </strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 800; text-transform: uppercase; white-space: nowrap;">
            2 Marks Each
          </span>
        </div>

        ${featuresHtml}
      </div>

      ${renderClassicFooter(page3Num, booklet, totalPages)}
    </div>
  </div>

  <!-- MODULE PAGE 4 (RECTO): 2x OFFICIAL EDEXCEL Q2(b) FOLLOW-UP ENQUIRIES (PAGE ${page4Num}) -->
  <div class="page page-container recto-page interior-monochrome" id="page-${page4Num}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; letter-spacing: 0.4px; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1.5px 7px; border-radius: 2px;">
          ${cfg.code} &bull; Paper 1 Section A Follow-Up Practice
        </span>
        <span style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 800; text-transform: uppercase; color: #000000;">
          Question 2(b): 2&times; Follow-Up Enquiries [2&times;4 = 8 marks &bull; 10 mins]
        </span>
      </div>

      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: space-between; gap: 6px; margin-bottom: 2px;">
        <div style="flex: 1; display: flex; flex-direction: column; padding-bottom: 6px; border-bottom: 1.6px dashed #000000;">
          ${renderFollowUpSourceCard(cfg.followUpC)}
          <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; margin-bottom: 3px; flex-shrink: 0;">
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.2pt; font-weight: 800; color: #000000; line-height: 1.18; flex: 1;">
              2(b)(i) ${esc(cfg.followUpC.stem)} [4 marks]
            </div>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; color: #000000; white-space: nowrap; flex-shrink: 0;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
          </div>
          ${renderFollowUpLines('Source C')}
        </div>

        <div style="flex: 1; display: flex; flex-direction: column;">
          ${renderFollowUpSourceCard(cfg.followUpD)}
          <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; margin-bottom: 3px; flex-shrink: 0;">
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.2pt; font-weight: 800; color: #000000; line-height: 1.18; flex: 1;">
              2(b)(ii) ${esc(cfg.followUpD.stem)} [4 marks]
            </div>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; color: #000000; white-space: nowrap; flex-shrink: 0;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
          </div>
          ${renderFollowUpLines('Source D')}
        </div>
      </div>

      ${renderClassicFooter(page4Num, booklet, totalPages)}
    </div>
  </div>`;
}

// ============================================================================
// KT1–KT4 CENTREFOLD (pp. 8–9), CONSOLIDATION WORKOUT (pp. 12–13) & COLD MOCK (pp. 14–15)
// ============================================================================
function renderCentrefoldTimeline(booklet, leftPageNum = 8, rightPageNum = 9, totalPages = 16) {
  const cf = booklet.centrefold;
  const timelineQrSvg = generateQrSvg(cf.qrUrl);

  const renderNodes = (boxes) =>
    boxes
      .map(
        (b) => `
        <div style="position: relative; z-index: 2; flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; min-height: 0; padding: 6px 0;">
          <div style="display: flex; align-items: center; justify-content: center; gap: 7px; width: 100%;">
            <div style="flex: 1; text-align: right; font-family: 'Inter', sans-serif; font-size: 5.9pt; font-weight: 800; color: #000000; text-transform: uppercase; line-height: 1.15;">
              &#9666; ${esc(b.leftCue)}
            </div>
            <div style="background: #000000; color: #ffffff; padding: 4px 8.5px; border-radius: 20px; font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 900; text-align: center; white-space: nowrap; display: inline-flex; align-items: center; gap: 5px; box-shadow: 0 0 0 6px #ffffff; border: 1.5px solid #000000; flex-shrink: 0;">
              <span style="background: #ffffff; color: #000000; padding: 1px 5px; border-radius: 10px; font-size: 6.0pt; font-weight: 900;">${esc(b.date)}</span>
              <span style="color: #ffffff;">${esc(b.title)}</span>
              <span style="font-size: 5.8pt; font-weight: 700; color: #ffffff;">(${esc(b.kt)})</span>
            </div>
            <div style="flex: 1; text-align: left; font-family: 'Inter', sans-serif; font-size: 5.9pt; font-weight: 800; color: #000000; text-transform: uppercase; line-height: 1.15;">
              ${esc(b.rightCue)} &#9656;
            </div>
          </div>
        </div>`,
      )
      .join('\n');

  return `
  <div class="page page-container verso-page interior-monochrome" id="page-${leftPageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%; position: relative;">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1.5px 7px; border-radius: 2px;">
            Centrefold Spread &bull; Part 1
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 800; text-transform: uppercase; color: #000000;">
            ${esc(cf.subtitle)}
          </span>
        </div>
        <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.4pt; color: #000000; margin: 1px 0 2px 0; font-weight: 900; line-height: 1.15;">
          ${esc(cf.titleLeft)}
        </h2>
        <div style="border: 1.2px solid #000000; border-radius: 2.5px; background: #ffffff; padding: 2px 6px; font-family: 'Inter', sans-serif; font-size: 6.7pt; color: #000000; line-height: 1.2;">
          <strong>REVISION MIND-MAP CANVAS (pp. 8–9):</strong> At the end of each lesson, use the app&rsquo;s <em>Consolidate Station</em> to retrieve your keywords and branch out your mind-map across the open page (Causes, Actors &amp; Key Details left &bull; Direct Consequences right).
        </div>
      </div>
      <div style="position: relative; flex: 1; display: flex; flex-direction: column; justify-content: space-between; min-height: 0; margin: 6px 0 2px 0;">
        <div style="position: absolute; left: 50%; top: 15px; bottom: 15px; width: 2.5px; background: #000000; transform: translateX(-50%); z-index: 1;"></div>
        ${renderNodes(cf.leftBoxes)}
      </div>
      <div style="display: flex; justify-content: flex-end; align-items: center; padding: 0 2px 1px 0; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 6.5pt; font-weight: 800; color: #000000; text-transform: uppercase;">
          Specification Spine Continues Across Centrefold (Page 9) &#10132;
        </span>
      </div>
      ${renderClassicFooter(leftPageNum, booklet, totalPages)}
    </div>
  </div>

  <div class="page page-container recto-page interior-monochrome" id="page-${rightPageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%; position: relative;">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px; flex-shrink: 0; gap: 8px;">
        <div style="flex: 1; min-width: 0;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
            <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1.5px 7px; border-radius: 2px;">
              Centrefold Spread &bull; Part 2
            </span>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 800; text-transform: uppercase; color: #000000;">
              Interactive Hub QR &rarr;
            </span>
          </div>
          <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.4pt; color: #000000; margin: 1px 0 2px 0; font-weight: 900; line-height: 1.15;">
            ${esc(cf.titleRight)}
          </h2>
          <div style="border: 1.2px solid #000000; border-radius: 2.5px; background: #ffffff; padding: 2px 6px; font-family: 'Inter', sans-serif; font-size: 6.7pt; color: #000000; line-height: 1.2;">
            <strong>CHECK &amp; REVISE:</strong> Rehearse your chronological and thematic links across both centrefold pages before sitting the closed-book Mini-Mock on Pages 14–15.
          </div>
        </div>
        <div style="display: flex; flex-direction: column; align-items: center; flex-shrink: 0;">
          <div style="width: 12.5mm; height: 12.5mm; border: 1.1px solid #000000; padding: 1px; background: #ffffff;">
            ${timelineQrSvg}
          </div>
          <span style="font-family: 'Inter', sans-serif; font-size: 4.8pt; font-weight: 900; text-transform: uppercase; margin-top: 1px; white-space: nowrap;">Course Hub</span>
        </div>
      </div>
      <div style="position: relative; flex: 1; display: flex; flex-direction: column; justify-content: space-between; min-height: 0; margin: 6px 0 2px 0;">
        <div style="position: absolute; left: 50%; top: 15px; bottom: 15px; width: 2.5px; background: #000000; transform: translateX(-50%); z-index: 1;"></div>
        ${renderNodes(cf.rightBoxes)}
      </div>
      <div style="display: flex; justify-content: flex-end; align-items: center; padding: 0 2px 1px 0; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 6.5pt; font-weight: 800; color: #000000; text-transform: uppercase;">
          Key Topic ${booklet.keyTopicNum} Spine Complete &#10132;
        </span>
      </div>
      ${renderClassicFooter(rightPageNum, booklet, totalPages)}
    </div>
  </div>`;
}

function renderWorkoutSpread(booklet, totalPages = 16) {
  const wk = booklet.workout;
  const seqRowsHtml = wk.chronologyItems
    .map(
      (item) => `
      <tr style="border-bottom: 1px solid #000000;">
        <td style="width: 9mm; text-align: center; font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; border-right: 1px solid #000000; padding: 2.5px 2px;">${item.letter}</td>
        <td style="padding: 2.5px 6px; font-family: 'Georgia', serif; font-size: 7.2pt; line-height: 1.15; border-right: 1px solid #000000;">${esc(item.event)}</td>
        <td style="width: 22mm; text-align: center; border-right: 1px solid #000000; padding: 2px 4px;"><div style="border-bottom: 1.1px solid #000000; height: 12px; width: 100%;"></div></td>
        <td style="width: 15mm; text-align: center; padding: 2px 3px;"><span style="display: inline-block; width: 17px; height: 15px; border: 1.2px solid #000000; border-radius: 2px;"></span></td>
      </tr>`,
    )
    .join('\n');

  const matrixRowsHtml = wk.causeConsequenceRows
    .map(
      (row) => `
      <div style="padding: 2px 0; flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div style="flex-shrink: 0; margin-bottom: 1px;">
          <div style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 900; color: #000000;">${esc(row.cause)}</div>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.2pt; font-style: italic; color: #000000;">${esc(row.prompt)}</div>
        </div>
        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start;"></div>
      </div>`,
    )
    .join('\n');

  return `
  <div class="page page-container verso-page interior-monochrome" id="page-12">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px;">${esc(wk.kicker)}</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; color: #000000;">Score: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 12</span>
        </div>
        <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.0pt; color: #000000; margin: 0; font-weight: 900; line-height: 1.15;">${esc(wk.titleLeft)}</h2>
      </div>
      <div style="border: 1.3px solid #000000; border-radius: 3px; overflow: hidden; margin-bottom: 4px; flex-shrink: 0;">
        <div style="background: #f4f4f5; border-bottom: 1.2px solid #000000; padding: 2px 7px; font-family: 'Inter', sans-serif; font-size: 6.6pt; font-weight: 900; display: flex; justify-content: space-between;">
          <span>TASK A &bull; Number Events A–H in Chronological Order (1 = Earliest, 8 = Latest) &amp; Write the Year</span>
          <span>[8 Marks]</span>
        </div>
        <table style="width: 100%; border-collapse: collapse;">
          <thead>
            <tr style="background: #000000; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 6.0pt; text-transform: uppercase;">
              <th style="padding: 2px; border-right: 1px solid #ffffff;">ID</th>
              <th style="padding: 2px 6px; text-align: left; border-right: 1px solid #ffffff;">${esc(wk.specColLabel)}</th>
              <th style="padding: 2px; border-right: 1px solid #ffffff;">Year</th>
              <th style="padding: 2px;">Order</th>
            </tr>
          </thead>
          <tbody>${seqRowsHtml}</tbody>
        </table>
      </div>
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 900; text-transform: uppercase;">TASK B &bull; Cause &rarr; Direct Historical Consequence Chain</span>
        <span style="font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 900;">[4 Marks]</span>
      </div>
      <div style="display: flex; flex-direction: column; flex: 1; min-height: 0; gap: 3px; margin-bottom: 2px;">${matrixRowsHtml}</div>
      ${renderClassicFooter(12, booklet, totalPages)}
    </div>
  </div>

  <div class="page page-container recto-page interior-monochrome" id="page-13">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 5px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px;">Key Topic ${booklet.keyTopicNum} Exam Workout &bull; Q3 Similarity/Difference Practice</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 800; text-transform: uppercase;">8 Marks Total &bull; 10 Minutes</span>
        </div>
        <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.0pt; color: #000000; margin: 0; font-weight: 900; line-height: 1.15;">${esc(wk.titleRight)}</h2>
      </div>
      <div style="display: flex; flex-direction: column; flex: 1; min-height: 0; gap: 8px; margin-bottom: 3px;">
        ${[wk.drill1, wk.drill2]
          .map(
            (dr, idx) => `
        <div style="flex: 1; min-height: 0; border-top: ${idx > 0 ? '1.8px solid #000000' : 'none'}; padding-top: ${idx > 0 ? '6px' : '0'}; display: flex; flex-direction: column;">
          <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 2px; gap: 8px; flex-shrink: 0;">
            <strong style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; text-transform: uppercase;">4-Mark Exam Drill ${idx + 1} (5 mins)</strong>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; color: #000000; white-space: nowrap;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
          </div>
          <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.8pt; font-weight: 800; color: #000000; line-height: 1.18; margin-bottom: 2px; flex-shrink: 0;">${formatMarksNowrap(esc(dr.question))}</div>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.35pt; color: #000000; border-top: 0.8px solid #999999; border-bottom: 0.8px solid #999999; padding: 1.5px 0; margin-bottom: 2px; flex-shrink: 0;">
            <strong>Checklist:</strong> &#9633; One clear shared/contrasting category stated &nbsp;&bull;&nbsp; &#9633; Specific named evidence from BOTH eras
          </div>
          <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start;"></div>
        </div>`,
          )
          .join('\n')}
      </div>
      ${renderClassicFooter(13, booklet, totalPages)}
    </div>
  </div>`;
}

function renderColdMiniMockSpread(booklet, leftPageNum = 14, rightPageNum = 15, totalPages = 16) {
  const mm = booklet.miniMock;
  const stimulusBoxHtml =
    Array.isArray(mm.q4.stimulus) && mm.q4.stimulus.length >= 2
      ? `<div style="background: #f4f4f5; border: 1px solid #000000; border-left: 3px solid #000000; padding: 3px 7px; margin-top: 3px; font-family: 'Inter', sans-serif; font-size: 6.8pt; line-height: 1.18; color: #000000;">
          <strong>You may use the following in your answer:</strong> &bull; ${esc(mm.q4.stimulus[0])} &nbsp;&bull;&nbsp; ${esc(mm.q4.stimulus[1])} &mdash; <em>You must also use information of your own.</em>
        </div>`
      : '';

  return `
  <div class="page page-container verso-page interior-monochrome" id="page-${leftPageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 3px; margin-bottom: 5px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 7px; border-radius: 2px;">End-of-Topic Mini-Mock &bull; Closed Book</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; text-transform: uppercase;">23 Minutes &bull; Total Score (pp. ${leftPageNum}–${rightPageNum}): &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 16</span>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px;">
          <span style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.4pt; font-weight: 900;">${esc(mm.title)}</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.4pt; font-weight: 700; white-space: nowrap;">Answer BOTH Q3 (p. ${leftPageNum}) and Q4 (p. ${rightPageNum}) without notes.</span>
        </div>
      </div>

      <div style="display: flex; flex-direction: column; flex: 1; min-height: 0; margin-bottom: 3px;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 3px; flex-shrink: 0;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; text-transform: uppercase;">Question 3 &bull; Cross-Period Comparison (5 mins)</strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; color: #000000; white-space: nowrap;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.0pt; font-weight: 900; color: #000000; line-height: 1.2; margin-bottom: 4px; flex-shrink: 0;"><strong>3</strong> &nbsp;${formatMarksNowrap(esc(mm.q3.stem))}</div>
        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start;"></div>
      </div>

      ${renderClassicFooter(leftPageNum, booklet, totalPages)}
    </div>
  </div>

  <div class="page page-container recto-page interior-monochrome" id="page-${rightPageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="padding-bottom: 4px; border-bottom: 1.4px solid #000000; margin-bottom: 3px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 2px; gap: 8px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; text-transform: uppercase;">${mm.q4.tariff} &bull; Unscaffolded Exam Practice (18 mins)</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; color: #000000; white-space: nowrap;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 12</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.0pt; font-weight: 900; color: #000000; line-height: 1.18;"><strong>4</strong> &nbsp;${formatMarksNowrap(esc(mm.q4.stem))}</div>
        ${stimulusBoxHtml}
      </div>
      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; margin: 1px 0 4px 0;"></div>
      <div style="border: 1.4px solid #000000; border-radius: 3px; padding: 3.5px 8px; background: #f4f4f5; margin-bottom: 2px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 900; text-transform: uppercase;">Post-Mock Green-Pen Feedback &amp; Improvement Target (DIRT)</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.3pt; font-weight: 700;">Record your total (/16) on Page ${totalPages}</span>
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 6.6pt; font-weight: 800; display: flex; align-items: baseline; gap: 5px; margin-bottom: 2px;">
          <span style="white-space: nowrap;">Strength (WWW):</span><div style="flex: 1; border-bottom: 1.1px solid #000000; height: 12px;"></div>
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 6.6pt; font-weight: 800; display: flex; align-items: baseline; gap: 5px;">
          <span style="white-space: nowrap;">Target / Missing Spec Detail to Add (EBI):</span><div style="flex: 1; border-bottom: 1.1px solid #000000; height: 12px;"></div>
        </div>
      </div>
      ${renderClassicFooter(rightPageNum, booklet, totalPages)}
    </div>
  </div>`;
}

// ============================================================================
// EDITORIAL BACK COVER (OUTSIDE BACK COVER / PAGE 16 OR PAGE 20)
// ============================================================================
function renderMbEditorialBackCover(booklet) {
  const totalPages = booklet.totalPages;
  const unitHubUrl = `${HUB_BASE}/?view=lessons&unit=migrants_britain&lesson=${booklet.lessons[0].lessonId}`;
  const unitHubQrSvg = generateQrSvg(unitHubUrl);
  const timelinePages = booklet.isHistoricEnv ? 'pp. 2–3' : 'pp. 8–9';

  const lessonCardsHtml = booklet.lessons
    .map((l) => {
      const qrUrl = `${HUB_BASE}/?view=quiz&unit=migrants_britain&lesson=${l.lessonId}`;
      const qrSvg = generateQrSvg(qrUrl);
      const qShortLbl = booklet.isHistoricEnv ? 'Q1 Feat' : 'Q3 Comp';
      const qShortMax = booklet.isHistoricEnv ? 6 : 4;
      const qExtLbl = booklet.isHistoricEnv ? 'Q2(a)+2(b)' : l.extended.extLabel;
      const qExtMax = booklet.isHistoricEnv ? 16 : l.extended.marks;

      return `
      <div style="display: flex; align-items: center; gap: 10px; border: 1.2px solid #cbd5e1; border-left: 3.5px solid #0f284e; border-radius: 3.5px; padding: 5.5px 9px; background: #ffffff;">
        <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2.5px;">
          <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px;">
            <div style="display: flex; align-items: center; gap: 6px; min-width: 0;">
              <span style="background: #0f284e; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 7.9pt; font-weight: 900; padding: 1.5px 6px; border-radius: 2px; letter-spacing: 0.3px; flex-shrink: 0;">${esc(l.code)}</span>
              <span style="font-family: 'Inter', sans-serif; font-size: 8.9pt; font-weight: 800; color: #0f172a; line-height: 1.15;">${esc(l.subTitle)}</span>
              <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 700; color: #475569; background: #f1f5f9; padding: 1px 5px; border-radius: 2px; flex-shrink: 0;">${esc(l.pages)}</span>
            </div>
            <div style="display: flex; gap: 8px; font-family: 'Inter', sans-serif; font-size: 7.7pt; font-weight: 700; color: #334155; flex-shrink: 0;">
              <span>Set: <span style="display: inline-block; width: 12mm; border-bottom: 0.9px solid #64748b; height: 8px;"></span></span>
              <span>Due: <span style="display: inline-block; width: 12mm; border-bottom: 0.9px solid #64748b; height: 8px;"></span></span>
            </div>
          </div>
          <div style="font-family: 'Lora', Georgia, serif; font-style: italic; font-size: 8.6pt; color: #334155; line-height: 1.2;">
            ${esc(l.inquiryQuestion)}
          </div>
          <div style="display: flex; align-items: center; justify-content: space-between; background: #f8fafc; border-top: 0.9px solid #cbd5e1; border-bottom: 0.9px solid #cbd5e1; padding: 3px 8px; margin-top: 1px; font-family: 'Inter', sans-serif;">
            <div style="display: flex; align-items: baseline; gap: 5px; font-size: 8.1pt;"><span style="font-weight: 800; text-transform: uppercase; color: #0f284e; font-size: 7.5pt;">Do Now</span><span style="font-weight: 800; color: #0f172a; min-width: 11mm; text-align: right;">/ 10</span></div>
            <div style="width: 1px; height: 10px; background: #cbd5e1;"></div>
            <div style="display: flex; align-items: baseline; gap: 5px; font-size: 8.1pt;"><span style="font-weight: 800; text-transform: uppercase; color: #0f284e; font-size: 7.5pt;">${esc(qShortLbl)}</span><span style="font-weight: 800; color: #0f172a; min-width: 10mm; text-align: right;">/ ${qShortMax}</span></div>
            <div style="width: 1px; height: 10px; background: #cbd5e1;"></div>
            <div style="display: flex; align-items: baseline; gap: 5px; font-size: 8.1pt;"><span style="font-weight: 800; text-transform: uppercase; color: #0f284e; font-size: 7.5pt;">${esc(qExtLbl)}</span><span style="font-weight: 800; color: #0f172a; min-width: 11mm; text-align: right;">/ ${qExtMax}</span></div>
            <div style="width: 1px; height: 10px; background: #cbd5e1;"></div>
            <div style="display: flex; align-items: baseline; gap: 5px; font-size: 8.1pt;"><span style="font-weight: 800; text-transform: uppercase; color: #b91c1c; font-size: 7.5pt;">10-Q Home Quiz</span><span style="font-weight: 800; color: #0f172a; min-width: 11mm; text-align: right;">/ 10</span></div>
          </div>
        </div>
        <div style="width: 17mm; flex-shrink: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; border-left: 1px dashed #cbd5e1; padding-left: 6px;">
          <div style="width: 14mm; height: 14mm; padding: 1.5px; border: 1px solid #0f284e; background: #ffffff;">${qrSvg}</div>
          <div data-qr-caption style="font-family: 'Inter', sans-serif; font-size: 6.2pt; font-weight: 900; letter-spacing: 0.35px; color: #0f284e; margin-top: 2px; text-align: center;">10-Q QUIZ</div>
        </div>
      </div>`;
    })
    .join('\n');

  const anchorDatesHtml = booklet.anchorDates
    .map(
      (d) => `
      <div style="display: flex; align-items: baseline; gap: 6px; font-family: 'Inter', sans-serif; font-size: 8.1pt; line-height: 1.24;">
        <span style="background: #f1f5f9; border: 0.9px solid #0f284e; color: #0f284e; font-weight: 900; font-size: 7.5pt; padding: 0.5px 5px; border-radius: 2px; white-space: nowrap; flex-shrink: 0;">${d.date}</span>
        <span style="color: #1e293b; font-weight: 600;">${d.event}</span>
      </div>`,
    )
    .join('\n');

  const linesBlock = (n) =>
    Array.from({ length: n })
      .map(() => `<div data-dirt-line style="height: 7.6mm; border-bottom: 0.85px solid #475569;"></div>`)
      .join('');

  return `
  <div class="page page-container verso-page" id="page-${totalPages}" data-backcover-page data-department-name="The History Department">
    <div class="page-body-full" style="display: flex; flex-direction: column; justify-content: space-between; height: 100%; font-family: 'Inter', sans-serif; color: #0f172a;">
      <div>
        <div style="display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2.5px solid #0f284e; padding-bottom: 4px; margin-bottom: 5.5px;">
          <div>
            <div style="font-size: 7.8pt; font-weight: 800; letter-spacing: 1.0px; text-transform: uppercase; color: #b91c1c; margin-bottom: 1.5px;">
              Key Topic ${booklet.keyTopicNum} &bull; Progress, Homework &amp; Home Revision
            </div>
            <h1 style="font-family: 'Playfair Display', Georgia, serif; font-size: 15.0pt; font-weight: 900; color: #0f284e; margin: 0; line-height: 1.06;">
              ${esc(booklet.title)}
            </h1>
          </div>
          <div style="text-align: right; flex-shrink: 0;">
            <div style="font-size: 10.0pt; font-weight: 900; letter-spacing: 0.7px; text-transform: uppercase; color: #0f284e;">
              <span class="school-brand-target">The History Department</span>
            </div>
            <div style="font-size: 7.8pt; font-weight: 600; color: #475569;">
              The History Revision Hub &bull; Edexcel GCSE (1HI0/13)
            </div>
          </div>
        </div>

        <div style="display: grid; grid-template-columns: 2.2fr 1fr 0.9fr 0.9fr; gap: 12px; background: #f8fafc; border: 1.2px solid #cbd5e1; border-left: 3.5px solid #0f284e; border-radius: 3px; padding: 5px 10px; margin-bottom: 5.5px;">
          <div style="display: flex; align-items: baseline; gap: 6px; font-size: 8.3pt; font-weight: 800; text-transform: uppercase; color: #0f284e;"><span>Name:</span><span style="flex: 1; border-bottom: 1px solid #64748b; height: 11px;"></span></div>
          <div style="display: flex; align-items: baseline; gap: 6px; font-size: 8.3pt; font-weight: 800; text-transform: uppercase; color: #0f284e;"><span>Class:</span><span style="flex: 1; border-bottom: 1px solid #64748b; height: 11px;"></span></div>
          <div style="display: flex; align-items: baseline; gap: 6px; font-size: 8.3pt; font-weight: 800; text-transform: uppercase; color: #0f284e;"><span>Target:</span><span style="flex: 1; border-bottom: 1px solid #64748b; height: 11px;"></span></div>
          <div style="display: flex; align-items: baseline; gap: 6px; font-size: 8.3pt; font-weight: 800; text-transform: uppercase; color: #0f284e;"><span>CWA:</span><span style="flex: 1; border-bottom: 1px solid #64748b; height: 11px;"></span></div>
        </div>

        <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 3.5px;">
          <h2 style="font-size: 9.0pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.5px; color: #0f284e; margin: 0;">
            Lesson Progress &amp; Home Quiz Tracker
          </h2>
          <span style="font-size: 7.7pt; font-weight: 600; color: #475569;">
            Scan any QR on a phone for a 2-minute 10-question quiz &amp; audio summary
          </span>
        </div>
        <div style="display: flex; flex-direction: column; gap: 4.5px; margin-bottom: 5.5px;">
          ${lessonCardsHtml}
        </div>
      </div>

      <div style="border: 1.3px solid #0f284e; border-radius: 4px; overflow: hidden; margin-bottom: 5.5px; flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div style="background: #0f284e; color: #ffffff; padding: 4px 10px; display: flex; justify-content: space-between; align-items: center; flex-shrink: 0;">
          <span style="font-size: 8.4pt; font-weight: 900; letter-spacing: 0.45px; text-transform: uppercase;">
            Whole-Topic Teacher Feedback &amp; Green-Pen Action (DIRT)
          </span>
          <div style="display: flex; gap: 14px; font-size: 7.9pt; font-weight: 800;">
            <span>${booklet.isHistoricEnv ? 'Sec A Total' : 'Mini-Mock'}: <span style="display: inline-block; width: 10mm; border-bottom: 1px solid rgba(255,255,255,0.85); margin-left: 3px;"></span> / 16</span>
            <span>Topic Grade: <span style="display: inline-block; width: 12mm; border-bottom: 1px solid rgba(255,255,255,0.85); margin-left: 3px;"></span></span>
          </div>
        </div>
        <div style="padding: 5px 10px; display: flex; flex-direction: column; justify-content: space-between; gap: 4px; flex: 1; min-height: 0;">
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px;">
            <div>
              <div style="font-size: 7.9pt; font-weight: 900; text-transform: uppercase; color: #0f284e; margin-bottom: 1px;">What Went Well (WWW)</div>
              ${linesBlock(3)}
            </div>
            <div>
              <div style="font-size: 7.9pt; font-weight: 900; text-transform: uppercase; color: #b91c1c; margin-bottom: 1px;">Priority Next Step (EBI)</div>
              ${linesBlock(3)}
            </div>
          </div>
          <div>
            <div style="font-size: 7.9pt; font-weight: 900; text-transform: uppercase; color: #0f284e; margin-bottom: 1px;">Pupil Green-Pen Response (What I will improve in my next exam answer)</div>
            ${linesBlock(3)}
          </div>
          <div style="display: grid; grid-template-columns: 1.2fr 1.2fr 0.7fr; gap: 12px; margin-top: auto; padding-top: 4px; border-top: 1px dashed #cbd5e1; font-size: 7.8pt; font-weight: 800; color: #334155; text-transform: uppercase;">
            <div style="display: flex; align-items: baseline; gap: 5px;"><span>Teacher:</span><span style="flex: 1; border-bottom: 1px solid #475569; height: 10px;"></span></div>
            <div style="display: flex; align-items: baseline; gap: 5px;"><span>Parent / Carer Sign:</span><span style="flex: 1; border-bottom: 1px solid #475569; height: 10px;"></span></div>
            <div style="display: flex; align-items: baseline; gap: 5px;"><span>Date:</span><span style="flex: 1; border-bottom: 1px solid #475569; height: 10px;"></span></div>
          </div>
        </div>
      </div>

      <div>
        <div style="border: 1.2px solid #cbd5e1; border-top: 2px solid #0f284e; border-radius: 3.5px; padding: 5px 9px; background: #ffffff; margin-bottom: 5px;">
          <div style="font-size: 8.3pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.45px; color: #0f284e; margin-bottom: 3.5px; display: flex; justify-content: space-between; align-items: baseline;">
            <span>Key Topic ${booklet.keyTopicNum} &bull; Six Anchor Dates to Know Cold</span>
            <span style="font-weight: 600; text-transform: none; letter-spacing: 0; color: #64748b; font-size: 7.6pt;">Cover the events and test yourself from the dates</span>
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 3.5px 12px;">
            ${anchorDatesHtml}
          </div>
        </div>

        <div style="display: flex; align-items: center; justify-content: space-between; gap: 10px; background: #f8fafc; border: 1.2px solid #0f284e; border-left: 4px solid #b91c1c; border-radius: 3.5px; padding: 5px 10px; margin-bottom: 4px;">
          <div style="flex: 1;">
            <div style="font-size: 8.3pt; font-weight: 900; text-transform: uppercase; color: #0f284e; margin-bottom: 2px;">How Parents &amp; Carers Can Help in 5 Minutes a Week</div>
            <p style="font-size: 7.9pt; line-height: 1.3; color: #334155; margin: 0;">Point any phone camera at a lesson QR above to open a <strong>10-question retrieval quiz</strong>, <strong>audio narration</strong>, and <strong>key-term flashcards</strong> &mdash; no login needed. Ask your child to talk through the timeline (${timelinePages}) before assessments.</p>
          </div>
          <div style="display: flex; align-items: center; gap: 7px; flex-shrink: 0; padding-left: 10px; border-left: 1px solid #cbd5e1;">
            <div style="text-align: right; font-size: 7.5pt; line-height: 1.22; color: #0f284e;">
              <strong style="display: block; font-size: 7.6pt; text-transform: uppercase;">Full KT${booklet.keyTopicNum} Hub</strong>
              Audio &bull; Maps &bull; Quizzes<br/>
              historyrevisionhub.co.uk
            </div>
            <div style="width: 14.5mm; height: 14.5mm; border: 1px solid #0f284e; padding: 1.5px; background: #ffffff;">${unitHubQrSvg}</div>
          </div>
        </div>

        ${renderClassicFooter(totalPages, booklet, totalPages)}
      </div>
    </div>
  </div>`;
}

function buildBookletConfig(eraKey) {
  const freshUnitData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'migrants_britain.json'), 'utf8'));
  const meta = ERA_METADATA[eraKey];
  const lessons = meta.lessonIndices.map((lIdx, idxInKt) =>
    buildLessonConfig(freshUnitData.lessons[lIdx], lIdx, idxInKt, meta.keyTopicNum, meta),
  );
  return { ...meta, lessons };
}

function collectRequiredImages(booklets) {
  const set = new Set();
  for (const b of booklets) {
    if (b.cover && b.cover.imgRel) set.add(b.cover.imgRel);
    for (const l of b.lessons) {
      if (l.isHistoricEnv && l.sourceA && l.sourceA.image) {
        set.add(l.sourceA.image);
      }
    }
  }
  return Array.from(set);
}

function buildBookletHtml(booklet, imgMap) {
  const { lessons, totalPages } = booklet;
  const frontCoverHtml = renderMbFrontCover(booklet, imgMap);
  const backCoverHtml = renderMbEditorialBackCover(booklet);

  let html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${esc(booklet.title)} — Pupil Workbook (1HI0/13)</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=Playfair+Display:wght@700;800;900&display=swap" rel="stylesheet">
  ${GOLDEN_STYLE}
  ${MB_EXTRA_STYLE}
</head>
<body>
`;

  html += frontCoverHtml;

  if (booklet.isHistoricEnv) {
    html += renderKt5TimelineSpread(booklet);
    for (const lessonCfg of lessons) {
      const p1 = lessonCfg.startPage;
      html += renderEnquirySpinePage(lessonCfg, p1, booklet, totalPages);
      html += renderNottingHillExamPages(lessonCfg, p1 + 1, p1 + 2, p1 + 3, booklet, imgMap, totalPages);
    }
  } else {
    html += renderEnquirySpinePage(lessons[0], 2, booklet, totalPages);
    html += renderThematicRectoPage(lessons[0], 3, booklet, totalPages);
    html += renderEnquirySpinePage(lessons[1], 4, booklet, totalPages);
    html += renderThematicRectoPage(lessons[1], 5, booklet, totalPages);
    html += renderEnquirySpinePage(lessons[2], 6, booklet, totalPages);
    html += renderThematicRectoPage(lessons[2], 7, booklet, totalPages);
    html += renderCentrefoldTimeline(booklet, 8, 9, totalPages);
    html += renderEnquirySpinePage(lessons[3], 10, booklet, totalPages);
    html += renderThematicRectoPage(lessons[3], 11, booklet, totalPages);
    html += renderWorkoutSpread(booklet, totalPages);
    html += renderColdMiniMockSpread(booklet, 14, 15, totalPages);
  }

  html += backCoverHtml;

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
                '<span style="width: 16mm; flex-shrink: 0; padding: 0 2.5px 0 0; font-size: 6.0pt; font-weight: 800; color: #000000; white-space: nowrap; overflow: hidden;">' +
                workedCue +
                '</span>' +
                '<span style="flex: 1; padding: 0 6px; font-size: 6.85pt; font-weight: 600; white-space: nowrap; overflow: hidden;">' +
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
  const eraKeys = ['medieval', 'early_modern', '18th_19th', 'modern', 'notting_hill'];
  const booklets = eraKeys.map((k) => buildBookletConfig(k));
  const imgMap = await buildCompressedImageMap(collectRequiredImages(booklets));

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
    for (const booklet of booklets) {
      const eraKey = booklet.id;
      const expectedPages = booklet.totalPages;
      const html = buildBookletHtml(booklet, imgMap);
      const pubHtml = path.join(ROOT, 'public', 'units', 'migrants_britain', `pupil_workbook_${eraKey}.html`);
      const srcHtml = path.join(ROOT, 'units', 'migrants_britain', `pupil_workbook_${eraKey}.html`);
      fs.mkdirSync(path.dirname(pubHtml), { recursive: true });
      fs.mkdirSync(path.dirname(srcHtml), { recursive: true });
      fs.writeFileSync(pubHtml, html, 'utf8');
      fs.writeFileSync(srcHtml, html, 'utf8');

      const bodyInner = ((html.match(/<body>([\s\S]*?)<script>/) || [])[1] || '').replace(
        /id="page-(\d+)"/g,
        `id="${eraKey}-page-$1"`,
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

      const pdfPath = path.join(ROOT, 'public', 'pdfs', `migrants_britain_pupil_workbook_${eraKey}.pdf`);
      await page.pdf({
        path: pdfPath,
        format: 'A4',
        printBackground: true,
        preferCSSPageSize: true,
        timeout: 120000,
      });
      await page.close();

      const pdfBytes = fs.readFileSync(pdfPath);
      const sizeMiB = pdfBytes.length / (1024 * 1024);
      const parsed = await pdfParse(pdfBytes);
      if (parsed.numpages !== expectedPages) {
        throw new Error(`❌ Skia Spillover on ${eraKey}: got ${parsed.numpages} pages (expected ${expectedPages})!`);
      }
      if (sizeMiB >= 24) {
        throw new Error(`❌ PDF Size Gate failed on ${eraKey}: ${sizeMiB.toFixed(2)} MiB >= 24 MiB!`);
      }
      compiledPdfs.push(pdfPath);
      console.log(`✅ Compiled & Verified ${eraKey}: ${parsed.numpages}/${expectedPages} pages, ${sizeMiB.toFixed(2)} MiB, 0px overflow -> ${pdfPath}`);
    }
  } finally {
    await browser.close();
  }

  // Merge all 5 booklets (4×16p + 20p = 84p) into Master Pupil Workbook (< 18 MiB)
  const mergedPdf = await PDFDocument.create();
  for (const p of compiledPdfs) {
    const doc = await PDFDocument.load(fs.readFileSync(p));
    const copied = await mergedPdf.copyPages(doc, doc.getPageIndices());
    copied.forEach((pg) => mergedPdf.addPage(pg));
  }
  const masterBytes = await mergedPdf.save({ useObjectStreams: true });
  const masterPdfPath = path.join(ROOT, 'public', 'pdfs', 'migrants_britain_pupil_workbook_master.pdf');
  fs.writeFileSync(masterPdfPath, masterBytes);
  fs.writeFileSync(path.join(ROOT, 'public', 'pdfs', 'migrants_britain_pupil_workbook.pdf'), masterBytes);

  const masterMiB = masterBytes.length / (1024 * 1024);
  const masterParsed = await pdfParse(fs.readFileSync(masterPdfPath));
  if (masterParsed.numpages !== 84) {
    throw new Error(`❌ Master Workbook expected 84 pages, got ${masterParsed.numpages}`);
  }
  if (masterMiB >= 18) {
    throw new Error(`❌ Master Workbook PDF too heavy: ${masterMiB.toFixed(2)} MiB >= 18 MiB`);
  }

  const sampleHtml = fs.readFileSync(path.join(ROOT, 'public', 'units', 'migrants_britain', 'pupil_workbook_medieval.html'), 'utf8');
  const headPart = sampleHtml.split('<body>')[0].replace(/Migration in Medieval England, c800–c1500/, 'Complete Master Pupil Workbook (KT1–KT5 • 84 Pages)');
  const tailPart = '  <script>' + sampleHtml.split('<script>')[1];
  const masterHtml = `${headPart}<body>\n${combinedBodyChunks.join('\n')}\n${tailPart}`;
  fs.writeFileSync(path.join(ROOT, 'public', 'units', 'migrants_britain', 'pupil_workbook.html'), masterHtml, 'utf8');
  fs.writeFileSync(path.join(ROOT, 'units', 'migrants_britain', 'pupil_workbook.html'), masterHtml, 'utf8');

  console.log(
    `✅ Merged & Verified Master Pupil Workbook: ${masterParsed.numpages}/84 pages, ${masterMiB.toFixed(2)} MiB -> ${masterPdfPath}`,
  );
}

module.exports = {
  ERA_METADATA,
  buildBookletConfig,
  buildBookletHtml,
  compileAll,
};

if (require.main === module) {
  compileAll().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
