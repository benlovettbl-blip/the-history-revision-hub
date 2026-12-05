/**
 * scripts/generate_warfare_british_society_mastery_pack.cjs
 *
 * Compiles the 3 Edexcel Paper 1 Option 12 (1HI0/12) 56-Mark Summative Mock Papers,
 * their 3 paired Teacher Mark Schemes & Grade 9 WAGOLLs, and the unified
 * Complete Course Mastery Exam Pack (`warfare_british_society_mastery_pack_FULL.pdf`).
 *
 * Strictly calibrated to Pearson Edexcel Paper 1 Option 12 Tariffs (52 Marks + 4 SPaG = 56 Marks, 1h 20m):
 *  - SECTION A: London and the Second World War, 1939–45 (16 Marks)
 *      * Q1: Describe two features of... (a) [2m] + (b) [2m] = 4 marks
 *      * Q2(a): Study Sources A and B. How useful are Sources A and B for an enquiry into...? [8 marks]
 *      * Q2(b): Study Source [A/B]. How could you follow up Source [A/B] to find out more about...? [4 marks]
 *  - SECTION B: Warfare and British society, c1250–present (36 Marks + 4 SPaG = 40 Marks)
 *      * Q3: Explain one way in which [X] in [Era A] was similar to / different from [X] in [Era B]. [4 marks]
 *      * Q4: Explain why... [12 marks + 2 stimulus bullets + own knowledge]
 *      * Q5 OR Q6: "[Statement]." How far do you agree? [16 marks + 4 SPaG = 20 marks, choice of 1 of 2]
 *
 * Outputs (100% URL-matched to `unit_resources_catalog.js` and strictly < 24 MiB):
 *  - public/pdfs/mocks/warfare_british_society/warfare_british_society_mock_{1..3}_paper.pdf (16/16 pages via pdf-parse)
 *  - public/pdfs/mocks/warfare_british_society/warfare_british_society_mock_{1..3}_markscheme.pdf
 *  - public/pdfs/warfare_british_society_mastery_pack_FULL.pdf
 *  - HTML mirrors in public/units/warfare_british_society/ & units/warfare_british_society/
 */

const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { PDFDocument } = require('pdf-lib');

const ROOT = path.resolve(__dirname, '..');
const PUB_UNIT_DIR = path.join(ROOT, 'public', 'units', 'warfare_british_society');
const ROOT_UNIT_DIR = path.join(ROOT, 'units', 'warfare_british_society');
const MOCK_PDF_DIR = path.join(ROOT, 'public', 'pdfs', 'mocks', 'warfare_british_society');
const PUB_PDF_DIR = path.join(ROOT, 'public', 'pdfs');
const MAX_PDF_BYTES = 24 * 1024 * 1024;

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const BARCODE_SVG = `
  <div style="display: flex; flex-direction: column; align-items: center; gap: 2px;">
    <svg width="220" height="26" viewBox="0 0 220 26" xmlns="http://www.w3.org/2000/svg">
      <rect x="0" y="0" width="220" height="26" fill="#ffffff"/>
      <rect x="5" y="0" width="3" height="26" fill="#000000"/>
      <rect x="11" y="0" width="2" height="26" fill="#000000"/>
      <rect x="18" y="0" width="4" height="21" fill="#000000"/>
      <rect x="25" y="0" width="2" height="21" fill="#000000"/>
      <rect x="31" y="0" width="5" height="21" fill="#000000"/>
      <rect x="40" y="0" width="2" height="21" fill="#000000"/>
      <rect x="46" y="0" width="3" height="21" fill="#000000"/>
      <rect x="54" y="0" width="5" height="21" fill="#000000"/>
      <rect x="63" y="0" width="2" height="21" fill="#000000"/>
      <rect x="69" y="0" width="4" height="21" fill="#000000"/>
      <rect x="78" y="0" width="2" height="21" fill="#000000"/>
      <rect x="84" y="0" width="5" height="21" fill="#000000"/>
      <rect x="94" y="0" width="3" height="21" fill="#000000"/>
      <rect x="101" y="0" width="2" height="21" fill="#000000"/>
      <rect x="108" y="0" width="4" height="21" fill="#000000"/>
      <rect x="116" y="0" width="3" height="21" fill="#000000"/>
      <rect x="124" y="0" width="5" height="21" fill="#000000"/>
      <rect x="133" y="0" width="2" height="21" fill="#000000"/>
      <rect x="139" y="0" width="4" height="21" fill="#000000"/>
      <rect x="148" y="0" width="3" height="21" fill="#000000"/>
      <rect x="155" y="0" width="2" height="21" fill="#000000"/>
      <rect x="162" y="0" width="5" height="21" fill="#000000"/>
      <rect x="171" y="0" width="3" height="21" fill="#000000"/>
      <rect x="178" y="0" width="4" height="21" fill="#000000"/>
      <rect x="186" y="0" width="2" height="21" fill="#000000"/>
      <rect x="193" y="0" width="5" height="21" fill="#000000"/>
      <rect x="202" y="0" width="2" height="21" fill="#000000"/>
      <rect x="208" y="0" width="2" height="26" fill="#000000"/>
      <rect x="213" y="0" width="3" height="26" fill="#000000"/>
    </svg>
    <div style="font-family: 'Courier New', monospace; font-size: 7.2pt; font-weight: bold; letter-spacing: 2px;">
      H R H - 1 H I 0 - 1 2 - M O C K
    </div>
  </div>`;

const MOCK_PAPERS = [
  {
    num: 1,
    paperId: 'warfare_british_society_mock_1_paper',
    msId: 'warfare_british_society_mock_1_markscheme',
    seriesLabel: 'Hub Summative Mock Paper 1',
    subtitle: 'London 1939–40 Shelters & Docks, Medieval/Early Modern Civilians, Falkirk/Agincourt & Weapons vs Reform',
    q1: {
      tag: 'Section A • Historic Environment: London and the Second World War, 1939–45',
      aPrompt: 'Describe one feature of the evacuation of London children in September 1939.',
      bPrompt: 'Describe one feature of Anderson shelters provided for London households before the Blitz.',
      aModel:
        'One feature of the September 1939 evacuation under Operation Pied Piper was its vast organised transfer of roughly 600,000 London schoolchildren and mothers from danger zones within days. Wearing cardboard name labels and carrying gas-mask boxes at mainline stations, evacuees boarded special trains to rural villages, though half returned home during the quiet "Phoney War" winter.',
      bModel:
        'One feature of Anderson shelters was their simple corrugated-steel back-garden construction built to protect ordinary Londoners from blast splinters. Six curved galvanised steel sheets bolted over a four-foot trench buried under earth protected against debris—though clay water tables near the East End docks frequently flooded trenches ankle-deep.',
    },
    q2a: {
      enquiry: 'the impact of bombing on East London docks and early shelter use during September 1940',
      sourceA: {
        attribution:
          'Source A: From the logbook of an Auxiliary Fire Service officer stationed at Surrey Commercial Docks in Bermondsey on Black Saturday, 7 September 1940.',
        text: 'At five o’clock three hundred German bombers roared straight up the sunlit Thames bends, tipping high-explosive bombs and magnesium incendiaries over stacked Baltic pine, rubber warehouses, and sugar stores. Heat cracked our hose brass while blazing oil poured off barges into the river, turning the whole East End skyline crimson so night crews steered simply by following the glare from twenty miles outside London.',
      },
      sourceB: {
        attribution:
          'Source B: From a Stepney resident’s diary describing Tube station platform nights during the second week of September 1940.',
        text: 'Ministers insisted deep Tube platforms must stay clear for trains, yet after three sleepless nights watching street bricks crumble we queued with rolled blankets at Liverpool Street station, bought a 1½d penny platform ticket at the barrier, and refused to climb back up until dawn—laying our children side by side beside the live rail while trains still brushed past.',
      },
      model:
        '<strong>Source A</strong> is highly useful for showing the devastating industrial scale and physical danger of the Black Saturday dockland assault on 7 September 1940. Its content details 300 German bombers using the winding Thames as a visual guide over Bermondsey and East End wharves, where magnesium incendiaries ignited timber, rubber, and sugar warehouses into a fireball visible twenty miles away. From own knowledge, London handled over 40% of UK imports and German airfields in occupied France lay just thirty minutes away, making the Isle of Dogs, Stepney, and Victoria Docks prime targets from 7 September onward—forcing Auxiliary Fire Service (AFS) crews into 57 consecutive nights of exhausting firefighting. Written immediately by an operational AFS officer inside the dock inferno, Source A provides authentic eyewitness detail—though as one Bermondsey station log, it omits what happened to homeless dockers’ families outside the warehouse gates.<br><br><strong>Source B</strong> complements Source A directly by revealing how working-class Londoners forced Whitehall to reverse its opposition to Tube shelters in September 1940. The Stepney diarist describes traumatised families buying 1½d platform tickets at Liverpool Street and refusing to leave, sleeping beside live tracks despite ministerial warnings. Contextual knowledge confirms that flooded East End Anderson shelters and flimsy lime-mortar street surface shelters drove up to 177,000 Londoners underground across 79 stations, compelling Whitehall to install three-tier bunks, medical posts, and WVS tea trolleys. While Source B captures grassroots East End determination authentically, a private diary reflects only one family’s nightly experience rather than the entire capital—and together Sources A and B balance frontline firefighting with civilian shelter defiance.',
    },
    q2b: {
      sourceLetter: 'B',
      enquiry: 'conditions inside London Underground station shelters during the 1940–41 Blitz',
      detail:
        '“we queued with rolled blankets at Liverpool Street station, bought a 1½d penny platform ticket at the barrier, and refused to climb back up until dawn.”',
      question:
        'How quickly did London Passenger Transport Board and Ministry of Health inspectors install tiered bunks, toilets, and nursing posts inside Tube stations after September 1940?',
      sourceType:
        'Ministry of Home Security and Ministry of Health shelter inspection logs (TNA HO 186 / MH 76) alongside London Passenger Transport Board stationmaster occurrence books.',
      howHelps:
        'Inspecting official government shelter returns alongside stationmaster logs establishes exact dates for bunk installation, platform capacity counts, and public health conditions across London’s 79 shelter stations.',
    },
    q3: {
      stem: 'Explain one way in which the impact of warfare on civilians in the medieval period (c1250–c1500) was similar to that in the early modern period (c1500–c1700).',
      model:
        'One key similarity was that armies across both eras drained rural communities of food, money, and homes through compulsory seizures and punitive war taxation. Between c1250 and c1500, English royal purveyors seized grain and carts at cut prices while Parliament’s heavy wool and poll taxes ignited the 1381 Peasants’ Revolt alongside destructive chevauchée border raids. Similarly, during the 1642–51 English Civil Wars, both Parliamentarian and Royalist armies imposed harsh weekly Monthly Assessments, quartered hungry troops inside villagers’ cottages under "free quarter" without immediate cash, and starved besieged towns such as Colchester (1648).',
    },
    q4: {
      stem: 'Explain why English armies achieved decisive victories at the Battles of Falkirk (1298) and Agincourt (1415).',
      stimulus: ['tactical use of the longbow', 'choice of terrain and enemy mistakes'],
      model:
        'First, the unmatched rapid firepower of Welsh and English <strong>longbowmen</strong> shattered larger enemy forces before decisive hand-to-hand blows could land. Trained weekly under royal archery laws (from the 1285 Statute of Winchester through Edward III’s Sunday practice decrees), six-foot yew bows loosed 10–15 armour-piercing bodkin arrows per minute past 250 yards—tearing gaps through William Wallace’s static spear schiltrons at Falkirk (1298) and halting heavy French knights and crossbows at Agincourt (1415).<br><br>Second, astute royal <strong>choice of terrain</strong> multiplied English numerical disadvantages into deadly traps. At Falkirk, Edward I pulled back impulsive feudal earls after swampy ground broke their initial cavalry charge, calmly coordinating archers with cavalry once Scottish schiltrons fractured. At Agincourt on 25 October 1415, Henry V anchored his 6,000 archers behind angled sharpened wooden stakes between dense Agincourt and Tramecourt woods across waterlogged autumn ploughland, funnelling French forces into a narrow muddy killing ground.<br><br>Finally, acute <strong>enemy mistakes</strong> magnified English discipline at both battles. At Falkirk, Scottish knights fled the field early and left Wallace’s infantry ring exposed without cavalry protection; at Agincourt, quarrelsome French nobles crammed 60–80 lb armoured men-at-arms too tightly into front ranks and charged straight onto staked mud where panicked wounded horses trampled friendly footmen. Combining disciplined missile fire, defensive ground, and enemy blunders produced two decisive victories.',
    },
    q5: {
      stem: '‘Changes in weaponry were the main reason why the nature of warfare changed in the period c1700–present.’ How far do you agree? Explain your answer.',
      stimulus: ['Minié rifles, machine guns, tanks and precision weapons', 'transport, communications and command reforms'],
      model:
        'New weaponry unquestionably transformed combat lethality between c1700 and the present—shifting battles from Waterloo’s smoothbore squares to industrial trenches and remote drone strikes—yet industrial transport, instant communications, and state leadership decided how swiftly armies could deploy, supply, and control those weapons.<br><br>On one side, escalating firearm, artillery, and high-tech breakthroughs forced radical tactical change in every century. At Waterloo (1815), soldiers fought standing upright in close squares with smoothbore Brown Bess flintlocks inaccurate past 100 yards; by the 1850s–80s, Bessemer steel factories, conical Minié rifles hitting targets past 900 yards, breech-loaders, and Maxim guns drove infantry flat into cover. In the 20th century, Vickers machine guns firing 600 rounds per minute forced deep Western Front trench grids at the Somme (1916), Mark I–IV tanks broke barbed wire, Chain Home radar and atomic/Trident nuclear deterrents prevented conventional invasion, and GPS laser-guided weapons reshaped Iraq (2003).<br><br>On the other side, logistics, communications, and command organisation reshaped warfare just as profoundly—often dictating whether new weapons worked effectively. Steam troopships, Balaclava’s supply railway, and electric telegraphs first sustained industrial siege warfare in Crimea (1854–56); W.H. Russell’s press exposures forced Edward Cardwell’s 1868–81 reforms ending aristocratic commission purchase so trained officers led modern troops. Likewise, at the Somme (1916), early British casualties stemmed not only from German machine guns but from General Haig’s rigid creeping timelines and poor shell fuzes before 1918 combined-arms mastery—while modern Iraq War surveillance depended on global satellites and instant TV scrutiny.<br><br>Overall, weaponry drove tactical adaptation on the ground, especially after 1850, yet transport, telegraph/satellite networks, and professional command determined how nations waged war.',
    },
    q6: {
      stem: '‘Edward Cardwell’s army reforms (1868–81) were the most significant turning point in how British soldiers were recruited and trained in the years c1250–present.’ How far do you agree? Explain your answer.',
      stimulus: ['abolishing purchase and introducing short service (1871)', 'conscription and the New Model Army'],
      model:
        'Edward Cardwell’s 1868–81 reforms marked a decisive Victorian breakthrough by tearing down aristocratic rank-buying and creating professional peacetime regiments, yet across c1250–present, Cromwell’s 1645 New Model Army and the 1916–60 shift to mass state conscription transformed recruitment and training on an even wider national scale.<br><br>Cardwell’s achievement between 1868 and Childers’s 1881 follow-ups was genuinely transformative for Britain’s standing army. Before 1871, rich nobles bought officer commissions over experienced veterans while desperate privates endured brutal 21-year life contracts, army branding, and flogging—producing Crimean blunders like the Light Brigade disaster exposed by W.H. Russell. Abolishing commission purchase in 1871 introduced competitive exams and merit promotion; cutting service to six active years plus six reserve widened recruiting; ending peacetime flogging and branding lifted soldiers’ status; and linking paired battalions to local county towns fostered pride.<br><br>However, earlier reforms had already pioneered permanent professional discipline before Cardwell. In 1645, Parliament’s Self-Denying Ordinance and New Model Army removed noble MPs from top command, promoted cavalry leaders like Oliver Cromwell on ability, introduced uniform redcoat drill under Fairfax, and paid 22,000 troops reliably from Westminster taxes—followed in 1689 by the Bill of Rights securing parliamentary control over standing forces.<br><br>Above all, the twentieth century brought far deeper national upheaval than Victorian voluntary recruitment. Faced with Somme-scale attrition in 1916, Parliament abandoned volunteer Pals battalions for compulsory male conscription under the Military Service Act, adding unmarried women from 1941 and peacetime National Service until 1960 before nuclear deterrence and high-tech surveillance produced today’s all-professional ~46,000-troop expeditionary forces. Overall, Cardwell modernised Britain’s permanent volunteer army, but 1916 total conscription reshaped recruitment across the whole nation.',
    },
  },
  {
    num: 2,
    paperId: 'warfare_british_society_mock_2_paper',
    msId: 'warfare_british_society_mock_2_markscheme',
    seriesLabel: 'Hub Summative Mock Paper 2',
    subtitle: 'London 1940–45 V1/V2 & Morale, Medieval vs Waterloo Tactics, Naseby & Wartime Conscription',
    q1: {
      tag: 'Section A • Historic Environment: London and the Second World War, 1939–45',
      aPrompt: 'Describe one feature of German V1 and V2 attacks on London during 1944–45.',
      bPrompt: 'Describe one feature of the Bethnal Green Underground shelter disaster (3 March 1943).',
      aModel:
        'One feature was the sharp difference in warning time between unmanned V1 "Doodlebug" flying bombs and supersonic V2 rockets. Beginning in June 1944, ~2,400 pulse-jet V1s sputtered audibly before cutting engines and gliding down, whereas from 8 September 1944, 3,500 mph V2s plunged silently from the stratosphere without sirens—killing 168 shoppers inside Deptford’s Woolworths on 25 November 1944.',
      bModel:
        'One feature of the Bethnal Green disaster on 3 March 1943 was how sudden panic in a unlit staircase caused Britain’s worst single civilian air-raid loss without any enemy bomb falling. When a new Z-battery anti-aircraft rocket fired noisily in Victoria Park during a blackout alert, crowds surging down nineteen narrow steps stumbled over a fallen woman holding a child—crushing 173 people to death.',
    },
    q2a: {
      enquiry: 'civilian morale and government propaganda and censorship during the Blitz (1940–43)',
      sourceA: {
        attribution:
          'Source A: Adapted official caption accompanying Fred Morley’s staged Ministry of Information (MOI) photograph of a London milkman climbing past blazing fire hoses, October 1940.',
        text: 'Even after Nazi night raiders blasted half a block of shops in central London before dawn, milkman Walter Burford refused to pause his morning round—stepping calmly over smouldering rubble crates in spotless white coat to leave fresh pints on his customers’ doorsteps, proving Londoners remain unbroken and unbowed.',
      },
      sourceB: {
        attribution:
          'Source B: Extract from a confidential Mass Observation investigator’s field report recorded inside Stepney and Poplar street queues, September 1940.',
        text: 'Many East End women openly scoff at upbeat wireless news claiming light local damage when their entire terrace lies in brick dust. Crowds demand deep safe shelters from Whitehall immediately, yet despite sharp bitterness over unequal West End hotels versus flooded backyard Andersons, neighbours keep sharing tea kettles and turning out cleanly for dock shifts.',
      },
      model:
        '<strong>Source A</strong> is useful for revealing how the Ministry of Information (MOI) constructed uplifting propaganda to project cheerful "Blitz Spirit" at home and in America. Its content presents a calm London milkman stepping across smoking rubble in clean coat to deliver bottles, framing daily duty as unbroken civilian courage. Own knowledge explains why Whitehall needed such images: ministers feared mass panic would collapse factory output, so MOI posters ("Keep Calm and Carry On") and D-Notices censored fatal casualties like South Hallsville School (1940) while photographer Fred Morley’s famous milkman shot was actually carefully posed using an assistant wearing a borrowed coat—limiting its value as raw street reality.<br><br><strong>Source B</strong> is exceptionally valuable because it exposes authentic public scepticism behind official censorship alongside genuine community resilience. Writing confidentially for Mass Observation, the Stepney investigator records East End women angrily mocking optimistic BBC news and demanding deep shelters over unfair West End comfort—yet still sharing kettles and turning up for dock shifts. Contextual knowledge confirms that Bethnal Greeners also hated class inequality during the early Blitz, as when Stepney protesters marched into the Savoy Hotel shelter demanding protection, forcing officials to upgrade Tube bunks and Mickey’s shelter. Because Mass Observation reports stayed confidential rather than published for propaganda, Source B offers highly reliable balance beside Source A’s staged MOI message.',
    },
    q2b: {
      sourceLetter: 'B',
      enquiry: 'genuine working-class attitudes toward Blitz news coverage and shelter inequality in 1940–41',
      detail:
        '“Many East End women openly scoff at upbeat wireless news claiming light local damage when their entire terrace lies in brick dust.”',
      question:
        'How widespread were East End complaints about censored casualty reports and unequal hotel versus street shelter provision across September–November 1940?',
      sourceType:
        'Confidential Mass Observation Blitz diaries and Home Intelligence weekly morale reports (University of Sussex Mass Observation Archive / TNA INF 1/292).',
      howHelps:
        'Comparing daily Home Intelligence summaries with unedited Mass Observation diaries across Stepney, Poplar, and West Ham measures how far anger remained common and whether deep shelter reforms eased bitterness.',
    },
    q3: {
      stem: 'Explain one way in which infantry combat at the Battle of Waterloo (1815) was different from pitched battles in the medieval period (c1250).',
      model:
        'One major difference was that disciplined infantry at Waterloo repelled heavy cavalry charges themselves using smoothbore muskets, bayonets, and hollow four-rank squares rather than relying on mounted knights or longbows. In c1250, heavy feudal horsemen using lance shock charges dominated unprotected peasant levies armed with simple spears and bills. By contrast, at Waterloo in June 1815, Wellington’s infantry formed four-deep bayonet "hedgehogs" along Mont Saint Jean’s reverse slope, shooting down Marshal Ney’s unsupported cavalry charges at close range with Brown Bess muskets.',
    },
    q4: {
      stem: 'Explain why the New Model Army defeated King Charles I’s forces at the Battle of Naseby (14 June 1645).',
      stimulus: ['disciplined organisation of Cromwell’s Ironsides', 'Prince Rupert’s cavalry tactics and enemy blunders'],
      model:
        'First, superior professional preparation and the tight battlefield discipline of <strong>Cromwell’s Ironsides</strong> turned crisis into crushing victory. Created through the 1645 Self-Denying Ordinance and central Westminster taxation, Sir Thomas Fairfax’s 14,000-man redcoat force had drilled thoroughly before Naseby. When Oliver Cromwell’s 3,600 Ironsides routed Royalist northern horse on Parliament’s right wing, strict drill kept them together to wheel sharply onto Charles’s exposed infantry centre.<br><br>Second, <strong>Prince Rupert’s cavalry tactics</strong> squandered King Charles’s strongest striking arm at the decisive hour. After breaking Henry Ireton’s Parliamentarian left wing, Rupert’s excited Royalist horsemen galloped roughly two miles behind enemy lines to loot baggage wagons near Naseby village—leaving their hard-pressed Royalist infantry totally stripped of flanking horse cover for an entire critical hour.<br><br>Finally, smart terrain use and firepower coordination under Fairfax sealed the battle. Concealing second-line reserves safely behind a reverse ridge protected Parliament’s centre after initial Royalist pushes, while Colonel John Okey’s dragoons dismounted behind Sulby Hedges to pour flanking carbine fire onto Royalists. Combined with holding roughly 14,000 troops against ~9,000 Royalists, tighter Parliamentarian control destroyed the King’s last main field army.',
    },
    q5: {
      stem: '‘Government conscription was the most important factor changing the experience of civilians in wartime in the period c1900–present.’ How far do you agree? Explain your answer.',
      stimulus: ['Military Service Acts (1916, 1939, 1941)', 'rationing, air raids and 24-hour war reporting'],
      model:
        'Compulsory state conscription transformed millions of ordinary civilian households from 1916 to 1960—including young men, women from 1941, and Conscientious Objectors—yet direct enemy air raids, strict Home Front rationing under DORA, and modern uncensored television coverage reshaped daily civilian life just as deeply across c1900–present.<br><br>Unquestionably, legal conscription pulled every family into state military service. Following massive volunteer losses on the Western Front, the 1916 Military Service Act drafted male civilians into trenches while ~16,500 Conscientious Objectors faced hostile military tribunals and brutal hard labour in Dartmoor Prison. In the Second World War, smoother 1939 conscription paired with fairer civilian CO tribunals (~60,000 COs) and the historic 1941 conscription of unmarried women into ATS radar units and war factories, followed by peacetime National Service until 1960.<br><br>However, civilians remaining at home faced equally sweeping upheaval through DORA, rationing, and direct aerial bombardment. Both World Wars suspended laissez-faire freedoms: rationing coupons controlled meat, butter, sugar, clothing, and fuel until 1954; nearly 900,000 WWI "munitionettes" risked TNT poisoning; and Enemy Zeppelin, Blitz, and V1/V2 raids killed over 60,000 British civilians in WWII—normalising gas masks, evacuation, and blackouts—followed after 1945 by Cold War nuclear fallout fear and CND marches.<br><br>Furthermore, since ending National Service in 1960, Britain fought with smaller all-volunteer forces, meaning most civilians experienced wars like Iraq (2003) via instant 24-hour television footage sparking a million-strong London protest march rather than draft cards. Overall, conscription redefined civilian duty between 1916 and 1960, while Total War home mobilisation and media reshaped society across the whole century.',
    },
    q6: {
      stem: '‘Individual commanders had the greatest influence on the outcomes of battles in the period c1250–c1700.’ How far do you agree? Explain your answer.',
      stimulus: ['Edward I, Henry V and Oliver Cromwell', 'weaponry, discipline and enemy errors'],
      model:
        'Outstanding commanders such as Edward I, Henry V, and Oliver Cromwell repeatedly dictated victory between c1250 and c1700 through ground choice and tactical patience, yet they only succeeded because reliable weapons systems, central state pay, and serious enemy blunders gave them decisive tools to exploit.<br><br>On one hand, individual leadership repeatedly reversed inferior numbers on medieval and early modern fields. At Falkirk (1298), Edward I kept cool tactical control after reckless earls faltered in boggy ground, drawing cavalry clear so archers broke William Wallace’s schiltrons. At Agincourt (1415), Henry V survived Harfleur’s dysentery retreat and carefully sited his 6,000 archers behind sharpened stakes flanked by woods on slick mud. Likewise, at Naseby (1645), Sir Thomas Fairfax hid infantry reserves behind a ridge while Oliver Cromwell’s iron restraint wheeled his Ironsides back onto Royalist foot instead of chasing fleeing horse.<br><br>On the other side, superior weaponry, financial infrastructure, and rival mistakes were equally critical. Neither Edward I nor Henry V could have won without Welsh six-foot yew longbows shooting 10–15 bodkins per minute—nor without paid indenture contracts (from 1327) and Westminster taxes funding the 1645 New Model Army so soldiers stayed drilled and fed. Moreover, Scottish knights deserting Wallace at Falkirk, proud French nobles crushing themselves into Agincourt mud, and Prince Rupert looting Fairfax’s baggage train at Naseby handed victories away.<br><br>Overall, weaponry and state funding built winning armies by c1700, yet decisive commanders remained the vital spark turning good soldiers and ground into historic victories.',
    },
  },
  {
    num: 3,
    paperId: 'warfare_british_society_mock_3_paper',
    msId: 'warfare_british_society_mock_3_markscheme',
    seriesLabel: 'Hub Summative Mock Paper 3',
    subtitle: 'London 1940–45 Palace & Dig for Victory, Crimea vs Iraq Reporting, 1800s Technology & CO Attitudes',
    q1: {
      tag: 'Section A • Historic Environment: London and the Second World War, 1939–45',
      aPrompt: 'Describe one feature of the role of the Royal Family and Churchill’s Cabinet War Rooms in London (1939–45).',
      bPrompt: 'Describe one feature of how public spaces in London were used for the ‘Dig for Victory’ campaign.',
      aModel:
        'One feature was visible solidarity in remaining inside central London during bombardment rather than evacuating leaders. When German bombs hit Buckingham Palace in September 1940, Queen Elizabeth remarked she could now "look the East End in the face", while Churchill directed strategy beneath Whitehall inside the heavily concrete-slabbed Cabinet War Rooms.',
      bModel:
        'One feature of ‘Dig for Victory’ was digging up famous London landmarks, royal parks, and dry castle moats to grow potatoes, cabbages, and onions against U-boat food blockades. Civilians planted plots across Hyde Park, Victoria Park, Kensington Gardens, and even the dry Tower of London moat, while East Enders farmed cleared terrace bomb rubble.',
    },
    q2a: {
      enquiry: 'local East End shelter conditions and civilian safety failures during the 1940 Blitz',
      sourceA: {
        attribution:
          'Source A: From the 1940 report of Lord Horder’s Government Committee inspecting Stepney’s unofficial ‘Mickey’s shelter’ beneath Fruit and Wool Exchange arches.',
        text: 'Five thousand local men, women, and young children pack these dimly lit concrete arches nightly without ventilation fans or hot stoves. Volunteer marshal "Mickey" Davis has whitewashed stone pillars, arranged orderly blanket bays, and enlisted first-aid nurses—showing extraordinary local self-help—yet without immediate Whitehall bunks and inoculation, winter diphtheria threatens disaster.',
      },
      sourceB: {
        attribution:
          'Source B: Testimony recalled by a survivor of the South Hallsville School bombing in Canning Town, West Ham, 10 September 1940.',
        text: 'Over six hundred bombed-out West Ham neighbours waited on school desks late into Tuesday evening after council buses promised to evacuate us never turned up in the blackout. At 3.45 a.m. a parachute mine detonated straight on the school building, collapsing floors onto sleeping families while rescue teams dug for days; papers reported barely forty-odd dead instead of the hundreds missing.',
      },
      model:
        '<strong>Source A</strong> is highly useful for showing both grassroots Stepney shelter ingenuity and dangerous overcrowding in late 1940. Lord Horder’s inspection documents up to 5,000 residents squeezing beneath Fruit and Wool Exchange arches where volunteer tenant marshal "Mickey" Davis organised whitewashed pillars, blanket spaces, and nurse stations despite zero initial Whitehall heating or toilets. Contextual knowledge confirms that communist-led Stepney Tenants Defence activists kept local shelters clean and ordered until pressure forced Whitehall to roll out tiered bunks and winter medical care across East London. Because Source A is an official medical committee inspection (Cmd. 6234), its observations on health risks carry strong reliability—though it views residents briefly from outside rather than capturing evacuee terror.<br><br><strong>Source B</strong> reveals the tragic human cost when local council evacuation plans broke down and official press censorship hid full losses at South Hallsville School in September 1940. The Canning Town survivor describes 600+ homeless families left stranded inside West Ham schoolrooms waiting for promised buses until a parachute mine collapsed the building, noting newspapers printed far fewer deaths than occurred. From own knowledge, D-Notices and voluntary press caution concealed real figures of hundreds killed at South Hallsville (and later 173 at Bethnal Green in 1943) to prevent widespread morale collapse. Even though recalled later and emotionally charged, Source B captures essential local truth missing from censored wartime headlines—pairing powerfully with Horder’s official inspection.',
    },
    q2b: {
      sourceLetter: 'A',
      enquiry: 'how Stepney local councils and volunteer marshals improved shelter health in 1940–41',
      detail:
        '“without immediate Whitehall bunks and inoculation, winter diphtheria threatens disaster.”',
      question:
        'When and how were triple-tier bunks, ventilation fans, and diphtheria jabs installed inside Stepney shelters following Lord Horder’s autumn 1940 recommendations?',
      sourceType:
        'Stepney Borough Council Civil Defence Committee minutes (Tower Hamlets Local History Archive) paired with Ministry of Health circular files (TNA MH 76).',
      howHelps:
        'Cross-referencing borough council committee orders with MH 76 health returns confirms installation dates, expenditure on stoves and toilets, and falling sickness rates inside East End shelters across winter 1940–41.',
    },
    q3: {
      stem: 'Explain one way in which war reporting during the Crimean War (1854–56) was different from war reporting during the Iraq War (2003).',
      model:
        'One striking difference was the speed and vividness of media reaching British homes and its impact on immediate protest. During the Crimean War (1854–56), W.H. Russell telegraphed printed text dispatches to The Times days after battles while Roger Fenton took posed monochrome glass plates excluding dead soldiers. By the 2003 Iraq War, embedded 24-hour satellite television crews beamed live colour combat footage, bombing strikes, and casualty debates instantaneously into living rooms—fuelling unprecedented scrutiny and a million-strong London anti-war march before invasion began.',
    },
    q4: {
      stem: 'Explain why industrial technology transformed British warfare in the period c1700–c1900.',
      stimulus: ['steel mass-production, Minié rifles and breech-loaders', 'steam railways and the electric telegraph'],
      model:
        'First, <strong>steel mass-production, Minié rifles, and brass breech-loaders</strong> revolutionised infantry range, firing speed, and survival tactics. At Waterloo (1815), troops relied on inaccurate smoothbore Brown Bess flintlocks under 100 yards; after 1850, Bessemer steel factories and Enfield workshops armed Britain with conical Minié bullets killing accurately past 900 yards (demonstrated at Balaclava’s "Thin Red Line") and brass-cartridge breech-loaders letting soldiers reload rapidly lying prone behind cover rather than upright.<br><br>Second, <strong>steam railways and the electric telegraph</strong> transformed military logistics and government accountability. Steamships and Britain’s seven-mile Balaclava railway fed heavy siege guns in Crimea continuously, while electric telegraph wires flashed orders across continents—and also enabled W.H. Russell’s critical Times dispatches to expose officer blunders and freezing Scutari hospitals straight to London readers.<br><br>Finally, smokeless cordite, percussion artillery shells, and Hiram Maxim’s automatic machine gun by the 1880s ended classic redcoat line formations altogether. Together, factory metallurgy, steam transport, and instant wiring replaced hand-crafted eighteenth-century battlefields with deadly mechanised war.',
    },
    q5: {
      stem: '‘High-tech weaponry was the main reason Britain experienced far fewer military casualties in the Iraq War (2003) than during the Battle of the Somme (1916).’ How far do you agree? Explain your answer.',
      stimulus: ['laser-guided bombs, stealth bombers and satellite drones', 'war of attrition on the Somme and professional all-volunteer forces'],
      model:
        'Precision laser-guided missiles, stealth aviation, and satellite surveillance drones vastly reduced direct British troop exposure in Iraq (2003) compared with 1916 trench assaults, yet the fundamental shift away from mass industrial wars of attrition against equal artillery powers explains the staggering casualty gap just as much.<br><br>Unquestionably, precision high-tech warfare prevented mass infantry slaughter in 2003. During conventional invasion phases in Iraq, satellite GPS navigation, thermal night sights, stealth aircraft, and laser-guided missiles crippled Iraqi command posts and armour from miles off before ~46,000 British troops engaged—allowing rapid advances with minimal conventional combat losses (~33 British fatalities during initial invasion). By contrast, Somme troops in 1916 lacked wireless radios or working tanks on Day One, walking behind unreliable shrapnel barrages directly into uncut German wire and Vickers machine guns firing 600 rounds a minute.<br><br>However, the strategic character of the two enemies and army recruitment differed profoundly. On 1 July 1916, Britain’s massive civilian Kitchener volunteer army attacked deeply fortified German concrete chalk dugouts across twenty-five miles of static trench attrition—losing 57,470 British casualties on Day One and ~420,000 overall before General Haig’s 1918 combined-arms doctrine perfected infantry-tank-artillery coordination. Iraq in 2003 pitted an elite professional coalition against an isolated, bombed-out state army lacking air cover—yet even high-tech drones later struggled against prolonged street insurgency and IEDs after 2003.<br><br>Overall, satellite precision weaponry lowered direct combat exposure sharply, yet fighting an asymmetrical campaign rather than industrial trench attrition was equally decisive.',
    },
    q6: {
      stem: '‘Attitudes in British society toward military recruitment and conscientious objectors changed completely between c1500 and the present.’ How far do you agree? Explain your answer.',
      stimulus: ['compulsory parish musters and 1916 white feathers', '1939 civilian tribunals and post-1960 professional volunteerism'],
      model:
        'Public expectations around military duty changed dramatically across c1500–present—moving from forced parish compulsion and fierce WWI white-feather hostility to tolerant WWII civilian tribunals and an all-volunteer professional army—yet underlying class suspicions, tension between duty and liberty, and resistance to unpopular wars showed persistent continuity.<br><br>On one side, clear shifts in law and tolerance transformed British attitudes after 1916. Before 1700, Tudor Militia Acts, Pressed Men, and Clubmen protests bred resentment against forced soldiering; in 1916, Britain’s first Military Service Act sparked intense social shaming where women handed white feathers to civilian men and biased military tribunals sentenced "absolutist" Conscientious Objectors like Quakers to Dartmoor hard labour and lost votes. By 1939–45, public outrage forced fair civilian judges to allow nearly 60,000 COs into ambulance or farm service; peacetime National Service ended in 1960; and nuclear CND marches plus the 2003 million-strong Iraq anti-war protest proved anti-war dissent became mainstream democratic politics.<br><br>On the other side, deep continuities remained beneath changing recruitment methods. Throughout 1700–1900, upper-class families mocked poor private soldiers as rough "scum" until Cardwell ended 21-year pauper enlistment and flogging (1871–81), while even in WWII some newspaper letter columns still branded conscientious objectors as "shirkers" living safely behind frontline soldiers—just as patriotic volunteers and anti-war protestors clashed fiercely over Iraq in 2003.<br><br>Overall, state treatment of conscience and rejection of forced peacetime drafts changed profoundly after 1916, even if debates over civic duty versus personal morality never disappeared.',
    },
  },
];

function buildMockQuestionBookletHtml(mock) {
  const renderRuledLines = (n) => Array(n).fill('<div class="ruled-line"></div>').join('');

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

  // Page 2: Integrated Section A Sources Booklet (Sources A & B)
  const page2Sources = renderInteriorPage(
    2,
    `
      <div style="border-bottom: 2px solid #000; padding-bottom: 6px; margin-bottom: 10px; display: flex; justify-content: space-between; align-items: baseline;">
        <span style="font-size: 11pt; font-weight: 900; text-transform: uppercase;">Sources Booklet &bull; Section A: London and the Second World War, 1939–45</span>
        <span style="font-size: 8.5pt; font-weight: 700;">For use with Question 2(a) and Question 2(b)</span>
      </div>
      <div style="border: 1.5px solid #000; border-radius: 6px; padding: 11px 14px; margin-bottom: 14px; background: #fafafa;">
        <div style="font-size: 9pt; font-weight: 700; margin-bottom: 6px; line-height: 1.35;">${esc(mock.q2a.sourceA.attribution)}</div>
        <div style="font-family: Georgia, serif; font-size: 9.8pt; line-height: 1.52; border-top: 1px solid #cbd5e1; padding-top: 7px;">${esc(mock.q2a.sourceA.text)}</div>
      </div>
      <div style="border: 1.5px solid #000; border-radius: 6px; padding: 11px 14px; background: #fafafa;">
        <div style="font-size: 9pt; font-weight: 700; margin-bottom: 6px; line-height: 1.35;">${esc(mock.q2a.sourceB.attribution)}</div>
        <div style="font-family: Georgia, serif; font-size: 9.8pt; line-height: 1.52; border-top: 1px solid #cbd5e1; padding-top: 7px;">${esc(mock.q2a.sourceB.text)}</div>
      </div>
      <div style="margin-top: auto; font-size: 8.2pt; font-style: italic; color: #3f3f46; text-align: center;">
        Keep these two sources in view alongside your own knowledge of London and the Second World War (1939–45) when answering Questions 2(a) and 2(b).
      </div>
    `,
    true,
  );

  // Page 3: Section A — Question 1 (2 + 2 = 4 marks)
  const page3Q1 = renderInteriorPage(
    3,
    `
      <div style="background: #18181b; color: #fff; padding: 6px 12px; border-radius: 4px; font-size: 9.5pt; font-weight: 800; text-transform: uppercase; margin-bottom: 10px;">
        SECTION A: London and the Second World War, 1939–45 &bull; Answer Questions 1, 2(a) and 2(b) (16 Marks)
      </div>
      <div style="font-size: 10pt; font-weight: 700; margin-bottom: 10px;">
        <strong>1</strong> &nbsp;Describe <strong>two</strong> features of London and the Second World War, 1939–45.
      </div>
      <div style="margin-bottom: 14px;">
        <div style="display: flex; justify-content: space-between; font-size: 9.5pt; font-weight: 700; margin-bottom: 4px;">
          <span>(a) ${esc(mock.q1.aPrompt)}</span>
          <span style="white-space: nowrap; margin-left: 8px;">(2)</span>
        </div>
        ${renderRuledLines(8)}
      </div>
      <div>
        <div style="display: flex; justify-content: space-between; font-size: 9.5pt; font-weight: 700; margin-bottom: 4px;">
          <span>(b) ${esc(mock.q1.bPrompt)}</span>
          <span style="white-space: nowrap; margin-left: 8px;">(2)</span>
        </div>
        ${renderRuledLines(8)}
      </div>
      <div style="margin-top: auto; text-align: right; font-size: 8.5pt; font-weight: 700;">(Total for Question 1 = 4 marks)</div>
    `,
    true,
  );

  // Pages 4–5: Section A — Question 2(a) (8 marks)
  const page4Q2a = renderInteriorPage(
    4,
    `
      <div style="display: flex; justify-content: space-between; font-size: 10pt; font-weight: 700; margin-bottom: 6px; line-height: 1.38;">
        <span><strong>2 (a)</strong> Study Sources A and B on Page 2.<br>How useful are Sources A and B for an enquiry into ${esc(mock.q2a.enquiry)}? Explain your answer, using Sources A and B and your knowledge of the historical context.</span>
        <span style="white-space: nowrap; margin-left: 12px;">(8)</span>
      </div>
      ${renderRuledLines(18)}
    `,
    true,
  );

  const page5Q2aCont = renderInteriorPage(
    5,
    `
      <div style="font-size: 8.8pt; font-weight: 700; color: #52525b; margin-bottom: 4px;">Question 2(a) continued &mdash; Source Utility (Sources A &amp; B)</div>
      ${renderRuledLines(19)}
      <div style="margin-top: auto; text-align: right; font-size: 8.5pt; font-weight: 700;">(Total for Question 2(a) = 8 marks)</div>
    `,
    true,
  );

  // Page 6: Section A — Question 2(b) (4 marks)
  const page6Q2b = renderInteriorPage(
    6,
    `
      <div style="display: flex; justify-content: space-between; font-size: 10pt; font-weight: 700; margin-bottom: 10px; line-height: 1.38;">
        <span><strong>2 (b)</strong> Study Source ${esc(mock.q2b.sourceLetter)}.<br>How could you follow up Source ${esc(mock.q2b.sourceLetter)} to find out more about ${esc(mock.q2b.enquiry)}?<br>In your answer, you must give the question you would ask and the type of source you could use.</span>
        <span style="white-space: nowrap; margin-left: 12px;">(4)</span>
      </div>
      <div style="margin-bottom: 12px;">
        <div style="font-size: 9.2pt; font-weight: 700; margin-bottom: 3px;">Detail in Source ${esc(mock.q2b.sourceLetter)} that I would follow up:</div>
        ${renderRuledLines(3)}
      </div>
      <div style="margin-bottom: 12px;">
        <div style="font-size: 9.2pt; font-weight: 700; margin-bottom: 3px;">Question I would ask:</div>
        ${renderRuledLines(3)}
      </div>
      <div style="margin-bottom: 12px;">
        <div style="font-size: 9.2pt; font-weight: 700; margin-bottom: 3px;">What type of source I could use:</div>
        ${renderRuledLines(3)}
      </div>
      <div style="margin-bottom: 10px;">
        <div style="font-size: 9.2pt; font-weight: 700; margin-bottom: 3px;">How this might help answer my question:</div>
        ${renderRuledLines(3)}
      </div>
      <div style="margin-top: auto; display: flex; justify-content: space-between; font-size: 8.5pt; font-weight: 700; border-top: 1.5px solid #000; padding-top: 6px;">
        <span>(Total for Question 2(b) = 4 marks)</span>
        <span>TOTAL FOR SECTION A = 16 MARKS</span>
      </div>
    `,
    true,
  );

  // Page 7: Section B — Question 3 (4 marks)
  const page7Q3 = renderInteriorPage(
    7,
    `
      <div style="background: #18181b; color: #fff; padding: 6px 12px; border-radius: 4px; font-size: 9.5pt; font-weight: 800; text-transform: uppercase; margin-bottom: 10px;">
        SECTION B: Warfare and British society, c1250–present &bull; Answer Questions 3, 4 and EITHER 5 OR 6 (40 Marks)
      </div>
      <div style="display: flex; justify-content: space-between; font-size: 10pt; font-weight: 700; margin-bottom: 10px; line-height: 1.4;">
        <span><strong>3</strong> &nbsp;${esc(mock.q3.stem)}</span>
        <span style="white-space: nowrap; margin-left: 12px;">(4)</span>
      </div>
      ${renderRuledLines(15)}
      <div style="margin-top: auto; text-align: right; font-size: 8.5pt; font-weight: 700;">(Total for Question 3 = 4 marks)</div>
    `,
    true,
  );

  // Pages 8–9: Section B — Question 4 (12 marks)
  const page8Q4 = renderInteriorPage(
    8,
    `
      <div style="display: flex; justify-content: space-between; font-size: 10pt; font-weight: 700; margin-bottom: 6px; line-height: 1.38;">
        <span><strong>4</strong> &nbsp;${esc(mock.q4.stem)}</span>
        <span style="white-space: nowrap; margin-left: 12px;">(12)</span>
      </div>
      <div style="border: 1.2px solid #000; padding: 8px 12px; margin-bottom: 10px; background: #f9fafb; font-size: 9pt;">
        <div style="font-weight: 700; margin-bottom: 4px;">You may use the following in your answer:</div>
        <ul style="margin: 0 0 4px 18px; padding: 0;">
          <li>${esc(mock.q4.stimulus[0])}</li>
          <li>${esc(mock.q4.stimulus[1])}</li>
        </ul>
        <div style="font-weight: 700;">You must also use information of your own.</div>
      </div>
      ${renderRuledLines(14)}
    `,
    true,
  );

  const page9Q4Cont = renderInteriorPage(
    9,
    `
      <div style="font-size: 8.8pt; font-weight: 700; color: #52525b; margin-bottom: 4px;">Question 4 continued &mdash; Explain Why (12 Marks)</div>
      ${renderRuledLines(19)}
      <div style="margin-top: auto; text-align: right; font-size: 8.5pt; font-weight: 700;">(Total for Question 4 = 12 marks)</div>
    `,
    true,
  );

  // Page 10: Choice Prompt (Q5 vs Q6) + Start of Answer Area
  const page10Choice = renderInteriorPage(
    10,
    `
      <div style="background: #f4f4f5; border: 1.5px solid #000; padding: 7px 10px; font-size: 9.2pt; font-weight: 800; text-align: center; text-transform: uppercase; margin-bottom: 8px;">
        Answer EITHER Question 5 OR Question 6 &bull; Spelling, Punctuation &amp; Grammar (SPaG) Assessed (4 Marks)
      </div>
      <div style="border: 1.2px solid #000; padding: 8px 12px; margin-bottom: 8px; background: #fff;">
        <div style="font-weight: 800; text-transform: uppercase; font-size: 8.5pt; margin-bottom: 3px;">EITHER</div>
        <div style="display: flex; justify-content: space-between; font-size: 9.6pt; font-weight: 700; margin-bottom: 4px; line-height: 1.32;">
          <span><strong>5</strong> &nbsp;${esc(mock.q5.stem)}</span>
          <span style="white-space: nowrap; margin-left: 10px;">(16 + 4 SPaG)</span>
        </div>
        <div style="font-size: 8.6pt; padding-left: 14px;">
          You may use: &bull; ${esc(mock.q5.stimulus[0])} &nbsp;&bull;&nbsp; ${esc(mock.q5.stimulus[1])} &mdash; <strong>You must also use information of your own.</strong>
        </div>
      </div>
      <div style="border: 1.2px solid #000; padding: 8px 12px; margin-bottom: 10px; background: #fff;">
        <div style="font-weight: 800; text-transform: uppercase; font-size: 8.5pt; margin-bottom: 3px;">OR</div>
        <div style="display: flex; justify-content: space-between; font-size: 9.6pt; font-weight: 700; margin-bottom: 4px; line-height: 1.32;">
          <span><strong>6</strong> &nbsp;${esc(mock.q6.stem)}</span>
          <span style="white-space: nowrap; margin-left: 10px;">(16 + 4 SPaG)</span>
        </div>
        <div style="font-size: 8.6pt; padding-left: 14px;">
          You may use: &bull; ${esc(mock.q6.stimulus[0])} &nbsp;&bull;&nbsp; ${esc(mock.q6.stimulus[1])} &mdash; <strong>You must also use information of your own.</strong>
        </div>
      </div>
      <div style="font-size: 8.8pt; font-weight: 700; margin-bottom: 6px; display: flex; align-items: center; gap: 14px;">
        <span>Indicate which question you are answering by ticking a box:</span>
        <span>Question 5 <span class="tick-box"></span></span>
        <span>Question 6 <span class="tick-box"></span></span>
      </div>
      ${renderRuledLines(9)}
    `,
    true,
  );

  // Pages 11–14: Continuation pages for Q5/Q6
  const makeContPage = (pNum) =>
    renderInteriorPage(
      pNum,
      `<div style="font-size: 8.8pt; font-weight: 700; color: #52525b; margin-bottom: 4px;">Question 5 / Question 6 continued &mdash; Evaluative Essay (16 Marks + 4 SPaG)</div>
       ${renderRuledLines(19)}
       ${pNum === 14 ? '<div style="margin-top: auto; text-align: right; font-size: 8.5pt; font-weight: 700;">(Total for Question 5 or Question 6 = 20 marks)</div>' : ''}`,
      pNum < 15,
    );

  // Page 15: Extra lined space
  const page15Extra = renderInteriorPage(
    15,
    `
      <div style="font-size: 9pt; font-weight: 800; text-transform: uppercase; border-bottom: 1.5px solid #000; padding-bottom: 4px; margin-bottom: 6px;">
        ADDITIONAL SPACE (Write the Question Number clearly in the margin)
      </div>
      ${renderRuledLines(19)}
    `,
    true,
  );

  // Page 16: Pearson Official Paper End Page (with white-label footer)
  const page16End = renderInteriorPage(
    16,
    `
      <div style="border-bottom: 2px solid #000; padding-bottom: 8px; margin-bottom: 16px; font-weight: 900; font-size: 11pt; text-transform: uppercase;">
        BLANK PAGE / SPaG &amp; END-OF-PAPER REVIEW CHECKLIST
      </div>
      <div style="border: 1.5px solid #000; border-radius: 6px; padding: 14px 16px; background: #fafafa; font-size: 9.2pt; line-height: 1.55;">
        <div style="font-weight: 800; margin-bottom: 6px; text-transform: uppercase;">Before Handing In Your Booklet (4 SPaG Marks Available on Q5/Q6):</div>
        <ul style="margin: 0; padding-left: 18px;">
          <li><strong>Q1 (4m):</strong> Did you include one clear feature + one specific historical London WWII detail for BOTH (a) and (b)?</li>
          <li><strong>Q2(a) (8m):</strong> Did you evaluate <em>how useful</em> BOTH Sources A and B are using Content + Provenance (NOP) + Own Knowledge?</li>
          <li><strong>Q2(b) (4m):</strong> Did you pick a quote, write a matched question, name a genuine 1939–45 archive (e.g. TNA HO 186 / INF 1 / Mass Observation), and explain how it helps?</li>
          <li><strong>Q3 (4m):</strong> Did you compare BOTH eras inside one clear theme/criterion with specific detail from each period?</li>
          <li><strong>Q4 (12m):</strong> Did you write three PEEL causal paragraphs adding independent knowledge beyond the two stimulus bullets?</li>
          <li><strong>Q5/Q6 (16m + 4 SPaG):</strong> Did you weigh the stated factor against rival factors across the named period and reach a sustained final judgement?</li>
        </ul>
      </div>
      <div style="margin: auto 0; text-align: center; font-weight: 900; font-size: 11.5pt; letter-spacing: 0.8px; border: 2px solid #000; padding: 10px;">
        TOTAL FOR SECTION B = 40 MARKS &nbsp;&bull;&nbsp; TOTAL FOR PAPER = 56 MARKS
      </div>
      <div style="margin-top: auto; font-size: 7.8pt; color: #52525b; text-align: center;">
        Pearson Edexcel is a registered trademark of Pearson Education Ltd. Independent classroom mock created by The History Revision Hub; not endorsed by Pearson.
      </div>
    `,
    false,
  );

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${esc(mock.seriesLabel)} — Warfare &amp; British Society (1HI0/12)</title>
  <style>
    @page { size: A4; margin: 0; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 0;
      background: #e5e7eb;
      font-family: Arial, Helvetica, sans-serif;
      color: #000;
    }
    .page {
      width: 210mm;
      height: 297mm;
      background: #fff;
      margin: 0 auto 14px auto;
      position: relative;
      overflow: hidden;
      page-break-after: always;
      break-after: page;
    }
    .page:last-of-type { page-break-after: auto; break-after: auto; }
    @media print {
      body { background: #fff; }
      .page { margin: 0; }
    }
    .corner-reg-mark {
      position: absolute;
      top: 10mm;
      left: 10mm;
      width: 4.5mm;
      height: 4.5mm;
      background: #000;
    }
    .scanner-margin-zone {
      position: absolute;
      left: 0;
      top: 25mm;
      bottom: 25mm;
      width: 14mm;
      display: flex;
      flex-direction: column;
      justify-content: space-around;
      align-items: center;
      pointer-events: none;
    }
    .scanner-text {
      transform: rotate(-90deg);
      white-space: nowrap;
      font-size: 7pt;
      font-weight: 800;
      letter-spacing: 0.7px;
      color: #3f3f46;
    }
    .pearson-frame {
      position: absolute;
      top: 14mm;
      left: 17mm;
      right: 14mm;
      bottom: 20mm;
      display: flex;
      flex-direction: column;
    }
    .cover-header {
      border-bottom: 3.5px solid #000;
      padding-bottom: 8px;
      margin-bottom: 10px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
    }
    .pearson-title-black { font-size: 16pt; font-weight: 900; letter-spacing: -0.2px; }
    .hub-subtitle { font-size: 9pt; font-weight: 700; color: #3f3f46; margin-top: 2px; }
    .candidate-box {
      border: 1.8px solid #000;
      margin-bottom: 10px;
    }
    .candidate-row {
      display: grid;
      grid-template-columns: 1.5fr 1fr;
      border-bottom: 1.2px solid #000;
    }
    .candidate-row:last-child { border-bottom: none; }
    .candidate-cell {
      padding: 6px 8px;
      font-size: 8.5pt;
      font-weight: 700;
      border-right: 1.2px solid #000;
      min-height: 11mm;
    }
    .candidate-cell:last-child { border-right: none; }
    .box-line {
      display: flex;
      gap: 4px;
      margin-top: 3px;
    }
    .char-box {
      width: 6.5mm;
      height: 7.5mm;
      border: 1px solid #000;
      display: inline-block;
    }
    .paper-banner {
      background: #18181b;
      color: #fff;
      padding: 10px 14px;
      margin-bottom: 10px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .instr-box {
      border: 1.4px solid #000;
      padding: 9px 12px;
      margin-bottom: 9px;
      font-size: 8.8pt;
      line-height: 1.38;
    }
    .instr-title {
      font-size: 9.2pt;
      font-weight: 900;
      text-transform: uppercase;
      border-bottom: 1px solid #d4d4d8;
      padding-bottom: 3px;
      margin-bottom: 5px;
    }
    .ruled-line {
      border-bottom: 1px dotted #52525b;
      height: 9.2mm;
      width: 100%;
    }
    .tick-box {
      display: inline-block;
      width: 4.5mm;
      height: 4.5mm;
      border: 1.4px solid #000;
      vertical-align: middle;
      margin-left: 4px;
    }
    .pearson-page-footer {
      position: absolute;
      bottom: 6mm;
      left: 17mm;
      right: 14mm;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
    }
    .pearson-page-num { font-size: 10pt; font-weight: 800; }
    .pearson-turn-over { font-size: 9.5pt; font-weight: 800; }
    .reg-squares { font-size: 10pt; letter-spacing: 3px; }
  </style>
</head>
<body>
  <!-- PAGE 1: OFFICIAL EXAM PAPER COVER -->
  <div class="page">
    <div class="corner-reg-mark"></div>
    <div class="scanner-margin-zone">
      <div class="scanner-text">DO NOT WRITE IN THIS AREA</div>
      <div class="scanner-text">DO NOT WRITE IN THIS AREA</div>
    </div>
    <div class="pearson-frame" data-department-name="The History Department">
      <div class="cover-header">
        <div>
          <div style="font-size: 9pt; font-weight: 800; letter-spacing: 0.6px; text-transform: uppercase;">
            <span class="school-brand-target">The History Department</span> &bull; THE HISTORY REVISION HUB
          </div>
          <div class="pearson-title-black">History &mdash; Summative Assessment Booklet</div>
          <div class="hub-subtitle">${esc(mock.seriesLabel)}: ${esc(mock.subtitle)}</div>
        </div>
        <div style="text-align: right;">
          <div style="font-size: 14pt; font-weight: 900; border: 2px solid #000; padding: 4px 10px;">1HI0/12</div>
          <div style="font-size: 7.5pt; font-weight: 700; margin-top: 3px;">Paper 1 Reference</div>
        </div>
      </div>

      <div class="candidate-box">
        <div class="candidate-row">
          <div class="candidate-cell">Surname<div style="height: 5mm;"></div></div>
          <div class="candidate-cell">Other names<div style="height: 5mm;"></div></div>
        </div>
        <div class="candidate-row">
          <div class="candidate-cell">
            Centre Number
            <div class="box-line">${'<span class="char-box"></span>'.repeat(5)}</div>
          </div>
          <div class="candidate-cell">
            Candidate Number
            <div class="box-line">${'<span class="char-box"></span>'.repeat(4)}</div>
          </div>
        </div>
      </div>

      <div class="paper-banner">
        <div>
          <div style="font-size: 9pt; font-weight: 700; letter-spacing: 0.6px;">PAPER 1: Thematic study and historic environment</div>
          <div style="font-size: 12.5pt; font-weight: 900; margin-top: 2px;">Option 12: Warfare and British society, c1250–present</div>
          <div style="font-size: 9.5pt; font-weight: 700; margin-top: 2px;">and London and the Second World War, 1939–45</div>
        </div>
        <div style="text-align: right; border-left: 1.5px solid #52525b; padding-left: 12px;">
          <div style="font-size: 8.5pt; font-weight: 700;">Time allowance</div>
          <div style="font-size: 13pt; font-weight: 900;">1 hr 20 mins</div>
        </div>
      </div>

      <div style="border: 1.5px solid #000; padding: 8px 12px; margin-bottom: 9px; font-size: 8.8pt;">
        <strong>You must have:</strong> Section A Sources Booklet (printed inside Page 2 of this paper) &bull; Black ink or black ball-point pen.
      </div>

      <div class="instr-box">
        <div class="instr-title">Instructions</div>
        <ul style="margin: 0; padding-left: 18px;">
          <li>Use black ink or ball-point pen.</li>
          <li>Fill in the boxes at the top of this page with your name and class details.</li>
          <li>There are two sections in this question paper:
            <strong>Answer ALL questions in Section A (Q1, Q2(a), Q2(b))</strong> and
            <strong>Answer Questions 3 and 4, and EITHER Question 5 OR Question 6 in Section B</strong>.</li>
          <li>Answer the questions in the spaces provided &mdash; there may be more space than you need.</li>
        </ul>
      </div>

      <div class="instr-box">
        <div class="instr-title">Information</div>
        <ul style="margin: 0; padding-left: 18px;">
          <li>The total mark for this paper is <strong>56</strong> (52 marks + <strong>4 marks for SPaG</strong> on Question 5 or Question 6).</li>
          <li>The marks for each question are shown in brackets &mdash; use this as a guide as to how much time to spend on each question (<strong>Section A: ~25 mins; Section B: ~55 mins</strong>).</li>
        </ul>
      </div>

      <div class="instr-box" style="margin-bottom: auto;">
        <div class="instr-title">Advice</div>
        <ul style="margin: 0; padding-left: 18px;">
          <li>Read each question carefully before you start to answer it.</li>
          <li>Keep an eye on the time; leave 5 minutes to proofread your Section B extended essay for specialist military vocabulary and accurate SPaG.</li>
        </ul>
      </div>

      <div style="font-size: 7.4pt; color: #3f3f46; display: flex; justify-content: space-between; align-items: flex-end; border-top: 1px solid #d4d4d8; padding-top: 5px;">
        <span>Edexcel &amp; Pearson Edexcel are registered trademarks of Pearson Education Limited. Independent commercial mock by The History Revision Hub.</span>
        <span style="font-weight: 800;">Turn over &#9654;</span>
      </div>
    </div>
    <div class="pearson-page-footer">
      <div class="pearson-page-num">1</div>
      <div class="pearson-barcode-block">${BARCODE_SVG}</div>
      <div class="pearson-footer-right"><span class="reg-squares">&#9632; &#9632; &#9632;</span></div>
    </div>
  </div>

  ${page2Sources}
  ${page3Q1}
  ${page4Q2a}
  ${page5Q2aCont}
  ${page6Q2b}
  ${page7Q3}
  ${page8Q4}
  ${page9Q4Cont}
  ${page10Choice}
  ${makeContPage(11)}
  ${makeContPage(12)}
  ${makeContPage(13)}
  ${makeContPage(14)}
  ${page15Extra}
  ${page16End}
  <script>
    (function () {
      var params = new URLSearchParams(window.location.search);
      var s = params.get('school') || params.get('dept');
      if (s) {
        document.querySelectorAll('.school-brand-target').forEach(function (el) {
          el.textContent = s;
        });
      }
    })();
  </script>
</body>
</html>`;
}

function buildMockMarkSchemeHtml(mock) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${esc(mock.seriesLabel)} Mark Scheme &amp; Grade 9 WAGOLLs — Warfare &amp; British Society</title>
  <style>
    @page { size: A4; margin: 12mm 14mm; }
    * { box-sizing: border-box; }
    body {
      font-family: Arial, Helvetica, sans-serif;
      color: #0f172a;
      line-height: 1.42;
      font-size: 9pt;
      margin: 0;
      padding: 0;
    }
    .ms-header {
      background: #0f172a;
      color: #fff;
      padding: 12px 16px;
      border-radius: 6px;
      margin-bottom: 12px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .q-card {
      border: 1.5px solid #cbd5e1;
      border-radius: 6px;
      padding: 10px 14px;
      margin-bottom: 11px;
      page-break-inside: avoid;
      break-inside: avoid;
    }
    .q-hdr {
      display: flex;
      justify-content: space-between;
      font-weight: 800;
      font-size: 9.5pt;
      color: #1e293b;
      border-bottom: 1px solid #cbd5e1;
      padding-bottom: 4px;
      margin-bottom: 6px;
    }
    .stem { font-weight: 700; margin-bottom: 6px; font-style: italic; color: #334155; }
    .rubric {
      background: #f8fafc;
      border-left: 3.5px solid #334155;
      padding: 5px 9px;
      font-size: 8.4pt;
      margin-bottom: 7px;
    }
    .wagoll {
      background: #f0fdf4;
      border: 1px solid #bbf7d0;
      border-radius: 4px;
      padding: 8px 10px;
      font-size: 8.8pt;
      line-height: 1.44;
    }
    .wagoll-lbl { font-weight: 800; color: #166534; font-size: 8.2pt; text-transform: uppercase; margin-bottom: 3px; }
  </style>
</head>
<body>
  <div class="ms-header" data-department-name="The History Department">
    <div>
      <div style="font-size: 8pt; font-weight: 700; letter-spacing: 0.7px; text-transform: uppercase; color: #cbd5e1;">
        <span class="school-brand-target">The History Department</span> &bull; Teacher Mark Scheme &amp; Grade 9 WAGOLL Pack
      </div>
      <div style="font-size: 13pt; font-weight: 900; margin-top: 2px;">${esc(mock.seriesLabel)}: Warfare and British society, c1250–present</div>
      <div style="font-size: 8.5pt; color: #cbd5e1;">${esc(mock.subtitle)}</div>
    </div>
    <div style="text-align: right; font-weight: 900; font-size: 11pt;">
      1HI0/12<br><span style="font-size: 8pt; font-weight: 600;">56 Marks</span>
    </div>
  </div>

  <div class="q-card">
    <div class="q-hdr"><span>Section A &bull; Question 1: Describe Two Features</span><span>4 Marks (2 + 2)</span></div>
    <div class="rubric"><strong>1 mark</strong> per valid feature identified + <strong>1 mark</strong> for accurate London WWII supporting detail (awarded independently for (a) and (b)).</div>
    <div class="wagoll">
      <div class="wagoll-lbl">(a) ${esc(mock.q1.aPrompt)} [2 / 2 Marks]</div>
      <p style="margin: 0 0 8px 0;">${esc(mock.q1.aModel)}</p>
      <div class="wagoll-lbl">(b) ${esc(mock.q1.bPrompt)} [2 / 2 Marks]</div>
      <p style="margin: 0;">${esc(mock.q1.bModel)}</p>
    </div>
  </div>

  <div class="q-card">
    <div class="q-hdr"><span>Section A &bull; Question 2(a): Source Utility (Sources A &amp; B)</span><span>8 Marks (AO3)</span></div>
    <div class="stem">How useful are Sources A and B for an enquiry into ${esc(mock.q2a.enquiry)}?</div>
    <div class="rubric"><strong>Level 3 (6–8 Marks):</strong> Evaluates the utility of BOTH Sources A and B for the specified enquiry using valid criteria, integrating source content, provenance (nature/origin/purpose), and precise London WWII contextual knowledge.</div>
    <div class="wagoll">
      <div class="wagoll-lbl">Grade 9 Model Answer (8 / 8 Marks):</div>
      <div>${mock.q2a.model}</div>
    </div>
  </div>

  <div class="q-card">
    <div class="q-hdr"><span>Section A &bull; Question 2(b): Follow-Up Investigation Table</span><span>4 Marks (AO3)</span></div>
    <div class="stem">How could you follow up Source ${esc(mock.q2b.sourceLetter)} to find out more about ${esc(mock.q2b.enquiry)}?</div>
    <div class="rubric">1m specific detail from Source ${esc(mock.q2b.sourceLetter)} + 1m linked enquiry question + 1m specific contemporary archival record + 1m explanation of how it answers the question.</div>
    <div class="wagoll">
      <p style="margin: 0 0 4px 0;"><strong>1. Detail in Source ${esc(mock.q2b.sourceLetter)}:</strong> ${esc(mock.q2b.detail)}</p>
      <p style="margin: 0 0 4px 0;"><strong>2. Question I would ask:</strong> ${esc(mock.q2b.question)}</p>
      <p style="margin: 0 0 4px 0;"><strong>3. Type of source to use:</strong> ${esc(mock.q2b.sourceType)}</p>
      <p style="margin: 0;"><strong>4. How this helps:</strong> ${esc(mock.q2b.howHelps)}</p>
    </div>
  </div>

  <div class="q-card">
    <div class="q-hdr"><span>Section B &bull; Question 3: Cross-Period Similarity / Difference</span><span>4 Marks (AO1: 2, AO2: 2)</span></div>
    <div class="stem">${esc(mock.q3.stem)}</div>
    <div class="rubric">1–2m generalised comparison; <strong>3–4m:</strong> Explains one clear shared/contrasting category supported by specific historical detail from BOTH named periods.</div>
    <div class="wagoll">
      <div class="wagoll-lbl">Grade 9 Model Answer (4 / 4 Marks):</div>
      <div>${esc(mock.q3.model)}</div>
    </div>
  </div>

  <div class="q-card">
    <div class="q-hdr"><span>Section B &bull; Question 4: Explain Why</span><span>12 Marks (AO1: 6, AO2: 6)</span></div>
    <div class="stem">${esc(mock.q4.stem)}</div>
    <div class="rubric"><strong>Level 4 (10–12 Marks):</strong> Three analytical causal paragraphs consistently directed at the conceptual focus, integrating independent own knowledge beyond the two stimulus bullets (capped at 8/12 if stimulus-only), each ending with a mini-judgement back to the exact question.</div>
    <div class="wagoll">
      <div class="wagoll-lbl">Grade 9 Model Answer (12 / 12 Marks):</div>
      <div>${mock.q4.model}</div>
    </div>
  </div>

  <div class="q-card">
    <div class="q-hdr"><span>Section B &bull; Question 5 (Option 1): Evaluative Essay</span><span>16 Marks + 4 SPaG = 20 Marks</span></div>
    <div class="stem">${esc(mock.q5.stem)}</div>
    <div class="rubric"><strong>Level 4 (13–16 Marks) + 4 SPaG:</strong> Sustained evaluative argument testing the stated factor against rival factors across the whole named timespan using explicit judgement criteria + accurate specialist terminology.</div>
    <div class="wagoll">
      <div class="wagoll-lbl">Grade 9 Model Answer (20 / 20 Marks):</div>
      <div>${mock.q5.model}</div>
    </div>
  </div>

  <div class="q-card">
    <div class="q-hdr"><span>Section B &bull; Question 6 (Option 2): Evaluative Essay</span><span>16 Marks + 4 SPaG = 20 Marks</span></div>
    <div class="stem">${esc(mock.q6.stem)}</div>
    <div class="rubric"><strong>Level 4 (13–16 Marks) + 4 SPaG:</strong> Sustained evaluative argument testing the stated factor against rival factors across the whole named timespan using explicit judgement criteria + accurate specialist terminology.</div>
    <div class="wagoll">
      <div class="wagoll-lbl">Grade 9 Model Answer (20 / 20 Marks):</div>
      <div>${mock.q6.model}</div>
    </div>
  </div>

  <footer style="margin-top: 14px; border-top: 1px solid #cbd5e1; padding-top: 6px; font-size: 7.4pt; color: #64748b; text-align: center;">
    Edexcel and Pearson Edexcel are registered trademarks of Pearson Education Limited. Independent commercial publication by The History Revision Hub; not endorsed by Pearson.
  </footer>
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
    [
      'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    ].find((p) => fs.existsSync(p));

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: chromePath,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const allPackPdfPaths = [];

  try {
    for (const mock of MOCK_PAPERS) {
      const paperHtml = buildMockQuestionBookletHtml(mock);
      const msHtml = buildMockMarkSchemeHtml(mock);

      const pubPaperHtml = path.join(PUB_UNIT_DIR, `${mock.paperId}.html`);
      const rootPaperHtml = path.join(ROOT_UNIT_DIR, `${mock.paperId}.html`);
      const pubMsHtml = path.join(PUB_UNIT_DIR, `${mock.msId}.html`);
      const rootMsHtml = path.join(ROOT_UNIT_DIR, `${mock.msId}.html`);

      fs.writeFileSync(pubPaperHtml, paperHtml, 'utf8');
      fs.writeFileSync(rootPaperHtml, paperHtml, 'utf8');
      fs.writeFileSync(pubMsHtml, msHtml, 'utf8');
      fs.writeFileSync(rootMsHtml, msHtml, 'utf8');

      const paperPdfPath = path.join(MOCK_PDF_DIR, `${mock.paperId}.pdf`);
      const msPdfPath = path.join(MOCK_PDF_DIR, `${mock.msId}.pdf`);

      const p1 = await browser.newPage();
      await p1.goto(pathToFileURL(pubPaperHtml).href, { waitUntil: 'networkidle0' });
      await p1.pdf({
        path: paperPdfPath,
        format: 'A4',
        printBackground: true,
        preferCSSPageSize: true,
      });
      await p1.close();

      const paperBuf = fs.readFileSync(paperPdfPath);
      if (paperBuf.length >= MAX_PDF_BYTES) {
        throw new Error(`❌ PDF SIZE GATE FAILED: ${paperPdfPath} is ${(paperBuf.length / 1048576).toFixed(2)} MiB`);
      }
      const parsedPaper = await pdfParse(paperBuf);
      if (parsedPaper.numpages !== 16) {
        throw new Error(`❌ Mock ${mock.num} paper expected 16 pages, got ${parsedPaper.numpages}`);
      }
      console.log(`✅ Compiled ${mock.paperId}.pdf: exact ${parsedPaper.numpages}/16 pages (${Math.round(paperBuf.length / 1024)} KB)`);

      const p2 = await browser.newPage();
      await p2.goto(pathToFileURL(pubMsHtml).href, { waitUntil: 'networkidle0' });
      await p2.pdf({
        path: msPdfPath,
        format: 'A4',
        printBackground: true,
        preferCSSPageSize: true,
      });
      await p2.close();
      const msBuf = fs.readFileSync(msPdfPath);
      const parsedMs = await pdfParse(msBuf);
      console.log(`✅ Compiled ${mock.msId}.pdf: ${parsedMs.numpages} pages (${Math.round(msBuf.length / 1024)} KB)`);

      allPackPdfPaths.push(paperPdfPath, msPdfPath);
    }
  } finally {
    await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 2500))]);
    try {
      browser.process()?.kill('SIGKILL');
    } catch (_) {}
  }

  // Merge all 3 papers + 3 mark schemes into `warfare_british_society_mastery_pack_FULL.pdf` (< 24 MiB)
  const merged = await PDFDocument.create();
  for (const p of allPackPdfPaths) {
    const doc = await PDFDocument.load(fs.readFileSync(p));
    const copied = await merged.copyPages(doc, doc.getPageIndices());
    copied.forEach((pg) => merged.addPage(pg));
  }
  const fullPdfPath = path.join(PUB_PDF_DIR, 'warfare_british_society_mastery_pack_FULL.pdf');
  const fullBytes = await merged.save({ useObjectStreams: true });
  if (fullBytes.length >= MAX_PDF_BYTES) {
    throw new Error(`❌ FULL PACK SIZE GATE FAILED: ${(fullBytes.length / 1048576).toFixed(2)} MiB (>= 24 MiB)`);
  }
  fs.writeFileSync(fullPdfPath, fullBytes);

  // Also write a clean HTML landing mirror for mastery_pack_full.html
  const landingHtml = fs.readFileSync(path.join(PUB_UNIT_DIR, 'warfare_british_society_mock_1_markscheme.html'), 'utf8');
  fs.writeFileSync(path.join(PUB_UNIT_DIR, 'mastery_pack_full.html'), landingHtml, 'utf8');
  fs.writeFileSync(path.join(ROOT_UNIT_DIR, 'mastery_pack_full.html'), landingHtml, 'utf8');

  const fullParsed = await pdfParse(fs.readFileSync(fullPdfPath));
  console.log(
    `✅ Merged Mastery Exam Pack -> ${fullPdfPath} (${fullParsed.numpages} pages, ${(fullBytes.length / 1024).toFixed(0)} KB)`,
  );
  process.exit(0);
}

main().catch((err) => {
  console.error('❌ Mastery Exam Pack compile failed:', err);
  process.exit(1);
});
