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
  early_modern_empires: {
    period: 'c. 1450–1750',
    synopsis:
      'In 1700, Europe was still far from ruling the world. Half the planet’s wealth came from Mughal India and Qing China, whose treasure fleets, porcelain kilns, and dazzling imperial courts dwarfed European capitals. Journey from Suleiman’s Ottoman Istanbul and Empress Nur Jahan’s Mughal court to Beijing’s Forbidden City. Watch Gutenberg’s printing press spread Islamic and European scientific ideas while Spanish conquistadors collided with the mighty Aztec and Inca empires. As mountains of Andean silver flowed across the oceans into Chinese markets, discover who truly held power—and why Europe was not yet number one.',
    tags: [
      'Ottoman Empire & Suleiman (1453–1566)',
      'Mughal India: Akbar & Nur Jahan (1526–1658)',
      'Ming & Qing China: Zheng He & Silver (1405–1750)',
      'Print, Islamic Optics & Science (1450–1705)',
      'Aztec & Inca Worlds & Potosí (1492–1615)',
      'Global Interpretations: 1700 Balance (1450–1750)',
    ],
  },
  russia_china_revolutions: {
    period: '1900–1976',
    synopsis:
      'Two ancient empires—Tsarist Russia and Qing China—collapsed into the fiercest revolutions of the twentieth century. Walk with Petrograd’s striking women textile workers in February 1917 as three hundred years of Romanov rule shattered, then confront Stalin’s roaring steel cities, forced collectivisation, the Ukrainian Holodomor, and the Great Terror. Cross Asia to watch China’s last dynasty fall, follow the Red Army along the Long March to Mao’s 1949 proclamation, weigh the 1950 Marriage Law against the Great Chinese Famine, and test glowing Cultural Revolution posters against eyewitness testimony to judge whether revolution came from above or below.',
    tags: [
      'Tsarist Collapse & 1917 Revolutions (1900–1917)',
      'Civil War, Stalin & Holodomor (1918–1939)',
      'Fall of the Qing & Mao’s 1949 Victory (1900–1949)',
      'Red China, Women’s Rights & Great Leap (1949–1962)',
      'Cultural Revolution: Posters & Youth (1966–1976)',
      'Comparing Revolutions: Above vs Below (1900–1976)',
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
    synopsis:
      'By 1914, rival empires had built vast armies, raced for battleships, and tied themselves into tangled alliances. When an assassin struck in Sarajevo, a regional quarrel exploded into world war. Germany’s gamble for a quick victory stalled in France, locking millions into four years of mud, poison gas, and attrition from Verdun and the Somme to Gallipoli. Only Russia’s collapse, American entry, a starving German home front, and Allied breakthroughs in 1918 finally forced the November Armistice.',
    summary:
      'Investigate the alliance system, naval race, Balkan crises, and July 1914 trigger that plunged Europe into total war, the deadlock on the Western and Eastern Fronts, and how Allied offensives, blockade, and German revolution ended the conflict in November 1918.',
    keyEnquiries: [
      'Why did Europe’s alliance system and Moroccan/Balkan crises turn Sarajevo into a world war?',
      'Why did the Schlieffen Plan fail and lock the Western Front into trench stalemate?',
      'How did battles of attrition at Verdun, the Somme, Passchendaele, and Gallipoli shape the war?',
      'Why did Russia’s collapse, US entry, the 1918 Spring Offensive, and the Hundred Days bring Armistice?',
    ],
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
 * Age-calibrated "back-of-the-book" narrative blurbs for every unit Home tab:
 *   - KS1 (Ages 5–7): 35–48w warm, sensory 2–3 sentence invitations (sentence-safe, zero cutoffs)
 *   - KS2 (Ages 7–11): 40–47w upright 2-sentence hooks (word-locked to Studio MP3s in /audio/home_hooks/)
 *   - KS3 (Ages 11–14): 85–110w vivid "Big Story" opening paragraphs (4–5 sentences)
 *   - GCSE / OCR / IGCSE (Ages 14–16): 68–86w punchy, dramatic book blurbs (3–4 sentences)
 */
export const UNIT_HOME_HOOKS = {
  // === KEY STAGE 1 ===
  ks1_toys_homes_seaside:
    'Step inside living memory to see what childhood looked like when Grandma and Grandad were six! Compare wooden dolls and tin robots with today’s toys, peek inside kitchens with rotary phones, and pack your bucket for an old British seaside pier.',
  ks1_local_history_doorstep:
    'Put on your history detective eyes right outside the school gate! Spot secret royal letters on red postboxes, peek inside an 1894 classroom where children wrote on stone slates, and trace how horse carts gave way to steam trains and red buses.',
  ks1_castles_and_monarchs:
    'Travel back nearly a thousand years from grassy castle hills and tall stone towers to sparkling crowns and bright modern palaces! Warm up beside a roaring castle kitchen hearth, join a medieval feast, and meet famous British queens and kings up to today.',
  ks1_great_fire_of_london:
    'One windy night in September 1666, a tiny spark in a Pudding Lane bakery set London’s crowded wooden streets ablaze. Read Samuel Pepys’s secret diary, pass leather water buckets down the lane, and watch London rise again in strong red brick and stone.',
  ks1_nurses_who_changed_history:
    'In the 1850s, two brave women travelled far from home to care for sick and wounded soldiers. Walk the hospital wards beside Florence Nightingale and her glowing lamp, then cross the sea from Jamaica to Mary Seacole’s warm, welcoming British Hotel.',
  ks1_pioneers_flight_exploration:
    'For centuries people stared up at the clouds and dreamed of flying. Watch a hot-air balloon float over France, count twelve thrilling seconds with the Wright brothers, soar beside trailblazing pilots Bessie Coleman and Amelia Earhart, and leave footprints on the Moon!',

  // === KEY STAGE 2 (Word-locked to Studio TTS audio in public/audio/home_hooks/) ===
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

  // === KEY STAGE 3 (85–110 words: immersive "Big Story" book blurbs, <= 25w/sentence) ===
  pre_1066_britain:
    'History did not suddenly start in 1066. For a thousand years beforehand, Britain was a meeting place of Iron Age warriors, Roman settlers, rival kingdoms, and daring sea-raiders. Beneath its soil lie gleaming bronze shields, scratched Roman curse tablets, and an Anglo-Saxon gold coin copied straight from Baghdad. Meet fierce leaders like Alfred the Great, his daughter Æthelflæd, the Viking king Cnut, and the shrewd Queen Emma of Normandy. Learn to read buried clues and competing accounts like a real historian—and discover why England became Europe’s richest prize.',
  medieval_england:
    'On a blood-soaked hillside in Sussex in 1066, an arrow and a cavalry charge changed England forever. Within months, William the Conqueror’s stone castles towered over rebellious villages, and royal clerks counted every ox and acre in the Domesday Book. Yet medieval kings rarely ruled unchallenged. An archbishop was cut down inside Canterbury Cathedral, and rebel barons cornered King John to seal Magna Carta. When a deadly plague wiped out a third of England, angry villagers rose too—forging four turbulent centuries of conflict over power.',
  medieval_lives_and_wars:
    'Medieval Britain was far more than knights in shining armour. In bustling villages, seasonal church festivals shaped daily life. Meanwhile, bold women like Eleanor of Aquitaine, Margery Kempe, and Margaret Paston ran estates, wrote letters, and stood their ground in a man’s world. Across Britain’s borders, English kings clashed fiercely with Welsh and Scottish leaders determined to defend their own laws and crowns. Abroad, English archers fought in France beside the story of Joan of Arc. At home, civil war ended at Bosworth Field, where modern archaeology still challenges Tudor myths.',
  medieval_world_connected:
    'Five hundred years ago, Western Europe was not the centre of the world—it sat quietly on the outer edge. Wealth, science, and power pulsed through the bustling libraries of Baghdad, Cairo, and Córdoba, where scholars wrote on cheap paper long before Europe caught up. Across Silk Road highways and monsoon sea lanes, caravans and sailing ships carried silk, spices, diplomats, and ideas from China all the way to England. South of the Sahara, Mali’s emperor Mansa Musa dazzled Egypt with his gold while Great Zimbabwe and Benin built thriving kingdoms. Open the map wider, and medieval history looks completely different.',
  early_modern_empires:
    'In 1700, Europe was still far from ruling the world. Half the planet’s wealth came from Mughal India and Qing China, whose treasure fleets, porcelain kilns, and dazzling imperial courts dwarfed European capitals. Journey from Suleiman’s Ottoman Istanbul and Empress Nur Jahan’s Mughal court to Beijing’s Forbidden City. Watch Gutenberg’s printing press spread Islamic and European scientific ideas while Spanish conquistadors collided with the mighty Aztec and Inca empires. As mountains of Andean silver flowed across the oceans into Chinese markets, discover who truly held power—and why Europe was not yet number one.',
  russia_china_revolutions:
    'Two ancient empires—Tsarist Russia and Qing China—collapsed into the fiercest revolutions of the twentieth century. Walk with Petrograd’s striking women textile workers in February 1917 as three hundred years of Romanov rule shattered, then confront Stalin’s roaring steel cities, forced collectivisation, the Ukrainian Holodomor, and the Great Terror. Cross Asia to watch China’s last dynasty fall, follow the Red Army along the Long March to Mao’s 1949 proclamation, weigh the 1950 Marriage Law against the Great Chinese Famine, and test glowing Cultural Revolution posters against eyewitness testimony to judge whether revolution came from above or below.',
  water_and_sanitation:
    'Why did it take Britain nearly two thousand years to get clean drinking water? Roman engineers brought steaming public baths and stone aqueducts to Britain. Yet when their empire vanished, medieval towns slid back into open cesspits and filthy rivers. Centuries later, Britain’s booming industrial cities grew so crowded and polluted that cholera swept through working-class streets like wildfire. In 1858, the River Thames smelled so foul that Parliament hung bleach-soaked curtains over its windows. Meet the determined doctors and engineers—like John Snow and Joseph Bazalgette—who finally cracked the secret of disease and rebuilt Britain underground.',
  monarchy_religion_power:
    'Between 1517 and 1689, crowns fell, churches split, and Britain tore itself apart over one explosive question: who had the right to rule? Henry VIII’s break with Rome sparked generations of deadly religious swings. Elizabeth I gambled on a fragile compromise and faced down Spain’s vast Armada in the Channel. Yet the fiercest storm was still to come. When King Charles I insisted he answered only to God, England erupted into bloody civil war and put its monarch on trial. By 1689, the Bill of Rights gave Parliament the upper hand for good.',
  stuarts_civil_war:
    'In 1603, a Scottish king travelled south to wear England’s crown, hoping to unite three stubbornly different kingdoms. Instead, the century ahead turned the world upside down. Plotters packed gunpowder beneath Parliament, while rebellions exploded across Scotland and Ireland. Soon England plunged into bitter civil war, ending with King Charles I executed outside his own palace. Amid the chaos, ordinary soldiers, radical thinkers, and London women demanded unheard-of rights, while fear sparked brutal witchcraft trials in eastern villages. From Oliver Cromwell’s fiercely debated republic to plague, fire, and 1689, watch modern Britain take shape.',
  first_british_empire:
    'How did a small island build a global empire—and who paid the price? Armed British merchant ships began by chasing spices and silks, until the East India Company seized tax power over millions in Mughal Bengal. Across the Atlantic, Britain’s wealth grew on sugar and tobacco plantations powered by the brutal kidnap and enslavement of millions of Africans. Yet enslaved people never accepted bondage quietly. From Queen Nanny’s mountain warriors in Jamaica to the Haitian Revolution and Caribbean uprisings, fierce resistance collided with British abolition campaigns. Freedom came in 1838—alongside a shocking £20 million payout to former slaveholders.',
  industrialisation_and_empire:
    'In a single century, roaring steam engines, glowing iron furnaces, and towering cotton mills turned a farming island into the “Workshop of the World”. Railways shrank the map and made factory owners rich, yet Britain’s industrial miracle carried a brutal human price. Small children crawled under thundering looms, cholera stalked cramped slum streets, and desperate handloom weavers smashed machines to save their livelihoods. When crowds marched peacefully for fair wages and the vote, cavalry charged them at Peterloo. Meet the stubborn working men and women who organised, petitioned, and fought until ordinary people finally won a voice in Parliament.',
  age_of_revolutions:
    'In 1789, hungry crowds in Paris stormed the Bastille and shook every throne in Europe. Soon the call for liberty crossed the ocean, inspiring enslaved people in Haiti to win freedom as Napoleon’s armies redrew Europe. Across the nineteenth century, street barricades toppled kings abroad as British reformers pushed nervously for wider voting rights—yet Parliament still shut women out completely. Refusing to stay silent, Suffragists marched with banners while Suffragettes risked arrest and hunger strikes to force the issue. After wartime factories proved women’s indispensable power, equal voting rights were finally won in 1928.',
  second_british_empire:
    'By 1900, British maps were splashed red across every continent, ruled by Royal Navy warships, railways, and colonial officials governing a quarter of humanity. Yet imperial power never went unchallenged. In India, British trade devastated local weavers and sparked the huge 1857 uprising, while European rivals raced to carve up Africa with devastating new weapons. Two world wars then left Britain deeply in debt as anti-colonial movements surged from India to Kenya and Ghana. Within twenty dramatic years of 1945—through Gandhi’s peaceful defiance, Partition, the Suez Crisis, and Africa’s “Wind of Change”—the world’s largest empire came crashing down.',
  australia:
    'For sixty-five thousand years, First Nations peoples sustained the world’s oldest living culture across Australia, managing the land with fire, ceremony, and intricate songlines. Everything shattered in 1788 when eleven British convict ships dropped anchor in Sydney Cove, claiming an inhabited continent as empty land. What followed was a fierce collision of worlds. Convicts laboured under harsh penal discipline while warriors like Pemulwuy led stubborn resistance along expanding frontiers, and deadly violence tore through Van Diemen’s Land. From gold-rush miners rebelling at the Eureka Stockade to Federation in 1901, confront a story of invasion, conflict, and unbroken Indigenous survival.',
  ks3_migration_britain:
    'Long before the *Empire Windrush* docked in 1948, Britain was shaped by waves of newcomers arriving across nearly two thousand years. North African Roman soldiers guarded Hadrian’s Wall, medieval Jewish and Flemish communities built vital trades, and Black Tudors like trumpeter John Blanke served at court. Later came French Huguenot weavers fleeing persecution, Black Georgian writers fighting slavery, and South Asian sailors and nannies. Irish families escaping famine and Jewish refugees soon built new lives in Britain’s cities. Along the way, test one urgent question: how welcoming—or hostile—has Britain truly been?',
  great_war:
    'How did a single morning in Sarajevo pull an entire continent into catastrophe? For forty years before 1914, Europe’s great powers played a dangerous game of pride and fear. Newly united Germany hungered for empire, Britain raced to outbuild the Kaiser’s Dreadnought battleships, and rival military alliances locked nations together like dominoes. Meanwhile, nationalist tensions simmered across the Balkans like a fuse waiting for a spark. When a nineteen-year-old assassin fired two shots on 28 June 1914, kings and diplomats had thirty tense days to step back. Instead, they marched millions straight into total war.',
  great_war_part2:
    'In August 1914, millions of young men cheered as they signed up for an adventure they promised would be “over by Christmas”. Within months, barbed wire, poison gas, and machine guns had turned northern France into a muddy nightmare of trench stalemate. Beyond the Western Front, soldiers from India, Africa, the Caribbean, and across the Empire fought and died on forgotten battlefields worldwide. Back in Britain, women took over farms and shell factories while rationing and strict laws reshaped daily life. When the guns finally fell silent in 1918, a bitter peace at Versailles left Europe exhausted—and deeply unstable.',
  interwar_ww2:
    'The peace of 1919 barely lasted twenty years. As economic crisis shattered fragile democracies, ruthless dictators seized Italy, the Soviet Union, and Germany. Agonising debates over appeasement ended when war erupted again in 1939. After the narrow escape at Dunkirk, Britain endured nightly Blitz bombs while fighter pilots fought for survival overhead. Yet victory was never Britain’s alone. Millions of soldiers and workers from India, Africa, the Caribbean, and the Commonwealth helped turn the tide alongside Stalingrad, El Alamein, and D-Day. Then the atomic bombs of 1945 ushered in a terrifying new age.',
  the_shoah:
    'Before 1939, over nine million Jewish people lived in diverse communities across Europe, speaking dozens of languages and enriching its art, science, and daily life. Under Adolf Hitler, the Nazi state systematically stripped German Jews of their rights, citizenship, and safety. Using the cover of the Second World War, the regime then pursued the total murder of European Jewry. Through ghettos, mass shootings in the east, and extermination camps such as Auschwitz-Birkenau, six million Jewish men, women, and children were murdered. Confront how complicity, indifference, rescue, and courageous resistance unfolded—and why remembering what was lost still matters.',
  cold_war:
    'Before the rubble of 1945 had cooled, the two victorious superpowers—the capitalist United States and communist Soviet Union—turned from allies into bitter rivals. Instead of fighting directly, they split Europe in two, raced to build nuclear arsenals, and clashed in bloody proxy wars across Korea and Vietnam. For thirteen terrifying days in 1962, missiles in Cuba brought humanity to the edge of nuclear extinction. Four decades of espionage, propaganda, and standoff never triggered a third world war. Instead, they ended with cheering crowds hammering down the Berlin Wall in 1989.',
  us_civil_rights:
    'In 1954, Black Americans in the Southern states still faced segregated schools, separate bus seats, and deadly violence if they tried to vote. Over fourteen extraordinary years, ordinary citizens—including schoolchildren, students, and bus passengers—challenged that system head-on. A year-long bus boycott in Montgomery, lunch-counter sit-ins, Freedom Rides, and marches in Birmingham and Selma forced federal civil rights and voting laws. Meanwhile, Malcolm X and Black Power challenged northern inequality too. Their courage even leaped across the Atlantic, inspiring campaigners in Bristol to break Britain’s own colour bar in 1963.',
  post_war_britain:
    'Modern Britain did not become fairer by accident—ordinary people had to march, strike, and argue for almost every right we take for granted today. Begin with Suffragettes fighting for the vote, then watch a battered post-war nation build the free NHS in 1948. That same summer, Caribbean pioneers stepped ashore from the *Empire Windrush*. When racism shut doors, campaigners in Bristol boycotted buses to win anti-discrimination laws. From anti-nuclear protests under Cold War skies to Ford Dagenham equal-pay strikers, early Pride marches, and disability activists, discover how grassroots courage reshaped British life.',
  ks3_local_history_detective:
    'National history does not only happen in royal palaces or Parliament—it is written right across the streets, bricks, and graveyards of your own town. Become a local history detective by peeling back old maps in Milton Keynes. Step behind Victorian front doors through census pages and school logbooks in Dundee, and walk the bomb-scarred streets of wartime Belfast. Test spoken memories against council minutes in Cardiff’s Tiger Bay, then join fierce debates over public statues in Bristol and Edinburgh. Master the tools of real historians, and put them to work on your own doorstep.',

  // === GCSE — EDEXCEL (68–86 words: crisp, dramatic book blurbs, <= 28w/sentence) ===
  crime_punishment:
    'What turns an ordinary act into a crime—and who gets to decide the punishment? Across a thousand years, Britain moved from Anglo-Saxon horn-blasts and red-hot iron trials to medieval forest laws, Tudor heresy burnings, and seventeenth-century witch-hunts. Gradually, the bloody gallows gave way to Robert Peel’s police, strict Victorian prisons, and modern DNA profiling. Finally, step into the gaslit rookeries of Victorian Whitechapel, where poverty, migration, and police rivalry collided in 1888.',
  edexcel_medicine:
    'For centuries, doctors bled feverish patients, blamed bad smells for plague, and trusted ancient Greek books over their own eyes. Across nearly eight hundred years, watch stubborn superstition collide with daring breakthroughs—from Renaissance anatomists defying Church bans to germ theory, safe anaesthetics, penicillin, and the discovery of DNA. Then climb down into the rain-soaked trenches of the Western Front, where stretcher-bearers, nurses, and surgeons raced to invent modern trauma medicine under German shellfire.',
  migrants_britain:
    'Britain has always been a crossroads. Across twelve centuries, conquerors, refugees, sailors, and workers—from Viking York and medieval Jewish merchants to Huguenot weavers, Irish dockers, and East African Asians—rebuilt their lives here. Some found opportunity and reshaped British trade, language, and law; others met suspicion, riots, and harsh new border controls. Zoom right into post-war Notting Hill, where Caribbean newcomers answered slum landlords and street racism with community solidarity, steelbands, Carnival, and bold legal resistance.',
  warfare_british_society:
    'Eight hundred years ago, an English battle was decided by wooden longbows and armoured knights charging across muddy fields. By the twentieth century, industrial war meant barbed wire, radar, nuclear dread, and precision airstrikes—dragging civilians into the front line as never before. Track how changing weapons and recruitment transformed who fought and who paid the price, from Agincourt and Waterloo to the Somme and Iraq. Then step into wartime London, where Tube shelters, blackouts, and V-rockets tested civilian survival during the Blitz.',
  anglo_saxon_norman:
    'In January 1066, England was one of Europe’s richest, best-run kingdoms—yet King Edward the Confessor died without an heir. Within months, three bloody battles left a foreign duke wearing the English crown. To hold his prize, William the Conqueror built castles across the shires and starved the rebellious north into submission. He replaced nearly every English lord and recorded the land in the Domesday Book—forging Norman England in twenty-eight dramatic years.',
  richard_and_john:
    'Two brothers inherited the same vast empire, yet history remembers them as opposites. Richard the Lionheart spent almost his entire reign overseas, winning glory against Saladin on crusade before a colossal ransom drained England dry. When his younger brother John took the throne, he stayed home—and still lost Normandy, clashed with the Pope, and squeezed his barons with relentless taxes. By 1215, furious rebels cornered John at Runnymede, forcing him to seal Magna Carta and sparking civil war across England.',
  henry_viii_ministers:
    'When a dazzling eighteen-year-old Henry VIII took the throne in 1509, few imagined he would tear England away from Rome. Behind his boldest gambles stood two brilliant, low-born ministers. Cardinal Wolsey ran the kingdom like a second king until he failed to win Henry’s divorce. Thomas Cromwell then shattered the Pope’s authority, dissolved the monasteries, and crushed northern rebellion. Yet serving an impatient Tudor monarch was deadly—and neither minister survived his master’s sudden fury.',
  eee:
    'In 1558, a twenty-five-year-old queen inherited a bankrupt, religiously divided island ringed by hostile Catholic superpowers. Many doubted an unmarried woman could survive a year on the throne. Stalked by plots around Mary, Queen of Scots, Elizabeth I relied on a fragile religious settlement, Sir Francis Walsingham’s ruthless spies, and daring sea-dog privateers. Thirty tense years of plotting, poverty, and ocean voyages built to one dramatic climax: facing down Spain’s mighty Armada in 1588.',
  spain_new_world:
    'In 1492, three small Spanish ships sailed west hunting for Asian spices—and collided with a world Europe never knew existed. Within sixty years, a handful of ambitious conquistadors allied with local rivals, carried deadly diseases, and toppled the mighty Aztec and Inca empires. Mountains of Bolivian silver made Spain Europe’s richest superpower while devastating Indigenous societies and expanding transatlantic slavery. Weigh conquistador ambition against fierce Indigenous resistance and critics like Bartolomé de las Casas who demanded justice.',
  british_america:
    'In 1713, Britain’s coastal colonies proudly toasted the Crown—growing rich on Atlantic trade, new settlers, and plantation slavery. Beyond their frontier stood French forts, Spanish Florida, and powerful Indigenous nations. When Britain crushed France in 1763, victory unexpectedly lit the fuse. Saddled with war debt, London tried to police the frontier and tax the colonies, turning protest into bloodshed and revolution. By 1783, thirteen colonies won independence while Canada stayed loyal—leaving a stark paradox over liberty, slavery, and Indigenous lands.',
  american_west:
    'Across the vast Great Plains, Lakota, Cheyenne, and other Indigenous nations built thriving lives around the buffalo and sacred lands they believed no one could own. Then came covered wagons, gold-seekers, transcontinental railways, cattle barons, and homesteaders racing to fence the grass. Broken treaties sparked bitter frontier wars, from the shocking Indigenous victory at Little Bighorn to the tragedy at Wounded Knee. Within sixty years, railroads, barbed wire, and the destruction of the buffalo closed the American frontier forever.',
  gcse_cold_war:
    'Only one thing united the capitalist United States and the communist Soviet Union in 1941: defeating Nazi Germany. The moment Hitler fell, their wartime alliance cracked into a forty-five-year standoff. Concrete split Berlin, and missiles in Cuba pushed the planet to the brink of nuclear war. Tanks crushed hope in Hungary and Prague, while Détente briefly cooled tensions before war in Afghanistan froze them again. Then Mikhail Gorbachev’s bold reforms peacefully ended the Soviet Union itself.',
  cme_new:
    'Wartime promises made to two peoples over the same narrow strip of land ignited one of the twentieth century’s deepest conflicts. When Britain withdrew from Palestine in 1948, the birth of Israel triggered war and mass Palestinian displacement. Decades of fierce rivalry followed across the Suez Canal, the lightning Six-Day War, and the shock of Yom Kippur. Amid bloodshed, hijackings, and the First Intifada, step inside the fragile bids for peace—from Camp David to the Oslo Accords.',
  weimar_nazi_germany:
    'Born out of defeat and street revolution in 1918, Germany’s new Weimar Republic looked doomed—battered by Versailles, extremist uprisings, and worthless banknotes hauled in wheelbarrows. Against the odds, it recovered into a vibrant era of modern art, cinema, and democracy, until the 1929 Wall Street Crash threw millions out of work. Exploiting fear and anger, Adolf Hitler dismantled democracy from within, turning Europe’s freest republic into a ruthless Nazi police state built on terror, propaganda, and persecution.',
  russia_soviet_union:
    'In early 1917, freezing bread queues and wartime disasters toppled a 300-year-old Tsarist dynasty in days. By autumn, Lenin’s Bolsheviks had seized power, plunging Russia into a brutal Civil War before rebuilding a new communist state. After Lenin’s death, Joseph Stalin outmanoeuvred his rivals and remade the Soviet Union by iron force. Collective farms triggered devastating famine while breakneck industrial plans built vast factories—all under a fearful police state of NKVD purges, show trials, and total loyalty to Stalin.',
  maos_china:
    'After years of civil war, Mao Zedong stood in Beijing in 1949 and declared a new Communist China, promising land to peasants and equality to women. Early victories quickly collided with staggering ambition. Mao’s Great Leap Forward pushed backyard furnaces and giant communes so far that catastrophic famine claimed tens of millions of lives. Determined to crush his rivals, Mao later unleashed millions of teenage Red Guards in the Cultural Revolution—plunging schools, families, and the entire nation into decade-long turmoil.',
  usa:
    'Between 1954 and 1975, the world’s richest superpower fought two fierce battles for its own soul. At home, Black Americans braved police dogs, fire hoses, and segregation laws, moving from Martin Luther King’s peaceful marches to Malcolm X and Black Power. Simultaneously, half a million American troops fought a brutal jungle war in Vietnam against elusive guerrillas. As televised bloodshed sparked riots and campus protests back home, both struggles transformed America forever.',

  // === GCSE — AQA ===
  aqa_germany:
    'In 1890, Kaiser Wilhelm II ruled a booming, ambitious empire obsessed with warships and military glory—yet one world war later, his throne was gone. Out of defeat rose Germany’s daring Weimar democracy, surviving hyperinflation before the Great Depression tore it apart. Exploiting mass despair, Adolf Hitler built a Nazi dictatorship grounded in propaganda, secret police terror, and racial persecution. His ambition dragged Germany into a catastrophic second war that ended in ruin and courageous hidden resistance.',
  aqa_america_opportunity:
    'In the roaring 1920s, jazz records, skyscrapers, and affordable cars made America look like the land of endless opportunity. Yet millions of farmers, Black Americans, and immigrants were locked out by prejudice and poverty. Then the 1929 Wall Street Crash shattered the dream, forcing President Roosevelt to reinvent government through the New Deal. After wartime recovery brought suburban wealth, civil rights activists, Black Power leaders, and feminists fought to make American equality real.',
  aqa_conflict_ww1:
    'By 1914, rival empires had built vast armies, raced for battleships, and tied themselves into tangled alliances. When an assassin struck in Sarajevo, a regional quarrel exploded into world war. Germany’s gamble for a quick victory stalled in France, locking millions into four years of mud, poison gas, and attrition from Verdun and the Somme to Gallipoli. Only Russia’s collapse, American entry, a starving German home front, and Allied breakthroughs in 1918 finally forced the November Armistice.',
  aqa_conflict_interwar:
    'When the guns fell silent in November 1918, exhausted leaders met in Paris vowing to prevent another world war. Yet the bitter compromises of Versailles and a toothless League of Nations crumbled under the shock of the Great Depression. As Japan invaded Manchuria and Italy seized Abyssinia, Adolf Hitler tore up the peace treaty piece by piece—gambling that Britain and France would choose appeasement over battle. By September 1939, after the shocking Nazi–Soviet Pact, Europe marched to war again.',
  aqa_cold_war:
    'Fresh from defeating Hitler together in 1945, the United States and Soviet Union quickly split the world into two suspicious, nuclear-armed camps. From the Berlin Airlift to communist China, wars in Korea and Vietnam, and the Space Race, superpower rivalry touched every continent. Concrete walls divided Berlin, tanks crushed protests in Hungary and Prague, and missiles in Cuba nearly sparked catastrophe. By 1972, both sides cautiously stepped toward Détente.',
  aqa_conflict_asia:
    'Cold War rivalries did not stay cold in Asia—they exploded into two brutal, generation-defining wars. In 1950, North Korea’s sudden invasion pulled American and UN troops into a seesaw struggle against China that froze into a bitter mountain stalemate. Soon after, the United States stepped into Vietnam to halt communism, pouring half a million troops and vast airpower against resilient Vietcong guerrillas. Televised horrors like the Tet Offensive and My Lai split America at home, ending in withdrawal and Saigon’s fall.',
  aqa_health_people:
    'A thousand years ago, medieval healers bled patients to balance bodily humours and watched helplessly as the Black Death swept across Britain. Step by step, daring individuals challenged ancient dogma—from Renaissance anatomists and Edward Jenner’s smallpox vaccine to Louis Pasteur’s germ theory, safe surgery, and sewers that conquered cholera. Alongside wartime breakthroughs and penicillin, changing beliefs about government responsibility transformed medicine from a privilege for the rich into Aneurin Bevan’s free National Health Service in 1948.',
  aqa_power_people:
    'For over eight hundred years, ordinary people in Britain have asked an awkward question: why should the few rule the many? When rebel barons cornered King John over Magna Carta and medieval peasants marched on London, they began a long, turbulent push for representation and rights. From civil war and regicide to Chartist petitions, anti-slavery boycotts, Suffragette protests, striking workers, and post-war racial-equality campaigns, discover how protest slowly reshaped British democracy.',
  aqa_migration_empires:
    'Few nations have been shaped so deeply by arriving and leaving as Britain. Across twelve centuries, Viking raiders, Norman conquerors, and medieval wars forged early English identity before Tudor ships carried trade, colonists, and the horrors of slavery across the Atlantic. Later, Britain built a vast global empire across India and Africa while welcoming refugees from Europe and beyond. As empire unravelled after 1945, arrivals like the Windrush generation and debates over Europe continually redefined what it meant to be British.',
  aqa_elizabethan_england:
    'Behind the glittering portraits and roaring crowds at Shakespeare’s Globe lay a queen walking a political tightrope. Across her final thirty-five years, Elizabeth I juggled ambitious courtiers, a restless Parliament, and surging poverty while refusing to marry or name an heir. At home and abroad, Puritan critics, Catholic plots around Mary, Queen of Scots, and Spain’s vast Armada threatened everything she had built. Decide whether her reign was truly a “Golden Age” or an era of constant peril.',
  aqa_norman_england:
    'One autumn afternoon in 1066 turned England upside down. After crushing Harold Godwinson at Hastings, Duke William of Normandy faced fierce English rebellions. He answered with hundreds of timber castles, a devastated northern countryside, and a sweeping takeover of estates recorded in the Domesday Book. Vast stone cathedrals and French-speaking lords remade government, law, and the Church. Yet many village peasants kept ploughing the same stubborn strips of mud—revealing dramatic upheaval beside surprising continuity.',

  // === GCSE — OCR ANCIENT HISTORY ===
  ocr_persian_empire:
    'Out of the rugged highlands of southern Iran, four Persian kings built the ancient world’s first multi-continental superpower, stretching from Egypt and the Aegean to the Indus Valley. Watch Cyrus the Great topple Babylon while honouring local gods, and test Greek rumours of Cambyses II’s “madness” against Egyptian inscriptions. Ride Darius I’s Royal Road past Persepolis before Xerxes I bridges the sea to invade Greece—where Thermopylae and Salamis wrote legends historians still put on trial.',
  ocr_alexander:
    'Crowned king of Macedon at twenty, Alexander III crossed into Asia convinced that heroes and gods ran in his blood. Within a decade, he toppled the mighty Persian Empire before dying mysteriously in Babylon at thirty-two. Was he a brilliant visionary uniting East and West, or a ruthless, paranoid conqueror who murdered friends and burned Persepolis? Put ancient biographers like Plutarch and Arrian on the witness stand alongside coins, mosaics, and Babylonian diaries to decide.',
  ocr_foundations_of_rome:
    'How did thatched Iron Age huts beside the marshy Tiber grow into a fierce Republic ruled by consuls, tribunes, and bronze laws? Later Roman writers told thrilling tales of Trojan exiles, wolf-suckled twins, and cruel Etruscan kings overthrown in 509 BC. Yet buried post-holes, tombs, and inscriptions often tell a messier story. Test Rome’s founding myths against real archaeology, and watch ordinary Roman citizens go on military strike to win protection from patricians.',
  ocr_cleopatra:
    'Brilliant scholar, fluent in nine languages, living goddess to millions of Egyptians—and public enemy number one in Rome. Fighting her own brother for Egypt’s throne, Cleopatra VII gambled on daring alliances first with Julius Caesar and then with Mark Antony. Her goal was simple: keep Egypt independent against Rome’s rising power. After defeat at Actium, her enemy Octavian blackened her reputation for centuries. Compare hostile Roman poems against Cleopatra’s temples and silver coins to uncover the real queen.',

  // === CAMBRIDGE IGCSE ===
  cie_20c_core:
    'Twice in one century, world leaders tried to build lasting global peace—and watched fear and ideology tear it apart. After the First World War, the bitter Treaty of Versailles and a weak League of Nations failed to stop Adolf Hitler marching Europe back to war in 1939. After 1945, the victorious superpowers froze into a Cold War fought through crises in Berlin, Cuba, Korea, and Vietnam. Only in 1989 did Eastern Europe peacefully break free.',
  cie_germany:
    'Defeated and bankrupt in 1918, Germany gambled on an ambitious new democracy that survived hyperinflation and armed uprisings to flourish in the mid-1920s. Then the Great Depression shattered faith in politicians and opened the door for Adolf Hitler. Within months of becoming Chancellor in 1933, the Nazis replaced freedom with secret police, relentless propaganda, and escalating persecution culminating in the Holocaust. From courageous underground resistance to total war collapse in 1945, confront how dictatorship reshaped every corner of German life.',
  cie_russia:
    'In 1905, unarmed protesters marching to the Winter Palace were gunned down in the snow—cracking three centuries of Tsarist autocracy. Twelve years later, catastrophic war and hunger sparked twin revolutions in 1917, handing Russia to Lenin’s Bolsheviks and brutal Civil War. Out of the chaos rose Joseph Stalin, who built an industrial giant at a horrific human price. Forced collectivisation, devastating famine, Gulag camps, and terrifying purges reshaped Soviet life through 1941.',
  cie_usa:
    'In the 1920s, assembly lines churned out millions of Model T cars while jazz, cinema, and stock-market fortunes promised endless American prosperity. Yet beneath the glitter ran fierce divisions: Prohibition fuelled gangster empires, farmers struggled, and the Ku Klux Klan spread intolerance. When Wall Street crashed in October 1929, banks collapsed, dust storms buried farms, and millions joined breadlines. Watch President Franklin Roosevelt’s bold New Deal battle both economic ruin and fierce political critics to rebuild American hope before 1941.',
  cie_ww1:
    'Germany promised its soldiers a lightning six-week victory in August 1914. Instead, the war stalled on the River Marne, locking Europe into four years of mud, barbed wire, and slaughter from Verdun to the Somme and Passchendaele. Beyond France, battles raged across the Eastern Front, Gallipoli, imperial battlefields, and the high seas while rationing and blockades gripped civilians at home. After Russia collapsed and America entered the fight, exhaustion and revolution finally forced the 1918 Armistice.',

  // === EDEXCEL IGCSE ===
  igcse_edexcel_germany:
    'Out of defeat and revolution in 1918 rose Germany’s fragile Weimar Republic, surviving Versailles and hyperinflation before blossoming briefly in the Golden Twenties. When the Great Depression struck, Adolf Hitler exploited despair to seize power and dismantle democracy in months. Through secret police, propaganda, youth movements, and ruthless persecution, the Nazis remade German life before plunging Europe into war. Wartime opposition, the horrors of the Final Solution, and total collapse followed by May 1945.',
  igcse_edexcel_cold_war:
    'Even before Nazi Germany surrendered in 1945, deep suspicion divided the United States and the Soviet Union at Tehran, Yalta, and Potsdam. Soon an Iron Curtain split Europe, and the Berlin Airlift, NATO, and a terrifying nuclear arms race locked both superpowers into permanent confrontation. Tanks crushed uprisings in Hungary and Prague, concrete sealed off West Berlin, and missiles in Cuba brought the world to the brink. Only in 1972 did China diplomacy and SALT I open Détente.',
  igcse_edexcel_ussr:
    'When Lenin died in 1924, few tipped the quiet party organiser Joseph Stalin to outsmart Leon Trotsky and seize supreme power. Once in charge, Stalin forced millions of peasants onto collective farms—sparking terrible famine—while breakneck Five-Year Plans forged an industrial superpower. Terror kept the system locked down through show trials, secret police, and Siberian labour camps. Then came Hitler’s 1941 invasion, turning Stalin’s dictatorship into a desperate fight for survival at Stalingrad before total victory left the USSR a global superpower.',
  igcse_edexcel_usa:
    'During the Roaring Twenties, cheap credit, Model T cars, jazz, and Hollywood cinema made America look unstoppable. Yet beneath the boom lay struggling farms, racial violence, Prohibition gangsters, and harsh limits on immigrants. Everything shattered in October 1929 when the Wall Street Crash triggered mass unemployment, shantytowns, and Dust Bowl ruin. Elected on a promise of action, President Roosevelt launched bold New Deal agencies—sparking fierce clashes with the Supreme Court and rival critics right up to 1941.',
  igcse_edexcel_medicine:
    'In 1848, British doctors still blamed deadly cholera outbreaks on foul air, operated without pain relief, and watched patients die of routine infections. Over one astonishing century, pioneers overturned everything. Florence Nightingale rebuilt nursing, John Snow tracked cholera to one street pump, and Pasteur, Koch, and Lister proved invisible germs caused disease. Paired with First World War surgery, penicillin, and bold public health reforms, those breakthroughs culminated in the launch of the free NHS in 1948.',
  igcse_edexcel_ww1:
    'For a decade before 1914, rival alliances, a fierce Anglo-German battleship race, and flashpoints in Morocco and the Balkans turned Europe into a tinderbox. Two pistol shots in Sarajevo finally lit the fuse. Germany’s gamble for swift victory failed on the Marne, locking armies into four gruelling years of trench warfare from Verdun and the Somme to Gallipoli and the sea. Starved by naval blockade and battered by fresh American troops in 1918, Germany finally mutinied and surrendered in November.',
};

/**
 * Abbreviation-safe sentence-preserving blurb extractor (fallback when a unit lacks an explicit `home_hook`).
 */
function extractConciseHomeHook(rawText, maxSentences = 5, maxWords = 115) {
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
  return picked.join(' ');
}

/**
 * Renders the Unit Home "The Big Story" Blurb Card across KS1, KS2, KS3, and GCSE/IGCSE.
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
    ? `<span class="archival-shelfmark-stamp unit-synopsis-period">${period}</span>`
    : '';

  if (isKs1UnitId(effectiveUnitId, data)) {
    const shortHook = extractKs1ShortHook(explicitHook || fullSynopsisText, 55);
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

  const conciseHook = explicitHook || extractConciseHomeHook(fullSynopsisText, 5, 115);
  const safeDomId = String(effectiveUnitId || 'unit').replace(/[^a-z0-9_-]/gi, '');

  return `
    <div class="unit-synopsis-card uniform-home-overview">
      <div class="unit-synopsis-header">
        <div class="unit-synopsis-badge-row">
          <span class="unit-synopsis-badge">
            <i class="fa-solid fa-book-open" aria-hidden="true"></i>
            <span>The Big Story</span>
          </span>
        </div>
        ${periodBadge}
      </div>
      <p class="unit-synopsis-text" id="unit-synopsis-text-${safeDomId}">
        ${conciseHook.replace(/\*([^*]+)\*/g, '<em>$1</em>')}
      </p>
      <button
        type="button"
        class="unit-synopsis-more-btn no-print"
        aria-expanded="false"
        aria-controls="unit-synopsis-text-${safeDomId}"
        onclick="const card=this.closest('.uniform-home-overview'); if(!card) return; const open=card.classList.toggle('is-expanded'); this.setAttribute('aria-expanded', open ? 'true' : 'false'); const lbl=this.querySelector('span'); if(lbl) lbl.textContent = open ? 'Show less' : 'Read full story';"
      >
        <span>Read full story</span>
        <i class="fa-solid fa-chevron-down" aria-hidden="true"></i>
      </button>
    </div>
  `;
}
