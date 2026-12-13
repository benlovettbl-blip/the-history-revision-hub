/**
 * KS3 Inline Thinking Lab Preview Engine (`Page P+2` Digital Mirror)
 * Renders `lesson.workbook_recto` 1-to-1 inside the web app's Pupil Workbook Station,
 * ensuring pupils at home and teachers on the whiteboard see the exact same visual,
 * sources, and historian interpretations as the printed 32-page KS3 workbook.
 */

let ks3TlabStylesInjected = false;

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const KS3_TLAB_PREVIEW_CSS = `
      .ks3-tlab-card {
        background: #ffffff;
        border: 1.5px solid #cbd5e1;
        border-top: 4px solid #9a3412;
        border-radius: 10px;
        overflow: hidden;
        margin-bottom: 12px;
        box-shadow: 0 2px 8px rgba(15, 23, 42, 0.05);
        hyphens: none;
        -webkit-hyphens: none;
      }
      .ks3-tlab-header {
        background: linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%);
        border-bottom: 1.5px solid #fed7aa;
        padding: 12px 16px;
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 12px;
        flex-wrap: wrap;
      }
      .ks3-tlab-badges {
        display: flex;
        align-items: center;
        gap: 7px;
        flex-wrap: wrap;
        margin-bottom: 5px;
      }
      .ks3-tlab-kicker {
        background: #9a3412;
        color: #ffffff;
        font-family: 'Inter', sans-serif;
        font-size: 0.7rem;
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        padding: 2.5px 8px;
        border-radius: 4px;
      }
      .ks3-tlab-page-pill {
        background: #ffffff;
        color: #9a3412;
        border: 1px solid #fdba74;
        font-family: 'Inter', sans-serif;
        font-size: 0.72rem;
        font-weight: 800;
        padding: 2px 8px;
        border-radius: 12px;
      }
      .ks3-tlab-title {
        margin: 0;
        font-family: 'Playfair Display', Georgia, serif;
        font-size: 1.08rem;
        font-weight: 800;
        color: #0f172a;
        line-height: 1.25;
      }
      .ks3-tlab-bridge {
        margin-top: 4px;
        font-size: 0.8rem;
        color: #334155;
        line-height: 1.4;
      }
      .ks3-tlab-live-actions {
        display: flex;
        align-items: center;
        gap: 7px;
        flex-wrap: wrap;
        flex-shrink: 0;
      }
      .ks3-tlab-pdf-btn {
        background: #ffffff;
        color: #1e3a8a;
        border: 1.5px solid #93c5fd;
        border-radius: 7px;
        padding: 6.5px 11px;
        font-size: 0.77rem;
        font-weight: 800;
        text-decoration: none;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        white-space: nowrap;
        box-shadow: 0 1px 2px rgba(15, 23, 42, 0.05);
        transition: background-color 0.15s ease, border-color 0.15s ease;
      }
      .ks3-tlab-pdf-btn:hover {
        background: #eff6ff;
        border-color: #3b82f6;
      }
      .ks3-tlab-pdf-btn--secondary {
        color: #166534;
        border-color: #86efac;
      }
      .ks3-tlab-pdf-btn--secondary:hover {
        background: #f0fdf4;
        border-color: #22c55e;
      }
      .ks3-tlab-body {
        padding: 14px 16px;
        background: #ffffff;
      }
      .ks3-tlab-pie-grid {
        display: grid;
        grid-template-columns: 200px 1fr;
        gap: 16px;
        align-items: center;
      }
      .ks3-tlab-2col {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
      }
      .ks3-tlab-3col {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 8px;
      }
      .ks3-tlab-map-grid {
        display: grid;
        grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
        gap: 12px;
        align-items: stretch;
      }
      .ks3-tlab-factor-card {
        border: 1.2px solid #cbd5e1;
        border-left: 3.5px solid #0f284e;
        border-radius: 7px;
        padding: 9px 11px;
        background: #f8fafc;
      }
      .ks3-tlab-source-box {
        border: 1.4px solid #cbd5e1;
        border-left: 4px solid #0f284e;
        border-radius: 8px;
        padding: 12px 14px;
        background: #f8fafc;
        margin-top: 12px;
      }
      .ks3-tlab-interp-card {
        border: 1.4px solid #cbd5e1;
        border-radius: 8px;
        padding: 12px 14px;
        background: #f8fafc;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .ks3-tlab-pyramid-tier {
        border: 1.5px solid #0f284e;
        border-radius: 6px;
        background: #f8fafc;
        padding: 6px 10px;
        text-align: center;
        font-size: 0.78rem;
        font-weight: 800;
        color: #0f284e;
      }
      @media (max-width: 768px) {
        .ks3-tlab-header {
          padding: 10px 12px;
        }
        .ks3-tlab-body {
          padding: 11px 12px;
        }
        .ks3-tlab-pie-grid,
        .ks3-tlab-2col,
        .ks3-tlab-3col,
        .ks3-tlab-map-grid {
          grid-template-columns: 1fr;
        }
      }
`;

function emitKs3ThinkingLabStylesOnce() {
  if (typeof document !== 'undefined' && document.head) {
    if (!document.getElementById('hh-ks3-tlab-preview-styles')) {
      const styleEl = document.createElement('style');
      styleEl.id = 'hh-ks3-tlab-preview-styles';
      styleEl.textContent = KS3_TLAB_PREVIEW_CSS;
      document.head.appendChild(styleEl);
    }
    return '';
  }
  if (ks3TlabStylesInjected) {
    return '';
  }
  ks3TlabStylesInjected = true;
  return `<style id="hh-ks3-tlab-preview-styles">${KS3_TLAB_PREVIEW_CSS}</style>`;
}

function renderCausalPiePreview(r) {
  const factors = Array.isArray(r.factors) ? r.factors : [];
  return `
    <div class="ks3-tlab-pie-grid">
      <div style="text-align: center;">
        <svg viewBox="0 0 220 205" style="width: 100%; max-width: 185px; height: auto; display: block; margin: 0 auto;">
          <line x1="110" y1="24" x2="110" y2="176" stroke="#94a3b8" stroke-width="1" stroke-dasharray="3 3"/>
          <line x1="34" y1="100" x2="186" y2="100" stroke="#94a3b8" stroke-width="1" stroke-dasharray="3 3"/>
          <line x1="56.3" y1="46.3" x2="163.7" y2="153.7" stroke="#cbd5e1" stroke-width="0.8" stroke-dasharray="2 4"/>
          <line x1="163.7" y1="46.3" x2="56.3" y2="153.7" stroke="#cbd5e1" stroke-width="0.8" stroke-dasharray="2 4"/>
          <circle cx="110" cy="100" r="76" fill="#f8fafc" stroke="#0f284e" stroke-width="2.5"/>
          <circle cx="110" cy="100" r="3.8" fill="#0f284e"/>
          <text x="110" y="14" text-anchor="middle" font-family="Inter, sans-serif" font-size="10" font-weight="900" fill="#0f284e">0%</text>
          <text x="195" y="103" text-anchor="start" font-family="Inter, sans-serif" font-size="9.5" font-weight="800" fill="#0f284e">25%</text>
          <text x="110" y="195" text-anchor="middle" font-family="Inter, sans-serif" font-size="9.5" font-weight="800" fill="#0f284e">50%</text>
          <text x="25" y="103" text-anchor="end" font-family="Inter, sans-serif" font-size="9.5" font-weight="800" fill="#0f284e">75%</text>
        </svg>
        <div style="font-size: 0.74rem; font-weight: 700; color: #475569; margin-top: 4px;">
          Divide 100% across [A]–[D] in your workbook
        </div>
      </div>
      <div>
        ${r.question ? `<div style="font-size: 0.88rem; font-weight: 700; color: #0f172a; margin-bottom: 10px; line-height: 1.4;">${esc(r.question)}</div>` : ''}
        <div class="ks3-tlab-2col">
          ${factors
            .map(
              (f) => `
            <div class="ks3-tlab-factor-card">
              <div style="font-size: 0.83rem; font-weight: 800; color: #0f284e;">[${esc(f.code)}] ${esc(f.label)}</div>
              ${f.hint ? `<div style="font-size: 0.76rem; color: #475569; margin-top: 2px; line-height: 1.35;">${esc(f.hint)}</div>` : ''}
            </div>
          `,
            )
            .join('')}
        </div>
      </div>
    </div>
  `;
}

function renderMapAndSourcePreview(r, unitId) {
  const mapTask = r.mapTask || {};
  const boxes = Array.isArray(mapTask.boxes) ? mapTask.boxes : [];
  const srcTask = r.sourceTask || {};
  const mapUrl =
    mapTask.map_svg_url ||
    r.svg_url ||
    (unitId === 'us_civil_rights'
      ? '/images/us_civil_rights/maps/uscr_enq3_sitins_freedom_rides_mono.svg'
      : unitId === 'first_british_empire'
        ? '/images/first_british_empire/maps/atlantic_triangular_workbook_map.svg'
        : '');

  return `
    <div>
      ${mapTask.prompt ? `<div style="font-size: 0.86rem; font-weight: 700; color: #0f172a; margin-bottom: 10px; line-height: 1.4;">${esc(mapTask.prompt)}</div>` : ''}
      <div class="${mapUrl ? 'ks3-tlab-map-grid' : ''}">
        ${
          mapUrl
            ? `<div>
          <img src="${esc(mapUrl)}" alt="${esc(mapTask.map_alt || 'Source & Evidence Study')}" style="width: 100%; height: auto; border: 1.4px solid #cbd5e1; border-radius: 8px; background: #ffffff; display: block;">
        </div>`
            : ''
        }
        <div style="display: flex; flex-direction: column; justify-content: space-between; gap: 8px;">
          ${boxes
            .map(
              (bx) => `
            <div style="border: 1.2px solid #cbd5e1; border-left: 3.5px solid #9a3412; border-radius: 7px; padding: 8px 11px; background: #f8fafc; flex: 1; display: flex; flex-direction: column; justify-content: center;">
              <div style="font-size: 0.82rem; font-weight: 800; color: #0f172a;">${esc(bx.leg)}</div>
              ${bx.placeholder ? `<div style="font-size: 0.75rem; color: #64748b; margin-top: 2px;">${esc(bx.placeholder)}</div>` : ''}
            </div>
          `,
            )
            .join('')}
        </div>
      </div>

      ${
        Array.isArray(srcTask.lines) && srcTask.lines.length
          ? `
        <div class="ks3-tlab-source-box">
          <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 6px; padding-bottom: 6px; border-bottom: 1px solid #e2e8f0;">
            <span style="background: #0f284e; color: #ffffff; font-size: 0.68rem; font-weight: 800; padding: 2px 8px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.03em;">
              ${esc(srcTask.badge || 'Primary Record')}
            </span>
            <span style="font-size: 0.74rem; font-weight: 700; color: #9a3412;">
              <i class="fa-solid fa-highlighter"></i> ${esc(srcTask.marginPrompt || 'Annotate Two Phrases in Print')}
            </span>
          </div>
          ${srcTask.attribution ? `<div style="font-size: 0.78rem; font-weight: 700; color: #475569; margin-bottom: 6px;">${esc(srcTask.attribution)}</div>` : ''}
          <div style="background: #ffffff; padding: 10px 12px; border-radius: 6px; border: 1px solid #e2e8f0; display: grid; gap: 5px;">
            ${srcTask.lines.map((ln) => `<div style="font-family: 'Georgia', serif; font-size: 0.92rem; line-height: 1.5; color: #0f172a;"><strong style="font-family: Inter, sans-serif; color: #9a3412; margin-right: 6px;">[${esc(ln.num)}]</strong>${esc(ln.text)}</div>`).join('')}
          </div>
          ${srcTask.attributionFooter ? `<div style="font-size: 0.75rem; color: #475569; font-style: italic; margin-top: 6px;">${esc(srcTask.attributionFooter)}</div>` : ''}
        </div>
      `
          : srcTask.extract
            ? `
        <div class="ks3-tlab-source-box">
          <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 6px; padding-bottom: 6px; border-bottom: 1px solid #e2e8f0;">
            <span style="background: #0f284e; color: #ffffff; font-size: 0.68rem; font-weight: 800; padding: 2px 8px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.03em;">
              ${esc(srcTask.badge || 'Primary Record')}
            </span>
            <span style="font-size: 0.74rem; font-weight: 700; color: #9a3412;">
              <i class="fa-solid fa-highlighter"></i> ${esc(srcTask.highlightPrompt || 'Underline Two Dehumanising Phrases in Print')}
            </span>
          </div>
          ${srcTask.attribution ? `<div style="font-size: 0.78rem; font-weight: 700; color: #475569; margin-bottom: 6px;">${esc(srcTask.attribution)}</div>` : ''}
          <blockquote style="margin: 0; font-family: 'Georgia', serif; font-size: 0.94rem; line-height: 1.55; color: #0f172a; background: #ffffff; padding: 10px 12px; border-radius: 6px; border: 1px solid #e2e8f0;">
            ${esc(srcTask.extract)}
          </blockquote>
        </div>
      `
            : ''
      }
    </div>
  `;
}

function renderHistoriographySpectrumPreview(r) {
  const interps = [r.interp1, r.interp2].filter(Boolean);
  return `
    <div>
      <div class="ks3-tlab-2col">
        ${interps
          .map(
            (ip, idx) => `
          <div class="ks3-tlab-interp-card" style="border-top: 3.5px solid ${idx === 0 ? '#1e3a8a' : '#0f766e'};">
            <div>
              <span style="background: ${idx === 0 ? '#1e3a8a' : '#0f766e'}; color: #ffffff; font-size: 0.68rem; font-weight: 800; padding: 2px 7px; border-radius: 4px; text-transform: uppercase;">
                ${esc(ip.label || `Interpretation ${idx + 1}`)}
              </span>
            </div>
            <div style="font-size: 0.8rem; font-weight: 800; color: #0f172a;">${esc(ip.author || '')}</div>
            <div style="font-family: 'Georgia', serif; font-size: 0.91rem; line-height: 1.55; color: #1e293b; background: #ffffff; padding: 9px 11px; border-radius: 6px; border: 1px solid #e2e8f0; flex: 1;">
              ${esc(ip.extract || '')}
            </div>
          </div>
        `,
          )
          .join('')}
      </div>

      <div style="margin-top: 12px; border: 1.2px solid #cbd5e1; border-radius: 8px; padding: 10px 14px; background: #f8fafc;">
        <div style="font-size: 0.84rem; font-weight: 800; color: #0f172a; margin-bottom: 6px;">
          ${esc(r.spectrumPrompt || 'Plot [R], [B], and your own judgement [X] on the 0–10 bar:')}
        </div>
        ${
          Array.isArray(r.evidenceSort) && r.evidenceSort.length
            ? `<div class="ks3-tlab-2col" style="margin: 8px 0 10px 0;">
                ${r.evidenceSort
                  .map(
                    (clue, cIdx) => `
                  <div class="ks3-tlab-factor-card" style="padding: 7px 10px; font-size: 0.79rem; font-weight: 700; color: #0f172a;">
                    <span style="color: #9a3412; font-weight: 900;">[${cIdx + 1}]</span> ${esc(clue)}
                  </div>`,
                  )
                  .join('')}
              </div>`
            : ''
        }
        <svg viewBox="0 0 520 42" style="width: 100%; max-width: 580px; height: auto; display: block; margin: 0 auto;">
          <line x1="25" y1="16" x2="495" y2="16" stroke="#0f284e" stroke-width="2.5"/>
          ${Array.from({ length: 11 })
            .map((_, i) => {
              const x = 25 + i * 47;
              const h = i % 5 === 0 ? 8 : 5;
              return `<line x1="${x}" y1="${16 - h}" x2="${x}" y2="${16 + h}" stroke="#0f284e" stroke-width="${i % 5 === 0 ? '2.2' : '1.3'}"/>
              <text x="${x}" y="36" font-family="Inter, sans-serif" font-size="10" font-weight="800" text-anchor="middle" fill="#0f172a">${i}</text>`;
            })
            .join('')}
        </svg>
        <div style="display: flex; justify-content: space-between; gap: 10px; font-size: 0.74rem; font-weight: 800; color: #334155; text-transform: uppercase; margin-top: 4px; flex-wrap: wrap;">
          <span>0 = ${esc(r.leftPole || '')}</span>
          <span>10 = ${esc(r.rightPole || '')}</span>
        </div>
      </div>
    </div>
  `;
}

function renderLivingGraphPreview(r) {
  const events = Array.isArray(r.events) ? r.events : [];
  return `
    <div>
      <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 6px; padding: 7px 11px; margin-bottom: 10px; font-size: 0.78rem; font-weight: 700; color: #1e293b;">
        <span><strong>Steps:</strong> 1. Plot ${esc(r.stepHint || 'tension (0–10)')} for Stages 1–5 &bull; 2. Join with a ruler &bull; 3. Add 1 proof note per dot</span>
        <span style="background: #9a3412; color: #ffffff; padding: 2px 8px; border-radius: 4px; font-size: 0.72rem; font-weight: 800;">${esc(r.pinStepLabel || '4. Circle your Point of No Return')}</span>
      </div>
      <div style="border: 1.2px solid #cbd5e1; border-radius: 8px; padding: 8px; background: #ffffff; overflow-x: auto;">
        <svg viewBox="0 0 960 335" style="width: 100%; min-width: 560px; height: auto; display: block;">
          ${Array.from({ length: 11 })
            .map((_, idx) => {
              const val = 10 - idx;
              const y = 18 + idx * 25.5;
              const isEven = val % 2 === 0;
              const customY = r.yAxisLabels && (r.yAxisLabels[val] || r.yAxisLabels[String(val)]);
              const desc =
                customY ||
                (val === 10
                  ? '10 — Open Rebellion'
                  : val === 8
                    ? '8 — Street Violence'
                    : val === 6
                      ? '6 — Bitter Crisis'
                      : val === 4
                        ? '4 — Tax Boycotts'
                        : val === 2
                          ? '2 — Grumbling'
                          : val === 0
                            ? '0 — Loyal Calm'
                            : String(val));
              return `
                <line x1="150" y1="${y}" x2="938" y2="${y}" stroke="${isEven ? '#475569' : '#cbd5e1'}" stroke-width="${val === 0 ? '2.1' : isEven ? '0.9' : '0.6'}" ${val === 0 ? '' : isEven ? 'stroke-dasharray="4 3"' : 'stroke-dasharray="2 4"'}/>
                <text x="142" y="${y + 3.5}" font-family="Inter, sans-serif" font-size="${isEven ? '10.2' : '8.8'}" font-weight="${isEven ? '800' : '600'}" text-anchor="end" fill="${isEven ? '#0f172a' : '#64748b'}">${esc(desc)}</text>`;
            })
            .join('')}
          <line x1="150" y1="14" x2="150" y2="275" stroke="#0f284e" stroke-width="2.2"/>
          <text x="16" y="145" font-family="Inter, sans-serif" font-size="10.5" font-weight="900" text-anchor="middle" transform="rotate(-90 16,145)" fill="#0f284e" letter-spacing="0.4">${esc(r.yAxisTitle || 'COLONIAL TENSION SCORE (0–10)')}</text>
          ${events
            .map((ev, idx) => {
              const x = 226 + idx * 164;
              const parts = String(ev.label || '')
                .split('&')
                .map((s) => s.trim());
              return `
                <line x1="${x}" y1="18" x2="${x}" y2="280" stroke="#0f284e" stroke-width="1.2"/>
                <circle cx="${x}" cy="273" r="3.8" fill="#9a3412"/>
                <text x="${x}" y="296" font-family="Inter, sans-serif" font-size="10.8" font-weight="900" text-anchor="middle" fill="#0f284e">${esc(ev.stage)}</text>
                <text x="${x}" y="312" font-family="Inter, sans-serif" font-size="9.6" font-weight="700" text-anchor="middle" fill="#1e293b">${esc(parts[0] || '')}</text>
                ${parts[1] ? `<text x="${x}" y="327" font-family="Inter, sans-serif" font-size="9.6" font-weight="700" text-anchor="middle" fill="#1e293b">&amp; ${esc(parts[1])}</text>` : ''}`;
            })
            .join('')}
        </svg>
      </div>
    </div>
  `;
}

function renderParadoxEssayPreview(r, taskAnchor) {
  const box = r.paradoxBox || {};
  return `
    <div>
      <div style="font-size: 0.76rem; font-weight: 800; color: #9a3412; text-transform: uppercase; letter-spacing: 0.04em; margin-bottom: 8px;">
        Part A &mdash; Unpacking the 1776 Revolutionary Paradox
      </div>
      <div class="ks3-tlab-2col">
        <div class="ks3-tlab-factor-card" style="border-left-color: #1e3a8a;">
          <div style="font-size: 0.84rem; font-weight: 800; color: #1e3a8a; margin-bottom: 3px;">${esc(box.leftLabel || '')}</div>
          <div style="font-size: 0.82rem; color: #334155; line-height: 1.45;">${esc(box.leftPrompt || '')}</div>
        </div>
        <div class="ks3-tlab-factor-card" style="border-left-color: #9a3412;">
          <div style="font-size: 0.84rem; font-weight: 800; color: #9a3412; margin-bottom: 3px;">${esc(box.rightLabel || '')}</div>
          <div style="font-size: 0.82rem; color: #334155; line-height: 1.45;">${esc(box.rightPrompt || '')}</div>
        </div>
      </div>
      <div style="margin-top: 10px; font-size: 0.8rem; color: #475569; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 7px 11px;">
        <i class="fa-solid fa-scale-balanced" style="color: #1e3a8a; margin-right: 5px;"></i>
        <strong>Part B &mdash; Two-Sided Essay Plan (Workbook p. ${taskAnchor.taskPage}):</strong> Use the <em>Milestone Essay Planning Matrix</em> below to weigh Foreign Intervention (1778&ndash;1781) against Patriot Resistance (1775&ndash;1777) before writing on p. ${taskAnchor.writingPage}.
      </div>
    </div>
  `;
}

function renderWeighingPyramidPreview(r) {
  const cards = Array.isArray(r.cards) ? r.cards : [];
  return `
    <div>
      <div style="font-size: 0.76rem; font-weight: 800; color: #0f284e; text-transform: uppercase; letter-spacing: 0.04em; margin-bottom: 8px;">
        Part A &mdash; Six Historical Drivers to Rank in Your 3-Tier Priority Pyramid
      </div>
      <div class="ks3-tlab-2col" style="margin-bottom: 12px;">
        ${cards
          .map(
            (c) => `
          <div class="ks3-tlab-factor-card">
            <div style="font-size: 0.83rem; font-weight: 800; color: #0f172a;">${esc(c)}</div>
          </div>
        `,
          )
          .join('')}
      </div>
      <div style="display: flex; flex-direction: column; align-items: center; gap: 6px; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; padding: 10px;">
        <div style="font-size: 0.72rem; font-weight: 800; color: #475569; text-transform: uppercase;">
          3-Tier Priority Pyramid (Rank Cards 1&ndash;6 in Workbook)
        </div>
        <div class="ks3-tlab-pyramid-tier" style="width: 100%; max-width: 210px; border-color: #9a3412; color: #9a3412; background: #fff7ed;">
          #1 Peak Driver (Most Decisive)
        </div>
        <div class="ks3-tlab-2col" style="width: 100%; max-width: 390px; gap: 6px;">
          <div class="ks3-tlab-pyramid-tier">#2 Supporting Driver</div>
          <div class="ks3-tlab-pyramid-tier">#3 Supporting Driver</div>
        </div>
        <div class="ks3-tlab-3col" style="width: 100%; max-width: 540px; gap: 6px;">
          <div class="ks3-tlab-pyramid-tier">#4 Base</div>
          <div class="ks3-tlab-pyramid-tier">#5 Base</div>
          <div class="ks3-tlab-pyramid-tier">#6 Base</div>
        </div>
      </div>
    </div>
  `;
}

function renderMythRealityPreview(r) {
  const myths = Array.isArray(r.myths) ? r.myths : [];
  return `
    <div style="border: 1.4px solid #cbd5e1; border-radius: 8px; overflow: hidden;">
      <div style="background: #0f284e; color: #ffffff; padding: 7px 12px; font-size: 0.74rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em;">
        Part A &mdash; Public Myths vs Historical Reality (Test Yourself Before Opening Evidence Cues)
      </div>
      <div style="display: flex; flex-direction: column;">
        ${myths
          .map(
            (m, idx) => `
          <div style="padding: 10px 12px; border-top: ${idx > 0 ? '1px solid #e2e8f0' : 'none'}; background: ${idx % 2 === 0 ? '#ffffff' : '#f8fafc'}; display: flex; flex-direction: column; gap: 6px;">
            <div style="font-size: 0.88rem; font-weight: 800; color: #0f172a; line-height: 1.4;">
              ${esc(m.myth || '')}
            </div>
            ${
              m.cue
                ? `<details style="font-size: 0.8rem; color: #334155;">
                     <summary style="cursor: pointer; font-weight: 700; color: #9a3412; user-select: none;">
                       Show Workbook Evidence Cue
                     </summary>
                     <div style="margin-top: 5px; padding: 6px 10px; background: #fff7ed; border-left: 3px solid #9a3412; border-radius: 4px; color: #7c2d12; font-weight: 600;">
                       ${esc(m.cue)}
                     </div>
                   </details>`
                : ''
            }
          </div>
        `,
          )
          .join('')}
      </div>
    </div>
  `;
}

function renderSolemnWitnessPreview(r) {
  const extracts = Array.isArray(r.primaryExtracts) ? r.primaryExtracts : [];
  const euphs = Array.isArray(r.euphemismTable) ? r.euphemismTable : [];
  const sd = r.scaffoldData || {};

  const extractsHtml = extracts
    .map((ex) => {
      const isPerp = ex.kind === 'perpetrator';
      const isInterp = ex.kind === 'interpretation';
      const boxStyle = isPerp
        ? 'border: 1.5px dashed #334155; border-radius: 7px; padding: 10px 12px; background: #ffffff; margin-bottom: 10px;'
        : isInterp
          ? 'border: 1.2px solid #cbd5e1; border-radius: 7px; padding: 10px 12px; background: #f8fafc; margin-bottom: 10px;'
          : 'border: 1.2px solid #cbd5e1; border-left: 4px solid #0f284e; border-radius: 7px; padding: 10px 12px; background: #f8fafc; margin-bottom: 10px;';
      const badgeBg = isPerp ? '#1e293b' : isInterp ? '#475569' : '#0f284e';
      const glosses = Array.isArray(ex.glosses) ? ex.glosses : [];
      const anns = Array.isArray(ex.annotations) ? ex.annotations : [];
      return `
        <div style="${boxStyle}">
          <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 5px;">
            <span style="background: ${badgeBg}; color: #ffffff; font-size: 0.69rem; font-weight: 800; padding: 2px 8px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.03em;">
              ${esc(ex.badge || ex.label || 'Primary Testimony')}
            </span>
            <span style="font-size: 0.74rem; font-weight: 700; color: #334155;">${esc(ex.attribution || '')}</span>
          </div>
          <blockquote style="margin: 0; font-family: 'Georgia', serif; font-size: 0.92rem; line-height: 1.55; color: #0f172a; background: #ffffff; padding: 9px 12px; border-radius: 5px; border: 1px solid #e2e8f0;">
            ${esc(ex.text || '')}
          </blockquote>
          ${glosses.length ? `<div style="margin-top: 5px; font-size: 0.75rem; color: #475569;">${glosses.map((g) => `<div>${esc(g)}</div>`).join('')}</div>` : ''}
          ${anns.length ? `<div style="margin-top: 6px; padding-top: 5px; border-top: 1px dashed #cbd5e1; font-size: 0.77rem; color: #0f284e; font-weight: 600;">${anns.map((a, idx) => `<div>${idx + 1}. ${esc(a)}</div>`).join('')}</div>` : ''}
        </div>
      `;
    })
    .join('');

  const euphHtml = euphs.length
    ? `
      <div style="border: 1.2px solid #cbd5e1; border-radius: 7px; overflow: hidden; margin-bottom: 10px;">
        <div style="background: #0f284e; color: #ffffff; padding: 5px 10px; font-size: 0.72rem; font-weight: 800; text-transform: uppercase;">
          Decoding Perpetrator Language (Euphemism vs. Historical Reality)
        </div>
        ${euphs
          .map(
            (row, idx) => `
          <div class="ks3-tlab-2col" style="padding: 7px 10px; border-top: ${idx > 0 ? '1px solid #e2e8f0' : 'none'}; background: #ffffff; font-size: 0.79rem;">
            <div><strong>Document Writes:</strong> ${esc(row.term)}</div>
            <div><strong>Historical Reality:</strong> ${esc(row.reality)}</div>
          </div>`,
          )
          .join('')}
      </div>`
    : '';

  let scaffoldHtml = '';
  if (r.scaffoldType === 'diversity_ideology_grid') {
    const comms = sd.communities || [];
    const ic = sd.ideologyContrast || {};
    scaffoldHtml = `
      <div class="ks3-tlab-3col" style="margin-bottom: 8px;">
        ${comms.map((c) => `<div class="ks3-tlab-factor-card"><div style="font-size: 0.8rem; font-weight: 800; color: #0f284e;">${esc(c.region)}</div><div style="font-size: 0.76rem; color: #334155; margin-top: 3px;">${esc(c.detail)}</div></div>`).join('')}
      </div>
      <div class="ks3-tlab-2col">
        <div class="ks3-tlab-factor-card"><div style="font-size: 0.8rem; font-weight: 800; color: #0f284e;">${esc(ic.leftTitle || '')}</div><div style="font-size: 0.76rem; color: #334155; margin-top: 2px;">${esc(ic.leftText || '')}</div></div>
        <div class="ks3-tlab-factor-card"><div style="font-size: 0.8rem; font-weight: 800; color: #0f284e;">${esc(ic.rightTitle || '')}</div><div style="font-size: 0.76rem; color: #334155; margin-top: 2px;">${esc(ic.rightText || '')}</div></div>
      </div>`;
  } else if (r.scaffoldType === 'escalation_ledger') {
    scaffoldHtml = `
      ${sd.checkpointBanner ? `<div style="border: 1.2px solid #0f284e; background: #f1f5f9; border-radius: 6px; padding: 7px 10px; font-size: 0.78rem; font-weight: 700; color: #0f284e; margin-bottom: 8px;">${esc(sd.checkpointBanner)}</div>` : ''}
      <div class="ks3-tlab-3col">
        ${(sd.rows || []).map((rw) => `<div class="ks3-tlab-factor-card"><div style="font-size: 0.8rem; font-weight: 800; color: #0f284e;">${esc(rw.period)}</div><div style="font-size: 0.76rem; color: #334155; margin-top: 2px;">${esc(rw.impact)}</div></div>`).join('')}
      </div>`;
  } else if (r.scaffoldType === 'amidah_matrix') {
    scaffoldHtml = `
      <div class="ks3-tlab-2col">
        <div class="ks3-tlab-factor-card"><div style="font-size: 0.8rem; font-weight: 800; color: #0f284e; margin-bottom: 4px;">${esc(sd.leftTitle || '')}</div><ul style="margin: 0; padding-left: 16px; font-size: 0.77rem; color: #334155;">${(sd.leftPoints || []).map((p) => `<li>${esc(p)}</li>`).join('')}</ul></div>
        <div class="ks3-tlab-factor-card"><div style="font-size: 0.8rem; font-weight: 800; color: #0f284e; margin-bottom: 4px;">${esc(sd.rightTitle || '')}</div><ul style="margin: 0; padding-left: 16px; font-size: 0.77rem; color: #334155;">${(sd.rightPoints || []).map((p) => `<li>${esc(p)}</li>`).join('')}</ul></div>
      </div>`;
  } else if (r.scaffoldType === 'decision_point_frame') {
    scaffoldHtml = `<div class="ks3-tlab-factor-card"><div style="font-size: 0.8rem; font-weight: 800; color: #0f284e;">${esc(sd.boxTitle || '')}</div><div style="font-size: 0.77rem; color: #334155; margin-top: 3px;">${esc(sd.boxText || '')}</div></div>`;
  } else if (r.scaffoldType === 'camp_typology_resistance') {
    scaffoldHtml = `
      <div class="ks3-tlab-3col" style="margin-bottom: 8px;">
        ${(sd.campTypes || []).map((ct) => `<div class="ks3-tlab-factor-card"><div style="font-size: 0.8rem; font-weight: 800; color: #0f284e;">${esc(ct.name)}</div><div style="font-size: 0.76rem; color: #334155; margin-top: 2px;">${esc(ct.role)}</div></div>`).join('')}
      </div>
      <div class="ks3-tlab-factor-card"><div style="font-size: 0.78rem; font-weight: 800; color: #0f284e; margin-bottom: 3px;">Structural Obstacles Faced by Jewish Resisters:</div><div style="font-size: 0.76rem; color: #334155;">${(sd.obstacles || []).map((o) => `&bull; ${esc(o)}`).join(' &nbsp; ')}</div></div>`;
  } else if (r.scaffoldType === 'hilberg_continuum') {
    scaffoldHtml = `
      <div class="ks3-tlab-2col" style="margin-bottom: 6px;">
        ${(sd.poles || []).map((p, i) => `<div class="ks3-tlab-factor-card"><div style="font-size: 0.78rem; font-weight: 800; color: #0f284e;">${i + 1}. ${esc(p)}</div></div>`).join('')}
      </div>
      ${sd.ushmmCaution ? `<div style="font-size: 0.75rem; color: #334155; background: #f1f5f9; border: 1px solid #cbd5e1; border-radius: 6px; padding: 6px 9px;">${esc(sd.ushmmCaution)}</div>` : ''}`;
  } else if (r.scaffoldType === 'aftermath_three_strand') {
    scaffoldHtml = `
      <div class="ks3-tlab-3col">
        ${(sd.strands || []).map((st) => `<div class="ks3-tlab-factor-card"><div style="font-size: 0.8rem; font-weight: 800; color: #0f284e;">${esc(st.title)}</div><div style="font-size: 0.76rem; color: #334155; margin-top: 2px;">${esc(st.detail)}</div></div>`).join('')}
      </div>`;
  }

  return `
    <div>
      ${r.phaseLabel ? `<div style="font-size: 0.72rem; font-weight: 800; color: #0f284e; text-transform: uppercase; letter-spacing: 0.04em; margin-bottom: 8px;">${esc(r.phaseLabel)}${r.centrefoldRef ? ` &nbsp;&bull;&nbsp; ${esc(r.centrefoldRef)}` : ''}</div>` : ''}
      ${extractsHtml}
      ${euphHtml}
      ${scaffoldHtml}
    </div>
  `;
}

function renderSummitShiftMatrixPreview(r) {
  const items = Array.isArray(r.items) ? r.items : [];
  const voices = Array.isArray(r.voices) ? r.voices : [];
  const tableRows = items
    .map(
      (it, idx) => `
      <tr style="background: ${idx % 2 === 0 ? '#ffffff' : '#f8fafc'}; border-bottom: 1px solid #cbd5e1;">
        <td style="padding: 8px 10px; font-weight: 800; color: #0f284e; border-right: 1px solid #cbd5e1;">${esc(it.label || '')}</td>
        <td style="padding: 8px 10px; color: #1e293b; border-right: 1px solid #cbd5e1;">${esc(it.yalta || '')}</td>
        <td style="padding: 8px 10px; color: #1e293b;">${esc(it.potsdam || '')}</td>
      </tr>`,
    )
    .join('');

  const voicesHtml =
    voices.length > 0
      ? `<div class="ks3-tlab-2col" style="margin-bottom: 12px;">
          ${voices
            .map(
              (v) => `
            <div class="ks3-tlab-source-box" style="display: flex; flex-direction: column; justify-content: space-between; gap: 6px;">
              <div>
                <div style="font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; color: #9a3412;">${esc(v.badge || '')}</div>
                <div style="font-size: 0.78rem; font-weight: 700; color: #0f284e; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; margin-bottom: 6px;">${esc(v.attribution || '')}</div>
                <div style="font-family: 'Lora', 'Georgia', serif; font-size: 0.88rem; line-height: 1.5; color: #0f172a;">${esc(v.extract || '')}</div>
              </div>
              <div style="border-top: 1px dashed #94a3b8; padding-top: 6px; font-size: 0.78rem; color: #334155;">
                <strong>Underline task:</strong> ${esc(v.prompt || '')}
              </div>
            </div>`,
            )
            .join('')}
        </div>`
      : r.extract
        ? `<blockquote style="margin: 0 0 12px 0; font-family: 'Lora', 'Georgia', serif; font-size: 0.9rem; line-height: 1.5; padding: 10px 12px; border-left: 3.5px solid #0f284e; background: #f8fafc; border-radius: 6px;">${esc(r.extract)}</blockquote>`
        : '';

  return `
    <div>
      ${
        tableRows
          ? `<div style="overflow-x: auto; border: 1.2px solid #cbd5e1; border-radius: 8px; margin-bottom: 12px;">
               <table style="width: 100%; border-collapse: collapse; font-size: 0.82rem; line-height: 1.38;">
                 <thead>
                   <tr style="background: #0f284e; color: #ffffff;">
                     <th style="padding: 8px 10px; text-align: left; font-weight: 800; border-right: 1px solid rgba(255,255,255,0.2);">Summit Issue</th>
                     <th style="padding: 8px 10px; text-align: left; font-weight: 800; border-right: 1px solid rgba(255,255,255,0.2);">Yalta (Feb 1945)</th>
                     <th style="padding: 8px 10px; text-align: left; font-weight: 800;">Potsdam (Jul–Aug 1945)</th>
                   </tr>
                 </thead>
                 <tbody>${tableRows}</tbody>
               </table>
             </div>`
          : ''
      }
      ${voicesHtml}
      ${r.question ? `<div class="ks3-tlab-source-box" style="border-left-color: #9a3412; font-size: 0.85rem; font-weight: 700; color: #0f172a; line-height: 1.45;">${esc(r.question)}</div>` : ''}
    </div>
  `;
}

function renderRegimeComparisonMatrixPreview(r) {
  const cols = Array.isArray(r.columns) ? r.columns : ['Dimension', 'Regime 1', 'Regime 2', 'Regime 3'];
  const rows = Array.isArray(r.rows) ? r.rows : [];
  return `
    <div>
      <div style="overflow-x: auto; border: 1.2px solid #cbd5e1; border-radius: 8px; margin-bottom: 10px;">
        <table style="width: 100%; border-collapse: collapse; font-size: 0.81rem; line-height: 1.4;">
          <thead>
            <tr style="background: #0f284e; color: #ffffff;">
              ${cols.map((c) => `<th style="padding: 8px 10px; text-align: left; font-weight: 800; border-right: 1px solid rgba(255,255,255,0.2);">${esc(c)}</th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${rows
              .map(
                (row) => `
              <tr style="border-top: 1px solid #cbd5e1;">
                <td style="padding: 8px 10px; font-weight: 800; color: #0f284e; background: #f8fafc; border-right: 1px solid #cbd5e1;">${esc(row.label)}</td>
                <td style="padding: 8px 10px; color: #0f172a; border-right: 1px solid #cbd5e1;">${row.c1 ? esc(row.c1) : '<span style="color:#64748b;font-style:italic;">Pupil completes from Lesson Notes</span>'}</td>
                <td style="padding: 8px 10px; color: #0f172a; border-right: 1px solid #cbd5e1;">${row.c2 ? esc(row.c2) : '<span style="color:#64748b;font-style:italic;">Pupil completes from Lesson Notes</span>'}</td>
                <td style="padding: 8px 10px; color: #0f172a;">${row.c3 ? esc(row.c3) : '<span style="color:#64748b;font-style:italic;">Pupil completes from Lesson Notes</span>'}</td>
              </tr>`,
              )
              .join('')}
          </tbody>
        </table>
      </div>
      ${
        r.extract
          ? `<div class="ks3-tlab-source-box" style="margin-bottom: 10px;">
               ${r.extractLabel ? `<div style="font-size: 0.76rem; font-weight: 800; color: #0f284e; margin-bottom: 4px;">${esc(r.extractLabel)}</div>` : ''}
               <div style="font-family: 'Lora', Georgia, serif; font-size: 0.87rem; line-height: 1.48; color: #0f172a;">${esc(r.extract)}</div>
               ${r.extractAttribution ? `<div style="font-size: 0.74rem; color: #475569; font-style: italic; margin-top: 4px;">${esc(r.extractAttribution)}</div>` : ''}
             </div>`
          : ''
      }
      ${r.question ? `<div style="font-size: 0.85rem; font-weight: 700; color: #0f172a; line-height: 1.45;">${esc(r.question)}</div>` : ''}
    </div>
  `;
}

function renderHistorianExtractAuditPreview(r) {
  const extracts = Array.isArray(r.extracts) ? r.extracts : [];
  const auditRows = Array.isArray(r.auditRows) ? r.auditRows : [];
  const factorBar = r.factorBar || null;
  const rawCols = Array.isArray(r.colHeaders) && r.colHeaders.length >= 3
    ? r.colHeaders
    : Array.isArray(r.auditColumns) && r.auditColumns.length >= 3
      ? r.auditColumns
      : null;
  return `
    <div>
      <div class="ks3-tlab-2col" style="margin-bottom: 10px;">
        ${extracts
          .map(
            (ex) => `
          <div class="ks3-tlab-source-box">
            <div style="font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; color: #9a3412;">${esc(ex.label)}</div>
            <div style="font-size: 0.78rem; font-weight: 700; color: #0f284e; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; margin-bottom: 6px;">${esc(ex.author)}</div>
            <div style="font-family: 'Lora', Georgia, serif; font-size: 0.88rem; line-height: 1.5; color: #0f172a;">${esc(ex.quote || ex.text || '')}</div>
          </div>`,
          )
          .join('')}
      </div>
      ${r.step1Heading ? `<div style="font-size: 0.76rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.03em; color: #9a3412; margin-bottom: 6px;">${esc(r.step1Heading)}</div>` : ''}
      ${
        auditRows.length > 0
          ? `<div style="overflow-x: auto; border: 1.2px solid #cbd5e1; border-radius: 8px; margin-bottom: 10px;">
               <table style="width: 100%; border-collapse: collapse; font-size: 0.81rem; line-height: 1.4;">
                 ${
                   rawCols
                     ? `<thead>
                          <tr style="background: #0f284e; color: #ffffff;">
                            <th style="padding: 7px 10px; text-align: left; font-weight: 800; width: 32%;">${esc(rawCols[0])}</th>
                            <th style="padding: 7px 10px; text-align: left; font-weight: 800;">${esc(rawCols[1])}</th>
                            <th style="padding: 7px 10px; text-align: left; font-weight: 800;">${esc(rawCols[2])}</th>
                          </tr>
                        </thead>`
                     : ''
                 }
                 <tbody>
                   ${auditRows
                     .map(
                       (ar, idx) => `<tr style="${idx > 0 || rawCols ? 'border-top: 1px solid #cbd5e1;' : ''}">
                         <td style="padding: 7px 10px; font-weight: 800; color: #0f284e; background: #f8fafc; border-right: 1px solid #cbd5e1;">${esc(ar.dim)}</td>
                         <td colspan="2" style="padding: 7px 10px; color: #334155;">${esc(ar.prompt)}</td>
                       </tr>`,
                     )
                     .join('')}
                 </tbody>
               </table>
             </div>`
          : ''
      }
      ${
        factorBar
          ? `<div class="ks3-tlab-source-box" style="margin-bottom: 8px; font-size: 0.81rem;">
               <div style="font-weight: 800; color: #0f284e; margin-bottom: 4px;">${esc(factorBar.prompt)}</div>
               <div style="display: flex; flex-wrap: wrap; gap: 8px;">${(factorBar.options || []).map((opt) => `<span>&#9744; ${esc(opt)}</span>`).join('')}</div>
             </div>`
          : ''
      }
      ${r.dualLensPrompt ? `<div class="ks3-tlab-source-box" style="margin-bottom: 8px; font-size: 0.82rem; font-weight: 700; color: #0f284e;">${esc(r.dualLensPrompt)}</div>` : ''}
      ${r.question ? `<div style="font-size: 0.85rem; font-weight: 700; color: #0f172a; line-height: 1.45;">${esc(r.question)}</div>` : ''}
    </div>
  `;
}

function renderPrimaryExtractMarginAuditPreview(r) {
  const extracts = Array.isArray(r.extracts) ? r.extracts : [];
  return `
    <div>
      ${extracts
        .map(
          (ex) => `
        <div class="ks3-tlab-source-box" style="margin-bottom: 10px;">
          <div style="font-size: 0.76rem; font-weight: 800; color: #0f284e; margin-bottom: 6px;">${esc(ex.label)}</div>
          ${ex.image ? `<div style="margin-bottom: 8px;"><img src="${esc(ex.image)}" alt="${esc(ex.caption || ex.label)}" style="width: 100%; max-height: 240px; object-fit: contain; border-radius: 5px; border: 1px solid #cbd5e1; background: #ffffff;">${ex.caption ? `<div style="font-size: 0.74rem; color: #475569; font-style: italic; margin-top: 4px;">${esc(ex.caption)}</div>` : ''}</div>` : ''}
          ${Array.isArray(ex.lines) && ex.lines.length ? `<pre style="margin: 0 0 6px 0; font-family: 'Lora', Georgia, serif; font-size: 0.86rem; line-height: 1.5; white-space: pre-wrap; color: #0f172a;">${esc(ex.lines.join('\n'))}</pre>` : ''}
          ${ex.attribution ? `<div style="font-size: 0.74rem; color: #475569; font-style: italic; margin-bottom: 6px;">${esc(ex.attribution)}</div>` : ''}
          ${ex.marginPrompt ? `<div style="border-top: 1px dashed #94a3b8; padding-top: 5px; font-size: 0.79rem; font-weight: 700; color: #334155;">${esc(ex.marginPrompt)}</div>` : ''}
        </div>`,
        )
        .join('')}
      ${r.corroborationHeading || r.corroborationPrompt ? `<div class="ks3-tlab-source-box" style="margin-bottom: 8px;">${r.corroborationHeading ? `<div style="font-size: 0.78rem; font-weight: 800; color: #0f284e; margin-bottom: 3px;">${esc(r.corroborationHeading)}</div>` : ''}${r.corroborationPrompt ? `<div style="font-size: 0.82rem; font-weight: 600; color: #1e293b;">${esc(r.corroborationPrompt)}</div>` : ''}</div>` : ''}
      ${r.question ? `<div style="font-size: 0.85rem; font-weight: 700; color: #0f172a; line-height: 1.45;">${esc(r.question)}</div>` : ''}
    </div>
  `;
}

function renderChronologicalCausalWebPreview(r) {
  const timeBands = Array.isArray(r.timeBands) ? r.timeBands : [];
  const bands = Array.isArray(r.bands) ? r.bands : [];
  const milestones = Array.isArray(r.milestones) ? r.milestones : [];
  const cfText = r.counterfactualPrompt || r.counterfactual || '';
  return `
    <div>
      ${r.step1Heading ? `<div style="font-size: 0.76rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.03em; color: #9a3412; margin-bottom: 6px;">${esc(r.step1Heading)}</div>` : ''}
      ${r.canvasPrompt ? `<div style="font-size: 0.84rem; font-weight: 700; color: #0f172a; margin-bottom: 8px; line-height: 1.4;">${esc(r.canvasPrompt)}</div>` : ''}
      ${timeBands
        .map(
          (b) => `
        <div style="border: 1px dashed #94a3b8; border-radius: 7px; padding: 8px 10px; margin-bottom: 8px; background: #f8fafc;">
          <div style="font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; color: #0f284e; margin-bottom: 6px;">${esc(b.period)}</div>
          <div style="display: flex; flex-wrap: wrap; gap: 8px;">
            ${(b.boxes || []).map((bx) => `<div style="flex: 1; min-width: 170px; background: #ffffff; border: 1.2px solid #0f284e; border-radius: 5px; padding: 7px 9px; font-size: 0.81rem; font-weight: 700; color: #0f172a; text-align: center;">${esc(bx)}</div>`).join('')}
          </div>
        </div>`,
        )
        .join('')}
      ${
        milestones.length > 0
          ? `<div style="display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 8px;">
               ${milestones.map((m) => {
                 const mLabel = typeof m === 'string' ? m : m.title || m.period || m.band || '';
                 return `<div style="flex: 1; min-width: 170px; background: #ffffff; border: 1.4px solid #0f284e; border-radius: 6px; padding: 8px 10px; font-size: 0.82rem; font-weight: 800; color: #0f284e; text-align: center;">${esc(mLabel)}</div>`;
               }).join('')}
             </div>`
          : ''
      }
      ${bands
        .map(
          (b) => `
        <div style="border: 1px dashed #94a3b8; border-radius: 7px; padding: 8px 10px; margin-bottom: 8px; background: #f8fafc;">
          <div style="font-size: 0.75rem; font-weight: 800; color: #0f284e; margin-bottom: 3px;">${esc(b.band)}</div>
          <div style="font-size: 0.81rem; color: #334155;">${esc(b.prompt)}</div>
        </div>`,
        )
        .join('')}
      ${r.step2Heading ? `<div style="font-size: 0.76rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.03em; color: #9a3412; margin-top: 6px; margin-bottom: 4px;">${esc(r.step2Heading)}</div>` : ''}
      ${cfText ? `<div class="ks3-tlab-source-box" style="margin-bottom: 8px; font-size: 0.82rem; font-weight: 700; color: #0f284e;">${esc(cfText)}</div>` : ''}
      ${r.question ? `<div style="font-size: 0.85rem; font-weight: 700; color: #0f172a; line-height: 1.45;">${esc(r.question)}</div>` : ''}
    </div>
  `;
}

function renderDualTrackLivingGraphPreview(r) {
  const tracks = Array.isArray(r.tracks) ? r.tracks : [];
  const events = Array.isArray(r.events) ? r.events : [];
  const contrast = Array.isArray(r.contrastPoints) ? r.contrastPoints : [];
  const legendItems = tracks.length
    ? tracks.map((t) => t.name)
    : [r.legendLeft ? `— ${r.legendLeft}` : '', r.legendRight ? `- - - ${r.legendRight}` : ''].filter(Boolean);
  return `
    <div>
      ${r.step1Heading ? `<div style="font-size: 0.76rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.03em; color: #9a3412; margin-bottom: 6px;">${esc(r.step1Heading)}</div>` : ''}
      ${
        legendItems.length
          ? `<div style="display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 8px; font-size: 0.79rem; font-weight: 700; color: #0f284e;">
               ${legendItems.map((name) => `<span style="background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 5px; padding: 4px 8px;">${esc(name)}</span>`).join('')}
             </div>`
          : ''
      }
      <div class="ks3-tlab-3col" style="grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); margin-bottom: 10px;">
        ${events
          .map(
            (ev) => `
          <div style="border: 1px solid #cbd5e1; border-radius: 6px; padding: 7px 9px; background: #f8fafc;">
            <div style="font-size: 0.72rem; font-weight: 800; color: #9a3412;">${esc(ev.stage)}</div>
            <div style="font-size: 0.8rem; font-weight: 700; color: #0f284e; margin-top: 2px;">${esc(String(ev.label || '').replace(/\n/g, ' '))}</div>
          </div>`,
          )
          .join('')}
      </div>
      ${contrast.length && r.step2Heading ? `<div style="font-size: 0.76rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.03em; color: #9a3412; margin-bottom: 6px;">${esc(r.step2Heading)}</div>` : ''}
      ${contrast
        .map(
          (cp) => `<div class="ks3-tlab-source-box" style="margin-bottom: 7px; font-size: 0.81rem;">
            <strong style="color: #0f284e;">${esc(cp.label)}</strong> <span style="color: #334155;">${esc(cp.prompt)}</span>
          </div>`,
        )
        .join('')}
      ${r.question ? `<div style="font-size: 0.85rem; font-weight: 700; color: #0f172a; line-height: 1.45;">${esc(r.question)}</div>` : ''}
    </div>
  `;
}

function renderParadoxComparisonMatrixPreview(r) {
  const cols = Array.isArray(r.columns) ? r.columns : ['Group', 'Promise', 'Lived Reality'];
  const rows = Array.isArray(r.rows) ? r.rows : [];
  const sides = Array.isArray(r.debateSides) ? r.debateSides : [];
  const mapPanel = r.mapPanel || null;
  const mapImgUrl = mapPanel
    ? (mapPanel.svgUrl || (mapPanel.mapId === 'enq3_napoleon' ? '/images/age_of_revolutions/maps/aor_enq3_napoleonic_europe_1812_mono.svg' : ''))
    : '';
  return `
    <div>
      ${r.step1Heading ? `<div style="font-size: 0.76rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.03em; color: #9a3412; margin-bottom: 6px;">${esc(r.step1Heading)}</div>` : ''}
      ${
        mapImgUrl
          ? `<div class="ks3-tlab-source-box" style="margin-bottom: 10px;">
               ${mapPanel.heading ? `<div style="font-size: 0.74rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; color: #9a3412; margin-bottom: 4px;">${esc(mapPanel.heading)}</div>` : ''}
               <img src="${esc(mapImgUrl)}" alt="${esc(mapPanel.caption || mapPanel.heading || 'Historical Map')}" style="width: 100%; max-height: 240px; object-fit: contain; border-radius: 6px; border: 1px solid #cbd5e1; background: #ffffff; display: block;">
               ${mapPanel.caption ? `<div style="font-size: 0.75rem; color: #475569; font-style: italic; margin-top: 5px;">${esc(mapPanel.caption)}</div>` : ''}
               ${mapPanel.prompt ? `<div style="font-size: 0.81rem; font-weight: 700; color: #0f284e; margin-top: 6px;">${esc(mapPanel.prompt)}</div>` : ''}
             </div>`
          : ''
      }
      <div style="overflow-x: auto; border: 1.2px solid #cbd5e1; border-radius: 8px; margin-bottom: 10px;">
        <table style="width: 100%; border-collapse: collapse; font-size: 0.81rem; line-height: 1.4;">
          <thead>
            <tr style="background: #0f284e; color: #ffffff;">
              ${cols.map((c) => `<th style="padding: 8px 10px; text-align: left; font-weight: 800;">${esc(c)}</th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${rows
              .map(
                (row) => `
              <tr style="border-top: 1px solid #cbd5e1;">
                <td style="padding: 8px 10px; font-weight: 800; color: #0f284e; background: #f8fafc;">${esc(row.label)}</td>
                <td style="padding: 8px 10px; color: #0f172a;">${row.c1 ? esc(row.c1) : '<span style="color:#64748b;font-style:italic;">Pupil completes from Lesson Notes</span>'}</td>
                <td style="padding: 8px 10px; color: #0f172a;">${row.c2 ? esc(row.c2) : '<span style="color:#64748b;font-style:italic;">Pupil completes from Lesson Notes</span>'}</td>
              </tr>`,
              )
              .join('')}
          </tbody>
        </table>
      </div>
      ${sides.length && r.step2Heading ? `<div style="font-size: 0.76rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.03em; color: #9a3412; margin-bottom: 6px;">${esc(r.step2Heading)}</div>` : ''}
      ${
        sides.length
          ? `<div class="ks3-tlab-2col" style="margin-bottom: 10px;">
               ${sides
                 .map(
                   (s) => `<div class="ks3-tlab-source-box">
                     <div style="font-size: 0.79rem; font-weight: 800; color: #0f284e; margin-bottom: 3px;">${esc(s.heading)}</div>
                     <div style="font-size: 0.8rem; color: #334155;">${esc(s.prompt)}</div>
                   </div>`,
                 )
                 .join('')}
             </div>`
          : ''
      }
      ${r.question ? `<div style="font-size: 0.85rem; font-weight: 700; color: #0f172a; line-height: 1.45;">${esc(r.question)}</div>` : ''}
    </div>
  `;
}

function renderThreeArenaInteractionMapPreview(r) {
  const arenas = Array.isArray(r.arenas) ? r.arenas : [];
  const arenaRows = Array.isArray(r.arenaRows) ? r.arenaRows : [];
  return `
    <div>
      ${r.step1Heading ? `<div style="font-size: 0.76rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.03em; color: #9a3412; margin-bottom: 6px;">${esc(r.step1Heading)}</div>` : ''}
      ${
        r.centreTitle
          ? `<div style="margin-bottom: 8px;"><span style="display: inline-block; background: #0f284e; color: #ffffff; font-size: 0.76rem; font-weight: 800; padding: 4px 10px; border-radius: 6px;">${esc(r.centreTitle)}${r.centreSub ? ` — ${esc(r.centreSub)}` : ''}</span></div>`
          : ''
      }
      <div class="ks3-tlab-3col" style="margin-bottom: 10px;">
        ${arenas
          .map(
            (ar) => `<div class="ks3-tlab-source-box">
              <div style="font-size: 0.72rem; font-weight: 800; color: #9a3412; text-transform: uppercase;">Arena ${esc(ar.num)}</div>
              <div style="font-size: 0.83rem; font-weight: 800; color: #0f284e; margin: 2px 0;">${esc(ar.title)}</div>
              <div style="font-size: 0.79rem; color: #334155;">${esc(ar.sub)}</div>
            </div>`,
          )
          .join('')}
      </div>
      ${arenaRows.length && r.step2Heading ? `<div style="font-size: 0.76rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.03em; color: #9a3412; margin-bottom: 6px;">${esc(r.step2Heading)}</div>` : ''}
      <div style="display: grid; gap: 6px; margin-bottom: 10px;">
        ${arenaRows
          .map(
            (rw) => `<div style="border: 1px solid #cbd5e1; border-radius: 6px; padding: 7px 10px; background: #f8fafc; font-size: 0.81rem;">
              <strong style="color: #0f284e;">${esc(rw.label || rw.arena || '')}:</strong> <span style="color: #334155;">${esc(rw.prompt)}</span>
            </div>`,
          )
          .join('')}
      </div>
      ${r.question ? `<div style="font-size: 0.85rem; font-weight: 700; color: #0f172a; line-height: 1.45;">${esc(r.question)}</div>` : ''}
    </div>
  `;
}

function renderMythRealitySortPreview(r) {
  const myths = Array.isArray(r.myths) ? r.myths : [];
  const sort = !r.hideAgencySort ? (r.agencySort || null) : null;
  const verbs = !r.hideAgencySort && Array.isArray(r.precisionVerbs) ? r.precisionVerbs : [];
  return `
    <div>
      ${r.step1Heading ? `<div style="font-size: 0.76rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.03em; color: #9a3412; margin-bottom: 6px;">${esc(r.step1Heading)}</div>` : ''}
      <div style="display: grid; gap: 7px; margin-bottom: 10px;">
        ${myths
          .map(
            (m) => `<div class="ks3-tlab-source-box" style="background: #f8fafc; margin-top: 0;">
              <div style="font-size: 0.83rem; font-weight: 800; color: #0f284e;${m.cue ? ' margin-bottom: 3px;' : ''}">${esc(m.myth)}</div>
              ${m.cue ? `<div style="font-size: 0.79rem; color: #334155;">${esc(m.cue)}</div>` : ''}
            </div>`,
          )
          .join('')}
      </div>
      ${sort && r.step2Heading ? `<div style="font-size: 0.76rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.03em; color: #9a3412; margin-bottom: 6px;">${esc(r.step2Heading)}</div>` : ''}
      ${
        sort
          ? `<div class="ks3-tlab-2col" style="margin-bottom: 8px;">
               <div class="ks3-tlab-source-box">
                 <div style="font-size: 0.79rem; font-weight: 800; color: #0f284e; margin-bottom: 2px;">${esc(sort.belowLabel)}</div>
                 <div style="font-size: 0.79rem; color: #334155;">${esc(sort.belowPrompt)}</div>
               </div>
               <div class="ks3-tlab-source-box">
                 <div style="font-size: 0.79rem; font-weight: 800; color: #0f284e; margin-bottom: 2px;">${esc(sort.aboveLabel)}</div>
                 <div style="font-size: 0.79rem; color: #334155;">${esc(sort.abovePrompt)}</div>
               </div>
             </div>`
          : ''
      }
      ${
        verbs.length
          ? `<div style="font-size: 0.8rem; font-weight: 700; color: #0f284e; margin-bottom: 8px;">Precision Verb Check: ${verbs.map((v) => `&#9744; ${esc(v)}`).join(' &nbsp; ')}</div>`
          : ''
      }
      ${r.question ? `<div style="font-size: 0.85rem; font-weight: 700; color: #0f172a; line-height: 1.45;">${esc(r.question)}</div>` : ''}
    </div>
  `;
}

function renderCentrepieceSourceHaloPreview(r) {
  const cues = Array.isArray(r.annotateCues) ? r.annotateCues : [];
  const paired = r.pairedExtract || null;
  const voices = Array.isArray(r.pairedVoices) ? r.pairedVoices : [];
  const forensic = r.forensicAudit || null;
  const extractText = r.extract || (Array.isArray(r.lines) ? r.lines.join(' ') : '');
  return `
    <div>
      ${r.stepHeading ? `<div style="font-size: 0.76rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.03em; color: #9a3412; margin-bottom: 5px;">${esc(r.stepHeading)}</div>` : ''}
      ${r.annotatePrompt ? `<div style="font-size: 0.85rem; font-weight: 700; color: #0f172a; margin-bottom: 8px; line-height: 1.4;">${esc(r.annotatePrompt)}</div>` : ''}
      ${
        cues.length
          ? `<div style="display: flex; flex-wrap: wrap; gap: 6px 12px; font-size: 0.78rem; color: #334155; margin-bottom: 10px;">
               ${cues
                 .map((c) => {
                   if (typeof c === 'string') {
                     return `<span>&#9711; <strong>${esc(c)}</strong></span>`;
                   }
                   const lbl = c?.label || '';
                   const detail = c?.hint || c?.detail || '';
                   return `<span>&#9711; <strong>${esc(lbl)}${detail ? ':' : ''}</strong> ${esc(detail)}</span>`;
                 })
                 .join('')}
             </div>`
          : ''
      }
      ${
        r.image
          ? `<div class="ks3-tlab-source-box" style="margin-top: 0; margin-bottom: 10px; text-align: center;">
               <img src="${esc(r.image)}" alt="${esc(r.imageAlt || r.caption || 'Primary source')}" style="max-width: 100%; max-height: 290px; object-fit: contain; border-radius: 6px; border: 1px solid #cbd5e1; background: #ffffff; display: block; margin: 0 auto;">
               ${r.caption ? `<div style="font-size: 0.76rem; color: #475569; font-style: italic; margin-top: 6px;">${esc(r.caption)}</div>` : ''}
               ${
                 r.tourId
                   ? `<div style="margin-top: 8px;"><button type="button" class="ks3-tlab-pdf-btn" onclick="window.openSourceTour && window.openSourceTour('${esc(r.tourId)}')"><i class="fa-solid fa-headphones"></i><span>Listen: Guided Audio Tour</span></button></div>`
                   : ''
               }
             </div>`
          : extractText
            ? `<blockquote style="margin: 0 0 10px 0; font-family: 'Lora', Georgia, serif; font-size: 0.9rem; line-height: 1.5; padding: 10px 12px; border-left: 3.5px solid #0f284e; background: #f8fafc; border-radius: 6px;">${esc(extractText)}</blockquote>`
            : ''
      }
      ${
        voices.length > 0
          ? `<div class="ks3-tlab-2col" style="margin-bottom: 10px;">
               ${voices
                 .map(
                   (v) => `<div class="ks3-tlab-source-box">
                     <div style="font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; color: #9a3412;">${esc(v.badge || v.label || '')}</div>
                     <div style="font-size: 0.77rem; font-weight: 700; color: #0f284e; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; margin-bottom: 5px;">${esc(v.attribution || '')}</div>
                     <div style="font-family: 'Lora', Georgia, serif; font-size: 0.85rem; line-height: 1.48; color: #0f172a;">${esc(v.quote || v.extract || '')}</div>
                     ${v.prompt ? `<div style="border-top: 1px dashed #94a3b8; padding-top: 5px; margin-top: 6px; font-size: 0.77rem; font-weight: 700; color: #334155;">${esc(v.prompt)}</div>` : ''}
                   </div>`,
                 )
                 .join('')}
             </div>`
          : ''
      }
      ${
        paired && (paired.text || paired.quote)
          ? `<div class="ks3-tlab-source-box" style="margin-bottom: 10px;">
               ${paired.heading ? `<div style="font-size: 0.74rem; font-weight: 800; color: #9a3412; text-transform: uppercase; margin-bottom: 4px;">${esc(paired.heading)}</div>` : ''}
               <div style="font-family: 'Lora', Georgia, serif; font-size: 0.88rem; line-height: 1.5; color: #0f172a;">${esc(paired.text || paired.quote)}</div>
               ${paired.attribution ? `<div style="font-size: 0.74rem; color: #475569; font-style: italic; margin-top: 4px;">${esc(paired.attribution)}</div>` : ''}
             </div>`
          : ''
      }
      ${
        forensic
          ? `<div class="ks3-tlab-source-box" style="margin-bottom: 10px; border-left-color: #0f284e;">
               ${forensic.heading ? `<div style="font-size: 0.76rem; font-weight: 800; text-transform: uppercase; color: #0f284e; margin-bottom: 6px;">${esc(forensic.heading)}</div>` : ''}
               ${
                 (() => {
                   const fItems = (Array.isArray(forensic.rows) && forensic.rows.length) ? forensic.rows : (Array.isArray(forensic.clues) ? forensic.clues : []);
                   return fItems.length
                     ? `<div class="ks3-tlab-2col" style="margin-bottom: 6px;">
                        ${fItems
                          .map(
                            (cl) => `<div style="background: #ffffff; border: 1px solid #cbd5e1; border-radius: 5px; padding: 6px 8px;">
                              <div style="font-size: 0.76rem; font-weight: 800; color: #9a3412;">${esc(cl.clue || cl.label || '')}</div>
                              <div style="font-size: 0.8rem; color: #1e293b; margin-top: 2px;">${esc(cl.prompt || cl.detail || '')}</div>
                            </div>`,
                          )
                          .join('')}
                      </div>`
                     : '';
                 })()
               }
               ${forensic.prompt ? `<div style="font-size: 0.8rem; font-weight: 700; color: #0f284e;">${esc(forensic.prompt)}</div>` : ''}
             </div>`
          : ''
      }
      ${r.closingStepHeading ? `<div style="font-size: 0.76rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.03em; color: #9a3412; margin-top: 6px; margin-bottom: 4px;">${esc(r.closingStepHeading)}</div>` : ''}
      ${r.closingQuestion || r.question ? `<div style="font-size: 0.86rem; font-weight: 700; color: #0f172a; line-height: 1.45;">${esc(r.closingQuestion || r.question)}</div>` : ''}
    </div>
  `;
}

function renderD3GeoSignificanceMatrixPreview(r, unitId) {
  const mapSrc = unitId === 'interwar_ww2'
    ? '/images/interwar_ww2/maps/iww2_enq5_commonwealth_theatres_mono.svg'
    : unitId === 'medieval_world_connected'
      ? (r.svg_url || r.map_svg_url || '/images/medieval_world_connected/maps/mwc_enq6_connected_worlds_mono.svg')
      : r.svg_url || r.map_svg_url || '';
  const rows = Array.isArray(r.significanceRows) ? r.significanceRows : [];
  const splitCols = Array.isArray(r.splitColumns) ? r.splitColumns : [];
  const voices = Array.isArray(r.pairedVoices) ? r.pairedVoices : [];
  const voicesHtml = voices.length > 0
    ? `<div class="ks3-tlab-2col" style="margin-bottom: 10px;">
         ${voices.map((v) => `
           <div class="ks3-tlab-source-box">
             <div style="font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; color: #9a3412;">${esc(v.label || '')}</div>
             <div style="font-size: 0.76rem; font-weight: 700; color: #0f284e; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; margin-bottom: 5px;">${esc(v.attribution || '')}</div>
             <div style="font-family: 'Lora', Georgia, serif; font-size: 0.84rem; line-height: 1.46; color: #0f172a;">${esc(v.quote || '')}</div>
           </div>`).join('')}
       </div>`
    : '';
  const splitHtml = splitCols.length > 0
    ? `<div class="ks3-tlab-2col" style="margin-bottom: 10px;">
         ${splitCols.map((sc) => `
           <div class="ks3-tlab-factor-card">
             <div style="font-size: 0.83rem; font-weight: 800; color: #0f284e;">${esc(sc.heading || '')}</div>
             ${sc.prompt ? `<div style="font-size: 0.78rem; color: #334155; margin-top: 2px;">${esc(sc.prompt)}</div>` : ''}
           </div>`).join('')}
       </div>`
    : '';
  return `
    <div>
      ${r.mapTitle ? `<div style="font-size: 0.76rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.03em; color: #9a3412; margin-bottom: 5px;">${esc(r.mapTitle)}</div>` : ''}
      ${r.mapPrompt ? `<div style="font-size: 0.83rem; font-weight: 700; color: #0f172a; margin-bottom: 8px; line-height: 1.4;">${esc(r.mapPrompt)}</div>` : ''}
      ${mapSrc ? `<div style="margin-bottom: 10px;"><img src="${esc(mapSrc)}" alt="${esc(r.mapTitle || 'Global Theatre Map')}" style="width: 100%; max-height: 300px; object-fit: contain; border: 1.2px solid #cbd5e1; border-radius: 8px; background: #ffffff;"></div>` : ''}
      ${voicesHtml}
      ${splitHtml}
      ${
        rows.length > 0
          ? `<div style="overflow-x: auto; border: 1.2px solid #cbd5e1; border-radius: 8px; margin-bottom: 10px;">
               <table style="width: 100%; border-collapse: collapse; font-size: 0.82rem; line-height: 1.4;">
                 <tbody>
                   ${rows
                     .map(
                       (sr) => `
                     <tr style="border-top: 1px solid #cbd5e1;">
                       <td style="width: 185px; padding: 8px 10px; font-weight: 800; color: #0f284e; background: #f8fafc; border-right: 1px solid #cbd5e1;">${esc(sr.criterion)}</td>
                       <td style="padding: 8px 10px; color: #334155;">${esc(sr.prompt)}</td>
                     </tr>`,
                     )
                     .join('')}
                 </tbody>
               </table>
             </div>`
          : ''
      }
      ${r.question ? `<div style="font-size: 0.85rem; font-weight: 700; color: #0f172a; line-height: 1.45;">${esc(r.question)}</div>` : ''}
    </div>
  `;
}

function renderConsequenceShockwaveAuditPreview(r) {
  const rings = Array.isArray(r.rings) ? r.rings : [];
  const splitCols = Array.isArray(r.splitColumns) ? r.splitColumns : [];
  const intents = Array.isArray(r.intendedVsUnintended) ? r.intendedVsUnintended : [];
  return `
    <div>
      ${
        splitCols.length > 0
          ? `<div class="ks3-tlab-2col" style="margin-bottom: 10px;">
               ${splitCols
                 .map(
                   (sc) => `<div class="ks3-tlab-factor-card">
                     <div style="font-size: 0.83rem; font-weight: 800; color: #0f284e;">${esc(sc.heading || '')}</div>
                     ${sc.prompt ? `<div style="font-size: 0.78rem; color: #334155; margin-top: 2px;">${esc(sc.prompt)}</div>` : ''}
                   </div>`,
                 )
                 .join('')}
             </div>`
          : ''
      }
      <div style="display: grid; gap: 7px; margin-bottom: 10px;">
        ${rings
          .map(
            (rg) => `
          <div style="border: 1.2px solid #0f284e; border-radius: 6px; padding: 8px 10px; background: #f8fafc;">
            <div style="font-size: 0.8rem; font-weight: 800; color: #0f284e;">${esc(rg.ring)}</div>
            <div style="font-size: 0.79rem; color: #334155; margin-top: 2px;">${esc(rg.prompt)}</div>
          </div>`,
          )
          .join('')}
      </div>
      ${
        intents.length > 0
          ? `<div class="ks3-tlab-2col" style="margin-bottom: 10px;">
               ${intents
                 .map(
                   (it) => `
                 <div class="ks3-tlab-source-box">
                   <div style="font-size: 0.78rem; font-weight: 800; color: #0f284e; margin-bottom: 3px;">${esc(it.label)}</div>
                   <div style="font-size: 0.79rem; color: #334155;">${esc(it.note)}</div>
                 </div>`,
                 )
                 .join('')}
             </div>`
          : ''
      }
      ${r.question ? `<div style="font-size: 0.85rem; font-weight: 700; color: #0f172a; line-height: 1.45;">${esc(r.question)}</div>` : ''}
    </div>
  `;
}

function renderGenericThinkingLabFallback(r) {
  const svgUrl = r.svg_url || r.map_svg_url || r.graphic_url || '';
  const items = Array.isArray(r.items)
    ? r.items
    : Array.isArray(r.cards)
      ? r.cards
      : Array.isArray(r.factors)
        ? r.factors
        : [];

  return `
    <div>
      ${svgUrl ? `<div style="margin-bottom: 10px;"><img src="${esc(svgUrl)}" alt="${esc(r.title || 'Workbook Graphic')}" style="width: 100%; max-height: 360px; object-fit: contain; border: 1px solid #cbd5e1; border-radius: 8px; background: #ffffff;"></div>` : ''}
      ${r.extract ? `<blockquote style="margin: 0 0 10px 0; font-family: 'Georgia', serif; font-size: 0.92rem; line-height: 1.55; padding: 10px 12px; border-left: 3.5px solid #0f284e; background: #f8fafc; border-radius: 6px;">${esc(r.extract)}</blockquote>` : ''}
      ${
        items.length > 0
          ? `<div class="ks3-tlab-2col" style="margin-bottom: 10px;">
               ${items
                 .map((it) => {
                   const lbl = typeof it === 'string' ? it : it.label || it.title || it.text || '';
                   const hint = typeof it === 'object' && it ? it.hint || it.desc || '' : '';
                   return `<div class="ks3-tlab-factor-card"><div style="font-size: 0.83rem; font-weight: 800; color: #0f284e;">${esc(lbl)}</div>${hint ? `<div style="font-size: 0.76rem; color: #475569; margin-top: 2px;">${esc(hint)}</div>` : ''}</div>`;
                 })
                 .join('')}
             </div>`
          : ''
      }
      ${r.question ? `<div style="font-size: 0.86rem; font-weight: 700; color: #0f172a; line-height: 1.45;">${esc(r.question)}</div>` : ''}
    </div>
  `;
}

export function renderKs3ThinkingLabWorkspaceHTML(lesson, unitId, lessonIndex, taskAnchor, isStaff = false) {
  const r = lesson?.workbook_recto;
  if (!r) return '';

  const anchor = taskAnchor || {
    notesPages: 'pp. 2–3',
    taskPage: 4,
    writingPage: 5,
    taskSpread: 'pp. 4–5',
  };

  let bodyHtml = '';
  switch (r.archetype) {
    case 'causal_pie':
      bodyHtml = renderCausalPiePreview(r);
      break;
    case 'summit_shift_matrix':
      bodyHtml = renderSummitShiftMatrixPreview(r);
      break;
    case 'map_and_source':
      bodyHtml = renderMapAndSourcePreview(r, unitId);
      break;
    case 'historiography_spectrum':
      bodyHtml = renderHistoriographySpectrumPreview(r);
      break;
    case 'living_graph':
      bodyHtml = renderLivingGraphPreview(r);
      break;
    case 'paradox_milestone_essay':
      bodyHtml = renderParadoxEssayPreview(r, anchor);
      break;
    case 'weighing_pyramid':
      bodyHtml = renderWeighingPyramidPreview(r);
      break;
    case 'myth_reality_capstone':
      bodyHtml = renderMythRealityPreview(r);
      break;
    case 'solemn_witness':
      bodyHtml = renderSolemnWitnessPreview(r);
      break;
    case 'regime_comparison_matrix':
      bodyHtml = renderRegimeComparisonMatrixPreview(r);
      break;
    case 'historian_extract_audit':
      bodyHtml = renderHistorianExtractAuditPreview(r);
      break;
    case 'primary_extract_margin_audit':
      bodyHtml = renderPrimaryExtractMarginAuditPreview(r);
      break;
    case 'centrepiece_source_halo':
      bodyHtml = renderCentrepieceSourceHaloPreview(r);
      break;
    case 'chronological_causal_web':
      bodyHtml = renderChronologicalCausalWebPreview(r);
      break;
    case 'd3_geo_significance_matrix':
      bodyHtml = renderD3GeoSignificanceMatrixPreview(r, unitId);
      break;
    case 'consequence_shockwave_audit':
      bodyHtml = renderConsequenceShockwaveAuditPreview(r);
      break;
    case 'dual_track_living_graph':
      bodyHtml = renderDualTrackLivingGraphPreview(r);
      break;
    case 'paradox_comparison_matrix':
      bodyHtml = renderParadoxComparisonMatrixPreview(r);
      break;
    case 'three_arena_interaction_map':
      bodyHtml = renderThreeArenaInteractionMapPreview(r);
      break;
    case 'myth_refutation':
    case 'myth_reality_sort':
      bodyHtml = renderMythRealitySortPreview(r);
      break;
    default:
      bodyHtml = renderGenericThinkingLabFallback(r);
      break;
  }

  const bottomSrc = r.bottomSource;
  const bottomSrcHtml = bottomSrc
    ? `<div class="ks3-tlab-source-box" style="margin-top: 12px; border-left-color: #9a3412;">
         <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 6px;">
           <span style="font-size: 0.74rem; font-weight: 800; text-transform: uppercase; color: #9a3412;">${esc(bottomSrc.heading || 'Primary Source Focus')}</span>
           ${
             bottomSrc.tourId
               ? `<button type="button" class="ks3-tlab-pdf-btn" onclick="window.openSourceTour && window.openSourceTour('${esc(bottomSrc.tourId)}')"><i class="fa-solid fa-headphones"></i><span>Audio Tour</span></button>`
               : ''
           }
         </div>
         ${bottomSrc.image ? `<div style="margin-bottom: 8px;"><img src="${esc(bottomSrc.image)}" alt="${esc(bottomSrc.imageAlt || bottomSrc.caption || 'Primary source')}" style="max-width: 100%; max-height: 220px; object-fit: contain; border-radius: 6px; border: 1px solid #cbd5e1; background: #ffffff;">${bottomSrc.caption ? `<div style="font-size: 0.74rem; color: #475569; font-style: italic; margin-top: 4px;">${esc(bottomSrc.caption)}</div>` : ''}</div>` : ''}
         ${bottomSrc.extract ? `<div style="font-family: 'Lora', Georgia, serif; font-size: 0.88rem; line-height: 1.5; color: #0f172a; margin-bottom: 6px;">${esc(bottomSrc.extract)}</div>` : ''}
         ${bottomSrc.prompt ? `<div style="font-size: 0.82rem; font-weight: 700; color: #0f284e;">${esc(bottomSrc.prompt)}</div>` : ''}
       </div>`
    : '';

  const bridgeHtml = (r.evidentialFilter || r.partnerCheck || r.verdictPrompt)
    ? `<div style="margin-top: 10px; border-top: 1.5px solid #e2e8f0; padding-top: 9px; display: grid; gap: 6px; font-size: 0.8rem; color: #1e293b;">
         ${r.evidentialFilter ? `<div style="background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 6px; padding: 6px 9px;">${esc(r.evidentialFilter)}</div>` : ''}
         ${r.partnerCheck ? `<div style="border-left: 3px solid #0f284e; padding-left: 9px; font-weight: 700;">${esc(r.partnerCheck)}</div>` : ''}
         ${r.verdictPrompt ? `<div style="background: #fffbeb; border: 1px solid #fcd34d; border-radius: 6px; padding: 7px 10px; font-weight: 700;">${esc(r.verdictPrompt)}</div>` : ''}
       </div>`
    : '';

  const isSolemn = r.archetype === 'solemn_witness' || Boolean(r.solemn);
  const hasPdfLinks = Boolean(anchor.lessonPdf || anchor.unitPdf);
  const spreadArg = esc(anchor.taskSpread);
  const pgCount = anchor.lessonPageCount || 4;

  return `
    ${emitKs3ThinkingLabStylesOnce()}
    <div class="ks3-tlab-card" data-archetype="${esc(r.archetype || 'custom')}"${isSolemn ? ' style="border-top-color: #0f284e;"' : ''}>
      <div class="ks3-tlab-header"${isSolemn ? ' style="background: #f8fafc; border-bottom-color: #cbd5e1;"' : ''}>
        <div style="flex: 1; min-width: 240px;">
          <div class="ks3-tlab-badges">
            <span class="ks3-tlab-kicker"${isSolemn ? ' style="background: #0f284e;"' : ''}>${esc(r.kicker || 'Thinking Lab')}</span>
            <span class="ks3-tlab-page-pill"${isSolemn ? ' style="color: #0f284e; border-color: #94a3b8;"' : ''}>Workbook p. ${anchor.taskPage}</span>
          </div>
          <h4 class="ks3-tlab-title">${esc(r.title || 'Workbook Deep Thinking Task')}</h4>
          ${
            r.cornellBridge
              ? `<div class="ks3-tlab-bridge"><i class="fa-solid fa-arrow-right" style="color: ${isSolemn ? '#0f284e' : '#9a3412'}; margin-right: 5px;"></i><strong>From Your Notes (${esc(anchor.notesPages)}):</strong> ${esc(r.cornellBridge)}</div>`
              : ''
          }
        </div>
        ${
          hasPdfLinks
            ? `<div class="ks3-tlab-live-actions no-print">
                 ${
                   anchor.lessonPdf
                     ? `<a href="${esc(anchor.lessonPdf)}" target="_blank" rel="noopener" class="ks3-tlab-pdf-btn no-print" title="Print this ${pgCount}-page enquiry (${esc(anchor.spread)}) — or print Page 3 only for exercise books">
                          <i class="fa-solid fa-file-pdf" style="color: #dc2626;"></i>
                          <span>This Lesson (${pgCount}p PDF)</span>
                        </a>`
                     : ''
                 }
                 ${
                   anchor.unitPdf
                     ? `<a href="${esc(anchor.unitPdf)}" target="_blank" rel="noopener" class="ks3-tlab-pdf-btn ks3-tlab-pdf-btn--secondary no-print" title="Open the full ${anchor.unitPageCount || 32}-page unit pupil workbook PDF">
                          <i class="fa-solid fa-book-bookmark" style="color: #16a34a;"></i>
                          <span>Full ${anchor.unitPageCount || 32}p Booklet</span>
                        </a>`
                     : ''
                 }
               </div>`
            : ''
        }
      </div>
      <div class="ks3-tlab-body">
        ${bodyHtml}
        ${bottomSrcHtml}
        ${bridgeHtml}
      </div>
    </div>
  `;
}
