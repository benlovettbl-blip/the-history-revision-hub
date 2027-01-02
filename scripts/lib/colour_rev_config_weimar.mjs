/**
 * scripts/lib/colour_rev_config_weimar.mjs
 *
 * Per-unit editorial config (~15% data layer) for the HistoryStep 96-page
 * Full-Colour 8.5 × 11 in (Standard Colour, bleed interior) Visual Revision Guide
 * & Active Recall Book (v1 · Design C · Paper 3 Exam Masterclass Pilot):
 *
 *   Weimar and Nazi Germany, 1918–39 (`weimar_nazi_germany`)
 *   Aligned to Pearson Edexcel GCSE (9–1) History Paper 3, Option 31 (1HI0/31), 2026+
 *   Includes June 2026 Issue 6 Erratum (Concordat & Reich Church placed inside KT 3.3).
 *
 * Tone: Strictly calm, solemn, academic throughout — ZERO playful jokes or stamps.
 * Window: Strictly 1918–1939 (zero post-1939 / Second World War drift).
 * Rights: ALL assets commercially cleared (PD / US Gov PD / CC0 / non-SA CC BY / Hub GIS IP).
 * Zero CC BY-SA, zero British Museum 3D, zero AI artwork, zero external raster maps.
 */

// =========================================================================
// CUSTOM SOVEREIGN-CLEAN SVG DIAGRAMS (100% HistoryStep IP)
// =========================================================================

const WEIMAR_CONSTITUTION_SVG = `<svg viewBox="0 0 760 198" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Weimar Constitution Structure and Weaknesses, 1919" style="width:100%;height:auto;display:block;">
  <defs>
    <marker id="wngArrB" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
      <path d="M0,1 L9,5 L0,9 z" fill="#1E4D6B"/>
    </marker>
    <marker id="wngArrR" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
      <path d="M0,1 L9,5 L0,9 z" fill="#8C5319"/>
    </marker>
  </defs>
  <rect x="0" y="0" width="760" height="198" rx="7" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1"/>
  <rect x="0" y="0" width="5" height="198" rx="2" fill="#1E4D6B"/>
  <text x="18" y="23" font-family="Inter,Arial,sans-serif" font-size="11.4" font-weight="800" fill="#14233C" letter-spacing="0.03em">THE WEIMAR CONSTITUTION (AUGUST 1919) — HOW POWER FLOWED &amp; WHERE IT BROKE</text>

  <rect x="14" y="38" width="156" height="142" rx="6" fill="#EEF5F9" stroke="#B3D1E2" stroke-width="1.2"/>
  <rect x="14" y="38" width="156" height="27" rx="5" fill="#1E4D6B"/>
  <text x="92" y="55.5" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="10.8" font-weight="800" fill="#FFFFFF">ALL ADULTS (20+)</text>
  <text x="92" y="84" text-anchor="middle" font-family="Lora,serif" font-size="13.0" font-weight="700" fill="#14233C">Electorate</text>
  <text x="92" y="104" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="10.8" fill="#334155">Men &amp; women voted</text>
  <text x="92" y="120" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="10.8" fill="#334155">4 years (Reichstag)</text>
  <text x="92" y="136" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="10.8" fill="#334155">7 years (President)</text>
  <text x="92" y="162" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="9.8" font-weight="800" fill="#1E4D6B">DEMOCRATIC</text>

  <line x1="172" y1="74" x2="210" y2="74" stroke="#1E4D6B" stroke-width="2.2" marker-end="url(#wngArrB)"/>
  <line x1="172" y1="142" x2="210" y2="142" stroke="#1E4D6B" stroke-width="2.2" marker-end="url(#wngArrB)"/>

  <rect x="212" y="34" width="188" height="72" rx="6" fill="#FDF5EC" stroke="#E8C69F" stroke-width="1.2"/>
  <rect x="212" y="34" width="188" height="25" rx="5" fill="#8C5319"/>
  <text x="306" y="50.5" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="10.4" font-weight="800" fill="#FFFFFF">PRESIDENT (7-YR TERM)</text>
  <text x="306" y="76" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="10.6" fill="#1E293B">Chose Chancellor; led army.</text>
  <text x="306" y="95" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="10.2" font-weight="800" fill="#8C5319">ARTICLE 48 DECREES</text>

  <rect x="212" y="114" width="188" height="72" rx="6" fill="#FDF5EC" stroke="#E8C69F" stroke-width="1.2"/>
  <rect x="212" y="114" width="188" height="25" rx="5" fill="#5B2349"/>
  <text x="306" y="130.5" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="10.4" font-weight="800" fill="#FFFFFF">REICHSTAG (PARLIAMENT)</text>
  <text x="306" y="156" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="10.6" fill="#1E293B">Passed laws &amp; taxes.</text>
  <text x="306" y="175" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="10.2" font-weight="800" fill="#5B2349">PR: 28+ SMALL PARTIES</text>

  <line x1="402" y1="70" x2="434" y2="96" stroke="#8C5319" stroke-width="2.2" marker-end="url(#wngArrR)"/>
  <line x1="402" y1="150" x2="434" y2="124" stroke="#1E4D6B" stroke-width="2.2" marker-end="url(#wngArrB)"/>

  <rect x="436" y="54" width="148" height="110" rx="6" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.2"/>
  <rect x="436" y="54" width="148" height="26" rx="5" fill="#14233C"/>
  <text x="510" y="71" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="10.4" font-weight="800" fill="#FDE68A">CHANCELLOR</text>
  <text x="510" y="102" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="10.8" fill="#1E293B">Needed majority</text>
  <text x="510" y="118" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="10.8" fill="#1E293B">coalition in Reichstag.</text>
  <text x="510" y="146" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="9.6" font-weight="800" fill="#5B2349">9 CABINETS (1919–23)</text>

  <rect x="598" y="38" width="148" height="142" rx="6" fill="#F3F6F0" stroke="#C5D2BC" stroke-width="1.2"/>
  <rect x="598" y="38" width="148" height="27" rx="5" fill="#3F4D36"/>
  <text x="672" y="55.5" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="10.6" font-weight="800" fill="#FFFFFF">COURTS &amp; ARMY</text>
  <text x="672" y="86" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="10.8" fill="#1E293B">Kaiser-era judges,</text>
  <text x="672" y="102" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="10.8" fill="#1E293B">civil servants &amp;</text>
  <text x="672" y="118" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="10.8" fill="#1E293B">generals kept posts.</text>
  <text x="672" y="146" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="9.6" font-weight="800" fill="#3F4D36">EBERT–GROENER</text>
  <text x="672" y="161" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="9.4" font-weight="700" fill="#3F4D36">PACT (NOV 1918)</text>
</svg>`;

const DEPRESSION_ELECTIONS_SVG = `<svg viewBox="0 0 720 228" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Nazi Reichstag vote share versus German unemployment, 1928 to 1933" style="width:100%;height:auto;display:block;">
  <rect x="0" y="0" width="720" height="228" rx="7" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1"/>
  <rect x="0" y="0" width="4.5" height="228" rx="2" fill="#8C5319"/>
  <text x="18" y="23" font-family="Inter,Arial,sans-serif" font-size="10.8" font-weight="800" fill="#14233C" letter-spacing="0.03em">UNEMPLOYMENT (MILLIONS) VS NAZI VOTE SHARE (%), 1928–1932</text>

  <rect x="470" y="11" width="12" height="11" rx="1.5" fill="#5B2349"/>
  <text x="486" y="21" font-family="Inter,Arial,sans-serif" font-size="9.8" font-weight="700" fill="#334155">Nazi Vote %</text>
  <line x1="560" y1="16.5" x2="582" y2="16.5" stroke="#1E4D6B" stroke-width="2.8"/>
  <circle cx="571" cy="16.5" r="3.6" fill="#1E4D6B"/>
  <text x="588" y="21" font-family="Inter,Arial,sans-serif" font-size="9.8" font-weight="700" fill="#334155">Jobless (m)</text>

  <g stroke="#E2E8F0" stroke-width="0.9" stroke-dasharray="3,3">
    <line x1="58" y1="149" x2="656" y2="149"/>
    <line x1="58" y1="120" x2="656" y2="120"/>
    <line x1="58" y1="91" x2="656" y2="91"/>
    <line x1="58" y1="62" x2="656" y2="62"/>
  </g>
  <line x1="58" y1="178" x2="656" y2="178" stroke="#94A3B8" stroke-width="1.3"/>
  <g font-family="Inter,Arial,sans-serif" font-size="9.8" font-weight="700" fill="#5B2349" text-anchor="end">
    <text x="50" y="181">0%</text><text x="50" y="152">10%</text><text x="50" y="123">20%</text><text x="50" y="94">30%</text><text x="50" y="65">40%</text>
  </g>
  <g font-family="Inter,Arial,sans-serif" font-size="9.8" font-weight="700" fill="#1E4D6B" text-anchor="start">
    <text x="664" y="181">0m</text><text x="664" y="141">2m</text><text x="664" y="101">4m</text><text x="664" y="61">6m</text>
  </g>

  <rect x="112" y="170.5" width="62" height="7.5" rx="2" fill="#5B2349"/>
  <text x="143" y="166.5" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="9.6" font-weight="800" fill="#5B2349">2.6% (12)</text>

  <rect x="258" y="125.1" width="62" height="52.9" rx="2" fill="#5B2349"/>
  <text x="289" y="146" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="10.0" font-weight="800" fill="#FFFFFF">18.3%</text>
  <text x="289" y="160" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="8.8" font-weight="700" fill="#F5E1EE">107 seats</text>

  <rect x="404" y="70.2" width="62" height="107.8" rx="2" fill="#5B2349"/>
  <text x="435" y="104" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="10.4" font-weight="800" fill="#FFFFFF">37.3%</text>
  <text x="435" y="120" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="9.0" font-weight="700" fill="#F5E1EE">230 seats</text>

  <rect x="550" y="82.3" width="62" height="95.7" rx="2" fill="#8C5319"/>
  <text x="581" y="114" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="10.4" font-weight="800" fill="#FFFFFF">33.1%</text>
  <text x="581" y="130" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="9.0" font-weight="700" fill="#FDE68A">196 seats</text>

  <polyline points="143,146 289,118 435,66 581,70" fill="none" stroke="#1E4D6B" stroke-width="3.0" stroke-linejoin="round"/>
  <circle cx="143" cy="146" r="4.5" fill="#FFFFFF" stroke="#1E4D6B" stroke-width="2.4"/>
  <text x="143" y="134" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="9.8" font-weight="800" fill="#1E4D6B">1.3m</text>
  <circle cx="289" cy="118" r="4.8" fill="#FFFFFF" stroke="#1E4D6B" stroke-width="2.4"/>
  <text x="289" y="105" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="9.8" font-weight="800" fill="#1E4D6B">3.0m</text>
  <circle cx="435" cy="66" r="4.8" fill="#FFFFFF" stroke="#1E4D6B" stroke-width="2.4"/>
  <text x="435" y="52" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="9.8" font-weight="800" fill="#1E4D6B">5.4–6.0m peak</text>
  <circle cx="581" cy="70" r="4.8" fill="#FFFFFF" stroke="#1E4D6B" stroke-width="2.4"/>
  <text x="581" y="56" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="9.8" font-weight="800" fill="#1E4D6B">~5.4m</text>

  <g font-family="Inter,Arial,sans-serif" font-size="10.2" font-weight="800" fill="#14233C" text-anchor="middle">
    <text x="143" y="198">May 1928</text>
    <text x="289" y="198">September 1930</text>
    <text x="435" y="198">July 1932</text>
    <text x="581" y="198">November 1932</text>
  </g>
  <text x="360" y="217" text-anchor="middle" font-family="Lora,serif" font-style="italic" font-size="9.7" fill="#475569">Note: Nazi votes fell by 2 million between July and November 1932 — Papen’s backstairs deal rescued Hitler’s bid for power.</text>
</svg>`;

const DICTATORSHIP_CHAIN_SVG = `<svg viewBox="0 0 760 148" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Consolidation of Nazi dictatorship from January 1933 to August 1934" style="width:100%;height:auto;display:block;">
  <defs>
    <marker id="dArrP" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
      <path d="M0,1 L9,5 L0,9 z" fill="#5B2349"/>
    </marker>
  </defs>
  <g font-family="Inter,Arial,sans-serif">
    <rect x="0" y="3" width="141" height="142" rx="6" fill="#FAF0F6" stroke="#DEC0D3" stroke-width="1.2"/>
    <rect x="0" y="3" width="141" height="28" rx="5" fill="#5B2349"/>
    <text x="70.5" y="21" text-anchor="middle" font-size="10.6" font-weight="800" fill="#FFFFFF">27–28 FEB 1933</text>
    <text x="70.5" y="54" text-anchor="middle" font-size="12.6" font-weight="800" fill="#14233C">Reichstag Fire</text>
    <text x="70.5" y="75" text-anchor="middle" font-size="10.6" fill="#334155">Emergency Decree</text>
    <text x="70.5" y="90.5" text-anchor="middle" font-size="10.6" fill="#334155">ended civil rights;</text>
    <text x="70.5" y="106" text-anchor="middle" font-size="10.6" fill="#334155">4,000 KPD jailed.</text>
    <text x="70.5" y="131" text-anchor="middle" font-size="9.5" font-weight="800" fill="#5B2349">LEGAL REPRESSION</text>
    <line x1="142" y1="74" x2="153" y2="74" stroke="#5B2349" stroke-width="2.2" marker-end="url(#dArrP)"/>

    <rect x="155" y="3" width="141" height="142" rx="6" fill="#FAF0F6" stroke="#DEC0D3" stroke-width="1.2"/>
    <rect x="155" y="3" width="141" height="28" rx="5" fill="#5B2349"/>
    <text x="225.5" y="21" text-anchor="middle" font-size="10.6" font-weight="800" fill="#FFFFFF">23 MAR 1933</text>
    <text x="225.5" y="54" text-anchor="middle" font-size="12.6" font-weight="800" fill="#14233C">Enabling Act</text>
    <text x="225.5" y="75" text-anchor="middle" font-size="10.6" fill="#334155">Passed 444–94 in</text>
    <text x="225.5" y="90.5" text-anchor="middle" font-size="10.6" fill="#334155">Kroll Opera; Hitler</text>
    <text x="225.5" y="106" text-anchor="middle" font-size="10.6" fill="#334155">made laws alone.</text>
    <text x="225.5" y="131" text-anchor="middle" font-size="9.5" font-weight="800" fill="#5B2349">DEMOCRACY ENDED</text>
    <line x1="297" y1="74" x2="308" y2="74" stroke="#5B2349" stroke-width="2.2" marker-end="url(#dArrP)"/>

    <rect x="310" y="3" width="141" height="142" rx="6" fill="#FDF5EC" stroke="#E8C69F" stroke-width="1.2"/>
    <rect x="310" y="3" width="141" height="28" rx="5" fill="#8C5319"/>
    <text x="380.5" y="21" text-anchor="middle" font-size="10.6" font-weight="800" fill="#FFFFFF">MAY–JUL 1933</text>
    <text x="380.5" y="54" text-anchor="middle" font-size="12.6" font-weight="800" fill="#14233C">One-Party State</text>
    <text x="380.5" y="75" text-anchor="middle" font-size="10.6" fill="#334155">Unions banned;</text>
    <text x="380.5" y="90.5" text-anchor="middle" font-size="10.6" fill="#334155">all rival parties</text>
    <text x="380.5" y="106" text-anchor="middle" font-size="10.6" fill="#334155">outlawed (14 Jul).</text>
    <text x="380.5" y="131" text-anchor="middle" font-size="9.5" font-weight="800" fill="#8C5319">GLEICHSCHALTUNG</text>
    <line x1="452" y1="74" x2="463" y2="74" stroke="#5B2349" stroke-width="2.2" marker-end="url(#dArrP)"/>

    <rect x="465" y="3" width="141" height="142" rx="6" fill="#EEF5F9" stroke="#B3D1E2" stroke-width="1.2"/>
    <rect x="465" y="3" width="141" height="28" rx="5" fill="#1E4D6B"/>
    <text x="535.5" y="21" text-anchor="middle" font-size="10.6" font-weight="800" fill="#FFFFFF">30 JUN 1934</text>
    <text x="535.5" y="54" text-anchor="middle" font-size="12.6" font-weight="800" fill="#14233C">Long Knives</text>
    <text x="535.5" y="75" text-anchor="middle" font-size="10.6" fill="#334155">SS purged Röhm &amp;</text>
    <text x="535.5" y="90.5" text-anchor="middle" font-size="10.6" fill="#334155">SA rivals; won</text>
    <text x="535.5" y="106" text-anchor="middle" font-size="10.6" fill="#334155">Army loyalty.</text>
    <text x="535.5" y="131" text-anchor="middle" font-size="9.5" font-weight="800" fill="#1E4D6B">RIVALS REMOVED</text>
    <line x1="607" y1="74" x2="618" y2="74" stroke="#5B2349" stroke-width="2.2" marker-end="url(#dArrP)"/>

    <rect x="620" y="3" width="140" height="142" rx="6" fill="#F3F6F0" stroke="#14233C" stroke-width="1.3"/>
    <rect x="620" y="3" width="140" height="28" rx="5" fill="#14233C"/>
    <text x="690" y="21" text-anchor="middle" font-size="10.6" font-weight="800" fill="#FDE68A">2 AUG 1934</text>
    <text x="690" y="54" text-anchor="middle" font-size="12.6" font-weight="800" fill="#14233C">Führer &amp; Oath</text>
    <text x="690" y="75" text-anchor="middle" font-size="10.6" fill="#334155">Hindenburg died;</text>
    <text x="690" y="90.5" text-anchor="middle" font-size="10.6" fill="#334155">Army swore oath</text>
    <text x="690" y="106" text-anchor="middle" font-size="10.6" fill="#334155">to Hitler himself.</text>
    <text x="690" y="131" text-anchor="middle" font-size="9.5" font-weight="800" fill="#14233C">TOTAL POWER</text>
  </g>
</svg>`;

const Q3BC_BRIDGE_SVG = `<svg viewBox="0 0 720 124" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Visual bridge distinguishing Question 3b from Question 3c" style="width:100%;height:auto;display:block;">
  <defs>
    <marker id="brArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
      <path d="M0,1 L9,5 L0,9 z" fill="#C9932F"/>
    </marker>
  </defs>
  <rect x="0" y="0" width="720" height="124" rx="7" fill="#14233C"/>
  <rect x="0" y="0" width="5" height="124" rx="2" fill="#C9932F"/>
  <text x="18" y="22" font-family="Inter,Arial,sans-serif" font-size="9.8" font-weight="800" fill="#FDE68A" letter-spacing="0.06em">THE Q3(b) VS Q3(c) BRIDGE — NEVER MIX THESE TWO 4-MARK QUESTIONS</text>

  <rect x="16" y="32" width="320" height="80" rx="5" fill="#FFFFFF"/>
  <rect x="16" y="32" width="70" height="80" rx="5" fill="#1E4D6B"/>
  <text x="51" y="66" text-anchor="middle" font-family="Lora,serif" font-size="17" font-weight="700" fill="#FFFFFF">Q3(b)</text>
  <text x="51" y="83" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="8.6" font-weight="800" fill="#FDE68A">4M · 6m</text>
  <text x="97" y="51" font-family="Inter,Arial,sans-serif" font-size="10.0" font-weight="800" fill="#1E4D6B">WHAT DIFFERS? (Views Only)</text>
  <text x="97" y="68" font-family="Inter,Arial,sans-serif" font-size="9.4" fill="#1E293B">State the core clash between Int 1 and</text>
  <text x="97" y="82" font-family="Inter,Arial,sans-serif" font-size="9.4" fill="#1E293B">Int 2 + one short quote from each.</text>
  <text x="97" y="100" font-family="Inter,Arial,sans-serif" font-size="8.8" font-weight="800" fill="#991B1B">ZERO own knowledge · ZERO B &amp; C</text>

  <line x1="342" y1="72" x2="375" y2="72" stroke="#C9932F" stroke-width="2.8" marker-end="url(#brArr)"/>
  <text x="358.5" y="62" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="7.8" font-weight="800" fill="#FDE68A">NEXT</text>

  <rect x="382" y="32" width="322" height="80" rx="5" fill="#FFFFFF"/>
  <rect x="382" y="32" width="70" height="80" rx="5" fill="#5B2349"/>
  <text x="417" y="66" text-anchor="middle" font-family="Lora,serif" font-size="17" font-weight="700" fill="#FFFFFF">Q3(c)</text>
  <text x="417" y="83" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="8.6" font-weight="800" fill="#FDE68A">4M · 8m</text>
  <text x="463" y="51" font-family="Inter,Arial,sans-serif" font-size="10.0" font-weight="800" fill="#5B2349">WHY DO THEY DIFFER? (Weight)</text>
  <text x="463" y="68" font-family="Inter,Arial,sans-serif" font-size="9.4" fill="#1E293B">Pair Int 1 ↔ a clue in Source B or C,</text>
  <text x="463" y="82" font-family="Inter,Arial,sans-serif" font-size="9.4" fill="#1E293B">and Int 2 ↔ a clue in the other.</text>
  <text x="463" y="100" font-family="Inter,Arial,sans-serif" font-size="8.8" font-weight="800" fill="#991B1B">ZERO “bias / author / date” guesses</text>
</svg>`;

const Q3C_LINK_SVG = `<svg viewBox="0 0 720 140" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Evidence weighting links for Question 3c" style="width:100%;height:auto;display:block;">
  <defs>
    <marker id="lkArrP" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,1 L9,5 L0,9 z" fill="#5B2349"/>
    </marker>
    <marker id="lkArrG" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,1 L9,5 L0,9 z" fill="#3F4D36"/>
    </marker>
  </defs>
  <rect x="0" y="0" width="720" height="140" rx="7" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.2"/>
  <text x="16" y="21" font-family="Inter,Arial,sans-serif" font-size="9.4" font-weight="800" fill="#14233C" letter-spacing="0.06em">HOW TO LINK EACH INTERPRETATION TO ITS MATCHING SOURCE (4 / 4 MARKS)</text>

  <rect x="14" y="32" width="194" height="44" rx="5" fill="#FAF0F6" stroke="#5B2349" stroke-width="1.5"/>
  <text x="111" y="58" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="11.6" font-weight="800" fill="#5B2349">INT 1: Control &amp; Law</text>
  <line x1="212" y1="54" x2="278" y2="54" stroke="#5B2349" stroke-width="2.6" marker-end="url(#lkArrP)"/>
  <text x="245" y="45" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="9.8" font-weight="800" fill="#5B2349">WEIGHTED</text>
  <rect x="283" y="32" width="423" height="44" rx="5" fill="#FFFFFF" stroke="#DEC0D3" stroke-width="1.4"/>
  <text x="494" y="58" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="11.2" fill="#1E293B"><tspan font-weight="800" fill="#5B2349">Source C (1936 Law):</tspan> &ldquo;in the spirit of National Socialism&rdquo;</text>

  <rect x="14" y="86" width="194" height="44" rx="5" fill="#F3F6F0" stroke="#3F4D36" stroke-width="1.5"/>
  <text x="111" y="112" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="11.6" font-weight="800" fill="#3F4D36">INT 2: Appeal &amp; Camps</text>
  <line x1="212" y1="108" x2="278" y2="108" stroke="#3F4D36" stroke-width="2.6" marker-end="url(#lkArrG)"/>
  <text x="245" y="99" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="9.8" font-weight="800" fill="#3F4D36">WEIGHTED</text>
  <rect x="283" y="86" width="423" height="44" rx="5" fill="#FFFFFF" stroke="#C5D2BC" stroke-width="1.4"/>
  <text x="494" y="112" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="11.2" fill="#1E293B"><tspan font-weight="800" fill="#3F4D36">Source B (1937 Photo):</tspan> boys with rucksacks for spring camp</text>
</svg>`;

const ELECTION_FULL_CHART_SVG = `<svg viewBox="0 0 720 272" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Reichstag Election Seat Share 1924 to 1933" style="width:100%;height:auto;display:block;">
  <rect x="0" y="0" width="720" height="272" rx="7" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1"/>
  <rect x="0" y="0" width="4.5" height="272" rx="2" fill="#1E4D6B"/>
  <text x="18" y="23" font-family="Inter,Arial,sans-serif" font-size="10.8" font-weight="800" fill="#14233C" letter-spacing="0.03em">WEIMAR REICHSTAG VOTES: MODERATE VS EXTREMIST PARTIES, 1924–1932</text>

  <g font-family="Inter,Arial,sans-serif" font-size="9.6" font-weight="700" fill="#334155">
    <rect x="18" y="34" width="12" height="10" rx="1.5" fill="#5B2349"/><text x="34" y="43">Nazi (NSDAP)</text>
    <rect x="138" y="34" width="12" height="10" rx="1.5" fill="#8C5319"/><text x="154" y="43">Communists (KPD)</text>
    <rect x="282" y="34" width="12" height="10" rx="1.5" fill="#1E4D6B"/><text x="298" y="43">Social Democrats (SPD)</text>
    <rect x="462" y="34" width="12" height="10" rx="1.5" fill="#64748B"/><text x="478" y="43">Centre Party (Zentrum)</text>
  </g>

  <g stroke="#E2E8F0" stroke-width="0.9" stroke-dasharray="3,3">
    <line x1="56" y1="185" x2="700" y2="185"/>
    <line x1="56" y1="151" x2="700" y2="151"/>
    <line x1="56" y1="118" x2="700" y2="118"/>
    <line x1="56" y1="85" x2="700" y2="85"/>
  </g>
  <line x1="56" y1="218" x2="700" y2="218" stroke="#94A3B8" stroke-width="1.3"/>
  <g font-family="Inter,Arial,sans-serif" font-size="9.8" font-weight="700" fill="#475569" text-anchor="end">
    <text x="48" y="221">0%</text><text x="48" y="188">10%</text><text x="48" y="154">20%</text><text x="48" y="121">30%</text><text x="48" y="88">40%</text>
  </g>

  <rect x="78" y="196.3" width="20" height="21.7" fill="#5B2349"/>
  <rect x="100" y="176.0" width="20" height="42.0" fill="#8C5319"/>
  <rect x="122" y="149.7" width="20" height="68.3" fill="#1E4D6B"/>
  <rect x="144" y="173.3" width="20" height="44.7" fill="#64748B"/>
  <text x="88" y="191" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="9.0" font-weight="800" fill="#5B2349">6.5</text>
  <text x="132" y="144" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="9.0" font-weight="800" fill="#1E4D6B">20.5</text>

  <rect x="206" y="209.3" width="20" height="8.7" fill="#5B2349"/>
  <rect x="228" y="182.7" width="20" height="35.3" fill="#8C5319"/>
  <rect x="250" y="118.7" width="20" height="99.3" fill="#1E4D6B"/>
  <rect x="272" y="177.7" width="20" height="40.3" fill="#64748B"/>
  <text x="216" y="203" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="9.0" font-weight="800" fill="#5B2349">2.6</text>
  <text x="260" y="113" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="9.0" font-weight="800" fill="#1E4D6B">29.8</text>

  <rect x="334" y="157.0" width="20" height="61.0" fill="#5B2349"/>
  <rect x="356" y="174.3" width="20" height="43.7" fill="#8C5319"/>
  <rect x="378" y="136.3" width="20" height="81.7" fill="#1E4D6B"/>
  <rect x="400" y="178.7" width="20" height="39.3" fill="#64748B"/>
  <text x="344" y="151" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="9.0" font-weight="800" fill="#5B2349">18.3</text>
  <text x="388" y="131" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="9.0" font-weight="800" fill="#1E4D6B">24.5</text>

  <rect x="462" y="93.7" width="20" height="124.3" fill="#5B2349"/>
  <rect x="484" y="170.3" width="20" height="47.7" fill="#8C5319"/>
  <rect x="506" y="146.0" width="20" height="72.0" fill="#1E4D6B"/>
  <rect x="528" y="176.3" width="20" height="41.7" fill="#64748B"/>
  <text x="472" y="88" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="9.2" font-weight="800" fill="#5B2349">37.3</text>
  <text x="516" y="140" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="9.0" font-weight="800" fill="#1E4D6B">21.6</text>

  <rect x="590" y="107.7" width="20" height="110.3" fill="#5B2349"/>
  <rect x="612" y="161.7" width="20" height="56.3" fill="#8C5319"/>
  <rect x="634" y="150.0" width="20" height="68.0" fill="#1E4D6B"/>
  <rect x="656" y="178.3" width="20" height="39.7" fill="#64748B"/>
  <text x="600" y="102" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="9.2" font-weight="800" fill="#5B2349">33.1</text>
  <text x="622" y="156" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="8.6" font-weight="800" fill="#8C5319">16.9</text>
  <text x="644" y="144" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="9.0" font-weight="800" fill="#1E4D6B">20.4</text>

  <g font-family="Inter,Arial,sans-serif" font-size="9.8" font-weight="800" fill="#14233C" text-anchor="middle">
    <text x="121" y="237">May 1924</text>
    <text x="249" y="237">May 1928</text>
    <text x="377" y="237">Sep 1930</text>
    <text x="505" y="237">Jul 1932</text>
    <text x="633" y="237">Nov 1932</text>
  </g>
  <text x="360" y="258" text-anchor="middle" font-family="Lora,serif" font-style="italic" font-size="9.5" fill="#475569">Valid Reichstag vote share (%). The SPD–KPD split blocked any united left majority.</text>
</svg>`;

// =========================================================================
// CUSTOM PAGE HELPERS (Theme C · Seam-Free Masthead · Sober Tone)
// =========================================================================
const wngCfEdge = (hex) => `<div class="c-edge-strip" aria-hidden="true" style="background:${hex};"></div>`;

function wngCfHead(k, kicker, title, hook, pillNum, pillSub, qrHtml = '') {
  return `
  <header class="vh" style="--c:${k.main};">
    <div class="vh-main">
      <div class="vh-kt">${kicker}</div>
      <h1>${title}</h1>
      <div class="vh-q">${hook}</div>
    </div>
    <div class="vh-hub">
      <div class="vh-num-pill"><b>${pillNum}</b><span>${pillSub}</span></div>
      ${qrHtml}
    </div>
  </header>`;
}

const wngCfFoot = (pgNo, leftTxt, accentHex, totalPages = 96) => `
    <footer class="run-foot" style="margin-top:auto;">
      <span>${leftTxt}</span>
      <span style="color:${accentHex};font-weight:700;">HistoryStep &middot; historystep.co.uk</span>
      <span class="rf-pg">Page ${pgNo} of ${totalPages}</span>
    </footer>`;

// =========================================================================
// CUSTOM BESPOKE VISUAL FOCUS + REFERENCE + POST-ORG RENDERER
// =========================================================================
async function renderWeimarCustomPage(slot, pgNo, h) {
  const { esc, loadImageUri, makeSourceQrHtml, makeLessonQrHtml, P } = h;
  const sideCls = pgNo % 2 === 1 ? 'recto' : 'verso';

  if (slot.key === 'weimar_constitution_crisis') {
    const k = P.kt[1];
    const lessonQrHtml = await makeLessonQrHtml('lesson_1_1', { idSuffix: 'wng-vf1-11' });
    const kImg = 'images/kapp_putsch_freikorps.jpg';
    const { uri: u2 } = await loadImageUri(kImg, { maxWidth: 960, maxHeight: 620, pageNo: pgNo, role: 'Visual Focus 1: Kapp Putsch Freikorps (1920)' });
    const q2 = await makeSourceQrHtml(kImg, { topicId: 'lesson_1_2', idSuffix: 'vf1-kapp', label: 'AUDIO', compact: true });
    return `
    <section class="page ${sideCls} cf-page" data-page="${pgNo}" data-kind="custom-focus" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
      ${wngCfHead(k, 'VISUAL FOCUS 1 · KEY TOPIC 1 · 1918–1923', 'Weimar Constitution &amp; Early Crisis Ladder', 'How structural flaws in August 1919 left the Republic exposed to crises from Left and Right.', 'VF 1', '1918–1923', lessonQrHtml)}
      <div class="c-body-wrap">
        ${wngCfEdge(k.main)}
        <div class="c-inner wng-cf-inner" style="gap:11px;">
          <div class="wng-duo-photos">
            <div class="wng-doc-card" style="--c:${k.main};--w:${k.wash};">
              <div class="wng-dc-tag">WRITTEN SOURCE &middot; WEIMAR CONSTITUTION (11 AUG 1919)</div>
              <p class="wng-dc-q">&ldquo;<b>Article 22:</b> The delegates are elected by universal, equal, direct, and secret ballot by men and women over twenty years of age, according to the principles of <b>proportional representation</b>.&rdquo;</p>
              <p class="wng-dc-q">&ldquo;<b>Article 48:</b> If public safety and order are seriously disturbed, the Reich President may take the measures necessary to restore them, if need be with armed force, and temporarily suspend fundamental rights.&rdquo;</p>
              <div class="wng-dc-foot">Translated key clauses — democratic voting paired with an emergency loophole.</div>
            </div>
            <figure class="wng-c-fig">
              <div class="wng-fig-slot" style="--c:#8C5319;"><img src="${u2}" alt="Armed Freikorps troops occupying Berlin during the March 1920 Kapp Putsch"></div>
              <figcaption${q2 ? ' class="has-qr"' : ''}><div><b>Kapp Putsch (March 1920):</b> 5,000 Freikorps seized Berlin; army refused to fire, forcing workers to halt them by strike.</div>${q2}</figcaption>
            </figure>
          </div>

          <div class="wng-const-svg-wrap">${WEIMAR_CONSTITUTION_SVG}</div>

          <table class="wng-tbl">
            <thead><tr><th style="width:14%;">Date</th><th style="width:24%;">Challenge / Event</th><th style="width:28%;">Who Led It &amp; Aim</th><th>How Survived &amp; Political Cost</th></tr></thead>
            <tbody>
              <tr><td><b>Jan 1919</b></td><td>Spartacist Uprising</td><td><b>Luxemburg &amp; Liebknecht</b> (KPD) — Soviet-style state.</td><td>Crushed by <b>Freikorps</b>; killed leaders &amp; permanently split SPD from KPD.</td></tr>
              <tr><td><b>Jun 1919</b></td><td>Treaty of Versailles</td><td>Allied <i>Diktat</i>: £6.6bn, 100k army, 13% land, war guilt.</td><td>Signed to avoid invasion; fuelled the <b>&ldquo;stab in the back&rdquo;</b> myth.</td></tr>
              <tr><td><b>Mar 1920</b></td><td>Kapp Putsch</td><td><b>Wolfgang Kapp</b> &amp; Freikorps — restore Kaiser-era right.</td><td>Berlin <b>general strike</b> cut power/water; army stayed silent.</td></tr>
              <tr><td><b>Jan–Nov 1923</b></td><td>Ruhr &amp; Hyperinflation</td><td>French/Belgian occupation over missed reparations.</td><td>Passive resistance + money printing ruined savings; <b>4.2tn marks = $1</b>.</td></tr>
            </tbody>
          </table>

          <div class="wng-duo-grid2">
            <div class="wng-c-blk" style="--c:#1E4D6B;--bg:#EEF5F9;">
              <h3>Why Weimar Survived 1919–23</h3>
              <ul>
                <li><b>Ebert–Groener Pact (Nov 1918):</b> Army backed the Republic against the Spartacists.</li>
                <li><b>Workers&rsquo; general strike (Mar 1920):</b> Cut power and water to defeat the Kapp Putsch.</li>
                <li><b>Stresemann (Sep–Nov 1923):</b> Called off Ruhr resistance and launched the Rentenmark to halt hyperinflation.</li>
              </ul>
            </div>
            <div class="wng-c-blk" style="--c:#5B2349;--bg:#FAF0F6;">
              <h3>Why Flaws Returned in 1930–33</h3>
              <ul>
                <li><b>Proportional Representation:</b> Kept coalitions too divided to agree cuts in the Depression.</li>
                <li><b>Article 48:</b> Let Br&uuml;ning, Papen, and Schleicher bypass the Reichstag routinely.</li>
                <li><b>Lenient courts:</b> Right-wing rebels kept credibility — ready to challenge democracy again.</li>
              </ul>
            </div>
          </div>

          <div class="wng-navy-callout">
            <div class="wng-nc-k">&#9733; PAPER 3 Q2(a) LINK &middot; CONNECT RULES TO REAL CRISES</div>
            <div class="wng-nc-b">Strongest answers link <b>proportional representation</b> directly to nine fragile coalitions in 1919–23, <b>Article 48</b> to bypassing parliament (136 times under Ebert), and <b>old elites</b> to lenient right-wing court verdicts (e.g., Hitler&rsquo;s 1924 treason trial). See the Q2(a) worked model on <b>p.&nbsp;84</b>.</div>
          </div>
          ${wngCfFoot(pgNo, 'Visual Focus 1 &middot; &larr; Notes: KT 1.1–1.2 (pp. 6–9)', k.main)}
        </div>
      </div>
    </section>`;
  }

  if (slot.key === 'depression_collapse_1928_33') {
    const k = P.kt[2];
    const lessonQrHtml = await makeLessonQrHtml('lesson_2_3', { idSuffix: 'wng-vf2-23' });
    const cImg = 'images/papen_hitler_cartoon.jpg';
    const { uri: u1 } = await loadImageUri(cImg, { maxWidth: 820, maxHeight: 720, pageNo: pgNo, role: 'Visual Focus 2: Punch Temporary Triangle Cartoon (1933)' });
    const q1 = await makeSourceQrHtml(cImg, { topicId: 'lesson_2_4', idSuffix: 'vf2-punch', label: 'AUDIO', compact: true });
    return `
    <section class="page ${sideCls} cf-page" data-page="${pgNo}" data-kind="custom-focus" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
      ${wngCfHead(k, 'VISUAL FOCUS 2 · KEY TOPIC 2 · 1928–1933', 'Depression, Election Shifts &amp; January 1933', 'How mass unemployment opened the door — and why elite plotting finished the job.', 'VF 2', '1928–1933', lessonQrHtml)}
      <div class="c-body-wrap">
        ${wngCfEdge(k.main)}
        <div class="c-inner wng-cf-inner" style="gap:10px;">
          ${DEPRESSION_ELECTIONS_SVG}

          <div class="wng-vf2-grid">
            <div style="display:flex;flex-direction:column;gap:8px;">
              <div class="wng-sec-lbl" style="color:${k.main};">Why the Backstairs Deal Happened (Mar 1932 – Jan 1933)</div>
              <table class="wng-tbl">
                <thead><tr><th style="width:20%;">Date</th><th>Key Turn &amp; Impact on Hitler&rsquo;s Bid</th></tr></thead>
                <tbody>
                  <tr><td><b>Mar–Apr 1932</b></td><td>Hindenburg beat Hitler for President (<b>53% vs 37%</b>), yet proved Hitler had mass appeal.</td></tr>
                  <tr><td><b>May 1932</b></td><td>Br&uuml;ning resigned after Article 48 decrees failed. <b>Franz von Papen</b> formed &ldquo;Cabinet of Barons&rdquo;.</td></tr>
                  <tr><td><b>Jul 1932</b></td><td>NSDAP hit <b>37.3% (230 seats)</b> — largest party — yet Hindenburg still refused Hitler as Chancellor.</td></tr>
                  <tr><td><b>Nov 1932</b></td><td>Nazi vote <b>fell to 33.1% (196 seats)</b>; party broke &amp; tired. KPD climbed to <b>100 seats</b>.</td></tr>
                  <tr><td><b>Dec 1932</b></td><td><b>Kurt von Schleicher</b> replaced Papen, failed to build a majority, and requested dictatorial powers.</td></tr>
                  <tr><td><b>4 &amp; 30 Jan 33</b></td><td>Papen struck a secret deal with Hitler, promising Hindenburg <b>only 3 Nazis in 11 cabinet posts</b>.</td></tr>
                </tbody>
              </table>
              <div class="wng-c-blk" style="--c:#1E4D6B;--bg:#EEF5F9;">
                <h3>Who Voted Nazi in 1930–32?</h3>
                <ul>
                  <li><b>Middle classes &amp; savers:</b> Feared KPD seizing property &amp; hated Weimar inflation memories.</li>
                  <li><b>Farmers &amp; rural towns:</b> Hit early by falling grain prices; promised debt relief &amp; stability.</li>
                  <li><b>Unemployed &amp; young voters:</b> Attracted to <i>&ldquo;Work and Bread&rdquo;</i>, SA discipline &amp; modern air campaigns.</li>
                </ul>
              </div>
            </div>
            <figure class="wng-c-fig" style="justify-content:center;">
              <div class="wng-fig-slot-tall" style="--c:${k.main};"><img src="${u1}" alt="Punch cartoon The Temporary Triangle, 8 February 1933, showing Hindenburg and Papen lifting Hitler"></div>
              <figcaption${q1 ? ' class="has-qr"' : ''}><div><b>&ldquo;The Temporary Triangle&rdquo; (<i>Punch</i>, 8 Feb 1933):</b> Hindenburg &amp; Papen carry Hitler while saying <i>&ldquo;Confound him!&rdquo;</i> — capturing their fatal miscalculation.</div>${q1}</figcaption>
            </figure>
          </div>

          <div class="wng-stat-strip4" style="grid-template-columns:repeat(3,1fr);">
            <div><b style="color:#1E4D6B;">1.3m &rarr; 6.0m</b><span>Registered jobless (1928 to Jan 1932)</span></div>
            <div><b style="color:#5B2349;">12 &rarr; 230 &rarr; 196</b><span>Nazi seats (May 28, Jul 32, Nov 32)</span></div>
            <div><b style="color:#8C5319;">3 of 11 Posts</b><span>Nazis inside Jan 1933 cabinet</span></div>
          </div>

          <div class="wng-navy-callout">
            <div class="wng-nc-k">&#9733; EXAM INTERPRETATION POINT &middot; POPULAR VOTE VS ELITE ERROR</div>
            <div class="wng-nc-b">Hitler <b>never won an outright Reichstag majority</b> in free elections (peak <b>37.3%</b> in July 1932) and actually lost two million votes in November 1932. The Depression created the crisis; <b>Papen, Schleicher, and Hindenburg</b> unlocked the Chancellorship.</div>
          </div>
          ${wngCfFoot(pgNo, 'Visual Focus 2 &middot; &larr; Notes: KT 2.3–2.4 (pp. 15–16)', k.main)}
        </div>
      </div>
    </section>`;
  }

  if (slot.key === 'dictatorship_terror_churches') {
    const k = P.kt[3];
    const lessonQrHtml = await makeLessonQrHtml('lesson_3_3', { idSuffix: 'wng-vf3-33' });
    const mImg = 'images/weimar_nazi_germany/kt3/wng_l10_b4_hitler_ludwig_mueller_1934.jpg';
    const { uri: u1 } = await loadImageUri(mImg, { maxWidth: 960, maxHeight: 620, pageNo: pgNo, role: 'Visual Focus 3: Hitler and Reich Bishop Ludwig Müller (1934)' });
    const q1 = await makeSourceQrHtml(mImg, { topicId: 'lesson_3_2', idSuffix: 'vf3-mueller', label: 'AUDIO', compact: true });
    return `
    <section class="page ${sideCls} cf-page" data-page="${pgNo}" data-kind="custom-focus" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
      ${wngCfHead(k, 'VISUAL FOCUS 3 · KEY TOPIC 3 · ISSUE 6 ERRATUM (JUNE 2026+)', 'Dictatorship, Terror vs Persuasion &amp; Churches', 'How legal decrees, SS terror, Goebbels&rsquo;s media, and Church pressure operated together.', 'VF 3', '1933–1939', lessonQrHtml)}
      <div class="c-body-wrap">
        ${wngCfEdge(k.main)}
        <div class="c-inner wng-cf-inner" style="gap:15px;">
          ${DICTATORSHIP_CHAIN_SVG}

          <div class="wng-duo-photos">
            <figure class="wng-c-fig">
              <div class="wng-fig-slot" style="--c:${k.main};"><img src="${u1}" alt="Adolf Hitler shaking hands with Reich Bishop Ludwig Müller in Nuremberg, September 1934"></div>
              <figcaption${q1 ? ' class="has-qr"' : ''}><div><b>Hitler &amp; Reich Bishop Ludwig M&uuml;ller (Sep 1934):</b> Nazi attempt to unify Protestant churches under state leadership &amp; display the swastika.</div>${q1}</figcaption>
            </figure>
            <div class="wng-doc-card" style="--c:#3F4D36;--w:#F3F6F0;justify-content:flex-start;padding-top:11px;gap:9px;">
              <div class="wng-dc-tag">WRITTEN SOURCE &middot; BARMEN DECLARATION (MAY 1934)</div>
              <p class="wng-dc-q">&ldquo;We reject the false doctrine that the Church should acknowledge other events and powers, figures and truths as God&rsquo;s revelation alongside the Word of God.&rdquo;</p>
              <p class="wng-dc-q">&ldquo;We reject the false doctrine that the State should become the single and totalitarian order of human life.&rdquo;</p>
              <div class="wng-dc-foot">Founding declaration of the independent Confessing Church (Pastor Martin Niem&ouml;ller &amp; Dietrich Bonhoeffer).</div>
            </div>
          </div>

          <table class="wng-tbl wng-tbl-airy">
            <thead><tr><th style="width:18%;">Institution</th><th style="width:30%;">Nazi Policy &amp; Aim</th><th style="width:27%;">Opposition / Limit</th><th>Overall Control Result</th></tr></thead>
            <tbody>
              <tr><td><b>Catholic Church</b><br><span style="font-size:8.1px;font-weight:700;color:#5B2349;">(KT 3.3 Erratum)</span></td><td><b>July 1933 Concordat:</b> promised freedom of worship if clergy stayed out of politics.</td><td><b>1937:</b> Pope Pius XI issued <i>With Burning Anxiety</i> condemning Nazi racism.</td><td>Youth groups &amp; schools closed; priests intimidated, yet mass faith endured.</td></tr>
              <tr><td><b>Protestant Churches</b><br><span style="font-size:8.1px;font-weight:700;color:#5B2349;">(KT 3.3 Erratum)</span></td><td><b>Reich Church (1933):</b> led by Ludwig M&uuml;ller; promoted &ldquo;German Christians&rdquo; &amp; barred Jewish converts.</td><td><b>Confessing Church (1934):</b> ~6,000 pastors joined Niem&ouml;ller; 800 arrested by 1937.</td><td>Church independence weakened, though Niem&ouml;ller&rsquo;s stand inspired dissent.</td></tr>
              <tr><td><b>Terror vs Persuasion</b></td><td><b>SS (240k), Gestapo (~30k–32k), Camps</b> + <b>Goebbels</b> (radio, film, rallies, 1936 Olympics).</td><td>Edelweiss Pirates mocked patrols; Swing Youth favoured banned jazz; quiet grumbling.</td><td><b>Terror set the limits</b>; propaganda built everyday consent inside them.</td></tr>
            </tbody>
          </table>

          <div class="wng-duo-grid2">
            <div class="wng-c-blk" style="--c:#5B2349;--bg:#FAF0F6;">
              <h3>Why Terror Worked With Small Numbers</h3>
              <ul>
                <li><b>Informer culture:</b> Ordinary neighbours and block wardens reported critics to the Gestapo.</li>
                <li><b>&ldquo;Protective custody&rdquo;:</b> Arrests without trial, warrant, or jury created permanent fear.</li>
                <li><b>People&rsquo;s Court (1934):</b> Treason verdicts passed by Nazi judges with zero right of appeal.</li>
              </ul>
            </div>
            <div class="wng-c-blk" style="--c:#3F4D36;--bg:#F3F6F0;">
              <h3>Why Resistance Stayed Limited (1933–39)</h3>
              <ul>
                <li><b>Divided groups:</b> Banned SPD, KPD, Churches, and rebel youths never united into one front.</li>
                <li><b>Early popularity:</b> Falling jobless figures and regained pride kept most citizens quiet.</li>
                <li><b>Personal cost:</b> Open protest risked loss of livelihood, beating, or camp internment.</li>
              </ul>
            </div>
          </div>

          <div class="wng-navy-callout">
            <div class="wng-nc-k">&#9733; JUNE 2026 SPECIFICATION ERRATUM (ISSUE 6)</div>
            <div class="wng-nc-b">From June 2026, the revised specification places <b>&ldquo;Nazi attempts to control the Catholic and Protestant Churches: the Concordat and the Reich Church&rdquo;</b> inside <b>Key Topic 3.3</b> (Controlling and Influencing Attitudes). Always connect Church policies to Goebbels&rsquo;s wider control of minds.</div>
          </div>
          ${wngCfFoot(pgNo, 'Visual Focus 3 &middot; &larr; Notes: KT 3.1–3.4 (pp. 18–22)', k.main)}
        </div>
      </div>
    </section>`;
  }

  if (slot.key === 'daily_life_persecution_1933_39') {
    const k = P.kt[4];
    const lessonQrHtml = await makeLessonQrHtml('lesson_4_4', { idSuffix: 'wng-vf4-44' });
    const bImg = 'images/weimar_nazi_germany/kt4/wng_kt4_l14_s2_bdm_sportfest_1937.jpg';
    const { uri: u1 } = await loadImageUri(bImg, { maxWidth: 960, maxHeight: 620, pageNo: pgNo, role: 'Visual Focus 4: BDM Sports Rally (1937)' });
    const q1 = await makeSourceQrHtml(bImg, { topicId: 'lesson_4_2', idSuffix: 'vf4-bdm', label: 'AUDIO', compact: true });
    return `
    <section class="page ${sideCls} cf-page" data-page="${pgNo}" data-kind="custom-focus" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
      ${wngCfHead(k, 'VISUAL FOCUS 4 · KEY TOPIC 4 · 1933–1939', 'Daily Life &amp; Escalation of Persecution', 'Compare official Nazi aims against lived reality — ending strictly at September 1939.', 'VF 4', '1933–1939', lessonQrHtml)}
      <div class="c-body-wrap">
        ${wngCfEdge(k.main)}
        <div class="c-inner wng-cf-inner" style="gap:10px;">
          <div class="wng-duo-photos">
            <figure class="wng-c-fig">
              <div class="wng-fig-slot" style="--c:${k.main};"><img src="${u1}" alt="BDM girls and Hitler Youth boys at a synchronised sports rally in Tübingen, July 1937"></div>
              <figcaption${q1 ? ' class="has-qr"' : ''}><div><b>BDM Sports Rally (4 Jul 1937):</b> Uniformed drills, teamwork &amp; state salutes trained girls for future motherhood and obedience.</div>${q1}</figcaption>
            </figure>
            <div class="wng-doc-card" style="--c:#5B2349;--w:#FAF0F6;">
              <div class="wng-dc-tag">WRITTEN SOURCE &middot; NUREMBERG RACE LAWS (15 SEP 1935)</div>
              <p class="wng-dc-q">&ldquo;<b>Reich Citizenship Law:</b> Only a citizen of German or related blood may be a citizen of the Reich. Only a Reich citizen holds full political rights.&rdquo;</p>
              <p class="wng-dc-q">&ldquo;<b>Blood Protection Law:</b> Marriages between Jews and citizens of German or related blood are forbidden.&rdquo;</p>
              <div class="wng-dc-foot">Enacted in the <i>Reichsgesetzblatt</i> — legalised racial exclusion three years before <i>Kristallnacht</i>.</div>
            </div>
          </div>

          <table class="wng-tbl">
            <thead><tr><th style="width:17%;">Group (1933–39)</th><th style="width:30%;">Official Nazi Aim / Policy</th><th style="width:28%;">Reality / Impact on Lives</th><th>Key Fact / Limit</th></tr></thead>
            <tbody>
              <tr><td><b>Women</b></td><td><i>Kinder, K&uuml;che, Kirche</i>; Marriage Loans (1933), Mother&rsquo;s Cross (1938).</td><td>Female doctors/teachers sacked early; <b>rearmament pulled women back</b> into factories.</td><td>Employed women rose <b>11.6m (1933) → 14.6m (1939)</b>.</td></tr>
              <tr><td><b>Young People</b></td><td>Hitler Youth, BDM, Nazi Teachers&rsquo; League (97%), rewritten syllabus.</td><td>Hiking &amp; camps appealed early; endless drill bored older teenagers by late 1930s.</td><td><b>Dec 1936</b> &amp; <b>Mar 1939</b> compulsory laws (~8m).</td></tr>
              <tr><td><b>Workers</b></td><td>RAD (1935), autobahns, rearmament, DAF, Strength Through Joy (KdF).</td><td>Official unemployment fell <b>6m → &lt;300k</b>; unions banned &amp; real wages stayed low.</td><td><b>Zero KdF cars</b> delivered by 1939; longer hours.</td></tr>
              <tr><td><b>Minorities</b></td><td>Slavs, Roma &amp; Sinti, gay men &amp; disabled people targeted as &ldquo;outsiders&rdquo;.</td><td>1933 Sterilisation Law (~320k–400k forced); camps, beatings &amp; social exclusion.</td><td><b>Strict 1933–39 window</b> (pre-war persecution).</td></tr>
            </tbody>
          </table>

          <div class="wng-esc-strip">
            <div class="wng-esc-hd">ESCALATION OF ANTI-JEWISH PERSECUTION (1933–1939) — FROM EXCLUSION TO STATE VIOLENCE</div>
            <div class="wng-esc-row">
              <div><b>1 &amp; 7 Apr 1933</b><span>Shop boycott &amp; civil service bans</span></div>
              <div><b>15 Sep 1935</b><span>Nuremberg Laws: citizenship lost</span></div>
              <div><b>1936–38</b><span>Doctor/lawyer bans &amp; &ldquo;J&rdquo; passports</span></div>
              <div><b>9–10 Nov 1938</b><span><i>Kristallnacht</i>: 91+ killed, 30k arrested</span></div>
              <div><b>Late 1938–39</b><span>1 billion RM fine &amp; forced emigration</span></div>
            </div>
          </div>

          <div class="wng-stat-strip4">
            <div><b style="color:#3F4D36;">11.6 &rarr; 14.6m</b><span>Women in work (1933 to 1939)</span></div>
            <div><b style="color:#1E4D6B;">~8.0m</b><span>Youth members after Mar 1939 law</span></div>
            <div><b style="color:#8C5319;">49 hours/week</b><span>Average worker week (1939; 0 KdF cars)</span></div>
            <div><b style="color:#5B2349;">~300,000</b><span>Jewish Germans who fled by 1939</span></div>
          </div>

          <div class="wng-c-blk" style="--c:#3F4D36;--bg:#F3F6F0;">
            <h3>Paper 3 Synoptic Takeaway — Ideology vs Reality (1933–1939)</h3>
            <ul>
              <li><b>Partial control:</b> Economic rearmament reversed Nazi policy on women; Edelweiss Pirates and Swing Youth resisted youth conformity.</li>
              <li><b>State escalation:</b> Where racial ideology faced less opposition, Nazi policy escalated sharply from 1933 boycotts to 1938 <i>Kristallnacht</i> arson and arrests.</li>
            </ul>
          </div>

          <div class="wng-navy-callout">
            <div class="wng-nc-k">&#9733; SOBER HISTORICAL WINDOW &middot; STOP AT SEPTEMBER 1939</div>
            <div class="wng-nc-b">Paper 3 examines <b>pre-war persecution (1933–39)</b> — legal exclusion, social isolation, forced emigration, and <i>Kristallnacht</i>. Do <b>not</b> jump ahead to wartime events (1939–45) in Paper 3 answers; keep every fact anchored precisely inside 1933–39.</div>
          </div>
          ${wngCfFoot(pgNo, 'Visual Focus 4 &middot; &larr; Notes: KT 4.1–4.4 (pp. 24–27)', k.main)}
        </div>
      </div>
    </section>`;
  }

  if (slot.key === 'german_terms_erratum') {
    const k = P.kt[3];
    const terms = [
      ['Dolchsto&szlig;legende', 'DOLKH-shtoss-leh-gen-deh', 'Stab-in-the-back myth claiming politicians betrayed an undefeated army in 1918.', 1],
      ['Diktat', 'DIK-taht', 'A harsh, forced treaty — nationalists’ label for the 1919 Treaty of Versailles.', 1],
      ['Freikorps', 'FRY-korps', 'Armed ex-soldier right-wing units used to crush the Spartacists (1919), then led the Kapp Putsch (1920).', 1],
      ['Rentenmark', 'REN-ten-mark', 'Stresemann’s temporary Nov 1923 currency backed by land, halting hyperinflation.', 1],
      ['NSDAP', 'en-ess-day-ah-pay', 'National Socialist German Workers’ Party (Nazi Party), led by Hitler from 1921.', 2],
      ['Putsch', 'POOTSH', 'An attempted violent overthrow of government (Kapp 1920; Munich Nov 1923).', 2],
      ['Mein Kampf', 'mine KAMPF', 'Hitler’s 1925 book setting out racial hatred, <i>Lebensraum</i> &amp; ending democracy.', 2],
      ['Gauleiter', 'GOW-ly-ter', 'Regional Nazi party leader supervising a local <i>Gau</i> (district) after 1926.', 2],
      ['Gleichschaltung', 'GLYKH-shahl-toong', '“Coordination” — forcing courts, states, press &amp; clubs under Nazi control (1933–34).', 3],
      ['Volksempf&auml;nger', 'FOLKS-emp-feng-er', 'Subsidised short-range “People’s Receiver” radio tuned to German transmitters.', 3],
      ['Reichsgesetzblatt', 'RYKHS-geh-zets-blaht', 'Official Reich Law Gazette publishing decrees (Feb 1933, Nuremberg 1935, HJ 1936).', 3],
      ['Volksgemeinschaft', 'FOLKS-geh-mine-shahft', 'Nazi racial “people’s community” excluding Jews &amp; <i>Untermenschen</i> (“subhumans”).', 4],
      ['Kraft durch Freude (KdF)', 'krahft doorkh FROY-deh', '“Strength Through Joy” — state leisure perks replacing banned trade unions.', 4],
      ['Kristallnacht', 'kris-TAHL-nakht', 'State-directed pogrom of 9–10 November 1938 smashing Jewish homes, shops &amp; synagogues.', 4],
    ];
    return `
    <section class="page ${sideCls} cf-page" data-page="${pgNo}" data-kind="custom-focus" style="--c:${P.navy};">
      ${wngCfHead({ main: P.navy }, 'REFERENCE DOSSIER · KEY GERMAN VOCABULARY &amp; ERRATUM', '14 Essential German Terms &amp; 2026+ Update', 'Accurate spelling and meaning of specialist terms protect +4 SPaG marks on Question 3(d).', 'REF', '1918–1939')}
      <div class="c-body-wrap">
        ${wngCfEdge(P.navy)}
        <div class="c-inner wng-cf-inner" style="gap:15px;">
          <table class="wng-tbl wng-terms-tbl">
            <thead><tr><th style="width:24%;">German Term</th><th style="width:22%;">Say It Aloud</th><th style="width:45%;">Exact Exam Meaning</th><th style="width:9%;">KT</th></tr></thead>
            <tbody>
              ${terms.map(([term, say, def, kt]) => `<tr><td><b style="color:${P.kt[kt].main};">${term}</b></td><td style="font-style:italic;color:#475569;">${say}</td><td>${def}</td><td style="font-weight:800;color:${P.kt[kt].main};text-align:center;">KT ${kt}</td></tr>`).join('')}
            </tbody>
          </table>

          <div class="wng-erratum-card">
            <div class="wng-err-k">JUNE 2026 SPECIFICATION ERRATUM (ISSUE 6) — READ CAREFULLY</div>
            <div class="wng-err-b">
              <p>From the <b>June 2026</b> exam series, the Issue 6 specification erratum (Pearson Edexcel) moved Church policy out of Key Topic 3.2 (Police State) and into <b>Key Topic 3.3 (Controlling and Influencing Attitudes)</b>. The revised bullet reads verbatim:</p>
              <p class="wng-err-q">&ldquo;Nazi attempts to control the Catholic and Protestant Churches: the Concordat and the Reich Church.&rdquo;</p>
              <p><b>Exam takeaway:</b> Be ready to discuss both the <b>Concordat (July 1933)</b> and the <b>Reich Church (1933)</b> alongside Goebbels’s propaganda and cultural controls — and keep <b>Pastor Martin Niem&ouml;ller</b> &amp; the Confessing Church ready for opposition questions (KT 3.4).</p>
            </div>
          </div>

          <div class="wng-c-blk" style="--c:#3F4D36;--bg:#F3F6F0;">
            <h3>Three Easy Spelling Checks Before Handing In Paper 3</h3>
            <ul>
              <li><b>Double letters:</b> <i>Strese<b>mann</b></i> (double n), <i>Goe<b>bb</b>els</i> (double b), <i>Hi<b>mm</b>ler</i> (double m), <i>Kri<b>st</b>a<b>ll</b>nacht</i> (double l).</li>
              <li><b>Key titles &amp; bodies:</b> <i>Reichstag</i>, <i>Chancellor</i>, <i>F&uuml;hrer</i>, <i>Gestapo</i>, <i>SS</i>, <i>SA</i>, <i>League of German Maidens (BDM)</i>.</li>
              <li><b>Capital letters:</b> Capitalise <i>Treaty of Versailles</i>, <i>Enabling Act</i>, <i>Nuremberg Laws</i>, <i>Weimar Republic</i>, and <i>Night of the Long Knives</i>.</li>
            </ul>
          </div>

          <div class="wng-stat-strip4">
            <div style="text-align:left;padding:9px 10px;border-top-color:#8C5319;"><b style="font-size:12px;color:#8C5319;">SA (Brownshirts)</b><span style="margin-top:3px;line-height:1.32;">Early street fighters led by Ernst R&ouml;hm. Purged on 30 June 1934 (2m+ members).</span></div>
            <div style="text-align:left;padding:9px 10px;border-top-color:#14233C;"><b style="font-size:12px;color:#14233C;">SS (Schutzstaffel)</b><span style="margin-top:3px;line-height:1.32;">Himmler&rsquo;s elite black-shirted police &amp; camp force (240,000 by 1939).</span></div>
            <div style="text-align:left;padding:9px 10px;border-top-color:#5B2349;"><b style="font-size:12px;color:#5B2349;">SD (Security Service)</b><span style="margin-top:3px;line-height:1.32;">Heydrich&rsquo;s intelligence agency monitoring citizens &amp; party loyalty.</span></div>
            <div style="text-align:left;padding:9px 10px;border-top-color:#1E4D6B;"><b style="font-size:12px;color:#1E4D6B;">Gestapo</b><span style="margin-top:3px;line-height:1.32;">Secret state police (~30k–32k agents) relying on public informers.</span></div>
          </div>
          ${wngCfFoot(pgNo, 'Reference Dossier &middot; Treaties p. 30 &middot; Who&rsquo;s Who pp. 32–33', P.navy)}
        </div>
      </div>
    </section>`;
  }

  if (slot.key === 'elections_data_1924_33') {
    const k = P.kt[2];
    return `
    <section class="page ${sideCls} cf-page" data-page="${pgNo}" data-kind="custom-focus" style="--c:${k.main};">
      ${wngCfHead(k, 'VISUAL DATA SHEET · WEIMAR POLITICS &amp; ECONOMY', 'Key Elections &amp; Economic Turning Points', 'Exact figures to anchor your Paper 3 essays across 1923–1939 with Grade 8–9 precision.', 'DATA', '1923–1939')}
      <div class="c-body-wrap">
        ${wngCfEdge(k.main)}
        <div class="c-inner wng-cf-inner wng-p92-inner" style="gap:18px;">
          <div class="wng-p92-chart">${ELECTION_FULL_CHART_SVG}</div>

          <table class="wng-tbl wng-tbl-airy">
            <thead><tr><th style="width:17%;">Election</th><th style="width:15%;">NSDAP Seats</th><th style="width:13%;">NSDAP %</th><th style="width:13%;">KPD Seats</th><th style="width:13%;">SPD Seats</th><th>What It Proved for Paper 3</th></tr></thead>
            <tbody>
              <tr><td><b>May 1924</b></td><td>32</td><td>6.5%</td><td>62</td><td>100</td><td>Brief protest bump after 1923 crisis; fell back to 14 seats in Dec 1924.</td></tr>
              <tr><td><b>May 1928</b></td><td>12</td><td>2.6%</td><td>54</td><td>153</td><td>Golden Years peak: Nazis a tiny fringe party despite Bamberg reforms.</td></tr>
              <tr><td><b>Sep 1930</b></td><td>107</td><td>18.3%</td><td>77</td><td>143</td><td>Wall Street Crash shock: Nazis leaped from 9th to 2nd largest party.</td></tr>
              <tr><td><b>Jul 1932</b></td><td><b>230</b></td><td><b>37.3%</b></td><td>89</td><td>133</td><td>Peak free-vote share — largest party, yet still short of 50% majority.</td></tr>
              <tr><td><b>Nov 1932</b></td><td>196</td><td>33.1%</td><td><b>100</b></td><td>121</td><td>Nazi momentum stalled; KPD surge panicked conservative elites.</td></tr>
              <tr><td><b>Mar 1933&dagger;</b></td><td>288</td><td>43.9%</td><td>81</td><td>120</td><td><i>&dagger;Held amid SA terror after Reichstag Fire; needed DNVP for 51%.</i></td></tr>
            </tbody>
          </table>

          <div class="wng-stat-strip4">
            <div><b style="color:#1E4D6B;">4.2 tn</b><span>Marks per US dollar (Nov 1923)</span></div>
            <div><b style="color:#8C5319;">800m</b><span>Gold Marks Dawes loan (1924)</span></div>
            <div><b style="color:#5B2349;">~6.0 m</b><span>Registered jobless (Jan 1932)</span></div>
            <div><b style="color:#3F4D36;">70%</b><span>Homes with VE 301 radio (1939)</span></div>
          </div>

          <div class="wng-stat-strip4">
            <div style="text-align:left;padding:9px 10px;border-top-color:#1E4D6B;"><b style="font-size:11.5px;color:#1E4D6B;">1923 Crisis</b><span style="margin-top:3px;line-height:1.34;">Ruhr invasion + passive resistance triggered hyperinflation; loaf hit 200bn marks.</span></div>
            <div style="text-align:left;padding:9px 10px;border-top-color:#3F4D36;"><b style="font-size:11.5px;color:#3F4D36;">1924–28 Loans</b><span style="margin-top:3px;line-height:1.34;">Dawes Plan rebuilt factories yet left Germany &ldquo;dancing on a volcano&rdquo;.</span></div>
            <div style="text-align:left;padding:9px 10px;border-top-color:#8C5319;"><b style="font-size:11.5px;color:#8C5319;">1929–32 Slump</b><span style="margin-top:3px;line-height:1.34;">Wall Street Crash recalled US loans; mass unemployment radicalised votes.</span></div>
            <div style="text-align:left;padding:9px 10px;border-top-color:#5B2349;"><b style="font-size:11.5px;color:#5B2349;">1933–39 Arms</b><span style="margin-top:3px;line-height:1.34;">Arms spending jumped 3.5bn &rarr; 26bn RM; unemployment fell partly via hidden exclusions.</span></div>
          </div>

          <div class="wng-navy-callout">
            <div class="wng-nc-k">&#9733; EXAM PRECISION NOTE &middot; USE FIGURES NATURALLY</div>
            <div class="wng-nc-b">Compare two contrasting figures in one sentence: <i>&ldquo;In May 1928 the Nazis won only 2.6 per cent of the vote and twelve seats, whereas by July 1932, with nearly six million unemployed, they held 230 seats and 37.3 per cent.&rdquo;</i></div>
          </div>
          ${wngCfFoot(pgNo, 'Visual Data Sheet &middot; See also Collapse Focus p. 17', k.main)}
        </div>
      </div>
    </section>`;
  }

  if (slot.key === 'paper3_self_check') {
    const k = P.kt[4];
    return `
    <section class="page ${sideCls} cf-page" data-page="${pgNo}" data-kind="custom-focus" style="--c:${P.navy};">
      ${wngCfHead({ main: P.navy }, 'EXAM SELF-MARKING GUIDE · PAPER 3 (1HI0/31)', 'Paper 3 Self-Check &amp; Spelling Reference', 'Mark your exercise-book attempts from pp. 81–82 calmly against the models on pp. 83–89.', 'CHECK', '52 MARKS')}
      <div class="c-body-wrap">
        ${wngCfEdge(P.navy)}
        <div class="c-inner wng-cf-inner" style="gap:10.5px;">
          <table class="wng-tbl wng-chk-tbl">
            <thead><tr><th style="width:14%;">Question</th><th style="width:14%;">Target</th><th style="width:46%;">Tick Every Feature Present in Your Exercise-Book Answer</th><th style="width:26%;">Model Page to Compare</th></tr></thead>
            <tbody>
              <tr><td><b>Q1</b></td><td>4 marks<br><small>~6 mins</small></td><td>&#9744; Inference 1 in own words + short Source A quote<br>&#9744; Inference 2 in own words + short Source A quote<br>&#9744; Zero outside knowledge or NOP provenance added</td><td>Compare with <b>p. 83</b><br><small>(55–90 words)</small></td></tr>
              <tr><td><b>Q2(a) OR 2(b)</b></td><td>12 marks<br><small>~18 mins</small></td><td>&#9744; Answered <b>ONE</b> prompt only (never both)<br>&#9744; 3 separate PEEL paragraphs (includes 3rd aspect past 8/12)<br>&#9744; Opening &amp; closing sentences echo exact question words</td><td>Compare with <b>pp. 84–85</b><br><small>(250–310 words)</small></td></tr>
              <tr><td><b>Q3(a)</b></td><td>8 marks<br><small>~14 mins</small></td><td>&#9744; Two balanced paragraphs: Source B, then Source C (no comparison)<br>&#9744; Content quote + accurate own knowledge for BOTH sources<br>&#9744; One specific NOP point actively explaining utility/limit</td><td>Compare with <b>p. 86</b><br><small>(210–265 words)</small></td></tr>
              <tr><td><b>Q3(b)</b></td><td>4 marks<br><small>~6 mins</small></td><td>&#9744; Names the overall difference of view in your first sentence<br>&#9744; Brief matched quote from Interpretation 1 AND Interpretation 2<br>&#9744; Zero own knowledge and zero Sources B/C</td><td>Compare with <b>p. 87</b><br><small>(65–100 words)</small></td></tr>
              <tr><td><b>Q3(c)</b></td><td>4 marks<br><small>~8 mins</small></td><td>&#9744; Explains why views differ through weight given to evidence<br>&#9744; Pairs Int 1 &harr; concrete detail in Source B or C<br>&#9744; Pairs Int 2 &harr; concrete detail in the other source</td><td>Compare with <b>p. 87</b><br><small>(70–105 words)</small></td></tr>
              <tr><td><b>Q3(d)</b></td><td>16 + 4 SPaG<br><small>~30 mins</small></td><td>&#9744; Clear opening verdict carried through to final sentence<br>&#9744; Evaluates <b>BOTH</b> Int 2 &amp; Int 1 using exact dated context<br>&#9744; Explains <b>HOW</b> tone, phrasing or selection conveys each view<br>&#9744; Proofread specialist spellings &amp; punctuation (+4 SPaG)</td><td>Compare with <b>pp. 88–89</b><br><small>(350–430 words)</small></td></tr>
            </tbody>
          </table>

          <div class="wng-spag-box">
            <div class="wng-spag-hd">SPECIALIST PAPER 3 SPELLING &amp; TERM BANK (+4 SPaG ON Q3d ONLY)</div>
            <div class="wng-spag-grid">
              <div><b>KT 1 · Weimar (1918–29)</b><span>Armistice &middot; Abdication &middot; Proportional Representation &middot; Article 48 &middot; Spartacists &middot; Freikorps &middot; Versailles &middot; Hyperinflation &middot; Rentenmark &middot; Stresemann &middot; Locarno &middot; Bauhaus</span></div>
              <div><b>KT 2 · Rise (1919–33)</b><span>Twenty-Five Point Programme &middot; Munich Putsch &middot; <i>Mein Kampf</i> &middot; Bamberg &middot; Wall Street Crash &middot; Br&uuml;ning &middot; Reichstag &middot; Hindenburg &middot; Schleicher &middot; Papen &middot; Chancellor</span></div>
              <div><b>KT 3 · Control (1933–39)</b><span>Enabling Act &middot; <i>Gleichschaltung</i> &middot; Long Knives &middot; <i>F&uuml;hrer</i> &middot; Gestapo &middot; Concentration camp &middot; Goebbels &middot; Censorship &middot; Concordat &middot; Reich Church &middot; Niem&ouml;ller &middot; Edelweiss Pirates</span></div>
              <div><b>KT 4 · Life (1933–39)</b><span><i>Lebensborn</i> &middot; Hitler Youth &middot; League of German Maidens &middot; Indoctrination &middot; Curriculum &middot; Rearmament &middot; Labour Front &middot; Strength Through Joy &middot; Nuremberg Laws &middot; <i>Kristallnacht</i> &middot; Persecution</span></div>
            </div>
          </div>

          <div class="wng-duo-grid2">
            <div class="wng-c-blk" style="--c:#8C5319;--bg:#FDF5EC;">
              <h3>Six Mistakes to Cross Off Before Stopping</h3>
              <ul>
                <li><b>Answering both Q2(a) &amp; Q2(b):</b> Pick <b>one</b> only to protect 18 minutes for Q3(d).</li>
                <li><b>Copying Source A in Q1:</b> Write inferences in your own phrasing first.</li>
                <li><b>Comparing B vs C in Q3(a):</b> Judge each source separately for utility.</li>
                <li><b>Adding own knowledge in Q3(b):</b> Use Interpretations 1 &amp; 2 only.</li>
                <li><b>Guessing &ldquo;author bias&rdquo; in Q3(c):</b> Pair views directly with Sources B &amp; C.</li>
                <li><b>Parenthetical dates in essays:</b> Write <i>&ldquo;in March 1933&rdquo;</i>, never <i>&ldquo;(Mar 1933)&rdquo;</i>.</li>
              </ul>
            </div>
            <div class="wng-c-blk" style="--c:#1E4D6B;--bg:#EEF5F9;">
              <h3>How to Reach Top Marks</h3>
              <ul>
                <li><b>Q2 (8/12 &rarr; 12/12):</b> Add a <b>3rd distinct aspect</b> beyond the two bullets and echo the stem twice per paragraph.</li>
                <li><b>Q3(a) (5/8 &rarr; 8/8):</b> Tie NOP (Nature, Origin, Purpose) directly to <i>why</i> each source is typical or limited for this exact enquiry.</li>
                <li><b>Q3(c) (2/4 &rarr; 4/4):</b> Quote concrete clues from <b>both</b> Source B and Source C explaining the weight difference.</li>
                <li><b>Q3(d) (12/16 &rarr; 16/16+4):</b> Analyse <b>HOW</b> tone/selection conveys each view and keep one steady criterion throughout.</li>
              </ul>
            </div>
          </div>

          <div class="wng-navy-callout">
            <div class="wng-nc-k">&#9733; PAPER 3 FINAL LOG &middot; EXERCISE-BOOK ATTEMPT</div>
            <div class="wng-nc-b">Compare your timed attempt against the colour-coded models on <b>pp. 83–89</b>. Underline one missing skill in green pen (e.g., <i>&ldquo;add 3rd aspect in Q2&rdquo;</i> or <i>&ldquo;name tone/emphasis in Q3d&rdquo;</i>) and repeat that single question next week inside <b>historystep.co.uk/?unit=weimar_nazi_germany</b>.</div>
          </div>
          ${wngCfFoot(pgNo, 'Self-Check Guide &middot; Paper 3 Exam Masterclass pp. 80–89', P.navy)}
        </div>
      </div>
    </section>`;
  }

  throw new Error(`Unknown Weimar custom page key: ${slot.key}`);
}

// =========================================================================
// PILOT: 10-PAGE PAPER 3 EXAM MASTERCLASS & COLOUR-ANNOTATED MODELS (pp. 78–87)
// =========================================================================
const HL_LEGEND_4 = (items) => `
  <div class="wm-legend">
    ${items.map(([cls, lbl]) => `<span class="wm-leg-item"><i class="wm-swatch ${cls}"></i>${lbl}</span>`).join('')}
  </div>`;

async function renderWeimarExamPages({ esc, runningChrome, P, CFG, L, edgeStripHtml, makeLessonQrHtml, loadImageUri, makeSourceQrHtml }) {
  const pages = [];
  const pQuick = L.examQuickMapPg; // 78
  const pSecA = L.examPracticePg;  // 79
  const pSecB = pSecA + 1;         // 80
  const pQ1 = pSecB + 1;           // 81
  const pQ2a = pQ1 + 1;            // 82
  const pQ2b = pQ2a + 1;           // 83
  const pQ3a = pQ2b + 1;           // 84
  const pQ3bc = pQ3a + 1;          // 85
  const pQ3d1 = pQ3bc + 1;         // 86
  const pQ3d2 = pQ3d1 + 1;         // 87

  // -----------------------------------------------------------------------
  // p. 78 (V): Paper 3 Exam Quick-Map + Q3(b) vs Q3(c) Visual Bridge
  // -----------------------------------------------------------------------
  const c78 = runningChrome(pQuick, '<b>Paper 3 Exam Quick-Map</b>', 'For Edexcel 1HI0/31 (2026+)', P.kt[3].main);
  const q78 = await makeLessonQrHtml('', { label: 'EXAM HUB', idSuffix: `p${pQuick}-hub` });
  const qCards = [
    ['Q1 · Inference', 'Section A · 4 marks · ~6 min', 1, 'Give two things you can infer from Source A about…', '2 separate own-word deductions + 2 short Source A quotes. Zero own knowledge.', 'Copying Source A straight into the inference line.', '“I can infer that… Details in the source that tell me this: ‘…’”'],
    ['Q2(a) OR Q2(b)', 'Section A · 12 marks · ~18 min', 2, 'Explain why… (2 bullets · pick ONE prompt only)', '3 developed PEEL paragraphs (3rd aspect past 8/12) + Bookend links echoing stem.', 'Answering both 2(a) & 2(b), or using only 2 bullets.', '“A third reason why [stem words] was… Therefore, this caused…”'],
    ['Q3(a) · Utility', 'Section B · 8 marks · ~14 min', 3, 'How useful are Sources B and C for an enquiry into…?', 'Two separate paragraphs: Content quote + Own Knowledge + 1 specific NOP (Nature, Origin, Purpose) point.', 'Comparing B vs C, or dismissing propaganda as “biased/useless”.', '“Source B is useful for showing… However, its purpose as…”'],
    ['Q3(b) · Difference', 'Section B · 4 marks · ~6 min', 1, 'What is the main difference between Interpretations 1 & 2?', 'Name the overarching clash first + 1 short quote from EACH interpretation.', 'Adding own knowledge or quoting Sources B & C.', '“The main difference is whether… Interpretation 1 argues… whereas Interpretation 2…”'],
    ['Q3(c) · Why Differ', 'Section B · 4 marks · ~8 min', 3, 'Suggest one reason why Interpretations 1 & 2 differ…', 'Link Interpretation 1 ↔ a concrete detail in Source B/C, and Interpretation 2 ↔ the other source.', 'Guessing author nationality, date, or vague “bias”.', '“One reason they differ is weight given to different evidence…”'],
    ['Q3(d) · Verdict', 'Section B · 16+4 SPaG · ~30 min', 4, 'How far do you agree with Interpretation 2 about…?', 'Opening verdict + weigh BOTH interpretations + HOW tone/selection conveys each + final criteria.', 'Forgetting Interpretation 1, ignoring tone/emphasis, or omitting own contextual knowledge.', '“While Interpretation 2’s upbeat phrasing highlights…, Interpretation 1 is stronger on…”'],
  ];
  pages.push(`
  <section class="page ${c78.sideCls} cf-page" data-page="${pQuick}" data-kind="exam-quick-map" style="--c:${P.kt[3].main};">
    <header class="vh" style="--c:${P.kt[3].main};">
      <div class="vh-main">
        <div class="vh-kt">Paper 3 Exam Masterclass &middot; 1 hour 30 minutes &middot; 52 Marks (48 + 4 SPaG)</div>
        <h1>Paper 3 Quick-Map, Timings &amp; Top Traps</h1>
        <div class="vh-q">Your single-page reference for all 6 Paper 3 tasks — methods, traps, sentence starters, and timings.</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill"><b>P3</b><span>90 MIN</span></div>
        ${q78}
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml(P.kt[3].main)}
      <div class="c-inner wng-ex-inner" style="gap:8.5px;">
        <div class="wng-qmap-grid">
          ${qCards.map(([title, meta, ktN, stem, formula, avoid, starter]) => {
            const k = P.kt[ktN];
            return `
            <div class="wng-qm-card" style="--c:${k.main};--b:${k.border};--w:${k.wash};">
              <div class="wng-qm-hd"><b>${esc(title)}</b><span>${esc(meta)}</span></div>
              <div class="wng-qm-stem">&ldquo;${esc(stem)}&rdquo;</div>
              <div class="wng-qm-row"><strong>Method:</strong> ${esc(formula)}</div>
              <div class="wng-qm-row"><strong style="color:#991B1B;">Avoid:</strong> ${esc(avoid)}</div>
              <div class="wng-qm-st"><b>Starter:</b> <i>${esc(starter)}</i></div>
            </div>`;
          }).join('')}
        </div>

        ${Q3BC_BRIDGE_SVG}

        <div class="wng-time-bar">
          <div style="width:7%;background:#475569;">Q1 · 6 min</div>
          <div style="width:20%;background:${P.kt[2].main};">Q2(a/b) · 18 min</div>
          <div style="width:15%;background:${P.kt[3].main};">Q3a · 14 min</div>
          <div style="width:7%;background:${P.kt[1].main};">3b · 6m</div>
          <div style="width:9%;background:${P.kt[1].main};opacity:0.88;">3c · 8m</div>
          <div style="width:33%;background:${P.kt[4].main};">Q3d Essay (+4 SPaG) · 30 min</div>
          <div style="width:9%;background:#B45309;">Check · 8m</div>
        </div>

        <div class="wng-ex-note">
          <b>Next 9 Pages (pp. ${pSecA}–${pQ3d2}):</b> Attempt our full <b>Paper 3 Mock Exam Paper</b> in your <b>own exercise book</b> (pp. ${pSecA}–${pSecB}), then study the <b>7 full colour-annotated Grade 8–9 worked model answers</b> on pp. ${pQ1}–${pQ3d2}.
        </div>
        ${c78.ftr}
      </div>
    </div>
  </section>`);

  // -----------------------------------------------------------------------
  // p. 79 (R): Fresh Paper 3 Practice Stems — Section A (Q1 + Source A + Q2a OR Q2b)
  // -----------------------------------------------------------------------
  const c79 = runningChrome(pSecA, '<b>Paper 3 Mock Exam Paper</b>', 'Section A · Exercise Book', P.kt[1].main);
  pages.push(`
  <section class="page ${c79.sideCls} cf-page" data-page="${pSecA}" data-kind="exam-practice-bank" style="--c:${P.kt[1].main};">
    <header class="vh" style="--c:${P.kt[1].main};">
      <div class="vh-main">
        <div class="vh-kt">Full Paper 3 Mock Exam &middot; 1 Hour 30 Minutes &middot; 52 Marks (48 + 4 SPaG)</div>
        <h1>Mock Exam Paper: Section A</h1>
        <div class="vh-q">Attempt Q1 and EITHER Q2(a) OR Q2(b) in your own exercise book (24 minutes) — worked models on pp. ${pQ1}–${pQ2b}.</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill" style="min-width:78px;"><b style="font-size:11.5px;letter-spacing:0.04em;">SECTION A</b><span>16 MARKS</span></div>
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml(P.kt[1].main)}
      <div class="c-inner wng-ex-inner" style="gap:16px;">
        <div class="wng-src-card" style="--c:${P.kt[1].main};">
          <div class="wng-src-tag">SOURCE A &middot; FOR USE WITH QUESTION 1</div>
          <div class="wng-src-prov">Adapted from a speech by Foreign Minister Gustav Stresemann to the Reichstag defending the Locarno Pact, November 1925.</div>
          <blockquote>&ldquo;Through the Locarno treaties, Germany has returned to the table of European powers as an equal partner rather than a defeated outcast. For the first time since the war, foreign garrisons have begun leaving the Rhineland on a fixed timetable, and our western borders are guaranteed by Britain and Italy. Alongside renewed American loans supporting German factories and railways, this agreement gives our Republic the breathing space required to rebuild trade and confidence at home.&rdquo;</blockquote>
        </div>

        <div class="wng-stem-box" style="--c:${P.kt[1].main};">
          <div class="wng-stem-top"><span class="wng-qpill">Q1</span><span class="wng-qmeta">4 marks &middot; ~6 mins &middot; Worked Model on p. ${pQ1}</span></div>
          <p class="wng-stem-txt">Study Source A. Give two things you can infer from Source A about <b>the recovery of the Weimar Republic in the years 1924–29</b>.</p>
          <p class="wng-stem-sub">In your exercise book, write two separate pairs: <i>(i) What I can infer</i> + <i>Details in the source that tell me this</i>. Zero own knowledge needed.</p>
        </div>

        <div class="wng-stem-box wng-q2-wrap" style="--c:${P.kt[2].main};">
          <div class="wng-q2-rule">ANSWER <b>EITHER</b> QUESTION 2(a) <b>OR</b> QUESTION 2(b) &mdash; NEVER BOTH! &middot; 12 MARKS &middot; ~18 MINS</div>

          <div class="wng-q2-opt">
            <div class="wng-stem-top"><span class="wng-qpill" style="background:${P.kt[1].main};">Q2(a)</span><span class="wng-qmeta">12 marks &middot; Worked Model on p. ${pQ2a}</span></div>
            <p class="wng-stem-txt">Explain why <b>the Weimar Constitution created weaknesses for the new Republic in the years 1919–29</b>.</p>
            <div class="wng-bul-box">
              <span>You may use the following in your answer:</span>
              <ul>
                <li>Proportional representation</li>
                <li>Article 48</li>
              </ul>
              <small>You <b>must</b> also use information of your own.</small>
            </div>
          </div>

          <div class="wng-or-div"><span>&mdash;&mdash; &nbsp; OR &nbsp; &mdash;&mdash;</span></div>

          <div class="wng-q2-opt">
            <div class="wng-stem-top"><span class="wng-qpill" style="background:${P.kt[2].main};">Q2(b)</span><span class="wng-qmeta">12 marks &middot; Worked Model on p. ${pQ2b}</span></div>
            <p class="wng-stem-txt">Explain why <b>there was limited support for the Nazi Party in the years 1924–28</b>.</p>
            <div class="wng-bul-box">
              <span>You may use the following in your answer:</span>
              <ul>
                <li>Economic recovery under Stresemann</li>
                <li>Nazi Party ban and leadership divisions</li>
              </ul>
              <small>You <b>must</b> also use information of your own.</small>
            </div>
          </div>
        </div>

        <div class="wng-ex-note wng-ex-note-lt" style="background:#FAF7F0;border-left-color:#B45309;color:#1E293B;">
          <b style="color:#8C5319;">Model Answers:</b> Turn to <b>p. ${pQ1}</b> for Question 1 and <b>pp. ${pQ2a}–${pQ2b}</b> for both Question 2(a) and Question 2(b). See <b>p. ${pQuick}</b> for methods, traps, and timings.
        </div>
        ${c79.ftr}
      </div>
    </div>
  </section>`);

  // -----------------------------------------------------------------------
  // p. 80 (V): Fresh Paper 3 Practice Stems — Section B Stimulus (Sources B & C + Interps 1 & 2 + Q3a–d)
  // -----------------------------------------------------------------------
  const srcBPath = 'images/weimar_nazi_germany/kt4/wng_kt4_l14_b0_hj_march_camp_1937.jpg';
  const { uri: srcBUri } = await loadImageUri(srcBPath, { maxWidth: 1000, maxHeight: 720, pageNo: pSecB, role: 'Paper 3 Exam Masterclass — Source B (1937)' });
  const srcBQr = await makeSourceQrHtml(srcBPath, { topicId: 'lesson_4_2', idSuffix: 'ex-srcB', label: 'AUDIO', compact: true });
  const c80 = runningChrome(pSecB, '<b>Paper 3 Mock Exam Paper</b>', 'Section B · Youth (1933–39)', P.kt[4].main);
  pages.push(`
  <section class="page ${c80.sideCls} cf-page" data-page="${pSecB}" data-kind="exam-stimulus" style="--c:${P.kt[4].main};">
    <header class="vh" style="--c:${P.kt[4].main};">
      <div class="vh-main">
        <div class="vh-kt">Full Paper 3 Mock Exam (Continued) &middot; Sources B &amp; C &middot; Interpretations 1 &amp; 2</div>
        <h1>Mock Exam Paper: Section B</h1>
        <div class="vh-q">Study both sources and both interpretations, then attempt Q3(a)–(d) in your own exercise book (58 minutes) — worked models on pp. ${pQ3a}–${pQ3d2}.</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill" style="min-width:78px;"><b style="font-size:11.5px;letter-spacing:0.04em;">SECTION B</b><span>32+4 MARKS</span></div>
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml(P.kt[4].main)}
      <div class="c-inner wng-ex-inner" style="gap:11px;">
        <div class="wng-sec-lbl" style="color:${P.kt[4].main};">Sources B &amp; C &mdash; For Use With Questions 3(a) and 3(c)</div>
        <div class="wng-duo-stim">
          <figure class="wng-src-card ex-stim-fig" style="--c:${P.kt[4].main};margin:0;padding:10px 12px;">
            <div class="wng-src-tag">SOURCE B &middot; CONTEMPORARY PHOTOGRAPH</div>
            <div class="wng-src-prov">Hitler Youth members departing T&uuml;bingen railway station with rucksacks and bedrolls for spring camp, 23 March 1937.</div>
            <div class="wng-stim-img-wrap"><img src="${srcBUri}" alt="Hitler Youth boys marching beside a steam train with rucksacks for spring camp in March 1937"></div>
            ${srcBQr ? `<div style="display:flex;justify-content:flex-end;margin-top:4px;">${srcBQr}</div>` : ''}
          </figure>
          <div class="wng-src-card" style="--c:${P.kt[3].main};padding:10px 13px;display:flex;flex-direction:column;justify-content:flex-start;">
            <div class="wng-src-tag" style="color:${P.kt[3].main};">SOURCE C &middot; OFFICIAL STATUTE</div>
            <div class="wng-src-prov">Adapted from the Law on the Hitler Youth, issued by Hitler’s government and published in the Reich Law Gazette, 1 December 1936.</div>
            <blockquote style="font-size:11.6px;line-height:1.58;margin-top:8px;">&ldquo;The future of the German people depends upon its youth. The entire German youth within the Reich is therefore organised inside the Hitler Youth. German youth is to be educated not only inside the family and the school, but also physically, intellectually, and morally in the spirit of National Socialism, for service to the people and the national community.&rdquo;</blockquote>
          </div>
        </div>

        <div class="wng-sec-lbl" style="color:${P.kt[3].main};">Interpretations 1 &amp; 2 &mdash; Original Modern Viewpoints for Q3(b), Q3(c) &amp; Q3(d)</div>
        <div class="wng-duo-stim">
          <div class="wng-int-card" style="--c:${P.kt[3].main};--w:${P.kt[3].wash};">
            <div class="wng-src-tag" style="color:${P.kt[3].main};">INTERPRETATION 1 &middot; MODERN SUMMARY</div>
            <p>&ldquo;Nazi youth policy relied above all on rigid compulsion and ideological control. Laws forced rival clubs shut and swept teenagers into state-run ranks, while schools rewrote history, biology, and fitness lessons to crush independent thought. Far from enjoying harmless freedom, young Germans were drilled relentlessly to obey orders and serve the future demands of the regime.&rdquo;</p>
          </div>
          <div class="wng-int-card" style="--c:${P.kt[4].main};--w:${P.kt[4].wash};">
            <div class="wng-src-tag" style="color:${P.kt[4].main};">INTERPRETATION 2 &middot; MODERN SUMMARY</div>
            <p>&ldquo;Although the regime demanded loyalty, Nazi youth groups succeeded mainly because they offered excitement, friendship, and a sense of belonging. Camping trips, hiking excursions, sport, and smart uniforms gave boys and girls lively adventures outside strict family routines and classrooms. Many teenagers joined eagerly long before membership became legally compulsory in 1939.&rdquo;</p>
          </div>
        </div>

        <div class="wng-q3-list">
          <div class="wng-q3-row"><b>Q3(a)</b><div><span>How useful are Sources B and C for an enquiry into <b>Nazi policies towards the young in the years 1933–39</b>? Explain using Sources B and C and your own knowledge.</span></div><em>8 marks &middot; ~14 min<br>Model p. ${pQ3a}</em></div>
          <div class="wng-q3-row"><b>Q3(b)</b><div><span>Study Interpretations 1 and 2. They give different views about <b>Nazi policies towards the young in the years 1933–39</b>. What is the main difference between these views?</span></div><em>4 marks &middot; ~6 min<br>Model p. ${pQ3bc}</em></div>
          <div class="wng-q3-row"><b>Q3(c)</b><div><span>Suggest one reason why Interpretations 1 and 2 give different views about <b>Nazi policies towards the young in the years 1933–39</b>. You may use Sources B and C to help.</span></div><em>4 marks &middot; ~8 min<br>Model p. ${pQ3bc}</em></div>
          <div class="wng-q3-row"><b>Q3(d)</b><div><span><b>How far do you agree with Interpretation 2</b> about Nazi policies towards the young in the years 1933–39? Explain using both interpretations and your own knowledge.</span></div><em>16+4 SPaG &middot; ~30 min<br>pp. ${pQ3d1}–${pQ3d2}</em></div>
        </div>

        <div class="wng-ex-note" style="padding:12px 15px;font-size:10.3px;line-height:1.44;">
          <b>Free Online Practice Bonus:</b> ${esc(CFG.companionMockNote)}
        </div>
        ${c80.ftr}
      </div>
    </div>
  </section>`);

  // -----------------------------------------------------------------------
  // p. 81 (R): Colour-Annotated Grade 8–9 Model — Q1 Inference [4]
  // -----------------------------------------------------------------------
  const c81 = runningChrome(pQ1, '<b>Colour-Annotated Model (1 of 7)</b>', 'Q1 Inference · 4 Marks', P.kt[1].main);
  pages.push(`
  <section class="page ${c81.sideCls} cf-page" data-page="${pQ1}" data-kind="exam-model" style="--c:${P.kt[1].main};">
    <header class="vh" style="--c:${P.kt[1].main};">
      <div class="vh-main">
        <div class="vh-kt">Paper 3 Section A &middot; Grade 8–9 Worked Model &middot; Question 1 [4 marks]</div>
        <h1>Model Answer: Q1 Source A Inference</h1>
        <div class="vh-q">“Give two things you can infer from Source A about the recovery of the Weimar Republic in the years 1924–29.”</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill"><b>4/4</b><span>~6 MINS</span></div>
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml(P.kt[1].main)}
      <div class="c-inner wng-mod-inner">
        ${HL_LEGEND_4([['b', 'Own-Word Inference (1m)'], ['y', 'Exact Source A Quote (1m)']])}

        <div class="wng-src-mini">
          <div class="wng-src-tag" style="color:#1E4D6B;">SOURCE A REPRINT (FROM P. ${pSecA}) &mdash; STRESEMANN SPEECH, NOVEMBER 1925</div>
          <p>&ldquo;Through the Locarno treaties, Germany has returned to the table of European powers as an equal partner rather than a defeated outcast. For the first time since the war, foreign garrisons have begun leaving the Rhineland on a fixed timetable, and our western borders are guaranteed by Britain and Italy. Alongside renewed American loans supporting German factories and railways, this agreement gives our Republic the breathing space required to rebuild trade and confidence at home.&rdquo;</p>
        </div>

        <div class="wm-layout" style="flex:0 0 auto;">
          <div class="wm-prose">
            <div class="wm-sec-tag">INFERENCE 1 &nbsp;&middot;&nbsp; AWARDED 2 / 2 MARKS</div>
            <p><span class="wm-lbl-in">What I can infer:</span> <mark class="hl-b">Germany had begun to regain international respect from former wartime enemies by late 1925.</mark></p>
            <p><span class="wm-lbl-in">Details in the source that tell me this:</span> Stresemann states that <mark class="hl-y">&ldquo;Germany has returned to the table of European powers as an equal partner rather than a defeated outcast.&rdquo;</mark></p>

            <div class="wm-divider"></div>

            <div class="wm-sec-tag">INFERENCE 2 &nbsp;&middot;&nbsp; AWARDED 2 / 2 MARKS</div>
            <p><span class="wm-lbl-in">What I can infer:</span> <mark class="hl-b">Weimar&rsquo;s economic recovery depended heavily on support coming from the United States.</mark></p>
            <p><span class="wm-lbl-in">Details in the source that tell me this:</span> The speech refers to <mark class="hl-y">&ldquo;renewed American loans supporting German factories and railways&rdquo;</mark> to rebuild trade and confidence.</p>
          </div>

          <aside class="wm-rail">
            <div class="wm-call" style="--cc:#1E4D6B;--cw:#EEF5F9;">
              <b>Inference = Step Beyond</b>
              <p>Each blue line translates Stresemann&rsquo;s words into a fresh conclusion in your <i>own</i> phrasing — &ldquo;regain respect&rdquo; and &ldquo;depended heavily on the United States&rdquo;.</p>
            </div>
            <div class="wm-call" style="--cc:#8C5319;--cw:#FDF5EC;">
              <b>Short, Exact Quotes</b>
              <p>Keep quotes brief and directly linked to the inference above. Avoid copying whole sentences blindly.</p>
            </div>
            <div class="wm-call" style="--cc:#5B2349;--cw:#FAF0F6;">
              <b>Common 0-Mark Trap</b>
              <p>Writing &ldquo;foreign garrisons left the Rhineland&rdquo; copies the text word-for-word without inferring. Adding Dawes Plan dates from memory earns <b>0 marks</b> on Q1.</p>
            </div>
          </aside>
        </div>

        <div class="wng-q1-contrast" style="margin-top:4px;">
          <div class="wng-q1c-hd">COPY VS INFER &mdash; FULL-WIDTH CONTRAST (NEVER LOSE EASY MARKS)</div>
          <table class="wng-tbl">
            <thead><tr><th style="width:14%;">Score</th><th style="width:43%;">What Weak Answers Write (0 Marks)</th><th>Why Examiners Reward Our Model (2 / 2 Each)</th></tr></thead>
            <tbody>
              <tr><td><b style="color:#991B1B;">0 / 2 Marks</b></td><td>&ldquo;Foreign garrisons have begun leaving the Rhineland.&rdquo; (Copies Source A directly without inferring.)</td><td>Translates wording into a <i>fresh conclusion</i>: &ldquo;regain international respect&rdquo;.</td></tr>
              <tr><td><b style="color:#991B1B;">0 / 2 Marks</b></td><td>&ldquo;The Dawes Plan brought 800m marks in 1924.&rdquo; (Own knowledge not printed inside Source A.)</td><td>Anchors inference strictly inside Source A&rsquo;s own words on American loans.</td></tr>
            </tbody>
          </table>
        </div>

        <div class="wng-ex-note wng-ex-note-lt" style="background:#EEF5F9;border-left-color:#1E4D6B;color:#14233C;">
          <b style="color:#1E4D6B;">Examiner Check:</b> Full 4/4 answers are short (72 words here; target ~55–90). Spend no longer than <b style="color:#1E4D6B;">6 minutes</b> here so you protect 30 full minutes for Question 3(d).
        </div>
        ${c81.ftr}
      </div>
    </div>
  </section>`);

  // -----------------------------------------------------------------------
  // p. 82 (V): Colour-Annotated Grade 8–9 Model — Q2(a) Explain Why [12]
  // -----------------------------------------------------------------------
  const c82 = runningChrome(pQ2a, '<b>Colour-Annotated Model (2 of 7)</b>', 'Q2(a) Explain Why · 12 Marks', P.kt[1].main);
  pages.push(`
  <section class="page ${c82.sideCls} cf-page" data-page="${pQ2a}" data-kind="exam-model" style="--c:${P.kt[1].main};">
    <header class="vh" style="--c:${P.kt[1].main};">
      <div class="vh-main">
        <div class="vh-kt">Paper 3 Section A &middot; Grade 8–9 Worked Model &middot; Question 2(a) [12 marks]</div>
        <h1>Model Answer: Q2(a) Weimar Constitution Weaknesses</h1>
        <div class="vh-q">“Explain why the Weimar Constitution created weaknesses for the new Republic in the years 1919–29.”</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill"><b>12/12</b><span>~18 MINS</span></div>
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml(P.kt[1].main)}
      <div class="c-inner wng-mod-inner">
        ${HL_LEGEND_4([['b', 'Point / Stem Echo'], ['y', 'Dated Own Knowledge'], ['p', '3rd Aspect Past 8/12'], ['g', 'Causal Bookend Link']])}

        <div class="wm-layout">
          <div class="wm-prose wm-prose-12">
            <p><mark class="hl-b">One reason the Weimar Constitution created weaknesses for the new Republic was proportional representation.</mark> Under this voting system, every party gained Reichstag seats matching its exact share of the national vote, so <mark class="hl-y">no single party ever won an outright majority between 1919 and 1929. Small extremist groups such as the Communists and Nazis could win seats with tiny vote shares,</mark> forcing moderate parties like the Social Democrats and Centre Party into fragile coalitions. <mark class="hl-g">Because these coalition partners disagreed over taxes and welfare, nine governments collapsed between 1919 and 1923 alone. Therefore, proportional representation weakened the Republic by making stable, decisive law-making difficult.</mark></p>

            <p><mark class="hl-b">A second reason the Weimar Constitution created weaknesses was Article 48.</mark> This clause allowed the Reich President to suspend civil rights and pass emergency decrees without asking the Reichstag in times of crisis. Although intended as a safety valve, <mark class="hl-y">President Ebert used Article 48 136 times between 1919 and 1925 to handle strikes, uprisings, and hyperinflation.</mark> <mark class="hl-g">Each emergency decree taught voters that parliamentary debate could be bypassed whenever trouble struck. Therefore, Article 48 weakened the Republic because it created a legal shortcut for authoritarian rule that later politicians could exploit.</mark></p>

            <p><mark class="hl-p">A third reason the Constitution weakened the Republic was that it left conservative Kaiser-era elites untouched inside the courts, civil service, and army.</mark> Following the <mark class="hl-y">Ebert–Groener Pact of November 1918, army officers kept their posts in return for loyalty against left-wing revolt, while imperial judges and civil servants also remained untouched.</mark> <mark class="hl-g">When right-wing plotters struck during the Kapp Putsch of 1920 or Hitler&rsquo;s Munich Putsch in 1923, judges often handed down lenient sentences, whereas left-wing rebels faced harsh punishment. Therefore, protecting these undemocratic institutions weakened faith in equal justice across the Weimar Republic.</mark></p>
          </div>

          <aside class="wm-rail">
            <div class="wm-call" style="--cc:#1E4D6B;--cw:#EEF5F9;">
              <b>Bookend Echoes (~6×)</b>
              <p>Every paragraph opens <i>and</i> closes echoing &ldquo;weaknesses for the new Republic&rdquo; — keeping AO2 analysis sharp from start to finish.</p>
            </div>
            <div class="wm-call" style="--cc:#8C5319;--cw:#FDF5EC;">
              <b>Exact Dated Evidence</b>
              <p><i>9 governments (1919–23)</i>, <i>136 Article 48 decrees</i>, and <i>Ebert–Groener Pact (Nov 1918)</i> prove mastery without clutter.</p>
            </div>
            <div class="wm-call" style="--cc:#5B2349;--cw:#FAF0F6;">
              <b>Unlocks Level 4 (10–12/12)</b>
              <p>Stopping at the 2 printed bullets (PR &amp; Article 48) caps you at <b>8/12</b>. Paragraph 3 adds an own-knowledge aspect: old elites.</p>
            </div>
            <div class="wm-call" style="--cc:#3F4D36;--cw:#F3F6F0;">
              <b>No Wasted Conclusion</b>
              <p>Three crisp PEEL paragraphs earn full 12/12. Zero separate conclusion paragraph needed on Q2.</p>
            </div>
          </aside>
        </div>

        <div class="wng-ex-note wng-ex-note-lt" style="background:#FAF7F0;border-left-color:#1E4D6B;color:#14233C;">
          <b style="color:#1E4D6B;">Style Check:</b> Zero parentheses inside the essay (276 words) — dates sit naturally inside running prose (<i>&ldquo;in November 1918&rdquo;</i>, never <i>&ldquo;(Nov 1918)&rdquo;</i>). Compare with the facing Q2(b) model on <b style="color:#1E4D6B;">p.&nbsp;${pQ2b}</b>.
        </div>
        ${c82.ftr}
      </div>
    </div>
  </section>`);

  // -----------------------------------------------------------------------
  // p. 83 (R): Colour-Annotated Grade 8–9 Model — Q2(b) Explain Why [12]
  // -----------------------------------------------------------------------
  const c83 = runningChrome(pQ2b, '<b>Colour-Annotated Model (3 of 7)</b>', 'Q2(b) Explain Why · 12 Marks', P.kt[2].main);
  pages.push(`
  <section class="page ${c83.sideCls} cf-page" data-page="${pQ2b}" data-kind="exam-model" style="--c:${P.kt[2].main};">
    <header class="vh" style="--c:${P.kt[2].main};">
      <div class="vh-main">
        <div class="vh-kt">Paper 3 Section A &middot; Grade 8–9 Worked Model &middot; Question 2(b) [12 marks]</div>
        <h1>Model Answer: Q2(b) Limited Nazi Support (1924–28)</h1>
        <div class="vh-q">“Explain why there was limited support for the Nazi Party in the years 1924–28.”</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill"><b>12/12</b><span>~18 MINS</span></div>
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml(P.kt[2].main)}
      <div class="c-inner wng-mod-inner">
        ${HL_LEGEND_4([['b', 'Point / Stem Echo'], ['y', 'Dated Own Knowledge'], ['p', '3rd Aspect Past 8/12'], ['g', 'Causal Bookend Link']])}

        <div class="wm-layout">
          <div class="wm-prose wm-prose-12">
            <p><mark class="hl-b">One reason there was limited support for the Nazi Party between 1924 and 1928 was economic recovery under Gustav Stresemann.</mark> After ending hyperinflation with the Rentenmark in late 1923, Stresemann secured the <mark class="hl-y">Dawes Plan in 1924, bringing 800 million gold marks in American loans into German factories and public housing. Unemployment fell, real wages rose slightly, and middle-class savers regained trust in steady democratic parties such as the SPD.</mark> <mark class="hl-g">Because extremist promises sounded unnecessary when pay packets were improving, the Nazis collapsed to just 2.6 per cent of the vote and twelve Reichstag seats in May 1928. Therefore, economic recovery limited Nazi support by removing the desperation the party needed to grow.</mark></p>

            <p><mark class="hl-b">A second reason Nazi support remained limited was the party ban and leadership divisions following the failed Munich Putsch.</mark> After November 1923, <mark class="hl-y">Hitler served nine months in Landsberg Prison while the party was banned until February 1925.</mark> During his absence, northern Nazis like Gregor Strasser pushed socialist policies aimed at workers, clashing with southern nationalists who favoured traditional business allies. <mark class="hl-g">Although Hitler healed this split at the Bamberg Conference in February 1926 and built local branches called Gaue, reorganising took years and left the movement weak outside Bavaria. Therefore, bans and internal divisions limited Nazi support throughout the mid-1920s.</mark></p>

            <p><mark class="hl-p">A third reason support stayed low was Stresemann&rsquo;s foreign-policy success, which calmed nationalist anger across Germany.</mark> By signing the <mark class="hl-y">Locarno Pact in 1925, joining the League of Nations in 1926, and signing the Kellogg–Briand Pact in 1928, Germany regained international respect</mark> and watched foreign troops withdraw from parts of the Rhineland. <mark class="hl-g">As Germany appeared to be treated as an equal power once again, fewer voters felt drawn to violent attacks on the Treaty of Versailles. Therefore, diplomatic recovery further limited support for the Nazi Party before the Wall Street Crash.</mark></p>
          </div>

          <aside class="wm-rail">
            <div class="wm-call" style="--cc:#1E4D6B;--cw:#EEF5F9;">
              <b>Both OR Choices Modelled</b>
              <p>In the real exam you pick <b>only one</b> of Q2(a) or Q2(b). Comparing both side by side shows the same reliable 3-paragraph pattern.</p>
            </div>
            <div class="wm-call" style="--cc:#8C5319;--cw:#FDF5EC;">
              <b>Precision Figures</b>
              <p><i>800m gold marks</i>, <i>2.6% / 12 seats (May 1928)</i>, <i>Bamberg (Feb 1926)</i>, and <i>League of Nations (1926)</i> lock in top-band AO1.</p>
            </div>
            <div class="wm-call" style="--cc:#5B2349;--cw:#FAF0F6;">
              <b>3rd Aspect Past 8/12</b>
              <p>Foreign-policy success (Locarno, League, Kellogg–Briand) adds a distinct 3rd reason beyond the 2 prompt bullets.</p>
            </div>
            <div class="wm-call" style="--cc:#3F4D36;--cw:#F3F6F0;">
              <b>Stay Inside 1924–28</b>
              <p>Keep the Wall Street Crash (Oct 1929) strictly as a closing contrast — never drift into 1930–32 election essays here.</p>
            </div>
          </aside>
        </div>

        <div class="wng-ex-note wng-ex-note-lt" style="background:#FDF5EC;border-left-color:#8C5319;color:#14233C;">
          <b style="color:#8C5319;">Word Count Check:</b> 299 words — comfortably inside the <b style="color:#8C5319;">250–310 word</b> timed-exam sweet spot for 18 minutes of handwritten GCSE prose.
        </div>
        ${c83.ftr}
      </div>
    </div>
  </section>`);

  // -----------------------------------------------------------------------
  // p. 84 (V): Colour-Annotated Grade 8–9 Model — Q3(a) Source Utility [8]
  // -----------------------------------------------------------------------
  const c84 = runningChrome(pQ3a, '<b>Colour-Annotated Model (4 of 7)</b>', 'Q3(a) Utility · 8 Marks', P.kt[3].main);
  pages.push(`
  <section class="page ${c84.sideCls} cf-page" data-page="${pQ3a}" data-kind="exam-model" style="--c:${P.kt[3].main};">
    <header class="vh" style="--c:${P.kt[3].main};">
      <div class="vh-main">
        <div class="vh-kt">Paper 3 Section B &middot; Grade 8–9 Worked Model &middot; Question 3(a) [8 marks]</div>
        <h1>Model Answer: Q3(a) Source B &amp; C Utility</h1>
        <div class="vh-q">“How useful are Sources B and C for an enquiry into Nazi policies towards the young in the years 1933–39?”</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill"><b>8/8</b><span>~14 MINS</span></div>
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml(P.kt[3].main)}
      <div class="c-inner wng-mod-inner">
        ${HL_LEGEND_4([['b', 'Content Clue'], ['y', 'Own Knowledge Check'], ['p', 'NOP Provenance & Limit'], ['g', 'Judgement on Utility']])}

        <div class="wm-layout">
          <div class="wm-prose">
            <div class="wm-sec-tag">SOURCE B &nbsp;&middot;&nbsp; MARCH 1937 SPRING CAMP PHOTOGRAPH</div>
            <p><mark class="hl-g">Source B is very useful for showing how the Nazis used appealing outdoor activities to attract boys.</mark> <mark class="hl-b">The photograph shows large rows of Hitler Youth members wearing matching uniforms and carrying packed rucksacks and bedrolls beside a steam train.</mark> In reality, <mark class="hl-y">early youth membership climbed rapidly to around 3.5 million by 1934 partly because hiking trips, camping, and sport offered adventure away from strict homes.</mark> <mark class="hl-p">As a local German photograph taken in T&uuml;bingen in March 1937, it captures a carefully staged public departure celebrating youthful unity rather than later boredom with endless military drills or girls&rsquo; experiences in the BDM.</mark> <mark class="hl-g">Even with that narrow angle, it strongly reveals the everyday appeal that drew many boys into Nazi groups.</mark></p>

            <div class="wm-divider"></div>

            <div class="wm-sec-tag">SOURCE C &nbsp;&middot;&nbsp; DECEMBER 1936 LAW ON THE HITLER YOUTH</div>
            <p><mark class="hl-g">Source C is equally useful for revealing how the regime turned youth membership into a legal state duty.</mark> <mark class="hl-b">It declares that &ldquo;the entire German youth within the Reich is therefore organised inside the Hitler Youth&rdquo; and educated &ldquo;in the spirit of National Socialism&rdquo;.</mark> In practice, <mark class="hl-y">this decree paved the way for the March 1939 law forcing nearly eight million young Germans to join, alongside rewritten school lessons controlled by the Nazi Teachers&rsquo; League.</mark> <mark class="hl-p">As an official statute printed in the Reich Law Gazette, its purpose was to command national obedience rather than show whether teenagers truly accepted Nazi ideas, since groups like the Edelweiss Pirates and Swing Youth still defied patrols.</mark> <mark class="hl-g">Nevertheless, it provides reliable proof of the regime&rsquo;s total ambition over young minds.</mark></p>
          </div>

          <aside class="wm-rail">
            <div class="wm-call" style="--cc:#1E4D6B;--cw:#EEF5F9;">
              <b>Zero Comparison!</b>
              <p>Q3(a) never asks which source is &ldquo;better&rdquo;. Judge Source B and Source C in two clean, balanced paragraphs — skip any overall comparison.</p>
            </div>
            <div class="wm-call" style="--cc:#8C5319;--cw:#FDF5EC;">
              <b>Contextual Knowledge</b>
              <p>Own knowledge tests whether each source is <i>typical</i> — e.g., 3.5m members (1934), 8m by 1939, BDM, and rebellious youth.</p>
            </div>
            <div class="wm-call" style="--cc:#5B2349;--cw:#FAF0F6;">
              <b>Active NOP (Nature, Origin, Purpose)</b>
              <p>Notice every provenance note ties straight to the enquiry: <i>staged local departure</i> omits boredom; <i>official law</i> states aims, not private feelings.</p>
            </div>
            <div class="wm-call" style="--cc:#3F4D36;--cw:#F3F6F0;">
              <b>Why It Reaches 8/8</b>
              <p>Both sources score high across all three AO3 strands: content + contextual knowledge + purposeful provenance.</p>
            </div>
          </aside>
        </div>

        <div class="wng-ex-note wng-ex-note-lt" style="background:#FAF0F6;border-left-color:#5B2349;color:#14233C;">
          <b style="color:#5B2349;">Model Word Count: 246 words &middot; Common Cap to Avoid:</b> Never write <i>&ldquo;Source C is biased because Hitler wrote it, so it is useless.&rdquo;</i> Every official decree is valuable evidence of what the state aimed to enforce.
        </div>
        ${c84.ftr}
      </div>
    </div>
  </section>`);

  // -----------------------------------------------------------------------
  // p. 85 (R): Colour-Annotated Grade 8–9 Model — Q3(b) [4] & Q3(c) [4]
  // -----------------------------------------------------------------------
  const c85 = runningChrome(pQ3bc, '<b>Colour-Annotated Model (5 of 7)</b>', 'Q3(b) & Q3(c) · 4 + 4 Marks', P.kt[3].main);
  pages.push(`
  <section class="page ${c85.sideCls} cf-page" data-page="${pQ3bc}" data-kind="exam-model" style="--c:${P.kt[3].main};">
    <header class="vh" style="--c:${P.kt[3].main};">
      <div class="vh-main">
        <div class="vh-kt">Paper 3 Section B &middot; Grade 8–9 Worked Models &middot; Q3(b) [4m] &amp; Q3(c) [4m]</div>
        <h1>Model Answers: Q3(b) Difference &amp; Q3(c) Why Differ</h1>
        <div class="vh-q">Watch the crucial switch from <b>WHAT</b> differs in 3(b) to <b>WHY</b> the views differ via Sources B &amp; C in 3(c).</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill"><b>4+4</b><span>~14 MINS</span></div>
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml(P.kt[3].main)}
      <div class="c-inner wng-mod-inner" style="gap:10px;">
        ${HL_LEGEND_4([['b', 'Overall Difference (3b)'], ['y', 'Matched View Quotes'], ['p', 'Source Weight Link (3c)'], ['g', 'Causal Link Back (3c)']])}

        <div class="wm-layout">
          <div class="wm-prose">
            <div class="wm-sec-tag">Q3(b) &nbsp;&middot;&nbsp; MAIN DIFFERENCE BETWEEN VIEWS [4/4 MARKS &middot; ~6 MINS]</div>
            <p><mark class="hl-b">The main difference between the interpretations is whether Nazi youth policy relied mainly on strict compulsion and indoctrination or on appealing activities that attracted willing members.</mark> Interpretation 1 argues young people faced <mark class="hl-y">&ldquo;rigid compulsion and ideological control&rdquo;,</mark> claiming they were <mark class="hl-y">&ldquo;drilled relentlessly to obey orders&rdquo;.</mark> In contrast, Interpretation 2 argues Nazi groups succeeded because they offered <mark class="hl-y">&ldquo;excitement, friendship, and a sense of belonging&rdquo;,</mark> meaning many teenagers <mark class="hl-y">&ldquo;joined eagerly&rdquo;</mark> before membership became compulsory in 1939.</p>

            <div class="wm-divider"></div>

            <div class="wm-sec-tag">Q3(c) &nbsp;&middot;&nbsp; WHY THE INTERPRETATIONS DIFFER [4/4 MARKS &middot; ~8 MINS]</div>
            <p><mark class="hl-p">One reason Interpretations 1 and 2 give different views is that each interpretation gives weight to different contemporary sources.</mark> Interpretation 1 stresses forced ranks and state ideology, which matches <mark class="hl-p">Source C, the December 1936 Law ordering that &ldquo;the entire German youth within the Reich&rdquo; be educated &ldquo;in the spirit of National Socialism&rdquo;.</mark> By contrast, Interpretation 2 highlights camping trips and friendship, which matches <mark class="hl-p">Source B, the March 1937 photograph of boys travelling by train with rucksacks and bedrolls for spring camp.</mark> <mark class="hl-g">Drawing on different evidence produced opposing views of youth policy.</mark></p>
          </div>

          <aside class="wm-rail">
            <div class="wm-call" style="--cc:#1E4D6B;--cw:#EEF5F9;">
              <b>Q3(b) = 1 Sharp Contrast</b>
              <p>Define the core clash in sentence 1 — never just say &ldquo;positive vs negative&rdquo;. Zero outside facts or Sources B/C needed.</p>
            </div>
            <div class="wm-call" style="--cc:#5B2349;--cw:#FAF0F6;">
              <b>Q3(c) = Quote-to-Source Pair</b>
              <p>Simply writing &ldquo;they used different sources&rdquo; stalls at <b>2/4</b>. Quote a concrete detail from <i>both</i> Source C and Source B to earn <b>4/4</b>.</p>
            </div>
            <div class="wm-call" style="--cc:#3F4D36;--cw:#F3F6F0;">
              <b>Skip Bias Guesswork</b>
              <p>Never guess when or where a historian lived — that caps Q3(c) at Level 1. Pair directly with Sources B &amp; C.</p>
            </div>
          </aside>
        </div>

        ${Q3C_LINK_SVG}

        <div class="wng-ex-note wng-ex-note-lt" style="background:#EEF5F9;border-left-color:#1E4D6B;color:#14233C;">
          <b style="color:#1E4D6B;">Time Saver:</b> Together Q3(b) (~74 words) and Q3(c) (~91 words) take just <b style="color:#1E4D6B;">14 minutes</b> — giving you maximum energy for the 20-mark Question 3(d) spread on <b style="color:#1E4D6B;">pp.&nbsp;${pQ3d1}–${pQ3d2}</b>.
        </div>
        ${c85.ftr}
      </div>
    </div>
  </section>`);

  // -----------------------------------------------------------------------
  // p. 86 (V): Colour-Annotated Grade 8–9 Model — Q3(d) Part 1 (Intro + Evaluating Int 2)
  // -----------------------------------------------------------------------
  const c86 = runningChrome(pQ3d1, '<b>Colour-Annotated Model (6 of 7)</b>', 'Q3(d) Part 1 of 2 · 16+4 SPaG', P.kt[4].main);
  pages.push(`
  <section class="page ${c86.sideCls} cf-page" data-page="${pQ3d1}" data-kind="exam-model" style="--c:${P.kt[4].main};">
    <header class="vh" style="--c:${P.kt[4].main};">
      <div class="vh-main">
        <div class="vh-kt">Paper 3 Section B &middot; Grade 8–9 Worked Model (Facing Spread) &middot; Q3(d) [16 + 4 SPaG]</div>
        <h1>Model Answer: Q3(d) Part 1 &mdash; Verdict &amp; Int 2</h1>
        <div class="vh-q">“How far do you agree with Interpretation 2 about Nazi policies towards the young in the years 1933–39?”</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill"><b>20M</b><span>PART 1/2</span></div>
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml(P.kt[4].main)}
      <div class="c-inner wng-mod-inner">
        ${HL_LEGEND_4([['b', 'Thesis & Criteria'], ['y', 'Dated Context / Specific Factual Detail (SFD)'], ['p', 'HOW Tone / Selection'], ['g', 'Counter-Limit']])}

        <div class="wm-layout">
          <div class="wm-prose wm-prose-essay">
            <div class="wm-sec-tag">OPENING THESIS &amp; SUSTAINED CRITERIA</div>
            <p><mark class="hl-b">I agree partly with Interpretation 2, because genuine enthusiasm and leisure opportunities clearly attracted millions of teenagers in the early years of Nazi rule. However, Interpretation 1 is more convincing overall about what sustained Nazi control as the 1930s went on.</mark> Voluntary appeal helped build membership first, yet legal compulsion and classroom indoctrination held young Germans in line once novelty faded.</p>

            <div class="wm-divider"></div>

            <div class="wm-sec-tag">EVALUATING INTERPRETATION 2 (ANCHOR VIEW)</div>
            <p>On the one hand, Interpretation 2 convincingly highlights why so many young people welcomed the Hitler Youth and League of German Maidens at first. <mark class="hl-p">Its warm, upbeat language such as &ldquo;excitement, friendship, and a sense of belonging&rdquo; and &ldquo;lively adventures&rdquo; deliberately selects enjoyable leisure moments to build a picture of willing participation.</mark> Historical evidence supports this claim. <mark class="hl-y">As Source B illustrates with boys setting out by train with rucksacks for a Tübingen spring camp in March 1937, weekend hiking, athletics, campfires, and uniforms offered rare freedom from strict parents and dreary Depression-era streets. Membership swelled past 3.5 million by late 1934, and working-class boys often enjoyed feeling equal inside shared ranks, while girls joined the BDM for sport and travel.</mark> <mark class="hl-g">Yet Interpretation 2 downplays how sharply this appeal weakened after 1936, when tiring marching drills, military exercises, and endless fundraising replaced harmless recreation for many older teenagers.</mark></p>
          </div>

          <aside class="wm-rail">
            <div class="wm-call" style="--cc:#1E4D6B;--cw:#EEF5F9;">
              <b>Clear Opening Judgement</b>
              <p>State your balanced &ldquo;how far&rdquo; verdict in sentence 1, anchored to a clear criterion: <i>early attraction vs lasting control</i>.</p>
            </div>
            <div class="wm-call" style="--cc:#5B2349;--cw:#FAF0F6;">
              <b>Unlocks Top Level 4 (15–16)</b>
              <p>Examiners specifically reward explaining <b>HOW</b> Interpretation 2 conveys its view: upbeat wording (&ldquo;lively adventures&rdquo;) and selecting leisure over drills.</p>
            </div>
            <div class="wm-call" style="--cc:#8C5319;--cw:#FDF5EC;">
              <b>Source Detail + Context</b>
              <p>Brief factual details from Source B blend naturally into own knowledge (3.5m members, 1934, BDM) — without turning Q3(d) into a NOP critique.</p>
            </div>
            <div class="wm-call" style="--cc:#3F4D36;--cw:#F3F6F0;">
              <b>Tests the Counter-Limit</b>
              <p>The green closing line proves critical balance by showing <i>why</i> Interpretation 2&rsquo;s upbeat case weakens after 1936 as drills replaced fun.</p>
            </div>
          </aside>
        </div>

        <div class="wng-ex-note wng-ex-note-lt" style="background:#F3F6F0;border-left-color:#3F4D36;color:#14233C;">
          <b style="color:#3F4D36;">Continue Across Opposite Page (p.&nbsp;${pQ3d2}) &rarr;</b> Read the second half of the essay evaluating Interpretation 1, closing the sustained verdict, and checking all +4 SPaG requirements.
        </div>
        ${c86.ftr}
      </div>
    </div>
  </section>`);

  // -----------------------------------------------------------------------
  // p. 87 (R): Colour-Annotated Grade 8–9 Model — Q3(d) Part 2 (Evaluating Int 1 + Final Verdict + SPaG)
  // -----------------------------------------------------------------------
  const c87 = runningChrome(pQ3d2, '<b>Colour-Annotated Model (7 of 7)</b>', 'Q3(d) Part 2 of 2 · 16+4 SPaG', P.kt[4].main);
  pages.push(`
  <section class="page ${c87.sideCls} cf-page" data-page="${pQ3d2}" data-kind="exam-model" style="--c:${P.kt[4].main};">
    <header class="vh" style="--c:${P.kt[4].main};">
      <div class="vh-main">
        <div class="vh-kt">Paper 3 Section B &middot; Grade 8–9 Worked Model (Facing Spread) &middot; Q3(d) Continued</div>
        <h1>Model Answer: Q3(d) Part 2 &mdash; Int 1 &amp; Final Verdict</h1>
        <div class="vh-q">Notice how Interpretation 1 is weighed fairly, tested for limits, and tied straight back to the opening verdict.</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill"><b>4/4</b><span>SPaG</span></div>
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml(P.kt[4].main)}
      <div class="c-inner wng-mod-inner" style="gap:9px;">
        <div class="wm-p85-grid">
          <div class="wm-prose wm-prose-essay wm-p85-cell">
            <div class="wm-sec-tag">EVALUATING INTERPRETATION 1 (COUNTER-VIEW)</div>
            <p>In contrast, Interpretation 1 places force and indoctrination at the heart of Nazi policy. <mark class="hl-p">Its stark, forceful tone in phrases like &ldquo;rigid compulsion&rdquo;, &ldquo;crush independent thought&rdquo;, and &ldquo;drilled relentlessly&rdquo; focuses firmly on laws and classrooms rather than leisure.</mark></p>
          </div>
          <div class="wm-call" style="--cc:#5B2349;--cw:#FAF0F6;">
            <b>Balanced HOW Analysis</b>
            <p>Quotes Interpretation 1&rsquo;s stark wording (&ldquo;rigid compulsion&rdquo;, &ldquo;crush independent thought&rdquo;) directly against Interpretation 2&rsquo;s upbeat tone.</p>
          </div>

          <div class="wm-prose wm-prose-essay wm-p85-cell">
            <p>Strong evidence backs this darker picture. <mark class="hl-y">As Source C records in December 1936, the Hitler Youth Law sought to place all German youth inside state ranks, and a March 1939 decree made membership legally compulsory, pushing numbers close to eight million. At the same time, around ninety-seven per cent of teachers joined the Nazi Teachers&rsquo; League, while biology taught racial theories, history taught resentment of the 1918 defeat and glorified Germany&rsquo;s military past and rebirth, and physical education rose sharply to prepare boys for military service.</mark></p>
          </div>
          <div class="wm-call" style="--cc:#8C5319;--cw:#FDF5EC;">
            <b>Education + Youth Breadth</b>
            <p>Covers <i>both</i> youth groups (Dec 1936, Mar 1939, ~8m) <i>and</i> schooling (97% Nazi Teachers&rsquo; League, biology, history, PE).</p>
          </div>

          <div class="wm-prose wm-prose-essay wm-p85-cell">
            <p><mark class="hl-g">However, Interpretation 1 goes slightly too far by implying total obedience, because working-class Edelweiss Pirates mocked patrols and middle-class Swing Youth played banned American jazz in defiance of the regime.</mark></p>
          </div>
          <div class="wm-call" style="--cc:#3F4D36;--cw:#F3F6F0;">
            <b>Tests Int 1&rsquo;s Limit Too</b>
            <p>Adding Edelweiss Pirates &amp; Swing Youth proves neither interpretation is treated as 100% absolute.</p>
          </div>

          <div class="wm-prose wm-prose-essay wm-p85-cell wm-p85-verdict">
            <div class="wm-sec-tag">FINAL SUSTAINED VERDICT</div>
            <p><mark class="hl-b">Overall, I only partly agree with Interpretation 2. Appealing activities certainly opened the door for Nazi youth groups in the mid-1930s, explaining why millions joined willingly before 1939. Yet Interpretation 1 better explains the lasting grip of Nazi youth policy, because compulsory laws, banned rival clubs, and indoctrinated schooling ensured young Germans stayed under regime control even when the fun disappeared.</mark></p>
          </div>
          <div class="wm-call" style="--cc:#1E4D6B;--cw:#EEF5F9;">
            <b>Sustained Verdict</b>
            <p>Echoes the opening criterion (<i>opening the door vs lasting grip</i>) — locking in full Level 4 judgement right through the final sentence.</p>
          </div>
        </div>

        <div class="wng-l4-check">
          <div class="wng-l4-hd">LEVEL 4 Q3(d) SELF-CHECK (15–16 / 16 CONTENT MARKS)</div>
          <div class="wng-l4-row">
            <span>&#9745; Balanced &ldquo;how far&rdquo; verdict stated first &amp; echoed last</span>
            <span>&#9745; Evaluates <b>both</b> Int 2 &amp; Int 1 with dated own knowledge</span>
            <span>&#9745; Explains <b>HOW</b> tone &amp; selection shape each view</span>
            <span>&#9745; Zero NOP critique / zero parentheses inside essay</span>
          </div>
        </div>

        <div class="wng-spag-mini">
          <div class="wng-spag-hd">+4 SPaG CHECKLIST &mdash; HOW THIS ESSAY (423 WORDS, ZERO PARENTHESES) SECURES 4/4</div>
          <div class="wng-spag-mini-grid">
            <div><b>1. Spelling:</b> <i>indoctrination, compulsory, League of German Maidens, Edelweiss Pirates, physical education.</i></div>
            <div><b>2. Capitals &amp; Grammar:</b> Consistent past tense, clean commas, capitals for <i>Hitler Youth Law</i> &amp; <i>Nazi Teachers&rsquo; League</i>.</div>
            <div><b>3. Specialist Terms:</b> <i>Swing Youth, recreation, defiance, obedience, military service, racial theories.</i></div>
          </div>
        </div>

        <div class="wng-ex-note wng-ex-note-lt" style="background:#FAF7F0;border-left-color:#14233C;color:#14233C;">
          <b style="color:#14233C;">Next Section &rarr; Fillable Visual Timeline (pp.&nbsp;90–93):</b> Rebuild all four Key Topics chronologically from memory using the Word Banks on each page.
        </div>
        ${c87.ftr}
      </div>
    </div>
  </section>`);

  return pages;
}

// =========================================================================
// MAIN CONFIG EXPORT
// =========================================================================
export const WEIMAR_COLOUR_CONFIG = {
  unitId: 'weimar_nazi_germany',
  slug: 'weimar-nazi-germany',
  editionId: 'HS-CRB-WNG-COLOUR-96P-V4',
  versionLabel: 'v4',
  designTheme: 'C',
  interiorBleed: true,
  paperType: 'p3',
  pageCount: 96,
  examPageCount: 10,
  expectedQuizQs: 80,
  quizPageCount: 8,
  answerKeyPageCount: 2,
  uploadSheetFile: 'KDP_UPLOAD_SHEET_WEIMAR_COLOUR_96P_V4.md',
  fileBase: 'HistoryStep-Weimar-Colour-Active-Recall-KDP',
  spineText: '', // 92p = 5.26 mm spine — unlettered navy spine keeps KDP margins spotless!
  omitStatutoryImpartiality: true,
  p2ImprintImpartial: false,
  keyFiguresNoun: 'Figures',
  compactSourceQrUrl: true,
  whosWhoRunLeft: '<b>Who&rsquo;s Who Portrait Gallery</b>',
  provSpacePages: true,
  recallDatesLabel: '3 MUST-KNOW FIGURES & FACTS FROM THIS TOPIC',
  p79RoutineMidHighlight: 'No peeking at the left page!',
  quizScoreHalfRight: ({ displayBadge, qStartNum, qEndNum }) => `Q${Math.max(1, qStartNum - 10)}–${qEndNum} · ${displayBadge} Score ___/20`,
  lookInsidePages: { v1: 6, map: 9, blurt: 86 },
  lookInsideRotateMap: true,
  lookInsideLabels: ['Full-Colour Topic Page', '1919–23 Giant Atlas Map', 'Grade 8–9 Model Answer'],
  previewShotPages: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 20, 23, 25, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 68, 69, 70, 78, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 93, 94, 95, 96],

  // Combined Title + ": " + Subtitle = 68 + 2 + 74 = 144 chars (strictly <= 148!)
  title: 'For Edexcel GCSE History: Weimar & Nazi Germany 1918–39 Guide & Workbook',
  coverTitle: 'Weimar & Nazi Germany',
  coverYears: '1918–1939',
  subtitle: 'Paper 3 (1HI0/31): Colour Notes, Active Recall, Mock Exam & Grade 9 Models',
  seriesName: 'HistoryStep GCSE Visual Revision & Active Recall Series',
  boardPill: 'For Edexcel GCSE · Paper 3 (1HI0/31)',
  boardEyebrow: 'Independent GCSE History Visual Revision & Active Recall Book · For Edexcel 1HI0/31 (2026+)',
  coverStrap: 'VISUAL REVISION, ACTIVE RECALL & PAPER 3 MODELS',
  coverImage: 'images/weimar_nazi_germany/kdp_cover_reichstag_proclamation_1918.jpg',
  coverBrighten: true,
  coverPhotoPos: 'centre',
  frontCoverCaption: 'Crowds outside the Reichstag, Berlin (9 November 1918)',
  coverBoardBar: 'For Edexcel GCSE (9–1) History',
  coverExamPill: 'Paper 3 · 1HI0/31',
  coverTypeBadge: 'All-in-One Colour Guide · Recall · Models',
  coverSteps: [
    ['1. Revise', 'Colour Notes & 3 Giant Maps'],
    ['2. Recall', '16 Write-In Recall Spreads'],
    ['3. Master', '7 Colour-Annotated Models'],
  ],
  coverFootBold: 'Revise · Recall · Master Paper 3',
  coverFootSub: '96 Full-Colour Pages · Active Recall & Grade 8–9 Models · Paper 3 (1HI0/31)',
  stepAccents: ['#5EA3C7', '#E09F5A', '#F6CF78'],
  coverEras: [
    ['1918–1929', 'Weimar Republic'],
    ['1919–1933', 'Hitler’s Rise'],
    ['1933–1939', 'Nazi Control'],
    ['1933–1939', 'Daily Life'],
  ],
  p1Pillars: [
    ['Part 1 · Full Colour', '16 Visual Pages + 3 Giant Maps'],
    ['Part 2 · Write-In Recall', '16 Recall Spreads + Audio QRs'],
    ['Part 3 · Exam Masterclass', '80 Qs + 7 Annotated Models'],
  ],
  p1EraCards: [
    {
      ktNum: 1, dates: 'Key Topic 1 · 1918–1929', title: 'Weimar Republic',
      bullets: [
        'Revolution, Constitution & Versailles',
        '1919–23 uprisings & hyperinflation',
        'Stresemann, Dawes & Locarno Pact',
        'Society, women & Weimar culture',
      ],
    },
    {
      ktNum: 2, dates: 'Key Topic 2 · 1919–1933', title: 'Hitler’s Rise',
      bullets: [
        'DAP, 25 Points & early SA',
        'Munich Putsch & lean years',
        '1929 Crash & mass unemployment',
        '1932 votes & January 1933 deal',
      ],
    },
    {
      ktNum: 3, dates: 'Key Topic 3 · 1933–1939', title: 'Nazi Control',
      bullets: [
        'Reichstag Fire & Enabling Act',
        'Police state: SS, Gestapo & courts',
        'Propaganda, rallies & Churches',
        'Youth & Church opposition',
      ],
    },
    {
      ktNum: 4, dates: 'Key Topic 4 · 1933–1939', title: 'Life in Germany',
      bullets: [
        'Policies on women & the family',
        'Hitler Youth, BDM & schooling',
        'Work, DAF & living standards',
        'Persecution & Kristallnacht (1938)',
      ],
    },
  ],

  kdpKeywords: [
    'blurting active recall exam practice questions',
    'edexcel option 31 interpretations source utility',
    'paper 3 past papers practice mocks answers',
    'knowledge organiser timeline key terms flashcards',
    'year 10 year 11 grade 8 grade 9 model essays',
    'colour study guide audio podcasts parent check',
    '9-1 specification 2026 2027 2028 summer exams',
  ],
  uploadPrices: [
    [9.99, ' *(Recommended Launch — £2.55 net)*'],
    [10.99, ' *(Post-25 Reviews Peak — £3.15 net)*'],
    [11.99, ''],
  ],
  amazonDescriptionHtml: `<p><b>Updated for 2026+ Edexcel Paper 3 (1HI0/31 · Issue 6). Stop passive highlighting &mdash; turn every 10-minute session into active recall.</b></p>
<p><b>All-in-One Value:</b> Replaces a separate revision guide, write-in workbook, mock paper &amp; audio app inside one <b>96-page full-colour 8.5 &times; 11 in paperback</b>.</p>
<ul>
  <li><b>Visual Notes &amp; 3 Giant Atlas Maps (pp. 6&ndash;33):</b> 16 topic pages (1918&ndash;39), 3 rotated full-page maps placed beside their notes, 4 Visual Focus pages, Election Data, Treaties, German Terms &amp; 16 colour portraits.</li>
  <li><b>16 Facing Active Recall Spreads + 5-Min Parent Check (pp. 36&ndash;67):</b> Hold the left-hand <b>1-Min Recall Key</b> (no History degree needed) while your teenager writes or speaks on 8.5&nbsp;mm lines, then green-pen gaps together.</li>
  <li><b>80-Q Quiz + Instant Fix-It Check (pp. 70&ndash;79):</b> Quick-fire questions across Key Topics 1&ndash;4 with phone <b>Mark &amp; Fix</b> QR self-marking plus a bolded 2-page Answer Key.</li>
  <li><b>Paper 3 Mock Paper, 7 Annotated Models &amp; Timeline (pp. 80&ndash;93):</b> Q3(b) vs Q3(c) Bridge, full Mock Exam Paper (Sources A&ndash;C &amp; Interpretations 1&ndash;2), 7 colour-annotated Grade 8&ndash;9 models (Q1, Q2a/b, Q3a&ndash;d + SPaG) &amp; 4-page Fillable Timeline with 90-Minute Exam Clock.</li>
  <li><b>British Two-Voice Studio Audio:</b> Scan inside with any phone camera for topic recaps, guided museum source audio tours &amp; mind maps &mdash; no app, login, or subscription.</li>
</ul>
<p><b>More in the HistoryStep Edexcel Series:</b> Medicine in Britain (Paper 1), The Cold War (Paper 2), Conflict in the Middle East (Paper 2) &amp; Early Elizabethan England (Paper 2).</p>
<p><b>Independent study guide aligned to Edexcel GCSE (9&ndash;1) History, Paper 3 Option 31 (1HI0/31, 1918&ndash;39);</b> not endorsed by Pearson Education Ltd. <b>Genuine museum photographs and crisp custom historical maps (zero AI artwork).</b></p>`,

  backCoverSpec: 'FOR EDEXCEL GCSE (9–1) HISTORY · 1918–1939',
  backCoverSub:
    'A calm, structured 96-page full-colour revision guide covering Weimar and Nazi Germany (1918–39) — combining visual topic pages, active recall spreads, 3 giant full-page historical atlas maps, and 7 colour-annotated Grade 8–9 Paper 3 model answers.',
  backCoverDisclaimer:
    'Independent publication by HistoryStep. Not endorsed by, sponsored by, or affiliated with Pearson Education Ltd or Edexcel. Cover: Crowds outside the Reichstag, Berlin (9 November 1918), U.S. National Archives NAID 31478581.',
  backCoverBenefits: [
    '<b>1. Visual Revision Guide + 3 Giant Atlas Maps:</b> 16 full-colour topic pages with Open Lesson QRs, 6 Key Terms, Quick Story Audio QRs, 3 full-page historical atlas maps, 4 Visual Focus pages, Election Data, Treaties, German Terms (updated to the current Edexcel specification) &amp; 16 portraits.',
    '<b>2. 16 Facing Write-In Recall Spreads:</b> Every left-hand 1-minute recall summary sits opposite a spacious 8.5&nbsp;mm write-in sheet. Cover the left page, recall facts written or aloud using free British Studio Audio QRs, then fix gaps in green pen.',
    '<b>3. Paper 3 Exam Masterclass &amp; 7 Colour-Annotated Models:</b> Quick-Map with Q3(b) vs Q3(c) Bridge, full Paper 3 Mock Exam Paper (full sources &amp; questions), 7 full Grade 8–9 model answers (Q1, Q2a, Q2b, Q3a–d), 80 quiz Qs + Key &amp; 4-page Fillable Timeline.',
  ],
  backCoverQrText: 'Scan to hear all 16 two-voice 1-minute audio recaps and explore extra free practice at',
  backCoverSeriesText: 'More Full-Colour GCSE Visual Revision & Active Recall Guides (Medicine · Cold War · Middle East · Elizabeth)',
  companionMockNote:
    'Scan the free QR code on p. 95 — or visit historystep.co.uk/?unit=weimar_nazi_germany — for British Studio Audio recaps, interactive 5-Ring Mind Maps, and an extra free unseen Paper 3 inside Mock Review Studio with zero logins.',

  // p. 2 v2 Illustrated Journey: short, scannable checklist bullets (<= ~48 chars each)
  p2StepBullets: [
    ['<b>16</b> colour topic pages (1918–1939)', '<b>3</b> full-page maps &amp; 4 focus pages', 'Open Lesson &amp; <b>Quick Story Audio</b> QRs', 'Election Data (p. 29) &amp; 16 portraits (pp. 32–33)'],
    ['Cover the left-hand <b>Recall Key</b>', 'Write <b>3 facts</b> per pillar from memory', 'Or scan the <b>Audio QR</b> &amp; say it aloud', 'Uncover, then fix gaps in <b>green pen</b>'],
    ['<b>80</b> quiz Qs + <b>Mark &amp; Fix</b> QRs', 'Paper 3 mock paper (pp. 81–82)', '<b>7</b> colour-annotated Grade 8–9 models', '4-page fillable timeline (pp. 90–93)'],
  ],
  p2Steps: [
    [
      'Part 1 — 16 Visual Pages, 3 Giant Maps & Reference Dossier (Pages 6–33)',
      'Study all <b>16 colour topic pages</b> (1918–1939) with uncropped archival photographs, balanced viewpoints, 6 Key Terms, Quick Story Audio QRs, <b>3 rotated full-page GIS Atlas maps</b>, and <b>4 bespoke Visual Focus pages</b>. Finish with Election Data (p. 29), 14 Treaties &amp; Laws (p. 30), 14 German Terms + June 2026 Erratum (p. 31), and 16 portraits (pp. 32–33).',
    ],
    [
      'Part 2 — 16 Facing Active Recall Spreads (Pages 36–67)',
      'Every spread pairs a <b>Left-Hand 1-Min Recall Key</b> with a matching <b>Right-Hand 1-Min Recall Sheet</b>. Cover the left page, write 3 facts per pillar on spacious 8.5&nbsp;mm lines — OR scan the top-right <b>1-MIN AUDIO QR</b> and say them out loud — then uncover immediately to check and fix every gap in <b>green pen</b>.',
    ],
    [
      'Part 3 — 80 Quiz Questions, Paper 3 Masterclass & Fillable Timeline (Pages 70–93)',
      'Test all <b>80 Quick-Fire Retrieval Questions</b> (pp. 70–77) with the compact 2-page Answer Key (pp. 78–79), attempt the full <b>Paper 3 Mock Exam Paper</b> in your exercise book (pp. 81–82), learn from <b>7 colour-annotated Grade 8–9 models</b> (pp. 83–89), and complete the 4-page Fillable Timeline (pp. 90–93).',
    ],
  ],
  p2RulesHeading: 'Three Golden Rules for Top-Band Paper 3 Writing',
  p2Rules: [
    ['1. Stay Strictly in 1918–1939', 'Paper 3 ends at September 1939. Do not write about wartime battles or post-1939 events in Weimar and Nazi Germany answers.'],
    ['2. Name Exact Laws & People', 'Write <i>Enabling Act (Mar 1933)</i>, <i>Nuremberg Laws (Sep 1935)</i>, <i>Stresemann</i>, <i>Papen</i>, and <i>Niem&ouml;ller</i> accurately.'],
    ['3. Separate Sources & Views', 'Judge contemporary Sources A–C for inference and utility (AO3); evaluate modern Interpretations 1 &amp; 2 for difference, evidence weight, and tone (AO4).'],
  ],
  p2ImprintBoard:
    '<b>Independent Publication Notice (UK TMA 1994 s.11(2)(c)):</b> Aligned to Pearson Edexcel GCSE (9–1) History Paper 3 Modern Depth Study, Option 31 (1HI0/31), 2026+ revised specification (Issue 6 Erratum, 1 hr 30 mins, 52 marks including 4 SPaG on Q3d). Independent study guide; not endorsed by, sponsored by, or affiliated with Pearson Education Ltd or Edexcel.',

  p4RunTitle: 'Master Timeline (1918–1939)',
  p4Kicker: 'Chronological Spine · German Revolution to September 1939',
  p4Title: 'Master Timeline, 1918–1939',
  p4Legend: ['KT 1 · Weimar (1918–29)', 'KT 2 · Rise (1919–33)', 'KT 3 · Control (1933–39)', 'KT 4 · Life (1933–39)'],
  p4KtOfYear: (d) => {
    const m = String(d).match(/\d{4}/);
    const yr = m ? parseInt(m[0], 10) : 1918;
    return yr <= 1929 ? 1 : yr <= 1932 ? 2 : 3;
  },
  // p. 4 v2 Colour Spine: gold-star turning points (must match timeline dates exactly)
  p4Stars: ['28 Jun 1919', 'Aug–Nov 1923', 'Oct 1929', '30 Jan 1933', '23 Mar 1933', '30 Jun 1934', '15 Sep 1935', '9–10 Nov 1938'],
  timeline: [
    ['9 Nov 1918', 'Kaiser Wilhelm II abdicates; Republic proclaimed', 1],
    ['10–11 Nov 1918', 'Ebert–Groener Pact (10 Nov) & Armistice (11 Nov)', 1],
    ['Jan 1919', 'Spartacist Uprising crushed by Freikorps', 1],
    ['28 Jun 1919', 'Treaty of Versailles signed (Diktat)', 1],
    ['11 Aug 1919', 'Weimar Constitution signed by President Ebert', 1],
    ['Sep 1919', 'Hitler joins tiny German Workers’ Party (DAP)', 2],
    ['Feb 1920', 'NSDAP Twenty-Five Point Programme launched', 2],
    ['Mar 1920', 'Kapp Putsch halted by Berlin general strike', 1],
    ['Jul 1921', 'Hitler ousts Drexler to lead NSDAP', 2],
    ['Jan 1923', 'French & Belgian troops occupy the Ruhr', 1],
    ['Aug–Nov 1923', 'Stresemann Chancellor; Rentenmark ends inflation', 1],
    ['8–9 Nov 1923', 'Munich Putsch fails; Hitler arrested', 2],
    ['Apr 1924', 'Dawes Plan delivers 800m gold marks US loans', 1],
    ['Dec 1924', 'Hitler freed from Landsberg (after drafting Mein Kampf)', 2],
    ['Oct 1925', 'Locarno Pact guarantees western borders', 1],
    ['Feb 1926', 'Bamberg Conference unites NSDAP under Hitler', 2],
    ['Sep 1926', 'Germany joins the League of Nations', 1],
    ['May–Aug 1928', 'NSDAP wins 2.6% (12 seats); Kellogg–Briand (Aug)', 1],
    ['Oct 1929', 'Stresemann dies; Wall Street Crash hits US loans', 2],
    ['Sep 1930', 'NSDAP surges to 107 seats (18.3%) in elections', 2],
    ['Jul–Nov 1932', 'NSDAP hits 230 seats (Jul), drops to 196 (Nov)', 2],
    ['30 Jan 1933', 'Hindenburg appoints Hitler Chancellor', 2],
    ['27–28 Feb 1933', 'Reichstag Fire & Emergency Decree', 3],
    ['23 Mar 1933', 'Enabling Act passed (444–94) in Kroll Opera', 3],
    ['1 Apr 1933', 'Nationwide boycott of Jewish shops & businesses', 4],
    ['Jul 1933', 'Rival parties banned; Concordat signed', 3],
    ['30 Jun 1934', 'Night of the Long Knives purges Röhm & SA', 3],
    ['2 Aug 1934', 'Hindenburg dies; Army swears oath to Hitler', 3],
    ['15 Sep 1935', 'Nuremberg Race Laws strip citizenship', 4],
    ['Aug–Dec 1936', 'Berlin Olympics; Hitler Youth Law (1 Dec)', 4],
    ['9–10 Nov 1938', 'Kristallnacht pogrom across Germany & Austria', 4],
    ['Mar 1939', 'Compulsory Hitler Youth membership law', 4],
  ],

  p5Title: 'The Weimar & Nazi Germany Story Map (1918–1939)',
  p5Subtitle: 'Follow the four colour tracks from the 1918 revolution to September 1939 — tracking how instability turned into dictatorship.',
  p5StoryRoute4: {
    kicker: 'Big-Picture Story Route · 12 Connected Turning Points (1918–1939)',
    legend: ['KT 1: Weimar (1918–29)', 'KT 2: Rise (1919–33)', 'KT 3: Control (1933–39)', 'KT 4: Life (1933–39)'],
    tracks: [
      'KEY TOPIC 1 · WEIMAR REPUBLIC (1918–1929)',
      'KEY TOPIC 2 · HITLER’S RISE TO POWER (1919–1933)',
      'KEY TOPIC 3 · NAZI CONTROL & DICTATORSHIP (1933–1939)',
      'KEY TOPIC 4 · LIFE IN NAZI GERMANY (1933–1939)',
    ],
    startLabel: '1918',
    endTop: 'SEP 1939',
    endSub: 'EXAM END',
    interchanges: [
      'CARRIED OVER: Anger, weak coalitions & US loans ↓',
      '↓ CARRIED OVER: Emergency decrees & elite miscalculation',
      'CARRIED OVER: Fear, censorship & total state reach ↓',
    ],
    footnote: 'Paper 3 constantly tests causal links across these four tracks — remember the specification stops strictly at September 1939.',
    stops: [
      ['1918–1919', 'Birth & Flaws', ['Abdication & Constitution', 'Versailles & Article 48']],
      ['1919–1923', 'Early Crises', ['Spartacists & Kapp Putsch', 'Ruhr & hyperinflation']],
      ['1924–1929', 'Fragile Recovery', ['Rentenmark, Dawes & Locarno', 'Culture & US loan risk']],
      ['1919–1928', 'Putsch & Lean Years', ['DAP, 25 Points & Munich', 'Bamberg reforms (1926)']],
      ['1929–1932', 'Depression Surge', ['6m jobless; KPD fears', '107 → 230 → 196 seats']],
      ['JAN 1933', 'Backstairs Deal', ['Schleicher deadlock', 'Papen & Hindenburg deal']],
      ['1933–1934', 'Dictatorship', ['Reichstag Fire & Enabling', 'Long Knives & Army Oath']],
      ['1933–1939', 'Police & Media', ['SS, Gestapo & camps', 'Goebbels, rallies & Churches']],
      ['1933–1939', 'Opposition Limits', ['Confessing Church stood out', 'Edelweiss & Swing Youth']],
      ['1933–1939', 'Women & Youth', ['Marriage loans vs work need', 'Hitler Youth, BDM & schools']],
      ['1933–1939', 'Work & Workers', ['RAD, autobahns & arms', 'DAF, KdF & hidden jobless']],
      ['1933–1939', 'Persecution', ['1933 boycott; Nuremberg 35', 'Kristallnacht (Nov 1938)']],
    ],
  },
  p5BarLeft: '<b>PAPER 3 AT A GLANCE (2026+):</b> 1 hr 30 mins &middot; 52 marks (48 + 4 SPaG) &middot; 30% of GCSE &middot; <b style="color:#fff;">Sources + Interpretations</b>',
  p5BarRight: 'Q1 (4m) &middot; Q2a/b (12m) &middot; Q3a (8m) &middot; Q3b/c (4+4m) &middot; Q3d (16+4m)',
  quizScoreboard: [
    ['Key Topic 1 (pp. 70–71)', 'var(--kt1)'],
    ['Key Topic 2 (pp. 72–73)', 'var(--kt2)'],
    ['Key Topic 3 (pp. 74–75)', 'var(--kt3)'],
    ['Key Topic 4 (pp. 76–77)', 'var(--kt4)'],
  ],

  specChecklist: {
    totalPts: 27,
    boardLine: 'Aligned to Edexcel 1HI0/31 (2026+ Issue 6)',
    subtitle: 'Circle R (re-read), A (practise), or G (exam-ready) — 27 checkpoints covering all 35 specification bullets.',
    startHereHtml: '<b>Start Here:</b> Master Timeline (<b>p.&nbsp;4</b>) &middot; Story Map &amp; Quiz Scoreboard (<b>p.&nbsp;5</b>) &middot; Paper 3 Exam Masterclass (<b>pp.&nbsp;80–89</b>).',
    mapBarRight: 'Maps: pp. 7, 9, 20 &middot; Focus: pp. 12, 17, 23, 28 &middot; Reference: pp. 29–33 &middot; Recall: pp. 36–67 &middot; Quiz: pp. 70–79 &middot; Exam: pp. 80–89 &middot; Timeline: pp. 90–93',
    groups: [
      {
        ktNum: 1,
        heading: 'Key Topic 1 · The Weimar Republic',
        years: '1918–29',
        rightMeta: '9 Checkpoints · Circle R / A / G',
        clusters: [
          {
            code: '1.1', label: 'Origins, 1918–19', alt: false,
            rows: [
              { text: 'End of war: political unrest, Kaiser’s abdication, armistice & new republic', topicIds: ['lesson_1_1'] },
              { text: 'Strengths & weaknesses of the new Weimar Constitution (PR & Article 48)', topicIds: ['lesson_1_1'], extraRef: 'VF 1 p. 12' },
            ],
          },
          {
            code: '1.2', label: 'Challenges, 1919–23', alt: true,
            rows: [
              { text: 'Early unpopularity (‘stab in the back’ & Treaty of Versailles terms)', topicIds: ['lesson_1_2'] },
              { text: 'Challenges from Left & Right: Spartacists, Freikorps & Kapp Putsch', topicIds: ['lesson_1_2'] },
              { text: '1923 crisis: hyperinflation & French occupation of the Ruhr', topicIds: ['lesson_1_2'], extraRef: 'Map p. 9' },
            ],
          },
          {
            code: '1.3', label: 'Recovery, 1924–29', alt: false,
            rows: [
              { text: 'Economic recovery: Stresemann, Rentenmark, Dawes, Young & US loans', topicIds: ['lesson_1_3'] },
              { text: 'International acceptance: Locarno Pact & League of Nations entry', topicIds: ['lesson_1_3'] },
            ],
          },
          {
            code: '1.4', label: 'Society, 1924–29', alt: true,
            rows: [
              { text: 'Changes in the standard of living & position of women (work, politics, leisure)', topicIds: ['lesson_1_4'] },
              { text: 'Cultural changes: architecture, art & the cinema', topicIds: ['lesson_1_4'] },
            ],
          },
        ],
      },
      {
        ktNum: 2,
        heading: 'Key Topic 2 · Hitler’s Rise to Power',
        years: '1919–33',
        rightMeta: '6 Checkpoints · Circle R / A / G',
        clusters: [
          {
            code: '2.1', label: 'Early Party, 1919–22', alt: false,
            rows: [
              { text: 'Joining DAP, setting up Nazi Party, 25-Point Programme & SA', topicIds: ['lesson_2_1'] },
            ],
          },
          {
            code: '2.2', label: 'Putsch & Lean Years', alt: true,
            rows: [
              { text: 'Munich Putsch (reasons, events, consequences) & Mein Kampf', topicIds: ['lesson_2_2'] },
              { text: 'Limited support (1924–28) & reorganisation (including Bamberg Conference 1926)', topicIds: ['lesson_2_2'] },
            ],
          },
          {
            code: '2.3', label: 'Growth, 1929–32', alt: false,
            rows: [
              { text: 'Unemployment causes/impact & growth of Communist Party (KPD)', topicIds: ['lesson_2_3'] },
              { text: 'Growth of Nazi support: Hitler’s appeal, propaganda & role of the SA', topicIds: ['lesson_2_3'], extraRef: 'VF 2 p. 17' },
            ],
          },
          {
            code: '2.4', label: 'Chancellor, 1932–33', alt: true,
            rows: [
              { text: '1932 Presidential & Reichstag elections; roles of Hindenburg & von Papen', topicIds: ['lesson_2_4'] },
            ],
          },
        ],
      },
      {
        ktNum: 3,
        heading: 'Key Topic 3 · Nazi Control & Dictatorship',
        years: '1933–39',
        rightMeta: '6 Checkpoints · Issue 6 Erratum',
        clusters: [
          {
            code: '3.1', label: 'Dictatorship, 1933–34', alt: false,
            rows: [
              { text: 'Reichstag Fire, Enabling Act & banning of rival parties & trade unions', topicIds: ['lesson_3_1'] },
              { text: 'Röhm/SA threat, Night of the Long Knives, Hindenburg’s death & army oath', topicIds: ['lesson_3_1'] },
            ],
          },
          {
            code: '3.2', label: 'Police State', alt: true,
            rows: [
              { text: 'Gestapo, SS, concentration camps & Nazi control of the legal system', topicIds: ['lesson_3_2'], extraRef: 'Map p. 20' },
            ],
          },
          {
            code: '3.3', label: 'Attitudes & Churches', alt: false,
            rows: [
              { text: 'Goebbels, censorship, media, rallies, Berlin Olympics (1936) & culture/arts', topicIds: ['lesson_3_3'] },
              { text: 'Attempts to control Churches: Concordat & Reich Church (June 2026 Erratum)', topicIds: ['lesson_3_3'], extraRef: 'VF 3 p. 23' },
            ],
          },
          {
            code: '3.4', label: 'Opposition', alt: true,
            rows: [
              { text: 'Scale of support; opposition from Churches (Niemöller) & youth (Pirates/Swing)', topicIds: ['lesson_3_4'] },
            ],
          },
        ],
      },
      {
        ktNum: 4,
        heading: 'Key Topic 4 · Life in Nazi Germany',
        years: '1933–39',
        rightMeta: '6 Checkpoints · Circle R / A / G',
        clusters: [
          {
            code: '4.1', label: 'Women', alt: false,
            rows: [
              { text: 'Nazi views on women & family; marriage, employment & appearance policies', topicIds: ['lesson_4_1'] },
            ],
          },
          {
            code: '4.2', label: 'The Young', alt: true,
            rows: [
              { text: 'Hitler Youth, League of German Maidens (BDM) & education/teachers', topicIds: ['lesson_4_2'], extraRef: 'Q3 p. 82' },
            ],
          },
          {
            code: '4.3', label: 'Work & Standards', alt: false,
            rows: [
              { text: 'Labour service, autobahns, rearmament & invisible unemployment', topicIds: ['lesson_4_3'] },
              { text: 'Standard of living: Labour Front (DAF), Strength Through Joy & Beauty of Labour', topicIds: ['lesson_4_3'] },
            ],
          },
          {
            code: '4.4', label: 'Persecution', alt: true,
            rows: [
              { text: 'Racial beliefs & treatment of Slavs, Roma & Sinti, gay men & disabled people', topicIds: ['lesson_4_4'] },
              { text: 'Jewish persecution: 1933 boycott, Nuremberg Laws & Kristallnacht (1938)', topicIds: ['lesson_4_4'], extraRef: 'VF 4 p. 28' },
            ],
          },
        ],
      },
    ],
  },

  quizBadgeColors: {
    'KT 1': { main: '#1E4D6B', wash: '#EEF5F9', border: '#B3D1E2' },
    'KT 2': { main: '#8C5319', wash: '#FDF5EC', border: '#E8C69F' },
    'KT 3': { main: '#5B2349', wash: '#FAF0F6', border: '#DEC0D3' },
    'KT 4': { main: '#3F4D36', wash: '#F3F6F0', border: '#C5D2BC' },
  },
  quizDisplayBadges: ['KT 1', 'KT 2', 'KT 3', 'KT 4'],
  quizDisplayTitles: [
    'The Weimar Republic (1918–1929)',
    'Hitler’s Rise to Power (1919–1933)',
    'Nazi Control & Dictatorship (1933–1939)',
    'Life in Nazi Germany (1933–1939)',
  ],
  quizKeyLabels: [
    'KT 1 · Weimar Republic (1918–29)',
    'KT 2 · Hitler’s Rise (1919–33)',
    'KT 3 · Nazi Control (1933–39)',
    'KT 4 · Life in Germany (1933–39)',
  ],
  quizKeySub: ['KT 1 & KT 2 (40 Answers)', 'KT 3 & KT 4 (40 Answers)'],
  quizKeyHeadings: [
    'Answer Key: KT 1 & KT 2 (Questions 1–40)',
    'Answer Key: KT 3 & KT 4 (Questions 41–80)',
  ],
  finalRecallColLabel: 'FINAL 1-SENTENCE JUDGEMENT (1918–1939)',

  recapPatches: [
    [/Concordat & Reich Church/gi, 'Concordat & Reich Church (June 2026: KT 3.3)'],
    [/Enabling Act Was the Legal Hinge/gi, 'Enabling Act Was the Legal Turning Point'],
    [/\bGoebbels['’](?!s\b)/g, 'Goebbels’s'],
    [/\bcouldn['’]t\b/g, 'could not'],
    [/\bU\.S\./g, 'US'],
    [/\b6M\b/g, '6 million'],
    [/\b300k\b/g, '300,000'],
    [/\bWages up 25%\b/g, 'Hourly wages up ~25%'],
    [/\b1,000\+ synagogues\b/gi, '267+ synagogues burnt (1,000+ damaged)'],
    [/burned over a thousand synagogues/gi, 'saw over 267 synagogues burnt (with over a thousand damaged)'],
    [/Zero majority and angry Junkers/g, 'Zero Majority and Angry Junkers'],
  ],
  applyRecapPatchesToVerdict: true,

  // Weimar-scoped Recall corrections ($0.00 TTS cost, zero edits to data/rapid_recap/)
  patchRecapObject: (recap, id) => {
    if (id === 'lesson_1_1') {
      if (recap.judgement) {
        recap.judgement.sub = 'Flawed rules weakened Weimar; defeat tainted it.';
      }
    }
    if (id === 'lesson_4_3' && recap.judgement) {
      recap.judgement.sub = 'Jobs ended 1932 poverty, yet “guns over butter” squeezed living standards and freedom.';
    }
    if (id === 'lesson_1_2') {
      if (recap.nodes?.[0]) {
        recap.nodes[0].spoken = 'First, the Treaty of Versailles sparked unpopularity, imposing the war guilt clause, £6.6 billion in reparations, and costing Germany 13 per cent of its land.';
      }
      if (recap.nodes?.[1]) {
        recap.nodes[1].spoken = 'Second, post-war political extremism drove the communist 1919 Spartacist rising, the right-wing 1920 Kapp Putsch, and over 350 political murders.';
      }
      if (recap.nodes?.[2]) {
        if (recap.nodes[2].chips?.[0]) recap.nodes[2].chips[0] = 'French & Belgian troops in Ruhr';
        recap.nodes[2].spoken = 'Third, 60,000 French and Belgian troops occupied the Ruhr in 1923, while printing money left marks worthless and wiped out middle-class savings.';
      }
      if (recap.judgement) {
        recap.judgement.headline = '1923 Hyperinflation Broke Trust';
        recap.judgement.sub = 'Versailles lit anger; economic ruin hit homes.';
      }
    }
    if (id === 'lesson_2_1') {
      if (recap.nodes?.[0]) {
        recap.nodes[0].spoken = 'First, reshaping the German Workers’ Party, Hitler used the 1920 Twenty-Five Point Programme to attack Versailles and add an anti-Jewish point, while adopting a party newspaper and swastika.';
      }
      if (recap.nodes?.[0]?.boostDetails?.[0]) {
        recap.nodes[0].boostDetails.push({
          title: 'Rebranding the DAP as the NSDAP (Feb 1920)',
          detail: 'In 1920 Hitler renamed the DAP the NSDAP and adopted the swastika flag.',
          link: 'Mixed worker appeal with bold national identity.',
        });
      }
      if (recap.nodes?.[1]?.boostDetails?.[2]) {
        recap.nodes[1].boostDetails[2] = {
          title: 'Führerprinzip & sole command',
          detail: 'Removed committee voting so every local branch answered directly to Hitler.',
          link: 'Turned a loose club into a disciplined leader-run party.',
        };
      }
      if (recap.judgement) {
        recap.judgement.sub = 'Programme gave slogans, but sole control drove growth.';
      }
    }
    if (id === 'lesson_2_2') {
      if (recap.nodes?.[0]?.boostDetails?.[2]) {
        recap.nodes[0].boostDetails[2].title = 'Nine months of a five-year sentence';
      }
      if (recap.nodes?.[1]) {
        recap.nodes[1].tag = '1924–1926';
        if (recap.nodes[1].chips?.[0]) recap.nodes[1].chips[0] = 'Published Mein Kampf (1925)';
      }
      if (recap.judgement) {
        recap.judgement.sub = 'Built the party network waiting for crisis.';
      }
      if (recap.nodes?.[2]?.boostDetails?.[1]) {
        recap.nodes[2].boostDetails[1].title = 'Hitler Youth (1926) and specialist groups';
      }
    }
    if (id === 'lesson_2_3') {
      if (recap.nodes?.[0]) recap.nodes[0].headline = 'Wall Street Crash & Mass Unemployment';
      if (Array.isArray(recap.nodes)) {
        recap.nodes.forEach((nd) => {
          (nd.boostDetails || []).forEach((bd) => {
            if (bd?.title) bd.title = bd.title.replace(/neared 100 seats/gi, 'reached 100 seats');
          });
        });
      }
      if (recap.judgement) recap.judgement.sub = 'Propaganda amplified crisis: it did not create it.';
      if (recap.judgement) recap.judgement.counter = 'Fear of Communism pushed rich elites and farmers towards the Nazis.';
    }
    if (id === 'lesson_2_4') {
      if (recap.judgement) recap.judgement.sub = 'Votes gave leverage, but backstairs plotting unlocked power';
    }
    if (id === 'lesson_3_2' && recap.nodes?.[2]) {
      // June 2026 Issue 6 Erratum: replace Church Pressure with genuine KT 3.2 Police State pillar
      recap.nodes[2] = {
        tag: 'INFORMERS & CAMPS',
        headline: 'Public Informers & Dachau (1933)',
        chips: ['Block wardens spied', 'Dachau opened (1933)', 'Protective custody'],
        color: '#8B5CF6',
        spoken: 'Third, ordinary neighbours and block wardens reported critics to the Gestapo, feeding pre-war camps such as Dachau (1933) through arrest without trial.',
        judgementLine: 'Made tiny Gestapo seem everywhere',
        boostDetails: [
          { title: 'Protective custody without trial', detail: 'Allowed the Gestapo to detain critics indefinitely without a warrant or jury.', link: 'Eliminated the Weimar rule of law across Germany.' },
          { title: 'Block wardens & neighbour denunciations', detail: 'Voluntary tips multiplied a small Gestapo force.' },
          { title: 'Sachsenhausen (1936) & Buchenwald (1937)', detail: 'Expanded pre-war detention camps inside Germany.' },
        ],
      };
    }
    if (id === 'lesson_3_3') {
      if (recap.nodes?.[0]) {
        recap.nodes[0].headline = 'Ministry of Propaganda & Books';
        recap.nodes[0].chips = ['Books burnt (1933)', 'News controlled', 'Films checked'];
        recap.nodes[0].spoken = 'First, Goebbels’s Ministry of Propaganda burnt banned books in 1933, controlled the news, and checked films, music, and literature to censor rival culture.';
      }
      if (recap.nodes?.[2]) {
        // June 2026 Issue 6 Erratum: place Concordat & Reich Church inside KT 3.3!
        recap.nodes[2] = {
          tag: 'CULTURE & CHURCHES',
          headline: 'Olympics, Arts & Church Control',
          chips: ['1936 Olympics & art', '1933 Catholic Concordat', 'Nazi Reich Church'],
          color: '#8B5CF6',
          spoken: 'Third, Goebbels staged the 1936 Berlin Olympics and purged modern art, while Hitler pressed Church control via the July 1933 Concordat and Protestant Reich Church.',
          judgementLine: 'Won wide pride — Churches stayed divided',
          boostDetails: [
            { title: 'Concordat & Reich Church (June 2026: KT 3.3)', detail: 'Hitler signed the July 1933 Concordat with Rome and backed Ludwig Müller’s Protestant Reich Church.', link: 'Both aimed to silence Church politics and bring faith under Nazi influence.' },
            { title: '1936 Berlin Olympics Showcase', detail: 'Anti-Jewish signs temporarily hidden; Jesse Owens won 4 golds.' },
            { title: 'Reich Chamber of Culture (1933)', detail: 'Artists had to register; modern Bauhaus art labelled degenerate.' },
          ],
        };
      }
      if (recap.nodes?.[0]?.boostDetails) {
        recap.nodes[0].boostDetails = recap.nodes[0].boostDetails.map((b) => ({
          ...b,
          title: String(b.title || '').replace(/\bGoebbels['’](?!s\b)/g, 'Goebbels’s'),
          detail: String(b.detail || '').replace(/\bGoebbels['’](?!s\b)/g, 'Goebbels’s'),
          link: String(b.link || '').replace(/\bGoebbels['’](?!s\b)/g, 'Goebbels’s'),
        }));
      }
      if (recap.nodes?.[1]?.boostDetails) {
        recap.nodes[1].boostDetails = recap.nodes[1].boostDetails.map((b) => ({
          ...b,
          title: String(b.title || '').replace(/\bGoebbels['’](?!s\b)/g, 'Goebbels’s'),
          detail: String(b.detail || '').replace(/\bGoebbels['’](?!s\b)/g, 'Goebbels’s'),
          link: String(b.link || '').replace(/\bGoebbels['’](?!s\b)/g, 'Goebbels’s'),
        }));
      }
    }
    if (id === 'lesson_3_4') {
      if (recap.nodes?.[0]) recap.nodes[0].headline = 'Church & Youth Opposition';
      if (recap.judgement) recap.judgement.sub = 'Small brave stands could not unite against the regime';
    }
    if (id === 'lesson_4_1') {
      if (recap.nodes?.[0]?.boostDetails?.[0]) {
        recap.nodes[0].boostDetails[0].link = 'This 1,000 RM non-cash voucher loan (25% cancelled per child) encouraged larger families while freeing jobs for men.';
      }
      if (recap.nodes?.[0]?.boostDetails?.[1]) {
        recap.nodes[0].boostDetails[1].title = 'A quarter forgiven per child';
      }
      if (recap.nodes?.[0]?.boostDetails?.[2]) {
        recap.nodes[0].boostDetails[2].title = 'Births rose from 970,000 to 1.4 million';
      }
      if (recap.nodes?.[1]?.boostDetails?.[1]) {
        recap.nodes[1].boostDetails[1].title = 'Over 300,000 forced sterilisations by 1939';
        recap.nodes[1].boostDetails[1].detail = 'Between 1934 and 1939, courts ordered over 300,000 forced sterilisations under the 1933 Hereditary Health Law.';
      }
      if (recap.nodes?.[1]?.boostDetails?.[2]) {
        recap.nodes[1].boostDetails[2].title = 'Loans restricted by racial screening';
      }
      if (recap.nodes?.[2]?.boostDetails?.[1]) {
        recap.nodes[2].boostDetails[1].title = 'Work bans eased and Duty Year added';
      }
      if (recap.nodes?.[2]?.boostDetails?.[2]) {
        recap.nodes[2].boostDetails[2].title = 'Women’s jobs hit 14.6 million by 1939';
      }
      if (recap.judgement) {
        recap.judgement.sub = 'Births edged up briefly, but policy reversed fast.';
      }
    }
    if (id === 'lesson_4_2') {
      if (recap.nodes?.[0]?.boostDetails?.[1]) {
        recap.nodes[0].boostDetails[1].title = '5.4 million members by the 1936 law';
      }
      if (recap.nodes?.[0]?.boostDetails?.[2]) {
        recap.nodes[0].boostDetails[2].title = 'Fieldcraft, marching and rifle drill';
      }
      if (recap.nodes?.[1]) {
        recap.nodes[1].chips = ['Critics sacked', 'Nazi curriculum', 'Doubled PE hours'];
        if (recap.nodes[1].boostDetails?.[1]) {
          recap.nodes[1].boostDetails[1].title = 'Racial biology and eugenics lessons';
        }
        if (Array.isArray(recap.nodes[1].boostDetails)) {
          recap.nodes[1].boostDetails = recap.nodes[1].boostDetails.map((b) =>
            /Bombs and Care/i.test(b.title || '') ? { ...b, title: 'Maths problems on bombs & disability care costs' } : b,
          );
        }
      }
      if (recap.nodes?.[2]?.boostDetails?.[1]) {
        recap.nodes[2].boostDetails[1].title = 'Handpicked boys for Nazi training';
      }
      if (recap.nodes?.[2]?.boostDetails?.[2]) {
        recap.nodes[2].boostDetails[2].title = 'Training future army and party leaders';
      }
      if (recap.judgement) {
        recap.judgement.sub = 'It controlled free time, though boredom grew by 1939.';
        recap.judgement.counter = 'Nazi classrooms ran deeper because children could not skip school like evening clubs.';
      }
    }
    if (id === 'lesson_4_4' && recap.nodes?.[1]) {
      if (typeof recap.nodes[1].spoken === 'string') {
        recap.nodes[1].spoken = recap.nodes[1].spoken.replace(/\bAryans\b/g, '“Aryans”').replace(/\bAryan\b/g, '“Aryan”');
      }
    }
    return recap;
  },

  recallForwardLinks: {
    lesson_1_3: 'Reliance on short-term US loans left Weimar exposed to the October 1929 Wall Street Crash — first see how 1924–29 society shifted (KT 1.4, p.&nbsp;11).',
    lesson_3_2: 'Fear and rigged courts cleared the ground for Goebbels’s propaganda, censorship, and Church pressure (KT 3.3, p.&nbsp;21).',
    lesson_3_3: 'Propaganda and Church pressure built public consent while pushing critics into quiet non-conformity (KT 3.4, p.&nbsp;22).',
    lesson_3_4: 'With opposition small and divided, the regime pressed ahead remaking daily life for women, youth, workers, and minorities (KT 4.1, p.&nbsp;24).',
    lesson_4_1: 'Motherhood policies focused on future citizens — leading directly into youth indoctrination in clubs and schools (KT 4.2, p.&nbsp;25).',
    lesson_4_2: 'After compulsory youth groups and schooling, teenagers moved straight into RAD labour service and Nazi-controlled work (KT 4.3, p.&nbsp;26).',
    lesson_4_3: 'Even as workers were managed through DAF and KdF, excluded minorities faced escalating state persecution across 1933–39 (KT 4.4, p.&nbsp;27).',
    lesson_4_4: 'Pair with Visual Focus 4 (p.&nbsp;28) to consolidate Nazi aims, daily-life impacts, and pre-war escalation ending strictly in September 1939.',
  },

  quizPatches: {
    5: { q: 'What crucial political bargain did the new SPD Chancellor strike with General Groener on 10 November 1918?', keywords: ['communist uprisings', 'army discipline'] },
    3: { keywords: ['civilian democrats', 'armistice'] },
    12: { q: 'What was the name of the temporary currency introduced in November 1923 to end hyperinflation?', keywords: ['Rentenmark'] },
    22: { q: 'What core demand was prominent in the 25-Point Programme drafted in February 1920?', keywords: ['Treaty of Versailles', 'unification'] },
    23: { q: 'In what year did Hitler force the party’s original founder out and become absolute leader of the Nazi Party?', keywords: ['1921'] },
    24: { keywords: ['Nazi speakers', 'rival socialist and communist meetings'] },
    33: { q: 'Why did the Depression-era KPD Communist surge indirectly drive middle-class Germans towards the Nazis?', keywords: ['communist takeover'] },
    40: { a: 'Industrialist & landowner lobbying plus Papen’s promise of a conservative cabinet (3 Nazis in 11 posts) swayed Hindenburg.', keywords: ['Industrialist', 'Papen', '3 Nazis in 11', 'Hindenburg'] },
    41: { keywords: ['public panic', 'left'] },
    44: { a: 'Röhm’s 2 million+ SA alarmed army generals and threatened a “second revolution”, so Hitler purged them to win army loyalty.', keywords: ['2 million+ SA', 'army generals', 'army loyalty'] },
    47: { q: 'Which Protestant pastor founded the Confessing Church and the Pastors’ Emergency League to oppose Nazi control?' },
    55: { q: 'Which Nazi-backed Protestant body, led by Reich Bishop Ludwig Müller from 1933, tried to bring Protestant churches under state control?', a: 'The Reich Church', keywords: ['Reich Church', 'Ludwig Müller'] },
    62: { a: 'The Law for the Encouragement of Marriage (Marriage Loans)', keywords: ['Law for the Encouragement of Marriage', 'Marriage Loans'] },
    68: { q: 'What was the name of the Nazi teachers’ organisation that 97% of teachers had joined by 1939?', a: 'The National Socialist Teachers’ League (NSLB)', keywords: ['National Socialist Teachers’ League', 'NSLB'] },
    69: { keywords: ['Sacked democratic teachers', 'rewrote textbooks', 'race and war'] },
    71: { a: 'Reich Labour Service (National Labour Service)', keywords: ['Reich Labour Service', 'National Labour Service'] },
    72: { a: 'Autobahn motorway construction', keywords: ['Autobahn', 'motorway'] },
    78: { keywords: ['30,000'] },
    80: { a: 'Social Darwinism (and Eugenics)', keywords: ['Social Darwinism', 'Eugenics'] },
  },
  patchQuizSections: (secs) => {
    if (secs?.[0]) {
      secs[0].subtitle = '1918 revolution, Constitution, Versailles, 1923 crisis, 1924–29 recovery & culture';
    }
    for (const sec of (secs || [])) {
      if (!Array.isArray(sec?.questions)) continue;
      for (const item of sec.questions) {
        if (typeof item.a === 'string' && /Papen[’']s conservative majority/i.test(item.a)) {
          item.a = item.a.replace(/Papen[’']s conservative majority/gi, 'Papen’s conservative cabinet majority');
        }
      }
    }
  },

  perspectiveLabels: {
    lesson_1_1: ['Contemporary Critics', 'Republican Defenders'],
    lesson_1_2: ['Critics of Versailles & the Courts', 'Allied & Republican Context'],
    lesson_1_3: ['Optimists (1924–29)', 'Sceptics (Fragile Base)'],
    lesson_1_4: ['Modern City Experience', 'Traditional Backlash'],
    lesson_2_1: ['Hitler’s Early Strategy', 'Structural Obstacles'],
    lesson_2_2: ['Putsch as Setback', 'Putsch as Turning Point'],
    lesson_2_3: ['Economic Crisis Factor', 'Nazi Appeal & Order'],
    lesson_2_4: ['Mass Voter Leverage', 'Elite Miscalculation'],
    lesson_3_1: ['Legal Appearance', 'Coercion & Purges'],
    lesson_3_2: ['Police-State Reach', 'Limits of Surveillance'],
    lesson_3_3: ['Propaganda Success', 'Coercion & Limits'],
    lesson_3_4: ['Active Non-Conformity', 'Widespread Conformity'],
    lesson_4_1: ['Traditional Domestic Goal', 'Economic Reversal'],
    lesson_4_2: ['Genuine Appeal', 'Compulsion & Defiance'],
    lesson_4_3: ['Nazi Claims & Perks', 'Real Worker Costs'],
    lesson_4_4: ['Legal Exclusion (1933–37)', 'Violent Escalation (1938)'],
  },
  getPerspectivesHeader: (t) => [
    t.ktNum <= 2 ? 'Historical Debate & Assessment' : 'Weighing Both Sides (Paper 3 AO4)',
    'Weigh both views carefully',
  ],

  svgTransform: (svg) => svg
    .replace(/EDEXCEL EXAM TAKEAWAY/gi, 'GCSE EXAM TAKEAWAY')
    .replace(/PEARSON\s+EDEXCEL\s*/gi, '')
    .replace(/EDEXCEL\s+GCSE/gi, 'GCSE')
    .replace(/\bEDEXCEL\b/gi, 'GCSE')
    .replace(/\bPEARSON\b/gi, '')
    .replace(/\bGCSE\s+GCSE\b/gi, 'GCSE')
    .replace(/KT3\.2:\s*POLICE STATE\s*&amp;\s*CHURCHES/gi, 'KT3.2–3.3: POLICE STATE &amp; CHURCHES')
    .replace(/KT3\.2:\s*POLICE STATE\s*&\s*CHURCHES/gi, 'KT3.2–3.3: POLICE STATE & CHURCHES'),

  // Serialisable [label, sourceString, flags] tuples for page.evaluate()
  bannedExtra: [
    ['Playful Blurt Stamp', 'curators?\\s*note|return\\s+promptly|side-?effects', 'i'],
    ['WW2 Post-1939 Drift', '\\b(?:d-day|stalingrad|auschwitz|blitzkrieg|pearl\\s+harbor|hiroshima|normandy)\\b', 'i'],
  ],

  // Exact 23-page Part 1 sequence (pp. 6–28) — 3 rotated full-page GIS maps!
  part1Sequence: [
    { kind: 'topic', id: 'lesson_1_1' },          // p. 6 (V)
    { kind: 'map', num: 1 },                       // p. 7 (R) — Revolution 1918–19 (rotated!)
    { kind: 'topic', id: 'lesson_1_2' },          // p. 8 (V)
    { kind: 'map', num: 2 },                       // p. 9 (R) — Versailles & Ruhr 1919–23 (rotated!)
    { kind: 'topic', id: 'lesson_1_3' },          // p. 10 (V)
    { kind: 'topic', id: 'lesson_1_4' },          // p. 11 (R)
    { kind: 'custom', key: 'weimar_constitution_crisis' }, // p. 12 (V) — VF 1
    { kind: 'topic', id: 'lesson_2_1' },          // p. 13 (R)
    { kind: 'topic', id: 'lesson_2_2' },          // p. 14 (V)
    { kind: 'topic', id: 'lesson_2_3' },          // p. 15 (R)
    { kind: 'topic', id: 'lesson_2_4' },          // p. 16 (V)
    { kind: 'custom', key: 'depression_collapse_1928_33' }, // p. 17 (R) — VF 2
    { kind: 'topic', id: 'lesson_3_1' },          // p. 18 (V)
    { kind: 'topic', id: 'lesson_3_2' },          // p. 19 (R)
    { kind: 'map', num: 3 },                       // p. 20 (V) — Concentration Camps 1933–39 (rotated!)
    { kind: 'topic', id: 'lesson_3_3' },          // p. 21 (R) — including Issue 6 Churches!
    { kind: 'topic', id: 'lesson_3_4' },          // p. 22 (V)
    { kind: 'custom', key: 'dictatorship_terror_churches' }, // p. 23 (R) — VF 3
    { kind: 'topic', id: 'lesson_4_1' },          // p. 24 (V)
    { kind: 'topic', id: 'lesson_4_2' },          // p. 25 (R)
    { kind: 'topic', id: 'lesson_4_3' },          // p. 26 (V)
    { kind: 'topic', id: 'lesson_4_4' },          // p. 27 (R)
    { kind: 'custom', key: 'daily_life_persecution_1933_39' }, // p. 28 (V) — VF 4
  ],

  // Reference Dossier (pp. 29–33) — Part 2 starts on even Verso p. 34!
  refSequence: [
    { kind: 'custom', key: 'elections_data_1924_33' }, // p. 29 (R)
    { kind: 'treaties' },                          // p. 30 (V)
    { kind: 'custom', key: 'german_terms_erratum' }, // p. 31 (R)
    { kind: 'whos-who', pIdx: 0 },                 // p. 32 (V)
    { kind: 'whos-who', pIdx: 1 },                 // p. 33 (R)
  ],

  // Removed repetitive post-organiser Self-Check page (back matter: p. 90 Credits, p. 91 Hub, p. 92 IBC)
  extraPostOrgPages: [],

  renderCustomPage: renderWeimarCustomPage,
  renderExamPages: renderWeimarExamPages,

  palette: {
    coverAccent: '#5B2349',        // Deep Archival Plum (unique vs Teal/Crimson/Sapphire!)
    coverFootSubColor: '#F5E1EE',
    navy: '#14233C',
    navySoft: '#223656',
    ink: '#0F172A',
    muted: '#475569',
    rule: '#CBD5E1',
    ivory: '#FAF7F0',
    parchment: '#F4EFE6',
    gold: '#B45309',
    goldBright: '#C9932F',
    goldWash: '#FFFBEB',
    goldBorder: '#FCD34D',
    kt: {
      1: { num: 1, short: 'KT 1', dates: '1918–29', main: '#1E4D6B', wash: '#EEF5F9', w2: '#DCEBF3', border: '#B3D1E2', title: 'Key Topic 1 · The Weimar Republic, 1918–29' },
      2: { num: 2, short: 'KT 2', dates: '1919–33', main: '#8C5319', wash: '#FDF5EC', w2: '#F8E5D0', border: '#E8C69F', title: 'Key Topic 2 · Hitler’s Rise to Power, 1919–33' },
      3: { num: 3, short: 'KT 3', dates: '1933–39', main: '#5B2349', wash: '#FAF0F6', w2: '#F2DCE9', border: '#DEC0D3', title: 'Key Topic 3 · Nazi Control & Dictatorship, 1933–39' },
      4: { num: 4, short: 'KT 4', dates: '1933–39', main: '#3F4D36', wash: '#F3F6F0', w2: '#E5ECE0', border: '#C5D2BC', title: 'Key Topic 4 · Life in Nazi Germany, 1933–39' },
    },
  },

  // 3 Rotated Full-Page Original HistoryStep d3-geo GIS Maps (ZERO raster maps!)
  atlasMaps: [
    {
      num: 1, ktNum: 1, pageNo: 7, topicId: 'lesson_1_1', rotatedFullPage: true,
      badge: 'MAP 1 · 1918–19', backLabel: 'p. 6', shortLabel: 'Revolution 1918–19',
      title: 'German Revolution, Armistice & Flight to Weimar (1918–19)',
      src: 'images/weimar_nazi_germany/maps/kdp_wng_map1_revolution_rotated.svg',
      takeaway: 'Revolution began with naval mutinies in Wilhelmshaven and Kiel, spread to Berlin councils, and forced the National Assembly to meet safely in Weimar.',
    },
    {
      num: 2, ktNum: 1, pageNo: 9, topicId: 'lesson_1_2', rotatedFullPage: true,
      badge: 'MAP 2 · 1919–23', backLabel: 'p. 8', shortLabel: 'Versailles & Ruhr 1919–23',
      title: 'Versailles Territorial Losses & Ruhr Occupation (1919–23)',
      src: 'images/weimar_nazi_germany/maps/kdp_wng_map2_versailles_ruhr_rotated.svg',
      takeaway: 'Versailles cut Germany in two with the Polish Corridor and removed key coalfields, setting the stage for the 1923 Ruhr occupation and hyperinflation.',
    },
    {
      num: 3, ktNum: 3, pageNo: 20, topicId: 'lesson_3_2', rotatedFullPage: true,
      badge: 'MAP 3 · 1933–39', backLabel: 'p. 19', shortLabel: 'Concentration Camps 1933–39',
      title: 'Pre-War Nazi Concentration Camps in Germany (1933–39)',
      src: 'images/weimar_nazi_germany/maps/kdp_wng_map3_camps_rotated.svg',
      takeaway: 'Pre-war camps such as Dachau, Sachsenhausen, and Buchenwald operated inside Germany to crush political opponents, social “outsiders,” and persecuted minorities.',
    },
  ],

  // 16 Examined Lesson Pages (1-to-1 with data/weimar_nazi_germany.json & rapid_recap!)
  topics: [
    // KT 1.1 (p. 6 <-> Recall pp. 36–37)
    {
      id: 'lesson_1_1', ktNum: 1, ktCode: 'KT 1.1', title: 'Origins of the Weimar Republic', dates: '1918–1919',
      flow: [
        { k: 'Oct–Nov 18', t: 'Blockade, **Kiel mutiny** & Kaiser abdicates' },
        { k: '11 Nov 18', t: '**Armistice** signed; *“stab in the back”* myth' },
        { k: 'Feb 1919', t: 'Assembly meets safely in **Weimar**' },
        { k: 'Aug 1919', t: 'New Constitution: **PR & Article 48**' },
      ],
      sections: [
        { h: '1 · Nov 1918 — Collapse & Revolution', b: [
          '**War exhaustion:** Allied blockade starved Germany; naval mutinies (**Wilhelmshaven & Kiel**) & **workers’/soldiers’ councils** spread fast.',
          '**Abdication (9 Nov 1918):** **Kaiser Wilhelm II** fled to the Netherlands; **Friedrich Ebert (SPD)** led a provisional government.',
          '**Armistice (11 Nov 1918):** Ended the war, yet generals blamed civilians (*“November Criminals”* / **Dolchstoßlegende**).',
        ] },
        { h: '2 · 1919 — Drafting the Weimar Constitution', b: [
          '**Democratic strengths:** Vote for **all men & women aged 20+**; Bill of Rights promised free speech, press & religion.',
          '**Elected President (7 years):** Appointed Chancellor and commanded the army; **Reichstag** elected every 4 years.',
          '**Ebert–Groener Pact (Nov 1918):** Army backed Republic against revolution — leaving Kaiser-era officers in power.',
        ] },
        { h: '3 · Built-In Structural Weaknesses', b: [
          '**Proportional Representation (PR):** Exact vote share produced **28+ parties** and fragile coalitions (**9 cabinets, 1919–23**).',
          '**Article 48:** Allowed President to suspend rights & pass **emergency decrees** without parliament (**136 times under Ebert**).',
          '**Untouched elites:** Conservative judges & civil servants often resented the democratic Republic.',
        ] },
      ],
      pov: [
        ['Nationalists branded Ebert’s government and the Armistice signers as traitors who betrayed an army still standing abroad.', 'Old elites viewed Article 48 as a useful safeguard against unrest and left-wing revolution.'],
        ['Democratic leaders had zero realistic military choice in November 1918 and faced mass starvation.', 'Supporters praised equal voting rights for women and a modern federal parliament.'],
      ],
      sig: [
        'Being born in defeat permanently poisoned Weimar’s reputation before a single crisis struck (→ Map p. 7 & VF 1 p. 12).',
        '**PR & Article 48** returned decisively during the 1929–33 Great Depression.',
      ],
      figures: [['Friedrich Ebert', '1st Weimar President, 1919–25'], ['Kaiser Wilhelm II', 'Abdicated 9 November 1918'], ['Philipp Scheidemann', 'Proclaimed Republic, 9 Nov 1918']],
      terms: [['Abdication', 'Monarch giving up throne'], ['Armistice', '11 Nov 1918 ceasefire'], ['Dolchstoßlegende', 'Stab-in-the-back myth'], ['Article 48', 'Presidential decree power'], ['PR Voting', 'Seats match vote share'], ['Reichstag', 'Elected German parliament']],
      stats: [['9 Nov 18', 'Kaiser abdicated'], ['20+', 'Voting age (men & women)'], ['136', 'Ebert Article 48 decrees']],
      studio: [
        ['1 · Sketch', 'pencil', 'Strengths vs Flaws T-Chart', 'Draw 2 columns: **3 Constitutional strengths** on the left, **3 flaws** on the right (PR, Article 48, elites).', '**Check:** Aug 1919'],
        ['2 · Speak Aloud', 'speech', '30-Second Birth Pitch', 'Cover the page and explain aloud why the **November Criminals** myth stuck so unfairly to Ebert.', '**Include:** Allied blockade'],
        ['3 · Judge', 'scale', 'Worst Birth Flaw?', 'Write 2 sentences judging whether **PR**, **Article 48**, or **defeat** weakened Weimar most.', '**Link:** Q2(a) p. 84'],
      ],
      mapRef: { num: 1, page: 7, label: 'German Revolution & Weimar (1918–19)' },
      imgs: [{ src: 'images/upgraded/gcse-p3/weimar_l01_banner_berlin_revolution_1918.jpg', cap: '**Unter den Linden, Berlin (1918–19):** Pro-republican crowd amid political turmoil following the Kaiser’s abdication' }],
    },

    // KT 1.2 (p. 8 <-> Recall pp. 38–39)
    {
      id: 'lesson_1_2', ktNum: 1, ktCode: 'KT 1.2', title: 'Early Challenges to the Republic', dates: '1919–1923',
      flow: [
        { k: 'Jan 1919', t: '**Spartacists** crushed by right-wing Freikorps' },
        { k: 'Jun 1919', t: '**Versailles**: £6.6bn, 100k army, 13% land' },
        { k: 'Mar 1920', t: '**Kapp Putsch** halted by general strike' },
        { k: '1923', t: '**Ruhr occupation** & **hyperinflation** chaos' },
      ],
      sections: [
        { h: '1 · Jun 1919 — Treaty of Versailles (“Diktat”)', b: [
          '**War Guilt & Reparations:** **Article 231** blamed Germany alone; reparations set at **£6.6 billion (1921)**.',
          '**Military cuts:** Army capped at **100,000 men**; zero tanks, air force, or submarines; Rhineland demilitarised.',
          '**Territorial losses:** **13% land** & **~10% population** lost (Alsace-Lorraine, Polish Corridor, all colonies).',
        ] },
        { h: '2 · 1919–22 — Left & Right Armed Threats', b: [
          '**Spartacists (Jan 1919):** **Rosa Luxemburg & Karl Liebknecht** led KPD rising in Berlin; **Freikorps** crushed & murdered both.',
          '**Kapp Putsch (Mar 1920):** 5,000 armed Freikorps seized Berlin; army refused to fire — **workers’ strike** ended it in 4 days.',
          '**Political violence:** **376 murders (1919–22)**, including **Matthias Erzberger (1921)** & **Walther Rathenau (1922)**; lenient right-wing judges.',
        ] },
        { h: '3 · 1923 — Ruhr Occupation & Hyperinflation', b: [
          '**Ruhr invasion (Jan 1923):** France & Belgium seized the Ruhr (**~80% of coal, iron & steel**) over missed payments.',
          '**Passive resistance:** Ebert urged workers to strike — Weimar printed money to pay wages, collapsing the mark.',
          '**Winners & losers:** **Savers & pensioners ruined** (loaf hit **200bn marks**); borrowers cleared debts cheaply.',
        ] },
      ],
      pov: [
        ['Nationalists called Versailles a cruel *Diktat* aimed at crushing German pride and industry forever.', 'Right-wing judges treated Freikorps and assassins far more gently than left-wing protesters.'],
        ['Allies saw harsh terms as vital protection and repayment for devastating war damage in France & Belgium.', 'Weimar survived four violent years by balancing workers’ strikes and temporary emergency backing.'],
      ],
      sig: [
        '1923 destroyed **middle-class trust in paper savings** — scarring voters permanently when the 1929 Crash hit.',
        'Anger at Ruhr troops (→ Map p. 9) & hyperinflation fuelled Hitler’s **Munich Putsch (Nov 1923)**.',
      ],
      figures: [['Rosa Luxemburg', 'Spartacist leader (killed 1919)'], ['Wolfgang Kapp', 'Led March 1920 Berlin coup'], ['Walther Rathenau', 'Foreign Minister murdered (1922)']],
      terms: [['Diktat', 'Forced, un-negotiated treaty'], ['Article 231', 'War Guilt Clause'], ['Freikorps', 'Armed ex-soldier units'], ['Passive resistance', 'Paid strike in Ruhr'], ['Hyperinflation', 'Extreme currency collapse'], ['Reparations', '£6.6bn war damages bill']],
      stats: [['£6.6bn', 'Versailles reparations'], ['376', 'Political murders'], ['4.2tn', 'Marks per US dollar']],
      studio: [
        ['1 · Sketch', 'pencil', 'L.A.M.B. Versailles Grid', 'Draw 4 boxes: **Land (13%), Army (100k), Money (£6.6bn), Blame (Article 231)** — fill cold.', '**Check:** Map p. 9'],
        ['2 · Speak Aloud', 'speech', '1923 Hyperinflation Chain', 'Trace aloud: **Ruhr missed payment → Invasion → Strike → Print money → Savers ruined.**', '**Include:** Loaf = 200bn'],
        ['3 · Compare', 'scale', 'Left vs Right Threats', 'Contrast how the **army & courts** reacted to Spartacists (1919) versus Kapp (1920).', '**Link:** Old elites'],
      ],
      mapRef: { num: 2, page: 9, label: 'Versailles Losses & Ruhr (1919–23)' },
      imgs: [{ src: 'images/upgraded/gcse-p3/weimar_l02_banner_ruhr_occupation_dortmund_1923.jpg', cap: '**Occupied Dortmund, Ruhr (1923):** French troops & armoured car enforcing reparation seizures' }],
    },

    // KT 1.3 (p. 10 <-> Recall pp. 40–41)
    {
      id: 'lesson_1_3', ktNum: 1, ktCode: 'KT 1.3', title: 'Recovery of the Weimar Republic', dates: '1924–1929',
      flow: [
        { k: 'Nov 1923', t: '**Rentenmark** halts hyperinflation quickly' },
        { k: 'Apr 1924', t: '**Dawes Plan**: **800m** US loans & easier terms' },
        { k: '1925–26', t: '**Locarno Pact** & **League of Nations**' },
        { k: '1928–29', t: '**Kellogg–Briand** & **Young Plan** cuts' },
      ],
      sections: [
        { h: '1 · 1923–29 — Currency, Dawes & Young Plans', b: [
          '**Rentenmark (Nov 1923):** **Gustav Stresemann** halted printing & passive resistance; **Reichsmark (Aug 1924)** made it permanent.',
          '**Dawes Plan (Apr 1924):** Lowered early payments to **1bn marks/yr**; **800m gold marks** in US loans revived industry.',
          '**Young Plan (1929):** Cut bill **£6.6bn → £2bn** (to 1988) — sparking a **nationalist referendum backlash (Hugenberg)**.',
        ] },
        { h: '2 · 1925–28 — International Acceptance Abroad', b: [
          '**Locarno Pact (Oct 1925):** Germany freely accepted western borders (France/Belgium) — Stresemann won Nobel Peace Prize (1926).',
          '**League of Nations (Sep 1926):** Germany joined as a permanent Council member — treated as an equal Great Power.',
          '**Kellogg–Briand Pact (Aug 1928):** **62 nations** pledged not to use war for foreign policy (zero enforcement army).',
        ] },
        { h: '3 · Underlying Fragility Beneath Recovery', b: [
          '**Short-term US loans:** Stresemann warned Germany was *“dancing on a volcano”* if Wall Street demanded cash back.',
          '**Uneven gains:** Big factories boomed; **small farmers & shopkeepers** struggled with falling crop prices.',
          '**Eastern borders unsettled:** Locarno left Polish & Czech frontiers open — alarming eastern neighbours.',
        ] },
      ],
      pov: [
        ['Supporters credited Stresemann with ending chaos, reviving trade, and restoring diplomatic respect.', 'Optimists noted coalition moderation and falling extremist votes (NSDAP down to 2.6% in May 1928).'],
        ['Sceptics warned prosperity depended entirely on short-term US loans that could be recalled overnight.', 'Nationalists attacked Stresemann for “accepting” Versailles losses through Locarno & the Young Plan.'],
      ],
      sig: [
        'Proved **economic & diplomatic calm** shrank extreme parties dramatically before October 1929.',
        'Recall how **Source A (p. 81)** uses Locarno & US loans for Q1 inference.',
      ],
      figures: [['Gustav Stresemann', 'Chancellor (1923) & Foreign Minister'], ['Charles Dawes', 'US banker behind 1924 loan plan'], ['Aristide Briand', 'French Foreign Minister, Locarno & 1928']],
      terms: [['Rentenmark', 'Land-backed 1923 currency'], ['Dawes Plan', '1924 US loan recovery'], ['Young Plan', '1929 bill cut to £2bn'], ['Locarno Pact', '1925 western border pact'], ['League of Nations', 'World peacekeeping body'], ['Kellogg–Briand', '1928 anti-war pact']],
      stats: [['800m', 'Gold marks Dawes loan'], ['£2bn', 'Young Plan bill (1929)'], ['62', 'Kellogg–Briand nations']],
      studio: [
        ['1 · Sketch', 'pencil', 'US Loan Money Cycle', 'Draw a triangle: **USA → Germany (Dawes loans) → Allies (reparations) → USA (war debts).**', '**Note:** Breaks in Oct 1929'],
        ['2 · Speak Aloud', 'speech', '“Dancing on a Volcano”', 'Explain aloud in 30 seconds why Stresemann succeeded abroad yet stayed worried at home.', '**Check:** Eastern borders'],
        ['3 · Compare', 'scale', 'Dawes vs Young Plan', 'List **2 differences** between Dawes (1924) and Young (1929) without mixing years.', '**Check:** 800m vs £2bn'],
      ],
      imgs: [{ src: 'images/upgraded/gcse-p3/weimar_l03_banner_locarno_treaties_1925.jpg', cap: '**Locarno Conference (Oct 1925):** Stresemann alongside European statesmen negotiating western border guarantees' }],
    },

    // KT 1.4 (p. 12 <-> Recall pp. 42–43)
    {
      id: 'lesson_1_4', ktNum: 1, ktCode: 'KT 1.4', title: 'Changes in Weimar Society', dates: '1924–1929',
      flow: [
        { k: 'Living', t: 'Higher real wages & **1927 welfare insurance**' },
        { k: 'Women', t: 'Vote, **10% MPs**, offices & freer fashion' },
        { k: 'Culture', t: '**Bauhaus**, **Otto Dix** & *Metropolis* film' },
        { k: 'Backlash', t: 'Conservative & rural anger at city change' },
      ],
      sections: [
        { h: '1 · Standards of Living & Housing', b: [
          '**Wages & hours:** Real wages rose **~10%** (**hourly ~25%, 1925–28**); shorter week; **2 million+ new homes** built.',
          '**Welfare net:** **1927 Unemployment Insurance Act** protected ~17 million workers via small payroll deductions.',
          '**Limits:** White-collar professionals who lost 1923 savings & **rural farmers** felt left behind.',
        ] },
        { h: '2 · Changing Position of Women', b: [
          '**Politics:** Equal voting rights (1919); **10% of Reichstag seats** held by women — highest share in Europe.',
          '**Work & leisure:** Clerks, teachers & doctors grew (**~100,000 female teachers**); *“New Woman”* wore shorter skirts & visited cafés.',
          '**Continuity:** Still earned **~33% less** than men; marriage often ended careers; rural life stayed traditional.',
        ] },
        { h: '3 · Golden-Age Culture & Arts', b: [
          '**Architecture:** **Walter Gropius’s Bauhaus** school promoted glass, steel & clean functional design (Dessau, 1925).',
          '**Art:** **Otto Dix** & **George Grosz** (*New Objectivity*) painted bitter truths about wounded war veterans & greed.',
          '**Cinema:** **Fritz Lang’s *Metropolis* (1927)** & Marlene Dietrich films; cabaret clubs thrived in Berlin.',
        ] },
      ],
      pov: [
        ['Supporters hailed Berlin as Europe’s boldest centre for women’s rights, welfare, and modern art.', 'New housing and shorter hours eased daily life for many urban industrial workers.'],
        ['Traditionalists & rural churches condemned cabaret and Bauhaus as un-German “cultural Bolshevism”.', 'Feminist critics noted women still hit glass ceilings, unequal pay, and marriage-bar dismissals.'],
      ],
      sig: [
        'Sharp city-vs-country resentment gave the Nazis a ready audience attacking Weimar “decadence”.',
        'Notice the contrast: **Bauhaus freedom (1920s)** vs Nazi censorship under Goebbels (**KT 3.3, p. 21**).',
      ],
      figures: [['Walter Gropius', 'Founder of Bauhaus design school'], ['Otto Dix', 'Painted harsh realities of war'], ['Fritz Lang', 'Director of Metropolis (1927)']],
      terms: [['Bauhaus', 'Modernist design movement'], ['New Objectivity', 'Blunt, realistic Weimar art'], ['New Woman', 'Independent 1920s lifestyle'], ['Metropolis', '1927 sci-fi Weimar film'], ['Unemployment Act', '1927 national job insurance'], ['Cabaret', 'Outspoken Berlin nightclubs']],
      stats: [['10%', 'Female Reichstag MPs'], ['2m+', 'New homes built (1924–31)'], ['~33%', 'Gender pay gap remained']],
      studio: [
        ['1 · Sketch', 'pencil', '3-Pillar Golden Age Map', 'Draw 3 branches from **1924–29 Society**: **Living**, **Women**, **Culture** — add 1 limit on each.', '**Check:** ~33% pay gap'],
        ['2 · Speak Aloud', 'speech', 'City vs Rural Split', 'Explain aloud why a Berlin clerk and a Bavarian farmer saw Weimar society completely differently.', '**Include:** Bauhaus / Dix'],
        ['3 · Contrast', 'scale', 'True Golden Age?', 'Write 2 balanced sentences judging whether **Golden Years** hid deep cultural divides.', '**Link:** KT 3.3 arts'],
      ],
      imgs: [{ src: 'images/weimar_nazi_germany/kt1/wng_l04_banner_potsdamer_platz_1920s.jpg', cap: '**Potsdamer Platz, Berlin (1920s):** Modernist traffic tower, trams & bustling urban growth of the Weimar era' }],
    },

    // KT 2.1 (p. 14 <-> Recall pp. 44–45)
    {
      id: 'lesson_2_1', ktNum: 2, ktCode: 'KT 2.1', title: 'Early Development of the Nazi Party', dates: '1919–1922',
      flow: [
        { k: 'Sep 1919', t: 'Hitler joins **Anton Drexler’s DAP** in Munich' },
        { k: 'Feb 1920', t: '**25-Point Programme** & swastika flag' },
        { k: 'Jul 1921', t: 'Hitler ousts Drexler as **sole leader**' },
        { k: 'Aug 1921', t: '**SA Brownshirts** protect rallies & intimidate' },
      ],
      sections: [
        { h: '1 · 1919–20 — From Army Spy to DAP Star', b: [
          '**Munich roots:** Hitler was sent by the army to monitor **Anton Drexler’s tiny German Workers’ Party (DAP)** (~40 members).',
          '**25-Point Programme (Feb 1920):** End Versailles, unite Germans, **bar Jews** & socialist points (**pensions, profit-sharing**).',
          '**Rebrand:** Renamed **NSDAP** (Nazi Party); bought *Völkischer Beobachter* newspaper (Dec 1920) & adopted **swastika**.',
        ] },
        { h: '2 · Jul 1921 — Takeover & Oratory Power', b: [
          '**Sole leadership:** Hitler forced Drexler aside (July 1921), declaring himself unquestioned chairman (*Führerprinzip*).',
          '**Speechcraft:** Rehearsed dramatic gestures; focused attacks on Jews, Communists & the **“November Criminals”**.',
          '**Growth:** Membership rose from **~1,100 (1920) to ~55,000 (Nov 1923)** — mostly concentrated in Bavaria.',
        ] },
        { h: '3 · Aug 1921 — Formation of the SA', b: [
          '**Brownshirts (*Sturmabteilung*):** Recruited ex-Freikorps & unemployed young men under **Ernst Röhm**.',
          '**Role:** Wore brown shirts, marched impressively, guarded Nazi meetings & **violently disrupted rival rallies**.',
          '**Order image:** Appealed to conservatives fearful of Communist unrest — yet remained rowdy and hard to control.',
        ] },
      ],
      pov: [
        ['Hitler’s charisma, staging, and clear slogans turned a tiny discussion club into a loud Bavarian force.', 'Buying a party newspaper and uniforming the SA built unmistakable public visibility.'],
        ['Bavaria’s crisis atmosphere, weak police, and wider hatred of Versailles made radical ideas easier to spread.', 'Even in 1922–23, the Nazis remained largely a regional Bavarian movement with no national seats.'],
      ],
      sig: [
        'Established the core tools Hitler later scaled nationally: **antisemitism, propaganda, Führer rule & SA muscle**.',
        'Confident by November 1923, Hitler gambled everything on a violent coup (**KT 2.2, p. 14**).',
      ],
      figures: [['Anton Drexler', 'Founded DAP in Munich (1919)'], ['Adolf Hitler', 'Seized NSDAP control (Jul 1921)'], ['Ernst Röhm', 'Organised SA street fighters']],
      terms: [['DAP', 'German Workers’ Party (1919)'], ['NSDAP', 'Rebranded Nazi Party (1920)'], ['25-Point Programme', 'Core 1920 Nazi manifesto'], ['SA (Brownshirts)', 'Paramilitary party army'], ['Führerprinzip', 'Single-leader control rule'], ['Völkischer Beobachter', 'Party newspaper (Dec 1920)']],
      stats: [['~40', 'DAP members (1919)'], ['25', 'Programme points (1920)'], ['~55,000', 'members by Nov 1923']],
      studio: [
        ['1 · Sketch', 'pencil', 'DAP → NSDAP Ladder', 'Draw 4 rungs: **1919 DAP → Feb 20 25 Points → Jul 21 Takeover → Aug 21 SA** with 1 fact each.', '**Check:** Swastika 1920'],
        ['2 · Speak Aloud', 'speech', 'Why People Listened', 'Say aloud **3 grievances** inside the 25-Point Programme aimed at angry 1920 voters.', '**Include:** Versailles / Jews'],
        ['3 · Judge', 'scale', 'Hitler vs SA Role', 'Write 2 sentences comparing **Hitler’s speeches** and **SA violence** in growing membership.', '**Limit:** Bavaria only'],
      ],
      imgs: [{ src: 'images/hitler_munich_1920s.jpg', cap: '**Munich, 1923:** Hitler alongside early NSDAP followers and uniformed SA stormtroopers during the Bavarian build-up' }],
    },

    // KT 2.2 (p. 15 <-> Recall pp. 46–47)
    {
      id: 'lesson_2_2', ktNum: 2, ktCode: 'KT 2.2', title: 'Munich Putsch & the Lean Years', dates: '1923–1929',
      flow: [
        { k: '8–9 Nov 23', t: '**Munich Putsch** fails; 16 Nazis killed' },
        { k: '1924', t: '**Treason trial** fame; *Mein Kampf* in prison' },
        { k: 'Feb 1926', t: '**Bamberg Conference** locks party unity' },
        { k: '1924–28', t: '**Legal path**; only **2.6%** votes (1928)' },
      ],
      sections: [
        { h: '1 · Nov 1923 — Why & How the Putsch Failed', b: [
          '**Causes:** Hyperinflation peaked, **Mussolini’s 1922 March on Rome** inspired Hitler, & Stresemann ended Ruhr resistance.',
          '**Events (8–9 Nov):** Hitler stormed a Munich beer hall holding **Kahr, Lossow & Seisser**; Kahr tipped off police overnight.',
          '**Failure:** **100 armed police** blocked Hitler & **Ludendorff**’s march (**16 Nazis & 4 police dead**); army backed Republic.',
        ] },
        { h: '2 · 1924 — Trial, Landsberg & *Mein Kampf*', b: [
          '**Publicity victory:** Sympathetic Bavarian judges let Hitler speechify for hours; sentenced to **5 years (served 9 months)**.',
          '***Mein Kampf* (1925):** Set out racial hierarchy, hatred of democracy, destroying Versailles & eastern ***Lebensraum***.',
          '**Key lesson:** Hitler abandoned armed coups — vowed to **win power legally through votes**, then dismantle democracy.',
        ] },
        { h: '3 · 1925–28 — Reorganisation & Lean Years', b: [
          '**Bamberg (Feb 1926):** After **party ban lifted (Feb 1925)**, ended Strasser split & created **34 regional *Gaue***.',
          '**New arms:** Built **SS (1925)**, **Hitler Youth (1926)** & named **Goebbels** Berlin *Gauleiter* (1926).',
          '**Why limited support:** Prosperity & Locarno muted anger — Nazis won **just 12 seats (2.6%)** in May 1928.',
        ] },
      ],
      pov: [
        ['Short-term failure looked total: party banned, 16 dead, army loyal to Weimar, and only 12 seats in 1928.', 'Prosperity under Stresemann denied extremists the crisis they required.'],
        ['Long-term turning point: national headlines, *Mein Kampf* blueprint, and the legal *Gau* machine awaited 1929.', 'Switching to ballots turned a regional brawl group into a disciplined nationwide party.'],
      ],
      sig: [
        'Directly answers **Q2(b) (p. 85)**: why Nazi support stayed small despite efficient party reorganisation.',
        'When the **1929 Crash** struck, Hitler’s **Gau network & propaganda team** were ready for mass campaigning.',
      ],
      figures: [['Erich Ludendorff', 'WWI general acquitted at trial'], ['Gregor Strasser', 'Northern rival curbed, 1926'], ['Joseph Goebbels', 'Named Berlin Gauleiter (1926)']],
      terms: [['Munich Putsch', 'Failed Nov 1923 armed coup'], ['Mein Kampf', 'Hitler’s 1925 political book'], ['Lebensraum', 'Living space in Eastern Europe'], ['Bamberg (1926)', 'Unified party under Hitler'], ['Gau / Gauleiter', 'Regional Nazi branch / chief'], ['SS (1925)', 'Hitler’s elite bodyguard unit']],
      stats: [['9 months', 'served of 5-year sentence'], ['2.6%', 'May 1928 Reichstag vote'], ['12', 'Nazi seats in May 1928']],
      studio: [
        ['1 · Sketch', 'pencil', 'Before vs After Putsch', 'Draw two boxes: **Before (violent, Bavarian)** vs **After (legal, nationwide Gaue)**.', '**Include:** Feb 1926 Bamberg'],
        ['2 · Speak Aloud', 'speech', 'Why a Failure Helped', 'Explain aloud in 40 seconds **3 ways** the 1923–24 trial and prison term helped Hitler later.', '**Check:** Mein Kampf'],
        ['3 · Judge', 'scale', 'Q2(b) Readiness Check', 'Name **3 reasons** Nazi votes stayed at **2.6%** in May 1928.', '**Link:** Model p. 85'],
      ],
      imgs: [{ src: 'images/hitler_landsberg_1924.jpg', cap: '**Landsberg Fortress (1924):** Hitler (left) with fellow plotters, including Rudolf Hess, during his lenient 9-month sentence' }],
    },

    // KT 2.3 (p. 17 <-> Recall pp. 48–49)
    {
      id: 'lesson_2_3', ktNum: 2, ktCode: 'KT 2.3', title: 'Growth in Nazi Support', dates: '1929–1932',
      flow: [
        { k: 'Oct 1929', t: '**Wall Street Crash**: US loans pulled back' },
        { k: '1930–32', t: '**Brüning** cuts aid; **~6m unemployed**' },
        { k: 'Fear', t: '**KPD surges**; SA offers “order”' },
        { k: 'Surge', t: 'Goebbels’s campaigns → **230 seats (Jul 32)**' },
      ],
      sections: [
        { h: '1 · 1929–32 — Depression & Unemployment Impact', b: [
          '**Economic shock:** US banks recalled Dawes loans; German factories shut & trade halved (**~6m jobless by Jan 1932**).',
          '**Brüning’s response:** *“Hunger Chancellor”* raised taxes, cut benefits & governed by **Article 48 decrees** (1930–32).',
          '**Extremist swing:** Voters abandoned moderates — **Communists (KPD)** climbed to **100 seats (Nov 1932)**, scaring elites.',
        ] },
        { h: '2 · Why Hitler & Nazi Propaganda Won Voters', b: [
          '**Hitler’s appeal:** *“Hitler Over Germany”* flew him to **20+ rallies/week**; promised decisive strongman leadership.',
          '**Targeted slogans:** *“Work and Bread”* (workers), debt relief (farmers), anti-Communism (**middle class & bosses**).',
          '**Goebbels’s media:** Simple bold posters (*“Our Last Hope”*), loudspeakers, films & newspapers kept Nazis omnipresent.',
        ] },
        { h: '3 · Role of the SA in 1929–32', b: [
          '**Street growth:** Ranks jumped to **~400,000 by 1932** — offered unemployed men uniforms, soup kitchens & purpose.',
          '**Intimidation vs order:** Beat up KPD rivals while presenting Nazis as tough defenders against Communist chaos.',
          '**Electoral leap:** **107 seats (Sep 1930)** → **230 seats / 37.3% (Jul 1932)** — largest party in the Reichstag.',
        ] },
      ],
      pov: [
        ['Economic misery was the essential trigger — without the 1929 Crash, Weimar moderates still held wide support.', 'Fear of the KPD pushed wealthy businessmen and farmers towards the Nazis as a lesser evil.'],
        ['Goebbels’s modern campaigns, air tours, and disciplined SA uniforms gave Hitler a sharper edge than rivals.', 'Many Germans were drawn positively to promises of pride, jobs, and decisive unity.'],
      ],
      sig: [
        'Explains how the Nazis leaped from **12 seats (1928)** to **230 seats (Jul 1932)** in just four years.',
        'Yet even at peak crisis, **over 62% of voters did NOT vote Nazi** (→ Collapse Focus p. 17 & Data p. 29).',
      ],
      figures: [['Heinrich Brüning', '“Hunger Chancellor” (1930–32)'], ['Alfred Hugenberg', 'Media tycoon aiding Nazi reach'], ['Ernst Röhm', 'Built SA to ~400,000 (1932)']],
      terms: [['Wall Street Crash', 'Oct 1929 US market collapse'], ['KPD', 'German Communist Party'], ['Article 48 rule', 'Bypassed Reichstag (1930–32)'], ['Hitler Over Germany', '1932 plane campaign tour'], ['Work and Bread', 'Core Nazi Depression slogan'], ['Middle-class fear', 'Panic over KPD & savings']],
      stats: [['~6.0m', 'Unemployed (Jan 1932)'], ['230', 'Nazi seats (July 1932)'], ['100', 'KPD seats (Nov 1932)']],
      studio: [
        ['1 · Sketch', 'pencil', '4 Voter-Group Pitch Cards', 'List 1 exact Nazi promise for: **Workers**, **Farmers**, **Middle Class**, and **Industrialists**.', '**Check:** KPD fear'],
        ['2 · Speak Aloud', 'speech', 'Crash → 37.3% Story', 'Trace aloud why **Brüning’s cuts** drove voters away from moderates towards extremes.', '**Include:** ~6m jobless'],
        ['3 · Check', 'scale', 'Propaganda vs Depression', 'Write 2 sentences judging whether **Depression** or **Goebbels** drove 1930–32 growth more.', '**Link:** Data p. 29'],
      ],
      imgs: [{ src: 'images/weimar_nazi_germany/kt2/wng_l2_3_b3_hitler_goebbels_lustgarten_1932.jpg', cap: '**Lustgarten Rally, Berlin (4 April 1932):** Hitler and Goebbels addressing a mass presidential-election crowd via microphones & loudspeakers' }],
    },

    // KT 2.4 (p. 18 <-> Recall pp. 50–51)
    {
      id: 'lesson_2_4', ktNum: 2, ktCode: 'KT 2.4', title: 'How Hitler Became Chancellor', dates: '1932–1933',
      flow: [
        { k: 'Mar–Apr 32', t: 'Hindenburg beats Hitler (**53% vs 37%**)' },
        { k: 'May–Nov 32', t: '**Papen** rules; NSDAP **dips to 196 seats**' },
        { k: 'Dec 1932', t: '**Schleicher** fails to win Reichstag backing' },
        { k: '30 Jan 33', t: '**Papen’s deal**: Hitler named Chancellor' },
      ],
      sections: [
        { h: '1 · 1932 — Presidential & Reichstag Elections', b: [
          '**Presidential run-off (Apr 1932):** **Paul von Hindenburg (84)** beat Hitler (**53% to 37%**) — yet Hitler proved an unstoppable force.',
          '**July 1932:** Nazis won **230 seats (37.3%)**; Hindenburg refused Hitler as Chancellor (*“Bohemian corporal”*).',
          '**November 1932:** Nazi vote **dropped 2 million** to **196 seats (33.1%)**; morale & party funds ran dangerously low.',
        ] },
        { h: '2 · May–Dec 1932 — Papen & Schleicher Deadlock', b: [
          '**Franz von Papen (May–Dec 1932):** Lacked Reichstag support; relied totally on Hindenburg’s Article 48 decrees.',
          '**Kurt von Schleicher (Dec 1932):** Replaced Papen, tried splitting NSDAP via Strasser, failed, & sought military rule.',
          '**Elite panic:** Industrialists & landowners warned Hindenburg of civil war or a KPD coup if unrest continued.',
        ] },
        { h: '3 · Jan 1933 — Backstairs Intrigue & Appointment', b: [
          '**Secret villa talk (4 Jan 1933):** Fired **Papen** plotted with Hitler to oust Schleicher and return to power.',
          '**Fatal boast:** Papen convinced Hindenburg he could control Hitler — **only 3 Nazis in 11 cabinet posts** (*“hired him”*).',
          '**30 Jan 1933:** Hindenburg swore Hitler in legally as **Chancellor**, with Papen as Vice-Chancellor.',
        ] },
      ],
      pov: [
        ['Hitler’s mass base (largest party in both 1932 polls) meant Germany could not be governed steadily without him.', 'Refusing to join any coalition except as Chancellor forced Hindenburg’s hand.'],
        ['Backstairs plotting was decisive: Nazi votes had already fallen in Nov 1932 — Papen revived a stalling party.', 'Hindenburg & conservative elites seriously underestimated Hitler’s ruthlessness once inside office.'],
      ],
      sig: [
        'Hitler entered office **legally** — *not* by armed coup — backed by Weimar’s own conservative establishment.',
        'Within **eight weeks**, those same conservative brakes vanished (→ Focus p. 17 & KT 3.1 p. 18).',
      ],
      figures: [['Paul von Hindenburg', 'President appointing Hitler (Jan 33)'], ['Franz von Papen', 'Vice-Chancellor; plotted deal'], ['Kurt von Schleicher', 'Short-lived Chancellor (Dec 32)']],
      terms: [['Cabinet of Barons', 'Papen’s noble 1932 cabinet'], ['Backstairs intrigue', 'Secret Jan 1933 elite deal'], ['Vice-Chancellor', 'Papen’s 1933 control post'], ['11 Cabinet posts', 'Only 3 held by Nazis (Jan 33)'], ['Article 48 deadlock', 'Decrees without Reichstag'], ['Bohemian corporal', 'Hindenburg’s scorn for Hitler']],
      stats: [['33.1%', 'Nazi vote share (Nov 1932)'], ['3 / 11', 'Nazis in Jan 1933 cabinet'], ['30 Jan 33', 'Hitler sworn in legally']],
      studio: [
        ['1 · Sketch', 'pencil', '4-Chancellor Dominoes', 'Draw 4 tiles: **Brüning (30–32) → Papen (May 32) → Schleicher (Dec 32) → Hitler (Jan 33)**.', '**Check:** Who held Article 48?'],
        ['2 · Speak Aloud', 'speech', 'Explain Papen’s Error', 'Cover the page and explain aloud why **Papen boasted he had “hired” Hitler** in January 1933.', '**Include:** 3 of 11 posts'],
        ['3 · Judge', 'scale', 'Votes vs Elites?', 'Write 2 sentences judging whether **voters** or **Papen/Hindenburg** mattered more in Jan 1933.', '**Link:** VF 2 p. 17'],
      ],
      imgs: [{ src: 'images/upgraded/gcse-p3/weimar_l08_banner_papen_schleicher_cabinet_1932.jpg', cap: '**Papen’s “Cabinet of Barons” (1932):** Conservative elites who governed by decree and underestimated Hitler’s ambition' }],
    },

    // KT 3.1 (p. 20 <-> Recall pp. 52–53)
    {
      id: 'lesson_3_1', ktNum: 3, ktCode: 'KT 3.1', title: 'Creation of a Dictatorship', dates: '1933–1934',
      flow: [
        { k: 'Feb 1933', t: '**Reichstag Fire** & Emergency Decree' },
        { k: '23 Mar 33', t: '**Enabling Act** passed **444–94**' },
        { k: 'May–Jul 33', t: '**Unions & rival parties** outlawed' },
        { k: 'Jun–Aug 34', t: '**Long Knives**, Führer & **Army Oath**' },
      ],
      sections: [
        { h: '1 · Feb–Mar 1933 — Fire & Enabling Act', b: [
          '**Reichstag Fire (27 Feb 1933):** Dutch Communist **van der Lubbe** caught; Hitler blamed a KPD plot.',
          '**Emergency Decree (28 Feb):** Suspended civil rights; **4,000 Communists jailed**; Göring deputised **50,000 SA police**.',
          '**Enabling Act (23 Mar 1933):** After **5 Mar election (288 seats / 43.9%)** & Centre Party deal, passed **444–94** (KPD barred; SA intimidation).',
        ] },
        { h: '2 · May–Jul 1933 — Dismantling Opposition', b: [
          '**Trade unions banned (2 May 1933):** Leaders arrested; funds seized; replaced by Nazi **German Labour Front (DAF)**.',
          '**Rival parties banned (14 Jul 1933):** SPD outlawed (Jun); all others dissolved — Germany became a **one-party state**.',
          '**Regional states:** *Länder* parliaments shut (Jan 1934) and run by Nazi governors (*Gleichschaltung*).',
        ] },
        { h: '3 · Jun–Aug 1934 — SA Purge & Führer Power', b: [
          '**Threat from Röhm:** SA hit **2m+ men**; wanted “second revolution” & merging into the **100k army**, alarming generals.',
          '**Night of the Long Knives (30 Jun 1934):** SS shot **Röhm, Schleicher & ~85–200 rivals** — winning Army & business loyalty.',
          '**Death of Hindenburg (2 Aug 1934):** Hitler merged Chancellor & President as ***Führer***; **soldiers swore oath to Hitler**.',
        ] },
      ],
      pov: [
        ['Each step kept a careful legal facade — Hindenburg signed the decree; the Reichstag voted the Enabling Act.', 'Winning the Army’s oath removed the only remaining institution able to overthrow Hitler.'],
        ['Intimidation was decisive: armed SA surrounded the Kroll Opera and jailed KPD deputies before voting.', 'By August 1934, terror inside the party (Long Knives) proved loyalty meant total obedience.'],
      ],
      sig: [
        'In **18 months**, Hitler turned a weak coalition post into absolute, legally unchallenged personal rule.',
        'Note the exact shift: **SA street violence faded** after June 1934 as **Himmler’s SS** took charge (→ KT 3.2 p. 19).',
      ],
      figures: [['Marinus van der Lubbe', 'Arrested for Reichstag Fire'], ['Ernst Röhm', 'SA chief purged 30 Jun 1934'], ['Hermann Göring', 'Prussian police & Gestapo start']],
      terms: [['Emergency Decree', '28 Feb 1933 rights suspended'], ['Enabling Act', '23 Mar 1933 law-making power'], ['Kroll Opera', 'Venue for Enabling Act vote'], ['One-party state', 'Law of 14 July 1933'], ['Long Knives', '30 Jun 1934 SS purge of SA'], ['Army Oath', '2 Aug 1934 pledge to Hitler']],
      stats: [['444–94', 'Enabling Act vote'], ['2m+', 'SA (June 1934)'], ['2\u00A0Aug\u00A034', 'Hindenburg died; Führer']],
      studio: [
        ['1 · Sketch', 'pencil', '5-Step Dictatorship Chain', 'Draw 5 arrowed tiles: **Fire → Enabling → One-Party → Long Knives → Army Oath** with dates.', '**Check:** Kroll Opera'],
        ['2 · Speak Aloud', 'speech', 'Why Purge Loyal SA?', 'Explain aloud **2 reasons** Hitler sacrificed Röhm’s SA in June 1934 to secure the German Army.', '**Include:** 2m vs 100k'],
        ['3 · Contrast', 'scale', 'Legal vs Violent?', 'Note **1 legal tool** and **1 violent act** behind each major 1933–34 step.', '**Link:** VF 3 p. 23'],
      ],
      imgs: [{ src: 'images/upgraded/gcse-p3/weimar_l09_banner_reichstag_fire_chamber_1933.jpg', cap: '**Gutted Reichstag Chamber (28 Feb 1933):** Waterlogged ruins the morning after the fire exploited to suspend Weimar liberties' }],
    },

    // KT 3.2 (p. 21 <-> Recall pp. 54–55)
    {
      id: 'lesson_3_2', ktNum: 3, ktCode: 'KT 3.2', title: 'The Nazi Police State', dates: '1933–1939',
      flow: [
        { k: 'SS & SD', t: 'Himmler’s elite **240,000** racial police' },
        { k: 'Gestapo', t: 'Secret police (**~30k** + public informers)' },
        { k: 'Camps', t: '**Dachau (33)** & pre-war political camps' },
        { k: 'Courts', t: '**People’s Court** & judge loyalty' },
      ],
      sections: [
        { h: '1 · Himmler’s SS, SD & Gestapo', b: [
          '**SS (Schutzstaffel):** Under **Heinrich Himmler**, expanded from Hitler’s guard to **240,000 men by 1939** — ran camps & terror.',
          '**SD (Security Service):** Led by **Reinhard Heydrich**; spied on citizens & checked loyalty inside the Nazi Party itself.',
          '**Gestapo:** Secret state police (Göring 1933 → Himmler 1936); arrested suspects without trial (**“protective custody”**).',
        ] },
        { h: '2 · Why So Few Officers Scared Millions', b: [
          '**Reliance on informers:** Only **~30,000 Gestapo officers** served ~65m+ Germans — **ordinary neighbours denounced rivals**.',
          '**Concentration camps:** **Dachau (Mar 1933)**, **Sachsenhausen (36)** & **Buchenwald (37)** held communists, critics & “outsiders”.',
          '**Fear multiplier:** Rumours of torture, dawn knocks & indefinite camp detention silenced quiet grumbling.',
        ] },
        { h: '3 · Control of the Legal System', b: [
          '**Judges:** Joined **National Socialist League for the Maintenance of Law**; swore oaths to uphold Nazi values.',
          '**People’s Court (1934):** Handled treason cases with **hand-picked Nazi judges** & **zero right of appeal**.',
          '**Note (June 2026 Erratum):** Church policy (**Concordat & Reich Church**) now sits inside **KT 3.3 (p. 21 & VF 3 p. 23)**.',
        ] },
      ],
      pov: [
        ['Total terror left opponents isolated: Gestapo, rigged courts, and SS camps crushed open parties quickly.', 'By 1939, roughly 160,000+ Germans were held for political crimes outside ordinary law.'],
        ['With only ~30,000 Gestapo officers, surveillance could not monitor every home without willing informers.', 'Fear worked hardest when combined with genuine pride, jobs, and Goebbels’s persuasion.'],
      ],
      sig: [
        'Removed the Weimar rule of law completely — police could arrest anyone **without trial or jury**.',
        'Keep pre-war camps strictly inside **1933–39 Germany** (→ Map p. 20).',
      ],
      figures: [['Heinrich Himmler', 'Head of SS & German Police'], ['Reinhard Heydrich', 'Deputy SS & SD spy chief'], ['Franz Gürtner', 'Reich Minister of Justice (1933–39)']],
      terms: [['SS', 'Himmler’s elite black-shirts'], ['SD', 'Heydrich’s spy/intelligence unit'], ['Gestapo', 'Secret police (no warrant)'], ['Protective custody', 'Imprisonment without trial'], ['Concentration camp', 'Political/terror detention camp'], ['People’s Court', '1934 treason court (no appeal)']],
      stats: [['240,000', 'SS members by 1939'], ['~30,000', 'Gestapo officers total'], ['1933', 'Dachau opened (March)']],
      studio: [
        ['1 · Sketch', 'pencil', 'Police-State Pyramid', 'Place **Himmler** at top → **SS**, **SD**, **Gestapo** & **Camps** beneath with 1 role each.', '**Check:** Map p. 20'],
        ['2 · Speak Aloud', 'speech', 'Informers Myth Buster', 'Explain aloud why **~30,000 Gestapo** seemed to be everywhere across 65m+ Germans.', '**Include:** Denunciations'],
        ['3 · Check', 'scale', 'Erratum Reminder', 'State which **2 Church policies** moved into **KT 3.3** from June 2026.', '**Answer:** Concordat / Reich Church'],
      ],
      mapRef: { num: 3, page: 20, label: 'Concentration Camps (1933–39)' },
      imgs: [{ src: 'images/weimar_nazi_germany/kt3/wng_l10_iconic_himmler_heydrich_1938.jpg', cap: '**Himmler (left) & Heydrich (March 1938):** Leaders of the SS, Gestapo, SD and concentration camp system' }],
    },

    // KT 3.3 (p. 23 <-> Recall pp. 56–57) — INCLUDES JUNE 2026 ISSUE 6 ERRATUM!
    {
      id: 'lesson_3_3', ktNum: 3, ktCode: 'KT 3.3', title: 'Propaganda, Culture & the Churches', dates: '1933–1939',
      flow: [
        { k: 'Censor', t: 'Goebbels, press bans & **1933 book burnings**' },
        { k: 'Media', t: '**VE 301 radios**, **rallies** & **1936 Olympics**' },
        { k: 'Arts', t: 'Chamber of Culture; “degenerate art”' },
        { k: 'Churches', t: '**Concordat (33)** & **Reich Church** (Erratum)' },
      ],
      sections: [
        { h: '1 · Goebbels, Media, Rallies & Berlin Olympics', b: [
          '**Ministry of Propaganda (Mar 1933):** Controlled newspapers (*Editors Law*), films & **May 1933 book burnings** (20k+ books).',
          '***Volksempfänger* VE 301:** Cheap radio (**~70% of homes, 1939**); rallies (**Speer’s “Cathedral of Light”**).',
          '**1936 Berlin Olympics:** Removed anti-Jewish signs temporarily; German athletes topped medals — **Jesse Owens won 4 golds**.',
        ] },
        { h: '2 · Control of Culture & the Arts', b: [
          '**Reich Chamber of Culture (1933):** Artists, writers & musicians had to register or lose their jobs.',
          '**Banned vs praised:** Weimar **Bauhaus, jazz & Otto Dix** labelled *“degenerate art”*; realist heroic art & classical music promoted.',
          '**Architecture & film:** Stone halls (Speer); **Goebbels vetted scripts** for comedies & propaganda (*Triumph of the Will*, 1935).',
        ] },
        { h: '3 · Churches: Concordat & Reich Church *(Erratum)*', b: [
          '**Catholic Concordat (Jul 1933):** Pope agreed clergy stayed out of politics; Hitler promised religious freedom — **later broken**.',
          '**Protestant Reich Church (1933):** Headed by Nazi-backed **Ludwig Müller**; *“German Christians”* pushed swastika & nationalism.',
          '**Outcome:** Catholic youth groups shut & priests arrested; Protestant **Confessing Church (1934)** split away in resistance.',
        ] },
      ],
      pov: [
        ['Persuasion turned millions into willing supporters by linking Hitler to order, modern radio, and national pride.', 'Controlling films, rallies, and schools made alternative opinions hard to hear or share.'],
        ['Propaganda had limits: foreign broadcasts persisted, jazz stayed popular, and Churches retained deep loyalty.', 'Behind every rally stood censorship and the Gestapo — citizens knew questioning carried real risk.'],
      ],
      sig: [
        '**June 2026 Issue 6 Erratum:** Always place **Concordat (Jul 1933)** & **Reich Church (1933)** inside KT 3.3 (→ VF 3 p. 23).',
        'Pair **VE 301 radio** with the **c. 1938 dial caption above** — post-Anschluss sets added Vienna, Linz, Graz & Innsbruck.',
      ],
      figures: [['Joseph Goebbels', 'Minister of Propaganda (1933)'], ['Albert Speer', 'Rally designer & Reich architect'], ['Ludwig Müller', 'Head of Nazi Reich Church (1933)']],
      terms: [['Censorship', 'Banning rival ideas & news'], ['Volksempfänger', 'Short-range “People’s Radio”'], ['Degenerate art', 'Modern art banned by Nazis'], ['1936 Olympics', 'Berlin showcase (Jesse Owens)'], ['Concordat (1933)', 'Hitler–Pope Catholic pact'], ['Reich Church', 'State-backed Protestant body']],
      stats: [['~70%', 'Homes owning radio (1939)'], ['20k+', 'Books burnt (May 1933)'], ['4 golds', 'won by Jesse Owens (1936)']],
      studio: [
        ['1 · Sketch', 'pencil', 'Goebbels’s 4-Spoke Wheel', 'Put **Controlling Minds** at centre → **Radio/Press**, **Rallies/Sport**, **Arts**, **Churches**.', '**Erratum:** KT 3.3'],
        ['2 · Speak Aloud', 'speech', '1936 Olympics Goal vs Limit', 'Say aloud **2 Nazi wins** at Berlin 1936 and **1 moment** undermining Nazi racial claims.', '**Check:** Jesse Owens'],
        ['3 · Compare', 'scale', 'Concordat vs Reich Church', 'Contrast Hitler’s deal with **Catholics** versus **Protestants** in 1933.', '**Link:** VF 3 p. 23'],
      ],
      imgs: [{ src: 'images/weimar_nazi_germany/kt3/wng_l11_s1_volksempfaenger_ve301_hires.jpg', cap: '**VE 301 *Volksempfänger* Radio (c. 1938):** Short-range Bakelite dial listing German & post-Anschluss Austrian transmitters only' }],
    },

    // KT 3.4 (p. 24 <-> Recall pp. 58–59)
    {
      id: 'lesson_3_4', ktNum: 3, ktCode: 'KT 3.4', title: 'Opposition, Resistance & Conformity', dates: '1933–1939',
      flow: [
        { k: 'Scale', t: '**Most Germans conformed** via fear & pride' },
        { k: 'Churches', t: '**Niemöller**, Confessing Church & **Pius XI**' },
        { k: 'Youth', t: '**Edelweiss Pirates** & **Swing Youth**' },
        { k: 'Limits', t: 'Fragmented; **no unified threat** pre-1939' },
      ],
      sections: [
        { h: '1 · Scale of Support & Everyday Conformity', b: [
          '**High conformity:** Fear of Gestapo + **falling unemployment, regained Saar (1935) & pride** kept most citizens quiet.',
          '**Private grumbling:** Secret **SPD exile reports (Sopade)** noted low wages & anger, yet open strikes stayed rare.',
          '**Left-wing limits:** SPD & KPD were banned, divided, and forced underground — thousands jailed in 1933–39.',
        ] },
        { h: '2 · Opposition From the Churches', b: [
          '**Confessing Church (1934):** Founded by **Pastor Martin Niemöller** & **Dietrich Bonhoeffer** against the Reich Church.',
          '**Courage & cost:** **~6,000 pastors joined** (vs ~2,000 German Christians); **~800 arrested** — Niemöller jailed **from 1937**.',
          '**Catholic voice:** **Pope Pius XI’s *With Burning Anxiety* (1937)** attacked Nazi racial ideas inside 11,000 churches.',
        ] },
        { h: '3 · Opposition From the Young', b: [
          '**Edelweiss Pirates:** Working-class teens who hiked, sang anti-Nazi songs, grew longer hair & **clashed with Hitler Youth patrols**.',
          '**Swing Youth:** Middle-class teens in Hamburg & Berlin loving **banned US jazz, dancing & British/US clothes**.',
          '**Significance:** Proved youth indoctrination was **incomplete** — yet remained cultural defiance, not armed overthrow.',
        ] },
      ],
      pov: [
        ['Bravery mattered: thousands of pastors, left-wing activists, and teenagers refused to surrender private conscience.', 'Church opposition forced Hitler to soften open attacks on Christian worship during the 1930s.'],
        ['Resistance remained small, divided, and focused on single issues — never seriously threatening Hitler’s grip before 1939.', 'Many Germans who complained privately still backed Nazi foreign gains and social order.'],
      ],
      sig: [
        'Balance every essay: **opposition existed, yet never overturned the police state** during 1933–39.',
        'Directly counters exaggerated claims inside **Interpretation 1 (Q3d p. 89)**.',
      ],
      figures: [['Martin Niemöller', 'Confessing Church leader (jailed 1937)'], ['Dietrich Bonhoeffer', 'Pastor opposing Reich Church'], ['August Landmesser', 'Refused salute (Hamburg, 1936)']],
      terms: [['Conformity', 'Going along publicly with rules'], ['Passive resistance', 'Non-violent everyday defiance'], ['Confessing Church', '1934 independent Protestant group'], ['With Burning Anxiety', '1937 papal critique letter'], ['Edelweiss Pirates', 'Working-class rebel youth'], ['Swing Youth', 'Jazz-loving rebel teenagers']],
      stats: [['~6,000', 'Confessing Church pastors'], ['~800', 'Pastors jailed by 1937'], ['1936', 'Landmesser dockyard photo']],
      studio: [
        ['1 · Sketch', 'pencil', 'Spectrum of Behaviour', 'Draw a line from **Active Support → Conformity → Cultural Defiance → Resistance**; place 4 groups.', '**Include:** Pirates / Swing'],
        ['2 · Speak Aloud', 'speech', 'Pirates vs Swing Youth', 'State aloud **2 differences** in class and style between **Edelweiss Pirates** and **Swing Youth**.', '**Check:** Music & patrols'],
        ['3 · Judge', 'scale', 'Why No Coup Pre-1939?', 'List **3 reasons** opposition stayed limited (fear, divided groups, early successes).', '**Link:** VF 3 p. 23'],
      ],
      imgs: [{ src: 'images/upgraded/gcse-p3/weimar_l12_banner_august_landmesser_1936.jpg', cap: '**Blohm+Voss Shipyard, Hamburg (13 Jun 1936):** One worker keeping arms folded amid mass Nazi salutes' }],
    },

    // KT 4.1 (p. 26 <-> Recall pp. 60–61)
    {
      id: 'lesson_4_1', ktNum: 4, ktCode: 'KT 4.1', title: 'Nazi Policies Towards Women', dates: '1933–1939',
      flow: [
        { k: 'Ideal', t: '*Kinder, Küche, Kirche* (children, kitchen, church)' },
        { k: 'Family', t: '**Marriage Loans (1933)** & **Mother’s Cross**' },
        { k: 'Work', t: 'Doctors/teachers sacked; **modest dress**' },
        { k: '1936–39', t: 'Rearmament **pulls women back to work**' },
      ],
      sections: [
        { h: '1 · Nazi Views on Women & Appearance', b: [
          '**Traditional role:** Hitler reversed Weimar freedom — women belonged at home raising fit future soldiers (**Three Ks**).',
          '**Appearance ideal:** Discouraged make-up, dyed hair, trousers, slimming & smoking; favoured **plaits, flat shoes & skirts**.',
          '**Women’s League (*NS-Frauenschaft*):** Led by **Gertrud Scholtz-Klink** to train mothers in domestic pride & Nazi values.',
        ] },
        { h: '2 · Marriage, Family & Birth Policies', b: [
          '**Law for the Encouragement of Marriage (Jun 1933):** **1,000 RM** loan cancelled **25% per child** if wives quit paid jobs.',
          '**Mother’s Cross (1938):** Bronze (4 children), Silver (6), Gold (8+) awarded annually on Hitler’s mother’s birthday.',
          '***Lebensborn* (1935):** Homes encouraging unmarried “Aryan” women to bear children with SS officers; divorce eased.',
        ] },
        { h: '3 · Employment Cuts & Late-1930s Reversal', b: [
          '**Early bans (1933–36):** Dismissed female doctors, judges & civil servants; cut university female quota to **10%**.',
          '**Mixed results:** Births rose **14.7 → 19.7 per 1,000 (1933–38)**, *yet* stayed below 1900 levels.',
          '**Rearmament U-turn (1937+):** Labour shortages forced loan rules to be eased — **working women rose 11.6m (33) → 14.6m (39)**.',
        ] },
      ],
      pov: [
        ['Incentives, prestige awards, and rising birth rates gave some women a sense of respected family status.', 'Many conservative women already welcomed returning to traditional values after Depression chaos.'],
        ['Women lost Weimar voting influence, professional careers, university places, and personal appearance choices.', 'By 1937–39, rearmament forced the regime to contradict its own stay-at-home ideology completely.'],
      ],
      sig: [
        'Shows classic Nazi contradiction: **ideology (stay home) vs economic reality (factory war needs)**.',
        'Contrast directly with Weimar’s **“New Woman”** (10% MPs, offices, shorter skirts — **KT 1.4, p. 11**).',
      ],
      figures: [['Gertrud Scholtz-Klink', 'Head of Nazi Women’s League'], ['Leni Riefenstahl', 'Female director (exception)'], ['Adolf Hitler', 'Promoted “Three Ks” domestic ideal']],
      terms: [['Three Ks', 'Children, kitchen & church'], ['Marriage Loans', '1933: 1,000 RM (25% off/child)'], ['Mother’s Cross', 'Medals for 4, 6 or 8+ children'], ['Lebensborn', '1935 SS birth-rate programme'], ['NS-Frauenschaft', 'Nazi Women’s League'], ['Duty Year', '1938 unpaid farm/home year']],
      stats: [['1,000 RM', '1933 Marriage Loan sum'], ['10%', 'Maximum female university quota'], ['14.6m', 'Women employed by 1939']],
      studio: [
        ['1 · Sketch', 'pencil', 'Weimar vs Nazi Women', 'Draw 2 columns comparing **Politics, Jobs, Appearance & Home** in 1924–29 vs 1933–39.', '**Check:** 10% MPs vs 0'],
        ['2 · Speak Aloud', 'speech', '1937 U-Turn Explained', 'Explain aloud why **rearmament** caused the regime to pull women back into factories.', '**Include:** 11.6m → 14.6m'],
        ['3 · Judge', 'scale', 'Did Policy Succeed?', 'Write 2 sentences weighing **birth-rate rises** against **missed targets & 1937 reversal**.', '**Link:** VF 4 p. 28'],
      ],
      imgs: [{ src: 'images/upgraded/gcse-p3/weimar_l13_banner_ns_frauenschaft_assembly.jpg', cap: '**NS-Frauenschaft Assembly (c. 1935–38):** Mass women’s gathering promoting Nazi domesticity and motherhood duties' }],
    },

    // KT 4.2 (p. 27 <-> Recall pp. 62–63)
    {
      id: 'lesson_4_2', ktNum: 4, ktCode: 'KT 4.2', title: 'Nazi Policies Towards the Young', dates: '1933–1939',
      flow: [
        { k: 'Aims', t: 'Breed loyal soldiers & mothers (**future Reich**)' },
        { k: 'Groups', t: '**Hitler Youth** & **BDM** (~8m by 1939)' },
        { k: 'Schools', t: '**97% Teachers’ League** & altered subjects' },
        { k: 'Limits', t: 'Boredom, drills & **rebel teen groups**' },
      ],
      sections: [
        { h: '1 · Hitler Youth & League of German Maidens', b: [
          '**Boys (Baldur von Schirach):** *Pimpfe* (6–10) → *Jungvolk* (10–14) → **Hitler Youth (14–18)**; marching, camping, shooting & obedience.',
          '**Girls:** *Jungmädel* (10–14) → **League of German Maidens (BDM, 14\u201118)**; gymnastics, cooking, sewing & racial motherhood.',
          '**Expansion laws:** Membership grew **3.5m (1934) → ~8m (1939)** via **Dec 1936 Law** & **Mar 1939 compulsory decree**.',
        ] },
        { h: '2 · Control Through Schools & Teachers', b: [
          '**Teachers:** **~97% joined the Nazi Teachers’ League**; critics fired; *Heil Hitler* started lessons; oaths sworn to Führer.',
          '**Curriculum:** **History** glorified Germany; **Biology** taught false racial hierarchy; **PE jumped to 15%** of timetable; **Maths** used war sums.',
          '**Elite schools:** *Napolas*, *Adolf Hitler Schools* & *Order Castles* trained future SS & party leaders.',
        ] },
        { h: '3 · Appeal Versus Compulsion (Paper 3 Debate)', b: [
          '**Why many joined early:** Uniforms, campfires, hiking, sports & belonging offered fun away from strict parents.',
          '**Growing resentment:** Late-1930s military drills bored older teens; rival clubs (e.g., Catholic youth) were shut down.',
          '**Evidence link:** Directly underpins **Paper 3 Exam Masterclass Q3(a\u2011d) (pp. 82 & 86–89)**.',
        ] },
      ],
      pov: [
        ['Outdoor camps, hiking, sport, and camaraderie genuinely appealed to millions of boys and girls before 1939.', 'Smart uniforms gave working-class children equal status and exciting weekend trips.'],
        ['Mandatory 1936 & 1939 laws, banned rival clubs, and 97% Nazi-aligned teachers forced rigid indoctrination.', 'Rising defiance (Edelweiss Pirates & Swing Youth) showed youth control never achieved total obedience.'],
      ],
      sig: [
        '**Direct exam anchor** for this book’s full **Q3(a)–(d) worked model spread (pp. 82, 86–89)**.',
        'Always cover **both** youth groups (*outside school*) AND **curriculum/teachers** (*inside school*).',
      ],
      figures: [['Baldur von Schirach', 'Reich Youth Leader, 1933'], ['Bernhard Rust', 'Minister of Education (1934)'], ['Edelweiss Pirates', 'Rejected compulsory drills']],
      terms: [['Hitler Youth (HJ)', 'Boys’ Nazi group (14\u201118)'], ['BDM', 'League of German Maidens'], ['Nazi Teachers’ League', '~97% of teachers enrolled'], ['Dec 1936 Law', 'State claim over all youth'], ['Napolas', 'Elite Nazi boarding schools'], ['Eugenics', 'False racial biology lessons']],
      stats: [['3.5m', 'Youth members by late 1934'], ['~8.0m', 'Members after Mar 1939 law'], ['~97%', 'Teachers in Nazi League']],
      studio: [
        ['1 · Sketch', 'pencil', 'Boys vs Girls Youth Grid', 'Compare **Ages 10–18**, **Key Activities** & **Future Role** for Hitler Youth vs BDM.', '**Check:** PE 15%'],
        ['2 · Speak Aloud', 'speech', 'Q3(d) Two-Side Pitch', 'State aloud **1 fact supporting Int 2 (appeal)** and **1 fact supporting Int 1 (compulsion)**.', '**Link:** pp. 88–89'],
        ['3 · Check', 'scale', 'Inside vs Outside School', 'List **2 classroom changes** (syllabus/teachers) and **2 out-of-school laws** (1936/1939).', '**Target:** Full breadth'],
      ],
      imgs: [{ src: 'images/upgraded/gcse-p3/weimar_l14_banner_hitler_youth_nuremberg_1935.jpg', cap: '**Nuremberg (September 1935):** Hitler and Reich Youth Leader Baldur von Schirach inspecting Hitler Youth ranks' }],
    },

    // KT 4.3 (p. 28 <-> Recall pp. 64–65)
    {
      id: 'lesson_4_3', ktNum: 4, ktCode: 'KT 4.3', title: 'Employment & Living Standards', dates: '1933–1939',
      flow: [
        { k: 'RAD', t: 'Manual camps, **autobahns** & public works' },
        { k: '1935+', t: '**Rearmament & conscription** cut jobless' },
        { k: 'Hidden', t: '**Invisible unemployment** skews figures' },
        { k: 'DAF/KdF', t: 'Perks vs **longer hours & lost unions**' },
      ],
      sections: [
        { h: '1 · Cutting Unemployment: Real & Hidden', b: [
          '**RAD (1935):** Compulsory 6-month labour service for men aged 18–25 (low pay, military-style camps, digging ditches).',
          '**Autobahns & public works:** Built **~3,500 km** of motorways (target 7,000 km), hospitals & schools (**~125k peak jobs**).',
          '**Rearmament (big driver):** Military spending jumped **3.5bn (33) → 26bn marks (38)**; **1935 conscription** put 1.4m in army.',
        ] },
        { h: '2 · Invisible Unemployment (Distorted Data)', b: [
          '**Left off official lists:** **Women forced out** of jobs, **Jewish workers sacked**, part-time labour & **prisoners in camps**.',
          '**Headline vs reality:** Registered jobless fell **~6m (1932) → ~300,000 (1939)** — yet true drop was partly statistical.',
          '**Paper 3 takeaway:** Treat the headline drop as a mix of real rearmament jobs and excluded groups.',
        ] },
        { h: '3 · Worker Life: DAF, KdF & Beauty of Labour', b: [
          '**German Labour Front (DAF, Robert Ley):** Replaced banned unions — **strikes banned**, wages frozen, **hours rose 43 → 49 hours/week**.',
          '**Strength Through Joy (KdF):** Cruises & **5 RM/week KdF-Wagen** savings (**zero cars delivered by 1939**).',
          '**Beauty of Labour (SdA):** Better factory canteens & lighting — workers often paid through unpaid extra shifts.',
        ] },
      ],
      pov: [
        ['Steady jobs, lower crime, KdF holidays, and rebuilt national confidence improved life for many loyal workers.', 'Industrial owners thrived as strikes stopped and rearmament orders boomed after 1935.'],
        ['Real freedom vanished: unions banned, hours grew 43 → 49/week, and prices rose faster than wages.', 'Official jobless drops hid sacked Jewish citizens, dismissed women, camp inmates & low-paid RAD men.'],
      ],
      sig: [
        'Always distinguish **real job creation** (rearmament) from **invisible unemployment** tricks in Paper 3.',
        'Pair **KdF-Wagen savings stamp card** directly with consumer disappointment (**zero delivered by 1939**).',
      ],
      figures: [['Hjalmar Schacht', 'New Plan economics (1934–37)'], ['Robert Ley', 'Head of German Labour Front'], ['Hermann Göring', 'Four-Year Plan (1936+)']],
      terms: [['RAD', 'Reich Labour Service (1935)'], ['Invisible unemployment', 'Unlisted women/Jews/camp men'], ['Rearmament', 'Weapons build-up (1935+)'], ['DAF', 'Labour Front replacing unions'], ['Strength Through Joy', 'KdF perks & travel scheme'], ['Beauty of Labour', 'Factory lighting/canteen drive']],
      stats: [['~300k', 'Official jobless (1939)'], ['49 hours', 'Average working week (1939)'], ['0', 'KdF cars delivered by 1939']],
      studio: [
        ['1 · Sketch', 'pencil', 'Hidden Jobless Pie', 'List **4 groups missing** from official 1939 Nazi jobless figures on scrap paper.', '**Check:** Women / Jews'],
        ['2 · Speak Aloud', 'speech', 'Better or Worse Off?', 'Give aloud **2 KdF perks** and **2 hidden costs** (hours, unions, food prices) for workers.', '**Check:** Zero KdF cars'],
        ['3 · Compare', 'scale', 'Autobahns vs Rearmament', 'Note why **rearmament + conscription** cut unemployment far more than motorway jobs.', '**Check:** 1.4m army'],
      ],
      imgs: [{ src: 'images/weimar_nazi_germany/kt4/wng_kt4_l15_b3_kdf_wagen_sparkarte_1939.jpg', cap: '**KdF-Wagen Savings Card (July 1939):** Workers pasted 5-RM weekly stamps — yet zero cars were delivered before September 1939' }],
    },

    // KT 4.4 (p. 29 <-> Recall pp. 66–67)
    {
      id: 'lesson_4_4', ktNum: 4, ktCode: 'KT 4.4', title: 'Persecution of Minorities', dates: '1933–1939',
      flow: [
        { k: 'Ideology', t: '**Eugenics**, racial hierarchy & *Herrenvolk*' },
        { k: '1933–35', t: '**Boycott**, Sterilisation & **Nuremberg Laws**' },
        { k: '1936–38', t: 'Job bans, passport **‘J’** & forced loss' },
        { k: 'Nov 1938', t: '***Kristallnacht*** violence & emigration' },
      ],
      sections: [
        { h: '1 · Racial Beliefs & Persecuted Minorities', b: [
          '**Social Darwinism & racial hierarchy:** Ranked Germans as *“master race”*; branded Jews, **Slavs, Roma & Sinti** ***Untermenschen*** (“subhumans”).',
          '**Disabled people:** **July 1933 Hereditary Health (Sterilisation) Law** forced **~320k–400k** people to be sterilised.',
          '**Other groups:** Roma & Sinti hit by **1935 Nuremberg Laws**/camps; **~50k gay men** jailed under **Paragraph 175**.',
        ] },
        { h: '2 · Escalation Against Jewish People (1933–38)', b: [
          '**1 Apr 1933 Boycott:** SA picketed Jewish shops; **Civil Service Law** sacked Jewish judges, teachers & doctors.',
          '**Nuremberg Laws (15 Sep 1935):** *Reich Citizenship Law* stripped German citizenship; *Blood Protection Law* banned intermarriage.',
          '**Daily isolation:** School expulsions, park bans, *Der Stürmer* hatred & property seized (*Aryanisation*, 1938).',
        ] },
        { h: '3 · *Kristallnacht* & Forced Emigration (1938–39)', b: [
          '**9–10 Nov 1938 (*Kristallnacht*):** Triggered by Paris shooting; **Goebbels & Heydrich** coordinated nationwide attacks.',
          '**Toll:** **267+ synagogues burnt (1,000+ damaged)**, **7,500 shops smashed**, **91+ killed**, **~30,000 jailed** & **1bn RM fine**.',
          '**Emigration:** **~300k Jewish Germans** fled by 1939 (**~10,000 children** via British *Kindertransport*); foreign quotas blocked many.',
        ] },
      ],
      pov: [
        ['Steady legal exclusion (1933–37) systematically stripped citizenship, livelihoods, and public safety before 1938.', 'Anti-Jewish propaganda and school lessons normalised prejudice across ordinary neighbourhoods.'],
        ['November 1938 (*Kristallnacht*) marked a decisive turn from legal discrimination to open, coordinated state violence.', 'British diplomatic reports noted shock among many onlookers — showing violence was state-directed, not spontaneous.'],
      ],
      sig: [
        '**Strict Paper 3 boundary:** Stop precisely at **September 1939** (pre-war exclusion, *Kristallnacht*, forced emigration).',
        'Pair with **Visual Focus 4 (p. 28)** for complete sober precision across all persecuted groups.',
      ],
      figures: [['Reinhard Heydrich', 'Sent 10 Nov 1938 arrest orders'], ['Julius Streicher', 'Published Der Stürmer hatred'], ['Joseph Goebbels', 'Helped spark Nov 1938 pogrom']],
      terms: [['Eugenics', 'False “racial improvement” ideas'], ['Sterilisation Law', 'July 1933 forced surgery'], ['Nuremberg Laws', '1935 loss of citizenship'], ['Aryanisation', 'Forced seizure of Jewish firms'], ['Kristallnacht', '9–10 Nov 1938 pogrom'], ['Kindertransport', '1938–39 UK child rescue']],
      stats: [['15 Sep 35', 'Nuremberg Laws enacted'], ['~30,000', 'Men sent to camps (Nov 1938)'], ['1bn RM', 'Fine levied on Jewish citizens']],
      studio: [
        ['1 · Sketch', 'pencil', '1933 → 1939 Escalator', 'Mark 4 dates: **Apr 1933 Boycott → Sep 1935 Nuremberg → 1938 Bans → Nov 1938 Pogrom**.', '**Stop at:** Sep 1939'],
        ['2 · Speak Aloud', 'speech', 'Why Nov 1938 Shifted Policy', 'Explain calmly how *Kristallnacht* differed from 1933–37 legal restrictions in scale & method.', '**Include:** Heydrich orders'],
        ['3 · Check', 'scale', 'All Minority Groups', 'Recall **1 exact policy** affecting **Roma/Sinti**, **disabled people**, **gay men**, and **Slavs**.', '**Check:** 1933 Law'],
      ],
      imgs: [{ src: 'images/upgraded/gcse-p3/weimar_l16_banner_aachen_synagogue_kristallnacht_1938.jpg', cap: '**Old Synagogue, Aachen (Nov 1938):** Interior destruction following coordinated state-directed *Kristallnacht* arson' }],
    },
  ],

  // 14 Essential Treaties, Laws & Decrees (p. 32)
  treatiesRunTitle: 'Key Treaties, Laws & Decrees',
  treatiesRunSub: '1918–1939 Reference',
  treatiesKicker: 'Whole-Course Constitutional, Diplomatic & Legal Reference',
  treatiesHeading: '14 Essential Treaties, Laws & Decrees (1918–1939)',
  treatiesSub: 'Quote exact laws and dates in Paper 3 answers to demonstrate Grade 8–9 historical precision.',
  treatiesCol1: 'Treaty / Law',
  treatiesHook: '<b>EXAM MEMORY HOOK — DON&rsquo;T MIX THESE DECREES:</b> <b>Emergency Decree (28 Feb 1933)</b> = suspended civil rights after fire. &nbsp;&middot;&nbsp; <b>Enabling Act (23 Mar 1933)</b> = let Hitler pass laws alone. &nbsp;&middot;&nbsp; <b>Nuremberg Laws (15 Sep 1935)</b> = stripped Jewish citizenship. &nbsp;&middot;&nbsp; <b>Hitler Youth Law (1 Dec 1936)</b> = state youth control (compulsory Mar 1939).',
  treaties: [
    ['Armistice', '11 Nov 1918', 'Ended WWI fighting; Germany vacated occupied western lands.', 'Sparked the false “stab in the back” myth against Weimar.', 1],
    ['Treaty of Versailles', '28 Jun 1919', 'War guilt, £6.6bn bill, 100k army, 13% land & colonies lost.', 'Deep nationalist resentment exploited by Kapp & Hitler.', 1],
    ['Weimar Constitution', '11 Aug 1919', 'Universal vote (20+), Bill of Rights, PR voting & Article 48.', 'Strong freedoms, yet unstable coalitions & decree loophole.', 1],
    ['Rentenmark Decree', '15 Nov 1923', 'Temporary land-backed currency replacing worthless paper mark.', 'Halted hyperinflation & restored basic economic trust.', 1],
    ['Dawes Plan', 'Apr 1924', 'Reparations reset to 1bn marks/yr; 800m gold marks US loans.', 'Revived industry, yet tied Germany to Wall Street loans.', 1],
    ['Locarno Pact', 'Oct 1925', 'Guaranteed western borders (France/Belgium); eastern left open.', 'Won international respect & 1926 League entry.', 1],
    ['Kellogg–Briand Pact', 'Aug 1928', '62 nations renounced war as foreign-policy tool.', 'Warm goodwill, yet zero military enforcement mechanism.', 1],
    ['Young Plan', '1929', 'Reduced reparations £6.6bn → £2bn payable until 1988.', 'Lowered taxes before October 1929 Crash undid recovery.', 1],
    ['Emergency Decree', '28 Feb 1933', 'Article 48 suspended speech, press, assembly & mail privacy.', '4,000 Communists jailed; legal foundation of terror.', 3],
    ['Enabling Act', '23 Mar 1933', 'Passed 444–94: let Hitler pass laws without Reichstag for 4 years.', 'Ended parliamentary democracy under a legal facade.', 3],
    ['Concordat', 'Jul 1933', 'Vatican–Hitler pact: worship freedom vs political silence (KT 3.3).', 'Split Catholic resistance; later violated by Nazis.', 3],
    ['One-Party Law', '14 Jul 1933', 'Outlawed all political parties except the NSDAP.', 'Completed legal move to a single-party dictatorship.', 3],
    ['Nuremberg Laws', '15 Sep 1935', 'Citizenship stripped; marriage/relations with Jews banned.', 'Legalised racial persecution across everyday life.', 4],
    ['Hitler Youth Law', '1 Dec 1936', 'Organised German youth inside HJ (compulsory Mar 1939).', 'Extended state indoctrination across nearly 8m teens.', 4],
  ],

  // 16 Commercially Cleared PD Portraits (pp. 34–35)
  whosWhoKicker: '16 Key Figures Across 1918–1939 · Audio Bios Included',
  whosWhoTitles: [
    'Who’s Who: Weimar Republic & Collapse (1918–1933)',
    'Who’s Who: Dictatorship, Opposition & Life (1933–1939)',
  ],
  whosWhoRunSub: ['KT 1–2 Key Figures (1–8)', 'KT 3–4 Key Figures (9–16)'],
  whosWhoPortraits: [
    { name: 'Friedrich Ebert', role: 'SPD President', dates: '1871–1925', ktNum: 1, img: 'images/weimar_nazi_germany/kt1/wng_l01_cameo_friedrich_ebert.jpg', crop: 'top', facts: ['Led 1918 republic & Armistice', 'Ebert–Groener Pact (Nov 1918)', 'Used Article 48 136 times'] },
    { name: 'Marie Juchacz', role: 'SPD Deputy', dates: '1879–1956', ktNum: 1, img: 'images/aqa_germany/ki_marie_juchacz.jpg', crop: 'top', cropBox: [0.06, 0.04, 0.44, 0.42], facts: ['First woman to address parliament', 'Spoke in Weimar (Feb 1919)', 'Symbol of 1919 women’s vote'] },
    { name: 'Walther Rathenau', role: 'Foreign Minister', dates: '1867–1922', ktNum: 1, img: 'images/weimar_nazi_germany/kt1/wng_l02_cameo_walther_rathenau.jpg', crop: 'top', facts: ['Signed Rapallo Treaty (1922)', 'Targeted as Jewish republican', 'Murdered by far-right gunmen'] },
    { name: 'Gustav Stresemann', role: 'Chancellor & FM', dates: '1878–1929', ktNum: 1, img: 'images/weimar_nazi_germany/kt1/wng_l03_b4_stresemann_kellogg_briand_1928.jpg', crop: 'top', cropBox: [0.24, 0.16, 0.25, 0.38], facts: ['Rentenmark (1923) & Dawes (1924)', 'Locarno (1925) & League (1926)', 'Died weeks before 1929 Crash'] },
    { name: 'Walter Gropius', role: 'Bauhaus Founder', dates: '1883–1969', ktNum: 1, img: 'images/weimar_nazi_germany/kt1/wng_l04_cameo_walter_gropius_1919.jpg', crop: 'top', facts: ['Led modernist design school', 'Steel/glass Dessau campus (1925)', 'Condemned by Nazi critics'] },
    { name: 'Heinrich Brüning', role: 'Chancellor', dates: '1885–1970', ktNum: 2, img: 'images/weimar_nazi_germany/kt2/wng_l2_3_cameo_heinrich_bruning_1931.jpg', crop: 'top', facts: ['Cut benefits; raised taxes', 'Ruled via Article 48 decrees', 'Nicknamed “Hunger Chancellor”'] },
    { name: 'Kurt von Schleicher', role: 'General & Chancellor', dates: '1882–1934', ktNum: 2, img: 'images/upgraded/gcse-p3/weimar_l08_s1_kurt_von_schleicher_1932.jpg', crop: 'top', facts: ['Last Weimar Chancellor (Dec 1932)', 'Failed to split Nazi Party', 'Murdered in Long Knives (1934)'] },
    { name: 'Paul von Hindenburg', role: 'Reich President', dates: '1847–1934', ktNum: 2, img: 'images/weimar_nazi_germany/kt2/wng_l2_4_cameo_paul_von_hindenburg.jpg', crop: 'top', facts: ['Beat Hitler 53%–37% (Apr 1932)', 'Appointed Hitler (30 Jan 1933)', 'Death freed Führer post (1934)'] },

    { name: 'Adolf Hitler', role: 'NSDAP / Führer', dates: '1889–1945', ktNum: 2, img: 'images/weimar_nazi_germany/kt2/wng_l2_1_cameo_hitler_early_1923.jpg', crop: 'top', facts: ['Took over NSDAP (Jul 1921)', 'Chancellor Jan 1933; Enabling Act', 'Merged Führer post (Aug 1934)'] },
    { name: 'Ernst Röhm', role: 'SA Commander', dates: '1887–1934', ktNum: 3, img: 'images/weimar_individuals/ernst_r_hm.jpg', crop: 'top', facts: ['Grew SA past 2 million men', 'Wanted SA merged into Army', 'Purged 30 June 1934 (SS)'] },
    { name: 'Himmler & Heydrich', role: 'SS, Gestapo & SD', dates: '1933–1939', ktNum: 3, img: 'images/weimar_nazi_germany/kt3/wng_l10_iconic_himmler_heydrich_1938.jpg', crop: 'top', facts: ['Ran camps, SS & Gestapo', 'Heydrich led SD & 1938 orders', 'Built police state bypassing courts'] },
    { name: 'Joseph Goebbels', role: 'Propaganda Minister', dates: '1897–1945', ktNum: 3, img: 'images/weimar_individuals/joseph_goebbels.jpg', crop: 'top', facts: ['Censored press, film & arts', 'Backed VE 301 radio & rallies', 'Co-sparked Nov 1938 pogrom'] },
    { name: 'Martin Niemöller', role: 'Confessing Church', dates: '1892–1984', ktNum: 3, img: 'images/weimar_individuals/martin_niem_ller.jpg', crop: 'top', facts: ['Resisted Nazi Reich Church', 'Led Pastors’ Emergency League', 'Imprisoned from 1937 onwards'] },
    { name: 'Dietrich Bonhoeffer', role: 'Pastor & Critic', dates: '1906–1945', ktNum: 3, img: 'images/weimar_individuals/dietrich_bonhoeffer.jpg', crop: 'top', facts: ['Joined Confessing Church (1934)', 'Ran underground seminary', 'Opposed Nazi racial decrees'] },
    { name: 'Gertrud Scholtz-Klink', role: 'Women’s Leader', dates: '1902–1999', ktNum: 4, img: 'images/weimar_individuals/gertrud_scholtz_klink.jpg', crop: 'top', facts: ['Headed NS-Frauenschaft', 'Promoted domestic motherhood', 'Spread Three Ks across millions'] },
    { name: 'Baldur von Schirach', role: 'Youth Leader', dates: '1907–1974', ktNum: 4, img: 'images/weimar_nazi_germany/kt4/wng_kt4_l14_cameo_baldur_von_schirach_1937.jpg', crop: 'top', cropBox: [0.33, 0.16, 0.30, 0.32], facts: ['Ran Hitler Youth & BDM', 'Expanded groups via 1936 law', 'Reached ~8m members (1939)'] },
  ],

  // Required for Gate 6 (mock overlap check against kdp_book_mock_presets.json)
  examPracticeBank: [
    {
      group: 'Paper 3 Mock Exam Paper — Section A (p. 81)',
      items: [
        { q: 'Q1', stem: 'Give two things you can infer from Source A about the recovery of the Weimar Republic in the years 1924–29.', marks: '4m' },
        { q: 'Q2(a)', stem: 'Explain why the Weimar Constitution created weaknesses for the new Republic in the years 1919–29.', marks: '12m' },
        { q: 'Q2(b)', stem: 'Explain why there was limited support for the Nazi Party in the years 1924–28.', marks: '12m' },
      ],
    },
    {
      group: 'Paper 3 Mock Exam Paper — Section B (p. 82)',
      items: [
        { q: 'Q3(a)', stem: 'How useful are Sources B and C for an enquiry into Nazi policies towards the young in the years 1933–39?', marks: '8m' },
        { q: 'Q3(b)', stem: 'Study Interpretations 1 and 2. They give different views about Nazi policies towards the young in the years 1933–39. What is the main difference between these views?', marks: '4m' },
        { q: 'Q3(c)', stem: 'Suggest one reason why Interpretations 1 and 2 give different views about Nazi policies towards the young in the years 1933–39.', marks: '4m' },
        { q: 'Q3(d)', stem: 'How far do you agree with Interpretation 2 about Nazi policies towards the young in the years 1933–39?', marks: '16+4m' },
      ],
    },
  ],

  // 4-Page Fillable Visual Knowledge Organiser Timeline (pp. 86–89)
  fillableTimelineOrganiser: [
    {
      pageNum: 86, ktBadge: 'PART 1 OF 4 · KT 1 · 1918–1929',
      heading: 'Fillable Visual Knowledge Organiser: 1918–1929',
      range: 'The Weimar Republic: Birth, Crisis & Recovery',
      accentKt: 1, hasExamClock: false,
      rows: [
        {
          ktNum: 1, code: '1.1', dates: '1918–19', title: 'Origins & Weimar Constitution', checkPages: 'Check: pp. 6–7, 12',
          stages: [
            { tag: 'NOV 1918', prompt: 'Abdication & Armistice', cue: 'Kiel mutiny & stab-in-back' },
            { tag: 'AUG 1919', prompt: 'Constitution Strengths', cue: '20+ vote & Bill of Rights' },
            { tag: 'WEAKNESS', prompt: 'PR & Article 48', cue: '28+ parties & 136 decrees' },
          ],
          linkPrompt: 'Link → How did defeat and Constitution flaws weaken early trust?',
          wordBank: ['Kiel mutiny', 'Friedrich Ebert', 'Dolchstoßlegende', 'Proportional representation', 'Article 48', 'Ebert–Groener Pact'],
        },
        {
          ktNum: 1, code: '1.2', dates: '1919–23', title: 'Early Challenges & 1923 Crisis', checkPages: 'Check: pp. 8–9',
          stages: [
            { tag: 'JUN 1919', prompt: 'Versailles (Diktat)', cue: '£6.6bn, 100k army, 13% land' },
            { tag: '1919–20', prompt: 'Spartacists & Kapp', cue: 'Freikorps vs general strike' },
            { tag: '1923', prompt: 'Ruhr & Hyperinflation', cue: 'Strike, print & savers ruined' },
          ],
          linkPrompt: 'Link → Why did 1923 leave middle-class voters scarred after 1929?',
          wordBank: ['Article 231', 'Polish Corridor', 'Luxemburg', 'Wolfgang Kapp', 'Passive resistance', '4.2tn marks = $1'],
        },
        {
          ktNum: 1, code: '1.3–1.4', dates: '1924–29', title: 'Recovery & Changes in Society', checkPages: 'Check: pp. 10–11',
          stages: [
            { tag: '1923–24', prompt: 'Rentenmark & Dawes', cue: '800m gold marks US loans' },
            { tag: '1925–29', prompt: 'Locarno, League & Young', cue: 'Western borders & £2bn bill' },
            { tag: 'SOCIETY', prompt: 'Living, Women & Culture', cue: '10% MPs, Bauhaus & backlash' },
          ],
          linkPrompt: 'Link → Explain Stresemann’s “dancing on a volcano” warning:',
          wordBank: ['Rentenmark', 'Dawes Plan (1924)', 'Locarno Pact (1925)', 'League (1926)', 'Bauhaus / Dix', 'New Woman'],
        },
      ],
    },
    {
      pageNum: 87, ktBadge: 'PART 2 OF 4 · KT 2 · 1919–1933',
      heading: 'Fillable Visual Knowledge Organiser: 1919–1933',
      range: 'Hitler’s Rise to Power & Backstairs Deal',
      accentKt: 2, hasExamClock: false,
      rows: [
        {
          ktNum: 2, code: '2.1', dates: '1919–22', title: 'Early Nazi Party & SA', checkPages: 'Check: p. 13',
          stages: [
            { tag: '1919–20', prompt: 'DAP & 25 Points', cue: 'Drexler, Munich & swastika' },
            { tag: 'JUL 1921', prompt: 'Hitler Sole Leader', cue: 'Führerprinzip & oratory' },
            { tag: 'AUG 1921', prompt: 'SA Brownshirts', cue: 'Röhm, rallies & street force' },
          ],
          linkPrompt: 'Link → How did 1920–21 rebranding prepare the Party for crisis?',
          wordBank: ['Anton Drexler', '25-Point Programme', 'NSDAP', 'Ernst Röhm', 'Swastika', '55,000 members'],
        },
        {
          ktNum: 2, code: '2.2', dates: '1923–28', title: 'Munich Putsch & Lean Years', checkPages: 'Check: p. 14',
          stages: [
            { tag: 'NOV 1923', prompt: 'Putsch Failed', cue: '16 Nazis dead; police loyal' },
            { tag: '1924–25', prompt: 'Trial & Mein Kampf', cue: '9 months prison; legal path shift' },
            { tag: '1926–28', prompt: 'Bamberg & Gaue', cue: '34 districts; just 2.6% vote' },
          ],
          linkPrompt: 'Link → Why did Nazi support stay tiny in May 1928 (Q2b)?',
          wordBank: ['Ludendorff', 'Landsberg (1924)', 'Mein Kampf', 'Bamberg (1926)', 'Strasser split', '12 seats (1928)'],
        },
        {
          ktNum: 2, code: '2.3–2.4', dates: '1929–33', title: 'Depression & Jan 1933 Deal', checkPages: 'Check: pp. 15–17',
          stages: [
            { tag: '1929–32', prompt: 'Crash & 6m Jobless', cue: 'Brüning cuts & KPD 100 seats' },
            { tag: '1932', prompt: 'Elections & Dip', cue: '230 Jul → 196 Nov; Schleicher' },
            { tag: 'JAN 1933', prompt: 'Papen’s Deal', cue: '3 of 11 posts; Hindenburg' },
          ],
          linkPrompt: 'Link → Why did Papen open the door after Nazi votes fell?',
          wordBank: ['Wall Street Crash', 'Brüning', 'Hitler Over Germany', 'July 1932 (37.3%)', 'November 1932 (33.1%)', '30 Jan 1933'],
        },
      ],
    },
    {
      pageNum: 88, ktBadge: 'PART 3 OF 4 · KT 3 · 1933–1939',
      heading: 'Fillable Visual Knowledge Organiser: Control',
      range: 'Dictatorship, Police State, Propaganda & Opposition',
      accentKt: 3, hasExamClock: false,
      rows: [
        {
          ktNum: 3, code: '3.1', dates: '1933–34', title: 'Creation of a Dictatorship', checkPages: 'Check: pp. 18, 23',
          stages: [
            { tag: 'FEB 1933', prompt: 'Fire & Decree', cue: 'Rights suspended; 4k jailed' },
            { tag: 'MAR–JUL', prompt: 'Enabling & Bans', cue: '444–94; unions & parties gone' },
            { tag: 'JUN–AUG 34', prompt: 'Long Knives & Oath', cue: 'Röhm purged; Army to Hitler' },
          ],
          linkPrompt: 'Link → Why was purging the SA essential to win the Army?',
          wordBank: ['van der Lubbe', '28 Feb Decree', 'Enabling (444–94)', 'One-party (Jul)', '30 Jun 1934', '2 Aug 1934'],
        },
        {
          ktNum: 3, code: '3.2', dates: '1933–39', title: 'Police State & Legal System', checkPages: 'Check: pp. 19–20',
          stages: [
            { tag: 'SS & SD', prompt: 'Himmler & Heydrich', cue: '240k SS & party spying' },
            { tag: 'GESTAPO', prompt: 'Terror & Informers', cue: '~30k officers + denunciations' },
            { tag: 'CAMPS/LAW', prompt: 'Dachau & Courts', cue: 'People’s Court; no appeal' },
          ],
          linkPrompt: 'Link → How did ordinary informers multiply Gestapo fear?',
          wordBank: ['Himmler', 'Heydrich', 'Protective custody', 'Dachau (1933)', 'Buchenwald (1937)', 'People’s Court'],
        },
        {
          ktNum: 3, code: '3.3–3.4', dates: '1933–39', title: 'Propaganda, Churches & Dissent', checkPages: 'Check: pp. 21–23',
          stages: [
            { tag: 'MEDIA', prompt: 'Goebbels & 1936', cue: 'VE 301 radio, rallies & art' },
            { tag: 'CHURCHES', prompt: 'Concordat & Reich Church', cue: 'KT 3.3 June 2026 Erratum' },
            { tag: 'DISSENT', prompt: 'Pastors & Youth', cue: 'Niemöller, Pirates & Swing' },
          ],
          linkPrompt: 'Link → Explain how terror and propaganda reinforced each other:',
          wordBank: ['VE 301 (~70%)', '1936 Olympics', 'Concordat (1933)', 'Reich Church', 'Niemöller', 'Edelweiss Pirates'],
        },
      ],
    },
    {
      pageNum: 89, ktBadge: 'PART 4 OF 4 · KT 4 · 1933–1939',
      heading: 'Fillable Visual Knowledge Organiser: Daily Life',
      range: 'Women, Youth, Workers & Persecution',
      accentKt: 4, hasExamClock: true,
      rows: [
        {
          ktNum: 4, code: '4.1–4.2', dates: '1933–39', title: 'Women & Nazi Youth Policy', checkPages: 'Check: pp. 24–25',
          stages: [
            { tag: 'WOMEN', prompt: 'Three Ks & Reversal', cue: 'Loans, Cross & 1937 factories' },
            { tag: 'YOUTH', prompt: 'HJ & BDM (~8m)', cue: '1936 & Mar 1939 laws' },
            { tag: 'SCHOOLS', prompt: 'Teachers & Syllabus', cue: '97% League, PE 15%, race' },
          ],
          linkPrompt: 'Link → Compare early youth appeal vs compulsion (Q3d):',
          wordBank: ['Marriage Loans', 'Mother’s Cross', 'Scholtz-Klink', 'Schirach', 'Dec 1936 Law', '97% Teachers'],
        },
        {
          ktNum: 4, code: '4.3', dates: '1933–39', title: 'Employment & Living Standards', checkPages: 'Check: p. 26',
          stages: [
            { tag: 'JOBS', prompt: 'RAD, Roads & Arms', cue: '6m → ~300k; 1.4m army' },
            { tag: 'HIDDEN', prompt: 'Invisible Jobless', cue: 'Women, Jews & camps omitted' },
            { tag: 'DAF/KdF', prompt: 'Perks vs Costs', cue: '49 hours/week; zero KdF cars' },
          ],
          linkPrompt: 'Link → Why were official 1939 jobless figures misleading?',
          wordBank: ['RAD (1935)', 'Autobahns', 'Rearmament', 'Robert Ley / DAF', 'Strength / Joy', 'Zero KdF cars'],
        },
        {
          ktNum: 4, code: '4.4', dates: '1933–39', title: 'Persecution of Minorities', checkPages: 'Check: p. 27',
          stages: [
            { tag: 'GROUPS', prompt: 'Slavs, Roma & Disabled', cue: '1933 Sterilisation Law' },
            { tag: '1933–35', prompt: 'Boycott & Nuremberg', cue: 'Citizenship stripped (Sep 35)' },
            { tag: 'NOV 1938', prompt: 'Kristallnacht & Flight', cue: '30k jailed, 1bn RM fine' },
          ],
          linkPrompt: 'Check window ends strictly at Sep 1939 — state 1 shift in 1938:',
          wordBank: ['Sterilisation (33)', '1 Apr 1933', 'Nuremberg (35)', 'Aryanisation', '9–10 Nov 1938', 'Kindertransport'],
        },
      ],
    },
  ],

  // 90-Minute Paper 3 Exam Clock (p. 89)
  examClockTitle: '90-Minute Paper 3 Exam Clock (1HI0/31 · 52 Marks)',
  examClockSub: '48 content + 4 SPaG (on Q3d ONLY) · Stop strictly at September 1939',
  examClockBars: [
    { w: '7%', bg: '#475569', txt: 'Q1 · 6 min' },
    { w: '20%', bg: '#8C5319', txt: 'Q2a/b · 18 min' },
    { w: '31%', bg: '#5B2349', txt: 'Q3a 14 · 3b 6 · 3c 8 min' },
    { w: '33%', bg: '#3F4D36', txt: 'Q3d Essay · 30 min' },
    { w: '9%', bg: '#B45309', txt: 'Check 8m' },
  ],
  examClockGridCols: '0.85fr 1.15fr 1.35fr 1.45fr 0.9fr',
  examClock: [
    ['00–06 min', 'Q1 (4 marks)', '2 own-word inferences + 2 Source A quotes.'],
    ['06–24 min', 'Q2a/b (12 marks)', 'Pick ONE. 3 PEEL paragraphs (3rd aspect).'],
    ['24–52 min', 'Q3a–c (8+4+4)', 'Utility (14 min), diff (6 min), why (8 min).'],
    ['52–82 min', 'Q3d (16+4 SPaG)', 'Both views, HOW tone/selection & verdict.'],
    ['82–90 min', 'Proofread', 'Check Q3d SPaG, exact dates & 1918–39.'],
  ],

  // Inside Back Cover (p. 92) — Calm, Non-Repetitive Closing Page via renderBackGuide
  renderBackGuide: ({ assetCount, L, P, CFG, TOTAL_PAGES, esc, runningChrome, edgeStripHtml, author }) => {
    const c = runningChrome(L.backPg, '<b>Exam-Day Checklist &amp; Edition Details</b>', 'Inside Back Cover');
    const reminders = [
      ['1 · Pick ONE Prompt on Question 2', 'Read both Question 2(a) and Question 2(b) once, circle your strongest choice, and never answer both. Leave 30 clear minutes for Question 3(d).'],
      ['2 · Keep Sources &amp; Interpretations Separate', 'Questions 1 and 3(a) evaluate contemporary Sources A–C (AO3). Questions 3(b) and 3(d) evaluate modern Interpretations 1 and 2 (AO4). Question 3(c) connects both.'],
      ['3 · Stop Strictly at September 1939', 'Keep every date, fact, and example inside 1918–1939. Spend your final minutes checking specialist German spellings and punctuation on Question 3(d).'],
    ];
    const indexCols = [
      ['Part 1 · Visual Notes &amp; Maps', 'pp. 6–28', '16 topic pages, 3 giant maps &amp; 4 Visual Focus pages'],
      ['Reference Dossier', 'pp. 29–33', 'Election data, 14 treaties, 14 terms &amp; 16 portraits'],
      ['Part 2 · Active Recall', 'pp. 34–67', 'Opener, tracker &amp; 16 Recall Spreads'],
      ['80-Question Quiz &amp; Key', 'pp. 68–79', 'Opener, score log, Fix-It QRs &amp; Key'],
      ['Paper 3 Exam Masterclass', 'pp. 80–89', 'Quick-Map, Mock Exam Paper &amp; 7 worked models'],
      ['Fillable Visual Timeline', 'pp. 90–93', '4 arrow-linked organiser pages with Word Banks'],
    ];
    return `
  <section class="page ${c.sideCls} cf-page" data-page="${L.backPg}" data-kind="edition-details" style="--c:${P.goldBright};">
    <header class="vh" style="--c:${P.navy};">
      <div class="vh-main">
        <div class="vh-kt">Inside Back Cover &middot; Final Reminders &amp; Edition Details</div>
        <h1>Exam-Day Checklist &amp; Edition Details</h1>
        <div class="vh-q">Three calm final checks before opening your Paper 3 booklet (1 hour 30 minutes &middot; 52 marks including 4 SPaG).</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill"><b>P3</b><span>${TOTAL_PAGES} PAGES</span></div>
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml(P.goldBright)}
      <div class="c-inner wng-ibc-inner">
        <div class="wng-ibc-rems">
          ${reminders.map(([hd, body], i) => {
            const cols = [P.kt[1].main, P.kt[3].main, P.kt[4].main];
            const wash = [P.kt[1].wash, P.kt[3].wash, P.kt[4].wash];
            return `<div class="wng-ibc-rem" style="--c:${cols[i]};--w:${wash[i]};"><b>${hd}</b><p>${body}</p></div>`;
          }).join('')}
        </div>

        <div class="wng-ibc-idx-card">
          <div class="wng-ibc-idx-hd">AT-A-GLANCE BOOK INDEX &mdash; JUMP STRAIGHT TO WHAT YOU NEED</div>
          <div class="wng-ibc-idx-grid">
            ${indexCols.map(([t, pp, sub]) => `<div><div class="ix-top"><b>${t}</b><span>${pp}</span></div><small>${sub}</small></div>`).join('')}
          </div>
        </div>

        <div class="bk-stat-grid">
          <div class="bk-stat-tile" style="--c:var(--kt1);"><b>16</b><span>Examined Visual Pages</span></div>
          <div class="bk-stat-tile" style="--c:var(--kt2);"><b>3</b><span>Giant Rotated Maps</span></div>
          <div class="bk-stat-tile" style="--c:var(--kt3);"><b>16</b><span>Facing Recall Spreads</span></div>
          <div class="bk-stat-tile" style="--c:var(--gold);"><b>7</b><span>Colour-Annotated Models</span></div>
        </div>

        <div class="bk-pub-card wng-ibc-pub">
          <h4>Edition &amp; Publication Details</h4>
          <p><b>Title:</b> ${esc(CFG.title)} &mdash; <i>${esc(CFG.subtitle)}</i></p>
          <p>${author ? `<b>Written by:</b> ${esc(author)} &middot; ` : ''}<b>Publisher:</b> HistoryStep &middot; historystep.co.uk &middot; contact@historystep.co.uk</p>
          <p><b>Free Audio &amp; Revision Hub:</b> historystep.co.uk/?unit=${esc(CFG.unitId)} (scan the QR code on <b>p. ${L.hubPg}</b>)</p>
          <p><b>Edition:</b> ${esc(CFG.editionId)} (First Full-Colour Edition, 2027) &middot; ${TOTAL_PAGES} pages &middot; 8.5 &times; 11 in (215.9 &times; 279.4 mm) Standard Colour, white paper, matte finish.</p>
          <p><b>Typography:</b> Set in <i>Cinzel</i> (headings), <i>Lora</i> (editorial reading notes), and <i>Inter</i> (tables, labels, and quiz keys).</p>
          <p style="margin-top:6px;"><b>Board Disclaimer:</b> Aligned to Pearson Edexcel GCSE (9–1) History Paper 3, Option 31 (1HI0/31), 2026+ assessment model (Issue 6 Erratum). Independent publication; not endorsed by or affiliated with Pearson Education Ltd.</p>
          <p style="margin-top:4px;"><b>Commercial Rights &amp; Provenance:</b> Zero AI-generated artwork; zero external raster maps; zero ShareAlike assets; ${assetCount} verified archive and GIS assets registered on p.&nbsp;${L.provPg}.</p>
        </div>
        ${c.ftr}
      </div>
    </div>
  </section>`;
  },

  p79AudioText: 'Stream all 16 British two-voice revision recaps — ideal for recalling key Weimar and Nazi dates out loud without looking at the page.',
  p79SeriesList: 'Medicine in Britain (1HI0/11) · Superpower Relations & the Cold War (1HI0/P4) · Conflict in the Middle East (1HI0/P5) · Early Elizabethan England (1HI0/B4).',
  provLegalNote: '<b>Cartographic &amp; Legal Note:</b> All 3 rotated full-page maps (pp. 7, 9, 20) are original HistoryStep vector plates generated from Natural Earth public-domain coastlines and historical boundaries. Faithful 2D archival scans are verified under <i>THJ Systems Ltd v Sheridan</i> [2023] EWCA Civ 1354 &amp; applicable UK/US public-domain terms. Complete accession IDs &amp; URLs are held at <b>historystep.co.uk</b>.',

  // Complete untruncated picture credits & repositories for all 40 verified assets (p. 90)
  titleOverrides: {
    'images/weimar_nazi_germany/kdp_cover_reichstag_proclamation_1918.jpg': 'Crowds outside the Reichstag (9 Nov 1918)',
    'images/upgraded/gcse-p3/weimar_l01_banner_berlin_revolution_1918.jpg': 'Unter den Linden demonstration (1918–19)',
    'images/weimar_nazi_germany/maps/kdp_wng_map1_revolution_rotated.svg': 'Map 1: Revolution & Weimar (1918–19)',
    'images/upgraded/gcse-p3/weimar_l02_banner_ruhr_occupation_dortmund_1923.jpg': 'French troops in occupied Dortmund (1923)',
    'images/weimar_nazi_germany/maps/kdp_wng_map2_versailles_ruhr_rotated.svg': 'Map 2: Versailles & Ruhr (1919–23)',
    'images/upgraded/gcse-p3/weimar_l03_banner_locarno_treaties_1925.jpg': 'Locarno Pact negotiations (Oct 1925)',
    'images/weimar_nazi_germany/kt1/wng_l04_banner_potsdamer_platz_1920s.jpg': 'Potsdamer Platz traffic tower (Apr 1927)',
    'images/kapp_putsch_freikorps.jpg': 'Marinebrigade Ehrhardt, Kapp Putsch (1920)',
    'images/hitler_munich_1920s.jpg': 'Hitler & early NSDAP/SA in Munich (1923)',
    'images/hitler_landsberg_1924.jpg': 'Hitler at Landsberg Fortress (Apr 1924)',
    'images/weimar_nazi_germany/kt2/wng_l2_3_b3_hitler_goebbels_lustgarten_1932.jpg': 'Hitler & Goebbels, Lustgarten (4 Apr 1932)',
    'images/upgraded/gcse-p3/weimar_l08_banner_papen_schleicher_cabinet_1932.jpg': 'Papen’s “Cabinet of Barons” (Nov 1932)',
    'images/papen_hitler_cartoon.jpg': 'Punch: “The Temporary Triangle” (1933)',
    'images/upgraded/gcse-p3/weimar_l09_banner_reichstag_fire_chamber_1933.jpg': 'Gutted Reichstag chamber (28 Feb 1933)',
    'images/weimar_nazi_germany/kt3/wng_l10_iconic_himmler_heydrich_1938.jpg': 'Himmler & Heydrich in Vienna (Mar 1938)',
    'images/weimar_nazi_germany/maps/kdp_wng_map3_camps_rotated.svg': 'Map 3: Concentration Camps (1933–39)',
    'images/weimar_nazi_germany/kt3/wng_l11_s1_volksempfaenger_ve301_hires.jpg': 'Volksempfänger VE 301 Dyn radio (c. 1938)',
    'images/upgraded/gcse-p3/weimar_l12_banner_august_landmesser_1936.jpg': 'Blohm+Voss shipyard launch (13 Jun 1936)',
    'images/weimar_nazi_germany/kt3/wng_l10_b4_hitler_ludwig_mueller_1934.jpg': 'Hitler & Reich Bishop Müller (Sep 1934)',
    'images/upgraded/gcse-p3/weimar_l13_banner_ns_frauenschaft_assembly.jpg': 'NS-Frauenschaft mass assembly (c. 1935)',
    'images/upgraded/gcse-p3/weimar_l14_banner_hitler_youth_nuremberg_1935.jpg': 'Hitler Youth rally, Nuremberg (Sep 1935)',
    'images/weimar_nazi_germany/kt4/wng_kt4_l15_b3_kdf_wagen_sparkarte_1939.jpg': 'KdF-Wagen savings stamp card (Jul 1939)',
    'images/upgraded/gcse-p3/weimar_l16_banner_aachen_synagogue_kristallnacht_1938.jpg': 'Old Synagogue, Aachen (10 Nov 1938)',
    'images/weimar_nazi_germany/kt4/wng_kt4_l14_s2_bdm_sportfest_1937.jpg': 'BDM sports rally, Tübingen (4 Jul 1937)',
    'images/weimar_nazi_germany/kt1/wng_l01_cameo_friedrich_ebert.jpg': 'Friedrich Ebert portrait (late 1918)',
    'images/aqa_germany/ki_marie_juchacz.jpg': 'Marie Juchacz at Weimar Assembly (1919)',
    'images/weimar_nazi_germany/kt1/wng_l02_cameo_walther_rathenau.jpg': 'Walther Rathenau portrait (Jan 1922)',
    'images/weimar_nazi_germany/kt1/wng_l03_b4_stresemann_kellogg_briand_1928.jpg': 'Gustav Stresemann in Paris (Aug 1928)',
    'images/weimar_nazi_germany/kt1/wng_l04_cameo_walter_gropius_1919.jpg': 'Walter Gropius studio portrait (c. 1919)',
    'images/weimar_nazi_germany/kt2/wng_l2_3_cameo_heinrich_bruning_1931.jpg': 'Heinrich Brüning, Place Beauvau (1931)',
    'images/upgraded/gcse-p3/weimar_l08_s1_kurt_von_schleicher_1932.jpg': 'Kurt von Schleicher portrait (Nov 1932)',
    'images/weimar_nazi_germany/kt2/wng_l2_4_cameo_paul_von_hindenburg.jpg': 'Paul von Hindenburg portrait (Oct 1927)',
    'images/weimar_nazi_germany/kt2/wng_l2_1_cameo_hitler_early_1923.jpg': 'Adolf Hitler studio portrait (c. 1921–23)',
    'images/weimar_individuals/ernst_r_hm.jpg': 'Ernst Röhm in SA uniform (1933)',
    'images/weimar_individuals/joseph_goebbels.jpg': 'Joseph Goebbels portrait (1933)',
    'images/weimar_individuals/martin_niem_ller.jpg': 'Pastor Martin Niemöller (c. 1937)',
    'images/weimar_individuals/dietrich_bonhoeffer.jpg': 'Dietrich Bonhoeffer, Finkenwalde (1936)',
    'images/weimar_individuals/gertrud_scholtz_klink.jpg': 'Gertrud Scholtz-Klink (c. 1936)',
    'images/weimar_nazi_germany/kt4/wng_kt4_l14_cameo_baldur_von_schirach_1937.jpg': 'Baldur von Schirach, Bremen (1937)',
    'images/weimar_nazi_germany/kt4/wng_kt4_l14_b0_hj_march_camp_1937.jpg': 'Source B: HJ spring camp (23 Mar 1937)',
  },
  repoOverrides: {
    'images/papen_hitler_cartoon.jpg': 'British Cartoon Archive / Punch',
    'images/weimar_nazi_germany/kt1/wng_l04_banner_potsdamer_platz_1920s.jpg': 'Landesarchiv Baden-Württemberg',
    'images/upgraded/gcse-p3/weimar_l13_banner_ns_frauenschaft_assembly.jpg': 'Landesarchiv Baden-Württemberg',
    'images/weimar_nazi_germany/kt4/wng_kt4_l14_s2_bdm_sportfest_1937.jpg': 'Stadtarchiv Tübingen',
    'images/weimar_nazi_germany/kt4/wng_kt4_l14_b0_hj_march_camp_1937.jpg': 'Stadtarchiv Tübingen',
    'images/weimar_nazi_germany/kt2/wng_l2_3_b3_hitler_goebbels_lustgarten_1932.jpg': 'NAC Poland',
    'images/upgraded/gcse-p3/weimar_l09_banner_reichstag_fire_chamber_1933.jpg': 'NAC Poland',
    'images/weimar_nazi_germany/kt3/wng_l10_b4_hitler_ludwig_mueller_1934.jpg': 'NAC Poland',
    'images/upgraded/gcse-p3/weimar_l14_banner_hitler_youth_nuremberg_1935.jpg': 'NAC Poland',
    'images/upgraded/gcse-p3/weimar_l16_banner_aachen_synagogue_kristallnacht_1938.jpg': 'USHMM Archive',
    'images/upgraded/gcse-p3/weimar_l08_banner_papen_schleicher_cabinet_1932.jpg': 'BnF Gallica',
    'images/aqa_germany/ki_marie_juchacz.jpg': 'BnF Gallica',
    'images/weimar_nazi_germany/kt1/wng_l02_cameo_walther_rathenau.jpg': 'BnF Gallica',
    'images/weimar_nazi_germany/kt1/wng_l03_b4_stresemann_kellogg_briand_1928.jpg': 'BnF Gallica (Agence Rol)',
    'images/weimar_nazi_germany/kt2/wng_l2_3_cameo_heinrich_bruning_1931.jpg': 'BnF Gallica',
    'images/upgraded/gcse-p3/weimar_l08_s1_kurt_von_schleicher_1932.jpg': 'BnF Gallica',
    'images/hitler_munich_1920s.jpg': 'Bavarian State Library',
    'images/kapp_putsch_freikorps.jpg': 'Bundesarchiv',
    'images/hitler_landsberg_1924.jpg': 'Bundesarchiv',
    'images/weimar_individuals/ernst_r_hm.jpg': 'Bundesarchiv',
    'images/weimar_individuals/joseph_goebbels.jpg': 'Bundesarchiv',
    'images/weimar_individuals/martin_niem_ller.jpg': 'Bundesarchiv',
    'images/weimar_individuals/gertrud_scholtz_klink.jpg': 'Bundesarchiv',
    'images/weimar_individuals/dietrich_bonhoeffer.jpg': 'Berlin State Library',
    'images/weimar_nazi_germany/kt1/wng_l04_cameo_walter_gropius_1919.jpg': 'Klassik Stiftung Weimar',
    'images/upgraded/gcse-p3/weimar_l12_banner_august_landmesser_1936.jpg': 'FASZ / Wikimedia Commons',
  },

  extraCss: `
/* ---- WEIMAR 94p v2 THEME C · LARGER FONTS, WRITTEN SOURCES, SCAN-SAFE QRS & ENLARGED MODELS ---- */
/* Readable translated primary written source cards (replaces illegible scanned docs) */
.wng-doc-card { background: var(--w, #FAF7F0); border: 1.1px solid #CBD5E1; border-left: 4.5px solid var(--c, #14233C); border-radius: 0 7px 7px 0; padding: 13px 15px; display: flex; flex-direction: column; justify-content: center; gap: 8px; }
.wng-dc-tag { font-family: 'Inter', sans-serif; font-size: 8.4px; font-weight: 800; letter-spacing: 0.065em; text-transform: uppercase; color: var(--c, #14233C); border-bottom: 1px solid rgba(20,35,60,0.16); padding-bottom: 3px; }
.wng-dc-q { font-family: 'Lora', serif; font-size: 11.7px; line-height: 1.50; color: #0F172A; font-style: italic; }
.wng-dc-q b { font-style: normal; color: #14233C; }
.wng-dc-foot { font-family: 'Inter', sans-serif; font-size: 8.9px; line-height: 1.35; color: #475569; border-top: 0.8px solid rgba(20,35,60,0.14); padding-top: 5px; }

/* ---- Weimar-specific hero & card polish (QRs now inherited from shared engine) ---- */
.vr-fig img.hero-wide { max-height: calc(182px * var(--rs)) !important; }
.vr-fig img.hero-tall { max-height: calc(186px * var(--rs)) !important; }
.page[data-page="27"] .vr-fig img.hero-wide,
.page[data-page="27"] .vr-fig img.hero-tall { max-height: calc(152px * var(--rs)) !important; }

.wng-cf-inner { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; }
.wng-duo-photos { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; align-items: stretch; }
.wng-vf4-top { display: grid; grid-template-columns: 1.48fr 0.78fr; gap: 12px; align-items: stretch; }
.wng-c-fig { background: #F8FAFC; border-radius: 7px; padding: 7px; margin: 0; display: flex; flex-direction: column; }
.wng-fig-slot { width: 100%; height: 222px; display: flex; align-items: center; justify-content: center; background: #FFFFFF; border-left: 3.5px solid var(--c, #14233C); border-radius: 0 5px 5px 0; padding: 4px; }
.wng-fig-slot img { max-height: 212px; max-width: 100%; width: auto; height: auto; object-fit: contain; display: block; }
.wng-vf4-top .wng-fig-slot { height: 240px; }
.wng-vf4-top .wng-fig-slot img { max-height: 230px; }
.wng-fig-slot-tall { width: 100%; height: 396px; display: flex; align-items: center; justify-content: center; background: #FFFFFF; border-left: 3.5px solid var(--c, #8C5319); border-radius: 0 5px 5px 0; padding: 6px; }
.wng-fig-slot-tall img { max-height: 382px; max-width: 100%; width: auto; height: auto; object-fit: contain; display: block; clip-path: inset(0 4.2% 0 0); }
.wng-duo-grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 11px; }
.wng-c-fig figcaption { font-size: 9.6px; line-height: 1.35; color: #334155; padding-top: 5px; }
.wng-c-fig figcaption.has-qr { display: grid; grid-template-columns: 1fr 50px; gap: 7px; align-items: center; }
.wng-c-fig figcaption b { color: #14233C; }

.wng-vf2-grid { display: grid; grid-template-columns: 1.34fr 0.94fr; gap: 13px; align-items: stretch; }
.wng-sec-lbl { font-size: 9.3px; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase; color: #14233C; border-bottom: 1.4px solid currentColor; padding-bottom: 2.5px; }
.wng-tbl { width: 100%; border-collapse: collapse; font-size: 9.85px; background: #FFFFFF; }
.wng-tbl th { background: #14233C; color: #FFFFFF; padding: 6px 7px; text-align: left; font-size: 8.6px; letter-spacing: 0.04em; text-transform: uppercase; }
.wng-tbl td { padding: 7.2px 7px; border-bottom: 0.75px solid #E2E8F0; line-height: 1.39; color: #1E293B; vertical-align: top; }
.wng-tbl tr:nth-child(even) td { background: #F8FAFC; }
.wng-tbl-airy td { padding: 9.5px 8px !important; }
.wng-terms-tbl td { padding: 6.4px 7px !important; font-size: 9.55px !important; line-height: 1.33 !important; }
.wng-chk-tbl td { padding: 9.5px 9px !important; font-size: 9.75px !important; line-height: 1.42 !important; }
.wng-p92-chart { background: #F8FAFC; border-radius: 7px; padding: 8px 6px; }
.wng-p92-chart svg { min-height: 274px; }
.wng-p92-inner .wng-stat-strip4 > div { padding: 12px 8px; }
.wng-q1-contrast { margin-top: 8px; background: #FAF7F0; border: 1px solid #DFD5C0; border-top: 2.5px solid #1E4D6B; border-radius: 0 0 6px 6px; padding: 9px 11px; }
.wng-q1c-hd { font-family: 'Inter', sans-serif; font-size: 8.6px; font-weight: 800; letter-spacing: 0.06em; color: #1E4D6B; margin-bottom: 6px; }
.wng-q1-contrast .wng-tbl { font-size: 9.8px; }
.wng-q1-contrast .wng-tbl th { font-size: 8.3px; padding: 5px 7px; }
.wng-q1-contrast .wng-tbl td { padding: 7px 7px; line-height: 1.38; }

.wng-c-blk { border-left: 3.5px solid var(--c, #14233C); background: var(--bg, #F8FAFC); border-radius: 0 6px 6px 0; padding: 9px 12px; }
.wng-c-blk h3 { font-family: 'Lora', serif; font-size: 12.1px; font-weight: 700; color: #14233C; margin-bottom: 4.5px; }
.wng-c-blk ul { list-style: none; }
.wng-c-blk li { font-size: 9.9px; line-height: 1.40; padding-left: 11px; position: relative; margin-bottom: 3.2px; color: #1E293B; }
.wng-c-blk li:last-child { margin-bottom: 0; }
.wng-c-blk li::before { content: '▸'; position: absolute; left: 0; color: var(--c, #14233C); }

.wng-navy-callout { background: #14233C; border-left: 4px solid #C9932F; border-radius: 0 7px 7px 0; padding: 10px 14px; color: #F1F5F9; display: flex; flex-direction: column; gap: 3px; }
.wng-nc-k { font-size: 8.9px; font-weight: 800; letter-spacing: 0.07em; text-transform: uppercase; color: #FDE68A; }
.wng-nc-b { font-size: 10.15px; line-height: 1.44; color: #E2E8F0; }
.wng-nc-b b, .wng-nc-b strong { color: #FFFFFF; }

.wng-esc-strip { background: #FAF0F6; border: 1px solid #DEC0D3; border-left: 4px solid #5B2349; border-radius: 0 6px 6px 0; padding: 8px 10px; }
.wng-esc-hd { font-size: 8.7px; font-weight: 800; letter-spacing: 0.06em; color: #5B2349; margin-bottom: 6px; }
.wng-esc-row { display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; }
.wng-esc-row > div { background: #FFFFFF; border-top: 2.5px solid #5B2349; border-radius: 0 0 4px 4px; padding: 5.5px 6px; }
.wng-esc-row b { display: block; font-size: 9.0px; color: #5B2349; margin-bottom: 2px; }
.wng-esc-row span { font-size: 8.95px; line-height: 1.30; color: #1E293B; }

.wng-erratum-card { background: #FAF0F6; border: 1.2px solid #DEC0D3; border-left: 4.5px solid #5B2349; border-radius: 0 7px 7px 0; padding: 10px 14px; }
.wng-err-k { font-size: 9.0px; font-weight: 800; letter-spacing: 0.06em; color: #5B2349; margin-bottom: 4.5px; }
.wng-err-b p { font-size: 9.95px; line-height: 1.43; color: #1E293B; margin-bottom: 4px; }
.wng-err-b p:last-child { margin-bottom: 0; }
.wng-err-q { font-family: 'Lora', serif; font-style: italic; background: #FFFFFF; border-left: 3px solid #C9932F; padding: 6px 10px; color: #14233C; }

.wng-stat-strip4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 9px; text-align: center; }
.wng-stat-strip4 > div { background: #FFFFFF; border: 1px solid #CBD5E1; border-top: 3px solid #14233C; border-radius: 0 0 6px 6px; padding: 9px 6px; }
.wng-stat-strip4 b { display: block; font-family: 'Lora', serif; font-size: 19px; line-height: 1.08; }
.wng-stat-strip4 span { display: block; font-size: 8.95px; color: #334155; margin-top: 2.5px; line-height: 1.28; }

.wng-spag-box { background: #FAF7F0; border: 1px solid #DFD5C0; border-top: 3px solid #C9932F; border-radius: 0 0 6px 6px; padding: 12px 14px; }
.wng-spag-hd { font-size: 8.8px; font-weight: 800; letter-spacing: 0.06em; color: #14233C; margin-bottom: 7px; }
.wng-spag-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 16px; font-size: 9.45px; line-height: 1.42; color: #334155; }
.wng-spag-grid b { display: block; color: #5B2349; font-size: 9.3px; margin-bottom: 2px; }

/* ---- 4-KT COVER & p.1–5 / PART 1 / QUIZ / TIMELINE / BACK MIN-FONT UPLIFT ---- */
.tp-kt-row.dense-5 .tp-era-card .ec-d { font-size: 8.3px !important; }
.tp-kt-row.dense-5 .tp-era-card .ec-t { font-size: 10.6px !important; }
.tp-kt-row.dense-5 .tp-era-card ul { font-size: 8.9px !important; line-height: 1.38 !important; }
.vj-col li { font-size: 9.85px !important; line-height: 1.33 !important; }
.vb-terms.v5c-kt .kt-grid2 div,
body.theme-c .vb-terms.v5c-kt .kt-grid2 div { font-size: 9.8px !important; line-height: 1.28 !important; }
.st-mode-b .st-body { font-size: 9.75px !important; line-height: 1.28 !important; }
.sc-rpill { font-size: 7.4px !important; padding: 1.5px 5.5px !important; }
.rag-dot { width: 15px !important; height: 15px !important; font-size: 7.6px !important; line-height: 14px !important; }
.bl-gap-head { margin-top: 8px !important; }
.tr-tbl td { padding: 4.8px 7px !important; font-size: 9.3px !important; }
.tr-hook { font-size: 9.4px !important; line-height: 1.44 !important; }

/* ---- PAPER 3 EXAM MASTERCLASS (pp. 80–89) · CALM OXFORD EDITORIAL ---- */
.wng-ex-inner { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; }
.wng-qmap-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 11px 12px; flex: 1 1 auto; }
.wng-qm-card { background: var(--w); border: 1px solid var(--b); border-left: 4px solid var(--c); border-radius: 0 6px 6px 0; padding: 12px 13px; display: flex; flex-direction: column; gap: 7px; justify-content: flex-start; }
.wng-qm-hd { display: flex; justify-content: space-between; align-items: baseline; gap: 6px; border-bottom: 0.8px solid var(--b); padding-bottom: 4px; }
.wng-qm-hd b { font-family: 'Lora', serif; font-size: 13.6px; color: #14233C; }
.wng-qm-hd span { font-size: 8.6px; font-weight: 800; color: var(--c); text-transform: uppercase; letter-spacing: 0.03em; white-space: nowrap; }
.wng-qm-stem { font-family: 'Lora', serif; font-style: italic; font-size: 10.4px; color: #334155; line-height: 1.40; }
.wng-qm-row { font-size: 10.3px; line-height: 1.46; color: #1E293B; }
.wng-qm-st { background: #FFFFFF; border-left: 2.5px solid var(--c); padding: 6.5px 9px; font-size: 9.6px; line-height: 1.38; color: #334155; border-radius: 0 4px 4px 0; margin-top: auto; }
.wng-qm-st b { color: var(--c); }
.wng-time-bar { display: flex; height: 26px; border-radius: 4px; overflow: hidden; font-size: 8.7px; font-weight: 800; color: #FFFFFF; text-align: center; line-height: 26px; flex: 0 0 auto; }
.wng-ex-note { background: #14233C; border-left: 4.5px solid #C9932F; border-radius: 0 6px 6px 0; padding: 13px 16px; font-size: 10.8px; line-height: 1.46; color: #E2E8F0; flex: 0 0 auto; }
.wng-ex-note b { color: #FDE68A; }
.wng-ex-note-lt { color: #14233C; }
.wng-ex-note-lt b { color: inherit; }

.wng-plan-strip { background: #F8FAFC; border: 1px solid #CBD5E1; border-top: 3px solid #1E4D6B; border-radius: 0 0 6px 6px; padding: 11px 14px; flex: 0 0 auto; }
.wng-ps-hd { font-size: 8.7px; font-weight: 800; letter-spacing: 0.06em; color: #1E4D6B; margin-bottom: 7px; }
.wng-ps-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 11px; font-size: 9.65px; line-height: 1.40; color: #334155; }
.wng-ps-grid > div > b { display: block; color: #14233C; font-size: 9.8px; margin-bottom: 2px; }

.wng-src-mini { background: #FAF7F0; border: 1px solid #DFD5C0; border-left: 4px solid #1E4D6B; border-radius: 0 6px 6px 0; padding: 11px 14px; flex: 0 0 auto; }
.wng-src-mini p { font-family: 'Lora', serif; font-size: 12.0px; line-height: 1.50; color: #1E293B; font-style: italic; }

.wng-src-card { background: #FAF7F0; border: 1px solid #DFD5C0; border-top: 3px solid var(--c, #1E4D6B); border-radius: 0 0 6px 6px; padding: 13px 15px; }
.wng-src-tag { font-size: 8.5px; font-weight: 800; letter-spacing: 0.07em; text-transform: uppercase; color: var(--c, #1E4D6B); margin-bottom: 3px; }
.wng-src-prov { font-size: 9.35px; line-height: 1.35; color: #475569; margin-bottom: 7px; }
.wng-src-card blockquote { font-family: 'Lora', serif; font-size: 11.4px; line-height: 1.52; color: #0F172A; font-style: normal; border-left: 3px solid var(--c, #1E4D6B); padding-left: 12px; }
.wng-stim-img-wrap { width: 100%; height: 202px; display: flex; align-items: center; justify-content: center; background: #FFFFFF; border: 0.8px solid #CBD5E1; border-radius: 4px; padding: 4px; }
.wng-stim-img-wrap img { max-height: 192px; max-width: 100%; width: auto; height: auto; object-fit: contain; display: block; }
.wng-duo-stim { display: grid; grid-template-columns: 1fr 1fr; gap: 11px; align-items: stretch; }
.wng-duo-stim .wng-src-card blockquote { font-size: 10.65px; line-height: 1.50; padding-left: 10px; }
.wng-int-card { background: var(--w, #F8FAFC); border: 1px solid #CBD5E1; border-left: 4px solid var(--c, #5B2349); border-radius: 0 6px 6px 0; padding: 10px 13px; }
.wng-int-card p { font-family: 'Lora', serif; font-size: 11.2px; line-height: 1.52; color: #0F172A; }

.wng-stem-box { background: #FFFFFF; border: 1.2px solid #CBD5E1; border-left: 4.5px solid var(--c, #1E4D6B); border-radius: 0 7px 7px 0; padding: 13px 16px; }
.wng-q2-wrap { flex: 0 0 auto; display: flex; flex-direction: column; justify-content: flex-start; gap: 12px; padding: 13px 16px; }
.wng-q2-rule { background: #14233C; color: #FDE68A; font-size: 9.0px; font-weight: 800; letter-spacing: 0.06em; text-align: center; padding: 7px 10px; border-radius: 4px; }
.wng-q2-opt { display: flex; flex-direction: column; gap: 6px; padding: 5px 6px; }
.wng-stem-top { display: flex; justify-content: space-between; align-items: center; gap: 10px; margin-bottom: 3px; }
.wng-qpill { background: #1E4D6B; color: #FFFFFF; font-size: 9.2px; font-weight: 800; letter-spacing: 0.05em; padding: 2.5px 9px; border-radius: 99px; }
.wng-qmeta { font-size: 9.0px; font-weight: 700; color: #475569; }
.wng-stem-txt { font-family: 'Lora', serif; font-size: 13.0px; line-height: 1.42; color: #0F172A; }
.wng-stem-sub { font-size: 9.8px; line-height: 1.40; color: #475569; margin-top: 4px; }
.wng-bul-box { background: #F8FAFC; border: 0.9px solid #CBD5E1; border-radius: 5px; padding: 8px 13px; font-size: 10.1px; line-height: 1.44; color: #1E293B; }
.wng-bul-box ul { margin: 4px 0 4px 18px; font-weight: 700; color: #14233C; }
.wng-bul-box small { font-style: italic; color: #475569; font-size: 9.4px; }
.wng-or-div { text-align: center; font-size: 10.2px; font-weight: 800; letter-spacing: 0.16em; color: #5B2349; padding: 2px 0; }

.wng-q3-list { display: flex; flex-direction: column; gap: 9px; flex: 1 1 auto; justify-content: flex-start; }
.wng-q3-row { display: grid; grid-template-columns: 48px 1fr 88px; gap: 10px; align-items: center; background: #FFFFFF; border: 0.9px solid #CBD5E1; border-left: 3.5px solid #5B2349; border-radius: 0 5px 5px 0; padding: 12px 12px; font-size: 10.6px; line-height: 1.40; color: #1E293B; }
.wng-q3-row small { display: block; font-size: 9.15px; color: #475569; margin-top: 3px; font-weight: 600; }
.wng-q3-row:nth-child(even) { background: #F8FAFC; border-left-color: #3F4D36; }
.wng-q3-row b:first-child { font-family: 'Lora', serif; font-size: 11.8px; color: #14233C; }
.wng-q3-row em { font-style: normal; font-size: 8.8px; font-weight: 800; color: #5B2349; text-align: right; white-space: nowrap; }

/* ---- ENLARGED COLOUR-ANNOTATED GRADE 8–9 MODEL ANSWERS (pp. 83–89 · 10.6–11.25pt LORA!) ---- */
.wng-mod-inner { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; gap: 13px; }
.wm-legend { display: flex; flex-wrap: wrap; gap: 8px 16px; background: #F8FAFC; border: 1px solid #CBD5E1; border-radius: 5px; padding: 8px 13px; flex: 0 0 auto; }
.wm-leg-item { display: inline-flex; align-items: center; gap: 6px; font-size: 9.4px; font-weight: 700; color: #1E293B; }
.wm-swatch { display: inline-block; width: 13px; height: 11px; border-radius: 2px; border: 0.8px solid rgba(15,23,42,0.2); }
.wm-swatch.b { background: #DBEAFE; }
.wm-swatch.y { background: #FEF3C7; }
.wm-swatch.p { background: #F3E8FF; }
.wm-swatch.g { background: #DCFCE7; }

.wm-layout { flex: 1 1 auto; min-height: 0; display: grid; grid-template-columns: 1.66fr 1fr; gap: 18px; align-items: stretch; }
.wm-prose { background: #FFFFFF; border-top: 2.5px solid #14233C; border-bottom: 1px solid #CBD5E1; padding: 15px 6px 14px 2px; display: flex; flex-direction: column; justify-content: flex-start; gap: 14px; }
.wm-prose p { font-family: 'Lora', serif; font-size: 14.9px; line-height: 1.64; color: #0F172A; } /* ~11.2pt */
.wm-prose-12 p { font-size: 14.3px; line-height: 1.56; } /* ~10.7pt */
.wm-prose-essay p { font-size: 15.2px; line-height: 1.68; } /* ~11.4pt */
.wm-sec-tag { font-family: 'Inter', sans-serif; font-size: 9.0px; font-weight: 800; letter-spacing: 0.07em; text-transform: uppercase; color: var(--c, #5B2349); margin-bottom: -5px; }
.wm-lbl-in { font-family: 'Inter', sans-serif; font-size: 10.4px; font-weight: 800; color: #14233C; }
.wm-divider { height: 1px; background: #CBD5E1; margin: 5px 0; }

mark.hl-b, mark.hl-y, mark.hl-p, mark.hl-g { padding: 1px 2.5px; border-radius: 2.5px; color: #0F172A; }
mark.hl-b { background: #DBEAFE; }
mark.hl-y { background: #FEF3C7; }
mark.hl-p { background: #F3E8FF; }
mark.hl-g { background: #DCFCE7; }

.wm-rail { display: flex; flex-direction: column; justify-content: space-between; gap: 14px; padding-top: 4px; padding-bottom: 4px; }
.wm-call { background: var(--cw, #F8FAFC); border: 1px solid #E2E8F0; border-left: 4px solid var(--cc, #14233C); border-radius: 0 6px 6px 0; padding: 14px 14px; }
.wm-call > b { display: block; font-size: 9.8px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.045em; color: var(--cc, #14233C); margin-bottom: 4.5px; }
.wm-call p b { display: inline; }
.wm-call p { font-size: 11.0px; line-height: 1.48; color: #1E293B; }

.wng-spag-mini { background: #FAF7F0; border: 1px solid #DFD5C0; border-top: 3px solid #3F4D36; border-radius: 0 0 6px 6px; padding: 12px 15px; flex: 0 0 auto; margin-top: auto; }
.wng-spag-mini-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; font-size: 9.75px; line-height: 1.42; color: #334155; }
.wng-spag-mini-grid b { display: block; color: #3F4D36; margin-bottom: 2px; font-size: 9.8px; }

/* ---- Weimar-scoped chrome & balance polish (zero impact on locked editions) ---- */
.tp-plate img { max-height: 410px; }
.vj-head span { padding-right: 6px; }
.ww-card { border-left-width: 3.5px; }
.wng-q1-contrast .wng-tbl { font-size: 10.6px !important; }
.wng-q1-contrast .wng-tbl th { font-size: 9.0px !important; padding: 6.5px 10px !important; }
.wng-q1-contrast .wng-tbl td { padding: 14px 11px !important; line-height: 1.46 !important; }
.page[data-page="83"] .wng-mod-inner { gap: 24px; }
.page[data-page="83"] .wng-src-mini { padding: 16px 17px; }
.page[data-page="83"] .wng-q1-contrast { padding: 14px 13px; }
.page[data-page="83"] .wng-ex-note { padding: 18px 18px; font-size: 11.4px; }
.page[data-page="17"] .wng-cf-inner { gap: 14px !important; }
.page[data-page="17"] .wng-tbl td { padding: 9.2px 8px !important; line-height: 1.44 !important; }
.page[data-page="17"] .wng-c-blk { padding: 11px 13px !important; }
.page[data-page="17"] .wng-stat-strip4 > div { padding: 12px 8px !important; }
.page[data-page="17"] .wng-navy-callout { padding: 13px 16px !important; }
.page[data-page="89"] .wm-p85-grid { display: grid; grid-template-columns: 1.66fr 1fr; gap: 8px 16px; align-items: start; flex: 1 1 auto; }
.page[data-page="89"] .wm-p85-cell { padding: 8px 8px 7px 2px; border-top: none; border-bottom: 0.9px solid #E2E8F0; gap: 5px; }
.page[data-page="89"] .wm-p85-cell:first-child { border-top: 2.5px solid #14233C; padding-top: 10px; }
.page[data-page="89"] .wm-p85-verdict { border-bottom: 1.2px solid #CBD5E1; background: #FAFBFD; padding: 8px 10px 9px 10px; border-left: 3.5px solid #1E4D6B; }
.page[data-page="89"] .wm-p85-cell p { font-size: 13.7px; line-height: 1.48; }
.page[data-page="89"] .wm-call { padding: 8px 12px; align-self: start; }
.page[data-page="89"] .wm-call p { font-size: 10.2px; line-height: 1.38; }
.page[data-page="89"] .wng-l4-check { background: #EEF5F9; border: 1px solid #B3D1E2; border-left: 4px solid #1E4D6B; border-radius: 0 6px 6px 0; padding: 7px 12px; flex: 0 0 auto; }
.page[data-page="89"] .wng-l4-hd { font-size: 8.4px; font-weight: 800; letter-spacing: 0.06em; color: #1E4D6B; margin-bottom: 4px; }
.page[data-page="89"] .wng-l4-row { display: grid; grid-template-columns: 1fr 1fr; gap: 3px 14px; font-size: 9.4px; color: #14233C; line-height: 1.32; }
.page[data-page="89"] .wng-spag-mini { padding: 8px 13px; margin-top: 0; }
.page[data-page="89"] .wng-ex-note { padding: 8px 14px; font-size: 10.1px; }
.page[data-page="28"] .wng-cf-inner { gap: 8px !important; }
.page[data-page="28"] .wng-fig-slot { height: 204px !important; }
.page[data-page="28"] .wng-fig-slot img { max-height: 194px !important; }
.page[data-page="28"] .wng-tbl td { padding: 5.8px 7px !important; }
.page[data-page="28"] .wng-c-blk { padding: 7.5px 11px !important; }
.page[data-page="28"] .wng-navy-callout { padding: 8px 13px !important; }
.page[data-page="81"] .wng-ex-inner { gap: 18px !important; }
.page[data-page="81"] .wng-src-card { padding: 17px 19px !important; }
.page[data-page="81"] .wng-src-card blockquote { font-size: 12.2px !important; line-height: 1.56 !important; }
.page[data-page="81"] .wng-stem-box { padding: 16px 19px !important; }
.page[data-page="81"] .wng-q2-wrap { gap: 16px !important; padding: 16px 19px !important; }
.page[data-page="81"] .wng-stem-txt { font-size: 13.8px !important; }
.page[data-page="81"] .wng-bul-box { padding: 10px 15px !important; font-size: 10.6px !important; }
.page[data-page="81"] .wng-ex-note { padding: 16px 18px !important; font-size: 11.2px !important; }
.page[data-page="82"] .wng-q3-row { padding: 14px 14px !important; }
/* ---- Phase 5 Vision-Fix targeted polish (p. 8, 10, 12, 76, 78) ---- */
.page[data-page="8"] .vr-fig .im-box { overflow: hidden; border-radius: 4px; width: fit-content; margin: 0 auto; }
.page[data-page="8"] .vr-fig img.hero-wide { transform: scale(1.09); transform-origin: center 52%; border-radius: 0 !important; }
.page[data-page="10"] .vr-sec li em { padding-right: 2.5px; }
.wng-const-svg-wrap { width: 100%; flex: 0 0 auto; }
.wng-const-svg-wrap svg { width: 100%; height: auto; display: block; }
.page[data-page="12"] .wng-cf-inner { gap: 9px !important; }
.page[data-page="12"] .wng-fig-slot { height: 192px; }
.page[data-page="12"] .wng-fig-slot img { max-height: 182px; }
.page[data-page="12"] .wng-doc-card { padding: 10px 13px; gap: 6px; }
.page[data-page="12"] .wng-tbl td { padding: 5.8px 7px; }
.page[data-page="12"] .wng-c-blk { padding: 8px 11px; }
.page[data-page="12"] .wng-navy-callout { padding: 8.5px 13px; }
.page[data-page="80"] .vh-qr-svg svg { width: 56px; height: 56px; }
.page[data-page="82"] .wng-ex-inner { gap: 13px !important; }
.page[data-page="82"] .wng-stim-img-wrap { height: 214px; }
.page[data-page="82"] .wng-stim-img-wrap img { max-height: 204px; }
.page[data-page="82"] .wng-int-card { padding: 12px 14px; }
.page[data-page="82"] .wng-q3-list { flex: 0 0 auto; gap: 11px; }
.page[data-page="82"] .wng-q3-row { padding: 16px 14px !important; font-size: 11.0px; }
.page[data-page="94"] .prov2-tbl { font-size: 7.8px !important; }
.page[data-page="94"] .prov2-tbl td { padding: 4.3px 4px !important; line-height: 1.25 !important; }
.wng-ibc-inner { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; gap: 18px; }
.wng-ibc-rems { display: flex; flex-direction: column; gap: 13px; }
.wng-ibc-rem { background: var(--w); border: 1px solid #CBD5E1; border-left: 4.5px solid var(--c); border-radius: 0 7px 7px 0; padding: 17px 20px; }
.wng-ibc-rem b { display: block; font-family: 'Lora', serif; font-size: 14.5px; color: #14233C; margin-bottom: 5px; }
.wng-ibc-rem p { font-size: 11.2px; line-height: 1.50; color: #1E293B; }
.wng-ibc-idx-card { background: #FAF7F0; border: 1px solid #DFD5C0; border-top: 3px solid #14233C; border-radius: 0 0 7px 7px; padding: 15px 18px; }
.wng-ibc-idx-hd { font-size: 8.8px; font-weight: 800; letter-spacing: 0.06em; color: #14233C; margin-bottom: 10px; }
.wng-ibc-idx-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 22px; }
.wng-ibc-idx-grid > div { border-bottom: 0.75px solid #DFD5C0; padding-bottom: 7px; }
.wng-ibc-idx-grid .ix-top { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; }
.wng-ibc-idx-grid .ix-top b { font-size: 10.6px; color: #14233C; }
.wng-ibc-idx-grid .ix-top span { font-size: 9.8px; font-weight: 800; color: #5B2349; white-space: nowrap; }
.wng-ibc-idx-grid small { display: block; font-size: 9.2px; color: #475569; margin-top: 2px; line-height: 1.32; }
.wng-ibc-pub { margin-top: auto; padding: 18px 20px !important; }
.wng-ibc-pub p { font-size: 10.2px !important; line-height: 1.48 !important; }
`,
};
