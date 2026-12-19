/**
 * Bespoke 12-Lesson Cinema Quick Story Authoring Script for
 * Cambridge IGCSE History (0470/0977) — Depth Study B: Germany, 1918–45 (`cie_germany`).
 *
 * Follows `.agents/skills/cinema-quick-story-engine/SKILL.md` v3 Spoken-Clarity Standard:
 *   - Cast A (odd Focuses: F1 L1–3, F3 L7–9): rev_female_modern_gb + rev_male_northern_gb
 *   - Cast B (even Focuses: F2 L4–6, F4 L10–12): rev_female_scottish_gb + rev_male_modern_gb
 *   - 10 beats/lesson (b0 orienting 18–28w, b1 immersion 32–42w, b2–b6 34–44w,
 *     b7 compareImages[3] + strip3.rows[3], b8–b9 isPullBack + verdict3.cards[3])
 *   - Zero static portraits, zero image repeats in b2–b6, zero camera-only deictics,
 *     zero spoken "Source A–F", avgWps <= 14.5, maxSentWords <= 24.
 *   - Solemn, restrained tone on Lesson 8 (persecution/Holocaust) and Lesson 12 (WWII/collapse).
 *
 * Output: data/quick_story_cinema/cie_germany.json
 */
import fs from 'node:fs';
import path from 'node:path';
import { HISTORYSTEP_REVISION_VOICES } from './studio_voice_registry.mjs';
import { expandBritishDatesForSpeech } from './spoken_date_normalizer.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const OUT_PATH = path.join(ROOT, 'data', 'quick_story_cinema', 'cie_germany.json');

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
    [/\bDolchstoßlegende\b/g, 'Dolkh-shtoss-leh-gen-duh'],
    [/\bReichstag\b/g, 'Rykes-tahg'],
    [/\bReichswehr\b/g, 'Rykes-vair'],
    [/\bFreikorps\b/g, 'Fry-kor'],
    [/\bVersailles\b/g, 'Ver-sigh'],
    [/\bCompiègne\b/g, 'Kom-pyen'],
    [/\bDiktat\b/g, 'Dik-taht'],
    [/\bStresemann\b/g, 'Shtray-zuh-man'],
    [/\bRentenmark\b/g, 'Ren-ten-mark'],
    [/\bBauhaus\b/g, 'Bow-house'],
    [/\bPutsch\b/g, 'Pootsh'],
    [/\bBrüning\b/g, 'Broo-ning'],
    [/\bSchleicher\b/g, 'Shly-kher'],
    [/\bHindenburg\b/g, 'Hin-den-berg'],
    [/\bGleichschaltung\b/g, 'Glyke-shahl-toong'],
    [/\bRöhm\b/g, 'Rurm'],
    [/\bFührer\b/g, 'Fyoor-er'],
    [/\bGestapo\b/g, 'Geh-stah-poh'],
    [/\bVolksgerichtshof\b/g, 'Folks-geh-rikhts-hohf'],
    [/\bNiemöller\b/g, 'Nee-mur-ler'],
    [/\bGoebbels\b/g, 'Gur-buls'],
    [/\bVolksempfänger\b/g, 'Folks-emp-feng-er'],
    [/\bKristallnacht\b/g, 'Kris-tahl-nakht'],
    [/\bEinsatzgruppen\b/g, 'Ine-zahts-groo-pen'],
    [/\bWannsee\b/g, 'Vahn-zay'],
    [/\bAuschwitz\b/g, 'Owsh-vitz'],
    [/\bStauffenberg\b/g, 'Shtow-fen-berg'],
    [/\bBonhoeffer\b/g, 'Bon-hur-fer'],
    [/\bMünster\b/g, 'Mewn-ster'],
    [/\bVolkssturm\b/g, 'Folks-shtoorm'],
    [/\bAutobahn\b/g, 'Ow-toh-bahn'],
    [/\bKraft durch Freude\b/g, 'Krahft doorkh Froy-duh'],
    [/\bKinder, Küche, Kirche\b/g, 'Kin-der, Kyoo-khuh, Keer-khuh'],
    [/\bLebensraum\b/g, 'Lay-bens-rowm'],
    [/\bMein Kampf\b/g, 'Mine Kahmpf'],
    [/\bNSDAP\b/g, 'N S D A P'],
    [/\bKPD\b/g, 'K P D'],
    [/\bSPD\b/g, 'S P D'],
    [/\bDAF\b/g, 'D A F'],
    [/\bRAD\b/g, 'R A D'],
    [/\bBDM\b/g, 'B D M'],
    [/\bKdF\b/g, 'K d F'],
    [/\b£6\.6 billion\b/g, 'six point six billion pounds'],
    [/\b100,000\b/g, 'one hundred thousand'],
    [/\b70,000\b/g, 'seventy thousand'],
    [/\b40,000\b/g, 'forty thousand'],
    [/\b30,000\b/g, 'thirty thousand'],
    [/\b25,000\b/g, 'twenty-five thousand'],
    [/\b13\.7 million\b/g, 'thirteen point seven million'],
    [/\b6 million\b/g, 'six million'],
    [/\b7 million\b/g, 'seven million'],
  ];
  for (const [rx, to] of reps) s = s.replace(rx, to);
  return expandBritishDatesForSpeech(s);
}

function buildLesson({ lessonId, num, focusNum, shortTitle, takeaway, cover, graphics, beats, quickCheck, solemn = false }) {
  const cast = focusNum % 2 === 1 ? CAST_A : CAST_B;
  const fullBeats = beats.map((b, i) => {
    const slot = i === 0 ? cast.A : (i % 2 === 1 ? cast.A : cast.B);
    const style = solemn ? 'calm, solemn, deeply respectful British documentary presenter speaking clearly and unhurriedly' : slot.style;
    const out = {
      id: `b${i}`,
      label: b.label,
      speaker: slot.speaker,
      voiceKey: slot.voiceKey,
      style,
      image: (i === 7 && b.compareImages?.[0]?.src && b.image === beats[0].image) ? b.compareImages[0].src : b.image,
      caption: b.caption,
      sourceTag: b.sourceTag,
      sourceMeta: b.sourceMeta,
      graphicIdx: b.graphicIdx,
      scale: b.scale ?? (i === 0 || i >= 8 ? 1 : (i === 1 ? 1.5 : 1.12)),
      originX: b.originX ?? 50,
      originY: b.originY ?? 45,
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
  // ===================== L1 (F1 · Cast A) =====================
  buildLesson({
    lessonId: 'lesson_1', num: '01', focusNum: 1,
    shortTitle: '1918 Revolution & Weimar Constitution',
    takeaway: 'Defeat, revolution, and the Armistice birthed the democratic Weimar Republic in 1918–19—burdened from day one by the stab-in-the-back myth and Article 48.',
    cover: {
      title: 'Was the Weimar Republic Born Weak in 1918–1919?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'How did Germany go from Empire to democracy in weeks—and what flaws lurked inside the new constitution?',
      hookSub: 'Press Play to trace naval mutiny, abdication, the Armistice, and Weimar’s democratic gamble.',
      sourceLabel: 'Key Evidence',
      provenance: 'Crowds supporting the new republican government in Berlin, winter 1918–1919 (Public Domain).',
      image: '/images/aqa_germany/l02_banner_berlin_revolution_1918.jpg',
    },
    graphics: [
      gPair('Berlin 1918', 'Nov 1918', { kicker: 'EMPIRE FALLS', title: 'Defeat & Mutiny', sub: 'Kaiser fled after **Kiel revolt**', tone: 'red' }, '→', { kicker: 'NEW REPUBLIC', title: 'Weimar Born', sub: 'Europe’s **most democratic** charter', tone: 'blue' }),
      gPair('Blockade', '1918', { kicker: 'HOME FRONT', title: 'Starvation', sub: 'Allied ships choked **German food**', tone: 'red' }, '↓', { kicker: 'KIEL MUTINY', title: 'Sailors Refused', sub: 'Revolt spread fast **across cities**', tone: 'gold' }),
      gHeroBullets('Armistice', '11 Nov 1918', 'Ebert Signed Peace', 'November', 'Two days after **Kaiser fled**', 'red', [
        'Republic inherited **military defeat**',
        'Generals spread **stab-in-the-back myth**',
        'Right-wing crowds branded **traitors**',
      ]),
      gHeroActions('Weimar Charter', 'Aug 1919', 'DEMOCRACY', 'Age 20', 'All men and women **won the vote**', [
        { label: '1 · FAIRNESS', title: 'Proportional Vote', sub: 'Tiny parties split **Reichstag seats**', tone: 'blue' },
        { label: '2 · SHORTCUT', title: 'Article 48', sub: 'President ruled **by emergency decree**', tone: 'red' },
      ]),
      gHeroBullets('Coalitions', '1919–1933', 'PR VOTING', '20 Cabinets', 'Short-lived deals **replaced stability**', 'gold', [
        'No party ever won **outright majority**',
        'Extremists gained **paid seats**',
        'Partners argued **when crisis hit**',
      ]),
      gPair('Two Myths', '1918–1919', { kicker: 'REALITY', title: 'Battlefield Defeat', sub: 'Allied tanks & **blockade broke army**', tone: 'blue' }, '≠', { kicker: 'PROPAGANDA LIE', title: 'Dolchstoßlegende', sub: 'Blamed civilians, **socialists & Jews**', tone: 'red' }),
      gStrip3('Birth Marks', '1919', [
        { label: 'FREEDOM', title: 'Full Vote', sub: 'Men & women over 20 equal', tone: 'blue' },
        { label: 'FRACTURE', title: 'PR System', sub: 'Weak coalition governments', tone: 'gold' },
        { label: 'DANGER', title: 'Article 48', sub: 'Legal escape from democracy', tone: 'red' },
      ]),
      gVerdict3('1919 Verdict', 'Aug 1919', [
        { kicker: 'ACHIEVEMENT', title: 'Bold Charter', sub: 'Rights, equality, free press', tone: 'blue' },
        { kicker: 'SHAKY START', title: 'Defeat Myth', sub: 'Republic blamed for Kaiser’s war', tone: 'red' },
        { kicker: 'KEY TEST', title: 'Needs Stability', sub: 'Prosperity kept cracks closed', tone: 'gold' },
      ]),
    ],
    beats: [
      { label: '1. Birth of Weimar', image: '/images/aqa_germany/l02_banner_berlin_revolution_1918.jpg', caption: 'Crowds backing the new republican government in Berlin, winter 1918–19.', sourceTag: 'BERLIN · 1918', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 0, text: 'In November 1918, revolution swept Germany and ended the Kaiser’s empire. <short pause> Out of defeat came the democratic Weimar Republic.' },
      { label: '2. Blockade & Exhaustion', image: '/images/aqa_germany/l02_b1_german_trench_western_front.jpg', caption: 'German infantrymen inside a frozen Western Front trench.', sourceTag: '1918 DEFEAT', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 1, text: 'By autumn 1918, four years of war had exhausted Germany. <short pause> British naval blockades starved cities of bread and coal. When Allied forces broke the Western Front, the army’s own generals admitted defeat.' },
      { label: '3. Kiel Mutiny & Abdication', image: '/images/aqa_germany/l02_b2_kiel_mutiny_1918.jpg', caption: 'Mutinous German sailors marching during the Kiel uprising, November 1918.', sourceTag: 'KIEL · NOV 1918', sourceMeta: 'Bundesarchiv · CC BY-SA 3.0 DE', graphicIdx: 1, text: 'Sailors at Kiel refused a suicidal final battle. <short pause> Mutiny spread to factory towns within days. On 9 November 1918, Kaiser Wilhelm II fled to Holland, leaving socialist leader Friedrich Ebert in charge.' },
      { label: '4. Armistice & Backlash', image: '/images/aqa_germany/l02_src_c_compiegne_armistice_1918.jpg', caption: 'Armistice signing railway carriage at Compiègne, November 1918.', sourceTag: '11 NOV 1918', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 2, text: 'Two days later, Ebert’s team signed the Armistice. <short pause> The bloodshed stopped. Yet right-wing generals instantly spread the stab-in-the-back myth, blaming new democratic leaders instead of their own lost war.' },
      { label: '5. A Bold New Charter', image: '/images/aqa_germany/l02_b5_weimar_assembly_1919.jpg', caption: 'The National Assembly meeting inside Weimar’s theatre, 1919.', sourceTag: 'WEIMAR · 1919', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 3, text: 'With Berlin too violent, deputies met safely in Weimar. <short pause> Their 1919 constitution gave every man and woman over twenty the vote, free speech, and elected presidents—making Germany strikingly democratic.' },
      { label: '6. Proportional Cracks', image: '/images/aqa_germany/l03_b1_weimar_constitution_1919.jpg', caption: 'Published text of the Weimar Constitution, August 1919.', sourceTag: 'ARTICLE 48', sourceMeta: 'Official Record · Public Domain', graphicIdx: 4, text: 'Yet two flaws waited quietly inside the rules. <short pause> Proportional representation gave tiny extreme parties Reichstag seats, forcing shaky coalitions. And Article 48 let the President rule by decree during emergencies.' },
      { label: '7. Myth Versus Fact', image: '/images/aqa_germany/l02_src_e_dolchstoss_postcard_1919.jpg', caption: 'Right-wing postcard spreading the false stab-in-the-back myth, 1919.', sourceTag: 'MYTH · 1919', sourceMeta: 'Archival Postcard · Public Domain', graphicIdx: 5, text: 'Notice how dangerous this postcard was. <short pause> It falsely told voters undefeated soldiers were betrayed from behind. That lie gave nationalists a ready weapon against democracy whenever crises struck.' },
      { label: '8. Three Founding Tensions', image: '/images/aqa_germany/l02_src_a_abdication_decree_1918.jpg', caption: 'Weimar balanced bold ideals against structural strain.', sourceTag: 'SYNTHESIS', sourceMeta: 'Focus 1 · 1918–19', graphicIdx: 6, compareImages: [
        { src: '/images/aqa_germany/l02_b2_kiel_mutiny_1918.jpg', label: 'DEFEAT', sub: 'Kiel mutiny & collapse', tone: 'red' },
        { src: '/images/aqa_germany/l02_b5_weimar_assembly_1919.jpg', label: 'DEMOCRACY', sub: 'Equal vote over age 20', tone: 'blue' },
        { src: '/images/aqa_germany/l03_b1_weimar_constitution_1919.jpg', label: 'ARTICLE 48', sub: 'Decree shortcut', tone: 'gold' },
      ], text: 'Put those three pieces together. <short pause> The republic combined progressive rights with fragile coalitions and an emergency shortcut. Good times could keep Weimar standing. Hard times would test every crack.' },
      { label: '9. Doomed or Unlucky?', image: '/images/aqa_germany/l02_banner_berlin_revolution_1918.jpg', caption: 'Revolution reshaped Germany without erasing old elites.', sourceTag: 'VERDICT', sourceMeta: '1918–1919', graphicIdx: 7, text: 'Weimar was not doomed solely by its constitution. <short pause> Its real tragedy was inheriting total defeat while old judges, generals, and myths waited to strike.' },
      { label: '10. Crisis Coming Next', image: '/images/aqa_germany/l02_banner_berlin_revolution_1918.jpg', caption: 'Peace treaties soon tested the fragile young republic.', sourceTag: 'TAKEAWAY', sourceMeta: 'Focus 1.1', graphicIdx: 7, text: 'A proud democracy stepped onto shaky ground in 1919. <short pause> Next, Versailles, street uprisings, and hyperinflation push Weimar right to the brink.' },
    ],
    quickCheck: [
      { q: 'Why did the stab-in-the-back myth hurt the Weimar Republic?', opts: ['It falsely blamed democratic leaders for losing the war', 'It persuaded France to leave Alsace-Lorraine', 'It banned Article 48 permanently'], ans: 0, fb: 'Generals shifted blame from their military defeat onto the new republic.' },
      { q: 'What did Article 48 allow the Weimar President to do?', opts: ['Abolish elections permanently', 'Rule by decree during national emergencies', 'Collect foreign reparations directly'], ans: 1, fb: 'Article 48 bypassed the Reichstag whenever order seemed threatened.' },
      { q: 'Which voting flaw produced twenty short-lived coalitions?', opts: ['First-past-the-post', 'Monarch veto rule', 'Proportional representation'], ans: 2, fb: 'PR distributed seats to small parties, stopping any outright majority.' },
    ],
  }),

  // ===================== L2 (F1 · Cast A) =====================
  buildLesson({
    lessonId: 'lesson_2', num: '02', focusNum: 1,
    shortTitle: 'Versailles, Uprisings, Ruhr & Hyperinflation',
    takeaway: 'Between 1919 and 1923, Versailles fury, left- and right-wing putsches, the Ruhr invasion, and hyperinflation pushed Weimar to the edge of collapse.',
    cover: {
      title: 'How Did Germany Survive Four Brutal Crisis Years (1919–1923)?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'How did treaties, street battles, and worthless money nearly sink the young republic?',
      hookSub: 'Press Play to trace Versailles anger, Spartacists, Kapp Putsch, Ruhr occupation, and hyperinflation.',
      sourceLabel: 'Key Evidence',
      provenance: 'French soldiers occupying Dortmund during the Ruhr crisis, 1923 (Public Domain).',
      image: '/images/aqa_germany/l03_banner_ruhr_occupation_dortmund_1923.jpg',
    },
    graphics: [
      gPair('1919–1923', '4 Crisis Years', { kicker: 'SHOCKWAVES', title: 'Treaty & Putsches', sub: 'Left & right **attacked Weimar**', tone: 'red' }, '→', { kicker: '1923 COLLAPSE', title: 'Hyperinflation', sub: 'Bread cost **billions of marks**', tone: 'gold' }),
      gHeroBullets('Versailles', '28 Jun 1919', 'ARTICLE 231', '£6.6 Billion', 'Reparations fixed **two years later**', 'red', [
        'Lost **13% of territory** & colonies',
        'Army cut strictly to **100,000 men**',
        'Zero tanks, subs, or **air force**',
      ]),
      gPair('Street Battles', '1919–1920', { kicker: 'FAR LEFT', title: 'Spartacists (1919)', sub: 'Crushed by Ebert using **Freikorps**', tone: 'red' }, 'vs', { kicker: 'FAR RIGHT', title: 'Kapp Putsch (1920)', sub: 'Defeated by **workers’ general strike**', tone: 'blue' }),
      gHeroActions('Ruhr Crisis', 'Jan 1923', 'MISSED PAYMENTS', '60,000', 'French & Belgian troops **seized Ruhr**', [
        { label: '1 · PROTEST', title: 'Passive Resistance', sub: 'German miners **downed tools on pay**', tone: 'blue' },
        { label: '2 · RESULT', title: 'Printed Money', sub: 'Empty factories triggered **runaway prices**', tone: 'red' },
      ]),
      gHeroBullets('Hyperinflation', 'Nov 1923', 'LOAF OF BREAD', '200 Billion', 'Marks wiped out **middle-class savings**', 'gold', [
        'Pensioners lost **entire life savings**',
        'Wages spent **twice daily**',
        'Debtors cleared loans **almost free**',
      ]),
      gStrip3('Crisis Trio', '1919–23', [
        { label: '1919', title: 'Versailles', sub: 'War Guilt & land cuts stung', tone: 'red' },
        { label: '1919–20', title: 'Revolts', sub: 'Spartacists & Kapp Putsch', tone: 'gold' },
        { label: '1923', title: 'Ruhr & Cash', sub: 'Occupation caused hyperinflation', tone: 'blue' },
      ]),
      gVerdict3('1923 Verdict', 'Autumn 1923', [
        { kicker: 'SURVIVED', title: 'Still Standing', sub: 'Unions saved Berlin in 1920', tone: 'blue' },
        { kicker: 'SCARRED', title: 'Lost Trust', sub: 'Middle class felt betrayed', tone: 'red' },
        { kicker: 'RESCUED', title: 'New Currency', sub: 'Stresemann halted the spiral', tone: 'gold' },
      ]),
    ],
    beats: [
      { label: '1. Four Years of Crisis', image: '/images/aqa_germany/l03_banner_ruhr_occupation_dortmund_1923.jpg', caption: 'French troops in Dortmund during the 1923 Ruhr occupation.', sourceTag: 'RUHR · 1923', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 0, text: 'Between 1919 and 1923, crisis after crisis battered Weimar. <short pause> Treaties, armed coups, and worthless banknotes almost destroyed democracy.' },
      { label: '2. Versailles Shock', image: '/images/aqa_germany/l03_b2_versailles_signing_1919.jpg', caption: 'Signing of the Treaty of Versailles, 28 June 1919.', sourceTag: 'VERSAILLES · 1919', sourceMeta: 'Archival Painting · Public Domain', graphicIdx: 1, text: 'In June 1919, the Treaty of Versailles stunned Germany. <short pause> It cut thirteen per cent of land, shrank the army to 100,000, and blamed Germany alone. Reparations hit £6.6 billion in 1921.' },
      { label: '3. Spartacist Uprising', image: '/images/aqa_germany/l03_b3_spartacist_barricades_1919.jpg', caption: 'Armed Spartacist fighters behind Berlin newspaper barricades, January 1919.', sourceTag: 'LEFT REVOLT · 1919', sourceMeta: 'Bundesarchiv · CC BY-SA 3.0 DE', graphicIdx: 2, text: 'Attacks came from both extremes. <short pause> In January 1919, communist Spartacists seized Berlin buildings. Ebert survived by hiring right-wing Freikorps veterans, crushing the left violently.' },
      { label: '4. Kapp Putsch Defeated', image: '/images/aqa_germany/l03_src_c_kapp_putsch_freikorps_1920.jpg', caption: 'Freikorps soldiers entering Berlin during the Kapp Putsch, March 1920.', sourceTag: 'RIGHT COUP · 1920', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 2, text: 'One year later, those same Freikorps rebelled when told to disband. <short pause> The army refused to fire on them. Only a massive SPD and trade-union general strike shut Berlin down and defeated Kapp.' },
      { label: '5. Ruhr Invasion', image: '/images/weimar_nazi_germany/maps/wng_map_l2_versailles_losses_ruhr_1919_23.svg', caption: 'Map of Versailles territorial losses and the 1923 Ruhr occupation.', sourceTag: 'RUHR · JAN 1923', sourceMeta: 'HistoryStep Cartography', graphicIdx: 3, text: 'Disaster peaked in January 1923 when Germany missed timber payments. <short pause> 60,000 French and Belgian troops occupied the industrial Ruhr. German leaders urged passive resistance, paying idle workers by printing fresh money.' },
      { label: '6. Worthless Money', image: '/images/aqa_germany/l03_b4_hyperinflation_children_1923.jpg', caption: 'Children playing with worthless bundles of Weimar banknotes, 1923.', sourceTag: 'HYPERINFLATION', sourceMeta: 'Bundesarchiv · CC BY-SA 3.0 DE', graphicIdx: 4, text: 'By November 1923, one loaf of bread cost 200 billion marks. <short pause> Children stacked worthless notes as toys. Life savings vanished overnight for pensioners and middle-class families, while debtors paid off loans cheaply.' },
      { label: '7. Public Fury', image: '/images/aqa_germany/l03_src_a_reichstag_versailles_protest_1919.jpg', caption: 'Mass protest outside the Reichstag against Versailles, May 1919.', sourceTag: 'ANGER · 1919–23', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 4, text: 'Crowds outside the Reichstag felt humiliated and robbed. <short pause> Even after stability returned, millions remembered 1923—never quite trusting democratic politicians again when times grew tough.' },
      { label: '8. Three Crises Compared', image: '/images/aqa_germany/l03_banner_ruhr_occupation_dortmund_1923.jpg', caption: 'External pressure and internal revolt fed each other.', sourceTag: 'SYNTHESIS', sourceMeta: '1919–1923', graphicIdx: 5, compareImages: [
        { src: '/images/aqa_germany/l03_b2_versailles_signing_1919.jpg', label: 'VERSAILLES', sub: 'Resented Diktat', tone: 'red' },
        { src: '/images/aqa_germany/l03_src_c_kapp_putsch_freikorps_1920.jpg', label: 'KAPP PUTSCH', sub: 'Right-wing coup', tone: 'gold' },
        { src: '/images/aqa_germany/l03_b4_hyperinflation_children_1923.jpg', label: 'HYPERINFLATION', sub: 'Savings wiped out', tone: 'blue' },
      ], text: 'Look how each crisis triggered the next. <short pause> Versailles humiliated Germany and broke Freikorps loyalty. Missed reparations drew French troops into the Ruhr. Printing money smashed public trust.' },
      { label: '9. Why Weimar Survived', image: '/images/aqa_germany/l03_banner_ruhr_occupation_dortmund_1923.jpg', caption: 'Ordinary workers saved the republic in 1920.', sourceTag: 'VERDICT', sourceMeta: '1919–1923', graphicIdx: 6, text: 'Weimar survived because most workers backed democracy over military dictatorship in 1920. <short pause> Yet survival left deep scars across middle-class wallets and minds.' },
      { label: '10. Recovery Ahead', image: '/images/aqa_germany/l03_banner_ruhr_occupation_dortmund_1923.jpg', caption: 'New leadership entered late in 1923.', sourceTag: 'TAKEAWAY', sourceMeta: 'Focus 1.2', graphicIdx: 6, text: 'At the edge of collapse, Gustav Stresemann stepped up late in 1923. <short pause> Next, we test whether his Golden Twenties truly cured Weimar—or only hid the cracks.' },
    ],
    quickCheck: [
      { q: 'What defeated the right-wing Kapp Putsch in March 1920?', opts: ['A massive general strike by workers', 'French troops entering Berlin', 'An order from the exiled Kaiser'], ans: 0, fb: 'Workers cut power, water, and transport until Kapp fled.' },
      { q: 'What directly sparked hyperinflation in 1923?', opts: ['The Wall Street Crash', 'Printing money to pay striking Ruhr workers', 'Closing the Reichsbank permanently'], ans: 1, fb: 'Mass banknote printing without industrial output collapsed the mark.' },
      { q: 'Which group benefited briefly from 1923 hyperinflation?', opts: ['Elderly pensioners on fixed savings', 'Unemployed dockworkers', 'Borrowers repaying old debts in worthless marks'], ans: 2, fb: 'Mortgages and business loans shrank to almost nothing.' },
    ],
  }),

  // ===================== L3 (F1 · Cast A) =====================
  buildLesson({
    lessonId: 'lesson_3', num: '03', focusNum: 1,
    shortTitle: 'Stresemann, Foreign Policy & Weimar Culture',
    takeaway: 'Stresemann stabilised money, diplomacy, and growth between 1924 and 1929, alongside dazzling Weimar culture—yet US loans meant Germany danced on a volcano.',
    cover: {
      title: 'Were the "Golden Twenties" Real Recovery—or Illusion?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'How did Stresemann rebuild Germany after 1923, and why did he warn it danced on a volcano?',
      hookSub: 'Press Play to weigh Rentenmark, Dawes, Locarno, Bauhaus culture, and fragile American credit.',
      sourceLabel: 'Key Evidence',
      provenance: 'Delegates at the Locarno Treaties conference, October 1925 (Public Domain).',
      image: '/images/aqa_germany/l04_banner_locarno_treaties_1925.jpg',
    },
    graphics: [
      gPair('Recovery', '1924–1929', { kicker: 'STABILITY', title: 'Rentenmark & Dawes', sub: 'US loans restarted **industry & jobs**', tone: 'blue' }, 'vs', { kicker: 'FRAGILITY', title: 'Dancing on Volcano', sub: 'Loans could vanish **in 90 days**', tone: 'red' }),
      gHeroBullets('New Money', 'Nov 1923', 'RENTENMARK', '800 Million', 'Gold marks lent **under Dawes Plan**', 'gold', [
        'Ended passive resistance **in the Ruhr**',
        'Replaced worthless notes **with Rentenmark**',
        'Young Plan cut bill **further in 1929**',
      ]),
      gHeroActions('Diplomacy', '1925–1928', 'LOCARNO & LEAGUE', '1926', 'Germany rejoined **world community**', [
        { label: '1 · BORDERS', title: 'Locarno (1925)', sub: 'Accepted western **border with France**', tone: 'blue' },
        { label: '2 · PEACE', title: 'Kellogg-Briand', sub: '62 nations renounced **aggressive war**', tone: 'gold' },
      ]),
      gHeroBullets('Culture Boom', '1924–1929', 'BERLIN & BAUHAUS', '11 Million', 'Women in paid work **by 1925**', 'blue', [
        'Fritz Lang’s **Metropolis** thrilled cinemas',
        'Bauhaus reshaped **modern design**',
        'Conservatives hated **jazz & freedom**',
      ]),
      gStrip3('Real or Fragile?', '1924–29', [
        { label: 'MONEY', title: 'US Loans', sub: 'Short-term 90-day credits', tone: 'gold' },
        { label: 'POLITICS', title: 'Extremists Small', sub: 'Nazis won just 2.6% (1928)', tone: 'blue' },
        { label: 'FARMERS', title: 'Left Behind', sub: 'Falling crop prices & debts', tone: 'red' },
      ]),
      gVerdict3('1929 Verdict', 'Oct 1929', [
        { kicker: 'IMPRESSIVE', title: 'Calm Years', sub: 'Better homes, wages & prestige', tone: 'blue' },
        { kicker: 'SHALLOW', title: 'Loan Trap', sub: 'Relied totally on Wall Street', tone: 'red' },
        { kicker: 'WARNING', title: 'Oct 1929', sub: 'Stresemann died before Crash', tone: 'gold' },
      ]),
    ],
    beats: [
      { label: '1. Recovery Years', image: '/images/aqa_germany/l04_banner_locarno_treaties_1925.jpg', caption: 'European leaders signing the Locarno Treaties, October 1925.', sourceTag: 'LOCARNO · 1925', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 0, text: 'After 1923, Germany enjoyed five surprising years of calm. <short pause> Historians call them the Golden Twenties—but how solid were they?' },
      { label: '2. Stopping Hyperinflation', image: '/images/aqa_germany/l04_b1_rentenmark_1923.jpg', caption: 'The new Rentenmark banknote introduced late in 1923.', sourceTag: 'RENTENMARK · 1923', sourceMeta: 'Archival Record · Public Domain', graphicIdx: 1, text: 'Gustav Stresemann acted boldly in autumn 1923. <short pause> He ended Ruhr passive resistance and launched the stable Rentenmark. Worthless money disappeared fast, and confidence slowly returned to German shops.' },
      { label: '3. American Loans', image: '/images/aqa_germany/l04_b2_dawes_bond_1924.jpg', caption: 'Bond certificate linked to the 1924 Dawes Plan recovery.', sourceTag: 'DAWES · 1924', sourceMeta: 'Financial Record · Public Domain', graphicIdx: 1, text: 'Next came the 1924 Dawes Plan. <short pause> American banks lent 800 million gold marks to restart factories and ease reparations. By 1929, the Young Plan trimmed the total bill further.' },
      { label: '4. World Respect', image: '/images/aqa_germany/l04_b3_stresemann_geneva_1926.jpg', caption: 'Stresemann addressing the League of Nations in Geneva, 1926.', sourceTag: 'GENEVA · 1926', sourceMeta: 'League Archive · Public Domain', graphicIdx: 2, text: 'Abroad, Stresemann turned Germany from outcast to partner. <short pause> The 1925 Locarno Treaties confirmed western borders. In 1926, Germany joined the League of Nations. Two years later came the Kellogg-Briand peace pact.' },
      { label: '5. Golden Twenties Culture', image: '/images/aqa_germany/l04_b4_bauhaus_dessau_gropius.jpg', caption: 'Walter Gropius’s Bauhaus design school in Dessau.', sourceTag: 'BAUHAUS · 1926', sourceMeta: 'Architectural Photo · Public Domain', graphicIdx: 3, text: 'Freedom sparked thrilling art, film, and design. <short pause> Berlin shone with jazz cafés, Bauhaus architecture, and Fritz Lang’s sci-fi film Metropolis. Yet rural traditionalists hated modern nightlife and women’s new freedoms.' },
      { label: '6. Limits Beneath the Surface', image: '/images/weimar_nazi_germany/maps/wng_map_l3_stresemann_locarno_recovery_1924_29.svg', caption: 'Map of Weimar diplomatic recovery and economic fragility, 1924–29.', sourceTag: 'FRAGILITY · 1929', sourceMeta: 'HistoryStep Cartography', graphicIdx: 4, text: 'Beneath the glitter lay real danger. <short pause> Farmers faced sinking crop prices and rising debts. Nationalists campaigned loudly against the Young Plan, giving Hitler fresh publicity.' },
      { label: '7. Dancing on a Volcano', image: '/images/aqa_germany/l04_src_e_anti_young_plan_poster_1929.jpg', caption: 'Nationalist poster attacking the 1929 Young Plan reparations deal.', sourceTag: 'WARNING · 1929', sourceMeta: 'Campaign Poster · Public Domain', graphicIdx: 4, text: 'Stresemann knew the risk better than anyone. <short pause> Short-term American loans kept factories humming—if recalled suddenly, everything would crash. Germany, he warned, was dancing on a volcano.' },
      { label: '8. Comparing Boom & Risk', image: '/images/aqa_germany/l04_banner_locarno_treaties_1925.jpg', caption: 'Real achievements rested on borrowed American credit.', sourceTag: 'SYNTHESIS', sourceMeta: '1924–1929', graphicIdx: 4, compareImages: [
        { src: '/images/aqa_germany/l04_b1_rentenmark_1923.jpg', label: 'STABILITY', sub: 'Rentenmark currency', tone: 'blue' },
        { src: '/images/aqa_germany/l04_b4_bauhaus_dessau_gropius.jpg', label: 'CULTURE', sub: 'Bauhaus & modernism', tone: 'gold' },
        { src: '/images/aqa_germany/l04_src_e_anti_young_plan_poster_1929.jpg', label: 'BACKLASH', sub: 'Nationalist anger', tone: 'red' },
      ], text: 'Weigh both sides side by side. <short pause> Currency reform, League membership, and vibrant culture were genuine successes. Yet fragile credit and angry farmers left Weimar dangerously exposed.' },
      { label: '9. Illusion or Progress?', image: '/images/aqa_germany/l04_banner_locarno_treaties_1925.jpg', caption: 'Golden Twenties recovery lasted just five brief years.', sourceTag: 'VERDICT', sourceMeta: '1924–1929', graphicIdx: 5, text: 'The Golden Twenties delivered real breathing room, pushing Nazi votes down to 2.6 per cent in 1928. <short pause> Even so, prosperity rested on borrowed cash.' },
      { label: '10. Crash Coming Fast', image: '/images/aqa_germany/l04_banner_locarno_treaties_1925.jpg', caption: 'Stresemann died three weeks before Wall Street collapsed.', sourceTag: 'TAKEAWAY', sourceMeta: 'Focus 1.3', graphicIdx: 5, text: 'Stresemann died on 3 October 1929—three weeks before Wall Street crashed. <short pause> Next, we rewind to Munich to track how a tiny fringe party prepared to seize that storm.' },
    ],
    quickCheck: [
      { q: 'Why did Stresemann say Germany was "dancing on a volcano"?', opts: ['Prosperity depended on short-term US loans', 'France invaded Berlin again in 1928', 'The Rentenmark lost its value instantly'], ans: 0, fb: 'If American lenders called in short-term credits, Germany’s economy would collapse.' },
      { q: 'What did the 1925 Locarno Treaties confirm?', opts: ['A new union with Austria', 'Germany’s western borders with France and Belgium', 'Cancellation of all reparations'], ans: 1, fb: 'Locarno opened the door for Germany to join the League of Nations in 1926.' },
      { q: 'How did traditionalists view Golden Twenties Berlin nightlife?', opts: ['They celebrated jazz and modern films', 'They demanded longer café hours', 'They saw it as moral decay'], ans: 2, fb: 'Conservative and rural voters resented rapid urban change.' },
    ],
  }),

  // ===================== L4 (F2 · Cast B) =====================
  buildLesson({
    lessonId: 'lesson_4', num: '04', focusNum: 2,
    shortTitle: 'Early Nazi Party, Munich Putsch & Lean Years',
    takeaway: 'After the failed 1923 Munich Putsch, Hitler switched from armed coup to legal elections—writing Mein Kampf and rebuilding a disciplined national party during lean years.',
    cover: {
      title: 'How Did Failure in 1923 Teach Hitler a Deadlier Strategy?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'How did a tiny Bavarian beer-hall party turn an embarrassing putsch defeat into a national machine?',
      hookSub: 'Press Play to track the 25-Point Programme, Beer Hall Putsch, Mein Kampf, and 1928’s 2.6%.',
      sourceLabel: 'Key Evidence',
      provenance: 'Armed Nazi Stormtroopers at Munich’s Marienplatz, 9 November 1923 (Bundesarchiv / CC BY-SA 3.0 DE).',
      image: '/images/aqa_germany/l03_b5_munich_putsch_marienplatz_1923.jpg',
    },
    graphics: [
      gPair('Munich 1923', '8–9 Nov 1923', { kicker: 'ARMED COUP', title: 'Putsch Failed', sub: 'Police fired; **Hitler jailed**', tone: 'red' }, '→', { kicker: 'NEW TACTIC', title: 'Legal Path', sub: 'Destroy democracy **via elections**', tone: 'gold' }),
      gHeroBullets('Early Party', '1919–1921', '25-POINT PLAN', '1920', 'Hitler reshaped **tiny Munich DAP**', 'gold', [
        'Scrap Versailles & **unite Germans**',
        'Blamed Jews & **Weimar traitors**',
        'Formed violent **SA Brownshirts**',
      ]),
      gHeroActions('Beer Hall Putsch', 'Nov 1923', '16 NAZIS KILLED', '9 Months', 'Soft jail term in **Landsberg Fortress**', [
        { label: '1 · TRIAL', title: 'National Stage', sub: 'Hitler turned court **into broadcast**', tone: 'red' },
        { label: '2 · BOOK', title: 'Mein Kampf', sub: 'Set out race hate & **Lebensraum**', tone: 'blue' },
      ]),
      gHeroBullets('Lean Years', '1924–1928', 'MAY 1928', '2.6%', 'Only **12 Reichstag seats** won', 'blue', [
        'Built nationwide **Gau network**',
        'Created **SS & Hitler Youth**',
        'Targeted angry **rural farmers**',
      ]),
      gStrip3('Three Lessons', '1923–28', [
        { label: 'FAILURE', title: 'Force Lost', sub: 'Army backed state in 1923', tone: 'red' },
        { label: 'TACTIC', title: 'Ballot Box', sub: 'Outvote, never just outshoot', tone: 'gold' },
        { label: 'MACHINE', title: 'Ready for Crisis', sub: 'Discipline built by 1928', tone: 'blue' },
      ]),
      gVerdict3('1928 Verdict', 'May 1928', [
        { kicker: 'TINY NOW', title: '2.6% Vote', sub: 'Boom kept Nazis marginal', tone: 'blue' },
        { kicker: 'ORGANISED', title: 'National Party', sub: 'Branches in every region', tone: 'gold' },
        { kicker: 'WAITING', title: 'One Shock Away', sub: 'Needed economic collapse', tone: 'red' },
      ]),
    ],
    beats: [
      { label: '1. Early Munich Fringe', image: '/images/aqa_germany/l03_b5_munich_putsch_marienplatz_1923.jpg', caption: 'Armed Nazi Stormtroopers at Marienplatz in Munich, 9 November 1923.', sourceTag: 'MUNICH · 1923', sourceMeta: 'Bundesarchiv · CC BY-SA 3.0 DE', graphicIdx: 0, text: 'In 1923, Adolf Hitler’s Nazi Party was a noisy Bavarian fringe group. <short pause> Its failed coup in Munich unexpectedly reshaped his road to power.' },
      { label: '2. 25-Point Programme', image: '/images/aqa_germany/l06_b1_25_point_programme_1920.jpg', caption: 'Poster printing the 1920 Nazi 25-Point Programme.', sourceTag: 'NSDAP · 1920', sourceMeta: 'Archival Poster · Public Domain', graphicIdx: 1, text: 'Hitler joined Anton Drexler’s tiny German Workers’ Party in 1919. <short pause> Their 25-Point Programme mixed nationalist rage against Versailles with promises for workers and antisemitism. Soon Hitler led the renamed NSDAP, backed by violent SA Brownshirts.' },
      { label: '3. Beer Hall HQ', image: '/images/weimar_nazi_germany/kt2/wng_l2_1_b2_nsdap_thierschstrasse_hq_munich.jpg', caption: 'Early Nazi Party headquarters on Thierschstrasse in Munich.', sourceTag: 'SA · 1921–23', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 1, text: 'By 1923, hyperinflation boiled over across Bavaria. <short pause> Angry veterans, shopkeepers, and unemployed men packed beer halls to hear Hitler roar against Berlin. He gambled the army would join him.' },
      { label: '4. Street Clash', image: '/images/weimar_nazi_germany/kt2/wng_l2_2_b0_munich_putsch_barricade_1923.jpg', caption: 'Armed putschists behind a barbed-wire street barricade in Munich, November 1923.', sourceTag: 'PUTSCH · 1923', sourceMeta: 'Bundesarchiv · CC BY-SA 3.0 DE', graphicIdx: 2, text: 'On 8 November 1923, Hitler hijacked a Munich beer hall rally. <short pause> Next morning, Bavarian police opened fire, killing sixteen Nazis. Most locals shuttered their shops rather than rebel.' },
      { label: '5. Trial & Mein Kampf', image: '/images/weimar_nazi_germany/kt2/wng_l2_1_s2_volkischer_beobachter_1920.jpg', caption: 'Front page of the Munich nationalist newspaper Völkischer Beobachter.', sourceTag: 'MEIN KAMPF', sourceMeta: 'Archival Paper · Public Domain', graphicIdx: 2, text: 'A sympathetic judge turned Hitler’s treason trial into nationwide headlines. <short pause> Jailed for only nine comfortable months, Hitler dictated Mein Kampf—preaching Aryan supremacy, hatred of Jews, and Lebensraum in Eastern Europe.' },
      { label: '6. Lean Years Network', image: '/images/weimar_nazi_germany/maps/wng_map_l6_munich_putsch_nsdap_gau_network_1923_28.svg', caption: 'Map tracking the Munich Putsch and nationwide Nazi Gau party network.', sourceTag: 'LEAN YEARS', sourceMeta: 'HistoryStep Cartography', graphicIdx: 3, text: 'Out of prison, Hitler chose a legal path: beat democracy inside the ballot box. <short pause> During Stresemann’s boom years, he reorganised the party into disciplined regional branches, created the SS, and won angry farmers.' },
      { label: '7. Small Vote, Big Machine', image: '/images/weimar_nazi_germany/kt2/wng_l2_1_b0_anton_drexler_desk.jpg', caption: 'Anton Drexler, early founder of the German Workers’ Party.', sourceTag: 'MAY 1928', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 3, text: 'Yet results stayed tiny during good times. <short pause> In May 1928, the Nazis won just 2.6 per cent—twelve lonely seats. Critics laughed Hitler off as yesterday’s angry agitator.' },
      { label: '8. Failure Turned Weapon', image: '/images/aqa_germany/l03_b5_munich_putsch_marienplatz_1923.jpg', caption: 'Between 1923 and 1928, strategy shifted completely.', sourceTag: 'SYNTHESIS', sourceMeta: '1923–1928', graphicIdx: 4, compareImages: [
        { src: '/images/aqa_germany/l06_b1_25_point_programme_1920.jpg', label: '1920 IDEAS', sub: '25-Point Programme', tone: 'gold' },
        { src: '/images/weimar_nazi_germany/kt2/wng_l2_2_b0_munich_putsch_barricade_1923.jpg', label: '1923 COUP', sub: 'Armed revolt failed', tone: 'red' },
        { src: '/images/weimar_nazi_germany/maps/wng_map_l6_munich_putsch_nsdap_gau_network_1923_28.svg', label: '1928 MACHINE', sub: 'Legal Gau network', tone: 'blue' },
      ], text: 'Trace how failure taught discipline. <short pause> Bullets lost in 1923. Mein Kampf gave ideology, and regional branches gave reach. Now the Nazis only waited for a storm.' },
      { label: '9. Waiting for Crisis', image: '/images/aqa_germany/l03_b5_munich_putsch_marienplatz_1923.jpg', caption: 'Organisation outlived short-term defeat.', sourceTag: 'VERDICT', sourceMeta: '1919–1928', graphicIdx: 5, text: 'By 1928, Hitler had fewer voters than many tiny parties. <short pause> Yet no rival built sharper propaganda or more loyal branches waiting for disaster.' },
      { label: '10. Wall Street Strikes', image: '/images/aqa_germany/l03_b5_munich_putsch_marienplatz_1923.jpg', caption: 'Economic shock transformed Nazi fortunes overnight.', sourceTag: 'TAKEAWAY', sourceMeta: 'Focus 2.1', graphicIdx: 5, text: 'In October 1929, Wall Street collapsed. <short pause> Next, six million jobless citizens and panicked elites turn a fringe movement into the largest party in Germany.' },
    ],
    quickCheck: [
      { q: 'What key lesson did Hitler take from the failed 1923 Munich Putsch?', opts: ['Stop using SA street violence', 'Win power legally through elections first', 'Support the Treaty of Versailles'], ans: 1, fb: 'He vowed to enter the Reichstag and destroy democracy from within.' },
      { q: 'What did Lebensraum in Mein Kampf demand?', opts: ['Peace deals with France', 'Living space conquered in Eastern Europe', 'Full return to monarchy'], ans: 1, fb: 'Hitler planned aggressive eastern expansion at the expense of Slavic peoples.' },
      { q: 'What share of votes did the Nazis win in May 1928?', opts: ['37.3 per cent', '18.3 per cent', '2.6 per cent'], ans: 2, fb: 'Golden Twenties calm kept Nazi support down at just twelve seats.' },
    ],
  }),

  // ===================== L5 (F2 · Cast B) =====================
  buildLesson({
    lessonId: 'lesson_5', num: '05', focusNum: 2,
    shortTitle: 'Great Depression & Rise to Chancellor',
    takeaway: 'Mass unemployment shattered Weimar politics, Goebbels’s modern campaigns lifted Nazis to 37.3%, and conservative backstairs deals handed Hitler power in January 1933.',
    cover: {
      title: 'How Did Economic Collapse Put Hitler in the Chancellery?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'How did the Great Depression, propaganda, and elite miscalculation make Hitler Chancellor?',
      hookSub: 'Press Play to trace bank runs, 6 million jobless, "Hitler over Germany", and January 1933.',
      sourceLabel: 'Key Evidence',
      provenance: 'Anxious crowds outside a Berlin savings bank during the July 1931 banking crisis (Public Domain).',
      image: '/images/aqa_germany/l05_banner_berlin_bank_run_1931.jpg',
    },
    graphics: [
      gPair('Crash 1929', 'Oct 1929', { kicker: 'WALL STREET', title: 'Loans Recalled', sub: '6 million **lost jobs by 1932**', tone: 'red' }, '→', { kicker: 'JAN 1933', title: 'Hitler Appointed', sub: 'Backstairs deal **by conservative elites**', tone: 'gold' }),
      gHeroBullets('Unemployment', '1929–1932', 'GREAT DEPRESSION', '6 Million', 'One in three workers **unemployed**', 'red', [
        'Brüning cut **dole & wages**',
        'Ruled using **Article 48 decrees**',
        'Moderate parties **lost voters**',
      ]),
      gHeroActions('Nazi Appeal', '1930–1932', 'GOEBBELS CAMPAIGN', '37.3%', 'Largest Reichstag party **(July 1932)**', [
        { label: '1 · MESSAGE', title: 'Work & Bread', sub: 'Tailored posters for **every class**', tone: 'gold' },
        { label: '2 · FEAR', title: 'Stop Communism', sub: 'Business feared **rising KPD vote**', tone: 'red' },
      ]),
      gHeroBullets('Backstairs Deal', 'Jan 1933', 'VON PAPEN SCHEME', '3 Nazis', 'Inside a **twelve-man cabinet**', 'blue', [
        'Hindenburg hated **Hitler personally**',
        'Papen boasted he’d **control him**',
        'Hitler named **30 January 1933**',
      ]),
      gStrip3('Three Forces', '1929–33', [
        { label: 'CRISIS', title: 'Jobless Fury', sub: '6m desperate voters', tone: 'red' },
        { label: 'CAMPAIGN', title: 'Modern Blitz', sub: 'Aeroplane rallies & SA', tone: 'gold' },
        { label: 'ELITES', title: 'Fatal Gamble', sub: 'Papen & Hindenburg deal', tone: 'blue' },
      ]),
      gVerdict3('1933 Verdict', '30 Jan 1933', [
        { kicker: 'NO MAJORITY', title: 'Never Over 37%', sub: 'Free vote never hit 50%', tone: 'blue' },
        { kicker: 'ELITE ERROR', title: 'Hubris', sub: 'Conservatives misread Hitler', tone: 'red' },
        { kicker: 'CHANCELLOR', title: 'Legal Entry', sub: 'Now controlled state police', tone: 'gold' },
      ]),
    ],
    beats: [
      { label: '1. Banks Close', image: '/images/aqa_germany/l05_banner_berlin_bank_run_1931.jpg', caption: 'Crowds rushing to withdraw savings during Berlin’s July 1931 bank run.', sourceTag: 'CRASH · 1931', sourceMeta: 'Bundesarchiv · CC BY-SA 3.0 DE', graphicIdx: 0, text: 'When American banks collapsed in 1929, Germany’s borrowed boom vanished overnight. <short pause> Within four years, Adolf Hitler sat inside the Chancellor’s office.' },
      { label: '2. Six Million Jobless', image: '/images/aqa_germany/l05_b1_wall_street_crash_1929.jpg', caption: 'Crowds outside the New York Stock Exchange, October 1929.', sourceTag: '1929–1932', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 1, text: 'US lenders recalled short-term loans immediately. <short pause> Factories shut and unemployment exploded past six million by 1932. Chancellor Brüning cut wages and benefits, governing through Article 48 decrees as public faith collapsed.' },
      { label: '3. Propaganda Blitz', image: '/images/aqa_germany/l06_b2_hitler_goebbels_lustgarten_1932.jpg', caption: 'Adolf Hitler and Joseph Goebbels at a Berlin Lustgarten rally, 1932.', sourceTag: 'CAMPAIGN · 1932', sourceMeta: 'Bundesarchiv · CC BY-SA 3.0 DE', graphicIdx: 2, text: 'Joseph Goebbels engineered modern election warfare. <short pause> Hitler flew across Germany delivering five speeches a day. Posters promised Work and Bread to workers, protection from communism to bosses, and farm relief to villagers.' },
      { label: '4. SA Street Power', image: '/images/aqa_germany/l06_b3_sa_parade_berlin_1932.jpg', caption: 'Mass column of SA Brownshirts marching through Berlin, 1932.', sourceTag: 'INTIMIDATION', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 2, text: 'Uniformed SA Brownshirts made the Nazis look disciplined against communist street battles. <short pause> Voters surged behind Hitler: 18.3 per cent in 1930, then 37.3 per cent in July 1932—Germany’s biggest party.' },
      { label: '5. Deadlocked Elites', image: '/images/aqa_germany/l05_b4_papen_schleicher_cabinet_1932.jpg', caption: 'Conservative rivals Papen and Schleicher during the 1932 cabinet crisis.', sourceTag: 'INTRIGUE · 1932', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 3, text: 'Even then, Hitler still had no outright majority. <short pause> In November 1932, Nazi votes actually slipped to 33.1 per cent. Yet scheming conservative rivals Papen and Schleicher could not govern without Reichstag backing.' },
      { label: '6. Hitler Appointed', image: '/images/aqa_germany/l07_b4_first_hitler_cabinet_30jan1933.jpg', caption: 'Hitler’s first cabinet containing just three Nazi ministers, 30 January 1933.', sourceTag: '30 JAN 1933', sourceMeta: 'Bundesarchiv · CC BY-SA 3.0 DE', graphicIdx: 3, text: 'Desperate to block communism, Franz von Papen struck a fateful bargain. <short pause> Convincing President Hindenburg that conservatives would box Hitler in, he boasted they would push him into a corner until he squeaked. Hitler became Chancellor.' },
      { label: '7. British Warning', image: '/images/aqa_germany/l07_src_b_papen_hitler_punch_cartoon_1933.jpg', caption: 'British Punch cartoon mocking Papen’s belief he could control Hitler, February 1933.', sourceTag: 'CARTOON · 1933', sourceMeta: 'Punch · Public Domain', graphicIdx: 3, text: 'Outside observers spotted the trap at once. <short pause> Just weeks later, this British cartoon showed Hitler sitting atop Papen’s shoulders. Conservatives held more cabinet seats—yet Hitler held the Chancellery and police.' },
      { label: '8. Why He Won Power', image: '/images/aqa_germany/l05_banner_berlin_bank_run_1931.jpg', caption: 'Depression, propaganda, and elite miscalculation met.', sourceTag: 'SYNTHESIS', sourceMeta: '1929–1933', graphicIdx: 4, compareImages: [
        { src: '/images/aqa_germany/l05_b2_unemployment_queue_berlin_1930.jpg', label: 'DEPRESSION', sub: '6 million jobless', tone: 'red' },
        { src: '/images/aqa_germany/l06_src_a_nazi_poster_our_last_hope_1932.jpg', label: 'PROPAGANDA', sub: 'Last Hope promise', tone: 'gold' },
        { src: '/images/aqa_germany/l07_b4_first_hitler_cabinet_30jan1933.jpg', label: 'INTRIGUE', sub: 'Papen’s fatal deal', tone: 'blue' },
      ], text: 'Three forces converged cleanly. <short pause> Without the Depression, Hitler stayed marginal. Without propaganda, voters chose rivals. Without Papen’s backstairs deal, Hindenburg might never have signed.' },
      { label: '9. Appointed, Not Crowned', image: '/images/aqa_germany/l05_banner_berlin_bank_run_1931.jpg', caption: 'No free election gave Hitler over half the votes.', sourceTag: 'VERDICT', sourceMeta: 'Jan 1933', graphicIdx: 5, text: 'Hitler never won an absolute majority in a free election. <short pause> He entered legally only because panicking elites handed him the keys.' },
      { label: '10. Democracy’s Final Year', image: '/images/aqa_germany/l05_banner_berlin_bank_run_1931.jpg', caption: 'Within months, constitutional limits vanished.', sourceTag: 'TAKEAWAY', sourceMeta: 'Focus 2.2', graphicIdx: 5, text: 'On 30 January 1933, Hitler still faced Parliament and President. <short pause> Next, fire, intimidation, and murder erase every check in eighteen months.' },
    ],
    quickCheck: [
      { q: 'What was the Nazis’ peak vote share in a free Reichstag election?', opts: ['37.3 per cent in July 1932', '52.4 per cent in March 1933', '68.1 per cent in November 1932'], ans: 0, fb: 'Hitler never won an outright majority in a free election.' },
      { q: 'Why did von Papen persuade Hindenburg to appoint Hitler Chancellor?', opts: ['He wanted Germany to become communist', 'He believed conservatives could control Hitler', 'Hitler threatened to resign permanently'], ans: 1, fb: 'Papen foolishly claimed they would box Hitler inside a conservative cabinet.' },
      { q: 'Who ran the Nazis’ modern "Hitler over Germany" propaganda blitz?', opts: ['Heinrich Himmler', 'Ernst Röhm', 'Joseph Goebbels'], ans: 2, fb: 'Goebbels paired air travel, radio, and tailored posters to reach every class.' },
    ],
  }),

  // ===================== L6 (F2 · Cast B) =====================
  buildLesson({
    lessonId: 'lesson_6', num: '06', focusNum: 2,
    shortTitle: 'Consolidation of Dictatorship (1933–1934)',
    takeaway: 'Using the Reichstag Fire, Enabling Act, Gleichschaltung, Night of the Long Knives, and the army oath, Hitler converted a fragile Chancellery into total dictatorship.',
    cover: {
      title: 'How Did Hitler Destroy Democracy in Eighteen Months?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'How did a Chancellor with three Nazi ministers become absolute Führer by August 1934?',
      hookSub: 'Press Play to trace flames, emergency decrees, Dachau, Röhm’s murder, and the soldiers’ oath.',
      sourceLabel: 'Key Evidence',
      provenance: 'The burned-out debating chamber of the Berlin Reichstag after 27 February 1933 (Public Domain).',
      image: '/images/aqa_germany/l08_banner_reichstag_fire_chamber_1933.jpg',
    },
    graphics: [
      gPair('Legal Coup', 'Feb–Mar 1933', { kicker: 'FIRE & DECREE', title: 'Rights Cancelled', sub: '4,000 communists **jailed fast**', tone: 'red' }, '→', { kicker: 'ENABLING ACT', title: '444 to 94', sub: 'Hitler ruled **without Reichstag**', tone: 'gold' }),
      gHeroActions('Gleichschaltung', '1933', 'TOTAL CONTROL', 'May–Jul', 'Every rival shield **dismantled**', [
        { label: '1 · UNIONS', title: 'DAF Replaced', sub: 'Strikes banned **2 May 1933**', tone: 'red' },
        { label: '2 · PARTIES', title: 'One-Party State', sub: 'All rivals banned **by July 1933**', tone: 'blue' },
      ]),
      gHeroBullets('Long Knives', '30 Jun 1934', 'SA PURGE', '3 Million', 'Unruly SA dwarfed **100k army**', 'red', [
        'SS murdered **Röhm & SA chiefs**',
        'Killed old foes **like Schleicher**',
        'Won grateful **army loyalty**',
      ]),
      gHeroBullets('Absolute Führer', 'Aug 1934', 'HINDENBURG DIES', '2 Aug', 'Merged Chancellor **& President**', 'gold', [
        'Soldiers swore **personal oath**',
        'No legal check **remained alive**',
        'Dictatorship **100% sealed**',
      ]),
      gStrip3('Five Steps', '1933–34', [
        { label: 'FEB 1933', title: 'Reichstag Fire', sub: 'Ended civil liberties', tone: 'red' },
        { label: 'MAR 1933', title: 'Enabling Act', sub: 'Killed Parliament', tone: 'gold' },
        { label: 'JUN–AUG 34', title: 'Purge & Oath', sub: 'Sealed army obedience', tone: 'blue' },
      ]),
      gVerdict3('1934 Verdict', 'Aug 1934', [
        { kicker: 'LEGAL SHELL', title: 'Enabling Act', sub: 'Gave terror a courtroom mask', tone: 'blue' },
        { kicker: 'ARMED POWER', title: 'Röhm Purge', sub: 'Removed rival & won generals', tone: 'red' },
        { kicker: 'RESULT', title: 'Total Power', sub: 'Führer above every law', tone: 'gold' },
      ]),
    ],
    beats: [
      { label: '1. Ashes of Democracy', image: '/images/aqa_germany/l08_banner_reichstag_fire_chamber_1933.jpg', caption: 'Gutted debating chamber of the Berlin Reichstag after the fire.', sourceTag: 'FEB 1933', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 0, text: 'In just eighteen months, Hitler turned a limited Chancellery into total personal rule. <short pause> Fire, terror, and legal theatre smashed every democratic check.' },
      { label: '2. Reichstag Fire', image: '/images/aqa_germany/l08_b1_reichstag_fire_flames_1933.jpg', caption: 'Flames pouring from the Reichstag dome, 27 February 1933.', sourceTag: '27 FEB 1933', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 0, text: 'On 27 February 1933, the Reichstag burned. <short pause> Blaming a Dutch communist, Hitler persuaded Hindenburg to sign an Emergency Decree suspending free speech and arrest protections. Police jailed 4,000 communists overnight.' },
      { label: '3. Enabling Act', image: '/images/aqa_germany/l08_b2_kroll_opera_enabling_act_1933.jpg', caption: 'Kroll Opera House where deputies voted on the Enabling Act, March 1933.', sourceTag: '23 MAR 1933', sourceMeta: 'Bundesarchiv · CC BY-SA 3.0 DE', graphicIdx: 0, text: 'Next came the Enabling Act inside the SA-ringed Kroll Opera House. <short pause> Only ninety-four Social Democrats dared vote no. Passed by 444 votes, it freed Hitler to pass laws without Parliament or President.' },
      { label: '4. Gleichschaltung & Dachau', image: '/images/aqa_germany/cinema/l08_dachau_camp_1933.jpg', caption: 'Early Dachau concentration camp opened near Munich, March 1933.', sourceTag: 'MAY–JUL 1933', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 1, text: 'Hitler wasted zero weeks. <short pause> In May 1933, Nazis smashed trade unions and built the controlled DAF. By July, rival parties were banned and local parliaments vanished. Opponents disappeared into Dachau.' },
      { label: '5. Night of the Long Knives', image: '/images/aqa_germany/l08_b4_hitler_rohm_nuremberg_1933.jpg', caption: 'Hitler alongside SA leader Ernst Röhm before the 1934 purge.', sourceTag: '30 JUN 1934', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 2, text: 'One danger remained: Ernst Röhm’s three million SA Brownshirts threatened the regular army. <short pause> On 30 June 1934, Hitler’s SS shot Röhm, SA chiefs, and old rivals like Schleicher. Generals cheered.' },
      { label: '6. Hindenburg’s Death', image: '/images/aqa_germany/l08_b5_hindenburg_funeral_1934.jpg', caption: 'State funeral of President Hindenburg, August 1934.', sourceTag: '2 AUG 1934', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 3, text: 'Five weeks later, aged President Hindenburg died. <short pause> Hitler instantly merged Chancellor and President into absolute Führer—the only man above Germany’s written law.' },
      { label: '7. Personal Army Oath', image: '/images/aqa_germany/cinema/l08_reichswehr_oath_hitler_1934.jpg', caption: 'German soldiers swearing personal allegiance to Adolf Hitler, August 1934.', sourceTag: 'ARMY OATH', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 3, text: 'Every soldier raised his right hand to swear obedience—not to Germany’s constitution, but to Adolf Hitler personally. <short pause> That sacred vow tied military conscience straight to the dictatorship.' },
      { label: '8. Legal vs Violent Steps', image: '/images/aqa_germany/l08_banner_reichstag_fire_chamber_1933.jpg', caption: 'Terror and law reinforced each other at every turn.', sourceTag: 'SYNTHESIS', sourceMeta: '1933–1934', graphicIdx: 4, compareImages: [
        { src: '/images/aqa_germany/l08_src_a_reichstag_fire_decree_1933.jpg', label: 'FEB 1933', sub: 'Emergency Decree', tone: 'red' },
        { src: '/images/aqa_germany/l08_b2_kroll_opera_enabling_act_1933.jpg', label: 'MAR 1933', sub: 'Enabling Act', tone: 'gold' },
        { src: '/images/aqa_germany/cinema/l08_reichswehr_oath_hitler_1934.jpg', label: 'AUG 1934', sub: 'Personal oath', tone: 'blue' },
      ], text: 'Notice how legal decrees and violent threats worked hand in hand. <short pause> The Enabling Act destroyed institutions cleanly on paper. The SA purge and oath guaranteed nobody with guns would intervene.' },
      { label: '9. Complete Monopoly', image: '/images/aqa_germany/l08_banner_reichstag_fire_chamber_1933.jpg', caption: 'Every independent institution was silenced or Nazified.', sourceTag: 'VERDICT', sourceMeta: 'Aug 1934', graphicIdx: 5, text: 'By August 1934, free unions, rival parties, independent courts, and restraining presidents were gone. <short pause> Hitler ruled Germany outright.' },
      { label: '10. Inside the Police State', image: '/images/aqa_germany/l08_banner_reichstag_fire_chamber_1933.jpg', caption: 'Next, terror kept millions silent every day.', sourceTag: 'TAKEAWAY', sourceMeta: 'Focus 2.3', graphicIdx: 5, text: 'Taking power was only half the battle. <short pause> Next, we step inside Himmler’s police state, rigged courts, and battles with Germany’s churches.' },
    ],
    quickCheck: [
      { q: 'Which single party dared vote against the Enabling Act in March 1933?', opts: ['The SPD (Social Democrats)', 'The Catholic Centre Party', 'The Nationalist Party'], ans: 0, fb: 'SPD leader Otto Wels led 94 brave votes against the Act despite SA guards.' },
      { q: 'What was the main gain for Hitler from the Night of the Long Knives?', opts: ['Joining the League of Nations', 'Eliminating Röhm and winning army loyalty', 'Restoring free trade unions'], ans: 1, fb: 'Removing the SA threat earned grateful backing from professional generals.' },
      { q: 'What changed after President Hindenburg died in August 1934?', opts: ['New democratic elections opened', 'The army marched into France', 'Hitler became Führer and troops swore him a personal oath'], ans: 2, fb: 'Merging both offices removed the last constitutional check on Hitler.' },
    ],
  }),

  // ===================== L7 (F3 · Cast A) =====================
  buildLesson({
    lessonId: 'lesson_7', num: '07', focusNum: 3,
    shortTitle: 'Police State, Courts & Churches',
    takeaway: 'Himmler’s SS, plain-clothes Gestapo, rigged courts, and camps terrified citizens into silence—while churches swung between uneasy deals and courageous defiance.',
    cover: {
      title: 'How Did Terror, Law & Faith Collide Under the Nazis?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'How did a tiny Gestapo silence sixty-six million Germans—and could churches stand firm?',
      hookSub: 'Press Play to inspect SS control, informers, People’s Courts, the Concordat, and Niemöller.',
      sourceLabel: 'Key Evidence',
      provenance: 'Heinrich Himmler and Reinhard Heydrich in uniform, March 1938 (Bundesarchiv / CC BY-SA 3.0 DE).',
      image: '/images/aqa_germany/l12_b1_himmler_heydrich_1938.jpg',
    },
    graphics: [
      gPair('Police State', '1933–1939', { kicker: 'FEAR NETWORK', title: 'SS, Gestapo & Camps', sub: 'Informers made **every street unsafe**', tone: 'red' }, 'vs', { kicker: 'CHURCHES', title: 'Deals vs Defiance', sub: 'Concordat vs **Confessing Church**', tone: 'blue' }),
      gHeroBullets('Gestapo Reach', '1933–1945', 'PLAIN CLOTHES', '~30,000', 'Agents policed **66 million citizens**', 'red', [
        'Relied heavily on **neighbour tips**',
        'Used **"protective custody"**',
        'Beatings & camps **without trial**',
      ]),
      gHeroActions('Courts Nazified', '1934', 'PEOPLE’S COURT', 'Freisler', 'Rigged trials **served Hitler’s will**', [
        { label: '1 · JUDGES', title: 'Loyalty Oath', sub: 'Forced into **Nazi Lawyers League**', tone: 'gold' },
        { label: '2 · SENTENCE', title: 'Death Penalties', sub: 'Zero fair **defence allowed**', tone: 'red' },
      ]),
      gHeroBullets('Churches Split', '1933–1937', 'CONCORDAT BROKEN', '1937', 'Pope issued **With Burning Anxiety**', 'blue', [
        'Nazis shut **Catholic youth clubs**',
        'Ludwig Müller led **Reich Church**',
        'Niemöller built **Confessing Church**',
      ]),
      gStrip3('Control Pillars', '1933–39', [
        { label: 'SS & CAMPS', title: 'Dachau Fear', sub: 'Detention without courts', tone: 'red' },
        { label: 'INFORMERS', title: 'Self-Policing', sub: 'Anyone might report you', tone: 'gold' },
        { label: 'CHURCHES', title: 'Partial Limit', sub: 'Faith resisted total control', tone: 'blue' },
      ]),
      gVerdict3('Control Verdict', '1939', [
        { kicker: 'SILENCED', title: 'Open Protest', sub: 'Crushed by camps & courts', tone: 'red' },
        { kicker: 'MYTH', title: 'All-Seeing Police', sub: 'Ordinary tips fed Gestapo', tone: 'gold' },
        { kicker: 'TENSION', title: 'Uneasy Faith', sub: 'Churches never totally broken', tone: 'blue' },
      ]),
    ],
    beats: [
      { label: '1. Architects of Terror', image: '/images/aqa_germany/l12_b1_himmler_heydrich_1938.jpg', caption: 'SS chief Heinrich Himmler and deputy Reinhard Heydrich, March 1938.', sourceTag: 'SS & GESTAPO', sourceMeta: 'Bundesarchiv · CC BY-SA 3.0 DE', graphicIdx: 0, text: 'Behind polished Nazi uniforms stood Heinrich Himmler and Reinhard Heydrich. <short pause> Together they built a terrifying police state that silenced millions.' },
      { label: '2. Gestapo & Informers', image: '/images/weimar_nazi_germany/kt3/wng_l10_b1_gestapo_hq_berlin_1933.jpg', caption: 'Gestapo headquarters at Prinz-Albrecht-Strasse in Berlin.', sourceTag: 'GESTAPO', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 1, text: 'Surprisingly, the plain-clothes Gestapo was relatively small—barely 30,000 officers for sixty-six million Germans. <short pause> Its real power came from ordinary neighbours tipping off police over grudges or jokes. Nobody dared speak freely.' },
      { label: '3. Camps Nationwide', image: '/images/weimar_nazi_germany/maps/wng_map_l10_nazi_police_state_camps_1933_39.svg', caption: 'Map of early Nazi concentration camps and terror centres, 1933–39.', sourceTag: 'CAMPS · 1933–39', sourceMeta: 'HistoryStep Cartography', graphicIdx: 1, text: 'Under protective custody, suspects vanished straight into Dachau, Buchenwald, or Sachsenhausen without trial. <short pause> Torture and starvation broke political opponents fast, warning towns what defiance cost.' },
      { label: '4. Courts Under Hitler', image: '/images/weimar_nazi_germany/kt3/wng_l10_b2_nazi_court_1930s.jpg', caption: 'Inside a Nazified German courtroom displaying the regime’s banner.', sourceTag: 'PEOPLE’S COURT', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 2, text: 'Independent justice vanished too. <short pause> Judges joined the Nazi League of Lawyers and swore loyalty to Hitler. The notorious People’s Court tried treason in fast, rigged hearings that routinely ended at the guillotine.' },
      { label: '5. Concordat Broken', image: '/images/aqa_germany/l10_b5_reichskonkordat_rome_1933.jpg', caption: 'Signing of the July 1933 Reichskonkordat in Rome.', sourceTag: 'CATHOLICS · 1933', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 3, text: 'Churches proved trickier to control. <short pause> In July 1933, Hitler promised Catholics religious freedom in the Concordat—then shut Catholic youth clubs and harassed priests. In 1937, the Pope condemned him in With Burning Anxiety.' },
      { label: '6. Protestant Split', image: '/images/weimar_nazi_germany/kt3/wng_l10_b4_hitler_ludwig_mueller_1934.jpg', caption: 'Hitler with Nazi-backed Reich Bishop Ludwig Müller, 1934.', sourceTag: 'CONFESSING CHURCH', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 3, text: 'Protestants fractured down the middle. <short pause> Loyalists obeyed Nazi-backed Reich Bishop Ludwig Müller. Brave dissenters like Pastor Martin Niemöller founded the Confessing Church—and spent eight years locked inside camps.' },
      { label: '7. Silent Faith', image: '/images/aqa_germany/l10_src_e_confessing_church_red_card_1934.jpg', caption: 'Membership "Red Card" of the independent Confessing Church, 1934.', sourceTag: '1934 DEFIANCE', sourceMeta: 'Archival Record · Public Domain', graphicIdx: 3, text: 'Small cards like this proved spiritual loyalty remained fiercely contested. <short pause> Hitler could crush trade unions swiftly, yet churches remained harder to erase completely.' },
      { label: '8. Fear vs Faith', image: '/images/aqa_germany/l12_b1_himmler_heydrich_1938.jpg', caption: 'Everyday fear backed official law and ideological control.', sourceTag: 'SYNTHESIS', sourceMeta: '1933–1939', graphicIdx: 4, compareImages: [
        { src: '/images/weimar_nazi_germany/kt3/wng_l10_b1_gestapo_hq_berlin_1933.jpg', label: 'GESTAPO', sub: 'Informers & suspicion', tone: 'red' },
        { src: '/images/weimar_nazi_germany/kt3/wng_l10_b2_nazi_court_1930s.jpg', label: 'COURTS', sub: 'Zero fair defence', tone: 'gold' },
        { src: '/images/aqa_germany/l10_src_e_confessing_church_red_card_1934.jpg', label: 'CHURCHES', sub: 'Uneasy survival', tone: 'blue' },
      ], text: 'See how those pillars locked together. <short pause> Informers fed arrests, rigged courts stripped defence, and camps frightened witnesses. Only deeply rooted churches kept pockets of separate identity.' },
      { label: '9. Why Terror Worked', image: '/images/aqa_germany/l12_b1_himmler_heydrich_1938.jpg', caption: 'Self-censorship multiplied real police strength.', sourceTag: 'VERDICT', sourceMeta: 'Police State', graphicIdx: 5, text: 'Ordinary fear did half the Gestapo’s work. <short pause> When neighbours stopped trusting neighbours, organised resistance became nearly impossible.' },
      { label: '10. Winning Minds Next', image: '/images/aqa_germany/l12_b1_himmler_heydrich_1938.jpg', caption: 'Propaganda and persecution marched together.', sourceTag: 'TAKEAWAY', sourceMeta: 'Focus 3.1', graphicIdx: 5, text: 'Terror silenced opposition, yet Goebbels wanted obedience from belief too. <short pause> Next, we confront Nazi propaganda—and the escalating persecution that led to the Holocaust.' },
    ],
    quickCheck: [
      { q: 'How did a relatively small Gestapo terrify sixty-six million citizens?', opts: ['Reliance on ordinary informers and camp fear', 'Guards stationed inside every home', 'Voting rights restricted to agents'], ans: 0, fb: 'Citizens never knew who might report a casual complaint to police.' },
      { q: 'What was the 1937 papal encyclical condemning Nazi rule called?', opts: ['Mein Kampf', 'With Burning Anxiety', 'The Barmen Declaration'], ans: 1, fb: 'Smuggled into Germany, it was read aloud inside Catholic churches.' },
      { q: 'Who co-founded the Protestant Confessing Church opposing Nazi interference?', opts: ['Ludwig Müller', 'Roland Freisler', 'Martin Niemöller'], ans: 2, fb: 'Niemöller was imprisoned in Sachsenhausen and Dachau for eight years.' },
    ],
  }),

  // ===================== L8 (F3 · Cast A · SOLEMN) =====================
  buildLesson({
    lessonId: 'lesson_8', num: '08', focusNum: 3, solemn: true,
    shortTitle: 'Propaganda, Censorship & Persecution',
    takeaway: 'Goebbels paired mass propaganda with escalating state persecution—from 1933 boycotts, Nuremberg Laws, and Kristallnacht to the systematic murder of six million Jews and targeted minorities.',
    cover: {
      title: 'How Did Propaganda & Laws Escalate Into the Holocaust?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'How did censorship shape public views while Nazi hatred escalated step by step to mass murder?',
      hookSub: 'Press Play for a solemn account of book burnings, 1935 laws, Kristallnacht, T4, and the Final Solution.',
      sourceLabel: 'Key Evidence',
      provenance: 'Ruined Aachen synagogue destroyed during the November 1938 Kristallnacht pogrom (Bundesarchiv / CC BY-SA 3.0 DE).',
      image: '/images/aqa_germany/l11_banner_aachen_synagogue_1938.jpg',
    },
    graphics: [
      gPair('Two Weapons', '1933–1945', { kicker: 'PROPAGANDA', title: 'Radios & Films', sub: 'Blocked **alternative voices**', tone: 'blue' }, '+', { kicker: 'PERSECUTION', title: 'Step-by-Step Hate', sub: 'Laws led **to genocide**', tone: 'red' }),
      gHeroBullets('Goebbels’s Reach', '1933–1939', 'CENSORSHIP', 'May 1933', 'Books burned **in Berlin squares**', 'gold', [
        'Cheap **Volksempfänger** radios',
        'Rallies staged **by Leni Riefenstahl**',
        'Foreign stations **banned completely**',
      ]),
      gHeroActions('Escalating Laws', '1933–1938', 'PERSECUTION STEPS', '30,000', 'Jewish men jailed **in Nov 1938**', [
        { label: '1 · 1933–35', title: 'Boycott & Nuremberg', sub: 'Stripped **citizenship & rights**', tone: 'red' },
        { label: '2 · NOV 1938', title: 'Kristallnacht', sub: 'Synagogues burned **nationwide**', tone: 'red' },
      ]),
      gHeroBullets('Targeted Groups', '1933–1945', 'AKTION T4', '70,000+', 'Disabled citizens **murdered secretly**', 'red', [
        '**Sinti & Roma** persecuted & killed',
        '**50,000+ gay men** convicted',
        'Jehovah’s Witnesses **imprisoned**',
      ]),
      gHeroBullets('The Holocaust', '1941–1945', 'WANNSEE · JAN 1942', '6 Million', 'European Jews **murdered systematically**', 'red', [
        'Ghettos & **Einsatzgruppen squads**',
        'Extermination camps **like Auschwitz**',
        'Industrialised **mass murder**',
      ]),
      gStrip3('Escalation Path', '1933–45', [
        { label: '1933–35', title: 'Exclusion', sub: 'Boycott & Nuremberg Laws', tone: 'gold' },
        { label: '1938', title: 'Open Violence', sub: 'Kristallnacht pogrom', tone: 'red' },
        { label: '1941–45', title: 'Genocide', sub: 'Final Solution & camps', tone: 'red' },
      ]),
      gVerdict3('Solemn Record', '1933–1945', [
        { kicker: 'PROPAGANDA', title: 'Shaped Indifference', sub: 'Made victims seem outsiders', tone: 'blue' },
        { kicker: 'ESCALATION', title: 'Incremental Steps', sub: 'Paper laws preceded murder', tone: 'gold' },
        { kicker: 'REMEMBRANCE', title: '6 Million+ Victims', sub: 'Jews, Roma, disabled & others', tone: 'red' },
      ]),
    ],
    beats: [
      { label: '1. Fires of November 1938', image: '/images/aqa_germany/l11_banner_aachen_synagogue_1938.jpg', caption: 'Ruins of the Aachen synagogue after Kristallnacht, November 1938.', sourceTag: 'NOV 1938', sourceMeta: 'Bundesarchiv · CC BY-SA 3.0 DE', graphicIdx: 0, text: 'Nazi propaganda did not stop at controlling opinions. <short pause> Step by step, it fuelled exclusion, violence, and the murder of millions.' },
      { label: '2. Books Burned & Minds Policed', image: '/images/aqa_germany/cinema/l12_berlin_book_burning_1933.jpg', caption: 'Book burning on Berlin’s Opernplatz, May 1933.', sourceTag: 'CENSORSHIP · 1933', sourceMeta: 'Bundesarchiv · CC BY-SA 3.0 DE', graphicIdx: 1, text: 'In May 1933, students burned thousands of banned books in Berlin. <short pause> Goebbels filled homes with cheap Volksempfänger radios tuned to Hitler’s speeches, censoring newspapers and films while staging Nuremberg rallies.' },
      { label: '3. Boycott & Nuremberg Laws', image: '/images/aqa_germany/l11_b2_sa_boycott_shop_1933.jpg', caption: 'SA pickets outside a Jewish-owned shop during the 1933 boycott.', sourceTag: '1933–1935', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 2, text: 'Persecution escalated methodically. <short pause> On 1 April 1933, SA men picketed Jewish shops. Soon Jews lost civil service, law, and medical jobs. In September 1935, the Nuremberg Laws stripped citizenship, voting rights, and marriage freedom.' },
      { label: '4. Kristallnacht Violence', image: '/images/aqa_germany/l11_src_c_kristallnacht_berlin_1938.jpg', caption: 'Shattered windows of Jewish businesses in Berlin after Kristallnacht, November 1938.', sourceTag: 'KRISTALLNACHT', sourceMeta: 'Bundesarchiv · CC BY-SA 3.0 DE', graphicIdx: 2, text: 'On 9 November 1938, open terror exploded. <short pause> During Kristallnacht, Nazis burned hundreds of synagogues and smashed thousands of Jewish businesses. Nearly one hundred people were killed, and 30,000 Jewish men entered camps.' },
      { label: '5. Other Targeted Victims', image: '/images/aqa_germany/l11_b1_neues_volk_eugenics_1937.jpg', caption: 'Nazi racial propaganda magazine Neues Volk promoting eugenics.', sourceTag: 'MINORITIES · T4', sourceMeta: 'Archival Record · Public Domain', graphicIdx: 3, text: 'Nazi racism targeted many minorities. <short pause> Under Aktion T4, doctors secretly murdered over 70,000 disabled people. Hundreds of thousands of Sinti and Roma perished, alongside convicted gay men and imprisoned Jehovah’s Witnesses.' },
      { label: '6. From Ghettos to Genocide', image: '/images/aqa_germany/cinema/l11_auschwitz_birkenau_aerial_1944.jpg', caption: 'Allied aerial photograph of the Auschwitz-Birkenau camp complex, 1944.', sourceTag: 'HOLOCAUST', sourceMeta: 'US National Archives · Public Domain', graphicIdx: 4, text: 'War unleashed industrial mass murder. <short pause> Across occupied Europe, Jews were trapped in ghettos and shot by Einsatzgruppen squads. After the 1942 Wannsee Conference, millions were deported to Auschwitz-Birkenau. Six million Jews were murdered.' },
      { label: '7. Paperwork & Rescue', image: '/images/aqa_germany/cinema/l11_kindertransport_harwich_1938.jpg', caption: 'Jewish refugee children arriving in Britain via the Kindertransport, December 1938.', sourceTag: 'DECEMBER 1938', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 4, text: 'Before war shut borders, ten thousand children escaped to Britain on the Kindertransport. <short pause> Millions more found doors closed across Europe and America, leaving them trapped inside Nazi reach.' },
      { label: '8. Three Stages of Horror', image: '/images/aqa_germany/l11_banner_aachen_synagogue_1938.jpg', caption: 'Persecution unfolded in clear, deadly stages.', sourceTag: 'SYNTHESIS', sourceMeta: '1933–1945', graphicIdx: 5, compareImages: [
        { src: '/images/aqa_germany/l11_src_b_nuremberg_laws_chart_1935.jpg', label: '1935 LAWS', sub: 'Legal exclusion', tone: 'gold' },
        { src: '/images/aqa_germany/l11_src_c_kristallnacht_berlin_1938.jpg', label: '1938 POGROM', sub: 'Open street terror', tone: 'red' },
        { src: '/images/aqa_germany/cinema/l11_wannsee_protocol_list_1942.jpg', label: '1942 WANNSEE', sub: 'Final Solution', tone: 'red' },
      ], text: 'Trace that solemn escalation carefully. <short pause> Words turned into written laws. Written laws opened the door to broken glass. War turned exclusion into systematic extermination.' },
      { label: '9. Role of Propaganda', image: '/images/aqa_germany/l11_banner_aachen_synagogue_1938.jpg', caption: 'Propaganda normalised hatred before murder began.', sourceTag: 'VERDICT', sourceMeta: '1933–1945', graphicIdx: 6, text: 'Genocide did not happen overnight. <short pause> Years of hateful propaganda, biased laws, and silent bystanders stripped citizens of rights long before death camps opened.' },
      { label: '10. Courage Amid Silence', image: '/images/aqa_germany/l11_banner_aachen_synagogue_1938.jpg', caption: 'Next, we study Germans who refused to obey.', sourceTag: 'TAKEAWAY', sourceMeta: 'Focus 3.2', graphicIdx: 6, text: 'Yet silence was never universal. <short pause> Next, we honour the youths, churchmen, students, and officers who risked—and lost—their lives resisting Hitler.' },
    ],
    quickCheck: [
      { q: 'What rights did the September 1935 Nuremberg Laws remove from German Jews?', opts: ['Citizenship, voting rights, and marriage freedom', 'Only foreign passport fees', 'Sunday shop licences only'], ans: 0, fb: 'The laws legally pushed Jewish Germans outside the national community.' },
      { q: 'What was Aktion T4?', opts: ['A wartime radio station', 'Secret murder of over 70,000 disabled people', 'A youth hiking programme'], ans: 1, fb: 'Protests by church leaders like Bishop Galen later forced T4 partly underground.' },
      { q: 'What was coordinated at the January 1942 Wannsee Conference?', opts: ['The Munich Beer Hall Putsch', 'The 1933 Catholic Concordat', 'The Final Solution mass murder of European Jews'], ans: 2, fb: 'Senior Nazi officials organised transport and extermination across occupied Europe.' },
    ],
  }),

  // ===================== L9 (F3 · Cast A) =====================
  buildLesson({
    lessonId: 'lesson_9', num: '09', focusNum: 3,
    shortTitle: 'Opposition, Non-Conformity & Resistance',
    takeaway: 'Most Germans conformed through fear, propaganda, or hope—yet brave pockets resisted, from Swing Youth and Edelweiss Pirates to Galen, Bonhoeffer, White Rose, and Stauffenberg.',
    cover: {
      title: 'Why Did So Few Germans Resist—and Who Dared?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'How did dissent range from quiet non-conformity to moral protest and bomb plots?',
      hookSub: 'Press Play to inspect August Landmesser, Edelweiss Pirates, White Rose, and July 1944.',
      sourceLabel: 'Key Evidence',
      provenance: 'Single dockyard worker refusing the Nazi salute in Hamburg, 1936 (Public Domain).',
      image: '/images/aqa_germany/l12_banner_august_landmesser_1936.jpg',
    },
    graphics: [
      gPair('Spectrum', '1933–1945', { kicker: 'DAILY DEFIANCE', title: 'Non-Conformity', sub: 'Jokes, jazz & **refused salutes**', tone: 'blue' }, '→', { kicker: 'OPEN PLOT', title: 'July 1944 Bomb', sub: 'Attempt to **assassinate Hitler**', tone: 'red' }),
      gHeroBullets('Youth Rebels', '1938–1944', 'EDELWEISS & SWING', '1944', 'Cologne Pirates **publicly hanged**', 'gold', [
        'Hiked, camped & **mocked HJ drills**',
        'Swing Youth loved **banned US jazz**',
        'War turned defiance **into treason**',
      ]),
      gHeroActions('Moral Resistance', '1941–1945', 'FAITH & STUDENTS', 'Feb 1943', 'White Rose leaders **executed**', [
        { label: '1 · BISHOP GALEN', title: 'Attacked T4', sub: 'Forced pause on **open killings**', tone: 'blue' },
        { label: '2 · WHITE ROSE', title: '6 Leaflets', sub: 'Sophie & Hans Scholl **guillotined**', tone: 'red' },
      ]),
      gHeroBullets('Military Plot', '20 Jul 1944', 'STAUFFENBERG', '~5,000', 'Suspects executed **after failed blast**', 'red', [
        'Oak table leg **deflected bomb**',
        '1934 oath **divided officers**',
        'People’s Court **crushed coup**',
      ]),
      gStrip3('Three Layers', '1933–45', [
        { label: 'YOUTH', title: 'Swing & Pirates', sub: 'Cultural non-conformity', tone: 'gold' },
        { label: 'MORAL', title: 'Galen & Scholls', sub: 'Voice of conscience', tone: 'blue' },
        { label: 'MILITARY', title: 'July 1944', sub: 'Closest assassination attempt', tone: 'red' },
      ]),
      gVerdict3('Resistance Verdict', '1945', [
        { kicker: 'LIMITED', title: 'Isolated Groups', sub: 'Never united against Hitler', tone: 'gold' },
        { kicker: 'DEADLY', title: 'Ruthless Terror', sub: 'Gestapo crushed dissent fast', tone: 'red' },
        { kicker: 'SIGNIFICANT', title: 'Moral Proof', sub: 'Not every German obeyed', tone: 'blue' },
      ]),
    ],
    beats: [
      { label: '1. One Refused Salute', image: '/images/aqa_germany/l12_banner_august_landmesser_1936.jpg', caption: 'Worker standing arms crossed amid Nazi salutes, Hamburg 1936.', sourceTag: 'HAMBURG · 1936', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 0, text: 'Among hundreds of raised arms in 1936, one Hamburg worker stood silently with arms crossed. <short pause> Opposition took many courageous forms—even when toppling Hitler proved impossible.' },
      { label: '2. Youth Defiance', image: '/images/aqa_germany/l12_src_c_edelweiss_pirates_cell_graffiti.jpg', caption: 'Wall graffiti scratched inside a Gestapo cell in Cologne.', sourceTag: 'YOUTH REBELS', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 1, text: 'Working-class Edelweiss Pirates hiked in woods, sang banned songs, and mocked Hitler Youth patrols. <short pause> Middle-class Swing Youth danced to forbidden American jazz. By 1944, wartime Gestapo hanged several Cologne Pirate leaders publicly.' },
      { label: '3. Moral Courage', image: '/images/weimar_nazi_germany/kt3/wng_l12_b4_galen_monument_muenster.jpg', caption: 'Monument honouring Bishop Clemens August von Galen in Münster.', sourceTag: 'GALEN · 1941', sourceMeta: 'Modern Memorial · CC BY-SA', graphicIdx: 2, text: 'Church voices held real weight. <short pause> In 1941, Bishop Galen publicly denounced T4 murders of disabled people, forcing Hitler to halt open killings. Pastor Dietrich Bonhoeffer joined plotters and was executed in April 1945.' },
      { label: '4. The White Rose', image: '/images/aqa_germany/l12_b4_white_rose_memorial_munich.jpg', caption: 'Bronze leaflet memorial outside Munich University honouring the White Rose.', sourceTag: 'WHITE ROSE · 1943', sourceMeta: 'Modern Memorial · CC BY-SA', graphicIdx: 2, text: 'In Munich, students Sophie and Hans Scholl printed six secret White Rose leaflets exposing Nazi mass murder. <short pause> Caught throwing leaflets down a university hall in February 1943, they were guillotined within days.' },
      { label: '5. Exiled SPD & Kreisau', image: '/images/weimar_nazi_germany/kt3/wng_l12_b1_sopade_neuer_vorwaerts_1934.jpg', caption: 'Exiled Social Democratic newspaper smuggled into Germany, 1934.', sourceTag: 'EXILE & PLANS', sourceMeta: 'Archival Paper · Public Domain', graphicIdx: 2, text: 'Opposition survived quietly underground too. <short pause> Exiled socialists smuggled forbidden newspapers from Prague. Inside Germany, the Kreisau Circle gathered diplomats and lawyers to design a democratic country after Hitler.' },
      { label: '6. July 1944 Bomb Plot', image: '/images/aqa_germany/l12_b5_july_bomb_plot_1944_wolfs_lair.jpg', caption: 'Wrecked briefing hut after Stauffenberg’s bomb plot, 20 July 1944.', sourceTag: '20 JUL 1944', sourceMeta: 'Bundesarchiv · CC BY-SA 3.0 DE', graphicIdx: 3, text: 'Only the army had guns to strike directly. <short pause> On 20 July 1944, Colonel Claus von Stauffenberg placed a briefcase bomb inside Hitler’s Wolf’s Lair. A thick oak table leg deflected the blast; Hitler survived, executing roughly 5,000 suspects.' },
      { label: '7. Voice of Defiance', image: '/images/aqa_germany/l12_src_d_white_rose_leaflet_1943.jpg', caption: 'Original sixth leaflet of the White Rose group, February 1943.', sourceTag: 'LEAFLET · 1943', sourceMeta: 'Archival Document · Public Domain', graphicIdx: 2, text: 'Read what drove those students forward: anger at Stalingrad deaths and shame over tyranny. <short pause> Even knowing death awaited them, they refused to stay silent.' },
      { label: '8. Comparing Resistance', image: '/images/aqa_germany/l12_banner_august_landmesser_1936.jpg', caption: 'From cultural rebellion to military assassination.', sourceTag: 'SYNTHESIS', sourceMeta: '1933–1945', graphicIdx: 4, compareImages: [
        { src: '/images/aqa_germany/l12_src_c_edelweiss_pirates_cell_graffiti.jpg', label: 'YOUTH', sub: 'Pirates & Swing', tone: 'gold' },
        { src: '/images/aqa_germany/l12_b4_white_rose_memorial_munich.jpg', label: 'STUDENTS', sub: 'White Rose leaflets', tone: 'blue' },
        { src: '/images/aqa_germany/l12_b5_july_bomb_plot_1944_wolfs_lair.jpg', label: 'OFFICERS', sub: 'July 1944 bomb', tone: 'red' },
      ], text: 'Each group acted with wildly different tools. <short pause> Teenagers defied uniforms. Students challenged conscience. Officers gambled with explosives. Yet divided goals and fierce terror kept them isolated.' },
      { label: '9. Why They Failed', image: '/images/aqa_germany/l12_banner_august_landmesser_1936.jpg', caption: 'Terror, loyalty oaths, and fear blocked united revolt.', sourceTag: 'VERDICT', sourceMeta: '1933–1945', graphicIdx: 5, text: 'Internal opposition never came close to uniting millions behind a single uprising. <short pause> Personal oaths, propaganda, and brutal courts kept Hitler safe until Allied armies invaded.' },
      { label: '10. Shaping German Youth', image: '/images/aqa_germany/l12_banner_august_landmesser_1936.jpg', caption: 'Next, we explore daily life in Nazi classrooms and camps.', sourceTag: 'TAKEAWAY', sourceMeta: 'Focus 3.3', graphicIdx: 5, text: 'To stop dissent before it grew, Hitler aimed straight at children. <short pause> Next, step inside the Hitler Youth and Nazified schools.' },
    ],
    quickCheck: [
      { q: 'Why did Stauffenberg’s July 1944 bomb fail to kill Hitler?', opts: ['A heavy oak table leg deflected the blast', 'The briefcase fuse jammed completely', 'Hitler stayed inside Berlin'], ans: 0, fb: 'Hitler survived with light injuries and ordered massive revenge executions.' },
      { q: 'Which Catholic bishop publicly attacked the T4 murder of disabled citizens?', opts: ['Ludwig Müller', 'Bishop Galen of Münster', 'Martin Niemöller'], ans: 1, fb: 'Galen’s sermons forced Hitler to pause official T4 operations in 1941.' },
      { q: 'Who printed six secret leaflets at Munich University in 1942–43?', opts: ['The Kreisau Circle', 'The Edelweiss Pirates', 'Sophie and Hans Scholl (White Rose)'], ans: 2, fb: 'Caught distributing their sixth leaflet, they were executed in February 1943.' },
    ],
  }),

  // ===================== L10 (F4 · Cast B) =====================
  buildLesson({
    lessonId: 'lesson_10', num: '10', focusNum: 4,
    shortTitle: 'Youth, Hitler Youth & Nazi Education',
    takeaway: 'Nazi schools, eugenics, Hitler Youth, and BDM worked relentlessly to mould loyal future soldiers and mothers—yet 1939 compulsion proved enthusiasm faded for many older teens.',
    cover: {
      title: 'How Successfully Did the Nazis Control German Youth?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'How did camps, parades, and rewritten textbooks reshape childhood—and why did teens grow bored?',
      hookSub: 'Press Play to compare HJ & BDM excitement against compulsion, classrooms, and resentment.',
      sourceLabel: 'Key Evidence',
      provenance: 'Hitler Youth rally formation in Nuremberg, 1935 (Bundesarchiv / CC BY-SA 3.0 DE).',
      image: '/images/aqa_germany/l10_banner_hitler_youth_nuremberg_1935.jpg',
    },
    graphics: [
      gPair('Two Targets', '1933–1939', { kicker: 'BOYS (HJ)', title: 'Future Soldiers', sub: 'Marching, maps & **rifle drill**', tone: 'blue' }, 'vs', { kicker: 'GIRLS (BDM)', title: 'Future Mothers', sub: 'Fitness, cooking & **childcare**', tone: 'gold' }),
      gHeroBullets('Schools Nazified', '1933–1939', 'CURRICULUM', 'Eugenics', 'Racial science **taught in biology**', 'red', [
        'History blamed **Versailles & Weimar**',
        'Maths used **bomber-speed sums**',
        'Teachers joined **Nazi League**',
      ]),
      gHeroActions('Youth Monopoly', '1933–1939', 'COMPULSION LAW', '1939', 'Membership **became mandatory**', [
        { label: '1 · CLOSED', title: 'Rivals Banned', sub: 'Scouts & church **clubs shut down**', tone: 'red' },
        { label: '2 · ELITE', title: 'Napolas & AHS', sub: 'Trained future **SS leaders**', tone: 'blue' },
      ]),
      gStrip3('Youth Balance', '1933–39', [
        { label: 'EXCITED', title: 'Camping & Fun', sub: 'Escape from strict homes', tone: 'blue' },
        { label: 'TIRED', title: 'Endless Drill', sub: 'Older teens grew bored', tone: 'gold' },
        { label: 'RESISTED', title: 'Rebel Groups', sub: 'Pirates & Swing Youth', tone: 'red' },
      ]),
      gVerdict3('Youth Verdict', '1939', [
        { kicker: 'STRONG', title: 'Deep Impact', sub: 'Millions wore uniform proudly', tone: 'blue' },
        { kicker: 'UNEVEN', title: 'Needed Laws', sub: '1939 force exposed limits', tone: 'gold' },
        { kicker: 'DANGEROUS', title: 'Child Fanatics', sub: 'Fed wartime sacrifice', tone: 'red' },
      ]),
    ],
    beats: [
      { label: '1. Shaping the Future', image: '/images/aqa_germany/l10_banner_hitler_youth_nuremberg_1935.jpg', caption: 'Mass Hitler Youth parade gathered at Nuremberg, 1935.', sourceTag: 'NUREMBERG · 1935', sourceMeta: 'Bundesarchiv · CC BY-SA 3.0 DE', graphicIdx: 0, text: 'He alone who owns the youth gains the future, Hitler boasted. <short pause> Inside schools and weekend camps, Nazis tried to raise a totally obedient generation.' },
      { label: '2. Boys in the Hitler Youth', image: '/images/aqa_germany/l10_b2_hj_march_camp_1937.jpg', caption: 'Hitler Youth boys marching into camp with drums and banners, 1937.', sourceTag: 'HITLER YOUTH', sourceMeta: 'Bundesarchiv · CC BY-SA 3.0 DE', graphicIdx: 0, text: 'Rival groups like Scouts and church clubs were shut or absorbed. <short pause> Boys joined the Hitler Youth to camp, hike, march, read maps, and practise rifle drill—exciting freedom at first, tough military training underneath.' },
      { label: '3. 1939 Compulsion', image: '/images/weimar_nazi_germany/kt4/wng_kt4_l14_b2_jungvolk_bdm_compulsory_1937.jpg', caption: 'Young boys and girls lined up in Nazi youth uniforms, 1937.', sourceTag: '1939 LAW', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 2, text: 'Yet early excitement faded as endless drills replaced camping fun. <short pause> Some parents hated lost Sundays and church time. In March 1939, the regime made membership compulsory—quietly admitting voluntary enthusiasm was slipping.' },
      { label: '4. Nazi Schoolrooms', image: '/images/aqa_germany/l10_src_c_hj_exhibition_nara.jpg', caption: 'Nazi youth exhibition displaying ideology and physical fitness.', sourceTag: 'CLASSROOMS', sourceMeta: 'US National Archives · Public Domain', graphicIdx: 1, text: 'Inside schools, Nazi ideology invaded every subject. <short pause> History blamed Versailles and Weimar. Biology preached false racial eugenics. Even maths sums calculated bomber speeds or asylum welfare costs.' },
      { label: '5. Girls in the BDM', image: '/images/weimar_nazi_germany/kt4/wng_kt4_l14_b1_bdm_danzig_1937.jpg', caption: 'League of German Maidens (BDM) girls marching in 1937.', sourceTag: 'BDM GIRLS', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 0, text: 'Girls joined the League of German Maidens, the BDM. <short pause> Instead of weapons, lessons pushed athletics, sewing, cooking, and childcare—grooming fit mothers expected to raise large Aryan families.' },
      { label: '6. Sport & Elite Schools', image: '/images/weimar_nazi_germany/kt4/wng_kt4_l14_s2_bdm_sportfest_1937.jpg', caption: 'BDM athletic festival celebrating physical fitness, 1937.', sourceTag: 'ELITE SCHOOLS', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 2, text: 'Teachers had to join the Nazi Teachers’ League, swearing obedience or losing jobs. <short pause> The most fanatical pupils attended elite Adolf Hitler Schools and Napolas—where race and toughness beat exam grades.' },
      { label: '7. Racial Wallcharts', image: '/images/weimar_nazi_germany/kt4/wng_kt4_l13_b1_aryan_family_erbkunde.jpg', caption: 'Nazi classroom wallchart promoting racial ideology and family size.', sourceTag: 'INDOCTRINATION', sourceMeta: 'Archival Chart · Public Domain', graphicIdx: 1, text: 'Wallcharts like this hung above ordinary chalkboards every day. <short pause> Repeating slogans from primary school upwards blurred the line between teaching and state propaganda.' },
      { label: '8. Enthusiasm vs Limit', image: '/images/aqa_germany/l10_banner_hitler_youth_nuremberg_1935.jpg', caption: 'Excitement competed against fatigue and resentment.', sourceTag: 'SYNTHESIS', sourceMeta: '1933–1939', graphicIdx: 3, compareImages: [
        { src: '/images/aqa_germany/l10_b2_hj_march_camp_1937.jpg', label: 'HJ BOYS', sub: 'Drill & camping', tone: 'blue' },
        { src: '/images/weimar_nazi_germany/kt4/wng_kt4_l14_b1_bdm_danzig_1937.jpg', label: 'BDM GIRLS', sub: 'Sport & home', tone: 'gold' },
        { src: '/images/weimar_nazi_germany/kt4/wng_kt4_l13_b1_aryan_family_erbkunde.jpg', label: 'TEXTBOOKS', sub: 'Racial lessons', tone: 'red' },
      ], text: 'Look at all three angles together. <short pause> Camps gave fun and pride, schools rewrote science and history, and elite academies bred leaders. Yet boredom and defiance still crept through.' },
      { label: '9. Partly Successful', image: '/images/aqa_germany/l10_banner_hitler_youth_nuremberg_1935.jpg', caption: 'Many grew devoted; others quietly drifted away.', sourceTag: 'VERDICT', sourceMeta: 'Youth Policy', graphicIdx: 4, text: 'Indoctrination deeply influenced millions of children, especially younger boys. <short pause> Yet compulsion laws and rebel teenagers prove the Nazis never won every mind.' },
      { label: '10. Women & Workers Next', image: '/images/aqa_germany/l10_banner_hitler_youth_nuremberg_1935.jpg', caption: 'Next, daily life for parents inside homes and factories.', sourceTag: 'TAKEAWAY', sourceMeta: 'Focus 4.1', graphicIdx: 4, text: 'Next, we leave the schoolyard to test how Nazi policies reshaped life for adult women and factory workers before 1939.' },
    ],
    quickCheck: [
      { q: 'Why did the Nazis make Hitler Youth membership compulsory in 1939?', opts: ['Enthusiasm was declining among older teens', 'Very few joined in 1933', 'Schools closed permanently'], ans: 0, fb: 'Constant marching bored many older youths who drifted away.' },
      { q: 'What pseudo-science entered Nazi biology lessons?', opts: ['Quantum physics', 'Eugenics (racial theory)', 'Modern astronomy'], ans: 1, fb: 'False racial rankings targeted Jews and disabled people.' },
      { q: 'What did the BDM primarily train girls for?', opts: ['Submarine command', 'Parliamentary law', 'Fitness, cooking, sewing, and motherhood'], ans: 2, fb: 'League of German Maidens prepared girls for traditional domestic roles.' },
    ],
  }),

  // ===================== L11 (F4 · Cast B) =====================
  buildLesson({
    lessonId: 'lesson_11', num: '11', focusNum: 4,
    shortTitle: 'Women, Workers & Living Standards (1933–39)',
    takeaway: 'Joblessness plunged and KdF offered leisure perks, yet Nazi gains relied on rearmament, invisible unemployment, banned strikes, longer hours, and a sharp U-turn on working women.',
    cover: {
      title: 'Were Ordinary Germans Better Off Under the Nazis by 1939?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'How did Hitler cut unemployment, push women home then back to factories, and trade freedom for perks?',
      hookSub: 'Press Play to weigh Mother’s Cross, autobahns, RAD, DAF, KdF cruises, and real wages.',
      sourceLabel: 'Key Evidence',
      provenance: 'Passengers aboard a Strength Through Joy (KdF) holiday ship, 1934 (Bundesarchiv / CC BY-SA 3.0 DE).',
      image: '/images/aqa_germany/l09_banner_kdf_ship_passengers_1934.jpg',
    },
    graphics: [
      gPair('Promise vs Price', '1933–1939', { kicker: 'GAINS', title: 'Jobs & KdF Perks', sub: 'Escaped **1932 dole queues**', tone: 'blue' }, 'vs', { kicker: 'HIDDEN PRICE', title: 'No Strikes & Hours', sub: 'Wages barely beat **1928 level**', tone: 'red' }),
      gHeroBullets('Women Policy', '1933–1939', '3 Ks SLOGAN', '8 Kids', 'Earned **Gold Mother’s Cross**', 'gold', [
        'Marriage loans **cancelled per child**',
        'Doctors & lawyers **pushed out**',
        '**1937–39 U-turn** recalled women',
      ]),
      gHeroActions('Jobs Cut', '1933–1939', '6M → UNDER 0.5M', 'RAD', 'Six months manual **public service**', [
        { label: '1 · REAL JOBS', title: 'Arms & Autobahns', sub: 'Conscription **absorbed men**', tone: 'blue' },
        { label: '2 · TRICK', title: 'Invisible Jobless', sub: 'Jews & women **left off counts**', tone: 'red' },
      ]),
      gHeroBullets('Workers’ Trade', '1933–1939', 'DAF & KdF', '300,000', 'Savers paid for **no Volkswagen**', 'blue', [
        'Strikes **completely illegal**',
        'Cheap concerts, **hikes & cruises**',
        'Beauty of Labour **fixed canteens**',
      ]),
      gStrip3('Living Standards', '1939', [
        { label: 'RELIEF', title: 'Steady Work', sub: 'Beat 1932 mass poverty', tone: 'blue' },
        { label: 'CONTROL', title: 'Lost Unions', sub: '60-hour weeks grew common', tone: 'gold' },
        { label: 'SHORTAGES', title: 'Guns Over Butter', sub: 'Coffee & meat stayed tight', tone: 'red' },
      ]),
      gVerdict3('1939 Verdict', 'Aug 1939', [
        { kicker: 'BIG EMPLOYERS', title: 'Profits Boomed', sub: 'Rearmament filled factories', tone: 'blue' },
        { kicker: 'ORDINARY PAY', title: 'Flat Wages', sub: 'Barely topped 1928 pay', tone: 'gold' },
        { kicker: 'REAL COST', title: 'Freedom Gone', sub: 'No right to strike or quit', tone: 'red' },
      ]),
    ],
    beats: [
      { label: '1. Holiday Ships & Hard Reality', image: '/images/aqa_germany/l09_banner_kdf_ship_passengers_1934.jpg', caption: 'Workers aboard a Strength Through Joy (KdF) holiday ship, 1934.', sourceTag: 'KdF · 1934', sourceMeta: 'Bundesarchiv · CC BY-SA 3.0 DE', graphicIdx: 0, text: 'Smiling holidaymakers made great Nazi posters. <short pause> Yet weighing daily life for women and workers by 1939 reveals sharp contradictions.' },
      { label: '2. Children, Kitchen, Church', image: '/images/aqa_germany/l10_b1_mothers_cross_award.jpg', caption: 'The Nazi Mother’s Cross medal rewarding large families.', sourceTag: 'WOMEN · 1933–39', sourceMeta: 'Museum Artefact · Public Domain', graphicIdx: 1, text: 'Early Nazi slogans boxed women into Kinder, Küche, Kirche. <short pause> Marriage loans shrank by a quarter per child, and mothers of eight earned a Gold Mother’s Cross. Yet rearmament soon forced a quiet U-turn, pulling women back into factories by 1939.' },
      { label: '3. Autobahns & Jobs', image: '/images/aqa_germany/l09_b2_autobahn_construction_1939.jpg', caption: 'Construction of a new German Autobahn motorway, 1939.', sourceTag: 'ECONOMY', sourceMeta: 'Bundesarchiv · CC BY-SA 3.0 DE', graphicIdx: 2, text: 'Officially, unemployment fell from six million to under half a million. <short pause> Huge motorway schemes, rearmament factories, and military conscription created real work. Many desperate families felt grateful simply to earn steady pay again.' },
      { label: '4. Invisible Unemployment', image: '/images/aqa_germany/l09_b1_rad_appell_spades.jpg', caption: 'RAD National Labour Service conscripts marching with spades.', sourceTag: 'STATISTICS', sourceMeta: 'Bundesarchiv · CC BY-SA 3.0 DE', graphicIdx: 2, text: 'Yet figures hid clever deletions. <short pause> Six-month RAD conscripts, Jews, married women, and camp prisoners were simply dropped from jobless totals. That trick made recovery look larger than it truly was.' },
      { label: '5. Inside the DAF', image: '/images/aqa_germany/cinema/l09_daf_rally_1934.jpg', caption: 'Mass rally of Robert Ley’s German Labour Front (DAF), 1934.', sourceTag: 'DAF · 1933–39', sourceMeta: 'Bundesarchiv · CC BY-SA 3.0 DE', graphicIdx: 3, text: 'Workers paid a clear price inside Robert Ley’s German Labour Front. <short pause> Strikes were completely illegal. Working hours climbed towards sixty weekly, while real wages barely topped 1928 levels. Scarce meat and butter reflected Göring’s drive for guns over butter.' },
      { label: '6. Leisure & Unkept Promises', image: '/images/aqa_germany/l09_src_b_kdf_wagen_sparkarte_1939.jpg', caption: 'KdF-Wagen (Volkswagen) savings stamp booklet, 1939.', sourceTag: 'KdF SAVINGS', sourceMeta: 'Archival Document · Public Domain', graphicIdx: 3, text: 'Strength Through Joy offered cheap concerts, hikes, and cruises. <short pause> Beauty of Labour painted canteens. Over 300,000 savers paid five marks weekly for a People’s Car. None arrived before war began.' },
      { label: '7. Propaganda Ideal', image: '/images/aqa_germany/l10_src_a_mutter_und_kind_poster_1934.jpg', caption: 'NSV welfare poster celebrating "Mother and Child", 1934.', sourceTag: 'PROPAGANDA', sourceMeta: 'Archival Poster · Public Domain', graphicIdx: 1, text: 'Posters promised cosy welfare and proud motherhood. <short pause> Reality meant lower female wages, longer hours, and tighter groceries inside working-class kitchens.' },
      { label: '8. Gains vs Hidden Price', image: '/images/aqa_germany/l09_b3_goering_nuremberg_1937.jpg', caption: 'Comparing Nazi claims against everyday realities.', sourceTag: 'SYNTHESIS', sourceMeta: '1933–1939', graphicIdx: 4, compareImages: [
        { src: '/images/aqa_germany/l09_b2_autobahn_construction_1939.jpg', label: 'JOBS', sub: 'Autobahns & arms', tone: 'blue' },
        { src: '/images/aqa_germany/l09_b1_rad_appell_spades.jpg', label: 'RAD TRICK', sub: 'Invisible jobless', tone: 'gold' },
        { src: '/images/aqa_germany/l09_src_b_kdf_wagen_sparkarte_1939.jpg', label: 'BROKEN DEAL', sub: 'Zero KdF cars delivered', tone: 'red' },
      ], text: 'Put the balance sheet side by side. <short pause> Escaping mass unemployment mattered hugely. Yet guns over butter meant flat wages, vanished unions, and unbuilt cars.' },
      { label: '9. Better Off?', image: '/images/aqa_germany/l09_banner_kdf_ship_passengers_1934.jpg', caption: 'Better than 1932—yet freedom vanished.', sourceTag: 'VERDICT', sourceMeta: '1939', graphicIdx: 5, text: 'Most workers felt safer than in 1932’s brutal Depression. <short pause> Even so, they traded unions, wages growth, and personal freedom for jobs built on preparing war.' },
      { label: '10. War Arrives Next', image: '/images/aqa_germany/l09_banner_kdf_ship_passengers_1934.jpg', caption: 'In September 1939, war swept peacetime promises away.', sourceTag: 'TAKEAWAY', sourceMeta: 'Focus 4.2', graphicIdx: 5, text: 'Everything changed on 1 September 1939. <short pause> Next, follow the German home front through rationing, Total War, bombing, and total ruin in May 1945.' },
    ],
    quickCheck: [
      { q: 'How did Nazi marriage loans encourage larger families?', opts: ['One-quarter was cancelled per child born', 'Doubled when babies arrived', 'Paid only for sons'], ans: 0, fb: 'Four children wiped out the entire loan under Nazi birth policies.' },
      { q: 'What did "invisible unemployment" mean?', opts: ['Secret factory hiring', 'Dropping Jews, women, and RAD conscripts from counts', 'Paying double overtime'], ans: 1, fb: 'Deleting groups made official jobless numbers look artificially lower.' },
      { q: 'How many civilian savers actually received a KdF-Wagen before war?', opts: ['Over 300,000', 'Around 50,000', 'Zero — factories switched to war production'], ans: 2, fb: 'More than 300,000 savers never got their promised People’s Car.' },
    ],
  }),

  // ===================== L12 (F4 · Cast B · SOLEMN) =====================
  buildLesson({
    lessonId: 'lesson_12', num: '12', focusNum: 4, solemn: true,
    shortTitle: 'Impact of the Second World War (1939–45)',
    takeaway: 'Early wartime cheer faded rapidly under rationing, black markets, Total War, forced foreign labour, Hamburg and Dresden firestorms, and total collapse in May 1945.',
    cover: {
      title: 'How Did the Second World War Destroy the Third Reich?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'How did rationing, Total War, bombing, and forced labour turn cheer into ruin by May 1945?',
      hookSub: 'Press Play to trace the home front from September 1939 cards to Stalingrad, Dresden, and surrender.',
      sourceLabel: 'Key Evidence',
      provenance: 'Devastated central square of Dresden after the February 1945 Allied bombing raids (CC BY-SA 3.0 DE).',
      image: '/images/aqa_germany/l09_b5_allied_bombing_dresden_1945.jpg',
    },
    graphics: [
      gPair('War Arc', '1939–1945', { kicker: '1939–41', title: 'Rations & Cheer', sub: 'Stamped cards **& evacuations**', tone: 'gold' }, '→', { kicker: '1943–45', title: 'Total Ruin', sub: 'Bombing & **May 1945 collapse**', tone: 'red' }),
      gHeroBullets('Total War', '1942–1944', 'ALBERT SPEER', '3× Output', 'Weapons surged **under air raids**', 'gold', [
        'Cafés shut & **60-hour weeks**',
        'Women aged **17–45 registered**',
        '**7 million+** forced foreign workers',
      ]),
      gHeroActions('Allied Bombing', '1943–1945', 'AREA RAIDS', '500,000+', 'German civilians **killed in raids**', [
        { label: '1 · JUL 1943', title: 'Hamburg Firestorm', sub: '40,000 killed, **1m homeless**', tone: 'red' },
        { label: '2 · FEB 1945', title: 'Dresden Flattened', sub: '25,000 killed **in historic core**', tone: 'red' },
      ]),
      gHeroBullets('Final Collapse', 'Apr–May 1945', 'TOTAL DEFEAT', '8 May 1945', 'Third Reich ended **after 12 years**', 'red', [
        'SS hanged **suspected deserters**',
        'Old men & boys in **Volkssturm**',
        'Hitler died **30 April 1945**',
      ]),
      gStrip3('Collapse Chain', '1939–45', [
        { label: '1939–41', title: 'Shortages', sub: 'Rations & black market', tone: 'gold' },
        { label: '1942–44', title: 'Forced Labour', sub: 'Speer & 7m+ enslaved', tone: 'blue' },
        { label: '1943–45', title: 'Bombing & End', sub: 'Cities ruined; surrender', tone: 'red' },
      ]),
      gVerdict3('1945 Verdict', '8 May 1945', [
        { kicker: 'BELIEF GONE', title: 'Morale Shattered', sub: 'Survival beat victory talk', tone: 'gold' },
        { kicker: 'CONTROL HELD', title: 'Terror & Dread', sub: 'SS fear stopped rebellion', tone: 'red' },
        { kicker: 'FINAL RUIN', title: '12 Years Total', sub: 'Promised 1,000; ended 1945', tone: 'blue' },
      ]),
    ],
    beats: [
      { label: '1. From Cheer to Ash', image: '/images/aqa_germany/l09_b5_allied_bombing_dresden_1945.jpg', caption: 'Ruins of Dresden after the February 1945 Allied air raids.', sourceTag: 'DRESDEN · 1945', sourceMeta: 'Deutsche Fotothek · CC BY-SA 3.0 DE', graphicIdx: 0, text: 'In September 1939, few Germans cheered war as loudly as in 1914. <short pause> Within six years, Total War hollowed out Nazi rule and left major cities in rubble.' },
      { label: '2. Rationing & Shortages', image: '/images/aqa_germany/l09_src_d_german_ration_card_ww2.jpg', caption: 'Wartime German food ration card stamped for weekly allowances.', sourceTag: 'RATIONING · 1939', sourceMeta: 'Archival Document · Public Domain', graphicIdx: 0, text: 'Days before war began, stamped ration cards limited bread, meat, soap, and clothes. <short pause> As victories stalled, coffee and butter vanished into black markets. Children were evacuated from industrial cities to safer rural villages.' },
      { label: '3. Stalingrad & Total War', image: '/images/interwar_ww2/l04_banner_stalingrad_ruins_1942.jpg', caption: 'Street fighting in the ruins of Stalingrad, September 1942.', sourceTag: '1942–1943', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 1, text: 'After catastrophic defeat at Stalingrad in January 1943, Goebbels demanded Total War. <short pause> Armaments Minister Albert Speer shut cafés and luxury shops, stretched shifts to sixty hours, and tripled weapons output despite bombs.' },
      { label: '4. Women & Forced Labour', image: '/images/cie_germany/atlas/cie_germany_era_3_nazi_germany_war_1933_1945.svg', caption: 'Map of terror, deportation, bombing, and resistance centres, 1933–45.', sourceTag: 'FORCED LABOUR', sourceMeta: 'HistoryStep Cartography', graphicIdx: 1, text: 'To fill factories, Hitler reversed old rules, registering women aged seventeen to forty-five for war work. <short pause> Even larger was brutal forced foreign labour: over seven million enslaved Polish, Soviet, and French civilians powering German mines.' },
      { label: '5. Bombing & Cellar Life', image: '/images/aqa_cold_war/l01_s4_berlin_ruins_1945.jpg', caption: 'Ruins of the Brandenburg Gate and Pariser Platz, summer 1945.', sourceTag: '1943–1945', sourceMeta: 'Bundesarchiv · CC BY-SA 3.0 DE', graphicIdx: 2, text: 'Above cities, Allied area bombing exposed Nazi helplessness. <short pause> Firestorms killed 40,000 in Hamburg and flattened Dresden, killing 25,000. Over 500,000 civilians died in raids; survivors huddled nightly inside damp basements.' },
      { label: '6. May 1945 Collapse', image: '/images/interwar_ww2/l04_b5_reichstag_ruins_1945.jpg', caption: 'Gutted German Reichstag building in Berlin, 3 June 1945.', sourceTag: 'MAY 1945', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 3, text: 'In spring 1945, SS squads hanged deserters while old men and boys entered the doomed Volkssturm. <short pause> As Allied troops liberated camps exposing the Holocaust, Hitler killed himself on 30 April. Surrender followed on 8 May.' },
      { label: '7. Journey From 1932', image: '/images/weimar_nazi_germany/museum/museum_03_reichstag_ballot_nov1932.jpg', caption: 'Weimar multi-party Reichstag ballot from November 1932.', sourceTag: 'CONTRAST · 1932', sourceMeta: 'Museum Artefact · Public Domain', graphicIdx: 3, text: 'Place this November 1932 ballot beside the ruined Reichstag. <short pause> In thirteen short years, free multi-party choices ended in dictatorship, global war, mass murder, and total collapse.' },
      { label: '8. Why Morale Fell Yet Held', image: '/images/aqa_germany/l09_b5_allied_bombing_dresden_1945.jpg', caption: 'Fear kept control intact after belief died.', sourceTag: 'SYNTHESIS', sourceMeta: '1939–1945', graphicIdx: 4, compareImages: [
        { src: '/images/aqa_germany/l09_src_d_german_ration_card_ww2.jpg', label: 'SHORTAGES', sub: 'Rations & evacuations', tone: 'gold' },
        { src: '/images/interwar_ww2/l04_banner_stalingrad_ruins_1942.jpg', label: 'TOTAL WAR', sub: 'Speer & forced labour', tone: 'blue' },
        { src: '/images/interwar_ww2/l04_b5_reichstag_ruins_1945.jpg', label: 'COLLAPSE', sub: 'Unconditional surrender', tone: 'red' },
      ], text: 'Measure two truths side by side. <short pause> Genuine warmth for Hitler shattered after Stalingrad and Dresden. Yet SS terror and dread of Soviet retribution prevented collapse until armies stormed Berlin.' },
      { label: '9. Twelve Years Ended', image: '/images/aqa_germany/l09_b5_allied_bombing_dresden_1945.jpg', caption: 'Total defeat closed Depth Study B in May 1945.', sourceTag: 'VERDICT', sourceMeta: 'May 1945', graphicIdx: 5, text: 'Hitler promised a thousand-year Reich. <short pause> It lasted just twelve years, leaving Germany shattered, divided, and facing the full truth of its crimes.' },
      { label: '10. Depth Study Complete', image: '/images/aqa_germany/l09_b5_allied_bombing_dresden_1945.jpg', caption: 'Ready for Paper 1 and Paper 4 exam practice.', sourceTag: 'TAKEAWAY', sourceMeta: 'Focus 4.3', graphicIdx: 5, text: 'You have traced Germany from 1918 revolution to May 1945 ruin. <short pause> Now test your memory on the Quick Check—and practise balanced Cambridge arguments.' },
    ],
    quickCheck: [
      { q: 'When did Germany introduce strict wartime food and clothing rationing?', opts: ['September 1939', 'January 1943', 'May 1945'], ans: 0, fb: 'Stamped household cards began days before war started.' },
      { q: 'Who tripled German weapons output under Total War despite bombing?', opts: ['Hermann Göring', 'Albert Speer', 'Robert Ley'], ans: 1, fb: 'Appointed in 1942, Speer relied on 60-hour shifts and forced foreign labour.' },
      { q: 'How long did Hitler’s promised "Thousand-Year Reich" actually last?', opts: ['Five years', 'Twenty-five years', 'Twelve years'], ans: 2, fb: 'From January 1933 until unconditional surrender in May 1945.' },
    ],
  }),
];

fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
fs.writeFileSync(OUT_PATH, JSON.stringify({ unitId: 'cie_germany', version: 3, lessons }, null, 2), 'utf8');
console.log(`✅ Wrote ${OUT_PATH} (${lessons.length} lessons, ${lessons.length * 10} beats, Cast A/B rotating).`);
