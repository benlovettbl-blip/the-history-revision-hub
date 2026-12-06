/**
 * scripts/generate_american_west_mastery_pack.cjs
 *
 * Compiles the 4 Edexcel Paper 2 Option P3 (1HI0/P3) 32-Mark Summative Mock Papers,
 * their 4 paired Teacher Mark Schemes & Grade 9 WAGOLLs, and the unified
 * Complete Course Mastery Exam Pack (`american_west_mastery_pack_FULL.pdf`).
 *
 * Outputs:
 * - public/units/american_west/american_west_mock_{a,b,c,radar}.html (+ units/ mirror)
 * - public/units/american_west/american_west_mock_{a,b,c,radar}_mark_scheme.html (+ units/ mirror)
 * - public/pdfs/mocks/american_west/american_west_mock_{a,b,c,radar}.pdf (12 pages each, verified via pdf-parse)
 * - public/pdfs/mocks/american_west/american_west_mock_{a,b,c,radar}_mark_scheme.pdf
 * - public/pdfs/american_west_mastery_pack_FULL.pdf + public/units/american_west/mastery_pack_full.html
 */

const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { PDFDocument } = require('pdf-lib');

const ROOT = path.resolve(__dirname, '..');
const PUB_UNIT_DIR = path.join(ROOT, 'public', 'units', 'american_west');
const ROOT_UNIT_DIR = path.join(ROOT, 'units', 'american_west');
const MOCK_PDF_DIR = path.join(ROOT, 'public', 'pdfs', 'mocks', 'american_west');
const PUB_PDF_DIR = path.join(ROOT, 'public', 'pdfs');

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const BARCODE_SVG = `
  <div style="display: flex; flex-direction: column; align-items: center; gap: 2px;">
    <svg width="220" height="28" viewBox="0 0 220 28" xmlns="http://www.w3.org/2000/svg">
      <rect x="0" y="0" width="220" height="28" fill="#ffffff"/>
      <rect x="5" y="0" width="3" height="28" fill="#000000"/>
      <rect x="11" y="0" width="2" height="28" fill="#000000"/>
      <rect x="18" y="0" width="4" height="23" fill="#000000"/>
      <rect x="25" y="0" width="2" height="23" fill="#000000"/>
      <rect x="31" y="0" width="5" height="23" fill="#000000"/>
      <rect x="40" y="0" width="2" height="23" fill="#000000"/>
      <rect x="46" y="0" width="3" height="23" fill="#000000"/>
      <rect x="54" y="0" width="5" height="23" fill="#000000"/>
      <rect x="63" y="0" width="2" height="23" fill="#000000"/>
      <rect x="69" y="0" width="4" height="23" fill="#000000"/>
      <rect x="78" y="0" width="2" height="23" fill="#000000"/>
      <rect x="84" y="0" width="5" height="23" fill="#000000"/>
      <rect x="94" y="0" width="3" height="23" fill="#000000"/>
      <rect x="101" y="0" width="2" height="23" fill="#000000"/>
      <rect x="108" y="0" width="4" height="23" fill="#000000"/>
      <rect x="116" y="0" width="3" height="23" fill="#000000"/>
      <rect x="124" y="0" width="5" height="23" fill="#000000"/>
      <rect x="133" y="0" width="2" height="23" fill="#000000"/>
      <rect x="139" y="0" width="4" height="23" fill="#000000"/>
      <rect x="148" y="0" width="3" height="23" fill="#000000"/>
      <rect x="155" y="0" width="2" height="23" fill="#000000"/>
      <rect x="162" y="0" width="5" height="23" fill="#000000"/>
      <rect x="171" y="0" width="3" height="23" fill="#000000"/>
      <rect x="178" y="0" width="4" height="23" fill="#000000"/>
      <rect x="186" y="0" width="2" height="23" fill="#000000"/>
      <rect x="193" y="0" width="5" height="23" fill="#000000"/>
      <rect x="202" y="0" width="2" height="23" fill="#000000"/>
      <rect x="208" y="0" width="2" height="28" fill="#000000"/>
      <rect x="213" y="0" width="3" height="28" fill="#000000"/>
    </svg>
    <div style="font-family: 'Courier New', monospace; font-size: 7.5pt; font-weight: bold; letter-spacing: 2px;">
      H R H - M O C K - S E R I E S
    </div>
  </div>`;

const MOCK_PAPERS = [
  {
    id: 'american_west_mock_a',
    seriesLabel: 'Hub Summative Mock Paper A',
    subtitle: 'Donner Party, Railroads & Destruction of the Buffalo',
    q1a: {
      tag: 'Key Topic 1: Overland Migration (Donner Party 1846–47)',
      stem: 'Explain one consequence of the mistakes made by the Donner Party on their journey west in 1846–47.',
      model:
        'One consequence of the Donner Party’s decision to leave Fort Bridger late in July 1846 along Lansford Hastings’s untested "Hastings Cutoff" was catastrophic delay and entrapment in the Sierra Nevada mountains. Forced to hack a wagon road through the Wasatch canyons and cross the Great Salt Lake Desert, the group lost a crucial month and was snowed in by early October blizzards at Truckee Lake, where 41 of the 87 travellers died of starvation and cold while future wagon trains stuck strictly to established trails and experienced captains.',
    },
    q1b: {
      tag: 'Key Topic 2: Development of the Plains (Pacific Railroad Act 1862)',
      stem: 'Explain one consequence of the Pacific Railroad Act (1862).',
      model:
        'One consequence of the July 1862 Pacific Railroad Act was rapid mass settlement and economic transformation along the Great Plains rail corridor. By granting the Union Pacific and Central Pacific companies $16,000–$48,000 in federal loans per mile plus over 45 million acres of checkerboard public land alongside the tracks, Congress enabled railroad land bureaus to advertise cheap plots in eastern cities and Europe—bringing hundreds of thousands of farmers west while splitting Plains buffalo herds in two.',
    },
    q2: {
      tag: 'Key Topic 3: Extermination of the Buffalo (1871–83)',
      stem: 'Write a narrative account analysing the key events in the extermination of the buffalo in the years 1871–83.',
      stimulus: ['new leather-tanning process (1871)', 'destruction of the northern herd (1883)'],
      model:
        'Until 1870 millions of Plains buffalo remained protected from mass commercial slaughter because their thick, spongy hides were too elastic for industrial leather machinery, though transcontinental railroad construction (completed in 1869) had already split the buffalo into separate northern and southern herds. In 1871, however, eastern and German tanneries perfected a chemical tanning process turning buffalo leather into strong factory drive-belts worth $1 to $3 per hide.<br><br>Consequently, thousands of professional white hide hunters armed with long-range .50-calibre Sharps rifles poured onto the southern Plains along the Santa Fe and Kansas Pacific railroads. Backed by US Army commanders such as General Philip Sheridan—who welcomed hide hunters for destroying the "commissary" of nomadic Cheyenne and Comanche bands—teams slaughtered up to 100 animals a day, leaving carcasses to rot until the entire southern herd was wiped out by 1875.<br><br>Although Lakota resistance briefly shielded northern herds under the 1868 Treaty, Custer’s 1876 defeat at Little Bighorn and the arrival of the Northern Pacific Railroad in 1880–82 opened Montana and Dakota pastures to 5,000 hide hunters. By 1883 the northern herd had been completely destroyed, reducing ~25 million Plains buffalo to fewer than a few hundred survivors and starving every remaining Indigenous nation onto policed government reservations.',
    },
    q3: [
      {
        letter: 'Option A',
        stem: 'The importance of the Oregon Trail for early migration to the West (1836–49).',
        model:
          'First, the Oregon Trail was vital because it provided the only practical 2,000-mile wheeled wagon route through the Rocky Mountains via the wide, gentle gradient of South Pass. After missionaries Marcus and Narcissa Whitman proved wagons could reach Waiilatpu in 1836 and John C. Frémont published mapped government guidebooks in the early 1840s, farming families bankrupted by the 1837 eastern financial crash could haul ploughs, oxen, and household goods west rather than travelling as lone mountain trappers.<br><br>Second, heavy traffic along the Oregon Trail—surging from the 1843 "Great Migration" of ~900 settlers to over 100,000 Forty-Niners branching toward California in 1849—transformed US territorial politics and Plains relations. Growing American settlement pressured Britain to cede Oregon Territory south of the 49th parallel in 1846, while wagon trains stripping river timber and scattering buffalo herds shattered the 1834 Permanent Indian Frontier and prompted the 1851 Fort Laramie Treaty.',
      },
      {
        letter: 'Option B',
        stem: 'The importance of Joseph McCoy and Abilene for the development of the cattle industry (1867–72).',
        model:
          'First, Joseph McCoy’s establishment of Abilene, Kansas in 1867 solved the fatal quarantine deadlock blocking Texas ranchers from rich northern beef markets. Because Missouri and eastern Kansas farmers armed themselves to block tick-carrying Texas Longhorns that spread deadly "Texas fever", $4 steers were trapped in Texas until McCoy built 3,000-head pine stockyards, scales, and the Drovers Cottage beside the Kansas Pacific Railroad west of quarantine zones.<br><br>Second, McCoy’s marketing turned the Chisholm Trail Long Drive into a national "Beef Bonanza" while creating the classic frontier cow town. Advertising safe trails to Texas drovers and refrigerated rail links to Chicago meatpackers, Abilene shipped over 1.5 million cattle between 1867 and 1872 ($4 steers fetching $40 north), attracting eastern and British investors into Plains ranching while sparking rowdy cowboy lawlessness that forced gun bans under Thomas Smith and Wild Bill Hickok.',
      },
      {
        letter: 'Option C',
        stem: 'The importance of the Ghost Dance movement (1890) for relations between the US government and the Lakota Sioux.',
        model:
          'First, the rapid spread of Paiute prophet Wovoka’s peaceful Ghost Dance across Lakota reservations in 1890 reflected acute Indigenous desperation caused by US land seizures and ration cuts, which white Indian Agents misread as an armed uprising. After the 1889 breakup of the Great Sioux Reservation halved Lakota territory and drought ruined crops, starving families danced in painted Ghost Shirts hoping prayer would restore dead relatives and buffalo herds; panicked agents wired Washington for federal troops.<br><br>Second, the US Army’s heavy-handed suppression of the Ghost Dance triggered the killing of Sitting Bull and the Wounded Knee Massacre, permanently ending Plains armed resistance. On 15 December 1890 Reservation Indian Police shot Sitting Bull dead at Standing Rock, and two weeks later on 29 December 1890 the 7th Cavalry surrounded Spotted Elk’s freezing band at Čhaŋkpé Ópi (Wounded Knee Creek), killing over 250 Lakota men, women, and children and cementing total federal reservation control.',
      },
    ],
  },
  {
    id: 'american_west_mock_b',
    seriesLabel: 'Hub Summative Mock Paper B',
    subtitle: '1851 Treaties, Growth of Cattle & Little Bighorn (1876)',
    q1a: {
      tag: 'Key Topic 1: US Government Policy (First Fort Laramie Treaty 1851)',
      stem: 'Explain one consequence of the First Fort Laramie Treaty (1851) for Indigenous peoples of the Plains.',
      model:
        'One consequence of the First Fort Laramie Treaty (September 1851) was the loss of unchallenged nomadic sovereignty as fixed territorial boundaries and army forts entered the Great Plains. Although nations were promised $50,000 annual goods annuities for 50 years (cut by the US Senate to 10 years), guaranteeing safe white trail passage and mapped borders laid the groundwork for bounded reservations while English translation gaps and independent warrior bands quickly sparked accusations of treaty-breaking.',
    },
    q1b: {
      tag: 'Key Topic 2: Cattle Trails (Goodnight-Loving Trail 1866)',
      stem: 'Explain one consequence of the Goodnight-Loving Trail (1866) for the cattle industry.',
      model:
        'One consequence of Charles Goodnight and Oliver Loving blazing a 700-mile western trail up the Pecos River to Fort Sumner in 1866 was the opening of lucrative western government beef markets and northern open-range ranching. Selling 2,000 Longhorns for $12,000 to feed starving Navajo and Apache detainees proved Texas cattle could supply US Army posts and reservations, and Goodnight’s 1868 deal with Colorado rancher John Iliff directly launched year-round northern Plains ranching.',
    },
    q2: {
      tag: 'Key Topic 3: Great Sioux War & Battle of the Little Bighorn (1874–76)',
      stem: 'Write a narrative account analysing the key events leading to the Battle of the Little Bighorn in the years 1874–76.',
      stimulus: ['Custer’s expedition to the Black Hills (1874)', 'the defeat of the 7th Cavalry (June 1876)'],
      model:
        'Peace established by the 1868 Second Fort Laramie Treaty collapsed in summer 1874 when Lt Col George Armstrong Custer led 1,000 7th Cavalry soldiers and geologists into Pahá Sápa (the Black Hills) to scout a fort site and publicly reported gold "from the grass roots down". Within months thousands of white prospectors poured illegally into Deadwood, and when Lakota leaders Sitting Bull, Crazy Horse, and Red Cloud refused Washington’s 1875 offer to buy sacred Pahá Sápa for $6 million, President Grant secretly stopped blocking miners and ordered all off-reservation bands to report to agencies by 31 January 1876.<br><br>Deep winter snows made compliance impossible, giving the US Army a pretext to launch a three-column spring 1876 offensive under Generals Gibbon, Crook, and Terry. Instead of surrendering, thousands of Lakota, Northern Cheyenne, and Arapaho families gathered around Sitting Bull—whose Sun Dance vision foretold soldiers falling upside-down into camp—and Crazy Horse halted Crook’s southern column at the Battle of the Rosebud on 17 June 1876.<br><br>Unaware that Crook had retreated or that ~2,000 warriors armed with repeating Winchester rifles were camped along Greasy Grass (the Little Bighorn River), Custer recklessly refused Gatling guns and split his 600-man 7th Cavalry into three detachments on 25 June 1876. While Major Reno’s troopers were driven back onto high bluffs, Crazy Horse and Gall encircled Custer’s 210 men on Last Stand Hill, wiping out Custer’s entire detachment in under an hour—a shock defeat that provoked ruthless US winter retaliation and the 1877 seizure of the Black Hills.',
    },
    q3: [
      {
        letter: 'Option A',
        stem: 'The importance of the California Gold Rush (1849) for lawlessness in early western settlements.',
        model:
          'First, the sudden arrival of over 100,000 predominantly young, armed male "Forty-Niners" in remote Sierra Nevada gulches overwhelmed tiny federal law-enforcement structures. Because territorial California possessed only a handful of US Marshals and judges separated by days of mountain riding, fierce greed over alluvial claims, heavy saloon drinking, gambling, and stagecoach "road agents" produced chronic claim-jumping and murder rates with virtually no formal police deterrence.<br><br>Second, absent courts drove communities toward racist exclusion and extra-legal vigilantism that undermined constitutional justice. White miners formed rough miners’ courts and lobbied for the 1850 Foreign Miners’ Tax ($20/month) to expel Mexican and Chinese prospectors, while in 1851 and 1856 wealthy San Francisco merchants organised Vigilance Committees that hanged suspects without jury due process—setting a lasting precedent for lynch law across western boomtowns.',
      },
      {
        letter: 'Option B',
        stem: 'The importance of new technology (barbed wire, wind pumps, and steel ploughs) for farming on the Plains after 1874.',
        model:
          'First, industrial farm inventions manufactured in eastern factories and delivered by railroad overcame the severe environmental barriers of drought, tough sod, and lack of timber on the Great Plains. John Deere’s steel "sod-buster" plough sliced matted prairie roots without snapping like cast iron, Daniel Halladay’s self-regulating wind pump (and 1880s all-steel windmills) drew deep underground water continuously in high winds, and Joseph Glidden’s cheap twisted barbed wire (1874) enabled families to fence 160-acre crops against roaming cattle without scarce timber.<br><br>Second, barbed wire and mechanical reapers/seed drills reshaped Plains land use and social conflict. Mechanised dry farming with hardy Russian "Turkey Red" winter wheat turned semi-arid Kansas, Nebraska, and Dakota prairies into commercial breadbaskets, while barbed-wire fencing around waterholes provoked fierce range disputes with open-range cattle barons that culminated in fence-cutting clashes and the 1892 Johnson County War.',
      },
      {
        letter: 'Option C',
        stem: 'The importance of the reservation system in the 1870s and 1880s for reducing the power of tribal chiefs.',
        model:
          'First, US Indian Agents deliberately dismantled traditional council governance by bypassing hereditary and war chiefs in ration distribution and policing. Once buffalo extermination forced bands onto shrunken, fragmented reservations, agents issued beef and flour rations directly to individual heads of families rather than through chiefs, and from 1878 recruited uniformed Indigenous men into Agency "Indian Police" forces—turning internal authority over to Washington appointees (as seen when Indian Police arrested and killed Sitting Bull in 1890).<br><br>Second, legal and educational reforms stripped chiefs of judicial, spiritual, and communal land powers. In 1883 the federal government established Courts of Indian Offences that replaced tribal elders’ compensation justice and outlawed medicine men and Sun Dance feasts, followed by the 1887 Dawes General Allotment Act which abolished communal tribal landholding altogether in favour of 160-acre individual family plots.',
      },
    ],
  },
  {
    id: 'american_west_mock_c',
    seriesLabel: 'Hub Summative Mock Paper C',
    subtitle: 'Mormon Migration, Red Cloud’s War & Johnson County (1892)',
    q1a: {
      tag: 'Key Topic 1: Mormon Migration (Winter Quarters 1846–47)',
      stem: 'Explain one consequence of Brigham Young’s organisation at Winter Quarters (1846–47) for the Mormon migration.',
      model:
        'One consequence of Brigham Young halting the Mormon exodus at Winter Quarters along the Missouri River in 1846–47 was disciplined military-style preparation that ensured a safe, low-casualty 1847 trek to the Great Salt Lake. Dividing 16,000 Latter-day Saints into companies of hundreds, fifties, and tens under experienced captains—and sending an April 1847 Pioneer Band ahead to map waterholes, build ferries, and plant crops—enabled thousands of families to cross 1,300 miles safely.',
    },
    q1b: {
      tag: 'Key Topic 2: Plains Wars (Second Fort Laramie Treaty 1868)',
      stem: 'Explain one consequence of the Second Fort Laramie Treaty (1868).',
      model:
        'One consequence of the Second Fort Laramie Treaty (1868) was a rare Indigenous military victory that forced the US Army to abandon Forts Reno, Phil Kearny, and C.F. Smith along the Bozeman Trail and recognise exclusive Sioux ownership of the Great Sioux Reservation (including Pahá Sápa). However, the treaty also deepened divisions among Lakota bands: while Red Cloud settled near his agency, Sitting Bull and Crazy Horse refused to sign, rejecting fixed reservation boundaries.',
    },
    q2: {
      tag: 'Key Topic 3: Law & Order — The Johnson County War (1886–92)',
      stem: 'Write a narrative account analysing the key events of conflict between cattle ranchers and homesteaders in Wyoming in the years 1886–92.',
      stimulus: ['the lynching of Ella Watson and Jim Averell (1889)', 'the attack on the KC Ranch (April 1892)'],
      model:
        'Tension in Wyoming escalated sharply after the arctic winter of 1886–87 ("the Great Die-Up") bankrupted open-range cattle companies in the powerful Wyoming Stock Growers Association (WSGA). Furious that small homesteaders and independent ranchers were fencing scarce waterholes under the Homestead Act and branding unowned "maverick" calves, WSGA barons accused settlers of rustling—yet local Johnson County juries packed with sympathetic small farmers repeatedly acquitted suspects.<br><br>Taking the law into their own hands in July 1889, wealthy ranchers falsely accused homesteaders Ella Watson ("Cattle Kate") and Jim Averell of stealing cattle in exchange for sexual favours and hanged both from a tree without trial. Rather than intimidating small ranchers, the double lynching hardened local resistance: when the WSGA banned smallholders from state round-ups, Johnson County ranchers formed the Northern Wyoming Farmers and Stock Growers’ Association and scheduled a rival spring 1892 round-up.<br><br>Determined to crush the settlers with secret backing from Wyoming’s acting governor, WSGA barons hired 22 Texas gunmen ($5 a day plus $50 per kill) armed with a 70-name death list and invaded Johnson County in April 1892. Cutting telegraph wires, the 50-strong "Invaders" attacked the KC Ranch on 9 April, where Nate Champion held them off single-handedly all day before being burned out and shot—giving passing witnesses time to alert Sheriff Red Angus in Buffalo, who raised ~300 citizens to besiege the Invaders at the TA Ranch until US Cavalry rescued them and WSGA lawyers bankrupted the prosecution.',
    },
    q3: [
      {
        letter: 'Option A',
        stem: 'The importance of Red Cloud’s leadership for Lakota success along the Bozeman Trail (1866–68).',
        model:
          'First, Red Cloud’s diplomatic walkout and coalition-building united rival Plains bands into an unprecedented force of ~3,000 Lakota, Northern Cheyenne, and Arapaho warriors. Recognising in June 1866 that US commissioners at Fort Laramie were secretly shipping Colonel Carrington’s troops to build forts along John Bozeman’s illegal Montana gold trail, Red Cloud refused bribes, rallied Sitting Bull and Crazy Horse, and sustained rare winter unity beyond normal autumn hunting dispersal.<br><br>Second, Red Cloud’s disciplined guerrilla siege strategy neutralised US firepower without suicidal frontal assaults on log stockades. Cutting wood-gathering parties, stampeding army mules, and luring Captain William Fetterman’s 81 soldiers into Crazy Horse’s December 1866 ambush ("Fetterman’s Trap") paralysed Bozeman traffic and convinced Washington—anxious to protect the Union Pacific Railroad—to sign the 1868 Treaty closing all three forts.',
      },
      {
        letter: 'Option B',
        stem: 'The importance of Billy the Kid and the gunfight at the OK Corral (1881) for problems of law and order in the West.',
        model:
          'First, both Billy the Kid in New Mexico and the 1881 OK Corral shootout in Tombstone proved that late-frontier lawlessness stemmed from corrupt economic factions and partisan lawmen rather than lone dime-novel bandits. Billy the Kid’s gang emerged from the 1878 Lincoln County War where the Murphy-Dolan cattle monopoly controlled Sheriff Brady and territorial courts, while in Tombstone town-backed Earp marshals clashed with rural rancher "Cowboys" (Clantons and McLaurys) over stagecoach robberies and politics.<br><br>Second, both episodes showed how gunfighter-marshals often escalated bloodshed instead of securing impartial justice. Although Sheriff Pat Garrett tracked and shot Billy the Kid in July 1881, Virgil, Wyatt, and Morgan Earp plus Doc Holliday’s killing of three Cowboys on 26 October 1881 triggered revenge shootings against Virgil and Morgan and Wyatt Earp’s illegal 1882 "Vendetta Ride"—damaging investor confidence until settled town business demanded professional policing.',
      },
      {
        letter: 'Option C',
        stem: 'The importance of the Oklahoma Land Rush (1893) for the end of the Indigenous frontier.',
        model:
          'First, the Cherokee Outlet Land Rush of 16 September 1893—following the opening of two million "Unassigned Lands" in April 1889—marked the final collapse of "Indian Territory" as a protected homeland for relocated Indigenous nations. Pressured by "Boomer" lobbyists and Dawes-era allotment policy forcing the Five Civilised Tribes to sell western grazing leases, the federal government opened over six million acres to 100,000 white settlers racing at noon for 42,000 160-acre plots.<br><br>Second, the scale of overnight town-building in Oklahoma confirmed the US Census Bureau’s 1890 declaration that a continuous American settlement frontier no longer existed. Tent cities such as Enid and Perry acquired banks, courthouses, and rail stations within hours, demonstrating that federal land laws, railroads, and mass homesteading had absorbed the last large Indigenous territory on the Plains.',
      },
    ],
  },
  {
    id: 'american_west_mock_radar',
    seriesLabel: 'Hub Predicted Radar Mock Paper',
    subtitle: 'High-Yield Specification Targets: Exodusters, Timber Culture & Dawes Act',
    q1a: {
      tag: 'Key Topic 2: Homesteading Legislation (Timber Culture Act 1873)',
      stem: 'Explain one consequence of the Timber Culture Act (1873) for homesteaders on the Plains.',
      model:
        'One consequence of the March 1873 Timber Culture Act was that homesteaders could claim an extra 160 acres of public land free of charge if they planted trees across 40 acres (later reduced to 10 acres in 1878). Doubling family holdings from 160 to 320 acres made semi-arid Plains grain farming far more economically viable while providing windbreaks and firewood, though land speculators also abused claims despite high sapling death rates in dry prairies.',
    },
    q1b: {
      tag: 'Key Topic 3: Changes in Ranching (Winter of 1886–87)',
      stem: 'Explain one consequence of the winter of 1886–87 for cowboys’ lives and work.',
      model:
        'One consequence of the freezing 1886–87 "Great Die-Up" winter ending open-range ranching was the transformation of cowboys from seasonal free-roaming trail riders into year-round fenced ranch labourers. Employed on smaller fenced Hereford ranches in bunkhouses under strict rules banning drinking and gambling, cowboys spent their days mending miles of barbed wire, maintaining wind pumps, harvesting winter hay, and patrolling boundary "drift" fences.',
    },
    q2: {
      tag: 'Key Topic 3: Settlement Growth — The Exoduster Movement (1877–80)',
      stem: 'Write a narrative account analysing the key events of the Exoduster movement in the years 1877–80.',
      stimulus: ['the founding of Nicodemus, Kansas (1877)', 'mass migration and the Freedmen’s Relief Association (1879)'],
      model:
        'Following the withdrawal of federal troops from the American South at the end of Reconstruction in 1877, formerly enslaved African Americans faced violent Ku Klux Klan intimidation, voting disenfranchisement, and exploitative white sharecropping debt. Inspired by former enslaved cabinetmaker Benjamin "Pap" Singleton—who promoted "free Kansas" (John Brown’s abolitionist state) where Black citizens could claim 160 acres under the Homestead Act—pioneers founded the all-Black prairie town of Nicodemus in western Kansas in 1877.<br><br>In spring 1879 false rumours spread across Mississippi and Louisiana that the federal government was giving every Black family free passage, 40 acres, and a mule in Kansas, triggering a sudden mass "Exodus" of ~40,000 "Exodusters" up the Mississippi and Missouri rivers. However, white steamboat captains stranded destitute families on riverbanks and many arrived in Kansas towns like Wyandotte penniless, stricken with yellow-fever scares, and discovering the best watered lowland plots had already been bought up from railroads.<br><br>In response, Republican Kansas Governor John St John organised the Kansas Freedmen’s Relief Association in 1879, raising donations, temporary barracks, rations, and seed to help thousands settle upland farms and find town wages despite fierce local white hostility. By 1880 word of harsh dry-farming conditions and poverty reached the South, slowing mass migration, though over 43,000 Black settlers remained in Kansas owning 20,000+ acres.',
    },
    q3: [
      {
        letter: 'Option A',
        stem: 'The importance of the annexation of Texas, Oregon, and the Mexican Cession (1845–48) for US policy toward Indigenous peoples.',
        model:
          'First, acquiring Texas (1845), Oregon Territory (1846), and California/the Southwest from Mexico (1848) made the 1834 "Permanent Indian Frontier" geographically obsolete overnight. Previously, the Great Plains formed the western outer border of the United States; after 1848 Indigenous Plains homelands sat directly in the middle of American territory separating eastern states from Pacific ports and California goldfields.<br><br>Second, the resulting surge of white overland travellers forced Washington to pivot from separation to concentration and assimilation. To protect trails without fighting costly wars across 2,000 miles, Congress passed the February 1851 Indian Appropriations Act funding bounded reservations and negotiated the September 1851 First Fort Laramie Treaty mapping fixed tribal territories and army road corridors.',
      },
      {
        letter: 'Option B',
        stem: 'The importance of railroad crime and cow-town gun ordinances for law enforcement on the Plains in the 1860s and 1870s.',
        model:
          'First, booming transcontinental railroads and mobile "Hell on Wheels" construction camps created fast, cross-border crimes—most famously the Reno Gang’s 1866 train robberies and later James-Younger raids—that local county sheriffs could not pursue across county or state lines. Consequently, railroad and express companies hired private national detectives from the Pinkerton Agency, introducing telegraph tracking, mugshot files, and relentless cross-state pursuit.<br><br>Second, seasonal cowboy violence in Kansas railheads like Abilene, Wichita, and Dodge City prompted towns to pioneer preventative municipal policing through strict gun-carry ordinances. Although early marshals such as Thomas Smith (killed 1870) and Wild Bill Hickok (sacked 1871) struggled to balance saloon profits against shootings, checking guns at town limits alongside growing family settlement and federal circuit courts steadily curbed cow-town disorder by 1876.',
      },
      {
        letter: 'Option C',
        stem: 'The importance of the Dawes General Allotment Act (1887) for Indigenous landholding and way of life.',
        model:
          'First, the February 1887 Dawes Act struck at the heart of communal Indigenous society by breaking tribal reservations into individual plots (160 acres per family head, 80 per single adult). Modelled on the white Homestead Act, Congress intended allotment and US citizenship to turn nomadic hunters into self-supporting Christian family farmers while ending tribal chiefs’ collective authority over land.<br><br>Second, in practice the Dawes Act caused catastrophic Indigenous dispossession and poverty across the West. Because arid 160-acre plots could not support dry farming without capital—and all unassigned reservation land was declared "surplus" and sold off to white settlers and railroads—Indigenous peoples lost over half of their 138 million acres between 1887 and 1900, leaving families impoverished and dependent.',
      },
    ],
  },
];

function buildMockQuestionBookletHtml(mock) {
  const renderRuledLines = (n) => Array(n).fill('<div class="ruled-line"></div>').join('');
  const q3Bullets = mock.q3
    .map(
      (opt) => `
        <div style="margin-bottom: 14px; display: flex; align-items: flex-start; gap: 10px;">
          <span style="font-size: 12pt; line-height: 1;">&bull;</span>
          <span style="font-weight: 600;">${esc(opt.stem)}</span>
        </div>`
    )
    .join('');

  const q3Checkboxes = mock.q3
    .map(
      (opt) => `
        <div style="display: flex; align-items: flex-start; gap: 8px; margin-bottom: 6px; font-size: 8.5pt;">
          <div style="width: 14px; height: 14px; border: 1.5px solid #000; flex-shrink: 0; margin-top: 1px;"></div>
          <div>${esc(opt.stem)}</div>
        </div>`
    )
    .join('');

  const renderInteriorPage = (pageNum, innerHtml, turnOver) => `
    <div class="page">
      <div class="corner-reg-mark"></div>
      <div class="scanner-margin-zone">
        <div class="scanner-text">DO NOT WRITE IN THIS AREA</div>
        <div class="scanner-text">DO NOT WRITE IN THIS AREA</div>
        <div class="scanner-text">DO NOT WRITE IN THIS AREA</div>
      </div>
      <div class="pearson-frame">${innerHtml}</div>
      <div class="pearson-page-footer">
        <div class="pearson-page-num">${pageNum}</div>
        <div class="pearson-barcode-block">${BARCODE_SVG}</div>
        <div class="pearson-footer-right">
          ${turnOver ? '<span class="pearson-turn-over">Turn over &#9654;</span>' : '<span class="reg-squares">&#9632; &#9632; &#9632;</span>'}
        </div>
      </div>
    </div>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${esc(mock.seriesLabel)}: The American West, c1835–c1895 | The History Revision Hub</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0; padding: 0; background: #f1f5f9; color: #000000;
      font-family: Arial, Helvetica, sans-serif;
      -webkit-print-color-adjust: exact; print-color-adjust: exact;
    }
    @page { size: A4 portrait; margin: 0; }
    .page {
      width: 210mm; height: 296.4mm; max-height: 296.4mm;
      background: #ffffff; margin: 12mm auto; padding: 12mm 14mm 14mm 14mm;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.15); position: relative;
      page-break-after: always; break-after: page;
      display: flex; flex-direction: column; overflow: hidden;
    }
    .page:last-of-type { page-break-after: avoid !important; break-after: avoid !important; }
    @media print {
      body { background: #ffffff !important; margin: 0 !important; padding: 0 !important; }
      .page {
        margin: 0 !important; padding: 12mm 14mm 14mm 14mm !important; box-shadow: none !important;
        width: 210mm !important; height: 296.4mm !important; max-height: 296.4mm !important;
      }
      .page:last-of-type { page-break-after: avoid !important; break-after: avoid !important; }
    }
    .corner-reg-mark { position: absolute; top: 7mm; left: 12mm; width: 26px; height: 4.5px; background: #000000; }
    .pearson-frame {
      border: 1.2px solid #52525b; border-radius: 8px; padding: 18px 22px; margin-right: 12mm;
      flex: 1; display: flex; flex-direction: column; position: relative; background: #ffffff; overflow: hidden;
    }
    .scanner-margin-zone {
      position: absolute; right: 3mm; top: 12mm; bottom: 16mm; width: 10mm;
      display: flex; flex-direction: column; justify-content: space-around; align-items: center;
      border-left: 1px dotted #a1a1aa; padding-left: 2px; pointer-events: none;
    }
    .scanner-text {
      writing-mode: vertical-rl; transform: rotate(180deg); font-size: 8pt; font-weight: 700;
      color: #71717a; letter-spacing: 1.5px; white-space: nowrap; user-select: none;
    }
    .pearson-page-footer {
      height: 17mm; margin-top: 3.5mm; margin-right: 12mm;
      display: flex; align-items: center; justify-content: space-between; position: relative;
    }
    .pearson-page-num { font-size: 11pt; font-weight: 800; width: 40px; }
    .pearson-barcode-block { flex: 1; display: flex; justify-content: center; }
    .pearson-footer-right { width: 100px; text-align: right; }
    .pearson-turn-over { font-size: 8.5pt; font-weight: 800; font-style: italic; }
    .reg-squares { font-size: 10pt; letter-spacing: 2px; }
    .ruled-line { height: 7.2mm; border-bottom: 1px solid #71717a; }
  </style>
</head>
<body>
  <!-- Page 1: Cover -->
  <div class="page cover-page" style="justify-content: space-between; padding: 10mm 15mm 12mm 15mm;">
    <div>
      <div style="font-size: 8pt; font-weight: 700; text-align: center; margin-bottom: 4px; color: #27272a;" data-department-name="The History Department">
        <span class="school-brand-target">The History Department</span> &bull; Please check the examination details below before entering your candidate information
      </div>
      <div style="border: 2px solid #000; border-radius: 10px; padding: 10px 14px; margin-bottom: 12px; background: #fff;">
        <div style="display: flex; gap: 12px; margin-bottom: 8px;">
          <div style="flex: 1;">
            <div style="font-size: 8pt; margin-bottom: 2px; font-weight: 600;">Candidate surname</div>
            <div style="border: 1.5px solid #000; border-radius: 4px; height: 28px;"></div>
          </div>
          <div style="flex: 1.2;">
            <div style="font-size: 8pt; margin-bottom: 2px; font-weight: 600;">Other names</div>
            <div style="border: 1.5px solid #000; border-radius: 4px; height: 28px;"></div>
          </div>
        </div>
        <div style="display: flex; gap: 12px;">
          <div>
            <div style="font-size: 8pt; margin-bottom: 2px; font-weight: 600;">Centre Number</div>
            <div style="display: flex; gap: 3px;">
              ${Array(5).fill('<div style="border: 1.5px solid #000; border-radius: 3px; width: 24px; height: 28px;"></div>').join('')}
            </div>
          </div>
          <div>
            <div style="font-size: 8pt; margin-bottom: 2px; font-weight: 600;">Candidate Number</div>
            <div style="display: flex; gap: 3px;">
              ${Array(4).fill('<div style="border: 1.5px solid #000; border-radius: 3px; width: 24px; height: 28px;"></div>').join('')}
            </div>
          </div>
        </div>
      </div>

      <div style="font-size: 18.5pt; font-weight: 800; letter-spacing: -0.5px; margin-bottom: 8px;">The History Revision Hub &bull; GCSE (9–1) Practice</div>

      <div style="border: 2px solid #000; border-radius: 10px; padding: 12px 14px; margin-bottom: 10px; background: #fff;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px;">
          <div>
            <div style="font-size: 13.5pt; font-weight: 800; margin-bottom: 2px;">${esc(mock.seriesLabel)}</div>
            <div style="font-size: 8.5pt; color: #18181b;">
              Recommended Period Study Time: <strong>55 minutes</strong> (1 hour 50 minutes total for Paper 2 Booklets P &amp; B)
            </div>
          </div>
          <div style="border: 1.5px solid #000; border-radius: 6px; padding: 4px 10px; text-align: right; background: #f4f4f5;">
            <div style="font-size: 7pt; font-weight: 700; text-transform: uppercase;">Paper reference</div>
            <div style="font-size: 14pt; font-weight: 900; letter-spacing: 0.5px;">1HI0/P3</div>
          </div>
        </div>
        <div style="border-top: 1.5px solid #000; padding-top: 8px;">
          <div style="font-size: 18pt; font-weight: 900; margin: 0; line-height: 1.1;">History</div>
          <div style="font-size: 11pt; font-weight: 800; margin-top: 2px;">
            BOOKLET P3: The American West, c1835–c1895 (${esc(mock.subtitle)})
          </div>
        </div>
      </div>

      <div style="display: flex; gap: 10px; margin-bottom: 12px;">
        <div style="flex: 1; border: 1.5px solid #000; border-radius: 8px; padding: 8px 12px; font-size: 8.5pt;">
          <strong>You must have:</strong><br>
          The corresponding British Depth booklet B (if sitting full Paper 2)
        </div>
        <div style="width: 90px; border: 1.5px solid #000; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 8.5pt; font-weight: 700; text-align: center; padding: 4px;">
          Total Marks<br>32
        </div>
      </div>

      <div style="font-size: 8.5pt; line-height: 1.45; color: #18181b;">
        <div style="margin-bottom: 6px;">
          <strong>Instructions</strong>
          <ul style="margin: 2px 0 0 0; padding-left: 18px;">
            <li>Use <strong>black</strong> ink or ball-point pen.</li>
            <li><strong>Fill in the boxes</strong> at the top of this page with your name, centre number and candidate number.</li>
            <li>There are two booklets in Paper 2. <strong>This is booklet P3.</strong></li>
            <li>Answer <strong>Questions 1 and 2</strong>, and <strong>TWO</strong> options from <strong>Question 3</strong>.</li>
            <li>Answer the questions in the spaces provided &mdash; <em>there may be more space than you need.</em></li>
          </ul>
        </div>
        <div style="margin-bottom: 6px;">
          <strong>Information</strong>
          <ul style="margin: 2px 0 0 0; padding-left: 18px;">
            <li>The total mark for this booklet is <strong>32</strong> (Q1 = 8 marks, Q2 = 8 marks, Q3 = 16 marks).</li>
            <li>The marks for <strong>each</strong> question are shown in brackets &mdash; <em>use this as a guide as to how much time to spend on each question.</em></li>
          </ul>
        </div>
        <div>
          <strong>Advice</strong>
          <ul style="margin: 2px 0 0 0; padding-left: 18px;">
            <li>Read each question carefully before you start to answer it.</li>
            <li>Check your answers if you have time at the end.</li>
          </ul>
        </div>
      </div>
    </div>

    <div style="display: flex; justify-content: space-between; align-items: flex-end; padding-top: 8px;">
      <div style="font-size: 7.5pt; color: #52525b; line-height: 1.3;">
        The History Revision Hub &bull; Independent Practice Paper<br>Not endorsed by Pearson Education Ltd
      </div>
      <div>${BARCODE_SVG}</div>
      <div style="display: flex; align-items: center; gap: 14px;">
        <span style="font-size: 9pt; font-weight: 800; font-style: italic;">Turn over &#9654;</span>
      </div>
    </div>
  </div>

  ${renderInteriorPage(
    2,
    `
    <div style="text-align: center; margin-bottom: 14px;">
      <div style="font-size: 12pt; font-weight: 800; margin-bottom: 3px;">The American West, c1835–c1895</div>
      <div style="font-size: 10pt; font-weight: 800;">Answer ALL questions in this booklet (choose TWO options in Question 3).</div>
    </div>
    <div>
      <div style="display: flex; align-items: flex-start; justify-content: space-between; font-weight: 700; font-size: 10pt; margin-bottom: 8px;">
        <div><span style="font-weight: 900; margin-right: 8px;">1</span> (a) ${esc(mock.q1a.stem)}</div>
        <div style="font-weight: 600; color: #3f3f46; margin-left: 8px;">(4)</div>
      </div>
      ${renderRuledLines(20)}
    </div>`,
    false
  )}

  ${renderInteriorPage(
    3,
    `
    <div>
      <div style="display: flex; align-items: flex-start; justify-content: space-between; font-weight: 700; font-size: 10pt; margin-bottom: 8px;">
        <div><span style="visibility: hidden; margin-right: 8px;">1</span> (b) ${esc(mock.q1b.stem)}</div>
        <div style="font-weight: 600; color: #3f3f46; margin-left: 8px;">(4)</div>
      </div>
      ${renderRuledLines(21)}
      <div style="text-align: right; font-weight: 700; font-size: 9.5pt; margin-top: 10px;">
        (Total for Question 1 = 8 marks)
      </div>
    </div>`,
    true
  )}

  ${renderInteriorPage(
    4,
    `
    <div>
      <div style="display: flex; align-items: flex-start; justify-content: space-between; font-weight: 700; font-size: 10pt; margin-bottom: 8px;">
        <div><span style="font-weight: 900; margin-right: 8px;">2</span> ${esc(mock.q2.stem)}</div>
        <div style="font-weight: 600; color: #3f3f46; margin-left: 8px;">(8)</div>
      </div>
      <div style="border: 1.2px solid #52525b; border-radius: 6px; padding: 10px 14px; background: #fafafa; font-size: 9pt; line-height: 1.4; margin-bottom: 12px;">
        <div style="font-style: italic; margin-bottom: 4px;">You <strong>may</strong> use the following in your answer:</div>
        <ul style="margin: 0; padding-left: 18px;">
          ${mock.q2.stimulus.map((s) => `<li>${esc(s)}</li>`).join('')}
        </ul>
        <div style="font-style: italic; margin-top: 4px;">You <strong>must</strong> also use information of your own.</div>
      </div>
      ${renderRuledLines(20)}
    </div>`,
    false
  )}

  ${renderInteriorPage(
    5,
    `
    <div style="font-size: 9pt; color: #52525b; font-weight: 600; margin-bottom: 6px;">
      (Question 2 continued)
    </div>
    ${renderRuledLines(25)}
    <div style="text-align: right; font-weight: 700; font-size: 9.5pt; margin-top: 8px;">
      (Total for Question 2 = 8 marks)
    </div>`,
    true
  )}

  ${renderInteriorPage(
    6,
    `
    <div>
      <div style="display: flex; align-items: flex-start; justify-content: space-between; font-weight: 700; font-size: 10.5pt; margin-bottom: 16px;">
        <div><span style="font-weight: 900; margin-right: 8px;">3</span> Explain two of the following:</div>
      </div>
      <div style="margin-left: 20px; font-size: 10pt; line-height: 1.6; margin-bottom: 24px;">
        ${q3Bullets}
      </div>
      <div style="text-align: right; font-weight: 700; font-size: 10pt; margin-bottom: 20px;">
        (Total for Question 3 = 16 marks)
      </div>
      <div style="border-top: 1px dashed #71717a; padding-top: 14px; font-size: 8.5pt; color: #52525b; font-style: italic;">
        Indicate your first choice on page 7 and your second choice on page 9.
      </div>
    </div>`,
    false
  )}

  ${renderInteriorPage(
    7,
    `
    <div>
      <div style="font-size: 9.5pt; font-weight: 800; text-align: center; margin-bottom: 6px;">
        Indicate your FIRST choice on this page.
      </div>
      <div style="font-size: 8.5pt; color: #27272a; margin-bottom: 10px; line-height: 1.35;">
        Indicate which question you are answering by marking a cross in the box &#9744;. If you change your mind, put a line through the box &#9745; and then indicate your new question with a cross &#9744;.
      </div>
      <div style="margin-left: 10px; margin-bottom: 12px;">
        ${q3Checkboxes}
      </div>
      ${renderRuledLines(19)}
    </div>`,
    true
  )}

  ${renderInteriorPage(
    8,
    `
    <div style="font-size: 9pt; color: #52525b; font-weight: 600; margin-bottom: 6px;">
      (Question 3 continued &mdash; Choice 1)
    </div>
    ${renderRuledLines(26)}`,
    false
  )}

  ${renderInteriorPage(
    9,
    `
    <div>
      <div style="font-size: 9.5pt; font-weight: 800; text-align: center; margin-bottom: 6px;">
        Indicate your SECOND choice on this page.
      </div>
      <div style="font-size: 8.5pt; color: #27272a; margin-bottom: 10px; line-height: 1.35;">
        Indicate which question you are answering by marking a cross in the box &#9744;. If you change your mind, put a line through the box &#9745; and then indicate your new question with a cross &#9744;.
      </div>
      <div style="margin-left: 10px; margin-bottom: 12px;">
        ${q3Checkboxes}
      </div>
      ${renderRuledLines(19)}
    </div>`,
    true
  )}

  ${renderInteriorPage(
    10,
    `
    <div style="font-size: 9pt; color: #52525b; font-weight: 600; margin-bottom: 6px;">
      (Question 3 continued &mdash; Choice 2)
    </div>
    ${renderRuledLines(26)}`,
    false
  )}

  ${renderInteriorPage(
    11,
    `
    <div style="font-size: 9pt; color: #52525b; font-weight: 600; margin-bottom: 6px;">
      (Question 3 continued &mdash; Choice 2)
    </div>
    ${renderRuledLines(20)}
    <div style="text-align: right; font-weight: 700; font-size: 9.5pt; margin-top: 10px;">
      (Total for Question 3 = 16 marks)
    </div>
    <div style="text-align: center; font-weight: 900; font-size: 11pt; letter-spacing: 0.5px; margin-top: 16px; border-top: 2px solid #000; padding-top: 10px;">
      TOTAL FOR BOOKLET P3 = 32 MARKS<br>
      <span style="font-size: 8.5pt; font-weight: 700; color: #52525b;">PLEASE ENSURE YOU ALSO COMPLETE BOOKLET B IF SITTING FULL PAPER 2</span>
    </div>`,
    true
  )}

  ${renderInteriorPage(
    12,
    `<div style="margin: auto 0; text-align: center;"><h2 style="font-size: 16pt; font-weight: 800; letter-spacing: 2px; color: #18181b;">BLANK PAGE</h2></div>`,
    false
  )}
</body>
</html>`;
}

function buildMockMarkSchemeHtml(mock) {
  const q3Html = mock.q3
    .map(
      (opt) => `
      <div style="margin-top: 18px; border-top: 1px solid #e2e8f0; padding-top: 14px;">
        <h3 style="color: #78350f; font-size: 1.02rem; margin-bottom: 6px;">${esc(opt.letter)}: ${esc(opt.stem)} [8 Marks]</h3>
        <div class="model-box">
          <strong>Exemplar Model Answer (Level 3 — 8 Marks):</strong><br>
          ${opt.model}
        </div>
      </div>`
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Teacher Mark Scheme: ${esc(mock.seriesLabel)} — The American West | The History Revision Hub</title>
  <style>
    * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif; }
    body { margin: 0 auto; padding: 24px; background: #f8fafc; color: #0f172a; max-width: 920px; }
    .banner { background: linear-gradient(135deg, #78350f 0%, #92400e 100%); color: white; padding: 22px 24px; border-radius: 10px; margin-bottom: 22px; }
    .q-card { background: white; border: 1.5px solid #cbd5e1; border-radius: 8px; padding: 20px; margin-bottom: 20px; box-shadow: 0 2px 6px rgba(0,0,0,0.04); }
    .q-title { font-weight: 800; font-size: 1.1rem; color: #78350f; margin-bottom: 8px; }
    .clue-box { background: #fffbeb; border-left: 4px solid #d97706; padding: 10px 14px; border-radius: 4px; font-size: 0.88rem; margin-bottom: 12px; }
    .radar-tag { display: inline-block; background: #fef3c7; color: #92400e; border: 1px solid #fde68a; padding: 3px 8px; border-radius: 4px; font-size: 0.76rem; font-weight: 700; margin-bottom: 8px; }
    .model-box { background: #f8fafc; border: 1px solid #e2e8f0; padding: 15px; border-radius: 6px; font-size: 0.92rem; line-height: 1.62; }
    .level-table { width: 100%; border-collapse: collapse; margin: 10px 0; font-size: 0.84rem; }
    .level-table th, .level-table td { border: 1px solid #cbd5e1; padding: 7px 10px; text-align: left; }
    .level-table th { background: #f1f5f9; color: #1e293b; font-weight: 700; }
    .print-btn { background: #78350f; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-weight: 600; }
    @media print { .no-print { display: none !important; } body { padding: 10mm; background: white; max-width: none; } .q-card { box-shadow: none; border: 1px solid #cbd5e1; page-break-inside: avoid; } }
  </style>
</head>
<body>
  <div class="no-print" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px;">
    <a href="/?unit=american_west&view=mock-exams" style="color: #92400e; text-decoration: none; font-weight: bold;">&larr; Back to GCSE Mock Exams Hub</a>
    <button class="print-btn" onclick="window.print()">Print Teacher Mark Scheme</button>
  </div>

  <div class="banner" data-department-name="The History Department">
    <div style="font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.08em; color: #fde68a; font-weight: 700;"><span class="school-brand-target">The History Department</span> &bull; The History Revision Hub Teacher Mark Scheme</div>
    <h1 style="margin: 6px 0 0 0; font-size: 1.5rem;">${esc(mock.seriesLabel)}: The American West, c1835–c1895</h1>
    <div style="margin-top: 6px; font-size: 0.92rem; color: #fef3c7;">Pearson Edexcel GCSE Paper 2 Option P3 (1HI0/P3) &bull; 32 Marks Total &bull; ${esc(mock.subtitle)}</div>
  </div>

  <div class="q-card">
    <div class="radar-tag">${esc(mock.q1a.tag)}</div>
    <div class="q-title">1(a) ${esc(mock.q1a.stem)} [4 Marks]</div>
    <div class="clue-box"><strong>Target:</strong> AO1 (2 marks) &amp; AO2 (2 marks).<br>
    <strong>Level 2 (3–4 Marks):</strong> Specific factual explanation analysing ONE clear consequence with accurate contextual support.<br>
    <strong>Level 1 (1–2 Marks):</strong> Simple or general assertion of a consequence with limited supporting detail.</div>
    <div class="model-box">
      <strong>Exemplar Model Answer (Level 2 — 4 Marks):</strong><br>
      ${mock.q1a.model}
    </div>
  </div>

  <div class="q-card">
    <div class="radar-tag">${esc(mock.q1b.tag)}</div>
    <div class="q-title">1(b) ${esc(mock.q1b.stem)} [4 Marks]</div>
    <div class="clue-box"><strong>Target:</strong> AO1 (2 marks) &amp; AO2 (2 marks). Mark independently out of 4.</div>
    <div class="model-box">
      <strong>Exemplar Model Answer (Level 2 — 4 Marks):</strong><br>
      ${mock.q1b.model}
    </div>
  </div>

  <div class="q-card">
    <div class="radar-tag">${esc(mock.q2.tag)}</div>
    <div class="q-title">2. ${esc(mock.q2.stem)} [8 Marks]</div>
    <div class="clue-box"><strong>Target:</strong> AO1 (4 marks) &amp; AO2 (4 marks). Paper 2 Period Study (0 SPaG). 2024+ Three-Aspects Rule: the old 4/8 stimulus cap was abolished in June 2024, but answers covering fewer than 3 distinct aspects of content are capped at Level 2 (max 5/8).</div>
    <table class="level-table">
      <tr><th>Level</th><th>Marks</th><th>Descriptor</th></tr>
      <tr><td>Level 3</td><td>6–8</td><td>Cohesive chronological account analysing beginning, middle developments, and outcome with explicit causal links and rich own knowledge.</td></tr>
      <tr><td>Level 2</td><td>3–5</td><td>Accurate narrative sequence with some causal explanation and supporting detail.</td></tr>
      <tr><td>Level 1</td><td>1–2</td><td>Simple descriptive statements lacking clear chronological sequence or causal links.</td></tr>
    </table>
    <div class="model-box">
      <strong>Exemplar Model Answer (Level 3 — 8 Marks):</strong><br>
      ${mock.q2.model}
    </div>
  </div>

  <div class="q-card">
    <div class="radar-tag">Explain Two of Three Options (2 &times; 8 Marks = 16 Marks Total)</div>
    <div class="q-title">3. Explain two of the following: [16 Marks Total]</div>
    <div class="clue-box"><strong>Target:</strong> AO1 (8 marks) &amp; AO2 (8 marks) across TWO chosen options (8 marks each: Level 1 = 1–2m, Level 2 = 3–5m, Level 3 = 6–8m).</div>
    ${q3Html}
  </div>
</body>
</html>`;
}

async function main() {
  fs.mkdirSync(PUB_UNIT_DIR, { recursive: true });
  fs.mkdirSync(ROOT_UNIT_DIR, { recursive: true });
  fs.mkdirSync(MOCK_PDF_DIR, { recursive: true });
  fs.mkdirSync(PUB_PDF_DIR, { recursive: true });

  const chromePath =
    process.env.PUPPETEER_EXECUTABLE_PATH ||
    (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
      ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
      : undefined);

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: chromePath,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const allMergedPaths = [];

  try {
    for (const mock of MOCK_PAPERS) {
      const qHtml = buildMockQuestionBookletHtml(mock);
      const msHtml = buildMockMarkSchemeHtml(mock);

      const qPubHtml = path.join(PUB_UNIT_DIR, `${mock.id}.html`);
      const qRootHtml = path.join(ROOT_UNIT_DIR, `${mock.id}.html`);
      const msPubHtml = path.join(PUB_UNIT_DIR, `${mock.id}_mark_scheme.html`);
      const msRootHtml = path.join(ROOT_UNIT_DIR, `${mock.id}_mark_scheme.html`);

      fs.writeFileSync(qPubHtml, qHtml, 'utf8');
      fs.writeFileSync(qRootHtml, qHtml, 'utf8');
      fs.writeFileSync(msPubHtml, msHtml, 'utf8');
      fs.writeFileSync(msRootHtml, msHtml, 'utf8');

      const qPdfPath = path.join(MOCK_PDF_DIR, `${mock.id}.pdf`);
      const msPdfPath = path.join(MOCK_PDF_DIR, `${mock.id}_mark_scheme.pdf`);

      const page = await browser.newPage();
      await page.setViewport({ width: 794, height: 1123 });
      await page.goto(pathToFileURL(qPubHtml).href, { waitUntil: 'networkidle0' });
      await page.emulateMediaType('print');
      await page.pdf({
        path: qPdfPath,
        format: 'A4',
        printBackground: true,
        margin: { top: '0mm', right: '0mm', bottom: '0mm', left: '0mm' },
      });

      const parsedQ = await pdfParse(fs.readFileSync(qPdfPath));
      if (parsedQ.numpages !== 12) {
        throw new Error(`Expected 12 pages for ${mock.id}.pdf, got ${parsedQ.numpages}`);
      }

      await page.goto(pathToFileURL(msPubHtml).href, { waitUntil: 'networkidle0' });
      await page.emulateMediaType('print');
      await page.pdf({
        path: msPdfPath,
        format: 'A4',
        printBackground: true,
        margin: { top: '10mm', right: '10mm', bottom: '10mm', left: '10mm' },
      });
      await page.close();

      allMergedPaths.push(qPdfPath, msPdfPath);
      console.log(`✅ Compiled ${mock.id}.pdf (12/12 pages) + ${mock.id}_mark_scheme.pdf`);
    }
  } finally {
    await browser.close();
  }

  // Merge all 4 Mock Papers + 4 Mark Schemes into unified Mastery Exam Pack PDF
  const merged = await PDFDocument.create();
  for (const p of allMergedPaths) {
    const src = await PDFDocument.load(fs.readFileSync(p));
    const copied = await merged.copyPages(src, src.getPageIndices());
    copied.forEach((pg) => merged.addPage(pg));
  }
  const fullBytes = await merged.save();
  const fullPdfPath = path.join(PUB_PDF_DIR, 'american_west_mastery_pack_FULL.pdf');
  fs.writeFileSync(fullPdfPath, fullBytes);
  const fullParsed = await pdfParse(Buffer.from(fullBytes));

  const landingHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>The American West, c1835–c1895 — Complete Course Mastery Exam Pack</title>
  <style>
    html, body { margin: 0; padding: 0; height: 100%; background: #0f172a; font-family: system-ui, sans-serif; color: #f8fafc; }
    iframe { width: 100%; height: 100%; border: 0; display: block; }
  </style>
</head>
<body>
  <iframe src="/pdfs/american_west_mastery_pack_FULL.pdf" title="The American West Complete Course Mastery Exam Pack"></iframe>
</body>
</html>`;
  fs.writeFileSync(path.join(PUB_UNIT_DIR, 'mastery_pack_full.html'), landingHtml, 'utf8');
  fs.writeFileSync(path.join(ROOT_UNIT_DIR, 'mastery_pack_full.html'), landingHtml, 'utf8');

  console.log(`✅ Merged american_west_mastery_pack_FULL.pdf (${fullParsed.numpages} pages across 4 Mock Papers & Mark Schemes).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
