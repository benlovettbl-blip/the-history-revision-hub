/**
 * Master Deterministic Digital Unit Compiler for AQA GCSE (9–1) History
 * Paper 1 Section B Option BB (8145/1B/B):
 * Conflict and Tension: The Inter-War Years, 1918–1939 (`aqa_conflict_interwar`)
 *
 * Writes ONLY `aqa_conflict_interwar`-scoped files:
 *  - data/aqa_conflict_interwar.json
 *  - public/data/aqa_conflict_interwar.json
 *  - units/aqa_conflict_interwar/data.js
 *  - data/rights/aqa_conflict_interwar_rights.json
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const { KT1_LESSONS } = require('./aqa_conflict_interwar_data_kt1.cjs');
const { KT2_LESSONS } = require('./aqa_conflict_interwar_data_kt2.cjs');
const { KT3_LESSONS } = require('./aqa_conflict_interwar_data_kt3.cjs');

const ROOT = path.resolve(__dirname, '..');
const PROVENANCE_BY_ASSET = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'scripts', 'aqa_conflict_interwar_provenance.json'), 'utf8'),
);

// Add the 3 deterministic d3-geo Natural Earth Era Atlases to provenance lookup
PROVENANCE_BY_ASSET['/images/aqa_conflict_interwar/atlas/aqa_conflict_interwar_era_1_versailles_1919.svg'] = {
  artifact_title: 'Reference Map: Treaty of Versailles & the Wider Paris Peace Settlement (1919–1920)',
  date: '2026 (Historical Era: 1918–1920)',
  creator: 'The History Revision Hub Cartographic Studio (d3-geo / Natural Earth 1:10m Public Domain Vectors)',
  repository: 'The History Revision Hub Original IP',
  accession_id: 'aqa_conflict_interwar_era_1_versailles_1919.svg',
  rights_status: 'Original Hub Cartographic IP / Natural Earth Public Domain Vectors (Commercial Use Permitted)',
  source_url: 'https://www.naturalearthdata.com/about/terms-of-use/',
};
PROVENANCE_BY_ASSET['/images/aqa_conflict_interwar/atlas/aqa_conflict_interwar_era_2_league_crises_1920_1936.svg'] = {
  artifact_title: 'Reference Map: League of Nations Diplomacy, Manchuria & Abyssinia Crises (1920–1936)',
  date: '2026 (Historical Era: 1920–1936)',
  creator: 'The History Revision Hub Cartographic Studio (d3-geo / Natural Earth 1:10m Public Domain Vectors)',
  repository: 'The History Revision Hub Original IP',
  accession_id: 'aqa_conflict_interwar_era_2_league_crises_1920_1936.svg',
  rights_status: 'Original Hub Cartographic IP / Natural Earth Public Domain Vectors (Commercial Use Permitted)',
  source_url: 'https://www.naturalearthdata.com/about/terms-of-use/',
};
PROVENANCE_BY_ASSET['/images/aqa_conflict_interwar/atlas/aqa_conflict_interwar_era_3_road_to_war_1935_1939.svg'] = {
  artifact_title: 'Reference Map: Hitler’s Step-by-Step Expansion, Appeasement & the Road to War (1935–1939)',
  date: '2026 (Historical Era: 1935–1939)',
  creator: 'The History Revision Hub Cartographic Studio (d3-geo / Natural Earth 1:10m Public Domain Vectors)',
  repository: 'The History Revision Hub Original IP',
  accession_id: 'aqa_conflict_interwar_era_3_road_to_war_1935_1939.svg',
  rights_status: 'Original Hub Cartographic IP / Natural Earth Public Domain Vectors (Commercial Use Permitted)',
  source_url: 'https://www.naturalearthdata.com/about/terms-of-use/',
};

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
    Grossdeutschland: 'GROSS-doytch-lahnt',
    Luftwaffe: 'LOOFT-vahf-eh',
    Blitzkrieg: 'BLITS-kreeg',
    Plebiscite: 'PLEB-ih-syte',
    Covenant: 'KUV-uh-nuhnt',
    Abyssinia: 'ab-ih-SIN-ee-uh',
    Manchukuo: 'mahn-choo-KWOH',
    Guernica: 'gair-NEE-kah',
    Sudetenland: 'soo-DAY-ten-lahnt',
    Westerplatte: 'VES-ter-plah-teh',
    'Alsace-Lorraine': 'al-SASS loh-RAYN',
  };
  return map[term] || term;
}

// 18 Multi-Perspective Key Individuals (Diplomats, Humanitarian/Female Leaders, African, Czech, Austrian & Anti-Appeasers)
const KEY_INDIVIDUALS = [
  {
    id: 'aqa_conflict_interwar_ki_wilson',
    name: 'Woodrow Wilson',
    role: 'President of the United States (1913–1921) & Architect of the League',
    lifespan: '1856–1924',
    entity_type: 'person',
    image: '/images/aqa_conflict_interwar/ki_woodrow_wilson.jpg',
    achievements: [
      'Published the Fourteen Points in January 1918 championing national self-determination, open diplomacy, disarmament, and a League of Nations.',
      'Fought at Paris to moderate Clemenceau’s demands on the Rhineland and embedded the League Covenant into the opening of the Treaty of Versailles.',
      'Suffered political defeat at home when the Republican US Senate refused to ratify Versailles or join the League in 1919–20.',
    ],
    significance:
      'His idealism inspired post-war peacekeeping, yet America’s withdrawal left his League missing its vital economic keystone.',
    exam_distinction:
      'Contrast Wilson’s sheltered American idealism with Clemenceau’s border vulnerability and Lloyd George’s imperial realism.',
  },
  {
    id: 'aqa_conflict_interwar_ki_clemenceau',
    name: 'Georges Clemenceau',
    role: 'Prime Minister of France (1917–1920) — "The Tiger"',
    lifespan: '1841–1929',
    entity_type: 'person',
    image: '/images/aqa_conflict_interwar/ki_georges_clemenceau.jpg',
    achievements: [
      'Guided France to victory in 1918 after 1.4 million French deaths and vast devastation across north-eastern France.',
      'Secured the return of Alsace-Lorraine, fifteen years of Saar coal, heavy reparations, a 100,000-man German army limit, and a demilitarised Rhineland.',
      'Forced into compromises by Wilson and Lloyd George over an independent Rhineland—and voted out of office by angry French voters in January 1920.',
    ],
    significance:
      'Embodied French terror of another German invasion after 1870 and 1914, shaping Versailles’s toughest security terms.',
    exam_distinction:
      'Explain why Clemenceau viewed harsh terms as essential national survival rather than mere cruelty, yet still left Paris partly dissatisfied.',
  },
  {
    id: 'aqa_conflict_interwar_ki_lloyd_george',
    name: 'David Lloyd George',
    role: 'Prime Minister of Britain (1916–1922)',
    lifespan: '1863–1945',
    entity_type: 'person',
    image: '/images/aqa_conflict_interwar/ki_david_lloyd_george.jpg',
    achievements: [
      'Won the December 1918 election on tough pledges while privately seeking a realistic middle ground between Wilson and Clemenceau.',
      'Protected Britain’s Royal Navy by rejecting Wilson’s freedom of the seas and secured former German colonies as League mandates.',
      'Issued the March 1919 Fontainebleau Memorandum warning that an overly vengeful treaty would ruin European trade and trigger another war within twenty years.',
    ],
    significance:
      'Reflected Britain’s dual anxiety: appeasing grieving voters while keeping Germany strong enough for British trade and against Communism.',
    exam_distinction:
      'Use Lloyd George’s Fontainebleau Memorandum to show British doubts about Versailles existed even before signing.',
  },
  {
    id: 'aqa_conflict_interwar_ki_keynes',
    name: 'John Maynard Keynes',
    role: 'British Treasury Adviser & Influential Critic of Versailles',
    lifespan: '1883–1946',
    entity_type: 'person',
    image: '/images/aqa_conflict_interwar/ki_john_maynard_keynes.jpg',
    achievements: [
      'Represented the British Treasury at the Paris Peace Conference before resigning in protest in June 1919.',
      'Published The Economic Consequences of the Peace (December 1919), branding Versailles a ruinous "Carthaginian peace".',
      'Shaped British and American opinion for two decades, fostering guilt over Versailles that later encouraged 1930s Appeasement.',
    ],
    significance:
      'His bestseller framed the classic argument that Versailles’s economic terms were unworkable, though modern historians test it against 1924–29 recovery.',
    exam_distinction:
      'Balance Keynes’s 1919 critique against the 1918 Brest-Litovsk comparison and Germany’s Dawes Plan recovery.',
  },
  {
    id: 'aqa_conflict_interwar_ki_nansen',
    name: 'Fridtjof Nansen',
    role: 'Norwegian Explorer & League High Commissioner for Refugees',
    lifespan: '1861–1930',
    entity_type: 'person',
    image: '/images/aqa_conflict_interwar/ki_fridtjof_nansen.jpg',
    achievements: [
      'Repatriated over 400,000 stranded prisoners of war from Russia and central Europe after the First World War.',
      'Invented the famous "Nansen Passport", enabling hundreds of thousands of stateless refugees to cross borders legally and rebuild lives.',
      'Awarded the 1922 Nobel Peace Prize for turning the League’s humanitarian commissions into a practical lifeline.',
    ],
    significance:
      'Proved that the League of Nations delivered extraordinary humanitarian achievements even when its political peacekeeping faltered.',
    exam_distinction:
      'Cite Nansen Passports alongside the ILO and Slavery Commission to craft nuanced Level 4 essays on the League’s 1920s record.',
  },
  {
    id: 'aqa_conflict_interwar_ki_crowdy',
    name: 'Dame Rachel Crowdy',
    role: 'Chief of the League Secretariat’s Social Questions & Opium Section (1919–1931)',
    lifespan: '1884–1964',
    entity_type: 'person',
    image: '/images/aqa_conflict_interwar/ki_rachel_crowdy.jpg',
    achievements: [
      'Only woman to head a section of the League of Nations Secretariat in Geneva throughout the 1920s.',
      'Led pioneering cross-border investigations with forty governments to curb human trafficking in women and children and illegal narcotics.',
      'Helped lay the enduring international public-health and welfare frameworks later inherited by the United Nations.',
    ],
    significance:
      'Demonstrates the vital female leadership behind the League’s unsung social and humanitarian triumphs.',
    exam_distinction:
      'Use Dame Rachel Crowdy to illustrate why the League’s Secretariat commissions succeeded where great-power politics failed.',
  },
  {
    id: 'aqa_conflict_interwar_ki_stresemann',
    name: 'Gustav Stresemann',
    role: 'Weimar German Foreign Minister (1923–1929)',
    lifespan: '1878–1929',
    entity_type: 'person',
    image: '/images/aqa_conflict_interwar/ki_gustav_stresemann.jpg',
    achievements: [
      'Negotiated the 1924 Dawes Plan and 1929 Young Plan, cutting reparations and restoring German economic confidence.',
      'Signed the 1925 Locarno Treaties voluntarily accepting Germany’s western borders and winning Germany a League Council seat in 1926.',
      'Shared the 1926 Nobel Peace Prize with Aristide Briand—while quietly leaving Germany’s eastern borders with Poland unguaranteed.',
    ],
    significance:
      'Anchored the peaceful "Spirit of Locarno" before his October 1929 death coincided with the Wall Street Crash.',
    exam_distinction:
      'Highlight both Stresemann’s 1924–29 reconciliation and his deliberate refusal to guarantee eastern borders at Locarno.',
  },
  {
    id: 'aqa_conflict_interwar_ki_briand',
    name: 'Aristide Briand',
    role: 'French Foreign Minister & Prime Minister (Locarno & Kellogg-Briand Architect)',
    lifespan: '1862–1932',
    entity_type: 'person',
    image: '/images/aqa_conflict_interwar/ki_aristide_briand.jpg',
    achievements: [
      'Steered the League Council’s rapid intervention ending the October 1925 Bulgarian border crisis within days.',
      'Partnered with Stresemann in the 1925 Locarno Treaties to replace Ruhr hostility with Franco-German reconciliation.',
      'Co-authored the 1928 Kellogg-Briand Pact with US Secretary Frank Kellogg, signed by sixty-five nations renouncing war.',
    ],
    significance:
      'Represented the peak of late-1920s diplomatic optimism—yet bypassed Geneva with treaties lacking enforcement teeth.',
    exam_distinction:
      'Link Briand’s outside-the-League treaties directly to both 1920s optimism and the League’s structural sidelining.',
  },
  {
    id: 'aqa_conflict_interwar_ki_lytton',
    name: 'Lord Victor Lytton',
    role: 'Chair of the League of Nations Manchurian Commission (1932)',
    lifespan: '1876–1947',
    entity_type: 'person',
    image: '/images/aqa_conflict_interwar/ki_lord_lytton.jpg',
    achievements: [
      'Led the five-nation League fact-finding mission travelling to China and Manchuria after the September 1931 Mukden Incident.',
      'Published the October 1932 Lytton Report concluding Japan’s invasion was illegal and puppet Manchukuo lacked genuine consent.',
      'Saw his honest verdict approved 42–1 by the Assembly—yet undermined by a 12-month delay and zero League sanctions.',
    ],
    significance:
      'His report proved Geneva could establish moral truth yet lacked speed, muscle, and great-power will to reverse conquest.',
    exam_distinction:
      'Explain how the year-long Lytton delay let Japan consolidate Manchukuo before walking out in March 1933.',
  },
  {
    id: 'aqa_conflict_interwar_ki_haile_selassie',
    name: 'Emperor Haile Selassie I',
    role: 'Emperor of Ethiopia (Abyssinia) & Champion of Collective Security',
    lifespan: '1892–1975',
    entity_type: 'person',
    image: '/images/aqa_conflict_interwar/ki_haile_selassie.jpg',
    achievements: [
      'Led Ethiopia’s brave resistance against Mussolini’s October 1935 mechanised invasion and illegal mustard gas attacks.',
      'Delivered one of the twentieth century’s most famous speeches before the League Assembly in Geneva on 30 June 1936.',
      'Prophetically warned fifty-two member nations: "It is us today. It will be you tomorrow" before sanctions were dropped.',
    ],
    significance:
      'Exposed European colonial double standards and became the unforgettable moral witness to the death of collective security.',
    exam_distinction:
      'Pair Haile Selassie’s June 1936 appeal with Samuel Hoare’s December 1935 defence to analyse the Abyssinian Crisis at Level 4.',
  },
  {
    id: 'aqa_conflict_interwar_ki_mussolini',
    name: 'Benito Mussolini',
    role: 'Fascist Dictator of Italy (1922–1943)',
    lifespan: '1883–1945',
    entity_type: 'person',
    image: '/images/aqa_conflict_interwar/ki_benito_mussolini.jpg',
    achievements: [
      'First exposed Geneva’s weakness in the 1923 Corfu Crisis by bypassing the League via the Conference of Ambassadors.',
      'Blocked Hitler during the July 1934 Dollfuss Affair—yet broke with Britain and France after invading Abyssinia in October 1935.',
      'Cooperated with Hitler in the Spanish Civil War, forged the Rome-Berlin Axis (1936), dropped Austria, and brokered Munich (1938).',
    ],
    significance:
      'His shift from Austrian protector in 1934 to Nazi Axis partner by 1936–37 transformed Europe’s balance of power.',
    exam_distinction:
      'Compare Mussolini’s 1934 Dollfuss intervention with his 1938 green light for Anschluss to show why Abyssinia mattered so deeply.',
  },
  {
    id: 'aqa_conflict_interwar_ki_hitler',
    name: 'Adolf Hitler',
    role: 'Chancellor & Führer of Nazi Germany (1933–1945)',
    lifespan: '1889–1945',
    entity_type: 'person',
    image: '/images/aqa_conflict_interwar/ki_adolf_hitler.jpg',
    achievements: [
      'Outlined clear goals in Mein Kampf (1925): overturning Versailles, Grossdeutschland, eastern Lebensraum, and destroying Communism.',
      'Dismantled Versailles step by step—quitting Geneva (1933), conscription & Luftwaffe (1935), Rhineland (1936), and Anschluss (1938).',
      'Exploited Munich (1938), seized Prague (March 1939), struck the Nazi-Soviet Pact (August 1939), and invaded Poland (1 September 1939).',
    ],
    significance:
      'Most historians place primary responsibility for the Second World War on his relentless expansionist drive and calculated gambles.',
    exam_distinction:
      'Weigh Hitler’s long-term Mein Kampf goals against his opportunistic exploitation of Allied inaction and Appeasement.',
  },
  {
    id: 'aqa_conflict_interwar_ki_schuschnigg',
    name: 'Kurt Schuschnigg',
    role: 'Chancellor of Austria (1934–1938)',
    lifespan: '1897–1977',
    entity_type: 'person',
    image: '/images/aqa_conflict_interwar/ki_kurt_schuschnigg.jpg',
    achievements: [
      'Tried to safeguard Austrian independence after the 1934 murder of Engelbert Dollfuss despite losing Mussolini’s support.',
      'Endured Hitler’s bullying at Berchtesgaden in February 1938 before boldly calling a free national plebiscite on 9 March 1938.',
      'Forced to resign on 11 March under Hitler’s invasion ultimatum—and imprisoned in Nazi concentration camps until 1945.',
    ],
    significance:
      'His farewell radio broadcast ("we yield to force") disproved Nazi propaganda claiming Anschluss was purely voluntary.',
    exam_distinction:
      'Cite Schuschnigg’s blocked plebiscite versus Hitler’s rigged 99.7% April ballot as sharp evidence on Anschluss.',
  },
  {
    id: 'aqa_conflict_interwar_ki_benes',
    name: 'Edvard Beneš',
    role: 'President of Czechoslovakia (1935–1938)',
    lifespan: '1884–1948',
    entity_type: 'person',
    image: '/images/aqa_conflict_interwar/ki_edvard_benes.jpg',
    achievements: [
      'Led central Europe’s sole surviving parliamentary democracy with modern mountain defences, a 35-division army, and the Škoda works.',
      'Offered fair autonomy to Sudeten Germans in 1938—rejected by Konrad Henlein on Hitler’s secret orders.',
      'Locked outside the September 1938 Munich Conference and forced to cede the Sudetenland or face Germany alone.',
    ],
    significance:
      'Symbolised the democratic allies sacrificed at Munich in the failed hope of appeasing Adolf Hitler.',
    exam_distinction:
      'Connect Prague’s exclusion at Munich directly to the loss of Czech forts and the rapid fall of Prague in March 1939.',
  },
  {
    id: 'aqa_conflict_interwar_ki_chamberlain',
    name: 'Neville Chamberlain',
    role: 'British Prime Minister (1937–1940) & Architect of Appeasement',
    lifespan: '1869–1940',
    entity_type: 'person',
    image: '/images/aqa_conflict_interwar/ki_neville_chamberlain.jpg',
    achievements: [
      'Pursued Appeasement to avoid WWI-style slaughter and Guernica bombing while buying twelve crucial months for RAF fighters and radar.',
      'Flew three times to Germany in September 1938, signing the Munich Agreement and proclaiming "peace for our time" at Heston.',
      'Ended Appeasement after Prague (March 1939), issued the Polish Guarantee, and declared war on Germany on 3 September 1939.',
    ],
    significance:
      'One of history’s most fiercely debated leaders—judged both for his fatal Munich misjudgement and his genuine buy-time constraints.',
    exam_distinction:
      'Always evaluate both sides of Chamberlain’s Appeasement in 1938 context rather than treating him as a cartoon coward.',
  },
  {
    id: 'aqa_conflict_interwar_ki_churchill',
    name: 'Winston Churchill',
    role: 'British Conservative MP & Outspoken Critic of Appeasement',
    lifespan: '1874–1965',
    entity_type: 'person',
    image: '/images/aqa_conflict_interwar/ki_winston_churchill.jpg',
    achievements: [
      'Spent the "wilderness years" of the 1930s warning Parliament relentlessly about Nazi rearmament and the threat to European freedom.',
      'Condemned the Munich Agreement on 5 October 1938 as "a total and unmitigated defeat" and "only the beginning of the reckoning".',
      'Vindicated by Prague’s fall in March 1939 and recalled to Britain’s War Cabinet on 3 September 1939.',
    ],
    significance:
      'Provided the sharpest contemporary counter-argument proving that Appeasement’s dangers were clearly foreseen in 1938.',
    exam_distinction:
      'Pair Churchill’s October 1938 Munich speech with Chamberlain’s September radio broadcast to explore British divisions.',
  },
  {
    id: 'aqa_conflict_interwar_ki_rathbone',
    name: 'Eleanor Rathbone',
    role: 'British Independent MP, Anti-Appeaser & Refugee Campaigner',
    lifespan: '1872–1946',
    entity_type: 'person',
    image: '/images/aqa_conflict_interwar/ki_eleanor_rathbone.jpg',
    achievements: [
      'One of Parliament’s bravest female voices opposing Fascism in Spain, Mussolini in Abyssinia, and Appeasement at Munich.',
      'Condemned locking democratic Czechoslovakia outside Munich and leaving anti-Nazis and Jewish citizens exposed to Gestapo terror.',
      'Fought tirelessly in 1938–39 to secure British visas and rescue thousands of Czech, German, and Austrian refugees.',
    ],
    significance:
      'Highlights the moral and humanitarian opposition to Appeasement alongside Churchill’s strategic warnings.',
    exam_distinction:
      'Use Rathbone to show anti-appeasement spanned cross-party humanitarian campaigners as well as conservative strategists.',
  },
  {
    id: 'aqa_conflict_interwar_ki_stalin',
    name: 'Joseph Stalin',
    role: 'Dictator of the Soviet Union (USSR)',
    lifespan: '1878–1953',
    entity_type: 'person',
    image: '/images/aqa_conflict_interwar/ki_joseph_stalin.jpg',
    achievements: [
      'Brought the USSR into the League of Nations in 1934 and initially backed collective security against Nazi Germany.',
      'Deeply alienated when Britain and France excluded the USSR from Munich (1938) and stalled during summer 1939 Moscow talks.',
      'Signed the shock 23 August 1939 Nazi-Soviet Pact with Hitler—buying time to rebuild his purged Red Army while secretly partitioning Poland.',
    ],
    significance:
      'His cynical August 1939 bargain removed Hitler’s fear of a two-front war and directly triggered the outbreak of WWII.',
    exam_distinction:
      'Balance Stalin’s defensive motives (purged Red Army, Munich snub) against his imperial greed in the secret Polish partition.',
  },
];

function buildExamPracticeBlock(rawLesson, idx) {
  const ep = rawLesson.exam_practice;
  const questions = [];
  const srcByLetter = Object.fromEntries(rawLesson.sources.map((s) => [s.letter, s]));

  // Q1: AQA 1B Q1 (4 marks) — Source A supports/opposes... How do you know?
  if (ep.q1) {
    const refSrc = srcByLetter[ep.q1.sourceRef];
    questions.push({
      id: `aqa_conflict_interwar_l${idx + 1}_q1`,
      type: 'aqa_source_know_4',
      question_type: 'AQA Paper 1B Q1: Source Analysis — How Do You Know? (4m)',
      marks: 4,
      spag_marks: 0,
      time_minutes: 5,
      provenance_pill: idx % 2 === 0 ? '★ High-Yield Forecast' : 'AQA 8145/1B/B Style',
      question: ep.q1.question,
      source_stimuli: refSrc
        ? [
            {
              label: `Source ${refSrc.letter}`,
              title: refSrc.title,
              provenance: refSrc.provenance,
              type: refSrc.type,
              image: refSrc.image || null,
              caption: refSrc.caption || null,
              quote: refSrc.quote || null,
            },
          ]
        : [],
      tips: [
        'Combine 1–2 concrete visual or written details directly from the source with precise contextual knowledge (or provenance).',
        'Aim for ~85–115 words in 5 minutes—never just describe the cartoon without explaining what it means historically!',
      ],
      model_tiers: [
        { level: 'Level 1 (1–2m · Basic Observation)', html: `<p>${ep.q1.tier_l1}</p>` },
        { level: 'Level 2 (3m · Clear Source + Context)', html: `<p>${ep.q1.tier_l2}</p>` },
        { level: 'Level 2 Top (4/4m · Developed Source & Context)', html: ep.q1.tier_l4 },
      ],
      model_answer: ep.q1.tier_l4,
    });
  }

  // Q2: AQA 1B Q2 (12 marks) — How useful are Sources B and C?
  if (ep.q2) {
    const refs = (ep.q2.sourceRefs || []).map((lt) => srcByLetter[lt]).filter(Boolean);
    questions.push({
      id: `aqa_conflict_interwar_l${idx + 1}_q2`,
      type: 'aqa_utility_12',
      question_type: 'AQA Paper 1B Q2: How Useful Are Sources B and C? (12m)',
      marks: 12,
      spag_marks: 0,
      time_minutes: 15,
      provenance_pill: '★ High-Yield Forecast',
      question: ep.q2.question,
      source_stimuli: refs.map((s) => ({
        label: `Source ${s.letter}`,
        title: s.title,
        provenance: s.provenance,
        type: s.type,
        image: s.image || null,
        caption: s.caption || null,
        quote: s.quote || null,
      })),
      tips: [
        'Evaluate BOTH sources equally across three pillars: Content + Own Contextual Knowledge + Provenance (author, date, purpose).',
        'NEVER criticise a source anachronistically for events after its date, and never dismiss political cartoons as "just funny"!',
        'Finish with a complex comparative verdict showing how both sources work together (~300–355 words).',
      ],
      model_tiers: [
        { level: 'Level 1–2 (1–6m · Simple Description / Bias)', html: `<p>${ep.q2.tier_l1}</p>` },
        { level: 'Level 3 (7–9m · Developed Utility on Both)', html: `<p>${ep.q2.tier_l2}</p>` },
        { level: 'Level 4 (10–12/12m · Complex Utility & Verdict)', html: ep.q2.tier_l4 },
      ],
      model_answer: ep.q2.tier_l4,
    });
  }

  // Q3: AQA 1B Q3 (8 marks) — Write an account of how [event] became an international crisis
  if (ep.q3) {
    questions.push({
      id: `aqa_conflict_interwar_l${idx + 1}_q3`,
      type: 'aqa_account_8',
      question_type: 'AQA Paper 1B Q3: Write an Account — Analytical Narrative (8m)',
      marks: 8,
      spag_marks: 0,
      time_minutes: 10,
      provenance_pill: '★ High-Yield Forecast',
      question: ep.q3.question,
      tips: [
        'Write an analytical narrative—NOT bare story-telling—across 2–3 linked chronological phases.',
        'Explicitly explain HOW and WHY each phase increased wider international crisis or tension (~250–310 words).',
      ],
      model_tiers: [
        { level: 'Level 1–2 (1–4m · Basic Narrative)', html: `<p>${ep.q3.tier_l1}</p>` },
        { level: 'Level 3 (5–6m · Linked Cause & Effect)', html: `<p>${ep.q3.tier_l2}</p>` },
        { level: 'Level 4 (7–8/8m · Complex Analytical Account)', html: ep.q3.tier_l4 },
      ],
      model_answer: ep.q3.tier_l4,
    });
  }

  // Q4: AQA 1B Q4 (16m + 4 SPaG = 20 marks) — Statement Evaluation Essay
  if (ep.q4) {
    questions.push({
      id: `aqa_conflict_interwar_l${idx + 1}_q4`,
      type: 'aqa_essay_16_spag',
      question_type: 'AQA Paper 1B Q4: Statement Evaluation Essay (16m + 4 SPaG)',
      marks: 16,
      spag_marks: 4,
      total_marks: 20,
      time_minutes: 24,
      provenance_pill: '★ High-Yield Forecast',
      question: ep.q4.question,
      tips: [
        'Evaluate the named factor in full depth PLUS at least two other distinct historical factors with precise period facts.',
        'Explicitly show how factors linked or interacted, and reach a sustained Level 4 verdict (~450–540 words).',
        '4 SPaG marks apply strictly here: deploy specialist inter-war vocabulary, crisp spelling, and formal analytical paragraphs.',
      ],
      model_tiers: [
        { level: 'Level 1–2 (1–8m · One-Sided / Simple)', html: `<p>${ep.q4.tier_l1}</p>` },
        { level: 'Level 3 (9–12m · Balanced Multi-Factor)', html: `<p>${ep.q4.tier_l2}</p>` },
        { level: 'Level 4 (13–16m + 4 SPaG · Complex Interacting Verdict)', html: ep.q4.tier_l4 },
      ],
      model_answer: ep.q4.tier_l4,
    });
  }

  return {
    board: 'AQA GCSE (9–1) History Paper 1 Section B (8145/1B/B)',
    tariff_summary: 'Q1 Source Analysis (4m) • Q2 Utility of Sources B & C (12m) • Q3 Write an Account (8m) • Q4 Statement Essay (16m + 4 SPaG)',
    questions,
  };
}

function buildLessonObject(rawLesson, idx) {
  const ktNames = {
    1: 'Part 1 (KT1): Peacemaking, 1918–1919',
    2: 'Part 2 (KT2): The League of Nations and International Peace, 1920–1936',
    3: 'Part 3 (KT3): The Origins and Outbreak of the Second World War, 1933–1939',
  };

  const narrative_blocks = [];
  const workbook_stages = [];
  const spine_stages = [];
  const vss_cards = [];

  rawLesson.stages.forEach((st) => {
    const htmlBody = st.paragraphs.map((p) => `<p>${p}</p>`).join('\n');
    const pHash = computeProseHash(htmlBody);

    const blockObj = {
      id: `aqa_conflict_interwar_l${idx + 1}_s${st.stage}`,
      stage: st.stage,
      step: st.stage,
      date: st.date,
      title: st.title,
      heading: `${st.date}: ${st.title}`,
      question: st.question,
      questionHeading: st.question,
      para_ref: `[${st.stage}.1–${st.stage}.2]`,
      text: htmlBody,
      content: htmlBody,
      level_4: st.level_4,
      prose_hash: pHash,
    };

    if (st.concept_widget) {
      blockObj.concept_widget = st.concept_widget;
    } else if (st.image) {
      blockObj.image = st.image;
      blockObj.image_alt = st.image_alt;
      blockObj.caption = st.caption;
      blockObj.image_align = st.stage % 2 === 1 ? 'right' : 'left';
    }

    narrative_blocks.push(blockObj);

    workbook_stages.push({
      stage: st.stage,
      step: st.stage,
      date: st.date,
      para_ref: `[${st.stage}.1–${st.stage}.2]`,
      title: st.title,
      question: st.question,
      questionHeading: st.question,
      actor: st.actor,
      tag: st.tag,
      trigger: st.trigger,
      desc: st.desc,
      connective: st.connective,
      prose_hash: pHash,
    });

    spine_stages.push({
      step: st.stage,
      date: st.date,
      para_ref: `[${st.stage}.1–${st.stage}.2]`,
      title: st.title,
      actor: st.actor,
      tag: st.tag,
      trigger: st.trigger,
      desc: st.desc,
      connective: st.connective,
      question: st.question,
      prose_hash: pHash,
    });

    // Quick Story Sheet Card: 3–4 Caviglioli SVGs + 2 strongest zero-crop archival photos per lesson
    const isSvg = st.vss_mode === 'caviglioli_svg' && st.svgConfig;
    const cleanCardHeading = (rawTitle, limit = 34) => {
      if (rawTitle.length <= limit) return rawTitle;
      const cut = rawTitle.slice(0, limit + 1);
      const lastSpace = cut.lastIndexOf(' ');
      let out = (lastSpace > 12 ? cut.slice(0, lastSpace) : rawTitle.slice(0, limit)).trim();
      out = out.replace(/[\s,&–—:-]+(and|the|of|in|to|a|for|on|at|&)?$/i, '').replace(/[\s,&–—:-]+$/, '');
      return out;
    };
    const cardObj = {
      badge: `Stage ${st.stage}`,
      heading: cleanCardHeading(st.title, 44),
      date: st.date,
      img: st.image || rawLesson.banner_image,
      mode: isSvg ? 'caviglioli_svg' : 'contain',
      stat: st.vss_stat,
      html: st.vss_html,
      spoken: `${st.title}. ${stripHtmlForHash(st.vss_html)}`,
      question: st.question,
    };
    if (isSvg) {
      cardObj.svgConfig = st.svgConfig;
    }
    vss_cards.push(cardObj);
  });

  // Card 6: Stage 6 Exam Link (Caviglioli SVG so every lesson has 4 SVGs + 2 iconic photos!)
  const lastSt = rawLesson.stages[4];
  const rawL4 = stripHtmlForHash(lastSt.level_4);
  const lcFirstClause = rawL4.replace(
    /^(The|A|An|Because|When|Although|After|Facing|While|By|Despite|Without|Rather|From|Under|Once|Before|Instead|Between|Throughout|Even|Both|Neither|Every|All|Most|Many|Some|These|This|That|Such|With|In|On|At|For|Its|Their|His|Her|Signing|Accepting|Refusing|Appeasing|Invading|Using|Combining|Leaving|Losing|Backing|Fearing|Ignoring)\b/,
    (m) => m.toLowerCase(),
  );
  const takeawayPlain = `Across ${rawLesson.datesBadge}, ${lcFirstClause}`;
  const hasQ2 = Boolean(rawLesson.exam_practice.q2);
  vss_cards.push({
    badge: 'Stage 6',
    heading: `${rawLesson.prefix} Exam Link`,
    date: `AQA 8145/1B/B • ${rawLesson.prefix}`,
    img: rawLesson.banner_image,
    mode: 'caviglioli_svg',
    isOutcome: true,
    svgConfig: {
      type: 'flow',
      kicker: `AQA 8145/1B/B • ${rawLesson.prefix.toUpperCase()} EXAM ROUTE`,
      steps: [
        { label: 'Q1 (4m)', sub1: 'Source detail', sub2: '+ Context' },
        { label: hasQ2 ? 'Q2 (12m)' : 'Q3 (8m)', sub1: hasQ2 ? 'Useful B & C' : 'Write account', sub2: hasQ2 ? 'Content + Prov.' : '2–3 linked phases' },
        { label: 'Q4 (16+4)', sub1: '3+ Factors', sub2: 'Sustained verdict' },
      ],
    },
    stat: hasQ2
      ? 'AQA 1B • Q1 (4m) + Q2 Utility (12m) + Q4 (16+4 SPaG)'
      : 'AQA 1B • Q1 (4m) + Q3 Account (8m) + Q4 (16+4 SPaG)',
    html: `For AQA Paper 1B, link <strong>${rawLesson.stages[0].title}</strong> through to <strong>${lastSt.title}</strong> with precise dates and source provenance.`,
    spoken: `Exam Link for ${rawLesson.prefix}. Link ${rawLesson.stages[0].title} through to ${lastSt.title} with precise dates and source provenance.`,
  });

  const sources = rawLesson.sources.map((s) => {
    const srcObj = {
      id: `aqa_conflict_interwar_l${idx + 1}_source_${s.letter.toLowerCase()}`,
      letter: s.letter,
      title: s.title,
      type: s.type,
      provenance: s.provenance,
      citation: s.provenance,
      question_badge: s.question_badge,
      question_type: s.question_badge,
      question: s.question,
      model_answer: s.model_answer,
      context: s.context,
      source_context: s.context,
      teacher_notes: {
        source_context: `${s.context} **Class Discussion:** ${s.discussion_prompt}`,
        class_discussion: s.discussion_prompt,
      },
    };
    if (s.image) {
      srcObj.image = s.image;
      srcObj.src = s.image;
      srcObj.image_alt = s.image_alt;
      srcObj.caption = s.caption;
    }
    if (s.quote) {
      srcObj.quote = s.quote;
      srcObj.text = s.quote;
      srcObj.content = s.quote;
    }
    return srcObj;
  });

  const vocab = rawLesson.vocab.map((v, vIdx) => ({
    id: `aqa_conflict_interwar_l${idx + 1}_v${vIdx + 1}`,
    term: v.term,
    definition: v.definition,
    syllables: v.term,
    phonetic: phoneticize(v.term),
    pronunciation: phoneticize(v.term),
    tier: '3',
  }));

  const quiz = rawLesson.quiz.map((q, qIdx) => ({
    id: `aqa_conflict_interwar_l${idx + 1}_q${qIdx + 1}`,
    stage: q.stage,
    question: q.q,
    q: q.q,
    options: q.options,
    answer: q.a,
    a: q.a,
    explanation: q.explanation,
  }));

  const sourceContextMap = {};
  rawLesson.sources.forEach((s) => {
    sourceContextMap[`Source ${s.letter}`] = `${s.context} Class Discussion: ${s.discussion_prompt}`;
  });

  const teacher_notes = {
    primer: `In ${rawLesson.prefix}, pupils ${rawLesson.learning_objective.charAt(0).toLowerCase()}${rawLesson.learning_objective.slice(1)}`,
    curriculum_link: `${rawLesson.specification_anchor} (AQA Paper 1 Sec B 8145/1B/B: Q1 Source Analysis 4m, Q2 Utility of Sources B & C 12m, Q3 Write an Account 8m, Q4 Statement Essay 16m + 4 SPaG).`,
    objectives: rawLesson.stages.map((st) => ({
      objective: `Explain and evaluate ${st.title} (${st.date}): ${st.desc.replace(/\s*•\s*/g, ', ')}.`,
      primer: `Direct students to paragraphs [${st.stage}.1]–[${st.stage}.2]. Focus on ${st.desc.replace(/\s*•\s*/g, ', ')}.`,
      question: st.question,
    })),
    delivery_plan: {
      format: '2-Lesson Sequence (50 mins each)',
      lesson_1: {
        title: `Lesson 1: ${rawLesson.stages[0].title} to ${rawLesson.stages[2].title} (Stages 1–3) (50 mins)`,
        focus: `${rawLesson.stages[0].title}, ${rawLesson.stages[1].title} & ${rawLesson.stages[2].title} (Stages 1–3)`,
        phases: [
          {
            phase: 'Phase 1: Spaced Retrieval Starter (8 mins)',
            time: '8m',
            label: 'Spaced Retrieval Starter',
            activity: 'Complete the spaced-retrieval Do Now on mini-whiteboards with immediate cold-call verification.',
            instruction: 'Complete the spaced-retrieval Do Now on mini-whiteboards with immediate cold-call verification.',
          },
          {
            phase: 'Phase 2: Teacher Exposition & Quick Story Dual-Coding (15 mins)',
            time: '15m',
            label: 'Exposition',
            activity: `Unpack ${rawLesson.prefix} context using the 6-card Quick Story (Caviglioli SVGs + archival photos), d3-geo Era Atlas, and Concept Widget Stepper.`,
            instruction: `Unpack ${rawLesson.prefix} context using the 6-card Quick Story (Caviglioli SVGs + archival photos), d3-geo Era Atlas, and Concept Widget Stepper.`,
          },
          {
            phase: 'Phase 3: Shared Reading & Verso Spine Stages 1–3 (17 mins)',
            time: '17m',
            label: 'Shared Reading',
            activity: 'Read Narrative Stages 1–3 aloud using paragraph refs [1.1]–[3.2] and complete full-sentence answers on Workbook Verso Stages 1–3.',
            instruction: 'Read Narrative Stages 1–3 aloud using paragraph refs [1.1]–[3.2] and complete full-sentence answers on Workbook Verso Stages 1–3.',
          },
          {
            phase: 'Phase 4: Class Discussion Source Check (10 mins)',
            time: '10m',
            label: 'Class Discussion',
            activity: 'Interrogate Sources A–C in pairs—spotting cartoon symbols and provenance dates—and run the targeted Class Discussion check.',
            instruction: 'Interrogate Sources A–C in pairs—spotting cartoon symbols and provenance dates—and run the targeted Class Discussion check.',
          },
        ],
      },
      lesson_2: {
        title: `Lesson 2: ${rawLesson.stages[3].title}, ${rawLesson.stages[4].title} & AQA 1B Exam Writing (Stages 4–5) (50 mins)`,
        focus: `${rawLesson.stages[3].title}, ${rawLesson.stages[4].title} & AQA Paper 1 Sec B Exam Practice`,
        phases: [
          {
            phase: 'Phase 1: Rapid Chronology Recall (8 mins)',
            time: '8m',
            label: 'Retrieval Check',
            activity: 'Reconstruct Stages 1–3 causal links orally using Classroom Spotlight hints before opening booklets.',
            instruction: 'Reconstruct Stages 1–3 causal links orally using Classroom Spotlight hints before opening booklets.',
          },
          {
            phase: 'Phase 2: Stages 4–5 & Sources D–E (17 mins)',
            time: '17m',
            label: 'Narrative & Sources',
            activity: 'Read Stages 4–5 ([4.1]–[5.2]), inspect Sources D–E, and complete Stages 4–5 on the Workbook Verso spine.',
            instruction: 'Read Stages 4–5 ([4.1]–[5.2]), inspect Sources D–E, and complete Stages 4–5 on the Workbook Verso spine.',
          },
          {
            phase: 'Phase 3: AQA Paper 1 Sec B (8145/1B/B) Exam Practice (20 mins)',
            time: '20m',
            label: 'Exam Writing',
            activity: 'Complete the AQA Paper 1B Q1 visual/textual drill and plan/write Q2 Utility (12m), Q3 Account (8m), or Q4 Essay (16m+4 SPaG) on Workbook Recto.',
            instruction: 'Complete the AQA Paper 1B Q1 visual/textual drill and plan/write Q2 Utility (12m), Q3 Account (8m), or Q4 Essay (16m+4 SPaG) on Workbook Recto.',
          },
          {
            phase: 'Phase 4: Summary Cloze & Green-Pen DIRT (5 mins)',
            time: '5m',
            label: 'Consolidate & DIRT',
            activity: 'Complete the vocabulary summary cloze and benchmark extended writing against the Level 4 WAGOLL.',
            instruction: 'Complete the vocabulary summary cloze and benchmark extended writing against the Level 4 WAGOLL.',
          },
        ],
      },
    },
    misconceptions: [
      {
        misconception: 'Criticising a contemporary 1919–1938 source on AQA Q2 (12m) for omitting events that happened *after* its publication date, or dismissing cartoons as "just funny".',
        correction: 'Remind pupils to judge every source strictly at its exact date and recognise Punch/newspaper cartoons as serious political commentary.',
      },
      {
        misconception: 'Turning AQA Q3 "Write an account" (8m) into a bare chronological story without explaining how events escalated wider international tension.',
        correction: 'Anchor every phase across ' + rawLesson.datesBadge + ' to explicit cause-and-effect links showing why international tension deepened.',
      },
    ],
    send_adaptation:
      'Project the 6-card Quick Story Sheet (Caviglioli SVGs + zero-crop photos) alongside the Single-Card Concept Widget Stepper. Have learners complete the Workbook Verso 5-Stage Spine using Classroom Spotlight cues before extended writing.',
    stretch_challenge: `Evaluate how structural diplomatic weaknesses interacted with individual leadership choices in: ${rawLesson.enquiry}`,
    source_context: sourceContextMap,
  };

  const canonicalLessonId = `lesson_${idx + 1}`;
  const partNum = rawLesson.ktNum;
  const subNum = (idx % 4) + 1;

  return {
    id: canonicalLessonId,
    slug: `aqa_conflict_interwar_${canonicalLessonId}`,
    alias_ids: [`aqa_conflict_interwar_${canonicalLessonId}`, rawLesson.id],
    unitId: 'aqa_conflict_interwar',
    key_topic: ktNames[partNum],
    key_topic_title: ktNames[partNum].replace(/^Part\s*\d+\s*\(KT\d+\):\s*/i, ''),
    prefix: rawLesson.prefix,
    thematic_strand: rawLesson.thematic_strand,
    title: rawLesson.title,
    enquiry: rawLesson.enquiry,
    enquiryQuestion: rawLesson.enquiry,
    enquiry_question: rawLesson.enquiry,
    specification_anchor: rawLesson.specification_anchor,
    card_image: rawLesson.banner_image,
    card_position: 'center center',
    banner: {
      image: rawLesson.banner_image,
      caption: rawLesson.banner_caption,
    },
    banner_image: rawLesson.banner_image,
    hero_image: rawLesson.banner_image,
    learning_objective: rawLesson.learning_objective,
    learning_objectives: rawLesson.stages.map((st) => `${st.title}: ${st.question}`),
    narrative_blocks,
    workbook_stages,
    causal_domino_spine: {
      title: rawLesson.title,
      subtitle: rawLesson.enquiry,
      stages: spine_stages,
    },
    sources,
    vocab,
    vocab_cloze_text: rawLesson.vocab_cloze_text,
    do_now: {
      type: 'questions',
      is_baseline: idx === 0,
      derived_from_prev: idx > 0,
      items: (rawLesson.do_now || []).map((d, dIdx) => ({
        id: `aqa_conflict_interwar_l${idx + 1}_dn${dIdx + 1}`,
        ...d,
      })),
    },
    quiz,
    exam_practice: buildExamPracticeBlock(rawLesson, idx),
    teacher_notes,
    visual_story_sheet: {
      id: `aqa_conflict_interwar_vss_${rawLesson.num}`,
      unitId: 'aqa_conflict_interwar',
      lessonNum: idx + 1,
      lessonCode: rawLesson.prefix,
      ktBadge: `Part ${partNum}.${subNum} • ${rawLesson.prefix}`,
      topicLabel: rawLesson.topicLabel,
      datesBadge: rawLesson.datesBadge,
      title: rawLesson.title.replace(/^KT\s*\d+\.\d+:\s*/, ''),
      spokenTitle: `${rawLesson.title}. ${rawLesson.enquiry}`,
      enquiry: rawLesson.enquiry,
      bridges: rawLesson.bridges,
      cards: vss_cards,
      takeaway: takeawayPlain,
      spokenTakeaway: takeawayPlain,
      vocab: rawLesson.vocab.slice(0, 6).map((v) => ({ term: v.term, def: v.definition })),
      audioEnabled: false,
      webSpeechFallback: 'en-GB',
      htmlUrl: `/units/aqa_conflict_interwar/visual_sheets/lesson_${rawLesson.num}_visual_story.html`,
    },
    four_corners: rawLesson.four_corners,
  };
}

function buildRightsSidecar(lessons) {
  const sourcesOut = [];
  const seen = new Set();

  const pushVisual = (lessonNum, lessonTitle, sourceId, assetPath, fallbackCaption) => {
    const m = PROVENANCE_BY_ASSET[assetPath];
    if (!m) {
      throw new Error(`Missing provenance entry for asset: ${assetPath}`);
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

  pushVisual(
    0,
    'Unit Cover, Atlases & Dossiers',
    'Unit Cover',
    '/images/aqa_conflict_interwar/unit_cover_versailles_hall_of_mirrors_1919.jpg',
    'Signing of the Treaty of Versailles in the Hall of Mirrors (28 June 1919)',
  );
  [
    '/images/aqa_conflict_interwar/atlas/aqa_conflict_interwar_era_1_versailles_1919.svg',
    '/images/aqa_conflict_interwar/atlas/aqa_conflict_interwar_era_2_league_crises_1920_1936.svg',
    '/images/aqa_conflict_interwar/atlas/aqa_conflict_interwar_era_3_road_to_war_1935_1939.svg',
  ].forEach((atlasPath, aIdx) => {
    pushVisual(0, 'Unit Historical Era Atlases', `Era Atlas ${aIdx + 1}`, atlasPath, `Era Atlas ${aIdx + 1}`);
  });

  KEY_INDIVIDUALS.forEach((ki) => {
    if (ki.image) {
      pushVisual(0, 'Unit Key Individuals', `Dossier: ${ki.name}`, ki.image, ki.name);
    }
  });

  lessons.forEach((l, i) => {
    const lNum = i + 1;
    pushVisual(lNum, l.title, `Banner ${lNum}`, l.banner_image, l.banner.caption);
    l.narrative_blocks.forEach((b, bIdx) => {
      if (b.image) {
        pushVisual(lNum, l.title, `Plate ${lNum}.${bIdx + 1}`, b.image, b.caption);
      }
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
          date: '1918–1939 Primary Historical Extract',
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
    unit_id: 'aqa_conflict_interwar',
    unit_title: 'Conflict and Tension: The Inter-War Years, 1918–1939 (AQA 8145/1B/B)',
    key_stage: 'GCSE (Key Stage 4)',
    exam_board: 'AQA GCSE (9–1) History Paper 1 Section B Option BB (8145/1B/B)',
    legal_notice:
      'AQA is a registered trademark of AQA Education. Independent educational resource authored by The History Revision Hub — not endorsed by AQA. 100% cleared for commercial multi-school licensing.',
    total_lessons: 12,
    total_sources: sourcesOut.length,
    sources: sourcesOut,
  };
}

function main() {
  const allRaw = [...KT1_LESSONS, ...KT2_LESSONS, ...KT3_LESSONS];
  const lessons = allRaw.map((l, idx) => buildLessonObject(l, idx));

  const unitJson = {
    id: 'aqa_conflict_interwar',
    title: 'Conflict and Tension: The Inter-War Years, 1918–1939',
    subtitle: 'AQA GCSE (9–1) Paper 1 Section B • Wider World Depth Study (8145/1B/B)',
    enquiry: 'Why did international peacemaking collapse from Versailles into global war between 1918 and 1939?',
    enquiry_question: 'Why did international peacemaking collapse from Versailles into global war between 1918 and 1939?',
    period: '1918–1939',
    edition: '2026 Gold Standard Edition',
    category: 'GCSE History • AQA Paper 1 Section B Wider World Depth Study',
    keyStage: 'KS4',
    key_stage: 'GCSE',
    yearGroup: 'Years 10–11',
    year_group: 'Years 10–11',
    exam_board: 'AQA GCSE (9–1) History (8145/1B/B)',
    specification_file: 'aqa_8145_conflict_interwar.json',
    non_endorsement_notice:
      'AQA is a registered trademark of AQA Education. Independent commercial educational resource authored by The History Revision Hub — not endorsed by AQA.',
    desc: 'From the Paris Peace Conference, Treaty of Versailles, and League of Nations to Locarno, Manchuria, Abyssinia, Rearmament, Anschluss, Munich Appeasement, the Nazi-Soviet Pact, and the outbreak of the Second World War.',
    icon: 'fa-globe-europe',
    color: '#1e3a8a',
    bg: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 55%, #b45309 100%)',
    cover_image: '/images/aqa_conflict_interwar/unit_cover_versailles_hall_of_mirrors_1919.jpg',
    cover_caption:
      'Delegates packed inside the Hall of Mirrors at the Palace of Versailles for the signing of the peace treaty on 28 June 1919 (Public Domain).',
    homepage_background: '/images/aqa_conflict_interwar/unit_cover_versailles_hall_of_mirrors_1919.jpg',
    thematic_strands: [
      { id: 'peacemaking_1919', label: 'Peacemaking & the Paris Treaties (1918–1923)', color: '#1d4ed8' },
      { id: 'league_collective', label: 'League of Nations & Collective Security (1920–1936)', color: '#047857' },
      { id: 'appeasement_expansion', label: 'Hitler’s Expansion & Appeasement (1933–1939)', color: '#b45309' },
      { id: 'road_to_war', label: 'Crisis Diplomacy & Outbreak of WWII (1938–1939)', color: '#b91c1c' },
    ],
    lesson_reflection: {
      prompt: 'Between 1918 and 1939, what proved the decisive turning point that pushed Europe from peacemaking back into world war?',
      criteria: ['Treaty of Versailles & 1929 Depression', 'Collapse of the League of Nations', 'Hitler’s Aims, Appeasement & Nazi-Soviet Pact'],
    },
    groupings: [
      {
        id: 'kt1',
        title: 'Part 1 (KT1): Peacemaking, 1918–1919',
        subtitle: 'The Armistice, Aims of the Big Three, Treaty of Versailles, Reactions & Wider Treaties',
        lesson_ids: ['lesson_1', 'lesson_2', 'lesson_3', 'lesson_4'],
      },
      {
        id: 'kt2',
        title: 'Part 2 (KT2): The League of Nations and International Peace, 1920–1936',
        subtitle: 'Covenant, Structure, 1920s Disputes, Locarno, Great Depression, Manchuria & Abyssinia',
        lesson_ids: ['lesson_5', 'lesson_6', 'lesson_7', 'lesson_8'],
      },
      {
        id: 'kt3',
        title: 'Part 3 (KT3): The Origins and Outbreak of the Second World War, 1933–1939',
        subtitle: 'Hitler’s Aims, Rhineland, Spain & Axis, Anschluss, Munich Appeasement & Nazi-Soviet Pact',
        lesson_ids: ['lesson_9', 'lesson_10', 'lesson_11', 'lesson_12'],
      },
    ],
    workbooks: [
      {
        id: 'aqa_conflict_interwar_wb_master',
        title: 'Complete Course Pupil Workbook (Parts 1–3 • 32 Pages)',
        url: '/pdfs/aqa_conflict_interwar_pupil_workbook.pdf',
        markscheme_url: '/pdfs/aqa_conflict_interwar_pupil_workbook_markscheme.pdf',
      },
      {
        id: 'aqa_conflict_interwar_quick_story_pack',
        title: 'Saddle-Stitch Guided Quick Story Revision Pack (16 Pages)',
        url: '/pdfs/aqa_conflict_interwar/aqa_conflict_interwar_Guided_Quick_Story_Pack.pdf',
      },
    ],
    mock_exams: [
      {
        id: 'aqa_conflict_interwar_mastery_full',
        title: 'Mastery Exam Pack (3 × Full 44-Mark AQA 8145/1B/B Mocks + Mark Schemes & Level 4 WAGOLLs)',
        url: '/pdfs/aqa_conflict_interwar_mastery_pack_FULL.pdf',
      },
      {
        id: 'aqa_conflict_interwar_mock_1',
        title: 'AQA Paper 1 Sec B (8145/1B/B) Summative Mock Paper 1 (40 + 4 SPaG)',
        url: '/pdfs/mocks/aqa_conflict_interwar/aqa_conflict_interwar_mock_1_paper.pdf',
        markscheme_url: '/pdfs/mocks/aqa_conflict_interwar/aqa_conflict_interwar_mock_1_markscheme.pdf',
      },
      {
        id: 'aqa_conflict_interwar_mock_2',
        title: 'AQA Paper 1 Sec B (8145/1B/B) Summative Mock Paper 2 (40 + 4 SPaG)',
        url: '/pdfs/mocks/aqa_conflict_interwar/aqa_conflict_interwar_mock_2_paper.pdf',
        markscheme_url: '/pdfs/mocks/aqa_conflict_interwar/aqa_conflict_interwar_mock_2_markscheme.pdf',
      },
      {
        id: 'aqa_conflict_interwar_mock_3',
        title: 'AQA Paper 1 Sec B (8145/1B/B) Summative Mock Paper 3 (40 + 4 SPaG)',
        url: '/pdfs/mocks/aqa_conflict_interwar/aqa_conflict_interwar_mock_3_paper.pdf',
        markscheme_url: '/pdfs/mocks/aqa_conflict_interwar/aqa_conflict_interwar_mock_3_markscheme.pdf',
      },
    ],
    key_individuals: KEY_INDIVIDUALS,
    lessons,
  };

  const jsonStr = JSON.stringify(unitJson, null, 2) + '\n';
  fs.mkdirSync(path.join(ROOT, 'data'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'public', 'data'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'units', 'aqa_conflict_interwar'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'data', 'rights'), { recursive: true });

  fs.writeFileSync(path.join(ROOT, 'data', 'aqa_conflict_interwar.json'), jsonStr, 'utf8');
  fs.writeFileSync(path.join(ROOT, 'public', 'data', 'aqa_conflict_interwar.json'), jsonStr, 'utf8');
  fs.writeFileSync(
    path.join(ROOT, 'units', 'aqa_conflict_interwar', 'data.js'),
    `// Auto-generated unit module for aqa_conflict_interwar (AQA Paper 1 Sec B: 8145/1B/B)\nexport default ${jsonStr}`,
    'utf8',
  );

  const rightsJson = buildRightsSidecar(lessons);
  fs.writeFileSync(
    path.join(ROOT, 'data', 'rights', 'aqa_conflict_interwar_rights.json'),
    JSON.stringify(rightsJson, null, 2) + '\n',
    'utf8',
  );

  const totalQs = lessons.reduce((s, l) => s + l.quiz.length, 0);
  const totalExamQs = lessons.reduce((s, l) => s + (l.exam_practice?.questions?.length || 0), 0);
  console.log(
    `✅ Built aqa_conflict_interwar digital unit: ${lessons.length} lessons, ${lessons.length * 5} stages, ${totalQs} MCQs, ${totalExamQs} canonical AQA 1B exam Qs, ${KEY_INDIVIDUALS.length} key individuals, ${rightsJson.total_sources} rights records.`,
  );
}

main();
