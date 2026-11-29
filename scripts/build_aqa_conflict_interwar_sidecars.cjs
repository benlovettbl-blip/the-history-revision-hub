/**
 * Deterministic Sidecar & Engine Bank Compiler for `aqa_conflict_interwar` (AQA 8145/1B/B)
 *
 * Writes ONLY `aqa_conflict_interwar`-scoped files:
 *  1. data/timelines/aqa_conflict_interwar.json (+ public/data/timelines/...)
 *  2. data/stage_answers/aqa_conflict_interwar.json (+ public/data/stage_answers/...)
 *  3. data/mindmaps/aqa_conflict_interwar.json (+ public/data/mindmaps/...)
 *  4. data/spec_trees/aqa_conflict_interwar.json (+ public/data/spec_trees/...)
 *  5. data/glossary/aqa_conflict_interwar.json (+ public/data/glossary/...)
 *  6. data/teacher_guidance/aqa_conflict_interwar.json (+ public/data/teacher_guidance/...)
 *  7. src/engine/arena_corners/aqa_conflict_interwar.js
 *  8. src/engine/arena_standoffs/aqa_conflict_interwar.js (Strictly respectful historiographical debates)
 *  9. src/engine/mock_exam_bank_aqa_conflict_interwar.js
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const UNIT_ID = 'aqa_conflict_interwar';

const unitData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', `${UNIT_ID}.json`), 'utf8'));
const specData = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'public', 'data', 'specifications', 'aqa_8145_conflict_interwar.json'), 'utf8'),
);

function cleanSpecText(s) {
  return String(s || '')
    .replace(/^\d+\.\s*/, '')
    .trim();
}

function stripHtmlNormalized(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripProseRefs(html) {
  return stripHtmlNormalized(html).replace(/\[\d+\.\d+\]\s*/g, '').trim();
}

function stripParens(str) {
  return String(str || '')
    .replace(/\s*\([^)]*\)/g, '')
    .replace(/[()]/g, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+([,.;:!?])/g, '$1')
    .trim();
}

function capWords(str, maxW = 19) {
  const words = stripParens(str).split(/\s+/).filter(Boolean);
  if (words.length <= maxW) return words.join(' ').replace(/[,;:\-–—]+$/, '');
  return words.slice(0, maxW).join(' ').replace(/[,;:\-–—]+$/, '');
}

function computeHash(text) {
  return crypto
    .createHash('sha1')
    .update(stripHtmlNormalized(text).toLowerCase(), 'utf8')
    .digest('hex')
    .slice(0, 10);
}

function quickFingerprint(text) {
  const s = stripHtmlNormalized(text).toLowerCase();
  let h = 5381;
  for (let i = 0; i < s.length; i++) {
    h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

function writeDualJson(relSubdir, obj) {
  const str = JSON.stringify(obj, null, 2) + '\n';
  const pData = path.join(ROOT, 'data', relSubdir, `${UNIT_ID}.json`);
  const pPub = path.join(ROOT, 'public', 'data', relSubdir, `${UNIT_ID}.json`);
  fs.mkdirSync(path.dirname(pData), { recursive: true });
  fs.mkdirSync(path.dirname(pPub), { recursive: true });
  fs.writeFileSync(pData, str, 'utf8');
  fs.writeFileSync(pPub, str, 'utf8');
}

// ============================================================================
// 1. LIVING TIMELINE (24 Curated Milestones across 3 Eras & 4 Streams)
// ============================================================================
const ERA_MAPS = {
  kt1: {
    url: '/images/aqa_conflict_interwar/atlas/aqa_conflict_interwar_era_1_versailles_1919.svg',
    caption: 'Reference Map: Treaty of Versailles, Alsace-Lorraine, Saar, Rhineland, Polish Corridor & Successor States (1918–1920).',
  },
  kt2: {
    url: '/images/aqa_conflict_interwar/atlas/aqa_conflict_interwar_era_2_league_crises_1920_1936.svg',
    caption: 'Reference Map: Geneva HQ, Aaland Islands, Vilna, Corfu, Bulgaria, Suez Canal, Abyssinia & Manchuria (1920–1936).',
  },
  kt3: {
    url: '/images/aqa_conflict_interwar/atlas/aqa_conflict_interwar_era_3_road_to_war_1935_1939.svg',
    caption: 'Reference Map: Saar, Rhineland, Guernica, Austria, Munich, Prague, Moscow Pact & Poland Invasion (1935–1939).',
  },
};

const RAW_MILESTONES = [
  // L1 (idx 0)
  {
    era: 'kt1', stream: 'peacemaking_1919', date: '11 Nov 1918', shortDate: 'Nov 1918',
    shortTitle: 'Armistice & Ruined Europe',
    title: 'November 1918 Armistice & the Devastated State of Europe',
    specTag: 'Part 1.1 • Armistice', lessonIndex: 0, stageNum: 1,
    catalyst: 'Four years of industrial trench warfare killed ten million soldiers and collapsed four European empires.',
    turningPoint: 'German delegates signed the November 1918 Armistice inside Marshal Foch’s railway carriage at Compiègne.',
    impact: 'Victorious leaders faced ruined French farmland, famine, Spanish flu, and urgent public calls for lasting security.',
    bridgeToNext: 'Thirty-two Allied nations converged on Paris in January 1919.',
    keyAgents: ['Allied Powers', 'German Delegates', 'European Civilians'],
    vocabIdx: [0, 1],
  },
  {
    era: 'kt1', stream: 'peacemaking_1919', date: 'Jan–Jun 1919', shortDate: 'Spring 1919',
    shortTitle: 'Big Three Clashes & Deals',
    title: 'Clashes & Compromises of Wilson, Clemenceau & Lloyd George at Paris',
    specTag: 'Part 1.1 • Big Three', lessonIndex: 0, stageNum: 5,
    catalyst: 'Wilson championed Fourteen Points idealism, Clemenceau demanded French border security, and Lloyd George guarded trade and navy.',
    turningPoint: 'Five months of fierce clashes forced compromises: a demilitarised Rhineland, League mandates, and the League Covenant inside Versailles.',
    impact: 'Excluded from every talk, defeated Germany waited to face a stitched-together settlement that satisfied nobody completely.',
    bridgeToNext: 'The finished 440-clause treaty was handed to Germany in May 1919.',
    keyAgents: ['Woodrow Wilson', 'Georges Clemenceau', 'David Lloyd George'],
    vocabIdx: [1, 2, 7],
  },
  // L2 (idx 1)
  {
    era: 'kt1', stream: 'peacemaking_1919', date: '28 Jun 1919', shortDate: 'Jun 1919',
    shortTitle: 'Diktat, Art. 231 & £6.6bn',
    title: 'Treaty of Versailles Signed: Diktat, Article 231 War Guilt & £6.6bn Reparations',
    specTag: 'Part 1.2 • Versailles Terms', lessonIndex: 1, stageNum: 2,
    catalyst: 'Barred from Paris talks and threatened with Allied invasion, German ministers signed Versailles in the Hall of Mirrors.',
    turningPoint: 'Article 231 pinned sole War Guilt onto Germany, providing the legal hook for £6.6 billion in reparations set in 1921.',
    impact: 'Germans across the political spectrum condemned the Diktat as a humiliating national insult designed to bankrupt them.',
    bridgeToNext: 'Territorial and military clauses deepened German fury immediately.',
    keyAgents: ['Allied Peacemakers', 'German Delegates', 'Reparations Commission'],
    vocabIdx: [0, 1],
  },
  {
    era: 'kt1', stream: 'peacemaking_1919', date: '1919–1920', shortDate: '1919–1920',
    shortTitle: 'Lost Lands & 100,000 Army',
    title: 'Territorial Losses, Ban on Anschluss & Severe Military Restrictions',
    specTag: 'Part 1.2 • Land & Disarmament', lessonIndex: 1, stageNum: 4,
    catalyst: 'France demanded permanent protection while Poland sought Baltic Sea access and Wilson compromised on colonies.',
    turningPoint: 'Germany lost 13% of land (Alsace-Lorraine, Polish Corridor, Saar, colonies), Anschluss was banned, the army cut to 100,000, and the Rhineland demilitarised.',
    impact: 'Six million German speakers lived outside Germany while Allies stayed armed, feeding bitter charges of double standards.',
    bridgeToNext: 'Outrage shook Weimar democracy and split the wartime Allies.',
    keyAgents: ['German Reichswehr', 'France & Poland', 'League Free City Danzig'],
    vocabIdx: [2, 3, 5, 6],
  },
  // L3 (idx 2)
  {
    era: 'kt1', stream: 'peacemaking_1919', date: '1919–1923', shortDate: '1919–1923',
    shortTitle: 'German Outrage & Ruhr Crisis',
    title: 'Weimar Backlash, US Senate Rejection & 1923 Ruhr Hyperinflation Crisis',
    specTag: 'Part 1.3 • Reactions', lessonIndex: 2, stageNum: 2,
    catalyst: 'Nationalists smeared democrats as "November Criminals", sparking the 1920 Kapp Putsch, while the US Senate rejected Versailles.',
    turningPoint: 'When Germany fell behind on reparations in January 1923, 60,000 French and Belgian troops occupied the Ruhr, triggering 200-billion-mark hyperinflation.',
    impact: 'Middle-class savings vanished, Britain split from French harshness, and Hitler attempted his failed Munich Putsch.',
    bridgeToNext: 'Four sister treaties simultaneously redrew central Europe and the Middle East.',
    keyAgents: ['Weimar Republic', 'French & Belgian Troops', 'US Senate'],
    vocabIdx: [0, 1, 2, 3],
  },
  {
    era: 'kt1', stream: 'peacemaking_1919', date: '1919–1920', shortDate: '1919–1920',
    shortTitle: 'Wider Treaties & New States',
    title: 'Saint-Germain, Trianon, Neuilly, Sèvres & Birth of New European States',
    specTag: 'Part 1.4 • Wider Settlement', lessonIndex: 2, stageNum: 4,
    catalyst: 'Defeated Austria-Hungary, Bulgaria, and the Ottoman Empire required separate Paris peace treaties.',
    turningPoint: 'Saint-Germain, Trianon, Neuilly, and Sèvres dismantled fallen empires and confirmed reborn Poland, Czechoslovakia, and Yugoslavia.',
    impact: 'Millions gained national freedom, yet placing three million Sudeten Germans in Czechoslovakia and Hungarians abroad left explosive minority flashpoints.',
    bridgeToNext: 'Economists and historians immediately debated whether Versailles was fair or flawed.',
    keyAgents: ['Tomáš Masaryk', 'Mustafa Kemal', 'Austria & Hungary'],
    vocabIdx: [4, 5, 6, 7],
  },
  // L4 (idx 3)
  {
    era: 'kt1', stream: 'peacemaking_1919', date: 'Dec 1919', shortDate: 'Dec 1919',
    shortTitle: 'Keynes vs Brest-Litovsk',
    title: 'Keynes’s "Carthaginian Peace" Critique Tested Against Brest-Litovsk',
    specTag: 'Part 1.4 • Fairness Debate', lessonIndex: 3, stageNum: 1,
    catalyst: 'Resigning from the British delegation, John Maynard Keynes published a bestseller warning Versailles would starve central Europe.',
    turningPoint: 'Defenders countered with Germany’s harsher March 1918 Treaty of Brest-Litovsk (54% of Russian industry) and impossible 1919 voter pressures.',
    impact: 'Keynes’s critique bred two decades of British guilt over Versailles, softening London’s response to Hitler in the 1930s.',
    bridgeToNext: 'Yet 1924–29 recovery suggested the peace was workable until 1929.',
    keyAgents: ['John Maynard Keynes', 'Will Dyson', 'Georges Clemenceau'],
    vocabIdx: [0, 1, 2],
  },
  {
    era: 'kt1', stream: 'peacemaking_1919', date: '1924–1929', shortDate: '1924–1929',
    shortTitle: '1920s Workability Verdict',
    title: 'Dawes Plan, Young Plan & Modern Historians’ Verdict on Versailles',
    specTag: 'Part 1.4 • Workability', lessonIndex: 3, stageNum: 4,
    catalyst: 'US loans under the 1924 Dawes Plan and 1929 Young Plan slashed yearly reparations and rebuilt German trade.',
    turningPoint: 'German industry beat 1913 levels and Nazi seats fell to 12 in 1928—showing Versailles could be revised peacefully.',
    impact: 'Modern historians note Versailles sat awkwardly in the middle—too harsh to reconcile yet too mild to restrain—making 1930s peacekeeping vital.',
    bridgeToNext: 'All hopes now rested on Woodrow Wilson’s brand-new League of Nations.',
    keyAgents: ['Gustav Stresemann', 'Margaret MacMillan', 'US Bankers'],
    vocabIdx: [3, 4, 7],
  },
  // L5 (idx 4)
  {
    era: 'kt2', stream: 'league_collective', date: 'Jan 1920', shortDate: 'Jan 1920',
    shortTitle: 'League Opens in Geneva',
    title: 'League of Nations Covenant, Assembly, Council & Permanent Court',
    specTag: 'Part 2.1 • Structure', lessonIndex: 4, stageNum: 1,
    catalyst: 'Embedded inside Versailles, forty-two founding nations opened the League in neutral Geneva.',
    turningPoint: 'The Covenant pledged collective security, disarmament, better living conditions, and upholding Versailles through the Assembly, Council, Court, and Secretariat.',
    impact: 'Without a standing army, Article 16 relied strictly on moral condemnation and voluntary economic sanctions.',
    bridgeToNext: 'Missing world powers weakened Geneva from day one.',
    keyAgents: ['42 Founding States', 'Britain, France, Italy & Japan', 'Hague Judges'],
    vocabIdx: [0, 1, 2, 3],
  },
  {
    era: 'kt2', stream: 'league_collective', date: '1920', shortDate: '1920',
    shortTitle: 'Missing USA & Unanimity',
    title: 'Absence of the USA, USSR & Germany Plus the Paralysing Unanimity Rule',
    specTag: 'Part 2.1 • Weaknesses', lessonIndex: 4, stageNum: 4,
    catalyst: 'The isolationist US Senate rejected Versailles, while Germany (until 1926) and Communist USSR (until 1934) were barred.',
    turningPoint: 'Missing the USA hollowed out economic sanctions, while annual Assembly sessions, the unanimity rule, and Council vetoes slowed crisis action.',
    impact: 'War-weary Britain and France carried the League alone—frequently putting national empires before collective security.',
    bridgeToNext: 'Early 1920s disputes immediately tested Geneva’s real strength.',
    keyAgents: ['US Senate', 'Britain & France', 'Weimar Germany & USSR'],
    vocabIdx: [5, 6, 7],
  },
  // L6 (idx 5)
  {
    era: 'kt2', stream: 'league_collective', date: '1920–1921', shortDate: '1920–1921',
    shortTitle: 'Aaland, Silesia vs Vilna',
    title: 'Border Successes in Aaland & Upper Silesia Contrasted With Vilna Failure',
    specTag: 'Part 2.2 • Early Disputes', lessonIndex: 5, stageNum: 1,
    catalyst: 'Post-war border flashpoints erupted across the Baltic and central Europe.',
    turningPoint: 'In 1921 Geneva peacefully settled the Aaland Islands and partitioned Upper Silesia—yet let French ally Poland keep Lithuania’s capital Vilna (1920).',
    impact: 'Proved arbitration worked when states cooperated, yet exposed Anglo-French self-interest when strategic allies defied Geneva.',
    bridgeToNext: 'Fascist Italy soon challenged the League directly in the Mediterranean.',
    keyAgents: ['Sweden & Finland', 'Germany & Poland', 'Lithuania'],
    vocabIdx: [0, 1, 2],
  },
  {
    era: 'kt2', stream: 'league_collective', date: '1923–1929', shortDate: '1923–1929',
    shortTitle: 'Corfu, Bulgaria & Welfare',
    title: 'Corfu (1923), Bulgaria (1925) & Unsung Humanitarian Commission Triumphs',
    specTag: 'Part 2.2 • Corfu & Agencies', lessonIndex: 5, stageNum: 5,
    catalyst: 'Mussolini shelled Corfu (1923) and forced 50m lire via Paris, whereas Geneva swiftly halted Greece in Bulgaria (1925).',
    turningPoint: 'Meanwhile, Fridtjof Nansen’s Passports aided 400,000+ prisoners and refugees, Dame Rachel Crowdy curbed trafficking, 200,000 slaves were freed, and the ILO improved labour.',
    impact: 'Humanitarian agencies achieved lasting global good even as Corfu taught dictators that great powers could bully Geneva.',
    bridgeToNext: 'Late-1920s statesmen sought peace through major treaties outside the League.',
    keyAgents: ['Benito Mussolini', 'Fridtjof Nansen', 'Dame Rachel Crowdy'],
    vocabIdx: [3, 4, 5, 6],
  },
  // L7 (idx 6)
  {
    era: 'kt2', stream: 'league_collective', date: '1925–1928', shortDate: '1925–1928',
    shortTitle: 'Locarno & Kellogg-Briand',
    title: 'Diplomacy Outside the League: Locarno Treaties (1925) & Kellogg-Briand (1928)',
    specTag: 'Part 2.2 • Outside Diplomacy', lessonIndex: 6, stageNum: 1,
    catalyst: 'Stresemann, Briand, and Austen Chamberlain sought direct reconciliation outside Geneva.',
    turningPoint: 'Locarno (1925) confirmed Germany’s western borders and brought 1926 League entry, while 65 states signed the 1928 Kellogg-Briand Pact renouncing war.',
    impact: 'Optimism peaked, yet Locarno ignored eastern borders, Kellogg-Briand had zero sanctions, and bypassing Geneva subtly weakened the League.',
    bridgeToNext: 'Weeks after Stresemann died, Wall Street crashed.',
    keyAgents: ['Gustav Stresemann', 'Aristide Briand', 'Austen Chamberlain'],
    vocabIdx: [0, 1, 7],
  },
  {
    era: 'kt2', stream: 'league_collective', date: 'Oct 1929–33', shortDate: '1929–1933',
    shortTitle: 'Crash, Extremism & Disarm',
    title: 'Great Depression Shatters Cooperation & Dooms World Disarmament Talks',
    specTag: 'Part 2.3 • Depression Impact', lessonIndex: 6, stageNum: 3,
    catalyst: 'The October 1929 Wall Street Crash recalled US loans, halved world trade behind tariffs, and spread mass unemployment.',
    turningPoint: 'Depression drove Japan toward China, propelled Hitler to power (Jan 1933), cut Allied budgets, and doomed the 1932–33 World Disarmament Conference when Hitler walked out.',
    impact: 'International goodwill collapsed into economic nationalism and an unstoppable 1930s arms race.',
    bridgeToNext: 'Japan and Italy now put collective security to its fatal test.',
    keyAgents: ['US Banks', 'Adolf Hitler', '60 Geneva Delegates'],
    vocabIdx: [2, 3, 4, 5],
  },
  // L8 (idx 7)
  {
    era: 'kt2', stream: 'league_collective', date: 'Sep 1931–33', shortDate: '1931–1933',
    shortTitle: 'Manchuria & Lytton Failure',
    title: 'Mukden Incident (1931), Lytton Report (1932) & Japan Leaving the League (1933)',
    specTag: 'Part 2.3 • Manchuria', lessonIndex: 7, stageNum: 2,
    catalyst: 'Hit by Depression tariffs, Japan’s Kwantung Army staged the September 1931 Mukden railway blast to conquer Manchuria and set up puppet Manchukuo.',
    turningPoint: 'The year-late October 1932 Lytton Report condemned Japan (42–1 vote), yet brought zero sanctions; Yosuke Matsuoka simply walked out in March 1933.',
    impact: 'Proved to Mussolini and Hitler that Geneva was too slow, distant, and timid to stop great-power aggression.',
    bridgeToNext: 'Mussolini soon struck right on Europe’s doorstep in Africa.',
    keyAgents: ['Japanese Kwantung Army', 'Lord Victor Lytton', 'Yosuke Matsuoka'],
    vocabIdx: [0, 1, 2],
  },
  {
    era: 'kt2', stream: 'league_collective', date: '1935–1936', shortDate: '1935–1936',
    shortTitle: 'Abyssinia & Hoare-Laval',
    title: 'Invasion of Abyssinia (1935), Haile Selassie’s Appeal, Hoare-Laval & Axis',
    specTag: 'Part 2.4 • Abyssinia', lessonIndex: 7, stageNum: 4,
    catalyst: 'Mussolini invaded independent Ethiopia in October 1935 using bombers and mustard gas while Britain left Suez open and refused an oil ban.',
    turningPoint: 'The leaked December 1935 Hoare-Laval Pact exposed Anglo-French betrayal; despite Haile Selassie’s June 1936 plea, Mussolini won and formed the Rome-Berlin Axis.',
    impact: 'Killed the League as a peacekeeping body permanently—leaving Britain and France facing Hitler alone.',
    bridgeToNext: 'Hitler had already begun smashing Versailles step by step.',
    keyAgents: ['Emperor Haile Selassie I', 'Benito Mussolini', 'Hoare & Laval'],
    vocabIdx: [3, 4, 5, 6, 7],
  },
  // L9 (idx 8)
  {
    era: 'kt3', stream: 'appeasement_expansion', date: '1933–1935', shortDate: '1933–1935',
    shortTitle: 'Aims, Dollfuss, Saar & Navy',
    title: 'Hitler’s Aims, Dollfuss Setback (1934), Saar Vote & Naval Pact (1935)',
    specTag: 'Part 3.1 • Early Challenges', lessonIndex: 8, stageNum: 3,
    catalyst: 'Aiming to smash Versailles, build Grossdeutschland, and seize Lebensraum, Hitler quit Geneva (1933) yet retreated when Mussolini blocked his 1934 Dollfuss coup.',
    turningPoint: 'After 90% voted German in the legal January 1935 Saar Plebiscite, Hitler unveiled the Luftwaffe and conscription (March) before Britain signed the June Naval Agreement.',
    impact: 'Britain unilaterally broke Versailles’s naval limits, infuriating France and shattering the Stresa Front.',
    bridgeToNext: 'Exploiting Abyssinia, Hitler took his biggest gamble on the Rhine.',
    keyAgents: ['Adolf Hitler', 'Benito Mussolini', 'British Admiralty'],
    vocabIdx: [0, 1, 2, 3, 5],
  },
  {
    era: 'kt3', stream: 'appeasement_expansion', date: '7 Mar 1936', shortDate: 'Mar 1936',
    shortTitle: 'Rhineland Remilitarised',
    title: 'Remilitarisation of the Rhineland (March 1936) & Complete Allied Inaction',
    specTag: 'Part 3.1 • Rhineland', lessonIndex: 8, stageNum: 5,
    catalyst: 'With Britain and France distracted by Abyssinia, Hitler sent 22,000 troops across the Rhine bridges with orders to retreat if France fought.',
    turningPoint: 'Paralysed by elections and British "own backyard" sympathy, France and Britain offered zero military resistance.',
    impact: 'Hitler fortified Germany’s western frontier, silenced doubting generals, and concluded democracies lacked the nerve to stop him.',
    bridgeToNext: 'Fascist cooperation in Spain soon opened the road to Vienna.',
    keyAgents: ['Adolf Hitler', 'Lord Lothian', 'Pierre-Étienne Flandin'],
    vocabIdx: [6, 7],
  },
  // L10 (idx 9)
  {
    era: 'kt3', stream: 'appeasement_expansion', date: '1936–1937', shortDate: '1936–1937',
    shortTitle: 'Guernica & Axis Blocs',
    title: 'Spanish Civil War (Guernica), Rome-Berlin Axis & Anti-Comintern Pact',
    specTag: 'Part 3.2 • Spain & Axis', lessonIndex: 9, stageNum: 1,
    catalyst: 'Hitler and Mussolini ignored non-intervention to arm General Franco’s rebels in the Spanish Civil War.',
    turningPoint: 'The Luftwaffe Condor Legion flattened Guernica (April 1937) while the Axis and Anti-Comintern Pact united Germany, Italy, and Japan.',
    impact: 'Aerial terror hardened British and French fear of war, while Mussolini dropped his 1934 protection of Austrian independence.',
    bridgeToNext: 'With Italy aligned, Hitler moved directly against Austria.',
    keyAgents: ['Condor Legion', 'Franco, Hitler & Mussolini', 'Imperial Japan'],
    vocabIdx: [0, 1, 2, 5],
  },
  {
    era: 'kt3', stream: 'appeasement_expansion', date: 'Mar 1938', shortDate: 'Mar 1938',
    shortTitle: 'Anschluss & Czech Trap',
    title: 'Anschluss with Austria (March 1938) & Rise of the Sudetenland Crisis',
    specTag: 'Part 3.2 • Anschluss', lessonIndex: 9, stageNum: 4,
    catalyst: 'Hitler bullied Chancellor Kurt Schuschnigg and blocked his free independence plebiscite with an invasion ultimatum.',
    turningPoint: 'German troops marched into Vienna on 12 March 1938 (followed by a rigged 99.7% April ballot) amid mild British and French protests.',
    impact: 'Hitler gained Austrian gold, iron, and 100,000 soldiers—surrounding democratic Czechoslovakia on three sides as Sudeten agitation began.',
    bridgeToNext: 'Europe hurtled toward the dramatic September 1938 Munich Crisis.',
    keyAgents: ['Kurt Schuschnigg', 'Adolf Hitler', 'Edvard Beneš'],
    vocabIdx: [3, 4, 6, 7],
  },
  // L11 (idx 10)
  {
    era: 'kt3', stream: 'road_to_war', date: '29–30 Sep 1938', shortDate: 'Sep 1938',
    shortTitle: 'Munich & Appeasement',
    title: 'Munich Conference (September 1938): "Peace for Our Time" & Excluded Allies',
    specTag: 'Part 3.3 • Munich', lessonIndex: 10, stageNum: 3,
    catalyst: 'Fearing Guernica-style bombing and needing RAF fighter and radar time, Neville Chamberlain flew three times to Germany.',
    turningPoint: 'Excluding Czechoslovakia and the USSR, Britain, France, Germany, and Italy handed the Sudetenland to Hitler at Munich.',
    impact: 'Bought twelve months for radar and Spitfires—yet stripped Czech forts, drew Churchill and Rathbone’s condemnation, and alienated Stalin.',
    bridgeToNext: 'Hitler’s Munich promise lasted less than six months.',
    keyAgents: ['Neville Chamberlain', 'Winston Churchill', 'Eleanor Rathbone'],
    vocabIdx: [0, 1, 2, 3, 7],
  },
  {
    era: 'kt3', stream: 'road_to_war', date: '15 Mar 1939', shortDate: 'Mar 1939',
    shortTitle: 'Prague & End of Appeasement',
    title: 'Occupation of the Rest of Czechoslovakia (March 1939) Ends Appeasement',
    specTag: 'Part 3.3 • Prague', lessonIndex: 10, stageNum: 5,
    catalyst: 'With its mountain border forts stripped away at Munich, democratic Czechoslovakia stood helpless.',
    turningPoint: 'German Panzer tanks rolled into Prague on 15 March 1939, absorbing non-German Czechs and capturing the massive Škoda arms works.',
    impact: 'Exposed Hitler’s drive for total European domination, ending Appeasement permanently and prompting Britain’s guarantee to Poland.',
    bridgeToNext: 'All eyes turned to Moscow and Warsaw during the tense summer of 1939.',
    keyAgents: ['Wehrmacht', 'Neville Chamberlain', 'Czech Citizens'],
    vocabIdx: [5, 6],
  },
  // L12 (idx 11)
  {
    era: 'kt3', stream: 'road_to_war', date: '23 Aug 1939', shortDate: 'Aug 1939',
    shortTitle: 'Nazi-Soviet Pact Shock',
    title: 'Failed Moscow Talks & the Shock Nazi-Soviet Pact (23 August 1939)',
    specTag: 'Part 3.4 • Nazi-Soviet Pact', lessonIndex: 11, stageNum: 2,
    catalyst: 'After Britain’s March guarantee to Poland, slow Anglo-French-Soviet talks collapsed over mutual distrust and Polish fears of Soviet troops.',
    turningPoint: 'Sworn enemies Hitler and Stalin signed the 23 August 1939 Nazi-Soviet Pact—complete with a secret protocol partitioning Poland.',
    impact: 'Freed Hitler from a 1914-style two-front war while buying Stalin time to rebuild his purged Red Army.',
    bridgeToNext: 'Eight days later, German forces struck Poland at dawn.',
    keyAgents: ['Joseph Stalin', 'Adolf Hitler', 'Molotov & Ribbentrop'],
    vocabIdx: [0, 1, 2, 3],
  },
  {
    era: 'kt3', stream: 'road_to_war', date: '1–3 Sep 1939', shortDate: 'Sep 1939',
    shortTitle: 'Poland & Outbreak of WWII',
    title: 'Invasion of Poland (1 Sep 1939) & British/French Declarations of War (3 Sep)',
    specTag: 'Part 3.4 • Outbreak of WWII', lessonIndex: 11, stageNum: 4,
    catalyst: 'Convinced Britain would retreat again without Russia, Hitler launched Blitzkrieg against Westerplatte and Poland on 1 September 1939.',
    turningPoint: 'Honouring their March guarantee after Hitler ignored Britain’s 11 a.m. ultimatum, Britain and France declared war on 3 September 1939.',
    impact: 'Stunning Berlin, twenty-one years of inter-war peacemaking ended as Europe plunged into the Second World War.',
    bridgeToNext: 'Synthesise responsibility across Versailles, Depression, League, Appeasement, Stalin, and Hitler.',
    keyAgents: ['Polish Defenders', 'Neville Chamberlain', 'Winston Churchill'],
    vocabIdx: [4, 5, 6, 7],
  },
];

function buildTimelineSidecar() {
  const milestones = RAW_MILESTONES.map((m, i) => {
    const lesson = unitData.lessons[m.lessonIndex];
    const blk = lesson.narrative_blocks[m.stageNum - 1];
    const st = lesson.workbook_stages[m.stageNum - 1];
    const eraMap = ERA_MAPS[m.era];
    const resolvedImg = blk.image || lesson.banner_image;
    const keyTerms = (m.vocabIdx || [])
      .map((vi) => lesson.vocab[vi])
      .filter(Boolean)
      .map((v) => ({ term: v.term, definition: v.definition || v.def || '' }));
    if (keyTerms.length < 2) {
      lesson.vocab.slice(0, 2).forEach((v) => {
        if (!keyTerms.some((k) => k.term === v.term)) {
          keyTerms.push({ term: v.term, definition: v.definition || v.def || '' });
        }
      });
    }
    return {
      id: `aqa_conflict_interwar_ms_${String(i + 1).padStart(2, '0')}`,
      num: i + 1,
      order: i + 1,
      era: m.era,
      stream: m.stream,
      date: m.date,
      shortDate: m.shortDate,
      shortTitle: m.shortTitle,
      title: m.title,
      specTag: m.specTag,
      lessonId: lesson.id,
      lessonIndex: m.lessonIndex,
      stageNum: m.stageNum,
      imageUrl: resolvedImg,
      image: resolvedImg,
      caption: blk.caption || lesson.banner.caption,
      mapUrl: eraMap.url,
      mapCaption: eraMap.caption,
      catalyst: m.catalyst,
      turningPoint: m.turningPoint,
      impact: m.impact,
      bridgeToNext: m.bridgeToNext,
      keyAgents: m.keyAgents,
      keyTerms,
      vocabTerms: keyTerms.map((k) => k.term),
      stageQuestion: st.question,
    };
  });

  return {
    unitId: UNIT_ID,
    schemaVersion: 'v1-curated-living-timeline',
    courseTitle: 'Conflict and Tension: The Inter-War Years, 1918–1939',
    eyebrow: 'AQA GCSE 8145/1B/B (PAPER 1B) • CHRONOLOGICAL & 4-STRAND THEMATIC TIMELINE • 24 MILESTONES',
    beatLabels: {
      catalyst: '1. Trigger / Cause',
      turningPoint: '2. Key Crisis / Turning Point',
      impact: '3. International Consequence (Q3/Q4)',
      bridgeBadge: '🔗 Chronological Bridge',
    },
    streamFilters: [
      { id: 'peacemaking_1919', label: 'Peacemaking & Treaties (1918–23)' },
      { id: 'league_collective', label: 'League of Nations & Crises (1920–36)' },
      { id: 'appeasement_expansion', label: 'Hitler’s Expansion (1933–38)' },
      { id: 'road_to_war', label: 'Munich, Pact & Outbreak (1938–39)' },
    ],
    eras: [
      {
        id: 'kt1',
        code: 'Part 1',
        badge: 'PART 1 (KT1)',
        pillLabel: 'Part 1: Peacemaking (1918–1919)',
        title: 'Part 1: Peacemaking, 1918–1919',
        color: '#1d4ed8',
        accent: '#2563eb',
        softBg: '#eff6ff',
        softBorder: '#bfdbfe',
      },
      {
        id: 'kt2',
        code: 'Part 2',
        badge: 'PART 2 (KT2)',
        pillLabel: 'Part 2: League (1920–1936)',
        title: 'Part 2: The League of Nations & International Peace, 1920–1936',
        color: '#047857',
        accent: '#059669',
        softBg: '#ecfdf5',
        softBorder: '#a7f3d0',
      },
      {
        id: 'kt3',
        code: 'Part 3',
        badge: 'PART 3 (KT3)',
        pillLabel: 'Part 3: Road to WWII (1933–1939)',
        title: 'Part 3: The Origins & Outbreak of the Second World War, 1933–1939',
        color: '#b91c1c',
        accent: '#dc2626',
        softBg: '#fef2f2',
        softBorder: '#fecaca',
      },
    ],
    milestones,
  };
}

// ============================================================================
// 2. CLASSROOM SPOTLIGHT STAGE ANSWERS (60 Stages, 0 (), <= 20w Clauses)
// ============================================================================
const STEM_FAMILIES = [
  [
    { badge: 'CAUSAL DRIVER', stem: 'Driven by ____________, European diplomats chose to' },
    { badge: 'KEY MECHANISM', stem: 'Through ____________ and ____________, international stability' },
    { badge: 'DIRECT IMPACT', stem: 'Consequently, ____________ heightened global tension by' },
  ],
  [
    { badge: 'CONTRASTING VIEW', stem: 'Whereas ____________ pushed for ____________, ____________ instead' },
    { badge: 'TURNING POINT', stem: 'Once ____________ occurred, collective security rapidly' },
    { badge: 'SIGNIFICANCE', stem: 'This proved decisive for ____________ by proving' },
  ],
  [
    { badge: 'CRISIS TRIGGER', stem: 'Triggered by ____________, leaders in Britain and France' },
    { badge: 'DIPLOMATIC SHIFT', stem: 'By combining ____________ with ____________, aggressors gained' },
    { badge: 'LONG-TERM LEGACY', stem: 'Over time, ____________ undermined peace by' },
  ],
  [
    { badge: 'CORE FEATURE', stem: 'A central weakness of ____________ was ____________, which' },
    { badge: 'ENFORCEMENT TEST', stem: 'Faced with ____________, the League responded by' },
    { badge: 'CONSEQUENCE', stem: 'For smaller nations like ____________, this meant' },
  ],
  [
    { badge: 'STRATEGIC DILEMMA', stem: 'Confronted with ____________, ____________ gambled on' },
    { badge: 'LINKED FACTORS', stem: 'Connecting ____________ directly to ____________ explains why' },
    { badge: 'OVERALL VERDICT', stem: 'Ultimately, ____________ mattered most when explaining' },
  ],
];

function extractBoldTermsFromHtml(html) {
  const out = [];
  const re = /<strong>([^<]+)<\/strong>/gi;
  let m;
  while ((m = re.exec(String(html || ''))) !== null) {
    const t = stripParens(m[1]).trim();
    if (t && !out.includes(t)) out.push(t);
  }
  return out;
}

function buildStageAnswersSidecar() {
  const lessonsMap = {};
  unitData.lessons.forEach((lesson, lIdx) => {
    const stageEntries = lesson.narrative_blocks.map((block, sIdx) => {
      const stageNum = sIdx + 1;
      const wb = lesson.workbook_stages[sIdx];
      const spine = lesson.causal_domino_spine.stages[sIdx];
      const rawProse = block.text || block.content || '';
      const plainProse = stripParens(stripProseRefs(rawProse));
      const sentences = plainProse
        .split(/(?<=[.!?])\s+/)
        .map((s) => s.replace(/[.!?]+$/, '').trim())
        .filter(Boolean);

      const boldTerms = extractBoldTermsFromHtml(rawProse);
      const descParts = String(wb.desc || '')
        .split('•')
        .map((x) => stripParens(x).trim())
        .filter(Boolean);

      const cueTerms = [];
      for (const cand of [...boldTerms, ...descParts]) {
        const cleanCand = cand.replace(/["'“”‘’]/g, '').trim();
        const words = cleanCand.split(/\s+/).filter(Boolean);
        const cleanHint = words.length > 4 ? words.slice(0, 4).join(' ') : cleanCand;
        if (cleanHint && !cueTerms.some((c) => c.toLowerCase() === cleanHint.toLowerCase())) {
          cueTerms.push(cleanHint);
        }
      }
      while (cueTerms.length < 4) cueTerms.push(`Key point ${cueTerms.length + 1}`);

      const passage = [];
      const cueSources = [
        stripParens(wb.trigger || '').replace(/\.$/, ''),
        sentences[0] || '',
        sentences[1] || sentences[0] || '',
        stripParens(wb.connective || sentences[sentences.length - 1] || '').replace(/\.$/, ''),
      ];
      for (let i = 0; i < 4; i++) {
        const hint = capWords(cueTerms[i], 5);
        const cue = capWords(stripParens(cueSources[i] || '').replace(/^\[\d+\.\d+\]\s*/, ''), 18);
        passage.push({ hint, bullet: `${hint} → ${cue}` });
      }

      const nextWb = lesson.workbook_stages[sIdx + 1];
      const prevWb = sIdx > 0 ? lesson.workbook_stages[sIdx - 1] : null;
      const context = [];
      if (nextWb) {
        context.push({
          hint: `Leads to Stage ${stageNum + 1}`,
          bullet: `${capWords(nextWb.title, 6)} → ${capWords(nextWb.question, 16)}`,
        });
      } else if (lIdx + 1 < unitData.lessons.length) {
        const nextL = unitData.lessons[lIdx + 1];
        context.push({
          hint: `Bridges to ${nextL.prefix}`,
          bullet: `${stripParens(nextL.prefix)} → ${capWords(nextL.enquiry, 16)}`,
        });
      } else {
        context.push({
          hint: 'Course Synthesis',
          bullet: 'Completes the arc from the 1918 Armistice and Versailles to the outbreak of war in September 1939',
        });
      }

      if (prevWb) {
        context.push({
          hint: `Builds on Stage ${stageNum - 1}`,
          bullet: `Links back to ${capWords(prevWb.title, 6)} → trace how one crisis escalated into the next`,
        });
      } else {
        context.push({
          hint: `AQA Paper 1B ${lesson.prefix}`,
          bullet: `Anchor specific names and dates from ${stripParens(wb.date)} for top AO1 and AO2 marks`,
        });
      }

      const stems = STEM_FAMILIES[(lIdx * 2 + sIdx) % STEM_FAMILIES.length];
      const watchOut = capWords(
        `Stay inside ${wb.date} and link ${cueTerms[0]} directly to international tension with exact dates`,
        19,
      );

      return {
        stage: stageNum,
        passage,
        context,
        stems,
        watch_out: watchOut,
        prose_hash: computeHash(rawProse),
        prose_fp: quickFingerprint(rawProse),
        question_hash: computeHash(wb.question || spine.question),
      };
    });
    lessonsMap[lesson.id] = stageEntries;
  });

  return { unit_id: UNIT_ID, lessons: lessonsMap };
}

// ============================================================================
// 3. 5-RING MIND MAP (`v9-5ring-twigs`, 100% Part Spec Word-Lock)
// ============================================================================
function trunc(s, max) {
  const clean = stripParens(cleanSpecText(s)).replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const sp = cut.lastIndexOf(' ');
  return (sp > 18 ? cut.slice(0, sp) : cut).replace(/[,;:\-–—]+$/, '').trim();
}

function buildMindmapSidecar() {
  const ktLabels = {
    1: { label: 'Part 1: Peacemaking 1918–19', dateChip: '1918–1919', side: 'left', color: '#1d4ed8', search: 'Versailles' },
    2: { label: 'Part 2: League of Nations 1920–36', dateChip: '1920–1936', side: 'right', color: '#047857', search: 'League' },
    3: { label: 'Part 3: Road to WWII 1933–39', dateChip: '1933–1939', side: 'left', color: '#b91c1c', search: 'Appeasement' },
  };

  const ktChildren = specData.sections.map((sec, sIdx) => {
    const ktNum = sec.keyTopicNumber || sIdx + 1;
    const meta = ktLabels[ktNum];
    const secTitleClean = cleanSpecText(sec.title || sec.keyTopic);
    const fullKtSpecDump = sec.topics
      .map((t) => `${cleanSpecText(t.title)}: ${t.points.map(cleanSpecText).join('; ')}`)
      .join(' | ')
      .replace(/\(incl\.\s*/gi, '')
      .replace(/[()]/g, '');

    const subChildren = sec.topics.map((top, tIdx) => {
      const lessonIdx = (ktNum - 1) * 4 + tIdx;
      const lesson = unitData.lessons[lessonIdx];
      const code = `${ktNum}.${tIdx + 1}`;
      const cleanTopTitle = cleanSpecText(top.title);
      const shortSubTitle = trunc(`${code} ${cleanTopTitle}`, 38);
      const q2Chain = lesson.workbook_stages
        .slice(0, 3)
        .map((s) => trunc(s.title, 24))
        .join(' → ');

      const groups = [
        { idSuffix: 's1', stages: [0, 1], label: trunc(`${lesson.workbook_stages[0].title} & ${lesson.workbook_stages[1].title}`, 40) },
        { idSuffix: 's2', stages: [2, 3, 4], label: trunc(`${lesson.workbook_stages[2].title} to ${lesson.workbook_stages[4].title}`, 40) },
      ];

      const ring3Nodes = groups.map((g) => {
        const ring4Nodes = g.stages.map((stIdx, cIdx) => {
          const st = lesson.workbook_stages[stIdx];
          const blk = lesson.narrative_blocks[stIdx];
          const bolds = extractBoldTermsFromHtml(blk.text);
          const descItems = String(st.desc || '')
            .split('•')
            .map((x) => stripParens(x).trim())
            .filter(Boolean);
          const tagPool = ['Source', 'Utility', 'Account', 'Essay'];
          const r4Label =
            cIdx === 0
              ? trunc(`${descItems[0] || st.title} → ${descItems[1] || 'Tension'}`, 46)
              : trunc(st.title, 46);

          const twig1 = trunc(`${descItems[0] || bolds[0] || st.date}: ${stripParens(st.trigger).split(',')[0]}`, 44);
          const twig2 = trunc(`${descItems[1] || bolds[1] || 'Outcome'}: ${stripParens(st.connective).split(',')[0]}`, 44);

          return {
            id: `kt${ktNum}_${tIdx + 1}_${g.idSuffix}_c${cIdx + 1}`,
            tier: 4,
            tag: tagPool[(stIdx + tIdx) % tagPool.length],
            label: r4Label,
            lessonIndex: lessonIdx,
            stageIndex: stIdx,
            searchTerm: bolds[0] || descItems[0] || st.title,
            gloss: `${stripParens(st.trigger)} ${stripParens(st.connective)}`,
            children: [
              {
                id: `kt${ktNum}_${tIdx + 1}_${g.idSuffix}_c${cIdx + 1}_t1`,
                tier: 5,
                label: twig1,
                lessonIndex: lessonIdx,
                stageIndex: stIdx,
                searchTerm: bolds[0] || st.title,
                gloss: twig1,
              },
              {
                id: `kt${ktNum}_${tIdx + 1}_${g.idSuffix}_c${cIdx + 1}_t2`,
                tier: 5,
                label: twig2,
                lessonIndex: lessonIdx,
                stageIndex: stIdx,
                searchTerm: bolds[1] || bolds[0] || st.title,
                gloss: twig2,
              },
            ],
          };
        });

        return {
          id: `kt${ktNum}_${tIdx + 1}_${g.idSuffix}`,
          tier: 3,
          label: g.label,
          dateChip: lesson.workbook_stages[g.stages[0]].date,
          lessonIndex: lessonIdx,
          stageIndex: g.stages[0],
          searchTerm: lesson.vocab[0].term,
          gloss: g.stages.map((si) => lesson.narrative_blocks[si].level_4 || '').join(' '),
          children: ring4Nodes,
        };
      });

      return {
        id: `kt${ktNum}_${tIdx + 1}`,
        code,
        tier: 2,
        label: shortSubTitle,
        dateChip: lesson.visual_story_sheet.datesBadge,
        lessonIndex: lessonIdx,
        stageIndex: 0,
        searchTerm: lesson.vocab[0].term,
        q2Chain,
        gloss: `${cleanTopTitle}: ${top.points.map(cleanSpecText).join('; ').replace(/\(incl\.\s*/gi, '').replace(/[()]/g, '')}`,
        children: ring3Nodes,
      };
    });

    return {
      id: `kt${ktNum}`,
      keyTopicNumber: ktNum,
      tier: 1,
      side: meta.side,
      color: meta.color,
      label: meta.label,
      dateChip: meta.dateChip,
      lessonIndex: (ktNum - 1) * 4,
      stageIndex: 0,
      searchTerm: meta.search,
      gloss: `${secTitleClean} — ${fullKtSpecDump}`,
      children: subChildren,
    };
  });

  return {
    unitId: UNIT_ID,
    schemaVersion: 'v9-5ring-twigs',
    optionCode: '8145/1B/B',
    paperType: 'AQA Paper 1B',
    paperLabel: 'AQA Paper 1 · Section B (Wider World Depth Study)',
    courseTitle: 'Conflict and Tension: The Inter-War Years, 1918–1939',
    examDateBoundary: '1918–1939',
    disclaimer: 'Aligned to AQA GCSE (9–1) History (8145/1B/B). Independent educational resource — not endorsed by AQA.',
    contextBoundaryNote:
      'Covers international diplomacy from the November 1918 Armistice through the Treaty of Versailles, the League of Nations, Appeasement, and the outbreak of the Second World War on 3 September 1939.',
    root: {
      id: 'root',
      tier: 0,
      label: 'Conflict & Tension 1918–39',
      subLabel: 'AQA 8145/1B/B',
      dateChip: '1918–1939',
      gloss:
        'Twenty-one turbulent years from the Paris Peace Conference and Treaty of Versailles through the rise and collapse of the League of Nations to Hitler’s expansion, Munich Appeasement, the Nazi-Soviet Pact, and the outbreak of World War II.',
      children: ktChildren,
    },
  };
}

// ============================================================================
// 4. SPECIFICATION TREE (`spec_trees/aqa_conflict_interwar.json`)
// ============================================================================
function buildSpecTreeSidecar() {
  const rescueTop10 = [
    {
      year: 'Nov 1918–Jun 1919',
      event: 'Armistice, Aims of the Big Three & Compromises at Paris',
      significance:
        'Wilson’s Fourteen Points clashed with Clemenceau’s French security demands and Lloyd George’s trade/naval realism, producing tense compromises without German delegates.',
    },
    {
      year: '28 Jun 1919',
      event: 'Treaty of Versailles: Diktat, War Guilt, £6.6bn & Disarmament',
      significance:
        'Article 231 pinned War Guilt onto Germany for £6.6bn reparations; Germany lost 13% of land (Alsace-Lorraine, Polish Corridor, Saar, colonies), Anschluss was banned, army cut to 100,000, and Rhineland demilitarised.',
    },
    {
      year: '1919–1923',
      event: 'German Outrage, US Rejection & Wider Paris Treaties',
      significance:
        'German fury sparked the Kapp Putsch and 1923 Ruhr hyperinflation; the US Senate rejected Versailles; Saint-Germain, Trianon, Neuilly, and Sèvres created new states with explosive minorities.',
    },
    {
      year: 'Jan 1920',
      event: 'League of Nations Covenant, Structure & Structural Flaws',
      significance:
        'Opened in Geneva for collective security and disarmament, yet crippled from birth by US absence, excluded Germany/USSR, unanimity rule, Council vetoes, and zero standing army.',
    },
    {
      year: '1920–1928',
      event: '1920s Disputes, Humanitarian Agencies, Locarno & Kellogg-Briand',
      significance:
        'Solved Aaland, Upper Silesia, and Bulgaria plus major refugee/health/ILO gains, yet failed at Vilna (1920) and Corfu (1923) while Locarno (1925) and Kellogg-Briand (1928) bypassed Geneva.',
    },
    {
      year: '1929–1933',
      event: 'Great Depression, Manchurian Crisis & Disarmament Collapse',
      significance:
        'Wall Street Crash wrecked cooperation via tariffs; Japan staged Mukden (1931), ignored the year-late Lytton Report (1932), and quit (1933) just before Hitler quit Geneva in Oct 1933.',
    },
    {
      year: '1935–1936',
      event: 'Abyssinian Crisis, Hoare-Laval Pact & Collapse of the League',
      significance:
        'Mussolini invaded Ethiopia with mustard gas; Britain kept Suez open, omitted oil, and leaked the secret Hoare-Laval Pact—killing Geneva and forging the 1936 Rome-Berlin Axis.',
    },
    {
      year: '1933–1936',
      event: 'Hitler’s Aims, Saar, Rearmament, Naval Pact & Rhineland',
      significance:
        'After the 1934 Dollfuss setback, Hitler won the 90% Saar vote (1935), unveiled the Luftwaffe/conscription, split Allies via the Naval Pact, and remilitarised the Rhineland unopposed (Mar 1936).',
    },
    {
      year: '1936–1939',
      event: 'Guernica, Anschluss (Mar 38), Munich (Sep 38) & Prague (Mar 39)',
      significance:
        'Spanish Civil War air terror and the Axis cleared Anschluss (Mar 1938); Chamberlain’s Munich deal ceded Sudetenland excluding Prague and Moscow until March 1939 Prague ended Appeasement.',
    },
    {
      year: 'Aug–Sep 1939',
      event: 'Nazi-Soviet Pact (23 Aug), Poland Invaded (1 Sep) & War (3 Sep)',
      significance:
        'After failed Moscow talks, Hitler and Stalin signed the Nazi-Soviet Pact secretly partitioning Poland; Blitzkrieg struck on 1 September and Britain and France declared war on 3 September 1939.',
    },
  ];

  const fences = {
    1: {
      fence: '1918–1920',
      warn: 'Part 1 focuses strictly on Peacemaking (Armistice, Big Three aims, Versailles terms, Allied/German reactions, sister treaties, and 1919 fairness debate).',
    },
    2: {
      fence: '1920–1936',
      warn: 'Part 2 tracks the League of Nations from its 1920 Covenant and 1920s disputes/diplomacy through the 1929 Depression, Manchuria (1931–33), and Abyssinia (1935–36).',
    },
    3: {
      fence: '1933–3 Sep 1939',
      warn: 'Part 3 ends cleanly with the British and French declarations of war on 3 September 1939—do not drift into 1940–45 WWII campaigns!',
    },
  };

  const keyTopics = specData.sections.map((sec, sIdx) => {
    const ktNum = sec.keyTopicNumber || sIdx + 1;
    const f = fences[ktNum];
    const secTitleClean = cleanSpecText(sec.title || sec.keyTopic);
    const subTopics = sec.topics.map((top, tIdx) => {
      const lessonIdx = (ktNum - 1) * 4 + tIdx;
      const lesson = unitData.lessons[lessonIdx];
      const code = `${ktNum}.${tIdx + 1}`;
      const cleanTopTitle = cleanSpecText(top.title);
      const cleanPoints = top.points.map(cleanSpecText);
      const anchors = [
        {
          id: `kt${ktNum}_${tIdx + 1}_a1`,
          title: `${lesson.workbook_stages[0].title} & ${lesson.workbook_stages[1].title}`,
          dateTag: lesson.workbook_stages[0].date,
          lessonIndex: lessonIdx,
          recallPrompt: lesson.workbook_stages[0].question,
          facts: [
            lesson.narrative_blocks[0].level_4,
            lesson.narrative_blocks[1].level_4,
            `Specification focus: ${cleanPoints.slice(0, Math.ceil(cleanPoints.length / 2)).join('; ').replace(/[()]/g, '')}.`,
          ],
          examLens: {
            lensType: 'AQA Paper 1 Sec B (8145/1B/B)',
            points: [
              { label: 'Q1 Source Analysis (4m)', text: `Combine 1–2 concrete details from Source A with contextual knowledge on ${lesson.workbook_stages[0].title.toLowerCase()}.` },
              { label: 'Q2 Utility of Sources B & C (12m)', text: `Evaluate content, provenance (at exact date), and own knowledge on BOTH sources plus a verdict.` },
              { label: 'Q3 Write an Account (8m)', text: `Trace 2–3 linked causal phases showing how events increased international tension.` },
            ],
          },
          questionSearchTerm: lesson.vocab[0].term.toLowerCase(),
        },
        {
          id: `kt${ktNum}_${tIdx + 1}_a2`,
          title: `${lesson.workbook_stages[2].title}, ${lesson.workbook_stages[3].title} & ${lesson.workbook_stages[4].title}`,
          dateTag: lesson.workbook_stages[3].date,
          lessonIndex: lessonIdx,
          recallPrompt: lesson.workbook_stages[3].question,
          facts: [
            lesson.narrative_blocks[2].level_4,
            lesson.narrative_blocks[3].level_4,
            `${lesson.narrative_blocks[4].level_4} (${cleanPoints.slice(Math.ceil(cleanPoints.length / 2)).join('; ').replace(/[()]/g, '')}).`,
          ],
          examLens: {
            lensType: 'AQA Paper 1 Sec B (8145/1B/B)',
            points: [
              { label: 'Q2 Utility (12m)', text: `Never criticise a source anachronistically for events after its date; explain cartoon purpose seriously.` },
              { label: 'Q3 Account (8m)', text: `Connect turning points across ${lesson.visual_story_sheet.datesBadge} to wider crisis.` },
              { label: 'Q4 Statement Essay (16m + 4 SPaG)', text: `Weigh the named factor against 2+ other factors with causal links and a sustained verdict.` },
            ],
          },
          questionSearchTerm: lesson.vocab[2].term.toLowerCase(),
        },
      ];

      return {
        id: `kt${ktNum}_${tIdx + 1}`,
        code,
        title: cleanTopTitle,
        dateFence: lesson.visual_story_sheet.datesBadge,
        outsideFenceTrap: f.warn,
        linkedLessonIndices: [lessonIdx],
        anchors,
      };
    });

    return {
      id: `kt${ktNum}`,
      number: ktNum,
      title: secTitleClean,
      dateFence: f.fence,
      outsideFenceWarning: f.warn,
      subTopics,
    };
  });

  return {
    unitId: UNIT_ID,
    optionCode: '8145/1B/B',
    paperLabel: 'AQA Paper 1 · Section B (Wider World Depth Study)',
    courseTitle: 'Conflict and Tension: The Inter-War Years, 1918–1939',
    examDateBoundary: '1918–1939',
    disclaimer: 'Aligned to AQA GCSE (9–1) History (8145/1B/B). Independent educational resource — not endorsed by AQA.',
    nonExaminedContextNote:
      'First World War alliances (1914–18) provide essential baseline context; Second World War battles after 3 September 1939 lie outside AQA Option 1B/B.',
    rescueTop10,
    keyTopics,
  };
}

// ============================================================================
// 5. COURSE GLOSSARY & TEACHER GUIDANCE SIDECARS
// ============================================================================
function buildGlossarySidecar() {
  const seen = new Set();
  const out = [];
  for (const lesson of unitData.lessons) {
    for (const v of lesson.vocab) {
      const key = v.term.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({
        term: v.term,
        pronunciation: v.pronunciation || v.term,
        definition: v.definition,
      });
    }
  }
  return out;
}

function buildTeacherGuidanceSidecar() {
  const lessonsObj = {};
  unitData.lessons.forEach((l, idx) => {
    lessonsObj[l.id] = {
      curriculum_link: l.teacher_notes.curriculum_link,
      discussion_question: l.enquiry,
      discussion_guidance: l.narrative_blocks[4].level_4,
      misconceptions: l.teacher_notes.misconceptions,
      send_adaptation: l.teacher_notes.send_adaptation,
      stretch_challenge: l.teacher_notes.stretch_challenge,
      safeguarding_impartiality:
        idx === 7
          ? 'Present the Abyssinian Crisis with dignified attention to Ethiopian sovereignty, Emperor Haile Selassie’s Geneva appeal, and resistance—interrogating European colonial double standards.'
          : idx >= 8
            ? 'Teach Nazi foreign aggression, Guernica civilian bombing, Anschluss Gestapo persecution, and the betrayal of Czech refugees with solemn historical dignity and zero dictator roleplay.'
            : null,
      source_context: l.teacher_notes.source_context,
    };
  });

  return {
    unit_id: UNIT_ID,
    unit_overview: {
      curriculum_focus:
        'AQA GCSE (9–1) History Paper 1 Section B Option BB: Conflict and Tension: The Inter-War Years, 1918–1939 (8145/1B/B).',
      disciplinary_threads:
        'Strict AQA Paper 1B Tariffs (40 marks + 4 SPaG = 44 marks, 60 mins): Q1 Source A supports/opposes — How do you know? (4m), Q2 How useful are Sources B and C? (12m), Q3 Write an account of how X caused international crisis (8m), Q4 Statement evaluation essay (16m + 4 SPaG).',
      non_specialist_summary:
        'AQA Option 1B/B traces international diplomacy across twenty-one inter-war years: Part 1 Peacemaking (Armistice, Big Three, Treaty of Versailles, reactions & sister treaties), Part 2 The League of Nations (Covenant, structure, 1920s successes/failures, Locarno, Great Depression, Manchuria & Abyssinia), and Part 3 Origins & Outbreak of WWII (Hitler’s aims, Rhineland, Spain/Axis, Anschluss, Munich Appeasement, Prague, Nazi-Soviet Pact & Poland).',
    },
    lessons: lessonsObj,
  };
}

// ============================================================================
// 6. PLENARY ARENA CORNERS, STANDOFFS & UNSEEN MOCK BANK
// ============================================================================
const CORNER_STYLES = [
  { corner: 'Corner 1', location: 'Front Left', color: '#dc2626', bg: '#fef2f2', border: '#fca5a5', badgeBg: '#fee2e2' },
  { corner: 'Corner 2', location: 'Front Right', color: '#2563eb', bg: '#eff6ff', border: '#93c5fd', badgeBg: '#dbeafe' },
  { corner: 'Corner 3', location: 'Back Left', color: '#d97706', bg: '#fffbeb', border: '#fcd34d', badgeBg: '#fef3c7' },
  { corner: 'Corner 4', location: 'Back Right', color: '#059669', bg: '#f0fdf4', border: '#86efac', badgeBg: '#dcfce7' },
];

function buildArenaCornersJs() {
  const out = {};
  unitData.lessons.forEach((l) => {
    const fc = l.four_corners;
    out[l.id] = {
      enquiry: fc.prompt,
      corners: fc.corners.map((c, idx) => ({
        ...CORNER_STYLES[idx],
        label: c.label.toUpperCase(),
        title: c.label,
        detail: c.summary,
        starter: `&ldquo;Our corner (${c.label}) mattered most because ${c.summary.charAt(0).toLowerCase()}${c.summary.slice(1).replace(/\.$/, '')}.&rdquo;`,
      })),
    };
  });
  return `/**
 * ARENA FOUR CORNERS: Conflict and Tension: The Inter-War Years, 1918–1939 (aqa_conflict_interwar)
 * 12 Curated Evaluative Historical Debates across Parts 1–3 (AQA 8145/1B/B).
 */
export const AQA_CONFLICT_INTERWAR_CORNERS = ${JSON.stringify(out, null, 2)};\n`;
}

const STANDOFF_DEBATES = [
  {
    prompt: 'Who drove the sharpest clashes in Paris (1919): Clemenceau’s Fear or Wilson’s Idealism?',
    left: { name: 'Historian A: French Security', title: 'Clemenceau’s Border Vulnerability', points: ['Invaded twice since 1870 with 1.4m dead, France demanded reparations and Rhineland separation.', 'French domestic rage left Clemenceau zero space for mild compromises.'] },
    right: { name: 'Historian B: Sheltered Idealism', title: 'Wilson’s Fourteen Points', points: ['Untouched by invasion, Wilson demanded self-determination and open diplomacy that threatened empires.', 'His clash with Lloyd George over freedom of the seas and colonies stalled talks for months.'] },
  },
  {
    prompt: 'Which term of Versailles angered Germany more: Article 231 & £6.6bn or Territorial Losses?',
    left: { name: 'Historian A: Honour & Economy', title: 'War Guilt & Reparations', points: ['Article 231 stained national pride and legally fastened £6.6bn debt payable until 1984.', 'Directly triggered the 1923 Ruhr Occupation and ruinous 200-billion-mark hyperinflation.'] },
    right: { name: 'Historian B: Map & Pride', title: 'Corridor, Danzig & Anschluss Ban', points: ['Stripping 13% of land and splitting East Prussia via the Polish Corridor left visible daily scars.', 'Denying self-determination to six million German speakers exposed glaring Allied double standards.'] },
  },
  {
    prompt: 'What made the 1919–1920 settlement more fragile: German Outrage or Allied Disunity?',
    left: { name: 'Historian A: Defeated Resentment', title: 'German & Hungarian Fury', points: ['Weimar democrats were smeared as "November Criminals", sparking the Kapp Putsch and assassinations.', 'Trianon stripped two-thirds of Hungary while Mustafa Kemal violently overturned Sèvres by 1923.'] },
    right: { name: 'Historian B: Fractured Victors', title: 'US Senate Exit & UK–France Split', points: ['US Senate rejection stripped Europe of American power and security guarantees immediately.', 'Britain questioned French toughness, leaving Paris isolated during the 1923 Ruhr crisis.'] },
  },
  {
    prompt: 'Was Versailles a Disastrous Failure (Keynes) or a Workable 1919 Compromise (MacMillan)?',
    left: { name: 'Historian A: Keynes’s Critique', title: 'Economic & Moral Flaws', points: ['Keynes and Will Dyson warned in 1919 that crushing reparations and Diktat humiliation bred revenge.', 'Placed three million Sudeten Germans under Prague and poisoned Weimar from birth.'] },
    right: { name: 'Historian B: 1919 Context', title: 'Milder Than Brest-Litovsk', points: ['Germany stripped 54% of Russian industry in 1918 yet kept 87% of its own land intact.', 'Dawes (1924), Locarno (1925), and Young (1929) proved peace worked until the 1929 Crash hit.'] },
  },
  {
    prompt: 'What weakened the League more in 1920: Absence of the USA or Structural Voting Flaws?',
    left: { name: 'Historian A: Missing Keystone', title: 'US Senate Isolationism', points: ['Without the world’s richest economy, Article 16 economic sanctions could never starve an aggressor.', 'Left war-weary Britain and France bearing global policing alone as a "victors’ club".'] },
    right: { name: 'Historian B: Built-in Paralysis', title: 'No Army & Unanimity Rule', points: ['Having zero standing army meant moral condemnation failed whenever dictators ignored shame.', 'Annual Assembly sessions, unanimity rules, and permanent Council vetoes stalled emergency action.'] },
  },
  {
    prompt: 'Was the League of Nations a Genuine Success or Already Failing in the Early 1920s?',
    left: { name: 'Historian A: Practical Triumphs', title: '1921 Rulings & Humanitarian Aid', points: ['Peacefully solved Aaland Islands, Upper Silesia (1921), and halted Greece in Bulgaria (1925).', 'Nansen Passports, Dame Rachel Crowdy, Health, Slavery, and ILO improved millions of lives.'] },
    right: { name: 'Historian B: Fatal Omen', title: 'Vilna (1920) & Corfu (1923)', points: ['France shielded Poland over Vilna while Mussolini shelled Corfu and bypassed Geneva via Paris.', 'Exposed double standards: tough on small states, timid toward permanent Council powers.'] },
  },
  {
    prompt: 'What destroyed 1920s optimism by 1933: The Great Depression or Hollow 1920s Diplomacy?',
    left: { name: 'Historian A: Economic Shock', title: '1929 Wall Street Crash', points: ['Recalled US loans halved global trade behind tariffs, drove Japan into Manchuria, and lifted Hitler.', 'Mass unemployment forced Britain and France to cut defence and dread trade sanctions.'] },
    right: { name: 'Historian B: Weak Foundations', title: 'Locarno Gaps & Empty Pacts', points: ['Stresemann refused to guarantee eastern borders at Locarno while Kellogg-Briand had zero teeth.', 'Twelve years of Allied failure to disarm handed Hitler an easy October 1933 exit pretext.'] },
  },
  {
    prompt: 'Which Crisis Damaged the League More: Manchuria (1931–33) or Abyssinia (1935–36)?',
    left: { name: 'Historian A: Deadly Precedent', title: 'Manchuria & Lytton Failure', points: ['First proved a permanent Council member could conquer land, defy a 42–1 vote, and walk out.', 'Taught watching Mussolini and Hitler that Geneva moved slowly and refused sanctions.'] },
    right: { name: 'Historian B: Final Death-Blow', title: 'Abyssinia & Hoare-Laval', points: ['Occurred on Europe’s doorstep where Britain held Suez and oil levers yet betrayed Ethiopia secretly.', 'Destroyed moral authority after Haile Selassie’s plea and forged the 1936 Rome-Berlin Axis.'] },
  },
  {
    prompt: 'Why Did Hitler Smash Versailles (1933–36): Allied Inaction or Hitler’s Shrewd Gambles?',
    left: { name: 'Historian A: Allied Paralysis', title: 'Naval Pact & Rhineland Passivity', points: ['July 1934 Dollfuss proved firm troops stopped Hitler, yet Britain broke Stresa via the 1935 Naval Pact.', '22,000 Rhineland troops had orders to retreat in March 1936—Allied inaction handed Hitler victory.'] },
    right: { name: 'Historian B: Calculated Timing', title: 'Saar Legality & Peace Speeches', points: ['Winning the legal 90% Saar Plebiscite and exploiting Abyssinia gave Hitler ideal openings.', 'Wrapping rearmament in soothing diplomacy kept democratic voters divided over risking war.'] },
  },
  {
    prompt: 'What Made the 1938 Anschluss Possible: Anglo-French Weakness or Mussolini’s Axis Switch?',
    left: { name: 'Historian A: Western Caution', title: 'Guernica Fear & Cabinet Crisis', points: ['Fears of Guernica-style bombing, French cabinet collapse, and military unreadiness blocked action.', 'Chamberlain argued Britain could not fight to keep two German-speaking states apart.'] },
    right: { name: 'Historian B: Italian Green Light', title: 'Rome-Berlin Axis Shift', points: ['In 1934 Italy alone stopped Hitler over Dollfuss; after Abyssinia and Spain, Mussolini dropped Austria.', 'Combined with Hitler’s rearmed Wehrmacht, losing Italy left Schuschnigg totally isolated.'] },
  },
  {
    prompt: 'Was Neville Chamberlain’s Appeasement at Munich a Vital Buy-Time Gamble or a Grave Blunder?',
    left: { name: 'Historian A: Realistic Buy-Time', title: 'RAF Fighters, Radar & Grief', points: ['Britain was militarily unready in 1938; Munich bought twelve months for Spitfires, Hurricanes, and radar.', 'Reflected WWI grief, Dominion reluctance, and united Britain once March 1939 Prague proved Hitler lied.'] },
    right: { name: 'Historian B: Costly Mistake', title: 'Lost Czechs & Alienated USSR', points: ['Churchill and Rathbone rightly warned concessions fed Hitler’s greed and betrayed democracy.', 'Surrendered Czech forts and Škoda arms while excluding Moscow—driving Stalin toward Berlin.'] },
  },
  {
    prompt: 'What Was the Decisive Cause of WWII in 1939: Hitler’s Aims or the Nazi-Soviet Pact?',
    left: { name: 'Historian A: Primary Driver', title: 'Hitler’s Expansionist Drive', points: ['From Mein Kampf to Prague and Poland, Hitler deliberately pushed every crisis toward Lebensraum.', 'Versailles, Depression, and Appeasement created openings—only Hitler chose aggressive war.'] },
    right: { name: 'Historian B: Immediate Trigger', title: '23 August 1939 Moscow Deal', points: ['Stalin’s secret Polish partition removed Hitler’s 1914 two-front fear overnight.', 'Convinced Berlin that Britain and France would cave in without Russia—triggering 1–3 September.'] },
  },
];

function buildArenaStandoffsJs() {
  const out = {};
  unitData.lessons.forEach((l, idx) => {
    const st = STANDOFF_DEBATES[idx];
    out[l.id] = {
      title: st.prompt,
      subtitle: l.title,
      roleA: {
        name: st.left.name,
        title: st.left.title,
        objective: st.left.points.join(' '),
        starter: `&ldquo;As ${st.left.name}, the historical evidence shows ${st.left.title.toLowerCase()} mattered most because...&rdquo;`,
        keyTerms: l.vocab.slice(0, 4).map((v) => v.term),
      },
      roleB: {
        name: st.right.name,
        title: st.right.title,
        objective: st.right.points.join(' '),
        starter: `&ldquo;As ${st.right.name}, ${st.right.title.toLowerCase()} is far more convincing because...&rdquo;`,
        keyTerms: l.vocab.slice(4, 8).map((v) => v.term),
      },
    };
  });
  return `/**
 * ARENA STANDOFFS: Conflict and Tension: The Inter-War Years, 1918–1939 (aqa_conflict_interwar)
 * 12 Respectful Historiographical Evaluation Debates across Parts 1–3 (AQA 8145/1B/B).
 * Strictly historian-vs-historian analytical framing (ZERO dictator roleplay).
 */
export const AQA_CONFLICT_INTERWAR_STANDOFFS = ${JSON.stringify(out, null, 2)};\n`;
}

// 12 Unseen AQA Paper 1B Additional Practice Questions across Lessons 1–12
const EXTRA_BANK_ITEMS = [
  {
    lesson: 'lesson_1', qCode: 'Q3', type: 'aqa_account_8', marks: 8, targetMins: 10,
    questionText: 'Write an account of how the devastated state of Europe in 1918–19 shaped disagreements among the Big Three at Paris.',
    l1: 'Europe was ruined after WWI with ten million dead. Clemenceau wanted to punish Germany, Wilson wanted peace, and Lloyd George wanted trade, so they disagreed.',
    l2: 'Following the November 1918 Armistice, ten million military deaths, flattened French farmland, and four collapsed empires created sharp urgency. Because France suffered 1.4 million dead and ruined mines, Clemenceau demanded crippling reparations and Rhineland separation. By contrast, untouched America allowed Wilson to champion Fourteen Points idealism, while Lloyd George guarded British trade and navy—forcing tense spring 1919 compromises.',
    l4: '<p>When the November 1918 Armistice ended four years of trench warfare, Europe’s uneven devastation immediately divided the Big Three in Paris. First, France’s physical ruin—1.4 million dead soldiers, flattened north-eastern coalmines, and two German invasions since 1870—drove Georges Clemenceau to demand permanent security through heavy reparations, Alsace-Lorraine, and an independent Rhineland buffer state. By contrast, the United States had entered late in 1917 with untouched cities, enabling Woodrow Wilson to champion his January 1918 Fourteen Points, self-determination, and a League of Nations without seeking revenge.</p><p>Second, Britain’s mixed post-war priorities deepened these clashes. Mourning 750,000 empire dead, David Lloyd George promised voters tough terms and rejected Wilson’s freedom of the seas to protect the Royal Navy, yet privately warned in March 1919 that bankrupting Germany—Britain’s second-largest pre-war trading partner—would destroy British jobs and spread Russian Communism.</p><p>Finally, amid spreading famine, Spanish flu, and Communist revolts across collapsed empires, the Big Three forged hurried spring compromises: fifteen-year Rhineland occupation instead of separation, League colonial mandates, and the Covenant embedded in Versailles—leaving every leader partly dissatisfied and Germany excluded.</p>',
  },
  {
    lesson: 'lesson_2', qCode: 'Q3', type: 'aqa_account_8', marks: 8, targetMins: 10,
    questionText: 'Write an account of how the territorial and military terms of the Treaty of Versailles created lasting tension in Europe.',
    l1: 'Germany lost land like Alsace-Lorraine and the Polish Corridor and had its army cut to 100,000 men, which made Germans angry.',
    l2: 'Signed as a Diktat on 28 June 1919, Versailles stripped 13% of Germany’s European land—returning Alsace-Lorraine, placing the Saar under League control, splitting East Prussia via the Polish Corridor, and banning Anschluss. Simultaneously, military restrictions capped the army at 100,000 volunteers, outlawed tanks, submarines, and an air force, and demilitarised the Rhineland—breeding fierce nationalist grievance because the Allies did not disarm.',
    l4: '<p>The territorial and military clauses of the June 1919 Treaty of Versailles immediately planted deep seeds of inter-war conflict across central Europe. First, stripping 13 per cent of Germany’s European territory and 10 per cent of its population violated German expectations of Woodrow Wilson’s Fourteen Points. Returning Alsace-Lorraine and placing the coal-rich Saar under League control for fifteen years crippled western industry, while creating the Polish Corridor severed East Prussia from mainland Germany, turned German-speaking Danzig into a League Free City, and banned Anschluss with Austria—leaving six million German speakers under foreign rule.</p><p>Second, severe one-sided military restrictions humiliated Germany’s proud armed tradition. Slashing the army to 100,000 volunteers, abolishing conscription, outlawing tanks, submarines, and any air force, and keeping the Rhineland permanently demilitarised left Germany feeling exposed to armed neighbours while victorious Allies refused matching disarmament.</p><p>Third, because German delegates were excluded from Paris and forced to sign under threat of invasion, these clauses merged into bitter hatred of a "Diktat". Nationalist groups immediately vowed revenge, giving extremists like Adolf Hitler ready-made territorial flashpoints—from the Rhineland to Danzig—that drove Europe back toward war by 1939.</p>',
  },
  {
    lesson: 'lesson_3', qCode: 'Q3', type: 'aqa_account_8', marks: 8, targetMins: 10,
    questionText: 'Write an account of how the wider peace treaties of 1919–1920 reshaped central Europe and created new sources of instability.',
    l1: 'The Allies signed treaties with Austria, Hungary, Bulgaria, and Turkey. New countries like Czechoslovakia and Poland were made, but many minorities were unhappy.',
    l2: 'Alongside Versailles, four sister treaties dismantled Germany’s defeated allies: Saint-Germain (1919) shrank Austria and banned union with Germany, Trianon (1920) stripped two-thirds of Hungary, Neuilly trimmed Bulgaria, and Sèvres broke up the Ottoman Empire until Turkish rebels forced Lausanne in 1923. While new states like Poland and Czechoslovakia freed millions, placing three million Sudeten Germans and Hungarians under foreign rule created lasting minority flashpoints.',
    l4: '<p>Between 1919 and 1920, four Paris sister treaties redrew central Europe, the Balkans, and the Middle East out of the wreckage of collapsed empires, bringing both liberation and dangerous instability. First, the Treaties of Saint-Germain (September 1919) and Trianon (June 1920) formally dismantled Austria-Hungary. Austria was reduced to a tiny landlocked republic capped at 30,000 troops and barred from uniting with Germany, while Hungary lost over two-thirds of its historic territory and three million ethnic Hungarians—breeding furious Hungarian revisionism. Simultaneously, Neuilly (1919) cut Bulgaria’s army and Aegean coastline.</p><p>Second, the August 1920 Treaty of Sèvres carved up the Ottoman Empire into British and French mandates, yet provoked armed rebellion by Turkish nationalists under Mustafa Kemal—who forced the Allies to replace Sèvres with the fairer Treaty of Lausanne in 1923, teaching future aggressors that Paris treaties could be overturned by force.</p><p>Third, although reborn Poland, Czechoslovakia, and Yugoslavia fulfilled self-determination for millions, tangled populations left explosive ethnic minorities across fragile borders—above all over three million German speakers inside Czechoslovakia’s Sudetenland—divided by new tariff walls and vulnerable to future Nazi exploitation.</p>',
  },
  {
    lesson: 'lesson_4', qCode: 'Q3', type: 'aqa_account_8', marks: 8, targetMins: 10,
    questionText: 'Write an account of how attitudes toward the fairness of the Treaty of Versailles shifted between 1919 and 1929.',
    l1: 'In 1919 many people cheered Versailles, but Keynes said it was unfair. In the 1920s the Dawes Plan and Locarno made things calmer.',
    l2: 'In June 1919, grieving British and French publics initially welcomed punishing Germany, yet doubts emerged quickly through Will Dyson’s May cartoon and John Maynard Keynes’s December 1919 bestseller condemning a "Carthaginian peace". By 1923, France’s Ruhr occupation deepened British sympathy for Germany, prompting peaceful revisions under the 1924 Dawes Plan, 1925 Locarno Treaties, and 1929 Young Plan until the Great Depression struck.',
    l4: '<p>Between 1919 and 1929, British and international attitudes toward the Treaty of Versailles shifted markedly from wartime relief to growing guilt and peaceful revision. First, in June 1919, war-weary Allied newspapers largely welcomed disarming Germany and charging reparations for deliberately flooded French mines—pointing out Versailles was far milder than Germany’s March 1918 Treaty of Brest-Litovsk. Yet prophetic criticisms surfaced immediately: Will Dyson’s May 1919 cartoon warned of "1940 Class" cannon fodder, and John Maynard Keynes’s December 1919 book branded Versailles an unworkable "Carthaginian peace".</p><p>Second, Germany’s 1923 Ruhr occupation and 200-billion-mark hyperinflation crisis accelerated British doubts about French harshness. Convinced Keynes had been right, London distanced itself from Paris and backed American intervention.</p><p>Third, between 1924 and 1929, pragmatic statesmen proved Versailles could be adjusted peacefully: the 1924 Dawes Plan brought US loans, the 1925 Locarno Treaties reconciled western borders, Germany joined the League Council in 1926, and the 1929 Young Plan cut reparations to £2 billion—yet lingering British guilt over 1919 later weakened resistance to Hitler in the 1930s.</p>',
  },
  {
    lesson: 'lesson_5', qCode: 'Q3', type: 'aqa_account_8', marks: 8, targetMins: 10,
    questionText: 'Write an account of how the US Senate’s rejection of the Treaty of Versailles weakened international peacekeeping in the 1920s.',
    l1: 'The US Senate refused to join the League of Nations in 1919–20. This made economic sanctions weak and left Britain and France in charge.',
    l2: 'Despite President Woodrow Wilson designing the League Covenant, isolationist US Senators like Henry Cabot Lodge feared foreign wars and rejected Versailles in 1919–20. America’s absence stripped away the "keystone" of the League bridge: Article 16 economic sanctions lost their bite because aggressors could keep trading with US firms, France lost its American security guarantee, and exhausted Britain and France were left carrying Geneva alone.',
    l4: '<p>The US Senate’s rejection of the Treaty of Versailles in 1919–1920 dealt a lasting structural blow to inter-war peacekeeping across three linked stages. First, even though President Woodrow Wilson had insisted on embedding the League Covenant into Versailles, Republican senators led by Henry Cabot Lodge feared Article 10 would drag American troops into European border wars. Voting down ratification left the world’s richest industrial nation permanently outside Geneva—captured memorably in <em>Punch</em>’s December 1919 cartoon "The Gap in the Bridge".</p><p>Second, American withdrawal immediately hollowed out the League’s strongest non-military weapon. Because Article 16 relied on economic sanctions rather than a standing army, US absence meant any sanctioned aggressor could simply keep purchasing oil, steel, and weapons from American companies—a fatal flaw later exposed in both Manchuria and Abyssinia.</p><p>Third, losing America’s security guarantee heightened French insecurity and fractured Allied leadership. Left carrying Geneva alone alongside excluded Germany and Soviet Russia, war-weary Britain and France repeatedly clashed over policy—with France building separate eastern alliances and prioritising national security over collective security throughout the 1920s.</p>',
  },
  {
    lesson: 'lesson_6', qCode: 'Q3', type: 'aqa_account_8', marks: 8, targetMins: 10,
    questionText: 'Write an account of how the 1923 Corfu Incident became an international crisis that damaged the League of Nations.',
    l1: 'An Italian general was killed in Greece in 1923. Mussolini bombed Corfu and bypassed the League, making Greece pay 50 million lire.',
    l2: 'When an Italian general was murdered mapping the Greek-Albanian frontier in August 1923, Mussolini blamed Greece without proof and ordered Italian warships to bombard and occupy Corfu, killing fifteen civilians. Although the League Council condemned Italy, Mussolini threatened to quit Geneva and leaned on the Paris Conference of Ambassadors; distracted by the Ruhr crisis, Britain and France caved in and forced Greece to apologise and pay 50 million lire.',
    l4: '<p>The August 1923 Corfu Incident rapidly escalated from a local frontier murder into the League of Nations’ sharpest early humiliation. First, when Italian General Tellini was assassinated on Greek soil while mapping the Greek-Albanian border, Fascist dictator Benito Mussolini instantly blamed Athens without evidence. Rejecting negotiation, Mussolini ordered Italian warships to bombard and occupy the Greek island of Corfu, killing fifteen civilians—including refugees—in blatant defiance of the Covenant.</p><p>Second, when Greece appealed to Geneva and the League Council prepared to condemn Italian aggression, Mussolini directly challenged the League’s authority. Sneering at "tiny republics in Geneva" and threatening to walk out of the Council, he demanded the dispute be moved to the separate Paris Conference of Ambassadors controlled by the great powers.</p><p>Third, self-interest triumphed over collective security. Because France was deeply entangled in the 1923 Ruhr occupation and reluctant to alienate Italy, Britain and France overruled Geneva and forced innocent Greece to apologise and pay fifty million lire before Mussolini withdrew. Corfu taught dictators a lethal lesson: threaten force and bypass Geneva, and the democracies would cave in—even exposing bitter double standards when Geneva swiftly fined small Greece over Bulgaria two years later.</p>',
  },
  {
    lesson: 'lesson_7', qCode: 'Q3', type: 'aqa_account_8', marks: 8, targetMins: 10,
    questionText: 'Write an account of how the World Disarmament Conference of 1932–1933 ended in failure.',
    l1: 'Countries met in Geneva in 1932 to cut weapons, but France feared Germany and Hitler walked out in October 1933.',
    l2: 'Delayed twelve years after the Covenant promised disarmament, the World Disarmament Conference opened in February 1932 amid Great Depression suspicion and Japan’s Manchurian invasion. Although sixty nations passed polite bans on chemical weapons, France refused to cut its army to Germany’s 100,000-man Versailles cap without security guarantees, while Germany demanded equal arms—giving Chancellor Adolf Hitler an ideal excuse to walk out of both the conference and the League in October 1933.',
    l4: '<p>The collapse of the 1932–1933 World Disarmament Conference extinguished one of the League Covenant’s four core founding aims through three converging pressures. First, timing was disastrous. Although the Covenant had pledged global disarmament in 1920, twelve years of bickering meant sixty nations only gathered in Geneva in February 1932—right after the 1929 Great Depression had bred economic nationalism and Japan had just invaded Manchuria. Delegates passed toothless resolutions against bombing civilians while refusing to scrap their own tanks or warships.</p><p>Second, the talks deadlocked over the bitter Franco-German security dilemma. Germany insisted that either heavily armed neighbours disarm to its 100,000-man Versailles limit or grant Germany equal armaments. Terrified of a larger, resurgent neighbour—especially after Adolf Hitler became Chancellor in January 1933—France flatly refused to disarm without ironclad British military guarantees.</p><p>Third, Hitler seized upon Allied hypocrisy with deadly propaganda skill. Claiming Germany was being treated as a "second-class nation", he stormed out of both the Disarmament Conference and the League of Nations on 14 October 1933, immediately launching secret rearmament and turning the mid-1930s into an unstoppable European arms race.</p>',
  },
  {
    lesson: 'lesson_8', qCode: 'Q3', type: 'aqa_account_8', marks: 8, targetMins: 10,
    questionText: 'Write an account of how the Manchurian Crisis (1931–1933) became an international crisis that weakened the League of Nations.',
    l1: 'Japan staged the Mukden Incident in 1931 and invaded Manchuria. The League took a year to write the Lytton Report and did not impose sanctions, so Japan left in 1933.',
    l2: 'Hit by Depression tariffs that wrecked silk exports, Japan’s Kwantung Army staged the September 1931 Mukden railway explosion as a pretext to conquer Chinese Manchuria and create puppet Manchukuo. When China appealed under Article 16, Geneva spent a full year sending Lord Lytton to investigate; although the Assembly voted 42–1 approving the October 1932 Lytton Report condemning Japan, Britain and France feared losing Asian trade and imposed zero sanctions—allowing Yosuke Matsuoka to walk out in March 1933.',
    l4: '<p>The Manchurian Crisis of 1931–1933 escalated from a staged railway blast into the League of Nations’ first fatal great-power defeat across three stages. First, devastated by American Great Depression tariffs that ruined vital Japanese silk exports, ambitious officers of Japan’s Kwantung Army secretly dynamited a section of the South Manchuria Railway in the September 1931 Mukden Incident. Blaming Chinese saboteurs, they overran all of coal-rich Manchuria by February 1932 and installed deposed emperor Pu Yi over puppet state Manchukuo.</p><p>Second, Geneva’s sluggish machinery played directly into Japan’s hands. Rather than imposing swift Article 16 economic sanctions, the League dispatched Lord Victor Lytton by sea on a fact-finding inquiry that took a full twelve months to publish its October 1932 report—allowing Japan to cement military control on the ground.</p><p>Third, when the Assembly voted 42 to 1 in February 1933 endorsing Lytton’s verdict that Japan must withdraw, great-power self-interest paralysed enforcement. With the wealthy USA absent and Depression-hit Britain unwilling to risk Singapore or Hong Kong in a distant Pacific war, Geneva imposed zero sanctions. Chief delegate Yosuke Matsuoka simply marched out and announced Japan leaving the League in March 1933, proving to Mussolini and Hitler that aggression paid.</p>',
  },
  {
    lesson: 'lesson_9', qCode: 'Q3', type: 'aqa_account_8', marks: 8, targetMins: 10,
    questionText: 'Write an account of how the March 1936 Remilitarisation of the Rhineland became an international turning point.',
    l1: 'Hitler sent 22,000 troops into the demilitarised Rhineland in March 1936. Britain and France did nothing, so Hitler built forts and felt stronger.',
    l2: 'Exploiting Anglo-French distraction over Abyssinia and citing a new Franco-Soviet pact as pretext, Hitler sent 22,000 lightly armed troops across the Rhine on 7 March 1936—with secret orders to retreat if France fought. However, France faced elections and refused to act without Britain, while British leaders dismissed it as Germany walking into "its own backyard". Allied inaction let Hitler fortify his western frontier, silenced doubting generals, and convinced him the democracies would not stop future expansion.',
    l4: '<p>Adolf Hitler’s Remilitarisation of the Rhineland on 7 March 1936 transformed a reckless military bluff into the decisive turning point of inter-war European security. First, Hitler timed his gamble brilliantly. Knowing Britain and France were distracted by the Abyssinian Crisis and fractured since the June 1935 Anglo-German Naval Agreement, he used a new Franco-Soviet defence pact as pretext to send just 22,000 lightly armed soldiers into the zone permanently demilitarised by both Versailles and Locarno. Terrified of French retaliation, Hitler later admitted his forces carried orders to retreat immediately if France marched in.</p><p>Second, complete Allied inaction handed Hitler an effortless triumph. Paralysed by an approaching general election and exaggerated intelligence estimates, France refused to move without British support. In London, lingering guilt over Versailles—summed up by Lord Lothian’s remark that Germans were merely "going into their own backyard"—combined with Mediterranean naval stretch to prevent military intervention.</p><p>Third, the strategic consequences reshaped Europe permanently. Hitler swiftly built Siegfried Line fortifications along the Rhine, locking France behind concrete so it could no longer easily rescue eastern allies like Czechoslovakia or Poland, while silencing cautious German generals and convincing Hitler that democracies lacked the courage to resist him.</p>',
  },
  {
    lesson: 'lesson_10', qCode: 'Q3', type: 'aqa_account_8', marks: 8, targetMins: 10,
    questionText: 'Write an account of how the Spanish Civil War and Axis alliances (1936–1937) increased international tension in Europe.',
    l1: 'Hitler and Mussolini helped Franco in Spain and bombed Guernica in 1937. They then formed the Rome-Berlin Axis and Anti-Comintern Pact with Japan.',
    l2: 'When civil war erupted in Spain in July 1936, Hitler and Mussolini broke non-intervention pledges to arm General Franco while Britain and France stayed neutral. Germany’s Luftwaffe Condor Legion tested Blitzkrieg dive-bombing by flattening Guernica in April 1937—terrifying British and French voters about future air raids. Simultaneously, fighting together forged the Rome-Berlin Axis (1936) and Anti-Comintern Pact with Japan (1936–37), removing Italian protection over Austria and stretching Britain across three global theatres.',
    l4: '<p>Between July 1936 and November 1937, the Spanish Civil War and the emergence of the Axis alliance bloc dramatically shifted European power toward the dictators. First, when right-wing rebels under General Franco rose against Spain’s elected Republic, Britain and France clung to a Non-Intervention Agreement to avoid wider war. Hitler and Mussolini brazenly broke their pledges, pouring troops, tanks, and aircraft into Spain to crush Communism and install a friendly fascist regime on France’s southern border.</p><p>Second, Nazi intervention turned Spain into a terrifying rehearsal for modern aerial warfare. In April 1937, Germany’s Luftwaffe Condor Legion flattened the undefended Basque market town of Guernica, killing hundreds of civilians. Shocking dispatches in British and French newspapers hardened fears that "the bomber will always get through", pushing democratic governments even deeper into Appeasement.</p><p>Third, shared combat cemented two transformative alliances: the autumn 1936 Rome-Berlin Axis and the 1936–37 Anti-Comintern Pact uniting Germany, Japan, and Italy against the USSR. Crucially, Mussolini abandoned his 1934 protection of Austrian independence—opening Vienna to Anschluss—while British defence chiefs warned Chamberlain that confronting three global aggressors simultaneously was impossible.</p>',
  },
  {
    lesson: 'lesson_11', qCode: 'Q4', type: 'aqa_essay_16_spag', marks: 20, targetMins: 24,
    questionText: '"The exclusion of the USSR was the most damaging consequence of the Munich Agreement (September 1938)." How far do you agree with this statement? Explain your answer.',
    l1: 'Leaving out the USSR at Munich made Stalin distrust Britain and France, leading to the Nazi-Soviet Pact. However, Munich also betrayed Czechoslovakia and made Hitler think Britain was weak.',
    l2: 'Excluding the USSR from Munich despite its Czech defence pact was hugely damaging because it convinced Stalin that Britain and France hoped to steer Hitler eastward, planting the seed for the August 1939 Nazi-Soviet Pact. However, locking out Czechoslovakia was equally devastating, surrendering its border forts, 35-division army, and (by March 1939) Škoda arms works. Furthermore, Munich convinced Hitler democracies were "little worms" who would never fight, while its supporters note it bought twelve months for RAF Spitfires and radar. Overall, losing Czechoslovakia and alienating Stalin together crippled Allied deterrence.',
    l4: '<p>The deliberate exclusion of the Soviet Union from the September 1938 Munich Conference was unquestionably one of the most strategically damaging blunders of the inter-war era. Despite holding a mutual defence treaty with Czechoslovakia alongside France, Joseph Stalin was not even invited to Munich while Britain, France, Germany, and Italy carved up central Europe behind closed doors. As Soviet Foreign Minister Maxim Litvinov protested, watching capitalist democracies sacrifice a mutual ally confirmed Stalin’s darkest fear: that London and Paris hoped to channel Hitler’s <em>Lebensraum</em> ambitions eastward against Russia. That deep distrust directly poisoned the summer 1939 Anglo-French-Soviet talks and prepared Stalin’s shock pivot to the August 1939 Nazi-Soviet Pact—the immediate spark of war.</p><p>Yet focusing exclusively on Moscow understates the massive, immediate military blow inflicted by locking Czechoslovakia itself out of the room. Forced to wait in a Munich hotel while President Beneš was told to surrender the Sudetenland or fight alone, Prague lost its modern mountain fortifications, key rail links, and coalmines overnight. In military terms, Britain and France threw away a loyal, modern 35-division Czech army—and when German tanks rolled into defenceless Prague six months later on 15 March 1939, Hitler captured the giant Škoda armaments works intact to equip Wehrmacht divisions.</p><p>A third grave consequence was the psychological effect on Adolf Hitler himself. Watching Chamberlain fly three times to Germany and proclaim "peace for our time" over a scrap of paper convinced Hitler that Western leaders were "little worms" who lacked the courage to fight. That contempt fuelled his brazen occupation of Prague in March 1939 and his fatal miscalculation that Britain would never honour its Polish guarantee in September 1939.</p><p>To be balanced, Munich did carry one significant silver lining that limits calling it wholly catastrophic: it bought twelve crucial months for Britain’s RAF to mass-produce Spitfire and Hurricane fighters and complete coastal radar chains, while Hitler’s March 1939 betrayal finally unified British and Empire opinion behind resisting aggression.</p><p>Overall, while Munich’s betrayal of Czechoslovakia inflicted the sharpest immediate military loss and emboldened Hitler directly, I strongly agree that excluding the USSR was its single most fatal long-term diplomatic consequence. Without the Soviet Union’s Red Army—the only great power bordering Poland—Britain and France could neither deter Hitler in August 1939 nor prevent the Nazi-Soviet Pact from unlocking the Second World War.</p>',
  },
  {
    lesson: 'lesson_12', qCode: 'Q3', type: 'aqa_account_8', marks: 8, targetMins: 10,
    questionText: 'Write an account of how events between March and September 1939 led directly to the outbreak of the Second World War.',
    l1: 'In March 1939 Hitler took Prague and Britain guaranteed Poland. In August Hitler and Stalin signed the Nazi-Soviet Pact, then Germany invaded Poland on 1 September and Britain declared war on 3 September.',
    l2: 'Hitler’s 15 March 1939 occupation of Prague shattered Appeasement, prompting the 31 March British and French guarantee to Poland. However, Anglo-French-Soviet talks broke down over slow British envoys and Polish refusal to admit Soviet troops, leading sworn enemies Hitler and Stalin to sign the 23 August 1939 Nazi-Soviet Pact with a secret Polish partition protocol. Freed from a two-front war, Hitler launched Blitzkrieg into Poland on 1 September; honouring their pledge, Britain and France declared war on 3 September 1939.',
    l4: '<p>Between March and September 1939, a rapid diplomatic chain reaction converted central European tension into the Second World War. First, Hitler’s 15 March 1939 occupation of Prague—conquering non-German Czechs and seizing the Škoda works—destroyed Appeasement overnight. Realising Poland stood next, Britain and France issued their 31 March guarantee pledging to fight immediately if Hitler attacked Danzig or the Polish Corridor.</p><p>Second, geography made a Soviet alliance essential to defend Poland, yet summer 1939 Anglo-French-Soviet talks collapsed completely. Deeply distrustful since Munich, Stalin resented Britain sending low-ranking officials slowly by boat while Poland flatly refused to let Red Army troops cross its soil. Seizing his chance, Stalin stunned the world on 23 August 1939 by signing the Nazi-Soviet Pact with Hitler—buying rearmament time and eastern buffer land through a secret protocol partitioning Poland in half.</p><p>Third, the pact cleared Hitler’s final obstacle. Freed from Imperial Germany’s 1914 nightmare of a two-front war—and gambling that Britain would cave in without Russia—Hitler opened Blitzkrieg against Westerplatte and Poland on 1 September 1939. When Berlin ignored Britain’s final 11:00 a.m. ultimatum on 3 September, Chamberlain and France honoured their Polish guarantee and declared war, leaving Hitler stunned as Europe plunged into world war.</p>',
  },
];

function buildMockExamBankJs() {
  const lessonsObj = {};
  for (const item of EXTRA_BANK_ITEMS) {
    if (item.marks === 8) {
      lessonsObj[item.lesson] = [
        {
          id: `aqa_conflict_interwar_${item.lesson}_extra_q3`,
          mockId: 'aqa_conflict_interwar_1b_practice',
          qCode: item.qCode,
          mockTitle: 'AQA Paper 1 Sec B (8145/1B/B) Practice Station',
          paperCode: 'AQA Paper 1B (8145/1B/B)',
          type: item.type,
          marks: 8,
          targetMins: 10,
          questionText: item.questionText,
          stimulus: [],
          sourceExtract: '',
          modelAnswer: item.l4,
          model_tiers: {
            tier_2m: {
              title: '2/8 Simple Narrative',
              score: '2 / 8 Marks',
              level: 'Level 1 (Basic Description)',
              text: `<p>${item.l1}</p>`,
              verdict: 'Level 1 (2/8) — Basic chronological story; add explicit causal links explaining HOW tension escalated.',
            },
            tier_5m: {
              title: '5/8 Developed Account',
              score: '5 / 8 Marks',
              level: 'Level 3 (Developed Analysis)',
              text: `<p>${item.l2}</p>`,
              verdict: 'Level 3 (5/8) — Clear chronological phases linked to international consequences.',
            },
            tier_8m: {
              title: '8/8 Grade 9 Exam ★',
              score: '8 / 8 Marks',
              level: 'Level 4 Top (Complex Analytical Account)',
              badge: 'AQA 1B Benchmark',
              text: item.l4,
              verdict: 'Level 4 (8/8) — Analytical narrative tracing 3 linked causal phases and wider international tension (~250–310w).',
            },
          },
          pdfUrl: '/pdfs/aqa_conflict_interwar_mastery_pack_FULL.pdf',
          mockUrl: '/pdfs/aqa_conflict_interwar_mastery_pack_FULL.pdf',
        },
      ];
    } else {
      lessonsObj[item.lesson] = [
        {
          id: `aqa_conflict_interwar_${item.lesson}_extra_q4`,
          mockId: 'aqa_conflict_interwar_1b_practice',
          qCode: item.qCode,
          mockTitle: 'AQA Paper 1 Sec B (8145/1B/B) Practice Station',
          paperCode: 'AQA Paper 1B (8145/1B/B)',
          type: item.type,
          marks: 16,
          spag_marks: 4,
          total_marks: 20,
          targetMins: 24,
          questionText: item.questionText,
          stimulus: [],
          sourceExtract: '',
          modelAnswer: item.l4,
          model_tiers: {
            tier_4m: {
              title: '4/20 Simple Agreement',
              score: '4 / 20 Marks',
              level: 'Level 1 (General Statements)',
              text: `<p>${item.l1}</p>`,
              verdict: 'Level 1 — Simple points; develop the named factor and 2+ other factors with precise dates and links.',
            },
            tier_12m: {
              title: '12/20 Balanced Multi-Factor',
              score: '12 / 20 Marks',
              level: 'Level 3 (Developed Factors)',
              text: `<p>${item.l2}</p>`,
              verdict: 'Level 3 — Strong coverage of multiple factors; show how factors interacted for Level 4.',
            },
            tier_20m: {
              title: '20/20 Grade 9 Exam ★',
              score: '16 + 4 SPaG',
              level: 'Level 4 Top (Complex Sustained Verdict)',
              badge: 'AQA 1B Benchmark',
              text: item.l4,
              verdict: 'Level 4 (16+4 SPaG) — Named factor + 2+ other factors, causal links, sustained verdict (~450–540w).',
            },
          },
          pdfUrl: '/pdfs/aqa_conflict_interwar_mastery_pack_FULL.pdf',
          mockUrl: '/pdfs/aqa_conflict_interwar_mastery_pack_FULL.pdf',
        },
      ];
    }
  }

  return `/**
 * AQA GCSE (9–1) Paper 1 Section B Option BB (8145/1B/B):
 * Conflict and Tension: The Inter-War Years, 1918–1939
 * Unseen Additional Practice Question Bank across Lessons 1–12.
 *
 * Strictly calibrated to AQA 8145/1B/B tariffs (Q3 8m Account & Q4 16m+4 SPaG) with 3-level model_tiers.
 */
export const MOCK_BANK_AQA_CONFLICT_INTERWAR = ${JSON.stringify({ aqa_conflict_interwar: lessonsObj }, null, 2)};\n`;
}

function main() {
  const tl = buildTimelineSidecar();
  writeDualJson('timelines', tl);

  const sa = buildStageAnswersSidecar();
  writeDualJson('stage_answers', sa);

  const mm = buildMindmapSidecar();
  writeDualJson('mindmaps', mm);

  const st = buildSpecTreeSidecar();
  writeDualJson('spec_trees', st);

  const gl = buildGlossarySidecar();
  writeDualJson('glossary', gl);

  const tg = buildTeacherGuidanceSidecar();
  writeDualJson('teacher_guidance', tg);

  fs.mkdirSync(path.join(ROOT, 'src', 'engine', 'arena_corners'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'src', 'engine', 'arena_standoffs'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'src', 'engine', 'arena_corners', `${UNIT_ID}.js`), buildArenaCornersJs(), 'utf8');
  fs.writeFileSync(path.join(ROOT, 'src', 'engine', 'arena_standoffs', `${UNIT_ID}.js`), buildArenaStandoffsJs(), 'utf8');
  fs.writeFileSync(path.join(ROOT, 'src', 'engine', `mock_exam_bank_${UNIT_ID}.js`), buildMockExamBankJs(), 'utf8');

  console.log(
    `✅ Built all aqa_conflict_interwar sidecars & engine banks: ${tl.milestones.length} timeline milestones, 60 Spotlight stages, 5-ring mindmap, spec tree, ${gl.length} glossary terms, teacher guidance, arena corners/standoffs & unseen mock bank.`,
  );
}

main();
