/**
 * scripts/build_aqa_migration_empires_sidecars.cjs
 *
 * Builds all digital sidecar assets & engine modules for `aqa_migration_empires` (AQA 8145/2A/C),
 * matching `aqa_power_people` schemas 1-to-1 and generating:
 *   - data/timelines/aqa_migration_empires.json + public/ mirror
 *   - data/stage_answers/aqa_migration_empires.json + public/ mirror
 *   - data/mindmaps/aqa_migration_empires.json + public/ mirror (strictly ONLY this unit!)
 *   - data/spec_trees/aqa_migration_empires.json + public/ mirror
 *   - data/glossary/aqa_migration_empires.json + public/ mirror
 *   - data/teacher_guidance/aqa_migration_empires.json + public/ mirror
 *   - src/engine/arena_corners/aqa_migration_empires.js
 *   - src/engine/arena_standoffs/aqa_migration_empires.js
 *   - src/engine/mock_exam_bank_aqa_migration_empires.js
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const unit = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'aqa_migration_empires.json'), 'utf8'));
const spec = JSON.parse(fs.readFileSync(path.join(ROOT, 'public', 'data', 'specifications', 'aqa_8145_migration_empires.json'), 'utf8'));

function writeBothJson(subdir, obj) {
  const txt = JSON.stringify(obj, null, 2);
  for (const base of [path.join(ROOT, 'data', subdir), path.join(ROOT, 'public', 'data', subdir)]) {
    fs.mkdirSync(base, { recursive: true });
    fs.writeFileSync(path.join(base, 'aqa_migration_empires.json'), txt, 'utf8');
  }
}

function stripHtml(html) {
  return String(html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function stripParens(str) {
  return String(str || '').replace(/\s*\([^)]*\)/g, '').replace(/[()]/g, '').replace(/\s{2,}/g, ' ').trim();
}

// ---------------------------------------------------------------------------
// 1. LIVING TIMELINE (24 milestones across Parts 1-4)
// ---------------------------------------------------------------------------
function buildTimeline() {
  const eras = [
    { id: 'kt1', code: 'Part 1', badge: 'PART 1 (KT1)', pillLabel: 'Part 1: Conquered (c790–1500)', title: 'Part 1: Conquered and conquerors, c790–c1500', color: '#92400e', accent: '#b45309', softBg: '#fffbeb', softBorder: '#fde68a' },
    { id: 'kt2', code: 'Part 2', badge: 'PART 2 (KT2)', pillLabel: 'Part 2: Looking West (c1500–1800)', title: 'Part 2: Looking west, c1500–c1800', color: '#7c3aed', accent: '#8b5cf6', softBg: '#f5f3ff', softBorder: '#ddd6fe' },
    { id: 'kt3', code: 'Part 3', badge: 'PART 3 (KT3)', pillLabel: 'Part 3: Expansion (c1800–1900)', title: 'Part 3: Expansion and empire, c1800–c1900', color: '#047857', accent: '#059669', softBg: '#ecfdf5', softBorder: '#a7f3d0' },
    { id: 'kt4', code: 'Part 4', badge: 'PART 4 (KT4)', pillLabel: 'Part 4: 20th Century (1900–Now)', title: 'Part 4: Britain in the 20th century, c1900–Present', color: '#0369a1', accent: '#0284c7', softBg: '#f0f9ff', softBorder: '#bae6fd' },
  ];

  const maps = {
    kt1: '/images/aqa_migration_empires/atlas/era1_conquered_conquerors.svg',
    kt2: '/images/aqa_migration_empires/atlas/era2_looking_west.svg',
    kt3: '/images/aqa_migration_empires/atlas/era3_expansion_empire.svg',
    kt4: '/images/aqa_migration_empires/atlas/era4_britain_20c.svg',
  };

  const rawMs = [
    { era: 'kt1', stream: 'invasions_empire', sd: 'June 793', st: 'Lindisfarne Viking Raid', li: 0, img: '/images/aqa_migration_empires/l01_b1_lindisfarne_priory.jpg', cat: 'Rival Anglo-Saxon kingdoms left coastal monasteries unguarded along the North Sea.', tp: 'Clinker-built Viking longships struck Lindisfarne Priory in June 793 before sailing swiftly inland up English rivers.', imp: 'Opened three centuries of Scandinavian raiding and settlement across eastern and northern Britain.', br: 'Scarce farmland in Norway and Denmark soon turned seasonal raiding into permanent conquest.', terms: [{ term: 'Longship', definition: 'Shallow-hulled Norse ship able to sail oceans and rivers.' }, { term: 'Lindisfarne', definition: 'Rich Northumbrian monastery struck by Norse raiders in June 793.' }], agents: ['Norse Raiders', 'Northumbrian Monks'], factors: ['Economic Resources', 'War'] },
    { era: 'kt1', stream: 'migration_identity', sd: '865–954', st: 'Edington & The Danelaw', li: 0, img: '/images/aqa_migration_empires/l01_b3_alfred_winchester.jpg', cat: 'From 865 the Great Heathen Army wintered across eastern England, seizing Northumbria, East Anglia, and Mercia.', tp: 'King Alfred of Wessex defeated Guthrum at Edington in May 878, fixing the Watling Street frontier and Danelaw.', imp: 'Alfred’s walled burhs saved Wessex while Jorvik boomed as a craft hub before merging into one realm in 954.', br: 'Fresh Danish raids under Danegeld tribute paved the way for King Cnut’s eleventh-century conquest.', terms: [{ term: 'Danelaw', definition: 'Regions of northern and eastern England ruled under Danish custom.' }, { term: 'Burh', definition: 'Fortified Wessex market town built by Alfred within twenty miles of farms.' }], agents: ['King Alfred', 'Guthrum'], factors: ['War', 'Government'] },
    { era: 'kt1', stream: 'invasions_empire', sd: '1016–1035', st: 'Cnut’s North Sea Empire', li: 1, img: '/images/aqa_migration_empires/l02_b1_cnut_emma_liber_vitae.jpg', cat: 'Heavy Danegeld silver taxes and the 1002 St Brice’s Day massacre drew Danish royal invasion fleets back to England.', tp: 'King Cnut won England in 1016 and married Emma of Normandy, ruling Denmark, Norway, and England in peace.', imp: 'Protected North Sea shipping and kept English courts intact while quietly keeping ties open to Rouen in Normandy.', br: 'Emma’s son Edward the Confessor returned from Norman exile with French allies, sparking crisis in 1066.', terms: [{ term: 'North Sea Empire', definition: 'Maritime realm ruled by Cnut uniting England, Denmark, and Norway.' }, { term: 'Danegeld', definition: 'Heavy silver tribute levied across Anglo-Saxon shires.' }], agents: ['King Cnut', 'Emma of Normandy'], factors: ['Individuals', 'War'] },
    { era: 'kt1', stream: 'invasions_empire', sd: '1066–1086', st: 'Hastings & Domesday Rule', li: 1, img: '/images/aqa_migration_empires/l02_banner_bayeux_hastings.jpg', cat: 'Edward’s childless death in 1066 drew competing Scandinavian and Norman invasion armies across English seas.', tp: 'After Stamford Bridge broke Hardrada, Duke William defeated Harold at Hastings (1066) and ordered the 1086 Domesday Book.', imp: '200 Norman barons, 500 castles, and Rouen Jewish financiers replaced English elites and bound England to France.', br: 'Cross-Channel estates grew vastly under Henry II’s 1154 marriage alliance with Aquitaine.', terms: [{ term: 'Harrying of the North', definition: 'William’s 1069–70 scorched-earth crushing of northern rebels.' }, { term: 'Domesday Book', definition: '1086 national royal survey counting every English manor and plough.' }], agents: ['William I', 'Rouen Jewish Financiers'], factors: ['War', 'Government'] },
    { era: 'kt1', stream: 'invasions_empire', sd: '1154–1215', st: 'Angevin Ireland & 1204 Loss', li: 2, img: '/images/aqa_migration_empires/l03_b3_strongbow_aoife_maclise.jpg', cat: 'Henry II’s 1154 crown and marriage to Eleanor made England’s king ruler over vast French duchies and Irish ventures.', tp: 'Strongbow and Henry II built The Pale in Ireland (1169–71), before Philip II stripped Normandy from King John by 1214.', imp: 'Defeat in France split Channel estates, triggered Magna Carta (1215), and sank royal roots inside Britain.', br: 'Gascon wine and Flemish wool still left rival royal claims sparking conflict in 1337.', terms: [{ term: 'The Pale', definition: 'Walled English-ruled settlement planted around medieval Dublin.' }, { term: 'Magna Carta', definition: '1215 charter forcing King John to accept limits on war taxes.' }], agents: ['Henry II', 'Strongbow & Aoife', 'King John'], factors: ['War', 'Economic Resources'] },
    { era: 'kt1', stream: 'migration_identity', sd: '1337–1453', st: 'Hundred Years War & Identity', li: 3, img: '/images/aqa_migration_empires/l04_s1_agincourt_archers.jpg', cat: 'French threats to Gascony and England’s wool trade with Flanders drove Edward III into the Hundred Years’ War.', tp: 'Longbow wins at Crécy and Agincourt stalled after Joan of Arc’s revival and French cannons took Gascony in 1453.', imp: 'The 1362 Statute of Pleading, Chaucer’s verse, and Flemish weavers forged distinct English identity outside France.', br: 'Freed from continental land wars, Tudor sailors soon turned west toward Atlantic treasure and colonies.', terms: [{ term: 'Statute of Pleading', definition: '1362 law requiring English rather than French in law courts.' }, { term: 'Calais', definition: 'French Wool Staple port held by England until 1558.' }], agents: ['Edward III', 'Henry V', 'Joan of Arc'], factors: ['War', 'Ideas & Identity'] },

    { era: 'kt2', stream: 'trade_finance', sd: '1562–1672', st: 'Hawkins & Atlantic Slave Trade', li: 4, img: '/images/aqa_migration_empires/l05_b1_drake_golden_hind_1579.jpg', cat: 'Shut out of Spanish silver mines, Tudor seamen launched Crown-backed Atlantic piracy and human trafficking.', tp: 'John Hawkins captured Africans in 1562, Barbados and Jamaica grew cane sugar, and the Royal African Company formed (1672).', imp: 'Three million enslaved people endured the Middle Passage while Bristol, Liverpool, Lloyd’s, and tea habits boomed.', br: 'Equiano and Jamaican Maroons challenged slavery as British merchants also looked to Virginia tobacco.', terms: [{ term: 'Middle Passage', definition: 'Deadly forced Atlantic crossing endured by enslaved Africans.' }, { term: 'Maroons', definition: 'Self-freed Jamaican mountain communities led by Queen Nanny.' }], agents: ['John Hawkins', 'Queen Nanny', 'Olaudah Equiano'], factors: ['Economic Resources', 'Individuals'] },
    { era: 'kt2', stream: 'invasions_empire', sd: '1607–1620', st: 'Jamestown & Pilgrim Fathers', li: 5, img: '/images/aqa_migration_empires/l06_b3_john_white_secotan_1585.jpg', cat: 'After Raleigh’s 1580s Roanoke colonies vanished, pooled merchant cash launched Virginia in 1607.', tp: 'Powhatan maize saved Jamestown before Rolfe’s 1612 sweet tobacco bloomed; Puritans sailed on the Mayflower (1620).', imp: 'Poor indentured servants, land theft, and smallpox shattered Indigenous nations while cementing Thirteen Colonies.', br: 'Growing settler trade wealth soon collided with Westminster tax bills after 1763.', terms: [{ term: 'Commodities', definition: 'Cash export goods like tobacco, furs, and cod powering colonies.' }, { term: 'Indentured Servants', definition: 'Poor migrants contracted for 4–7 unpaid years for ship fare.' }], agents: ['Chief Powhatan', 'Matoaka (Pocahontas)', 'Pilgrim Fathers'], factors: ['Religion', 'Economic Resources'] },
    { era: 'kt2', stream: 'migration_identity', sd: '1609–1660', st: 'Ulster Plantations in Ireland', li: 7, img: '/images/aqa_migration_empires/l08_s3_derry_walls_ulster_1622.jpg', cat: 'When Catholic Gaelic earls fled northern Ireland in 1607, the Crown moved to crush future Irish rebellion.', tp: 'From 1609 King James I confiscated six Ulster counties and settled Protestant Scottish and English planters via London guilds.', imp: 'Walled towns like Derry/Londonderry rose beside dispossessed Gaelic tenants, seeding deep Irish conflict.', br: 'Seventy-six years later, religious intolerance inside France drove Protestant skills straight into England.', terms: [{ term: 'Ulster Plantations', definition: 'James I’s scheme settling Protestant British families on Ulster land.' }, { term: 'Derry / Londonderry', definition: 'Walled Ulster city financed by City of London merchant guilds.' }], agents: ['King James I', 'London Guilds'], factors: ['Religion', 'Government'] },
    { era: 'kt2', stream: 'migration_identity', sd: '1685–1740', st: 'Huguenot Refugees Reach UK', li: 7, img: '/images/aqa_migration_empires/l08_b1_revocation_edict_nantes.jpg', cat: 'Louis XIV revoked the Edict of Nantes in October 1685, smashing churches and billeting troops in homes.', tp: 'Over 50,000 French Protestants crossed into England under William III, gifting the English word "refugee".', imp: 'Transformed Spitalfields floral silk weaving, glasswork, and funded seven founding Bank of England leaders.', br: 'Meanwhile, defeat at Culloden soon broke Scottish clan protections against landlord evictions.', terms: [{ term: 'Huguenots', definition: 'French Protestant artisans seeking refuge in England after 1685.' }, { term: 'Spitalfields', definition: 'East London silk weaving district built by Huguenot families.' }], agents: ['French Huguenots', 'Anna Maria Garthwaite'], factors: ['Religion', 'Economic Resources'] },
    { era: 'kt2', stream: 'invasions_empire', sd: '1763–1783', st: 'Loss of the Thirteen Colonies', li: 6, img: '/images/aqa_migration_empires/l07_b5_yorktown_cornwallis_1781.jpg', cat: 'Seven Years’ War debts pushed Britain into the 1765 Stamp Act, sparking Boston riots and Thomas Paine’s Common Sense.', tp: 'Rebel triumph at Saratoga (1777) drew French fleets to trap Cornwallis at Yorktown before the 1783 Treaty of Paris.', imp: '80,000 Loyalists and 3,000 Black Loyalists evacuated north while Britain pivoted toward India and Botany Bay.', br: 'At home in northern Britain, high wool prices triggered forced Highland clearances abroad.', terms: [{ term: 'Black Loyalists', definition: 'Freed enslaved people promised liberty for backing Britain.' }, { term: 'Treaty of Paris', definition: '1783 accord recognising independent United States of America.' }], agents: ['Thomas Paine', 'George Washington', 'Joseph Brant'], factors: ['Ideas & Identity', 'War'] },
    { era: 'kt2', stream: 'migration_identity', sd: '1746–1850', st: 'Culloden & Highland Clearances', li: 7, img: '/images/aqa_migration_empires/l08_b5_battle_of_culloden_morier.jpg', cat: 'Defeat at Culloden in 1746 stripped Highland chiefs of clan powers, leaving lairds chasing London rent money.', tp: 'Agents served eviction notices, burned turf cottages, and stocked Cheviot sheep across Sutherland and Skye.', imp: 'Evicted Gaelic families sailed to Nova Scotia and Carolina, joining global British settler communities.', br: 'Blocked from American colonies, British rulers meanwhile expanded inside Bengal in eastern India.', terms: [{ term: 'Battle of Culloden', definition: '1746 defeat ending Highland clan military protections.' }, { term: 'Highland Clearances', definition: 'Evictions of Scottish crofters for profitable Cheviot sheep pastures.' }], agents: ['Donald MacLeod', 'Highland Crofters'], factors: ['Economic Resources', 'War'] },

    { era: 'kt3', stream: 'trade_finance', sd: '1757–1784', st: 'Clive, Plassey & India Act', li: 8, img: '/images/aqa_migration_empires/l09_b3_clive_mir_jafar_plassey.jpg', cat: 'Mughal weakness and Anglo-French rivalry turned the East India Company’s small coastal forts into armed power.', tp: 'Robert Clive bribed Mir Jafar at Plassey (1757) and won Bengal’s 1765 Diwani taxes before Pitt passed the 1784 India Act.', imp: 'Warren Hastings faced trial while tariffs hurt Dhaka weavers and funded Chinese tea and Lancashire mills.', br: 'Decades of arrogant annexation soon pushed north-central India into explosive war in 1857.', terms: [{ term: 'Diwani', definition: 'Legal right granted in 1765 letting the EIC collect Bengal land taxes.' }, { term: 'Subsidiary Alliances', definition: 'Deals forcing Indian princes to pay for British garrison troops.' }], agents: ['Robert Clive', 'Warren Hastings'], factors: ['Economic Resources', 'Government'] },
    { era: 'kt3', stream: 'migration_identity', sd: '1788–1868', st: 'Convict Ships to Botany Bay', li: 11, img: '/images/aqa_migration_empires/l12_b5_first_fleet_botany_bay.jpg', cat: 'Loss of American convict gaols in 1783 left overcrowded hulks overflowing across London rivers.', tp: 'Between 1788 and 1868 Britain transported over 162,000 petty criminals, Tolpuddle unionists, and Irish rebels to Botany Bay.', imp: 'Sheep stations and gold rushes displaced Bennelong’s Eora clan and Māori nations off ancestral hunting grounds.', br: 'Back inside Britain itself, famine and mill wages drove massive internal and Irish city moves.', terms: [{ term: 'Transportation', definition: 'Penal shipping of 162,000 British and Irish convicts to Australia.' }, { term: 'Tolpuddle Martyrs', definition: 'Six Dorset farm workers exiled to Australia for a union oath.' }], agents: ['First Fleet Convicts', 'Bennelong'], factors: ['Government', 'Economic Resources'] },
    { era: 'kt3', stream: 'migration_identity', sd: '1845–1905', st: 'Irish, Jewish & Aliens Act', li: 11, img: '/images/aqa_migration_empires/l12_b1_famine_skibbereen_1847.jpg', cat: 'Industrial mill cities pulled rural villagers before Ireland’s 1845 famine and 1881 Russian pogroms displaced thousands.', tp: 'Irish navvies laid British railways while 120,000 Russian Jews filled Whitechapel until the 1905 Aliens Act.', imp: 'Britain gained thriving urban crafts and infrastructure, yet 1905 passed its first modern peacetime border limit.', br: 'Abroad in 1857, explosive uprising shook Britain’s grip across northern India.', terms: [{ term: 'Navvy', definition: 'Mobile British and Irish labourer digging Victorian canals and rails.' }, { term: '1905 Aliens Act', definition: 'First modern peacetime British law restricting foreign immigrants.' }], agents: ['Irish Navvies', 'Israel Zangwill'], factors: ['Economic Resources', 'Government'] },
    { era: 'kt3', stream: 'invasions_empire', sd: '1857–1885', st: 'Indian Rebellion & Raj (1858)', li: 9, img: '/images/aqa_migration_empires/l10_b3_rani_lakshmibai_siege.jpg', cat: 'Lord Dalhousie’s Doctrine of Lapse and greased Enfield rifle cartridges enraged Hindu and Muslim sepoys.', tp: 'Revolt erupted at Meerut (May 1857) under Rani Lakshmibai until savage repression brought the 1858 Government of India Act.', imp: 'Crown Viceroys built 25,000 miles of rail while frustrated elites like Naoroji founded Congress in 1885.', br: 'Meanwhile, Egypt’s 1869 Suez Canal turned European ambitions straight onto interior Africa.', terms: [{ term: 'Doctrine of Lapse', definition: 'Rule letting Britain seize Indian states lacking natural male heirs.' }, { term: 'British Raj', definition: 'Direct Crown rule over India following the 1858 Act.' }], agents: ['Rani Lakshmibai', 'Lord Dalhousie', 'Dadabhai Naoroji'], factors: ['War', 'Government'] },
    { era: 'kt3', stream: 'invasions_empire', sd: '1869–1898', st: 'Suez, Berlin & Scramble', li: 10, img: '/images/aqa_migration_empires/l11_b1_berlin_conference_1884.jpg', cat: 'Livingstone’s missionary trade and Egypt’s 1869 Suez Canal raised Africa’s strategic value to British India.', tp: 'Britain occupied Egypt (1882), European rivals partitioned Africa at Berlin (1884), and Maxim guns won Omdurman (1898).', imp: 'European flags drew straight artificial borders across Africa while 32,000 Punjabi workers laid the Uganda Railway.', br: 'Discovery of Kimberley diamonds and Witwatersrand gold soon pushed Britain into bitter war with Boers.', terms: [{ term: 'Suez Canal', definition: 'Egyptian waterway linking Europe to India, opened in 1869.' }, { term: 'Maxim Machine Gun', definition: 'Rapid-fire weapon firing 600 rounds a minute used at Omdurman.' }], agents: ['David Livingstone', 'Europeans at Berlin'], factors: ['Science & Technology', 'War'] },
    { era: 'kt3', stream: 'trade_finance', sd: '1899–1902', st: 'Cecil Rhodes & Boer War Shock', li: 10, img: '/images/aqa_migration_empires/l11_b5_boer_war_trenches.jpg', cat: 'Gold taxes and Rhodes’s Cape-to-Cairo schemes ignited open conflict with Boer President Paul Kruger.', tp: 'British troops burned farms and built concentration camps where 48,000 Boer and Black civilians died by 1902.', imp: 'Emily Hobhouse’s camp report and Social Darwinist doubts dented Victorian imperial confidence permanently.', br: 'Two exhausting World Wars soon drained British power to keep vast empires intact.', terms: [{ term: 'Social Darwinism', definition: 'False Victorian theory claiming European races stood above others.' }, { term: 'Boer War', definition: '1899–1902 southern African war resolved via bitter camp warfare.' }], agents: ['Cecil Rhodes', 'Emily Hobhouse'], factors: ['Ideas & Identity', 'Economic Resources'] },

    { era: 'kt4', stream: 'invasions_empire', sd: '1914–1947', st: 'World Wars & India Freedom', li: 12, img: '/images/aqa_migration_empires/l13_banner_gandhi_salt_march_1930.jpg', cat: 'Over 1.3 million Indian plus African and Caribbean troops fought in both World Wars as Britain went broke.', tp: 'Gandhi’s 1930 Salt March and WWII debt pushed Attlee to grant independence and Partition in August 1947.', imp: 'A million died during Partition while Britain shaped the voluntary 1949 Commonwealth Republic model.', br: 'Nine years later, President Nasser nationalised Suez and broke Britain’s world superpower illusions.', terms: [{ term: 'Salt March', definition: 'Gandhi’s peaceful 1930 civil protest breaking British tax laws.' }, { term: 'Partition', definition: 'Chaotic August 1947 division of British India into India and Pakistan.' }], agents: ['Mahatma Gandhi', 'Clement Attlee'], factors: ['War', 'Individuals'] },
    { era: 'kt4', stream: 'migration_identity', sd: '1948–1963', st: 'Windrush & Grassroots Rights', li: 13, img: '/images/aqa_migration_empires/l14_b1_windrush_passenger_manifest.jpg', cat: 'Bombed cities and the 1948 Nationality Act saw the NHS and buses recruit workers across the Caribbean.', tp: '492 pioneers landed on Empire Windrush in 1948 before Claudia Jones launched Carnival and Bristol boycotted racism (1963).', imp: 'Despite 1962–71 immigration limits, protests secured Britain’s landmark 1965–76 Race Relations laws.', br: 'Meanwhile, Britain suffered public humiliation during the 1956 Suez crisis before freeing Ghana and Kenya.', terms: [{ term: 'Empire Windrush', definition: '1948 troopship carrying 492 Caribbean citizens to Tilbury Docks.' }, { term: 'Race Relations Act', definition: '1965 law outlawing racial bans in public places across Britain.' }], agents: ['Sam King', 'Claudia Jones', 'Paul Stephenson'], factors: ['Government', 'Individuals'] },
    { era: 'kt4', stream: 'invasions_empire', sd: '1956–1963', st: 'Suez, Ghana & Wind of Change', li: 12, img: '/images/aqa_migration_empires/l13_b3_suez_crisis_cairo_nasser_1956.jpg', cat: 'Nasser nationalised the Suez Canal in 1956, pushing Anthony Eden into secret invasion alongside France and Israel.', tp: 'US financial pressure forced retreat at Suez, speeding Macmillan’s Wind of Change for Ghana (1957) and Kenya (1963).', imp: 'Proved Britain needed superpower approval abroad and accelerated rapid decolonisation across Africa.', br: 'East African independence later left South Asian UK passport holders facing sudden expulsion in 1972.', terms: [{ term: 'Suez Crisis', definition: '1956 invasion aborted under US financial pressure, exposing decline.' }, { term: 'Wind of Change', definition: 'Harold Macmillan’s 1960 phrase accepting unstoppable African freedom.' }], agents: ['Gamal Abdel Nasser', 'Kwame Nkrumah', 'Jomo Kenyatta'], factors: ['War', 'Individuals'] },
    { era: 'kt4', stream: 'migration_identity', sd: '1972–1978', st: 'Uganda Asians & Grunwick', li: 13, img: '/images/aqa_migration_empires/l14_b5_belgrave_road_leicester.jpg', cat: 'South Asian grandchildren of colonial Uganda Railway workers held British passports in East Africa.', tp: 'Idi Amin gave 80,000 Asians ninety days to flee in 1972; Jayaben Desai led the 1976–78 Grunwick strike.', imp: '28,000 Ugandan refugees revived Leicester’s Belgrave Road while British unions united behind Asian women.', br: 'On the global stage, Britain still clashed inside the Commonwealth and fought over the Falklands.', terms: [{ term: 'Ugandan Asians', definition: '28,000 expelled UK passport holders resettled in Britain in 1972.' }, { term: 'Grunwick Strike', definition: '1976–78 dispute led by Jayaben Desai for union rights and dignity.' }], agents: ['Idi Amin', 'Jayaben Desai'], factors: ['Government', 'Economic Resources'] },
    { era: 'kt4', stream: 'invasions_empire', sd: '1949–1997', st: 'Commonwealth, Falklands & 1997', li: 14, img: '/images/aqa_migration_empires/l15_b1_marines_yomping_falklands_1982.jpg', cat: 'Former colonies transformed the Commonwealth into 56 equal states pressing Thatcher over apartheid sanctions.', tp: 'Argentina seized the Falklands in 1982, prompting Thatcher’s Task Force before Hong Kong’s 1997 handover.', imp: 'Falklands victory aided 1983 re-election even as modern British life shifted toward multicultural Commonwealth towns.', br: 'Closer to home, Cold War collapse and EU membership redefined Britain’s European identity.', terms: [{ term: 'Commonwealth', definition: 'Voluntary association of 56 free nations created in 1949.' }, { term: 'Falklands War', definition: 'Ten-week 1982 conflict ending Argentine occupation of Stanley.' }], agents: ['Margaret Thatcher', 'Julius Nyerere'], factors: ['War', 'Ideas & Identity'] },
    { era: 'kt4', stream: 'migration_identity', sd: '1973–2020', st: 'EEC, 2004 EU Workers & Brexit', li: 15, img: '/images/aqa_migration_empires/l16_b3_berlin_wall_fall_1989.jpg', cat: '1947 Polish soldiers joined Britain before post-Suez decline led Edward Heath into the EEC in January 1973.', tp: 'Cold War collapse (1989) opened the EU; Blair welcomed 2004 Eastern migrants before voters backed Brexit in 2016.', imp: 'Poland, Lithuania, NHS non-EU staff, and Brexit debates left Britain negotiating its ties across Europe and Earth.', br: '', terms: [{ term: 'European Union', definition: 'Economic and political bloc joined by Britain in 1973 until 2020.' }, { term: 'Brexit', definition: 'Britain’s January 2020 departure from the EU after the 2016 vote.' }], agents: ['Edward Heath', 'Tony Blair', 'Polish & NHS Workers'], factors: ['Government', 'Economic Resources'] },
  ];

  const milestones = rawMs.map((m, idx) => {
    const l = unit.lessons[m.li];
    return {
      id: `aqa_migration_empires_ms_${String(idx + 1).padStart(2, '0')}`,
      num: idx + 1,
      order: idx + 1,
      era: m.era,
      stream: m.stream,
      date: m.sd,
      shortDate: m.sd,
      shortTitle: m.st,
      title: `${m.st} (${m.sd})`,
      specTag: `${l.part} • ${l.key_topic}`,
      factorTags: m.factors,
      q3Compare: `Compare the causes or effects of ${m.st} across two different Parts of AQA 8145/2A/C.`,
      lessonId: l.id,
      lessonIndex: m.li,
      stageNum: 1,
      imageUrl: m.img,
      image: m.img,
      caption: l.narrative_blocks.find((b) => b.image === m.img)?.caption || l.banner_caption,
      mapUrl: maps[m.era],
      mapCaption: `${eras.find((e) => e.id === m.era).title}`,
      catalyst: m.cat,
      turningPoint: m.tp,
      impact: m.imp,
      bridgeToNext: m.br || '',
      keyAgents: m.agents,
      keyTerms: m.terms,
    };
  });

  writeBothJson('timelines', {
    unitId: 'aqa_migration_empires',
    schemaVersion: 'v1-curated-living-timeline',
    courseTitle: unit.title,
    eyebrow: 'AQA GCSE 8145/2A/C (PAPER 2A) • 1,200-YEAR THEMATIC & 7-FACTOR TIMELINE • 24 MILESTONES',
    beatLabels: { catalyst: 'Context', turningPoint: 'Turning Point', impact: 'Impact & Significance', bridgeBadge: 'Leads To →' },
    streamFilters: [
      { id: 'invasions_empire', label: 'Invasions, Wars & Empire' },
      { id: 'migration_identity', label: 'Migration & British Identity' },
      { id: 'trade_finance', label: 'Trade, Wealth & Exploitation' },
    ],
    eras,
    milestones,
  });
}

// ---------------------------------------------------------------------------
// 2. STAGE ANSWERS SPOTLIGHT (Zero parentheses, short hints & concise bullets)
// ---------------------------------------------------------------------------
function buildStageAnswers() {
  if (!process.argv.includes('--force-stage-answers')) {
    const saPath = path.join(ROOT, 'public', 'data', 'stage_answers', 'aqa_migration_empires.json');
    if (fs.existsSync(saPath)) {
      try {
        const existing = JSON.parse(fs.readFileSync(saPath, 'utf8'));
        const all = Object.values(existing.lessons || {}).flat();
        if (existing.plain_english_verified === true && all.length > 0 && !all.some((s) => (s.passage || []).some((x) => /^(?:Key outcome|Key point \d+)$/i.test(String(x.hint || '').trim())))) {
          console.log('⏭️  Preserving verified authored stage_answers for aqa_migration_empires (pass --force-stage-answers to overwrite).');
          return;
        }
      } catch {}
    }
  }
  const lessonsObj = {};
  for (const l of unit.lessons) {
    const arr = [];
    for (let s = 0; s < 5; s++) {
      const blk = l.narrative_blocks[s];
      const stg = l.workbook_stages[s];
      const cleanTxt = stripParens(stripHtml(blk.text));
      const sents = cleanTxt.split(/(?<=[.!?])\s+/).filter(Boolean).slice(0, 4);
      const triggers = (stg.triggers || []).map((t) => stripParens(t));
      const passage = sents.map((sent, idx) => {
        const rawHint = triggers[idx] || blk.title.split(' ').slice(0, 3).join(' ');
        const hint = stripParens(rawHint).split(/\s+/).slice(0, 4).join(' ');
        const shortSent = sent.split(/\s+/).slice(0, 18).join(' ').replace(/[,;:]$/, '');
        return { hint, bullet: `${hint} → ${shortSent}` };
      });
      const nextStg = l.workbook_stages[s + 1];
      const context = [
        nextStg
          ? { hint: `Next Stage ${s + 2}`, bullet: `${stripParens(nextStg.title)} → ${stripParens(nextStg.questionHeading)}` }
          : { hint: 'AQA 2A Factor Link', bullet: 'Weigh War, Religion, Government, Economic Resources, Tech, Ideas & Individuals' },
        { hint: `AQA ${l.key_topic}`, bullet: 'Use exact names and dates for Level 4 Paper 2A marks' },
      ];
      const stems = [
        { badge: 'CAUSAL FACTOR', stem: 'Driven by ____________, Britain or migrants responded because' },
        { badge: 'TURNING POINT', stem: 'Through ____________ and ____________, this shift mattered most when' },
        { badge: 'LONG-TERM IMPACT', stem: 'Consequently, ____________ left a lasting mark across Britain by' },
      ];
      const watchOut = `Explain both why ${stripParens(blk.title)} happened AND its lasting impact.`;
      arr.push({ stage: s + 1, passage, context, stems, watch_out: watchOut });
    }
    lessonsObj[l.id] = arr;
  }
  writeBothJson('stage_answers', { unit_id: 'aqa_migration_empires', lessons: lessonsObj });
}

// ---------------------------------------------------------------------------
// 3. MIND MAP (5-Ring Twigs — 100% Verbatim Spec Phrases per KT!)
// ---------------------------------------------------------------------------
const PART_DATES = ['c790–c1500', 'c1500–c1800', 'c1800–c1900', 'c1900–Present'];
const PART_CLEAN_LABELS = [
  'Part 1: Conquered & Conquerors',
  'Part 2: Looking West',
  'Part 3: Expansion & Empire',
  'Part 4: Britain in 20th Century',
];

function buildMindMap() {
  const partColors = ['#92400e', '#7c3aed', '#047857', '#0369a1'];
  const ktBranches = (spec.sections || []).map((sec, sIdx) => {
    const ktNum = sec.keyTopicNumber || sIdx + 1;
    const pDate = sec.dateRange || PART_DATES[sIdx] || 'c790–Present';
    const ktLessons = unit.lessons.slice(sIdx * 4, sIdx * 4 + 4);
    const fullSpecPointsText = (sec.topics || []).map((t) => `${t.title}: ${(t.points || []).join(' ')}`).join(' | ');
    const topicNodes = (sec.topics || []).map((top, tIdx) => {
      const lesson = ktLessons[tIdx] || ktLessons[0];
      const lessonIndex = unit.lessons.indexOf(lesson);
      const stageNodes = (lesson.workbook_stages || []).map((stg, stIdx) => {
        const blkText = stripHtml(lesson.narrative_blocks[stIdx].text);
        const trigNodes = (stg.triggers || []).slice(0, 2).map((tr, trIdx) => ({
          id: `kt${ktNum}_t${tIdx + 1}_s${stIdx + 1}_c${trIdx + 1}`,
          tier: 4,
          tag: stIdx === 4 ? 'Impact' : 'Evidence',
          label: tr,
          lessonIndex,
          stageIndex: stIdx,
          searchTerm: stg.title,
          gloss: blkText.split(/(?<=[.!?])\s+/)[trIdx] || blkText.slice(0, 140),
        }));
        return {
          id: `kt${ktNum}_t${tIdx + 1}_s${stIdx + 1}`,
          tier: 3,
          label: stg.title,
          dateChip: lesson.visual_story_sheet?.datesBadge || pDate,
          lessonIndex,
          stageIndex: stIdx,
          searchTerm: stg.title,
          gloss: blkText,
          children: trigNodes,
        };
      });
      return {
        id: `kt${ktNum}_t${tIdx + 1}`,
        code: `${ktNum}.${tIdx + 1}`,
        tier: 2,
        label: `${ktNum}.${tIdx + 1} ${top.title}`,
        dateChip: lesson.visual_story_sheet?.datesBadge || pDate,
        lessonIndex,
        stageIndex: 0,
        searchTerm: lesson.vocab?.[0]?.term || top.title,
        q2Chain: lesson.workbook_stages.slice(0, 3).map((s) => s.title).join(' → '),
        gloss: `${top.title}: ${(top.points || []).join(' ')}`,
        children: stageNodes,
      };
    });

    return {
      id: `kt${ktNum}`,
      keyTopicNumber: ktNum,
      tier: 1,
      side: sIdx < 2 ? 'left' : 'right',
      color: partColors[sIdx],
      label: PART_CLEAN_LABELS[sIdx] || sec.title,
      dateChip: pDate,
      lessonIndex: sIdx * 4,
      stageIndex: 0,
      searchTerm: sec.title,
      gloss: `${sec.title} — ${fullSpecPointsText}`,
      children: topicNodes,
    };
  });

  writeBothJson('mindmaps', {
    unitId: 'aqa_migration_empires',
    schemaVersion: 'v9-5ring-twigs',
    optionCode: '8145/2A/C',
    paperType: 'AQA Paper 2A',
    paperLabel: 'AQA Paper 2 · Section A (Thematic Study)',
    courseTitle: unit.title,
    examDateBoundary: 'c790–Present',
    disclaimer: 'Aligned to AQA GCSE (9–1) History (8145/2A/C). Independent educational resource — not endorsed by AQA.',
    contextBoundaryNote: 'Traces 1,200 years of invasion, empire, migration, and British identity weighing AQA’s 7 official factors: war, religion, government, economic resources, science and technology, ideas (imperialism, Social Darwinism, civilisation), and role of individuals.',
    root: {
      id: 'root',
      tier: 0,
      label: 'Migration, Empires & People',
      subLabel: 'AQA 8145/2A/C',
      dateChip: 'c790–Present',
      gloss: 'A 1,200-year thematic study examining how invasions, overseas empire, trade, religion, war, government, science, ideas, and individuals shaped Britain and the world.',
      children: ktBranches,
    },
  });
}

// ---------------------------------------------------------------------------
// 4. SPEC TREE
// ---------------------------------------------------------------------------
function buildSpecTree() {
  const rescueTop10 = [
    { year: '793–954', event: 'Lindisfarne (793), Edington (878) & Danelaw', significance: 'Alfred halted Viking conquest with burhs and Watling Street while Jorvik trade merged Norse and Anglo-Saxons.' },
    { year: '1016–1086', event: 'King Cnut, Emma of Normandy & 1066 Conquest', significance: 'Cnut pulled England into a North Sea Empire before William I’s 1066 victory and 1086 Domesday bound England to France.' },
    { year: '1169–1453', event: 'Ireland (1169), 1204 Normandy Loss & Hundred Years’ War', significance: 'Losing France by 1453 and passing the 1362 Statute of Pleading turned cross-Channel nobles into an English-speaking island state.' },
    { year: '1562–1750', event: 'John Hawkins, Barbados Sugar & Atlantic Slave Trade', significance: 'Three million enslaved Africans crossed the Middle Passage while slave profits funded Liverpool, Lloyd’s, banks, and tea habits.' },
    { year: '1607–1783', event: 'Jamestown, Plymouth (1620), Ulster & 1783 US Loss', significance: 'Commodities built North America before 1783 defeat displaced Loyalists and pushed Britain east toward India and Botany Bay.' },
    { year: '1685–1850', event: 'Huguenots in Spitalfields & Highland Clearances', significance: '50,000 skilled French refugees enriched silk and finance while post-Culloden lairds cleared Scottish crofters for sheep.' },
    { year: '1757–1858', event: 'Plassey (1757), Diwani, 1857 Rebellion & British Raj', significance: 'Clive’s East India Company taxes hurt Bengal weavers until 1857 forced direct Crown Raj rule and inspired 1885 Congress.' },
    { year: '1869–1905', event: 'Suez, Scramble for Africa, Boer War & 1905 Aliens Act', significance: 'Maxim guns and Cecil Rhodes seized Africa until Boer War camp scandals and Jewish East End panic spurred reform.' },
    { year: '1945–1963', event: 'Partition (1947), Suez (1956), Ghana (1957) & Kenya (1963)', significance: 'WWII bankruptcy and Nasser’s Suez victory accelerated Asian and African freedom under Gandhi, Nkrumah, and Kenyatta.' },
    { year: '1948–2020', event: 'Windrush, Uganda Asians, Falklands (1982) & Brexit', significance: 'Commonwealth and European workers reshaped modern British society alongside anti-racist struggles, Falklands, and EU exit.' },
  ];

  const keyTopics = (spec.sections || []).map((sec, sIdx) => {
    const ktNum = sec.keyTopicNumber || sIdx + 1;
    const pDate = sec.dateRange || PART_DATES[sIdx] || 'c790–Present';
    const ktLessons = unit.lessons.slice(sIdx * 4, sIdx * 4 + 4);
    const subTopics = (sec.topics || []).map((top, tIdx) => {
      const lesson = ktLessons[tIdx] || ktLessons[0];
      const lessonIndex = unit.lessons.indexOf(lesson);
      const specText = (top.points || []).join(' ');
      const anchors = lesson.narrative_blocks.map((b, bIdx) => ({
        id: `kt${ktNum}_${tIdx + 1}_a${bIdx + 1}`,
        title: `${lesson.workbook_stages[bIdx].title}: ${stripHtml(b.text).split(/(?<=[.!?])\s+/)[0]}`,
        dateTag: lesson.visual_story_sheet?.datesBadge || pDate,
        lessonIndex,
        recallPrompt: lesson.workbook_stages[bIdx].questionHeading,
        facts: [
          stripHtml(b.text),
          ...(bIdx === 0 ? [`Specification focus: ${top.title} — ${specText}`] : []),
        ],
        examLens: {
          lensType: 'AQA Paper 2 Sec A (8145/2A/C)',
          points: [
            { label: 'Q1 Source Utility (8m)', text: `Judge source content and exact date/provenance on ${lesson.workbook_stages[bIdx].title}.` },
            { label: 'Q2 / Q3 Comparison (8m)', text: 'Compare causes/impacts or weigh short-term vs long-term shifts explicitly.' },
            { label: 'Q4 Factor Essay (16m + 4 SPaG)', text: 'Weigh War, Religion, Government, Economic Resources, Science & Tech, Ideas, and Individuals across 2+ Parts.' },
          ],
        },
      }));
      return {
        id: `kt${ktNum}_${tIdx + 1}`,
        code: `${ktNum}.${tIdx + 1}`,
        title: top.title,
        dateFence: pDate,
        outsideFenceTrap: `${sec.title} focuses strictly on ${pDate} (${ktLessons.map((l) => l.title.replace(/^KT\s*\d+\.\d+:\s*/i, '').replace(/\s*\([^)]*\)\s*$/, '')).join(', ')}).`,
        linkedLessonIndices: [lessonIndex],
        anchors,
      };
    });

    return {
      id: `kt${ktNum}`,
      number: ktNum,
      title: sec.title,
      dateFence: pDate,
      outsideFenceWarning: `${sec.title} covers strictly ${pDate}.`,
      subTopics,
    };
  });

  writeBothJson('spec_trees', {
    unitId: 'aqa_migration_empires',
    optionCode: '8145/2A/C',
    paperLabel: 'AQA Paper 2 · Section A (Thematic Study)',
    courseTitle: unit.title,
    examDateBoundary: 'c790–Present',
    disclaimer: 'Aligned to AQA GCSE (9–1) History (8145/2A/C). Independent educational resource — not endorsed by AQA.',
    nonExaminedContextNote: {
      badge: 'AQA Paper 2A Scope · c790–Present',
      summary: 'Global territories (North Sea, Normandy, Caribbean, Virginia, India, Africa, Australia, Europe) explain Britain’s intertwined migration and imperial history since c790 across all 7 official AQA factors.',
    },
    rescueTop10,
    keyTopics,
  });
}

// ---------------------------------------------------------------------------
// 5. GLOSSARY, TEACHER GUIDANCE & ARENA CORNERS / STANDOFFS
// ---------------------------------------------------------------------------
function buildGlossaryAndTeacherGuidance() {
  const glossary = [];
  const seen = new Set();
  for (const l of unit.lessons) {
    for (const v of l.vocab || []) {
      if (seen.has(v.term.toLowerCase())) continue;
      seen.add(v.term.toLowerCase());
      glossary.push({ term: v.term, pronunciation: v.term, definition: v.definition });
    }
  }
  writeBothJson('glossary', glossary);

  const lessonsGuidance = {};
  for (const l of unit.lessons) {
    const tn = l.teacher_notes || {};
    const firstStageQ = l.workbook_stages?.[0]?.questionHeading || l.key_enquiry;
    const scOut = {};
    for (const [k, v] of Object.entries(tn.source_context || {})) {
      scOut[k] = String(v).replace(/Hinge Question/gi, 'Class Discussion');
    }
    lessonsGuidance[l.id] = {
      curriculum_link: `${l.part} — ${l.title} (AQA Paper 2 Sec A 8145/2A/C: Q1 Utility 8m, Q2 Significance 8m, Q3 Compare 8m, Q4 Factor Essay 16m + 4 SPaG).`,
      discussion_question: l.key_enquiry,
      discussion_guidance: stripHtml(l.narrative_blocks[0].text),
      misconceptions: [
        { misconception: 'Dismissing biased posters or travel accounts on AQA Q1 (8m) as "useless".', correction: 'Explain why contemporary bias itself reveals public attitudes, imperialist propaganda, or migrant pressures at that exact date.' },
        { misconception: 'Writing pure narrative stories on Q2 (8m) or covering only one Part on Q4 (16+4 SPaG).', correction: 'Balance short-term vs long-term significance explicitly and evaluate at least two Parts across multiple AQA factors.' },
        { misconception: 'Treating migration as purely modern (post-1948) rather than continuous since c790.', correction: `Anchor ${firstStageQ} directly inside Britain’s 1,200-year arc of Vikings, Normans, Huguenots, and Commonwealth links.` },
      ],
      send_adaptation: `Use the ${l.concept_widget?.layout || 'visual'} organiser drawer and worked Stage 1 notes to scaffold oral rehearsal before writing.`,
      stretch_challenge: `Evaluate whether economic resources or government force played the bigger role in ${l.title}.`,
      safeguarding_impartiality: null,
      delivery_plan: tn.delivery_plan,
      source_context: scOut,
    };
  }
  writeBothJson('teacher_guidance', {
    unit_id: 'aqa_migration_empires',
    unit_overview: {
      curriculum_focus: 'AQA GCSE (9–1) History Paper 2 Section A Option AC: Britain: Migration, empires and the people: c790 to the present day (8145/2A/C).',
      disciplinary_threads: 'Strict AQA Paper 2A Tariffs (44 marks, 60 mins): Q1 How useful is Source A? (8m), Q2 Explain the significance of X (8m), Q3 Compare X and Y in two ways (8m), Q4 Factor evaluation essay across >= 2 Parts (16m + 4 SPaG) weighing war, religion, government, economic resources, science and technology, ideas, and the role of individuals.',
      non_specialist_summary: 'Option 2A/C spans four balanced Parts: Part 1 Conquered & Conquerors (c790–c1500), Part 2 Looking West (c1500–c1800), Part 3 Expansion & Empire (c1800–c1900), and Part 4 Britain in the 20th Century (c1900–Present).',
    },
    lessons: lessonsGuidance,
  });
}

function buildArenaFiles() {
  const palette = [
    { color: '#dc2626', bg: '#fef2f2', border: '#fca5a5', badgeBg: '#fee2e2', location: 'Front Left' },
    { color: '#2563eb', bg: '#eff6ff', border: '#93c5fd', badgeBg: '#dbeafe', location: 'Front Right' },
    { color: '#d97706', bg: '#fffbeb', border: '#fcd34d', badgeBg: '#fef3c7', location: 'Back Left' },
    { color: '#059669', bg: '#ecfdf5', border: '#6ee7b7', badgeBg: '#d1fae5', location: 'Back Right' },
  ];

  const cornersObj = {};
  const standoffsObj = {};

  for (const l of unit.lessons) {
    const fc = l.four_corners || [];
    cornersObj[l.id] = {
      enquiry: l.key_enquiry,
      corners: fc.slice(0, 4).map((item, idx) => {
        const p = palette[idx];
        const shortLbl = item.theme.toUpperCase();
        return {
          corner: `Corner ${idx + 1}`,
          location: p.location,
          color: p.color,
          bg: p.bg,
          border: p.border,
          badgeBg: p.badgeBg,
          label: shortLbl,
          title: item.theme,
          detail: item.statement,
          starter: `“Our corner (${item.theme}) carries the strongest evidence because ${item.statement.charAt(0).toLowerCase()}${item.statement.slice(1)}”`,
        };
      }),
    };

    const st0 = l.workbook_stages[0];
    const st4 = l.workbook_stages[4];
    standoffsObj[l.id] = {
      title: l.four_corners?.[0]?.statement || l.key_enquiry,
      subtitle: `${l.key_topic}: ${l.title}`,
      roleA: {
        name: `Historian A: ${l.four_corners?.[0]?.theme || 'Structural Drivers'}`,
        title: st0.title,
        objective: l.four_corners?.[0]?.statement || st0.questionHeading,
        starter: `“As Historian A, ${st0.title} provides the primary driver because ${st0.triggers.join(', ')}...”`,
        keyTerms: (l.vocab || []).slice(0, 3).map((v) => v.term),
      },
      roleB: {
        name: `Historian B: ${l.four_corners?.[1]?.theme || 'Impact & Agency'}`,
        title: st4.title,
        objective: l.four_corners?.[1]?.statement || st4.questionHeading,
        starter: `“As Historian B, ${st4.title} proves the stronger verdict because ${st4.triggers.join(', ')}...”`,
        keyTerms: (l.vocab || []).slice(3, 6).map((v) => v.term),
      },
    };
  }

  fs.mkdirSync(path.join(ROOT, 'src', 'engine', 'arena_corners'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'src', 'engine', 'arena_standoffs'), { recursive: true });

  fs.writeFileSync(
    path.join(ROOT, 'src', 'engine', 'arena_corners', 'aqa_migration_empires.js'),
    `/**\n * ARENA FOUR CORNERS: Britain: Migration, empires and the people, c790–Present (aqa_migration_empires)\n * 16 Curated Evaluative Debates across Parts 1–4 (AQA 8145/2A/C).\n */\nexport const AQA_MIGRATION_EMPIRES_CORNERS = ${JSON.stringify(cornersObj, null, 2)};\n`,
    'utf8',
  );
  fs.writeFileSync(
    path.join(ROOT, 'src', 'engine', 'arena_standoffs', 'aqa_migration_empires.js'),
    `/**\n * ARENA HISTORIAN STANDOFFS: Britain: Migration, empires and the people, c790–Present (aqa_migration_empires)\n * 16 Evaluative Standoffs across Parts 1–4 (AQA 8145/2A/C).\n */\nexport const AQA_MIGRATION_EMPIRES_STANDOFFS = ${JSON.stringify(standoffsObj, null, 2)};\n`,
    'utf8',
  );
}

// ---------------------------------------------------------------------------
// 6. EXTRA PRACTICE MOCK BANK (16 lesson-mapped Paper 2A drills)
// ---------------------------------------------------------------------------
function buildMockBank() {
  const prompts = [
    { qCode: 'Q2', type: 'aqa_significance_8', q: 'Explain the significance of Viking raids and the Danelaw (793–954) for medieval England.', mid: 'Viking raids first struck wealthy coastal monasteries like Lindisfarne using fast shallow longships in 793, before scarce farmland in Norway and Denmark drove the Great Heathen Army to conquer eastern England from 865. In the short term, Alfred the Great survived at Athelney, defeated Guthrum at Edington in 878, and built fortified burhs to protect Wessex along Watling Street.\n\nIn the longer term, the Danelaw reshaped English settlement, laws, and trade deeply. Danish things and place-names in -by and -thorpe endured across Yorkshire, while Jorvik’s Coppergate workshops linked England directly into North Sea silver commerce before Alfred’s heirs united one English kingdom by 954.' },
    { qCode: 'Q2', type: 'aqa_significance_8', q: 'Explain the significance of the 1066 Norman Kingdom for England’s relationship with France and Europe.', mid: 'In the short term, Duke William’s victory over exhausted English forces at Hastings in October 1066 replaced Scandinavian connections—ended at Stamford Bridge—with French-speaking barons. Brutal retaliation in the 1069–70 Harrying of the North crushed resistance while over 500 motte-and-bailey castles pinned down rebel shires under 200 cross-Channel nobles.\n\nIn the long term, 1066 rewired England’s entire political and financial future. William commissioned the 1086 Domesday Book and welcomed Rouen Jewish financiers into English towns, while cross-Channel noble estates entangled England with French kingship and mainland Europe for the next four hundred years.' },
    { qCode: 'Q3', type: 'aqa_compare_8', q: 'Explain two ways in which King Henry II’s Angevin Empire and Norman rule in England and France (1066–1171) were similar.', mid: 'First, both monarchs ruled England as part of cross-Channel European empires centred in France rather than solely from London. William held both England and the Duchy of Normandy, just as Henry II’s marriage to Eleanor of Aquitaine bound England’s silver taxes to French lands from Normandy down to Gascony.\n\nSecond, both expansions depended heavily on armed nobles planting military fortresses over newly seized lands. William raised 500 timber castles and replaced native lords with 200 Norman barons; similarly, Strongbow’s knights and Henry II established walled towns inside Dublin’s Pale from 1169 to 1171.' },
    { qCode: 'Q4', type: 'aqa_factors_16_spag', q: 'Has economic wealth been the main factor shaping migration and conflict between c790 and 1453? Compare Part 1 events.', mid: 'Economic wealth was a major driver across Part 1 from c790 to 1453. Thin Nordic soil pushed Vikings to settle Danelaw farmland in 865 and build Jorvik commerce, while William I invited Rouen Jewish financiers to fund castles after 1066. Later, guarding English wool sales to Flanders and Gascon claret wine helped spark the Hundred Years’ War and drew Flemish weavers into English towns like Lavenham.\n\nYet war and government shaped whether economic ties lasted. Military victories at Edington (878), Hastings (1066), Bouvines (1214), and Castillon (1453) redrew borders decisively. Likewise, Alfred’s burh system, William’s 1086 Domesday Book, and the 1362 Statute of Pleading turned shifting borders into a proud English identity. Economic resources drove people to move, while war and government decided lasting political shape.' },
    { qCode: 'Q3', type: 'aqa_compare_8', q: 'Explain two ways in which Caribbean sugar slavery (c1627–1750) and medieval trade with France (c1154–1453) had different impacts on Britain.', mid: 'First, the human scale and brutality differed dramatically. Medieval Gascony traded raw English wool and tin peacefully for Bordeaux wine through merchant cogs, whereas Atlantic slavery under John Hawkins and the 1672 Royal African Company dragged over three million enslaved Africans through the horrific Middle Passage under lifelong Barbados Slave Codes.\n\nSecond, Caribbean sugar changed Britain’s domestic industry and daily society on a far larger scale. While wine enriched southern ports like Southampton, slave-grown sugar built Liverpool wet docks, funded Barclays and Lloyd’s of London insurance, nourished Black British authors like Equiano, and made sweetened tea an everyday staple.' },
    { qCode: 'Q2', type: 'aqa_significance_8', q: 'Explain the significance of commodities such as tobacco and sugar for British colonisation in North America.', mid: 'In the short term, cash commodities rescued failing early North American and Caribbean settlements. After gold-hunting at Jamestown brought the 1609–10 Starving Time, John Rolfe’s sweet tobacco exploded from 2,000 to 500,000 pounds within a decade, while Barbados switched from struggling tobacco plots to profitable cane sugar from the 1640s.\n\nIn the long term, steady export commodities locked colonies into British imperial wealth and human exploitation. Rising royal tobacco customs duties backed lasting expansion alongside cod and furs, yet massive demand for cheap field workers drew tens of thousands of poor British indentured servants like Richard Frethorne before shifting planters toward lifelong African slavery.' },
    { qCode: 'Q2', type: 'aqa_significance_8', q: 'Explain the significance of French intervention and revolutionary ideas in the American War of Independence.', mid: 'In the short term, Thomas Paine’s January 1776 pamphlet Common Sense broke colonial loyalty to George III in bold plain English, directly helping rally support for the July 1776 Declaration of Independence. Soon after, Burgoyne’s October 1777 surrender at Saratoga proved rebels could win, persuading rival France to sign the 1778 military alliance.\n\nIn the long term, Paine’s ideas and French warships reshaped Britain’s global empire. French blockades at Yorktown (1781) forced Lord Cornwallis’s surrender and the 1783 Treaty of Paris, uprooting 80,000 Loyalists and 3,000 Black Loyalists north while pivoting Britain’s empire eastward toward Botany Bay and India.' },
    { qCode: 'Q3', type: 'aqa_compare_8', q: 'Explain two ways in which Huguenot migration (1685) and the Highland Clearances (1760s–1850s) were different.', mid: 'First, the direction and reception of migration differed sharply. Around 50,000 French Huguenots fled Catholic cruelty into England where William III and Protestant towns welcomed their weaving and banking skills; by contrast, Gaelic crofters were forcibly evicted out of Scottish Highland glens by their own landlords after Culloden (1746) onto ships bound for Canada.\n\nSecond, the primary drivers contrasted religion with commercial sheep rents. While Louis XIV’s religious ban on the Edict of Nantes pushed Huguenots to London’s Spitalfields, Yorkshire wool prices led Highland estate agents to burn cottages for profitable Cheviot sheep pastures.' },
    { qCode: 'Q2', type: 'aqa_significance_8', q: 'Explain the significance of Robert Clive and the East India Company (1757–1765) for British control in India.', mid: 'In the short term, Robert Clive’s victory over Nawab Siraj ud-Daulah at Plassey in 1757—won partly by bribing commander Mir Jafar—turned the East India Company from a coastal trader into Bengal’s kingmaker. Eight years later, the 1765 Treaty of Allahabad granted the Company the Diwani legal right to collect Bengal’s immense land taxes.\n\nIn the long term, Bengal’s tax wealth transformed both India and Britain unevenly. Enormous revenues funded nabob fortunes, bought Chinese tea, and pushed MPs to impose Crown oversight via the 1784 India Act, while harsh tariffs and Lancashire factory cotton devastated Bengali Dhaka muslin weavers.' },
    { qCode: 'Q3', type: 'aqa_compare_8', q: 'Explain two ways in which the 1857 Indian Rebellion and the 1775–83 American War of Independence were similar.', mid: 'First, both uprisings grew when British policies alienated proud local communities over money, land, and respect. American colonists resented 1765 Stamp Act taxes and land limits, while in India Dalhousie’s Doctrine of Lapse seized states like Oudh and greased Enfield rifle cartridges sparked rebellion at Meerut in May 1857.\n\nSecond, both wars forced London governments to overhaul how remaining imperial territories were controlled. Losing America prompted Pitt’s 1784 India Act, while nearly losing northern India to rebels including Rani Lakshmibai forced Westminster to pass the 1858 Government of India Act ending Company rule.' },
    { qCode: 'Q2', type: 'aqa_significance_8', q: 'Explain the significance of Egypt (1869) and trade routes in driving British expansion across Africa.', mid: 'In the short term, opening Egypt’s Suez Canal in 1869 cut the steamship journey between London and Britain’s Indian Empire in half. When Egyptian army leaders protested foreign control in 1882, British warships bombarded Alexandria and occupied Egypt specifically to safeguard the canal route.\n\nIn the long term, guarding Egypt pulled Britain deep into eastern and southern African conquest. Fearing European rivals after the 1884 Berlin Conference, Britain deployed Maxim guns at Omdurman (1898), seized Kenya and Uganda, laid the Uganda Railway, and fought the bloody 1899–1902 Boer War partly to keep African sea routes secure.' },
    { qCode: 'Q3', type: 'aqa_compare_8', q: 'Explain two ways in which Irish migration (1845–52) and Russian Jewish migration (1881–1905) to Britain were similar.', mid: 'First, both groups fled sudden life-threatening crises abroad and crowded into poor working-class districts inside British industrial ports. Fleeing potato blight starvation, Irish families packed Liverpool and Glasgow cellars as railway navvies and dockers; similarly, 120,000 Jews fleeing Russian pogroms crowded Whitechapel workshops.\n\nSecond, both waves faced sharp street hostility yet made enduring cultural and economic contributions. Irish newcomers faced anti-Catholic bigotry and "No Irish Need Apply" notices while laying Victorian railways, whereas anti-immigrant newspaper scares triggered the 1905 Aliens Act even as East End Jews built self-help charities and flourishing tailoring trades.' },
    { qCode: 'Q3', type: 'aqa_compare_8', q: 'Explain two ways in which Britain’s exit from India (1947) and Kenya (1963) were different.', mid: 'First, the scale of peaceful protest versus settler war differed sharply. In India, Mahatma Gandhi’s mass peaceful boycotts and Salt March worked alongside post-WWII British bankruptcy and Clement Attlee’s rushed August 1947 handover; in Kenya, entrenched white plantation farmers in the White Highlands blocked compromise and sparked the 1952–60 Mau Mau war.\n\nSecond, the immediate aftermath followed contrasting paths. Although Gandhi led peaceful campaigning, hurried 1947 borders triggered Partition bloodshed killing up to one million folk; in Kenya, detention camp scandals forced Britain to free Jomo Kenyatta in 1961 to lead calmer unity talks.' },
    { qCode: 'Q2', type: 'aqa_significance_8', q: 'Explain the significance of Empire Windrush (1948) and grassroots civil rights protests in shaping modern Britain.', mid: 'In the short term, the 1948 British Nationality Act and HMT Empire Windrush brought 492 Caribbean pioneers—including WWII RAF veterans like Sam King—to fill severe post-war labour gaps in the new NHS and London transport.\n\nIn the long term, migrants transformed British law and multicultural cities despite harsh "colour bar" racism and tighter 1962–71 immigration limits. Claudia Jones’s West Indian Gazette and 1959 Carnival, Paul Stephenson’s 1963 Bristol Bus Boycott, and Jayaben Desai’s Grunwick strike pushed Parliament to pass the 1965–76 Race Relations Acts, ending public job and housing bias.' },
    { qCode: 'Q2', type: 'aqa_significance_8', q: 'Explain the significance of the modern Commonwealth (1949–present) as a legacy of the British Empire.', mid: 'In the short term, the 1949 London Declaration allowed newly independent republics like India to stay in friendly partnership without swearing allegiance to the Crown, turning an unequal empire into a voluntary club.\n\nIn the long term, 56 member nations reshaped post-imperial power away from British dominance. Guided from Marlborough House, African and Asian leaders like Nkrumah and Julius Nyerere forced apartheid South Africa out in 1961 and pressed Margaret Thatcher over sanctions in 1985, keeping shared legal, educational, and sporting ties alive.' },
    { qCode: 'Q4', type: 'aqa_factors_16_spag', q: 'Has war been more important than ideas and individuals in ending the British Empire and reshaping Britain’s European ties since 1900? (Parts 3–4)', mid: 'War was a decisive sledgehammer forcing Britain out of Empire and toward Europe during the twentieth century. Over 1.3 million Indian plus Caribbean and African troops fought across WWI and WWII, leaving Britain financially broke by 1945 after Singapore fell in 1942. Later, Britain’s disastrous 1956 Suez invasion exposed its weakness under US financial pressure, speeding decolonisation under the "Wind of Change", while WWII Poles (1947 Act) and 1989 Cold War collapse reshaped migration to Europe and 1982 Falklands conflict revived brief military pride.\n\nHowever, ideas of nationalism and bold individuals repeatedly converted war strain into independent states and new rights. Gandhi’s peaceful Salt March, Nkrumah’s Positive Action strikes in Ghana (1957), and Kenyatta’s talks in Kenya (1963) made colonial rule impossible to maintain morally or financially. At home, individuals like Claudia Jones, Paul Stephenson, and Jayaben Desai challenged racism to win 1965–76 Race Relations laws.\n\nEqually, economic trade and government decisions settled new alignments: Edward Heath won 1973 EEC entry for economic growth, while Blair’s 2004 open EU policy and public debate led to 2016 Brexit. War cracked old structures open, yet determined individuals and economic realities forged modern Britain.' },
  ];

  const bank = { aqa_migration_empires: {} };
  prompts.forEach((p, idx) => {
    const l = unit.lessons[idx];
    const m5 = p.mid;
    const is16 = p.type === 'aqa_factors_16_spag';
    const low = m5.split(/(?<=[.!?])\s+/).slice(0, 2).join(' ');
    const high = `${m5}\n\nEvaluative Judgement: Across ${l.part}, exact dates and AQA factors prove how structural forces and human agency interacted cleanly.`;
    bank.aqa_migration_empires[l.id] = [
      {
        id: `aqa_migration_empires_${l.id}_extra_${p.qCode.toLowerCase()}`,
        mockId: 'aqa_migration_empires_2a_practice',
        qCode: p.qCode,
        mockTitle: 'AQA Paper 2 Sec A (8145/2A/C) Practice Station',
        paperCode: 'AQA Paper 2A (8145/2A/C)',
        type: p.type,
        marks: is16 ? 20 : 8,
        targetMins: is16 ? 25 : 10,
        examiner_tip: is16 ? 'AQA Q4 (16m + 4 SPaG): Weigh named factor against 2–3 other factors across at least two Parts.' : `AQA Paper 2A ${p.qCode} (8m • 10 mins): Focus tightly on historical significance or explicit comparison.`,
        questionText: p.q,
        stimulus: [],
        sourceExtract: '',
        modelAnswer: `<p>${m5.replace(/\n\n/g, '</p><p>')}</p>`,
        model_tiers: is16 ? {
          tier_4m: { title: '4/16 Basic Judgement', score: '4 / 16 + 1 SPaG', level: 'Level 1', text: `<p>${low}</p>`, verdict: 'Level 1 — Simple statements; add 2+ Parts and compare factors explicitly.' },
          tier_10m: { title: '10/16 Developed Multi-Factor', score: '10 / 16 + 3 SPaG', level: 'Level 3', text: `<p>${m5.replace(/\n\n/g, '</p><p>')}</p>`, verdict: 'Level 3 — Developed factor explanation across eras.' },
          tier_16m: { title: '16/16 + 4 SPaG Grade 9 ★', score: '20 / 20 Marks', level: 'Level 4 Top', badge: 'AQA 2A Benchmark', text: `<p>${high.replace(/\n\n/g, '</p><p>')}</p>`, verdict: 'Level 4 (16+4 SPaG) — Sustained cross-era factor evaluation.' },
        } : {
          tier_2m: { title: '2/8 Basic Explanation', score: '2 / 8 Marks', level: 'Level 1 (Simple Statements)', text: `<p>${low}</p>`, verdict: 'Level 1 (2/8) — Basic identification; develop short/long-term or dual comparison.' },
          tier_5m: { title: '5/8 Developed Explanation', score: '5 / 8 Marks', level: 'Level 3 (Developed Analysis)', text: `<p>${m5.replace(/\n\n/g, '</p><p>')}</p>`, verdict: 'Level 3 (5/8) — Developed analysis anchored to exact context.' },
          tier_8m: { title: '8/8 Grade 9 Exam ★', score: '8 / 8 Marks', level: 'Level 4 Top (Complex AQA 2A)', badge: 'AQA 2A Benchmark', text: `<p>${high.replace(/\n\n/g, '</p><p>')}</p>`, verdict: 'Level 4 (8/8) — Complex AQA Paper 2A evaluation.' },
        },
        pdfUrl: '/pdfs/mocks/aqa_migration_empires/aqa_migration_empires_mock_1_paper.pdf',
        mockUrl: '/pdfs/mocks/aqa_migration_empires/aqa_migration_empires_mock_1_paper.pdf',
      },
    ];
  });

  fs.writeFileSync(
    path.join(ROOT, 'src', 'engine', 'mock_exam_bank_aqa_migration_empires.js'),
    `/**\n * AQA GCSE (9–1) Paper 2 Section A Option AC (8145/2A/C):\n * Britain: Migration, empires and the people: c790 to the present day\n * Practice Question Bank across Lessons 1–16.\n */\nexport const MOCK_BANK_AQA_MIGRATION_EMPIRES = ${JSON.stringify(bank, null, 2)};\n`,
    'utf8',
  );
}

buildTimeline();
buildStageAnswers();
buildMindMap();
buildSpecTree();
buildGlossaryAndTeacherGuidance();
buildArenaFiles();
buildMockBank();
console.log('✅ Built all aqa_migration_empires sidecars, mindmap, spec_tree, timeline, spotlight, glossary, guidance, arena & mock bank.');
