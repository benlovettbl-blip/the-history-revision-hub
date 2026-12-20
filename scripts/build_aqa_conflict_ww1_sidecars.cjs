/**
 * Deterministic Sidecar & Engine Bank Compiler for `aqa_conflict_ww1` (AQA 8145/1B/A)
 *
 * Writes ONLY `aqa_conflict_ww1`-scoped files:
 *  1. data/timelines/aqa_conflict_ww1.json (+ public/data/timelines/...)
 *  2. data/stage_answers/aqa_conflict_ww1.json (+ public/data/stage_answers/...)
 *  3. data/mindmaps/aqa_conflict_ww1.json (+ public/data/mindmaps/...)
 *  4. data/spec_trees/aqa_conflict_ww1.json (+ public/data/spec_trees/...)
 *  5. data/glossary/aqa_conflict_ww1.json (+ public/data/glossary/...)
 *  6. data/teacher_guidance/aqa_conflict_ww1.json (+ public/data/teacher_guidance/...)
 *  7. src/engine/arena_corners/aqa_conflict_ww1.js
 *  8. src/engine/arena_standoffs/aqa_conflict_ww1.js (Strictly respectful historiographical debates)
 *  9. src/engine/mock_exam_bank_aqa_conflict_ww1.js
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const UNIT_ID = 'aqa_conflict_ww1';

const unitData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', `${UNIT_ID}.json`), 'utf8'));
const specData = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'public', 'data', 'specifications', 'aqa_8145_conflict_ww1.json'), 'utf8'),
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
    url: '/images/aqa_conflict_ww1/atlas/aqa_conflict_ww1_era_1_alliances_balkans_1914.svg',
    caption: 'Reference Map: Triple Alliance, Triple Entente, Morocco Crises, Bosnian Crisis, Balkans & Schlieffen Route (1894–1914).',
  },
  kt2: {
    url: '/images/aqa_conflict_ww1/atlas/aqa_conflict_ww1_era_2_western_front_gallipoli_1914_1917.svg',
    caption: 'Reference Map: Western Front Trenches, Verdun, Somme, Passchendaele, Jutland Blockade, Gallipoli & Wider War (1914–1917).',
  },
  kt3: {
    url: '/images/aqa_conflict_ww1/atlas/aqa_conflict_ww1_era_3_1918_offensives_armistice.svg',
    caption: 'Reference Map: Brest-Litovsk, 1918 Spring Offensive, Second Marne, Amiens, Hindenburg Line & Compiègne Armistice (1917–1918).',
  },
};

const RAW_MILESTONES = [
  // L1 (idx 0)
  {
    era: 'kt1', stream: 'alliances_rivalry', date: '1882–1894', shortDate: '1882–1894',
    shortTitle: 'Triple Alliance & France-Russia',
    title: 'Formation of the Triple Alliance (1882) and Franco-Russian Alliance (1894)',
    specTag: 'Part 1.1 • Alliance System', lessonIndex: 0, stageNum: 2,
    catalyst: 'Bismarck created the 1882 Triple Alliance linking Germany, Austria-Hungary, and Italy, while dropping Germany’s treaty with Russia in 1890.',
    turningPoint: 'Republic France and Tsarist Russia signed the 1894 Franco-Russian Alliance, trapping Germany between western and eastern rivals.',
    impact: 'Two rival military blocs formed across central Europe before Britain even abandoned Splendid Isolation.',
    bridgeToNext: 'Colonial rivalries soon pushed Britain closer to France and Russia.',
    keyAgents: ['Otto von Bismarck', 'France & Russia', 'Triple Alliance'],
    vocabIdx: [0, 1, 2],
  },
  {
    era: 'kt1', stream: 'alliances_rivalry', date: '1904–1907', shortDate: '1904–1907',
    shortTitle: 'Entente Cordiale & Russia Pact',
    title: 'Entente Cordiale (1904) and Triple Entente (1907) Complete Two Armed Camps',
    specTag: 'Part 1.1 • Triple Entente', lessonIndex: 0, stageNum: 4,
    catalyst: 'Alarmed by German naval expansion and colonial clashes, Britain abandoned Splendid Isolation after the Boer War.',
    turningPoint: 'Britain settled colonial disputes with France in the 1904 Entente Cordiale and with Russia in the 1907 Triple Entente.',
    impact: 'Berlin complained of hostile encirclement while rival war plans turned minor disputes into continent-wide perils.',
    bridgeToNext: 'Kaiser Wilhelm II’s aggressive Weltpolitik sharpened Anglo-German rivalry.',
    keyAgents: ['Edward VII', 'Sir Edward Grey', 'Triple Entente'],
    vocabIdx: [4, 5, 6],
  },
  // L2 (idx 1)
  {
    era: 'kt1', stream: 'alliances_rivalry', date: '1898–1906', shortDate: '1898–1906',
    shortTitle: 'Weltpolitik & HMS Dreadnought',
    title: 'Kaiser’s Weltpolitik & Launch of HMS Dreadnought (1906) Trigger Naval Race',
    specTag: 'Part 1.2 • Naval Race', lessonIndex: 1, stageNum: 3,
    catalyst: 'Kaiser Wilhelm II demanded a "place in the sun" through Weltpolitik and Admiral Tirpitz’s Navy Laws challenging Britain’s Two-Power Standard.',
    turningPoint: 'Britain launched the revolutionary all-big-gun HMS Dreadnought in 1906, instantly making older battleships obsolete and igniting a costly Naval Race.',
    impact: 'By 1914 Britain led 29 to 17 Dreadnoughts while mutual press panic and "We want eight" rallies poisoned Anglo-German trust.',
    bridgeToNext: 'Germany repeatedly tested Britain’s Entente with France in North Africa.',
    keyAgents: ['Kaiser Wilhelm II', 'Admiral Tirpitz', 'Admiral Jacky Fisher'],
    vocabIdx: [0, 1, 2, 3, 4],
  },
  {
    era: 'kt1', stream: 'alliances_rivalry', date: '1905–1914', shortDate: '1905–1914',
    shortTitle: 'Colonies & Pre-War Army Plans',
    title: 'Colonial Rivalry, Schlieffen Plan vs Plan XVII & War Mentality Before 1914',
    specTag: 'Part 1.2 • War Plans', lessonIndex: 1, stageNum: 5,
    catalyst: 'Economic competition and colonial jealousy convinced European general staffs that war was becoming inevitable.',
    turningPoint: 'Germany drafted the rigid Schlieffen Plan to knock out France via Belgium in six weeks, while France relied on Plan XVII.',
    impact: 'Inflexible railway timetables meant mobilisation orders effectively acted as automatic triggers for war.',
    bridgeToNext: 'Morocco twice brought Europe to the brink of war between 1905 and 1911.',
    keyAgents: ['Alfred von Schlieffen', 'European Generals', 'British & German Voters'],
    vocabIdx: [5, 6, 7],
  },
  // L3 (idx 2)
  {
    era: 'kt1', stream: 'alliances_rivalry', date: '1905 & 1911', shortDate: '1905–1911',
    shortTitle: 'First & Second Moroccan Crises',
    title: 'Tangier (1905) & Agadir Gunboat Crisis (1911) Cement Anglo-French Solidarity',
    specTag: 'Part 1.3 • Moroccan Crises', lessonIndex: 2, stageNum: 2,
    catalyst: 'Aiming to break the new Entente Cordiale, Kaiser Wilhelm rode into Tangier (1905) and later sent gunboat Panther to Agadir (1911).',
    turningPoint: 'At the 1906 Algeciras Conference and again during 1911 Agadir, Britain stood solidly behind France—forcing Germany into humiliating retreats.',
    impact: 'Instead of splitting London and Paris, Germany drove Britain and France into secret naval talks by 1912.',
    bridgeToNext: 'Nationalist upheaval inside the crumbling Balkans created an even deadlier flashpoint.',
    keyAgents: ['Kaiser Wilhelm II', 'David Lloyd George', 'French Diplomats'],
    vocabIdx: [0, 1, 2, 3],
  },
  {
    era: 'kt1', stream: 'road_to_1914', date: '1908–1913', shortDate: '1908–1913',
    shortTitle: 'Bosnian Crisis & Balkan Wars',
    title: 'Bosnian Annexation Crisis (1908) & Balkan Wars (1912–13) Turn Serbia into a Powder Keg',
    specTag: 'Part 1.3 • Balkan Flashpoints', lessonIndex: 2, stageNum: 4,
    catalyst: 'Austria-Hungary abruptly annexed Bosnia-Herzegovina in 1908, outraging Pan-Slav Serbia and humiliating Russia under German pressure.',
    turningPoint: 'Following two bloody Balkan Wars (1912–13), victorious Serbia doubled in size while Russia vowed never to back down before Austria again.',
    impact: 'Terrified of Slav nationalism breaking apart its empire, Vienna sought any excuse to crush Serbia permanently.',
    bridgeToNext: 'One pistol shot in Sarajevo soon ignited the final July Crisis.',
    keyAgents: ['Austria-Hungary', 'Serbia & Black Hand', 'Tsar Nicholas II'],
    vocabIdx: [4, 5, 6, 7],
  },
  // L4 (idx 3)
  {
    era: 'kt1', stream: 'road_to_1914', date: '28 Jun 1914', shortDate: 'Jun 1914',
    shortTitle: 'Sarajevo Assassination',
    title: 'Gavrilo Princip & the Black Hand Assassinate Archduke Franz Ferdinand at Sarajevo',
    specTag: 'Part 1.4 • Sarajevo', lessonIndex: 3, stageNum: 1,
    catalyst: 'Serbian-armed Bosnian Serb Black Hand militants plotted to strike when Austrian heir Archduke Franz Ferdinand visited Sarajevo.',
    turningPoint: 'When his open car stalled after an earlier bomb miss, nineteen-year-old Gavrilo Princip shot dead Franz Ferdinand and Duchess Sophie.',
    impact: 'Vienna received Germany’s unconditional Blank Cheque on 5 July and handed Serbia a brutal 48-hour ultimatum.',
    bridgeToNext: 'Secret mobilisation orders turned Balkan revenge into continental war.',
    keyAgents: ['Archduke Franz Ferdinand', 'Gavrilo Princip', 'Black Hand'],
    vocabIdx: [0, 1, 2],
  },
  {
    era: 'kt1', stream: 'road_to_1914', date: '28 Jul–4 Aug 1914', shortDate: 'Aug 1914',
    shortTitle: 'July Crisis & Britain Enters War',
    title: 'July Crisis Mobilisations, Belgian Invasion & British Declaration of War (4 Aug 1914)',
    specTag: 'Part 1.4 • Outbreak of War', lessonIndex: 3, stageNum: 4,
    catalyst: 'Austria bombarded Belgrade on 28 July; Russia mobilised to shield Serbia, prompting Germany to declare war on Russia (1 Aug) and France (3 Aug).',
    turningPoint: 'Demanding Belgian passage for the Schlieffen Plan, Germany invaded neutral Belgium on 4 August—violating the 1839 Treaty of London.',
    impact: 'Britain honoured its "scrap of paper" pledge and declared war on 4 August 1914 as cheering crowds underestimated the coming ordeal.',
    bridgeToNext: 'Germany staked victory on a six-week sweep toward Paris.',
    keyAgents: ['Kaiser Wilhelm II', 'King Albert I', 'Sir Edward Grey'],
    vocabIdx: [3, 4, 5, 6, 7],
  },
  // L5 (idx 4)
  {
    era: 'kt2', stream: 'stalemate_attrition', date: 'Aug–Sep 1914', shortDate: 'Aug–Sep 1914',
    shortTitle: 'Schlieffen Failure & Marne',
    title: 'Belgian Delay at Liège, BEF at Mons & Miracle of the Marne Wreck Schlieffen Plan',
    specTag: 'Part 2.1 • Failure of Schlieffen', lessonIndex: 4, stageNum: 3,
    catalyst: 'Moltke weakened the right wing while Belgian forts at Liège (11 days), rapid BEF fire at Mons, and 10-day Russian mobilisation derailed Germany’s schedule.',
    turningPoint: 'Exhausted outside Paris, Kluck swung east and exposed a gap—broken by French forces (rushed in taxis) and the BEF at the Battle of the Marne (5–12 Sep).',
    impact: 'Germany retreated forty miles to the Aisne ridges and began digging deep defensive trenches.',
    bridgeToNext: 'Both armies dashed northwards seeking an open flank to the sea.',
    keyAgents: ['King Albert’s Belgians', 'Sir John French’s BEF', 'General Joffre'],
    vocabIdx: [0, 1, 2, 3, 4],
  },
  {
    era: 'kt2', stream: 'stalemate_attrition', date: 'Oct–Nov 1914', shortDate: 'Oct–Nov 1914',
    shortTitle: 'Race to the Sea & Trenches',
    title: 'First Ypres, Khudadad Khan’s Defence & Race to the Sea Lock 475-Mile Trench Line',
    specTag: 'Part 2.1 • Race to the Sea', lessonIndex: 4, stageNum: 5,
    catalyst: 'Allied and German armies lunged north-west in succession to seize Channel ports before winter.',
    turningPoint: 'At First Ypres (Oct–Nov 1914), British, French, Belgian, and Indian troops including Sepoy Khudadad Khan VC held the Ypres Salient under savage losses.',
    impact: 'Spades and barbed wire locked a continuous 475-mile trench wall from the Belgian coast to Switzerland for over three years.',
    bridgeToNext: 'New defensive weapons soon made frontal assaults lethally costly.',
    keyAgents: ['BEF & Indian Corps', 'Sepoy Khudadad Khan VC', 'German Armies'],
    vocabIdx: [5, 6, 7],
  },
  // L6 (idx 5)
  {
    era: 'kt2', stream: 'stalemate_attrition', date: '1914–1917', shortDate: '1914–1917',
    shortTitle: 'Trench Warfare & Attrition',
    title: 'Barbed Wire, Machine Guns, Trench Misery & the War of Attrition (1914–1917)',
    specTag: 'Part 2.2 • Trench Warfare', lessonIndex: 5, stageNum: 3,
    catalyst: 'Zig-zagging three-line trench networks across cratered no man’s land gave defenders overwhelming shelter.',
    turningPoint: 'Two Vickers or Maxim machine guns could sweep away entire battalions pinned on rusted barbed wire before reaching enemy parapets.',
    impact: 'Struggling with trench foot, mud, rats, lice, and shell shock, generals fell back on grim attrition to wear down enemy manpower.',
    bridgeToNext: 'Chemists and engineers invented terrifying weapons to break the deadlock.',
    keyAgents: ['Frontline Tommies & Poilus', 'Machine-Gun Crews', 'Medical Orderlies'],
    vocabIdx: [0, 1, 2, 3],
  },
  {
    era: 'kt2', stream: 'stalemate_attrition', date: '1915–1917', shortDate: '1915–1917',
    shortTitle: 'Gas, Barrages, Tanks & Planes',
    title: 'Chlorine/Mustard Gas, Creeping Barrages, Tanks & Aircraft Reconnaissance Evolve',
    specTag: 'Part 2.2 • New Technology', lessonIndex: 5, stageNum: 5,
    catalyst: 'Commanders desperately sought industrial breakthroughs after 1915 rifle assaults failed repeatedly.',
    turningPoint: 'Germany unleashed chlorine (Ypres 1915) and mustard gas, while Allies developed creeping artillery barrages, early tanks (Flers 1916 / Cambrai 1917), and air spotting.',
    impact: 'Early tanks broke down frequently, yet combined artillery, tank, and air experience forged the winning blueprint of 1918.',
    bridgeToNext: 'Massive 1916–17 set-piece battles tested attrition to its horrific limit.',
    keyAgents: ['RFC & German Pilots', 'Royal Tank Corps', 'Ernest Swinton'],
    vocabIdx: [4, 5, 6, 7],
  },
  // L7 (idx 6)
  {
    era: 'kt2', stream: 'stalemate_attrition', date: 'Feb–Nov 1916', shortDate: '1916',
    shortTitle: 'Verdun & The Battle of the Somme',
    title: 'Verdun ("They Shall Not Pass") & Haig’s Somme Offensive (60,000 Day-One Losses)',
    specTag: 'Part 2.3 • Verdun & Somme', lessonIndex: 6, stageNum: 3,
    catalyst: 'Falkenhayn attacked France’s sacred fortress at Verdun (Feb 1916) expressly to "bleed France white", triggering 700,000+ French and German casualties.',
    turningPoint: 'To relieve Verdun, Haig launched the Somme on 1 July 1916—suffering 57,470 British casualties (nearly 20,000 dead) on day one alone.',
    impact: 'Over four months Britain gained six miles at 420,000 casualties—killing over a million men across Verdun and the Somme yet bleeding Germany’s core army.',
    bridgeToNext: 'Still deeper Flanders mud awaited in summer 1917.',
    keyAgents: ['General Philippe Pétain', 'Sir Douglas Haig', 'Pals Battalions & Walter Tull'],
    vocabIdx: [0, 1, 2, 3],
  },
  {
    era: 'kt2', stream: 'stalemate_attrition', date: 'Jul–Nov 1917', shortDate: 'Jul–Nov 1917',
    shortTitle: 'Passchendaele (Third Ypres)',
    title: 'Battle of Passchendaele (1917): Broken Drainage & Liquid Flanders Mud',
    specTag: 'Part 2.3 • Passchendaele', lessonIndex: 6, stageNum: 4,
    catalyst: 'Hoping to capture German U-boat ports on the Belgian coast while French morale staggered after 1917 mutinies, Haig attacked Ypres.',
    turningPoint: 'Millions of British shells shattered ancient drainage ditches just as record rain fell, swallowing soldiers, horses, and tanks inside shell craters.',
    impact: 'Canadian Corps finally took ruined Passchendaele ridge in November after 250,000 Allied casualties—cementing fierce debate over Haig’s generalship.',
    bridgeToNext: 'Meanwhile, Britain tried to outflank stalemate at sea and across distant empires.',
    keyAgents: ['Sir Douglas Haig', 'Canadian Corps', 'Arthur Currie'],
    vocabIdx: [4, 5, 6, 7],
  },
  // L8 (idx 7)
  {
    era: 'kt2', stream: 'stalemate_attrition', date: '1915–1917', shortDate: '1915–1917',
    shortTitle: 'Gallipoli & Wider Global Fronts',
    title: 'Gallipoli Defeat (1915) & Fighting in the Eastern Front, Middle East & Africa',
    specTag: 'Part 2.4 • Gallipoli & Wider War', lessonIndex: 7, stageNum: 2,
    catalyst: 'Backing Churchill’s plan to knock out Turkey and supply Russia, British and ANZAC forces stormed Gallipoli after March naval mines alerted defenders.',
    turningPoint: 'Mustafa Kemal’s Ottoman defenders pinned ANZAC landings on steep cliffs until January 1916 evacuation—while fighting raged in Russia, Mesopotamia, Jerusalem, and Africa.',
    impact: 'Gallipoli cost 250,000 Allied casualties and Churchill’s post, while global fronts tied down millions and claimed tens of thousands of African porters.',
    bridgeToNext: 'Far away in the North Sea and Atlantic, ships settled the economic siege.',
    keyAgents: ['Mustafa Kemal', 'ANZAC & Indian Troops', 'T. E. Lawrence & African Porters'],
    vocabIdx: [0, 1, 2, 3],
  },
  {
    era: 'kt2', stream: 'stalemate_attrition', date: '1915–1917', shortDate: '1916–1917',
    shortTitle: 'Jutland, U-Boats & Convoys',
    title: 'Battle of Jutland (1916), Lusitania, Unrestricted U-Boats & May 1917 Convoys',
    specTag: 'Part 2.4 • War at Sea', lessonIndex: 7, stageNum: 5,
    catalyst: 'Britain’s North Sea blockade choked German food and nitrates, prompting Germany’s High Seas Fleet sortie at Jutland and U-boat attacks including RMS Lusitania (1915).',
    turningPoint: 'Although Britain lost more ships at Jutland (1916), Germany’s surface fleet never sailed again; when 1917 U-boats left Britain with six weeks’ wheat, Lloyd George forced armed convoys.',
    impact: 'Depth charges and US escort destroyers cut convoy losses below 1%, preserving Britain’s blockade until Germany starved.',
    bridgeToNext: 'Two 1917 revolutions and shocks overturned the global balance of forces.',
    keyAgents: ['Admiral John Jellicoe', 'David Lloyd George', 'Royal Navy & U-Boats'],
    vocabIdx: [4, 5, 6, 7],
  },
  // L9 (idx 8)
  {
    era: 'kt3', stream: 'turning_victory_1918', date: 'Nov 1917–Mar 1918', shortDate: '1917–1918',
    shortTitle: 'Bolshevik Exit & Brest-Litovsk',
    title: 'Bolshevik Revolution (Nov 1917) & Treaty of Brest-Litovsk (Mar 1918) Free German Divisions',
    specTag: 'Part 3.1 • Russia’s Exit', lessonIndex: 8, stageNum: 2,
    catalyst: 'Staggering losses and famine swept Lenin’s Bolsheviks to power in November 1917 promising "Peace, Land, and Bread".',
    turningPoint: 'Under the harsh March 1918 Treaty of Brest-Litovsk, Russia surrendered Ukraine, Poland, and the Baltic states—freeing over fifty German divisions for France.',
    impact: 'Germany briefly held a 192-to-178 division lead in the west—yet exposed Berlin’s ruthless terms to watching Allied nations.',
    bridgeToNext: 'Fortunately for exhausted Britain and France, Germany had already provoked America.',
    keyAgents: ['Vladimir Lenin', 'Bolsheviks', 'German High Command'],
    vocabIdx: [0, 1],
  },
  {
    era: 'kt3', stream: 'turning_victory_1918', date: 'Apr 1917–1918', shortDate: '1917–1918',
    shortTitle: 'USA Enters War: Loans & Troops',
    title: 'Zimmermann Telegram & Unrestricted U-Boats Bring US Entry (Apr 1917) & Two Million Doughboys',
    specTag: 'Part 3.1 • Entry of USA', lessonIndex: 8, stageNum: 4,
    catalyst: 'Germany’s February 1917 return to unrestricted submarine warfare and British decryption of the Zimmermann Telegram plotting a Mexican attack enraged Americans.',
    turningPoint: 'President Woodrow Wilson declared war on 6 April 1917, rushing $7 billion in loans, convoy escorts, and 10,000 fresh doughboys daily by summer 1918.',
    impact: 'Lifted weary British and French morale immediately while forcing Ludendorff into a desperate early gamble.',
    bridgeToNext: 'Ludendorff had just one spring window to beat the arriving American millions.',
    keyAgents: ['Woodrow Wilson', 'Arthur Zimmermann', 'American Doughboys'],
    vocabIdx: [2, 3, 4, 5, 6, 7],
  },
  // L10 (idx 9)
  {
    era: 'kt3', stream: 'turning_victory_1918', date: '21 Mar–Apr 1918', shortDate: 'Mar–Apr 1918',
    shortTitle: 'Spring Offensive & Stormtroopers',
    title: 'Ludendorff’s Operation Michael (March 1918): Stormtroopers Shatter Trench Deadlock',
    specTag: 'Part 3.2 • Spring Offensive', lessonIndex: 9, stageNum: 2,
    catalyst: 'Massing divisions freed from the Eastern Front before US armies could fight, Ludendorff aimed to split British and French forces.',
    turningPoint: 'Using five-hour surprise barrages, fog, and fast stormtrooper squads bypassing strongpoints, Operation Michael drove forty miles across the Somme.',
    impact: 'Restored open warfare across France for the first time since 1914 and brought big guns within shelling range of Paris.',
    bridgeToNext: 'Rapid movement quickly exposed Germany’s fatal supply and exhaustion limits.',
    keyAgents: ['General Erich Ludendorff', 'German Sturmtruppen', 'Douglas Haig'],
    vocabIdx: [0, 1, 2, 3],
  },
  {
    era: 'kt3', stream: 'turning_victory_1918', date: 'May–Jul 1918', shortDate: 'Jul 1918',
    shortTitle: 'Second Marne Halts Offensive',
    title: 'Overstretched Supplies, 800,000 Losses & Defeat at the Second Battle of the Marne (Jul 1918)',
    specTag: 'Part 3.2 • Second Marne', lessonIndex: 9, stageNum: 5,
    catalyst: 'Racing ahead of artillery and petrol-starved supply lines—often halting to loot full Allied food depots—starving stormtroopers lost 800,000 soldiers.',
    turningPoint: 'United under Supreme Commander Marshal Ferdinand Foch, French, British, American, and Commonwealth troops smashed Germany’s last lunge at the Second Battle of the Marne (July 1918).',
    impact: 'With 1,000+ tanks and millions of Americans backing Foch, Germany lost the initiative permanently.',
    bridgeToNext: 'Foch immediately pivoted to a relentless combined-arms counter-offensive.',
    keyAgents: ['Marshal Ferdinand Foch', 'AEF & French Armies', 'Starving Stormtroopers'],
    vocabIdx: [4, 5, 6, 7],
  },
  // L11 (idx 10)
  {
    era: 'kt3', stream: 'turning_victory_1918', date: '8 Aug 1918', shortDate: 'Aug 1918',
    shortTitle: 'Amiens: Black Day of German Army',
    title: 'Battle of Amiens (8 August 1918): Mature Combined-Arms Tactics Break German Morale',
    specTag: 'Part 3.3 • Amiens', lessonIndex: 10, stageNum: 1,
    catalyst: 'Acting under Foch’s unified command, Haig secretly concentrated 2,000 guns, 500 tanks, RAF squadrons, and Dominion troops outside Amiens.',
    turningPoint: 'Silent sound-ranged barrages and combined-arms Mark V tanks, Whippets, RAF strafing, and Australian/Canadian infantry gained seven miles and captured 16,000 Germans in one day.',
    impact: 'Ludendorff admitted 8 August was "the black day of the German army" as German regiments surrendered in droves.',
    bridgeToNext: 'Rolling Allied punches prevented tired German reserves from resting.',
    keyAgents: ['Marshal Ferdinand Foch', 'Sir Douglas Haig', 'Australian & Canadian Corps'],
    vocabIdx: [0, 1, 2, 3],
  },
  {
    era: 'kt3', stream: 'turning_victory_1918', date: 'Aug–Nov 1918', shortDate: 'Sep–Nov 1918',
    shortTitle: 'Hundred Days & Hindenburg Line',
    title: 'Hundred Days Offensive, St Quentin Canal & Fall of Germany’s Allies (Sep–Nov 1918)',
    specTag: 'Part 3.3 • Hundred Days', lessonIndex: 10, stageNum: 3,
    catalyst: 'Foch ordered staggered attacks across the whole front backed by US lorries, rail repairs, and 140,000 Chinese Labour Corps workers.',
    turningPoint: 'On 29 September 1918 British, Australian, and US forces swam and bridged the St Quentin Canal, smashing the concrete Hindenburg Line—the day Bulgaria surrendered.',
    impact: 'The Ottoman Empire (30 Oct) and Austria-Hungary (3 Nov) collapsed rapidly, leaving Germany isolated and beaten militarily.',
    bridgeToNext: 'Starvation inside Germany ignited revolution against the Kaiser.',
    keyAgents: ['Allied Combined-Arms Forces', 'Chinese Labour Corps', 'Bulgaria, Turkey & Austria'],
    vocabIdx: [4, 5, 6, 7],
  },
  // L12 (idx 11)
  {
    era: 'kt3', stream: 'turning_victory_1918', date: 'Oct–9 Nov 1918', shortDate: 'Nov 1918',
    shortTitle: 'Kiel Mutiny & Kaiser Abdicates',
    title: 'Blockade Famine, Kiel Mutiny & German Revolution Force Kaiser Wilhelm’s Abdication (9 Nov 1918)',
    specTag: 'Part 3.4 • Collapse & Abdication', lessonIndex: 11, stageNum: 3,
    catalyst: 'After the 1916–17 Turnip Winter and 750,000+ civilian deaths, Hindenburg demanded peace in early October while High Seas Fleet admirals ordered a suicidal last fleet battle.',
    turningPoint: 'Sailors sparked the late-October/November Kiel Mutiny, spreading workers’ councils across Germany until Philipp Scheidemann proclaimed a Republic and Kaiser Wilhelm II abdicated on 9 November.',
    impact: 'Destroyed imperial rule in Berlin as the army refused to fire on citizens and civilian ministers stepped in to request truce terms.',
    bridgeToNext: 'Civilian delegates travelled quietly to Compiègne Forest to silence the guns.',
    keyAgents: ['Kiel Sailors & Workers', 'Kaiser Wilhelm II', 'Philipp Scheidemann'],
    vocabIdx: [0, 1, 2, 3, 4, 6],
  },
  {
    era: 'kt3', stream: 'turning_victory_1918', date: '11 Nov 1918', shortDate: '11 Nov 1918',
    shortTitle: 'Compiègne Armistice Ends WWI',
    title: 'Armistice Signed at Compiègne (11 November 1918) as Sea Power, US Aid & 1918 Tactics Win',
    specTag: 'Part 3.4 • Armistice', lessonIndex: 11, stageNum: 4,
    catalyst: 'President Wilson refused to negotiate with military autocrats, leaving civilian Matthias Erzberger facing Marshal Foch’s severe surrender demands.',
    turningPoint: 'Signed at 5:00 a.m. in Foch’s railway carriage, the Armistice ended WWI fighting at 11:00 a.m. on 11 November 1918 while forcing Germany to surrender heavy guns and its fleet.',
    impact: 'Disproved later right-wing "stab in the back" lies: Germany fell to linked exhaustion from the blockade, US entry, and Foch’s 1918 military victories.',
    bridgeToNext: 'Silence settled over 475 miles of shattered Western Front trenches.',
    keyAgents: ['Matthias Erzberger', 'Marshal Ferdinand Foch', 'Soldiers Across All Fronts'],
    vocabIdx: [5, 7],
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
      id: `aqa_conflict_ww1_ms_${String(i + 1).padStart(2, '0')}`,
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
    courseTitle: 'Conflict and Tension: The First World War, 1894–1918',
    eyebrow: 'AQA GCSE 8145/1B/A (PAPER 1B) • CHRONOLOGICAL & 4-STRAND THEMATIC TIMELINE • 24 MILESTONES',
    beatLabels: {
      catalyst: '1. Trigger / Cause',
      turningPoint: '2. Key Crisis / Turning Point',
      impact: '3. Military & Diplomatic Consequence (Q3/Q4)',
      bridgeBadge: '🔗 Chronological Bridge',
    },
    streamFilters: [
      { id: 'alliances_rivalry', label: 'Alliances & Rivalry (1894–1911)' },
      { id: 'road_to_1914', label: 'Balkans & July Crisis (1908–1914)' },
      { id: 'stalemate_attrition', label: 'Trench Stalemate & Wider War (1914–1917)' },
      { id: 'turning_victory_1918', label: '1917 Shifts, 1918 Offensives & Armistice' },
    ],
    eras: [
      {
        id: 'kt1',
        code: 'Part 1',
        badge: 'PART 1 (KT1)',
        pillLabel: 'Part 1: Causes of WWI (1894–1914)',
        title: 'Part 1: The Causes of the First World War, 1894–1914',
        color: '#1d4ed8',
        accent: '#2563eb',
        softBg: '#eff6ff',
        softBorder: '#bfdbfe',
      },
      {
        id: 'kt2',
        code: 'Part 2',
        badge: 'PART 2 (KT2)',
        pillLabel: 'Part 2: Stalemate (1914–1917)',
        title: 'Part 2: The First World War: Stalemate, 1914–1917',
        color: '#b91c1c',
        accent: '#dc2626',
        softBg: '#fef2f2',
        softBorder: '#fecaca',
      },
      {
        id: 'kt3',
        code: 'Part 3',
        badge: 'PART 3 (KT3)',
        pillLabel: 'Part 3: Ending the War (1917–1918)',
        title: 'Part 3: Ending the War, 1917–1918',
        color: '#047857',
        accent: '#059669',
        softBg: '#ecfdf5',
        softBorder: '#a7f3d0',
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
    { badge: 'CAUSAL DRIVER', stem: 'Driven by ____________, European powers moved to' },
    { badge: 'KEY MECHANISM', stem: 'Through ____________ and ____________, military strategy' },
    { badge: 'DIRECT IMPACT', stem: 'Consequently, ____________ escalated the conflict by' },
  ],
  [
    { badge: 'CONTRASTING VIEW', stem: 'Whereas ____________ sought ____________, ____________ instead' },
    { badge: 'TURNING POINT', stem: 'Once ____________ occurred, battlefield stalemate' },
    { badge: 'SIGNIFICANCE', stem: 'This proved decisive for ____________ by showing' },
  ],
  [
    { badge: 'CRISIS TRIGGER', stem: 'Triggered by ____________, leaders in Berlin and London' },
    { badge: 'TACTICAL SHIFT', stem: 'By combining ____________ with ____________, armies gained' },
    { badge: 'LONG-TERM LEGACY', stem: 'Over time, ____________ reshaped the war by' },
  ],
  [
    { badge: 'CORE FEATURE', stem: 'A central weakness of ____________ was ____________, which' },
    { badge: 'BATTLEFIELD TEST', stem: 'Faced with ____________, commanders responded by' },
    { badge: 'CONSEQUENCE', stem: 'For ordinary soldiers and civilians, ____________ meant' },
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
          bullet: 'Completes the arc from the 1894 Alliance System through trench stalemate to the November 1918 Armistice',
        });
      }

      if (prevWb) {
        context.push({
          hint: `Builds on Stage ${stageNum - 1}`,
          bullet: `Links back to ${capWords(prevWb.title, 6)} → trace how one development led to the next`,
        });
      } else {
        context.push({
          hint: `AQA Paper 1B ${lesson.prefix}`,
          bullet: `Anchor specific names and dates from ${stripParens(wb.date)} for top AO1 and AO2 marks`,
        });
      }

      const stems = STEM_FAMILIES[(lIdx * 2 + sIdx) % STEM_FAMILIES.length];
      const watchOut = capWords(
        `Stay inside ${wb.date} and link ${cueTerms[0]} directly to international tension or stalemate with exact dates`,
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
    1: { label: 'Part 1: Causes of WWI 1894–1914', dateChip: '1894–1914', side: 'left', color: '#1d4ed8', search: 'Alliance' },
    2: { label: 'Part 2: Stalemate 1914–1917', dateChip: '1914–1917', side: 'right', color: '#b91c1c', search: 'Schlieffen' },
    3: { label: 'Part 3: Ending the War 1917–18', dateChip: '1917–1918', side: 'left', color: '#047857', search: 'Armistice' },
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
    optionCode: '8145/1B/A',
    paperType: 'AQA Paper 1B',
    paperLabel: 'AQA Paper 1 · Section B (Wider World Depth Study)',
    courseTitle: 'Conflict and Tension: The First World War, 1894–1918',
    examDateBoundary: '1894–1918',
    disclaimer: 'Aligned to AQA GCSE (9–1) History (8145/1B/A). Independent educational resource — not endorsed by AQA.',
    contextBoundaryNote:
      'Covers international rivalries and warfare from the 1894 Franco-Russian Alliance through pre-war crises, trench stalemate (1914–1917), and the 11 November 1918 Armistice.',
    root: {
      id: 'root',
      tier: 0,
      label: 'First World War 1894–1918',
      subLabel: 'AQA 8145/1B/A',
      dateChip: '1894–1918',
      gloss:
        'Twenty-four years from the rival European Alliance System, Naval Race, and Moroccan/Balkan Crises through Sarajevo and four years of industrial stalemate to 1917 shifts, 1918 combined-arms victories, and the Armistice.',
      children: ktChildren,
    },
  };
}

// ============================================================================
// 4. SPECIFICATION TREE (`spec_trees/aqa_conflict_ww1.json`)
// ============================================================================
function buildSpecTreeSidecar() {
  const rescueTop10 = [
    {
      year: '1882–1907',
      event: 'The Alliance System: Triple Alliance & Triple Entente',
      significance:
        'Bismarck linked Germany, Austria-Hungary, and Italy in 1882; Britain ended Splendid Isolation via the 1904 Entente Cordiale and 1907 Triple Entente with France and Russia.',
    },
    {
      year: '1898–1914',
      event: 'Weltpolitik, Dreadnoughts & Rigid Mobilisation Plans',
      significance:
        'Kaiser Wilhelm II’s Navy Laws and HMS Dreadnought (1906) triggered a 29–17 naval race alongside colonial friction, the Schlieffen Plan, and Plan XVII.',
    },
    {
      year: '1905–1913',
      event: 'Moroccan Crises (1905, 1911), Bosnian Crisis & Balkan Wars',
      significance:
        'Tangier and Agadir deepened Anglo-French ties rather than breaking them, while Austria’s 1908 Bosnian annexation and 1912–13 Balkan Wars stoked Slav nationalism and Russian anger.',
    },
    {
      year: 'Jun–Aug 1914',
      event: 'Sarajevo Assassination, July Crisis & Invasion of Belgium',
      significance:
        'Gavrilo Princip’s killing of Franz Ferdinand led to Germany’s Blank Cheque, Austria’s ultimatum, secret Russian mobilisation, and Britain declaring war on 4 August when Germany invaded Belgium.',
    },
    {
      year: 'Aug–Nov 1914',
      event: 'Failure of the Schlieffen Plan, Marne & Race to the Sea',
      significance:
        'Moltke’s changes, Liège resistance, BEF rifle fire at Mons, rapid Russian mobilisation, the Battle of the Marne, and First Ypres locked 475 miles of trenches from Belgium to Switzerland.',
    },
    {
      year: '1914–1917',
      event: 'Trench Warfare, Attrition & New Weapons',
      significance:
        'Barbed wire and machine guns gave defenders dominance while soldiers endured mud, lice, and shell shock; armies tested heavy artillery, creeping barrages, poison gas, tanks, and aircraft.',
    },
    {
      year: '1916–1917',
      event: 'Verdun, the Somme (1916) & Passchendaele (1917)',
      significance:
        'Falkenhayn tried to bleed France white at Verdun; Haig lost 57,470 men on 1 July 1916 at the Somme, and Passchendaele sank into flooded craters after shattering drainage.',
    },
    {
      year: '1915–1917',
      event: 'Gallipoli, Wider Global Fronts, Jutland & Convoys',
      significance:
        'Mustafa Kemal halted ANZAC landings at Gallipoli (1915); Jutland (1916) kept Britain’s blockade intact while May 1917 convoys defeated Germany’s unrestricted U-boats.',
    },
    {
      year: '1917–1918',
      event: 'Bolshevik Revolution, Brest-Litovsk & Entry of the USA',
      significance:
        'Lenin exited via the harsh March 1918 Treaty of Brest-Litovsk freeing fifty German divisions, yet U-boats and the Zimmermann Telegram brought US loans, convoy escorts, and two million doughboys.',
    },
    {
      year: 'Mar–Nov 1918',
      event: 'Spring Offensive, Amiens, Hundred Days, Revolution & Armistice',
      significance:
        'Ludendorff’s stormtroopers outran supplies and fell at the Second Marne; Foch and Haig’s combined-arms Amiens and Hundred Days smashed the Hindenburg Line while the blockade and Kiel Mutiny ended in the 11 November Armistice.',
    },
  ];

  const fences = {
    1: {
      fence: '1894–4 Aug 1914',
      warn: 'Part 1 covers causes up to Britain declaring war on 4 August 1914—do not jump ahead into trench battles or 1919 treaties.',
    },
    2: {
      fence: 'Aug 1914–1917',
      warn: 'Part 2 examines why stalemate gripped the Western Front (1914–17), key battles (Verdun, Somme, Passchendaele), Gallipoli, and the War at Sea.',
    },
    3: {
      fence: '1917–11 Nov 1918',
      warn: 'Part 3 ends cleanly with the 11 November 1918 Compiègne Armistice—1919 Paris Peacemaking and Versailles sit outside Option 1B/A.',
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
            lensType: 'AQA Paper 1 Sec B (8145/1B/A)',
            points: [
              { label: 'Q1 Source Analysis (4m)', text: `Combine 1–2 concrete details from Source A with contextual knowledge on ${lesson.workbook_stages[0].title.toLowerCase()}.` },
              { label: 'Q2 Utility of Sources B & C (12m)', text: `Evaluate content, provenance at exact date, and own knowledge on BOTH sources plus a balanced verdict.` },
              { label: 'Q3 Write an Account (8m)', text: `Trace 2–3 linked causal phases showing how events increased tension or changed warfare.` },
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
            `${lesson.narrative_blocks[4].level_4} — ${cleanPoints.slice(Math.ceil(cleanPoints.length / 2)).join('; ').replace(/[()]/g, '')}.`,
          ],
          examLens: {
            lensType: 'AQA Paper 1 Sec B (8145/1B/A)',
            points: [
              { label: 'Q2 Utility (12m)', text: `Never judge a wartime source with unfair hindsight; explain wartime propaganda or eyewitness perspective fairly.` },
              { label: 'Q3 Account (8m)', text: `Connect turning points across ${lesson.visual_story_sheet.datesBadge} to wider crisis or victory.` },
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
    optionCode: '8145/1B/A',
    paperLabel: 'AQA Paper 1 · Section B (Wider World Depth Study)',
    courseTitle: 'Conflict and Tension: The First World War, 1894–1918',
    examDateBoundary: '1894–1918',
    disclaimer: 'Aligned to AQA GCSE (9–1) History (8145/1B/A). Independent educational resource — not endorsed by AQA.',
    nonExaminedContextNote:
      'German unification (1871) and Bismarck’s 1879/1882 treaties explain the background to the 1894 Alliance System; the 1919 Treaty of Versailles lies outside Option 1B/A.',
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
        idx === 5 || idx === 6
          ? 'Present trench conditions, shell shock, poison gas, and catastrophic casualties at Verdun, the Somme, and Passchendaele with calm historical respect and zero sensational gore.'
          : idx === 7
            ? 'Highlight global participation across Gallipoli (ANZAC, Indian, Turkish) and Africa (over one million African porters) without romanticising imperial warfare.'
            : idx === 11
              ? 'Handle German civilian malnutrition during the Turnip Winter and Allied blockade responsibly, distinguishing genuine military surrender from post-war political myths.'
              : null,
      source_context: l.teacher_notes.source_context,
    };
  });

  return {
    unit_id: UNIT_ID,
    unit_overview: {
      curriculum_focus:
        'AQA GCSE (9–1) History Paper 1 Section B Option BA: Conflict and Tension: The First World War, 1894–1918 (8145/1B/A).',
      disciplinary_threads:
        'Strict AQA Paper 1B Tariffs (40 marks + 4 SPaG = 44 marks, 60 mins): Q1 Source A supports/opposes — How do you know? (4m), Q2 How useful are Sources B and C? (12m), Q3 Write an account of how X caused crisis/stalemate/defeat (8m), Q4 Statement evaluation essay (16m + 4 SPaG).',
      non_specialist_summary:
        'AQA Option 1B/A traces the origins, fighting, and resolution of the First World War: Part 1 Causes (Triple Alliance vs Triple Entente, Weltpolitik & Dreadnoughts, Morocco & Balkans, Sarajevo & July Crisis), Part 2 Stalemate (Schlieffen Plan, Marne, trench weapons/technology, Verdun, Somme, Passchendaele, Gallipoli & War at Sea), and Part 3 Ending the War (Bolshevik exit & US entry, 1918 Spring Offensive, Amiens & Hundred Days, Blockade, Kiel Mutiny & Armistice).',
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
 * ARENA FOUR CORNERS: Conflict and Tension: The First World War, 1894–1918 (aqa_conflict_ww1)
 * 12 Curated Evaluative Historical Debates across Parts 1–3 (AQA 8145/1B/A).
 */
export const AQA_CONFLICT_WW1_CORNERS = ${JSON.stringify(out, null, 2)};\n`;
}

const STANDOFF_DEBATES = [
  {
    prompt: 'Did the Alliance System Keep Europe Peaceful Until 1914 or Make World War Unavoidable?',
    left: { name: 'Historian A: Escalation Trap', title: 'Rival Blocs & Rigid Promises', points: ['Splitting Europe into Triple Alliance and Triple Entente linked Russia, France, and Germany into automatic escalation.', 'Secret military timetables left zero pause when a regional Balkan spark occurred in 1914.'] },
    right: { name: 'Historian B: Balance Until 1914', title: 'Deterrence Survived Crises', points: ['The Triple Entente was a loose diplomatic understanding, not a binding military alliance for Britain.', 'Europe’s powers resolved both Moroccan Crises and the 1912–13 Balkan Wars peacefully until statesmen chose war in July 1914.'] },
  },
  {
    prompt: 'What Poisoned Anglo-German Trust More Before 1914: Tirpitz’s Naval Race or Colonial & Economic Rivalry?',
    left: { name: 'Historian A: Naval Challenge', title: 'Dreadnoughts & Risk Theory', points: ['Germany had tiny coasts yet built a North Sea fleet aimed directly at Britain’s vital sea lifelines.', 'The 1906 Dreadnought race and "We want eight" rallies turned British public opinion firmly anti-German.'] },
    right: { name: 'Historian B: Global Ambition', title: 'Weltpolitik & Industrial Competition', points: ['Kaiser Wilhelm’s Weltpolitik demanded a "place in the sun" and threatened French and British colonies.', 'Germany outproducing Britain in steel and chemicals fed deep economic anxiety long before Dreadnoughts.'] },
  },
  {
    prompt: 'Which Region Brought Europe Closer to War (1905–1913): Morocco or the Balkans?',
    left: { name: 'Historian A: Moroccan Tests', title: 'Tangier & Agadir Confrontation', points: ['Germany twice threatened France openly in North Africa and sent gunboat Panther in 1911.', 'Prompted Anglo-French naval talks and Lloyd George’s Mansion House war warning.'] },
    right: { name: 'Historian B: Balkan Powder Keg', title: 'Bosnia (1908) & Slav Nationalism', points: ['Austria’s annexation of Bosnia and the 1912–13 Balkan Wars locked Russia and Austria-Hungary into deadly rivalry.', 'Russian humiliation in 1908 meant St Petersburg vowed never to abandon Serbia again.'] },
  },
  {
    prompt: 'Who Bore Greatest Blame for July 1914: Germany’s Blank Cheque or Austria-Hungary & Serbia?',
    left: { name: 'Historian A: Berlin’s Blank Cheque', title: 'German Encirclement Gamble', points: ['Germany’s 5 July Blank Cheque urged Vienna to crush Serbia before Russia finished rail rearmament.', 'The Schlieffen Plan forced Germany to strike France via Belgium first, guaranteeing British entry.'] },
    right: { name: 'Historian B: Vienna & Balkan Sparks', title: 'Sarajevo & Austrian Ultimatum', points: ['Black Hand officers in Belgrade armed Gavrilo Princip to murder Franz Ferdinand on 28 June.', 'Austria drafted an unacceptable ultimatum and shelled Belgrade despite Serbia accepting nearly every demand.'] },
  },
  {
    prompt: 'What Doomed Germany’s Schlieffen Plan in 1914: Moltke’s Mistakes or Allied Resistance?',
    left: { name: 'Historian A: German Flaws', title: 'Weakened Wing & Supply Stretch', points: ['Moltke stripped the Belgian right wing before 1914 and pulled two corps east during the advance.', 'Foot-marching columns outran ammunition and food far ahead of torn railway lines.'] },
    right: { name: 'Historian B: Fighting Back', title: 'Liège, Mons, Russia & Marne', points: ['Belgian demolition and eleven days at Liège wrecked the rigid six-week timetable.', 'Rapid Russian mobilisation, the BEF at Mons, and the Marne counter-attack forced trench retreat.'] },
  },
  {
    prompt: 'Why Did Trenches Stay Deadlocked (1914–1917): Defensive Weapons or Commander Conservatism?',
    left: { name: 'Historian A: Power of Defence', title: 'Wire, Machine Guns & Mud', points: ['Deep three-line dugouts, barbed wire, and rapid machine guns shattered exposed infantry waves.', 'Early tanks broke down frequently and radios did not exist to coordinate creeping advances.'] },
    right: { name: 'Historian B: Slow Adaptation', title: 'Heavy Warning Barrages', points: ['Week-long artillery bombardments warned German defenders and churned ground into impassable craters.', 'Commanders relied too long on rigid waves before learning surprise combined-arms tactics in 1918.'] },
  },
  {
    prompt: 'Was Douglas Haig Right to Fight Big Attrition Battles on the Somme and Passchendaele?',
    left: { name: 'Historian A: Grim Necessity', title: 'Relieving Verdun & Bleeding Germany', points: ['France begged Britain to relieve Verdun in 1916 and needed breathing room after 1917 mutinies.', 'Somme and Third Ypres bled Germany’s irreplaceable officer and NCO core, wearing Berlin down.'] },
    right: { name: 'Historian B: Costly Misjudgement', title: '57,470 Day-One Losses & Mud', points: ['Day one of the Somme lost nearly 20,000 dead behind unbroken wire after poor shell planning.', 'Continuing Passchendaele into October–November swamp mud cost 250,000 casualties for tiny ground.'] },
  },
  {
    prompt: 'Which Front Outside France Mattered Most: The War at Sea or Gallipoli & Eastern Theatres?',
    left: { name: 'Historian A: Sea Lifeline', title: 'Blockade, Jutland & Convoys', points: ['Jutland penned Germany’s High Seas Fleet in port so Britain’s blockade starved German war industry.', 'May 1917 convoys thwarted Germany’s final submarine attempt to starve Britain out.'] },
    right: { name: 'Historian B: Global Manpower Tie-Down', title: 'Eastern Front & Middle East', points: ['Russia tied down over a million German troops until 1918 while draining Austria-Hungary.', 'Ottoman defeats across Mesopotamia and Palestine in 1917 fractured Germany’s southern coalition.'] },
  },
  {
    prompt: 'What Shifted the War More in 1917: Russia Leaving or the USA Entering?',
    left: { name: 'Historian A: Brest-Litovsk Window', title: 'Fifty Divisions Freed Westward', points: ['Lenin’s exit let Germany shift fifty divisions to gain a 192–178 lead for spring 1918.', 'Brought Britain and France perilously close to splitting apart in March–April 1918.'] },
    right: { name: 'Historian B: American Weight', title: '$7bn Credit, Convoys & 2m Troops', points: ['US loans rescued bankrupt Allies immediately in spring 1917 while destroyers bolstered convoys.', 'Ten thousand fresh doughboys daily shattered German civilian morale and doomed Ludendorff’s gamble.'] },
  },
  {
    prompt: 'Why Did Ludendorff’s 1918 Spring Offensive Collapse: Internal Supply Limits or Allied Leadership?',
    left: { name: 'Historian A: German Overstretch', title: 'No Petrol & 800k Losses', points: ['Stormtroopers outran horse-drawn guns and starved, looting British food depots instead of advancing.', 'Losing 800,000 irreplaceable shock troops left Germany hollowed out by July.'] },
    right: { name: 'Historian B: Allied Resilience', title: 'Foch Unified & Second Marne', points: ['Elevating Marshal Foch as unified Supreme Commander halted fragmented Allied retreats.', 'Fresh US, French, and British divisions crushed Germany’s exhausted flank at the Second Marne.'] },
  },
  {
    prompt: 'What Made the 1918 Hundred Days Decisive: Combined-Arms Technology or Foch’s Staggered Strategy?',
    left: { name: 'Historian A: Four-Weapon Harmony', title: 'Sound-Ranging, Tanks & RAF', points: ['Silent surprise creeping barrages, 500 Mark V/Whippet tanks, and RAF planes smashed enemy guns.', 'Solved the trench stalemate at Amiens where 16,000 Germans surrendered in one day.'] },
    right: { name: 'Historian B: Relentless Tempo', title: 'Whole-Front Rolling Blows', points: ['Foch paused stalled sectors and struck elsewhere so depleted German reserves could never recover.', 'Powered by US lorries, rail repairs, and 140,000 Chinese Labour Corps workers.'] },
  },
  {
    prompt: 'What Ultimately Forced Germany to Surrender in November 1918: The Naval Blockade or Military Defeat?',
    left: { name: 'Historian A: Blockade & Mutiny', title: 'Turnip Winter & Home Collapse', points: ['Four years of sea blockade killed 750,000+ civilians and stripped stormtroopers of petrol and tyres.', 'Triggered strikes, the Kiel Mutiny, and the 9 November German Revolution ousting the Kaiser.'] },
    right: { name: 'Historian B: Battlefield Knockout', title: 'Hundred Days & Hindenburg Confession', points: ['Amiens and the St Quentin Canal broke the Hindenburg Line while Bulgaria, Turkey, and Austria fell.', 'Hindenburg told politicians on 3 October the front was lost—disproving "stab in the back" lies.'] },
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
 * ARENA STANDOFFS: Conflict and Tension: The First World War, 1894–1918 (aqa_conflict_ww1)
 * 12 Respectful Historiographical Evaluation Debates across Parts 1–3 (AQA 8145/1B/A).
 * Strictly historian-vs-historian analytical framing.
 */
export const AQA_CONFLICT_WW1_STANDOFFS = ${JSON.stringify(out, null, 2)};\n`;
}

// 12 Unseen AQA Paper 1B Additional Practice Questions across Lessons 1–12
const EXTRA_BANK_ITEMS = [
  {
    lesson: 'lesson_1', qCode: 'Q3', type: 'aqa_account_8', marks: 8, targetMins: 10,
    questionText: 'Write an account of how the European Alliance System developed between 1882 and 1907.',
    l1: 'Germany, Austria-Hungary, and Italy made the Triple Alliance in 1882. Then France, Russia, and Britain joined the Triple Entente by 1907.',
    l2: 'In 1882 Chancellor Bismarck formed the Triple Alliance linking Germany, Austria-Hungary, and Italy to isolate France, yet when Kaiser Wilhelm II dropped Germany’s Russian treaty in 1890, France and Russia forged the 1894 Franco-Russian Alliance. Finally, Britain abandoned Splendid Isolation after the Boer War, signing the 1904 Entente Cordiale with France and the 1907 Triple Entente with Russia.',
    l4: '<p>Between 1882 and 1907, Europe’s great powers sorted themselves into two rival diplomatic camps across three decisive stages. First, seeking to isolate France after 1871, German Chancellor Otto von Bismarck forged the 1882 Triple Alliance tying Germany, Austria-Hungary, and Italy to mutual military aid. Yet once young Kaiser Wilhelm II dismissed Bismarck and allowed Germany’s treaty with Russia to lapse in 1890, isolated France poured loans into St Petersburg and sealed the 1894 Franco-Russian Alliance—confronting Germany with a dangerous two-front threat.</p><p>Second, Britain found its nineteenth-century policy of Splendid Isolation dangerously exposed during the 1899–1902 Boer War, when European powers sympathised with the Boers while Kaiser Wilhelm II expanded Germany’s navy. Seeking reliable colonial agreements, King Edward VII and British ministers settled North African disputes with Paris in the April 1904 Entente Cordiale.</p><p>Third, alarmed by Germany’s aggression during the 1905 Moroccan Crisis, Britain resolved Asian border tensions with Russia to complete the August 1907 Triple Entente. Although Britain’s Entente promised diplomatic friendship rather than automatic war, two suspicious armed camps now stood ready across Europe.</p>',
  },
  {
    lesson: 'lesson_2', qCode: 'Q3', type: 'aqa_account_8', marks: 8, targetMins: 10,
    questionText: 'Write an account of how Anglo-German naval and colonial rivalry increased tension in Europe before 1914.',
    l1: 'Kaiser Wilhelm II wanted colonies and built big warships under Tirpitz. Britain launched HMS Dreadnought in 1906 and raced Germany, increasing suspicion.',
    l2: 'Kaiser Wilhelm II’s Weltpolitik demanded global colonies and prestige, backed by Admiral Tirpitz’s 1898 and 1900 Navy Laws challenging Britain’s Two-Power Standard. Britain responded in 1906 by launching HMS Dreadnought, sparking a fierce warship race in which Britain reached 29 Dreadnoughts to Germany’s 17 by 1914—while rival commercial expansion and pre-war plans deepened mistrust.',
    l4: '<p>Before 1914, Anglo-German naval and colonial rivalry turned former royal cousins into suspicious adversaries through three linked developments. First, abandoning Bismarck’s cautious European focus, Kaiser Wilhelm II launched <em>Weltpolitik</em> ("world policy") to win Germany a "place in the sun" through African and Pacific colonies and global industrial prestige. Backed by Admiral Tirpitz’s 1898 and 1900 Navy Laws, Berlin built a modern North Sea fleet explicitly intended under "Risk Theory" to deter Britain’s Royal Navy.</p><p>Second, Britain viewed sea supremacy—guarded by its Two-Power Standard—as vital to island food imports and empire security. In February 1906, Admiral Jacky Fisher unveiled <em>HMS Dreadnought</em>, an all-big-gun turbine battleship that made every existing warship obsolete overnight and triggered an intense Dreadnought race. Stirred by the British press and Navy League ("We want eight and we won’t wait"), Britain maintained a 29-to-17 lead by 1914 while shifting home fleets into the North Sea.</p><p>Finally, combined with colonial friction and Europe’s rigid military timetables—Germany’s Schlieffen Plan and France’s Plan XVII—naval competition convinced voters and admirals alike that war with the rival bloc was drawing near.</p>',
  },
  {
    lesson: 'lesson_3', qCode: 'Q3', type: 'aqa_account_8', marks: 8, targetMins: 10,
    questionText: 'Write an account of how the Bosnian Crisis (1908) and the Balkan Wars (1912–1913) brought Europe closer to war.',
    l1: 'Austria-Hungary took Bosnia in 1908, making Serbia and Russia angry. Then the Balkan Wars made Serbia bigger and Austria scared.',
    l2: 'When Austria-Hungary annexed Bosnia-Herzegovina in October 1908, Pan-Slav Serbia raged at losing coastal prospects and appealed to Russia, yet Germany forced Russia to back down in humiliation. Subsequently, Serbia’s victories in the 1912–1913 Balkan Wars doubled Serbian territory and frightened Vienna into seeking war against Serbia while Russia vowed never to retreat again.',
    l4: '<p>Between 1908 and 1913, two explosive Balkan crises turned south-eastern Europe into the "powder keg" that detonated the First World War. First, during the October 1908 Bosnian Crisis, Austria-Hungary abruptly annexed Bosnia-Herzegovina with its large Serb population. Furious at losing hopes of uniting South Slavs or reaching the Adriatic Sea, Serbia protested vehemently to fellow Slav Russia. When Germany threatened to back Vienna militarily, poorly armed Russia suffered a humiliating diplomatic retreat—vowing silently never to back down before Austria again.</p><p>Second, Russia’s determination met growing Slav confidence during the 1912–1913 Balkan Wars. First, Serbia, Bulgaria, Greece, and Montenegro drove the crumbling Ottoman Empire out of Europe; next, Serbia crushed Bulgaria to emerge doubled in population and confidence.</p><p>Third, Serbia’s triumph terrified multi-ethnic Austria-Hungary, whose leaders feared triumphant Slav nationalism would tear their own empire apart. With Serbian extremists forming secret groups like the Black Hand and Russian rearmament accelerating, both Vienna and St Petersburg entered 1914 primed to fight rather than compromise.</p>',
  },
  {
    lesson: 'lesson_4', qCode: 'Q3', type: 'aqa_account_8', marks: 8, targetMins: 10,
    questionText: 'Write an account of how the assassination of Archduke Franz Ferdinand led to the outbreak of war by 4 August 1914.',
    l1: 'Gavrilo Princip shot Franz Ferdinand in Sarajevo on 28 June 1914. Austria blamed Serbia, Russia helped Serbia, Germany attacked France through Belgium, and Britain declared war.',
    l2: 'When Black Hand militant Gavrilo Princip killed Archduke Franz Ferdinand in Sarajevo on 28 June 1914, Austria secured Germany’s Blank Cheque on 5 July and issued a harsh ultimatum before bombarding Belgrade on 28 July. Russia’s mobilisation to protect Serbia triggered Germany’s Schlieffen Plan: Berlin declared war on Russia (1 August) and France (3 August), then invaded neutral Belgium on 4 August—bringing Britain into war.',
    l4: '<p>Between 28 June and 4 August 1914, a targeted assassination in Sarajevo escalated via rigid alliances and mobilisation timetables into European war. First, outraged by the murder of heir Archduke Franz Ferdinand and Duchess Sophie by Bosnian Serb Black Hand assassin Gavrilo Princip, Vienna sought Germany’s backing. On 5 July, Berlin handed Austria a "Blank Cheque" promising unconditional support, emboldening Austria to send Serbia an impossible 48-hour ultimatum and bombard Belgrade on 28 July despite Serbia accepting nearly every term.</p><p>Second, rigid military plans removed room for diplomacy. Moving to shield Serbia from destruction, Tsar Nicholas II ordered general Russian mobilisation on 30 July. Convinced Germany’s Schlieffen Plan required striking France before slow Russian armies massed, Berlin declared war on Russia on 1 August and France on 3 August.</p><p>Finally, Germany’s Schlieffen Plan demanded invading neutral Belgium to outflank French fortresses. Ignoring King Albert’s defiance and Britain’s ultimatum under the 1839 Treaty of London ("a scrap of paper"), German troops crossed the Belgian frontier on 4 August—forcing Sir Edward Grey and Britain to declare war that night.</p>',
  },
  {
    lesson: 'lesson_5', qCode: 'Q4', type: 'aqa_essay_16_spag', marks: 20, targetMins: 24,
    questionText: '"The Battle of the Marne (September 1914) was the main reason the Schlieffen Plan failed." How far do you agree with this statement? Explain your answer.',
    l1: 'The Battle of the Marne stopped Germany reaching Paris in September 1914. However, Belgian resistance at Liège, the BEF at Mons, Russia mobilising quickly, and Moltke changing the plan also made it fail.',
    l2: 'The September 1914 Battle of the Marne directly shattered Germany’s advance when French forces—partly rushed in Paris taxis—and the BEF drove into Kluck’s 30-mile exposed gap and forced retreat to the Aisne. Yet earlier causes crippled the timetable first: Moltke weakened the decisive Belgian right wing, King Albert’s troops held Liège for eleven days, the BEF slowed Germany at Mons, and ten-day Russian mobilisation drew two German corps east. Overall, Allied counter-attacks at the Marne delivered the knockout blow to an already overstretched plan.',
    l4: '<p>The September 1914 Battle of the Marne was unquestionably the decisive battlefield climax that ended Germany’s hopes of a quick six-week victory in the west. After sweeping through Belgium into northern France, exhausted German General Alexander von Kluck swung east short of Paris to chase French armies, accidentally opening a thirty-mile gap with neighbouring forces. Spotted by Allied pilots, French troops under General Joffre—famous for rushing reserves in Paris taxis—combined with the British Expeditionary Force to attack that gap between 5 and 12 September. Forced back forty miles to ridges above the River Aisne, German armies dug defensive trenches that soon stretched across northern France.</p><p>However, Germany’s defeat at the Marne cannot be understood without earlier errors by German Commander Helmuth von Moltke. Years before 1914, Moltke weakened the critical right wing through Belgium to reinforce Alsace-Lorraine, then compounded his error on 25 August by stripping two whole corps to send east after Russia mobilised in ten days rather than Schlieffen’s assumed six weeks. Without those troops and exhausted from marching far ahead of food and shells, Kluck lacked the strength to encircle Paris.</p><p>Equally vital was stubborn Allied resistance from the very first week of August. King Albert’s Belgian army demolished railway bridges and held the Liège forts for eleven crucial days, buying France time to redeploy, before Sir John French’s professional BEF inflicted shockingly rapid rifle losses at Mons on 23 August. Finally, autumn clashes at First Ypres during the Race to the Sea locked both sides into 475 miles of unbroken wire from Belgium to Switzerland.</p><p>These factors formed a tight chain of cumulative failure: Belgian demolition and Moltke’s troop cuts robbed the Schlieffen Plan of speed and punch, Russian speed drained reserves, and the Marne snapped the exhausted advance.</p><p>Overall, while pre-war flaws, Belgian resistance, and Russian speed fatally weakened Germany’s timetable first, I strongly agree that the Battle of the Marne was the decisive military blow that shattered the Schlieffen Plan and sealed Western Front stalemate.</p>',
  },
  {
    lesson: 'lesson_6', qCode: 'Q3', type: 'aqa_account_8', marks: 8, targetMins: 10,
    questionText: 'Write an account of how new weapons and tactics changed fighting on the Western Front between 1915 and 1917.',
    l1: 'Armies used poison gas, heavy artillery, tanks, and aircraft to try to break the trenches. None of them ended stalemate before 1918, though tanks worked better at Cambrai.',
    l2: 'To overcome barbed wire and machine guns, Germany introduced chlorine gas at Ypres (1915) and later mustard gas, though shifting winds and respirators blunted its effect. Allies developed heavy artillery and creeping barrages so infantry could shelter closely behind falling shells, alongside early British tanks from 1916–17 and Royal Flying Corps spotter aircraft—slowly building combined-arms experience.',
    l4: '<p>Between 1915 and 1917, industrial armies desperately experimented with new weapons and tactics to break the trench deadlock across three main stages. First, hoping to drive defenders from deep dugouts without warning, Germany unleashed choking chlorine gas at Second Ypres in April 1915 and burning mustard gas by 1917. While gas caused terrifying blindness and blisters, shifting winds endangered attackers and rapid issue of British box respirators kept gas from breaking the front.</p><p>Second, commanders transformed artillery tactics. After crude week-long bombardments chewed ground into mud and alerted defenders, planners introduced the creeping barrage in 1916—moving a curtain of shellfire forward in timed lifts just ahead of advancing soldiers so enemies remained pinned underground until infantry arrived.</p><p>Third, mechanisation appeared in the air and on land. Spotter planes photographed zig-zagging trenches and directed battery fire, while Britain debuted armoured tanks on the Somme (September 1916) and massed 400 Mark IV tanks at Cambrai (November 1917). Though early tanks frequently broke down in mud, these painful 1915–17 experiments forged the combined-arms blueprint that won in 1918.</p>',
  },
  {
    lesson: 'lesson_7', qCode: 'Q4', type: 'aqa_essay_16_spag', marks: 20, targetMins: 24,
    questionText: '"The Battle of the Somme (1916) was a pointless disaster for the British Army." How far do you agree with this statement? Explain your answer.',
    l1: 'I partly agree because Britain lost 57,470 men on day one and 420,000 total for only six miles. However, it helped save Verdun and wore down the German army.',
    l2: 'Critics argue the Somme was a terrible disaster because inadequate artillery failed to cut thick German barbed wire or wreck deep chalk dugouts, causing 57,470 casualties on 1 July 1916 and 420,000 British losses overall for just six miles of shattered mud. On the other hand, defenders note Haig attacked early to relieve France’s desperate stand at Verdun, bled Germany’s experienced officer core dry, and pushed Britain to pioneer tanks and creeping barrages. Overall, while day one involved grave planning errors, strategically the Somme weakened Germany significantly.',
    l4: '<p>There is powerful evidence supporting the criticism that the 1916 Battle of the Somme inflicted catastrophic casualties for minimal territorial gain. Before dawn on 1 July 1916, British volunteers from Kitchener’s Pals Battalions went over the top expecting week-long artillery fire to have flattened German defences. In reality, high-explosive shortages left too many shrapnel shells that failed to cut thick barbed wire or penetrate forty-foot German chalk dugouts. As heavily laden Tommies walked in neat lines toward uncut wire, German machine-gunners killed nearly 20,000 British soldiers out of 57,470 day-one casualties—still the bloodiest single day in British army history. Over four months of attrition, Allied forces suffered over 600,000 casualties—including Walter Tull and Britain’s 420,000 losses—to advance barely six miles.</p><p>Yet dismissing the entire Somme campaign as "pointless" overlooks urgent strategic pressures facing Allied command in 1916. France’s army was bleeding heavily defending the sacred fortress of Verdun against Falkenhayn’s attrition since February; Marshal Joffre desperately pleaded with Sir Douglas Haig to attack on the Somme early to pull German divisions and heavy guns away from Verdun, a rescue mission that succeeded.</p><p>Moreover, German veterans themselves called the Somme "the muddy grave of the German field army". Suffering over 450,000 casualties of their own—particularly irreplaceable pre-war trained officers and NCOs—Germany retreated voluntarily early in 1917 to the shortened Hindenburg Line rather than endure another Somme. Meanwhile, Britain painfully forged better shells, small-unit tactics, and the world’s first tank attacks by September 1916.</p><p>Balancing tactical tragedy against strategic impact, day one on 1 July clearly revealed severe weaknesses in British artillery preparation and rigid infantry orders, yet the four-month struggle genuinely relieved France and hollowed out German military strength.</p><p>Overall, while the opening day’s execution was an avoidable disaster, the wider Battle of the Somme was not entirely pointless: at devastating human cost, it saved Verdun and began wearing down Germany’s veteran army toward 1918 defeat.</p>',
  },
  {
    lesson: 'lesson_8', qCode: 'Q3', type: 'aqa_account_8', marks: 8, targetMins: 10,
    questionText: 'Write an account of how the Gallipoli Campaign (1915) ended in failure for the Allies.',
    l1: 'Churchill wanted ships to sail through the Dardanelles to knock out Turkey. Ships hit mines, then ANZAC and British soldiers got stuck on beaches and had to leave in January 1916.',
    l2: 'Backed by Winston Churchill to force the Dardanelles, knock out the Ottoman Empire, and open a supply route to Russia, Allied warships tried naval bombardment in March 1915—only to hit mines and retreat, alerting Ottoman commanders. When British, French, Indian, and ANZAC troops landed on narrow beaches on 25 April, Mustafa Kemal pinned them beneath steep cliffs amid heat and dysentery until full evacuation in January 1916.',
    l4: '<p>Between February 1915 and January 1916, Britain’s ambitious attempt to outflank Western Front trenches at Gallipoli unravelled across three fatal stages. First, hoping to knock Turkey out of the war and open an ice-free sea supply route to Russia, First Lord of the Admiralty Winston Churchill sent British and French warships into the narrow Dardanelles straits. When hidden Turkish sea mines sank three battleships in March 1915, naval commanders called off the attack—fatally alerting Ottoman troops to fortify surrounding heights for weeks.</p><p>Second, when British, French, Indian, and ANZAC (Australian and New Zealand) troops landed on tiny, rocky beaches on 25 April 1915, they walked into steep cliffs ringed by Turkish machine guns. Inspiring Ottoman defenders with his famous order to die rather than retreat, Mustafa Kemal seized high ridges above Anzac Cove before reinforcements arrived.</p><p>Third, locked into scorched trenches under swarming flies, scarce water, and raging dysentery—with poorly coordinated fresh August landings also failing—Allied commanders ordered quiet night evacuations completed in January 1916 after 250,000 Allied casualties, wrecking Churchill’s wartime cabinet post.</p>',
  },
  {
    lesson: 'lesson_9', qCode: 'Q3', type: 'aqa_account_8', marks: 8, targetMins: 10,
    questionText: 'Write an account of how the entry of the United States in April 1917 changed the course of the First World War.',
    l1: 'Germany sank US ships and sent the Zimmermann Telegram, so America declared war in April 1917. America gave the Allies money, ships, and two million soldiers.',
    l2: 'Provoked by Germany’s February 1917 return to unrestricted submarine warfare and Britain’s decoding of the Zimmermann Telegram urging Mexico to attack the USA, President Woodrow Wilson led Congress to declare war on 6 April 1917. Immediately, US Treasury credit saved cash-strapped Britain from bankruptcy and US destroyers protected May 1917 convoys—before 10,000 fresh doughboys daily shattered German morale.',
    l4: '<p>From April 1917 onward, the entry of the United States transformed Allied survival and ensured victory across three decisive stages. First, Germany triggered American intervention itself. Desperate to starve Britain within months, Berlin resumed unrestricted submarine warfare in February 1917 even as British Room 40 decoded the Zimmermann Telegram offering Mexico Texas, New Mexico, and Arizona to attack America. Outraged, President Woodrow Wilson asked Congress to declare war on 6 April 1917.</p><p>Second, long before American infantry divisions finished training, US economic and naval weight rescued the Allies. American Treasury loans—exceeding $7 billion—prevented Britain from defaulting on shell and wheat contracts, while US Navy destroyers immediately joined May 1917 Atlantic convoys to crush the U-boat threat.</p><p>Third, fresh American manpower transformed the 1918 balance of power. Arriving at 10,000 well-fed doughboys daily by summer 1918—totalling two million in France by November—American forces uplifted exhausted Allied trenches, crushed German morale at home, and forced Ludendorff into his desperate, failed Spring Offensive.</p>',
  },
  {
    lesson: 'lesson_10', qCode: 'Q4', type: 'aqa_essay_16_spag', marks: 20, targetMins: 24,
    questionText: '"Overstretched supply lines were the main reason Germany’s 1918 Spring Offensive failed." How far do you agree with this statement? Explain your answer.',
    l1: 'Germany’s soldiers ran out of food, horses, and petrol as they advanced forty miles and stopped to loot British camps. However, 800,000 casualties, strong Allied resistance under Foch, and American soldiers also stopped them.',
    l2: 'Overstretched supply lines were critical because advancing forty miles across cratered 1916 Somme battlefields left German stormtroopers starving without petrol lorries—many halting to raid well-stocked British depots—while Britain’s naval blockade choked German tyres and fuel. However, Germany also bled out 800,000 irreplaceable troops against stubborn Allied defence, unified leadership under Marshal Ferdinand Foch, and counter-attacks backed by fresh US troops at the July 1918 Second Battle of the Marne. Overall, German supply exhaustion and Allied combined resilience together broke the offensive.',
    l4: '<p>There is a compelling case that overstretched supply lines were central to the collapse of Ludendorff’s March–July 1918 Spring Offensive. Between March and June, elite German <em>Sturmtruppen</em> broke Allied trenches and surged forty miles across northern France using surprise five-hour barrages and infiltration tactics. Yet rapid tactical success immediately created an impossible logistical nightmare. Advancing soldiers had to haul shells and food on foot and by horse across shattered 1916–17 Somme craters where roads did not exist. Starved by four years of Britain’s naval blockade and almost completely lacking petrol lorries or rubber tyres, exhausted stormtroopers slowed dramatically—even halting inside captured British camps like Albert to eat tinned beef and drink wine rather than press ahead.</p><p>Equally damaging, however, was the catastrophic bleeding of Germany’s finest infantry. Because Ludendorff kept shifting targets across five separate lunges instead of concentrating behind Amiens or Hazebrouck, Germany lost 800,000 irreplaceable young stormtroopers between March and July 1918—replaced only by half-starved teenagers and recovering wounded whose discipline crumbled rapidly.</p><p>Furthermore, German defeat required decisive Allied adaptation and fresh reinforcements. Shocked by Operation Michael’s early gains, British and French leaders finally ended command friction on 26 March by appointing French Marshal Ferdinand Foch as unified Supreme Allied Commander. Holding vital rail hubs at Amiens and Hazebrouck under Haig’s "backs to the wall" order, Foch preserved reserves until American, French, and British troops—led by fresh US divisions at Château-Thierry and Belleau Wood—shattered Germany’s exhausted flank at the Second Battle of the Marne in July 1918.</p><p>Ultimately, logistics and attrition interacted fatally: British blockade shortages crippled German motor transport before March 1918, meaning Ludendorff could neither feed nor reinforce stormtroopers once Allied armies held under Foch.</p><p>Overall, while overstretched supply lines stalled Germany’s initial breakthroughs on the ground, Allied unified command under Foch, fresh US manpower, and Germany’s massive 800,000 casualties combined to defeat the Spring Offensive decisively at the Second Marne.</p>',
  },
  {
    lesson: 'lesson_11', qCode: 'Q3', type: 'aqa_account_8', marks: 8, targetMins: 10,
    questionText: 'Write an account of how the Battle of Amiens and the Hundred Days Offensive broke the German army in late 1918.',
    l1: 'On 8 August 1918 Allied tanks, planes, and guns surprised Germany at Amiens and captured 16,000 men. Then Foch launched attacks everywhere and broke the Hindenburg Line in September.',
    l2: 'On 8 August 1918 at the Battle of Amiens, Haig’s British, Australian, and Canadian corps used silent sound-ranged artillery, 500 tanks, and RAF aircraft without warning to gain seven miles and capture 16,000 Germans—what Ludendorff called "the black day". Following up with Foch’s staggered Hundred Days attacks supported by lorries and Chinese Labour Corps logistics, Allied forces swam the St Quentin Canal on 29 September to breach the Hindenburg Line.',
    l4: '<p>Between August and November 1918, mature Allied combined-arms warfare and relentless logistics shattered Germany’s Western Front armies across three decisive phases. First, on 8 August 1918 at the Battle of Amiens, Field Marshal Sir Douglas Haig launched a secret dawn attack under Marshal Ferdinand Foch’s unified strategy. Instead of warning bombardments, 2,000 guns opened silent, sound-ranged fire at 4:20 a.m. in mist alongside 500 Mark V and Whippet tanks, RAF ground-attack planes, and Australian and Canadian troops—gaining seven miles and capturing 16,000 Germans in what Ludendorff called "the black day of the German army".</p><p>Second, Foch maintained relentless tempo throughout the Hundred Days Offensive by ordering staggered rolling attacks across the entire front—British, French, Belgian, and American forces striking wherever German reserves weakened so depleted units could never dig in.</p><p>Third, backed by American lorries, rail repairs, and 140,000 Chinese Labour Corps workers, British and Dominion troops swam and bridged the St Quentin Canal on 29 September 1918 to break the concrete Hindenburg Line—the very day Bulgaria surrendered, leaving Germany militarily beaten before November.</p>',
  },
  {
    lesson: 'lesson_12', qCode: 'Q4', type: 'aqa_essay_16_spag', marks: 20, targetMins: 24,
    questionText: '"The Kiel Mutiny and the German Revolution forced Germany to sign the Armistice in November 1918." How far do you agree with this statement? Explain your answer.',
    l1: 'I partly agree because sailors mutinied at Kiel and people revolted in Berlin, forcing the Kaiser to abdicate on 9 November. However, the British blockade, US soldiers, and Allied victories in the Hundred Days had already beaten Germany.',
    l2: 'The Kiel Mutiny and German Revolution triggered the immediate political collapse of Imperial Germany: when admirals ordered a suicidal fleet sortie, sailors raised the red flag, workers’ councils spread nationwide, Philipp Scheidemann proclaimed a republic, and Kaiser Wilhelm II abdicated on 9 November 1918. Yet revolution itself grew out of four years of British naval blockade starvation (over 750,000 civilian deaths), US entry bringing two million fresh troops, and Foch’s Hundred Days breaking the Hindenburg Line—proving Hindenburg admitted military defeat on 3 October before any sailors mutinied.',
    l4: '<p>The Kiel Mutiny and November 1918 German Revolution clearly acted as the immediate political trigger that toppled the Kaiser and delivered the 11 November Armistice. When desperate High Seas Fleet admirals ordered German warships out to die in a hopeless battle against Britain’s Grand Fleet even as peace talks began, angry sailors at Wilhelmshaven and Kiel quenched the boilers and raised the red flag in late October and early November 1918. Within days, armed sailors and striking factory workers set up revolutionary councils from Munich to Berlin. Informed that frontline regiments would no longer shoot German citizens, Kaiser Wilhelm II abdicated on 9 November as Philipp Scheidemann proclaimed a democratic republic—satisfying President Wilson’s demand not to negotiate with military autocrats and freeing Matthias Erzberger to sign at Compiègne on 11 November.</p><p>However, claiming revolution alone forced surrender echoes the false post-war "stab in the back" myth and ignores decisive battlefield defeat between August and October 1918. After wasting 800,000 troops in his Spring Offensive, Germany’s army was shattered by Amiens (8 August), breached along the concrete Hindenburg Line on 29 September, and deserted as Bulgaria, Turkey, and Austria-Hungary surrendered. Crucially, Field Marshal Paul von Hindenburg himself wrote privately on 3 October—weeks <em>before</em> the Kiel Mutiny—urging civilian ministers to seek an immediate armistice because Germany faced imminent frontline collapse.</p><p>Equally fundamental were Britain’s four-year naval blockade and America’s 1917 entry. By cutting off food, nitrates, oil, and rubber, the Royal Navy inflicted the Turnip Winter and over 750,000 civilian deaths, triggering January 1918 munitions strikes and starving Germany’s army of petrol—while two million American doughboys arriving in France proved Germany could never win a long war.</p><p>In truth, military defeat and blockade hunger caused the November revolution rather than the other way round: exhausted sailors and civilians finally refused to die for a war Germany’s own generals already knew was lost.</p><p>Overall, while the Kiel Mutiny and German Revolution broke Imperial power and accelerated the exact timing of the 9–11 November collapse, Germany was forced to surrender primarily by Allied 1918 battlefield victories, the British blockade, and American strength.</p>',
  },
];

function buildMockExamBankJs() {
  const lessonsObj = {};
  for (const item of EXTRA_BANK_ITEMS) {
    if (item.marks === 8) {
      lessonsObj[item.lesson] = [
        {
          id: `aqa_conflict_ww1_${item.lesson}_extra_q3`,
          mockId: 'aqa_conflict_ww1_1b_practice',
          qCode: item.qCode,
          mockTitle: 'AQA Paper 1 Sec B (8145/1B/A) Practice Station',
          paperCode: 'AQA Paper 1B (8145/1B/A)',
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
              verdict: 'Level 1 (2/8) — Basic chronological story; add explicit causal links explaining HOW tension or stalemate escalated.',
            },
            tier_5m: {
              title: '5/8 Developed Account',
              score: '5 / 8 Marks',
              level: 'Level 3 (Developed Analysis)',
              text: `<p>${item.l2}</p>`,
              verdict: 'Level 3 (5/8) — Clear chronological phases linked to wider international or military consequences.',
            },
            tier_8m: {
              title: '8/8 Grade 9 Exam ★',
              score: '8 / 8 Marks',
              level: 'Level 4 Top (Complex Analytical Account)',
              badge: 'AQA 1B Benchmark',
              text: item.l4,
              verdict: 'Level 4 (8/8) — Analytical narrative tracing 3 linked causal phases and wider consequences (~250–310w).',
            },
          },
          pdfUrl: '/pdfs/aqa_conflict_ww1_mastery_pack_FULL.pdf',
          mockUrl: '/pdfs/aqa_conflict_ww1_mastery_pack_FULL.pdf',
        },
      ];
    } else {
      lessonsObj[item.lesson] = [
        {
          id: `aqa_conflict_ww1_${item.lesson}_extra_q4`,
          mockId: 'aqa_conflict_ww1_1b_practice',
          qCode: item.qCode,
          mockTitle: 'AQA Paper 1 Sec B (8145/1B/A) Practice Station',
          paperCode: 'AQA Paper 1B (8145/1B/A)',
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
          pdfUrl: '/pdfs/aqa_conflict_ww1_mastery_pack_FULL.pdf',
          mockUrl: '/pdfs/aqa_conflict_ww1_mastery_pack_FULL.pdf',
        },
      ];
    }
  }

  return `/**
 * AQA GCSE (9–1) Paper 1 Section B Option BA (8145/1B/A):
 * Conflict and Tension: The First World War, 1894–1918
 * Unseen Additional Practice Question Bank across Lessons 1–12.
 *
 * Strictly calibrated to AQA 8145/1B/A tariffs (Q3 8m Account & Q4 16m+4 SPaG) with 3-level model_tiers.
 */
export const MOCK_BANK_AQA_CONFLICT_WW1 = ${JSON.stringify({ aqa_conflict_ww1: lessonsObj }, null, 2)};\n`;
}

function main() {
  const tl = buildTimelineSidecar();
  writeDualJson('timelines', tl);

  const saPath = path.join(ROOT, 'public', 'data', 'stage_answers', 'aqa_conflict_ww1.json');
  const preserveSa = !process.argv.includes('--force-stage-answers') && fs.existsSync(saPath) && (() => {
    try {
      const existing = JSON.parse(fs.readFileSync(saPath, 'utf8'));
      const all = Object.values(existing.lessons || {}).flat();
      return existing.plain_english_verified === true && all.length > 0 && !all.some((s) => (s.passage || []).some((x) => /^(?:Key outcome|Key point \d+)$/i.test(String(x.hint || '').trim())));
    } catch { return false; }
  })();
  if (preserveSa) {
    console.log('⏭️  Preserving verified authored stage_answers for aqa_conflict_ww1 (pass --force-stage-answers to overwrite).');
  } else {
    const sa = buildStageAnswersSidecar();
    writeDualJson('stage_answers', sa);
  }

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
    `✅ Built all aqa_conflict_ww1 sidecars & engine banks: ${tl.milestones.length} timeline milestones, 60 Spotlight stages, 5-ring mindmap, spec tree, ${gl.length} glossary terms, teacher guidance, arena corners/standoffs & unseen mock bank.`,
  );
}

main();
