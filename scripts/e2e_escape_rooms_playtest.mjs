/**
 * HistoryStep — Comprehensive 9-Room E2E Game QA Playtest + Chaos Suite
 *
 * Tests all 9 published Escape Rooms, Crisis Simulations & KS2 Archaeology Labs:
 *   1. Golden-Path Full Completion (Cover → every lock/sub-step → Finale → 4-step Self-Debrief → Step 3 Cold Transfer → Step 4 Copy/Revision Card/Unit Bridge)
 *   2. Captures pupil-only Blind-Playtest Snapshots (`<stage>.json` + `<stage>.png`) before solving each lock
 *   3. Wrong-Answer Diagnostic Cooldown + Spam-click immunity + Tier 3 Guided Unlock Bypass (zero soft-locks)
 *   4. Mid-room Browser Refresh (`page.reload()`) persistence + no stale Cover welcome speech
 *   5. Reset / Reset & Replay clears `sessionStorage` and returns to Cover
 *   6. Easy Read (`bda`), Line Focus (`focus`), Timer toggle (`timer`), Glossary popover (`[data-hh-glossary]`), Audio/Exit cleanup, Dual-stage (`ks3`/`gcse`) mode, & Fresh `390×844` Mobile check
 *
 * Usage:
 *   node scripts/e2e_escape_rooms_playtest.mjs
 *   node scripts/e2e_escape_rooms_playtest.mjs --room=ww2_homefront
 */

import fs from 'fs';
import path from 'path';
import puppeteer from 'puppeteer';

const BASE = process.env.E2E_BASE_URL || 'http://127.0.0.1:4173';
const BLIND_OUT =
  process.env.BLIND_AUDIT_DIR ||
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\baee726d-158b-402c-a03e-20650e0bc77e\\scratch\\blind_audit';

const onlyArg = process.argv.find((a) => a.startsWith('--room='));
const ONLY_ROOM = onlyArg ? onlyArg.split('=')[1].trim() : null;

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const ROOM_META = {
  elizabeth_mary_escape: {
    url: '/escape-rooms/cipher-of-fotheringhay-elizabethan-england/',
    shell: '.elz-shell',
    storageKey: 'hh_er_elizabeth_mary_v4_state',
    expectedBridge: ['eee', 'monarchy_religion_power'],
    hasTimer: true,
    dualStage: true,
  },
  ww2_homefront: {
    url: '/escape-rooms/home-front-escape-ww2-1939-1945/',
    shell: '.ww2-shell',
    storageKey: 'hh_ww2_homefront_session_v2',
    expectedBridge: ['ks2_ww2'],
    hasTimer: true,
    dualStage: false,
  },
  american_west_gold_rush: {
    url: '/escape-rooms/frontier-chronicle-american-west-1849-1890/',
    shell: '.awf-shell',
    storageKey: 'hh_er_american_west_v4_state',
    expectedBridge: ['american_west'],
    hasTimer: true,
    dualStage: false,
  },
  domesday_stubitone: {
    url: '/escape-rooms/domesday-audit-1086-norman-conquest/',
    shell: '.dst-shell',
    storageKey: 'hh_domesday_session_v3',
    expectedBridge: ['medieval_england', 'anglo_saxon_norman'],
    hasTimer: true,
    dualStage: true,
  },
  quacks: {
    url: '/escape-rooms/quacks-and-cures-medicine-through-time/',
    shell: '.qac-shell',
    storageKey: 'hh_er_quacks_v5_state',
    expectedBridge: ['edexcel_medicine', 'aqa_health_people'],
    hasTimer: true,
    dualStage: false,
  },
  weimar_desk: {
    url: '/escape-rooms/chancellor-on-the-brink-weimar-germany/',
    shell: '.wcd-shell',
    storageKey: 'hh_er_weimar_v4_state',
    expectedBridge: ['weimar_nazi_germany', 'aqa_germany'],
    hasTimer: true,
    dualStage: false,
  },
  ks2_must_farm_lab: {
    url: '/escape-rooms/embers-over-the-fen-must-farm-bronze-age/',
    shell: '.ks2lab-shell',
    storageKey: 'hh_ks2_must_farm_lab_v1',
    expectedBridge: ['ks2_stone_to_iron_age'],
    hasTimer: false,
    dualStage: false,
  },
  ks2_vindolanda_lab: {
    url: '/escape-rooms/ink-on-the-frontier-vindolanda-roman-britain/',
    shell: '.ks2lab-shell',
    storageKey: 'hh_ks2_vindolanda_lab_v1',
    expectedBridge: ['ks2_romans'],
    hasTimer: false,
    dualStage: false,
  },
  ks2_tutankhamun_lab: {
    url: '/escape-rooms/candlelight-in-the-valley-tutankhamun-kv62/',
    shell: '.kv62-shell',
    storageKey: 'hh_ks2_tutankhamun_lab_v3',
    expectedBridge: ['ks2_ancient_egypt'],
    hasTimer: false,
    dualStage: false,
  },
};

function attachLoggers(p, bag) {
  p.on('pageerror', (e) => bag.pageErrors.push(e.message));
  p.on('console', (m) => {
    if (m.type() === 'error') {
      const txt = m.text();
      if (!/favicon|ERR_ABORTED/i.test(txt)) bag.consoleErrors.push(txt);
    }
  });
  p.on('response', (r) => {
    const u = r.url();
    if (r.status() >= 400 && !u.includes('favicon')) {
      bag.httpErrors.push(`${r.status()} ${u}`);
    }
  });
}

async function waitForShell(p, sel, timeout = 15000) {
  await p.waitForSelector(sel, { timeout });
  await wait(450);
}

async function checkVisibleBrokenImages(p, shellSel) {
  return p.evaluate((sel) => {
    const root = document.querySelector(sel) || document;
    return [...root.querySelectorAll('img')]
      .filter((i) => {
        const r = i.getBoundingClientRect();
        return i.offsetParent !== null && r.width > 8 && r.height > 8 && i.naturalWidth === 0;
      })
      .map((i) => i.getAttribute('src') || i.src);
  }, shellSel);
}

async function safeClick(p, sel, optional = false) {
  return p.evaluate((s, opt) => {
    const el = document.querySelector(s);
    if (!el) {
      if (opt) return false;
      throw new Error(`No element found for selector: ${s}`);
    }
    if (el.scrollIntoView) el.scrollIntoView({ block: 'center', inline: 'center' });
    if (typeof el.click === 'function') {
      el.click();
    } else {
      el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    }
    return true;
  }, sel, optional);
}

async function safeClickEl(el) {
  if (!el) return false;
  await el.evaluate((node) => {
    if (node.scrollIntoView) node.scrollIntoView({ block: 'center', inline: 'center' });
    if (typeof node.click === 'function') {
      node.click();
    } else {
      node.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    }
  });
  return true;
}

async function clickBypassOrHints(cp, solvedEvalFn, wrongAttemptFn = null) {
  for (let round = 0; round < 3; round++) {
    if (typeof wrongAttemptFn === 'function') {
      await wrongAttemptFn();
      await wait(300);
    }
    for (let k = 0; k < 4; k++) {
      const hasG = await safeClick(cp, '[data-hh-guided-unlock]', true);
      if (hasG) {
        await wait(450);
        const ok = await cp.evaluate(solvedEvalFn);
        if (ok) return true;
      }
      const rev = await safeClick(cp, '[data-hh-hint-reveal]', true);
      if (rev) await wait(200);
      else break;
    }
    if (round < 2) await wait(6400);
  }
  return false;
}

async function captureBlindSnapshot(p, roomId, stageId, shellSel) {
  const dir = path.join(BLIND_OUT, roomId);
  fs.mkdirSync(dir, { recursive: true });
  await wait(350);
  const broken = await checkVisibleBrokenImages(p, shellSel);
  const data = await p.evaluate(
    (sel, stId) => {
      const shell = document.querySelector(sel);
      if (!shell) return { stageId: stId, error: 'Shell missing' };
      const textOf = (q) =>
        [...shell.querySelectorAll(q)]
          .filter((el) => el.offsetParent !== null)
          .map((el) => el.innerText.replace(/\s+/g, ' ').trim())
          .filter(Boolean);
      const imgs = [...shell.querySelectorAll('img')]
        .filter((i) => i.offsetParent !== null)
        .map((i) => ({ alt: i.alt || '', loaded: i.naturalWidth > 0 }));
      const buttons = [...shell.querySelectorAll('button')]
        .filter(
          (b) =>
            b.offsetParent !== null &&
            !b.closest('.hh-er-brand-bar') &&
            !b.closest('.elz-nav-pills, .ww2-topbar, .awf-topbar, .dst-topbar, .qac-topbar, .wcd-topbar, .ks2lab-topbar'),
        )
        .map((b) => b.innerText.replace(/\s+/g, ' ').trim())
        .filter(Boolean);
      // Remove any accidental answer keys from JSON: visible text only!
      return {
        stageId: stId,
        headings: textOf('h1, h2, h3, h4'),
        visibleText: (shell.innerText || '').replace(/\s+\n/g, '\n').replace(/\n{3,}/g, '\n\n').slice(0, 6000),
        images: imgs,
        interactiveButtons: [...new Set(buttons)].slice(0, 60),
        hasHintPanel: Boolean(shell.querySelector('.hh-er-hint-desk')),
        hasCooldownBox: Boolean(shell.querySelector('.hh-er-cooldown-box')),
        hasGlossaryTerms: shell.querySelectorAll('[data-hh-glossary]').length,
      };
    },
    shellSel,
    stageId,
  );
  fs.writeFileSync(path.join(dir, `${stageId}.json`), JSON.stringify(data, null, 2));
  await p.screenshot({ path: path.join(dir, `${stageId}.png`) });
  return broken;
}

async function verifyA11yAndGlossary(p, shellSel, hasTimer) {
  const res = { bda: false, focus: false, timer: hasTimer ? false : 'n/a', glossary: 'none' };
  const bdaBtn = await p.$(`${shellSel} [data-hh-a11y="bda"]`);
  if (bdaBtn) {
    await safeClickEl(bdaBtn);
    await wait(200);
    res.bda = await p.evaluate((s) => Boolean(document.querySelector(`${s}.hh-er-bda-mode`)), shellSel);
    await safeClickEl(bdaBtn);
    await wait(150);
  }
  const focusBtn = await p.$(`${shellSel} [data-hh-a11y="line-focus"]`);
  if (focusBtn) {
    await safeClickEl(focusBtn);
    await wait(200);
    res.focus = await p.evaluate((s) => Boolean(document.querySelector(`${s}.hh-er-line-focus`)), shellSel);
    await safeClickEl(focusBtn);
    await wait(150);
  }
  if (hasTimer) {
    const tBtn = await p.$(`${shellSel} [data-hh-a11y="timer"]`);
    if (tBtn) {
      const beforePressed = await p.evaluate((s) => document.querySelector(`${s} [data-hh-a11y="timer"]`)?.getAttribute('aria-pressed'), shellSel);
      await safeClickEl(tBtn);
      await wait(200);
      res.timer = await p.evaluate(
        (s, prev) => {
          const b = document.querySelector(`${s} [data-hh-a11y="timer"]`);
          return Boolean(b && b.getAttribute('aria-pressed') !== prev);
        },
        shellSel,
        beforePressed,
      );
      await safeClickEl(tBtn);
      await wait(150);
    }
  }
  const gTerm = await p.$(`${shellSel} [data-hh-glossary]`);
  if (gTerm) {
    await safeClickEl(gTerm);
    await wait(200);
    res.glossary = await p.evaluate(() => {
      const pop = document.querySelector('.hh-er-glossary-pop, [role="tooltip"], .hh-er-glossary-popover');
      if (!pop) return 'no-popover';
      const r = pop.getBoundingClientRect();
      return r.width > 10 && r.left >= -5 && r.right <= window.innerWidth + 5 ? 'ok' : `clipped(${Math.round(r.left)}..${Math.round(r.right)})`;
    });
    // close popover
    await p.evaluate(() => document.body.click());
    await wait(100);
  }
  return res;
}

async function verifyDebriefFlow(p, shellSel, expectedBridge, sampleResponse) {
  await wait(450);
  const out = {
    debriefRendered: false,
    stepCount: 0,
    masteryNotCompletedBug: false,
    coldTransferSubmitted: false,
    modelVisible: false,
    selfChecksToggled: 0,
    revisionCardVisible: false,
    copyClickedOk: false,
    verificationCardVisible: false,
    bridgeUnit: null,
    bridgeMatches: false,
  };
  const base = await p.evaluate((sel) => {
    const d = document.querySelector(`${sel} .hh-er-debrief-shell`);
    if (!d) return null;
    const chips = [...d.querySelectorAll('.hh-er-mastery-chip')].map((c) => c.innerText.replace(/\s+/g, ' ').trim());
    return {
      stepCount: d.querySelectorAll('.hh-er-debrief-step').length,
      chips,
      hasRevisionCard: Boolean(d.querySelector('[data-hh-revision-card]')),
      hasVerification: Boolean(d.querySelector('.hh-er-workbook-code-card, .hh-er-code-card, .hh-er-verdict-phrase, .hh-er-code-phrase')),
      bridgeUnit: d.querySelector('[data-hh-bridge-unit]')?.getAttribute('data-hh-bridge-unit') || null,
    };
  }, shellSel);
  if (!base) return out;
  out.debriefRendered = true;
  out.stepCount = base.stepCount;
  out.revisionCardVisible = base.hasRevisionCard;
  out.verificationCardVisible = base.hasVerification;
  out.bridgeUnit = base.bridgeUnit;
  out.bridgeMatches = expectedBridge.includes(base.bridgeUnit);

  // Fill Cold Transfer (handles both rank_justify and typed)
  await p.evaluate(
    (sel, resp) => {
      const d = document.querySelector(`${sel} .hh-er-debrief-shell`);
      if (!d) return;
      const radio = d.querySelector('input[type="radio"][name="hh-er-cold-choice"]');
      if (radio) radio.click();
      const ta = d.querySelector('textarea[name="hh-er-cold-response"]');
      if (ta) {
        ta.value = resp;
        ta.dispatchEvent(new Event('input', { bubbles: true }));
      }
    },
    shellSel,
    sampleResponse,
  );
  const subBtn = await p.$(`${shellSel} [data-hh-debrief-submit]`);
  if (subBtn) {
    await safeClickEl(subBtn);
    await wait(350);
    out.coldTransferSubmitted = true;
  }
  const modelInfo = await p.evaluate((sel) => {
    const d = document.querySelector(`${sel} .hh-er-debrief-shell`);
    if (!d) return { model: false, checks: 0 };
    const checks = [...d.querySelectorAll('[data-hh-debrief-check]')];
    checks.forEach((c) => c.click());
    return {
      model: Boolean(d.querySelector('.hh-er-model-box')),
      checks: checks.filter((c) => c.checked).length,
    };
  }, shellSel);
  out.modelVisible = modelInfo.model;
  out.selfChecksToggled = modelInfo.checks;

  const copyBtn = await p.$(`${shellSel} [data-hh-debrief-copy]`);
  if (copyBtn) {
    await safeClickEl(copyBtn);
    await wait(200);
    out.copyClickedOk = true;
  }
  return out;
}

async function verifyExitAudioCleanup(p) {
  // Check exit / Rooms button inside arcade theatre bar
  const exitBtn = await p.$('.arcade-back-btn, [data-action="back-escape"], button[aria-label*="Escape Rooms"]');
  let exited = false;
  if (exitBtn) {
    await safeClickEl(exitBtn);
    await wait(900);
    exited = true;
  }
  const check = await p.evaluate(() => {
    const playingAudio = [...document.querySelectorAll('audio')].filter((a) => !a.paused && !a.ended).length;
    const speaking = Boolean(window.speechSynthesis && window.speechSynthesis.speaking);
    const url = location.pathname;
    const hasCards = document.querySelectorAll('.er-cover-card').length;
    return { playingAudio, speaking, url, hasCards };
  });
  return { exited, ...check };
}

async function verifyFreshMobile(browser, roomUrl, shellSel, skipFn) {
  const mp = await browser.newPage();
  const bag = { pageErrors: [], consoleErrors: [], httpErrors: [] };
  attachLoggers(mp, bag);
  await mp.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await mp.goto(`${BASE}${roomUrl}`, { waitUntil: 'load', timeout: 45000 });
  await waitForShell(mp, shellSel);
  await wait(800);
  const coverMob = await mp.evaluate((s) => {
    const fsBtns = [...document.querySelectorAll('button')].filter(
      (b) => b.offsetParent !== null && /full\s*screen/i.test(b.innerText + ' ' + (b.title || '') + ' ' + (b.getAttribute('aria-label') || '')),
    ).length;
    return {
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      fsBtns,
    };
  }, shellSel);
  if (typeof skipFn === 'function') {
    await skipFn(mp);
    await wait(600);
  }
  const stageMob = await mp.evaluate(() => ({
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  }));
  await mp.close();
  return { coverOverflow: coverMob.overflow, stageOverflow: stageMob.overflow, fsBtns: coverMob.fsBtns, errors: bag.pageErrors.length + bag.consoleErrors.length + bag.httpErrors.length };
}

async function checkDualStageSwitch(p, btnSelector, shellSel, expectedLabelRe) {
  const btn = await p.$(btnSelector);
  if (!btn) return false;
  await btn.click();
  await wait(350);
  return p.evaluate(
    (s, reSrc) => new RegExp(reSrc, 'i').test(document.querySelector(s)?.innerText || ''),
    shellSel,
    expectedLabelRe,
  );
}

// ---------------------------------------------------------------------------
// ROOM-SPECIFIC GOLDEN-PATH, WRONG-ANSWER/COOLDOWN/BYPASS & RELOAD DRIVERS
// ---------------------------------------------------------------------------

async function playElizabeth(browser, bag, brokenAll) {
  const meta = ROOM_META.elizabeth_mary_escape;
  const p = await browser.newPage();
  attachLoggers(p, bag);
  await p.setViewport({ width: 1280, height: 800 });
  await p.goto(`${BASE}${meta.url}`, { waitUntil: 'load', timeout: 45000 });
  await waitForShell(p, meta.shell);
  await p.evaluate((k) => sessionStorage.removeItem(k), meta.storageKey);
  await p.reload({ waitUntil: 'load', timeout: 45000 });
  await waitForShell(p, meta.shell);

  brokenAll.push(...(await captureBlindSnapshot(p, 'elizabeth_mary_escape', 'cover', meta.shell)));
  const dualOk = await checkDualStageSwitch(p, '[data-elz-stage-mode="ks3"]', meta.shell, 'KS3|How Historians|11–14');
  await safeClick(p, '[data-elz-stage-mode="gcse"]');
  await wait(250);

  // Room 1
  await safeClick(p, '#elz-skip-to-r1-btn');
  await wait(450);
  brokenAll.push(...(await captureBlindSnapshot(p, 'elizabeth_mary_escape', 'room1', meta.shell)));
  const a11y = await verifyA11yAndGlossary(p, meta.shell, meta.hasTimer);
  await safeClick(p, '[data-r1-bolt="0"][data-r1-val="7:00 PM Supper"]');
  await safeClick(p, '[data-r1-bolt="1"][data-r1-val="Page Willie Douglas"]');
  await safeClick(p, '[data-r1-bolt="2"][data-r1-val="West Pier Skiff"]');
  await safeClick(p, '#elz-r1-test-btn');
  await wait(400);

  // Mid-room reload check
  await p.reload({ waitUntil: 'load', timeout: 45000 });
  await waitForShell(p, meta.shell);
  const reloadOk = await p.evaluate(() => {
    const t = document.querySelector('.elz-shell')?.innerText || '';
    return /1\/4 LOCKS/.test(t);
  });

  // Room 2
  await safeClick(p, '[data-elz-step="room2"]');
  await wait(450);
  brokenAll.push(...(await captureBlindSnapshot(p, 'elizabeth_mary_escape', 'room2', meta.shell)));
  await safeClick(p, '[data-r2-event="earls"][data-r2-year="1569"]');
  await safeClick(p, '[data-r2-event="earls"][data-r2-role="early_rising"]');
  await safeClick(p, '[data-r2-event="bull"][data-r2-year="1570"]');
  await safeClick(p, '[data-r2-event="bull"][data-r2-role="catalyst"]');
  await safeClick(p, '[data-r2-event="ridolfi"][data-r2-year="1571"]');
  await safeClick(p, '[data-r2-event="ridolfi"][data-r2-role="foreign_invasion"]');
  await safeClick(p, '#elz-r2-test-btn');
  await wait(400);

  // Room 3
  await safeClick(p, '[data-elz-step="room3"]');
  await wait(450);
  brokenAll.push(...(await captureBlindSnapshot(p, 'elizabeth_mary_escape', 'room3', meta.shell)));
  await safeClick(p, '[data-r3-coast="sussex"]');
  await safeClick(p, '[data-r3-slip="pope_forgery"]');
  await safeClick(p, '#elz-r3-test-btn');
  await wait(400);

  // Room 4: reveal nulls via keyboard a11y details toggle, cross out † and ¤, enter SIXMEN, then compound audit
  await safeClick(p, '[data-elz-step="room4"]');
  await wait(450);
  brokenAll.push(...(await captureBlindSnapshot(p, 'elizabeth_mary_escape', 'room4', meta.shell)));
  await p.evaluate(() => {
    const det = document.querySelector('.elz-a11y-clues-details');
    if (det) { det.open = true; det.dispatchEvent(new Event('toggle')); }
  });
  await wait(300);
  await safeClick(p, '[data-r4-barrel-idx="1"]');
  await safeClick(p, '[data-r4-barrel-idx="5"]');
  for (const ch of ['S', 'I', 'X', 'M', 'E', 'N']) {
    await safeClick(p, `[data-r4-key-letter="${ch}"]`);
    await wait(80);
  }
  await safeClick(p, '#elz-r4-decode-btn');
  await wait(450);
  brokenAll.push(...(await captureBlindSnapshot(p, 'elizabeth_mary_escape', 'room4_audit', meta.shell)));
  await safeClick(p, '[data-r4-wait="written_proof"]');
  await safeClick(p, '[data-r4-utility="useful_provenance"]');
  await safeClick(p, '#elz-r4-audit-btn');
  await wait(450);

  // Room 5 Finale → advance 3 documentary scenes via #elz-r5-next-beat to Self-Debrief (beat 3)
  await safeClick(p, '[data-elz-step="room5"]');
  await wait(400);
  for (let k = 0; k < 4; k++) {
    const hasD = await p.evaluate(() => Boolean(document.querySelector('.elz-shell .hh-er-debrief-shell')));
    if (hasD) break;
    await safeClick(p, '#elz-r5-next-beat', true);
    await wait(400);
  }
  const debrief = await verifyDebriefFlow(
    p,
    meta.shell,
    meta.expectedBridge,
    'Although SP 12/193 was compiled to prosecute Mary, its provenance reveals Walsingham’s surveillance methods and the legal proof required under the 1584 Bond of Association.',
  );
  await p.screenshot({ path: path.join(BLIND_OUT, 'elizabeth_mary_escape', 'debrief.png') });

  // Reset check
  await safeClick(p, '#elz-reset-replay-btn');
  await wait(400);
  const resetOk = await p.evaluate((k) => !sessionStorage.getItem(k) && Boolean(document.querySelector('#elz-skip-to-r1-btn')), meta.storageKey);

  // Audio/exit check from Room 1
  await safeClick(p, '#elz-skip-to-r1-btn');
  await wait(350);
  const exit = await verifyExitAudioCleanup(p);
  await p.close();

  // Wrong-answer → Cooldown → Tier 3 Guided Unlock Bypass on clean page
  const cp = await browser.newPage();
  attachLoggers(cp, bag);
  await cp.setViewport({ width: 1280, height: 800 });
  await cp.goto(`${BASE}${meta.url}`, { waitUntil: 'load', timeout: 45000 });
  await waitForShell(cp, meta.shell);
  await cp.evaluate((k) => sessionStorage.removeItem(k), meta.storageKey);
  await cp.reload({ waitUntil: 'load', timeout: 45000 });
  await waitForShell(cp, meta.shell);
  await safeClick(cp, '#elz-skip-to-r1-btn');
  await wait(400);
  let cooldownTriggered = false;
  let guidedBypassWorked = false;
  for (let attempt = 0; attempt < 3; attempt++) {
    await safeClick(cp, '[data-r1-bolt="0"][data-r1-val="Midnight Watch"]');
    await safeClick(cp, '[data-r1-bolt="1"][data-r1-val="Keeper Sir William"]');
    await safeClick(cp, '[data-r1-bolt="2"][data-r1-val="North Drawbridge"]');
    await safeClick(cp, '#elz-r1-test-btn');
    await wait(300);
    if (attempt === 0) {
      cooldownTriggered = await cp.evaluate(() => Boolean(document.querySelector('#elz-r1-test-btn')?.disabled && document.querySelector('.hh-er-cooldown-box')));
    }
    const gBtn = await cp.$('[data-hh-guided-unlock]');
    if (gBtn) {
      await safeClickEl(gBtn);
      await wait(400);
      guidedBypassWorked = await cp.evaluate(() => /1\/4 LOCKS/.test(document.querySelector('.elz-shell')?.innerText || ''));
      break;
    }
    // Wait out 6s cooldown before next wrong attempt
    await wait(6600);
  }
  // If guided bypass needs hint reveal clicks after wrong attempts
  if (!guidedBypassWorked) {
    for (let k = 0; k < 4; k++) {
      const rb = await cp.$('[data-hh-hint-reveal]');
      if (rb) { await rb.click(); await wait(250); }
      const gb = await cp.$('[data-hh-guided-unlock]');
      if (gb) {
        await gb.click();
        await wait(400);
        guidedBypassWorked = await cp.evaluate(() => /1\/4 LOCKS/.test(document.querySelector('.elz-shell')?.innerText || ''));
        break;
      }
    }
  }
  await cp.close();

  const mobile = await verifyFreshMobile(browser, meta.url, meta.shell, async (mp) => {
    await safeClick(mp, '#elz-skip-to-r1-btn');
  });

  return { goldenPath: debrief.debriefRendered, reloadOk, resetOk, dualOk, cooldownTriggered, guidedBypassWorked, a11y, debrief, exit, mobile };
}

async function playWw2(browser, bag, brokenAll) {
  const meta = ROOM_META.ww2_homefront;
  const p = await browser.newPage();
  attachLoggers(p, bag);
  await p.setViewport({ width: 1280, height: 800 });
  await p.goto(`${BASE}${meta.url}`, { waitUntil: 'load', timeout: 45000 });
  await waitForShell(p, meta.shell);
  await p.evaluate((k) => sessionStorage.removeItem(k), meta.storageKey);
  await p.reload({ waitUntil: 'load', timeout: 45000 });
  await waitForShell(p, meta.shell);

  brokenAll.push(...(await captureBlindSnapshot(p, 'ww2_homefront', 'cover', meta.shell)));

  // Beat 0: Platform Four (pack 4 official items + click 2 routes)
  await safeClick(p, '[data-enter-beat0], [data-step-jump="beat0"]');
  await wait(500);
  brokenAll.push(...(await captureBlindSnapshot(p, 'ww2_homefront', 'beat0_platform', meta.shell)));
  const a11y = await verifyA11yAndGlossary(p, meta.shell, meta.hasTimer);
  for (const id of ['gasmask', 'clothes_wash', 'sandwiches', 'teddy']) {
    await safeClick(p, `[data-pack-item="${id}"]`);
    await wait(120);
  }
  await safeClick(p, '[data-b0-switch="map"]');
  await wait(350);
  brokenAll.push(...(await captureBlindSnapshot(p, 'ww2_homefront', 'beat0_map', meta.shell)));
  await safeClick(p, '[data-route-btn="london"]');
  await wait(120);
  await safeClick(p, '[data-route-btn="southcoast"]');
  await wait(250);

  // Beat 1: Billet & Kindertransport
  await safeClick(p, '[data-step-jump="beat1"]');
  await wait(450);
  brokenAll.push(...(await captureBlindSnapshot(p, 'ww2_homefront', 'beat1_billet', meta.shell)));
  await safeClick(p, '[data-kinder-q1="refugee"]');
  await wait(150);
  await safeClick(p, '[data-kinder-q2="phoney"]');
  await wait(250);

  // Reload check mid-room
  await p.reload({ waitUntil: 'load', timeout: 45000 });
  await waitForShell(p, meta.shell);
  const reloadOk = await p.evaluate(() => /1\/4 LOCKS/.test(document.querySelector('.ww2-shell')?.innerText || '') && !/Welcome to Platform Four/i.test(document.querySelector('.ww2-shell .ww2-speech-text')?.innerText || ''));

  // Beat 2: Blitz (ARP Tool-to-Hazard Board + Morrison check)
  await safeClick(p, '[data-step-jump="beat2"]');
  await wait(450);
  brokenAll.push(...(await captureBlindSnapshot(p, 'ww2_homefront', 'beat2_blitz', meta.shell)));
  for (const id of ['blackout', 'tape', 'stirrup', 'anderson']) {
    await safeClick(p, `[data-blitz-tool="${id}"]`);
    await wait(90);
    await safeClick(p, `[data-blitz-hazard="${id}"]`);
    await wait(120);
  }
  await wait(180);
  await safeClick(p, '[data-morrison-opt="morrison"]');
  await wait(250);

  // Beat 3: Rations (5-parcel Grocer's Coupon Tray + dial 1-2-4-8)
  await safeClick(p, '[data-step-jump="beat3"]');
  await wait(450);
  brokenAll.push(...(await captureBlindSnapshot(p, 'ww2_homefront', 'beat3_rations', meta.shell)));
  for (const [id, tray] of [
    ['egg', 'coupon'],
    ['woolton_veg', 'free'],
    ['butter_bacon', 'coupon'],
    ['cabbage_pie', 'free'],
    ['sugar_tea', 'coupon'],
  ]) {
    await safeClick(p, `[data-ration-pick="${id}"]`);
    await wait(80);
    await safeClick(p, `[data-ration-sort="${tray}"]`);
    await wait(110);
  }
  await wait(150);
  // Dial targets: 1, 2, 4, 8
  const targets = [1, 2, 4, 8];
  for (let idx = 0; idx < 4; idx++) {
    for (let step = 0; step < 12; step++) {
      const cur = await p.evaluate((i) => {
        const el = document.querySelectorAll('.ww2-dial-val, .ww2-ration-dial-val')[i];
        return el ? Number(el.innerText.trim()) : NaN;
      }, idx);
      if (cur === targets[idx]) break;
      await safeClick(p, `[data-ration-dial="${idx}"][data-ration-dir="1"]`, true);
      await wait(60);
    }
  }
  await safeClick(p, '#ww2-test-ration-vault-btn');
  await wait(350);

  // Beat 4: Bletchley Enigma (3 steps + rotors B-R-K)
  await safeClick(p, '[data-step-jump="beat4"]');
  await wait(450);
  brokenAll.push(...(await captureBlindSnapshot(p, 'ww2_homefront', 'beat4_enigma', meta.shell)));
  const b4SubCount = await p.evaluate(() => document.querySelectorAll('[data-b0-switch]').length || 3);
  for (let s = 0; s < 3; s++) {
    await p.evaluate((si) => {
      const sw = document.querySelectorAll('[data-b0-switch]')[si];
      if (sw) sw.click();
    }, s);
    await wait(200);
    if (s === 0) await safeClick(p, '[data-cipher-opt="weather"]', true);
    else if (s === 1) await safeClick(p, '[data-cipher-opt="uboat"]', true);
    else if (s === 2) await safeClick(p, '[data-cipher-opt="thirty"]', true);
    await wait(250);
  }
  // Set rotors B, R, K if visible
  const rotorTargets = ['B', 'R', 'K'];
  for (let idx = 0; idx < 3; idx++) {
    for (let t = 0; t < 26; t++) {
      const cur = await p.evaluate((i) => {
        const el = document.querySelectorAll('.ww2-rotor-letter, .ww2-rotor-val')[i];
        return el ? el.innerText.trim().toUpperCase() : null;
      }, idx);
      if (!cur || cur === rotorTargets[idx]) break;
      await safeClick(p, `[data-rotor-idx="${idx}"][data-rotor-dir="1"]`, true);
      await wait(40);
    }
  }
  await wait(350);

  // Beat 5: VE Day Fact Check + Self-Debrief
  await safeClick(p, '[data-step-jump="beat5"]');
  await wait(450);
  brokenAll.push(...(await captureBlindSnapshot(p, 'ww2_homefront', 'beat5_veday', meta.shell)));
  await safeClick(p, '[data-fc-id="fc1"][data-fc-val="false"]');
  await safeClick(p, '[data-fc-id="fc2"][data-fc-val="true"]');
  await safeClick(p, '[data-fc-id="fc3"][data-fc-val="true"]');
  await wait(350);
  const debrief = await verifyDebriefFlow(
    p,
    meta.shell,
    meta.expectedBridge,
    'Bletchley Park mattered most because breaking Enigma shortened the war in Europe and saved many lives at sea.',
  );
  await p.screenshot({ path: path.join(BLIND_OUT, 'ww2_homefront', 'debrief.png') });

  // Reset check (2-tap confirm if armed)
  await safeClick(p, '#ww2-reset-btn');
  await wait(200);
  const stillHere = await p.$('#ww2-reset-btn');
  if (stillHere) await safeClickEl(stillHere);
  await wait(400);
  const resetOk = await p.evaluate(() => Boolean(document.querySelector('[data-enter-beat0]')));

  await safeClick(p, '[data-enter-beat0]');
  await wait(300);
  const exit = await verifyExitAudioCleanup(p);
  await p.close();

  // Wrong answer / cooldown / guided bypass on beat1
  const cp = await browser.newPage();
  attachLoggers(cp, bag);
  await cp.setViewport({ width: 1280, height: 800 });
  await cp.goto(`${BASE}${meta.url}`, { waitUntil: 'load', timeout: 45000 });
  await waitForShell(cp, meta.shell);
  await cp.evaluate((k) => sessionStorage.removeItem(k), meta.storageKey);
  await cp.reload({ waitUntil: 'load', timeout: 45000 });
  await waitForShell(cp, meta.shell);
  await safeClick(cp, '[data-step-jump="beat1"]');
  await wait(400);
  const wrongBeat1 = async () => { await cp.evaluate(() => { document.querySelector('[data-kinder-q1]:not([data-kinder-q1="refugee"])')?.click(); }); };
  await wrongBeat1();
  await wait(250);
  const cooldownTriggered = await cp.evaluate(() => Boolean(document.querySelector('.hh-er-cooldown-box')));
  await wait(6400);
  const guidedBypassWorked = await clickBypassOrHints(
    cp,
    () =>
      Boolean(
        document.querySelector('.ww2-next-btn[data-step-jump="beat2"]') ||
          document.querySelector('[data-step-jump="beat1"].is-done'),
      ),
    wrongBeat1,
  );
  await cp.close();

  const mobile = await verifyFreshMobile(browser, meta.url, meta.shell, async (mp) => {
    await safeClick(mp, '[data-enter-beat0]');
  });

  const locksText = await p?.isClosed?.() ? null : '';
  return { goldenPath: debrief.debriefRendered, reloadOk, resetOk, cooldownTriggered, guidedBypassWorked, a11y, debrief, exit, mobile, b4SubCount };
}

async function playAmericanWest(browser, bag, brokenAll) {
  const meta = ROOM_META.american_west_gold_rush;
  const p = await browser.newPage();
  attachLoggers(p, bag);
  await p.setViewport({ width: 1280, height: 800 });
  await p.goto(`${BASE}${meta.url}`, { waitUntil: 'load', timeout: 45000 });
  await waitForShell(p, meta.shell);
  await p.evaluate((k) => sessionStorage.removeItem(k), meta.storageKey);
  await p.reload({ waitUntil: 'load', timeout: 45000 });
  await waitForShell(p, meta.shell);

  brokenAll.push(...(await captureBlindSnapshot(p, 'american_west_gold_rush', 'cover', meta.shell)));

  // Act 1
  await safeClick(p, '#awf-skip-to-act1');
  await wait(450);
  brokenAll.push(...(await captureBlindSnapshot(p, 'american_west_gold_rush', 'act1_trail', meta.shell)));
  const a11y = await verifyA11yAndGlossary(p, meta.shell, meta.hasTimer);
  await safeClick(p, '[data-a1-depart="may"]');
  await safeClick(p, '[data-a1-route="trail"]');
  for (const cid of ['oxen', 'food', 'tools']) {
    await safeClick(p, `[data-a1-crate="${cid}"]`);
    await wait(80);
  }
  await safeClick(p, '#awf-a1-launch');
  // Wait for 3-leg wagon roll animation to reach Fort Laramie treaty dilemma AND then finish Leg 3
  let treatyFound = false;
  for (let t = 0; t < 30; t++) {
    await wait(450);
    const done = await p.evaluate(() => /1\/4 LOCKS/.test(document.querySelector('.awf-shell')?.innerText || ''));
    if (done) break;
    if (!treatyFound) {
      const btn = await p.$('[data-a1-treaty="laramie"]');
      if (btn) {
        brokenAll.push(...(await captureBlindSnapshot(p, 'american_west_gold_rush', 'act1_treaty', meta.shell)));
        await safeClick(p, '[data-a1-treaty="laramie"]');
        treatyFound = true;
      }
    }
  }
  await wait(500);

  // Mid-room reload check
  await p.reload({ waitUntil: 'load', timeout: 45000 });
  await waitForShell(p, meta.shell);
  const reloadOk = await p.evaluate(() => /1\/4 LOCKS/.test(document.querySelector('.awf-shell')?.innerText || ''));

  // Act 2: Safe (160 acres, 1874) + 3 Homestead tools
  await safeClick(p, '[data-awf-step="act2"]');
  await wait(450);
  brokenAll.push(...(await captureBlindSnapshot(p, 'american_west_gold_rush', 'act2_plains', meta.shell)));
  for (let t = 0; t < 8; t++) {
    const acre = await p.evaluate(() => [...document.querySelectorAll('.awf-wheel-readout')].map(e => e.innerText.trim()).find(x => /^(40|80|120|160|320|640)\b/.test(x)));
    if (acre && acre.startsWith('160')) break;
    await safeClick(p, '[data-a2-dial="acre:1"]');
    await wait(80);
  }
  for (let t = 0; t < 8; t++) {
    const yrs = await p.evaluate(() => [...document.querySelectorAll('.awf-wheel-readout')].map(e => e.innerText.trim()).find(x => /^18\d\d$/.test(x)));
    if (yrs === '1874') break;
    await safeClick(p, '[data-a2-dial="year:1"]');
    await wait(80);
  }
  await safeClick(p, '#awf-a2-open-safe');
  await wait(500);
  const safeOpened = await p.evaluate(() => Boolean(document.querySelector('[data-a2-tool="sod"]')));
  if (!safeOpened) {
    // Capture screenshot & try clicking safe dial if still locked
    await p.screenshot({ path: path.join(BLIND_OUT, 'american_west_gold_rush', 'act2_debug.png') });
    for (let t = 0; t < 6; t++) {
      await safeClick(p, '[data-a2-dial="acre:1"]', true);
      await wait(80);
      await safeClick(p, '#awf-a2-open-safe', true);
      await wait(450);
      if (await p.evaluate(() => Boolean(document.querySelector('[data-a2-tool="sod"]')))) break;
      await wait(6400);
    }
  }
  for (const [tool, zone] of [['sod', 'shelter'], ['wind', 'water'], ['wire', 'fence']]) {
    await safeClick(p, `[data-a2-tool="${tool}"]`, true);
    await wait(120);
    await safeClick(p, `[data-a2-zone="${zone}"]`, true);
    await wait(180);
  }
  await wait(450);

  // Act 3: Black Hills dominoes ('treaty','gold','refuse','battle') + Red Horse image inspection
  await safeClick(p, '[data-awf-step="act3"]');
  await wait(450);
  brokenAll.push(...(await captureBlindSnapshot(p, 'american_west_gold_rush', 'act3_pahasaapa', meta.shell)));
  for (const tid of ['treaty', 'gold', 'refuse', 'battle']) {
    const tile = await p.$(`[data-a3-tile="${tid}"]`);
    if (tile) await safeClickEl(tile);
    await wait(120);
  }
  await safeClick(p, '#awf-a3-tip');
  await wait(500);
  brokenAll.push(...(await captureBlindSnapshot(p, 'american_west_gold_rush', 'act3_redhorse', meta.shell)));
  await safeClick(p, '[data-a3-inspect="horseshoes"]');
  await wait(250);
  await safeClick(p, '[data-a3-inspect="warriors"]');
  await wait(400);

  // Act 4: 4 plates stamped (buffalo, range, assim, force)
  await safeClick(p, '[data-awf-step="act4"]');
  await wait(450);
  brokenAll.push(...(await captureBlindSnapshot(p, 'american_west_gold_rush', 'act4_press', meta.shell)));
  const stampOrder = ['buffalo', 'range', 'assim', 'force'];
  for (let i = 0; i < stampOrder.length; i++) {
    await p.evaluate((idx) => {
      const plates = [...document.querySelectorAll('[data-a4-plate]')];
      if (plates[idx]) plates[idx].click();
    }, i);
    await wait(200);
    const sb = await p.$(`[data-a4-stamp="${stampOrder[i]}"]`);
    if (sb) await sb.click();
    await wait(250);
  }
  await wait(400);

  // Finale → Self-Debrief
  await safeClick(p, '[data-awf-step="finale"]');
  await wait(450);
  for (let k = 0; k < 5; k++) {
    const hasD = await p.evaluate(() => Boolean(document.querySelector('.hh-er-debrief-shell')));
    if (hasD) break;
    await safeClick(p, '#awf-cinema-next', true);
    await wait(350);
  }
  const debrief = await verifyDebriefFlow(
    p,
    meta.shell,
    meta.expectedBridge,
    'Red Horse’s 1881 ledger drawings are highly useful because they preserve a Lakota eyewitness account of Little Bighorn, countering US press bias.',
  );
  await p.screenshot({ path: path.join(BLIND_OUT, 'american_west_gold_rush', 'debrief.png') });

  // Reset check
  await safeClick(p, '#awf-reset-btn', true);
  await wait(400);
  const resetOk = await p.evaluate((k) => !sessionStorage.getItem(k) && Boolean(document.querySelector('#awf-skip-to-act1')), meta.storageKey);

  await safeClick(p, '#awf-skip-to-act1');
  await wait(300);
  const exit = await verifyExitAudioCleanup(p);
  await p.close();

  // Wrong answer / cooldown / guided bypass on Act 1
  const cp = await browser.newPage();
  attachLoggers(cp, bag);
  await cp.setViewport({ width: 1280, height: 800 });
  await cp.goto(`${BASE}${meta.url}`, { waitUntil: 'load', timeout: 45000 });
  await waitForShell(cp, meta.shell);
  await cp.evaluate((k) => sessionStorage.removeItem(k), meta.storageKey);
  await cp.reload({ waitUntil: 'load', timeout: 45000 });
  await waitForShell(cp, meta.shell);
  await safeClick(cp, '#awf-skip-to-act1');
  await wait(400);
  await safeClick(cp, '[data-a1-depart="march"]');
  await safeClick(cp, '[data-a1-route="hastings"]');
  await safeClick(cp, '[data-a1-crate="piano"]');
  await safeClick(cp, '#awf-a1-launch');
  await wait(300);
  const cooldownTriggered = await cp.evaluate(() => Boolean(document.querySelector('.hh-er-cooldown-box')));
  await wait(6400);
  const guidedBypassWorked = await clickBypassOrHints(
    cp,
    () => /1\/4 LOCKS/.test(document.querySelector('.awf-shell')?.innerText || ''),
    async () => {
      await safeClick(cp, '#awf-a1-launch', true);
    },
  );
  await cp.close();

  const mobile = await verifyFreshMobile(browser, meta.url, meta.shell, async (mp) => {
    await safeClick(mp, '#awf-skip-to-act1');
  });

  return { goldenPath: debrief.debriefRendered, treatyFound, reloadOk, resetOk, cooldownTriggered, guidedBypassWorked, a11y, debrief, exit, mobile };
}

async function playDomesday(browser, bag, brokenAll) {
  const meta = ROOM_META.domesday_stubitone;
  const p = await browser.newPage();
  attachLoggers(p, bag);
  await p.setViewport({ width: 1280, height: 800 });
  await p.goto(`${BASE}${meta.url}`, { waitUntil: 'load', timeout: 45000 });
  await waitForShell(p, meta.shell);
  await p.evaluate((k) => sessionStorage.removeItem(k), meta.storageKey);
  await p.reload({ waitUntil: 'load', timeout: 45000 });
  await waitForShell(p, meta.shell);

  brokenAll.push(...(await captureBlindSnapshot(p, 'domesday_stubitone', 'cover', meta.shell)));
  const dualOk = await checkDualStageSwitch(p, '[data-set-stage-mode="gcse"]', meta.shell, 'GCSE|AO1');
  await safeClick(p, '[data-set-stage-mode="ks3"]');
  await wait(250);

  // Beat 0: Charter Desk + 2 map pins
  await safeClick(p, '#dst-btn-start-adventure');
  await wait(500);
  brokenAll.push(...(await captureBlindSnapshot(p, 'domesday_stubitone', 'beat0_solent', meta.shell)));
  const a11y = await verifyA11yAndGlossary(p, meta.shell, meta.hasTimer);
  await safeClick(p, '[data-charter-slip="slip_anachronism"]');
  await wait(250);
  await safeClick(p, '[data-pick-pin="gosport"]');
  await wait(120);
  await safeClick(p, '[data-pick-pin="fareham"]');
  await wait(250);

  // Beat 1: Fareham vault (5, 13, 10) + Servi quiz
  await safeClick(p, '[data-goto-step="beat1"]');
  await wait(450);
  brokenAll.push(...(await captureBlindSnapshot(p, 'domesday_stubitone', 'beat1_fareham', meta.shell)));
  for (const spot of ['mills', 'pigs', 'church_meadow']) {
    await safeClick(p, `[data-b1-spot="${spot}"]`, true);
    await wait(100);
  }
  const vTargets = [5, 13, 10];
  for (let i = 0; i < 3; i++) {
    for (let t = 0; t < 20; t++) {
      const cur = await p.evaluate((idx) => {
        const el = document.querySelectorAll('.dst-vault-val, .dst-dial-val')[idx];
        return el ? Number(el.innerText.trim()) : NaN;
      }, i);
      if (cur === vTargets[i]) break;
      await safeClick(p, `[data-vault-dial="${i}"][data-vault-dir="1"]`, true);
      await wait(45);
    }
  }
  await safeClick(p, '#dst-btn-test-vault', true);
  await wait(300);
  await safeClick(p, '#dst-btn-open-servi', true);
  await wait(300);
  await safeClick(p, '[data-servi-quiz="mills_servi"]', true);
  await wait(300);

  // Mid-room reload check
  await p.reload({ waitUntil: 'load', timeout: 45000 });
  await waitForShell(p, meta.shell);
  const reloadOk = await p.evaluate(() => {
    const t = document.querySelector('.dst-shell')?.innerText || '';
    return /2\/4 LOCKS|1\/4 LOCKS/.test(t) && !/Welcome to 1086!/i.test(t);
  });

  // Beat 2: 1066 Wipeout (3 missions)
  await safeClick(p, '[data-goto-step="beat2"]');
  await wait(450);
  brokenAll.push(...(await captureBlindSnapshot(p, 'domesday_stubitone', 'beat2_wipeout', meta.shell)));
  await safeClick(p, '[data-b2-m1="zero"]', true);
  await wait(250);
  await p.evaluate(() => {
    const tab = document.querySelectorAll('[data-b2-step]')[1];
    if (tab) tab.click();
  });
  await wait(200);
  await safeClick(p, '.solent-manor-node[data-manor-id="titchfield"]', true);
  await wait(250);
  await p.evaluate(() => {
    const tab = document.querySelectorAll('[data-b2-step]')[2];
    if (tab) tab.click();
  });
  await wait(200);
  await safeClick(p, '[data-b2-m3="army"]', true);
  await wait(250);

  // Beat 3: Royal Courtroom
  await safeClick(p, '[data-goto-step="beat3"]');
  await wait(450);
  brokenAll.push(...(await captureBlindSnapshot(p, 'domesday_stubitone', 'beat3_trial', meta.shell)));
  await safeClick(p, '[data-pick-vikings="keep20"]', true);
  await safeClick(p, '[data-pick-bishop="shame20"]', true);
  await safeClick(p, '#dst-btn-slam-gavel', true);
  await wait(350);

  // Beat 4: Edith's Hut #3
  await safeClick(p, '[data-goto-step="beat4"]');
  await wait(450);
  brokenAll.push(...(await captureBlindSnapshot(p, 'domesday_stubitone', 'beat4_hut', meta.shell)));
  await p.evaluate(() => {
    document.querySelectorAll('[data-b4-spot]').forEach((el) => el.click());
  });
  await wait(250);
  await safeClick(p, '[data-hut-quiz="about45"]', true);
  await wait(300);

  // Beat 5: Great Domesday Folio 46v Latin (targetIdx 1, 3, 5)
  await safeClick(p, '[data-goto-step="beat5"]');
  await wait(450);
  brokenAll.push(...(await captureBlindSnapshot(p, 'domesday_stubitone', 'beat5_latin', meta.shell)));
  for (const idx of [1, 3, 5]) {
    await safeClick(p, `[data-chunk-idx="${idx}"]`, true);
    await wait(250);
  }
  await wait(300);

  // Beat 6: Final 3 Stamps → Self-Debrief
  await safeClick(p, '[data-goto-step="beat6"]');
  await wait(450);
  brokenAll.push(...(await captureBlindSnapshot(p, 'domesday_stubitone', 'beat6_stamps', meta.shell)));
  await safeClick(p, '[data-stamp-id="st1"][data-stamp-val="true"]');
  await safeClick(p, '[data-stamp-id="st2"][data-stamp-val="false"]');
  await safeClick(p, '[data-stamp-id="st3"][data-stamp-val="true"]');
  await wait(450);
  const debrief = await verifyDebriefFlow(
    p,
    meta.shell,
    meta.expectedBridge,
    'The 1086 Domesday Book gave William total financial and military control because it recorded exactly who owned land and what tax each manor owed.',
  );
  await p.screenshot({ path: path.join(BLIND_OUT, 'domesday_stubitone', 'debrief.png') });

  // Exit check
  const exit = await verifyExitAudioCleanup(p);
  await p.close();

  // Wrong answer / cooldown / guided bypass on Beat 0
  const cp = await browser.newPage();
  attachLoggers(cp, bag);
  await cp.setViewport({ width: 1280, height: 800 });
  await cp.goto(`${BASE}${meta.url}`, { waitUntil: 'load', timeout: 45000 });
  await waitForShell(cp, meta.shell);
  await cp.evaluate((k) => sessionStorage.removeItem(k), meta.storageKey);
  await cp.reload({ waitUntil: 'load', timeout: 45000 });
  await waitForShell(cp, meta.shell);
  await safeClick(cp, '#dst-btn-start-adventure');
  await wait(400);
  await safeClick(cp, '[data-charter-slip="slip_trigger"]');
  await wait(300);
  const cooldownTriggered = await cp.evaluate(() => Boolean(document.querySelector('.hh-er-cooldown-box')));
  const guidedBypassWorked = await clickBypassOrHints(cp, () => Boolean(document.querySelector('[data-goto-step="beat0"].is-done') || /1\/4 LOCKS/.test(document.querySelector('.dst-shell')?.innerText || '')), async () => { await safeClick(cp, '[data-charter-slip="slip_trigger"]', true); });
  await cp.close();

  const mobile = await verifyFreshMobile(browser, meta.url, meta.shell, async (mp) => {
    await safeClick(mp, '#dst-btn-start-adventure');
  });

  return { goldenPath: debrief.debriefRendered, reloadOk, dualOk, cooldownTriggered, guidedBypassWorked, a11y, debrief, exit, mobile };
}

async function playQuacks(browser, bag, brokenAll) {
  const meta = ROOM_META.quacks;
  const p = await browser.newPage();
  attachLoggers(p, bag);
  await p.setViewport({ width: 1280, height: 800 });
  await p.goto(`${BASE}${meta.url}`, { waitUntil: 'load', timeout: 45000 });
  await waitForShell(p, meta.shell);
  await p.evaluate((k) => sessionStorage.removeItem(k), meta.storageKey);
  await p.reload({ waitUntil: 'load', timeout: 45000 });
  await waitForShell(p, meta.shell);

  brokenAll.push(...(await captureBlindSnapshot(p, 'quacks', 'cover', meta.shell)));
  await safeClick(p, '#qac-start-btn');
  await wait(450);

  // Room 1: 1348 Forgery Ledger (Verbal)
  brokenAll.push(...(await captureBlindSnapshot(p, 'quacks', 'room1', meta.shell)));
  const a11y = await verifyA11yAndGlossary(p, meta.shell, meta.hasTimer);
  for (const id of ['penicillin', 'microscope', 'nhs']) {
    await safeClick(p, `[data-qac-r1-phrase="${id}"]`);
    await wait(90);
  }
  await wait(250);
  await safeClick(p, '[data-qac-continue="room2"]');
  await wait(450);

  // Room 2: Interactive Harvey 1628 & Vesalius 1543 Plates + Circulatory Valve Rig
  brokenAll.push(...(await captureBlindSnapshot(p, 'quacks', 'room2', meta.shell)));
  await safeClick(p, '[data-qac-r2-pin="H"]');
  await wait(80);
  await safeClick(p, '[data-qac-r2-plate="vesalius"]');
  await wait(120);
  await safeClick(p, '[data-qac-r2-pin="septum"]');
  await wait(80);
  const valveClicks = { septum: 1, veins: 2, engine: 2 };
  for (const [vid, nClicks] of Object.entries(valveClicks)) {
    for (let k = 0; k < nClicks; k += 1) {
      await safeClick(p, `[data-qac-r2-valve="${vid}"]`);
      await wait(70);
    }
  }
  await safeClick(p, '#qac-r2-test');
  await wait(250);
  await safeClick(p, '[data-qac-continue="room3"]');
  await wait(450);

  // Room 3: John Snow 1854 Map (Cartographic / Alibi)
  brokenAll.push(...(await captureBlindSnapshot(p, 'quacks', 'room3', meta.shell)));
  await safeClick(p, '[data-qac-r3-witness="widow"]');
  await wait(120);
  await safeClick(p, '[data-qac-r3-pump="broad"]');
  await wait(120);
  await safeClick(p, '[data-qac-r3-pull="broad"]');
  await wait(250);

  // Reload check mid-room (Room 3 solved)
  await p.reload({ waitUntil: 'load', timeout: 45000 });
  await waitForShell(p, meta.shell);
  const reloadOk = await p.evaluate(() => /Room 3 of 6/.test(document.querySelector('.qac-shell')?.innerText || '') && Boolean(document.querySelector('[data-qac-continue="room4"]')));

  await safeClick(p, '[data-qac-continue="room4"]');
  await wait(450);

  // Room 4: Victorian Ward Voices (Audio Witness Matching)
  brokenAll.push(...(await captureBlindSnapshot(p, 'quacks', 'room4', meta.shell)));
  for (const pair of ['a:nightingale', 'b:lister', 'c:pasteur']) {
    await safeClick(p, `[data-qac-r4-assign="${pair}"]`);
    await wait(90);
  }
  await safeClick(p, '#qac-r4-check');
  await wait(300);
  await safeClick(p, '[data-qac-continue="room5"]');
  await wait(450);

  // Room 5: 1917 RAMC Chain + Tactile Supply-Bay Drops
  brokenAll.push(...(await captureBlindSnapshot(p, 'quacks', 'room5', meta.shell)));
  for (const st of ['rap', 'ads', 'ccs', 'base']) {
    await safeClick(p, `[data-qac-r5-station="${st}"]`);
    await wait(80);
  }
  for (const [tool, bay] of [['splint', 'rap'], ['blood', 'ccs'], ['xray', 'base']]) {
    await safeClick(p, `[data-qac-r5-pick="${tool}"]`);
    await wait(80);
    await safeClick(p, `[data-qac-r5-bay="${bay}"]`);
    await wait(90);
  }
  await wait(280);
  await safeClick(p, '[data-qac-continue="room6"]');
  await wait(450);

  // Room 6: Golden Idol Narrative Board + Cooldown on wrong submit
  brokenAll.push(...(await captureBlindSnapshot(p, 'quacks', 'room6', meta.shell)));
  for (const [idx, tok] of ['galen', 'laissez', 'funding', 'bevan'].entries()) {
    await safeClick(p, `[data-qac-r6-slot="${idx}"]`);
    await safeClick(p, `[data-qac-r6-token="${tok}"]`);
    await wait(70);
  }
  await safeClick(p, '#qac-r6-submit');
  await wait(250);
  const cooldownTriggered = await p.evaluate(() => Boolean(document.querySelector('.hh-er-cooldown-box')));
  await wait(5400);
  await safeClick(p, '[data-qac-r6-slot="0"]');
  await safeClick(p, '[data-qac-r6-token="fleming"]');
  await safeClick(p, '[data-qac-r6-slot="1"]');
  await safeClick(p, '[data-qac-r6-token="florey_chain"]');
  await safeClick(p, '#qac-r6-submit');
  await wait(350);
  await safeClick(p, '[data-qac-continue="debrief"]');
  await wait(450);

  const debrief = await verifyDebriefFlow(
    p,
    meta.shell,
    meta.expectedBridge,
    'After 1850, Germ Theory proved what caused disease, while governments funded clean water, mass-produced penicillin, and the NHS.',
  );
  await p.screenshot({ path: path.join(BLIND_OUT, 'quacks', 'debrief.png') });

  // Reset check
  await safeClick(p, '#qac-replay-btn');
  await wait(350);
  const resetOk = await p.evaluate((k) => !sessionStorage.getItem(k) && Boolean(document.querySelector('#qac-start-btn')), meta.storageKey);
  await safeClick(p, '#qac-start-btn');
  await wait(250);
  const exit = await verifyExitAudioCleanup(p);
  await p.close();

  // Collapsed Clue Drawer -> Tier 3 Guided Solve Bypass on Room 6
  const cp = await browser.newPage();
  attachLoggers(cp, bag);
  await cp.setViewport({ width: 1280, height: 800 });
  await cp.goto(`${BASE}${meta.url}?preview=1&room=6`, { waitUntil: 'load', timeout: 45000 });
  await waitForShell(cp, meta.shell);
  await safeClick(cp, '[data-qac-toggle-clue]');
  await wait(200);
  const guidedBypassWorked = await clickBypassOrHints(
    cp,
    () => Boolean(document.querySelector('[data-qac-continue="debrief"]')),
    async () => {
      for (const [idx, tok] of ['galen', 'laissez', 'funding', 'bevan'].entries()) {
        await safeClick(cp, `[data-qac-r6-slot="${idx}"]`, true);
        await safeClick(cp, `[data-qac-r6-token="${tok}"]`, true);
      }
      await safeClick(cp, '#qac-r6-submit', true);
      await wait(5400);
    },
  );
  await cp.close();

  const mobile = await verifyFreshMobile(browser, meta.url, meta.shell, async (mp) => {
    await safeClick(mp, '#qac-start-btn');
  });

  return { goldenPath: debrief.debriefRendered, reloadOk, resetOk, cooldownTriggered, guidedBypassWorked, a11y, debrief, exit, mobile };
}

async function playWeimar(browser, bag, brokenAll) {
  const meta = ROOM_META.weimar_desk;
  const p = await browser.newPage();
  attachLoggers(p, bag);
  await p.setViewport({ width: 1280, height: 800 });
  await p.goto(`${BASE}${meta.url}`, { waitUntil: 'load', timeout: 45000 });
  await waitForShell(p, meta.shell);
  await p.evaluate((k) => sessionStorage.removeItem(k), meta.storageKey);
  await p.reload({ waitUntil: 'load', timeout: 45000 });
  await waitForShell(p, meta.shell);

  brokenAll.push(...(await captureBlindSnapshot(p, 'weimar_desk', 'cover', meta.shell)));

  // Structural weakness (Step 2B) indices per dossier:
  // 0 (kapp): 1, 1 (ruhr): 2, 2 (munich): 0, 3 (golden): 1, 4 (intrigue): 2
  const factorIdx = [1, 2, 0, 1, 2];

  await p.evaluate(() => {
    const btn = [...document.querySelectorAll('.wcd-shell button')].find((b) => /skip|kapp|crisis 1/i.test(b.innerText));
    if (btn) btn.click();
  });
  await wait(500);
  const a11y = await verifyA11yAndGlossary(p, meta.shell, meta.hasTimer);
  let reloadOk = false;

  for (let d = 0; d < 5; d++) {
    brokenAll.push(...(await captureBlindSnapshot(p, 'weimar_desk', `crisis${d + 1}`, meta.shell)));
    await p.evaluate(() => document.querySelector('.wcd-shell [data-loupe-spot]')?.click());
    await wait(120);
    if (d === 0) {
      for (const sw of ['power', 'water', 'trams']) {
        await safeClick(p, `[data-wcd-switch="${sw}"]`);
        await wait(70);
      }
    } else if (d === 1) {
      for (const tok of ['end_strike', 'rentenmark', 'reichsmark']) {
        await safeClick(p, `[data-wcd-ruhr-tok="${tok}"]`);
        await wait(70);
      }
    } else if (d === 2) {
      for (const st of ['c1:verified', 'c2:myth', 'c3:verified', 'c4:verified']) {
        await safeClick(p, `[data-wcd-stamp="${st}"]`);
        await wait(70);
      }
    } else if (d === 3) {
      for (const v of ['t1:surface', 't2:volcano', 't3:surface', 't4:volcano', 't5:surface']) {
        await safeClick(p, `[data-wcd-volcano="${v}"]`);
        await wait(70);
      }
    } else if (d === 4) {
      await safeClick(p, '[data-wcd-party="nsdap"]');
      await wait(80);
      await safeClick(p, '[data-wcd-policy="0"]');
      await wait(80);
    }
    await safeClick(p, `[data-wcd-factor="${factorIdx[d]}"]`);
    await wait(100);
    await safeClick(p, '#wcd-submit-btn');
    await wait(300);
    if (d === 1) {
      await p.reload({ waitUntil: 'load', timeout: 45000 });
      await waitForShell(p, meta.shell);
      reloadOk = await p.evaluate(() => /2\/5 LOCKS|1\/5 LOCKS/.test(document.querySelector('.wcd-shell')?.innerText || ''));
    }
    const nb = await p.$('#wcd-next-btn');
    if (nb) { await nb.click(); await wait(350); }
  }
  for (let k = 0; k < 4; k++) {
    const hasD = await p.evaluate(() => Boolean(document.querySelector('.hh-er-debrief-shell')));
    if (hasD) break;
    await p.evaluate(() => {
      const btn = document.querySelector('#wcd-open-summary-btn') || [...document.querySelectorAll('.wcd-shell button')].find((b) => /report|summary|debrief|next scene/i.test(b.innerText));
      if (btn) btn.click();
    });
    await wait(350);
  }
  const debrief = await verifyDebriefFlow(
    p,
    meta.shell,
    meta.expectedBridge,
    'In 1923 Stresemann stabilised the currency with the Rentenmark and workers backed democracy, whereas in 1933 six million unemployed and Article 48 decrees let elites hand power to Hitler.',
  );
  await p.screenshot({ path: path.join(BLIND_OUT, 'weimar_desk', 'debrief.png') });

  const rst = await p.$('#wcd-replay-btn');
  let resetOk = false;
  if (rst) { await safeClickEl(rst); await wait(400); resetOk = await p.evaluate((k) => !sessionStorage.getItem(k), meta.storageKey); }
  const exit = await verifyExitAudioCleanup(p);
  await p.close();

  // Wrong answer / cooldown / guided bypass on Crisis 1
  const cp = await browser.newPage();
  attachLoggers(cp, bag);
  await cp.setViewport({ width: 1280, height: 800 });
  await cp.goto(`${BASE}${meta.url}`, { waitUntil: 'load', timeout: 45000 });
  await waitForShell(cp, meta.shell);
  await cp.evaluate((k) => sessionStorage.removeItem(k), meta.storageKey);
  await cp.reload({ waitUntil: 'load', timeout: 45000 });
  await waitForShell(cp, meta.shell);
  await cp.evaluate(() => {
    const btn = [...document.querySelectorAll('.wcd-shell button')].find((b) => /skip|kapp|crisis 1/i.test(b.innerText));
    if (btn) btn.click();
  });
  await wait(400);
  await cp.evaluate(() => document.querySelector('.wcd-shell [data-loupe-spot]')?.click());
  await safeClick(cp, '[data-wcd-switch="army"]');
  await safeClick(cp, '[data-wcd-factor="1"]');
  await safeClick(cp, '#wcd-submit-btn');
  await wait(300);
  const cooldownTriggered = await cp.evaluate(() => Boolean(document.querySelector('.hh-er-cooldown-box')));
  const guidedBypassWorked = await clickBypassOrHints(
    cp,
    () => /1\/5 LOCKS/.test(document.querySelector('.wcd-shell')?.innerText || ''),
    async () => {
      await cp.evaluate(() => {
        const sw = document.querySelector('[data-wcd-switch="army"]');
        if (sw && sw.getAttribute('aria-pressed') !== 'true') sw.click();
      });
      await safeClick(cp, '[data-wcd-factor="1"]', true);
      await safeClick(cp, '#wcd-submit-btn', true);
    },
  );
  await cp.close();

  const mobile = await verifyFreshMobile(browser, meta.url, meta.shell, async (mp) => {
    await mp.evaluate(() => {
      const btn = [...document.querySelectorAll('.wcd-shell button')].find((b) => /skip|kapp|crisis 1/i.test(b.innerText));
      if (btn) btn.click();
    });
  });

  return { goldenPath: debrief.debriefRendered, reloadOk, resetOk, cooldownTriggered, guidedBypassWorked, a11y, debrief, exit, mobile };
}

async function playMustFarm(browser, bag, brokenAll) {
  const meta = ROOM_META.ks2_must_farm_lab;
  const p = await browser.newPage();
  attachLoggers(p, bag);
  await p.setViewport({ width: 1280, height: 800 });
  await p.goto(`${BASE}${meta.url}`, { waitUntil: 'load', timeout: 45000 });
  await waitForShell(p, meta.shell);
  await p.evaluate((k) => sessionStorage.removeItem(k), meta.storageKey);
  await p.reload({ waitUntil: 'load', timeout: 45000 });
  await waitForShell(p, meta.shell);

  brokenAll.push(...(await captureBlindSnapshot(p, 'ks2_must_farm_lab', 'cover', meta.shell)));
  await safeClick(p, '[data-step-go="stage1"]');
  await wait(450);
  brokenAll.push(...(await captureBlindSnapshot(p, 'ks2_must_farm_lab', 'stage1', meta.shell)));
  const a11y = await verifyA11yAndGlossary(p, meta.shell, meta.hasTimer);
  for (const z of ['thatch', 'rafters', 'wattle', 'silt']) {
    await safeClick(p, `[data-zone-pick="${z}"]`);
    await wait(120);
  }
  await safeClick(p, '[data-s1-check="correct"]');
  await wait(250);

  // Stage 2: 4-Layer Stratigraphy Stacker + Dry soil
  await safeClick(p, '[data-step-go="stage2"]');
  await wait(450);
  brokenAll.push(...(await captureBlindSnapshot(p, 'ks2_must_farm_lab', 'stage2', meta.shell)));
  for (const lid of ['fire', 'silt', 'peat', 'dig']) {
    await safeClick(p, `[data-strata-pick="${lid}"]`);
    await wait(90);
  }
  await safeClick(p, '#mf-check-strata-btn');
  await wait(220);
  await safeClick(p, '[data-soil-mode="dry"]');
  await wait(250);

  // Reload check
  await p.reload({ waitUntil: 'load', timeout: 45000 });
  await waitForShell(p, meta.shell);
  const reloadOk = await p.evaluate(() => /1\/4 LOCKS|2\/4 LOCKS/.test(document.querySelector('.ks2lab-shell')?.innerText || ''));

  // Stage 3: Dig all 6 tiles + 4-find Preservation Sort
  await safeClick(p, '[data-step-go="stage3"]');
  await wait(450);
  brokenAll.push(...(await captureBlindSnapshot(p, 'ks2_must_farm_lab', 'stage3', meta.shell)));
  const tiles = await p.evaluate(() => [...document.querySelectorAll('[data-dig-tile]')].map((b) => b.getAttribute('data-dig-tile')));
  for (const t of tiles) {
    await safeClick(p, `[data-dig-tile="${t}"]`);
    await wait(90);
  }
  for (const bucket of ['wet_only', 'dry_ok', 'wet_only', 'dry_ok']) {
    await safeClick(p, `[data-pres-sort="${bucket}"]`);
    await wait(120);
  }

  // Stage 4: Trade sorter
  await safeClick(p, '[data-step-go="stage4"]');
  await wait(450);
  brokenAll.push(...(await captureBlindSnapshot(p, 'ks2_must_farm_lab', 'stage4', meta.shell)));
  const tradeSeq = ['local', 'overseas', 'local', 'overseas', 'local', 'overseas'];
  for (const bucket of tradeSeq) {
    const btn = await p.$(`[data-sort-bucket="${bucket}"]`);
    if (btn) await btn.click();
    await wait(180);
  }

  // Stage 5: 4 Report questions → Self-Debrief
  await safeClick(p, '[data-step-go="stage5"]');
  await wait(450);
  brokenAll.push(...(await captureBlindSnapshot(p, 'ks2_must_farm_lab', 'stage5', meta.shell)));
  await safeClick(p, '[data-report-q="rq1"][data-report-opt="a"]');
  await safeClick(p, '[data-report-q="rq2"][data-report-opt="b"]');
  await safeClick(p, '[data-report-q="rq3"][data-report-opt="a"]');
  await safeClick(p, '[data-report-q="rq4"][data-report-opt="b"]');
  await wait(400);
  const debrief = await verifyDebriefFlow(
    p,
    meta.shell,
    meta.expectedBridge,
    'The wet mud locked out air so wood, cloth, and porridge did not rot away.',
  );
  await p.screenshot({ path: path.join(BLIND_OUT, 'ks2_must_farm_lab', 'debrief.png') });

  const exit = await verifyExitAudioCleanup(p);
  await p.close();

  // Wrong answer / cooldown / guided bypass on stage1
  const cp = await browser.newPage();
  attachLoggers(cp, bag);
  await cp.setViewport({ width: 1280, height: 800 });
  await cp.goto(`${BASE}${meta.url}`, { waitUntil: 'load', timeout: 45000 });
  await waitForShell(cp, meta.shell);
  await cp.evaluate((k) => sessionStorage.removeItem(k), meta.storageKey);
  await cp.reload({ waitUntil: 'load', timeout: 45000 });
  await waitForShell(cp, meta.shell);
  await safeClick(cp, '[data-step-go="stage1"]');
  await wait(400);
  await safeClick(cp, '[data-s1-check="wrong"]');
  await wait(250);
  const cooldownTriggered = await cp.evaluate(() => Boolean(document.querySelector('.hh-er-cooldown-box')));
  const guidedBypassWorked = await clickBypassOrHints(cp, () => /1\/4 LOCKS/.test(document.querySelector('.ks2lab-shell')?.innerText || ''), async () => { await safeClick(cp, '[data-s1-check="wrong"]', true); await safeClick(cp, '[data-conserve-id="crate"]', true); });
  await cp.close();

  const mobile = await verifyFreshMobile(browser, meta.url, meta.shell, async (mp) => {
    await mp.evaluate(() => document.querySelector('[data-step-go="stage1"]')?.click());
  });

  return { goldenPath: debrief.debriefRendered, reloadOk, cooldownTriggered, guidedBypassWorked, a11y, debrief, exit, mobile };
}

async function playVindolanda(browser, bag, brokenAll) {
  const meta = ROOM_META.ks2_vindolanda_lab;
  const p = await browser.newPage();
  attachLoggers(p, bag);
  await p.setViewport({ width: 1280, height: 800 });
  await p.goto(`${BASE}${meta.url}`, { waitUntil: 'load', timeout: 45000 });
  await waitForShell(p, meta.shell);
  await p.evaluate((k) => sessionStorage.removeItem(k), meta.storageKey);
  await p.reload({ waitUntil: 'load', timeout: 45000 });
  await waitForShell(p, meta.shell);

  brokenAll.push(...(await captureBlindSnapshot(p, 'ks2_vindolanda_lab', 'cover', meta.shell)));
  await safeClick(p, '[data-step-go="stage1"]');
  await wait(450);
  brokenAll.push(...(await captureBlindSnapshot(p, 'ks2_vindolanda_lab', 'stage1', meta.shell)));
  const a11y = await verifyA11yAndGlossary(p, meta.shell, meta.hasTimer);
  for (const z of ['principia', 'granary', 'bathhouse', 'ditch']) {
    await safeClick(p, `[data-fort-zone="${z}"]`);
    await wait(120);
  }
  await safeClick(p, '[data-s1-check="correct"]');
  await wait(250);

  // Stage 2: Split Birch-Wood Letter Reassembly + Handwriting Detective
  await safeClick(p, '[data-step-go="stage2"]');
  await wait(450);
  brokenAll.push(...(await captureBlindSnapshot(p, 'ks2_vindolanda_lab', 'stage2', meta.shell)));
  for (const sid of ['greeting', 'date', 'warm', 'hand']) {
    await safeClick(p, `[data-strip-pick="${sid}"]`);
    await wait(90);
  }
  await safeClick(p, '#vin-check-tablet-btn');
  await wait(220);
  await safeClick(p, '[data-hand-pick="hand"]');
  await wait(250);

  // Reload check
  await p.reload({ waitUntil: 'load', timeout: 45000 });
  await waitForShell(p, meta.shell);
  const reloadOk = await p.evaluate(() => /1\/4 LOCKS|2\/4 LOCKS/.test(document.querySelector('.ks2lab-shell')?.innerText || ''));

  // Stage 3: 4-Slot Supply Crate (4 authentic, leave 2 decoys out)
  await safeClick(p, '[data-step-go="stage3"]');
  await wait(450);
  brokenAll.push(...(await captureBlindSnapshot(p, 'ks2_vindolanda_lab', 'stage3', meta.shell)));
  for (const k of ['socks', 'sandals', 'underpants', 'pepper']) {
    await safeClick(p, `[data-kit-pick="${k}"]`);
    await wait(100);
  }
  await safeClick(p, '#vin-seal-crate-btn');
  await wait(220);

  // Stage 4: Match frontier profiles
  await safeClick(p, '[data-step-go="stage4"]');
  await wait(450);
  brokenAll.push(...(await captureBlindSnapshot(p, 'ks2_vindolanda_lab', 'stage4', meta.shell)));
  const origins = await p.evaluate(() => [...document.querySelectorAll('[data-match-origin]')].map((b) => b.getAttribute('data-match-origin')));
  for (let step = 0; step < 6; step++) {
    const txt = await p.evaluate(() => document.querySelector('.ks2lab-shell .ks2lab-detail-card, .ks2lab-shell .ks2lab-panel-card')?.innerText || '');
    const pick = /Batav/i.test(txt) ? 'europe' : /Hamian|Syria/i.test(txt) ? 'syria' : /Aurelian|Moors|Africa|Mauretania/i.test(txt) ? 'africa' : /Regina|Barates|Catuvellauni|Britain/i.test(txt) ? 'britain' : origins[step % origins.length];
    const b = await p.$(`[data-match-origin="${pick}"]`);
    if (b) { await b.click(); await wait(200); }
    else break;
  }

  // Stage 5: Dispatch Qs → Self-Debrief
  await safeClick(p, '[data-step-go="stage5"]');
  await wait(450);
  brokenAll.push(...(await captureBlindSnapshot(p, 'ks2_vindolanda_lab', 'stage5', meta.shell)));
  await safeClick(p, '[data-dispatch-q="dq1"][data-dispatch-opt="a"]');
  await safeClick(p, '[data-dispatch-q="dq2"][data-dispatch-opt="b"]');
  await safeClick(p, '[data-dispatch-q="dq3"][data-dispatch-opt="a"]');
  await safeClick(p, '[data-dispatch-q="dq4"][data-dispatch-opt="b"]');
  await wait(400);
  const debrief = await verifyDebriefFlow(
    p,
    meta.shell,
    meta.expectedBridge,
    'Claudia Severa’s wooden letter proves ordinary families lived warmly on the Roman frontier.',
  );
  await p.screenshot({ path: path.join(BLIND_OUT, 'ks2_vindolanda_lab', 'debrief.png') });

  const exit = await verifyExitAudioCleanup(p);
  await p.close();

  // Wrong answer / cooldown / guided bypass
  const cp = await browser.newPage();
  attachLoggers(cp, bag);
  await cp.setViewport({ width: 1280, height: 800 });
  await cp.goto(`${BASE}${meta.url}`, { waitUntil: 'load', timeout: 45000 });
  await waitForShell(cp, meta.shell);
  await cp.evaluate((k) => sessionStorage.removeItem(k), meta.storageKey);
  await cp.reload({ waitUntil: 'load', timeout: 45000 });
  await waitForShell(cp, meta.shell);
  await safeClick(cp, '[data-step-go="stage1"]');
  await wait(400);
  await safeClick(cp, '[data-s1-check="wrong"]');
  await wait(250);
  const cooldownTriggered = await cp.evaluate(() => Boolean(document.querySelector('.hh-er-cooldown-box')));
  const guidedBypassWorked = await clickBypassOrHints(cp, () => /1\/4 LOCKS/.test(document.querySelector('.ks2lab-shell')?.innerText || ''), async () => { await safeClick(cp, '[data-s1-check="wrong"]', true); await safeClick(cp, '[data-conserve-id="crate"]', true); });
  await cp.close();

  const mobile = await verifyFreshMobile(browser, meta.url, meta.shell, async (mp) => {
    await mp.evaluate(() => document.querySelector('[data-step-go="stage1"]')?.click());
  });

  return { goldenPath: debrief.debriefRendered, reloadOk, cooldownTriggered, guidedBypassWorked, a11y, debrief, exit, mobile };
}

async function playTutankhamun(browser, bag, brokenAll) {
  const meta = ROOM_META.ks2_tutankhamun_lab;
  const p = await browser.newPage();
  attachLoggers(p, bag);
  await p.setViewport({ width: 1280, height: 800 });
  await p.goto(`${BASE}${meta.url}`, { waitUntil: 'load', timeout: 45000 });
  await waitForShell(p, meta.shell);
  await p.evaluate((k) => sessionStorage.removeItem(k), meta.storageKey);
  await p.reload({ waitUntil: 'load', timeout: 45000 });
  await waitForShell(p, meta.shell);

  brokenAll.push(...(await captureBlindSnapshot(p, 'ks2_tutankhamun_lab', 'cover', meta.shell)));
  await safeClick(p, '#kv62-start-btn');
  await wait(450);

  // Room 1: 5x5 Sliding-Block Clearance (11 BFS-verified moves)
  brokenAll.push(...(await captureBlindSnapshot(p, 'ks2_tutankhamun_lab', 'room1', meta.shell)));
  const a11y = await verifyA11yAndGlossary(p, meta.shell, meta.hasTimer);
  const r1Moves = ['b4:-1', 'b3:-1', 'b3:-1', 'b2:1', 'b2:1', 'b5:1', 'b1:1', 'b1:1', 'stairs:1', 'stairs:1', 'stairs:1'];
  for (const mv of r1Moves) {
    await safeClick(p, `[data-r1-move="${mv}"]`);
    await wait(90);
  }
  await wait(300);
  await safeClick(p, '[data-kv62-continue="room2"]');
  await wait(450);

  // Room 2: 3x3 Shattered Seal Tile Rotation (R2_INIT_ROTS = [90,180,270,270,0,90,180,90,270])
  brokenAll.push(...(await captureBlindSnapshot(p, 'ks2_tutankhamun_lab', 'room2', meta.shell)));
  const r2Clicks = [3, 2, 1, 1, 0, 3, 2, 3, 1];
  for (let i = 0; i < r2Clicks.length; i += 1) {
    if (i === 4) continue;
    for (let k = 0; k < r2Clicks[i]; k += 1) {
      await safeClick(p, `[data-r2-tile="${i}"]`);
      await wait(60);
    }
  }
  await wait(300);
  await safeClick(p, '[data-kv62-continue="room3"]');
  await wait(450);

  // Room 3: 5x4 Mirror & Sunlight Beam Reflection (m2 & m4 start aligned; flip m1, m3, m5)
  brokenAll.push(...(await captureBlindSnapshot(p, 'ks2_tutankhamun_lab', 'room3', meta.shell)));
  for (const m of ['m1', 'm3', 'm5']) {
    await safeClick(p, `[data-r3-mirror="${m}"]`);
    await wait(110);
  }
  await wait(300);

  // Reload check mid-room (Room 3 solved)
  await p.reload({ waitUntil: 'load', timeout: 45000 });
  await waitForShell(p, meta.shell);
  const reloadOk = await p.evaluate(() => /Room 3 of 6/.test(document.querySelector('.kv62-shell')?.innerText || '') && Boolean(document.querySelector('[data-kv62-continue="room4"]')));

  await safeClick(p, '[data-kv62-continue="room4"]');
  await wait(450);

  // Room 4: 4x4 Conservation Crate (throne 0@0,0; anubis 3rot@0,2; collar 1rot@0,3; chest 2rot@2,0; axle 1rot@3,1)
  brokenAll.push(...(await captureBlindSnapshot(p, 'ks2_tutankhamun_lab', 'room4', meta.shell)));
  const r4Plan = [
    { id: 'throne', rots: 0, cell: '0,0' },
    { id: 'anubis', rots: 3, cell: '0,2' },
    { id: 'collar', rots: 1, cell: '0,3' },
    { id: 'chest', rots: 2, cell: '2,0' },
    { id: 'axle', rots: 1, cell: '3,1' },
  ];
  for (const item of r4Plan) {
    await safeClick(p, `[data-r4-piece="${item.id}"]`);
    await wait(80);
    for (let k = 0; k < item.rots; k += 1) {
      await safeClick(p, '#kv62-r4-rotate');
      await wait(70);
    }
    await safeClick(p, `[data-r4-cell="${item.cell}"]`);
    await wait(120);
  }
  await wait(300);
  await safeClick(p, '[data-kv62-continue="room5"]');
  await wait(450);

  // Room 5: Coupled Concentric Shrine Dials (inner 1x, middle 2x, outer 1x)
  brokenAll.push(...(await captureBlindSnapshot(p, 'ks2_tutankhamun_lab', 'room5', meta.shell)));
  for (const ring of ['inner', 'middle', 'middle', 'outer']) {
    await safeClick(p, `[data-r5-turn="${ring}"]`);
    await wait(120);
  }
  await wait(300);
  await safeClick(p, '[data-kv62-continue="room6"]');
  await wait(450);

  // Room 6: Comparative Cipher + 3-Drum Cartouche Cryptex
  brokenAll.push(...(await captureBlindSnapshot(p, 'ks2_tutankhamun_lab', 'room6', meta.shell)));
  // First submit wrong default combo to verify 5s diagnostic cooldown
  await safeClick(p, '#kv62-r6-submit');
  await wait(250);
  const cooldownTriggered = await p.evaluate(() => Boolean(document.querySelector('.hh-er-cooldown-box')));
  await wait(5400);
  // Start drums: [4, 3, 5] -> Target drums: [0 (tut), 1 (ankh), 2 (amun)]
  // Step +2 on drum 0 (4->5->0), -2 on drum 1 (3->2->1), -3 on drum 2 (5->4->3->2)
  for (const s of ['0:1', '0:1', '1:-1', '1:-1', '2:-1', '2:-1', '2:-1']) {
    await safeClick(p, `[data-r6-step="${s}"]`);
    await wait(80);
  }
  await safeClick(p, '#kv62-r6-submit');
  await wait(400);
  brokenAll.push(...(await captureBlindSnapshot(p, 'ks2_tutankhamun_lab', 'room6_mask', meta.shell)));
  await safeClick(p, '[data-kv62-continue="debrief"]');
  await wait(450);
  const debrief = await verifyDebriefFlow(
    p,
    meta.shell,
    meta.expectedBridge,
    'Careful photos, mirrors, records, and padded packing protected fragile 3,300-year-old objects so historians could learn.',
  );
  await p.screenshot({ path: path.join(BLIND_OUT, 'ks2_tutankhamun_lab', 'debrief.png') });

  // Reset check
  await safeClick(p, '#kv62-replay-btn');
  await wait(350);
  const resetOk = await p.evaluate((k) => !sessionStorage.getItem(k) && Boolean(document.querySelector('#kv62-start-btn')), meta.storageKey);

  await safeClick(p, '#kv62-start-btn');
  await wait(300);
  const exit = await verifyExitAudioCleanup(p);
  await p.close();

  // Collapsed Clue Drawer -> Tier 3 Guided Solve Bypass check (on Room 6 wrong attempts)
  const cp = await browser.newPage();
  attachLoggers(cp, bag);
  await cp.setViewport({ width: 1280, height: 800 });
  await cp.goto(`${BASE}${meta.url}`, { waitUntil: 'load', timeout: 45000 });
  await waitForShell(cp, meta.shell);
  await cp.evaluate((k) => {
    sessionStorage.setItem(
      k,
      JSON.stringify({
        step: 'room6',
        r1Solved: true,
        r2Solved: true,
        r3Solved: true,
        r4Solved: true,
        r5Solved: true,
        r6Drums: [4, 3, 5],
        r6Solved: false,
      }),
    );
  }, meta.storageKey);
  await cp.reload({ waitUntil: 'load', timeout: 45000 });
  await waitForShell(cp, meta.shell);
  await safeClick(cp, '[data-kv62-toggle-clue]');
  await wait(200);
  const guidedBypassWorked = await clickBypassOrHints(
    cp,
    () => Boolean(document.querySelector('[data-kv62-continue="debrief"]')),
    async () => {
      await safeClick(cp, '#kv62-r6-submit', true);
      await wait(5400);
    },
  );
  await cp.close();

  const mobile = await verifyFreshMobile(browser, meta.url, meta.shell, async (mp) => {
    await safeClick(mp, '#kv62-start-btn');
  });

  return { goldenPath: debrief.debriefRendered, reloadOk, resetOk, cooldownTriggered, guidedBypassWorked, a11y, debrief, exit, mobile };
}

const RUNNERS = {
  elizabeth_mary_escape: playElizabeth,
  ww2_homefront: playWw2,
  american_west_gold_rush: playAmericanWest,
  domesday_stubitone: playDomesday,
  quacks: playQuacks,
  weimar_desk: playWeimar,
  ks2_must_farm_lab: playMustFarm,
  ks2_vindolanda_lab: playVindolanda,
  ks2_tutankhamun_lab: playTutankhamun,
};

async function main() {
  fs.mkdirSync(BLIND_OUT, { recursive: true });
  const browser = await puppeteer.launch({
    headless: 'new',
    protocolTimeout: 90000,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
  });

  const ids = ONLY_ROOM ? [ONLY_ROOM] : Object.keys(RUNNERS);
  const report = { base: BASE, ranAt: new Date().toISOString(), rooms: {} };

  // Run sequentially (1 room at a time) against static preview build for deterministic, zero-HMR results
  for (let i = 0; i < ids.length; i += 1) {
    const batch = ids.slice(i, i + 1);
    const settled = await Promise.all(
      batch.map(async (id) => {
        const bag = { pageErrors: [], consoleErrors: [], httpErrors: [] };
        const brokenAll = [];
        try {
          const res = await RUNNERS[id](browser, bag, brokenAll);
          return [id, { ok: true, ...res, brokenImages: [...new Set(brokenAll)], ...bag }];
        } catch (err) {
          const line = (err.stack || '').split('\n')[1]?.trim() || '';
          return [id, { ok: false, error: `${err.message} (${line})`, brokenImages: [...new Set(brokenAll)], ...bag }];
        }
      }),
    );
    for (const [id, data] of settled) {
      report.rooms[id] = data;
      const summary = data.ok
        ? `golden=${data.goldenPath} reload=${data.reloadOk} cooldown=${data.cooldownTriggered} bypass=${data.guidedBypassWorked} errs=${data.pageErrors.length + data.consoleErrors.length + data.httpErrors.length} broken=${data.brokenImages.length} mobOvf=${data.mobile?.coverOverflow}/${data.mobile?.stageOverflow}`
        : `CRASH: ${data.error}`;
      console.log(`[${id}] ${summary}`);
    }
  }

  await browser.close();
  const outPath = path.join(BLIND_OUT, ONLY_ROOM ? `e2e_${ONLY_ROOM}.json` : 'e2e_report.json');
  fs.writeFileSync(outPath, JSON.stringify(report, null, 2));
  console.log(`\nSaved full report -> ${outPath}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
