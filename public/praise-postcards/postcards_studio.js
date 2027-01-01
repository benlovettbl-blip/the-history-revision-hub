(() => {
  const DEFAULT_DEPARTMENT_NAME = 'The History Department';
  const PREFS_STORAGE_KEY = 'hh_postcards_prefs_v1';
  const LOGO_STORAGE_KEY = 'hh_postcards_logo_v1';
  const ALLOWED_LOGO_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp']);
  const MAX_LOGO_FILE_BYTES = 10 * 1024 * 1024;
  const MAX_LOGO_DIM_PX = 240;
  const MAX_LOGO_DATAURL_CHARS = 250000;
  const CLASS_BOOKMARKS_KEY = 'hh_teacher_class_bookmarks_v1';
  const SCHOOL_CACHE_PREFIX = 'hh_school_cfg_cache_v1:';
  const ACTIVE_SLUG_KEY = 'hh_active_school_slug';
  const SESSION_SLUG_KEY = 'hh_session_school_slug';
  const STAFF_SESSION_KEY = 'hh_staff_session_passkey';

  const SISTER_PACK_MAP = Object.freeze({
    igcse_edexcel_germany: 'weimar_nazi_germany',
    cie_germany: 'weimar_nazi_germany',
    igcse_edexcel_cold_war: 'gcse_cold_war',
    cold_war: 'gcse_cold_war',
    cie_20c_core: 'gcse_cold_war',
    igcse_edexcel_medicine: 'edexcel_medicine',
    igcse_edexcel_usa: 'usa',
    cie_usa: 'usa',
    us_civil_rights: 'usa',
    igcse_edexcel_ww1: 'great_war_part2',
    cie_ww1: 'great_war_part2',
    aqa_conflict_ww1: 'great_war_part2',
    great_war: 'great_war_part2',
    ks3_migration_britain: 'aqa_migration_empires',
    stuarts_civil_war: 'monarchy_religion_power',
    medieval_lives_and_wars: 'medieval_england',
  });

  const STAGE_FILTERS = [
    { id: 'all', label: 'All' },
    { id: 'universal', label: 'Universal' },
    { id: 'ks1', label: 'KS1' },
    { id: 'ks2', label: 'KS2' },
    { id: 'ks3', label: 'KS3' },
    { id: 'edexcel', label: 'Edexcel GCSE' },
    { id: 'aqa', label: 'AQA GCSE' },
    { id: 'ocr', label: 'OCR Ancient' },
  ];

  const STAGE_BADGE_LABELS = {
    universal: 'Universal',
    ks1: 'KS1',
    ks2: 'KS2',
    ks3: 'KS3',
    edexcel: 'Edexcel GCSE',
    aqa: 'AQA GCSE',
    ocr: 'OCR Ancient',
  };

  const esc = (s) =>
    String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  function resolvePdfHref(path) {
    if (!path || typeof path !== 'string') return '';
    const host = window.location.hostname || '';
    const isLocal = !host || host === 'localhost' || host === '127.0.0.1' || host.endsWith('.local');
    if (!isLocal && path.startsWith('/pdfs/')) {
      return 'https://media.historystep.co.uk' + path;
    }
    return path;
  }

  function safeReadJson(storage, key) {
    try {
      const raw = storage && storage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function readSavedPrefs() {
    const parsed = safeReadJson(typeof localStorage !== 'undefined' ? localStorage : null, PREFS_STORAGE_KEY);
    if (!parsed || typeof parsed !== 'object') return {};
    return {
      mode: parsed.mode === 'hand' || parsed.mode === 'postal' ? parsed.mode : undefined,
      duplex: parsed.duplex === 'long' || parsed.duplex === 'short' ? parsed.duplex : undefined,
      mono: typeof parsed.mono === 'boolean' ? parsed.mono : undefined,
      deptName:
        typeof parsed.deptName === 'string' && parsed.deptName.trim()
          ? parsed.deptName.trim().slice(0, 48)
          : undefined,
    };
  }

  function savePrefs() {
    try {
      if (typeof localStorage === 'undefined') return;
      localStorage.setItem(
        PREFS_STORAGE_KEY,
        JSON.stringify({
          mode: state.mode,
          duplex: state.duplex,
          mono: state.mono,
          deptName: state.deptName,
        }),
      );
    } catch {
      // ignore storage errors
    }
  }

  function isValidLogoDataUrl(val) {
    return (
      typeof val === 'string' &&
      val.length > 32 &&
      val.length <= MAX_LOGO_DATAURL_CHARS &&
      /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(val)
    );
  }

  function readSavedLogo() {
    try {
      if (typeof localStorage === 'undefined') return '';
      const raw = localStorage.getItem(LOGO_STORAGE_KEY) || '';
      return isValidLogoDataUrl(raw) ? raw : '';
    } catch {
      return '';
    }
  }

  function saveLogo(dataUrl) {
    try {
      if (typeof localStorage === 'undefined') return true;
      if (!dataUrl) {
        localStorage.removeItem(LOGO_STORAGE_KEY);
        return true;
      }
      localStorage.setItem(LOGO_STORAGE_KEY, dataUrl);
      return true;
    } catch {
      return false;
    }
  }

  function rasterizeLogoFile(file) {
    return new Promise((resolve, reject) => {
      if (!file) {
        reject(new Error('No file selected.'));
        return;
      }
      const mime = String(file.type || '').toLowerCase();
      if (!ALLOWED_LOGO_TYPES.has(mime)) {
        reject(new Error('Please choose a PNG, JPG, or WebP logo file (SVG files are not supported).'));
        return;
      }
      if (file.size > MAX_LOGO_FILE_BYTES) {
        reject(new Error('Logo file is too large (max 10 MB).'));
        return;
      }

      const objectUrl = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        try {
          const srcW = img.naturalWidth || img.width;
          const srcH = img.naturalHeight || img.height;
          if (!srcW || !srcH) {
            reject(new Error('Could not read image dimensions.'));
            return;
          }
          const scale = Math.min(1, MAX_LOGO_DIM_PX / Math.max(srcW, srcH));
          const dstW = Math.max(1, Math.round(srcW * scale));
          const dstH = Math.max(1, Math.round(srcH * scale));
          const canvas = document.createElement('canvas');
          canvas.width = dstW;
          canvas.height = dstH;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('Canvas is unavailable in this browser.'));
            return;
          }
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.clearRect(0, 0, dstW, dstH);
          ctx.drawImage(img, 0, 0, dstW, dstH);

          let out = canvas.toDataURL('image/png');
          if (out.length > 160000) {
            const webp = canvas.toDataURL('image/webp', 0.9);
            if (isValidLogoDataUrl(webp) && webp.length < out.length) out = webp;
          }
          if (!isValidLogoDataUrl(out)) {
            reject(new Error('Could not optimise logo image for local printing.'));
            return;
          }
          resolve(out);
        } catch (err) {
          reject(err);
        } finally {
          URL.revokeObjectURL(objectUrl);
        }
      };
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        reject(new Error('Could not decode that image file. Try a standard PNG or JPG.'));
      };
      img.src = objectUrl;
    });
  }

  function readActiveSchoolCache() {
    try {
      const params = new URLSearchParams(window.location.search || '');
      const slug =
        (params.get('schoolSlug') || '').trim().toLowerCase() ||
        (typeof sessionStorage !== 'undefined' && sessionStorage.getItem(SESSION_SLUG_KEY)) ||
        (typeof localStorage !== 'undefined' && localStorage.getItem(ACTIVE_SLUG_KEY)) ||
        'default';
      return safeReadJson(typeof localStorage !== 'undefined' ? localStorage : null, `${SCHOOL_CACHE_PREFIX}${slug}`);
    } catch {
      return null;
    }
  }

  function hasStaffSession() {
    try {
      return Boolean(
        typeof sessionStorage !== 'undefined' &&
          String(sessionStorage.getItem(STAFF_SESSION_KEY) || '').trim(),
      );
    } catch {
      return false;
    }
  }

  function classifyUnitStage(unit) {
    if (!unit) return 'universal';
    if (unit.stage === 'KS1') return 'ks1';
    if (unit.stage === 'KS2') return 'ks2';
    if (unit.stage === 'KS3') return 'ks3';
    if (unit.stage === 'GCSE') {
      if (unit.unitId.startsWith('aqa_')) return 'aqa';
      if (unit.unitId.startsWith('ocr_')) return 'ocr';
      return 'edexcel';
    }
    return 'universal';
  }

  const params = new URLSearchParams(window.location.search || '');
  const rawPackParam = (params.get('pack') || '').trim();
  const rawModeParam = (params.get('mode') || '').trim();
  const rawSchoolParam = (params.get('school') || '').trim();
  const savedPrefs = readSavedPrefs();
  const cachedSchool = readActiveSchoolCache();
  const cachedDeptName =
    cachedSchool &&
    typeof cachedSchool.schoolName === 'string' &&
    cachedSchool.schoolName.trim() &&
    cachedSchool.schoolName.trim() !== DEFAULT_DEPARTMENT_NAME &&
    !cachedSchool.schoolName.includes('Full Catalogue Demo')
      ? cachedSchool.schoolName.trim().slice(0, 48)
      : '';

  const state = {
    seriesData: null,
    unitsData: null,
    allPacks: [],
    packById: new Map(),
    activePackId: rawPackParam || 'series1',
    hasExplicitPackParam: Boolean(rawPackParam),
    stageFilter: 'all',
    searchQuery: '',
    viewSide: 'front',
    mode:
      rawModeParam === 'hand' || rawModeParam === 'postal'
        ? rawModeParam
        : savedPrefs.mode || 'postal',
    duplex: savedPrefs.duplex || 'short',
    mono: typeof savedPrefs.mono === 'boolean' ? savedPrefs.mono : false,
    deptName:
      rawSchoolParam.slice(0, 48) ||
      savedPrefs.deptName ||
      cachedDeptName ||
      DEFAULT_DEPARTMENT_NAME,
    schoolLogo: readSavedLogo(),
    slots: ['01', '02', '03', '04'],
    nextSlotIdx: 0,
  };

  function getDeptName() {
    return (state.deptName || '').trim() || DEFAULT_DEPARTMENT_NAME;
  }

  function toast(msg) {
    const el = document.getElementById('status-toast');
    if (!el) return;
    el.textContent = msg;
    clearTimeout(toast._t);
    toast._t = setTimeout(() => {
      el.textContent = '';
    }, 3400);
  }

  function buildAllPacks() {
    const list = [];
    const map = new Map();

    const s1 = {
      isUnit: false,
      id: 'series1',
      stageKey: 'universal',
      stageLabel: 'Universal',
      shortLabel: state.seriesData.series || 'Series I',
      title: `${state.seriesData.series}: ${state.seriesData.seriesTitle}`,
      crestLabel: 'HISTORY COMMENDATION',
      packTag: String(state.seriesData.series || 'Series I').toUpperCase(),
      accentHex: '#1b365d',
      pdfUrl: '/pdfs/history_praise_postcards_series1.pdf',
      cards: state.seriesData.cards || [],
      qrUrl: state.seriesData.qrUrl || 'https://historystep.co.uk/',
      qrCaption: state.seriesData.qrCaption || 'Free History revision & museum stories',
      qrSvg: state.seriesData.qrSvg || '',
    };
    list.push(s1);
    map.set(s1.id, s1);

    for (const unit of state.unitsData?.units || []) {
      const stageKey = classifyUnitStage(unit);
      const pack = {
        isUnit: true,
        id: unit.unitId,
        stageKey,
        stageLabel: STAGE_BADGE_LABELS[stageKey] || unit.stage || 'Unit',
        shortLabel: unit.shortTitle,
        title: unit.title,
        crestLabel: String(unit.shortTitle || unit.unitId).toUpperCase(),
        packTag: unit.packTag || String(unit.unitId).toUpperCase(),
        accentHex: unit.accentHex || '#1b365d',
        pdfUrl: `/pdfs/postcards/${unit.unitId}_praise_postcards.pdf`,
        cards: unit.cards || [],
        qrUrl: unit.qrUrl || 'https://historystep.co.uk/',
        qrCaption: unit.qrCaption || 'Free History revision & museum stories',
        qrSvg: unit.qrSvg || '',
      };
      list.push(pack);
      map.set(pack.id, pack);
    }

    state.allPacks = list;
    state.packById = map;
  }

  function resolvePackIdForUnit(rawUnitId) {
    let uid = String(rawUnitId || '').trim();
    if (!uid) return '';
    if (uid === 'gcse_middle_east_1945_1995') uid = 'cme_new';
    if (state.packById.has(uid)) return uid;
    if (uid.startsWith('ks1_') && state.packById.has('ks1_primary_history')) {
      return 'ks1_primary_history';
    }
    // KS2 safeguarding fence: NEVER map any ks2_* unit to GCSE/KS3 packs
    if (uid.startsWith('ks2_')) return '';
    const sister = SISTER_PACK_MAP[uid];
    if (sister && state.packById.has(sister)) return sister;
    return '';
  }

  function getActivePack() {
    return state.packById.get(state.activePackId) || state.packById.get('series1');
  }

  function getCard(num) {
    const pack = getActivePack();
    return pack.cards.find((c) => c.num === num) || pack.cards[0];
  }

  function getHabits() {
    return (state.unitsData && state.unitsData.defaultHabits) || state.seriesData.praiseHabits || [];
  }

  function syncUrlToActivePack() {
    try {
      if (!window.history || !window.history.replaceState) return;
      const url = new URL(window.location.href);
      if (state.activePackId && state.activePackId !== 'series1') {
        url.searchParams.set('pack', state.activePackId);
      } else {
        url.searchParams.delete('pack');
      }
      if (state.mode === 'hand') {
        url.searchParams.set('mode', 'hand');
      } else {
        url.searchParams.delete('mode');
      }
      window.history.replaceState(window.history.state || {}, '', url);
    } catch {
      // ignore history errors
    }
  }

  function selectPack(packId, { collapseBrowser = false, scrollToCommand = false } = {}) {
    if (!state.packById.has(packId)) packId = 'series1';
    state.activePackId = packId;
    const pack = getActivePack();
    state.slots = pack.cards.slice(0, 4).map((c) => c.num);
    state.nextSlotIdx = 0;
    syncUrlToActivePack();
    if (collapseBrowser) {
      const det = document.getElementById('pack-browser-details');
      if (det) det.open = false;
    }
    renderMyUnitsBar();
    renderPackFinder();
    renderCommandBar();
    renderSlots();
    renderGallery();
    renderPrintSheets('all');
    if (scrollToCommand) {
      document.getElementById('active-pack-bar')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function postmarkSvg(sheetIdx, uid, isHand = false) {
    const t = `spm-t-${sheetIdx}-${uid}`;
    const b = `spm-b-${sheetIdx}-${uid}`;
    const cancel = isHand
      ? ''
      : `<path d="M 76,29 Q 83,25 90,29 T 104,29 T 111,27" fill="none" stroke="#222" stroke-width="0.9" stroke-linecap="round"/>
         <path d="M 77,37 Q 84,33 91,37 T 104,37 T 111,35" fill="none" stroke="#222" stroke-width="0.9" stroke-linecap="round"/>
         <path d="M 77,45 Q 84,41 91,45 T 104,45 T 111,43" fill="none" stroke="#222" stroke-width="0.9" stroke-linecap="round"/>
         <path d="M 77,53 Q 84,49 91,53 T 104,53 T 111,51" fill="none" stroke="#222" stroke-width="0.9" stroke-linecap="round"/>
         <path d="M 76,61 Q 83,57 90,61 T 104,61 T 111,59" fill="none" stroke="#222" stroke-width="0.9" stroke-linecap="round"/>`;
    const vb = isHand ? '0 0 84 84' : '0 0 112 92';
    const cx = 42;
    const cy = isHand ? 42 : 46;
    const rot = isHand ? 0 : -7;
    const size = isHand ? 'width="22mm" height="22mm"' : 'width="28.5mm" height="23.4mm"';
    return `<svg viewBox="${vb}" ${size} aria-hidden="true">
      <defs>
        <path id="${t}" d="M ${cx - 27.5},${cy} A 27.5,27.5 0 1,1 ${cx + 27.5},${cy}" />
        <path id="${b}" d="M ${cx - 32},${cy} A 32,32 0 0,0 ${cx + 32},${cy}" />
      </defs>
      <g transform="rotate(${rot} ${cx} ${cy})">
        ${cancel}
        <circle cx="${cx}" cy="${cy}" r="35" fill="none" stroke="#111" stroke-width="1.35"/>
        <circle cx="${cx}" cy="${cy}" r="24" fill="none" stroke="#111" stroke-width="0.75"/>
        <line x1="${cx - 23.5}" y1="${cy - 6.5}" x2="${cx + 23.5}" y2="${cy - 6.5}" stroke="#111" stroke-width="0.75"/>
        <line x1="${cx - 23.5}" y1="${cy + 6.5}" x2="${cx + 23.5}" y2="${cy + 6.5}" stroke="#111" stroke-width="0.75"/>
        <text x="${cx}" y="${cy + 2.1}" text-anchor="middle" font-family="Inter, sans-serif" font-size="5.8" font-weight="800" letter-spacing="0.45" fill="#111">HISTORY DEPT</text>
        <text font-family="Cinzel, serif" font-size="4.85" font-weight="700" letter-spacing="0.55" fill="#111">
          <textPath href="#${t}" startOffset="50%" text-anchor="middle">★ COMMENDATION ★</textPath>
        </text>
        <text font-family="Cinzel, serif" font-size="4.85" font-weight="700" letter-spacing="0.95" fill="#111">
          <textPath href="#${b}" startOffset="50%" text-anchor="middle">EXCELLENCE</textPath>
        </text>
      </g>
    </svg>`;
  }

  function collectMyTeachingPacks() {
    const grouped = new Map();
    const addSourceList = (items, codeKey) => {
      if (!Array.isArray(items)) return;
      for (const item of items) {
        if (!item || !item.unitId) continue;
        const pid = resolvePackIdForUnit(item.unitId);
        if (!pid) continue;
        if (!grouped.has(pid)) grouped.set(pid, { packId: pid, classCodes: [], source: 'class' });
        const code = String(item[codeKey] || '').trim();
        const entry = grouped.get(pid);
        if (code && !entry.classCodes.some((c) => c.toLowerCase() === code.toLowerCase())) {
          entry.classCodes.push(code);
        }
      }
    };

    const bookmarks = safeReadJson(typeof localStorage !== 'undefined' ? localStorage : null, CLASS_BOOKMARKS_KEY);
    addSourceList(bookmarks, 'classCode');
    const hwRoster = safeReadJson(typeof localStorage !== 'undefined' ? localStorage : null, 'hh_hw_class_roster_v1');
    addSourceList(hwRoster, 'name');

    if (
      grouped.size === 0 &&
      cachedSchool &&
      Array.isArray(cachedSchool.enabledUnits) &&
      cachedSchool.enabledUnits.length > 0 &&
      cachedSchool.enabledUnits.length < state.allPacks.length
    ) {
      for (const uid of cachedSchool.enabledUnits) {
        const pid = resolvePackIdForUnit(uid);
        if (!pid || grouped.has(pid)) continue;
        grouped.set(pid, { packId: pid, classCodes: [], source: 'school' });
      }
    }

    return Array.from(grouped.values()).slice(0, 12);
  }

  function renderMyUnitsBar() {
    const bar = document.getElementById('my-units-bar');
    if (!bar) return;
    const entries = collectMyTeachingPacks();
    const staffOn = hasStaffSession();
    if (!entries.length && !staffOn) {
      bar.hidden = true;
      bar.innerHTML = '';
      return;
    }

    bar.hidden = false;
    const isSchoolList = entries.some((e) => e.source === 'school');
    const headingText = isSchoolList
      ? 'Your Department’s Active Units — 1-Click Print'
      : entries.length
        ? 'Your Teaching Units — 1-Click Print'
        : 'Staff Session Active';
    const noteText = entries.length
      ? 'Pulled locally from your device (zero server tracking).'
      : 'Pin classes on your Home Dashboard to keep their postcard packs right here.';

    const chipsHtml = entries
      .map((entry) => {
        const pack = state.packById.get(entry.packId);
        if (!pack) return '';
        const activeCls = pack.id === state.activePackId ? ' is-active' : '';
        const codeHtml = entry.classCodes.length
          ? `<span class="my-unit-class-codes">${esc(entry.classCodes.slice(0, 3).join(', '))}</span>`
          : '';
        return `
          <div class="my-unit-chip${activeCls}">
            <button type="button" class="my-unit-select-btn" data-my-select="${esc(pack.id)}">
              ${codeHtml}
              <span>${esc(pack.shortLabel)}</span>
            </button>
            <a class="btn btn-xs" href="${esc(resolvePdfHref(pack.pdfUrl))}" target="_blank" rel="noopener" title="Download ready-to-print ${pack.cards.length}-card PDF">PDF ↓</a>
            <button type="button" class="btn btn-xs btn-amber" data-my-print="${esc(pack.id)}" title="Print all ${pack.cards.length} cards with your saved printer settings">Print All ${pack.cards.length}</button>
          </div>`;
      })
      .join('');

    bar.innerHTML = `
      <div class="my-units-head">
        <span class="my-units-kicker">
          <span>★ ${esc(headingText)}</span>
          ${staffOn ? '<span class="staff-session-badge">Staff Signed In</span>' : ''}
        </span>
        <span class="my-units-note">${esc(noteText)}</span>
      </div>
      ${chipsHtml ? `<div class="my-units-list">${chipsHtml}</div>` : ''}
    `;

    bar.querySelectorAll('[data-my-select]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectPack(btn.getAttribute('data-my-select'), { collapseBrowser: true });
      });
    });
    bar.querySelectorAll('[data-my-print]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pid = btn.getAttribute('data-my-print');
        selectPack(pid, { collapseBrowser: true });
        renderPrintSheets('all');
        window.print();
      });
    });
  }

  function packMatchesSearch(pack, q) {
    if (!q) return true;
    const hay = [
      pack.title,
      pack.shortLabel,
      pack.id,
      pack.stageLabel,
      pack.packTag,
      ...(pack.cards || []).map((c) => `${c.title} ${c.era} ${c.motto}`),
    ]
      .join(' ')
      .toLowerCase();
    return q
      .split(/\s+/)
      .filter(Boolean)
      .every((tok) => hay.includes(tok));
  }

  function renderPackFinder() {
    const active = getActivePack();
    const sumEl = document.getElementById('pack-browser-summary-text');
    if (sumEl) {
      sumEl.textContent = `Switch Pack · Active: ${active.shortLabel} (${state.allPacks.length} packs)`;
    }

    const stageRow = document.getElementById('stage-filter-row');
    if (stageRow) {
      stageRow.innerHTML = '';
      for (const f of STAGE_FILTERS) {
        const count =
          f.id === 'all'
            ? state.allPacks.length
            : state.allPacks.filter((p) => p.stageKey === f.id).length;
        if (count === 0 && f.id !== 'all') continue;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'stage-pill';
        btn.dataset.stageFilter = f.id;
        btn.setAttribute('aria-pressed', state.stageFilter === f.id ? 'true' : 'false');
        btn.innerHTML = `<span>${esc(f.label)}</span> <span class="stage-pill-count">${count}</span>`;
        btn.addEventListener('click', () => {
          state.stageFilter = f.id;
          renderPackFinder();
        });
        stageRow.appendChild(btn);
      }
    }

    const q = state.searchQuery.trim().toLowerCase();
    const matches = state.allPacks.filter(
      (p) => (state.stageFilter === 'all' || p.stageKey === state.stageFilter) && packMatchesSearch(p, q),
    );

    const countEl = document.getElementById('pack-results-count');
    if (countEl) {
      countEl.textContent =
        matches.length === state.allPacks.length
          ? `Showing all ${matches.length} packs (${state.allPacks.reduce((a, p) => a + p.cards.length, 0)} museum plates)`
          : `Showing ${matches.length} of ${state.allPacks.length} packs`;
    }

    const grid = document.getElementById('pack-grid');
    if (!grid) return;
    grid.innerHTML = '';
    if (!matches.length) {
      grid.innerHTML = `<div class="pack-empty">No packs match “${esc(state.searchQuery)}”. Try “Weimar”, “Egypt”, “Medicine”, or reset the filter to All.</div>`;
      return;
    }

    for (const pack of matches) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pack-pill' + (pack.id === state.activePackId ? ' is-active' : '');
      btn.dataset.packId = pack.id;
      btn.style.setProperty('--pack-accent', pack.accentHex || '#1b365d');
      btn.setAttribute('aria-pressed', pack.id === state.activePackId ? 'true' : 'false');
      btn.innerHTML = `
        <span class="pack-pill-top">
          <span class="pack-pill-stage">${esc(pack.stageLabel)}</span>
          <span class="pack-pill-count">${pack.cards.length} cards</span>
        </span>
        <span class="pack-pill-title">${esc(pack.shortLabel)}</span>
      `;
      btn.addEventListener('click', () => {
        selectPack(pack.id, { collapseBrowser: true, scrollToCommand: true });
      });
      grid.appendChild(btn);
    }
  }

  function hasCustomPrintSettings() {
    return (
      state.mode === 'hand' ||
      state.duplex === 'long' ||
      state.mono ||
      getDeptName() !== DEFAULT_DEPARTMENT_NAME ||
      Boolean(state.schoolLogo)
    );
  }

  function renderLogoControl() {
    const uploadBtn = document.getElementById('btn-upload-logo');
    const chip = document.getElementById('logo-preview-chip');
    const previewImg = document.getElementById('logo-preview-img');
    const hasLogo = Boolean(state.schoolLogo);
    if (uploadBtn) uploadBtn.hidden = hasLogo;
    if (chip) chip.hidden = !hasLogo;
    if (previewImg) {
      if (hasLogo) previewImg.src = state.schoolLogo;
      else previewImg.removeAttribute('src');
    }
  }

  function renderCommandBar() {
    const pack = getActivePack();
    const pages = Math.ceil(pack.cards.length / 4) * 2;
    const cmdPanel = document.getElementById('active-pack-bar');
    if (cmdPanel) cmdPanel.style.setProperty('--active-accent', pack.accentHex || '#1b365d');

    const kicker = document.getElementById('active-pack-kicker');
    if (kicker) kicker.textContent = `${pack.stageLabel} · ${pack.cards.length}-Card Pack`;
    const titleEl = document.getElementById('active-pack-title');
    if (titleEl) titleEl.textContent = pack.title;
    const metaEl = document.getElementById('active-pack-meta');
    if (metaEl) {
      metaEl.textContent = `${pack.cards.length} verified Public Domain / CC0 plates · ${pages} pages A4 landscape duplex`;
    }

    const printAllBtn = document.getElementById('btn-print-all');
    if (printAllBtn) {
      printAllBtn.textContent = `Print All ${pack.cards.length} Cards (${pages}p Duplex)`;
    }

    const isCustom = hasCustomPrintSettings();
    const dlBtn = document.getElementById('btn-download-pack');
    if (dlBtn) {
      dlBtn.href = resolvePdfHref(pack.pdfUrl);
      dlBtn.textContent = isCustom
        ? `Download ${pages}p Postal PDF`
        : `Download Ready PDF (${pages}p)`;
    }

    const guideBtn = document.getElementById('btn-download-guide');
    if (guideBtn) {
      guideBtn.href = resolvePdfHref('/pdfs/history_praise_postcards_series1_guide.pdf');
    }

    document.querySelectorAll('[data-mode-btn]').forEach((b) => {
      b.setAttribute('aria-pressed', b.getAttribute('data-mode-btn') === state.mode ? 'true' : 'false');
    });
    document.querySelectorAll('[data-duplex-btn]').forEach((b) => {
      b.setAttribute('aria-pressed', b.getAttribute('data-duplex-btn') === state.duplex ? 'true' : 'false');
    });

    const monoChk = document.getElementById('chk-mono');
    if (monoChk) monoChk.checked = state.mono;

    const hint = document.getElementById('mode-print-hint');
    if (hint) {
      if (isCustom) {
        const mods = [];
        if (state.mode === 'hand') mods.push('Hand-Delivery');
        if (state.duplex === 'long') mods.push('Long-Edge Flip');
        if (state.mono) mods.push('Mono Fronts');
        if (getDeptName() !== DEFAULT_DEPARTMENT_NAME) mods.push('Custom Header');
        if (state.schoolLogo) mods.push('School Logo');
        hint.style.display = 'block';
        hint.innerHTML = `<strong>Custom print settings saved locally (${esc(mods.join(' · '))}):</strong> click <strong>Print All ${pack.cards.length} Cards</strong> to print with these settings (or choose <strong>Save as PDF</strong> in your print dialog to email to reprographics). Ready PDFs download in standard Postal Short-Edge colour.`;
      } else {
        hint.style.display = 'none';
        hint.innerHTML = '';
      }
    }

    updateQrNote();
  }

  function updateQrNote() {
    const pack = getActivePack();
    const note = document.getElementById('qr-target-note');
    if (!note) return;
    const perCardCount = pack.cards.filter((c) => Boolean(c.qrUrl)).length;
    if (perCardCount === pack.cards.length && perCardCount > 0) {
      note.innerHTML = `QR links to: <strong>Per-card Audio Stories (${perCardCount}/${pack.cards.length})</strong>`;
    } else {
      const cleanUrl = pack.qrUrl.replace(/^https?:\/\//i, '').replace(/\/$/, '');
      const extra =
        perCardCount > 0
          ? ` + ${perCardCount} per-card Audio ${perCardCount === 1 ? 'Story' : 'Stories'}`
          : '';
      note.innerHTML = `QR links to: <strong>${esc(cleanUrl)}</strong>${esc(extra)}`;
    }
  }

  function renderSlots() {
    const sumEl = document.getElementById('mixer-summary-text');
    if (sumEl) {
      sumEl.textContent = `Mix a Custom 4-Card A4 Sheet (Optional) · Slots: ${state.slots.join(', ')}`;
    }

    const pack = getActivePack();
    renderPresetBar(pack);

    const host = document.getElementById('slots-grid');
    if (!host) return;
    host.innerHTML = '';
    const labels = ['TL', 'TR', 'BL', 'BR'];

    state.slots.forEach((num, idx) => {
      const card = getCard(num);
      const box = document.createElement('div');
      box.className = 'slot-card';
      const fit = card.fit === 'contain' ? 'contain' : 'cover';
      const matBg = fit === 'contain' ? card.matColor || '#171412' : '#f4f1ea';
      const imgFilter = state.mono ? 'grayscale(100%) contrast(1.06)' : 'none';
      box.innerHTML = `
        <div class="slot-top">
          <div class="slot-thumb" style="background:${esc(matBg)};">
            <img src="${esc(card.image)}" alt="${esc(card.title)}" style="object-fit:${fit}; object-position:${esc(card.objectPosition || 'center center')}; filter:${imgFilter};" />
          </div>
          <div class="slot-meta">
            <div class="slot-badge">SLOT ${idx + 1} · ${labels[idx]} · NO. ${esc(card.num)}</div>
            <div class="slot-title">${esc(card.title)}</div>
          </div>
        </div>
      `;
      host.appendChild(box);
    });
  }

  function renderPresetBar(pack) {
    const bar = document.getElementById('preset-bar');
    if (!bar) return;
    const totalSheets = Math.ceil(pack.cards.length / 4);
    if (totalSheets <= 1) {
      bar.style.display = 'none';
      bar.innerHTML = '';
      return;
    }
    bar.style.display = 'flex';
    bar.innerHTML = '';
    const lbl = document.createElement('span');
    lbl.className = 'preset-label';
    lbl.textContent = pack.isUnit ? `${pack.shortLabel} Sheets:` : 'Series I Sheet Presets:';
    bar.appendChild(lbl);

    const seriesLabels = {
      1: 'Sheet 1 · Ancient',
      2: 'Sheet 2 · Medieval & Tudor',
      3: 'Sheet 3 · Enlightenment & Industry',
      4: 'Sheet 4 · Modern Pioneers',
    };
    for (let s = 1; s <= totalSheets; s++) {
      const slice = pack.cards.filter((c) => (c.sheet || Math.ceil(Number(c.num) / 4)) === s);
      if (!slice.length) continue;
      const firstNum = slice[0].num;
      const lastNum = slice[slice.length - 1].num;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-sm';
      btn.dataset.sheet = String(s);
      btn.textContent = pack.isUnit
        ? `Sheet ${s} (${firstNum}–${lastNum})`
        : seriesLabels[s] || `Sheet ${s}`;
      btn.addEventListener('click', () => {
        state.slots = slice.slice(0, 4).map((c) => c.num);
        state.nextSlotIdx = 0;
        renderSlots();
        renderGallery();
        toast(`Loaded Sheet ${s} into custom 4-card sheet.`);
      });
      bar.appendChild(btn);
    }
  }

  function renderGallery() {
    const pack = getActivePack();
    const pages = Math.ceil(pack.cards.length / 4) * 2;
    const heading = document.getElementById('gallery-heading');
    if (heading) {
      heading.textContent = pack.isUnit
        ? `${pack.shortLabel} — ${pack.cards.length} Plates (${pages}p Duplex)`
        : `Series I — All ${pack.cards.length} Museum Plates (${pages}p Duplex)`;
    }

    const host = document.getElementById('gallery-grid');
    if (!host) return;
    host.innerHTML = '';

    pack.cards.forEach((card) => {
      const slotIdx = state.slots.indexOf(card.num);
      const selected = slotIdx !== -1;
      const el = document.createElement('article');
      el.className = 'gcard' + (selected ? ' is-selected' : '');

      const accent = state.mono ? '#111827' : card.accentHex || pack.accentHex;
      const fit = card.fit === 'contain' ? 'contain' : 'cover';
      const matBg = fit === 'contain' ? card.matColor || '#171412' : '#f5f2eb';
      const imgFilter = state.mono ? 'grayscale(100%) contrast(1.06)' : 'none';
      const scale = Number(card.scale || 1);
      const tx =
        scale !== 1
          ? `transform:scale(${scale}); transform-origin:${esc(card.objectPosition || 'center center')};`
          : '';

      const faceHtml =
        state.viewSide === 'front'
          ? `<div class="gcard-front-pad">
              <div class="gcard-art" style="background:${esc(matBg)}; padding:${fit === 'contain' ? '3px' : '0'};">
                <img src="${esc(card.image)}" alt="${esc(card.title)}" loading="lazy" style="object-fit:${fit}; object-position:${esc(card.objectPosition || 'center center')}; filter:${imgFilter}; ${tx}" />
              </div>
              <div class="gcard-plinth" style="border-top-color:${esc(accent)};">
                <div style="min-width:0; flex:1;">
                  <div class="gcard-ptitle">${esc(card.title)}</div>
                  <div class="gcard-pmeta">${esc(card.era)}</div>
                </div>
                <div class="gcard-pnum">NO. ${esc(card.num)}</div>
              </div>
            </div>`
          : `<div class="gcard-back-pad">
              <div style="display:flex; flex-direction:column;">
                <div class="gcard-back-header">
                  ${state.schoolLogo ? `<img class="gcard-back-logo" src="${esc(state.schoolLogo)}" alt="" />` : ''}
                  <div class="gcard-back-header-text">
                    <div style="font-family:'JetBrains Mono',monospace; font-size:5.1px; font-weight:700; color:#444; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">HISTORYSTEP · NO. ${esc(card.num)}</div>
                    <div style="font-family:'Playfair Display',serif; font-size:8.4px; font-weight:700; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${esc(getDeptName())}</div>
                  </div>
                </div>
                <div class="gcard-back-line"></div>
                <div class="gcard-back-line"></div>
                <div class="gcard-back-line"></div>
                ${state.mode === 'hand' ? '<div class="gcard-back-line"></div>' : ''}
                <div style="margin-top:auto; padding-top:4px; border-top:1px solid #bbb; display:flex; align-items:flex-end; gap:5px;">
                  <div class="gcard-back-note" style="flex:1; min-width:0;"><strong>${esc(card.title)}:</strong> ${esc(card.curatorsNote)}${state.mode === 'hand' ? '' : `<div style="font-family:'Inter',sans-serif; font-size:4.9px; font-weight:700; margin-top:2px;">HistoryStep · ${esc(card.qrCaption || pack.qrCaption)}</div>`}</div>
                  ${state.mode === 'hand' ? '' : `<div class="gcard-back-qr" title="${esc(card.qrUrl || pack.qrUrl)}">${card.qrSvg || pack.qrSvg}</div>`}
                </div>
              </div>
              <div style="background:#333;"></div>
              ${
                state.mode === 'hand'
                  ? `<div style="display:flex; flex-direction:column; justify-content:space-between; align-items:center; text-align:center;">
                      <div style="width:26px; height:26px; border-radius:50%; border:1px solid #222; display:flex; align-items:center; justify-content:center; font-size:4.2px; font-weight:700;">SEAL</div>
                      <div style="width:100%; border-top:1px solid #222; border-bottom:1px solid #222; padding:3px 0;">
                        <div style="font-family:'Cinzel',serif; font-size:4.8px; font-weight:700;">AWARDED TO</div>
                        <div class="gcard-back-line"></div>
                      </div>
                      <div style="display:flex; align-items:center; justify-content:space-between; gap:4px; border:1px dashed #777; padding:3px; width:100%; text-align:left;">
                        <div style="flex:1; min-width:0; font-size:4.3px; line-height:1.25; color:#333;"><strong style="color:#111;">KEEP &amp; COLLECT</strong><br/>${esc(card.qrCaption || pack.qrCaption)}</div>
                        <div class="gcard-back-qr" style="width:32px; height:32px;" title="${esc(card.qrUrl || pack.qrUrl)}">${card.qrSvg || pack.qrSvg}</div>
                      </div>
                    </div>`
                  : `<div style="display:flex; flex-direction:column; justify-content:space-between;">
                      <div style="align-self:flex-end; border:1px dashed #666; width:26px; height:30px; font-size:4.8px; display:flex; align-items:center; justify-content:center; text-align:center; color:#555;">STAMP /<br/>HAND</div>
                      <div>
                        <div style="font-family:'Lora',serif; font-style:italic; font-size:6.5px; border-bottom:1px solid #888; padding-bottom:1px;">To:</div>
                        <div class="gcard-back-line"></div>
                        <div class="gcard-back-line"></div>
                      </div>
                      <div style="height:14px;"></div>
                    </div>`
              }
            </div>`;

      const qrTestHtml =
        state.viewSide === 'back'
          ? `<a href="${esc(card.qrUrl || pack.qrUrl)}" target="_blank" rel="noopener" class="gcard-qr-test" title="Open ${esc(card.qrUrl || pack.qrUrl)} in a new tab">Test QR ↗</a>`
          : '';

      el.innerHTML = `
        <button type="button" class="gcard-face-btn">
          <div class="gcard-face">${faceHtml}</div>
          <span style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;"> — Add Card ${esc(card.num)} to custom 4-card sheet</span>
        </button>
        <div class="gcard-foot">
          <span style="font-weight:600; color:#334155; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${esc(card.motto)}</span>
          <span class="gcard-foot-right">
            ${qrTestHtml}
            <button type="button" class="btn btn-xs btn-fill4" aria-label="×4 — Fill all 4 custom slots with Card ${esc(card.num)}: ${esc(card.title)}" title="Fill all 4 custom slots with this plate">×4</button>
            <button type="button" class="gcard-slot-pill btn-add-slot" aria-label="${selected ? 'Slot ' + (slotIdx + 1) + ' — Card ' + esc(card.num) + ', click to assign next slot' : 'Mix — add Card ' + esc(card.num) + ' to custom 4-card sheet'}">${selected ? 'SLOT ' + (slotIdx + 1) : '+ Mix'}</button>
          </span>
        </div>
      `;

      const openMixer = () => {
        const det = document.getElementById('custom-sheet-builder');
        if (det) det.open = true;
      };

      el.querySelector('.btn-fill4').addEventListener('click', (e) => {
        e.stopPropagation();
        state.slots = [card.num, card.num, card.num, card.num];
        state.nextSlotIdx = 0;
        openMixer();
        renderSlots();
        renderGallery();
        toast(`Filled all 4 custom slots with Card ${card.num} (${card.title}).`);
      });

      const pick = () => {
        const assigned = state.nextSlotIdx + 1;
        state.slots[state.nextSlotIdx] = card.num;
        state.nextSlotIdx = (state.nextSlotIdx + 1) % 4;
        openMixer();
        renderSlots();
        renderGallery();
        toast(`Added Card ${card.num} (${card.title}) to custom Slot ${assigned}.`);
      };
      el.querySelector('.gcard-face-btn').addEventListener('click', pick);
      el.querySelector('.btn-add-slot').addEventListener('click', pick);

      host.appendChild(el);
    });
  }

  function renderFrontCell(card, pack, totalCards) {
    if (!card) return `<div class="postcard-empty" aria-hidden="true"></div>`;
    const accent = state.mono ? '#111827' : card.accentHex || pack.accentHex;
    const fit = card.fit === 'contain' ? 'contain' : 'cover';
    const matStyle = fit === 'contain' ? `background:${esc(card.matColor || '#171412')};` : 'background:#f5f2eb;';
    const imgFilter = state.mono ? 'grayscale(100%) contrast(1.06)' : 'none';
    const scale = Number(card.scale || 1);
    const tx =
      scale !== 1
        ? `transform:scale(${scale}); transform-origin:${esc(card.objectPosition || 'center center')};`
        : '';
    const numLabel = pack.isUnit
      ? `${pack.packTag} · NO. ${card.num}/${String(totalCards).padStart(2, '0')}`
      : `${pack.packTag} · NO. ${card.num}`;

    return `
      <div class="postcard-front" data-card="${esc(card.num)}">
        <div class="pf-frame">
          <div class="pf-art-box ${fit === 'contain' ? 'pf-img-contain' : ''}" style="${matStyle}">
            <img src="${esc(card.image)}" alt="${esc(card.title)}" class="pf-art-img" style="object-fit:${fit}; object-position:${esc(card.objectPosition || 'center center')}; filter:${imgFilter}; ${tx}" />
          </div>
          <div class="pf-plinth" style="border-top-color:${esc(accent)};">
            <div class="pf-plinth-left">
              <div class="pf-title">${esc(card.title)}</div>
              <div class="pf-meta">${esc(card.era)} · <span class="pf-motto" style="color:${esc(accent)};">${esc(card.motto)}</span></div>
            </div>
            <div class="pf-plinth-right-wrap">
              <div class="pf-plinth-right">
                <div class="pf-crest" style="color:${esc(accent)};">${esc(pack.crestLabel)}</div>
                <div class="pf-num">${esc(numLabel)}</div>
              </div>
            </div>
          </div>
        </div>
      </div>`;
  }

  function renderBackCell(sheetIdx, card, idx, pack, habits, totalCards, brandUrl) {
    if (!card) return `<div class="postcard-empty" aria-hidden="true"></div>`;
    const rotCls = state.duplex === 'long' ? ' rot-180' : '';
    const habitsHtml = habits
      .map((h) => `<div class="pb-habit"><span class="pb-box"></span><span class="pb-habit-label">${esc(h)}</span></div>`)
      .join('');
    const isHand = state.mode === 'hand';
    const qrSvgHtml = card.qrSvg || pack.qrSvg;
    const qrTargetUrl = card.qrUrl || pack.qrUrl;
    const qrPromoLabel = card.qrCaption || pack.qrCaption;
    const msgHtml = isHand
      ? `<div class="pb-lines pb-lines-hand"><div class="pb-line"></div><div class="pb-line"></div><div class="pb-line"></div><div class="pb-line"></div><div class="pb-line"></div></div>`
      : `<div class="pb-lines"><div class="pb-line"></div><div class="pb-line"></div><div class="pb-line"></div><div class="pb-line"></div></div>`;
    const eyebrow = pack.isUnit
      ? `HISTORYSTEP · PRAISE POSTCARD · ${pack.packTag} · ${card.num}/${String(totalCards).padStart(2, '0')}`
      : `HISTORYSTEP · PRAISE POSTCARD · ${pack.packTag} · NO. ${card.num}`;
    const rightHtml = isHand
      ? `<div class="pb-right pb-right-hand">
          <div class="pb-hand-seal">${postmarkSvg(sheetIdx, `h-${idx}-${card.num}`, true)}</div>
          <div class="pb-award-card">
            <div class="pb-award-kicker">★ AWARDED TO ★</div>
            <div class="pb-award-line"><span class="pb-award-lbl">Pupil:</span><span class="pb-addr-rule"></span></div>
            <div class="pb-award-line"><span class="pb-award-lbl">Class:</span><span class="pb-addr-rule"></span></div>
          </div>
          <div class="pb-collector-box pb-collector-qr">
            <div class="pb-coll-copy">
              <div class="pb-coll-kicker">KEEP &amp; COLLECT</div>
              <div class="pb-coll-pack">${esc(pack.shortLabel)} · ${esc(card.num)}/${String(totalCards).padStart(2, '0')}</div>
              <div class="pb-coll-promo">${esc(qrPromoLabel)}</div>
              <div class="pb-coll-url">${esc(brandUrl)}</div>
            </div>
            <div class="pb-qr-box pb-qr-box-lg" aria-label="QR code to ${esc(qrTargetUrl)}">${qrSvgHtml}</div>
          </div>
        </div>`
      : `<div class="pb-right">
          <div class="pb-postage-row">
            <div class="pb-postmark-wrap">${postmarkSvg(sheetIdx, `${idx}-${card.num}`, false)}</div>
            <div class="pb-stamp-box"><span>AFFIX</span><span>STAMP</span><span class="pb-stamp-or">OR HAND</span><span>DELIVER</span></div>
          </div>
          <div class="pb-address">
            <div class="pb-addr-line"><span class="pb-to">To:</span><span class="pb-addr-rule"></span></div>
            <div class="pb-addr-line"><span class="pb-addr-rule"></span></div>
            <div class="pb-addr-line"><span class="pb-addr-rule"></span></div>
            <div class="pb-addr-line"><span class="pb-addr-rule"></span></div>
          </div>
          <div class="pb-clear-zone" aria-hidden="true"></div>
        </div>`;

    const curatorHtml = isHand
      ? `<div class="pb-curator">
          <div class="pb-curator-copy">
            <div class="pb-curator-text"><strong>${esc(card.title)}:</strong> ${esc(card.curatorsNote)}</div>
            <div class="pb-credit">${esc(card.credit)}</div>
          </div>
        </div>`
      : `<div class="pb-curator">
          <div class="pb-curator-copy">
            <div class="pb-curator-text"><strong>${esc(card.title)}:</strong> ${esc(card.curatorsNote)}</div>
            <div class="pb-credit">${esc(card.credit)}</div>
            <div class="pb-qr-promo">HistoryStep · ${esc(qrPromoLabel)} (${esc(brandUrl)})</div>
          </div>
          <div class="pb-qr-box" aria-label="QR code to ${esc(qrTargetUrl)}">${qrSvgHtml}</div>
        </div>`;

    return `
      <div class="postcard-back${isHand ? ' postcard-back--hand' : ''}${rotCls}" data-card="${esc(card.num)}">
        <div class="pb-inner">
          <div class="pb-left">
            <div class="pb-header-row">
              ${state.schoolLogo ? `<img class="pb-logo" src="${esc(state.schoolLogo)}" alt="" />` : ''}
              <div class="pb-header-text">
                <div class="pb-eyebrow">${esc(eyebrow)}</div>
                <div class="pb-dept" data-department-name="${esc(getDeptName())}"><span class="school-brand-target">${esc(getDeptName())}</span></div>
              </div>
            </div>
            <div class="pb-habits">${habitsHtml}</div>
            ${msgHtml}
            <div class="pb-sig-row">
              <div class="pb-sig-field"><span>Signed:</span><span class="pb-sig-rule"></span></div>
              <div class="pb-sig-field pb-date-field"><span>Date:</span><span class="pb-sig-rule"></span></div>
            </div>
            ${curatorHtml}
          </div>
          <div class="pb-divider"></div>
          ${rightHtml}
        </div>
      </div>`;
  }

  function renderPrintSheets(printMode = 'all') {
    const root = document.getElementById('print-root');
    if (!root) return;
    const pack = getActivePack();
    const habits = getHabits();
    const totalCards = pack.cards.length;
    const brandUrl = state.seriesData.brandUrl || 'historystep.co.uk';
    const guides = `<div class="cut-v"></div><div class="cut-h"></div><div class="tick tick-t"></div><div class="tick tick-b"></div><div class="tick tick-l"></div><div class="tick tick-r"></div>`;

    const chunks = [];
    if (printMode === 'custom4') {
      chunks.push(state.slots.map((num, idx) => ({ card: getCard(num), idx })));
    } else {
      for (let i = 0; i < pack.cards.length; i += 4) {
        const group = [];
        for (let j = 0; j < 4; j++) {
          group.push({ card: pack.cards[i + j] || null, idx: j });
        }
        chunks.push(group);
      }
    }

    root.innerHTML = chunks
      .map((slotObjs, sIdx) => {
        const frontHtml = slotObjs.map(({ card }) => renderFrontCell(card, pack, totalCards)).join('');
        const backOrder =
          state.duplex === 'long'
            ? [slotObjs[2], slotObjs[3], slotObjs[0], slotObjs[1]]
            : [slotObjs[1], slotObjs[0], slotObjs[3], slotObjs[2]];
        const backHtml = backOrder
          .map(({ card, idx }) => renderBackCell(sIdx, card, idx, pack, habits, totalCards, brandUrl))
          .join('');
        return `<section class="sheet sheet-front" data-sheet-index="${sIdx}">${frontHtml}${guides}</section><section class="sheet sheet-back" data-sheet-index="${sIdx}">${backHtml}${guides}</section>`;
      })
      .join('');
  }

  async function copyPackLink(btn) {
    const url = new URL(window.location.href);
    if (state.activePackId !== 'series1') url.searchParams.set('pack', state.activePackId);
    else url.searchParams.delete('pack');
    if (state.mode === 'hand') url.searchParams.set('mode', 'hand');
    else url.searchParams.delete('mode');
    const text = url.toString();

    let copied = false;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text);
        copied = true;
      }
    } catch {
      copied = false;
    }
    if (!copied) {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        copied = document.execCommand('copy');
        document.body.removeChild(ta);
      } catch {
        copied = false;
      }
    }
    if (btn) {
      const orig = btn.dataset.origLabel || btn.textContent;
      btn.dataset.origLabel = orig;
      btn.classList.toggle('is-copied', copied);
      btn.textContent = copied ? 'Link Copied!' : 'Copy Failed';
      clearTimeout(btn._t);
      btn._t = setTimeout(() => {
        btn.classList.remove('is-copied');
        btn.textContent = orig;
      }, 2200);
    }
    toast(copied ? `Copied direct link for ${getActivePack().shortLabel}.` : 'Could not copy link automatically.');
  }

  function wireControls() {
    const searchInput = document.getElementById('pack-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        state.searchQuery = e.target.value || '';
        renderPackFinder();
      });
    }

    document.querySelectorAll('[data-mode-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.mode = btn.getAttribute('data-mode-btn') === 'hand' ? 'hand' : 'postal';
        savePrefs();
        syncUrlToActivePack();
        renderCommandBar();
        renderGallery();
        renderPrintSheets('all');
      });
    });

    document.querySelectorAll('[data-duplex-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.duplex = btn.getAttribute('data-duplex-btn') === 'long' ? 'long' : 'short';
        savePrefs();
        renderCommandBar();
        renderPrintSheets('all');
      });
    });

    const monoChk = document.getElementById('chk-mono');
    if (monoChk) {
      monoChk.addEventListener('change', (e) => {
        state.mono = Boolean(e.target.checked);
        savePrefs();
        renderCommandBar();
        renderSlots();
        renderGallery();
        renderPrintSheets('all');
      });
    }

    const deptInput = document.getElementById('input-dept-name');
    if (deptInput) {
      deptInput.value = state.deptName === DEFAULT_DEPARTMENT_NAME ? '' : state.deptName;
      deptInput.addEventListener('input', (e) => {
        state.deptName = e.target.value.trim().slice(0, 48) || DEFAULT_DEPARTMENT_NAME;
        savePrefs();
        renderCommandBar();
        renderGallery();
        renderPrintSheets('all');
      });
    }

    const logoInput = document.getElementById('input-school-logo');
    const btnUploadLogo = document.getElementById('btn-upload-logo');
    const btnChangeLogo = document.getElementById('btn-change-logo');
    const btnRemoveLogo = document.getElementById('btn-remove-logo');
    const openLogoPicker = () => {
      if (!logoInput) return;
      logoInput.value = '';
      logoInput.click();
    };
    if (btnUploadLogo) btnUploadLogo.addEventListener('click', openLogoPicker);
    if (btnChangeLogo) btnChangeLogo.addEventListener('click', openLogoPicker);
    if (logoInput) {
      logoInput.addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try {
          const dataUrl = await rasterizeLogoFile(file);
          state.schoolLogo = dataUrl;
          const stored = saveLogo(dataUrl);
          renderLogoControl();
          renderCommandBar();
          renderGallery();
          renderPrintSheets('all');
          toast(
            stored
              ? 'School logo added locally for back-card printing. Click Preview Backs to inspect.'
              : 'School logo added for this session (browser storage full). Click Preview Backs to inspect.',
          );
        } catch (err) {
          toast(err && err.message ? err.message : 'Could not load logo image.');
        } finally {
          logoInput.value = '';
        }
      });
    }
    if (btnRemoveLogo) {
      btnRemoveLogo.addEventListener('click', () => {
        state.schoolLogo = '';
        saveLogo('');
        renderLogoControl();
        renderCommandBar();
        renderGallery();
        renderPrintSheets('all');
        toast('School logo removed.');
      });
    }

    const btnPrintAll = document.getElementById('btn-print-all');
    if (btnPrintAll) {
      btnPrintAll.addEventListener('click', () => {
        renderPrintSheets('all');
        window.print();
      });
    }

    const btnPrintCustom = document.getElementById('btn-print-custom');
    if (btnPrintCustom) {
      btnPrintCustom.addEventListener('click', () => {
        renderPrintSheets('custom4');
        window.print();
      });
    }

    const btnCopyPack = document.getElementById('btn-copy-pack-link');
    if (btnCopyPack) {
      btnCopyPack.addEventListener('click', () => copyPackLink(btnCopyPack));
    }

    const btnFront = document.getElementById('btn-view-front');
    const btnBack = document.getElementById('btn-view-back');
    if (btnFront && btnBack) {
      btnFront.addEventListener('click', () => {
        state.viewSide = 'front';
        btnFront.setAttribute('aria-pressed', 'true');
        btnBack.setAttribute('aria-pressed', 'false');
        renderGallery();
      });
      btnBack.addEventListener('click', () => {
        state.viewSide = 'back';
        btnBack.setAttribute('aria-pressed', 'true');
        btnFront.setAttribute('aria-pressed', 'false');
        renderGallery();
      });
    }
  }

  async function init() {
    const [sRes, uRes] = await Promise.all([
      fetch('/data/praise_postcards_series1.json'),
      fetch('/data/praise_postcards_units.json'),
    ]);
    if (!sRes.ok) throw new Error('Could not load Series I postcard data.');
    state.seriesData = await sRes.json();
    state.unitsData = uRes.ok
      ? await uRes.json()
      : { units: [], defaultHabits: state.seriesData.praiseHabits };

    buildAllPacks();

    const validExplicitPack =
      state.hasExplicitPackParam && state.packById.has(state.activePackId);
    if (!state.packById.has(state.activePackId)) {
      state.activePackId = 'series1';
    }

    const initPack = getActivePack();
    state.slots = initPack.cards.slice(0, 4).map((c) => c.num);

    const browserDet = document.getElementById('pack-browser-details');
    if (browserDet) {
      // Collapse picker when jumping straight to a specific unit pack so cards sit above the fold
      browserDet.open = !validExplicitPack;
    }

    wireControls();
    renderLogoControl();
    renderMyUnitsBar();
    renderPackFinder();
    renderCommandBar();
    renderSlots();
    renderGallery();
    renderPrintSheets('all');

    if (window.location.hash === '#my-units') {
      document.getElementById('my-units-bar')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  init().catch((err) => {
    const g = document.getElementById('gallery-grid');
    if (g) g.textContent = 'Error loading Praise Postcards: ' + err.message;
  });
})();
