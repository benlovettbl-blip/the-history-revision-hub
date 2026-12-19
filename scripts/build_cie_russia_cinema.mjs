/**
 * Bespoke 12-Lesson Cinema Quick Story Authoring Script for
 * Cambridge IGCSE History (0470/0977) — Depth Study C: Russia, 1905–41 (`cie_russia`).
 *
 * Follows `.agents/skills/cinema-quick-story-engine/SKILL.md` v3 Spoken-Clarity Standard:
 *   - Cast A (odd Focuses: F1 L1–3, F3 L7–9): rev_female_modern_gb + rev_male_northern_gb
 *   - Cast B (even Focuses: F2 L4–6, F4 L10–12): rev_female_scottish_gb + rev_male_modern_gb
 *   - 10 beats/lesson, b0 orienting opener, zero image repeats b2–b6, distinct b7 hero image,
 *     avgWps <= 14.5, maxSentWords <= 24, solemn tone on L6/L8/L10.
 *
 * Output: data/quick_story_cinema/cie_russia.json
 */
import fs from 'node:fs';
import path from 'node:path';
import { HISTORYSTEP_REVISION_VOICES } from './studio_voice_registry.mjs';
import { expandBritishDatesForSpeech } from './spoken_date_normalizer.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const OUT_PATH = path.join(ROOT, 'data', 'quick_story_cinema', 'cie_russia.json');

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
    [/\bOkhrana\b/g, 'Ok-hrah-nuh'],
    [/\bStolypin\b/g, 'Sto-ly-pin'],
    [/\bRasputin\b/g, 'Ras-poo-tin'],
    [/\bKornilov\b/g, 'Kor-nee-lov'],
    [/\bSovnarkom\b/g, 'Sov-nar-kom'],
    [/\bDzerzhinsky\b/g, 'Dzer-zhin-sky'],
    [/\bBrest-Litovsk\b/g, 'Brest-Li-tovsk'],
    [/\bKronstadt\b/g, 'Kron-stadt'],
    [/\bPolitburo\b/g, 'Pol-it-byoo-roh'],
    [/\bTukhachevsky\b/g, 'Too-kha-chev-sky'],
    [/\bYezhov\b/g, 'Yezh-ov'],
    [/\bGulag\b/g, 'Goo-lag'],
    [/\bKolkhoz\b/g, 'Kol-khoz'],
    [/\bHolodomor\b/g, 'Ho-lo-do-mor'],
    [/\bMagnitogorsk\b/g, 'Mag-nee-to-gorsk'],
    [/\bDnieproges\b/g, 'Dnie-pro-ges'],
    [/\bStakhanov\b/g, 'Sta-kha-nov'],
    [/\bKommunalka\b/g, 'Kom-mu-nal-ka'],
    [/\bGlavlit\b/g, 'Glav-lit'],
    [/\bGosplan\b/g, 'Gos-plan'],
    [/\bNKVD\b/g, 'N K V D'],
    [/\bOGPU\b/g, 'O G P U'],
    [/\bUSSR\b/g, 'U S S R'],
    [/\bMRC\b/g, 'M R C'],
    [/\bNEP\b/g, 'N E P'],
  ];
  for (const [rx, to] of reps) s = s.replace(rx, to);
  return expandBritishDatesForSpeech(s);
}

const gPair = (badge, date, top, connector, bottom) => ({ type: 'pair', badge, date, top, connector, bottom });
const gHeroBullets = (badge, date, kicker, num, sub, tone, bullets) => ({ type: 'hero_bullets', badge, date, kicker, num, sub, tone, bullets });
const gHeroActions = (badge, date, kicker, num, sub, actions) => ({ type: 'hero_actions', badge, date, kicker, num, sub, actions });
const gStrip3 = (badge, date, rows) => ({ type: 'strip3', badge, date, rows });
const gVerdict3 = (badge, date, cards) => ({ type: 'verdict3', badge, date, cards });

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
      scale: b.scale ?? (i === 0 || i >= 8 ? 1 : (i === 1 ? 1.48 : 1.12)),
      originX: b.originX ?? 50,
      originY: b.originY ?? 42,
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

const I = (f) => `/images/russia_soviet_union/${f}`;
const A = (f) => `/images/cie_russia/atlas/${f}`;

const lessons = [
  // L1 (F1 · Cast A)
  buildLesson({
    lessonId: 'lesson_1', num: '01', focusNum: 1,
    shortTitle: 'Tsarist Autocracy, Society & Opposition (1905)',
    takeaway: 'Nicholas II ruled a vast, divided empire through absolute autocracy, the Okhrana, and Russification—breeding deep anger across peasants, workers, minorities, and rival opposition groups.',
    cover: { title: 'Why Was Tsarist Russia So Divided in 1905?', hookLabel: 'Enquiry Hook', hookQuestion: 'How did one Tsar control one-sixth of the Earth while four rival groups plotted change?', hookSub: 'Press Play to step inside 1905 Russia from village mir to Putilov steelworks.', sourceLabel: 'Key Evidence', provenance: 'Revolutionary crowds outside the Petrograd Arsenal, 1917 (Public Domain).', image: I('cover_kt1_1917_revolution.jpg') },
    graphics: [
      gPair('Empire 1905', '1905', { kicker: 'ABSOLUTE RULE', title: 'Tsar & Okhrana', sub: 'No parliament, **strict censorship**', tone: 'blue' }, 'vs', { kicker: 'DIVIDED SOCIETY', title: 'Anger Below', sub: 'Peasants, workers **& minorities**', tone: 'red' }),
      gHeroBullets('Countryside', '1905', 'RURAL POVERTY', '4/5 Peasants', 'Bound by **mir & taxes**', 'gold', ['Wooden ploughs **& famine**', 'Heavy **redemption debts**', 'Land hunger **grew sharply**']),
      gHeroBullets('Cities', '1890–1905', 'FACTORIES', '11-Hour Shifts', 'Inside giant **metal plants**', 'red', ['Trade unions **were illegal**', 'Crowded, damp **barracks**', 'Pamphlets spread **fast**']),
      gHeroActions('Opposition', '1903–1905', 'FOUR RIVALS', 'Split', 'Different plans **to change Russia**', [{ label: 'PEASANT BASE', title: 'SRs & Liberals', sub: 'Land seizures **vs parliament**', tone: 'gold' }, { label: 'MARXISTS', title: 'Mensheviks vs Bolsheviks', sub: 'Mass party **vs Lenin’s cell**', tone: 'red' }]),
      gStrip3('Pressure Builds', '1905', [{ label: 'CONTROL', title: 'Autocracy', sub: 'Okhrana & Cossacks', tone: 'blue' }, { label: 'HARDSHIP', title: 'Poverty', sub: 'Farms & city shifts', tone: 'gold' }, { label: 'RESISTANCE', title: '4 Groups', sub: 'Divided revolutionaries', tone: 'red' }]),
      gVerdict3('1905 Verdict', '1905', [{ kicker: 'BRITTLENESS', title: 'Weak Roads', sub: 'Vast empire hard to rule', tone: 'blue' }, { kicker: 'GRIEVANCE', title: 'Russification', sub: 'Half were non-Russian', tone: 'gold' }, { kicker: 'NEXT SPARK', title: 'War Awaits', sub: 'Japan tests the throne', tone: 'red' }]),
    ],
    beats: [
      { label: '1. Empire Under Strain', image: I('cover_kt1_1917_revolution.jpg'), caption: 'Revolutionary unrest outside the Petrograd Arsenal (Public Domain).', sourceTag: 'RUSSIA · 1905', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 0, text: 'In 1905, Tsar Nicholas II ruled an empire stretching across frozen tundra and endless steppes. <short pause> Beneath the palace glitter, anger was building everywhere.' },
      { label: '2. Autocracy & Okhrana', image: I('l01_src_a_duma_february.jpg'), caption: 'Official pass to Russia’s State Duma, created only after 1905 unrest.', sourceTag: 'AUTOCRACY', sourceMeta: 'Imperial Document · Public Domain', graphicIdx: 0, text: 'Nicholas governed without an elected parliament. <short pause> The Okhrana secret police spied on critics, censored newspapers, and sent opponents to Siberia. Loyal Cossack cavalry broke street protests.' },
      { label: '3. Peasants & the Mir', image: I('l13_b2_dekulakisation_1930.jpg'), caption: 'Village peasant families facing harsh rural conditions in eastern Europe.', sourceTag: 'COUNTRYSIDE', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 1, text: 'Four-fifths of Russians were peasants ruled by the village mir commune. <short pause> Wooden ploughs, shrinking plots, and heavy redemption taxes trapped families in poverty and periodic famine.' },
      { label: '4. City Factory Hardship', image: I('l01_scene_strikes_pitylov.jpg'), caption: 'Street barricades and artillery during urban unrest in Russia’s capital.', sourceTag: 'WORKERS', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 2, text: 'In fast-growing industrial cities like St Petersburg, workers endured eleven-hour shifts inside giant metalworks like Putilov. <short pause> Unions were illegal, barracks stayed damp, and revolutionary leaflets spread rapidly.' },
      { label: '5. Minorities & Empire Map', image: A('cie_russia_era_1_tsarist_revolution_1905_1917.svg'), caption: 'Map of European Russia, capitals, and western borderlands, 1905–1917.', sourceTag: 'EMPIRES & RIGHTS', sourceMeta: 'HistoryStep Cartography', graphicIdx: 2, text: 'Over half the Tsar’s subjects were non-Russians, including Poles, Ukrainians, Finns, and Jews. <short pause> Russification forced Russian schooling while violent pogroms terrorised Jewish communities.' },
      { label: '6. Four Rival Opponents', image: I('l02_b2_petrograd_soviet_meeting.jpg'), caption: 'Political assembly meeting inside Petrograd’s crowded hall.', sourceTag: 'OPPOSITION', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 3, text: 'Moderate Liberals wanted a peaceful parliament. <short pause> Social Revolutionaries demanded noble land for peasants. Meanwhile, Marxists split in 1903 into broad Mensheviks and Lenin’s disciplined Bolsheviks.' },
      { label: '7. Why Rule Seemed Solid', image: I('l01_b1_tsarist_ww1_front.jpg'), caption: 'Imperial Russian soldiers standing together in uniform.', sourceTag: 'LOYALTY & FORCE', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 3, text: 'Despite widespread hatred, opposition groups stayed divided and closely watched by spies. <short pause> As long as soldiers obeyed orders, Nicholas II seemed safe on his throne.' },
      { label: '8. Cracks Beneath Peace', image: I('l13_b2_dekulakisation_1930.jpg'), caption: 'Three pressures undermining Tsarist stability in 1905.', sourceTag: 'SYNTHESIS', sourceMeta: '1905', graphicIdx: 4, compareImages: [{ src: I('l13_b2_dekulakisation_1930.jpg'), label: 'RURAL DEBT', sub: 'Mir & tiny plots', tone: 'gold' }, { src: I('l01_scene_strikes_pitylov.jpg'), label: 'CITY ANGER', sub: '11-hour shifts', tone: 'red' }, { src: A('cie_russia_era_1_tsarist_revolution_1905_1917.svg'), label: 'RUSSIFICATION', sub: 'Minority resentment', tone: 'blue' }], text: 'Combine rural hunger, exhausted factory towns, and angry non-Russian minorities. <short pause> Autocracy looked unshakeable on the outside yet rested on deep cracks inside.' },
      { label: '9. Waiting for a Spark', image: I('cover_kt1_1917_revolution.jpg'), caption: 'Russia’s grievances soon erupted into open revolution.', sourceTag: 'VERDICT', sourceMeta: '1905', graphicIdx: 5, text: 'Nicholas II refused to share power or fix the economy. <short pause> One humiliating defeat in war would test how fragile Tsarist loyalty really was.' },
      { label: '10. Check Your Recall', image: I('cover_kt1_1917_revolution.jpg'), caption: 'Ready for the 60-second Quick Check on Focus 1.1.', sourceTag: 'TAKEAWAY', sourceMeta: 'Focus 1.1', graphicIdx: 5, text: 'That is 1905 Tsarist Russia in three minutes. <short pause> Next, try the Quick Check to lock in the Okhrana, mir, and four opposition groups.' },
    ],
    quickCheck: [
      { q: 'What was the Tsar’s secret police force called?', opts: ['The Okhrana', 'The Cheka', 'The NKVD'], ans: 0, fb: 'The Okhrana spied on critics and sent opponents into Siberian exile.' },
      { q: 'Which party wanted to give noble estates straight to peasants?', opts: ['Liberals', 'Social Revolutionaries', 'Octobrists'], ans: 1, fb: 'SRs targeted the huge peasant majority across rural Russia.' },
      { q: 'What policy forced non-Russian subjects to use the Russian language?', opts: ['Collectivisation', 'War Communism', 'Russification'], ans: 2, fb: 'Russification alienated Poles, Ukrainians, Finns, and Baltic peoples.' },
    ],
  }),

  // L2 (F1 · Cast A)
  buildLesson({
    lessonId: 'lesson_2', num: '02', focusNum: 1,
    shortTitle: '1905 Revolution, Dumas & Stolypin (1905–14)',
    takeaway: 'Defeat by Japan and Bloody Sunday sparked the 1905 Revolution; the October Manifesto saved the Tsar, while Stolypin mixed harsh suppression with land reforms until Lena reignited strikes.',
    cover: { title: 'How Did Tsar Nicholas II Survive the 1905 Revolution?', hookLabel: 'Enquiry Hook', hookQuestion: 'Why did Bloody Sunday nearly topple the Tsar—and did Stolypin really fix Russia by 1914?', hookSub: 'Press Play to trace 1905 strikes, the Duma, and Stolypin’s carrot and stick.', sourceLabel: 'Key Evidence', provenance: 'Original 1906 State Duma admission ticket No. 39 (Public Domain).', image: I('l01_src_a_duma_february.jpg') },
    graphics: [
      gPair('1905 Crisis', 'Jan–Oct 1905', { kicker: 'TRIGGER', title: 'Bloody Sunday', sub: 'Japan defeat **+ palace shooting**', tone: 'red' }, '→', { kicker: 'RESPONSE', title: 'October Manifesto', sub: 'Duma promise **split Liberals**', tone: 'blue' }),
      gHeroBullets('Fundamental Laws', 'Apr 1906', 'POWER CLAWED BACK', 'Supreme', 'Tsar kept **autocratic veto**', 'red', ['Dissolved **1st & 2nd Dumas**', 'Kept control **of army**', 'Rigged **1907 vote law**']),
      gHeroActions('Stolypin', '1906–1911', 'CARROT & STICK', '1,100+', 'Suspects hanged **by field courts**', [{ label: 'STICK', title: 'Stolypin’s Necktie', sub: 'Swift **suppression of rebels**', tone: 'red' }, { label: 'CARROT', title: 'Kulak Farms', sub: 'Leave mir **for private land**', tone: 'gold' }]),
      gHeroBullets('Lena Massacre', 'Apr 1912', 'STRIKES RETURN', '200+ Dead', 'Siberian miners **shot unarmed**', 'red', ['Stolypin killed **in 1911**', '2m days lost **by 1914**', 'Peace remained **surface-deep**']),
      gStrip3('1905–1914 Arc', '1905–14', [{ label: '1905', title: 'Manifesto', sub: 'Split Liberals & strikers', tone: 'blue' }, { label: '1906–11', title: 'Stolypin', sub: 'Necktie & kulak reform', tone: 'gold' }, { label: '1912–14', title: 'Lena Shock', sub: 'Strikes surged back', tone: 'red' }]),
      gVerdict3('1914 Verdict', '1914', [{ kicker: 'SURVIVED', title: 'Army Stayed Loyal', sub: 'Unlike March 1917', tone: 'blue' }, { kicker: 'LIMITED', title: 'Shallow Duma', sub: 'Nobles ruled voting', tone: 'gold' }, { kicker: 'DANGER', title: 'Unrest Alive', sub: 'War waited to strike', tone: 'red' }]),
    ],
    beats: [
      { label: '1. Promise on Paper', image: I('l01_src_a_duma_february.jpg'), caption: 'State Duma admission ticket No. 39, dated 12 June 1906.', sourceTag: 'DUMA · 1906', sourceMeta: 'Archival Ticket · Public Domain', graphicIdx: 0, text: 'In 1905, Russia’s Tsar survived revolution by promising an elected parliament called the Duma. <short pause> Yet this ticket hints how tightly the regime controlled freedom.' },
      { label: '2. War & Bloody Sunday', image: I('l01_b1_tsarist_ww1_front.jpg'), caption: 'Imperial soldiers—military humiliation shattered trust in Tsarism.', sourceTag: 'JAN 1905', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 0, text: 'Defeat against Japan humiliated Nicholas II in 1904. <short pause> On 22 January 1905, troops fired on Father Gapon’s peaceful march outside the Winter Palace. Bloody Sunday broke centuries of trust in the Tsar.' },
      { label: '3. Strikes & October Manifesto', image: I('l02_b2_petrograd_soviet_meeting.jpg'), caption: 'Crowded assembly hall mirroring the St Petersburg Soviet.', sourceTag: 'OCT 1905', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 1, text: 'Mutiny aboard the Potemkin and a crippling general strike led by the St Petersburg Soviet froze the empire. <short pause> Signing the October Manifesto, Nicholas promised civil rights and a Duma—winning over moderate Liberals.' },
      { label: '4. Fundamental Laws', image: I('l01_scene_strikes_pitylov.jpg'), caption: 'Barricades in the capital after revolution turned to crackdown.', sourceTag: 'APR 1906', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 1, text: 'Once loyal soldiers returned from Japan, Nicholas crushed the Moscow uprising. <short pause> His April 1906 Fundamental Laws restated supreme autocratic power, letting him dismiss the First and Second Dumas quickly.' },
      { label: '5. Stolypin’s Carrot & Stick', image: A('cie_russia_era_1_tsarist_revolution_1905_1917.svg'), caption: 'Map stretching across European Russia to Siberian exile routes.', sourceTag: '1906–1911', sourceMeta: 'HistoryStep Cartography', graphicIdx: 2, text: 'Prime Minister Pyotr Stolypin hanged over 1,100 suspects with harsh suppression nicknamed Stolypin’s necktie. <short pause> At the same time, he encouraged wealthier kulaks to leave the mir and buy private farms.' },
      { label: '6. Lena Goldfields Shock', image: I('l13_b2_dekulakisation_1930.jpg'), caption: 'Rural poverty persisted despite Stolypin’s reforms.', sourceTag: '1911–1914', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 3, text: 'Stolypin was assassinated in 1911, ending his boldest reforms. <short pause> In April 1912, troops shot dead over 200 striking Siberian miners at Lena Goldfields, igniting furious urban strikes right up to 1914.' },
      { label: '7. Compare 1905 vs 1914', image: I('cover_kt1_1917_revolution.jpg'), caption: 'Street unrest remained close to boiling point.', sourceTag: 'FRAGILE CALM', sourceMeta: '1905–1914', graphicIdx: 3, text: 'Heavy industry grew fast between 1906 and 1914, yet most peasants stayed too poor for private land. <short pause> Peace rested on force, not genuine consent.' },
      { label: '8. Why Tsarism Survived', image: I('l01_b1_tsarist_ww1_front.jpg'), caption: 'Three pillars that bought Nicholas II nine more years.', sourceTag: 'SYNTHESIS', sourceMeta: '1905–1914', graphicIdx: 4, compareImages: [{ src: I('l01_src_a_duma_february.jpg'), label: 'MANIFESTO', sub: 'Split Liberals', tone: 'blue' }, { src: I('l01_scene_strikes_pitylov.jpg'), label: 'SUPPRESSION', sub: 'Necktie & troops', tone: 'red' }, { src: A('cie_russia_era_1_tsarist_revolution_1905_1917.svg'), label: 'LENA 1912', sub: 'Unrest returned', tone: 'gold' }], text: 'Measure survival clearly. <short pause> Loyal troops, the October Manifesto, and Stolypin’s toughness saved Nicholas in 1905. Yet Lena showed old anger remained alive.' },
      { label: '9. Ready for 1914?', image: I('l01_src_a_duma_february.jpg'), caption: 'Stolypin bought breathing space—not permanent safety.', sourceTag: 'VERDICT', sourceMeta: '1914', graphicIdx: 5, text: 'Tsarist Russia survived 1905 because soldiers stayed loyal. <short pause> Next, the First World War would shatter that loyalty forever.' },
      { label: '10. Check Your Recall', image: I('l01_src_a_duma_february.jpg'), caption: 'Complete the Quick Check on 1905–1914.', sourceTag: 'TAKEAWAY', sourceMeta: 'Focus 1.2', graphicIdx: 5, text: 'Keep the carrot and stick paired in your exam answers. <short pause> Try the Quick Check now before moving into 1917.' },
    ],
    quickCheck: [
      { q: 'Which April 1906 decree clawed back the Tsar’s supreme power?', opts: ['October Manifesto', 'Fundamental Laws', 'April Theses'], ans: 1, fb: 'Article 4 restated supreme autocratic power over the new Duma.' },
      { q: 'What class of richer peasant did Stolypin aim to create?', opts: ['Kulaks', 'Nepmen', 'Cossacks'], ans: 0, fb: 'Prosperous private farmers were meant to defend property and the Tsar.' },
      { q: 'Where did troops shoot over 200 striking miners in April 1912?', opts: ['Kronstadt', 'Putilov', 'Lena Goldfields'], ans: 2, fb: 'The Siberian massacre sparked rising strikes up to 1914.' },
    ],
  }),

  // L3 (F1 · Cast A)
  buildLesson({
    lessonId: 'lesson_3', num: '03', focusNum: 1,
    shortTitle: 'WWI, Rasputin & March 1917 Revolution',
    takeaway: 'WWI defeats, transport collapse, Rasputin’s scandals, and International Women’s Day strikes ignited the Petrograd garrison mutiny, forcing Nicholas II to abdicate on 15 March 1917.',
    cover: { title: 'Why Did Romanov Rule Collapse in March 1917?', hookLabel: 'Enquiry Hook', hookQuestion: 'How did women marching for bread end 300 years of Romanov rule in one week?', hookSub: 'Press Play to trace shell shortages, Rasputin, mutiny, and abdication at Pskov.', sourceLabel: 'Key Evidence', provenance: 'Crowds marching through Petrograd during the March 1917 Revolution (Public Domain).', image: I('l01_b2_womens_day_petrograd.jpg') },
    graphics: [
      gPair('War Shock', '1914–1917', { kicker: 'TOTAL WAR', title: 'Defeat & Hunger', sub: 'Shell shortages **& bread queues**', tone: 'red' }, '→', { kicker: 'MARCH 1917', title: 'Abdication', sub: '300 years of **Romanovs ended**', tone: 'blue' }),
      gHeroBullets('Rasputin Scandal', '1915–1916', 'COURT CRISIS', 'Leapfrog', 'Ministers sacked **constantly**', 'gold', ['Nicholas at **front (1915)**', 'German-born **Alexandra distrusted**', 'Nobles killed **Rasputin (Dec 1916)**']),
      gHeroActions('March Week', '8–15 Mar 1917', 'PETROGRAD', '200,000+', 'Workers struck **after Women’s Day**', [{ label: '12 MAR', title: 'Garrison Mutiny', sub: 'Soldiers refused **to shoot crowds**', tone: 'red' }, { label: '15 MAR', title: 'Pskov Train', sub: 'Generals backed **abdication**', tone: 'blue' }]),
      gStrip3('Collapse Chain', '1914–17', [{ label: '1914–16', title: 'WWI Ruin', sub: 'Shells, rail & inflation', tone: 'gold' }, { label: '1915–16', title: 'Rasputin', sub: 'Crown lost noble respect', tone: 'blue' }, { label: 'MAR 1917', title: 'Mutiny', sub: 'Army switched sides', tone: 'red' }]),
      gVerdict3('1917 Verdict', '15 Mar 1917', [{ kicker: 'NO BACKING', title: 'All Deserted', sub: 'Workers, nobles & generals', tone: 'red' }, { kicker: 'DIFFERENCE', title: 'Unlike 1905', sub: 'Garrison joined crowd', tone: 'blue' }, { kicker: 'VACUUM', title: 'Dual Power', sub: 'Duma vs Soviet next', tone: 'gold' }]),
    ],
    beats: [
      { label: '1. Women’s Day March', image: I('l01_b2_womens_day_petrograd.jpg'), caption: 'Petrograd streets packed during the March 1917 Revolution.', sourceTag: 'MAR 1917', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 0, text: 'On 8 March 1917, angry women textile workers marched through freezing Petrograd demanding bread and peace. <short pause> Within one week, three centuries of Romanov rule collapsed.' },
      { label: '2. War Ruins the Army', image: I('l01_b1_tsarist_ww1_front.jpg'), caption: 'Exhausted Russian troops struggling to hold the front in 1917.', sourceTag: '1914–1916', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 0, text: 'Early defeats at Tannenberg devastated Russia’s army. <short pause> Shell shortages left unarmed recruits waiting for fallen comrades’ rifles. Railways stalled, grain rotted, and inflation turned bread into a luxury.' },
      { label: '3. Rasputin & the Court', image: I('l01_src_b_rasputin_cartoon.jpg'), caption: '1916 caricature showing Rasputin towering over Nicholas II and Alexandra.', sourceTag: 'SCANDAL · 1916', sourceMeta: 'Anti-Monarchist Leaflet · Public Domain', graphicIdx: 1, text: 'When Nicholas took personal command at the front in 1915, every retreat landed on his shoulders. <short pause> In Petrograd, German-born Alexandra relied on Rasputin, replacing competent ministers in chaotic leapfrog.' },
      { label: '4. Petrograd Ignites', image: I('l02_src_a_order_no1_soldiers.jpg'), caption: 'Motorcar commandeered by Petrograd revolutionaries, March 1917.', sourceTag: '8–11 MAR 1917', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 2, text: 'After International Women’s Day, over 200,000 workers filled Nevsky Prospekt chanting Down with the Tsar! <short pause> Nicholas ignored urgent Duma warnings and ordered troops to open fire.' },
      { label: '5. The Garrison Mutiny', image: I('cover_kt1_1917_revolution.jpg'), caption: 'Armed workers and mutinous troops at the Petrograd Arsenal.', sourceTag: '12 MAR 1917', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 2, text: 'Unlike 1905, fresh peasant recruits refused to shoot starving neighbours. <short pause> On 12 March, the Petrograd garrison mutinied, armed factory workers, and left the Tsar defenceless in his own capital.' },
      { label: '6. Abdication at Pskov', image: I('l01_b3_tsar_abdication_train.jpg'), caption: 'Former Tsar Nicholas II with his family following abdication in 1917.', sourceTag: '15 MAR 1917', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 2, text: 'Railway workers halted the royal train at Pskov. <short pause> Senior generals advised stepping down to save the war. On 15 March 1917, Nicholas II abdicated without a single battle to save him.' },
      { label: '7. Compare 1905 vs 1917', image: A('cie_russia_era_1_tsarist_revolution_1905_1917.svg'), caption: 'Distance and rail collapse isolated Petrograd from army support.', sourceTag: 'TURNING POINT', sourceMeta: 'HistoryStep Cartography', graphicIdx: 3, text: 'In 1905, the army stayed loyal and the Tsar escaped. <short pause> In 1917, total war destroyed both civilian food supply and army obedience simultaneously.' },
      { label: '8. Why Autocracy Fell', image: I('l01_b1_tsarist_ww1_front.jpg'), caption: 'War, court scandal, and mutiny fused in March 1917.', sourceTag: 'SYNTHESIS', sourceMeta: '1914–1917', graphicIdx: 3, compareImages: [{ src: I('l01_b1_tsarist_ww1_front.jpg'), label: 'WWI DEFEAT', sub: 'Shells & inflation', tone: 'gold' }, { src: I('l01_src_b_rasputin_cartoon.jpg'), label: 'RASPUTIN', sub: 'Lost noble trust', tone: 'blue' }, { src: I('cover_kt1_1917_revolution.jpg'), label: 'MUTINY', sub: 'Army switched sides', tone: 'red' }], text: 'Balance all three causes. <short pause> The garrison mutiny struck the fatal blow—yet total war and Rasputin had already destroyed every pillar beneath Nicholas II.' },
      { label: '9. End of the Romanovs', image: I('l01_b2_womens_day_petrograd.jpg'), caption: 'Focus 1 closes with Russia searching for new leadership.', sourceTag: 'VERDICT', sourceMeta: 'Mar 1917', graphicIdx: 4, text: 'Three centuries of Romanov rule ended in days. <short pause> Now two rival bodies stepped awkwardly into the empty space: the Provisional Government and the Petrograd Soviet.' },
      { label: '10. Check Your Recall', image: I('l01_b2_womens_day_petrograd.jpg'), caption: 'Test yourself on Focus 1.3.', sourceTag: 'TAKEAWAY', sourceMeta: 'Focus 1.3', graphicIdx: 4, text: 'You have finished Focus 1. <short pause> Try the Quick Check now on Rasputin, Women’s Day, and Pskov.' },
    ],
    quickCheck: [
      { q: 'What event sparked the March 1917 Petrograd strikes?', opts: ['International Women’s Day', 'Lena Goldfields strike', 'October Manifesto'], ans: 0, fb: 'Women textile workers walked out on 8 March 1917 for bread and peace.' },
      { q: 'Where did Nicholas II sign his abdication on 15 March 1917?', opts: ['Winter Palace', 'Pskov', 'Moscow'], ans: 1, fb: 'Rebellious rail workers halted his train at Pskov.' },
      { q: 'Why was March 1917 different from 1905?', opts: ['No workers struck', 'Japan invaded', 'The Petrograd garrison mutinied'], ans: 2, fb: 'Soldiers refused orders and armed workers instead of saving the Tsar.' },
    ],
  }),

  // L4 (F2 · Cast B)
  buildLesson({
    lessonId: 'lesson_4', num: '04', focusNum: 2,
    shortTitle: 'Dual Power, April Theses & Kornilov (1917)',
    takeaway: 'Dual Power, war continuation, and land delays weakened the Provisional Government—while Lenin’s April Theses and the Kornilov Affair armed surging Bolshevik Red Guards.',
    cover: { title: 'Why Did the Provisional Government Collapse in 1917?', hookLabel: 'Enquiry Hook', hookQuestion: 'How did Lenin turn a tiny exiled party into armed rulers of Petrograd in seven months?', hookSub: 'Press Play to trace Dual Power, April Theses, July Days, and Kornilov.', sourceLabel: 'Key Evidence', provenance: 'Ministers of Russia’s Provisional Government, 1917 (Public Domain).', image: I('l02_b1_provisional_govt_cabinet.jpg') },
    graphics: [
      gPair('Dual Power', 'Mar 1917', { kicker: 'UNELECTED', title: 'Provisional Govt', sub: 'Responsibility **without real army**', tone: 'blue' }, 'vs', { kicker: 'ELECTED', title: 'Petrograd Soviet', sub: 'Order No. 1 **controlled troops**', tone: 'red' }),
      gHeroBullets('April Theses', 'Apr 1917', 'LENIN’S SLOGAN', '3 Words', 'Peace, **Bread, Land**', 'red', ['Refused **working with ministers**', 'All Power **to the Soviets**', 'Stood apart **from rivals**']),
      gHeroActions('Summer Swings', 'Jul–Aug 1917', 'TURNING POINT', 'Arming', 'Bolsheviks rose **from near ruin**', [{ label: 'JULY DAYS', title: 'Crackdown', sub: 'Pravda shut; **Lenin fled**', tone: 'gold' }, { label: 'KORNILOV', title: 'Rifles Handed Out', sub: 'Red Guards **saved Petrograd**', tone: 'red' }]),
      gStrip3('Path to Power', '1917', [{ label: 'MAR–JUN', title: 'War & Land', sub: 'June offensive failed', tone: 'gold' }, { label: 'APR 1917', title: 'April Theses', sub: 'Clear simple promise', tone: 'blue' }, { label: 'AUG 1917', title: 'Kornilov', sub: 'Bolsheviks armed & surged', tone: 'red' }]),
      gVerdict3('Autumn 1917', 'Sep 1917', [{ kicker: 'WEAKENED', title: 'Kerensky', sub: 'Lost army & city trust', tone: 'gold' }, { kicker: 'ARMED', title: 'Red Guards', sub: 'Kept rifles post-Kornilov', tone: 'red' }, { kicker: 'MAJORITY', title: 'Two Soviets', sub: 'Petrograd & Moscow won', tone: 'blue' }]),
    ],
    beats: [
      { label: '1. Unelected Cabinet', image: I('l02_b1_provisional_govt_cabinet.jpg'), caption: 'Russia’s Provisional Government cabinet in 1917.', sourceTag: 'DUAL POWER', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 0, text: 'Joy after the Tsar fell vanished quickly. <short pause> An unelected Provisional Government tried to run Russia while sharing Petrograd with a far stronger rival.' },
      { label: '2. Order No. 1', image: I('l02_b2_petrograd_soviet_meeting.jpg'), caption: 'Session of the Petrograd Soviet representing workers and soldiers.', sourceTag: 'MAR 1917', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 0, text: 'The Petrograd Soviet controlled railways, post offices, and garrison troops. <short pause> Its Order No. 1 told soldiers to obey ministers only when matching Soviet orders, crippling government authority.' },
      { label: '3. War & Land Delays', image: I('l02_src_b_kerensky_front.jpg'), caption: 'Le Miroir cover showing War Minister Kerensky inspecting troops, July 1917.', sourceTag: 'JUN 1917', sourceMeta: 'Le Miroir · Public Domain', graphicIdx: 0, text: 'Ministers insisted on war continuation to keep Allied loans from Britain and France. <short pause> Kerensky’s June offensive collapsed, troops deserted, and peasants seized estates rather than wait for land laws.' },
      { label: '4. Lenin’s April Theses', image: I('l03_b1_lenin_finland_station.jpg'), caption: 'Lenin in Stockholm in April 1917 returning from exile to Petrograd.', sourceTag: 'APR 1917', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 1, text: 'Germany sent Vladimir Lenin home in a sealed train. <short pause> His April Theses demanded All Power to the Soviets and summed up Russia’s desires in three unforgettable words: Peace, Bread, Land.' },
      { label: '5. July Days Setback', image: I('l03_b2_july_days_shooting.jpg'), caption: 'Crowds fleeing along Nevsky Prospekt during the July Days, 1917.', sourceTag: 'JUL 1917', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 2, text: 'Premature riots in the July Days nearly ruined the Bolsheviks. <short pause> Troops cleared streets, Kerensky banned Pravda, Trotsky was jailed, and Lenin fled disguised into Finland.' },
      { label: '6. Kornilov Arms Red Guards', image: I('l03_b3_red_guards_factory.jpg'), caption: 'Armed Red Guards of Petrograd’s Vulkan factory, October 1917.', sourceTag: 'AUG 1917', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 2, text: 'When General Kornilov marched on Petrograd in August, Kerensky panicked and armed Bolshevik Red Guards. <short pause> Rail workers stopped Kornilov without fighting, leaving surging Bolsheviks popular, armed, and dominating two Soviets.' },
      { label: '7. Compare Slogans vs War', image: I('l02_src_a_order_no1_soldiers.jpg'), caption: 'Armed workers stayed ready across Petrograd.', sourceTag: 'MOMENTUM', sourceMeta: 'Autumn 1917', graphicIdx: 2, text: 'Mensheviks and SRs stayed tied to unpopular ministers fighting a losing war. <short pause> Only Lenin offered a clean, urgent break from hunger and trenches.' },
      { label: '8. Why Bolsheviks Surged', image: I('l03_b1_lenin_finland_station.jpg'), caption: 'Three factors lifting Bolsheviks from exile to majority.', sourceTag: 'SYNTHESIS', sourceMeta: '1917', graphicIdx: 3, compareImages: [{ src: I('l02_src_b_kerensky_front.jpg'), label: 'WAR FAILURE', sub: 'June offensive flop', tone: 'gold' }, { src: I('l03_b1_lenin_finland_station.jpg'), label: 'APRIL THESES', sub: 'Peace, Bread, Land', tone: 'blue' }, { src: I('l03_b3_red_guards_factory.jpg'), label: 'KORNILOV', sub: 'Red Guards armed', tone: 'red' }], text: 'Weigh the mix. <short pause> War misery created the anger, Lenin gave the slogan, and Kornilov handed over the rifles.' },
      { label: '9. Ready to Seize Power', image: I('l02_b1_provisional_govt_cabinet.jpg'), caption: 'Petrograd awaited a second revolution.', sourceTag: 'VERDICT', sourceMeta: 'Oct 1917', graphicIdx: 4, text: 'With Kerensky humiliated and Red Guards still armed, the Provisional Government was hanging by a thread. <short pause> Lenin now pressed for an immediate takeover.' },
      { label: '10. Check Your Recall', image: I('l02_b1_provisional_govt_cabinet.jpg'), caption: 'Test Focus 2.1 with the Quick Check.', sourceTag: 'TAKEAWAY', sourceMeta: 'Focus 2.1', graphicIdx: 4, text: 'Remember Dual Power, April Theses, and Kornilov in sequence. <short pause> Complete the Quick Check now.' },
    ],
    quickCheck: [
      { q: 'What did Soviet Order No. 1 tell soldiers to do?', opts: ['Obey ministers only if Soviet agreed', 'March immediately on Berlin', 'Elect the Tsar back'], ans: 0, fb: 'Order No. 1 stripped the Provisional Government of real military command.' },
      { q: 'Which three-word slogan summed up Lenin’s April Theses?', opts: ['Work, Order, Faith', 'Peace, Bread, Land', 'Steel, Grain, Coal'], ans: 1, fb: 'It addressed soldiers, hungry towns, and landless peasants directly.' },
      { q: 'Who inadvertently armed the Bolshevik Red Guards in August 1917?', opts: ['Nicholas II', 'General Kornilov directly', 'Alexander Kerensky'], ans: 2, fb: 'Kerensky handed workers rifles to defend Petrograd against Kornilov.' },
    ],
  }),

  // L5 (F2 · Cast B)
  buildLesson({
    lessonId: 'lesson_5', num: '05', focusNum: 2,
    shortTitle: 'November 1917, Sovnarkom & Brest-Litovsk',
    takeaway: 'Trotsky’s MRC captured Petrograd in November 1917; Sovnarkom paired popular decrees with Cheka terror, closure of the Constituent Assembly, and the harsh Treaty of Brest-Litovsk.',
    cover: { title: 'How Did the Bolsheviks Seize and Hold Power (1917–18)?', hookLabel: 'Enquiry Hook', hookQuestion: 'Why did Lenin trade away Ukraine and shut down Russia’s elected assembly in months?', hookSub: 'Press Play to follow the Aurora, Sovnarkom decrees, Cheka, and Brest-Litovsk.', sourceLabel: 'Key Evidence', provenance: 'Russian cruiser Aurora—signal ship of November 1917 (Public Domain).', image: I('l04_b2_aurora_cruiser.jpg') },
    graphics: [
      gPair('Night Coup', '6–7 Nov 1917', { kicker: 'PLANNING', title: 'Trotsky’s MRC', sub: 'Bridges & banks **taken quietly**', tone: 'red' }, '→', { kicker: 'WINTER PALACE', title: 'Few Defenders', sub: 'Kerensky fled; **minimal blood**', tone: 'blue' }),
      gHeroActions('Two Weapons', 'Nov–Dec 1917', 'SOVNARKOM', 'Decrees + Terror', 'Hope and fear **side by side**', [{ label: 'POPULAR', title: 'Land & Peace', sub: 'Won rural **& worker relief**', tone: 'gold' }, { label: 'REPRESSIVE', title: 'Cheka Police', sub: 'Hunted rivals **under Dzerzhinsky**', tone: 'red' }]),
      gHeroBullets('One-Party Grip', 'Jan–Mar 1918', 'TWO SHOCKS', '1 Day', 'Constituent Assembly **locked shut**', 'red', ['SRs won **370 vs 175 seats**', 'Brest-Litovsk **lost 1/3 people**', 'Capital moved **to Moscow**']),
      gStrip3('Consolidation', '1917–18', [{ label: 'NOV 1917', title: 'MRC Seizure', sub: 'Key points taken fast', tone: 'blue' }, { label: 'DEC 1917', title: 'Decrees & Cheka', sub: 'Reward & repress', tone: 'gold' }, { label: 'MAR 1918', title: 'Brest-Litovsk', sub: 'Harsh peace for survival', tone: 'red' }]),
      gVerdict3('Spring 1918', 'Mar 1918', [{ kicker: 'DICTATORSHIP', title: 'No Free Votes', sub: 'Assembly forced closed', tone: 'red' }, { kicker: 'EXPENSIVE', title: 'Lost Ukraine', sub: 'Coal, grain & land gone', tone: 'gold' }, { kicker: 'CIVIL WAR', title: 'Rivals Gather', sub: 'Whites rose on borders', tone: 'blue' }]),
    ],
    beats: [
      { label: '1. Signal From the Neva', image: I('l04_b2_aurora_cruiser.jpg'), caption: 'Russian cruiser Aurora, whose blank shot signalled the palace assault.', sourceTag: 'NOV 1917', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 0, text: 'On the night of 6 November 1917, the cruiser Aurora fired a blank cannon shot. <short pause> Within hours, a handful of disciplined Red Guards toppled Russia’s government.' },
      { label: '2. Trotsky’s Precision Coup', image: I('l04_b3_winter_palace_aftermath.jpg'), caption: 'Defenders of the Winter Palace, November 1917.', sourceTag: '6–7 NOV 1917', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 0, text: 'Leon Trotsky’s Military Revolutionary Committee quietly seized bridges, stations, telephones, and banks overnight. <short pause> Kerensky fled in a borrowed car, leaving cadets and a women’s battalion almost alone defending the Winter Palace.' },
      { label: '3. Decrees & Cheka Terror', image: I('l04_src_b_decree_peace_land.jpg'), caption: 'Front-page Decree on Land published in Izvestia, November 1917.', sourceTag: 'NOV–DEC 1917', sourceMeta: 'Izvestia · Public Domain', graphicIdx: 1, text: 'Lenin’s new Sovnarkom cabinet issued immediate decrees on land, peace, and eight-hour shifts. <short pause> Simultaneously, Felix Dzerzhinsky launched the Cheka secret police to crush rivals and censor newspapers.' },
      { label: '4. Assembly Forced Closed', image: I('l05_b1_constituent_assembly_jan1918.jpg'), caption: 'Red Guard sailors who closed the Constituent Assembly, January 1918.', sourceTag: '18 JAN 1918', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 2, text: 'Free elections gave the Social Revolutionaries around 370 seats against just 175 for the Bolsheviks. <short pause> Refusing to hand over power, Lenin sent armed sailors to force the assembly’s closure after one day.' },
      { label: '5. Treaty of Brest-Litovsk', image: I('l05_b2_brest_litovsk_signing.jpg'), caption: 'German and Soviet delegates negotiating peace at Brest-Litovsk.', sourceTag: '3 MAR 1918', sourceMeta: 'Bundesarchiv · Public Domain', graphicIdx: 2, text: 'To keep his peace pledge, Lenin signed the brutal Treaty of Brest-Litovsk with Germany. <short pause> Russia surrendered a third of its population, a quarter of its farmland, and over half its industry.' },
      { label: '6. Capital Moves Inland', image: I('l05_src_a_brest_map_1918.png'), caption: '1918 map highlighting territories lost under Brest-Litovsk.', sourceTag: 'SPRING 1918', sourceMeta: 'Historical Map · Public Domain', graphicIdx: 2, text: 'Fearing German armies stood too close to Petrograd, Lenin moved Russia’s capital inland to Moscow’s walled Kremlin. <short pause> Outraged patriots, Liberals, and foreign Allies now prepared to fight.' },
      { label: '7. Protesting Lost Votes', image: I('l05_src_b_chernov_sr_poster.jpg'), caption: 'Nevsky Prospekt march supporting the Constituent Assembly, Jan 1918.', sourceTag: 'DISSENT', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 2, text: 'Not everyone welcomed Bolshevik rule. <short pause> Crowds marched peacefully for the elected assembly before troops broke them up—proving force backed Sovnarkom right from the start.' },
      { label: '8. Decrees Plus Force', image: I('l04_src_b_decree_peace_land.jpg'), caption: 'Three steps securing one-party Bolshevik rule.', sourceTag: 'SYNTHESIS', sourceMeta: '1917–1918', graphicIdx: 3, compareImages: [{ src: I('l04_src_b_decree_peace_land.jpg'), label: 'DECREES', sub: 'Land & peace', tone: 'gold' }, { src: I('l05_b1_constituent_assembly_jan1918.jpg'), label: 'CLOSURE', sub: 'Assembly locked', tone: 'red' }, { src: I('l05_src_a_brest_map_1918.png'), label: 'PEACE COST', sub: 'Ukraine lost', tone: 'blue' }], text: 'Measure survival clearly. <short pause> Popular decrees bought urgent tolerance, while Cheka terror and closure stopped democratic rivals replacing Lenin.' },
      { label: '9. Brink of Civil War', image: I('l04_b2_aurora_cruiser.jpg'), caption: 'Angry rivals gathered across Russia’s outer fringes.', sourceTag: 'VERDICT', sourceMeta: 'Spring 1918', graphicIdx: 4, text: 'Brest-Litovsk bought Lenin peace with Germany—but ignited brutal civil war across Russia itself. <short pause> Survival was about to demand merciless sacrifice.' },
      { label: '10. Check Your Recall', image: I('l04_b2_aurora_cruiser.jpg'), caption: 'Lock in Focus 2.2 with the Quick Check.', sourceTag: 'TAKEAWAY', sourceMeta: 'Focus 2.2', graphicIdx: 4, text: 'Remember MRC planning, Sovnarkom decrees, Cheka, and Brest-Litovsk. <short pause> Answer the Quick Check questions now.' },
    ],
    quickCheck: [
      { q: 'Who led the Military Revolutionary Committee planning November 1917?', opts: ['Leon Trotsky', 'Joseph Stalin', 'Alexander Kerensky'], ans: 0, fb: 'Trotsky planned the quiet overnight seizure of Petrograd.' },
      { q: 'Who led the new Cheka secret police?', opts: ['Sergei Kirov', 'Felix Dzerzhinsky', 'Nikolai Yezhov'], ans: 1, fb: 'Dzerzhinsky built the Cheka in December 1917 to hunt opponents.' },
      { q: 'How long did the Constituent Assembly meet before closure?', opts: ['Six months', 'One full year', 'Just one day'], ans: 2, fb: 'Armed sailors locked out SR-majority deputies on 18 January 1918.' },
    ],
  }),

  // L6 (F2 · Cast B · SOLEMN)
  buildLesson({
    lessonId: 'lesson_6', num: '06', focusNum: 2, solemn: true,
    shortTitle: 'Civil War, War Communism, Kronstadt & NEP',
    takeaway: 'United Reds defeated divided Whites via Trotsky’s Red Army and Red Terror—before devastating 1921 famine and Kronstadt pushed Lenin from War Communism to the NEP.',
    cover: { title: 'How Did the Reds Win the Civil War—and Why the NEP?', hookLabel: 'Enquiry Hook', hookQuestion: 'Why did Lenin survive brutal civil war, only to retreat halfway back to capitalism in 1921?', hookSub: 'Press Play to trace Trotsky’s train, famine, Kronstadt, and birth of the USSR.', sourceLabel: 'Key Evidence', provenance: 'Red Army parade in Kharkiv, 1920 (Public Domain).', image: I('cover_kt2_bolsheviks_1917_24.jpg') },
    graphics: [
      gPair('Reds vs Whites', '1918–1920', { kicker: 'UNITED REDS', title: 'Heartland Control', sub: 'Moscow, **factories & rail**', tone: 'red' }, 'vs', { kicker: 'DIVIDED WHITES', title: 'Scattered Generals', sub: 'Abused peasants **& foreign aid**', tone: 'blue' }),
      gHeroBullets('War Communism', '1918–1921', 'HARSH COST', '5 Million', 'Died in **1921 Volga famine**', 'red', ['Forced **grain requisitioning**', 'Factories **nationalised**', 'Peasants cut **planting sharply**']),
      gHeroActions('1921 Pivot', 'Mar 1921', 'KRONSTADT → NEP', 'Retreat', 'Loyal sailors shook Lenin', [{ label: 'MUTINY', title: 'Kronstadt', sub: 'Demanded **freer Soviets**', tone: 'red' }, { label: 'COMPROMISE', title: 'New Economic Policy', sub: 'Fixed tax **+ spare grain sales**', tone: 'gold' }]),
      gStrip3('1918–1924', '1918–24', [{ label: '1918–20', title: 'Victory', sub: 'Trotsky & Red Terror', tone: 'red' }, { label: '1921', title: 'Famine & Shock', sub: '5m dead; Kronstadt', tone: 'gold' }, { label: '1921–24', title: 'NEP & USSR', sub: 'Partial recovery; USSR 1922', tone: 'blue' }]),
      gVerdict3('1924 Verdict', 'Jan 1924', [{ kicker: 'SURVIVED', title: 'Red State', sub: 'USSR founded Dec 1922', tone: 'red' }, { kicker: 'ECONOMY', title: 'Partial Recovery', sub: 'Nepmen revived trade', tone: 'gold' }, { kicker: 'POLITICS', title: 'Tighter Grip', sub: 'Factions banned (1921)', tone: 'blue' }]),
    ],
    beats: [
      { label: '1. War for Survival', image: I('cover_kt2_bolsheviks_1917_24.jpg'), caption: 'Red Army troops parading in Kharkiv, 1920.', sourceTag: 'CIVIL WAR', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 0, text: 'Between 1918 and 1921, civil war tore Russia apart. <short pause> Reds versus Whites, peasant Greens, and foreign troops inflicted terrible suffering before one state emerged.' },
      { label: '2. Trotsky’s Armoured Train', image: I('l06_b2_trotsky_armoured_train.jpg'), caption: 'Armoured Civil War railway train bound for Tsaritsyn, 1919.', sourceTag: '1918–1920', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 0, text: 'United Reds held Moscow, Petrograd, factories, and railway hubs. <short pause> Leon Trotsky forged a five-million-strong Red Army from an armoured train, pairing ex-Tsarist officers with watchful commissars.' },
      { label: '3. Cheka Red Terror', image: I('l07_b1_cheka_lubyanka_1919.jpg'), caption: 'Early Cheka sentencing decree from the Red Terror period.', sourceTag: 'RED TERROR', sourceMeta: 'Archival Decree · Public Domain', graphicIdx: 0, text: 'After an attack wounded Lenin in August 1918, the Cheka unleashed the Red Terror. <short pause> Tens of thousands died without trial; local Bolsheviks shot the former Tsar and his family at Ekaterinburg.' },
      { label: '4. War Communism & Famine', image: I('l07_b2_war_communism_requisition.jpg'), caption: 'Patients during the 1921 Volga famine documented by Fridtjof Nansen.', sourceTag: '1921 FAMINE', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 1, text: 'War Communism seized factories and forced grain requisitioning from peasants. <short pause> Villagers stopped growing surplus food. Combined with drought, the 1921 Volga famine claimed roughly five million lives.' },
      { label: '5. Kronstadt Mutiny', image: I('l07_b3_kronstadt_ice_attack.jpg'), caption: 'Red Army assault across frozen Gulf of Finland ice, March 1921.', sourceTag: 'MAR 1921', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 2, text: 'In March 1921, loyal Kronstadt sailors demanded freer Soviets and an end to grain squads. <short pause> Trotsky crushed them across frozen ice, yet Lenin knew War Communism had failed.' },
      { label: '6. NEP & Birth of USSR', image: I('l08_b2_goelro_electrification.jpg'), caption: 'Early 1920s GOELRO electrification plan supporting recovery.', sourceTag: '1921–1924', sourceMeta: 'Archival Poster · Public Domain', graphicIdx: 2, text: 'Lenin’s New Economic Policy replaced requisitioning with a fixed tax and let Nepmen run small shops. <short pause> Markets brought partial recovery while factions stayed banned. The USSR formed in December 1922.' },
      { label: '7. Propaganda Divided Sides', image: I('l06_src_a_bolshevik_poster_vrangel.jpg'), caption: 'Dmitry Moor 1920 Red Army recruitment poster.', sourceTag: 'PROPAGANDA', sourceMeta: 'Poster · Public Domain', graphicIdx: 0, text: 'Bolshevik posters painted Whites as puppets of foreign invaders. <short pause> Divided White generals fighting apart never matched Red unity or supply lines.' },
      { label: '8. From Terror to Retreat', image: I('l06_b2_trotsky_armoured_train.jpg'), caption: 'Three decisive turns between 1918 and 1922.', sourceTag: 'SYNTHESIS', sourceMeta: '1918–1924', graphicIdx: 3, compareImages: [{ src: I('l06_b2_trotsky_armoured_train.jpg'), label: 'HEARTLAND', sub: 'Reds beat Whites', tone: 'red' }, { src: I('l07_b3_kronstadt_ice_attack.jpg'), label: 'KRONSTADT', sub: 'Loyalists rebelled', tone: 'gold' }, { src: I('l08_b2_goelro_electrification.jpg'), label: 'NEP', sub: 'Partial recovery', tone: 'blue' }], text: 'Weigh force against compromise. <short pause> Iron discipline won the Civil War, yet flexibility saved the economy afterwards.' },
      { label: '9. Lenin’s Death Looms', image: I('cover_kt2_bolsheviks_1917_24.jpg'), caption: 'Focus 2 closes as Lenin died in January 1924.', sourceTag: 'VERDICT', sourceMeta: 'Jan 1924', graphicIdx: 4, text: 'When Vladimir Lenin died in January 1924, Russia was recovering—but one party held every lever. <short pause> Now began the struggle to rule that dictatorship.' },
      { label: '10. Check Your Recall', image: I('cover_kt2_bolsheviks_1917_24.jpg'), caption: 'Complete the Quick Check for Focus 2.3.', sourceTag: 'TAKEAWAY', sourceMeta: 'Focus 2.3', graphicIdx: 4, text: 'You have finished Focus 2. <short pause> Test your memory on Whites, Kronstadt, and the NEP.' },
    ],
    quickCheck: [
      { q: 'Roughly how many people died in the 1921–22 Volga famine?', opts: ['Around five million', 'Under 50,000', 'Twenty-five million'], ans: 0, fb: 'Drought, war ruin, and grain requisitioning devastated the Volga.' },
      { q: 'Which mutiny shocked Lenin into abandoning War Communism?', opts: ['Potemkin mutiny', 'Kronstadt mutiny', 'Lena strike'], ans: 1, fb: 'Loyal sailors demanded freer Soviets in March 1921.' },
      { q: 'Who ran small private shops under Lenin’s NEP?', opts: ['Kulaks', 'Cossacks', 'Nepmen'], ans: 2, fb: 'Heavy industry, banks, and railways stayed strictly state-owned.' },
    ],
  }),

  // L7 (F3 · Cast A)
  buildLesson({
    lessonId: 'lesson_7', num: '07', focusNum: 3,
    shortTitle: 'Lenin’s Death & Stalin’s Triumph (1924–29)',
    takeaway: 'By suppressing Lenin’s Testament, controlling party jobs as General Secretary, and backing Socialism in One Country, Stalin outmanoeuvred Trotsky, Zinoviev, Kamenev, and Bukharin to dominate the Politburo.',
    cover: { title: 'How Did Stalin Beat Trotsky and Every Rival by 1929?', hookLabel: 'Enquiry Hook', hookQuestion: 'Why did a quiet bureaucrat defeat the Red Army hero who won the Civil War?', hookSub: 'Press Play to trace Lenin’s Testament, patronage, and divided Politburo rivals.', sourceLabel: 'Key Evidence', provenance: 'Stalin, Kamenev, and Tomsky carrying Lenin’s coffin, January 1924 (Public Domain).', image: I('l09_b1_lenin_funeral_1924.jpg') },
    graphics: [
      gPair('Two Rivals', '1924', { kicker: 'TROTSKY', title: 'Permanent Revolution', sub: 'Feared as **endless foreign war**', tone: 'blue' }, 'vs', { kicker: 'STALIN', title: 'Socialism in One Country', sub: 'Patriotic **hope & stability**', tone: 'red' }),
      gHeroBullets('Quiet Weapon', '1922–1927', 'GENERAL SECRETARY', 'Patronage', 'Controlled **hiring & Congress votes**', 'gold', ['Hid **Lenin’s Testament**', 'Lenin Enrolment **packed party**', 'Banned **factions (1921)**']),
      gHeroActions('Divide & Rule', '1925–1929', 'POLITBURO', '4 Rivals Out', 'One group crushed at a time', [{ label: '1925–27', title: 'Left Crushed', sub: 'Trotsky, **Zinoviev, Kamenev**', tone: 'red' }, { label: '1928–29', title: 'Right Out', sub: 'Bukharin **expelled over NEP**', tone: 'gold' }]),
      gStrip3('Climb to Top', '1924–29', [{ label: '1924', title: 'Funeral Trick', sub: 'Trotsky missed day', tone: 'gold' }, { label: '1925–27', title: 'Left Gone', sub: 'Faction ban used', tone: 'blue' }, { label: '1929', title: 'Sole Rule', sub: 'Trotsky exiled abroad', tone: 'red' }]),
      gVerdict3('1929 Verdict', 'Dec 1929', [{ kicker: 'MISTAKES', title: 'Underestimated', sub: 'Rivals hid Testament', tone: 'gold' }, { kicker: 'SKILL', title: 'Jobs & Slogans', sub: 'Votes beat brilliance', tone: 'red' }, { kicker: 'RESULT', title: 'Politburo Won', sub: 'Total power awaited', tone: 'blue' }]),
    ],
    beats: [
      { label: '1. Carrying Lenin’s Coffin', image: I('l09_b1_lenin_funeral_1924.jpg'), caption: 'Stalin (left), Kamenev, and Tomsky carrying Lenin’s coffin, January 1924.', sourceTag: 'JAN 1924', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 0, text: 'When Vladimir Lenin died in January 1924, everyone expected Leon Trotsky to lead the Soviet Union. <short pause> Instead, Joseph Stalin stood front and centre while Trotsky missed the funeral.' },
      { label: '2. Lenin’s Hidden Warning', image: I('l09_src_a_stalin_lenin_gorki.jpg'), caption: 'Stalin sitting beside Lenin at Gorki, September 1922.', sourceTag: 'TESTAMENT', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 1, text: 'Lenin’s private Testament warned comrades to remove Stalin from power. <short pause> Because it criticised Trotsky, Zinoviev, Kamenev, and Bukharin too, rivals agreed to keep the letter secret.' },
      { label: '3. General Secretary Power', image: I('ki_stalin.jpg'), caption: 'Portrait drawing of Stalin as General Secretary, May 1922.', sourceTag: 'PATRONAGE', sourceMeta: 'Isaak/Andreev Drawing · Public Domain', graphicIdx: 1, text: 'Mocked as a dull clerk, Stalin quietly controlled hiring, promotions, and party files as General Secretary. <short pause> The Lenin Enrolment filled congresses with grateful young workers who voted Stalin every time.' },
      { label: '4. Clash of Slogans', image: I('l09_b3_trotsky_opposition_1927.jpg'), caption: 'Leon Trotsky greeting troops with Mikhail Kalinin.', sourceTag: '1924–1927', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 0, text: 'Exhausted Soviets feared Trotsky’s Permanent Revolution meant endless foreign wars. <short pause> Stalin’s Socialism in One Country promised proud stability building socialism safely inside the USSR.' },
      { label: '5. Isolating the Left', image: I('l09_b2_politburo_rivals_1920s.jpg'), caption: 'Top Soviet leaders gathered in Moscow, November 1925.', sourceTag: '1925–1927', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 2, text: 'Teaming with Zinoviev and Kamenev, Stalin pushed Trotsky out as War Commissar in 1925. <short pause> Then he switched sides to Bukharin, outmanoeuvring all three Left rivals under Lenin’s faction ban.' },
      { label: '6. Crushing Bukharin', image: I('ki_bukharin.jpg'), caption: 'Portrait drawing of Nikolai Bukharin by Isaak Brodsky, 1920.', sourceTag: '1928–1929', sourceMeta: 'Archival Drawing · Public Domain', graphicIdx: 2, text: 'In 1928, grain crises let Stalin dump the NEP and attack Bukharin’s Right wing. <short pause> By December 1929, Trotsky was exiled and Stalin stood unchallenged to dominate the Politburo.' },
      { label: '7. Votes Over Oratory', image: I('l09_src_a_stalin_lenin_gorki.jpg'), caption: 'Images like Gorki cemented Stalin as Lenin’s loyal heir.', sourceTag: 'IMAGE', sourceMeta: '1924–1929', graphicIdx: 1, text: 'Trotsky gave brilliant speeches; Stalin built loyal committees. <short pause> Inside a one-party dictatorship, controlling appointments beat fame every single time.' },
      { label: '8. Step-by-Step Knockout', image: I('l09_b3_trotsky_opposition_1927.jpg'), caption: 'Three moves handing Stalin absolute leadership.', sourceTag: 'SYNTHESIS', sourceMeta: '1924–1929', graphicIdx: 3, compareImages: [{ src: I('l09_src_a_stalin_lenin_gorki.jpg'), label: 'TESTAMENT', sub: 'Warning kept secret', tone: 'gold' }, { src: I('l09_b3_trotsky_opposition_1927.jpg'), label: 'IDEOLOGY', sub: 'One Country won', tone: 'blue' }, { src: I('l09_b2_politburo_rivals_1920s.jpg'), label: 'ALLIANCES', sub: 'Rivals split & fell', tone: 'red' }], text: 'Weigh both sides. <short pause> Rivals underestimated him fatally—yet Stalin’s patience, patronage, and timing turned every mistake into absolute power.' },
      { label: '9. Sole Ruler by 1929', image: I('l09_b1_lenin_funeral_1924.jpg'), caption: 'The stage was set for collectivisation and terror.', sourceTag: 'VERDICT', sourceMeta: 'Dec 1929', graphicIdx: 4, text: 'In five short years, every Lenin-era competitor was sidelined or exiled. <short pause> Soon Stalin turned absolute power against the Soviet people themselves.' },
      { label: '10. Check Your Recall', image: I('l09_b1_lenin_funeral_1924.jpg'), caption: 'Try the Focus 3.1 Quick Check.', sourceTag: 'TAKEAWAY', sourceMeta: 'Focus 3.1', graphicIdx: 4, text: 'Lock in Testament, General Secretary, and Socialism in One Country. <short pause> Answer the Quick Check now.' },
    ],
    quickCheck: [
      { q: 'Which party job gave Stalin control over promotions and votes?', opts: ['General Secretary', 'War Commissar', 'Foreign Minister'], ans: 0, fb: 'Appointed in 1922, Stalin packed congresses with loyal officials.' },
      { q: 'What slogan defeated Trotsky’s Permanent Revolution?', opts: ['Peace, Bread, Land', 'Socialism in One Country', 'Back to the NEP'], ans: 1, fb: 'Tired citizens preferred stability inside Soviet borders.' },
      { q: 'Which leader defended the NEP before Stalin ousted him in 1929?', opts: ['Sergei Kirov', 'Lev Kamenev', 'Nikolai Bukharin'], ans: 2, fb: 'Stalin switched away from the NEP once Left rivals were defeated.' },
    ],
  }),

  // L8 (F3 · Cast A · SOLEMN)
  buildLesson({
    lessonId: 'lesson_8', num: '08', focusNum: 3, solemn: true,
    shortTitle: 'Great Purges, Show Trials, NKVD & Gulags',
    takeaway: 'After Kirov’s 1934 murder, Stalin’s Great Purges removed Old Bolsheviks in Show Trials, shattered Red Army leadership, unleashed Yezhov’s NKVD mass executions, and filled Arctic Gulags.',
    cover: { title: 'How Did Stalin’s Great Purges Silence the USSR?', hookLabel: 'Enquiry Hook', hookQuestion: 'Why did Stalin execute Lenin’s comrades, his own generals, and over 700,000 citizens?', hookSub: 'Press Play to examine Show Trials, NKVD quotas, and Siberian Gulag maps.', sourceLabel: 'Key Evidence', provenance: 'Molotov, Stalin, and Voroshilov, June 1937—peak terror era (Public Domain).', image: I('cover_kt3_stalin_dictatorship.jpg') },
    graphics: [
      gPair('Peak Terror', '1934–1939', { kicker: 'SPARK', title: 'Kirov Murdered', sub: '1 Dec 1934 **pretext for purges**', tone: 'gold' }, '→', { kicker: '1937–38', title: 'NKVD Quotas', sub: '700,000+ **mass executions**', tone: 'red' }),
      gHeroBullets('Old Bolsheviks', '1936–1938', 'SHOW TRIALS', '3 Trials', 'Removal of **Lenin’s comrades**', 'red', ['Zinoviev, **Kamenev, Bukharin**', 'Torture & **family threats**', 'Blamed fake **“wreckers”**']),
      gHeroActions('Army & Gulag', '1937–1939', 'TWO TARGETS', '35,000', 'Red Army officers **purged**', [{ label: 'MILITARY', title: '3 of 5 Marshals', sub: 'Tukhachevsky **shot in 1937**', tone: 'red' }, { label: 'SIBERIA', title: 'Gulag System', sub: 'Forced toil **in Arctic frost**', tone: 'blue' }]),
      gStrip3('Terror Web', '1934–39', [{ label: '1936–38', title: 'Show Trials', sub: 'Old rivals erased', tone: 'gold' }, { label: '1937–38', title: 'NKVD Quotas', sub: '700k+ executed', tone: 'red' }, { label: '1930–41', title: 'Gulags', sub: 'Mines, timber & canals', tone: 'blue' }]),
      gVerdict3('1939 Verdict', '1939', [{ kicker: 'STALIN SAFE', title: 'Total Silence', sub: 'Zero open dissent left', tone: 'red' }, { kicker: 'ARMY WEAK', title: 'Huge Risk', sub: 'Veterans gone pre-1941', tone: 'gold' }, { kicker: 'HUMAN COST', title: 'Immense Grief', sub: 'Families torn apart', tone: 'blue' }]),
    ],
    beats: [
      { label: '1. Age of Terror', image: I('cover_kt3_stalin_dictatorship.jpg'), caption: 'Molotov, Stalin, and Voroshilov in June 1937 during peak terror.', sourceTag: '1934–1939', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 0, text: 'Between 1936 and 1938, suspicion poisoned every Soviet kitchen and factory. <short pause> Nobody felt safe from the midnight knock on the door.' },
      { label: '2. Kirov’s Murder', image: I('l10_b1_kirov_funeral_1934.jpg'), caption: 'Leningrad party leadership—Kirov’s 1934 murder triggered mass terror.', sourceTag: 'DEC 1934', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 0, text: 'In December 1934, popular Leningrad leader Sergei Kirov was shot dead. <short pause> Stalin instantly blamed a Trotskyite plot and passed emergency laws for swift arrests and executions without appeal.' },
      { label: '3. Show Trials & Sentences', image: I('l10_b2_moscow_show_trials_1936.jpg'), caption: 'NKVD troika death sentence protocol, November 1937.', sourceTag: '1936–1938', sourceMeta: 'Archival Document · Public Domain', graphicIdx: 1, text: 'Three Moscow Show Trials forced the removal of Old Bolsheviks including Zinoviev, Kamenev, and Bukharin. <short pause> Broken by beatings and family threats, innocent veterans confessed to false plots before execution.' },
      { label: '4. Purge of the Red Army', image: I('l10_scene_tukhachevsky_1930s.jpg'), caption: 'First five Soviet Marshals, 1935—three were later executed.', sourceTag: '1937–1938', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 2, text: 'Fearing a coup, Stalin purged Marshal Tukhachevsky and roughly 35,000 officers. <short pause> Three of five Marshals died, stripping the Red Army of skilled leaders before war struck in 1941.' },
      { label: '5. Yezhov & Erased History', image: I('l10_src_a_yezhov_erased_before.jpg'), caption: 'Unedited Volga Dam photo of Stalin and NKVD chief Nikolai Yezhov, 1937.', sourceTag: 'NKVD · 1937', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 0, text: 'Under Nikolai Yezhov, NKVD arrest quotas triggered mass executions shooting over 700,000 people in two years. <short pause> Stalin then scapegoated Yezhov, shot him, and airbrushed him out of official photographs.' },
      { label: '6. Siberian Gulag Map', image: I('l10_b3_gulag_work_camp.jpg'), caption: 'Layout map of Butugychag Gulag forced-labour camp in Magadan, Siberia.', sourceTag: 'GULAG SYSTEM', sourceMeta: 'Camp Map · CC BY-SA 4.0', graphicIdx: 2, text: 'Millions who survived execution vanished into Siberian Gulags like Butugychag. <short pause> Freezing cold, starvation soup, and crude picks turned gold mines, timber yards, and canals into slow death sentences.' },
      { label: '7. Silence Across Cities', image: A('cie_russia_era_3_stalin_plans_terror_1928_1941.svg'), caption: 'Map of Gulag networks across Siberia and northern Russia.', sourceTag: 'SCALE', sourceMeta: 'HistoryStep Cartography', graphicIdx: 3, text: 'Terrified families kept packed suitcases beside front doors and burned old letters. <short pause> One careless joke could send a neighbour away for twenty years.' },
      { label: '8. Power Bought in Fear', image: I('l10_b2_moscow_show_trials_1936.jpg'), caption: 'Three overlapping mechanisms of the Great Purges.', sourceTag: 'SYNTHESIS', sourceMeta: '1934–1939', graphicIdx: 3, compareImages: [{ src: I('l10_b2_moscow_show_trials_1936.jpg'), label: 'TRIALS', sub: 'Old Bolsheviks removed', tone: 'gold' }, { src: I('l10_scene_tukhachevsky_1930s.jpg'), label: 'ARMY PURGE', sub: '35k officers lost', tone: 'red' }, { src: I('l10_b3_gulag_work_camp.jpg'), label: 'GULAGS', sub: 'Forced Arctic labour', tone: 'blue' }], text: 'Weigh the paradox. <short pause> Terror made Stalin personally untouchable, yet severely weakened Soviet defence and expertise.' },
      { label: '9. Devastating Cost', image: I('cover_kt3_stalin_dictatorship.jpg'), caption: 'Total silence hid deep national vulnerability.', sourceTag: 'VERDICT', sourceMeta: '1939', graphicIdx: 4, text: 'By 1939, every rival voice had vanished. <short pause> The country stood utterly obedient—and dangerously stripped of experienced commanders.' },
      { label: '10. Check Your Recall', image: I('cover_kt3_stalin_dictatorship.jpg'), caption: 'Test Focus 3.2 carefully.', sourceTag: 'TAKEAWAY', sourceMeta: 'Focus 3.2', graphicIdx: 4, text: 'Remember Kirov, Show Trials, Tukhachevsky, Yezhov, and Gulags. <short pause> Complete the Quick Check now.' },
    ],
    quickCheck: [
      { q: 'Whose December 1934 murder sparked the Great Purges?', opts: ['Sergei Kirov', 'Leon Trotsky', 'Alexei Stakhanov'], ans: 0, fb: 'Kirov’s death gave Stalin the pretext for emergency terror laws.' },
      { q: 'Who led the NKVD during the peak 1937–38 mass executions?', opts: ['Felix Dzerzhinsky', 'Nikolai Yezhov', 'Sergei Witte'], ans: 1, fb: 'Over 700,000 were shot under Yezhov’s quotas before Stalin executed him too.' },
      { q: 'What was the network of Siberian forced-labour camps called?', opts: ['The Mir', 'The Kolkhoz', 'The Gulag'], ans: 2, fb: 'Camps spread across freezing Siberia and the far north.' },
    ],
  }),

  // L9 (F3 · Cast A)
  buildLesson({
    lessonId: 'lesson_9', num: '09', focusNum: 3,
    shortTitle: 'Propaganda, Youth & 1936 Constitution',
    takeaway: 'Stalin balanced terror with a godlike Cult of Personality, Socialist Realism, Young Pioneers, anti-religious drives, and a 1936 Constitution staging democratic promises versus one-party dictatorship.',
    cover: { title: 'How Did Stalin Control Minds, Youth & Culture?', hookLabel: 'Enquiry Hook', hookQuestion: 'Why did a ruthless dictator write a glowing 1936 Constitution full of fake freedoms?', hookSub: 'Press Play to inspect parades, censored art, blown-up cathedrals, and youth camps.', sourceLabel: 'Key Evidence', provenance: 'Women marching in the 1939 May Day parade, Red Square (Public Domain).', image: I('l11_b1_cult_of_stalin_parade.jpg') },
    graphics: [
      gPair('Two Faces', '1929–1941', { kicker: 'ON PAPER', title: '1936 Constitution', sub: 'Free speech **& secret ballots**', tone: 'blue' }, 'vs', { kicker: 'REALITY', title: 'One-Party Rule', sub: 'NKVD terror **& zero choice**', tone: 'red' }),
      gHeroBullets('Cult & Art', '1932–1941', 'SOCIALIST REALISM', 'Glavlit', 'Optimistic art **& erased photos**', 'gold', ['Stalin as **“Father of Nations”**', 'Textbooks shrank **Trotsky’s role**', 'Shostakovich worked **in fear**']),
      gHeroActions('Youth & Faith', '1929–1941', 'SHAPING MINDS', '80%+', 'Literacy climbed **across USSR**', [{ label: 'YOUTH', title: 'Pioneers & Komsomol', sub: 'Fun camps **+ party loyalty**', tone: 'blue' }, { label: 'RELIGION', title: 'Churches Smashed', sub: 'Half still kept **private faith**', tone: 'red' }]),
      gStrip3('Total Control', '1929–41', [{ label: 'PROPAGANDA', title: 'Cult of Stalin', sub: 'May Day & films', tone: 'gold' }, { label: 'YOUTH', title: 'Pioneers', sub: 'Schools & Komsomol', tone: 'blue' }, { label: 'ILLUSION', title: '1936 Charter', sub: 'Masked dictatorship', tone: 'red' }]),
      gVerdict3('1941 Verdict', '1941', [{ kicker: 'WINNING YOUTH', title: 'Real Pride', sub: 'Literacy & clubs worked', tone: 'blue' }, { kicker: 'LIMITS', title: '1937 Census', sub: 'Faith endured privately', tone: 'gold' }, { kicker: 'BACKBONE', title: 'Terror Stayed', sub: 'Censorship backed force', tone: 'red' }]),
    ],
    beats: [
      { label: '1. May Day Spectacle', image: I('l11_b1_cult_of_stalin_parade.jpg'), caption: '1939 May Day parade on Red Square, Moscow.', sourceTag: 'PROPAGANDA', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 0, text: 'Terror alone never built Stalin’s state. <short pause> Parades, posters, and films flooded daily life with a dazzling cult of personality.' },
      { label: '2. Cult & Rewriting History', image: I('l10_src_b_yezhov_erased_after.jpg'), caption: 'Supreme Soviet delegates celebrating unanimously in 1938.', sourceTag: 'CULT OF STALIN', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 1, text: 'Cities like Stalingrad bore Stalin’s name, and nobody dared stop clapping first. <short pause> Censors rewrote textbooks to shrink Trotsky while praising Stalin as Lenin’s wise partner.' },
      { label: '3. Socialist Realism', image: I('l11_b2_worker_kolkhoz_woman_1937.jpg'), caption: 'Vera Mukhina’s 1937 sculpture Worker and Kolkhoz Woman in Moscow.', sourceTag: 'CULTURE', sourceMeta: 'CC BY-SA 4.0', graphicIdx: 1, text: 'Glavlit censored every book, play, and song. <short pause> Mandatory Socialist Realism celebrated smiling peasants and steel heroes, keeping artists like Shostakovich and Akhmatova in constant fear.' },
      { label: '4. Schools & Young Pioneers', image: I('l12_b1_soviet_schoolroom_1930s.jpg'), caption: 'Children inside a Kazakh schoolroom in 1934.', sourceTag: 'YOUTH · 1934', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 2, text: 'Strict schools pushed literacy past eighty per cent across the USSR. <short pause> Outside class, Young Pioneers aged ten to fifteen and Komsomol teens blended fun camps with Stalinist loyalty.' },
      { label: '5. Attack on Religion', image: I('l11_b3_cathedral_christ_saviour_demolished.jpg'), caption: 'Demolition of Moscow’s Cathedral of Christ the Saviour, 5 December 1931.', sourceTag: 'DEC 1931', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 2, text: 'Militants closed churches, mosques, and synagogues, dynamiting Moscow’s huge Cathedral of Christ the Saviour in 1931. <short pause> Yet over half of citizens bravely declared religious faith in the 1937 census.' },
      { label: '6. Paper Democracy (1936)', image: I('l11_src_b_palace_of_soviets_plan.jpg'), caption: 'Grand plan for the unbuilt Palace of the Soviets.', sourceTag: '1936 CHARTER', sourceMeta: 'Architectural Plan · Public Domain', graphicIdx: 0, text: 'The 1936 Soviet Constitution promised free speech and secret ballots—democratic promises versus one-party dictatorship. <short pause> Only Communist candidates could stand, reassuring foreigners while NKVD arrests peaked.' },
      { label: '7. Warm Father Image', image: I('l12_src_a_stalin_children_mamlakat.jpg'), caption: 'Staged 1935 photograph of Stalin with his daughter Svetlana.', sourceTag: 'IMAGE', sourceMeta: 'Official Photo · Public Domain', graphicIdx: 1, text: 'Official photos softened Stalin into a kindly father hugging children. <short pause> That warm image helped win trust even while terror raged silently behind closed doors.' },
      { label: '8. Persuasion vs Fear', image: I('l12_b1_soviet_schoolroom_1930s.jpg'), caption: 'Three tools shaping hearts and silence.', sourceTag: 'SYNTHESIS', sourceMeta: '1929–1941', graphicIdx: 3, compareImages: [{ src: I('l12_b1_soviet_schoolroom_1930s.jpg'), label: 'SCHOOLS', sub: '80%+ literacy', tone: 'blue' }, { src: I('l11_b3_cathedral_christ_saviour_demolished.jpg'), label: 'ANTI-FAITH', sub: 'Churches smashed', tone: 'gold' }, { src: I('l11_src_b_palace_of_soviets_plan.jpg'), label: '1936 CHARTER', sub: 'Masked terror', tone: 'red' }], text: 'Balance persuasion and fear. <short pause> Schools and youth clubs built real pride, yet Glavlit and NKVD kept silent obedience absolute.' },
      { label: '9. Illusion Unmasked', image: I('l11_b1_cult_of_stalin_parade.jpg'), caption: 'Focus 3 closes with total control over minds and politics.', sourceTag: 'VERDICT', sourceMeta: '1941', graphicIdx: 4, text: 'Stalin never relied on terror alone. <short pause> Next, see how his economic gamble shattered the Soviet countryside.' },
      { label: '10. Check Your Recall', image: I('l11_b1_cult_of_stalin_parade.jpg'), caption: 'Complete the Focus 3.3 Quick Check.', sourceTag: 'TAKEAWAY', sourceMeta: 'Focus 3.3', graphicIdx: 4, text: 'Keep Socialist Realism, Pioneers, and the 1936 Constitution clear. <short pause> Try the Quick Check now.' },
    ],
    quickCheck: [
      { q: 'What compulsory style forced optimistic Soviet art?', opts: ['Socialist Realism', 'Abstract Modernism', 'Impressionism'], ans: 0, fb: 'Dark truth was banned by Glavlit censors.' },
      { q: 'Which famous Moscow cathedral was dynamited in December 1931?', opts: ['St Basil’s Cathedral', 'Cathedral of Christ the Saviour', 'Winter Palace Chapel'], ans: 1, fb: 'Stalin planned a giant Palace of the Soviets on its site.' },
      { q: 'Why were 1936 Constitution elections fake?', opts: ['No paper existed', 'Women could not vote', 'Only Communist candidates stood'], ans: 2, fb: 'Voters had zero choice against one-party dictatorship.' },
    ],
  }),

  // L10 (F4 · Cast B · SOLEMN)
  buildLesson({
    lessonId: 'lesson_10', num: '10', focusNum: 4, solemn: true,
    shortTitle: 'Collectivisation, Dekulakisation & Holodomor',
    takeaway: 'Grain crises drove Stalin to force kolkhoz farms, deport kulaks, and trigger catastrophic man-made famine across Ukraine (Holodomor), Kazakhstan, and southern Russia.',
    cover: { title: 'What Was the Human Cost of Collectivisation?', hookLabel: 'Enquiry Hook', hookQuestion: 'Why did millions starve in the USSR’s richest farmland during 1932–33?', hookSub: 'Press Play to understand dekulakisation, lost livestock, and the Holodomor.', sourceLabel: 'Key Evidence', provenance: 'Crowds during the 1932 Ukraine famine (Public Domain).', image: I('l15_b3_torgsin_bread_queue_1930s.jpg') },
    graphics: [
      gPair('Stalin’s Gamble', '1928–1934', { kicker: 'AIM', title: 'Grain & Machinery', sub: 'Feed cities **& buy tractors**', tone: 'gold' }, '→', { kicker: 'RESULT', title: 'Man-Made Famine', sub: '4–7 million **died (1932–33)**', tone: 'red' }),
      gHeroBullets('Dekulakisation', '1929–1931', 'RURAL WAR', 'Siberia', 'Skilled farmers **evicted or shot**', 'red', ['Even 2 cows **marked “kulak”**', 'Deported on **cattle trains**', 'Nearly half **livestock destroyed**']),
      gHeroActions('1932–33 Famine', '1932–1933', 'THREE REGIONS', 'Catastrophe', 'Relentless grain quotas', [{ label: 'UKRAINE', title: 'Holodomor', sub: 'Borders sealed; **seed grain taken**', tone: 'red' }, { label: 'KAZAKHSTAN', title: 'Over 1/3 Lost', sub: 'Nomadic herds **wiped out**', tone: 'gold' }]),
      gStrip3('Rural Tragedy', '1928–39', [{ label: '1929–30', title: 'Dekulakisation', sub: 'Farmers removed', tone: 'gold' }, { label: '1930–32', title: 'Resistance', sub: 'Herds slaughtered', tone: 'blue' }, { label: '1932–33', title: 'Holodomor', sub: 'Millions starved', tone: 'red' }]),
      gVerdict3('1939 Verdict', '1939', [{ kicker: 'STATE WON', title: '95%+ Kolkhoz', sub: 'Grain exports doubled', tone: 'blue' }, { kicker: 'FARM FAILURE', title: 'Low Yields', sub: 'Beat 1913 late 1930s', tone: 'gold' }, { kicker: 'TRAGEDY', title: 'Huge Loss', sub: 'Unforgiving human cost', tone: 'red' }]),
    ],
    beats: [
      { label: '1. Hunger Amid Harvests', image: I('l15_b3_torgsin_bread_queue_1930s.jpg'), caption: 'Crowds gathered during the devastating 1932 Ukraine famine.', sourceTag: '1932–1933', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 0, text: 'Between 1929 and 1933, Stalin shattered centuries of village farming. <short pause> What posters hailed as progress brought catastrophic famine across Ukraine and Kazakhstan.' },
      { label: '2. Why Collectivise?', image: I('l13_b1_kolkhoz_tractors_1930s.jpg'), caption: 'The First Tractor (1929)—official art promising collective plenty.', sourceTag: '1928–1929', sourceMeta: 'Painting · Public Domain', graphicIdx: 0, text: 'After 1927–28 grain crises, Stalin needed food for growing cities and exports to buy foreign machinery. <short pause> He merged tiny family plots into giant state-run kolkhoz collective farms.' },
      { label: '3. Dekulakisation Raids', image: I('l13_b2_dekulakisation_1930.jpg'), caption: 'Evicted peasant family in the Donetsk region, early 1930s.', sourceTag: '1929–1931', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 1, text: 'Vowing to destroy kulaks as a class, armed squads and OGPU police seized land and homes. <short pause> Millions labelled kulaks were shot, jailed, or sent on freezing cattle trains to Siberia.' },
      { label: '4. Resistance & Lost Herds', image: I('l14_src_a_stalingrad_tractor_1930.jpg'), caption: 'Children of deported peasant families in northern Russia, 1930.', sourceTag: 'RESISTANCE', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 1, text: 'Women bravely led bab’i bunty protests against forced kolkhozes. <short pause> Rather than hand animals over, desperate families destroyed livestock—nearly halving Soviet cattle and horses by 1933.' },
      { label: '5. Holodomor in Ukraine', image: I('l13_b3_holodomor_kharkiv_1933.jpg'), caption: 'Starving victims in Kharkiv, Ukraine, 1933—the Holodomor.', sourceTag: 'HOLODOMOR · 1933', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 2, text: 'Even after chaos cut harvests, Stalin refused to lower quotas. <short pause> Armed brigades seized seed grain while guards sealed Ukrainian borders. Roughly four to seven million died across Ukraine, Kazakhstan, and southern Russia.' },
      { label: '6. Control Over Grain', image: A('cie_russia_era_3_stalin_plans_terror_1928_1941.svg'), caption: 'Map marking collectivisation famine zones and deportation routes.', sourceTag: '1934–1939', sourceMeta: 'HistoryStep Cartography', graphicIdx: 4, text: 'By 1939, over 95 per cent of farmland lay inside kolkhozes and state grain doubled. <short pause> Yet harvests stayed below 1913 levels for years—bought directly with immense human suffering.' },
      { label: '7. Propaganda vs Reality', image: I('l13_src_b_kolkhoz_poster_1930s.jpg'), caption: 'Ukrainian collectivisation poster attacking priests and kulaks.', sourceTag: 'PROPAGANDA', sourceMeta: 'Poster · Public Domain', graphicIdx: 1, text: 'Posters turned villagers against neighbours, blaming kulaks for every shortage. <short pause> In truth, ruthless Moscow quotas drove the tragedy.' },
      { label: '8. Balance Sheet of 1933', image: I('l13_b1_kolkhoz_tractors_1930s.jpg'), caption: 'Three stages from grain crisis to catastrophic famine.', sourceTag: 'SYNTHESIS', sourceMeta: '1928–1934', graphicIdx: 3, compareImages: [{ src: I('l13_b1_kolkhoz_tractors_1930s.jpg'), label: 'AIM', sub: 'Tractors & grain', tone: 'gold' }, { src: I('l13_b2_dekulakisation_1930.jpg'), label: 'DEKULAKISATION', sub: 'Farmers deported', tone: 'blue' }, { src: I('l13_b3_holodomor_kharkiv_1933.jpg'), label: 'HOLODOMOR', sub: 'Millions starved', tone: 'red' }], text: 'Keep both truths firmly in view. <short pause> Moscow gained control and grain exports, while millions paid with their lives.' },
      { label: '9. Paying for Steel', image: I('l15_b3_torgsin_bread_queue_1930s.jpg'), caption: 'Exported grain paid straight for Five-Year Plan factories.', sourceTag: 'VERDICT', sourceMeta: '1934', graphicIdx: 4, text: 'Grain squeezed from starving villages financed foreign machines for Soviet steelworks. <short pause> Next, inspect Stalin’s Five-Year Plans themselves.' },
      { label: '10. Check Your Recall', image: I('l15_b3_torgsin_bread_queue_1930s.jpg'), caption: 'Complete the Quick Check for Focus 4.1.', sourceTag: 'TAKEAWAY', sourceMeta: 'Focus 4.1', graphicIdx: 4, text: 'Honour the human facts accurately in every exam paragraph. <short pause> Try the Quick Check now.' },
    ],
    quickCheck: [
      { q: 'What name remembers the catastrophic 1932–33 famine in Ukraine?', opts: ['The Holodomor', 'The Great Retreat', 'War Communism'], ans: 0, fb: 'Armed brigades took even seed grain while borders stayed sealed.' },
      { q: 'Which Central Asian republic lost over one-third of its population?', opts: ['Latvia', 'Kazakhstan', 'Finland'], ans: 1, fb: 'Forced settlement wiped out nomadic herds across the steppe.' },
      { q: 'What share of Soviet farmland was collectivised by 1939?', opts: ['20 per cent', '50 per cent', 'Over 95 per cent'], ans: 2, fb: 'Independent peasant farming was permanently crushed.' },
    ],
  }),

  // L11 (F4 · Cast B)
  buildLesson({
    lessonId: 'lesson_11', num: '11', focusNum: 4,
    shortTitle: 'Five-Year Plans & Magnitogorsk (1928–41)',
    takeaway: 'Gosplan’s Five-Year Plans multiplied coal, steel, oil, and Ural defence giants like Magnitogorsk—paired with shoddy goods, Belomor Canal deaths, and harsh worker quotas.',
    cover: { title: 'How Successful Were Stalin’s Five-Year Plans?', hookLabel: 'Enquiry Hook', hookQuestion: 'How did the USSR build giant dams and steel cities in ten years—and at what hidden price?', hookSub: 'Press Play to inspect Magnitogorsk, Dnieproges, Belomor, and Stakhanov.', sourceLabel: 'Key Evidence', provenance: 'Water turbine construction at Dnieproges dam, 1932 (Public Domain).', image: I('cover_kt4_economy_society.jpg') },
    graphics: [
      gPair('Output Surge', '1928–1940', { kicker: 'HEAVY INDUSTRY', title: 'Coal & Steel Boom', sub: 'Coal **35→166m tonnes**', tone: 'blue' }, 'vs', { kicker: 'HIDDEN COST', title: 'Waste & Terror', sub: 'Shoddy goods **& Gulag toil**', tone: 'red' }),
      gHeroBullets('Showpieces', '1929–1937', 'GOSPLAN GIANTS', 'Ural Fortress', 'Built far from **foreign borders**', 'gold', ['**Magnitogorsk** steel city', '**Dnieproges** power dam', 'Turksib **railway link**']),
      gHeroActions('Human Pressure', '1931–1936', 'TWO DRIVERS', '102t Shift', 'Stakhanov **staged record**', [{ label: 'FORCED LABOUR', title: 'Belomor Canal', sub: 'Too shallow **for big ships**', tone: 'red' }, { label: 'PROPAGANDA', title: 'Stakhanovites', sub: 'Target hikes **angered peers**', tone: 'gold' }]),
      gStrip3('Plans Balance', '1928–41', [{ label: 'OUTPUT', title: 'Giant Growth', sub: 'Steel topped 18m t', tone: 'blue' }, { label: 'QUALITY', title: 'Shoddy Goods', sub: 'Chased raw weight', tone: 'gold' }, { label: 'COST', title: 'Hardship', sub: 'Belomor & low pay', tone: 'red' }]),
      gVerdict3('1941 Verdict', '1941', [{ kicker: 'DEFENCE', title: 'Ready for War', sub: 'Ural plants saved USSR', tone: 'blue' }, { kicker: 'WASTE', title: 'Fake Records', sub: 'Scared bosses lied', tone: 'gold' }, { kicker: 'PRICE', title: 'Severe Cost', sub: 'Missing shoes & lives', tone: 'red' }]),
    ],
    beats: [
      { label: '1. Dnieproges Power', image: I('cover_kt4_economy_society.jpg'), caption: 'Water turbine construction at Dnieproges hydroelectric dam, 1932.', sourceTag: 'FIVE-YEAR PLANS', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 0, text: 'Warning hostile powers would crush a backward USSR, Stalin launched three Five-Year Plans. <short pause> Steel, coal, oil, and electricity surged at astonishing speed.' },
      { label: '2. Magnitogorsk Steel City', image: I('l14_b1_magnitogorsk_furnaces.jpg'), caption: '1931 builder’s badge awarded at Magnitogorsk steelworks.', sourceTag: '1928–1932', sourceMeta: 'Soviet Badge · Public Domain', graphicIdx: 1, text: 'Gosplan focused the First Plan on heavy industry instead of shoes or coats. <short pause> East of the Urals, workers raised Magnitogorsk from frozen steppe into a giant steel city.' },
      { label: '3. Dnieproges Dam', image: I('l14_b2_dnieproges_hydro_dam.jpg'), caption: 'The towering Dnieproges hydroelectric dam across the Dnieper River.', sourceTag: '1932–1937', sourceMeta: 'CC BY-SA 3.0', graphicIdx: 1, text: 'Across Ukraine’s Dnieper River, Dnieproges became Europe’s largest hydroelectric dam. <short pause> Together with railways like Turksib, it powered factories while Western Europe suffered the Great Depression.' },
      { label: '4. Belomor Canal Tragedy', image: I('l14_b3_belomor_canal_gulag.jpg'), caption: 'OGPU chiefs supervising the White Sea–Baltic (Belomor) Canal, 1932.', sourceTag: 'FORCED LABOUR', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 2, text: 'Gulag prisoners dug the Belomor Canal in twenty months with picks and wheelbarrows. <short pause> Thousands died from freezing toil—yet the finished canal proved too shallow for big ships.' },
      { label: '5. Stakhanovites & Quotas', image: I('ki_stakhanov.jpg'), caption: 'Alexei Stakhanov demonstrating coal cutting to fellow miners.', sourceTag: '1935 DRIVE', sourceMeta: 'Press Photo · Public Domain', graphicIdx: 2, text: 'Propaganda hailed miner Alexei Stakhanov for supposedly cutting 102 tonnes in one shift. <short pause> Stakhanovites won medals and flats, yet frantic target-raising angered exhausted coworkers.' },
      { label: '6. Output vs Shoddy Goods', image: I('l14_src_b_turksib_railway_1930.jpg'), caption: 'Portrait of a Soviet Stakhanovite factory worker, 1930s.', sourceTag: '1928–1941', sourceMeta: 'Painting · Public Domain', graphicIdx: 3, text: 'By 1940, coal reached 166 million tonnes and steel topped 18 million—crucial defence output versus waste. <short pause> Fearing arrest as wreckers, managers faked figures and turned out shoddy goods.' },
      { label: '7. Energy Backbone', image: I('l08_b2_goelro_electrification.jpg'), caption: 'Regional electrification map powering southern Soviet industry.', sourceTag: 'INFRASTRUCTURE', sourceMeta: 'Poster · Public Domain', graphicIdx: 0, text: 'The Third Plan shifted urgently toward tanks and aircraft after 1938. <short pause> Ural steelworks proved vital when Nazi Germany invaded in June 1941.' },
      { label: '8. Triumph or Waste?', image: I('l14_b1_magnitogorsk_furnaces.jpg'), caption: 'Three sides of Stalin’s industrial drive.', sourceTag: 'SYNTHESIS', sourceMeta: '1928–1941', graphicIdx: 3, compareImages: [{ src: I('l14_b2_dnieproges_hydro_dam.jpg'), label: 'OUTPUT', sub: 'Coal & steel soared', tone: 'blue' }, { src: I('l14_b3_belomor_canal_gulag.jpg'), label: 'BELOMOR', sub: 'Deadly forced labour', tone: 'red' }, { src: I('l14_src_b_turksib_railway_1930.jpg'), label: 'QUALITY', sub: 'Shoddy rush jobs', tone: 'gold' }], text: 'Always weigh both halves. <short pause> Heavy defence industry soared remarkably, yet waste, missing consumer items, and human suffering ran just as high.' },
      { label: '9. Defence Base Ready', image: I('cover_kt4_economy_society.jpg'), caption: 'Industrial strength prepared Russia for June 1941.', sourceTag: 'VERDICT', sourceMeta: '1941', graphicIdx: 4, text: 'The Five-Year Plans transformed the USSR into an industrial giant. <short pause> Next, step inside the flats and queues of everyday Soviet life.' },
      { label: '10. Check Your Recall', image: I('cover_kt4_economy_society.jpg'), caption: 'Test Focus 4.2 with the Quick Check.', sourceTag: 'TAKEAWAY', sourceMeta: 'Focus 4.2', graphicIdx: 4, text: 'Keep Magnitogorsk, Dnieproges, Belomor, and Stakhanov crisp in memory. <short pause> Try the Quick Check now.' },
    ],
    quickCheck: [
      { q: 'Which central agency set targets for the Five-Year Plans?', opts: ['Gosplan', 'Glavlit', 'NKVD'], ans: 0, fb: 'Gosplan controlled national production quotas for coal, steel, and oil.' },
      { q: 'What major flaw crippled the deadly Belomor Canal?', opts: ['It ran dry in July', 'It was too shallow for big ships', 'It crossed Poland'], ans: 1, fb: 'Thousands of Gulag inmates died for limited cargo value.' },
      { q: 'Why did managers often turn out shoddy goods?', opts: ['Strict unions demanded speed', 'Consumers sued factories', 'Fear of arrest as “wreckers”'], ans: 2, fb: 'Raw numbers and weight protected bosses far more than quality.' },
    ],
  }),

  // L12 (F4 · Cast B)
  buildLesson({
    lessonId: 'lesson_12', num: '12', focusNum: 4,
    shortTitle: 'Daily Life Under Stalin (1928–41)',
    takeaway: 'Moscow Metro pride, literacy, and women’s industrial careers collided with kommunalka crowding, internal passports, the Great Retreat, Russification, and 1937 Korean deportations.',
    cover: { title: 'Did Daily Life Improve Under Stalin (1928–1941)?', hookLabel: 'Enquiry Hook', hookQuestion: 'How could sparkling marble Metro stations exist above cramped rooms and forced deportations?', hookSub: 'Press Play to weigh workers, women, minorities, and 1905 versus 1941.', sourceLabel: 'Key Evidence', provenance: 'Kievskaya station on the Moscow Metro (CC BY-SA 3.0).', image: I('l15_b2_moscow_metro_station_1935.jpg') },
    graphics: [
      gPair('Daily Contradictions', '1928–1941', { kicker: 'GAINS', title: 'Metro, Jobs & Literacy', sub: 'Doctors, clubs **& 80%+ literacy**', tone: 'blue' }, 'vs', { kicker: 'HARDSHIP', title: 'Passports & Crowding', sub: 'Kommunalka, **queues & terror**', tone: 'red' }),
      gHeroBullets('Women’s Double Shift', '1928–1941', 'GREAT RETREAT', '40%+', 'Of factory workers **were women**', 'gold', ['State **childcare & medicine**', '1936 **abortion ban**', 'Unequal pay **& home work**']),
      gHeroActions('Minorities', '1930–1941', 'REPRESSION', '172,000', 'Soviet Koreans **deported (1937)**', [{ label: '1938 LAW', title: 'Russification', sub: 'Compulsory **Russian & Cyrillic**', tone: 'blue' }, { label: 'FAR EAST', title: 'Forced Removal', sub: 'Sent to **Central Asian steppe**', tone: 'red' }]),
      gStrip3('1905 vs 1941', '36 Years', [{ label: 'CHANGED', title: 'Industry & Schools', sub: 'Modern dams & literacy', tone: 'blue' }, { label: 'MIXED', title: 'Women & Metro', sub: 'Pride vs double shift', tone: 'gold' }, { label: 'WORSE', title: 'Autocracy & Terror', sub: 'NKVD eclipsed Okhrana', tone: 'red' }]),
      gVerdict3('Course Verdict', '1905–1941', [{ kicker: 'MODERNISED', title: 'Superpower', sub: 'Literate, urban, industrial', tone: 'blue' }, { kicker: 'OPPRESSED', title: 'Lost Freedom', sub: 'Passports & Gulags', tone: 'red' }, { kicker: 'CONTINUITY', title: 'New Autocracy', sub: 'Harsher than the Tsar', tone: 'gold' }]),
    ],
    beats: [
      { label: '1. Palaces Underground', image: I('l15_b2_moscow_metro_station_1935.jpg'), caption: 'Ornate Kievskaya station on the Moscow Metro.', sourceTag: 'MOSCOW · 1935', sourceMeta: 'CC BY-SA 3.0', graphicIdx: 0, text: 'Opened in 1935, the glittering Moscow Metro sparkled with chandeliers and mosaics. <short pause> Above ground, daily life looked sharply different.' },
      { label: '2. Crowds & Queues', image: I('l15_b1_urban_barracks_magnitogorsk.jpg'), caption: 'Moscow residents doing laundry along the river, early 1930s.', sourceTag: 'CITY LIFE', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 0, text: 'Families squeezed into kommunalka communal flats sharing one kitchen and toilet. <short pause> Food stayed rationed until 1935, though free healthcare, clubs, and jobs offered modest pride.' },
      { label: '3. Internal Passports', image: I('l15_src_b_workers_club_sports_1930s.jpg'), caption: 'Serp i Molot factory workers’ club in Moscow, 1930s.', sourceTag: 'DISCIPLINE', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 0, text: 'December 1932 internal passports restricted moving towns while trapping peasants on kolkhozes without passports. <short pause> By 1940, strict discipline punished twenty minutes’ lateness with pay cuts or prison.' },
      { label: '4. Women & Great Retreat', image: I('l16_b1_soviet_women_factory_1930s.jpg'), caption: 'Stalin with farm leaders Maria Demchenko and Pasha Angelina, 1936.', sourceTag: 'DOUBLE SHIFT', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 1, text: 'Women entered engineering and medicine backed by state childcare. <short pause> Yet Stalin’s Great Retreat banned abortion in 1936, rewarded motherhood, kept unequal pay, and left women juggling double shifts.' },
      { label: '5. Minorities & Deportation', image: I('l16_b3_soviet_ethnic_deportation_1937.jpg'), caption: 'Flour bazaar in Aulie-Ata, Central Asia—destination for deported groups.', sourceTag: '1937–1938', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 2, text: 'Repression revived Tsarist Russification with compulsory Russian and Cyrillic script from 1938. <short pause> In 1937, Stalin forcibly deported roughly 172,000 Soviet Koreans onto barren Central Asian steppes.' },
      { label: '6. 1905 vs 1941 Literacy', image: I('l08_b3_womens_congress_1920s.jpg'), caption: 'Rural Soviet adults learning to read inside a 1930s classroom.', sourceTag: 'TRANSFORMATION', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 3, text: 'Compared with 1905 Russia, the 1941 USSR was urban, literate, and industrial. <short pause> Yet autocracy, secret police, exile, and Russification had returned on a vastly deadlier scale.' },
      { label: '7. Women’s Dormitory Reality', image: I('l16_src_a_motherhood_hospital_1930s.jpg'), caption: 'Dormitory of female construction workers at Ural aluminium plant, 1935.', sourceTag: 'ORDINARY LIFE', sourceMeta: 'Archival Photo · Public Domain', graphicIdx: 1, text: 'Shared metal-bed dormitories captured both sides of Stalinism at once. <short pause> Genuine independence and careers stood beside tight hardship and zero privacy.' },
      { label: '8. Change vs Continuity', image: I('l15_b1_urban_barracks_magnitogorsk.jpg'), caption: 'Three pillars across 1905–1941.', sourceTag: 'SYNTHESIS', sourceMeta: '1905–1941', graphicIdx: 3, compareImages: [{ src: I('l08_b3_womens_congress_1920s.jpg'), label: 'LITERACY', sub: '80%+ educated', tone: 'blue' }, { src: I('l16_b1_soviet_women_factory_1930s.jpg'), label: 'WOMEN', sub: 'Careers + double shift', tone: 'gold' }, { src: I('l16_b3_soviet_ethnic_deportation_1937.jpg'), label: 'MINORITIES', sub: '1937 deportations', tone: 'red' }], text: 'Measure thirty-six years side by side. <short pause> Literacy and industry surged ahead—yet freedom vanished beneath a far harsher state.' },
      { label: '9. Depth Study C Complete', image: I('l15_b2_moscow_metro_station_1935.jpg'), caption: 'Russia, 1905–41 completed.', sourceTag: 'VERDICT', sourceMeta: '1905–1941', graphicIdx: 4, text: 'From Nicholas II to Joseph Stalin, Russia transformed its economy while recreating absolute rule. <short pause> You now hold the complete story for Paper 1 and Paper 4.' },
      { label: '10. Check Your Recall', image: I('l15_b2_moscow_metro_station_1935.jpg'), caption: 'Final Quick Check for Depth Study C.', sourceTag: 'TAKEAWAY', sourceMeta: 'Focus 4.3', graphicIdx: 4, text: 'Finish with this quick three-question recall check—and practise balancing achievements against human cost in your essays.' },
    ],
    quickCheck: [
      { q: 'What 1932 document trapped kolkhoz peasants inside villages?', opts: ['Internal passports', 'Duma tickets', 'NEP licences'], ans: 0, fb: 'Peasants were denied internal passports needed to move towns.' },
      { q: 'What did Stalin outlaw in 1936 during the Great Retreat?', opts: ['Factory shifts', 'Abortion', 'State nurseries'], ans: 1, fb: 'Divorce also grew costly while motherhood won cash bonuses.' },
      { q: 'Which minority saw ~172,000 people deported to Central Asia in 1937?', opts: ['Crimean Tatars', 'Siberian Cossacks', 'Soviet Koreans'], ans: 2, fb: 'Entire borderland communities were removed without trial.' },
    ],
  }),
];

fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
fs.writeFileSync(OUT_PATH, JSON.stringify({ unitId: 'cie_russia', version: 3, lessons }, null, 2), 'utf8');
console.log(`✅ Wrote ${OUT_PATH} (${lessons.length} lessons, ${lessons.length * 10} beats, Cast A/B rotating).`);
