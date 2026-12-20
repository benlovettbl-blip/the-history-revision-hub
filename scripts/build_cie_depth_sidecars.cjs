/**
 * Shared Parameterized Sidecar & Engine Bank Compiler for Cambridge IGCSE (0470/0977) Depth Studies
 * Usage: node scripts/build_cie_depth_sidecars.cjs <unit_id>
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const UNIT_ID = process.argv[2];

const SIDECAR_CONFIGS = {
  cie_germany: {
    specFile: 'cie_0470_germany.json',
    optionCode: '0470/0977 Depth Study B',
    paperType: 'Cambridge IGCSE Depth Study',
    paperLabel: 'Paper 1 Sec B (20m: 4/6/10m) & Paper 4 (40m: 15m Account + 25m Discussion) • Zero SPaG',
    rootLabel: 'Germany, 1918–45',
    examDateBoundary: '1918–1945 (Syllabus 2027–2029)',
    contextBoundaryNote: 'Depth Study B covers 1918–1945 only (zero pre-1918 Kaiser narrative). Zero SPaG marks apply on Paper 1 and Paper 4.',
    constExportCorners: 'CIE_GERMANY_CORNERS',
    constExportStandoffs: 'CIE_GERMANY_STANDOFFS',
    constExportMock: 'MOCK_BANK_CIE_GERMANY',
    eras: [
      { id: 'era1', code: 'F1', badge: 'Focus 1', pillLabel: 'F1: Weimar Republic (1918–1929)', title: 'Focus 1: Was the Weimar Republic doomed from the start? (1918–1929)', color: '#0f766e', accent: '#14b8a6', softBg: '#f0fdfa', softBorder: '#99f6e4', mapUrl: '/images/cie_germany/atlas/cie_germany_era_1_weimar_1918_1929.svg', mapCaption: 'Reference Map: Weimar Germany — Versailles Losses, Ruhr Crisis & Diplomacy (1918–1929).' },
      { id: 'era2', code: 'F2', badge: 'Focus 2', pillLabel: 'F2: Hitler’s Rise (1919–1934)', title: 'Focus 2: Why was Hitler able to dominate Germany by 1934?', color: '#b45309', accent: '#f59e0b', softBg: '#fffbeb', softBorder: '#fde68a', mapUrl: '/images/cie_germany/atlas/cie_germany_era_2_rise_dictatorship_1929_1934.svg', mapCaption: 'Reference Map: Depression, NSDAP Expansion & Rise of Dictatorship (1929–1934).' },
      { id: 'era3', code: 'F3–4', badge: 'Focus 3–4', pillLabel: 'F3–4: Control & Daily Life (1933–1945)', title: 'Focuses 3–4: Nazi Control, Persecution, Daily Life & WWII (1933–1945)', color: '#b91c1c', accent: '#ef4444', softBg: '#fef2f2', softBorder: '#fecaca', mapUrl: '/images/cie_germany/atlas/cie_germany_era_3_nazi_germany_war_1933_1945.svg', mapCaption: 'Reference Map: Nazi Police State, Persecution, Allied Bombing & Collapse (1933–1945).' },
    ],
    eraIndexForLesson: (idx) => (idx < 3 ? 0 : idx < 6 ? 1 : 2),
    dateFenceForFocus: (num) => (num === 1 ? '1918–1929' : num === 2 ? '1919–1934' : '1933–1945'),
    rescueTop10: [
      { year: '1918', event: 'Kiel Mutiny & Armistice', significance: 'Kaiser abdicated 9 Nov; Ebert signed Armistice 11 Nov amid stab-in-the-back myth.' },
      { year: '1919', event: 'Weimar Constitution & Versailles', significance: 'Proportional voting + Article 48; Diktat, Art. 231, £6.6bn reparations.' },
      { year: '1923', event: 'Ruhr Crisis & Hyperinflation', significance: 'Passive resistance & printing money wiped out middle-class savings.' },
      { year: '1924–29', event: 'Stresemann’s Recovery', significance: 'Rentenmark, Dawes Plan, Locarno, League entry (1926), Young Plan.' },
      { year: '1929–32', event: 'Great Depression', significance: 'Recalled US loans left 6 million unemployed; Nazis hit 230 seats (July 1932).' },
      { year: 'Jan 1933', event: 'Hitler Appointed Chancellor', significance: 'Von Papen’s backstairs intrigue won Hindenburg’s approval legally.' },
      { year: '1933–34', event: 'Enabling Act & Long Knives', significance: 'Gleichschaltung crushed rivals; Röhm purged; personal Führer oath Aug 1934.' },
      { year: '1935–38', event: 'Nuremberg Laws & Kristallnacht', significance: 'Escalating antisemitism from stripped citizenship to violence & camps.' },
      { year: '1942–44', event: 'Wannsee & Total War', significance: 'Final Solution murdered 6 million Jews; Speer & 7m+ forced labourers ran war economy.' },
      { year: 'May 1945', event: 'Defeat & Collapse', significance: 'Hamburg/Dresden bombing, Hitler dead 30 Apr, unconditional surrender 8 May 1945.' },
    ],
    safeguarding: 'Teach Nazi persecution, Kristallnacht, the T4 programme, and the Holocaust with solemn historical dignity, zero dictator roleplay, and accurate victim/resistance voices.',
  },
  cie_russia: {
    specFile: 'cie_0470_russia.json',
    optionCode: '0470/0977 Depth Study C',
    paperType: 'Cambridge IGCSE Depth Study',
    paperLabel: 'Paper 1 Sec B (20m: 4/6/10m) & Paper 4 (40m: 15m Account + 25m Discussion) • Zero SPaG',
    rootLabel: 'Russia, 1905–41',
    examDateBoundary: '1905–1941 (Syllabus 2027–2029)',
    contextBoundaryNote: 'Depth Study C covers 1905–1941 only (zero post-1941 WWII/Cold War narrative). Zero SPaG marks apply on Paper 1 and Paper 4.',
    constExportCorners: 'CIE_RUSSIA_CORNERS',
    constExportStandoffs: 'CIE_RUSSIA_STANDOFFS',
    constExportMock: 'MOCK_BANK_CIE_RUSSIA',
    eras: [
      { id: 'era1', code: 'F1', badge: 'Focus 1', pillLabel: 'F1: Tsarist Collapse (1905–1917)', title: 'Focus 1: Why did the Tsarist regime collapse in 1917? (1905–1917)', color: '#1e3a8a', accent: '#3b82f6', softBg: '#eff6ff', softBorder: '#bfdbfe', mapUrl: '/images/cie_russia/atlas/cie_russia_era_1_tsarist_revolution_1905_1917.svg', mapCaption: 'Reference Map: Tsarist Russia, Western Borderlands & 1917 Revolution (1905–1917).' },
      { id: 'era2', code: 'F2', badge: 'Focus 2', pillLabel: 'F2: Bolshevik Power (1917–1924)', title: 'Focus 2: How did the Bolsheviks gain and consolidate power? (1917–1924)', color: '#b91c1c', accent: '#ef4444', softBg: '#fef2f2', softBorder: '#fecaca', mapUrl: '/images/cie_russia/atlas/cie_russia_era_2_civil_war_nep_1917_1928.svg', mapCaption: 'Reference Map: Brest-Litovsk Losses, Russian Civil War Fronts & Red Heartland (1917–1928).' },
      { id: 'era3', code: 'F3–4', badge: 'Focus 3–4', pillLabel: 'F3–4: Stalin’s USSR (1924–1941)', title: 'Focuses 3–4: Stalin’s Rule, Purges, Collectivisation & Plans (1924–1941)', color: '#7f1d1d', accent: '#dc2626', softBg: '#fef2f2', softBorder: '#fecaca', mapUrl: '/images/cie_russia/atlas/cie_russia_era_3_stalin_plans_terror_1928_1941.svg', mapCaption: 'Reference Map: Collectivisation Famine, Gulags & Five-Year Plan Giants (1928–1941).' },
    ],
    eraIndexForLesson: (idx) => (idx < 3 ? 0 : idx < 6 ? 1 : 2),
    dateFenceForFocus: (num) => (num === 1 ? '1905–1917' : num === 2 ? '1917–1924' : num === 3 ? '1924–1941' : '1928–1941'),
    rescueTop10: [
      { year: '1905', event: 'Bloody Sunday & October Manifesto', significance: 'Massacre shattered faith; Duma & Fundamental Laws saved Nicholas II.' },
      { year: '1911–12', event: 'Stolypin’s Murder & Lena Goldfields', significance: 'Reform stalled; troops killed 200+ miners, reviving bitter urban strikes.' },
      { year: 'Mar 1917', event: 'Abdication of Nicholas II', significance: 'WWI misery, Rasputin, Women’s Day strikes & garrison mutiny ended Romanovs.' },
      { year: 'Aug 1917', event: 'Kornilov Affair', significance: 'Kerensky armed Bolshevik Red Guards, handing them Soviet majorities.' },
      { year: 'Nov 1917', event: 'Bolshevik Seizure & Sovnarkom', significance: 'Trotsky’s MRC took Petrograd; early decrees paired with Cheka secret police.' },
      { year: 'Mar 1918', event: 'Treaty of Brest-Litovsk', significance: 'Lost a third of population & Ukraine for peace after closing Assembly.' },
      { year: '1918–21', event: 'Civil War, Kronstadt & NEP', significance: 'Red victory via Trotsky & Red Terror; famine & Kronstadt forced NEP retreat.' },
      { year: '1924–29', event: 'Stalin Defeats All Rivals', significance: 'General Secretary patronage + Socialism in One Country crushed Trotsky & Bukharin.' },
      { year: '1932–33', event: 'Collectivisation & Holodomor', significance: 'Dekulakisation, dead livestock & man-made famine killing millions.' },
      { year: '1936–39', event: 'Great Purges & Five-Year Plans', significance: 'Show Trials, 35k officers purged, NKVD/Gulags beside Magnitogorsk growth.' },
    ],
    safeguarding: 'Teach the 1921 Volga famine, Dekulakisation, the 1932–33 Holodomor and Kazakhstan famine, the Great Purges, and Gulags with solemn dignity and authentic victim/ordinary-citizen voices.',
  },
  cie_usa: {
    specFile: 'cie_0470_usa.json',
    optionCode: '0470/0977 Depth Study D',
    paperType: 'Cambridge IGCSE Depth Study',
    paperLabel: 'Paper 1 Sec B (20m: 4/6/10m) & Paper 4 (40m: 15m Account + 25m Discussion) • Zero SPaG',
    rootLabel: 'The USA, 1919–41',
    examDateBoundary: '1919–1941 (Syllabus 2027–2029)',
    contextBoundaryNote: 'Depth Study D covers 1919–1941 only (zero post-1941 WWII battles/Civil Rights/Cold War narrative). Zero SPaG marks apply on Paper 1 and Paper 4.',
    constExportCorners: 'CIE_USA_CORNERS',
    constExportStandoffs: 'CIE_USA_STANDOFFS',
    constExportMock: 'MOCK_BANK_CIE_USA',
    eras: [
      { id: 'era1', code: 'F1–2', badge: 'Focus 1–2', pillLabel: 'F1–2: Boom & Society (1919–1929)', title: 'Focuses 1–2: 1920s Economic Boom, Culture & Intolerance (1919–1929)', color: '#0f766e', accent: '#14b8a6', softBg: '#f0fdfa', softBorder: '#99f6e4', mapUrl: '/images/cie_usa/atlas/cie_usa_era_1_boom_1919_1929.svg', mapCaption: 'Reference Map: 1920s US Economic Boom, Industrial Belt & Great Migration (1919–1929).' },
      { id: 'era2', code: 'F3', badge: 'Focus 3', pillLabel: 'F3: Crash & Depression (1929–1933)', title: 'Focus 3: Wall Street Crash, Great Depression & Hoover (1929–1933)', color: '#991b1b', accent: '#ef4444', softBg: '#fef2f2', softBorder: '#fecaca', mapUrl: '/images/cie_usa/atlas/cie_usa_era_2_crash_depression_1929_1933.svg', mapCaption: 'Reference Map: Wall Street Crash, Industrial Job Losses & Dust Bowl States (1929–1933).' },
      { id: 'era3', code: 'F4', badge: 'Focus 4', pillLabel: 'F4: New Deal (1933–1941)', title: 'Focus 4: How successful was the New Deal? (1933–1941)', color: '#1e3a8a', accent: '#3b82f6', softBg: '#eff6ff', softBorder: '#bfdbfe', mapUrl: '/images/cie_usa/atlas/cie_usa_era_3_new_deal_1933_1941.svg', mapCaption: 'Reference Map: New Deal Alphabet Agencies, TVA Dams & Wartime Centres (1933–1941).' },
    ],
    eraIndexForLesson: (idx) => (idx < 6 ? 0 : idx < 9 ? 1 : 2),
    dateFenceForFocus: (num) => (num <= 2 ? '1919–1929' : num === 3 ? '1929–1933' : '1933–1941'),
    rescueTop10: [
      { year: '1920–24', event: 'Republican Boom & Tariffs', significance: 'Laissez-faire, tax cuts, Fordney-McCumber, Ford Model T & easy credit.' },
      { year: '1920–33', event: 'Prohibition & Al Capone', significance: 'Volstead Act fuelled speakeasies, bootleggers & corruption until 1933 repeal.' },
      { year: '1921–27', event: 'Quotas, KKK & Sacco-Vanzetti', significance: 'Nativism, 1890-based quotas, 4–5m Klan peak & Scopes Monkey Trial (1925).' },
      { year: 'Oct 1929', event: 'Wall Street Crash', significance: 'Overproduction & margin bets crashed on Black Thursday and Black Tuesday.' },
      { year: '1929–33', event: 'Great Depression & Dust Bowl', significance: '5,000+ bank collapses, 12m jobless, Hoovervilles & Okie migration west.' },
      { year: 'Jul 1932', event: 'Bonus Army & FDR Landslide', significance: 'MacArthur cleared veterans; Roosevelt swept 42 of 48 states in November.' },
      { year: '1933', event: 'Hundred Days & First New Deal', significance: 'Bank Holiday, fireside chats, CCC, AAA, NRA, PWA & 21 TVA dams.' },
      { year: '1935', event: 'Second New Deal & Opposition', significance: 'WPA, Wagner Act, Social Security; Huey Long, Coughlin & Liberty League.' },
      { year: '1935–37', event: 'Schechter & Court-Packing', significance: 'Court killed NRA/AAA; FDR’s court-packing failed but Court eased resistance.' },
      { year: '1939–41', event: 'Lend-Lease & WWII Mobilisation', significance: '9m idle in 1939; March 1941 Lend-Lease & Pearl Harbor ended the Depression.' },
    ],
    safeguarding: 'Teach Jim Crow segregation, lynching, the revived KKK, antisemitic rhetoric (Father Coughlin), and Depression poverty with solemn historical dignity and authentic marginalised voices.',
  },
  cie_ww1: {
    specFile: 'cie_0470_ww1.json',
    optionCode: '0470/0977 Depth Study A',
    paperType: 'Cambridge IGCSE Depth Study',
    paperLabel: 'Paper 1 Sec B (20m: 4/6/10m) & Paper 4 (40m: 15m Account + 25m Discussion) • Zero SPaG',
    rootLabel: 'First World War, 1914–18',
    examDateBoundary: '1914–11 November 1918 (Syllabus 2027–2029)',
    contextBoundaryNote: 'Depth Study A covers 1914 to the 11 November 1918 Armistice strictly (zero 1919 Treaty of Versailles detail). Zero SPaG marks apply on Paper 1 and Paper 4.',
    constExportCorners: 'CIE_WW1_CORNERS',
    constExportStandoffs: 'CIE_WW1_STANDOFFS',
    constExportMock: 'MOCK_BANK_CIE_WW1',
    eras: [
      { id: 'era1', code: 'F1', badge: 'Focus 1', pillLabel: 'F1: Western Front (1914–1917)', title: 'Focus 1: Western Front Stalemate & Attrition (1914–1917)', color: '#7f1d1d', accent: '#ef4444', softBg: '#fef2f2', softBorder: '#fecaca', mapUrl: '/images/cie_ww1/atlas/cie_ww1_era_1_western_front_1914_1916.svg', mapCaption: 'Reference Map: Western Front trench line from Switzerland to the North Sea (1914–1916).' },
      { id: 'era2', code: 'F2–3', badge: 'Focus 2–3', pillLabel: 'F2–3: Global & Home Fronts (1914–1918)', title: 'Focuses 2–3: Other Fronts, Sea War & Home Fronts (1914–1918)', color: '#0f766e', accent: '#14b8a6', softBg: '#f0fdfa', softBorder: '#99f6e4', mapUrl: '/images/cie_ww1/atlas/cie_ww1_era_2_global_fronts_sea_1914_1917.svg', mapCaption: 'Reference Map: Eastern Front, Gallipoli, Middle East & North Sea blockade (1914–1917).' },
      { id: 'era3', code: 'F4', badge: 'Focus 4', pillLabel: 'F4: Endgame & Armistice (1917–1918)', title: 'Focus 4: US Entry, Hundred Days & Armistice (1917–1918)', color: '#1e3a8a', accent: '#3b82f6', softBg: '#eff6ff', softBorder: '#bfdbfe', mapUrl: '/images/cie_ww1/atlas/cie_ww1_era_3_collapse_armistice_1917_1918.svg', mapCaption: 'Reference Map: Allied Hundred Days, Kiel Mutiny & Compiègne Armistice (1917–1918).' },
    ],
    eraIndexForLesson: (idx) => (idx < 3 ? 0 : idx < 9 ? 1 : 2),
    dateFenceForFocus: (num) => (num === 1 ? '1914–1917' : num <= 3 ? '1914–1918' : '1917–1918'),
    rescueTop10: [
      { year: 'Aug–Nov 1914', event: 'Marne & Race to the Sea', significance: 'Schlieffen Plan failed; stalemate locked trenches from Switzerland to North Sea.' },
      { year: '1915', event: 'Gas, Gallipoli & Lusitania', significance: 'Chlorine gas hit Ypres; Anzac Cove stalled; U-20 killed 1,198 including 128 Americans.' },
      { year: '1916', event: 'Verdun, Somme & Jutland', significance: '1m+ casualties on the Somme; Jutland kept Germany jailed inside port.' },
      { year: '1916–17', event: 'Turnip Winter & Conscription', significance: 'Blockade caused German hunger; Britain enacted conscription and CO tribunals.' },
      { year: 'Feb–Apr 1917', event: 'U-Boats, Zimmermann & USA', significance: 'Unrestricted subs & Mexico telegram brought America into war on 6 April 1917.' },
      { year: 'May–Nov 1917', event: 'Convoys & Passchendaele', significance: 'Armed escorts defeated U-boats; Third Ypres drowned in rain and flooded mud.' },
      { year: 'Mar 1918', event: 'Brest-Litovsk & Spring Gamble', significance: 'Russia exited war, freeing 1m German troops for Operation Michael.' },
      { year: 'Aug 1918', event: 'Amiens & Hundred Days', significance: 'Combined tanks, planes & artillery drove Germany across the Hindenburg Line.' },
      { year: 'Sept–Nov 1918', event: 'Allies Quit & Kiel Mutiny', significance: 'Bulgaria, Ottomans & Austria surrendered; sailors ignited German revolution.' },
      { year: '11 Nov 1918', event: 'Compiègne Armistice', significance: 'Kaiser abdicated 9 Nov; ceasefire signed inside Foch’s carriage took effect at 11 a.m.' },
    ],
    safeguarding: 'Teach Verdun, the Somme, Passchendaele, poison gas, Gallipoli, and German blockade starvation with solemn dignity and authentic ordinary soldier, colonial, female, and civilian voices.',
  },
};

if (!UNIT_ID || !SIDECAR_CONFIGS[UNIT_ID]) {
  console.error('Usage: node scripts/build_cie_depth_sidecars.cjs <unit_id>');
  process.exit(1);
}

const CFG = SIDECAR_CONFIGS[UNIT_ID];
const unitData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', `${UNIT_ID}.json`), 'utf8'));
const specData = JSON.parse(fs.readFileSync(path.join(ROOT, 'public', 'data', 'specifications', CFG.specFile), 'utf8'));

function stripHtmlNormalized(html) {
  return String(html || '').replace(/<[^>]+>/g, ' ').replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\s+/g, ' ').trim();
}
function stripParens(str) {
  return String(str || '').replace(/\s*\([^)]*\)/g, '').replace(/[()]/g, '').replace(/\s{2,}/g, ' ').replace(/\s+([,.;:!?])/g, '$1').trim();
}
function computeHash(text) {
  return crypto.createHash('sha1').update(stripHtmlNormalized(text).toLowerCase(), 'utf8').digest('hex').slice(0, 10);
}
function quickFingerprint(text) {
  const s = stripHtmlNormalized(text).toLowerCase();
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
  return h.toString(16).padStart(8, '0');
}
function trimWords(str, maxW) {
  const words = stripParens(str).split(/\s+/).filter(Boolean);
  if (words.length <= maxW) return words.join(' ').replace(/[,;:\-–—]+$/, '');
  const cut = words.slice(0, maxW);
  while (cut.length > 1 && /^(the|a|an|and|or|of|to|in|on|for|with|by|as|at|that|which|from|into)$/i.test(cut[cut.length - 1])) cut.pop();
  return cut.join(' ').replace(/[,;:\-–—]+$/, '');
}
function writeDualJson(relSubdir, obj) {
  const str = JSON.stringify(obj, null, 2) + '\n';
  for (const base of ['data', path.join('public', 'data')]) {
    const p = path.join(ROOT, base, relSubdir, `${UNIT_ID}.json`);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, str, 'utf8');
  }
}

function buildTimeline() {
  const milestones = [];
  let msNum = 1;
  unitData.lessons.forEach((l, idx) => {
    const eraObj = CFG.eras[CFG.eraIndexForLesson(idx)];
    for (const sIdx of [0, 3]) {
      const b = l.narrative_blocks[sIdx];
      const nextB = l.narrative_blocks[Math.min(sIdx + 1, l.narrative_blocks.length - 1)];
      const vocabSlice = (l.vocab || []).slice(sIdx === 0 ? 0 : 2, sIdx === 0 ? 2 : 4);
      milestones.push({
        id: `${UNIT_ID}_ms_${String(msNum).padStart(2, '0')}`,
        num: msNum,
        order: msNum,
        era: eraObj.id,
        stream: l.thematic_strand,
        date: b.date,
        shortDate: b.date,
        shortTitle: b.title.length > 30 ? b.title.slice(0, 28).trim() + '…' : b.title,
        title: `${b.title} (${b.date})`,
        specTag: `${l.prefix} • Stage ${sIdx + 1}`,
        lessonId: l.id,
        lessonIndex: idx,
        stageNum: sIdx + 1,
        imageUrl: b.image,
        image: b.image,
        caption: b.caption,
        mapUrl: eraObj.mapUrl,
        mapCaption: eraObj.mapCaption,
        catalyst: b.trigger || b.desc,
        turningPoint: b.desc,
        impact: stripHtmlNormalized(b.text).split(/\. /).slice(-1)[0].replace(/\.$/, '') + '.',
        bridgeToNext: nextB ? nextB.title : 'Complete Focus synthesis.',
        keyAgents: [b.actor || 'Historical Figures'],
        keyTerms: vocabSlice.map((v) => ({ term: v.term, definition: v.definition })),
        vocabTerms: vocabSlice.map((v) => v.term),
        stageQuestion: b.question,
      });
      msNum++;
    }
  });
  writeDualJson('timelines', {
    unitId: UNIT_ID,
    schemaVersion: 2,
    courseTitle: unitData.title,
    eyebrow: `CAMBRIDGE IGCSE HISTORY (0470/0977) • ${CFG.optionCode.toUpperCase()} LIVING TIMELINE`,
    beatLabels: { catalyst: 'Trigger', turningPoint: 'Turning Point', impact: 'Consequence', bridgeBadge: 'Next Link' },
    streamFilters: unitData.thematic_strands.map((st) => ({ id: st.id, label: st.label, color: st.color })),
    eras: CFG.eras.map(({ mapUrl, mapCaption, ...rest }) => rest),
    milestones,
  });
}

function shouldPreserveAuthoredStageAnswers(unitId) {
  if (process.argv.includes('--force-stage-answers')) return false;
  const p = path.join(ROOT, 'public', 'data', 'stage_answers', `${unitId}.json`);
  if (!fs.existsSync(p)) return false;
  try {
    const existing = JSON.parse(fs.readFileSync(p, 'utf8'));
    if (!existing || existing.plain_english_verified !== true || !existing.lessons) return false;
    const all = Object.values(existing.lessons).flat();
    if (all.length === 0) return false;
    const hasPlaceholder = all.some((s) => (s.passage || []).some((x) => /^(?:Key outcome|Key point \d+)$/i.test(String(x.hint || '').trim())));
    return !hasPlaceholder;
  } catch {
    return false;
  }
}

function buildStageAnswers() {
  if (shouldPreserveAuthoredStageAnswers(UNIT_ID)) {
    console.log(`⏭️  Preserving verified authored stage_answers for ${UNIT_ID} (pass --force-stage-answers to overwrite).`);
    return;
  }
  const lessonsObj = {};
  for (const l of unitData.lessons) {
    lessonsObj[l.id] = l.narrative_blocks.map((b, bIdx) => {
      const sentences = stripHtmlNormalized(b.text).replace(/\[\d+\.\d+\]\s*/g, '').split(/(?<=[.!?])\s+/).filter((s) => s.length > 25);
      return {
        stage: bIdx + 1,
        prose_hash: computeHash(b.text),
        prose_fp: quickFingerprint(b.text),
        question_hash: computeHash(b.question),
        passage: sentences.slice(0, 3).map((s, sIdx) => ({
          hint: trimWords(sIdx === 0 ? b.title : sIdx === 1 ? b.date : 'Key outcome', 4),
          bullet: trimWords(s.replace(/—/g, ', '), 18),
        })),
        answer_summary: trimWords(b.desc, 22),
      };
    });
  }
  writeDualJson('stage_answers', { unit_id: UNIT_ID, plain_english_verified: true, lessons: lessonsObj });
}

function buildMindMap() {
  const colors = ['#0f766e', '#b45309', '#b91c1c', '#4338ca'];
  const children = specData.sections.map((sec, sIdx) => {
    const lessonStart = sIdx * 3;
    const topicChildren = sec.topics.map((top, tIdx) => {
      const lIdx = lessonStart + tIdx;
      const lesson = unitData.lessons[lIdx] || unitData.lessons[lessonStart];
      const pointChildren = top.points.map((pt, pIdx) => {
        const bIdx = Math.min(pIdx, (lesson.narrative_blocks.length || 1) - 1);
        const block = lesson.narrative_blocks[bIdx];
        const shortLbl = pt.split(':')[0].split(',')[0].slice(0, 42).trim();
        return {
          id: `f${sec.keyTopicNumber}_t${top.number}_p${pIdx + 1}`,
          tier: 3,
          label: shortLbl,
          dateChip: block.date,
          lessonIndex: lIdx,
          stageIndex: bIdx,
          searchTerm: shortLbl.split(/\s+/).slice(0, 2).join(' '),
          gloss: pt,
          children: [{
            id: `f${sec.keyTopicNumber}_t${top.number}_p${pIdx + 1}_ev`,
            tier: 4,
            label: block.title.slice(0, 38),
            dateChip: block.date,
            lessonIndex: lIdx,
            stageIndex: bIdx,
            searchTerm: block.actor,
            gloss: `${block.desc} (${pt})`,
          }],
        };
      });
      return {
        id: `f${sec.keyTopicNumber}_t${top.number}`,
        code: `${sec.keyTopicNumber}.${top.number}`,
        tier: 2,
        label: top.title.replace(/^\d+\.\d+\s*/, '').slice(0, 40),
        dateChip: `${lesson.narrative_blocks[0].date}–${lesson.narrative_blocks[4].date}`,
        lessonIndex: lIdx,
        stageIndex: 0,
        searchTerm: lesson.vocab[0]?.term || top.title,
        q2Chain: `Explain cause -> event -> consequence across ${lesson.title}`,
        gloss: `${top.title}: ${top.points.join('; ')}`,
        children: pointChildren,
      };
    });
    return {
      id: `f${sec.keyTopicNumber}`,
      keyTopicNumber: sec.keyTopicNumber,
      tier: 1,
      side: sIdx < 2 ? 'left' : 'right',
      color: colors[sIdx % colors.length],
      label: `F${sec.keyTopicNumber}: ${sec.title.replace(/^Focus\s*\d+:\s*/, '').slice(0, 40)}`,
      dateChip: CFG.dateFenceForFocus(sec.keyTopicNumber),
      lessonIndex: lessonStart,
      stageIndex: 0,
      searchTerm: sec.title.replace(/^Focus\s*\d+:\s*/, '').split(' ').slice(0, 3).join(' '),
      gloss: `${sec.title} — ${sec.topics.map((t) => `${t.title}: ${t.points.join('; ')}`).join(' | ')}`,
      children: topicChildren,
    };
  });

  writeDualJson('mindmaps', {
    unitId: UNIT_ID,
    schemaVersion: 2,
    optionCode: CFG.optionCode,
    paperType: CFG.paperType,
    paperLabel: CFG.paperLabel,
    courseTitle: unitData.title,
    examDateBoundary: CFG.examDateBoundary,
    disclaimer: specData.non_endorsement_notice,
    contextBoundaryNote: CFG.contextBoundaryNote,
    root: { id: UNIT_ID, tier: 0, label: CFG.rootLabel, subLabel: `CIE ${CFG.optionCode}`, dateChip: unitData.period, gloss: unitData.enquiry, children },
  });
}

function buildSpecTree() {
  const keyTopics = specData.sections.map((sec, sIdx) => ({
    id: sec.id,
    number: sec.keyTopicNumber,
    title: sec.title,
    dateFence: CFG.dateFenceForFocus(sec.keyTopicNumber),
    outsideFenceWarning: `Keep answers strictly inside ${CFG.dateFenceForFocus(sec.keyTopicNumber)}. Zero SPaG marks apply.`,
    subTopics: sec.topics.map((top, tIdx) => ({
      id: `f${sec.keyTopicNumber}_${top.number}`,
      code: `${sec.keyTopicNumber}.${top.number}`,
      title: top.title.replace(/^\d+\.\d+\s*/, ''),
      dateFence: CFG.dateFenceForFocus(sec.keyTopicNumber),
      outsideFenceTrap: 'Focus on causal sequencing (Paper 4a) and balanced multi-facet evaluation (Paper 1c / Paper 4b).',
      linkedLessonIndices: [sIdx * 3 + tIdx],
      anchors: top.points.map((pt, pIdx) => ({ id: `f${sec.keyTopicNumber}_${top.number}_a${pIdx + 1}`, title: pt.slice(0, 56), detail: pt })),
    })),
  }));
  writeDualJson('spec_trees', {
    unitId: UNIT_ID,
    optionCode: CFG.optionCode,
    paperLabel: CFG.paperLabel,
    courseTitle: unitData.title,
    examDateBoundary: CFG.examDateBoundary,
    disclaimer: specData.non_endorsement_notice,
    nonExaminedContextNote: 'Zero SPaG marks are awarded on Cambridge IGCSE History (0470/0977) Papers 1, 2, or 4.',
    rescueTop10: CFG.rescueTop10,
    keyTopics,
  });
}

function buildGlossary() {
  const seen = new Set();
  const entries = [];
  for (const l of unitData.lessons) {
    for (const v of l.vocab || []) {
      const k = String(v.term || '').toLowerCase();
      if (!k || seen.has(k)) continue;
      seen.add(k);
      entries.push({ term: v.term, pronunciation: v.phonetic || v.term, definition: v.definition });
    }
  }
  entries.sort((a, b) => a.term.localeCompare(b.term));
  writeDualJson('glossary', entries);
}

function buildTeacherGuidance() {
  const lessonsMap = {};
  for (const l of unitData.lessons) {
    lessonsMap[l.id] = {
      curriculum_link: `${l.specification_anchor} (Cambridge IGCSE ${CFG.optionCode} — Zero SPaG marks)`,
      discussion_question: l.enquiry,
      discussion_guidance: l.teacher_notes.primer,
      misconceptions: l.teacher_notes.misconceptions,
      send_adaptation: l.teacher_notes.send_adaptation,
      stretch_challenge: l.teacher_notes.stretch_challenge,
      safeguarding_impartiality: CFG.safeguarding,
      source_context: l.teacher_notes.source_context,
    };
  }
  writeDualJson('teacher_guidance', {
    unit_id: UNIT_ID,
    unit_overview: {
      curriculum_focus: `Full Cambridge IGCSE History (${CFG.optionCode}) coverage across all four Focus Points (${unitData.period}) for 2027–2029.`,
      disciplinary_threads: 'Cause & consequence, narrative sequencing (Paper 4a 15m), multi-facet evaluation (Paper 1c 10m & Paper 4b 25m), and critical primary source analysis.',
      non_specialist_summary: 'Twelve structured 2-session lessons calibrated against Cambridge 0470/0977 Paper 1 Sec B and Paper 4 tariffs with strictly zero SPaG marks.',
    },
    lessons: lessonsMap,
  });
}

function buildArenaCorners() {
  const palette = [
    { corner: 'Corner 1', location: 'Front Left', color: '#dc2626', bg: '#fef2f2', border: '#fca5a5', badgeBg: '#fee2e2' },
    { corner: 'Corner 2', location: 'Front Right', color: '#2563eb', bg: '#eff6ff', border: '#93c5fd', badgeBg: '#dbeafe' },
    { corner: 'Corner 3', location: 'Back Left', color: '#d97706', bg: '#fffbeb', border: '#fcd34d', badgeBg: '#fef3c7' },
    { corner: 'Corner 4', location: 'Back Right', color: '#059669', bg: '#f0fdf4', border: '#86efac', badgeBg: '#dcfce7' },
  ];
  const out = {};
  for (const l of unitData.lessons) {
    out[l.id] = {
      enquiry: l.enquiry,
      corners: l.four_corners.map((fc, i) => ({
        ...palette[i],
        label: fc.label.toUpperCase(),
        title: fc.label,
        detail: fc.detail,
        starter: `&ldquo;Our corner (${fc.label}) mattered most because ${fc.detail.charAt(0).toLowerCase() + fc.detail.slice(1)}&rdquo;`,
      })),
    };
  }
  const p = path.join(ROOT, 'src', 'engine', 'arena_corners', `${UNIT_ID}.js`);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, `/**\n * ARENA FOUR CORNERS: ${unitData.title} (${UNIT_ID})\n * Zero dictator roleplay — evaluative historian perspectives.\n */\nexport const ${CFG.constExportCorners} = ${JSON.stringify(out, null, 2)};\n`, 'utf8');
}

function buildArenaStandoffs() {
  const out = {};
  for (const l of unitData.lessons) {
    const b1 = l.narrative_blocks[0];
    const b4 = l.narrative_blocks[3];
    const terms = (l.vocab || []).map((v) => v.term);
    out[l.id] = {
      title: `Historians Debate: ${l.title}`,
      subtitle: `${l.prefix}: ${l.enquiry}`,
      roleA: { name: `Historian A: ${b1.tag || 'Structural Causes'}`, title: b1.title, objective: b1.desc, starter: `&ldquo;From our evidence on ${b1.title}, the decisive factor was...&rdquo;`, keyTerms: terms.slice(0, 4) },
      roleB: { name: `Historian B: ${b4.tag || 'Turning Points'}`, title: b4.title, objective: b4.desc, starter: `&ldquo;While ${b1.title} set the stage, ${b4.title} drove the outcome because...&rdquo;`, keyTerms: terms.slice(2, 6) },
    };
  }
  const p = path.join(ROOT, 'src', 'engine', 'arena_standoffs', `${UNIT_ID}.js`);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, `/**\n * ARENA STANDOFFS: ${unitData.title} (${UNIT_ID})\n * Strictly historian-vs-historian framing — zero dictator roleplay.\n */\nexport const ${CFG.constExportStandoffs} = ${JSON.stringify(out, null, 2)};\n`, 'utf8');
}

function buildMockBank() {
  const byLesson = {};
  for (const l of unitData.lessons) {
    const q = l.exam_practice.questions[l.exam_practice.questions.length - 1];
    const isP4 = q.marks >= 15;
    const mockFile = isP4 ? 'mock_3' : ['lesson_1', 'lesson_2', 'lesson_4', 'lesson_5'].includes(l.id) ? 'mock_1' : 'mock_2';
    byLesson[l.id] = [{
      id: `${UNIT_ID}_${l.id}_mock_practice`,
      mockId: `${UNIT_ID}_${mockFile}`,
      qCode: isP4 ? '(b) 25m' : '(c) 10m',
      mockTitle: `Cambridge IGCSE (${CFG.optionCode}) Practice Bank`,
      paperCode: isP4 ? 'Paper 4 (0470/41–43)' : 'Paper 1 Sec B (0470/11–13)',
      type: q.type,
      marks: q.marks,
      spag_marks: 0,
      targetMins: q.time_minutes,
      questionText: q.question,
      stimulus: [],
      sourceExtract: '',
      modelAnswer: q.model,
      model_tiers: {
        tier_low: { title: q.model_tiers.tier_1.title, score: q.model_tiers.tier_1.score, level: 'Low Band', text: q.model_tiers.tier_1.text, verdict: 'Assertion-led or descriptive; add precise causal links and balanced facets.' },
        tier_mid: { title: q.model_tiers.tier_2.title, score: q.model_tiers.tier_2.score, level: 'Mid Band', text: q.model_tiers.tier_2.text, verdict: 'Sound explanation; sharpen balance and comparative judgement.' },
        tier_top: { title: q.model_tiers.tier_3.title, score: q.model_tiers.tier_3.score, level: 'Top Band Benchmark', text: q.model_tiers.tier_3.text, verdict: 'Full top-band Cambridge IGCSE benchmark (Zero SPaG marks).' },
      },
      pdfUrl: `/pdfs/mocks/${UNIT_ID}/${UNIT_ID}_${mockFile}_paper.pdf`,
      mockUrl: `/pdfs/mocks/${UNIT_ID}/${UNIT_ID}_${mockFile}_paper.pdf`,
      examiner_tip: 'Zero SPaG marks on Cambridge 0470/0977. Balance multiple factors clearly and finish with a direct, evidence-backed judgement.',
    }];
  }
  const p = path.join(ROOT, 'src', 'engine', `mock_exam_bank_${UNIT_ID}.js`);
  fs.writeFileSync(p, `/**\n * Cambridge IGCSE History (${CFG.optionCode}) — ${UNIT_ID}\n * Zero SPaG marks. Independent HistoryStep resource — not endorsed by Cambridge International Education.\n */\nexport const ${CFG.constExportMock} = ${JSON.stringify({ [UNIT_ID]: byLesson }, null, 2)};\n`, 'utf8');
}

function main() {
  buildTimeline();
  buildStageAnswers();
  buildMindMap();
  buildSpecTree();
  buildGlossary();
  buildTeacherGuidance();
  buildArenaCorners();
  buildArenaStandoffs();
  buildMockBank();
  console.log(`✅ Built all 9 sidecar/engine banks for ${UNIT_ID}.`);
}

main();
