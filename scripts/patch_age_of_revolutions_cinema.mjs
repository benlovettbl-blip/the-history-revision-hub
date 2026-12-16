#!/usr/bin/env node
/**
 * scripts/patch_age_of_revolutions_cinema.mjs
 *
 * Upgrades `data/quick_story_cinema/age_of_revolutions.json` (7 lessons, 70 beats)
 * to the HistoryStep Cinema v3 Spoken-Clarity & Rotating Cast A/B Standard:
 *   - KS3 targets: avgWps <= 13.5 (hard gate <= 14.5), maxSentWords <= 22 (hard gate <= 24),
 *     Reading Age <= 13.5 (hard gate <= 14.5)
 *   - Zero camera-only deictics (100% phone-in-pocket AND on-screen ready)
 *   - Zero spoken "Source A-F" labels or banned brand/school tokens
 *   - 100% KS3 names, dates, stats, and causal detail retained
 *   - Headline stats on graphics[] aligned verbatim with spoken beat text
 *   - Rotating Cast A (Part 1: lIdx 0..3) and Cast B (Part 2: lIdx 4..6)
 *   - Resolves all 17 --strict-visuals repeat violations with Eyes-First inspected,
 *     commercially cleared & registered archival assets (zero static headshots)
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HISTORYSTEP_REVISION_VOICES } from './studio_voice_registry.mjs';
import { expandBritishDatesForSpeech } from './spoken_date_normalizer.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SPEC_PATH = path.join(ROOT, 'data', 'quick_story_cinema', 'age_of_revolutions.json');

const COVER_FIXES = {
  l1_fall_of_old_regime: {
    hookSub:
      'Press Play to trace locked doors at Versailles, gunpowder raids at the Bastille, and seven thousand marching market women shattering a thousand years of absolute royal rule.',
  },
  l3_napoleon_bonaparte: {
    hookSub:
      'Press Play to enter Notre-Dame Cathedral, weigh the double-edged Code Civil, face Goya’s firing squads in Spain, and trace the frozen 1812 retreat from Moscow.',
  },
  l4_revolution_abroad_reform_home: {
    hookSub:
      'Press Play to explore Delacroix’s 1830 Paris barricade, Kilburn’s rare 1848 Kennington Chartist photo, and why 1832 wrote “male person” into British law.',
  },
  l5_petitions_to_deeds_not_words: {
    hookSub:
      'Press Play to explore Women’s Sunday in Hyde Park, hear cotton-mill worker Annie Kenney disrupt ministers, and witness Black Friday outside Parliament in 1910.',
  },
  l6_militancy_martyrdom_backlash: {
    hookSub:
      'Press Play to examine a 1911 Manchester census boycott, weigh the notorious Cat and Mouse poster, and test clues left after Epsom Derby 1913.',
  },
  l7_war_1918_and_equal_vote: {
    hookSub:
      'Press Play to visit WWI munitions floors with the “Canary Girls”, examine the 1918 Act’s title page, and trace the final ten-year climb to July 1928.',
  },
};

const GRAPHIC_FIXES = {
  l5_petitions_to_deeds_not_words: {
    2: {
      num: '500,000',
    },
  },
  l7_war_1918_and_equal_vote: {
    0: {
      num: '900,000+',
    },
  },
};

const BEAT_VISUAL_FIXES = {
  l1_fall_of_old_regime: {
    1: {
      caption: 'Third Estate commoner snapping iron wrist chains beside scattered muskets and sword, 1789.',
      scale: 1.72,
      originX: 68,
      originY: 66,
    },
    2: {
      image: '/images/age_of_revolutions/maps/aor_map_l1_fall_of_old_regime_1789.svg',
      caption: 'Map of 1789 France linking northern wheat hailstorms, Versailles, Paris, and rural unrest.',
      sourceTag: 'FRANCE · 1788–1789',
      sourceMeta: 'Debt, hailstorms & Estates deadlock',
      scale: 1.0,
      driftScale: 1.06,
      originX: 50,
      originY: 50,
    },
    3: {
      scale: 1.48,
      originX: 50,
      originY: 46,
    },
    4: {
      scale: 1.38,
      originX: 46,
      originY: 48,
    },
    5: {
      scale: 1.45,
      originX: 50,
      originY: 36,
    },
    6: {
      scale: 1.35,
      originX: 52,
      originY: 48,
    },
    7: {
      dropMid: true,
      image: '/images/age_of_revolutions/museum_01_tricolour_plate_carnavalet.jpg',
      caption: 'Revolutionary French ceramic plate bearing the blue-white-red tricolour cockade (Musée Carnavalet, CC0).',
      sourceTag: 'PARIS · CITIZEN SYMBOLS',
      sourceMeta: 'King guarded at the Tuileries',
      scale: 1.25,
      originX: 50,
      originY: 50,
    },
  },
  l2_liberty_equality_or_terror: {
    1: {
      scale: 1.55,
      originX: 25,
      originY: 54,
    },
    2: {
      scale: 1.25,
      originX: 48,
      originY: 48,
    },
    3: {
      image: '/images/age_of_revolutions/maps/aor_map_l2_terror_and_haiti_1791_1794.svg',
      caption: 'Map showing France’s eastern war borders, the Vendée revolt, Paris, and Saint-Domingue across the Atlantic.',
      sourceTag: '1793 · WAR & REVOLT',
      sourceMeta: 'External invasion + Vendée civil war',
      scale: 1.0,
      driftScale: 1.06,
      originX: 50,
      originY: 50,
    },
    4: {
      scale: 1.32,
      originX: 44,
      originY: 44,
    },
    5: {
      image: '/images/age_of_revolutions/museum_03_decimal_watch_cnam.jpg',
      caption: 'French Revolutionary decimal pocket watch marking ten-hour days and ten-day weeks (CnAM, CC BY-SA 3.0 fr).',
      sourceTag: '1793–1794 · PURGES',
      sourceMeta: '17,000 executed before Thermidor',
      scale: 1.24,
      originX: 50,
      originY: 52,
    },
    6: {
      caption: 'Official decree of 4 February 1794 abolishing slavery across all French colonies (Public Domain).',
      scale: 1.32,
      originX: 50,
      originY: 46,
    },
    7: {
      image: '/images/ks3_fbe/fbe_l6_banner_san_domingo_battle.jpg',
      caption: 'Armed revolutionary fighters in Saint-Domingue defending freedom against European invasion (Public Domain).',
      sourceTag: 'SAINT-DOMINGUE · 1791–1794',
      sourceMeta: 'Caribbean revolt forced Paris abolition',
      scale: 1.26,
      originX: 58,
      originY: 52,
    },
  },
  l3_napoleon_bonaparte: {
    1: {
      scale: 1.75,
      originX: 56,
      originY: 42,
    },
    2: {
      scale: 1.3,
      originX: 50,
      originY: 46,
      midImage: '/images/ks3_fbe/fbe_l6_card_saint_domingue_1802.jpg',
      midSourceTag: 'SAINT-DOMINGUE · 1802',
      midSourceMeta: 'Haitians defeated slavery rollback',
      midCaption: '1802 engraving showing French forces sent to Saint-Domingue and driven out by Haitian fighters (Public Domain).',
    },
    3: {
      scale: 1.38,
      originX: 48,
      originY: 54,
    },
    4: {
      scale: 1.48,
      originX: 38,
      originY: 50,
    },
    5: {
      scale: 1.35,
      originX: 50,
      originY: 42,
    },
    6: {
      scale: 1.38,
      originX: 50,
      originY: 52,
    },
    7: {
      image: '/images/age_of_revolutions/maps/aor_map_l3_napoleon_europe_1799_1815.svg',
      caption: 'Map of Napoleon’s Continental Empire from Trafalgar and Madrid to Moscow and Waterloo (1799–1815).',
      sourceTag: 'POST-1815 · EUROPE RESHAPED',
      sourceMeta: 'Code Civil outlived imperial defeat',
      scale: 1.0,
      driftScale: 1.06,
      originX: 50,
      originY: 50,
    },
  },
  l4_revolution_abroad_reform_home: {
    1: {
      scale: 1.65,
      originX: 28,
      originY: 46,
    },
    2: {
      scale: 1.42,
      originX: 50,
      originY: 46,
    },
    3: {
      image: '/images/industrialisation_and_empire/museum_05_reform_bill_medal_1832_met.jpg',
      caption: 'Bronze 1832 Reform Act commemorative medal inscribed “REFORM” beside Grey and Russell (Met, CC0).',
      sourceTag: '1832 · GREAT REFORM ACT',
      sourceMeta: 'Won over middle-class men only',
      scale: 1.25,
      originX: 50,
      originY: 50,
    },
    4: {
      scale: 1.32,
      originX: 50,
      originY: 48,
    },
    5: {
      caption: 'Pencil study of Parisian citizens clashing with royal soldiers at a 1848 street barricade (Public Domain).',
      scale: 1.38,
      originX: 48,
      originY: 50,
    },
    6: {
      image: '/images/age_of_revolutions/maps/aor_map_l4_reform_and_1848_europe.svg',
      caption: 'Map contrasting British reform flashpoints with 1830 and 1848 uprisings in Paris, Vienna, and Berlin.',
      sourceTag: 'RIGID STATES · 1848',
      sourceMeta: '50+ states shaken without vote valves',
      scale: 1.0,
      driftScale: 1.06,
      originX: 50,
      originY: 50,
    },
    7: {
      image: '/images/aqa_power_people/l11_b2_anti_corn_law_league_1846.jpg',
      caption: 'Packed 1846 Anti-Corn Law League meeting at Exeter Hall demanding cheaper bread tariffs (Public Domain).',
      sourceTag: '1846–1884 · REFORM PATH',
      sourceMeta: 'Cheaper bread + wider male votes',
      scale: 1.28,
      originX: 50,
      originY: 48,
      midImage: '/images/aqa_power_people/l09_b5_second_reform_1867.jpg',
      midSourceTag: '1867 & 1884 · MALE VOTES',
      midSourceMeta: 'Women still locked out until 1918',
      midCaption: '1867 Punch cartoon celebrating Disraeli winning Parliament’s Second Reform Act (Public Domain).',
    },
  },
  l5_petitions_to_deeds_not_words: {
    0: {
      caption: 'Emmeline Pankhurst and WSPU leaders carrying sashes on Women’s Sunday in Hyde Park, 21 June 1908 (Public Domain).',
      scale: 1,
      originX: 50,
      originY: 44,
    },
    1: {
      image: '/images/age_of_revolutions/maps/aor_map_l5_suffrage_campaigns_britain_1866_1910.svg',
      caption: 'Map of Britain and Ireland’s suffrage networks across Edinburgh, Belfast, Manchester, Bristol, and London.',
      sourceTag: '1866–1897 · PATIENT ROOTS',
      sourceMeta: 'Mill’s 1,499 petition & Becker clubs',
      scale: 1.0,
      driftScale: 1.06,
      originX: 50,
      originY: 50,
    },
    2: {
      image: '/images/aqa_power_people/l13_banner_wspu_banners_1910.jpg',
      caption: 'WSPU campaigners inside their banner studio beside a pennant reading “Deeds Not Words” (Public Domain).',
      sourceTag: '1897 VS 1903 · TACTICAL SPLIT',
      sourceMeta: 'NUWSS lobbying vs WSPU militancy',
      scale: 1.32,
      originX: 60,
      originY: 44,
    },
    3: {
      scale: 1.38,
      originX: 46,
      originY: 42,
    },
    4: {
      scale: 1.48,
      originX: 50,
      originY: 48,
    },
    5: {
      image: '/images/age_of_revolutions/museum_04_pank_a_squith_game_phm.jpg',
      caption: '1909 Pank-a-Squith board game pitting suffragette pieces against Prime Minister Asquith (PHM, CC BY 2.0).',
      sourceTag: '1908–1910 · TRUCE BROKEN',
      sourceMeta: 'Asquith shelved the Conciliation Bill',
      scale: 1.25,
      originX: 50,
      originY: 50,
    },
    6: {
      scale: 1.38,
      originX: 50,
      originY: 50,
    },
    7: {
      image: '/images/aqa_power_people/l13_b2_kensington_wspu_shop.jpg',
      caption: 'WSPU women outside a London shop wearing “Votes for Women — Victory Through Prison” boards (Public Domain).',
      sourceTag: '1910 RUPTURE · PROPERTY NEXT',
      sourceMeta: 'Fawcett stayed lawful; WSPU escalated',
      scale: 1.28,
      originX: 50,
      originY: 50,
    },
  },
  l6_militancy_martyrdom_backlash: {
    0: {
      caption: '1914 WSPU poster showing a striped ginger cat holding a limp suffragette over the Cat and Mouse Act (Public Domain).',
      scale: 1,
      originX: 50,
      originY: 44,
    },
    1: {
      caption: 'Suffragettes gathered overnight on a Manchester staircase to evade the April 1911 national census (CC BY-SA 3.0).',
      sourceTag: '2 APRIL 1911 · CENSUS BOYCOTT',
      sourceMeta: 'Hiding overnight to refuse the count',
      scale: 1.32,
      originX: 50,
      originY: 44,
    },
    2: {
      scale: 1.28,
      originX: 52,
      originY: 44,
      midImage: '/images/aqa_power_people/l13_s2_wspu_hunger_medal.jpg',
      midSourceTag: 'HUNGER STRIKE · 1912',
      midSourceMeta: 'Helen MacRae medal: “Fed by Force”',
      midCaption: 'WSPU Hunger Strike Medal for Valour awarded to Helen MacRae, engraved “Fed by Force 1912” (Public Domain).',
    },
    3: {
      image: '/images/age_of_revolutions/museum_05_holloway_brooch_1912.jpg',
      caption: 'Silver WSPU Holloway Portcullis Brooch with purple, white, and green ribbon for jailed suffragettes (CC BY 4.0).',
      sourceTag: 'APRIL 1913 · CAT & MOUSE ACT',
      sourceMeta: 'Freed to recover, then rearrested',
      scale: 1.24,
      originX: 50,
      originY: 50,
    },
    4: {
      scale: 1.4,
      originX: 46,
      originY: 56,
    },
    5: {
      caption: 'Six thousand women dressed in white walking behind Emily Davison’s coffin in London, 14 June 1913 (Public Domain).',
      scale: 1.32,
      originX: 50,
      originY: 48,
    },
    6: {
      scale: 1.32,
      originX: 50,
      originY: 50,
    },
    7: {
      image: '/images/age_of_revolutions/museum_06_votes_for_women_penny_bm.jpg',
      caption: '1903 Edward VII copper penny stamped “VOTES FOR WOMEN” by suffragette campaigners (British Museum, Public Domain).',
      sourceTag: '1914 IMPASSE · BILLS LOST',
      sourceMeta: 'Publicity high, yet zero votes won',
      scale: 1.24,
      originX: 50,
      originY: 50,
      midImage: '/images/age_of_revolutions/maps/aor_map_l6_militancy_1909_1914.svg',
      midSourceTag: 'NATIONWIDE CAMPAIGN · 1909–1914',
      midSourceMeta: 'Holloway, Walton Gaol, Epsom & Manchester',
      midCaption: 'Map tracing militancy and resistance from Holloway and Epsom to Walton Gaol and Manchester (1909–1914).',
    },
  },
  l7_war_1918_and_equal_vote: {
    1: {
      scale: 1.62,
      originX: 46,
      originY: 46,
    },
    2: {
      caption: '1918 title page of J. Renwick Seager’s annotated edition of the Representation of the People Act (Public Domain).',
      scale: 1.38,
      originX: 50,
      originY: 44,
    },
    3: {
      image: '/images/age_of_revolutions/maps/aor_map_l7_war_1918_equal_vote_1928.svg',
      caption: 'Map linking Gretna munitions, Sylvia Pankhurst’s East London, Dublin, Plymouth, and Westminster (1914–1928).',
      sourceTag: '1918 BIAS · AGE 30 RULE',
      sourceMeta: '8.4m aged 30+; young workers barred',
      scale: 1.0,
      driftScale: 1.06,
      originX: 50,
      originY: 50,
    },
    4: {
      scale: 1.35,
      originX: 54,
      originY: 48,
    },
    5: {
      caption: 'Dame Millicent Fawcett, Miss Fawcett, Agnes Garrett, and Ray Strachey after Royal Assent, 2 July 1928 (Public Domain).',
      scale: 1.32,
      originX: 50,
      originY: 48,
    },
    6: {
      caption: 'Officers and members of NUSEC standing outside Parliament after Royal Assent, 2 July 1928 (Public Domain).',
      scale: 1.32,
      originX: 50,
      originY: 48,
    },
    7: {
      image: '/images/age_of_revolutions/maps/aor_era_atlas_revolutions_1789_1928.svg',
      caption: 'Unit overview map connecting Paris and Saint-Domingue to European 1848 revolts and Britain’s 1928 Equal Vote.',
      sourceTag: '1789–1928 · EQUAL CITIZENS',
      sourceMeta: 'Fawcett watched; Pankhurst died earlier',
      scale: 1.0,
      driftScale: 1.06,
      originX: 50,
      originY: 50,
    },
  },
};

const BEATS_BY_LESSON = {
  l1_fall_of_old_regime: [
    'France, 1789. In a tense spring etching, a commoner snaps iron wrist chains as a priest and nobleman recoil. Why did France explode into revolution?',
    'Under the Ancien Régime, 98 per cent of French people belonged to the Third Estate. <short pause> They paid royal salt taxes, church tithes, and noble dues while rich estates dodged direct tax.',
    'Costly French wars in America nearly bankrupted King Louis XVI. Then 1788 hailstorms ruined wheat harvests. <short pause> By spring 1789, a Paris worker spent 80 per cent of his wage on bread alone.',
    'At the May 1789 Estates-General, each order held one block vote. Clergy and nobles could outvote commoners two to one. <short pause> Locked out, deputies swore the Tennis Court Oath on 20 June for a constitution.',
    'Louis XVI ringed Paris with troops. On 14 July 1789, angry crowds stormed the Bastille fortress for gunpowder. <short pause> Soon rural peasants rose in the Great Fear, burning noble tax lists nationwide.',
    'On 26 August 1789, the National Assembly issued the Declaration of the Rights of Man. <short pause> It declared men free and equal in law. Yet it shut women and enslaved colonial workers outside.',
    'Still hungry in October, 7,000 Paris market women marched twelve miles in rain hauling brass cannons to Versailles. <short pause> On 5 October, they forced the king and queen back to Paris.',
    'Tricolour cockades soon painted plates and coats across Paris. <short pause> Trapped inside the Tuileries Palace under crowd watch, Louis XVI could no longer govern by royal command alone.',
    'Weigh those five electric months of 1789 together. Unfair taxes and royal debt primed the powder keg. <short pause> Harvest famine and Paris street power then shattered absolute monarchy.',
    'By late 1789, France’s old order lay broken forever. <short pause> Next, we see how foreign war and royal flight pushed this movement toward the guillotine and colonial abolition.',
  ],
  l2_liberty_equality_or_terror: [
    'Paris, January 1793. Soldiers ring a wooden scaffold as former King Louis XVI mounts the guillotine. Why did the French Revolution turn radical and violent?',
    'Trust had snapped eighteen months earlier in June 1791. <short pause> Louis XVI fled Paris in disguise before guards caught him at Varennes. By April 1792, war broke out with Austria and Prussia.',
    'In August 1792, armed Paris workers called sans-culottes stormed the Tuileries Palace. <short pause> Named for wearing long wool trousers instead of silk breeches, they forced lawmakers to declare a Republic. Louis died on 21 January 1793.',
    'Britain, Spain, and Austria closed on France’s borders, while Vendée rebels fought a civil war. <short pause> Maximilien Robespierre’s Committee capped bread prices, passed the Suspects Law, and sent over 17,000 people to the guillotine.',
    'In July 1793, Charlotte Corday stabbed radical writer Jean-Paul Marat in his bath. <short pause> Artist Jacques-Louis David smoothed Marat’s scarred skin and painted him like a calm martyr, fuelling fierce revenge.',
    'Terror even killed Olympe de Gouges for backing women’s equal rights. <short pause> Time shifted onto ten-hour decimal watches before fearful deputies guillotined Robespierre himself in July 1794.',
    'Yet inside that harsh winter, Paris passed a bold freedom law. <short pause> On 4 February 1794, the Convention heard freed veteran Jean-Baptiste Belley and banned slavery across every French colony.',
    'Black armies led by Toussaint Louverture had broken Saint-Domingue planter rule. <short pause> Their wins forced Paris to declare enslaved people free and equal citizens under the French flag.',
    'Weigh those turbulent years from 1791 to 1794. Royal flight and foreign war convinced Jacobin leaders that survival demanded terror. <short pause> Yet Black resistance drove France far past 1789’s promises.',
    'Robespierre’s fall in July 1794 left France tired and deeply split. <short pause> Next, General Napoleon Bonaparte promised order while rolling back both wives’ rights and Caribbean freedom.',
  ],
  l3_napoleon_bonaparte: [
    'Paris, December 1804. Inside Notre-Dame Cathedral, a former general raises a golden crown. Was Napoleon heir to the French Revolution, or a new tyrant?',
    'Napoleon had overthrown the weak Directory in a 1799 military coup. <short pause> Controlling public votes, he crowned himself Emperor in 1804. Painter Jacques-Louis David turned that power grab into dazzling imperial theatre.',
    'His 1804 Code Civil kept male equal rights, merit jobs, and religious freedom. <short pause> Yet it forced wives to obey husbands. Worse, in May 1802 Napoleon sent troops to restore colonial slavery until Haitians defeated them.',
    'On land, Napoleon beat Austria and Prussia. Yet Admiral Nelson’s October 1805 triumph at Trafalgar locked Britain’s grip on the seas. <short pause> Blocked at sea, Napoleon ordered Europe to boycott British trade.',
    'When Spain resisted that Continental System, Napoleon invaded in 1808. <short pause> Francisco Goya painted faceless French firing squads in Madrid on 3 May. Years of Spanish guerrilla ambushes bled French armies dry.',
    'In June 1812, Napoleon led over 600,000 soldiers east into Russia. <short pause> Russians burned crops and abandoned Moscow. Starvation and freezing winter destroyed over 500,000 Grande Armée troops on the retreat.',
    'Exiled to Elba in 1814, Napoleon escaped for his Hundred Days gamble in March 1815. <short pause> On 18 June 1815 at Waterloo, Wellington’s squares and Blücher’s Prussians smashed his army.',
    'Exiled to distant Saint Helena until 1821, Napoleon never ruled Europe again. <short pause> Yet returning kings could not erase his printed Code Civil or citizens’ demand for equal courts.',
    'Weigh both sides of Napoleon’s rule from 1799 to 1815. He spread male legal rights, merit schools, and religious tolerance. <short pause> At the same time, he crushed free votes, colonial freedom, and peace.',
    'Goya’s bleak scenes remind us ordinary people paid the price of imperial war. <short pause> After 1815, restored kings ruled tightly until citizens took to street barricades once again.',
  ],
  l4_revolution_abroad_reform_home: [
    'Paris, July 1830. Armed crowds climb torn cobbles behind a Tricolour flag. Why did barricades shake Europe while Britain chose cautious reform?',
    'In Delacroix’s famous painting, a top-hatted shopkeeper fights beside a factory worker. <short pause> When King Charles X shut free newspapers in July 1830, three days of street fighting drove him into exile.',
    'Britain also faced sharp unrest. At Peterloo in August 1819, cavalry charged 60,000 peaceful Manchester reformers, killing eighteen including women. <short pause> After Bristol burned in 1831, worried British MPs offered compromise.',
    'The 1832 Great Reform Act ended rotten seats and gave votes to rich middle-class men. <short pause> Yet despite Mary Wollstonecraft’s 1792 rights book, MPs wrote “male person” straight into voting law.',
    'Shut out of 1832, working families built Chartism around six voting demands. <short pause> Over a hundred Female Political Unions backed them. On 10 April 1848, Kilburn photographed peaceful Chartists at Kennington Common.',
    'Across Europe that same spring, anger boiled into gunfire. <short pause> In 1848, Paris workers and students raised street barricades again, sparking revolts across more than fifty European states.',
    'Kings in Vienna, Berlin, and Paris banned free presses and blocked elected chambers. <short pause> With no lawful valve left, hunger sparked Europe’s 1848 Springtime of Peoples before troops crushed it.',
    'Britain’s leaders read that continental warning. MPs cut Corn Law bread taxes in 1846. <short pause> Then the 1867 and 1884 Reform Acts added town and farm men, still barring women.',
    'Compare Europe’s barricades with Britain’s reform acts. Rigid European kings sparked 1830 and 1848 by yielding nothing. <short pause> Britain survived calmly by granting gradual male reforms while keeping half the country out.',
    'Gradual acts kept peace at home without bringing equal rights. <short pause> Next, we see how polite petitions after 1866 finally snapped into “Deeds, not words.”',
  ],
  l5_petitions_to_deeds_not_words: [
    'Hyde Park, 21 June 1908. Nearly 500,000 Britons rally beneath purple, white, and green sashes. Why did Votes for Women split into two camps?',
    'The wait began in 1866, when John Stuart Mill brought 1,499 women’s names to Parliament. <short pause> Lydia Becker won local town and school votes, yet MPs barred women in 1867 and 1884.',
    'In 1897, Millicent Fawcett united lawful Suffragists in the NUWSS, winning over 50,000 backers. <short pause> Tired of delay, Emmeline Pankhurst launched the militant WSPU in Manchester in 1903, crying “Deeds, not words.”',
    'Lancashire mill worker Annie Kenney had entered cotton mills aged ten. <short pause> In October 1905, she and Christabel Pankhurst heckled Sir Edward Grey and chose prison over fines, seizing front-page news.',
    'Before turning to arson, the WSPU still trusted giant peaceful spectacle. <short pause> Their 1908 Women’s Sunday drew 500,000 people across twenty stages, while Indian princess Sophia Duleep Singh cried “No vote, no tax!”',
    'Yet Prime Minister Herbert Asquith scoffed at giant picnics. <short pause> Campaigners paused protests in 1910 to back a compromise Conciliation Bill, only for Asquith to shelve it and break trust.',
    'Outrage boiled over on Black Friday, 18 November 1910. <short pause> Outside Parliament, police and hostile men battered 300 peaceful women marchers for six brutal hours.',
    'Black Friday shattered militant faith in polite lobbying. <short pause> While Fawcett’s NUWSS stayed strictly lawful, Pankhurst’s followers prepared to strike windows and state property next.',
    'Review those forty-four years from 1866 to 1910. Suffragists and Suffragettes shared the exact same goal. <short pause> They split because Parliament blocked calm bills and met peaceful women with batons.',
    'By late 1910, patience had snapped across militant ranks. <short pause> Next, we weigh whether hunger strikes, arson, and the 1913 Epsom Derby tragedy helped or harmed their cause.',
  ],
  l6_militancy_martyrdom_backlash: [
    'London, 1914. A fierce green WSPU poster showed a ginger tomcat gripping a limp suffragette. Did militancy help or harm the vote?',
    'Early WSPU protest blended wit with bold civil defiance. <short pause> In April 1911, thousands boycotted the census, hiding overnight in Manchester houses. Martial arts teacher Edith Garrud also trained thirty women bodyguards.',
    'As Punch joked about jiu-jitsu flips, jailed suffragettes went on hunger strike and met forced feeding tubes. <short pause> Aristocrat Constance Lytton posed as seamstress “Jane Warton”. Guards force-fed her without checks, proving harsh class bias.',
    'In April 1913, ministers passed the Cat and Mouse Act to let starving women recover before rearrest. <short pause> Silver Holloway prison brooches honoured jailed women while cat posters shamed Liberal ministers.',
    'Two months later, on 4 June 1913, Emily Wilding Davison stepped before King George V’s horse Anmer at Epsom Derby. <short pause> She died four days later. Yet an unused return train ticket leaves debate today.',
    'On 14 June 1913, 6,000 women marched quietly in crisp white behind Davison’s coffin through London. <short pause> Their calm dignity moved huge watching crowds across the capital.',
    'Yet militant violence carried a heavy political price. <short pause> As WSPU squads burned empty huts, smashed shop glass, and slashed gallery art, Anti-Suffrage posters warned men that chaos threatened homes.',
    'Suffragettes even stamped copper pennies with “Votes for Women”. <short pause> Militancy kept the issue in daily news. Yet arson cost swing MPs and sank every bill in 1912 and 1913.',
    'Weigh both sides of militancy between 1909 and 1914. Clever protests and prison bravery shamed state cruelty. <short pause> Yet violent property attacks gave hostile MPs easy excuses to vote no.',
    'By July 1914, Britain stood deadlocked with zero women’s votes won. <short pause> Next, world war reshaped factories, soldiers’ voting rules, and the final climb to 1918 and 1928.',
  ],
  l7_war_1918_and_equal_vote: [
    'Britain, 1917. Lines of women lift heavy artillery shells under factory lamps. Why did 1918 grant partial votes before 1928 brought full equality?',
    'In August 1914, both NUWSS and WSPU called a wartime truce. <short pause> Over 900,000 women built shells, drove trams, and ran farms. Toxic TNT stained munitions workers yellow as “Canary Girls” on half men’s pay.',
    'War work mattered, yet modern historians stress a hidden legal trigger. <short pause> Parliament had to pass a 1918 Reform Bill so soldiers abroad kept their votes. Meanwhile, 1917 Russian unrest alarmed MPs.',
    'Passed on 6 February 1918, the Representation of the People Act gave votes to 8.4 million women. <short pause> Yet it barred young Canary Girls by setting women’s age at thirty with property rules.',
    'Ministers feared women in their twenties would outnumber war-depleted men. <short pause> Still, Millicent Fawcett hailed 1918 as winning a “fifty-year siege” built on mass marches since 1866.',
    'After 1918, women fought on inside Parliament too. <short pause> Countess Constance Markievicz won in 1918 but stayed away. Nancy Astor took her seat in December 1919, while NUSEC fought the age-thirty wall.',
    'Seeing women voters bring calm social bills, Stanley Baldwin passed the Equal Franchise Act on 2 July 1928. <short pause> It ended property rules and added 5.2 million more women aged twenty-one.',
    'Eighty-one-year-old Millicent Fawcett watched from the Lords gallery, eighteen days after Emmeline Pankhurst died. <short pause> After 139 years since 1789, equal adult voting stretched across Britain.',
    'Trace that long arc from 1789 to 1928. French streets, Haitian fighters, Chartists, and suffrage campaigns each broke old bars. <short pause> Yet MPs yielded slowly, delaying full adult equality for a century.',
    'Every democratic barrier fell because ordinary people refused silence. <short pause> You now hold the full story linking revolution abroad, gradual reform, and equal votes at twenty-one.',
  ],
};

function applyAgeOfRevolutionsPhonetics(raw) {
  let t = String(raw || '');

  // Preserve pause tags cleanly
  t = t.replace(/<short pause>/gi, ' @@SHORTPAUSE@@ ');

  // Monarchs, French Louis & Roman numerals
  t = t
    .replace(/\bLouis XVI(['’]s)?\b/g, (_, s) => `Loo-ee the Sixteenth${s || ''}`)
    .replace(/(?<!Jacques-)\bLouis\b/g, 'Loo-ee')
    .replace(/\bCharles X(['’]s)?\b/g, (_, s) => `Charles the Tenth${s || ''}`)
    .replace(/\bGeorge V(['’]s)?\b/g, (_, s) => `George the Fifth${s || ''}`)
    .replace(/\bPope Pius VII(['’]s)?\b/g, (_, s) => `Pope Pius the Seventh${s || ''}`)
    .replace(/\bWilliam IV(['’]s)?\b/g, (_, s) => `William the Fourth${s || ''}`);

  // British spoken ordinal dates (e.g. "20 June 1789" -> "the twentieth of June 1789")
  t = expandBritishDatesForSpeech(t);

  // Clean year spans & concise numbers
  t = t
    .replace(/\b1791\s+to\s+1794\b/g, 'seventeen ninety-one to seventeen ninety-four')
    .replace(/\b1788\s+hailstorms\b/g, 'seventeen eighty-eight hailstorms')
    .replace(/\b98\s+per\s+cent\b/gi, 'ninety-eight per cent')
    .replace(/\b80\s+per\s+cent\b/gi, 'eighty per cent')
    .replace(/\b8\.4\s+million\b/gi, 'eight point four million')
    .replace(/\b5\.2\s+million\b/gi, 'five point two million')
    .replace(/\b600,000\b/g, 'six hundred thousand')
    .replace(/\b500,000\b/g, 'five hundred thousand')
    .replace(/\b900,000\b/g, 'nine hundred thousand')
    .replace(/\b60,000\b/g, 'sixty thousand')
    .replace(/\b50,000\b/g, 'fifty thousand')
    .replace(/\b17,000\b/g, 'seventeen thousand')
    .replace(/\b7,000\b/g, 'seven thousand')
    .replace(/\b6,000\b/g, 'six thousand')
    .replace(/\b1,499\b/g, 'one thousand four hundred and ninety-nine')
    .replace(/\b300\b/g, 'three hundred')
    .replace(/\b139\s+years\b/g, 'one hundred and thirty-nine years');

  const pairs = [
    // Acronyms & British abbreviations
    [/\bWWI\b/g, 'World War One'],
    [/\bNUWSS\b/g, 'N U W S S'],
    [/\bWSPU\b/g, 'W S P U'],
    [/\bNUSEC\b/g, 'N U S E C'],
    [/\bMPs\b/g, 'M Ps'],
    [/\bMP\b/g, 'M P'],
    [/\bTNT\b/g, 'T N T'],

    // French, Caribbean, German & British historical names/terms
    [/\bAncien Régime\b/g, 'Ahn-syen Ray-zheem'],
    [/\bBastille\b/g, 'Bas-teel'],
    [/\bVersailles\b/g, 'Vair-sye'],
    [/\bTuileries\b/g, 'Twee-ler-ee'],
    [/\bVarennes\b/g, 'Va-ren'],
    [/\bsans-culottes\b/gi, 'sahn-kyoo-lot'],
    [/\bVendée\b/g, 'Vahn-day'],
    [/\bMaximilien Robespierre(['’]s)?\b/g, (_, s) => `Mak-see-mee-lyen Robes-pyair${s || ''}`],
    [/\bRobespierre(['’]s)?\b/g, (_, s) => `Robes-pyair${s || ''}`],
    [/\bJean-Paul Marat(['’]s)?\b/g, (_, s) => `Zhahn-Paul Ma-rah${s || ''}`],
    [/\bMarat(['’]s)?\b/g, (_, s) => `Ma-rah${s || ''}`],
    [/\bJacques-Louis David\b/g, 'Zhak-Loo-ee Da-veed'],
    [/\bOlympe de Gouges\b/g, 'Oh-lamp duh Goozh'],
    [/\bSaint-Domingue\b/g, 'San Do-mang'],
    [/\bToussaint Louverture(['’]s)?\b/g, (_, s) => `Too-san Loo-vair-tyoor${s || ''}`],
    [/\bJean-Baptiste Belley\b/g, 'Zhahn-Ba-teest Beh-lay'],
    [/\bCode Civil\b/g, 'Kode See-veel'],
    [/\bNotre-Dame\b/g, 'Not-ruh Dahm'],
    [/\bmilitary coup\b/gi, 'military koo'],
    [/\bGrande Armée\b/g, 'Grahnd Ar-may'],
    [/\bBlücher(['’]s)?\b/g, (_, s) => `Bloo-kher${s || ''}`],
    [/\bDelacroix(['’]s)?\b/g, (_, s) => `Del-ah-krwah${s || ''}`],
    [/\bWollstonecraft(['’]s)?\b/g, (_, s) => `Wool-stun-kraft${s || ''}`],
    [/\bAsquith(['’]s)?\b/g, (_, s) => `As-kwith${s || ''}`],
    [/\bSophia Duleep Singh\b/g, 'So-fee-ah Doo-leep Sing'],
    [/\bConstance Lytton\b/g, 'Constance Lit-ton'],
    [/\bMarkievicz\b/g, 'Mar-kyev-ich'],
    [/\bjiu-jitsu\b/gi, 'joo-jit-soo'],
    [/\bGarrud\b/g, 'Ga-rud'],
    [/\bAnmer\b/g, 'An-mur'],
  ];

  for (const [re, rep] of pairs) {
    t = t.replace(re, rep);
  }

  t = t.replace(/\s*@@SHORTPAUSE@@\s*/g, ' <short pause> ').replace(/\s{2,}/g, ' ').trim();
  return t;
}

function countSyllables(word) {
  const w = String(word || '').toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return 0;
  if (w.length <= 3) return 1;
  const cleaned = w
    .replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '')
    .replace(/^y/, '');
  const m = cleaned.match(/[aeiouy]{1,2}/g);
  return Math.max(1, m ? m.length : 1);
}

function measureReadability(text) {
  const clean = String(text || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[—–]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const sentenceWords = (s) => (s.match(/[A-Za-z0-9][A-Za-z0-9'’-]*/g) || []);
  const sents = clean
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => sentenceWords(s).length >= 2);
  const words = clean.match(/[A-Za-z][A-Za-z'’-]*/g) || [];
  let syls = 0;
  for (const w of words) syls += countSyllables(w);
  const wps = words.length / Math.max(1, sents.length);
  const spw = syls / Math.max(1, words.length);
  const fkGrade = 0.39 * wps + 11.8 * spw - 15.59;
  const maxSentWords = sents.reduce((mx, s) => Math.max(mx, sentenceWords(s).length), 0);
  return {
    words: words.length,
    sents: sents.length,
    avgWps: Number(wps.toFixed(1)),
    maxSentWords,
    readingAge: Number((fkGrade + 5).toFixed(1)),
  };
}

function main() {
  const spec = JSON.parse(fs.readFileSync(SPEC_PATH, 'utf8'));
  if (!Array.isArray(spec.lessons) || spec.lessons.length !== 7) {
    throw new Error(`Expected 7 lessons in age_of_revolutions.json, found ${spec.lessons?.length}`);
  }

  const badBeats = [];
  const deicticRe =
    /\b(zoom|drop\s+your\s+gaze|move\s+in|move\s+close|look\s+closely|look\s+at|look\s+up|look\s+left|look\s+right|look\s+back|look\s+into|pull\s+back|step\s+back|inspect|notice|watch\s+these|shown\s+here|seen\s+here|captured\s+right\s+here|standing\s+here|here\s+on\s+the|this\s+photo|this\s+poster|this\s+postcard|this\s+placard|this\s+decree|this\s+card|this\s+sheet|this\s+painting|this\s+statute|this\s+printed)\b/i;

  spec.lessons.forEach((lesson, lIdx) => {
    const lid = lesson.lessonId;
    const rewritten = BEATS_BY_LESSON[lid];
    if (!rewritten || rewritten.length !== lesson.beats.length) {
      throw new Error(`Beat mismatch for ${lid}: got ${rewritten?.length}, expected ${lesson.beats.length}`);
    }

    if (COVER_FIXES[lid] && lesson.cover) {
      lesson.cover = { ...lesson.cover, ...COVER_FIXES[lid] };
    }
    if (GRAPHIC_FIXES[lid] && Array.isArray(lesson.graphics)) {
      for (const [gIdxStr, patch] of Object.entries(GRAPHIC_FIXES[lid])) {
        const gIdx = Number(gIdxStr);
        if (lesson.graphics[gIdx]) {
          lesson.graphics[gIdx] = { ...lesson.graphics[gIdx], ...patch };
        }
      }
    }

    // Cast A (rev_female_modern_gb + rev_male_northern_gb): Part 1 (lIdx 0..3)
    // Cast B (rev_female_scottish_gb + rev_male_modern_gb): Part 2 (lIdx 4..6)
    const useCastA = lIdx <= 3;
    const femaleKey = useCastA ? 'rev_female_modern_gb' : 'rev_female_scottish_gb';
    const maleKey = useCastA ? 'rev_male_northern_gb' : 'rev_male_modern_gb';

    const vFixes = BEAT_VISUAL_FIXES[lid] || {};

    lesson.beats = lesson.beats.map((b, bIdx) => {
      const isFemale = bIdx === 0 || bIdx % 2 === 1;
      const voiceKey = isFemale ? femaleKey : maleKey;
      const speaker = isFemale ? 'Presenter A' : 'Presenter B';
      const style = HISTORYSTEP_REVISION_VOICES[voiceKey].style;
      const text = rewritten[bIdx];
      const ttsText = applyAgeOfRevolutionsPhonetics(text);

      if (deicticRe.test(text)) {
        badBeats.push(`${lid}/b${bIdx}: camera deictic -> "${text}"`);
      }
      if (/\bSource\s+[A-F]\b/i.test(text) || /\bSource\s+[A-F]\b/i.test(ttsText)) {
        badBeats.push(`${lid}/b${bIdx}: spoken Source X label`);
      }

      const nextBeat = {
        ...b,
        speaker,
        voiceKey,
        style,
        pauseBeforeSec: bIdx === 0 ? 0.12 : 0.08,
        pauseAfterSec: bIdx === lesson.beats.length - 1 ? 1.5 : 0.16,
        text,
        ttsText,
      };

      const fx = vFixes[bIdx];
      if (fx) {
        if (fx.dropMid) {
          delete nextBeat.midImage;
          delete nextBeat.midSourceTag;
          delete nextBeat.midSourceMeta;
          delete nextBeat.midCaption;
        }
        if (fx.image !== undefined) nextBeat.image = fx.image;
        if (fx.caption !== undefined) nextBeat.caption = fx.caption;
        if (fx.sourceTag !== undefined) nextBeat.sourceTag = fx.sourceTag;
        if (fx.sourceMeta !== undefined) nextBeat.sourceMeta = fx.sourceMeta;
        if (fx.scale !== undefined) nextBeat.scale = fx.scale;
        if (fx.driftScale !== undefined) nextBeat.driftScale = fx.driftScale;
        if (fx.originX !== undefined) nextBeat.originX = fx.originX;
        if (fx.originY !== undefined) nextBeat.originY = fx.originY;
        if (fx.midImage !== undefined) nextBeat.midImage = fx.midImage;
        if (fx.midSourceTag !== undefined) nextBeat.midSourceTag = fx.midSourceTag;
        if (fx.midSourceMeta !== undefined) nextBeat.midSourceMeta = fx.midSourceMeta;
        if (fx.midCaption !== undefined) nextBeat.midCaption = fx.midCaption;
      }

      return nextBeat;
    });
  });

  if (badBeats.length) {
    throw new Error(`Deictic/label violations:\n  - ${badBeats.join('\n  - ')}`);
  }

  const allText = spec.lessons.flatMap((l) => l.beats.map((b) => b.text)).join(' ');
  const stats = measureReadability(allText);
  console.log('📊 Age of Revolutions (7-Lesson KS3) Cinema Readability Stats:', stats);
  spec.lessons.forEach((l) => {
    const ls = measureReadability(l.beats.map((b) => b.text).join(' '));
    console.log(
      `  ${l.lessonId.padEnd(34)} | avgW/s: ${String(ls.avgWps).padEnd(4)} | maxSent: ${String(ls.maxSentWords).padEnd(2)} | RA: ${ls.readingAge}`,
    );
    if (ls.maxSentWords > 22) {
      badBeats.push(`${l.lessonId}: maxSentWords=${ls.maxSentWords} (>22 KS3 target)`);
    }
  });

  if (badBeats.length) {
    throw new Error(`Sentence length violations:\n  - ${badBeats.join('\n  - ')}`);
  }
  if (stats.avgWps > 13.5 || stats.maxSentWords > 22 || stats.readingAge > 13.5) {
    throw new Error(
      `KS3 Readability target failed: avgWps=${stats.avgWps} (<=13.5), maxSent=${stats.maxSentWords} (<=22), RA=${stats.readingAge} (<=13.5)`,
    );
  }

  fs.writeFileSync(SPEC_PATH, JSON.stringify(spec, null, 2) + '\n', 'utf8');
  console.log('\n✅ Saved updated 70-beat Age of Revolutions Cinema JSON (Cast A Part 1 l01-l04 & Cast B Part 2 l05-l07).');
}

main();
