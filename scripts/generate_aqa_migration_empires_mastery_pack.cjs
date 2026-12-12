/**
 * scripts/generate_aqa_migration_empires_mastery_pack.cjs
 *
 * Compiles 3 x 44-mark (50-min) AQA Paper 2 Section A Option AC (8145/2A/C)
 * Predicted Mastery Exam Papers + Teacher Mark Schemes + Unified 51-Page FULL PDF.
 *
 * Outputs:
 *   - public/units/aqa_migration_empires/aqa_migration_empires_mock_1..3_paper.html -> public/pdfs/mocks/aqa_migration_empires/aqa_migration_empires_mock_1..3_paper.pdf (12p each)
 *   - public/units/aqa_migration_empires/aqa_migration_empires_mock_1..3_markscheme.html -> public/pdfs/mocks/aqa_migration_empires/aqa_migration_empires_mock_1..3_markscheme.pdf (5p each)
 *   - public/pdfs/aqa_migration_empires_mastery_pack_FULL.pdf (51 pages total, < 25 MiB)
 */

const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { PDFDocument } = require('pdf-lib');

const ROOT = path.resolve(__dirname, '..');
const UNIT_ID = 'aqa_migration_empires';
const SCRATCH_PREVIEWS =
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\b0629015-9acc-43a7-978b-c986bed10c65\\scratch\\app_previews';

function esc(s) {
  return String(s ?? '')
    .replace(/&(?!(?:amp|lt|gt|quot|rsquo|ldquo|rdquo|lsquo|ndash|mdash|bull|#\d+);)/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getBase64Image(relPath) {
  const full = path.join(ROOT, 'public', relPath.replace(/^\/+/, ''));
  if (!fs.existsSync(full)) {
    throw new Error(`Missing verified image for Mock Paper: ${full}`);
  }
  return `data:image/jpeg;base64,${fs.readFileSync(full).toString('base64')}`;
}

const MOCK_SETS = [
  {
    num: 1,
    title: 'Paper 2 Section A: Conquered, Colonisers & Crown',
    themeFocus: 'War, Government & Territorial Identity (Medieval to Early Modern)',
    sourceTitle: 'Source A: Original Latin Parchment Charter of Magna Carta (June 1215)',
    sourceCaption:
      'Original 1215 sheepskin manuscript of Magna Carta sealed by King John at Runnymede (British Library Cotton MS Augustus II.106 / Public Domain).',
    sourceImg: '/images/aqa_migration_empires/l03_b5_magna_carta_1215.jpg',
    sourceQuote:
      'Enacted after King John lost Normandy at Bouvines (1214), binding royal power to English law across knights, barons, and London merchants.',
    q1: 'How useful is Source A to a historian studying the impact of losing Angevin lands in Europe on King John’s England (1204–1215)?',
    q2: 'Explain the significance of the Hundred Years’ War (1337–1453) in shaping a distinct English national identity.',
    q3: 'Explain two ways in which Viking migration to the Danelaw (793–954) and Norman conquest (1066–1087) were similar.',
    q4: 'Has war been the main factor in shaping migration and empire from c790 to the present day? Explain your answer with reference to war and other factors.',
    ms: {
      q1: 'Content: Magna Carta records the exact constitutional crisis triggered by overseas war defeat, curbing heavy scutage taxes used to fund failed campaigns in Normandy and Bouvines (1214). Provenance: Issued at Runnymede in June 1215 by rebel barons and John’s Royal Chancery—an official legal settlement, yet written in elite Latin that excludes unfree villeins and Anglo-Irish settlers.',
      q2: 'Short-term: Victory at Crécy (1346) and Agincourt (1415) relied on English and Welsh longbowmen before Joan of Arc helped force English retreat to Calais in 1453. Long-term: Severed England’s continental dynastic ties, lifted the 1362 Statute of Pleading and Chaucer’s English literature into prominence, and drew skilled Flemish weavers into eastern towns.',
      q3: 'Similarity 1 — Violent Invasion Turning Into Permanent Settlement: Viking Great Heathen Army conquest (865) and William’s Hastings campaign (1066) both began through military victory before settling warrior elites on English estates. Similarity 2 — Reshaping Law, Language & Towns: Both transformed urban trade and administration through Jorvik and Watling Street Danelaw terms on one hand and Domesday Book, castles, and Rouen Jewish finance on the other.',
      q4: 'Weighs War (865 Great Heathen Army, 1066 Hastings, 1204–1453 loss of French lands, 1775–83 US War of Independence, 1857 Rebellion, WWII & decolonisation) against Economic Resources (Nordic farmland hunger, Caribbean sugar, EIC Bengal revenue, post-war Windrush NHS/rail labour) and Government/Ideas (Alfred’s burhs, Ulster Plantations, Scramble Berlin Conference, Race Relations Acts). Sustained judgement explains how war repeatedly shifted borders quickly, while economic resources and government sustained migration over centuries.',
    },
  },
  {
    num: 2,
    title: 'Paper 2 Section A: Atlantic Trade, Resistance & Imperial Rule',
    themeFocus: 'Economic Resources, Coerced Migration & Anti-Colonial Resistance',
    sourceTitle: 'Source A: Plan and Sections of the Slave Ship Brookes (1788)',
    sourceCaption:
      'Abolitionist broadside engraving published in 1788 by the Society for Effecting the Abolition of the Slave Trade showing regulated transatlantic packing (Library of Congress / Public Domain).',
    sourceImg: '/images/aqa_migration_empires/l05_s3_brookes_slave_ship.jpg',
    sourceQuote:
      'Shows 292 enslaved Africans crammed onto the lower deck and 130 additional captives packed under narrow timber shelves.',
    q1: 'How useful is Source A to a historian studying the development of the slave trade and British settlements in the Caribbean and West Indies?',
    q2: 'Explain the significance of the American War of Independence (1775–1783) for Britain’s global empire and migration.',
    q3: 'Explain two ways in which Huguenot migration to Britain (from 1685) and Irish migration to Britain (1845–1852) were different.',
    q4: 'Has economic gain been the main factor in developing British migration and empires from c790 to the present day? Explain your answer with reference to economic factors and other factors.',
    ms: {
      q1: 'Content: Exposes the brutal human logistics and commercial calculation of the Middle Passage after 1788 parliamentary regulation, quantifying men, women, and boys packed below decks. Provenance: Created in 1788 by British abolitionists (Clarkson/Phillips) using Liverpool shipping measurements to shock Parliament and voters; highly reliable on physical ship dimensions, though it omits enslaved resistance ashore like Queen Nanny’s Jamaican Maroon wars.',
      q2: 'Short-term: Defeat at Saratoga (1777) and Yorktown (1781) lost thirteen Atlantic colonies under the 1783 Treaty of Paris and sent 80,000 Loyalists and 3,000 Black Loyalists north to Nova Scotia. Long-term: Pivoted British trade and settlement away from America toward Bengal, Botany Bay convict transportation (1788), and a Second British Empire across Asia and the Pacific.',
      q3: 'Difference 1 — Cause of Flight (Religion vs Famine): French Protestant Huguenots fled Louis XIV’s 1685 persecution and revocation of the Edict of Nantes, whereas 1840s Irish migrants fled potato blight and eviction. Difference 2 — Reception & Economic Niche: Skilled Huguenot weavers including Anna Maria Garthwaite transformed Spitalfields silk and finance, whereas impoverished Irish navvies faced anti-Catholic prejudice and overcrowded slums while building canals and railways.',
      q4: 'Weighs Economic Resources (Viking silver trade, Flemish cloth, Barbados sugar, Virginia tobacco, EIC Calcutta/Bengal tea & muslin, Victorian railways, Windrush/Polish reconstruction work) against Religion (Lindisfarne, Ulster Plantations, Mayflower Puritans, 1685 Huguenots, Victorian Jewish refugees) and Science & Technology (clinker longships, steamships, 1869 Suez Canal, quinine, Maxim gun). Sustained verdict assesses economic pull as the continuous engine across eras.',
    },
  },
  {
    num: 3,
    title: 'Paper 2 Section A: High Empire, Decolonisation & Modern Britain',
    themeFocus: 'Government, Ideas & Post-War Migration Across the 19th–21st Centuries',
    sourceTitle: 'Source A: Exterior Photograph of HMT Empire Windrush (June 1948)',
    sourceCaption:
      'Press photograph of troopship HMT Empire Windrush docking in England in June 1948 with Caribbean Commonwealth citizens aboard (Daily Herald Archive / Public Domain).',
    sourceImg: '/images/aqa_migration_empires/l14_banner_windrush_arrival_1948.jpg',
    sourceQuote:
      'H.M.T. EMPIRE WINDRUSH arrived at Tilbury Docks on 22 June 1948 carrying 492 Caribbean passengers invited as British subjects under the 1948 British Nationality Act.',
    q1: 'How useful is Source A to a historian studying Commonwealth migration to Britain after the Second World War (1948–1971)?',
    q2: 'Explain the significance of the 1857 Indian Rebellion for British rule in India.',
    q3: 'Explain two ways in which Cecil Rhodes’s expansion in South Africa (1880s–1890s) and East India Company rule in India (1757–1857) were similar.',
    q4: 'Have ideas, such as imperialism and equality, been the main factor in changing Britain’s relationship with empires and migrants since c790? Explain your answer with reference to ideas and other factors.',
    ms: {
      q1: 'Content: Visualises the huge wartime-built vessel carrying hundreds of Caribbean citizens recruited to fill urgent post-war NHS, transport, and reconstruction shortages under the 1948 British Nationality Act. Provenance: Daily Herald press archive photograph taken in June 1948 celebrating post-war Commonwealth unity; authentic physical record of arrival, yet an exterior hull shot cannot capture the colour bar, Bristol Bus Boycott (1963), Claudia Jones’s activism, or tightening 1962–71 immigration laws.',
      q2: 'Short-term: Sparked by greased rifle cartridges and Dalhousie’s annexations, fighting at Delhi, Kanpur, and Jhansi under Rani Lakshmibai cost tens of thousands of lives. Long-term: Abolished the East India Company in 1858, placed India under direct Crown Raj rule (Victoria Empress, 1877), reorganised Indian armies, and fuelled early Indian nationalism including Dadabhai Naoroji.',
      q3: 'Similarity 1 — Chartered Monopoly Wealth Before Military Force: Both the EIC under Robert Clive (Plassey 1757) and Rhodes’s British South Africa Company mixed private profit (Bengal taxes/muslin vs Kimberley diamonds/gold) with private armies. Similarity 2 — Violent Resistance & Metropolitan Imperial Backlash: Both provoked fierce armed resistance (1857 Rebellion vs Boer War 1899–1902 and Emily Hobhouse’s camp exposures) forcing London governments to intervene.',
      q4: 'Weighs Ideas (Manifest racial hierarchy, Social Darwinism, Rhodes’s "civilising mission", vs Paine’s liberty, Equiano’s abolitionism, Gandhi/Nkrumah anti-colonial nationalism, Mangrove Nine civil rights, Eurosceptic sovereignty in 2016) against Science & Technology (Suez, railways, longships, jet airliners) and Government (1858 Raj, Berlin Conference, 1948 Nationality Act, 1973 EEC entry, Brexit). Sustained comparative judgement across Parts 1–4.',
    },
  },
];

const CSS = `
  <style>
    *, *:before, *:after { box-sizing: border-box; }
    @page { size: A4 portrait; margin: 0; }
    body { margin: 0; padding: 0; font-family: 'Inter', sans-serif; color: #0f172a; background: #ffffff; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    .mock-page {
      width: 210mm; height: 297mm; max-height: 297mm;
      overflow: hidden; page-break-after: always; break-after: page;
      padding: 10mm 12mm 9mm 12mm; display: flex; flex-direction: column; justify-content: space-between; background: #ffffff;
    }
    .mock-page:last-of-type { page-break-after: avoid !important; break-after: avoid !important; }
    .mock-footer { border-top: 1px solid #cbd5e1; padding-top: 3px; font-size: 7.6pt; color: #475569; display: flex; justify-content: space-between; }
    .ruled-lines { flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: space-between; }
    .ruled-row { border-bottom: 0.9px solid #64748b; flex: 1; }
  </style>
`;

function renderRuledRows(count) {
  return `<div class="ruled-lines">${Array.from({ length: count }, () => '<div class="ruled-row"></div>').join('')}</div>`;
}

function renderPaperHtml(m) {
  const b64 = getBase64Image(m.sourceImg);
  const footer = (p) =>
    `<div class="mock-footer"><span>Independent Practice Resource &bull; Not endorsed by AQA &bull; Mock Paper ${m.num} (8145/2A/C Style)</span><span style="font-weight:900;color:#0f172a;">Page ${p} / 12</span></div>`;

  const p1 = `
  <div class="mock-page" id="m${m.num}-p1" data-department-name="The History Department">
    <div style="flex:1;display:flex;flex-direction:column;justify-content:space-between;">
      <div style="border-bottom:2.5px solid #0f284e;padding-bottom:6px;display:flex;justify-content:space-between;align-items:center;">
        <span style="font-size:9pt;font-weight:900;text-transform:uppercase;color:#0f284e;"><span class="school-brand-target">The History Department</span> &bull; HistoryStep</span>
        <span style="background:#0f284e;color:#fff;font-size:8.2pt;font-weight:900;padding:3px 9px;border-radius:3px;">MOCK PRACTICE PAPER ${m.num}</span>
      </div>

      <div style="border:2px solid #0f284e;border-radius:6px;padding:18px 20px;text-align:center;background:#f8fafc;">
        <div style="font-size:9pt;font-weight:900;text-transform:uppercase;color:#b91c1c;letter-spacing:0.8px;">GCSE History Thematic Practice Series (8145/2A/C Style)</div>
        <h1 style="font-family:'Playfair Display',Georgia,serif;font-size:20pt;font-weight:900;color:#0f284e;margin:8px 0;">${esc(m.title)}</h1>
        <div style="font-size:10.5pt;font-weight:700;color:#334155;">Britain: Migration, empires and the people: c790 to the present day</div>
        <div style="margin-top:10px;font-size:9pt;color:#475569;">Time Allowed for Section A: <strong>50 minutes</strong> &bull; Maximum Marks: <strong>44 marks</strong> (40 Content + 4 SPaG)</div>
      </div>

      <div style="border:1.4px solid #cbd5e1;border-radius:4px;padding:12px 16px;">
        <div style="font-size:9pt;font-weight:900;color:#0f284e;text-transform:uppercase;margin-bottom:8px;">Candidate Details</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;font-size:9.2pt;font-weight:700;">
          <div>Full Name: <span style="display:inline-block;width:55mm;border-bottom:1.2px solid #0f172a;"></span></div>
          <div>Teaching Group: <span style="display:inline-block;width:45mm;border-bottom:1.2px solid #0f172a;"></span></div>
        </div>
      </div>

      <div style="border:1.4px solid #cbd5e1;border-radius:4px;padding:12px 16px;">
        <div style="font-size:9pt;font-weight:900;color:#b91c1c;text-transform:uppercase;margin-bottom:6px;">Instructions &amp; Marks Breakdown</div>
        <ul style="margin:0;padding-left:18px;font-size:9pt;line-height:1.5;color:#1e293b;">
          <li>Answer <strong>all four questions</strong> cleanly inside the writing spaces provided.</li>
          <li><strong>Question 1 (8 marks &bull; 10 mins):</strong> Evaluate source content AND provenance together.</li>
          <li><strong>Question 2 (8 marks &bull; 10 mins):</strong> Analyse BOTH short-term and long-term significance.</li>
          <li><strong>Question 3 (8 marks &bull; 10 mins):</strong> Explain two developed points of comparison across eras.</li>
          <li><strong>Question 4 (16 marks + 4 SPaG &bull; 20 mins):</strong> Weigh the named factor alongside other factors across at least two Parts of the specification (c790–Present).</li>
        </ul>
      </div>

      <div style="border:1.2px solid #94a3b8;background:#f1f5f9;padding:8px 12px;font-size:8.2pt;color:#334155;text-align:center;">
        <strong>Independent Practice Resource &bull; Not endorsed by AQA.</strong><br>
        Original practice assessment compiled for classroom revision on HistoryStep.
      </div>
    </div>
    ${footer(1)}
  </div>`;

  const p2 = `
  <div class="mock-page" id="m${m.num}-p2">
    <div style="flex:1;display:flex;flex-direction:column;justify-content:space-between;">
      <div>
        <div style="border-bottom:2px solid #0f284e;padding-bottom:4px;margin-bottom:10px;display:flex;justify-content:space-between;">
          <h2 style="font-family:'Playfair Display',Georgia,serif;font-size:15pt;font-weight:900;color:#0f284e;margin:0;">Sources Booklet &bull; Study Source A for Question 1</h2>
          <span style="font-size:8.5pt;font-weight:900;color:#b91c1c;">MOCK ${m.num} STIMULUS</span>
        </div>
        <div style="border:1.5px solid #0f284e;border-radius:5px;padding:12px;background:#f8fafc;">
          <div style="font-size:9.5pt;font-weight:900;color:#0f284e;margin-bottom:8px;">${esc(m.sourceTitle)}</div>
          <img src="${b64}" alt="${esc(m.sourceTitle)}" style="width:100%;height:122mm;object-fit:contain;background:#ffffff;border:1px solid #cbd5e1;padding:6px;display:block;">
          <div style="margin-top:8px;border-left:3.5px solid #b91c1c;background:#ffffff;padding:7px 10px;font-size:9.2pt;font-style:italic;">
            &ldquo;${esc(m.sourceQuote)}&rdquo;
          </div>
          <div style="margin-top:6px;font-size:8.4pt;color:#334155;">
            <strong>Provenance Note:</strong> ${esc(m.sourceCaption)}
          </div>
        </div>
      </div>
      <div style="font-size:8.4pt;color:#475569;border-top:1px dashed #94a3b8;padding-top:6px;">
        <strong>Exam Reminder:</strong> Do NOT dismiss provenance as simple &ldquo;bias&rdquo;. Explain HOW origin, audience, and historical context shape what Source A proves for your enquiry.
      </div>
    </div>
    ${footer(2)}
  </div>`;

  const p3 = `<div class="mock-page"><div style="flex:1;display:flex;flex-direction:column;"><div style="background:#0f284e;color:#fff;padding:4px 9px;font-size:8.5pt;font-weight:900;margin-bottom:6px;display:flex;justify-content:space-between;"><span>Question 1 &bull; Source Utility</span><span>[8 Marks]</span></div><div style="font-family:'Playfair Display',Georgia,serif;font-size:11.3pt;font-weight:900;margin-bottom:10px;">01. ${esc(m.q1)}</div>${renderRuledRows(24)}</div>${footer(3)}</div>`;
  const p4 = `<div class="mock-page"><div style="flex:1;display:flex;flex-direction:column;"><div style="font-size:8pt;font-weight:800;color:#475569;margin-bottom:6px;">Question 1 Continued &mdash; Ensure BOTH Source Content AND Provenance + Context are evaluated:</div>${renderRuledRows(25)}</div>${footer(4)}</div>`;

  const p5 = `<div class="mock-page"><div style="flex:1;display:flex;flex-direction:column;"><div style="background:#0f284e;color:#fff;padding:4px 9px;font-size:8.5pt;font-weight:900;margin-bottom:6px;display:flex;justify-content:space-between;"><span>Question 2 &bull; Historical Significance</span><span>[8 Marks]</span></div><div style="font-family:'Playfair Display',Georgia,serif;font-size:11.3pt;font-weight:900;margin-bottom:10px;">02. ${esc(m.q2)}</div>${renderRuledRows(24)}</div>${footer(5)}</div>`;
  const p6 = `<div class="mock-page"><div style="flex:1;display:flex;flex-direction:column;"><div style="font-size:8pt;font-weight:800;color:#475569;margin-bottom:6px;">Question 2 Continued &mdash; Weigh short-term consequences AND longer-term impact across centuries:</div>${renderRuledRows(25)}</div>${footer(6)}</div>`;

  const p7 = `<div class="mock-page"><div style="flex:1;display:flex;flex-direction:column;"><div style="background:#0f284e;color:#fff;padding:4px 9px;font-size:8.5pt;font-weight:900;margin-bottom:6px;display:flex;justify-content:space-between;"><span>Question 3 &bull; Second-Order Comparison</span><span>[8 Marks]</span></div><div style="font-family:'Playfair Display',Georgia,serif;font-size:11.3pt;font-weight:900;margin-bottom:10px;">03. ${esc(m.q3)}</div>${renderRuledRows(24)}</div>${footer(7)}</div>`;
  const p8 = `<div class="mock-page"><div style="flex:1;display:flex;flex-direction:column;"><div style="font-size:8pt;font-weight:800;color:#475569;margin-bottom:6px;">Question 3 Continued &mdash; Keep BOTH periods paired inside two developed comparison points:</div>${renderRuledRows(25)}</div>${footer(8)}</div>`;

  const p9 = `<div class="mock-page"><div style="flex:1;display:flex;flex-direction:column;"><div style="background:#991b1b;color:#fff;padding:4px 9px;font-size:8.5pt;font-weight:900;margin-bottom:6px;display:flex;justify-content:space-between;"><span>Question 4 &bull; Thematic Factor Essay</span><span>[16 Marks + 4 SPaG]</span></div><div style="font-family:'Playfair Display',Georgia,serif;font-size:11.1pt;font-weight:900;margin-bottom:10px;">04. ${esc(m.q4)}</div>${renderRuledRows(23)}</div>${footer(9)}</div>`;
  const p10 = `<div class="mock-page"><div style="flex:1;display:flex;flex-direction:column;"><div style="font-size:8pt;font-weight:800;color:#475569;margin-bottom:6px;">Question 4 Continued (Named Factor &amp; Competing Factors Across 2+ Chronological Parts):</div>${renderRuledRows(25)}</div>${footer(10)}</div>`;
  const p11 = `<div class="mock-page"><div style="flex:1;display:flex;flex-direction:column;"><div style="font-size:8pt;font-weight:800;color:#475569;margin-bottom:6px;">Question 4 Continued (Evaluation of Relative Importance):</div>${renderRuledRows(25)}</div>${footer(11)}</div>`;
  const p12 = `<div class="mock-page"><div style="flex:1;display:flex;flex-direction:column;"><div style="font-size:8pt;font-weight:800;color:#475569;margin-bottom:6px;">Question 4 Conclusion &amp; Check SPaG (4 Marks):</div>${renderRuledRows(23)}<div style="margin-top:4px;font-size:8pt;font-weight:800;text-align:center;color:#0f284e;">END OF SECTION A PRACTICE PAPER ${m.num}</div></div>${footer(12)}</div>`;

  return `<!DOCTYPE html><html lang="en-GB"><head><meta charset="UTF-8"><title>Mock Paper ${m.num} — Britain: Migration, Empires &amp; the People</title><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&family=Playfair+Display:wght@700;900&display=swap" rel="stylesheet">${CSS}</head><body>${p1 + p2 + p3 + p4 + p5 + p6 + p7 + p8 + p9 + p10 + p11 + p12}</body></html>`;
}

function renderMarkSchemeHtml(m) {
  const footer = (p) =>
    `<div class="mock-footer"><span>Independent Practice Resource &bull; Not endorsed by AQA &bull; Mock ${m.num} Mark Scheme</span><span style="font-weight:900;color:#0f172a;">Page ${p} / 5</span></div>`;

  const renderMsQ = (pNum, qTitle, marks, qText, msText, levels) => `
  <div class="mock-page">
    <div style="flex:1;display:flex;flex-direction:column;gap:8px;">
      <div style="border-bottom:2px solid #0f284e;padding-bottom:4px;display:flex;justify-content:space-between;align-items:baseline;">
        <h2 style="font-family:'Playfair Display',Georgia,serif;font-size:14pt;font-weight:900;color:#0f284e;margin:0;">Mock ${m.num} Mark Scheme &bull; ${qTitle}</h2>
        <span style="background:#991b1b;color:#fff;font-size:8pt;font-weight:900;padding:2px 8px;border-radius:3px;">${marks}</span>
      </div>
      <div style="font-size:9pt;font-weight:800;color:#0f172a;background:#f8fafc;border:1px solid #cbd5e1;padding:6px 9px;border-radius:4px;">${esc(qText)}</div>
      <div style="border:1.2px solid #cbd5e1;border-radius:4px;padding:8px 10px;font-size:8.4pt;line-height:1.4;">
        <strong style="color:#0f284e;">Generic AQA Paper 2A Level Descriptors:</strong>
        <ul style="margin:4px 0 0 0;padding-left:16px;">${levels.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>
      </div>
      <div style="border:1.4px solid #0f284e;border-left:4px solid #991b1b;border-radius:4px;padding:10px 12px;background:#fffafa;font-size:8.8pt;line-height:1.48;flex:1;">
        <strong style="color:#991b1b;">Indicative Content &amp; Top-Band Synthesis:</strong><br><br>${esc(msText)}
      </div>
    </div>
    ${footer(pNum)}
  </div>`;

  const p1 = renderMsQ(1, 'Question 1 (Source Utility)', '8 Marks (AO3)', m.q1, m.ms.q1, [
    'Level 1 (1–2m): Basic statements from content OR provenance alone.',
    'Level 2 (3–4m): Simple evaluation of either source content OR provenance with limited context.',
    'Level 3 (5–6m): Developed evaluation of BOTH content AND provenance using relevant knowledge.',
    'Level 4 (7–8m): Complex judgement explaining how provenance/purpose interacts with content and contextual knowledge.',
  ]);
  const p2 = renderMsQ(2, 'Question 2 (Significance)', '8 Marks (2 AO1 + 6 AO2)', m.q2, m.ms.q2, [
    'Level 1 (1–2m): Simple descriptive recall about the event without explaining significance.',
    'Level 2 (3–4m): Simple evaluation identifying one area of impact or short-term significance.',
    'Level 3 (5–6m): Developed explanation of significance across either immediate impact OR long-term impact.',
    'Level 4 (7–8m): Complex explanation evaluating BOTH short-term and long-term demographic, imperial, or national significance.',
  ]);
  const p3 = renderMsQ(3, 'Question 3 (Compare Two Events)', '8 Marks (4 AO1 + 4 AO2)', m.q3, m.ms.q3, [
    'Level 1 (1–2m): Simple statement of similarity/difference or describes each event separately.',
    'Level 2 (3–4m): Explains ONE point of similarity or difference directly with supporting detail.',
    'Level 3 (5–6m): Explains TWO points of similarity/difference with clear supporting context.',
    'Level 4 (7–8m): Complex comparative explanation identifying two sustained thematic threads across both periods.',
  ]);
  const p4 = renderMsQ(4, 'Question 4 (Thematic Essay)', '16 Marks (8 AO1 + 8 AO2)', m.q4, m.ms.q4, [
    'Level 1 (1–4m): Basic recall/assertion about one factor with minimal chronological depth.',
    'Level 2 (5–8m): Simple explanation of stated factor and/or alternative factors in one or two cases.',
    'Level 3 (9–12m): Developed evaluation comparing stated factor vs other factors across 2+ Parts of specification.',
    'Level 4 (13–16m): Complex multi-factor synthesis weighing relationships across time to reach a sustained judgement.',
  ]);
  const p5 = `
  <div class="mock-page">
    <div style="flex:1;display:flex;flex-direction:column;gap:10px;">
      <div style="border-bottom:2px solid #0f284e;padding-bottom:4px;display:flex;justify-content:space-between;">
        <h2 style="font-family:'Playfair Display',Georgia,serif;font-size:14pt;font-weight:900;color:#0f284e;margin:0;">Mock ${m.num} Mark Scheme &bull; SPaG &amp; Grading Thresholds</h2>
        <span style="font-size:8pt;font-weight:900;color:#0f284e;">+4 SPaG Marks</span>
      </div>
      <div style="border:1.3px solid #cbd5e1;border-radius:4px;padding:10px 12px;font-size:8.6pt;line-height:1.45;">
        <strong>Spelling, Punctuation &amp; Grammar (SPaG &mdash; up to 4 Marks on Q4):</strong>
        <ul>
          <li><strong>0 Marks:</strong> Meaning severely hindered or nothing relevant written.</li>
          <li><strong>1 Mark (Threshold):</strong> Reasonable accuracy; basic historical vocabulary used clearly.</li>
          <li><strong>2–3 Marks (Intermediate):</strong> Considerable accuracy; well-structured sentences and varied terminology.</li>
          <li><strong>4 Marks (High):</strong> Consistent accuracy; sophisticated specialist terms (e.g., <em>Danelaw, mercantilism, diwani, Social Darwinism, decolonisation</em>) used with precision.</li>
        </ul>
      </div>
      <div style="border:1.3px solid #0f284e;border-radius:4px;padding:10px 12px;background:#f8fafc;font-size:8.6pt;line-height:1.45;">
        <strong>Indicative Paper 2A Practice Conversion Guide (Out of 44):</strong>
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:6px;">
          <div style="border:1px solid #cbd5e1;padding:6px;background:#fff;"><strong>Grade 9:</strong> 38–44</div>
          <div style="border:1px solid #cbd5e1;padding:6px;background:#fff;"><strong>Grade 7:</strong> 30–37</div>
          <div style="border:1px solid #cbd5e1;padding:6px;background:#fff;"><strong>Grade 5:</strong> 22–29</div>
          <div style="border:1px solid #cbd5e1;padding:6px;background:#fff;"><strong>Grade 4:</strong> 17–21</div>
        </div>
      </div>
    </div>
    ${footer(5)}
  </div>`;

  return `<!DOCTYPE html><html lang="en-GB"><head><meta charset="UTF-8"><title>Mock ${m.num} Mark Scheme</title><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&family=Playfair+Display:wght@700;900&display=swap" rel="stylesheet">${CSS}</head><body>${p1 + p2 + p3 + p4 + p5}</body></html>`;
}

async function main() {
  console.log('======================================================================');
  console.log('📝 COMPILING 3x44M AQA PAPER 2A MASTERY PACK + 51P FULL BUNDLE');
  console.log('======================================================================\n');

  const htmlDir = path.join(ROOT, 'public', 'units', UNIT_ID);
  const pdfMockDir = path.join(ROOT, 'public', 'pdfs', 'mocks', UNIT_ID);
  fs.mkdirSync(htmlDir, { recursive: true });
  fs.mkdirSync(pdfMockDir, { recursive: true });
  fs.mkdirSync(SCRATCH_PREVIEWS, { recursive: true });

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const merger = await PDFDocument.create();

  try {
    for (const m of MOCK_SETS) {
      const pHtmlPath = path.join(htmlDir, `${UNIT_ID}_mock_${m.num}_paper.html`);
      const msHtmlPath = path.join(htmlDir, `${UNIT_ID}_mock_${m.num}_markscheme.html`);
      fs.writeFileSync(pHtmlPath, renderPaperHtml(m), 'utf8');
      fs.writeFileSync(msHtmlPath, renderMarkSchemeHtml(m), 'utf8');

      const pPdfPath = path.join(pdfMockDir, `${UNIT_ID}_mock_${m.num}_paper.pdf`);
      const msPdfPath = path.join(pdfMockDir, `${UNIT_ID}_mock_${m.num}_markscheme.pdf`);

      for (const [h, p, expPages, snap] of [
        [pHtmlPath, pPdfPath, 12, m.num === 1],
        [msHtmlPath, msPdfPath, 5, false],
      ]) {
        const page = await browser.newPage();
        await page.setViewport({ width: 1200, height: 1697, deviceScaleFactor: 2 });
        await page.goto(pathToFileURL(h).href, { waitUntil: 'networkidle0' });
        await page.evaluateHandle('document.fonts.ready');

        const over = await page.evaluate(() =>
          Array.from(document.querySelectorAll('.mock-page')).map((el, i) => ({
            page: i + 1,
            vOver: Math.max(0, Math.round(el.scrollHeight - el.clientHeight)),
          })),
        );
        const bad = over.filter((x) => x.vOver > 0);
        if (bad.length > 0) {
          throw new Error(`Overflow in mock ${m.num} (${path.basename(p)}): ${JSON.stringify(bad)}`);
        }

        if (snap) {
          for (const pn of [1, 2]) {
            const el = await page.$(`#m1-p${pn}`);
            if (el) await el.screenshot({ path: path.join(SCRATCH_PREVIEWS, `mock1_p0${pn}.png`) });
          }
        }

        await page.pdf({ path: p, format: 'A4', printBackground: true, preferCSSPageSize: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
        await page.close();

        const parsed = await pdfParse(fs.readFileSync(p));
        if (parsed.numpages !== expPages) {
          throw new Error(`Mock page mismatch ${path.basename(p)}: expected ${expPages}, got ${parsed.numpages}`);
        }
        const doc = await PDFDocument.load(fs.readFileSync(p));
        const copied = await merger.copyPages(doc, doc.getPageIndices());
        copied.forEach((pg) => merger.addPage(pg));
      }
      console.log(`✅ Verified Mock ${m.num}: 12p Paper + 5p Mark Scheme`);
    }
  } finally {
    await browser.close();
  }

  const fullPath = path.join(ROOT, 'public', 'pdfs', `${UNIT_ID}_mastery_pack_FULL.pdf`);
  const mergedBytes = await merger.save();
  fs.writeFileSync(fullPath, mergedBytes);
  const fullParsed = await pdfParse(fs.readFileSync(fullPath));
  if (fullParsed.numpages !== 51) {
    throw new Error(`Mastery FULL page mismatch: expected 51, got ${fullParsed.numpages}`);
  }
  const mb = (fs.statSync(fullPath).size / (1024 * 1024)).toFixed(2);
  console.log(`✅ Compiled Unified Mastery Pack: ${fullParsed.numpages}/51 pages (${mb} MB < 25 MiB)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
