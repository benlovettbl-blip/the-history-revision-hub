/**
 * scripts/lib/colour_rev_config_cold_war.mjs
 *
 * Per-unit editorial config (~15% data layer) for the HistoryStep 86-page
 * Full-Colour 8.5 × 11 in (Standard Color) Visual Revision Guide & Active Recall Book (v7):
 *
 *   Superpower Relations and the Cold War, 1941–91 (`gcse_cold_war`)
 *   Aligned nominatively to Pearson Edexcel GCSE (9–1) History Paper 2P (Option P4, 1HI0/P4), 2026+
 *
 * Strictly zero Korean War / Vietnam War drift (only brief 1968 US diplomatic distraction context
 * where relevant to Czechoslovakia). Zero school identifiers. Zero AI images. Zero external raster maps.
 * ALL visual assets commercially cleared via `scripts/audit_kdp_commercial_rights.cjs`.
 */

const ESCALATION_1941_49_SVG = `<svg viewBox="0 0 720 206" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Escalation to the Berlin Blockade, 1941 to 1949" style="width:100%;height:auto;display:block;">
  <defs>
    <linearGradient id="cwEscArea" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#991B1B" stop-opacity="0.22"/>
      <stop offset="55%" stop-color="#1E40AF" stop-opacity="0.09"/>
      <stop offset="100%" stop-color="#0F766E" stop-opacity="0.14"/>
    </linearGradient>
  </defs>
  <rect x="0" y="0" width="720" height="206" fill="#FAF7F0" stroke="#CBD5E1" stroke-width="1"/>
  <line x1="56" y1="30" x2="706" y2="30" stroke="#E2E8F0" stroke-width="0.9" stroke-dasharray="3,3"/>
  <line x1="56" y1="74" x2="706" y2="74" stroke="#E2E8F0" stroke-width="0.9" stroke-dasharray="3,3"/>
  <line x1="56" y1="118" x2="706" y2="118" stroke="#E2E8F0" stroke-width="0.9" stroke-dasharray="3,3"/>
  <line x1="56" y1="162" x2="706" y2="162" stroke="#94A3B8" stroke-width="1.2"/>
  <text x="10" y="34" font-family="Inter,Arial,sans-serif" font-size="9.4" font-weight="800" fill="#991B1B">CRISIS</text>
  <text x="10" y="78" font-family="Inter,Arial,sans-serif" font-size="9.4" font-weight="700" fill="#475569">HIGH</text>
  <text x="10" y="122" font-family="Inter,Arial,sans-serif" font-size="9.4" font-weight="700" fill="#0F766E">WARM</text>
  <text x="10" y="162" font-family="Inter,Arial,sans-serif" font-size="9.4" font-weight="800" fill="#14233C">ALLY</text>
  <!-- Phase ribbon -->
  <rect x="56" y="165" width="166" height="17" fill="#0F766E" fill-opacity="0.13"/>
  <rect x="222" y="165" width="296" height="17" fill="#1E40AF" fill-opacity="0.12"/>
  <rect x="518" y="165" width="188" height="17" fill="#991B1B" fill-opacity="0.13"/>
  <text x="139" y="177" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="9" font-weight="800" fill="#0F766E">1941–45 · UNEASY ALLIES</text>
  <text x="370" y="177" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="9" font-weight="800" fill="#1E40AF">1945–47 · MISTRUST &amp; CONTAINMENT</text>
  <text x="612" y="177" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="9" font-weight="800" fill="#991B1B">1948–49 · CRISIS &amp; BLOCS</text>
  <!-- Area & line -->
  <path d="M78,152 L176,130 L272,88 L374,70 L476,52 L578,30 L678,58 L678,162 L78,162 Z" fill="url(#cwEscArea)"/>
  <polyline points="78,152 176,130 272,88 374,70 476,52 578,30 678,58" fill="none" stroke="#14233C" stroke-width="2.4" stroke-linejoin="round"/>
  <!-- Plotted nodes (large >=9.4px print-legible labels, zero collisions) -->
  <g font-family="Inter,Arial,sans-serif" font-size="9.4" font-weight="700" fill="#0F172A">
    <circle cx="78" cy="152" r="4" fill="#0F766E"/><text x="60" y="133" text-anchor="start">1941 · Grand Alliance</text>
    <circle cx="176" cy="130" r="4" fill="#0F766E"/><text x="182" y="151" text-anchor="middle">Feb 45 · Yalta</text>
    <circle cx="272" cy="88" r="4" fill="#1E40AF"/><text x="260" y="73" text-anchor="middle">Jul–Aug 45 · Potsdam &amp; A-Bomb</text>
    <circle cx="374" cy="70" r="4" fill="#1E40AF"/><text x="374" y="93" text-anchor="middle">1946 · Cables &amp; Iron Curtain</text>
    <circle cx="476" cy="52" r="4" fill="#991B1B"/><text x="456" y="38" text-anchor="middle">1947 · Truman &amp; Marshall</text>
    <circle cx="578" cy="30" r="4.8" fill="#8B1E2D" stroke="#F6CF78" stroke-width="1.4"/><text x="580" y="16" text-anchor="middle" fill="#8B1E2D">Jun 48 · BLOCKADE PEAK</text>
    <circle cx="678" cy="58" r="4.2" fill="#14233C"/><text x="702" y="80" text-anchor="end">Apr–Oct 49 · NATO, Airlift ends &amp; FRG/GDR</text>
  </g>
  <text x="376" y="198" text-anchor="middle" font-family="Lora,serif" font-style="italic" font-size="9.3" fill="#475569">Key Topic 1 built step by step from wartime alliance (1941) to Stalin’s Berlin Blockade (1948) and two rival German states (1949).</text>
</svg>`;

const NUCLEAR_STOCKPILE_SVG = `<svg viewBox="0 0 720 206" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Superpower Nuclear Warhead Stockpile Trajectory, 1945 to 1991" style="width:100%;height:auto;display:block;">
  <defs>
    <linearGradient id="cwUsFill" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1E40AF" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="#1E40AF" stop-opacity="0.02"/>
    </linearGradient>
    <linearGradient id="cwSuFill" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#991B1B" stop-opacity="0.17"/>
      <stop offset="100%" stop-color="#991B1B" stop-opacity="0.02"/>
    </linearGradient>
  </defs>
  <rect x="0" y="0" width="720" height="206" fill="#FAF7F0" stroke="#CBD5E1" stroke-width="1"/>
  <!-- Gridlines (0k..40k: y=158 - k*2.8) -->
  <line x1="56" y1="46" x2="698" y2="46" stroke="#E2E8F0" stroke-width="0.9" stroke-dasharray="3,3"/>
  <line x1="56" y1="74" x2="698" y2="74" stroke="#E2E8F0" stroke-width="0.9" stroke-dasharray="3,3"/>
  <line x1="56" y1="102" x2="698" y2="102" stroke="#E2E8F0" stroke-width="0.9" stroke-dasharray="3,3"/>
  <line x1="56" y1="130" x2="698" y2="130" stroke="#E2E8F0" stroke-width="0.9" stroke-dasharray="3,3"/>
  <line x1="56" y1="158" x2="698" y2="158" stroke="#94A3B8" stroke-width="1.2"/>
  <g font-family="Inter,Arial,sans-serif" font-size="9.4" font-weight="700" fill="#64748B" text-anchor="end">
    <text x="50" y="49">40k</text>
    <text x="50" y="77">30k</text>
    <text x="50" y="105">20k</text>
    <text x="50" y="133">10k</text>
    <text x="50" y="161">0</text>
  </g>
  <!-- Vertical milestone markers -->
  <line x1="427" y1="18" x2="427" y2="158" stroke="#B45309" stroke-width="1.2" stroke-dasharray="4,3"/>
  <line x1="631" y1="18" x2="631" y2="158" stroke="#0F766E" stroke-width="1.4" stroke-dasharray="4,2"/>
  <!-- Shaded fills (FAS / Bulletin of the Atomic Scientists active stockpile figures) -->
  <path d="M58,157 L126,157 L195,151 L263,101 L358,70 L427,82 L522,91 L618,93 L686,105 L686,158 L58,158 Z" fill="url(#cwUsFill)"/>
  <path d="M58,158 L113,158 L195,157 L263,154 L331,141 L427,116 L508,87 L577,58 L618,46 L631,49 L686,77 L686,158 L58,158 Z" fill="url(#cwSuFill)"/>
  <!-- US & USSR Lines -->
  <polyline points="58,157 126,157 195,151 263,101 358,70 427,82 522,91 618,93 686,105" fill="none" stroke="#1E40AF" stroke-width="2.5" stroke-linejoin="round"/>
  <polyline points="58,158 113,158 195,157 263,154 331,141 427,116 508,87 577,58 618,46 631,49 686,77" fill="none" stroke="#991B1B" stroke-width="2.5" stroke-linejoin="round"/>
  <!-- Legend pill -->
  <rect x="64" y="10" width="246" height="23" rx="2" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="0.9"/>
  <line x1="72" y1="21.5" x2="90" y2="21.5" stroke="#1E40AF" stroke-width="2.6"/>
  <text x="95" y="25" font-family="Inter,Arial,sans-serif" font-size="9.4" font-weight="800" fill="#1E40AF">USA Warheads</text>
  <line x1="184" y1="21.5" x2="202" y2="21.5" stroke="#991B1B" stroke-width="2.6"/>
  <text x="207" y="25" font-family="Inter,Arial,sans-serif" font-size="9.4" font-weight="800" fill="#991B1B">USSR Warheads</text>
  <!-- Annotations (large >=9.2px, zero overlaps) -->
  <g font-family="Inter,Arial,sans-serif" font-size="9.2" font-weight="700" fill="#0F172A">
    <circle cx="113" cy="158" r="3.5" fill="#991B1B"/><text x="113" y="146" text-anchor="middle" fill="#475569">49 · RDS-1</text>
    <circle cx="195" cy="151" r="3.5" fill="#1E40AF"/><text x="172" y="131" text-anchor="middle" fill="#1E40AF">52–57 · H-Bombs</text>
    <circle cx="358" cy="70" r="4" fill="#1E40AF"/><text x="348" y="58" text-anchor="middle" fill="#1E40AF">US Peak (~31k, 1967)</text>
    <text x="432" y="22" text-anchor="start" fill="#B45309">SALT 1 (1972)</text>
    <text x="432" y="34" text-anchor="start" font-weight="600" fill="#64748B">MIRVs unchecked →</text>
    <circle cx="618" cy="46" r="4.3" fill="#991B1B" stroke="#F6CF78" stroke-width="1.2"/><text x="615" y="22" text-anchor="end" fill="#991B1B">1986 USSR Peak</text>
    <text x="615" y="34" text-anchor="end" font-weight="600" fill="#991B1B">(~40k · ~63k total)</text>
    <circle cx="631" cy="49" r="3.9" fill="#0F766E"/><text x="637" y="22" text-anchor="start" fill="#0F766E">INF (Dec 87)</text>
    <text x="637" y="34" text-anchor="start" font-weight="600" fill="#0F766E">1st cuts ↓</text>
  </g>
  <!-- X-axis ticks -->
  <g font-family="Inter,Arial,sans-serif" font-size="9.4" font-weight="700" fill="#475569" text-anchor="middle">
    <text x="58" y="175">1945</text>
    <text x="195" y="175">1955</text>
    <text x="331" y="175">1965</text>
    <text x="427" y="175" fill="#B45309">1972</text>
    <text x="522" y="175">1979</text>
    <text x="618" y="175" fill="#991B1B">1986</text>
    <text x="686" y="175">1991</text>
  </g>
  <text x="376" y="197" text-anchor="middle" font-family="Lora,serif" font-style="italic" font-size="9.2" fill="#475569">FAS / Bulletin of the Atomic Scientists active stockpiles: US peaked 1967 (~31k); USSR overtook 1978, peaking ~40k (1986) before INF cuts.</text>
</svg>`;

const CW_STUDIO_ICONS = {
  pencil: `<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11.6 2.2l2.2 2.2-8.2 8.2-3 .8.8-3 8.2-8.2z"/><path d="M10 3.8l2.2 2.2"/></svg>`,
  speech: `<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 3.5h11a1 1 0 011 1v6a1 1 0 01-1 1H6.5L3 14v-2.5H2.5a1 1 0 01-1-1v-6a1 1 0 011-1z"/><line x1="5" y1="6.4" x2="11" y2="6.4"/><line x1="5" y1="9" x2="9" y2="9"/></svg>`,
  scale: `<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="8" y1="2.2" x2="8" y2="13.5"/><line x1="4.8" y1="13.5" x2="11.2" y2="13.5"/><line x1="2.6" y1="4.8" x2="13.4" y2="4.8"/><path d="M2.6 4.8l-1.5 4h3z"/><path d="M13.4 4.8l-1.5 4h3z"/></svg>`,
};

const cwCfEdge = (hex) => `<div class="c-edge-strip" aria-hidden="true" style="background:${hex};"></div>`;

function cwCfHead(k, kicker, title, hook, pillNum, pillDates, lessonQrHtml = '') {
  return `
  <header class="vh" style="--c:${k.main};">
    <div class="vh-main">
      <div class="vh-kt">${kicker}</div>
      <h1>${title}</h1>
      <div class="vh-q">${hook}</div>
    </div>
    <div class="vh-hub">
      <div class="vh-num-pill"><b>${pillNum}</b><span>${pillDates}</span></div>
      ${lessonQrHtml}
    </div>
  </header>`;
}

const cwCfFoot = (pgNo, leftTxt, accentHex, totalPages = 86) => `
    <footer class="run-foot" style="margin-top:auto;">
      <span>${leftTxt}</span>
      <span style="color:${accentHex};font-weight:700;">HistoryStep &middot; historystep.co.uk</span>
      <span class="rf-pg">Page ${pgNo} of ${totalPages}</span>
    </footer>`;

function renderRevisionStudio(esc, cards, accentHex = '#14233C') {
  const cols = [accentHex, '#B45309', '#1E3A8A'];
  const icoList = [CW_STUDIO_ICONS.pencil, CW_STUDIO_ICONS.speech, CW_STUDIO_ICONS.scale];
  return `
  <div class="v5c-studio st-mode-b" style="--c:${accentHex};margin-bottom:4px;">
    <div class="st-hdr">
      <span class="st-hdr-l">Active Revision Studio &middot; Try on Scrap Paper</span>
      <span class="st-hdr-r">Keep Part 1 clean &middot; Write in Part 2 (pp. 40–63)</span>
    </div>
    <div class="st-grid">
      ${cards.map(([tag, title, body, cue], i) => `
      <div class="st-card" style="--sc:${cols[i % 3]};">
        <div class="st-top-b"><span class="st-ico">${icoList[i % 3]}</span><span class="st-tag-b">${esc(tag)}</span></div>
        <div class="st-title">${esc(title)}</div>
        <div class="st-body">${body}</div>
        ${cue ? `<div class="st-cue">${cue}</div>` : ''}
      </div>`).join('')}
    </div>
  </div>`;
}

const TENSION_WAVE_SVG = `<svg viewBox="0 0 720 205" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Cold War Tension Wave, 1941 to 1991" style="width:100%;height:auto;display:block;">
  <defs>
    <linearGradient id="cwArea" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#991B1B" stop-opacity="0.22"/>
      <stop offset="55%" stop-color="#1E40AF" stop-opacity="0.08"/>
      <stop offset="100%" stop-color="#0F766E" stop-opacity="0.16"/>
    </linearGradient>
  </defs>
  <rect x="0" y="0" width="720" height="205" fill="#FAF7F0" stroke="#CBD5E1" stroke-width="1"/>
  <line x1="54" y1="30" x2="706" y2="30" stroke="#E2E8F0" stroke-width="0.9" stroke-dasharray="3,3"/>
  <line x1="54" y1="74" x2="706" y2="74" stroke="#E2E8F0" stroke-width="0.9" stroke-dasharray="3,3"/>
  <line x1="54" y1="118" x2="706" y2="118" stroke="#E2E8F0" stroke-width="0.9" stroke-dasharray="3,3"/>
  <line x1="54" y1="162" x2="706" y2="162" stroke="#94A3B8" stroke-width="1.2"/>
  <text x="10" y="34" font-family="Inter,Arial,sans-serif" font-size="9.3" font-weight="800" fill="#991B1B">CRISIS</text>
  <text x="10" y="78" font-family="Inter,Arial,sans-serif" font-size="9.3" font-weight="700" fill="#475569">HIGH</text>
  <text x="10" y="122" font-family="Inter,Arial,sans-serif" font-size="9.3" font-weight="700" fill="#0F766E">THAW</text>
  <text x="10" y="162" font-family="Inter,Arial,sans-serif" font-size="9.3" font-weight="800" fill="#14233C">ALLY</text>
  <!-- Decade bands -->
  <rect x="54" y="165" width="218" height="17" fill="#1E40AF" fill-opacity="0.12"/>
  <rect x="272" y="165" width="156" height="17" fill="#991B1B" fill-opacity="0.12"/>
  <rect x="428" y="165" width="278" height="17" fill="#0F766E" fill-opacity="0.12"/>
  <text x="163" y="177" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="9" font-weight="800" fill="#1E40AF">1941–1958 · ORIGINS</text>
  <text x="350" y="177" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="9" font-weight="800" fill="#991B1B">1958–1970 · CRISES</text>
  <text x="567" y="177" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="9" font-weight="800" fill="#0F766E">1970–1991 · DÉTENTE TO END</text>
  <!-- Area & line -->
  <path d="M58,148 L98,132 L114,84 L144,46 L192,62 L238,44 L298,40 L328,24 L366,78 L398,46 L458,116 L498,126 L552,42 L598,38 L644,96 L678,134 L698,154 L698,162 L58,162 Z" fill="url(#cwArea)"/>
  <polyline points="58,148 98,132 114,84 144,46 192,62 238,44 298,40 328,24 366,78 398,46 458,116 498,126 552,42 598,38 644,96 678,134 698,154" fill="none" stroke="#14233C" stroke-width="2.4" stroke-linejoin="round"/>
  <!-- Plotted nodes (larger 9px labels, clear spacing) -->
  <g font-family="Inter,Arial,sans-serif" font-size="8.9" font-weight="700" fill="#0F172A">
    <circle cx="58" cy="148" r="3.6" fill="#1E40AF"/><text x="64" y="159" text-anchor="start">41–43</text>
    <circle cx="114" cy="84" r="3.6" fill="#1E40AF"/><text x="108" y="76" text-anchor="end">45–47</text>
    <circle cx="144" cy="46" r="4" fill="#991B1B"/><text x="144" y="36" text-anchor="middle">Berlin 48</text>
    <circle cx="238" cy="44" r="4" fill="#991B1B"/><text x="234" y="34" text-anchor="middle">Hungary 56</text>
    <circle cx="298" cy="40" r="3.8" fill="#991B1B"/><text x="291" y="57" text-anchor="middle">Wall 61</text>
    <circle cx="328" cy="24" r="4.6" fill="#8B1E2D" stroke="#F6CF78" stroke-width="1.3"/><text x="330" y="14" text-anchor="middle" fill="#8B1E2D">Cuba 62 (PEAK)</text>
    <circle cx="366" cy="78" r="3.6" fill="#0F766E"/><text x="366" y="95" text-anchor="middle">63–68 Treaties</text>
    <circle cx="398" cy="46" r="4" fill="#991B1B"/><text x="404" y="36" text-anchor="middle">Prague 68</text>
    <circle cx="458" cy="116" r="3.8" fill="#0F766E"/><text x="454" y="132" text-anchor="middle">SALT 1</text>
    <circle cx="498" cy="126" r="3.8" fill="#0F766E"/><text x="502" y="144" text-anchor="middle">Helsinki 75</text>
    <circle cx="552" cy="42" r="4" fill="#991B1B"/><text x="546" y="31" text-anchor="middle">Afghan. 79</text>
    <circle cx="598" cy="38" r="4" fill="#991B1B"/><text x="604" y="27" text-anchor="middle">SDI 83</text>
    <circle cx="644" cy="96" r="3.8" fill="#0F766E"/><text x="635" y="101" text-anchor="end">INF 87</text>
    <circle cx="678" cy="134" r="3.8" fill="#0F766E"/><text x="669" y="138" text-anchor="end">Wall 89</text>
    <circle cx="698" cy="154" r="4" fill="#14233C"/><text x="704" y="145" text-anchor="end">91</text>
  </g>
  <text x="376" y="197" text-anchor="middle" font-family="Lora,serif" font-style="italic" font-size="9.2" fill="#475569">Tension spiked at Berlin (48), Hungary (56), Cuba (62), Prague (68), Afghanistan (79) &amp; SDI (83) — dropping in 63–68, 72–75 &amp; 85–91.</text>
</svg>`;

async function renderColdWarCustomPage(slot, pgNo, h) {
  const { esc, loadImageUri, extractSvgRegionUri, makeSourceQrHtml, makeLessonQrHtml, P, TOTAL_PAGES } = h;
  const spec = slot.spec || slot;
  const k = P.kt[spec.ktNum || 1];
  const sideCls = pgNo % 2 === 1 ? 'recto' : 'verso';

  if (slot.key === 'berlin_airlift') {
    const lessonQrHtml = await makeLessonQrHtml('lesson_3', { idSuffix: 'cw-dd1-l3' });
    const { uri: uMap } = await extractSvgRegionUri('images/gcse_cold_war/kt1/cw_map_l1_germany_berlin_four_zones_1945.svg', {
      viewBox: '700 454 366 202',
      startMarker: '<g id="corridors-1945-inset">',
      endMarker: '<rect x="0" y="0" width="1080" height="58"',
      width: 366,
      height: 202,
      pageNo: pgNo,
      role: 'Deep Dive 1: Three Western Air Corridors Inset (1948–49)',
      transformSlice: (frag) => frag
        .replace(
          'x="905.8" y="507.6" text-anchor="middle" class="lbl-sub" transform="rotate(23 905.8 507.6)">Hamburg Air Corridor</text>',
          'x="926" y="511" text-anchor="middle" class="lbl-sub" transform="rotate(26 926 511)">Hamburg Air Corridor</text>',
        )
        .replace(
          'x="906" y="527" text-anchor="middle" class="lbl-sub" transform="rotate(-4 906 527)">Hanover / Helmstedt</text>',
          'x="880" y="532" text-anchor="middle" class="lbl-sub" transform="rotate(-4 880 532)">Hanover / Helmstedt</text>',
        ),
    });
    const { uri: u2 } = await loadImageUri('images/ks3_cold_war/cw_gr2_c54_candy_drop_berlin_1949.jpg', { maxWidth: 1000, maxHeight: 680, pageNo: pgNo, role: 'Deep Dive 1: C-54 Candy Drop over Berlin 1949' });
    return `
    <section class="page ${sideCls} cf-page" data-page="${pgNo}" data-kind="custom-focus" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
      ${cwCfHead(k, 'MAJOR CRISIS DEEP DIVE 1 · JUNE 1948 – MAY 1949', 'The Berlin Blockade &amp; Airlift (1948–49)', 'How peaceful Allied airpower used three agreed corridors to defeat Stalin&rsquo;s blockade.', 'DD 1', '1948–1949', lessonQrHtml)}
      <div class="c-body-wrap">
        ${cwCfEdge(k.main)}
        <div class="c-inner cw-cf-inner" style="gap:10.5px;">
          <div class="cw-duo-photos cw-duo-aligned cw-duo-compact">
            <figure class="cw-c-fig"><div class="cw-fig-slot"><img src="${uMap}" alt="Three Western air corridors across the Soviet Zone into West Berlin"></div><figcaption><b>Three Western Air Corridors (1948–49):</b> Agreed in writing in 1945 from Hamburg, Hanover &amp; Frankfurt across 100 miles of the Soviet Zone into West Berlin.</figcaption></figure>
            <figure class="cw-c-fig"><div class="cw-fig-slot"><img src="${u2}" alt="USAF C-54 Skymaster dropping miniature candy parachutes over West Berlin"></div><figcaption><b>Operation Little Vittles (1948–49):</b> US C-54 Skymasters dropped chocolate on miniature parachutes to West Berlin children alongside coal and food.</figcaption></figure>
          </div>

          <div class="cw-stat-strip cw-stat-c">
            <div><b>322 Days</b><span>Blockade (24 Jun 48–12 May 49)</span></div>
            <div><b>275,000+</b><span>Allied flights into West Berlin</span></div>
            <div><b>2.3m Tonnes</b><span>Coal, food &amp; medicine flown</span></div>
            <div><b>90 Secs</b><span>Plane landing gap at peak</span></div>
          </div>

          <div class="cw-split-2">
            <div class="cw-c-blk" style="--c:var(--kt2);--bg:#FDF2F2;">
              <h3>Why Stalin Imposed the Blockade</h3>
              <ul>
                <li><b>Trizonia &amp; Deutschmark (Jun 1948):</b> A stronger western currency threatened to undermine the weaker Soviet Zone economy next door.</li>
                <li><b>Stop Western unity:</b> Stalin feared rebuilding West Germany into a rich capitalist buffer backed by Marshall Plan aid.</li>
                <li><b>Squeeze West Berlin out:</b> Cutting roads, rail &amp; canals left 2.1m Berliners just 36 days of food — aiming to force Western withdrawal.</li>
                <li><b>Retaliation for Yalta/Potsdam rows:</b> Moscow accused Britain, France &amp; the USA of breaking pledges for one united Germany.</li>
              </ul>
            </div>
            <div class="cw-c-blk" style="--c:var(--kt1);--bg:#EFF6FF;">
              <h3>Why the Airlift Defeated Stalin</h3>
              <ul>
                <li><b>Dilemma flipped onto Stalin:</b> Shooting down unarmed cargo planes would make Moscow the aggressor and risk nuclear war.</li>
                <li><b>Written corridor rights:</b> The three air lanes from 1945 were never blocked by land barricades or canal locks.</li>
                <li><b>Massive Allied teamwork:</b> US (<i>Operation Vittles</i>) &amp; UK (<i>Plainfare</i>) kept heating fuel, milk &amp; flour landing even through winter fog.</li>
                <li><b>Backfire on Moscow:</b> Public loyalty hardened behind democracy — speeding up <b>NATO (Apr 49)</b>, <b>FRG (May)</b> &amp; <b>GDR (Oct 49)</b>.</li>
              </ul>
            </div>
          </div>

          <div class="cw-mini-tbl-wrap">
            <table class="cw-mini-tbl">
              <thead><tr><th style="width:14%;">Date</th><th style="width:36%;">Milestone (1947–49)</th><th>East–West Impact</th></tr></thead>
              <tbody>
                <tr><td><b>1947–Jun 48</b></td><td>Bizonia (47) &rarr; Trizonia + Deutschmark (Jun 48)</td><td>Separate western economy alarms Stalin; Soviet East Mark launched days later.</td></tr>
                <tr><td><b>24 Jun 1948</b></td><td>Stalin cuts road, rail &amp; canal links</td><td>First major Cold War flashpoint; Allies launch round-the-clock airlift instead of tanks.</td></tr>
                <tr><td><b>12 May 1949</b></td><td>Blockade lifted (322 days); FRG formed (23 May)</td><td>Stalin retreats peacefully; Bonn becomes West Germany&rsquo;s capital under Adenauer.</td></tr>
                <tr><td><b>7 Oct 1949</b></td><td>GDR created under Walter Ulbricht</td><td>Two separate German states now face each other across Europe&rsquo;s Iron Curtain.</td></tr>
              </tbody>
            </table>
          </div>

          <div class="cw-graph-wrap">
            <div class="cw-sec-lbl">Mini Tension Graph &middot; How Rivalry Escalated to the Blockade (1941–1949)</div>
            ${ESCALATION_1941_49_SVG}
          </div>
          ${cwCfFoot(pgNo, 'Deep Dive 1 &middot; &larr; Notes: KT 1.3 (p. 11)', k.main, TOTAL_PAGES)}
        </div>
      </div>
    </section>`;
  }

  if (slot.key === 'hungary_vs_prague') {
    const lessonQrHtml = await makeLessonQrHtml('lesson_4', { idSuffix: 'cw-cmp-l4' });
    const { uri: u1 } = await loadImageUri('images/gcse_cold_war/soviet_tank_budapest_1956.jpg', { maxWidth: 900, maxHeight: 540, pageNo: pgNo, role: 'Comparison: Budapest 1956' });
    const { uri: u2 } = await loadImageUri('images/gcse_cold_war/prague_invasion_cia_photo_1968.jpg', { maxWidth: 900, maxHeight: 540, pageNo: pgNo, role: 'Comparison: Prague 1968' });
    return `
    <section class="page ${sideCls} cf-page" data-page="${pgNo}" data-kind="custom-focus" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
      ${cwCfHead(k, 'HIGH-VALUE EXAM COMPARISON · 1956 VS 1968', 'Hungary (1956) vs Czechoslovakia (1968)', 'Why Moscow invaded even when Dubček stayed loyal to the Warsaw Pact.', 'CMP', '1956 vs 68', lessonQrHtml)}
      <div class="c-body-wrap">
        ${cwCfEdge(k.main)}
        <div class="c-inner cw-cf-inner" style="gap:14px;">
          <div style="background:#FAF7F0;border:1px solid #DFD5C0;border-left:4px solid var(--kt2);border-radius:0 5px 5px 0;padding:5.5px 11px;font-size:9.1px;line-height:1.3;color:#1E293B;flex:0 0 auto;"><b style="color:var(--kt2);text-transform:uppercase;letter-spacing:0.05em;">Early Comparison Signpost:</b> Compare Hungary (p.&nbsp;14) with 1968 now, or revisit this page after reading the full Prague Spring &amp; Brezhnev Doctrine notes on <b>pp.&nbsp;21–23</b>.</div>
          <div class="cw-duo-photos cw-duo-aligned">
            <figure class="cw-c-fig"><div class="cw-fig-slot"><img src="${u1}" alt="Soviet tank in smoke-shrouded Budapest square 1956"></div><figcaption><b>Budapest, Nov 1956:</b> Two weeks of street fighting left c. 2,500 Hungarians dead &amp; 200,000 refugees.</figcaption></figure>
            <figure class="cw-c-fig"><div class="cw-fig-slot"><img src="${u2}" alt="Declassified Prague 1968 invasion photograph"></div><figcaption><b>Prague, Aug 1968:</b> Dubček urged passive defiance — keeping invasion deaths below 100.</figcaption></figure>
          </div>

          <table class="cw-cmp-tbl cw-tbl-roomy cw-tbl-p15">
            <thead><tr><th style="width:19%;">Feature</th><th style="width:40.5%;background:var(--kt1);">Hungary · Oct–Nov 1956</th><th style="width:40.5%;background:var(--kt2);">Czechoslovakia · Jan–Aug 1968</th></tr></thead>
            <tbody>
              <tr><td><b>Reformer vs Hardliner</b></td><td><b>Imre Nagy</b> replaced Stalinist <b>Mátyás Rákosi</b> (ÁVH secret police terror).</td><td><b>Alexander Dubček</b> replaced unpopular hardliner <b>Antonín Novotný</b>.</td></tr>
              <tr><td><b>Core Reforms</b></td><td>Freed prisoners, promised multi-party free votes &amp; <b>leaving the Warsaw Pact</b> (1 Nov).</td><td><b>&ldquo;Socialism with a human face&rdquo;</b>: ended censorship, allowed rival clubs (KAN), economic looseness.</td></tr>
              <tr><td><b>Warsaw Pact Loyalty</b></td><td><b>Threatened to QUIT</b> &amp; become neutral like Austria — crossed Khrushchev&rsquo;s red line.</td><td><b>Promised to STAY</b> inside Warsaw Pact &amp; Comecon — remembered Hungary 1956.</td></tr>
              <tr><td><b>Soviet Leader &amp; Force</b></td><td><b>Khrushchev</b> sent <b>1,000+ tanks</b> (4 Nov, Operation Whirlwind); <b>~2,500</b> Hungarians killed.</td><td><b>Brezhnev</b> sent <b>500,000 Pact troops</b> (20 Aug, 5 nations); <b>&lt;100</b> killed (passive resistance).</td></tr>
              <tr><td><b>Aftermath &amp; Rule</b></td><td><b>János Kádár</b> installed; 200k fled; <b>Nagy executed (Jun 1958)</b> as warning to bloc.</td><td><b>Brezhnev Doctrine (Sep 1968)</b>; <b>Gustáv Husák</b> purged 500k; Jan Palach protest (Jan 69).</td></tr>
              <tr><td><b>Western Reaction</b></td><td>No US rescue (nuclear fear + <b>Suez Crisis</b> split NATO); UN protests, aid &amp; Olympics boycott.</td><td>No US rescue (US tied down in <b>Vietnam</b>); USSR vetoed UN; summit cancelled; <b>Eurocommunists</b> split.</td></tr>
            </tbody>
          </table>

          <div class="cw-navy-callout">
            <div class="cw-nc-k">&#9733; KEY SIMILARITY &amp; DIFFERENCE</div>
            <div class="cw-nc-b">
              <b>Same:</b> In both 1956 and 1968, Washington refused to send troops inside the Soviet bloc, proving peaceful coexistence stopped at the Iron Curtain.
              <b>Different:</b> Nagy planned to leave the Warsaw Pact and met violent street fighting; Dubček stayed loyal yet was <i>still</i> crushed because free speech scared Ulbricht &amp; Gomułka on West Germany&rsquo;s border — producing the written <b>Brezhnev Doctrine</b>.
            </div>
          </div>

          ${renderRevisionStudio(esc, [
            ['1 · Sketch', '2-Circle Venn Diagram', 'Draw two overlapping circles on scrap paper. Fill in <b>3 Hungary-only</b> facts, <b>3 Prague-only</b> facts, and <b>3 shared truths</b> — then check above.', '<b>Check:</b> Pact exit (56) vs loyalty (68)'],
            ['2 · Speak Aloud', '60-Second Voice Note', 'Cover the table and explain aloud (to a partner or phone) why <b>Dubček was invaded</b> even after promising full Warsaw Pact loyalty.', '<b>Include:</b> Ulbricht, border &amp; Doctrine'],
            ['3 · Create', 'Rival Front-Page Headlines', 'Write two punchy 8-word newspaper headlines for <b>21 August 1968</b> — one from <i>Pravda</i> in Moscow and one from a London daily.', '<b>Focus:</b> Security vs betrayal'],
          ], k.main)}
          ${cwCfFoot(pgNo, 'Crisis Comparison &middot; &larr; Notes: KT 1.4 (p. 14)', k.main, TOTAL_PAGES)}
        </div>
      </div>
    </section>`;
  }

  if (slot.key === 'thirteen_days') {
    const lessonQrHtml = await makeLessonQrHtml('lesson_6', { idSuffix: 'cw-dd2-l6' });
    const { uri: u1 } = await loadImageUri('images/cold_war/jfk_excomm_cabinet_room_1962.jpg', { maxWidth: 900, maxHeight: 500, pageNo: pgNo, role: 'Deep Dive 2: JFK ExComm 1962' });
    const { uri: u2 } = await loadImageUri('images/cold_war/soviet_b59_submarine_1962.jpg', { maxWidth: 900, maxHeight: 500, pageNo: pgNo, role: 'Deep Dive 2: Soviet B-59 Submarine 1962' });
    const days = [
      ['14 Oct', 'US U-2 spy plane photographs Soviet SS-4 launch pads under construction near San Cristóbal, Cuba.'],
      ['16 Oct', 'Kennedy convenes secret <b>ExComm</b> team: Hawks urge air strikes; Doves advise a blockade or talks.'],
      ['22 Oct', 'JFK addresses the nation on live TV, announcing a <b>500-mile naval &ldquo;quarantine&rdquo;</b> around Cuba.'],
      ['24 Oct', '<b>DEFCON 2</b> alert ordered (highest peacetime readiness). Approaching Soviet cargo ships slow &amp; turn back.'],
      ['26 Oct', 'First Khrushchev letter (softer): offers to withdraw missiles for a US pledge <b>not to invade Cuba</b>.'],
      ['27 Oct', '<b>&ldquo;Black Saturday&rdquo;:</b> harsher 2nd letter demands <b>US Jupiter missiles leave Turkey</b>; U-2 pilot Rudolf Anderson shot down; Soviet sub <b>B-59</b> nearly fires nuclear torpedo (stopped by <b>Vasili Arkhipov</b>).'],
      ['28 Oct', '<b>Secret swap seals peace:</b> JFK accepts letter 1 publicly; Robert Kennedy privately pledges Turkey missiles out.'],
      ['1963–68', 'Direct <b>Hotline (Jun 63)</b>, <b>Limited Test Ban (Aug 63)</b>, <b>Outer Space (67)</b> &amp; <b>NPT (68)</b> signed.'],
    ];
    return `
    <section class="page ${sideCls} cf-page" data-page="${pgNo}" data-kind="custom-focus" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
      ${cwCfHead(k, 'MAJOR CRISIS DEEP DIVE 2 · 14–28 OCTOBER 1962', 'The Thirteen Days: Closest to Nuclear War', 'Follow the escalation ladder from U-2 discovery to the secret Turkey swap.', 'DD 2', 'OCT 1962', lessonQrHtml)}
      <div class="c-body-wrap">
        ${cwCfEdge(k.main)}
        <div class="c-inner cw-cf-inner" style="gap:18px;">
          <div class="cw-duo-photos cw-duo-aligned cw-duo-p20">
            <figure class="cw-c-fig"><div class="cw-fig-slot"><img src="${u1}" alt="JFK ExComm Cabinet Room October 1962"></div><figcaption><b>ExComm Meeting (Cabinet Room, Oct 1962):</b> Kennedy weighed bombing Cuba against a naval quarantine — choosing quarantine first to avoid killing Soviet troops.</figcaption></figure>
            <figure class="cw-c-fig"><div class="cw-fig-slot"><img src="${u2}" alt="Soviet Foxtrot-class submarine B-59 surfaced 1962"></div><figcaption><b>Soviet Sub B-59 (27 Oct 1962):</b> After depth charges forced it up without Moscow radio contact, deputy commander <b>Vasili Arkhipov</b> vetoed firing a nuclear torpedo.</figcaption></figure>
          </div>

          <div class="cw-day-ladder cw-ladder-p20">
            ${days.map(([dt, tx], i) => `<div class="cw-day" style="--c:${i === 5 ? '#8B1E2D' : i >= 6 ? '#0F766E' : '#1E40AF'};"><b>${esc(dt)}</b><span>${tx}</span></div>`).join('')}
          </div>

          <div class="cw-split-2">
            <div class="cw-c-blk" style="--c:var(--kt3);--bg:#EEF7F6;">
              <h3>Who Gained &amp; Who Lost?</h3>
              <ul>
                <li><b>Kennedy (public winner):</b> Appeared calm and firm; kept Cuba invasion option off the table only in exchange for peace.</li>
                <li><b>Castro (protected):</b> Kept Communist Cuba intact 90 miles from Florida — though angry at being left out of talks.</li>
                <li><b>Khrushchev (ousted Oct 1964):</b> Secret Turkey swap stayed hidden, making him look humiliated; replaced by Brezhnev.</li>
              </ul>
            </div>
            <div class="cw-c-blk" style="--c:var(--navy);--bg:#F8FAFC;">
              <h3>Hotline &amp; Three Arms Treaties (1963–68)</h3>
              <ul>
                <li><b>Hotline (Jun 1963):</b> Direct Moscow–Washington teletype link ended slow multi-hour telegram delays.</li>
                <li><b>Limited Test Ban (Aug 1963):</b> Banned atomic tests in the air, sea, and outer space (underground allowed).</li>
                <li><b>Outer Space (67) &amp; NPT (68):</b> Barred orbital weapons and stopped nuclear states passing bombs to non-nuclear nations.</li>
              </ul>
            </div>
          </div>

          ${renderRevisionStudio(esc, [
            ['1 · Sketch', '6-Box Crisis Storyboard', 'Fold scrap paper into 6 panels. Sketch <b>U-2 &rarr; Quarantine &rarr; DEFCON 2 &rarr; Sub B-59 &rarr; Secret Swap &rarr; Hotline</b> from memory with exact dates.', '<b>Target:</b> 6 linked days under 3 mins'],
            ['2 · Speak Aloud', 'ExComm Hawk vs Dove Pitch', 'Pick either <i>Hawk (Airstrike)</i> or <i>Dove (Quarantine)</i> and speak <b>3 sharp arguments</b> for your option aloud without looking at the ladder.', '<b>Key risk:</b> Killing Soviet troops'],
            ['3 · Rank', 'Winners & Losers Scale', 'Rank <b>JFK, Khrushchev &amp; Castro (1st–3rd)</b> on paper. Write one hard fact proving why the secret Turkey swap flipped Khrushchev&rsquo;s fate.', '<b>Include:</b> Oct 1964 ousting'],
          ], k.main)}
          ${cwCfFoot(pgNo, 'Deep Dive 2 &middot; &larr; Notes: KT 2.2 (p. 18) &amp; Map (p. 19)', k.main, TOTAL_PAGES)}
        </div>
      </div>
    </section>`;
  }

  if (slot.key === 'detente_helsinki') {
    const lessonQrHtml = await makeLessonQrHtml('lesson_9', { idSuffix: 'cw-vf1-l9' });
    const apolloImg = 'images/gcse_cold_war/apollo_soyuz_handshake_1975.jpg';
    const salt2Img = 'images/gcse_cold_war/carter_brezhnev_salt2_1979.jpg';
    const { uri: u1 } = await loadImageUri(apolloImg, { maxWidth: 960, maxHeight: 540, pageNo: pgNo, role: 'Visual Focus: Apollo-Soyuz 1975' });
    const { uri: u2 } = await loadImageUri(salt2Img, { maxWidth: 960, maxHeight: 540, pageNo: pgNo, role: 'Visual Focus: Carter and Brezhnev SALT 2 1979' });
    const apolloQr = await makeSourceQrHtml(apolloImg, { topicId: 'lesson_9', idSuffix: 'cw-vf1-apollo', label: 'AUDIO', compact: true });
    return `
    <section class="page ${sideCls} cf-page" data-page="${pgNo}" data-kind="custom-focus" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
      ${cwCfHead(k, 'VISUAL FOCUS · 1970s DÉTENTE & HELSINKI ACCORDS', 'Détente, 3 Helsinki Baskets &amp; SALT 1 vs 2', 'How superpowers managed rivalry — and why human rights and Kabul broke the thaw.', 'VF 1', '1972–1979', lessonQrHtml)}
      <div class="c-body-wrap">
        ${cwCfEdge(k.main)}
        <div class="c-inner cw-cf-inner" style="gap:18px;">
          <div class="cw-duo-photos cw-duo-aligned">
            <figure class="cw-c-fig"><div class="cw-fig-slot"><img src="${u1}" alt="US astronaut Thomas Stafford and Soviet cosmonaut Alexei Leonov handshake July 1975"></div><figcaption${apolloQr ? ' class="has-qr"' : ''}><div><b>Apollo–Soyuz Link-Up (Jul 1975):</b> Stafford &amp; Leonov shook hands in orbit — symbolising peak Détente. Scan to listen!</div>${apolloQr}</figcaption></figure>
            <figure class="cw-c-fig"><div class="cw-fig-slot"><img src="${u2}" alt="President Jimmy Carter and Leonid Brezhnev signing SALT 2 in Vienna June 1979"></div><figcaption><b>SALT 2 Signing, Vienna (18 Jun 1979):</b> Capped launchers at 2,400 — six months before Kabul killed US Senate ratification.</figcaption></figure>
          </div>

          <div>
            <div class="cw-sec-lbl">The Three Baskets of the Helsinki Accords (Aug 1975 &middot; 35 Nations)</div>
            <div class="cw-basket-grid cw-basket-p25">
              <div class="cw-basket" style="--c:var(--kt1);">
                <div class="cw-bk-tag">BASKET 1 &middot; SECURITY</div>
                <b>Borders Recognised</b>
                <p>Confirmed Europe&rsquo;s post-1945 frontiers — including East &amp; West Germany — permanently.</p>
                <span><b>Big win for USSR:</b> Brezhnev gained formal Western acceptance of the Eastern Bloc.</span>
              </div>
              <div class="cw-basket" style="--c:var(--gold);">
                <div class="cw-bk-tag">BASKET 2 &middot; ECONOMY</div>
                <b>Trade &amp; Technology</b>
                <p>Encouraged East–West trade, US grain sales, scientific exchanges, and environmental links.</p>
                <span><b>Mutual gain:</b> USSR needed food &amp; tech; Western firms wanted export markets.</span>
              </div>
              <div class="cw-basket" style="--c:var(--kt3);">
                <div class="cw-bk-tag">BASKET 3 &middot; HUMAN RIGHTS</div>
                <b>Speech &amp; Travel</b>
                <p>Pledged respect for free speech, religion, travel &amp; family contacts across the Iron Curtain.</p>
                <span><b>Long-term crack:</b> Inspired <b>Charter 77</b> &amp; Helsinki Watch monitoring groups.</span>
              </div>
            </div>
          </div>

          <table class="cw-cmp-tbl">
            <thead><tr><th style="width:18%;">Agreement</th><th style="width:14%;">Date / Place</th><th style="width:35%;">Key Terms &amp; Limits</th><th>Why It Mattered / Key Weakness</th></tr></thead>
            <tbody>
              <tr><td><b>SALT 1 &amp; ABM</b></td><td>May 1972<br><small>Moscow</small></td><td><b>Nixon &amp; Brezhnev:</b> 5-year freeze on ICBM/SLBM launchers; 2 missile-shield sites each (ABM).</td><td>First superpower arms cap — <b>did NOT stop MIRVs</b> (multiple warheads per rocket).</td></tr>
              <tr><td><b>Helsinki Accords</b></td><td>Aug 1975<br><small>Finland</small></td><td><b>Ford, Brezhnev &amp; 33 states:</b> Signed all three baskets above; non-binding political pact.</td><td>Seemed to lock Soviet borders in, yet <b>Basket 3 exposed abuses</b> globally.</td></tr>
              <tr><td><b>SALT 2</b></td><td>Jun 1979<br><small>Vienna</small></td><td><b>Carter &amp; Brezhnev:</b> 2,400 launcher cap (&rarr;2,250) and tighter limits on multi-warhead rockets.</td><td><b>Never ratified by US Senate</b> — Carter pulled it after Kabul (Dec 1979).</td></tr>
            </tbody>
          </table>

          <div class="cw-navy-callout">
            <div class="cw-nc-k">&#9733; TRIANGULAR DIPLOMACY (FEB 1972)</div>
            <div class="cw-nc-b">Nixon visited Mao&rsquo;s <b>Beijing</b> first to exploit the Sino–Soviet split — pressuring Brezhnev to sign <b>SALT 1</b> just three months later rather than risk facing a US–China partnership alone.</div>
          </div>

          ${renderRevisionStudio(esc, [
            ['1 · Sketch', '3-Fold Basket Memory Sheet', 'Fold scrap paper into thirds labelled <i>Security / Economy / Rights</i>. Cover this page and rebuild all <b>3 Helsinki Baskets</b> blind.', '<b>Check:</b> 35 nations · Aug 1975'],
            ['2 · Speak Aloud', '20-Second MIRV Explainer', 'Sketch a single rocket carrying multiple warheads and explain aloud why <b>MIRVs weakened SALT 1</b> — and why SALT 2 stayed unratified.', '<b>Link:</b> Dec 1979 Kabul invasion'],
            ['3 · Connect', 'Basket 3 Boomerang Chain', 'Draw a 3-arrow cause-and-effect chain linking <b>Brezhnev&rsquo;s 1975 signature &rarr; Charter 77 &rarr; 1989 citizens&rsquo; protests</b>.', '<b>Result:</b> Exposed Soviet abuses'],
          ], k.main)}
          ${cwCfFoot(pgNo, 'Visual Focus &middot; &larr; Notes: KT 3.1 (p. 24)', k.main, TOTAL_PAGES)}
        </div>
      </div>
    </section>`;
  }

  if (slot.key === 'arms_sdi') {
    const lessonQrHtml = await makeLessonQrHtml('lesson_11', { idSuffix: 'cw-dd3-l11' });
    const { uri: u1 } = await loadImageUri('images/gcse_cold_war/kt3/cw_l10_b4_sdi_laser_satellite_1984.jpg', { maxWidth: 900, maxHeight: 500, pageNo: pgNo, role: 'Deep Dive 3: SDI Concept 1984' });
    const { uri: u2 } = await loadImageUri('images/gcse_cold_war/kt3/cw_l9_b4_ss20_mobile_launcher_dia.jpg', { maxWidth: 900, maxHeight: 500, pageNo: pgNo, role: 'Deep Dive 3: Soviet SS-20 Launcher' });
    return `
    <section class="page ${sideCls} cf-page" data-page="${pgNo}" data-kind="custom-focus" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
      ${cwCfHead(k, 'MAJOR CRISIS DEEP DIVE 3 · 1945–1987', 'Arms Race, Star Wars (SDI) &amp; INF Treaty', 'Notice how INF (1987) went further than SALT 1 by actually destroying live missiles.', 'DD 3', '1945–1987', lessonQrHtml)}
      <div class="c-body-wrap">
        ${cwCfEdge(k.main)}
        <div class="c-inner cw-cf-inner" style="gap:10px;">
          <div class="cw-duo-photos cw-duo-aligned cw-duo-compact">
            <figure class="cw-c-fig"><div class="cw-fig-slot"><img src="${u2}" alt="Soviet SS-20 mobile intermediate-range missile launcher"></div><figcaption><b>Soviet SS-20 Missiles (1977+):</b> Mobile European launchers that strained Détente — later banned under INF (1987).</figcaption></figure>
            <figure class="cw-c-fig"><div class="cw-fig-slot"><img src="${u1}" alt="US DoD Strategic Defence Initiative space laser concept 1984"></div><figcaption><b>SDI &ldquo;Star Wars&rdquo; (1983):</b> Proposed orbital laser shield — bypassed 1972 ABM Treaty &amp; scared Moscow&rsquo;s weak tech economy.</figcaption></figure>
          </div>

          <table class="cw-cmp-tbl cw-tbl-tight">
            <thead><tr><th style="width:21%;">Phase / Treaty</th><th style="width:12%;">Date</th><th style="width:36%;">Exact Terms &amp; Limits</th><th>Exam Limit / Significance</th></tr></thead>
            <tbody>
              <tr><td><b>A-Bomb, H-Bomb &amp; ICBMs</b></td><td>1945–57</td><td>US A-bomb (45), Soviet RDS-1 (49), H-bombs (52–53), Sputnik &amp; ICBMs (57).</td><td>30-min missile range created <b>mutual deterrence (MAD)</b>.</td></tr>
              <tr><td><b>Limited Test Ban</b></td><td>Aug 1963</td><td>Banned nuclear tests in atmosphere, sea &amp; outer space.</td><td>Underground tests continued; 1st post-Cuba thaw pact.</td></tr>
              <tr><td><b>Outer Space &amp; NPT</b></td><td>1967 / 1968</td><td>No nuclear weapons in orbit; no sharing bombs with new states.</td><td>Slowed global nuclear spread after 1962 shock.</td></tr>
              <tr><td><b>SALT 1 &amp; ABM Treaty</b></td><td>May 1972</td><td>5-year freeze on ICBM/SLBM launchers; 2 ABM shield sites each.</td><td><b>Did NOT stop MIRVs</b> (multiple warheads); huge loophole.</td></tr>
              <tr><td><b>SALT 2 (Unratified)</b></td><td>Jun 1979</td><td>2,400 launcher cap (&rarr;2,250); curbed multi-warhead missiles.</td><td>Carter withdrew it after Dec 1979 Afghanistan invasion.</td></tr>
              <tr><td><b>Reagan SDI (&ldquo;Star Wars&rdquo;)</b></td><td>Mar 1983</td><td>Space-based lasers to shoot down incoming Soviet missiles.</td><td>Threatened MAD; USSR lacked microchips &amp; cash to copy.</td></tr>
              <tr><td><b>INF Treaty</b></td><td>8 Dec 1987</td><td>Banned ALL land missiles <b>500–5,500 km</b>; mutual site inspections.</td><td><b>1st treaty to DESTROY</b> an entire class (2,600+ missiles).</td></tr>
            </tbody>
          </table>

          <div class="cw-split-2">
            <div class="cw-c-blk" style="--c:var(--kt3);--bg:#EEF7F6;">
              <h3>Why Gorbachev Negotiated (1985–87)</h3>
              <ul>
                <li>Defence ate <b>~25% of Soviet GDP</b>; Afghanistan cost <b>$8bn/year</b>.</li>
                <li>Shortages &amp; <b>Chernobyl (Apr 1986)</b> proved reform was urgent.</li>
                <li>Unlinking missiles from SDI after Reykjavik unlocked INF.</li>
              </ul>
            </div>
            <div class="cw-c-blk" style="--c:var(--kt1);--bg:#EFF6FF;">
              <h3>Reagan&rsquo;s 1985–88 Pivot</h3>
              <ul>
                <li><b>Geneva (Nov 1985):</b> &ldquo;Nuclear war can never be won.&rdquo;</li>
                <li><b>Reykjavik (Oct 1986):</b> Stalled on SDI yet showed deep cuts worked.</li>
                <li><b>Moscow (May 1988):</b> Walked Red Square; retired &ldquo;Evil Empire&rdquo;.</li>
              </ul>
            </div>
          </div>

          <div class="cw-graph-wrap">
            <div class="cw-sec-lbl">Superpower Nuclear Stockpiles &middot; Why SALT 1 Did Not Halt Growth Until INF (1945–1991)</div>
            ${NUCLEAR_STOCKPILE_SVG}
          </div>
          ${cwCfFoot(pgNo, 'Deep Dive 3 &middot; &larr; Notes: KT 3.3 (p. 28)', k.main, TOTAL_PAGES)}
        </div>
      </div>
    </section>`;
  }

  if (slot.key === 'leaders_wave') {
    const lessonQrHtml = await makeLessonQrHtml('lesson_0', { idSuffix: 'cw-syn-l0', label: 'OPEN HUB' });
    const pairs = [
      ['1941–45', 'F. D. Roosevelt (33–45)', 'Joseph Stalin (24–53)', 'Grand Alliance, Tehran (43) & Yalta (Feb 45)', 1],
      ['1945–53', 'Harry S. Truman (45–53)', 'Joseph Stalin (24–53)', 'Potsdam, A-bomb, Truman/Marshall, Berlin 48–49, NATO', 1],
      ['1953–61', 'Dwight Eisenhower (53–61)', 'Nikita Khrushchev (53–64)', 'Warsaw Pact (55), Hungary (56), U-2 crisis (60)', 1],
      ['1961–63', 'John F. Kennedy (61–63)', 'Nikita Khrushchev (53–64)', 'Vienna, Berlin Wall (61), Cuba (62), Test Ban (63)', 2],
      ['1963–69', 'Lyndon B. Johnson (63–69)', 'Leonid Brezhnev (64–82)', 'OST (67), NPT (68), Prague Spring & Brezhnev Doctrine', 2],
      ['1969–77', 'R. Nixon (69–74) / G. Ford (74–77)', 'Leonid Brezhnev (64–82)', 'Détente peak: SALT 1 (72), Apollo–Soyuz & Helsinki (75)', 3],
      ['1977–81', 'Jimmy Carter (77–81)', 'Leonid Brezhnev (64–82)', 'SALT 2 (79), Afghanistan (Dec 79), Carter Doctrine', 3],
      ['1981–89', 'Ronald Reagan (81–89)', 'Brezhnev / Andr. / Chern. / Gorbachev', 'Second Cold War, SDI (83), Geneva, Reykjavik, INF (87)', 3],
      ['1989–91', 'George H. W. Bush (89–93)', 'M. Gorbachev (85–91) / B. Yeltsin', 'Malta (89), Berlin Wall fall, Reunification & USSR end', 3],
    ];
    return `
    <section class="page ${sideCls} cf-page" data-page="${pgNo}" data-kind="custom-focus" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
      ${cwCfHead(k, 'WHOLE-COURSE VISUAL SYNTHESIS · 1941–1991', 'US Presidents vs Soviet Leaders &amp; Wave', 'Never write &ldquo;Stalin built the Berlin Wall&rdquo; — check exact leader pairings here.', 'SYN', '1941–1991', lessonQrHtml)}
      <div class="c-body-wrap">
        ${cwCfEdge(k.main)}
        <div class="c-inner cw-cf-inner" style="gap:17px;">
          <div>${TENSION_WAVE_SVG}</div>

          <table class="cw-cmp-tbl cw-ldr-tbl cw-ldr-p33">
            <thead><tr><th style="width:11%;">Years</th><th style="width:27%;background:var(--kt1);">US President</th><th style="width:27%;background:var(--kt2);">Soviet Leader</th><th>Key Flashpoints &amp; Summits</th></tr></thead>
            <tbody>
              ${pairs.map(([yr, us, su, ev, ktN]) => `<tr><td style="font-weight:800;color:${P.kt[ktN].main};white-space:nowrap;">${esc(yr)}</td><td><b>${esc(us)}</b></td><td><b>${esc(su)}</b></td><td>${esc(ev)}</td></tr>`).join('')}
            </tbody>
          </table>

          <div class="cw-navy-callout">
            <div class="cw-nc-k">&#9733; FAST UK PRIME MINISTER CHECK</div>
            <div class="cw-nc-b"><b>Winston Churchill</b> (1940–45; Fulton &ldquo;Iron Curtain&rdquo; speech 1946) &nbsp;&middot;&nbsp; <b>Clement Attlee</b> (replaced Churchill mid-Potsdam, Jul 1945) &nbsp;&middot;&nbsp; <b>Margaret Thatcher</b> (1979–90; called Gorbachev a man she could &ldquo;do business with&rdquo;, Dec 1984).</div>
          </div>

          ${renderRevisionStudio(esc, [
            ['1 · Sketch', 'Blind Tension Wave', 'On blank paper, draw axes <i>Ally &rarr; Crisis</i> across <b>1941–91</b>. Sketch the wave from memory, then mark all <b>6 crisis spikes</b> and <b>3 thaws</b>.', '<b>Check:</b> Cuba 62 peak · 1985–91 drop'],
            ['2 · Shuffle', 'Soviet–US Leader Match', 'Write the <b>6 Soviet leaders</b> on paper slips. Pull one at random and say their US counterpart plus <b>2 flashpoints</b> aloud in 15 seconds.', '<b>Trap check:</b> Stalin died Mar 1953'],
            ['3 · Pitch', '30-Second Turning Point', 'Pick <i>one</i> peak or thaw on the graph above and argue aloud why it shifted the course of the Cold War more than any other.', '<b>Back it up:</b> 2 exact dates'],
          ], k.main)}
          ${cwCfFoot(pgNo, 'Leaders Matrix &amp; Tension Wave &middot; 1941–1991 Overview', k.main, TOTAL_PAGES)}
        </div>
      </div>
    </section>`;
  }

  if (slot.key === 'domino_1989') {
    const lessonQrHtml = await makeLessonQrHtml('lesson_12', { idSuffix: 'cw-dom-l12' });
    const reaganImg = 'images/gcse_cold_war/reagan_brandenburg_gate_1987.jpg';
    const trabantImg = 'images/cold_war/museum/museum_04_trabant_601_nmusaf.jpg';
    const { uri: u1 } = await loadImageUri(reaganImg, { maxWidth: 900, maxHeight: 500, pageNo: pgNo, role: 'Domino 1989: Reagan Brandenburg Gate 1987' });
    const { uri: u2 } = await loadImageUri(trabantImg, { maxWidth: 900, maxHeight: 500, pageNo: pgNo, role: 'Domino 1989: Trabant 601 Museum Artifact' });
    const reaganQr = await makeSourceQrHtml(reaganImg, { topicId: 'lesson_11', idSuffix: 'cw-dom-reagan', label: 'AUDIO', compact: true });
    const rows = [
      ['May 1989', 'Hungary', 'Opened border fence with neutral Austria — thousands of East Germans drove straight west.', 'Peaceful'],
      ['Jun 1989', 'Poland', 'Lech Wałęsa&rsquo;s <b>Solidarity</b> won 99/100 Senate seats; 1st non-Communist government in Eastern Europe.', 'Peaceful'],
      ['9 Nov 1989', 'East Germany', '70k Leipzig march; spokesman Schabowski&rsquo;s press slip opened checkpoints — <b>Wall fell</b>.', 'Peaceful'],
      ['10 Nov 1989', 'Bulgaria', 'Long-serving Communist leader Todor Zhivkov resigned peacefully amid spreading protests.', 'Peaceful'],
      ['17 Nov–Dec 89', 'Czechoslovakia', '<b>Velvet Revolution</b>: crowds jingled house keys in Prague; playwright <b>Václav Havel</b> president.', 'Peaceful'],
      ['Dec 1989', 'Romania', 'Only bloody revolt: troops joined protesters and executed dictator <b>Ceaușescu</b> (25 Dec 89).', 'Violent'],
      ['3 Oct 1990', 'One Germany', 'Chancellor Kohl offered USSR loans; <b>FRG &amp; GDR reunited peacefully inside NATO</b>.', 'Historic'],
      ['Jul–Dec 91', 'Warsaw Pact & USSR', 'Pact dissolved (<b>1 Jul 91</b>); Aug coup failed (Yeltsin); Ukraine voted out; <b>USSR ended (25 Dec)</b>.', 'Final'],
    ];
    return `
    <section class="page ${sideCls} cf-page" data-page="${pgNo}" data-kind="custom-focus" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
      ${cwCfHead(k, 'END OF THE COLD WAR TRACKER · 1989–1991', '1989–91 Domino Collapse Tracker', 'Six Communist regimes fell inside twelve months once Soviet tanks stayed home.', '1989', '1989–1991', lessonQrHtml)}
      <div class="c-body-wrap">
        ${cwCfEdge(k.main)}
        <div class="c-inner cw-cf-inner" style="gap:15px;">
          <div class="cw-duo-photos cw-duo-aligned">
            <figure class="cw-c-fig"><div class="cw-fig-slot"><img src="${u1}" alt="President Reagan speaking at the Brandenburg Gate June 1987"></div><figcaption${reaganQr ? ' class="has-qr"' : ''}><div><b>Brandenburg Gate (Jun 1987):</b> &ldquo;Tear down this wall!&rdquo; — two years later crowds forced it open. Scan!</div>${reaganQr}</figcaption></figure>
            <figure class="cw-c-fig"><div class="cw-fig-slot"><img src="${u2}" alt="East German Trabant 601 beside Berlin Wall segment"></div><figcaption><b>Trabant 601 &amp; Wall Slab:</b> Symbol of East German consumer shortages vs West German wealth.</figcaption></figure>
          </div>

          <table class="cw-cmp-tbl cw-tbl-p34">
            <thead><tr><th style="width:14%;">Date</th><th style="width:18%;">Country / Pact</th><th>What Changed on the Ground</th><th style="width:12%;">Mode</th></tr></thead>
            <tbody>
              ${rows.map(([dt, co, tx, mode]) => `<tr><td style="font-weight:800;color:${P.kt[3].main};white-space:nowrap;">${esc(dt)}</td><td><b>${esc(co)}</b></td><td>${tx}</td><td style="font-weight:800;color:${mode === 'Violent' ? '#991B1B' : mode === 'Final' ? '#14233C' : '#0F766E'};">${esc(mode)}</td></tr>`).join('')}
            </tbody>
          </table>

          <div class="cw-navy-callout">
            <div class="cw-nc-k">&#9733; CAUSAL CHAIN TO MEMORISE</div>
            <div class="cw-nc-b">Gorbachev&rsquo;s <i>Glasnost</i> &amp; <b>500k Soviet troop cut (UN, Dec 1988)</b> removed Soviet tanks &rarr; Hungary cut its Austrian border fence &rarr; Poland voted out Communists &rarr; Berlin Wall fell (<b>9 Nov 1989</b>) &rarr; Warsaw Pact dissolved (<b>1 Jul 1991</b>) &rarr; <b>15 independent republics</b> replaced the USSR (<b>25 Dec 1991</b>).</div>
          </div>

          ${renderRevisionStudio(esc, [
            ['1 · Sketch', '6-Domino Chain Diagram', 'Draw <b>6 falling dominoes</b> across scrap paper in exact order (<i>Hungary May 89 &rarr; Romania Dec 89</i>), adding one trigger word on each.', '<b>Check:</b> Hungary, Poland, GDR first'],
            ['2 · Speak Aloud', 'Odd One Out Challenge', 'Cover the table and explain aloud why <b>Romania broke the peaceful pattern</b> — and how 1989 doomed the Warsaw Pact by July 1991.', '<b>Include:</b> Ceaușescu · 1 Jul 1991'],
            ['3 · Create', '9 Nov Live Radio Bulletin', 'Write a 40-word live radio newsflash from Berlin on the night of <b>9 November 1989</b> using <i>Leipzig</i>, <i>Schabowski</i>, and <i>Sinatra Doctrine</i>.', '<b>Link:</b> Reunification 3 Oct 1990'],
          ], k.main)}
          ${cwCfFoot(pgNo, '1989–91 Domino Collapse Tracker &middot; Country-by-Country', k.main, TOTAL_PAGES)}
        </div>
      </div>
    </section>`;
  }

  if (slot.key === 'trap_buster') {
    const lessonQrHtml = await makeLessonQrHtml('lesson_0', { idSuffix: 'cw-trp-l0', label: 'OPEN HUB' });
    const traps = [
      ['1. Stalin vs Khrushchev', 'Stalin died in <b>March 1953</b>! Never put Stalin in Hungary (1956), Berlin Wall (1961), or Cuba (1962).'],
      ['2. Nagy vs Dubček', '<b>Imre Nagy</b> = Hungary 1956 (quit Pact, executed 1958). <b>Alexander Dubček</b> = Prague 1968 (stayed loyal, still invaded).'],
      ['3. Cominform vs Comecon', '<b>Cominform (Sep 1947)</b> = political party control. <b>Comecon (Jan 1949)</b> = trade &amp; economic bloc.'],
      ['4. Truman Doctrine vs Marshall Plan', '<b>Truman Doctrine (Mar 1947)</b> = political pledge + $400m Greece/Turkey. <b>Marshall Plan (1947–48)</b> = $13bn+ Europe recovery cash.'],
      ['5. Berlin 1948 vs Berlin 1961', '<b>1948–49</b> = Stalin&rsquo;s Blockade defeated by Airlift. <b>1961</b> = Ulbricht &amp; Khrushchev built the Wall to stop refugees.'],
      ['6. SALT 1 vs SALT 2 vs INF', '<b>SALT 1 (72)</b> froze launchers (not MIRVs). <b>SALT 2 (79)</b> unratified. <b>INF (87)</b> destroyed 2,600+ live missiles!'],
      ['7. Détente vs “New Thinking”', '<b>Détente (1970s)</b> = Nixon/Ford/Brezhnev managing rivalry. <b>New Thinking (1985+)</b> = Gorbachev ending bloc force.'],
      ['8. Causes vs Consequences in Q1', 'Q1(a)/(b) scores <b>strictly AFTER</b> the event. Describing why Potsdam met scores 0 — write what it <i>caused</i> next!'],
    ];
    return `
    <section class="page ${sideCls} cf-page" data-page="${pgNo}" data-kind="custom-focus" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
      ${cwCfHead(k, 'AVOID EASY MARK LOSSES · SPEC FIREWALL', 'Examiner Trap Buster &amp; Scope Firewall', 'Five minutes on these eight classic slips prevents easy Grade 5–6 losses.', 'TRAP', '1941–1991', lessonQrHtml)}
      <div class="c-body-wrap">
        ${cwCfEdge(k.main)}
        <div class="c-inner cw-cf-inner" style="gap:20px;">
          <div class="cw-trap-grid cw-trap-c cw-trap-p35">
            ${traps.map(([h, txt], i) => `<div class="cw-trap-card-c" style="--c:${P.kt[(i % 3) + 1].main};--bg:${P.kt[(i % 3) + 1].wash};"><b>${esc(h)}</b><p>${txt}</p></div>`).join('')}
          </div>

          <div class="cw-firewall cw-fw-c cw-fw-p35">
            <div class="cw-fw-head">SPECIFICATION FIREWALL — WHAT IS <u>NOT</u> IN EDEXCEL 1HI0/P4</div>
            <div class="cw-fw-grid">
              <div><b>Zero Korean War (1950–53)</b><span>Tested in AQA &amp; iGCSE papers — <i>not</i> an Edexcel 1HI0/P4 bullet. Keep revision time on Europe, Cuba &amp; Afghanistan.</span></div>
              <div><b>Zero Vietnam War (1954–75)</b><span>Only note briefly as background pressure pushing the USA towards 1970s Détente (and 1968 restraint).</span></div>
              <div><b>Zero Post-1991 Politics</b><span>Exam scope ends strictly with the Warsaw Pact &amp; Soviet collapse on <b>25 December 1991</b>. Skip modern Russia/NATO news.</span></div>
            </div>
          </div>

          <div class="cw-split-2 cw-p35-split">
            <div class="cw-c-blk" style="--c:var(--kt1);--bg:#EFF6FF;">
              <h3>Five Quick Date-Pairs (Cover Right!)</h3>
              <ul>
                <li><b>Feb / Jul 1945:</b> Yalta &rarr; Potsdam (+ A-bomb Aug 45)</li>
                <li><b>Feb / Sep 1946:</b> Long Telegram &rarr; Novikov Telegram</li>
                <li><b>Apr / Oct 1949:</b> NATO &amp; FRG (May) &rarr; GDR (Oct)</li>
                <li><b>Dec 1979 / Jan 1980:</b> Afghanistan &rarr; Carter Doctrine</li>
                <li><b>Nov 1989 / Dec 1991:</b> Berlin Wall falls &rarr; USSR ends</li>
              </ul>
            </div>
            <div class="cw-c-blk" style="--c:var(--kt3);--bg:#EEF7F6;">
              <h3>Five Numbers Examiners Love</h3>
              <ul>
                <li><b>$13bn+:</b> Marshall Plan aid to 16 Western states</li>
                <li><b>2.7–3m:</b> East Germans fled before Aug 1961 Wall</li>
                <li><b>500,000:</b> Warsaw Pact troops into Prague (Aug 1968)</li>
                <li><b>~25% GDP:</b> Soviet defence spend straining Moscow</li>
                <li><b>2,600+:</b> Live land missiles destroyed under INF (1987)</li>
              </ul>
            </div>
          </div>

          <div class="cw-navy-callout">
            <div class="cw-nc-k">&#9733; PAPER 2P EXAM-ROOM QUICK CHECK (55 MINS · 32 MARKS · 0 SPaG)</div>
            <div class="cw-nc-b"><b>Q1(a)/(b) (4+4m):</b> Outcome <i>after</i> the event only. &nbsp;&middot;&nbsp; <b>Q2 Narrative (8m):</b> 3+ linked stages with causal glue. &nbsp;&middot;&nbsp; <b>Q3 Pick 2 of 3 (8+8m):</b> Explain <i>what difference X made for Y</i> — stop strictly at <b>25 Dec 1991</b>.</div>
          </div>

          ${renderRevisionStudio(esc, [
            ['1 · Cards', '8 Flip-Over Trap Flashcards', 'Turn all 8 traps into <b>double-sided flashcards</b> on scrap card — front: <i>Cominform vs Comecon</i>; back: <i>1947 politics vs 1949 trade</i>.', '<b>Review:</b> 2 mins before tests'],
            ['2 · Speed Drill', '30-Second Five-Number Test', 'Cover the right box, copy <b>$13bn+</b>, <b>2.7–3m</b>, <b>500,000</b>, <b>25%</b>, and <b>2,600+</b> onto scrap paper, and match all 5 aloud in 30 seconds.', '<b>Goal:</b> 5/5 cold recall'],
            ['3 · Create', 'Error-Hunter Paragraph', 'Write a deliberately wrong 3-sentence Cold War paragraph mixing Stalin, Nagy &amp; SALT 1 — then swap with a friend or fix it in green pen!', '<b>Check:</b> Zero Korea/Vietnam'],
          ], k.main)}
          ${cwCfFoot(pgNo, 'Examiner Trap Buster &amp; Scope Firewall &middot; Zero Easy Errors', k.main, TOTAL_PAGES)}
        </div>
      </div>
    </section>`;
  }

  throw new Error(`Unknown Cold War custom page key: ${slot.key}`);
}

// =========================================================================
// 8-PAGE PAPER 2P EXAM MASTERCLASS, MOCK PAPER & COLOUR-ANNOTATED MODELS (pp. 72–79)
// =========================================================================
const CW_HL_LEGEND = (items) => `
  <div class="wm-legend">
    ${items.map(([cls, lbl]) => `<span class="wm-leg-item"><i class="wm-swatch ${cls}"></i>${lbl}</span>`).join('')}
  </div>`;

async function renderColdWarExamPages({ esc, runningChrome, P, CFG, L, PAPER_PRESET, edgeStripHtml, makeLessonQrHtml }) {
  const pages = [];
  const pQuick = L.examQuickMapPg; // 72 (V)
  const pMock = L.examPracticePg;  // 73 (R)
  const pQ1 = pMock + 1;           // 74 (V)
  const pQ2 = pQ1 + 1;             // 75 (R)
  const pQ3a = pQ2 + 1;            // 76 (V)
  const pQ3b = pQ3a + 1;           // 77 (R)
  const pQ3c = pQ3b + 1;           // 78 (V)
  const pClinic = pQ3c + 1;        // 79 (R)

  // -----------------------------------------------------------------------
  // p. 72 (V): Paper 2P Exam Quick-Map, Formulas & Top Traps
  // -----------------------------------------------------------------------
  const eqm = CFG.examQuickMap;
  const startersByIdx = [
    [
      ['Opening', '“One consequence of [event] was that…”'],
      ['Fact', '“For example, in [month/year], [leader / treaty]…”'],
      ['Impact', '“This meant that [superpower] now faced…”'],
      ['Finish', '“As a result, East–West relations shifted…”'],
    ],
    [
      ['Link 1→2', '“This triggered / directly led to… because…”'],
      ['Turn Pt', '“Tensions shifted when [leader] decided to…”'],
      ['Own Fact', '“Furthermore, a third crucial step was…”'],
      ['End Link', '“By [year], this chain had brought about…”'],
    ],
    [
      ['Answer', '“[X] was pivotal for [Y] because it changed…”'],
      ['Shift', '“Before [X], … Afterwards, [concrete shift]…”'],
      ['Nuance', '“At the same time, it also mattered because…”'],
      ['Target', '“Overall, this reshaped [Y] because…”'],
    ],
  ];
  const c72 = runningChrome(pQuick, `<b>${esc(PAPER_PRESET.label)} Exam Quick-Map</b>`, 'For Edexcel 1HI0/P4 (2026+)', P.kt[2].main);
  const q72 = await makeLessonQrHtml('', { label: 'EXAM HUB', idSuffix: `p${pQuick}-hub` });
  const qCardsHtml = eqm.questions.map((q, i) => {
    const k = P.kt[i + 1];
    const st = startersByIdx[i] || [];
    return `
    <div class="eqm-card" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
      <div class="eqm-top"><h3>${esc(q.code)}</h3><span>${esc(q.marks)} &middot; ${esc(q.mins)}</span></div>
      <div class="eqm-stem">&ldquo;${esc(q.stem)}&rdquo;</div>
      <div class="eqm-grid">
        <div><b>Top-Band Structure:</b> ${esc(q.formula)}</div>
        <div><b style="color:#991B1B;">Avoid This Trap:</b> ${esc(q.avoid)}</div>
      </div>
      <div class="eqm-starters">
        ${st.map(([lbl, txt]) => `<div><b>${esc(lbl)}:</b> ${esc(txt)}</div>`).join('')}
      </div>
    </div>`;
  }).join('');

  pages.push(`
  <section class="page ${c72.sideCls} cf-page" data-page="${pQuick}" data-kind="exam-quick-map" style="--c:${P.kt[2].main};">
    <header class="vh" style="--c:${P.kt[2].main};">
      <div class="vh-main">
        <div class="vh-kt">Paper 2P Exam Masterclass &middot; 2026+ Specification &middot; For Edexcel 1HI0/P4</div>
        <h1>Paper 2P Quick-Map, Formulas &amp; Top Traps</h1>
        <div class="vh-q">${esc(eqm.duration)} &middot; ${esc(eqm.totalMarks)}</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill"><b>P2P</b><span>55 MINS</span></div>
        ${q72}
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml(P.kt[2].main)}
      <div class="c-inner eqm-inner">
        ${qCardsHtml}

        <div class="cw-time-bar">
          <div style="width:7%;background:#475569;">Plan 3m</div>
          <div style="width:22%;background:${P.kt[1].main};">Q1(a)+(b) &middot; 12 min</div>
          <div style="width:27%;background:${P.kt[2].main};">Q2 Narrative &middot; 15 min</div>
          <div style="width:37%;background:${P.kt[3].main};">Q3 (Pick 2 &times; 8m) &middot; 22 min</div>
          <div style="width:7%;background:#B45309;">Check 3m</div>
        </div>

        <div>
          <div class="p2-sec-lbl" style="border-bottom-color:var(--gold);color:#92400E;"><span>Top 6 Reasons Answers Drop Below Level 3</span><small>Check before writing any timed answer</small></div>
          <div class="caps-grid">
            ${eqm.markCaps.map(([h, d]) => `<div class="cap-item"><b>${esc(h)}</b>${esc(d)}</div>`).join('')}
          </div>
        </div>

        <div class="wng-ex-note" style="padding:10px 14px;font-size:9.6px;">
          <b>Next 7 Pages (pp. ${pMock}–${pClinic}):</b> Attempt our full <b>Paper 2P Mock Exam Paper</b> in your <b>own exercise book</b> (p.&nbsp;${pMock}), study all <b>5 full colour-annotated Grade 8–9 model answers</b> (pp.&nbsp;${pQ1}–${pQ3c}), then finish with the <b>Examiner Upgrade Clinic</b> (p.&nbsp;${pClinic}).
        </div>
        ${c72.ftr}
      </div>
    </div>
  </section>`);

  // -----------------------------------------------------------------------
  // p. 73 (R): Full Paper 2P Mock Exam Paper (55 mins · 32 marks)
  // -----------------------------------------------------------------------
  const c73 = runningChrome(pMock, '<b>Paper 2P Mock Exam Paper</b>', '1HI0/P4 · Exercise Book', P.kt[1].main);
  pages.push(`
  <section class="page ${c73.sideCls} cf-page" data-page="${pMock}" data-kind="exam-stimulus" style="--c:${P.kt[1].main};">
    <header class="vh" style="--c:${P.kt[1].main};">
      <div class="vh-main">
        <div class="vh-kt">Full Paper 2P Mock Exam &middot; 55 Minutes &middot; 32 Marks &middot; Zero Sources &middot; Zero SPaG</div>
        <h1>Mock Exam Paper: Paper 2P</h1>
        <div class="vh-q">Attempt Q1(a), Q1(b), Q2, and TWO options from Q3 in your own exercise book &mdash; full models on pp. ${pQ1}–${pQ3c}.</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill" style="min-width:78px;"><b style="font-size:11.5px;letter-spacing:0.04em;">PAPER 2P</b><span>32 MARKS</span></div>
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml(P.kt[1].main)}
      <div class="c-inner wng-ex-inner cw-mock-inner">
        <div class="wng-q2-rule">ANSWER QUESTION 1(a), QUESTION 1(b), QUESTION 2, AND TWO OF THE THREE OPTIONS IN QUESTION 3 &middot; 55 MINS</div>

        <div class="wng-stem-box" style="--c:${P.kt[1].main};">
          <div class="wng-stem-top"><span class="wng-qpill" style="background:${P.kt[1].main};">Q1(a)</span><span class="wng-qmeta">4 marks &middot; ~6 mins &middot; Worked Model on p. ${pQ1}</span></div>
          <p class="wng-stem-txt">Explain one consequence of <b>the development of the atomic bomb (1945)</b>.</p>

          <div class="wm-divider" style="margin:11px 0;"></div>

          <div class="wng-stem-top"><span class="wng-qpill" style="background:${P.kt[1].main};">Q1(b)</span><span class="wng-qmeta">4 marks &middot; ~6 mins &middot; Worked Model on p. ${pQ1}</span></div>
          <p class="wng-stem-txt">Explain one consequence of <b>the Olympic boycotts (1980 and 1984)</b>.</p>
          <p class="wng-stem-sub">Write two short, focused paragraphs in your exercise book &mdash; state one clear outcome AFTER each event plus exact facts.</p>
        </div>

        <div class="wng-stem-box" style="--c:${P.kt[2].main};">
          <div class="wng-stem-top"><span class="wng-qpill" style="background:${P.kt[2].main};">Q2</span><span class="wng-qmeta">8 marks &middot; ~15 mins &middot; Worked Model on p. ${pQ2}</span></div>
          <p class="wng-stem-txt">Write a narrative account analysing <b>the key events of d&eacute;tente in the 1970s</b>.</p>
          <div class="wng-bul-box" style="margin-top:8px;">
            <span>You may use the following in your answer:</span>
            <ul>
              <li>SALT 1 (1972)</li>
              <li>the Helsinki Accords (1975)</li>
            </ul>
            <small>You <b>must</b> also use information of your own. Link 3+ chronological stages with clear cause-and-effect glue.</small>
          </div>
        </div>

        <div class="wng-stem-box wng-q2-wrap" style="--c:${P.kt[3].main};gap:9px;">
          <div class="wng-q2-rule" style="background:${P.kt[3].main};color:#FFFFFF;">QUESTION 3 &mdash; ANSWER <b>TWO</b> OF THE FOLLOWING THREE OPTIONS (NEVER ALL THREE!) &middot; 8 + 8 = 16 MARKS &middot; ~22 MINS</div>
          <div class="wng-q3-list" style="gap:8px;">
            <div class="wng-q3-row" style="border-left-color:${P.kt[1].main};"><b>Opt 1</b><div><span>Explain the importance of <b>the Truman Doctrine (1947)</b> for the development of the Cold War.</span><small>Focus on containment, Marshall Aid, and Stalin&rsquo;s bloc response via Cominform &amp; Comecon.</small></div><em style="color:${P.kt[1].main};">8 marks &middot; ~11 min<br>Model p. ${pQ3a}</em></div>
            <div class="wng-q3-row" style="border-left-color:${P.kt[2].main};"><b>Opt 2</b><div><span>Explain the importance of <b>Kennedy&rsquo;s visit to West Berlin (1963)</b> for relations between East and West.</span><small>Weigh Western propaganda gains and reassurance against pragmatic acceptance of a divided city.</small></div><em style="color:${P.kt[2].main};">8 marks &middot; ~11 min<br>Model p. ${pQ3b}</em></div>
            <div class="wng-q3-row" style="border-left-color:${P.kt[3].main};"><b>Opt 3</b><div><span>Explain the importance of <b>the Carter Doctrine (1980)</b> for superpower relations.</span><small>Explain how it ended 1970s d&eacute;tente and paved the way directly into the Second Cold War.</small></div><em style="color:${P.kt[3].main};">8 marks &middot; ~11 min<br>Model p. ${pQ3c}</em></div>
          </div>
        </div>

        <div class="wng-plan-strip">
          <div class="cw-ps-hd">55-MINUTE EXERCISE-BOOK TIMING &amp; PRE-MARK CHECKLIST</div>
          <div class="cw-ps-grid">
            <div><b>1 &middot; Set Timer (55 min)</b><span>Close Part 1 &amp; attempt all four answers in silence on lined paper.</span></div>
            <div><b>2 &middot; Q1(a)+(b) (12 min)</b><span>Give one outcome AFTER each event + dated facts + causal link.</span></div>
            <div><b>3 &middot; Q2 Narrative (15 min)</b><span>Link 3+ chronological stages using both bullets + own knowledge.</span></div>
            <div><b>4 &middot; Q3 Pick Two (22 min)</b><span>Answer <b>two options only</b>; end every paragraph tied to Target Y.</span></div>
          </div>
        </div>

        <div class="wng-ex-note" style="padding:12px 16px;font-size:9.8px;">
          <b>Model Answers &amp; Free Online Bonus:</b> Study all 5 full colour-annotated models on <b>pp.&nbsp;${pQ1}–${pQ3c}</b> and the Upgrade Clinic on <b>p.&nbsp;${pClinic}</b>. ${esc(CFG.companionMockNote)}
        </div>
        ${c73.ftr}
      </div>
    </div>
  </section>`);

  // -----------------------------------------------------------------------
  // p. 74 (V): Colour-Annotated Grade 8–9 Models (1 of 5) — Q1(a) & Q1(b) [4 + 4m]
  // -----------------------------------------------------------------------
  const c74 = runningChrome(pQ1, '<b>Colour-Annotated Models (1 of 5)</b>', 'Q1(a) & Q1(b) · 4 + 4 Marks', P.kt[1].main);
  pages.push(`
  <section class="page ${c74.sideCls} cf-page" data-page="${pQ1}" data-kind="exam-model" style="--c:${P.kt[1].main};">
    <header class="vh" style="--c:${P.kt[1].main};">
      <div class="vh-main">
        <div class="vh-kt">Paper 2P Grade 8–9 Worked Models (1 of 5) &middot; Question 1(a) &amp; Question 1(b) [4 + 4 marks]</div>
        <h1>Models: Q1(a) Atomic Bomb 1945 &amp; Q1(b) Boycotts 1980/84</h1>
        <div class="vh-q">Consequence questions award marks strictly for outcomes AFTER the event &mdash; keep each answer concise and razor-sharp.</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill"><b>4+4</b><span>~12 MINS</span></div>
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml(P.kt[1].main)}
      <div class="c-inner wng-mod-inner">
        ${CW_HL_LEGEND([['b', 'Clear Consequence AFTER'], ['y', 'Dated Supporting Facts'], ['g', 'Explicit Causal Link']])}

        <div class="wm-layout" style="flex:0 0 auto;">
          <div class="wm-prose">
            <div class="wm-sec-tag" style="color:${P.kt[1].main};">Q1(a) &nbsp;&middot;&nbsp; DEVELOPMENT OF THE ATOMIC BOMB, 1945 &nbsp;&middot;&nbsp; 4 / 4 MARKS</div>
            <p><mark class="hl-b">One consequence of the development of the atomic bomb in 1945 was that it shattered wartime trust and triggered a nuclear arms race.</mark> <mark class="hl-y">After the Trinity test in July 1945 and the bombings of Hiroshima and Nagasaki in August, Stalin saw Washington&rsquo;s atomic monopoly as direct intimidation and ordered Soviet scientists to build their own bomb.</mark> <mark class="hl-g">This meant that superpower rivalry turned nuclear, leading directly to the Soviet RDS-1 test in August 1949 and the 1950s hydrogen bomb race.</mark></p>

            <div class="wm-divider"></div>

            <div class="wm-sec-tag" style="color:${P.kt[2].main};">Q1(b) &nbsp;&middot;&nbsp; OLYMPIC BOYCOTTS, 1980 AND 1984 &nbsp;&middot;&nbsp; 4 / 4 MARKS</div>
            <p><mark class="hl-b">One consequence of the Olympic boycotts of 1980 and 1984 was that they deepened superpower hostility and ended remaining 1970s d&eacute;tente goodwill.</mark> <mark class="hl-y">Over sixty nations joined President Jimmy Carter in skipping the Moscow Games after the Soviet invasion of Afghanistan, prompting Moscow and fourteen Eastern Bloc allies to boycott the 1984 Los Angeles Games.</mark> <mark class="hl-g">As a result, international sport became a visible Cold War propaganda clash, hardening mutual suspicion across the Second Cold War.</mark></p>
          </div>

          <aside class="wm-rail">
            <div class="wm-call" style="--cc:${P.kt[1].main};--cw:${P.kt[1].wash};">
              <b>Strictly AFTER the Event</b>
              <p>Both blue openings jump straight into what changed <i>next</i> — nuclear competition after Aug 1945, and frozen relations after 1980–84.</p>
            </div>
            <div class="wm-call" style="--cc:#B45309;--cw:#FFFBEB;">
              <b>Crisp Dated AO1</b>
              <p><i>Trinity July 1945</i>, <i>RDS-1 August 1949</i>, <i>over sixty nations</i>, and <i>fourteen Eastern Bloc allies</i> hit Level 2 with zero waffle.</p>
            </div>
            <div class="wm-call" style="--cc:#166534;--cw:#F0FDF4;">
              <b>Causal Glue Seals 4/4</b>
              <p>Closing with <i>&ldquo;This meant that&hellip;&rdquo;</i> and <i>&ldquo;As a result&hellip;&rdquo;</i> proves clear AO2 explanation across ~80 words per answer.</p>
            </div>
          </aside>
        </div>

        <div class="cw-contrast-box">
          <div class="cw-cb-hd">CAUSE VS CONSEQUENCE &mdash; AVOID THE ZERO-MARK TRAP ON QUESTION 1</div>
          <table class="cw-ex-tbl">
            <thead><tr><th style="width:15%;">Score</th><th style="width:42%;">What Weak Answers Write (Cause / Retell Trap)</th><th>Why Our Models Score 4 / 4 Each</th></tr></thead>
            <tbody>
              <tr><td><b style="color:#991B1B;">0–1 / 4</b></td><td>&ldquo;America built the atomic bomb to defeat Japan quickly without a costly ground invasion.&rdquo; <i>(Explains a CAUSE before Aug 1945.)</i></td><td>Starts strictly AFTER 1945, linking the US monopoly to Soviet mistrust, the 1949 RDS-1 test, and the nuclear arms race.</td></tr>
              <tr><td><b style="color:#991B1B;">1–2 / 4</b></td><td>&ldquo;The Soviet Union invaded Afghanistan in December 1979, so America refused to go to Moscow.&rdquo; <i>(Retells the trigger instead of impact.)</i></td><td>Connects the twin boycotts directly to superpower retaliation, propaganda rivalry, and the deepening Second Cold War.</td></tr>
            </tbody>
          </table>
        </div>

        <div class="wng-ex-note wng-ex-note-lt" style="background:${P.kt[1].wash};border-left-color:${P.kt[1].main};color:#14233C;">
          <b style="color:${P.kt[1].main};">Timed Exam Check:</b> Real 4/4 answers are tight (~75–85 words each; zero parentheses). Spend <b>12 minutes total</b> on Q1(a)+(b) to protect full writing time for Q2 and Q3.
        </div>
        ${c74.ftr}
      </div>
    </div>
  </section>`);

  // -----------------------------------------------------------------------
  // p. 75 (R): Colour-Annotated Grade 8–9 Model (2 of 5) — Q2 Narrative [8m]
  // -----------------------------------------------------------------------
  const c75 = runningChrome(pQ2, '<b>Colour-Annotated Model (2 of 5)</b>', 'Q2 Narrative · 8 Marks', P.kt[3].main);
  pages.push(`
  <section class="page ${c75.sideCls} cf-page" data-page="${pQ2}" data-kind="exam-model" style="--c:${P.kt[3].main};">
    <header class="vh" style="--c:${P.kt[3].main};">
      <div class="vh-main">
        <div class="vh-kt">Paper 2P Grade 8–9 Worked Model (2 of 5) &middot; Question 2 Analytical Narrative [8 marks]</div>
        <h1>Model Answer: Q2 D&eacute;tente in the 1970s</h1>
        <div class="vh-q">&ldquo;Write a narrative account analysing the key events of d&eacute;tente in the 1970s.&rdquo;</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill"><b>8/8</b><span>~15 MINS</span></div>
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml(P.kt[3].main)}
      <div class="c-inner wng-mod-inner">
        ${CW_HL_LEGEND([['b', 'Chronological Stage'], ['y', 'Bullet & Dated Facts'], ['p', '3rd+ Aspect (Own Knowledge)'], ['g', 'Causal Narrative Glue']])}

        <div class="wm-layout">
          <div class="wm-prose wm-prose-12">
            <p><mark class="hl-b">D&eacute;tente began in the early 1970s because both superpowers faced soaring defence bills and shared the shock of Mutually Assured Destruction after the Cuban Missile Crisis.</mark> <mark class="hl-p">To put pressure on Moscow, President Richard Nixon visited Mao Zedong in Beijing in February 1972, exploiting the Sino–Soviet split so Leonid Brezhnev feared diplomatic isolation.</mark> <mark class="hl-g">This triangular diplomacy directly accelerated talks and produced</mark> <mark class="hl-y">the SALT 1 agreement and Anti-Ballistic Missile Treaty in Moscow in May 1972, freezing intercontinental missile launchers for five years and limiting defensive missile sites to two each.</mark></p>

            <p><mark class="hl-g">Although SALT 1 left multiple warhead missiles unchecked, this breakthrough built political trust for wider cooperation across Europe.</mark> <mark class="hl-p">Public warmth peaked with the joint Apollo–Soyuz orbital handshake in July 1975,</mark> <mark class="hl-g">which paved the way for</mark> <mark class="hl-b">thirty-five nations to sign</mark> <mark class="hl-y">the Helsinki Accords in August 1975 across three baskets covering security, economic trade, and human rights.</mark> <mark class="hl-g">While Basket One gave Brezhnev formal Western acceptance of Eastern European borders, Basket Three unintentionally weakened Soviet authority by inspiring monitoring groups such as Charter 77 in Prague.</mark></p>

            <p><mark class="hl-g">By the late 1970s, however, superpower trust began to fray as</mark> <mark class="hl-p">Moscow deployed mobile SS-20 missiles across Europe and President Jimmy Carter criticised Soviet human-rights abuses.</mark> <mark class="hl-g">Despite signing</mark> <mark class="hl-b">the SALT 2 treaty in Vienna in June 1979 to cap nuclear launchers at 2,400,</mark> <mark class="hl-g">d&eacute;tente collapsed completely when</mark> <mark class="hl-p">Soviet forces invaded Afghanistan in December 1979, causing Carter to pull SALT 2 from Senate ratification and launching the Second Cold War.</mark></p>
          </div>

          <aside class="wm-rail">
            <div class="wm-call" style="--cc:${P.kt[3].main};--cw:${P.kt[3].wash};">
              <b>Clear Beginning &rarr; End</b>
              <p>Flows smoothly from early 1970s pressures &rarr; May 1972 SALT 1 &rarr; Aug 1975 Helsinki &rarr; Dec 1979 Afghanistan collapse.</p>
            </div>
            <div class="wm-call" style="--cc:#6B21A8;--cw:#FAF5FF;">
              <b>3+ Aspects Past Level 2</b>
              <p>Using only the 2 bullets caps Q2 at Level 2. Adding Beijing 1972, Apollo–Soyuz, SALT 2, and Kabul unlocks <b>7–8/8</b>.</p>
            </div>
            <div class="wm-call" style="--cc:#166534;--cw:#F0FDF4;">
              <b>Explicit Causal Glue</b>
              <p><i>&ldquo;This triangular diplomacy directly accelerated&hellip;&rdquo;</i> and <i>&ldquo;which paved the way for&hellip;&rdquo;</i> turn events into analysis.</p>
            </div>
            <div class="wm-call" style="--cc:#B45309;--cw:#FFFBEB;">
              <b>Zero Loophole Blindness</b>
              <p>Notes SALT 1&rsquo;s multiple-warhead gap and Helsinki Basket Three&rsquo;s boomerang effect on Eastern Bloc dissent.</p>
            </div>
          </aside>
        </div>

        <div class="cw-chain-strip" style="--c:${P.kt[3].main};--w:${P.kt[3].wash};">
          <div><b>STAGE 1 &middot; 1970–72 THAW</b><span>Arms costs + Nixon in Beijing (Feb 72) &rarr; SALT 1 &amp; ABM Treaty (May 72)</span></div>
          <div class="cw-cs-arr">&rarr;</div>
          <div><b>STAGE 2 &middot; 1975 PEAK</b><span>Apollo–Soyuz link-up &rarr; 35 nations sign 3 Helsinki Baskets (Aug 75)</span></div>
          <div class="cw-cs-arr">&rarr;</div>
          <div><b>STAGE 3 &middot; 1979 COLLAPSE</b><span>SS-20s &amp; rights row &rarr; SALT 2 signed (Jun 79), then killed by Kabul (Dec 79)</span></div>
        </div>

        <div class="wng-ex-note wng-ex-note-lt" style="background:${P.kt[3].wash};border-left-color:${P.kt[3].main};color:#14233C;">
          <b style="color:${P.kt[3].main};">Style Check (240 words, zero parentheses):</b> Dates sit naturally inside running prose (<i>&ldquo;in May 1972&rdquo;</i>, never <i>&ldquo;(1972)&rdquo;</i>). Write strictly in past-tense third person &mdash; never as a diary.
        </div>
        ${c75.ftr}
      </div>
    </div>
  </section>`);

  // -----------------------------------------------------------------------
  // p. 76 (V): Colour-Annotated Grade 8–9 Model (3 of 5) — Q3 Opt 1 Truman Doctrine (1947) [8m]
  // -----------------------------------------------------------------------
  const c76 = runningChrome(pQ3a, '<b>Colour-Annotated Model (3 of 5)</b>', 'Q3 Option 1 · 8 Marks', P.kt[1].main);
  pages.push(`
  <section class="page ${c76.sideCls} cf-page" data-page="${pQ3a}" data-kind="exam-model" style="--c:${P.kt[1].main};">
    <header class="vh" style="--c:${P.kt[1].main};">
      <div class="vh-main">
        <div class="vh-kt">Paper 2P Grade 8–9 Worked Model (3 of 5) &middot; Question 3 Option 1 [8 marks]</div>
        <h1>Model Answer: Q3 Opt 1 &mdash; Truman Doctrine (1947)</h1>
        <div class="vh-q">&ldquo;Explain the importance of the Truman Doctrine (1947) for the development of the Cold War.&rdquo;</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill"><b>8/8</b><span>~11 MINS</span></div>
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml(P.kt[1].main)}
      <div class="c-inner wng-mod-inner">
        ${CW_HL_LEGEND([['b', 'Importance Claim (X → Y)'], ['y', 'Dated Own Knowledge'], ['g', 'Mini-Judgement Back to Y']])}

        <div class="wm-layout">
          <div class="wm-prose wm-prose-12">
            <p><mark class="hl-b">The Truman Doctrine of March 1947 was pivotal for the development of the Cold War because it ended American peacetime isolationism and made global containment official United States policy.</mark> Before 1947, Washington still relied on post-war diplomacy while Britain funded anti-Communist forces in the eastern Mediterranean. However, <mark class="hl-y">when exhausted Britain announced it could no longer support Greece and Turkey, President Harry Truman addressed Congress on 12 March 1947, pledging 400 million dollars in aid to help free peoples resist subjugation. Three months later, the Marshall Plan extended this ideological pledge with over 13 billion dollars to rebuild sixteen Western European economies.</mark> <mark class="hl-g">This transformed the Cold War because America committed permanent political and financial power to blocking Soviet influence across Europe, turning wartime suspicion into open ideological rivalry.</mark></p>

            <p><mark class="hl-b">Equally important for Cold War development, the Truman Doctrine convinced Stalin that the United States sought aggressive encirclement, driving Moscow to lock down Eastern Europe.</mark> <mark class="hl-y">Viewing American aid as dollar imperialism aimed at weakening Soviet security, Stalin barred satellite states from accepting Marshall funds and established Cominform in September 1947 to enforce strict political obedience across European Communist parties, followed by Comecon in January 1949 to bind Eastern Bloc trade.</mark> When Yugoslavia&rsquo;s Marshal Tito resisted Soviet orders, Moscow expelled him in 1948, showing no dissent would be tolerated. <mark class="hl-g">Overall, the Truman Doctrine was decisive because it replaced uneasy post-war negotiations with two rival political and economic blocs divided across Europe.</mark></p>
          </div>

          <aside class="wm-rail">
            <div class="wm-call" style="--cc:${P.kt[1].main};--cw:${P.kt[1].wash};">
              <b>Anchored to Target Y</b>
              <p>Every paragraph opens and closes answering <i>&ldquo;what difference did it make for the development of the Cold War?&rdquo;</i></p>
            </div>
            <div class="wm-call" style="--cc:#B45309;--cw:#FFFBEB;">
              <b>Precision Evidence</b>
              <p><i>12 March 1947</i>, <i>$400m Greece &amp; Turkey</i>, <i>$13bn+ Marshall Plan</i>, <i>Cominform Sep 1947</i>, <i>Tito 1948</i>, and <i>Comecon 1949</i>.</p>
            </div>
            <div class="wm-call" style="--cc:#166534;--cw:#F0FDF4;">
              <b>US Action + Soviet Reaction</b>
              <p>Paragraph 1 explains America&rsquo;s shift to containment; Paragraph 2 explains Stalin&rsquo;s retaliatory Eastern Bloc lock-down.</p>
            </div>
            <div class="wm-call" style="--cc:#6B21A8;--cw:#FAF5FF;">
              <b>Clear Distinction Kept</b>
              <p>Separates Truman&rsquo;s March 1947 political pledge from Marshall&rsquo;s June 1947 economic aid without blending them.</p>
            </div>
          </aside>
        </div>

        <div class="cw-chain-strip" style="--c:${P.kt[1].main};--w:${P.kt[1].wash};">
          <div><b>BEFORE MARCH 1947</b><span>Wartime mistrust grew, yet USA stayed cautious while Britain backed Greece</span></div>
          <div class="cw-cs-arr">&rarr;</div>
          <div><b>CONTAINMENT PLEDGE</b><span>$400m Greece &amp; Turkey speech + $13bn+ Marshall Plan recovery drive</span></div>
          <div class="cw-cs-arr">&rarr;</div>
          <div><b>COLD WAR SHIFT (Y)</b><span>Stalin answered with Cominform (47) &amp; Comecon (49), splitting Europe</span></div>
        </div>

        <div class="wng-ex-note wng-ex-note-lt" style="background:${P.kt[1].wash};border-left-color:${P.kt[1].main};color:#14233C;">
          <b style="color:${P.kt[1].main};">Exam-Room Reminder (237 words, zero parentheses):</b> Pick <b>ONLY TWO</b> of the three Q3 options (~11 mins each). All three options are modelled across <b>pp.&nbsp;${pQ3a}–${pQ3c}</b>.
        </div>
        ${c76.ftr}
      </div>
    </div>
  </section>`);

  // -----------------------------------------------------------------------
  // p. 77 (R): Colour-Annotated Grade 8–9 Model (4 of 5) — Q3 Opt 2 Kennedy in West Berlin (1963) [8m]
  // -----------------------------------------------------------------------
  const c77 = runningChrome(pQ3b, '<b>Colour-Annotated Model (4 of 5)</b>', 'Q3 Option 2 · 8 Marks', P.kt[2].main);
  pages.push(`
  <section class="page ${c77.sideCls} cf-page" data-page="${pQ3b}" data-kind="exam-model" style="--c:${P.kt[2].main};">
    <header class="vh" style="--c:${P.kt[2].main};">
      <div class="vh-main">
        <div class="vh-kt">Paper 2P Grade 8–9 Worked Model (4 of 5) &middot; Question 3 Option 2 [8 marks]</div>
        <h1>Model Answer: Q3 Opt 2 &mdash; Kennedy in West Berlin (1963)</h1>
        <div class="vh-q">&ldquo;Explain the importance of Kennedy&rsquo;s visit to West Berlin (1963) for relations between East and West.&rdquo;</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill"><b>8/8</b><span>~11 MINS</span></div>
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml(P.kt[2].main)}
      <div class="c-inner wng-mod-inner">
        ${CW_HL_LEGEND([['b', 'Importance Claim (X → Y)'], ['y', 'Dated Own Knowledge'], ['g', 'Mini-Judgement Back to Y']])}

        <div class="wm-layout">
          <div class="wm-prose wm-prose-12">
            <p><mark class="hl-b">President John F. Kennedy&rsquo;s visit to West Berlin in June 1963 was highly important for East–West relations because it turned the Berlin Wall into a lasting Western propaganda victory while reassuring nervous European allies.</mark> After East Germany erected the concrete barrier in August 1961 without American military intervention, many West Berliners feared Washington might eventually abandon the isolated city. However, <mark class="hl-y">on 26 June 1963, crowds of 120,000 cheered outside West Berlin&rsquo;s city hall as Kennedy declared Ich bin ein Berliner, telling the world that democracy had never needed to build a wall to keep its own people inside.</mark> <mark class="hl-g">This reshaped East–West relations by exposing the human and economic weakness of Communist rule worldwide while cementing West Berlin&rsquo;s loyalty to NATO.</mark></p>

            <p><mark class="hl-b">At the same time, Kennedy&rsquo;s visit signalled a quieter shift towards pragmatic stability rather than direct confrontation over Berlin.</mark> Although <mark class="hl-y">his words irritated Nikita Khrushchev, Kennedy carefully stood behind Western lines and offered zero pledge to tear down the Wall by force, reflecting his private view that a wall was better than nuclear war. Coming just days after the superpowers agreed the direct Moscow–Washington hotline in June 1963 and weeks before the August 1963 Limited Test Ban Treaty,</mark> his speech confirmed that both capitals accepted Berlin&rsquo;s physical division as a fixed boundary. <mark class="hl-g">Overall, Kennedy&rsquo;s 1963 visit mattered because it won a clear moral triumph for the West while helping remove Berlin as an immediate flashpoint for war.</mark></p>
          </div>

          <aside class="wm-rail">
            <div class="wm-call" style="--cc:${P.kt[2].main};--cw:${P.kt[2].wash};">
              <b>Weighs Both Shifts</b>
              <p>Balances <i>propaganda triumph &amp; ally reassurance</i> (Paragraph 1) against <i>pragmatic stability</i> (Paragraph 2).</p>
            </div>
            <div class="wm-call" style="--cc:#B45309;--cw:#FFFBEB;">
              <b>Sharp 1963 Detail</b>
              <p><i>26 June 1963</i>, <i>crowd of 120,000</i>, <i>Ich bin ein Berliner</i>, <i>June 1963 hotline</i>, and <i>August 1963 Test Ban</i>.</p>
            </div>
            <div class="wm-call" style="--cc:#166534;--cw:#F0FDF4;">
              <b>Links Both Superpowers</b>
              <p>Shows how Khrushchev&rsquo;s irritation sat alongside mutual acceptance of Berlin&rsquo;s boundary without nuclear clash.</p>
            </div>
            <div class="wm-call" style="--cc:#6B21A8;--cw:#FAF5FF;">
              <b>No 1961 Retell Drift</b>
              <p>Uses August 1961 strictly as brief context rather than turning a 1963 question into a story about building the Wall.</p>
            </div>
          </aside>
        </div>

        <div class="cw-chain-strip" style="--c:${P.kt[2].main};--w:${P.kt[2].wash};">
          <div><b>BEFORE JUNE 1963</b><span>Wall stood since Aug 1961; West Berliners feared US might walk away</span></div>
          <div class="cw-cs-arr">&rarr;</div>
          <div><b>26 JUNE 1963 VISIT</b><span>120,000 cheered &ldquo;Ich bin ein Berliner&rdquo;; democracy contrasted with Wall</span></div>
          <div class="cw-cs-arr">&rarr;</div>
          <div><b>EAST–WEST SHIFT (Y)</b><span>Western moral victory + tacit acceptance of boundary eased war risk</span></div>
        </div>

        <div class="wng-ex-note wng-ex-note-lt" style="background:${P.kt[2].wash};border-left-color:${P.kt[2].main};color:#14233C;">
          <b style="color:${P.kt[2].main};">Technique Tip (237 words, zero parentheses):</b> Pairing a &ldquo;moral triumph&rdquo; first paragraph with a &ldquo;pragmatic stability&rdquo; second paragraph builds top-band Level 3 nuance with zero wasted conclusion.
        </div>
        ${c77.ftr}
      </div>
    </div>
  </section>`);

  // -----------------------------------------------------------------------
  // p. 78 (V): Colour-Annotated Grade 8–9 Model (5 of 5) — Q3 Opt 3 Carter Doctrine (1980) [8m]
  // -----------------------------------------------------------------------
  const c78 = runningChrome(pQ3c, '<b>Colour-Annotated Model (5 of 5)</b>', 'Q3 Option 3 · 8 Marks', P.kt[3].main);
  pages.push(`
  <section class="page ${c78.sideCls} cf-page" data-page="${pQ3c}" data-kind="exam-model" style="--c:${P.kt[3].main};">
    <header class="vh" style="--c:${P.kt[3].main};">
      <div class="vh-main">
        <div class="vh-kt">Paper 2P Grade 8–9 Worked Model (5 of 5) &middot; Question 3 Option 3 [8 marks]</div>
        <h1>Model Answer: Q3 Opt 3 &mdash; Carter Doctrine (1980)</h1>
        <div class="vh-q">&ldquo;Explain the importance of the Carter Doctrine (1980) for superpower relations.&rdquo;</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill"><b>8/8</b><span>~11 MINS</span></div>
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml(P.kt[3].main)}
      <div class="c-inner wng-mod-inner">
        ${CW_HL_LEGEND([['b', 'Importance Claim (X → Y)'], ['y', 'Dated Own Knowledge'], ['g', 'Mini-Judgement Back to Y']])}

        <div class="wm-layout">
          <div class="wm-prose wm-prose-12">
            <p><mark class="hl-b">The Carter Doctrine of January 1980 was crucial for superpower relations because it formally ended 1970s d&eacute;tente and returned Washington to open military confrontation with Moscow.</mark> After the Soviet 40th Army stormed Kabul in December 1979 to remove Hafizullah Amin and install Babrak Karmal, President Jimmy Carter feared Moscow aimed to reach warm-water ports and threaten Western oil routes. <mark class="hl-y">In his State of the Union address on 23 January 1980, Carter declared that any outside assault on the Persian Gulf would be repelled by military force, while imposing grain and technology embargoes, withdrawing SALT 2 from Senate ratification, and expanding CIA Operation Cyclone funding for Afghan Mujahideen fighters.</mark> <mark class="hl-g">This transformed superpower relations overnight by replacing arms-control cooperation with direct economic sanctions and covert proxy resistance.</mark></p>

            <p><mark class="hl-b">Equally significant, the Carter Doctrine set the hardline foundation for the Second Cold War well before Ronald Reagan entered the White House.</mark> <mark class="hl-y">By raising United States defence budgets, forming a Rapid Deployment Force for the Gulf, and leading over sixty nations to boycott the 1980 Moscow Olympics, Carter convinced Kremlin leaders that compromise with America had collapsed.</mark> Moscow responded with bitter propaganda, deepened its military commitment in Afghanistan at a cost of eight billion dollars each year, and boycotted the 1984 Los Angeles Games in return. <mark class="hl-g">Overall, the Carter Doctrine mattered profoundly for superpower relations because it shattered a decade of diplomatic thaw and paved the way directly for Reagan&rsquo;s 1981–84 arms escalation.</mark></p>
          </div>

          <aside class="wm-rail">
            <div class="wm-call" style="--cc:${P.kt[3].main};--cw:${P.kt[3].wash};">
              <b>Immediate + Longer Impact</b>
              <p>Paragraph 1 explains the death of d&eacute;tente in 1980; Paragraph 2 explains how Carter paved the way for Reagan&rsquo;s build-up.</p>
            </div>
            <div class="wm-call" style="--cc:#B45309;--cw:#FFFBEB;">
              <b>Concrete 1979–84 Facts</b>
              <p><i>23 Jan 1980</i>, <i>Persian Gulf oil</i>, <i>SALT 2 pulled</i>, <i>Operation Cyclone</i>, <i>Rapid Deployment Force</i>, and <i>$8bn/year</i>.</p>
            </div>
            <div class="wm-call" style="--cc:#166534;--cw:#F0FDF4;">
              <b>Avoids Reagan Trap</b>
              <p>Correctly credits Carter&rsquo;s 1980 policy pivot with ending d&eacute;tente first rather than attributing everything to Reagan.</p>
            </div>
            <div class="wm-call" style="--cc:#6B21A8;--cw:#FAF5FF;">
              <b>Tight 1941–91 Focus</b>
              <p>Links Kabul directly to superpower arms, sanctions, and proxy rivalry without drifting outside the Edexcel spec.</p>
            </div>
          </aside>
        </div>

        <div class="cw-chain-strip" style="--c:${P.kt[3].main};--w:${P.kt[3].wash};">
          <div><b>DEC 1979 TRIGGER</b><span>Soviet 40th Army entered Kabul; Carter feared Persian Gulf oil threat</span></div>
          <div class="cw-cs-arr">&rarr;</div>
          <div><b>23 JAN 1980 DOCTRINE</b><span>Force pledge, grain/tech ban, SALT 2 pulled &amp; Mujahideen arms</span></div>
          <div class="cw-cs-arr">&rarr;</div>
          <div><b>RELATIONS SHIFT (Y)</b><span>Ended d&eacute;tente, sparked Olympic boycotts &amp; launched Second Cold War</span></div>
        </div>

        <div class="wng-ex-note wng-ex-note-lt" style="background:${P.kt[3].wash};border-left-color:${P.kt[3].main};color:#14233C;">
          <b style="color:${P.kt[3].main};">Opposite (p.&nbsp;${pClinic}):</b> Compare weak Level 1/2 paragraphs side by side with Grade 8–9 rewrites in our <b>Examiner Upgrade Clinic</b> (238 words above, zero parentheses).
        </div>
        ${c78.ftr}
      </div>
    </div>
  </section>`);

  // -----------------------------------------------------------------------
  // p. 79 (R): Grade 5 -> Grade 9 Examiner Upgrade Clinic (Paper 2P)
  // -----------------------------------------------------------------------
  const c79 = runningChrome(pClinic, '<b>Examiner Upgrade Clinic</b>', 'Paper 2P · Grade 5 → Grade 9', P.navy);
  pages.push(`
  <section class="page ${c79.sideCls} cf-page" data-page="${pClinic}" data-kind="exam-model" style="--c:${P.navy};">
    <header class="vh" style="--c:${P.navy};">
      <div class="vh-main">
        <div class="vh-kt">Paper 2P Exam Masterclass &middot; Side-by-Side Examiner Upgrade Clinic</div>
        <h1>Grade 5 &rarr; Grade 9 Upgrade Clinic (Paper 2P)</h1>
        <div class="vh-q">Spot the exact wording shifts that lift a solid Level 2 paragraph into top-band Level 3 marks across Q1, Q2, and Q3.</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill"><b>G5&rarr;G9</b><span>CLINIC</span></div>
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml(P.navy)}
      <div class="c-inner wng-mod-inner" style="gap:11px;">
        ${CW_HL_LEGEND([['b', 'Target Command Word'], ['y', 'Precise Leader & Date'], ['g', 'Explicit Causal / Impact Link']])}

        <div class="cw-clinic-grid">
          <div class="cw-clinic-row" style="--c:${P.kt[1].main};--w:${P.kt[1].wash};">
            <div class="cw-cr-hd"><b>Q1 &middot; CONSEQUENCE [4 MARKS]</b><span>Development of the atomic bomb, 1945</span></div>
            <div class="cw-cr-cols">
              <div class="cw-cr-bad">
                <span class="cw-badge-bad">GRADE 4–5 &middot; 2 / 4 MARKS (RETELLS CAUSE)</span>
                <p>&ldquo;America developed the atomic bomb in 1945 to defeat Japan quickly without sending in soldiers. Truman told Stalin about a powerful new weapon during the Potsdam Conference.&rdquo;</p>
                <small><b>Why it stalls:</b> Retells wartime motives and Potsdam instead of explaining a specific outcome after 1945.</small>
              </div>
              <div class="cw-cr-good">
                <span class="cw-badge-good">GRADE 8–9 &middot; 4 / 4 MARKS (OUTCOME AFTER)</span>
                <p>&ldquo;<mark class="hl-b">One consequence of the atomic bomb in 1945</mark> was that it <mark class="hl-b">triggered a nuclear arms race between the superpowers.</mark> <mark class="hl-y">After Hiroshima and Nagasaki in August 1945, Stalin viewed Washington&rsquo;s atomic monopoly as direct intimidation,</mark> <mark class="hl-g">pushing Soviet scientists to test their own RDS-1 bomb in August 1949.</mark>&rdquo;</p>
              </div>
            </div>
          </div>

          <div class="cw-clinic-row" style="--c:${P.kt[2].main};--w:${P.kt[2].wash};">
            <div class="cw-cr-hd"><b>Q2 &middot; ANALYTICAL NARRATIVE [8 MARKS]</b><span>D&eacute;tente in the 1970s</span></div>
            <div class="cw-cr-cols">
              <div class="cw-cr-bad">
                <span class="cw-badge-bad">GRADE 5 &middot; 4–5 / 8 MARKS (UNLINKED LIST)</span>
                <p>&ldquo;First Nixon and Brezhnev signed SALT 1 in 1972. Next thirty-five countries signed the Helsinki Accords in 1975. Finally the Soviet Union invaded Afghanistan in 1979 and d&eacute;tente ended.&rdquo;</p>
                <small><b>Why it stalls:</b> Lists three dated events with zero causal links or developed own knowledge.</small>
              </div>
              <div class="cw-cr-good">
                <span class="cw-badge-good">GRADE 8–9 &middot; LEVEL 3 PARAGRAPH (LINKED CHAIN + 3RD ASPECT)</span>
                <p>&ldquo;<mark class="hl-y">After Nixon&rsquo;s February 1972 visit to Beijing</mark> <mark class="hl-g">pressured Moscow,</mark> both powers signed <mark class="hl-y">SALT 1 in May 1972</mark> to freeze missile launchers. <mark class="hl-g">Building on this thaw and</mark> <mark class="hl-y">the 1975 Apollo–Soyuz link-up,</mark> <mark class="hl-b">d&eacute;tente peaked</mark> as <mark class="hl-y">thirty-five nations signed the Helsinki Accords in August 1975,</mark> <mark class="hl-g">until Soviet forces invaded</mark> <mark class="hl-y">Afghanistan in December 1979</mark> <mark class="hl-g">and killed SALT 2.</mark>&rdquo;</p>
              </div>
            </div>
          </div>

          <div class="cw-clinic-row" style="--c:${P.kt[3].main};--w:${P.kt[3].wash};">
            <div class="cw-cr-hd"><b>Q3 &middot; IMPORTANCE OF X FOR Y [8 MARKS]</b><span>Truman Doctrine, 1947, for the Cold War</span></div>
            <div class="cw-cr-cols">
              <div class="cw-cr-bad">
                <span class="cw-badge-bad">GRADE 5 &middot; 4–5 / 8 MARKS (DESCRIBES X ONLY)</span>
                <p>&ldquo;In March 1947 President Truman gave a speech promising 400 million dollars to Greece and Turkey so they would not become communist. Soon afterwards the Marshall Plan began.&rdquo;</p>
                <small><b>Why it stalls:</b> Good facts on what the Truman Doctrine was, yet never explains how Cold War rivalry changed.</small>
              </div>
              <div class="cw-cr-good">
                <span class="cw-badge-good">GRADE 8–9 &middot; LEVEL 3 PARAGRAPH (TIES X DIRECTLY TO Y)</span>
                <p>&ldquo;Pledging <mark class="hl-y">400 million dollars in March 1947</mark> was <mark class="hl-b">crucial for the Cold War</mark> <mark class="hl-g">because it ended American isolationism and made global containment official policy.</mark> <mark class="hl-g">Because Stalin viewed this aid and the Marshall Plan as dollar imperialism,</mark> <mark class="hl-y">he created Cominform in September 1947 and Comecon in 1949,</mark> <mark class="hl-g">locking Europe into two hostile blocs.</mark>&rdquo;</p>
              </div>
            </div>
          </div>
        </div>

        <div class="cw-l3-check">
          <div class="cw-l3-hd">PAPER 2P LEVEL 3 SELF-CHECK &mdash; TICK BEFORE MARKING YOUR EXERCISE-BOOK ATTEMPT</div>
          <div class="cw-l3-grid">
            <span>&#9744; <b>Q1:</b> Starts strictly AFTER the event (zero causes)</span>
            <span>&#9744; <b>Q2:</b> Covers 3+ chronological aspects (2 bullets + own aspect)</span>
            <span>&#9744; <b>Q2:</b> Causal glue links every stage transition</span>
            <span>&#9744; <b>Q3:</b> Picked 2 of 3 options &mdash; every paragraph tied to Y</span>
            <span>&#9744; <b>Precision:</b> Named leaders &amp; dates; zero parentheses</span>
            <span>&#9744; <b>Scope:</b> Strictly 1941–91 &mdash; Europe, Cuba &amp; Afghanistan</span>
          </div>
        </div>

        <div class="wng-ex-note" style="padding:10px 14px;font-size:9.6px;">
          <b>Next Section &rarr; 4-Page Fillable Visual Timeline (pp.&nbsp;${L.orgStart}–${L.orgEnd}):</b> Rebuild all three Key Topics chronologically from memory using the Word Banks and the <b>55-Minute Paper 2P Exam Clock</b> on <b>p.&nbsp;${L.orgEnd}</b>.
        </div>
        ${c79.ftr}
      </div>
    </div>
  </section>`);

  return pages;
}

export const COLD_WAR_COLOUR_CONFIG = {
  unitId: 'gcse_cold_war',
  slug: 'gcse-cold-war-1941-1991',
  editionId: 'HS-CRB-CW-COLOUR-90P-V8',
  versionLabel: 'v8',
  designTheme: 'C',
  interiorBleed: true,
  fileBase: 'HistoryStep-Cold-War-Colour-Active-Recall-KDP',
  uploadSheetFile: 'KDP_UPLOAD_SHEET_COLD_WAR_COLOUR_90P_V8.md',
  pageCount: 90,
  examPageCount: 8,
  paperType: 'p2p',
  expectedQuizQs: 80,
  quizPageCount: 8,
  answerKeyPageCount: 2,
  uploadPrices: [
    [9.99, ' *(Recommended Launch — £2.82 net)*'],
    [10.99, ' *(Post-25 Reviews Peak — £3.42 net)*'],
    [11.99, ''],
  ],

  // Combined Title + ": " + Subtitle = 68 + 2 + 74 = 144 chars (strictly <= 148!)
  title: 'Edexcel GCSE History: The Cold War 1941–91 Revision Guide & Workbook',
  coverTitle: 'The Cold War',
  coverYears: '1941–1991',
  subtitle: 'Paper 2 (1HI0/P4): Colour Notes, Active Recall, Mock Exam & Grade 9 Models',
  seriesName: 'HistoryStep GCSE Visual Revision & Active Recall Series',
  boardPill: 'For Edexcel GCSE · Paper 2P (1HI0/P4)',
  boardEyebrow: 'Independent GCSE History Visual Revision & Active Recall Book · For Edexcel 1HI0/P4 (2026+)',
  coverStrap: 'VISUAL REVISION, ACTIVE RECALL & PAPER 2P MODELS',
  coverImage: 'scripts/assets/kdp/cover_gcse_cold_war_inf_1987.jpg',
  coverPhotoPos: 'top',
  frontCoverCaption: 'Gorbachev & Reagan — INF Treaty Signing, White House (1987)',
  coverBoardBar: 'For Edexcel GCSE (9–1) History',
  coverExamPill: 'Paper 2 · 1HI0/P4',
  coverTypeBadge: 'All-in-One Colour Guide · Recall · Models',
  coverSteps: [
    ['1. Revise', 'Colour Notes & 8 Full Maps'],
    ['2. Recall', '12 Write-In Recall Spreads'],
    ['3. Master', '80 Qs + 5 Colour Models'],
  ],
  coverFootBold: 'Revise · Recall · Master Paper 2P',
  coverFootSub: '90 Full-Colour Pages · Active Recall & Grade 8–9 Models · Paper 2 (1HI0/P4)',
  coverEras: [
    ['1941–1958', 'Origins & Berlin Blockade'],
    ['1958–1970', 'Wall, Cuba & Prague'],
    ['1970–1991', 'Détente to Collapse'],
  ],
  p1EraCards: [
    {
      ktNum: 1, dates: 'Key Topic 1 · 1941–1958', title: 'Origins of the Cold War',
      bullets: [
        'Tehran, Yalta & Potsdam summits',
        'Truman Doctrine & Marshall Plan',
        'Berlin Airlift, NATO & Warsaw Pact',
        'Hungarian Uprising (1956)',
      ],
    },
    {
      ktNum: 2, dates: 'Key Topic 2 · 1958–1970', title: 'Cold War Crises',
      bullets: [
        'Berlin Ultimatum & Wall (1961)',
        'Cuban Revolution & Bay of Pigs',
        'Cuban Missile Crisis (Oct 1962)',
        'Prague Spring & Brezhnev Doctrine',
      ],
    },
    {
      ktNum: 3, dates: 'Key Topic 3 · 1970–1991', title: 'End of the Cold War',
      bullets: [
        'Détente, SALT 1 & Helsinki Accords',
        'Afghanistan & Second Cold War',
        'Gorbachev, Reagan & INF Treaty',
        'Berlin Wall fall & USSR collapse',
      ],
    },
  ],
  p5Title: 'The Cold War Story Map (1941–1991)',
  p5Subtitle: 'Ride the three colour lines from the 1941 Grand Alliance to the fall of the USSR — tracing how each crisis sparked the next.',
  p5StoryRoute: {
    kicker: 'Big-Picture Story Route · 12 Stops From 1941 to 1991',
    legend: ['KT 1: Origins of Cold War (1941–58)', 'KT 2: Cold War Crises (1958–70)', 'KT 3: End of Cold War (1970–91)'],
    tracks: ['TRACK 1 · LEFT → RIGHT (pp. 7–15)', 'TRACK 2 · RIGHT → LEFT (pp. 16–23)', 'TRACK 3 · LEFT → RIGHT (pp. 24–31)'],
    startLabel: '1941',
    endTop: 'DEC 1991',
    endSub: 'EXAM STOP',
    interchange1: 'TENSION CARRIED OVER: Divided blocs & nuclear race ↓',
    interchange2: '↓ TENSION CARRIED OVER: Brezhnev Doctrine & arms limits',
    footnote: 'Follow the route from 1941 to 25 December 1991: every Paper 2P question tests how one turning point caused the next.',
    stops: [
      ['1941–45', 'Wartime Summits', ['Tehran, Yalta & Potsdam', '4 zones & US A-bomb']],
      ['1946–48', 'Telegrams & Aid', ['Iron Curtain; satellite states', 'Truman & Marshall ($13bn+)']],
      ['1948–55', 'Berlin & Blocs', ['Airlift defeats blockade', 'NATO (49) & Warsaw Pact (55)']],
      ['OCT–NOV 56', 'Hungary Crushed', ['Nagy quits Pact; 1,000+ tanks', 'No US rescue; Suez splits West']],
      ['1958–61', 'Berlin Wall Built', ['2.7–3m fled; Vienna clash', '13 Aug 1961 Wall; JFK (63)']],
      ['OCT 1962', 'Cuba Missile Crisis', ['13 days near nuclear war', 'Hotline & Turkey swap']],
      ['JAN–AUG 68', 'Prague Spring', ['Dubček ends censorship', '500k Pact troops invade']],
      ['SEP 1968', 'Brezhnev Doctrine', ['One-party rule forced', 'China & Eurocommunists split']],
      ['1972–79', '1970s Détente', ['SALT 1 (72) & Helsinki (75)', 'SALT 2 left unratified']],
      ['1979–84', 'Second Cold War', ['Kabul invasion & boycotts', 'Reagan $1tn & SDI (83)']],
      ['1985–88', 'New Thinking & INF', ['Geneva, Reykjavik & INF (87)', '500k Soviet cut (UN, Dec 88)']],
      ['1989–91', 'Collapse & USSR End', ['Berlin Wall falls (9 Nov 89)', 'USSR dissolved (25 Dec 91)']],
    ],
  },
  compactSourceQrUrl: true,
  applyRecapPatchesToVerdict: true,
  recapPatches: [
    [/Clashing Attitudes of Stalin, Truman and Churchill/gi, 'Clashing Attitudes of Stalin, Roosevelt and Churchill'],
    [/That pledge ended US peacetime isolationism/gi, 'Triggered the Truman Doctrine, ending US peacetime isolationism'],
    [/committed America to Europe's security/gi, "committing America to Europe's security"],
    [/restored free elections/gi, 'promised free elections'],
    [/secret[–—-]police terror/gi, 'secret-police terror'],
    [/Kádár & Nagy executed/gi, 'Kádár installed; Nagy executed'],
    [/only United Nations protests, aid, and Olympic boycotts\./gi, 'only United Nations protests and aid, while some European nations boycotted the Olympics.'],
    [/First, 2\.7 million refugees prompted Khrushchev's 1958 Berlin ultimatum\. Summit meetings from 1959 to 1961 at Geneva, Camp David, Paris, and Vienna failed after the U-2 spy-plane crisis\./gi, "First, mass refugee flight (reaching 2.7 million by 1961) prompted Khrushchev's 1958 Berlin ultimatum, and summit talks (Geneva, Camp David, Paris, Vienna) broke down after the 1960 U-2 crisis wrecked Paris."],
    [/120,000 Crowds Greeted Kennedy \(1963\)/gi, 'Crowds of 120,000 Greeted Kennedy (1963)'],
    [/US refusal to recognise Fidel Castro's government/gi, "US severance of ties with Fidel Castro's government"],
    [/Robert Kennedy's Secret Deal \(28 Oct\)/gi, "Robert Kennedy's Secret Deal (27 Oct)"],
    [/SDI Forced Moscow Toward Reform/gi, 'SDI Forced Moscow Towards Reform'],
    [/Red Square & UN Withdrawal/gi, 'Red Square & UN Speech'],
    [/500,000 UN troop cut/gi, '500,000 troop cut (UN speech, Dec 88)'],
    [/cut 500,000 troops at the United Nations/gi, 'announced a 500,000 Soviet troop cut at the United Nations'],
    [/Hungary cut Austria's fence/gi, 'Hungary cut its Austrian border fence'],
    [/Hungary Snipped Austria's Border Fence/gi, 'Hungary Cut Its Austrian Border Fence'],
  ],
  p5BarLeft: '<b>PAPER 2P (2026+):</b> 55 mins &middot; 32 marks &middot; 20% GCSE &middot; <b style="color:#fff;">Zero Sources &middot; Zero SPaG</b>',
  p5BarRight: 'Q1a/b (4+4 marks) &middot; Q2 Narrative (8 marks) &middot; Q3 Importance (2&times;8 marks)',
  quizScoreboard: [
    ['Key Topic 1 (pp. 66–67)', 'var(--kt1)'],
    ['Key Topic 2 (pp. 68–69)', 'var(--kt2)'],
    ['Key Topic 3 (pp. 70–71)', 'var(--kt3)'],
    ['Mixed Round (pp. 72–73)', 'var(--navy)'],
  ],
  specChecklist: {
    totalPts: 26,
    boardLine: 'Aligned Nominatively to Edexcel 1HI0/P4 (2026+)',
    subtitle: 'Circle R (re-read), A (practise), or G (exam-ready) — every point links directly to Part 1 and its Part 2 Recall spread (R).',
    startHereHtml: '<b>Start Here:</b> Master Timeline (<b>p.&nbsp;4</b>) &middot; Big Picture &amp; Quiz Scoreboard (<b>p.&nbsp;5</b>) &middot; 1917–41 Ideology &amp; Roots (<b>p.&nbsp;6</b>).',
    mapBarRight: 'Maps: pp. 8, 10, 12, 17, 19, 23, 27, 31 &middot; Deep Dives &amp; Focus: pp. 13, 15, 20, 25, 29 &middot; Reference: pp. 32–37 &middot; Recall: pp. 40–63 &middot; Quiz: pp. 66–75 &middot; Mock &amp; Models: pp.&nbsp;76–83 &middot; Timeline: pp.&nbsp;84–87 &middot; Back: pp.&nbsp;88–90',
    groups: [
      {
        ktNum: 1,
        heading: 'Key Topic 1 · The Origins of the Cold War',
        years: '1941–58',
        rightMeta: '9 Spec Points · Circle R / A / G',
        clusters: [
          {
            code: '1.1', label: 'Early Tension, 1941–46', alt: false,
            rows: [
              { text: 'The Grand Alliance; outcomes of the Tehran, Yalta & Potsdam conferences', topicIds: ['lesson_1'] },
              { text: 'Ideological differences between superpowers & attitudes of Stalin, Truman & Churchill', topicIds: ['lesson_1'] },
              { text: 'Atomic bomb, Long & Novikov telegrams & Soviet satellite states in Eastern Europe', topicIds: ['lesson_2'] },
            ],
          },
          {
            code: '1.2', label: 'Development, 1947–49', alt: true,
            rows: [
              { text: 'Impact on US–Soviet relations of the Truman Doctrine & Marshall Plan (1947)', topicIds: ['lesson_2'] },
              { text: 'Significance of Cominform (1947), Comecon (1949) & formation of NATO (1949)', topicIds: ['lesson_3'] },
              { text: 'Berlin zones, Blockade & Airlift (1948–49) & creation of West and East Germany', topicIds: ['lesson_3'], extraRef: 'Deep Dive p. 13' },
            ],
          },
          {
            code: '1.3', label: 'Intensification, 1949–58', alt: false,
            rows: [
              { text: 'Significance of the arms race & formation of the Warsaw Pact (1955)', topicIds: ['lesson_3'] },
              { text: 'Events in 1956 leading to the Hungarian Uprising & Khrushchev’s response', topicIds: ['lesson_4'] },
              { text: 'International reaction to the Soviet invasion of Hungary (1956)', topicIds: ['lesson_4'], extraRef: '1956 vs 1968 p. 15' },
            ],
          },
        ],
      },
      {
        ktNum: 2,
        heading: 'Key Topic 2 · Cold War Crises',
        years: '1958–70',
        rightMeta: '9 Spec Points · Circle R / A / G',
        clusters: [
          {
            code: '2.1', label: 'Increased Tension', alt: false,
            rows: [
              { text: 'Berlin refugee problem, Ultimatum (1958) & summit meetings (1959–61)', topicIds: ['lesson_5'] },
              { text: 'Cuban Revolution, US refusal to recognise Castro, Soviet ties & Bay of Pigs (1961)', topicIds: ['lesson_6'] },
              { text: 'Opposition in Czechoslovakia to Soviet control: the Prague Spring (1968)', topicIds: ['lesson_7'] },
            ],
          },
          {
            code: '2.2', label: 'The Three Crises', alt: true,
            rows: [
              { text: 'Construction of the Berlin Wall (August 1961)', topicIds: ['lesson_5'], extraRef: 'Map p. 17' },
              { text: 'Key events of the Cuban Missile Crisis (October 1962)', topicIds: ['lesson_6'], extraRef: '13 Days p. 20' },
              { text: 'The Brezhnev Doctrine & re-establishment of Soviet control in Czechoslovakia', topicIds: ['lesson_8'] },
            ],
          },
          {
            code: '2.3', label: 'Reaction to Crisis', alt: false,
            rows: [
              { text: 'Impact of the Berlin Wall on US–Soviet relations & Kennedy’s 1963 Berlin visit', topicIds: ['lesson_5'] },
              { text: 'Cuban Missile Crisis hotline; Limited Test Ban, Outer Space & Non-Proliferation Treaties', topicIds: ['lesson_6'] },
              { text: 'International reaction to Soviet measures in Czechoslovakia (1968)', topicIds: ['lesson_8'] },
            ],
          },
        ],
      },
      {
        ktNum: 3,
        heading: 'Key Topic 3 · The End of the Cold War',
        years: '1970–91',
        rightMeta: '8 Spec Points · Circle R / A / G',
        clusters: [
          {
            code: '3.1', label: 'Détente in the 1970s', alt: false,
            rows: [
              { text: 'Détente & attempts to reduce superpower tensions during the 1970s', topicIds: ['lesson_9'] },
              { text: 'Significance of SALT 1 (1972), Helsinki Accords (1975) & SALT 2 (1979)', topicIds: ['lesson_9'], extraRef: 'Focus p. 25' },
            ],
          },
          {
            code: '3.2', label: 'Second Cold War', alt: true,
            rows: [
              { text: 'Soviet invasion of Afghanistan (1979), Carter Doctrine & Olympic boycotts', topicIds: ['lesson_10'] },
              { text: 'Reagan, the ‘Second Cold War’ & Strategic Defence Initiative (SDI)', topicIds: ['lesson_10'], extraRef: 'Arms p. 29' },
              { text: 'Significance of Reagan & Gorbachev in reducing superpower tensions', topicIds: ['lesson_11'] },
            ],
          },
          {
            code: '3.3', label: 'Collapse, 1985–91', alt: false,
            rows: [
              { text: 'Impact of Gorbachev’s ‘new thinking’ & loosening Soviet grip on Eastern Europe', topicIds: ['lesson_11'] },
              { text: 'Significance of the fall of the Berlin Wall (November 1989)', topicIds: ['lesson_12'], extraRef: 'Map p. 31' },
              { text: 'Collapse of the Soviet Union & its significance in ending the Warsaw Pact', topicIds: ['lesson_12'] },
            ],
          },
        ],
      },
    ],
  },
  backCoverSpec: 'FOR EDEXCEL GCSE (9–1) HISTORY · 1941–1991',
  backCoverHook: 'Revise visually. Recall from memory. Lock in every fact.',
  backCoverSub:
    'A clear, structured 90-page full-colour revision guide covering Superpower Relations (1941–91) so every crisis is easy to understand, recall from memory, and master with colour-annotated Grade 8–9 exam models.',
  backCoverDisclaimer:
    'Independent publication by HistoryStep. Not endorsed by, sponsored by, or affiliated with Pearson Education Ltd or Edexcel. Cover: INF Treaty signing, White House (8 Dec 1987), U.S. National Archives NAID 198588.',
  backCoverBenefits: [
    '<b>1. Visual Revision Guide + 8 Full-Page Maps:</b> 12 colour topic pages (+ 1917–41 roots) with Open Lesson QRs, 6 Key Terms, Active Revision Studio tasks, Source Audio QRs on every visual, 8 full-colour maps, 3 crisis deep dives, Hungary vs Prague, Détente Focus, Leaders chart &amp; 16 portraits.',
    '<b>2. 12 Facing Write-In Recall Spreads:</b> Every left-hand 1-minute recall summary sits opposite a spacious 8.5&nbsp;mm write-in sheet. Cover the left page, write or say key facts aloud using free audio QR codes, then green-pen immediately.',
    '<b>3. 80 Quiz Qs, Full Mock Paper &amp; 5 Colour Models:</b> Rapid short-answer retrieval questions with a compact 2-page Answer Key, a full Paper 2P Mock Exam Paper, 5 colour-annotated Grade 8–9 model answers + Upgrade Clinic, and a 4-page fillable visual timeline.',
  ],
  backCoverQrText: 'Scan to hear all 12 two-voice 1-minute audio recaps and explore extra quizzes free at',
  backCoverSeriesText: 'More Full-Colour GCSE Visual Revision & Active Recall Guides (Medicine · Middle East · Weimar · Elizabeth)',
  companionMockTitle: 'HistoryStep Full-Colour GCSE Visual Revision & Active Recall Series',
  companionMockNote:
    'Scan the free QR code on p. 89 — or visit historystep.co.uk/?unit=gcse_cold_war — for timed Paper 2P practice, extra unseen mocks, and browser-private Grade 8–9 model feedback with zero logins.',
  amazonDescriptionHtml: `<p><b>Stop passive highlighting &mdash; turn every 10-minute revision session into active exam recall.</b></p>
<p><b>All-in-One Value:</b> Replaces a separate revision guide, write-in active recall workbook, mock exam paper, and audio app in one book &mdash; no need to buy two or three separate guides.</p>
<p>Designed in one calm, structured study flow inside a <b>90-page full-colour 8.5 &times; 11 in paperback</b>, this HistoryStep guide pairs clear visual notes with <b>8 giant full-page historical atlas maps</b>, <b>12 facing Active Recall spreads</b>, <b>80 quick-fire retrieval questions</b> with a compact 2-page Answer Key, a <b>complete Paper 2P Mock Exam Paper plus 5 colour-annotated Grade 8&ndash;9 model answers &amp; Upgrade Clinic</b>, and a <b>4-page Fillable Visual Knowledge Organiser Timeline</b>.</p>
<ul>
  <li><b>Full-Colour Visual Notes, 8 Giant Atlas Maps &amp; 5 Crisis Deep Dives (pp. 6&ndash;37):</b> Clear 1917&ndash;41 roots (p. 6), <b>12 structured topic pages</b> with genuine archival photographs, <b>8 giant full-page historical atlas maps placed right beside their notes</b>, 5 Crisis Deep Dives, Treaties, Leaders Matrix, 1989&ndash;91 Domino Collapse, Trap Buster &amp; 16 colour portraits.</li>
  <li><b>12 Facing Active Recall Spreads + 5-Minute Parent Check (pp. 40&ndash;63):</b> Every left-hand <b>1-Min Recall Key</b> sits directly opposite a spacious right-hand <b>8.5&nbsp;mm write-in Recall Sheet</b>. Parents with zero History background can hold the left key while their teenager recalls aloud, then green-pen gaps immediately.</li>
  <li><b>Built-In Paper 2P Mock Exam, 5 Colour-Annotated Models &amp; 80-Q Quiz (pp. 66&ndash;87):</b> 80 quick-fire questions with a bolded 2-page Answer Key (pp. 66&ndash;75), a Paper 2P Quick-Map &amp; full Mock Exam Paper (pp. 76&ndash;77), <b>5 colour-annotated Grade 8&ndash;9 model answers (Q1a+b, Q2 &amp; all three Q3 options) + Grade 5 &rarr; Grade 9 Upgrade Clinic</b> (pp. 78&ndash;83), and a <b>4-page Fillable Visual Timeline &amp; 55-Minute Exam Clock</b> (pp. 84&ndash;87).</li>
  <li><b>Included British Two-Voice Studio Audio &amp; Online Companion:</b> Scan inside the book with any phone camera for calm two-voice topic recaps, guided museum source audio tours, interactive 5-ring mind maps &amp; extra practice &mdash; no app, no login, no subscription.</li>
</ul>
<p><b>Studying other Edexcel GCSE History units?</b> Also in the HistoryStep Full-Colour Series: Medicine in Britain (Paper 1), Weimar &amp; Nazi Germany (Paper 3), Conflict in the Middle East (Paper 2), and Early Elizabethan England (Paper 2).</p>
<p><b>Independent study guide aligned to Edexcel GCSE (9&ndash;1) History, Paper 2P Option P4 (1HI0/P4, 1941&ndash;91);</b> not endorsed by, sponsored by, or affiliated with Pearson Education Ltd. <b>Genuine museum photographs and crisp custom historical maps (zero AI artwork).</b></p>`,
  p80Subtitle: 'Three calm final checks before opening your Paper 2P booklet (55 minutes · 32 marks · 0 SPaG · 0 sources).',
  p80Reminders: [
    ['1 · Keep Strictly Within 1941–1991', 'Focus every examined answer on superpower relations in Europe, Cuba, and Afghanistan. Do not drift into Korean War or Vietnam War essays or post-1991 Russian politics.'],
    ['2 · Match Every Paper 2P Command Word', 'Question 1 scores consequences AFTER the event (never causes). Question 2 needs 3+ linked chronological stages using causal phrasing. On Question 3, pick 2 of 3 options and explain WHAT DIFFERENCE each made.'],
    ['3 · Keep Leaders, Treaties &amp; Decades Exact', 'Never confuse Stalin (died 1953) with Hungary 1956, Nagy (1956) with Dubček (1968), or Cominform (1947, political) with Comecon (1949, economic). Tie every treaty to its exact year.'],
  ],
  p80IndexCols: [
    ['Part 1 · Visual Notes &amp; Maps', 'pp. 6–31', '12 topic pages, 8 GIS maps &amp; 5 Crisis Deep Dives'],
    ['Reference Dossier', 'pp. 32–37', 'Key treaties, leaders comparison &amp; 16 colour portraits'],
    ['Part 2 · Active Recall', 'pp. 38–63', 'Opener, tracker &amp; 12 Recall Spreads'],
    ['80-Question Quiz &amp; Key', 'pp. 64–75', 'Opener, score log, Fix-It QRs &amp; Key'],
    ['Paper 2P Mock &amp; 5 Models', 'pp. 76–83', 'Quick-Map, Mock Paper, 5 annotated models &amp; Clinic'],
    ['Fillable Timeline &amp; Clock', 'pp. 84–87', '4 organiser pages (2-line links) &amp; 55-minute clock'],
  ],
  p80HallCheck: [
    ['1 · Strictly 1941–1991', 'Focus on Europe, Cuba, and Afghanistan. Skip Korean War, Vietnam War essays, and post-1991 news.'],
    ['2 · Match Every Command', 'Q1 = consequence AFTER. Q2 = 3+ linked stages. Q3 = pick 2 of 3 and explain difference made.'],
    ['3 · Exact Leaders & Links', 'Never mix Stalin (d. 1953) with 1956–62 or Nagy (1956) with Dubček (1968). Link every stage causally.'],
  ],

  lookInsidePages: { v1: 7, map: 17, blurt: 79 },
  lookInsideLabels: ['Full-Colour Topic Page', '1961 Berlin Wall Map', 'Grade 8–9 Model Answer'],

  // Distinct Cold War Signature Accent (#8B1E2D crimson bars vs CME #0F766E teal!)
  palette: {
    coverAccent: '#8B1E2D',
    coverFootSubColor: '#FDE8E8',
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
      1: {
        num: 1,
        short: 'KT 1',
        dates: '1941–58',
        main: '#1E40AF',
        wash: '#EFF6FF',
        w2: '#DAE8FE',
        border: '#BFDBFE',
        title: 'Key Topic 1 · The Origins of the Cold War, 1941–58',
        shortTitle: 'Origins (1941–58)',
        turningPoint:
          'Grand Alliance (1941), Tehran (1943), Yalta & Potsdam (1945), atomic bomb, Long & Novikov telegrams (1946), satellite states, Truman Doctrine & Marshall Plan (1947), Cominform, Comecon, Berlin Blockade & Airlift (1948–49), NATO (1949), Warsaw Pact (1955) & Hungary (1956).',
        continuity:
          'Clashing capitalist and communist ideologies, mutual distrust over post-war Germany, and Western refusal to risk nuclear war inside the Soviet sphere.',
        takeaway:
          'Within four years of winning the Second World War together, wartime fear and ideology hardened Europe into two rival armed alliances divided by the Iron Curtain.',
      },
      2: {
        num: 2,
        short: 'KT 2',
        dates: '1958–70',
        main: '#991B1B',
        wash: '#FDF2F2',
        w2: '#FBDADA',
        border: '#F5C2C2',
        title: 'Key Topic 2 · Cold War Crises, 1958–70',
        shortTitle: 'Cold War Crises (1958–70)',
        turningPoint:
          'Berlin refugee drain, 1958 Ultimatum, 1959–61 summits, Berlin Wall (August 1961), Kennedy in Berlin (1963), Cuban Revolution (1959), Bay of Pigs (1961), Cuban Missile Crisis (October 1962), Hotline & 1963–68 treaties, Prague Spring & Brezhnev Doctrine (1968).',
        continuity:
          'Superpower brinkmanship repeatedly pulled back from direct war, while Moscow used military force whenever reform threatened one-party Eastern Bloc rule.',
        takeaway:
          'Berlin and Cuba pushed the superpowers closest to nuclear disaster — creating the 1963–68 arms-control framework that made 1970s détente possible.',
      },
      3: {
        num: 3,
        short: 'KT 3',
        dates: '1970–91',
        main: '#0F766E',
        wash: '#EEF7F6',
        w2: '#D6EEEA',
        border: '#99D5CE',
        title: 'Key Topic 3 · The End of the Cold War, 1970–91',
        shortTitle: 'End of Cold War (1970–91)',
        turningPoint:
          '1970s Détente, SALT 1 (1972), Helsinki Accords (1975), SALT 2 (1979), Afghanistan invasion (December 1979), Carter Doctrine & Olympic boycotts (1980/1984), Reagan’s Second Cold War & SDI (1983), Gorbachev’s new thinking, INF Treaty (1987), Berlin Wall fall (1989) & USSR collapse (1991).',
        continuity:
          'Heavy defence bills and weak consumer economies strained Moscow for two decades until abandoning force triggered peaceful collapse across Eastern Europe.',
        takeaway:
          'Once Gorbachev refused to send tanks into Eastern Europe, economic exhaustion and popular protests ended Soviet rule and the Cold War within six years.',
      },
    },
  },

  kdpKeywords: [
    'superpower relations blurting exam practice',
    'edexcel option p4 berlin wall cuba detente',
    'paper 2 past papers practice mocks answers',
    'knowledge organiser timeline maps flashcards',
    'year 10 year 11 grade 8 grade 9 model essays',
    'colour study guide audio podcasts parent check',
    '9-1 specification 2026 2027 2028 summer exams',
  ],

  // Read-only in-memory SVG header cleanup (source SVGs stay untouched!)
  svgTransform: (svg, cleanPath) => {
    let out = svg
      .replace(/EDEXCEL GCSE HISTORY\s*(?:•|·)\s*OPTION P4:/gi, 'HISTORYSTEP · SUPERPOWER RELATIONS &amp; COLD WAR:')
      .replace(/HISTORYSTEP\s*(?:•|·)\s*FOR EDEXCEL PAPER 2 \(P4\):/gi, 'HISTORYSTEP · SUPERPOWER RELATIONS &amp; COLD WAR:')
      .replace(/Pearson Edexcel\s*/gi, '')
      .replace(/\bEDEXCEL\b/gi, 'GCSE')
      .replace(/\bPEARSON\b/gi, '');
    if (cleanPath.includes('cw_map_l1_germany')) {
      out = out.replace('x="202.2" y="564.8" text-anchor="middle" class="lbl-west-sm">FRENCH ZONE (S)</text>', 'x="208" y="566" text-anchor="middle" style="font-size:9.0px;font-weight:800" class="lbl-west-sm">FRENCH (S)</text>');
      const iG = out.indexOf('<g id="corridors-1945-inset">');
      const iHdr = out.indexOf('<rect x="0" y="0" width="1080" height="58"');
      if (iG >= 0 && iHdr > iG) {
        const yaltaPanel = `<g id="yalta-potsdam-1945-panel">
    <rect x="702" y="456" width="362" height="198" rx="4" fill="#ffffff" stroke="#0f172a" stroke-width="1.4" />
    <rect x="702" y="456" width="362" height="25" rx="4" fill="#1e293b" />
    <text x="714" y="473" font-family="Inter,Arial,sans-serif" font-size="11.8" font-weight="800" fill="#ffffff" letter-spacing="0.4">YALTA &amp; POTSDAM (1945) • 4 KEY DECISIONS</text>
    <g font-family="Inter,Arial,sans-serif">
      <rect x="714" y="490" width="22" height="22" rx="3" fill="#1e40af" />
      <text x="725" y="505.5" text-anchor="middle" font-size="12.5" font-weight="800" fill="#ffffff">1</text>
      <text x="744" y="501" font-size="13.6" font-weight="800" fill="#0f172a">Four Occupation Zones</text>
      <text x="744" y="516.5" font-size="11.8" font-weight="500" fill="#334155">Germany &amp; Berlin split into 4 Allied zones.</text>
      <line x1="714" y1="524" x2="1052" y2="524" stroke="#e2e8f0" stroke-width="1" />

      <rect x="714" y="531" width="22" height="22" rx="3" fill="#d97706" />
      <text x="725" y="546.5" text-anchor="middle" font-size="12.5" font-weight="800" fill="#ffffff">2</text>
      <text x="744" y="542" font-size="13.6" font-weight="800" fill="#0f172a">Poland Shifted West</text>
      <text x="744" y="557.5" font-size="11.8" font-weight="500" fill="#334155">Oder–Neisse border gave USSR a buffer.</text>
      <line x1="714" y1="565" x2="1052" y2="565" stroke="#e2e8f0" stroke-width="1" />

      <rect x="714" y="572" width="22" height="22" rx="3" fill="#991b1b" />
      <text x="725" y="587.5" text-anchor="middle" font-size="12.5" font-weight="800" fill="#ffffff">3</text>
      <text x="744" y="583" font-size="13.6" font-weight="800" fill="#0f172a">Reparations Dispute</text>
      <text x="744" y="598.5" font-size="11.8" font-weight="500" fill="#334155">Truman pushed back; zones claimed alone.</text>
      <line x1="714" y1="606" x2="1052" y2="606" stroke="#e2e8f0" stroke-width="1" />

      <rect x="714" y="613" width="22" height="22" rx="3" fill="#0f766e" />
      <text x="725" y="628.5" text-anchor="middle" font-size="12.5" font-weight="800" fill="#ffffff">4</text>
      <text x="744" y="624" font-size="13.6" font-weight="800" fill="#0f172a">Atomic Shadow (Jul 1945)</text>
      <text x="744" y="639.5" font-size="11.8" font-weight="500" fill="#334155">US Trinity test deepened Stalin’s mistrust.</text>
    </g>
  </g>
  `;
        out = out.slice(0, iG) + yaltaPanel + out.slice(iHdr);
      }
    }
    if (cleanPath.includes('cw_map_l8_warsaw')) {
      out = out.replace('<tspan x="357.9" dy="0">EAST GERMANY</tspan><tspan x="357.9" dy="10.5"', '<tspan x="378" dy="0">EAST GERMANY</tspan><tspan x="378" dy="10.5"');
    }
    if (cleanPath.includes('cw_map_l12_collapse')) {
      // Distinct dark navy/slate Iron Curtain dashed line (separate from crimson dashed USSR dissolution border)
      out = out.replace(
        /stroke="#dc2626"\s+stroke-width="2\.\d+"\s+stroke-dasharray="[^"]+"/g,
        'stroke="#1e293b" stroke-width="3.0" stroke-dasharray="7,3.5"'
      );
      // Move AZERBAIJAN cleanly into open Caspian Sea water with short leader line clear of coastline
      out = out.replace(
        '<text data-check-box="1" x="647.5" y="591.5" text-anchor="middle" class="lbl-ussr-xs">AZERBAIJAN</text>',
        '<line x1="646" y1="590" x2="662" y2="590" stroke="#881337" stroke-width="0.95" /><circle cx="646" cy="590" r="1.8" fill="#881337" /><text data-check-box="1" x="665" y="593" text-anchor="start" class="lbl-ussr-xs">AZERBAIJAN</text>'
      );
      // Soft opaque white pill behind GDR (Nov 89) for effortless legibility over diagonal reunification hatching
      out = out.replace(
        '<text data-check-box="1" x="120.6" y="308" text-anchor="middle" class="lbl-bloc-sm">',
        '<rect x="96" y="298" width="49" height="23" rx="4" fill="rgba(255,255,255,0.9)" stroke="#b45309" stroke-width="0.7" /><text data-check-box="1" x="120.6" y="308" text-anchor="middle" class="lbl-bloc-sm">'
      );
    }
    // Strip cramped bottom 74px SVG legend strip (rendered cleanly in native HTML at ~7.5pt print size!)
    const legIdx = out.indexOf('<rect x="0" y="666" width="1080" height="74"');
    if (legIdx > 0) {
      out = out
        .replace(/height="740"\s+viewBox="0 0 1080 740"/, 'height="666" viewBox="0 0 1080 666"')
        .slice(0, legIdx) +
        '<rect x="0.75" y="0.75" width="1078.5" height="664.5" fill="none" stroke="#0f172a" stroke-width="1.5" />\n</svg>';
    }
    return out;
  },

  extraCss: `
.page[data-page="6"] .vr-fig img.hero-wide,
.page[data-page="6"] .vr-fig img.hero-tall { max-height: calc(176px * var(--rs)) !important; }
.page[data-page="15"] .cw-fig-slot { height: 214px !important; }
.page[data-page="15"] .cw-fig-slot img { max-height: 206px !important; }
.page[data-page="15"] .cw-tbl-p15 td { padding: 9.2px 8px !important; line-height: 1.38 !important; }
.page[data-page="34"] .cw-cf-inner { gap: 10px !important; }
.page[data-page="34"] .cw-fig-slot { height: auto !important; padding: 0 !important; background: #F8FAFC; }
.page[data-page="34"] .cw-duo-photos img { width: 100% !important; height: auto !important; max-height: 222px !important; object-fit: contain !important; }
.cw-duo-photos { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.cw-duo-photos figure { display: flex; flex-direction: column; align-items: center; }
.cw-duo-photos img { width: auto; max-width: 100%; height: auto; max-height: 204px; background: #fff; border-top: 2px solid var(--c); border-bottom: 1px solid #cbd5e1; display: block; margin: 0 auto; }
.cw-duo-aligned .cw-fig-slot { width: 100%; height: 228px; display: flex; align-items: center; justify-content: center; background: #fff; border-top: 2px solid var(--c); border-bottom: 1px solid #cbd5e1; padding: 4px 0; }
.cw-duo-aligned .cw-fig-slot img { border: 0; max-height: 218px; width: auto; max-width: 100%; height: auto; margin: 0 auto; }
.cw-duo-compact .cw-fig-slot { height: 186px; }
.cw-duo-compact .cw-fig-slot img { max-height: 178px; }
.cw-duo-photos figcaption { width: 100%; font-size: 9.4px; line-height: 1.35; color: #475569; padding-top: 5px; }
.cw-duo-photos figcaption b { color: var(--navy); }
.cw-tbl-tight td { padding: 6.2px 7px !important; line-height: 1.32 !important; }
.cw-tbl-roomy td { padding: 10.5px 8px !important; font-size: 9.6px !important; line-height: 1.4 !important; }
.cw-graph-wrap { margin-top: 6px; }
.cw-studio { margin-top: 6px; background: var(--ivory); border: 1px solid #cbd5e1; border-top: 2px solid var(--navy); padding: 11px 13px 13px; }
.cw-studio-hdr { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; margin-bottom: 8px; }
.cw-studio-hdr b { font-size: 9.6px; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase; color: var(--navy); }
.cw-studio-hdr span { font-family: 'Lora', serif; font-style: italic; font-size: 9.5px; color: #475569; }
.cw-studio-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
.cw-studio-card { background: #fff; border: 1px solid #cbd5e1; border-top: 2.5px solid var(--c); padding: 10px 11px 11px; display: flex; flex-direction: column; gap: 4.5px; }
.cw-st-tag { font-size: 9.3px; font-weight: 800; letter-spacing: 0.05em; text-transform: uppercase; color: var(--c); }
.cw-studio-card > b { font-family: 'Lora', serif; font-size: 12.4px; color: var(--navy); line-height: 1.2; }
.cw-studio-card p { font-size: 10px; line-height: 1.42; color: #1e293b; }
.cw-st-cue { margin-top: auto; padding-top: 6px; border-top: 0.7px solid #cbd5e1; font-size: 9.7px; line-height: 1.34; color: #334155; }
.cw-st-cue b { color: var(--c); }
.cw-sec-lbl { font-size: 9.5px; font-weight: 800; letter-spacing: 0.05em; text-transform: uppercase; color: var(--navy); margin-bottom: 5px; }
.cw-basket-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 11px; }
.cw-basket { background: #fff; border: 1px solid #cbd5e1; border-top: 2.5px solid var(--c); padding: 9px 10px; display: flex; flex-direction: column; gap: 4px; }
.cw-bk-tag { font-size: 9.2px; font-weight: 800; letter-spacing: 0.05em; color: var(--c); }
.cw-basket > b { font-family: 'Lora', serif; font-size: 12.2px; color: var(--navy); }
.cw-basket p { font-size: 9.6px; line-height: 1.38; color: #1e293b; }
.cw-basket span { font-size: 9.4px; line-height: 1.32; color: #334155; margin-top: auto; padding-top: 5px; border-top: 0.65px solid #cbd5e1; }
.cw-stat-strip { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; background: var(--ivory); border-top: 2px solid var(--gold-bright); border-bottom: 1px solid #cbd5e1; padding: 8px 10px; text-align: center; }
.cw-stat-strip b { display: block; font-family: 'Lora', serif; font-size: 16.5px; color: var(--c); line-height: 1.1; }
.cw-stat-strip span { display: block; font-size: 9.3px; color: #334155; margin-top: 2px; line-height: 1.24; }
.cw-split-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.cw-blk { border-top: 2px solid var(--c); padding-top: 5px; }
.cw-blk h3 { font-family: 'Lora', serif; font-size: 12.4px; font-weight: 700; color: var(--navy); margin-bottom: 4px; }
.cw-blk ul { list-style: none; }
.cw-blk li { font-size: 9.55px; line-height: 1.37; padding-left: 11px; position: relative; margin-bottom: 3.5px; color: #1e293b; }
.cw-blk li::before { content: '▸'; position: absolute; left: 0; color: var(--c); }
.cw-mini-tbl { width: 100%; border-collapse: collapse; font-size: 9.4px; }
.cw-mini-tbl th { background: var(--navy); color: #fff; padding: 5.5px 7px; text-align: left; font-size: 9px; letter-spacing: 0.04em; text-transform: uppercase; }
.cw-mini-tbl td { padding: 6.5px 7px; border-bottom: 0.7px solid #cbd5e1; line-height: 1.34; color: #1e293b; }
.cw-mini-tbl tr:nth-child(even) td { background: #fafbfd; }
.cw-cmp-tbl { width: 100%; border-collapse: collapse; font-size: 9.4px; }
.cw-cmp-tbl th { background: var(--navy); color: #fff; padding: 6px 7px; text-align: left; font-size: 9px; letter-spacing: 0.04em; text-transform: uppercase; }
.cw-cmp-tbl td { padding: 7.2px 7px; border-bottom: 0.7px solid #cbd5e1; line-height: 1.36; color: #1e293b; vertical-align: top; }
.cw-cmp-tbl tr:nth-child(even) td { background: #fafbfd; }
.cw-ldr-tbl td { padding: 9px 7px; font-size: 9.5px; line-height: 1.36; }
.cw-day-ladder { display: flex; flex-direction: column; gap: 0; border-top: 2px solid var(--navy); }
.cw-day { display: grid; grid-template-columns: 64px 1fr; gap: 9px; padding: 6.2px 8px; border-left: 3px solid var(--c); border-bottom: 0.65px solid #e2e8f0; font-size: 9.5px; line-height: 1.33; color: #1e293b; align-items: baseline; }
.cw-day > b { font-size: 9.3px; font-weight: 800; color: var(--c); text-transform: uppercase; letter-spacing: 0.03em; }
.cw-trap-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px 18px; }
.cw-trap-card { border-top: 2px solid var(--c); border-bottom: 0.7px solid #cbd5e1; padding: 13px 0 14px; }
.cw-trap-card > b { display: block; font-family: 'Lora', serif; font-size: 12.4px; color: var(--navy); margin-bottom: 4px; }
.cw-trap-card p { font-size: 10.1px; line-height: 1.46; color: #1e293b; }
.cw-firewall { background: #fdf2f2; border-top: 2.5px solid #8B1E2D; border-bottom: 1px solid #f5c2c2; padding: 14px 16px; }
.cw-fw-head { font-size: 9.6px; font-weight: 800; letter-spacing: 0.06em; color: #8B1E2D; margin-bottom: 7px; }
.cw-fw-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 13px; }
.cw-fw-grid > div > b { display: block; font-size: 10.1px; color: #0f172a; margin-bottom: 3px; }
.cw-fw-grid span { font-size: 9.55px; line-height: 1.38; color: #334155; }
/* Theme C v5 custom-focus polish */
.cw-c-fig { background: #F8FAFC; border-radius: 7px; padding: 7px; margin: 0; display: flex; flex-direction: column; }
.cw-c-fig .cw-fig-slot { border-top: none; border-bottom: none; border-left: 3px solid var(--c); border-radius: 0 5px 5px 0; background: #FFFFFF; }
.cw-c-fig figcaption { font-size: 9.25px; line-height: 1.3; color: #475569; padding-top: 5px; }
.cw-c-fig figcaption.has-qr { display: grid; grid-template-columns: 1fr 38px; gap: 6px; align-items: center; }
.cw-stat-c { background: transparent; border: none; padding: 0; gap: 8px; }
.cw-stat-c > div { background: #FFFFFF; border: 1px solid #CBD5E1; border-top: 2.5px solid var(--c); border-radius: 0 0 6px 6px; padding: 6.5px 6px; }
.cw-c-blk { border-left: 3.5px solid var(--c); background: var(--bg, #F8FAFC); border-radius: 0 6px 6px 0; padding: 8px 11px; }
.cw-c-blk h3 { font-family: 'Lora', serif; font-size: 12.1px; font-weight: 700; color: var(--navy); margin-bottom: 4px; }
.cw-c-blk ul { list-style: none; }
.cw-c-blk li { font-size: 9.45px; line-height: 1.35; padding-left: 11px; position: relative; margin-bottom: 3.2px; color: #1e293b; }
.cw-c-blk li:last-child { margin-bottom: 0; }
.cw-c-blk li::before { content: '▸'; position: absolute; left: 0; color: var(--c); }
.cw-navy-callout { background: #14233C; border-left: 4px solid #E5B246; border-radius: 0 7px 7px 0; padding: 10px 13px; color: #F1F5F9; display: flex; flex-direction: column; gap: 4px; }
.cw-nc-k { font-size: 9.0px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: #FDE68A; }
.cw-nc-b { font-size: 9.6px; line-height: 1.38; color: #E2E8F0; }
.cw-nc-b b, .cw-nc-b strong { color: #FFFFFF; }
.cw-trap-c { gap: 11px 13px; }
.cw-trap-card-c { background: var(--bg, #F8FAFC); border-left: 3.5px solid var(--c); border-radius: 0 6px 6px 0; padding: 11px 12px; }
.cw-trap-card-c > b { display: block; font-family: 'Lora', serif; font-size: 12.0px; color: var(--c); margin-bottom: 3px; }
.cw-trap-card-c p { font-size: 9.85px; line-height: 1.4; color: #1e293b; }
.cw-fw-c { border-top: none; border-bottom: none; border-left: 4px solid #8B1E2D; border-radius: 0 7px 7px 0; padding: 13px 15px; }
.cf-page .cw-cmp-tbl td, .cf-page .cw-mini-tbl td { border-bottom-color: #E2E8F0; }
.cf-page .cw-day-ladder { border-top: none; gap: 3px; }
.cf-page .cw-day { background: #F8FAFC; border-bottom: none; border-radius: 0 5px 5px 0; }
.cf-page .cw-basket { border: none; border-top: 3px solid var(--c); border-radius: 0 0 6px 6px; background: #F8FAFC; }
/* Theme C v5 per-page bottom-gap calibration (all custom-focus pages <= 60px) */
body.theme-c .vr-page[data-topic="lesson_0"] .vf-chain { margin-bottom: 7px; }
body.theme-c .vr-page[data-topic="lesson_0"] .vr-main { margin-bottom: 7px; }
body.theme-c .vr-page[data-topic="lesson_0"] .vr-col-l { gap: 6px; }
body.theme-c .vr-page[data-topic="lesson_0"] .vr-sec li { margin-bottom: 2px; line-height: 1.3; }
body.theme-c .vr-page[data-topic="lesson_0"] .vj { margin-bottom: 7px; }
.cw-tbl-p15 td { padding: 12.5px 8px !important; }
.cw-duo-p20 .cw-fig-slot { height: 244px !important; }
.cw-duo-p20 .cw-fig-slot img { max-height: 234px !important; }
.cw-ladder-p20 .cw-day { padding: 8px 9px; }
.cw-basket-p25 .cw-basket { padding: 11px 11px; }
.cw-ldr-p33 td { padding: 11.8px 7px !important; }
.cw-tbl-p34 td { padding: 9.5px 7px !important; }
.cw-trap-p35 { gap: 13px 14px; }
.cw-trap-p35 .cw-trap-card-c { padding: 14px 14px; }
.cw-trap-p35 .cw-trap-card-c p { font-size: 10.1px; line-height: 1.43; }
.cw-fw-p35 { padding: 15px 16px; }
.cw-p35-split .cw-c-blk { padding: 11px 13px; }
.cw-p35-split .cw-c-blk li { margin-bottom: 4.5px; }

/* ---- Cold War 90p v8 Paper 2P Exam Masterclass & Colour-Annotated Models (pp. 76–83) ---- */
.cw-time-bar { display: flex; height: 22px; border-radius: 5px; overflow: hidden; font-size: 8.4px; font-weight: 800; color: #FFFFFF; text-align: center; line-height: 22px; flex: 0 0 auto; }
.cw-mock-inner { gap: 15px !important; }
.cw-mock-inner .wng-stem-box { padding: 15px 17px; }
.cw-mock-inner .wng-stem-txt { font-size: 13.6px; line-height: 1.44; }
.cw-mock-inner .wng-bul-box { padding: 10px 14px; font-size: 10.4px; }
.cw-mock-inner .wng-q3-row { padding: 13px 14px; font-size: 11.0px; }
.cw-mock-inner .wng-plan-strip { padding: 11px 13px; }
.cw-ps-hd { font-size: 8.2px; font-weight: 800; letter-spacing: 0.07em; color: #14233C; margin-bottom: 6px; }
.cw-ps-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 9px; }
.cw-ps-grid > div { background: #FFFFFF; border: 0.8px solid #CBD5E1; border-top: 2px solid #1E40AF; border-radius: 0 0 4px 4px; padding: 7px 8px; }
.cw-ps-grid > div > b { display: block; font-size: 8.6px; color: #14233C; margin-bottom: 2px; }
.cw-ps-grid span { display: block; font-size: 8.4px; line-height: 1.34; color: #334155; }
.cw-contrast-box { background: #FAF7F0; border: 1px solid #DFD5C0; border-top: 3px solid #991B1B; border-radius: 0 0 6px 6px; padding: 11px 13px; flex: 0 0 auto; }
.cw-cb-hd { font-size: 8.4px; font-weight: 800; letter-spacing: 0.07em; color: #991B1B; margin-bottom: 7px; }
.cw-ex-tbl { width: 100%; border-collapse: collapse; font-size: 10.1px; background: #FFFFFF; }
.cw-ex-tbl th { background: #14233C; color: #FFFFFF; text-align: left; padding: 6.5px 9px; font-size: 8.7px; letter-spacing: 0.04em; text-transform: uppercase; }
.cw-ex-tbl td { padding: 11px 9px; border-bottom: 0.8px solid #CBD5E1; vertical-align: top; line-height: 1.44; color: #1E293B; }
.cw-ex-tbl tr:last-child td { border-bottom: none; }
.cw-chain-strip { display: grid; grid-template-columns: 1fr 18px 1fr 18px 1fr; gap: 4px; align-items: stretch; background: var(--w, #F8FAFC); border: 1px solid #CBD5E1; border-top: 3px solid var(--c, #14233C); border-radius: 0 0 6px 6px; padding: 10px 11px; flex: 0 0 auto; }
.cw-chain-strip > div:not(.cw-cs-arr) { background: #FFFFFF; border: 0.8px solid #CBD5E1; border-radius: 4px; padding: 7.5px 9px; }
.cw-chain-strip b { display: block; font-size: 8.2px; font-weight: 800; letter-spacing: 0.06em; color: var(--c, #14233C); margin-bottom: 2.5px; }
.cw-chain-strip span { display: block; font-size: 9.4px; line-height: 1.36; color: #1E293B; }
.cw-cs-arr { display: flex; align-items: center; justify-content: center; font-size: 15px; font-weight: 800; color: var(--c, #14233C); }
.cw-clinic-grid { flex: 1 1 auto; display: flex; flex-direction: column; gap: 11px; min-height: 0; }
.cw-clinic-row { flex: 1 1 auto; display: flex; flex-direction: column; border: 1px solid #CBD5E1; border-top: 3px solid var(--c); border-radius: 0 0 6px 6px; background: #FFFFFF; overflow: hidden; }
.cw-cr-hd { background: var(--w); border-bottom: 0.8px solid #CBD5E1; padding: 5.5px 11px; display: flex; justify-content: space-between; align-items: center; font-size: 8.6px; }
.cw-cr-hd b { color: var(--c); letter-spacing: 0.06em; }
.cw-cr-hd span { color: #334155; font-weight: 700; }
.cw-cr-cols { flex: 1 1 auto; display: grid; grid-template-columns: 0.88fr 1.18fr; gap: 0; }
.cw-cr-bad { background: #FFFBF8; border-right: 1px dashed #CBD5E1; padding: 11px 12px; display: flex; flex-direction: column; gap: 6px; }
.cw-cr-good { background: #FFFFFF; padding: 11px 13px; display: flex; flex-direction: column; gap: 6px; }
.cw-badge-bad { display: inline-block; align-self: flex-start; font-size: 7.5px; font-weight: 800; letter-spacing: 0.05em; color: #991B1B; background: #FEE2E2; padding: 2px 7px; border-radius: 99px; }
.cw-badge-good { display: inline-block; align-self: flex-start; font-size: 7.5px; font-weight: 800; letter-spacing: 0.05em; color: #166534; background: #DCFCE7; padding: 2px 7px; border-radius: 99px; }
.cw-cr-bad p { font-family: 'Lora', serif; font-size: 12.1px; line-height: 1.48; color: #475569; }
.cw-cr-bad small { font-size: 9.1px; line-height: 1.38; color: #991B1B; margin-top: auto; }
.cw-cr-good p { font-family: 'Lora', serif; font-size: 12.8px; line-height: 1.52; color: #0F172A; }
.cw-l3-check { background: #EEF7F6; border: 1px solid #99D5CE; border-left: 4px solid #0F766E; border-radius: 0 6px 6px 0; padding: 9px 13px; flex: 0 0 auto; }
.cw-l3-hd { font-size: 8.3px; font-weight: 800; letter-spacing: 0.06em; color: #0F766E; margin-bottom: 5px; }
.cw-l3-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 3.5px 14px; font-size: 9.4px; line-height: 1.34; color: #14233C; }
/* Soviet crimson-red accent for Joseph Stalin card on p. 36 (matching Khrushchev) */
.page[data-page="36"] .ww-card:nth-child(3) { --c: #991B1B !important; --w: #FDF2F2 !important; --b: #F2B8B5 !important; }
`,

  // Title page / p.2 / p.3 / p.4 / p.5 / ref / p.84-86 copy overrides
  p1Pillars: [
    ['Part 1 · Full Colour', '12 Visual Pages + 8 Full Maps'],
    ['Part 2 · Write-In Recall', '12 Recall Spreads + Audio QRs'],
    ['Part 3 · Exam Masterclass', '80 Qs + Mock & 5 Models'],
  ],
  // p. 2 v2 Illustrated Journey: short, scannable checklist bullets (<= ~48 chars each)
  p2StepBullets: [
    ['<b>12</b> colour topic pages + Key Terms', '<b>8</b> maps, 3 deep dives &amp; 2 focus pages', 'Lesson, <b>Quick Story</b> &amp; audio QRs', 'Treaties (p. 32), Trap Buster (p. 35) &amp; 16 portraits'],
    ['Cover the left-hand <b>Recall Key</b>', 'Write <b>3 facts</b> per pillar from memory', 'Or scan the <b>Audio QR</b> &amp; say it aloud', 'Uncover, then fix gaps in <b>green pen</b>'],
    ['<b>80</b> quiz Qs + <b>Mark &amp; Fix</b> QRs', 'Full Paper 2P mock paper (p. 77)', '<b>5</b> colour-annotated Grade 8–9 models', '4-page fillable timeline (pp. 84–87)'],
  ],
  p2Steps: [
    [
      'Part 1 — Visual Pages, 8 Full Maps & Deep Dives (Pages 6–37)',
      'Read the <b>1917–41 Ideology &amp; Roots</b> intro (p. 6), then master all <b>12 examined colour topic pages</b> — each with a top-right <b>Open Lesson QR</b>, <b>6 Key Terms</b>, <b>Active Revision Studio</b> tasks, and <b>Source Audio QRs on every visual</b> — plus <b>8 full-colour Atlas maps</b>, <b>3 crisis deep dives</b>, Hungary vs Prague, Détente Focus (p. 25), Leaders, Treaties (p. 32), Trap Buster (p. 35) &amp; 16 portraits (pp. 36–37).',
    ],
    [
      'Part 2 — 12 Facing Active Recall Spreads (Pages 40–63)',
      'Every spread pairs a <b>Left-Hand 1-Min Recall Key</b> with a matching <b>Right-Hand 1-Min Recall Sheet</b>. Cover the left page, write 3 facts per pillar on spacious 8.5&nbsp;mm lines — OR scan the top-right <b>1-MIN AUDIO QR</b> and <b>say them out loud</b> — then check and fix every gap in <b>green pen</b>.',
    ],
    [
      'Part 3 — 80 Quiz Qs, Mock Paper, Models & Timeline (Pages 66–87)',
      'Test all <b>80 Quick-Fire Retrieval Questions</b> (pp. 66–73) with the compact 2-page Answer Key (pp. 74–75), attempt our full <b>Paper 2P Mock Exam Paper</b> (p. 77), study <b>5 colour-annotated Grade 8–9 models &amp; Upgrade Clinic</b> (pp. 78–83), and complete the <b>4-page Fillable Timeline</b> (pp. 84–87, with the 55-minute Exam Clock).',
    ],
  ],
  p2RulesHeading: 'Three Golden Rules for Top-Band Cold War Writing',
  p2Rules: [
    ['1. Name Exact Actors', 'Say <i>Khrushchev</i>, <i>Dubček</i>, <i>Truman</i>, <i>Reagan</i>, or <i>Gorbachev</i> — never confuse Stalin (d. 1953) with 1956–62.'],
    ['2. Weigh Both Sides', 'Explain <i>why</i> US and Soviet leaders reacted from fear, ideology, and security — not simple heroes or villains.'],
    ['3. Strictly 1941–1991', 'Focus on Europe, Cuba, and Afghanistan. Skip Korean War, Vietnam War essays, and post-1991 news.'],
  ],
  p2ImprintBoard:
    '<b>Independent Publication Notice (UK TMA 1994 s.11(2)(c)):</b> Aligned nominatively to Pearson Edexcel GCSE (9–1) History Paper 2 Period Study, Option P4 (1HI0/P4), 2026+ revised specification (55 mins, 32 marks, split Q1a/b 4+4m, 0 SPaG). Independent study guide; not endorsed by, sponsored by, or affiliated with Pearson Education Ltd or Edexcel.',
  p2ImprintImpartial: false,
  omitStatutoryImpartiality: true,
  ctxBannerHtml:
    '<b>Background Context Only &mdash; Foundations of Mistrust (1917–1941)</b> <span>Exam questions begin with the <b>1941 Grand Alliance</b>. Use this setup page to see why US capitalism and Soviet communism clashed before Tehran, Yalta, and Potsdam.</span>',
  ctxHasQr: false,
  ctxFootLabel: 'Background Context (1917–1941)',
  p3Subtitle:
    '<b>CTX (p. 6)</b> introduces ideology &amp; pre-1941 roots. Tick off every stage as you go: <b>Rev</b> = Part 1 &middot; <b>Recall</b> = Facing Spread &middot; <b>Quiz</b> = Part 3.',
  p3MetaTop: `
    <tr class="meta-row"><td class="toc-code" style="--c:var(--navy);">INTRO</td><td>Master Timeline (1917–1991) &amp; 3-Key-Topic Coverage Roadmap</td><td class="toc-pg">pp. 4–5</td><td class="toc-pg">&mdash;</td><td class="c">&mdash;</td><td class="c">&mdash;</td><td class="c">&mdash;</td></tr>
    <tr class="ctx-row"><td class="toc-code" style="--c:#475569;">CTX</td><td>Capitalism vs Communism &amp; Roots of Mistrust (1917–1941) <span class="ctx-badge">Background Setup</span></td><td class="toc-pg">p. 6</td><td class="toc-pg">&mdash;</td><td class="c" style="--c:#64748b;"><span class="chk-sq"></span></td><td class="c">&mdash;</td><td class="c">&mdash;</td></tr>`,
  p3MetaBot: `
    <tr class="kt-sep" style="--c:var(--navy);--w:#f1f5f9;--b:#cbd5e1;"><td colspan="7">Deep Dives, Reference, Quizzes, Exam Skills &amp; Fillable Timeline</td></tr>
    <tr class="meta-row"><td class="toc-code" style="--c:var(--kt1);">FOCUS</td><td>Berlin (p. 13) &middot; 1956 vs 68 (p. 15) &middot; 13 Days (p. 20) &middot; Détente (p. 25) &middot; Arms/SDI (p. 29)</td><td class="toc-pg">pp. 13–29</td><td class="toc-pg">&mdash;</td><td class="c" style="--c:var(--kt1);"><span class="chk-sq"></span></td><td class="c">&mdash;</td><td class="c">&mdash;</td></tr>
    <tr class="meta-row"><td class="toc-code" style="--c:var(--navy);">REF</td><td>Treaties (32) &middot; Leaders &amp; Wave (33) &middot; 1989 Domino (34) &middot; Traps (35) &middot; Who&rsquo;s Who (36–37)</td><td class="toc-pg">pp. 32–37</td><td class="toc-pg">&mdash;</td><td class="c" style="--c:var(--navy);"><span class="chk-sq"></span></td><td class="c">&mdash;</td><td class="c">&mdash;</td></tr>
    <tr class="meta-row"><td class="toc-code" style="--c:var(--kt3);">QUIZ</td><td>80 Quick-Fire Retrieval Qs (pp. 66–73) &amp; Compact Answer Key (pp. 74–75)</td><td class="toc-pg">pp. 66–75</td><td class="toc-pg">&mdash;</td><td class="c">&mdash;</td><td class="c">&mdash;</td><td class="c" style="--c:var(--kt3);"><span class="chk-sq"></span></td></tr>
    <tr class="meta-row"><td class="toc-code" style="--c:var(--gold);">EXAM</td><td>Paper 2P Quick-Map (p. 76), Mock Paper (p. 77) &amp; 5 Models + Clinic (pp. 78–83)</td><td class="toc-pg">pp. 76–83</td><td class="toc-pg">&mdash;</td><td class="c" style="--c:var(--gold);"><span class="chk-sq"></span></td><td class="c">&mdash;</td><td class="c">&mdash;</td></tr>
    <tr class="meta-row"><td class="toc-code" style="--c:var(--kt1);">ORG</td><td>4-Page Fillable Visual Timeline: 1941–91 (pp. 84–87) + 55-Min Exam Clock</td><td class="toc-pg">pp. 84–87</td><td class="toc-pg">&mdash;</td><td class="c" style="--c:var(--kt1);"><span class="chk-sq"></span></td><td class="c">&mdash;</td><td class="c">&mdash;</td></tr>
    <tr class="meta-row"><td class="toc-code" style="--c:#475569;">BACK</td><td>Picture Credits (p. 88) &middot; Free Audio Hub (p. 89) &middot; Checklist &amp; Details (p. 90)</td><td class="toc-pg">pp. 88–90</td><td class="toc-pg">&mdash;</td><td class="c">&mdash;</td><td class="c">&mdash;</td><td class="c">&mdash;</td></tr>`,

  p4RunTitle: 'Master Timeline (1917–1991)',
  p4Kicker: 'Chronological Spine · 1917 Roots to Soviet Collapse',
  p4Title: 'Master Timeline, 1917–1991',
  p4Legend: ['KT 1 · 1941–58 (including 1917–41 roots)', 'KT 2 · 1958–70 (Crises)', 'KT 3 · 1970–91 (Détente to End)'],
  p4KtOfYear: (d) => {
    const s = String(d);
    const m4 = s.match(/\d{4}/);
    const m2 = s.match(/(\d{2})(?!\d)/g);
    const yr = m4 ? parseInt(m4[0], 10) : 1900 + parseInt((m2 && m2[m2.length - 1]) || '41', 10);
    return yr <= 1957 ? 1 : yr <= 1969 ? 2 : 3;
  },
  p5SpecSub: 'Independent wording aligned to Edexcel 1HI0/P4 (2026+)',

  treatiesRunTitle: 'Summits, Treaties & Doctrines',
  treatiesRunSub: '1943–1991 Reference',
  treatiesHeading: '14 Essential Superpower Summits, Treaties & Doctrines',
  treatiesSub: 'Quote exact years and terms in Paper 2P answers to push straight into Grade 7–9 precision.',
  treatiesCol1: 'Agreement / Summit',
  treatiesHook:
    '<b>EXAM MEMORY HOOK — DON&rsquo;T MIX THESE UP:</b> <b>Cominform (Sep 1947)</b> = political control. &nbsp;&middot;&nbsp; <b>Comecon (Jan 1949)</b> = trade bloc. &nbsp;&middot;&nbsp; <b>SALT 1 (1972)</b> = froze launchers (not MIRVs). &nbsp;&middot;&nbsp; <b>INF (1987)</b> = destroyed 2,600+ live missiles.',
  whosWhoKicker: '16 Key Individuals Across 1941–1991',
  whosWhoRunLeft: '<b>Who&rsquo;s Who Portrait Gallery</b>',
  whosWhoRunSub: ['KT 1–2 Key Figures (1–8)', 'KT 2–3 Key Figures (9–16)'],
  whosWhoTitles: ['Who’s Who: Origins, Containment & Crises (1941–63)', 'Who’s Who: Cuba, Prague, Détente & Collapse (1959–91)'],
  finalRecallColLabel: 'FINAL 1-SENTENCE JUDGEMENT (1941–91)',
  quizMixedTitle: 'Synoptic Mixed Challenge (1941–1991)',
  quizKeyLabels: [
    'KT 1 · Origins of Cold War (1941–58)',
    'KT 2 · Cold War Crises (1958–70)',
    'KT 3 · End of Cold War (1970–91)',
    'Synoptic Mixed Challenge (1941–91)',
  ],
  patchQuizSections: (quizSections4) => {
    const curl = (str) => String(str || '').replace(/"([^"]+)"/g, '“$1”');
    for (const sec of (quizSections4 || [])) {
      for (const q of (sec.questions || [])) {
        if (q.q) q.q = curl(q.q);
        if (q.a) q.a = curl(q.a);
      }
    }
  },
  quizPatches: {
    4: {
      keywords: ['Eastern European buffer zone', 'Soviet atomic bomb'],
    },
    14: {
      q: 'How did Western economic zone mergers between 1947 and 1949 deepen Germany’s political division?',
      a: 'Merging zones into Bizonia and Trizonia sparked the Berlin Blockade and led to separate states (FRG and GDR).',
      keywords: ['Bizonia', 'Trizonia', 'Berlin Blockade', 'FRG', 'GDR'],
    },
    16: {
      keywords: ['ÁVH', 'one-party rule', 'free elections'],
    },
    18: {
      keywords: ['sawed it down', 'empty boots'],
    },
    19: {
      keywords: ['Kremlin hawks', 'Mao Zedong'],
    },
    20: {
      keywords: ['Warsaw Pact', 'defensive shield'],
    },
    22: {
      keywords: ['refugee', '“brain drain”'],
    },
    29: {
      keywords: ['US Jupiter missiles from Turkey'],
    },
    31: {
      q: 'Which political right was restored in spring 1968 that alarmed Moscow most?',
      a: 'Ending press, radio, and TV censorship.',
      keywords: ['censorship'],
    },
    32: {
      q: 'What famous slogan summed up Czechoslovakia’s 1968 Prague Spring reform goal?',
      a: '“Socialism with a human face.”',
      keywords: ['Socialism with a human face'],
    },
    33: {
      q: 'Why did Dubček promise in 1968 that Czechoslovakia would NOT leave the Warsaw Pact?',
      a: 'He remembered Soviet tanks crushing Imre Nagy in Hungary in 1956.',
      keywords: ['Imre Nagy', 'Hungary', '1956'],
    },
    34: {
      q: 'Why did Soviet leaders initially tolerate a change of Communist leadership in Prague in January 1968?',
      a: 'Brezhnev hoped a gentle face would calm the streets while staying loyal to communism.',
      keywords: ['gentle face', 'calm the streets', 'loyal to communism'],
    },
    35: {
      q: 'How did Dubček’s domestic media freedoms unintentionally undermine his efforts to reassure Kremlin leaders?',
      a: 'Live TV shows and radical calls for change alarmed Moscow despite Dubček’s alliance promises.',
      keywords: ['Live TV', 'radical calls', 'alarmed Moscow'],
    },
    36: {
      keywords: ['Brezhnev Doctrine', 'invading China'],
    },
    37: {
      q: 'Why did Soviet leaders decide to invade Czechoslovakia in August 1968 despite Dubček’s promise to stay in the Warsaw Pact?',
      a: 'Dubček would never restore press bans or silence anti-Soviet critics.',
      keywords: ['press bans', 'silence anti-Soviet critics'],
    },
    38: {
      q: 'How did ordinary Czechoslovaks respond to Dubček’s call for peaceful passive resistance in August 1968?',
      a: 'Painting out road signs, spinning arrows back towards Moscow, and running secret radio.',
      keywords: ['road signs', 'arrows', 'secret radio'],
    },
    44: {
      q: 'Which strategic fear since the 1962 Cuban Missile Crisis pushed both superpowers towards Détente in the early 1970s?',
      a: 'Mutually Assured Destruction (MAD).',
      keywords: ['Mutually Assured Destruction', 'MAD'],
    },
    58: {
      q: 'On what date did Mikhail Gorbachev resign, signalling the end of the Soviet Union?',
      a: '25 December 1991 (USSR formally dissolved on 26 December 1991).',
      keywords: ['25 December 1991'],
    },
    61: {
      q: 'How did the Soviet economic system differ fundamentally from American capitalism?',
      a: 'US capitalism relied on private business; Soviet communism used state-owned farms and factories.',
      keywords: ['private business', 'state-owned'],
    },
    66: {
      q: 'What vital supplies did Allied transport planes fly into West Berlin around the clock in 1948–49?',
      a: 'Coal, food, flour, and medicine (up to 13,000 tonnes daily).',
      keywords: ['Coal', 'food', 'medicine', '13,000 tonnes'],
    },
    73: {
      q: 'Which five Warsaw Pact states backed the August 1968 invasion of Czechoslovakia (Operation Danube)?',
      a: 'USSR, Poland, Hungary, Bulgaria, and East Germany (GDR).',
      keywords: ['USSR', 'Poland', 'Hungary', 'Bulgaria', 'East Germany'],
    },
    77: {
      q: 'Who overthrew Nur Muhammad Taraki in September 1979 (and soon had him murdered), alarming Leonid Brezhnev?',
      a: 'Hafizullah Amin.',
      keywords: ['Hafizullah Amin'],
    },
  },
  examHeaderRight: 'For Edexcel 1HI0/P4 (2026+)',
  examSelfCheckScope: '1941–91 only (0 Korea/Vietnam)',
  examUpgradeHtml:
    '<b>KT 3.2:</b> <i>Basic:</i> &ldquo;Reagan announced Star Wars in 1983.&rdquo; &rarr; <b>Grade 8–9:</b> &ldquo;Announcing SDI in March 1983 bypassed the 1972 ABM Treaty with proposed orbital lasers. <b>This meant that</b> the USSR, already spending 25% of GDP on defence and lagging in microchips, faced economic exhaustion that pushed Gorbachev towards arms cuts.&rdquo;',
  examClockTitle: '55-Minute Paper 2P Exam Clock',
  examClockSub: 'Then switch straight to your British Depth paper (55 mins) · Stop at Dec 1991',
  provLegalNote:
    '<b>Cartographic &amp; Legal Note:</b> All 8 interleaved maps (pp. 8, 10, 12, 17, 19, 23, 27, 31), the extracted 1948–49 air-corridors inset (p. 13), and the three analytical data graphics (1941–49 Escalation Graph p. 13, Nuclear Stockpile Curve p. 29 &amp; Tension Wave p. 33) are original HistoryStep vector graphics generated from Natural Earth public-domain coastlines and verified historical data. 2D faithful archival scans are verified under <i>THJ Systems Ltd v Sheridan</i> [2023] EWCA Civ 1354 &amp; applicable UK/US public-domain terms. Complete accession IDs &amp; URLs are held in HistoryStep&rsquo;s digital rights register at <b>historystep.co.uk</b>.',
  p79AudioText: 'Stream all 12 British two-voice revision recaps — ideal for recalling key facts out loud without looking at the page.',
  p79Card3Title: 'Guided Visual Tours',
  p79Card3Text: 'Listen to British historians walk through contextual archival photographs, speeches, maps, and museum plates.',
  p79Card5Text: 'Practise Q1–Q3 exam stems, check consequence, narrative and importance chains, and review browser-private Grade 8–9 model feedback.',
  p79SeriesList: 'Conflict in the Middle East (1HI0/P5) · Medicine in Britain (1HI0/11) · Weimar & Nazi Germany (1HI0/31) · Early Elizabethan England (1HI0/B4) · Crime & Punishment (1HI0/10).',
  p80Tiles: [
    ['12', 'Examined Visual Pages'],
    ['8', 'Full-Colour Atlas Maps'],
    ['12', 'Facing Recall Spreads'],
    ['80+5', 'Quiz Qs + Exam Models'],
  ],
  p80RightsNote: (assetCount, provPg) =>
    `<b>Archival Rights &amp; Provenance:</b> Zero AI-generated artwork; zero external raster maps; ${assetCount} verified archive assets listed on p.&nbsp;${provPg}.`,
  p80Disclaimer:
    '<b>Board Disclaimer:</b> Aligned to Pearson Edexcel GCSE (9–1) History Paper 2, Option P4 (1HI0/P4), 2026+ revised assessment model. Independent publication; not endorsed by or affiliated with Pearson Education Ltd.',
  bannedExtra: [
    ['Korean War Essay Drift', 'korean\\s+war\\s+essay|inchon|panmunjom', 'i'],
    ['Complete Course Claim', 'complete\\s+course', 'i'],
  ],
  previewShotPages: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 62, 63, 64, 65, 66, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90],

  // EXACT 86-page sequence: pp. 6–31 (26p) + pp. 32–37 (6p ref) = 32p -> Part 2 starts p. 38 (Verso!) -> 38–61 -> 62–71 Quiz/Key -> 72–79 Mock & 5 Models -> 80–83 Timeline -> 84–86 Back!
  part1Sequence: [
    { kind: 'ctx' },                          // p. 6  (V)
    { kind: 'topic', id: 'lesson_1' },        // p. 7  (R)
    { kind: 'map', num: 1 },                  // p. 8  (V) 1945 Four Zones
    { kind: 'topic', id: 'lesson_2' },        // p. 9  (R)
    { kind: 'map', num: 2 },                  // p. 10 (V) 1946–49 Iron Curtain
    { kind: 'topic', id: 'lesson_3' },        // p. 11 (R)
    { kind: 'map', num: 3 },                  // p. 12 (V) 1955 NATO vs Warsaw Pact
    { kind: 'custom', key: 'berlin_airlift', ktNum: 1, runLeft: 'Deep Dive 1 · Berlin Blockade & Airlift', runRight: 'June 1948 – May 1949' }, // p. 13 (R)
    { kind: 'topic', id: 'lesson_4' },        // p. 14 (V) Hungary 1956
    { kind: 'custom', key: 'hungary_vs_prague', ktNum: 2, runLeft: 'Crisis Comparison · 1956 vs 1968', runRight: 'Hungary & Prague' }, // p. 15 (R)
    { kind: 'topic', id: 'lesson_5' },        // p. 16 (V) Berlin Wall 1958–63
    { kind: 'map', num: 4 },                  // p. 17 (R) FACING! 1961 Wall
    { kind: 'topic', id: 'lesson_6' },        // p. 18 (V) Cuba 1959–62
    { kind: 'map', num: 5 },                  // p. 19 (R) FACING! 1962 Missile Crisis
    { kind: 'custom', key: 'thirteen_days', ktNum: 2, runLeft: 'Deep Dive 2 · The Thirteen Days', runRight: 'Oct 1962' }, // p. 20 (V)
    { kind: 'topic', id: 'lesson_7' },        // p. 21 (R) Prague Spring 1968
    { kind: 'topic', id: 'lesson_8' },        // p. 22 (V) Invasion & Brezhnev Doctrine
    { kind: 'map', num: 6 },                  // p. 23 (R) FACING! 1968 Invasion
    { kind: 'topic', id: 'lesson_9' },        // p. 24 (V) Détente & Helsinki
    { kind: 'custom', key: 'detente_helsinki', ktNum: 3, runLeft: 'Visual Focus · 1970s Détente & Helsinki', runRight: 'SALT 1, 3 Baskets & SALT 2' }, // p. 25 (R)
    { kind: 'topic', id: 'lesson_10' },       // p. 26 (V) Afghanistan & Second CW
    { kind: 'map', num: 7 },                  // p. 27 (R) FACING! 1979 Afghanistan
    { kind: 'topic', id: 'lesson_11' },       // p. 28 (V) Gorbachev & Summits
    { kind: 'custom', key: 'arms_sdi', ktNum: 3, runLeft: 'Deep Dive 3 · Arms Control & SDI', runRight: '1945–1987' }, // p. 29 (R)
    { kind: 'topic', id: 'lesson_12' },       // p. 30 (V) Fall of Wall & USSR
    { kind: 'map', num: 8 },                  // p. 31 (R) FACING! 1989–91 Collapse
  ],
  refSequence: [
    { kind: 'treaties' },                     // p. 32 (V)
    { kind: 'custom', key: 'leaders_wave', ktNum: 1, runLeft: 'Leaders Matrix & Tension Wave', runRight: '1941–1991 Overview' }, // p. 33 (R)
    { kind: 'custom', key: 'domino_1989', ktNum: 3, runLeft: '1989–91 Domino Collapse Tracker', runRight: 'Country-by-Country' }, // p. 34 (V)
    { kind: 'custom', key: 'trap_buster', ktNum: 2, runLeft: 'Examiner Trap Buster & Firewall', runRight: 'Zero Easy Errors' }, // p. 35 (R)
    { kind: 'whos-who', pIdx: 0 },            // p. 36 (V)
    { kind: 'whos-who', pIdx: 1 },            // p. 37 (R)
  ],
  renderCustomPage: renderColdWarCustomPage,

  // 40-Event Colour Master Timeline (p. 4)
  // p. 4 v2 Colour Spine: gold-star turning points (must match timeline dates exactly)
  p4Stars: ['Mar 1947', 'Jun 1948', 'Oct–Nov 56', '13 Aug 61', 'Oct 1962', 'May 1972', 'Dec 1979', '1989–91'],
  timeline: [
    ['Nov 1917', 'Bolshevik Revolution creates Soviet state'],
    ['1918–20', 'Allies back anti-Bolshevik Whites in civil war'],
    ['Aug 1939', 'Nazi–Soviet Pact shocks Britain & France'],
    ['Jun 1941', 'Hitler invades USSR; Grand Alliance formed'],
    ['Nov 1943', 'Tehran Conference backs Second Front & UN'],
    ['Feb 1945', 'Yalta: 4 Allied zones & Poland dispute'],
    ['Jul–Aug 45', 'Potsdam clash; US atomic bombs hit Japan'],
    ['Feb/Sep 46', 'Long & Novikov telegrams harden distrust'],
    ['Mar 1946', 'Churchill “Iron Curtain” speech in Fulton'],
    ['Mar 1947', 'Truman Doctrine ($400m Greece & Turkey)'],
    ['Jun 1947', 'Marshall Plan offered ($13bn+ to West)'],
    ['Sep 1947', 'Cominform founded; Tito expelled (1948)'],
    ['Feb 1948', 'Communist coup in Czechoslovakia'],
    ['Jun 1948', 'Berlin Blockade begins; Airlift launched'],
    ['Jan 1949', 'Comecon founded to tie Eastern trade'],
    ['Apr 1949', 'NATO signed by 12 Western nations'],
    ['May 1949', 'Blockade lifted; FRG formed (GDR Oct 49)'],
    ['Aug 1949', 'First Soviet atomic bomb test (RDS-1)'],
    ['1952–53', 'US & USSR test hydrogen bombs'],
    ['May 1955', 'FRG joins NATO; Warsaw Pact created'],
    ['Feb 1956', 'Khrushchev’s “Secret Speech” denounces Stalin'],
    ['Oct–Nov 56', 'Hungarian Uprising crushed; 200k flee'],
    ['Nov 1958', 'Khrushchev issues Berlin ultimatum (6 months)'],
    ['1959–61', 'Geneva, Camp David, U-2, Paris & Vienna'],
    ['Jan 1959', 'Cuban Revolution brings Castro to power'],
    ['Apr 1961', 'Bay of Pigs invasion fails in 72 hours'],
    ['13 Aug 61', 'Berlin Wall built; Checkpoint Charlie (Oct)'],
    ['Oct 1962', 'Cuban Missile Crisis — 13 days near war'],
    ['Jun 1963', 'Moscow Hotline & JFK “Ich bin ein Berliner”'],
    ['Aug 1963', 'Limited Test Ban Treaty signed'],
    ['1967–68', 'Outer Space Treaty & NPT signed'],
    ['Jan–Aug 68', 'Prague Spring crushed; Brezhnev Doctrine'],
    ['May 1972', 'SALT 1 & ABM Treaty signed in Moscow'],
    ['Aug 1975', 'Helsinki Accords (35 nations, 3 Baskets)'],
    ['Jun 1979', 'SALT 2 signed (later left unratified)'],
    ['Dec 1979', 'Soviet Union invades Afghanistan'],
    ['Jan 1980', 'Carter Doctrine & Moscow Olympic boycott'],
    ['Mar 1983', 'Reagan “Evil Empire” & SDI (“Star Wars”)'],
    ['1985–87', 'Geneva, Reykjavik & INF Treaty (Dec 87)'],
    ['1989–91', 'Berlin Wall falls (89); USSR ends (Dec 91)'],
  ],

  // 9-Subtopic Official Edexcel 1HI0/P4 Coverage Grid (p. 5)
  specCoverage: [
    {
      ktNum: 1,
      items: [
        { code: '1.1', title: 'Early Tension (1941–46)', summary: 'Grand Alliance, Tehran, Yalta & Potsdam, ideological differences, attitudes of Stalin, Truman & Churchill, atomic bomb, Long & Novikov telegrams & satellite states.', revPages: 'pp. 7–10', blurtPages: 'pp. 40–43' },
        { code: '1.2', title: 'Development of Cold War (1947–49)', summary: 'Truman Doctrine & Marshall Plan (1947), Cominform (47), Comecon (49), NATO (49), Berlin zones, Blockade & Airlift (48–49) & creation of FRG & GDR.', revPages: 'pp. 9–13', blurtPages: 'pp. 42–45' },
        { code: '1.3', title: 'Cold War Intensifies (1949–56)', summary: 'Nuclear arms race, Warsaw Pact (1955), events of the 1956 Hungarian Uprising, Khrushchev’s response & international reaction to the Soviet invasion.', revPages: 'pp. 11–15', blurtPages: 'pp. 44–47' },
      ],
    },
    {
      ktNum: 2,
      items: [
        { code: '2.1', title: 'Increased Tension (1958–68)', summary: 'Berlin refugee problem, 1958 ultimatum, 1959–61 summits, Cuban Revolution, US refusal to recognise Castro, USSR ties, Bay of Pigs & Prague Spring.', revPages: 'pp. 16–21', blurtPages: 'pp. 48–53' },
        { code: '2.2', title: 'Cold War Crises (1961–68)', summary: 'Construction of the Berlin Wall (1961), events of the Cuban Missile Crisis (Oct 1962), Brezhnev Doctrine & restored Soviet control in Czechoslovakia.', revPages: 'pp. 16–23', blurtPages: 'pp. 48–55' },
        { code: '2.3', title: 'Reaction to Crisis (1961–70)', summary: 'Impact of Berlin Wall & JFK’s 1963 visit; Cuba consequences (hotline), Limited Test Ban (63), Outer Space (67), NPT (68) & reaction to Prague invasion.', revPages: 'pp. 16–23', blurtPages: 'pp. 48–55' },
      ],
    },
    {
      ktNum: 3,
      items: [
        { code: '3.1', title: '1970s Détente', summary: 'Détente & attempts to reduce superpower tensions in the 1970s; significance of SALT 1 (1972), the Helsinki Accords (1975) & SALT 2 (1979).', revPages: 'pp. 24–25', blurtPages: 'pp. 56–57' },
        { code: '3.2', title: 'Second Cold War (1979–88)', summary: 'Soviet invasion of Afghanistan, Carter Doctrine, Olympic boycotts (1980/84), Reagan’s Second Cold War, Strategic Defence Initiative (SDI) & Reagan–Gorbachev talks.', revPages: 'pp. 26–29', blurtPages: 'pp. 58–61' },
        { code: '3.3', title: 'Collapse of Soviet Control (1985–91)', summary: 'Gorbachev’s ‘new thinking’, loosening Soviet grip on Eastern Europe, fall of the Berlin Wall (1989) & collapse of the Soviet Union bringing the end of the Warsaw Pact (1991).', revPages: 'pp. 30–34', blurtPages: 'pp. 62–63' },
      ],
    },
  ],

  // 8 Original Landscape `d3-geo` Natural Earth SVG Maps with DK/Oxford Photo Companions!
  atlasMaps: [
    {
      num: 1,
      ktNum: 1,
      pageNo: 8,
      topicId: 'lesson_1',
      badge: 'ATLAS MAP 1 · 1945',
      title: 'Allied Division of Germany & Four-Sector Berlin (1945)',
      src: 'images/gcse_cold_war/kt1/cw_map_l1_germany_berlin_four_zones_1945.svg',
      backPg: 7,
      backLabel: 'KT 1.1 (p. 7)',
      htmlLegend: [
        ['<svg viewBox="0 0 22 18"><rect x="1" y="2" width="20" height="14" rx="2" fill="#bfdbfe" stroke="#1d4ed8" stroke-width="1.4"/></svg>', 'British Zone (North-West)', 'Ruhr industry, Hamburg & Kiel'],
        ['<svg viewBox="0 0 22 18"><rect x="1" y="2" width="20" height="14" rx="2" fill="#dbeafe" stroke="#0369a1" stroke-width="1.4"/></svg>', 'US Zone (South & Bremen)', 'Bavaria, Hesse, N. BW & Bremen port'],
        ['<svg viewBox="0 0 22 18"><rect x="1" y="2" width="20" height="14" rx="2" fill="#e0e7ff" stroke="#4338ca" stroke-width="1.4"/></svg>', 'French Zone (South-West)', 'Rhineland, Saar & S. Baden (Yalta)'],
        ['<svg viewBox="0 0 22 18"><rect x="1" y="2" width="20" height="14" rx="2" fill="#fecdd3" stroke="#be123c" stroke-width="1.4"/></svg>', 'Soviet Zone (East / SBZ)', 'Surrounds 4-Sector Berlin (100 mi)'],
        ['<svg viewBox="0 0 22 18"><line x1="1" y1="5" x2="21" y2="5" stroke="#d97706" stroke-width="2.6" stroke-dasharray="5,2.5"/><rect x="1" y="10" width="20" height="7" rx="1.5" fill="#fef3c7" stroke="#d97706" stroke-width="1"/></svg>', 'Oder–Neisse Line (1945)', 'Poland shifted west at Potsdam'],
      ],
      takeaway: 'Yalta and Potsdam split Germany and Berlin into four zones — trapping Western-controlled West Berlin 100 miles inside the Soviet Zone, setting up both the 1948–49 Blockade and 1961 Wall.',
      companion: {
        photo: { src: 'images/cold_war/yalta_conference_1945.jpg', cap: '**Yalta Conference (Feb 1945):** Churchill, Roosevelt & Stalin agreed Germany’s four occupation zones.' },
        steps: [
          ['Feb 1945', 'Yalta agreed **4 zones** across Germany and Berlin plus free-election pledges for Eastern Europe.'],
          ['Jul 1945', 'Potsdam shifted **Poland west** to the Oder–Neisse Line and argued over Soviet reparations.'],
          ['Aug 1945', 'US **atomic monopoly** deepened mistrust — setting up Cold War rivalry after WW2 ended.'],
        ],
        pinsTitle: 'Key Map Locations',
        pins: ['**Berlin inset:** Four Allied sectors governed jointly inside the Soviet Zone.', '**Oder–Neisse Line:** Germany lost land east of the river to Poland.', '**Ruhr (British Zone):** Industrial heartland fuelling Soviet fears of German recovery.'],
        quickCheck: ['Locate West Berlin 100 miles inside the Soviet Zone — with written rights only for air corridors (not road/rail).', 'Do not say Germany was split into two states in 1945 — FRG & GDR came in 1949.'],
      },
    },
    {
      num: 2,
      ktNum: 1,
      pageNo: 10,
      topicId: 'lesson_2',
      badge: 'ATLAS MAP 2 · 1946–49',
      title: 'The Iron Curtain, Marshall Plan & Satellite States (1946–49)',
      src: 'images/gcse_cold_war/kt1/cw_map_l2_iron_curtain_satellites_1948.svg',
      backPg: 9,
      backLabel: 'KT 1.2 (p. 9)',
      htmlLegend: [
        ['<svg viewBox="0 0 22 18"><rect x="1" y="2" width="20" height="14" rx="2" fill="#dbeafe" stroke="#64748b" stroke-width="1.2"/></svg>', 'Marshall Plan (1948 · $13bn+)', '16 Western European ERP recipients'],
        ['<svg viewBox="0 0 22 18"><rect x="1" y="2" width="20" height="14" rx="2" fill="#99f6e4" stroke="#0f766e" stroke-width="1.3"/></svg>', 'Truman Doctrine (Mar 1947)', '$400m US aid to Greece & Turkey'],
        ['<svg viewBox="0 0 22 18"><rect x="1" y="2" width="20" height="14" rx="2" fill="#fde68a" stroke="#b45309" stroke-width="1.3"/></svg>', 'Soviet Satellite States (1945–49)', 'Cominform (1947) & Comecon (1949)'],
        ['<svg viewBox="0 0 22 18"><rect x="1" y="2" width="20" height="14" rx="2" fill="#e9d5ff" stroke="#6b21a8" stroke-width="1.3"/></svg>', 'Yugoslavia (Tito Split, Jun 48)', 'Expelled from Cominform by Stalin'],
        ['<svg viewBox="0 0 22 18"><line x1="1" y1="5" x2="21" y2="5" stroke="#dc2626" stroke-width="2.6" stroke-dasharray="5,2.5"/><rect x="1" y="10" width="20" height="7" rx="1.5" fill="#ffe4e6" stroke="#be123c" stroke-width="1"/></svg>', 'Iron Curtain (Mar 1946)', 'Stettin–Trieste line & USSR'],
      ],
      takeaway: 'Between 1946 and 1949, US dollars (Truman Doctrine & Marshall Plan) and Soviet control (Cominform, Comecon & satellite states) split Europe economically and politically.',
      companion: {
        photo: { src: 'images/ks3_cold_war/cw_l3_b1_marshall_plan_germany_nara_541691.jpg', cap: '**Marshall Plan Aid, West Berlin (1948–50):** West Berliners clearing war rubble beneath a “Marshall Plan Help” billboard.' },
        steps: [
          ['1946–47', 'Stalin built loyal **satellite states** from Poland to Bulgaria behind the Red Army.'],
          ['Mar–Jun 47', '**Truman Doctrine** ($400m Greece/Turkey) & **Marshall Plan** ($13bn+ to 16 states).'],
          ['1947–49', 'Moscow countered with **Cominform (47)**, Tito’s expulsion (48) & **Comecon (49)**.'],
        ],
        pinsTitle: 'Key Map Locations',
        pins: ['**Stettin–Trieste line:** Churchill’s “Iron Curtain” split Europe north to south.', '**Greece & Turkey:** First Truman Doctrine recipients stopping Soviet expansion.', '**Yugoslavia (purple):** Tito defied Stalin and was expelled from Cominform (1948).'],
        quickCheck: ['Compare the teal Truman states with amber Soviet satellite states.', 'Never confuse Cominform (political, 1947) with Comecon (trade, 1949).'],
      },
    },
    {
      num: 3,
      ktNum: 1,
      pageNo: 12,
      topicId: 'lesson_3',
      badge: 'ATLAS MAP 3 · 1949–55',
      title: 'NATO (1949–55), Rearmed West Germany & Warsaw Pact (1955)',
      src: 'images/gcse_cold_war/kt1/cw_map_l3_nato_vs_warsaw_pact_1955.svg',
      backPg: 11,
      backLabel: 'KT 1.3 (p. 11)',
      htmlLegend: [
        ['<svg viewBox="0 0 22 18"><rect x="1" y="2" width="20" height="14" rx="2" fill="#dbeafe" stroke="#1e40af" stroke-width="1.3"/></svg>', 'NATO Members (1949–52)', 'USA, Can., W. Europe + Greece/Turkey'],
        ['<svg viewBox="0 0 22 18"><defs><pattern id="leg-frg-h" width="6" height="6" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#bfdbfe"/><line x1="0" y1="0" x2="0" y2="6" stroke="#1d4ed8" stroke-width="2" stroke-opacity="0.55"/></pattern></defs><rect x="1" y="2" width="20" height="14" rx="2" fill="url(#leg-frg-h)" stroke="#1d4ed8" stroke-width="1.3"/></svg>', 'West Germany Joins NATO', 'Rearmed FRG admitted (May 1955)'],
        ['<svg viewBox="0 0 22 18"><rect x="1" y="2" width="20" height="14" rx="2" fill="#fda4af" stroke="#9f1239" stroke-width="1.3"/></svg>', 'Warsaw Pact Satellites (7)', 'Signed 14 May 1955 in Warsaw'],
        ['<svg viewBox="0 0 22 18"><rect x="1" y="2" width="20" height="14" rx="2" fill="#fecdd3" stroke="#9f1239" stroke-width="1.3"/></svg>', 'Soviet Union (USSR)', 'Unified Warsaw Pact command'],
        ['<svg viewBox="0 0 22 18"><line x1="1" y1="5" x2="21" y2="5" stroke="#dc2626" stroke-width="2.6" stroke-dasharray="5,2.5"/><rect x="1" y="10" width="20" height="7" rx="1.5" fill="#ece7dc" stroke="#94a3b8" stroke-width="1"/></svg>', 'Iron Curtain (dashed red)', 'Beige: Neutral (Austria, Swed., Yugo.)'],
      ],
      takeaway: 'Following the Berlin Blockade (1948–49), NATO (April 1949) and the Warsaw Pact (May 1955) turned Europe’s political divide into two rival armed alliances facing each other in Germany.',
      companion: {
        photo: { src: 'images/gcse_cold_war/truman_signing_nato_1949.jpg', cap: '**NATO Signed (4 Apr 1949):** US Secretary of State Dean Acheson signs the collective-defence pact in Washington as President Truman looks on.' },
        steps: [
          ['Apr 1949', '12 Western nations formed **NATO** under Article 5 collective defence.'],
          ['May/Oct 49', '**FRG (West)** & **GDR (East)** locked Germany into two rival sovereign states.'],
          ['May 1955', 'West Germany joined NATO — triggering the **Warsaw Pact** days later.'],
        ],
        pinsTitle: 'Key Map Locations',
        pins: ['**Hatched West Germany:** Rearmed NATO member (1955) that alarmed Moscow.', '**Warsaw (14 May 1955):** Unified Soviet military command over 7 allies.', '**Austria (beige):** Signed 1955 neutral treaty — what Nagy wanted for Hungary.'],
        quickCheck: ['Count which rival alliance states face each other across the Central European frontline (FRG, GDR, Czechoslovakia).', 'NATO came first (1949) after Berlin; Warsaw Pact followed (1955) after FRG joined.'],
      },
    },
    {
      num: 4,
      ktNum: 2,
      pageNo: 17,
      topicId: 'lesson_5',
      badge: 'ATLAS MAP 4 · 1961',
      title: 'Divided Berlin & Construction of the Berlin Wall (1961)',
      src: 'images/gcse_cold_war/kt2/cw_map_l5_berlin_wall_sectors_1961.svg',
      backPg: 16,
      backLabel: 'KT 2.1 (p. 16)',
      htmlLegend: [
        ['<svg viewBox="0 0 22 18"><line x1="1" y1="9" x2="21" y2="9" stroke="#fef08a" stroke-width="7"/><line x1="1" y1="9" x2="21" y2="9" stroke="#991b1b" stroke-width="3.6"/></svg>', 'Inner-City Sector Wall (43 km)', 'Cut streets & rail across Berlin (Aug 61)'],
        ['<svg viewBox="0 0 22 18"><line x1="1" y1="9" x2="21" y2="9" stroke="#dc2626" stroke-width="3.2"/><line x1="1" y1="9" x2="21" y2="9" stroke="#450a0a" stroke-width="5.2" stroke-dasharray="2,4.5"/></svg>', 'Outer GDR Wall Ring (112 km)', '155 km total ring sealing West Berlin'],
        ['<svg viewBox="0 0 22 18"><rect x="1" y="2" width="6.7" height="14" fill="#c7d2fe"/><rect x="7.7" y="2" width="6.7" height="14" fill="#bae6fd"/><rect x="14.3" y="2" width="6.7" height="14" fill="#93c5fd"/><rect x="1" y="2" width="20" height="14" rx="2" fill="none" stroke="#1d4ed8" stroke-width="1.3"/></svg>', 'West Berlin (Fr. / Br. / US)', 'Capitalist “Window” inside GDR'],
        ['<svg viewBox="0 0 22 18"><rect x="1" y="2" width="20" height="14" rx="2" fill="#fecdd3" stroke="#be123c" stroke-width="1.3"/></svg>', 'Soviet Sector (East Berlin)', 'GDR capital under Ulbricht & Stasi'],
        ['<svg viewBox="0 0 22 18"><rect x="1" y="2" width="20" height="14" rx="2" fill="#fed7aa" stroke="#ea580c" stroke-width="1.2"/></svg>', 'Surrounding GDR (1949–61)', 'Border sealed to halt skilled refugee drain'],
      ],
      takeaway: 'The 155 km Berlin Wall sealed 2.7–3 million East Germans’ main escape route in August 1961 — ending Khrushchev’s immediate war threat while creating communism’s starkest symbol of oppression.',
      companion: {
        photo: { src: 'images/gcse_cold_war/checkpoint_charlie_tanks_1961.jpg', cap: '**Checkpoint Charlie (Oct 1961):** US & Soviet tanks stood 100 metres apart in divided Berlin.' },
        steps: [
          ['1949–61', '**2.7m+ East Germans** escaped through open West Berlin (“brain drain”).'],
          ['13 Aug 61', 'GDR troops strung wire & slabs overnight: **43 km inner wall**, **155 km ring**.'],
          ['Oct 61–63', 'Checkpoint Charlie standoff eased; **JFK visited West Berlin (Jun 1963)**.'],
        ],
        pinsTitle: 'Key Map Locations',
        pins: ['**Brandenburg Gate:** Sealed 13 Aug 1961 — iconic symbol of division.', '**Checkpoint Charlie:** Site of the Oct 1961 US–Soviet tank standoff.', '**Rathaus Schöneberg:** Where JFK spoke “Ich bin ein Berliner” (Jun 1963).'],
        quickCheck: ['Trace the full 155 km outer ring surrounding ALL of West Berlin (not just one street!).', 'Remember: the Wall kept East Germans IN — it did NOT block Allied air access.'],
      },
    },
    {
      num: 5,
      ktNum: 2,
      pageNo: 19,
      topicId: 'lesson_6',
      badge: 'ATLAS MAP 5 · OCT 1962',
      title: 'The Cuban Missile Crisis: Ranges & US Quarantine (Oct 1962)',
      src: 'images/gcse_cold_war/kt2/cw_map_l6_cuban_missile_crisis_ranges_1962.svg',
      backPg: 18,
      backLabel: 'KT 2.2 (p. 18)',
      htmlLegend: [
        ['<svg viewBox="0 0 22 18"><rect x="1" y="2" width="20" height="14" rx="2" fill="#fecdd3" stroke="#be123c" stroke-width="1.3"/></svg>', 'Cuba & Missile Sites (1962)', 'San Cristóbal U-2 discovery (14 Oct)'],
        ['<svg viewBox="0 0 22 18"><line x1="1" y1="9" x2="21" y2="9" stroke="#dc2626" stroke-width="2.6" stroke-dasharray="5,2.5"/></svg>', 'SS-4 MRBM (~1,100 NM)', 'Hits Miami, Atlanta & Washington, D.C.'],
        ['<svg viewBox="0 0 22 18"><line x1="1" y1="9" x2="21" y2="9" stroke="#991b1b" stroke-width="2.4" stroke-dasharray="7,2.5,2,2.5"/></svg>', 'SS-5 IRBM (~2,200 NM)', 'Reaches NY, Chicago & Omaha SAC'],
        ['<svg viewBox="0 0 22 18"><line x1="1" y1="9" x2="21" y2="9" stroke="#1d4ed8" stroke-width="3.2" stroke-dasharray="6,3.5"/></svg>', 'US Naval Quarantine (24 Oct)', '500-nautical-mile warship barrier'],
        ['<svg viewBox="0 0 22 18"><line x1="1" y1="9" x2="21" y2="9" stroke="#be123c" stroke-width="2.8"/></svg>', 'Soviet Ships Turn Back', '24 Oct convoy halt at quarantine line'],
      ],
      takeaway: 'Medium- and intermediate-range Soviet missiles placed just 90 miles from Florida threatened major US cities in minutes — sparking a 500-mile US naval quarantine and secret Turkey swap.',
      companion: {
        photo: { src: 'images/cold_war/u2_cuba_missile_site_1962.jpg', cropBox: [0, 0, 0.91, 1], cap: '**U-2 Aerial Photo (14 Oct 1962):** Declassified spy image exposing San Cristóbal missile pads.' },
        steps: [
          ['14–17 Oct', 'U-2 flights discovered **SS-4** (1,100 NM) & **SS-5** (2,200 NM) launch sites.'],
          ['22–24 Oct', 'JFK ordered **500-mile naval quarantine**; Soviet ships turned back.'],
          ['28 Oct 62', 'Public non-invasion pledge + **secret Turkey Jupiter swap** ended crisis.'],
        ],
        pinsTitle: 'Key Map Locations',
        pins: ['**SS-4 inner ring:** Hits Washington, D.C., Miami & Atlanta in ~15 mins.', '**SS-5 outer ring:** Covers nearly all mainland USA (including Omaha SAC HQ).', '**500-mile quarantine arc:** Where Soviet ships halted on 24 Oct.'],
        quickCheck: ['Spot the Bay of Pigs (Apr 1961) southeast of San Cristóbal on Cuba’s coast.', 'Always call it a “quarantine” (avoiding formal war declaration), not a “blockade”.'],
      },
    },
    {
      num: 6,
      ktNum: 2,
      pageNo: 23,
      topicId: 'lesson_8',
      badge: 'ATLAS MAP 6 · AUG 1968',
      title: 'Prague Spring & Warsaw Pact Invasion (August 1968)',
      src: 'images/gcse_cold_war/kt2/cw_map_l8_warsaw_pact_invasion_czechoslovakia_1968.svg',
      backPg: 22,
      backLabel: 'KT 2.4 (p. 22)',
      htmlLegend: [
        ['<svg viewBox="0 0 22 18"><rect x="1" y="2" width="20" height="14" rx="2" fill="#fde68a" stroke="#b45309" stroke-width="1.4"/></svg>', 'Czechoslovakia (Prague Spring)', 'Dubček reforms & passive resistance'],
        ['<svg viewBox="0 0 22 18"><rect x="1" y="2" width="20" height="14" rx="2" fill="#fecdd3" stroke="#be123c" stroke-width="1.3"/></svg>', 'Warsaw Pact Invaders (1968)', 'USSR, Poland, Hungary, Bulgaria & GDR'],
        ['<svg viewBox="0 0 22 18"><line x1="1" y1="9" x2="21" y2="9" stroke="#be123c" stroke-width="3.2"/></svg>', 'Operation Danube Thrusts', '~500,000 troops & Ruzyně airlift'],
        ['<svg viewBox="0 0 22 18"><rect x="1" y="2" width="20" height="14" rx="2" fill="#e9d5ff" stroke="#6b21a8" stroke-width="1.3"/></svg>', 'Communist States Condemning', 'Romania, Yugoslavia & Albania'],
        ['<svg viewBox="0 0 22 18"><line x1="1" y1="5" x2="21" y2="5" stroke="#dc2626" stroke-width="2.6" stroke-dasharray="5,2.5"/><rect x="1" y="10" width="20" height="7" rx="1.5" fill="#dbeafe" stroke="#64748b" stroke-width="1"/></svg>', 'Iron Curtain (1968)', 'NATO Western Europe'],
      ],
      takeaway: 'Five Warsaw Pact allies sent ~500,000 troops across four borders into Czechoslovakia on 20–21 August 1968 — while Romania, Yugoslavia, and Albania publicly broke ranks with Moscow.',
      companion: {
        photo: { src: 'images/gcse_cold_war/soviet_tanks_hradcany_prague_1968.png', cap: '**Prague, Aug 1968:** Clandestine photograph showing Soviet tanks near Hradčany Castle.' },
        steps: [
          ['Jul 1968', 'Nervous East Germany & Poland joined USSR in stern **Warsaw Letter**.'],
          ['20–21 Aug', 'Paratroopers took **Ruzyně Airport**; **500,000** troops rolled in from 4 sides.'],
          ['Sep 1968', '**Brezhnev Doctrine** justified force; Albania quit Warsaw Pact permanently.'],
        ],
        pinsTitle: 'Key Map Locations',
        pins: ['**Czechoslovakia’s border:** Touched NATO West Germany — key Soviet fear.', '**Purple states:** Romania (Ceaușescu), Yugoslavia (Tito) & Albania condemned Moscow.', '**Čierna nad Tisou:** Failed July 1968 last-chance border talks.'],
        quickCheck: ['Name the 4 invading neighbours shown with red thrusts around Czechoslovakia.', 'Do NOT say West Germany or NATO intervened — the USA stayed out (Vietnam).'],
      },
    },
    {
      num: 7,
      ktNum: 3,
      pageNo: 27,
      topicId: 'lesson_10',
      badge: 'ATLAS MAP 7 · 1979–80',
      title: 'Soviet Invasion of Afghanistan & Carter Doctrine (1979–80)',
      src: 'images/gcse_cold_war/kt3/cw_map_l10_soviet_invasion_afghanistan_1979.svg',
      backPg: 26,
      backLabel: 'KT 3.2 (p. 26)',
      htmlLegend: [
        ['<svg viewBox="0 0 22 18"><rect x="1" y="2" width="20" height="14" rx="2" fill="#fde68a" stroke="#b45309" stroke-width="1.4"/></svg>', 'Afghanistan (Dec 1979)', 'Amin killed; Babrak Karmal installed'],
        ['<svg viewBox="0 0 22 18"><line x1="1" y1="9" x2="21" y2="9" stroke="#be123c" stroke-width="3.2"/></svg>', 'Soviet 40th Army Invasion', 'Termez–Salang–Kabul & Kushka–Herat'],
        ['<svg viewBox="0 0 22 18"><rect x="1" y="2" width="20" height="14" rx="2" fill="#e9d5ff" stroke="#6b21a8" stroke-width="1.3"/></svg>', 'Iran (1979 Revolution)', 'Islamist threat near Soviet Asia'],
        ['<svg viewBox="0 0 22 18"><line x1="1" y1="9" x2="21" y2="9" stroke="#047857" stroke-width="2.6" stroke-dasharray="5,2.5"/></svg>', 'Mujahideen & CIA Supply', 'Peshawar & Quetta (Op. Cyclone)'],
        ['<svg viewBox="0 0 22 18"><line x1="1" y1="9" x2="15" y2="9" stroke="#1d4ed8" stroke-width="2.6" stroke-dasharray="4.5,2.5"/><polygon points="14,5 21,9 14,13" fill="#1d4ed8"/></svg>', 'Carter Doctrine (Jan 1980)', 'US naval force pledge for Persian Gulf'],
      ],
      takeaway: 'Invading Kabul in December 1979 shattered Détente instantly — drawing US CIA arms through Pakistan and triggering Carter’s pledge to defend Persian Gulf oil lanes by force.',
      companion: {
        photo: { src: 'images/gcse_cold_war/kt3/cw_l10_banner_salang_pass_snow.jpg', cap: '**Hindu Kush / Salang Pass:** Brutal mountain terrain bogged Soviet armour down for ten years.' },
        steps: [
          ['Dec 1979', 'Soviet **40th Army** swept Termez–Salang–Kabul; killed Amin, installed Karmal.'],
          ['Jan 1980', '**Carter Doctrine** vowed force at the **Strait of Hormuz** to protect Gulf oil.'],
          ['1980–89', 'CIA **Operation Cyclone** armed Mujahideen via **Peshawar & Quetta**; USSR left Feb 89.'],
        ],
        pinsTitle: 'Key Map Locations',
        pins: ['**Iran (purple):** 1979 Islamic Revolution fuelled Soviet fears of Islamist spread.', '**Salang Pass & Kabul:** Main Soviet highway/airlift corridor from Uzbek SSR.', '**Strait of Hormuz:** Oil chokepoint defended under the 1980 Carter Doctrine.'],
        quickCheck: ['Trace the green dashed supply lines entering Afghanistan from Pakistan.', 'Avoid blaming Reagan for ending Détente — Carter pulled SALT 2 & boycotted Moscow 1980 FIRST.'],
      },
    },
    {
      num: 8,
      ktNum: 3,
      pageNo: 31,
      topicId: 'lesson_12',
      badge: 'ATLAS MAP 8 · 1989–91',
      title: 'Collapse of the Eastern Bloc & USSR Dissolution (1989–91)',
      src: 'images/gcse_cold_war/kt3/cw_map_l12_collapse_eastern_bloc_ussr_1989_91.svg',
      backPg: 30,
      backLabel: 'KT 3.4 (p. 30)',
      htmlLegend: [
        ['<svg viewBox="0 0 22 18"><rect x="1" y="2" width="20" height="14" rx="2" fill="#fde68a" stroke="#b45309" stroke-width="1.3"/></svg>', '1989 Eastern Bloc Revolutions (6)', 'Poland, Hungary, GDR, Czechoslovakia, Bulgaria & Romania'],
        ['<svg viewBox="0 0 22 18"><defs><pattern id="leg-gdr-h" width="6" height="6" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#fde68a"/><line x1="0" y1="0" x2="0" y2="6" stroke="#60a5fa" stroke-width="1.8" stroke-opacity="0.5"/></pattern></defs><rect x="1" y="2" width="20" height="14" rx="2" fill="url(#leg-gdr-h)" stroke="#b45309" stroke-width="1.3"/></svg>', 'German Reunification (3 Oct 1990)', 'GDR joins West Germany inside NATO'],
        ['<svg viewBox="0 0 22 18"><rect x="1" y="2" width="20" height="14" rx="2" fill="#fbbf24" stroke="#92400e" stroke-width="1.3"/></svg>', 'Baltic Independence (1990–91)', 'Lithuania (Mar 90), Latvia & Estonia'],
        ['<svg viewBox="0 0 22 18"><rect x="1" y="2" width="20" height="14" rx="2" fill="#fecdd3" stroke="#9f1239" stroke-width="1.5" stroke-dasharray="4,2"/></svg>', 'Dissolved USSR · 15 States (Dec 91)', 'Belavezha Accords, CIS & Gorbachev resigns'],
        ['<svg viewBox="0 0 22 18"><line x1="1" y1="5" x2="21" y2="5" stroke="#1e293b" stroke-width="2.8" stroke-dasharray="5,2.5"/><rect x="1" y="10" width="20" height="7" rx="1.5" fill="#dbeafe" stroke="#64748b" stroke-width="1"/></svg>', 'Iron Curtain (1989, navy dashed)', 'Blue: NATO & Western Europe'],
      ],
      takeaway: 'Between 1989 and Christmas Day 1991, six Eastern Bloc states turned non-Communist, Germany reunited inside NATO, the Warsaw Pact ended, and the Soviet Union broke into 15 independent republics.',
      companion: {
        photo: { src: 'images/gcse_cold_war/kt3/cw_l12_banner_brandenburg_gate_wall_1989.jpg', cap: '**Brandenburg Gate (Dec 1989):** Crowds watch a crane lifting a graffiti-covered Berlin Wall slab in front of the Brandenburg Gate.' },
        steps: [
          ['1989', 'Poland, Hungary, GDR, Czechoslovakia, Bulgaria & Romania ended Communist rule.'],
          ['Oct 1990', '**German reunification** brought former East Germany inside **NATO**.'],
          ['Jul–Dec 91', 'Warsaw Pact ended (Jul); Belavezha/Alma-Ata formed **CIS**; USSR ended **25 Dec 91**.'],
        ],
        pinsTitle: 'Key Map Locations',
        pins: ['**Baltics (orange):** Lithuania (Mar 90), Latvia & Estonia broke away first.', '**Belavezha & Alma-Ata:** Dec 1991 accords formally dissolving the USSR.', '**15 former republics:** 12 pink (+ 3 orange Baltics) became independent states.'],
        quickCheck: ['Count the 6 amber 1989 revolution states along the USSR’s former western buffer.', 'Do not say the Berlin Wall fall alone ended the USSR — that took two more years (Dec 1991).'],
      },
    },
  ],

  // 14 Essential Superpower Summits, Treaties & Doctrines (p. 32)
  treaties: [
    ['Tehran Conference', 'Nov 1943', 'Second Front agreed; USSR keeps E. Poland; UN backed', 'Early unity while Nazi Germany remained unbeaten', 1],
    ['Yalta Conference', 'Feb 1945', '4 zones for Germany & Berlin; free-election pledge', 'Reparations & Poland disputes sowed distrust', 1],
    ['Potsdam Conference', 'Jul–Aug 45', 'Truman & Attlee clash with Stalin; German zones confirmed', 'US Trinity atomic test poisoned superpower trust', 1],
    ['Truman Doctrine', 'Mar 1947', '$400m aid to Greece & Turkey; containment pledge', 'Ended US isolationism; formal East–West split', 1],
    ['Marshall Plan', 'Jun 1947', '$13bn+ US recovery grants to 16 Western nations', 'Branded “dollar imperialism”; tied West to USA', 1],
    ['Cominform & Comecon', '1947 / 1949', 'Moscow party control (47) & Eastern trade bloc (49)', 'Locked satellite economies tightly to the USSR', 1],
    ['NATO & Warsaw Pact', '1949 / 1955', 'Western Article 5 pact (49) vs Soviet Bloc alliance (55)', 'Formalised two rival armed camps across Europe', 1],
    ['Hotline & LTBT', 'Jun/Aug 63', 'Direct Moscow–Washington link; air/sea/space test ban', 'First arms safety rails after Cuban Missile Crisis', 2],
    ['OST & NPT', '1967 / 1968', 'No orbital nukes (67); barred sharing bombs (68)', 'Curbed wider nuclear spread in late 1960s', 2],
    ['Brezhnev Doctrine', 'Sep 1968', 'One-party rule mandatory; Pact may intervene by force', 'Froze Eastern European reform for twenty years', 2],
    ['SALT 1 & ABM Treaty', 'May 1972', '5-year launcher freeze; 2 missile-shield sites each', 'First arms caps; left MIRV warheads unchecked', 3],
    ['Helsinki Accords', 'Aug 1975', '35 nations: post-1945 borders, trade & human rights', 'Fixed German border; armed Charter 77 dissidents', 3],
    ['Carter Doctrine', 'Jan 1980', 'US vow to use force protecting Persian Gulf oil', 'Ended Détente after Dec 1979 Afghan invasion', 3],
    ['INF Treaty', '8 Dec 1987', 'Banned land missiles 500–5,500 km; live inspections', 'First deal destroying 2,600+ active missiles', 3],
  ],

  // 16 Commercially Cleared Colour Who's Who Portraits (p. 36 = 8 leaders, p. 37 = 8 leaders)
  whosWhoPortraits: [
    // Page 36 (KT 1–2)
    { name: 'F. D. Roosevelt', dates: '1933–45', ktNum: 1, role: 'President of the USA', img: 'images/gcse_cold_war/fdr_portrait_1944.jpg', crop: 'top', facts: ['Led USA at Tehran (43) & Yalta (45)', 'Backed UN & wartime Soviet ties', 'Died April 1945 before Potsdam'] },
    { name: 'Winston Churchill', dates: '1940–45, 1951–55', ktNum: 1, role: 'British Prime Minister', img: 'images/warfare_british_society/ki_winston_churchill.jpg', cropBox: [0.36, 0.02, 0.42, 0.70], crop: 'top', facts: ['Distrusted Stalin over Poland (45)', 'Replaced by Attlee mid-Potsdam', '1946 Fulton “Iron Curtain” speech'] },
    { name: 'Joseph Stalin', dates: '1924–53', ktNum: 1, role: 'Leader of the Soviet Union', img: 'images/ks3_cold_war/cw_l1_cameo_stalin_portrait_1942.jpg', crop: 'top', facts: ['Built Eastern Bloc satellite buffer', 'Ordered 1948–49 Berlin Blockade', 'Died March 1953 (not 1956/61!)'] },
    { name: 'Harry S. Truman', dates: '1945–53', ktNum: 1, role: 'President of the USA', img: 'images/ks3_cold_war/cw_l2_cameo_truman_portrait_1945.jpg', crop: 'top', facts: ['Clashed with Stalin at Potsdam', 'Issued 1947 Truman Doctrine', 'Backed Airlift & NATO (1949)'] },
    { name: 'George Kennan', dates: '1944–46', ktNum: 1, role: 'US Diplomat in Moscow', img: 'images/cold_war/george_kennan_portrait_1947.jpg', crop: 'top', facts: ['Wrote 8,000-word Long Telegram', 'Warned USSR would retreat if firmly opposed', 'Shaped US containment policy'] },
    { name: 'Dwight Eisenhower', dates: '1953–61', ktNum: 1, role: 'President of the USA', img: 'images/aqa_cold_war/ki_dwight_eisenhower.jpg', crop: 'top', facts: ['No US troops to Hungary (1956)', 'Met Khrushchev at Camp David (59)', 'U-2 flight wrecked 1960 Paris Summit'] },
    { name: 'Nikita Khrushchev', dates: '1953–64', ktNum: 2, role: 'Soviet Leader', img: 'images/gcse_cold_war/kt2/cw_l5_b2_jfk_khrushchev_vienna_1961.jpg', cropBox: [0.06, 0.06, 0.33, 0.56], facts: ['Crushed Hungary (56); built Wall (61)', 'Placed nuclear missiles in Cuba (62)', 'Ousted in October 1964'] },
    { name: 'Imre Nagy', dates: 'Oct–Nov 1956', ktNum: 1, role: 'Hungarian Reformer PM', img: 'images/gcse_cold_war/imre_nagy_portrait.jpg', crop: 'top', facts: ['Promised free multi-party elections', 'Declared Warsaw Pact exit (1 Nov)', 'Seized & executed in June 1958'] },
    // Page 37 (KT 2–3)
    { name: 'John F. Kennedy', dates: '1961–63', ktNum: 2, role: 'President of the USA', img: 'images/ks3_cold_war/cw_l4_cameo_jfk_white_house_portrait_1963.jpg', crop: 'top', facts: ['Faced Bay of Pigs & Vienna (61)', 'Quarantine + Turkey swap in Cuba (62)', '1963 Berlin speech & Test Ban'] },
    { name: 'Fidel Castro', dates: '1959–2008', ktNum: 2, role: 'Revolutionary Leader of Cuba', img: 'images/aqa_cold_war/ki_fidel_castro.jpg', crop: 'top', facts: ['Ousted Batista in January 1959', 'Traded sugar for Soviet oil/arms', 'Hosted Soviet missiles (1962)'] },
    { name: 'Alexander Dubček', dates: '1968–69', ktNum: 2, role: 'Czechoslovak Leader', img: 'images/aqa_cold_war/ki_alexander_dubcek.jpg', cropBox: [0.15, 0.17, 0.65, 0.72], facts: ['Led 1968 Prague Spring reforms', 'Stayed loyal to Warsaw Pact', 'Urged peaceful resistance (Aug 68)'] },
    { name: 'Leonid Brezhnev', dates: '1964–82', ktNum: 2, role: 'General Secretary of USSR', img: 'images/gcse_cold_war/leonid_brezhnev_portrait.jpg', crop: 'top', facts: ['Issued 1968 Brezhnev Doctrine', 'Signed SALT 1 (72) & Helsinki (75)', 'Ordered Dec 1979 Afghan invasion'] },
    { name: 'Richard Nixon', dates: '1969–74', ktNum: 3, role: 'President of the USA', img: 'images/aqa_cold_war/ki_richard_nixon.jpg', crop: 'top', facts: ['Visited Mao’s China (Feb 1972)', 'Signed SALT 1 & ABM Treaty (72)', 'Launched pragmatic 1970s Détente'] },
    { name: 'Jimmy Carter', dates: '1977–81', ktNum: 3, role: 'President of the USA', img: 'images/gcse_cold_war/jimmy_carter_portrait_1977.jpg', crop: 'top', facts: ['Signed SALT 2 (Jun 1979)', 'Withdrew treaty after Kabul (Dec 79)', '1980 Carter Doctrine & boycott'] },
    { name: 'Ronald Reagan', dates: '1981–89', ktNum: 3, role: 'President of the USA', img: 'images/gcse_cold_war/ronald_reagan_portrait_1981.jpg', crop: 'top', facts: ['$1tn build-up & SDI (Mar 1983)', '“Evil Empire” → Red Square (88)', 'Signed INF Treaty (Dec 1987)'] },
    { name: 'Mikhail Gorbachev', dates: '1985–91', ktNum: 3, role: 'Last Soviet Leader', img: 'images/ks3_cold_war/cw_l6_s4_gorbachev_white_house_1987.jpg', crop: 'top', facts: ['Perestroika, Glasnost & new thinking', 'Signed INF (87); dropped force (88)', 'Resigned Christmas Day 1991'] },
  ],

  // Plural, balanced competing-perspectives labels (Education Act 1996 ss.406–407)
  perspectiveLabels: {
    lesson_0: ['Western / US Perspectives', 'Soviet Perspectives'],
    lesson_1: ['US & British Perspectives', 'Soviet Perspectives'],
    lesson_2: ['US & Western Perspectives', 'Soviet Perspectives'],
    lesson_3: ['Western / NATO Perspectives', 'Soviet Perspectives'],
    lesson_4: ['Hungarian & Western Perspectives', 'Soviet Perspectives'],
    lesson_5: ['Western & West Berlin Perspectives', 'East German & Soviet Perspectives'],
    lesson_6: ['US Perspectives', 'Soviet & Cuban Perspectives'],
    lesson_7: ['Czech Reformer Perspectives', 'Soviet & Allied Perspectives'],
    lesson_8: ['Western & Dissident Perspectives', 'Soviet & Hardline Perspectives'],
    lesson_9: ['US / Western Perspectives', 'Soviet Kremlin Perspectives'],
    lesson_10: ['US / Western Perspectives', 'Soviet Perspectives'],
    lesson_11: ['US / Reagan Perspectives', 'Soviet / Gorbachev Perspectives'],
    lesson_12: ['Western & Citizen Perspectives', 'Soviet Hardliner Perspectives'],
  },

  // 13 VISUAL REVISION PAGES (p. 6 CTX + 12 Examined Topics matching data/rapid_recap/gcse_cold_war.json 1-to-1!)
  topics: [
    // CTX (p. 6)
    {
      id: 'lesson_0',
      isContextOnly: true,
      ktNum: 1,
      ktCode: 'CTX',
      title: 'Capitalism vs Communism & Roots of Mistrust',
      dates: '1917–1941',
      hookQuestion: 'Why Did East & West Distrust Each Other?',
      flow: [
        { k: '1917', t: '**Bolshevik Revolution** creates world’s first Communist state' },
        { k: '1918–20', t: '**Allies aid Whites** in Russian Civil War — deep scars' },
        { k: '1938–39', t: '**Munich Pact** & **Nazi–Soviet Pact** shatter mutual trust' },
        { k: 'Jun 1941', t: '**Hitler invades USSR** — uneasy wartime alliance begins' },
      ],
      sections: [
        {
          h: '1 · IDEOLOGY — Two Rival Ways to Run Society',
          b: [
            '**Capitalism (USA & Britain):** Multi-party **free elections**, private businesses & free press — saw one-party rule as tyrannical.',
            '**Communism (USSR):** Single **Communist Party**, state farms & factories, censorship — saw capitalism as exploiting workers.',
            '**Zero middle ground:** Both sides claimed global truth, breeding mistrust long before 1945.',
          ],
        },
        {
          h: '2 · 1917–1939 — Early Clashes Before World War Two',
          b: [
            '**Russian Civil War (1918–20):** Britain, France & USA backed **anti-Bolshevik Whites** — Stalin never forgot.',
            '**1930s Great Purge & isolation:** Democracies distrusted purges; Moscow felt shut out of Europe.',
            '**Munich (1938) & Nazi–Soviet Pact (1939):** Feeling ignored, Stalin shocked the West by splitting Poland with Hitler.',
          ],
        },
        {
          h: '3 · JUNE 1941 — An Uneasy “Marriage of Convenience”',
          b: [
            '**Hitler broke pact (22 Jun 1941):** Barbarossa invaded Soviet land, pushing Stalin into Britain’s camp.',
            '**Pearl Harbor (Dec 1941):** Brought the **USA** alongside Britain & USSR as the **Grand Alliance**.',
            '**Temporary unity only:** Joined solely to beat Nazi Germany — not over post-war plans.',
          ],
        },
      ],
      chron: [['1917', 'Bolshevik Revolution'], ['1918–20', 'Allies back Whites'], ['1938', 'Munich Pact'], ['Aug 1939', 'Nazi–Soviet Pact'], ['Jun 1941', 'Hitler invades USSR'], ['Dec 1941', 'USA joins war']],
      pov: [
        ['Believed one-party Communist dictatorship threatened free speech, religion, and democratic choice worldwide.', 'Distrusted Stalin bitterly after the 1939 Nazi–Soviet Pact enabled Hitler’s attack on Poland.'],
        ['Remembered 1918–20 Western intervention as proof capitalist powers wanted to destroy the USSR.', 'Saw Munich (1938) as Western leaders pushing Hitler eastwards towards Soviet borders.'],
      ],
      sig: [
        'Proves the Cold War started from **deep 1917–41 ideological clash**, not just one 1945 argument.',
        'Explains why **Grand Alliance handshakes** cracked the moment Germany faced defeat (→ p. 7).',
      ],
      figures: [['Vladimir Lenin', 'Led 1917 Revolution'], ['Joseph Stalin', 'Ruled USSR from 1924'], ['F. D. Roosevelt', 'US President from 1933']],
      terms: [['Capitalism', 'Private business, free votes'], ['Communism', 'One-party state ownership'], ['Grand Alliance', '1941 UK–USA–USSR pact'], ['Ideology', 'Core political beliefs'], ['Bolsheviks', '1917 Soviet revolution party'], ['Nazi–Soviet Pact', 'Aug 1939 Hitler–Stalin deal']],
      stats: [['1917', 'Bolshevik Revolution'], ['1939', 'Nazi–Soviet Pact'], ['3', 'uneasy 1941 allies']],
      studio: [
        ['1 · Sketch', 'pencil', 'Capitalism vs Communism', 'Draw a split box comparing **free votes, businesses & press** vs **one-party rule, state farms & censorship**.', '**Check:** Core ideology clash'],
        ['2 · Speak Aloud', 'speech', '1917–41 Roots Recap', 'Cover the page and explain aloud in 40 seconds how **1918–20** and **1938–39** bred mistrust before 1945.', '**Include:** Nazi–Soviet Pact'],
        ['3 · Judge', 'scale', 'Marriage of Convenience', 'Write 2 sentences explaining why **Hitler’s June 1941 invasion** united rivals without ending long-term suspicion.', '**Check:** Grand Alliance'],
      ],
      judgement: {
        badge: 'Setup · Core Driver',
        headline: 'Ideology & History Planted Mistrust',
        sub: 'Capitalism vs one-party communism left little trust even while fighting Hitler',
        counter: 'Mutual fears over 1918 intervention and 1939 pacts deepened suspicion even further.',
      },
      imgs: [{ src: 'images/cold_war/vladimir_lenin_speech_1920.jpg', cap: 'Vladimir Lenin addressing Red Army troops, **1920**' }],
    },

    // 1. KT 1.1 (p. 7 <-> Recall pp. 38–39)
    {
      id: 'lesson_1',
      ktNum: 1,
      ktCode: 'KT 1.1',
      title: 'The Grand Alliance & Wartime Conferences',
      dates: '1941–1945',
      hookQuestion: 'Why Did Wartime Summits Split Allies?',
      flow: [
        { k: '1941–43', t: '**Grand Alliance** & **Tehran** (Second Front, UN)' },
        { k: 'Feb 1945', t: '**Yalta**: 4 zones, free votes — **Poland clashes**' },
        { k: 'Jul 1945', t: '**Potsdam**: **Truman & Attlee** replace FDR/Churchill' },
        { k: 'Aug 1945', t: '**US atomic bomb** triggers nuclear arms distrust' },
      ],
      sections: [
        {
          h: '1 · 1941–1943 — Grand Alliance & Tehran Conference',
          b: [
            '**Grand Alliance (1941):** **Churchill, Roosevelt & Stalin** united solely to beat Nazi Germany despite deep ideological differences.',
            '**Tehran (Nov 1943):** Allies agreed a **Second Front** in France (delayed until June 1944 — angering Stalin), Soviet help vs Japan, and a new **United Nations**.',
            '**Poland shifted west:** USSR kept eastern Poland (1939); Poland gained German land westwards — proving troop power shaped borders.',
          ],
        },
        {
          h: '2 · FEB 1945 — Yalta Conference Peak & Polish Crack',
          b: [
            '**4 Allied zones:** Agreed to divide defeated Germany & Berlin into **4 occupation zones** plus **$20bn reparations** (half for USSR).',
            '**Declaration on Liberated Europe:** Pledged free elections across freed states — yet **Red Army troops** already held Warsaw.',
            '**Poland split leaders:** Stalin backed pro-Soviet **Lublin Poles** as his buffer; Churchill wanted the **London Poles** in government.',
          ],
        },
        {
          h: '3 · JUL–AUG 1945 — Potsdam & The Atomic Bomb',
          b: [
            '**New leaders:** **Harry Truman** (anti-communist, after FDR died Apr 1945) and **Clement Attlee** (replaced Churchill mid-summit) clashed sharply with Stalin.',
            '**Reparations row:** Truman resisted crippling Germany; zones would take reparations mainly from their own area.',
            '**Trinity (16 Jul) & Japan (Aug):** US dropped atomic bombs on **Hiroshima (6 Aug)** and **Nagasaki (9 Aug)** — Stalin already knew via spies and sped up Soviet bombs.',
          ],
        },
      ],
      chron: [['1941', 'Grand Alliance'], ['Nov 1943', 'Tehran'], ['Feb 1945', 'Yalta'], ['Jul 1945', 'Potsdam'], ['16 Jul 45', 'Trinity A-bomb'], ['Aug 1945', 'Hiroshima/Nagasaki']],
      pov: [
        ['Saw free elections in Poland as essential proof WW2 had liberated Europe rather than replacing dictators.', 'Atomic bomb meant ending WW2 quickly without relying on costly Soviet troops in Japan.'],
        ['Lost ~27 million lives in WW2; insisted on friendly buffer states guarding western borders.', 'Delayed Second Front and secret atomic bomb felt like deliberate Western intimidation.'],
      ],
      sig: [
        '**Yalta** was the peak of wartime warmth; **Potsdam** exposed open rivalry inside five months.',
        'America’s **atomic monopoly** ended the rough balance between rivals, launching nuclear fear (→ p. 9).',
      ],
      figures: [['F. D. Roosevelt', 'Warm diplomacy at Yalta'], ['Harry S. Truman', 'Firmer stance at Potsdam'], ['Joseph Stalin', 'Demanded Polish buffer']],
      terms: [['Reparations', 'War damages paid by loser'], ['Second Front', 'D-Day invasion of France'], ['Buffer zone', 'Friendly border shield'], ['Trinity test', 'First atomic blast, Jul 45'], ['Tehran (1943)', 'First Big Three summit'], ['Potsdam (1945)', 'Truman–Stalin clash summit']],
      stats: [['4', 'Allied German zones'], ['$20bn', 'Yalta reparations plan'], ['6/9 Aug', 'Hiroshima & Nagasaki']],
      studio: [
        ['1 · Sketch', 'pencil', '3-Summit Shift Chart', 'Draw 3 columns for **Tehran (43), Yalta (Feb 45) & Potsdam (Jul 45)** — note leaders and 1 row for Poland/zones.', '**Check:** Truman & Attlee'],
        ['2 · Speak Aloud', 'speech', 'Why Yalta Cracked', 'Cover the page and explain aloud in 45 seconds how **Poland, reparations & the A-bomb** split wartime allies.', '**Include:** $20bn & Trinity'],
        ['3 · Judge', 'scale', 'Biggest 1945 Spark', 'Write 2 sentences judging whether **new leaders** or the **US atomic bomb** damaged East–West trust more at Potsdam.', '**Check:** Hiroshima / Nagasaki'],
      ],
      mapRef: { num: 1, page: 8, label: 'Allied Zones & 4-Sector Berlin (1945)' },
      imgs: [{ src: 'images/gcse_cold_war/tehran_conference_1943.jpg', cap: 'Stalin, Roosevelt & Churchill at **Tehran, Nov 1943**' }],
    },

    // 2. KT 1.2 (p. 9 <-> Recall pp. 40–41)
    {
      id: 'lesson_2',
      ktNum: 1,
      ktCode: 'KT 1.2',
      title: 'Telegrams, Satellites & Containment',
      dates: '1946–1949',
      hookQuestion: 'How Did 1946–48 Divide Europe?',
      flow: [
        { k: '1946', t: '**Long & Novikov cables** + **Iron Curtain speech**' },
        { k: '1945–48', t: '**Salami tactics** build Soviet **satellite states**' },
        { k: '1947', t: '**Truman Doctrine** & **Marshall Plan ($13bn+)**' },
        { k: '1947–49', t: '**Cominform (47)** & **Comecon (49)** split blocs' },
      ],
      sections: [
        {
          h: '1 · 1946–1948 — Hostile Telegrams & Satellite States',
          b: [
            '**Long Telegram (Feb 1946):** US envoy **George Kennan** warned Stalin sought to weaken capitalism yet would retreat before firm **containment**.',
            '**Novikov Telegram (Sep 1946):** Soviet envoy replied the USA wanted **world dominance** — both capitals stopped trusting compromise.',
            '**Iron Curtain & salami tactics:** Churchill spoke at **Fulton (Mar 46)**; Communists sliced rivals away across Poland, Hungary, Romania, Bulgaria & **Prague (Feb 48 coup)**.',
          ],
        },
        {
          h: '2 · 1947 — Truman Doctrine & Marshall Plan',
          b: [
            '**Greece & Turkey (Mar 1947):** Exhausted Britain quit funding anti-Communist forces; Truman pledged **$400m** to help “free peoples” resist subjugation.',
            '**Marshall Plan (Jun 1947):** Offered **$13bn+** (rising towards $17bn) to rebuild war-torn Europe — **16 Western nations** accepted.',
            '**Economic iron border:** Stalin refused open accounts, branding US grants **“dollar imperialism”** aimed at splitting his bloc.',
          ],
        },
        {
          h: '3 · 1947–1949 — Cominform & Comecon Answer Back',
          b: [
            '**Cominform (Sep 1947):** Linked European Communist parties under Moscow orders; triggered strikes against US aid in France & Italy.',
            '**Tito expelled (1948):** Independent Yugoslav leader **Josip Broz Tito** refused Soviet control — showing Stalin punished dissent.',
            '**Comecon (Jan 1949):** Directed Eastern Bloc trade towards Soviet needs while barring Marshall Plan links.',
          ],
        },
      ],
      chron: [['Feb 1946', 'Long Telegram'], ['Mar 1946', 'Fulton speech'], ['Sep 1946', 'Novikov Telegram'], ['Mar 1947', 'Truman Doctrine'], ['Sep 1947', 'Cominform'], ['Jan 1949', 'Comecon']],
      pov: [
        ['Saw Prague’s 1948 coup and rigged votes as proof Stalin planned endless westward expansion.', 'Recovery dollars starved Communist appeal in Western factories without firing a shot.'],
        ['Viewed Truman’s speech and Marshall cash as aggressive encirclement and “dollar imperialism”.', 'Insisted loyal Eastern satellites stopped a future third invasion from Germany.'],
      ],
      sig: [
        'Turned mutual wartime suspicion into **fixed containment policy** backed by billions of dollars.',
        'Locked Europe into **two hostile economic and political blocs** before NATO existed (→ p. 11).',
      ],
      figures: [['George Kennan', 'Long Telegram (Feb 46)'], ['George Marshall', 'European Recovery Plan'], ['Marshal Tito', 'Defied Stalin (1948)']],
      terms: [['Containment', 'Block Soviet spread'], ['Satellite state', 'Controlled neighbour'], ['Salami tactics', 'Step-by-step takeover'], ['Cominform', '1947 party HQ'], ['Comecon', '1949 Soviet trade bloc'], ['Marshall Plan', '$13bn+ US recovery aid']],
      stats: [['$400m', 'Greece & Turkey aid'], ['$13bn+', 'Marshall Plan total'], ['16', 'Western aid nations']],
      studio: [
        ['1 · Sketch', 'pencil', 'East vs West Counter-Chain', 'Draw 2 paired rows: **Truman/Marshall (1947)** opposite **Cominform (47) & Comecon (49)** with 1 aim each.', '**Check:** Dollar imperialism'],
        ['2 · Speak Aloud', 'speech', 'Two 1946 Telegrams', 'Cover the page and contrast what **Kennan (Long)** and **Novikov** warned their leaders in 1946.', '**Include:** Fulton Iron Curtain'],
        ['3 · Judge', 'scale', 'Who Hardened the Split?', 'Write 2 balanced sentences comparing **Stalin’s satellite takeover** with **US containment cash** (1946–48).', '**Check:** Tito expelled (1948)'],
      ],
      mapRef: { num: 2, page: 10, label: 'Iron Curtain & Marshall Plan (1946–49)' },
      imgs: [{ src: 'images/gcse_cold_war/kt1/cw_l2_iconic_truman_churchill_fulton_1946.jpg', cap: 'Truman & Churchill en route to **Fulton, Mar 1946**' }],
    },

    // 3. KT 1.3 (p. 11 <-> Recall pp. 42–43)
    {
      id: 'lesson_3',
      ktNum: 1,
      ktCode: 'KT 1.3',
      title: 'Berlin Crisis, NATO & Warsaw Pact',
      dates: '1948–1955',
      hookQuestion: 'How Did Berlin Lock Two Blocs?',
      flow: [
        { k: 'Jun 1948', t: '**Deutschmark** triggers Stalin’s **Berlin Blockade**' },
        { k: '1948–49', t: '**Berlin Airlift**: **275k flights** defeat blockade' },
        { k: '1949', t: '**NATO (Apr)**, **FRG (May)** & **GDR (Oct)** created' },
        { k: '1949–55', t: '**H-bomb arms race** & **Warsaw Pact (May 55)**' },
      ],
      sections: [
        {
          h: '1 · 1948–1949 — Berlin Blockade & Airlift',
          b: [
            '**Deutschmark spark:** Britain & USA formed **Bizonia (47)**, adding France as **Trizonia (48)**, and launched the new **Deutschmark** inside West Berlin.',
            '**Blockade (24 Jun 1948):** Stalin cut all roads, rails, and canals into West Berlin (36 days of food left for **2.1m** citizens).',
            '**Operation Vittles & Plainfare:** US/UK flew **275,000+ flights** (up to 13,000t/day); unwilling to shoot unarmed planes, Stalin lifted it **12 May 1949**.',
          ],
        },
        {
          h: '2 · 1949 — NATO & Two German States',
          b: [
            '**NATO formed (4 Apr 1949):** 12 nations pledged **Article 5** — an attack on one member counts as an attack on all.',
            '**Federal Republic of Germany (May 1949):** Trizonia became West Germany (capital **Bonn**, Chancellor **Konrad Adenauer**).',
            '**German Democratic Republic (Oct 1949):** Soviet zone became communist East Germany (**Walter Ulbricht**), enclosing bright West Berlin.',
          ],
        },
        {
          h: '3 · 1949–1955 — Nuclear Arms Race & Warsaw Pact',
          b: [
            '**Soviet A-bomb (Aug 1949):** Ended US monopoly; US (**1952**) & USSR (**1953**) built **H-bombs**; **ICBMs (1957)** brought global reach.',
            '**West Germany joined NATO (May 1955):** Rearming a former invader deeply alarmed Moscow.',
            '**Warsaw Pact (14 May 1955):** Khrushchev united **7 Eastern European armies** under Soviet military command in Moscow.',
          ],
        },
      ],
      chron: [['Jun 1948', 'Blockade begins'], ['12 May 49', 'Blockade lifted'], ['Apr 1949', 'NATO signed'], ['May/Oct 49', 'FRG & GDR created'], ['Aug 1949', 'Soviet A-bomb'], ['May 1955', 'Warsaw Pact']],
      pov: [
        ['Airlift proved peaceful determination; NATO prevented a repeat of 1948 aggression across Western Europe.', 'West German democracy required a seat in NATO to defend central Europe.'],
        ['Saw Trizonia and the Deutschmark as breaking Yalta/Potsdam vows for one united Germany.', 'Rearming West Germany forced Moscow to form the defensive Warsaw Pact shield.'],
      ],
      sig: [
        'Stalin’s blockade **backfired completely** — speeding up NATO and permanent German division.',
        'By **May 1955**, Europe stood split between **two nuclear-armed alliances** (→ Deep Dive p. 13).',
      ],
      figures: [['Konrad Adenauer', '1st FRG Chancellor'], ['Walter Ulbricht', 'GDR Communist leader'], ['Nikita Khrushchev', 'Formed Warsaw Pact']],
      terms: [['Article 5', 'Attack one = attack all'], ['FRG / GDR', 'West / East Germany'], ['ICBM', 'Intercontinental missile'], ['Bizonia', 'Merged US+UK zones (47)'], ['Trizonia', 'Merged US+UK+Fr zones'], ['NATO (1949)', 'Western collective defence']],
      stats: [['275k+', 'Airlift flights flown'], ['2', 'German states (1949)'], ['1955', 'Warsaw Pact formed']],
      studio: [
        ['1 · Sketch', 'pencil', 'Blockade-to-Pacts Ladder', 'Sketch 4 linked boxes: **Deutschmark → Blockade (Jun 48) → Airlift & NATO (49) → Warsaw Pact (55)**.', '**Check:** FRG & GDR (1949)'],
        ['2 · Speak Aloud', 'speech', 'Why Stalin Backed Down', 'Cover the page and explain aloud why the **Berlin Airlift** forced Stalin to lift the blockade without shooting.', '**Include:** 275k+ flights'],
        ['3 · Judge', 'scale', 'Biggest 1949–55 Conseq.', 'Write 2 sentences judging whether **German division (1949)** or **rival armed alliances (1949–55)** locked Europe tighter.', '**Check:** Article 5 shield'],
      ],
      mapRef: { num: 3, page: 12, label: 'NATO vs Warsaw Pact (1955)' },
      imgs: [{ src: 'images/cold_war/berlin_airlift_c54_tempelhof.jpg', cap: 'Berliners watching a **C-54 Skymaster** at Tempelhof, **1948**' }],
    },

    // 4. KT 1.4 (p. 14 <-> Recall pp. 44–45)
    {
      id: 'lesson_4',
      ktNum: 1,
      ktCode: 'KT 1.4',
      title: 'The Hungarian Uprising & Reaction',
      dates: '1956',
      hookQuestion: 'Why Did Hungary’s 1956 Rising Fail?',
      flow: [
        { k: 'Oct 1956', t: '**Rákosi terror** + **Secret Speech** spark protests' },
        { k: '1 Nov', t: '**Imre Nagy** pledges free votes & **Pact exit**' },
        { k: '4 Nov', t: '**1,000+ Soviet tanks** crush Budapest (**~2,500 dead**)' },
        { k: 'Reaction', t: '**Suez split** + nuclear fear = **no US rescue**' },
      ],
      sections: [
        {
          h: '1 · OCT 1956 — Rákosi’s Terror & Nagy’s Reforms',
          b: [
            '**Deep anger:** Hardliner **Mátyás Rákosi** used **ÁVH** secret police (380k jailed) while Comecon drained coal eastwards; **Khrushchev’s Feb 1956 Secret Speech** sparked hope.',
            '**Students toppled Stalin’s statue (23 Oct):** Mass protests forced reformer **Imre Nagy** into power as PM.',
            '**1 Nov neutrality vow:** Nagy ended one-party rule, freed prisoners, and announced Hungary would **leave the Warsaw Pact**.',
          ],
        },
        {
          h: '2 · NOV 1956 — Operation Whirlwind Crushes Rising',
          b: [
            '**1,000+ tanks (4 Nov):** Pressed by Kremlin hawks, **Khrushchev** sent tanks into Budapest; workers fought two weeks with petrol bombs.',
            '**Heavy toll:** **~2,500 Hungarians** and 700 Soviet troops died; **200,000 refugees** fled west across Austrian snow.',
            '**Kádár & Nagy:** Moscow installed loyal **János Kádár** (35k jailed); Nagy was lured out and **executed in June 1958**.',
          ],
        },
        {
          h: '3 · INTERNATIONAL — Western Silence & Suez Split',
          b: [
            '**Radio Free Europe hopes:** US broadcasts hinted at support — yet **Eisenhower** refused to risk nuclear war inside a Warsaw Pact state.',
            '**Suez Crisis distraction:** That exact week, Britain, France & Israel invaded Egypt, splitting NATO and distracting the UN.',
            '**Words, not soldiers:** Reaction stopped at UN condemnation, $20m aid, partial **Melbourne Olympics boycotts**, and Western Communist resignations.',
          ],
        },
      ],
      chron: [['Feb 1956', 'Secret Speech'], ['23 Oct 56', 'Stalin statue toppled'], ['1 Nov 56', 'Quits Warsaw Pact'], ['4 Nov 56', 'Operation Whirlwind'], ['Nov 56', '200k flee to Austria'], ['Jun 1958', 'Nagy executed']],
      pov: [
        ['Brutal proof Soviet “peaceful coexistence” was fake; yet showed the West would never send troops east.', 'Horrified Western Communists quit parties across France, Italy, and Britain.'],
        ['Leaving the Warsaw Pact shattered Moscow’s western security buffer and risked bloc-wide collapse.', 'Khrushchev argued force was required to stop counter-revolution and NATO influence.'],
      ],
      sig: [
        'Proved **leaving the Warsaw Pact** was Moscow’s absolute red line — chilling every ally for a decade.',
        'Exposed the **limits of US containment**: tough speeches did not mean military rescue (→ Compare p. 15).',
      ],
      figures: [['Imre Nagy', 'Reformer PM; hanged 1958'], ['János Kádár', 'Soviet-installed leader'], ['Nikita Khrushchev', 'Ordered Nov 1956 invasion']],
      terms: [['ÁVH', 'Hungarian secret police'], ['Secret Speech', 'Denounced Stalin (1956)'], ['Operation Whirlwind', '4 Nov Soviet attack'], ['Suez Crisis', 'Divided West in Nov 56'], ['De-Stalinisation', 'Khrushchev’s 1956 thaw'], ['Warsaw Pact', 'Soviet bloc military tie']],
      stats: [['1,000+', 'Soviet tanks entered'], ['~2,500', 'Hungarians killed'], ['200,000', 'refugees fled west']],
      studio: [
        ['1 · Sketch', 'pencil', 'Red-Line Timeline (1956)', 'Sketch **Feb Secret Speech → 23 Oct protest → 1 Nov Pact exit → 4 Nov tanks** with one trigger word under each.', '**Check:** Nagy hanged (1958)'],
        ['2 · Speak Aloud', 'speech', 'Why Zero US Troops?', 'Cover the page and give **2 clear reasons** aloud why Eisenhower sent aid and protests — never soldiers — to Budapest.', '**Include:** Suez split NATO'],
        ['3 · Judge', 'scale', 'Limit of Coexistence', 'Write 2 sentences explaining what **Hungary 1956** proved about Soviet control and Western promises.', '**Check:** 200k refugees'],
      ],
      imgs: [{ src: 'images/gcse_cold_war/kt1/cw_l4_b4_suez_port_said_nov_1956.jpg', cap: 'Smoke over **Port Said (Suez), Nov 1956** — splitting NATO during Hungary' }],
    },

    // 5. KT 2.1 (p. 16 <-> Recall pp. 46–47)
    {
      id: 'lesson_5',
      ktNum: 2,
      ktCode: 'KT 2.1',
      title: 'Berlin Ultimatum, Summits & the Wall',
      dates: '1958–1963',
      hookQuestion: 'Why Did Berlin Get a Wall in 1961?',
      flow: [
        { k: '1958', t: '**2.7m refugees** trigger **Berlin Ultimatum**' },
        { k: '1959–61', t: 'Geneva, Camp David, **U-2 shot down**, Paris & **Vienna**' },
        { k: 'Aug–Oct 1961', t: '**Berlin Wall** built; **Checkpoint Charlie** tanks' },
        { k: '1961–63', t: 'Ultimatum dropped (Oct 61); **JFK visit (Jun 63)**' },
      ],
      sections: [
        {
          h: '1 · 1958–1961 — Refugee Drain, Ultimatum & Summits',
          b: [
            '**Brain drain (1949–61):** **2.7–3 million** East Germans (young doctors, engineers) fled via open West Berlin — humiliating Ulbricht’s economy.',
            '**1958 Ultimatum:** Khrushchev gave the West **6 months** to leave West Berlin; **Geneva & Camp David (59)** made small progress.',
            '**U-2 & Vienna:** Soviet missile downed **Gary Powers’ U-2 (May 60)**, wrecking Paris; at **Vienna (Jun 61)** Khrushchev pressed young **JFK**, sparking reserve call-ups.',
          ],
        },
        {
          h: '2 · AUG–OCT 1961 — Construction of the Berlin Wall',
          b: [
            '**13 Aug 1961:** After **40,000 fled in 12 days**, GDR rolled out barbed wire & concrete overnight — soon becoming a guarded **Death Strip**.',
            '**Checkpoint Charlie (27 Oct 61):** US & Soviet tanks stood **100 m apart** for 16 hours before quiet back-channel talks pulled both back.',
            '**Human cost:** Guards shot **Peter Fechter (Aug 62)** and over 100 others trying to climb west.',
          ],
        },
        {
          h: '3 · 1961–1963 — Stabilised Yet Shamed',
          b: [
            '**Crisis calmed:** Kennedy admitted privately *“a wall is a hell of a lot better than a war”*; Khrushchev dropped his 1958 ultimatum.',
            '**Kennedy’s visit (26 Jun 1963):** **120,000 cheered** JFK beside West Berlin’s city hall.',
            '**Moral victory:** *“Ich bin ein Berliner”* told the world freedom needed **no concrete wall** to trap citizens inside.',
          ],
        },
      ],
      chron: [['Nov 1958', 'Berlin Ultimatum'], ['May 1960', 'U-2 downed; Paris failed'], ['Jun 1961', 'Vienna Summit clash'], ['13 Aug 61', 'Wall goes up'], ['Oct 1961', 'Checkpoint Charlie'], ['26 Jun 63', 'JFK Berlin speech']],
      pov: [
        ['Branded it a “Wall of Shame” trapping innocent families and proving Soviet economic failure.', 'Gained propaganda advantage while protecting Allied rights inside West Berlin.'],
        ['Called it an “Anti-Fascist Protection Barrier” halting Western spies and vital worker loss.', 'Wall finally stabilised the East German economy without triggering nuclear war.'],
      ],
      sig: [
        '**Halted East German escape** and removed Berlin as an immediate nuclear trigger for 28 years.',
        'Turned a physical defeat into a **Western propaganda victory**, before crisis shifted to **Cuba (1962)** (→ p. 18 · Map p. 19).',
      ],
      figures: [['Walter Ulbricht', 'Urged Wall to stop loss'], ['John F. Kennedy', '1963 Berlin speech'], ['Gary Powers', 'Shot-down U-2 pilot']],
      terms: [['Brain drain', 'Loss of skilled workers'], ['Ultimatum', '6-month threat/deadline'], ['Death Strip', 'Mined no-man’s-land'], ['U-2 plane', 'US high-altitude spy jet'], ['Checkpoint Charlie', 'Oct 1961 tank standoff'], ['Vienna (1961)', 'JFK–Khrushchev clash']],
      stats: [['2.7–3m', 'refugees fled (49–61)'], ['155 km', 'total Wall ring length'], ['120k', 'JFK crowd (Jun 63)']],
      studio: [
        ['1 · Sketch', 'pencil', 'Wall Ring Cross-Section', 'Sketch **East Berlin | Death Strip | Wall | West Berlin**, adding **2.7–3m drain** and **Checkpoint Charlie (Oct 61)**.', '**Check:** 155 km ring'],
        ['2 · Speak Aloud', 'speech', '3 Failed Summits (59–61)', 'Cover the page and explain aloud how **U-2 (May 60)** and **Vienna (Jun 61)** led straight to 13 August 1961.', '**Include:** Gary Powers'],
        ['3 · Judge', 'scale', 'Who “Won” the Wall?', 'Write 2 balanced sentences weighing **Ulbricht’s economic stability** against **JFK’s 1963 propaganda victory**.', '**Check:** Ich bin ein Berliner'],
      ],
      mapRef: { num: 4, page: 17, label: 'Berlin Wall Sectors (1961)' },
      imgs: [{ src: 'images/gcse_cold_war/kennedy_west_berlin_1963.jpg', cap: 'Crowds welcoming **President Kennedy** to West Berlin, **26 Jun 1963**' }],
    },

    // 6. KT 2.2 (p. 18 <-> Recall pp. 48–49)
    {
      id: 'lesson_6',
      ktNum: 2,
      ktCode: 'KT 2.2',
      title: 'Cuba: Revolution, Bay of Pigs & Missiles',
      dates: '1959–1968',
      hookQuestion: 'How Close Was War Over Cuba?',
      flow: [
        { k: '1959–61', t: '**Castro** ousts Batista; US embargo → **Bay of Pigs** fails' },
        { k: '14–22 Oct', t: '**U-2** finds missiles → JFK orders **quarantine**' },
        { k: '28 Oct 62', t: '**Public pledge + secret Turkey Jupiter swap**' },
        { k: '1963–68', t: '**Hotline**, **Test Ban**, **Outer Space** & **NPT**' },
      ],
      sections: [
        {
          h: '1 · 1959–1961 — Castro, Embargo & Bay of Pigs',
          b: [
            '**Cuban Revolution (Jan 1959):** **Fidel Castro** ousted US-backed Batista and seized US-owned firms; Washington cut sugar buys & severed ties (Jan 1961).',
            '**Shift towards Moscow:** Trading sugar for **Soviet oil**, Castro sought protection just **90 miles** off Florida.',
            '**Bay of Pigs (17 Apr 1961):** 1,400 CIA-trained exiles crushed in **72 hours** without US air cover — pushing Castro to accept Soviet missiles (May 62).',
          ],
        },
        {
          h: '2 · OCT 1962 — The Cuban Missile Crisis Climax',
          b: [
            '**U-2 photos (14 Oct 62):** Exposed SS-4/SS-5 launch pads; JFK rejected air strikes and ordered a **500-mile naval quarantine (22 Oct)**.',
            '**Brink of war:** **DEFCON 2** ordered; US pilot shot down over Cuba; Soviet sub **B-59** avoided launching a nuclear torpedo by one vote (**Arkhipov**).',
            '**Secret swap (28 Oct):** JFK publicly pledged **no invasion** while RFK privately promised **US Jupiter missiles leave Turkey**.',
          ],
        },
        {
          h: '3 · 1963–1968 — Hotline & Arms Control Treaties',
          b: [
            '**Hotline (Jun 1963):** Direct Moscow–Washington teletype link replaced slow telegrams.',
            '**Limited Test Ban (Aug 63):** Banned air, sea & space atomic tests; followed by **Outer Space Treaty (67)** and **Nuclear Non-Proliferation Treaty (NPT, 68)**.',
            '**Khrushchev ousted (Oct 1964):** With Turkey’s swap secret, he looked weak — replaced by **Leonid Brezhnev**.',
          ],
        },
      ],
      chron: [['Jan 1959', 'Cuban Revolution'], ['17 Apr 61', 'Bay of Pigs fails'], ['14 Oct 62', 'U-2 missile photos'], ['22–24 Oct', 'Quarantine; ships stop'], ['28 Oct 62', 'Secret Turkey swap'], ['1963–68', 'Hotline & 3 treaties']],
      pov: [
        ['Saw Soviet nukes 90 miles from Miami as an unacceptable first-strike threat demanding firm quarantine.', 'Celebrated holding nerve while avoiding nuclear war; kept Turkey deal hidden for decades.'],
        ['Framed missiles as defending Cuba after Bay of Pigs and matching US Jupiter missiles in Turkey.', 'Felt crisis forced Washington to respect Cuba and enter arms talks as equals.'],
      ],
      sig: [
        '**Closest humanity came to nuclear war** — forcing direct crisis rails and three landmark treaties.',
        'Destroyed Khrushchev’s standing inside the Kremlin, ushering in **hardline Brezhnev** (→ Map p. 19 & Deep Dive p. 20).',
      ],
      figures: [['Fidel Castro', 'Cuban leader (1959+)'], ['John F. Kennedy', 'Ordered naval quarantine'], ['Vasili Arkhipov', 'Stopped sub B-59 launch']],
      terms: [['Quarantine', '500-mile naval cordon (not “blockade”)'], ['ExComm', 'JFK crisis advisers'], ['DEFCON 2', 'Near-war US alert'], ['NPT (1968)', 'Curbed nuclear spread'], ['Hotline (1963)', 'Direct US–USSR link'], ['Test Ban (1963)', 'No air/sea/space nukes']],
      stats: [['90 mi', 'Cuba–Florida'], ['13 days', 'Oct 1962 crisis'], ['1963', 'Hotline & LTBT']],
      studio: [
        ['1 · Sketch', 'pencil', 'Public vs Secret Deal', 'Draw a 2-row box: top = **Public (No Cuba invasion)**, bottom = **Secret (US Jupiters out of Turkey)**.', '**Check:** 28 Oct 1962'],
        ['2 · Speak Aloud', 'speech', 'How 1962 Eased Risk', 'Cover the page and name all **4 post-Cuba safety rails (1963–68)** aloud, with one line on what each stopped.', '**Include:** Hotline, LTBT, OST, NPT'],
        ['3 · Judge', 'scale', 'Why JFK Picked Quarantine', 'Write 2 sentences explaining why **quarantine beat airstrikes** — and why Khrushchev still lost power in 1964.', '**Check:** Sub B-59 (Arkhipov)'],
      ],
      mapRef: { num: 5, page: 19, label: 'Cuban Missile Ranges & Quarantine (1962)' },
      imgs: [{ src: 'images/gcse_cold_war/bay_of_pigs_captured_brigade_1961.jpg', cap: 'Captured Brigade 2506 exiles after **Bay of Pigs, Apr 1961**' }],
    },

    // 7. KT 2.3 (p. 21 <-> Recall pp. 50–51)
    {
      id: 'lesson_7',
      ktNum: 2,
      ktCode: 'KT 2.3',
      title: 'Opposition & Dubček’s Prague Spring',
      dates: 'Jan–Aug 1968',
      hookQuestion: 'Why Did Prague Spring Alarm Moscow?',
      flow: [
        { k: '1967–68', t: 'Stagnation under **Novotný** → **Dubček** takes over' },
        { k: 'Apr 1968', t: '**Action Programme**: “socialism with a human face”' },
        { k: 'Jun 1968', t: 'No censorship → **KAN** & **Two Thousand Words**' },
        { k: 'Jul–Aug', t: 'Ulbricht/Gomułka panic → **Warsaw Letter** deadlock' },
      ],
      sections: [
        {
          h: '1 · JAN–APR 1968 — Novotný Out, Action Programme In',
          b: [
            '**Rising opposition:** Economy stalled under hardliner **Antonín Novotný**; student protests in 1967 pushed him out for **Alexander Dubček (Jan 68)**.',
            '**“Socialism with a human face”:** Dubček kept communism yet wanted popular consent, ending **StB secret-police terror** and freeing travel.',
            '**Ota Šik’s reforms:** Loosened state quotas so factories built consumer goods — alarming Moscow about drift towards Western trade.',
          ],
        },
        {
          h: '2 · SPRING 1968 — Free Speech Outran Dubček',
          b: [
            '**Stayed in Warsaw Pact:** Remembering Hungary 1956, Dubček promised to stay inside the **Warsaw Pact & Comecon**.',
            '**Independent clubs:** Ending censorship let non-communist clubs (**KAN**) talk openly of multi-party votes and expose Stalinist crimes on TV.',
            '**Two Thousand Words (27 Jun):** Writer **Ludvík Vaculík** urged strikes against hardliners — Moscow read this as open counter-revolution.',
          ],
        },
        {
          h: '3 · SUMMER 1968 — Border Panic & Warsaw Letter',
          b: [
            '**Strategic border:** Czechoslovakia sat right beside **West Germany** — slicing the Warsaw Pact shield cleanly in two if lost.',
            '**Ally pressure:** East Germany’s **Ulbricht** and Poland’s **Gomułka** feared reform spreading to their own citizens.',
            '**Deadlock (Jul–Aug):** Stern **Warsaw Letter (15 Jul)** and **Bratislava talks (3 Aug)** failed to bring censorship back.',
          ],
        },
      ],
      chron: [['Jan 1968', 'Dubček replaces Novotný'], ['Apr 1968', 'Action Programme'], ['27 Jun 68', 'Two Thousand Words'], ['15 Jul 68', 'Warsaw Letter warning'], ['3 Aug 68', 'Bratislava deadlock'], ['Aug 1968', 'Tito & Ceaușescu visit']],
      pov: [
        ['Saw free press, travel, and fairer shops as reviving — not destroying — genuine socialism.', 'Believed staying loyal to the Warsaw Pact would keep Soviet tanks away.'],
        ['Feared ending censorship destroyed Communist Party control faster than Dubček could contain it.', 'Worried Western loans or NATO links along West Germany’s border threatened bloc security.'],
      ],
      sig: [
        'Showed **economic and free-speech reform alone** terrified Moscow — even without quitting the Pact.',
        'United **nervous allies** beside Brezhnev to demand military intervention (→ p. 22).',
      ],
      figures: [['Alexander Dubček', 'Prague Spring leader'], ['Antonín Novotný', 'Ousted Stalinist ruler'], ['Ludvík Vaculík', 'Two Thousand Words']],
      terms: [['Prague Spring', '1968 Czech reform wave'], ['Censorship', 'State ban on free press'], ['Warsaw Letter', '5-ally July warning'], ['KAN', 'Independent political club'], ['Action Programme', 'Apr 1968 Dubček reforms'], ['StB', 'Czech secret police']],
      stats: [['Apr 1968', 'Action Programme'], ['2,000', 'words manifesto (Jun)'], ['5 allies', 'signed Warsaw Letter']],
      studio: [
        ['1 · Sketch', 'pencil', 'Dubček’s Reform Balance', 'Draw a see-saw: left = **Stayed in Warsaw Pact**, right = **Free press, KAN & Ota Šik** — circle what scared allies.', '**Check:** Action Programme'],
        ['2 · Speak Aloud', 'speech', 'Why Allies Panicked', 'Cover the page and explain aloud why **Ulbricht (GDR)** and **Gomułka (Poland)** pressed Brezhnev during summer 1968.', '**Include:** West German border'],
        ['3 · Judge', 'scale', 'Doomed From April 1968?', 'Write 2 sentences judging whether **free speech** or **Two Thousand Words** finally broke talks with Moscow.', '**Check:** Warsaw Letter (Jul)'],
      ],
      imgs: [{ src: 'images/gcse_cold_war/kt2/cw_l8_banner_wenceslas_square_prague.jpg', cap: '**Wenceslas Square, Prague** — centre of 1968 debate & protest' }],
    },

    // 8. KT 2.4 (p. 22 <-> Recall pp. 52–53)
    {
      id: 'lesson_8',
      ktNum: 2,
      ktCode: 'KT 2.4',
      title: 'Czechoslovakia Invasion & Brezhnev Doctrine',
      dates: '1968–1970',
      hookQuestion: 'What Did the Brezhnev Doctrine Seal?',
      flow: [
        { k: '20 Aug 68', t: '**500,000 Pact troops** invade; **passive resistance**' },
        { k: 'Sep 1968', t: '**Brezhnev Doctrine**: one-party rule mandatory' },
        { k: '1969', t: '**Jan Palach** protest; **Husák** purges 500,000' },
        { k: 'Global', t: 'US out (Vietnam); **China & Eurocommunists** split' },
      ],
      sections: [
        {
          h: '1 · AUG 1968 — 500,000 Troops & Passive Defiance',
          b: [
            '**Midnight invasion (20–21 Aug):** Soviet paratroopers took **Prague Airport**; **500,000 Pact troops** (USSR, Poland, Hungary, Bulgaria, GDR backing) crossed 4 borders.',
            '**Passive defiance:** Dubček barred gunfire; citizens twisted street signs, argued in Russian, and ran **hidden basement radios**.',
            '**Low immediate toll:** Non-violence avoided a Budapest bloodbath — keeping invasion deaths **below 100**.',
          ],
        },
        {
          h: '2 · SEPT 1968–1969 — Brezhnev Doctrine & Husák',
          b: [
            '**Brezhnev Doctrine (Pravda, Sep 68):** Declared every ally **must keep one-party rule** and Warsaw Pact unity — or face joint invasion.',
            '**Moscow Protocol & Palach:** Dubček was forced to restore censorship; **Jan Palach** set himself on fire in Wenceslas Square (**Jan 1969**).',
            '**Normalisation (Apr 69):** Loyal **Gustáv Husák** replaced Dubček, purging nearly **500,000 reformers** over 20 years.',
          ],
        },
        {
          h: '3 · GLOBAL REACTION — Outrage & Communist Split',
          b: [
            '**Western limits:** President **LBJ** condemned Moscow and scrapped a summit, yet **sent zero troops** (tied down in Vietnam & respecting bloc lines).',
            '**UN vetoed:** USSR blocked Security Council action; Western crowds marched.',
            '**Split left-wing unity:** **Romania (Ceaușescu), Yugoslavia (Tito), Albania** (quit Pact) & **Mao’s China** denounced Moscow; **Eurocommunists** broke away.',
          ],
        },
      ],
      chron: [['20 Aug 68', '500k Pact invasion'], ['Sep 1968', 'Brezhnev Doctrine'], ['Sep 1968', 'Albania quits Pact'], ['16 Jan 69', 'Jan Palach protest'], ['Apr 1969', 'Husák normalisation'], ['1969+', 'Eurocommunism splits']],
      pov: [
        ['Passive resistance won moral admiration worldwide while exposing Soviet brutality without starting WW3.', 'Romania, China & Western Communist parties broke openly with Kremlin orders.'],
        ['Framed invasion as defending socialist fraternity against counter-revolution on NATO’s flank.', 'Written doctrine warned every satellite for 20 years that reform ended at Moscow’s border.'],
      ],
      sig: [
        'Froze Eastern European politics for **twenty years** until Gorbachev scrapped the doctrine in 1988.',
        'Fractured **global communism** — pushing China closer to Nixon’s USA in 1972 (→ Map p. 23).',
      ],
      figures: [['Leonid Brezhnev', 'Issued 1968 Doctrine'], ['Gustáv Husák', '20-year normalisation purge'], ['Jan Palach', 'Student martyr (Jan 69)']],
      terms: [['Brezhnev Doctrine', 'Joint force rule (1968)'], ['Passive resistance', 'Non-violent defiance'], ['Normalisation', 'Husák purge era'], ['Eurocommunism', 'Independent West CPs'], ['Operation Danube', 'Aug 1968 Pact invasion'], ['Moscow Protocol', 'Forced end of reforms']],
      stats: [['500,000', 'invading Pact troops'], ['<100', 'killed in Aug 1968'], ['500k', 'purged under Husák']],
      studio: [
        ['1 · Sketch', 'pencil', 'Doctrine Ripple Map', 'Put **Brezhnev Doctrine (Sep 68)** in the centre with 3 arrows: **Husák purges**, **US silence (Vietnam)** & **China/Euro split**.', '**Check:** Albania quit Pact'],
        ['2 · Speak Aloud', 'speech', 'Hungary vs Prague Contrast', 'Cover the page and state aloud **2 clear ways** Prague’s passive defiance kept deaths far below Budapest 1956.', '**Include:** <100 vs ~2,500'],
        ['3 · Judge', 'scale', 'Strength or Weakness?', 'Write 2 sentences judging whether **500,000 troops** strengthened Soviet security or damaged Communist unity more.', '**Check:** Jan Palach (Jan 69)'],
      ],
      mapRef: { num: 6, page: 23, label: 'Warsaw Pact Invasion (Aug 1968)' },
      imgs: [{ src: 'images/gcse_cold_war/kt2/cw_l7_b4_josip_broz_tito_archival.jpg', cap: '**Marshal Tito** of Yugoslavia — backed Dubček & condemned the 1968 invasion' }],
    },

    // 9. KT 3.1 (p. 24 <-> Recall pp. 54–55)
    {
      id: 'lesson_9',
      ktNum: 3,
      ktCode: 'KT 3.1',
      title: 'Détente, SALT & Helsinki Accords',
      dates: '1970–1979',
      hookQuestion: 'How Far Did Détente Ease Tensions?',
      flow: [
        { k: '1970–72', t: 'Vietnam/economy push **Détente** & **Nixon in China**' },
        { k: 'May 1972', t: '**SALT 1 & ABM Treaty** — caps tubes, **not MIRVs**' },
        { k: 'Aug 1975', t: '**Helsinki Accords**: 3 Baskets (borders, trade, **rights**)' },
        { k: 'Jun 1979', t: '**SALT 2** signed — **left unratified** after Kabul' },
      ],
      sections: [
        {
          h: '1 · 1970–1975 — Détente & SALT 1 Pact',
          b: [
            '**Pragmatic thaw:** Both capitals sought lower arms bills (US domestic strains; USSR grain shortages & **China split** after **Nixon visited Mao, Feb 72**).',
            '**SALT 1 & ABM (May 1972):** **Nixon & Brezhnev** froze missile launchers for 5 years and limited missile shields to 2 sites each — preserving MAD.',
            '**Key loophole:** SALT 1 left **MIRVs** (multiple warheads per missile) unchecked; **Apollo–Soyuz (Jul 75)** beamed orbital warmth to TVs.',
          ],
        },
        {
          h: '2 · AUG 1975 — Three Baskets at Helsinki',
          b: [
            '**Basket 1 (Security):** **35 nations** formally recognised Europe’s post-1945 borders (including East Germany) — huge win for Brezhnev.',
            '**Basket 2 (Cooperation):** Boosted East–West trade, science, and grain sales.',
            '**Basket 3 (Human Rights):** Pledged free speech & travel — inspiring **Helsinki Watch** & Prague’s **Charter 77** (Václav Havel).',
          ],
        },
        {
          h: '3 · 1977–1979 — SALT 2 & Détente Strain',
          b: [
            '**Carter rights push:** Open letters to dissident **Andrei Sakharov** angered Moscow.',
            '**SALT 2 (18 Jun 1979):** Capped launchers at **2,400** (→2,250) and curbed multi-warhead missiles.',
            '**Too late:** US senators attacked new Soviet **SS-20 missiles** & African allies; Carter pulled SALT 2 after **Dec 1979 Kabul**.',
          ],
        },
      ],
      chron: [['Feb 1972', 'Nixon visits China'], ['May 1972', 'SALT 1 & ABM'], ['Jul 1975', 'Apollo–Soyuz'], ['Aug 1975', 'Helsinki Accords'], ['Jun 1979', 'SALT 2 signed'], ['Dec 1979', 'SALT 2 pulled']],
      pov: [
        ['Managed nuclear danger cheaply while Basket 3 exposed Soviet human-rights abuses globally.', 'Critics warned Détente handed Moscow border recognition & grain without curbing SS-20s.'],
        ['Won formal Western recognition of East Germany and rough nuclear parity as an equal superpower.', 'Resented Carter’s human-rights letters as interference inside Soviet internal affairs.'],
      ],
      sig: [
        'Proved rivals could negotiate **landmark arms caps and borders** without direct friendship.',
        'Helsinki’s **Basket 3** planted peaceful cracks across Eastern Europe well before 1989 (→ Focus p. 25).',
      ],
      figures: [['Richard Nixon', 'China & SALT 1 (1972)'], ['Gerald Ford', 'Signed Helsinki (1975)'], ['Leonid Brezhnev', 'SALT 1, Helsinki & SALT 2']],
      terms: [['Détente', 'Relaxing of tensions'], ['MIRV', 'Multi-warhead missile'], ['ABM Treaty', '2 shield sites max'], ['Basket 3', 'Human rights pledge'], ['SALT 1 / 2', 'Strategic Arms Limits'], ['Charter 77', 'Czech human-rights group']],
      stats: [['1972', 'SALT 1 & ABM signed'], ['35', 'Helsinki Accord nations'], ['2,400', 'SALT 2 launcher cap']],
      studio: [
        ['1 · Sketch', 'pencil', 'SALT 1 Loophole Diagram', 'Sketch 1 rocket splitting into **multiple warheads (MIRVs)** — note why **SALT 1** capped tubes, not warheads.', '**Check:** May 1972 · ABM'],
        ['2 · Speak Aloud', 'speech', '3 Helsinki Baskets Blind', 'Cover the page and recite **Security, Economy & Human Rights** aloud, naming one gain for each side.', '**Include:** Charter 77 (Havel)'],
        ['3 · Judge', 'scale', 'Genuine Thaw or Pause?', 'Write 2 sentences judging how far **1970s Détente** reduced superpower tension before December 1979.', '**Check:** SALT 2 unratified'],
      ],
      tocNote: '(Focus p. 25)',
      imgs: [{ src: 'images/gcse_cold_war/nixon_brezhnev_salt1_1972.jpg', cap: '**Nixon & Brezhnev** signing **SALT 1**, Moscow **May 1972**' }],
    },

    // 10. KT 3.2 (p. 26 <-> Recall pp. 56–57)
    {
      id: 'lesson_10',
      ktNum: 3,
      ktCode: 'KT 3.2',
      title: 'Afghanistan, Boycotts & Second Cold War',
      dates: '1979–1985',
      hookQuestion: 'How Did Afghanistan End Détente?',
      flow: [
        { k: 'Dec 1979', t: 'Soviet troops hit **Kabul** — kill Amin, install Karmal' },
        { k: '1980/84', t: '**Carter Doctrine**, grain ban & **Olympic boycotts**' },
        { k: '1981–83', t: '**Reagan** $1tn arms & **“Evil Empire” (1983)**' },
        { k: 'Mar 1983', t: '**SDI (“Star Wars”)** strains weak Soviet economy' },
      ],
      sections: [
        {
          h: '1 · DEC 1979–1980 — Afghanistan & Carter Doctrine',
          b: [
            '**Invasion (24–27 Dec 79):** Fearing Islamist revolt spreading into Soviet Asia, Brezhnev stormed **Kabul**, killed **Hafizullah Amin**, and installed **Babrak Karmal**.',
            '**Carter Doctrine (Jan 80):** Vowed force to protect **Persian Gulf oil**, banned US grain sales, pulled SALT 2, and armed **Mujahideen** (**Op. Cyclone**).',
            '**Olympic boycotts:** **60+ nations** skipped **Moscow 1980** (UK competed independently); USSR & 14 allies boycotted **LA 1984**.',
          ],
        },
        {
          h: '2 · 1981–1983 — Reagan’s “Second Cold War”',
          b: [
            '**$1tn+ arms build-up:** Reagan funded **Pershing II & Cruise** missiles in Europe, stealth jets & B-1 bombers — negotiating only from strength.',
            '**Reagan Doctrine:** Armed anti-communist rebels globally (later sending shoulder-fired **Stingers** downing Soviet helicopters in Afghanistan).',
            '**“Evil Empire” (Mar 83):** Sharp language + nuclear drills pushed fear to its highest peak since Cuba 1962.',
          ],
        },
        {
          h: '3 · 1983–1985 — Star Wars (SDI) Shock',
          b: [
            '**Strategic Defence Initiative (SDI, 23 Mar 1983):** Proposed orbital space lasers destroying incoming Soviet missiles — bypassing the **1972 ABM Treaty**.',
            '**Tech & money gap:** Lagging Soviet **microchips**, empty shops & **$8bn/year Afghan losses** meant Moscow could not match SDI.',
            '**Three funerals:** Brezhnev (82), Andropov (84) & Chernenko (85) died — handing power to reformer **Mikhail Gorbachev (Mar 85)**.',
          ],
        },
      ],
      chron: [['Dec 1979', 'Kabul invasion'], ['Jan 1980', 'Carter Doctrine'], ['Jul 1980', 'Moscow boycott'], ['Mar 1983', 'Evil Empire & SDI'], ['Jul 1984', 'LA Games boycott'], ['Mar 1985', 'Gorbachev takes power']],
      pov: [
        ['Saw Kabul as proof Détente was exploited for warm-water ports & Gulf oil expansion.', 'Believed tough spending & SDI forced Moscow to negotiate real disarmament.'],
        ['Framed Kabul as securing a chaotic southern border against CIA-backed Islamist rebels.', 'Viewed SDI as an aggressive first-strike shield tearing up the 1972 ABM Treaty.'],
      ],
      sig: [
        'Shattered **ten years of Détente inside one month** — turning 1980–84 into a dangerous freeze.',
        '**Afghan quagmire + SDI** exhausted Soviet cash and morale, forcing Gorbachev’s pivot (→ Map p. 27).',
      ],
      figures: [['Jimmy Carter', 'Carter Doctrine (1980)'], ['Ronald Reagan', '$1tn arms & SDI (83)'], ['Babrak Karmal', 'Installed in Kabul']],
      terms: [['Mujahideen', 'Afghan rebel fighters'], ['Carter Doctrine', 'Defend Gulf oil by force'], ['SDI', 'Space missile shield'], ['Second Cold War', '1979–85 freeze'], ['Op. Cyclone', 'CIA arms to Mujahideen'], ['Olympic boycott', '60+ skipped Moscow 80']],
      stats: [['60+', 'skipped Moscow 1980'], ['$1tn+', 'Reagan defence spend'], ['$8bn/yr', 'Soviet Afghan cost']],
      studio: [
        ['1 · Sketch', 'pencil', 'End-of-Détente Dominoes', 'Draw 4 tiles: **Dec 79 Kabul → Jan 80 Carter Doctrine → Boycotts (80/84) → SDI (Mar 83)** with 1 impact each.', '**Check:** SALT 2 pulled'],
        ['2 · Speak Aloud', 'speech', 'Why SDI Scared Moscow', 'Cover the page and explain aloud why **proposed space lasers** rattled a struggling Soviet economy in 1983.', '**Include:** Tech & cash gap'],
        ['3 · Judge', 'scale', 'Carter vs Reagan Role', 'Write 2 sentences noting why **Carter (1979–80)** ended Détente first, before **Reagan** escalated the arms race.', '**Check:** SALT 2 pulled & SDI'],
      ],
      mapRef: { num: 7, page: 27, label: 'Afghanistan & Carter Doctrine (1979–80)' },
      imgs: [{ src: 'images/gcse_cold_war/reagan_sdi_speech_1983.jpg', cap: '**Reagan** announcing **SDI (“Star Wars”)** from the Oval Office, **Mar 1983**' }],
    },

    // 11. KT 3.3 (p. 28 <-> Recall pp. 58–59)
    {
      id: 'lesson_11',
      ktNum: 3,
      ktCode: 'KT 3.3',
      title: 'Gorbachev’s “New Thinking” & Summits',
      dates: '1985–1989',
      hookQuestion: 'How Did Summits End Cold War Fear?',
      flow: [
        { k: '1985–86', t: '**25% GDP arms** → **Perestroika, Glasnost & Chernobyl**' },
        { k: '1985–86', t: '**Geneva** warmth → **Reykjavik** stalls on SDI' },
        { k: 'Dec 1987', t: '**INF Treaty**: **2,600+ missiles** destroyed' },
        { k: '1988–89', t: '**Red Square**, **500k Soviet cut** & **Malta** ends war' },
      ],
      sections: [
        {
          h: '1 · 1985–1986 — Crisis Reform: Perestroika & Glasnost',
          b: [
            '**Economic emergency:** Defence ate **~25% of GDP** while **15,000 Soviets** died in Afghanistan — shops lacked basic food & shoes.',
            '**Perestroika & Glasnost:** Loosened factory quotas & allowed small private shops; eased press bans (hastened by **Chernobyl, Apr 1986** cover-up).',
            '**New thinking:** Freed dissident **Sakharov (Dec 86)** and realised security required cutting arms — not outspending America.',
          ],
        },
        {
          h: '2 · 1985–1987 — Geneva, Reykjavik & INF Treaty',
          b: [
            '**Geneva (Nov 1985):** Personal fireside rapport — agreed nuclear war *“can never be won and must never be fought”*.',
            '**Reykjavik (Oct 1986):** Bold plan to scrap nukes stalled over **SDI** — yet showed huge cuts were within reach.',
            '**INF Treaty (8 Dec 1987):** Unlinked from SDI; destroyed **2,600+ land missiles (500–5,500 km)** under **live rival inspections**.',
          ],
        },
        {
          h: '3 · 1988–1989 — Red Square, UN Cut & Withdrawal',
          b: [
            '**Moscow Summit (May 1988):** Walking Red Square, Reagan retired his **“Evil Empire”** label on world TV.',
            '**UN speech (7 Dec 1988):** Gorbachev cut **500,000 troops** and **dropped the Brezhnev Doctrine** — ending tank threats in Eastern Europe.',
            '**Afghan exit & Malta (1989):** Last troops left Kabul (**Feb 89**); **Bush & Gorbachev** met off Malta (**Dec 89**), ending Cold War hostility.',
          ],
        },
      ],
      chron: [['Mar 1985', 'Gorbachev leads USSR'], ['Nov 1985', 'Geneva Summit'], ['Apr 1986', 'Chernobyl disaster'], ['Oct 1986', 'Reykjavik Summit'], ['8 Dec 87', 'INF Treaty signed'], ['Dec 1988', '500k Soviet troop cut']],
      pov: [
        ['Credited Reagan’s firm spending and SDI with bringing Gorbachev to the negotiating table.', 'Celebrated live INF missile destruction as proof trust could be verified.'],
        ['Saw Gorbachev’s bold new thinking and honesty about economic crisis as the real driver of peace.', 'Argued dropping the Brezhnev Doctrine mattered even more than treaties for freeing Europe.'],
      ],
      sig: [
        'Achieved the **first treaty ever to destroy live nuclear missiles** — ending arms-race panic.',
        'Removing Soviet military threats left **Eastern European Communist leaders standing alone** (→ Deep Dive p. 29).',
      ],
      figures: [['Mikhail Gorbachev', 'New thinking & INF'], ['Ronald Reagan', 'Summits & INF Treaty'], ['George H. W. Bush', '1989 Malta Summit']],
      terms: [['Perestroika', 'Economic restructuring'], ['Glasnost', 'Openness / freer press'], ['INF Treaty', 'Cut 500–5,500 km missiles'], ['New thinking', 'Ending bloc confrontation'], ['Chernobyl (1986)', 'Nuclear leak forced Glasnost'], ['Malta (1989)', 'Bush–Gorbachev war end']],
      stats: [['25%', 'Soviet GDP on defence'], ['2,600+', 'INF missiles destroyed'], ['500,000', 'Soviet troops cut (UN, Dec 88)']],
      studio: [
        ['1 · Sketch', 'pencil', 'Summit Escalator (85–89)', 'Draw 4 steps: **Geneva (85) → Reykjavik (86) → INF (Dec 87) → Red Square & UN Cut (88)** with 1 phrase each.', '**Check:** 2,600+ destroyed'],
        ['2 · Speak Aloud', 'speech', 'Home Crisis → Peace', 'Cover the page and explain aloud why **25% GDP arms**, **shortages & Chernobyl** pushed Gorbachev to negotiate.', '**Include:** Perestroika/Glasnost'],
        ['3 · Judge', 'scale', 'INF vs UN Speech (1988)', 'Write 2 sentences judging whether **destroying missiles (INF)** or **scrapping force (UN 88)** mattered more.', '**Check:** Feb 89 Afghan exit'],
      ],
      imgs: [{ src: 'images/upgraded/gcse-cw-cme/cw_l11_reagan_gorbachev_reykjavik_1986.jpg', cap: '**Reagan & Gorbachev** at Höfði House, **Reykjavik (Oct 1986)**' }],
    },

    // 12. KT 3.4 (p. 30 <-> Recall pp. 60–61)
    {
      id: 'lesson_12',
      ktNum: 3,
      ktCode: 'KT 3.4',
      title: 'Berlin Wall Fall & Collapse of the USSR',
      dates: '1989–1991',
      hookQuestion: 'How Did Soviet Power Fall So Fast?',
      flow: [
        { k: 'May–Nov 89', t: '**Sinatra Doctrine**: Hungary, Poland & **Berlin Wall (9 Nov)**' },
        { k: 'Nov 89–90', t: '**Velvet Revolution**, Romania & **Reunification (Oct 90)**' },
        { k: '1990–91', t: 'Warsaw Pact ends (Jul 91); **Baltics** break away' },
        { k: 'Aug–Dec 91', t: '**Aug coup fails** → **CIS** → **USSR ends (25 Dec)**' },
      ],
      sections: [
        {
          h: '1 · MAY–NOV 1989 — Grip Loosened & Wall Fell',
          b: [
            '**Hungary & Poland:** Hungary cut its Austrian border wire (**May 89**); **Lech Wałęsa’s Solidarity** won **99/100** Polish Senate seats (**Jun 89**).',
            '**No Soviet tanks:** Under the **“Sinatra Doctrine”** (let allies “do it their way”), Moscow stayed silent.',
            '**Fall of Berlin Wall (9 Nov 89):** After **70k marched in Leipzig**, spokesman **Schabowski** fumbled notes live — crowds forced checkpoints open.',
          ],
        },
        {
          h: '2 · NOV 1989–OCT 1990 — Revolutions & One Germany',
          b: [
            '**Velvet & Bulgaria:** Prague’s peaceful **Velvet Revolution** lifted **Václav Havel**; Bulgaria dropped long-serving leader Zhivkov.',
            '**Romania (Dec 89):** Only violent revolt — soldiers switched sides and executed dictator **Ceaușescu (25 Dec 89)**.',
            '**Reunification (3 Oct 90):** West German Chancellor **Helmut Kohl** offered loans to the USSR; united Germany entered **NATO**.',
          ],
        },
        {
          h: '3 · 1991 — End of the Warsaw Pact & USSR Collapsed',
          b: [
            '**End of the Warsaw Pact (1 Jul 91):** Freed allies abandoned military ties (Mar) and shut the Pact completely; Baltics broke away.',
            '**Failed August coup (19 Aug 91):** Hardliners seized Gorbachev in Crimea; Russian President **Boris Yeltsin** stood atop a tank, crushing it in 72 hours.',
            '**USSR dissolved (25 Dec 91):** After 90% of Ukrainians backed independence, **CIS** replaced the Union; Gorbachev resigned as red flag came down.',
          ],
        },
      ],
      chron: [['May/Jun 89', 'Hungary & Poland'], ['9 Nov 89', 'Berlin Wall falls'], ['Dec 1989', 'Havel; Ceaușescu shot'], ['3 Oct 90', 'German reunification'], ['1 Jul 1991', 'Warsaw Pact ends'], ['25 Dec 91', 'USSR dissolved']],
      pov: [
        ['Celebrated peaceful citizen courage — Solidarity, Leipzig marches & Velvet Revolution — ending forced division.', 'Reagan’s pressure & NATO unity contributed, yet ordinary people broke the fear barrier.'],
        ['Hardliners saw 1989–91 as betraying 1945 wartime sacrifices and collapsing superpower strength.', 'Gorbachev aimed to reform and save socialism — losing control of Glasnost nationalism.'],
      ],
      sig: [
        'Without Soviet tanks, **forty years of Eastern European rule vanished in twelve months**.',
        'Dissolving the USSR replaced bipolar rivalry with **15 independent states** (→ Map p. 31 & Domino p. 34).',
      ],
      figures: [['Lech Wałęsa', 'Solidarity leader (Poland)'], ['Václav Havel', 'Prague Velvet president'], ['Boris Yeltsin', 'Beat 1991 coup; CIS']],
      terms: [['Sinatra Doctrine', 'Allies chose own path'], ['Solidarity', 'Polish free trade union'], ['Velvet Revolution', 'Peaceful Nov 89 Prague'], ['CIS', 'Post-Soviet states link'], ['Belavezha (1991)', 'Pact dissolving USSR'], ['Reunification', 'One Germany, 3 Oct 1990']],
      stats: [['99/100', 'Solidarity Senate seats'], ['9 Nov 89', 'Berlin Wall opened'], ['15', 'new ex-Soviet republics']],
      studio: [
        ['1 · Sketch', 'pencil', '1989–91 Exit Timeline', 'Draw a line from **May 89 Hungary → 9 Nov Wall → 3 Oct 90 Unity → Jul 91 Pact → 25 Dec 91 USSR end**.', '**Check:** Aug 1991 coup'],
        ['2 · Speak Aloud', 'speech', 'Why Collapse Came Fast', 'Cover the page and explain aloud in 45 seconds how **Sinatra Doctrine** + **citizen marches** toppled 6 regimes.', '**Include:** Yeltsin & CIS'],
        ['3 · Judge', 'scale', 'Main Reason USSR Fell', 'Write 2 sentences weighing **economic strain**, **Gorbachev’s reforms** & **Eastern European people power**.', '**Check:** Stop at 25 Dec 91'],
      ],
      mapRef: { num: 8, page: 31, label: 'Collapse of Bloc & USSR (1989–91)' },
      imgs: [{ src: 'images/gcse_cold_war/kt3/cw_l11_b4_bush_gorbachev_malta_1989.jpg', cap: '**Gorbachev & Bush** at the **Malta Summit, Dec 1989** — declaring Cold War over' }],
    },
  ],

  // Paper 2P Exam Quick-Map (p. 72) — 2026+ revised specification
  examQuickMap: {
    duration: '55 mins (within 1 hr 50m combined Paper 2)',
    totalMarks: '32 marks · 0 SPaG · Pure AO1 / AO2 (NO Sources)',
    questions: [
      {
        code: 'Q1(a) & Q1(b)',
        marks: '4 + 4 = 8m',
        mins: '~12 mins',
        stem: 'Explain one consequence of [Event A]. / Explain one consequence of [Event B].',
        formula: 'State one clear outcome AFTER the event → give 2 exact facts/dates → link “This meant that…”',
        avoid: 'Do NOT describe causes or retell the event itself.',
      },
      {
        code: 'Q2',
        marks: '8 marks',
        mins: '~15 mins',
        stem: 'Write a narrative account analysing the key events of… (2 bullet prompts)',
        formula: '3 linked chronological stages (3+ aspects for Level 3) + own knowledge + causal links (“This led to…”).',
        avoid: 'Never write a diary-style list of dates with no links.',
      },
      {
        code: 'Q3 (Pick 2 of 3)',
        marks: '8 + 8 = 16m',
        mins: '~22 mins',
        stem: 'Explain the importance of [X] for [Y].',
        formula: '2 sharp PEEL paragraphs per chosen event explaining WHAT DIFFERENCE X made for Y — not just what X was.',
        avoid: 'Never answer all 3 options, and zero Korea/Vietnam drift.',
      },
    ],
    markCaps: [
      ['1. Causes instead of consequences', 'Q1 scores only what happened AFTER the event.'],
      ['2. Unlinked Q2 storytelling', 'Without “as a result / this led to”, Q2 caps at Level 2.'],
      ['3. Only using 2 Q2 bullets', 'Always add your own 3rd aspect + specific facts.'],
      ['4. Describing X in Q3', 'Tie every sentence back to the Y target named in the stem.'],
      ['5. Wrong leader or decade', 'Stalin died in 1953! Never mix Nagy (56) with Dubček (68).'],
      ['6. Out-of-spec Asian wars', 'Do NOT write essays on Korea or Vietnam in 1HI0/P4.'],
    ],
  },

  // 8-Page Paper 2P Exam Masterclass, Mock Paper & Colour-Annotated Models (pp. 72–79)
  renderExamPages: renderColdWarExamPages,

  // 6 Verified Step-0 Paper 2P Mock Exam Stems (p. 73) — zero June 2024–26 repeats, zero Gate 6 overlaps!
  examPracticeBank: [
    {
      group: 'Question 1 — Consequences (4 + 4 marks · ~12 mins in your exercise book)',
      items: [
        { q: 'Q1(a) · KT 1', stem: 'Explain one consequence of the development of the atomic bomb (1945).', marks: '4m' },
        { q: 'Q1(b) · KT 3', stem: 'Explain one consequence of the Olympic boycotts (1980 and 1984).', marks: '4m' },
      ],
    },
    {
      group: 'Question 2 — Analytical Narrative (8 marks · ~15 mins · 3+ linked stages)',
      items: [
        {
          q: 'Q2 · KT 3',
          stem: 'Write a narrative account analysing the key events of détente in the 1970s.',
          bullets: ['SALT 1 (1972)', 'the Helsinki Accords (1975)'],
          marks: '8m',
        },
      ],
    },
    {
      group: 'Question 3 — Importance of Events (Pick 2 of 3 · 8 + 8 = 16 marks · ~22 mins)',
      items: [
        { q: 'Q3 Opt 1 · KT 1', stem: 'Explain the importance of the Truman Doctrine (1947) for the development of the Cold War.', marks: '8m' },
        { q: 'Q3 Opt 2 · KT 2', stem: 'Explain the importance of Kennedy’s visit to West Berlin (1963) for relations between East and West.', marks: '8m' },
        { q: 'Q3 Opt 3 · KT 3', stem: 'Explain the importance of the Carter Doctrine (1980) for superpower relations.', marks: '8m' },
      ],
    },
  ],

  // 4-Page Fillable Visual Knowledge Organiser Timeline (pp. 80–83 — 12 rows matching 12 lessons 1-to-1!)
  fillableTimelineOrganiser: [
    {
      pageNum: 80,
      ktBadge: 'PART 1 OF 4 · KT 1A · 1941–1955',
      heading: 'Fillable Visual Knowledge Organiser: 1941–1955',
      range: 'Grand Alliance, Containment & Berlin Blockade',
      accentKt: 1,
      hasExamClock: false,
      rows: [
        {
          ktNum: 1, code: '1.1', dates: '1941–45', title: 'Grand Alliance & Wartime Conferences', checkPages: 'Check: pp. 7–8',
          stages: [
            { tag: 'STAGE 1 · 1941–43', prompt: 'Alliance & Tehran', cue: 'Ideology, Second Front & UN' },
            { tag: 'STAGE 2 · FEB 1945', prompt: 'Yalta Conference', cue: '4 zones, $20bn & Poland clash' },
            { tag: 'STAGE 3 · JUL–AUG 45', prompt: 'Potsdam & A-Bomb', cue: 'New leaders, Trinity & Japan' },
          ],
          linkPrompt: 'Link → How did Potsdam and the atomic bomb poison trust entering 1946?',
          wordBank: ['Ideological differences', 'Second Front', '4 Allied zones', 'Truman & Attlee', 'Trinity test', 'Hiroshima / Nagasaki'],
        },
        {
          ktNum: 1, code: '1.2', dates: '1946–49', title: 'Telegrams, Satellites & Containment', checkPages: 'Check: pp. 9–10',
          stages: [
            { tag: 'STAGE 1 · 1946–48', prompt: 'Cables & Satellites', cue: 'Kennan, Novikov & Prague coup' },
            { tag: 'STAGE 2 · 1947', prompt: 'US Aid & Doctrine', cue: 'Greece/Turkey & $13bn+ Europe' },
            { tag: 'STAGE 3 · 1947–49', prompt: 'Soviet Blocs', cue: 'Cominform, Tito & Comecon' },
          ],
          linkPrompt: 'Link → How did Marshall Aid and Comecon split Europe economically?',
          wordBank: ['Long Telegram', 'Novikov Telegram', 'Iron Curtain', 'Truman Doctrine', 'Marshall Plan', 'Cominform / Comecon'],
        },
        {
          ktNum: 1, code: '1.3', dates: '1948–55', title: 'Berlin Airlift, NATO & Warsaw Pact', checkPages: 'Check: pp. 11–13',
          stages: [
            { tag: 'STAGE 1 · 1948–49', prompt: 'Blockade & Airlift', cue: 'Deutschmark & 275k flights' },
            { tag: 'STAGE 2 · 1949', prompt: 'NATO, FRG & GDR', cue: 'Article 5 & two Germanies' },
            { tag: 'STAGE 3 · 1949–55', prompt: 'Arms Race & Pact', cue: 'Soviet bomb, H-bomb & 1955' },
          ],
          linkPrompt: 'Link → Why did West Germany joining NATO trigger the Warsaw Pact?',
          wordBank: ['Trizonia / DM', '275k+ flights', 'NATO (Apr 1949)', 'FRG & GDR', 'RDS-1 / H-bombs', 'Warsaw Pact (1955)'],
        },
      ],
    },
    {
      pageNum: 81,
      ktBadge: 'PART 2 OF 4 · KT 1B–2A · 1956–1968',
      heading: 'Fillable Visual Knowledge Organiser: 1956–1968',
      range: 'Hungary 1956, Berlin Wall & Cuban Missile Crisis',
      accentKt: 2,
      hasExamClock: false,
      rows: [
        {
          ktNum: 1, code: '1.4', dates: 'Oct–Nov 56', title: 'Hungarian Uprising & Reaction', checkPages: 'Check: pp. 14–15',
          stages: [
            { tag: 'STAGE 1 · OCT 1956', prompt: 'Anger & Nagy Reforms', cue: 'Rákosi, Secret Speech & exit' },
            { tag: 'STAGE 2 · 4 NOV 56', prompt: 'Soviet Invasion', cue: '1,000+ tanks, 2,500 dead, Kádár' },
            { tag: 'STAGE 3 · REACTION', prompt: 'Western Limits', cue: 'Suez split & no US troops' },
          ],
          linkPrompt: 'Link → What red line did Hungary 1956 prove across Eastern Europe?',
          wordBank: ['ÁVH / Rákosi', 'Imre Nagy', 'Warsaw Pact exit', 'Operation Whirlwind', '200,000 refugees', 'Suez distraction'],
        },
        {
          ktNum: 2, code: '2.1', dates: '1958–63', title: 'Berlin Ultimatum, Summits & Wall', checkPages: 'Check: pp. 16–17',
          stages: [
            { tag: 'STAGE 1 · 1958–61', prompt: 'Refugees & Summits', cue: '2.7m brain drain, U-2 & Vienna' },
            { tag: 'STAGE 2 · AUG 1961', prompt: 'Berlin Wall Built', cue: '155 km ring & Checkpoint Charlie' },
            { tag: 'STAGE 3 · 1961–63', prompt: 'Impact & JFK Visit', cue: 'Ultimatum dropped & 1963 speech' },
          ],
          linkPrompt: 'Link → How did the Wall calm nuclear fear yet shame communism?',
          wordBank: ['2.7–3m refugees', '1958 Ultimatum', 'U-2 / Paris (1960)', '13 Aug 1961', 'Checkpoint Charlie', 'Ich bin ein Berliner'],
        },
        {
          ktNum: 2, code: '2.2', dates: '1959–68', title: 'Cuba Crisis & Arms Control Treaties', checkPages: 'Check: pp. 18–20',
          stages: [
            { tag: 'STAGE 1 · 1959–61', prompt: 'Castro & Bay of Pigs', cue: 'Sugar-oil deal & 72-hr defeat' },
            { tag: 'STAGE 2 · OCT 1962', prompt: 'Thirteen Days', cue: 'U-2, quarantine & Turkey swap' },
            { tag: 'STAGE 3 · 1963–68', prompt: 'Treaty Breakthrough', cue: 'Hotline, Test Ban, Space & NPT' },
          ],
          linkPrompt: 'Link → How did near-disaster in 1962 unlock the 1963–68 treaties?',
          wordBank: ['Fidel Castro', 'Bay of Pigs (61)', 'Naval quarantine', 'Secret Turkey swap', 'Hotline & LTBT (63)', 'OST (67) / NPT (68)'],
        },
      ],
    },
    {
      pageNum: 82,
      ktBadge: 'PART 3 OF 4 · KT 2B–3A · 1968–1979',
      heading: 'Fillable Visual Knowledge Organiser: 1968–1979',
      range: 'Prague Spring, Brezhnev Doctrine & 1970s Détente',
      accentKt: 2,
      hasExamClock: false,
      rows: [
        {
          ktNum: 2, code: '2.3', dates: 'Jan–Aug 68', title: 'Opposition & Dubček’s Prague Spring', checkPages: 'Check: p. 21',
          stages: [
            { tag: 'STAGE 1 · JAN–APR', prompt: 'Novotný to Dubček', cue: 'Action Programme & StB curb' },
            { tag: 'STAGE 2 · SPRING', prompt: 'Free Press & Clubs', cue: 'Pact loyalty vs KAN/manifesto' },
            { tag: 'STAGE 3 · SUMMER', prompt: 'Ally Panic', cue: 'West German border & warning' },
          ],
          linkPrompt: 'Link → Why did Dubček’s reforms scare allies despite Warsaw Pact loyalty?',
          wordBank: ['Antonín Novotný', 'Human face', 'Ota Šik', 'Two Thousand Words', 'Ulbricht & Gomułka', 'Warsaw Letter'],
        },
        {
          ktNum: 2, code: '2.4', dates: '1968–70', title: 'Invasion & Brezhnev Doctrine', checkPages: 'Check: pp. 22–23',
          stages: [
            { tag: 'STAGE 1 · AUG 1968', prompt: '500k Troop Strike', cue: 'Passive defiance & <100 killed' },
            { tag: 'STAGE 2 · 1968–69', prompt: 'Doctrine & Purges', cue: 'One-party rule, Palach & Husák' },
            { tag: 'STAGE 3 · GLOBAL', prompt: 'World Reaction', cue: 'Vietnam limit & left-wing split' },
          ],
          linkPrompt: 'Link → How did 1968 freeze Eastern Europe while splitting global communism?',
          wordBank: ['500,000 Pact troops', 'Passive resistance', 'Brezhnev Doctrine', 'Jan Palach (69)', 'Gustáv Husák', 'Eurocommunism'],
        },
        {
          ktNum: 3, code: '3.1', dates: '1970–79', title: 'Détente, SALT 1, Helsinki & SALT 2', checkPages: 'Check: pp. 24–25',
          stages: [
            { tag: 'STAGE 1 · 1970–72', prompt: 'China & SALT 1', cue: 'ABM limits & MIRV loophole' },
            { tag: 'STAGE 2 · AUG 1975', prompt: 'Helsinki Baskets', cue: 'Borders, trade & human rights' },
            { tag: 'STAGE 3 · 1977–79', prompt: 'SALT 2 Strain', cue: 'Carter rights, SS-20 & Kabul' },
          ],
          linkPrompt: 'Link → How did Helsinki Basket 3 weaken Moscow in the long run?',
          wordBank: ['Nixon in China (72)', 'SALT 1 & ABM', 'MIRVs unchecked', 'Helsinki (35 states)', 'Charter 77', 'SALT 2 (2,400 cap)'],
        },
      ],
    },
    {
      pageNum: 83,
      ktBadge: 'PART 4 OF 4 · KT 3B · 1979–1991',
      heading: 'Fillable Visual Knowledge Organiser: 1979–1991',
      range: 'Afghanistan, Reagan/SDI, Gorbachev & Collapse',
      accentKt: 3,
      hasExamClock: true,
      rows: [
        {
          ktNum: 3, code: '3.2', dates: '1979–85', title: 'Afghanistan, Boycotts & Second Cold War', checkPages: 'Check: pp. 26–27',
          stages: [
            { tag: 'STAGE 1 · 1979–80', prompt: 'Kabul & Carter', cue: '40th Army, oil vow & boycotts' },
            { tag: 'STAGE 2 · 1981–83', prompt: 'Reagan Pressure', cue: '$1tn arms & “Evil Empire”' },
            { tag: 'STAGE 3 · 1983–85', prompt: 'Star Wars (SDI)', cue: 'Space lasers & tech gap' },
          ],
          linkPrompt: 'Link → How did Kabul and SDI push Moscow to choose a reformer in 1985?',
          wordBank: ['Hafizullah Amin', 'Carter Doctrine', '1980 / 84 Boycotts', 'Mujahideen', 'Evil Empire (83)', 'SDI (Mar 1983)'],
        },
        {
          ktNum: 3, code: '3.3', dates: '1985–89', title: 'New Thinking, Summits & INF Treaty', checkPages: 'Check: pp. 28–29',
          stages: [
            { tag: 'STAGE 1 · 1985–86', prompt: 'Home Crisis Reform', cue: '25% GDP, Glasnost & Chernobyl' },
            { tag: 'STAGE 2 · 1985–87', prompt: 'Reagan Summits', cue: 'Geneva, Reykjavik & INF cuts' },
            { tag: 'STAGE 3 · 1988–89', prompt: 'Troop Pullbacks', cue: 'Red Square, 500k Soviet cut & Malta' },
          ],
          linkPrompt: 'Link → Why did scrapping the Brezhnev Doctrine trigger 1989?',
          wordBank: ['Perestroika', 'Glasnost', 'Chernobyl (1986)', 'Reykjavik (1986)', 'INF (2,600+ cut)', '500k Soviet cut (88)'],
        },
        {
          ktNum: 3, code: '3.4', dates: '1989–91', title: 'Berlin Wall Fall, Pact & USSR End', checkPages: 'Check: pp. 30–31, 34',
          stages: [
            { tag: 'STAGE 1 · 1989', prompt: 'Eastern Bloc Falls', cue: 'Hungary, Poland & 9 Nov Wall' },
            { tag: 'STAGE 2 · 1989–90', prompt: 'Revolts & Unity', cue: 'Velvet, Romania & Oct 90 NATO' },
            { tag: 'STAGE 3 · 1991', prompt: 'End of USSR', cue: 'Jul Pact end, Aug coup & CIS' },
          ],
          linkPrompt: 'Check scope ends strictly at 25 Dec 1991 — name 3 forces behind collapse:',
          wordBank: ['Sinatra Doctrine', 'Solidarity (99/100)', '9 Nov 1989 Wall', 'Velvet Revolution', 'Warsaw Pact (Jul 91)', 'CIS / 25 Dec 1991'],
        },
      ],
    },
  ],

  // 55-Minute Paper 2P Exam Clock (p. 83)
  examClock: [
    ['00–03 min', 'Plan', 'Read all stems; pick your 2 strongest Q3 options immediately.'],
    ['03–15 min', 'Q1(a) & Q1(b)', '2 × ~6 mins. One outcome AFTER each event + facts + “This meant…”.'],
    ['15–30 min', 'Q2 Narrative', '3+ linked chronological stages. Causal glue in every paragraph.'],
    ['30–52 min', 'Q3 (Two × 8m)', '~11 mins each. Explain WHAT DIFFERENCE X made for Y.'],
    ['52–55 min', 'Check', 'Confirm exact leaders, dates & zero Korea/Vietnam drift.'],
  ],

  // Clean provenance titles & repository labels for p. 84 (zero truncations, full CC BY creator attribution!)
  repoOverrides: {
    'images/cold_war/vladimir_lenin_speech_1920.jpg': 'RGAKFD, Krasnogorsk',
    'images/ks3_cold_war/cw_gr2_c54_candy_drop_berlin_1949.jpg': 'Nat. Museum of the USAF',
    'images/cold_war/u2_cuba_missile_site_1962.jpg': 'JFK Presidential Library',
    'images/cold_war/jfk_excomm_cabinet_room_1962.jpg': 'JFK Presidential Library',
    'images/gcse_cold_war/kt2/cw_l8_banner_wenceslas_square_prague.jpg': 'Commons (giggel)',
    'images/gcse_cold_war/kt2/cw_l7_b4_josip_broz_tito_archival.jpg': 'Nationaal Archief (NL)',
    'images/gcse_cold_war/soviet_tanks_hradcany_prague_1968.png': 'Swiss Embassy / Commons',
    'images/gcse_cold_war/reagan_sdi_speech_1983.jpg': 'Reagan Library / NARA',
    'images/gcse_cold_war/kt3/cw_l10_banner_salang_pass_snow.jpg': 'US Army Archive',
    'images/gcse_cold_war/kt3/cw_l9_b4_ss20_mobile_launcher_dia.jpg': 'US Dept. of Defense',
    'images/cold_war/museum/museum_04_trabant_601_nmusaf.jpg': 'NMUSAF / Clem Tillier',
    'images/gcse_cold_war/fdr_portrait_1944.jpg': 'Leon Perskie / NARA',
  },
  titleOverrides: {
    'images/gcse_cold_war/kt1/cw_map_l1_germany_berlin_four_zones_1945.svg': 'Map 1: Four-Zone Germany & Berlin (1945)',
    'images/gcse_cold_war/kt1/cw_map_l2_iron_curtain_satellites_1948.svg': 'Map 2: Iron Curtain & Marshall Plan (1946–49)',
    'images/gcse_cold_war/kt1/cw_map_l3_nato_vs_warsaw_pact_1955.svg': 'Map 3: NATO vs Warsaw Pact (1949–55)',
    'images/gcse_cold_war/kt2/cw_map_l5_berlin_wall_sectors_1961.svg': 'Map 4: Berlin Wall Sectors (1961)',
    'images/gcse_cold_war/kt2/cw_map_l6_cuban_missile_crisis_ranges_1962.svg': 'Map 5: Cuban Missile Crisis Ranges (1962)',
    'images/gcse_cold_war/kt2/cw_map_l8_warsaw_pact_invasion_czechoslovakia_1968.svg': 'Map 6: Prague Invasion (Aug 1968)',
    'images/gcse_cold_war/kt3/cw_map_l10_soviet_invasion_afghanistan_1979.svg': 'Map 7: Afghanistan & Carter Doctrine (1979–80)',
    'images/gcse_cold_war/kt3/cw_map_l12_collapse_eastern_bloc_ussr_1989_91.svg': 'Map 8: Eastern Bloc & USSR Collapse (1989–91)',
    'images/cold_war/vladimir_lenin_speech_1920.jpg': 'Lenin Addressing Red Army Troops (1920)',
    'images/gcse_cold_war/tehran_conference_1943.jpg': 'Stalin, Roosevelt & Churchill, Tehran (1943)',
    'images/cold_war/yalta_conference_1945.jpg': 'Big Three at Livadia Palace, Yalta (1945)',
    'images/gcse_cold_war/kt1/cw_l2_iconic_truman_churchill_fulton_1946.jpg': 'Truman & Churchill En Route to Fulton (1946)',
    'images/ks3_cold_war/cw_l3_b1_marshall_plan_germany_nara_541691.jpg': 'Marshall Plan Aid, West Berlin (1948–50)',
    'images/cold_war/berlin_airlift_c54_tempelhof.jpg': 'C-54 Landing at Tempelhof, Airlift (1948)',
    'images/ks3_cold_war/cw_gr2_c54_candy_drop_berlin_1949.jpg': 'USAF C-54 Candy Drop, Berlin Airlift (1948–49)',
    'images/gcse_cold_war/kt1/cw_l4_b4_suez_port_said_nov_1956.jpg': 'Smoke Over Port Said, Suez Crisis (1956)',
    'images/gcse_cold_war/carter_brezhnev_salt2_1979.jpg': 'Carter & Brezhnev Signing SALT 2, Vienna (1979)',
    'images/gcse_cold_war/apollo_soyuz_handshake_1975.jpg': 'Apollo–Soyuz Orbital Handshake (Jul 1975)',
    'scripts/assets/kdp/cover_gcse_cold_war_inf_1987.jpg': 'INF Treaty Signing, White House (1987)',
    'images/aqa_cold_war/ki_dwight_eisenhower.jpg': 'Official Portrait of Dwight D. Eisenhower',
    'images/aqa_cold_war/ki_richard_nixon.jpg': 'Official Portrait of Richard Nixon',
    'images/gcse_cold_war/soviet_tank_budapest_1956.jpg': 'Soviet Tank in Budapest Square (1956)',
    'images/gcse_cold_war/nixon_brezhnev_salt1_1972.jpg': 'Nixon & Brezhnev Signing SALT 1 (1972)',
    'images/gcse_cold_war/prague_invasion_cia_photo_1968.jpg': 'Prague Invasion Street Photo (1968, comparison)',
    'images/gcse_cold_war/kennedy_west_berlin_1963.jpg': 'Crowds Welcoming JFK, West Berlin (1963)',
    'images/gcse_cold_war/checkpoint_charlie_tanks_1961.jpg': 'US & Soviet Tanks, Checkpoint Charlie (1961)',
    'images/gcse_cold_war/bay_of_pigs_captured_brigade_1961.jpg': 'Captured Brigade 2506, Bay of Pigs (1961)',
    'images/cold_war/u2_cuba_missile_site_1962.jpg': 'U-2 Photo of San Cristóbal Missiles (1962)',
    'images/cold_war/jfk_excomm_cabinet_room_1962.jpg': 'JFK & ExComm in Cabinet Room (Oct 1962)',
    'images/cold_war/soviet_b59_submarine_1962.jpg': 'Soviet Submarine B-59 off Cuba (Oct 1962)',
    'images/gcse_cold_war/truman_signing_nato_1949.jpg': 'Dean Acheson Signing NATO Treaty (1949)',
    'images/gcse_cold_war/reagan_sdi_speech_1983.jpg': 'Reagan SDI Oval Office Address (1983)',
    'images/gcse_cold_war/kt3/cw_l10_banner_salang_pass_snow.jpg': 'Salang Pass, Hindu Kush, Afghanistan',
    'images/upgraded/gcse-cw-cme/cw_l11_reagan_gorbachev_reykjavik_1986.jpg': 'Reagan & Gorbachev at Höfði House (1986)',
    'images/gcse_cold_war/kt3/cw_l9_b4_ss20_mobile_launcher_dia.jpg': 'Soviet SS-20 Mobile Launcher Concept (1985)',
    'images/gcse_cold_war/kt3/cw_l10_b4_sdi_laser_satellite_1984.jpg': 'US DoD SDI Laser Satellite Concept (1984)',
    'images/gcse_cold_war/kt3/cw_l11_b4_bush_gorbachev_malta_1989.jpg': 'Gorbachev & Bush, Malta Summit (1989)',
    'images/gcse_cold_war/kt3/cw_l12_banner_brandenburg_gate_wall_1989.jpg': 'Brandenburg Gate Wall Opening (1989)',
    'images/gcse_cold_war/reagan_brandenburg_gate_1987.jpg': 'Ronald Reagan, Brandenburg Gate (1987)',
    'images/cold_war/museum/museum_04_trabant_601_nmusaf.jpg': 'Trabant 601 & Wall Slab (Clem Tillier)',
    'images/cold_war/candy_bomber_gail_halvorsen_1948.jpg': 'Lt. Gail Halvorsen, Berlin Airlift (1948)',
    'images/gcse_cold_war/kt2/cw_l8_banner_wenceslas_square_prague.jpg': 'Wenceslas Square, Prague (by giggel)',
    'images/gcse_cold_war/kt2/cw_l7_b4_josip_broz_tito_archival.jpg': 'Marshal Josip Broz Tito of Yugoslavia',
    'images/gcse_cold_war/soviet_tanks_hradcany_prague_1968.png': 'Soviet Tanks Near Hradčany, Prague (1968)',
    'images/gcse_cold_war/fdr_portrait_1944.jpg': 'Portrait of Franklin D. Roosevelt (1944)',
    'images/warfare_british_society/ki_winston_churchill.jpg': 'Winston Churchill VE Day Broadcast (1945)',
    'images/ks3_cold_war/cw_l1_cameo_stalin_portrait_1942.jpg': 'Portrait of Joseph Stalin (1942)',
    'images/ks3_cold_war/cw_l2_cameo_truman_portrait_1945.jpg': 'Portrait of Harry S. Truman (1945)',
    'images/cold_war/george_kennan_portrait_1947.jpg': 'Portrait of George F. Kennan (1947)',
    'images/gcse_cold_war/imre_nagy_portrait.jpg': 'Portrait of Imre Nagy (Hungary, 1956)',
    'images/ks3_cold_war/cw_l4_cameo_jfk_white_house_portrait_1963.jpg': 'Official Portrait of John F. Kennedy (1963)',
    'images/aqa_cold_war/ki_fidel_castro.jpg': 'Fidel Castro in Washington, D.C. (1959)',
    'images/aqa_cold_war/ki_alexander_dubcek.jpg': 'Portrait of Alexander Dubček (1968)',
    'images/gcse_cold_war/leonid_brezhnev_portrait.jpg': 'Portrait of Leonid Brezhnev',
    'images/gcse_cold_war/jimmy_carter_portrait_1977.jpg': 'Official Portrait of Jimmy Carter (1977)',
    'images/gcse_cold_war/ronald_reagan_portrait_1981.jpg': 'Official Portrait of Ronald Reagan (1981)',
    'images/ks3_cold_war/cw_l6_s4_gorbachev_white_house_1987.jpg': 'Mikhail Gorbachev, White House (1987)',
    'images/gcse_cold_war/kt2/cw_l5_b2_jfk_khrushchev_vienna_1961.jpg': 'Khrushchev & Kennedy, Vienna (1961)',
  },
};
