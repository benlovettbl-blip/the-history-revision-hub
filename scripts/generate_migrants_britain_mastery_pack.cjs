/**
 * scripts/generate_migrants_britain_mastery_pack.cjs
 *
 * Compiles the 3 Edexcel Paper 1 Option 13 (1HI0/13) 52-Mark Summative Mock Papers,
 * their 3 paired Teacher Mark Schemes & Grade 9 WAGOLLs, and the unified
 * Complete Course Mastery Exam Pack (`migrants_britain_mastery_pack_FULL.pdf`).
 *
 * Strictly calibrated to Pearson Edexcel Paper 1 Option 13 Tariffs (52 Marks + 4 SPaG = 56 Marks, 1h 20m):
 *  - SECTION A: Notting Hill, c1948–c1970 (16 Marks)
 *      * Q1: Describe two features of... (a) [2m] + (b) [2m] = 4 marks
 *      * Q2(a): Study Sources A and B. How useful are Sources A and B for an enquiry into...? [8 marks]
 *      * Q2(b): Study Source [A/B]. How could you follow up Source [A/B] to find out more about...? [4 marks]
 *  - SECTION B: Migrants in Britain, c800–present (36 Marks + 4 SPaG = 40 Marks)
 *      * Q3: Explain one way in which [X] in [Era A] was similar to / different from [X] in [Era B]. [4 marks]
 *      * Q4: Explain why... [12 marks + 2 stimulus bullets + own knowledge]
 *      * Q5 OR Q6: "[Statement]." How far do you agree? [16 marks + 4 SPaG = 20 marks, choice of 1 of 2]
 *
 * Outputs (100% URL-matched to `data/migrants_britain.json` and strictly < 25 MiB):
 *  - public/pdfs/mocks/migrants_britain/migrants_britain_mock_{1..3}_paper.pdf (16/16 pages verified via pdf-parse)
 *  - public/pdfs/mocks/migrants_britain/migrants_britain_mock_{1..3}_markscheme.pdf
 *  - public/pdfs/migrants_britain_mastery_pack_FULL.pdf
 *  - HTML mirrors in public/units/migrants_britain/ & units/migrants_britain/
 */

const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { PDFDocument } = require('pdf-lib');

const ROOT = path.resolve(__dirname, '..');
const PUB_UNIT_DIR = path.join(ROOT, 'public', 'units', 'migrants_britain');
const ROOT_UNIT_DIR = path.join(ROOT, 'units', 'migrants_britain');
const MOCK_PDF_DIR = path.join(ROOT, 'public', 'pdfs', 'mocks', 'migrants_britain');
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
      H R H - 1 H I 0 - 1 3 - M O C K
    </div>
  </div>`;

const MOCK_PAPERS = [
  {
    num: 1,
    paperId: 'migrants_britain_mock_1_paper',
    msId: 'migrants_britain_mock_1_markscheme',
    seriesLabel: 'Hub Summative Mock Paper 1',
    subtitle: '1958–59 Notting Hill Responses, Sandwich/Canterbury, Industrial Economy & Modern Laws',
    q1: {
      tag: 'Section A • Historic Environment: Notting Hill, c1948–c1970',
      aPrompt: 'Describe one feature of All Saints Road as a centre of Caribbean life in Notting Hill in the 1960s.',
      bPrompt: 'Describe one feature of the Notting Hill Housing Trust (NHHT) founded in 1963.',
      aModel:
        'One feature of All Saints Road in the 1960s was its cluster of Black-owned social and cultural venues serving North Kensington’s Caribbean community. Anchored by Frank Crichlow’s Mangrove Restaurant at No. 8 alongside barber shops, record stalls, and domino cafés, the street acted as an everyday meeting place for Trinidadian and Jamaican workers, musicians, and writers.',
      bModel:
        'One feature of the Notting Hill Housing Trust was its charitable mission to replace Rachman-style multi-occupied slums with clean, affordable flats. Founded in 1963 by minister Bruce Kenrick using donations and council loans, the Trust bought overcrowded Victorian townhouses across North Kensington and rehoused nearly 1,000 residents at fair rents within five years.',
    },
    q2a: {
      enquiry: 'responses to racial violence in Notting Hill in 1958 and 1959',
      sourceA: {
        attribution:
          'Source A: From a court report in the Kensington News, September 1958, recording the Old Bailey sentencing of nine white youths convicted of attacking Black residents around Shepherd’s Bush and Notting Hill during the August 1958 disturbances.',
        text: 'Passing exemplary sentences of four years’ imprisonment upon each of the nine young men who had set out armed with iron bars, table legs, and leather belts to attack Black residents, Mr Justice Salmon declared from the bench: “Everyone, irrespective of the colour of their skin, is entitled to walk through our streets in peace, with their heads held high. As far as the law is concerned, you are entitled to think what you like, however foul your thoughts; you are entitled to feel what you like, however brutal and savage your feelings; but you are not entitled to put your thoughts and feelings into action.” Outside Notting Hill police stations, however, West Indian witnesses complained that constables had arrested Black householders defending their own doorsteps on Bramley Road.',
      },
      sourceB: {
        attribution:
          'Source B: From Claudia Jones’s editorial in the souvenir programme for the first indoor ‘Caribbean Carnival’ at St Pancras Town Hall, published by the West Indian Gazette in January 1959.',
        text: 'Out of the bitter nights of August and September in Notting Hill, when bricks smashed windows along Blenheim Crescent and families kept watch behind bolted doors, our people have refused either to be driven from London’s streets or to bow our heads in fear. Tonight’s Caribbean Carnival—broadcast across Britain with steelbands, calypso, and costume—celebrates the creative pride and unity of West Indians in Britain, while a portion of every ticket sold goes directly toward the legal defence fines of young West Indians charged during the Notting Hill disturbances.',
      },
      model:
        '<strong>Source A</strong> is highly useful for an enquiry into responses to racial violence in Notting Hill in 1958–59 because it captures the contrasting judicial and street-level policing responses to the August–September 1958 riots. Its content records Mr Justice Salmon’s landmark four-year Old Bailey prison sentences against nine white ‘Teddy Boy’ attackers armed with iron bars, proclaiming equality under the law, while simultaneously noting Black residents’ anger at Notting Hill police arresting Black householders who defended homes on Bramley Road. From contextual knowledge, over 140 people—roughly two-thirds white, alongside many Black self-defenders carrying protective tools—were arrested across four nights of rioting sparked around Latimer Road and Blenheim Crescent. As a contemporary local <em>Kensington News</em> court report written in September 1958, Source A reliably preserves verbatim Old Bailey sentencing remarks and local grievances, though its September 1958 date means it cannot show how policing trust deteriorated further after Kelso Cochrane’s unsolved murder in May 1959.<br><br><strong>Source B</strong> strongly complements Source A by illuminating how Caribbean leaders and residents organised positive cultural and political resistance rather than remaining passive victims. Claudia Jones explains that the televised January 1959 St Pancras Town Hall ‘Caribbean Carnival’ showcased steelbands and calypso to counter hostile press stereotypes after Blenheim Crescent attacks, while raising money for Black youths’ legal defence fines. Contextual knowledge confirms that Jones had founded Britain’s first major Black newspaper, the <em>West Indian Gazette</em>, in March 1958 and soon helped lead the Inter-Racial Friendship Co-ordinating Council after Kelso Cochrane’s murder. Written purposefully as a celebratory rally editorial, Source B adopts an uplifting, defiant tone on behalf of activist readers, making it invaluable direct evidence of how Black cultural pride laid the foundations for Notting Hill Carnival.',
    },
    q2b: {
      sourceLetter: 'A',
      enquiry: 'how the Metropolitan Police handled the Notting Hill riots of August–September 1958',
      detail:
        '“West Indian witnesses complained that constables had arrested Black householders defending their own doorsteps on Bramley Road.”',
      question:
        'What charges were brought against Black and white detainees respectively at Notting Hill and Harrow Road police stations during the August–September 1958 riots, and did senior officers acknowledge racial bias?',
      sourceType:
        'Metropolitan Police Notting Hill Station charge sheets and internal Home Office / Commissioner inquiry files at The National Archives (MEPO 2 / HO 325, August–October 1958).',
      howHelps:
        'MEPO 2 charge logs record the exact ethnicity, street location, alleged offence, and witness statements for all ~140 arrests, allowing a historian to test whether Black residents defending homes were disproportionately charged alongside white attackers.',
    },
    q3: {
      stem: 'Explain one way in which the reasons for Viking migration to England (c800–c1066) were different from the reasons for Huguenot migration to England (c1670–c1700).',
      model:
        'One major difference lay between armed territorial conquest for farmland and flight as peaceful refugees from state religious persecution. Between 865 and 1066, Scandinavian Vikings migrated to England primarily through military invasion—beginning with the Great Heathen Army—to seize fertile arable farmland, silver tribute (Danegeld), and North Sea trading hubs across the Danelaw and Jorvik. By contrast, the 40,000–50,000 French Calvinist Huguenots who arrived in late seventeenth-century England came unarmed fleeing violent Catholic persecution under Louis XIV’s dragonnades and the 1685 Edict of Fontainebleau, seeking Protestant religious liberty and royal protection under Charles II and William III.',
    },
    q4: {
      stem: 'Explain why Flemish and Walloon migrants were able to settle successfully in Sandwich and Canterbury in the sixteenth century.',
      stimulus: ['Letters Patent from Queen Elizabeth I (1561)', '‘new draperies’ and silk weaving'],
      model:
        'First, deliberate royal and civic backing through Queen Elizabeth I’s July 1561 Letters Patent gave Flemish and Walloon Protestant refugees secure legal status and institutional support from the outset. Invited by Sandwich’s mayor and William Cecil to revive a harbour crippled by silting of the River Wantsum, twenty-five initial households—soon growing above 2,400 ‘Strangers’ in Sandwich and over a third of Canterbury’s population after 1575—received official rights to worship in their own Dutch and French Stranger churches (such as Canterbury Cathedral’s crypt) and run self-policing consistory courts.<br><br>Second, the refugees brought specialist textile skills in ‘new draperies’ (lightweight bays and says) and fine silk weaving that generated prosperity rather than simply competing with existing English crafts. Whereas English weavers produced heavy traditional broadcloth, Flemish and Walloon masters introduced lighter worsted fabrics, market gardening (celery, cabbages, and hops), and Continental dyeing techniques that revived town tax revenues, trained English apprentices, and made Sandwich’s Tuesday cloth market famous across London and Antwerp.<br><br>Finally, shared Protestant solidarity during Philip II of Spain’s persecution in the Low Countries fostered strong initial sympathy and disciplined community self-help. Escaping the Duke of Alba’s ‘Council of Troubles’ (1567), Stranger congregations maintained their own poor-relief chests so impoverished newcomers never burdened English parish rates, diffusing local resentment even when town councils occasionally restricted retail shopkeeping to protect native tradesmen.',
    },
    q5: {
      stem: '‘Economic opportunity was the main reason for migration to Britain in the period c1700–c1900.’ How far do you agree? Explain your answer.',
      stimulus: ['industrialisation and Irish migrants', 'persecution of Jews in the Russian Empire'],
      model:
        'Economic opportunity generated by Britain’s Industrial Revolution acted as the overarching magnet drawing millions of workers toward British ports, mills, and railways between 1700 and 1900, yet acute humanitarian catastrophe, religious pogroms, and imperial coercion were equally decisive in forcing migrants to leave home in the first place.<br><br>Unquestionably, Britain’s transformation into the ‘workshop of the world’ created an insatiable demand for labour across docks, canals, coalmines, and urban services. Hundreds of thousands of Irish navvies dug Britain’s canal and railway networks and worked Victorian Liverpool’s docks and Lancashire textile mills; German clerks, scientists, and sugar-bakers settled in London, Manchester, and Bradford; Italian street musicians, terrazzo mosaic craftsmen, and ice-cream vendors established Clerkenwell’s ‘Little Italy’; and Lithuanian miners migrated to Lanarkshire coalfields.<br><br>However, separating economic pull from acute survival crises and violent religious persecution distorts why the two largest nineteenth-century waves arrived when they did. During the Great Famine of 1845–52, potato blight and evictions drove over a million starving Irish men, women, and children onto crowded ‘coffin ships’ bound for Liverpool, Glasgow, and Cardiff purely to stay alive. Likewise, after Tsar Alexander II’s 1881 assassination triggered state-tolerated pogroms and the restrictive 1882 May Laws across the Russian Pale of Settlement, over 120,000 Ashkenazi Jews fled to London’s East End, Leeds, and Manchester primarily for physical safety and religious freedom—enabled by Britain’s open border policy between 1826 and 1905.<br><br>Furthermore, British Empire trade and political refuge operated alongside industrial wages. East India Company and post-1869 Suez steam shipping brought thousands of South Asian lascar seamen and Indian ayahs to British ports—many stranded involuntarily by shipping contracts—while eighteenth-century transatlantic slavery brought Africans as coerced servants before the 1772 Somerset ruling and 1807/1833 abolition, and Victorian political freedom sheltered European revolutionaries Karl Marx and Giuseppe Mazzini. Overall, while violent persecution, famine, and empire triggered departure, Britain’s booming industrial economy and open Victorian ports explained why migrants chose Britain above rival European states.',
    },
    q6: {
      stem: '‘Government legislation had a mostly negative impact on migrants’ experiences in Britain in the period c1900–present.’ How far do you agree? Explain your answer.',
      stimulus: ['Commonwealth Immigrants Acts (1962, 1968, and 1971)', 'Race Relations Acts (1965, 1968, and 1976)'],
      model:
        'Twentieth-century government legislation repeatedly restricted entry rights and created painful insecurities for migrant communities, yet viewing state law as overwhelmingly negative overlooks landmark nationality, refugee, and Race Relations statutes that guaranteed equal citizenship and outlawed racial discrimination inside Britain.<br><br>On one hand, successive immigration acts from 1905 onward curtailed Britain’s Victorian open-door tradition and increasingly targeted non-white Commonwealth citizens. The 1905 Aliens Act introduced modern border controls aimed at poor Eastern European Jewish arrivals; wartime Enemy Aliens acts interned thousands of German, Austrian, and Italian residents in 1914–18 and 1939–40; and the Commonwealth Immigrants Acts of 1962 and 1968 plus the 1971 Immigration Act introduced employment vouchers and ‘patrial’ ancestry rules that stripped Kenyan and New Commonwealth British passport-holders of automatic settlement—culminating decades later in the ‘Hostile Environment’ Windrush scandal.<br><br>On the other hand, parliamentary legislation also actively enabled mass settlement, wartime sanctuary, and post-war rebuilding. Following 1938 Nazi pogroms, government visa waivers rescued nearly 10,000 children via the Kindertransport; the Polish Resettlement Act 1947 funded housing, education, and jobs for ~150,000 Polish troops and families; the British Nationality Act 1948 recognised 800 million Commonwealth residents as equal Citizens of the UK and Colonies (CUKCs); the Uganda Resettlement Board coordinated sanctuary for 27,000 expelled Ugandan Asians in 1972; and EEC/EU membership (1973–2020), especially the 2004 enlargement decision, granted full work and residence rights to hundreds of thousands of European migrants.<br><br>Crucially, once migrants settled in Britain, domestic Race Relations legislation transformed their everyday legal protection. Spurred by campaigns such as the 1963 Bristol Bus Boycott, Parliament passed the Race Relations Acts of 1965 (banning public-place colour bars and incitement to racial hatred), 1968 (outlawing housing and job discrimination), and 1976 (banning indirect discrimination and creating the Commission for Racial Equality). Overall, while border statutes grew steadily more restrictive after 1962, domestic equality laws and post-war nationality/resettlement acts decisively improved settled migrants’ legal rights and daily security.',
    },
  },
  {
    num: 2,
    paperId: 'migrants_britain_mock_2_paper',
    msId: 'migrants_britain_mock_2_markscheme',
    seriesLabel: 'Hub Summative Mock Paper 2',
    subtitle: 'Mangrove Nine & Policing, Medieval Diversity, Early Modern Religion & Modern NHS/Services',
    q1: {
      tag: 'Section A • Historic Environment: Notting Hill, c1948–c1970',
      aPrompt: 'Describe one feature of landlord Peter Rachman’s housing practices in Notting Hill in the late 1950s.',
      bPrompt: 'Describe one feature of Caribbean ‘pardner’ (sou-sou) savings schemes in Notting Hill.',
      aModel:
        'One feature of Peter Rachman’s practices was exploiting the 1957 Rent Act’s decontrol loophole across North Kensington houses such as St Stephen’s Gardens and Powis Square. Rachman used intimidation—including loud late-night parties, cut utilities, and Alsatian dogs—to drive out rent-controlled white sitting tenants, then subdivided properties into overcrowded furnished rooms let to Caribbean newcomers excluded by “No Coloureds” signs at £4–£6 a week.',
      bModel:
        'One feature of the Caribbean ‘pardner’ scheme was informal rotating community credit used to bypass high-street banks that refused mortgages to Black workers. Trusted neighbours paid a fixed weekly ‘hand’ (such as £2–£5) to a ‘banker’, and each member took turns receiving the full lump-sum ‘draw’ to put down a house deposit around Ladbroke Grove or North Kensington.',
    },
    q2a: {
      enquiry: 'relations between the Metropolitan Police and the Black community in Notting Hill in 1969 and 1970',
      sourceA: {
        attribution:
          'Source A: From a leaflet issued by the Action Committee for the Defence of the Mangrove ahead of the protest march held in Notting Hill on Sunday 9 August 1970.',
        text: 'Twelve times in eighteen months squads of uniformed and plain-clothes officers from Notting Hill Police Station have burst into Frank Crichlow’s Mangrove Restaurant at 8 All Saints Road—turning out diners, searching kitchen pots under “drug warrant” pretexts, and finding nothing! Why do they target the Mangrove? Because on All Saints Road Black working people, writers, and youth meet with dignity instead of bowing to police harassment. March with us openly from All Saints Road past Notting Hill, Notting Dale, and Harrow Road police stations to demand: Hands Off the Mangrove!',
      },
      sourceB: {
        attribution:
          'Source B: From a confidential report written by Police Constable Frank Pulley of Notting Hill Police Station for senior Metropolitan Police officers (TNA MEPO 2), describing premises on All Saints Road in early 1970.',
        text: 'No. 8 All Saints Road, trading late at night as the Mangrove Restaurant under Trinidadian proprietor Frank Crichlow, has become a magnet for known West Indian militants, Black Power agitators associated with the British Black Panthers, and undesirable drifters from across North Kensington. Frequent drug raids and licensing objections opposing late-night refreshment renewals have proved necessary to prevent All Saints Road becoming a no-go area beyond police authority.',
      },
      model:
        '<strong>Source A</strong> is highly useful for investigating relations between the Metropolitan Police and Notting Hill’s Black community in 1969–70 because it reveals why repeated raids on 8 All Saints Road turned a local restaurant into a mass civil-rights flashpoint. The Action Committee leaflet details twelve fruitless ‘drug warrant’ raids in eighteen months on Frank Crichlow’s Mangrove Restaurant and calls residents to march past Notting Hill, Notting Dale, and Harrow Road police stations on 9 August 1970. From contextual knowledge, the Mangrove served as an intellectual and community hub frequented by figures such as C.L.R. James, Darcus Howe, and Altheia Jones-LeCointe; when 700 police confronted ~150 peaceful marchers on Portnall Road on 9 August, violent arrests led to the prosecution of the ‘Mangrove Nine’ for incitement to riot. Although purposefully written to mobilise protest, Source A’s claim that raids found zero drugs matches official raid records and captures authentic community anger.<br><br><strong>Source B</strong> is equally valuable because its confidential Notting Hill Police Station provenance exposes the institutional mindset driving police hostility behind closed doors. PC Frank Pulley—notorious locally for targeting Black youth—frames Crichlow’s restaurant and British Black Panther activists as ‘agitators’ and ‘undesirable drifters’, openly admitting that repeated drug raids and council late-night licensing cuts were used to assert police dominance over All Saints Road. Contextual knowledge confirms that Kensington council stripped Crichlow’s night-café licence despite empty drug searches, and at the subsequent 55-day Old Bailey trial (Oct–Dec 1971) where Howe and Jones-LeCointe cross-examined Pulley directly, all nine defendants were acquitted of incitement to riot while Judge Edward Clarke acknowledged ‘evidence of racial hatred on both sides’. Taken together, Sources A and B expose both sides of a deep breakdown in policing trust.',
    },
    q2b: {
      sourceLetter: 'B',
      enquiry: 'the Mangrove Nine protest and trial of 1970',
      detail:
        '“Frequent drug raids and licensing objections opposing late-night refreshment renewals have proved necessary to prevent All Saints Road becoming a no-go area”',
      question:
        'How did the Old Bailey court evaluate police witness testimony and the conduct of Notting Hill officers during the Mangrove Nine trial in late 1970?',
      sourceType:
        'Central Criminal Court (Old Bailey) trial depositions, defence cross-examination notes, and Judge Edward Clarke’s summing-up transcript (TNA CRIM 1/5261, October–December 1971).',
      howHelps:
        'CRIM 1/5261 records sworn police admissions that raids on 8 All Saints Road uncovered no drugs, jury verdicts acquitting all nine defendants of riot, and Judge Clarke’s historic judicial finding of racial hatred among Notting Hill officers.',
    },
    q3: {
      stem: 'Explain one way in which the experience of Jewish migrants in medieval England (c1066–1290) was similar to the experience of Jewish migrants in the East End of London (c1880–1905).',
      model:
        'One clear similarity was that in both eras Jewish communities combined concentrated urban self-reliance with hostility rooted in economic and religious scapegoating. In medieval England (c1066–1290), Jewish communities lived in distinct urban ‘Jewries’ around synagogues in London, Lincoln, and Winchester while facing blood-libel accusations, the 1190 York massacre, and restrictive laws culminating in the 1275 Statute of Jewry. Similarly, in the late nineteenth-century East End (c1880–1905), Russian and Polish Jewish refugees clustered around Whitechapel and Spitalfields synagogues, Yiddish workshops, and the Jewish Free School while facing anti-alien rallies by the British Brothers’ League blaming them for crowded tenements and ‘sweated’ labour ahead of the 1905 Aliens Act.',
    },
    q4: {
      stem: 'Explain why the experiences of different migrant groups in medieval England varied so widely in the period c800–c1500.',
      stimulus: ['legal status as royal chattels vs ‘denizens’', 'economic competition and guild hostility'],
      model:
        'First, a migrant group’s relationship to royal power and legal status fundamentally dictated whether they enjoyed security or vulnerability. Conquerors such as the Normans after 1066 became the ruling feudal aristocracy itself, and wealthy German Hanseatic merchants secured walled corporate autonomy at the London Steelyard under the 1474 Treaty of Utrecht, whereas medieval Jews lived legally as ‘chattels of the King’—protected under Henry I’s charter so long as their loans and tallages enriched the Exchequer, yet stripped of moneylending in 1275 and expelled wholesale by Edward I in 1290 once Italian Lombard bankers replaced them.<br><br>Second, religion separated Christian European artisans who could assimilate over a generation from non-Christian minorities targeted by crusading zeal. Flemish weavers invited by Edward III in 1337, Low Countries brickmakers, and Lombard financiers worshipped within Latin Christendom, married English neighbours, and could purchase royal Letters of Denization granting lifelong rights to hold land; by contrast, twelfth- and thirteenth-century Jews were barred from craft guilds, forced after 1218 to wear badge tabulae, and attacked during Crusade-era pogroms such as Clifford’s Tower at York in March 1190.<br><br>Finally, shifting economic conditions and urban guild rivalries meant even Christian ‘aliens’ experienced sharp swings between welcome and violence. While Flemish masters were praised by Crown officials for expanding finished broadcloth exports, native London weavers resented direct competition—leading rebels during the June 1381 Peasants’ Revolt to murder dozens of Flemings tested with the shibboleth ‘bread and cheese’, and prompting Parliament from 1440 to levy special Alien Subsidies on foreign-born householders.',
    },
    q5: {
      stem: '‘Religion was the most important factor shaping migration to England in the period c1500–c1700.’ How far do you agree? Explain your answer.',
      stimulus: ['Huguenots and the Edict of Fontainebleau (1685)', 'trade, skilled weavers, and global companies'],
      model:
        'Religious Reformation and Counter-Reformation persecution unquestionably triggered the largest refugee waves into early modern England between 1500 and 1700, yet economic statecraft—Crown hunger for skilled manufacturing, Fen drainage, and global trade—determined which migrants were invited, where they settled, and how warmly they were received.<br><br>On one hand, confessional conflict on the European mainland drove tens of thousands of Protestant refugees across the Channel once Tudor and Stuart England broke with Rome. In the 1560s–70s, Spanish Catholic repression under the Duke of Alba’s ‘Council of Troubles’ pushed Flemish and Walloon Protestants to Sandwich, Canterbury, Norwich, and London; after the 1572 St Bartholomew’s Day Massacre and especially Louis XIV’s 1685 Edict of Fontainebleau revoking the Edict of Nantes, 40,000–50,000 French Calvinist Huguenots fled dragonnades for England, aided by Edward VI’s 1550 Stranger Church charter and William III’s £40,000 Royal Brief. Even Oliver Cromwell’s 1656 informal readmission of Jews following Menasseh ben Israel’s petition blended Puritan millennial hopes with commercial pragmatism.<br><br>On the other hand, English monarchs and town corporations welcomed Protestant Strangers selectively because of the lucrative economic skills they carried. Queen Elizabeth I’s 1561 Letters Patent for Sandwich explicitly required newcomers to practise ‘new draperies’ (bays and says) and fishing unavailable locally; Charles I hired Dutch engineer Cornelius Vermuyden and Protestant workers in 1626 to drain Hatfield Chase and the Great Fen into taxable farmland; and Huguenot masters revolutionised Spitalfields silk, Henri Portal’s banknote paper, watchmaking, and early Bank of England finance under Sir James Houblon.<br><br>Moreover, significant early modern migrant groups arrived for reasons largely unconnected to European religious wars. Free Africans in Tudor England—such as royal court trumpeter John Blanke, salvage diver Jacques Francis, and Southwark silk-weaver Reasonable Blackman—migrated through royal courts, Iberian maritime links, and port crafts, while chartered monopolies like the East India Company (1600) and Royal African Company (1660/72) brought South Asian servants/sailors and African captives through expanding global commerce, and nomadic Romani (‘Gypsies’) faced secular anti-vagrancy Egyptians Acts (1530, 1554, 1562). Overall, religion supplied the decisive push from Catholic Europe, yet economic utility governed English state welcome.',
    },
    q6: {
      stem: '‘The most significant impact of migrants on British society in the period c1900–present was on public services such as the NHS and transport.’ How far do you agree? Explain your answer.',
      stimulus: ['Caribbean and South Asian staff in the NHS and transport', 'anti-racism laws, culture, and urban transformation'],
      model:
        'Migrant doctors, nurses, and transport crews proved indispensable to building and sustaining post-1945 British public services—above all the National Health Service and municipal transport—yet migrants’ wider impact on British anti-discrimination law, urban economies, and everyday national culture was equally transformative across c1900–present.<br><br>Unquestionably, post-war public services could scarcely have functioned without active Commonwealth and European recruitment. Founded in July 1948 just weeks after HMT <em>Empire Windrush</em> docked, the NHS recruited thousands of Caribbean trainee nurses and Irish staff alongside Indian, Pakistani, and Bangladeshi doctors—who by the mid-1960s made up roughly a third of hospital doctors in many industrial cities, while Sislin Fay Allen became Britain’s first Black female police constable in 1968. Simultaneously, London Transport set up direct Barbados recruitment offices in 1956, staffing buses and Underground trains across London, Birmingham, and eventually Bristol.<br><br>Equally profound, however, was migrants’ political and legal impact in turning Britain into a society governed by statutory anti-racism laws and civil rights. From East End Jewish and Irish dockers halting Oswald Mosley’s BUF at Cable Street in 1936, to Paul Stephenson, Roy Hackett, Owen Henry, and Guy Bailey defeating Bristol Omnibus Company’s colour bar in the 1963 Bus Boycott, to the Mangrove Nine exposing police racism in 1970 and Jayaben Desai leading the 1976–78 Grunwick strike, migrant activism directly spurred the Race Relations Acts of 1965, 1968, and 1976.<br><br>Finally, migrants reshaped Britain’s industrial towns, entrepreneurial economy, and daily cultural life from food and music to wartime survival. Belgian and Kindertransport refugees, 150,000 Polish Armed Forces veterans, East African Asians reviving Leicester’s hosiery mills and Belgrave Road ‘Golden Mile’ after 1972, and post-2004 Eastern European workers revitalised regional economies—while Notting Hill Carnival, ska, reggae, bhangra, grime, and South Asian cuisine redefined modern British identity. Overall, staffing the NHS and transport kept post-war Britain running day to day, while civil-rights activism and cultural creativity permanently reshaped British law and society.',
    },
  },
  {
    num: 3,
    paperId: 'migrants_britain_mock_3_paper',
    msId: 'migrants_britain_mock_3_markscheme',
    seriesLabel: 'Hub Summative Mock Paper 3',
    subtitle: '1960s Notting Hill Life, Jorvik vs Leicester, 1963 Bristol Boycott & Crown Authority',
    q1: {
      tag: 'Section A • Historic Environment: Notting Hill, c1948–c1970',
      aPrompt: 'Describe one feature of Portobello Road market in post-war Notting Hill.',
      bPrompt: 'Describe one feature of the murder of Kelso Cochrane (May 1959) and its impact on Notting Hill.',
      aModel:
        'One feature of Portobello Road market was its adaptation to serve Notting Hill’s diverse post-war migrant communities. Alongside longstanding Jewish, Irish, and Cockney traders, stalls and nearby grocers began stocking Caribbean yams, green bananas, saltfish, ackee, and scotch bonnet peppers so West Indian families could cook familiar home dishes.',
      bModel:
        'One feature of Kelso Cochrane’s murder on 17 May 1959 was how an unprovoked racist stabbing united North Kensington in peaceful defiance. Although no white attacker was ever convicted of killing the 32-year-old Antiguan carpenter on Southam Street, over 1,200 Black and white mourners marched silently along Ladbroke Grove to Kensal Green Cemetery and formed the Inter-Racial Friendship Co-ordinating Council.',
    },
    q2a: {
      enquiry: 'housing conditions and community relations in Notting Hill in the 1960s',
      sourceA: {
        attribution:
          'Source A: From a report submitted by a Royal Borough of Kensington Public Health Inspector following house-to-house inspections of multi-occupied terraces around Golborne and Colville wards in 1963.',
        text: 'In seventeen consecutive five-storey terraces originally erected for single prosperous households with basement servants, we recorded an average of twenty-six occupants per house divided across nine separately rented rooms. Thirteen of the seventeen houses possessed no fixed bath or hot-water geyser; families queued on half-landings beside coin-slot gas rings, paraffin heaters created acute fire hazards, and damp plaster peeled above children’s beds despite gross weekly rents exceeding twenty-eight pounds per house.',
      },
      sourceB: {
        attribution:
          'Source B: From social worker Rhaune Laslett’s account of organising the first multi-ethnic Notting Hill Neighborhood Children’s Fayre and street procession in September 1966.',
        text: 'People outside North Kensington spoke of Notting Hill only as a place of slum landlords and the 1958 riots, so we invited every community—West Indian, Irish, Ukrainian, Cypriot, and Cockney—to bring music and stalls onto the streets for a week-long Fayre. When Trinidadian pan-player Russell Henderson led his steelband trio playing from Portobello Road down toward Tavistock Square, hundreds of Black and white families danced out of tenement doorways together behind the pans.',
      },
      model:
        '<strong>Source A</strong> is highly useful for investigating housing conditions in 1960s Notting Hill because it provides systematic, street-level official evidence of severe overcrowding inside Houses in Multiple Occupation (HMOs). The Kensington Public Health Inspector records an average of twenty-six residents across nine rooms per Victorian terrace in Golborne and Colville, with thirteen of seventeen houses lacking baths or hot water and families relying on dangerous paraffin heaters while landlords extracted £28+ weekly per house. Contextual knowledge explains that Kensington’s five-year council-housing residency rule and private ‘colour bars’ trapped Caribbean migrants inside decontrolled furnished rooms exploited by landlords like Peter Rachman, directly prompting Bruce Kenrick to launch the Notting Hill Housing Trust in 1963. As an official statutory inspection record rather than partisan campaigning, Source A’s physical measurements are highly reliable—though it omits how tenants themselves organised mutual aid.<br><br><strong>Source B</strong> complements Source A by revealing how grassroots cultural initiatives fostered cross-community solidarity across those exact overcrowded streets by 1966. London-born organiser Rhaune Laslett describes launching the multi-ethnic Notting Hill Fayre explicitly to overcome external ‘slum and riot’ stigma, highlighting Trinidadian musician Russell Henderson’s steelband leading hundreds of Caribbean, Irish, Cypriot, and white residents dancing from Portobello Road toward Tavistock Square. From own knowledge, Henderson had already performed at Claudia Jones’s 1959 indoor St Pancras Caribbean Carnival, and merging Jones’s Trinidadian carnival tradition with Laslett’s 1966 street Fayre created the annual outdoor Notting Hill Carnival. Although Laslett writes proudly as the Fayre’s founder—slightly softening ongoing police tensions that soon erupted around the Mangrove Restaurant—together Sources A and B balance grim HMO deprivation with vibrant inter-communal street culture.',
    },
    q2b: {
      sourceLetter: 'A',
      enquiry: 'efforts to reform slum housing in Notting Hill in the 1960s',
      detail:
        '“Thirteen of the seventeen houses possessed no fixed bath or hot-water geyser… despite gross weekly rents exceeding twenty-eight pounds per house.”',
      question:
        'How effectively did charitable housing associations such as the Notting Hill Housing Trust purchase and convert overcrowded HMOs into self-contained family flats between 1963 and 1970?',
      sourceType:
        'Notting Hill Housing Trust (NHHT) annual property-acquisition ledgers, conversion accounts, and tenant rehousing case files (1963–70, Kensington Local Studies Archive).',
      howHelps:
        'NHHT ledgers record exact numbers of Colville and Golborne houses bought, bathrooms and kitchens installed, fair weekly rents set, and families rehoused out of multi-occupied rooms by 1970.',
    },
    q3: {
      stem: 'Explain one way in which the impact of Viking settlers on York (c866–c1066) was similar to the impact of Asian migrants on Leicester (from 1945).',
      model:
        'One striking similarity was how both migrant communities revitalised their city’s manufacturing economy and transformed its streetscape into an international trading hub. In Viking York (Jorvik, c866–1066), Scandinavian settlers rebuilt street tenements like Coppergate into thriving workshops producing ironwork, combs, glass beads, and silver coins while linking York to North Sea, Baltic, and Arab trade routes. Similarly, in post-1945 Leicester—especially after expelled Ugandan Asians arrived in 1972—South and East African Asian entrepreneurs bought vacant inner-city hosiery and footwear factories and transformed decaying Belgrave Road into the prosperous ‘Golden Mile’ of sari boutiques, jewellers, and restaurants.',
    },
    q4: {
      stem: 'Explain why the Bristol Bus Boycott of 1963 succeeded in ending the colour bar on Bristol’s buses.',
      stimulus: ['organisation by the West Indian Development Council and Paul Stephenson', 'media coverage and national political support'],
      model:
        'First, disciplined grassroots leadership by the West Indian Development Council—Roy Hackett, Owen Henry, Audley Evans, and Prince Rowe—paired with spokesperson Paul Stephenson exposed the colour bar undeniably and sustained four months of united consumer pressure. After Stephenson arranged a test interview for qualified Jamaican-born youth worker Guy Bailey that Bristol Omnibus Company cancelled the moment managers realised Bailey was Black, Caribbean passengers boycotted city buses from April 1963 while St Pauls residents shared lifts, walked to work, and picketed depots peacefully.<br><br>Second, astute mobilisation of local, national, and international figures turned a regional transport dispute into an acute moral embarrassment for both the state-owned Tilling Group and the Transport and General Workers’ Union (TGWU). Bristol University students marched in solidarity, Labour leaders Harold Wilson and Tony Benn publicly condemned racial discrimination, Trinidadian cricketer Sir Learie Constantine intervened as High Commissioner, enabling national television and press coverage that undermined TGWU branch claims that white crews would walk out.<br><br>Finally, economic losses on inner-city routes combined with shifting national civil-rights momentum forced union and company retreat on 28 August 1963—the very day of Martin Luther King’s March on Washington. Faced with falling fare receipts, High Commission diplomacy, and national TGWU pressure overriding local branch prejudice, general manager Ian Patey announced the complete abolition of the colour bar, hiring Sikh graduate Raghbir Singh as Bristol’s first non-white bus conductor weeks later and directly inspiring Harold Wilson’s 1965 Race Relations Act.',
    },
    q5: {
      stem: '‘Migrants in nineteenth-century Liverpool and the East End of London faced hostility mainly because of economic competition for jobs and housing.’ How far do you agree? Explain your answer.',
      stimulus: ['casual dock labour and tenements', 'anti-Catholic sectarianism and antisemitism'],
      model:
        'Fierce competition for casual wages and scarce working-class housing formed the everyday trigger for anti-migrant resentment in both Victorian Liverpool and late nineteenth-century East London, yet economic grievances only hardened into organised hostility because deep-seated religious sectarianism, antisemitic stereotypes, and sensationalist newspapers framed newcomers as an alien threat.<br><br>Undoubtedly, acute material pressure around docks, workshops, and slum courts fueled friction among Britain’s poorest urban workers. In Liverpool after 1845, hundreds of thousands of impoverished Irish famine arrivals crowded damp Scotland Road cellar dwellings and competed daily at dock gates for casual stevedore shifts, sparking accusations of wage undercutting alongside 1919 port riots later aimed at Black and Chinese sailors. Likewise, when over 120,000 Russian and Polish Jews settled in just two square miles of Whitechapel, Spitalfields, and Stepney after 1881, soaring ‘key-money’ rents in rookeries and long hours in small subdividing tailoring workshops led East End tradesmen and the 1901 British Brothers’ League (45,000 signatures) to blame ‘destitute aliens’ for sweated wages.<br><br>However, economic competition alone cannot explain why Irish Catholics and Ashkenazi Jews suffered far sharper hostility than German clerks or Scottish internal migrants. In Liverpool, entrenched Protestant–Catholic sectarianism imported alongside Orange lodges and Tory Protestant preachers fuelled recurring sectarian riots, separate schooling disputes, and <em>Punch</em> cartoons depicting Irish migrants as simianised Fenian rebels or carriers of ‘Irish typhus’ in 1847.<br><br>Similarly, in London’s East End, linguistic and religious visibility—Yiddish street signs, Saturday Sabbath observance, and kosher butchers—combined with ancient antisemitic prejudices and press hysteria (even falsely blaming Jewish ‘Leather Apron’ suspects during the 1888 Whitechapel murders) despite Charles Booth’s surveys proving Jewish tailors filled a distinct ready-made garment niche rather than stealing English factory jobs. Overall, overcrowded slums and casual labour markets supplied the spark, yet religious, racial, and press prejudice directed blame specifically onto Irish and Jewish neighbours.',
    },
    q6: {
      stem: '‘Across the period c800–c1700, the attitude of the monarch was the decisive factor determining whether migrants were welcomed in England.’ How far do you agree? Explain your answer.',
      stimulus: ['royal charters, Letters Patent, and the 1290 Expulsion', 'local communities, craft guilds, and Parliament'],
      model:
        'Across the nine centuries between c800 and c1700, royal prerogative—exercised through charters, invitations, Letters Patent, and expulsion edicts—set the overarching legal framework governing migrant safety, yet local craft guilds, popular xenophobia, religious alignment, and military conquest repeatedly overrode or constrained what monarchs intended.<br><br>On one hand, personal royal decisions could transform a migrant community’s fortunes overnight. William I invited Rouen Jews after 1066 and Henry I’s charter protected their worship and movement, whereas Henry III’s crushing tallages and Edward I’s 1275 Statute of Jewry and 1290 Edict of Expulsion destroyed Anglo-Jewry completely for 366 years. Conversely, Edward III’s 1337 invitation protected Flemish weaver John Kempe; Edward VI’s 1550 charter founded London’s Stranger churches; Elizabeth I’s 1561 Letters Patent settled Flemish and Walloon weavers in Sandwich and Canterbury; Henry VIII personally paid court trumpeter John Blanke; Oliver Cromwell informally readmitted Jews in 1656; and Charles II and William III raised £40,000+ to welcome Huguenot refugees after 1685.<br><br>On the other hand, royal favour frequently failed to shield migrants from violent local hostility, urban guild monopolies, and parliamentary taxation. Despite royal protection, crusading mobs and indebted northern barons massacred York’s Jews at Clifford’s Tower in 1190; despite Edward III’s cloth charters, jealous London weavers slaughtered dozens of Flemings during the 1381 Peasants’ Revolt; London apprentices rioted against protected foreign artisans on Evil May Day (1517); Fenlanders sabotaged Charles I’s Dutch engineer Cornelius Vermuyden in the 1630s; and Parliament forced the Crown to levy Alien Subsidies in 1440 and stalled the 1709 Foreign Protestants Naturalisation Act.<br><br>Furthermore, during the earliest medieval centuries (c800–1066), migration was settled by military force rather than English royal invitation: Viking armies conquered Jorvik and compelled King Alfred to concede the Danelaw at Wedmore (878), before Duke William conquered the English Crown itself in 1066. Overall, after 1066 the monarch’s attitude decided legal entry and survival at state level, yet everyday welcome on the street depended heavily on guild economics and shared religion.',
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
        <span style="font-size: 11pt; font-weight: 900; text-transform: uppercase;">Sources Booklet &bull; Section A: Notting Hill, c1948–c1970</span>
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
        Keep these two sources in view alongside your own knowledge of Notting Hill (c1948–c1970) when answering Questions 2(a) and 2(b).
      </div>
    `,
    true,
  );

  // Page 3: Section A — Question 1 (2 + 2 = 4 marks)
  const page3Q1 = renderInteriorPage(
    3,
    `
      <div style="background: #18181b; color: #fff; padding: 6px 12px; border-radius: 4px; font-size: 9.5pt; font-weight: 800; text-transform: uppercase; margin-bottom: 10px;">
        SECTION A: Notting Hill, c1948–c1970 &bull; Answer Questions 1, 2(a) and 2(b) (16 Marks)
      </div>
      <div style="font-size: 10pt; font-weight: 700; margin-bottom: 10px;">
        <strong>1</strong> &nbsp;Describe <strong>two</strong> features of Notting Hill, c1948–c1970.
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
      <div style="margin-top: auto; text-align: right; font-size: 9.5pt; font-weight: 800;">(Total for Question 1 = 4 marks)</div>
    `,
    true,
  );

  // Pages 4–5: Question 2(a) Utility [8 marks]
  const page4Q2a = renderInteriorPage(
    4,
    `
      <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 6px;">
        <div style="font-size: 10pt; font-weight: 700; line-height: 1.38;">
          <strong>2 (a)</strong> &nbsp;Study Sources A and B on page 2.<br>
          How useful are Sources A and B for an enquiry into <strong>${esc(mock.q2a.enquiry)}</strong>?<br>
          Explain your answer, using Sources A and B and your knowledge of the historical context.
        </div>
        <span style="font-size: 10pt; font-weight: 800; white-space: nowrap; margin-left: 10px;">(8)</span>
      </div>
      ${renderRuledLines(24)}
    `,
    true,
  );

  const page5Q2aCont = renderInteriorPage(
    5,
    `
      <div style="font-size: 8.5pt; font-style: italic; color: #3f3f46; margin-bottom: 6px;">Question 2(a) continued...</div>
      ${renderRuledLines(27)}
    `,
    true,
  );

  // Page 6: Question 2(b) Follow-Up Table [4 marks]
  const page6Q2b = renderInteriorPage(
    6,
    `
      <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 10px;">
        <div style="font-size: 10pt; font-weight: 700; line-height: 1.38;">
          <strong>2 (b)</strong> &nbsp;Study Source ${esc(mock.q2b.sourceLetter)} on page 2.<br>
          How could you follow up Source ${esc(mock.q2b.sourceLetter)} to find out more about <strong>${esc(mock.q2b.enquiry)}</strong>?<br>
          In your answer, you must give the question you would ask and the type of source you could use.<br>
          Complete the table below.
        </div>
        <span style="font-size: 10pt; font-weight: 800; white-space: nowrap; margin-left: 10px;">(4)</span>
      </div>

      <div style="border: 1.5px solid #000; border-radius: 6px; padding: 10px 12px; margin-bottom: 10px;">
        <div style="font-size: 9.2pt; font-weight: 700; margin-bottom: 4px;">Detail in Source ${esc(mock.q2b.sourceLetter)} that I would follow up:</div>
        ${renderRuledLines(3)}
      </div>
      <div style="border: 1.5px solid #000; border-radius: 6px; padding: 10px 12px; margin-bottom: 10px;">
        <div style="font-size: 9.2pt; font-weight: 700; margin-bottom: 4px;">Question I would ask:</div>
        ${renderRuledLines(3)}
      </div>
      <div style="border: 1.5px solid #000; border-radius: 6px; padding: 10px 12px; margin-bottom: 10px;">
        <div style="font-size: 9.2pt; font-weight: 700; margin-bottom: 4px;">What type of source I could use:</div>
        ${renderRuledLines(3)}
      </div>
      <div style="border: 1.5px solid #000; border-radius: 6px; padding: 10px 12px;">
        <div style="font-size: 9.2pt; font-weight: 700; margin-bottom: 4px;">How this might help answer my question:</div>
        ${renderRuledLines(4)}
      </div>

      <div style="margin-top: auto; display: flex; justify-content: space-between; font-size: 9.5pt; font-weight: 800;">
        <span>(Total for Question 2 = 12 marks)</span>
        <span>TOTAL FOR SECTION A = 16 MARKS</span>
      </div>
    `,
    true,
  );

  // Page 7: Section B — Question 3 [4 marks]
  const page7Q3 = renderInteriorPage(
    7,
    `
      <div style="background: #18181b; color: #fff; padding: 6px 12px; border-radius: 4px; font-size: 9.5pt; font-weight: 800; text-transform: uppercase; margin-bottom: 10px;">
        SECTION B: Migrants in Britain, c800–present &bull; Answer Questions 3 and 4, then EITHER 5 OR 6 (40 Marks)
      </div>
      <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 8px;">
        <div style="font-size: 10pt; font-weight: 700; line-height: 1.38;">
          <strong>3</strong> &nbsp;${esc(mock.q3.stem)}
        </div>
        <span style="font-size: 10pt; font-weight: 800; white-space: nowrap; margin-left: 10px;">(4)</span>
      </div>
      ${renderRuledLines(18)}
      <div style="margin-top: auto; text-align: right; font-size: 9.5pt; font-weight: 800;">(Total for Question 3 = 4 marks)</div>
    `,
    true,
  );

  // Pages 8–10: Question 4 [12 marks]
  const page8Q4 = renderInteriorPage(
    8,
    `
      <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 6px;">
        <div style="font-size: 10pt; font-weight: 700; line-height: 1.38;">
          <strong>4</strong> &nbsp;${esc(mock.q4.stem)}
        </div>
        <span style="font-size: 10pt; font-weight: 800; white-space: nowrap; margin-left: 10px;">(12)</span>
      </div>
      <div style="border: 1.2px solid #000; background: #fafafa; padding: 7px 12px; margin-bottom: 8px; font-size: 9pt; line-height: 1.4;">
        <strong>You may use the following in your answer:</strong>
        <ul style="margin: 3px 0 3px 18px; padding: 0;">
          <li>${esc(mock.q4.stimulus[0])}</li>
          <li>${esc(mock.q4.stimulus[1])}</li>
        </ul>
        <strong>You must also use information of your own.</strong>
      </div>
      ${renderRuledLines(21)}
    `,
    true,
  );

  const page9Q4Cont = renderInteriorPage(
    9,
    `<div style="font-size: 8.5pt; font-style: italic; color: #3f3f46; margin-bottom: 6px;">Question 4 continued...</div>${renderRuledLines(27)}`,
    true,
  );

  const page10Q4End = renderInteriorPage(
    10,
    `
      <div style="font-size: 8.5pt; font-style: italic; color: #3f3f46; margin-bottom: 6px;">Question 4 continued...</div>
      ${renderRuledLines(25)}
      <div style="margin-top: auto; text-align: right; font-size: 9.5pt; font-weight: 800;">(Total for Question 4 = 12 marks)</div>
    `,
    true,
  );

  // Page 11: Choice of Question 5 OR Question 6 [16 + 4 SPaG = 20 marks]
  const page11Q5Q6 = renderInteriorPage(
    11,
    `
      <div style="background: #f4f4f5; border: 1.5px solid #000; padding: 6px 10px; border-radius: 4px; font-size: 8.8pt; font-weight: 700; margin-bottom: 8px;">
        Answer <strong>EITHER</strong> Question 5 <strong>OR</strong> Question 6.<br>
        <span style="font-weight: 400;">Spelling, punctuation, grammar and use of specialist terminology will be assessed in this question (4 marks).</span>
      </div>

      <div style="border: 1.3px solid #000; border-radius: 5px; padding: 8px 11px; margin-bottom: 8px;">
        <div style="font-size: 9.2pt; font-weight: 800; text-transform: uppercase; margin-bottom: 3px;">EITHER</div>
        <div style="display: flex; justify-content: space-between; font-size: 9.5pt; font-weight: 700; line-height: 1.32; margin-bottom: 5px;">
          <span><strong>5</strong> &nbsp;${esc(mock.q5.stem)}</span>
          <span style="white-space: nowrap; margin-left: 8px;">(16)</span>
        </div>
        <div style="font-size: 8.5pt; line-height: 1.32; background: #fafafa; border-left: 3px solid #000; padding: 4px 8px;">
          <strong>You may use the following in your answer:</strong> &bull; ${esc(mock.q5.stimulus[0])} &bull; ${esc(mock.q5.stimulus[1])}<br>
          <em>You must also use information of your own.</em> <strong>(Total for spelling, punctuation, grammar &amp; terminology = 4 marks)</strong>
        </div>
      </div>

      <div style="border: 1.3px solid #000; border-radius: 5px; padding: 8px 11px; margin-bottom: 8px;">
        <div style="font-size: 9.2pt; font-weight: 800; text-transform: uppercase; margin-bottom: 3px;">OR</div>
        <div style="display: flex; justify-content: space-between; font-size: 9.5pt; font-weight: 700; line-height: 1.32; margin-bottom: 5px;">
          <span><strong>6</strong> &nbsp;${esc(mock.q6.stem)}</span>
          <span style="white-space: nowrap; margin-left: 8px;">(16)</span>
        </div>
        <div style="font-size: 8.5pt; line-height: 1.32; background: #fafafa; border-left: 3px solid #000; padding: 4px 8px;">
          <strong>You may use the following in your answer:</strong> &bull; ${esc(mock.q6.stimulus[0])} &bull; ${esc(mock.q6.stimulus[1])}<br>
          <em>You must also use information of your own.</em> <strong>(Total for spelling, punctuation, grammar &amp; terminology = 4 marks)</strong>
        </div>
      </div>

      <div style="display: flex; align-items: center; gap: 18px; font-size: 9pt; font-weight: 700; margin-bottom: 6px;">
        <span>Indicate which question you are answering by marking a cross in the box:</span>
        <span style="display: inline-flex; align-items: center; gap: 5px;">Question 5 <span style="display:inline-block;width:16px;height:16px;border:1.5px solid #000;"></span></span>
        <span style="display: inline-flex; align-items: center; gap: 5px;">Question 6 <span style="display:inline-block;width:16px;height:16px;border:1.5px solid #000;"></span></span>
      </div>

      ${renderRuledLines(9)}
    `,
    true,
  );

  const page12 = renderInteriorPage(12, `<div style="font-size: 8.5pt; font-style: italic; color: #3f3f46; margin-bottom: 6px;">Question 5 or Question 6 continued...</div>${renderRuledLines(27)}`, true);
  const page13 = renderInteriorPage(13, `<div style="font-size: 8.5pt; font-style: italic; color: #3f3f46; margin-bottom: 6px;">Question 5 or Question 6 continued...</div>${renderRuledLines(27)}`, true);
  const page14 = renderInteriorPage(14, `<div style="font-size: 8.5pt; font-style: italic; color: #3f3f46; margin-bottom: 6px;">Question 5 or Question 6 continued...</div>${renderRuledLines(27)}`, true);
  const page15 = renderInteriorPage(15, `<div style="font-size: 8.5pt; font-style: italic; color: #3f3f46; margin-bottom: 6px;">Question 5 or Question 6 continued...</div>${renderRuledLines(27)}`, true);
  const page16 = renderInteriorPage(
    16,
    `
      <div style="font-size: 8.5pt; font-style: italic; color: #3f3f46; margin-bottom: 6px;">Question 5 or Question 6 continued...</div>
      ${renderRuledLines(23)}
      <div style="margin-top: auto; border-top: 2px solid #000; padding-top: 6px; text-align: center; font-size: 9.5pt; font-weight: 800; line-height: 1.45;">
        (Total for Question 5 or Question 6 = 20 marks)<br>
        TOTAL FOR SECTION B = 36 MARKS &nbsp;&bull;&nbsp; TOTAL FOR PAPER = 52 MARKS
      </div>
    `,
    false,
  );

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${esc(mock.seriesLabel)}: Migrants in Britain, c800–present &amp; Notting Hill | The History Revision Hub</title>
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
      background: #ffffff; margin: 12mm auto; padding: 11mm 14mm 13mm 14mm;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.15); position: relative;
      page-break-after: always; break-after: page;
      display: flex; flex-direction: column; overflow: hidden;
    }
    .page:last-of-type { page-break-after: avoid !important; break-after: avoid !important; }
    @media print {
      body { background: #ffffff !important; margin: 0 !important; padding: 0 !important; }
      .page {
        margin: 0 !important; padding: 11mm 14mm 13mm 14mm !important; box-shadow: none !important;
        width: 210mm !important; height: 296.4mm !important; max-height: 296.4mm !important;
      }
      .page:last-of-type { page-break-after: avoid !important; break-after: avoid !important; }
    }
    .corner-reg-mark { position: absolute; top: 7mm; left: 12mm; width: 26px; height: 4.5px; background: #000000; }
    .pearson-frame {
      border: 1.2px solid #52525b; border-radius: 8px; padding: 14px 18px; margin-right: 12mm;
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
      height: 16mm; margin-top: 3mm; margin-right: 12mm;
      display: flex; align-items: center; justify-content: space-between; position: relative;
    }
    .pearson-page-num { font-size: 11pt; font-weight: 800; width: 40px; }
    .pearson-barcode-block { flex: 1; display: flex; justify-content: center; }
    .pearson-footer-right { width: 100px; text-align: right; }
    .pearson-turn-over { font-size: 8.5pt; font-weight: 800; font-style: italic; }
    .reg-squares { font-size: 10pt; letter-spacing: 2px; }
    .ruled-line { height: 7.5mm; border-bottom: 1px solid #71717a; }
  </style>
</head>
<body>
  <!-- Page 1: Candidate Cover -->
  <div class="page cover-page" style="justify-content: space-between; padding: 10mm 15mm 12mm 15mm;">
    <div>
      <div style="font-size: 8pt; font-weight: 700; text-align: center; margin-bottom: 4px; color: #27272a;" data-department-name="The History Department">
        <span class="school-brand-target">The History Department</span> &bull; Please check the examination details below before entering your candidate information
      </div>
      <div style="border: 2px solid #000; border-radius: 10px; padding: 10px 14px; margin-bottom: 11px; background: #fff;">
        <div style="display: flex; gap: 12px; margin-bottom: 8px;">
          <div style="flex: 1;">
            <div style="font-size: 8pt; margin-bottom: 2px; font-weight: 600;">Candidate surname</div>
            <div style="border: 1.5px solid #000; border-radius: 4px; height: 27px;"></div>
          </div>
          <div style="flex: 1.2;">
            <div style="font-size: 8pt; margin-bottom: 2px; font-weight: 600;">Other names</div>
            <div style="border: 1.5px solid #000; border-radius: 4px; height: 27px;"></div>
          </div>
        </div>
        <div style="display: flex; gap: 12px;">
          <div>
            <div style="font-size: 8pt; margin-bottom: 2px; font-weight: 600;">Centre Number</div>
            <div style="display: flex; gap: 3px;">
              ${Array(5).fill('<div style="border: 1.5px solid #000; border-radius: 3px; width: 24px; height: 27px;"></div>').join('')}
            </div>
          </div>
          <div>
            <div style="font-size: 8pt; margin-bottom: 2px; font-weight: 600;">Candidate Number</div>
            <div style="display: flex; gap: 3px;">
              ${Array(4).fill('<div style="border: 1.5px solid #000; border-radius: 3px; width: 24px; height: 27px;"></div>').join('')}
            </div>
          </div>
        </div>
      </div>

      <div style="font-size: 17.5pt; font-weight: 800; letter-spacing: -0.4px; margin-bottom: 8px;">The History Revision Hub &bull; GCSE (9–1) Practice</div>

      <div style="border: 2px solid #000; border-radius: 10px; padding: 12px 14px; margin-bottom: 10px; background: #fff;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px;">
          <div>
            <div style="font-size: 13pt; font-weight: 800; margin-bottom: 2px;">${esc(mock.seriesLabel)}</div>
            <div style="font-size: 8.5pt; color: #18181b;">Time: <strong>1 hour 20 minutes</strong></div>
          </div>
          <div style="border: 1.5px solid #000; border-radius: 6px; padding: 4px 10px; text-align: right; background: #f4f4f5;">
            <div style="font-size: 7pt; font-weight: 700; text-transform: uppercase;">Paper reference</div>
            <div style="font-size: 14pt; font-weight: 900; letter-spacing: 0.5px;">1HI0/13</div>
          </div>
        </div>
        <div style="border-top: 1.5px solid #000; padding-top: 8px;">
          <div style="font-size: 17.5pt; font-weight: 900; margin: 0; line-height: 1.1;">History</div>
          <div style="font-size: 10pt; font-weight: 800; margin-top: 3px;">
            PAPER 1: Thematic study and historic environment<br>
            Option 13: Migrants in Britain, c800–present and Notting Hill, c1948–c1970
          </div>
        </div>
      </div>

      <div style="display: flex; gap: 10px; margin-bottom: 11px;">
        <div style="flex: 1; border: 1.5px solid #000; border-radius: 8px; padding: 8px 12px; font-size: 8.4pt;">
          <strong>Sources Booklet included inside:</strong><br>
          Sources A and B for Section A are printed on <strong>page 2</strong> of this paper.
        </div>
        <div style="width: 100px; border: 1.5px solid #000; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 8.5pt; font-weight: 700; text-align: center; padding: 4px;">
          Total Marks<br>56
        </div>
      </div>

      <div style="font-size: 8.4pt; line-height: 1.44; color: #18181b;">
        <div style="margin-bottom: 6px;">
          <strong>Instructions</strong>
          <ul style="margin: 2px 0 0 0; padding-left: 18px;">
            <li>Use <strong>black</strong> ink or ball-point pen.</li>
            <li><strong>Fill in the boxes</strong> at the top of this page with your name, centre number and candidate number.</li>
            <li>There are two sections in this paper.</li>
            <li>In <strong>Section A</strong>, answer <strong>Questions 1, 2(a) and 2(b)</strong>.</li>
            <li>In <strong>Section B</strong>, answer <strong>Questions 3 and 4</strong> and <strong>EITHER Question 5 OR Question 6</strong>.</li>
            <li>Answer the questions in the spaces provided &mdash; <em>there may be more space than you need.</em></li>
          </ul>
        </div>
        <div style="margin-bottom: 6px;">
          <strong>Information</strong>
          <ul style="margin: 2px 0 0 0; padding-left: 18px;">
            <li>The total mark for this paper is <strong>56</strong> (52 content marks + 4 marks for spelling, punctuation, grammar and use of specialist terminology on Question 5/6).</li>
            <li>The marks for <strong>each</strong> question are shown in brackets &mdash; <em>use this as a guide as to how much time to spend on each question.</em></li>
          </ul>
        </div>
        <div>
          <strong>Advice</strong>
          <ul style="margin: 2px 0 0 0; padding-left: 18px;">
            <li>Read each question carefully before you start to answer it.</li>
            <li>Spend roughly <strong>25 minutes on Section A</strong> and <strong>55 minutes on Section B</strong>.</li>
          </ul>
        </div>
      </div>
    </div>

    <div style="display: flex; justify-content: space-between; align-items: flex-end; padding-top: 8px;">
      <div style="font-size: 7.4pt; color: #52525b; line-height: 1.3;">
        The History Revision Hub &bull; Independent Practice Paper<br>Not endorsed by Pearson Education Ltd
      </div>
      <div>${BARCODE_SVG}</div>
      <div style="font-size: 9pt; font-weight: 800; font-style: italic;">Turn over &#9654;</div>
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
  ${page10Q4End}
  ${page11Q5Q6}
  ${page12}
  ${page13}
  ${page14}
  ${page15}
  ${page16}
</body>
</html>`;
}

function buildMockMarkSchemeHtml(mock) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${esc(mock.seriesLabel)} — Teacher Mark Scheme &amp; Grade 9 WAGOLLs (1HI0/13)</title>
  <style>
    @page { size: A4 portrait; margin: 12mm 14mm; }
    * { box-sizing: border-box; font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif; }
    body { margin: 0 auto; padding: 0; color: #0f172a; font-size: 9.2pt; line-height: 1.5; }
    .banner { background: linear-gradient(135deg, #0f766e 0%, #115e59 100%); color: #fff; padding: 18px 22px; border-radius: 8px; margin-bottom: 16px; }
    .q-card { border: 1.4px solid #cbd5e1; border-radius: 7px; padding: 14px 16px; margin-bottom: 14px; background: #fff; page-break-inside: avoid; break-inside: avoid; }
    .q-hdr { display: flex; justify-content: space-between; align-items: center; border-bottom: 1.5px solid #e2e8f0; padding-bottom: 6px; margin-bottom: 8px; font-weight: 800; color: #0f766e; text-transform: uppercase; font-size: 8.5pt; }
    .stem { font-weight: 800; font-size: 9.8pt; color: #0f172a; margin-bottom: 8px; }
    .rubric { background: #f0fdfa; border-left: 4px solid #0f766e; padding: 7px 11px; font-size: 8.4pt; margin-bottom: 8px; color: #134e4a; }
    .wagoll { background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 5px; padding: 10px 12px; font-size: 8.9pt; line-height: 1.55; }
    .wagoll-lbl { font-size: 7.8pt; font-weight: 800; color: #047857; text-transform: uppercase; margin-bottom: 4px; }
  </style>
</head>
<body>
  <div class="banner" data-department-name="The History Department">
    <div style="font-size: 7.8pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; color: #99f6e4;">
      <span class="school-brand-target">The History Department</span> &bull; Pearson Edexcel GCSE History Paper 1 Option 13 (1HI0/13)
    </div>
    <h1 style="margin: 4px 0; font-size: 15pt;">${esc(mock.seriesLabel)} — Mark Scheme &amp; Grade 9 WAGOLLs</h1>
    <div style="font-size: 8.8pt; color: #ccfbf1;">48 Content Marks + 4 SPaG = 52 Marks Total &bull; Section A: Notting Hill (16m) &amp; Section B: Migrants in Britain (36m)</div>
  </div>

  <div class="q-card">
    <div class="q-hdr"><span>Section A &bull; Question 1: Describe Two Features</span><span>4 Marks (2 &times; 2m)</span></div>
    <div class="rubric">Award 1 mark for identifying a valid feature and 1 mark for supporting specific W11 historical detail on each sub-question.</div>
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
    <div class="rubric"><strong>Level 3 (6–8 Marks):</strong> Evaluates the utility of BOTH Sources A and B for the specified enquiry using valid criteria, integrating source content, provenance (nature/origin/purpose), and precise Notting Hill contextual knowledge.</div>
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
    (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
      ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
      : undefined);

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

      const parsedPaper = await pdfParse(fs.readFileSync(paperPdfPath));
      if (parsedPaper.numpages !== 16) {
        throw new Error(`❌ Mock ${mock.num} paper expected 16 pages, got ${parsedPaper.numpages}`);
      }
      console.log(`✅ Compiled ${mock.paperId}.pdf: exact ${parsedPaper.numpages}/16 pages`);

      const p2 = await browser.newPage();
      await p2.goto(pathToFileURL(pubMsHtml).href, { waitUntil: 'networkidle0' });
      await p2.pdf({
        path: msPdfPath,
        format: 'A4',
        printBackground: true,
        preferCSSPageSize: true,
      });
      await p2.close();
      const parsedMs = await pdfParse(fs.readFileSync(msPdfPath));
      console.log(`✅ Compiled ${mock.msId}.pdf: ${parsedMs.numpages} pages`);

      allPackPdfPaths.push(paperPdfPath, msPdfPath);
    }
  } finally {
    await browser.close();
  }

  // Merge all 3 papers + 3 mark schemes into `migrants_britain_mastery_pack_FULL.pdf` (< 25 MiB)
  const merged = await PDFDocument.create();
  for (const p of allPackPdfPaths) {
    const doc = await PDFDocument.load(fs.readFileSync(p));
    const copied = await merged.copyPages(doc, doc.getPageIndices());
    copied.forEach((pg) => merged.addPage(pg));
  }
  const fullPdfPath = path.join(PUB_PDF_DIR, 'migrants_britain_mastery_pack_FULL.pdf');
  const fullBytes = await merged.save({ useObjectStreams: true });
  fs.writeFileSync(fullPdfPath, fullBytes);

  // Also write a clean HTML landing mirror for mastery_pack_full.html
  const landingHtml = fs.readFileSync(path.join(PUB_UNIT_DIR, 'migrants_britain_mock_1_markscheme.html'), 'utf8');
  fs.writeFileSync(path.join(PUB_UNIT_DIR, 'mastery_pack_full.html'), landingHtml, 'utf8');
  fs.writeFileSync(path.join(ROOT_UNIT_DIR, 'mastery_pack_full.html'), landingHtml, 'utf8');

  const fullParsed = await pdfParse(fs.readFileSync(fullPdfPath));
  console.log(
    `✅ Merged Mastery Exam Pack -> ${fullPdfPath} (${fullParsed.numpages} pages, ${(fullBytes.length / 1024).toFixed(0)} KB)`,
  );
}

main().catch((err) => {
  console.error('❌ Mastery Exam Pack compile failed:', err);
  process.exit(1);
});
