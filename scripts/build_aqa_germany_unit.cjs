/**
 * Master Deterministic Digital Unit Compiler for AQA GCSE (9–1) History
 * Paper 1 Section A Option AB (8145/1A/B): Germany, 1890–1945: Democracy and dictatorship (`aqa_germany`)
 *
 * Writes ONLY `aqa_germany`-scoped files:
 *  - data/aqa_germany.json
 *  - public/data/aqa_germany.json
 *  - units/aqa_germany/data.js
 *  - data/rights/aqa_germany_rights.json
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const { KT1_LESSONS } = require('./aqa_germany_data_kt1.cjs');
const { KT2_LESSONS } = require('./aqa_germany_data_kt2.cjs');
const { KT3_LESSONS } = require('./aqa_germany_data_kt3.cjs');

const ROOT = path.resolve(__dirname, '..');
const PROVENANCE_BY_ASSET = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'scripts', 'aqa_germany_provenance.json'), 'utf8'),
);

// Add the 3 deterministic d3-geo Natural Earth Era Atlases to provenance lookup
PROVENANCE_BY_ASSET['/images/aqa_germany/atlas/aqa_germany_era_1_imperial_weimar_1890_1929.svg'] = {
  artifact_title: 'Reference Map: From Imperial Germany to the Weimar Republic (1890–1929)',
  date: '2026 (Historical Era: 1890–1929)',
  creator: 'The History Revision Hub Cartographic Studio (d3-geo / Natural Earth 1:10m Public Domain Vectors)',
  repository: 'The History Revision Hub Original IP',
  accession_id: 'aqa_germany_era_1_imperial_weimar_1890_1929.svg',
  rights_status: 'Original Hub Cartographic IP / Natural Earth Public Domain Vectors (Commercial Use Permitted)',
  source_url: 'https://www.naturalearthdata.com/about/terms-of-use/',
};
PROVENANCE_BY_ASSET['/images/aqa_germany/atlas/aqa_germany_era_2_depression_dictatorship_1929_1934.svg'] = {
  artifact_title: 'Reference Map: Collapse of Weimar Democracy & Hitler’s Consolidation of Dictatorship (1929–1934)',
  date: '2026 (Historical Era: 1929–1934)',
  creator: 'The History Revision Hub Cartographic Studio (d3-geo / Natural Earth 1:10m Public Domain Vectors)',
  repository: 'The History Revision Hub Original IP',
  accession_id: 'aqa_germany_era_2_depression_dictatorship_1929_1934.svg',
  rights_status: 'Original Hub Cartographic IP / Natural Earth Public Domain Vectors (Commercial Use Permitted)',
  source_url: 'https://www.naturalearthdata.com/about/terms-of-use/',
};
PROVENANCE_BY_ASSET['/images/aqa_germany/atlas/aqa_germany_era_3_nazi_germany_war_1933_1945.svg'] = {
  artifact_title: 'Reference Map: Police State, Racial Persecution, Total War & German Resistance (1933–1945)',
  date: '2026 (Historical Era: 1933–1945)',
  creator: 'The History Revision Hub Cartographic Studio (d3-geo / Natural Earth 1:10m Public Domain Vectors)',
  repository: 'The History Revision Hub Original IP',
  accession_id: 'aqa_germany_era_3_nazi_germany_war_1933_1945.svg',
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
    Kaiser: 'KY-zer',
    Reichstag: 'RYKH-stahg',
    Bundesrat: 'BOON-des-raht',
    Weltpolitik: 'VELT-pol-ih-teek',
    Dolchstoss: 'DOLKH-shtohss',
    Freikorps: 'FRY-kor',
    Rentenmark: 'REN-ten-mark',
    Bauhaus: 'BOW-howss',
    Mittelstand: 'MIT-tel-shtahnt',
    Gleichschaltung: 'GLYKH-shahl-toong',
    Führer: 'FYOO-rer',
    Autarky: 'AW-tar-kee',
    Kristallnacht: 'KRISS-tahl-nahkht',
    Einsatzgruppen: 'EYEN-zahts-groop-en',
    Volksempfänger: 'FOLKS-emp-feng-er',
    Gestapo: 'geh-STAH-poh',
  };
  return map[term] || term;
}

// 18 Multi-Perspective Key Individuals (>= 60% Democratic, Female, Working-Class, Jewish, Religious & Resistance Voices)
const KEY_INDIVIDUALS = [
  {
    id: 'aqa_germany_ki_wilhelm_ii',
    name: 'Kaiser Wilhelm II',
    role: 'German Emperor and King of Prussia (1888–1918)',
    lifespan: '1859–1941',
    entity_type: 'person',
    image: '/images/aqa_germany/ki_kaiser_wilhelm_ii.jpg',
    achievements: [
      'Dismissed Chancellor Bismarck in 1890 to pursue direct personal rule backed by the imperial constitution, conservative Bundesrat, and Prussian army officers.',
      'Championed Weltpolitik ("world policy") and backed five costly Navy Laws (1898–1912) to challenge Britain’s Royal Navy, leaving Germany isolated and five billion marks in debt by 1913.',
      'Forced to abdicate on 9 November 1918 after wartime defeat, the British naval blockade, and the Kiel Mutiny sparked revolution across Germany.',
    ],
    significance:
      'His impulsive character, militarism, and clash with the rising SPD exposed the deep tensions of Imperial Germany before war ended the monarchy.',
    exam_distinction:
      'Link Wilhelm II’s Navy Laws directly to both domestic tax deadlocks with the SPD and diplomatic encirclement by Britain, France, and Russia.',
  },
  {
    id: 'aqa_germany_ki_tirpitz',
    name: 'Grand Admiral Alfred von Tirpitz',
    role: 'State Secretary of the Imperial Naval Office (1897–1916)',
    lifespan: '1849–1930',
    entity_type: 'person',
    image: '/images/aqa_germany/ki_alfred_von_tirpitz.jpg',
    achievements: [
      'Guided five Navy Laws (1898–1912) through the Reichstag to expand Germany’s High Seas Fleet into Europe’s second-largest navy.',
      'Partnered with the million-member Navy League and Ruhr steelmakers like Krupp to build middle-class nationalist backing for warship spending.',
      'Triggered an expensive dreadnought arms race with Britain after 1906 that pushed London into the Triple Entente and drained imperial finances.',
    ],
    significance:
      'Architect of Wilhelm II’s naval ambition whose ships delighted nationalists yet burdened Germany with debt and British rivalry.',
    exam_distinction:
      'Connect Tirpitz’s five Navy Laws (1898–1912) to the 1913 budget crisis and the 1918 Kiel Mutiny when admirals ordered a suicidal final raid.',
  },
  {
    id: 'aqa_germany_ki_bebel',
    name: 'August Bebel',
    role: 'Co-Founder and Leader of the Social Democratic Party (SPD)',
    lifespan: '1840–1913',
    entity_type: 'person',
    image: '/images/aqa_germany/ki_august_bebel_spd.jpg',
    achievements: [
      'Former working-class woodturner who built the SPD alongside three million trade unionists into Europe’s largest socialist movement.',
      'Led the SPD to 110 Reichstag seats in the 1912 election—making socialists the largest single party in Imperial Germany.',
      'Opposed indirect food taxes funding warships and campaigned tirelessly for fair wages, shorter hours, and genuine parliamentary government.',
    ],
    significance:
      'Represented the growing democratic voice of millions of industrial German workers challenging the Kaiser’s personal rule.',
    exam_distinction:
      'Use Bebel and the 1912 SPD breakthrough to prove democratic pressures were already strong in Imperial Germany before 1914.',
  },
  {
    id: 'aqa_germany_ki_ebert',
    name: 'Friedrich Ebert',
    role: 'SPD Leader, First Chancellor & First President of the Weimar Republic (1919–1925)',
    lifespan: '1871–1925',
    entity_type: 'person',
    image: '/images/aqa_germany/ki_friedrich_ebert.jpg',
    achievements: [
      'Took office as interim Chancellor on 9 November 1918 to steer Germany away from civil war into a democratic constitutional republic.',
      'Struck the Ebert-Groener Pact with the army and promised workers an eight-hour day, overseeing the January 1919 elections and Weimar Constitution.',
      'Defended the young Republic through the Spartacist Uprising (1919), Kapp Putsch (1920), and 1923 Ruhr crisis before dying in office in 1925.',
    ],
    significance:
      'Anchored Weimar’s survival during its stormiest early years, though relying on Freikorps and Article 48 left lasting scars.',
    exam_distinction:
      'Weigh Ebert’s achievement in saving parliamentary democracy against the cost of keeping conservative Imperial officers and judges in place.',
  },
  {
    id: 'aqa_germany_ki_luxemburg',
    name: 'Rosa Luxemburg',
    role: 'Revolutionary Socialist Thinker & Co-Leader of the Spartacist League',
    lifespan: '1871–1919',
    entity_type: 'person',
    image: '/images/aqa_germany/ki_rosa_luxemburg.jpg',
    achievements: [
      'Polish-born Jewish socialist who opposed the First World War fiercely from inside Germany and spent much of the war in prison.',
      'Co-founded the German Communist Party (KPD) and joined Karl Liebknecht during the January 1919 Spartacist Uprising in Berlin.',
      'Arrested and brutally murdered without trial by right-wing Freikorps troops in January 1919, exposing bitter divisions on the German left.',
    ],
    significance:
      'Her murder deepened permanent hostility between the SPD and Communist KPD—a split that later blocked a united front against Hitler.',
    exam_distinction:
      'Link the 1919 Freikorps crushing of Luxemburg’s Spartacists directly to why the KPD refused to cooperate with the SPD in 1932.',
  },
  {
    id: 'aqa_germany_ki_juchacz',
    name: 'Marie Juchacz',
    role: 'SPD Deputy & First Woman to Address a German Parliament',
    lifespan: '1879–1956',
    entity_type: 'person',
    image: '/images/aqa_germany/ki_marie_juchacz.jpg',
    achievements: [
      'Former seamstress and factory worker elected among thirty-seven female deputies to the Weimar National Assembly in January 1919.',
      'Delivered the historic opening address "Gentlemen and Ladies!" on 19 February 1919 asserting women had earned equal citizenship through wartime labour.',
      'Founded the Workers’ Welfare organisation before being forced into exile when the Nazis banned the SPD in 1933.',
    ],
    significance:
      'Symbolised the genuine democratic breakthroughs of the 1919 Weimar Constitution in expanding women’s voting and civic rights.',
    exam_distinction:
      'Contrast Juchacz’s democratic leadership in 1919 with the Nazis’ post-1933 Kinder, Küche, Kirche push forcing women out of public life.',
  },
  {
    id: 'aqa_germany_ki_stresemann',
    name: 'Gustav Stresemann',
    role: 'Weimar Chancellor (1923) & Foreign Minister (1923–1929)',
    lifespan: '1878–1929',
    entity_type: 'person',
    image: '/images/aqa_germany/ki_gustav_stresemann.jpg',
    achievements: [
      'Ended 1923 hyperinflation by halting Ruhr passive resistance and launching the stable Rentenmark alongside Hjalmar Schacht.',
      'Negotiated the 1924 Dawes Plan US loans and 1929 Young Plan reparations cuts, restoring German industry past 1913 levels.',
      'Won the 1926 Nobel Peace Prize through the Locarno Pact (1925), League of Nations entry (1926), and Kellogg-Briand Pact (1928).',
    ],
    significance:
      'Greatest statesman of the Weimar Republic who warned privately in 1929 that recovery was "dancing on a volcano" of US credit.',
    exam_distinction:
      'Evaluate both Stresemann’s diplomatic/economic triumphs AND the sudden fragility revealed weeks after his October 1929 death.',
  },
  {
    id: 'aqa_germany_ki_dietrich',
    name: 'Marlene Dietrich',
    role: 'Weimar Film & Cabaret Icon Who Rejected Nazi Patronage',
    lifespan: '1901–1992',
    entity_type: 'person',
    image: '/images/aqa_germany/ki_marlene_dietrich.jpg',
    achievements: [
      'Rose to global stardom in Berlin’s vibrant Weimar cabaret and UFA cinema scene, embodying the bold urban "New Woman" of the 1920s.',
      'Point-blank refused lavish offers from Joseph Goebbels to return to Germany as the leading star of Nazi propaganda cinema.',
      'Became a US citizen in 1939 and spent the Second World War entertaining Allied troops and recording anti-Nazi German-language broadcasts.',
    ],
    significance:
      'Illustrates both the creative brilliance of Weimar Berlin culture and the cultural exodus caused by Nazi censorship after 1933.',
    exam_distinction:
      'Pair Dietrich’s fame and exile with Bauhaus closures and the 1933 book burnings to show how Nazi culture crushed Weimar modernism.',
  },
  {
    id: 'aqa_germany_ki_bruning',
    name: 'Heinrich Brüning',
    role: 'Centre Party Chancellor of Germany (March 1930–May 1932)',
    lifespan: '1885–1970',
    entity_type: 'person',
    image: '/images/aqa_germany/ki_heinrich_bruning.jpg',
    achievements: [
      'Appointed by Hindenburg after Müller’s Grand Coalition split in March 1930, governing without a working Reichstag majority.',
      'Terrified of repeating 1923 hyperinflation, raised taxes and slashed unemployment benefits, earning public hatred as the "Hunger Chancellor".',
      'Relied heavily on Article 48 presidential decrees and called the fateful September 1930 election that catapulted the Nazis to 107 seats.',
    ],
    significance:
      'His deflationary cuts deepened Depression misery while his use of Article 48 normalized bypassing parliament before Hitler took power.',
    exam_distinction:
      'Explain why Brüning’s fear of inflation prevented job creation and drove desperate voters toward Nazis and Communists.',
  },
  {
    id: 'aqa_germany_ki_hindenburg',
    name: 'Field Marshal Paul von Hindenburg',
    role: 'Wartime Commander & Second President of the Weimar Republic (1925–1934)',
    lifespan: '1847–1934',
    entity_type: 'person',
    image: '/images/aqa_germany/ki_paul_von_hindenburg.jpg',
    achievements: [
      'First World War commander who spread the 1919 Dolchstoss myth yet won the presidency in 1925 and defeated Hitler in April 1932.',
      'Issued sixty-six Article 48 decrees in 1932 and initially scorned Hitler before Papen’s backstairs intrigue persuaded him to appoint Hitler Chancellor on 30 January 1933.',
      'Signed the February 1933 Reichstag Fire Decree; his death on 2 August 1934 allowed Hitler to become supreme Führer.',
    ],
    significance:
      'Held the constitutional keys to Weimar’s survival yet fatally trusted conservative insiders who handed Germany to Hitler.',
    exam_distinction:
      'Trace Hindenburg across all three stages of Weimar’s fall: Article 48 reliance (1930–32), backstairs appointment (Jan 1933), and death (Aug 1934).',
  },
  {
    id: 'aqa_germany_ki_hitler',
    name: 'Adolf Hitler',
    role: 'Leader of the Nazi Party (NSDAP), Chancellor (1933) & Führer (1934–1945)',
    lifespan: '1889–1945',
    entity_type: 'person',
    image: '/images/aqa_germany/ki_adolf_hitler.jpg',
    achievements: [
      'Turned a tiny Munich fringe group into Germany’s largest party (230 seats in July 1932) after shifting from the failed 1923 Munich Putsch to legal elections.',
      'Exploited Papen’s backstairs intrigue (Jan 1933), the Reichstag Fire, Enabling Act, Gleichschaltung, and Night of the Long Knives to build absolute dictatorship by August 1934.',
      'Drove rearmament, ruthless police-state terror, the Second World War, and the genocidal Final Solution murdering six million European Jews before his suicide in May 1945.',
    ],
    significance:
      'Personal charisma, tactical opportunism, and fanatical racial ideology drove Germany from fragile democracy to totalitarian dictatorship and total ruin.',
    exam_distinction:
      'Always balance Hitler’s personal appeal and strategy against external enablers: the Great Depression, anti-Communism, and conservative elite intrigue.',
  },
  {
    id: 'aqa_germany_ki_goebbels',
    name: 'Joseph Goebbels',
    role: 'Reich Minister of Public Enlightenment and Propaganda (1933–1945)',
    lifespan: '1897–1945',
    entity_type: 'person',
    image: '/images/aqa_germany/ki_joseph_goebbels.jpg',
    achievements: [
      'Modernised Nazi electioneering in 1929–32 with tailored posters, loudspeakers, and the 1932 "Hitler Over Germany" aeroplane tour.',
      'Built total media censorship and consent after 1933 through cheap Volksempfänger radios, controlled press, Nuremberg rallies, cinema, and the 1936 Berlin Olympics.',
      'Orchestrated the November 1938 Kristallnacht pogrom and proclaimed "Total War" in February 1943 after the Stalingrad disaster.',
    ],
    significance:
      'Masterminded the "Hitler Myth" and media saturation that worked alongside SS terror to sustain the Nazi regime.',
    exam_distinction:
      'Evaluate how Goebbels blended subtle entertainment with censorship—and why propaganda eventually broke down under Allied bombing in 1943–45.',
  },
  {
    id: 'aqa_germany_ki_schacht',
    name: 'Dr Hjalmar Schacht',
    role: 'Reichsbank President & Nazi Minister of Economics (1934–1937)',
    lifespan: '1877–1970',
    entity_type: 'person',
    image: '/images/aqa_germany/ki_hjalmar_schacht.jpg',
    achievements: [
      'Helped Stresemann halt 1923 hyperinflation via the Rentenmark before lobbying Hindenburg to appoint Hitler Chancellor in late 1932.',
      'Directed the 1934 New Plan restricting foreign imports, striking bilateral trade deals, and using secret Mefo bills to fund public works and early rearmament.',
      'Resigned as Economics Minister in 1937 after warning Hitler that Göring’s reckless Four-Year Plan spending risked economic collapse.',
    ],
    significance:
      'Shows how respected conservative financial experts enabled early Nazi recovery before being sidelined once war preparations overrode caution.',
    exam_distinction:
      'Contrast Schacht’s balanced trade-focused New Plan (1934) against Göring’s war-first Four-Year Plan (1936).',
  },
  {
    id: 'aqa_germany_ki_niemoller',
    name: 'Pastor Martin Niemöller',
    role: 'Co-Founder of the Protestant Confessional Church & Camp Survivor',
    lifespan: '1892–1984',
    entity_type: 'person',
    image: '/images/aqa_germany/ki_martin_niemoller.jpg',
    achievements: [
      'First World War U-boat commander who initially backed nationalism before rejecting Nazi attempts to nazify Protestant Christianity.',
      'Co-founded the independent Confessional Church in 1934, rallying roughly 6,000 pastors against Reich Bishop Ludwig Müller’s Reich Church.',
      'Arrested in 1937 as Hitler’s personal prisoner and survived Sachsenhausen and Dachau until 1945, inspiring the famous poem "First they came...".',
    ],
    significance:
      'Embodies both the real courage of Christian resistance against state interference and the painful limits of early German silence over other victims.',
    exam_distinction:
      'Cite Niemöller’s Confessional Church to show why Nazi control of religion remained incomplete despite police-state arrests.',
  },
  {
    id: 'aqa_germany_ki_klemperer',
    name: 'Professor Victor Klemperer',
    role: 'Jewish-German Literature Scholar & Secret Wartime Diarist in Dresden',
    lifespan: '1881–1960',
    entity_type: 'person',
    image: '/images/aqa_germany/ki_victor_klemperer.jpg',
    achievements: [
      'Decorated First World War veteran stripped of his Dresden university professorship, driving licence, books, and citizenship under Nazi anti-Jewish laws.',
      'Kept meticulous secret diaries from 1933 to 1945 documenting everyday antisemitism, the yellow star, Nazi propaganda language, and rare flashes of human kindness.',
      'Survived deportation thanks to his non-Jewish wife Eva and escaping amidst the February 1945 Allied bombing of Dresden.',
    ],
    significance:
      'His diaries provide historians with the richest eyewitness record of how escalating Nazi persecution gradually strangled Jewish life inside Germany.',
    exam_distinction:
      'Use Klemperer’s testimony to ground abstract laws (1933 bans, Nuremberg Laws, 1941 Yellow Star) in human lived experience.',
  },
  {
    id: 'aqa_germany_ki_sophie_scholl',
    name: 'Sophie Scholl (with Hans Scholl)',
    role: 'Munich University Student & Core Leader of the White Rose Group',
    lifespan: '1921–22 February 1943',
    entity_type: 'person',
    image: '/images/aqa_germany/ki_sophie_scholl.jpg',
    achievements: [
      'Former enthusiastic BDM girl whose conscience awakened as Nazi terror, war, and reports of Eastern Front massacres shattered her trust in the regime.',
      'Joined brother Hans and fellow Munich students in 1942–43 to print and distribute six fearless White Rose leaflets denouncing the murder of Jews and calling for passive resistance.',
      'Caught scattering leaflets at Munich University in February 1943, defied Judge Roland Freisler calmly in court, and went to the guillotine aged twenty-one.',
    ],
    significance:
      'Proved that even youth raised inside Nazi schools and youth leagues could reject indoctrination and stand up for human conscience.',
    exam_distinction:
      'Contrast Sophie Scholl’s journey from BDM member to White Rose martyr to evaluate both the reach AND limits of Nazi youth policy.',
  },
  {
    id: 'aqa_germany_ki_bonhoeffer',
    name: 'Dietrich Bonhoeffer',
    role: 'Lutheran Theologian, Confessional Church Teacher & Anti-Nazi Conspirator',
    lifespan: '1906–9 April 1945',
    entity_type: 'person',
    image: '/images/aqa_germany/ki_dietrich_bonhoeffer.jpg',
    achievements: [
      'Condemned Nazi antisemitism publicly as early as April 1933 and ran an underground seminary for Confessional Church pastors.',
      'Moved beyond church protest into active political resistance, helping smuggle Jewish refugees to Switzerland and serving as a double agent inside military intelligence.',
      'Arrested by the Gestapo in 1943 and executed at Flossenbürg concentration camp in April 1945 on Hitler’s personal orders.',
    ],
    significance:
      'Demonstrated rare moral clarity by uniting Christian faith with active political conspiracy to stop Nazi atrocities.',
    exam_distinction:
      'Contrast Bonhoeffer’s active political and rescue work with more cautious church leaders who protested only church interference.',
  },
  {
    id: 'aqa_germany_ki_stauffenberg',
    name: 'Colonel Claus von Stauffenberg',
    role: 'Wehrmacht Staff Officer & Chief Assassin in the July Bomb Plot (1944)',
    lifespan: '1907–20 July 1944',
    entity_type: 'person',
    image: '/images/aqa_germany/ki_claus_von_stauffenberg.jpg',
    achievements: [
      'Severely wounded aristocrat and staff officer horrified by SS mass shootings on the Eastern Front and Germany’s catastrophic war leadership.',
      'Personally armed and placed a briefcase bomb under Hitler’s briefing table at the Wolf’s Lair on 20 July 1944 to trigger Operation Valkyrie.',
      'Shot by firing squad in Berlin hours after the oak table leg shielded Hitler from death, followed by nearly 5,000 Gestapo executions.',
    ],
    significance:
      'Led the sole internal German plot with the military access capable of physically removing Hitler and ending the war.',
    exam_distinction:
      'Explain both why military resistance came closest to success AND why the 1934 Army Oath and bad luck prevented it toppling Hitler.',
  },
];

function buildExamPracticeBlock(l, idx) {
  const ktNum = l.ktNum;
  const lessonInKt = (idx % 4) + 1;
  const pageVerso = 4 + (lessonInKt - 1) * 2;
  const pageRecto = pageVerso + 1;
  const questions = [];
  const ep = l.exam_practice;

  // Interpretation lessons (Even lessons: L2, L4, L6, L8, L10, L12) carry Q1 + Q2 + Q3 + Q4 + Q6
  const interpsArr = ep.interpretations
    ? [
        {
          id: `aqa_germany_l${idx + 1}_interp_a`,
          label: 'Interpretation A',
          author: ep.interpretations.interp_a.author,
          provenance: ep.interpretations.interp_a.provenance,
          text: ep.interpretations.interp_a.text,
        },
        {
          id: `aqa_germany_l${idx + 1}_interp_b`,
          label: 'Interpretation B',
          author: ep.interpretations.interp_b.author,
          provenance: ep.interpretations.interp_b.provenance,
          text: ep.interpretations.interp_b.text,
        },
      ]
    : [];

  if (ep.q1) {
    questions.push({
      id: `aqa_germany_l${idx + 1}_q1`,
      tariff: '4 marks',
      type: 'aqa_interp_diff_4',
      marks: 4,
      spag_marks: 0,
      paperCode: 'AQA Paper 1A (8145/1A/B)',
      inWorkbook: true,
      workbook_badge: `In Printed Workbook • Page ${pageRecto} (Part ${ktNum})`,
      question: `Q1. ${ep.q1.question}`,
      interpretations: interpsArr,
      prompt: 'Compare strictly WHAT Interpretations A and B say (content only — zero provenance here). Back each contrast with brief quotes.',
      examiner_tip: 'AQA Paper 1A Q1 (4m) rewards content comparison only! Save author, date, and purpose strictly for Q2.',
      model: ep.q1.tier_l4,
      scaffolding: {
        acronym: 'Content Contrast Only • 2 Contrasting Views + Brief Quotes • 5 mins',
        button_label: 'Starters & Connectives',
        sentence_starters: [
          'Interpretation A argues that... shown by the phrase "..."',
          'By contrast, Interpretation B differs sharply by claiming that...',
        ],
        connectives_label: 'Contrast Connectives',
        connectives_bank: ['By contrast', 'Whereas', 'On the other hand', 'Directly contradicting this'],
        vocab_bank: l.vocab.map((v) => v.term),
      },
      model_tiers: {
        tier_1m: {
          title: '1–2/4 Simple Difference',
          score: '2 / 4 Marks',
          level: 'Level 1 (Simple Content Identification)',
          text: `<p>${ep.q1.tier_l1}</p>`,
          verdict: 'Level 1 (2/4) — Spots basic disagreement, needing direct short quotes and developed contrast.',
        },
        tier_3m: {
          title: '3/4 Developed Contrast',
          score: '3 / 4 Marks',
          level: 'Level 2 (Developed Content Comparison)',
          text: `<p>${ep.q1.tier_l2}</p>`,
          verdict: 'Level 2 (3/4) — Clear contrast supported by details from both A and B.',
        },
        tier_4m: {
          title: '4/4 Grade 9 Exam ★',
          score: '4 / 4 Marks',
          level: 'Level 2 Top (AQA 4/4 Benchmark)',
          badge: 'Printed Workbook WAGOLL',
          text: ep.q1.tier_l4,
          verdict: 'Level 2 Top (4/4) — Sharp, sustained content comparison using precise brief quotations with zero wasted provenance.',
        },
      },
    });
  }

  if (ep.q2) {
    questions.push({
      id: `aqa_germany_l${idx + 1}_q2`,
      tariff: '4 marks',
      type: 'aqa_interp_why_4',
      marks: 4,
      spag_marks: 0,
      paperCode: 'AQA Paper 1A (8145/1A/B)',
      inWorkbook: true,
      workbook_badge: `In Printed Workbook • Page ${pageRecto} (Part ${ktNum})`,
      question: `Q2. ${ep.q2.question}`,
      interpretations: interpsArr,
      prompt: 'Compare provenance (author, date, status, purpose, audience) of BOTH Interpretations A and B and explain how this shaped their views.',
      examiner_tip: 'AQA Paper 1A Q2 (4m) is 100% about provenance! Explain WHY each author’s background, time, or motive led to their viewpoint.',
      model: ep.q2.tier_l4,
      scaffolding: {
        acronym: 'Provenance Only • Author, Date, Purpose & Audience (Both A & B) • 5 mins',
        button_label: 'Starters & Connectives',
        sentence_starters: [
          'The author of Interpretation A held this view because they were writing in... with the purpose of...',
          'By contrast, the author of Interpretation B reached a different view because...',
        ],
        connectives_label: 'Provenance Phrases',
        connectives_bank: ['Writing as', 'With the benefit of hindsight', 'Their clear motive was', 'Conversely'],
        vocab_bank: l.vocab.map((v) => v.term),
      },
      model_tiers: {
        tier_1m: {
          title: '1–2/4 Simple Provenance',
          score: '2 / 4 Marks',
          level: 'Level 1 (Basic Provenance Observation)',
          text: `<p>${ep.q2.tier_l1}</p>`,
          verdict: 'Level 1 (2/4) — Identifies who the authors were, needing explicit explanation of how motives/context shaped their claims.',
        },
        tier_3m: {
          title: '3/4 Explained Provenance',
          score: '3 / 4 Marks',
          level: 'Level 2 (Developed Provenance Comparison)',
          text: `<p>${ep.q2.tier_l2}</p>`,
          verdict: 'Level 2 (3/4) — Links both authors’ roles and dates clearly to their differing arguments.',
        },
        tier_4m: {
          title: '4/4 Grade 9 Exam ★',
          score: '4 / 4 Marks',
          level: 'Level 2 Top (AQA 4/4 Benchmark)',
          badge: 'Printed Workbook WAGOLL',
          text: ep.q2.tier_l4,
          verdict: 'Level 2 Top (4/4) — Explicitly links author, time, audience, and purpose of BOTH A and B to their contrasting interpretations.',
        },
      },
    });
  }

  if (ep.q3) {
    questions.push({
      id: `aqa_germany_l${idx + 1}_q3`,
      tariff: '8 marks',
      type: 'aqa_interp_convincing_8',
      marks: 8,
      spag_marks: 0,
      paperCode: 'AQA Paper 1A (8145/1A/B)',
      inWorkbook: true,
      workbook_badge: `In Printed Workbook • Page ${pageRecto} (Part ${ktNum})`,
      question: `Q3. ${ep.q3.question}`,
      interpretations: interpsArr,
      prompt: 'Test claims in BOTH Interpretation A and Interpretation B against precise own historical knowledge (what fits vs exaggerates/omits), then deliver a clear final verdict.',
      examiner_tip: 'AQA Paper 1A Q3 (8m) tests contextual knowledge—NOT provenance! Judge how accurate and complete BOTH A and B are, then choose which is more convincing.',
      model: ep.q3.tier_l4,
      scaffolding: {
        acronym: 'Test A vs Knowledge → Test B vs Knowledge → Clear Verdict • 10 mins',
        button_label: 'Evaluative Starters',
        sentence_starters: [
          'Interpretation A is convincing to some extent because from my own knowledge...',
          'However, Interpretation A is less convincing where it omits or exaggerates...',
          'Overall, Interpretation B is more convincing because contextual evidence proves...',
        ],
        connectives_label: 'Judgement Connectives',
        connectives_bank: ['Tested against contextual knowledge', 'However', 'More convincingly', 'Overall'],
        vocab_bank: l.vocab.map((v) => v.term),
      },
      model_tiers: {
        tier_2m: {
          title: '2/8 Simple Assertion',
          score: '2 / 8 Marks',
          level: 'Level 1 (Basic Agreement)',
          text: `<p>${ep.q3.tier_l1}</p>`,
          verdict: 'Level 1 (2/8) — Picks a side with general knowledge, needing detailed factual testing of BOTH interpretations.',
        },
        tier_5m: {
          title: '5/8 Developed Knowledge Test',
          score: '5 / 8 Marks',
          level: 'Level 3 (Developed Evaluation)',
          text: `<p>${ep.q3.tier_l2}</p>`,
          verdict: 'Level 3 (5/8) — Tests both interpretations accurately with specific dates/facts.',
        },
        tier_8m: {
          title: '8/8 Grade 9 Exam ★',
          score: '8 / 8 Marks',
          level: 'Level 4 Top (Sustained Contextual Judgement)',
          badge: 'Printed Workbook WAGOLL',
          text: ep.q3.tier_l4,
          verdict: 'Level 4 (8/8) — Evaluates strengths and limits of BOTH A and B using precision knowledge and delivers a decisive substantiated verdict.',
        },
      },
    });
  }

  if (ep.q4) {
    questions.push({
      id: `aqa_germany_l${idx + 1}_q4`,
      tariff: '4 marks',
      type: 'aqa_describe_4',
      marks: 4,
      spag_marks: 0,
      paperCode: 'AQA Paper 1A (8145/1A/B)',
      inWorkbook: true,
      workbook_badge: `In Printed Workbook • Page ${pageRecto} (Part ${ktNum})`,
      question: `Q4. ${ep.q4.question}`,
      prompt: 'Write two separate, crisp points (2 × 2 marks): identify a clear problem/feature/change [1m] and back it with specific historical facts, names, or dates [1m].',
      examiner_tip: 'AQA Paper 1A Q4 (4m) takes only 5 minutes! Two focused 2-sentence paragraphs with crisp factual detail score 4/4.',
      model: `<p><strong>Point 1:</strong> ${ep.q4.feature1_model}</p><p><strong>Point 2:</strong> ${ep.q4.feature2_model}</p>`,
      scaffolding: {
        acronym: '2 × (Clear Point + Specific Historical Fact/Date) • 5 mins',
        button_label: 'Starters & Connectives',
        sentence_starters: [
          'First, one key feature/problem was... Specifically, ...',
          'Second, another important feature/problem was... For example, ...',
        ],
        connectives_label: 'Precision Phrases',
        connectives_bank: ['Specifically', 'For example', 'In particular', 'Consequently'],
        vocab_bank: l.vocab.map((v) => v.term),
      },
      model_tiers: {
        tier_2m: {
          title: '2/4 Basic Identification',
          score: '2 / 4 Marks',
          level: 'Level 1 (Simple Points Only)',
          text: `<p>${ep.q4.feature1_model.split('.')[0]}.</p>`,
          verdict: 'Level 1 (2/4) — Identifies basic points without sufficient specific factual development.',
        },
        tier_3m: {
          title: '3/4 One Developed + One Basic',
          score: '3 / 4 Marks',
          level: 'Level 2 (Partial Development)',
          text: `<p>${ep.q4.feature1_model}</p><p>${ep.q4.feature2_model.split('.')[0]}.</p>`,
          verdict: 'Level 2 (3/4) — Strong first point with facts; second point needs specific historical detail.',
        },
        tier_4m: {
          title: '4/4 Grade 9 Exam ★',
          score: '4 / 4 Marks',
          level: 'Level 2 Top (AQA 4/4 Benchmark)',
          badge: 'Printed Workbook WAGOLL',
          text: `<p><strong>Point 1:</strong> ${ep.q4.feature1_model}</p><p><strong>Point 2:</strong> ${ep.q4.feature2_model}</p>`,
          verdict: 'Level 2 Top (4/4) — Two distinct, factually precise historical points cleanly developed.',
        },
      },
    });
  }

  if (ep.q5) {
    questions.push({
      id: `aqa_germany_l${idx + 1}_q5`,
      tariff: '8 marks',
      type: 'aqa_in_what_ways_8',
      marks: 8,
      spag_marks: 0,
      paperCode: 'AQA Paper 1A (8145/1A/B)',
      inWorkbook: true,
      workbook_badge: `In Printed Workbook • Page ${pageRecto} (Part ${ktNum})`,
      question: `Q5. ${ep.q5.question}`,
      prompt: 'Explain two or more developed impacts across different social groups or changing time periods using precise factual evidence.',
      examiner_tip: 'AQA Paper 1A Q5 (8m) rewards showing COMPLEXITY: explain how different social groups (e.g. workers vs middle class) or different phases (early vs late) experienced contrasting impacts.',
      model: ep.q5.tier_l4,
      scaffolding: {
        acronym: '2–3 Developed Paragraphs • Compare Groups / Change Over Time • 10 mins',
        button_label: 'Analytical Starters',
        sentence_starters: [
          'One major way in which lives were affected was...',
          'However, a contrasting impact fell on... / Later in the period, this shifted when...',
        ],
        connectives_label: 'Impact Connectives',
        connectives_bank: ['Consequently', 'By contrast', 'As the crisis deepened', 'Simultaneously'],
        vocab_bank: l.vocab.map((v) => v.term),
      },
      model_tiers: {
        tier_2m: {
          title: '2/8 Simple Description',
          score: '2 / 8 Marks',
          level: 'Level 1 (Basic Statements)',
          text: `<p>${ep.q5.tier_l1}</p>`,
          verdict: 'Level 1 (2/8) — Simple general points needing specific dates, figures, and explanation of impact.',
        },
        tier_5m: {
          title: '5/8 Developed Explanation',
          score: '5 / 8 Marks',
          level: 'Level 3 (Developed Analysis)',
          text: `<p>${ep.q5.tier_l2}</p>`,
          verdict: 'Level 3 (5/8) — Clear factual impacts across more than one aspect.',
        },
        tier_8m: {
          title: '8/8 Grade 9 Exam ★',
          score: '8 / 8 Marks',
          level: 'Level 4 Top (Complex Impact Across Groups & Time)',
          badge: 'Printed Workbook WAGOLL',
          text: ep.q5.tier_l4,
          verdict: 'Level 4 (8/8) — Complex, nuanced analysis comparing contrasting social groups and evolving phases with crisp evidence.',
        },
      },
    });
  }

  if (ep.q6) {
    questions.push({
      id: `aqa_germany_l${idx + 1}_q6`,
      tariff: '12 marks',
      type: 'aqa_two_bullets_12',
      marks: 12,
      spag_marks: 0,
      paperCode: 'AQA Paper 1A (8145/1A/B)',
      inWorkbook: true,
      workbook_badge: `In Printed Workbook • Page ${pageRecto} (Part ${ktNum})`,
      question: `Q6. ${ep.q6.question}`,
      stimulus: ep.q6.bullets,
      bullet_points: ep.q6.bullets,
      prompt: 'Analyse Bullet 1 in depth → Analyse Bullet 2 in depth → Explain how the two factors interacted → Reach a decisive, sustained judgement on which was MORE important (0 SPaG marks on Paper 1A).',
      examiner_tip: 'Unlike Edexcel 12m, AQA Paper 1A Q6 (12m) requires you to stick strictly to the TWO printed bullets—do NOT waste time adding a 3rd bullet! Score Level 4 (10–12) by linking both bullets and making a sharp judgement.',
      model: ep.q6.tier_l4,
      scaffolding: {
        acronym: 'Bullet 1 Deep Dive → Bullet 2 Deep Dive → Causal Link + Verdict • 15 mins',
        button_label: 'Evaluative Starters',
        sentence_starters: [
          'The first factor played a vital role because...',
          'However, the second factor was also critical because...',
          'Overall, while both factors interacted closely, X was the more important reason because...',
        ],
        connectives_label: 'Judgement Connectives',
        connectives_bank: ['More fundamentally', 'Without this catalyst', 'Directly linking both factors', 'Overall'],
        vocab_bank: l.vocab.map((v) => v.term),
      },
      model_tiers: {
        tier_3m: {
          title: '3/12 Simple Description',
          score: '3 / 12 Marks',
          level: 'Level 1 (Basic Statements)',
          text: `<p>${ep.q6.tier_l1}</p>`,
          verdict: 'Level 1 (3/12) — Simple assertions on each bullet, needing precise evidence and causal comparison.',
        },
        tier_6m: {
          title: '6/12 Developed Explanation',
          score: '6 / 12 Marks',
          level: 'Level 2–3 (Explaining Both Bullets)',
          text: `<p>${ep.q6.tier_l2}</p>`,
          verdict: 'Level 2–3 (6/12) — Solid factual knowledge on both bullets, needing explicit causal links and a decisive comparative verdict.',
        },
        tier_12m: {
          title: '12/12 Grade 9 Exam ★',
          score: '12 / 12 Marks',
          level: 'Level 4 Top (Complex Links & Sustained Verdict)',
          badge: 'Printed Workbook WAGOLL',
          text: ep.q6.tier_l4,
          verdict: 'Level 4 (12/12) — Deep factual analysis of both bullets, explicit explanation of how one enabled the other, and a decisive comparative judgement.',
        },
      },
    });
  }

  return {
    type: ep.interpretations ? 'aqa_interp_and_extended' : 'aqa_knowledge_and_extended',
    title: `AQA GCSE (9–1) Paper 1 Sec A (8145/1A/B) Exam Practice (${l.prefix} • Printed Part ${ktNum} Booklet pp. ${pageVerso}–${pageRecto})`,
    tariff: ep.interpretations
      ? 'Q1–Q3 Interpretations (4m + 4m + 8m) + Q4 (4m) + Q6 Two-Bullet Essay (12m)'
      : 'Q4 Describe Two (4m) + Q5 In What Ways (8m) + Q6 Two-Bullet Essay (12m)',
    interpretations: interpsArr,
    questions,
  };
}

function buildLessonObject(rawLesson, idx) {
  const ktNames = {
    1: 'Part 1 (KT1): Germany and the Growth of Democracy, 1890–1929',
    2: 'Part 2 (KT2): Germany and the Depression, 1929–1934',
    3: 'Part 3 (KT3): The Experiences of Germans under the Nazis, 1933–1945',
  };

  const narrative_blocks = [];
  const workbook_stages = [];
  const spine_stages = [];
  const vss_cards = [];

  rawLesson.stages.forEach((st, sIdx) => {
    const textHtml = st.paragraphs.map((p) => `<p class="prose-p">${p}</p>`).join('');
    const pHash = computeProseHash(textHtml);

    const blk = {
      stage: st.stage,
      act: st.stage,
      type: 'narrative',
      title: st.title,
      theme_heading: st.title,
      act_title: `Stage ${st.stage}: ${st.title} — ${st.question}`,
      paragraphs: st.paragraphs,
      text: textHtml,
      content: textHtml,
      level_4: st.level_4,
      isReversed: sIdx % 2 === 1,
    };
    if (st.image) {
      blk.image = st.image;
      blk.image_alt = st.image_alt;
      blk.caption = st.caption;
    }
    if (st.concept_widget) {
      blk.concept_widget = st.concept_widget;
    }
    narrative_blocks.push(blk);

    workbook_stages.push({
      stage: st.stage,
      step: st.stage,
      date: st.date,
      para_ref: `[${st.stage}.1–${st.stage}.2]`,
      title: st.title,
      heading: st.title,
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

    vss_cards.push({
      badge: `Stage ${st.stage}`,
      heading: st.title.length > 35 ? st.title.slice(0, 34).trim() : st.title,
      date: st.date,
      img: st.image || st.vss_img || rawLesson.banner_image,
      mode: 'contain',
      stat: st.vss_stat,
      html: st.vss_html,
      spoken: `${st.title}. ${stripHtmlForHash(st.vss_html)}`,
      question: st.question,
    });
  });

  const lastSt = rawLesson.stages[4];
  const takeawayPlain = `Across ${rawLesson.datesBadge}, ${stripHtmlForHash(lastSt.level_4)}`;
  vss_cards.push({
    badge: 'Stage 6',
    heading: `${rawLesson.prefix} Exam Link`,
    date: `AQA 8145/1A/B • ${rawLesson.prefix}`,
    img: rawLesson.banner_image,
    mode: 'contain',
    isOutcome: true,
    stat: rawLesson.exam_practice.interpretations
      ? 'AQA 1A • Q1–Q3 Interps + Q4 (4m) + Q6 (12m)'
      : 'AQA 1A • Q4 (4m) + Q5 (8m) + Q6 (12m)',
    html: `For AQA Paper 1 Sec A, connect <strong>${rawLesson.stages[0].title}</strong> through to <strong>${lastSt.title}</strong> with precise dates and causal links.`,
    spoken: `Exam Link for ${rawLesson.prefix}. Connect ${rawLesson.stages[0].title} through to ${lastSt.title} with precise dates and causal links.`,
  });

  const sources = rawLesson.sources.map((s) => {
    const srcObj = {
      id: `aqa_germany_l${idx + 1}_source_${s.letter.toLowerCase()}`,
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
    id: `aqa_germany_l${idx + 1}_v${vIdx + 1}`,
    term: v.term,
    definition: v.definition,
    syllables: v.term,
    phonetic: phoneticize(v.term),
    pronunciation: phoneticize(v.term),
    tier: '3',
  }));

  const quiz = rawLesson.quiz.map((q, qIdx) => ({
    id: `aqa_germany_l${idx + 1}_q${qIdx + 1}`,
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
    curriculum_link: `${rawLesson.specification_anchor} (AQA Paper 1 Sec A 8145/1A/B: Q1–Q3 Interpretations 4m+4m+8m, Q4 Describe 4m, Q5 In What Ways 8m, Q6 Two Bullets 12m; 0 SPaG).`,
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
            activity: 'Complete the 5-item spaced-retrieval Do Now on mini-whiteboards with immediate cold-call verification.',
            instruction: 'Complete the 5-item spaced-retrieval Do Now on mini-whiteboards with immediate cold-call verification.',
          },
          {
            phase: 'Phase 2: Teacher Exposition & Visual Dual-Coding (15 mins)',
            time: '15m',
            label: 'Exposition',
            activity: `Unpack ${rawLesson.prefix} context using the 6-card Visual Story Sheet, d3-geo Era Atlas, and interactive Concept Widget Stepper.`,
            instruction: `Unpack ${rawLesson.prefix} context using the 6-card Visual Story Sheet, d3-geo Era Atlas, and interactive Concept Widget Stepper.`,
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
            activity: 'Interrogate Sources A–C in pairs and run the targeted Class Discussion check before previewing Lesson 2.',
            instruction: 'Interrogate Sources A–C in pairs and run the targeted Class Discussion check before previewing Lesson 2.',
          },
        ],
      },
      lesson_2: {
        title: `Lesson 2: ${rawLesson.stages[3].title}, ${rawLesson.stages[4].title} & AQA 1A Exam Writing (Stages 4–5) (50 mins)`,
        focus: `${rawLesson.stages[3].title}, ${rawLesson.stages[4].title} & AQA Paper 1 Sec A Exam Practice`,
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
            phase: 'Phase 3: AQA Paper 1 Sec A (8145/1A/B) Exam Practice (20 mins)',
            time: '20m',
            label: 'Exam Writing',
            activity: 'Complete the AQA Paper 1A Q4/Q1–Q3 drill and plan/write the Q5 (8m) or Q6 Two-Bullet Essay (12m) on Workbook Recto.',
            instruction: 'Complete the AQA Paper 1A Q4/Q1–Q3 drill and plan/write the Q5 (8m) or Q6 Two-Bullet Essay (12m) on Workbook Recto.',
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
        misconception: `Confusing AQA Paper 1A Q1 (content difference only) with Q2 (provenance only) or adding a third bullet on Q6 (12m).`,
        correction: `Remind pupils: Q1 = what A & B say; Q2 = author/date/purpose; Q3 = test both against own knowledge; Q6 = stick strictly to BOTH printed bullets and link them.`,
      },
      {
        misconception: `Forgetting AQA Germany spans 1890–1945 (including Kaiser Wilhelm II before 1914 and Second World War impacts 1939–45).`,
        correction: `Anchor students strictly across ${rawLesson.datesBadge} using the 5-Stage Chronological Spine and d3-geo Era Atlas.`,
      },
    ],
    send_adaptation:
      'Project the 6-card Visual Story Sheet alongside the Single-Card Concept Widget Stepper. Have learners complete the Workbook Verso 5-Stage Spine using Classroom Spotlight cues before extended writing.',
    stretch_challenge: `Evaluate the interplay of economic pressures, political choices, and ideology in: ${rawLesson.enquiry}`,
    source_context: sourceContextMap,
  };

  const canonicalLessonId = `lesson_${idx + 1}`;
  return {
    id: canonicalLessonId,
    slug: `aqa_germany_${canonicalLessonId}`,
    alias_ids: [`aqa_germany_${canonicalLessonId}`, rawLesson.id],
    unitId: 'aqa_germany',
    key_topic: ktNames[rawLesson.ktNum],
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
      derived_from_prev: idx > 0,
      items: rawLesson.do_now.map((d, dIdx) => ({
        id: `aqa_germany_l${idx + 1}_dn${dIdx + 1}`,
        ...d,
      })),
    },
    quiz,
    exam_practice: buildExamPracticeBlock(rawLesson, idx),
    teacher_notes,
    visual_story_sheet: {
      id: `aqa_germany_vss_${rawLesson.num}`,
      unitId: 'aqa_germany',
      lessonNum: idx + 1,
      lessonCode: rawLesson.prefix,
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
      htmlUrl: `/units/aqa_germany/visual_sheets/lesson_${rawLesson.num}_visual_story.html`,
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
    '/images/aqa_germany/unit_cover_germany_democracy_dictatorship.jpg',
    'November 1918 Pro-Republican Crowds on Unter den Linden, Berlin',
  );
  [
    '/images/aqa_germany/atlas/aqa_germany_era_1_imperial_weimar_1890_1929.svg',
    '/images/aqa_germany/atlas/aqa_germany_era_2_depression_dictatorship_1929_1934.svg',
    '/images/aqa_germany/atlas/aqa_germany_era_3_nazi_germany_war_1933_1945.svg',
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
          date: '1890–1945 Primary Historical Extract',
          creator: s.provenance,
          repository: 'Published Historical Record / Critical Quotation (CDPA s.30(1ZA) / Public Domain)',
          accession_id: s.id,
          rights_status: 'Public Domain Official Speech / Law or Short Educational Critical Quotation (CDPA 1988 s.30(1ZA) — Commercial Use Permitted)',
          commercial_use_permitted: true,
          source_url: 'https://www.bundesarchiv.de/',
          asset_path: null,
        });
      }
    });
  });

  return {
    unit_id: 'aqa_germany',
    unit_title: 'Germany, 1890–1945: Democracy and dictatorship (AQA 8145/1A/B)',
    key_stage: 'GCSE (Key Stage 4)',
    exam_board: 'AQA GCSE (9–1) History Paper 1 Section A Option AB (8145/1A/B)',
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
    id: 'aqa_germany',
    title: 'Germany, 1890–1945: Democracy and Dictatorship',
    subtitle: 'AQA GCSE (9–1) Paper 1 Section A • Period Study Option AB (8145/1A/B)',
    enquiry: 'How and why did Germany move from Kaiser Wilhelm II’s empire to Weimar democracy, Nazi dictatorship, and total war between 1890 and 1945?',
    enquiry_question: 'How and why did Germany move from Kaiser Wilhelm II’s empire to Weimar democracy, Nazi dictatorship, and total war between 1890 and 1945?',
    period: '1890–1945',
    edition: '2026 Gold Standard Edition',
    category: 'GCSE History • AQA Paper 1 Section A Period Study',
    keyStage: 'KS4',
    key_stage: 'GCSE',
    yearGroup: 'Years 10–11',
    year_group: 'Years 10–11',
    exam_board: 'AQA GCSE (9–1) History (8145/1A/B)',
    specification_file: 'aqa_8145_germany.json',
    non_endorsement_notice:
      'AQA is a registered trademark of AQA Education. Independent commercial educational resource authored by The History Revision Hub — not endorsed by AQA.',
    desc: 'From Kaiser Wilhelm II’s Navy Laws, the 1918 Kiel Mutiny, Weimar’s Constitution, Hyperinflation, and Stresemann’s recovery to the Great Depression, Backstairs Intrigue, Nazi dictatorship, wartime Total War, the Final Solution, and German resistance.',
    icon: 'fa-landmark',
    color: '#991b1b',
    bg: 'linear-gradient(135deg, #1e293b 0%, #7f1d1d 55%, #b45309 100%)',
    cover_image: '/images/aqa_germany/unit_cover_germany_democracy_dictatorship.jpg',
    cover_caption:
      'Pro-republican crowds gathering along Unter den Linden in Berlin in November 1918 during Germany’s dramatic shift from monarchy to democracy (Public Domain).',
    homepage_background: '/images/aqa_germany/unit_cover_germany_democracy_dictatorship.jpg',
    thematic_strands: [
      { id: 'imperial_weimar', label: 'Imperial Rule & Weimar Democracy (1890–1929)', color: '#0284c7' },
      { id: 'depression_rise', label: 'Great Depression & Rise of Dictatorship (1929–1934)', color: '#b45309' },
      { id: 'economy_war', label: 'Nazi Economy, Society & Total War (1933–1945)', color: '#059669' },
      { id: 'terror_resistance', label: 'Persecution, Police State & Resistance (1933–1945)', color: '#b91c1c' },
    ],
    lesson_reflection: {
      prompt: 'Across 1890 to 1945, what proved the decisive turning point in Germany’s shift from monarchy and fragile democracy into totalitarian dictatorship?',
      criteria: ['Economic Crises (1918, 1923, 1929)', 'Political Elites & Constitutions', 'Terror, Propaganda & War'],
    },
    groupings: [
      {
        id: 'kt1',
        title: 'Part 1 (KT1): Germany and the Growth of Democracy, 1890–1929',
        subtitle: 'Kaiser Wilhelm II, WWI, Weimar Constitution, Versailles, Crises & Stresemann Recovery',
        lesson_ids: ['lesson_1', 'lesson_2', 'lesson_3', 'lesson_4'],
      },
      {
        id: 'kt2',
        title: 'Part 2 (KT2): Germany and the Depression, 1929–1934',
        subtitle: 'Wall Street Crash, 6 Million Jobless, Nazi & KPD Rise, Backstairs Intrigue & Dictatorship',
        lesson_ids: ['lesson_5', 'lesson_6', 'lesson_7', 'lesson_8'],
      },
      {
        id: 'kt3',
        title: 'Part 3 (KT3): The Experiences of Germans under the Nazis, 1933–1945',
        subtitle: 'Economy & WWII, Women, Youth & Churches, Racial Persecution, Police State & Resistance',
        lesson_ids: ['lesson_9', 'lesson_10', 'lesson_11', 'lesson_12'],
      },
    ],
    workbooks: [
      {
        id: 'aqa_germany_wb_master',
        title: 'Complete Course Pupil Workbook (Parts 1–3 • 32 Pages)',
        url: '/pdfs/aqa_germany_pupil_workbook.pdf',
        markscheme_url: '/pdfs/aqa_germany_pupil_workbook_markscheme.pdf',
      },
    ],
    mock_exams: [
      {
        id: 'aqa_germany_mastery_full',
        title: 'Mastery Exam Pack (3 × Full 40-Mark AQA 8145/1A/B Mocks + Mark Schemes & Level 4 WAGOLLs)',
        url: '/pdfs/aqa_germany_mastery_pack_FULL.pdf',
      },
      {
        id: 'aqa_germany_mock_1',
        title: 'AQA Paper 1 Sec A (8145/1A/B) Summative Mock Paper 1 (40 Marks)',
        url: '/pdfs/mocks/aqa_germany/aqa_germany_mock_1_paper.pdf',
        markscheme_url: '/pdfs/mocks/aqa_germany/aqa_germany_mock_1_markscheme.pdf',
      },
      {
        id: 'aqa_germany_mock_2',
        title: 'AQA Paper 1 Sec A (8145/1A/B) Summative Mock Paper 2 (40 Marks)',
        url: '/pdfs/mocks/aqa_germany/aqa_germany_mock_2_paper.pdf',
        markscheme_url: '/pdfs/mocks/aqa_germany/aqa_germany_mock_2_markscheme.pdf',
      },
      {
        id: 'aqa_germany_mock_3',
        title: 'AQA Paper 1 Sec A (8145/1A/B) Summative Mock Paper 3 (40 Marks)',
        url: '/pdfs/mocks/aqa_germany/aqa_germany_mock_3_paper.pdf',
        markscheme_url: '/pdfs/mocks/aqa_germany/aqa_germany_mock_3_markscheme.pdf',
      },
    ],
    key_individuals: KEY_INDIVIDUALS,
    lessons,
  };

  const jsonStr = JSON.stringify(unitJson, null, 2) + '\n';
  fs.mkdirSync(path.join(ROOT, 'data'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'public', 'data'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'units', 'aqa_germany'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'data', 'rights'), { recursive: true });

  fs.writeFileSync(path.join(ROOT, 'data', 'aqa_germany.json'), jsonStr, 'utf8');
  fs.writeFileSync(path.join(ROOT, 'public', 'data', 'aqa_germany.json'), jsonStr, 'utf8');
  fs.writeFileSync(
    path.join(ROOT, 'units', 'aqa_germany', 'data.js'),
    `// Auto-generated unit module for aqa_germany (AQA Paper 1 Sec A: 8145/1A/B)\nexport default ${jsonStr}`,
    'utf8',
  );

  const rightsJson = buildRightsSidecar(lessons);
  fs.writeFileSync(
    path.join(ROOT, 'data', 'rights', 'aqa_germany_rights.json'),
    JSON.stringify(rightsJson, null, 2) + '\n',
    'utf8',
  );

  const totalQs = lessons.reduce((s, l) => s + l.quiz.length, 0);
  const totalExamQs = lessons.reduce((s, l) => s + (l.exam_practice?.questions?.length || 0), 0);
  console.log(
    `✅ Built aqa_germany digital unit: ${lessons.length} lessons, ${lessons.length * 5} stages, ${totalQs} MCQs, ${totalExamQs} canonical AQA exam Qs, ${KEY_INDIVIDUALS.length} key individuals, ${rightsJson.total_sources} rights records.`,
  );
}

main();
