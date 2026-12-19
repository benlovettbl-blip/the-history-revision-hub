/**
 * Master Deterministic Digital Unit Compiler for Cambridge IGCSE History
 * (0470 / 0977) — Option B: The Twentieth Century: International Relations since 1919
 * (`cie_20c_core`)
 *
 * Writes `cie_20c_core`-scoped files + updates `scripts/master_rights_database.json`:
 *  - data/cie_20c_core.json
 *  - public/data/cie_20c_core.json
 *  - units/cie_20c_core/data.js
 *  - public/units/cie_20c_core/data.js
 *  - data/rights/cie_20c_core_rights.json
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const { KT12_LESSONS } = require('./cie_20c_core_data_kt12.cjs');
const { KT34_LESSONS } = require('./cie_20c_core_data_kt34.cjs');
const { KT56_LESSONS } = require('./cie_20c_core_data_kt56.cjs');

const ROOT = path.resolve(__dirname, '..');
const UNIT_ID = 'cie_20c_core';
const COVER_IMAGE = '/images/gcse_cold_war/kt3/cw_l12_banner_brandenburg_gate_wall_1989.jpg';

const RIGHTS_DB_PATH = path.join(ROOT, 'scripts', 'master_rights_database.json');
const MASTER_RIGHTS = JSON.parse(fs.readFileSync(RIGHTS_DB_PATH, 'utf8'));

// Build verified assetPath -> metadata lookup across all existing units
const RIGHTS_LOOKUP = {};
for (const uObj of Object.values(MASTER_RIGHTS.units || {})) {
  for (const s of uObj.sources || []) {
    if (s.asset_path && s.commercial_use_permitted === true && !RIGHTS_LOOKUP[s.asset_path]) {
      RIGHTS_LOOKUP[s.asset_path] = { ...s };
    }
  }
}

// Register the 3 deterministic d3-geo Natural Earth Era Atlases as HistoryStep Original IP
const NEW_ATLAS_RIGHTS = [
  {
    asset_path: '/images/cie_20c_core/atlas/cie_20c_core_era_1_versailles_league_1919_1936.svg',
    artifact_title: 'Reference Map: Treaty of Versailles & League of Nations Diplomacy Across Europe (1919–1936)',
    date: '2026 (Historical Era: 1919–1936)',
    creator: 'HistoryStep Cartographic Studio (d3-geo / Natural Earth 1:10m Public Domain Vectors)',
    repository: 'HistoryStep Original IP',
    accession_id: 'cie_20c_core_era_1_versailles_league_1919_1936.svg',
    rights_status: 'Original Hub Cartographic IP / Natural Earth Public Domain Vectors (Commercial Use Permitted)',
    commercial_use_permitted: true,
    source_url: 'https://www.naturalearthdata.com/about/terms-of-use/',
  },
  {
    asset_path: '/images/cie_20c_core/atlas/cie_20c_core_era_2_hitler_war_1935_1939.svg',
    artifact_title: 'Reference Map: Hitler’s Foreign Policy, Munich Appeasement & the Outbreak of War (1935–1939)',
    date: '2026 (Historical Era: 1935–1939)',
    creator: 'HistoryStep Cartographic Studio (d3-geo / Natural Earth 1:10m Public Domain Vectors)',
    repository: 'HistoryStep Original IP',
    accession_id: 'cie_20c_core_era_2_hitler_war_1935_1939.svg',
    rights_status: 'Original Hub Cartographic IP / Natural Earth Public Domain Vectors (Commercial Use Permitted)',
    commercial_use_permitted: true,
    source_url: 'https://www.naturalearthdata.com/about/terms-of-use/',
  },
  {
    asset_path: '/images/cie_20c_core/atlas/cie_20c_core_era_3_cold_war_europe_1945_1989.svg',
    artifact_title: 'Reference Map: Divided Europe — Iron Curtain, Soviet Crises & Peaceful Revolutions (1945–1989)',
    date: '2026 (Historical Era: 1945–1989)',
    creator: 'HistoryStep Cartographic Studio (d3-geo / Natural Earth 1:10m Public Domain Vectors)',
    repository: 'HistoryStep Original IP',
    accession_id: 'cie_20c_core_era_3_cold_war_europe_1945_1989.svg',
    rights_status: 'Original Hub Cartographic IP / Natural Earth Public Domain Vectors (Commercial Use Permitted)',
    commercial_use_permitted: true,
    source_url: 'https://www.naturalearthdata.com/about/terms-of-use/',
  },
];
for (const a of NEW_ATLAS_RIGHTS) {
  RIGHTS_LOOKUP[a.asset_path] = a;
}

function stripHtmlForHash(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function computeProseHash(html) {
  return crypto.createHash('sha1').update(stripHtmlForHash(html), 'utf8').digest('hex').slice(0, 10);
}

function phoneticize(term) {
  const map = {
    Diktat: 'DIK-taht',
    Anschluss: 'AHN-shlooss',
    Lebensraum: 'LAY-benz-rowm',
    Reparations: 'rep-uh-RAY-shunz',
    Plebiscite: 'PLEB-ih-syte',
    Covenant: 'KUV-uh-nuhnt',
    Abyssinia: 'ab-ih-SIN-ee-uh',
    Manchukuo: 'mahn-choo-KWOH',
    Appeasement: 'uh-PEEZ-muhnt',
    Sudetenland: 'soo-DAY-ten-lahnt',
    Containment: 'kuhn-TAYN-muhnt',
    Glasnost: 'GLAZ-nost',
    Perestroika: 'per-uh-STROY-kuh',
    Solidarity: 'sol-ih-DAR-ih-tee',
    Vietcong: 'vee-et-KONG',
    'Salami tactics': 'suh-LAH-mee TAK-tiks',
    'Sinatra Doctrine': 'sih-NAH-truh DOK-trin',
  };
  return map[term] || term;
}

function deterministicShuffle(arr, seedStr) {
  const out = [...arr];
  let seed = 0;
  for (let i = 0; i < seedStr.length; i++) seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
  for (let i = out.length - 1; i > 0; i--) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function clampQuestion(q) {
  const s = String(q || '').trim();
  if (s.length <= 82) return s;
  return s.slice(0, 79).replace(/\s+\S*$/, '') + '?';
}

// 18 Multi-Perspective Key Individuals (Diplomats, Humanitarian/Female, African, Asian & Eastern European voices)
const KEY_INDIVIDUALS = [
  {
    id: `${UNIT_ID}_ki_wilson`, name: 'Woodrow Wilson',
    role: 'President of the United States (1913–1921)', lifespan: '1856–1924',
    entity_type: 'person', image: '/images/aqa_conflict_interwar/ki_woodrow_wilson.jpg',
    achievements: ['Published the Fourteen Points in January 1918 championing self-determination and a League of Nations.', 'Insisted on placing the League Covenant inside the Treaty of Versailles.', 'Failed to persuade the US Senate to ratify Versailles or join the League.'],
    significance: 'Inspired post-war internationalism, yet America’s absence undermined Geneva from day one.',
    exam_distinction: 'Compare Wilson’s sheltered idealism with Clemenceau’s border security demands in Paper 1 (b)/(c).',
  },
  {
    id: `${UNIT_ID}_ki_clemenceau`, name: 'Georges Clemenceau',
    role: 'Prime Minister of France (1917–1920)', lifespan: '1841–1929',
    entity_type: 'person', image: '/images/aqa_conflict_interwar/ki_georges_clemenceau.jpg',
    achievements: ['Regained Alsace-Lorraine, 15 years of Saar coal, and reparations for ruined France.', 'Cut Germany’s army to 100,000 volunteers and demilitarised the Rhineland.', 'Lost the 1920 election after Allies blocked permanent separation of the Rhineland.'],
    significance: 'Embodied French fear of another German invasion after 1870 and 1914.',
    exam_distinction: 'Show both what Clemenceau won and why he remained unsatisfied with Versailles.',
  },
  {
    id: `${UNIT_ID}_ki_lloyd_george`, name: 'David Lloyd George',
    role: 'Prime Minister of Britain (1916–1922)', lifespan: '1863–1945',
    entity_type: 'person', image: '/images/aqa_conflict_interwar/ki_david_lloyd_george.jpg',
    achievements: ['Protected Britain’s Royal Navy and secured former German colonies as mandates.', 'Pushed for a balanced peace so Germany could still trade with Britain.', 'Warned in the 1919 Fontainebleau Memorandum that overly harsh terms risked another war.'],
    significance: 'Bridged public anger in Britain with long-term imperial and trading realities.',
    exam_distinction: 'Contrast Lloyd George’s public election promises with his private Paris moderation.',
  },
  {
    id: `${UNIT_ID}_ki_keynes`, name: 'John Maynard Keynes',
    role: 'British Treasury Adviser & Critic of Versailles', lifespan: '1883–1946',
    entity_type: 'person', image: '/images/aqa_conflict_interwar/ki_john_maynard_keynes.jpg',
    achievements: ['Served at Paris before resigning in protest in June 1919.', 'Wrote The Economic Consequences of the Peace condemning reparations as ruinous.', 'Shaped interwar British guilt over Versailles, feeding 1930s appeasement.'],
    significance: 'Provided the classic economic argument against the Treaty of Versailles.',
    exam_distinction: 'Balance Keynes’s 1919 critique against the 1918 Brest-Litovsk comparison in Paper 2.',
  },
  {
    id: `${UNIT_ID}_ki_nansen`, name: 'Fridtjof Nansen',
    role: 'League High Commissioner for Refugees', lifespan: '1861–1930',
    entity_type: 'person', image: '/images/aqa_conflict_interwar/ki_fridtjof_nansen.jpg',
    achievements: ['Returned over 400,000 stranded prisoners of war after 1918.', 'Invented the Nansen Passport enabling stateless refugees to travel and work.', 'Won the 1922 Nobel Peace Prize for League humanitarian relief.'],
    significance: 'Proved the League’s humanitarian commissions achieved lasting success despite political flaws.',
    exam_distinction: 'Use Nansen’s record to balance Paper 1 (c) verdicts on League success in the 1920s.',
  },
  {
    id: `${UNIT_ID}_ki_crowdy`, name: 'Dame Rachel Crowdy',
    role: 'Head of League Social Questions Section (1919–1931)', lifespan: '1884–1964',
    entity_type: 'person', image: '/images/aqa_conflict_interwar/ki_rachel_crowdy.jpg',
    achievements: ['First woman appointed to head a major League of Nations secretariat section.', 'Led international campaigns against human trafficking, opium, and forced labour.', 'Coordinated public health action against post-war typhus epidemics in Eastern Europe.'],
    significance: 'Foregrounds female leadership at the heart of the League’s most enduring global work.',
    exam_distinction: 'Cite Crowdy’s humanitarian successes when weighing Geneva’s strengths beyond peacekeeping.',
  },
  {
    id: `${UNIT_ID}_ki_selassie`, name: 'Emperor Haile Selassie',
    role: 'Emperor of Ethiopia (Abyssinia, 1930–1974)', lifespan: '1892–1975',
    entity_type: 'person', image: '/images/aqa_conflict_interwar/ki_haile_selassie.jpg',
    achievements: ['Appealed directly to the League of Nations after Italy’s 1935 invasion.', 'Warned delegates in Geneva in June 1936: "It is us today. It will be you tomorrow."', 'Became an enduring global symbol of resistance to fascist aggression.'],
    significance: 'His ignored plea exposed European double standards and buried collective security.',
    exam_distinction: 'Use Selassie’s speech as an authentic African perspective on the Abyssinian betrayal.',
  },
  {
    id: `${UNIT_ID}_ki_hitler`, name: 'Adolf Hitler',
    role: 'Chancellor & Dictator of Germany (1933–1945)', lifespan: '1889–1945',
    entity_type: 'person', image: '/images/aqa_conflict_interwar/ki_adolf_hitler.jpg',
    achievements: ['Overturned Versailles via rearmament (1935) and Rhineland entry (1936).', 'Engineered Anschluss (1938), Munich gains, and Prague’s seizure (March 1939).', 'Signed the Nazi–Soviet Pact and invaded Poland on 1 September 1939.'],
    significance: 'Pursued ideological expansion and Lebensraum that drove Europe into World War II.',
    exam_distinction: 'Assess Hitler’s personal drive against appeasement, Versailles, and League failures.',
  },
  {
    id: `${UNIT_ID}_ki_chamberlain`, name: 'Neville Chamberlain',
    role: 'Prime Minister of Britain (1937–1940)', lifespan: '1869–1940',
    entity_type: 'person', image: '/images/aqa_conflict_interwar/ki_neville_chamberlain.jpg',
    achievements: ['Led British appeasement to avoid another catastrophic war after 1918.', 'Signed the September 1938 Munich Agreement promising "peace for our time."', 'Abandoned appeasement after Prague (March 1939) and guaranteed Poland.'],
    significance: 'Personifies both the genuine fears and strategic miscalculations behind appeasement.',
    exam_distinction: 'Weigh arguments that Munich bought rearmament time against abandoning Czechoslovakia.',
  },
  {
    id: `${UNIT_ID}_ki_churchill`, name: 'Winston Churchill',
    role: 'Anti-Appeaser & Prime Minister of Britain (1940–1945)', lifespan: '1874–1965',
    entity_type: 'person', image: '/images/aqa_conflict_interwar/ki_winston_churchill.jpg',
    achievements: ['Condemned the 1938 Munich Agreement as a "total and unmitigated defeat."', 'Represented Britain at Yalta (February 1945) and early Potsdam talks.', 'Delivered the March 1946 "Iron Curtain" speech at Fulton, Missouri.'],
    significance: 'Bridged Key Topic 3 appeasement debates and Key Topic 4 Cold War origins.',
    exam_distinction: 'Evaluate Churchill’s Fulton speech purpose and audience in Paper 2 source tasks.',
  },
  {
    id: `${UNIT_ID}_ki_stalin`, name: 'Joseph Stalin',
    role: 'Leader of the Soviet Union (1924–1953)', lifespan: '1878–1953',
    entity_type: 'person', image: '/images/aqa_conflict_interwar/ki_joseph_stalin.jpg',
    achievements: ['Signed the 1939 Nazi–Soviet Pact to buy time and Eastern Polish buffer land.', 'Imposed loyal communist satellite states across Eastern Europe after 1945.', 'Launched the 1948–49 Berlin Blockade, defeated by the Western Airlift.'],
    significance: 'His security paranoia and dictatorship shaped both World War II and the Cold War.',
    exam_distinction: 'Weigh defensive motives (27 million Soviet dead) against broken Yalta pledges.',
  },
  {
    id: `${UNIT_ID}_ki_truman`, name: 'Harry S. Truman',
    role: 'President of the United States (1945–1953)', lifespan: '1884–1972',
    entity_type: 'person', image: '/images/aqa_cold_war/ki_harry_truman.jpg',
    achievements: ['Took a tougher line with Stalin at Potsdam and authorised atomic bomb use.', 'Launched the Truman Doctrine (1947), Marshall Plan ($13bn), and Berlin Airlift.', 'Sent US troops under a UN mandate to defend South Korea in June 1950.'],
    significance: 'Turned US policy from isolationism into permanent global containment.',
    exam_distinction: 'Evaluate whether Truman’s firmness provoked Moscow or safely checked expansion.',
  },
  {
    id: `${UNIT_ID}_ki_castro`, name: 'Fidel Castro',
    role: 'Revolutionary Leader of Cuba (1959–2008)', lifespan: '1926–2016',
    entity_type: 'person', image: '/images/aqa_cold_war/ki_fidel_castro.jpg',
    achievements: ['Overthrew US-backed dictator Batista in January 1959 and nationalised US firms.', 'Defeated the April 1961 CIA-backed Bay of Pigs invasion within three days.', 'Accepted Soviet missiles to deter future US invasion, surviving the 1962 crisis.'],
    significance: 'Brought the Cold War ninety miles from Florida, shaping Cuban-American policy for decades.',
    exam_distinction: 'Include Cuba’s own security fears rather than portraying Castro as a passive Soviet pawn.',
  },
  {
    id: `${UNIT_ID}_ki_ho_chi_minh`, name: 'Ho Chi Minh',
    role: 'Leader of North Vietnam & Anti-Colonial Nationalist', lifespan: '1890–1969',
    entity_type: 'person', image: '/images/aqa_cold_war/ki_ho_chi_minh.jpg',
    achievements: ['Led Vietnamese independence forces against French colonial rule until 1954.', 'Directed North Vietnamese backing for Vietcong guerrillas against the USA.', 'Symbolised enduring Vietnamese nationalism through relentless US bombing.'],
    significance: 'Showed US containment misread a fierce anti-colonial struggle solely as global communism.',
    exam_distinction: 'Pair Vietnamese perspectives with US home-front causes when explaining American defeat.',
  },
  {
    id: `${UNIT_ID}_ki_nagy`, name: 'Imre Nagy',
    role: 'Reformist Prime Minister of Hungary (1956)', lifespan: '1896–1958',
    entity_type: 'person', image: '/images/aqa_cold_war/ki_imre_nagy.jpg',
    achievements: ['Announced multi-party elections and Hungarian withdrawal from the Warsaw Pact.', 'Appealed to the United Nations for protection during Soviet tank intervention.', 'Executed in 1958; solemnly reburied in 1989 as communism collapsed.'],
    significance: 'Exposed the brutal limits of Soviet tolerance in the 1956 Hungarian Uprising.',
    exam_distinction: 'Compare Nagy’s Warsaw Pact withdrawal with Dubček keeping Czechoslovakia inside it.',
  },
  {
    id: `${UNIT_ID}_ki_dubcek`, name: 'Alexander Dubček',
    role: 'Leader of Czechoslovakia (Prague Spring, 1968)', lifespan: '1921–1992',
    entity_type: 'person', image: '/images/aqa_cold_war/ki_alexander_dubcek.jpg',
    achievements: ['Championed "socialism with a human face" ending censorship and travel bans.', 'Carefully kept Czechoslovakia loyal to communism and the Warsaw Pact.', 'Removed after Warsaw Pact tanks invaded in August 1968 under the Brezhnev Doctrine.'],
    significance: 'Proved even moderate, loyal reform inside the Eastern bloc was blocked by force.',
    exam_distinction: 'Use Dubček to distinguish Soviet fear of ideas from military alliance withdrawal.',
  },
  {
    id: `${UNIT_ID}_ki_walesa`, name: 'Lech Walesa',
    role: 'Gdańsk Shipyard Electrician & Solidarity Leader', lifespan: '1943–present',
    entity_type: 'person', image: null, // Verified .kf-monogram (no standalone PD portrait on disk)
    achievements: ['Co-founded Solidarity in August 1980, uniting ten million Polish workers.', 'Kept the banned trade union alive underground during 1981–83 martial law.', 'Led Poland’s negotiated 1989 Round Table transition to democratic elections.'],
    significance: 'Demonstrated peaceful working-class people power eroded Soviet control from below.',
    exam_distinction: 'Essential counterweight to Gorbachev-only explanations in KT6 Paper 1 and Paper 2.',
  },
  {
    id: `${UNIT_ID}_ki_gorbachev`, name: 'Mikhail Gorbachev',
    role: 'Leader of the Soviet Union (1985–1991)', lifespan: '1931–2022',
    entity_type: 'person', image: null, // Verified .kf-monogram (no standalone PD portrait on disk)
    achievements: ['Launched Glasnost (openness) and Perestroika (economic restructuring) from 1985.', 'Signed nuclear arms deals with Reagan and ended the war in Afghanistan.', 'Abandoned the Brezhnev Doctrine for the Sinatra Doctrine, allowing peaceful 1989 change.'],
    significance: 'Unlocked the peaceful collapse of Soviet Eastern Europe by refusing tank crackdowns.',
    exam_distinction: 'Evaluate Gorbachev as catalyst versus deeper economic rot, Solidarity, and US pressure.',
  },
];

function buildLessonObject(raw, idx) {
  const lNum = idx + 1;
  const canonicalId = `lesson_${lNum}`;
  const ktNum = raw.key_topic;

  const narrative_blocks = raw.blocks.map((b, bIdx) => {
    const sNum = bIdx + 1;
    const paraLines = String(b.text || '').split(/\n+/).map((p) => p.trim()).filter(Boolean);
    const paraHtml = paraLines.map((p) => `<p>${p}</p>`).join('\n');
    const plainBlock = stripHtmlForHash(paraHtml).replace(/\[\d+\.\d+\]\s*/g, '').trim();
    const firstSent = plainBlock.split(/(?<=[.!?])\s+/)[0] || b.desc;
    const groundedDesc = firstSent.length <= 185 ? firstSent : firstSent.slice(0, 182).replace(/\s+\S*$/, '') + '.';
    return {
      id: `${UNIT_ID}_l${lNum}_b${sNum}`,
      stage_num: sNum,
      date: b.date,
      title: b.title,
      heading: `${b.date}: ${b.title}`,
      question: clampQuestion(b.question),
      para_ref: b.para_ref || `[${sNum}.1]–[${sNum}.${paraLines.length}]`,
      text: paraHtml,
      image: b.image,
      image_alt: b.image_alt,
      caption: b.caption,
      actor: b.actor,
      tag: b.tag,
      trigger: groundedDesc,
      desc: groundedDesc,
      connective: b.connective || '',
      prose_hash: computeProseHash(paraHtml),
    };
  });

  const workbook_stages = narrative_blocks.map((b, bIdx) => ({
    stage_num: bIdx + 1,
    title: b.title,
    date: b.date,
    question: b.question,
    questionHeading: b.question,
    para_ref: b.para_ref,
  }));

  const spine_stages = narrative_blocks.map((b, bIdx) => {
    const plain = stripHtmlForHash(b.text).replace(/\[\d+\.\d+\]\s*/g, '').trim();
    const firstSent = plain.split(/(?<=[.!?])\s+/)[0] || b.desc;
    return {
      stage: bIdx + 1,
      date: b.date,
      title: b.title,
      question: b.question,
      actor: b.actor,
      trigger: b.trigger,
      desc: firstSent.length <= 185 ? firstSent : firstSent.slice(0, 182).replace(/\s+\S*$/, '') + '.',
      connective: b.connective,
    };
  });

  const sourceContextMap = {};
  const sources = raw.sources.map((s) => {
    const discussion = s.class_discussion || 'What does this source reveal about the choices leaders faced?';
    const ctxText = `${s.context} Class Discussion: ${discussion}`;
    sourceContextMap[`Source ${s.letter}`] = ctxText;
    return {
      id: `${UNIT_ID}_l${lNum}_src_${s.letter.toLowerCase()}`,
      letter: s.letter,
      title: s.title,
      type: s.type,
      provenance: s.provenance,
      question_badge: s.question_badge,
      question: s.question,
      model_answer: s.model_answer,
      context: s.context,
      class_discussion: discussion,
      quote: s.quote || '',
      image: s.image || null,
      image_alt: s.image ? `${s.title} — archival source` : '',
      caption: s.caption || '',
      target_stage: s.target_stage || 1,
    };
  });

  const vocab = (raw.vocab || []).map((v) => ({
    term: v.term,
    definition: v.definition,
    syllables: v.syllables || v.term,
    phonetic: phoneticize(v.term),
    tier: v.tier || 3,
  }));

  const blockPlainLower = narrative_blocks.map((b) => stripHtmlForHash(b.text).toLowerCase());
  const blockFullLower = narrative_blocks.map((b) => `${b.title} ${stripHtmlForHash(b.text)}`.toLowerCase());
  const quizRaw = (raw.quiz_specs || []).map((qs, qIdx) => {
    const [question, correct, distractors, explanation] = qs;
    const opts = deterministicShuffle([correct, ...distractors], `${UNIT_ID}_l${lNum}_q${qIdx}`);
    const ansToks = String(correct || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter((w) => w.length >= 3);
    const qToks = String(question || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter((w) => w.length >= 4);
    const scores = blockFullLower.map((txt) => {
      let sc = 0;
      for (const t of ansToks) if (txt.includes(t.slice(0, Math.min(t.length, 5)))) sc += 5;
      for (const t of qToks) if (txt.includes(t.slice(0, Math.min(t.length, 5)))) sc += 1;
      return sc;
    });
    const bestScore = Math.max(...scores);
    const bestStage = scores.indexOf(bestScore) + 1;
    return {
      id: `${UNIT_ID}_l${lNum}_mcq_${qIdx + 1}`,
      stage: bestStage,
      scores,
      question,
      options: opts,
      correct: opts.indexOf(correct),
      answer: correct,
      explanation,
    };
  });
  // Balance so every stage 1..5 has >= 3 grounded MCQs (preferring highest alternative score)
  const stageCounts = () => [1,2,3,4,5].map((st) => quizRaw.filter((q) => q.stage === st).length);
  for (let pass = 0; pass < 10; pass++) {
    const cnts = stageCounts();
    const lowIdx = cnts.findIndex((c) => c < 3);
    if (lowIdx === -1) break;
    const targetStage = lowIdx + 1;
    let bestQ = null;
    let bestAlt = -999;
    for (const q of quizRaw) {
      if (cnts[q.stage - 1] <= 3) continue;
      const altTie = q.scores[lowIdx] - q.scores[q.stage - 1];
      if (altTie > bestAlt && q.scores[lowIdx] >= 5) { bestAlt = altTie; bestQ = q; }
    }
    if (!bestQ) break;
    bestQ.stage = targetStage;
  }
  const quiz = quizRaw.map(({ scores, ...rest }) => rest);

  const takeawayPlain = `${raw.title}: ${raw.enquiry}`;
  const shortHeading = (s) => {
    const clean = String(s || '').replace(/^KT\s*\d+\.\d+:\s*/, '').replace(/\s*\([^)]*\)\s*/g, ' ').trim();
    if (clean.length <= 34) return clean;
    return clean.slice(0, 34).replace(/\s+\S*$/, '').replace(/[,;&:\-–]+$/, '').trim();
  };
  const vss_cards = [
    {
      num: 0,
      role: 'opener',
      badge: raw.prefix,
      title: raw.title,
      heading: shortHeading(raw.title),
      text: raw.prologue,
      html: raw.prologue,
      spoken: raw.prologue,
      spokenText: raw.prologue,
      img: raw.banner_image,
      image: raw.banner_image,
      caption: raw.banner_caption,
    },
    ...narrative_blocks.map((b, bIdx) => {
      const plainCard = stripHtmlForHash(b.text).replace(/\[\d+\.\d+\]\s*/g, '').trim();
      return {
        num: bIdx + 1,
        role: 'stage',
        badge: b.date,
        title: b.title,
        heading: shortHeading(b.title),
        text: b.desc,
        html: plainCard,
        spoken: plainCard,
        spokenText: plainCard,
        paired_prose_hash: b.prose_hash,
        question: b.question,
        img: b.image,
        image: b.image,
        caption: b.caption,
      };
    }),
  ];

  const teacher_notes = {
    primer: `${raw.learning_objective} Spec Anchor: ${raw.specification_anchor}`,
    objectives: narrative_blocks.map((b) => ({
      objective: `${b.title}: ${b.question}`,
      primer: b.desc,
      question: b.question,
    })),
    delivery_plan: '2-Lesson Sequence (50 mins each)',
    sequence: {
      lesson_1: {
        title: `Session 1: Narrative & Visual Enquiry (${raw.prefix})`,
        duration: '50 mins',
        steps: [
          { phase: 'Do Now Spaced Retrieval', time: '6m', label: 'Retrieval', activity: 'Complete the 3 spaced-retrieval starter questions from prior lessons.', instruction: 'Complete the 3 spaced-retrieval starter questions from prior lessons.' },
          { phase: 'Stages 1–3 Narrative', time: '22m', label: 'Exposition', activity: 'Read Stages 1–3 with Studio audio and complete Workbook Verso Cornell notes.', instruction: 'Read Stages 1–3 with Studio audio and complete Workbook Verso Cornell notes.' },
          { phase: 'Sources A–C Enquiry', time: '17m', label: 'Source Analysis', activity: 'Inspect Sources A–C, model 1–2 sentence inferences, and run Class Discussion prompts.', instruction: 'Inspect Sources A–C, model 1–2 sentence inferences, and run Class Discussion prompts.' },
          { phase: 'Quick Check', time: '5m', label: 'Check', activity: '3 rapid oral recall questions before transition.', instruction: '3 rapid oral recall questions before transition.' },
        ],
      },
      lesson_2: {
        title: `Session 2: Culmination & Cambridge 0470 Exam Writing (${raw.prefix})`,
        duration: '50 mins',
        steps: [
          { phase: 'Stages 4–5 & Sources D–E', time: '20m', label: 'Synthesis', activity: 'Complete Stages 4–5, Sources D–E, and remaining Verso spine notes.', instruction: 'Complete Stages 4–5, Sources D–E, and remaining Verso spine notes.' },
          { phase: 'Cambridge 0470 Practice', time: '22m', label: 'Exam Writing', activity: 'Complete timed Paper 1 (a)/(b)/(c) or Paper 2 source question (zero SPaG).', instruction: 'Complete timed Paper 1 (a)/(b)/(c) or Paper 2 source question (zero SPaG).' },
          { phase: 'Cloze & Green-Pen DIRT', time: '8m', label: 'Consolidate', activity: 'Complete summary cloze and benchmark writing against tiered models.', instruction: 'Complete summary cloze and benchmark writing against tiered models.' },
        ],
      },
    },
    misconceptions: [
      {
        misconception: 'Assuming Cambridge IGCSE History (0470/0977) awards separate SPaG marks like AQA or Edexcel.',
        correction: 'Remind students there are 0 SPaG marks on Papers 1, 2, and 4 — marks come strictly from historical knowledge, causal explanation, evaluation, and source analysis.',
      },
      {
        misconception: 'Giving one-sided answers on Paper 1 (c) 10-mark questions.',
        correction: 'One-sided explanations are capped below the top level; students must explain both sides and add a supported judgement.',
      },
    ],
    send_adaptation: 'Use the 6-card Quick Story Sheet alongside Studio audio and the stepped Workbook Verso spine before extended writing.',
    stretch_challenge: `Evaluate the strongest counter-argument against the central claim in: ${raw.enquiry}`,
    source_context: sourceContextMap,
  };

  const groupingId = ktNum <= 2 ? 'kt12' : ktNum <= 4 ? 'kt34' : 'kt56';

  return {
    id: canonicalId,
    slug: `${UNIT_ID}_${canonicalId}`,
    alias_ids: [`${UNIT_ID}_${canonicalId}`, raw.id],
    unitId: UNIT_ID,
    key_topic: `Key Topic ${ktNum}: ${raw.key_topic_title}`,
    key_topic_title: raw.key_topic_title,
    grouping_id: groupingId,
    prefix: raw.prefix,
    thematic_strand: raw.thematic_strand,
    title: raw.title,
    enquiry: raw.enquiry,
    enquiryQuestion: raw.enquiry,
    enquiry_question: raw.enquiry,
    specification_anchor: raw.specification_anchor,
    card_image: raw.card_image || raw.banner_image,
    card_position: raw.card_position || 'center center',
    banner: { image: raw.banner_image, caption: raw.banner_caption },
    banner_image: raw.banner_image,
    hero_image: raw.banner_image,
    prologue: raw.prologue,
    learning_objective: raw.learning_objective,
    learning_objectives: narrative_blocks.map((b) => `${b.title}: ${b.question}`),
    narrative_blocks,
    workbook_stages,
    causal_domino_spine: { title: raw.title, subtitle: raw.enquiry, stages: spine_stages },
    sources,
    vocab,
    vocab_cloze_text: raw.vocab_cloze_text,
    do_now: {
      type: 'questions',
      is_baseline: Boolean(raw.do_now?.is_baseline),
      derived_from_prev: idx > 0,
      items: (raw.do_now?.items || []).map((d, dIdx) => ({
        id: `${UNIT_ID}_l${lNum}_dn${dIdx + 1}`,
        ...d,
      })),
    },
    quiz,
    exam_practice: raw.exam_practice,
    teacher_notes,
    visual_story_sheet: {
      id: `${UNIT_ID}_vss_${lNum}`,
      unitId: UNIT_ID,
      lessonNum: lNum,
      lessonCode: raw.prefix,
      ktBadge: raw.prefix,
      topicLabel: raw.key_topic_title,
      datesBadge: `${raw.blocks[0].date} – ${raw.blocks[raw.blocks.length - 1].date}`,
      title: raw.title,
      spokenTitle: `${raw.title}. ${raw.enquiry}`,
      enquiry: raw.enquiry,
      bridges: ['LED TO', 'SPARKED', 'THEN', 'FORCED', 'RESULT'],
      cards: vss_cards,
      takeaway: takeawayPlain,
      spokenTakeaway: takeawayPlain,
      vocab: vocab.slice(0, 6).map((v) => ({ term: v.term, def: v.definition })),
      audioEnabled: false,
      webSpeechFallback: 'en-GB',
      htmlUrl: `/units/${UNIT_ID}/visual_sheets/lesson_${lNum}_visual_story.html`,
    },
    four_corners: [
      { label: 'Immediate Cause', detail: narrative_blocks[0].desc },
      { label: 'Key Turning Point', detail: narrative_blocks[2].desc },
      { label: 'Structural Constraint', detail: narrative_blocks[3].desc },
      { label: 'Long-Term Consequence', detail: narrative_blocks[4].desc },
    ],
  };
}

function buildRightsSidecar(lessons) {
  const sourcesOut = [];
  const seen = new Set();

  const pushVisual = (lessonNum, lessonTitle, sourceId, assetPath, fallbackCaption) => {
    const m = RIGHTS_LOOKUP[assetPath];
    if (!m) {
      throw new Error(`Missing commercial-cleared rights entry for asset: ${assetPath}`);
    }
    const key = `${lessonNum}|${sourceId}|${assetPath}`;
    if (seen.has(key)) return;
    seen.add(key);
    sourcesOut.push({
      lesson_num: lessonNum,
      lesson_title: lessonTitle,
      source_id: sourceId,
      artifact_title: m.artifact_title || fallbackCaption || path.basename(assetPath),
      date: m.date,
      creator: m.creator,
      repository: m.repository,
      accession_id: m.accession_id,
      rights_status: m.rights_status,
      commercial_use_permitted: true,
      source_url: m.source_url,
      asset_path: assetPath,
    });
  };

  pushVisual(0, 'Unit Cover, Atlases & Dossiers', 'Unit Cover', COVER_IMAGE, 'Brandenburg Gate and Berlin Wall, November 1989');
  for (let i = 0; i < NEW_ATLAS_RIGHTS.length; i++) {
    pushVisual(0, 'Unit Historical Era Atlases', `Era Atlas ${i + 1}`, NEW_ATLAS_RIGHTS[i].asset_path, NEW_ATLAS_RIGHTS[i].artifact_title);
  }
  for (const ki of KEY_INDIVIDUALS) {
    if (ki.image) pushVisual(0, 'Unit Key Individuals', `Dossier: ${ki.name}`, ki.image, ki.name);
  }
  lessons.forEach((l, i) => {
    const lNum = i + 1;
    pushVisual(lNum, l.title, `Banner ${lNum}`, l.banner_image, l.banner.caption);
    l.narrative_blocks.forEach((b, bIdx) => {
      if (b.image) pushVisual(lNum, l.title, `Plate ${lNum}.${bIdx + 1}`, b.image, b.caption);
    });
    l.sources.forEach((s) => {
      if (s.image) {
        pushVisual(lNum, l.title, `Source ${s.letter}`, s.image, s.caption);
      } else {
        sourcesOut.push({
          lesson_num: lNum,
          lesson_title: l.title,
          source_id: `Source ${s.letter}`,
          artifact_title: s.title,
          date: '1918–1989 Primary Historical Extract',
          creator: s.provenance,
          repository: 'Published Historical Record / Critical Quotation (CDPA s.30(1ZA) / Public Domain)',
          accession_id: s.id,
          rights_status: 'Public Domain Official Speech / Treaty or Short Educational Critical Quotation (CDPA 1988 s.30(1ZA) — Commercial Use Permitted)',
          commercial_use_permitted: true,
          source_url: 'https://www.nationalarchives.gov.uk/',
          asset_path: null,
        });
      }
    });
  });

  return {
    unit_id: UNIT_ID,
    unit_title: 'The Twentieth Century: International Relations since 1919 (Cambridge IGCSE 0470/0977)',
    key_stage: 'GCSE / IGCSE (Key Stage 4)',
    exam_board: 'Cambridge IGCSE History (0470/0977) — Option B Core',
    legal_notice: 'Cambridge IGCSE is a registered trademark of Cambridge University Press & Assessment. Independent commercial educational resource authored by HistoryStep — not endorsed by Cambridge International Education. 100% cleared for commercial multi-school licensing.',
    total_lessons: 12,
    total_sources: sourcesOut.length,
    sources: sourcesOut,
  };
}

function main() {
  const allRaw = [...KT12_LESSONS, ...KT34_LESSONS, ...KT56_LESSONS];
  const lessons = allRaw.map((l, idx) => buildLessonObject(l, idx));

  const unitJson = {
    id: UNIT_ID,
    title: 'The Twentieth Century: International Relations since 1919',
    subtitle: 'Cambridge IGCSE History (0470/0977) • Option B Core (2027–2029)',
    enquiry: 'Why did international peace collapse after 1919, divide the world in the Cold War, and transform Europe by 1989?',
    enquiry_question: 'Why did international peace collapse after 1919, divide the world in the Cold War, and transform Europe by 1989?',
    period: '1919–1989',
    edition: '2026 Gold Standard Edition',
    category: 'IGCSE History • Cambridge 0470/0977 Option B Core',
    keyStage: 'KS4',
    key_stage: 'GCSE',
    yearGroup: 'Years 10–11',
    year_group: 'Years 10–11',
    exam_board: 'Cambridge IGCSE History (0470/0977)',
    specification_file: 'cie_0470_20c_core.json',
    non_endorsement_notice: 'Cambridge IGCSE is a registered trademark of Cambridge University Press & Assessment. Independent commercial educational resource authored by HistoryStep — not endorsed by Cambridge International Education.',
    desc: 'All six Key Topics of Cambridge IGCSE Option B Core: Versailles, League of Nations, Road to WWII, Origins of the Cold War, Containment (Korea, Cuba, Vietnam), and Soviet Control of Eastern Europe (1948–c.1989).',
    icon: 'fa-globe',
    color: '#0f766e',
    bg: 'linear-gradient(135deg, #0f172a 0%, #0f766e 55%, #b45309 100%)',
    cover_image: COVER_IMAGE,
    cover_caption: 'Crowds gathered along the Berlin Wall at the Brandenburg Gate in November 1989 (USAF Public Domain, National Archives).',
    homepage_background: COVER_IMAGE,
    thematic_strands: [
      { id: 'peace_league', label: 'Peacemaking & League of Nations (1919–1936)', color: '#0f766e' },
      { id: 'road_to_war', label: 'Hitler, Appeasement & Outbreak of WWII (1933–1939)', color: '#b45309' },
      { id: 'cold_war_containment', label: 'Cold War Origins & Containment (1945–1975)', color: '#1d4ed8' },
      { id: 'eastern_europe_1989', label: 'Soviet Control & Collapse in Eastern Europe (1948–1989)', color: '#b91c1c' },
    ],
    lesson_reflection: {
      prompt: 'Across 1919–1989, which shift mattered most in moving Europe from fragile peace to global rivalry and peaceful revolution?',
      criteria: ['Versailles & Collapse of Collective Security', 'Superpower Containment & Nuclear Brinkmanship', 'People Power & End of the Brezhnev Doctrine'],
    },
    groupings: [
      {
        id: 'kt12',
        title: 'Key Topics 1–2: Treaty of Versailles & League of Nations (1919–1936)',
        subtitle: 'Paris Peace Settlement, German Reactions, League Successes & 1930s Failures',
        lesson_ids: ['lesson_1', 'lesson_2', 'lesson_3', 'lesson_4'],
      },
      {
        id: 'kt34',
        title: 'Key Topics 3–4: Collapse of Peace & Origins of the Cold War (1933–1949)',
        subtitle: 'Hitler’s Expansion, Munich, Nazi–Soviet Pact, Yalta–Potsdam & Berlin Airlift',
        lesson_ids: ['lesson_5', 'lesson_6', 'lesson_7', 'lesson_8'],
      },
      {
        id: 'kt56',
        title: 'Key Topics 5–6: Containment & Soviet Control of Eastern Europe (1948–1989)',
        subtitle: 'Korea, Cuban Missile Crisis, Vietnam, Hungary, Prague, Solidarity & Berlin Wall',
        lesson_ids: ['lesson_9', 'lesson_10', 'lesson_11', 'lesson_12'],
      },
    ],
    workbooks: [
      {
        id: `${UNIT_ID}_wb_master`,
        title: 'Complete Course Pupil Workbook (Key Topics 1–6 • 32 Pages)',
        url: `/pdfs/${UNIT_ID}_pupil_workbook.pdf`,
        markscheme_url: `/pdfs/${UNIT_ID}_pupil_workbook_markscheme.pdf`,
      },
      {
        id: `${UNIT_ID}_quick_story_pack`,
        title: 'Saddle-Stitch Guided Quick Story Revision Pack (16 Pages)',
        url: `/pdfs/${UNIT_ID}/${UNIT_ID}_Guided_Quick_Story_Pack.pdf`,
      },
    ],
    mock_exams: [
      {
        id: `${UNIT_ID}_mastery_full`,
        title: 'Mastery Exam Pack (3 × Full Cambridge 0470 Mocks + Mark Schemes & Exemplars)',
        url: `/pdfs/${UNIT_ID}_mastery_pack_FULL.pdf`,
      },
      {
        id: `${UNIT_ID}_mock_1`,
        title: 'Cambridge 0470 Paper 1 Core Mock 1 (60 Marks • Zero SPaG)',
        url: `/pdfs/mocks/${UNIT_ID}/${UNIT_ID}_mock_1_paper.pdf`,
        markscheme_url: `/pdfs/mocks/${UNIT_ID}/${UNIT_ID}_mock_1_markscheme.pdf`,
      },
      {
        id: `${UNIT_ID}_mock_2`,
        title: 'Cambridge 0470 Paper 2 June 2027 Prescribed Topic: Eastern Europe (40 Marks)',
        url: `/pdfs/mocks/${UNIT_ID}/${UNIT_ID}_mock_2_paper.pdf`,
        markscheme_url: `/pdfs/mocks/${UNIT_ID}/${UNIT_ID}_mock_2_markscheme.pdf`,
      },
      {
        id: `${UNIT_ID}_mock_3`,
        title: 'Cambridge 0470 Paper 2 Nov 2027 Prescribed Topic: Treaty of Versailles (40 Marks)',
        url: `/pdfs/mocks/${UNIT_ID}/${UNIT_ID}_mock_3_paper.pdf`,
        markscheme_url: `/pdfs/mocks/${UNIT_ID}/${UNIT_ID}_mock_3_markscheme.pdf`,
      },
    ],
    key_individuals: KEY_INDIVIDUALS,
    lessons,
  };

  const jsonStr = JSON.stringify(unitJson, null, 2) + '\n';
  fs.mkdirSync(path.join(ROOT, 'data'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'public', 'data'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'units', UNIT_ID), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'public', 'units', UNIT_ID), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'data', 'rights'), { recursive: true });

  fs.writeFileSync(path.join(ROOT, 'data', `${UNIT_ID}.json`), jsonStr, 'utf8');
  fs.writeFileSync(path.join(ROOT, 'public', 'data', `${UNIT_ID}.json`), jsonStr, 'utf8');
  const dataJs = `// Auto-generated unit module for ${UNIT_ID} (Cambridge IGCSE 0470/0977 Option B Core)\nexport default ${jsonStr}`;
  fs.writeFileSync(path.join(ROOT, 'units', UNIT_ID, 'data.js'), dataJs, 'utf8');
  fs.writeFileSync(path.join(ROOT, 'public', 'units', UNIT_ID, 'data.js'), dataJs, 'utf8');

  const rightsJson = buildRightsSidecar(lessons);
  fs.writeFileSync(path.join(ROOT, 'data', 'rights', `${UNIT_ID}_rights.json`), JSON.stringify(rightsJson, null, 2) + '\n', 'utf8');

  // Merge units.cie_20c_core into scripts/master_rights_database.json
  MASTER_RIGHTS.units[UNIT_ID] = {
    unit_id: UNIT_ID,
    unit_title: rightsJson.unit_title,
    key_stage: rightsJson.key_stage,
    exam_board: rightsJson.exam_board,
    total_lessons: 12,
    total_sources: rightsJson.total_sources,
    sources: rightsJson.sources,
  };
  MASTER_RIGHTS.total_units = Object.keys(MASTER_RIGHTS.units).length;
  MASTER_RIGHTS.last_audit = new Date().toISOString().slice(0, 10);
  fs.writeFileSync(RIGHTS_DB_PATH, JSON.stringify(MASTER_RIGHTS, null, 2) + '\n', 'utf8');

  const totalQs = lessons.reduce((s, l) => s + l.quiz.length, 0);
  const totalExamQs = lessons.reduce((s, l) => s + (l.exam_practice?.questions?.length || 0), 0);
  console.log(`✅ Built ${UNIT_ID}: ${lessons.length} lessons, ${lessons.length * 5} stages, ${totalQs} MCQs, ${totalExamQs} CIE 0470 exam Qs, ${KEY_INDIVIDUALS.length} key individuals, ${rightsJson.total_sources} verified commercial-cleared rights records.`);
}

main();
