/**
 * ARENA FOUR CORNERS: British America, 1713–83: empire and revolution (british_america)
 * 16 Curated Evaluative Historical Debates across Key Topics 1–3.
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
      ...palette[i], label: it[0], title: it[1], detail: it[2],
      starter: `&ldquo;Our corner (${it[1]}) mattered most because ${it[3]}&rdquo;`,
    })),
  };
}

export const BRITISH_AMERICA_CORNERS = {
  lesson_1: mkCorners('What reshaped British America most sharply between 1713 and 1741?', [
    ['IMMIGRATION', 'Scots-Irish & German Migrants', 'Population surged from 360k to 900k via Philadelphia and the Great Wagon Road.', 'thousands of newcomers filled towns and valleys beyond English customs alone.'],
    ['REGIONS', 'Three Distinct Economies', 'New England ships, Middle grain, and Southern plantations pulled regions apart.', 'geography created different daily interests across north, middle, and south.'],
    ['CLASS RIFT', 'Coastal Elites vs Backcountry', 'Eastern assemblies collected taxes while denying frontier counties forts and seats.', 'resentment between coast and frontier grew long before 1763.'],
    ['SELF-RULE', 'Confident Local Assemblies', 'Six-week Atlantic crossings left elected assemblies controlling daily taxes and salaries.', 'colonists grew used to consent before paying any outside tax.'],
  ]),
  lesson_2: mkCorners('Which factor was MOST decisive in suppressing piracy by the early 1720s?', [
    ['PARDONS', 'George I’s 1717 Pardon', 'Roughly 400 pirates surrendered at Nassau when Woodes Rogers offered mercy.', 'splitting gangs peacefully removed most crews without bloody battles.'],
    ['COURTS', 'Piracy Act Vice-Admiralty Trials', 'Non-jury royal courts and public harbour hangings ended local jury sympathy.', 'swift convictions convinced sailors piracy stopped paying fast.'],
    ['FORCE', 'Spotswood’s Ocracoke Raid', 'Virginia’s Governor funded two sloops and a £100 bounty to kill Blackbeard.', 'decisive armed force removed the most notorious captains directly.'],
    ['PATROLS', 'Royal Navy Convoys', 'Regular frigate patrols guarded shipping lanes from New England to Jamaica.', 'sustained naval presence stopped new pirate fleets forming again.'],
  ]),
  lesson_3: mkCorners('What sustained transatlantic slavery most powerfully in British North America by 1741?', [
    ['PROFIT', 'Atlantic Trade Triangle', 'British ports, northern ships, and southern crops all grew rich from forced labour.', 'profits reached far beyond plantations into Bristol, Liverpool, and Boston.'],
    ['SKILLS', 'Carolina Rice Knowledge', 'Planters deliberately bought captives skilled at farming wet West African rice swamps.', 'enslaved expertise generated huge wealth despite deadly working conditions.'],
    ['LAW', 'Harsh Colonial Slave Codes', 'Assemblies stripped captives of marriage, property, literacy, and court testimony.', 'written laws locked racial bondage into daily colonial power.'],
    ['BACKLASH', 'Pressure on Georgia (1735)', 'Neighbouring rice planters fought Oglethorpe’s free-labour colony relentlessly.', 'economic pressure slowly eroded early limits on slavery.'],
  ]),
  lesson_4: mkCorners('What exposed the deepest weakness in colonial control between 1739 and 1741?', [
    ['SANCTUARY', 'Spain’s Fort Mose (1738)', 'Free Black garrison commander Francisco Menéndez turned escape into a real hope.', 'rival Florida sanctuary threatened Carolina’s entire plantation border.'],
    ['STANO', 'Stono Armed March (1739)', 'Kongolese fighters raided guns and marched shouting “Liberty!” near Charleston.', 'armed rebellion shattered white planters’ illusion of safety.'],
    ['CRACKDOWN', 'Negro Act (1740)', 'Carolina banned drums, reading, food plots, and meetings while taxing imports.', 'panicked lawmaking showed elites ruled through fear and surveillance.'],
    ['PANIC', 'New York Trials (1741)', 'Fires and Mary Burton’s shifting claims executed 34 people before elites were named.', 'rumour warped colonial courts whenever white fear spiralled.'],
  ]),
  lesson_5: mkCorners('Why did Britain’s trade laws look far stronger on paper than on American docks by 1741?', [
    ['NEGLECT', 'Walpole’s Salutary Neglect', 'London quietly ignored minor breaches so long as trade profits kept flowing.', 'light enforcement trained merchants to expect minimal oversight.'],
    ['MOLASSES', 'Heavy 1733 Duty', 'The 6d foreign molasses tax threatened New England rum distilleries directly.', 'unrealistic taxes invited mass smuggling overnight.'],
    ['BRIBERY', 'Weak Customs Offices', 'Low pay and sympathetic local juries caused London to lose £5,000 a year.', 'collectors rarely stopped respected smuggling families.'],
    ['DIPLOMACY', 'Indigenous Fur Balance', 'Haudenosaunee and Cherokee nations traded where guns and respect stayed highest.', 'inland trade obeyed Indigenous power, not London decrees.'],
  ]),
  lesson_6: mkCorners('What was the MOST lasting impact of the Great Awakening on British America?', [
    ['UNITY', 'Shared Cultural Moment', 'Whitefield’s seven tours linked colonies from Georgia to Maine in one debate.', 'colonists read newspapers about the same preachers across borders.'],
    ['SPLITS', 'Old vs New Lights', 'Baptist and Methodist growth broke old parish monopolies and built new colleges.', 'ordinary believers gained confidence choosing their own ministers.'],
    ['DEFERENCE', 'Questioning Elites', 'Judging sermons personally weakened blind obedience to established authority.', 'questioning church leaders paved the way to questioning Parliament.'],
    ['TENSIONS', 'Limits of Equality', 'Revivals stirred enslaved song and dignity yet Whitefield still backed slavery.', 'spiritual equality never ended legal racial bondage.'],
  ]),
  lesson_7: mkCorners('Which Enlightenment legacy mattered MOST between 1742 and 1764?', [
    ['LITERACY', 'Newspapers & Libraries', 'Over 25 newspapers and lending libraries spread debate to ordinary tradesmen.', 'print culture connected readers rapidly across distant ports.'],
    ['SCIENCE', 'Franklin’s Civic Reason', 'Kite experiments, fire companies, and hospitals prized practical progress.', 'reason challenged old reliance on superstition or birthright.'],
    ['UNITY', '1754 Albany Plan', 'Even though rejected over local taxes, Join, or Die lasted as an emblem.', 'Franklin’s warning framed colonial cooperation long before 1775.'],
    ['LIMITS', 'Exclusion & Hypocrisy', 'Women and enslaved people remained locked out of colleges and assemblies.', 'Enlightenment liberty left major contradictions unresolved.'],
  ]),
  lesson_8: mkCorners('What hurt Britain MOST during the early wars against France (1744–57)?', [
    ['LOUISBOURG', '1748 Diplomatic Anger', 'Returning Louisbourg enraged New England troops who had risked lives to win it.', 'colonial trust in London priorities dipped sharply after 1748.'],
    ['ALLIANCES', 'Indigenous Backing for France', 'Fewer French towns initially made France look less threatening to Ohio nations.', 'Britain’s land hunger drove powerful nations toward French forts.'],
    ['TACTICS', 'Braddock’s 1755 Ambush', 'Rigid European columns walked straight into devastating forest warfare.', 'loss shattered the myth that redcoats were unbeatable.'],
    ['DISUNITY', 'Colonial Bickering', 'Assemblies argued over paying for troops while Fort William Henry fell (1757).', 'divided colonies left frontiers terribly exposed.'],
  ]),
  lesson_9: mkCorners('Which factor flipped the French and Indian War decisively in Britain’s favour?', [
    ['FINANCE', 'Pitt’s Borrowing & Focus', 'William Pitt gambled massive funds on North America while tying down Europe.', 'resources starved France out of Canada permanently.'],
    ['NAVY', 'Royal Navy Blockade', 'Cutting Atlantic supply ships left New France hungry and short of powder.', 'sea power isolated Quebec and Louisbourg from reinforcements.'],
    ['DIPLOMACY', 'Treaty of Easton (1758)', 'Land promises detached thirteen Indigenous nations from fighting for France.', 'losing frontier allies weakened French forts rapidly.'],
    ['QUEBEC', 'Wolfe on Plains of Abraham', 'Disciplined volleys broke Montcalm’s line in minutes on 13 September 1759.', 'taking Quebec cracked Canada’s final stronghold.'],
  ]),
  lesson_10: mkCorners('What did the 1763–64 frontier crisis expose MOST starkly?', [
    ['ARROGANCE', 'Amherst’s Cuts Sparked War', 'Stopping gunpowder gifts pushed Neolin and Pontiac to seize eight forts.', 'Britain underestimated Indigenous unity and diplomacy.'],
    ['LINE', 'Proclamation Act Backlash', 'Closing Appalachian farms angered veterans while failing to stop squatters.', 'London’s border line alienated colonists without securing peace.'],
    ['VIGILANTES', 'Paxton Boys Brutality', 'Murdering 20 peaceful Conestoga people exposed deep frontier racism.', 'angry settlers vented terror on innocent neighbours.'],
    ['WEAK LAW', 'No Trials, Weak Courts', 'Nobody was convicted and 250 men marched until Franklin halted them.', 'Pennsylvania’s government struggled to enforce basic order.'],
  ]),
  lesson_11: mkCorners('Why did the 1764 Sugar Act poison postwar trust so rapidly?', [
    ['DEBT', '£130m War Debt Clash', 'British taxpayers already paid heavy land taxes and demanded colonial help.', 'two sides saw fairness in completely opposite ways.'],
    ['ARMY', '10,000 Peacetime Redcoats', 'Keeping soldiers after France left raised fears of standing army tyranny.', 'colonists questioned who those troops really watched.'],
    ['REVENUE', 'Open Goal of Taxing America', 'Pairing revenue duties with the Currency Act hit ports during a sharp slump.', 'ending salutary neglect overnight shocked merchants.'],
    ['COURTS', 'Non-Jury Halifax Trials', 'Sending accused smugglers away stripped traditional jury protections.', 'Otis’s slogan framed taxes as an attack on rights.'],
  ]),
  lesson_12: mkCorners('Which flashpoint escalated opposition MOST sharply between 1765 and 1770?', [
    ['STAMP ACT', 'Direct Paper Tax (1765)', 'Hitting newspapers and deeds united nine colonies inside one Congress.', 'for the first time resistance spanned every colony together.'],
    ['BOYCOTTS', 'Sons & Daughters of Liberty', 'Street pressure and homespun cloth squeezed British factory exports.', 'ordinary shoppers proved economic pressure worked.'],
    ['TROOPS', 'Redcoats in Boston (1768)', '4,000 soldiers in a town of 16,000 competed for spare-time jobs.', 'occupation turned tax debate into daily street friction.'],
    ['PROPAGANDA', 'Boston Massacre (1770)', 'Five deaths and Revere’s print burned King Street into colonial memory.', 'images poisoned trust far deeper than courtroom acquittals.'],
  ]),
  lesson_13: mkCorners('Which step between 1773 and 1775 made war nearly impossible to stop?', [
    ['TEA PARTY', 'Destroying Private Property', 'Dumping East India tea convinced George III compromise had failed.', 'open defiance hardened London against Massachusetts.'],
    ['COERCIVE', 'Intolerable Acts (1774)', 'Shutting Boston Harbour and Quebec Act alarmed all thirteen colonies.', 'punishing one colony united twelve rivals inside Congress.'],
    ['GUNFIRE', 'Lexington & Concord (1775)', 'First shots turned constitutional argument into killing redcoats.', 'retreating militia made peace instantly harder.'],
    ['PETITION', 'Rejected Olive Branch', 'King George III refused Congress’s final plea and declared open rebellion.', 'shutting the door on reconciliation left separation or surrender.'],
  ]),
  lesson_14: mkCorners('What turned a fragile rebellion into a winning international cause (1776–79)?', [
    ['IDEAS', 'Common Sense & Declaration', 'Paine sold 120k copies while Jefferson turned war into natural rights.', 'plain English united elites and ordinary readers alike.'],
    ['SURVIVAL', 'Valley Forge Endurance', 'Von Steuben drilled an exhausted army while Washington refused to quit.', 'keeping the Continental Army alive outlasted Britain’s clock.'],
    ['SARATOGA', 'Capturing Burgoyne (1777)', 'Six thousand redcoats surrendered after Howe marched elsewhere.', 'open victory proved America could beat professional armies.'],
    ['ALLIES', 'France & Spain (1778–79)', 'Foreign fleets and loans stretched Britain from Gibraltar to Jamaica.', 'global war broke Britain’s ability to focus on America.'],
  ]),
  lesson_15: mkCorners('Why did mighty Britain lose the War of Independence by 1783?', [
    ['MISTAKES', 'Distance & Rival Generals', 'Three-month ocean supply lines and uncoordinated plans wasted lead.', 'Howe, Clinton, and Burgoyne rarely acted as one team.'],
    ['POLITICS', 'Hessians & Weak Loyalists', 'Hired troops angered neutrals while inland Loyalists proved scarce.', 'coastal towns fell without breaking countryside militia.'],
    ['YORKTOWN', 'De Grasse & Allied Siege', 'French ships sealed Chesapeake Bay to trap 8,000 redcoats (1781).', 'naval supremacy made Cornwallis’s surrender unstoppable.'],
    ['WILLPOWER', 'Parliament Lost Will', 'Exhausted taxpayers refused more global debt after Lord North fell.', 'Franklin won borders straight to the Mississippi River.'],
  ]),
  lesson_16: mkCorners('Who experienced the sharpest shift after the 1783 Peace of Paris?', [
    ['ABOLITION', 'Northern Laws vs South', 'Pennsylvania began gradual freedom while 700k stayed enslaved south.', 'independence split slavery’s future sharply by region.'],
    ['EXODUS', 'Book of Negroes & Birchtown', '3,000+ Black Loyalists reached freedom yet faced unequal Nova Scotia land.', 'liberty in exile came with winter poverty and hard limits.'],
    ['INDIGENOUS', 'Abandoned Allies', 'Britain ceded land east of the Mississippi without Haudenosaunee consent.', 'settlers surged into Ohio and Kentucky immediately.'],
    ['LOYALISTS', '60k–80k Exiled', 'Ignored refund pledges drove one in five colonists out to Canada or Britain.', 'the war created both a new republic and loyal Canada.'],
  ]),
};
