#!/usr/bin/env node
/**
 * scripts/generate_rapid_revision_cards.mjs
 *
 * HISTORYSTEP — Reusable Double-Sided A5 Revision Cards PDF Compiler (v2 Visual Design).
 * Compiles board-neutral, duplex print-and-cut decks (2-up A5 Landscape on A4 Portrait,
 * Flip on Long Edge, 1 straight horizontal cut) directly from `data/rapid_recap/<unit>.json`.
 *
 * Usage:
 *   node scripts/generate_rapid_revision_cards.mjs --all
 *   node scripts/generate_rapid_revision_cards.mjs --unit=weimar_nazi_germany
 *   node scripts/generate_rapid_revision_cards.mjs --all --preview=<dir>
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const puppeteer = require('puppeteer');
const QRCode = require('qrcode');
const sharp = require('sharp');
const { PDFDocument } = require('pdf-lib');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const UNIT_CARD_META = {
  weimar_nazi_germany: {
    slug: 'weimar-nazi-germany',
    shortTitle: 'Weimar & Nazi Germany',
    coverImage: '/images/weimar_assembly_1919.jpg',
    coverCaption: 'The German National Assembly opens in Weimar, February 1919',
    accentHex: '#1e293b',
    expectedPages: 26,
    ktNames: {
      'KT 1': 'The Weimar Republic, 1918–29',
      'KT 2': 'Hitler’s Rise to Power, 1919–33',
      'KT 3': 'Nazi Control & Dictatorship, 1933–39',
      'KT 4': 'Life in Nazi Germany, 1933–39',
    },
  },
  cme_new: {
    slug: 'conflict-in-the-middle-east',
    shortTitle: 'Conflict in the Middle East',
    coverImage: '/images/cme_cover.jpg',
    coverCaption: 'Menachem Begin, Jimmy Carter and Anwar Sadat at Camp David, 1978',
    accentHex: '#1b365d',
    expectedPages: 18,
    ktNames: {
      'KT 1': 'Birth of the State of Israel, 1945–63',
      'KT 2': 'The Escalating Conflict, 1963–73',
      'KT 3': 'Attempts at a Solution, 1974–95',
    },
  },
};

function parseArgs(argv) {
  const out = { units: [], all: false, preview: null };
  for (const a of argv) {
    if (a === '--all') out.all = true;
    else if (a.startsWith('--unit=')) out.units.push(a.slice('--unit='.length).trim());
    else if (a.startsWith('--preview=')) out.preview = a.slice('--preview='.length).trim();
  }
  return out;
}

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function cleanCounter(raw = '') {
  return String(raw || '')
    .replace(/^or argue[,:]?\s+/i, '')
    .replace(/^[a-z]/, (ch) => ch.toUpperCase());
}

function extractKtGroup(kt = '') {
  const m = String(kt || '').trim().match(/^(KT\s*\d+)/i);
  return m ? m[1].replace(/\s+/g, ' ').toUpperCase() : 'KT 1';
}

function getLensLabels(lens = '') {
  switch (String(lens || '').toLowerCase()) {
    case 'narrative':
      return { normalTag: 'LINK →', winTag: '★ TURNING POINT →', winPill: '★ TURNING POINT' };
    case 'consequence':
      return { normalTag: 'IMPACT →', winTag: '★ KEY IMPACT →', winPill: '★ KEY IMPACT' };
    case 'importance':
      return { normalTag: 'SHIFT →', winTag: '★ BIGGEST SHIFT →', winPill: '★ BIGGEST SHIFT' };
    default:
      return { normalTag: 'ROLE →', winTag: '★ DECISIVE →', winPill: '★ DECISIVE' };
  }
}

function qrSvg(url) {
  const qr = QRCode.create(url, { margin: 0, errorCorrectionLevel: 'M' });
  const size = qr.modules.size;
  const data = qr.modules.data;
  let d = '';
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (data[r * size + c]) d += `M${c},${r}h1v1h-1z`;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 -1 ${size + 2} ${size + 2}" shape-rendering="crispEdges" preserveAspectRatio="xMidYMid meet"><rect x="-1" y="-1" width="${size + 2}" height="${size + 2}" fill="#ffffff"/><path fill="#000000" d="${d}"/></svg>`;
}

async function imageDataUri(relUrl) {
  const abs = path.join(ROOT, 'public', String(relUrl || '').replace(/^\/+/, ''));
  if (!fs.existsSync(abs)) throw new Error(`Cover image missing: ${abs}`);
  const { data } = await sharp(abs)
    .rotate()
    .resize({ width: 1600, height: 1200, fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 85, mozjpeg: true })
    .toBuffer({ resolveWithObject: true });
  return `data:image/jpeg;base64,${data.toString('base64')}`;
}

function brandSpan() {
  return '<span data-department-name="The History Department"><span class="school-brand-target">The History Department</span></span>';
}

function buildKtSummary(lessons, ktNames) {
  const counts = new Map();
  for (const l of lessons) {
    const g = extractKtGroup(l.kt);
    counts.set(g, (counts.get(g) || 0) + 1);
  }
  return [...counts.entries()].map(([id, count]) => ({
    id,
    name: ktNames[id] || id,
    count,
  }));
}

function renderCover({ data, meta, coverUri, totalPages, ktSummary }) {
  const hubUrl = `https://historystep.co.uk/${meta.slug}/?recap=1`;
  const ktCards = ktSummary
    .map(
      (k) => `
      <div class="cv-kt">
        <div class="cv-kt-id">${esc(k.id)}</div>
        <div class="cv-kt-name">${esc(k.name)}</div>
        <div class="cv-kt-cnt">${k.count} ${k.count === 1 ? 'card' : 'cards'}</div>
      </div>`,
    )
    .join('');

  return `
  <section class="page cover" data-page="1" data-kind="cover" style="--cv-accent:${esc(meta.accentHex)};">
    <header class="cv-mast">
      <div class="cv-mast-in">
        <span class="cv-brand">HISTORYSTEP</span>
        <span class="cv-series">DOUBLE-SIDED A5 REVISION CARDS</span>
      </div>
    </header>
    <div class="cv-body">
      <div class="cv-top">
        <div class="cv-eyebrow">GCSE HISTORY &middot; 1-MIN REVISION CARDS</div>
        <h1 class="cv-title">${esc(data.unitTitle)}</h1>
        <div class="cv-sub">Front: 3 core facts, verdict &amp; counter-argument. Back: all 9 Going Deeper details &amp; exam links.</div>
      </div>

      <figure class="cv-plate">
        <div class="cv-frame">
          <img src="${coverUri}" alt="${esc(meta.coverCaption)}">
        </div>
        <figcaption>${esc(meta.coverCaption)}</figcaption>
      </figure>

      <div class="cv-kts-wrap">
        <div class="cv-kts-lbl">Inside This Deck</div>
        <div class="cv-kts" style="grid-template-columns:repeat(${ktSummary.length === 4 ? 2 : 3}, 1fr);">${ktCards}</div>
      </div>

      <div class="cv-stats">
        <div class="cv-stat"><b>${data.lessons.length} Cards</b><span>Double-Sided A5</span></div>
        <div class="cv-stat"><b>${totalPages} Pages</b><span>A4 Duplex Deck</span></div>
        <div class="cv-stat"><b>1 Cut</b><span>Flip on Long Edge</span></div>
      </div>

      <div class="cv-name">
        <div class="cv-field"><span>Name</span><span class="cv-line"></span></div>
        <div class="cv-field"><span>Class</span><span class="cv-line"></span></div>
        <div class="cv-field"><span>Teacher</span><span class="cv-line"></span></div>
      </div>
    </div>
    <footer class="cv-foot">
      <div class="cv-qr">${qrSvg(hubUrl)}</div>
      <div class="cv-foot-txt">
        <div class="cv-issued">Issued by ${brandSpan()}</div>
        <div class="cv-url">Scan for all ${data.lessons.length} audio 1-Min Recaps &amp; Hide &amp; Blurt mode &middot; historystep.co.uk</div>
      </div>
      <div class="cv-ed">A5 Cut Deck</div>
    </footer>
  </section>`;
}

function renderGuideIndex({ data, meta, totalPages }) {
  const n = data.lessons.length;
  const compact = n > 18;
  const rows = data.lessons
    .map((l, i) => {
      const sheetFront = 3 + Math.floor(i / 2) * 2;
      const slot = i % 2 === 0 ? 'Top' : 'Bottom';
      return `
      <tr>
        <td class="tr-kt">${esc(l.kt)}</td>
        <td class="tr-q">${esc(l.hookQuestion)}</td>
        <td class="tr-pg">p.${sheetFront} ${slot}</td>
        <td class="tr-chk"><span class="sq"></span></td>
        <td class="tr-chk"><span class="sq"></span></td>
        <td class="tr-chk"><span class="sq"></span></td>
      </tr>`;
    })
    .join('');

  return `
  <section class="page guide${compact ? ' is-compact' : ''}" data-page="2" data-kind="guide">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Print, Cut &amp; Self-Test Guide</div>
      <div class="mini-right">${esc(meta.shortTitle)}</div>
    </header>

    <div class="print-box">
      <b>PRINT &amp; CUT INSTRUCTIONS</b>
      <p>Print <b>Pages 3–${totalPages}</b> on <b>160gsm A4 card</b>, double-sided (<b>Flip on Long Edge</b>), at 100% scale. Make <b>1 straight horizontal cut</b> along the dashed centre line to create <b>${n} double-sided A5 cards</b>${n % 2 === 1 ? ' plus <b>1 Bonus Self-Test Card</b>' : ''}.</p>
    </div>

    <div class="how-grid">
      <div class="how-card">
        <div class="how-num">1</div>
        <div>
          <b>Box 1: Test Daily</b>
          <p>Tricky cards where you miss dates, names, or the verdict. Cover the Front, say 3 facts aloud, then flip.</p>
        </div>
      </div>
      <div class="how-card">
        <div class="how-num">2</div>
        <div>
          <b>Box 2: Every 3 Days</b>
          <p>Cards you can recall cleanly once. Now add 1–2 Going Deeper details from the Back to boost precision.</p>
        </div>
      </div>
      <div class="how-card">
        <div class="how-num">3</div>
        <div>
          <b>Box 3: Weekly</b>
          <p>Locked-in cards. Mix them across Key Topics once a week to defend your verdict and <i>Or argue</i> line.</p>
        </div>
      </div>
    </div>

    <div class="tr-wrap">
      <div class="sec-h">Complete Card Index <span>${n} Double-Sided A5 Cards &middot; Pages 3–${totalPages}</span></div>
      <table class="tr-table">
        <thead>
          <tr>
            <th>Topic</th>
            <th class="th-q">Card Question</th>
            <th>Sheet / Slot</th>
            <th>Box 1</th>
            <th>Box 2</th>
            <th>Box 3</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>

    <footer class="footer">
      ${brandSpan()}
      <span>A5 Revision Cards &middot; historystep.co.uk &middot; Page 2 of ${totalPages}</span>
    </footer>
  </section>`;
}

function renderCardFront({ meta, lesson }) {
  const lessonId = lesson.lessonId || lesson.id;
  const qrUrl = `https://historystep.co.uk/${meta.slug}/?recap=${encodeURIComponent(lessonId)}`;
  const winIdx = Number(lesson.judgement?.winningNodeIndex ?? 0);
  const labels = getLensLabels(lesson.lens);

  const rowsHtml = lesson.nodes
    .map((n, i) => {
      const isWin = i === winIdx;
      const teaserPills = (n.boost || [])
        .map((b) => `<span class="cf-teaser-pill">${esc(b)}</span>`)
        .join('');
      return `
      <div class="cf-row${isWin ? ' is-win' : ''}">
        <div class="cf-row-left">
          <div class="cf-row-top">
            <span class="cf-num">${i + 1}</span>
            <span class="cf-tag">${esc(n.tag)}</span>
            <h3 class="cf-head">${esc(n.headline)}</h3>
            ${isWin ? `<span class="cf-win-pill">${esc(labels.winPill)}</span>` : ''}
          </div>
          <div class="cf-chips">
            ${(n.chips || []).map((c) => `<span class="cf-chip">${esc(c)}</span>`).join('')}
          </div>
        </div>
        <div class="cf-row-right">
          <div class="cf-jbar">
            <span class="cf-jrole">${esc(isWin ? labels.winTag : labels.normalTag)}</span>
            <span>${esc(n.judgementLine || '')}</span>
          </div>
          <div class="cf-teaser">
            <span class="cf-teaser-lbl">ON BACK:</span>
            <div class="cf-teaser-pills">${teaserPills}</div>
          </div>
        </div>
      </div>`;
    })
    .join('');

  return `
  <article class="card-frame card-front" data-fit="0" data-lesson="${esc(lessonId)}" data-kt="${esc(lesson.kt)}" style="--card-accent:${esc(meta.accentHex)};">
    <header class="cf-header">
      <div class="cf-h-left">
        <div class="cf-eyebrow">
          <span class="cf-kt">${esc(lesson.kt)}</span>
          <span>${esc(meta.shortTitle.toUpperCase())} &middot; FRONT — CORE FACTS &amp; VERDICT</span>
        </div>
        <h2 class="cf-q">${esc(lesson.hookQuestion)}</h2>
      </div>
      <div class="cf-qr-box">
        <div class="cf-qr">${qrSvg(qrUrl)}</div>
        <div class="cf-qr-lbl">1-MIN AUDIO</div>
      </div>
    </header>

    <div class="cf-body">
      <div class="cf-rows">${rowsHtml}</div>

      <div class="cf-verdict">
        <div class="cf-v-left">
          <span class="cf-v-badge">${esc(lesson.judgement?.badge || 'VERDICT • KEY FACTOR')}</span>
          <div class="cf-v-head">${esc(lesson.judgement?.headline || '')}</div>
          <div class="cf-v-sub">${esc(lesson.judgement?.sub || '')}</div>
        </div>
        <div class="cf-v-right">
          <div class="cf-arg-lbl">OR ARGUE:</div>
          <div class="cf-arg-txt">${esc(cleanCounter(lesson.judgement?.counter || ''))}</div>
        </div>
      </div>

      <footer class="cf-foot">
        ${brandSpan()}
        <span>Flip for 9 Going Deeper details &amp; links &#8635; &middot; historystep.co.uk</span>
      </footer>
    </div>
  </article>`;
}

function renderCardBack({ meta, lesson }) {
  const lessonId = lesson.lessonId || lesson.id;
  const winIdx = Number(lesson.judgement?.winningNodeIndex ?? 0);
  const cols = lesson.nodes
    .map((n, i) => {
      const isWin = i === winIdx;
      const items = (n.boostDetails || [])
        .map(
          (b) => `
        <div class="cb-item">
          <div class="cb-item-t">${esc(b.title)}</div>
          <p class="cb-item-d">${esc(b.detail)}</p>
          <p class="cb-item-l">&rarr; ${esc(b.link)}</p>
        </div>`,
        )
        .join('');
      return `
      <div class="cb-col${isWin ? ' is-win' : ''}">
        <div class="cb-col-head">
          <span class="cb-col-num">${i + 1}</span>
          <span class="cb-col-ttl">${esc(n.headline)}</span>
        </div>
        <div class="cb-items">${items}</div>
      </div>`;
    })
    .join('');

  return `
  <article class="card-frame card-back" data-fit="0" data-lesson="${esc(lessonId)}" data-kt="${esc(lesson.kt)}" style="--card-accent:${esc(meta.accentHex)};">
    <header class="cb-header">
      <div class="cb-h-left">
        <span class="cf-kt">${esc(lesson.kt)}</span>
        <h2 class="cb-q">Going Deeper: ${esc(lesson.hookQuestion)}</h2>
      </div>
      <span class="cb-side-lbl">BACK &middot; 9 DETAILS &amp; EXAM LINKS</span>
    </header>

    <div class="cb-body">
      <div class="cb-grid">${cols}</div>

      <footer class="cf-foot">
        ${brandSpan()}
        <span>Card ${esc(lesson.kt)} &middot; Flip for Core Facts &amp; Verdict &#8635; &middot; historystep.co.uk</span>
      </footer>
    </div>
  </article>`;
}

function renderBonusFront({ meta }) {
  const hubUrl = `https://historystep.co.uk/${meta.slug}/?recap=1`;
  const steps = [
    {
      num: 1,
      tag: 'RECALL',
      head: 'Name the 3 Core Facts',
      chips: ['Cover the Front', '3 facts per row', 'Key dates & names'],
      role: 'AIM →',
      jline: 'Recall 9 sharp facts aloud from memory',
      teaser: ['Dates', 'Key names', 'Core events'],
      win: false,
    },
    {
      num: 2,
      tag: 'EXPLAIN',
      head: 'Defend Your Verdict',
      chips: ['Pick winning row', 'Why it beats others', 'State 1 Or argue'],
      role: 'AIM →',
      jline: 'Build a clear, balanced historical judgement',
      teaser: ['Cause vs trigger', 'Counter-claim', 'Link back'],
      win: false,
    },
    {
      num: 3,
      tag: 'STRETCH',
      head: 'Flip & Add Precision',
      chips: ['Pick 2 Back clues', 'Check → link lines', 'Fix every gap'],
      role: '★ AIM →',
      jline: 'Turn core facts into exact, high-level evidence',
      teaser: ['Flip card', 'Unpack 2 clues', 'Move box up'],
      win: true,
    },
  ];

  const rowsHtml = steps
    .map(
      (s) => `
      <div class="cf-row${s.win ? ' is-win' : ''}">
        <div class="cf-row-left">
          <div class="cf-row-top">
            <span class="cf-num">${s.num}</span>
            <span class="cf-tag">${s.tag}</span>
            <h3 class="cf-head">${s.head}</h3>
            ${s.win ? '<span class="cf-win-pill">★ TOP PRECISION</span>' : ''}
          </div>
          <div class="cf-chips">${s.chips.map((c) => `<span class="cf-chip">${c}</span>`).join('')}</div>
        </div>
        <div class="cf-row-right">
          <div class="cf-jbar"><span class="cf-jrole">${s.role}</span><span>${s.jline}</span></div>
          <div class="cf-teaser">
            <span class="cf-teaser-lbl">CHECK:</span>
            <div class="cf-teaser-pills">${s.teaser.map((t) => `<span class="cf-teaser-pill">${t}</span>`).join('')}</div>
          </div>
        </div>
      </div>`,
    )
    .join('');

  return `
  <article class="card-frame card-front bonus-card" data-fit="0" data-kt="BONUS" style="--card-accent:${esc(meta.accentHex)};">
    <header class="cf-header">
      <div class="cf-h-left">
        <div class="cf-eyebrow">
          <span class="cf-kt">BONUS</span>
          <span>${esc(meta.shortTitle.toUpperCase())} &middot; SELF-TEST CARD</span>
        </div>
        <h2 class="cf-q">3-Step Quick-Check Routine (Use With Any Card)</h2>
      </div>
      <div class="cf-qr-box">
        <div class="cf-qr">${qrSvg(hubUrl)}</div>
        <div class="cf-qr-lbl">ALL RECAPS</div>
      </div>
    </header>

    <div class="cf-body">
      <div class="cf-rows">${rowsHtml}</div>

      <div class="cf-verdict">
        <div class="cf-v-left">
          <span class="cf-v-badge">LEITNER BOX RULE</span>
          <div class="cf-v-head">Move a card up ONLY when all 3 steps are clean</div>
          <div class="cf-v-sub">Box 1 (Daily) &rarr; Box 2 (Every 3 days) &rarr; Box 3 (Weekly check)</div>
        </div>
        <div class="cf-v-right">
          <div class="cf-arg-lbl">PAIR WITH A FRIEND:</div>
          <div class="cf-arg-txt">Swap decks, read one question aloud, and award 1 point per core fact plus 2 for a reasoned verdict.</div>
        </div>
      </div>

      <footer class="cf-foot">
        ${brandSpan()}
        <span>Flip for your My Tricky Cards Tracker &#8635; &middot; historystep.co.uk</span>
      </footer>
    </div>
  </article>`;
}

function renderBonusBack({ meta }) {
  const rows = Array.from({ length: 10 }, () => '<tr><td class="bn-a"></td><td class="bn-b"></td></tr>').join('');
  return `
  <article class="card-frame card-back bonus-card" data-fit="0" data-kt="BONUS" style="--card-accent:${esc(meta.accentHex)};">
    <header class="cb-header">
      <div class="cb-h-left">
        <span class="cf-kt">BONUS</span>
        <h2 class="cb-q">My Tricky Cards &amp; Re-Test Tracker</h2>
      </div>
      <span class="cb-side-lbl">BACK &middot; KEEP AT FRONT OF DECK</span>
    </header>
    <div class="cb-body">
      <p class="bn-lead">Write down any card number, date, or key term that keeps catching you out. Test this card first before every revision session.</p>
      <table class="bn-table">
        <thead>
          <tr>
            <th class="bn-a">Card / Date / Key Term</th>
            <th class="bn-b">Quick reminder &amp; link to the question</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
      <footer class="cf-foot">
        ${brandSpan()}
        <span>Bonus Self-Test Card &middot; ${esc(meta.shortTitle)} &middot; historystep.co.uk</span>
      </footer>
    </div>
  </article>`;
}

function buildHtml({ data, meta, coverUri }) {
  const ktSummary = buildKtSummary(data.lessons, meta.ktNames);
  const pairs = [];
  for (let i = 0; i < data.lessons.length; i += 2) {
    pairs.push([data.lessons[i], data.lessons[i + 1] || null]);
  }
  const totalPages = 2 + pairs.length * 2;

  const pages = [];
  pages.push(renderCover({ data, meta, coverUri, totalPages, ktSummary }));
  pages.push(renderGuideIndex({ data, meta, totalPages }));

  pairs.forEach(([a, b], pIdx) => {
    const frontPageNo = 3 + pIdx * 2;
    const backPageNo = frontPageNo + 1;
    const topFront = renderCardFront({ meta, lesson: a });
    const botFront = b ? renderCardFront({ meta, lesson: b }) : renderBonusFront({ meta });
    const topBack = renderCardBack({ meta, lesson: a });
    const botBack = b ? renderCardBack({ meta, lesson: b }) : renderBonusBack({ meta });

    pages.push(`
    <section class="page card-sheet" data-page="${frontPageNo}" data-kind="card-front-sheet">
      <div class="card-slot slot-top">${topFront}</div>
      <div class="cut-guide" aria-hidden="true"><span>&#9986;</span><span>&#9986;</span></div>
      <div class="card-slot slot-bot">${botFront}</div>
    </section>`);

    pages.push(`
    <section class="page card-sheet" data-page="${backPageNo}" data-kind="card-back-sheet">
      <div class="card-slot slot-top">${topBack}</div>
      <div class="cut-guide" aria-hidden="true"><span>&#9986;</span><span>&#9986;</span></div>
      <div class="card-slot slot-bot">${botBack}</div>
    </section>`);
  });

  const css = `
    @font-face {
      font-family: 'Lora';
      src: url('file:///c:/Projects/the-history-revision-hub/public/fonts/lora-normal-latin-_JOuMwr7Iw.woff2') format('woff2');
      font-weight: 400 700;
      font-style: normal;
    }
    @font-face {
      font-family: 'Lora';
      src: url('file:///c:/Projects/the-history-revision-hub/public/fonts/lora-italic-latin-OuMw_LIftL.woff2') format('woff2');
      font-weight: 400 700;
      font-style: italic;
    }
    @font-face {
      font-family: 'Inter';
      src: url('file:///c:/Projects/the-history-revision-hub/public/fonts/inter-normal-latin-50SjIa1ZL7.woff2') format('woff2');
      font-weight: 400 800;
      font-style: normal;
    }

    @page { size: 210mm 297mm; margin: 0; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 210mm;
      background: #ffffff;
      color: #0f172a;
      font-family: 'Inter', -apple-system, Helvetica, Arial, sans-serif;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    .page {
      width: 210mm;
      height: 297mm;
      position: relative;
      background: #ffffff;
      overflow: hidden;
      page-break-after: always;
      break-after: page;
    }
    .page:last-child { page-break-after: auto; break-after: auto; }

    /* ---------- Page 1: Cover (Tight Photo Mat) ---------- */
    .page.cover { display: flex; flex-direction: column; justify-content: space-between; }
    .cv-mast { background: var(--cv-accent); color: #ffffff; flex-shrink: 0; }
    .cv-mast-in {
      padding: 5.2mm 9mm;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-weight: 800;
      letter-spacing: 0.14em;
      font-size: 9pt;
    }
    .cv-series { font-size: 8pt; letter-spacing: 0.1em; opacity: 0.92; }
    .cv-body {
      flex: 1;
      padding: 9mm 9mm 6mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 4.5mm;
    }
    .cv-eyebrow {
      font-size: 8pt;
      font-weight: 800;
      letter-spacing: 0.12em;
      color: var(--cv-accent);
      text-transform: uppercase;
      margin-bottom: 2.2mm;
    }
    .cv-title { font-family: 'Lora', Georgia, serif; font-size: 29pt; font-weight: 700; line-height: 1.1; color: #0f172a; }
    .cv-sub { font-size: 10pt; line-height: 1.4; color: #334155; margin-top: 2.6mm; }
    .cv-plate {
      display: flex;
      flex-direction: column;
      align-items: center;
      align-self: center;
      max-width: 100%;
      border: 1pt solid #cbd5e1;
      background: #faf7f0;
      padding: 3mm 3mm 2.4mm;
      border-radius: 2mm;
    }
    .cv-frame {
      height: 102mm;
      width: fit-content;
      max-width: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 0.7pt solid #94a3b8;
      background: #0f172a;
      overflow: hidden;
    }
    .cv-frame img { height: 100%; width: auto; max-width: 100%; object-fit: contain; display: block; }
    .cv-plate figcaption {
      font-family: 'Lora', Georgia, serif;
      font-style: italic;
      font-size: 8.2pt;
      color: #334155;
      text-align: center;
      margin-top: 2mm;
    }
    .cv-kts-lbl {
      font-size: 7.8pt;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--cv-accent);
      margin-bottom: 2mm;
    }
    .cv-kts { display: grid; gap: 2.5mm; }
    .cv-kt { border: 0.9pt solid #0f172a; border-radius: 1.8mm; padding: 2.4mm 3mm; background: #ffffff; }
    .cv-kt-id { font-size: 7.6pt; font-weight: 800; letter-spacing: 0.06em; color: var(--cv-accent); text-transform: uppercase; }
    .cv-kt-name { font-family: 'Lora', Georgia, serif; font-size: 9.2pt; font-weight: 700; color: #0f172a; line-height: 1.24; margin: 0.8mm 0; }
    .cv-kt-cnt { font-size: 7.6pt; font-weight: 600; color: #475569; }
    .cv-stats {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      border: 1.1pt solid #0f172a;
      border-radius: 1.8mm;
      overflow: hidden;
    }
    .cv-stat { padding: 2.8mm 3mm; text-align: center; border-right: 0.8pt solid #cbd5e1; display: flex; flex-direction: column; gap: 0.6mm; }
    .cv-stat:last-child { border-right: none; }
    .cv-stat b { font-family: 'Lora', Georgia, serif; font-size: 12pt; color: var(--cv-accent); }
    .cv-stat span { font-size: 7.6pt; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #334155; }
    .cv-name { display: grid; grid-template-columns: 1.4fr 0.8fr 1fr; gap: 5mm; padding-top: 1.5mm; }
    .cv-field { display: flex; align-items: flex-end; gap: 2mm; font-size: 8.6pt; font-weight: 700; color: #0f172a; }
    .cv-line { flex: 1; border-bottom: 0.9pt solid #0f172a; height: 4.5mm; }
    .cv-foot {
      border-top: 1.6pt solid var(--cv-accent);
      background: #f8fafc;
      padding: 3.8mm 9mm 4.2mm;
      display: flex;
      align-items: center;
      gap: 4mm;
      flex-shrink: 0;
    }
    .cv-qr { width: 16mm; height: 16mm; border: 0.8pt solid #0f172a; padding: 0.8mm; background: #ffffff; flex-shrink: 0; }
    .cv-qr svg { width: 100%; height: 100%; display: block; }
    .cv-foot-txt { flex: 1; }
    .cv-issued { font-size: 8.4pt; font-weight: 800; color: #0f172a; }
    .cv-url { font-size: 7.6pt; color: #334155; margin-top: 0.8mm; }
    .cv-ed { font-size: 7.6pt; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase; border: 0.9pt solid #0f172a; padding: 1.3mm 2.6mm; border-radius: 1.2mm; white-space: nowrap; }

    /* ---------- Page 2: Guide & Index (Pure Monochrome) ---------- */
    .page.guide {
      padding: 8mm 9mm 7mm;
      display: flex;
      flex-direction: column;
      gap: 3.2mm;
      justify-content: space-between;
      color: #000000;
    }
    .mini-bar { display: flex; align-items: center; justify-content: space-between; border-bottom: 1.5pt solid #000000; padding-bottom: 2mm; flex-shrink: 0; }
    .brand { font-size: 7.6pt; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; }
    .mini-right { font-size: 7.6pt; font-weight: 700; }
    .print-box { border: 1.3pt solid #000000; border-left-width: 4pt; border-radius: 2mm; padding: 2.8mm 3.8mm; font-size: 8pt; line-height: 1.38; }
    .print-box > b { display: block; font-size: 7.4pt; letter-spacing: 0.06em; margin-bottom: 0.8mm; }
    .how-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3mm; }
    .how-card { border: 1pt solid #000000; border-radius: 2mm; padding: 2.5mm 3mm; display: flex; gap: 2.3mm; align-items: flex-start; }
    .how-num { width: 5.6mm; height: 5.6mm; border: 1.2pt solid #000000; border-radius: 999px; font-size: 8.2pt; font-weight: 800; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .how-card b { display: block; font-size: 7.9pt; margin-bottom: 0.6mm; }
    .how-card p { font-size: 7.2pt; line-height: 1.3; }
    .tr-wrap { flex: 1; display: flex; flex-direction: column; }
    .sec-h { font-size: 8pt; font-weight: 800; letter-spacing: 0.07em; text-transform: uppercase; border-bottom: 1.2pt solid #000000; padding-bottom: 1.2mm; margin-bottom: 1.6mm; display: flex; justify-content: space-between; align-items: baseline; }
    .sec-h span { font-size: 7.1pt; font-weight: 600; text-transform: none; letter-spacing: 0; }
    .tr-table { width: 100%; border-collapse: collapse; font-size: 8.1pt; flex: 1; }
    .guide.is-compact .tr-table { font-size: 7.5pt; }
    .tr-table th { border-bottom: 1.1pt solid #000000; padding: 1.6mm 1.4mm; font-size: 6.7pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; text-align: center; }
    .tr-table th.th-q { text-align: left; }
    .tr-table td { border-bottom: 0.6pt solid #000000; padding: 2.5mm 1.4mm; vertical-align: middle; }
    .guide.is-compact .tr-table td { padding: 1.75mm 1.3mm; }
    .tr-kt { font-weight: 800; white-space: nowrap; width: 17mm; }
    .tr-q { font-family: 'Lora', Georgia, serif; font-weight: 600; }
    .tr-pg { text-align: center; font-weight: 700; width: 22mm; white-space: nowrap; font-size: 7.3pt; }
    .tr-chk { text-align: center; width: 12mm; }
    .sq { display: inline-block; width: 3.4mm; height: 3.4mm; border: 0.9pt solid #000000; vertical-align: middle; }
    .footer { border-top: 0.7pt solid #000000; padding-top: 1.5mm; display: flex; justify-content: space-between; font-size: 6.9pt; font-weight: 600; flex-shrink: 0; }

    /* ---------- Duplex A4 Sheet = 2 x A5 Landscape Slots (Symmetric 6.5mm Margins) ---------- */
    .page.card-sheet { display: flex; flex-direction: column; position: relative; }
    .card-slot { width: 210mm; height: 148.5mm; padding: 6.5mm; display: flex; flex-direction: column; overflow: hidden; }
    .cut-guide {
      position: absolute;
      left: 0;
      right: 0;
      top: 148.5mm;
      height: 0;
      border-top: 0.5pt dashed #64748b;
      display: flex;
      justify-content: space-between;
      align-items: center;
      pointer-events: none;
    }
    .cut-guide span { font-size: 7.5pt; line-height: 1; color: #64748b; background: #ffffff; padding: 0 1.2mm; transform: translateY(-50%); }

    .card-frame {
      width: 100%;
      height: 100%;
      border: 1.2pt solid var(--card-accent);
      border-radius: 2.6mm;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      background: #faf7f0;
    }

    /* Shared dark header band & cream KT badge */
    .cf-kt {
      display: inline-block;
      background: #fef3c7;
      color: #0f172a;
      font-size: 6.3pt;
      font-weight: 800;
      letter-spacing: 0.05em;
      padding: 0.45mm 1.7mm;
      border-radius: 1mm;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .cf-foot {
      border-top: 0.6pt solid #cbd5e1;
      padding-top: 1mm;
      display: flex;
      justify-content: space-between;
      font-size: 5.8pt;
      font-weight: 600;
      color: #475569;
      flex-shrink: 0;
    }

    /* ---------- Card Front v2 (3 Horizontal Split Rows + Semantic Colour) ---------- */
    .cf-header {
      background: var(--card-accent);
      color: #ffffff;
      padding: 2.4mm 3.4mm;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 3mm;
      flex-shrink: 0;
    }
    .cf-h-left { flex: 1; min-width: 0; }
    .cf-eyebrow {
      display: flex;
      align-items: center;
      gap: 2mm;
      font-size: 6pt;
      font-weight: 700;
      letter-spacing: 0.06em;
      color: #e2e8f0;
      margin-bottom: 0.8mm;
    }
    .cf-q { font-family: 'Lora', Georgia, serif; font-size: 13pt; font-weight: 700; line-height: 1.14; color: #ffffff; }
    .cf-qr-box {
      background: #ffffff;
      border-radius: 1.4mm;
      padding: 0.9mm 1mm 0.7mm;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.4mm;
      flex-shrink: 0;
    }
    .cf-qr { width: 11.2mm; height: 11.2mm; background: #ffffff; }
    .cf-qr svg { width: 100%; height: 100%; display: block; }
    .cf-qr-lbl { font-size: 5pt; font-weight: 800; letter-spacing: 0.05em; color: #0f172a; white-space: nowrap; }

    .cf-body {
      flex: 1;
      padding: 2.3mm 3.2mm 1.9mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 2mm;
      min-height: 0;
      background: #faf7f0;
    }
    .cf-rows {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 2mm;
      min-height: 0;
    }
    .cf-row {
      flex: 1;
      display: grid;
      grid-template-columns: 1.1fr 0.9fr;
      gap: 2.5mm;
      background: #ffffff;
      border: 0.85pt solid #cbd5e1;
      border-radius: 2mm;
      padding: 2mm 2.6mm;
      align-items: stretch;
      min-height: 0;
    }
    .cf-row.is-win {
      background: #ecfdf5;
      border: 1.4pt solid #047857;
    }
    .cf-row-left {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 1.4mm;
      min-width: 0;
    }
    .cf-row-top {
      display: flex;
      align-items: center;
      gap: 1.5mm;
      flex-wrap: nowrap;
      min-width: 0;
    }
    .cf-num {
      width: 4.8mm;
      height: 4.8mm;
      border-radius: 999px;
      background: var(--card-accent);
      color: #ffffff;
      font-size: 7pt;
      font-weight: 800;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .cf-row.is-win .cf-num { background: #047857; }
    .cf-tag {
      font-size: 5.5pt;
      font-weight: 800;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      border: 0.6pt solid #94a3b8;
      background: #f8fafc;
      color: #334155;
      border-radius: 0.9mm;
      padding: 0.35mm 1.3mm;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .cf-row.is-win .cf-tag { border-color: #047857; background: #ffffff; color: #065f46; }
    .cf-head {
      font-family: 'Lora', Georgia, serif;
      font-size: 9.8pt;
      font-weight: 700;
      line-height: 1.15;
      color: #0f172a;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      min-width: 0;
    }
    .cf-win-pill {
      margin-left: auto;
      background: #047857;
      color: #ffffff;
      font-size: 5.1pt;
      font-weight: 800;
      letter-spacing: 0.04em;
      padding: 0.4mm 1.4mm;
      border-radius: 999px;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .cf-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 1.2mm 1.4mm;
      align-items: center;
    }
    .cf-chip {
      display: inline-block;
      border: 0.75pt solid #94a3b8;
      background: #f8fafc;
      color: #0f172a;
      border-radius: 999px;
      padding: 0.85mm 2.3mm;
      font-size: 7.7pt;
      font-weight: 700;
      line-height: 1.15;
      white-space: nowrap;
    }
    .cf-row.is-win .cf-chip {
      border-color: #047857;
      background: #ffffff;
      color: #064e3b;
    }

    .cf-row-right {
      border-left: 0.75pt dashed #cbd5e1;
      padding-left: 2.5mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 1.1mm;
      min-width: 0;
    }
    .cf-row.is-win .cf-row-right { border-left-color: #6ee7b7; }
    .cf-jbar {
      background: #fffbeb;
      border: 0.5pt solid #fde68a;
      border-left: 2.4pt solid #b45309;
      border-radius: 0 1.2mm 1.2mm 0;
      padding: 1.1mm 1.8mm;
      font-size: 7.5pt;
      font-weight: 700;
      line-height: 1.22;
      color: #0f172a;
    }
    .cf-row.is-win .cf-jbar {
      background: #ffffff;
      border-color: #a7f3d0;
      border-left: 2.4pt solid #047857;
      color: #064e3b;
    }
    .cf-jrole { font-size: 6.1pt; font-weight: 800; letter-spacing: 0.04em; color: #92400e; margin-right: 0.9mm; }
    .cf-row.is-win .cf-jrole { color: #047857; }
    .cf-teaser { display: flex; align-items: center; gap: 1.1mm; flex-wrap: nowrap; min-width: 0; }
    .cf-teaser-lbl { font-size: 5.2pt; font-weight: 800; letter-spacing: 0.05em; color: #475569; white-space: nowrap; flex-shrink: 0; }
    .cf-teaser-pills { display: flex; flex-wrap: wrap; gap: 0.9mm; min-width: 0; }
    .cf-teaser-pill {
      font-size: 5.9pt;
      font-weight: 600;
      background: #f1f5f9;
      border: 0.5pt solid #cbd5e1;
      color: #334155;
      border-radius: 1mm;
      padding: 0.4mm 1.3mm;
      white-space: nowrap;
    }
    .cf-row.is-win .cf-teaser-pill { background: #ffffff; border-color: #a7f3d0; color: #065f46; }

    .cf-verdict {
      background: #ecfdf5;
      border: 1.25pt solid #047857;
      border-left-width: 4pt;
      border-radius: 2mm;
      padding: 1.9mm 2.8mm;
      display: grid;
      grid-template-columns: 1.22fr 0.98fr;
      gap: 3mm;
      align-items: center;
      flex-shrink: 0;
    }
    .cf-v-badge {
      display: inline-block;
      background: #047857;
      color: #ffffff;
      font-size: 5.4pt;
      font-weight: 800;
      letter-spacing: 0.06em;
      padding: 0.4mm 1.5mm;
      border-radius: 0.8mm;
      margin-bottom: 0.6mm;
    }
    .cf-v-head { font-family: 'Lora', Georgia, serif; font-size: 10pt; font-weight: 700; line-height: 1.16; color: #064e3b; }
    .cf-v-sub { font-size: 7.5pt; line-height: 1.24; color: #0f172a; margin-top: 0.5mm; }
    .cf-v-right { border-left: 0.8pt dashed #047857; padding-left: 2.8mm; }
    .cf-arg-lbl { font-size: 6.4pt; font-weight: 800; letter-spacing: 0.05em; color: #065f46; margin-bottom: 0.5mm; }
    .cf-arg-txt { font-size: 7.5pt; line-height: 1.25; color: #0f172a; }

    /* Front adaptive fit ladder */
    .card-front[data-fit="1"] .cf-q { font-size: 11.8pt; }
    .card-front[data-fit="1"] .cf-head { font-size: 9pt; }
    .card-front[data-fit="1"] .cf-chip { font-size: 7.2pt; padding: 0.65mm 1.8mm; }
    .card-front[data-fit="1"] .cf-jbar { font-size: 7.1pt; padding: 0.85mm 1.4mm; }
    .card-front[data-fit="1"] .cf-teaser-pill { font-size: 5.5pt; padding: 0.3mm 1mm; }
    .card-front[data-fit="1"] .cf-body { padding: 1.8mm 2.8mm 1.6mm; gap: 1.5mm; }
    .card-front[data-fit="1"] .cf-rows { gap: 1.5mm; }
    .card-front[data-fit="1"] .cf-row { padding: 1.5mm 2.2mm; }
    .card-front[data-fit="2"] .cf-q { font-size: 11pt; }
    .card-front[data-fit="2"] .cf-head { font-size: 8.5pt; }
    .card-front[data-fit="2"] .cf-chip { font-size: 6.7pt; padding: 0.5mm 1.5mm; }
    .card-front[data-fit="2"] .cf-jbar { font-size: 6.7pt; }
    .card-front[data-fit="2"] .cf-teaser { display: none; }
    .card-front[data-fit="2"] .cf-verdict { padding: 1.4mm 2.2mm; }

    /* ---------- Card Back v2 (Zero Dead Gaps, Sub-Cards & Tinted → Strips) ---------- */
    .cb-header {
      background: var(--card-accent);
      color: #ffffff;
      padding: 1.8mm 3mm;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 2.5mm;
      flex-shrink: 0;
    }
    .cb-h-left { display: flex; align-items: center; gap: 2mm; min-width: 0; flex: 1; }
    .cb-q {
      font-family: 'Lora', Georgia, serif;
      font-size: 9.8pt;
      font-weight: 700;
      line-height: 1.15;
      color: #ffffff;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .cb-side-lbl { font-size: 5.6pt; font-weight: 800; letter-spacing: 0.06em; color: #e2e8f0; white-space: nowrap; }

    .cb-body {
      flex: 1;
      padding: 2mm 2.6mm 1.7mm;
      display: flex;
      flex-direction: column;
      gap: 1.4mm;
      min-height: 0;
      background: #faf7f0;
    }
    .cb-grid {
      flex: 1;
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 2mm;
      min-height: 0;
    }
    .cb-col {
      border: 0.8pt solid #94a3b8;
      border-radius: 1.7mm;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      min-height: 0;
      background: #f1f5f9;
    }
    .cb-col.is-win {
      border: 1.2pt solid #047857;
      background: #ecfdf5;
    }
    .cb-col-head {
      background: var(--card-accent);
      color: #ffffff;
      padding: 1.1mm 1.8mm;
      display: flex;
      align-items: center;
      gap: 1.3mm;
      flex-shrink: 0;
    }
    .cb-col.is-win .cb-col-head { background: #047857; }
    .cb-col-num {
      font-size: 6pt;
      font-weight: 800;
      background: #ffffff;
      color: #0f172a;
      width: 3.8mm;
      height: 3.8mm;
      border-radius: 999px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .cb-col.is-win .cb-col-num { color: #047857; }
    .cb-col-ttl {
      font-family: 'Lora', Georgia, serif;
      font-size: 7pt;
      font-weight: 700;
      line-height: 1.12;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .cb-items {
      flex: 1;
      padding: 1.3mm;
      display: flex;
      flex-direction: column;
      gap: 1.2mm;
      min-height: 0;
    }
    .cb-item {
      flex: 1;
      background: #ffffff;
      border: 0.6pt solid #cbd5e1;
      border-radius: 1.2mm;
      padding: 1.3mm 1.8mm;
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 0.45mm;
      min-height: 0;
    }
    .cb-col.is-win .cb-item { border-color: #a7f3d0; }
    .cb-item-t { font-weight: 800; color: #0f172a; line-height: 1.14; }
    .cb-item-d { font-weight: 400; color: #1e293b; }
    .cb-item-l {
      background: #fffbeb;
      border-left: 2pt solid #b45309;
      border-radius: 0 0.9mm 0.9mm 0;
      padding: 0.65mm 1.3mm;
      color: #78350f;
      font-weight: 700;
      font-style: normal;
      margin-top: 0.55mm;
    }
    .cb-col.is-win .cb-item-l {
      background: #ecfdf5;
      border-left-color: #047857;
      color: #065f46;
    }

    /* 6-step adaptive fit ladder: largest crisp text with 0px overflow */
    .card-back[data-fit="0"] .cb-item-t { font-size: 7.7pt; }
    .card-back[data-fit="0"] .cb-item-d { font-size: 7.25pt; line-height: 1.23; }
    .card-back[data-fit="0"] .cb-item-l { font-size: 6.8pt; line-height: 1.19; }

    .card-back[data-fit="1"] .cb-item-t { font-size: 7.4pt; }
    .card-back[data-fit="1"] .cb-item-d { font-size: 6.95pt; line-height: 1.2; }
    .card-back[data-fit="1"] .cb-item-l { font-size: 6.55pt; line-height: 1.17; padding: 0.55mm 1.2mm; }
    .card-back[data-fit="1"] .cb-item { padding: 1.1mm 1.6mm; }

    .card-back[data-fit="2"] .cb-item-t { font-size: 7.1pt; }
    .card-back[data-fit="2"] .cb-item-d { font-size: 6.65pt; line-height: 1.18; }
    .card-back[data-fit="2"] .cb-item-l { font-size: 6.3pt; line-height: 1.15; padding: 0.5mm 1.1mm; }
    .card-back[data-fit="2"] .cb-items { padding: 1.1mm; gap: 1mm; }
    .card-back[data-fit="2"] .cb-item { padding: 1mm 1.5mm; gap: 0.35mm; }

    .card-back[data-fit="3"] .cb-item-t { font-size: 6.8pt; }
    .card-back[data-fit="3"] .cb-item-d { font-size: 6.4pt; line-height: 1.16; }
    .card-back[data-fit="3"] .cb-item-l { font-size: 6.05pt; line-height: 1.14; padding: 0.45mm 1mm; margin-top: 0.4mm; }
    .card-back[data-fit="3"] .cb-items { padding: 1mm; gap: 0.9mm; }
    .card-back[data-fit="3"] .cb-item { padding: 0.9mm 1.4mm; gap: 0.3mm; }

    .card-back[data-fit="4"] .cb-item-t { font-size: 6.55pt; }
    .card-back[data-fit="4"] .cb-item-d { font-size: 6.2pt; line-height: 1.14; }
    .card-back[data-fit="4"] .cb-item-l { font-size: 5.85pt; line-height: 1.12; padding: 0.4mm 0.9mm; margin-top: 0.3mm; }
    .card-back[data-fit="4"] .cb-items { padding: 0.9mm; gap: 0.8mm; }
    .card-back[data-fit="4"] .cb-item { padding: 0.8mm 1.3mm; gap: 0.25mm; }

    .card-back[data-fit="5"] .cb-item-t { font-size: 6.25pt; }
    .card-back[data-fit="5"] .cb-item-d { font-size: 5.95pt; line-height: 1.12; }
    .card-back[data-fit="5"] .cb-item-l { font-size: 5.65pt; line-height: 1.1; padding: 0.35mm 0.85mm; margin-top: 0.25mm; }
    .card-back[data-fit="5"] .cb-items { padding: 0.8mm; gap: 0.7mm; }
    .card-back[data-fit="5"] .cb-item { padding: 0.7mm 1.2mm; gap: 0.2mm; }

    /* ---------- Bonus Card Back Table ---------- */
    .bn-lead { font-size: 7.4pt; line-height: 1.32; color: #1e293b; flex-shrink: 0; }
    .bn-table { width: 100%; border-collapse: collapse; border: 0.9pt solid #0f172a; background: #ffffff; flex: 1; }
    .bn-table th { border-bottom: 1pt solid #0f172a; border-right: 0.7pt dashed #64748b; padding: 1.5mm 2.2mm; font-size: 6.4pt; font-weight: 800; letter-spacing: 0.05em; text-transform: uppercase; text-align: left; background: #f1f5f9; }
    .bn-table th:last-child { border-right: none; }
    .bn-table td { height: 8.5mm; border-bottom: 0.5pt solid #475569; border-right: 0.7pt dashed #64748b; }
    .bn-table td:last-child { border-right: none; }
    .bn-a { width: 35%; }
    .bn-b { width: 65%; }
  `;

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>HistoryStep — ${esc(data.unitTitle)} Double-Sided A5 Revision Cards</title>
<style>${css}</style>
</head>
<body>${pages.join('\n')}</body>
</html>`;
}

async function compileUnit(browser, unitId, previewDir) {
  const meta = UNIT_CARD_META[unitId];
  if (!meta) throw new Error(`Unknown unitId: ${unitId}`);
  const dataPath = path.join(ROOT, 'data', 'rapid_recap', `${unitId}.json`);
  const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  const coverUri = await imageDataUri(meta.coverImage);

  const pairCount = Math.ceil(data.lessons.length / 2);
  const expectedTotal = 2 + pairCount * 2;
  if (meta.expectedPages && expectedTotal !== meta.expectedPages) {
    throw new Error(`${unitId}: expected ${meta.expectedPages} pages, computed ${expectedTotal}`);
  }

  const html = buildHtml({ data, meta, coverUri });
  const tmpHtml = path.join(ROOT, 'temp_backups', `${unitId}_1min_revision_cards.html`);
  fs.mkdirSync(path.dirname(tmpHtml), { recursive: true });
  fs.writeFileSync(tmpHtml, html, 'utf8');

  const page = await browser.newPage();
  await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 2 });
  await page.goto(`file:///${tmpHtml.replace(/\\/g, '/')}`, { waitUntil: 'networkidle0' });
  await page.evaluate(() => document.fonts.ready);

  const audit = await page.evaluate(() => {
    const fronts = Array.from(document.querySelectorAll('.card-front'));
    const backs = Array.from(document.querySelectorAll('.card-back'));

    const cardOverflows = [];
    const fitStats = { frontMax: 0, frontFitCounts: {}, backMax: 0, backFitCounts: {} };

    const checkOverflow = (card) => {
      const frameOv = Math.max(0, card.scrollHeight - card.clientHeight);
      let innerOv = 0;
      const inners = Array.from(card.querySelectorAll('.cf-body, .cf-rows, .cf-row, .cf-row-left, .cf-row-right, .cb-body, .cb-grid, .cb-col, .cb-items, .cb-item'));
      for (const c of inners) innerOv = Math.max(innerOv, Math.max(0, c.scrollHeight - c.clientHeight));
      return { frameOv, innerOv };
    };

    for (const card of fronts) {
      let fit = 0;
      card.setAttribute('data-fit', '0');
      while (fit < 2) {
        const { frameOv, innerOv } = checkOverflow(card);
        if (frameOv === 0 && innerOv === 0) break;
        fit++;
        card.setAttribute('data-fit', String(fit));
      }
      fitStats.frontMax = Math.max(fitStats.frontMax, fit);
      fitStats.frontFitCounts[fit] = (fitStats.frontFitCounts[fit] || 0) + 1;
      const finalOv = checkOverflow(card);
      if (finalOv.frameOv > 0 || finalOv.innerOv > 0) {
        cardOverflows.push({ side: 'front', kt: card.getAttribute('data-kt'), fit, ...finalOv });
      }
    }

    for (const card of backs) {
      let fit = 0;
      card.setAttribute('data-fit', '0');
      while (fit < 5) {
        const { frameOv, innerOv } = checkOverflow(card);
        if (frameOv === 0 && innerOv === 0) break;
        fit++;
        card.setAttribute('data-fit', String(fit));
      }
      fitStats.backMax = Math.max(fitStats.backMax, fit);
      fitStats.backFitCounts[fit] = (fitStats.backFitCounts[fit] || 0) + 1;
      const finalOv = checkOverflow(card);
      if (finalOv.frameOv > 0 || finalOv.innerOv > 0) {
        cardOverflows.push({ side: 'back', kt: card.getAttribute('data-kt'), fit, ...finalOv });
      }
    }

    const pages = Array.from(document.querySelectorAll('.page'));
    const pageOverflows = [];
    for (const pg of pages) {
      const ov = Math.max(0, pg.scrollHeight - pg.clientHeight);
      if (ov > 0) pageOverflows.push({ page: pg.getAttribute('data-page'), kind: pg.getAttribute('data-kind'), ov });
    }

    const cover = document.querySelector('.page.cover');
    const h1 = cover.querySelector('h1');
    const h1Pt = h1 ? Number(((parseFloat(getComputedStyle(h1).fontSize) * 72) / 96).toFixed(2)) : 0;
    let minCoverPt = 999;
    let minCoverSample = '';
    const walker = document.createTreeWalker(cover, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (!node.nodeValue || !node.nodeValue.trim()) continue;
      const el = node.parentElement;
      if (!el) continue;
      const pt = Number(((parseFloat(getComputedStyle(el).fontSize) * 72) / 96).toFixed(2));
      if (pt < minCoverPt) {
        minCoverPt = pt;
        minCoverSample = node.nodeValue.trim().slice(0, 32);
      }
    }

    const bodyText = document.body.innerText || '';
    const bannedPatterns = [
      { label: 'Pass 1', re: /\bpass\s*1\b/i },
      { label: 'Pass 2', re: /\bpass\s*2\b/i },
      { label: 'Chip:', re: /\bchip:/i },
      { label: 'Commercial Independent Edition', re: /commercial independent edition/i },
      { label: 'Edexcel', re: /\bedexcel\b/i },
      { label: 'AQA', re: /\baqa\b/i },
      { label: 'OCR', re: /\bocr\b/i },
      { label: 'iGCSE', re: /\bigcse\b/i },
      { label: 'Paper 2/3', re: /\bpaper\s*[23]\b/i },
      { label: '8/16-mark', re: /\b(?:8|16)-mark\b/i },
      { label: '3 CAUSES + VERDICT', re: /3 causes \+ verdict/i },
    ];
    const bannedHits = bannedPatterns.filter((p) => p.re.test(bodyText)).map((p) => p.label);

    return {
      totalPages: pages.length,
      pageOverflows,
      cardOverflows,
      fitStats,
      h1Pt,
      minCoverPt,
      minCoverSample,
      bannedHits,
    };
  });

  console.log(`[${unitId}] CARDS v2 AUDIT:`, JSON.stringify(audit));

  if (previewDir) {
    fs.mkdirSync(previewDir, { recursive: true });
    let densestIdx = 0;
    let densestChars = 0;
    data.lessons.forEach((l, i) => {
      const len = l.nodes
        .flatMap((n) => n.boostDetails || [])
        .reduce((a, b) => a + b.title.length + b.detail.length + b.link.length, 0);
      if (len > densestChars) {
        densestChars = len;
        densestIdx = i;
      }
    });
    const densestFrontPg = 3 + Math.floor(densestIdx / 2) * 2;
    const densestBackPg = densestFrontPg + 1;
    const wanted = new Set([1, 2, 3, 4, densestFrontPg, densestBackPg, expectedTotal - 1, expectedTotal]);

    for (const pNo of [...wanted].sort((a, b) => a - b)) {
      const el = await page.$(`.page[data-page="${pNo}"]`);
      if (!el) continue;
      const outPng = path.join(previewDir, `${unitId}_cards_p${String(pNo).padStart(2, '0')}.png`);
      await el.screenshot({ path: outPng });
      console.log(`  preview -> ${outPng}`);
    }
  }

  const outPdf = path.join(ROOT, 'public', 'pdfs', `${unitId}_1min_revision_cards.pdf`);
  fs.mkdirSync(path.dirname(outPdf), { recursive: true });
  await page.pdf({
    path: outPdf,
    format: 'A4',
    printBackground: true,
    preferCSSPageSize: true,
  });
  await page.close();

  const pdfBytes = fs.readFileSync(outPdf);
  const pdfDoc = await PDFDocument.load(pdfBytes);
  const pdfPages = pdfDoc.getPageCount();
  console.log(`[${unitId}] PDF verified: ${outPdf} (${pdfPages} pages, ${(pdfBytes.length / 1024).toFixed(1)} KB)`);

  const problems = [];
  if (audit.totalPages !== expectedTotal) problems.push(`Page count mismatch: ${audit.totalPages} !== ${expectedTotal}`);
  if (audit.pageOverflows.length) problems.push(`Page overflows: ${JSON.stringify(audit.pageOverflows)}`);
  if (audit.cardOverflows.length) problems.push(`Card overflows: ${JSON.stringify(audit.cardOverflows)}`);
  if (audit.h1Pt < 22) problems.push(`Cover h1 too small: ${audit.h1Pt}pt`);
  if (audit.minCoverPt < 7.5) problems.push(`Cover text < 7.5pt: ${audit.minCoverPt}pt ("${audit.minCoverSample}")`);
  if (audit.bannedHits.length) problems.push(`Banned copy hits: ${audit.bannedHits.join(', ')}`);
  if (pdfPages !== expectedTotal || pdfPages % 2 !== 0) {
    problems.push(`pdf-lib check failed: ${pdfPages} (expected ${expectedTotal}, %2===0)`);
  }
  if (problems.length) {
    throw new Error(`[${unitId}] HARD GATE FAILED:\n- ${problems.join('\n- ')}`);
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const units = args.all ? Object.keys(UNIT_CARD_META) : args.units;
  if (!units.length) {
    console.error('Usage: node scripts/generate_rapid_revision_cards.mjs --all | --unit=<id> [--preview=<dir>]');
    process.exit(1);
  }
  const browser = await puppeteer.launch({
    headless: true,
    executablePath: CHROME_PATH,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });
  try {
    for (const u of units) {
      await compileUnit(browser, u, args.preview);
    }
    console.log('✅ All Double-Sided A5 Revision Card Decks (v2) passed every gate.');
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error('❌', err.message || err);
  process.exit(1);
});
