/**
 * Bespoke 12-Lesson Cinema Quick Story Authoring Script for
 * Cambridge IGCSE History (0470/0977) — Option B Core (`cie_20c_core`).
 *
 * Follows `.agents/skills/cinema-quick-story-engine/SKILL.md` v3 Spoken-Clarity Standard:
 *   - Cast A (odd KTs: KT1 L1–2, KT3 L5–6, KT5 L9–10): rev_female_modern_gb + rev_male_northern_gb
 *   - Cast B (even KTs: KT2 L3–4, KT4 L7–8, KT6 L11–12): rev_female_scottish_gb + rev_male_modern_gb
 *   - 10 beats/lesson (b0 orienting 18–28w, b1 immersion 32–42w, b2–b6 34–44w,
 *     b7 compareImages[3] + strip3.rows[3], b8–b9 isPullBack + verdict3.cards[3])
 *   - Zero static portraits, zero image repeats in b2–b6, zero camera-only deictics,
 *     zero spoken "Source A–F", avgWps <= 14.5, maxSentWords <= 24.
 *
 * Output: data/quick_story_cinema/cie_20c_core.json
 */
import fs from 'node:fs';
import path from 'node:path';
import { HISTORYSTEP_REVISION_VOICES } from './studio_voice_registry.mjs';
import { expandBritishDatesForSpeech } from './spoken_date_normalizer.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const OUT_PATH = path.join(ROOT, 'data', 'quick_story_cinema', 'cie_20c_core.json');

const CAST_A = {
  A: { speaker: 'Presenter A', voiceKey: 'rev_female_modern_gb', style: HISTORYSTEP_REVISION_VOICES.rev_female_modern_gb.style },
  B: { speaker: 'Presenter B', voiceKey: 'rev_male_northern_gb', style: HISTORYSTEP_REVISION_VOICES.rev_male_northern_gb.style },
};
const CAST_B = {
  A: { speaker: 'Presenter A', voiceKey: 'rev_female_scottish_gb', style: HISTORYSTEP_REVISION_VOICES.rev_female_scottish_gb.style },
  B: { speaker: 'Presenter B', voiceKey: 'rev_male_modern_gb', style: HISTORYSTEP_REVISION_VOICES.rev_male_modern_gb.style },
};

function applyPhonetics(raw) {
  let s = String(raw || '');
  const reps = [
    [/\bClemenceau\b/g, 'Klem-on-so'],
    [/\bVersailles\b/g, 'Ver-sigh'],
    [/\bCompiègne\b/g, 'Kom-pyen'],
    [/\bDiktat\b/g, 'Dik-taht'],
    [/\bStresemann\b/g, 'Shtray-zuh-man'],
    [/\bRentenmark\b/g, 'Ren-ten-mark'],
    [/\bVilna\b/g, 'Vil-nah'],
    [/\bAaland\b/g, 'Oh-land'],
    [/\bManchukuo\b/g, 'Man-choo-kwo'],
    [/\bHaile Selassie\b/g, 'High-lee Se-lass-ee'],
    [/\bAbyssinia\b/g, 'Ab-iss-in-yah'],
    [/\bAnschluss\b/g, 'Ahn-shloos'],
    [/\bSudetenland\b/g, 'Soo-day-ten-land'],
    [/\bLebensraum\b/g, 'Lay-bens-rowm'],
    [/\bWehrmacht\b/g, 'Vair-makht'],
    [/\bDanzig\b/g, 'Dahn-tsig'],
    [/\bWałęsa\b/g, 'Vah-wen-sah'],
    [/\bWalesa\b/g, 'Vah-wen-sah'],
    [/\bGdańsk\b/g, 'Guh-dansk'],
    [/\bGdansk\b/g, 'Guh-dansk'],
    [/\bDubček\b/g, 'Doob-chek'],
    [/\bDubcek\b/g, 'Doob-chek'],
    [/\bBrezhnev\b/g, 'Brezh-nyev'],
    [/\bKhrushchev\b/g, 'Kroosh-choff'],
    [/\bNagy\b/g, 'Nodj'],
    [/\bGorbachev\b/g, 'Gor-bah-choff'],
    [/\bGlasnost\b/g, 'Glaz-nost'],
    [/\bPerestroika\b/g, 'Per-ess-troy-kah'],
    [/\bMy Lai\b/g, 'Mee Lye'],
    [/\bNguyễn Thị Bình\b/g, 'Ngwen Tee Bin'],
    [/\bInchon\b/g, 'In-chon'],
    [/\bPanmunjom\b/g, 'Pan-moon-jom'],
    [/\bCu Chi\b/g, 'Koo Chee'],
    [/\bViet Cong\b/g, 'Vee-et Kong'],
    [/\bHo Chi Minh\b/g, 'Hoh Chee Min'],
    [/\bSchabowski\b/g, 'Sha-bov-skee'],
    [/\b£6\.6 billion\b/g, 'six point six billion pounds'],
    [/\b£6\.6bn\b/g, 'six point six billion pounds'],
    [/\b\$13 billion\b/g, 'thirteen billion dollars'],
    [/\b132 billion\b/g, 'one hundred and thirty-two billion'],
    [/\b100,000\b/g, 'one hundred thousand'],
    [/\b1\.4 million\b/g, 'one point four million'],
    [/\b10 million\b/g, 'ten million'],
    [/\b2\.5 million\b/g, 'two point five million'],
    [/\b58,000\b/g, 'fifty-eight thousand'],
    [/\b(\d{1,2})[–-](\d{1,2})\s+([A-Z][a-z]+)\b/g, 'between $1 and $2 $3'],
  ];
  for (const [rx, to] of reps) s = s.replace(rx, to);
  return expandBritishDatesForSpeech(s);
}

function buildLesson({ lessonId, num, ktNum, shortTitle, takeaway, cover, graphics, beats, quickCheck }) {
  const cast = ktNum % 2 === 1 ? CAST_A : CAST_B;
  const fullBeats = beats.map((b, i) => {
    const slot = i === 0 ? cast.A : (i % 2 === 1 ? cast.A : cast.B);
    const out = {
      id: `b${i}`,
      label: b.label,
      speaker: slot.speaker,
      voiceKey: slot.voiceKey,
      style: slot.style,
      image: b.image,
      caption: b.caption,
      sourceTag: b.sourceTag,
      sourceMeta: b.sourceMeta,
      graphicIdx: b.graphicIdx,
      scale: b.scale ?? (i === 0 || i >= 8 ? 1 : (i === 1 ? 1.56 : 1.13)),
      originX: b.originX ?? 50,
      originY: b.originY ?? 48,
      isPullBack: b.isPullBack ?? (i >= 8),
      pauseBeforeSec: b.pauseBeforeSec ?? (i === 0 ? 0.12 : 0.08),
      pauseAfterSec: b.pauseAfterSec ?? (i === 9 ? 1.5 : 0.16),
      text: b.text,
      ttsText: applyPhonetics(b.ttsText || b.text),
    };
    if (b.compareImages) out.compareImages = b.compareImages;
    return out;
  });
  return { lessonId, num, shortTitle, takeaway, cover, graphics, beats: fullBeats, quickCheck };
}

const gPair = (badge, date, top, connector, bottom) => ({ type: 'pair', badge, date, top, connector, bottom });
const gHeroBullets = (badge, date, kicker, num, sub, tone, bullets) => ({ type: 'hero_bullets', badge, date, kicker, num, sub, tone, bullets });
const gHeroActions = (badge, date, kicker, num, sub, actions) => ({ type: 'hero_actions', badge, date, kicker, num, sub, actions });
const gStrip3 = (badge, date, rows) => ({ type: 'strip3', badge, date, rows });
const gVerdict3 = (badge, date, cards) => ({ type: 'verdict3', badge, date, cards });

const lessons = [
  // ===================== L1 (KT1 · Cast A) =====================
  buildLesson({
    lessonId: 'lesson_1', num: '01', ktNum: 1,
    shortTitle: 'Paris Peace Conference & Versailles Terms',
    takeaway: 'Rival Allied aims forced compromises in Paris, producing the Treaty of Versailles with territorial cuts, military limits, War Guilt, and reparations.',
    cover: {
      title: 'Why Did Paris Produce the Harsh Treaty of Versailles in 1919?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'How did three victorious allies with clashing aims settle Germany’s fate in June 1919?',
      hookSub: 'Press Play to unpack Wilson, Clemenceau, Lloyd George, and the main clauses of Versailles.',
      sourceLabel: 'Key Evidence',
      provenance: 'US Signal Corps photograph of the Big Four in Paris, May 1919 (Public Domain).',
      image: '/images/aqa_conflict_interwar/l01_banner_big_four_paris_1919.jpg',
    },
    graphics: [
      gPair('Paris 1919', 'Jan–Jun 1919', { kicker: 'ALLIED VICTORY', title: 'Three Rival Aims', sub: '**Wilson, Clemenceau** & **Lloyd George** disagreed', tone: 'gold' }, '→', { kicker: 'ONE SETTLEMENT', title: 'Fragile Compromise', sub: 'Nobody got **everything** they wanted', tone: 'red' }),
      gPair('Armistice', '11 Nov 1918', { kicker: 'COMPIÈGNE', title: 'War Ends', sub: 'Germany surrendered **without allied invasion**', tone: 'blue' }, '↓', { kicker: 'SHATTERED EUROPE', title: '1.4 Million Dead', sub: 'French losses drove **demands for security**', tone: 'red' }),
      gHeroBullets('Big Three Clash', '1919', 'CLEMENCEAU VS WILSON', '14 Points', 'Idealism met **hard French security**', 'gold', [
        'Wilson wanted **League of Nations** & self-determination',
        'Clemenceau demanded **buffer zones** & crushing weakness',
        'Lloyd George feared **ruining British trade**',
      ]),
      gHeroActions('Territory & Army', '28 Jun 1919', 'TREATY OF VERSAILLES', '100,000', 'Strict cap placed on the **German army**', [
        { label: '1 · LAND LOST', title: '13% of Germany', sub: '**Alsace-Lorraine**, Polish Corridor & colonies', tone: 'red' },
        { label: '2 · DISARMAMENT', title: 'No Air Force', sub: 'Tiny navy, **no tanks**, demilitarised Rhineland', tone: 'blue' },
      ]),
      gHeroBullets('War Guilt', '1919–1921', 'ARTICLE 231', '£6.6 Billion', 'Reparations fixed **two years later**', 'red', [
        'Germany forced to accept **sole war blame**',
        'No German delegates **invited to talks**',
        'Treaty branded a dictated peace, or **Diktat**',
      ]),
      gPair('Rhineland', '1919', { kicker: 'BUFFER ZONE', title: 'No German Troops', sub: 'Allies occupied the **west bank for 15 years**', tone: 'blue' }, '+', { kicker: 'LEAGUE MANDATES', title: 'Colonies Taken', sub: 'Run by **Britain, France** & Allies', tone: 'gold' }),
      gStrip3('Three Aims', '1919', [
        { label: 'FRANCE', title: 'Security First', sub: 'Clemenceau sought weak Germany', tone: 'red' },
        { label: 'USA', title: 'Idealism', sub: 'Wilson backed League & fair peace', tone: 'blue' },
        { label: 'BRITAIN', title: 'Balance', sub: 'Lloyd George guarded trade & navy', tone: 'gold' },
      ]),
      gVerdict3('1919 Verdict', '28 Jun 1919', [
        { kicker: 'COMPROMISE', title: 'Rivals Split', sub: 'No ally left Paris fully satisfied', tone: 'gold' },
        { kicker: 'HARSH TERMS', title: 'Deep Shock', sub: 'War Guilt & land cuts stung', tone: 'red' },
        { kicker: 'FUTURE RISK', title: 'German Anger', sub: 'Excluded Germany rejected the Diktat', tone: 'blue' },
      ]),
    ],
    beats: [
      { label: '1. Opening Paris Talks', image: '/images/aqa_conflict_interwar/l01_banner_big_four_paris_1919.jpg', caption: 'Allied leaders outside Woodrow Wilson’s Paris residence, May 1919.', sourceTag: 'PARIS · 1919', sourceMeta: 'US Signal Corps · Public Domain', graphicIdx: 0, text: 'In 1919, victorious leaders met in Paris to rebuild peace after the First World War. <short pause> Their sharp disagreements forged the Treaty of Versailles.' },
      { label: '2. Silence After War', image: '/images/aqa_conflict_interwar/l01_b1_compiegne_armistice_1918.jpg', caption: 'Armistice signing carriage at Compiègne, November 1918.', sourceTag: 'ARMISTICE · 1918', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 1, text: 'The guns stopped in November 1918 at Compiègne. <short pause> Northern France lay ruined, and 1.4 million French soldiers were dead. Yet German soil was untouched. French leaders wanted strict security against future invasion.' },
      { label: '3. Rival Big Three', image: '/images/aqa_conflict_interwar/l01_b2_devastated_france_1918.jpg', caption: 'Ruined Ypres Cloth Hall after Allied victory in 1918.', sourceTag: 'CLASHING AIMS', sourceMeta: 'Imperial Archive · Public Domain', graphicIdx: 2, text: 'Georges Clemenceau demanded a crushed Germany and huge reparations. <short pause> American president Woodrow Wilson offered Fourteen Points and a League of Nations. Britain’s David Lloyd George stood between them, protecting trade and the Royal Navy.' },
      { label: '4. Forced Compromises', image: '/images/aqa_conflict_interwar/l04_banner_paris_conference_table_1919.jpg', caption: 'Delegates seated at the Paris Peace Conference table, 1919.', sourceTag: 'COMPROMISE', sourceMeta: 'Paris Conference · Public Domain', graphicIdx: 5, text: 'Months of fierce debate forced messy compromises. <short pause> France did not split Germany apart. Instead, Allies demilitarised the Rhineland and occupied it for fifteen years. Germany’s colonies became mandates run by Britain and France.' },
      { label: '5. Land & Military Cuts', image: '/images/aqa_conflict_interwar/l02_b4_german_weapons_destroyed_1919.jpg', caption: 'Disarming German artillery under Versailles treaty inspection.', sourceTag: 'DISARMAMENT', sourceMeta: 'Archival Record · Public Domain', graphicIdx: 3, text: 'Versailles cut thirteen per cent of German land. <short pause> Alsace-Lorraine returned to France, and the Polish Corridor split East Prussia away. Germany’s army shrank to 100,000 men. Tanks, submarines, and military aircraft were banned.' },
      { label: '6. War Guilt & Bill', image: '/images/aqa_conflict_interwar/l02_b1_versailles_treaty_cover_1919.jpg', caption: 'Cover of the published Treaty of Versailles, June 1919.', sourceTag: 'ARTICLE 231', sourceMeta: 'Official Treaty · Public Domain', graphicIdx: 4, text: 'Article 231 hit hardest of all. <short pause> It blamed Germany and its allies for starting the entire war. That clause unlocked reparations of £6.6 billion, fixed in 1921. Excluded from talks, Germans called it a Diktat.' },
      { label: '7. Signed at Versailles', image: '/images/aqa_conflict_interwar/l02_b2_orpen_versailles_1919.jpg', caption: 'William Orpen’s painting of the signing in the Hall of Mirrors, 1919.', sourceTag: 'SIGNING · 1919', sourceMeta: 'Orpen Painting · Public Domain', graphicIdx: 4, text: 'On 28 June 1919, German ministers signed inside the Hall of Mirrors. <short pause> Outside, crowds celebrated peace. Inside, delegates already sensed resentment rising. One British adviser warned the treaty risked another war.' },
      { label: '8. Comparing the Big Three', image: '/images/aqa_conflict_interwar/unit_cover_versailles_hall_of_mirrors_1919.jpg', caption: 'Hall of Mirrors during the 1919 Versailles settlement.', sourceTag: 'SYNTHESIS', sourceMeta: 'Versailles · 1919', graphicIdx: 6, compareImages: [
        { src: '/images/aqa_conflict_interwar/cinema/l01_wilson_paris_1918.jpg', label: 'WILSON (USA)', sub: 'League & idealism', tone: 'blue' },
        { src: '/images/aqa_conflict_interwar/l01_b2_devastated_france_1918.jpg', label: 'CLEMENCEAU (FRANCE)', sub: 'Security & revenge', tone: 'red' },
        { src: '/images/aqa_conflict_interwar/cinema/l01_allied_leaders_paris_1919.jpg', label: 'LLOYD GEORGE (UK)', sub: 'Trade & navy', tone: 'gold' },
      ], text: 'Compare those three leaders side by side. <short pause> Wilson arrived from safe American cities. Clemenceau lived beside a deadly border. Lloyd George faced angry British voters yet needed German trade to recover fast.' },
      { label: '9. Why Nobody Won Fully', image: '/images/aqa_conflict_interwar/l01_banner_big_four_paris_1919.jpg', caption: 'Full frame of the Big Four outside Wilson’s Paris residence.', sourceTag: 'VERDICT', sourceMeta: 'Paris · 1919', graphicIdx: 7, text: 'Every clause carried tension inside it. <short pause> Too harsh to win German consent, yet too soft for French generals who wanted Germany broken forever, the settlement satisfied almost nobody.' },
      { label: '10. Fragile Peace Ahead', image: '/images/aqa_conflict_interwar/l01_banner_big_four_paris_1919.jpg', caption: 'The Paris Peace Conference shaped Europe’s next two decades.', sourceTag: 'TAKEAWAY', sourceMeta: 'Key Question 1 · 1919', graphicIdx: 7, text: 'Versailles ended the First World War, yet left bitterness alive across Germany. <short pause> Next, we see how reparations, crisis, and hyperinflation tested whether that peace was truly fair.' },
    ],
    quickCheck: [
      { q: 'Why did Clemenceau push much harder for German weakness than Wilson?', opts: ['France suffered invasion and 1.4 million dead soldiers', 'France wanted to abolish Britain’s navy', 'Wilson sought revenge over Alsace-Lorraine'], ans: 0, fb: 'Northern France was devastated and Germany had invaded twice since 1870.' },
      { q: 'What did Article 231 of the Treaty of Versailles do?', opts: ['Allowed Germany to keep submarines', 'Placed sole blame for starting the war on Germany', 'Invited German delegates into the League'], ans: 1, fb: 'War Guilt legally justified reparations set at £6.6 billion in 1921.' },
      { q: 'What happened to Germany’s overseas colonies in 1919?', opts: ['Returned to Germany within five years', 'Given directly to the United States', 'Run by Allied powers as League mandates'], ans: 2, fb: 'Mandates allowed Wilson to bend pure self-determination and keep the League inside the treaty.' },
    ],
  }),

  // ===================== L2 (KT1 · Cast A) =====================
  buildLesson({
    lessonId: 'lesson_2', num: '02', ktNum: 1,
    shortTitle: 'Impact on Germany to 1923 & Treaty Fairness',
    takeaway: 'Versailles sparked political shock, the 1923 Ruhr occupation, and hyperinflation in Germany—fuelling fierce debate over whether the settlement was fair.',
    cover: {
      title: 'Was the Treaty of Versailles Fair—or Did It Push Germany Into Crisis?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'How did the treaty shake Germany to its core by 1923, and how fair were the terms?',
      hookSub: 'Press Play to trace street protests, the Ruhr crisis, hyperinflation, and historians’ debate.',
      sourceLabel: 'Key Evidence',
      provenance: 'Crowds gathered outside Versailles during the treaty signing, 28 June 1919 (Public Domain).',
      image: '/images/aqa_conflict_interwar/l02_banner_versailles_crowd_1919.jpg',
    },
    graphics: [
      gPair('German Shock', '1919–1920', { kicker: 'DIKTAT OUTRAGE', title: 'Stab-in-the-Back Myth', sub: 'Nationalists blamed **Weimar politicians**', tone: 'red' }, '→', { kicker: 'UNREST', title: 'Armed Uprisings', sub: '**Kapp Putsch** & political murders', tone: 'gold' }),
      gHeroActions('Ruhr Crisis', 'Jan 1923', 'REPARATIONS DEFAULT', '1923', 'French and Belgian troops seized **coal & steel**', [
        { label: '1 · DEFAULT', title: 'Missed Timber & Coal', sub: 'Germany fell behind on **payments**', tone: 'red' },
        { label: '2 · PASSIVE RESISTANCE', title: 'Workers Struck', sub: 'Government printed **worthless paper money**', tone: 'gold' },
      ]),
      gHeroBullets('Hyperinflation', 'Late 1923', 'COLLAPSE OF THE MARK', 'Billions', 'Prices changed **every single hour**', 'red', [
        'Savings of **middle-class families** vanished overnight',
        'Bread cost **billions of marks** by autumn 1923',
        '**Stresemann** ended resistance & launched **Rentenmark**',
      ]),
      gPair('Unfair Case', 'Critics', { kicker: 'KEYNES & GERMANS', title: 'Too Harsh & Hypocritical', sub: 'Excluded Germany; **crushed recovery**', tone: 'red' }, '+', { kicker: 'DOUBLE STANDARD', title: '14 Points Bent', sub: 'Germans denied **self-determination**', tone: 'gold' }),
      gPair('Fair Case', 'Defenders', { kicker: 'BREST-LITOVSK', title: 'Harsher German Precedent', sub: '1918 treaty took **huge Russian land**', tone: 'blue' }, '+', { kicker: 'RECONSTRUCTION', title: 'Rapid Recovery', sub: 'Steel output **rebounded by 1927**', tone: 'green' }),
      gPair('Brest-Litovsk', 'Mar 1918', { kicker: 'GERMANY ON RUSSIA', title: 'Brutal Terms', sub: '34% of population & **54% of industry**', tone: 'blue' }, '↓', { kicker: 'VERSAILLES DEBATE', title: 'Context Matters', sub: 'War damage in **France & Belgium** was real', tone: 'gold' }),
      gStrip3('Fairness Test', '1919–1923', [
        { label: 'ECONOMIC', title: 'Crushing Shock', sub: 'Ruhr crisis & hyperinflation hit savers', tone: 'red' },
        { label: 'POLITICAL', title: 'Fragile Republic', sub: 'Kapp Putsch & extremist anger rose', tone: 'gold' },
        { label: 'DEFENCE', title: 'Real War Damage', sub: 'Harsher than Brest-Litovsk? No.', tone: 'blue' },
      ]),
      gVerdict3('Key Question 1', '1923', [
        { kicker: 'REAL HARM', title: '1923 Crisis', sub: 'Ruhr occupation broke German trust', tone: 'red' },
        { kicker: 'FAIRNESS CASE', title: 'Allied Limits', sub: 'Clemenceau faced real invasion fears', tone: 'blue' },
        { kicker: 'BALANCED VIEW', title: 'Flawed Peace', sub: 'Harsh enough to anger, not stop revival', tone: 'gold' },
      ]),
    ],
    beats: [
      { label: '1. Peace Meets Outrage', image: '/images/aqa_conflict_interwar/l02_banner_versailles_crowd_1919.jpg', caption: 'Crowds gathered at Versailles in June 1919 as the treaty was signed.', sourceTag: 'VERSAILLES · 1919', sourceMeta: 'Library of Congress · Public Domain', graphicIdx: 0, text: 'In 1919, celebrations in Paris masked furious anger inside Germany. <short pause> Over the next four years, crisis shook the new republic.' },
      { label: '2. Backlash in Berlin', image: '/images/aqa_conflict_interwar/l03_b1_german_protest_versailles_1919.jpg', caption: 'German protest rally outside the Reichstag against the treaty, 1919.', sourceTag: 'BERLIN · 1919', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 0, text: 'Thousands marched against Versailles in Berlin. <short pause> Right-wing nationalists spread the false stab-in-the-back myth, blaming Weimar politicians for surrender. In 1920, angry Freikorps rebels launched the Kapp Putsch, nearly toppling the elected government.' },
      { label: '3. Occupation of the Ruhr', image: '/images/aqa_conflict_interwar/l03_b2_ruhr_occupation_1923.jpg', caption: 'French troops stationed inside Germany’s Ruhr industrial region, 1923.', sourceTag: 'RUHR · 1923', sourceMeta: 'Bundesarchiv · Public Domain', graphicIdx: 1, text: 'Crisis struck hardest in January 1923. <short pause> When Germany defaulted on reparations, French and Belgian troops marched into the Ruhr. They seized factories and mines. German leaders ordered passive resistance, telling workers to strike.' },
      { label: '4. Money Turns Worthless', image: '/images/aqa_germany/l03_b4_hyperinflation_children_1923.jpg', caption: 'German children playing with stacked, worthless banknotes in 1923.', sourceTag: 'HYPERINFLATION', sourceMeta: 'Bundesarchiv · Public Domain', graphicIdx: 2, text: 'Paying striking workers drained the treasury, so Berlin printed cash relentlessly. <short pause> Prices doubled hourly. Life savings vanished. In August 1923, Gustav Stresemann became Chancellor, ended resistance in September, and introduced the Rentenmark in November.' },
      { label: '5. Why Critics Called It Unfair', image: '/images/aqa_conflict_interwar/l04_b2_danzig_free_city_1920.jpg', caption: 'Danzig harbour, separated from Germany as a Free City in 1920.', sourceTag: 'UNFAIR CASE', sourceMeta: 'Archival Record · Public Domain', graphicIdx: 3, text: 'Economist John Maynard Keynes warned Versailles would wreck European recovery. <short pause> Critics noted Germans were shut out of talks and denied self-determination. Splitting Danzig and East Prussia away looked hypocritical beside Wilson’s Fourteen Points.' },
      { label: '6. Defending the Settlement', image: '/images/aqa_conflict_interwar/l03_b4_masaryk_czechoslovakia_1918.jpg', caption: 'Tomáš Masaryk addressing crowds supporting new states in Central Europe.', sourceTag: 'JUSTIFIED CASE', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 4, text: 'Yet defenders argued the treaty matched real wartime damage. <short pause> France needed cash to rebuild ruined towns and coal mines. Germany also kept strong industry and regained high steel output quickly once recovery began.' },
      { label: '7. Compare With Brest-Litovsk', image: '/images/aqa_conflict_interwar/cinema/l04_brest_litovsk_signing_1918.jpg', caption: 'Signing of the harsh Treaty of Brest-Litovsk between Germany and Russia, 1918.', sourceTag: 'PRECEDENT · 1918', sourceMeta: 'Archival Record · Public Domain', graphicIdx: 5, text: 'German outrage also ignored its own 1918 Treaty of Brest-Litovsk. <short pause> That deal stripped Russia of massive farmland, railways, and industry. Measured against Brest-Litovsk, Versailles looked far less extreme than critics claimed.' },
      { label: '8. Weighing Three Angles', image: '/images/aqa_conflict_interwar/cinema/l03_hyperinflation_reichsbank_1923.jpg', caption: 'Queues outside the Reichsbank during the 1923 economic crisis.', sourceTag: 'SYNTHESIS', sourceMeta: 'Germany · 1919–1923', graphicIdx: 6, compareImages: [
        { src: '/images/aqa_conflict_interwar/l03_b1_german_protest_versailles_1919.jpg', label: 'POLITICAL SHOCK', sub: 'Anger & uprisings', tone: 'red' },
        { src: '/images/aqa_germany/l03_b4_hyperinflation_children_1923.jpg', label: 'HYPERINFLATION', sub: 'Savings wiped out', tone: 'gold' },
        { src: '/images/aqa_conflict_interwar/cinema/l04_brest_litovsk_signing_1918.jpg', label: '1918 PRECEDENT', sub: 'Harsh Brest-Litovsk', tone: 'blue' },
      ], text: 'Put all three angles together. <short pause> Versailles clearly fuelled dangerous political resentment and economic panic in 1923. Still, Germany’s leaders had imposed even harsher terms on Russia just one year before Paris.' },
      { label: '9. Judgement on Fairness', image: '/images/aqa_conflict_interwar/l02_banner_versailles_crowd_1919.jpg', caption: 'Crowds outside Versailles on 28 June 1919.', sourceTag: 'VERDICT', sourceMeta: 'Key Question 1 · 1919–1923', graphicIdx: 7, text: 'Versailles was understandable in the heat of 1919, yet deeply flawed. <short pause> By leaving Germany humiliated but powerful, it failed to secure lasting peace—giving extremists a lasting grievance.' },
      { label: '10. Building a Peacekeeper', image: '/images/aqa_conflict_interwar/l02_banner_versailles_crowd_1919.jpg', caption: 'Hope now shifted to the new League of Nations in Geneva.', sourceTag: 'TAKEAWAY', sourceMeta: 'Next: League of Nations', graphicIdx: 7, text: 'Stresemann stabilised Germany after 1923, aided by American loans. <short pause> Now attention turned to Geneva, where the League of Nations faced its first tests of global peacekeeping.' },
    ],
    quickCheck: [
      { q: 'Why did French and Belgian troops occupy the Ruhr in January 1923?', opts: ['Germany declared war on Belgium', 'Germany fell behind on reparations payments', 'Britain refused to join the League'], ans: 1, fb: 'France sent troops to seize coal and goods directly after Germany defaulted on payments.' },
      { q: 'Which Chancellor stabilised Germany in late 1923 with the Rentenmark?', opts: ['Gustav Stresemann', 'Adolf Hitler', 'Georges Clemenceau'], ans: 0, fb: 'Stresemann ended passive resistance in September and replaced worthless marks with the Rentenmark in November.' },
      { q: 'Which 1918 treaty do historians use to argue Versailles was not uniquely harsh?', opts: ['Treaty of Locarno', 'Treaty of Rapallo', 'Treaty of Brest-Litovsk'], ans: 2, fb: 'Germany forced Russia to surrender huge swathes of land and industry at Brest-Litovsk.' },
    ],
  }),

  // ===================== L3 (KT2 · Cast B) =====================
  buildLesson({
    lessonId: 'lesson_3', num: '03', ktNum: 2,
    shortTitle: 'League Organisation & 1920s Peacekeeping',
    takeaway: 'Missing major powers and lacking its own army, the League settled minor disputes and improved health and refugee care, yet stumbled at Vilna and Corfu.',
    cover: {
      title: 'How Successful Was the League of Nations in the 1920s?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'Could a world parliament without America or an army actually keep Europe peaceful?',
      hookSub: 'Press Play to inspect Geneva’s structure, 1920s border crises, and humanitarian victories.',
      sourceLabel: 'Key Evidence',
      provenance: 'First Assembly of the League of Nations in Geneva, 1920 (Public Domain).',
      image: '/images/aqa_conflict_interwar/l05_banner_league_assembly_geneva_1920.jpg',
    },
    graphics: [
      gPair('Geneva 1920', '1920', { kicker: 'NEW HOPE', title: 'Collective Security', sub: 'Nations pledged to **act together**', tone: 'blue' }, '↓', { kicker: 'CORE FLAW', title: 'USA Stayed Out', sub: 'No army; **unanimous votes** slowed action', tone: 'red' }),
      gHeroBullets('Weak Structure', '1920–1929', 'THE LEAGUE COVENANT', '0 Troops', 'Sanctions relied on **reluctant members**', 'red', [
        '**Assembly** met once a year; every vote unanimous',
        '**Council** held major powers: Britain, France, Italy, Japan',
        '**Germany & USSR** absent when League opened',
      ]),
      gHeroActions('1920s Disputes', '1920–1921', 'MIXED EARLY RECORD', '1921', 'Small states obeyed; **strong states ignored**', [
        { label: '1 · VILNA (1920)', title: 'Poland Kept City', sub: 'League protested; **France backed Poland**', tone: 'red' },
        { label: '2 · AALAND (1921)', title: 'Peaceful Deal', sub: 'Sweden & Finland **accepted League ruling**', tone: 'green' },
      ]),
      gPair('Corfu 1923', 'Aug 1923', { kicker: 'MUSSOLINI’S TEST', title: 'Shelled Greek Island', sub: 'Italian dictator **ignored Geneva**', tone: 'red' }, '→', { kicker: 'CONFERENCE', title: 'Greece Forced to Pay', sub: 'Big powers **undermined the League**', tone: 'gold' }),
      gPair('Bulgaria 1925', 'Oct 1925', { kicker: 'SMALL STATE CLASH', title: 'Greece Invaded Bulgaria', sub: 'League ordered **immediate halt**', tone: 'blue' }, '→', { kicker: 'SUCCESS', title: 'Greece Withdrew', sub: 'Proved rules worked **without big-power veto**', tone: 'green' }),
      gHeroBullets('Humanitarian Work', '1920s', 'COMMISSIONS & AGENCIES', '400,000', 'Refugees & POWs **returned home**', 'green', [
        '**Nansen Passport** helped stateless refugees travel',
        '**Health Committee** tackled malaria & leprosy',
        '**ILO** promoted safer hours and labour rights',
      ]),
      gStrip3('1920s Balance', '1920–1929', [
        { label: 'SUCCESS', title: 'Aaland & Bulgaria', sub: 'Small states obeyed peaceful rulings', tone: 'green' },
        { label: 'FAILURE', title: 'Vilna & Corfu', sub: 'Big powers bypassed Geneva rules', tone: 'red' },
        { label: 'HUMANITARIAN', title: 'Global Welfare', sub: 'Refugees, health & slavery tackled', tone: 'blue' },
      ]),
      gVerdict3('1920s Verdict', '1929', [
        { kicker: 'CORE FLAW', title: 'Structural Gaps', sub: 'Missing USA & no League army', tone: 'red' },
        { kicker: 'REAL VALUE', title: 'Agencies Shone', sub: 'Nansen & Health saved lives', tone: 'green' },
        { kicker: 'TRUE TEST', title: 'Untried Yet', sub: 'No depression or major war yet', tone: 'gold' },
      ]),
    ],
    beats: [
      { label: '1. Opening Geneva', image: '/images/aqa_conflict_interwar/l05_banner_league_assembly_geneva_1920.jpg', caption: 'Opening session of the League of Nations Assembly in Geneva, 1920.', sourceTag: 'GENEVA · 1920', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 0, text: 'In 1920, delegates filled Geneva to launch the League of Nations. <short pause> Over its first decade, peacekeeping mixed bright wins with warning signs.' },
      { label: '2. Built-In Weaknesses', image: '/images/aqa_conflict_interwar/l05_b2_palais_wilson_geneva.jpg', caption: 'Palais Wilson, first headquarters of the League of Nations in Geneva.', sourceTag: 'STRUCTURE', sourceMeta: 'Palais Wilson · CC BY-SA 4.0', graphicIdx: 1, text: 'Though Wilson invented the League, the US Senate refused to join. <short pause> Germany and the Soviet Union were absent too. Worse, the League had no army, and major decisions needed unanimous votes from rival governments.' },
      { label: '3. Vilna and Aaland', image: '/images/aqa_conflict_interwar/l05_b3_peace_palace_hague.jpg', caption: 'The Peace Palace at The Hague, home to the League’s World Court.', sourceTag: '1920–1921', sourceMeta: 'The Hague · Public Domain', graphicIdx: 2, text: 'Early border cases exposed double standards. <short pause> In 1920, Polish troops seized Vilna, yet France wanted Poland strong and blocked action. One year later, Sweden and Finland accepted a fair League ruling over the Aaland Islands.' },
      { label: '4. Bullying at Corfu', image: '/images/aqa_conflict_interwar/l06_b3_corfu_italian_occupation_1923.jpg', caption: 'Italian forces occupying the Greek island of Corfu in August 1923.', sourceTag: 'CORFU · 1923', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 3, text: 'In 1923, Italian generals were killed mapping Albania’s border. <short pause> Mussolini shelled and occupied Greek Corfu. Instead of backing Greece, Britain and France sidestepped the League and forced Greece to pay Italy compensation.' },
      { label: '5. Bulgaria Halts Fast', image: '/images/aqa_conflict_interwar/cinema/l06_league_mosul_map_1924.jpg', caption: 'Map illustrating League border arbitration work during the 1920s.', sourceTag: 'BULGARIA · 1925', sourceMeta: 'League Map · Public Domain', graphicIdx: 4, text: 'Two years later, the League looked far stronger. <short pause> Greek troops invaded Bulgaria after a border shooting. Geneva demanded an immediate cease-fire, threatened sanctions, and ordered Greece to pay fines. Because no big power intervened, Greece obeyed.' },
      { label: '6. Missing Keystone', image: '/images/aqa_conflict_interwar/l05_src_b_gap_in_the_bridge_1919.jpg', caption: 'Punch cartoon showing the United States missing from the League bridge, 1919.', sourceTag: '1919 CARTOON', sourceMeta: 'Punch · Public Domain', graphicIdx: 1, text: 'Punch magazine spotted the fatal weakness back in 1919. <short pause> Without American wealth and muscle, economic sanctions looked hollow. Britain and France quietly pursued their own interests whenever a serious aggressor challenged Geneva.' },
      { label: '7. Humanitarian Triumphs', image: '/images/aqa_conflict_interwar/l06_b5_nansen_passport_refugees.jpg', caption: 'Nansen Passport issued to stateless refugees during the 1920s.', sourceTag: 'AGENCIES', sourceMeta: 'Archival Artefact · Public Domain', graphicIdx: 5, text: 'Outside high diplomacy, League commissions achieved lasting good. <short pause> Fridtjof Nansen created passports for stateless refugees and sent 400,000 prisoners home. Health teams fought malaria and leprosy, while labour officers pushed safer factory hours.' },
      { label: '8. Comparing Three Records', image: '/images/aqa_conflict_interwar/cinema/l05_league_assembly_1923.jpg', caption: 'The League Assembly symbolised high hopes during the 1920s.', sourceTag: 'SYNTHESIS', sourceMeta: 'League · 1920–1929', graphicIdx: 6, compareImages: [
        { src: '/images/aqa_conflict_interwar/l05_b3_peace_palace_hague.jpg', label: 'AALAND & BULGARIA', sub: 'Small states obeyed', tone: 'green' },
        { src: '/images/aqa_conflict_interwar/l06_b3_corfu_italian_occupation_1923.jpg', label: 'CORFU (1923)', sub: 'Mussolini bypassed rules', tone: 'red' },
        { src: '/images/aqa_conflict_interwar/l06_b5_nansen_passport_refugees.jpg', label: 'NANSEN RELIEF', sub: 'Refugees & health wins', tone: 'blue' },
      ], text: 'Measure the 1920s record carefully. <short pause> Small disputes like Aaland and Bulgaria brought peaceful rulings, and agencies saved lives. Yet Corfu proved ambitious dictators could bully past Geneva when major powers blinked.' },
      { label: '9. Calm Before the Storm', image: '/images/aqa_conflict_interwar/l05_banner_league_assembly_geneva_1920.jpg', caption: 'Optimism peaked before the 1929 Great Depression struck.', sourceTag: 'VERDICT', sourceMeta: 'Key Question 2 · 1920s', graphicIdx: 7, text: 'Prosperity during the late 1920s masked Geneva’s structural cracks. <short pause> With America absent and major powers cautious, the League worked best when nations already wanted peace.' },
      { label: '10. Then 1929 Struck', image: '/images/aqa_conflict_interwar/l05_banner_league_assembly_geneva_1920.jpg', caption: 'The Great Depression shattered League cooperation after 1929.', sourceTag: 'TAKEAWAY', sourceMeta: 'Next: Manchuria & Abyssinia', graphicIdx: 7, text: 'Economic growth made diplomacy look easy during the Locarno era. <short pause> Once the Great Depression shattered world trade in 1929, ruthless empires stepped forward to test Geneva.' },
    ],
    quickCheck: [
      { q: 'Which major power invented the League yet never joined it?', opts: ['Britain', 'France', 'The United States'], ans: 2, fb: 'The US Senate refused to ratify the Treaty of Versailles or join Geneva.' },
      { q: 'What happened during the 1923 Corfu Crisis?', opts: ['Britain and France pushed Greece to pay Italy compensation', 'League troops evicted Mussolini by force', 'Germany invaded Corfu'], ans: 0, fb: 'Bypassing Geneva via the Conference of Ambassadors showed big powers feared alienating Italy.' },
      { q: 'What was a Nansen Passport used for?', opts: ['Banning Italian warships', 'Helping stateless refugees travel and resettle', 'Collecting German reparations'], ans: 1, fb: 'Fridtjof Nansen’s Refugee Commission gave legal identity papers to displaced people.' },
    ],
  }),

  // ===================== L4 (KT2 · Cast B) =====================
  buildLesson({
    lessonId: 'lesson_4', num: '04', ktNum: 2,
    shortTitle: 'Great Depression, Manchuria & Abyssinia',
    takeaway: 'The Great Depression wrecked global cooperation; Japan’s seizure of Manchuria and Italy’s invasion of Abyssinia destroyed the League’s credibility by 1936.',
    cover: {
      title: 'How Did Manchuria and Abyssinia Destroy the League of Nations?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'Why did collective security collapse completely when aggressive empires defied Geneva?',
      hookSub: 'Press Play to track the 1929 Crash, Manchuria, Abyssinia, and the secret Hoare-Laval Pact.',
      sourceLabel: 'Key Evidence',
      provenance: 'Japanese troops advancing after the Mukden Incident in Manchuria, 1931 (Public Domain).',
      image: '/images/aqa_conflict_interwar/l08_banner_japanese_troops_mukden_1931.jpg',
    },
    graphics: [
      gPair('1929 Crash', 'Oct 1929', { kicker: 'WALL STREET', title: 'Global Depression', sub: 'Trade collapsed; **unemployment soared**', tone: 'red' }, '→', { kicker: 'SELF-INTEREST', title: 'Empires Expanded', sub: 'Sanctions feared as **job killers**', tone: 'gold' }),
      gHeroActions('Manchuria', '1931–1933', 'JAPAN DEFIES GENEVA', '1 Year', 'Delay before **Lytton Report** condemned Japan', [
        { label: '1 · MUKDEN (1931)', title: 'Staged Sabotage', sub: 'Japan seized **Manchuria** & built Manchukuo', tone: 'red' },
        { label: '2 · WALKOUT (1933)', title: 'Zero Sanctions', sub: 'Japan simply **left the League**', tone: 'gold' },
      ]),
      gHeroBullets('Abyssinia', '1935–1936', 'MUSSOLINI INVADES', 'Suez Open', 'Britain refused to **close the canal**', 'red', [
        'Weak sanctions banned arms yet **skipped oil & coal**',
        'Secret **Hoare-Laval Pact** offered Italy two-thirds',
        'Emperor **Haile Selassie** warned Geneva in 1936',
      ]),
      gPair('Hoare-Laval', 'Dec 1935', { kicker: 'SECRET DEAL', title: 'Reward Aggression', sub: 'Britain & France **betrayed the Covenant**', tone: 'red' }, '↓', { kicker: 'LEAGUE DEAD', title: 'Credibility Lost', sub: 'Dictators saw **Geneva was toothless**', tone: 'gold' }),
      gPair('Manchuria Signal', '1933', { kicker: 'NO FORCE USED', title: 'Aggression Paid', sub: 'Hitler & Mussolini **watched closely**', tone: 'blue' }, '+', { kicker: 'DISARMAMENT', title: 'Talks Failed', sub: 'Germany quit Geneva in **October 1933**', tone: 'red' }),
      gHeroBullets('Death of League', '1936', 'FOUR FATAL CAUSES', '1936', 'Collective security **ceased to exist**', 'red', [
        'Depression ruined **economic willingness** to act',
        'Distance & **no army** stopped Manchuria action',
        'Britain & France feared **losing Italy** against Hitler',
      ]),
      gStrip3('Collapse Chain', '1929–1936', [
        { label: '1929', title: 'Depression', sub: 'Economic panic ended goodwill', tone: 'gold' },
        { label: '1931–1933', title: 'Manchuria', sub: 'Japan kept stolen land', tone: 'red' },
        { label: '1935–1936', title: 'Abyssinia', sub: 'Hoare-Laval killed League trust', tone: 'red' },
      ]),
      gVerdict3('1936 Verdict', 'Jun 1936', [
        { kicker: 'SELF-INTEREST', title: 'Weak Sanctions', sub: 'Oil & Suez stayed open', tone: 'red' },
        { kicker: 'MORAL COLLAPSE', title: 'Secret Pact', sub: 'Hoare-Laval betrayed small states', tone: 'gold' },
        { kicker: 'LESSON LEARNED', title: 'Hitler Emboldened', sub: 'Road to European war opened', tone: 'blue' },
      ]),
    ],
    beats: [
      { label: '1. Crisis in Manchuria', image: '/images/aqa_conflict_interwar/l08_banner_japanese_troops_mukden_1931.jpg', caption: 'Japanese infantry entering Mukden during the Manchurian invasion, 1931.', sourceTag: 'MUKDEN · 1931', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 0, text: 'In 1931, Japanese troops marched across Manchuria. <short pause> Over five years, depression and two invasions shattered the League of Nations.' },
      { label: '2. Wall Street Shock', image: '/images/aqa_conflict_interwar/l07_b4_wall_street_crash_1929.jpg', caption: 'Crowds gathered outside Wall Street after the October 1929 stock market crash.', sourceTag: 'DEPRESSION · 1929', sourceMeta: 'Library of Congress · Public Domain', graphicIdx: 0, text: 'The Wall Street Crash of 1929 triggered a worldwide Great Depression. <short pause> Trade shrank sharply and unemployment soared. Governments feared sanctions would cost jobs at home. Meanwhile, extremist leaders promised foreign conquest as a quick cure.' },
      { label: '3. Lytton Arrives Late', image: '/images/aqa_conflict_interwar/l08_b2_lytton_commission_manchuria_1932.jpg', caption: 'Members of the League’s Lytton Commission investigating Manchuria, 1932.', sourceTag: 'LYTTON · 1932', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 1, text: 'Japan blamed Chinese sabotage at Mukden and seized resource-rich Manchuria. <short pause> It set up a puppet state called Manchukuo. Geneva sent Lord Lytton’s team across the globe, taking a full year just to publish a condemning report.' },
      { label: '4. Japan Walks Out', image: '/images/aqa_conflict_interwar/l08_b3_matsuoka_league_walkout_1933.jpg', caption: 'Japanese delegate Yosuke Matsuoka walking out of the League Assembly, 1933.', sourceTag: 'WALKOUT · 1933', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 4, text: 'In February 1933, delegate Yosuke Matsuoka walked calmly out of Geneva. <short pause> No sanctions followed, and no League troops sailed east. European dictators learned a chilling lesson: determined empires could defy Geneva and keep their prizes.' },
      { label: '5. Italy Invades Abyssinia', image: '/images/aqa_conflict_interwar/l08_b4_italian_troops_abyssinia_1935.jpg', caption: 'Italian forces invading Abyssinia in East Africa, 1935.', sourceTag: 'ABYSSINIA · 1935', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 2, text: 'In October 1935, Mussolini invaded independent Abyssinia. <short pause> This crisis sat beside Britain’s Suez Canal. Yet London left the canal open to Italian warships. League sanctions banned arms, yet skipped vital supplies like oil and coal.' },
      { label: '6. Secret Hoare-Laval Deal', image: '/images/aqa_conflict_interwar/l08_src_d_abyssinia_manchuria_cartoon.jpg', caption: 'David Low’s satirical cartoon depicting the League trampled as a doormat.', sourceTag: 'BETRAYAL · 1935', sourceMeta: 'Political Cartoon · Public Domain', graphicIdx: 3, text: 'Worse arrived in December 1935. <short pause> Leaked plans revealed British and French ministers offering Mussolini two-thirds of Abyssinia secretly to keep him allied against Hitler. Public fury wrecked the Hoare-Laval Pact and destroyed League trust forever.' },
      { label: '7. Selassie Warns Geneva', image: '/images/aqa_conflict_interwar/l08_src_b_haile_selassie_geneva_1936.jpg', caption: 'Emperor Haile Selassie addressing the League of Nations, 30 June 1936.', sourceTag: 'GENEVA · 1936', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 5, text: 'In June 1936, Emperor Haile Selassie warned a silent Assembly. <short pause> It is us today, he said, and it will be you tomorrow. Delegates booed faintly, sanctions ended weeks later, and Italy kept Abyssinia.' },
      { label: '8. Comparing the Collapse', image: '/images/aqa_conflict_interwar/l05_b2_palais_wilson_geneva.jpg', caption: 'Geneva’s League headquarters saw collective security collapse by 1936.', sourceTag: 'SYNTHESIS', sourceMeta: '1929–1936', graphicIdx: 6, compareImages: [
        { src: '/images/aqa_conflict_interwar/l07_b4_wall_street_crash_1929.jpg', label: '1929 CRASH', sub: 'Cooperation died', tone: 'gold' },
        { src: '/images/aqa_conflict_interwar/l08_b3_matsuoka_league_walkout_1933.jpg', label: 'MANCHURIA (1933)', sub: 'Walkout unpunished', tone: 'red' },
        { src: '/images/aqa_conflict_interwar/l08_src_b_haile_selassie_geneva_1936.jpg', label: 'ABYSSINIA (1936)', sub: 'Betrayed by Pact', tone: 'red' },
      ], text: 'Connect the dominoes across seven years. <short pause> Depression killed economic courage. Manchuria proved aggression worked far from Europe. Abyssinia proved Britain and France valued secret power deals over the Covenant right on their own doorstep.' },
      { label: '9. Toothless by 1936', image: '/images/aqa_conflict_interwar/l08_banner_japanese_troops_mukden_1931.jpg', caption: 'By 1936, dictators knew collective security would not halt them.', sourceTag: 'VERDICT', sourceMeta: 'Key Question 2 · 1936', graphicIdx: 7, text: 'The League kept running humanitarian offices, yet died as a peacekeeper. <short pause> Its collapse freed Mussolini to partner with Hitler—and convinced Britain that keeping peace meant dealing directly with dictators.' },
      { label: '10. Hitler’s Chance Arrives', image: '/images/aqa_conflict_interwar/l08_banner_japanese_troops_mukden_1931.jpg', caption: 'With Geneva broken, Europe’s attention turned to Nazi Germany.', sourceTag: 'TAKEAWAY', sourceMeta: 'Next: Hitler’s Foreign Policy', graphicIdx: 7, text: 'As Italy drifted toward Berlin, Hitler watched the Hoare-Laval scandal unfold. <short pause> In March 1936, he gambled boldly inside the Rhineland.' },
    ],
    quickCheck: [
      { q: 'How long did the Lytton Commission take before publishing its Manchuria report?', opts: ['One week', 'One full year', 'Five years'], ans: 1, fb: 'By the time Geneva reported a year later, Japan had already secured Manchukuo.' },
      { q: 'Why were League sanctions against Italy so weak in 1935–1936?', opts: ['They omitted oil and Britain kept the Suez Canal open', 'The USA blocked sanctions with warships', 'Ethiopia rejected League support'], ans: 0, fb: 'Britain and France feared upsetting Mussolini or losing valuable trade during the Depression.' },
      { q: 'What did the secret Hoare-Laval Pact propose in December 1935?', opts: ['Closing the Suez Canal immediately', 'Expelling France from the League', 'Giving Mussolini two-thirds of Abyssinia'], ans: 2, fb: 'Leaking the deal outraged the public and wrecked what remained of the League’s reputation.' },
    ],
  }),

  // ===================== L5 (KT3 · Cast A) =====================
  buildLesson({
    lessonId: 'lesson_5', num: '05', ktNum: 3,
    shortTitle: 'Hitler’s Aims, Rearmament, Rhineland & Anschluss',
    takeaway: 'Exploiting Versailles resentment and a broken League, Hitler rebuilt Germany’s forces, entered the Rhineland, backed Franco, and annexed Austria by March 1938.',
    cover: {
      title: 'How Did Hitler Dismantle Versailles Without Firing a Shot by 1938?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'Why did Britain and France stand still as Hitler broke clause after clause of Versailles?',
      hookSub: 'Press Play to trace rearmament, the Saar, the Rhineland gamble, Spain, and the Anschluss.',
      sourceLabel: 'Key Evidence',
      provenance: 'Military rally highlighting German rearmament in Nuremberg, 1936 (Bundesarchiv, CC BY-SA 3.0 DE).',
      image: '/images/aqa_conflict_interwar/l09_banner_nuremberg_rearmament_1936.jpg',
    },
    graphics: [
      gHeroBullets('Hitler’s Aims', '1933', 'THREE CORE GOALS', '1933', 'Built on **Versailles hatred** & League collapse', 'red', [
        '**Destroy Versailles** and rebuild armed strength',
        '**Unite German speakers** in a Greater Reich',
        'Win **Lebensraum** (living space) in Eastern Europe',
      ]),
      gHeroActions('1935 Breakthrough', '1935', 'SAAR & REARMAMENT', '90%', 'Saar voters chose **return to Germany**', [
        { label: '1 · SAAR (JAN 1935)', title: 'Legal Plebiscite', sub: 'Coal-rich region **voted to rejoin**', tone: 'blue' },
        { label: '2 · REARMAMENT', title: 'Open Conscription', sub: 'Britain signed **Anglo-German Naval Agreement**', tone: 'red' },
      ]),
      gPair('Rhineland', 'Mar 1936', { kicker: 'THE BIG GAMBLE', title: 'Troops Marched In', sub: 'Orders to **retreat if France fought**', tone: 'red' }, '→', { kicker: 'NO RESPONSE', title: 'Back Garden', sub: 'France feared acting **without Britain**', tone: 'gold' }),
      gPair('Spain 1936–1939', '1937', { kicker: 'CIVIL WAR TEST', title: 'Guernica Bombed', sub: 'Luftwaffe practised **dive-bombing**', tone: 'red' }, '+', { kicker: 'NEW ALLIANCE', title: 'Rome–Berlin Axis', sub: 'Japan joined **Anti-Comintern Pact**', tone: 'gold' }),
      gHeroBullets('Anschluss', 'Mar 1938', 'UNION WITH AUSTRIA', '99%', 'Staged vote backed **Hitler’s takeover**', 'red', [
        '1934 attempt blocked by **Mussolini’s troops**',
        'By 1938, Italy was **Hitler’s Axis partner**',
        'German army crossed **unopposed in March 1938**',
      ]),
      gPair('Why No Action?', '1936–1938', { kicker: 'GUILT & FEAR', title: 'Sympathy for Versailles', sub: 'Many Britons saw **terms as too harsh**', tone: 'blue' }, '+', { kicker: 'DEPRESSION', title: 'Weak Defences', sub: 'Allies needed **time to rearm**', tone: 'gold' }),
      gStrip3('Escalation Steps', '1935–1938', [
        { label: '1935', title: 'Saar & Army', sub: 'Rearmament went fully public', tone: 'gold' },
        { label: '1936', title: 'Rhineland', sub: 'Unopposed gamble built confidence', tone: 'red' },
        { label: '1938', title: 'Anschluss', sub: 'Austria joined Greater Germany', tone: 'red' },
      ]),
      gVerdict3('1938 Verdict', 'Mar 1938', [
        { kicker: 'BOLD GAMBLE', title: 'Risk Paid Off', sub: 'Each win weakened Allied resolve', tone: 'red' },
        { kicker: 'NEW ALLIES', title: 'Axis Formed', sub: 'Mussolini stopped blocking Hitler', tone: 'gold' },
        { kicker: 'NEXT TARGET', title: 'Czechoslovakia', sub: 'Surrounded on three sides now', tone: 'blue' },
      ]),
    ],
    beats: [
      { label: '1. Breaking the Chains', image: '/images/aqa_conflict_interwar/l09_banner_nuremberg_rearmament_1936.jpg', caption: 'Wehrmacht parade at Nuremberg displaying rapid German rearmament, 1936.', sourceTag: 'REARMAMENT · 1936', sourceMeta: 'Bundesarchiv · CC BY-SA 3.0 DE', graphicIdx: 0, text: 'By 1936, German armies paraded openly again. <short pause> In five bold years, Hitler tore up Versailles while democracies hesitated.' },
      { label: '2. Three Foreign Aims', image: '/images/aqa_conflict_interwar/cinema/l09_luftwaffe_he111_rearmament.jpg', caption: 'German aircraft factory highlighting rapid Luftwaffe rearmament.', sourceTag: 'HITLER’S AIMS', sourceMeta: 'Bundesarchiv · CC BY-SA 3.0 DE', graphicIdx: 0, text: 'Hitler exploited bitter Versailles anger and a toothless League. <short pause> He pursued three clear goals: destroy Versailles, unite German speakers in one Reich, and seize Lebensraum across Eastern Europe. Secret rearmament began as early as 1933.' },
      { label: '3. Saar & Open Rearming', image: '/images/aqa_conflict_interwar/l09_b2_german_rearmament_1935.jpg', caption: 'German artillery troops drilling openly after conscription returned in 1935.', sourceTag: '1935', sourceMeta: 'Bundesarchiv · CC BY-SA 3.0 DE', graphicIdx: 1, text: 'In January 1935, ninety per cent of Saar voters chose to rejoin Germany legally. <short pause> Boosted, Hitler unveiled the Luftwaffe and restored conscription in March. Britain even signed a naval pact accepting a larger German fleet.' },
      { label: '4. The Rhineland Gamble', image: '/images/aqa_conflict_interwar/l09_b3_saar_plebiscite_1935.jpg', caption: 'Celebration banner during the Saar plebiscite campaign, early 1935.', sourceTag: 'RHINELAND · 1936', sourceMeta: 'Bundesarchiv · CC BY-SA 3.0 DE', graphicIdx: 2, text: 'In March 1936, while the League argued over Abyssinia, Hitler sent troops into the demilitarised Rhineland. <short pause> His generals carried secret orders to retreat if France attacked. Yet France froze without Britain, dismissing it as Germany’s back garden.' },
      { label: '5. Spanish Civil War', image: '/images/aqa_conflict_interwar/l10_b1_guernica_ruins_1937.jpg', caption: 'Ruins of Guernica after German Condor Legion bombing, April 1937.', sourceTag: 'SPAIN · 1937', sourceMeta: 'Bundesarchiv · CC BY-SA 3.0 DE', graphicIdx: 3, text: 'Later in 1936, Hitler and Mussolini backed General Franco in Spain’s civil war. <short pause> German bombers flattened Guernica, testing dive-bombing tactics on civilians. Fighting together forged the Rome-Berlin Axis, joined by Japan’s Anti-Comintern Pact.' },
      { label: '6. Anschluss With Austria', image: '/images/aqa_conflict_interwar/l10_banner_anschluss_vienna_1938.jpg', caption: 'German troops welcomed into Vienna during the Anschluss, March 1938.', sourceTag: 'ANSCHLUSS · 1938', sourceMeta: 'Bundesarchiv · CC BY-SA 3.0 DE', graphicIdx: 4, text: 'Mussolini had blocked an Austrian takeover in 1934. <short pause> Four years later, allied to Berlin, he stepped aside. In March 1938, German forces crossed peacefully into Austria, seizing gold reserves and adding seven million citizens.' },
      { label: '7. Staged Ballot Paper', image: '/images/aqa_conflict_interwar/l10_src_c_anschluss_ballot_1938.jpg', caption: 'Staged Anschluss plebiscite ballot with oversized Yes circle, April 1938.', sourceTag: 'BALLOT · APR 1938', sourceMeta: 'Archival Document · Public Domain', graphicIdx: 4, text: 'A plebiscite in April 1938 delivered ninety-nine per cent approval. <short pause> Yet the ballot rigged the choice: a huge Yes circle towered beside a tiny No box, watched closely by Nazi guards.' },
      { label: '8. Tracing Three Gambles', image: '/images/aqa_conflict_interwar/l09_src_c_rearmament_rhineland_cartoon.jpg', caption: 'British cartoon mocking the weak response to Hitler’s Rhineland march.', sourceTag: 'SYNTHESIS', sourceMeta: '1935–1938', graphicIdx: 6, compareImages: [
        { src: '/images/aqa_conflict_interwar/l09_b2_german_rearmament_1935.jpg', label: '1935 REARMING', sub: 'Versailles broken', tone: 'gold' },
        { src: '/images/aqa_conflict_interwar/cinema/l09_wehrmacht_berlin_march_1936.jpg', label: '1936 RHINELAND', sub: 'Bluff succeeded', tone: 'red' },
        { src: '/images/aqa_conflict_interwar/l10_banner_anschluss_vienna_1938.jpg', label: '1938 ANSCHLUSS', sub: 'Austria absorbed', tone: 'red' },
      ], text: 'Trace the pattern step by step. <short pause> Unchallenged rearmament led to the Rhineland bluff. That victory persuaded Mussolini to ally with Berlin, clearing the road for Austria’s annexation without a single battle.' },
      { label: '9. Why Allies Held Back', image: '/images/aqa_conflict_interwar/l09_banner_nuremberg_rearmament_1936.jpg', caption: 'Rearmament expanded Hitler’s leverage across Central Europe.', sourceTag: 'VERDICT', sourceMeta: 'Key Question 3 · 1938', graphicIdx: 7, text: 'Versailles guilt, depression budgets, and horror of 1914 paralysis left Britain and France passive. <short pause> Worse still, Anschluss surrounded democratic Czechoslovakia on three vulnerable borders.' },
      { label: '10. Crisis Moves to Prague', image: '/images/aqa_conflict_interwar/l09_banner_nuremberg_rearmament_1936.jpg', caption: 'Europe braced for the Sudetenland crisis of autumn 1938.', sourceTag: 'TAKEAWAY', sourceMeta: 'Next: Munich & Appeasement', graphicIdx: 7, text: 'Each bloodless win convinced Hitler the democracies lacked nerve. <short pause> Next, his eyes fixed firmly on Czechoslovakia’s Sudetenland—forcing Britain’s biggest gamble yet.' },
    ],
    quickCheck: [
      { q: 'Why did Hitler succeed in Austria in 1938 after failing in 1934?', opts: ['Mussolini had become his ally and stepped aside', 'Austria invited France to leave', 'Britain handed Vienna to Berlin'], ans: 0, fb: 'The Rome-Berlin Axis removed Italian resistance that had stopped Hitler in 1934.' },
      { q: 'What secret order did German officers carry during the 1936 Rhineland march?', opts: ['Invade Paris within three days', 'Retreat immediately if French troops resisted', 'Bomb London from Belgium'], ans: 1, fb: 'Hitler gambled on Allied weakness because his army was not yet strong enough for war.' },
      { q: 'What did the Luftwaffe rehearse during the Spanish Civil War?', opts: ['Submarine blockades', 'Atomic weapons', 'Dive-bombing towns like Guernica'], ans: 2, fb: 'The Condor Legion gained combat experience supporting General Franco against the Republic.' },
    ],
  }),

  // ===================== L6 (KT3 · Cast A) =====================
  buildLesson({
    lessonId: 'lesson_6', num: '06', ktNum: 3,
    shortTitle: 'Appeasement, Munich, Nazi–Soviet Pact & War',
    takeaway: 'Chamberlain traded the Sudetenland for fragile peace at Munich, then Hitler’s seizure of Prague and the Nazi–Soviet Pact tipped Europe into war in September 1939.',
    cover: {
      title: 'Why Did Appeasement Fail to Prevent War in September 1939?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'Was Munich a cowardly betrayal—or did Chamberlain buy precious time for Britain to rearm?',
      hookSub: 'Press Play to unpack Appeasement, Munich, Prague, the Nazi–Soviet Pact, and Poland.',
      sourceLabel: 'Key Evidence',
      provenance: 'Chamberlain, Daladier, Hitler, and Mussolini meeting at the Munich Conference, September 1938 (Bundesarchiv, CC BY-SA 3.0 DE).',
      image: '/images/aqa_conflict_interwar/l11_banner_munich_conference_1938.jpg',
    },
    graphics: [
      gPair('Appeasement', '1938', { kicker: 'FOR THE POLICY', title: 'Avoid 1914 Horror', sub: 'Buy time to build **RAF Spitfires** & radar', tone: 'blue' }, '→', { kicker: 'AGAINST', title: 'Fed the Aggressor', sub: 'Lost **36 Czech divisions** & Soviet trust', tone: 'red' }),
      gHeroBullets('Munich Pact', '30 Sep 1938', 'SUDETENLAND GIVEN AWAY', '0 Czechs', 'No Czech delegate **sat at the table**', 'red', [
        'Chamberlain promised **“peace for our time”**',
        'Britain & France forced **Prague to surrender**',
        'Stalin concluded the West **would not fight Hitler**',
      ]),
      gPair('Prague March', 'Mar 1939', { kicker: 'BROKEN PROMISE', title: 'Non-Germans Seized', sub: 'Hitler invaded the **rest of Czechoslovakia**', tone: 'red' }, '→', { kicker: 'END OF POLICY', title: 'Polish Guarantee', sub: 'Britain promised to **defend Poland**', tone: 'blue' }),
      gHeroActions('Nazi–Soviet Pact', '23 Aug 1939', 'SHOCK NON-AGGRESSION DEAL', '1939', 'Secret protocol **divided Poland in two**', [
        { label: '1 · HITLER GAINED', title: 'No Two-Front War', sub: 'Free to invade **Poland immediately**', tone: 'red' },
        { label: '2 · STALIN GAINED', title: 'Time & Buffer', sub: 'Eastern Poland & **time to rearm**', tone: 'gold' },
      ]),
      gHeroBullets('Outbreak of War', '1–3 Sep 1939', 'INVASION OF POLAND', '3 Sep 1939', 'Britain & France **declared war**', 'red', [
        '**1 Sep**: Germany invaded Poland at dawn',
        '**3 Sep**: Chamberlain broadcast war ultimatum expired',
        '**17 Sep**: USSR invaded Poland from the east',
      ]),
      gPair('Who Caused War?', '1939', { kicker: 'HITLER’S DRIVE', title: 'Planned Conquest', sub: 'Lebensraum & **anti-Versailles goals**', tone: 'red' }, '+', { kicker: 'ENABLERS', title: 'Weak Deterrence', sub: 'Appeasement, League & **Stalin’s pact**', tone: 'gold' }),
      gStrip3('Final Year', '1938–1939', [
        { label: 'SEP 1938', title: 'Munich Deal', sub: 'Sudetenland handed to Hitler', tone: 'gold' },
        { label: 'MAR 1939', title: 'Prague Taken', sub: 'Appeasement officially ended', tone: 'red' },
        { label: 'AUG–SEP 1939', title: 'Pact & Poland', sub: 'War began on 3 September', tone: 'red' },
      ]),
      gVerdict3('1939 Verdict', 'Sep 1939', [
        { kicker: 'TIME BOUGHT', title: 'RAF Grew', sub: 'Radar & fighters expanded 1938–39', tone: 'blue' },
        { kicker: 'HIGH PRICE', title: 'Trust Destroyed', sub: 'Pushed Stalin toward Berlin', tone: 'gold' },
        { kicker: 'DECISIVE SPARK', title: 'Poland Invaded', sub: 'Hitler gambled Britain would blink', tone: 'red' },
      ]),
    ],
    beats: [
      { label: '1. Four Men Decide', image: '/images/aqa_conflict_interwar/l11_banner_munich_conference_1938.jpg', caption: 'Leaders meeting in Munich to decide Czechoslovakia’s borders, September 1938.', sourceTag: 'MUNICH · SEP 1938', sourceMeta: 'Bundesarchiv · CC BY-SA 3.0 DE', graphicIdx: 0, text: 'In September 1938, four men decided Europe’s fate in Munich. <short pause> Twelve months later, Britain and France were back at war.' },
      { label: '2. Why Appease Hitler?', image: '/images/aqa_conflict_interwar/cinema/l11_spitfire_raf_rearmament.jpg', caption: 'British Spitfire fighter production ramping up during late-1930s rearmament.', sourceTag: 'REARMING · 1938', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 0, text: 'Neville Chamberlain had powerful reasons to appease. <short pause> Britain feared another 1914 slaughter and aerial bombing of cities. His army was unready, Empire leaders urged caution, and buying one year funded vital Spitfire fighters and radar.' },
      { label: '3. Peace for Our Time', image: '/images/aqa_conflict_interwar/l11_b2_chamberlain_heston_1938.jpg', caption: 'Neville Chamberlain waving the Munich paper at Heston Airport, September 1938.', sourceTag: 'HESTON · 1938', sourceMeta: 'CC BY-SA 4.0', graphicIdx: 1, text: 'Hitler demanded the German-speaking Sudetenland from Czechoslovakia. <short pause> At Munich, Britain, France, and Italy handed it over without inviting Prague or Moscow. Chamberlain waved Hitler’s promise of peace for our time. Critics called it betrayal.' },
      { label: '4. Hitler Takes Prague', image: '/images/aqa_conflict_interwar/l11_b5_german_troops_prague_1939.jpg', caption: 'German troops marching through snow-covered Prague, March 1939.', sourceTag: 'PRAGUE · MAR 1939', sourceMeta: 'Bundesarchiv · CC BY-SA 3.0 DE', graphicIdx: 2, text: 'In March 1939, Hitler shredded the Munich pledge. <short pause> German armies occupied the rest of Czechoslovakia, ruling millions of non-Germans. Appeasement died instantly. Chamberlain guaranteed Poland’s independence, yet Hitler doubted Britain would truly fight.' },
      { label: '5. Shock Pact in Moscow', image: '/images/aqa_conflict_interwar/l12_banner_nazi_soviet_pact_1939.jpg', caption: 'Signing the Nazi–Soviet Pact in the Kremlin, 23 August 1939.', sourceTag: 'MOSCOW · AUG 1939', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 3, text: 'On 23 August 1939, bitter enemies shocked the world. <short pause> The Nazi-Soviet Pact pledged non-aggression publicly, while secretly dividing Poland in two. Hitler dodged a two-front war. Stalin won time and a defensive buffer zone.' },
      { label: '6. Invasion of Poland', image: '/images/aqa_conflict_interwar/l12_b3_invasion_of_poland_1939.jpg', caption: 'German forces breaking through the Polish border, September 1939.', sourceTag: 'POLAND · SEP 1939', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 4, text: 'Days later, on 1 September 1939, Germany invaded Poland. <short pause> When Hitler ignored an ultimatum, Britain and France declared war on 3 September. On 17 September, Soviet troops invaded from the east as agreed.' },
      { label: '7. Cartoons Saw the Trap', image: '/images/aqa_conflict_interwar/l12_src_a_berryman_honeymoon_1939.jpg', caption: 'Clifford Berryman cartoon mocking the cynical Nazi–Soviet Pact, 1939.', sourceTag: 'SATIRE · 1939', sourceMeta: 'Berryman · Public Domain', graphicIdx: 5, text: 'Cartoonists mocked the sudden honeymoon between Nazis and Communists. <short pause> Everyone sensed the pact could not last. Yet it removed the last barrier keeping Hitler from gambling on a European invasion.' },
      { label: '8. Three Turning Points', image: '/images/aqa_conflict_interwar/l11_src_c_appeasement_cartoon_berryman_1938.jpg', caption: 'Political cartoon warning against feeding aggressive demands in 1938.', sourceTag: 'SYNTHESIS', sourceMeta: '1938–1939', graphicIdx: 6, compareImages: [
        { src: '/images/aqa_conflict_interwar/l11_b2_chamberlain_heston_1938.jpg', label: 'SEP 1938 MUNICH', sub: 'Sudetenland traded', tone: 'gold' },
        { src: '/images/aqa_conflict_interwar/l11_b5_german_troops_prague_1939.jpg', label: 'MAR 1939 PRAGUE', sub: 'Trust shattered', tone: 'red' },
        { src: '/images/aqa_conflict_interwar/l12_banner_nazi_soviet_pact_1939.jpg', label: 'AUG 1939 PACT', sub: 'War unlocked', tone: 'red' },
      ], text: 'Trace the final twelve months cleanly. <short pause> Munich traded land and pushed Stalin away. Prague proved Hitler lied openly. The Nazi-Soviet Pact then cleared the path for Poland’s invasion.' },
      { label: '9. Judgement on Appeasement', image: '/images/aqa_conflict_interwar/l11_banner_munich_conference_1938.jpg', caption: 'The Munich Conference remains one of history’s sharpest debates.', sourceTag: 'VERDICT', sourceMeta: 'Key Question 3 · 1939', graphicIdx: 7, text: 'Chamberlain did buy vital months for Spitfires and radar. <short pause> Yet appeasement alienated Stalin, sacrificed Czechoslovakia’s strong border defences, and fed Hitler’s fatal belief that Britain would never stand firm.' },
      { label: '10. Into Total War', image: '/images/aqa_conflict_interwar/l11_banner_munich_conference_1938.jpg', caption: 'Six years later, peace talks returned under a very different shadow.', sourceTag: 'TAKEAWAY', sourceMeta: 'Next: Origins of the Cold War', graphicIdx: 7, text: 'Europe plunged into a six-year global war against Nazi Germany. <short pause> When victory arrived in 1945, the victorious allies quickly slid into a fierce Cold War.' },
    ],
    quickCheck: [
      { q: 'Why did Stalin sign the Nazi–Soviet Pact in August 1939?', opts: ['He wanted to buy time to rearm and gain a buffer zone', 'He aimed to unite Moscow with Britain immediately', 'He trusted Hitler to defend Poland'], ans: 0, fb: 'Excluded at Munich, Stalin doubted Western promises and gained eastern Poland plus time.' },
      { q: 'Which event finally convinced Britain and France to abandon appeasement?', opts: ['The 1935 Saar plebiscite', 'Hitler invading the rest of Czechoslovakia in March 1939', 'The 1923 Ruhr crisis'], ans: 1, fb: 'Seizing non-German lands proved Hitler wanted conquest, not merely uniting German speakers.' },
      { q: 'When did Britain and France declare war on Germany?', opts: ['30 September 1938', '23 August 1939', '3 September 1939'], ans: 2, fb: 'Two days after Germany invaded Poland, the British ultimatum expired on 3 September.' },
    ],
  }),

  // ===================== L7 (KT4 · Cast B) =====================
  buildLesson({
    lessonId: 'lesson_7', num: '07', ktNum: 4,
    shortTitle: 'Wartime Conferences & Eastern Europe',
    takeaway: 'Ideological mistrust widened across Yalta and Potsdam in 1945; Stalin then tightened Communist control across Eastern Europe, creating an Iron Curtain by 1948.',
    cover: {
      title: 'How Did Wartime Allies Split Europe Into Two Blocs by 1948?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'How fast did victory over Hitler turn into mistrust between Moscow and Washington?',
      hookSub: 'Press Play to inspect Yalta, Potsdam, satellite takeovers, and the Iron Curtain.',
      sourceLabel: 'Key Evidence',
      provenance: 'Churchill, Roosevelt, and Stalin at the Yalta Conference, February 1945 (Public Domain).',
      image: '/images/aqa_cold_war/l01_banner_yalta_conference_1945.jpg',
    },
    graphics: [
      gPair('Rival Systems', '1945', { kicker: 'USA & BRITAIN', title: 'Capitalist Democracy', sub: 'Free markets & **multi-party votes**', tone: 'blue' }, '→', { kicker: 'SOVIET UNION', title: 'Communist State', sub: 'Single party & **security buffer**', tone: 'red' }),
      gHeroActions('1945 Conferences', 'Feb & Jul 1945', 'FROM YALTA TO POTSDAM', '1945', 'Common enemy **vanished in May 1945**', [
        { label: '1 · YALTA (FEB)', title: 'Poland Dispute', sub: 'Agreed free votes & **4 German zones**', tone: 'blue' },
        { label: '2 · POTSDAM (JUL)', title: 'Atomic Shadow', sub: 'Truman told Stalin of a **powerful bomb**', tone: 'red' },
      ]),
      gHeroBullets('Satellite States', '1945–1948', 'SALAMI TACTICS', '1948', 'Eastern Europe brought under **Soviet control**', 'red', [
        'Rigged votes & **secret police** silenced rivals',
        'Coalitions broken one slice **at a time**',
        'Czechoslovakia fell in **February 1948 coup**',
      ]),
      gPair('Telegrams', '1946', { kicker: 'KENNAN (FEB)', title: 'Long Telegram', sub: 'Warned USSR sought **steady expansion**', tone: 'blue' }, '+', { kicker: 'NOVIKOV (SEP)', title: 'Soviet Telegram', sub: 'Claimed USA aimed for **world supremacy**', tone: 'red' }),
      gPair('Iron Curtain', 'Mar 1946', { kicker: 'CHURCHILL AT FULTON', title: 'Divided Continent', sub: 'Stettin to Trieste **behind Soviet line**', tone: 'gold' }, '↓', { kicker: 'STALIN’S REPLY', title: 'Call to War', sub: 'Compared speech to **Hitler’s rhetoric**', tone: 'red' }),
      gPair('Yugoslavia', '1948', { kicker: 'TITO’S EXCEPTION', title: 'Independent Communist', sub: 'Expelled from **Cominform in 1948**', tone: 'green' }, '→', { kicker: 'PROVED LIMIT', title: 'Liberated Itself', sub: 'No Red Army **occupied Belgrade**', tone: 'blue' }),
      gStrip3('East-West Split', '1945–1948', [
        { label: 'FEB 1945', title: 'Yalta Cracks', sub: 'Disagreed over Poland’s future', tone: 'gold' },
        { label: 'JUL 1945', title: 'Potsdam Clash', sub: 'Truman, Attlee & atom bomb', tone: 'red' },
        { label: '1946–1948', title: 'Bloc Sealed', sub: 'Satellite coups & Cominform', tone: 'red' },
      ]),
      gVerdict3('1948 Verdict', '1948', [
        { kicker: 'FEAR & SECURITY', title: '27 Million Dead', sub: 'Stalin demanded a protective buffer', tone: 'red' },
        { kicker: 'ATOMIC POWER', title: 'US Advantage', sub: 'Bomb secrecy deepened suspicion', tone: 'blue' },
        { kicker: 'TWO BLOCS', title: 'No Quick Trust', sub: 'Cold War froze across Europe', tone: 'gold' },
      ]),
    ],
    beats: [
      { label: '1. Allies Turn Rivals', image: '/images/aqa_cold_war/l01_banner_yalta_conference_1945.jpg', caption: 'Big Three seated at Yalta Palace in Crimea, February 1945.', sourceTag: 'YALTA · FEB 1945', sourceMeta: 'US National Archives · Public Domain', graphicIdx: 0, text: 'In February 1945, Allied leaders still smiled for cameras at Yalta. <short pause> Within three years, Europe split behind an Iron Curtain.' },
      { label: '2. Ideologies and Yalta', image: '/images/aqa_cold_war/l01_b2_yalta_big_three_1945.jpg', caption: 'Roosevelt, Churchill, and Stalin discussing post-war Europe at Yalta.', sourceTag: 'IDEOLOGY · 1945', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 1, text: 'The USA backed capitalism and free votes; Stalin ran a Communist dictatorship. <short pause> Earlier at Tehran in 1943, friction simmered over invading France. At Yalta, they divided Germany into four zones, yet clashed fiercely over Poland’s border.' },
      { label: '3. Potsdam’s Atomic Shadow', image: '/images/aqa_cold_war/l01_b3_potsdam_terrace_1945.jpg', caption: 'Truman, Attlee, and Stalin meeting at Potsdam, July 1945.', sourceTag: 'POTSDAM · JUL 1945', sourceMeta: 'US Army Signal Corps · Public Domain', graphicIdx: 1, text: 'By Potsdam in July 1945, Hitler was dead and Roosevelt had died. <short pause> Harry Truman and Clement Attlee brought tougher nerves. Truman quietly mentioned America’s new atomic bomb, leaving Stalin furious at being kept outside the secret.' },
      { label: '4. Slicing Up Coalitions', image: '/images/aqa_cold_war/l02_b3_gottwald_prague_1948.jpg', caption: 'Communist leader Klement Gottwald addressing crowds in Prague, February 1948.', sourceTag: 'PRAGUE · 1948', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 2, text: 'Stalin wanted a protective buffer after losing millions to invasion. <short pause> Using salami tactics, Communists purged rivals inside coalition cabinets across Poland, Hungary, and Romania. In February 1948, a Prague coup sealed Communist rule in Czechoslovakia.' },
      { label: '5. Curtain and Telegrams', image: '/images/aqa_cold_war/l02_b1_iron_curtain_speech_1946.jpg', caption: 'Winston Churchill delivering the Iron Curtain speech in Fulton, March 1946.', sourceTag: 'FULTON · 1946', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 4, text: 'In February 1946, George Kennan’s Long Telegram warned Washington the USSR sought expansion. <short pause> Next month in Fulton, Churchill declared an Iron Curtain split Europe. Seven months later, in September 1946, Soviet envoy Novikov accused America of chasing supremacy.' },
      { label: '6. Rigged Bloc Votes', image: '/images/aqa_cold_war/l02_s2_soviet_election_poster_1946.jpg', caption: 'Propaganda poster promoting the 1946 Communist-led bloc elections.', sourceTag: 'ELECTION POSTER', sourceMeta: 'Archival Poster · Public Domain', graphicIdx: 3, text: 'Posters across Eastern Europe urged voters to back single-list Communist fronts. <short pause> Non-Communist parties faced arrest, intimidation, and rigged counts. Cominform tightened Moscow’s grip, enforcing obedience across every satellite capital from Berlin to Sofia.' },
      { label: '7. Tito Breaks Away', image: '/images/aqa_cold_war/l02_b5_tito_yugoslavia_1948.jpg', caption: 'Josip Broz Tito leading Yugoslavia independently of Soviet occupation.', sourceTag: 'YUGOSLAVIA · 1948', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 5, text: 'One Communist state defied Stalin completely. <short pause> Yugoslavia’s Josip Broz Tito had freed his country without heavy Red Army occupation. In 1948, Stalin expelled Yugoslavia from Cominform, proving Soviet control relied closely on garrisoned troops.' },
      { label: '8. Tracing the Split', image: '/images/aqa_cold_war/l01_s2_potsdam_truman_stalin_1945.jpg', caption: 'Truman and Stalin shaking hands during the tense Potsdam summit, 1945.', sourceTag: 'SYNTHESIS', sourceMeta: '1945–1948', graphicIdx: 6, compareImages: [
        { src: '/images/aqa_cold_war/l01_b2_yalta_big_three_1945.jpg', label: 'YALTA (FEB 1945)', sub: 'Poland cracks open', tone: 'gold' },
        { src: '/images/aqa_cold_war/l01_b3_potsdam_terrace_1945.jpg', label: 'POTSDAM (JUL 1945)', sub: 'Atomic mistrust', tone: 'blue' },
        { src: '/images/aqa_cold_war/l02_b3_gottwald_prague_1948.jpg', label: 'PRAGUE (FEB 1948)', sub: 'Satellite bloc sealed', tone: 'red' },
      ], text: 'Follow the rift step by step. <short pause> Yalta exposed clashing aims in Poland. Potsdam added nuclear suspicion. By 1948, Communist takeovers in Eastern Europe turned wartime tension into a lasting divide.' },
      { label: '9. Two Rival Views', image: '/images/aqa_cold_war/l01_banner_yalta_conference_1945.jpg', caption: 'Mutual suspicion reshaped post-war Europe permanently.', sourceTag: 'VERDICT', sourceMeta: 'Key Question 4 · 1948', graphicIdx: 7, text: 'To Moscow, buffer states guarded against future German attack. <short pause> To Washington and London, stolen elections looked like aggressive Communist expansion requiring firm containment.' },
      { label: '10. Showdown Over Berlin', image: '/images/aqa_cold_war/l01_banner_yalta_conference_1945.jpg', caption: 'Germany’s divided capital soon became the Cold War’s flashpoint.', sourceTag: 'TAKEAWAY', sourceMeta: 'Next: Berlin Blockade', graphicIdx: 7, text: 'With Eastern Europe locked behind Communist rule, only one hotspot stayed open inside the Soviet zone. <short pause> Next, Truman Doctrine, Marshall Aid, and Stalin’s Berlin Blockade collide.' },
    ],
    quickCheck: [
      { q: 'Why was the Potsdam Conference tenser than Yalta in 1945?', opts: ['Germany had won the war', 'Truman replaced Roosevelt and tested the atomic bomb', 'France left the alliance'], ans: 1, fb: 'New leaders, victory over Hitler, and US atomic secrecy sharply deepened mistrust.' },
      { q: 'What did Churchill describe in his March 1946 Fulton speech?', opts: ['An Iron Curtain dividing Communist East from Western Europe', 'A new alliance with Japan', 'Plans to dissolve NATO'], ans: 0, fb: 'He warned that Soviet influence now sealed off Eastern European capitals.' },
      { q: 'Why could Tito resist Stalin’s orders in Yugoslavia in 1948?', opts: ['He used American atomic bombs', 'He signed the Marshall Plan in 1945', 'Yugoslavia freed itself without Soviet Red Army occupation'], ans: 2, fb: 'Tito led his own partisans to victory, leaving Stalin unable to easily install a puppet.' },
    ],
  }),

  // ===================== L8 (KT4 · Cast B) =====================
  buildLesson({
    lessonId: 'lesson_8', num: '08', ktNum: 4,
    shortTitle: 'US Containment, Berlin Blockade & Blame',
    takeaway: 'The Truman Doctrine and Marshall Plan launched containment; Stalin’s Berlin Blockade failed against the Airlift, cementing two German states, NATO, and Warsaw Pact.',
    cover: {
      title: 'How Did the Berlin Blockade Lock In the Cold War by 1949?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'How did America answer Stalin without firing a shot—and who bore blame for the Cold War?',
      hookSub: 'Press Play to explore Marshall Aid, the Berlin Airlift, NATO, and Cold War responsibility.',
      sourceLabel: 'Key Evidence',
      provenance: 'Berliners watching a US cargo aircraft land at Tempelhof during the 1948–49 Airlift (Public Domain).',
      image: '/images/aqa_cold_war/l04_banner_berlin_airlift_tempelhof_1948.jpg',
    },
    graphics: [
      gHeroActions('Containment', '1947', 'TRUMAN & MARSHALL', '$13 Billion', 'US aid rebuilt **Western Europe**', [
        { label: '1 · TRUMAN (MAR)', title: 'Truman Doctrine', sub: 'Backed **Greece & Turkey** against communism', tone: 'blue' },
        { label: '2 · MARSHALL (JUN)', title: 'Economic Aid', sub: 'Stalin barred East; called it **dollar imperialism**', tone: 'gold' },
      ]),
      gPair('Berlin Blockade', 'Jun 1948', { kicker: 'SPARK', title: 'New Deutschmark', sub: 'Western zones **unified economically**', tone: 'blue' }, '→', { kicker: 'STALIN’S MOVE', title: 'Routes Cut Off', sub: 'Road, rail & canal **closed to 2.5m**', tone: 'red' }),
      gHeroBullets('Berlin Airlift', '1948–1949', 'OPERATION VITTLES', '11 Months', 'Stalin lifted the blockade **May 1949**', 'green', [
        'Planes landed **almost every minute** at Tempelhof',
        'Carried coal, food & **medicine through winter**',
        'Pilot **Gail Halvorsen** dropped chocolate parachutes',
      ]),
      gPair('Two Germanys', '1949', { kicker: 'WEST (MAY 1949)', title: 'FRG (West Germany)', sub: 'Democratic ally; **NATO formed Apr 1949**', tone: 'blue' }, '+', { kicker: 'EAST (OCT 1949)', title: 'GDR (East Germany)', sub: 'Soviet state; **Warsaw Pact 1955**', tone: 'red' }),
      gPair('Cold War Blame', 'Debate', { kicker: 'TRADITIONAL VIEW', title: 'Blamed Stalin', sub: 'Satellite coups & **Berlin Blockade**', tone: 'red' }, '+', { kicker: 'REVISIONIST VIEW', title: 'Blamed USA', sub: 'Atom bomb & **Marshall pressure**', tone: 'blue' }),
      gHeroBullets('Post-Revisionist', 'Synthesis', 'MUTUAL MISTRUST', 'Both Sides', 'Security fears **triggered reactions**', 'gold', [
        'USSR feared **rearmed Germany & encirclement**',
        'USA feared **Communist spread across poverty**',
        'Each move looked **defensive inside, hostile outside**',
      ]),
      gStrip3('1947–1949 Lock-In', '1947–1949', [
        { label: '1947', title: 'Containment', sub: 'Truman Doctrine & Marshall Plan', tone: 'blue' },
        { label: '1948–1949', title: 'Berlin Airlift', sub: '2.5 million fed from the sky', tone: 'green' },
        { label: '1949', title: 'Armed Division', sub: 'NATO, FRG & GDR created', tone: 'red' },
      ]),
      gVerdict3('1949 Verdict', 'May 1949', [
        { kicker: 'STALIN BACKFIRED', title: 'Lost Propaganda', sub: 'West looked generous & firm', tone: 'green' },
        { kicker: 'HARD DIVISION', title: 'Two Blocs Armed', sub: 'Germany split for forty years', tone: 'red' },
        { kicker: 'BLAME VERDICT', title: 'Shared Spiral', sub: 'Both powers misread rival fears', tone: 'gold' },
      ]),
    ],
    beats: [
      { label: '1. Lifeline in the Sky', image: '/images/aqa_cold_war/l04_banner_berlin_airlift_tempelhof_1948.jpg', caption: 'West Berlin crowds watching US supply planes land at Tempelhof, 1948.', sourceTag: 'BERLIN · 1948', sourceMeta: 'US Air Force · Public Domain', graphicIdx: 0, text: 'In 1948, Allied cargo planes roared low above Berlin rooftops. <short pause> Containment had defeated Stalin’s blockade and split Germany in two.' },
      { label: '2. Truman & Marshall Aid', image: '/images/aqa_cold_war/l03_b3_marshall_plan_aid_1948.jpg', caption: 'Marshall Plan aid shipment unloading supplies for Western European recovery, 1948.', sourceTag: 'CONTAINMENT · 1947', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 0, text: 'Fearing Communist gains in broke post-war Europe, America acted fast in 1947. <short pause> The Truman Doctrine pledged support for free peoples facing takeover. Marshall Aid then pumped $13 billion into recovery. Stalin refused, condemning it as dollar imperialism.' },
      { label: '3. Stalin Seals Berlin', image: '/images/aqa_cold_war/l04_b1_deutschmark_essen_1948.jpg', caption: 'Queues receiving the new Deutschmark currency in western Germany, June 1948.', sourceTag: 'BLOCKADE · 1948', sourceMeta: 'Bundesarchiv · CC BY-SA 3.0 DE', graphicIdx: 1, text: 'When Western powers merged their German zones and launched the Deutschmark in June 1948, Stalin reacted fiercely. <short pause> Soviet troops cut every road, rail line, and canal into West Berlin, hoping starvation would force Allies out.' },
      { label: '4. Eleven-Month Airlift', image: '/images/aqa_cold_war/l04_b2_c54_skymaster_unloading_1948.jpg', caption: 'Workers unloading vital coal and flour from a C-54 Skymaster aircraft.', sourceTag: 'AIRLIFT · 1948–49', sourceMeta: 'US Air Force · Public Domain', graphicIdx: 2, text: 'Unwilling to start war or surrender, Truman flew supplies straight over the blockade. <short pause> For eleven months, planes delivered coal, flour, and medicine round the clock. Defeated politically, Stalin reopened Berlin’s routes in May 1949.' },
      { label: '5. Division & NATO', image: '/images/aqa_cold_war/l04_b5_truman_signing_nato_1949.jpg', caption: 'President Truman witnessing the signing of the NATO treaty, April 1949.', sourceTag: 'NATO · 1949', sourceMeta: 'US National Archives · Public Domain', graphicIdx: 3, text: 'Crisis hardened temporary zones into permanent states. <short pause> In April 1949, Western allies launched NATO for collective defence. West Germany emerged in May, and East Germany followed in October. Six years later, Moscow created the rival Warsaw Pact.' },
      { label: '6. Candy Bomber Symbol', image: '/images/aqa_cold_war/l04_s2_candy_bomber_1948.jpg', caption: 'American pilot Gail Halvorsen waving with chocolate parachutes for Berlin children.', sourceTag: 'SOFT POWER', sourceMeta: 'US Air Force · Public Domain', graphicIdx: 2, text: 'Stalin suffered a crushing propaganda defeat. <short pause> Pilot Gail Halvorsen dropped tiny parachute parcels of sweets to cheering Berlin children. Former wartime enemies suddenly stood side by side as staunch Western partners against Moscow.' },
      { label: '7. Who Caused Cold War?', image: '/images/aqa_cold_war/l04_b4_gdr_founding_1949.jpg', caption: 'Proclamation of the German Democratic Republic (East Germany), October 1949.', sourceTag: 'BLAME DEBATE', sourceMeta: 'Bundesarchiv · CC BY-SA 3.0 DE', graphicIdx: 4, text: 'Historians still weigh responsibility fiercely. <short pause> Traditionalists blame Stalin’s rigged takeovers and the blockade. Revisionists fault Truman’s atomic secrecy and dollar diplomacy. Post-revisionists argue both superpowers misread rival defensive fears and spiralled upward.' },
      { label: '8. Comparing Three Moves', image: '/images/aqa_cold_war/l03_s3_marshall_plan_berlin_poster_1949.jpg', caption: 'Marshall Plan poster displayed in West Berlin promoting shared rebuilding, 1949.', sourceTag: 'SYNTHESIS', sourceMeta: '1947–1949', graphicIdx: 6, compareImages: [
        { src: '/images/aqa_cold_war/l03_s1_berryman_greek_aid_cartoon_1947.jpg', label: '1947 DOCTRINE', sub: 'Aid & containment', tone: 'blue' },
        { src: '/images/aqa_cold_war/l04_b2_c54_skymaster_unloading_1948.jpg', label: '1948 AIRLIFT', sub: 'Blockade defeated', tone: 'green' },
        { src: '/images/aqa_cold_war/l04_b5_truman_signing_nato_1949.jpg', label: '1949 NATO', sub: 'Permanent split', tone: 'red' },
      ], text: 'Connect the sequence cleanly. <short pause> Truman’s aid doctrine turned economic help into strategy. The Airlift proved resolve without war. NATO and two Germanys then froze Europe into armed rivalry for decades.' },
      { label: '9. Evaluating Blame', image: '/images/aqa_cold_war/l04_banner_berlin_airlift_tempelhof_1948.jpg', caption: 'By May 1949, Europe stood firmly split between rival alliances.', sourceTag: 'VERDICT', sourceMeta: 'Key Question 4 · 1949', graphicIdx: 7, text: 'Both superpowers carried real blame. <short pause> Stalin’s ruthless control provoked Western fear, while American economic and nuclear power alarmed Moscow. Neither side saw a safe way to back down.' },
      { label: '10. Cold War Goes Global', image: '/images/aqa_cold_war/l04_banner_berlin_airlift_tempelhof_1948.jpg', caption: 'Containment soon faced flashpoints in Asia and the Caribbean.', sourceTag: 'TAKEAWAY', sourceMeta: 'Next: Korea & Cuba', graphicIdx: 7, text: 'Europe now settled into a tense armed stalemate. <short pause> Within months, containment shifted east—testing American nerves in Korea and right beside Florida in Cuba.' },
    ],
    quickCheck: [
      { q: 'Why did Stalin block land routes into West Berlin in June 1948?', opts: ['To force Britain to hand over Korea', 'To retaliate for the Deutschmark and Western zone merger', 'To stop NATO invading Italy'], ans: 1, fb: 'Currency reform threatened Soviet control over East Germany and signalled a rival western state.' },
      { q: 'How did the Western Allies defeat the Berlin Blockade without war?', opts: ['Supplying West Berlin by air for eleven months', 'Invading Moscow with NATO tanks', 'Offering Stalin Marshall Aid'], ans: 0, fb: 'The Berlin Airlift kept 2.5 million people fed and warm until Stalin lifted the blockade in May 1949.' },
      { q: 'What do post-revisionist historians argue caused the Cold War?', opts: ['Only British mistakes at Yalta', 'Only East German protesters', 'Mutual fear and misinterpretation by both superpowers'], ans: 2, fb: 'They show how defensive actions on each side looked aggressive to the rival power.' },
    ],
  }),

  // ===================== L9 (KT5 · Cast A) =====================
  buildLesson({
    lessonId: 'lesson_9', num: '09', ktNum: 5,
    shortTitle: 'US Containment in Korea (1950–53) & Cuba (1959–62)',
    takeaway: 'America fought a stalemate in Korea and faced nuclear brinkmanship over Soviet missiles in Cuba, showing both the reach and limits of US containment.',
    cover: {
      title: 'How Effectively Did America Contain Communism in Korea and Cuba?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'How did containment swing from UN warfare in Korea to thirteen terrifying days over Cuba?',
      hookSub: 'Press Play to compare MacArthur’s Korean campaign with Kennedy’s Cuban Missile blockade.',
      sourceLabel: 'Key Evidence',
      provenance: 'President Kennedy and ExComm advisers during the Cuban Missile Crisis, October 1962 (Public Domain).',
      image: '/images/aqa_cold_war/l10_banner_excomm_1962.jpg',
    },
    graphics: [
      gPair('Korea 1950', 'Jun 1950', { kicker: 'NORTH INVADED', title: '38th Parallel Crossed', sub: 'USSR **boycotted UN vote**', tone: 'red' }, '→', { kicker: 'UN RESPONSE', title: 'US-Led Coalition', sub: '**Inchon landing** pushed North back', tone: 'blue' }),
      gHeroActions('China & Stalemate', '1950–1953', 'MACARTHUR SACKED', '1953', 'Armistice restored the **38th Parallel**', [
        { label: '1 · YALU RIVER', title: 'China Intervened', sub: 'Forced UN retreat; **Truman blocked nukes**', tone: 'red' },
        { label: '2 · OUTCOME', title: 'Mixed Containment', sub: 'South saved; **North stayed Communist**', tone: 'gold' },
      ]),
      gPair('Cuba 1959–1961', '1959–1961', { kicker: 'CASTRO’S REVOLT', title: '90 Miles Away', sub: 'USA cut trade; **Cuba turned to USSR**', tone: 'red' }, '→', { kicker: 'BAY OF PIGS', title: '1961 Failure', sub: 'Exiles crushed; **embarrassed Kennedy**', tone: 'gold' }),
      gHeroBullets('13 Days', 'Oct 1962', 'CUBAN MISSILE CRISIS', '13 Days', 'World stood on the **brink of nuclear war**', 'red', [
        'U-2 spy planes spotted **Soviet missile sites**',
        'Kennedy chose **naval quarantine** over air strikes',
        'Secret deal removed **US missiles from Turkey**',
      ]),
      gPair('Aftermath 1963', '1963', { kicker: 'NEW HOTLINE', title: 'Moscow–DC Link', sub: 'Direct phone cut **misjudgement risk**', tone: 'green' }, '+', { kicker: 'TEST BAN', title: 'Nuclear Curb', sub: 'Limited Test Ban Treaty **signed 1963**', tone: 'blue' }),
      gHeroBullets('Korea vs Cuba', 'Compare', 'TWO CONTAINMENT TESTS', '1950–62', 'Different methods, **sharply different outcomes**', 'gold', [
        '**Korea**: Hot UN war, massive toll, border unchanged',
        '**Cuba**: Quarantine & talks, no US invasion, Castro kept power',
        '**Both**: Superpowers stepped back from **all-out war**',
      ]),
      gStrip3('Containment Map', '1950–1962', [
        { label: '1950–1953', title: 'Korea War', sub: 'Saved South Korea, drew stalemate', tone: 'blue' },
        { label: 'APR 1961', title: 'Bay of Pigs', sub: 'Failed coup pushed Cuba to USSR', tone: 'red' },
        { label: 'OCT 1962', title: 'Missile Crisis', sub: 'Quarantine & Turkey swap won peace', tone: 'green' },
      ]),
      gVerdict3('1962 Verdict', '1962', [
        { kicker: 'KOREA', title: 'Limited Success', sub: 'Containment held, rollback failed', tone: 'gold' },
        { kicker: 'CUBA', title: 'Major Relief', sub: 'Missiles out, yet Castro survived', tone: 'green' },
        { kicker: 'GLOBAL LESSON', title: 'Talks Mattered', sub: 'Brinkmanship led straight to Hotline', tone: 'blue' },
      ]),
    ],
    beats: [
      { label: '1. Thirteen Tense Days', image: '/images/aqa_cold_war/l10_banner_excomm_1962.jpg', caption: 'ExComm advisers debating Soviet missiles in Cuba, October 1962.', sourceTag: 'WASHINGTON · 1962', sourceMeta: 'JFK Library · Public Domain', graphicIdx: 0, text: 'In October 1962, anxious advisers crowded around President Kennedy in Washington. <short pause> Containment had already dragged America into Korea—and now nuclear missiles sat near Florida.' },
      { label: '2. UN Enters Korea', image: '/images/aqa_conflict_asia/l02_b2_un_security_council_korea_1950.jpg', caption: 'UN Security Council backing intervention in Korea, June 1950.', sourceTag: 'KOREA · 1950', sourceMeta: 'UN Photo · Public Domain', graphicIdx: 0, text: 'In June 1950, Communist North Korea invaded South Korea across the 38th Parallel. <short pause> Because the Soviet Union was boycotting the UN, Truman won Security Council backing. General MacArthur stormed ashore at Inchon, pushing North Korean forces back rapidly.' },
      { label: '3. China Forces Stalemate', image: '/images/aqa_conflict_asia/l03_b4_truman_macarthur_wake_1950.jpg', caption: 'Truman and MacArthur meeting at Wake Island, October 1950.', sourceTag: 'STALEMATE · 1951–53', sourceMeta: 'US National Archives · Public Domain', graphicIdx: 1, text: 'When UN troops neared China’s border, Mao sent hundreds of thousands of Chinese soldiers south. <short pause> MacArthur demanded nuclear strikes; Truman sacked him in 1951 to stop wider war. The 1953 armistice restored the 38th Parallel—saving the South, yet failing rollback.' },
      { label: '4. Castro & Bay of Pigs', image: '/images/aqa_cold_war/l10_b1_castro_havana_1959.jpg', caption: 'Fidel Castro entering Havana after overthrowing Batista, January 1959.', sourceTag: 'CUBA · 1959–61', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 2, text: 'Closer to home, Fidel Castro seized power in Cuba in 1959, just ninety miles from Florida. <short pause> When America cut sugar trade, Castro embraced Soviet support. Kennedy’s 1961 Bay of Pigs invasion collapsed miserably, pushing Khrushchev to protect Cuba.' },
      { label: '5. Missiles Spotted', image: '/images/aqa_cold_war/l10_b3_u2_san_cristobal_1962.jpg', caption: 'U-2 reconnaissance photograph revealing Soviet missile sites in San Cristóbal.', sourceTag: 'OCT 1962', sourceMeta: 'US CIA · Public Domain', graphicIdx: 3, text: 'In October 1962, U-2 spy planes spotted Soviet nuclear missile launchers under construction in Cuba. <short pause> Rejecting risky air strikes, Kennedy announced a naval quarantine. For thirteen terrifying days, warships faced Soviet freighters across the Atlantic.' },
      { label: '6. Secret Peace Swap', image: '/images/aqa_cold_war/l10_s3_adlai_stevenson_un_1962.jpg', caption: 'Adlai Stevenson confronting the Soviet envoy with U-2 photos at the UN.', sourceTag: 'UN CLASH · 1962', sourceMeta: 'US National Archives · Public Domain', graphicIdx: 3, text: 'Adlai Stevenson shamed Moscow with photographs at the UN. <short pause> Privately, Robert Kennedy struck a crucial deal. Khrushchev removed Cuban missiles if America spared Cuba. Months later, America quietly pulled outdated missiles from Turkey.' },
      { label: '7. Stepping Back Together', image: '/images/aqa_cold_war/l10_b5_test_ban_treaty_1963.jpg', caption: 'Signing the Limited Nuclear Test Ban Treaty, 1963.', sourceTag: '1963 THAW', sourceMeta: 'JFK Library · Public Domain', graphicIdx: 4, text: 'Shocked by how close nuclear disaster loomed, both capitals built a direct Moscow-Washington hotline in 1963. <short pause> Weeks later came the Limited Test Ban Treaty. Khrushchev appeared weak to rivals, yet humanity avoided atomic war.' },
      { label: '8. Comparing Korea & Cuba', image: '/images/aqa_conflict_asia/l02_banner_inchon_landing_1950.jpg', caption: 'Inchon landing highlights the military scale of containment in Korea.', sourceTag: 'SYNTHESIS', sourceMeta: '1950–1962', graphicIdx: 6, compareImages: [
        { src: '/images/aqa_conflict_asia/l02_banner_inchon_landing_1950.jpg', label: 'KOREA (1950–53)', sub: 'Stalemate at 38th', tone: 'blue' },
        { src: '/images/aqa_cold_war/l10_b2_bay_of_pigs_1961.jpg', label: 'BAY OF PIGS (1961)', sub: 'Invasion backfired', tone: 'red' },
        { src: '/images/aqa_cold_war/l10_b3_u2_san_cristobal_1962.jpg', label: 'MISSILES (1962)', sub: 'Secret diplomacy won', tone: 'green' },
      ], text: 'Weigh Korea beside Cuba. <short pause> In Korea, firepower stopped North Korean conquest yet stalled in bloody stalemate. In Cuba, covert invasion failed, while patient blockade plus secret compromise removed the missiles peacefully.' },
      { label: '9. Limits of Power', image: '/images/aqa_cold_war/l10_banner_excomm_1962.jpg', caption: 'Containment kept communism out of South Korea, yet Cuba stayed Communist.', sourceTag: 'VERDICT', sourceMeta: 'Key Question 5 · 1962', graphicIdx: 7, text: 'Both crises proved nuclear war terrified both sides. <short pause> America contained expansion in South Korea and pushed missiles off Cuba—yet Communist rulers stayed firmly planted in Pyongyang and Havana.' },
      { label: '10. Deeper Into Vietnam', image: '/images/aqa_cold_war/l10_banner_excomm_1962.jpg', caption: 'Vietnam next exposed containment’s sharpest limits.', sourceTag: 'TAKEAWAY', sourceMeta: 'Next: Vietnam War', graphicIdx: 7, text: 'Kennedy’s relief over Cuba fuelled misplaced confidence inside Washington. <short pause> Next, containment plunged into Vietnam—where guerrilla warfare shattered US firepower.' },
    ],
    quickCheck: [
      { q: 'Why could the UN Security Council vote to defend South Korea in 1950?', opts: ['China voted in favour of Truman', 'The Soviet Union was boycotting the Council', 'Britain threatened to leave'], ans: 1, fb: 'Absent over China’s UN seat, Moscow missed its chance to veto intervention.' },
      { q: 'How did Kennedy publicly force Soviet missiles out of Cuba without bombing sites?', opts: ['A naval quarantine plus secret removal of US missiles in Turkey', 'Invading Havana directly', 'Ending all NATO ties in Europe'], ans: 0, fb: 'Quarantine kept talks alive while the secret Turkey pledge helped Khrushchev back down.' },
      { q: 'What was set up in 1963 to lower the risk of accidental nuclear war?', opts: ['The Warsaw Pact', 'The Marshall Plan', 'The direct Moscow–Washington hotline'], ans: 2, fb: 'Paired with the Limited Test Ban Treaty, the hotline allowed rapid crisis communication.' },
    ],
  }),

  // ===================== L10 (KT5 · Cast A) =====================
  buildLesson({
    lessonId: 'lesson_10', num: '10', ktNum: 5,
    shortTitle: 'American Involvement in the Vietnam War',
    takeaway: 'Despite huge firepower, guerrilla tactics, the Tet Offensive, My Lai, and fierce domestic protest forced US withdrawal—ending in Saigon’s fall in April 1975.',
    cover: {
      title: 'Why Did the USA Fail to Win the Vietnam War by 1975?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'How did lightly armed guerrillas outlast the world’s richest superpower in Vietnam?',
      hookSub: 'Press Play to trace Domino Theory, tunnels, Tet, My Lai, anti-war protest, and Saigon 1975.',
      sourceLabel: 'Key Evidence',
      provenance: 'US Marines fighting inside Hue during the Tet Offensive, February 1968 (USMC, Public Domain).',
      image: '/images/aqa_conflict_asia/l08_banner_tet_hue_marines_1968.jpg',
    },
    graphics: [
      gPair('Escalation', '1954–1965', { kicker: 'DOMINO THEORY', title: 'Fear of Asian Spread', sub: 'France defeated at **Dien Bien Phu 1954**', tone: 'blue' }, '→', { kicker: 'TONKIN (1964)', title: 'Combat Troops Land', sub: 'Over **500,000 US troops** by 1968', tone: 'red' }),
      gHeroActions('Two Ways of War', '1965–1968', 'GUERRILLA VS FIREPOWER', '1968', 'Technology struggled to win **peasant hearts**', [
        { label: '1 · VIET CONG', title: 'Tunnels & Trail', sub: 'Ambushes, traps & **Ho Chi Minh Trail**', tone: 'green' },
        { label: '2 · US FORCES', title: 'Napalm & Sweeps', sub: 'Search and destroy hurt **ordinary villagers**', tone: 'red' },
      ]),
      gHeroBullets('1968 Turning Point', '1968–1969', 'TET & MY LAI SHOCK', '1968', 'TV screens turned **American voters**', 'red', [
        '**Tet (Jan 1968)**: VC hit **100+ cities** & US Embassy',
        '**Cronkite**: Called war stuck in **stalemate**',
        '**My Lai (Mar 1968)**: News broke in **Nov 1969**',
      ]),
      gPair('Home Protest', '1967–1971', { kicker: 'DRAFT & COST', title: 'Campus Marches', sub: 'TV casualties & **Kent State shootings**', tone: 'gold' }, '↓', { kicker: 'NIXON SHIFT', title: 'Vietnamisation', sub: 'Gradual pullback & **secret bombing**', tone: 'blue' }),
      gPair('Endgame', '1973–1975', { kicker: 'PARIS ACCORDS (1973)', title: 'Last US Troops Out', sub: 'Peace with honour **collapsed fast**', tone: 'gold' }, '→', { kicker: 'APR 1975', title: 'Fall of Saigon', sub: 'Vietnam united under **Communist rule**', tone: 'red' }),
      gHeroBullets('Why USA Lost', 'Synthesis', 'FOUR DECISIVE FACTORS', '1975', 'Military strength **did not fit the war**', 'red', [
        '**Guerrilla skill** & relentless Northern morale',
        '**Weak South regime** lost peasant trust',
        '**Media & protest** broke US political will',
      ]),
      gStrip3('Vietnam Arc', '1965–1975', [
        { label: '1965–1967', title: 'Escalation', sub: 'Firepower failed to break VC', tone: 'blue' },
        { label: '1968', title: 'Tet & My Lai', sub: 'Public belief collapsed at home', tone: 'red' },
        { label: '1973–1975', title: 'Saigon Falls', sub: 'US left; Communist victory', tone: 'red' },
      ]),
      gVerdict3('1975 Verdict', 'Apr 1975', [
        { kicker: 'MILITARY GAP', title: 'Wrong Tactics', sub: 'Bombing alienated rural civilians', tone: 'red' },
        { kicker: 'HOME FRONT', title: 'TV & Protest', sub: '58,000 dead eroded voter backing', tone: 'gold' },
        { kicker: 'DOMINO LIMIT', title: 'Containment Failed', sub: 'Vietnam, Laos & Cambodia turned', tone: 'blue' },
      ]),
    ],
    beats: [
      { label: '1. Street Fighting in Hue', image: '/images/aqa_conflict_asia/l08_banner_tet_hue_marines_1968.jpg', caption: 'US Marines advancing through shattered Hue during the Tet Offensive, 1968.', sourceTag: 'TET · FEB 1968', sourceMeta: 'US Marine Corps · Public Domain', graphicIdx: 0, text: 'In February 1968, street battles tore through Hue in South Vietnam. <short pause> After a decade of vast spending, America left in defeat.' },
      { label: '2. Dominoes & Tonkin', image: '/images/aqa_conflict_asia/l06_b5_marines_danang_1965.jpg', caption: 'First US combat Marines landing at Da Nang beach, March 1965.', sourceTag: 'DA NANG · 1965', sourceMeta: 'US Marine Corps · Public Domain', graphicIdx: 0, text: 'US leaders feared the Domino Theory: if Vietnam fell Communist, neighbours would follow. <short pause> Backing unpopular South leaders, America escalated after the 1964 Gulf of Tonkin incident. By March 1965, combat Marines landed openly at Da Nang.' },
      { label: '3. Tunnels vs Napalm', image: '/images/aqa_conflict_asia/l07_b1_cu_chi_tunnel_1967.jpg', caption: 'Soldier entering a concealed Viet Cong tunnel system near Cu Chi, 1967.', sourceTag: 'GUERRILLA WAR', sourceMeta: 'US Army · Public Domain', graphicIdx: 1, text: 'Viet Cong fighters dug deep tunnels and struck from jungle cover before vanishing. <short pause> US forces answered with Agent Orange, napalm, and Search and Destroy raids. Yet burning villages drove angry peasants straight toward the guerrillas.' },
      { label: '4. Tet Shocks America', image: '/images/aqa_conflict_asia/l08_s1_tet_saigon_embassy_1968.jpg', caption: 'Damage inside the US Embassy compound in Saigon during Tet, January 1968.', sourceTag: 'SAIGON · JAN 1968', sourceMeta: 'US Army · Public Domain', graphicIdx: 2, text: 'In January 1968, the Tet Offensive struck over one hundred cities and the US Embassy in Saigon. <short pause> American troops recaptured lost towns quickly, yet stunned TV viewers saw victory promised by generals was nowhere near. My Lai revelations followed.' },
      { label: '5. Protest at Home', image: '/images/aqa_conflict_asia/l10_banner_pentagon_protest_1967.jpg', caption: 'Mass anti-war protest outside the Pentagon, October 1967.', sourceTag: 'PENTAGON · 1967', sourceMeta: 'US National Archives · Public Domain', graphicIdx: 3, text: 'In November 1969, news broke of the March 1968 My Lai massacre, deepening moral shock. <short pause> Draft lotteries, heavy casualties, and the 1970 Kent State shootings drove huge marches. By 1968, President Johnson had quit running for re-election.' },
      { label: '6. The Trail That Never Stopped', image: '/images/aqa_conflict_asia/l07_b2_ho_chi_minh_trail_bicycles.jpg', caption: 'Packed bicycles moving supplies down the Ho Chi Minh Trail.', sourceTag: 'SUPPLY LINE', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 1, text: 'American bombers dropped more explosives on Indochina than during World War Two. <short pause> Yet supply bicycles and porters kept moving weapons silently along the Ho Chi Minh Trail through Laos and Cambodia, replacing losses year after year.' },
      { label: '7. Peace Talks & Saigon', image: '/images/aqa_conflict_asia/l12_b4_saigon_evacuation_1975.jpg', caption: 'Crowds evacuating Saigon as North Vietnamese tanks neared, April 1975.', sourceTag: 'SAIGON · APR 1975', sourceMeta: 'US DoD · Public Domain', graphicIdx: 4, text: 'Nixon launched Vietnamisation, pulling US troops home slowly while negotiating in Paris. <short pause> Accords signed in 1973 ended direct US combat. Two years later, in April 1975, Northern tanks rolled into Saigon and united Vietnam.' },
      { label: '8. Why Firepower Lost', image: '/images/aqa_conflict_asia/l11_s4_nguyen_thi_binh_signature_1973.jpg', caption: 'Vietnamese delegate Madame Nguyễn Thị Bình signing the 1973 Paris Peace Accords.', sourceTag: 'SYNTHESIS', sourceMeta: '1965–1975', graphicIdx: 6, compareImages: [
        { src: '/images/aqa_conflict_asia/l07_b1_cu_chi_tunnel_1967.jpg', label: 'GUERRILLA TACTICS', sub: 'Tunnels & Trail', tone: 'green' },
        { src: '/images/aqa_conflict_asia/l08_s1_tet_saigon_embassy_1968.jpg', label: '1968 TET SHOCK', sub: 'Credibility collapsed', tone: 'red' },
        { src: '/images/aqa_conflict_asia/l10_banner_pentagon_protest_1967.jpg', label: 'HOME PROTEST', sub: 'Will to fight broke', tone: 'gold' },
      ], text: 'Put all three causes together. <short pause> Guerrilla endurance negated US bombs. Tet and My Lai wrecked trust in Washington’s leaders. Anti-war protest then drained political patience, handing determined Vietnamese fighters ultimate victory.' },
      { label: '9. Judgement on Defeat', image: '/images/aqa_conflict_asia/l08_banner_tet_hue_marines_1968.jpg', caption: 'Over 58,000 Americans and millions of Vietnamese died in the war.', sourceTag: 'VERDICT', sourceMeta: 'Key Question 5 · 1975', graphicIdx: 7, text: 'Superior weapons could not defeat a popular national movement willing to endure huge losses. <short pause> Over 58,000 Americans and millions of Vietnamese died before Saigon fell.' },
      { label: '10. Back to Eastern Europe', image: '/images/aqa_conflict_asia/l08_banner_tet_hue_marines_1968.jpg', caption: 'Meanwhile, Moscow faced its own uprisings across Eastern Europe.', sourceTag: 'TAKEAWAY', sourceMeta: 'Next: Soviet Control', graphicIdx: 7, text: 'Vietnam proved superpower force had hard limits abroad. <short pause> Now turn back to Europe, where tanks rolled into Budapest and Prague to hold the Soviet bloc together.' },
    ],
    quickCheck: [
      { q: 'Why was the 1968 Tet Offensive a turning point despite US battlefield recapture?', opts: ['It shattered American public belief that victory was close', 'It ended the Cold War in Europe', 'It forced North Vietnam to surrender'], ans: 0, fb: 'TV footage of attacks on the US Embassy contradicted optimistic military claims.' },
      { q: 'What was Nixon’s policy of gradually withdrawing US soldiers while arming South Vietnam?', opts: ['Domino Theory', 'Vietnamisation', 'Containment'], ans: 1, fb: 'Vietnamisation aimed to hand fighting to South Vietnamese troops while easing US protest.' },
      { q: 'When did news of the March 1968 My Lai massacre break to the American public?', opts: ['January 1965', 'April 1975', 'November 1969'], ans: 2, fb: 'Delayed reporting sparked huge outrage in late 1969 and intensified anti-war marches.' },
    ],
  }),

  // ===================== L11 (KT6 · Cast B) =====================
  buildLesson({
    lessonId: 'lesson_11', num: '11', ktNum: 6,
    shortTitle: 'Hungary (1956), Berlin Wall (1961) & Prague (1968)',
    takeaway: 'Whenever Eastern Europeans demanded freedom, Moscow responded with tanks and concrete—crushing Hungary, sealing Berlin, and imposing the Brezhnev Doctrine on Prague.',
    cover: {
      title: 'How Secure Was the USSR’s Control Over Eastern Europe, 1956–1968?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'If Soviet control needed tanks and barbed wire, how strong was Moscow’s empire really?',
      hookSub: 'Press Play to compare Budapest 1956, the Berlin Wall 1961, and Prague Spring 1968.',
      sourceLabel: 'Key Evidence',
      provenance: 'Protesters and Soviet tanks in Budapest’s Kossuth Square, October 1956 (CC BY-SA 3.0).',
      image: '/images/aqa_cold_war/l08_banner_budapest_kossuth_1956.jpg',
    },
    graphics: [
      gPair('Hungary 1956', 'Oct–Nov 1956', { kicker: 'IMRE NAGY’S PLAN', title: 'Leave Warsaw Pact', sub: 'Free votes & **end one-party rule**', tone: 'blue' }, '→', { kicker: 'SOVIET TANKS', title: 'Crushed in Days', sub: 'Red Army **executed Nagy in 1958**', tone: 'red' }),
      gHeroActions('Berlin Crisis', '1958–1961', 'REFUGEE BRAIN DRAIN', '3 Million', 'Skilled East Germans **fled west 1949–61**', [
        { label: '1 · 13 AUG 1961', title: 'Barbed Wire Up', sub: 'Overnight wall **split families in two**', tone: 'red' },
        { label: '2 · COLD SYMBOL', title: 'Propaganda Loss', sub: 'Walls built to **keep people in**', tone: 'gold' },
      ]),
      gHeroBullets('Prague Spring', '1968', 'DUBČEK’S REFORMS', '1968', '“Socialism with a **human face**”', 'blue', [
        'Censorship eased; **travel & trade opened**',
        'Promised to stay inside the **Warsaw Pact**',
        'Brezhnev feared **spread to East Germany & Poland**',
      ]),
      gPair('Brezhnev Doctrine', 'Aug 1968', { kicker: 'WARSAW PACT', title: '500,000 Troops', sub: 'Invaded Czechoslovakia **20 August 1968**', tone: 'red' }, '↓', { kicker: 'NO EXIT RULE', title: 'Limited Sovereignty', sub: 'Threat to one **threatened all bloc**', tone: 'gold' }),
      gPair('Western Limits', '1956 & 1968', { kicker: 'USA CONDEMNED', title: 'No Armed Rescue', sub: 'Feared **nuclear war in Europe**', tone: 'blue' }, '+', { kicker: 'SUEZ 1956', title: 'Distracted West', sub: 'Britain & France split over **Egypt**', tone: 'gold' }),
      gHeroBullets('1956 vs 1968', 'Compare', 'HUNGARY & CZECHOSLOVAKIA', '1956–68', 'Different demands, **same crushing end**', 'red', [
        '**Hungary 1956**: Tried leaving Pact; violent street battle',
        '**Prague 1968**: Stayed in Pact; peaceful protest crushed',
        '**Lesson**: Even **gentle reform** broke Soviet tolerance',
      ]),
      gStrip3('Iron Grip', '1956–1968', [
        { label: 'NOV 1956', title: 'Budapest', sub: 'Tanks crushed Nagy’s exit bid', tone: 'red' },
        { label: 'AUG 1961', title: 'Berlin Wall', sub: 'Concrete stopped refugee flow', tone: 'gold' },
        { label: 'AUG 1968', title: 'Prague', sub: 'Brezhnev Doctrine blocked reform', tone: 'red' },
      ]),
      gVerdict3('1968 Verdict', '1968', [
        { kicker: 'SURFACE POWER', title: 'Tanks Held Line', sub: 'Empire kept intact by force', tone: 'red' },
        { kicker: 'DEEP WEAKNESS', title: 'Zero Consent', sub: 'Walls proved people wanted out', tone: 'gold' },
        { kicker: 'WEST WATCHED', title: 'No Military Aid', sub: 'Nuclear fear froze action', tone: 'blue' },
      ]),
    ],
    beats: [
      { label: '1. Flag of Defiance', image: '/images/aqa_cold_war/l08_banner_budapest_kossuth_1956.jpg', caption: 'Hungarian crowds protesting in Kossuth Square, Budapest, October 1956.', sourceTag: 'BUDAPEST · 1956', sourceMeta: 'Fortepan · CC BY-SA 3.0', graphicIdx: 0, text: 'In October 1956, crowds packed Budapest demanding freedom from Moscow. <short pause> Over twelve years, tanks and concrete guarded Soviet control.' },
      { label: '2. Hungary’s Broken Spring', image: '/images/gcse_cold_war/kt1/cw_l4_b0_toppled_stalin_statue_budapest_1956.jpg', caption: 'Toppled statue of Joseph Stalin on Budapest streets, October 1956.', sourceTag: 'HUNGARY · 1956', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 0, text: 'Emboldened by Khrushchev’s criticism of Stalin, Hungarians toppled Stalin’s statue in Budapest. <short pause> Imre Nagy promised free elections and withdrawal from the Warsaw Pact. On 4 November 1956, Soviet tanks smashed back, killing thousands and executing Nagy later.' },
      { label: '3. Sealing Berlin Overnight', image: '/images/aqa_cold_war/l09_b3_berlin_barbed_wire_1961.jpg', caption: 'East German workers erecting barbed wire across Berlin, August 1961.', sourceTag: 'BERLIN · AUG 1961', sourceMeta: 'Bundesarchiv · CC BY-SA 3.0 DE', graphicIdx: 1, text: 'Between 1949 and 1961, nearly three million East Germans fled through West Berlin. <short pause> Losing doctors and engineers threatened collapse. On 13 August 1961, troops strung barbed wire overnight, then poured concrete. East Germany stayed intact, yet suffered global shame.' },
      { label: '4. Reform in Prague', image: '/images/aqa_cold_war/l11_b1_alexander_dubcek_1968.jpg', caption: 'Alexander Dubček greeting crowds during the 1968 Prague Spring.', sourceTag: 'PRAGUE · 1968', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 2, text: 'In 1968, Czechoslovak leader Alexander Dubček launched the Prague Spring. <short pause> Seeking socialism with a human face, he ended censorship and opened borders. Crucially, unlike Nagy, he promised loyalty to the Warsaw Pact and Moscow.' },
      { label: '5. Brezhnev Sends Tanks', image: '/images/aqa_cold_war/l11_b3_soviet_tanks_prague_1968.jpg', caption: 'Soviet tanks rolling into central Prague, August 1968.', sourceTag: 'INVASION · AUG 1968', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 3, text: 'Reforms terrified Soviet leader Leonid Brezhnev, who feared contagion in Poland and East Germany. <short pause> On 20 August 1968, 500,000 Warsaw Pact troops invaded. His Brezhnev Doctrine warned that any threat to one Communist state justified joint intervention.' },
      { label: '6. Holed Flag & Leaping Guard', image: '/images/aqa_cold_war/l09_s1_conrad_schumann_1961.jpg', caption: 'East German border guard Conrad Schumann leaping barbed wire in August 1961.', sourceTag: 'SYMBOL · 1961', sourceMeta: 'Peter Leibing · Public Domain', graphicIdx: 4, text: 'Images exposed the empire’s hollow heart. <short pause> In Budapest, citizens cut the Communist emblem out of flags. In Berlin, young border guard Conrad Schumann vaulted barbed wire to freedom. Meanwhile, nuclear fears stopped the West sending armies to rescue them.' },
      { label: '7. Compare 1956 and 1968', image: '/images/aqa_cold_war/l11_s3_prague_street_protest_1968.jpg', caption: 'Czechoslovak citizens confronting Warsaw Pact tanks peacefully in August 1968.', sourceTag: 'COMPARISON', sourceMeta: '1956 vs 1968', graphicIdx: 5, text: 'Compare Budapest and Prague directly. <short pause> Nagy demanded neutrality outside the Warsaw Pact and sparked bloody street battles. Dubček stayed loyal and chose peaceful resistance. Yet Moscow crushed both—proving even gentle liberty crossed its red line.' },
      { label: '8. Three Crises Side by Side', image: '/images/aqa_cold_war/l08_s2_hungarian_holed_flag_1956.jpg', caption: 'Hungary’s flag with the Soviet crest cut out became an enduring symbol of 1956.', sourceTag: 'SYNTHESIS', sourceMeta: '1956–1968', graphicIdx: 6, compareImages: [
        { src: '/images/aqa_cold_war/l08_s2_hungarian_holed_flag_1956.jpg', label: 'HUNGARY 1956', sub: 'Violent crackdown', tone: 'red' },
        { src: '/images/aqa_cold_war/l09_s1_conrad_schumann_1961.jpg', label: 'BERLIN 1961', sub: 'Flight walled off', tone: 'gold' },
        { src: '/images/aqa_cold_war/l11_s3_prague_street_protest_1968.jpg', label: 'PRAGUE 1968', sub: 'Peaceful spring crushed', tone: 'red' },
      ], text: 'Set all three crises together. <short pause> Each time citizens asked for freedom, Moscow reached for barbed wire or armour. Military control survived—yet moral belief in Soviet rule eroded deeply inside every bloc capital.' },
      { label: '9. Strong Outside, Fragile Inside', image: '/images/aqa_cold_war/l08_banner_budapest_kossuth_1956.jpg', caption: 'Soviet dominance relied on tanks rather than willing consent.', sourceTag: 'VERDICT', sourceMeta: 'Key Question 6 · 1968', graphicIdx: 7, text: 'On maps, the USSR looked rock-solid in 1968. <short pause> Yet an empire that had to shoot demonstrators and wall off workers rested strictly on fear, never lasting consent.' },
      { label: '10. Twelve Years to Freedom', image: '/images/aqa_cold_war/l08_banner_budapest_kossuth_1956.jpg', caption: 'Poland’s Solidarity union would soon test Moscow again.', sourceTag: 'TAKEAWAY', sourceMeta: 'Next: Solidarity & 1989', graphicIdx: 7, text: 'For two decades, tanks kept Eastern Europe quiet. <short pause> Yet once Polish workers launched Solidarity and Gorbachev refused to send armour, the whole bloc unraveled.' },
    ],
    quickCheck: [
      { q: 'What key demand pushed Khrushchev to crush Hungary in November 1956?', opts: ['Imre Nagy moving to leave the Warsaw Pact', 'Hungary joining NATO immediately', 'Building a wall across Budapest'], ans: 0, fb: 'Exiting the Pact threatened the entire Soviet defensive buffer across Eastern Europe.' },
      { q: 'Why was the Berlin Wall built in August 1961?', opts: ['To block West German tanks', 'To stop nearly three million skilled East Germans fleeing west', 'To separate Poland from East Germany'], ans: 1, fb: 'Massive brain drain threatened East Germany’s economy and international survival.' },
      { q: 'What did the Brezhnev Doctrine declare in 1968?', opts: ['Every bloc state could hold free elections', 'The USSR would leave East Germany', 'Warsaw Pact states would intervene to keep Communist rule intact'], ans: 2, fb: 'It justified invading Czechoslovakia and warned reformers across Eastern Europe.' },
    ],
  }),

  // ===================== L12 (KT6 · Cast B) =====================
  buildLesson({
    lessonId: 'lesson_12', num: '12', ktNum: 6,
    shortTitle: 'Solidarity in Poland & Collapse of Soviet Control',
    takeaway: 'Poland’s Solidarity union proved peaceful mass opposition could survive; Gorbachev’s reforms and ending the Brezhnev Doctrine then unleashed 1989’s collapse.',
    cover: {
      title: 'How Did Soviet Control Collapse So Completely in 1989?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'How did an empire backed by tanks unravel peacefully across Eastern Europe in one year?',
      hookSub: 'Press Play to trace Solidarity, Gorbachev, Sinatra Doctrine, and the fall of the Berlin Wall.',
      sourceLabel: 'Key Evidence',
      provenance: 'Crowds celebrating atop the Berlin Wall before the Brandenburg Gate, November 1989 (Public Domain).',
      image: '/images/gcse_cold_war/kt3/cw_l12_banner_brandenburg_gate_wall_1989.jpg',
    },
    graphics: [
      gPair('Solidarity 1980', 'Aug 1980', { kicker: 'GDAŃSK SHIPYARD', title: 'Lech Wałęsa Led', sub: '10 million joined **independent union**', tone: 'blue' }, '→', { kicker: 'DEC 1981', title: 'Martial Law', sub: 'Banned, yet **underground faith endured**', tone: 'gold' }),
      gHeroActions('Gorbachev’s Gamble', '1985', 'TWO KEY REFORMS', '1985', 'Aimed to **save, not end** Communism', [
        { label: '1 · GLASNOST', title: 'Openness', sub: 'Freed speech **unleashed angry criticism**', tone: 'blue' },
        { label: '2 · PERESTROIKA', title: 'Restructuring', sub: 'Economy stumbled; **shortages deepened**', tone: 'red' },
      ]),
      gHeroBullets('Sinatra Doctrine', '1988–1989', 'BREZHNEV DOCTRINE DEAD', '1989', '“Do it **their own way**” — no tanks', 'green', [
        'USSR **too broke** to police Eastern Europe',
        'June 1989: **Solidarity swept Polish vote**',
        'Hungary opened **Austrian border** in May 1989',
      ]),
      gPair('Berlin Wall', '9 Nov 1989', { kicker: 'SCHABOWSKI ERROR', title: '“Immediately!”', sub: 'Broadcast drew **thousands to gates**', tone: 'gold' }, '→', { kicker: 'CHECKPOINT OPEN', title: 'Wall Fell', sub: 'Crowds danced on **Brandenburg concrete**', tone: 'green' }),
      gPair('Domino Fall', 'Late 1989', { kicker: 'VELVET REVOLUTION', title: 'Prague Freed', sub: 'No shots fired; **Havel took power**', tone: 'blue' }, '+', { kicker: 'ROMANIA', title: 'Ceaușescu Fell', sub: 'Only violent **1989 revolution**', tone: 'red' }),
      gHeroBullets('Gorbachev’s Role', 'Synthesis', 'STRUCTURAL + PERSONAL', '1989–1991', 'Weak economy met **restraint at the top**', 'gold', [
        'Reagan’s **arms race** strained Soviet budgets',
        'Solidarity & **ordinary crowds** seized momentum',
        'Refusing force turned **reform into collapse**',
      ]),
      gStrip3('1989 Revolution', '1980–1989', [
        { label: '1980–1989', title: 'Solidarity', sub: 'Workers won Poland’s June vote', tone: 'blue' },
        { label: '1985–1988', title: 'Gorbachev', sub: 'Glasnost & end of tank rule', tone: 'gold' },
        { label: 'NOV 1989', title: 'Berlin Wall', sub: 'Division collapsed peacefully', tone: 'green' },
      ]),
      gVerdict3('1989 Verdict', 'Nov 1989', [
        { kicker: 'PEOPLE POWER', title: 'Fear Vanished', sub: 'Unarmed crowds filled the streets', tone: 'green' },
        { kicker: 'KEY CHOICE', title: 'No Red Army', sub: 'Gorbachev refused bloodshed', tone: 'blue' },
        { kicker: 'CENTURY ARC', title: 'Cold War Ended', sub: 'USSR dissolved two years later', tone: 'gold' },
      ]),
    ],
    beats: [
      { label: '1. Night the Wall Fell', image: '/images/gcse_cold_war/kt3/cw_l12_banner_brandenburg_gate_wall_1989.jpg', caption: 'Berliners standing atop the Berlin Wall before the Brandenburg Gate, November 1989.', sourceTag: 'BERLIN · NOV 1989', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 0, text: 'In November 1989, ecstatic crowds climbed straight atop the Berlin Wall. <short pause> After forty years, Moscow’s empire in Eastern Europe collapsed peacefully.' },
      { label: '2. Solidarity in Gdańsk', image: '/images/gcse_cold_war/kt3/cw_l12_b0_polish_round_table_1989.jpg', caption: 'Solidarity and Polish government delegates meeting at the 1989 Round Table talks.', sourceTag: 'POLAND · 1980–89', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 0, text: 'The crack opened in Poland in August 1980. <short pause> Electrician Lech Wałęsa led Solidarity, an independent shipyard union backed by millions and the Polish Pope. Martial law banned it in 1981, yet underground Solidarity kept resistance alive all decade.' },
      { label: '3. Gorbachev Opens the Door', image: '/images/gcse_cold_war/kt3/cw_l11_b2_reagan_gorbachev_hofdi_steps_1986.jpg', caption: 'Reagan and Gorbachev meeting in Reykjavik, October 1986.', sourceTag: 'REYKJAVIK · 1986', sourceMeta: 'White House · Public Domain', graphicIdx: 1, text: 'Facing failing factories and a crushing arms race, Mikhail Gorbachev took power in 1985. <short pause> He tried saving socialism with Perestroika economic reform and Glasnost openness. Instead, openness exposed corruption and fuelled angry demands for real democracy.' },
      { label: '4. No More Soviet Tanks', image: '/images/gcse_cold_war/reagan_brandenburg_gate_1987.jpg', caption: 'Ronald Reagan challenging Gorbachev at the Brandenburg Gate, June 1987.', sourceTag: '1987–1989', sourceMeta: 'White House · Public Domain', graphicIdx: 2, text: 'Critically, Gorbachev abandoned the Brezhnev Doctrine. <short pause> Spokesman Gennady Gerasimov joked nations could take the Sinatra Doctrine—doing it their own way. When Solidarity swept Poland’s June 1989 elections, Moscow stayed silent. Hungary opened its Austrian border too.' },
      { label: '5. One Slip Opens Gates', image: '/images/ks3_cold_war/cw_l6_s3_schabowski_note_1989.jpg', caption: 'Günter Schabowski’s handwritten press briefing note, 9 November 1989.', sourceTag: '9 NOV 1989', sourceMeta: 'Archival Document · Public Domain', graphicIdx: 3, text: 'On 9 November 1989, East German official Günter Schabowski misread a travel memo live on television. <short pause> Told travel rules applied immediately, tens of thousands rushed Berlin’s gates. Outnumbered guards refused to fire and raised the barriers.' },
      { label: '6. Bornholmer Crossing', image: '/images/gcse_cold_war/kt3/cw_parallel_bornholmer_crossing_1989.jpg', caption: 'East Berliners streaming peacefully past Bornholmer Street guards, 9 November 1989.', sourceTag: 'BORNHOLMER · 1989', sourceMeta: 'Bundesarchiv · CC BY-SA 3.0 DE', graphicIdx: 3, text: 'At Bornholmer Street, border guards stared out at cheering crowds pressing forward. <short pause> Without orders from Moscow to shoot, the gates swung open. Tears, hugs, and champagne flooded West Berlin as concrete hammers chipped the Wall apart.' },
      { label: '7. Dominoes Across Europe', image: '/images/cold_war/berlin_wall_fall_1989.jpg', caption: 'Crowds celebrating across the shattered Berlin Wall, November 1989.', sourceTag: 'DOMINOES · 1989', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 4, text: 'Weeks later, Czechoslovakia’s peaceful Velvet Revolution ended Communist rule. <short pause> Only Romania turned bloody as dictator Ceaușescu fell. Within two years, the Warsaw Pact vanished and the Soviet Union itself dissolved in December 1991.' },
      { label: '8. Why It Ended Fast', image: '/images/gcse_cold_war/kt3/cw_l12_b4_belavezha_accords_cis_1991.jpg', caption: 'Leaders signing the accords ending the Soviet Union, December 1991.', sourceTag: 'SYNTHESIS', sourceMeta: '1980–1991', graphicIdx: 6, compareImages: [
        { src: '/images/gcse_cold_war/kt3/cw_l12_b0_polish_round_table_1989.jpg', label: 'SOLIDARITY', sub: 'Peaceful pressure', tone: 'blue' },
        { src: '/images/gcse_cold_war/kt3/cw_l11_b2_reagan_gorbachev_hofdi_steps_1986.jpg', label: 'GORBACHEV', sub: 'Ended tank rule', tone: 'gold' },
        { src: '/images/gcse_cold_war/kt3/cw_parallel_bornholmer_crossing_1989.jpg', label: 'BERLIN 1989', sub: 'Fear disappeared', tone: 'green' },
      ], text: 'Weigh all three forces together. <short pause> Solidarity proved Communist bosses could lose legitimacy. Economic weakness forced Gorbachev’s hand. Refusing to send Red Army tanks turned a slow reform drive into total collapse.' },
      { label: '9. Credit Where Due', image: '/images/gcse_cold_war/kt3/cw_l12_banner_brandenburg_gate_wall_1989.jpg', caption: 'Citizens claimed freedom once the threat of Soviet tanks lifted.', sourceTag: 'VERDICT', sourceMeta: 'Key Question 6 · 1989', graphicIdx: 7, text: 'Gorbachev never planned to dissolve his empire. <short pause> Yet by ending violence and speaking openly, he unlocked decades of pent-up courage among ordinary people from Gdańsk to Prague and Berlin.' },
      { label: '10. Seventy Years Closed', image: '/images/gcse_cold_war/kt3/cw_l12_banner_brandenburg_gate_wall_1989.jpg', caption: 'From Versailles in 1919 to Berlin in 1989—the twentieth century transformed.', sourceTag: 'TAKEAWAY', sourceMeta: 'Course Complete · 1919–1989', graphicIdx: 7, text: 'Seventy years after Versailles promised lasting peace, the Cold War division ended without world war. <short pause> Replay any story here to trace how power shifted from Paris to Berlin.' },
    ],
    quickCheck: [
      { q: 'Why did Solidarity survive despite being banned under martial law in 1981?', opts: ['NATO bombed Warsaw shipyards', 'Mass worker support, Catholic backing, and underground networks kept it alive', 'Stalin supported the union'], ans: 1, fb: 'Millions of Polish workers stayed loyal until Solidarity won the June 1989 elections.' },
      { q: 'What did ending the Brezhnev Doctrine mean in practice in 1989?', opts: ['The USSR refused to send tanks to stop democratic change', 'Moscow invaded West Germany', 'East Germany sealed Austria’s border'], ans: 0, fb: 'Without the threat of Soviet military intervention, Communist regimes fell rapidly.' },
      { q: 'What triggered crowds to rush Berlin’s border gates on 9 November 1989?', opts: ['A Soviet invasion from Poland', 'A US airlift landing', 'Schabowski saying new travel rules applied immediately'], ans: 2, fb: 'His live televised slip sent thousands to the Wall, overwhelming outnumbered guards.' },
    ],
  }),
];

// Validate local invariants before writing
const errors = [];
for (const l of lessons) {
  const b0Img = l.beats[0].image;
  const seen = new Set();
  for (let i = 0; i < l.beats.length; i++) {
    const b = l.beats[i];
    if (!fs.existsSync(path.join(ROOT, 'public', b.image.replace(/^\/+/, '')))) {
      errors.push(`${l.lessonId}/b${i}: missing image ${b.image}`);
    }
    if (/\/ki_|_portrait|_headshot/i.test(b.image)) errors.push(`${l.lessonId}/b${i}: portrait banned ${b.image}`);
    if (i >= 2 && i <= 6) {
      if (b.image === b0Img) errors.push(`${l.lessonId}/b${i}: reuses b0 hero image`);
      if (seen.has(b.image)) errors.push(`${l.lessonId}/b${i}: duplicate image in b2-b6 ${b.image}`);
      seen.add(b.image);
    }
    for (const c of (b.compareImages || [])) {
      if (!fs.existsSync(path.join(ROOT, 'public', c.src.replace(/^\/+/, '')))) {
        errors.push(`${l.lessonId}/b${i}: missing compareImage ${c.src}`);
      }
    }
  }
  const ansSet = new Set(l.quickCheck.map(q => q.ans));
  if (ansSet.size !== 3) errors.push(`${l.lessonId}: quickCheck ans not varied [0,1,2]`);
}
if (errors.length) {
  console.error('BUILD ERRORS:', errors);
  process.exit(1);
}

fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
fs.writeFileSync(OUT_PATH, JSON.stringify({ unitId: 'cie_20c_core', version: 3, lessons }, null, 2));
console.log(`✅ Built ${OUT_PATH} (${lessons.length} lessons, ${lessons.length * 10} beats, Cast A/B rotating).`);
