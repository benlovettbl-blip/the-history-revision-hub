#!/usr/bin/env node
/**
 * scripts/sync_gallery_videos_to_lessons.cjs
 *
 * Automatically reads exports/youtube/GALLERY_UPLOAD_RECEIPT.json and injects
 * every uploaded "The Gallery" Two-Voice Masterpiece painting video into its
 * matching curriculum lessons (Slot #1 Hub Original, with auto-publish gating
 * for scheduled YouTube premieres), mirrors data/<unit>.json -> units/<unit>/data.js
 * + public/units/<unit>/, and rebuilds database.json.
 *
 * Idempotent & safe to re-run anytime (also auto-invoked by scripts/upload_gallery_youtube.mjs).
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const EXPORT_DIR = path.join(ROOT, 'exports', 'youtube');
const RECEIPT_PATH = path.join(EXPORT_DIR, 'GALLERY_UPLOAD_RECEIPT.json');

const GALLERY_CATALOG = {
  masterpiece_holbein_ambassadors: {
    id: 'hub_gallery_holbein_ambassadors',
    title: 'The Gallery: Why Did Holbein Hide a Giant Skull in The Ambassadors (1533)?',
    fallbackDuration: '2:03',
    teacher_guidance:
      'Two-voice Hub Original painting tour of Hans Holbein the Younger’s The Ambassadors (1533), unpacking the snapped lute string, half-hidden crucifix, and anamorphic skull during Henry VIII’s Break with Rome.',
    viewing_task:
      'Identify two hidden objects in Holbein’s portrait and explain how each reflects the religious tension of 1533 Tudor England.',
    model_answer:
      'The snapped lute string symbolises discord between Catholics and Protestants, while the half-hidden silver crucifix behind the curtain hints at the fragile place of the old faith as Henry VIII broke with Rome.',
    placements: [
      ['monarchy_religion_power', 'lesson_1'],
      ['henry_viii_ministers', 'lesson_9'],
    ],
  },
  masterpiece_armada_portrait: {
    id: 'hub_gallery_armada_portrait',
    title: 'The Gallery: How Elizabeth I Turned a Storm Into Royal Propaganda — The Armada Portrait (1588)',
    fallbackDuration: '1:28',
    teacher_guidance:
      'Two-voice Hub Original painting tour of the Armada Portrait (c. 1588), contrasting the twin background seascapes and Elizabeth’s hand resting over the Americas.',
    viewing_task:
      'Explain how the artist uses the two background windows and the globe to turn the defeat of the Spanish Armada into royal propaganda.',
    model_answer:
      'The sunlit left window shows calm English victory while the stormy right window shows Spanish ships wrecked by gales, portraying God’s favour as Elizabeth’s hand rests on the Americas to claim global imperial power.',
    placements: [
      ['eee', 'lesson_2_4'],
      ['aqa_elizabethan_england', 'lesson_12'],
      ['monarchy_religion_power', 'lesson_3'],
    ],
  },
  masterpiece_wright_air_pump: {
    id: 'hub_gallery_wright_air_pump',
    title: 'The Gallery: Science or Cruelty in the Dark? Joseph Wright’s Air Pump (1768)',
    fallbackDuration: '1:36',
    teacher_guidance:
      'Two-voice Hub Original painting tour of Joseph Wright of Derby’s An Experiment on a Bird in the Air Pump (1768), examining Enlightenment curiosity alongside human anxiety.',
    viewing_task:
      'How do the contrasting reactions of the figures around the table reveal mixed attitudes toward 18th-century scientific progress?',
    model_answer:
      'While the boys stare in fascination and a man calmly times the vacuum experiment, the young girls recoil in distress, showing that Enlightenment science inspired both excitement and moral unease.',
    placements: [
      ['edexcel_medicine', 'lesson_2_1'],
      ['aqa_health_people', 'lesson_7'],
    ],
  },
  masterpiece_sargent_gassed: {
    id: 'hub_gallery_sargent_gassed',
    title: 'The Gallery: Look Past the Blindfolded Soldiers — What Sargent Hid in Gassed (1919)',
    fallbackDuration: '1:51',
    teacher_guidance:
      'Two-voice Hub Original painting tour of John Singer Sargent’s Gassed (1919, IWM ART 1460), exploring mustard gas casualties on the Western Front and the unsettling background details.',
    viewing_task:
      'What does Sargent’s contrast between the line of blindfolded casualties and the tiny background football match suggest about the Western Front?',
    model_answer:
      'Placing an ordinary football game behind a line of mustard-gas casualties highlights how mass suffering had become a routine, almost unnoticed part of daily life behind the front lines.',
    placements: [
      ['edexcel_medicine', 'lesson_5_3'],
      ['great_war_part2', 'lesson_2_trenches_haig'],
    ],
  },
  masterpiece_bayeux_tapestry: {
    id: 'hub_gallery_bayeux_tapestry',
    title: 'The Gallery: Why Did William Rip Off His Helmet Mid-Battle? — The Bayeux Tapestry (1066)',
    fallbackDuration: '1:24',
    teacher_guidance:
      'Two-voice Hub Original visual tour of Bayeux Tapestry Scene 55 (HIC EST WILLELM), showing how William halted a Norman rout at Hastings and why Bishop Odo commissioned the scene.',
    viewing_task:
      'Why was lifting his helmet a turning point at the Battle of Hastings, and why did Bishop Odo ensure this moment was stitched into the tapestry?',
    model_answer:
      'Lifting his helmet proved to panicking Norman troops that William was still alive and rallied their counter-attack; Odo included it to glorify William’s leadership and his own role beside the Duke.',
    placements: [
      ['anglo_saxon_norman', 'lesson_4'],
      ['medieval_england', 'lesson_1'],
    ],
  },
  masterpiece_charles_i_execution: {
    id: 'hub_gallery_charles_i_execution',
    title: 'The Gallery: The Impossible Time-Glitch Hidden in King Charles I’s Execution Print (1649)',
    fallbackDuration: '1:46',
    teacher_guidance:
      'Two-voice Hub Original tour of the 1649 German broadside engraving of Charles I’s execution outside Whitehall, unpacking its dual-moment visual storytelling and royalist shock.',
    viewing_task:
      'Why did the 1649 engraver depict two separate moments of Charles I’s execution in a single scene?',
    model_answer:
      'Packing both the strike at the block and the raising of the severed head into one image dramatised the shock of regicide for European readers who struggled to believe a reigning monarch had been put on trial and executed.',
    placements: [['monarchy_religion_power', 'lesson_4']],
  },
  masterpiece_hogarth_gin_lane: {
    id: 'hub_gallery_hogarth_gin_lane',
    title: 'The Gallery: “Drunk for a Penny” — What Hogarth Hid Inside Gin Lane (1751)',
    fallbackDuration: '1:37',
    teacher_guidance:
      'Two-voice Hub Original tour of William Hogarth’s Gin Lane (1751), linking the print to Henry Fielding’s campaign for the 1751 Gin Act and 18th-century fears over urban crime and poverty.',
    viewing_task:
      'How does Hogarth use the contrast between the distant church steeple and the pawnbroker S. Gripe to argue for legal reform in 1751?',
    model_answer:
      'The thriving pawnbroker profiting from ruined craftsmen beneath an untouched church steeple argues that cheap gin was destroying social order and required urgent Parliamentary regulation.',
    placements: [['crime_punishment', 'lesson_3_3']],
  },
  masterpiece_versailles_1919: {
    id: 'hub_gallery_versailles_1919',
    title: 'The Gallery: Why Are the Politicians So Tiny? The Brutal Insult Hidden in Versailles (1919)',
    fallbackDuration: '1:57',
    teacher_guidance:
      'Two-voice Hub Original tour of Sir William Orpen’s The Signing of Peace in the Hall of Mirrors (1919, IWM ART 2856), analysing why Orpen dwarfed the Big Three beneath Louis XIV’s gilded motto.',
    viewing_task:
      'What message was Sir William Orpen sending by painting the Big Three and German delegates so small at the bottom of the Hall of Mirrors?',
    model_answer:
      'Dwarfing the politicians beneath Louis XIV’s grand mirrors expressed Orpen’s cynicism that self-important diplomats were far smaller than the vast sacrifice of ordinary soldiers in the First World War.',
    placements: [
      ['weimar_nazi_germany', 'lesson_1_2'],
      ['aqa_conflict_interwar', 'lesson_2'],
      ['aqa_germany', 'lesson_3'],
      ['great_war_part2', 'lesson_5_versailles'],
    ],
  },
  masterpiece_werner_versailles_1871: {
    id: 'hub_gallery_werner_versailles_1871',
    title: 'The Gallery: Why Did Bismarck Wear White? The 1871 Hall of Mirrors Power Move',
    fallbackDuration: '1:52',
    teacher_guidance:
      'Two-voice Hub Original tour of Anton von Werner’s 1885 Friedrichsruh painting of the Proclamation of the German Empire (1871), revealing why Werner painted Bismarck in gleaming white inside Louis XIV’s French palace.',
    viewing_task:
      'Why did Anton von Werner repaint Bismarck in a white uniform in 1885, and what does the Versailles setting reveal about Franco-German rivalry?',
    model_answer:
      'Dressing Bismarck in white made him the visual architect of German unification rather than the Kaiser, while staging the proclamation inside Versailles deliberately humiliated France and fuelled revanchist tension before 1914.',
    placements: [
      ['great_war', 'lesson_1'],
      ['aqa_germany', 'lesson_1'],
    ],
  },
  masterpiece_boston_massacre: {
    id: 'hub_gallery_boston_massacre',
    title: 'The Gallery: 5 Deliberate Lies Hidden in Paul Revere’s Boston Massacre Print (1770)',
    fallbackDuration: '1:54',
    teacher_guidance:
      'Two-voice Hub Original tour of Paul Revere’s 1770 engraving of the Boston Massacre, exposing five deliberate propaganda distortions including "Butcher’s Hall" and the erasure of Crispus Attucks.',
    viewing_task:
      'Identify two deliberate inaccuracies in Paul Revere’s 1770 print and explain how each served Patriot propaganda against British rule.',
    model_answer:
      'Revere turned a chaotic snowball-and-club riot into an orderly British firing squad under a fake "Butcher’s Hall" sign to inflame colonial outrage and unite the Thirteen Colonies against Westminster.',
    placements: [['first_british_empire', 'lesson_4']],
  },
  masterpiece_grant_of_diwani: {
    id: 'hub_gallery_grant_of_diwani',
    title: 'The Gallery: The Painting That Hid a Corporate Takeover — Clive & Mughal Bengal (1765)',
    fallbackDuration: '1:54',
    teacher_guidance:
      'Two-voice Hub Original tour of Benjamin West’s Shah Alam II Conveying the Grant of the Diwani to Lord Clive (1795), contrasting West’s imagined palace theatre with the real 1765 military tent handover.',
    viewing_task:
      'How does Benjamin West’s 1795 painting disguise the true power balance behind the 1765 Grant of the Diwani in Bengal?',
    model_answer:
      'By staging the handover inside an imaginary grand Mughal palace rather than Clive’s military tent, West made the East India Company’s forced tax takeover look like a peaceful, voluntary gift.',
    placements: [['first_british_empire', 'lesson_1']],
  },
  masterpiece_kitchener_wants_you: {
    id: 'hub_gallery_kitchener_wants_you',
    title: 'The Gallery: The Secret Hidden at the Bottom of “Lord Kitchener Wants You” (1914)',
    fallbackDuration: '1:44',
    teacher_guidance:
      'Two-voice Hub Original tour of Alfred Leete’s September 1914 London Opinion cover, unpacking its direct-gaze optical illusion and how a commercial magazine cover became Britain’s most iconic wartime recruitment image.',
    viewing_task:
      'How did Alfred Leete’s design make viewers feel personally targeted, and why is the tiny "London Opinion" credit at the bottom significant?',
    model_answer:
      'Kitchener’s foreshortened pointing finger and direct eye contact created an inescapable sense of personal duty, while the London Opinion credit reveals it began as a commercial magazine cover rather than an official government poster.',
    placements: [['great_war_part2', 'lesson_1_enlistment']],
  },
  masterpiece_magna_carta_1215: {
    id: 'hub_gallery_magna_carta_1215',
    title: 'The Gallery: Why Does Magna Carta Look Like a Rush Job? Secrets of the 1215 Parchment',
    fallbackDuration: '2:12',
    teacher_guidance:
      'Two-voice Hub Original tour of the 1215 Magna Carta parchment, inspecting its cramped Latin block, marginal correction, Great Seal fold, and why Henry III’s reissue turned an annulled truce into lasting law.',
    viewing_task:
      'What physical clues on the 1215 parchment show that Magna Carta was drafted in haste, and who did its "free man" clause originally protect?',
    model_answer:
      'The cramped, gapless Latin text and a forgotten clause squeezed beneath the bottom margin reveal a rushed emergency deal, originally written to protect rebel barons rather than unfree English villeins.',
    placements: [['medieval_england', 'lesson_4']],
  },
  masterpiece_declaration_of_rights_1689: {
    id: 'hub_gallery_declaration_of_rights_1689',
    title: 'The Gallery: Why Parliament Held Back the Crown in 1689 | Glorious Revolution Explained',
    fallbackDuration: '2:01',
    teacher_guidance:
      'Two-voice Hub Original tour of Edward Matthew Ward’s 1858 Whitehall painting, unpacking the withheld crown, the Declaration of Rights, and the contrast between London’s ceremony and conflict in Scotland and Ireland.',
    viewing_task:
      'Why is the royal crown held back on a cushion in the foreground, and what conditions did William and Mary have to accept?',
    model_answer:
      'Holding back the crown symbolises that monarchy was now conditional on Parliament’s terms: no monarch could suspend laws, raise taxes, or maintain an army without Parliamentary consent.',
    placements: [['monarchy_religion_power', 'lesson_5']],
  },
  masterpiece_family_of_henry_viii: {
    id: 'hub_gallery_family_of_henry_viii',
    title: 'The Gallery: Why Did Henry VIII Paint His Dead Wife Into a Family Portrait? (c. 1545)',
    fallbackDuration: '2:06',
    teacher_guidance:
      'Two-voice Hub Original tour of The Family of Henry VIII (c. 1545), revealing why Jane Seymour was resurrected eight years after her death while Mary and Elizabeth were positioned outside the central canopy.',
    viewing_task:
      'Why did Henry VIII’s workshop paint the long-dead Jane Seymour beside him in 1545 instead of his living wife Catherine Parr?',
    model_answer:
      'Jane Seymour was the mother of Henry’s only legitimate son, Prince Edward, so placing her at the centre reinforced Edward’s undisputed right to inherit the Tudor throne.',
    placements: [['henry_viii_ministers', 'lesson_6']],
  },
  masterpiece_brookes_slave_ship: {
    id: 'hub_gallery_brookes_slave_ship',
    title: 'The Gallery: The Diagram That Shocked Parliament — Inside the Brookes Slave Ship Print (1788)',
    fallbackDuration: '2:21',
    teacher_guidance:
      'Two-voice Hub Original solemn tour of the 1788 Brookes slave ship broadside, examining how cold Royal Navy measurements exposed the reality of the Middle Passage and strengthened the abolitionist campaign.',
    viewing_task:
      'Why was a plain technical diagram of the Brookes more persuasive to British MPs and the public than a dramatic painting?',
    model_answer:
      'Its exact Royal Navy measurements — showing 16 inches per adult man and revealing 609 people had been crammed aboard before the 1788 cap of 454 — stripped away slave-traders’ excuses with undeniable proof.',
    placements: [
      ['first_british_empire', 'lesson_2'],
      ['first_british_empire', 'lesson_6'],
    ],
  },
  masterpiece_declaration_independence: {
    id: 'hub_gallery_declaration_independence',
    title: 'The Gallery: Not 4 July! The Myths Hidden Inside America’s Declaration of Independence Painting',
    fallbackDuration: '2:10',
    teacher_guidance:
      'Two-voice Hub Original tour of John Trumbull’s 1819 Capitol Rotunda painting, separating the 28 June draft presentation from 4 July myths and examining whose voices were excluded from Independence Hall.',
    viewing_task:
      'Identify two historical myths exposed in Trumbull’s 1819 painting and explain whose voices are missing from the room.',
    model_answer:
      'The painting shows the 28 June draft handover rather than a single 4 July signing and invents captured British flags on the wall, while excluding women, Indigenous nations, and enslaved African Americans.',
    placements: [['first_british_empire', 'lesson_5']],
  },
  // Standalone European Gallery enrichment works (no direct curriculum lesson slot yet)
  masterpiece_death_of_marat: {
    id: 'hub_gallery_death_of_marat',
    title: 'The Gallery: Murder in a Bathtub — How David Turned a Radical Into a Saint (1793)',
    fallbackDuration: '2:13',
    teacher_guidance: 'Standalone Gallery enrichment work.',
    viewing_task: '',
    model_answer: '',
    placements: [],
  },
  masterpiece_liberty_leading_people: {
    id: 'hub_gallery_liberty_leading_people',
    title: 'The Gallery: Everyone Gets the Year Wrong! Secrets Inside Liberty Leading the People (1830)',
    fallbackDuration: '2:19',
    teacher_guidance: 'Standalone Gallery enrichment work.',
    viewing_task: '',
    model_answer: '',
    placements: [],
  },
  masterpiece_goya_third_of_may: {
    id: 'hub_gallery_goya_third_of_may',
    title: 'The Gallery: One White Shirt Against Faceless Rifles — Goya’s Third of May 1808',
    fallbackDuration: '2:13',
    teacher_guidance: 'Standalone Gallery enrichment work.',
    viewing_task: '',
    model_answer: '',
    placements: [],
  },
  masterpiece_van_eyck_arnolfini: {
    id: 'hub_gallery_van_eyck_arnolfini',
    title: 'The Gallery: Who Is Hidden Inside the Mirror? — The Arnolfini Portrait (1434)',
    fallbackDuration: '2:15',
    teacher_guidance:
      'Two-voice Hub Original tour of Jan van Eyck’s The Arnolfini Portrait (1434), unpacking medieval Bruges merchant wealth, imported luxuries, the single candle, and Van Eyck’s Latin witness signature.',
    viewing_task:
      'Identify two signs of international merchant wealth in 1434 Bruges and explain what Van Eyck’s convex mirror and wall inscription reveal.',
    model_answer:
      'Imported Mediterranean oranges and fur-lined dyed wool display Bruges mercantile wealth, while the convex mirror and Latin inscription ("Jan van Eyck was here 1434") cast the artist as a legal witness to the oath.',
    placements: [['migrants_britain', 'lesson_2']],
  },
  masterpiece_cranach_luther_1529: {
    id: 'hub_gallery_cranach_luther_1529',
    title: 'The Gallery: Europe’s First Political Brand? — Cranach’s Martin Luther (1529)',
    fallbackDuration: '1:53',
    teacher_guidance:
      'Two-voice Hub Original tour of Lucas Cranach the Elder’s 1529 portrait of Martin Luther, exploring how plain academic dress, loss of the monk’s tonsure, and Cranach’s workshop turned Luther into a visual Reformation brand.',
    viewing_task:
      'How does Cranach use Luther’s clothing, hair, and plain turquoise background to communicate Protestant ideas in 1529?',
    model_answer:
      'Replacing monastic robes and papal gold with a black university doctor’s gown and full hair rejects Catholic hierarchy, while the flat turquoise backdrop let Cranach’s workshop mass-produce recognisable portraits fast.',
    placements: [
      ['henry_viii_ministers', 'lesson_9'],
      ['henry_viii_ministers', 'lesson_10'],
      ['crime_punishment', 'lesson_2_1'],
      ['monarchy_religion_power', 'lesson_1'],
    ],
  },
  masterpiece_peake_elizabeth_procession: {
    id: 'hub_gallery_peake_elizabeth_procession',
    title: 'The Gallery: Why Was a 67-Year-Old Queen Painted Youthful? — Elizabeth I Procession (c. 1601)',
    fallbackDuration: '1:54',
    teacher_guidance:
      'Two-voice Hub Original tour of the Procession Portrait of Queen Elizabeth I (c. 1601), analysing the official "Mask of Youth", Garter Knights, and late-Elizabethan factional politics.',
    viewing_task:
      'Why was Elizabeth I painted with unblemished youthful features around 1600–1601, and what do the Garter Knights around her litter reveal?',
    model_answer:
      'The "Mask of Youth" hid the ageing monarch’s frailty to calm succession fears, while the Earl of Worcester and Garter Knights displayed united aristocratic loyalty on the eve of the 1601 Essex Rebellion.',
    placements: [
      ['aqa_elizabethan_england', 'lesson_3'],
      ['aqa_elizabethan_england', 'lesson_4'],
    ],
  },
  masterpiece_loutherbourg_gravelines_1588: {
    id: 'hub_gallery_loutherbourg_gravelines_1588',
    title: 'The Gallery: 1588 Sea Battle Painted in 1796?! — Defeat of the Spanish Armada',
    fallbackDuration: '2:02',
    teacher_guidance:
      'Two-voice Hub Original tour of Philip James de Loutherbourg’s The Defeat of the Spanish Armada (1796), contrasting 1588 fireship and culverin tactics with the painting’s 1796 Georgian invasion-scare context.',
    viewing_task:
      'Why must historians check the 1796 signature before using Loutherbourg’s canvas as evidence for the 1588 Battle of Gravelines?',
    model_answer:
      'Painted 208 years later during the French Revolutionary Wars, Loutherbourg’s theatrical lighting dramatises Drake’s Calais fireships and sunlit English warships to boost Georgian morale against a new invasion threat.',
    placements: [
      ['eee', 'lesson_2_4'],
      ['aqa_elizabethan_england', 'lesson_12'],
      ['aqa_elizabethan_england', 'lesson_13'],
      ['monarchy_religion_power', 'lesson_3'],
    ],
  },
  masterpiece_velazquez_meninas: {
    id: 'hub_gallery_velazquez_meninas',
    title: 'The Gallery: Who Are They Really Looking At? — Velázquez’s Las Meninas (1656)',
    fallbackDuration: '2:11',
    teacher_guidance: 'Standalone Gallery enrichment work.',
    viewing_task: '',
    model_answer: '',
    placements: [],
  },
  masterpiece_brueghel_village_lawyer: {
    id: 'hub_gallery_brueghel_village_lawyer',
    title: 'The Gallery: Bribes in the Tax Office — Brueghel’s The Village Lawyer (c. 1618)',
    fallbackDuration: '1:53',
    teacher_guidance: 'Standalone Gallery enrichment work.',
    viewing_task: '',
    model_answer: '',
    placements: [],
  },
};

function getSrtDuration(tourId, fallback) {
  const srtPath = path.join(EXPORT_DIR, `${tourId}.srt`);
  if (!fs.existsSync(srtPath)) return fallback;
  const txt = fs.readFileSync(srtPath, 'utf8');
  const times = [...txt.matchAll(/--> (\d{2}):(\d{2}):(\d{2})/g)];
  if (!times.length) return fallback;
  const last = times[times.length - 1];
  const mins = parseInt(last[1], 10) * 60 + parseInt(last[2], 10);
  return `${mins}:${last[3]}`;
}

function findTopLevelObjectBounds(raw) {
  let i = 0;
  const n = raw.length;
  let firstBrace = -1;
  while (i < n) {
    if (raw[i] === '/' && raw[i + 1] === '/') {
      while (i < n && raw[i] !== '\n') i++;
      continue;
    }
    if (raw[i] === '/' && raw[i + 1] === '*') {
      i += 2;
      while (i < n && !(raw[i] === '*' && raw[i + 1] === '/')) i++;
      i += 2;
      continue;
    }
    if (raw[i] === '{') {
      firstBrace = i;
      break;
    }
    i++;
  }
  if (firstBrace === -1) throw new Error('Could not find opening { in data.js');
  let depth = 0;
  let inStr = null;
  for (let j = firstBrace; j < n; j++) {
    const ch = raw[j];
    if (inStr) {
      if (ch === '\\') {
        j++;
        continue;
      }
      if (ch === inStr) inStr = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') {
      inStr = ch;
      continue;
    }
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) return { firstBrace, closeBrace: j };
    }
  }
  throw new Error('Unbalanced braces in data.js');
}

function mirrorUnitFiles(unitId) {
  const canonicalRaw = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', `${unitId}.json`), 'utf8'));
  const payload = canonicalRaw.data || canonicalRaw;
  for (const targetJs of [
    path.join(ROOT, 'units', unitId, 'data.js'),
    path.join(ROOT, 'public', 'units', unitId, 'data.js'),
  ]) {
    if (!fs.existsSync(targetJs)) continue;
    const raw = fs.readFileSync(targetJs, 'utf8');
    const { firstBrace, closeBrace } = findTopLevelObjectBounds(raw);
    const nextJs = raw.slice(0, firstBrace) + JSON.stringify(payload, null, 2) + raw.slice(closeBrace + 1);
    if (raw !== nextJs) {
      fs.writeFileSync(targetJs, nextJs, 'utf8');
    }
  }
  for (const targetJson of [
    path.join(ROOT, 'public', 'units', unitId, 'data.json'),
    path.join(ROOT, 'units', unitId, 'assets', 'data.json'),
  ]) {
    if (!fs.existsSync(targetJson)) continue;
    const prev = JSON.parse(fs.readFileSync(targetJson, 'utf8'));
    if (Array.isArray((prev.data || prev).lessons)) {
      const next = prev && prev.data && !prev.lessons ? { ...prev, data: payload } : payload;
      const nextStr = JSON.stringify(next, null, 2) + '\n';
      if (fs.readFileSync(targetJson, 'utf8') !== nextStr) {
        fs.writeFileSync(targetJson, nextStr, 'utf8');
      }
    }
  }
}

function main() {
  if (!fs.existsSync(RECEIPT_PATH)) {
    console.log('ℹ️ No GALLERY_UPLOAD_RECEIPT.json found yet.');
    return;
  }
  const receipt = JSON.parse(fs.readFileSync(RECEIPT_PATH, 'utf8'));
  const touchedUnits = new Set();
  let totalWired = 0;

  for (const rec of receipt) {
    const meta = GALLERY_CATALOG[rec.tourId];
    if (!meta) {
      console.log(`⚠️ Unmapped Gallery video in receipt: ${rec.tourId}`);
      continue;
    }
    const vidObj = {
      id: meta.id,
      type: 'youtube',
      hub_original: true,
      url: `https://www.youtube.com/watch?v=${rec.videoId}`,
      title: meta.title,
      duration: getSrtDuration(rec.tourId, meta.fallbackDuration),
      pathway: 'Source Analysis',
      teacher_guidance: meta.teacher_guidance,
      viewing_task: meta.viewing_task,
      model_answer: meta.model_answer,
    };
    if (rec.privacy === 'scheduled' && rec.publishAt && rec.publishAt !== 'LIVE NOW') {
      vidObj.publish_at = rec.publishAt;
    }

    for (const [unitId, lessonId] of meta.placements) {
      const jsonPath = path.join(ROOT, 'data', `${unitId}.json`);
      if (!fs.existsSync(jsonPath)) continue;
      const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
      const lessons = data.lessons || data.enquiries || [];
      const lesson = lessons.find((l) => l.id === lessonId);
      if (!lesson) {
        console.warn(`⚠️ Lesson not found: ${unitId} -> ${lessonId}`);
        continue;
      }
      if (!Array.isArray(lesson.extra_videos)) lesson.extra_videos = [];
      const idx = lesson.extra_videos.findIndex(
        (v) => v && ((v.id && v.id === vidObj.id) || (v.url && v.url.includes(rec.videoId)))
      );
      if (idx >= 0) {
        lesson.extra_videos[idx] = vidObj;
      } else {
        lesson.extra_videos.unshift(vidObj);
      }
      fs.writeFileSync(jsonPath, JSON.stringify(data, null, 2) + '\n', 'utf8');
      touchedUnits.add(unitId);
      totalWired++;
    }
  }

  for (const unitId of touchedUnits) {
    mirrorUnitFiles(unitId);
  }

  console.log(`🎬 Synced ${totalWired} Gallery video placement(s) across ${touchedUnits.size} unit(s).`);

  if (!process.argv.includes('--no-db')) {
    execSync('node scripts/build_database.cjs', { stdio: 'inherit', cwd: ROOT });
  }
}

main();
