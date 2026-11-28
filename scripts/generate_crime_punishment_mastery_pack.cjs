/**
 * scripts/generate_crime_punishment_mastery_pack.cjs
 *
 * Compiles the Pearson Edexcel GCSE (9–1) History Paper 1 Option 10 (1HI0/10)
 * Mastery Exam Pack for `crime_punishment`:
 *   - 4 Summative 52-Mark Mock Question Booklets (Mock A, Mock B, Mock C, Radar — 16 pages each, 1 hr 20 mins)
 *   - 4 Loose Pearson-Style 4-Page Whitechapel Sources Booklets (4 pages each via `pdf-parse`, uncropped plates)
 *   - 4 Complete Teacher Mark Schemes & Grade 9 WAGOLLs (covering Section A + Section B incl. BOTH Q5 AND Q6)
 *   - Unified Complete Course Mastery Exam Pack (`crime_punishment_mastery_pack_FULL.pdf` + `mastery_pack_full.html`)
 *
 * Exact Output Paths:
 *   - public/units/crime_punishment/mock_{a,b,c,radar}_2026_predict.html (+ units/ mirror)
 *     -> public/pdfs/mocks/crime_punishment/mock_{a,b,c,radar}_2026_predict.pdf (16p)
 *     -> copied to public/pdfs/crime_punishment_mock_{a,b,c,radar}.pdf
 *   - public/units/crime_punishment/mock_{a,b,c,radar}_2026_predict_sources_booklet.html (+ units/ mirror)
 *     -> public/pdfs/mocks/crime_punishment/mock_{a,b,c,radar}_2026_predict_sources_booklet.pdf (EXACTLY 4p)
 *   - public/units/crime_punishment/mock_{a,b,c,radar}_2026_predict_mark_scheme.html (+ units/ mirror)
 *     -> public/pdfs/mocks/crime_punishment/mock_{a,b,c,radar}_2026_predict_mark_scheme.pdf
 *     -> copied to public/pdfs/crime_punishment_mock_{a,b,c,radar}_mark_scheme.pdf
 *   - public/units/crime_punishment/mastery_pack_full.html (+ units/ mirror)
 *     -> public/pdfs/crime_punishment_mastery_pack_FULL.pdf (< 24 MiB)
 */

const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { PDFDocument } = require('pdf-lib');

const ROOT = path.resolve(__dirname, '..');
const PUB_UNIT_DIR = path.join(ROOT, 'public', 'units', 'crime_punishment');
const MIRROR_UNIT_DIR = path.join(ROOT, 'units', 'crime_punishment');
const MOCK_PDF_DIR = path.join(ROOT, 'public', 'pdfs', 'mocks', 'crime_punishment');
const PUB_PDF_DIR = path.join(ROOT, 'public', 'pdfs');

const MAX_PDF_BYTES = 24 * 1024 * 1024; // < 24 MiB strict ceiling

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getBase64Image(relPath) {
  const clean = String(relPath || '').replace(/^\//, '');
  const full = path.join(ROOT, 'public', clean);
  if (!fs.existsSync(full)) {
    throw new Error(`Missing verified Whitechapel primary plate: ${full}`);
  }
  const ext = path.extname(full).toLowerCase();
  const mime = ext === '.png' ? 'image/png' : ext === '.svg' ? 'image/svg+xml' : 'image/jpeg';
  return `data:${mime};base64,${fs.readFileSync(full).toString('base64')}`;
}

const BARCODE_SVG = `
  <div style="display:flex; flex-direction:column; align-items:center; gap:2px;">
    <svg width="210" height="26" viewBox="0 0 220 28" xmlns="http://www.w3.org/2000/svg">
      <rect x="0" y="0" width="220" height="28" fill="#ffffff"/>
      <rect x="5" y="0" width="3" height="28" fill="#000000"/>
      <rect x="11" y="0" width="2" height="28" fill="#000000"/>
      <rect x="18" y="0" width="4" height="23" fill="#000000"/>
      <rect x="25" y="0" width="2" height="23" fill="#000000"/>
      <rect x="31" y="0" width="5" height="23" fill="#000000"/>
      <rect x="40" y="0" width="2" height="23" fill="#000000"/>
      <rect x="46" y="0" width="3" height="23" fill="#000000"/>
      <rect x="54" y="0" width="5" height="23" fill="#000000"/>
      <rect x="63" y="0" width="2" height="23" fill="#000000"/>
      <rect x="69" y="0" width="4" height="23" fill="#000000"/>
      <rect x="78" y="0" width="2" height="23" fill="#000000"/>
      <rect x="84" y="0" width="5" height="23" fill="#000000"/>
      <rect x="94" y="0" width="3" height="23" fill="#000000"/>
      <rect x="101" y="0" width="2" height="23" fill="#000000"/>
      <rect x="108" y="0" width="4" height="23" fill="#000000"/>
      <rect x="116" y="0" width="3" height="23" fill="#000000"/>
      <rect x="124" y="0" width="5" height="23" fill="#000000"/>
      <rect x="133" y="0" width="2" height="23" fill="#000000"/>
      <rect x="139" y="0" width="4" height="23" fill="#000000"/>
      <rect x="148" y="0" width="3" height="23" fill="#000000"/>
      <rect x="155" y="0" width="2" height="23" fill="#000000"/>
      <rect x="162" y="0" width="5" height="23" fill="#000000"/>
      <rect x="171" y="0" width="3" height="23" fill="#000000"/>
      <rect x="178" y="0" width="4" height="23" fill="#000000"/>
      <rect x="186" y="0" width="2" height="23" fill="#000000"/>
      <rect x="193" y="0" width="5" height="23" fill="#000000"/>
      <rect x="202" y="0" width="2" height="23" fill="#000000"/>
      <rect x="208" y="0" width="2" height="28" fill="#000000"/>
      <rect x="213" y="0" width="3" height="28" fill="#000000"/>
    </svg>
    <div style="font-family:'Courier New', monospace; font-size:7pt; font-weight:bold; letter-spacing:1.8px;">
      H R H - 1 H I 0 - 1 0 - S E R I E S
    </div>
  </div>`;

// ============================================================================
// 4 SUMMATIVE 52-MARK PAPER 1 OPTION 10 (1HI0/10) MOCK PAPERS
// ============================================================================
const MOCK_SUITE = [
  // --------------------------------------------------------------------------
  // MOCK A: Housing & H Division Beats + Social Crime, Witchcraft, Peel & Tech
  // --------------------------------------------------------------------------
  {
    key: 'a',
    fileStem: 'mock_a_2026_predict',
    rootPdfStem: 'crime_punishment_mock_a',
    seriesLabel: 'Predicted Mock Paper A',
    subtitle: 'Whitechapel Housing & H Division Beats + Medieval to Modern Justice',
    q1a: {
      stem: 'Describe one feature of living conditions in Whitechapel rookeries and common lodging houses, c1870–c1900.',
      model:
        '<p><strong>Feature:</strong> Overcrowded rookeries around Flower and Dean Street and Dorset Street contained narrow, unlit courts and common lodging houses ("doss-houses") charging fourpence a night for a single bed or twopence to lean over a stretched rope.</p><p><strong>Supporting Detail:</strong> Roughly 8,000–8,500 transient lodgers rotated nightly through dirty three-shift dormitories plagued by overflowing privies, lice, coal-smoke fog, and zero personal privacy.</p>',
    },
    q1b: {
      stem: 'Describe one feature of the beat policing system used by H Division in Whitechapel.',
      model:
        '<p><strong>Feature:</strong> H Division constables marched fixed, timed street beats from Leman Street Police Station wearing heavy dark-blue tunics and helmets, carrying only a wooden truncheon, handcuffs, a whistle (from 1884), and a bullseye oil lantern.</p><p><strong>Supporting Detail:</strong> Because sergeants checked that constables passed fixed points at predictable intervals, criminals waited for the lantern beam and heavy boots to pass before committing robberies and vanishing down dark alleyways.</p>',
    },
    q2a: {
      enquiry: 'the difficulties faced by H Division in policing Whitechapel in 1888',
      sourceA: {
        provenance:
          'A cartoon by Sir John Tenniel titled "BLIND-MAN’S BUFF. (As played by the Police.)", published in the London satirical magazine Punch on 22 September 1888, two weeks after the murder of Annie Chapman in Hanbury Street.',
        image: '/images/crime_punishment/kt5_punch_blind_mans_buff_1888.jpg',
        caption:
          'Source A: John Tenniel, "BLIND-MAN’S BUFF. (As played by the Police.) \'TURN ROUND THREE TIMES, AND CATCH WHOM YOU MAY!\'", Punch, or the London Charivari, 22 September 1888 (Public Domain).',
      },
      sourceB: {
        provenance:
          'From an official operational report by Acting Superintendent Thomas Arnold of H Division (Leman Street Police Station) to the Home Office, November 1888, requesting continued plain-clothes detective manpower.',
        text:
          'The labyrinth of narrow courts between Commercial Street and Brick Lane, filled nightly with upwards of eight thousand transient lodgers who give no true surname, renders ordinary beat observation exceedingly difficult. Since September my officers have conducted house-to-house inquiries and distributed eighty thousand handbills, yet false confessions and sensational newspaper rumours waste hundreds of detective hours every week.',
      },
      model:
        '<p><strong>Source A</strong> is highly useful for revealing hostile middle-class press attitudes and perceived weaknesses in uniformed beat detection during autumn 1888. Published in <em>Punch</em> on 22 September 1888—fourteen days after Annie Chapman’s murder at 29 Hanbury Street—John Tenniel depicts a Metropolitan constable blindfolded with a belt-lantern groping helplessly beneath a "MURDER" bill while East End roughs mock and dodge him. Contextually, this reflects genuine operational strain: H Division had only ~575 officers for ~176,000 inhabitants, lacked fingerprinting (until 1901) or DNA, and relied on predictable timed beats in pea-soup fog. Evaluating provenance, although <em>Punch</em> exaggerated police incompetence to satirise Commissioner Sir Charles Warren for wealthy West End readers, that ridicule directly illustrates how press attacks eroded public trust in the police.</p>' +
        '<p><strong>Source B</strong> is equally useful because it provides an insider command perspective from H Division’s own superintendent at Leman Street in November 1888. Thomas Arnold pinpoints two acute investigative barriers missed by Source A’s cartoon: the anonymity of ~8,000 nightly common-lodging-house transients using nicknames, and the flood of hoax letters—such as the Central News Agency’s "Dear Boss" letter—stoked by penny papers like <em>The Star</em> and <em>Illustrated Police News</em>. Contextually, Arnold’s reference to house-to-house searches and 80,000 "To the Occupier" handbills confirms that Inspector Frederick Abberline’s team worked tirelessly rather than standing idle. Regarding provenance, Arnold wrote defensively to the Home Office after Mary Jane Kelly’s murder to justify extra CID funding, so he blames geography and newspapers while omitting internal friction such as Warren wiping the Goulston Street chalk clue.</p>' +
        '<p>Together, both sources complement one another powerfully: Source A exposes public frustration with beat policing, while Source B explains the demographic, forensic, and media obstacles facing H Division.</p>',
    },
    q2b: {
      targetSource: 'Source B',
      enquiry: 'the investigative methods used by H Division during the Whitechapel murders of 1888',
      detail: '"my officers have conducted house-to-house inquiries and distributed eighty thousand handbills"',
      question:
        'What specific questions did H Division detectives ask lodging-house keepers during house-to-house inquiries in autumn 1888, and how many suspect leads were checked?',
      sourceType:
        'Scotland Yard CID records of crimes and police investigations (The National Archives MEPO 3/140 witness statements and Inspector Frederick Abberline’s suspect logs, September–November 1888).',
      howHelps:
        'Confidential MEPO 3/140 detective files preserve verbatim notes of lodging-house searches, suspect alibis, and public responses to the 30 September 1888 handbill, showing how thoroughly H Division investigated local leads.',
    },
    q3: {
      stem: 'Explain one way in which smuggling in the eighteenth century was similar to poaching in medieval England.',
      model:
        '<p>One clear similarity was that both medieval poaching and eighteenth-century smuggling were widely regarded by ordinary people as "social crimes" rather than shameful moral wrongs, prompting local communities to shelter offenders from harsh state laws.</p>' +
        '<p>In Norman and later medieval England (c1000–c1500), villagers deeply resented William I’s Forest Laws—which turned 30% of England into royal hunting preserve and threatened blinding or hanging for taking deer or firewood—so neighbours routinely refused to raise the hue and cry against poachers.</p>' +
        '<p>Similarly, in eighteenth-century Britain (c1700–c1900), high government import taxes on tea, brandy, and silk meant coastal labourers and even local gentry bought cheap contraband from armed gangs like the Hawkhurst Gang and provided alibis to smugglers despite capital penalties under the Bloody Code.</p>',
    },
    q4: {
      stem: 'Explain why witchcraft accusations increased sharply in England in the period c1500–c1700.',
      stimulus: ['King James I’s Daemonologie (1597)', 'the English Civil War and Matthew Hopkins'],
      model:
        '<p>First, royal endorsement and Protestant religious anxiety legitimised witchcraft prosecutions from the very top of Stuart government. Convinced that Scottish witches had raised storms against his ship in 1590, King James VI published <em>Daemonologie</em> in 1597, arguing that witches made diabolical pacts with Satan and kept animal familiars. After becoming King James I of England in 1603, he backed the harsher 1604 Witchcraft Act, imposing death by hanging merely for consulting evil spirits even without fatal harm, which encouraged JPs and pamphlet printers to pursue village accusations aggressively.</p>' +
        '<p>Second, the political and judicial breakdown of the English Civil War (1642–49) triggered England’s deadliest witch-hunt under Matthew Hopkins in 1645–47. With sceptical royal circuit assize judges disrupted across strongly Puritan East Anglia, self-styled "Witchfinder General" Matthew Hopkins and John Stearne charged towns heavy fees to interrogate suspects using multi-day sleep deprivation, swimming tests, and pricking "devil’s marks"—producing ~300 investigations and roughly 112–200 hangings across Essex, Suffolk, and Norfolk.</p>' +
        '<p>Finally, severe sixteenth- and seventeenth-century inflation, population doubling, and land enclosures strained village charity toward poor, elderly widows. When destitute women such as Elizabeth Clarke begged milk or coins at cottage doors and were refused by guilty neighbours—who subsequently suffered sudden child sickness or spoiled butter—superstitious communities lacking scientific medicine blamed a retaliatory witch’s curse.</p>',
    },
    q5: {
      stem: '"Sir Robert Peel’s work was the most important factor in the development of law enforcement in the period c1700–c1900." How far do you agree? Explain your answer.',
      stimulus: ['the Metropolitan Police Act (1829)', 'the Fielding brothers and Bow Street Runners'],
      model:
        '<p>Sir Robert Peel’s creation of the Metropolitan Police in 1829 was undeniably the decisive institutional breakthrough in British law enforcement between c1700 and c1900, establishing London’s first salaried, uniformed, preventative force. Nevertheless, Peel did not act in isolation: his 1829 reform rested on eighteenth-century prototypes built by Henry and John Fielding at Bow Street, responded to intense socio-economic pressures from urbanisation, and required post-1850 parliamentary statutes and detective specialisation to create a truly nationwide service.</p>' +
        '<p>In support of the statement, Home Secretary Robert Peel overcame deep British distrust of continental "military spies" to steer the Metropolitan Police Act through Parliament in 1829. Recruiting 1,000 full-time paid constables under civilian Commissioners Charles Rowan and Richard Mayne at Scotland Yard, Peel dressed officers in dark-blue tailcoats and top hats rather than army red and armed them only with wooden truncheons so policing rested on public consent and street prevention. Pairing policing with repealing over 100 Bloody Code capital laws in the 1820s, Peel proved reliable apprehension deterred crime better than erratic gallows terror.</p>' +
        '<p>However, Bow Street magistrates Henry and Sir John Fielding laid the indispensable blueprint eighty years earlier. Founding the Bow Street Runners in 1749 with six paid thief-takers, the Fieldings pioneered salaried street foot and mounted Horse Patrols (1805) that curbed turnpike highwaymen, while launching <em>The Hue and Cry</em> gazette (1772) to circulate stolen-goods intelligence nationwide—demonstrating professionally funded policing worked in practice.</p>' +
        '<p>Furthermore, structural urbanisation and later Victorian legislation were essential to turn Peel’s London-only force into national law enforcement. London’s population surged past 1.5 million by 1830 while industrial cities outgrew unpaid parish constables, forcing government action. Even after 1829, provincial adoption lagged under the optional 1835 and 1839 Acts until Parliament’s compulsory 1856 County and Borough Police Act enforced Treasury inspection nationwide, followed by plain-clothes detective branches in 1842 and the 1878 CID.</p>' +
        '<p>In conclusion, while the Fieldings supplied the eighteenth-century prototype and Victorian urbanisation plus the 1856 Act drove national rollout, Sir Robert Peel’s political craftsmanship in 1829 remains the single most important turning point because his non-military Metropolitan model won the public legitimacy without which state policing could not endure.</p>',
    },
    q6: {
      stem: '"Advances in science and technology were the main reason why law enforcement changed in the period c1900–present." How far do you agree? Explain your answer.',
      stimulus: ['DNA profiling and fingerprinting', 'Neighbourhood Watch and PCSOs'],
      model:
        '<p>Advances in forensic science and communications technology transformed crime detection and patrol speed beyond recognition from c1900 to the present, shifting policing from eyewitness guesswork to microscopic and digital precision. Yet technology alone did not drive every change: government and community shifts toward proactive crime prevention, alongside specialist recruitment and units within the police service, played vital complementary roles.</p>' +
        '<p>On the one hand, forensics and technology revolutionised how police identified offenders and responded to emergencies. Scotland Yard opened its Fingerprint Branch in 1901 using Sir Edward Henry’s system, followed in 1984 by Professor Sir Alec Jeffreys’s discovery of DNA profiling—first used in 1986–88 to clear an innocent youth and convict Colin Pitchfork before the 1995 National DNA Database unlocked cold-case matches from tiny blood or hair traces. Meanwhile, 1930s patrol cars, two-way radios, the 1937 "999" system, the 1974 Police National Computer, breathalysers, CCTV, ANPR, and cyber-forensics transformed everyday operational policing.</p>' +
        '<p>On the other hand, major changes since 1980 arose from deliberate community crime-prevention partnerships countering the distance created by motorised "fire-brigade" policing. Launched at Mollington, Cheshire in 1982, Neighbourhood Watch mobilised millions of volunteer households in collective street vigilance, while the 2002 Police Reform Act introduced uniformed Police Community Support Officers (PCSOs) to rebuild visible neighbourhood reassurance and tackle anti-social behaviour.</p>' +
        '<p>Moreover, internal specialisation and recruitment reshaped who enforced the law and how complex modern crimes were investigated. Women entered uniformed policing in WWI and gained full arrest powers in 1919–23, transforming domestic and sexual-offence inquiries, while Hendon Police College (1934) and specialist squads—Fraud Squad, Regional Drug Squads after 1971, Armed Response, SO15 Counter-Terrorism, and the National Crime Agency (2013)—tackled organised and terrorist threats.</p>' +
        '<p>In conclusion, science and technology were the primary engine of change in c1900–present because DNA, fingerprinting, radios, vehicles, CCTV, and cyber tools redefined what police forces could physically prove in court; nevertheless, those breakthroughs relied on specialist units and community partnerships like Neighbourhood Watch to work effectively.</p>',
    },
  },

  // --------------------------------------------------------------------------
  // MOCK B: Migrant Tensions & Rookeries + Norman Conquest, Pentonville & Modern Prisons
  // --------------------------------------------------------------------------
  {
    key: 'b',
    fileStem: 'mock_b_2026_predict',
    rootPdfStem: 'crime_punishment_mock_b',
    seriesLabel: 'Predicted Mock Paper B',
    subtitle: 'Migrant Tensions & Rookeries + Norman Conquest, Pentonville & Modern Prisons',
    q1a: {
      stem: 'Describe one feature of Eastern European Jewish immigration into Whitechapel in the 1880s.',
      model:
        '<p><strong>Feature:</strong> Over 30,000 Yiddish-speaking Russian and Polish Jewish refugees settled densely around Spitalfields, Wentworth Street, and Brick Lane during the 1880s after fleeing violent Tsarist pogroms following Tsar Alexander II’s 1881 assassination.</p><p><strong>Supporting Detail:</strong> Concentrated in small garret tailoring, bootmaking, and cabinet-making "sweatshops" and supported by the Jewish Board of Guardians, new arrivals faced resentment over low wages, crowded rooms, and Sunday trading.</p>',
    },
    q1b: {
      stem: 'Describe one feature of protection rackets and gang crime in Whitechapel, c1870–c1900.',
      model:
        '<p><strong>Feature:</strong> Organised street gangs such as the Bessarabian Tigers and the Odessians demanded regular weekly "protection" money from small Whitechapel shopkeepers and market stallholders.</p><p><strong>Supporting Detail:</strong> Traders who refused payment had their windows smashed or suffered brutal beatings, yet fear of retaliation and Yiddish–English language barriers meant victims rarely testified to H Division constables.</p>',
    },
    q2a: {
      enquiry: 'living conditions and social tensions in Whitechapel’s overcrowded streets, c1870–c1900',
      sourceA: {
        provenance:
          'A documentary street photograph taken around 1900 looking east along Dorset Street, Spitalfields (in the heart of Whitechapel’s common lodging-house district, shortly before slum clearance).',
        image: '/images/crime_punishment/kt5_dorset_street_spitalfields_1900.jpg',
        caption:
          'Source A: Archival street photograph of Dorset Street, Spitalfields / Whitechapel, c1900, showing common lodging-house frontages, women and infants on the pavement, and refuse-strewn cobbles (Public Domain).',
      },
      sourceB: {
        provenance:
          'From an interview with a Whitechapel School Board visitor recorded in Charles Booth’s East London poverty survey notebooks, autumn 1888.',
        text:
          'In the courts off Dorset Street and Flower and Dean Street, families of five or six eat and sleep in a single damp room let at four shillings a week, while casual dockers trudge home penniless when no ship calls them on. Nearby, newly arrived Polish tailors stitch coats fourteen hours a day in crowded garrets; English and Irish labourers mutter bitterly that foreign hands undercut wages and drive up rents, though the police sergeants confirm drunkenness is far heavier in the fourpenny doss-houses.',
      },
      model:
        '<p><strong>Source A</strong> is highly useful as unvarnished visual evidence of physical squalor and street congestion in Whitechapel’s notorious rookeries. Taken in Dorset Street—nicknamed "the worst street in London" and site of Miller’s Court—the photograph captures narrow four-storey brick tenements blocking out daylight, refuse scattered across cobblestones, gas lamps spaced far apart, and destitute mothers holding infants on the kerb because dark single rooms were unlivable by day. From contextual knowledge, over half of Dorset Street’s buildings were private common lodging houses charging 4d a night where transient lodgers cooked in basement kitchens and shared filthy yard privies. Evaluating provenance, a daylight camera lens provides authentic architectural reality free from artistic caricature, though because residents posed cautiously in daylight, Source A alone cannot show nocturnal drunken violence or inter-communal tension.</p>' +
        '<p><strong>Source B</strong> strongly complements Source A by explaining the economic insecurity and ethnic friction simmering inside those exact tenements in 1888. Recorded for Charles Booth’s <em>Life and Labour</em> survey (which found 35.7% of East Londoners living in poverty), the School Board visitor links casual London Dock "call-on" unemployment and 4s-a-week room rents to native and Irish hostility against post-1881 Eastern European Jewish sweatshop tailors—while crucially noting police evidence that violent drunkenness clustered in 4d doss-houses rather than sober Jewish homes. Regarding provenance, School Board visitors entered thousands of homes every week and spoke frankly to Booth’s researchers without sensational press spin, making Source B exceptionally reliable even if shaped by middle-class Victorian reforming concern.</p>' +
        '<p>Together, Source A shows the cramped rookery environment while Source B reveals how casual poverty and migration bred explosive street tensions.</p>',
    },
    q2b: {
      targetSource: 'Source B',
      enquiry: 'immigrant occupations and household overcrowding in Whitechapel in the 1880s',
      detail: '"newly arrived Polish tailors stitch coats fourteen hours a day in crowded garrets"',
      question:
        'What proportion of households in Wentworth Street and Spitalfields in 1891 were born in Russia or Poland and worked in the tailoring trade, and how many people shared each room?',
      sourceType:
        '1891 Decennial Census Enumerators’ Returns for the Whitechapel and Spitalfields registration sub-districts.',
      howHelps:
        'Census household schedules record every settled resident’s exact country of birth, occupation (such as tailor, presser, or bootmaker), and the number of rooms occupied per family, allowing precise measurement of clustering and overcrowding.',
    },
    q3: {
      stem: 'Explain one way in which law enforcement in Norman England (c1066–c1154) was different from law enforcement in late nineteenth-century Britain.',
      model:
        '<p>One major difference was that Norman law enforcement relied on unpaid, compulsory village self-policing, whereas late nineteenth-century Britain used salaried, uniformed professional police forces with specialist detectives.</p>' +
        '<p>In Norman England after 1066, there was no paid police force: every adult male aged twelve and over had to belong to a ten-man tithing (frankpledge), shout and join the hue and cry without pay, or face collective village fines such as the Murdrum fine if an offender escaped.</p>' +
        '<p>By contrast, following the compulsory 1856 County and Borough Police Act and the creation of the Criminal Investigation Department (CID) in 1878, late Victorian Britain employed thousands of full-time, tax-funded uniformed beat constables and plain-clothes detectives trained to prevent and investigate crime.</p>',
    },
    q4: {
      stem: 'Explain why Pentonville Prison was built in 1842 to operate the Separate System.',
      stimulus: ['doubts over the Bloody Code and Australian transportation', 'John Howard and Elizabeth Fry'],
      model:
        '<p>First, the collapse of the Bloody Code and growing crisis in Australian convict transportation forced the British government to make imprisonment the main punishment for serious crime. After Sir Robert Peel repealed over 100 capital statutes in the 1820s because juries refused to hang petty thieves, courts relied heavily on transporting convicts to Australia (162,000 sent between 1787 and 1868); however, by the late 1830s free Australian settlers protested fiercely against "dumping" criminals while critics argued cheap colonial wages failed to deter crime, compelling Whitehall to build a model national penitentiary.</p>' +
        '<p>Second, Christian humanitarian reformers—above all John Howard and Elizabeth Fry—convinced MPs that squalid eighteenth-century gaols served as "schools of crime" and needed sanitary, moral reform. Howard’s 1777 report exposed typhus ("gaol fever"), unpaid corrupt gaolers, and mixed cells, while Quaker Elizabeth Fry’s 1813 work at Newgate taught female inmates needlework and Scripture; Joshua Jebb designed Pentonville’s 520 clean, heated, single washbasin cells to fulfil their call for healthy, uncorrupted rehabilitation.</p>' +
        '<p>Finally, mid-Victorian beliefs in religious reflection and deterrence shaped the strict architecture of the Separate System itself. Convinced crime stemmed from immoral company and sin, reformers isolated Pentonville inmates for 23 hours a day across four radial wings, partitioned chapel stalls, and masked exercise yards—intending solitude and chaplain visits both to reform the prisoner’s soul and deter lawbreakers through unbroken isolation.</p>',
    },
    q5: {
      stem: '"The Norman Conquest (1066) completely transformed crime and punishment in medieval England." How far do you agree? Explain your answer.',
      stimulus: ['Forest Laws and the Murdrum fine', 'Anglo-Saxon tithings and trial by ordeal'],
      model:
        '<p>The Norman Conquest of 1066 brought sharp, coercive changes at the top of royal lawmaking—criminalising everyday hunting under the Forest Laws and redirecting compensation fines from victims to the Crown—in order to secure a tiny French-speaking ruling elite of under 10,000 Normans over two million Anglo-Saxons. Even so, describing 1066 as a "complete transformation" is overstated: at grassroots village level, William I pragmatically preserved almost the entire Anglo-Saxon machinery of policing and parish courts.</p>' +
        '<p>On the side of dramatic change, William I reshaped crime definitions and royal deterrence to crush rebellion and boost royal revenue. Declaring roughly 30% of England "Royal Forest", his Forest Laws turned hunting deer, snaring rabbits, or gathering fallen wood on former common land into hated crimes punished by blinding or castration—creating medieval England’s classic "social crime" of poaching. Simultaneously, William abolished the Saxon Wergild paid to victims’ families so all fines flowed straight to the King’s treasury, invented the collective Murdrum fine on an entire hundred whenever a Norman was found slain, introduced Norman trial by combat with swords or clubs, and used harsh capital repression against rebellions.</p>' +
        '<p>However, in everyday parish law enforcement, continuity overwhelmingly outweighed change after 1066. Because petty theft of livestock and grain remained by far the most common offence across farming villages, William kept Anglo-Saxon ten-man tithings (renamed frankpledge), the compulsory village hue and cry, shire reeves (sheriffs), and local hundred courts virtually intact—proving community self-policing stayed untouched.</p>' +
        '<p>Furthermore, both religious trial procedures and later medieval developments show 1066 was neither a total break nor the sole turning point of the Middle Ages. Normans retained Anglo-Saxon Catholic trial by hot iron and water alongside trial by combat while expanding separate Church courts and Benefit of Clergy. Indeed, far deeper long-term structural shifts arrived a century later under Henry II’s Assize of Clarendon (1166 Common Law circuit judges), Pope Innocent III’s 1215 ban on trial by ordeal (creating 12-man trial by jury), and the 1361 Justices of the Peace Act.</p>' +
        '<p>In conclusion, I agree only partially: while 1066 revolutionised royal authority crimes, Forest Laws, and fine revenue at the summit of government, everyday village policing, trial by ordeal, and petty theft definitions continued along Anglo-Saxon lines.</p>',
    },
    q6: {
      stem: '"Rehabilitation was the main aim of changes to prisons and punishments in Britain in the period c1900–present." How far do you agree? Explain your answer.',
      stimulus: ['Borstals and open prisons', 'non-custodial alternatives to prison'],
      model:
        '<p>Throughout the period c1900–present, the dominant philosophy of British penal policy shifted decisively away from harsh Victorian Silent-System retribution and gallows terror toward rehabilitating offenders into law-abiding citizens. Nevertheless, rehabilitation was never the sole driver: government concerns over rising prison overcrowding and costs, public demands for deterrence and public protection, and moral horror at irreversible miscarriages of justice all interacted to reshape modern punishment.</p>' +
        '<p>Strong evidence supports rehabilitation as the central aim of twentieth-century prison and youth-justice reforms. Ending Victorian treadwheels, cranks, and solitary confinement (formally abolished in 1948), Prison Commissioner Sir Alexander Paterson championed the principle that offenders go to prison "as punishment, not for punishment", opening Britain’s first "open prison" at New Hall Camp near Wakefield in 1933 (and later Ford Open Prison) where low-risk inmates learned trades without perimeter bars. Equally, reformers separated young people from adult "schools of crime": starting at Borstal in Kent (1902, nationalised 1908) and evolving into Young Offender Institutions (1982) alongside raising the age of criminal responsibility to ten (1963), youth custody prioritised education and reform.</p>' +
        '<p>Similarly, the expansion of non-custodial community sentences and the abolition of hanging prioritised reform and humane justice over pure retribution. From the 1907 Probation Act and 1967 Parole Board to 1972 Community Service Orders, 1990s electronic ankle-tagging, drug treatment orders, and restorative justice conferences, courts sought to keep petty offenders in work and families while repaying communities. Above all, following controversial 1950s executions (Timothy Evans, Derek Bentley, Ruth Ellis), Parliament’s 1965 Abolition of the Death Penalty Act permanently rejected state execution.</p>' +
        '<p>On the other hand, practical financial pressures and recurring demands for tough deterrence also drove modern penal policy. Non-custodial tagging, suspended sentences (1967), and parole expanded partly because Britain’s prison population doubled past 85,000 after 1990, making custody (>£40,000 per inmate yearly) unsustainable. Meanwhile, WWI absolutist Conscientious Objectors suffered harsh deterrence in Dartmoor/Dyce camps (1916–18), 1948 "short, sharp shock" detention centres and 1990s mandatory whole-life tariffs targeted violent or terrorist offenders for public protection, and ASBOs aimed to deter street disorder.</p>' +
        '<p>In conclusion, rehabilitation was indeed the primary guiding aim behind twentieth-century prison reform, youth justice, and community sentencing from 1902 onward, though practical prison-budget pressures and public deterrence against serious violent crime remained constant counter-weights.</p>',
    },
  },

  // --------------------------------------------------------------------------
  // MOCK C: 1888 Investigation & Media + Medieval Church, Gunpowder Plot & Tolpuddle
  // --------------------------------------------------------------------------
  {
    key: 'c',
    fileStem: 'mock_c_2026_predict',
    rootPdfStem: 'crime_punishment_mock_c',
    seriesLabel: 'Predicted Mock Paper C',
    subtitle: '1888 Investigation & Media + Medieval Church, Gunpowder Plot & Tolpuddle',
    q1a: {
      stem: 'Describe one feature of the Whitechapel Vigilance Committee set up in September 1888.',
      model:
        '<p><strong>Feature:</strong> Founded on 10 September 1888 by local Whitechapel businessmen chaired by builder George Lusk, the Vigilance Committee offered its own private financial reward after Home Secretary Henry Matthews refused a government reward.</p><p><strong>Supporting Detail:</strong> It hired unemployed men in galoshes with whistles and torches to patrol streets at night and petitioned Queen Victoria, though noisy amateur patrols and hoax leads (including Lusk’s "From Hell" box) disrupted CID work.</p>',
    },
    q1b: {
      stem: 'Describe one feature of the rivalry and cooperation problems between police forces in London during the 1888 murders.',
      model:
        '<p><strong>Feature:</strong> Whitechapel bordered the separate square-mile City of London Police under Major Henry Smith, which operated independently from Sir Charles Warren’s Metropolitan Police and central Scotland Yard CID.</p><p><strong>Supporting Detail:</strong> On 30 September 1888 ("The Double Event"), Catherine Eddowes was murdered inside Mitre Square (City jurisdiction) before an apron piece and chalk message appeared in Goulston Street (Met jurisdiction), where Warren wiped off the chalk before City officers could photograph it.</p>',
    },
    q2a: {
      enquiry: 'why the police failed to catch "Jack the Ripper" during the autumn of 1888',
      sourceA: {
        provenance:
          'An official printed house-to-house handbill ("POLICE NOTICE. TO THE OCCUPIER.") issued by the Metropolitan Police Office on 30 September 1888 after the murders of Elizabeth Stride and Catherine Eddowes (The National Archives, MEPO 3/140). Eighty thousand copies were distributed across Whitechapel.',
        image: '/images/crime_punishment/kt5_whitechapel_police_notice_handbill_1888.jpg',
        caption:
          'Source A: Official Metropolitan Police householder handbill dated 30 September 1888 appealing for suspect information across Whitechapel (TNA MEPO 3/140, Crown Copyright expired / Public Domain).',
      },
      sourceB: {
        provenance:
          'From the red-ink "Dear Boss" letter received by the Central News Agency in London on 27 September 1888, forwarded to Scotland Yard on 29 September, and widely publicised in cheap penny newspapers (The National Archives, MEPO 3/142).',
        text:
          'I keep on hearing the police have caught me, but they won’t fix me just yet. I have laughed when they look so clever and talk about being on the right track... Keep this letter back till I do a bit more work, then give it out straight. My knife’s so nice and sharp I want to get to work right away if I get a chance. Good luck. Yours truly, Jack the Ripper. [Postscript:] They say I’m a doctor now. ha ha.',
      },
      model:
        '<p><strong>Source A</strong> is highly useful for demonstrating both CID’s diligent canvassing methods and the crippling absence of modern forensic science in 1888. Issued on 30 September 1888—the morning of the Stride and Eddowes "Double Event"—the handbill begs occupiers to report "any person to whom suspicion is attached" residing locally. Contextually, Inspector Frederick Abberline distributed 80,000 of these notices door-to-door and conducted 2,000+ lodging-house interviews because in 1888 police lacked fingerprinting (introduced 1901), blood-group typing, or CCTV, leaving them wholly dependent on eyewitness tip-offs. Evaluating provenance, as an authentic operational Metropolitan Police handbill (MEPO 3/140), it reliably records CID’s strategy, yet its English-only text highlights why appeals struggled among Yiddish-speaking immigrants and anonymous 4d doss-house transients.</p>' +
        '<p><strong>Source B</strong> is equally valuable—not as genuine testimony from the murderer, but as direct archival proof of how sensationalist journalism drowned detectives in hoax distractions. Written in lurid red ink ("My knife’s so nice and sharp... They say I’m a doctor now. ha ha") echoing Coroner Wynne Baxter’s published inquest remarks, this letter invented the name "Jack the Ripper". From contextual knowledge, when the Central News Agency and penny newspapers publicised facsimiles of Source B, over 300 copycat hoax letters poured into Scotland Yard and Leman Street, wasting hundreds of precious CID hours chasing fake handwriting. Although unreliable as a killer’s confession because senior detectives judged it an enterprising journalist’s stunt to boost newspaper circulation, that exact commercial motive makes Source B outstanding evidence of media obstruction in 1888.</p>' +
        '<p>Combined, Source A shows police reliance on public witnesses in a pre-forensic era, while Source B shows how press sensationalism poisoned that very witness pool.</p>',
    },
    q2b: {
      targetSource: 'Source A',
      enquiry: 'how CID detectives investigated public suspect tip-offs in Whitechapel after 30 September 1888',
      detail:
        '"Should you know of any person to whom suspicion is attached, you are earnestly requested to communicate at once with the nearest Police Station."',
      question:
        'How many local Whitechapel suspects were reported in response to the 80,000 handbills after 30 September 1888, and how did CID officers verify or eliminate their alibis?',
      sourceType:
        'Scotland Yard CID records of crimes and police investigations (The National Archives MEPO 3 suspect files and Inspector Abberline’s October–November 1888 inquiry reports).',
      howHelps:
        'Confidential MEPO 3 reports log every named suspect denounced at local stations after the handbill drop, recording the house-to-house interviews, workplace checks, and medical inquiries used to clear them.',
    },
    q3: {
      stem: 'Explain one way in which the punishment of the Gunpowder Plotters in 1606 was similar to punishments for high treason in later medieval England.',
      model:
        '<p>One clear similarity was the deliberate use of brutal, theatrical public execution—specifically hanging, drawing, and quartering—to terrify onlookers and deter anyone else from challenging royal authority.</p>' +
        '<p>In later medieval England (c1250–c1500), codified under the 1352 High Treason Act and used against rebel leaders after the 1381 Peasants’ Revolt, convicted traitors were dragged on hurdles, hanged almost to death, disembowelled, and quartered, with severed heads displayed on city gates.</p>' +
        '<p>Similarly, in January 1606 (c1500–c1700), Guy Fawkes and his surviving Catholic co-conspirators were dragged to Westminster, hanged, drawn, and quartered, and their heads mounted on spikes at Parliament to deter further plots against King James I.</p>',
    },
    q4: {
      stem: 'Explain why the Christian Church had such a strong influence on justice and punishment in early thirteenth-century England.',
      stimulus: ['Church Sanctuary and Benefit of Clergy', 'Pope Innocent III and trial by ordeal (1215)'],
      model:
        '<p>First, the Church operated its own rival network of Church courts and Benefit of Clergy that shielded literate men from royal gallows and prioritised spiritual reform over execution. Claiming exclusive right to try priests and Church clerks for felonies, bishops allowed any man who could recite (or memorise) Psalm 51:1—nicknamed the "neck verse"—to transfer out of royal hanging courts into Church courts that imposed penance, pilgrimages, or fines instead, demonstrating both moral mercy and stark literacy/gender inequality since women could not be priests.</p>' +
        '<p>Second, consecrated churches controlled physical arrest across England through the ancient right of Sanctuary. If a fugitive accused of crime reached a designated abbey or parish church and grasped the sanctuary knocker, royal sheriffs and tithingmen were legally barred from seizing him for 40 days—after which the suspect could swear before the coroner to "abjure the realm", walking barefoot with a wooden cross into permanent overseas exile rather than facing execution.</p>' +
        '<p>Finally, deep Christian belief gave parish priests decisive authority over courtroom verdicts until Pope Innocent III single-handedly reshaped English trial law in 1215. For centuries royal hundred courts relied on priests to bless hot-iron and water trials by ordeal so God could reveal guilt; consequently, when Innocent III’s Fourth Lateran Council forbade clergy from officiating at ordeals in November 1215, English royal courts collapsed into backlog until Henry III’s council introduced twelve-man trial by petty jury in 1219.</p>',
    },
    q5: {
      stem: '"Changing attitudes of the authorities were the main reason why definitions of crime changed in the period c1700–c1900." How far do you agree? Explain your answer.',
      stimulus: ['the 1736 Witchcraft Act', 'the Tolpuddle Martyrs (1834–36)'],
      model:
        '<p>Changing attitudes among Britain’s ruling elite—MPs, judges, cabinet ministers, and wealthy landowners—were undeniably the direct legal mechanism behind both decriminalising old offences like witchcraft and inventing harsh prosecutions against early trade unionists between c1700 and c1900. Nevertheless, elite attitudes never shifted in a vacuum: scientific Enlightenment ideas, economic self-interest, transport and tax changes, and organised working-class public pressure all shaped what Parliament defined and enforced as crime.</p>' +
        '<p>Strong evidence shows shifting elite attitudes directly redefining statutory crime. In 1736 Parliament passed the Witchcraft Act repealing Tudor/Stuart capital witchcraft laws and reclassifying claimed magic as minor fraud punishable only by fines or short imprisonment—because educated Georgian MPs and judges, shaped by the Royal Society (1660) and post-Civil War stability, now viewed witch beliefs as ignorant superstition even while rural villagers still feared curses. Conversely, in 1834 fearful Dorset landowner James Frampton and Whig Home Secretary Lord Melbourne—alarmed by the French Revolution and rural Swing Riots—stretched an obscure 1797 naval mutiny statute against "secret oaths" to sentence George Loveless and the six Tolpuddle Martyrs to seven years’ Australian transportation just to crush lawful agricultural trade unionism.</p>' +
        '<p>However, economic protection of landed wealth and state tax revenue drove eighteenth-century criminalisation just as powerfully as abstract attitudes. Under the 1723 Waltham Black Act, MPs added 50+ capital offences at a stroke to protect aristocratic deer parks and fishponds from disguised poachers, while steep government import duties on tea, brandy, and silk turned coastal smuggling into a massive crime against authority—until Peel and Gladstone’s 1840s free-trade tariff cuts removed smugglers’ profits.</p>' +
        '<p>Furthermore, grassroots public opinion and technological change repeatedly forced authorities to retreat or adapt. Ordinary juries refused to convict petty thieves under the Bloody Code, compelling Peel’s 1820s repeals; above all, in 1834–36 unprecedented popular protest—100,000 marching at Copenhagen Fields and 800,000 petition signatures—forced Home Secretary Lord John Russell to grant full pardons to the Tolpuddle Martyrs, proving public pressure could overturn elite repression.</p>' +
        '<p>In conclusion, changing attitudes of the authorities were the immediate legislative trigger that wrote and repealed crime definitions in 1723, 1736, and 1834, yet those elite decisions were constantly driven from beneath by scientific progress, economic self-interest, and organised public protest.</p>',
    },
    q6: {
      stem: '"Religious change was the most important reason why crimes against authority increased in early modern England, c1500–c1700." How far do you agree? Explain your answer.',
      stimulus: ['Tudor heresy and treason laws', 'the Gunpowder Plot (1605)'],
      model:
        '<p>Religious upheaval triggered by the English Reformation was unquestionably the primary catalyst behind the dramatic surge in crimes against royal and state authority between c1500 and c1700, transforming private conscience and worship into mortal offences. Even so, religion did not act alone: acute economic distress driving Tudor vagabondage panics, land enclosures, printing-press propaganda, and the political vulnerability of dynastic monarchs without a police force or standing army all multiplied prosecutions.</p>' +
        '<p>Above all, Henry VIII’s 1534 Act of Supremacy fused religious orthodoxy directly with political loyalty, turning every swing of the "Tudor religious rollercoaster" into a wave of heresy and treason trials. Because the monarch (save Catholic Mary I) headed the Church of England, rejecting royal worship meant defying the Crown: Henry VIII executed both Catholics and Protestants, Protestant Edward VI imposed English Prayer Books, Catholic Mary I burned 283 Protestants at the stake for heresy, and Elizabeth I—after Pope Pius V’s 1570 Bull excommunicated her—imposed steep recusancy fines and executed Catholic seminary priests for high treason. Under Stuart King James I, dashed Catholic hopes inspired Robert Catesby and Guy Fawkes’s 1605 Gunpowder Plot to blow up Parliament, provoking the harsh 1606 Popish Recusants Act.</p>' +
        '<p>However, religious anxiety also interacted with political breakdown during the English Civil War (1642–49). Puritan zeal combined with absent royal assize courts enabled Matthew Hopkins’s 1645–47 East Anglian witch-hunts, while the Civil War itself culminated in Parliament trying and executing King Charles I for high treason against his own people in 1649.</p>' +
        '<p>On the other hand, socio-economic crisis and elite fears of disorder generated huge increases in secular authority and public-order offences unrelated to theology. Rapid population growth from 2.4 to 4 million, bad harvests, inflation, sheep enclosures (sparking Kett’s 1549 rebellion and later poaching laws), and the 1536–40 Dissolution of the Monasteries cast thousands onto the roads—prompting panicked Tudor MPs, stoked by Thomas Harman’s printed pamphlets, to criminalise "sturdy" vagabondage under the 1547, 1597, and 1601 Poor Laws.</p>' +
        '<p>In conclusion, while economic hardship and enclosure protests substantially expanded vagrancy and riot prosecutions, religious change was the single most important reason crimes against authority surged in c1500–c1700 because the Reformation made millions of sincere Catholic and Puritan subjects potential traitors overnight.</p>',
    },
  },

  // --------------------------------------------------------------------------
  // MOCK RADAR: Workhouse/Peabody + Vagabondage, Conscientious Objectors & Bentley
  // --------------------------------------------------------------------------
  {
    key: 'radar',
    fileStem: 'mock_radar_2026_predict',
    rootPdfStem: 'crime_punishment_mock_radar',
    seriesLabel: 'Predicted Radar Mock Paper',
    subtitle: 'High-Yield Targets: Peabody & Workhouses + Vagabondage, COs & Derek Bentley',
    q1a: {
      stem: 'Describe one feature of the Peabody Estate in Whitechapel (opened in 1881).',
      model:
        '<p><strong>Feature:</strong> Built on cleared slum land off Royal Mint Street by American philanthropist George Peabody’s trust in 1881, the estate provided 286 clean, ventilated brick flats with shared laundries and lavatories.</p><p><strong>Supporting Detail:</strong> Because trustees charged strict weekly rents of three to six shillings in advance and banned sub-letting or arrears, poorest casual labourers were priced out and forced into neighbouring rookeries.</p>',
    },
    q1b: {
      stem: 'Describe one feature of Whitechapel workhouses and casual wards, c1870–c1900.',
      model:
        '<p><strong>Feature:</strong> Operated under the deterrent Poor Law at South Grove (and Baker’s Row infirmary), Whitechapel workhouses split husbands, wives, and children into segregated wards in coarse uniforms to discourage "idleness".</p><p><strong>Supporting Detail:</strong> Vagrants entering the nightly Casual Ward for a bath, gruel, and plank bed were locked in until they completed gruelling tasks such as picking oakum rope or breaking stones—driving most poor people to pay 4d for doss-houses instead.</p>',
    },
    q2a: {
      enquiry: 'links between poverty, housing conditions, and crime in Whitechapel, c1870–c1900',
      sourceA: {
        provenance:
          'A cartoon by Sir John Tenniel titled "THE NEMESIS OF NEGLECT", published in Punch magazine on 29 September 1888, three weeks after Annie Chapman’s murder in Hanbury Street.',
        image: '/images/crime_punishment/kt5_punch_nemesis_of_neglect_1888.jpg',
        caption:
          'Source A: John Tenniel, "THE NEMESIS OF NEGLECT", Punch, 29 September 1888, depicting a knife-wielding phantom labelled "CRIME" stalking out of neglected Whitechapel slum tenements (Public Domain).',
      },
      sourceB: {
        provenance:
          'From a report submitted to the Whitechapel Union Board of Guardians concerning vagrants at the South Grove Casual Ward and slum clearances near Royal Mint Street, March 1882.',
        text:
          'Demolishing the foul courts by Royal Mint Street to erect model artisan blocks has not housed the destitute classes who formerly slept there; unable to pay four shillings weekly rent in advance, hundreds of casual dockers and charwomen now crowd four and five to a bedstead in Flower and Dean Street, where drunkenness, petty theft, and desperation bring women nightly to the streets or our Casual Ward gates.',
      },
      model:
        '<p><strong>Source A</strong> is highly useful for illustrating how late-Victorian reformers and journalists connected East End slum neglect directly to violent Whitechapel crime in autumn 1888. Published in <em>Punch</em> on 29 September 1888—the very eve of the "Double Event"—John Tenniel portrays a ghastly shrouded phantom branded "CRIME" clutching a butcher’s knife as it emerges from crumbling dark steps strewn with broken crockery. Contextually, this reflects growing public recognition, reinforced a year later by Charles Booth’s 1889 poverty map (recording 35.7% East London poverty), that unlit rookeries, overcrowding, and extreme destitution bred theft and left ~1,200 vulnerable women exposed on nocturnal streets. Evaluating provenance, Tenniel drew a moralising political allegory for affluent national readers rather than a literal street record, yet its purpose powerfully reveals shifting Victorian attitudes blaming social neglect—not merely individual sin—for Whitechapel’s crime rate.</p>' +
        '<p><strong>Source B</strong> provides vital local administrative detail explaining <em>why</em> housing reform failed to break that link between poverty and crime in the early 1880s. Written for the Whitechapel Union Guardians in March 1882—shortly after the 1881 Peabody Estate opened on cleared Artisans’ Dwellings Act land—it shows how strict 4s-a-week advance rents displaced casual dockers and charwomen into even denser overcrowding along Flower and Dean Street, fuelling alcohol abuse, petty theft, and survival prostitution outside the dreaded South Grove Casual Ward. Regarding provenance, Poor Law Guardians monitored local relief costs firsthand, giving Source B strong factual grounding on housing displacement even though Guardians viewed the poor through strict Victorian workhouse deterrence assumptions.</p>' +
        '<p>Together, Source A captures national alarm over slum-bred crime while Source B proves how casual wages and unaffordable model rents trapped Whitechapel’s poorest residents in criminalised rookeries.</p>',
    },
    q2b: {
      targetSource: 'Source B',
      enquiry: 'the backgrounds and numbers of destitute people entering Whitechapel workhouses and casual wards in the 1880s',
      detail: '"desperation bring women nightly to the streets or our Casual Ward gates"',
      question:
        'How many destitute men and women were admitted nightly to the South Grove Casual Ward in Whitechapel during the 1880s, and what previous trades or addresses did they record?',
      sourceType:
        'Whitechapel Union Workhouse and South Grove Casual Ward admission, discharge, and creed registers (held at London Metropolitan Archives).',
      howHelps:
        'Official Poor Law admission ledgers recorded every entrant’s name, age, marital status, former occupation (e.g. charwoman, casual docker, seamstress), and reason for destitution, quantifying seasonal poverty trends.',
    },
    q3: {
      stem: 'Explain one way in which the treatment of Conscientious Objectors by the authorities in the Second World War was different from their treatment in the First World War.',
      model:
        '<p>One clear difference was that First World War tribunals relied heavily on harsh punitive imprisonment to deter refusal, whereas Second World War civilian tribunals offered far wider non-combatant and civilian work alternatives.</p>' +
        '<p>After the March 1916 Military Service Act in WWI (~16,000 COs), biased local tribunals containing military representatives rejected most moral claims and locked ~1,500 "absolutists" in brutal solitary confinement and hard-labour camps such as Dartmoor and Dyce (where 73 COs died from harsh conditions) while stripping them of the vote until 1926.</p>' +
        '<p>By contrast, during WWII (1939–45, over 59,000 male and female COs), fairer civilian-led tribunals framed Britain’s fight against Nazism around freedom of conscience—assigning nearly all objectors to farming, hospital orderlies, or Blitz bomb-disposal/ambulance service and imprisoning only ~3% as a last resort.</p>',
    },
    q4: {
      stem: 'Explain why vagabondage came to be treated as such a serious crime in sixteenth-century England.',
      stimulus: ['population growth, enclosures, and the Dissolution of the Monasteries', 'the 1547 Vagrancy Act and 1597–1601 Poor Laws'],
      model:
        '<p>First, severe demographic and economic upheaval across Tudor England forced tens of thousands of landless rural labourers onto the roads without local support. England’s population nearly doubled from ~2.4 million in 1500 to ~4 million by 1600, driving food prices sharply upward while real wages fell; simultaneously, wealthy landlords enclosed open arable fields for profitable sheep-farming—evicting tenant families—just after Henry VIII’s Dissolution of the Monasteries (1536–40) shut down the medieval abbey almshouses that had traditionally fed destitute travellers.</p>' +
        '<p>Second, Tudor monarchs and local gentry feared masterless, wandering strangers as a direct threat to social hierarchy, property, and royal security. Lacking any professional police force or standing army, authorities worried that crowds of unemployed "sturdy beggars" arriving in towns carried plague, committed theft, and could easily swell rebellions against Tudor religious and enclosure policies (such as Kett’s Rebellion in 1549 or the 1569 Northern Earls’ Revolt).</p>' +
        '<p>Finally, sensationalist cheap print culture amplified public moral panic, pushing Parliament to pass harsh statutory vagrancy codes. Mechanical printing presses circulated lurid pamphlets such as Thomas Harman’s 1567 <em>Caveat for Common Cursetors</em>, claiming organised criminal guilds of fake beggars ("Counterfeit Cranks" chewing soap to fake fits) preyed on honest ratepayers; consequently, MPs enacted punitive deterrence—from the extreme 1547 Vagrancy Act (branding with a "V") to the 1597 and 1601 Elizabethan Poor Laws whipping "undeserving" vagabonds or locking them in Bridewell Houses of Correction.</p>',
    },
    q5: {
      stem: '"Controversial miscarriages of justice such as the Derek Bentley case (1953) were the main reason why the death penalty for murder was abolished in 1965." How far do you agree? Explain your answer.',
      stimulus: ['Derek Bentley (1953), Timothy Evans, and Ruth Ellis', 'Sydney Silverman MP and the 1957 Homicide Act'],
      model:
        '<p>High-profile 1950s executions—above all the hanging of nineteen-year-old Derek Bentley in January 1953 alongside Timothy Evans (1950) and Ruth Ellis (1955)—were crucial moral shocks that exposed the cruelty and irreversibility of state hanging. Nevertheless, controversial cases alone did not abolish capital punishment—indeed, opinion polls in 1965 still showed most voters supported hanging: abolition ultimately depended on sustained parliamentary leadership by MPs like Sydney Silverman, the unworkable 1957 Homicide Act compromise, and fifty years of shifting liberal attitudes toward human rights and reform.</p>' +
        '<p>Powerful evidence highlights the catalytic impact of 1950s shock cases on press and parliamentary conscience. In January 1953 Derek Bentley—who had epilepsy and a mental age of ~10 and was already under police arrest on a Croydon warehouse roof when sixteen-year-old Christopher Craig shot PC Sidney Miles—was hanged at Wandsworth under "joint enterprise" over the ambiguous shout "Let him have it, Chris", despite the jury’s plea for mercy and 200 MPs signing a protest motion while shooter Craig lived because he was under eighteen. That same year, serial killer John Christie’s arrest at 10 Rillington Place proved Timothy Evans (hanged 1950) had been innocent, followed in 1955 by public revulsion at hanging abused mother Ruth Ellis—shattering faith in infallible gallows justice.</p>' +
        '<p>However, parliamentary agency and legislative failure were indispensable in turning moral unease into law against majority public opinion. Unlike 1836 Tolpuddle petitions, 1960s polls favoured keeping hanging; abolition succeeded only because Labour backbencher Sydney Silverman tirelessly introduced Private Member’s Bills and Home Secretary Roy Jenkins granted a cross-party free vote for the 1965 Murder (Abolition of Death Penalty) Act (made permanent in 1969, and extended to treason in 1998). Moreover, the government’s 1957 Homicide Act—splitting "capital" murder (e.g. shooting or killing a police officer) from "non-capital" murder—proved absurdly arbitrary in court, convincing wavering MPs that partial retention was unworkable.</p>' +
        '<p>Furthermore, long-term twentieth-century shifts toward welfare, human rights, and rehabilitation laid the essential groundwork decades earlier. Parliament had already banned hanging for under-16s (1908 Children Act), distressed mothers (1922 Infanticide Act), and under-18s (1933), while post-1945 rejection of Nazi state brutality and the 1948 Universal Declaration of Human Rights convinced educated lawmakers that civilised democracies should reform rather than execute.</p>' +
        '<p>In conclusion, while long-term liberal values set the direction and parliamentary free votes under Sydney Silverman delivered the decisive 1965 statute, the 1950s cases of Evans, Bentley, and Ellis were the vital catalyst that convinced MPs the British state could no longer risk hanging the innocent or vulnerable.</p>',
    },
    q6: {
      stem: '"Local communities played the most important role in enforcing the law in England between c1000 and c1700." How far do you agree? Explain your answer.',
      stimulus: ['Anglo-Saxon tithings and the hue and cry', 'royal Justices of the Peace and town watchmen'],
      model:
        '<p>Across the entire seven-hundred-year span from c1000 to c1700, England possessed zero salaried, uniformed professional police forces, meaning everyday street pursuit and apprehension of suspects rested overwhelmingly on unpaid local communities. Even so, local communities never enforced the law in isolation: from 1066 onward, monarchs and central Parliament steadily took command of courts, judges, and magistrates, while the Christian Church and wealthy individuals also shaped enforcement.</p>' +
        '<p>Substantial evidence confirms that grassroots community obligation remained the backbone of daily policing from Anglo-Saxon villages to Stuart towns. Under late Saxon kings and Norman frankpledge alike, every male aged twelve and over belonged to a ten-man tithing bound to produce lawbreaking members or pay shared fines, while every villager had to drop tools and join the hue and cry when a crime occurred. Under the 1285 Statute of Winchester and into Tudor/Stuart towns (c1500–c1700), unpaid local tradesmen served one-year rotations as parish or town constables assisted by unpaid householder night watchmen carrying lanterns and bells—proving neighbours still caught everyday thieves.</p>' +
        '<p>On the other hand, royal government centralisation steadily stripped judicial power away from village communities and placed courts under Crown authority. William I imposed royal sheriffs, Foresters, and Murdrum fines (1066); Henry II’s Assize of Clarendon (1166) sent royal circuit judges across England to apply unified Common Law; coroners investigated unnatural deaths from 1194; and above all the 1361 Justices of the Peace Act empowered monarch-appointed local gentry JPs in Quarter Sessions to supersede manor courts and enforce national Poor Laws and vagrancy statutes throughout c1500–c1700.</p>' +
        '<p>Furthermore, institutional shifts in the Church and individual profiteering highlight limits to community self-policing. In the early thirteenth century, Church courts, Sanctuary, and priests running trials by ordeal rivalled secular communities until Innocent III’s 1215 ordeal ban created 12-man trial juries and Tudor/Stuart monarchs curbed Church privilege (abolishing Sanctuary in 1623). Meanwhile, as sixteen- and seventeenth-century towns grew larger and more anonymous, unpaid watchmen struggled—prompting wealthy victims to hire private "thief-takers" or, during Civil War breakdown in 1645–47, self-appointed Witchfinder General Matthew Hopkins.</p>' +
        '<p>In conclusion, local communities played the most important practical role in catching everyday criminals on the ground throughout c1000–c1700 because no state police existed, yet royal centralisation via circuit judges and JPs increasingly controlled the courts and laws those communities had to enforce.</p>',
    },
  },
];

// ============================================================================
// SHARED PEARSON PAPER 1 PRINT CSS (`8.5mm` RULED LINE PITCH!)
// ============================================================================
const PEARSON_PAPER_CSS = `
  * { box-sizing: border-box; }
  html, body {
    margin: 0; padding: 0; background: #f1f5f9; color: #000000;
    font-family: Arial, Helvetica, sans-serif;
    -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important;
  }
  @page { size: A4 portrait; margin: 0; }
  .page {
    width: 210mm; height: 296.4mm; max-height: 296.4mm;
    background: #ffffff; margin: 12mm auto; padding: 11mm 14mm 12mm 14mm;
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.14); position: relative;
    page-break-after: always; break-after: page;
    display: flex; flex-direction: column; overflow: hidden;
  }
  .page:last-of-type { page-break-after: avoid !important; break-after: avoid !important; margin-bottom: 0; }
  @media print {
    html, body { background: #ffffff !important; margin: 0 !important; padding: 0 !important; }
    .page {
      margin: 0 !important; padding: 11mm 14mm 12mm 14mm !important; box-shadow: none !important;
      width: 210mm !important; height: 296.4mm !important; max-height: 296.4mm !important;
      page-break-inside: avoid !important; break-inside: avoid !important;
    }
    .page:last-of-type { page-break-after: avoid !important; break-after: avoid !important; }
  }
  .corner-reg-mark { position: absolute; top: 6.5mm; left: 12mm; width: 26px; height: 4.5px; background: #000000; }
  .pearson-frame {
    border: 1.2px solid #3f3f46; border-radius: 8px; padding: 16px 20px; margin-right: 11mm;
    flex: 1; display: flex; flex-direction: column; position: relative; background: #ffffff; overflow: hidden; min-height: 0;
  }
  .scanner-margin-zone {
    position: absolute; right: 3mm; top: 12mm; bottom: 16mm; width: 9.5mm;
    display: flex; flex-direction: column; justify-content: space-around; align-items: center;
    border-left: 1px dotted #71717a; padding-left: 2px; pointer-events: none;
  }
  .scanner-text {
    writing-mode: vertical-rl; transform: rotate(180deg); font-size: 7pt; font-weight: 800;
    color: #52525b; letter-spacing: 1.5px; white-space: nowrap; user-select: none;
  }
  .pearson-page-footer {
    height: 14mm; margin-top: 2.5mm; margin-right: 11mm;
    display: flex; align-items: center; justify-content: space-between; flex-shrink: 0;
  }
  .pearson-page-num { font-size: 11pt; font-weight: 900; width: 40px; }
  .pearson-barcode-block { flex: 1; display: flex; justify-content: center; }
  .pearson-footer-right { width: 95px; text-align: right; }
  .pearson-turn-over { font-size: 8.5pt; font-weight: 800; font-style: italic; }
  .reg-squares { font-size: 8.5pt; letter-spacing: 2px; color: #18181b; }
  .ruled-line { height: 8.5mm; border-bottom: 0.85pt dotted #52525b; width: 100%; flex-shrink: 0; }
  .archival-image { object-fit: contain !important; }
`;

function renderLines(n) {
  return Array(n).fill('<div class="ruled-line"></div>').join('');
}

function renderPearsonInteriorPage(pageNum, innerHtml, turnOver) {
  return `
  <div class="page">
    <div class="corner-reg-mark"></div>
    <div class="scanner-margin-zone">
      <div class="scanner-text">DO NOT WRITE IN THIS AREA</div>
      <div class="scanner-text">DO NOT WRITE IN THIS AREA</div>
      <div class="scanner-text">DO NOT WRITE IN THIS AREA</div>
    </div>
    <div class="pearson-frame">${innerHtml}</div>
    <div class="pearson-page-footer">
      <div class="pearson-page-num">${pageNum}</div>
      <div class="pearson-barcode-block">${BARCODE_SVG}</div>
      <div class="pearson-footer-right">
        ${turnOver ? '<span class="pearson-turn-over">Turn over &#9654;</span>' : '<span class="reg-squares">&#9632; &#9632; &#9632;</span>'}
      </div>
    </div>
  </div>`;
}

// ============================================================================
// 1. 16-PAGE QUESTION PAPER BUILDER
// ============================================================================
function buildMockQuestionBookletHtml(mock) {
  const renderStimulusBox = (bullets) => `
    <div style="margin-left:18px; border:1.2px solid #52525b; border-radius:5px; padding:7px 12px; margin-bottom:9px; font-size:8.6pt; line-height:1.35; background:#fafafa;">
      <div style="font-style:italic; margin-bottom:3px;">You <strong>may</strong> use the following in your answer:</div>
      <ul style="margin:0; padding-left:18px;">
        ${bullets.map((b) => `<li style="margin-bottom:2px;">${esc(b)}</li>`).join('')}
      </ul>
      <div style="font-style:italic; margin-top:3px;">You <strong>must</strong> also use information of your own.</div>
    </div>`;

  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="UTF-8">
  <title>${esc(mock.seriesLabel)} — Paper 1 Option 10 (1HI0/10): Crime and Punishment &amp; Whitechapel | The History Revision Hub</title>
  <style>${PEARSON_PAPER_CSS}</style>
</head>
<body>
  <!-- PAGE 1: CANDIDATE COVER -->
  <div class="page cover-page" style="justify-content:space-between; padding:10mm 15mm 11mm 15mm;">
    <div>
      <div style="font-size:8pt; font-weight:700; text-align:center; margin-bottom:4px; color:#27272a;" data-department-name="The History Department">
        <span class="school-brand-target">The History Department</span> &bull; Please check the examination details below before entering your candidate information
      </div>
      <div style="border:2px solid #000; border-radius:10px; padding:9px 14px; margin-bottom:10px; background:#fff;">
        <div style="display:flex; gap:12px; margin-bottom:7px;">
          <div style="flex:1;"><div style="font-size:8pt; margin-bottom:2px; font-weight:600;">Candidate surname</div><div style="border:1.5px solid #000; border-radius:4px; height:27px;"></div></div>
          <div style="flex:1.2;"><div style="font-size:8pt; margin-bottom:2px; font-weight:600;">Other names</div><div style="border:1.5px solid #000; border-radius:4px; height:27px;"></div></div>
        </div>
        <div style="display:flex; gap:14px;">
          <div>
            <div style="font-size:8pt; margin-bottom:2px; font-weight:600;">Centre Number</div>
            <div style="display:flex; gap:3px;">${Array(5).fill('<div style="border:1.5px solid #000; border-radius:3px; width:23px; height:27px;"></div>').join('')}</div>
          </div>
          <div>
            <div style="font-size:8pt; margin-bottom:2px; font-weight:600;">Candidate Number</div>
            <div style="display:flex; gap:3px;">${Array(4).fill('<div style="border:1.5px solid #000; border-radius:3px; width:23px; height:27px;"></div>').join('')}</div>
          </div>
        </div>
      </div>

      <div style="font-size:18pt; font-weight:900; letter-spacing:-0.4px; margin-bottom:7px;">The History Revision Hub &bull; GCSE (9–1) Practice</div>

      <div style="border:2px solid #000; border-radius:10px; padding:11px 14px; margin-bottom:9px; background:#fff;">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:8px;">
          <div>
            <div style="font-size:13pt; font-weight:800; margin-bottom:2px;">${esc(mock.seriesLabel)}</div>
            <div style="font-size:8.6pt; color:#18181b;">Time: <strong>1 hour 20 minutes</strong></div>
          </div>
          <div style="border:1.5px solid #000; border-radius:6px; padding:4px 10px; text-align:right; background:#f4f4f5;">
            <div style="font-size:7pt; font-weight:700; text-transform:uppercase;">Paper reference</div>
            <div style="font-size:14pt; font-weight:900; letter-spacing:0.5px;">1HI0/10</div>
          </div>
        </div>
        <div style="border-top:1.5px solid #000; padding-top:8px;">
          <div style="font-size:17.5pt; font-weight:900; margin:0; line-height:1.1;">History</div>
          <div style="font-size:10.8pt; font-weight:800; margin-top:2px;">PAPER 1: Thematic study and historic environment</div>
          <div style="font-size:9pt; font-weight:700; margin-top:2px; color:#18181b;">
            Option 10: Crime and punishment in Britain, c1000–present and Whitechapel, c1870–c1900: crime, policing and the inner city
          </div>
        </div>
      </div>

      <div style="display:flex; gap:10px; margin-bottom:10px;">
        <div style="flex:1; border:1.5px solid #000; border-radius:8px; padding:7px 12px; font-size:8.6pt;">
          <strong>You must have:</strong><br>Sources Booklet (enclosed)
        </div>
        <div style="width:102px; border:1.5px solid #000; border-radius:8px; display:flex; flex-direction:column; align-items:center; justify-content:center; font-size:8pt; font-weight:700; text-align:center; padding:4px;">
          <div>Total Marks</div>
          <div style="font-size:13pt; font-weight:900;">52</div>
        </div>
      </div>

      <div style="font-size:8.5pt; line-height:1.42; color:#000000;">
        <div style="margin-bottom:6px;">
          <strong>Instructions</strong>
          <ul style="margin:2px 0 0 0; padding-left:18px;">
            <li>Use <strong>black</strong> ink or ball-point pen.</li>
            <li><strong>Fill in the boxes</strong> at the top of this page with your name, centre number and candidate number.</li>
            <li>There are two sections in this question paper. Answer all parts of Questions 1 and 2 from <strong>Section A</strong>. From <strong>Section B</strong>, answer Questions 3 and 4 and then <strong>EITHER</strong> Question 5 <strong>OR</strong> Question 6.</li>
            <li>Answer the questions in the spaces provided &mdash; <em>there may be more space than you need.</em></li>
          </ul>
        </div>
        <div style="margin-bottom:6px;">
          <strong>Information</strong>
          <ul style="margin:2px 0 0 0; padding-left:18px;">
            <li>The total mark for this paper is <strong>52</strong> (Section A = 16 marks; Section B = 36 marks including 4 marks for SPaG).</li>
            <li>The marks for <strong>each</strong> question are shown in brackets &mdash; <em>use this as a guide as to how much time to spend on each question.</em></li>
            <li>The marks available for spelling, punctuation, grammar and use of specialist terminology are clearly indicated.</li>
          </ul>
        </div>
        <div>
          <strong>Advice</strong>
          <ul style="margin:2px 0 0 0; padding-left:18px;">
            <li>Read each question carefully before you start to answer it.</li>
            <li>Check your answers if you have time at the end.</li>
          </ul>
        </div>
      </div>
    </div>

    <div style="display:flex; justify-content:space-between; align-items:flex-end; padding-top:8px; border-top:1px solid #d4d4d8;">
      <div style="font-size:7.4pt; color:#3f3f46; line-height:1.3;">
        The History Revision Hub &bull; Independent Practice Paper<br>Not endorsed by Pearson Education Ltd
      </div>
      <div>${BARCODE_SVG}</div>
      <div style="display:flex; align-items:center; gap:10px;">
        <span style="font-size:9pt; font-weight:800; font-style:italic;">Turn over &#9654;</span>
      </div>
    </div>
  </div>

  <!-- PAGE 2: SECTION A Q1(a) & Q1(b) -->
  ${renderPearsonInteriorPage(
    2,
    `
    <div style="text-align:center; margin-bottom:14px; border-bottom:1.5px solid #000; padding-bottom:8px;">
      <div style="font-size:11.5pt; font-weight:900; letter-spacing:0.5px; margin-bottom:2px;">SECTION A</div>
      <div style="font-size:9.8pt; font-weight:800; margin-bottom:2px;">Whitechapel, c1870–c1900: crime, policing and the inner city</div>
      <div style="font-size:8.8pt; font-weight:700; color:#27272a;">Answer Questions 1(a), 1(b), 2(a) and 2(b).</div>
    </div>
    <div style="margin-bottom:20px;">
      <div style="display:flex; align-items:flex-start; justify-content:space-between; font-weight:700; font-size:9.8pt; margin-bottom:8px;">
        <div><span style="font-weight:900; margin-right:8px;">1 (a)</span> ${esc(mock.q1a.stem)}</div>
        <div style="font-weight:800; margin-left:8px;">(2)</div>
      </div>
      ${renderLines(6)}
    </div>
    <div>
      <div style="display:flex; align-items:flex-start; justify-content:space-between; font-weight:700; font-size:9.8pt; margin-bottom:8px;">
        <div><span style="font-weight:900; margin-right:8px;">1 (b)</span> ${esc(mock.q1b.stem)}</div>
        <div style="font-weight:800; margin-left:8px;">(2)</div>
      </div>
      ${renderLines(6)}
      <div style="text-align:right; font-weight:800; font-size:9pt; margin-top:10px;">(Total for Question 1 = 4 marks)</div>
    </div>`,
    false
  )}

  <!-- PAGE 3: SECTION A Q2(a) -->
  ${renderPearsonInteriorPage(
    3,
    `
    <div>
      <div style="display:flex; align-items:flex-start; justify-content:space-between; font-weight:700; font-size:9.8pt; margin-bottom:10px; line-height:1.35;">
        <div>
          <span style="font-weight:900; margin-right:6px;">2 (a)</span> Study Sources A and B in the Sources Booklet.<br><br>
          How useful are Sources A and B for an enquiry into ${esc(mock.q2a.enquiry)}?<br><br>
          Explain your answer, using Sources A and B and your knowledge of the historical context.
        </div>
        <div style="font-weight:800; margin-left:8px;">(8)</div>
      </div>
      ${renderLines(19)}
    </div>`,
    true
  )}

  <!-- PAGE 4: SECTION A Q2(a) CONTINUED -->
  ${renderPearsonInteriorPage(
    4,
    `
    <div style="font-size:8.8pt; color:#3f3f46; font-weight:700; margin-bottom:6px;">(Question 2(a) continued)</div>
    ${renderLines(23)}
    <div style="text-align:right; font-weight:800; font-size:9pt; margin-top:8px;">(Total for Question 2(a) = 8 marks)</div>`,
    false
  )}

  <!-- PAGE 5: SECTION A Q2(b) 4-PART STRUCTURED FOLLOW-UP BOX -->
  ${renderPearsonInteriorPage(
    5,
    `
    <div>
      <div style="display:flex; align-items:flex-start; justify-content:space-between; font-weight:700; font-size:9.8pt; margin-bottom:10px; line-height:1.35;">
        <div>
          <span style="font-weight:900; margin-right:6px;">2 (b)</span> Study ${esc(mock.q2b.targetSource)}.<br><br>
          How could you follow up ${esc(mock.q2b.targetSource)} to find out more about ${esc(mock.q2b.enquiry)}?<br><br>
          In your answer, you must give the question you would ask and the type of source you could use.<br><br>
          Complete the table below.
        </div>
        <div style="font-weight:800; margin-left:8px;">(4)</div>
      </div>

      <div style="border:1.6px solid #000000; border-radius:4px; overflow:hidden; margin-top:8px; margin-bottom:16px; background:#ffffff;">
        <div style="border-bottom:1.2px solid #3f3f46; padding:7px 10px;">
          <div style="font-size:8.8pt; font-weight:800; margin-bottom:2px;">Detail in ${esc(mock.q2b.targetSource)} that I would follow up:</div>
          ${renderLines(2)}
        </div>
        <div style="border-bottom:1.2px solid #3f3f46; padding:7px 10px;">
          <div style="font-size:8.8pt; font-weight:800; margin-bottom:2px;">Question I would ask:</div>
          ${renderLines(2)}
        </div>
        <div style="border-bottom:1.2px solid #3f3f46; padding:7px 10px;">
          <div style="font-size:8.8pt; font-weight:800; margin-bottom:2px;">What type of source I could use:</div>
          ${renderLines(2)}
        </div>
        <div style="padding:7px 10px;">
          <div style="font-size:8.8pt; font-weight:800; margin-bottom:2px;">How this might help answer my question:</div>
          ${renderLines(2)}
        </div>
      </div>

      <div style="display:flex; justify-content:space-between; align-items:center; border-top:1.6px solid #000; padding-top:8px; font-weight:900; font-size:9.5pt;">
        <div>(Total for Question 2 = 12 marks)</div>
        <div>TOTAL FOR SECTION A = 16 MARKS</div>
      </div>
    </div>`,
    true
  )}

  <!-- PAGE 6: SECTION B Q3 COMPARISON (4 MARKS) -->
  ${renderPearsonInteriorPage(
    6,
    `
    <div style="text-align:center; margin-bottom:12px; border-bottom:1.5px solid #000; padding-bottom:8px;">
      <div style="font-size:11.5pt; font-weight:900; letter-spacing:0.5px; margin-bottom:2px;">SECTION B</div>
      <div style="font-size:9.8pt; font-weight:800; margin-bottom:2px;">Crime and punishment in Britain, c1000–present</div>
      <div style="font-size:8.8pt; font-weight:700; color:#27272a;">Answer Questions 3 and 4. Then answer EITHER Question 5 OR Question 6.</div>
    </div>
    <div>
      <div style="display:flex; align-items:flex-start; justify-content:space-between; font-weight:700; font-size:9.8pt; margin-bottom:10px; line-height:1.35;">
        <div><span style="font-weight:900; margin-right:8px;">3</span> ${esc(mock.q3.stem)}</div>
        <div style="font-weight:800; margin-left:8px;">(4)</div>
      </div>
      ${renderLines(16)}
      <div style="text-align:right; font-weight:800; font-size:9pt; margin-top:10px;">(Total for Question 3 = 4 marks)</div>
    </div>`,
    false
  )}

  <!-- PAGE 7: SECTION B Q4 EXPLAIN WHY (12 MARKS) -->
  ${renderPearsonInteriorPage(
    7,
    `
    <div>
      <div style="display:flex; align-items:flex-start; justify-content:space-between; font-weight:700; font-size:9.8pt; margin-bottom:8px; line-height:1.35;">
        <div><span style="font-weight:900; margin-right:8px;">4</span> ${esc(mock.q4.stem)}</div>
        <div style="font-weight:800; margin-left:8px;">(12)</div>
      </div>
      ${renderStimulusBox(mock.q4.stimulus)}
      ${renderLines(18)}
    </div>`,
    true
  )}

  <!-- PAGE 8: Q4 CONTINUED -->
  ${renderPearsonInteriorPage(
    8,
    `
    <div style="font-size:8.8pt; color:#3f3f46; font-weight:700; margin-bottom:6px;">(Question 4 continued)</div>
    ${renderLines(24)}`,
    false
  )}

  <!-- PAGE 9: Q4 CONTINUED -->
  ${renderPearsonInteriorPage(
    9,
    `
    <div style="font-size:8.8pt; color:#3f3f46; font-weight:700; margin-bottom:6px;">(Question 4 continued)</div>
    ${renderLines(23)}
    <div style="text-align:right; font-weight:800; font-size:9pt; margin-top:8px;">(Total for Question 4 = 12 marks)</div>`,
    true
  )}

  <!-- PAGE 10: EITHER Q5 OR Q6 PROMPTS -->
  ${renderPearsonInteriorPage(
    10,
    `
    <div>
      <div style="border:2px solid #000; border-radius:6px; padding:9px 14px; margin-bottom:12px; background:#fafafa;">
        <div style="font-weight:900; font-size:10pt; margin-bottom:3px;">Answer EITHER Question 5 OR Question 6.</div>
        <div style="font-size:8.6pt; color:#18181b;">Spelling, punctuation, grammar and use of specialist terminology will be assessed in this question.</div>
      </div>

      <div style="margin-bottom:16px;">
        <div style="font-weight:900; font-size:9.5pt; margin-bottom:4px;">EITHER</div>
        <div style="display:flex; align-items:flex-start; justify-content:space-between; font-weight:700; font-size:9.5pt; margin-bottom:6px; line-height:1.35;">
          <div><span style="font-weight:900; margin-right:6px;">5</span> ${esc(mock.q5.stem)}</div>
          <div style="font-weight:800; margin-left:8px;">(16)</div>
        </div>
        ${renderStimulusBox(mock.q5.stimulus)}
        <div style="text-align:right; font-size:8.2pt; font-weight:700; color:#27272a;">
          (Total for spelling, punctuation, grammar and use of specialist terminology = 4 marks)<br>
          <strong>(Total for Question 5 = 20 marks)</strong>
        </div>
      </div>

      <div style="border-top:1px dashed #71717a; padding-top:14px;">
        <div style="font-weight:900; font-size:9.5pt; margin-bottom:4px;">OR</div>
        <div style="display:flex; align-items:flex-start; justify-content:space-between; font-weight:700; font-size:9.5pt; margin-bottom:6px; line-height:1.35;">
          <div><span style="font-weight:900; margin-right:6px;">6</span> ${esc(mock.q6.stem)}</div>
          <div style="font-weight:800; margin-left:8px;">(16)</div>
        </div>
        ${renderStimulusBox(mock.q6.stimulus)}
        <div style="text-align:right; font-size:8.2pt; font-weight:700; color:#27272a;">
          (Total for spelling, punctuation, grammar and use of specialist terminology = 4 marks)<br>
          <strong>(Total for Question 6 = 20 marks)</strong>
        </div>
      </div>
    </div>`,
    false
  )}

  <!-- PAGE 11: CANDIDATE CHOICE TICK-BOX & ESSAY START -->
  ${renderPearsonInteriorPage(
    11,
    `
    <div>
      <div style="border:1.6px solid #000; border-radius:5px; padding:8px 12px; margin-bottom:10px; background:#fafafa;">
        <div style="font-size:8.5pt; color:#18181b; margin-bottom:6px; line-height:1.35;">
          Indicate which question you are answering by marking a cross in the box &#9744;. If you change your mind, put a line through the box &#9745; and then indicate your new question with a cross &#9744;.
        </div>
        <div style="display:flex; gap:28px; font-size:9.2pt; font-weight:900; align-items:center;">
          <div>Chosen question number:</div>
          <div style="display:flex; align-items:center; gap:7px;"><div style="width:16px; height:16px; border:1.6px solid #000; background:#fff;"></div><span>Question 5</span></div>
          <div style="display:flex; align-items:center; gap:7px;"><div style="width:16px; height:16px; border:1.6px solid #000; background:#fff;"></div><span>Question 6</span></div>
        </div>
      </div>
      ${renderLines(20)}
    </div>`,
    true
  )}

  <!-- PAGES 12–14: ESSAY CONTINUATION PAGES -->
  ${renderPearsonInteriorPage(
    12,
    `<div style="font-size:8.8pt; color:#3f3f46; font-weight:700; margin-bottom:6px;">(Question 5/6 continued)</div>${renderLines(24)}`,
    false
  )}
  ${renderPearsonInteriorPage(
    13,
    `<div style="font-size:8.8pt; color:#3f3f46; font-weight:700; margin-bottom:6px;">(Question 5/6 continued)</div>${renderLines(24)}`,
    true
  )}
  ${renderPearsonInteriorPage(
    14,
    `<div style="font-size:8.8pt; color:#3f3f46; font-weight:700; margin-bottom:6px;">(Question 5/6 continued)</div>${renderLines(24)}`,
    false
  )}

  <!-- PAGE 15: FINAL ESSAY LINES & PAPER TOTALS -->
  ${renderPearsonInteriorPage(
    15,
    `
    <div style="font-size:8.8pt; color:#3f3f46; font-weight:700; margin-bottom:6px;">(Question 5/6 continued)</div>
    ${renderLines(21)}
    <div style="display:flex; justify-content:space-between; align-items:center; border-top:1.6px solid #000; padding-top:8px; margin-top:8px; font-weight:900; font-size:9.5pt;">
      <div>TOTAL FOR SECTION B = 36 MARKS</div>
      <div>TOTAL FOR PAPER = 52 MARKS</div>
    </div>`,
    true
  )}

  <!-- PAGE 16: BACK COVER BLANK PAGE -->
  ${renderPearsonInteriorPage(
    16,
    `<div style="margin:auto 0; text-align:center;"><h2 style="font-size:15pt; font-weight:900; letter-spacing:2px; color:#27272a;">BLANK PAGE</h2></div>`,
    false
  )}

  <script>
    (function () {
      try {
        var s = (new URLSearchParams(window.location.search).get('school') || '').trim();
        if (s) document.querySelectorAll('.school-brand-target').forEach(function (el) { el.textContent = s; });
      } catch (e) {}
    })();
  </script>
</body>
</html>`;
}

// ============================================================================
// 2. 4-PAGE LOOSE WHITECHAPEL SOURCES BOOKLET BUILDER
// ============================================================================
function buildSourcesBookletHtml(mock) {
  const srcAImg = getBase64Image(mock.q2a.sourceA.image);

  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="UTF-8">
  <title>${esc(mock.seriesLabel)} — Sources Booklet (1HI0/10) | The History Revision Hub</title>
  <style>
    ${PEARSON_PAPER_CSS}
    .source-title { font-weight: 800; font-size: 9.8pt; margin-bottom: 10px; line-height: 1.42; color: #000000; }
    .source-plate-wrap {
      flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center;
      border: 1.2px solid #52525b; border-radius: 6px; padding: 10px; background: #fafafa; min-height: 0;
    }
    .source-plate-img { max-width: 100%; max-height: 145mm; object-fit: contain !important; display: block; }
    .source-caption { font-size: 8.5pt; color: #18181b; margin-top: 8px; font-style: italic; text-align: center; line-height: 1.35; }
    .source-written-box {
      border: 1.4px solid #18181b; border-radius: 6px; padding: 18px 20px; background: #fafafa;
      font-family: Georgia, "Times New Roman", serif; font-size: 10.8pt; line-height: 1.65; color: #000000;
    }
  </style>
</head>
<body>
  <!-- PAGE 1: LOOSE SOURCES BOOKLET COVER -->
  <div class="page cover-page" style="justify-content:space-between; padding:14mm 16mm;">
    <div>
      <div style="font-size:8.5pt; font-weight:800; text-transform:uppercase; letter-spacing:0.6px; margin-bottom:6px; color:#27272a;" data-department-name="The History Department">
        <span class="school-brand-target">The History Department</span> &bull; THE HISTORY REVISION HUB
      </div>
      <div style="font-size:19pt; font-weight:900; letter-spacing:-0.4px; margin-bottom:12px;">GCSE (9–1) History Practice</div>
      <div style="border:2px solid #000; border-radius:10px; padding:14px 16px; margin-bottom:20px; background:#fff;">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:10px;">
          <div>
            <div style="font-size:14pt; font-weight:800; margin-bottom:2px;">${esc(mock.seriesLabel)}</div>
            <div style="font-size:9pt; color:#18181b;">Time: 1 hour 20 minutes</div>
          </div>
          <div style="border:1.5px solid #000; border-radius:6px; padding:4px 10px; text-align:right; background:#f4f4f5;">
            <div style="font-size:7pt; font-weight:700; text-transform:uppercase;">Paper reference</div>
            <div style="font-size:15pt; font-weight:900; letter-spacing:0.5px;">1HI0/10</div>
          </div>
        </div>
        <div style="border-top:1.5px solid #000; padding-top:10px;">
          <div style="font-size:19pt; font-weight:900; margin:0; line-height:1.1;">History</div>
          <div style="font-size:11.5pt; font-weight:800; margin-top:3px;">PAPER 1: Thematic study and historic environment</div>
          <div style="font-size:9.4pt; font-weight:700; margin-top:3px; color:#18181b;">
            Option 10: Crime and punishment in Britain, c1000–present and Whitechapel, c1870–c1900: crime, policing and the inner city
          </div>
        </div>
      </div>

      <div style="border:2.5px solid #000; border-radius:10px; padding:28px 20px; text-align:center; margin:26px 0; background:#fcfcfc;">
        <h1 style="font-size:26pt; font-weight:900; letter-spacing:1px; margin:0 0 8px 0;">Sources Booklet</h1>
        <p style="font-size:10.5pt; font-weight:700; color:#27272a; margin:0;">Do not return this Booklet with the question paper.</p>
      </div>

      <div style="margin-top:18px; border-left:3.5px solid #000; padding-left:14px; font-size:9.5pt; line-height:1.6; color:#000000;">
        <strong>Sources for use with Section A: Whitechapel, c1870–c1900.</strong><br>
        This booklet contains <strong>Source A</strong> (Page 2) and <strong>Source B</strong> (Page 3) for use with Question 2(a) and Question 2(b) on the question paper.
      </div>
    </div>

    <div style="display:flex; justify-content:space-between; align-items:flex-end; padding-top:10px; border-top:1px solid #d4d4d8;">
      <div style="font-size:7.4pt; color:#3f3f46; line-height:1.3;">
        The History Revision Hub &bull; Independent Practice Paper<br>Not endorsed by Pearson Education Ltd
      </div>
      <div>${BARCODE_SVG}</div>
      <div style="font-size:9pt; font-weight:800; font-style:italic;">Turn over &#9654;</div>
    </div>
  </div>

  <!-- PAGE 2: SOURCE A (UNCROPPED ARCHIVAL VISUAL PLATE) -->
  ${renderPearsonInteriorPage(
    2,
    `
    <div style="font-size:11pt; font-weight:900; border-bottom:2px solid #000; padding-bottom:4px; margin-bottom:10px;">
      Sources for use with Section A.
    </div>
    <div class="source-title"><strong>Source A:</strong> ${esc(mock.q2a.sourceA.provenance)}</div>
    <div class="source-plate-wrap">
      <img src="${srcAImg}" class="source-plate-img archival-image" alt="Source A primary archival visual plate">
      <div class="source-caption">${esc(mock.q2a.sourceA.caption)}</div>
    </div>`,
    false
  )}

  <!-- PAGE 3: SOURCE B (PRIMARY ARCHIVAL WRITTEN RECORD) -->
  ${renderPearsonInteriorPage(
    3,
    `
    <div style="font-size:11pt; font-weight:900; border-bottom:2px solid #000; padding-bottom:4px; margin-bottom:12px;">
      Sources for use with Section A (continued).
    </div>
    <div class="source-title"><strong>Source B:</strong> ${esc(mock.q2a.sourceB.provenance)}</div>
    <div class="source-written-box">
      &ldquo;${esc(mock.q2a.sourceB.text)}&rdquo;
    </div>
    <div style="margin-top:auto; border-top:1px dashed #a1a1aa; padding-top:10px; font-size:8.6pt; color:#27272a;">
      <strong>END OF SOURCES FOR SECTION A</strong> &mdash; Use Sources A and B to answer Question 2(a) and ${esc(mock.q2b.targetSource)} to answer Question 2(b) in your Question Booklet.
    </div>`,
    true
  )}

  <!-- PAGE 4: BACK PAGE BLANK -->
  ${renderPearsonInteriorPage(
    4,
    `<div style="margin:auto 0; text-align:center;"><h2 style="font-size:15pt; font-weight:900; letter-spacing:2px; color:#27272a;">BLANK PAGE</h2></div>`,
    false
  )}

  <script>
    (function () {
      try {
        var s = (new URLSearchParams(window.location.search).get('school') || '').trim();
        if (s) document.querySelectorAll('.school-brand-target').forEach(function (el) { el.textContent = s; });
      } catch (e) {}
    })();
  </script>
</body>
</html>`;
}

// ============================================================================
// 3. TEACHER MARK SCHEME & GRADE 9 WAGOLLS BUILDER
// ============================================================================
function buildMarkSchemeHtml(mock) {
  const srcAImg = getBase64Image(mock.q2a.sourceA.image);

  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(mock.seriesLabel)} — Teacher Mark Scheme &amp; Grade 9 WAGOLLs (1HI0/10) | The History Revision Hub</title>
  <style>
    * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Arial, sans-serif; }
    body { margin: 0 auto; padding: 20px; background: #f8fafc; color: #0f172a; max-width: 920px; }
    .no-print { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; }
    .banner { background: #0f172a; color: #ffffff; padding: 18px 22px; border-radius: 8px; border-bottom: 4px solid #991b1b; margin-bottom: 18px; }
    .sec-hdr { background: #450a0a; color: #ffffff; padding: 8px 14px; border-radius: 5px; font-weight: 800; font-size: 10.5pt; text-transform: uppercase; letter-spacing: 0.5px; margin: 18px 0 12px 0; }
    .q-card { background: #ffffff; border: 1.4px solid #cbd5e1; border-radius: 8px; padding: 16px 18px; margin-bottom: 16px; page-break-inside: avoid; break-inside: avoid; }
    .q-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; font-weight: 800; font-size: 10.5pt; color: #0f172a; margin-bottom: 8px; }
    .rubric-box { background: #fef2f2; border-left: 4px solid #991b1b; padding: 8px 12px; border-radius: 4px; font-size: 8.8pt; line-height: 1.4; margin-bottom: 10px; color: #1e293b; }
    .wagoll-box { background: #f0fdf4; border-left: 4px solid #047857; padding: 12px 15px; border-radius: 4px; font-family: Georgia, serif; font-size: 9.6pt; line-height: 1.55; color: #0f172a; }
    .wagoll-box p { margin: 0 0 9px 0; }
    .wagoll-box p:last-child { margin-bottom: 0; }
    .wagoll-title { font-family: Arial, sans-serif; font-weight: 800; font-size: 8.2pt; text-transform: uppercase; letter-spacing: 0.5px; color: #065f46; margin-bottom: 6px; }
    .sources-ref { display: grid; grid-template-columns: 210px 1fr; gap: 14px; border: 1.4px solid #cbd5e1; border-radius: 8px; padding: 12px 14px; background: #ffffff; margin-bottom: 14px; page-break-inside: avoid; break-inside: avoid; }
    .sources-ref img { width: 100%; max-height: 180px; object-fit: contain !important; border: 1px solid #94a3b8; border-radius: 4px; }
    .fu-table { width: 100%; border-collapse: collapse; font-size: 9pt; margin-top: 6px; }
    .fu-table td { border: 1px solid #94a3b8; padding: 6px 9px; vertical-align: top; }
    .fu-table td:first-child { width: 34%; font-weight: 800; background: #f8fafc; font-family: Arial, sans-serif; }
    @media print {
      .no-print { display: none !important; }
      body { padding: 0; background: #ffffff; max-width: none; }
      .q-card, .sources-ref { box-shadow: none; }
    }
  </style>
</head>
<body>
  <div class="no-print">
    <a href="/?unit=crime_punishment&amp;view=mock-exams" style="color:#991b1b; text-decoration:none; font-weight:800;">&larr; Back to Crime &amp; Punishment Mock Hub</a>
    <button onclick="window.print()" style="background:#450a0a; color:#fff; border:none; padding:7px 14px; border-radius:5px; font-weight:700; cursor:pointer;">Print Mark Scheme</button>
  </div>

  <div class="banner" data-department-name="The History Department">
    <div style="font-size:8pt; font-weight:800; text-transform:uppercase; letter-spacing:0.8px; color:#fca5a5;">
      <span class="school-brand-target">The History Department</span> &bull; THE HISTORY REVISION HUB TEACHER MARK SCHEME &amp; GRADE 9 WAGOLLS
    </div>
    <h1 style="margin:5px 0 4px 0; font-size:15pt;">${esc(mock.seriesLabel)}: ${esc(mock.subtitle)}</h1>
    <div style="font-size:9pt; color:#e2e8f0;">Pearson Edexcel GCSE (9–1) Paper 1 Option 10 (1HI0/10) &bull; 52 Marks Total &bull; 1 Hour 20 Minutes</div>
  </div>

  <div class="sec-hdr">Section A: Whitechapel, c1870–c1900: Crime, Policing and the Inner City (16 Marks)</div>

  <div class="sources-ref">
    <div>
      <img src="${srcAImg}" class="archival-image" alt="Source A reference">
      <div style="font-size:7.6pt; color:#475569; margin-top:4px; line-height:1.25;">${esc(mock.q2a.sourceA.caption)}</div>
    </div>
    <div style="font-size:8.8pt; line-height:1.45;">
      <div style="margin-bottom:8px;"><strong>Source A Provenance:</strong> ${esc(mock.q2a.sourceA.provenance)}</div>
      <div style="margin-bottom:4px;"><strong>Source B Provenance:</strong> ${esc(mock.q2a.sourceB.provenance)}</div>
      <div style="font-family:Georgia, serif; background:#f8fafc; border:1px solid #e2e8f0; padding:8px 10px; border-radius:4px;">&ldquo;${esc(mock.q2a.sourceB.text)}&rdquo;</div>
    </div>
  </div>

  <div class="q-card">
    <div class="q-head"><span>1 (a) ${esc(mock.q1a.stem)}</span><span>[2 Marks]</span></div>
    <div class="rubric-box"><strong>AO1 (2 marks):</strong> Award 1 mark for identifying a valid feature and 1 mark for specific supporting Whitechapel detail.</div>
    <div class="wagoll-box"><div class="wagoll-title">Examiner Model Answer (2/2 Marks)</div>${mock.q1a.model}</div>
  </div>

  <div class="q-card">
    <div class="q-head"><span>1 (b) ${esc(mock.q1b.stem)}</span><span>[2 Marks]</span></div>
    <div class="rubric-box"><strong>AO1 (2 marks):</strong> Award 1 mark for identifying a valid feature and 1 mark for specific supporting Whitechapel detail.</div>
    <div class="wagoll-box"><div class="wagoll-title">Examiner Model Answer (2/2 Marks)</div>${mock.q1b.model}</div>
  </div>

  <div class="q-card">
    <div class="q-head"><span>2 (a) How useful are Sources A and B for an enquiry into ${esc(mock.q2a.enquiry)}?</span><span>[8 Marks]</span></div>
    <div class="rubric-box"><strong>AO3 (8 marks):</strong> Level 1 (1–2m) simple surface comments; Level 2 (3–5m) evaluates content OR provenance with some context; <strong>Level 3 (6–8m)</strong> sustained judgement on BOTH Sources A and B integrating source content, accurate Whitechapel contextual knowledge, and Nature/Origin/Purpose tied directly to the enquiry.</div>
    <div class="wagoll-box"><div class="wagoll-title">Grade 9 Exemplar WAGOLL (8/8 Marks)</div>${mock.q2a.model}</div>
  </div>

  <div class="q-card">
    <div class="q-head"><span>2 (b) How could you follow up ${esc(mock.q2b.targetSource)} to find out more about ${esc(mock.q2b.enquiry)}?</span><span>[4 Marks]</span></div>
    <div class="rubric-box"><strong>AO3 (4 marks):</strong> 1 mark each for: (1) valid detail from ${esc(mock.q2b.targetSource)}, (2) linked historical enquiry question, (3) specific contemporary primary archival record, and (4) clear explanation of how that source answers the question.</div>
    <div class="wagoll-box">
      <div class="wagoll-title">Grade 9 Exemplar Follow-Up Table (4/4 Marks)</div>
      <table class="fu-table">
        <tr><td>Detail in ${esc(mock.q2b.targetSource)} I would follow up:</td><td>${esc(mock.q2b.detail)}</td></tr>
        <tr><td>Question I would ask:</td><td>${esc(mock.q2b.question)}</td></tr>
        <tr><td>What type of source I could use:</td><td>${esc(mock.q2b.sourceType)}</td></tr>
        <tr><td>How this might help answer my question:</td><td>${esc(mock.q2b.howHelps)}</td></tr>
      </table>
    </div>
  </div>

  <div class="sec-hdr">Section B: Crime and Punishment in Britain, c1000–present (36 Marks incl. 4 SPaG)</div>

  <div class="q-card">
    <div class="q-head"><span>3. ${esc(mock.q3.stem)}</span><span>[4 Marks]</span></div>
    <div class="rubric-box"><strong>AO1 (2m) + AO2 (2m):</strong> Level 1 (1–2m) general comparison; <strong>Level 2 (3–4m)</strong> identifies ONE clear similarity/difference supported with specific factual detail from BOTH named historical periods.</div>
    <div class="wagoll-box"><div class="wagoll-title">Grade 9 Exemplar WAGOLL (4/4 Marks)</div>${mock.q3.model}</div>
  </div>

  <div class="q-card">
    <div class="q-head"><span>4. ${esc(mock.q4.stem)}</span><span>[12 Marks]</span></div>
    <div class="rubric-box"><strong>AO1 (6m) + AO2 (6m):</strong> Stimulus: <em>${esc(mock.q4.stimulus.join(' • '))}</em>. Level 1 (1–3m); Level 2 (4–6m); Level 3 (7–9m); <strong>Level 4 (10–12m)</strong> analytical explanation of three distinct causes showing causal links ("because / consequently") and deploying rich own knowledge beyond the stimulus bullets (cap at 8m if no own knowledge beyond stimulus).</div>
    <div class="wagoll-box"><div class="wagoll-title">Grade 9 Exemplar WAGOLL (12/12 Marks)</div>${mock.q4.model}</div>
  </div>

  <div class="q-card">
    <div class="q-head"><span>5. (EITHER) ${esc(mock.q5.stem)}</span><span>[16 + 4 SPaG = 20 Marks]</span></div>
    <div class="rubric-box"><strong>AO1 (6m) + AO2 (10m) + SPaG (4m):</strong> Stimulus: <em>${esc(mock.q5.stimulus.join(' • '))}</em>. <strong>Level 4 (13–16m + 4m SPaG)</strong> balanced evaluation weighing the stated factor against at least two alternative factors across the full period, reaching a sustained criteria-based overall judgement using accurate specialist legal terminology.</div>
    <div class="wagoll-box"><div class="wagoll-title">Question 5 Grade 9 Exemplar WAGOLL (20/20 Marks)</div>${mock.q5.model}</div>
  </div>

  <div class="q-card">
    <div class="q-head"><span>6. (OR) ${esc(mock.q6.stem)}</span><span>[16 + 4 SPaG = 20 Marks]</span></div>
    <div class="rubric-box"><strong>AO1 (6m) + AO2 (10m) + SPaG (4m):</strong> Stimulus: <em>${esc(mock.q6.stimulus.join(' • '))}</em>. Full-mark exemplar provided so teachers can mark whichever option each candidate selects.</div>
    <div class="wagoll-box"><div class="wagoll-title">Question 6 Grade 9 Exemplar WAGOLL (20/20 Marks)</div>${mock.q6.model}</div>
  </div>

  <script>
    (function () {
      try {
        var s = (new URLSearchParams(window.location.search).get('school') || '').trim();
        if (s) document.querySelectorAll('.school-brand-target').forEach(function (el) { el.textContent = s; });
      } catch (e) {}
    })();
  </script>
</body>
</html>`;
}

// ============================================================================
// PUPPETEER RENDER & VERIFICATION HELPERS
// ============================================================================
async function compilePagedPdf(browser, htmlPath, pdfPath, expectedPages) {
  const page = await browser.newPage();
  try {
    await page.setViewport({ width: 794, height: 1123 });
    await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'networkidle0' });
    await page.emulateMediaType('print');

    await page.evaluate(() => {
      document.querySelectorAll('.page').forEach((el) => {
        const frame = el.querySelector('.pearson-frame') || el;
        let step = 0;
        while (frame.scrollHeight > frame.clientHeight + 1 && step < 12) {
          step++;
          const ratio = Math.max(0.88, (frame.clientHeight - 4) / frame.scrollHeight);
          Array.from(frame.children).forEach((ch) => {
            const cur = parseFloat(ch.style.zoom || '1');
            ch.style.zoom = String(Math.min(1, cur * ratio));
          });
        }
      });
    });

    await page.pdf({
      path: pdfPath,
      format: 'A4',
      printBackground: true,
      margin: { top: '0mm', right: '0mm', bottom: '0mm', left: '0mm' },
    });

    const buf = fs.readFileSync(pdfPath);
    if (buf.length >= MAX_PDF_BYTES) {
      throw new Error(`❌ PDF SIZE GATE FAILED: ${pdfPath} >= 24 MiB`);
    }
    const parsed = await pdfParse(buf);
    if (expectedPages != null && parsed.numpages !== expectedPages) {
      throw new Error(
        `❌ PAGE COUNT GATE FAILED: ${path.basename(pdfPath)} rendered ${parsed.numpages} pages (expected strictly ${expectedPages})!`
      );
    }
    return { pages: parsed.numpages, kb: Math.round(buf.length / 1024) };
  } finally {
    await page.close();
  }
}

async function compileFlowMarkSchemePdf(browser, htmlPath, pdfPath) {
  const page = await browser.newPage();
  try {
    await page.setViewport({ width: 794, height: 1123 });
    await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'networkidle0' });
    await page.emulateMediaType('print');
    await page.pdf({
      path: pdfPath,
      format: 'A4',
      printBackground: true,
      margin: { top: '10mm', right: '10mm', bottom: '10mm', left: '10mm' },
    });
    const buf = fs.readFileSync(pdfPath);
    const parsed = await pdfParse(buf);
    return { pages: parsed.numpages, kb: Math.round(buf.length / 1024) };
  } finally {
    await page.close();
  }
}

function buildMasteryPackLandingHtml(totalPages) {
  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="UTF-8">
  <title>Crime and Punishment &amp; Whitechapel (1HI0/10) — Complete Mastery Exam Pack | The History Revision Hub</title>
  <style>
    html, body { margin: 0; padding: 0; height: 100%; background: #0f172a; font-family: system-ui, -apple-system, sans-serif; color: #f8fafc; display: flex; flex-direction: column; }
    .topbar { background: #0f172a; border-bottom: 2px solid #991b1b; padding: 8px 16px; display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; font-size: 13px; }
    .topbar a { color: #fca5a5; text-decoration: none; font-weight: 700; margin-left: 10px; }
    iframe { flex: 1; width: 100%; border: 0; display: block; }
  </style>
</head>
<body>
  <div class="topbar">
    <div><strong>Paper 1 Option 10 (1HI0/10) Mastery Exam Pack</strong> &bull; 4 Predicted 52m Mocks + 4 &times; 4p Sources Booklets + 4 Grade 9 Mark Schemes (${totalPages} Pages)</div>
    <div>
      <a href="/units/crime_punishment/mock_a_2026_predict.html">Mock A</a>
      <a href="/units/crime_punishment/mock_b_2026_predict.html">Mock B</a>
      <a href="/units/crime_punishment/mock_c_2026_predict.html">Mock C</a>
      <a href="/units/crime_punishment/mock_radar_2026_predict.html">Radar Mock</a>
      <a href="/pdfs/crime_punishment_mastery_pack_FULL.pdf" download>&darr; Download Full Pack PDF</a>
    </div>
  </div>
  <iframe src="/pdfs/crime_punishment_mastery_pack_FULL.pdf" title="Crime and Punishment Complete Mastery Exam Pack"></iframe>
</body>
</html>`;
}

async function main() {
  fs.mkdirSync(PUB_UNIT_DIR, { recursive: true });
  fs.mkdirSync(MIRROR_UNIT_DIR, { recursive: true });
  fs.mkdirSync(MOCK_PDF_DIR, { recursive: true });
  fs.mkdirSync(PUB_PDF_DIR, { recursive: true });

  const chromePath =
    process.env.PUPPETEER_EXECUTABLE_PATH ||
    [
      'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    ].find((p) => fs.existsSync(p));

  const browser = await puppeteer.launch({
    headless: 'new',
    ...(chromePath ? { executablePath: chromePath } : {}),
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const allMergedPaths = [];

  try {
    for (const mock of MOCK_SUITE) {
      const qHtml = buildMockQuestionBookletHtml(mock);
      const sbHtml = buildSourcesBookletHtml(mock);
      const msHtml = buildMarkSchemeHtml(mock);

      const qPubHtml = path.join(PUB_UNIT_DIR, `${mock.fileStem}.html`);
      const qMirHtml = path.join(MIRROR_UNIT_DIR, `${mock.fileStem}.html`);
      const sbPubHtml = path.join(PUB_UNIT_DIR, `${mock.fileStem}_sources_booklet.html`);
      const sbMirHtml = path.join(MIRROR_UNIT_DIR, `${mock.fileStem}_sources_booklet.html`);
      const msPubHtml = path.join(PUB_UNIT_DIR, `${mock.fileStem}_mark_scheme.html`);
      const msMirHtml = path.join(MIRROR_UNIT_DIR, `${mock.fileStem}_mark_scheme.html`);

      fs.writeFileSync(qPubHtml, qHtml, 'utf8');
      fs.writeFileSync(qMirHtml, qHtml, 'utf8');
      fs.writeFileSync(sbPubHtml, sbHtml, 'utf8');
      fs.writeFileSync(sbMirHtml, sbHtml, 'utf8');
      fs.writeFileSync(msPubHtml, msHtml, 'utf8');
      fs.writeFileSync(msMirHtml, msHtml, 'utf8');

      const qPdfPath = path.join(MOCK_PDF_DIR, `${mock.fileStem}.pdf`);
      const sbPdfPath = path.join(MOCK_PDF_DIR, `${mock.fileStem}_sources_booklet.pdf`);
      const msPdfPath = path.join(MOCK_PDF_DIR, `${mock.fileStem}_mark_scheme.pdf`);

      const qRes = await compilePagedPdf(browser, qPubHtml, qPdfPath, 16);
      const sbRes = await compilePagedPdf(browser, sbPubHtml, sbPdfPath, 4);
      const msRes = await compileFlowMarkSchemePdf(browser, msPubHtml, msPdfPath);

      // Copy to root `public/pdfs/crime_punishment_mock_{a,b,c,radar}[_mark_scheme].pdf` so `data/crime_punishment.json` `mock_exams` links resolve cleanly!
      fs.copyFileSync(qPdfPath, path.join(PUB_PDF_DIR, `${mock.rootPdfStem}.pdf`));
      fs.copyFileSync(msPdfPath, path.join(PUB_PDF_DIR, `${mock.rootPdfStem}_mark_scheme.pdf`));

      allMergedPaths.push(qPdfPath, sbPdfPath, msPdfPath);
      console.log(
        `✅ ${mock.seriesLabel.padEnd(28)} | Paper: ${qRes.pages}/16p (${qRes.kb} KB) | Sources Booklet: ${sbRes.pages}/4p (${sbRes.kb} KB) | Mark Scheme: ${msRes.pages}p (${msRes.kb} KB)`
      );
    }
  } finally {
    await browser.close();
  }

  // Merge all 4 Question Papers + 4 Sources Booklets + 4 Mark Schemes into `crime_punishment_mastery_pack_FULL.pdf`
  const merged = await PDFDocument.create();
  for (const p of allMergedPaths) {
    const src = await PDFDocument.load(fs.readFileSync(p));
    const copied = await merged.copyPages(src, src.getPageIndices());
    copied.forEach((pg) => merged.addPage(pg));
  }
  const fullBytes = Buffer.from(await merged.save());
  if (fullBytes.length >= MAX_PDF_BYTES) {
    throw new Error(
      `❌ FULL MASTERY PACK SIZE GATE FAILED: ${(fullBytes.length / 1048576).toFixed(2)} MiB >= 24 MiB!`
    );
  }
  const fullPdfPath = path.join(PUB_PDF_DIR, 'crime_punishment_mastery_pack_FULL.pdf');
  fs.writeFileSync(fullPdfPath, fullBytes);

  const fullParsed = await pdfParse(fullBytes);
  const landingHtml = buildMasteryPackLandingHtml(fullParsed.numpages);
  fs.writeFileSync(path.join(PUB_UNIT_DIR, 'mastery_pack_full.html'), landingHtml, 'utf8');
  fs.writeFileSync(path.join(MIRROR_UNIT_DIR, 'mastery_pack_full.html'), landingHtml, 'utf8');

  console.log(
    `✅ Merged crime_punishment_mastery_pack_FULL.pdf: ${fullParsed.numpages} total pages (${(fullBytes.length / 1048576).toFixed(2)} MiB < 24 MiB).`
  );
}

if (require.main === module) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = { main };
