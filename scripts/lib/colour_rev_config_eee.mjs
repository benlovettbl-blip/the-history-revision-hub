/**
 * scripts/lib/colour_rev_config_eee.mjs
 *
 * Per-unit editorial config (~15% data layer) for the HistoryStep 86-page
 * Full-Colour 8.5 × 11 in (Standard Color) Visual Revision Guide & Active Recall Book (v1):
 *
 *   Early Elizabethan England, 1558–88 (`eee`)
 *   Aligned to Pearson Edexcel GCSE (9–1) History Paper 2B (Option B4, 1HI0/B4), 2026+
 *
 * Strictly 1558–1588 (1590 Roanoke relief coda only as spec-linked conclusion to 1587 colony).
 * Zero post-1588 AQA drift (zero 1601 Poor Law, zero 1599 Globe, zero Essex Rebellion).
 * Factual lock: all surviving Marian bishops except Anthony Kitchin of Llandaff refused the
 * Oath of Supremacy and were deprived (NEVER print "twenty-six Catholic bishops").
 * Zero school identifiers. Zero AI images. Zero external raster maps. Zero CC BY-SA images.
 * ALL visual assets commercially cleared via `scripts/audit_kdp_commercial_rights.cjs`.
 */

const THREAT_WAVE_1558_88_SVG = `<svg viewBox="0 0 720 206" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Elizabethan Crisis and Threat Wave, 1558 to 1588" style="width:100%;height:auto;display:block;">
  <defs>
    <linearGradient id="eeeWaveArea" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#92400E" stop-opacity="0.24"/>
      <stop offset="55%" stop-color="#1B4D3E" stop-opacity="0.10"/>
      <stop offset="100%" stop-color="#1E3A5F" stop-opacity="0.09"/>
    </linearGradient>
  </defs>
  <rect x="0" y="0" width="720" height="206" fill="#FAF7F0" stroke="#CBD5E1" stroke-width="1"/>
  <line x1="56" y1="30" x2="704" y2="30" stroke="#E2E8F0" stroke-width="0.9" stroke-dasharray="3,3"/>
  <line x1="56" y1="74" x2="704" y2="74" stroke="#E2E8F0" stroke-width="0.9" stroke-dasharray="3,3"/>
  <line x1="56" y1="118" x2="704" y2="118" stroke="#E2E8F0" stroke-width="0.9" stroke-dasharray="3,3"/>
  <line x1="56" y1="162" x2="704" y2="162" stroke="#94A3B8" stroke-width="1.2"/>
  <text x="10" y="34" font-family="Inter,Arial,sans-serif" font-size="9.2" font-weight="800" fill="#92400E">CRISIS</text>
  <text x="10" y="78" font-family="Inter,Arial,sans-serif" font-size="9.2" font-weight="700" fill="#475569">HIGH</text>
  <text x="10" y="122" font-family="Inter,Arial,sans-serif" font-size="9.2" font-weight="700" fill="#1B4D3E">TENSE</text>
  <text x="10" y="162" font-family="Inter,Arial,sans-serif" font-size="9.2" font-weight="800" fill="#14233C">CALM</text>
  <rect x="56" y="165" width="234" height="17" fill="#1B4D3E" fill-opacity="0.14"/>
  <rect x="290" y="165" width="250" height="17" fill="#92400E" fill-opacity="0.13"/>
  <rect x="540" y="165" width="164" height="17" fill="#1E3A5F" fill-opacity="0.14"/>
  <text x="173" y="177" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="8.9" font-weight="800" fill="#1B4D3E">1558–69 · SETTLEMENT</text>
  <text x="415" y="177" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="8.9" font-weight="800" fill="#92400E">1569–84 · PLOTS &amp; RIVALRY</text>
  <text x="622" y="177" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="8.9" font-weight="800" fill="#1E3A5F">1585–88 · WAR &amp; ARMADA</text>
  <path d="M68,94 L94,132 L166,144 L268,96 L300,56 L342,68 L416,102 L488,78 L544,50 L586,38 L628,48 L674,24 L694,126 L694,162 L68,162 Z" fill="url(#eeeWaveArea)"/>
  <polyline points="68,94 94,132 166,144 268,96 300,56 342,68 416,102 488,78 544,50 586,38 628,48 674,24 694,126" fill="none" stroke="#14233C" stroke-width="2.4" stroke-linejoin="round"/>
  <g font-family="Inter,Arial,sans-serif" font-size="8.8" font-weight="700" fill="#0F172A">
    <circle cx="68" cy="94" r="3.6" fill="#1B4D3E"/><text x="68" y="84" text-anchor="start">1558 · Debt &amp; France</text>
    <circle cx="94" cy="132" r="3.6" fill="#1B4D3E"/><text x="108" y="146" text-anchor="middle">1559 Act</text>
    <circle cx="166" cy="144" r="3.6" fill="#1B4D3E"/><text x="166" y="157" text-anchor="middle">1560–65</text>
    <circle cx="268" cy="96" r="3.8" fill="#1B4D3E"/><text x="262" y="85" text-anchor="end">1568 · Mary</text>
    <circle cx="300" cy="56" r="4.1" fill="#92400E"/><text x="300" y="45" text-anchor="middle">1569–70 · Earls &amp; Bull</text>
    <circle cx="342" cy="68" r="3.6" fill="#92400E"/><text x="342" y="92" text-anchor="middle">71 Ridolfi</text>
    <circle cx="488" cy="78" r="3.6" fill="#92400E"/><text x="504" y="102" text-anchor="middle">83 Throckmorton</text>
    <circle cx="544" cy="50" r="3.9" fill="#1E3A5F"/><text x="536" y="38" text-anchor="middle">85 Nonsuch</text>
    <circle cx="586" cy="38" r="3.9" fill="#1E3A5F"/><text x="580" y="24" text-anchor="middle">86–87 Mary</text>
    <circle cx="628" cy="48" r="3.6" fill="#1E3A5F"/><text x="628" y="66" text-anchor="middle">87 Cadiz</text>
    <circle cx="674" cy="24" r="4.8" fill="#92400E" stroke="#F6CF78" stroke-width="1.3"/><text x="668" y="13" text-anchor="end" fill="#92400E">1588 ARMADA PEAK</text>
    <circle cx="694" cy="126" r="3.6" fill="#1B4D3E"/>
  </g>
  <text x="376" y="198" text-anchor="middle" font-family="Lora,serif" font-style="italic" font-size="9.1" fill="#475569">External and internal danger dropped after 1559, climbed sharply after Mary Stuart arrived (1568) &amp; the Papal Bull (1570), and peaked in August 1588.</text>
</svg>`;

const POVERTY_DRIVERS_SVG = `<svg viewBox="0 0 720 156" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Five Linked Causes of Rising Poverty, 1558 to 1588" style="width:100%;height:auto;display:block;">
  <rect x="0" y="0" width="720" height="156" fill="#FAF7F0" stroke="#CBD5E1" stroke-width="1"/>
  <g font-family="Inter,Arial,sans-serif">
    <rect x="14" y="16" width="124" height="72" rx="5" fill="#FFFFFF" stroke="#1E3A5F" stroke-width="1.5"/>
    <text x="76" y="34" text-anchor="middle" font-size="9.5" font-weight="800" fill="#1E3A5F">1 · POPULATION</text>
    <text x="76" y="52" text-anchor="middle" font-size="13.5" font-weight="800" fill="#14233C">3m &rarr; 4m</text>
    <text x="76" y="69" text-anchor="middle" font-size="8.6" fill="#475569">More mouths,</text>
    <text x="76" y="80" text-anchor="middle" font-size="8.6" fill="#475569">same farmland</text>

    <rect x="155" y="16" width="124" height="72" rx="5" fill="#FFFFFF" stroke="#92400E" stroke-width="1.5"/>
    <text x="217" y="34" text-anchor="middle" font-size="9.5" font-weight="800" fill="#92400E">2 · BAD HARVESTS</text>
    <text x="217" y="52" text-anchor="middle" font-size="12.2" font-weight="800" fill="#14233C">1570s Floods</text>
    <text x="217" y="69" text-anchor="middle" font-size="8.6" fill="#475569">Food prices soared;</text>
    <text x="217" y="80" text-anchor="middle" font-size="8.6" fill="#475569">wages capped (1563)</text>

    <rect x="296" y="16" width="124" height="72" rx="5" fill="#FFFFFF" stroke="#1B4D3E" stroke-width="1.5"/>
    <text x="358" y="34" text-anchor="middle" font-size="9.5" font-weight="800" fill="#1B4D3E">3 · ENCLOSURE</text>
    <text x="358" y="52" text-anchor="middle" font-size="12.2" font-weight="800" fill="#14233C">80%+ Wool</text>
    <text x="358" y="69" text-anchor="middle" font-size="8.6" fill="#475569">Sheep cut farm jobs</text>
    <text x="358" y="80" text-anchor="middle" font-size="8.6" fill="#475569">by up to 90%</text>

    <rect x="437" y="16" width="124" height="72" rx="5" fill="#FFFFFF" stroke="#92400E" stroke-width="1.5"/>
    <text x="499" y="34" text-anchor="middle" font-size="9.5" font-weight="800" fill="#92400E">4 · RACK-RENTING</text>
    <text x="499" y="52" text-anchor="middle" font-size="12.2" font-weight="800" fill="#14233C">Higher Rents</text>
    <text x="499" y="69" text-anchor="middle" font-size="8.6" fill="#475569">Landlords pushed</text>
    <text x="499" y="80" text-anchor="middle" font-size="8.6" fill="#475569">poor tenants off</text>

    <rect x="578" y="16" width="128" height="72" rx="5" fill="#FFFFFF" stroke="#1E3A5F" stroke-width="1.5"/>
    <text x="642" y="34" text-anchor="middle" font-size="9.5" font-weight="800" fill="#1E3A5F">5 · TRADE SLUMPS</text>
    <text x="642" y="52" text-anchor="middle" font-size="12.2" font-weight="800" fill="#14233C">Antwerp Shut</text>
    <text x="642" y="69" text-anchor="middle" font-size="8.6" fill="#475569">Embargoes hit</text>
    <text x="642" y="80" text-anchor="middle" font-size="8.6" fill="#475569">cloth weavers</text>

    <line x1="76" y1="88" x2="76" y2="108" stroke="#64748B" stroke-width="1.4"/>
    <line x1="217" y1="88" x2="217" y2="108" stroke="#64748B" stroke-width="1.4"/>
    <line x1="358" y1="88" x2="358" y2="108" stroke="#64748B" stroke-width="1.4"/>
    <line x1="499" y1="88" x2="499" y2="108" stroke="#64748B" stroke-width="1.4"/>
    <line x1="642" y1="88" x2="642" y2="108" stroke="#64748B" stroke-width="1.4"/>
    <line x1="76" y1="108" x2="642" y2="108" stroke="#14233C" stroke-width="1.6"/>
    <polygon points="360,117 354,108 366,108" fill="#14233C"/>
    <rect x="86" y="117" width="548" height="27" rx="4" fill="#14233C"/>
    <text x="360" y="134" text-anchor="middle" font-size="10.2" font-weight="800" fill="#FDE68A" letter-spacing="0.03em">OLD MONASTERY CHARITY GONE &rarr; VAGABONDAGE FEAR &rarr; 1563, 1572 &amp; 1576 LAWS</text>
  </g>
</svg>`;

const EEE_STUDIO_ICONS = {
  pencil: `<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11.6 2.2l2.2 2.2-8.2 8.2-3 .8.8-3 8.2-8.2z"/><path d="M10 3.8l2.2 2.2"/></svg>`,
  speech: `<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 3.5h11a1 1 0 011 1v6a1 1 0 01-1 1H6.5L3 14v-2.5H2.5a1 1 0 01-1-1v-6a1 1 0 011-1z"/><line x1="5" y1="6.4" x2="11" y2="6.4"/><line x1="5" y1="9" x2="9" y2="9"/></svg>`,
  scale: `<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="8" y1="2.2" x2="8" y2="13.5"/><line x1="4.8" y1="13.5" x2="11.2" y2="13.5"/><line x1="2.6" y1="4.8" x2="13.4" y2="4.8"/><path d="M2.6 4.8l-1.5 4h3z"/><path d="M13.4 4.8l-1.5 4h3z"/></svg>`,
};

const eeeEdge = (hex) => `<div class="c-edge-strip" aria-hidden="true" style="background:${hex};"></div>`;

function eeeCfHead(k, kicker, title, hook, pillNum, pillDates, lessonQrHtml = '') {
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

const eeeCfFoot = (pgNo, leftTxt, accentHex, totalPages = 90) => `
    <footer class="run-foot" style="margin-top:auto;">
      <span>${leftTxt}</span>
      <span style="color:${accentHex};font-weight:700;">HistoryStep &middot; historystep.co.uk</span>
      <span class="rf-pg">Page ${pgNo} of ${totalPages}</span>
    </footer>`;

function renderEeeStudio(esc, cards, accentHex = '#1B4D3E') {
  const cols = [accentHex, '#92400E', '#1E3A5F'];
  const icoList = [EEE_STUDIO_ICONS.pencil, EEE_STUDIO_ICONS.speech, EEE_STUDIO_ICONS.scale];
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

const EEE_HL_LEGEND = (items) => `<div class="wm-legend"><b>ANNOTATED KEY:</b> ${items.map(([cls, txt]) => `<span class="wm-leg-item"><i class="wm-swatch ${cls}"></i>${txt}</span>`).join('')}</div>`;

async function renderEeeCustomPage(slot, pgNo, h) {
  const { esc, loadImageUri, makeSourceQrHtml, makeLessonQrHtml, P, TOTAL_PAGES } = h;
  const spec = slot.spec || slot;
  const k = P.kt[spec.ktNum || 1];
  const sideCls = pgNo % 2 === 1 ? 'recto' : 'verso';

  // p. 10 (V): Settlement 1559 Focus
  if (slot.key === 'settlement_1559_focus') {
    const lessonQrHtml = await makeLessonQrHtml('lesson_1_2', { idSuffix: 'eee-cf1-l2' });
    const imgPel = 'images/eee/kt1/cameo_l2_elizabeth_pelican_portrait_1575.jpg';
    const imgParl = 'images/elizabeth_i_in_parliament_engraving.jpg';
    const { uri: u1 } = await loadImageUri(imgPel, { maxWidth: 900, maxHeight: 620, pageNo: pgNo, role: 'Focus 1: Pelican Portrait c. 1575' });
    const { uri: u2 } = await loadImageUri(imgParl, { maxWidth: 900, maxHeight: 620, pageNo: pgNo, role: 'Focus 1: Elizabeth I in Parliament' });
    const qr1 = await makeSourceQrHtml(imgPel, { topicId: 'lesson_1_2', idSuffix: 'eee-cf1-pel', label: 'AUDIO', compact: true });
    const qr2 = await makeSourceQrHtml(imgParl, { topicId: 'lesson_1_2', idSuffix: 'eee-cf1-parl', label: 'AUDIO', compact: true });
    return `
    <section class="page ${sideCls} cf-page" data-page="${pgNo}" data-kind="custom-focus" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
      ${eeeCfHead(k, 'KEY TOPIC 1 VISUAL FOCUS · MAY–AUTUMN 1559', 'Inside the 1559 Middle Way', 'How Elizabeth broke with Rome while keeping familiar Sunday parishes calm.', 'VF 1', '1559', lessonQrHtml)}
      <div class="c-body-wrap">
        ${eeeEdge(k.main)}
        <div class="c-inner cw-cf-inner" style="gap:12px;">
          <div class="cw-duo-photos cw-duo-aligned cw-duo-compact">
            <figure class="cw-c-fig"><div class="cw-fig-slot"><img src="${u1}" alt="The Pelican Portrait of Elizabeth I"></div><figcaption${qr1 ? ' class="has-qr"' : ''}><div><b>Pelican Portrait (c. 1575):</b> Symbolises Elizabeth sacrificing herself for her English Church like the pelican legend.</div>${qr1}</figcaption></figure>
            <figure class="cw-c-fig"><div class="cw-fig-slot"><img src="${u2}" alt="Engraving of Elizabeth I in Parliament"></div><figcaption${qr2 ? ' class="has-qr"' : ''}><div><b>Elizabeth in Parliament:</b> The 1559 Settlement barely passed the Catholic-leaning House of Lords by three votes.</div>${qr2}</figcaption></figure>
          </div>

          <div class="cw-stat-strip cw-stat-c">
            <div><b>1559</b><span>Supremacy &amp; Uniformity Acts</span></div>
            <div><b>1s / Week</b><span>Recusant fine (paid to poor)</span></div>
            <div><b>~8,000</b><span>Parish priests kept posts</span></div>
            <div><b>Only 1</b><span>Surviving Marian bishop swore</span></div>
          </div>

          <table class="cw-cmp-tbl cw-tbl-tight">
            <thead><tr><th style="width:22%;">Part of Settlement</th><th style="width:39%;background:var(--kt1);">Protestant Gains</th><th style="width:39%;background:#475569;">Catholic / Traditional Comforts</th></tr></thead>
            <tbody>
              <tr><td><b>Act of Supremacy</b><br><small>May 1559</small></td><td>Broke legal ties with Rome; required the <b>Oath of Supremacy</b> from clergy &amp; Crown officers; set up Ecclesiastical High Commission.</td><td>Used <b>&ldquo;Supreme Governor&rdquo;</b> rather than &ldquo;Supreme Head&rdquo; &mdash; calming both moderate Catholics and critics of female church rule.</td></tr>
              <tr><td><b>Act of Uniformity</b><br><small>May 1559</small></td><td>Single English <b>Book of Common Prayer</b> across every parish; fined non-attenders <b>1 shilling (12d)</b> weekly for poor relief.</td><td>Blended communion words let worshippers treat bread and wine as Christ&rsquo;s real presence or a symbol; <b>Ornaments Rubric</b> kept robes &amp; plate.</td></tr>
              <tr><td><b>57 Royal Injunctions</b><br><small>Summer 1559</small></td><td>English Bible in every church; four pro-Elizabeth sermons yearly; pilgrimages, shrines &amp; fake miracles banned; clergy could wed.</td><td>Kept traditional hymns, white linen surplices, plain altars &amp; familiar village church calendars so Sunday life felt steady.</td></tr>
            </tbody>
          </table>

          <div class="cw-split-2">
            <div class="cw-c-blk" style="--c:var(--kt1);--bg:#EEF6F3;">
              <h3>Marian Bishops &amp; Parish Reality</h3>
              <ul>
                <li><b>Exact bishop fact:</b> All surviving Marian bishops <b>except Anthony Kitchin of Llandaff</b> refused the Oath of Supremacy and were deprived of office.</li>
                <li><b>Peaceful swap:</b> Elizabeth appointed returning Protestant scholars (e.g. <b>Matthew Parker</b>) instead of burning dissenters.</li>
                <li><b>125 royal commissioners:</b> Commissioners toured England &amp; Wales enforcing the Oath; only ~<b>400</b> of 8,000+ parish priests quit or lost posts.</li>
              </ul>
            </div>
            <div class="cw-c-blk" style="--c:var(--navy);--bg:#F8FAFC;">
              <h3>The Church&rsquo;s Role in Tudor Society</h3>
              <ul>
                <li><b>No paid police force:</b> Sermons from <i>The Book of Homilies</i> taught obedience to Queen &amp; law inside every parish.</li>
                <li><b>Church courts:</b> Policed slander, wills, Sunday working, marriage disputes &amp; licensing teachers/midwives.</li>
                <li><b>Social anchor:</b> Baptisms, weddings, burials, tithes &amp; 1s recusancy fines funded parish poor relief and kept rural communities calm.</li>
              </ul>
            </div>
          </div>

          <div class="cw-navy-callout">
            <div class="cw-nc-k">&#9733; EXAM PRECISION: &ldquo;VIA MEDIA&rdquo; (MIDDLE WAY)</div>
            <div class="cw-nc-b">Describe 1559 as <b>legally Protestant, visibly cautious</b>: the Pope lost all English authority in May 1559, yet carefully blended Prayer Book wording and gentle 1s fines kept moderate parishes inside one national Church.</div>
          </div>
          ${eeeCfFoot(pgNo, 'Visual Focus 1 &middot; Notes: KT 1.2 (p. 9)', k.main, TOTAL_PAGES)}
        </div>
      </div>
    </section>`;
  }

  // p. 17 (R): Northern Earls vs Three Plots (1569–87)
  if (slot.key === 'plots_comparison_focus') {
    const lessonQrHtml = await makeLessonQrHtml('lesson_2_1', { idSuffix: 'eee-cf2-l5' });
    const imgCip = 'images/babington_cipher_postscript.jpg';
    const imgSieve = 'images/eee/kt2/elizabeth_i_sieve_portrait_1583.jpg';
    const { uri: u1 } = await loadImageUri(imgCip, { maxWidth: 900, maxHeight: 540, pageNo: pgNo, role: 'Focus 2: Babington Cipher Postscript' });
    const { uri: u2 } = await loadImageUri(imgSieve, { maxWidth: 900, maxHeight: 540, pageNo: pgNo, role: 'Focus 2: Sieve Portrait 1583' });
    const qr1 = await makeSourceQrHtml(imgCip, { topicId: 'lesson_2_1', idSuffix: 'eee-cf2-cip', label: 'AUDIO', compact: true });
    const qr2 = await makeSourceQrHtml(imgSieve, { topicId: 'lesson_2_2', idSuffix: 'eee-cf2-sieve', label: 'AUDIO', compact: true });
    return `
    <section class="page ${sideCls} cf-page" data-page="${pgNo}" data-kind="custom-focus" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
      ${eeeCfHead(k, 'KEY TOPIC 2 DEEP DIVE · 1569–1587', 'Revolt of the Northern Earls vs the Three Plots', 'Track how foreign backing, coded letters &amp; Walsingham&rsquo;s spies led straight to Fotheringhay.', 'DD 1', '1569–1587', lessonQrHtml)}
      <div class="c-body-wrap">
        ${eeeEdge(k.main)}
        <div class="c-inner cw-cf-inner" style="gap:11px;">
          <div class="cw-duo-photos cw-duo-aligned cw-duo-compact">
            <figure class="cw-c-fig"><div class="cw-fig-slot"><img src="${u1}" alt="Deciphered Babington cipher postscript"></div><figcaption${qr1 ? ' class="has-qr"' : ''}><div><b>Babington Cipher (1586):</b> Forged gallows-mark postscript by Thomas Phelippes asked Mary for the six plotters&rsquo; names.</div>${qr1}</figcaption></figure>
            <figure class="cw-c-fig"><div class="cw-fig-slot"><img src="${u2}" alt="Elizabeth I Sieve Portrait 1583"></div><figcaption${qr2 ? ' class="has-qr"' : ''}><div><b>Sieve Portrait (1583):</b> Painted the year of Throckmorton &mdash; Elizabeth holds a sieve proving purity and royal alertness.</div>${qr2}</figcaption></figure>
          </div>

          <table class="cw-cmp-tbl cw-tbl-tight">
            <thead><tr><th style="width:17%;">Rising / Plot</th><th style="width:28%;">Plotters &amp; Plan</th><th style="width:23%;">Foreign Role</th><th>How Stopped &amp; Consequence</th></tr></thead>
            <tbody>
              <tr><td><b>Northern Earls</b><br><small>Nov–Dec 1569</small></td><td><b>Northumberland &amp; Westmorland</b>; 4,600 at Durham Mass; seized Hartlepool to free Mary.</td><td>Expected Alba&rsquo;s Spanish troops from Flanders &mdash; <b>none landed</b>.</td><td>Earls fled north; <b>~450 rebels hanged</b>; Council of North strengthened; prompted 1570 Papal Bull.</td></tr>
              <tr><td><b>Ridolfi Plot</b><br><small>1571</small></td><td>Florentine banker <b>Roberto Ridolfi</b> planned to kill Elizabeth &amp; wed Mary to <b>Norfolk</b>.</td><td>Signed notes from Pope Pius V &amp; King Philip II; Alba told to invade with 6,000 men.</td><td>Cecil uncovered plot; <b>Norfolk executed (1572)</b>; <b>1571 Treasons Act</b> toughened; Mary spared.</td></tr>
              <tr><td><b>Throckmorton Plot</b><br><small>1583</small></td><td><b>Francis Throckmorton</b> acted as go-between for Mary &amp; French Duke of Guise.</td><td>French Catholic landing funded by Spain via envoy <b>Bernardino de Mendoza</b>.</td><td><b>Walsingham&rsquo;s spies</b> raided house; Mendoza expelled; led to <b>1584 Bond of Association</b>.</td></tr>
              <tr><td><b>Babington Plot</b><br><small>1586</small></td><td><b>Anthony Babington</b> &amp; 6 killers to murder Elizabeth; 60,000 foreign troops to crown Mary.</td><td>Backed by King Philip II &amp; Catholic exiles abroad via smuggled mail.</td><td><b>Gilbert Gifford</b> beer-barrel sting + <b>Phelippes</b> cipher crack &rarr; Mary beheaded <b>8 Feb 1587</b>.</td></tr>
            </tbody>
          </table>

          <div class="cw-split-2">
            <div class="cw-c-blk" style="--c:var(--kt2);--bg:#FDF4EC;">
              <h3>Walsingham&rsquo;s Spy Network (1573+)</h3>
              <ul>
                <li><b>Paid agents &amp; double agents:</b> Informers across London, Paris, Madrid &amp; Rome intercepted embassy bags.</li>
                <li><b>Code-breaking:</b> Master cryptographer <b>Thomas Phelippes</b> read cipher letters before sealing them back.</li>
                <li><b>Torture &amp; legal traps:</b> Rack used selectively; <b>1585 Act for Queen&rsquo;s Safety</b> meant Mary died if <i>anyone</i> plotted for her.</li>
              </ul>
            </div>
            <div class="cw-c-blk" style="--c:var(--navy);--bg:#F8FAFC;">
              <h3>Why 1587 Changed Everything</h3>
              <ul>
                <li><b>1587 execution (Fotheringhay):</b> Ended Catholic hopes of a living Stuart replacement inside England.</li>
                <li><b>Elizabeth&rsquo;s delay:</b> Hesitated 4 months &mdash; hated executing an anointed fellow queen (regicide precedent).</li>
                <li><b>Spain&rsquo;s response:</b> Mary willed her English claim to <b>Philip II</b>, sharpening Armada preparations for 1588.</li>
              </ul>
            </div>
          </div>

          ${renderEeeStudio(esc, [
            ['1 · Compare', '1-Minute R-T-B Check', 'Cover the table. Say aloud the <b>exact year, banker/envoy, and foreign backer</b> for Ridolfi, Throckmorton &amp; Babington.', '<b>Mnemonic:</b> 71 · 83 · 86'],
            ['2 · Link', 'Bond of Association', 'Sketch the 3-step trap: <b>1583 Throckmorton &rarr; 1584/85 Law &rarr; 1586 Beer-Barrel Letters</b>.', '<b>Result:</b> 8 Feb 1587'],
            ['3 · Judge', 'Most Dangerous Plot?', 'Pick <b>one</b> plot (1569, 1571, 1583, or 1586) and explain in 2 sentences why it posed the sharpest threat.', '<b>Weigh:</b> Army vs proof'],
          ], k.main)}
          ${eeeCfFoot(pgNo, 'Deep Dive 1 &middot; &larr; Notes: KT 2.1 (p. 15) &amp; VF (p. 16)', k.main, TOTAL_PAGES)}
        </div>
      </div>
    </section>`;
  }

  // p. 20 (V): Nonsuch, Dudley & Cadiz (1585–87)
  if (slot.key === 'cadiz_nonsuch_focus') {
    const lessonQrHtml = await makeLessonQrHtml('lesson_2_3', { idSuffix: 'eee-cf3-l7' });
    const imgNon = 'images/eee/kt2/nonsuch_palace_hoefnagel_1568.jpg';
    const imgCad = 'images/drake_cadiz_1587.jpg';
    const { uri: u1 } = await loadImageUri(imgNon, { maxWidth: 920, maxHeight: 540, pageNo: pgNo, role: 'Focus 3: Nonsuch Palace 1568' });
    const { uri: u2 } = await loadImageUri(imgCad, { maxWidth: 920, maxHeight: 540, pageNo: pgNo, role: 'Focus 3: William Borough Chart of Cadiz 1587' });
    const qr1 = await makeSourceQrHtml(imgNon, { topicId: 'lesson_2_3', idSuffix: 'eee-cf3-non', label: 'AUDIO', compact: true });
    const qr2 = await makeSourceQrHtml(imgCad, { topicId: 'lesson_2_3', idSuffix: 'eee-cf3-cad', label: 'AUDIO', compact: true });
    return `
    <section class="page ${sideCls} cf-page" data-page="${pgNo}" data-kind="custom-focus" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
      ${eeeCfHead(k, 'KEY TOPIC 2 VISUAL FOCUS · 1585–1587', 'From Treaty of Nonsuch to the Cadiz Raid', 'How proxy war turned into open conflict &mdash; and how Drake bought England one vital year.', 'VF 4', '1585–1587', lessonQrHtml)}
      <div class="c-body-wrap">
        ${eeeEdge(k.main)}
        <div class="c-inner cw-cf-inner" style="gap:12px;">
          <div class="cw-duo-photos cw-duo-aligned cw-duo-compact">
            <figure class="cw-c-fig"><div class="cw-fig-slot"><img src="${u1}" alt="Hoefnagel drawing of Nonsuch Palace 1568"></div><figcaption${qr1 ? ' class="has-qr"' : ''}><div><b>Nonsuch Palace (1568 view):</b> Where Elizabeth signed the August 1585 treaty promising 7,400 soldiers to Dutch rebels.</div>${qr1}</figcaption></figure>
            <figure class="cw-c-fig"><div class="cw-fig-slot"><img src="${u2}" alt="William Borough chart of Drake's Cadiz Raid 1587"></div><figcaption${qr2 ? ' class="has-qr"' : ''}><div><b>Cadiz Harbour Chart (1587):</b> Drawn by William Borough, showing Drake sailing past Spanish forts to burn ~30 ships.</div>${qr2}</figcaption></figure>
          </div>

          <div class="cw-stat-strip cw-stat-c">
            <div><b>7,400</b><span>English troops sent (1585)</span></div>
            <div><b>1586</b><span>Dudley named Governor-General</span></div>
            <div><b>~30 Ships</b><span>Sunk or burned at Cadiz</span></div>
            <div><b>12 Months</b><span>Extra time bought vs Armada</span></div>
          </div>

          <div class="cw-day-ladder cw-ladder-p20">
            <div class="cw-day" style="--c:#1E3A5F;"><b>Aug 1585</b><span><b>Treaty of Nonsuch:</b> After Antwerp fell to Parma and Philip seized English merchant ships (May 1585), Elizabeth promised 7,400 soldiers &amp; money directly to Dutch rebels &mdash; which Philip treated as open war.</span></div>
            <div class="cw-day" style="--c:#92400E;"><b>Jan 1586</b><span><b>Robert Dudley&rsquo;s gamble:</b> Without Elizabeth&rsquo;s permission, Dudley accepted the title <b>Governor-General of the Netherlands</b>. Elizabeth raged (she wanted peace talks), while Philip saw a rival crown grab.</span></div>
            <div class="cw-day" style="--c:#92400E;"><b>1586–87</b><span><b>Poorly funded stalemate:</b> Elizabeth starved troops of pay and powder; Anglo-Dutch rows grew; yet garrisons held the deep-water port of <b>Ostend</b>, denying Parma a key invasion harbour before Dudley resigned (1587).</span></div>
            <div class="cw-day" style="--c:#1B4D3E;"><b>Apr 1587</b><span><b>Cadiz Raid (&ldquo;Singeing the King&rsquo;s Beard&rdquo;):</b> Drake destroyed ~30 ships, ropes &amp; seasoned oak <b>barrel wood</b> inside Spain&rsquo;s home port, then seized rich treasure carracks off Portugal.</span></div>
          </div>

          <div class="cw-split-2">
            <div class="cw-c-blk" style="--c:var(--kt2);--bg:#FDF4EC;">
              <h3>Why Dudley&rsquo;s Campaign Disappointed</h3>
              <ul>
                <li><b>Split war aims:</b> Elizabeth wanted Dutch self-rule under Spain; Dudley pushed full independence.</li>
                <li><b>Cash famine:</b> Unpaid, poorly fed soldiers deserted or clashed with Dutch burghers.</li>
                <li><b>Real upside:</b> Slowed Parma enough to keep <b>Ostend</b> in friendly hands &amp; deny deep ports for 1588.</li>
              </ul>
            </div>
            <div class="cw-c-blk" style="--c:var(--kt1);--bg:#EEF6F3;">
              <h3>Why Cadiz Mattered for 1588</h3>
              <ul>
                <li><b>Seasoned wood lost:</b> Spain used unseasoned green oak for 1588 barrels &mdash; water &amp; biscuit rotted at sea.</li>
                <li><b>1-year delay:</b> Pushed the Armada from 1587 to July 1588 while England built fast ships &amp; coastal forts.</li>
                <li><b>Morale boost:</b> Proved English captains could strike straight inside Philip&rsquo;s best-defended harbour.</li>
              </ul>
            </div>
          </div>

          <div class="cw-navy-callout">
            <div class="cw-nc-k">&#9733; PAPER 2B Q3 MODEL ANGLE &mdash; DUDLEY VS CADIZ VS NONSUCH</div>
            <div class="cw-nc-b">Remember: <b>Nonsuch (1585)</b> started open war, <b>Dudley (1586)</b> poisoned diplomacy &amp; held Ostend, and <b>Cadiz (1587)</b> delayed and weakened the Armada rather than preventing it.</div>
          </div>
          ${eeeCfFoot(pgNo, 'Visual Focus 4 &middot; &larr; Notes: KT 2.3 (p. 19)', k.main, TOTAL_PAGES)}
        </div>
      </div>
    </section>`;
  }

  // p. 23 (R): Armada Deep Dive (1588)
  if (slot.key === 'armada_deep_dive') {
    const lessonQrHtml = await makeLessonQrHtml('lesson_2_4', { idSuffix: 'eee-cf4-l8' });
    const imgFire = 'images/monarchy_religion_power/armada_fireships_calais_1588.jpg';
    const imgFrob = 'images/eee/kt2/sir_martin_frobisher_ketel_1577.jpg';
    const { uri: u1 } = await loadImageUri(imgFire, { maxWidth: 920, maxHeight: 540, pageNo: pgNo, role: 'Focus 4: Armada Fireships off Calais 1588' });
    const { uri: u2 } = await loadImageUri(imgFrob, { maxWidth: 920, maxHeight: 540, pageNo: pgNo, role: 'Focus 4: Sir Martin Frobisher 1577' });
    const qr2 = await makeSourceQrHtml(imgFrob, { topicId: 'lesson_2_4', idSuffix: 'eee-cf4-frob', label: 'AUDIO', compact: true });
    return `
    <section class="page ${sideCls} cf-page" data-page="${pgNo}" data-kind="custom-focus" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
      ${eeeCfHead(k, 'KEY TOPIC 2 DEEP DIVE · JULY–AUGUST 1588', 'Why the Spanish Armada Failed in 1588', 'Weigh English ships, fireships &amp; guns against Spain&rsquo;s flawed strategy and Atlantic storms.', 'DD 2', '1588', lessonQrHtml)}
      <div class="c-body-wrap">
        ${eeeEdge(k.main)}
        <div class="c-inner cw-cf-inner" style="gap:11px;">
          <div class="cw-duo-photos cw-duo-aligned cw-duo-compact">
            <figure class="cw-c-fig"><div class="cw-fig-slot"><img src="${u1}" alt="Burning English fireships approaching Spanish Armada off Calais"></div><figcaption><b>Midnight Fireships, Calais (7 Aug 1588):</b> Eight blazing vessels forced panicked Spanish crews to cut anchor cables and break crescent formation.</figcaption></figure>
            <figure class="cw-c-fig"><div class="cw-fig-slot"><img src="${u2}" alt="Portrait of Sir Martin Frobisher by Cornelis Ketel 1577"></div><figcaption${qr2 ? ' class="has-qr"' : ''}><div><b>Sir Martin Frobisher (1577):</b> Squadron commander beside Howard, Drake &amp; Hawkins &mdash; knighted during the Armada campaign.</div>${qr2}</figcaption></figure>
          </div>

          <table class="cw-cmp-tbl cw-tbl-tight">
            <thead><tr><th style="width:19%;">Factor</th><th style="width:40.5%;background:var(--kt1);">English Fleet Advantage</th><th style="width:40.5%;background:var(--kt2);">Spanish Armada Weakness</th></tr></thead>
            <tbody>
              <tr><td><b>Ship Design</b></td><td>Hawkins&rsquo;s <b>race-built galleons</b> sat low, turned fast, sailed closer to the wind &amp; avoided boarding clashes.</td><td>High-sided galleons &amp; wide supply hulks sailed slowly in tight crescent formation; built for troop boarding.</td></tr>
              <tr><td><b>Guns &amp; Reloading</b></td><td><b>Bronze culverins</b> on compact <b>4-wheeled carriages</b> rolled back inside decks to reload rapidly from safe range.</td><td>Mixed heavy short-range cannons on clumsy <b>2-wheeled carriages</b>; iron shot often broke or mismatched bores.</td></tr>
              <tr><td><b>Leadership &amp; Plan</b></td><td><b>Lord Howard</b>, Drake, Hawkins &amp; Frobisher cooperated flexibly on home waters with quick coastal resupply.</td><td><b>Medina Sidonia</b> was seasick &amp; inexperienced; rigid royal orders barred changes; <b>no deep Flemish port</b> for Parma&rsquo;s 27,000 men.</td></tr>
              <tr><td><b>Supplies &amp; Weather</b></td><td>Short Channel trips meant fresh food &amp; powder; south-west gales blew Spain away from Kent beaches.</td><td>Green oak barrels from Cadiz leaked; water turned foul; no spare anchors after Calais &rarr; <b>25+ wrecked off Ireland</b>.</td></tr>
            </tbody>
          </table>

          <div class="cw-stat-strip cw-stat-c">
            <div><b>130 Ships</b><span>~30,000 men left Lisbon</span></div>
            <div><b>8 Fireships</b><span>Broke crescent (7 Aug 1588)</span></div>
            <div><b>1,000+</b><span>Spanish killed at Gravelines</span></div>
            <div><b>~67 Ships</b><span>Barely limped home to Spain</span></div>
          </div>

          <div class="cw-navy-callout">
            <div class="cw-nc-k">&#9733; BALANCED JUDGEMENT: &ldquo;PROTESTANT WIND&rdquo; OR ENGLISH TACTICS?</div>
            <div class="cw-nc-b">Victory medals read <i>&ldquo;God blew, and they were scattered&rdquo;</i> &mdash; yet gales hit only <b>after</b> fireships broke Spain&rsquo;s crescent and Gravelines gunfire pushed Medina Sidonia north past Parma. Top essays link <b>all three</b>: flawed plan + superior English guns/ships + Atlantic storms.</div>
          </div>

          ${renderEeeStudio(esc, [
            ['1 · Sketch', '4-Wheel vs 2-Wheel', 'Draw a tiny side-view of both gun carriages. Label why <b>4 wheels</b> reloaded far faster at Gravelines.', '<b>Link:</b> Broadside fire'],
            ['2 · Speak Aloud', 'Chain of 1588 Defeat', 'Say aloud in 30 seconds: <b>Cadiz (87) &rarr; No Port &rarr; Fireships (7 Aug) &rarr; Gravelines (8 Aug) &rarr; Irish Gales</b>.', '<b>Include:</b> Parma’s 27k'],
            ['3 · Note', 'Tilbury Speech (19 Aug)', 'Why did Elizabeth ride before 4,000 troops at Tilbury <b>after</b> Gravelines? (Hint: Parma still waited in Flanders.)', '<b>Quote:</b> Heart of a king'],
          ], k.main)}
          ${eeeCfFoot(pgNo, 'Deep Dive 2 &middot; &larr; Notes: KT 2.4 (p. 21) &amp; Map 3 (p. 22)', k.main, TOTAL_PAGES)}
        </div>
      </div>
    </section>`;
  }

  // p. 25 (R): Education & Theatre Focus (1558–88)
  if (slot.key === 'education_theatre_focus') {
    const lessonQrHtml = await makeLessonQrHtml('lesson_3_1', { idSuffix: 'eee-cf5-l9' });
    const imgSwan = 'images/swan_theatre_interior_de_witt.jpg';
    const imgBank = 'images/eee/kt3/l9_banner_visscher_southwark.jpg';
    const { uri: u1 } = await loadImageUri(imgSwan, { maxWidth: 900, maxHeight: 560, pageNo: pgNo, role: 'Focus 5: Swan Theatre Drawing (de Witt 1596)' });
    const { uri: u2 } = await loadImageUri(imgBank, { maxWidth: 900, maxHeight: 560, pageNo: pgNo, role: 'Focus 5: Visscher Panorama of Southwark Bankside' });
    const qr1 = await makeSourceQrHtml(imgSwan, { topicId: 'lesson_3_1', idSuffix: 'eee-cf5-swan', label: 'AUDIO', compact: true });
    return `
    <section class="page ${sideCls} cf-page" data-page="${pgNo}" data-kind="custom-focus" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
      ${eeeCfHead(k, 'KEY TOPIC 3 VISUAL FOCUS · 1558–1588', 'Elizabethan Schooling &amp; London&rsquo;s New Stages', 'See how new grammar schools and playhouses expanded town life &mdash; without erasing Tudor rank.', 'VF 5', '1558–1588', lessonQrHtml)}
      <div class="c-body-wrap">
        ${eeeEdge(k.main)}
        <div class="c-inner cw-cf-inner" style="gap:11px;">
          <div class="cw-duo-photos cw-duo-aligned cw-duo-compact">
            <figure class="cw-c-fig"><div class="cw-fig-slot"><img src="${u1}" alt="Johannes de Witt drawing of the Swan Theatre"></div><figcaption${qr1 ? ' class="has-qr"' : ''}><div><b>Swan Theatre Sketch (1596, visual model only &mdash; do not name in exam):</b> Shows the open pit (1d groundlings) &amp; roofed galleries mirroring Tudor rank inside early London stages.</div>${qr1}</figcaption></figure>
            <figure class="cw-c-fig"><div class="cw-fig-slot"><img src="${u2}" alt="Early Southwark Bankside panorama"></div><figcaption><b>Southwark Bankside:</b> Built outside City of London council control &mdash; beside taverns and bear-baiting arenas.</figcaption></figure>
          </div>

          <table class="cw-cmp-tbl cw-tbl-tight">
            <thead><tr><th style="width:20%;">Education Tier</th><th style="width:15%;">Ages / Cost</th><th style="width:35%;">Who Attended &amp; Subjects</th><th>Change or Continuity?</th></tr></thead>
            <tbody>
              <tr><td><b>Noble Home Tutors</b></td><td>Ages 5–14+<br><small>Private</small></td><td>Nobles &amp; gentry (like Elizabeth under <b>Roger Ascham</b>). Boys: Latin, fencing, riding. Girls: music, estates, needlework.</td><td><b>Continuity:</b> Ruling families educated privately apart from commoners.</td></tr>
              <tr><td><b>Petty &amp; Dame Schools</b></td><td>Ages 4–7<br><small>Small fee</small></td><td>Yeomen/merchant boys (petty) &amp; middling girls (dame). Wooden <b>hornbooks</b>, basic reading, writing &amp; simple sums.</td><td><b>Modest change:</b> Protestant Bible reading boosted town literacy slightly.</td></tr>
              <tr><td><b>Grammar Schools</b></td><td>Ages 7–14<br><small>Fee / rare free</small></td><td>Merchants&rsquo; &amp; craftsmen&rsquo;s sons; <b>6am–5pm</b> Latin, Greek, Scripture &amp; archery. <b>70+ opened</b> in 1560s–70s.</td><td><b>Big urban change:</b> Replaced Church monopoly, though poor boys stayed rare.</td></tr>
              <tr><td><b>Universities &amp; Inns</b></td><td>Ages 14+<br><small>Wealthy</small></td><td>Oxford, Cambridge (<b>Emmanuel College, 1584</b> for preachers) &amp; London&rsquo;s <b>Inns of Court</b> (law for gentry).</td><td><b>Continuity:</b> Trained elites only; women &amp; labourers excluded.</td></tr>
            </tbody>
          </table>

          <div class="cw-split-2">
            <div class="cw-c-blk" style="--c:var(--kt3);--bg:#EEF2F7;">
              <h3>First Permanent Playhouses (1576–87)</h3>
              <ul>
                <li><b>1572 law:</b> Actors needed a nobleman&rsquo;s licence (e.g. Leicester&rsquo;s Men), pushing troupes into fixed venues.</li>
                <li><b>Early theatres only:</b> James Burbage built <b>The Theatre (1576)</b>, followed by <b>The Curtain (1577)</b> &amp; Philip Henslowe&rsquo;s <b>The Rose (1587)</b>.</li>
                <li><b>Mixed crowds (~2,000):</b> Standing pit <b>1d</b>; galleries higher prices; Puritans blamed plague, sin &amp; disorder.</li>
              </ul>
            </div>
            <div class="cw-c-blk" style="--c:var(--kt1);--bg:#EEF6F3;">
              <h3>Sport &amp; Pastimes by Social Rank</h3>
              <ul>
                <li><b>Nobles &amp; gentry:</b> Hunting deer in private parks, hawking, real (indoor) tennis, fencing &amp; royal tournaments.</li>
                <li><b>Working people:</b> Rough village football (pig-bladder ball, few rules), wrestling, archery &amp; tavern games.</li>
                <li><b>Shared blood sports:</b> Bear-baiting, bull-baiting &amp; cockfighting drew rich and poor gamblers alike.</li>
              </ul>
            </div>
          </div>

          <div class="cw-navy-callout">
            <div class="cw-nc-k">&#9733; EXAM SCOPE GUARD &amp; LITERACY REALITY</div>
            <div class="cw-nc-b">By the 1580s, barely <b>30% of men</b> and <b>10% of women</b> could read or write &mdash; labourers&rsquo; children worked fields from age six. Name <b>The Theatre (1576), Curtain (1577) or Rose (1587)</b> strictly (never post-1588 playhouses!).</div>
          </div>
          ${eeeCfFoot(pgNo, 'Visual Focus 5 &middot; &larr; Notes: KT 3.1 (p. 24)', k.main, TOTAL_PAGES)}
        </div>
      </div>
    </section>`;
  }

  // p. 27 (R): Poverty Drivers & 1563–1576 Poor Laws (ZERO 1601!)
  if (slot.key === 'poor_laws_focus') {
    const lessonQrHtml = await makeLessonQrHtml('lesson_3_2', { idSuffix: 'eee-cf6-l10' });
    const imgBeg = 'images/eee/kt3/eee_l10_s3_tudor_sturdy_beggar_woodcut.jpg';
    const imgSax = 'images/eee/kt3/l10_banner_saxton_england_1579.jpg';
    const { uri: u1 } = await loadImageUri(imgBeg, { maxWidth: 800, maxHeight: 540, pageNo: pgNo, role: 'Focus 6: Tudor Sturdy Beggar Woodcut' });
    const { uri: u2 } = await loadImageUri(imgSax, { maxWidth: 900, maxHeight: 540, pageNo: pgNo, role: 'Focus 6: Christopher Saxton Map of England 1579' });
    const qr1 = await makeSourceQrHtml(imgBeg, { topicId: 'lesson_3_2', idSuffix: 'eee-cf6-beg', label: 'AUDIO', compact: true });
    return `
    <section class="page ${sideCls} cf-page" data-page="${pgNo}" data-kind="custom-focus" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
      ${eeeCfHead(k, 'KEY TOPIC 3 DEEP DIVE · 1558–1588', 'Rising Poverty &amp; Early Poor Laws (1563–76)', 'Balance harsh punishment for vagabonds against England&rsquo;s first legal duty to help willing workers.', 'DD 3', '1563–1576', lessonQrHtml)}
      <div class="c-body-wrap">
        ${eeeEdge(k.main)}
        <div class="c-inner cw-cf-inner" style="gap:10px;">
          <div class="cw-graph-wrap">${POVERTY_DRIVERS_SVG}</div>

          <div class="cw-duo-photos cw-duo-aligned cw-duo-compact" style="grid-template-columns: 0.72fr 1.28fr;">
            <figure class="cw-c-fig"><div class="cw-fig-slot"><img src="${u1}" alt="Tudor pamphlet woodcut of an upright man beggar"></div><figcaption${qr1 ? ' class="has-qr"' : ''}><div><b>&ldquo;Upright Man&rdquo; Woodcut:</b> Pamphlets spread fear of clever roving beggars after 1569.</div>${qr1}</figcaption></figure>
            <figure class="cw-c-fig"><div class="cw-fig-slot"><img src="${u2}" alt="Christopher Saxton engraving of England and Wales 1579"></div><figcaption><b>England &amp; Wales (1579):</b> Unpaid JPs policed every shire shown here with <b>no paid police force</b>, relying on parish registers &amp; weekly rates.</figcaption></figure>
          </div>

          <table class="cw-cmp-tbl cw-tbl-tight">
            <thead><tr><th style="width:20%;">Law &amp; Year</th><th style="width:41%;">Key Terms</th><th>Why Attitudes Shifted</th></tr></thead>
            <tbody>
              <tr><td><b>Statute of Artificers</b><br><small>1563</small></td><td><b>Capped wages</b>; punished anyone refusing parish poor-rate contributions with prison; forced long apprenticeships.</td><td>Tried to freeze labour costs and make weekly poor-relief giving legally unavoidable for richer locals.</td></tr>
              <tr><td><b>Vagabonds Act</b><br><small>1572</small></td><td><b>Punishment:</b> fit beggars over 14 whipped &amp; bored through the right ear; <b>death</b> for repeat offence. <b>Care:</b> JP parish registers &amp; compulsory weekly <b>poor rate</b> tax.</td><td>Fear of rebellion peaked after 1569 &mdash; yet compulsory local taxation admitted voluntary alms had failed.</td></tr>
              <tr><td><b>Poor Relief Act</b><br><small>1576</small></td><td>Parishes bought raw <b>wool, hemp, flax &amp; iron</b> so able-bodied poor could earn wages. Refusers sent to county <b>Houses of Correction (Bridewells)</b>.</td><td><b>Key shift:</b> recognised honest, willing workers could still lose jobs during cloth slumps &mdash; replacing the rope with work.</td></tr>
            </tbody>
          </table>

          <div class="cw-split-2">
            <div class="cw-c-blk" style="--c:var(--kt2);--bg:#FDF4EC;">
              <h3>Impotent vs Idle Poor</h3>
              <ul>
                <li><b>Impotent (deserving):</b> Elderly, sick, orphans &amp; widows &mdash; eligible for local parish charity &amp; food.</li>
                <li><b>Idle (undeserving):</b> Fit wandering strangers blamed as lazy rogues spreading theft or plague.</li>
                <li><b>Inflation (Price Rise):</b> Rising population, wet 1570s harvests &amp; debased coins pushed food prices up while wages fell.</li>
              </ul>
            </div>
            <div class="cw-c-blk" style="--c:var(--kt1);--bg:#EEF6F3;">
              <h3>Strict 1558–88 Exam Rule</h3>
              <ul>
                <li><b>STOP at 1576 / 1588:</b> Cite <b>1563, 1572 &amp; 1576</b> only &mdash; NEVER mention later Elizabethan (post-1588) poor-law codification.</li>
                <li><b>Local limit:</b> No single national system yet; town schemes (e.g. Norwich/Ipswich) led before Parliament copied them.</li>
              </ul>
            </div>
          </div>
          ${eeeCfFoot(pgNo, 'Deep Dive 3 &middot; &larr; Notes: KT 3.2 (p. 26)', k.main, TOTAL_PAGES)}
        </div>
      </div>
    </section>`;
  }

  // p. 32 (V): Roanoke & Algonquian Perspectives (1584–90)
  if (slot.key === 'roanoke_perspectives_focus') {
    const lessonQrHtml = await makeLessonQrHtml('lesson_3_4', { idSuffix: 'eee-cf7-l12' });
    const imgSec = 'images/john_white_village_secotan.jpg';
    const imgMeal = 'images/john_white_sitting_at_meat.jpg';
    const { uri: u1 } = await loadImageUri(imgSec, { maxWidth: 900, maxHeight: 720, pageNo: pgNo, role: 'Focus 7: John White Village of Secotan', cropBox: [0.060, 0.028, 0.862, 0.930] });
    const { uri: u2 } = await loadImageUri(imgMeal, { maxWidth: 850, maxHeight: 580, pageNo: pgNo, role: 'Focus 7: Algonquian Meal by John White' });
    const qr2 = await makeSourceQrHtml(imgMeal, { topicId: 'lesson_3_4', idSuffix: 'eee-cf7-meal', label: 'AUDIO', compact: true });
    return `
    <section class="page ${sideCls} cf-page" data-page="${pgNo}" data-kind="custom-focus" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
      ${eeeCfHead(k, 'KEY TOPIC 3 VISUAL FOCUS · 1584–1590 CODA', 'Roanoke Failure &amp; Algonquian Perspectives', 'John White&rsquo;s watercolours reveal skilled Secotan hosts &mdash; and why English choices wrecked the colony.', 'VF 7', '1584–1588', lessonQrHtml)}
      <div class="c-body-wrap">
        ${eeeEdge(k.main)}
        <div class="c-inner cw-cf-inner" style="gap:11px;">
          <div class="cw-duo-photos cw-duo-aligned cw-duo-compact" style="grid-template-columns: 1.06fr 0.94fr;">
            <figure class="cw-c-fig eee-secotan-side"><div class="cw-fig-slot"><img src="${u1}" alt="John White watercolour of the Algonquian village of Secotan"></div><figcaption><b>Village of Secotan (John White, 1585):</b> Shows planned maize fields, pumpkins, tobacco &amp; timber lodges &mdash; thriving farms the colonists failed to copy.</figcaption></figure>
            <figure class="cw-c-fig"><div class="cw-fig-slot"><img src="${u2}" alt="John White watercolour of an Algonquian man and woman sharing maize"></div><figcaption${qr2 ? ' class="has-qr"' : ''}><div><b>Secotan Meal (1585):</b> Algonquian maize &amp; fish kept hungry Englishmen alive until violence broke trade in 1586.</div>${qr2}</figcaption></figure>
          </div>

          <div class="cw-stat-strip cw-stat-c">
            <div><b>1584</b><span>Raleigh patent; Manteo &amp; Wanchese</span></div>
            <div><b>108 Men</b><span>1585 colony (few farmers)</span></div>
            <div><b>1 Jun 1586</b><span>Chief Wingina killed by Lane</span></div>
            <div><b>115 Settlers</b><span>1587 colonists (incl. families)</span></div>
          </div>

          <table class="cw-cmp-tbl cw-tbl-tight">
            <thead><tr><th style="width:20%;">Failure Factor</th><th style="width:40%;background:var(--kt3);">English Settlers&rsquo; Mistakes (1585–86)</th><th style="width:40%;background:var(--kt1);">Algonquian Experience &amp; Response</th></tr></thead>
            <tbody>
              <tr><td><b>Supply &amp; Timing</b></td><td>Sailed late (April 1585), missing spring sowing; flagship <b><i>The Tiger</i></b> hit a sandbar, soaking seed corn &amp; salt.</td><td>Expected reciprocal gifts &amp; steady trade, yet armed newcomers demanded food during <b>spring 1586 drought</b>.</td></tr>
              <tr><td><b>Wrong Recruits</b></td><td><b>108 men</b> (mostly soldiers chasing gold &amp; Spanish raids) &mdash; too few farmers, builders or families; Grenville &amp; Lane feuded.</td><td>Secotan villages produced abundant maize, beans &amp; fish; skilled English women &amp; farmers were absent in 1585.</td></tr>
              <tr><td><b>Violence &amp; Disease</b></td><td>Grenville burned <b>Aquascogoc village</b> (Jul 1585) over one silver cup; Lane ambushed &amp; killed <b>Chief Wingina</b> (1 Jun 1586).</td><td>Old-World germs devastated local families; distrust hardened until Wingina halted corn sales to protect his people.</td></tr>
              <tr><td><b>1587–90 Coda</b></td><td>Raleigh sent <b>115 settlers (incl. families)</b> under <b>John White</b> (Virginia Dare born 18 Aug 1587); Elizabeth kept ships home for the <b>1588 Armada</b>.</td><td>Returning August 1590, White found empty huts and <b>&ldquo;CROATOAN&rdquo;</b> carved on a post &mdash; pointing to Manteo&rsquo;s island kin.</td></tr>
            </tbody>
          </table>

          <div class="cw-navy-callout">
            <div class="cw-nc-k">&#9733; EXAM WRITING TIP: AVOID &ldquo;SAVAGE WILDERNESS&rdquo; MYTHS</div>
            <div class="cw-nc-b">John White&rsquo;s eyewitness paintings prove <b>Roanoke did not fail because Virginia was empty or barren</b>. The 1585 colony failed through poor timing, wrong recruits, <i>The Tiger</i>&rsquo;s ruined seed, drought, disease, and English violence destroying vital Secotan food trade.</div>
          </div>

          ${renderEeeStudio(esc, [
            ['1 · Sketch', '5-Spoke Failure Wheel', 'Draw <i>Roanoke 1585–86</i> in the centre. Branch 5 spokes: <b>Timing · <i>The Tiger</i> · Recruits · Drought/Germs · Violence</b>.', '<b>Link:</b> Which hurt most?'],
            ['2 · Speak Aloud', 'Wingina’s Perspective', 'Explain aloud in 25 seconds why <b>Chief Wingina (Pemisapan)</b> stopped supplying maize after Aquascogoc was burned.', '<b>Include:</b> 1 Jun 1586'],
            ['3 · Contrast', '1585 vs 1587 Colony', 'List <b>2 lessons Raleigh fixed</b> in 1587 (families + Governor White) and <b>1 war problem</b> he could not stop (1588 Armada).', '<b>Result:</b> CROATOAN (1590)'],
          ], k.main)}
          ${eeeCfFoot(pgNo, 'Visual Focus 7 &middot; &larr; Notes: KT 3.4 (p. 30) &amp; VF 6 (p. 31)', k.main, TOTAL_PAGES)}
        </div>
      </div>
    </section>`;
  }


  // p. 14 (V): Visual Focus — Mary, Queen of Scots & Elizabeth's 4 Bad Options (1568–69)
  if (slot.key === 'mary_dilemma_focus') {
    const lessonQrHtml = await makeLessonQrHtml('lesson_1_4', { idSuffix: 'eee-vf-mary' });
    const imgMary = 'images/eee/kt1/cameo_l4_mary_stuart_clouet_miniature.jpg';
    const imgCask = 'images/eee/kt1/mary_escaping_lochleven_shirreff.jpg';
    const { uri: u1 } = await loadImageUri(imgMary, { maxWidth: 880, maxHeight: 620, pageNo: pgNo, role: 'Visual Focus: Mary Stuart Clouet Miniature' });
    const { uri: u2 } = await loadImageUri(imgCask, { maxWidth: 880, maxHeight: 620, pageNo: pgNo, role: 'Visual Focus: Mary Escaping Lochleven May 1568' });
    const qr1 = await makeSourceQrHtml(imgMary, { topicId: 'lesson_1_4', idSuffix: 'eee-vfm-1', label: 'AUDIO', compact: true });
    const qr2 = await makeSourceQrHtml(imgCask, { topicId: 'lesson_1_4', idSuffix: 'eee-vfm-2', label: 'AUDIO', compact: true });
    return `
    <section class="page ${sideCls} cf-page" data-page="${pgNo}" data-kind="custom-focus" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
      ${eeeCfHead(k, 'KEY TOPIC 1 VISUAL FOCUS · MAY 1568 – JANUARY 1569', 'Elizabeth&rsquo;s 4-Way Dilemma Over Mary', 'Why landing in Cumbria trapped Elizabeth between four dangerous options for nineteen years.', 'VF 2', '1568–1569', lessonQrHtml)}
      <div class="c-body-wrap">
        ${eeeEdge(k.main)}
        <div class="c-inner cw-cf-inner" style="gap:11px;">
          <div class="cw-duo-photos cw-duo-aligned cw-duo-compact">
            <figure class="cw-c-fig"><div class="cw-fig-slot"><img src="${u1}" alt="Miniature portrait of Mary, Queen of Scots by Francois Clouet"></div><figcaption${qr1 ? ' class="has-qr"' : ''}><div><b>Mary Stuart (Arrived May 1568):</b> Granddaughter of Margaret Tudor &mdash; legitimate Catholic rival with a living son, James.</div>${qr1}</figcaption></figure>
            <figure class="cw-c-fig"><div class="cw-fig-slot"><img src="${u2}" alt="Mary, Queen of Scots escaping from Lochleven Castle in May 1568"></div><figcaption${qr2 ? ' class="has-qr"' : ''}><div><b>Flight to England (May 1568):</b> After escaping Lochleven Castle, Mary crossed into Cumbria &mdash; sparking the York &amp; Westminster inquiry over the Casket Letters.</div>${qr2}</figcaption></figure>
          </div>

          <div class="cw-stat-strip cw-stat-c">
            <div><b>May 1568</b><span>Crossed Solway into Cumbria</span></div>
            <div><b>Oct 68–Jan 69</b><span>York &amp; Westminster Inquiry</span></div>
            <div><b>No Verdict</b><span>Neither guilty nor innocent</span></div>
            <div><b>19 Years</b><span>Detained until Feb 1587</span></div>
          </div>

          <table class="cw-cmp-tbl cw-tbl-tight">
            <thead><tr><th style="width:20%;">Option in 1568</th><th style="width:36%;background:var(--kt1);">Possible Gain</th><th style="width:44%;background:#991B1B;">Danger / Why Risky</th></tr></thead>
            <tbody>
              <tr><td><b>1 · Restore Her</b><br><small>Send army to Scotland</small></td><td>Respects royal blood; avoids putting an anointed queen on trial.</td><td>Angers <b>Protestant Scottish Lords</b> (Moray) who held the northern border friendly to England.</td></tr>
              <tr><td><b>2 · Try / Execute</b><br><small>Put Mary on trial</small></td><td>Permanently removes the Catholic rival claimant from English politics.</td><td>Sets a deadly precedent of <b>regicide</b>; invites outrage from <b>France &amp; Spain</b> plus English Catholics.</td></tr>
              <tr><td><b>3 · Free Abroad</b><br><small>Send to France / Spain</small></td><td>Gets Mary out of England and ends the cost of guarding her.</td><td>Gives France or Philip II a <b>living figurehead</b> to invade England and claim the throne immediately.</td></tr>
              <tr><td><b>4 · Keep Detained</b><br><small>Chosen in Jan 1569</small></td><td>Buys short-term safety while keeping Moray&rsquo;s friendly Scots government in power.</td><td>Turns Mary into a <b>permanent magnet for plots</b> &mdash; sparking Norfolk (1569), Ridolfi (71), Throckmorton (83) &amp; Babington (86)!</td></tr>
            </tbody>
          </table>

          <div class="cw-navy-callout">
            <div class="cw-nc-k">&#9733; EXAM LINK: WHY &ldquo;NO VERDICT&rdquo; WAS NOT A WEAK MISTAKE</div>
            <div class="cw-nc-b">Declaring <b>&ldquo;nothing proved&rdquo; (Jan 1569)</b> kept Mary trapped safely inside England while backing Protestant Scotland &mdash; yet directly sparked the <b>Duke of Norfolk marriage plot</b> (exposed Sep 1569) and the <b>Northern Earls&rsquo; Revolt (Nov 1569)</b>.</div>
          </div>

          ${renderEeeStudio(esc, [
            ['1 · 4-Box Grid', 'Matrix From Memory', 'Draw a 2&times;2 grid: <b>Restore | Execute | Free | Detain</b>. Write <b>1 danger</b> inside each square without peeking.', '<b>Highlight:</b> Chosen path'],
            ['2 · Speak Aloud', 'Why Not Use Casket Letters?', 'Explain aloud in 20 seconds why Elizabeth gave <b>no verdict</b> after York &amp; Westminster even with the Casket Letters.', '<b>Include:</b> Regicide fear'],
            ['3 · Forward Link', '1569 Trigger Chain', 'Complete: <i>Detained in England &rarr; _____ marriage plot &rarr; Dudley tells Queen &rarr; _____ Revolt (Nov 1569).</i>', '<b>Check:</b> KT 2.1 p. 15'],
          ], k.main)}
          ${eeeCfFoot(pgNo, 'Visual Focus &middot; &larr; Notes: KT 1.4 (p. 13)', k.main, TOTAL_PAGES)}
        </div>
      </div>
    </section>`;
  }

  // p. 16 (V): Visual Focus — Why the 1569 Revolt Failed & Walsingham's Spy Web
  if (slot.key === 'northern_earls_walsingham_focus') {
    const lessonQrHtml = await makeLessonQrHtml('lesson_2_1', { idSuffix: 'eee-vf-earls' });
    const imgSieve = 'images/eee/kt2/elizabeth_i_sieve_portrait_1583.jpg';
    const imgCiph = 'images/babington_cipher_postscript.jpg';
    const { uri: u1 } = await loadImageUri(imgSieve, { maxWidth: 880, maxHeight: 620, pageNo: pgNo, role: 'Visual Focus: Elizabeth Sieve Portrait 1583' });
    const { uri: u2 } = await loadImageUri(imgCiph, { maxWidth: 880, maxHeight: 620, pageNo: pgNo, role: 'Visual Focus: Babington Cipher Postscript 1586' });
    const qr1 = await makeSourceQrHtml(imgSieve, { topicId: 'lesson_2_1', idSuffix: 'eee-vfe-1', label: 'AUDIO', compact: true });
    const qr2 = await makeSourceQrHtml(imgCiph, { topicId: 'lesson_2_1', idSuffix: 'eee-vfe-2', label: 'AUDIO', compact: true });
    return `
    <section class="page ${sideCls} cf-page" data-page="${pgNo}" data-kind="custom-focus" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
      ${eeeCfHead(k, 'KEY TOPIC 2 VISUAL FOCUS · NOVEMBER 1569 – FEBRUARY 1587', 'Why the 1569 Revolt Failed', 'How fast royal action defeated 4,600 northern rebels &mdash; full four-plot spy matrix follows on p. 17.', 'VF 3', '1569–1587', lessonQrHtml)}
      <div class="c-body-wrap">
        ${eeeEdge(k.main)}
        <div class="c-inner cw-cf-inner" style="gap:11px;">
          <div class="cw-duo-photos cw-duo-aligned cw-duo-compact">
            <figure class="cw-c-fig"><div class="cw-fig-slot"><img src="${u1}" alt="The Sieve Portrait of Elizabeth I showing Tudor authority"></div><figcaption${qr1 ? ' class="has-qr"' : ''}><div><b>Sieve Portrait (1583):</b> Projects Tudor vigilance as plots escalated after the <b>1570 Papal Bull</b> released Catholics from obedience.</div>${qr1}</figcaption></figure>
            <figure class="cw-c-fig"><div class="cw-fig-slot"><img src="${u2}" alt="Cracked postscript of the 1586 Babington cipher"></div><figcaption${qr2 ? ' class="has-qr"' : ''}><div><b>Babington Cipher (1586):</b> Walsingham&rsquo;s codebreaker <b>Thomas Phelippes</b> copied Mary&rsquo;s approval &mdash; sealing the 1585 Act for the Queen&rsquo;s Safety verdict.</div>${qr2}</figcaption></figure>
          </div>

          <div class="cw-stat-strip cw-stat-c">
            <div><b>4,600</b><span>Rebels at Durham (Nov 1569)</span></div>
            <div><b>0</b><span>Spanish troops landed</span></div>
            <div><b>~450</b><span>Rebels executed (1570)</span></div>
            <div><b>17 Jul 1586</b><span>Cracked letter doomed Mary</span></div>
          </div>

          <table class="cw-cmp-tbl cw-tbl-tight">
            <thead><tr><th style="width:22%;">Failure Factor (1569)</th><th style="width:39%;background:var(--kt2);">What the Northern Earls Hoped</th><th style="width:39%;background:#14233C;">Why Elizabeth Crushed Them</th></tr></thead>
            <tbody>
              <tr><td><b>Lost Their Prize</b></td><td>Rescue <b>Mary, Queen of Scots</b> from Tutbury Castle and put her on England&rsquo;s throne.</td><td>Royal officers rushed Mary south to <b>Coventry (25 Nov)</b> before rebels could reach Tutbury.</td></tr>
              <tr><td><b>No Foreign Army</b></td><td>Seize <b>Hartlepool</b> so the Duke of Alba&rsquo;s Spanish ships could land troops from Flanders.</td><td><b>Zero Spanish ships sailed</b> &mdash; Philip II refused to gamble on uncoordinated northern nobles.</td></tr>
              <tr><td><b>Weak Support</b></td><td>Rally Catholic nobles across England against Protestant &ldquo;new men&rdquo; like Cecil.</td><td>Most English Catholics stayed loyal; <b>Earl of Sussex</b> marched north with <b>12,000+ royal troops</b>.</td></tr>
              <tr><td><b>Long-Term Impact</b></td><td>Restore northern feudal power and reverse the 1559 Religious Settlement.</td><td><b>~450 executions</b> broke feudal defiance, strengthened Council of the North &amp; provoked the <b>1570 Bull</b>.</td></tr>
            </tbody>
          </table>

          <div class="cw-navy-callout">
            <div class="cw-nc-k">&#9733; EXAM TIP: WEIGH MOTIVE VS ENABLER ON Q2 &amp; Q3/Q4</div>
            <div class="cw-nc-b">Pair <b>religion</b> (Latin Mass at Durham, reversing the 1559 Settlement) with <b>political/land loss</b> (Northumberland &amp; Westmorland losing court influence &amp; mines) &mdash; then link the <b>1570 Bull</b> to later plots on <b>DD 1, p. 17</b>!</div>
          </div>

          ${renderEeeStudio(esc, [
            ['1 · Sort', '3 Causes of 1569 Failure', 'Rank these from <b>most fatal to least</b>: No Spanish ships &middot; Mary moved to Coventry &middot; 12,000 royal army.', '<b>Link:</b> Explain #1'],
            ['2 · Speak Aloud', 'Dual Motive Drill', 'Give <b>1 religious motive</b> and <b>1 political/money motive</b> for Northumberland &amp; Westmorland in 20 seconds.', '<b>Check:</b> Zero waffle'],
            ['3 · Turn Page', 'Connect to p. 17 Matrix', 'Scan the <b>4-Plot Ladder</b> on p. 17 &mdash; trace how 1569 sparked <b>1570 Bull &rarr; Ridolfi (71) &rarr; Throckmorton (83) &rarr; Babington (86)</b>.', '<b>Result:</b> Feb 1587'],
          ], k.main)}
          ${eeeCfFoot(pgNo, 'Visual Focus &middot; &larr; Notes: KT 2.1 (p. 15) &middot; Matrix: p. 17', k.main, TOTAL_PAGES)}
        </div>
      </div>
    </section>`;
  }

  // p. 31 (R): Visual Focus — Why Virginia Failed (1585–90): 4 Exam Factors
  if (slot.key === 'virginia_failure_focus') {
    const lessonQrHtml = await makeLessonQrHtml('lesson_3_4', { idSuffix: 'eee-vf-va' });
    const imgFort = 'images/eee/kt3/l12_s2_fort_raleigh_roanoke_1585.jpg';
    const imgCro = 'images/eee/kt3/l12_s4_john_white_croatoan_1590.jpg';
    const { uri: u1 } = await loadImageUri(imgFort, { maxWidth: 960, maxHeight: 620, pageNo: pgNo, role: 'Visual Focus: Fort Raleigh Roanoke 1585' });
    const { uri: u2 } = await loadImageUri(imgCro, { maxWidth: 960, maxHeight: 620, pageNo: pgNo, role: 'Visual Focus: John White CROATOAN 1590' });
    const qr1 = await makeSourceQrHtml(imgFort, { topicId: 'lesson_3_4', idSuffix: 'eee-vfv-1', label: 'AUDIO', compact: true });
    const qr2 = await makeSourceQrHtml(imgCro, { topicId: 'lesson_3_4', idSuffix: 'eee-vfv-2', label: 'AUDIO', compact: true });
    return `
    <section class="page ${sideCls} cf-page" data-page="${pgNo}" data-kind="custom-focus" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
      ${eeeCfHead(k, 'KEY TOPIC 3 VISUAL FOCUS · APRIL 1585 – AUGUST 1590', 'Why Virginia Failed: 4 Exam Factors', 'Separate shipwrecks, bad timing, wrong colonists, and war with Spain &mdash; ready for Paper 2B essays.', 'VF 6', '1585–1590', lessonQrHtml)}
      <div class="c-body-wrap">
        ${eeeEdge(k.main)}
        <div class="c-inner cw-cf-inner" style="gap:11px;">
          <div class="cw-duo-photos cw-duo-aligned cw-duo-compact">
            <figure class="cw-c-fig"><div class="cw-fig-slot"><img src="${u1}" alt="Reconstructed earthwork at Fort Raleigh, Roanoke Island"></div><figcaption${qr1 ? ' class="has-qr"' : ''}><div><b>Fort Raleigh (Roanoke, 1585):</b> Shallow Outer Banks hid settlers from Spain &mdash; yet blocked deep-water supply ships.</div>${qr1}</figcaption></figure>
            <figure class="cw-c-fig"><div class="cw-fig-slot"><img src="${u2}" alt="John White returning to Roanoke in 1590 to find CROATOAN carved on a post"></div><figcaption${qr2 ? ' class="has-qr"' : ''}><div><b>&ldquo;CROATOAN&rdquo; (Aug 1590):</b> Armada delayed John White three years; returning, he found empty huts and one carved clue.</div>${qr2}</figcaption></figure>
          </div>

          <div class="cw-stat-strip cw-stat-c">
            <div><b>Apr 1585</b><span>Missed spring sowing</span></div>
            <div><b>108 Men</b><span>Too few farmers (1585)</span></div>
            <div><b>Jun 1586</b><span>Wingina killed; Drake rescue</span></div>
            <div><b>115 Settlers</b><span>1587 colony lost by 1590</span></div>
          </div>

          <table class="cw-cmp-tbl cw-tbl-tight">
            <thead><tr><th style="width:22%;">Exam Factor</th><th style="width:39%;background:var(--kt3);">1585 Colony (Lane &amp; Grenville)</th><th style="width:39%;background:#14233C;">1587 Colony (White &amp; Families)</th></tr></thead>
            <tbody>
              <tr><td><b>1 · Supply Disaster</b></td><td>Flagship <b><i>The Tiger</i></b> hit a shallow sandbar, ruining seed corn, gunpowder &amp; salted food.</td><td>Relied on annual resupply from England &mdash; no reliable deep-water harbour at Roanoke.</td></tr>
              <tr><td><b>2 · Wrong Timing &amp; Mix</b></td><td>Arrived too late to plant crops; mostly <b>soldiers chasing gold</b> rather than farmers or craftsmen.</td><td>Raleigh <b>fixed</b> the mix (115 settlers, incl. 17 women; V. Dare born Aug 1587) yet landed late again.</td></tr>
              <tr><td><b>3 · Algonquian Relations</b></td><td>Burning <b>Aquascogoc</b> (over one silver cup) &amp; killing <b>Chief Wingina</b> cut vital Secotan corn trade.</td><td>Distrust lingered; only <b>Manteo&rsquo;s Croatoan kin</b> stayed friendly while English disease spread.</td></tr>
              <tr><td><b>4 · War With Spain</b></td><td>Privateers focused on raiding Spanish treasure fleets instead of building colonial farming.</td><td><b>1588 Spanish Armada</b> kept ships home in England &mdash; blocking White&rsquo;s relief until <b>Aug 1590</b>.</td></tr>
            </tbody>
          </table>

          <div class="cw-navy-callout">
            <div class="cw-nc-k">&#9733; PAPER 2B Q2 / Q3 TIP: LINK 1588 ARMADA STRAIGHT TO 1590</div>
            <div class="cw-nc-b">Strongest answers compare <b>human errors (1585)</b> against <b>wider European war (1587–90)</b>. Turn over to <b>p. 32</b> to balance Algonquian eyewitness perspectives alongside English accounts!</div>
          </div>

          ${renderEeeStudio(esc, [
            ['1 · Compare', '1585 vs 1587 Fix', 'Name <b>2 mistakes Raleigh corrected</b> in 1587 and <b>1 outside war crisis</b> that doomed it anyway.', '<b>Check:</b> 1588 Armada'],
            ['2 · Speak Aloud', 'The Tiger Domino Chain', 'Say aloud in 20 seconds: <i>Sandbar &rarr; soaked seed &rarr; food demanded &rarr; Aquascogoc / Wingina &rarr; Drake evac.</i>', '<b>Goal:</b> Zero pauses'],
            ['3 · Turn Page', 'Balance Voices on p. 32', 'Check <b>p. 32</b> to add <b>Manteo &amp; Wanchese</b> so your essay shows Indigenous agency, never myths.', '<b>Score:</b> Level 4'],
          ], k.main)}
          ${eeeCfFoot(pgNo, 'Visual Focus &middot; &larr; Notes: KT 3.4 (p. 30) &middot; Views: p. 32', k.main, TOTAL_PAGES)}
        </div>
      </div>
    </section>`;
  }

  // p. 34 (V): 30-Year Threat Wave & Key Figures Matrix
  if (slot.key === 'tudor_stats_tension_focus') {
    const imgHow = 'images/eee/kt2/charles_howard_nottingham_admiral.jpg';
    const imgDrk = 'images/upgraded/gcse-med-eee/eee_drake_1591_rmg_bhc2662.jpg';
    const { uri: u1 } = await loadImageUri(imgHow, { maxWidth: 700, maxHeight: 540, pageNo: pgNo, role: 'Ref: Lord Howard of Effingham' });
    const { uri: u2 } = await loadImageUri(imgDrk, { maxWidth: 700, maxHeight: 540, pageNo: pgNo, role: 'Ref: Sir Francis Drake 1591' });
    const qr1 = await makeSourceQrHtml(imgHow, { topicId: 'lesson_2_3', idSuffix: 'eee-ref-how', label: 'AUDIO', compact: true });
    const qr2 = await makeSourceQrHtml(imgDrk, { topicId: 'lesson_3_3', idSuffix: 'eee-ref-drk', label: 'AUDIO', compact: true });
    return `
    <section class="page ${sideCls} cf-page" data-page="${pgNo}" data-kind="custom-focus" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
      ${eeeCfHead(k, 'REFERENCE DOSSIER · 1558–1588 OVERVIEW', '30-Year Threat Wave &amp; Killer Tudor Numbers', 'Keep the big arc in view across all three Key Topics &mdash; from fragile accession to 1588 victory.', 'REF', '1558–1588', '')}
      <div class="c-body-wrap">
        ${eeeEdge(k.main)}
        <div class="c-inner cw-cf-inner" style="gap:11px;">
          <div class="cw-graph-wrap">
            <div class="cw-sec-lbl">Elizabethan Danger &amp; Crisis Wave (1558–1588)</div>
            ${THREAT_WAVE_1558_88_SVG}
          </div>

          <div class="cw-duo-photos cw-duo-aligned cw-duo-compact">
            <figure class="cw-c-fig"><div class="cw-fig-slot"><img src="${u1}" alt="Portrait of Lord Howard of Effingham"></div><figcaption${qr1 ? ' class="has-qr"' : ''}><div><b>Lord Howard of Effingham:</b> Lord High Admiral who trusted experienced sea dogs (Drake, Hawkins, Frobisher) in 1588.</div>${qr1}</figcaption></figure>
            <figure class="cw-c-fig"><div class="cw-fig-slot"><img src="${u2}" alt="Sir Francis Drake portrait with globe c. 1591"></div><figcaption${qr2 ? ' class="has-qr"' : ''}><div><b>Sir Francis Drake:</b> Circumnavigated the globe (1577–80), raided Cadiz (1587) &amp; served as Vice-Admiral in 1588.</div>${qr2}</figcaption></figure>
          </div>

          <table class="cw-cmp-tbl cw-tbl-tight">
            <thead><tr><th style="width:19%;">Key Topic</th><th style="width:30%;">Must-Quote Exact Figures</th><th style="width:27%;">Core Exam Turning Point</th><th>Link to Next Topic</th></tr></thead>
            <tbody>
              <tr><td><b>KT 1 · 1558–69</b><br><small>Queen &amp; Faith</small></td><td><b>£300k</b> debt vs <b>£286k</b> income · <b>14%</b> Antwerp loans · <b>1s</b> weekly fine · <b>~8,000</b> priests stayed · <b>37</b> Puritans cut · <b>£85k</b> Genoese loan</td><td>May 1559 Religious Settlement + Mary Stuart arriving in Cumbria (May 1568)</td><td>Created northern Catholic grievance &amp; rivalry over Mary&rsquo;s Tudor claim.</td></tr>
              <tr><td><b>KT 2 · 1569–88</b><br><small>Plots &amp; Armada</small></td><td><b>4,600</b> Durham rebels (<b>450</b> hanged) · <b>£20/m</b> 1581 fines · <b>£400k</b> Drake silver · <b>7,400</b> Nonsuch troops · <b>~30</b> Cadiz ships · <b>130 Armada &rarr; ~67 returned</b></td><td>Babington Plot (1586) &rarr; execution (Feb 1587) &amp; Gravelines / fireships (Aug 1588)</td><td>War with Spain starved 1587 Roanoke of relief &amp; drove global pride.</td></tr>
              <tr><td><b>KT 3 · 1558–88</b><br><small>Society &amp; Voyages</small></td><td><b>70+</b> grammar schools · <b>30% M / 10% W</b> literate · pop. <b>3m &rarr; 4m</b> · <b>80%+</b> wool exports · <b>4,700%</b> Drake return · <b>108</b> / <b>115</b> Roanoke settlers</td><td>1572/1576 Poor Laws + Drake (1577–80) + <i>The Theatre</i> (1576)</td><td>Global sea power &amp; trade ideas endured even after Roanoke vanished.</td></tr>
            </tbody>
          </table>

          <div class="cw-navy-callout">
            <div class="cw-nc-k">&#9733; HOW TO USE THIS PAGE THE NIGHT BEFORE PAPER 2B</div>
            <div class="cw-nc-b">Pick <b>3 numbers from each row above</b> and test yourself aloud without looking. Precise figures (<i>£300k debt, 4,600 rebels, ~30 ships at Cadiz, 108 Roanoke men</i>) lift explanations instantly from Level 2 to Level 3/4.</div>
          </div>
          ${eeeCfFoot(pgNo, 'Reference Dossier &middot; Threat Wave &amp; Key Numbers', k.main, TOTAL_PAGES)}
        </div>
      </div>
    </section>`;
  }

  // p. 35 (R): Trap Buster & 1558–88 Scope Firewall
  if (slot.key === 'trap_buster_eee') {
    const traps = [
      ['1 · Marian Bishops Myth', 'Never claim a wrong bishop total resigned. State accurately: <b>all surviving Marian bishops except Anthony Kitchin of Llandaff</b> refused the 1559 Oath and were deprived.'],
      ['2 · Supreme “Head” vs “Governor”', 'Henry VIII took <i>Supreme Head</i>. In May 1559 Elizabeth chose <b>Supreme Governor</b> specifically to calm Catholics and critics of female authority.'],
      ['3 · Ridolfi vs Throckmorton vs Babington', 'Lock years tightly: <b>Ridolfi (1571)</b> = Norfolk/banker; <b>Throckmorton (1583)</b> = French Guise/Mendoza; <b>Babington (1586)</b> = 6 killers &amp; beer-barrel code crack.'],
      ['4 · Cadiz vs Armada Date Mix-Up', '<b>Cadiz was April 1587</b> (“singeing the King’s beard”, ~30 ships). The <b>Armada sailed July–August 1588</b> (fireships 7 Aug, Gravelines 8 Aug).'],
      ['5 · Only Blaming the Wind in 1588', 'Atlantic gales wrecked ~25+ ships off Ireland <i>after</i> fireships broke the crescent and English culverins outgunned Spain at Gravelines.'],
      ['6 · Calling Theatre “All Rich” or “All Poor”', 'Early playhouses (<i>The Theatre</i> 1576, <i>Curtain</i> 1577, <i>Rose</i> 1587) held <b>2,000 mixed Londoners</b> &mdash; yet 1d pit vs dear galleries still mirrored rank.'],
    ];
    return `
    <section class="page ${sideCls} cf-page" data-page="${pgNo}" data-kind="custom-focus" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
      ${eeeCfHead(k, 'EXAM TECHNIQUE REFERENCE · ZERO EASY ERRORS', 'Paper 2B Trap Buster &amp; 1558–88 Firewall', 'Dodge the six classic Elizabethan mistakes and keep every essay strictly inside 1558–1588.', 'TRAP', '1558–1588', '')}
      <div class="c-body-wrap">
        ${eeeEdge(k.main)}
        <div class="c-inner cw-cf-inner" style="gap:13px;">
          <div class="cw-trap-grid cw-trap-c cw-trap-p35">
            ${traps.map(([hd, body], i) => {
              const col = [P.kt[1].main, P.kt[2].main, P.kt[3].main][i % 3];
              const bg = [P.kt[1].wash, P.kt[2].wash, P.kt[3].wash][i % 3];
              return `<div class="cw-trap-card-c" style="--c:${col};--bg:${bg};"><b>${hd}</b><p>${body}</p></div>`;
            }).join('')}
          </div>

          <div class="cw-firewall cw-fw-c cw-fw-p35" style="background:#FDF4EC;border-left-color:#92400E;">
            <div class="cw-fw-head" style="color:#92400E;">&#9940; 1558–1588 SCOPE FIREWALL &mdash; ZERO MARKS FOR POST-1588 MATERIAL</div>
            <div class="cw-fw-grid">
              <div><b>SKIP: Later Tudor Poor Law</b><span>Only cite the <b>1563, 1572 &amp; 1576</b> laws in Option B4. Do NOT write about post-1588 Poor Law codification.</span></div>
              <div><b>SKIP: Post-1588 Playhouses</b><span>Name <b>The Theatre (1576)</b>, <b>Curtain (1577)</b> &amp; <b>Rose (1587)</b> only. Skip later Bankside theatres built after 1588.</span></div>
              <div><b>SKIP: Late-Reign Rebellions</b><span>End political plots at <b>Babington (1586)</b>, Mary&rsquo;s death (1587) &amp; the <b>Armada (1588)</b>. Skip late-1590s faction revolts.</span></div>
            </div>
          </div>

          <div class="cw-split-2 cw-p35-split">
            <div class="cw-c-blk" style="--c:var(--kt1);--bg:#EEF6F3;">
              <h3>Easy Name-Swap Fixes</h3>
              <ul>
                <li><b>William Cecil (Lord Burghley)</b> = Chief Minister &amp; patron; <b>Francis Walsingham</b> = spymaster.</li>
                <li><b>Duke of Alba (1567)</b> = crushed Dutch early; <b>Duke of Parma (1585–88)</b> = awaited Armada in Flanders.</li>
                <li><b>Pope Pius IV (early 1560s)</b> waited; <b>Pope Pius V (1570)</b> issued <i>Regnans in Excelsis</i>.</li>
              </ul>
            </div>
            <div class="cw-c-blk" style="--c:var(--navy);--bg:#F8FAFC;">
              <h3>Exact 1558–88 Spelling Bank</h3>
              <ul>
                <li><b>Recusancy</b> (refusing Sunday church), <b>Vestments</b> (clergy robes), <b>Vagabondage</b> (roving begging).</li>
                <li><b>Culverin</b> (long-range bronze gun), <b>Circumnavigation</b> (sailing around the globe), <b>Enclosure</b> (fencing fields).</li>
                <li><b>Fotheringhay</b> (Mary&rsquo;s 1587 execution site), <b>Gravelines</b> (8 Aug 1588 Channel battle).</li>
              </ul>
            </div>
          </div>

          <div class="cw-navy-callout" style="padding:12px 15px;">
            <div class="cw-nc-k">&#9733; THREE SHORT PRIMARY QUOTES TO DROP INTO LEVEL 4 ESSAYS</div>
            <div class="cw-nc-b" style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:3px;">
              <div><b>&ldquo;Windows into men&rsquo;s souls&rdquo;</b><br><span style="color:#CBD5E1;font-size:8.9px;">Elizabeth I &mdash; avoiding harsh early Catholic hunts in the 1560s.</span></div>
              <div><b>&ldquo;Singeing the King&rsquo;s beard&rdquo;</b><br><span style="color:#CBD5E1;font-size:8.9px;">Drake (Apr 1587) &mdash; Cadiz raid burning ~30 ships &amp; barrel wood.</span></div>
              <div><b>&ldquo;Heart and stomach of a king&rdquo;</b><br><span style="color:#CBD5E1;font-size:8.9px;">Tilbury (Aug 1588) &mdash; rallying 4,000 troops against Parma.</span></div>
            </div>
          </div>

          <div style="background:#FAF7F0;border:1px solid #CBD5E1;border-top:2.5px solid #1B4D3E;border-radius:0 0 6px 6px;padding:11px 14px;">
            <div class="cw-sec-lbl" style="margin-bottom:6px;">8-Date Instant Chronology Anchor (Cover &amp; Test Yourself)</div>
            <div style="display:grid;grid-template-columns:repeat(8,1fr);gap:6px;text-align:center;">
              ${[['1558','Accession &amp; Calais'],['1559','Settlement Acts'],['1568','Mary &amp; £85k Loan'],['1569–70','Earls &amp; Bull'],['71/83/86','3 Plots'],['1585','Nonsuch War'],['1587','Mary &amp; Cadiz'],['1588','Armada Victory']].map(([yr, lb]) => `<div style="background:#FFFFFF;border:0.8px solid #CBD5E1;border-radius:4px;padding:6px 3px;"><b style="display:block;font-size:10.4px;color:#1B4D3E;">${yr}</b><span style="display:block;font-size:8.2px;color:#334155;line-height:1.22;margin-top:2px;">${lb}</span></div>`).join('')}
            </div>
          </div>
          ${eeeCfFoot(pgNo, 'Reference Dossier &middot; Trap Buster &amp; Firewall', k.main, TOTAL_PAGES)}
        </div>
      </div>
    </section>`;
  }

  return `<section class="page ${sideCls}" data-page="${pgNo}"><div class="c-inner">Missing custom slot: ${esc(slot.key)}</div></section>`;
}

// =========================================================================
// 8-PAGE PAPER 2B EXAM MASTERCLASS, MOCK PAPER & COLOUR MODELS (pp. 72–79)
// =========================================================================
async function renderEeeExamPages(h) {
  const { esc, P, L, runningChrome, edgeStripHtml } = h;
  const pages = [];
  const pMap = L.examQuickMapPg; // 72 (V)
  const pMock = pMap + 1;        // 73 (R)
  const pQ1 = pMap + 2;          // 74 (V) Q1a+b [2+2m]
  const pQ2 = pMap + 3;          // 75 (R) Q2 [12m]
  const pQ3 = pMap + 4;          // 76 (V) Q3 [16m]
  const pQ4 = pMap + 5;          // 77 (R) Q4 [16m]
  const pClin = pMap + 6;        // 78 (V) Grade 5->9 Clinic
  const pBon = pMap + 7;         // 79 (R) 6 Bonus Stems

  // p. 72 (V): Paper 2B Quick-Map
  const c72 = runningChrome(pMap, '<b>Paper 2B Exam Quick-Map</b>', 'For Edexcel 1HI0/B4 (2026+)', P.navy);
  pages.push(`
  <section class="page ${c72.sideCls} cf-page" data-page="${pMap}" data-kind="exam-quick-map" style="--c:${P.navy};">
    <header class="vh" style="--c:${P.navy};">
      <div class="vh-main">
        <div class="vh-kt">Paper 2B Masterclass &middot; 55 Mins (Paper 2: 1 hr 50m) &middot; 32 Marks &middot; 0 Sources &middot; 0 SPaG</div>
        <h1>Paper 2B Quick-Map: Know Every Mark</h1>
        <div class="vh-q">British Depth Study rewards Tudor facts, clear causal links &amp; weighed &ldquo;how far&rdquo; judgements &mdash; strictly <span style="white-space:nowrap;">1558–1588.</span></div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill"><b>32 MARKS</b><span>55 MINS</span></div>
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml(P.navy)}
      <div class="c-inner wng-ex-inner" style="gap:11px;">
        <div class="cw-time-bar">
          <div style="width:8%;background:#475569;">Plan 3m</div>
          <div style="width:13%;background:${P.kt[1].main};">Q1a+b &middot; 7m</div>
          <div style="width:31%;background:${P.kt[2].main};">Q2 Explain Why &middot; 18m</div>
          <div style="width:40%;background:${P.kt[3].main};">EITHER Q3 OR Q4 Essay &middot; 25m</div>
          <div style="width:8%;background:${P.gold};">Check 2m</div>
        </div>

        <table class="cw-cmp-tbl">
          <thead><tr><th style="width:17%;">Question</th><th style="width:14%;">Marks / Time</th><th style="width:27%;">Exact Command Stem</th><th style="width:25%;">Grade 8–9 Formula</th><th>Avoid This Trap</th></tr></thead>
          <tbody>
            <tr><td><b style="color:${P.kt[1].main};">Q1(a) &amp; Q1(b)</b></td><td><b>2 + 2 = 4 marks</b><br>~7 mins</td><td><i>&ldquo;Describe one feature of&hellip;&rdquo;</i> (two separate topics)</td><td>One sharp feature + one exact supporting detail/date inside each box.</td><td>Never blend Q1a &amp; Q1b or write vague generalisations.</td></tr>
            <tr><td><b style="color:${P.kt[2].main};">Q2</b></td><td><b>12 marks</b><br>~18 mins</td><td><i>&ldquo;Explain why&hellip;&rdquo;</i> (2 bullet prompts + own knowledge)</td><td><b>3 PEEL paragraphs</b> (3rd aspect beyond bullets!) with Bookend links back to the stem.</td><td>Sticking only to the 2 bullet prompts caps marks at 8/12.</td></tr>
            <tr><td><b style="color:${P.kt[3].main};">Q3 OR Q4</b></td><td><b>16 marks</b><br>~25 mins</td><td><i>&ldquo;&lsquo;X was the main&hellip;&rsquo; How far do you agree?&rdquo;</i> (2 bullets)</td><td>Balanced thesis + 3 distinct aspects (for &amp; against) + weighed verdict with criteria.</td><td><b>Pick ONE essay only!</b> Answering both wastes 25 mins.</td></tr>
          </tbody>
        </table>

        <div class="cw-split-2">
          <div class="cw-c-blk" style="--c:${P.kt[1].main};--bg:${P.kt[1].wash};">
            <h3>6 Classic Mark Caps to Avoid</h3>
            <ul>
              <li><b>1. Only using 2 bullets:</b> Always add your own 3rd aspect in Q2 &amp; Q3/Q4 to reach Level 4.</li>
              <li><b>2. Narrative storytelling:</b> Explaining <i>why</i> beats listing events chronologically.</li>
              <li><b>3. Fence-sitting conclusions:</b> Weigh the decisive factor instead of saying &ldquo;both mattered equally&rdquo;.</li>
              <li><b>4. Answering both Q3 &amp; Q4:</b> Circle ONE question letter before starting.</li>
              <li><b>5. Post-1588 drift:</b> Keep strictly inside 1558–1588 (skip post-1588 Poor Laws or late plots).</li>
              <li><b>6. Parentheses &amp; filler:</b> Write dates smoothly inside sentences &mdash; zero bracketed lists.</li>
            </ul>
          </div>
          <div class="cw-c-blk" style="--c:${P.kt[2].main};--bg:${P.kt[2].wash};">
            <h3>Power Sentence Starters (AO1 / AO2)</h3>
            <ul>
              <li><b>Q1 Feature:</b> <i>&ldquo;One key feature was&hellip; For example, in [year]&hellip;&rdquo;</i></li>
              <li><b>Q2 PEEL Link:</b> <i>&ldquo;This directly contributed to [stem words] because&hellip;&rdquo;</i></li>
              <li><b>Q3/4 Thesis:</b> <i>&ldquo;While [named factor] played an important role, [decisive factor] mattered more because&hellip;&rdquo;</i></li>
              <li><b>Counter-weight:</b> <i>&ldquo;However, [alternative factor] alone could not&hellip; without&hellip;&rdquo;</i></li>
              <li><b>Verdict:</b> <i>&ldquo;Ultimately, judging by [scale/speed/impact], I agree only partially because&hellip;&rdquo;</i></li>
              <li><b>Bookend Link:</b> <i>&ldquo;This meant that [named factor] made [stem event] far more likely.&rdquo;</i></li>
            </ul>
          </div>
        </div>

        <div class="cw-contrast-box" style="border-top-color:${P.kt[3].main};background:#F8FAFC;">
          <div class="cw-cb-hd" style="color:${P.kt[3].main};">PAPER 2B LEVEL 1–4 MARK-BAND QUICK REFERENCE (Q2 12m &amp; Q3/Q4 16m)</div>
          <table class="cw-ex-tbl">
            <thead><tr><th style="width:13%;">Band</th><th style="width:16%;">Q2 (12m)</th><th style="width:16%;">Q3 / Q4 (16m)</th><th style="width:27%;">AO1 &middot; Knowledge &amp; Detail</th><th>AO2 &middot; Analysis &amp; Judgement</th></tr></thead>
            <tbody>
              <tr><td><b>Level 4</b></td><td><b>10–12 marks</b></td><td><b>13–16 marks</b></td><td>Wide, exact Tudor facts across <b>3+ aspects</b> (beats 2-bullet cap).</td><td>Sustained causal links; clear criteria &amp; weighed verdict throughout.</td></tr>
              <tr><td><b>Level 3</b></td><td><b>7–9 marks</b></td><td><b>9–12 marks</b></td><td>Good specific detail; may still rely mostly on 2 bullets if capped at 8/12.</td><td>Clear explanations linking back to the stem; judgement stated.</td></tr>
              <tr><td><b>Level 2</b></td><td><b>4–6 marks</b></td><td><b>5–8 marks</b></td><td>Relevant facts, sometimes general or mixed dates.</td><td>Some explanation mixed with narrative storytelling; limited weighing.</td></tr>
              <tr><td><b>Level 1</b></td><td><b>1–3 marks</b></td><td><b>1–4 marks</b></td><td>Simple or limited knowledge with brief points.</td><td>Describes events with little direct answer to the question stem.</td></tr>
            </tbody>
          </table>
        </div>

        <div class="cw-navy-callout">
          <div class="cw-nc-k">&#9733; PAPER 2B BOOKEND TECHNIQUE (12m &amp; 16m)</div>
          <div class="cw-nc-b">End <b>every</b> body paragraph by echoing the exact words of the question stem &mdash; e.g. <i>&ldquo;&hellip;making Elizabeth unable to prevent Mary&rsquo;s execution in 1587&rdquo;</i>. That single habit turns factual recall into top-band AO2 analysis.</div>
        </div>

        <div class="wng-ex-note" style="padding:10px 14px;font-size:9.6px;">
          <b>Next 7 Pages (pp. ${pMock}–${pBon}):</b> Try the clean <b>Paper 2B Mock Exam Paper</b> in your own exercise book (<b>p.&nbsp;${pMock}</b>), study all <b>4 colour-annotated Grade 8–9 model answers</b> (<b>pp.&nbsp;${pQ1}–${pQ4}</b>), check the <b>Upgrade Clinic</b> (<b>p.&nbsp;${pClin}</b>), and practise <b>6 fresh bonus stems</b> (<b>p.&nbsp;${pBon}</b>).
        </div>
        ${c72.ftr}
      </div>
    </div>
  </section>`);

  // p. 73 (R): Clean Paper 2B Mock Exam Paper (zero ruled writing booklet!)
  const c73 = runningChrome(pMock, '<b>Paper 2B Mock Exam Paper</b>', '1HI0/B4 · Exercise Book', P.kt[1].main);
  pages.push(`
  <section class="page ${c73.sideCls} cf-page" data-page="${pMock}" data-kind="exam-stimulus" style="--c:${P.kt[1].main};">
    <header class="vh" style="--c:${P.kt[1].main};">
      <div class="vh-main">
        <div class="vh-kt">Full Paper 2B Mock Exam &middot; 55 Minutes &middot; 32 Marks &middot; Zero Sources &middot; Zero SPaG</div>
        <h1>Mock Exam Paper: Paper 2B (B4)</h1>
        <div class="vh-q">Answer Q1(a), Q1(b), Q2, and EITHER Q3 OR Q4 in your own exercise book &mdash; full models on pp. ${pQ1}–${pQ4}.</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill" style="min-width:78px;"><b style="font-size:11.5px;letter-spacing:0.04em;">PAPER 2B</b><span>32 MARKS</span></div>
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml(P.kt[1].main)}
      <div class="c-inner wng-ex-inner cw-mock-inner">
        <div class="wng-q2-rule">ANSWER Q1(a), Q1(b), Q2, AND <b>EITHER</b> Q3 <b>OR</b> Q4 &middot; 55 MINS &middot; EARLY ELIZABETHAN ENGLAND, 1558–88</div>

        <div class="wng-stem-box" style="--c:${P.kt[1].main};">
          <div class="wng-stem-top"><span class="wng-qpill" style="background:${P.kt[1].main};">Q1(a)</span><span class="wng-qmeta">2 marks &middot; ~3.5 mins &middot; Model on p. ${pQ1}</span></div>
          <p class="wng-stem-txt">Describe one feature of <b>Elizabeth&rsquo;s Religious Settlement (1559)</b>.</p>
          <div class="wm-divider" style="margin:9px 0;"></div>
          <div class="wng-stem-top"><span class="wng-qpill" style="background:${P.kt[1].main};">Q1(b)</span><span class="wng-qmeta">2 marks &middot; ~3.5 mins &middot; Model on p. ${pQ1}</span></div>
          <p class="wng-stem-txt">Describe one feature of <b>Elizabethan theatre (1558–88)</b>.</p>
        </div>

        <div class="wng-stem-box" style="--c:${P.kt[2].main};">
          <div class="wng-stem-top"><span class="wng-qpill" style="background:${P.kt[2].main};">Q2</span><span class="wng-qmeta">12 marks &middot; ~18 mins &middot; Model on p. ${pQ2}</span></div>
          <p class="wng-stem-txt">Explain why <b>Mary, Queen of Scots was executed in 1587</b>.</p>
          <div class="wng-bul-box" style="margin-top:7px;">
            <span>You may use the following in your answer:</span>
            <ul>
              <li>the Babington Plot (1586)</li>
              <li>the threat from foreign powers</li>
            </ul>
            <small>You <b>must</b> also use information of your own. (3 developed PEEL paragraphs past 8/12!)</small>
          </div>
        </div>

        <div class="wng-stem-box" style="--c:${P.kt[3].main};">
          <div class="wng-q2-rule" style="background:${P.kt[3].main};color:#FFFFFF;margin-bottom:9px;">ANSWER <b>EITHER</b> QUESTION 3 <b>OR</b> QUESTION 4 &middot; 16 MARKS &middot; ~25 MINS</div>
          <div class="wng-stem-top"><span class="wng-qpill" style="background:${P.kt[3].main};">Q3</span><span class="wng-qmeta">EITHER &middot; 16 marks &middot; Model on p. ${pQ3}</span></div>
          <p class="wng-stem-txt">&lsquo;The actions of Robert Dudley in the Netherlands were the main cause of deteriorating relations with Spain in the years <span style="white-space:nowrap;">1585&ndash;88.</span>&rsquo; How far do you agree? Explain your answer.</p>
          <div class="wng-bul-box" style="margin:6px 0 9px;">
            <span>You may use the following in your answer:</span>
            <ul>
              <li>Robert Dudley&rsquo;s appointment as Governor-General (1586)</li>
              <li>Drake&rsquo;s raid on Cadiz (1587)</li>
            </ul>
            <small>You <b>must</b> also use information of your own.</small>
          </div>

          <div style="text-align:center;font-weight:800;font-size:10px;letter-spacing:0.14em;color:#92400E;margin:4px 0 8px;">&mdash;&mdash;&mdash;&nbsp; OR &nbsp;&mdash;&mdash;&mdash;</div>

          <div class="wng-stem-top"><span class="wng-qpill" style="background:${P.kt[3].main};">Q4</span><span class="wng-qmeta">OR &middot; 16 marks &middot; Model on p. ${pQ4}</span></div>
          <p class="wng-stem-txt">&lsquo;The desire to expand English trade was the main factor prompting English exploration in the years 1558–88.&rsquo; How far do you agree? Explain your answer.</p>
          <div class="wng-bul-box" style="margin-top:6px;">
            <span>You may use the following in your answer:</span>
            <ul>
              <li>new technology in ships and sailing</li>
              <li>expanding English trade</li>
            </ul>
            <small>You <b>must</b> also use information of your own.</small>
          </div>
        </div>

        <div class="wng-plan-strip">
          <div class="cw-ps-hd">55-MINUTE EXERCISE-BOOK TIMING &amp; PRE-MARK CHECKLIST (TOTAL: 55 MINS)</div>
          <div class="cw-ps-grid" style="grid-template-columns:repeat(5, 1fr);">
            <div><b>1 &middot; Plan (3m)</b><span>Pick Q3 OR Q4; jot 3 aspects + judgement.</span></div>
            <div><b>2 &middot; Q1a+b (7m)</b><span>1 feature + 1 exact detail in each box.</span></div>
            <div><b>3 &middot; Q2 (18m)</b><span>3 PEEL paras; add 3rd aspect past bullets.</span></div>
            <div><b>4 &middot; Q3/Q4 (25m)</b><span>Thesis, 3 aspects &amp; weighed verdict.</span></div>
            <div><b>5 &middot; Check (2m)</b><span>Confirm 1558–88 dates &amp; Supreme Governor.</span></div>
          </div>
        </div>
        ${c73.ftr}
      </div>
    </div>
  </section>`);

  // p. 74 (V): Model 1 of 4 — Q1(a) & Q1(b) [2 + 2 marks]
  const c74 = runningChrome(pQ1, '<b>Colour-Annotated Models (1 of 4)</b>', 'Q1(a) & Q1(b) · 2 + 2 Marks', P.kt[1].main);
  pages.push(`
  <section class="page ${c74.sideCls} cf-page" data-page="${pQ1}" data-kind="exam-model" style="--c:${P.kt[1].main};">
    <header class="vh" style="--c:${P.kt[1].main};">
      <div class="vh-main">
        <div class="vh-kt">Paper 2B Grade 8–9 Worked Models (1 of 4) &middot; Question 1(a) &amp; Question 1(b) [2 + 2 marks]</div>
        <h1>Models: Q1(a) 1559 Settlement &amp; Q1(b) Theatre</h1>
        <div class="vh-q">Two marks each means two crisp sentences: name one clear feature, then anchor it with one exact Tudor detail.</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill"><b>2+2</b><span>~7 MINS</span></div>
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml(P.kt[1].main)}
      <div class="c-inner wng-mod-inner">
        ${EEE_HL_LEGEND([['b', 'Named Historical Feature'], ['y', 'Exact Supporting Detail / Date']])}

        <div class="wm-layout" style="flex:0 0 auto;">
          <div class="wm-prose">
            <div class="wm-sec-tag" style="color:${P.kt[1].main};">Q1(a) &nbsp;&middot;&nbsp; ELIZABETH&rsquo;S RELIGIOUS SETTLEMENT, 1559 &nbsp;&middot;&nbsp; 2 / 2 MARKS</div>
            <p><mark class="hl-b">One feature of Elizabeth&rsquo;s Religious Settlement was the Act of Supremacy passed in May 1559.</mark> <mark class="hl-y">This law ended papal authority in England and made Elizabeth Supreme Governor of the Church of England, requiring clergy and royal officials to swear the Oath of Supremacy or lose their posts.</mark></p>

            <div class="wm-divider"></div>

            <div class="wm-sec-tag" style="color:${P.kt[3].main};">Q1(b) &nbsp;&middot;&nbsp; ELIZABETHAN THEATRE, 1558–88 &nbsp;&middot;&nbsp; 2 / 2 MARKS</div>
            <p><mark class="hl-b">One feature of Elizabethan theatre was the opening of permanent purpose-built playhouses in London from 1576 onwards.</mark> <mark class="hl-y">James Burbage built The Theatre in Shoreditch outside City council control, where ordinary groundlings stood in the open pit for one penny while wealthier spectators paid extra for covered gallery seats.</mark></p>
          </div>

          <aside class="wm-rail">
            <div class="wm-call" style="--cc:${P.kt[1].main};--cw:${P.kt[1].wash};">
              <b>Feature + Detail = 2/2</b>
              <p>Point 1 earns the first mark; the exact dated/named supporting detail earns the second mark cleanly.</p>
            </div>
            <div class="wm-call" style="--cc:#92400E;--cw:#FDF4EC;">
              <b>Zero Over-Writing</b>
              <p>40–50 words per box is ideal. Protect your precious writing minutes for Q2 (12m) and Q3/Q4 (16m).</p>
            </div>
            <div class="wm-call" style="--cc:#1E3A5F;--cw:#EEF2F7;">
              <b>Strict 1558–88 Focus</b>
              <p>Names <i>The Theatre (1576)</i> &mdash; never drifts into post-1588 Bankside playhouses.</p>
            </div>
          </aside>
        </div>

        <div class="cw-contrast-box">
          <div class="cw-cb-hd">COMMON Q1 MISTAKES VS FULL-MARK ANSWERS</div>
          <table class="cw-ex-tbl">
            <thead><tr><th style="width:15%;">Score</th><th style="width:42%;">Weak Answer (1 / 2 or 0 / 2)</th><th>Why Our Model Scores 2 / 2</th></tr></thead>
            <tbody>
              <tr><td><b style="color:#92400E;">1 / 2</b></td><td>&ldquo;Elizabeth passed the Act of Supremacy so she was Head of the Church.&rdquo; <i>(Wrong title &ldquo;Head&rdquo;; thin detail.)</i></td><td>Correctly names <b>Supreme Governor</b>, May 1559, and the <b>Oath of Supremacy</b> penalty.</td></tr>
              <tr><td><b style="color:#92400E;">1 / 2</b></td><td>&ldquo;Theatre became popular because both rich and poor people liked watching plays.&rdquo; <i>(Vague &mdash; zero named playhouse or price.)</i></td><td>Names <b>James Burbage</b>, <b>The Theatre (1576)</b>, <b>Shoreditch</b>, <b>1d pit</b> &amp; covered galleries.</td></tr>
            </tbody>
          </table>
        </div>

        <div class="wng-ex-note wng-ex-note-lt" style="background:${P.kt[1].wash};border-left-color:${P.kt[1].main};color:#14233C;">
          <b style="color:${P.kt[1].main};">Timed Exam Check:</b> Keep both Q1 boxes completely separate (40–50 words each; ~3.5 mins per box).
        </div>

        <div class="cw-split-2" style="gap:14px;">
          <div class="cw-c-blk" style="--c:${P.kt[1].main};--bg:${P.kt[1].wash};padding:9px 13px;">
            <h3>Alternative Full-Mark Q1(a) Features</h3>
            <ul>
              <li><b>Book of Common Prayer (1559):</b> Set one English service whose blended communion wording welcomed both moderate Catholics &amp; Protestants.</li>
              <li><b>1s weekly recusant fine:</b> Skipping Sunday church cost 12d per week, paid directly into parish poor relief without sparking revolt.</li>
              <li><b>57 Royal Injunctions (Summer 1559):</b> Required an English Bible in every church and four loyal sermons yearly, while keeping traditional hymns &amp; robes.</li>
            </ul>
          </div>
          <div class="cw-c-blk" style="--c:${P.kt[3].main};--bg:${P.kt[3].wash};padding:9px 13px;">
            <h3>Alternative Full-Mark Q1(b) Features</h3>
            <ul>
              <li><b>1572 licensing law:</b> Forced acting troupes to gain a nobleman&rsquo;s patronage (such as Leicester&rsquo;s Men), separating legal actors from vagabonds.</li>
              <li><b>Mixed ~2,000 London audiences:</b> Workers stood in the open yard for 1d alongside gentry seated in covered galleries &mdash; mirroring Tudor rank.</li>
              <li><b>Puritan &amp; City opposition:</b> Aldermen and Puritans warned playhouses encouraged crime, laziness &amp; plague, yet Elizabeth&rsquo;s support kept stages open.</li>
            </ul>
          </div>
        </div>

        <div class="cw-navy-callout" style="padding:9px 14px;">
          <div class="cw-nc-k">&#9733; PAPER 2B Q1 CHECKLIST &mdash; 4 EASY MARKS IN 7 MINUTES</div>
          <div class="cw-nc-b">Award yourself <b>1 mark</b> for naming a distinct feature inside the exact topic &amp; date window (1558–88), and <b>1 mark</b> for a concrete supporting detail (law, coin amount, venue, date or person). Stop writing once you hit 2 sharp sentences!</div>
        </div>
        ${c74.ftr}
      </div>
    </div>
  </section>`);

  // p. 75 (R): Model 2 of 4 — Q2 [12m] (282 words, 3 PEEL paras, 0 parens, 0 AI sheen)
  const c75 = runningChrome(pQ2, '<b>Colour-Annotated Model (2 of 4)</b>', 'Q2 Explain Why · 12 Marks', P.kt[2].main);
  pages.push(`
  <section class="page ${c75.sideCls} cf-page" data-page="${pQ2}" data-kind="exam-model" style="--c:${P.kt[2].main};">
    <header class="vh" style="--c:${P.kt[2].main};">
      <div class="vh-main">
        <div class="vh-kt">Paper 2B Grade 8–9 Worked Model (2 of 4) &middot; Question 2 Explain Why [12 marks]</div>
        <h1>Model Answer: Q2 Mary, Queen of Scots Executed (1587)</h1>
        <div class="vh-q">&ldquo;Explain why Mary, Queen of Scots was executed in 1587.&rdquo;</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill"><b>12/12</b><span>~18 MINS</span></div>
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml(P.kt[2].main)}
      <div class="c-inner wng-mod-inner">
        ${EEE_HL_LEGEND([['b', 'PEEL Factor Claim'], ['y', 'Dated Own Knowledge'], ['p', '3rd Aspect (Own Knowledge)'], ['g', 'Bookend Link to Stem']])}

        <div class="wm-layout">
          <div class="wm-prose wm-prose-12 eee-prose-12">
            <p><mark class="hl-b">Mary, Queen of Scots was executed in 1587 primarily because the Babington Plot of 1586 provided direct written proof that she supported the murder of Elizabeth.</mark> <mark class="hl-y">Earlier conspiracies had aroused intense suspicion, yet Mary always claimed she was unaware of assassination details. During 1586, however, double agent Gilbert Gifford carried smuggled letters inside beer barrels straight to Sir Francis Walsingham, where code-breaker Thomas Phelippes deciphered Anthony Babington&rsquo;s plan for six assassins to kill Elizabeth while sixty thousand foreign troops crowned Mary.</mark> When Mary wrote back on 17 July 1586 approving the plot, Walsingham possessed unmistakable evidence of high treason. <mark class="hl-g">This final legal proof convinced thirty-six judges to convict her and persuaded Parliament that Elizabeth could never be safe while Mary remained alive, making her execution in February 1587 unavoidable.</mark></p>

            <p><mark class="hl-b">A second key reason was the escalating threat from Catholic foreign powers across the 1570s and 1580s.</mark> <mark class="hl-y">Following Pope Pius V&rsquo;s Papal Bull of 1570 freeing Catholics from loyalty to Elizabeth, Spain and the French Guise family repeatedly backed schemes to place Mary on the English throne. After the Duke of Parma conquered Antwerp in 1585 and England signed the Treaty of Nonsuch, open war with Spain approached rapidly.</mark> <mark class="hl-g">Councillors feared Philip II would invade specifically to rescue Mary and restore Catholicism, leaving Elizabeth&rsquo;s execution of Mary in 1587 as a desperate step to remove the main foreign prize.</mark></p>

            <p><mark class="hl-p">Finally, years of earlier home plots and tougher treason laws closed off every safe alternative to execution.</mark> <mark class="hl-y">The Revolt of the Northern Earls in 1569, the Ridolfi Plot in 1571, and the Throckmorton Plot in 1583 persuaded William Cecil to draft the Bond of Association in 1584, confirmed by the Act for the Preservation of the Queen&rsquo;s Safety in 1585.</mark> <mark class="hl-g">Because the 1585 Act decreed death for any claimant proved involved in treason, Mary&rsquo;s guilt gave Parliament and councillors the legal authority to press Elizabeth to sign her death warrant in February 1587.</mark></p>
          </div>

          <aside class="wm-rail">
            <div class="wm-call" style="--cc:${P.kt[2].main};--cw:${P.kt[2].wash};">
              <b>3 Clear PEEL Paragraphs</b>
              <p>Para 1: Babington proof. Para 2: Foreign Catholic threat. Para 3: Prior plots &amp; 1584/85 law.</p>
            </div>
            <div class="wm-call" style="--cc:#6B21A8;--cw:#FAF5FF;">
              <b>Beats 2-Bullet Cap</b>
              <p>Adding 1569/1571/1583 + Bond of Association lifts the answer smoothly past 8/12 into <b>11–12/12</b>.</p>
            </div>
            <div class="wm-call" style="--cc:#166534;--cw:#F0FDF4;">
              <b>Bookend Links</b>
              <p>Every paragraph closes directly on <i>&ldquo;execution in 1587&rdquo;</i> &mdash; zero narrative drift.</p>
            </div>
            <div class="wm-call" style="--cc:#1B4D3E;--cw:#EEF6F3;">
              <b>Exact Names &amp; Dates</b>
              <p><i>17 July 1586</i>, <i>Gilbert Gifford</i>, <i>Thomas Phelippes</i>, <i>1585 Act</i> &amp; <i>Antwerp 1585</i>.</p>
            </div>
            <div class="wm-call" style="--cc:${P.navy};--cw:#F8FAFC;">
              <b>Level 3 vs Level 4</b>
              <p>Stopping at <i>Babington + Foreign Threat</i> caps Q2 at <b>8/12</b>; Para 3 unlocks <b>11–12/12</b>.</p>
            </div>
            <div class="wm-call" style="--cc:#B45309;--cw:#FFFBEB;">
              <b>Common Q2 Pitfall</b>
              <p>Do not retell Mary&rsquo;s whole life in Scotland &mdash; tie every fact directly to <i>why she was executed in 1587</i>.</p>
            </div>
          </aside>
        </div>

        <div class="cw-chain-strip" style="--c:${P.kt[2].main};--w:${P.kt[2].wash};">
          <div><b>PARA 1 · BABINGTON (1586)</b><span>Beer-barrel cipher proof gave undeniable treason conviction</span></div>
          <div class="cw-cs-arr">&rarr;</div>
          <div><b>PARA 2 · FOREIGN THREAT</b><span>1570 Bull + Spain &amp; Parma made Mary an invasion magnet</span></div>
          <div class="cw-cs-arr">&rarr;</div>
          <div><b>PARA 3 · 1584–85 LAW</b><span>Earlier plots built the legal trap sealing Fotheringhay 1587</span></div>
        </div>

        <div class="wng-ex-note wng-ex-note-lt" style="background:${P.kt[2].wash};border-left-color:${P.kt[2].main};color:#14233C;">
          <b style="color:${P.kt[2].main};">Word-Count &amp; Style Check:</b> ~315 words, zero parentheses, zero informal slang. Dates sit naturally inside running sentences (<i>&ldquo;in 1586&rdquo;</i>, never <i>&ldquo;(1586)&rdquo;</i>).
        </div>
        ${c75.ftr}
      </div>
    </div>
  </section>`);

  // p. 76 (V): Model 3 of 4 — Q3 [16m] (368 words, 0 parens, 0 AI sheen)
  const c76 = runningChrome(pQ3, '<b>Colour-Annotated Model (3 of 4)</b>', 'Q3 Essay · 16 Marks', P.kt[3].main);
  pages.push(`
  <section class="page ${c76.sideCls} cf-page" data-page="${pQ3}" data-kind="exam-model" style="--c:${P.kt[3].main};">
    <header class="vh" style="--c:${P.kt[3].main};">
      <div class="vh-main">
        <div class="vh-kt">Paper 2B Grade 8–9 Worked Model (3 of 4) &middot; Question 3 (EITHER) [16 marks]</div>
        <h1>Model Answer: Q3 Dudley &amp; War with Spain (1585–88)</h1>
        <div class="vh-q">&lsquo;The actions of Robert Dudley in the Netherlands were the main cause of deteriorating relations with Spain in the years <span style="white-space:nowrap;">1585&ndash;88.</span>&rsquo; How far do you agree?</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill"><b>16/16</b><span>~25 MINS</span></div>
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml(P.kt[3].main)}
      <div class="c-inner wng-mod-inner">
        ${EEE_HL_LEGEND([['b', 'Thesis / Aspect Claim'], ['y', 'Specific Tudor Evidence'], ['p', '3rd Aspect (Own Knowledge)'], ['g', 'Weighed Judgement / Link']])}

        <div class="wm-layout">
          <div class="wm-prose wm-prose-12 eee-prose-16">
            <p><mark class="hl-b">Robert Dudley&rsquo;s actions in the Netherlands clearly worsened English relations with Spain in 1586, yet I disagree that they were the main cause of deterioration across 1585–88.</mark> <mark class="hl-g">Elizabeth&rsquo;s earlier decision to sign the Treaty of Nonsuch in August 1585 had already crossed Philip II&rsquo;s red line into open war, making Dudley&rsquo;s appointment and Drake&rsquo;s Cadiz raid escalations of an existing rupture.</mark></p>

            <p><mark class="hl-b">Admittedly, Dudley&rsquo;s conduct as commander worsened tension significantly during 1586.</mark> <mark class="hl-y">Arriving with 7,400 soldiers, Dudley accepted the title of Governor-General of the Netherlands in January 1586 without Elizabeth&rsquo;s consent. This outraged both monarchs: Elizabeth feared it shattered any chance of a negotiated settlement, while Philip saw an English noble claiming sovereign authority inside Spanish territory. Although underfunded English troops clashed with Dutch leaders, they still held the deep port of Ostend, blocking Parma&rsquo;s coastal route.</mark> <mark class="hl-g">Dudley therefore deepened distrust personally, yet he acted only because English troops were already committed to fighting Spain.</mark></p>

            <p><mark class="hl-b">Drake&rsquo;s raid on Cadiz in April 1587 also drove hostility dramatically higher.</mark> <mark class="hl-y">Sailing straight into Spain&rsquo;s heavily fortified home harbour, Drake burned roughly thirty warships, destroyed huge stocks of seasoned oak barrel wood, and captured Spanish coastal supply ships as well as a rich Portuguese treasure carrack off the Azores. Singeing the King of Spain&rsquo;s beard delayed the Armada by twelve months and humiliated Philip personally before Catholic Europe.</mark> <mark class="hl-g">Yet Cadiz was an aggressive counter-strike designed to disrupt an invasion fleet Philip had already begun assembling in 1586, rather than the original spark of breakdown.</mark></p>

            <p><mark class="hl-p">Ultimately, the decisive cause was Elizabeth&rsquo;s direct intervention through the Treaty of Nonsuch in August 1585, reinforced by the execution of Mary, Queen of Scots in February 1587.</mark> <mark class="hl-y">By promising open military aid to Dutch Protestant rebels after Antwerp fell to Parma, Nonsuch ended years of indirect loans and confirmed open war following Philip&rsquo;s May 1585 seizure of English merchant ships in Spanish ports, prompting full Armada preparations. Once Mary left her English claim to Philip in 1587, diplomacy ended completely.</mark> <mark class="hl-g">Overall, Dudley poured fuel onto an existing fire, but Nonsuch in 1585 remained the primary turning point towards full war in 1588.</mark></p>
          </div>

          <aside class="wm-rail">
            <div class="wm-call" style="--cc:${P.kt[3].main};--cw:${P.kt[3].wash};">
              <b>Clear Balanced Thesis</b>
              <p>Takes a firm line in sentence one: <i>disagree</i> &mdash; Nonsuch came first and triggered open rupture.</p>
            </div>
            <div class="wm-call" style="--cc:#92400E;--cw:#FDF4EC;">
              <b>Dudley + Cadiz Weighed</b>
              <p>Gives fair credit to Dudley&rsquo;s 1586 title &amp; Cadiz 1587 before explaining why both followed Philip&rsquo;s war decision.</p>
            </div>
            <div class="wm-call" style="--cc:#6B21A8;--cw:#FAF5FF;">
              <b>3rd Aspect Unlocked</b>
              <p>Nonsuch (Aug 1585), May 1585 ship seizures &amp; Mary&rsquo;s 1587 claim push analysis comfortably into Level 4.</p>
            </div>
            <div class="wm-call" style="--cc:#166534;--cw:#F0FDF4;">
              <b>Decisive Verdict</b>
              <p>Judges cause vs escalation (<i>&ldquo;fuel onto an existing fire&rdquo;</i>) instead of lazy &ldquo;all equal&rdquo; summary.</p>
            </div>
            <div class="wm-call" style="--cc:${P.navy};--cw:#F8FAFC;">
              <b>Chronology Locked</b>
              <p>May 1585 ship seizures came before Aug 1585 Nonsuch, Apr 1587 Cadiz &amp; Aug 1588 Armada.</p>
            </div>
          </aside>
        </div>

        <div class="cw-chain-strip" style="--c:${P.kt[3].main};--w:${P.kt[3].wash};">
          <div><b>PARA 1 · THESIS</b><span>Nonsuch (Aug 1585) crossed Philip&rsquo;s red line first</span></div>
          <div class="cw-cs-arr">&rarr;</div>
          <div><b>PARAS 2–3 · ESCALATION</b><span>Dudley (1586) &amp; Cadiz (Apr 1587) deepened existing war</span></div>
          <div class="cw-cs-arr">&rarr;</div>
          <div><b>PARA 4 · VERDICT</b><span>May 1585 seizures, Nonsuch &amp; Mary (1587) ended diplomacy</span></div>
        </div>

        <div class="wng-ex-note wng-ex-note-lt" style="background:${P.kt[3].wash};border-left-color:${P.kt[3].main};color:#14233C;">
          <b style="color:${P.kt[3].main};">Word-Count &amp; Style Check:</b> ~360 words, zero parentheses, formal, concise exam tone. Note how every paragraph tests <i>&ldquo;main cause of deteriorating relations&rdquo;</i> directly.
        </div>
        ${c76.ftr}
      </div>
    </div>
  </section>`);

  // p. 77 (R): Model 4 of 4 — Q4 [16m] (356 words, 0 parens, 0 AI sheen)
  const c77 = runningChrome(pQ4, '<b>Colour-Annotated Model (4 of 4)</b>', 'Q4 Essay · 16 Marks', P.kt[3].main);
  pages.push(`
  <section class="page ${c77.sideCls} cf-page" data-page="${pQ4}" data-kind="exam-model" style="--c:${P.kt[3].main};">
    <header class="vh" style="--c:${P.kt[3].main};">
      <div class="vh-main">
        <div class="vh-kt">Paper 2B Grade 8–9 Worked Model (4 of 4) &middot; Question 4 (OR) [16 marks]</div>
        <h1>Model Answer: Q4 Trade &amp; Exploration (1558–88)</h1>
        <div class="vh-q">&lsquo;The desire to expand English trade was the main factor prompting English exploration in the years 1558–88.&rsquo; How far do you agree?</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill"><b>16/16</b><span>~25 MINS</span></div>
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml(P.kt[3].main)}
      <div class="c-inner wng-mod-inner">
        ${EEE_HL_LEGEND([['b', 'Thesis / Aspect Claim'], ['y', 'Specific Tudor Evidence'], ['p', '3rd Aspect (Own Knowledge)'], ['g', 'Weighed Judgement / Link']])}

        <div class="wm-layout">
          <div class="wm-prose wm-prose-12 eee-prose-16">
            <p><mark class="hl-b">I largely agree that the desire to expand English trade was the main factor prompting exploration between 1558 and 1588, because blocked European wool markets gave merchants and investors an urgent motive to fund risky ocean voyages.</mark> <mark class="hl-g">New ships and navigation tools made long crossings achievable, while rivalry with Spain and the dream of wealth accelerated them, yet without commercial necessity those voyages would rarely have been financed.</mark></p>

            <p><mark class="hl-b">Expanding trade drove English exploration directly whenever conflict with Spain shut Antwerp.</mark> <mark class="hl-y">Woollen cloth accounted for over eighty per cent of English exports, so the Duke of Alba&rsquo;s 1568 trade embargo threw weavers and merchants into crisis. Investors responded by forming joint-stock companies to share financial risk and search for new markets in Asia and the Americas. Even John Hawkins&rsquo;s brutal transatlantic slave voyages in the 1560s aimed at exchanging enslaved Africans for Spanish silver, sugar, and hides.</mark> <mark class="hl-g">Commercial survival therefore forced England to look far beyond European coasts.</mark></p>

            <p><mark class="hl-b">However, new technology in ships and sailing was essential in turning economic desire into practical reality.</mark> <mark class="hl-y">Pilots used brass astrolabes, marine quadrants, the log-and-line speed rope, and the 1561 translation of The Art of Navigation, alongside Gerardus Mercator&rsquo;s 1569 flat chart. Meanwhile, John Hawkins developed sleek race-built galleons fitted with triangular lateen sails and larger cargo holds.</mark> <mark class="hl-g">Yet technology was an enabler rather than the original motive: merchants invested in better hulls and instruments precisely because profitable ocean trade demanded them.</mark></p>

            <p><mark class="hl-p">Finally, privateering profits, imperial rivalry with Spain, and prestige pushed Elizabeth to back voyages personally.</mark> <mark class="hl-y">Francis Drake returned from his 1577–80 circumnavigation with £400,000 of plunder, delivering a 4,700 per cent return to backers, while Walter Raleigh&rsquo;s 1584 Virginia patent promised raiding bases against Spanish treasure fleets.</mark> <mark class="hl-g">Even these political motives relied heavily on profit and plunder. Overall, trade ranks highest because blocked cloth sales created the lasting economic need that pulled technology, privateers, and royal backing out across the Atlantic and Pacific oceans.</mark></p>
          </div>

          <aside class="wm-rail">
            <div class="wm-call" style="--cc:${P.kt[3].main};--cw:${P.kt[3].wash};">
              <b>Motives vs Enablers</b>
              <p>Distinguishes sharply between <i>why</i> voyages happened (trade) and <i>how</i> they succeeded (technology).</p>
            </div>
            <div class="wm-call" style="--cc:#1B4D3E;--cw:#EEF6F3;">
              <b>Balanced Slave-Trade Honesty</b>
              <p>Includes Hawkins&rsquo;s brutal 1560s transatlantic voyages accurately alongside Antwerp woollen embargoes.</p>
            </div>
            <div class="wm-call" style="--cc:#6B21A8;--cw:#FAF5FF;">
              <b>3rd Aspect Unlocked</b>
              <p>Adds Spanish rivalry, Drake&rsquo;s 4,700% return &amp; Raleigh&rsquo;s 1584 Virginia patent beyond the two bullets.</p>
            </div>
            <div class="wm-call" style="--cc:#166534;--cw:#F0FDF4;">
              <b>Clear Weighed Verdict</b>
              <p>Ties all three aspects together cleanly in the final sentence to seal Level 4 (15–16/16).</p>
            </div>
          </aside>
        </div>

        <div class="cw-chain-strip" style="--c:${P.kt[3].main};--w:${P.kt[3].wash};">
          <div><b>PARA 1–2 · TRADE MOTIVE</b><span>Antwerp embargoes forced investors into joint-stock voyages</span></div>
          <div class="cw-cs-arr">&rarr;</div>
          <div><b>PARA 3 · TECH ENABLER</b><span>Astrolabes, Mercator (1569) &amp; galleons made oceans crossable</span></div>
          <div class="cw-cs-arr">&rarr;</div>
          <div><b>PARA 4 · RIVALRY &amp; VERDICT</b><span>Drake (4,700%) &amp; Raleigh accelerated trade-led demand</span></div>
        </div>

        <div class="wng-ex-note wng-ex-note-lt" style="background:${P.kt[3].wash};border-left-color:${P.kt[3].main};color:#14233C;">
          <b style="color:${P.kt[3].main};">Word-Count &amp; Style Check:</b> ~325 words, clear exam-hall English, no brackets, and weighed judgement throughout. In your real exam, remember to write <b>Q3 OR Q4 only</b>!
        </div>
        ${c77.ftr}
      </div>
    </div>
  </section>`);

  // p. 78 (V): Grade 5 -> Grade 9 Upgrade Clinic
  const c78 = runningChrome(pClin, '<b>Examiner Upgrade Clinic</b>', 'Paper 2B · Grade 5 → Grade 9', P.navy);
  pages.push(`
  <section class="page ${c78.sideCls} cf-page" data-page="${pClin}" data-kind="exam-model" style="--c:${P.navy};">
    <header class="vh" style="--c:${P.navy};">
      <div class="vh-main">
        <div class="vh-kt">Paper 2B Exam Masterclass &middot; Side-by-Side Examiner Upgrade Clinic</div>
        <h1>Grade 5 &rarr; Grade 9 Upgrade Clinic (Paper 2B)</h1>
        <div class="vh-q">Compare average Level 2 wording against crisp Grade 8–9 paragraphs across Q1, Q2, and Q3/Q4.</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill"><b>G5&rarr;G9</b><span>CLINIC</span></div>
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml(P.navy)}
      <div class="c-inner wng-mod-inner" style="gap:11px;">
        ${EEE_HL_LEGEND([['b', 'Direct Stem Link'], ['y', 'Exact Date / Name / Figure'], ['g', 'Analytical Explanation']])}

        <div class="cw-clinic-grid">
          <div class="cw-clinic-row" style="--c:${P.kt[1].main};--w:${P.kt[1].wash};">
            <div class="cw-cr-hd"><b>Q1 &middot; DESCRIBE ONE FEATURE [2 MARKS]</b><span>Religious Settlement (1559)</span></div>
            <div class="cw-cr-cols">
              <div class="cw-cr-bad">
                <span class="cw-badge-bad">GRADE 4–5 &middot; 1 / 2 MARKS (VAGUE)</span>
                <p>&ldquo;Elizabeth made Catholics pay a fine if they did not attend her new church on Sundays.&rdquo;</p>
                <small><b>Why it stalls:</b> Names the idea of fines without the exact law, coin amount, or purpose.</small>
              </div>
              <div class="cw-cr-good">
                <span class="cw-badge-good">GRADE 8–9 &middot; 2 / 2 MARKS (PRECISE)</span>
                <p><mark class="hl-b">&ldquo;One feature of the 1559 Religious Settlement was recusancy fines</mark> under <mark class="hl-y">the Act of Uniformity.</mark> People who skipped Sunday service paid <mark class="hl-y">one shilling (12d) weekly to help the parish poor</mark> &mdash; <mark class="hl-g">encouraging conformity without sparking revolt.&rdquo;</mark></p>
                <small class="cw-good-why"><b>Why it scores 2 / 2:</b> Names the exact law, pre-decimal coin amount (12d) &amp; purpose inside two crisp sentences.</small>
              </div>
            </div>
          </div>

          <div class="cw-clinic-row" style="--c:${P.kt[2].main};--w:${P.kt[2].wash};">
            <div class="cw-cr-hd"><b>Q2 &middot; EXPLAIN WHY [12 MARKS]</b><span>Mary, Queen of Scots executed (1587)</span></div>
            <div class="cw-cr-cols">
              <div class="cw-cr-bad">
                <span class="cw-badge-bad">GRADE 5 &middot; 6 / 12 MARKS (STORYTELLING)</span>
                <p>&ldquo;Anthony Babington sent secret letters to Mary in beer barrels. Francis Walsingham read all the letters and told the Queen, so Mary was executed at Fotheringhay Castle.&rdquo;</p>
                <small><b>Why it stalls:</b> Tells the spy story with zero link to legal proof, prior plots, or 1585 Act.</small>
              </div>
              <div class="cw-cr-good">
                <span class="cw-badge-good">GRADE 8–9 &middot; LEVEL 4 PARAGRAPH</span>
                <p>&ldquo;When <mark class="hl-y">Thomas Phelippes cracked Mary&rsquo;s 17 July 1586 reply</mark> approving Elizabeth&rsquo;s murder, <mark class="hl-g">Walsingham gained direct legal proof under the</mark> <mark class="hl-y">1585 Act for the Queen&rsquo;s Safety.</mark> <mark class="hl-b">This left thirty-six judges able to convict Mary, making execution in 1587 unavoidable.&rdquo;</mark></p>
                <small class="cw-good-why"><b>Why it scores Level 4:</b> Links exact date &amp; statute straight back to the stem (<i>&ldquo;execution in 1587&rdquo;</i>) with zero narrative drift.</small>
              </div>
            </div>
          </div>

          <div class="cw-clinic-row" style="--c:${P.kt[3].main};--w:${P.kt[3].wash};">
            <div class="cw-cr-hd"><b>Q3/Q4 &middot; HOW FAR DO YOU AGREE? [16 MARKS]</b><span>Exploration factors (1558–88)</span></div>
            <div class="cw-cr-cols">
              <div class="cw-cr-bad">
                <span class="cw-badge-bad">GRADE 5 &middot; 8 / 16 MARKS (FENCE-SITTING)</span>
                <p>&ldquo;Trade was important, and new ships like galleons were also important. Both factors mattered equally for Elizabethan exploration.&rdquo;</p>
                <small><b>Why it stalls:</b> Lists facts and refuses to weigh motive against enabling technology.</small>
              </div>
              <div class="cw-cr-good">
                <span class="cw-badge-good">GRADE 8–9 &middot; WEIGHED VERDICT</span>
                <p>&ldquo;While <mark class="hl-y">Hawkins&rsquo;s race-built galleons and Mercator&rsquo;s 1569 map</mark> <mark class="hl-g">enabled ocean crossings,</mark> <mark class="hl-b">expanding trade ranks highest because</mark> <mark class="hl-y">Alba&rsquo;s 1568 Antwerp embargo</mark> <mark class="hl-g">created the urgent economic demand that funded ships and sailors alike.</mark>&rdquo;</p>
                <small class="cw-good-why"><b>Why it scores Level 4:</b> Uses a clear criterion (<i>motive vs enabler</i>) to weigh both factors instead of fence-sitting.</small>
              </div>
            </div>
          </div>
        </div>

        <div class="cw-l3-check">
          <div class="cw-l3-hd">PAPER 2B LEVEL 4 SELF-CHECK &mdash; TICK BEFORE MARKING</div>
          <div class="cw-l3-grid">
            <span>&#9744; <b>Q1a/b:</b> Two distinct features + 1 exact detail each</span>
            <span>&#9744; <b>Q2:</b> 3 PEEL paragraphs (3rd aspect past bullets)</span>
            <span>&#9744; <b>Q3/Q4:</b> Answered ONE essay only &mdash; clear thesis</span>
            <span>&#9744; <b>Verdict:</b> Criteria weighed (motive vs enabler / cause vs trigger)</span>
            <span>&#9744; <b>Accuracy:</b> Kitchin exception · Supreme Governor · 1587 Cadiz</span>
            <span>&#9744; <b>Scope:</b> Strictly 1558–1588 (0 post-1588 drift)</span>
          </div>
        </div>
        ${c78.ftr}
      </div>
    </div>
  </section>`);

  // p. 79 (R): 6 Fresh Bonus Exercise-Book Exam Stems (zero overlap with p. 73 or J24–26!)
  const bonusGroups = [
    ['Q1 · Describe One Feature (2m each · ~3.5 mins)', P.kt[1].main, [
      ['Q1(a) · KT 2.3', 'Describe one feature of Drake’s raid on Cadiz (1587).', '2 marks'],
      ['Q1(b) · KT 3.1', 'Describe one feature of Elizabethan sport and pastimes (1558–88).', '2 marks'],
    ]],
    ['Q2 · Explain Why (12m each · ~18 mins · 3 PEEL paragraphs)', P.kt[2].main, [
      ['Q2 · KT 2.1', 'Explain why the Ridolfi, Throckmorton and Babington plots failed to remove Elizabeth I.', '12 marks · Bullets: Walsingham’s spies; lack of foreign backing'],
      ['Q2 · KT 3.3', 'Explain why Drake’s circumnavigation of the globe (1577–80) was significant for England.', '12 marks · Bullets: Spanish silver plunder; England’s global prestige'],
    ]],
    ['Q3/Q4 · How Far Do You Agree? (16m each · ~25 mins · 3 Aspects + Verdict)', P.kt[3].main, [
      ['Q3/4 · KT 1.3', '‘The Puritan challenge posed a greater threat to Elizabeth’s Religious Settlement in the years 1559–69 than Catholic opposition at home.’ How far do you agree? Explain your answer.', '16 marks · Bullets: the Vestments dispute (1566); northern Catholic nobility'],
      ['Q3/4 · KT 3.4', '‘Rivalry with Spain was the main cause of Raleigh’s attempted colonisation of Virginia in the years 1584–88.’ How far do you agree? Explain your answer.', '16 marks · Bullets: raiding bases against Spanish treasure fleets; new trade opportunities'],
    ]],
  ];
  const c79 = runningChrome(pBon, '<b>6 Fresh Bonus Practice Stems</b>', 'Paper 2B · Exercise Book', P.kt[1].main);
  pages.push(`
  <section class="page ${c79.sideCls} cf-page" data-page="${pBon}" data-kind="exam-practice-bank" style="--c:${P.kt[1].main};">
    <header class="vh" style="--c:${P.kt[1].main};">
      <div class="vh-main">
        <div class="vh-kt">Paper 2B Extra Practice Bank &middot; Zero Overlap With Mock Paper (p. 77) &middot; Exercise Book</div>
        <h1>6 Fresh Bonus Exam Stems (1558–1588)</h1>
        <div class="vh-q">Tackle one timed stem a week after completing your Part 2 Recall spreads (pp. 40–63) for exam-ready fluency.</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill"><b>6 Qs</b><span>BONUS</span></div>
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml(P.kt[1].main)}
      <div class="c-inner wng-ex-inner" style="gap:15px;">
        ${bonusGroups.map(([grpTitle, col, rows], gi) => `
          <div class="wng-stem-box" style="--c:${col};padding:14px 16px;">
            <div class="wng-q2-rule" style="background:${col};color:#FFFFFF;margin-bottom:11px;">${esc(grpTitle)}</div>
            ${rows.map(([tag, stem, meta], idx) => `
              ${idx > 0 ? '<div class="wm-divider" style="margin:11px 0;"></div>' : ''}
              <div class="wng-stem-top"><span class="wng-qpill" style="background:${col};">${esc(tag)}</span><span class="wng-qmeta">${esc(meta)}</span></div>
              <p class="wng-stem-txt" style="font-size:12.4px;line-height:1.46;margin-top:5px;">${esc(stem)}</p>
            `).join('')}
            <div style="margin-top:10px;padding-top:7px;border-top:0.8px dashed #CBD5E1;font-size:8.9px;line-height:1.36;color:#475569;"><b style="color:${col};">Plan Tip:</b> ${gi === 0 ? 'Write 2 crisp sentences per box (~40–50 words) naming one distinct feature plus one exact Tudor law, venue, date or pastime.' : gi === 1 ? 'Beat the 2-bullet cap with a 3rd aspect: e.g. <i>1584/85 Bond &amp; Queen’s Safety Act</i> (Q2 #1) or <i>navigation charts &amp; Anglo-Spanish tension</i> (Q2 #2).' : 'Circle one clear line of argument before writing, then add a 3rd aspect: e.g. <i>Crucifix controversy or foreign Catholic powers, 1563–68</i> (KT 1.3) or <i>English prestige, poverty relief &amp; trade rivals</i> (KT 3.4).'}</div>
          </div>`).join('')}

        <div class="cw-navy-callout" style="padding:12px 15px;">
          <div class="cw-nc-k">&#9733; HOW TO SELF-MARK ANY BONUS STEM IN 3 MINUTES</div>
          <div class="cw-nc-b">Scan the QR on <b>p.&nbsp;89</b> for free online self-check feedback at <b>historystep.co.uk</b>, or tick three essentials in green pen: <b>(1)</b> exact Tudor dates/figures, <b>(2)</b> a 3rd aspect past the two bullets, and <b>(3)</b> a decisive weighed judgement tied to the stem words.</div>
        </div>

        <div class="wng-ex-note" style="padding:11px 14px;font-size:9.6px;">
          <b>Next Section &rarr; 4-Page Fillable Visual Knowledge Organiser Timeline (pp.&nbsp;${L.orgStart}–${L.orgEnd}):</b> Rebuild all 12 Elizabethan topics from memory using the tick-off Word Banks and finish with the <b>55-Minute Paper 2B Exam Clock</b> on <b>p.&nbsp;${L.orgEnd}</b>.
        </div>
        ${c79.ftr}
      </div>
    </div>
  </section>`);

  return pages;
}

export const EEE_COLOUR_CONFIG = {
  unitId: 'eee',
  slug: 'early-elizabethan-england',
  editionId: 'HS-CRB-EEE-COLOUR-90P-V2',
  versionLabel: 'v2',
  designTheme: 'C',
  interiorBleed: true,
  fileBase: 'HistoryStep-Early-Elizabethan-England-Colour-Active-Recall-KDP',
  uploadSheetFile: 'KDP_UPLOAD_SHEET_EEE_COLOUR_90P_V2.md',
  pageCount: 90,
  examPageCount: 8,
  paperType: 'p2b',
  expectedQuizQs: 80,
  quizPageCount: 8,
  answerKeyPageCount: 2,
  uploadPrices: [
    [9.99, ' *(Recommended Launch — £2.71 net)*'],
    [10.99, ' *(Post-25 Reviews Peak — £3.31 net)*'],
    [11.99, ''],
  ],

  // Combined Title + ": " + Subtitle = 141 chars (strictly <= 148 char desktop-safe target!)
  title: 'For Edexcel GCSE History: Early Elizabethan England 1558–88 Guide & Workbook',
  coverTitle: 'Early Elizabethan England',
  coverYears: '1558–1588',
  subtitle: 'Paper 2 (1HI0/B4): Colour Notes, Recall, Mock Exam & Grade 9 Models',
  seriesName: 'HistoryStep GCSE Visual Revision & Active Recall Series',
  boardPill: 'For Edexcel GCSE · Paper 2B (1HI0/B4)',
  boardEyebrow: 'Independent GCSE History Visual Revision & Active Recall Book · For Edexcel 1HI0/B4 (2026+)',
  coverStrap: 'VISUAL REVISION, ACTIVE RECALL & PAPER 2B MODELS',
  coverImage: 'images/eee/iconic/elizabeth_i_armada_portrait_woburn_hires.jpg',
  coverImgMaxHIn: 5.15,
  frontCoverCaption: 'The Armada Portrait of Queen Elizabeth I (c. 1588) — Woburn Abbey',
  coverBoardBar: 'For Edexcel GCSE (9–1) History',
  coverExamPill: 'Paper 2 · 1HI0/B4',
  coverTypeBadge: 'All-in-One Colour Guide · Recall · Models',
  stepAccents: ['#34D399', '#FBBF24', '#60A5FA'],
  coverSteps: [
    ['1. Revise', 'Colour Notes & 4 Giant Maps'],
    ['2. Recall', '12 Write-In Recall Spreads'],
    ['3. Master', '80 Qs + 4 Colour Models'],
  ],
  coverFootBold: 'Revise · Recall · Master Paper 2B',
  coverFootSub: '90 Full-Colour Pages · Active Recall & Grade 8–9 Models · Paper 2 (1HI0/B4)',
  coverEras: [
    ['1558–1569', 'Settlement & Mary Stuart'],
    ['1569–1588', 'Plots, Spain & Armada'],
    ['1558–1588', 'Society, Poor & Voyages'],
  ],

  palette: {
    navy: '#14233C',
    gold: '#92400E',
    goldBright: '#D9A441',
    ivory: '#FAF7F0',
    coverAccent: '#1B4D3E',
    coverFootSubColor: '#D1FAE5',
    kt: {
      1: {
        num: 1,
        short: 'KT 1',
        dates: '1558–69',
        main: '#1B4D3E',
        wash: '#EEF6F3',
        w2: '#D7EBE3',
        border: '#A7D0C0',
        title: 'Key Topic 1 · Queen, Government & Religion, 1558–69',
        shortTitle: 'Queen & Religion (1558–69)',
        turningPoint: 'Accession debt & legitimacy (1558), Religious Settlement (May 1559), Puritan & Catholic challenges, Alva & Genoese loan (1567–68), Mary Stuart arrival & York Inquiry (1568–69).',
        continuity: 'Elizabeth balanced Protestant law with cautious enforcement, keeping unpaid JPs, nobles, and village parishes loyal without a standing army.',
        takeaway: 'Careful compromise held England calm through the 1560s until Mary, Queen of Scots and Spanish armies turned religion into a security threat.',
      },
      2: {
        num: 2,
        short: 'KT 2',
        dates: '1569–88',
        main: '#92400E',
        wash: '#FDF4EC',
        w2: '#F6DFCA',
        border: '#E8BC96',
        title: 'Key Topic 2 · Challenges at Home & Abroad, 1569–88',
        shortTitle: 'Plots, Spain & Armada (1569–88)',
        turningPoint: 'Northern Earls (1569), Papal Bull (1570), Ridolfi (71), Throckmorton (83), Babington (86), Nonsuch (85), Mary executed (Feb 87), Cadiz (Apr 87) & Armada defeat (Aug 1588).',
        continuity: 'Philip II hesitated to attack directly until English aid in Flanders, Drake’s plunder, and Mary’s execution left him little alternative.',
        takeaway: 'Walsingham’s spies broke Catholic plots at home, while fireships, fast guns, and Atlantic gales shattered Spain’s 1588 invasion fleet.',
      },
      3: {
        num: 3,
        short: 'KT 3',
        dates: '1558–88',
        main: '#1E3A5F',
        wash: '#EEF2F7',
        w2: '#D8E2EE',
        border: '#A8BBD3',
        title: 'Key Topic 3 · Elizabethan Society & Exploration, 1558–88',
        shortTitle: 'Society & Voyages (1558–88)',
        turningPoint: '70+ grammar schools, permanent playhouses (1576–87), rising poverty & 1563/1572/1576 Poor Laws, Hawkins/Drake voyages (1577–80) & Raleigh’s Roanoke colonies (1584–88).',
        continuity: 'Wealth and gender still shaped everyday opportunity, literacy stayed low (30% M / 10% W), and vagabonds faced harsh physical penalties.',
        takeaway: 'Town schooling, theatre, poor-relief taxation, and oceanic navigation changed England sharply — even as Roanoke’s 1585–87 settlements failed.',
      },
    },
  },

  kdpKeywords: [
    '1hi0 b4 paper 2 revision notes colour maps',
    'active recall blurting knowledge organiser',
    'year 10 year 11 mock exam past papers models',
    'spanish armada mary queen of scots drake',
    'religious settlement roanoke plots revision',
    'audio podcasts flashcards parent check quiz',
    '2026 2027 2028 summer exams grade 9',
  ],

  // Read-only in-memory SVG cleanup & cartographic polish (source SVGs stay untouched!)
  svgTransform: (svg, srcPath = '') => {
    const p = String(srcPath || '').toLowerCase();
    let out = svg
      .replace(/EDEXCEL GCSE HISTORY\s*(?:•|·)\s*PAPER 2 \(OPTION B4\):\s*EARLY ELIZABETHAN ENGLAND/gi, 'HISTORYSTEP · EARLY ELIZABETHAN ENGLAND')
      .replace(/EDEXCEL GCSE HISTORY\s*(?:•|·)\s*PAPER 2 \(OPTION B4\):/gi, 'HISTORYSTEP · EARLY ELIZABETHAN ENGLAND:')
      .replace(/EDEXCEL GCSE HISTORY\s*(?:•|·)\s*KEY TOPIC \d\.\d:/gi, 'HISTORYSTEP · EARLY ELIZABETHAN ENGLAND:')
      .replace(/EDEXCEL GCSE HISTORY\s*(?:•|·)\s*OPTION B4:/gi, 'HISTORYSTEP · EARLY ELIZABETHAN ENGLAND:')
      .replace(/Pearson Edexcel\s*/gi, '')
      .replace(/\bEDEXCEL\b/gi, 'GCSE')
      .replace(/\bPEARSON\b/gi, '');
    // Strip cramped bottom 74px SVG legend strip across all 7 eee GIS maps (rendered in crisp native HTML!)
    const legIdx = out.indexOf('<rect x="0" y="666" width="1080" height="74"');
    if (legIdx > 0) {
      out = out
        .replace(/viewBox="0 0 1080 740"/, 'viewBox="0 0 1080 666"')
        .replace(/height="740"/, 'height="666"')
        .slice(0, legIdx) +
        '<rect x="0.75" y="0.75" width="1078.5" height="664.5" fill="none" stroke="#0f172a" stroke-width="1.5" />\n</svg>';
    }

    // M1 (p. 8): England -> Tudor green (#d1fae5 / #1b4d3e), Scotland -> pink Auld Alliance (#fecdd3 / #be123c), bigger crisp sublabels + nudges
    if (p.includes('l1_england_foreign_threats') || out.includes('Foreign Threats in 1558–60')) {
      out = out
        .replace(/fill="#dbeafe" stroke="#dbeafe"/g, 'fill="#d1fae5" stroke="#d1fae5"')
        .replace(/fill="#dbeafe" stroke="#1d4ed8"/g, 'fill="#d1fae5" stroke="#1b4d3e"')
        .replace(/fill="#fde68a" stroke="#b45309"/g, 'fill="#fecdd3" stroke="#be123c"')
        .replace(/\.lbl-eng \{[^}]*\}/, ".lbl-eng { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11.2px; font-weight: 900; fill: #064e3b; letter-spacing: 1.1px; paint-order: stroke fill; stroke: rgba(255,255,255,0.96); stroke-width: 3.6px; stroke-linejoin: round; }")
        .replace(/\.lbl-sct \{[^}]*\}/, ".lbl-sct { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.6px; font-weight: 900; fill: #881337; letter-spacing: 1.0px; paint-order: stroke fill; stroke: rgba(255,255,255,0.96); stroke-width: 3.6px; stroke-linejoin: round; }")
        .replace(/\.ev-sub \{[^}]*\}/, ".ev-sub { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 8.9px; font-weight: 700; fill: #1e293b; paint-order: stroke fill; stroke: rgba(255,255,255,0.96); stroke-width: 3.2px; stroke-linejoin: round; }")
        .replace(/\.lbl-sub \{[^}]*\}/, ".lbl-sub { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 8.8px; font-weight: 700; fill: #1e293b; letter-spacing: 0.1px; paint-order: stroke fill; stroke: rgba(255,255,255,0.96); stroke-width: 3.1px; stroke-linejoin: round; }")
        .replace(/x="490\.6" y="72"/, 'x="490.6" y="64"')
        .replace(/x="432" y="114"/g, 'x="412" y="106"')
        .replace(/x="403" y="261\.3"/g, 'x="368" y="261.3"')
        .replace(/x="688" y="344"/g, 'x="708" y="352"')
        .replace(/x="606\.6" y="466\.4"/g, 'x="602" y="476"');
    }

    // M2 (p. 12): Fix SCOTS'S, bump font legibility + white halos, nudge labels clear of coasts/borders
    if (p.includes('l3_catholic_strongholds') || out.includes('NORTHERN CATHOLIC STRONGHOLDS')) {
      out = out
        .replace(/SCOTS(?:’|')S CAPTIVITY/g, 'SCOTS’ CAPTIVITY')
        .replace(/\.zone-title-n \{[^}]*\}/, '.zone-title-n { font: 800 11.4px "Segoe UI", system-ui, sans-serif; fill: #9f1239; letter-spacing: 0.4px; paint-order: stroke fill; stroke: rgba(255,255,255,0.96); stroke-width: 3.2px; stroke-linejoin: round; }')
        .replace(/\.zone-sub-n \{[^}]*\}/, '.zone-sub-n { font: 700 10.1px "Segoe UI", system-ui, sans-serif; fill: #881337; paint-order: stroke fill; stroke: rgba(255,255,255,0.96); stroke-width: 3.0px; stroke-linejoin: round; }')
        .replace(/\.zone-title-s \{[^}]*\}/, '.zone-title-s { font: 800 11.4px "Segoe UI", system-ui, sans-serif; fill: #1d4ed8; letter-spacing: 0.4px; paint-order: stroke fill; stroke: rgba(255,255,255,0.96); stroke-width: 3.2px; stroke-linejoin: round; }')
        .replace(/\.zone-sub-s \{[^}]*\}/, '.zone-sub-s { font: 700 10.1px "Segoe UI", system-ui, sans-serif; fill: #1e40af; paint-order: stroke fill; stroke: rgba(255,255,255,0.96); stroke-width: 3.0px; stroke-linejoin: round; }')
        .replace(/\.site-bold \{[^}]*\}/, '.site-bold { font: 800 11.0px "Segoe UI", system-ui, sans-serif; fill: #0f172a; paint-order: stroke fill; stroke: rgba(255,255,255,0.97); stroke-width: 3.4px; stroke-linejoin: round; }')
        .replace(/\.site-mary \{[^}]*\}/, '.site-mary { font: 800 11.0px "Segoe UI", system-ui, sans-serif; fill: #581c87; paint-order: stroke fill; stroke: rgba(255,255,255,0.97); stroke-width: 3.4px; stroke-linejoin: round; }')
        .replace(/\.site-rebel \{[^}]*\}/, '.site-rebel { font: 800 11.0px "Segoe UI", system-ui, sans-serif; fill: #991b1b; paint-order: stroke fill; stroke: rgba(255,255,255,0.97); stroke-width: 3.4px; stroke-linejoin: round; }')
        .replace(/\.site-sub \{[^}]*\}/, '.site-sub { font: 600 9.9px "Segoe UI", system-ui, sans-serif; fill: #334155; paint-order: stroke fill; stroke: rgba(255,255,255,0.97); stroke-width: 3.1px; stroke-linejoin: round; }')
        .replace(/\.polity-lbl \{[^}]*\}/, '.polity-lbl { font: 800 11.8px "Segoe UI", system-ui, sans-serif; fill: #334155; letter-spacing: 1.0px; paint-order: stroke fill; stroke: rgba(255,255,255,0.96); stroke-width: 3.6px; stroke-linejoin: round; }')
        .replace(/\.grat-lbl \{[^}]*\}/, '.grat-lbl { font: 700 9.6px "Segoe UI", system-ui, sans-serif; fill: #475569; paint-order: stroke fill; stroke: rgba(255,255,255,0.96); stroke-width: 3.2px; stroke-linejoin: round; }')
        // Move PROTESTANT SOUTH-EAST below Dutch/Frisian coast into open blue sea + add crisp card backdrop
        .replace(/x="748\.9" y="451\.7"/, 'x="752" y="492"')
        .replace(/<tspan x="748\.9" dy="0">/g, '<tspan x="752" dy="0">')
        .replace(/<tspan x="748\.9" dy="11\.5"/g, '<tspan x="752" dy="12.5"')
        .replace(/x="335\.1" y="71"/, 'x="335.1" y="64"')
        .replace(/x="426\.8" y="105\.4"/, 'x="412" y="96"')
        .replace(/x="292\.2" y="339\.5"/, 'x="266" y="339.5"')
        .replace(/x="440\.2" y="421\.1"/, 'x="456" y="421.1"')
        .replace(/x="629\.5" y="484\.7"/, 'x="612" y="484.7"')
        .replace(/<tspan x="629\.5"/g, '<tspan x="612"')
        .replace(/x="586\.3" y="573\.5"/, 'x="592" y="582"')
        .replace(/<tspan x="586\.3"/g, '<tspan x="592"')
        .replace(/x="421\.2" y="609\.5"/, 'x="429" y="612"')
        .replace(/<tspan x="421\.2"/g, '<tspan x="429"');
    }

    // M3 (p. 14): Bump sublabel/river sizes, nudge Solway Firth & longitude ticks clear of coast, clarify Oct 68–Jan 69 inquiry
    if (p.includes('l4_mary_stuart_scotland_flight') || out.includes('Abdication, Escape')) {
      out = out
        .replace(/5\. BOLTON CASTLE &amp; YORK INQUIRY \(OCT 1568\)/, '5. BOLTON CASTLE &amp; INQUIRY (OCT 68–JAN 69)')
        .replace(/\.ev-sub \{[^}]*\}/, ".ev-sub { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 9.0px; font-weight: 700; fill: #1e293b; paint-order: stroke fill; stroke: rgba(255,255,255,0.97); stroke-width: 3.3px; stroke-linejoin: round; }")
        .replace(/\.lbl-sub \{[^}]*\}/, ".lbl-sub { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 8.8px; font-weight: 700; fill: #1e293b; paint-order: stroke fill; stroke: rgba(255,255,255,0.97); stroke-width: 3.1px; stroke-linejoin: round; }")
        .replace(/\.riv-lbl \{[^}]*\}/, ".riv-lbl { font-family: Georgia, 'Times New Roman', serif; font-size: 9.6px; font-style: italic; font-weight: 700; fill: #0369a1; paint-order: stroke fill; stroke: rgba(255,255,255,0.96); stroke-width: 3.0px; stroke-linejoin: round; }")
        .replace(/x="453\.8" y="381\.9" text-anchor="middle" class="sea-lbl-xs" transform="rotate\(-15 453\.8 381\.9\)"/, 'x="416" y="401" text-anchor="middle" class="sea-lbl-xs"')
        .replace(/y="72" text-anchor="middle">6°W/, 'y="65" text-anchor="middle">6°W')
        .replace(/y="72" text-anchor="middle">4°W/, 'y="65" text-anchor="middle">4°W')
        .replace(/y="72" text-anchor="middle">2°W/, 'y="65" text-anchor="middle">2°W');
    }

    // M4 (p. 16): Bump sublabel/contextual sizes, nudge R. Tyne, Brancepeth, Scotland & England clear of routes
    if (p.includes('l5_northern_earls_revolt') || out.includes('Revolt of the Northern Earls')) {
      out = out
        .replace(/\.ev-sub \{[^}]*\}/, ".ev-sub { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 9.2px; font-weight: 700; fill: #1e293b; paint-order: stroke fill; stroke: rgba(255,255,255,0.97); stroke-width: 3.4px; stroke-linejoin: round; }")
        .replace(/\.lbl-sub \{[^}]*\}/, ".lbl-sub { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 8.9px; font-weight: 700; fill: #1e293b; paint-order: stroke fill; stroke: rgba(255,255,255,0.97); stroke-width: 3.1px; stroke-linejoin: round; }")
        .replace(/\.riv-lbl \{[^}]*\}/, ".riv-lbl { font-family: Georgia, 'Times New Roman', serif; font-size: 9.5px; font-style: italic; font-weight: 700; fill: #0369a1; paint-order: stroke fill; stroke: rgba(255,255,255,0.96); stroke-width: 3.0px; stroke-linejoin: round; }")
        .replace(/x="377\.1" y="128\.7"/, 'x="355" y="124"')
        .replace(/<tspan x="377\.1"/g, '<tspan x="355"')
        .replace(/x="540\.9" y="513\.8"/, 'x="480" y="516"')
        .replace(/<tspan x="540\.9"/g, '<tspan x="480"')
        .replace(/x="509\.5" y="224\.5"/, 'x="484" y="228"')
        .replace(/x="556\.1" y="279\.4"/, 'x="536" y="279.4"');
    }

    // M5 (p. 22): Nudge North Sea, English Channel, Edinburgh, Queen Elizabeth I, Sea Beggars, Santander + fix tautology
    if (p.includes('l8_spanish_armada_campaign') || out.includes('Defeat of the Spanish Armada')) {
      out = out
        .replace(/Race-Built Broadsides Shatter Scattered Fleet/, 'Race-Built Broadsides Shatter Spanish Fleet')
        .replace(/\.ev-sub \{[^}]*\}/, ".ev-sub { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 9.2px; font-weight: 700; fill: #1e293b; paint-order: stroke fill; stroke: rgba(255,255,255,0.97); stroke-width: 3.4px; stroke-linejoin: round; }")
        .replace(/\.lbl-sub \{[^}]*\}/, ".lbl-sub { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 8.9px; font-weight: 700; fill: #1e293b; paint-order: stroke fill; stroke: rgba(255,255,255,0.97); stroke-width: 3.1px; stroke-linejoin: round; }")
        .replace(/x="608" y="246"/, 'x="644" y="228"')
        .replace(/x="530\.9" y="421\.3" text-anchor="middle" class="sea-lbl-sm" transform="rotate\(-12 530\.9 421\.3\)"/, 'x="492" y="427" text-anchor="middle" class="sea-lbl-sm" transform="rotate(-12 492 427)"')
        .replace(/x="529\.8" y="239\.5"/, 'x="518" y="236"')
        .replace(/x="558" y="294"/, 'x="542" y="292"')
        .replace(/<tspan x="558"/g, '<tspan x="542"')
        .replace(/x="748" y="316"/, 'x="778" y="312"')
        .replace(/<tspan x="748"/g, '<tspan x="778"')
        .replace(/x="528\.5" y="597\.9"/, 'x="545" y="599"');
    }

    // M6 (p. 29): Nudge Plymouth, Lisbon, BRAZIL clear of track, sync Nova Albion red dot + bump pin-sub/city-lbl
    if (p.includes('l11_drake_circumnavigation') || out.includes('Circumnavigation of the Globe')) {
      out = out
        .replace(/<circle cx="181\.9" cy="245\.8" r="4\.6" fill="#7c3aed"/, '<circle cx="181.9" cy="245.8" r="4.6" fill="#be123c"')
        .replace(/\.pin-sub \{[^}]*\}/, ".pin-sub { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 9.0px; font-weight: 700; fill: #1e293b; paint-order: stroke fill; stroke: rgba(255,255,255,0.98); stroke-width: 3.4px; stroke-linejoin: round; }")
        .replace(/\.city-lbl \{[^}]*\}/, ".city-lbl { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 9.2px; font-weight: 800; fill: #0f172a; paint-order: stroke fill; stroke: rgba(255,255,255,0.98); stroke-width: 3.3px; stroke-linejoin: round; }")
        .replace(/\.route-lbl-amber \{[^}]*\}/, ".route-lbl-amber { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 8.9px; font-weight: 800; fill: #92400e; paint-order: stroke fill; stroke: rgba(255,255,255,0.97); stroke-width: 3.2px; stroke-linejoin: round; }")
        .replace(/x="452\.5" y="221\.3"/, 'x="420" y="196"')
        .replace(/<tspan x="452\.5"/g, '<tspan x="420"')
        .replace(/x="507\.29999999999995" y="243\.3"/, 'x="493" y="250"')
        .replace(/x="404\.1" y="407\.5"/, 'x="421" y="422"')
        .replace(/<tspan x="404\.1"/g, '<tspan x="421"');
    }

    // M7 (p. 31): Standardise 'Algonquin' -> 'Algonquian' + bump pin-sub/city-lbl
    if (p.includes('l12_raleigh_roanoke_virginia') || out.includes('Colonisation of Virginia')) {
      out = out
        .replace(/Algonquin/g, 'Algonquian')
        .replace(/\.pin-sub \{[^}]*\}/, ".pin-sub { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 9.0px; font-weight: 700; fill: #1e293b; paint-order: stroke fill; stroke: rgba(255,255,255,0.98); stroke-width: 3.4px; stroke-linejoin: round; }")
        .replace(/\.city-lbl \{[^}]*\}/, ".city-lbl { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 9.1px; font-weight: 800; fill: #0f172a; paint-order: stroke fill; stroke: rgba(255,255,255,0.98); stroke-width: 3.2px; stroke-linejoin: round; }");
    }

    return out;
  },

  extraCss: `
.cf-page .cw-cf-inner { gap: 15px !important; }
.cw-duo-photos { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.cw-duo-photos figure { display: flex; flex-direction: column; align-items: center; }
.cw-duo-photos img { width: auto; max-width: 100%; height: auto; max-height: 244px; background: #fff; border-top: 2px solid var(--c); border-bottom: 1px solid #cbd5e1; display: block; margin: 0 auto; }
.cw-duo-aligned .cw-fig-slot { width: 100%; height: 248px; display: flex; align-items: center; justify-content: center; background: #fff; border-left: 3px solid var(--c); border-radius: 0 5px 5px 0; padding: 5px; }
.cw-duo-aligned .cw-fig-slot img { border: 0; max-height: 236px; width: auto; max-width: 100%; height: auto; margin: 0 auto; }
.cw-duo-compact .cw-fig-slot { height: 224px; }
.cw-duo-compact .cw-fig-slot img { max-height: 214px; }
.page[data-page="10"] .cw-duo-compact .cw-fig-slot,
.page[data-page="32"] .cw-duo-compact .cw-fig-slot { height: 234px; }
.page[data-page="10"] .cw-duo-compact .cw-fig-slot img,
.page[data-page="32"] .cw-duo-compact .cw-fig-slot img { max-height: 222px; }
.page[data-page="14"] .cw-duo-compact .cw-fig-slot,
.page[data-page="16"] .cw-duo-compact .cw-fig-slot { height: 262px; }
.page[data-page="14"] .cw-duo-compact .cw-fig-slot img,
.page[data-page="16"] .cw-duo-compact .cw-fig-slot img { max-height: 250px; }
.page[data-page="31"] .cw-duo-compact .cw-fig-slot { height: 268px; }
.page[data-page="31"] .cw-duo-compact .cw-fig-slot img { max-height: 256px; }
.page[data-page="14"] .cw-cf-inner,
.page[data-page="16"] .cw-cf-inner { gap: 13px !important; }
.page[data-page="31"] .cw-cf-inner { gap: 18px !important; }
.page[data-page="14"] .cw-tbl-tight td,
.page[data-page="16"] .cw-tbl-tight td { padding: 12px 8px !important; }
.page[data-page="31"] .cw-tbl-tight td { padding: 14px 8px !important; }
.page[data-page="76"] .cw-cmp-tbl td,
.page[data-page="76"] .cw-ex-tbl td { padding: 6.5px 8px !important; line-height: 1.34 !important; }
.page[data-page="20"] .cw-duo-compact .cw-fig-slot { height: 254px; }
.page[data-page="20"] .cw-duo-compact .cw-fig-slot img { max-height: 242px; }
.page[data-page="23"] .cw-duo-compact .cw-fig-slot,
.page[data-page="25"] .cw-duo-compact .cw-fig-slot,
.page[data-page="27"] .cw-duo-compact .cw-fig-slot { height: 264px; }
.page[data-page="23"] .cw-duo-compact .cw-fig-slot img,
.page[data-page="25"] .cw-duo-compact .cw-fig-slot img,
.page[data-page="27"] .cw-duo-compact .cw-fig-slot img { max-height: 252px; }
.page[data-page="34"] .cw-duo-compact .cw-fig-slot { height: 232px; }
.page[data-page="34"] .cw-duo-compact .cw-fig-slot img { max-height: 220px; }
.page[data-page="17"] .cw-cf-inner { gap: 13px !important; }
.page[data-page="10"] .cw-cf-inner,
.page[data-page="20"] .cw-cf-inner,
.page[data-page="23"] .cw-cf-inner,
.page[data-page="25"] .cw-cf-inner,
.page[data-page="27"] .cw-cf-inner { gap: 15px !important; }
.page[data-page="35"] .cw-cf-inner { gap: 20px !important; }
.cw-c-fig { background: #F8FAFC; border-radius: 7px; padding: 8px; margin: 0; display: flex; flex-direction: column; }
.cw-c-fig figcaption { width: 100%; font-size: 9.4px; line-height: 1.34; color: #475569; padding-top: 6px; }
.cw-c-fig figcaption b { color: var(--navy); }
.cw-c-fig figcaption.has-qr { display: grid; grid-template-columns: 1fr 62px; gap: 8px; align-items: center; }
.cw-c-fig .src-qr.compact svg { width: 54px; height: 54px; padding: 2px; border: 0.75px solid #cbd5e1; border-radius: 3px; background: #fff; }
/* Atlas companions: top-align notes column on pp. 8/12/16 (KEEP 2-col 1.05fr 1fr!), 4-col key on pp. 16/22, larger framed QR on pp. 8/34 */
.page[data-page="8"] .atlas-comp,
.page[data-page="12"] .atlas-comp,
.page[data-page="16"] .atlas-comp { align-items: start !important; margin-top: 12px !important; grid-template-columns: 1.05fr 1fr !important; }
.page[data-page="16"] .atlas-key,
.page[data-page="22"] .atlas-key { grid-template-columns: repeat(4, 1fr) !important; gap: 6px !important; padding: 6px 8px !important; }
.page[data-page="8"] .atlas-photo figcaption.has-qr { grid-template-columns: 1fr 74px !important; gap: 10px !important; }
.page[data-page="8"] .atlas-photo .src-qr svg { width: 64px !important; height: 64px !important; padding: 3px; border: 0.8px solid #cbd5e1; border-radius: 4px; background: #fff; }
.page[data-page="34"] .cw-c-fig figcaption.has-qr { grid-template-columns: 1fr 68px !important; }
.page[data-page="34"] .cw-c-fig .src-qr.compact svg { width: 60px !important; height: 60px !important; }
.page[data-page="12"] .atlas-photo { align-items: flex-start !important; background: #F8FAFC; border: 0.8px solid #CBD5E1; border-top: 2.5px solid var(--c); border-radius: 0 0 6px 6px; padding: 8px; }
.page[data-page="12"] .atlas-photo img { max-height: 256px !important; margin: 0 auto !important; }
.page[data-page="12"] .atlas-photo figcaption { border-bottom: none !important; padding-bottom: 1px !important; }
.page[data-page="14"] .atlas-step,
.page[data-page="29"] .atlas-step { grid-template-columns: 88px 1fr !important; }
.page[data-page="14"] .atlas-step b,
.page[data-page="29"] .atlas-step b { white-space: nowrap !important; }
/* Side-by-side tall Secotan watercolour on p. 32 */
.eee-secotan-side { display: grid !important; grid-template-columns: 1.05fr 0.95fr !important; gap: 10px !important; align-items: center !important; }
.eee-secotan-side .cw-fig-slot { height: 244px !important; padding: 4px !important; }
.eee-secotan-side .cw-fig-slot img { max-height: 236px !important; max-width: 100% !important; width: auto !important; }
.eee-secotan-side figcaption { padding-top: 0 !important; font-size: 9.25px !important; line-height: 1.38 !important; }
/* Who's Who pp. 36-37 slightly larger portraits & tighter vertical corridors */
.page[data-page="36"] .ww-grid,
.page[data-page="37"] .ww-grid { gap: 9px 18px !important; margin-top: 6px !important; }
.page[data-page="36"] .ww-card,
.page[data-page="37"] .ww-card { grid-template-columns: 122px 1fr !important; padding: 8px 0 !important; }
.page[data-page="36"] .ww-card img,
.page[data-page="37"] .ww-card img { width: 122px !important; height: 158px !important; }
/* p. 41 inline verdict checkbox breathing room & pp. 84-87 Word Bank checkbox gap */
.bl-picks { gap: 11px !important; margin: 0 6px !important; }
.bl-conf { gap: 12px !important; }
.bl-picks .chk-sq, .bl-conf .chk-sq { margin-right: 4.5px !important; }
.fto-wb .wb-sq { margin-right: 3.5px !important; }
/* Pin footers on pp. 76, 79, 85, 86 and balance callout rails on pp. 79-81 */
.page[data-page="76"] .run-foot,
.page[data-page="83"] .run-foot,
.page[data-page="89"] .run-foot,
.page[data-page="90"] .run-foot { margin-top: auto !important; }
.page[data-kind="exam-model"] .wm-rail { justify-content: space-between !important; gap: 11px !important; }
.eee-prose-12 p, .eee-prose-16 p { line-height: 1.50 !important; }
.page[data-page="82"] .cw-cr-bad,
.page[data-page="82"] .cw-cr-good { justify-content: flex-start !important; gap: 8px !important; padding: 11px 13px !important; }
.page[data-page="82"] .cw-cr-bad p { font-size: 12.6px !important; line-height: 1.5 !important; }
.page[data-page="82"] .cw-cr-good p { font-size: 12.8px !important; line-height: 1.5 !important; }
.page[data-page="82"] .cw-cr-bad small { background: #FEF3C7; padding: 6px 9px; border-radius: 4px; margin-top: auto; color: #78350F !important; }
.page[data-page="82"] .cw-good-why { font-size: 9px; line-height: 1.36; color: #166534; background: #DCFCE7; padding: 6px 9px; border-radius: 4px; margin-top: auto; }
.page[data-page="82"] .cw-l3-check { padding: 12px 15px !important; }
.cw-stat-strip { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; text-align: center; }
.cw-stat-c > div { background: #FFFFFF; border: 1px solid #CBD5E1; border-top: 2.5px solid var(--c); border-radius: 0 0 6px 6px; padding: 8px 6px; }
.cw-stat-strip b { display: block; font-family: 'Lora', serif; font-size: 16.5px; color: var(--c); line-height: 1.1; }
.cw-stat-strip span { display: block; font-size: 9.2px; color: #334155; margin-top: 2.5px; line-height: 1.24; }
.cw-sec-lbl { font-size: 9.4px; font-weight: 800; letter-spacing: 0.05em; text-transform: uppercase; color: var(--navy); margin-bottom: 5px; }
.cw-split-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.cw-c-blk { border-left: 3.5px solid var(--c); background: var(--bg, #F8FAFC); border-radius: 0 6px 6px 0; padding: 11px 13px; }
.cw-c-blk h3 { font-family: 'Lora', serif; font-size: 12.1px; font-weight: 700; color: var(--navy); margin-bottom: 5px; }
.cw-c-blk ul { list-style: none; }
.cw-c-blk li { font-size: 9.6px; line-height: 1.4; padding-left: 11px; position: relative; margin-bottom: 4.2px; color: #1e293b; }
.cw-c-blk li:last-child { margin-bottom: 0; }
.cw-c-blk li::before { content: '▸'; position: absolute; left: 0; color: var(--c); }
.cw-cmp-tbl { width: 100%; border-collapse: collapse; font-size: 9.6px; }
.cw-cmp-tbl th { background: var(--navy); color: #fff; padding: 7px 8px; text-align: left; font-size: 8.9px; letter-spacing: 0.04em; text-transform: uppercase; }
.cw-cmp-tbl td { padding: 9.6px 8px; border-bottom: 0.7px solid #E2E8F0; line-height: 1.38; color: #1e293b; vertical-align: top; }
.cw-cmp-tbl tr:nth-child(even) td { background: #fafbfd; }
.cw-tbl-tight td { padding: 9.8px 8px !important; line-height: 1.38 !important; }
.page[data-page="10"] .cw-tbl-tight td,
.page[data-page="25"] .cw-tbl-tight td,
.page[data-page="27"] .cw-tbl-tight td { padding: 12.5px 8px !important; }
.cw-navy-callout { background: #14233C; border-left: 4px solid #E5B246; border-radius: 0 7px 7px 0; padding: 11px 14px; color: #F1F5F9; display: flex; flex-direction: column; gap: 4px; }
.cw-nc-k { font-size: 9px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: #FDE68A; }
.cw-nc-b { font-size: 9.75px; line-height: 1.4; color: #E2E8F0; }
.cw-nc-b b, .cw-nc-b strong { color: #FFFFFF; }
.cw-day-ladder { display: flex; flex-direction: column; gap: 4.5px; }
.cw-day { display: grid; grid-template-columns: 68px 1fr; gap: 10px; padding: 10.5px 11px; border-left: 3px solid var(--c); background: #F8FAFC; border-radius: 0 5px 5px 0; font-size: 9.75px; line-height: 1.38; color: #1e293b; align-items: baseline; }
.cw-day > b { font-size: 9.3px; font-weight: 800; color: var(--c); text-transform: uppercase; letter-spacing: 0.03em; }
.cw-trap-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px 15px; }
.cw-trap-card-c { background: var(--bg, #F8FAFC); border-left: 3.5px solid var(--c); border-radius: 0 6px 6px 0; padding: 20px 15px; }
.cw-trap-card-c > b { display: block; font-family: 'Lora', serif; font-size: 12.2px; color: var(--c); margin-bottom: 4px; }
.cw-trap-card-c p { font-size: 10.15px; line-height: 1.45; color: #1e293b; }
.cw-firewall { border-left: 4px solid #92400E; border-radius: 0 7px 7px 0; padding: 21px 17px; }
.cw-fw-head { font-size: 9.6px; font-weight: 800; letter-spacing: 0.06em; margin-bottom: 8px; }
.cw-fw-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 13px; }
.cw-fw-grid > div > b { display: block; font-size: 10.2px; color: #0f172a; margin-bottom: 3.5px; }
.cw-fw-grid span { font-size: 9.6px; line-height: 1.4; color: #334155; }
.cw-p35-split .cw-c-blk { padding: 17px 15px; }
.cw-p35-split .cw-c-blk li { margin-bottom: 5px; }
.cw-time-bar { display: flex; height: 22px; border-radius: 5px; overflow: hidden; font-size: 8.3px; font-weight: 800; color: #FFFFFF; text-align: center; line-height: 22px; flex: 0 0 auto; }
.cw-mock-inner { gap: 18px !important; }
.cw-mock-inner .wng-stem-box { padding: 17px 19px; }
.cw-mock-inner .wng-stem-txt { font-size: 13.4px; line-height: 1.44; }
.cw-mock-inner .wng-bul-box { padding: 10px 14px; font-size: 10.3px; }
.cw-mock-inner .wng-plan-strip { padding: 12px 14px; }
.page .wm-prose.eee-prose-12 p { font-size: 12.0px !important; line-height: 1.50 !important; margin-bottom: 9px !important; }
.page .wm-prose.eee-prose-16 p { font-size: 11.45px !important; line-height: 1.44 !important; margin-bottom: 8px !important; }
.page[data-page="78"] .wng-mod-inner { gap: 10px !important; }
.page[data-page="79"] .wng-mod-inner, .page[data-page="80"] .wng-mod-inner { justify-content: space-between; }
.page[data-page="79"] .wm-essay p, .page[data-page="80"] .wm-essay p { font-size: 10.6px; line-height: 1.54; margin-bottom: 10px; }
.page[data-page="79"] .wm-ann-card, .page[data-page="80"] .wm-ann-card { padding: 10px 12px; }
.cw-ps-hd { font-size: 8.2px; font-weight: 800; letter-spacing: 0.07em; color: #14233C; margin-bottom: 6px; }
.cw-ps-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
.cw-ps-grid > div { background: #FFFFFF; border: 0.8px solid #CBD5E1; border-top: 2px solid #1B4D3E; border-radius: 0 0 4px 4px; padding: 6.5px 8px; }
.cw-ps-grid > div > b { display: block; font-size: 8.6px; color: #14233C; margin-bottom: 2px; }
.cw-ps-grid span { display: block; font-size: 8.4px; line-height: 1.32; color: #334155; }
.cw-contrast-box { background: #FAF7F0; border: 1px solid #DFD5C0; border-top: 3px solid #92400E; border-radius: 0 0 6px 6px; padding: 11px 13px; flex: 0 0 auto; }
.cw-cb-hd { font-size: 8.4px; font-weight: 800; letter-spacing: 0.07em; color: #92400E; margin-bottom: 7px; }
.cw-ex-tbl { width: 100%; border-collapse: collapse; font-size: 10px; background: #FFFFFF; }
.cw-ex-tbl th { background: #14233C; color: #FFFFFF; text-align: left; padding: 6.5px 9px; font-size: 8.6px; letter-spacing: 0.04em; text-transform: uppercase; }
.cw-ex-tbl td { padding: 7.5px 9px; border-bottom: 0.8px solid #CBD5E1; vertical-align: top; line-height: 1.38; color: #1E293B; }
.cw-ex-tbl tr:last-child td { border-bottom: none; }
.cw-chain-strip { display: grid; grid-template-columns: 1fr 18px 1fr 18px 1fr; gap: 4px; align-items: stretch; background: var(--w, #F8FAFC); border: 1px solid #CBD5E1; border-top: 3px solid var(--c, #14233C); border-radius: 0 0 6px 6px; padding: 9px 11px; flex: 0 0 auto; }
.cw-chain-strip > div:not(.cw-cs-arr) { background: #FFFFFF; border: 0.8px solid #CBD5E1; border-radius: 4px; padding: 7px 9px; }
.cw-chain-strip b { display: block; font-size: 8.1px; font-weight: 800; letter-spacing: 0.06em; color: var(--c, #14233C); margin-bottom: 2px; }
.cw-chain-strip span { display: block; font-size: 9.2px; line-height: 1.35; color: #1E293B; }
.cw-cs-arr { display: flex; align-items: center; justify-content: center; font-size: 15px; font-weight: 800; color: var(--c, #14233C); }
.cw-clinic-grid { flex: 1 1 auto; display: flex; flex-direction: column; gap: 10px; min-height: 0; }
.cw-clinic-row { flex: 1 1 auto; display: flex; flex-direction: column; border: 1px solid #CBD5E1; border-top: 3px solid var(--c); border-radius: 0 0 6px 6px; background: #FFFFFF; overflow: hidden; }
.cw-cr-hd { background: var(--w); border-bottom: 0.8px solid #CBD5E1; padding: 5px 11px; display: flex; justify-content: space-between; align-items: center; font-size: 8.5px; }
.cw-cr-hd b { color: var(--c); letter-spacing: 0.06em; }
.cw-cr-hd span { color: #334155; font-weight: 700; }
.cw-cr-cols { flex: 1 1 auto; display: grid; grid-template-columns: 0.86fr 1.2fr; gap: 0; }
.cw-cr-bad { background: #FFFBF8; border-right: 1px dashed #CBD5E1; padding: 10px 12px; display: flex; flex-direction: column; gap: 5px; }
.cw-cr-good { background: #FFFFFF; padding: 10px 13px; display: flex; flex-direction: column; gap: 5px; }
.cw-badge-bad { display: inline-block; align-self: flex-start; font-size: 7.5px; font-weight: 800; letter-spacing: 0.05em; color: #92400E; background: #FEF3C7; padding: 2px 7px; border-radius: 99px; }
.cw-badge-good { display: inline-block; align-self: flex-start; font-size: 7.5px; font-weight: 800; letter-spacing: 0.05em; color: #166534; background: #DCFCE7; padding: 2px 7px; border-radius: 99px; }
.cw-cr-bad p { font-family: 'Lora', serif; font-size: 11.7px; line-height: 1.46; color: #475569; }
.cw-cr-bad small { font-size: 9px; line-height: 1.36; color: #92400E; margin-top: auto; }
.cw-cr-good p { font-family: 'Lora', serif; font-size: 12.2px; line-height: 1.48; color: #0F172A; }
.cw-l3-check { background: #EEF6F3; border: 1px solid #A7D0C0; border-left: 4px solid #1B4D3E; border-radius: 0 6px 6px 0; padding: 9px 13px; flex: 0 0 auto; }
.cw-l3-hd { font-size: 8.3px; font-weight: 800; letter-spacing: 0.06em; color: #1B4D3E; margin-bottom: 5px; }
.cw-l3-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 3.5px 14px; font-size: 9.3px; line-height: 1.34; color: #14233C; }
.page[data-page="6"] .vr-fig img.hero-wide,
.page[data-page="6"] .vr-fig img.hero-tall { max-height: calc(170px * var(--rs)) !important; }
body.theme-c .vr-page[data-topic="lesson_0"] .vf-chain { margin-bottom: 7px; }
body.theme-c .vr-page[data-topic="lesson_0"] .vr-main { margin-bottom: 7px; }
body.theme-c .vr-page[data-topic="lesson_0"] .vr-col-l { gap: 6px; }
body.theme-c .vr-page[data-topic="lesson_0"] .vr-sec li { margin-bottom: 2px; line-height: 1.3; }
body.theme-c .vr-page[data-topic="lesson_0"] .vj { margin-bottom: 7px; }
`,

  p1Pillars: [
    ['Part 1 · Full Colour', '12 Visual Pages + 4 Giant Maps'],
    ['Part 2 · Write-In Recall', '12 Recall Spreads + Audio QRs'],
    ['Part 3 · Exam Masterclass', '80 Qs + Mock & 4 Models'],
  ],
  p1EraCards: [
    {
      ktNum: 1, dates: 'Key Topic 1 · 1558–1569', title: 'Queen, Government & Religion',
      bullets: [
        'Accession debt, gender & France (1558)',
        '1559 Religious Settlement & Church role',
        'Puritan & Catholic challenges (1559–69)',
        'Mary, Queen of Scots (1568–69)',
      ],
    },
    {
      ktNum: 2, dates: 'Key Topic 2 · 1569–1588', title: 'Plots, Spain & the Armada',
      bullets: [
        'Northern Earls (1569) & 3 plots (71–86)',
        'Mary’s execution (8 Feb 1587)',
        'Privateering, Nonsuch & Cadiz (1587)',
        'Defeat of the Spanish Armada (1588)',
      ],
    },
    {
      ktNum: 3, dates: 'Key Topic 3 · 1558–1588', title: 'Society, Poor & Exploration',
      bullets: [
        'Schools, leisure & playhouses (1576–87)',
        'Rising poverty & 1563–76 Poor Laws',
        'Navigation tech & Drake (1577–80)',
        'Raleigh & Virginia colonies (1584–88)',
      ],
    },
  ],

  // p. 2 v2 Illustrated Journey: short, scannable checklist bullets (<= ~48 chars each)
  p2StepBullets: [
    ['<b>12</b> colour topic pages + Key Terms', '<b>4</b> giant maps &amp; 10 focus pages', 'Open Lesson &amp; <b>Quick Story Audio</b> QRs', '14 Laws (p. 33), Trap Buster (p. 35) &amp; 16 portraits'],
    ['Cover the left-hand <b>Recall Key</b>', 'Write <b>3 facts</b> per pillar from memory', 'Or scan the <b>Audio QR</b> &amp; say it aloud', 'Uncover, then fix gaps in <b>green pen</b>'],
    ['<b>80</b> quiz Qs + <b>Mark &amp; Fix</b> QRs', 'Paper 2B mock paper (p. 77)', '<b>4</b> Grade 8–9 models &amp; Upgrade Clinic', '4-page fillable timeline (pp. 84–87)'],
  ],
  p2Steps: [
    [
      'Part 1 — Visual Pages, 4 Giant Maps & Deep Dives (Pages 6–37)',
      'Start with the <b>1533–1558 Tudor Inheritance</b> setup (p. 6), then master all <b>12 examined colour topic pages</b> — each with a top-right <b>Open Lesson QR</b>, <b>6 Key Terms</b>, <b>Active Revision Studio</b> tasks, and <b>Quick Story Audio QRs on voiced plates</b> — plus <b>7 full-colour GIS maps</b>, <b>7 visual focus pages</b>, 14 Laws &amp; Treaties (p. 33), Threat Wave (p. 34), Trap Buster (p. 35) &amp; 16 portraits (pp. 36–37).',
    ],
    [
      'Part 2 — 12 Facing Active Recall Spreads (Pages 40–63)',
      'Every spread pairs a <b>Left-Hand 1-Min Recall Key</b> with a matching <b>Right-Hand 1-Min Recall Sheet</b>. Cover the left page, write 3 facts per pillar on spacious 8.5&nbsp;mm lines — OR scan the top-right <b>1-MIN AUDIO QR</b> and <b>say them out loud</b> — then check and fix every gap in <b>green pen</b>.',
    ],
    [
      'Part 3 — 80 Quiz Qs, Mock Paper, Models & Timeline (Pages 66–87)',
      'Test all <b>80 Quick-Fire Retrieval Questions</b> (pp. 66–73) with the compact 2-page Answer Key (pp. 74–75), attempt our clean <b>Paper 2B Mock Exam Paper</b> (p. 77), study <b>4 colour-annotated Grade 8–9 models &amp; Upgrade Clinic</b> (pp. 78–82), try <b>6 bonus stems</b> (p. 83), and complete the <b>4-page Fillable Timeline</b> (pp. 84–87).',
    ],
  ],
  p2RulesHeading: 'Three Golden Rules for Top-Band Elizabethan Writing',
  p2Rules: [
    ['1. Stay Inside 1558–1588', 'Stop at 1588 (1590 Roanoke relief coda only). Skip later Poor Laws, late-1590s playhouses, and late-reign rebellions.'],
    ['2. Get Titles & Years Exact', 'Write <i>Supreme Governor</i> (1559), <i>Ridolfi (71) / Throckmorton (83) / Babington (86)</i>, and <i>Cadiz (1587)</i> vs <i>Armada (1588)</i>.'],
    ['3. Beat the 2-Bullet Cap', 'Add your own 3rd aspect in Q2 (12m) and Q3/Q4 (16m), and weigh motive vs enabler for Level 4.'],
  ],
  p2ImprintBoard:
    '<b>Independent Publication Notice (UK TMA 1994 s.11(2)(c)):</b> Aligned to Pearson Edexcel GCSE (9–1) History Paper 2 British Depth Study, Option B4 (1HI0/B4), 2026+ revised specification (55 mins, 32 marks, split Q1a/b 2+2m, Q2 12m, Q3 OR Q4 16m, 0 SPaG). Independent study guide; not endorsed by, sponsored by, or affiliated with Pearson Education Ltd or Edexcel.',
  p2ImprintImpartial: false,
  omitStatutoryImpartiality: true,

  ctxBannerHtml:
    '<b>Background Context Only &mdash; Tudor Inheritance &amp; Religious Pendulum (1533–1558)</b> <span>Exam questions begin with Elizabeth&rsquo;s <b>November 1558 accession</b>. Use this setup page to see why Henry VIII&rsquo;s break with Rome, Edward VI&rsquo;s reforms &amp; Mary I&rsquo;s fires shaped her caution.</span>',
  ctxHasQr: false,
  ctxFootLabel: 'Background Context (1533–1558)',

  // p. 3 SINGLE Master Contents & Shaded R·A·G Spec Checklist (26 verbatim bullets!)
  specChecklist: {
    totalPts: 26,
    boardLine: 'Independently Mapped to Edexcel 1HI0/B4 (2026+)',
    subtitle: 'Circle R (re-read), A (practise), or G (exam-ready) — every point links directly to Part 1 and its Part 2 Recall spread (R).',
    startHereHtml: '<b>Start Here:</b> Master Timeline (<b>p.&nbsp;4</b>) &middot; Story Map &amp; Quiz Scoreboard (<b>p.&nbsp;5</b>) &middot; Tudor Context Setup (<b>p.&nbsp;6</b>).',
    mapBarRight: 'Maps: pp. 8, 12, 22, 29 &middot; Focus &amp; Ref: pp. 10, 14, 16, 17, 20, 23, 25, 27, 31–37 &middot; Recall: pp. 40–63 &middot; Quiz: pp. 66–75 &middot; Mock &amp; Models: pp. 76–83 &middot; Timeline: pp. 84–87 &middot; Back: pp. 88–90',
    groups: [
      {
        ktNum: 1,
        heading: 'Key Topic 1 · Queen, government and religion',
        years: '1558–69',
        rightMeta: '9 Spec Points · Circle R / A / G',
        clusters: [
          {
            code: '1.1', label: 'Elizabeth’s accession (1558)', alt: false,
            rows: [
              { text: 'Elizabethan England in 1558: society & government', topicIds: ['lesson_1_1'] },
              { text: 'The Virgin Queen: the problem of her legitimacy, gender, marriage; her character & strengths', topicIds: ['lesson_1_1'] },
              { text: 'Challenges at home & from abroad: financial weaknesses, religious divisions, the French threat', topicIds: ['lesson_1_1'], extraRef: 'Map p. 8' },
            ],
          },
          {
            code: '1.2', label: 'Settlement of religion (1559)', alt: true,
            rows: [
              { text: 'Elizabeth’s religious settlement (1559): its features & impact', topicIds: ['lesson_1_2'], extraRef: 'VF p. 10' },
              { text: 'The Church of England: its role in society', topicIds: ['lesson_1_2'] },
            ],
          },
          {
            code: '1.3', label: 'Challenge to the settlement', alt: false,
            rows: [
              { text: 'Scope & impact of Puritan challenge', topicIds: ['lesson_1_3'] },
              { text: 'Scope & impact of Catholic challenge (incl. nobility, Papacy & foreign powers)', topicIds: ['lesson_1_3'], extraRef: 'Map p. 12' },
            ],
          },
          {
            code: '1.4', label: 'Mary, Queen of Scots (1568–69)', alt: true,
            rows: [
              { text: 'Mary, Queen of Scots: her claim to the English throne', topicIds: ['lesson_1_4'] },
              { text: 'Relations between Elizabeth & Mary, 1568–69', topicIds: ['lesson_1_4'], extraRef: 'VF p. 14' },
            ],
          },
        ],
      },
      {
        ktNum: 2,
        heading: 'Key Topic 2 · Challenges at home and abroad',
        years: '1569–88',
        rightMeta: '9 Spec Points · Circle R / A / G',
        clusters: [
          {
            code: '2.1', label: 'Plots & revolts at home', alt: false,
            rows: [
              { text: 'Reasons for & significance of the Revolt of the Northern Earls, 1569–70', topicIds: ['lesson_2_1'], extraRef: 'VF p. 16' },
              { text: 'Features & significance of the Ridolfi, Throckmorton & Babington plots; Walsingham & the use of spies', topicIds: ['lesson_2_1'], extraRef: 'DD p. 17' },
              { text: 'Reasons for & significance of Mary Queen of Scots’ execution in 1587', topicIds: ['lesson_2_1'] },
            ],
          },
          {
            code: '2.2', label: 'Relations with Spain', alt: true,
            rows: [
              { text: 'Political, religious & commercial rivalry', topicIds: ['lesson_2_2'] },
              { text: 'Significance: privateering & the activities of Drake', topicIds: ['lesson_2_2'] },
            ],
          },
          {
            code: '2.3', label: 'Outbreak of war (1585–88)', alt: false,
            rows: [
              { text: 'Causes of deteriorating relations with Spain: English direct involvement in the Netherlands & the actions of Robert Dudley', topicIds: ['lesson_2_3'] },
              { text: 'Drake & the raid on Cadiz: ‘Singeing the King of Spain’s beard’', topicIds: ['lesson_2_3'], extraRef: 'VF p. 20' },
            ],
          },
          {
            code: '2.4', label: 'The Spanish Armada (1588)', alt: true,
            rows: [
              { text: 'Spanish invasion plans; Key events of the Spanish Armada', topicIds: ['lesson_2_4'], extraRef: 'Map p. 22' },
              { text: 'Reasons for the English victory', topicIds: ['lesson_2_4'], extraRef: 'DD p. 23' },
            ],
          },
        ],
      },
      {
        ktNum: 3,
        heading: 'Key Topic 3 · Society in the Age of Exploration',
        years: '1558–88',
        rightMeta: '8 Spec Points · Circle R / A / G',
        clusters: [
          {
            code: '3.1', label: 'Education & leisure', alt: false,
            rows: [
              { text: 'Education in the home & schools', topicIds: ['lesson_3_1'] },
              { text: 'Sport, pastimes & the theatre', topicIds: ['lesson_3_1'], extraRef: 'VF p. 25' },
            ],
          },
          {
            code: '3.2', label: 'The ‘problem’ of the poor', alt: true,
            rows: [
              { text: 'Reasons for the increase in poverty & vagabondage during these years', topicIds: ['lesson_3_2'] },
              { text: 'Changing attitudes & policies towards the poor', topicIds: ['lesson_3_2'], extraRef: 'DD p. 27' },
            ],
          },
          {
            code: '3.3', label: 'Exploration & voyages', alt: false,
            rows: [
              { text: 'Factors prompting exploration (incl. new technology on ships & sailing & the drive to expand trade)', topicIds: ['lesson_3_3'] },
              { text: 'Reasons for & significance of Drake’s circumnavigation of the globe', topicIds: ['lesson_3_3'], extraRef: 'Map p. 29' },
            ],
          },
          {
            code: '3.4', label: 'Colonisation of Virginia', alt: true,
            rows: [
              { text: 'Causes of attempted colonisation of Virginia (incl. Raleigh)', topicIds: ['lesson_3_4'], extraRef: 'VF p. 31' },
              { text: 'Causes of failure of the first settlement in Virginia', topicIds: ['lesson_3_4'], extraRef: 'VF p. 32' },
            ],
          },
        ],
      },
    ],
  },

  p4RunTitle: 'Master Timeline (1533–1588)',
  p4Kicker: 'Chronological Spine · Tudor Roots to Armada Victory',
  p4Title: 'Master Timeline, 1533–1588',
  p4Legend: ['KT 1 · 1558–69 (incl. 1533–58 roots)', 'KT 2 · 1569–88 (Plots & War)', 'KT 3 · 1558–88 (Society & Voyages)'],
  p4KtOfYear: (d, ev = '') => {
    const s = `${d} ${ev}`;
    if (/\(KT\s*3\)|playhouse|theatre|poor|artificers|vagabond|roanoke|virginia|astrolabe|mercator|art of navigation|hawkins.*slave|grammar/i.test(s)) return 3;
    if (/northern earls|fotheringhay|mary,?\s*queen\s*of\s*scots\s*executed/i.test(s)) return 2;
    const m = String(d).match(/\d{4}/);
    const yr = m ? parseInt(m[0], 10) : 1558;
    return yr <= 1569 ? 1 : 2;
  },

  p5Title: 'The Elizabethan Story Map (1558–1588)',
  p5Subtitle: 'Ride the three colour lines from Elizabeth’s fragile 1558 accession to the defeat of the Spanish Armada and the Age of Exploration.',
  p5BarLeft: '<b>PAPER 2B AT A GLANCE (2026+):</b> 55 mins &middot; 32 marks &middot; 20% of GCSE &middot; <b style="color:#fff;">Zero Sources &middot; Zero SPaG</b>',
  p5BarRight: 'Q1a/b (2+2m) &middot; Q2 Explain Why (12m) &middot; Q3 OR Q4 (16m)',
  quizScoreboard: [
    ['Key Topic 1 (pp. 66–67)', 'var(--kt1)'],
    ['Key Topic 2 (pp. 68–69)', 'var(--kt2)'],
    ['Key Topic 3 (pp. 70–71)', 'var(--kt3)'],
    ['Synoptic Mix (pp. 72–73)', 'var(--navy)'],
  ],
  p5StoryRoute: {
    kicker: 'Big-Picture Story Route · 12 Stops Across 1558–1588',
    legend: ['KT 1: Queen & Religion (1558–69)', 'KT 2: Plots, Spain & Armada (1569–88)', 'KT 3: Society & Voyages (1558–88)'],
    tracks: ['TRACK 1 · LEFT → RIGHT (pp. 7–14)', 'TRACK 2 · RIGHT → LEFT (pp. 15–23)', 'TRACK 3 · LEFT → RIGHT (pp. 24–32)'],
    startLabel: '1558',
    endTop: 'AUG 1588',
    endSub: 'EXAM STOP',
    interchange1: 'THREAT CARRIED OVER: Mary Stuart & Spanish armies ↓',
    interchange2: '↓ WEALTH & WAR IMPACT: Sea power, poor & Roanoke',
    footnote: 'Notice KT 3 runs across ALL 30 years (1558–88) — connect Antwerp embargoes, Cadiz & the 1588 Armada straight to poverty and Roanoke!',
    stops: [
      ['NOV 1558', 'Fragile Throne', ['£300k debt & 14% loans', 'Calais lost; Mary claims']],
      ['MAY 1559', 'Middle Way', ['Supremacy & Uniformity', '1s fine; ~8k priests kept']],
      ['1559–69', 'Dual Challenge', ['Vestments (1566); Alba (67)', '£85k Genoese loan (68)']],
      ['1568–69', 'Mary Arrives', ['Casket Letters stalemate', 'Norfolk match exposed']],
      ['1569–70', 'Earls & Bull', ['4,600 Durham; 450 hanged', 'Pope Pius V Bull (Feb 70)']],
      ['1571–87', '3 Plots & Death', ['Ridolfi, Throckmorton & Babington', 'Beheaded 8 Feb 1587']],
      ['1585–87', 'War & Cadiz', ['Nonsuch (7,400); Dudley', '~30 ships burned at Cadiz']],
      ['AUG 1588', 'Armada Victory', ['Fireships & Gravelines', 'Gales wreck 25+ off Ireland']],
      ['1558–88', 'Schools & Stage', ['70+ grammar schools', 'The Theatre (1576), 1d pit']],
      ['1563–76', 'Poor Laws', ['Pop 3→4m; enclosure', '1572 rate; 1576 work']],
      ['1577–80', 'Drake’s Globe', ['Mercator & race galleons', '£400k silver; 4,700%']],
      ['1584–88', 'Virginia Fails', ['108 men; Wingina killed', '115 colonists; 1588 delay']],
    ],
  },

  // 38-Event Master Timeline (p. 4)
  // p. 4 v2 Colour Spine: gold-star turning points (must match timeline dates exactly)
  p4Stars: ['17 Nov 58', 'May 1559', 'May 1568', 'Nov 1569', 'Feb 1570', 'Aug 1585', '8 Feb 87', 'Aug 1588'],
  timeline: [
    ['1533–36', 'Henry VIII marries Anne Boleyn; 1536 Succession Act'],
    ['1547–53', 'Edward VI introduces staunch Protestant reforms'],
    ['1553–58', 'Mary I restores Rome; burns nearly 300 Protestants'],
    ['Jan 1558', 'England loses Calais to France in Mary’s French war'],
    ['17 Nov 58', 'Elizabeth I becomes Queen; £300,000 Crown debt'],
    ['May 1559', 'Acts of Supremacy & Uniformity pass Parliament'],
    ['Sum 1559', '57 Royal Injunctions & 125 commissioners sent'],
    ['1560', 'Treaty of Edinburgh drives French troops from Scotland'],
    ['1561', 'The Art of Navigation translated for English pilots (KT 3)'],
    ['1562–64', 'Council of Trent (62); France civil war intervention'],
    ['1562–67', 'Hawkins begins transatlantic slave voyages (KT 3)'],
    ['1563', 'Statute of Artificers caps wages & backs poor tax (KT 3)'],
    ['1566', 'Vestments dispute; 37 London Puritan clergy cut'],
    ['Jun 1566', 'Mary Stuart gives birth to Protestant-raised Prince James'],
    ['1567', 'Duke of Alba enters Netherlands with 10,000 troops'],
    ['1567', 'Lord Darnley murdered; Mary forced to abdicate'],
    ['May 1568', 'Mary lands in Cumbria; York Inquiry opens (no verdict)'],
    ['Nov 1568', '£85,000 Genoese loan seized; Antwerp trade shut'],
    ['1569', 'Mercator publishes flat world navigation map (KT 3)'],
    ['Nov 1569', 'Revolt of the Northern Earls; 4,600 at Durham Mass'],
    ['Feb 1570', 'Pope Pius V issues Papal Bull excommunicating Queen'],
    ['1571', 'Ridolfi Plot exposed; Treasons Act toughened'],
    ['1572', 'Duke of Norfolk executed; Sea Beggars expelled'],
    ['1572', 'Vagabonds Act: ear-boring + weekly poor rate (KT 3)'],
    ['1576', 'Poor Relief Act: wool & Houses of Correction (KT 3)'],
    ['1576', 'James Burbage opens The Theatre, Shoreditch (KT 3)'],
    ['Dec 1577', 'Drake sails from Plymouth on circumnavigation'],
    ['Mar 1579', 'Drake seizes Cacafuego; claims Nova Albion (Jun)'],
    ['Sep 1580', 'Drake returns with £400k silver; Philip takes Portugal'],
    ['1581', 'Recusancy fines hit £20/month; Drake knighted'],
    ['1583', 'Throckmorton Plot caught; envoy Mendoza expelled'],
    ['1584', 'Raleigh Virginia patent (KT 3); Bond of Association (KT 2)'],
    ['Apr 1585', '108 men sail to Roanoke; The Tiger spoils seed (KT 3)'],
    ['Aug 1585', 'Treaty of Nonsuch sends 7,400 men after Antwerp falls'],
    ['1586', 'Dudley Governor-General; Babington cipher cracked (Jul)'],
    ['8 Feb 87', 'Mary, Queen of Scots executed at Fotheringhay'],
    ['Apr 1587', 'Drake raids Cadiz — ~30 Spanish ships burned'],
    ['Aug 1588', 'Fireships (7th), Gravelines (8th), Irish wrecks'],
  ],

  // 14 Essential Acts, Treaties & Plots (p. 33)
  treaties: [
    ['1536 Succession Act', '1536', 'Declared Elizabeth illegitimate after Anne Boleyn’s fall', 'Catholics used it to back Mary Stuart in 1558', 1],
    ['Act of Supremacy', 'May 1559', 'Broke with Rome; Elizabeth named Supreme Governor', 'All surviving Marian bishops except Kitchin deprived', 1],
    ['Act of Uniformity', 'May 1559', 'Blended English Prayer Book; 1s weekly recusant fine', 'Kept moderate parishes calm inside one Church', 1],
    ['57 Royal Injunctions', 'Sum 1559', 'English Bible required; banned shrines & pilgrimages', 'Kept hymns & robes; backed by 125 commissioners', 1],
    ['Treaty of Edinburgh', '1560', 'Ended French troop garrison inside Scotland', 'Lifted immediate northern Auld Alliance invasion risk', 1],
    ['Papal Bull (Pius V)', 'Feb 1570', 'Excommunicated Elizabeth; urged Catholic disobedience', 'Turned English Catholics into suspected traitors', 2],
    ['Treasons Act', '1571', 'Calling Queen a heretic or bringing bulls became treason', 'Response to Papal Bull & Ridolfi Plot danger', 2],
    ['Recusancy Act', '1581', 'Raised Catholic non-attendance fine from 1s to £20/month', 'Targeted Jesuit priests & wealthy Catholic gentry', 2],
    ['Bond of Association', '1584 / 1585', 'Enacted as Act for Preservation of the Queen’s Safety', 'Made Mary liable to death if anyone plotted for her', 2],
    ['Treaty of Nonsuch', 'Aug 1585', 'Committed 7,400 English soldiers to Dutch rebels', 'Direct trigger for open war with Philip II’s Spain', 2],
    ['Statute of Artificers', '1563', 'Capped wages; jailed poor-rate refusers; apprenticeships', 'Early law locking wages & compulsory relief', 3],
    ['Vagabonds Act', '1572', 'Whipped/ear-burned fit beggars; weekly poor-rate tax', 'Mixed brutal fear with England’s first tax duty', 3],
    ['Poor Relief Act', '1576', 'Raw wool/flax/hemp for work; Houses of Correction', 'First admission willing workers could lack jobs', 3],
    ['Raleigh Patent', 'Mar 1584', 'Royal licence to colonise North America (Virginia)', 'Launched 1585 & 1587 Roanoke settlement bids', 3],
  ],

  // 7 Full-Page Natural Earth GIS Maps (d3-geo SVGs, zero external raster maps!)
  atlasMaps: [
    {
      num: 1, ktNum: 1, pageNo: 8, topicId: 'lesson_1_1', rotatedFullPage: true,
      badge: 'ATLAS MAP 1 · 1558–60',
      shortLabel: 'Foreign Threats in 1558–60',
      title: 'England, Scotland, Calais & Foreign Threats (1558)',
      src: 'images/eee/maps/kdp_eee_map1_threats_1558_rotated.svg',
      backPg: 7, backLabel: 'KT 1.1 (p. 7)',
      htmlLegend: [
        ['<svg viewBox="0 0 22 18"><rect x="1" y="2" width="20" height="14" rx="2" fill="#d1fae5" stroke="#1b4d3e" stroke-width="1.4"/></svg>', 'Elizabethan England', '£300k debt; no army'],
        ['<svg viewBox="0 0 22 18"><rect x="1" y="2" width="20" height="14" rx="2" fill="#fecdd3" stroke="#be123c" stroke-width="1.4"/></svg>', 'France & Auld Alliance', 'Calais lost Jan 1558'],
        ['<svg viewBox="0 0 22 18"><rect x="1" y="2" width="20" height="14" rx="2" fill="#fed7aa" stroke="#c2410c" stroke-width="1.4"/></svg>', 'Spain & Netherlands', 'Antwerp wool trade'],
      ],
      takeaway: 'In 1558 England sat boxed in between French-held Calais and Scottish garrisons to the north — while wool exports depended wholly on Philip II’s Antwerp.',
    },
    {
      num: 2, ktNum: 1, pageNo: 12, topicId: 'lesson_1_3', rotatedFullPage: true,
      badge: 'ATLAS MAP 2 · 1559–87',
      shortLabel: 'Catholic North & Mary’s Captivity (1568–87)',
      title: 'Catholic Strongholds & Mary’s Captivity Transfers',
      src: 'images/eee/maps/kdp_eee_map2_catholic_mary_rotated.svg',
      backPg: 11, backLabel: 'KT 1.3 (p. 11)',
      htmlLegend: [
        ['<svg viewBox="0 0 22 18"><rect x="1" y="2" width="20" height="14" rx="2" fill="#dbeafe" stroke="#1d4ed8" stroke-width="1.4"/></svg>', 'Protestant South-East', 'London, E. Anglia & Kent'],
        ['<svg viewBox="0 0 22 18"><rect x="1" y="2" width="20" height="14" rx="2" fill="#fecdd3" stroke="#be123c" stroke-width="1.4"/></svg>', 'Northern Strongholds', 'Earls’ 1569 Catholic base'],
        ['<svg viewBox="0 0 22 18"><line x1="1" y1="9" x2="21" y2="9" stroke="#6b21a8" stroke-width="2.6" stroke-dasharray="4,2"/></svg>', 'Mary’s Trail (Pins 1–5)', 'Carlisle → Fotheringhay'],
      ],
      takeaway: 'Distance from London shaped religious loyalty — Cecil moved Mary steadily south across 5 castles away from Catholic northern earls until Fotheringhay (Feb 1587).',
    },
    {
      num: 3, ktNum: 2, pageNo: 22, topicId: 'lesson_2_4', rotatedFullPage: true,
      badge: 'ATLAS MAP 3 · 1588',
      shortLabel: 'Spanish Armada Campaign & Retreat (1588)',
      title: 'The Spanish Armada Campaign & Retreat (1588)',
      src: 'images/eee/maps/kdp_eee_map5_armada_1588_rotated.svg',
      backPg: 21, backLabel: 'KT 2.4 (p. 21)',
      htmlLegend: [
        ['<svg viewBox="0 0 22 18"><line x1="1" y1="9" x2="21" y2="9" stroke="#be123c" stroke-width="3"/></svg>', 'Armada Advance', 'Corunna → Calais'],
        ['<svg viewBox="0 0 22 18"><line x1="1" y1="9" x2="21" y2="9" stroke="#1d4ed8" stroke-width="2.4" stroke-dasharray="3,2.5"/></svg>', 'English Fleet', 'Howard & Drake'],
        ['<svg viewBox="0 0 22 18"><circle cx="11" cy="9" r="4.5" fill="#d97706"/></svg>', 'Key Clashes', 'Fireships & Gravelines'],
        ['<svg viewBox="0 0 22 18"><line x1="1" y1="9" x2="21" y2="9" stroke="#9f1239" stroke-width="2.6" stroke-dasharray="5,2.5"/></svg>', 'Atlantic Retreat', '25+ wrecks; ~65 lost'],
      ],
      takeaway: 'After Calais fireships (7 Aug) and Gravelines (8 Aug) cut Spain off from Parma’s 27,000 Flanders troops, violent gales wrecked 25+ ships off Scotland and Ireland.',
    },
    {
      num: 4, ktNum: 3, pageNo: 29, topicId: 'lesson_3_3', rotatedFullPage: true,
      badge: 'ATLAS MAP 4 · 1577–80',
      shortLabel: 'Drake’s Circumnavigation (1577–80)',
      title: 'Drake’s Circumnavigation of the Globe (1577–80)',
      src: 'images/eee/maps/kdp_eee_map6_drake_1580_rotated.svg',
      backPg: 28, backLabel: 'KT 3.3 (p. 28)',
      htmlLegend: [
        ['<svg viewBox="0 0 22 18"><line x1="1" y1="9" x2="21" y2="9" stroke="#1e3a5f" stroke-width="3"/></svg>', 'Golden Hind Track', 'Plymouth 1577 → 1580'],
        ['<svg viewBox="0 0 22 18"><circle cx="11" cy="9" r="5" fill="#92400e"/></svg>', 'Plunder & Claims', 'Cacafuego & Nova Albion'],
        ['<svg viewBox="0 0 22 18"><circle cx="11" cy="9" r="5" fill="#1b4d3e"/></svg>', 'Spice Treaty (1579)', 'Ternate cloves deal'],
      ],
      takeaway: 'Starting with five ships and returning in one, Drake captured £400,000 of Spanish silver (4,700% investor return), signed a clove treaty, and humiliated Philip II.',
    },
  ],

  // 16 Commercially Cleared Colour Portraits (MATCHING public/data/whos_who_audio/eee.json 1-to-1!)
  whosWhoKicker: '16 Key Individuals Across 1558–1588',
  whosWhoRunLeft: '<b>Who&rsquo;s Who Portrait Gallery</b>',
  whosWhoRunSub: ['Tudor Court & Plots (1–8)', 'Spain, Sea Dogs & Roanoke (9–16)'],
  whosWhoTitles: ['Who’s Who: Court, Church & Plots (1558–88)', 'Who’s Who: Spain, Armada & Exploration (1558–88)'],
  whosWhoPortraits: [
    // p. 36 (indices 0..7 matching whos_who_audio/eee.json!)
    { name: 'Queen Elizabeth I', dates: 'Reigned 1558–1603', ktNum: 1, role: 'Queen of England', img: 'images/queen_elizabeth_i.jpg', crop: 'top', facts: ['1559 Religious Settlement', 'Refused marriage; kept power', 'Defeated 1588 Spanish Armada'] },
    { name: 'Queen Mary I', dates: 'Reigned 1553–58', ktNum: 1, role: 'Older Half-Sister', img: 'images/queen_mary_i_mary_tudor.jpg', crop: 'top', facts: ['Restored Rome; burned ~300', 'Wed Philip II of Spain', 'Lost Calais & left £300k debt'] },
    { name: 'Sir William Cecil', dates: '1520–1598', ktNum: 1, role: 'Lord Burghley', img: 'images/sir_william_cecil_lord_burghley.jpg', crop: 'top', facts: ['Shaped 1559 Injunctions', 'Served Elizabeth 40 years', 'Drafted 1584 Bond of Association'] },
    { name: 'Robert Dudley', dates: '1532–1588', ktNum: 2, role: 'Earl of Leicester', img: 'images/robert_dudley_earl_of_leicester.jpg', crop: 'top', facts: ['Court favourite; exposed 1569 plot', '1586 Dutch Governor-General', 'Held Ostend; resigned 1587'] },
    { name: 'Mary, Queen of Scots', dates: '1542–1587', ktNum: 1, role: 'Rival Catholic Heir', img: 'images/mary_queen_of_scots_mary_stuart.jpg', crop: 'top', facts: ['Fled Scotland to Cumbria (1568)', 'Focus of 1569–86 plots', 'Beheaded 8 Feb 1587'] },
    { name: 'Duke of Norfolk', dates: '1536–1572', ktNum: 1, role: 'Thomas Howard', img: 'images/the_duke_of_norfolk_thomas_howard.jpg', crop: 'top', facts: ['England’s senior nobleman', 'Sought to wed Mary Stuart (1569)', 'Executed for Ridolfi Plot (1572)'] },
    { name: 'Sir Francis Walsingham', dates: 'c.1532–1590', ktNum: 2, role: 'Secretary & Spymaster', img: 'images/sir_francis_walsingham.jpg', crop: 'top', facts: ['Ran paid spy rings across Europe', 'Exposed Throckmorton (1583)', 'Sprang 1586 Babington trap'] },
    { name: 'Anthony Babington', dates: '1561–1586', ktNum: 2, role: 'Catholic Conspirator', img: 'images/upgraded/gcse-med-eee/eee_anthony_babington_portrait.jpg', crop: 'top', facts: ['Led 1586 plot to kill Queen', 'Used smuggled beer-barrel mail', 'Executed; sealed Mary’s doom'] },
    // p. 37 (indices 8..15 matching whos_who_audio/eee.json!)
    { name: 'King Philip II of Spain', dates: '1556–98', ktNum: 2, role: 'Ruler of Spain & Empire', img: 'images/king_philip_ii_of_spain.jpg', crop: 'top', facts: ['Ruled Antwerp & Americas', 'Backed plots & seized Portugal (1580)', 'Launched 1588 Spanish Armada'] },
    { name: 'The Duke of Alba', dates: '1507–1582', ktNum: 1, role: 'Spanish General', img: 'images/the_duke_of_alba.jpg', crop: 'top', facts: ['Led 10,000 troops (1567)', 'Shut Antwerp cloth market (1568)', 'Sent zero help in 1569 revolt'] },
    { name: 'The Duke of Parma', dates: '1545–1592', ktNum: 2, role: 'Flanders Commander', img: 'images/the_duke_of_parma.png', crop: 'top', facts: ['Captured Antwerp (1585)', 'Led 27,000 Armada army', 'Trapped without deep port (1588)'] },
    { name: 'Medina Sidonia', dates: '1550–1615', ktNum: 2, role: 'Armada Commander', img: 'images/the_duke_of_medina_sidonia.jpg', crop: 'top', facts: ['Seasick; zero naval battle skill', 'Bound by Philip’s rigid orders', 'Led 1588 Channel & retreat'] },
    { name: 'Sir John Hawkins', dates: '1532–1595', ktNum: 3, role: 'Navy Designer & Slaver', img: 'images/sir_john_hawkins.JPG', crop: 'top', facts: ['1560s slave-trade voyages', 'Built sleek race-built galleons', 'Armada rear-admiral (1588)'] },
    { name: 'Sir Francis Drake', dates: 'c.1540–1596', ktNum: 3, role: 'Privateer & Vice-Admiral', img: 'images/sir_francis_drake.jpg', crop: 'top', facts: ['Globe 1577–80 (£400k silver)', 'Raided Cadiz (Apr 1587)', 'Vice-Admiral vs Armada (1588)'] },
    { name: 'Sir Walter Raleigh', dates: 'c.1552–1618', ktNum: 3, role: 'Courtier & Coloniser', img: 'images/sir_walter_raleigh.jpg', crop: 'top', facts: ['1584 Virginia royal patent', 'Organised 1585 & 1587 colonies', 'Never sailed to Roanoke himself'] },
    { name: 'Chief Wingina', dates: 'Died Jun 1586', ktNum: 3, role: 'Secotan Leader', img: 'images/chief_wingina.jpg', crop: 'top', facts: ['Initially aided hungry colonists', 'Halted corn after village burned', 'Killed by Ralph Lane (1586)'] },
  ],

  perspectiveLabels: {
    lesson_0: ['Protestant / Reformer Views', 'Catholic / Traditional Views'],
    lesson_1_1: ['Elizabeth & Privy Council Views', 'Catholic & Foreign Views'],
    lesson_1_2: ['Protestant / Royal Views', 'Catholic & Moderate Views'],
    lesson_1_3: ['Puritan Reformer Views', 'Catholic & Spanish Views'],
    lesson_1_4: ['Elizabeth & Cecil Views', 'Mary Stuart & Catholic Views'],
    lesson_2_1: ['English Crown & Parliament Views', 'Catholic Rebel & Papal Views'],
    lesson_2_2: ['English Crown & Sea-Dog Views', 'Spanish Crown Views'],
    lesson_2_3: ['English & Dutch Protestant Views', 'Spanish / Philip II Views'],
    lesson_2_4: ['English Naval & Court Views', 'Spanish Strategic Views'],
    lesson_3_1: ['Urban & Royal Stage Views', 'Puritan & Rural Views'],
    lesson_3_2: ['Parish Relief & Reform Views', 'Fearful Magistrate Views'],
    lesson_3_3: ['English Investor & Sea-Dog Views', 'Spanish & Human-Cost Views'],
    lesson_3_4: ['English Colonist Views', 'Algonquian / Secotan Views'],
  },

  // 13 VISUAL REVISION PAGES (p. 6 CTX + 12 Examined Topics matching rapid_recap/eee.json 1-to-1!)
  topics: [
    // CTX (p. 6)
    {
      id: 'lesson_0',
      isContextOnly: true,
      ktNum: 1,
      ktCode: 'CTX',
      title: 'Tudor Inheritance & Religious Pendulum',
      dates: '1533–1558',
      hookQuestion: 'What Did Elizabeth Inherit in 1558?',
      flow: [
        { k: '1533–36', t: '**Henry VIII** splits with Rome; **1536 Act** questions birth' },
        { k: '1547–53', t: '**Edward VI** imposes strict **Protestant** worship' },
        { k: '1553–58', t: '**Mary I** restores Pope; burns **~300 Protestants**' },
        { k: 'Nov 1558', t: '**Elizabeth** inherits **debt, lost Calais & split faith**' },
      ],
      sections: [
        {
          h: '1 · 1533–1547 — Henry VIII & The Succession Row',
          b: [
            '**Anne Boleyn marriage (1533):** Henry broke with Rome to divorce Catherine of Aragon; Catholics saw Elizabeth’s birth as unlawful.',
            '**1536 vs 1544 Acts:** Declared illegitimate after Boleyn’s execution (1536), then restored third in line (1544) behind Edward & Mary.',
            '**Monasteries dissolved:** Ended traditional charity networks that later made Tudor poverty far harder to manage.',
          ],
        },
        {
          h: '2 · 1547–1558 — Rapid Religious Swings',
          b: [
            '**Edward VI (1547–53):** Swept away Catholic altars, Latin Mass, and robes for stark Protestant services.',
            '**Mary I (1553–58):** Restored papal authority, wed **Philip II of Spain**, and burned **nearly 300 Protestants** at the stake.',
            '**Two divided regions:** London & East Anglia favoured reform; northern counties & Wales clung strongly to the old faith.',
          ],
        },
        {
          h: '3 · NOV 1558 — Why Caution Came First',
          b: [
            '**Four swings in 25 years:** Ordinary subjects craved calm, predictable Sunday worship — not another violent purge.',
            '**Foreign disaster:** Mary’s French war lost **Calais (Jan 1558)** and left **£300,000 Crown debt**.',
            '**Setup only:** Exam answers start on **17 Nov 1558** — use this page strictly for background context (→ p. 7).',
          ],
        },
      ],
      chron: [['1533', 'Henry weds Boleyn'], ['1536', 'Succession Act'], ['1547–53', 'Edward VI reform'], ['1553–58', 'Mary I restores Rome'], ['Jan 1558', 'Calais lost'], ['Nov 1558', 'Elizabeth accedes']],
      pov: [
        ['Remembered Mary I’s burnings and pressed Elizabeth to restore pure Protestant Bible worship quickly.', 'Viewed the 1544 Act as clear proof Elizabeth held Henry VIII’s legal right to inherit.'],
        ['Saw Henry’s divorce as unlawful and Mary I’s return to Rome as restoring Europe’s true Church.', 'Preferred traditional Latin services, altars, and robes kept strong in northern shires.'],
      ],
      sig: [
        'Explains why Elizabeth built a **cautious 1559 Middle Way** instead of copying Edward VI’s sharp changes.',
        'Shows how **1536 doubts** armed Catholic rivals like **Mary, Queen of Scots** from day one.',
      ],
      figures: [['Henry VIII', 'Broke with Rome (1533–34)'], ['Edward VI', 'Protestant boy king (47–53)'], ['Mary I', 'Restored Rome; lost Calais']],
      terms: [['Succession Act', '1536 law doubting birth'], ['Protestant', 'Reformed Bible-led faith'], ['Catholic', 'Loyal to Pope & Mass'], ['Reformation', '16th-C Church split'], ['Dissolution', 'Henry shut monasteries'], ['Calais', 'Lost English port (Jan 58)']],
      stats: [['25 yrs', 'four religious swings'], ['~300', 'burned under Mary I'], ['£300k', 'debt left in Nov 1558']],
      studio: [
        ['1 · Sketch', 'pencil', 'Pendulum Diagram', 'Draw 3 stops: **Edward (Protestant) → Mary (Catholic) → Elizabeth (Middle Way)**.', '**Check:** 1547 / 1553 / 1558'],
        ['2 · Speak Aloud', 'speech', 'Why Caution Won', 'Explain aloud in 30 seconds why **four faith changes in 25 years** pushed Elizabeth towards compromise.', '**Include:** ~300 burned'],
        ['3 · Check', 'scale', 'Start at 1558!', 'Remember: treat 1533–Nov 1558 purely as pre-accession background — start Paper 2B answers on **17 Nov 1558**.', '**Next:** KT 1.1 (p. 7)'],
      ],
      judgement: {
        badge: 'Setup · Core Inheritance',
        headline: 'Elizabeth Inherited Crisis, Not Calm',
        sub: 'Religious swings, £300k debt & lost Calais demanded shrewd caution',
        counter: 'Yet strong regional exhaustion with burnings gave a moderate leader a rare chance to rebuild stability.',
      },
      imgs: [{ src: 'images/family_of_henry_viii_c1545.jpg', cap: '**The Family of Henry VIII (c. 1545):** Young Elizabeth (far right) restored to the Tudor succession.' }],
    },

    // 1. KT 1.1 (p. 7 <-> Recall pp. 38–39)
    {
      id: 'lesson_1_1',
      ktNum: 1,
      ktCode: 'KT 1.1',
      title: 'Elizabeth’s Accession, Society & Threats',
      dates: '1558',
      hookQuestion: 'Why Was Elizabeth’s Position Weak in 1558?',
      flow: [
        { k: 'Rule', t: '**19-man Privy Council**, JPs & **Great Chain of Being**' },
        { k: 'Doubts', t: '**1536 Act**, female rule (**Knox**) & **no heir**' },
        { k: 'Cash', t: '**£300k debt** vs **£286k income** (**14% Antwerp**)' },
        { k: 'Abroad', t: '**Calais lost**, **Auld Alliance** & **Mary + Dauphin**' },
      ],
      sections: [
        {
          h: '1 · SOCIETY & GOVERNMENT — Running England Without Police',
          b: [
            '**Great Chain of Being:** Rigid hierarchy from Queen → nobles → gentry → yeomen → labourers demanded natural obedience.',
            '**Court & Privy Council:** **19-man Privy Council** (led by **William Cecil**) advised daily; **patronage** (jobs, land, monopolies) kept rivals loyal.',
            '**Local rule & MPs:** Unpaid **Lords Lieutenant** (defence) & **JPs** kept order; **Parliament** met rarely, mainly to vote extra war taxes.',
          ],
        },
        {
          h: '2 · VIRGIN QUEEN — Legitimacy, Gender & Strengths',
          b: [
            '**Birth doubts:** Catholics cited the **1536 Succession Act** (Anne Boleyn’s marriage) and saw **Mary, Queen of Scots** as lawful heir.',
            '**Gender & marriage:** **Knox (1558)** mocked female rule; rejecting suitors (**Philip II 1559, Dudley, Alençon**) kept England independent.',
            '**Sharp character:** Fluent in **six languages**, cautious, decisive in picking Cecil on day one — staying single preserved personal authority.',
          ],
        },
        {
          h: '3 · HOME & ABROAD — Debt, Faith & France',
          b: [
            '**Financial weakness:** Mary’s French war left **£300,000 debt** vs **£286,000 income**, forcing **14% loans in Antwerp**.',
            '**French threat:** **Calais fell (Jan 1558)**; **Cateau-Cambrésis (1559)** ended war, yet French troops stayed in Scotland (**Auld Alliance**).',
            '**Religious split:** Protestant south-east clashed with conservative north, raising fear of civil war backed by France or Spain.',
          ],
        },
      ],
      chron: [['Jan 1558', 'Calais lost to France'], ['Apr 1558', 'Mary weds Dauphin'], ['1558', 'John Knox pamphlet'], ['17 Nov 58', 'Elizabeth crowned'], ['Nov 1558', 'Cecil named Secretary'], ['1560', 'French exit Scotland']],
      pov: [
        ['Believed sharp intellect, cautious advisers, and Protestant legitimacy gave England its best hope for peace.', 'Staying unmarried kept foreign kings from dragging England into continental wars.'],
        ['Strict Catholics questioned Anne Boleyn’s marriage and looked across to Catholic Mary Stuart.', 'Male critics doubted an unmarried woman could command armies or secure a Tudor dynasty.'],
      ],
      sig: [
        'Every 1558 weakness was **linked**: debt blocked war, gender invited pressure, and France backed a rival claimant.',
        'Forced Elizabeth to prioritise **peace and religious compromise** in **1559** (→ Map 1 p. 8 · KT 1.2 p. 9).',
      ],
      figures: [['Sir William Cecil', 'Picked Secretary day one'], ['John Knox', 'Attacked female rule (58)'], ['Mary of Guise', 'French Regent in Scotland']],
      terms: [['Privy Council', '19 daily royal advisers'], ['Patronage', 'Jobs/land buying loyalty'], ['Legitimacy', 'Lawful right to rule'], ['Auld Alliance', 'Scotland–France pact'], ['JP', 'Unpaid county magistrate'], ['Great Chain', 'Fixed social hierarchy']],
      stats: [['£300k', 'inherited Crown debt'], ['£286k', 'yearly royal income'], ['14%', 'Antwerp loan interest']],
      studio: [
        ['1 · Sketch', 'pencil', 'Tudor Power Pyramid', 'Sketch **Queen → Privy Council (19) → Parliament / Lords Lt. → JPs → Labourers**.', '**Check:** Zero paid police'],
        ['2 · Speak Aloud', 'speech', 'Top 3 Problems (1558)', 'Cover the page; speak aloud **legitimacy, £300k debt & France/Scotland** with 1 fact each.', '**Include:** Calais Jan 1558'],
        ['3 · Judge', 'scale', 'Hardest 1558 Threat?', 'Write 2 sentences weighing **debt** vs **legitimacy & France** on Day 1.', '**Tip:** Link them together!'],
      ],
      mapRef: { num: 1, page: 8, label: 'England & Foreign Threats (1558)' },
      imgs: [{ src: 'images/eee/kt1/cameo_l1_elizabeth_darnley_portrait_npg2082.jpg', cap: '**Darnley Portrait (c. 1575):** Painting away female weakness with crown jewels & poise.' }],
    },

    // 2. KT 1.2 (p. 9 <-> Recall pp. 40–41)
    {
      id: 'lesson_1_2',
      ktNum: 1,
      ktCode: 'KT 1.2',
      title: 'The ‘Settlement’ of Religion',
      dates: '1559',
      hookQuestion: 'Why Build a Middle Way in 1559?',
      flow: [
        { k: 'Law', t: '**Act of Supremacy**: **Supreme Governor** & Oath' },
        { k: 'Worship', t: '**Act of Uniformity**: Prayer Book & **1s fine**' },
        { k: 'Rules', t: '**57 Royal Injunctions**: Bibles, sermons & robes' },
        { k: 'Shires', t: '**125 commissioners**; **~8,000 priests** kept posts' },
      ],
      sections: [
        {
          h: '1 · MAY 1559 — Act of Supremacy & Oath',
          b: [
            '**Cut Rome out:** Passed May 1559, making Elizabeth **“Supreme Governor”** (not “Head”) to soften backlash from Catholics & male critics.',
            '**Oath of Supremacy:** All clergy and officials swore loyalty or lost office; **Ecclesiastical High Commission** enforced discipline.',
            '**Marian bishops:** **All surviving Marian bishops except Anthony Kitchin of Llandaff** refused the Oath and were peacefully replaced.',
          ],
        },
        {
          h: '2 · MAY–SUMMER 1559 — Uniformity & 57 Injunctions',
          b: [
            '**Act of Uniformity:** Set one English **Book of Common Prayer** — communion wording worked as real presence OR Protestant symbol.',
            '**1s fine & robes:** Skipping Sunday service brought a **1 shilling (12d)** fine for the poor; **Ornaments Rubric** kept familiar robes.',
            '**57 Royal Injunctions:** Required an English Bible & four royal sermons yearly; banned pilgrimages/statues, yet kept hymns & surplices.',
          ],
        },
        {
          h: '3 · PARISHES — Role of the Church in Society',
          b: [
            '**Smooth handover:** **125 royal commissioners** visited parishes; **~8,000 priests swore** and kept jobs (**only ~400 left**).',
            '**Keeping peace:** With no police force, priests read *The Book of Homilies* teaching obedience to the Queen.',
            '**Village control:** **Church courts** handled slander, wills & Sunday work, while licensing teachers, doctors & midwives.',
          ],
        },
      ],
      chron: [['Jan 1559', 'Parliament opens'], ['Apr 1559', 'Lords pass bill by 3'], ['May 1559', 'Supremacy & Uniformity'], ['Sum 1559', '57 Royal Injunctions'], ['Aut 1559', '125 royal commissioners'], ['1559–60', 'Parker made Archbishop']],
      pov: [
        ['Secured Protestant law permanently while keeping village parishes peaceful without Mary-style burnings.', 'Blended worship drew moderate English subjects into one united national Church.'],
        ['Refusing the Oath ended papal authority; strict Catholics saw Protestant worship as unlawful.', 'Yet soft 1s fines and familiar vestments let many attend outwardly without revolt.'],
      ],
      sig: [
        'Achieved a **lasting Protestant framework** without provoking immediate civil war or foreign crusade.',
        'Yet leaving robes & crucifixes sparked **Puritan & Catholic friction** in the 1560s (→ VF p. 10 · KT 1.3 p. 11).',
      ],
      figures: [['Anthony Kitchin', 'Only Marian bishop to swear'], ['Matthew Parker', 'Moderate Archbishop (1559)'], ['Sir William Cecil', 'Wrote 57 Injunctions']],
      terms: [['Supreme Governor', 'Elizabeth’s 1559 title'], ['Recusant', 'Skipped Sunday church'], ['Ornaments Rubric', 'Kept robes & plate'], ['Visitation', 'Royal church inspection'], ['Homilies', 'Set loyal sermons'], ['Church courts', 'Village moral courts']],
      stats: [['1s', 'weekly recusant fine'], ['~8,000', 'priests stayed on'], ['125', 'royal commissioners']],
      studio: [
        ['1 · Sketch', 'pencil', '3-Pillar Settlement Box', 'Draw **Supremacy | Uniformity | 57 Injunctions** with 2 exact terms inside each column.', '**Check:** Kitchin exception'],
        ['2 · Speak Aloud', 'speech', 'Why Only 400 Quit', 'Explain aloud why **~8,000 village priests** stayed while Marian bishops were deprived.', '**Include:** 125 commissioners'],
        ['3 · Judge', 'scale', 'Clever or Too Soft?', 'Write 2 sentences judging whether Elizabeth’s **Middle Way** kept peace successfully in 1559.', '**Next:** VF 1 (p. 10)'],
      ],
      imgs: [{ src: 'images/eee/kt1/banner_l2_kings_college_chapel_tudor.jpg', cap: '**King’s College Chapel:** Magnificent Tudor worship caught between two faiths in 1559.' }],
    },

    // 3. KT 1.3 (p. 11 <-> Recall pp. 42–43)
    {
      id: 'lesson_1_3',
      ktNum: 1,
      ktCode: 'KT 1.3',
      title: 'Challenges to the Religious Settlement',
      dates: '1559–1569',
      hookQuestion: 'Why Did Both Sides Test 1559?',
      flow: [
        { k: 'Puritan', t: '**Crucifix** & **1566 vestments** row (**37 cut**)' },
        { k: 'Home', t: '**Church papists**, **northern lords** & **Trent (62)**' },
        { k: 'France', t: '**1562–64 war** weakened French threat' },
        { k: 'Spain', t: '**Alba (10k, 1567)** & **£85k loan seized (1568)**' },
      ],
      sections: [
        {
          h: '1 · PURITAN CHALLENGE — Crucifixes & Vestments',
          b: [
            '**Crucifix dispute:** Geneva exiles demanded stark churches; when Puritan bishops threatened to resign over **parish crucifixes**, she backed down to keep **scarce Protestant bishops** (keeping **one silver crucifix** in her Royal Chapel).',
            '**Vestments (1566):** Critics called white surplices “popish rags”; Archbishop **Parker’s Book of Advertisements** tested 110 London clergy.',
            '**Limited impact:** **37 priests lost licences**; rural parishes disliked extreme change, and Puritans had **no rival queen** to back.',
          ],
        },
        {
          h: '2 · CATHOLIC CHALLENGE — Quiet Home Dissent',
          b: [
            '**Church papists:** Attended Sunday service outwardly to dodge 1s fines, hearing Latin Mass secretly (rich homes built **priest holes**).',
            '**Lenient start:** Elizabeth refused “windows into men’s souls”; **Pope Pius IV** hesitated, though **Council of Trent (1562)** banned attendance.',
            '**Northern nobility:** Powerful earls far from London ignored fines and sheltered Catholic priests.',
          ],
        },
        {
          h: '3 · FOREIGN POWERS — France, Alba & Genoese Loan',
          b: [
            '**French civil war (1562–64):** England lost its bid to recover Calais, yet France grew too divided to invade England.',
            '**Duke of Alba (1567):** Philip sent **10,000 veteran Spanish troops** to crush Dutch Protestants right opposite Kent.',
            '**£85,000 loan (Nov 1568):** Elizabeth seized Spanish-bound Genoese silver; Alba **shut Antwerp** to English woollen cloth.',
          ],
        },
      ],
      chron: [['1559–60', 'Crucifix row'], ['1562', 'Council of Trent'], ['1562–64', 'French war loss'], ['1566', 'Vestments: 37 cut'], ['1567', 'Alba: 10k troops'], ['Nov 1568', '£85k loan seized']],
      pov: [
        ['Puritans pushed further reform to remove lingering Catholic robes, music & church signs.', 'Yet most still backed Elizabeth warmly against Catholic Spain and Mary Stuart.'],
        ['Saw the Settlement as temporary heresy — encouraged after 1562 by Rome’s Council of Trent.', 'Alba’s army across the Channel raised English fear of foreign-backed Catholic revolt.'],
      ],
      sig: [
        'Proved **Puritan protest was vocal yet safe** — **foreign Catholic armies** were the true 1560s peril.',
        'Seizing the **£85k loan (1568)** ended old Tudor friendship with Spain (→ Map 2 p. 12).',
      ],
      figures: [['Matthew Parker', 'Issued 1566 dress rules'], ['Duke of Alba', 'Led 10k troops (1567)'], ['Pope Pius IV', 'Restrained early 1560s']],
      terms: [['Puritan', 'Strict Protestant reformer'], ['Vestments', 'Traditional clergy robes'], ['Church papist', 'Outwardly complied'], ['Priest hole', 'Hidden hiding nook'], ['Council of Trent', '1562 Catholic ban'], ['Genoese loan', '£85k silver seized 1568']],
      stats: [['37', 'London clergy cut (1566)'], ['10,000', 'Alba troops (1567)'], ['£85k', 'loan seized (Nov 1568)']],
      studio: [
        ['1 · Sketch', 'pencil', 'Puritan vs Catholic Scale', 'Draw a balance scale: **Puritans (37 cut, no rival)** vs **Catholics (Trent, Alba, £85k loan)**.', '**Tip:** Which weighed more?'],
        ['2 · Speak Aloud', 'speech', '1568 Loan Chain', 'Say aloud in 25 seconds how **Alba’s 10k troops → £85k loan → Antwerp shut** broke Anglo-Spanish peace.', '**Include:** Cloth market'],
        ['3 · Judge', 'scale', 'Bigger 1560s Threat?', 'Write 2 sentences arguing why **foreign Catholic power** worried Cecil more than Puritan dress.', '**Next:** Map 2 (p. 12)'],
      ],
      mapRef: { num: 2, page: 12, label: 'Catholic Strongholds (1569–87)' },
      imgs: [{ src: 'images/eee/kt1/banner_l3_hogenberg_reformation_1566.jpg', cap: '**Iconoclastic Fury (1566):** Protestant riots in the Low Countries — triggering Alba’s army.' }],
    },

    // 4. KT 1.4 (p. 13 <-> Recall pp. 44–45)
    {
      id: 'lesson_1_4',
      ktNum: 1,
      ktCode: 'KT 1.4',
      title: 'The Problem of Mary, Queen of Scots',
      dates: '1568–1569',
      hookQuestion: 'Why Was Mary Such a Danger in 1568?',
      flow: [
        { k: 'Blood', t: '**Margaret Tudor** line + **Prince James (1566)**' },
        { k: 'Flight', t: '**Darnley killed (67)** → **Lochleven** → **Cumbria (68)**' },
        { k: 'Inquiry', t: '**Casket Letters** shown; **no verdict (Jan 69)**' },
        { k: 'Plots', t: '**Norfolk match** exposed by **Dudley (Sep 69)**' },
      ],
      sections: [
        {
          h: '1 · ROYAL CLAIM — Legitimate Heir & Living Son',
          b: [
            '**Tudor blood:** Granddaughter of Henry VIII’s sister **Margaret Tudor**; widowed young in France, arriving in **Cumbria (May 1568)** aged 25.',
            '**Catholic champion:** Catholics rejecting Anne Boleyn’s marriage saw Mary as **England’s rightful queen already**.',
            '**Son James (Jun 1566):** Unmarried Elizabeth had zero heir; Mary offered a living Protestant-raised future line.',
          ],
        },
        {
          h: '2 · 1567–1569 — Scandal, Inquiry & Four Bad Choices',
          b: [
            '**Scottish fall:** Husband **Lord Darnley** killed at Kirk o’ Field (1567); Mary wed suspect **Bothwell**, abdicated at Lochleven & lost **Langside**.',
            '**York & Westminster Inquiry:** Regent Moray produced the **Casket Letters** (Mary called them forgeries); **Jan 1569 gave no verdict**.',
            '**4 bad options:** Restore (angers Scots), try (risks regicide), free abroad (invasion), or detain (draws English plots!).',
          ],
        },
        {
          h: '3 · COURT PLOTS — Norfolk Marriage & Spark',
          b: [
            '**Magnet for treason:** Held under house arrest in northern/Midland castles, Mary still smuggled notes to nobles.',
            '**Duke of Norfolk plan:** England’s senior noble planned to **marry Mary** and restore Catholicism with northern earls.',
            '**Dudley confessed (Sep 1569):** Norfolk sent to the Tower — panicked northern earls erupted in revolt two months later.',
          ],
        },
      ],
      chron: [['Jun 1566', 'Prince James born'], ['Feb 1567', 'Darnley murdered'], ['May 1568', 'Flees to Cumbria'], ['Oct 1568', 'York Inquiry opens'], ['Jan 1569', 'No verdict delivered'], ['Sep 1569', 'Norfolk arrested']],
      pov: [
        ['Elizabeth could not risk trying an anointed queen or freeing a Catholic rival straight to France.', 'No verdict kept Protestant Regent Moray friendly while holding Mary safely under guard.'],
        ['Mary demanded royal help against rebel lords and claimed the Casket Letters were forged.', 'Catholic nobles saw her bloodline as the surest way to restore the old faith peacefully.'],
      ],
      sig: [
        'Turned a distant Scottish dispute into **a daily succession crisis on English soil**.',
        'Directly sparked the **November 1569 Revolt of the Northern Earls** (→ VF p. 14 · KT 2.1 p. 15).',
      ],
      figures: [['Mary, Queen of Scots', 'Rival Tudor bloodline'], ['Lord Darnley', 'Killed Kirk o’ Field (67)'], ['Duke of Norfolk', 'Secret marriage plotter']],
      terms: [['Margaret Tudor', 'Mary’s Tudor link'], ['Casket Letters', 'Disputed murder notes'], ['Regent Moray', 'Protestant Scots ruler'], ['Abdication', 'Forced off Scottish throne'], ['House arrest', 'Guarded castle stay'], ['Regicide', 'Killing an anointed queen']],
      stats: [['25', 'Mary’s age in May 1568'], ['4', 'risky royal choices'], ['19 yrs', 'English captivity (68–87)']],
      studio: [
        ['1 · Sketch', 'pencil', '4 Bad Choices Box', 'Draw a 2×2 grid: **Restore · Try · Free Abroad · Detain** — write 1 risk in every box.', '**Check:** Zero safe move'],
        ['2 · Speak Aloud', 'speech', 'Why No Verdict (1569)?', 'Cover the page and explain aloud why **Jan 1569’s stalemate** actually helped Elizabeth short-term.', '**Include:** Moray & James'],
        ['3 · Link', 'scale', 'Norfolk → Northern Earls', 'Write 2 sentences linking **Dudley’s Sep 1569 confession** straight to the November rebellion.', '**Next:** Visual Focus (p. 14)'],
      ],
      mapRef: { num: 3, page: 14, isFocus: true, label: 'VF 2: Four Bad Options (1568–69)' },
      imgs: [{ src: 'images/eee/kt1/cameo_l4_mary_stuart_clouet_miniature.jpg', cap: '**Mary, Queen of Scots (Clouet miniature):** Rival Tudor bloodline & Catholic heir.' }],
    },

    // 5. KT 2.1 (p. 15 <-> Recall pp. 46–47)
    {
      id: 'lesson_2_1',
      ktNum: 2,
      ktCode: 'KT 2.1',
      title: 'Plots and Revolts at Home',
      dates: '1569–1587',
      hookQuestion: 'Why Execute Mary Stuart in 1587?',
      flow: [
        { k: '1569–70', t: '**Northern Earls** (**4,600 Durham; 450 hanged**) + **Papal Bull**' },
        { k: '1571–83', t: '**Ridolfi (71)**, **Throckmorton (83)** & **Walsingham spies**' },
        { k: '1584–86', t: '**Bond of Association** + **Babington beer-barrel sting**' },
        { k: 'Feb 1587', t: '**Mary beheaded (8 Feb)** — claim left to **Philip II**' },
      ],
      sections: [
        {
          h: '1 · 1569–1570 — Northern Earls & Papal Bull',
          b: [
            '**Revolt (Nov 1569):** **Northumberland & Westmorland** led **4,600 men** to Durham Mass & seized **Hartlepool**; no Spanish ships landed.',
            '**Harsh warning:** Earls fled; **~450 rebels hanged**; Council of North strengthened under Puritans.',
            '**Papal Bull (Feb 1570):** **Pope Pius V** excommunicated Elizabeth, encouraging Catholics to disobey — sparking the **1571 Treasons Act**.',
          ],
        },
        {
          h: '2 · 1571–1585 — Ridolfi, Throckmorton & Spies',
          b: [
            '**Ridolfi (1571):** Banker planned Spanish invasion & Mary–Norfolk match; **Norfolk executed (1572)**. **1581** fines jumped to **£20/month** vs Jesuits.',
            '**Throckmorton (1583):** French Guise landing funded via envoy **Mendoza** (expelled).',
            '**Walsingham & 1584 law:** Paid spy network read cipher mail; **Bond of Association (1584 / Act 1585)** mandated death for anyone backed by plots.',
          ],
        },
        {
          h: '3 · 1586–1587 — Babington Trap & Execution',
          b: [
            '**Beer-barrel sting:** **Gilbert Gifford** passed **Anthony Babington’s** letters (6 killers, 60k troops) straight to **Walsingham**.',
            '**Cipher cracked (Jul 1586):** **Thomas Phelippes** decoded Mary’s reply approving murder, adding a forged postscript asking the six names.',
            '**Fotheringhay (8 Feb 1587):** After 4 months’ hesitation, councillors sent the signed warrant. **James VI stayed calm**; Mary willed her claim to **Philip II**.',
          ],
        },
      ],
      chron: [['Nov 1569', 'Northern Earls revolt'], ['Feb 1570', 'Papal Bull (Pius V)'], ['1571 / 72', 'Ridolfi; Norfolk died'], ['1583', 'Throckmorton Plot'], ['1584 / 85', 'Bond / Safety Act'], ['8 Feb 87', 'Mary beheaded']],
      pov: [
        ['After the 1570 Bull and three foreign-backed plots, MPs saw Mary’s death as vital to save Protestant England.', 'Walsingham’s spies prevented assassination without launching a bloody general Catholic purge.'],
        ['Northern earls fought for both the Latin Mass and lost local feudal lands and honour.', 'Catholic Europe viewed Mary’s 1587 beheading as murdering an anointed martyr queen.'],
      ],
      sig: [
        '**Ended domestic plots** to crown Mary — yet gave **Philip II** a final moral trigger for **1588**.',
        'Shows how **spies + statute law (1584–85)** turned treason fear into legal certainty (→ VF p. 16 · DD p. 17).',
      ],
      figures: [['Francis Walsingham', 'Spymaster & cipher boss'], ['Thomas Phelippes', 'Cracked Babington code'], ['Anthony Babington', '1586 assassination plotter']],
      terms: [['Papal Bull', '1570 order to disobey'], ['Jesuits', 'Secret Catholic priests'], ['Cipher', 'Coded secret letters'], ['Bond of Association', '1584 death-trap pledge'], ['Double agent', 'Spy working both sides'], ['Fotheringhay', '1587 execution castle']],
      stats: [['4,600', 'Durham rebels (1569)'], ['£20/m', '1581 recusancy fine'], ['8 Feb 87', 'Mary executed']],
      studio: [
        ['1 · Sketch', 'pencil', '71 · 83 · 86 Triangle', 'Write **Ridolfi (71) · Throckmorton (83) · Babington (86)** with 1 foreign backer & 1 outcome each.', '**Check:** 1584/85 law'],
        ['2 · Speak Aloud', 'speech', 'Why Wait Until 1587?', 'Explain aloud why Elizabeth spared Mary in **1569, 1571 & 1583** yet signed in **1586–87**.', '**Include:** Cipher proof'],
        ['3 · Judge', 'scale', 'Biggest Consequence?', 'Write 2 sentences weighing **ending home plots** vs **provoking Spain’s Armada**.', '**Next:** Visual Focus (p. 16)'],
      ],
      mapRef: { num: 4, page: 16, isFocus: true, label: 'VF 3: Why 1569 Revolt Failed' },
      imgs: [{ src: 'images/eee/kt2/pope_pius_v_passarotti_walters.jpg', cap: '**Pope Pius V (1570):** His Papal Bull *Regnans in Excelsis* raised Catholic treason fear.' }],
    },

    // 6. KT 2.2 (p. 18 <-> Recall pp. 48–49)
    {
      id: 'lesson_2_2',
      ktNum: 2,
      ktCode: 'KT 2.2',
      title: 'Relations with Spain & Privateering',
      dates: '1569–1585',
      hookQuestion: 'Why Did Spain Turn Into an Enemy?',
      flow: [
        { k: 'Low Co.', t: '**Antwerp** + **quiet loans** + **Sea Beggars (1572)**' },
        { k: 'Raiders', t: '**San Juan de Ulúa (68)** → **Golden Hind (£400k)**' },
        { k: 'Insult', t: '**Drake knighted at Deptford (1581)**' },
        { k: '1580–85', t: '**Portugal (80)**, **Orange killed (84)** & **Antwerp falls (85)**' },
      ],
      sections: [
        {
          h: '1 · POLITICS & FAITH — Netherlands Flashpoint',
          b: [
            '**Philip II’s reach:** Catholic Spain ruled the **Spanish Netherlands** opposite Kent, including **Antwerp** (buying most English cloth).',
            '**Quiet aid & Ghent (1576):** After the **Spanish Fury**, the **Pacification of Ghent (1576)** briefly united Dutch provinces; Elizabeth sent secret loans.',
            '**Sea Beggars (1572):** Expelled from English ports to calm Spain, Dutch ships seized Brielle instead — widening the revolt.',
          ],
        },
        {
          h: '2 · COMMERCIAL RIVALRY — Drake & Privateering',
          b: [
            '**1568 ambush:** Spain banned unlicensed trade in the Americas and ambushed **Hawkins & Drake** at **San Juan de Ulúa**.',
            '**Panama & Pacific raids:** Drake robbed silver mule trains, then sailed the ***Golden Hind*** (**1577–80**), seizing **£400,000** in Spanish treasure.',
            '**Deptford knighthood (1581):** Ignoring Philip’s demand to hang a “pirate”, Elizabeth knighted Drake publicly — a **direct personal insult**.',
          ],
        },
        {
          h: '3 · 1580–1585 — Diplomacy Collapses',
          b: [
            '**Portugal seized (1580):** Gave Philip II Lisbon’s deep Atlantic harbour and ocean-going galleons.',
            '**William of Orange killed (1584):** Left Dutch rebels leaderless just as the **Duke of Parma** pushed north.',
            '**Antwerp & Joinville (1584–85):** **Treaty of Joinville (Dec 1584)** allied France & Spain against Protestants as **Antwerp fell** opposite Kent.',
          ],
        },
      ],
      chron: [['1568', 'San Juan de Ulúa'], ['1572', 'Sea Beggars expelled'], ['1577–80', 'Golden Hind voyage'], ['1580', 'Philip takes Portugal'], ['1581', 'Drake knighted'], ['1584–85', 'Orange / Antwerp']],
      pov: [
        ['Saw privateers as breaking Spain’s unfair New World monopoly while defending Dutch Protestant neighbours.', 'Quietly pocketed royal shares of Drake’s silver to pay down debts without raising heavy taxes.'],
        ['Viewed English aid to rebels as backing heresy inside sovereign Spanish lands.', 'Saw Drake’s 1581 knighthood as royal blessing for theft on Spain’s lifeline silver fleets.'],
      ],
      sig: [
        'Merged **religious, political & commercial clashes** into personal royal hostility between Elizabeth and Philip.',
        'Losing **Antwerp (1585)** forced Elizabeth to choose between **abandoning the Dutch or open war** (→ KT 2.3 p. 19).',
      ],
      figures: [['King Philip II', 'Ruler of Spain & Flanders'], ['Francis Drake', '£400k plunder; knighted 81'], ['William of Orange', 'Dutch leader killed 1584']],
      terms: [['Privateer', 'Licensed ship raider'], ['Sea Beggars', 'Dutch rebel privateers'], ['New World', 'Spanish Americas'], ['Antwerp', 'Main cloth export port'], ['Golden Hind', 'Drake’s 1577–80 ship'], ['San Juan de Ulúa', '1568 ambush site']],
      stats: [['£400k', 'Drake’s 1580 plunder'], ['1580', 'Portugal joined Spain'], ['1581', 'Drake knighted']],
      studio: [
        ['1 · Sketch', 'pencil', '3-Strand Rivalry Braid', 'Label 3 ribbons: **Political · Religious · Commercial** — add 2 exact 1569–85 facts on each.', '**Check:** Lisbon & Antwerp'],
        ['2 · Speak Aloud', 'speech', 'Why 1581 Insulted Philip', 'Explain aloud why knighting Drake aboard *Golden Hind* mattered more than secret loans alone.', '**Include:** £400k silver'],
        ['3 · Judge', 'scale', 'Top Cause of Rift?', 'Write 2 sentences judging **privateering** vs **Antwerp / Netherlands** across 1569–85.', '**Next:** KT 2.3 (p. 19)'],
      ],
      imgs: [{ src: 'images/eee/kt1/antwerp_bourse_1531_borcht.jpg', cap: '**Antwerp Bourse:** Hub of England’s vital woollen cloth trade under Spanish rule.' }],
    },

    // 7. KT 2.3 (p. 19 <-> Recall pp. 50–51)
    {
      id: 'lesson_2_3',
      ktNum: 2,
      ktCode: 'KT 2.3',
      title: 'Outbreak of War with Spain & Cadiz',
      dates: '1585–1588',
      hookQuestion: 'Why Did Open War Break Out by 1588?',
      flow: [
        { k: 'Aug 1585', t: '**Treaty of Nonsuch**: **7,400 troops** sent to Dutch' },
        { k: 'Jan 1586', t: '**Robert Dudley** named **Governor-General**' },
        { k: '1586–87', t: 'Pay rows yet English hold **Ostend** port' },
        { k: 'Apr 1587', t: '**Cadiz Raid**: **~30 ships burned**; **1-year delay**' },
      ],
      sections: [
        {
          h: '1 · AUG 1585 — Treaty of Nonsuch Trigger',
          b: [
            '**End of shadow war:** After Antwerp fell to Parma, Elizabeth signed the **Treaty of Nonsuch (Aug 1585)** directly backing Dutch rebels.',
            '**7,400 soldiers:** Paid for an open English army led by court favourite **Robert Dudley, Earl of Leicester**.',
            '**Philip’s response:** Following his May 1585 seizure of English merchant ships, Philip treated Nonsuch as open war and began preparing the Armada.',
          ],
        },
        {
          h: '2 · 1586–1587 — Actions of Robert Dudley',
          b: [
            '**Governor-General (1586):** Dudley accepted the Dutch title without royal consent — **infuriating Elizabeth** (who wanted peace talks) and provoking Philip.',
            '**Split aims & setbacks:** Unpaid troops clashed at **Zutphen (1586)**; **Deventer** was betrayed, yet garrisons held **Ostend** launch port.',
            '**Strategic win:** Before resigning in **1587**, English garrisons held deep-water **Ostend**, denying Parma a key Armada launch port.',
          ],
        },
        {
          h: '3 · APR 1587 — Drake’s Raid on Cadiz',
          b: [
            '**“Singeing the King’s beard”:** Drake hit Spain’s home port for **three days**, sinking/burning **~30 ships** before seizing the rich Portuguese carrack ***São Filipe***.',
            '**Barrel wood lost:** Burned seasoned oak staves, forcing Spain to use **green oak barrels** that leaked and rotted Armada food at sea.',
            '**Bought 12 months:** Pushed the Armada from 1587 into July 1588 while England built fast ships and manned coastal forts.',
          ],
        },
      ],
      chron: [['Aug 1585', 'Treaty of Nonsuch'], ['Late 1585', '7,400 sail to Flanders'], ['Jan 1586', 'Dudley Governor-General'], ['1586–87', 'Ostend held vs Parma'], ['Apr 1587', 'Drake raids Cadiz'], ['Late 1587', 'Dudley resigns']],
      pov: [
        ['Saw Nonsuch as reluctant self-defence: stopping Spain’s army from controlling ports facing Kent.', 'Celebrated Cadiz as bold naval action buying England one priceless extra year.'],
        ['Treated Nonsuch as open aggression by a Protestant queen supporting royal rebels.', 'Viewed Dudley’s Governor-General title and Cadiz destruction as unforgivable insults.'],
      ],
      sig: [
        '**Nonsuch (1585)** crossed the point of no return into open war; **Cadiz (1587)** crippled Spain’s schedule.',
        'Holding **Ostend** and delaying invasion until **1588** shaped the exact Armada showdown (→ VF p. 20 · KT 2.4 p. 21).',
      ],
      figures: [['Robert Dudley', 'Led 7,400; Governor-General'], ['Francis Drake', 'Cadiz raid (Apr 1587)'], ['Duke of Parma', 'Won Antwerp (1585)']],
      terms: [['Treaty of Nonsuch', 'Aug 1585 Anglo-Dutch pact'], ['Governor-General', 'Dudley’s 1586 Dutch title'], ['Ostend', 'Deep port held vs Spain'], ['Cadiz', '1587 raid harbour'], ['Barrel wood', 'Oak staves for rations'], ['Privateer raid', 'Pre-emptive fleet strike']],
      stats: [['7,400', 'English soldiers sent'], ['~30', 'ships hit at Cadiz'], ['1 yr', 'Armada delay gained']],
      studio: [
        ['1 · Sketch', 'pencil', 'Spark vs Escalation Line', 'Draw **1585 Nonsuch → 1586 Dudley → Apr 1587 Cadiz** — circle which *started* open war.', '**Check:** Aug 1585!'],
        ['2 · Speak Aloud', 'speech', 'How Cadiz Won Time', 'Explain aloud in 25 seconds how **green oak barrels + 12 extra months** hurt Spain in 1588.', '**Include:** ~30 ships'],
        ['3 · Judge', 'scale', 'Did Dudley Fail Totally?', 'Write 2 balanced sentences weighing **pay rows & resignation** against **holding Ostend**.', '**Next:** VF 4 (p. 20)'],
      ],
      imgs: [{ src: 'images/eee/kt2/vroom_dutch_revolt_spanish_galleys_banner.jpg', cap: '**Dutch Revolt at Sea:** Naval warfare off the Flemish coast dragging England into war.' }],
    },

    // 8. KT 2.4 (p. 21 <-> Recall pp. 52–53)
    {
      id: 'lesson_2_4',
      ktNum: 2,
      ktCode: 'KT 2.4',
      title: 'The Spanish Armada',
      dates: '1588',
      hookQuestion: 'Why Did the Armada Fail in 1588?',
      flow: [
        { k: 'Plan', t: '**130 ships, 30k men**; **no deep port** for Parma (**27k**)' },
        { k: 'Channel', t: '**Crescent** intact past Plymouth & Wight' },
        { k: '7–8 Aug', t: '**8 Calais fireships** + **Gravelines culverins**' },
        { k: 'Retreat', t: '**Atlantic gales** wreck **25+ off Ireland**; **~67 home**' },
      ],
      sections: [
        {
          h: '1 · SPANISH PLAN — Ambitious Yet Fragile',
          b: [
            '**The link-up:** **Duke of Medina Sidonia** (seasick, non-sailor) led **130 ships (~30,000 men)** from Lisbon to escort **Parma’s 27,000 Flanders troops** to Kent.',
            '**Fatal flaw:** Dutch warships blockaded shallow Flemish creeks; Parma lacked a **deep-water port** for Spanish galleons.',
            '**Early Channel (late Jul):** Spain held its tight defensive **crescent** despite long-range English skirmishing.',
          ],
        },
        {
          h: '2 · 7–8 AUG — Fireships & Gravelines Victory',
          b: [
            '**Calais fireships (midnight, 7 Aug):** Howard & Drake sent **8 blazing vessels**; panicked crews cut anchor cables, shattering the crescent.',
            '**Battle of Gravelines (8 Aug):** **Race-built galleons** fired bronze **culverins** on compact **4-wheel carriages**, reloading fast from safe range.',
            '**Blow dealt:** 8 hours of broadsides battered/sank **5+ Spanish warships**, killed **1,000+ men**, and drove Spain north past Parma.',
          ],
        },
        {
          h: '3 · STORMS & AFTERMATH — Protestant Wind?',
          b: [
            '**No way back:** South-west gales blocked the Channel; short of food (rotten green-oak casks) & anchors, Spain fled round **Scotland & Ireland**.',
            '**Heavy wrecks:** Wild storms smashed **25+ ships off Ireland**; barely **67 ships** limped back to Spain.',
            '**Tilbury (19 Aug):** Elizabeth rallied 4,000 soldiers (*“heart and stomach of a king”*); medals declared *“God blew, and they were scattered”*.',
          ],
        },
      ],
      chron: [['May 1588', 'Leaves Lisbon (130)'], ['29 Jul 88', 'Spotted off Lizard'], ['7 Aug 88', '8 Calais fireships'], ['8 Aug 88', 'Gravelines (8-hr fight)'], ['19 Aug 88', 'Tilbury speech'], ['Sep 1588', '~67 ships reach Spain']],
      pov: [
        ['Elizabeth’s propaganda credited divine favour (“Protestant Wind”) while praising Howard, Drake & Hawkins.', 'Naval victory proved England’s race-built ships and flexible captains outperformed rigid royal orders.'],
        ['Spanish commanders blamed Atlantic gales, poor charts, rotten Cadiz barrels & impossible Flemish timing.', 'Medina Sidonia stressed he had warned Philip II beforehand that he lacked naval experience.'],
      ],
      sig: [
        'Proved **fireships & fast guns broke Spain’s crescent first** — storms turned tactical defeat into disaster.',
        'Secured **England’s Protestant throne** and naval pride, though war with Spain continued past 1588 (→ Map 3 p. 22 · DD p. 23).',
      ],
      figures: [['Medina Sidonia', 'Seasick Armada leader'], ['Lord Howard', 'English High Admiral'], ['John Hawkins', 'Race-built ship builder']],
      terms: [['Crescent', 'Defensive half-moon'], ['Fireships', '8 burning Calais craft'], ['Culverin', 'Long-range bronze gun'], ['4-wheel cart', 'Fast-reload carriage'], ['Gravelines', '8 Aug Channel battle'], ['Protestant Wind', 'Decisive Aug–Sep gales']],
      stats: [['130', 'Spanish ships sailed'], ['1,000+', 'killed at Gravelines'], ['~67', 'ships limped home']],
      studio: [
        ['1 · Sketch', 'pencil', 'Channel Crescent → Break', 'Sketch **Plymouth → Calais (7 Aug fireships) → Gravelines (8th) → Scotland/Ireland**.', '**Check:** Parma blocked!'],
        ['2 · Speak Aloud', 'speech', 'Rank 3 Reasons (1588)', 'Speak aloud ranking **(1) English tactics/ships, (2) Flawed plan & (3) Weather** with 1 fact each.', '**Tip:** Avoid “only wind”'],
        ['3 · Recall', 'scale', 'Tilbury Quote & Medal', 'Write the exact motto on the **1588 medal** and explain why Elizabeth praised God & troops.', '**Next:** Map 3 (p. 22)'],
      ],
      mapRef: { num: 3, page: 22, label: 'Armada Campaign & Retreat (1588)' },
      imgs: [{ src: 'images/eee/kt2/wieringen_spanish_armada_banner.jpg', cap: '**Armada in the Channel (Wieringen):** English broadsides harassing Spain’s crescent.' }],
    },

    // 9. KT 3.1 (p. 24 <-> Recall pp. 54–55)
    {
      id: 'lesson_3_1',
      ktNum: 3,
      ktCode: 'KT 3.1',
      title: 'Education, Pastimes & Theatre',
      dates: '1558–1588',
      hookQuestion: 'Education & Leisure: Change or Same?',
      flow: [
        { k: 'Home', t: '**Noble tutors (Ascham)**; **hornbooks** in petty/dame' },
        { k: 'Schools', t: '**70+ grammar schools** + **Emmanuel College (1584)**' },
        { k: 'Stages', t: '**1572 licence** → **The Theatre (1576)**, **1d pit**' },
        { k: 'Limits', t: '**30% M / 10% W** literate; **rank-divided sports**' },
      ],
      sections: [
        {
          h: '1 · EDUCATION — Home Tutors, Schools & Universities',
          b: [
            '**Rich home tutoring:** Nobles hired private tutors (e.g. **Roger Ascham**); boys learned Latin & riding, girls estate care & music.',
            '**Petty, dame & grammar:** Town children used wooden **hornbooks**; **70+ new grammar schools** opened (6am–5pm Latin, Greek & archery).',
            '**Higher study & literacy:** **Emmanuel College, Cambridge (1584)** trained preachers; gentry studied law at **Inns of Court**. Yet barely **30% men & 10% women** could read/write.',
          ],
        },
        {
          h: '2 · THEATRE — London’s First Commercial Playhouses',
          b: [
            '**1572 licensing:** Actors needed noble patrons (e.g. Leicester’s Men), pushing troupes from inn yards into fixed venues.',
            '**Playhouses (1576–87):** James Burbage opened ***The Theatre* (1576)** outside City control, followed by ***The Curtain* (1577)** & Philip Henslowe’s ***The Rose* (1587)**.',
            '**Mixed ~2,000 crowds:** Groundlings stood in the open pit for **1d**; wealthy paid extra for roofed galleries. Puritans feared plague & sin, yet Elizabeth backed plays.',
          ],
        },
        {
          h: '3 · SPORT & PASTIMES — Wealth Divided Play',
          b: [
            '**Nobles & gentry:** Deer hunting in private parks, hawking, real (indoor) tennis & fencing kept elite privileges alive.',
            '**Working folk:** Rough village **football** (pig-bladder ball, few rules), wrestling & archery on Sundays/feast days.',
            '**Shared blood sports:** Bear-baiting, bull-baiting & cockfighting drew rich and poor gamblers side by side.',
          ],
        },
      ],
      chron: [['1560s–70s', '70+ grammar schools'], ['1572', 'Actor licensing Act'], ['1576', 'The Theatre opened'], ['1577', 'The Curtain opened'], ['1584', 'Emmanuel College'], ['1587', 'The Rose opened']],
      pov: [
        ['Elizabeth & merchants saw new grammar schools and theatres as proud signs of English learning & trade.', 'Workers gained cheap 1d afternoon entertainment alongside nobles watching from galleries.'],
        ['Puritans condemned theatres for spreading plague, pickpocketing, swearing & Sunday laziness.', 'Farm labourers’ children worked fields from age six — rarely seeing schools or London stages.'],
      ],
      sig: [
        'Showed **sharp urban change** (70+ schools, commercial playhouses) resting atop **unchanged Tudor rank**.',
        'Strictly cite **1576, 1577 & 1587 theatres** — never post-1588 Bankside buildings (→ VF 5 p. 25).',
      ],
      figures: [['Roger Ascham', 'Elizabeth’s home tutor'], ['James Burbage', 'Built The Theatre (1576)'], ['Bess of Hardwick', 'Tudor noble patron']],
      terms: [['Hornbook', 'Horn-covered letter board'], ['Grammar school', '6am–5pm boys’ school'], ['Inns of Court', 'London law colleges'], ['Groundlings', '1d pit spectators'], ['Real tennis', 'Indoor noble sport'], ['Bear-baiting', 'Shared blood pastime']],
      stats: [['70+', 'new grammar schools'], ['30%/10%', 'male / female literacy'], ['2,000', 'playhouse capacity']],
      studio: [
        ['1 · Sketch', 'pencil', 'Change vs Continuity T', 'Left: **70+ schools · The Theatre (76) · 1d pit**. Right: **30%/10% · field work · hunting**.', '**Check:** Rank stayed'],
        ['2 · Speak Aloud', 'speech', 'Puritans vs Queen', 'Give 2 reasons aloud why **Puritans hated playhouses** and 1 reason **they stayed open**.', '**Include:** Plague & patron'],
        ['3 · Judge', 'scale', 'Did Most Lives Change?', 'Write 2 balanced sentences judging whether **townsfolk** or **rural poor** felt change.', '**Next:** VF 5 (p. 25)'],
      ],
      mapRef: { isFocus: true, page: 25, label: 'VF 5: Schooling & London Stages' },
      imgs: [{ src: 'images/eee/kt3/eee_l9_cameo_bess_of_hardwick_npg203.jpg', cap: '**Bess of Hardwick:** Wealthy noblewoman showcasing Tudor rank & patronage.' }],
    },

    // 10. KT 3.2 (p. 26 <-> Recall pp. 56–57)
    {
      id: 'lesson_3_2',
      ktNum: 3,
      ktCode: 'KT 3.2',
      title: 'The ‘Problem’ of the Poor & Vagabondage',
      dates: '1558–1588',
      hookQuestion: 'Poor Laws 1558–88: Change or Same?',
      flow: [
        { k: 'Causes', t: '**Pop 3→4m**, harvests, **enclosure** & **rack-renting**' },
        { k: 'Fear', t: '**No police**; pamphlets feared **vagabond gangs**' },
        { k: '1563–72', t: '**Wage cap**, **ear-boring** & **weekly poor rate**' },
        { k: '1576', t: '**Raw wool/flax work** + **Houses of Correction**' },
      ],
      sections: [
        {
          h: '1 · WHY POVERTY ROSE — Economy, Not Laziness',
          b: [
            '**Inflation (Price Rise):** Population rose **3m→4m**; wet **1570s harvests** & coin debasement drove food prices sharply up.',
            '**Enclosure & cloth (80%+):** Landlords fenced shared fields for **sheep** (needing 1/10th as many workers); Antwerp embargoes threw weavers out of jobs.',
            '**Squeezed tenants:** **1563 Statute of Artificers** capped wages while landlords hiked rents (**rack-renting**).',
          ],
        },
        {
          h: '2 · ATTITUDES — Impotent vs Idle Poor',
          b: [
            '**Two strict groups:** Widows, elderly & sick = **“impotent” (deserving)**; fit travelling beggars = **“idle” (undeserving)** rogues.',
            '**Fear without police:** After the **1569 northern revolt**, JPs feared roving gangs carried crime, plague & treason.',
            '**Harsh 1572 penalties:** Fit vagabonds over 14 were **whipped & bored through the ear** — repeat offenders risked **execution**.',
          ],
        },
        {
          h: '3 · CHANGING POLICIES — 1563, 1572 & 1576 Laws',
          b: [
            '**1563 Artificers:** Jailed anyone refusing parish poor-rate contributions alongside capping workers’ wages.',
            '**1572 Vagabonds Act:** Built JP **parish registers** & compulsory **weekly poor-rate tax** — admitting voluntary charity had failed.',
            '**1576 Poor Relief Act:** Funded raw **wool, hemp, flax & iron** for paid parish work; refusers sent to **Houses of Correction (Bridewells)**.',
          ],
        },
      ],
      chron: [['1558–88', 'Pop. 3m → ~4m'], ['1563', 'Statute of Artificers'], ['1568', 'Antwerp trade shut'], ['1570s', 'Wet bad harvests'], ['1572', 'Vagabonds Act'], ['1576', 'Poor Relief Act']],
      pov: [
        ['1572 taxation and 1576 paid work marked a real shift towards admitting willing workers faced unemployment.', 'Parishes still cared for neighbours while protecting stretched local taxes from outsiders.'],
        ['Wealthy JPs kept brutal whipping/ear-boring fearing roaming vagabonds sparked theft or rebellion.', 'Printed pamphlets painted wandering labourers as clever tricksters rather than jobless victims.'],
      ],
      sig: [
        'Proves attitudes moved from **pure charity & punishment** towards **compulsory local taxation & work relief**.',
        'Stop strictly at **1563, 1572 & 1576** — **zero post-1588 Poor Law drift** (→ DD 3 p. 27).',
      ],
      figures: [['Unpaid JPs', 'Kept registers & tax'], ['Upright Men', 'Feared beggar stereotype'], ['Town Councils', 'Norwich / Ipswich trials']],
      terms: [['Enclosure', 'Fencing fields for sheep'], ['Rack-renting', 'Steeply hiking rents'], ['Vagabondage', 'Roving unlicensed begging'], ['Impotent poor', 'Sick/elderly deserving'], ['Poor rate', 'Weekly local tax (1572)'], ['Bridewell', 'House of Correction']],
      stats: [['3m→4m', 'English population rise'], ['80%+', 'wool cloth exports'], ['1576', 'work-relief law passed']],
      studio: [
        ['1 · Sketch', 'pencil', '3-Law Timeline (63·72·76)', 'Draw 3 boxes: **1563 (wages/jail) · 1572 (whip + tax) · 1576 (wool + Bridewell)**.', '**Rule:** Zero post-1588!'],
        ['2 · Speak Aloud', 'speech', 'Punish vs Help Balance', 'Explain aloud in 25 seconds why **1572 was BOTH harsh AND caring** in the same law.', '**Include:** Ear-boring + tax'],
        ['3 · Judge', 'scale', 'Biggest Poverty Driver?', 'Write 2 sentences weighing **population/harvests** against **enclosure & cloth slumps**.', '**Next:** DD 3 (p. 27)'],
      ],
      imgs: [{ src: 'images/eee/kt3/eee_l10_banner_bruegel_harvesters_1565.jpg', cap: '**The Harvesters (Bruegel, 1565):** Farm labour vulnerable to wet harvests & enclosures.' }],
    },

    // 11. KT 3.3 (p. 28 <-> Recall pp. 58–59)
    {
      id: 'lesson_3_3',
      ktNum: 3,
      ktCode: 'KT 3.3',
      title: 'Exploration & Voyages of Discovery',
      dates: '1558–1588',
      hookQuestion: 'Why Did Voyages Matter So Much?',
      flow: [
        { k: 'Tech', t: '**Astrolabe**, **Mercator (1569)** & **race-built galleons**' },
        { k: 'Trade', t: '**Antwerp shut** → **joint-stock** & **Hawkins slaving**' },
        { k: '1577–80', t: '**Drake’s globe**: ***Cacafuego*** & **Nova Albion**' },
        { k: 'Impact', t: '**£400k silver**, **4,700% return** & **Spain enraged**' },
      ],
      sections: [
        {
          h: '1 · NAVIGATION & SHIPS — Tech Made Oceans Safe',
          b: [
            '**Tools & manuals:** **Printing press** spread *Art of Navigation* (**1561**), brass **astrolabes**, quadrants, **log-and-line** & **Mercator’s 1569 map**.',
            '**Race-built galleons:** **John Hawkins** designed sleek, low-hulled ships with triangular **lateen sails**, bigger holds & bronze **culverins**.',
            '**Dual payoff:** Built for distant trade & exploration — and decisive against the **1588 Spanish Armada**.',
          ],
        },
        {
          h: '2 · MOTIVES & FINANCE — Trade, Investors & the Slave Trade',
          b: [
            '**Blocked wool sales:** Spanish embargoes shutting **Antwerp** forced merchants to seek new Asian spices, silks & American buyers.',
            '**Joint-stock companies:** Investors pooled cash to share high voyage costs and cut personal loss if ships sank.',
            '**Brutal 1560s slaving:** **John Hawkins** launched England’s first **transatlantic slave voyages**, capturing enslaved Africans to trade for silver & hides.',
          ],
        },
        {
          h: '3 · 1577–1580 — Drake’s Circumnavigation',
          b: [
            '**5 ships → 1:** Sailed Dec 1577; Magellan storms left ***Golden Hind*** raiding **unguarded** Spanish Pacific ports.',
            '**Plunder & claims:** Took silver galleon ***Cacafuego*** (Mar 1579), claimed **Nova Albion** (California), signed a **Ternate** clove treaty.',
            '**Sep 1580 return:** Brought **£400,000 silver** (**4,700% return**!), cleared royal debt & earned **1581 knighthood** — speeding war with Spain.',
          ],
        },
      ],
      chron: [['1561', 'Navigation manual'], ['1562–67', 'Hawkins slave trips'], ['1569', 'Mercator world map'], ['Dec 1577', 'Drake sails (5 ships)'], ['Mar 1579', 'Cacafuego seized'], ['Sep 1580', '£400k return']],
      pov: [
        ['Elizabeth & backers celebrated £400k treasure, Ternate spice trade, global charts & proud national prestige.', 'Mercator maps and race-built galleons turned a coastal island into an oceanic sea power.'],
        ['Spain viewed Drake’s raids as piracy attacking lawful royal ships and trade licences.', 'West African communities suffered brutal human theft through Hawkins’s 1560s slave voyages.'],
      ],
      sig: [
        'Blended **economic need (trade)**, **enabling tech (ships/maps)** & **plunder/prestige (Drake)**.',
        'Directly upgraded **England’s 1588 fleet** and worsened Anglo-Spanish anger (→ Map 4 p. 29).', 'Pairs with **KT 2.2/2.4** — Drake’s 1577–80 plunder & **1581 knighthood** helped trigger Spanish war.',
      ],
      figures: [['Francis Drake', 'Circumnavigated 1577–80'], ['John Hawkins', 'Galleons & 1560s slaving'], ['Gerardus Mercator', '1569 flat compass map']],
      terms: [['Astrolabe', 'Measures noon sun latitude'], ['Mercator map', '1569 straight-line chart'], ['Lateen sail', 'Steers closer to wind'], ['Joint-stock', 'Shared-risk investor firm'], ['Circumnavigation', 'Sailing around the globe'], ['Nova Albion', '1579 California claim']],
      stats: [['£400k', 'Drake plunder (1580)'], ['4,700%', 'investor return rate'], ['1569', 'Mercator map year']],
      studio: [
        ['1 · Sketch', 'pencil', 'Tech vs Trade Triad', 'Draw a triangle: **Tech (Astrolabe/Mercator/Galleons) · Trade (Antwerp/Joint-Stock) · Plunder (Drake)**.', '**Check:** 1560s slaving'],
        ['2 · Speak Aloud', 'speech', 'Why 1577–80 Mattered', 'Say aloud **3 concrete impacts** of Drake returning in September 1580.', '**Include:** Debt · maps · war'],
        ['3 · Judge', 'scale', 'Motive vs Enabler', 'Write 2 sentences separating **why** voyages sailed (trade/profit) from **how** (tech).', '**Next:** Map 4 (p. 29)'],
      ],
      mapRef: { num: 4, page: 29, label: 'Drake’s Circumnavigation (1577–80)' },
      imgs: [{ src: 'images/eee/kt3/eee_l11_banner_vroom_galleons_1600.jpg', cap: '**Race-Built Galleons:** Low, agile hulls built for both open oceans and 1588 broadsides.' }],
    },

    // 12. KT 3.4 (p. 30 <-> Recall pp. 60–61)
    {
      id: 'lesson_3_4',
      ktNum: 3,
      ktCode: 'KT 3.4',
      title: 'Attempted Colonisation of Virginia',
      dates: '1584–1588',
      hookQuestion: 'Why Did Raleigh’s Colonies Fail?',
      flow: [
        { k: '1584', t: '**Raleigh patent**; **Manteo & Wanchese** → London' },
        { k: '1585', t: '**108 men**, **few farmers**; ***The Tiger*** **ruins seed**' },
        { k: '1585–86', t: '**Aquascogoc burned**, **Wingina killed** → **Drake rescue**' },
        { k: '1587–90', t: '**115 settlers (incl. families)**; **Armada delay** → **“CROATOAN”**' },
      ],
      sections: [
        {
          h: '1 · 1584–1585 — Raleigh’s Motives & Wrong Recruits',
          b: [
            '**1584 patent:** **Sir Walter Raleigh** sought **raiding bases vs Spain**, gold, timber & cloth markets (named *Virginia* after Elizabeth).',
            '**Scouts & hosts:** **Manteo & Wanchese** visited London, teaching Algonquian to scientist **Thomas Harriot** & artist **John White**.',
            '**Poor 1585 team:** **Sir Richard Grenville** commanded **7 ships** (**108 men**, few farmers) & feuded with military governor **Ralph Lane**.',
          ],
        },
        {
          h: '2 · 1585–1586 — Food Loss & Violence Ended 1585',
          b: [
            '***The Tiger* disaster:** Flagship hit an Outer Banks sandbar, soaking vital **seed corn, salt & gunpowder**; spring sowing was missed.',
            '**Breakdown of trust:** **Grenville burned Aquascogoc** (Jul 1585) over one silver cup; drought & European germs devastated local villages.',
            '**Wingina killed (1 Jun 1586):** When **Chief Wingina** halted corn sales, Lane killed him. Starving settlers fled aboard **Drake’s ships** days later.',
          ],
        },
        {
          h: '3 · 1587–1590 — Lost Colony & Armada Delay',
          b: [
            '**Second bid (May 1587):** Raleigh sent **115 settlers (incl. families)** under **John White**; **Virginia Dare** (first English child in Americas) born **18 Aug 1587**.',
            '**Armada block:** White returned to England for supplies, trapped three years as **every ship defended against 1588 Spain**.',
            '**1590 coda:** Empty huts left only **“CROATOAN”** carved on a post — England built zero lasting colony until after Elizabeth’s reign.',
          ],
        },
      ],
      chron: [['Mar 1584', 'Raleigh royal patent'], ['Apr 1585', '108 men sail late'], ['Jul 1585', 'Aquascogoc burned'], ['1 Jun 86', 'Chief Wingina killed'], ['May 1587', '115 settlers land'], ['Aug 1590', 'CROATOAN found']],
      pov: [
        ['Raleigh’s backers hoped privateering bases and raw materials would rival Spain’s empire cheaply.', 'Colonists blamed storms, sandbars & hostile hosts while ignoring their own late sailing and raids.'],
        ['Secotan villages farmed rich maize & fish; they welcomed trade until violence & germs broke trust.', 'Chief Wingina halted food sales to defend his people during the harsh 1586 drought.'],
      ],
      sig: [
        'Proves failure came from **planning flaws, ruined seed, wrong recruits & violence** — not barren land.',
        'Shows how the **1588 Spanish Armada** directly doomed the 1587 family settlement (→ VF 6 p. 31 · VF 7 p. 32).',
      ],
      figures: [['Walter Raleigh', '1584 Virginia patent'], ['Chief Wingina', 'Secotan leader killed 1586'], ['John White', 'Artist; 1587 governor']],
      terms: [['Patent', 'Royal colonising licence'], ['The Tiger', '1585 supply flagship'], ['Outer Banks', 'Shallow sandbar coast'], ['Algonquian', 'Secotan / Croatoan hosts'], ['Virginia Dare', 'Born 18 Aug 1587'], ['CROATOAN', '1590 carved post clue']],
      stats: [['108', '1585 men (few farmers)'], ['115', '1587 settlers (incl. families)'], ['3 yrs', 'Armada supply delay']],
      studio: [
        ['1 · Sketch', 'pencil', '4 Failure Columns', 'Write **Seed/Timing · Wrong Recruits · Violence · 1588 Armada** with 1 exact fact in each.', '**Check:** The Tiger 1585'],
        ['2 · Speak Aloud', 'speech', 'Explain 1585 vs 1587', 'Compare aloud how **Raleigh fixed family recruits in 1587** yet lost ships to **Philip’s Armada**.', '**Include:** Wingina 1586'],
        ['3 · Judge', 'scale', 'Main Reason 1585 Failed?', 'Write 2 sentences judging **spoiled seed & recruits** vs **lost Secotan food trade**.', '**Next:** Visual Focus (p. 31)'],
      ],
      mapRef: { num: 7, page: 31, isFocus: true, label: 'VF 6: Why Virginia Failed (1585–90)' },
      imgs: [{ src: 'images/eee/kt3/eee_l12_banner_outer_banks_hatteras_coast.jpg', cap: '**Outer Banks (Hatteras):** Shelter from Spain, yet a treacherous sandbar trap for *The Tiger*.' }],
    },
  ],

  // EXACT 86-page sequence: 5 front + 27 Part 1 (pp. 6–32) + 5 Ref (pp. 33–37) = 37 -> Part 2 starts p. 38 (Verso!)
  part1Sequence: [
    { kind: 'ctx' },                                                                                                                // p. 6  (V)
    { kind: 'topic', id: 'lesson_1_1' },                                                                                            // p. 7  (R)
    { kind: 'map', num: 1 },                                                                                                        // p. 8  (V)
    { kind: 'topic', id: 'lesson_1_2' },                                                                                            // p. 9  (R)
    { kind: 'custom', key: 'settlement_1559_focus', ktNum: 1, runLeft: 'Visual Focus 1 · 1559 Middle Way', runRight: 'Supremacy & Uniformity' }, // p. 10 (V)
    { kind: 'topic', id: 'lesson_1_3' },                                                                                            // p. 11 (R)
    { kind: 'map', num: 2 },                                                                                                        // p. 12 (V)
    { kind: 'topic', id: 'lesson_1_4' },                                                                                            // p. 13 (R)
    { kind: 'custom', key: 'mary_dilemma_focus', ktNum: 1, runLeft: 'Visual Focus · Mary Dilemma', runRight: 'Four Bad Options (1568–69)' }, // p. 14 (V)
    { kind: 'topic', id: 'lesson_2_1' },                                                                                            // p. 15 (R)
    { kind: 'custom', key: 'northern_earls_walsingham_focus', ktNum: 2, runLeft: 'Visual Focus 3 · Why 1569 Failed', runRight: 'Northern Earls Revolt' }, // p. 16 (V)
    { kind: 'custom', key: 'plots_comparison_focus', ktNum: 2, runLeft: 'Deep Dive 1 · Plots & Earls', runRight: '1569–1587 Matrix' }, // p. 17 (R)
    { kind: 'topic', id: 'lesson_2_2' },                                                                                            // p. 18 (V)
    { kind: 'topic', id: 'lesson_2_3' },                                                                                            // p. 19 (R)
    { kind: 'custom', key: 'cadiz_nonsuch_focus', ktNum: 2, runLeft: 'Visual Focus 4 · Nonsuch & Cadiz', runRight: '1585–1587' },  // p. 20 (V)
    { kind: 'topic', id: 'lesson_2_4' },                                                                                            // p. 21 (R)
    { kind: 'map', num: 3 },                                                                                                        // p. 22 (V) Rotated Armada
    { kind: 'custom', key: 'armada_deep_dive', ktNum: 2, runLeft: 'Deep Dive 2 · Spanish Armada', runRight: 'Why Spain Failed' },  // p. 23 (R)
    { kind: 'topic', id: 'lesson_3_1' },                                                                                            // p. 24 (V)
    { kind: 'custom', key: 'education_theatre_focus', ktNum: 3, runLeft: 'Visual Focus 5 · School & Stage', runRight: '1558–1588' }, // p. 25 (R)
    { kind: 'topic', id: 'lesson_3_2' },                                                                                            // p. 26 (V)
    { kind: 'custom', key: 'poor_laws_focus', ktNum: 3, runLeft: 'Deep Dive 3 · Poor Laws', runRight: '1563, 1572 & 1576' },       // p. 27 (R)
    { kind: 'topic', id: 'lesson_3_3' },                                                                                            // p. 28 (V)
    { kind: 'map', num: 4 },                                                                                                        // p. 29 (R) Rotated Drake
    { kind: 'topic', id: 'lesson_3_4' },                                                                                            // p. 30 (V)
    { kind: 'custom', key: 'virginia_failure_focus', ktNum: 3, runLeft: 'Visual Focus 6 · Why Virginia Failed', runRight: '4 Exam Factors (1585–90)' }, // p. 31 (R)
    { kind: 'custom', key: 'roanoke_perspectives_focus', ktNum: 3, runLeft: 'Visual Focus 7 · Roanoke', runRight: 'Algonquian Views' }, // p. 32 (V)
  ],
  refSequence: [
    { kind: 'treaties' },                                                                                                           // p. 33 (R)
    { kind: 'custom', key: 'tudor_stats_tension_focus', ktNum: 1, runLeft: 'Threat Wave & Key Figures', runRight: '1558–1588' },   // p. 34 (V)
    { kind: 'custom', key: 'trap_buster_eee', ktNum: 2, runLeft: 'Trap Buster & 1558–88 Firewall', runRight: 'Zero Easy Errors' }, // p. 35 (R)
    { kind: 'whos-who', pIdx: 0 },                                                                                                  // p. 36 (V)
    { kind: 'whos-who', pIdx: 1 },                                                                                                  // p. 37 (R)
  ],
  renderCustomPage: renderEeeCustomPage,

  treatiesRunTitle: 'Acts, Treaties & Plots',
  treatiesRunSub: '1536–1585 Reference',
  treatiesHeading: '14 Essential Elizabethan Laws, Treaties & Documents',
  treatiesSub: 'Quote exact years and legal wording inside Paper 2B answers to lift explanations straight into Level 3–4.',
  treatiesCol1: 'Law / Document / Pact',
  treatiesHook:
    '<b>EXAM MEMORY HOOK:</b> <b>Supremacy (1559)</b> = Supreme Governor &amp; Kitchin exception. &nbsp;&middot;&nbsp; <b>1572 vs 1576</b> = whip + poor rate vs paid wool work. &nbsp;&middot;&nbsp; <b>Nonsuch (1585)</b> = 7,400 troops &amp; open war.',

  finalRecallColLabel: 'FINAL 1-SENTENCE JUDGEMENT (1558–88)',
  quizMixedTitle: 'Synoptic Mixed Challenge (1558–1588)',
  quizKeyLabels: [
    'KT 1 · Queen & Religion (1558–69)',
    'KT 2 · Plots, Spain & Armada (1569–88)',
    'KT 3 · Society & Voyages (1558–88)',
    'Synoptic Mixed Challenge (1558–1588)',
  ],
  customLensPick: {
    lesson_1_1: 'Biggest factor',
    lesson_2_4: 'Biggest cause',
    lesson_3_1: 'Main verdict',
  },
  recallForwardHeading: {
    lesson_3_1: 'Exam-Window / Forward Link',
    lesson_3_2: 'Exam-Window / Forward Link',
  },
  recallDatesLabelByTopic: {
    lesson_3_1: '3 MUST-KNOW FIGURES / FACTS FROM THIS TOPIC',
  },
  recallLinkLabelByTopic: {
    lesson_3_1: 'EXAM-WINDOW / FORWARD LINK',
    lesson_3_2: 'EXAM-WINDOW / FORWARD LINK',
  },
  applyRecapPatchesToVerdict: true,
  recapPatches: [
    [/built national care/gi, 'built compulsory parish care'],
    [/Tilbury \(18 Aug\)/g, 'Tilbury (19 Aug)'],
    [/On 18 August 1588/g, 'On 19 August 1588'],
    [/\b1p pit\b/gi, '1d pit'],
    [/\b1p yard\b/gi, '1d yard'],
  ],
  patchRecapObject: (recap, topicId) => {
    const pairsByTopic = {
      lesson_1_2: [
        ['125 royal visitations', '125 royal commissioners'],
        ['one shilling (12p)', 'one shilling (12d)'],
        ['(12p)', '(12d)'],
      ],
      lesson_1_3: [
        ['Crucifix Controversy (Royal Chapel)', 'Crucifix Controversy (Parish Churches)'],
        ['Royal Chapel crucifix', 'Parish church crucifixes'],
        ['When Puritan bishops threatened to quit over the silver crucifix in Elizabeth\'s chapel, she quietly removed it.', 'When Puritan bishops threatened to quit over crucifixes in parish churches, she backed down there while keeping one in her own Royal Chapel.'],
        ['She gave way on one chapel item to keep Protestant bishops, while refusing bigger changes.', 'She backed down over crucifixes in parish churches to keep Protestant bishops, while keeping one in her own Royal Chapel.'],
        ['kept secret Masses, and built hidden priest holes.', 'kept quiet recusancy and secret manor Masses.'],
        ['Hidden priest holes', 'Secret manor Masses'],
        ['Church papists & holes', 'Church papists & Masses'],
        ['Church Papists & Priest Holes', 'Church Papists & Quiet Recusancy'],
      ],
      lesson_2_1: [
        ['pass the Bond of Association before 1586', 'pass the 1585 Act for the Queen’s Safety (enacting the 1584 Bond of Association) before 1586'],
      ],
      lesson_2_3: [
        ['Burned Wood & American Ships', 'Burned Wood & Supply Ships'],
        ['American ships seized', 'Supply ships seized'],
        ['so Philip seized merchant ships in Spain, treating it as open war.', 'confirming open war after Philip’s May 1585 seizure of English ships.'],
        ['Merchant ships seized', 'May 1585 ship seizures'],
        ['He ordered Spanish ports to seize English merchant ships at once. Years of secret raiding turned into open war.', 'Following his May 1585 ship seizures, Philip treated Nonsuch as open war. Years of secret raiding ended.'],
        ['Taking that title angered both Elizabeth and Philip', 'Accepting the Governor-General title angered both Elizabeth and Philip'],
        ['Cadiz delayed Spain — Nonsuch started open conflict', 'Cadiz delayed Spain, but Nonsuch started open conflict'],
      ],
      lesson_3_2: [
        ['Second offence: death', 'Third offence: death'],
        ['death for a second offence', 'prison for a second offence and death for a third'],
        ['Bridewells Replaced the Rope', 'Bridewells Alongside 1572 Penalties'],
        ['Punishments lingered — 1572 and 1576 built national care', 'Punishments lingered, yet 1572 and 1576 built compulsory parish care'],
      ],
      lesson_3_3: [
        ['seizing the silver galleon Cacafuego in 1579 for £400,000 in plunder and a 4,700% return for backers.', 'seizing the silver galleon Cacafuego in 1579 and returning in 1580 with £400,000 in total plunder and a 4,700% return for backers.'],
      ],
      lesson_3_4: [
        ['Wrong recruitment of 108 soldiers without farmers', 'Wrong recruitment of 108 men with too few farmers'],
      ],
    };
    const pairs = pairsByTopic[topicId];
    if (!pairs) return recap;
    const apply = (val) => {
      if (typeof val === 'string') {
        let out = val;
        for (const [from, to] of pairs) out = out.split(from).join(to);
        return out;
      }
      if (Array.isArray(val)) return val.map(apply);
      if (val && typeof val === 'object') {
        for (const key of Object.keys(val)) val[key] = apply(val[key]);
      }
      return val;
    };
    return apply(recap);
  },
  quizPatches: {
    5: { q: 'Roughly how much annual ordinary income did Elizabeth’s Crown earn in 1558 to set against the inherited Crown debt?', a: 'Around £286,000 a year' },
    6: { q: 'Which piece of legislation passed in 1559 re-established royal supremacy, naming the monarch Supreme Governor of the Church of England?', a: 'The Act of Supremacy' },
    8: { a: 'Puritans (or Geneva exiles)', keywords: ['Puritans', 'Geneva exiles'] },
    9: { q: 'How did the surviving Marian bishops react to the 1559 Oath of Supremacy, and who was the sole exception?', a: 'All refused and were deprived except Anthony Kitchin of Llandaff.' },
    11: { q: 'Which 1566 rulebook by Archbishop Matthew Parker enforced standard clerical dress (vestments) across English parishes?', a: 'The Book of Advertisements (1566)' },
    12: { q: 'What 1559 weekly fine discouraged Catholics from skipping Sunday Protestant church services without sparking immediate revolt?', a: 'One shilling (12d) a week' },
    13: { q: 'Why did Puritan bishops threaten to resign during the 1559–60 Crucifix Controversy?', a: 'Elizabeth ordered crucifixes in all parish churches (she backed down, keeping one in her Royal Chapel).', keywords: ['parish churches', 'Royal Chapel'] },
    14: { q: 'Why did Elizabeth back down over crucifixes in parish churches (keeping one in her Royal Chapel) yet refuse compromise on clerical vestments?', a: 'She kept Protestant bishops in 1559–60, whereas by 1566 she ordered Parker to enforce uniform dress.' },
    15: { q: 'How did the Duke of Alba retaliate in the Netherlands after Elizabeth seized Spanish silver ships in 1568?', a: 'He imposed a total trade embargo shutting Antwerp to English cloth.' },
    16: { q: 'Through which grandmother did Mary, Queen of Scots, derive her strong family bloodline claim to the English crown?', a: 'Margaret Tudor, sister of Henry VIII' },
    18: { q: 'Which 1560 treaty ended French troop garrisons inside Scotland, easing the immediate northern Auld Alliance threat?', a: 'The Treaty of Edinburgh (1560)' },
    24: { q: 'In which Northamptonshire fortress was Mary, Queen of Scots, put on trial in October 1586 and executed in February 1587?', a: 'Fotheringhay Castle' },
    25: { keywords: ['Earl of Northumberland', 'Earl of Westmorland'] },
    34: { q: 'How many English soldiers did Elizabeth send to aid Dutch rebels in late 1585?', a: '7,400 soldiers', keywords: ['7,400'] },
    36: { keywords: ['tight crescent formation', 'seven miles'] },
    55: { keywords: ['Latitude tools', 'sleek galleons'] },
    58: { keywords: ['mostly soldiers', 'gold'] },
    59: { q: 'What strategic advantage against Spain was a Virginia colony hoped to provide?', a: 'A base from which English privateers could raid Spanish treasure fleets', keywords: ['base', 'English privateers', 'Spanish treasure fleets'] },
    64: { keywords: ['moderate Catholics', 'male critics'] },
    70: { keywords: ['State-licensed sea raiding', 'foreign shipping'] },
    71: { keywords: ['Pacific', 'unguarded'] },
    37: { q: 'Why was English victory over the Spanish Armada due to more than bad weather alone?', a: 'Nimble ships, rapid gunnery, fireships, and flawed plans drove Spain into fatal Atlantic storms.' },
    52: { q: 'What lucrative transatlantic trade did John Hawkins enter in the 1560s, sparking early clashes with Spain?' },
    53: { q: 'Which single ship from Drake’s five-vessel expedition survived the Pacific storms to complete the circumnavigation in 1580?' },
    72: { q: 'How did King Philip II react to Elizabeth’s direct military pact with Dutch Protestant rebels in 1585?', a: 'He treated it as open war and accelerated Armada invasion plans.', keywords: ['open war', 'Armada'] },
    74: { a: 'Five+ Spanish warships (battered or sunk)', keywords: ['Five'] },
    78: { q: 'Which 1583 Catholic plot used the French ambassador to plan a French-led invasion backed by Spain and the Pope?', a: 'The Throckmorton Plot (1583)', keywords: ['Throckmorton Plot', '1583'] },
  },
  patchQuizSections: (quizSections4) => {
    const curl = (str) => String(str || '').replace(/"([^"]+)"/g, '“$1”');
    for (const sec of (quizSections4 || [])) {
      for (const q of (sec.questions || [])) {
        if (q.q) q.q = curl(q.q);
        if (q.a) q.a = curl(q.a);
      }
    }
  },

  // 8-Page Paper 2B Exam Masterclass, Mock Paper & Colour Models (pp. 72–79)
  renderExamPages: renderEeeExamPages,

  // Approved Step-0 Paper 2B Mock Exam Stems (p. 73) — zero J24–26 repeats, zero Gate 6 overlaps!
  examPracticeBank: [
    {
      group: 'Question 1 — Describe One Feature (2 + 2 = 4 marks · ~7 mins)',
      items: [
        { q: 'Q1(a) · KT 1', stem: 'Describe one feature of Elizabeth’s Religious Settlement (1559).', marks: '2m' },
        { q: 'Q1(b) · KT 3', stem: 'Describe one feature of Elizabethan theatre (1558–88).', marks: '2m' },
      ],
    },
    {
      group: 'Question 2 — Explain Why (12 marks · ~18 mins · 3 PEEL paragraphs)',
      items: [
        {
          q: 'Q2 · KT 2',
          stem: 'Explain why Mary, Queen of Scots was executed in 1587.',
          bullets: ['the Babington Plot (1586)', 'the threat from foreign powers'],
          marks: '12m',
        },
      ],
    },
    {
      group: 'Question 3 OR Question 4 — How Far Do You Agree? (16 marks · ~25 mins)',
      items: [
        {
          q: 'Q3 · KT 2',
          stem: '‘The actions of Robert Dudley in the Netherlands were the main cause of deteriorating relations with Spain in the years <span style="white-space:nowrap;">1585&ndash;88.</span>’ How far do you agree? Explain your answer.',
          bullets: ['Robert Dudley’s appointment as Governor-General (1586)', 'Drake’s raid on Cadiz (1587)'],
          marks: '16m',
        },
        {
          q: 'Q4 · KT 3',
          stem: '‘The desire to expand English trade was the main factor prompting English exploration in the years 1558–88.’ How far do you agree? Explain your answer.',
          bullets: ['new technology in ships and sailing', 'expanding English trade'],
          marks: '16m',
        },
      ],
    },
  ],

  // 4-Page Fillable Visual Knowledge Organiser Timeline (pp. 80–83 — 12 rows = 12 topics 1-to-1!)
  fillableTimelineOrganiser: [
    {
      pageNum: 80,
      ktBadge: 'PART 1 OF 4 · KT 1A · 1558–1569',
      heading: 'Fillable Visual Knowledge Organiser: KT 1 (1.1–1.3)',
      range: 'Accession, 1559 Settlement & Early Challenges',
      accentKt: 1,
      hasExamClock: false,
      rows: [
        {
          ktNum: 1, code: '1.1', dates: '1558', title: 'Accession, Society & Threats', checkPages: 'Check: pp. 7–8',
          stages: [
            { tag: 'STAGE 1 · RULE', prompt: 'Council & Local Order', cue: '19 advisers, JPs & Chain' },
            { tag: 'STAGE 2 · DOUBTS', prompt: 'Gender & Legitimacy', cue: '1536 Act, Knox & no heir' },
            { tag: 'STAGE 3 · THREATS', prompt: 'Debt & France', cue: '£300k, Calais & Scotland' },
          ],
          linkPrompt: 'Link → How did £300k debt and France limit Elizabeth’s choices on Day 1?',
          wordBank: ['19-man Privy Council', '1536 Succession Act', 'John Knox (1558)', '£300k / £286k', 'Calais (Jan 1558)', 'Auld Alliance'],
        },
        {
          ktNum: 1, code: '1.2', dates: '1559', title: 'The Religious Settlement', checkPages: 'Check: pp. 9–10',
          stages: [
            { tag: 'STAGE 1 · LAW', prompt: 'Act of Supremacy', cue: 'Supreme Governor & Oath' },
            { tag: 'STAGE 2 · WORSHIP', prompt: 'Uniformity & Rules', cue: '1s fine, Prayer Book, 57' },
            { tag: 'STAGE 3 · PARISH', prompt: 'Enforcement & Role', cue: '125 commissioners & courts' },
          ],
          linkPrompt: 'Link → Why did ~8,000 parish priests swear while Marian bishops refused?',
          wordBank: ['Supreme Governor', 'Anthony Kitchin', '1s weekly fine', 'Ornaments Rubric', '57 Injunctions', 'Book of Homilies'],
        },
        {
          ktNum: 1, code: '1.3', dates: '1559–69', title: 'Puritan & Catholic Challenges', checkPages: 'Check: pp. 11–12',
          stages: [
            { tag: 'STAGE 1 · PURITANS', prompt: 'Crucifix & Vestments', cue: 'Parker rules & 37 cut' },
            { tag: 'STAGE 2 · HOME', prompt: 'Church Papists & North', cue: 'Recusants & Trent (1562)' },
            { tag: 'STAGE 3 · ABROAD', prompt: 'Alba & Genoese Loan', cue: '10k troops & £85k seized' },
          ],
          linkPrompt: 'Link → Why did foreign Catholic armies alarm Cecil more than vestments?',
          wordBank: ['Vestments (1566)', '37 clergy cut', 'Church papists', 'Council of Trent', 'Duke of Alba (10k)', '£85k Genoese loan'],
        },
      ],
    },
    {
      pageNum: 81,
      ktBadge: 'PART 2 OF 4 · KT 1B–2A · 1568–1587',
      heading: 'Fillable Visual Knowledge Organiser: Mary, Plots & Spain',
      range: 'Mary Stuart (1568–69), Plots (1569–87) & Spain (1569–85)',
      accentKt: 2,
      hasExamClock: false,
      rows: [
        {
          ktNum: 1, code: '1.4', dates: '1568–69', title: 'Mary, Queen of Scots', checkPages: 'Check: pp. 13–14',
          stages: [
            { tag: 'STAGE 1 · CLAIM', prompt: 'Bloodline & Prince James', cue: 'Margaret Tudor & Cumbria' },
            { tag: 'STAGE 2 · INQUIRY', prompt: 'York & Westminster', cue: 'Casket Letters, no verdict' },
            { tag: 'STAGE 3 · PLOTS', prompt: '4 Bad Options & Norfolk', cue: 'Dudley confessed (Sep 69)' },
          ],
          linkPrompt: 'Link → How did Norfolk’s arrest trigger the Northern Earls revolt?',
          wordBank: ['Margaret Tudor', 'Lochleven / Langside', 'Casket Letters', 'No verdict (1569)', 'Duke of Norfolk', 'Dudley confession'],
        },
        {
          ktNum: 2, code: '2.1', dates: '1569–87', title: 'Plots and Revolts at Home', checkPages: 'Check: pp. 15–17',
          stages: [
            { tag: 'STAGE 1 · 1569–70', prompt: 'Northern Earls & Bull', cue: '4,600 Durham; Pius V Bull' },
            { tag: 'STAGE 2 · 1571–85', prompt: 'Ridolfi, Throckmorton & Law', cue: 'Walsingham & 1584 Bond' },
            { tag: 'STAGE 3 · 1586–87', prompt: 'Babington & Execution', cue: 'Beer barrels; 8 Feb 1587' },
          ],
          linkPrompt: 'Link → Why did Elizabeth sign Mary’s warrant in 1587 after sparing her earlier?',
          wordBank: ['4,600 / 450 hanged', 'Papal Bull (1570)', 'Ridolfi (71) / Throckmorton (83)', 'Bond of Association', 'Thomas Phelippes', 'Fotheringhay (87)'],
        },
        {
          ktNum: 2, code: '2.2', dates: '1569–85', title: 'Relations with Spain', checkPages: 'Check: p. 18',
          stages: [
            { tag: 'STAGE 1 · FLANDERS', prompt: 'Loans & Sea Beggars', cue: 'Antwerp & 1572 expulsion' },
            { tag: 'STAGE 2 · DRAKE', prompt: 'Privateering & Insult', cue: '1568 ambush; £400k; 1581' },
            { tag: 'STAGE 3 · 1580–85', prompt: 'Diplomacy Collapse', cue: 'Portugal, Orange & Antwerp' },
          ],
          linkPrompt: 'Link → Why did Antwerp falling in 1585 leave Elizabeth no peaceful option?',
          wordBank: ['Sea Beggars (1572)', 'San Juan de Ulúa', 'Golden Hind £400k', 'Deptford (1581)', 'Portugal (1580)', 'Antwerp falls (85)'],
        },
      ],
    },
    {
      pageNum: 82,
      ktBadge: 'PART 3 OF 4 · KT 2B–3A · 1558–1588',
      heading: 'Fillable Visual Knowledge Organiser: War, Armada & Society',
      range: 'Nonsuch, Cadiz, Armada (1588) & Education / Leisure',
      accentKt: 2,
      hasExamClock: false,
      rows: [
        {
          ktNum: 2, code: '2.3', dates: '1585–88', title: 'Outbreak of War & Cadiz', checkPages: 'Check: pp. 19–20',
          stages: [
            { tag: 'STAGE 1 · AUG 1585', prompt: 'Treaty of Nonsuch', cue: 'May 1585 seizures; 7,400 men' },
            { tag: 'STAGE 2 · 1586–87', prompt: 'Robert Dudley', cue: 'Governor-General; Ostend held' },
            { tag: 'STAGE 3 · APR 1587', prompt: 'Cadiz Raid', cue: '~30 ships; oak barrels' },
          ],
          linkPrompt: 'Link → How did burning barrel wood at Cadiz weaken Spain in 1588?',
          wordBank: ['Treaty of Nonsuch', '7,400 soldiers', 'Governor-General', 'Ostend port', 'Singeing beard', 'Green oak barrels'],
        },
        {
          ktNum: 2, code: '2.4', dates: '1588', title: 'The Spanish Armada', checkPages: 'Check: pp. 21–23',
          stages: [
            { tag: 'STAGE 1 · PLAN', prompt: '130 Ships & Flaw', cue: 'Medina Sidonia; no port' },
            { tag: 'STAGE 2 · 7–8 AUG', prompt: 'Fireships & Gravelines', cue: '8 blazing; 4-wheel guns' },
            { tag: 'STAGE 3 · RETREAT', prompt: 'Gales & Tilbury', cue: '25+ Ireland; ~67 home' },
          ],
          linkPrompt: 'Link → Why were English tactics decisive BEFORE Atlantic storms struck?',
          wordBank: ['No deep port', 'Parma (27,000)', '8 fireships (7 Aug)', 'Culverins / 4-wheel', 'Gravelines (8 Aug)', '~67 limped home'],
        },
        {
          ktNum: 3, code: '3.1', dates: '1558–88', title: 'Education, Pastimes & Theatre', checkPages: 'Check: pp. 24–25',
          stages: [
            { tag: 'STAGE 1 · SCHOOLS', prompt: 'Tutors & Grammar', cue: '70+ schools; Emmanuel 84' },
            { tag: 'STAGE 2 · STAGES', prompt: 'London Playhouses', cue: 'Theatre (76), Curtain, Rose' },
            { tag: 'STAGE 3 · LIMITS', prompt: 'Literacy & Rank', cue: '30% M / 10% W; sports' },
          ],
          linkPrompt: 'Link → How did playhouses bring change yet still preserve Tudor rank?',
          wordBank: ['Roger Ascham', '70+ grammar schools', '30% M / 10% W', '1572 licence Act', 'The Theatre (1576)', '1d pit / galleries'],
        },
      ],
    },
    {
      pageNum: 83,
      ktBadge: 'PART 4 OF 4 · KT 3B · 1558–1588',
      heading: 'Fillable Visual Knowledge Organiser: Poor, Drake & Virginia',
      range: 'Poor Laws (1563–76), Exploration & Roanoke',
      accentKt: 3,
      hasExamClock: true,
      rows: [
        {
          ktNum: 3, code: '3.2', dates: '1558–88', title: 'The ‘Problem’ of the Poor', checkPages: 'Check: pp. 26–27',
          stages: [
            { tag: 'STAGE 1 · CAUSES', prompt: 'Population, Harvest & Wool', cue: '3→4m; enclosure; rents' },
            { tag: 'STAGE 2 · PUNISH', prompt: 'Impotent vs Idle', cue: 'No police; ear-boring (72)' },
            { tag: 'STAGE 3 · RELIEF', prompt: '1563, 1572 & 1576 Laws', cue: 'Poor rate & Bridewells' },
          ],
          linkPrompt: 'Link → How did 1576 mark a shift beyond pure punishment?',
          wordBank: ['Population 3m → 4m', 'Enclosure (80% wool)', 'Statute 1563', 'Vagabonds Act 1572', 'Weekly poor rate', 'Poor Relief 1576'],
        },
        {
          ktNum: 3, code: '3.3', dates: '1558–88', title: 'Exploration & Voyages', checkPages: 'Check: pp. 28–29',
          stages: [
            { tag: 'STAGE 1 · TECH', prompt: 'Maps & Galleons', cue: 'Astrolabe, Mercator, hulls' },
            { tag: 'STAGE 2 · TRADE', prompt: 'Markets & Slaving', cue: 'Antwerp, joint-stock, 1560s' },
            { tag: 'STAGE 3 · DRAKE', prompt: '1577–80 Voyage', cue: 'Cacafuego, £400k, 4,700%' },
          ],
          linkPrompt: 'Link → How did Hawkins’s sleek galleons aid both trade and 1588?',
          wordBank: ['Astrolabe / quadrant', 'Mercator (1569)', 'Race-built galleons', 'Joint-stock firms', 'Hawkins slave trips', '£400k / 4,700%'],
        },
        {
          ktNum: 3, code: '3.4', dates: '1584–88', title: 'Colonisation of Virginia', checkPages: 'Check: pp. 30–32',
          stages: [
            { tag: 'STAGE 1 · 1584–85', prompt: 'Patent & Recruits', cue: '108 men; few farmers' },
            { tag: 'STAGE 2 · 1585–86', prompt: 'Food & Violence', cue: 'The Tiger; Wingina killed' },
            { tag: 'STAGE 3 · 1587–90', prompt: 'Families & Armada', cue: '115 settlers; CROATOAN' },
          ],
          linkPrompt: 'Link → Name 3 causes of Roanoke’s failure (stay strictly within 1584–88; 1590 relief coda only):',
          wordBank: ['Raleigh patent (84)', '108 men (few farmers)', 'The Tiger (1585)', 'Aquascogoc / Wingina', 'Virginia Dare (87)', 'CROATOAN (1590)'],
        },
      ],
    },
  ],

  examClockTitle: '55-Minute Paper 2B Exam Clock',
  examClockSub: 'Then switch straight to your Period Study paper (55 mins) · Stop at 1588',
  examClock: [
    ['00–03 min', 'Plan', 'Circle Q3 OR Q4 immediately; jot 3 aspects + judgement.'],
    ['03–10 min', 'Q1(a) & Q1(b)', '2 × ~3.5 mins. One named feature + one exact detail each.'],
    ['10–28 min', 'Q2 Explain Why', '3 PEEL paragraphs (add a 3rd aspect past 2 bullets!).'],
    ['28–53 min', 'Q3 OR Q4 Essay', 'Thesis + 3 distinct aspects + weighed judgement.'],
    ['53–55 min', 'Check', 'Confirm Supreme Governor, Kitchin & zero post-1588 drift.'],
  ],

  // Back Cover & Back Matter (pp. 84–86 — ZERO bulk-order copy, ZERO "Official", ZERO "Blurt"!)
  backCoverSpec: 'FOR EDEXCEL GCSE (9–1) HISTORY · 1558–1588',
  backCoverSub: 'A clear, structured 90-page full-colour revision guide designed so every Elizabethan topic is easy to understand, test from memory, and master with colour-annotated Paper 2B models.',
  backCoverBenefits: [
    `<b>1. Visual Revision Guide + 4 Giant Maps:</b> 12 colour topic pages (+ 1533–58 setup) with Open Lesson &amp; Quick Story Audio QRs, 6 Key Terms, Active Revision Studio tasks, 4 rotated full-page maps, 10 focus &amp; deep-dive pages, 14 laws &amp; 16 colour portraits.`,
    `<b>2. 12 Facing Write-In Recall Spreads:</b> Every left-hand 1-minute recall key sits opposite a spacious 8.5&nbsp;mm write-in sheet. Cover the left page, write or say facts aloud using free audio QRs, then check and fix gaps in green pen.`,
    `<b>3. 80 Quiz Qs, Mock Paper, 4 Models &amp; Timeline:</b> Rapid short-answer questions with bolded Answer Key, clean Paper 2B Mock Exam Paper, 4 colour-annotated Grade 8–9 models, Upgrade Clinic, 6 bonus stems &amp; 4-page Fillable Timeline.`,
  ],
  backCoverSeriesText: 'More Full-Colour GCSE Visual Revision & Active Recall Guides (Medicine · Weimar · Cold War · Middle East)',
  backCoverQrText: 'Scan to hear all 12 British two-voice 1-minute recaps and explore guided source tours free at',
  backCoverDisclaimer: 'Independent publication by HistoryStep. Not endorsed by, sponsored by, or affiliated with Pearson Education Ltd or Edexcel.',
  amazonDescriptionHtml: `<p><b>Updated for 2026+ Edexcel Paper 2B (1HI0/B4). One £9.99 book replaces a separate revision guide, workbook &amp; mock pack.</b></p>
<p><b>All-in-One Value:</b> 90 full-colour 8.5 &times; 11 in pages built strictly for 1558&ndash;88 (zero post-1588 filler or units your school doesn&rsquo;t study).</p>
<ul>
  <li><b>Visual Notes &amp; 4 Giant Rotated Maps (pp. 6&ndash;37):</b> 1533&ndash;58 setup, 12 topic pages with archival photos, 4 full-page maps beside their notes, 10 focus pages, 14 laws &amp; 16 colour portraits.</li>
  <li><b>12 Facing Active Recall Spreads + 5-Min Parent Check (pp. 40&ndash;63):</b> Hold the left-hand <b>1-Min Recall Key</b> (no History degree needed) while your teenager writes or speaks on 8.5&nbsp;mm lines, then green-pen gaps together.</li>
  <li><b>80-Q Quiz + Instant Fix-It Check (pp. 66&ndash;75):</b> Quick-fire questions with phone <b>Mark &amp; Fix</b> QR self-marking plus a bolded 2-page Answer Key.</li>
  <li><b>Paper 2B Mock Paper, 4 Annotated Models &amp; Timeline (pp. 76&ndash;87):</b> Full mock paper, 4 colour-annotated Grade 8&ndash;9 models (Q1a+b, Q2, Q3 &amp; Q4), Upgrade Clinic, 6 extra stems &amp; 4-page Fillable Timeline with 55-Minute Exam Clock.</li>
  <li><b>British Two-Voice Studio Audio:</b> Scan inside with any phone camera for topic recaps, archival photo &amp; map walkthroughs &amp; mind maps &mdash; no app, login, or subscription.</li>
</ul>
<p><b>More in the HistoryStep Edexcel Series:</b> Medicine in Britain (Paper 1), Weimar &amp; Nazi Germany (Paper 3), The Cold War (Paper 2) &amp; Conflict in the Middle East (Paper 2).</p>
<p><b>Independent study guide aligned to Edexcel GCSE (9&ndash;1) History, Paper 2B Option B4 (1HI0/B4, 1558&ndash;88);</b> not endorsed by Pearson Education Ltd. <b>Genuine museum photographs and crisp custom historical maps (zero AI artwork).</b></p>`,

  lookInsideHeading: 'Look Inside — Full-Colour Notes, Giant Maps & Grade 8–9 Models',
  lookInsideLabels: ['Full-Colour Topic Page', '1588 Armada Atlas Map', 'Grade 8–9 Model Answer'],
  lookInsideRotateMap: true,
  lookInsidePages: { v1: 7, map: 22, blurt: 79 },
  extraCoverCss: `.bk-peek img { max-height: 2.38in; } .bk-bens { gap: 7px; margin-bottom: 10px; } .bk-ben { padding: 7.5px 0 3px; } .bk-value { margin-bottom: 7px; }`,

  p79AudioText: 'Stream all 12 British two-voice revision recaps — ideal for recalling Elizabethan facts out loud without looking at the page.',
  p79Card3Title: 'Guided Visual Tours',
  p79Card3Text: 'Listen to British historians walk through Tudor portraits, the Babington cipher, Cadiz charts, and John White’s Roanoke maps.',
  p79Card5Text: 'Practise Paper 2B Q1–Q4 stems, check PEEL Bookend chains, and review browser-private Grade 8–9 feedback.',
  p79SeriesList: 'Conflict in the Middle East (1HI0/P5) · Superpower Relations & Cold War (1HI0/P4) · Medicine in Britain (1HI0/11) · Weimar & Nazi Germany (1HI0/31).',

  p80IndexCols: [
    ['Part 1 · Visual Notes &amp; Maps', 'pp. 6–32', 'Tudor setup, 12 topics, 4 giant maps &amp; 10 focus pages'],
    ['Reference Dossier', 'pp. 33–37', '14 laws, Threat Wave, Trap Buster &amp; 16 portraits'],
    ['Part 2 · Active Recall', 'pp. 38–63', 'Opener, tracker &amp; 12 recall spreads'],
    ['Quiz, Models &amp; Timeline', 'pp. 64–87', 'Opener, Fix-It QRs, 80 Qs &amp; 4 models'],
  ],
  p80Reminders: [
    ['1 · Keep Strictly Within 1558–1588', 'Start examined answers in November 1558 and stop at 1588 (1590 Roanoke coda only). Skip later Poor Laws, playhouses, or late-reign plots.'],
    ['2 · Separate Look-Alike Facts', 'Supreme Governor (not Head) · Kitchin of Llandaff exception · Ridolfi (71) / Throckmorton (83) / Babington (86) · Cadiz (87) vs Armada (88).'],
    ['3 · Beat the 2-Bullet Cap', 'Add a 3rd aspect beyond the bullet prompts in Q2 (12m) and Q3/Q4 (16m), and weigh motive vs enabler for Level 4.'],
  ],
  p80Tiles: [
    ['12', 'Examined Visual Pages'],
    ['4', 'Giant Rotated Atlas Maps'],
    ['12', 'Facing Recall Spreads'],
    ['80+4', 'Quiz Qs + Exam Models'],
  ],
  p80RightsNote: (assetCount, provPg) =>
    `<b>Archival Rights &amp; Provenance:</b> Zero AI-generated artwork; zero external raster maps; ${assetCount} verified archive assets listed on p.&nbsp;${provPg}.`,
  p80Disclaimer:
    '<b>Board Disclaimer:</b> Aligned to Pearson Edexcel GCSE (9–1) History Paper 2, Option B4 (1HI0/B4), 2026+ revised assessment model. Independent publication; not endorsed by or affiliated with Pearson Education Ltd.',

  provLegalNote:
    '<b>Cartographic &amp; Legal Note:</b> All 4 interleaved maps (pp. 8, 12, 22, 29) and the two analytical vector graphics (Poverty Drivers p. 27 &amp; 30-Year Threat Wave p. 34) are original HistoryStep graphics built from Natural Earth public-domain coastlines and verified historical data. 2D faithful archival scans are verified under <i>THJ Systems Ltd v Sheridan</i> [2023] EWCA Civ 1354 &amp; applicable UK/US public-domain terms. Complete accession IDs &amp; URLs are held in HistoryStep&rsquo;s digital rights register at <b>historystep.co.uk</b>.',

  repoOverrides: {
    'images/family_of_henry_viii_c1545.jpg': 'Royal Collection Trust',
    'images/john_white_village_secotan.jpg': 'British Museum (2D PD)',
    'images/john_white_sitting_at_meat.jpg': 'British Museum (2D PD)',
    'images/john_white_roanoke_map_1585_authentic.jpg': 'British Museum (2D PD)',
    'images/monarchy_religion_power/armada_fireships_calais_1588.jpg': 'Royal Museums Greenwich',
    'images/eee/iconic/elizabeth_i_armada_portrait_woburn_hires.jpg': 'Woburn Abbey (2D PD)',
    'images/eee/kt1/banner_l2_kings_college_chapel_tudor.jpg': 'Wikimedia Commons',
    'images/eee/kt1/cameo_l2_elizabeth_pelican_portrait_1575.jpg': 'Walker Art Gallery',
    'images/eee/kt1/banner_l3_hogenberg_reformation_1566.jpg': 'Rijksmuseum, Amsterdam',
    'images/eee/kt1/cameo_l3_pope_pius_iv_pulzone.jpg': 'Wikimedia Commons',
    'images/eee/kt1/cameo_l4_mary_stuart_clouet_miniature.jpg': 'Royal Collection Trust',
    'images/eee/kt1/kirk_o_field_darnley_1567.jpg': 'The National Archives (UK)',
    'images/eee/kt1/mary_escaping_lochleven_shirreff.jpg': 'National Galleries of Scotland',
    'images/eee/kt3/l12_s2_fort_raleigh_roanoke_1585.jpg': 'US National Park Service',
    'images/eee/kt3/l12_s4_john_white_croatoan_1590.jpg': 'Library of Congress',
    'images/eee/kt1/antwerp_bourse_1531_borcht.jpg': 'University Library, Ghent',
    'images/eee/kt2/pope_pius_v_passarotti_walters.jpg': 'Walters Art Museum',
    'images/babington_cipher_postscript.jpg': 'The National Archives (UK)',
    'images/eee/kt2/elizabeth_i_sieve_portrait_1583.jpg': 'Pinacoteca Nazionale, Siena',
    'images/eee/kt2/vroom_dutch_revolt_spanish_galleys_banner.jpg': 'Rijksmuseum, Amsterdam',
    'images/eee/kt2/nonsuch_palace_hoefnagel_1568.jpg': 'British Museum (2D PD)',
    'images/drake_cadiz_1587.jpg': 'Royal Museums Greenwich',
    'images/eee/kt2/wieringen_spanish_armada_banner.jpg': 'Rijksmuseum, Amsterdam',
    'images/eee/kt2/gravelines_broadsides_rmg_bhc0262.jpg': 'Royal Museums Greenwich',
    'images/eee/kt2/sir_martin_frobisher_ketel_1577.jpg': 'Bodleian Libraries, Oxford',
    'images/eee/kt2/charles_howard_nottingham_admiral.jpg': 'KU Leuven Libraries',
    'images/eee/kt3/eee_l9_cameo_bess_of_hardwick_npg203.jpg': 'National Portrait Gallery',
    'images/eee/kt3/l9_banner_visscher_southwark.jpg': 'Folger / Wikimedia PD',
    'images/swan_theatre_interior_de_witt.jpg': 'Utrecht University Library',
    'images/eee/kt3/eee_l10_banner_bruegel_harvesters_1565.jpg': 'Metropolitan Museum of Art',
    'images/eee/kt3/l10_banner_saxton_england_1579.jpg': 'British Library / PD',
    'images/eee/kt3/eee_l10_s3_tudor_sturdy_beggar_woodcut.jpg': 'Internet Archive',
    'images/eee/kt3/eee_l11_banner_vroom_galleons_1600.jpg': 'Rijksmuseum, Amsterdam',
    'images/mariners_astrolabe_1603.jpg': 'Wikimedia Commons PD',
    'images/eee/kt3/eee_l12_banner_outer_banks_hatteras_coast.jpg': 'US National Park Service',
    'images/upgraded/gcse-med-eee/eee_drake_1591_rmg_bhc2662.jpg': 'Royal Museums Greenwich',
    'images/anthony_babington.jpg': 'The National Archives (UK)',
    'images/upgraded/gcse-med-eee/eee_anthony_babington_portrait.jpg': 'Wikimedia Commons (PD)',
    'images/king_philip_ii_of_spain.jpg': 'Museo del Prado, Madrid',
    'images/the_duke_of_medina_sidonia.jpg': 'Archivo General, Simancas',
    'images/the_duke_of_parma.png': 'Rijksmuseum, Amsterdam',
    'images/sir_john_hawkins.JPG': 'National Maritime Museum',
    'images/sir_john_hawkins.jpg': 'National Maritime Museum',
    'images/chief_wingina.jpg': 'British Museum (2D PD)',
  },
  titleOverrides: {
    'images/eee/maps/kdp_eee_map1_threats_1558_rotated.svg': 'Map 1: England & Foreign Threats (1558)',
    'images/eee/maps/kdp_eee_map2_catholic_mary_rotated.svg': 'Map 2: Catholic Strongholds & Captivity (1569–87)',
    'images/eee/maps/kdp_eee_map5_armada_1588_rotated.svg': 'Map 3: Spanish Armada Campaign (1588)',
    'images/eee/maps/kdp_eee_map6_drake_1580_rotated.svg': 'Map 4: Drake’s Circumnavigation (1577–80)',
    'images/eee/iconic/elizabeth_i_armada_portrait_woburn_hires.jpg': 'The Armada Portrait of Elizabeth I (c. 1588)',
    'images/family_of_henry_viii_c1545.jpg': 'The Family of Henry VIII (c. 1545)',
    'images/eee/kt1/cameo_l1_elizabeth_darnley_portrait_npg2082.jpg': 'The Darnley Portrait of Queen Elizabeth I',
    'images/queen_mary_i_mary_tudor.jpg': 'Portrait of Queen Mary I (1554)',
    'images/eee/kt1/banner_l2_kings_college_chapel_tudor.jpg': 'King’s College Chapel Interior (2016)',
    'images/elizabeth_i_in_parliament_engraving.jpg': 'Elizabeth I in Parliament (16th-C engraving)',
    'images/eee/kt1/cameo_l2_elizabeth_pelican_portrait_1575.jpg': 'The Pelican Portrait of Queen Elizabeth I',
    'images/eee/kt1/banner_l3_hogenberg_reformation_1566.jpg': 'Iconoclastic Fury, Antwerp (Hogenberg, 1566)',
    'images/eee/kt1/cameo_l3_pope_pius_iv_pulzone.jpg': 'Portrait of Pope Pius IV',
    'images/eee/kt1/cameo_l4_mary_stuart_clouet_miniature.jpg': 'Mary, Queen of Scots (Clouet Miniature)',
    'images/eee/kt1/kirk_o_field_darnley_1567.jpg': 'Kirk o’ Field Drawing (1567)',
    'images/eee/kt1/mary_escaping_lochleven_shirreff.jpg': 'Mary, Queen of Scots Escaping Lochleven Castle',
    'images/eee/kt3/l12_s2_fort_raleigh_roanoke_1585.jpg': 'Reconstruction of Ralph Lane’s 1585 Fort (1962)',
    'images/eee/kt3/l12_s4_john_white_croatoan_1590.jpg': 'CROATOAN — The Lost Colony (John White)',
    'images/eee/kt2/pope_pius_v_passarotti_walters.jpg': 'Portrait of Pope Pius V (Passarotti)',
    'images/babington_cipher_postscript.jpg': 'Babington Cipher Postscript (1586)',
    'images/eee/kt2/elizabeth_i_sieve_portrait_1583.jpg': 'Elizabeth I Sieve Portrait (1583)',
    'images/eee/kt1/antwerp_bourse_1531_borcht.jpg': 'The Old Bourse, Antwerp (1531)',
    'images/eee/kt2/vroom_dutch_revolt_spanish_galleys_banner.jpg': 'Dutch Ships vs Spanish Galleys (Vroom)',
    'images/eee/kt2/nonsuch_palace_hoefnagel_1568.jpg': 'Nonsuch Palace, Surrey (Hoefnagel, 1568)',
    'images/drake_cadiz_1587.jpg': 'William Borough’s Chart of Cadiz (1587)',
    'images/eee/kt2/wieringen_spanish_armada_banner.jpg': 'Spanish Armada off England (Wieringen)',
    'images/eee/kt2/gravelines_broadsides_rmg_bhc0262.jpg': 'English Ships & Spanish Armada (Aug 1588)',
    'images/monarchy_religion_power/armada_fireships_calais_1588.jpg': 'Armada Fireships off Calais (1588)',
    'images/eee/kt2/sir_martin_frobisher_ketel_1577.jpg': 'Portrait of Sir Martin Frobisher (1577)',
    'images/eee/kt3/eee_l9_cameo_bess_of_hardwick_npg203.jpg': 'Portrait of Bess of Hardwick (NPG 203)',
    'images/eee/kt3/l9_banner_visscher_southwark.jpg': 'Southwark Bankside Panorama (Visscher)',
    'images/swan_theatre_interior_de_witt.jpg': 'The Swan Theatre Drawing (de Witt, 1596 copy)',
    'images/eee/kt3/eee_l10_banner_bruegel_harvesters_1565.jpg': 'The Harvesters (Bruegel, 1565)',
    'images/eee/kt3/l10_banner_saxton_england_1579.jpg': 'Christopher Saxton Map of England (1579)',
    'images/eee/kt3/eee_l10_s3_tudor_sturdy_beggar_woodcut.jpg': 'Tudor Woodcut of an Armed Beggar (1567)',
    'images/eee/kt3/eee_l11_banner_vroom_galleons_1600.jpg': 'Race-Built Galleons (Vroom, c. 1600)',
    'images/mariners_astrolabe_1603.jpg': 'Sixteenth-Century Brass Mariner’s Astrolabe',
    'images/eee/kt3/eee_l12_banner_outer_banks_hatteras_coast.jpg': 'Outer Banks Dunes & Surf, Hatteras (2014)',
    'images/john_white_roanoke_map_1585_authentic.jpg': 'John White’s Roanoke Map (1585)',
    'images/john_white_sitting_at_meat.jpg': 'Algonquian Meal (John White, 1585)',
    'images/john_white_village_secotan.jpg': 'Village of Secotan (John White, 1585)',
    'images/eee/kt2/charles_howard_nottingham_admiral.jpg': 'Portrait of Lord Howard of Effingham',
    'images/upgraded/gcse-med-eee/eee_drake_1591_rmg_bhc2662.jpg': 'Portrait of Sir Francis Drake (c. 1591)',
    'images/queen_elizabeth_i.jpg': 'Queen Elizabeth I (Phoenix Portrait)',
    'images/sir_william_cecil_lord_burghley.jpg': 'Portrait of Sir William Cecil (Burghley)',
    'images/robert_dudley_earl_of_leicester.jpg': 'Portrait of Robert Dudley, Earl of Leicester',
    'images/mary_queen_of_scots_mary_stuart.jpg': 'Mary, Queen of Scots (c. 1565)',
    'images/the_duke_of_norfolk_thomas_howard.jpg': 'Portrait of Thomas Howard, Duke of Norfolk',
    'images/sir_francis_walsingham.jpg': 'Portrait of Sir Francis Walsingham',
    'images/anthony_babington.jpg': 'Anthony Babington (1586 Conspiracy)',
    'images/upgraded/gcse-med-eee/eee_anthony_babington_portrait.jpg': 'Anthony Babington (Traditional Portrait)',
    'images/king_philip_ii_of_spain.jpg': 'Portrait of King Philip II of Spain',
    'images/the_duke_of_alba.jpg': 'Portrait of the Duke of Alba',
    'images/the_duke_of_parma.png': 'Portrait of the Duke of Parma',
    'images/the_duke_of_medina_sidonia.jpg': 'Portrait of the Duke of Medina Sidonia',
    'images/sir_john_hawkins.JPG': 'Portrait of Sir John Hawkins',
    'images/sir_john_hawkins.jpg': 'Portrait of Sir John Hawkins',
    'images/sir_francis_drake.jpg': 'Portrait of Sir Francis Drake (c. 1581)',
    'images/sir_walter_raleigh.jpg': 'Portrait of Sir Walter Raleigh',
    'images/chief_wingina.jpg': 'Chief Wingina (John White, 1585)',
  },

  licOverrides: {
    'images/mariners_astrolabe_1603.jpg': 'Public Domain',
    'images/john_white_village_secotan.jpg': 'Public Domain',
    'images/king_philip_ii_of_spain.jpg': 'Public Domain',
  },

  bannedExtra: [
    ['Marian Bishops Myth', 'twenty-six\\s+(?:catholic\\s+)?bishops|26\\s+(?:of\\s+27|catholic)\\s+bishops', 'i'],
    ['Post-1588 AQA Drift', '1601\\s+poor\\s+law|essex\\s+rebellion|globe\\s+theatre|1599\\s+globe', 'i'],
    ['Complete Course Claim', 'complete\\s+course', 'i'],
  ],

  allowHistoricalPdMaps: [
    'images/john_white_roanoke_map_1585_authentic.jpg',
  ],

  previewShotPages: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 62, 63, 64, 65, 66, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90],
};
