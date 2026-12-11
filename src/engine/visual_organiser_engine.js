/**
 * src/engine/visual_organiser_engine.js
 *
 * Central 7-Organiser Collapsed Full-Width Dual-Coding Engine.
 * Supports 7 explicit semantic layouts + automatic backward-compatible routing
 * for all legacy `concept_widget` types across KS2, KS3, and GCSE:
 *   1. clash      (Head-to-Head Split Table)
 *   2. domino     (Horizontal Domino Causation Chain)
 *   3. matrix     (Side-by-Side Comparison Matrix)
 *   4. pyramid    (Tapered Hierarchy Pyramid + Margin Exchange Flows)
 *   5. continuity (Change & Continuity Track / Anchor)
 *   6. ripple     (Immediate -> Medium -> Long-Term Consequence Ripple)
 *   7. scale      (Proportional Quantitative Scale Bars)
 */

const VALID_LAYOUTS = new Set([
  'clash',
  'domino',
  'matrix',
  'pyramid',
  'continuity',
  'ripple',
  'scale',
]);

function escHtml(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escAttr(str) {
  return escHtml(str);
}

function cleanShort(str, maxLen = 48) {
  const s = String(str || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  if (!s) return '';
  if (s.length <= maxLen) return s;
  return s.slice(0, maxLen - 1).trimEnd() + '…';
}

function parsePercentWidth(rawVal, fallback = 50) {
  if (typeof rawVal === 'number' && Number.isFinite(rawVal)) {
    return Math.max(4, Math.min(100, Math.round(rawVal)));
  }
  const s = String(rawVal || '');
  const m = s.match(/(\d+(?:\.\d+)?)\s*%/);
  if (m) return Math.max(4, Math.min(100, Math.round(Number(m[1]))));
  return fallback;
}

/**
 * Resolves the canonical visual organiser layout from explicit `cwBlock.layout`
 * or legacy `cwBlock.type` + title/eyebrow semantics.
 */
export function resolveOrganiserLayout(cwBlock) {
  if (!cwBlock || typeof cwBlock !== 'object') return 'domino';
  const explicit = String(cwBlock.layout || '').trim().toLowerCase();
  if (VALID_LAYOUTS.has(explicit)) return explicit;

  const wType = String(cwBlock.type || '').trim().toLowerCase();
  const textCue = `${cwBlock.title || ''} ${cwBlock.eyebrow || ''}`;

  if (wType === 'svg_diagram' && cwBlock.svg) return 'svg_diagram';
  if (wType === 'archival_ledger') return 'scale';
  if (wType === 'power_seesaw') return 'scale';

  if (wType === 'spectrum_slider') {
    if (/\b(clash|vs\.?|versus|showdown|conflict|debate|rivalry|standoff|split)\b/i.test(textCue)) {
      return 'clash';
    }
    return 'continuity';
  }

  if (wType === 'profile_deck') {
    if (/\b(pyramid|hierarchy|constitution|feudal|tiers?|structure|ladder)\b/i.test(textCue)) {
      return 'pyramid';
    }
    if (/\b(steps?|escalation|crisis|sparked|path|chain|from\s+.+\s+to)\b/i.test(textCue)) {
      return 'domino';
    }
    return 'matrix';
  }

  if (wType === 'causal_stepper') {
    if (/\b(impact|consequence|legacy|aftermath|mattered|significance|result)\b/i.test(textCue)) {
      return 'ripple';
    }
    return 'domino';
  }

  // stepper_cards or unknown
  if (/\b(clash|vs\.?|versus|showdown|oppos|debate|rivalry)\b/i.test(textCue)) return 'clash';
  if (/\b(pyramid|hierarchy|feudal|tiers?|ladder)\b/i.test(textCue)) return 'pyramid';
  if (/\b(continuity|change|shift|before|after|1348|1665)\b/i.test(textCue)) return 'continuity';
  if (/\b(impact|consequence|legacy|aftermath|mattered|significance)\b/i.test(textCue)) return 'ripple';
  if (/\b(scale|percent|%|unemployment|deaths|cost|share|numbers)\b/i.test(textCue)) return 'scale';
  if (/\b(compar|rivals?|players?|actors?|healers?|causes?|pillars?)\b/i.test(textCue)) return 'matrix';
  return 'domino';
}

function getLayoutMeta(layout, { isKs2 = false, count = 0 } = {}) {
  const labels = isKs2
    ? {
        clash: 'Compare Both Sides',
        domino: 'How It Happened',
        matrix: 'Key Parts',
        pyramid: 'Power Ladder',
        continuity: 'What Changed',
        ripple: 'What Happened Next',
        scale: 'By the Numbers',
        svg_diagram: 'Story Map',
      }
    : {
        clash: count ? `CLASH · ${count} POINTS` : 'CLASH · 2 SIDES',
        domino: count ? `DOMINO CHAIN · ${count} STEPS` : 'DOMINO CHAIN',
        matrix: count ? `COMPARE · ${count} FACTORS` : 'COMPARISON MATRIX',
        pyramid: count ? `PYRAMID · ${count} TIERS` : 'POWER PYRAMID',
        continuity: 'CHANGE & CONTINUITY',
        ripple: 'CONSEQUENCE RIPPLE',
        scale: 'SCALE & DATA',
        svg_diagram: 'VISUAL DIAGRAM',
      };
  return labels[layout] || labels.domino;
}

/**
 * Normalises any explicit or legacy `concept_widget` object into a predictable
 * structure for rendering and interactive stepping.
 */
export function normalizeOrganiserData(cwBlock, { isKs2 = false } = {}) {
  const layout = resolveOrganiserLayout(cwBlock);
  const raw = cwBlock && typeof cwBlock === 'object' ? cwBlock : {};
  const maxNodes = isKs2 ? 3 : 6;

  const base = {
    layout,
    placement: raw.placement === 'post_stage_5' ? 'post_stage_5' : 'stage',
    eyebrow: raw.eyebrow || '',
    title: raw.title || 'Historical Breakdown',
    caption: raw.caption || '',
    archive_source: raw.archive_source || '',
    discussion_prompt: raw.discussion_prompt || raw.hinge_prompt || raw.so_what || '',
    preview_items: Array.isArray(raw.preview_items) ? raw.preview_items.filter(Boolean) : [],
    svg: raw.svg || '',
    // Layout-specific collections
    sides: null,
    rows: [],
    outcome: raw.outcome || '',
    nodes: [],
    cards: [],
    tiers: [],
    left_flow: raw.left_flow || '',
    right_flow: raw.right_flow || '',
    shift_nodes: [],
    continuity_anchor: raw.continuity_anchor || '',
    bands: [],
    bars: [],
    stepCount: 0,
  };

  // Extract generic step list from legacy formats if explicit fields aren't set
  const legacyItems = Array.isArray(raw.items) ? raw.items : [];
  const legacyStops = Array.isArray(raw.stops) ? raw.stops : [];
  const legacySteps = Array.isArray(raw.steps) ? raw.steps : [];
  const legacyEras = Array.isArray(raw.eras) ? raw.eras : [];
  const legacyRecords = Array.isArray(raw.records) ? raw.records : [];

  const unifiedSteps = (() => {
    if (legacySteps.length) {
      return legacySteps.map((st, idx) => ({
        label: st.pill_title || st.tab_label || st.title || st.heading || `Step ${idx + 1}`,
        kicker: [st.date, st.badge, st.kicker].filter(Boolean).join(' · '),
        heading: st.heading || st.title || st.pill_title || `Step ${idx + 1}`,
        body: st.body || st.prose || st.summary || st.detail || '',
        facts: Array.isArray(st.facts) ? st.facts : [],
        so_what: st.so_what || '',
        hinge: st.hinge || '',
      }));
    }
    if (legacyItems.length) {
      return legacyItems.map((it, idx) => ({
        label: it.tab_label || it.title || `Item ${idx + 1}`,
        kicker: [it.badge, it.dates].filter(Boolean).join(' · '),
        heading: it.title || it.tab_label || `Item ${idx + 1}`,
        body: it.summary || it.prose || it.takeaway || '',
        facts: Array.isArray(it.metrics)
          ? it.metrics.filter((m) => m && (m.label || m.value)).map((m) => ({ label: m.label || '', value: m.value || '' }))
          : [],
        so_what: it.takeaway || '',
        hinge: it.hinge || '',
      }));
    }
    if (legacyStops.length) {
      return legacyStops.map((st, idx) => ({
        label: st.short_label || st.label || `Stage ${idx + 1}`,
        kicker: st.short_label || `Stage ${idx + 1}`,
        heading: st.label || st.short_label || `Stage ${idx + 1}`,
        body: st.summary || '',
        facts: Array.isArray(st.traits)
          ? st.traits.filter((tr) => tr && (tr.category || tr.value)).map((tr) => ({ label: tr.category || '', value: tr.value || '' }))
          : [],
        so_what: st.takeaway || st.so_what || '',
        hinge: '',
      }));
    }
    if (legacyRecords.length) {
      return legacyRecords.map((rec, idx) => ({
        label: rec.tab_label || rec.title || `Record ${idx + 1}`,
        kicker: [rec.ref, rec.category].filter(Boolean).join(' · '),
        heading: rec.title || `Record ${idx + 1}`,
        body: rec.quote ? `“${rec.quote}”` : '',
        facts: Array.isArray(rec.fields)
          ? rec.fields.filter((f) => f && (f.label || f.value)).map((f) => ({ label: f.label || '', value: f.value || '' }))
          : [],
        so_what: rec.significance || '',
        hinge: '',
      }));
    }
    if (legacyEras.length) {
      return legacyEras.map((er, idx) => ({
        label: er.year || er.headline || `Era ${idx + 1}`,
        kicker: er.year || `Era ${idx + 1}`,
        heading: er.headline || er.title || er.year || `Era ${idx + 1}`,
        body: er.summary || '',
        facts: Array.isArray(er.pillars)
          ? er.pillars.map((p) => ({
              label: p.actor || '',
              value: `${Number(p.share) || 0}%${p.status ? ` — ${p.status}` : ''}`,
              share: Number(p.share) || 0,
              color: p.color || '',
            }))
          : [],
        so_what: '',
        hinge: '',
      }));
    }
    return [];
  })().slice(0, maxNodes);

  // 1. CLASH
  if (layout === 'clash') {
    if (raw.sides && Array.isArray(raw.rows) && raw.rows.length > 0) {
      base.sides = {
        a: raw.sides.a || 'Side A',
        b: raw.sides.b || 'Side B',
      };
      base.rows = raw.rows.slice(0, maxNodes).map((r) => ({
        criterion: r.criterion || r.label || 'Point of Clash',
        a: r.a || '',
        b: r.b || '',
      }));
    } else if (unifiedSteps.length >= 2) {
      const first = unifiedSteps[0];
      const last = unifiedSteps[unifiedSteps.length - 1];
      base.sides = {
        a: first.heading || first.label || 'Position A',
        b: last.heading || last.label || 'Position B',
      };
      const maxFacts = Math.max(first.facts.length, last.facts.length);
      if (maxFacts > 0) {
        for (let i = 0; i < Math.min(maxFacts, maxNodes); i++) {
          const fa = first.facts[i];
          const fb = last.facts[i];
          base.rows.push({
            criterion: (fa && fa.label) || (fb && fb.label) || `Point ${i + 1}`,
            a: (fa && fa.value) || (i === 0 ? first.body : ''),
            b: (fb && fb.value) || (i === 0 ? last.body : ''),
          });
        }
      } else {
        base.rows.push({
          criterion: 'Core Position',
          a: first.body || first.so_what || first.label,
          b: last.body || last.so_what || last.label,
        });
      }
      if (!base.outcome && unifiedSteps.length >= 3) {
        base.outcome = unifiedSteps[1].body || unifiedSteps[1].heading || '';
      }
    }
    if (!base.preview_items.length && base.sides) {
      base.preview_items = [cleanShort(base.sides.a, 42), cleanShort(base.sides.b, 42)];
    }
    base.stepCount = Math.max(1, base.rows.length);
    return base;
  }

  // 2. DOMINO CHAIN
  if (layout === 'domino') {
    if (Array.isArray(raw.nodes) && raw.nodes.length > 0) {
      base.nodes = raw.nodes.slice(0, maxNodes).map((n, idx) => ({
        date: n.date || n.kicker || `Step ${idx + 1}`,
        title: n.title || n.heading || `Step ${idx + 1}`,
        detail: n.detail || n.body || n.summary || '',
        hinge: n.hinge || '',
      }));
    } else {
      base.nodes = unifiedSteps.map((st, idx) => ({
        date: st.kicker || `Step ${idx + 1}`,
        title: st.heading || st.label,
        detail: st.body || (st.facts[0] ? `${st.facts[0].label}: ${st.facts[0].value}` : '') || st.so_what || '',
        hinge: st.hinge || '',
      }));
    }
    if (!base.preview_items.length) {
      base.preview_items = base.nodes.map((n) => cleanShort(n.title, 30));
    }
    base.stepCount = Math.max(1, base.nodes.length);
    return base;
  }

  // 3. COMPARISON MATRIX
  if (layout === 'matrix') {
    if (Array.isArray(raw.cards) && raw.cards.length > 0) {
      base.cards = raw.cards.slice(0, maxNodes).map((c, idx) => ({
        badge: c.badge || c.dates || `Factor ${idx + 1}`,
        title: c.title || c.heading || `Item ${idx + 1}`,
        accent: c.color || '',
        rows: Array.isArray(c.rows) ? c.rows.slice(0, 4) : [],
        summary: c.summary || c.takeaway || '',
      }));
    } else {
      base.cards = unifiedSteps.map((st, idx) => ({
        badge: st.kicker || `Option ${idx + 1}`,
        title: st.heading || st.label,
        accent: '',
        rows: st.facts.slice(0, 4).map((f) => ({ label: f.label, value: f.value })),
        summary: st.facts.length ? st.so_what || '' : st.body || st.so_what || '',
      }));
    }
    if (!base.preview_items.length) {
      base.preview_items = base.cards.map((c) => cleanShort(c.title, 30));
    }
    base.stepCount = Math.max(1, base.cards.length);
    return base;
  }

  // 4. PYRAMID
  if (layout === 'pyramid') {
    if (Array.isArray(raw.tiers) && raw.tiers.length > 0) {
      base.tiers = raw.tiers.slice(0, maxNodes).map((t, idx) => ({
        rank: t.rank || `${idx + 1}`,
        title: t.title || t.heading || `Tier ${idx + 1}`,
        role: t.role || t.detail || t.summary || '',
        badge: t.badge || '',
      }));
    } else {
      base.tiers = unifiedSteps.map((st, idx) => ({
        rank: `${idx + 1}`,
        title: st.heading || st.label,
        role:
          st.body ||
          st.facts
            .slice(0, 2)
            .map((f) => `${f.label}: ${f.value}`)
            .join(' · ') ||
          st.so_what ||
          '',
        badge: st.kicker || '',
      }));
    }
    if (!base.preview_items.length) {
      base.preview_items = base.tiers.map((t) => cleanShort(t.title, 28));
    }
    base.stepCount = Math.max(1, base.tiers.length);
    return base;
  }

  // 5. CHANGE & CONTINUITY
  if (layout === 'continuity') {
    if (Array.isArray(raw.shift_nodes) && raw.shift_nodes.length > 0) {
      base.shift_nodes = raw.shift_nodes.slice(0, maxNodes).map((n, idx) => ({
        date: n.date || n.kicker || `Phase ${idx + 1}`,
        title: n.title || n.heading || `Phase ${idx + 1}`,
        detail: n.detail || n.body || n.summary || '',
        facts: Array.isArray(n.facts) ? n.facts : [],
      }));
    } else {
      base.shift_nodes = unifiedSteps.map((st, idx) => ({
        date: st.kicker || `Phase ${idx + 1}`,
        title: st.heading || st.label,
        detail: st.body || st.so_what || '',
        facts: st.facts.slice(0, 3),
      }));
    }
    if (!base.continuity_anchor && unifiedSteps.length > 0) {
      const last = unifiedSteps[unifiedSteps.length - 1];
      if (last.so_what) base.continuity_anchor = last.so_what;
    }
    if (!base.preview_items.length) {
      base.preview_items = base.shift_nodes.map((n) => cleanShort(n.title, 32));
    }
    base.stepCount = Math.max(1, base.shift_nodes.length);
    return base;
  }

  // 6. CONSEQUENCE RIPPLE
  if (layout === 'ripple') {
    const defaultHorizons = ['Immediate Impact', 'Medium-Term Shift', 'Long-Term Legacy'];
    if (Array.isArray(raw.bands) && raw.bands.length > 0) {
      base.bands = raw.bands.slice(0, maxNodes).map((b, idx) => ({
        horizon: b.horizon || defaultHorizons[idx] || `Wave ${idx + 1}`,
        title: b.title || b.heading || `Impact ${idx + 1}`,
        detail: b.detail || b.body || b.summary || '',
      }));
    } else {
      base.bands = unifiedSteps.map((st, idx) => ({
        horizon: st.kicker || defaultHorizons[idx] || `Stage ${idx + 1}`,
        title: st.heading || st.label,
        detail:
          st.body ||
          st.facts
            .slice(0, 2)
            .map((f) => `${f.label}: ${f.value}`)
            .join(' · ') ||
          st.so_what ||
          '',
      }));
    }
    if (!base.preview_items.length) {
      base.preview_items = base.bands.map((b) => cleanShort(b.title, 30));
    }
    base.stepCount = Math.max(1, base.bands.length);
    return base;
  }

  // 7. SCALE & DATA
  if (layout === 'scale') {
    if (Array.isArray(raw.bars) && raw.bars.length > 0) {
      base.bars = raw.bars.slice(0, maxNodes).map((bar, idx) => ({
        label: bar.label || `Measure ${idx + 1}`,
        value_label: bar.value_label || bar.value || `${parsePercentWidth(bar.percent)}%`,
        percent: parsePercentWidth(bar.percent != null ? bar.percent : bar.value_label || bar.value, 50),
        detail: bar.detail || bar.context || '',
        color: bar.color || '',
      }));
    } else if (legacyEras.length > 0) {
      const targetEra = legacyEras[legacyEras.length - 1];
      const allPillars = Array.isArray(targetEra.pillars) ? targetEra.pillars : [];
      base.bars = allPillars.slice(0, maxNodes).map((p) => ({
        label: `${targetEra.year ? targetEra.year + ' · ' : ''}${p.actor || ''}`,
        value_label: `${Number(p.share) || 0}%`,
        percent: parsePercentWidth(p.share, 30),
        detail: p.status || targetEra.summary || '',
        color: p.color || '',
      }));
      if (!base.discussion_prompt && targetEra.summary) {
        base.caption = base.caption || targetEra.summary;
      }
    } else {
      base.bars = unifiedSteps.map((st, idx) => {
        const factVal = st.facts[0] ? `${st.facts[0].label}: ${st.facts[0].value}` : '';
        return {
          label: st.heading || st.label,
          value_label: st.kicker || `Item ${idx + 1}`,
          percent: parsePercentWidth(`${st.kicker} ${st.heading} ${st.body}`, Math.max(25, 90 - idx * 15)),
          detail: st.body || factVal || st.so_what || '',
          color: '',
        };
      });
    }
    if (!base.preview_items.length) {
      base.preview_items = base.bars.map((b) => cleanShort(b.label, 30));
    }
    base.stepCount = Math.max(1, base.bars.length);
    return base;
  }

  base.stepCount = 1;
  return base;
}

function buildPreviewLine(norm) {
  const items = (norm.preview_items || []).filter(Boolean).slice(0, 4);
  if (!items.length) return '';
  const sep =
    norm.layout === 'clash'
      ? ' ↔ '
      : norm.layout === 'domino' || norm.layout === 'continuity' || norm.layout === 'ripple'
        ? ' → '
        : ' · ';
  return items.join(sep);
}

const CHEVRON_SVG = `<svg class="vo-domino-arrow-svg" viewBox="0 0 28 20" width="22" height="16" aria-hidden="true"><path d="M2 10h20M16 4l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

function renderVisualOrganiserBodyHTML(norm, { isEnlarged = false, isKs2 = false } = {}) {
  const stepTotal = Math.max(1, norm.stepCount || 1);
  let inner = '';

  if (norm.layout === 'svg_diagram' && norm.svg) {
    inner = `<div class="vo-svg-wrap">${norm.svg}</div>`;
  } else if (norm.layout === 'clash') {
    const sideA = (norm.sides && norm.sides.a) || 'Side A';
    const sideB = (norm.sides && norm.sides.b) || 'Side B';
    inner = `
      <div class="vo-clash-shell vo-focus-grid">
        <div class="vo-clash-head-grid">
          <div class="vo-clash-side-head is-side-a">
            <span class="vo-side-kicker">Side A</span>
            <strong>${escHtml(sideA)}</strong>
          </div>
          <div class="vo-clash-vs-pill" aria-hidden="true">VS</div>
          <div class="vo-clash-side-head is-side-b">
            <span class="vo-side-kicker">Side B</span>
            <strong>${escHtml(sideB)}</strong>
          </div>
        </div>
        <div class="vo-clash-rows">
          ${norm.rows
            .map(
              (r, idx) => `
            <div class="vo-clash-row vo-focus-row" data-vo-step="${idx}" tabindex="0">
              <div class="vo-clash-cell is-side-a vo-maskable" data-vo-mask="1">${escHtml(r.a)}</div>
              <div class="vo-clash-criterion">${escHtml(r.criterion)}</div>
              <div class="vo-clash-cell is-side-b vo-maskable" data-vo-mask="1">${escHtml(r.b)}</div>
            </div>`,
            )
            .join('')}
        </div>
        ${
          norm.outcome
            ? `<div class="vo-outcome-bar vo-maskable${isEnlarged ? ' vo-step-outcome' : ''}" data-vo-mask="1"${isEnlarged ? ` data-vo-step="${norm.rows.length}"` : ''}><strong>Outcome:</strong> ${escHtml(norm.outcome)}</div>`
            : ''
        }
      </div>
    `;
  } else if (norm.layout === 'domino') {
    inner = `
      <div class="vo-domino-track" data-vo-count="${norm.nodes.length}">
        ${norm.nodes
          .map(
            (n, idx) => `
          <div class="vo-domino-step-wrap" data-vo-step="${idx}">
            <div class="vo-domino-node">
              <div class="vo-domino-node-head">
                <span class="vo-node-num">${idx + 1}</span>
                <span class="vo-node-date">${escHtml(n.date)}</span>
              </div>
              <div class="vo-node-title">${escHtml(n.title)}</div>
              <p class="vo-node-detail vo-maskable" data-vo-mask="1">${escHtml(n.detail)}</p>
              ${
                n.hinge
                  ? `<div class="vo-hinge-chip">
                      <span class="vo-hinge-arrow" aria-hidden="true">&rarr;</span>
                      <span class="vo-hinge-text">${escHtml(n.hinge)}</span>
                    </div>`
                  : ''
              }
            </div>
            ${
              idx < norm.nodes.length - 1
                ? `<div class="vo-domino-connector" aria-hidden="true">
                    ${CHEVRON_SVG}
                  </div>`
                : ''
            }
          </div>`,
          )
          .join('')}
      </div>
    `;
  } else if (norm.layout === 'matrix') {
    inner = `
      <div class="vo-matrix-grid">
        ${norm.cards
          .map(
            (c, idx) => `
          <div class="vo-matrix-card" data-vo-step="${idx}">
            <div class="vo-matrix-card-head">
              ${c.badge ? `<span class="vo-matrix-badge">${escHtml(c.badge)}</span>` : ''}
              <h4 class="vo-matrix-title">${escHtml(c.title)}</h4>
            </div>
            ${
              c.rows && c.rows.length
                ? `<dl class="vo-matrix-dl">
                    ${c.rows
                      .map(
                        (rw) => `
                      <div class="vo-matrix-kv">
                        <dt>${escHtml(rw.label)}</dt>
                        <dd class="vo-maskable" data-vo-mask="1">${escHtml(rw.value)}</dd>
                      </div>`,
                      )
                      .join('')}
                  </dl>`
                : ''
            }
            ${c.summary ? `<p class="vo-matrix-summary vo-maskable" data-vo-mask="1">${escHtml(c.summary)}</p>` : ''}
          </div>`,
          )
          .join('')}
      </div>
    `;
  } else if (norm.layout === 'pyramid') {
    const count = Math.max(1, norm.tiers.length);
    inner = `
      <div class="vo-pyramid-shell">
        ${norm.left_flow ? `<div class="vo-pyramid-flow is-left"><span>${escHtml(norm.left_flow)}</span></div>` : ''}
        <div class="vo-pyramid-stack">
          ${norm.tiers
            .map((t, idx) => {
              const pct = count === 1 ? 85 : Math.round(56 + (idx / (count - 1)) * 44);
              return `
            <div class="vo-pyramid-tier" data-vo-step="${idx}" style="--tier-w:${pct}%;">
              <div class="vo-pyramid-tier-head">
                <span class="vo-pyramid-rank">${escHtml(t.rank)}</span>
                <strong class="vo-pyramid-title">${escHtml(t.title)}</strong>
                ${t.badge ? `<span class="vo-pyramid-badge">${escHtml(t.badge)}</span>` : ''}
              </div>
              ${t.role ? `<p class="vo-pyramid-role vo-maskable" data-vo-mask="1">${escHtml(t.role)}</p>` : ''}
            </div>`;
            })
            .join('')}
        </div>
        ${norm.right_flow ? `<div class="vo-pyramid-flow is-right"><span>${escHtml(norm.right_flow)}</span></div>` : ''}
      </div>
    `;
  } else if (norm.layout === 'continuity') {
    inner = `
      <div class="vo-continuity-shell">
        <div class="vo-continuity-track vo-focus-grid">
          ${norm.shift_nodes
            .map(
              (n, idx) => `
            <div class="vo-continuity-node vo-focus-row" data-vo-step="${idx}" tabindex="0">
              <div class="vo-continuity-node-head">
                <span class="vo-node-date">${escHtml(n.date)}</span>
              </div>
              <div class="vo-node-title">${escHtml(n.title)}</div>
              ${n.detail ? `<p class="vo-node-detail vo-maskable" data-vo-mask="1">${escHtml(n.detail)}</p>` : ''}
              ${
                n.facts && n.facts.length
                  ? `<ul class="vo-continuity-facts vo-maskable" data-vo-mask="1">
                      ${n.facts.map((f) => `<li><strong>${escHtml(f.label)}:</strong> ${escHtml(f.value)}</li>`).join('')}
                    </ul>`
                  : ''
              }
            </div>`,
            )
            .join('')}
        </div>
        ${
          norm.continuity_anchor
            ? `<div class="vo-continuity-anchor vo-maskable${isEnlarged ? ' vo-step-outcome' : ''}" data-vo-mask="1"${isEnlarged ? ` data-vo-step="${norm.shift_nodes.length}"` : ''}>
                <span class="vo-anchor-pill">Stayed the Same</span>
                <span>${escHtml(norm.continuity_anchor)}</span>
              </div>`
            : ''
        }
      </div>
    `;
  } else if (norm.layout === 'ripple') {
    inner = `
      <div class="vo-ripple-stack">
        ${norm.bands
          .map(
            (b, idx) => `
          <div class="vo-ripple-band vo-ripple-depth-${Math.min(idx + 1, 4)}" data-vo-step="${idx}">
            <div class="vo-ripple-marker">${idx + 1}</div>
            <div class="vo-ripple-content">
              <div class="vo-ripple-head">
                <span class="vo-ripple-horizon">${escHtml(b.horizon)}</span>
                <strong class="vo-ripple-title">${escHtml(b.title)}</strong>
              </div>
              <p class="vo-ripple-detail vo-maskable" data-vo-mask="1">${escHtml(b.detail)}</p>
            </div>
          </div>`,
          )
          .join('')}
      </div>
    `;
  } else if (norm.layout === 'scale') {
    inner = `
      <div class="vo-scale-stack">
        ${norm.bars
          .map(
            (bar, idx) => `
          <div class="vo-scale-row" data-vo-step="${idx}">
            <div class="vo-scale-row-head">
              <span class="vo-scale-label">${escHtml(bar.label)}</span>
              <span class="vo-scale-val">${escHtml(bar.value_label)}</span>
            </div>
            <div class="vo-scale-bar-bg">
              <div class="vo-scale-bar-fill" style="width:${bar.percent}%;${bar.color ? `background:${escAttr(bar.color)};` : ''}"></div>
            </div>
            ${bar.detail ? `<p class="vo-scale-detail vo-maskable" data-vo-mask="1">${escHtml(bar.detail)}</p>` : ''}
          </div>`,
          )
          .join('')}
      </div>
    `;
  }

  const presenterToolbarHTML = !isEnlarged
    ? `<div class="hh-vo-toolbar no-print">
      <div class="hh-vo-toolbar-left">
        ${
          stepTotal > 1
            ? `<div class="hh-vo-mode-seg" role="group" aria-label="Reveal mode">
                <button type="button" class="hh-vo-mode-btn is-active" data-vo-mode="all" aria-pressed="true">Show All (${stepTotal})</button>
                <button type="button" class="hh-vo-mode-btn" data-vo-mode="step" aria-pressed="false">Step-by-Step</button>
              </div>
              <div class="hh-vo-step-nav" data-vo-step-nav="1" hidden>
                <button type="button" class="hh-vo-nav-btn" data-vo-prev="1" title="Previous step">&lsaquo; Prev</button>
                <span class="hh-vo-step-counter" data-vo-counter="1">1 / ${stepTotal}</span>
                <button type="button" class="hh-vo-nav-btn is-primary" data-vo-next="1" title="Reveal next step">Next &rsaquo;</button>
              </div>`
            : ''
        }
      </div>
      <div class="hh-vo-toolbar-right">
        <button type="button" class="hh-vo-tool-btn" data-vo-test-me="1" aria-pressed="false" title="Blur details for self-testing and tap any item to reveal">
          <i class="fa-solid fa-eye-slash"></i> <span>Test Me</span>
        </button>
        <button type="button" class="hh-vo-tool-btn" data-vo-enlarge="1" title="Enlarge for Whiteboard (Arrow keys / Space to step)">
          <i class="fa-solid fa-up-right-and-down-left-from-center"></i> <span>Enlarge</span>
        </button>
      </div>
    </div>`
    : '';

  return `
    ${presenterToolbarHTML}
    ${norm.archive_source ? `<div class="hh-vo-archive-bar"><i class="fa-solid fa-building-columns"></i> <span>${escHtml(norm.archive_source)}</span></div>` : ''}
    <div class="hh-vo-canvas" data-vo-canvas="1">
      ${inner}
    </div>
    ${norm.caption ? `<div class="hh-vo-caption">${escHtml(norm.caption)}</div>` : ''}
    ${
      norm.discussion_prompt
        ? `<div class="hh-vo-discussion"${isEnlarged ? ' data-vo-discussion-bar="1"' : ''}>
            <span class="hh-vo-disc-pill"><i class="fa-solid fa-comments"></i> ${isKs2 ? 'Talk About It' : 'Class Discussion'}</span>
            <span class="hh-vo-disc-text">${escHtml(norm.discussion_prompt)}</span>
            ${
              isEnlarged
                ? `<button type="button" class="hh-vo-disc-spotlight-btn" data-vo-spotlight-open="1" title="Focus the whiteboard on this discussion question (D)">
                    <i class="fa-solid fa-expand"></i> <span>Spotlight</span>
                  </button>`
                : ''
            }
          </div>`
        : ''
    }
  `;
}

/**
 * Renders the full-width collapsed Visual Organiser `<details>` drawer.
 */
export function renderVisualOrganiserDrawerHTML(
  cwBlock,
  { id = 'hh-vo-0', isKs2 = false, isPostStage5 = false } = {},
) {
  if (!cwBlock || typeof cwBlock !== 'object') return '';
  const norm = normalizeOrganiserData(cwBlock, { isKs2 });
  const layoutBadge = getLayoutMeta(norm.layout, { isKs2, count: norm.stepCount });
  const badgeText = isPostStage5 ? `BIG-PICTURE · ${layoutBadge}` : layoutBadge;
  const previewText = buildPreviewLine(norm);

  return `
    <details class="hh-vo-drawer hh-vo-theme-${escAttr(norm.layout)}${isPostStage5 ? ' is-big-picture' : ''} no-print" id="${escAttr(id)}" data-vo-layout="${escAttr(norm.layout)}">
      <summary class="hh-vo-summary">
        <div class="hh-vo-summary-main">
          <div class="hh-vo-summary-top">
            <span class="hh-vo-badge">${escHtml(badgeText)}</span>
            <strong class="hh-vo-title">${escHtml(norm.title)}</strong>
          </div>
          ${previewText ? `<div class="hh-vo-preview">${escHtml(previewText)}</div>` : ''}
        </div>
        <span class="hh-vo-toggle-pill">
          <span class="vo-lbl-open">Open Breakdown &#9662;</span>
          <span class="vo-lbl-close">Collapse &#9652;</span>
        </span>
      </summary>
      <div class="hh-vo-body" data-vo-body="1">
        ${renderVisualOrganiserBodyHTML(norm, { isEnlarged: false, isKs2 })}
      </div>
    </details>
  `;
}

const PRESENTER_ZOOM_LEVELS = [0.85, 1, 1.15, 1.3];

function getSavedPresenterTheme() {
  try {
    return sessionStorage.getItem('hh_vo_presenter_theme') === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function getSavedPresenterZoom() {
  try {
    const raw = Number(sessionStorage.getItem('hh_vo_presenter_zoom'));
    if (PRESENTER_ZOOM_LEVELS.includes(raw)) return raw;
  } catch {
    // ignore storage errors
  }
  return 1;
}

function bindOrganiserInstance(rootEl, norm, { allowEnlarge = true, isKs2 = false, isPresenter = false } = {}) {
  if (!rootEl || rootEl.dataset.voBound === '1') return;
  rootEl.dataset.voBound = '1';

  const stepEls = Array.from(rootEl.querySelectorAll('[data-vo-step]'));
  const total = stepEls.length;
  let revealMode = 'all'; // 'all' | 'step'
  let revealedUpTo = 0; // 0-indexed max visible step in 'step' mode

  const modeBtns = Array.from(rootEl.querySelectorAll('[data-vo-mode]'));
  const stepNav = rootEl.querySelector('[data-vo-step-nav]');
  const prevBtn = rootEl.querySelector('[data-vo-prev]');
  const nextBtn = rootEl.querySelector('[data-vo-next]');
  const counterEl = rootEl.querySelector('[data-vo-counter]');
  const testMeBtn = rootEl.querySelector('[data-vo-test-me]');
  const hideSideBBtn = rootEl.querySelector('[data-vo-hide-side-b]');
  const revealHintEl = rootEl.querySelector('[data-vo-reveal-hint]');
  const enlargeBtn = rootEl.querySelector('[data-vo-enlarge]');
  const focusRows = Array.from(rootEl.querySelectorAll('.vo-focus-row'));

  const syncRevealHint = () => {
    if (!revealHintEl) return;
    const anyMaskActive =
      rootEl.classList.contains('vo-test-me-active') ||
      rootEl.classList.contains('vo-hide-side-b-active');
    if (anyMaskActive) {
      revealHintEl.removeAttribute('hidden');
    } else {
      revealHintEl.setAttribute('hidden', 'hidden');
    }
  };

  const applyStepVisibility = () => {
    modeBtns.forEach((b) => {
      const active = b.getAttribute('data-vo-mode') === revealMode;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    if (stepNav) {
      if (revealMode === 'step' && total > 1) {
        stepNav.removeAttribute('hidden');
      } else {
        stepNav.setAttribute('hidden', 'hidden');
      }
    }
    let currentEl = null;
    stepEls.forEach((el) => {
      const idx = Number(el.getAttribute('data-vo-step'));
      const isStepMode = revealMode === 'step';
      const hidden = isStepMode && idx > revealedUpTo;
      const current = isStepMode && idx === revealedUpTo;
      const past = isStepMode && idx < revealedUpTo;
      el.classList.toggle('is-vo-step-hidden', hidden);
      el.classList.toggle('is-vo-step-current', current);
      el.classList.toggle('is-vo-step-past', past);
      if (current) currentEl = el;
    });
    if (counterEl) {
      if (currentEl && currentEl.classList.contains('vo-step-outcome')) {
        const outcomeLbl = norm.layout === 'continuity' ? 'Anchor' : 'Outcome';
        counterEl.textContent = `${revealedUpTo + 1} / ${total} · ${outcomeLbl}`;
      } else {
        counterEl.textContent = `${revealedUpTo + 1} / ${total}`;
      }
    }
    if (prevBtn) prevBtn.disabled = revealedUpTo <= 0;
    if (nextBtn) nextBtn.disabled = revealedUpTo >= total - 1;
    if (isPresenter && currentEl && typeof currentEl.scrollIntoView === 'function') {
      currentEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  };

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextMode = btn.getAttribute('data-vo-mode');
      revealMode = nextMode === 'step' ? 'step' : 'all';
      if (revealMode === 'step') revealedUpTo = 0;
      applyStepVisibility();
    });
  });

  const stepForward = () => {
    if (total <= 1) return;
    if (revealMode !== 'step') {
      revealMode = 'step';
      revealedUpTo = 0;
    } else if (revealedUpTo < total - 1) {
      revealedUpTo++;
    }
    applyStepVisibility();
  };

  const stepBackward = () => {
    if (total <= 1) return;
    if (revealMode === 'step' && revealedUpTo > 0) {
      revealedUpTo--;
      applyStepVisibility();
    }
  };

  if (prevBtn) prevBtn.addEventListener('click', stepBackward);
  if (nextBtn) nextBtn.addEventListener('click', stepForward);

  const clearRevealedMasks = () => {
    rootEl.querySelectorAll('.vo-maskable.is-revealed').forEach((m) => m.classList.remove('is-revealed'));
  };

  const setHideSideB = (active) => {
    rootEl.classList.toggle('vo-hide-side-b-active', active);
    if (hideSideBBtn) {
      hideSideBBtn.classList.toggle('is-active', active);
      hideSideBBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
    }
  };

  const setTestMe = (active) => {
    rootEl.classList.toggle('vo-test-me-active', active);
    if (testMeBtn) {
      testMeBtn.classList.toggle('is-active', active);
      testMeBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
      const lbl = testMeBtn.querySelector('span');
      if (lbl) lbl.textContent = active ? 'Show All Details' : 'Test Me';
    }
  };

  const toggleTestMe = () => {
    const nextActive = !rootEl.classList.contains('vo-test-me-active');
    if (nextActive) {
      setHideSideB(false);
    }
    setTestMe(nextActive);
    clearRevealedMasks();
    syncRevealHint();
  };

  const toggleHideSideB = () => {
    const nextActive = !rootEl.classList.contains('vo-hide-side-b-active');
    if (nextActive) {
      setTestMe(false);
    }
    setHideSideB(nextActive);
    clearRevealedMasks();
    syncRevealHint();
  };

  if (testMeBtn) {
    testMeBtn.addEventListener('click', toggleTestMe);
  }
  if (hideSideBBtn) {
    hideSideBBtn.addEventListener('click', toggleHideSideB);
  }

  // Click any blurred item in Test Me or Hide Side B mode to reveal/hide individually
  rootEl.addEventListener('click', (ev) => {
    const isTestMe = rootEl.classList.contains('vo-test-me-active');
    const isHideSideB = rootEl.classList.contains('vo-hide-side-b-active');
    if (!isTestMe && !isHideSideB) return;
    const maskEl = ev.target.closest('.vo-maskable');
    if (!maskEl || !rootEl.contains(maskEl)) return;
    if (!isTestMe && isHideSideB) {
      const isSideBMaskable =
        (maskEl.classList.contains('vo-clash-cell') && maskEl.classList.contains('is-side-b')) ||
        maskEl.classList.contains('vo-outcome-bar');
      if (!isSideBMaskable) return;
    }
    maskEl.classList.toggle('is-revealed');
  });

  // Cross-row focus highlight for Clash & Continuity tables
  if (focusRows.length > 1) {
    const grid = focusRows[0].closest('.vo-focus-grid');
    const clearFocus = () => {
      if (grid) grid.classList.remove('has-active-focus');
      focusRows.forEach((r) => r.classList.remove('is-focused'));
    };
    focusRows.forEach((row) => {
      row.addEventListener('mouseenter', () => {
        if (grid) grid.classList.add('has-active-focus');
        focusRows.forEach((r) => r.classList.toggle('is-focused', r === row));
      });
      row.addEventListener('focus', () => {
        if (grid) grid.classList.add('has-active-focus');
        focusRows.forEach((r) => r.classList.toggle('is-focused', r === row));
      });
    });
    if (grid) {
      grid.addEventListener('mouseleave', clearFocus);
    }
  }

  if (allowEnlarge && enlargeBtn) {
    enlargeBtn.addEventListener('click', () => {
      const existing = document.getElementById('hh-vo-lightbox');
      if (existing) {
        if (typeof existing.close === 'function' && existing.open) existing.close();
        existing.remove();
      }

      const layoutBadge = getLayoutMeta(norm.layout, { isKs2, count: norm.stepCount });
      const presenterStepsTotal =
        norm.stepCount +
        ((norm.layout === 'clash' && norm.outcome) || (norm.layout === 'continuity' && norm.continuity_anchor)
          ? 1
          : 0);
      const initialTheme = getSavedPresenterTheme();
      let currentZoom = getSavedPresenterZoom();

      const modal = document.createElement('dialog');
      modal.id = 'hh-vo-lightbox';
      modal.className = `hh-vo-presenter-dialog hh-vo-theme-${escAttr(norm.layout)} no-print`;
      modal.dataset.theme = initialTheme;
      modal.style.setProperty('--vo-zoom', String(currentZoom));
      modal.setAttribute('aria-labelledby', 'hh-vo-presenter-title');

      const themeIcon = initialTheme === 'dark' ? 'fa-sun' : 'fa-moon';
      const themeLabel = initialTheme === 'dark' ? 'Light' : 'Dark';
      const hasDiscussion = Boolean(norm.discussion_prompt);
      const discLabel = isKs2 ? 'Talk About It' : 'Class Discussion';

      modal.innerHTML = `
        <header class="hh-vo-presenter-header">
          <div class="hh-vo-p-title-group">
            <span class="hh-vo-p-badge">${escHtml(layoutBadge)}</span>
            <h1 id="hh-vo-presenter-title" class="hh-vo-presenter-title">${escHtml(norm.title)}</h1>
          </div>
          <div class="hh-vo-presenter-controls">
            ${
              presenterStepsTotal > 1
                ? `<div class="hh-vo-mode-seg hh-vo-p-seg" role="group" aria-label="Reveal mode">
                    <button type="button" class="hh-vo-mode-btn is-active" data-vo-mode="all" aria-pressed="true">Show All</button>
                    <button type="button" class="hh-vo-mode-btn" data-vo-mode="step" aria-pressed="false">Step-by-Step</button>
                  </div>
                  <div class="hh-vo-step-nav" data-vo-step-nav="1" hidden>
                    <button type="button" class="hh-vo-nav-btn" data-vo-prev="1" title="Previous step (&larr;)">&lsaquo; Prev</button>
                    <span class="hh-vo-step-counter" data-vo-counter="1">1 / ${presenterStepsTotal}</span>
                    <button type="button" class="hh-vo-nav-btn is-primary" data-vo-next="1" title="Reveal next step (&rarr; / Space)">Next &rsaquo;</button>
                  </div>`
                : ''
            }
            <button type="button" class="hh-vo-tool-btn" data-vo-test-me="1" aria-pressed="false" title="Blur all details and click any cell to reveal (T)">
              <i class="fa-solid fa-eye-slash"></i> <span>Test Me</span>
            </button>
            ${
              norm.layout === 'clash'
                ? `<button type="button" class="hh-vo-tool-btn" data-vo-hide-side-b="1" aria-pressed="false" title="Hide Side B &amp; Outcome for cold-calling predictions">
                    <i class="fa-solid fa-shield-halved"></i> <span>Hide Side B</span>
                  </button>`
                : ''
            }
            <div class="hh-vo-p-zoom-group" role="group" aria-label="Text size">
              <button type="button" class="hh-vo-tool-btn hh-vo-p-zoom-btn" data-vo-zoom-out="1" title="Decrease diagram text size (-)">A&minus;</button>
              <button type="button" class="hh-vo-tool-btn hh-vo-p-zoom-btn" data-vo-zoom-in="1" title="Increase diagram text size (+)">A+</button>
            </div>
            <button type="button" class="hh-vo-tool-btn" data-vo-theme-toggle="1" aria-pressed="${initialTheme === 'dark' ? 'true' : 'false'}" title="Switch between Light Board and Dark Stage">
              <i class="fa-solid ${themeIcon}" data-vo-theme-icon="1"></i> <span data-vo-theme-label="1">${themeLabel}</span>
            </button>
            <button type="button" class="hh-vo-p-close" data-vo-close="1" title="Close (Esc)">
              <span>Esc</span> <span class="hh-vo-p-close-x" aria-hidden="true">&times;</span>
            </button>
          </div>
        </header>
        <div class="hh-vo-presenter-stage">
          <div class="hh-vo-presenter-canvas-wrap">
            <div class="hh-vo-reveal-hint" data-vo-reveal-hint="1" hidden>
              <i class="fa-solid fa-hand-pointer"></i> <span>Tap any blurred item to reveal it for the class</span>
            </div>
            ${renderVisualOrganiserBodyHTML(norm, { isEnlarged: true, isKs2 })}
          </div>
          <div class="hh-vo-presenter-footer-hint">
            <span>&larr; / &rarr; Step</span>
            <span>&middot;</span>
            <span>T Test Me</span>
            ${hasDiscussion ? '<span>&middot;</span><span>D Discussion Spotlight</span>' : ''}
            <span>&middot;</span>
            <span>+/&minus; Text Size</span>
            <span>&middot;</span>
            <span>Esc Close</span>
          </div>
          ${
            hasDiscussion
              ? `<div class="hh-vo-spotlight-overlay" data-vo-spotlight="1" hidden>
                  <div class="hh-vo-spotlight-card">
                    <div class="hh-vo-spotlight-meta">
                      <span class="hh-vo-disc-pill hh-vo-spotlight-pill"><i class="fa-solid fa-comments"></i> ${escHtml(discLabel)}</span>
                      <span class="hh-vo-spotlight-topic">${escHtml(norm.title)}</span>
                    </div>
                    <p class="hh-vo-spotlight-prompt">${escHtml(norm.discussion_prompt)}</p>
                    <div class="hh-vo-spotlight-actions">
                      <div class="hh-vo-spotlight-timer-group" role="group" aria-label="Think-Pair-Share Timer">
                        <button type="button" class="hh-vo-tool-btn" data-vo-timer-start="60"><i class="fa-regular fa-clock"></i> <span>60s</span></button>
                        <button type="button" class="hh-vo-tool-btn" data-vo-timer-start="120"><i class="fa-regular fa-clock"></i> <span>2m</span></button>
                        <span class="hh-vo-spotlight-countdown" data-vo-timer-display="1" hidden>01:00</span>
                        <button type="button" class="hh-vo-tool-btn" data-vo-timer-reset="1" hidden title="Reset timer"><i class="fa-solid fa-rotate-left"></i></button>
                      </div>
                      <button type="button" class="hh-vo-spotlight-back-btn" data-vo-spotlight-close="1">
                        <i class="fa-solid fa-arrow-left"></i> <span>Back to Diagram</span>
                      </button>
                    </div>
                  </div>
                </div>`
              : ''
          }
        </div>
      `;

      document.body.appendChild(modal);
      modal.showModal();

      const modalCtrl = bindOrganiserInstance(modal, norm, {
        allowEnlarge: false,
        isKs2,
        isPresenter: true,
      });

      const zoomOutBtn = modal.querySelector('[data-vo-zoom-out]');
      const zoomInBtn = modal.querySelector('[data-vo-zoom-in]');
      const themeBtn = modal.querySelector('[data-vo-theme-toggle]');
      const themeIconEl = modal.querySelector('[data-vo-theme-icon]');
      const themeLabelEl = modal.querySelector('[data-vo-theme-label]');
      const spotlightEl = modal.querySelector('[data-vo-spotlight]');
      const spotlightOpenBtn = modal.querySelector('[data-vo-spotlight-open]');
      const spotlightCloseBtn = modal.querySelector('[data-vo-spotlight-close]');
      const timerBtns = Array.from(modal.querySelectorAll('[data-vo-timer-start]'));
      const timerDisplay = modal.querySelector('[data-vo-timer-display]');
      const timerResetBtn = modal.querySelector('[data-vo-timer-reset]');

      let timerInterval = null;

      const stopTimer = () => {
        if (timerInterval) {
          clearInterval(timerInterval);
          timerInterval = null;
        }
        if (timerDisplay) {
          timerDisplay.setAttribute('hidden', 'hidden');
          timerDisplay.classList.remove('is-finished');
        }
        if (timerResetBtn) timerResetBtn.setAttribute('hidden', 'hidden');
      };

      const startTimer = (seconds) => {
        stopTimer();
        let remaining = Number(seconds) || 60;
        const formatTime = (sec) => {
          const m = Math.floor(sec / 60);
          const s = sec % 60;
          return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
        };
        if (timerDisplay) {
          timerDisplay.textContent = formatTime(remaining);
          timerDisplay.removeAttribute('hidden');
        }
        if (timerResetBtn) timerResetBtn.removeAttribute('hidden');
        timerInterval = setInterval(() => {
          remaining = Math.max(0, remaining - 1);
          if (timerDisplay) {
            timerDisplay.textContent = remaining === 0 ? 'Time!' : formatTime(remaining);
            if (remaining === 0) timerDisplay.classList.add('is-finished');
          }
          if (remaining === 0 && timerInterval) {
            clearInterval(timerInterval);
            timerInterval = null;
          }
        }, 1000);
      };

      timerBtns.forEach((b) => {
        b.addEventListener('click', () => startTimer(b.getAttribute('data-vo-timer-start')));
      });
      if (timerResetBtn) timerResetBtn.addEventListener('click', stopTimer);

      const syncZoomButtons = () => {
        const idx = PRESENTER_ZOOM_LEVELS.indexOf(currentZoom);
        if (zoomOutBtn) zoomOutBtn.disabled = idx <= 0;
        if (zoomInBtn) zoomInBtn.disabled = idx >= PRESENTER_ZOOM_LEVELS.length - 1;
      };

      const stepZoom = (delta) => {
        const idx = PRESENTER_ZOOM_LEVELS.indexOf(currentZoom);
        const curIdx = idx === -1 ? 1 : idx;
        const nextIdx = Math.max(0, Math.min(PRESENTER_ZOOM_LEVELS.length - 1, curIdx + delta));
        currentZoom = PRESENTER_ZOOM_LEVELS[nextIdx];
        modal.style.setProperty('--vo-zoom', String(currentZoom));
        try {
          sessionStorage.setItem('hh_vo_presenter_zoom', String(currentZoom));
        } catch {
          // ignore
        }
        syncZoomButtons();
      };

      if (zoomOutBtn) zoomOutBtn.addEventListener('click', () => stepZoom(-1));
      if (zoomInBtn) zoomInBtn.addEventListener('click', () => stepZoom(1));
      syncZoomButtons();

      if (themeBtn) {
        themeBtn.addEventListener('click', () => {
          const nextTheme = modal.dataset.theme === 'dark' ? 'light' : 'dark';
          modal.dataset.theme = nextTheme;
          themeBtn.setAttribute('aria-pressed', nextTheme === 'dark' ? 'true' : 'false');
          if (themeIconEl) {
            themeIconEl.classList.toggle('fa-sun', nextTheme === 'dark');
            themeIconEl.classList.toggle('fa-moon', nextTheme !== 'dark');
          }
          if (themeLabelEl) {
            themeLabelEl.textContent = nextTheme === 'dark' ? 'Light' : 'Dark';
          }
          try {
            sessionStorage.setItem('hh_vo_presenter_theme', nextTheme);
          } catch {
            // ignore
          }
        });
      }

      const isSpotlightOpen = () => Boolean(spotlightEl && !spotlightEl.hasAttribute('hidden'));

      const openSpotlight = () => {
        if (!spotlightEl) return;
        spotlightEl.removeAttribute('hidden');
        modal.classList.add('is-spotlight-open');
        if (spotlightCloseBtn) spotlightCloseBtn.focus();
      };

      const closeSpotlight = () => {
        if (!spotlightEl) return;
        spotlightEl.setAttribute('hidden', 'hidden');
        modal.classList.remove('is-spotlight-open');
        stopTimer();
        if (spotlightOpenBtn) spotlightOpenBtn.focus();
      };

      if (spotlightOpenBtn) spotlightOpenBtn.addEventListener('click', openSpotlight);
      if (spotlightCloseBtn) spotlightCloseBtn.addEventListener('click', closeSpotlight);

      const onKey = (ev) => {
        if (ev.target && /INPUT|TEXTAREA|SELECT/.test(ev.target.tagName)) return;
        if (ev.key === 'd' || ev.key === 'D') {
          if (spotlightEl) {
            ev.preventDefault();
            if (isSpotlightOpen()) closeSpotlight();
            else openSpotlight();
          }
          return;
        }
        if (ev.key === '+' || ev.key === '=') {
          ev.preventDefault();
          stepZoom(1);
          return;
        }
        if (ev.key === '-' || ev.key === '_') {
          ev.preventDefault();
          stepZoom(-1);
          return;
        }
        if (isSpotlightOpen()) return;
        if (ev.key === 'ArrowRight' || ev.key === 'PageDown' || ev.key === ' ') {
          if (ev.target && ev.target.tagName === 'BUTTON' && ev.key === ' ') return;
          ev.preventDefault();
          if (modalCtrl) modalCtrl.stepForward();
        } else if (ev.key === 'ArrowLeft' || ev.key === 'PageUp') {
          ev.preventDefault();
          if (modalCtrl) modalCtrl.stepBackward();
        } else if (ev.key === 't' || ev.key === 'T') {
          ev.preventDefault();
          if (modalCtrl) modalCtrl.toggleTestMe();
        }
      };

      modal.addEventListener('keydown', onKey);
      modal.addEventListener('cancel', (ev) => {
        if (isSpotlightOpen()) {
          ev.preventDefault();
          closeSpotlight();
        }
      });
      modal.addEventListener('close', () => {
        stopTimer();
        modal.removeEventListener('keydown', onKey);
        modal.remove();
      });
      modal.querySelectorAll('[data-vo-close]').forEach((c) => {
        c.addEventListener('click', () => modal.close());
      });
    });
  }

  applyStepVisibility();
  syncRevealHint();
  return { stepForward, stepBackward, toggleTestMe };
}

/**
 * Binds interactivity on a rendered Visual Organiser `<details>` drawer.
 */
export function bindVisualOrganiser(el, cwBlock, { isKs2 = false } = {}) {
  if (!el) return;
  const norm = normalizeOrganiserData(cwBlock, { isKs2 });
  bindOrganiserInstance(el, norm, { allowEnlarge: true, isKs2 });
}
