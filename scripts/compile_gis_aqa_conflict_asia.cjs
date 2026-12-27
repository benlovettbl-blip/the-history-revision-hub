/**
 * scripts/compile_gis_aqa_conflict_asia.cjs (v2 — Historical GIS)
 * AQA GCSE (9–1) History Paper 1 Sec B (8145/1B/D): Conflict in Asia, 1950–1975
 */
const path = require('path');
const {
  PAL,
  ROOT,
  loadHistWorld,
  byNames,
  makeMercatorProj,
  createEraAtlasContext,
  verifySvgBatch,
} = require('./lib/era_atlas_kit.cjs');

const OUT_DIR = path.join(ROOT, 'public', 'images', 'aqa_conflict_asia', 'atlas');
const QA_DIR = 'C:/Users/fives/.gemini/antigravity/brain/d7fbb398-4b01-4620-9794-5a7444a18c34/scratch/wave4_qa';

function buildMap1() {
  const mapId = 'asia1';
  const bbox = [121.0, 33.4, 134.8, 43.2];
  const proj = makeMercatorProj(...bbox);
  const ctx = createEraAtlasContext({ mapId, proj, bbox, gratStep: [2, 2] });

  const w1960 = loadHistWorld('1960');
  const dprk = byNames(w1960, ["Korea, Democratic People's Republic of", 'China']);
  const rok = byNames(w1960, ['Korea, Republic of']);
  const japan = byNames(w1960, ['Japan']);

  const territoriesSvg =
    ctx.featureFill(dprk, PAL.crimsonFill, 0.72, PAL.crimsonStroke, 1.1) +
    ctx.featureFill(rok, PAL.sapphireFill, 0.78, PAL.sapphireStroke, 1.15) +
    ctx.featureFill(japan, PAL.sageFill, 0.45, PAL.sageStroke, 0.85);

  const bordersSvg = ctx.featureStroke([...dprk, ...rok, ...japan], '#6b5f4b', 0.85, '', 0.75);

  const overlaySvg = [
    ctx.routeLine([[124.2, 38.0], [129.4, 38.0]], '#0f1c2e', 2.8, '7,5', '', false, true),
    ctx.routeLine([[126.6, 37.95], [127.0, 37.4], [127.6, 36.4], [128.4, 35.7]], '#991b1b', 2.4, '', `arr_red_${mapId}`, true, true),
    ctx.routeLine([[125.1, 37.0], [126.4, 37.42]], '#1d4ed8', 2.8, '', `arr_blue_${mapId}`, false, true),
    ctx.routeLine([[126.8, 39.2], [126.2, 40.1], [125.4, 40.4]], '#1d4ed8', 2.3, '5,3', `arr_blue_${mapId}`, true, true),
    ctx.routeLine([[125.9, 41.2], [127.1, 40.4], [127.2, 39.2]], '#7f1d1d', 2.5, '6,3', `arr_red_${mapId}`, true, true),
    ctx.seaLabel(123.5, 36.5, 'YELLOW SEA'),
    ctx.seaLabel(131.5, 37.8, 'EAST SEA / SEA OF JAPAN'),
    ctx.polLabel(124.2, 41.6, 'CHINA (MANCHURIA)'),
    ctx.polLabel(126.9, 39.7, 'NORTH KOREA'),
    ctx.polLabel(127.8, 36.3, 'SOUTH KOREA'),
    ctx.cityDot(125.76, 39.04, 'Pyongyang', -10, -6, 'end'),
    ctx.cityDot(127.0, 37.56, 'Seoul', 10, -4, 'start'),
    ctx.cityDot(129.04, 35.18, 'Pusan', 10, 4, 'start'),
    ctx.pinAndCallout({ num: '1', lon: 124.8, lat: 40.2, boxX: 24, boxY: 268, boxW: 342, color: '#7f1d1d', title: '1. Yalu River Border (Oct 1950)', sub: 'UN push towards China triggered Mao’s intervention' }),
    ctx.pinAndCallout({ num: '2', lon: 126.64, lat: 37.46, boxX: 24, boxY: 425, boxW: 342, color: '#1d4ed8', title: '2. Inchon Landings (15 Sept 1950)', sub: 'MacArthur’s amphibious flank cut North Korean lines' }),
    ctx.pinAndCallout({ num: '3', lon: 128.7, lat: 35.4, boxX: 24, boxY: 590, boxW: 342, color: '#1d4ed8', title: '3. Pusan Perimeter (Aug–Sept 1950)', sub: 'US & ROK troops held southeast behind Naktong' }),
    ctx.pinAndCallout({ num: '4', lon: 127.2, lat: 40.48, boxX: 966, boxY: 94, boxW: 404, color: '#7f1d1d', title: '4. Chosin Reservoir (Nov–Dec 1950)', sub: 'Chinese PVA under Peng Dehuai forced UN retreat' }),
    ctx.pinAndCallout({ num: '5', lon: 126.68, lat: 37.96, boxX: 966, boxY: 326, boxW: 404, color: '#b45309', title: '5. Panmunjom & 38th Parallel (1951–53)', sub: 'Stalemate & POW talks ended in July 1953 Armistice' }),
    ctx.pinAndCallout({ num: '6', lon: 128.9, lat: 38.0, boxX: 966, boxY: 560, boxW: 404, color: '#0f1c2e', title: '6. Trench Stalemate & Air War (1951–53)', sub: 'Two years of attrition near DMZ; 3m+ Koreans killed' }),
  ].join('\n');

  const legendSvg = ctx.legendBox({
    x: 24, y: 80, w: 344, title: 'PART 1 • CONFLICT IN KOREA (1950–1953)',
    items: [
      { color: PAL.crimsonFill, stroke: PAL.crimsonStroke, label: 'North Korea (DPRK) & China' },
      { color: PAL.sapphireFill, stroke: PAL.sapphireStroke, label: 'South Korea (ROK) & UN Zone' },
      { type: 'line', color: '#991b1b', label: 'KPA / Chinese PVA Offensives' },
      { type: 'line', color: '#1d4ed8', label: 'Inchon Landing & UN Drive North' },
    ],
    note: 'July 1953 Armistice restored division near 38°N.',
  });

  return ctx.render({
    eyebrow: 'AQA GCSE HISTORY (8145/1B/D) • PART 1: CONFLICT IN KOREA, 1950–1953',
    title: 'Korean War Campaigns: 38th Parallel, Pusan, Inchon, Chosin & Panmunjom (1950–1953)',
    pillText: 'PART 1 • 1950–1953',
    footerBadge: 'AQA 8145/1B/D',
    footerLeft: 'Cold War containment turned Korea’s 38th parallel partition into a three-year UN–US–Chinese war ending near the original line.',
    footerSub: 'Reference Map: Yalu River border, Pyongyang, 38th Parallel, Panmunjom, Inchon, Seoul, Chosin Reservoir & Pusan Perimeter.',
    territoriesSvg,
    bordersSvg,
    inlandWaterSvg: ctx.neLakesSvg({ minAreaDeg: 0.04 }),
    riversSvg: ctx.neRiversSvg({ maxScaleRank: 7, width: 1.45 }),
    overlaySvg,
    legendSvg,
  });
}

function buildVietnamCommon({ mapId, isPart3 }) {
  const bbox = [99.5, 8.2, 113.5, 23.4];
  const proj = makeMercatorProj(...bbox);
  const ctx = createEraAtlasContext({ mapId, proj, bbox, gratStep: [4, 4] });

  const w1960 = loadHistWorld('1960');
  const vn = byNames(w1960, ['Vietnam']);
  const laos = byNames(w1960, ['Laos']);
  const cambodia = byNames(w1960, ['Cambodia']);
  const vnClipD = vn.map((f) => ctx.featurePathD(f, 0.55)).filter(Boolean).map((d) => `<path d="${d}"/>`).join('');

  const northMask = [[101.0, 24.5], [111.0, 24.5], [111.0, 17.0], [101.0, 17.0], [101.0, 24.5]];
  const southMask = [[101.0, 17.0], [111.0, 17.0], [111.0, 7.0], [101.0, 7.0], [101.0, 17.0]];

  const territoriesSvg = isPart3
    ? ctx.featureFill(laos, PAL.ochreFill, 0.58, PAL.ochreStroke, 1.0) +
      ctx.featureFill(cambodia, PAL.amberFill, 0.65, PAL.amberStroke, 1.0) +
      (vnClipD
        ? `<g clip-path="url(#vn_clip_${mapId})">${ctx.polyTint(northMask, PAL.crimsonFill, 0.55)}${ctx.polyTint(southMask, PAL.sapphireFill, 0.5)}</g>` +
          ctx.featureStroke(vn, '#5a4e3c', 1.0, '', 0.85)
        : '')
    : ctx.featureFill([...laos, ...cambodia], '#e9dfc7', 0.65, '#8a7c63', 0.8) +
      (vnClipD
        ? `<g clip-path="url(#vn_clip_${mapId})">${ctx.polyTint(northMask, PAL.crimsonFill, 0.8)}${ctx.polyTint(southMask, PAL.sapphireFill, 0.78)}</g>` +
          ctx.featureStroke(vn, '#5a4e3c', 1.0, '', 0.85)
        : '');

  const bordersSvg = ctx.featureStroke(byNames(w1960, ['Thailand', 'China']), '#7c6e58', 0.8, '', 0.68);

  if (!isPart3) {
    const overlaySvg = [
      ctx.routeLine([[105.4, 17.0], [107.7, 17.0]], '#0f1c2e', 2.8, '6,4', '', false, true),
      ctx.routeLine([[105.6, 18.2], [105.9, 17.0], [106.3, 15.6], [106.7, 14.1], [106.2, 12.2], [106.4, 11.2]], '#b45309', 3.0, '7,4', `arr_amber_${mapId}`, true, true),
      ctx.routeLine([[106.4, 16.4], [107.58, 16.46]], '#991b1b', 2.2, '', `arr_red_${mapId}`, false, true),
      ctx.routeLine([[106.1, 11.2], [106.7, 10.78]], '#991b1b', 2.2, '', `arr_red_${mapId}`, false, true),
      ctx.seaLabel(108.1, 18.7, 'GULF OF TONKIN'),
      ctx.seaLabel(111.0, 13.8, 'SOUTH CHINA SEA'),
      ctx.polLabel(103.6, 19.3, 'LAOS'),
      ctx.polLabel(104.8, 12.7, 'CAMBODIA'),
      ctx.polLabel(101.3, 15.2, 'THAILAND'),
      ctx.cityDot(105.83, 21.03, 'Hanoi', 9, -4, 'start'),
      ctx.cityDot(108.21, 16.05, 'Da Nang', 9, 4, 'start'),
      ctx.cityDot(106.63, 10.82, 'Saigon', -9, 12, 'end'),
      ctx.pinAndCallout({ num: '1', lon: 103.01, lat: 21.39, boxX: 24, boxY: 265, boxW: 342, color: '#7f1d1d', title: '1. Dien Bien Phu (May 1954)', sub: 'Giap defeated France; Geneva split Vietnam at 17°N' }),
      ctx.pinAndCallout({ num: '2', lon: 106.0, lat: 15.8, boxX: 24, boxY: 425, boxW: 342, color: '#b45309', title: '2. Ho Chi Minh Trail (1959–75)', sub: 'Laos & Cambodia jungle route supplied NLF/VC' }),
      ctx.pinAndCallout({ num: '3', lon: 106.46, lat: 11.14, boxX: 24, boxY: 585, boxW: 342, color: '#1d4ed8', title: '3. Cu Chi Tunnels & Saigon (1968)', sub: 'Tet Embassy raid shocked US viewers despite losses' }),
      ctx.pinAndCallout({ num: '4', lon: 107.6, lat: 20.1, boxX: 966, boxY: 92, boxW: 404, color: '#1d4ed8', title: '4. Gulf of Tonkin & Rolling Thunder', sub: 'Aug 1964 USS Maddox clash triggered 1965 bombing' }),
      ctx.pinAndCallout({ num: '5', lon: 107.58, lat: 16.46, boxX: 966, boxY: 324, boxW: 404, color: '#7f1d1d', title: '5. 17th Parallel DMZ & Battle of Hue', sub: '1965 US Marines landed nearby; fierce 1968 Tet siege' }),
      ctx.pinAndCallout({ num: '6', lon: 108.88, lat: 15.16, boxX: 966, boxY: 556, boxW: 404, color: '#0f1c2e', title: '6. My Lai, Quang Ngai (16 Mar 1968)', sub: 'US massacre of ~500 civilians deepened protest' }),
    ].join('\n');

    const legendSvg = ctx.legendBox({
      x: 24, y: 80, w: 344, title: 'PART 2 • ESCALATION IN VIETNAM (1954–68)',
      items: [
        { color: PAL.crimsonFill, stroke: PAL.crimsonStroke, label: 'North Vietnam (DRV — Communist)' },
        { color: PAL.sapphireFill, stroke: PAL.sapphireStroke, label: 'South Vietnam (RVN — US-Backed)' },
        { type: 'line', color: '#b45309', dash: '5,3', label: 'Ho Chi Minh Trail (Laos/Cambodia)' },
        { type: 'line', color: '#991b1b', label: '1968 Tet Offensive Strikes' },
      ],
      note: '1954 Geneva divided Vietnam at the 17th parallel.',
    });

    return ctx.render({
      eyebrow: 'AQA GCSE HISTORY (8145/1B/D) • PART 2: ESCALATION IN VIETNAM, 1954–1968',
      title: 'Escalation Across Divided Vietnam: Dien Bien Phu, 17th Parallel, Trail & Tet (1954–1968)',
      pillText: 'PART 2 • 1954–1968',
      footerBadge: 'AQA 8145/1B/D',
      footerLeft: 'US involvement grew from Domino Theory and advisers to 536,000 troops, Rolling Thunder, and Tet 1968.',
      footerSub: 'Reference Map: Dien Bien Phu, Hanoi, Gulf of Tonkin, 17th Parallel DMZ, Da Nang, Hue, My Lai, Cu Chi & Saigon.',
      extraDefs: vnClipD ? `<clipPath id="vn_clip_${mapId}">${vnClipD}</clipPath>` : '',
      territoriesSvg,
      bordersSvg,
      inlandWaterSvg: ctx.neLakesSvg({ minAreaDeg: 0.05 }),
      riversSvg: ctx.neRiversSvg({ maxScaleRank: 6, width: 1.4 }),
      overlaySvg,
      legendSvg,
    });
  }

  // Part 3: 1969–1975
  const overlaySvg = [
    ctx.routeLine([[107.1, 16.9], [108.1, 15.8], [108.0, 12.6], [107.5, 11.4], [106.66, 10.82]], '#991b1b', 3.0, '', `arr_red_${mapId}`, true, true),
    ctx.routeLine([[106.68, 10.78], [107.6, 9.6], [108.8, 9.2]], '#1d4ed8', 2.8, '5,3', `arr_blue_${mapId}`, true, true),
    ctx.seaLabel(108.1, 18.7, 'GULF OF TONKIN'),
    ctx.seaLabel(110.8, 13.8, 'SOUTH CHINA SEA'),
    ctx.polLabel(103.6, 19.3, 'LAOS'),
    ctx.polLabel(104.2, 12.3, 'CAMBODIA'),
    ctx.polLabel(104.6, 22.0, 'NORTH VIETNAM'),
    ctx.cityDot(105.83, 21.03, 'Hanoi', -10, -6, 'end'),
    ctx.cityDot(106.68, 20.84, 'Haiphong', 9, 4, 'start'),
    ctx.cityDot(106.63, 10.82, 'Saigon', -10, 10, 'end'),
    ctx.pinAndCallout({ num: '1', lon: 106.2, lat: 16.7, boxX: 24, boxY: 265, boxW: 342, color: '#b45309', title: '1. Laos Incursion: Lam Son 719 (1971)', sub: 'ARVN offensive tested Vietnamisation & failed' }),
    ctx.pinAndCallout({ num: '2', lon: 106.1, lat: 12.0, boxX: 24, boxY: 425, boxW: 342, color: '#b45309', title: '2. Cambodia Bombing & 1970 Incursion', sub: 'Secret Operation Menu sparked US protests' }),
    ctx.pinAndCallout({ num: '3', lon: 106.65, lat: 10.8, boxX: 24, boxY: 585, boxW: 342, color: '#7f1d1d', title: '3. Fall of Saigon (30 April 1975)', sub: 'NVA tanks entered Independence Palace; war ended' }),
    ctx.pinAndCallout({ num: '4', lon: 106.68, lat: 20.84, boxX: 966, boxY: 92, boxW: 404, color: '#7f1d1d', title: '4. Linebacker II & Peace Talks (Dec 1972)', sub: 'Christmas B-52 raids preceded 1973 Paris Accords' }),
    ctx.pinAndCallout({ num: '5', lon: 108.0, lat: 12.7, boxX: 966, boxY: 324, boxW: 404, color: '#991b1b', title: '5. 1975 NVA Spring Offensive', sub: 'With US aid cut, ARVN collapsed in 55 days' }),
    ctx.pinAndCallout({ num: '6', lon: 108.7, lat: 9.3, boxX: 966, boxY: 556, boxW: 404, color: '#1d4ed8', title: '6. Operation Frequent Wind (Apr 1975)', sub: 'US helicopters airlifted 7,000+ to USS Midway' }),
  ].join('\n');

  const legendSvg = ctx.legendBox({
    x: 24, y: 80, w: 344, title: 'PART 3 • ENDING THE WAR (1969–1975)',
    items: [
      { color: PAL.amberFill, stroke: PAL.amberStroke, label: 'Widened War: Cambodia & Laos (69–71)' },
      { type: 'line', color: '#991b1b', label: '1975 NVA Spring Offensive to Saigon' },
      { type: 'line', color: '#1d4ed8', dash: '5,3', label: 'Operation Frequent Wind Exit (1975)' },
    ],
    note: '1973 Paris Accords ended US ground combat role.',
  });

  return ctx.render({
    eyebrow: 'AQA GCSE HISTORY (8145/1B/D) • PART 3: ENDING CONFLICT, 1969–1975',
    title: 'Vietnamisation, Cambodia/Laos Incursions, Linebacker & the Fall of Saigon (1969–1975)',
    pillText: 'PART 3 • 1969–1975',
    footerBadge: 'AQA 8145/1B/D',
    footerLeft: 'Secret bombings of Cambodia and Laos widened the war even as US troops withdrew before Saigon fell in 1975.',
    footerSub: 'Reference Map: Hanoi/Haiphong (Linebacker II), Laos (1971), Cambodia (1969–70), Hue/Da Nang, Saigon & Seventh Fleet.',
    extraDefs: vnClipD ? `<clipPath id="vn_clip_${mapId}">${vnClipD}</clipPath>` : '',
    territoriesSvg,
    bordersSvg,
    inlandWaterSvg: ctx.neLakesSvg({ minAreaDeg: 0.05 }),
    riversSvg: ctx.neRiversSvg({ maxScaleRank: 6, width: 1.4 }),
    overlaySvg,
    legendSvg,
  });
}

verifySvgBatch([
  { outSvg: path.join(OUT_DIR, 'era_1_korea_1950_1953.svg'), build: buildMap1 },
  { outSvg: path.join(OUT_DIR, 'era_2_vietnam_escalation_1954_1968.svg'), build: () => buildVietnamCommon({ mapId: 'asia2', isPart3: false }) },
  { outSvg: path.join(OUT_DIR, 'era_3_indochina_endgame_1969_1975.svg'), build: () => buildVietnamCommon({ mapId: 'asia3', isPart3: true }) },
], { qaDir: QA_DIR, savePng: true }).catch((e) => { console.error(e); process.exit(1); });
