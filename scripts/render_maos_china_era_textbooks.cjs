/**
 * scripts/render_maos_china_era_textbooks.cjs
 *
 * Compiles 4 x 12-Page Pure-Narrative Key Topic Textbooks for Pearson Edexcel GCSE 1HI0/32:
 * Mao's China, 1945–76:
 *   - KT1: Establishing Communist Rule, 1945–57 (`textbook_KT1_PUBLISHER`)
 *   - KT2: Agriculture and Industry, 1949–65 (`textbook_KT2_PUBLISHER`)
 *   - KT3: The Cultural Revolution and Its Aftermath, 1966–76 (`textbook_KT3_PUBLISHER`)
 *   - KT4: Social and Cultural Changes, 1949–76 (`textbook_KT4_PUBLISHER`)
 *
 * Strict 12-Page Architecture (3 folded A3 sheets each, 100% pure narrative prose):
 *   - Page 1: Master KT Colour Cover (hero plate + 2-para narrative overview + 4-Enquiry TOC)
 *   - Page 2: Spec Anchor Directory + Vertical Chronological Spine + D3-Geo Era Atlas Plate
 *   - Pages 3–10: 4 x 2-Page Double-Page Pure-Narrative Spreads (Lessons 1–4 of the KT)
 *       * Lora 11.4pt pure prose, ZERO in-prose [1.1] bracket tags, clean `[X.Y]` headers
 *       * Balanced reading measure, alternating historical visual plates with captions
 *   - Page 11: KT Key Turning Points Summary & Exam Causation Bridge
 *   - Page 12: KT 24-Question Pure Retrieval Quiz (4 cards x 6 questions, zero answers printed)
 */

const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');

const ROOT = path.resolve(__dirname, '..');
const UNIT_ID = 'maos_china';
const UNIT_DATA = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', `${UNIT_ID}.json`), 'utf8'));
const TOTAL_PAGES = 12;

const KT_TEXTBOOKS = [
  {
    ktNum: 1,
    slug: 'KT1',
    period: '1945–1957',
    title: 'Establishing Communist Rule',
    subtitle: 'Key Topic 1 Textbook • Civil War Victory, PRC Consolidation, Korean War & Thought Reform',
    coverImg: '/images/maos_china/cover_kt1_civil_war.jpg',
    atlasSvg: '/images/maos_china/atlas/maos_china_era_1_civil_war_1945_59.svg',
    coverCaption: 'People’s Liberation Army columns entering Beijing through the West Gate during the 1949 liberation campaign.',
    coverArchive: 'Public Domain',
    lessonIndices: [0, 1, 2, 3],
    overviewP1:
      'Following Japan’s surrender in August 1945, truce talks between Chiang Kai-shek’s Guomindang and Mao Zedong’s Chinese Communist Party collapsed into full-scale Civil War. While Nationalist corruption, forced conscription, and runaway hyperinflation destroyed urban morale, disciplined PLA encirclements at Liaoshen, Huaihai, and Pingjin brought Mao onto Tiananmen on 1 October 1949 to proclaim the People’s Republic of China.',
    overviewP2:
      'Across 1949–57, Beijing rebuilt a war-shattered nation of 500 million while asserting total one-party control. Armed Reunification Annexed Tibet, Korean War intervention forged national solidarity against the United States, and mass political movements—including Three-Antis, Five-Antis, Laogai labour camps, and the 1957 Anti-Rightist backlash after Hundred Flowers—crushed open dissent.',
    milestones: [
      ['Aug 1945–1946', 'Japanese surrender & Chongqing truce collapse into full Civil War'],
      ['Nov 1948–Jan 1949', 'PLA wins Liaoshen & Huaihai encirclements; 5m peasant helpers assist'],
      ['1 Oct 1949', 'Mao Zedong proclaims People’s Republic of China atop Tiananmen'],
      ['Oct 1950', 'PLA enters Tibet and crosses Yalu River to fight US/UN forces in Korea'],
      ['1951–1952', 'Suppression of Counter-Revolutionaries, Three-Antis & Five-Antis purges'],
      ['Jul 1953', 'Korean Armistice ends fighting; China hailed for fighting USA to draw'],
      ['Sep 1954', 'First PRC Constitution adopted; Gao Gang and Rao Shushi purged'],
      ['1955–1956', 'Hu Feng literary crackdown & Sufan secret-police screening inside state'],
      ['May 1957', 'Hundred Flowers brief free criticism triggers outspoken wall posters'],
      ['Jun 1957', 'Anti-Rightist Campaign labels over 500,000 critics into Laogai exile'],
    ],
    factorNotes: [
      ['Guomindang Collapse', 'Money-printing hyperinflation, stolen winter rations, and police beatings alienated townsfolk and soldiers alike.'],
      ['PLA Discipline', 'Eight Points for Attention, mobile retreats, and land-reform promises bound rural villages to the CCP.'],
      ['Korean War Catalyst', 'Fighting the USA solidified domestic patriotism while legitimising harsh anti-espionage purges at home.'],
      ['Hundred Flowers Trap', 'Confident that intellectuals backed socialism, Mao invited criticism—then crushed dissenters within weeks.'],
    ],
  },
  {
    ktNum: 2,
    slug: 'KT2',
    period: '1949–1965',
    title: 'Agriculture and Industry',
    subtitle: 'Key Topic 2 Textbook • Land Reform, Collectivisation, Five-Year Plan, Great Leap & Famine',
    coverImg: '/images/maos_china/cover_kt2_economy_glf.jpg',
    atlasSvg: '/images/maos_china/atlas/maos_china_era_2_economy_famine_1949_65.svg',
    coverCaption: 'Rural backyard steel furnaces built across Chinese villages during the 1958 Great Leap Forward campaign.',
    coverArchive: 'Public Domain',
    lessonIndices: [4, 5, 6, 7],
    overviewP1:
      'Transforming China from impoverished rural agriculture into a modern socialist industrial state stood at the core of Mao’s rule. Starting with the June 1950 Agrarian Reform Law—which toppled village landlords at Speak Bitterness rallies—Mao moved rapidly from Mutual Aid Teams and lower cooperatives to enforced Higher-Stage collectives covering 95 per cent of households by late 1956.',
    overviewP2:
      'Soviet loans and technicians powered impressive heavy-steel growth in the First Five-Year Plan (1953–57), yet Mao rejected slow central planning in 1958 to launch the Great Leap Forward. Merging villages into giant People’s Communes, backyard furnaces, and Lysenkoite deep-ploughing alongside inflated grain quotas caused the catastrophic Great Famine of 1959–62—until Liu Shaoqi and Deng Xiaoping restored private plots and stability.',
    milestones: [
      ['Jun 1950', 'Agrarian Reform Law divides landlord fields across 300 million villagers'],
      ['Feb 1950', 'Sino-Soviet Treaty brings $300m loans & 10,000 Soviet engineers'],
      ['1953–1957', 'First Five-Year Plan doubles coal & quadruples Anshan heavy steel'],
      ['Jul 1955', 'Mao mocks slow ministers & forces rapid Higher-Stage collectivisation'],
      ['May 1958', 'Great Leap Forward launches with 26,000 giant People’s Communes'],
      ['Aug 1958', '600,000 backyard furnaces smelt farming pots into brittle pig iron'],
      ['1958–1959', 'Four Pests sparrow-kill sparks locust swarms alongside Lysenko errors'],
      ['Jul–Aug 1959', 'Marshal Peng Dehuai warns Mao at Lushan Plenum and is immediately purged'],
      ['1959–1961', 'Great Famine claims tens of millions of rural lives across Xinyang & Sichuan'],
      ['1961–1965', 'Liu Shaoqi & Deng Xiaoping scrap mess halls & revive private plots'],
    ],
    factorNotes: [
      ['Rural Mobilisation', 'Speak Bitterness gave villagers red deeds in 1950, yet taking deeds back for work-points bred resentment by 1956.'],
      ['Soviet Alliance Split', 'Soviet aid built heavy plants by 1957, before Khrushchev’s 1960 technician walkout deepened economic chaos.'],
      ['Fear of Honest Numbers', 'After Peng Dehuai fell in 1959, terrified cadres falsified harvests—causing lethal grain seizures.'],
      ['Pragmatic Recovery', 'Liu and Deng restored private plots and incentives by 1965, infuriating Mao’s ideological purists.'],
    ],
  },
  {
    ktNum: 3,
    slug: 'KT3',
    period: '1966–1976',
    title: 'Cultural Revolution & Aftermath',
    subtitle: 'Key Topic 3 Textbook • Red Guards, Red Terror, Youth Rustication, Lin Biao & Gang of Four',
    coverImg: '/images/maos_china/cover_kt3_cultural_rev.jpg',
    atlasSvg: '/images/maos_china/atlas/maos_china_era_3_cultural_rev_1966_76.svg',
    coverCaption: 'Red Guard rallies filling central Beijing beneath giant banners and Quotations from Chairman Mao, 1966.',
    coverArchive: 'Public Domain',
    lessonIndices: [8, 9, 10, 11],
    overviewP1:
      'Sidelined into semi-retirement after the Great Leap famine, Mao feared Liu Shaoqi and Deng Xiaoping were sliding toward Soviet-style "revisionism." Mobilising Lin Biao’s Politically loyal PLA, Jiang Qing’s Central Cultural Revolution Group, and Wu Han’s controversial historical play, Mao launched the Cultural Revolution in May 1966 to "bombard the headquarters" and purge entrenched Party officials.',
    overviewP2:
      'Between 1966 and 1968, eleven million Red Guards swept across cities smashing the Four Olds, humming Beijing’s Little Red Book, humiliating Liu Shaoqi and writers like Lao She, and plunging Wuhan and Chongqing into armed anarchy. Only PLA intervention and the forced exile of seventeen million urban youths ("Up to the Mountains") restored order—leading through Lin Biao’s mysterious 1971 plane crash and Nixon’s 1972 summit to the 1976 arrest of the Gang of Four.',
    milestones: [
      ['Nov 1965', 'Yao Wenyuan attacks Wu Han’s play Hai Rui Dismissed from Office'],
      ['16 May 1966', 'May Sixteenth Circular sets up Central Cultural Revolution Group'],
      ['Jul–Aug 1966', 'Mao swims Yangtze River & Song Binbin pins Red Guard armband on Mao'],
      ['Aug 1966', 'Red August attacks Four Olds; 1,700 die or take own lives in Beijing'],
      ['Jan 1967', 'Shanghai January Storm topples city CCP & sparks nationwide seizures'],
      ['Nov 1968–1969', 'President Liu Shaoqi dies in prison; 17m youths exiled to countryside'],
      ['Sep 1971', 'Named heir Lin Biao dies in mysterious plane crash over Mongolia'],
      ['Feb 1972', 'US President Richard Nixon meets Mao in Beijing, ending Cold War chill'],
      ['Apr 1976', 'Tiananmen Qingming mourning sparks riots against Gang of Four'],
      ['9 Sep–Oct 1976', 'Mao dies; Hua Guofeng arrests Jiang Qing & Gang of Four in Beijing'],
    ],
    factorNotes: [
      ['Mao’s Power Retrieval', 'Threatened by Liu and Deng’s pragmatic bureaucrats, Mao bypassed Party channels via teenage students.'],
      ['Jiang Qing’s Radicals', 'Operating outside regular Politburo checks, Jiang Qing steered Red Guards against veteran leaders.'],
      ['Factional Anarchy', 'Stolen PLA arms in 1967 forced Mao to send troops into factories and rusticate millions of youths.'],
      ['Deng’s Resilience', 'Despite Mao’s purge after 1976 Tiananmen, Gang of Four’s October arrest paved Deng Xiaoping’s return.'],
    ],
  },
  {
    ktNum: 4,
    slug: 'KT4',
    period: '1949–1976',
    title: 'Social and Cultural Changes',
    subtitle: 'Key Topic 4 Textbook • Women’s Liberation, Education, Barefoot Doctors, Propaganda & Religion',
    coverImg: '/images/maos_china/cover_kt4_life_society.jpg',
    atlasSvg: '/images/maos_china/atlas/maos_china_era_4_life_society_1949_76.svg',
    coverCaption: 'Women casting ballots for the first time during China’s 1953 grass-roots elections under the New Marriage Law.',
    coverArchive: 'Public Domain',
    lessonIndices: [12, 13, 14, 15],
    overviewP1:
      'Beyond factories and politics, Communist rule reshaped daily Chinese social life between 1949 and 1976. The 1950 Marriage Law outlawed arranged matches, child brides, and concubinage, sending women into cotton mills, iron brigades, and village elections—even while patriarchal family habits lingered in the countryside and women remained scarce inside top Politburo ranks.',
    overviewP2:
      'Meanwhile, mass literacy drives and simplified Pinyin characters boosted basic reading, only for 1966 school closures to cripple a whole "Lost Generation" of university graduates. In medicine, "Barefoot Doctors" cut infant mortality and doubled life expectancy nationwide, even as Jiang Qing’s Eight Model Operas and fierce religious crackdowns replaced Confucian custom, Christian churches, and Tibetan monasteries with absolute devotion to Chairman Mao.',
    milestones: [
      ['1 May 1950', 'New Marriage Law grants women free choice & equal divorce rights'],
      ['1950s', 'Anti-illiteracy winter schools teach Pinyin & raise basic reading to ~70%'],
      ['1952–1958', 'Patriotic Health Campaigns slash cholera, typhoid & schistosomiasis'],
      ['1958–1960', 'Communal mess halls free women for labour but impose "double burden"'],
      ['Mar 1959', 'Tibetan Uprising crushed; thousands of Buddhist monasteries suppressed'],
      ['1965–1968', 'Mao’s June 26 Directive creates 1.5 million village Barefoot Doctors'],
      ['1966–1970', 'Universities shut & Red Guards target intellectuals—Lost Generation'],
      ['1966–1976', 'Jiang Qing limits all theatre to Eight Revolutionary Model Operas'],
      ['1966–1976', 'Three-Self Patriotic churches shuttered; public prayer driven underground'],
      ['By 1976', 'Chinese life expectancy climbs sharply from ~35 years in 1949 to ~65'],
    ],
    factorNotes: [
      ['Marriage & Double Burden', 'Legal divorce and factory wages broke arranged marriage, yet women still carried domestic chores unshared.'],
      ['Two-Track Education', 'Primary literacy surged after 1949, yet 1966–76 university closures cost China a generation of scientists.'],
      ['Preventive Health Triumph', 'Trained Barefoot Doctors and mass hygiene campaigns dramatically halved infant death rates across villages.'],
      ['State Cultural Monopoly', 'Little Red Books, Model Operas, and anti-religious raids sought total ideological loyalty.'],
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
    .replace(/\[\d+\.\d+[A-Z]?\]\s*/g, '')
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
    svg g { opacity: 1 !important; }
  </style>
`;

function footer(pageNum, kt, label) {
  const even = pageNum % 2 === 0;
  return even
    ? `<div class="footer"><span style="font-weight:900;color:#0f172a;">${pageNum} / ${TOTAL_PAGES}</span><span><em>${esc(label)}</em> &bull; Independent Resource (Not endorsed by Pearson)</span></div>`
    : `<div class="footer"><span><em>${esc(label)}</em> &bull; HistoryStep</span><span style="font-weight:900;color:#0f172a;">${pageNum} / ${TOTAL_PAGES}</span></div>`;
}

function renderCoverPage(kt) {
  const b64 = getBase64Image(kt.coverImg);
  const tocCards = kt.lessonIndices
    .map((li, i) => {
      const l = UNIT_DATA.lessons[li];
      const spStart = 3 + i * 2;
      const cleanT = l.title.replace(/^KT\s*\d+\.\d+:\s*/i, '');
      return `
      <div style="background:#f8fafc;border:1.2px solid #cbd5e1;border-top:3px solid #991b1b;border-radius:4px;padding:7px 9px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:3px;font-family:'Inter',sans-serif;">
          <span style="background:#991b1b;color:#fff;font-size:7.6pt;font-weight:900;padding:1px 6px;border-radius:2px;">KT ${kt.ktNum}.${i + 1}</span>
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
        <span style="background:#991b1b;color:#ffffff;font-size:7.8pt;font-weight:900;padding:2px 8px;border-radius:3px;">
          EDEXCEL GCSE 1HI0/32 &bull; ${esc(kt.period)}
        </span>
      </div>

      <div style="text-align:center;margin:6px 0 4px 0;">
        <div style="font-family:'Inter',sans-serif;font-size:8.2pt;font-weight:900;text-transform:uppercase;letter-spacing:1.2px;color:#991b1b;">
          Mao’s China, 1945–76 &bull; Key Topic ${kt.ktNum} Pure-Narrative Textbook
        </div>
        <h1 style="font-family:'Playfair Display',Georgia,serif;font-size:21.5pt;font-weight:900;color:#0f284e;margin:2px 0;">
          ${esc(kt.title)}
        </h1>
        <div style="font-family:'Lora',Georgia,serif;font-style:italic;font-size:9.6pt;color:#475569;">
          ${esc(kt.subtitle)}
        </div>
      </div>

      <div style="border:1.5px solid #0f284e;border-radius:5px;overflow:hidden;display:grid;grid-template-columns:86mm 1fr;background:#ffffff;">
        <div style="border-right:1.4px solid #0f284e;background:#f8fafc;display:flex;flex-direction:column;justify-content:space-between;">
          <img src="${b64}" alt="${esc(kt.coverCaption)}" style="width:100%;height:76mm;object-fit:contain;background:#0f172a;display:block;">
          <div style="padding:5px 7px;font-family:'Inter',sans-serif;font-size:7.6pt;line-height:1.25;color:#334155;border-top:1px solid #cbd5e1;">
            <em>${esc(kt.coverCaption)}</em> <strong>(${esc(kt.coverArchive)})</strong>
          </div>
        </div>
        <div style="padding:12px 14px;display:flex;flex-direction:column;justify-content:center;gap:8px;">
          <div style="font-family:'Inter',sans-serif;font-size:7.8pt;font-weight:900;text-transform:uppercase;letter-spacing:0.6px;color:#991b1b;">
            Historical Overview &bull; ${esc(kt.period)}
          </div>
          <p style="margin:0;font-size:9.3pt;line-height:1.44;color:#1e293b;">${esc(kt.overviewP1)}</p>
          <p style="margin:0;font-size:9.3pt;line-height:1.44;color:#1e293b;">${esc(kt.overviewP2)}</p>
        </div>
      </div>

      <div style="margin-top:6px;">
        <div style="font-family:'Inter',sans-serif;font-size:7.8pt;font-weight:900;text-transform:uppercase;color:#0f284e;letter-spacing:0.5px;margin-bottom:4px;">
          Classroom Enquiries Included in Key Topic ${kt.ktNum} (4 Double-Page Pure-Narrative Spreads)
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;">
          ${tocCards}
        </div>
      </div>
    </div>
    ${footer(1, kt, `Mao’s China (1945–76) • Key Topic ${kt.ktNum} Classroom Textbook`)}
  </div>`;
}

function renderPage2SpineAndMap(kt) {
  const atlasB64 = getBase64Image(kt.atlasSvg);
  const milestoneHtml = kt.milestones
    .map(
      ([yr, desc], i) => `
      <div style="display:flex;align-items:flex-start;gap:7px;padding:2.5px 0;${i < kt.milestones.length - 1 ? 'border-bottom:0.6px dotted #cbd5e1;' : ''}">
        <span style="min-width:21mm;font-family:'Inter',sans-serif;font-size:7.3pt;font-weight:900;background:#991b1b;color:#fff;padding:1px 5px;border-radius:2px;text-align:center;flex-shrink:0;">${esc(yr)}</span>
        <span style="font-family:'Inter',sans-serif;font-size:7.9pt;line-height:1.26;color:#0f172a;font-weight:600;">${esc(desc)}</span>
      </div>`,
    )
    .join('\n');

  const factorHtml = kt.factorNotes
    .map(
      ([fac, txt]) => `
      <div style="background:#f8fafc;border:1px solid #cbd5e1;border-left:3px solid #0f284e;border-radius:3px;padding:4px 7px;font-family:'Inter',sans-serif;">
        <div style="font-size:7.3pt;font-weight:900;text-transform:uppercase;color:#0f284e;">${esc(fac)}</div>
        <div style="font-size:7.3pt;line-height:1.24;color:#334155;">${esc(txt)}</div>
      </div>`,
    )
    .join('\n');

  return `
  <div class="page verso" id="page-2">
    <div class="page-body">
      <div style="border-bottom:2px solid #0f284e;padding-bottom:4px;display:flex;justify-content:space-between;align-items:baseline;">
        <h2 style="font-family:'Playfair Display',Georgia,serif;font-size:15pt;font-weight:900;color:#0f284e;margin:0;">
          Key Topic ${kt.ktNum}: Geographical Atlas &amp; Chronological Spine (${esc(kt.period)})
        </h2>
        <span style="font-family:'Inter',sans-serif;font-size:7.4pt;font-weight:800;color:#991b1b;">INSIDE FRONT DIRECTORY</span>
      </div>

      <div style="border:1.3px solid #0f284e;border-radius:4px;overflow:hidden;background:#ffffff;">
        <div style="background:#0f284e;color:#fff;padding:2.5px 8px;font-family:'Inter',sans-serif;font-size:7.2pt;font-weight:900;text-transform:uppercase;">
          Key Topic ${kt.ktNum} Historical Atlas &bull; Spatial Context of China (${esc(kt.period)})
        </div>
        <img src="${atlasB64}" alt="Key Topic ${kt.ktNum} Atlas" style="width:100%;height:78mm;object-fit:contain;background:#fff;display:block;padding:3px;">
      </div>

      <div style="border:1.2px solid #cbd5e1;border-radius:4px;padding:6px 9px;background:#ffffff;">
        <div style="font-family:'Inter',sans-serif;font-size:7.5pt;font-weight:900;text-transform:uppercase;color:#991b1b;margin-bottom:3px;">
          Ten Defining Turning Points of Key Topic ${kt.ktNum}
        </div>
        ${milestoneHtml}
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;">
        ${factorHtml}
      </div>
    </div>
    ${footer(2, kt, `Key Topic ${kt.ktNum} Spatial Atlas & Milestone Spine • Pure Narrative Companion`)}
  </div>`;
}

function renderLessonSpread(kt, lessonIdx, spreadIdx) {
  const lesson = UNIT_DATA.lessons[lessonIdx];
  const versoPage = 3 + spreadIdx * 2;
  const rectoPage = versoPage + 1;
  const ktCode = `KT ${kt.ktNum}.${spreadIdx + 1}`;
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
      <div class="sec-hdr">[${kt.ktNum}.${bIdx + 1}] ${esc(b.date)} &mdash; ${esc(b.title)}</div>
      <div class="prose-col">${cleanPureProse(b.text)}</div>
      ${qHtml}
    </section>`;
  };

  const versoHtml = `
  <div class="page recto spread-lesson-page" id="page-${versoPage}">
    <div class="page-body" style="justify-content:flex-start;gap:7px;">
      <div style="border-bottom:2px solid #0f284e;padding-bottom:5px;flex-shrink:0;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:2px;">
          <span style="background:#0f284e;color:#fff;font-family:'Inter',sans-serif;font-size:7.1pt;font-weight:900;padding:1.5px 6px;border-radius:2px;">${esc(ktCode)} &bull; KEY ENQUIRY QUESTION</span>
          <span style="font-family:'Inter',sans-serif;font-size:7.6pt;font-weight:800;color:#475569;">${esc(cleanTitle)}</span>
        </div>
        <h2 style="font-family:'Playfair Display',Georgia,serif;font-size:13.0pt;font-weight:900;color:#0f284e;margin:0;line-height:1.16;">${esc(lesson.enquiry)}</h2>
      </div>

      <div class="prose-columns">
        ${renderSection(blocks[0], 0)}
        ${renderSection(blocks[1], 1)}
      </div>
    </div>
    ${footer(versoPage, kt, `${ktCode} Pure Narrative • Read carefully alongside your Workbook`)}
  </div>`;

  const rectoHtml = `
  <div class="page verso spread-lesson-page" id="page-${rectoPage}">
    <div class="page-body" style="justify-content:flex-start;gap:7px;">
      <div style="border-bottom:2px solid #991b1b;padding-bottom:4px;display:flex;justify-content:space-between;align-items:baseline;flex-shrink:0;">
        <span style="background:#991b1b;color:#fff;font-family:'Inter',sans-serif;font-size:6.9pt;font-weight:900;padding:1.5px 6px;border-radius:2px;">DECISIVE HISTORICAL MECHANISM &bull; ${esc(ktCode)}</span>
        <span style="font-family:'Inter',sans-serif;font-size:7.6pt;font-weight:800;color:#0f284e;">${esc(cleanTitle)} (Continued)</span>
      </div>

      <div class="prose-columns">
        ${renderSection(blocks[2], 2)}
        ${renderSection(blocks[3], 3)}
        ${renderSection(blocks[4], 4)}
      </div>
    </div>
    ${footer(rectoPage, kt, `${ktCode} Pure Narrative Complete`)}
  </div>`;

  return versoHtml + rectoHtml;
}

function renderPage11Synthesis(kt) {
  const rows = kt.lessonIndices
    .map((li, i) => {
      const l = UNIT_DATA.lessons[li];
      const st = l.workbook_stages || [];
      return `
      <div style="border:1.2px solid #cbd5e1;border-left:4px solid #0f284e;border-radius:4px;padding:7px 10px;background:#ffffff;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:3px;font-family:'Inter',sans-serif;">
          <span style="font-size:8.6pt;font-weight:900;color:#0f284e;">${esc(l.title)}</span>
          <span style="font-size:7.2pt;font-weight:800;color:#991b1b;">5 Causal Steps</span>
        </div>
        <div style="font-family:'Lora',Georgia,serif;font-size:9.1pt;line-height:1.40;color:#1e293b;margin-bottom:2px;">
          ${st.map((s, idx) => `<strong>${idx + 1}. ${esc(s.title)} (${esc(s.date)}):</strong> ${esc(s.desc)}`).join(' ')}
        </div>
      </div>`;
    })
    .join('\n');

  return `
  <div class="page recto" id="page-11">
    <div class="page-body" style="justify-content:flex-start;gap:7px;">
      <div style="border-bottom:2px solid #0f284e;padding-bottom:4px;">
        <span style="font-family:'Inter',sans-serif;font-size:7.2pt;font-weight:900;text-transform:uppercase;color:#991b1b;">Key Topic ${kt.ktNum} Synthesis &bull; ${esc(kt.period)}</span>
        <h2 style="font-family:'Playfair Display',Georgia,serif;font-size:15.5pt;font-weight:900;color:#0f284e;margin:2px 0 0 0;">
          How Events Transformed China Across Key Topic ${kt.ktNum}
        </h2>
      </div>
      ${rows}
      <div style="border:1.4px solid #0f284e;background:#f8fafc;border-radius:4px;padding:8px 11px;font-family:'Inter',sans-serif;font-size:8.2pt;line-height:1.38;margin-top:auto;">
        <strong>Paper 3 Depth Study Bridge:</strong> Notice how political ideology, state coercion, and rural or urban socio-economic realities interacted across ${esc(kt.period)}. Contrast official CCP ambitions against eyewitness realities when answering Q3(a)–Q3(d) interpretations in your Paper 3 booklets.
      </div>
    </div>
    ${footer(11, kt, `Key Topic ${kt.ktNum} Pure Narrative Synthesis`)}
  </div>`;
}

function renderPage12RetrievalQuiz(kt) {
  const blocks = kt.lessonIndices
    .map((li, i) => {
      const l = UNIT_DATA.lessons[li];
      const spStart = 3 + i * 2;
      const shortT = l.title.replace(/^KT\s*\d+\.\d+:\s*/i, '').replace(/\s*\([^)]+\)$/, '');
      const qs = (l.quiz || []).filter((_, qi) => [0, 3, 7, 11, 15, 19].includes(qi)).slice(0, 6);
      return `
      <div style="border:1.3px solid #cbd5e1;border-top:3px solid #0f284e;border-radius:4px;padding:7px 9px;background:#ffffff;display:flex;flex-direction:column;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:6px;border-bottom:1px solid #e2e8f0;padding-bottom:3px;margin-bottom:5px;font-family:'Inter',sans-serif;">
          <span style="font-size:8.1pt;font-weight:900;color:#0f284e;line-height:1.18;">KT ${kt.ktNum}.${i + 1}: ${esc(shortT)}</span>
          <span style="font-size:7.6pt;font-weight:800;color:#991b1b;white-space:nowrap;">pp. ${spStart}&ndash;${spStart + 1}</span>
        </div>
        <ol style="margin:0;padding-left:15px;font-family:'Inter',sans-serif;font-size:8.2pt;line-height:1.38;color:#1e293b;">
          ${qs.map((q) => `<li style="margin-bottom:5px;">${esc(q.q || q.question)}</li>`).join('')}
        </ol>
      </div>`;
    })
    .join('\n');

  return `
  <div class="page verso" id="page-12">
    <div class="page-body">
      <div style="border-bottom:2px solid #0f284e;padding-bottom:4px;display:flex;justify-content:space-between;align-items:baseline;">
        <div>
          <span style="font-family:'Inter',sans-serif;font-size:7.8pt;font-weight:900;text-transform:uppercase;color:#991b1b;">Knowledge Retrieval Check &bull; 24 Core Recall Questions</span>
          <h2 style="font-family:'Playfair Display',Georgia,serif;font-size:15pt;font-weight:900;color:#0f284e;margin:1px 0 0 0;">Key Topic ${kt.ktNum} Master Retrieval Quiz (${esc(kt.period)})</h2>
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
    ${footer(12, kt, `Mao’s China (1945–76) • Key Topic ${kt.ktNum} Complete (${kt.period})`)}
  </div>`;
}

function buildTextbookHtml(kt) {
  const spreads = kt.lessonIndices.map((li, i) => renderLessonSpread(kt, li, i)).join('\n');
  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="UTF-8">
  <title>Mao’s China (1945–76) — ${esc(kt.slug)}: ${esc(kt.title)} | Classroom Textbook</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&family=Lora:ital,wght@0,500;0,600;0,700;1,400&family=Playfair+Display:ital,wght@0,700;0,900;1,700&display=swap" rel="stylesheet">
  ${CSS}
</head>
<body>
  ${renderCoverPage(kt)}
  ${renderPage2SpineAndMap(kt)}
  ${spreads}
  ${renderPage11Synthesis(kt)}
  ${renderPage12RetrievalQuiz(kt)}
</body>
</html>`;
}

async function main() {
  console.log('======================================================================');
  console.log('📖 COMPILING 4 x 12-PAGE PURE-NARRATIVE KT TEXTBOOKS (EDEXCEL 1HI0/32)');
  console.log('======================================================================\n');

  const pubDir = path.join(ROOT, 'public', 'units', UNIT_ID);
  const srcDir = path.join(ROOT, 'units', UNIT_ID);
  const pdfDir = path.join(ROOT, 'public', 'pdfs');
  const unitPdfDir = path.join(pdfDir, UNIT_ID);
  fs.mkdirSync(pubDir, { recursive: true });
  fs.mkdirSync(srcDir, { recursive: true });
  fs.mkdirSync(pdfDir, { recursive: true });
  fs.mkdirSync(unitPdfDir, { recursive: true });

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    for (const kt of KT_TEXTBOOKS) {
      const html = buildTextbookHtml(kt);
      const htmlName = `textbook_${kt.slug}_PUBLISHER.html`;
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
        throw new Error(`Overflow in textbook_${kt.slug}: ${JSON.stringify(bad)}`);
      }

      const bakedHtml = await page.evaluate(() => '<!DOCTYPE html>\n' + document.documentElement.outerHTML);
      if (!bakedHtml.includes('file:///')) {
        fs.writeFileSync(pubHtml, bakedHtml, 'utf8');
        fs.writeFileSync(srcHtml, bakedHtml, 'utf8');
      }

      const pdfPath = path.join(pdfDir, `${UNIT_ID}_textbook_${kt.slug}.pdf`);
      await page.pdf({
        path: pdfPath,
        format: 'A4',
        printBackground: true,
        preferCSSPageSize: true,
        margin: { top: 0, right: 0, bottom: 0, left: 0 },
      });
      await page.close();

      // Mirror lowercase path in public/pdfs/maos_china/
      const lowerPdf = path.join(unitPdfDir, `${UNIT_ID}_textbook_${kt.slug.toLowerCase()}.pdf`);
      fs.copyFileSync(pdfPath, lowerPdf);

      const parsed = await pdfParse(fs.readFileSync(pdfPath));
      if (parsed.numpages !== TOTAL_PAGES) {
        throw new Error(`Skia page count error on ${kt.slug} textbook: expected ${TOTAL_PAGES}, got ${parsed.numpages}`);
      }
      const mb = (fs.statSync(pdfPath).size / (1024 * 1024)).toFixed(2);
      console.log(`✅ Verified KT Textbook [${kt.slug}]: ${parsed.numpages}/${TOTAL_PAGES}p, 0px overflow (${mb} MB)`);
    }
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
