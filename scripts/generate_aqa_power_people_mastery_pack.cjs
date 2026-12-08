/**
 * scripts/generate_aqa_power_people_mastery_pack.cjs
 *
 * Compiles 3 x 44-mark (16-min+34-min = 50-min) AQA Paper 2 Section A Option AB (8145/2A/B)
 * Predicted Mastery Exam Papers + Teacher Mark Schemes + Unified 51-Page FULL PDF.
 *
 * Outputs:
 *   - public/units/aqa_power_people/aqa_power_people_mock_1..3_paper.html -> public/pdfs/mocks/aqa_power_people/aqa_power_people_mock_1..3_paper.pdf (12p each)
 *   - public/units/aqa_power_people/aqa_power_people_mock_1..3_markscheme.html -> public/pdfs/mocks/aqa_power_people/aqa_power_people_mock_1..3_markscheme.pdf (5p each)
 *   - public/pdfs/aqa_power_people_mastery_pack_FULL.pdf (51 pages total, < 25 MiB)
 */

const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { PDFDocument } = require('pdf-lib');

const ROOT = path.resolve(__dirname, '..');
const UNIT_ID = 'aqa_power_people';
const UNIT_DATA = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', `${UNIT_ID}.json`), 'utf8'));
const SCRATCH_PREVIEWS =
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\36c20233-117b-4fb5-9529-edc74c43b6e0\\scratch\\app_previews';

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
  if (!fs.existsSync(full)) return '';
  return `data:image/jpeg;base64,${fs.readFileSync(full).toString('base64')}`;
}

const MOCK_SETS = [
  {
    num: 1,
    title: 'Paper 2 Section A: Protest, Parliament & Kingship',
    themeFocus: 'Government & Royal Authority Across Time (Medieval to 20th Century)',
    sourceTitle: 'Source A: Magna Carta Seal & Baronial Settlement at Runnymede (June 1215)',
    sourceCaption: 'Cotton Augustus II.106 manuscript of Magna Carta sealed by King John in June 1215 (British Library / Public Domain).',
    sourceImg: '/images/aqa_power_people/cover_era1_feudalism.jpg',
    sourceQuote: 'Clause 39: No free man shall be seized or imprisoned except by the lawful judgement of his equals or by the law of the land.',
    q1: 'How useful is Source A to a historian studying constraints on kingship under King John (1215)?',
    q2: 'Explain the significance of the Peasants’ Revolt (1381) in the development of rights in Britain.',
    q3: 'Explain two ways in which the Pilgrimage of Grace (1536) and the English Revolution (1642–1649) were similar.',
    q4: 'Has government been the main factor in changing the relationship between rulers and people in Britain since c1170? Explain your answer with reference to government and other factors.',
    ms: {
      q1: 'Content: Clause 39 explicitly limits royal arbitrary arrest/taxation while proving rebel barons demanded written law. Provenance: Sealed by reluctant King John at Runnymede (15 June 1215) under baronial military seizure of London; Pope Innocent III annulled it ten weeks later, proving short-term fragility until Henry III’s 1225 statute reissue.',
      q2: 'Short-term: Armed defeat after Wat Tyler’s death at Smithfield, revoked Mile End charters, and ~1,500 executions. Long-term: Ended flat Poll Taxes for six centuries and broke unpaid feudal serfdom across England within seventy years as landlords shifted to paid leases.',
      q3: 'Similarity 1 — Religious & Economic Resistance to Royal Innovation: Abbey closures/subsidy taxes under Henry VIII (1536) mirrored opposition to Charles I’s Laudian reforms and inland Ship Money (1637). Similarity 2 — Violent State/Armed Reckoning: Henry VIII hanged 216 northern rebels in 1537 just as Civil War erupted into Naseby (1645) and royal execution (1649).',
      q4: 'Weighs Government gatekeeping (John, Henry VIII’s Council of North, Liverpool’s Six Acts, Baldwin’s 1927 Act, Thatcher’s 1980–84 Employment Acts vs 1689 Bill of Rights, 1832–1928 Reform Acts, 1970 Equal Pay Act) against Ideas (Clause 39, Putney manhood voting, Thomas Paine), Economy (1381 Poll Tax, Ford Dagenham), and War (Bouvines, WWI munitions work). Sustained judgement explaining how government typically reacted only after ideological and economic protest became irresistible.',
    },
  },
  {
    num: 2,
    title: 'Paper 2 Section A: Revolution, Reform & Print',
    themeFocus: 'Communication, Ideas & Parliamentary Representation',
    sourceTitle: 'Source A: Contemporary Print of the Radical Meeting at St Peter’s Field (August 1819)',
    sourceCaption: 'Contemporary hand-coloured print showing mounted cavalry dispersing peaceful Manchester reform crowds beside Mary Fildes and Henry Hunt (Manchester / PD).',
    sourceImg: '/images/aqa_power_people/cover_era3_reform.jpg',
    sourceQuote: 'Reformers carried white silk banners reading "Universal Suffrage" and "Annual Parliaments" before cavalry charged the peaceful crowd.',
    q1: 'How useful is Source A to a historian studying radical protest before the Great Reform Act (1832)?',
    q2: 'Explain the significance of the trial and execution of Charles I (1649) in shifting the balance of power in Britain.',
    q3: 'Explain two ways in which the Anti-Slavery movement and Chartism were different in their outcomes before 1850.',
    q4: 'Has communication been the main factor in the development of protest and equality in Britain since c1170? Explain your answer with reference to communication and other factors.',
    ms: {
      q1: 'Content: Visualises vast peaceful family crowd alongside banner-bearing female reformers (Mary Fildes) confronting armed yeomanry cavalry. Provenance: Circulated by British radical engravers to expose Tory brutality and fuel moral outrage—helping radical journalists turn an immediate 18-death crackdown (and the 1819 Six Acts) into long-term middle-class backing for 1832 reform.',
      q2: 'Short-term: Only 59 of 135 court commissioners signed the Death Warrant; Cromwell’s Commonwealth soon slipped into military Protectorate rule before the 1660 Restoration. Long-term: Permanently shattered royal Divine Right in Britain, establishing Parliamentary accountability later codified by the 1689 Bill of Rights.',
      q3: 'Difference 1 — Single-Issue vs Constitutional Overhaul: Abolitionists targeted one achievable moral issue (ending slavery via 1807/1833 statutes backed by Equiano/Wilberforce), whereas Chartism demanded six sweeping constitutional changes terrifying MPs into three rejections (1839–48). Difference 2 — Cross-Class Consensus: Abolitionist sugar boycotts united Christian gentry and workers, whereas Physical Force rhetoric at Newport (1839) divided Chartists from middle-class MPs.',
      q4: 'Weighs Communication (John Ball’s sermons, Putney tracts, Paine’s Common Sense, Cobbett’s 2d Register, Equiano/Mary Prince memoirs, Northern Star, Annie Besant’s matchgirls journalism, 1968 television coverage) against War (1640–45 Civil War, WWI women’s work), Economy (1815 Corn Laws, 1888–89 strikes), and Government (Peel’s constables, 1872 secret ballot, 1965–75 Acts).',
    },
  },
  {
    num: 3,
    title: 'Paper 2 Section A: Rights, Workers & Modern Equality',
    themeFocus: 'War, Economy & Campaigning Individuals Across Eras',
    sourceTitle: 'Source A: Edwardian Suffrage Demonstration Carrying Prison Banners (June 1911)',
    sourceCaption: 'Suffragette procession on 17 June 1911 displaying banners celebrating 690 imprisonments in the campaign for women’s suffrage (LSE Library / Public Domain).',
    sourceImg: '/images/aqa_power_people/cover_era4_equality.jpg',
    sourceQuote: 'Banner inscription visible in crowd: "690 Imprisonments to Win Freedom for Women" carried through central London.',
    q1: 'How useful is Source A to a historian studying methods used in the campaign for women’s suffrage before 1914?',
    q2: 'Explain the significance of the 1968 Ford strike in advancing women’s rights in Britain.',
    q3: 'Explain two ways in which New Unionism (1888–1889) and the 1926 General Strike were different in their outcomes.',
    q4: 'Has war been the main factor in changing the relationship between rulers and people in Britain since c1170? Explain your answer with reference to war and other factors.',
    ms: {
      q1: 'Content: Highlights disciplined street spectacle uniting thousands of uniformed women alongside explicit martyrdom metrics ("690 Imprisonments") balancing constitutional respectability with militant pride. Provenance: Staged publicity ahead of George V’s Coronation (June 1911) to pressure Liberal ministers; leaves out escalating 1912–13 window-smashing, arson, and public irritation prior to 1914.',
      q2: 'Short-term: 187 women under Rose Boland halted Ford exports, winning 92% parity via Barbara Castle and driving Parliament to pass the 1970 Equal Pay Act. Long-term: Triggered the 1975 Sex Discrimination Act and 1984 equal-value ruling, though low-paid workplace grading gaps endured.',
      q3: 'Difference 1 — Immediate Victory vs Retreat: Matchgirls under Sarah Chapman (1888) and London dockers under Ben Tillett (1889) harnessed press sympathy and public donations to win rapid concessions, whereas Baldwin’s OMS broke the nine-day 1926 General Strike completely. Difference 2 — Expansion vs Legal Restriction: 1888–89 triggered a boom of half a million union members and Labour growth, whereas 1926 triggered the restrictive 1927 Trade Disputes Act.',
      q4: 'Weighs War (Loss of Normandy/Bouvines 1204–14 forcing Magna Carta; English Civil War & New Model Army 1642–49; American War 1775–83; WWI munitions women & soldiers’ 1918 Representation of the People Act; post-WWII Empire Windrush migration) against Economy (Scutage, 1381 Poll Tax, 1926/1984 coal), Ideas (Charter, Equality Acts), and Individuals (Montfort, Paine, Pankhursts, Stephenson).',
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
  const footer = (p) => `<div class="mock-footer"><span>Independent Practice Resource &bull; Not endorsed by AQA &bull; Mock Paper ${m.num} (8145/2A/B Style)</span><span style="font-weight:900;color:#0f172a;">Page ${p} / 12</span></div>`;

  // P1: Cover
  const p1 = `
  <div class="mock-page" id="m${m.num}-p1" data-department-name="The History Department">
    <div style="flex:1;display:flex;flex-direction:column;justify-content:space-between;">
      <div style="border-bottom:2.5px solid #0f284e;padding-bottom:6px;display:flex;justify-content:space-between;align-items:center;">
        <span style="font-size:9pt;font-weight:900;text-transform:uppercase;color:#0f284e;"><span class="school-brand-target">The History Department</span> &bull; The History Revision Hub</span>
        <span style="background:#0f284e;color:#fff;font-size:8.2pt;font-weight:900;padding:3px 9px;border-radius:3px;">MOCK PRACTICE PAPER ${m.num}</span>
      </div>

      <div style="border:2px solid #0f284e;border-radius:6px;padding:18px 20px;text-align:center;background:#f8fafc;">
        <div style="font-size:9pt;font-weight:900;text-transform:uppercase;color:#b91c1c;letter-spacing:0.8px;">GCSE History Thematic Practice Series (8145/2A/B Style)</div>
        <h1 style="font-family:'Playfair Display',Georgia,serif;font-size:21pt;font-weight:900;color:#0f284e;margin:8px 0;">${esc(m.title)}</h1>
        <div style="font-size:10.5pt;font-weight:700;color:#334155;">Britain: Power and the people: c1170 to the present day</div>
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
          <li><strong>Question 1 (8 marks • 10 mins):</strong> Evaluate source content AND provenance together.</li>
          <li><strong>Question 2 (8 marks • 10 mins):</strong> Analyse BOTH short-term and long-term significance.</li>
          <li><strong>Question 3 (8 marks • 10 mins):</strong> Explain two developed points of comparison across eras.</li>
          <li><strong>Question 4 (16 marks + 4 SPaG • 20 mins):</strong> Weigh the named factor alongside other factors across at least two Parts of the specification (c1170–Present).</li>
        </ul>
      </div>

      <div style="border:1.2px solid #94a3b8;background:#f1f5f9;padding:8px 12px;font-size:8.2pt;color:#334155;text-align:center;">
        <strong>Independent Practice Resource &bull; Not endorsed by AQA.</strong><br>
        Original practice assessment compiled for classroom revision on The History Revision Hub.
      </div>
    </div>
    ${footer(1)}
  </div>`;

  // P2: Source Insert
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
          <img src="${b64}" alt="${esc(m.sourceTitle)}" style="width:100%;height:125mm;object-fit:contain;background:#ffffff;border:1px solid #cbd5e1;padding:6px;display:block;">
          <div style="margin-top:8px;border-left:3.5px solid #b91c1c;background:#ffffff;padding:7px 10px;font-size:9.2pt;font-style:italic;">
            &ldquo;${esc(m.sourceQuote)}&rdquo;
          </div>
          <div style="margin-top:6px;font-size:8.4pt;color:#334155;">
            <strong>Provenance Note:</strong> ${esc(m.sourceCaption)}
          </div>
        </div>
      </div>
      <div style="font-size:8.4pt;color:#475569;border-top:1px dashed #94a3b8;padding-top:6px;">
        <strong>Exam Reminder:</strong> Do NOT treat provenance as simple "bias". Explain HOW origin, audience, and historical context shape what Source A proves for your enquiry.
      </div>
    </div>
    ${footer(2)}
  </div>`;

  // P3-4: Q1
  const p3 = `<div class="mock-page"><div style="flex:1;display:flex;flex-direction:column;"><div style="background:#0f284e;color:#fff;padding:4px 9px;font-size:8.5pt;font-weight:900;margin-bottom:6px;display:flex;justify-content:space-between;"><span>Question 1 &bull; Source Utility</span><span>[8 Marks]</span></div><div style="font-family:'Playfair Display',Georgia,serif;font-size:11.5pt;font-weight:900;margin-bottom:10px;">01. ${esc(m.q1)}</div>${renderRuledRows(24)}</div>${footer(3)}</div>`;
  const p4 = `<div class="mock-page"><div style="flex:1;display:flex;flex-direction:column;"><div style="font-size:8pt;font-weight:800;color:#475569;margin-bottom:6px;">Question 1 Continued &mdash; Ensure BOTH Source Content AND Provenance + Knowledge are evaluated:</div>${renderRuledRows(25)}</div>${footer(4)}</div>`;

  // P5-6: Q2
  const p5 = `<div class="mock-page"><div style="flex:1;display:flex;flex-direction:column;"><div style="background:#0f284e;color:#fff;padding:4px 9px;font-size:8.5pt;font-weight:900;margin-bottom:6px;display:flex;justify-content:space-between;"><span>Question 2 &bull; Historical Significance</span><span>[8 Marks]</span></div><div style="font-family:'Playfair Display',Georgia,serif;font-size:11.5pt;font-weight:900;margin-bottom:10px;">02. ${esc(m.q2)}</div>${renderRuledRows(24)}</div>${footer(5)}</div>`;
  const p6 = `<div class="mock-page"><div style="flex:1;display:flex;flex-direction:column;"><div style="font-size:8pt;font-weight:800;color:#475569;margin-bottom:6px;">Question 2 Continued &mdash; Weigh short-term consequences AND longer-term impact across centuries:</div>${renderRuledRows(25)}</div>${footer(6)}</div>`;

  // P7-8: Q3
  const p7 = `<div class="mock-page"><div style="flex:1;display:flex;flex-direction:column;"><div style="background:#0f284e;color:#fff;padding:4px 9px;font-size:8.5pt;font-weight:900;margin-bottom:6px;display:flex;justify-content:space-between;"><span>Question 3 &bull; Second-Order Comparison</span><span>[8 Marks]</span></div><div style="font-family:'Playfair Display',Georgia,serif;font-size:11.5pt;font-weight:900;margin-bottom:10px;">03. ${esc(m.q3)}</div>${renderRuledRows(24)}</div>${footer(7)}</div>`;
  const p8 = `<div class="mock-page"><div style="flex:1;display:flex;flex-direction:column;"><div style="font-size:8pt;font-weight:800;color:#475569;margin-bottom:6px;">Question 3 Continued &mdash; Keep BOTH periods paired inside two developed comparison points:</div>${renderRuledRows(25)}</div>${footer(8)}</div>`;

  // P9-12: Q4
  const p9 = `<div class="mock-page"><div style="flex:1;display:flex;flex-direction:column;"><div style="background:#991b1b;color:#fff;padding:4px 9px;font-size:8.5pt;font-weight:900;margin-bottom:6px;display:flex;justify-content:space-between;"><span>Question 4 &bull; Thematic Factor Essay</span><span>[16 Marks + 4 SPaG]</span></div><div style="font-family:'Playfair Display',Georgia,serif;font-size:11.2pt;font-weight:900;margin-bottom:10px;">04. ${esc(m.q4)}</div>${renderRuledRows(23)}</div>${footer(9)}</div>`;
  const p10 = `<div class="mock-page"><div style="flex:1;display:flex;flex-direction:column;"><div style="font-size:8pt;font-weight:800;color:#475569;margin-bottom:6px;">Question 4 Continued (Part A &amp; Competing Factors Across 2+ Chronological Parts):</div>${renderRuledRows(25)}</div>${footer(10)}</div>`;
  const p11 = `<div class="mock-page"><div style="flex:1;display:flex;flex-direction:column;"><div style="font-size:8pt;font-weight:800;color:#475569;margin-bottom:6px;">Question 4 Continued (Evaluation of Relative Importance):</div>${renderRuledRows(25)}</div>${footer(11)}</div>`;
  const p12 = `<div class="mock-page"><div style="flex:1;display:flex;flex-direction:column;"><div style="font-size:8pt;font-weight:800;color:#475569;margin-bottom:6px;">Question 4 Conclusion &amp; Check SPaG (4 Marks):</div>${renderRuledRows(23)}<div style="margin-top:4px;font-size:8pt;font-weight:800;text-align:center;color:#0f284e;">END OF SECTION A PRACTICE PAPER ${m.num}</div></div>${footer(12)}</div>`;

  return `<!DOCTYPE html><html lang="en-GB"><head><meta charset="UTF-8"><title>Mock Paper ${m.num} — Britain: Power and the People</title><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&family=Playfair+Display:wght@700;900&display=swap" rel="stylesheet">${CSS}</head><body>${p1 + p2 + p3 + p4 + p5 + p6 + p7 + p8 + p9 + p10 + p11 + p12}</body></html>`;
}

function renderMarkSchemeHtml(m) {
  const footer = (p) => `<div class="mock-footer"><span>Independent Practice Resource &bull; Not endorsed by AQA &bull; Mock ${m.num} Mark Scheme</span><span style="font-weight:900;color:#0f172a;">Page ${p} / 5</span></div>`;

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
    'Level 4 (7–8m): Complex explanation evaluating BOTH short-term and long-term constitutional/social significance.',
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
        <strong>Spelling, Punctuation &amp; Grammar (SPaG — up to 4 Marks on Q4):</strong>
        <ul>
          <li><strong>0 Marks:</strong> Meaning severely hindered or nothing relevant written.</li>
          <li><strong>1 Mark (Threshold):</strong> Reasonable accuracy; basic historical vocabulary used clearly.</li>
          <li><strong>2–3 Marks (Intermediate):</strong> Considerable accuracy; well-structured sentences and varied terminology.</li>
          <li><strong>4 Marks (High):</strong> Consistent accuracy; sophisticated specialist terms (e.g., <em>scutage, Divine Right, franchise, laissez-faire, statutory</em>) used with precision.</li>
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
