/**
 * ARENA FOUR CORNERS: Spain and the ‘New World’, c1490–c1555 (spain_new_world)
 * 14 Curated Evaluative Historical Debates across Key Topics 1–3.
 */
function mkCorners(enquiry, items) {
  const palette = [
    { corner: 'Corner 1', location: 'Front Left', color: '#dc2626', bg: '#fef2f2', border: '#fca5a5', badgeBg: '#fee2e2' },
    { corner: 'Corner 2', location: 'Front Right', color: '#2563eb', bg: '#eff6ff', border: '#93c5fd', badgeBg: '#dbeafe' },
    { corner: 'Corner 3', location: 'Back Left', color: '#d97706', bg: '#fffbeb', border: '#fcd34d', badgeBg: '#fef3c7' },
    { corner: 'Corner 4', location: 'Back Right', color: '#059669', bg: '#f0fdf4', border: '#86efac', badgeBg: '#dcfce7' },
  ];
  return {
    enquiry,
    corners: items.map((it, i) => ({
      ...palette[i],
      label: it[0],
      title: it[1],
      detail: it[2],
      starter: `&ldquo;Our corner (${it[1]}) mattered most because ${it[3]}&rdquo;`,
    })),
  };
}

export const SPAIN_NEW_WORLD_CORNERS = {
  lesson_1: mkCorners('Which factor was MOST decisive in pushing Queen Isabella to sponsor Columbus in April 1492?', [
    ['RECONQUISTA', 'Victory at Granada (January 1492)', 'Ending eight centuries of warfare freed royal attention, restless veterans, and crusading ambition.', 'until Granada surrendered, Castile lacked the stability and focus to risk an Atlantic gamble.'],
    ['RIVALRY', 'Fear of Portugal’s Sea Lead', 'Portugal had already reached southern Africa and threatened to monopolise Asian gold and spice routes.', 'Castile risked losing global trade forever if it failed to find its own western route.'],
    ['FAITH', 'Isabella’s Catholic Mission', 'Isabella viewed global conversion of souls beyond Granada as a sacred royal duty.', 'her personal religious conviction overturned repeated rejections by cautious royal advisers.'],
    ['LOW COST', 'The Cheap Santa Fe Contract', 'Palos fines supplied two caravels while private lenders helped fund the flagship with minimal upfront loss.', 'offering Columbus titles and a 10% share of future profits cost almost nothing if he failed.'],
  ]),
  lesson_2: mkCorners('Which factor was MOST decisive in ensuring Columbus’s 1492 voyage survived and built La Navidad?', [
    ['NAVIGATION', 'Canary Repairs & Trade Winds', 'Stopping to mend Pinta’s rudder and catching westward trade winds and westerlies home kept the fleet moving.', 'without smart use of Atlantic wind loops, three tiny vessels could never have crossed or returned.'],
    ['CONTROL', 'Fake Logbooks & Firm Leadership', 'Keeping two distance logs and negotiating a three-day truce prevented terrified sailors from mutinying.', 'hiding true mileage bought the crucial final days needed before spotting Guanahani on 12 October.'],
    ['INDIGENOUS AID', 'Chief Guacanagarí’s Rescue', 'Taino canoes unloaded the wrecked Santa María’s cargo and allowed 39 sailors to stay ashore.', 'without Taino generosity on Christmas Eve 1492, the shipwrecked Spanish crew could not have founded La Navidad.'],
    ['GOOD FORTUNE', 'Calm Seas & Return Timing', 'Favourable weather carried two ships north before Lisbon storms exposed the claim to Portugal.', 'sheer luck across uncharted water saved an expedition whose distance maths was deeply flawed.'],
  ]),
  lesson_3: mkCorners('What caused peaceful Caribbean contact to break down into conflict and global treaty lines by 1494?', [
    ['GOLD GREED', 'Hawk’s-Bell Gold Quotas', 'Demanding quarterly gold bells forced Taino villagers off cassava farms into exhausting rivers.', 'unrealistic gold demands turned friendly exchange into hunger, terror, and desperate resistance.'],
    ['SETTLER ABUSE', 'Chaos at La Navidad (1493)', 'Greedy sailors seized goods and mistreated local people, prompting Caonabó’s retaliatory raid.', 'Spanish conduct broke trust long before Columbus’s seventeen-ship second voyage arrived.'],
    ['LABELS', 'Branded Caribs as Cannibals', 'Spanish writers portrayed rival islanders as savages to justify raiding and enslaving them legally.', 'language removed moral and legal protection from Indigenous communities defending their homes.'],
    ['DIPLOMACY', 'Treaty of Tordesillas (1494)', 'Spain and Portugal carved the Atlantic 370 leagues west of Cape Verde without consulting a single islander.', 'European treaty ink assumed inhabited continents belonged solely to rival Catholic crowns.'],
  ]),
  lesson_4: mkCorners('Which factor most shaped Spain’s shift to direct royal control of the Caribbean by 1512?', [
    ['COLUMBUS’S FAIL', 'Settler Revolt & Chains (1500)', 'Angry colonists protested Columbus’s weak, cruel rule, triggering Judge Bobadilla’s arrest.', 'replacing Columbus opened the door for permanent royal governors and direct crown law.'],
    ['INFRASTRUCTURE', 'Santo Domingo Capital (1496)', 'A healthy southern harbour, stone forts, House of Trade (1503), and Audiencia (1511) anchored authority.', 'strong colonial towns and courts let Madrid police trade and govern far beyond one family.'],
    ['DISEASE & TOIL', 'Smallpox & Encomienda Collapse', 'Forced labour and Old World smallpox with zero immunity shattered Hispaniola’s Taino population.', 'catastrophic human loss forced the Crown to confront whether conquest could survive brutality.'],
    ['PROTEST', 'Montesinos & Laws of Burgos', 'Dominican friars attacked mistreatment from the pulpit, prompting the 1512 Laws of Burgos.', 'even if poorly enforced across the ocean, royal law established limits that reformers later widened.'],
  ]),
  lesson_5: mkCorners('Which turning point between 1511 and 1514 mattered MOST for launching Spain’s mainland empire?', [
    ['CUBA BASE', 'Conquering Cuba (1511–14)', 'Velázquez seized fresh land, built Havana and Baracoa, and trained future conquerors like Cortés.', 'Cuba supplied the horses, ships, food, and ambitious soldiers that soon invaded Mexico.'],
    ['RESISTANCE', 'Hatuey’s Stand & Caonao', 'Chief Hatuey warned villagers against Spanish gold greed, while Caonao horrified Bartolomé de las Casas.', 'brutal suppression both crushed island resistance and sparked lifelong reform campaigns.'],
    ['PACIFIC CLAIM', 'Balboa Sees the South Sea (1513)', 'Crossing Panama with Indigenous guides proved a vast separate ocean lay beyond America.', 'Balboa shattered Columbus’s Asia myth and opened the Pacific path toward Inca Peru.'],
    ['GEOGRAPHY', 'Twin Strategic Hinges', 'Cuba pointed straight toward Aztec Mexico while Panama bridged Atlantic fleets to Pacific waters.', 'linking both bases transformed isolated island settlements into a continental launchpad.'],
  ]),
  lesson_6: mkCorners('What made Magellan’s 1519–22 voyage MOST significant despite costing 252 lives?', [
    ['GEOGRAPHY', 'Proving Earth’s True Scale', 'Surviving 98 empty days proved the Pacific dwarfed every Renaissance European world map.', 'the voyage forever corrected medieval guesswork and connected every major ocean.'],
    ['SURVIVAL', 'Elcano’s Global Return', 'Only battered Victoria and 18 Europeans reached Seville in 1522 carrying cloves around Africa.', 'completing the first circumnavigation proved western routes linked Europe directly to Asia.'],
    ['CLAIMS', 'Philippines & Zaragoza (1529)', 'Magellan claimed the Philippines for Charles I before Lapulapu defeated him on Mactan.', 'those claims triggered the 1529 Treaty of Zaragoza and later Pacific galleon trade.'],
    ['HUMAN COST', 'Resistance & Heavy Losses', 'Mutiny, scurvy, starvation, and Mactan killed 252 of 270 sailors who left Seville.', 'European triumphalist maps masked the devastating sacrifice paid by crews and islanders alike.'],
  ]),
  lesson_7: mkCorners('How did 500 Spaniards march safely into the heart of the mighty Aztec Empire in 1519?', [
    ['TRANSLATION', 'Malintzin’s Crucial Voice', 'Fluent in Nahuatl and Maya, Doña Marina steered diplomacy, exposed traps, and decoded politics.', 'without Malintzin turning raw speech into strategy, Cortés could never have built local trust.'],
    ['ALLIES', 'Tlaxcalan Coalition Army', 'Trapped by Aztec blockades, thousands of Tlaxcalans allied with Cortés to smash their hated rivals.', 'Tlaxcala supplied the fighting numbers, scouts, and food porters that 500 Spaniards lacked.'],
    ['TERROR & LAW', 'Veracruz & Cholula Shock', 'Scuttling ships ended retreat, while the Cholula massacre terrified neighbouring towns into opening gates.', 'calculated ruthlessness deterred hesitation along the march to Tenochtitlan.'],
    ['HESITATION', 'Montezuma’s Cautious Welcome', 'Divided Aztec advisers debated resisting early, allowing Cortés onto island causeways peacefully.', 'internal uncertainty handed Spanish forces a foothold straight inside the palace.'],
  ]),
  lesson_8: mkCorners('After La Noche Triste (June 1520), which factor MOST caused Tenochtitlan to fall in August 1521?', [
    ['DISEASE', 'Smallpox Shattered Defence', 'Autumn 1520 plague killed Emperor Cuitláhuac and left households too sick to cook or fight.', 'no military courage could defeat an epidemic hitting a people with zero prior immunity.'],
    ['COALITION', '50,000+ Indigenous Allies', 'Tlaxcalans and rival cities flooded back alongside 900 Spaniards to overwhelm street defences.', 'Spanish steel acted only as the spearhead of a massive regional revolt against Aztec rule.'],
    ['BLOCKADE', '13 Brigantines & Broken Pipes', 'Lake Texcoco gunboats stopped food canoes while allies smashed freshwater aqueducts.', 'cutting water and maize for 80 days starved proud defenders far more surely than swords.'],
    ['TOTAL WAR', 'Levelling Streets Into Canals', 'Cortés smashed homes into canals so cavalry could charge across solid rubble against Cuauhtémoc.', 'methodical destruction broke urban resistance metre by metre until August 1521.'],
  ]),
  lesson_9: mkCorners('What mattered MOST in turning conquest ruins into Spain’s colonial empire (1519–28)?', [
    ['NEW SPAIN', 'Mexico City & Royal Audiencia', 'Rebuilding over Templo Mayor cemented Spanish power until the 1528 Audiencia replaced Cortés.', 'royal courts ensured colonies stayed loyal to Madrid instead of becoming private kingdoms.'],
    ['FAITH & LOSS', 'Franciscans & Cultural Erasure', 'Twelve friars launched mass baptisms and schools while burning sacred Aztec painted codices.', 'religious change reshaped daily life even as families kept older traditions alive privately.'],
    ['DISEASE', 'Demographic Collapse', 'Repeated smallpox and fever waves devastated central Mexico while encomienda labour drained survivors.', 'population collapse altered tribute systems, town layouts, and labour demand for decades.'],
    ['PANAMA HUB', 'Founding Panamá Viejo (1519)', 'Spain’s first Pacific town served as the shipyard launching Peru voyages and the silver mule road.', 'without Panama’s narrow land bridge, South American riches could never have linked to Seville.'],
  ]),
  lesson_10: mkCorners('Which weakness left the vast, organised Inca Empire MOST vulnerable in 1530?', [
    ['EPIDEMIC', 'Smallpox Killed Huayna Capac', 'Germs raced south down Inca roads around 1527, killing the emperor and chosen heir before steel arrived.', 'losing supreme leadership at once cracked an empire built on central royal order.'],
    ['CIVIL WAR', 'Atahuallpa vs Huascar', 'Two rival half-brothers fought a devastating war dividing Cuzco nobles and northern armies.', 'exhausted and bitterly split, Peru could not unite against a sudden coastal invader.'],
    ['TIMING', 'Pizarro’s Toledo Contract (1529)', 'Armed with royal permission and 180 men, Pizarro climbed the Andes right as civil war ended.', 'striking at peak post-war exhaustion multiplied the shock of just 37 horses and cannons.'],
    ['RIGIDITY', 'Reliance on One Sacred Ruler', 'While quipu roads and stone fortresses excelled, power flowed tightly from the Inca emperor alone.', 'capturing a single central figure could paralyse millions temporarily.'],
  ]),
  lesson_11: mkCorners('What does the period 1532–37 reveal MOST clearly about the conquest of Peru?', [
    ['AMBUSH', 'Surprise Inside Cajamarca Square', 'Trapping unarmed attendants inside walled stone doors let 168 men seize Atahuallpa with zero dead.', 'deception and shock—not fair open combat—handed Pizarro his opening prize.'],
    ['GREED', 'Ransom Room & Betrayal', 'Melting priceless gold and silver art before executing Atahuallpa destroyed royal trust.', 'broken promises proved Spanish ambition sought total wealth, never fair diplomacy.'],
    ['PUSHBACK', 'Manco Inca’s Siege of Cuzco', 'Flooding plains, seizing horses, and burning roofs trapped 190 Spaniards for ten desperate months.', 'armed Inca resistance came remarkably close to expelling invaders years after Cajamarca.'],
    ['SHIFT', 'Lima & Vilcabamba Divide', 'Founding coastal Lima (1535) pulled wealth seaward while Vilcabamba held free Inca rule to 1572.', 'Peru remained fiercely contested across mountains and jungles for forty years.'],
  ]),
  lesson_12: mkCorners('Why did Spain’s battle between profit and justice explode over the 1542 New Laws?', [
    ['ADVOCACY', 'Las Casas’s Moral Crusade', 'A former encomendero exposed Caonao brutality and pushed Charles I to protect Indigenous freedom.', 'relentless humanitarian protest forced the Crown to write bold paper rights into statute.'],
    ['CROWN POWER', 'Taming Conquistador Clans', 'King Charles wanted Viceroys and courts to stop conqueror families acting like independent lords.', 'ending inherited encomiendas threatened both settler pockets and private military power.'],
    ['REBELLION', 'Gonzalo Pizarro’s Revolt in Peru', 'Peru’s harsh Viceroy triggered open civil war until Pedro de la Gasca defeated rebels in 1548.', 'armed backlash showed Madrid could not impose unpopular rules without settler consent.'],
    ['DISTANCE', 'Softened Laws & Survival', 'Calm Mendoza paused rules in Mexico; Peru kept diluted clauses after 1548 compromise.', 'an ocean separating Seville from Lima meant profit repeatedly bent royal justice.'],
  ]),
  lesson_13: mkCorners('Which factor made Potosí, Zacatecas, and La Paz (1545–48) a global turning point?', [
    ['STRIKES', 'Twin Silver Booms (1545–46)', 'Diego Gualpa’s Cerro Rico find and Mexican Zacatecas flooded world markets with bullion.', 'both continents pumped unprecedented silver into Europe, Ottoman markets, and China.'],
    ['HUMAN COST', 'Twisted Mit’a & Mercury', 'Forced Andean labour drafts and toxic refining killed thousands beneath freezing mountain peaks.', 'every shiny coin paid for global commerce carried immense human suffering underground.'],
    ['LOGISTICS', 'La Paz Corridor (Oct 1548)', 'A sheltered canyon city sealed peace after revolt and guarded royal mule trains to Lima.', 'turning mountain rock into Madrid’s wealth depended on safe supply towns along the trail.'],
    ['CURRENCY', 'First Global Money (Pieces of Eight)', 'Trustworthy stamped silver coins wired Europe, the Americas, and Asia into one market.', 'one barren Andean mountain permanently reshaped prices and trade across four continents.'],
  ]),
  lesson_14: mkCorners('By c1555, did American treasure truly strengthen Spain—or quietly weaken it?', [
    ['SUPERPOWER', 'Global Reach & Royal Machinery', 'House of Trade (1503) and Council of the Indies (1524) ran an empire unmatched in Europe.', 'tight royal courts, fleets, and inspectors let Madrid coordinate two continents smoothly.'],
    ['INFLATION', 'The Domestic Price Trap', 'Silver floods drove prices up, pricing Spanish workshops out against cheaper foreign imports.', 'more coins without more grain or looms hollowed Spain’s productive heartland.'],
    ['DEBT & WARS', 'Charles V’s Endless Campaigns', 'Fighting France, Ottoman forces, and German Protestants drained bullion straight to foreign bankers.', 'silver flowed through Seville like water through a sieve rather than staying to invest at home.'],
    ['EXPLOITATION', 'Slave Trade & Moral Cost', 'Crashing Indigenous numbers drove asiento licences and forced African slavery across plantations.', 'imperial grandeur rested heavily on devastating human exploitation on both sides of the Atlantic.'],
  ]),
};
