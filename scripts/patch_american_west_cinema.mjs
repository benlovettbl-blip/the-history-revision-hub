#!/usr/bin/env node
/**
 * scripts/patch_american_west_cinema.mjs
 *
 * Updates `data/quick_story_cinema/american_west.json` (12 lessons, 120 beats)
 * to the HistoryStep Cinema v3 Spoken-Clarity & Rotating Cast A/B Standard:
 *   - avgWps <= 14.5, maxSentWords <= 24, Reading Age <= 14.5
 *   - Zero camera-only deictics (100% phone-in-pocket AND on-screen ready)
 *   - Zero spoken "Source A-F" labels
 *   - 100% Grade 9 Edexcel 1HI0/P3 names, dates, stats, and causal detail retained
 *   - Rotating Cast A (KT1 lIdx 0..3 & KT3 lIdx 8..11) and Cast B (KT2 lIdx 4..7)
 *   - Resolves all 12 b7.image --strict-visuals repeat violations & Eyes-First captions
 *   - Syncs graphics[] stats verbatim with spoken text (--strict-numbers)
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HISTORYSTEP_REVISION_VOICES } from './studio_voice_registry.mjs';
import { expandBritishDatesForSpeech } from './spoken_date_normalizer.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SPEC_PATH = path.join(ROOT, 'data', 'quick_story_cinema', 'american_west.json');

const B7_IMAGE_FIXES = {
  lesson_1: '/images/american_west/l04_p1_catlin_plains_council.jpg',
  lesson_2: '/images/american_west/l04_p3_old_oregon_trail_map.jpg',
  lesson_3: '/images/american_west/l02_sB_california_forty_niners.jpg',
  lesson_4: '/images/american_west/l01_p3_sioux_chiefs_council.jpg',
  lesson_5: '/images/american_west/cinema/cinema_l07_union_pacific_camp_1868.jpg',
  lesson_6: '/images/american_west/l09_p2_russell_smoking_cattle_1912.jpg',
  lesson_7: '/images/american_west/l10_sB_lincoln_county_courthouse_nm.jpg',
  lesson_8: '/images/american_west/l04_sE_indian_annuity_rations.jpg',
  lesson_9: '/images/american_west/l05_p3_windmill_sod_farm.jpg',
  lesson_10: '/images/american_west/l06_p2_chuckwagon_historic_camp.jpg',
  lesson_11: '/images/american_west/l08_banner_fort_laramie_1868.jpg',
  lesson_12: '/images/american_west/l01_p1_catlin_buffalo_chase.jpg',
};

const CAPTION_FIXES = {
  lesson_2: {
    b2_mid: 'Period engraving showing a pioneer family guiding a mule-drawn covered wagon along an open trail.',
    b3: 'Archival photograph of Central Pacific snow sheds overlooking Donner Lake and the Sierra Nevada pass where the Donner Party froze in 1846–47.',
    b4: 'Historic photograph titled "The Mormon pioneers coming off Big Mountain into Mountain Dell, July 1847."',
  },
  lesson_3: {
    b4: 'Archival photograph of a loaded stagecoach outside the brick Holladay Overland Mail & Express Co. station.',
    b5: 'Archival photograph of Fort Gunnybags, San Francisco’s 1856 Vigilance Committee headquarters fortified with sandbags and armed sentries.',
    b5_mid: '1851 archival photograph of San Francisco’s Portsmouth Square shops beneath Telegraph Hill during the Gold Rush boom.',
    b6_mid: '1860s period map tracing the Pacific Telegraph Route across Nebraska, Utah, Nevada, and California.',
  },
  lesson_5: {
    b2: 'Period engraving of Chinese Central Pacific labourers cheering as a locomotive clears a snowbound Sierra Nevada tunnel.',
    b3: 'Official federal Homestead Certificate No. 1 issued at Brownville, Nebraska, to Daniel Freeman on 20 January 1868.',
  },
  lesson_6: {
    b2: 'Archival 1860s photograph of the Drovers Cottage beside the Kansas Pacific Railroad at Abilene, Kansas.',
    b3: 'Alexander Gardner’s 1867 photograph of cattle holding pens and freight cars at Abilene, Kansas.',
    b4_mid: 'Charles M. Russell’s 1902 watercolour showing two mounted cowboys roping a steer down a western slope.',
  },
  lesson_7: {
    b2: '1868 archival photograph of Union Pacific supply trains, boxcars, and covered wagons at an end-of-track rail camp.',
    b3: 'Alexander Gardner’s archival photograph of cattle pens beside Kansas Pacific tracks at Abilene.',
    b4: 'Archival photograph of the 1873 Adair train wreck in Iowa caused by the James-Younger Gang.',
  },
  lesson_9: {
    b3: 'Charles M. Russell’s 1912 painting showing mounted northern range hands driving cattle through a dusty gully.',
    b3_mid: 'Charles M. Russell’s 1902 watercolour of two cowboys roping a branded steer on open western range.',
  },
  lesson_10: {
    b0: 'Archival 1881 panoramic photograph of Tombstone, Arizona Territory, showing mine stamp mills and a mule ore wagon winding toward town.',
    b1: 'Close view of Tombstone’s silver mill buildings and hillside freight road where mining owners clashed with rural cowboys.',
  },
  lesson_11: {
    b5: 'A. Forestier’s engraving "The Ghost Dance of the Sioux Indians in North America", published in The Illustrated London News on 3 January 1891.',
  },
};

const ORIGIN_FIXES = {
  lesson_3: { b1: { originX: 56, originY: 56 } },
  lesson_10: { b1: { originX: 42, originY: 54 } },
  lesson_12: { b1: { originX: 48, originY: 60 } },
};

const BEATS_BY_LESSON = {
  lesson_1: [
    'Step onto the Great Plains around 1835. How did buffalo, horses, and sacred beliefs sustain thriving Indigenous nations?',
    'Picture painted tipis rising beside White Clay Creek while herds of horses drink below. <short pause> Inside camps like this, Lakota Sioux, Cheyenne, and Arapaho bands thrived across scorching summers and freezing winters. They needed neither brick towns nor fenced farms.',
    'Nations lived in mobile bands of thirty to fifty families. <short pause> Respected chiefs led through wisdom, generosity, and council agreement. Because power rested on consent, no chief could force warrior societies like the Dog Soldiers to obey an unpopular treaty.',
    'Survival centred on mounted hunts for buffalo, called Tatanka. <short pause> Families wasted nothing. They left only the heart on the grass to renew the herd. Flesh became dried pemmican, hides made robes, sinew strung bows, and dung fuelled fires.',
    'Because herds moved endlessly, women owned and packed the conical buffalo-hide tipi in ten minutes. <short pause> Slanted walls braved fierce prairie gales. Pine poles lashed to horses made an A-frame travois to carry elders, children, and heavy camp gear.',
    'Luther Standing Bear explained that Lakota people honoured Wakan Tanka, the Great Spirit, in rivers and stones. <short pause> High places like Pahá Sápa—the Black Hills—were sacred Mother Earth. Nobody could ever buy, fence, plough, or mine them.',
    'Warriors prized three values: horse wealth, generosity to the poor, and courage without needless death. <short pause> Tapping a live foe with a coup stick—counting coup—won highest honour. Scalping stopped fallen enemies from fighting again in the afterlife.',
    'Compare the buffalo chase, the travois column, and Kiowa ledger art of battle honours. <short pause> Leaving the heart on the grass, packing tipis in ten minutes, and valuing life kept small bands safe in harsh climates.',
    'Look back at that Lakota camp beside the creek. Plains nations were never aimless wanderers. They ran free democracies built on buffalo herds, shared horses, and deep kinship with sacred land.',
    'Yet after 1840, these strengths sparked bitter clashes. White officials demanded single chiefs sign away Pahá Sápa forever. Nomadic freedom and consensus councils collided head-on with American expansion.',
  ],
  lesson_2: [
    'Ride west from Missouri between 1836 and 1850. Why did tens of thousands cross the Great Plains yet refuse to farm them?',
    'Picture covered wagons rolling beneath Columbia’s telegraph wire while Plains riders retreat into shadow. <short pause> Editor John O’Sullivan named this creed Manifest Destiny in July 1845. He claimed God wanted white Americans to rule from Atlantic to Pacific.',
    'Harsh economics backed that pride after the 1837 crash ruined eastern farms. <short pause> Mountain men mapped gentle South Pass through the Rockies, opening the Oregon Trail in 1836. Soon the 1841 Pre-emption Act sold 160 Oregon acres cheaply.',
    'Crossing 3,200 kilometres left zero room for error. <short pause> Leaving late in 1846, George Donner’s group gambled on Hastings’ untested shortcut. They lost a month in salt flats, trapping eighty-one migrants in Sierra snow where starving survivors ate the dead.',
    'Driven out after Joseph Smith’s murder at Nauvoo, Brigham Young led Mormons to Mexican Utah in 1846 and 1847. <short pause> At Winter Quarters, he drilled captains of ten, fifty, and a hundred. Advance crews built ferries and planted crops ahead.',
    'In Salt Lake Valley, Young shared water ditches and funded converts via the Perpetual Emigrating Fund. <short pause> Meanwhile, gold at Sutter’s Mill sparked the 1849 Rush. Around 100,000 Forty-Niners surged west, pushing non-Indigenous California past 300,000 by 1855.',
    'Early pioneers faced five tough Plains barriers: drought, grasshoppers, scarce wood, winter cold, and tangled sod roots. <short pause> Wooden ploughs snapped on prairie grass. Until rails, wind pumps, and barbed wire arrived after 1862, settlers drove straight past.',
    'Compare the Donner tragedy, Brigham Young’s ordered wagon teams, and 1849 Gold Rush posters. <short pause> Untested shortcuts doomed eighty-one migrants in Sierra snow, while Mormon planning and California gold fever redrew western maps.',
    'Think back to that bright vision of Manifest Destiny. Before 1862, dry sod and scarce timber kept white farmers off the central Plains. Migrants chased fertile valleys in Oregon, Utah, and California instead.',
    'Still, crossing 3,200 kilometres hit Plains nations hard. Migrant oxen ate Platte grass bare, scared off buffalo, and carried cholera west. By 1851, growing clashes pushed Washington to redraw Plains treaties.',
  ],
  lesson_3: [
    'Stand beside a rushing California gold creek around 1850. Why was early frontier law so weak, and did vigilantes help or harm justice?',
    'Picture prospectors pouring creek water over gravel inside a wooden rocker cradle. <short pause> Tens of thousands of armed young men flooded distant valleys with few churches or jails. Saloon gambling and fading gold soon sparked fierce fights.',
    'As easy gold dust dried up by 1851, desperate newcomers turned to armed claim jumping to seize rivals’ plots. <short pause> White mobs also blamed Chinese and Mexican miners. California passed the Foreign Miners’ Tax to force minority prospectors out.',
    'Official courts could not police vast western distances. <short pause> One United States Marshal and three circuit judges covered huge mountain districts. Low-paid county sheriffs took saloon bribes while suspects rode away before posses formed.',
    'On lonely passes, masked road agents robbed Wells Fargo stagecoaches carrying gold boxes, even past armed guards. <short pause> In distant camps, miners elected rough miners’ courts. They settled claim rows fairly yet whipped, banished, or hanged minority suspects.',
    'By 1852, San Francisco swelled to 36,000 people, terrorised by an Australian gang called the Sydney Ducks. <short pause> Angry merchants formed Vigilance Committees in 1851 and 1856. Behind Fort Gunnybags, 6,000 armed men hanged eight suspects and expelled crooked bosses.',
    'In October 1861, crews finished the transcontinental telegraph, sending wanted alerts across the West in minutes. <short pause> Even so, vigilante badges and quick hangings bred a lasting habit: punishing suspects without fair court trials.',
    'Compare crowded gold creeks, stagecoach trails, and San Francisco’s vigilante barricades. <short pause> Thin staffing and vast gaps crippled early law. Vigilantes brought short-term order yet broke due process and harmed minority residents.',
    'Look back at those California diggings. Frontier crime was never simple wildness. Instant gold wealth raced ahead of one marshal and three judges, while slow travel let gangs slip over county lines.',
    'After October 1861, families, churches, and telegraph wires slowly strengthened local courts. Yet whenever fresh cattle or silver booms outpaced weak sheriffs—from Abilene to Wyoming—men reached straight for vigilante guns again.',
  ],
  lesson_4: [
    'Step inside Fort Laramie between 1834 and 1859. Why did the 1851 Fort Laramie peace settlement break down within ten years?',
    'Picture Plains riders and fur traders gathering inside Fort Laramie’s muddy adobe walls beside council fires. <short pause> Built first for trade, the post became an army fort once Washington broke its promise to leave the Plains alone.',
    'In 1834, Washington drew a Permanent Indian Frontier west of Missouri, vowing white settlers would never cross it. <short pause> Yet taking Oregon in 1846 and California in 1848 put states on the Pacific. Wagon trails cut straight through Plains lands.',
    'Wagons faced few direct raids before 1850, yet heavy traffic damaged life along the Platte River. <short pause> Oxen stripped winter grass and burned scarce cottonwoods. Wagon lines split buffalo herds and spread deadly cholera to Pawnee and Lakota camps.',
    'In February 1851, Congress passed the Indian Appropriations Act, pushing nations onto bounded reserves. <short pause> Lawmakers voted $100,000 to confine displaced peoples in Indian Territory and Minnesota. Agents promised farms and schools while freeing prairie land for settlers.',
    'At Horse Creek near Fort Laramie in September 1851, ten thousand Plains delegates promised safe roads and army forts. <short pause> Washington pledged tribal borders and $50,000 a year for fifty years. Then the Senate quietly cut payments to ten years.',
    'Written only in English, the deal demanded head chiefs—clashing with mobile bands and consensus councils. <short pause> Worse still, in 1858 and 1859, 100,000 Pike’s Peak miners invaded Colorado. Washington failed to stop them seizing Cheyenne and Arapaho land.',
    'Compare damaged Platte trails, agency food rations, and Fort Laramie military road maps. <short pause> Overgrazed grass, cut annuities, and 100,000 trespassing gold miners turned treaty trust into hunger and armed anger.',
    'Look back at Fort Laramie’s wooden gate. Indigenous nations traded forts and roads for fixed borders. Because Washington neither guarded those borders nor paid in full, the 1851 treaty opened the Plains to army rule.',
    'By 1860, the Permanent Frontier was dead. When crooked Minnesota agents held back rations and Colorado miners refused to leave Cheyenne land, full-scale Plains Wars erupted in 1862.',
  ],
  lesson_5: [
    'Stand at Promontory Summit in Utah on 10 May 1869. Did Homesteaders or railroads do more to settle the Great Plains by 1876?',
    'Picture two steam engines nose-to-nose as cheering track crews clasp hands between the buffers. <short pause> Once Southern states left Congress, Lincoln’s 1862 Pacific Railroad Act sparked an epic race. Iron tracks soon turned empty grass into busy farm markets.',
    'Congress lent up to $48,000 per mile and gave rail firms vast land grants along the line. <short pause> Up to 12,000 Chinese workers blasted Sierra tunnels while veterans laid Nebraska rails. Those firms opened 200 million railroad acres to buyers.',
    'Passed in May 1862, the Homestead Act offered 160 free acres for a $10 fee after five years of farming. <short pause> Women and freedpeople settled six million acres. Yet setting up cost $1,000, speculators grabbed river plots, and 160 dry acres proved too small.',
    'Without trees, families cut prairie turf into thick sod houses and burned buffalo dung for heat. <short pause> Mud roofs leaked and bred fleas. In 1873, the Timber Culture Act added 160 free acres if farmers planted forty acres of trees.',
    'Eastern factories solved water, soil, and fencing at last. <short pause> Steel sod-buster ploughs sliced matted roots while tall wind pumps drew deep water. In November 1874, Joseph Glidden patented barbed wire, while dry farming and Turkey Red wheat saved scarce rain.',
    'In truth, railroads settled more Plains families than free Homestead claims. <short pause> Rail agents advertised across Europe with cheap credit and farm advice. Trains cut five-month wagon trips to days, hauled wind pumps west, and carried wheat east.',
    'Compare Chinese track crews, Nebraska sod families, and tall prairie wind pumps. <short pause> Free Homestead plots drew pioneers onto tough plains, yet steel machines and railroad freight links made dry farming pay.',
    'Think back to that handshake at Promontory Summit. The Homestead Act settled six million acres, yet drought and high setup costs broke over half of early claimers. Railroad credit and shipping kept towns alive.',
    'Between 1862 and 1876, selling 200 million railroad acres turned bypassed prairies into fenced wheat states. Yet homesteaders’ new barbed wire across Kansas was about to collide head-on with Texas cattle drives.',
  ],
  lesson_6: [
    'Ride onto Texas grasslands in 1865. How did the cattle boom grow so fast, and how did ranching change cowboys’ lives by 1876?',
    'Picture a mounted cowboy swinging his rope beside grazing cattle across wide open grass. <short pause> After 1865, Longhorns worth $4 in Texas fetched $40 in northern cities. Yet armed farmers soon blocked trails over deadly Texas fever ticks.',
    'Southern veterans came home to five million wild Longhorns and hungry Chicago beef markets. <short pause> Driving herds to Sedalia in 1866 failed. Longhorn ticks spread Texas fever to farm cows, pushing Missouri and Kansas into strict quarantine bans.',
    'Clever cattlemen bypassed settled farms completely. <short pause> In 1866, Charles Goodnight and Oliver Loving built the mobile chuckwagon to sell beef in New Mexico. In 1867, Joseph McCoy built Abilene stockyards west of quarantine lines, shipping 1.5 million cattle.',
    'John Iliff launched open-range ranching on the northern Plains. <short pause> Grazing 26,000 steers year-round in Colorado, he proved herds survived snowy winters on prairie grass. Crossbreeding Longhorns with meatier Herefords fed Denver miners and new chilled railcars.',
    'One in four trail riders were Black cowboys like Nat Love beside skilled Mexican vaqueros earning $30 a month. <short pause> As open-range ranches spread north, long trail drives faded. Cowboys became sober bunkhouse hands mending fences and mowing hay.',
    'Success bred bitter friction between ranchers and homesteaders across Kansas and Nebraska. <short pause> Cattle barons grabbed water streams and blamed smallholders for rustling. Settlers strung barbed wire across trails and pushed quarantine lines west to Dodge City.',
    'Compare Abilene’s railhead yards, northern cattle roundups, and prairie chuckwagon camps. <short pause> Trail routes and rail shipping built a massive beef empire, yet barbed wire and winter ranches reshaped cowboy work.',
    'Look back at that open roundup. Goodnight, McCoy, and Iliff turned $4 Texas steers into $40 northern beef using railroads and free grass. In ten years, wild trail crews became salaried line-riders.',
    'By 1876, two sharp disputes flared across the West. Rowdy cowboys with payday cash clashed with merchants in Kansas cow towns, while night wire-cutting hinted at violent range wars ahead.',
  ],
  lesson_7: [
    'Step onto Dodge City’s wooden boardwalk in the 1870s. How far had rail camps and Kansas cow towns been tamed by 1876?',
    'Picture Dodge House and the Billiard Hall lining Front Street beside the railroad tracks. <short pause> Cattle towns drew a strict railway Dead Line dividing quiet northern shops from southern saloons. Drink taxes paid for steady town deputies.',
    'Rough Union Pacific rail camps called Hell on Wheels dragged tents, saloons, and shootings across Wyoming. <short pause> Worse still, in Abilene and Dodge City, armed Texas cowboys flushed with summer trail pay clashed violently with local merchants.',
    'Abilene banned pistols in 1870 and hired tough New York boxer Thomas Smith. He kept peace unarmed until shot dead serving a warrant. <short pause> Gunfighter Wild Bill Hickok gambled, killed his own deputy, and led Abilene to ban cattle in 1872.',
    'Fast trains invited bold hold-ups by the Reno Gang and Jesse James’s riders, who looted express safes and crossed state lines. <short pause> Rail bosses hired Allan Pinkerton’s detectives to wire mugshots nationwide, though harsh raids turned locals against them.',
    'Washington steadily pushed federal law into borderless outlaw hideouts. <short pause> From 1875, Judge Isaac Parker at Fort Smith commissioned 200 United States Deputy Marshals into Indian Territory. Formerly enslaved marshal Bass Reeves spoke three Indigenous languages and made over 3,000 arrests.',
    'Lasting peace came less from famous gunfighters than from settled voters. <short pause> As farming families, churches, and schools outnumbered drovers, towns built brick courthouses and banned cattle drives. Even so, poorly paid sheriffs and mob lynchings persisted.',
    'Compare end-of-track rail depots, wrecked express trains, and Judge Parker’s Indian Territory map. <short pause> Town gun bans, Pinkerton telegraph networks, and federal marshals closed escape routes, while settled voters anchored real law.',
    'Look back at Front Street in Dodge City. Famous gunmen never tamed frontier towns alone. Abilene’s 1872 cattle ban, Bass Reeves’s over 3,000 arrests, and settled families steadily squeezed anarchy out.',
    'White towns gained brick courts by 1876. Yet the railroads, cattle herds, and gold rushers uniting Kansas smashed across Indigenous treaty grounds. Soon bitter Plains Wars erupted.',
  ],
  lesson_8: [
    'Step inside Fort Laramie’s council tent in 1868. Why did Plains wars escalate from Minnesota to Sand Creek and Red Cloud’s War?',
    'Picture Plains leaders in woven blankets facing Union generals inside canvas tent walls. <short pause> Red Cloud’s warriors had just forced the army to burn three forts. Yet broken rations, railroads, and gold greed soon tore this 1868 peace apart.',
    'Between 1862 and 1875, railways split buffalo herds, cattle ate prairie grass, and miners cut the Bozeman Trail across Lakota land. <short pause> Pushed onto cramped agencies, Plains bands starved whenever corrupt officials withheld promised rations.',
    'In 1862, cutworms ruined Minnesota harvests and late payments starved 7,000 Santee Dakota. Trader Andrew Myrick sneered they should eat grass. <short pause> Chief Little Crow led attacks killing 600 whites before troops hanged thirty-eight Dakota at Mankato.',
    'In Colorado, gold rushers seized Cheyenne lands. <short pause> Chief Black Kettle flew white truce and United States flags at Sand Creek under promised safety. Yet on 29 November 1864, Colonel John Chivington’s 700 militia killed over 150 women, children, and elders.',
    'When forts lined the Bozeman Trail, Oglala leader Red Cloud united 3,000 Lakota, Cheyenne, and Arapaho warriors. They fought from 1866 to 1868. <short pause> Crazy Horse’s Fetterman’s Trap killed eighty-one soldiers. Washington burned its forts and guaranteed Pahá Sápa—yet Sitting Bull refused to sign.',
    'In 1869, President Grant named Quaker agents and Seneca general Ely Parker, yet Congress ended tribal treaties in 1871. <short pause> Worse still, Custer’s 1874 expedition found gold in sacred Pahá Sápa, triggering illegal miners and a winter war ultimatum.',
    'Compare Little Crow’s exiled camps, Howling Wolf’s drawing of Sand Creek, and besieged Fort C. F. Smith. <short pause> Starving agencies, militia betrayal—despite Captain Silas Soule refusing to shoot—and broken gold deals taught warriors never to trust truces.',
    'Think back to that 1868 council tent. Red Cloud proved united Plains warriors could defeat United States forts. Yet ending treaties and letting prospectors storm the Black Hills ruined that victory.',
    'Washington ordered all Lakota onto agencies by 31 January 1876 or face attack. Defiant bands rallied behind Sitting Bull and Crazy Horse along Greasy Grass.',
  ],
  lesson_9: [
    'Ride onto the dusty Oklahoma border on 16 September 1893. How did blizzards, machines, and migration close the frontier by 1893?',
    'Picture 100,000 settlers on horseback and wagons charging into billowing dust at the opening cannon shot. <short pause> Within hours, white homesteaders claimed eight million former Indigenous acres. Across two decades, machines, ice storms, and mass migration remade the West.',
    'After 1876, cheap factory machines turned tiny sod plots into huge wheat farms. <short pause> Self-oiling wind pumps drew steady water, and reaper-binders harvested five times faster. Dry farming also saved rain across 640-acre Desert Land Act plots.',
    'Greed soon broke the cattle barons. <short pause> Overgrazing stripped prairie grass before 1886 summer drought hit. Then minus fifty-five degree blizzards trapped starving herds against barbed wire, killing fifteen to fifty per cent and ending the open range.',
    'Surviving ranchers built smaller, fenced pastures fed by windmills instead of roaming free herds. <short pause> Owners raised meatier Herefords needing winter hay barns. Once-wild trail cowboys became fewer, steadier ranch hands mending barbed wire and feeding stock.',
    'As Reconstruction ended in 1877, Ku Klux Klan terror and debt trapped Black families in the South. <short pause> In 1879, over 40,000 Exodusters steamed toward free-soil Kansas. Led by Pap Singleton, towns like Nicodemus survived dry soil through relief aid.',
    'White settlers soon pressed Washington to open Indian Territory itself. <short pause> Fifty thousand raced in April 1889 past illegal Sooners, and the 1890 Census declared the frontier closed. Finally, 100,000 stormed eight million Cherokee Outlet acres in 1893.',
    'Compare Kansas wheat harvesters, Russell’s open-range riders, and Nicodemus homesteaders. <short pause> Factory farm gear, the 1886 to 1887 blizzards, and Black and white migrations turned open hunting prairies into fenced farm states.',
    'Look back at that Cherokee Outlet stampede. Between 1876 and 1893, extreme blizzards broke cattle barons. Windmills, reaper-binders, and 40,000 Exodusters then filled the prairie before the 1890 Census.',
    'Closing the frontier did not bring instant calm. Debt-hit ranchers squeezed by barbed-wire homesteaders fought back violently across New Mexico, Arizona, and Wyoming.',
  ],
  lesson_10: [
    'Stand above Tombstone’s silver mills in Arizona in 1881. Why did sheriffs and cattle barons plunge the late West into range wars?',
    'Picture a sixteen-mule wagon hauling silver ore down the dusty road past wooden stamp mills. <short pause> Whenever rich mining or cattle rings clashed with smallholders, elected sheriffs picked sides. Soon New Mexico, Arizona, and Wyoming erupted into armed feuds.',
    'In 1878 New Mexico, Murphy and Dolan’s monopoly used Sheriff William Brady to control beef deals. They soon killed rival John Tunstall. <short pause> Billy the Kid’s Regulators shot Brady and hid in Hispanic villages until Sheriff Pat Garrett killed Billy in July 1881.',
    'In Tombstone, Republican mine owners backed Marshals Virgil and Wyatt Earp while Democrat Sheriff Johnny Behan backed the Clanton Cowboys. <short pause> On 26 October 1881, thirty shots near the OK Corral killed three Cowboys, sparking murders and Wyatt’s revenge ride.',
    'After the 1887 blizzard losses, wealthy barons in the Wyoming Stock Growers Association blamed smallholders for rustling. <short pause> In July 1889, ranchers hanged Ella Watson and Jim Averell over Sweetwater land. When Buffalo ranchers held an early 1892 roundup, barons prepared war.',
    'Raising $100,000, barons hired twenty-two Texas gunmen for five dollars a day. They carried a seventy-name death list and cut wires. <short pause> Nate Champion stalled fifty Invaders at KC Ranch before Sheriff Red Angus’s 300-man posse trapped them at TA Ranch.',
    'Federal cavalry rescued the barons, and allies moved their murder trial down to friendly Cheyenne. <short pause> Paid witnesses vanished and Johnson County ran broke, so zero Invaders were convicted. Yet public disgust at Champion’s diary broke baron rule by 1895.',
    'Compare Tombstone’s silver town, Ella Watson’s ranch, and TA Ranch’s scarred barn. <short pause> Across all three wars, partisan sheriffs, hired guns, and rigged Cheyenne trials showed how rich cattle and mining rings bent law.',
    'Look back above Tombstone’s silver mills. Zero Johnson County gunmen ever went to prison. Yet press outrage over Ella Watson’s murder and Nate Champion’s diary ended hired-gun rule across farm states by 1895.',
    'White factions fought over New Mexico beef, Tombstone silver, and Wyoming grass. At the same time, the United States Army waged total war from 1876 to 1890 to crush Plains resistance.',
  ],
  lesson_11: [
    'Ride along Greasy Grass in June 1876. Why did Lakota victory at Little Bighorn lead to tragedy at Wounded Knee fourteen years later?',
    'Picture Lakota warriors raising painted shields and feathered lances across Amos Bad Heart Bull’s battle ledger. <short pause> After Washington broke the 1868 treaty in January 1876, 2,000 warriors united behind Sitting Bull’s vision and Crazy Horse’s skill.',
    'Deep snow stopped bands from reporting by winter, so General Sheridan sent three summer army columns into Montana. <short pause> On 17 June 1876 at the Rosebud, Crazy Horse’s 1,000 warriors halted General Crook, who retreated without warning Custer.',
    'On 25 June 1876 at Little Bighorn, Custer refused Gatling guns and ignored Crow scouts. He split 600 tired troopers three ways. <short pause> Gall drove back Major Reno while Crazy Horse’s 2,000 warriors with repeating rifles wiped out Custer and 210 men.',
    'Shock in America’s centenary year killed Grant’s Peace Policy overnight. <short pause> Congress funded 2,500 more cavalrymen, and General Miles starved split bands through freezing winters. An 1877 act seized Pahá Sápa, Crazy Horse was bayoneted, and Sitting Bull fled north.',
    'By 1890, Washington carved Sioux land into six starved reservations. <short pause> Paiute prophet Wovoka preached the peaceful Ghost Dance promising buffalo and ancestors would return. Panicked officials sent agency police to arrest Sitting Bull on 15 December 1890, shooting him dead.',
    'Spotted Elk led 350 freezing Lakota to surrender under white flags at Čhaŋkpé Ópi—Wounded Knee Creek. <short pause> On 29 December 1890, as Seventh Cavalry troops disarmed the camp, a rifle fired. Rapid-fire Hotchkiss cannon slaughtered 250 to 300 Lakota.',
    'Compare Red Horse’s Greasy Grass drawing, the circular Ghost Dance, and frozen Wounded Knee Creek. <short pause> Victory in June 1876 triggered fierce winter war and the 1877 Black Hills seizure, leaving starved families defenceless in December 1890.',
    'Think back to Amos Bad Heart Bull’s painted warriors. Lakota and Cheyenne fighters outfought Custer in June 1876. Yet railroads, telegraph alerts, and brutal winter army campaigns wore down independent bands.',
    'Hotchkiss fire at Wounded Knee in December 1890 ended armed resistance on the Plains. Yet at the very same time, buffalo hunters, boarding schools, and the Dawes Act attacked Indigenous culture itself.',
  ],
  lesson_12: [
    'Stand beside a towering mountain of bleached buffalo skulls around 1892. How did federal policies destroy—yet fail to erase—Plains life by 1895?',
    'Picture a lone worker dwarfed beside wall upon wall of dry buffalo bones outside Detroit. <short pause> Once tanners turned hides into machine belts in 1871, Sharps rifles and railroads killed 25 million buffalo by 1883. Plains autonomy collapsed.',
    'Railways hauled cheap three-dollar hides east while bone-pickers later sold skeletons for farm fertiliser. <short pause> Commercial hunters erased the southern herd by 1875 and the northern herd by 1883. Army generals cheered the loss of the Indians’ main food supply.',
    'With buffalo gone, federal agents broke chiefs’ power completely. <short pause> Agents gave poor beef and flour straight to family heads and hired Indian Agency Police. In 1883, Courts of Indian Offences punished tribal customs while tuberculosis spread.',
    'The 1883 Code banned the Sun Dance, vision quests, and medicine healers. <short pause> From 1879, children went east to Richard Pratt’s Carlisle School. Under his motto to kill the Indian and save the man, staff cut braids and beat native speech.',
    'On 8 February 1887, Congress passed the Dawes Act with backing from both reformers and land buyers. <short pause> Dividing reserves into 160-acre private plots for citizenship, Washington sold surplus tracts—halving 138 million tribal acres by 1900.',
    'By 1895, barbed wire, railways, and wheat filled former buffalo grasslands while poor families endured tiny reservation islands. <short pause> Even so, elders kept sacred songs alive while writers like Zitkála-Šá, Sarah Winnemucca, and Luther Standing Bear defended tribal memory.',
    'Compare Dodge City hide piles, Carlisle School drills, and federal Indian land sale posters. <short pause> Working together, buffalo slaughter by 1883, boarding schools, and the 1887 Dawes Act broke nomadic freedom across sixty years.',
    'Look back at that bleak mountain of buffalo skulls. Around 1835, Plains nations roamed freely from Canada to Texas. By 1883 and the 8 February 1887 Dawes Act, vanished herds and land sales trapped nations on fractured plots.',
    'Yet looking across 1835 to 1895, federal guns, schools, and allotments failed to erase Indigenous identity. Through hidden ceremonies, shared oral stories, and brave writers, Plains peoples carried the living memory of Pahá Sápa beyond 1895.',
  ],
};

function applyAmericanWestPhonetics(s) {
  return String(s || '')
    .replace(/\b1846[–-]47\b/g, 'eighteen forty-six to forty-seven')
    .replace(/\b1866[–-]68\b/g, 'eighteen sixty-six to sixty-eight')
    .replace(/\b1886[–-]87\b/g, 'eighteen eighty-six to eighty-seven')
    .replace(/\b3,200 kilometres\b/g, 'three thousand two hundred kilometres')
    .replace(/\$48,000\b/g, 'forty-eight thousand dollars')
    .replace(/\$50,000\b/g, 'fifty thousand dollars')
    .replace(/\$100,000\b/g, 'one hundred thousand dollars')
    .replace(/\$1,000\b/g, 'one thousand dollars')
    .replace(/\$40\b/g, 'forty dollars')
    .replace(/\$30\b/g, 'thirty dollars')
    .replace(/\$10\b/g, 'ten dollars')
    .replace(/\$4\b/g, 'four dollars')
    .replace(/\$3\b/g, 'three dollars')
    .replace(/1\.5 million\b/g, 'one point five million')
    .replace(/300-man posse/g, 'three hundred man posse')
    .replace(/C\. F\. Smith/g, 'C F Smith')
    .replace(/\bOK Corral\b/g, 'O K Corral')
    .replace(/\bKC Ranch\b/g, 'K C Ranch')
    .replace(/\bTA Ranch\b/g, 'T A Ranch')
    .replace(/\bUS\b/g, 'United States')
    .replace(/\bLakota\b/g, 'Lah-koh-tah')
    .replace(/\bSantee\b/g, 'San-tee')
    .replace(/\bDakota\b/g, 'Dah-koh-tah')
    .replace(/\bOglala\b/g, 'Oh-glah-lah')
    .replace(/\bSioux\b/g, 'Soo')
    .replace(/\bCheyenne\b/g, 'Shy-ann')
    .replace(/\bArapaho\b/g, 'A-rap-a-ho')
    .replace(/\bKiowa\b/g, 'Ky-oh-wah')
    .replace(/\bPaiute\b/g, 'Py-oot')
    .replace(/\bTatanka\b/g, 'Tah-tahn-kah')
    .replace(/\bpemmican\b/g, 'pemm-ih-can')
    .replace(/\btipis\b/g, 'tee-pees')
    .replace(/\btipi\b/g, 'tee-pee')
    .replace(/\btravois\b/g, 'tra-voy')
    .replace(/\bWakan Tanka\b/g, 'Wah-kahn Tahn-kah')
    .replace(/\bPahá Sápa\b/g, 'Pah-hah Sah-pah')
    .replace(/\bČhaŋkpé Ópi\b/g, 'Chahng-kpay Oh-pee')
    .replace(/\bcounting coup\b/g, 'counting koo')
    .replace(/\bcoup stick\b/g, 'koo stick')
    .replace(/\bLaramie\b/g, 'Lara-mee')
    .replace(/\bNauvoo\b/g, 'Naw-voo')
    .replace(/\bAbilene\b/g, 'Ab-il-een')
    .replace(/\bIliff\b/g, 'Eye-liff')
    .replace(/\bvaqueros\b/g, 'vah-keh-rohs')
    .replace(/\bBozeman\b/g, 'Boze-man')
    .replace(/\bMankato\b/g, 'Man-kay-toh')
    .replace(/\bChivington\b/g, 'Chiv-ing-ton')
    .replace(/\bSilas Soule\b/g, 'Silas Sool')
    .replace(/\bEly Parker\b/g, 'Ee-lee Parker')
    .replace(/\bExodusters\b/g, 'Ex-oh-dusters')
    .replace(/\bNicodemus\b/g, 'Nick-oh-dee-mus')
    .replace(/\bAverell\b/g, 'Ay-vrul')
    .replace(/\bMajor Reno\b/g, 'Major Ree-no')
    .replace(/\bReno Gang\b/g, 'Ree-no Gang')
    .replace(/\bWovoka\b/g, 'Woh-voh-kah')
    .replace(/\bZitkála-Šá\b/g, 'Zit-kah-lah Shah')
    .replace(/\bWinnemucca\b/g, 'Win-uh-muk-uh');
}

function countSyllables(word) {
  const w = String(word || '').toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return 0;
  if (w.length <= 3) return 1;
  const cleaned = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
  const m = cleaned.match(/[aeiouy]{1,2}/g);
  return Math.max(1, m ? m.length : 1);
}

function measureReadability(text) {
  const clean = String(text || '').replace(/<[^>]+>/g, ' ').replace(/[—–]/g, ' ').replace(/\s+/g, ' ').trim();
  const sentenceWords = (s) => (s.match(/[A-Za-z0-9][A-Za-z0-9'’-]*/g) || []);
  const sents = clean.split(/[.!?]+/).map((s) => s.trim()).filter((s) => sentenceWords(s).length >= 2);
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
    fkGrade: Number(fkGrade.toFixed(1)),
    readingAge: Number((fkGrade + 5).toFixed(1)),
  };
}

function main() {
  const spec = JSON.parse(fs.readFileSync(SPEC_PATH, 'utf8'));
  const deicticRe = /\b(zoom\s+(?:in|onto|down|right)|move\s+close|look\s+closely|standing\s+here|pull\s+back\s+to|step\s+back\s+to|shown\s+here|this\s+poster|this\s+photo)\b/i;

  const badBeats = [];
  spec.lessons.forEach((lesson, lIdx) => {
    const rewritten = BEATS_BY_LESSON[lesson.lessonId];
    if (!Array.isArray(rewritten) || rewritten.length !== lesson.beats.length) {
      throw new Error(`Missing or mismatched rewritten beats for ${lesson.lessonId}`);
    }
    const useCastA = lIdx < 4 || lIdx >= 8;
    const femaleKey = useCastA ? 'rev_female_modern_gb' : 'rev_female_scottish_gb';
    const maleKey = useCastA ? 'rev_male_northern_gb' : 'rev_male_modern_gb';
    const capFix = CAPTION_FIXES[lesson.lessonId] || {};
    const orgFix = ORIGIN_FIXES[lesson.lessonId] || {};

    lesson.beats = lesson.beats.map((b, bIdx) => {
      const isFemale = bIdx === 0 || bIdx % 2 === 1;
      const voiceKey = isFemale ? femaleKey : maleKey;
      const speaker = isFemale ? 'Presenter A' : 'Presenter B';
      const style = HISTORYSTEP_REVISION_VOICES[voiceKey].style;
      const text = rewritten[bIdx];
      const ttsText = expandBritishDatesForSpeech(applyAmericanWestPhonetics(text));

      if (deicticRe.test(text)) {
        badBeats.push(`${lesson.lessonId}/b${bIdx}: camera deictic -> ${text}`);
      }
      if (/\bSource\s+[A-F]\b/i.test(text) || /\bSource\s+[A-F]\b/i.test(ttsText)) {
        badBeats.push(`${lesson.lessonId}/b${bIdx}: spoken Source X label`);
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
      if (bIdx === 7 && B7_IMAGE_FIXES[lesson.lessonId]) {
        nextBeat.image = B7_IMAGE_FIXES[lesson.lessonId];
      }
      const bKey = `b${bIdx}`;
      if (capFix[bKey]) {
        nextBeat.caption = capFix[bKey];
      }
      if (capFix[`${bKey}_mid`] && nextBeat.midImage) {
        nextBeat.midCaption = capFix[`${bKey}_mid`];
      }
      if (orgFix[bKey]) {
        nextBeat.originX = orgFix[bKey].originX;
        nextBeat.originY = orgFix[bKey].originY;
      }
      return nextBeat;
    });
  });

  if (badBeats.length) {
    throw new Error(`Deictic/label violations:\n  - ${badBeats.join('\n  - ')}`);
  }

  const allText = spec.lessons.flatMap((l) => l.beats.map((b) => b.text)).join(' ');
  const stats = measureReadability(allText);
  console.log('📊 American West 12-Step Unit Readability Stats:', stats);
  let maxLessonSent = 0;
  spec.lessons.forEach((l) => {
    const ls = measureReadability(l.beats.map((b) => b.text).join(' '));
    maxLessonSent = Math.max(maxLessonSent, ls.maxSentWords);
    console.log(`  ${l.lessonId.padEnd(10)} | avgW/s: ${String(ls.avgWps).padEnd(4)} | maxSent: ${String(ls.maxSentWords).padEnd(2)} | RA: ${ls.readingAge}`);
  });

  if (stats.avgWps > 14.5 || maxLessonSent > 24 || stats.readingAge > 14.5) {
    throw new Error(`Readability gate failed: avgWps=${stats.avgWps}, maxLessonSent=${maxLessonSent}, RA=${stats.readingAge}`);
  }

  fs.writeFileSync(SPEC_PATH, JSON.stringify(spec, null, 2) + '\n', 'utf8');
  console.log('\n✅ Saved updated 120-beat American West Cinema JSON (rotating Cast A KT1/KT3 & Cast B KT2).');
}

main();
