/**
 * Unit Synopses & Narrative Overviews
 * Provides novel-style "back-of-the-book" dramatic narrative blurbs and core case study anchors
 * for every curriculum unit in the History Hub.
 */

import { isKs2UnitId, extractKs2ShortHook } from './utils/ks2_mode.js';
import { isKs1UnitId, extractKs1ShortHook } from './utils/ks1_mode.js';
import { resolveAudioUrl } from './engine/assets.js';

const HOME_HOOK_AUDIO_UNITS = new Set([
  'ks2_romans',
  'ks2_ww2',
  'ks2_stone_to_iron_age',
  'ks2_anglo_saxons_vikings',
  'ks2_ancient_egypt',
  'ks2_ancient_greece',
  'ks2_early_islamic_baghdad',
  'ks2_maya_civilisation',
  'ks2_crime_and_punishment',
  'ks2_kingdom_of_benin',
  'ks2_victorian_britain',
  'ks2_local_history_detective',
]);

let activeHomeHookAudio = null;
let activeHomeHookBtn = null;

function resetHomeHookButton(btn) {
  if (!btn) return;
  btn.classList.remove('is-speaking');
  btn.innerHTML = '<i class="fa-solid fa-volume-high"></i> Listen';
}

if (typeof window !== 'undefined') {
  window.toggleHomeHookAudio = function (unitId, btnEl, fallbackText) {
    // If clicking the currently playing button, stop playback cleanly
    if (activeHomeHookAudio && activeHomeHookBtn === btnEl && !activeHomeHookAudio.paused) {
      activeHomeHookAudio.pause();
      activeHomeHookAudio.currentTime = 0;
      activeHomeHookAudio = null;
      resetHomeHookButton(btnEl);
      activeHomeHookBtn = null;
      return;
    }

    // Stop any previous home-hook audio or browser speech
    if (activeHomeHookAudio) {
      activeHomeHookAudio.pause();
      activeHomeHookAudio.currentTime = 0;
      activeHomeHookAudio = null;
    }
    if (activeHomeHookBtn) {
      resetHomeHookButton(activeHomeHookBtn);
      activeHomeHookBtn = null;
    }
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (_) {}
    }

    if (unitId && HOME_HOOK_AUDIO_UNITS.has(unitId)) {
      const src = resolveAudioUrl(`/audio/home_hooks/${unitId}.mp3`);
      const audio = new Audio(src);
      activeHomeHookAudio = audio;
      activeHomeHookBtn = btnEl || null;
      if (btnEl) {
        btnEl.classList.add('is-speaking');
        btnEl.innerHTML = '<i class="fa-solid fa-stop"></i> Stop';
      }
      const cleanup = () => {
        if (activeHomeHookAudio === audio) {
          activeHomeHookAudio = null;
          activeHomeHookBtn = null;
        }
        resetHomeHookButton(btnEl);
      };
      audio.addEventListener('ended', cleanup);
      audio.addEventListener('error', cleanup);
      audio.play().catch(cleanup);
      return;
    }

    if (fallbackText && window.speakVocabWord) {
      window.speakVocabWord(fallbackText, btnEl);
    }
  };
}

export const unitSynopses = {
  // === KEY STAGE 3 CURRICULUM PILLARS ===
  medieval_england: {
    period: '1066 – 1485',
    synopsis:
      "A disputed succession, a blood-soaked hilltop in Sussex, and a conqueror's iron fist that violently transformed Anglo-Saxon England forever. Enter the tumultuous world of stone fortresses, feudal bondage, and royal fury. Experience the dramatic murder of Thomas Becket in Canterbury Cathedral, King John cornered by rebel barons at Runnymede to seal Magna Carta, and the catastrophic arrival of the Black Death that shattered feudalism and spurred peasant revolt.",
    tags: [
      'Battle of Hastings (1066)',
      'Domesday Book & Feudalism',
      'Thomas Becket & Henry II',
      'Magna Carta (1215)',
      "Black Death & Peasants' Revolt",
    ],
  },
  water_and_sanitation: {
    period: 'c.AD 43 – Present',
    synopsis:
      "Two thousand years of human filth, deadly waterborne pestilence, and the desperate struggle for pure water. From Roman military engineers carving mountain aqueducts and baths to medieval monks engineering lead conduits against the Black Death, Britain's crowded cities were recurring death-traps. Follow the fearless visionaries—from John Snow mapping the Broad Street pump to Joseph Bazalgette blasting three hundred million bricks into the London subsoil to defeat the Great Stink—who conquered miasma theory and rebuilt public health from the sewers up.",
    tags: [
      'Roman Aqueducts & Baths',
      'Medieval Lead Conduits',
      'The Great Stink (1858)',
      'John Snow & Cholera',
      "Bazalgette's Underground Sewers",
    ],
  },
  monarchy_religion_power: {
    period: '1517 – 1689',
    synopsis:
      "Crowns shattered, royal heads rolling from the executioner's block, and an island kingdom consumed by religious fury and civil war. From the spark of Henry VIII’s seismic Break with Rome and the deadly religious pendulum of the Tudor monarchs to the gunpowder treason of 1605 and the fiery sea battle against the Spanish Armada. Witness Charles I claim absolute Divine Right, triggering a bloody clash between Royalist Cavaliers and Cromwell's New Model Army that culminated in public regicide, the puritan Republic, and the revolutionary birth of constitutional monarchy in the Glorious Revolution of 1689.",
    tags: [
      'Break with Rome & Dissolution',
      'The Spanish Armada (1588)',
      'Gunpowder Plot (1605)',
      'English Civil War & Regicide',
      'Glorious Revolution & Bill of Rights (1689)',
    ],
  },
  first_british_empire: {
    period: '1600 – 1838',
    synopsis:
      "Armed merchantmen braving uncharted oceans, chartered monopolies seizing tax sovereignty in Mughal Bengal, and the catastrophic human horror of the Transatlantic Slave Trade. Follow how an Atlantic empire built on sugar plantations and chattel bondage collided with fierce resistance from below: Queen Nanny’s Windward Maroons in Jamaica, the 1776 American Revolution and Black Loyalists, Toussaint Louverture’s Haitian Revolution, mass British sugar boycotts, and Deacon Samuel Sharpe’s 60,000-strong Baptist War—culminating in the £20 million slaveholder bailout of 1833 and full Caribbean emancipation in 1838.",
    tags: [
      'East India Company & Mughal Bengal',
      'Middle Passage & The 1783 Zong Trial',
      'Queen Nanny & Maroon Sovereignty',
      '1776 Paradox & Black Loyalists',
      'Haitian Revolution & 1807 Trade Ban',
      'Sam Sharpe, £20m Bailout & 1838 Freedom',
    ],
  },
  industrialisation_and_empire: {
    period: '1750 – 1872',
    synopsis:
      "Steam engines shrieking in smoke-choked valleys, red-hot iron rolling through Henry Cort's puddling furnaces, and coal-fired textile mills driving the heartbeat of the modern world. Britain transformed from a rural farming island into the undisputed 'Workshop of the World', yet this unprecedented economic power was bought with human agony: child scavengers crawling beneath thunderous cotton looms, cholera epidemics stalking filthy back-to-back slums, and desperate handloom weavers smashing machinery. Follow the courageous struggle of millions of ordinary working people—from the bloodied field of Peterloo to the millions-strong petitions of the Chartists and the 1872 Secret Ballot—who fought against the ruling elite to win the right to vote and forge modern British democracy.",
    tags: [
      'Steam Engines & Factory System',
      'Child Labour & Factory Acts',
      'Peterloo Massacre (1819)',
      'Cholera & Urban Slums',
      'The Chartist Movement & Democracy',
    ],
  },
  second_british_empire: {
    period: '1783 – 1965',
    synopsis:
      "A vast maritime empire painted red across world maps, propelled by ironclad warships, industrial machinery, and the extraction of colonial wealth—and dismantled within two decades of 1945 by mass anti-colonial resistance and wartime exhaustion. From Portsmouth Royal Dockyard and the 1857 Indian Rebellion to the Scramble for Africa and Dadabhai Naoroji’s Drain of Wealth critique, trace how Britain governed a quarter of humanity before Gandhi’s Salt March, the 1947 Independence and Partition of India, the 1956 Suez Crisis, and Africa’s ‘Wind of Change’ turned empire into the modern Commonwealth.",
    tags: [
      'Portsmouth Dockyard & Naval Supremacy',
      'The 1857 Indian Rebellion',
      'Scramble for Africa & Berlin Conference',
      'Dadabhai Naoroji & Drain of Wealth',
      'India 1947, Suez 1956 & Wind of Change',
      'Empire to Commonwealth (1948–1965)',
    ],
  },
  australia: {
    period: '1770 – 1901',
    synopsis:
      "Sixty-five thousand years of the world's oldest continuous living culture collided in 1788 with eleven British convict ships casting anchor in Sydney Cove. Step beyond the colonial myth of terra nullius to discover the profound cosmology, complex diplomatic systems, and sophisticated fire-stick land management of First Nations peoples. Confront the brutal realities of convict transportation, the iron-fisted governance of penal colonies, and the fierce resistance of warriors like Pemulwuy during the Frontier Wars. From the blood-soaked Black War in Van Diemen's Land and the miners' democratic uprising at the Eureka Stockade to the birth of a federated Commonwealth in 1901—explore the enduring story of invasion, resistance, and unbroken Indigenous survival.",
    tags: [
      'First Nations Custodianship & Songlines',
      'First Fleet & Penal Colony (1788)',
      'Pemulwuy & The Frontier Wars',
      'Governor Arthur & The Black War',
      'Eureka Stockade & Federation (1901)',
    ],
  },
  great_war: {
    period: '1871 – 1914',
    synopsis:
      "Decades of imperial vanity, naval rivalries, and rigid alliance treaties wound the clockwork of European catastrophe. From the blood and iron of German unification under Bismarck to the industrial race between British Dreadnoughts and Kaiser Wilhelm’s High Seas Fleet, Europe split into two heavily armed camps. When a teenage assassin fired two fatal shots in Sarajevo on 28 June 1914, thirty days of diplomatic brinkmanship sleepwalked an entire continent into total war.",
    tags: [
      'Bismarck & German Unification (1871)',
      'Scramble for Africa & Imperial Friction',
      'The Anglo-German Dreadnought Race',
      'Triple Entente vs Triple Alliance',
      'Assassination in Sarajevo & July Crisis (1914)',
    ],
  },
  great_war_part2: {
    period: '1914 – 1919',
    synopsis:
      "When Europe plunged into the abyss in August 1914, millions of young men rushed to enlist in an adventure they believed would be over by Christmas. Instead, industrial machinery transformed warfare into unprecedented slaughter. Confront the muddy hell of trench warfare and the controversial decisions of British generals at the Somme, uncover the forgotten global sacrifice of colonial soldiers from across the Empire, examine how total war gripped the Home Front under DORA, and discover how the bitter compromises of the Treaty of Versailles in 1919 sowed the seeds of future catastrophe.",
    tags: [
      'Voluntary Enlistment & Pals Battalions',
      'Trench Warfare, Gas & The Somme',
      "Indian & Commonwealth Troops' Global Sacrifice",
      'The Home Front, Rationing & DORA',
      'Treaty of Versailles & The League of Nations (1919)',
    ],
  },
  interwar_ww2: {
    period: '1919 – 1945',
    synopsis:
      "After the Great War ended in 1918, fragile democracies collapsed into dictatorship across Italy, the Soviet Union, and Germany—driving Europe toward appeasement and total war. Witness the desperate summers of 1940—from Dunkirk and the Battle of Britain to civilian nights under the Blitz—before tracing how interconnected turning points at El Alamein, Stalingrad, the Atlantic, and Normandy broke Axis power. Discover why Britain could never have survived without millions of soldiers and workers across India, Africa, the Caribbean, and the Dominions, and weigh the human tragedy and atomic dawn of Hiroshima and Nagasaki in 1945.",
    tags: [
      'Collapse of European Democracy (1919–1933)',
      'Appeasement, Munich & Road to War (1933–1939)',
      '1940 Survival, Battle of Britain & The Blitz',
      'Stalingrad, El Alamein, Atlantic & D-Day',
      'Global Empire & Commonwealth Forces',
      'Pacific War, Hiroshima & 1945 Aftermath',
    ],
  },
  ks3_migration_britain: {
    period: 'c. AD 43 – 1905',
    synopsis:
      'Across nearly two thousand years before Windrush, Britain was shaped by arriving soldiers, farmers, merchants, refugees, and workers. Follow North African troops on Hadrian’s Wall, Regina and Barates at Arbeia, medieval Jewish and Flemish communities, Black Tudors like John Blanke, Dutch Strangers and Huguenot silk weavers, Olaudah Equiano, Ignatius Sancho, South Asian Ayahs and Lascars, Irish Famine arrivals, East End Jewish refugees, and the 1905 Aliens Act.',
    tags: [
      'Roman Forts, Saxons & Vikings (AD 43–1066)',
      'Normans, Jewish Life & Flemish Weavers (1066–1500)',
      'Black Tudors, Strangers & Huguenots (1500–1700)',
      'Black Georgians, Ayahs & Lascars (1700–1850)',
      'Irish Famine, East End Jews & 1905 Aliens Act',
      'Welcoming or Hostile? Historian Debate',
    ],
  },
  stuarts_civil_war: {
    period: '1603 – 1689',
    synopsis:
      'From the 1603 Union of the Crowns to the 1689 Bill of Rights, trace how one royal house struggled to govern three divided kingdoms. Investigate the Gunpowder Plot, rebellions across Scotland, Ireland, and England, Levellers, Diggers, and London women, the 1645–1647 East Anglian witchcraft panic, Oliver Cromwell’s fiercely debated rule in Ireland and Britain, and how plague, fire, and William of Orange transformed monarchy.',
    tags: [
      'Union of the Crowns & Gunpowder Plot (1603–1625)',
      'Wars of the Three Kingdoms: Scotland, Ireland & England',
      'New Model Army, Levellers, Women & Regicide (1642–1649)',
      'East Anglian Witchcraft Trials (1645–1647)',
      'Cromwell, Drogheda, Dunbar & Protectorate (1649–1660)',
      'Restoration, Plague, Great Fire & 1689 Bill of Rights',
    ],
  },
  ks3_local_history_detective: {
    period: 'AD 43 – Present',
    synopsis:
      'Five real UK regional exemplars — Milton Keynes, Dundee, Belfast, Cardiff’s Tiger Bay, and Bristol alongside Edinburgh — equip Years 7–9 pupils with transferable map-regression, census-linkage, war-memorial, oral-history, and public-memory methods applicable to any British postcode in five minutes using free public archives and a zero-server ?town=/?school= customiser.',
    tags: [
      'Map Regression & Palimpsest (Milton Keynes)',
      'Adopt a House & School Logbooks (Dundee)',
      'War Memorials & 1941 Blitz (Belfast)',
      'Critical Oral History & Clearance (Cardiff)',
      'Contested Public Memory (Bristol & Edinburgh)',
    ],
  },
  pre_1066_britain: {
    period: 'c. 400 BC – Jan 1066',
    synopsis:
      'Step inside September Year 7 history by learning chronology, provenance, inference, interpretations, and significance directly through Iron Age shields, Bath curse tablets, Sutton Hoo Byzantine silver, Offa’s Baghdad-style gold dinar, Alfred and Æthelflæd, Cnut’s North Sea Empire, and Emma of Normandy’s England on the eve of 5 January 1066.',
    tags: [
      'Iron Age & Roman Voices (c. 400 BC–AD 410)',
      'Kingdoms, Four Nations & Global Links (410–796)',
      'Alfred, Æthelflæd & Making England (871–954)',
      'Cnut & the “Dark Ages” Myth (866–1035)',
      'Emma, Godwin & Prize of 1066 (1002–Jan 1066)',
    ],
  },
  medieval_lives_and_wars: {
    period: '1100–1485',
    synopsis:
      'Close the “missing 15th century” (1381–1485) with five non-overlapping Year 7 enquiries: medieval parish faith and church-ales, Eleanor of Aquitaine, Margery Kempe and Margaret Paston, Wales and Scotland (Cyfraith Hywel, Bannockburn, Arbroath, Glyndŵr), Agincourt muster rolls and Joan of Arc, and Bosworth 1485 archaeology versus Tudor propaganda.',
    tags: [
      'Parish Faith & Calendars (c. 1150–1485)',
      'Women: Agency, Power & Voice (c. 1150–1450)',
      'Four Nations: Wales & Scotland (1277–1406)',
      'Agincourt & Joan of Arc (1337–1453)',
      'Wars of the Roses & Bosworth (1453–1485)',
    ],
  },
  medieval_world_connected: {
    period: 'c. 900 – 1500',
    synopsis:
      "Before 1500, global wealth, science, and trade pulsed across multiple vibrant centres beyond Western Europe. Follow cheap rag paper and Arabic scholarship linking rival caliphates in Baghdad, Fatimid Cairo, and Umayyad Córdoba, trace monsoon dhows and Mongol paiza passes carrying ideas, diplomats like Rabban Bar Sauma, and plague from China to England’s King Edward I, and test the First Crusade and Outremer through Latin, Byzantine, Jewish, and Islamic witnesses. Journey south across the Sahara to examine Sundiata, Mansa Musa’s proud Cairo diplomacy, Timbuktu’s banco architecture and manuscript libraries, Great Zimbabwe’s granite towers, Kilwa’s Swahili gold coins, and Benin’s late-fifteenth-century “trade of equals” with Lisbon.",
    tags: [
      'Baghdad, Cairo & Córdoba (c. 900–1100)',
      'Silk Roads, Monsoon Seas & Mongol Pax',
      'First Crusade Multi-Perspective Study',
      'Outremer: Queen Melisende & Shajar al-Durr',
      'Mansa Musa, Mali & Timbuktu Manuscripts',
      'Songhai, Benin & Great Zimbabwe Before 1500',
    ],
  },
  age_of_revolutions: {
    period: '1789 – 1928',
    synopsis:
      'Trace how excluded citizens reshaped politics across barricades, abolition decrees, petitions, and ballots from 1789 to 1928. Begin with Paris commoners, market women, and Saint-Domingue’s 1794 abolition victory before weighing Napoleon’s Code Civil paradox and Waterloo. Contrast 1830 and 1848 European street barricades with Britain’s cautious male compromises and 1832 “male person” ban, then follow Fawcett’s Suffragists, Pankhurst’s Suffragettes, Canary Girls, and the final 1918–1928 Votes for Women triumph.',
    tags: [
      'Fall of the Old Regime & Women’s March (1789)',
      'Terror, Olympe de Gouges & 1794 Abolition Decree',
      'Napoleon’s Code Civil, Goya & Waterloo (1799–1815)',
      '1830 & 1848 Barricades vs 1832 & Chartism',
      'Suffragists vs Suffragettes: NUWSS & WSPU (1866–1910)',
      'Census Boycott, Cat & Mouse & Derby 1913',
      'WWI Canary Girls, 1918 Act & Equal Franchise 1928',
    ],
  },
  the_shoah: {
    period: '1933 – 1945',
    synopsis:
      "Before the catastrophic rupture of the Second World War, over nine million Jewish people inhabited every corner of Europe, speaking dozens of languages and enriching the intellectual, artistic, and political fabric of the continent. Trace how Adolf Hitler and the Nazi regime systematically weaponised racial antisemitism to strip German Jews of civil rights and legal personhood, before exploiting the smoke and chaos of total war to engineer the continent-wide annihilation of six million human beings. From the claustrophobic terror of the Warsaw Ghetto and the secret chronicle of the Ringelblum Archive to the mass shootings of the Einsatzgruppen in the killing fields of Ukraine, the industrial extermination machinery of Auschwitz-Birkenau, and the armed heroism of ghetto fighters and righteous rescuers—confront the deepest moral questions of complicity, indifference, human resistance, and the enduring obligation to remember.",
    tags: [
      'Pre-War Jewish Life & Culture',
      'Nuremberg Laws & Kristallnacht (1935–38)',
      'Warsaw Ghetto & The Ringelblum Archive',
      'Einsatzgruppen & Holocaust by Bullets',
      'Auschwitz-Birkenau & Extermination Camps',
      'Armed Resistance & Righteous Rescuers',
      'Liberation & The Nuremberg Trials',
    ],
  },
  cold_war: {
    period: '1945 – 1991',
    synopsis:
      "In the smouldering ruins of post-war Europe, two continental superpowers—the capitalist United States and the communist Soviet Union—embarked upon a titanic struggle for the ideological mastery of the globe. From the division of Germany and the heroic aerial lifeline of the Berlin Airlift to the nuclear brinkmanship of the Cuban Missile Crisis and the bloody proxy wars in Korea and Vietnam, the Cold War redefined warfare, diplomacy, and human survival. Confront how espionage, the balance of nuclear terror, the construction and dramatic collapse of the Berlin Wall, and the reformist gamble of Mikhail Gorbachev finally brought four decades of global confrontation to a peaceful conclusion without a direct third world war.",
    tags: [
      'Yalta, Potsdam & The Iron Curtain (1945)',
      'Berlin Blockade & Operation Vittles',
      'Korean & Vietnam Proxy Wars',
      'Cuban Missile Crisis & Mutually Assured Destruction',
      'Building & Fall of the Berlin Wall (1961–89)',
      'Reagan, Gorbachev & Soviet Collapse',
    ],
  },
  post_war_britain: {
    period: '1945 – Present',
    synopsis:
      "Rising from the smouldering rubble of the Blitz, a bankrupt but determined Britain vowed to banish poverty and disease to construct a 'land fit for heroes'. Witness the revolutionary birth of Clement Attlee's National Health Service offering care free at the point of delivery from cradle to grave. Experience the historic arrival of HMT Empire Windrush in 1948, bringing Caribbean pioneers whose labour, cultural vibrancy, and anti-racist resistance forged modern multicultural Britain. Follow the seismic shifts of the post-war era: the dismantling of global empire after Suez, the counter-cultural explosion of the Swinging Sixties, the fierce industrial strikes and free-market deregulation of Margaret Thatcher's Britain, and the grassroots campaigns for civil rights, women's equality, and racial justice that transformed the realm into the millennium.",
    tags: [
      'Attlee & The Creation of the NHS (1948)',
      'Empire Windrush & The Making of Multicultural Britain',
      'Decolonisation & The Suez Crisis (1956)',
      'Youth Culture, Pop Art & 1960s Liberation',
      'Brixton Uprisings & The Race Relations Acts',
      'Thatcherism, The Miners’ Strike & Deindustrialisation',
    ],
  },
  us_civil_rights: {
    period: '1954 – 1968',
    synopsis:
      'Between 1954 and 1968, ordinary Black citizens dismantled legal Jim Crow segregation across the American South through courtroom breakthroughs, 381-day bus boycotts, student sit-ins, and Freedom Rides. Trace how children marching in Birmingham and voters braving Bloody Sunday forced federal civil rights and voting laws, how Malcolm X and the Black Panthers challenged northern injustice, and how Bristol’s 1963 Bus Boycott carried the movement across the Atlantic.',
    tags: [
      'Brown v. Board (1954) & Emmett Till (1955)',
      'Montgomery Bus Boycott & Little Rock Nine',
      'Greensboro Sit-Ins, SNCC & Freedom Rides',
      'Birmingham Children’s Crusade & 1963 March',
      'Selma Bloody Sunday & Voting Rights Act (1965)',
      'Malcolm X, Black Power & Bristol 1963 Boycott',
    ],
  },

  // === GCSE (KEY STAGE 4) CURRICULUM UNITS ===
  crime_punishment: {
    period: 'c1000 – Present',
    synopsis:
      'Across a thousand years of British justice, trace how communities, monarchs, churches, and parliaments defined crime, pursued suspects, and punished offenders. Follow the dramatic transformation from Anglo-Saxon tithings, trial by ordeal, and the Saxon Wergild through Norman Forest Laws, Tudor heresy stakes, the 1605 Gunpowder Plotters, and Matthew Hopkins’s witch-hunts to highwaymen, Tolpuddle trade unionists, Robert Peel’s 1829 Metropolitan Police, Pentonville’s Separate System, 1984 DNA profiling, and the abolition of the death penalty—alongside a street-by-street investigation into Victorian Whitechapel (c1870–c1900) and H Division’s hunt in 1888.',
    tags: [
      'Saxon Wergild, Forest Laws & 1215 End of Ordeal',
      'Heresy, Vagabondage, 1605 Plot & Hopkins (1645–47)',
      'Bow Street, Peel’s 1829 Met & Pentonville (1842)',
      'WWI/WWII COs, Derek Bentley & 1984 DNA Profiling',
      'Whitechapel H Division, Rookeries & 1888 Investigation',
    ],
  },
  edexcel_medicine: {
    period: 'c.1250 – Present',
    synopsis:
      'From medieval barber-surgeons bleeding feverish patients by candlelight to body-snatching Renaissance anatomists, septic Victorian operating theatres, and the miraculous discovery of penicillin and DNA. Nearly eight centuries of human struggle (c1250–present) through superstition and scientific rebellion—culminating in the frontline mud of the Western Front, where surgeons, nurses, stretcher-bearers, and radiologists pioneered modern trauma surgery beneath German shellfire.',
    tags: [
      'Humoral Theory & Galen',
      'Vesalius & Harvey',
      'Lister & Antiseptics',
      'Western Front Evacuation Chain',
      'Fleming & Penicillin',
    ],
  },
  russia_soviet_union: {
    period: '1917 – 1941',
    synopsis:
      'Trace Russia’s seismic transformation across twenty-four tumultuous years—from wartime strikes and the abdication of Tsar Nicholas II through the February and October Revolutions of 1917 to brutal Civil War survival under Lenin and Trotsky. Explore how Joseph Stalin outmanoeuvred his Politburo rivals, unleashed forced collectivisation and the Five-Year Plans, and ruled a fearful police state via NKVD purges, socialist realism, and his towering Cult of Personality.',
    tags: [
      'February & October 1917',
      'Civil War & NEP',
      'Great Terror & Purges',
      'Collectivisation & Ukraine Famine',
      'Five-Year Plans & Stakhanovites',
    ],
  },
  maos_china: {
    period: '1945 – 1976',
    synopsis:
      'Follow China’s dramatic upheaval from the 1945–49 Civil War and Mao Zedong’s proclamation of the People’s Republic to sweeping land reform, the Korean War, and early Communist rule. Investigate how Soviet-style Five-Year Plans gave way to the catastrophic Great Leap Forward famine, how Red Guards and Jiang Qing unleashed the Cultural Revolution’s Red Terror, and how party campaigns reshaped family life, schools, healthcare, and religious faith through 1976.',
    tags: [
      'Civil War & 1949 PRC',
      'Hundred Flowers & Anti-Rightist',
      'Great Leap Forward & Famine',
      'Red Guards & Cultural Revolution',
      'Communes, Family & Faith',
    ],
  },
  weimar_nazi_germany: {
    period: '1918 – 1939',
    synopsis:
      "Born amidst the bitter ashes of military collapse and communist street revolution, Germany's fragile Weimar Republic flowered into a dazzling golden era of modernist art, cabaret, and radical democracy—only to be struck down by the catastrophic shock of the 1929 Wall Street Crash. Trace the chilling descent into totalitarian tyranny as Adolf Hitler and the Nazi party weaponised economic despair, virulent scapegoating, and brutal paramilitary violence to tear down democracy from within.",
    tags: [
      'Treaty of Versailles',
      'Hyperinflation (1923)',
      'The Golden Age',
      'Reichstag Fire & Enabling Act',
      'Police State & Terror',
    ],
  },
  eee: {
    period: '1558 – 1588',
    synopsis:
      'A twenty-five-year-old illegitimate queen inherits a bankrupt, religiously fractured island surrounded by the predatory Catholic superpowers of Europe. Marked for assassination by papal bulls, stalked by domestic plots centred on Mary Queen of Scots, and defended by a ruthless network of spymasters and sea-dog privateers, Elizabeth I fought an existential game of geopolitical chess that culminated in the fire-ship triumph over the Spanish Armada.',
    tags: [
      'Religious Settlement (1559)',
      'Mary Queen of Scots',
      "Walsingham's Spy Network",
      'Sir Francis Drake',
      'The Spanish Armada (1588)',
    ],
  },
  cie_russia: {
    period: '1905 – 1941 (Cambridge IGCSE 0470/0977 Depth Study C)',
    synopsis:
      'Trace thirty-six turbulent years from Tsar Nicholas II’s autocracy, the 1905 Revolution, and Stolypin’s reforms through the First World War, the double revolutions of 1917, Civil War, and Lenin’s NEP to Stalin’s succession, Great Purges, Gulags, Cult of Personality, devastating collectivisation and Holodomor famine, Five-Year Plans, and everyday Soviet life by 1941.',
    tags: [
      'Tsarist Autocracy, 1905 & WWI (1905–17)',
      '1917 Revolutions, Civil War & NEP (1917–24)',
      'Stalin’s Rise, Purges & Gulags (1924–39)',
      'Propaganda, Youth & 1936 Constitution (1929–41)',
      'Collectivisation, Plans & Daily Life (1928–41)',
    ],
  },
  cie_usa: {
    period: '1919 – 1941 (Cambridge IGCSE 0470/0977 Depth Study D)',
    synopsis:
      'Explore twenty-two dramatic years from the 1920s economic boom, Henry Ford’s moving assembly line, jazz, flappers, and Prohibition through fierce intolerance, immigration quotas, and the revived Ku Klux Klan, into the October 1929 Wall Street Crash, Great Depression, Dust Bowl, Bonus Army, and Roosevelt’s First and Second New Deals before 1941 war orders.',
    tags: [
      '1920s Boom & Mass Production (1919–29)',
      'Uneven Prosperity & Old Industries (1919–29)',
      'Roaring Twenties, Prohibition & KKK (1919–29)',
      'Wall Street Crash & Dust Bowl (1929–33)',
      'FDR’s New Deal & Lend-Lease (1933–41)',
    ],
  },
  cie_ww1: {
    period: '1914 – 1918 (Cambridge IGCSE 0470/0977 Depth Study A)',
    synopsis:
      'Trace how Germany’s promised six-week Schlieffen Plan collapsed on the Marne in 1914, locking Europe into trench stalemate, poison gas, and battles of attrition at Verdun, the Somme, and Passchendaele. Explore Russia’s collapse, Gallipoli, imperial troops, Jutland, convoys, British and German home fronts, propaganda, conscientious objectors, US entry, the Hundred Days, and the 11 November 1918 Armistice.',
    tags: [
      'Schlieffen Plan & Trenches (1914–17)',
      'Verdun, Somme & Passchendaele (1916–17)',
      'Eastern Front, Empire & Sea War (1914–18)',
      'Home Fronts, Propaganda & COs (1914–18)',
      'US Entry, Hundred Days & Armistice (1917–18)',
    ],
  },
  igcse_edexcel_germany: {
    period: '1918 – 1945 (Pearson Edexcel International GCSE 4HI1/01 Option 3)',
    synopsis:
      'Trace Germany’s transformation from defeat, revolution, and the Weimar Republic (1918–23), through Stresemann’s recovery and Golden Twenties culture (1924–29), to Hitler’s rise (1919–33), the Nazi police state, youth, women, workers, Nuremberg Laws, Kristallnacht, wartime opposition, forced labour, and the Final Solution (1939–45).',
    tags: [
      'KT1: Weimar Republic & Crises (1918–23)',
      'KT2: Stresemann Recovery & Culture (1924–29)',
      'KT3: Rise of Hitler & Nazis (1919–Jan 1933)',
      'KT4: Nazi Germany & Persecution (1933–39)',
      'KT5: WWII, Opposition & Final Solution (1939–45)',
    ],
  },
  igcse_edexcel_cold_war: {
    period: '1943 – 1972 (Pearson Edexcel International GCSE 4HI1/01 Option 6)',
    synopsis:
      'Trace superpower rivalry from Tehran, Yalta, and Potsdam (1943–45), through Soviet satellite states, the Truman Doctrine, Marshall Plan, Berlin Airlift, and NATO (1945–49), into the nuclear arms race, Hungary 1956, Berlin Wall 1961, Cuban Missile Crisis 1962, Prague Spring 1968, and early Détente through Nixon in China and SALT 1 (1963–72).',
    tags: [
      'KT1: Origins & Wartime Conferences (1943–45)',
      'KT2: Early Cold War & Berlin Airlift (1945–49)',
      'KT3: Arms Race & Hungary 1956 (1949–58)',
      'KT4: Berlin Wall, Cuba & Prague Spring (1958–68)',
      'KT5: The Thaw & SALT 1 Détente (1963–72)',
    ],
  },
  igcse_edexcel_ussr: {
    period: '1924 – 1953 (Pearson Edexcel International GCSE 4HI1/01 Option 5)',
    synopsis:
      'Explore Stalin’s Soviet Union from Lenin’s death and the leadership struggle (1924–29), through collectivisation, the Great Famine, and Gosplan’s Five-Year Plans, into the Great Purges, Cult of Stalin, daily life for workers, youth, women, and minorities, and the Great Patriotic War through Stalingrad, post-war rebuilding, and Stalin’s death in 1953.',
    tags: [
      'KT1: Leadership Struggle (1924–29)',
      'KT2: Five-Year Plans & Collectivisation',
      'KT3: Purges, Show Trials & Cult of Stalin',
      'KT4: Life in the Soviet Union (1924–41)',
      'KT5: WWII & Post-War USSR (1941–53)',
    ],
  },
  igcse_edexcel_usa: {
    period: '1918 – 1941 (Pearson Edexcel International GCSE 4HI1/02 Option A3)',
    synopsis:
      'Investigate America’s turbulent interwar decades from the Roaring Twenties boom, flappers, and cinema through farmers, Black Americans, Prohibition, the KKK, and immigration quotas, into the 1929 Wall Street Crash, Dust Bowl, Hoovervilles, Roosevelt’s First and Second New Deals, and fierce critics including the Supreme Court, Huey Long, Father Coughlin, and Francis Townsend.',
    tags: [
      'KT1: The Roaring Twenties (1918–29)',
      'KT2: Social Tensions & Prohibition',
      'KT3: Crash & Depression (1929–33)',
      'KT4: Roosevelt & New Deal (1933–41)',
      'KT5: Opposition to the New Deal',
    ],
  },
  igcse_edexcel_medicine: {
    period: 'c1848 – c1948 (Pearson Edexcel International GCSE 4HI1/02 Option B2)',
    synopsis:
      'Trace a century of medical transformation from miasma, chloroform, Florence Nightingale, Edwin Chadwick, and John Snow’s Broad Street pump through Pasteur’s Germ Theory, Koch’s bacteriology, Lister’s carbolic acid, Paul Ehrlich’s magic bullets, the 1875 Public Health Act, Liberal social reforms, First World War surgery, penicillin mass production, immunisation campaigns, and Aneurin Bevan’s 1948 NHS.',
    tags: [
      'KT1: Mid-Century Progress (1848–60)',
      'KT2: Germ Theory & Antiseptics',
      'KT3: Magic Bullets & 1875 Act',
      'KT4: Liberal Reforms & WWI Surgery',
      'KT5: Penicillin & the 1948 NHS',
    ],
  },
  igcse_edexcel_ww1: {
    period: '1905 – 1918 (Pearson Edexcel International GCSE 4HI1/02 Option A1)',
    synopsis:
      'Investigate how rival European alliances, imperial competition, the Dreadnought naval race, Moroccan crises, Bosnian annexation, Balkan Wars, and Sarajevo plunged Europe into war in 1914. Follow the failed Schlieffen Plan, trench warfare, Verdun, the Somme, Passchendaele, Jutland, U-boats, convoys, German home-front hardship, US entry, the Hundred Days, and the Armistice of 11 November 1918.',
    tags: [
      'KT1: Alliances & Naval Race (1905–14)',
      'KT2: Crises & Sarajevo',
      'KT3: Schlieffen & Stalemate (1914)',
      'KT4: Land Battles & War at Sea',
      'KT5: Defeat of Germany (1917–18)',
    ],
  },
  cie_germany: {
    period: '1918 – 1945 (Cambridge IGCSE 0470/0977 Depth Study B)',
    synopsis:
      'Trace Germany’s dramatic journey from defeat and the birth of the Weimar Republic in 1918–19, through Versailles, hyperinflation, and Stresemann’s recovery, to the Great Depression, Hitler’s rise to dominance by 1934, the police state, propaganda, persecution, the Holocaust, courageous resistance, daily life, and Total War collapse in May 1945.',
    tags: [
      'Weimar Republic: Crises & Recovery (1918–29)',
      'Hitler’s Rise & Consolidation (1919–34)',
      'Police State, Churches & Propaganda (1933–45)',
      'Persecution, Holocaust & Resistance (1933–45)',
      'Youth, Women, Workers & Total War (1933–45)',
    ],
  },
  cie_20c_core: {
    period: '1919 – 1989 (Cambridge IGCSE 0470/0977 Option B)',
    synopsis:
      'Trace seventy years of global diplomacy, crisis, and ideological rivalry across the twentieth century—from the contested Treaty of Versailles and the rise and fall of the League of Nations, through Hitler’s foreign policy, Appeasement, and the outbreak of the Second World War, to Cold War origins, US containment in Korea, Cuba, and Vietnam, and the collapse of Soviet control across Eastern Europe by 1989.',
    tags: [
      'Treaty of Versailles & League of Nations (1919–36)',
      'Hitler, Appeasement & Nazi–Soviet Pact (1933–39)',
      'Cold War Origins & Berlin Blockade (1945–49)',
      'US Containment: Korea, Cuba & Vietnam (1950–75)',
      'Hungary, Berlin Wall, Prague, Solidarity & 1989',
    ],
  },
  aqa_germany: {
    period: '1890 – 1945 (AQA 8145/1A/B)',
    synopsis:
      'Trace half a century of dramatic political upheaval across Germany—from Kaiser Wilhelm II’s rapid industrialisation, socialist growth, and Prussian militarism through the First World War, the fragile Weimar Republic, and Stresemann’s fragile recovery; then examine how the Great Depression propelled Adolf Hitler to power and how economic policy, propaganda, terror, racial persecution, the Second World War, and courageous resistance reshaped German lives through 1945.',
    tags: [
      'Kaiser Wilhelm II, SPD & Navy Laws (1890–1914)',
      'Weimar Republic, Hyperinflation & Stresemann',
      'Depression, Backstairs Intrigue & Dictatorship',
      'DAF, Women, Youth, Religion & Persecution',
      'Total War, Allied Bombing & Resistance (1939–45)',
    ],
  },
  aqa_america_opportunity: {
    period: '1920 – 1973 (AQA 8145/1A/D)',
    synopsis:
      'Trace over fifty years of social, economic, and political transformation across the United States—from the 1920s consumer ‘Boom’, flappers, Prohibition, and racial intolerance through the Wall Street Crash, Great Depression, FDR’s New Deal, and the Second World War; then examine post-war affluence, McCarthyism, the Civil Rights Movement, Black Power, the Great Society, and Second-Wave Feminism through 1973.',
    tags: [
      '1920s Boom, Flappers, Prohibition & Divided Society',
      'Wall Street Crash, Great Depression & New Deal',
      'WWII Home Front & Post-War Affluence (1941–60)',
      'Civil Rights, Malcolm X & Black Power (1954–70)',
      'Great Society & Women’s Movement (1960–73)',
    ],
  },
  aqa_conflict_ww1: {
    period: '1894 – 1918 (AQA 8145/1B/A)',
    era: 'Early 20th Century • Paper 1B Wider World Depth',
    specCode: 'AQA 8145/1B/A',
    examBoard: 'AQA GCSE (9–1)',
    summary: 'Investigate the alliance system, naval race, Balkan crises, and July 1914 trigger that plunged Europe into total war, the deadlock on the Western and Eastern Fronts, and how Allied offensives, blockade, and German revolution ended the conflict in November 1918.',
    keyEnquiries: [
      'Why did Europe’s alliance system and Moroccan/Balkan crises turn Sarajevo into a world war?',
      'Why did the Schlieffen Plan fail and lock the Western Front into trench stalemate?',
      'How did battles of attrition at Verdun, the Somme, Passchendaele, and Gallipoli shape the war?',
      'Why did Russia’s collapse, US entry, the 1918 Spring Offensive, and the Hundred Days bring Armistice?'
    ]
  },
  aqa_conflict_interwar: {
    period: '1918 – 1939 (AQA 8145/1B/B)',
    synopsis:
      'Trace twenty-one dramatic years from the hope of the November 1918 Armistice to the outbreak of the Second World War—examining the clashing aims of Clemenceau, Lloyd George, and Woodrow Wilson at Versailles, the humanitarian triumphs and structural limits of the League of Nations, the fatal shocks of the Great Depression, Manchuria, and Abyssinia, and Hitler’s step-by-step march through the Rhineland, Anschluss, Munich Appeasement, and the Nazi-Soviet Pact.',
    tags: [
      'Big Three, Versailles & Wider Peace Treaties (1918–19)',
      'League of Nations, Humanitarian Work & Corfu (1920s)',
      'Great Depression, Manchuria & Abyssinia Crises',
      'Hitler’s Aims, Rhineland, Spain & Anschluss (1933–38)',
      'Appeasement, Munich, Nazi-Soviet Pact & War (1938–39)',
    ],
  },
  aqa_cold_war: {
    period: '1945 – 1972 (AQA 8145/1B/C)',
    synopsis:
      'Follow twenty-seven gripping years from Yalta, Potsdam, and Hiroshima to May 1972 Détente—exploring how ideology, the Iron Curtain, Tito’s Yugoslavia, the Truman Doctrine, and the Berlin Airlift turned wartime allies into rivals before Mao’s 1949 Chinese Revolution, Korea, early Vietnam, the Space Race, Hungary 1956, the U-2 Crisis, the Berlin Wall, the Cuban Missile Crisis, the Prague Spring, Soviet human rights dissidents, and Nixon and Brezhnev’s SALT I agreements reshaped global superpower conflict.',
    tags: [
      'Yalta, Potsdam, Atom Bomb & Iron Curtain (1945–49)',
      'Truman Doctrine, Marshall Plan, Tito & Berlin Airlift',
      'Asia (China 1949, Korea, Vietnam) & Space Race (1949–69)',
      'Hungary (1956), U-2 Crisis, Berlin Wall & Cuba (1962)',
      'Prague Spring, Soviet Dissidents & SALT I Détente (1968–72)',
    ],
  },
  aqa_conflict_asia: {
    period: '1950 – 1975 (AQA 8145/1B/D)',
    synopsis:
      'Trace twenty-five turbulent years of Cold War conflict in East and Southeast Asia—from Korea’s partition along the 38th parallel, UN Resolution 83, the Inchon landings, China’s winter entry at Chosin, Truman’s dismissal of MacArthur, and the 1953 Panmunjom truce to Dien Bien Phu, the 1954 Geneva Accords, Diem’s collapse, the Gulf of Tonkin, Vietcong tunnel warfare versus Operation Rolling Thunder, the 1968 Tet Offensive and My Lai, Nixon’s Vietnamisation and Cambodia incursion, Kent State and the Pentagon Papers, the 1973 Paris Peace Accords, and the 1975 Fall of Saigon.',
    tags: [
      'Korea 38th Parallel, Inchon & UN Intervention (1950)',
      'Chinese Entry, MacArthur Dismissal & 1953 Truce',
      'Dien Bien Phu, Geneva, Diem & Gulf of Tonkin (1954–65)',
      'Guerrilla Warfare, Rolling Thunder, Tet & My Lai (1965–68)',
      'Vietnamisation, Anti-War Protest, Paris Accords & Saigon (1969–75)',
    ],
  },
  aqa_health_people: {
    period: 'c1000 – Present (AQA 8145/2A/A)',
    synopsis:
      'Trace a thousand years of British medicine, surgery, and public health across AQA’s seven factors—from Hippocrates, Galen, Islamic scholarship, monastic waterworks, and the 1348 Black Death through Vesalius, Paré, Harvey, John Hunter, and Edward Jenner’s smallpox vaccine to Simpson’s chloroform, Lister’s antiseptics, Pasteur and Koch’s Germ Theory, John Snow’s Broad Street pump, Bazalgette’s sewers, penicillin, wartime plastic surgery, the 1942 Beveridge Report, and Aneurin Bevan’s 1948 NHS.',
    tags: [
      'Part 1: Medicine Stands Still (c1000–c1500)',
      'Part 2: Beginnings of Change (c1500–c1800)',
      'Part 3: Revolution in Medicine (c1800–c1900)',
      'Part 4: Modern Medicine, Penicillin & 1948 NHS',
      'AQA 7-Factor Thematic Evaluation (Q1–Q4)',
    ],
  },
  aqa_power_people: {
    period: 'c1170 – Present (AQA 8145/2A/B)',
    synopsis:
      'Trace 850 years of protest, democracy, and human rights across AQA’s seven factors—from Thomas Becket, Magna Carta, Simon de Montfort’s Parliament, and the 1381 Peasants’ Revolt through the Pilgrimage of Grace, English Civil War, Levellers, and American Revolution to Peterloo, the 1832 Reform Act, Chartism, Anti-Slavery, Tolpuddle Martyrs, Suffragettes, Ford Dagenham, the 1926 General Strike, Bristol Bus Boycott, and the 1981 Brixton Scarman Report.',
    tags: [
      'Part 1: Feudalism & Revolt (c1170–1381)',
      'Part 2: Royal Authority (c1500–c1800)',
      'Part 3: Reform & Reformers (1789–1900)',
      'Part 4: Equality, Unions & Rights (c1900–Present)',
      'AQA 7-Factor Thematic Evaluation (Q1–Q4)',
    ],
  },
  aqa_migration_empires: {
    period: 'c790 – Present (AQA 8145/2A/C)',
    synopsis:
      'Trace twelve centuries of invasion, empire, and migration across AQA’s seven factors—from Viking raids, Danelaw, Cnut, 1066, Ireland, and the Hundred Years’ War through Caribbean sugar, enslaved resistance, North America, US independence, Huguenots, Ulster, and the Highland Clearances to East India Company Bengal, 1857 Indian Rebellion, Scramble for Africa, Irish and Jewish migration, Decolonisation, Empire Windrush, Bristol Bus Boycott, Grunwick, Falklands, and EU migration to 2016.',
    tags: [
      'Part 1: Conquered & Conquerors (c790–c1500)',
      'Part 2: Looking West (c1500–c1800)',
      'Part 3: Expansion & Empire (c1800–c1900)',
      'Part 4: Britain in the 20th Century (c1900–Present)',
      'AQA 7-Factor Thematic Evaluation (Q1–Q4)',
    ],
  },
  aqa_elizabethan_england: {
    period: 'c1568 – 1603 (AQA 8145/2B/C)',
    synopsis:
      'Explore Queen Elizabeth I’s final thirty-five years from royal court patronage and Burghley’s Privy Council to parliamentary monopolies, Essex’s 1601 Rebellion, and the Golden Speech. Weigh whether Elizabethan England was a true ‘Golden Age’ across Hardwick Hall, Shakespeare’s Globe, the 1601 Poor Law, and Hawkins, Drake, and Raleigh’s global voyages; examine the Northern Rebellion, Jesuits, Puritan challenges, Mary Queen of Scots, and the 1588 Armada alongside all three rotating Historic Environment Specified Sites (2027 Spanish Armada, 2028 Kenilworth Castle, 2029 Burghley’s Almshouses).',
    tags: [
      'Part 1: Court, Parliament & Essex’s Rebellion',
      'Part 2: ‘Golden Age’, Theatre, Poor Law & Voyages',
      'Part 3: Catholics, Puritans, Mary Stuart & Armada',
      'Part 4: 2027 Armada · 2028 Kenilworth · 2029 Burghley',
      'AQA Paper 2B Skills (Q1 Plausibility–Q4 16m HE)',
    ],
  },
  aqa_norman_england: {
    period: 'c1066 – c1100 (AQA 8145/2B/A)',
    synopsis:
      'Trace England’s transformation from Edward the Confessor’s death and four-way 1066 succession crisis through Stamford Bridge, Hastings, 500 motte-and-bailey castles, the Harrying of the North, Hereward at Ely, William II Rufus, and Ranulf Flambard down to c1100. Analyse feudal knight service, reliefs, shire policing, trial by battle, murdrum fines, Forest laws, the 1086 Domesday Book, rural peasant continuity vs villeinage, towns, guilds, and bilingual speech; and evaluate Archbishop Lanfranc’s synods, Romanesque cathedrals, Rockingham (1095), Anselm, and Cluniac monasticism alongside all three rotating Historic Environment Specified Sites (2027 Battle of Hastings, 2028 White Tower, 2029 Castle Acre Priory).',
    tags: [
      'Part 1: 1066, Castles, Harrying & Rufus (to c1100)',
      'Part 2: Feudalism, Law, Domesday, Villages & Towns',
      'Part 3: Lanfranc, Cathedrals, Anselm & Cluniac Abbeys',
      'Part 4: 2027 Hastings · 2028 White Tower · 2029 Castle Acre',
      'AQA Paper 2B Skills (Q1–Q4 16m HE, 0 SPaG)',
    ],
  },
  migrants_britain: {
    period: 'c800 – Present & Notting Hill (c1948–70)',
    synopsis:
      'Across more than twelve centuries, migration continually reshaped Britain’s economy, cities, law, and identity. Trace Viking Jorvik, medieval Jewish communities, Flemish and Walloon weavers in Sandwich and Canterbury, Spitalfields Huguenots, nineteenth-century Irish Liverpool, London’s Jewish East End, Bristol’s 1963 Bus Boycott, and East African Asian communities in Leicester—alongside an in-depth Historic Environment enquiry into post-war Caribbean culture, housing, policing, Claudia Jones’s Carnival, and the Mangrove Nine in Notting Hill (c1948–c1970).',
    tags: [
      'Viking York, Normans & Medieval ‘Aliens’',
      'Flemish, Walloon & Huguenot Refugees',
      'Irish Liverpool & Jewish East End',
      'Bristol (1963), Leicester & Immigration Acts',
      'Notting Hill (c1948–70): Carnival & Mangrove Nine',
    ],
  },
  warfare_british_society: {
    period: 'c1250 – Present & London WWII (1939–45)',
    synopsis:
      'Eight centuries of British warfare transformed weapons, recruitment, tax burdens, and the boundary between battlefield and home front. Trace longbows and the decline of the knight at Falkirk (1298) and Agincourt (1415), Cromwell’s New Model Army and Naseby (1645), Waterloo (1815), Balaclava (1854), Cardwell’s reforms, industrial total war at the Somme (1916), and Iraq (2003)—paired with a Historic Environment study of Londoners’ survival, Tube shelters, V1/V2 strikes, propaganda, and censorship during the Second World War (1939–45).',
    tags: [
      'Longbows, Falkirk (1298) & Agincourt (1415)',
      'Pike-and-Shot, New Model Army & Naseby (1645)',
      'Waterloo (1815), Balaclava (1854) & Cardwell',
      'Total War, the Somme (1916) & Iraq (2003)',
      'London WWII (1939–45): Blitz, Shelters & Censorship',
    ],
  },
  henry_viii_ministers: {
    period: '1509 – 1540',
    synopsis:
      'Trace three turbulent decades in which a young Renaissance prince and two extraordinary common-born chief ministers—Cardinal Thomas Wolsey and Thomas Cromwell—rebuilt the English state and severed ties with Rome. Investigate Wolsey’s domestic reforms, the Amicable Grant, and the Field of the Cloth of Gold; examine Catherine of Aragon’s defence, the Break with Rome, and the executions of Elizabeth Barton, John Fisher, and Thomas More; and assess how Cromwell’s financial revolution, the Dissolution of the Monasteries, the 1536 Pilgrimage of Grace, and the Cleves crisis transformed Tudor England.',
    tags: [
      'Henry VIII, Wolsey & Amicable Grant',
      'Great Matter & Fall of Wolsey (1529)',
      'Break with Rome & Act of Supremacy (1534)',
      'Cromwell, Government & Royal Marriages',
      'Dissolution of Monasteries & Pilgrimage of Grace',
    ],
  },
  richard_and_john: {
    period: '1189 – 1216',
    synopsis:
      'Follow twenty-seven turbulent years across the Angevin Empire under two sharply contrasted brothers: Richard the Lionheart, warrior-king of the Third Crusade, and King John, whose relentless taxation, bitter quarrel with Pope Innocent III, and catastrophic defeat at Bouvines provoked baronial rebellion. Investigate the feudal hierarchy, medieval towns and antisemitic pogroms, Richard’s ransom and Hubert Walter’s governance, the loss of Normandy in 1204, Magna Carta at Runnymede in 1215, and Prince Louis of France’s invasion before William Marshal saved the crown for nine-year-old Henry III.',
    tags: [
      'Feudal Society, Kingship & Royal Revenues',
      'Antisemitic Pogroms & Medieval Town Life',
      'Third Crusade, Acre, Arsuf & Richard’s Ransom',
      'Château Gaillard & Loss of Normandy (1204)',
      'Interdict, Bouvines, Magna Carta & Barons’ War',
    ],
  },
  anglo_saxon_norman: {
    period: 'c1060 – 1088',
    synopsis:
      'From the wealthy, tightly governed shires of Edward the Confessor’s England to the castle-studded feudal realm of William the Conqueror, trace the most dramatic political and social upheaval in British history. Investigate the House of Godwin, the four claimants of 1066, Fulford Gate, Stamford Bridge, and Hastings; examine how motte-and-bailey castles, the Harrying of the North, and sweeping land forfeiture crushed English and Norman rebellions; and assess how feudalism, Archbishop Lanfranc’s Church reforms, Norman royal government, Forest Laws, the 1086 Domesday Book, and the 1088 succession crisis transformed England.',
    tags: [
      'Anglo-Saxon Society, Witan & Earldoms',
      '1066 Succession, Stamford Bridge & Hastings',
      'Rebellions, Harrying of the North & Castles',
      'Feudal System, Lanfranc & Norman Church',
      'Domesday Book (1086) & 1088 Succession',
    ],
  },
  american_west: {
    period: 'c1835 – c1895',
    synopsis:
      'Across sixty dramatic years on the Great Plains, two incompatible visions of land and life collided. Trace how Lakota, Cheyenne, and Plains Indigenous nations thrived around the buffalo and sacred Pahá Sápa before overland Oregon Trail wagons, Mormon pioneers, Forty-Niners, transcontinental railroads, open-range cattle barons, Black Exodusters, and homesteaders transformed the continent—culminating in Little Bighorn, the Johnson County War, the Dawes Act, Wounded Knee, and the closure of the frontier.',
    tags: [
      'Indigenous Plains Ways of Life & 1851 Treaties',
      'Oregon Trail, Mormons & 1849 Gold Rush',
      '1862 Homestead Act, Railroads & Cattle Boom',
      'Little Bighorn (1876) & Johnson County (1892)',
      'Buffalo Extermination, Dawes Act & Wounded Knee',
    ],
  },
  spain_new_world: {
    period: 'c1490 – c1555',
    synopsis:
      'Across sixty-five transformative years, Spain built the first global seaborne empire from Caribbean islands to the silver peaks of the Andes. Trace Columbus’s 1492 gamble, Taino and Carib encounters, smallpox, and the Treaty of Tordesillas; follow Balboa, Magellan, and Cortés’s Tlaxcalan alliance in the fall of Tenochtitlan; and evaluate Pizarro’s capture of Atahuallpa, Las Casas and the 1542 New Laws, silver at Potosí and Zacatecas, and how Atlantic treasure and the slave trade reshaped Spain itself.',
    tags: [
      'Columbus, Tainos & Treaty of Tordesillas (1494)',
      'Cuba, Balboa & Magellan’s Circumnavigation',
      'Cortés, Tlaxcalans & Fall of Tenochtitlan (1521)',
      'Pizarro, Cajamarca & Siege of Cuzco (1532–37)',
      'New Laws (1542), Potosí Silver & Impact on Spain',
    ],
  },
  british_america: {
    period: '1713 – 1783',
    synopsis:
      'Seventy tumultuous years transformed thirteen Atlantic coastal colonies into an independent United States and a loyal British Canada. Follow settlement, Scots-Irish and German immigration, piracy, and the brutality and resistance of transatlantic slavery from Stono to Fort Mose; trace the Great Awakening, Benjamin Franklin, the French and Indian War, Pontiac’s Rebellion, and the Paxton Boys; and analyse how taxation, boycotts, Saratoga, Yorktown, and Loyalist exile fractured Britain’s first North American empire.',
    tags: [
      'Settlement, Piracy & Governor Spotswood (1713–22)',
      'Slavery, Stono (1739), Fort Mose & NY Conspiracy',
      'Great Awakening, Enlightenment & French-Indian War',
      'Pontiac, Proclamation Act, Paxton Boys & Sugar Act',
      'Stamp Act to Yorktown, Slavery & Loyalist Exile',
    ],
  },
  gcse_cold_war: {
    period: '1941 – 1991',
    synopsis:
      'Forged solely to defeat Nazi Germany, the wartime Grand Alliance rapidly fractured across an Iron Curtain of rival ideologies, atomic intimidation, and competing spheres of influence. Follow the unfolding superpower confrontation across three decisive Key Topics—from the Berlin Blockade, NATO, and the 1956 Hungarian Uprising through the Berlin Wall, the Thirteen Days over Cuba, and the 1968 Prague Spring, to 1970s Détente, the Soviet war in Afghanistan, Reagan’s Strategic Defence Initiative, Gorbachev’s "New Thinking", and the fall of the Berlin Wall and collapse of the USSR.',
    tags: [
      'Grand Alliance & Wartime Conferences',
      'Berlin Blockade, NATO & Hungary (1956)',
      'Berlin Wall & Cuban Missile Crisis',
      'Prague Spring & Brezhnev Doctrine (1968)',
      'Détente, Afghanistan & Collapse of USSR',
    ],
  },
  cme_new: {
    period: '1945 – 1995',
    synopsis:
      'Imperial promises carved across desert sand, post-Holocaust desperation, and sacred claims to the same ancient earth ignited fifty years of unrelenting conflict. From the fiery partition of the British Mandate and the 1948 War to Nasser’s defiance in the Suez Crisis, the lightning strikes of the Six-Day War, and the shock of Yom Kippur. Follow the high-stakes diplomacy and tragic human cost—from Camp David to the Oslo Accords—in the world’s most volatile geopolitical crossroads.',
    tags: [
      '1948 Arab-Israeli War',
      'Suez Crisis (1956)',
      'Six-Day War (1967)',
      'Yom Kippur War (1973)',
      'Camp David & Oslo Accords',
    ],
  },
  usa: {
    period: '1954 – 1975',
    synopsis:
      "Torn apart by two simultaneous existential struggles, the United States fought a ferocious battle for its own soul at home and abroad. On the domestic front, Black Americans risked their lives against Jim Crow terror, police dogs, and disenfranchisement—advancing from the legal triumph of Brown v. Topeka and MLK's non-violent marches to the fiery radicalism of Malcolm X and Black Power. Simultaneously, deep in the Southeast Asian jungle, over 500,000 conscripted GIs waged a brutal counter-insurgency against resilient Vietcong guerrillas. As napalm, the 1968 Tet Offensive, and the My Lai massacre were beamed into American living rooms, anti-war protests, student strikes, and the Kent State shootings fractured the nation, culminating in painful withdrawal and the fall of Saigon in 1975.",
    tags: [
      'Brown v. Topeka & Montgomery',
      'Birmingham & Voting Rights Act',
      'Malcolm X & Black Power',
      'Gulf of Tonkin & Vietcong Tactics',
      'Tet Offensive & Kent State Protests',
    ],
  },

  // === CAMBRIDGE OCR GCSE (9–1) ANCIENT HISTORY (J198) ===
  ocr_persian_empire: {
    period: '559 – 465 BC',
    synopsis:
      'From the rugged mountain highlands of Persis, four Achaemenid monarchs forged the ancient world’s first multi-continental superpower stretching from the Indus Valley to Egypt and the Aegean. Follow Cyrus the Great toppling Media, Lydia, and Babylon through bold campaigns and royal religious tolerance, test Herodotus’ hostile tales of Cambyses II’s "madness" in Egypt against contemporary hieroglyphic stelae, explore Darius I’s satrapies, Royal Road, Persepolis palaces, and defeat at Marathon, and sail with Xerxes I across the Hellespont to Thermopylae, Salamis, Plataea, and Eurymedon.',
    tags: [
      'Cyrus the Great & The Cyrus Cylinder',
      'Cambyses II in Egypt & Apis Stelae',
      'Darius I, Bisitun & Persepolis',
      'Ionian Revolt & Marathon (490 BC)',
      'Xerxes I: Thermopylae, Salamis & Plataea',
    ],
  },
  ocr_alexander: {
    period: '356 – 323 BC',
    synopsis:
      'Taught by Olympias that Achilles and Zeus Ammon ran in his veins and trained by Philip II and Aristotle at Pella and Mieza, Alexander III crossed into Asia at twenty-one and toppled the Persian Empire before dying in Babylon aged thirty-two. Interrogate our prescribed ancient sources—Plutarch, Arrian, Diodorus, the Pompeii Mosaic, the Alexander Sarcophagus, the Babylonian Astronomical Diary, and Hellenistic silver coinage—across Granicus, Tyre, Gaugamela, the burning of Persepolis, Cleitus’ murder at Maracanda, Callisthenes and proskynesis, the Hyphasis mutiny, Hephaestion’s death, and the mystery of 323 BC.',
    tags: [
      'Olympias, Philip II & Bucephalas',
      'Granicus, Siege of Tyre & Siwah',
      'Gaugamela & Burning of Persepolis',
      'Cleitus, Persian Dress & Callisthenes',
      'Hyphasis Mutiny, Susa & Death in Babylon',
    ],
  },
  ocr_foundations_of_rome: {
    period: '753 – 440 BC',
    synopsis:
      'How did a cluster of Iron Age wattle-and-daub huts above the marshy River Tiber become a fiercely Republican city-state governed by consuls, tribunes, and bronze law tables? Test Livy and Dionysius’ dramatic stories of Aeneas, Romulus, Numa, and the Etruscan Tarquins directly against Palatine post-holes, the Cloaca Maxima, the François Tomb, and the Lapis Satricanus—before tracing the 509 BC expulsion of Tarquinius Superbus, Lars Porsena, Lake Regillus, plebeian military strikes to the Sacred Mount, the Twelve Tables, and the Valerio-Horatian Laws.',
    tags: [
      'Aeneas, Romulus & Palatine Archaeology',
      'Servius Tullius & Tarquinius Superbus',
      '509 BC Republic, Porsena & Lake Regillus',
      'First Secession & Tribunes (494 BC)',
      'Twelve Tables & Valerio-Horatian Laws',
    ],
  },
  ocr_cleopatra: {
    period: '69 – 30 BC',
    synopsis:
      'Scholar, naval strategist, living goddess Isis to millions of Egyptians, and public enemy number one in Augustan Rome—who was the real Cleopatra VII? Weigh hostile Roman poetry and biography (Plutarch, Cicero, Virgil, Horace, Suetonius, Dio, Velleius) against Cleopatra’s own Egyptian temple reliefs at Dendera and silver coins from Alexandria, Cyprus, and Ascalon as she navigates sibling civil war, alliance with Julius Caesar and Caesarion’s birth, golden diplomacy with Mark Antony at Tarsus, the Donations of Alexandria, blockade at Actium, and defiant royal suicide in 30 BC.',
    tags: [
      'Ptolemaic Alexandria & Nine Languages',
      'Julius Caesar, Alexandrian War & Caesarion',
      'Isis-Hathor Persona, Dendera & Rome Visit',
      'Mark Antony, Tarsus & 34 BC Donations',
      'Battle of Actium & Royal Suicide (30 BC)',
    ],
  },

  // === KEY STAGE 2 CURRICULUM UNITS ===
  ks2_romans: {
    period: '55 BC – AD 410',
    synopsis:
      "How did the mighty Roman Empire conquer Britain and transform life on our island forever? Step inside smoky thatched Iron Age roundhouses and giant earth hillforts before marching ashore in AD 43 alongside 40,000 Roman legionaries and Emperor Claudius's war elephants. Witness Queen Boudicca's fiery rebellion that burned Londinium into red clay, read real 2,000-year-old wooden ink letters from Vindolanda beside Hadrian's 73-mile stone wall, explore Aquae Sulis steam baths and hypocaust floors, and uncover the Roman roads, cities, calendar, and Latin words still shaping Britain today.",
    tags: [
      'Iron Age Celts & Hillforts',
      'Claudius & AD 43 Invasion',
      "Boudicca's Rebellion (AD 60–61)",
      "Hadrian's Wall & Vindolanda",
      'Roman Roads, Baths & Villas',
      'AD 410 & Roman Legacy Today',
    ],
  },
  ks2_ww2: {
    period: '1933 – 1945',
    synopsis:
      "How did the Second World War transform children's lives across Britain and Europe? Step into the shoes of wartime children clutching cardboard gas mask boxes at railway stations during Operation Pied Piper, trace pre-war Jewish family life in Europe and the courage of Kindertransport rescuers like Trevor Chadwick and Nicholas Winton, shelter during the Blitz, 'Dig for Victory', crack Enigma codes at Bletchley Park, and follow the Windermere Children rebuilding their lives in 1945.",
    tags: [
      'Operation Pied Piper (Evacuation)',
      'Pre-War Life & Kindertransport',
      'The Blitz & Air Raid Shelters',
      'Dig for Victory & Rationing',
      'Women at War & Bletchley Park',
      'VE Day & The Windermere Children',
    ],
  },
  ks2_stone_to_iron_age: {
    period: 'c. 800,000 BC – AD 43',
    synopsis:
      "How did life in Britain transform across 800,000 years from Ice Age mammoth hunters to Celtic hillfort builders? Follow Palaeolithic families flaking teardrop flint handaxes at Creswell Crags, watch rising North Sea waves drown the green hunting plains of Doggerland around 6500 BC, and step inside 5,000-year-old stone beds and dressers uncovered by an Orkney storm at Skara Brae. Haul Welsh bluestones and 25-tonne sarsen trilithons at Stonehenge, decode Alpine tooth enamel inside the Amesbury Archer's grave, dig into 'Britain's Pompeii' at Must Farm for 3,000-year-old wooden wheels and bowls of porridge, and climb the giant ramparts of Maiden Castle on the eve of Rome!",
    tags: [
      'Ice Age Flint & Sunken Doggerland',
      'Neolithic Farming & Skara Brae',
      'Stonehenge & Durrington Walls',
      'Bronze Age & The Amesbury Archer',
      'Must Farm & Iron Age Hillforts',
    ],
  },
  ks2_anglo_saxons_vikings: {
    period: 'AD 410 – 1066',
    synopsis:
      "How did rival Anglo-Saxon kingdoms and dragon-prowed Viking fleets clash and unite to forge the Kingdom of England? Cross the stormy North Sea after Rome's departure in AD 410 into smoky thatched timber halls, uncover the 27-metre ghost ship and garnet-studded warrior helmet inside Sutton Hoo Mound 1, and witness Viking longships strike Holy Island at Lindisfarne in AD 793. Stand beside King Alfred the Great in the Somerset marshes and behind his 33 walled burhs, dig beneath Jorvik's Coppergate workshops to find antler combs and Baghdad silver coins, and march with Aethelflaed, King Athelstan, King Cnut, and Harold Godwinson to the dramatic twin battles of 1066!",
    tags: [
      'Angles, Saxons & Jutes (AD 410+)',
      'Sutton Hoo Ship Burial & Bede',
      'Lindisfarne AD 793 & Longships',
      'Alfred the Great & The Danelaw',
      'Jorvik, Athelstan, Cnut & 1066',
    ],
  },
  ks2_ancient_egypt: {
    period: 'c. 3100 – 30 BC',
    synopsis:
      "Why did one of humanity's greatest civilisations blossom along a narrow green ribbon cutting through the scorching Sahara Desert? Compare the four earliest river civilisations—Sumer, the Indus Valley, Shang China, and Ancient Egypt—before sailing down the River Nile to watch summer floods lay down rich black silt (*Kemet*). Haul 2.3 million limestone blocks up Khufu's Great Pyramid at Giza, crack 700 sacred hieroglyphs with the Rosetta Stone, wrap mummies for the Weighing of the Heart, meet mighty Pharaohs Hatshepsut and Ramesses II, and peer by candlelight with Howard Carter into Tutankhamun's golden tomb!",
    tags: [
      'Four Cradles & Gift of the Nile',
      'Pyramids of Giza & Great Sphinx',
      'Scribes, Papyrus & Rosetta Stone',
      'Mummies & Weighing of the Heart',
      'Hatshepsut, Ramesses II, Tutankhamun & Cleopatra',
    ],
  },
  ks2_ancient_greece: {
    period: 'c. 800 – 146 BC',
    synopsis:
      "How did a land of steep mountains and a thousand sunlit Aegean islands invent democracy, theatre, the Olympic Games, and modern science? Step inside fiercely independent Greek city-states (*poleis*) to debate votes on Athens's rocky Pnyx hill and compare life inside Sparta's warrior barracks. Climb Mount Olympus with Zeus and Athena, sprint barefoot on Olympia's 776 BC track during the Sacred Truce, lock bronze shields at Marathon and Thermopylae, ram Persian warships in wooden triremes at Salamis, question everything with Socrates and Hippocrates, and march across three continents with Alexander the Great!",
    tags: [
      'Aegean Islands & Rival Poleis',
      'Athenian Democracy vs Sparta',
      'Olympian Gods & 776 BC Olympics',
      'Marathon, Thermopylae & Salamis',
      'Socrates, Hippocrates & Alexander the Great',
    ],
  },
  ks2_early_islamic_baghdad: {
    period: 'c. AD 750 – 1258',
    synopsis:
      "While Anglo-Saxon towns in Britain held just a few thousand people around AD 900, nearly one million citizens lived inside the dazzling brick walls of Baghdad! Watch Caliph al-Mansur lay out his circular Round City beside the River Tigris in AD 762, step inside the world-famous House of Wisdom where Muslim, Christian, and Jewish scholars translated ancient books onto cheap Samarkand paper, and discover how al-Khwarizmi gave us zero (0–9), algebra, and algorithms! Craft brass star-finding astrolabes, visit free bimaristan hospitals, sail Indian Ocean dhows, trace Baghdad silver dirhams all the way to Viking York, and uncover how Golden Age science sparked Europe's Renaissance!",
    tags: [
      'Round City of Baghdad (AD 762)',
      'House of Wisdom & Paper Mills',
      'Zero, Algebra, Astrolabes & Hospitals',
      'Silk Road Caravans & Viking Dirhams',
      'Geometric Art, 1258 Siege & Global Legacy',
    ],
  },
  ks2_maya_civilisation: {
    period: 'c. 2000 BC – AD 1500',
    synopsis:
      "How did the Ancient Maya build towering stone step-pyramids, write folding bark-paper books, and invent zero deep inside the tropical rainforests of Mesoamerica? Dive into natural limestone cenote sinkholes, plant Three Sisters gardens of maize, beans, and squash, and uncover the green jade mosaic mask of King Pakal beneath Palenque! Count in base-20 with shells, dots, and bars, track Venus from Chichén Itzá's El Caracol observatory, sip frothy chilli-spiced cacao, bounce heavy rubber balls off padded hips in Pok-ta-Pok, solve the AD 900 drought mystery, and meet seven million proud Maya people thriving today!",
    tags: [
      'Rainforest Cities, Cenotes & Maize',
      'Tikal, Palenque & King Pakal',
      'Maya Glyphs, Bark Codices & Zero',
      'Frothy Cacao & Pok-ta-Pok Ballcourts',
      'Chichén Itzá, AD 900 & 7 Million Maya Today',
    ],
  },
  ks2_crime_and_punishment: {
    period: 'AD 43 – Present',
    synopsis:
      "How have crimes, trials, policing, and punishments transformed across two thousand years of British history? Drop folded lead curse tablets into Sulis Minerva's steaming spring at Roman Bath, sound the cow-horn for an Anglo-Saxon Hue and Cry, and count silver wergild shillings before priests test deadlocked cases with red-hot iron! Watch King Henry II's twelve-person juries and 1215 Magna Carta reshape English justice, step down into the Westminster cellars beside Guy Fawkes's 36 gunpowder barrels, meet coastal tea smugglers, pistol-waving highwaymen, and Quaker reformer Elizabeth Fry inside Newgate Prison, and trace modern crime-fighting from Sir Robert Peel's 1829 blue-coated 'Bobbies' to 1901 Scotland Yard fingerprints and Sir Alec Jeffreys's 1984 Leicester DNA profiling!",
    tags: [
      'Roman Law & Bath Curse Tablets',
      'Anglo-Saxon Tithings, Wergild & Ordeals',
      'Norman Forest Laws, Juries & Magna Carta',
      'Tudor Vagrants, 1605 Plot & Witch Trials',
      'Bloody Code, Elizabeth Fry, 1829 Bobbies & DNA',
    ],
  },
  ks2_kingdom_of_benin: {
    period: 'c. AD 900 – 1897',
    synopsis:
      "How did the West African rainforest Kingdom of Benin dig sixteen thousand kilometres of red-clay earthworks, light broad avenues with palm-oil street lamps, and cast over nine hundred royal brass palace plaques? Journey to Edo in southern Nigeria to contrast AD 900 Ogiso rainforest towns with Anglo-Saxon Britain, walk through Oba Ewuare the Great's nine guarded city gates, and step onto Igun Street as master casters pour glowing molten brass into baked clay moulds! Meet wise Queen Mother Idia and spot sacred leopards and mudfish at the royal court, welcome Portuguese ships trading brass manillas at Gwato port in 1485, read Dutch writer Olfert Dapper's 1668 praise of Benin City, and investigate the 1897 British invasion alongside modern museum restitution to Nigeria today!",
    tags: [
      'Ogiso Rulers & 16,000 km Iya Earthworks',
      'Oba Ewuare the Great & Golden Benin City',
      'Igun Street Lost-Wax Brass Plaques',
      'Queen Mother Idia & Royal Oba Court',
      'Portuguese Manillas, 1897 & Restitution Today',
    ],
  },
  ks1_toys_homes_seaside: {
    period: 'Within Living Memory',
    synopsis:
      'Step inside living memory with Grandma and Grandad! Sort wood, tin, and plastic toys, peek at rotary phones and old kettles, explore British seaside piers and wooden beach huts, and become a real Year 1 history detective.',
    tags: [
      'Me, Babies & Growing Up',
      'Toys From Long Ago',
      'Wood, Tin & Plastic',
      'Inside Old Homes',
      'British Seaside Holidays',
    ],
  },
  ks1_local_history_doorstep: {
    period: '1829 – Today',
    synopsis:
      'Put on your detective eyes right outside the school gate! Crack the secret royal letters on red postboxes (VR, GR, EIIR, CIIIR), peek inside an 1894 classroom with stone slates, spot 1909 datestones and old OS maps, and compare horse carts with steam trains and red buses.',
    tags: [
      'Our Street Long Ago & Today',
      'Royal Red Postboxes (VR to CIIIR)',
      '1894 Schools & Stone Slates',
      'Old Maps, Trig Pillars & Datestones',
      'Horse Carts, Canals & Red Buses',
    ],
  },
  ks1_castles_and_monarchs: {
    period: '1066 – Today',
    synopsis:
      'Explore nearly 1,000 years from steep grassy mottes and stone castles to sparkling royal crowns and bright modern palaces! Warm up beside a castle kitchen hearth, join a medieval feast inside the Great Hall, meet Elizabeth I, Victoria, Elizabeth II, and King Charles III — with zero siege gore.',
    tags: [
      'Mottes, White Tower & Bayeux Cloth',
      'Moats, Gatehouses & Spiral Stairs',
      'Great Hall Feasts & Hearth Kitchens',
      'Queens Elizabeth I & Victoria',
      'Elizabeth II, Charles III & Palaces',
    ],
  },
  ks1_great_fire_of_london: {
    period: 'September 1666',
    synopsis:
      'Travel back over 360 years to narrow wooden London in September 1666! Step inside Thomas Farriner’s bakery on Pudding Lane, crack Samuel Pepys’s secret shorthand diary, try leather buckets and wide firebreaks, and see how King Charles II and Sir Christopher Wren rebuilt a stronger brick city with St Paul’s Cathedral and The Monument.',
    tags: [
      'London Long Ago & Wooden Streets (1666)',
      'Pudding Lane & Why the Fire Spread',
      'Samuel Pepys’s Secret Shorthand Diary',
      'Leather Buckets, Squirts & Firebreaks',
      'Brick City, St Paul’s & The Monument',
    ],
  },
  ks1_nurses_who_changed_history: {
    period: '1854 – 1860',
    synopsis:
      'Compare two brave healers from the 1850s! Follow Florence Nightingale with her lamp, soap, and famous rose chart at Scutari Hospital, and travel from Kingston, Jamaica with Mary Seacole to her welcoming British Hotel.',
    tags: [
      'Old & Clean Modern Hospitals',
      'Florence Nightingale & 38 Nurses',
      'The Lamp & Rose Chart at Scutari',
      'Mary Seacole & the British Hotel',
      'Two Statues We Remember Today',
    ],
  },
  ks1_pioneers_flight_exploration: {
    period: '1903 – 1969',
    synopsis:
      'Blast off on a 66-year sky adventure! Watch the 1783 Montgolfier balloon float skyward, count 12 seconds with Orville and Wilbur Wright at Kitty Hawk, soar with Brave Bessie Coleman and Amelia Earhart, and walk on the Moon with Katherine Johnson’s maths and Apollo 11.',
    tags: [
      '1783 Montgolfier Hot-Air Balloon',
      'Wright Brothers & 12 Seconds (1903)',
      'Brave Bessie Coleman (1921)',
      'Amelia Earhart Solo Flight (1932)',
      'Katherine Johnson & Apollo 11 (1969)',
    ],
  },
  ks2_victorian_britain: {
    period: '1837 – 1901',
    synopsis:
      "How did sixty-four dramatic years under Queen Victoria transform Britain with thundering steam locomotives, towering cotton mills, strict Board Schools, and dazzling inventions? Board Brunel's Great Western Railway as clocks switch to Greenwich Railway Time and Rowland Hill launches the 1840 Penny Black stamp, then step inside smoky Manchester mills and dark Yorkshire coal seams to hear eight-year-old trapper Sarah Gooder's real 1842 testimony! Campaign alongside Lord Shaftesbury and Dr Thomas Barnardo to rescue working and homeless children, chant the Three Rs with Welsh slates inside an 1880s red-brick classroom, marvel beneath Hyde Park's glass Crystal Palace with Ada Lovelace and Mary Seacole, and ride a Bank Holiday steam train to the Victorian seaside!",
    tags: [
      'Queen Victoria, Brunel & 1840 Penny Black',
      'Cotton Mills & Coal-Mine Children (1842)',
      'Workhouses, Shaftesbury & Dr Barnardo',
      '1870–1891 Board Schools & Welsh Slates',
      '1851 Crystal Palace, Inventions & Seaside',
    ],
  },
  ks2_local_history_detective: {
    period: 'AD 43 – Present',
    synopsis:
      "How can we become real history detectives and uncover two thousand years of hidden clues right outside our own school gates? Crack the secret settler code inside British town names from Roman -chester forts to Saxon -ton villages and Viking -by farms, compare 1880s Ordnance Survey street maps against modern roads, and look upstairs above plastic shopfronts to spot overhanging Tudor oak jetties, Georgian sash windows, Victorian red brick, and royal V.R. postboxes! Open real 1881 UK Census pages and handwritten Victorian School Logbooks, trace canal locks and vanished branch-line stations, research one local surname respectfully on your town's War Memorial using Commonwealth War Graves records, and record living elders' memories of pre-1971 shillings!",
    tags: [
      'Place-Name Endings & 1880s OS Maps',
      'Tudor-to-Victorian High Street Clues',
      '1881 Census, Parish & School Logbooks',
      'Turnpikes, Canals, Mills & Stations',
      'CWGC War Memorials & Oral History',
    ],
  },
};

/**
 * Crisp, uniform 2-sentence desktop/mobile Home-tab hooks (30–46 words) for every KS2, KS3 & GCSE unit.
 * Preserves the full literary `synopsis` above for print textbooks and teacher guides while keeping
 * every unit Home tab concise, scannable, and visually uniform.
 */
export const UNIT_HOME_HOOKS = {
  // === KEY STAGE 2 ===
  ks2_romans:
    "How did the mighty Roman Empire conquer Britain and change life on our island forever? Step inside Iron Age hillforts before Emperor Claudius's army lands in AD 43, witness Queen Boudicca's fiery rebellion, and explore Hadrian's Wall, steam baths, and Roman roads.",
  ks2_ww2:
    "How did the Second World War transform children's lives across Britain and Europe? Carry a cardboard gas mask box during Operation Pied Piper, follow brave Kindertransport rescuers, shelter in the Blitz, crack Enigma codes at Bletchley Park, and meet the Windermere Children rebuilding their lives in 1945.",
  ks2_stone_to_iron_age:
    'How did life in Britain change across 800,000 years from Ice Age hunters to Celtic hillfort builders? Follow Stone Age families across sunken Doggerland and Skara Brae, haul giant stones at Stonehenge, and explore Bronze Age Must Farm and Iron Age Maiden Castle.',
  ks2_anglo_saxons_vikings:
    'How did rival Anglo-Saxon kingdoms and Viking fleets clash and unite to build the Kingdom of England? Uncover the Sutton Hoo ship burial, witness the AD 793 raid on Lindisfarne, stand with King Alfred the Great, and explore Viking Jorvik up to 1066.',
  ks2_ancient_egypt:
    "Why did one of the world's greatest ancient civilisations grow along the River Nile? Sail past the Great Pyramid at Giza, crack sacred hieroglyphs with the Rosetta Stone, meet Pharaohs Hatshepsut and Ramesses II, and peer into Tutankhamun's golden tomb.",
  ks2_ancient_greece:
    "How did a land of mountains and sunlit islands invent democracy, theatre, and the Olympic Games? Compare daily life in Athens and Sparta, sprint on Olympia's 776 BC track, lock bronze shields at Marathon and Thermopylae, and march with Alexander the Great.",
  ks2_early_islamic_baghdad:
    "How did the Round City of Baghdad become the world's brightest centre of science and learning around AD 900? Step inside the House of Wisdom where scholars invented algebra, craft brass astrolabes, visit free hospitals, and trace Baghdad silver coins to Viking York.",
  ks2_maya_civilisation:
    "How did the Ancient Maya build towering stone pyramids and invent zero deep inside the rainforest? Explore limestone cenotes and King Pakal's jade mask, decode bark-paper books, sip frothy cacao, play Pok-ta-Pok, and meet seven million Maya people thriving today.",
  ks2_crime_and_punishment:
    "How have crimes, trials, and punishments changed across two thousand years of British history? Follow Roman curse tablets, Anglo-Saxon Hue and Cry, Magna Carta, Guy Fawkes, and Elizabeth Fry through to Robert Peel's 1829 Bobbies, Scotland Yard fingerprints, and modern DNA.",
  ks2_kingdom_of_benin:
    "How did the West African rainforest Kingdom of Benin build 16,000 kilometres of earthworks and cast hundreds of royal brass plaques? Walk through Oba Ewuare's guarded city gates, meet Queen Mother Idia, and investigate the 1897 British invasion and museum return today.",
  ks2_victorian_britain:
    "How did sixty-four years under Queen Victoria transform Britain with steam trains, mills, and new schools? Ride Brunel's railways, hear eight-year-old coal-mine worker Sarah Gooder's real 1842 story, step into an 1880s classroom, and visit the dazzling 1851 Crystal Palace.",
  ks2_local_history_detective:
    'How can we become real history detectives and uncover two thousand years of hidden clues outside our own school gates? Crack place-name endings, compare 1880s street maps, read real 1881 Census pages and Victorian School Logbooks, and research your local War Memorial.',

  // === KEY STAGE 3 ===
  medieval_england:
    'Follow England’s violent transformation from the 1066 Norman Conquest through feudalism, castles, and royal clashes with the Church. Track how Magna Carta, the Black Death, and the Peasants’ Revolt challenged unchecked power.',
  water_and_sanitation:
    'Trace two thousand years of Britain’s battle against filth and waterborne disease, from Roman aqueducts to medieval lead conduits. Discover how John Snow and Joseph Bazalgette defeated cholera and rebuilt London from the sewers up.',
  monarchy_religion_power:
    'Explore how Henry VIII’s Break with Rome, the Spanish Armada, and the Gunpowder Plot plunged Britain into religious conflict. Follow Charles I’s clash with Parliament through civil war, regicide, and the 1689 Bill of Rights.',
  first_british_empire:
    'Investigate how chartered trade monopolies seized power in Mughal Bengal while Britain built an Atlantic plantation empire on chattel slavery. Follow fierce resistance from Queen Nanny, Haiti, and Sam Sharpe through to 1838 emancipation.',
  industrialisation_and_empire:
    'Discover how steam engines, iron furnaces, and cotton mills turned Britain into the “Workshop of the World” at a steep cost in child labour and urban slums. Follow ordinary workers—from Peterloo to the Chartists and the 1872 Secret Ballot—fighting for rights and the vote.',
  second_british_empire:
    'Examine how ironclad naval power and industrial wealth enabled Britain to rule a quarter of humanity across India and Africa—and how post-war debt, Gandhi’s mass campaigns, Suez 1956, and Africa’s Wind of Change dismantled that empire into the Commonwealth by 1965.',
  australia:
    'Look beyond the colonial myth of terra nullius to explore 65,000 years of First Nations custodianship before the 1788 First Fleet. Trace convict transportation, Frontier Wars resistance, the Eureka Stockade, and 1901 Federation.',
  great_war:
    'Trace how German unification, imperial rivalry, the Dreadnought arms race, and rival alliances turned Europe into a powder keg. Follow the thirty-day July Crisis after Sarajevo that pulled the continent into total war.',
  great_war_part2:
    'Follow the Great War from 1914 enlistment to industrial trench warfare on the Western Front and the Somme. Examine the global sacrifice of Empire troops, life on the Home Front, and the bitter 1919 peace at Versailles.',
  interwar_ww2:
    'Trace the rise of Mussolini, Stalin, and Hitler out of 1920s crisis, the fierce debate over appeasement, and Britain’s 1940 survival in the skies and Blitz shelters. Connect El Alamein, Stalingrad, the Atlantic, and D-Day alongside millions of Commonwealth soldiers and the solemn 1945 atomic aftermath.',
  ks3_migration_britain:
    'Journey from Roman frontier soldiers on Hadrian’s Wall and Viking Jorvik through medieval Jewish and Flemish England, Black Tudors, Huguenot silk weavers, Equiano, Sancho, South Asian Ayahs and Lascars, Irish Famine arrivals, East End Jewish refuge, and the 1905 Aliens Act.',
  stuarts_civil_war:
    'Explore Stuart Britain and Ireland from the 1603 Union of the Crowns and Gunpowder Plot through Scottish, Irish, and English rebellions, Levellers and Diggers, the 1645–1647 witchcraft trials, Cromwell’s rule, the Plague and Great Fire, and the 1689 Bill of Rights.',
  ks3_local_history_detective:
    'Investigate five real UK regional exemplars — Milton Keynes, Dundee, Belfast, Cardiff’s Butetown, and Bristol alongside Edinburgh — to master map regression, census record linkage, war memorials, critical oral history, and contested public memory on your own town’s doorstep.',
  pre_1066_britain:
    'Learn chronology, provenance, inference, interpretations, and significance inside real early British history — from the Battersea Shield, Bath curse tablets, and Offa’s gold dinar to Æthelflæd’s Mercia, Cnut’s North Sea Empire, and Emma of Normandy’s England on 5 January 1066.',
  medieval_world_connected:
    'Journey from Abbasid Baghdad, Fatimid Cairo, and Umayyad Córdoba across monsoon Indian Ocean sea lanes and Mongol highways to Mansa Musa’s Mali, Great Zimbabwe, and Benin—testing chronicles against manuscripts, coins, and maps to see why Western Europe sat on the outer edge before 1500.',
  age_of_revolutions:
    'From 1789 Paris streets and Haiti’s 1794 emancipation decree through Napoleon’s Code Civil, 1830–1848 barricades, and the 1832 “male person” bar, follow Suffragists and Suffragettes across sixty years of marches, prison force-feeding, and wartime shell factories until equal voting passed in 1928.',
  the_shoah:
    'Begin with vibrant pre-war European Jewish life before tracing how Nazi racial laws stripped citizens of rights and led to industrial mass murder. Confront the Warsaw Ghetto, Auschwitz-Birkenau, armed resistance, rescue, and post-war justice.',
  cold_war:
    'Track the forty-five-year ideological standoff between the USA and USSR, from the Berlin Airlift and proxy wars to the Cuban Missile Crisis. Discover how deterrence, the Berlin Wall, and Gorbachev’s reforms ended the Cold War.',
  post_war_britain:
    'Trace a century of democratic transformation from the Suffragettes and the 1948 NHS to Windrush, the Bristol Bus Boycott, and CND nuclear protests. Investigate how grassroots strikes and direct action—at Ford Dagenham, London Pride, Grunwick, the Miners’ Strike, and DAN—drove equal pay, LGBTQ+, and disability rights.',
  us_civil_rights:
    'Trace how grassroots courage and legal victories broke Southern Jim Crow segregation from Brown v. Board (1954) and Montgomery (1955) to Birmingham, Selma, Malcolm X, Black Power, and Britain’s 1963 Bristol Bus Boycott.',

  // === GCSE (EDEXCEL, AQA, OCR) ===
  crime_punishment:
    'Trace a thousand years of British justice from Anglo-Saxon wergild and trial by ordeal to Robert Peel’s police, Pentonville, and DNA profiling. Includes a street-level Historic Environment study of Victorian Whitechapel (c1870–c1900).',
  edexcel_medicine:
    'Follow nearly eight centuries (c1250–present) from medieval humoral theory and Renaissance anatomy to germ theory, penicillin, and DNA. Includes a frontline Historic Environment investigation into surgery and evacuation on the Western Front.',
  russia_soviet_union:
    'Follow Russia from the 1917 overthrow of Tsar Nicholas II and the Bolshevik Revolution through Civil War, War Communism, and Lenin’s NEP to Stalin’s Five-Year Plans, forced collectivisation, Great Terror, and everyday Soviet life through 1941.',
  maos_china:
    'Trace China from the 1945–49 Civil War and the 1949 founding of the People’s Republic through land reform, Hundred Flowers, the Great Leap Forward famine, the Red Guard Cultural Revolution, and transformations in women’s status, schools, healthcare, and faith through 1976.',
  weimar_nazi_germany:
    'Trace Germany’s fragile Weimar democracy from Versailles and hyperinflation through its Golden Age to the 1929 Depression. Examine how Hitler dismantled democracy and reshaped German life through terror, propaganda, and conformity.',
  eee:
    'Follow Elizabeth I’s thirty-year battle to secure her throne against religious division, financial strain, and Catholic plots around Mary Queen of Scots. Trace Walsingham’s spies, English privateers, and the 1588 defeat of the Spanish Armada.',
  aqa_germany:
    'Trace fifty-five years of German upheaval from Kaiser Wilhelm II’s empire through World War One and the Weimar Republic. Examine how Depression brought Hitler to power and how terror, propaganda, war, and resistance shaped life under Nazi rule.',
  aqa_america_opportunity:
    'Trace America’s sharp contrasts of wealth, crisis, and protest from the Roaring Twenties ‘Boom’, Prohibition, and the Great Depression to the New Deal, post-war suburbs, McCarthyism, Civil Rights, Black Power, the Great Society, and 1970s feminism.',
  aqa_conflict_ww1:
    'Investigate the origins, stalemate, and ending of the First World War (1894–1918). Test pre-1914 alliances, the Anglo-German naval race, Balkan crises, trench warfare at Verdun, the Somme, Passchendaele and Gallipoli, US entry, the 1918 Spring Offensive, the Hundred Days, and the Armistice.',
  aqa_conflict_interwar:
    'Explore the twenty-one years between the 1918 Armistice and the outbreak of World War Two. Test the Treaty of Versailles, the League of Nations’ 1930s collapse, Hitler’s aggressive foreign policy, appeasement, and the Nazi-Soviet Pact.',
  aqa_cold_war:
    'Trace twenty-seven years from Yalta, Potsdam, Hiroshima, and the Berlin Airlift through China 1949, Korea, Vietnam, the Space Race, Hungary, the U-2 Crisis, the Berlin Wall, Cuba, Prague 1968, Soviet dissidents, and May 1972 SALT I Détente.',
  aqa_conflict_asia:
    'Trace twenty-five years of Cold War conflict across Korea and Vietnam—from the 38th parallel, Inchon, Chinese intervention, MacArthur’s dismissal, and Panmunjom through Dien Bien Phu, the Gulf of Tonkin, Vietcong guerrilla war, the Tet Offensive, My Lai, Vietnamisation, Kent State, the Paris Accords, and the 1975 Fall of Saigon.',
  aqa_health_people:
    'Trace a thousand years of British medicine, surgery, and public health—from medieval humours, Islamic scholarship, and the Black Death through Jenner’s vaccine, Germ Theory, and John Snow to penicillin and the 1948 NHS.',
  aqa_power_people:
    'Trace 850 years of British democracy, protest, and rights—from Magna Carta, Simon de Montfort, and the 1381 Peasants’ Revolt through the English Civil War, Chartism, Tolpuddle, and the Suffragettes to Dagenham Equal Pay and Brixton 1981.',
  aqa_migration_empires:
    'Trace 1,200 years of migration, empire, and British identity—from Viking raids, Cnut, 1066, and the Hundred Years’ War through sugar plantations, US independence, Huguenots, India 1857, and Africa to Decolonisation, Empire Windrush, Grunwick, and Europe.',
  aqa_elizabethan_england:
    'Examine Elizabeth I’s court, Parliament, gentry ‘Golden Age’, Shakespeare’s theatre, 1601 Poor Law, voyages, Catholic plots, Mary Stuart, and the 1588 Armada—plus full interactive 2027, 2028 & 2029 Historic Environment site packs.',
  aqa_norman_england:
    'Trace 1066 claimants, Stamford Bridge, Hastings, castles, Harrying of the North, and William II Rufus (c1066–c1100) alongside feudalism, Domesday Book, peasant continuity, Lanfranc, Anselm, and Cluniac monasticism—plus 2027, 2028 & 2029 Historic Environment site packs.',
  migrants_britain:
    'Trace twelve centuries of migration shaping Britain’s cities, economy, and identity—from Viking York and Huguenot Spitalfields to Irish Liverpool and Bristol’s Bus Boycott. Includes a Historic Environment study of post-war Notting Hill (c1948–c1970).',
  warfare_british_society:
    'Trace eight centuries of war and society—from Falkirk and Agincourt longbows, Cromwell’s New Model Army, Waterloo, Balaclava, and Cardwell’s reforms to the Somme, Conscientious Objectors, and Iraq (2003)—alongside London in the Second World War (1939–45).',
  henry_viii_ministers:
    'Investigate how Henry VIII and two common-born chief ministers—Cardinal Wolsey and Thomas Cromwell—rebuilt the English state. Track the Great Matter, the Break with Rome, the Dissolution of the Monasteries, and the Pilgrimage of Grace.',
  richard_and_john:
    'Compare the crusading glory and massive ransom of Richard the Lionheart with King John’s fiscal exactions, loss of Normandy, Papal Interdict, defeat at Bouvines, Magna Carta at Runnymede, and the First Barons’ War.',
  anglo_saxon_norman:
    'Follow England’s transformation from Edward the Confessor’s wealthy shires to William the Conqueror’s castle-studded feudal kingdom. Examine 1066, the Harrying of the North, Norman Church reform, the Domesday Book, and the 1088 crisis.',
  american_west:
    'Explore the collision between Plains Indigenous ways of life and relentless US westward expansion across sixty years. Trace the Oregon Trail, railroads, cattle barons, homesteaders, Little Bighorn, and the closure of the frontier.',
  spain_new_world:
    'Trace Spain’s expansion from Columbus’s 1492 crossing to the silver mines of Potosí and Zacatecas. Weigh Taino, Aztec, and Inca perspectives alongside Cortés, Pizarro, Las Casas’s New Laws, and the price revolution in Spain.',
  british_america:
    'Trace seventy years from colonial settlement, piracy, Stono, and Fort Mose through the Great Awakening, French and Indian War, Pontiac, taxes, Saratoga, Yorktown, and the uneven aftermath for slavery, Indigenous nations, and Loyalists.',
  gcse_cold_war:
    'Follow the breakdown of the wartime Grand Alliance into forty-five years of superpower tension across Berlin, Hungary, Cuba, and Prague. Trace 1970s Détente, Afghanistan, Gorbachev’s “New Thinking”, and the 1989–91 Soviet collapse.',
  cme_new:
    'Trace fifty years of conflict and diplomacy across the British Mandate’s end, the 1948 War, Suez, the Six-Day War, and Yom Kippur. Follow Palestinian displacement, Lebanon, the First Intifada, Camp David, and the Oslo Accords.',
  usa:
    'Investigate two simultaneous struggles that tore mid-century America apart: the Black Civil Rights movement from Brown v. Topeka to Black Power, and US escalation, guerrilla war, and mass anti-war protest over Vietnam (1954–75).',
  ocr_persian_empire:
    'Follow four Achaemenid kings—Cyrus, Cambyses, Darius, and Xerxes—who built the ancient world’s first multi-continental empire. Test Herodotus against Persian inscriptions and archaeology from Babylon and Persepolis to Marathon and Salamis.',
  ocr_alexander:
    'Follow Alexander the Great from Pella and Mieza across Granicus, Tyre, and Gaugamela to the edge of India and his mysterious death in Babylon. Weigh Plutarch, Arrian, and Diodorus against coins, mosaics, and Babylonian records.',
  ocr_foundations_of_rome:
    'Discover how Iron Age huts above the Tiber grew into a fiercely Republican city-state of consuls, tribunes, and bronze laws. Test Livy’s legends of Rome’s kings and early Republic directly against Palatine and Etruscan archaeology.',
  ocr_cleopatra:
    'Look beyond hostile Roman propaganda to weigh Cleopatra VII as scholar, strategist, and Egyptian ruler. Compare Plutarch, Virgil, and Dio against Dendera reliefs and Alexandrian coins through Caesar, Mark Antony, and Actium.',
};

/**
 * Abbreviation-safe concise hook extractor (fallback when a unit lacks an explicit `home_hook`).
 */
function extractConciseHomeHook(rawText, maxSentences = 2, maxWords = 46) {
  const clean = String(rawText || '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!clean) return '';
  // Protect common historical abbreviations from splitting mid-sentence
  const masked = clean.replace(/\b(c|St|Dr|Mr|Mrs|Ms|v|vs|AD|BC|U\.S|U\.K)\./g, '$1__DOT__');
  const sentences = (masked.match(/[^.!?]+[.!?]+/g) || [masked]).map((s) =>
    s.replace(/__DOT__/g, '.').trim(),
  );
  const picked = [];
  let wordsSoFar = 0;
  for (const s of sentences) {
    const w = s.split(/\s+/).filter(Boolean).length;
    if (picked.length > 0 && (picked.length >= maxSentences || wordsSoFar + w > maxWords)) break;
    picked.push(s);
    wordsSoFar += w;
    if (picked.length >= maxSentences) break;
  }
  const result = picked.join(' ');
  const resultWords = result.split(/\s+/).filter(Boolean);
  if (resultWords.length > maxWords + 8) {
    return `${resultWords.slice(0, maxWords).join(' ').replace(/[,;:—–-]+$/, '')}…`;
  }
  return result;
}

/**
 * Renders the Uniform Unit Overview Card component across KS2, KS3, and GCSE.
 * Every unit displays a concise 2-sentence hook (<= 46 words).
 * @param {Object} data - The unit data object
 * @param {string} [unitId] - The identifier of the active unit
 * @returns {string} HTML string for the synopsis card
 */
export function renderUnitSynopsis(data, unitId) {
  const effectiveUnitId =
    unitId ||
    data?.id ||
    (typeof window !== 'undefined'
      ? window.currentUnitId ||
        window.appStore?.state?.currentUnitId ||
        window.appStore?.state?.activeUnitData?.id
      : '');

  const customSynopsis = data?.synopsis || data?.unit_synopsis;
  const config =
    unitSynopses[effectiveUnitId] || (customSynopsis ? { synopsis: customSynopsis } : null);

  if (!config && !customSynopsis) return '';

  const fullSynopsisText = customSynopsis || config?.synopsis || '';
  const explicitHook = data?.home_hook || UNIT_HOME_HOOKS[effectiveUnitId] || '';
  if (!explicitHook && !fullSynopsisText) return '';

  const period = data?.period || config?.period || '';
  const periodBadge = period
    ? `<span class="archival-shelfmark-stamp" style="font-size: 0.74rem; color: #475569; border-color: #cbd5e1; background: #ffffff;">${period}</span>`
    : '';

  if (isKs1UnitId(effectiveUnitId, data)) {
    const shortHook = extractKs1ShortHook(explicitHook || fullSynopsisText, 30);
    return `
      <div class="unit-synopsis-card ks1-synopsis-card" style="background:#FDF8EE;border:2px solid #fdba74;border-left:6px solid #c2410c;border-radius:16px;padding:18px 22px;margin-bottom:20px;font-family:'Lexend',sans-serif;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:8px;">
          <span style="background:#ffedd5;color:#9a3412;font-size:0.8rem;font-weight:700;padding:4px 12px;border-radius:999px;">Year 2 History Adventure • Ages 6–7</span>
          ${periodBadge}
        </div>
        <p style="margin:0;font-size:1.08rem;line-height:1.65;color:#1e293b;">${shortHook}</p>
      </div>
    `;
  }

  if (isKs2UnitId(effectiveUnitId, data)) {
    const shortHook = explicitHook || extractKs2ShortHook(fullSynopsisText, 2, 44);
    const safeSpeakHook = shortHook
      .replace(/<[^>]+>/g, '')
      .replace(/\*([^*]+)\*/g, '$1')
      .replace(/\\/g, '\\\\')
      .replace(/'/g, "\\'")
      .replace(/"/g, '&quot;');

    return `
      <div class="unit-synopsis-card ks2-synopsis-card" style="background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%); border: 1.5px solid #cbd5e1; border-left: 5px solid #2563eb; border-radius: 12px; padding: 16px 20px; margin-bottom: 20px; box-shadow: 0 2px 10px rgba(15,23,42,0.04);">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; flex-wrap: wrap; gap: 8px;">
          <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
            <span style="background:#dbeafe;color:#1d4ed8;font-family:'Inter',sans-serif;font-size:0.72rem;font-weight:800;letter-spacing:0.05em;text-transform:uppercase;padding:3px 9px;border-radius:6px;">🧭 What We Will Discover</span>
            <button type="button" class="no-print" onclick="window.toggleHomeHookAudio && window.toggleHomeHookAudio('${effectiveUnitId}', this, '${safeSpeakHook}')" style="background:#f0f9ff;border:1px solid #bae6fd;color:#0369a1;border-radius:999px;padding:3px 10px;font-family:'Inter',sans-serif;font-size:0.74rem;font-weight:800;cursor:pointer;display:inline-flex;align-items:center;gap:5px;">
              <i class="fa-solid fa-volume-high"></i> Listen
            </button>
          </div>
          ${periodBadge}
        </div>
        <p style="font-family: 'Inter', system-ui, sans-serif; font-size: 0.98rem; line-height: 1.55; color: #0f172a; margin: 0; font-weight: 500;">
          ${shortHook.replace(/\*([^*]+)\*/g, '<em>$1</em>')}
        </p>
      </div>
    `;
  }

  const conciseHook = explicitHook || extractConciseHomeHook(fullSynopsisText, 2, 46);

  return `
    <div class="unit-synopsis-card uniform-home-overview" style="background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%); border: 1.5px solid #e2e8f0; border-left: 5px solid #1e3a8a; border-radius: 10px; padding: 15px 20px; margin-bottom: 22px; box-shadow: 0 2px 8px rgba(15,23,42,0.03);">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; flex-wrap: wrap; gap: 8px;">
        <div style="display: flex; align-items: center; gap: 8px;">
          <span style="background: rgba(30, 58, 138, 0.08); border: 1px solid rgba(30, 58, 138, 0.22); color: #1e3a8a; font-family: 'Inter', system-ui, sans-serif; font-size: 0.7rem; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase; padding: 2.5px 8px; border-radius: 5px;">Unit Overview</span>
        </div>
        ${periodBadge}
      </div>
      <p style="font-family: 'Inter', system-ui, sans-serif; font-size: 0.96rem; line-height: 1.55; color: #1e293b; margin: 0; font-weight: 500;">
        ${conciseHook.replace(/\*([^*]+)\*/g, '<em>$1</em>')}
      </p>
    </div>
  `;
}
