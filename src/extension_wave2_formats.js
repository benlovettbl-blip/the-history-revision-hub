/**
 * Wave 2 Laptop-Native "Go Deeper" Extension Formats (`extension_wave2_formats.js`)
 *
 * Dynamically bundled with `extension_sheet_modal.js` so cold-boot chunks stay lean.
 * Implements 8 zero-essay, laptop-native historical micro-interactives grounded in
 * disciplinary history pedagogy, plus monochrome 1-page A4 print fallbacks and a
 * 1-click Plenary Stance selector.
 */

export const WAVE2_FORMATS = new Set([
  'red_pen_censor',
  'source_microscope',
  'curator_tray',
  'alibi_crossexam',
  'counterfactual_lab',
  'innovation_flip',
  'outlier_detective',
  'ks2_postcard_magnifier',
]);

function readLocalStanceChoice(slug) {
  try {
    if (typeof localStorage === 'undefined' || !slug) return -1;
    const raw = localStorage.getItem(`hh_ext_stance_${slug}`);
    if (raw === null || raw === '') return -1;
    const n = Number(raw);
    return Number.isInteger(n) && n >= 0 ? n : -1;
  } catch (_) {
    return -1;
  }
}

function writeLocalStanceChoice(slug, idx) {
  try {
    if (typeof localStorage === 'undefined' || !slug) return;
    localStorage.setItem(`hh_ext_stance_${slug}`, String(idx));
  } catch (_) {}
}

/* =========================================================================
   DIGITAL DIALOG RENDERERS (8 INTERACTIVE FORMATS + 1-CLICK PLENARY STANCE)
   ========================================================================= */

function renderRedPenCensorDialog(data, { escHtml, renderSectionHead }) {
  const claims = Array.isArray(data.censorClaims) ? data.censorClaims : [];
  const exportData = data.exportContext;
  let html = '';

  if (claims.length > 0) {
    html += `
      <section class="hh-ext-section" aria-labelledby="hh-w2-redpen-heading">
        ${renderSectionHead('02', data.paperMeta?.eyebrow || 'Click to Fact-Check the Press', data.paperMeta?.heading || 'Strike Out Four Claims With the Censor’s Red Pen', 'hh-w2-redpen-heading')}
        <div class="hh-w2-news-card">
          <div class="hh-w2-news-mast">
            <div>
              <strong>${escHtml(data.paperMeta?.publication || 'The New York Times')}</strong>
              <span>${escHtml(data.paperMeta?.dateAndByline || '')}</span>
            </div>
            <span class="hh-w2-counter" data-w2-redpen-counter="1">Claims Checked: 0 / ${claims.length}</span>
          </div>
          <p class="hh-w2-helper-note">${escHtml(data.paperMeta?.helperNote || 'Click each published claim below to strike it with a red pen and open Gareth Jones’s secret 1933 diary beside Soviet records.')}</p>
          <div class="hh-w2-claim-stack">
            ${claims
              .map(
                (c, i) => `
                <div class="hh-w2-claim-row" data-w2-claim-wrap="${i}">
                  <button type="button" class="hh-w2-claim-btn" data-w2-redpen="${i}" aria-expanded="false">
                    <span class="hh-w2-claim-num">Claim ${i + 1}</span>
                    <span class="hh-w2-claim-text">&ldquo;${escHtml(c.publishedClaim || '')}&rdquo;</span>
                    <span class="hh-w2-claim-cta"><i class="fa-solid fa-pen" aria-hidden="true"></i> Fact-Check</span>
                  </button>
                  <div class="hh-w2-rebuttal" hidden>
                    <p><strong>${escHtml(data.paperMeta?.evidenceLabel || 'Gareth Jones’s 1933 Notebook')}:</strong> ${escHtml(c.jonesEvidence || '')}</p>
                    ${c.archiveProof ? `<p><strong>${escHtml(data.paperMeta?.archiveProofLabel || 'Soviet Archive Proof')}:</strong> ${escHtml(c.archiveProof)}</p>` : ''}
                  </div>
                </div>
              `,
              )
              .join('')}
          </div>
        </div>
      </section>
    `;
  }

  if (exportData) {
    html += `
      <section class="hh-ext-section" aria-labelledby="hh-w2-export-heading">
        ${renderSectionHead('03', exportData.eyebrow || 'Corroborating the Numbers', exportData.heading || 'Why Did Moscow Hide the Famine?', 'hh-w2-export-heading')}
        <article class="hh-ext-debate-card is-synthesis">
          <div class="hh-ext-debate-prose">
            ${(exportData.paragraphs || []).map((p) => `<p>${escHtml(p)}</p>`).join('')}
          </div>
        </article>
      </section>
    `;
  }

  return html;
}

function renderSourceMicroscopeDialog(data, { escHtml, renderSectionHead }) {
  const doc = data.microscopeDoc;
  const hotspots = Array.isArray(doc?.hotspots) ? doc.hotspots : [];
  const myths = Array.isArray(data.mythFlipCards) ? data.mythFlipCards : [];
  const first = hotspots[0] || null;
  let html = '';

  if (doc) {
    html += `
      <section class="hh-ext-section" aria-labelledby="hh-w2-micro-heading">
        ${renderSectionHead('02', 'Tap Any Highlighted Clue', doc.heading || 'Put the 1511 Petition Under the Microscope', 'hh-w2-micro-heading')}
        <div class="hh-w2-micro-wrap">
          <div class="hh-w2-micro-meta">
            <strong>${escHtml(doc.documentTitle || '')}</strong>
            ${doc.archiveRef ? `<span>${escHtml(doc.archiveRef)}</span>` : ''}
          </div>
          <blockquote class="hh-w2-petition-quote">
            ${escHtml(doc.introText || '')}
          </blockquote>
          <div class="hh-w2-hotspot-bar" role="tablist" aria-label="Highlighted archival clues">
            ${hotspots
              .map(
                (h, i) => `
                <button type="button" class="hh-w2-hotspot${i === 0 ? ' is-active' : ''}" data-w2-hotspot="${i}" aria-selected="${i === 0 ? 'true' : 'false'}">
                  <span class="hh-w2-hot-tag">Clue ${i + 1}</span>
                  <span>&ldquo;${escHtml(h.phrase || '')}&rdquo;</span>
                </button>
              `,
              )
              .join('')}
          </div>
          ${
            first
              ? `<div class="hh-w2-lens-box" data-w2-lens-readout="1" aria-live="polite">
                  <div class="hh-w2-lens-eyebrow"><i class="fa-solid fa-microscope" aria-hidden="true"></i> Historian’s Lens: &ldquo;${escHtml(first.phrase || '')}&rdquo;</div>
                  <p>${escHtml(first.whatItProves || '')}</p>
                </div>`
              : ''
          }
        </div>
      </section>
    `;
  }

  if (myths.length > 0) {
    html += `
      <section class="hh-ext-section" aria-labelledby="hh-w2-myth-heading">
        ${renderSectionHead('03', data.mythsEyebrow || 'Click to Flip Tudor Myths', data.mythsHeading || 'Test Three Common Ideas Against the Tudor Record', 'hh-w2-myth-heading')}
        <div class="hh-ext-three-col">
          ${myths
            .map(
              (m, i) => `
              <button type="button" class="hh-w2-flip-card" data-w2-flip="${i}" aria-pressed="false">
                <div class="hh-w2-flip-face is-front">
                  <span class="hh-ext-role-pill">Common Myth ${i + 1}</span>
                  <h3>&ldquo;${escHtml(m.myth || '')}&rdquo;</h3>
                  <span class="hh-w2-tap-cue"><i class="fa-solid fa-rotate" aria-hidden="true"></i> Click to test the archive</span>
                </div>
                <div class="hh-w2-flip-face is-back" hidden>
                  <span class="hh-ext-clue-badge">${escHtml(data.mythBackBadge || 'Tudor Record')}</span>
                  <p>${escHtml(m.reality || '')}</p>
                  <span class="hh-w2-tap-cue"><i class="fa-solid fa-rotate-left" aria-hidden="true"></i> Show myth again</span>
                </div>
              </button>
            `,
            )
            .join('')}
        </div>
      </section>
    `;
  }

  return html;
}

function renderCuratorTrayDialog(data, { escHtml, renderSectionHead }) {
  const items = Array.isArray(data.curatorItems) ? data.curatorItems : [];
  const maxPick = Number(data.maxSelect) || 3;
  let html = '';

  if (items.length > 0) {
    html += `
      <section class="hh-ext-section" aria-labelledby="hh-w2-curator-heading">
        ${renderSectionHead('02', data.trayEyebrow || 'Memorial Museum Display', data.trayHeading || `Choose ${maxPick} Objects From the Milk Can`, 'hh-w2-curator-heading')}
        <div class="hh-w2-tray-bar">
          <p class="hh-w2-helper-note" style="margin:0;">${escHtml(data.trayHelperNote || `Select ${maxPick} real items recovered beneath 68 Nowolipki Street to explain how Warsaw families preserved their voices.`)}</p>
          <span class="hh-w2-counter is-solemn" data-w2-curator-counter="1">Case Selection: 0 / ${maxPick}</span>
        </div>
        <div class="hh-w2-artifact-grid">
          ${items
            .map(
              (item, i) => `
              <button type="button" class="hh-w2-artifact-card" data-w2-artifact="${i}" aria-pressed="false">
                <div class="hh-w2-artifact-top">
                  <span class="hh-ext-role-pill">${escHtml(item.category || 'Artefact')}</span>
                  <span class="hh-w2-pick-mark" aria-hidden="true">Select</span>
                </div>
                <h3>${escHtml(item.title || '')}</h3>
                <p class="hh-w2-artifact-summary">${escHtml(item.description || '')}</p>
                <div class="hh-w2-artifact-note" hidden>
                  <strong>Why curators preserve it:</strong> ${escHtml(item.curatorNote || '')}
                </div>
              </button>
            `,
            )
            .join('')}
        </div>
        ${
          data.graberTestament
            ? `<div class="hh-w2-graber-quote" data-w2-curator-reveal="1" hidden>
                <div class="hh-ext-hook-label">${escHtml(data.graberTestament.eyebrow || 'August 1942 • Buried Beside the Milk Can')}</div>
                <blockquote>&ldquo;${escHtml(data.graberTestament.quote || '')}&rdquo;</blockquote>
                <p>${escHtml(data.graberTestament.attribution || '')}</p>
              </div>`
            : ''
        }
      </section>
    `;
  }

  return html;
}

function renderAlibiCrossExamDialog(data, { escHtml, renderSectionHead }) {
  const qs = Array.isArray(data.crossExamQuestions) ? data.crossExamQuestions : [];
  const labels = Array.isArray(data.juryScale?.labels)
    ? data.juryScale.labels
    : [
        '1 — Rightful Restorer (Darius told the truth)',
        '2 — Mostly Honest (Exaggerated details only)',
        '3 — Unproven Mystery (Too many gaps to tell)',
        '4 — Suspicious Coup (Likely killed real Bardiya)',
        '5 — Cold-Blooded Usurper (Pure cliff propaganda)',
      ];
  let html = '';

  if (qs.length > 0) {
    html += `
      <section class="hh-ext-section" aria-labelledby="hh-w2-alibi-heading">
        ${renderSectionHead('02', data.crossExamEyebrow || 'Put Darius I on the Witness Stand', data.crossExamHeading || 'Click Each Prosecution Question to Test Darius’s Alibi', 'hh-w2-alibi-heading')}
        <div class="hh-w2-claim-stack">
          ${qs
            .map(
              (q, i) => `
              <div class="hh-w2-qa-card" data-w2-qa-wrap="${i}">
                <button type="button" class="hh-w2-qa-btn" data-w2-question="${i}" aria-expanded="false">
                  <span class="hh-ext-clue-badge">Question ${i + 1}</span>
                  <span class="hh-w2-qa-prompt">${escHtml(q.question || '')}</span>
                  <span class="hh-w2-claim-cta">Cross-Examine</span>
                </button>
                <div class="hh-w2-alibi-split" hidden>
                  <div class="hh-w2-alibi-col is-alibi">
                    <span class="hh-ext-role-pill">${escHtml(data.alibiColLabel || 'Darius’s Cliff Alibi (Bisitun)')}</span>
                    <p>${escHtml(q.dariusClaim || '')}</p>
                  </div>
                  <div class="hh-w2-alibi-col is-clash">
                    <span class="hh-ext-role-pill">${escHtml(data.contradictionColLabel || 'Archival Contradiction')}</span>
                    <p>${escHtml(q.contradiction || '')}</p>
                  </div>
                </div>
              </div>
            `,
            )
            .join('')}
        </div>
      </section>
    `;
  }

  if (data.juryScale) {
    html += `
      <section class="hh-ext-section" aria-labelledby="hh-w2-jury-heading">
        ${renderSectionHead('03', data.juryScale.eyebrow || 'Weigh the Evidence', data.juryScale.heading || 'Slide to Record Your Jury Reading', 'hh-w2-jury-heading')}
        <div class="hh-w2-jury-box">
          <div class="hh-w2-jury-ends">
            <span>${escHtml(data.juryScale.leftLabel || '1 = True Royal Avenger')}</span>
            <span>${escHtml(data.juryScale.rightLabel || '5 = Propagandist Usurper')}</span>
          </div>
          <input type="range" class="hh-w2-jury-slider" min="1" max="5" step="1" value="3" data-w2-jury="1" aria-label="Jury verdict scale from 1 to 5" />
          <div class="hh-w2-jury-readout" data-w2-jury-readout="1" aria-live="polite">${escHtml(labels[2] || '')}</div>
        </div>
      </section>
    `;
  }

  return html;
}

function renderCounterfactualLabDialog(data, { escHtml, renderSectionHead }) {
  const switches = Array.isArray(data.strategySwitches) ? data.strategySwitches : [];
  let html = '';

  if (switches.length > 0) {
    html += `
      <section class="hh-ext-section" aria-labelledby="hh-w2-switch-heading">
        ${renderSectionHead('02', data.switchEyebrow || 'Interactive Strategy Switchboard', data.switchHeading || 'Flip Any Pillar OFF to Test What Held the 381-Day Boycott Together', 'hh-w2-switch-heading')}
        <div class="hh-w2-tray-bar">
          <p class="hh-w2-helper-note" style="margin:0;">${escHtml(data.switchHelperNote || 'Every switch starts ON (what really happened in 1955–56). Click a switch to remove it and test the historical risk.')}</p>
          <span class="hh-w2-counter" data-w2-resilience="1">Active Pillars: ${switches.length} / ${switches.length}</span>
        </div>
        <div class="hh-ext-two-col">
          ${switches
            .map(
              (sw, i) => `
              <div class="hh-w2-switch-card is-on" data-w2-switch-card="${i}">
                <div class="hh-w2-switch-head">
                  <span class="hh-ext-role-pill">${escHtml(sw.dateTag || `Pillar ${i + 1}`)}</span>
                  <button type="button" role="switch" aria-checked="true" class="hh-w2-switch-pill is-on" data-w2-switch="${i}">
                    <span>ON</span>
                  </button>
                </div>
                <h3>${escHtml(sw.pillarTitle || '')}</h3>
                <div class="hh-w2-switch-on-body">
                  <p>${escHtml(sw.whatHappened || '')}</p>
                </div>
                <div class="hh-w2-switch-off-body" hidden>
                  <p><strong>If removed:</strong> ${escHtml(sw.ifRemoved || '')}</p>
                </div>
              </div>
            `,
            )
            .join('')}
        </div>
      </section>
    `;
  }

  return html;
}

function renderInnovationFlipDialog(data, { escHtml, renderSectionHead }) {
  const cards = Array.isArray(data.flipCards) ? data.flipCards : [];
  let html = '';

  if (cards.length > 0) {
    html += `
      <section class="hh-ext-section" aria-labelledby="hh-w2-inno-heading">
        ${renderSectionHead('02', data.flipEyebrow || 'Click Each Card to Reveal the Solution', data.flipHeading || 'Three Moments When WWI Surgery Needed Artists', 'hh-w2-inno-heading')}
        <div class="hh-ext-three-col">
          ${cards
            .map(
              (c, i) => `
              <button type="button" class="hh-w2-flip-card is-tall" data-w2-flip="${i}" aria-pressed="false">
                <div class="hh-w2-flip-face is-front">
                  <span class="hh-ext-clue-badge">${escHtml(c.badge || `Case ${i + 1}`)}</span>
                  <h3>${escHtml(c.problemTitle || '')}</h3>
                  <p>${escHtml(c.problemDetail || '')}</p>
                  <span class="hh-w2-tap-cue"><i class="fa-solid fa-rotate" aria-hidden="true"></i> ${escHtml(data.flipTapCue || 'Click to see the 1917 breakthrough')}</span>
                </div>
                <div class="hh-w2-flip-face is-back" hidden>
                  <span class="hh-ext-role-pill">${escHtml(c.innovator || 'Breakthrough')}</span>
                  <h3>${escHtml(c.solutionTitle || '')}</h3>
                  <p>${escHtml(c.solutionDetail || '')}</p>
                  <span class="hh-w2-tap-cue"><i class="fa-solid fa-rotate-left" aria-hidden="true"></i> Flip back to problem</span>
                </div>
              </button>
            `,
            )
            .join('')}
        </div>
      </section>
    `;
  }

  return html;
}

function renderOutlierDetectiveDialog(data, { escHtml, renderSectionHead }) {
  const mysteries = Array.isArray(data.outlierMysteries) ? data.outlierMysteries : [];
  const totalClues = mysteries.reduce((acc, m) => acc + (Array.isArray(m.clues) ? m.clues.length : 0), 0);
  let html = '';

  if (mysteries.length > 0) {
    let globalIdx = 0;
    html += `
      <section class="hh-ext-section" aria-labelledby="hh-w2-outlier-heading">
        ${renderSectionHead('02', data.outlierEyebrow || 'Click Every Clue Token', data.outlierHeading || 'Solve the Two Anomalies That Nearly Broke Snow’s Map', 'hh-w2-outlier-heading')}
        <div class="hh-w2-tray-bar">
          <p class="hh-w2-helper-note" style="margin:0;">${escHtml(data.outlierHelperNote || `Tap all ${totalClues} evidence tokens below to see why two strange 1854 cases actually proved Snow’s water theory.`)}</p>
          <span class="hh-w2-counter" data-w2-clue-counter="1">Clues Uncovered: 0 / ${totalClues}</span>
        </div>
        <div class="hh-ext-two-col">
          ${mysteries
            .map(
              (m, mIdx) => `
              <article class="hh-ext-profile-card ${mIdx === 1 ? 'is-alt' : ''}">
                <div class="hh-ext-profile-top">
                  <span class="hh-ext-role-pill">${escHtml(m.caseBadge || `Mystery ${mIdx + 1}`)}</span>
                  <h3>${escHtml(m.title || '')}</h3>
                  <p class="hh-w2-helper-note" style="margin-bottom:10px;">${escHtml(m.puzzle || '')}</p>
                </div>
                <div class="hh-w2-clue-list">
                  ${(m.clues || [])
                    .map((cl) => {
                      const idx = globalIdx++;
                      return `
                        <button type="button" class="hh-w2-clue-token" data-w2-clue="${idx}" aria-expanded="false">
                          <span class="hh-w2-token-head">
                            <strong><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i> ${escHtml(cl.label || '')}</strong>
                            <span class="hh-w2-token-badge">Inspect</span>
                          </span>
                          <span class="hh-w2-token-reveal" hidden>${escHtml(cl.reveal || '')}</span>
                        </button>
                      `;
                    })
                    .join('')}
                </div>
              </article>
            `,
            )
            .join('')}
        </div>
        ${
          data.caseSolvedNote
            ? `<div class="hh-w2-solved-box" data-w2-solved-box="1" hidden>
                <strong><i class="fa-solid fa-circle-check" aria-hidden="true"></i> Case Solved:</strong> ${escHtml(data.caseSolvedNote)}
              </div>`
            : ''
        }
      </section>
    `;
  }

  return html;
}

function renderKs2PostcardMagnifierDialog(data, { escHtml, renderSectionHead }) {
  const spots = Array.isArray(data.magnifierSpots) ? data.magnifierSpots : [];
  let html = '';

  if (data.tabletExcerpt) {
    html += `
      <section class="hh-ext-section" aria-labelledby="hh-w2-ks2-tab-heading">
        ${renderSectionHead('02', data.tabletExcerpt.eyebrow || 'Read the Wooden Letter', data.tabletExcerpt.heading || 'Claudia Severa’s Party Invitation (c. AD 100)', 'hh-w2-ks2-tab-heading')}
        <div class="hh-w2-ks2-tablet">
          <blockquote class="hh-w2-ks2-quote">&ldquo;${escHtml(data.tabletExcerpt.quote || '')}&rdquo;</blockquote>
          ${data.tabletExcerpt.caption ? `<p class="hh-w2-ks2-cap">${escHtml(data.tabletExcerpt.caption)}</p>` : ''}
        </div>
      </section>
    `;
  }

  if (spots.length > 0) {
    html += `
      <section class="hh-ext-section" aria-labelledby="hh-w2-ks2-spots-heading">
        ${renderSectionHead('03', data.spotsEyebrow || 'Tap All 4 Detective Spots', data.spotsHeading || 'Collect All 4 History Detective Stamps', 'hh-w2-ks2-spots-heading')}
        <div class="hh-w2-tray-bar">
          <p class="hh-w2-helper-note" style="margin:0;">${escHtml(data.spotsHelperNote || 'Click each clue box to stamp it and see what life was really like on Hadrian’s Wall!')}</p>
          <span class="hh-w2-counter is-ks2" data-w2-stamp-counter="1">Stamps: 0 / ${spots.length}</span>
        </div>
        <div class="hh-ext-quad-grid">
          ${spots
            .map(
              (sp, i) => `
              <button type="button" class="hh-w2-stamp-card" data-w2-stamp="${i}" aria-pressed="false">
                <div class="hh-w2-stamp-head">
                  <span class="hh-ext-quad-code">Clue ${i + 1}</span>
                  <span class="hh-w2-stamp-pill">Tap to open</span>
                </div>
                <h3>${escHtml(sp.title || '')}</h3>
                <p class="hh-w2-stamp-teaser">${escHtml(sp.teaser || '')}</p>
                <div class="hh-w2-stamp-secret" hidden>
                  <strong>Detective Discovery:</strong> ${escHtml(sp.discovery || '')}
                </div>
              </button>
            `,
            )
            .join('')}
        </div>
      </section>
    `;
  }

  return html;
}

export function renderWave2BodyDialogHTML(data, slug, helpers) {
  const fmt = String(data?.format || '').trim();
  switch (fmt) {
    case 'red_pen_censor':
      return renderRedPenCensorDialog(data, helpers);
    case 'source_microscope':
      return renderSourceMicroscopeDialog(data, helpers);
    case 'curator_tray':
      return renderCuratorTrayDialog(data, helpers);
    case 'alibi_crossexam':
      return renderAlibiCrossExamDialog(data, helpers);
    case 'counterfactual_lab':
      return renderCounterfactualLabDialog(data, helpers);
    case 'innovation_flip':
      return renderInnovationFlipDialog(data, helpers);
    case 'outlier_detective':
      return renderOutlierDetectiveDialog(data, helpers);
    case 'ks2_postcard_magnifier':
      return renderKs2PostcardMagnifierDialog(data, helpers);
    default:
      return '';
  }
}

export function renderStancePromptDialogHTML(stancePrompt, slug, isKs2, { escHtml, renderSectionHead }) {
  if (!stancePrompt || !stancePrompt.question) return '';
  const options = Array.isArray(stancePrompt.options) ? stancePrompt.options : [];
  const savedIdx = readLocalStanceChoice(slug);
  const selectedOpt = savedIdx >= 0 && options[savedIdx] ? options[savedIdx] : null;
  const weakClaim = stancePrompt.weakClaimToUpgrade || '';

  return `
    <section class="hh-ext-section hh-ext-verdict-card${isKs2 ? ' is-ks2-verdict' : ''}" aria-labelledby="hh-ext-verdict-heading">
      ${renderSectionHead(
        '04',
        stancePrompt.eyebrow || (isKs2 ? 'One-Tap Detective Pick' : 'Zero-Essay Plenary Stance'),
        stancePrompt.heading || (isKs2 ? 'What Surprised You Most?' : 'Pick Your Verdict (No Writing Required)'),
        'hh-ext-verdict-heading',
      )}
      ${
        weakClaim
          ? `<div class="hh-ext-weak-claim"><strong>Weak all-or-nothing claim to upgrade:</strong> &ldquo;${escHtml(weakClaim)}&rdquo;</div>`
          : ''
      }
      <p class="hh-ext-verdict-question">${escHtml(stancePrompt.question)}</p>
      <p class="hh-w2-helper-note">Tap one stance below to lock in your thinking for class discussion—saved on this device only.</p>
      <div class="hh-w2-stance-grid">
        ${options
          .map(
            (opt, i) => `
            <button type="button" class="hh-w2-stance-btn${savedIdx === i ? ' is-selected' : ''}" data-w2-stance="${i}" aria-pressed="${savedIdx === i ? 'true' : 'false'}">
              <span class="hh-w2-stance-title">${escHtml(opt.label || '')}</span>
              ${opt.summary ? `<span class="hh-w2-stance-sub">${escHtml(opt.summary)}</span>` : ''}
            </button>
          `,
          )
          .join('')}
      </div>
      <div class="hh-w2-stance-reveal" data-w2-stance-reveal="1"${selectedOpt ? '' : ' hidden'}>
        <strong><i class="fa-solid fa-comments" aria-hidden="true"></i> Ready for Class Discussion:</strong>
        <span data-w2-stance-text="1">${selectedOpt ? escHtml(selectedOpt.insight || '') : ''}</span>
      </div>
    </section>
  `;
}

/* =========================================================================
   MONOCHROME 1-PAGE A4 PRINT RENDERERS (WAVE 2 FORMATS)
   ========================================================================= */

export function renderWave2BodyPrintHTML(data, { escHtml }) {
  const fmt = String(data?.format || '').trim();

  if (fmt === 'red_pen_censor') {
    const claims = Array.isArray(data.censorClaims) ? data.censorClaims.slice(0, 4) : [];
    const exp = data.exportContext;
    return `
      <section class="p-sec">
        <h2 class="sec-title">${escHtml(data.paperMeta?.printHeading || '1933 Press Claims Tested Against Gareth Jones’s Diary')}</h2>
        <table class="p-table">
          <thead><tr><th>${escHtml(data.paperMeta?.printClaimCol || `Published Claim (${data.paperMeta?.publication || 'NYT'})`)}</th><th>${escHtml(data.paperMeta?.printEvidenceCol || 'Gareth Jones’s 1933 Notebook & Soviet Records')}</th></tr></thead>
          <tbody>
            ${claims
              .map(
                (c) => `
                <tr>
                  <td><span class="p-strike">&ldquo;${escHtml(c.publishedClaim || '')}&rdquo;</span></td>
                  <td>${escHtml(c.jonesEvidence || '')}${c.archiveProof ? ` <strong>${escHtml(data.paperMeta?.printProofLabel || 'Proof')}:</strong> ${escHtml(c.archiveProof)}` : ''}</td>
                </tr>
              `,
              )
              .join('')}
          </tbody>
        </table>
      </section>
      ${
        exp
          ? `<section class="p-sec">
              <h2 class="sec-title">${escHtml(exp.heading || 'Why Moscow Hid the Famine')}</h2>
              <article class="p-box">${(exp.paragraphs || []).map((p) => `<p>${escHtml(p)}</p>`).join('')}</article>
            </section>`
          : ''
      }
    `;
  }

  if (fmt === 'source_microscope') {
    const doc = data.microscopeDoc;
    const hotspots = Array.isArray(doc?.hotspots) ? doc.hotspots.slice(0, 4) : [];
    const myths = Array.isArray(data.mythFlipCards) ? data.mythFlipCards.slice(0, 3) : [];
    return `
      <section class="p-sec">
        <h2 class="sec-title">${escHtml(doc?.printHeading || 'The 1511 Petition Under the Microscope')} — ${escHtml(doc?.archiveRef || '')}</h2>
        ${doc?.introText ? `<article class="p-box" style="margin-bottom:1.8mm;"><p class="p-quote" style="margin-bottom:0 !important;">${escHtml(doc.introText)}</p></article>` : ''}
        <div class="grid-2">
          ${hotspots
            .map(
              (h, i) => `
              <article class="p-box">
                <div class="p-box-head">
                  <span class="p-tag">Clue ${i + 1}</span>
                  <h3>&ldquo;${escHtml(h.phrase || '')}&rdquo;</h3>
                </div>
                <p>${escHtml(h.whatItProves || '')}</p>
              </article>
            `,
            )
            .join('')}
        </div>
      </section>
      <section class="p-sec">
        <h2 class="sec-title">${escHtml(data.mythsHeading || 'Three Common Myths Tested Against Tudor Records')}</h2>
        <div class="grid-3">
          ${myths
            .map(
              (m) => `
              <article class="p-box">
                <div class="p-box-head"><span class="p-tag">Myth Tested</span><h3>&ldquo;${escHtml(m.myth || '')}&rdquo;</h3></div>
                <p><strong>${escHtml(data.mythBackBadge || 'Record')}:</strong> ${escHtml(m.reality || '')}</p>
              </article>
            `,
            )
            .join('')}
        </div>
      </section>
    `;
  }

  if (fmt === 'curator_tray') {
    const items = Array.isArray(data.curatorItems) ? data.curatorItems.slice(0, 6) : [];
    return `
      <section class="p-sec">
        <h2 class="sec-title">${escHtml(data.printTrayHeading || 'Six Items From the Milk Can — Tick 3 for a Museum Display')}</h2>
        <div class="grid-3">
          ${items
            .map(
              (it) => `
              <article class="p-box p-flex-col">
                <div class="p-box-head">
                  <span class="p-tag">&#9744; ${escHtml(it.category || 'Artefact')}</span>
                  <h3>${escHtml(it.title || '')}</h3>
                </div>
                <p>${escHtml(it.description || '')}</p>
                <p class="p-foot-note"><strong>Curator note:</strong> ${escHtml(it.curatorNote || '')}</p>
              </article>
            `,
            )
            .join('')}
        </div>
      </section>
      ${
        data.graberTestament
          ? `<section class="p-sec">
              <article class="p-box">
                <p class="p-quote">&ldquo;${escHtml(data.graberTestament.quote || '')}&rdquo;</p>
                <p class="p-caption">${escHtml(data.graberTestament.attribution || '')}</p>
              </article>
            </section>`
          : ''
      }
    `;
  }

  if (fmt === 'alibi_crossexam') {
    const qs = Array.isArray(data.crossExamQuestions) ? data.crossExamQuestions.slice(0, 4) : [];
    const printJuryLabels = Array.isArray(data.juryScale?.printLabels)
      ? data.juryScale.printLabels
      : Array.isArray(data.juryScale?.labels)
        ? data.juryScale.labels
        : [
            '1 Rightful Restorer',
            '2 Mostly Honest',
            '3 Unproven',
            '4 Suspicious Coup',
            '5 Cliff Propaganda',
          ];
    return `
      <section class="p-sec">
        <h2 class="sec-title">${escHtml(data.printCrossExamHeading || 'Prosecution Cross-Examination of Darius I’s Bisitun Alibi')}</h2>
        <table class="p-table">
          <thead><tr><th style="width:24%;">Prosecution Question</th><th style="width:38%;">${escHtml(data.alibiColLabel || 'Darius’s Cliff Alibi')}</th><th style="width:38%;">${escHtml(data.contradictionColLabel || 'Archival Contradiction')}</th></tr></thead>
          <tbody>
            ${qs
              .map(
                (q, i) => `
                <tr>
                  <td><strong>Q${i + 1}:</strong> ${escHtml(q.question || '')}</td>
                  <td>${escHtml(q.dariusClaim || '')}</td>
                  <td>${escHtml(q.contradiction || '')}</td>
                </tr>
              `,
              )
              .join('')}
          </tbody>
        </table>
      </section>
      ${
        data.juryScale
          ? `<section class="p-sec">
              <h2 class="sec-title">${escHtml(data.juryScale.printHeading || 'Circle Your Jury Rating of 522 BC')}</h2>
              <div class="p-jury-scale">
                ${printJuryLabels.map((lbl) => `<span>&#9744; ${escHtml(lbl)}</span>`).join('')}
              </div>
            </section>`
          : ''
      }
    `;
  }

  if (fmt === 'counterfactual_lab') {
    const switches = Array.isArray(data.strategySwitches) ? data.strategySwitches.slice(0, 4) : [];
    return `
      <section class="p-sec">
        <h2 class="sec-title">${escHtml(data.printSwitchHeading || 'Montgomery 1955–56 — Testing Four Boycott Pillars')}</h2>
        <div class="grid-2">
          ${switches
            .map(
              (sw, i) => `
              <article class="p-box">
                <div class="p-box-head">
                  <span class="p-tag">${escHtml(sw.dateTag || `Pillar ${i + 1}`)}</span>
                  <h3>${escHtml(sw.pillarTitle || '')}</h3>
                </div>
                <p><strong>What happened:</strong> ${escHtml(sw.whatHappened || '')}</p>
                <p class="p-foot-note"><strong>If removed:</strong> ${escHtml(sw.ifRemoved || '')}</p>
              </article>
            `,
            )
            .join('')}
        </div>
      </section>
    `;
  }

  if (fmt === 'innovation_flip') {
    const cards = Array.isArray(data.flipCards) ? data.flipCards.slice(0, 3) : [];
    return `
      <section class="p-sec">
        <h2 class="sec-title">${escHtml(data.printFlipHeading || '1917 Battlefield Problems & Medical-Art Solutions')}</h2>
        <table class="p-table">
          <thead><tr><th style="width:45%;">${escHtml(data.printProblemCol || '1917 Battlefield Problem')}</th><th style="width:55%;">${escHtml(data.printSolutionCol || 'Medical-Art Breakthrough')}</th></tr></thead>
          <tbody>
            ${cards
              .map(
                (c, i) => `
                <tr>
                  <td><strong>${escHtml(c.badge || `Case ${i + 1}`)} — ${escHtml(c.problemTitle || '')}:</strong> ${escHtml(c.problemDetail || '')}</td>
                  <td><strong>${escHtml(c.solutionTitle || '')} (${escHtml(c.innovator || '')}):</strong> ${escHtml(c.solutionDetail || '')}</td>
                </tr>
              `,
              )
              .join('')}
          </tbody>
        </table>
      </section>
    `;
  }

  if (fmt === 'outlier_detective') {
    const mysteries = Array.isArray(data.outlierMysteries) ? data.outlierMysteries.slice(0, 2) : [];
    return `
      <section class="p-sec">
        <h2 class="sec-title">${escHtml(data.printOutlierHeading || 'Two Anomalies That Tested John Snow’s Map (1854)')}</h2>
        <div class="grid-2">
          ${mysteries
            .map(
              (m, i) => `
              <article class="p-box">
                <div class="p-box-head">
                  <span class="p-tag">${escHtml(m.caseBadge || `Case ${i + 1}`)}</span>
                  <h3>${escHtml(m.title || '')}</h3>
                </div>
                <p><strong>Mystery:</strong> ${escHtml(m.puzzle || '')}</p>
                ${(m.clues || []).map((cl) => `<p><strong>${escHtml(cl.label || '')}:</strong> ${escHtml(cl.reveal || '')}</p>`).join('')}
              </article>
            `,
            )
            .join('')}
        </div>
      </section>
      ${
        data.caseSolvedNote
          ? `<section class="p-sec"><article class="p-box"><p><strong>Case Solved:</strong> ${escHtml(data.caseSolvedNote)}</p></article></section>`
          : ''
      }
    `;
  }

  if (fmt === 'ks2_postcard_magnifier') {
    const spots = Array.isArray(data.magnifierSpots) ? data.magnifierSpots.slice(0, 4) : [];
    return `
      ${
        data.tabletExcerpt
          ? `<section class="p-sec">
              <h2 class="sec-title">${escHtml(data.tabletExcerpt.heading || 'Claudia Severa’s Letter')}</h2>
              <article class="p-box p-ks2-box">
                <p class="p-quote">&ldquo;${escHtml(data.tabletExcerpt.quote || '')}&rdquo;</p>
                ${data.tabletExcerpt.caption ? `<p class="p-caption">${escHtml(data.tabletExcerpt.caption)}</p>` : ''}
              </article>
            </section>`
          : ''
      }
      <section class="p-sec">
        <h2 class="sec-title">${escHtml(data.printSpotsHeading || 'Four History Detective Clues From Hadrian’s Wall')}</h2>
        <div class="grid-2">
          ${spots
            .map(
              (sp, i) => `
              <article class="p-box p-ks2-box">
                <div class="p-box-head">
                  <span class="p-tag">Clue ${i + 1}</span>
                  <h3>${escHtml(sp.title || '')}</h3>
                </div>
                <p>${escHtml(sp.teaser || '')}</p>
                <p class="p-foot-note"><strong>Discovery:</strong> ${escHtml(sp.discovery || '')}</p>
              </article>
            `,
            )
            .join('')}
        </div>
      </section>
    `;
  }

  return '';
}

export function renderStancePromptPrintHTML(stancePrompt, isKs2, { escHtml }, layoutOpts = false) {
  if (!stancePrompt || !stancePrompt.question) return '';
  const options = Array.isArray(stancePrompt.options) ? stancePrompt.options : [];
  const isSpacious = typeof layoutOpts === 'object' ? Boolean(layoutOpts?.isSpacious) : Boolean(layoutOpts);
  const isDense = typeof layoutOpts === 'object' ? Boolean(layoutOpts?.isDense) : false;
  const weakClaim = stancePrompt.weakClaimToUpgrade || '';
  const lineCount = isDense ? 1 : isSpacious ? 3 : 2;
  return `
    <section class="verdict-box${isDense ? ' is-dense-stance' : ''}">
      <h2 class="sec-title" style="border-bottom: none; margin-bottom: 0.8mm;">${escHtml(stancePrompt.heading || (isKs2 ? 'Tick Your Detective Choice' : 'Tick Your Plenary Stance'))}</h2>
      ${weakClaim ? `<div class="weak-claim"><strong>Claim to upgrade:</strong> &ldquo;${escHtml(weakClaim)}&rdquo;</div>` : ''}
      <p class="verdict-q">${escHtml(stancePrompt.question)}</p>
      <div class="p-stance-list">
        ${options
          .map(
            (opt) => `
            <div class="p-stance-item">
              <span class="p-checkbox">&#9744;</span>
              <div><strong>${escHtml(opt.label || '')}:</strong> ${escHtml(opt.summary || '')}</div>
            </div>
          `,
          )
          .join('')}
      </div>
      <div class="p-stance-notes-label">${isKs2 ? 'Optional note for class chat:' : 'Optional 1–3 line discussion note:'}</div>
      <div class="ruled-lines" aria-hidden="true">${'<div class="ruled-line"></div>'.repeat(lineCount)}</div>
    </section>
  `;
}

/* =========================================================================
   INTERACTIVE HANDLER BINDING INSIDE <dialog>
   ========================================================================= */

export function bindWave2InteractiveHandlers(dialog, data) {
  if (!dialog || !data) return;
  const slug = data.slug || '';

  // 1. Red Pen Censor
  const redBtns = dialog.querySelectorAll('[data-w2-redpen]');
  if (redBtns.length > 0) {
    const counter = dialog.querySelector('[data-w2-redpen-counter]');
    const checked = new Set();
    redBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = btn.getAttribute('data-w2-redpen');
        const wrap = btn.closest('[data-w2-claim-wrap]');
        const reb = wrap?.querySelector('.hh-w2-rebuttal');
        const willOpen = reb ? reb.hasAttribute('hidden') : false;
        if (reb) {
          if (willOpen) reb.removeAttribute('hidden');
          else reb.setAttribute('hidden', '');
        }
        btn.classList.toggle('is-struck', willOpen);
        btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
        if (willOpen) checked.add(idx);
        else checked.delete(idx);
        if (counter) counter.textContent = `Claims Checked: ${checked.size} / ${redBtns.length}`;
      });
    });
  }

  // 2. Source Microscope
  const hotBtns = dialog.querySelectorAll('[data-w2-hotspot]');
  if (hotBtns.length > 0 && Array.isArray(data.microscopeDoc?.hotspots)) {
    const readout = dialog.querySelector('[data-w2-lens-readout]');
    hotBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-w2-hotspot'));
        const item = data.microscopeDoc.hotspots[idx];
        hotBtns.forEach((b) => {
          b.classList.remove('is-active');
          b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('is-active');
        btn.setAttribute('aria-selected', 'true');
        if (readout && item) {
          const eyebrow = readout.querySelector('.hh-w2-lens-eyebrow');
          const p = readout.querySelector('p');
          if (eyebrow) eyebrow.innerHTML = `<i class="fa-solid fa-microscope" aria-hidden="true"></i> Historian’s Lens: &ldquo;${String(item.phrase || '').replace(/</g, '&lt;')}&rdquo;`;
          if (p) p.textContent = item.whatItProves || '';
        }
      });
    });
  }

  // 3. Shared Flip Cards (Source Microscope myths + Innovation Flip)
  dialog.querySelectorAll('[data-w2-flip]').forEach((card) => {
    card.addEventListener('click', () => {
      const front = card.querySelector('.is-front');
      const back = card.querySelector('.is-back');
      const willFlip = !card.classList.contains('is-flipped');
      card.classList.toggle('is-flipped', willFlip);
      card.setAttribute('aria-pressed', willFlip ? 'true' : 'false');
      if (front) {
        if (willFlip) front.setAttribute('hidden', '');
        else front.removeAttribute('hidden');
      }
      if (back) {
        if (willFlip) back.removeAttribute('hidden');
        else back.setAttribute('hidden', '');
      }
    });
  });

  // 4. Curator Tray (select up to maxSelect items)
  const artBtns = dialog.querySelectorAll('[data-w2-artifact]');
  if (artBtns.length > 0) {
    const maxPick = Number(data.maxSelect) || 3;
    const counter = dialog.querySelector('[data-w2-curator-counter]');
    const revealBox = dialog.querySelector('[data-w2-curator-reveal]');
    const picked = [];
    artBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = btn.getAttribute('data-w2-artifact');
        const pos = picked.indexOf(idx);
        if (pos !== -1) {
          picked.splice(pos, 1);
          btn.classList.remove('is-picked');
          btn.setAttribute('aria-pressed', 'false');
          const mark = btn.querySelector('.hh-w2-pick-mark');
          const note = btn.querySelector('.hh-w2-artifact-note');
          if (mark) mark.textContent = 'Select';
          if (note) note.setAttribute('hidden', '');
        } else {
          if (picked.length >= maxPick) {
            const oldestIdx = picked.shift();
            const oldBtn = dialog.querySelector(`[data-w2-artifact="${oldestIdx}"]`);
            if (oldBtn) {
              oldBtn.classList.remove('is-picked');
              oldBtn.setAttribute('aria-pressed', 'false');
              const oldMark = oldBtn.querySelector('.hh-w2-pick-mark');
              const oldNote = oldBtn.querySelector('.hh-w2-artifact-note');
              if (oldMark) oldMark.textContent = 'Select';
              if (oldNote) oldNote.setAttribute('hidden', '');
            }
          }
          picked.push(idx);
          btn.classList.add('is-picked');
          btn.setAttribute('aria-pressed', 'true');
          const mark = btn.querySelector('.hh-w2-pick-mark');
          const note = btn.querySelector('.hh-w2-artifact-note');
          if (mark) mark.textContent = 'Selected';
          if (note) note.removeAttribute('hidden');
        }
        if (counter) counter.textContent = `Case Selection: ${picked.length} / ${maxPick}`;
        if (revealBox) {
          if (picked.length >= maxPick) revealBox.removeAttribute('hidden');
          else revealBox.setAttribute('hidden', '');
        }
      });
    });
  }

  // 5. Alibi Cross-Exam + Jury Slider
  dialog.querySelectorAll('[data-w2-question]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const wrap = btn.closest('[data-w2-qa-wrap]');
      const split = wrap?.querySelector('.hh-w2-alibi-split');
      if (!split) return;
      const willOpen = split.hasAttribute('hidden');
      if (willOpen) split.removeAttribute('hidden');
      else split.setAttribute('hidden', '');
      btn.classList.toggle('is-open', willOpen);
      btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    });
  });

  const jurySlider = dialog.querySelector('[data-w2-jury]');
  if (jurySlider) {
    const readout = dialog.querySelector('[data-w2-jury-readout]');
    const labels = Array.isArray(data.juryScale?.labels)
      ? data.juryScale.labels
      : [
          '1 — Rightful Restorer (Darius told the truth)',
          '2 — Mostly Honest (Exaggerated details only)',
          '3 — Unproven Mystery (Too many gaps to tell)',
          '4 — Suspicious Coup (Likely killed real Bardiya)',
          '5 — Cold-Blooded Usurper (Pure cliff propaganda)',
        ];
    jurySlider.addEventListener('input', () => {
      const val = Math.max(1, Math.min(5, Number(jurySlider.value) || 3));
      if (readout) readout.textContent = labels[val - 1] || '';
    });
  }

  // 6. Counterfactual Switchboard
  const switchBtns = dialog.querySelectorAll('[data-w2-switch]');
  if (switchBtns.length > 0) {
    const resCounter = dialog.querySelector('[data-w2-resilience]');
    const updateCount = () => {
      const onCount = dialog.querySelectorAll('[data-w2-switch][aria-checked="true"]').length;
      if (resCounter) resCounter.textContent = `Active Pillars: ${onCount} / ${switchBtns.length}`;
    };
    switchBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const card = btn.closest('[data-w2-switch-card]');
        const isOn = btn.getAttribute('aria-checked') === 'true';
        const nextOn = !isOn;
        btn.setAttribute('aria-checked', nextOn ? 'true' : 'false');
        btn.classList.toggle('is-on', nextOn);
        btn.innerHTML = `<span>${nextOn ? 'ON' : 'OFF'}</span>`;
        if (card) {
          card.classList.toggle('is-on', nextOn);
          card.classList.toggle('is-off', !nextOn);
          const onBody = card.querySelector('.hh-w2-switch-on-body');
          const offBody = card.querySelector('.hh-w2-switch-off-body');
          if (onBody) {
            if (nextOn) onBody.removeAttribute('hidden');
            else onBody.setAttribute('hidden', '');
          }
          if (offBody) {
            if (nextOn) offBody.setAttribute('hidden', '');
            else offBody.removeAttribute('hidden');
          }
        }
        updateCount();
      });
    });
  }

  // 7. Outlier Detective Clue Tokens
  const clueBtns = dialog.querySelectorAll('[data-w2-clue]');
  if (clueBtns.length > 0) {
    const counter = dialog.querySelector('[data-w2-clue-counter]');
    const solvedBox = dialog.querySelector('[data-w2-solved-box]');
    const found = new Set();
    clueBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = btn.getAttribute('data-w2-clue');
        const rev = btn.querySelector('.hh-w2-token-reveal');
        const badge = btn.querySelector('.hh-w2-token-badge');
        const willOpen = rev ? rev.hasAttribute('hidden') : false;
        if (rev) {
          if (willOpen) rev.removeAttribute('hidden');
          else rev.setAttribute('hidden', '');
        }
        btn.classList.toggle('is-found', willOpen);
        btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
        if (badge) badge.textContent = willOpen ? 'Found' : 'Inspect';
        if (willOpen) found.add(idx);
        else found.delete(idx);
        if (counter) counter.textContent = `Clues Uncovered: ${found.size} / ${clueBtns.length}`;
        if (solvedBox && found.size === clueBtns.length) {
          solvedBox.removeAttribute('hidden');
        }
      });
    });
  }

  // 8. KS2 Postcard Magnifier Stamps
  const stampBtns = dialog.querySelectorAll('[data-w2-stamp]');
  if (stampBtns.length > 0) {
    const counter = dialog.querySelector('[data-w2-stamp-counter]');
    const stamped = new Set();
    stampBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = btn.getAttribute('data-w2-stamp');
        const secret = btn.querySelector('.hh-w2-stamp-secret');
        const pill = btn.querySelector('.hh-w2-stamp-pill');
        const willStamp = !btn.classList.contains('is-stamped');
        btn.classList.toggle('is-stamped', willStamp);
        btn.setAttribute('aria-pressed', willStamp ? 'true' : 'false');
        if (secret) {
          if (willStamp) secret.removeAttribute('hidden');
          else secret.setAttribute('hidden', '');
        }
        if (pill) pill.textContent = willStamp ? 'Found!' : 'Tap to open';
        if (willStamp) stamped.add(idx);
        else stamped.delete(idx);
        if (counter) counter.textContent = `Stamps: ${stamped.size} / ${stampBtns.length}`;
      });
    });
  }

  // 9. Zero-Essay 1-Click Plenary Stance
  const stanceBtns = dialog.querySelectorAll('[data-w2-stance]');
  if (stanceBtns.length > 0 && Array.isArray(data.stancePrompt?.options)) {
    const reveal = dialog.querySelector('[data-w2-stance-reveal]');
    const textEl = dialog.querySelector('[data-w2-stance-text]');
    stanceBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-w2-stance'));
        const opt = data.stancePrompt.options[idx];
        stanceBtns.forEach((b) => {
          b.classList.remove('is-selected');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('is-selected');
        btn.setAttribute('aria-pressed', 'true');
        writeLocalStanceChoice(slug, idx);
        if (reveal && textEl && opt) {
          textEl.textContent = opt.insight || '';
          reveal.removeAttribute('hidden');
        }
      });
    });
  }
}
