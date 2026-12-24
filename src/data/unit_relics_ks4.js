/**
 * KS4 / GCSE / iGCSE / OCR Ancient History Museum Exhibition Archives (Wave 4A+ Units)
 * Split from unit_relics.js to stay cleanly below the 500 KiB Vite JS chunk ceiling.
 * HistoryStep (historystep.co.uk)
 */

export const KS4_UNIT_RELIC_COLLECTIONS = {
  crime_punishment: {
    unitId: 'crime_punishment',
    title: 'Crime & Punishment in Britain, c1000–Present',
    era: 'c1000–Present',
    keyStage: 'GCSE',
    curatorDebate: {
      title: 'Settle the Historians’ Debate: What Drove Changes in Crime & Policing Most?',
      prompt:
        'Using these six surviving objects instead of statutes alone, pick one object supporting each claim—then write your own Museum Label.',
      writtenRecordsTerm: 'Parliamentary statutes',
      claimA: {
        label: 'Claim A · Rulers, Fear & Ideology',
        text: 'Kings, courts, and newspapers reshaped crime and policing mainly to enforce royal authority, religious conformity, and social order.',
      },
      claimB: {
        label: 'Claim B · Urban Growth & Technology',
        text: 'Expanding cities, printed networks, and new tools like telephones forced policing to evolve from local customs into rapid national services.',
      },
      synthesis:
        'From Æthelberht’s compensation tariff and James I’s witch-hunting treatise to Booth’s poverty map and the 999 rotary dial, Britain’s legal history blends top-down control with practical adaptation to growing streets and new technology.',
    },
    exhibits: [
      {
        id: 'cp_01',
        tier: 1,
        lessonIndex: 0,
        name: 'Textus Roffensis (Anglo-Saxon Law Code)',
        date: 'c. 1122 copy of c. 600 code',
        lessonLink: 'KT 1.1 · Anglo-Saxon Crime, Tithings & Wergild',
        accreditationCue: 'Complete KT 1.1 Quick Recall (60%+) or Quiz',
        image: 'images/crime_punishment/cinema/kt1_textus_roffensis_godes_feoh.png',
        archive: 'Medway Archives Centre, Rochester Cathedral',
        mysteryClues: [
          { label: 'Language', value: 'Old English headings beginning “Godes feoh”' },
          { label: 'Layout', value: 'Neat ranked columns listing silver shilling payments' },
          { label: 'Date', value: 'Copied by cathedral scribes in Rochester around 1122' },
        ],
        mysteryPrompt:
          'Why did early English kings write down exact silver prices for every crime instead of sending offenders to prison?',
        hypotheses: [
          {
            id: 'a',
            text: 'To raise money for Norman castle-building across Kent',
            isMatch: false,
            note: 'The law code originates with Anglo-Saxon King Æthelberht centuries before Norman castles.',
          },
          {
            id: 'b',
            text: 'To replace deadly blood feuds with graded cash compensation',
            isMatch: true,
            note: 'Correct — wergild and ranked fines kept communities intact without long-term prisons.',
          },
          {
            id: 'c',
            text: 'To record names of suspects transported overseas by ship',
            isMatch: false,
            note: 'Overseas transportation began in the seventeenth century, not Anglo-Saxon England.',
          },
        ],
        placard:
          'Copied at Rochester Cathedral around 1122, the Textus Roffensis preserves King Æthelberht’s seventh-century law code—the oldest written law in English, pricing every injury in shillings to halt blood feuds.',
        revealHeading: 'What Norman Statutes Miss',
        revealsWhatChroniclesMiss:
          'Shows how Norman monks actively preserved Anglo-Saxon legal customs alongside their own rule.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Lists ideal royal fines, not how often local villagers actually paid them in full.',
        whyItMatters:
          'Anchors KT 1.1’s core principle that early English justice favoured compensation over imprisonment.',
      },
      {
        id: 'cp_02',
        tier: 2,
        lessonIndex: 7,
        name: 'King James I’s “Daemonologie” (1603 Edition)',
        date: '1603',
        lessonLink: 'KT 2.4 · Matthew Hopkins & East Anglian Witch-Hunts',
        accreditationCue: 'Complete KT 2.4 Quick Recall (60%+) or Quiz',
        image: 'images/crime_punishment/kt2_daemonologie_james_i.jpg',
        archive: 'Wellcome Collection, London',
        mysteryClues: [
          { label: 'Title', value: '“DÆMONOLOGIE, IN FORME OF A DIALOGUE”' },
          { label: 'Author', value: 'King James I of England (VI of Scotland)' },
          { label: 'Print', value: 'London edition issued the year James took the throne' },
        ],
        mysteryPrompt:
          'How did a small printed royal treatise turn local village suspicions into deadly capital trials?',
        hypotheses: [
          {
            id: 'a',
            text: 'It gave magistrates royal authority to treat witchcraft as treason',
            isMatch: true,
            note: 'Spot on — royal print linked suspected magic directly to plots against the godly Crown.',
          },
          {
            id: 'b',
            text: 'It banned local villagers from bringing witchcraft accusations to court',
            isMatch: false,
            note: 'James actually strengthened witchcraft laws in 1604 rather than ending prosecutions.',
          },
          {
            id: 'c',
            text: 'It taught parish constables to rely on scientific laboratory testing',
            isMatch: false,
            note: 'Royal Society scepticism only grew decades later, after the Civil War witch-hunts.',
          },
        ],
        placard:
          'Printed in London in 1603, Daemonologie laid out King James I’s belief that witches plotted against godly monarchs—helping fuel stricter 1604 statutes and Matthew Hopkins’s later witch-hunts.',
        revealHeading: 'What Trial Transcripts Miss',
        revealsWhatChroniclesMiss:
          'Exposes the direct link between cheap print, royal panic, and local courtroom verdicts.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Shows elite royal fears, not whether ordinary neighbours always believed every accusation.',
        whyItMatters:
          'Explains why the Crown helped escalate seventeenth-century witchcraft prosecutions.',
      },
      {
        id: 'cp_03',
        tier: 3,
        lessonIndex: 8,
        name: '“Police Gazette; or, Hue and Cry” (No. 371)',
        date: '6 August 1831',
        lessonLink: 'KT 3.1 · Highway Robbery, Poaching & Smuggling',
        accreditationCue: 'Complete KT 3.1 Quick Recall (60%+) or Quiz',
        image: 'images/crime_punishment/cinema/kt3_hue_and_cry_gazette_1831.jpg',
        archive: 'British Library, London',
        mysteryClues: [
          { label: 'Masthead', value: 'Royal Crest between “POLICE GAZETTE” and “HUE AND CRY”' },
          { label: 'Contents', value: 'Columns offering cash rewards for stolen horses and forgery' },
          { label: 'Date', value: 'Saturday, August 6, 1831' },
        ],
        mysteryPrompt:
          'Why was a national crime sheet still printing medieval “hue and cry” wording two years after Peel founded the Met?',
        hypotheses: [
          {
            id: 'a',
            text: 'Robert Peel had abolished all county magistrates across Britain',
            isMatch: false,
            note: 'County forces were not made compulsory until the 1856 County and Borough Police Act.',
          },
          {
            id: 'b',
            text: 'London’s Met only operated inside royal palace gardens until 1850',
            isMatch: false,
            note: 'The Met patrolled a seven-mile radius around Charing Cross from September 1829.',
          },
          {
            id: 'c',
            text: 'Most areas outside London still relied on rewards and parish alerts',
            isMatch: true,
            note: 'Exactly — policing evolved slowly, fusing older local pursuit with national notices.',
          },
        ],
        placard:
          'Issue 371 of the Police Gazette (6 August 1831) linked Bow Street intelligence with old hue-and-cry reward columns for stolen horses, church plate, and forged cheques across England.',
        revealHeading: 'What London Histories Miss',
        revealsWhatChroniclesMiss:
          'Proves professional policing arrived unevenly outside London well into the 1830s.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Records reported rewards, not how many suspects were ever caught or convicted.',
        whyItMatters:
          'Bridges KT 2 watchmen and KT 3 professionalisation cleanly inside one document.',
      },
      {
        id: 'cp_04',
        tier: 4,
        lessonIndex: 10,
        name: 'Metropolitan Police Custodian Helmet',
        date: 'Mid-20th century (1863 pattern)',
        lessonLink: 'KT 3.3 · Fielding Brothers, Peel’s Met & CID',
        accreditationCue: 'Complete KT 3.3 Quick Recall (60%+) or Quiz',
        image: 'images/crime_punishment/cinema/cp_met_custodian_helmet.jpg',
        archive: 'Metropolitan Police Heritage Collection',
        mysteryClues: [
          { label: 'Badge', value: 'Silver Brunswick star reading “METROPOLITAN POLICE”' },
          { label: 'Cypher', value: '“EIIR” marking a mid-20th-century issue of the 1863 design' },
          { label: 'Shell', value: 'Tall rounded cork dome covered in dark navy wool felt' },
        ],
        mysteryPrompt:
          'Why did London’s police keep this distinctive civilian dome instead of wearing army helmets?',
        hypotheses: [
          {
            id: 'a',
            text: 'To project calm civilian authority and avoid looking like soldiers',
            isMatch: true,
            note: 'Right — “policing by consent” relied on visible, clearly non-military uniforms.',
          },
          {
            id: 'b',
            text: 'To conceal officers’ faces while patrolling Whitechapel alleys at night',
            isMatch: false,
            note: 'The Custodian helmet left the face open and deliberately made officers easy to spot.',
          },
          {
            id: 'c',
            text: 'Because Parliament banned protective cork crowns during the 1840s',
            isMatch: false,
            note: 'Cork helmets were introduced in 1863 specifically to replace earlier reinforced top hats.',
          },
        ],
        placard:
          'Introduced in 1863 to replace Peel’s top hats, the Custodian helmet protected constables while signalling civilian policing by consent—remaining in service into Elizabeth II’s reign.',
        revealHeading: 'What Acts of Parliament Miss',
        revealsWhatChroniclesMiss:
          'Shows how visual design helped overcome deep British fear of an armed state police.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'This EIIR helmet shows pattern continuity, not the leather-topped 1829 uniform itself.',
        whyItMatters:
          'Illustrates long-term continuity in Metropolitan Police identity from 1863 onward.',
      },
      {
        id: 'cp_05',
        tier: 5,
        lessonIndex: 13,
        name: 'GPO 300-Series Rotary Emergency Telephone',
        date: 'c. 1937–1960s',
        lessonLink: 'KT 4.2 · Modern Policing, Tech & DNA',
        accreditationCue: 'Complete KT 4.2 Quick Recall (60%+) or Quiz',
        image: 'images/crime_punishment/cinema/kt4_gpo_999_rotary_telephone.jpg',
        archive: 'Science Museum Group, London',
        mysteryClues: [
          { label: 'Body', value: 'Heavy black Bakelite case introduced in 1937' },
          { label: 'Dial', value: 'Silver rotary wheel with “ENTERPRISE 1193” centre disc' },
          { label: 'Strip', value: 'Front label giving London “01-” seven-figure dialling notes' },
        ],
        mysteryPrompt:
          'How did turning three numbers on a rotary phone like this transform modern British policing?',
        hypotheses: [
          {
            id: 'a',
            text: 'It let police record suspect fingerprints over telephone wires',
            isMatch: false,
            note: 'Fingerprint databases stayed on paper cards and later computers, not rotary dials.',
          },
          {
            id: 'b',
            text: 'It replaced all magistrates’ courts with automated telephone juries',
            isMatch: false,
            note: 'Courts remained in person; 999 accelerated emergency dispatch, not verdicts.',
          },
          {
            id: 'c',
            text: 'It let citizens summon patrol cars directly within minutes via 999',
            isMatch: true,
            note: 'Spot on — launched in 1937, 999 turned emergency response into an instant national service.',
          },
        ],
        placard:
          'From the classic 1937 GPO 300-series design launched alongside the world’s first 999 system, heavy rotary phones connected British homes directly to rapid police dispatch.',
        revealHeading: 'What Crime Statistics Miss',
        revealsWhatChroniclesMiss:
          'Shows how faster reporting also boosted recorded crime figures as minor offences reached stations.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Displays domestic phone hardware, not rural call-box access in remote villages.',
        whyItMatters:
          'Links twentieth-century technology directly to changing policing response and public expectations.',
      },
      {
        id: 'cp_06',
        tier: 6,
        isSynthesisExhibit: true,
        lessonIndex: 17,
        name: 'Charles Booth’s Poverty Map of Whitechapel',
        date: '1889',
        lessonLink: 'KT 5.2 · Whitechapel’s Inhabitants & Lodging Houses',
        accreditationCue: 'Complete KT 5.2 Quick Recall (60%+) or Quiz',
        image: 'images/crime_punishment/kt5_booth_poverty_map_whitechapel_1889.jpg',
        archive: 'London School of Economics (Charles Booth Archive)',
        mysteryClues: [
          { label: 'Red Streets', value: 'Whitechapel High Street marked “middle class”' },
          { label: 'Black Alleys', value: 'Back streets near Christ Church flagged “lowest class”' },
          { label: 'Method', value: 'Compiled walking door-by-door with H Division constables' },
        ],
        mysteryPrompt:
          'Why did this colour-coded street map challenge newspaper claims about crime in 1880s Whitechapel?',
        hypotheses: [
          {
            id: 'a',
            text: 'It showed H Division already possessed full CCTV street coverage',
            isMatch: false,
            note: 'CCTV arrived nearly a century later; Whitechapel relied on gas lamps and foot beats.',
          },
          {
            id: 'b',
            text: 'It exposed severe poverty tucked right behind busy main roads',
            isMatch: true,
            note: 'Correct — Booth mapped how overcrowding and deprivation sat yards from wealthy shops.',
          },
          {
            id: 'c',
            text: 'It proved Whitechapel had no lodging houses or Irish migrants',
            isMatch: false,
            note: 'Dense lodging houses and migrant communities clustered throughout Spitalfields and Flower Street.',
          },
        ],
        placard:
          'Walked alongside H Division officers in 1889, Charles Booth’s colour-coded map linked dark rookeries, severe poverty, and overcrowded lodging houses sitting yards behind Whitechapel’s bright main road.',
        revealHeading: 'What Sensational Papers Miss',
        revealsWhatChroniclesMiss:
          'Replaces panic headlines with street-level data showing living conditions—and class bias.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Static 1889 colours cannot capture seasonal work shifts or individual tenants’ lives.',
        whyItMatters:
          'Unifies KT 5 Whitechapel environment, poverty, migration, and policing in one map.',
      },
    ],
  },

  american_west: {
    unitId: 'american_west',
    title: 'The American West, c1835–c1895',
    era: 'c1835–c1895',
    keyStage: 'GCSE',
    curatorDebate: {
      title: 'Settle the Historians’ Debate: What Reshaped the Plains Most?',
      prompt:
        'Use these six artefacts—including Cheyenne and Lakota ledger art—to weigh settler technology against Indigenous resistance and land dispossession.',
      writtenRecordsTerm: 'Washington treaties',
      claimA: {
        label: 'Claim A · Law, Wire & Industry',
        text: 'Federal land deeds, forged branding irons, railroads, and barbed wire rapidly divided and transformed the Great Plains into private farms and ranches.',
      },
      claimB: {
        label: 'Claim B · Indigenous Agency & Conflict',
        text: 'Plains nations contested every step—preserving military victories, treaty breaches, and memory directly in artwork when official reports erased them.',
      },
      synthesis:
        'Paper deeds and barbed wire eventually enclosed the Plains, yet Howling Wolf’s and Red Horse’s ledger drawings prove conquest was bitterly resisted and remembered in Indigenous voices—not silently accepted.',
    },
    exhibits: [
      {
        id: 'aw_01',
        tier: 1,
        lessonIndex: 4,
        name: 'Daniel Freeman’s Homestead Certificate No. 1',
        date: '20 January 1868',
        lessonLink: 'KT 2.1 · Railroads, Homestead Act & Farming Solutions',
        accreditationCue: 'Complete KT 2.1 Quick Recall (60%+) or Quiz',
        image: 'images/american_west/l05_p2_homestead_certificate.jpg',
        archive: 'U.S. National Archives, Washington, D.C.',
        mysteryClues: [
          { label: 'Plot Size', value: 'Printed grant for “160 acres” in Nebraska' },
          { label: 'Act Date', value: 'References Congress’s Homestead Act of May 20, 1862' },
          { label: 'Stamp', value: 'Certificate No. 1 issued six years later in 1868' },
        ],
        mysteryPrompt:
          'What had to happen between May 1862 and January 1868 before Washington issued this land deed?',
        hypotheses: [
          {
            id: 'a',
            text: 'Settlers had to buy five railroad boxcars from Union Pacific',
            isMatch: false,
            note: 'Railroad tickets were separate; homesteaders paid a small filing fee and farmed the land.',
          },
          {
            id: 'b',
            text: 'Settlers had to live on and farm the plot for five years',
            isMatch: true,
            note: 'Correct — five years’ cultivation earned legal title, though Freeman waited six while serving.',
          },
          {
            id: 'c',
            text: 'Ranchers had to surrender half their cattle herd to Congress',
            isMatch: false,
            note: 'Homestead grants targeted small arable farmers rather than open-range cattle drives.',
          },
        ],
        placard:
          'Issued in Nebraska on 20 January 1868, Certificate No. 1 completed Daniel Freeman’s 1862 Homestead claim to 160 acres—carving rectangular federal deeds straight across Indigenous grasslands.',
        revealHeading: 'What Triumphal Posters Miss',
        revealsWhatChroniclesMiss:
          'Shows how legal grid language turned shared Plains land into private commodities.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'One surviving deed cannot show how many homesteaders went bankrupt and abandoned claims.',
        whyItMatters:
          'Links the 1862 Homestead Act directly to Plains transformation and displacement.',
      },
      {
        id: 'aw_02',
        tier: 2,
        lessonIndex: 6,
        name: 'Forged Iron Cattle Branding Irons',
        date: 'c. 1870s',
        lessonLink: 'KT 2.3 · Cow Towns, Railroad Trade & Law',
        accreditationCue: 'Complete KT 2.3 Quick Recall (60%+) or Quiz',
        image: 'images/american_west/l06_sE_ranch_branding_irons.jpg',
        archive: 'Smithsonian National Museum of American History',
        mysteryClues: [
          { label: 'Shape', value: 'Three curved iron initials (K, C, K) on long rods' },
          { label: 'Material', value: 'Heavy forged wrought iron built to hold red heat' },
          { label: 'Context', value: 'Used at open-range roundups before wire fences spread' },
        ],
        mysteryPrompt:
          'Before barbed wire divided the Plains, how did rival ranches stop cattle disputes at spring roundups?',
        hypotheses: [
          {
            id: 'a',
            text: 'By building timber picket fences along every cattle trail north',
            isMatch: false,
            note: 'Timber cost far too much across treeless Plains grasslands before barbed wire.',
          },
          {
            id: 'b',
            text: 'By shipping stray calves back to Texas inside mail stagecoaches',
            isMatch: false,
            note: 'Stagecoaches carried letters and passengers, never herds of longhorn cattle.',
          },
          {
            id: 'c',
            text: 'By burning registered iron initials onto hides for proof',
            isMatch: true,
            note: 'Spot on — unique brands identified stock on shared grass until wire ended open range.',
          },
        ],
        placard:
          'Adopted from Mexican vaquero practice, red-hot wrought-iron brands marked cattle ownership across the unfenced open range—fuelling disputes over unbranded “mavericks” between barons and small ranchers.',
        revealHeading: 'What Cow-Town Myths Miss',
        revealsWhatChroniclesMiss:
          'Highlights everyday ranch labour and vaquero heritage behind Hollywood stereotypes.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Irons alone don’t show who actually rode the range—including Mexican and Black cowboys.',
        whyItMatters:
          'Connects cattle trails, railroad stockyards, and violent range disputes.',
      },
      {
        id: 'aw_03',
        tier: 3,
        lessonIndex: 7,
        name: 'Howling Wolf’s Sand Creek Ledger Drawing',
        date: '1874–75',
        lessonLink: 'KT 2.4 · Plains Wars & Changing Indigenous Lives',
        accreditationCue: 'Complete KT 2.4 Quick Recall (60%+) or Quiz',
        image: 'images/american_west/cinema/cinema_l08_sand_creek_howling_wolf.jpg',
        archive: 'Allen Memorial Art Museum, Oberlin College',
        mysteryClues: [
          { label: 'Paper', value: 'Ruled blue-and-red lines from a US Army ledger book' },
          { label: 'Glyph', value: 'Small howling wolf linked directly to the artist’s head' },
          { label: 'Caption', value: 'Handwritten note: “at the Sand Creek massacre”' },
        ],
        mysteryPrompt:
          'Why did Cheyenne survivor Howling Wolf paint this 1864 attack on lined office paper instead of buffalo hide?',
        hypotheses: [
          {
            id: 'a',
            text: 'Imprisoned without hides, he repurposed army paper to save testimony',
            isMatch: true,
            note: 'Correct — Cheyenne prisoners turned colonisers’ ledger books into lasting historical records.',
          },
          {
            id: 'b',
            text: 'US generals commissioned it to advertise free farms in Colorado',
            isMatch: false,
            note: 'Howling Wolf drew it as a personal Cheyenne witness account contradicting military praise.',
          },
          {
            id: 'c',
            text: 'Buffalo hides could not hold ink until steel pens arrived in 1890',
            isMatch: false,
            note: 'Plains artists painted complex histories on hides for generations before confinement.',
          },
        ],
        placard:
          'Drawn by Cheyenne survivor Howling Wolf on US Army lined ledger paper, this stark sheet preserves Indigenous testimony of the 1864 Sand Creek Massacre—challenging official cavalry reports.',
        revealHeading: 'What Army Despatches Miss',
        revealsWhatChroniclesMiss:
          'Restores Cheyenne memory and personal identity directly inside the visual archive.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'One episode frame depicts defenders fighting back, not the full village devastation.',
        whyItMatters:
          'Foregrounds Indigenous eyewitness evidence during the Plains Wars.',
      },
      {
        id: 'aw_04',
        tier: 4,
        lessonIndex: 8,
        name: 'Joseph Glidden’s Barbed Wire Patent (1874)',
        date: '24 November 1874',
        lessonLink: 'KT 3.1 · Farming Technology, 1886–87 Winter & Exodusters',
        accreditationCue: 'Complete KT 3.1 Quick Recall (60%+) or Quiz',
        image: 'images/american_west/l05_sD_glidden_barbed_wire.jpg',
        archive: 'U.S. National Archives, Washington, D.C.',
        mysteryClues: [
          { label: 'Number', value: 'U.S. Patent No. 157,124 dated Nov. 24, 1874' },
          { label: 'Detail', value: 'FIG. III zooms on one barb locked in twin twisted wires' },
          { label: 'Impact', value: 'Cheap steel fencing shipped across treeless Plains by rail' },
        ],
        mysteryPrompt:
          'Why did Glidden’s twisted double-strand design solve the biggest barrier facing Plains homesteaders?',
        hypotheses: [
          {
            id: 'a',
            text: 'It replaced steam windmills by pulling water straight from soil',
            isMatch: false,
            note: 'Steel windmills pumped deep groundwater; barbed wire enclosed fields and cattle.',
          },
          {
            id: 'b',
            text: 'It locked sharp barbs tightly without needing scarce timber rails',
            isMatch: true,
            note: 'Right — mass-produced wire coils fenced 160 acres cheaply where trees barely grew.',
          },
          {
            id: 'c',
            text: 'It stopped locust swarms from landing on Nebraska wheat fields',
            isMatch: false,
            note: 'Grasshopper plagues devastated crops regardless of wire fencing.',
          },
        ],
        placard:
          'Patented on 24 November 1874, Joseph Glidden’s twin-twisted barbed wire solved the Plains timber shortage cheaply—protecting wheat crops while shutting down open-range drives and Indigenous routes.',
        revealHeading: 'What Patent Drawings Miss',
        revealsWhatChroniclesMiss:
          'Clean technical ink hides the bitter range conflicts and reservation walls wire created.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A filing drawing proves the invention worked on paper, not its later deadly winter toll.',
        whyItMatters:
          'Explains the swift closure of the open range and end of cattle drives.',
      },
      {
        id: 'aw_05',
        tier: 5,
        lessonIndex: 9,
        name: 'Billy the Kid Ferrotype Tintype Portrait',
        date: 'c. 1880',
        lessonLink: 'KT 3.2 · Sheriffs, Billy the Kid & Johnson County War',
        accreditationCue: 'Complete KT 3.2 Quick Recall (60%+) or Quiz',
        image: 'images/american_west/l10_p1_billy_the_kid_tintype.jpg',
        archive: 'Denver Public Library Western History Collection',
        mysteryClues: [
          { label: 'Medium', value: 'Scratched iron ferrotype plate roughly 5 cm × 8 cm' },
          { label: 'Rifle', value: 'Winchester Model 1873 loading gate appears on left side' },
          { label: 'Quirk', value: 'Early camera optics mirror-flipped the finished image' },
        ],
        mysteryPrompt:
          'Why did newspapers wrongly claim Billy the Kid shot left-handed after viewing this tiny metal plate?',
        hypotheses: [
          {
            id: 'a',
            text: 'Cheap ferrotype cameras printed a mirror-reversed image',
            isMatch: true,
            note: 'Spot on — flipping the image back proves his rifle and holster were right-handed.',
          },
          {
            id: 'b',
            text: 'He posed deliberately using a wooden theatre prop rifle',
            isMatch: false,
            note: 'The lever-action Winchester was authentic; only the photographic plate reversed left and right.',
          },
          {
            id: 'c',
            text: 'New Mexico law forced outlaws to print reversed mugshots',
            isMatch: false,
            note: 'This was a casual 25-cent souvenir tintype taken at Fort Sumner, not a police record.',
          },
        ],
        placard:
          'The sole authenticated photo of Henry McCarty (Billy the Kid), this mirror-flipped iron tintype spawned a century-long left-handed outlaw myth while hiding the real politics of the Lincoln County War.',
        revealHeading: 'What Dime Novels Miss',
        revealsWhatChroniclesMiss:
          'Separates a tiny 25-cent souvenir from sensational East Coast Wild West legends.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A silent studio pose reveals nothing of the corrupt cattle contracts behind the feud.',
        whyItMatters:
          'Shows how myth and weak local law collided across 1880s frontier territories.',
      },
      {
        id: 'aw_06',
        tier: 6,
        isSynthesisExhibit: true,
        lessonIndex: 11,
        name: 'Red Horse’s Little Bighorn Ledger Drawing',
        date: '1881',
        lessonLink: 'KT 3.4 · Buffalo Extermination, Reservations & Dawes Act',
        accreditationCue: 'Complete KT 3.4 Quick Recall (60%+) or Quiz',
        image: 'images/american_west/l11_sA_red_horse_ledger_bighorn.png',
        archive: 'Smithsonian National Anthropological Archives',
        mysteryClues: [
          { label: 'Left Side', value: 'Rows of crescent iron-shod cavalry hoofprints' },
          { label: 'Right Side', value: 'Mounted Lakota and Dakota warriors engaging troops' },
          { label: 'Artist', value: 'Miniconjou Lakota leader Red Horse (1881)' },
        ],
        mysteryPrompt:
          'Why did Red Horse fill half this large sheet with curved horseshoe prints instead of portraits?',
        hypotheses: [
          {
            id: 'a',
            text: 'To disguise ancient trail maps from rival Sioux hunters',
            isMatch: false,
            note: 'Plains ledger artists openly recorded cavalry routes and troop numbers, not secrets.',
          },
          {
            id: 'b',
            text: 'To copy printed railway timetables issued near Montana',
            isMatch: false,
            note: 'Ledger artists used hoofprints long before railway schedules reached this valley.',
          },
          {
            id: 'c',
            text: 'To chart cavalry numbers and motion across the valley',
            isMatch: true,
            note: 'Correct — Plains visual storytelling tracked hoofprints to record force size and motion.',
          },
        ],
        placard:
          'Drawn five years after the June 1876 Battle of the Greasy Grass (Little Bighorn) near sacred Pahá Sápa / Black Hills, Red Horse’s sweeping tracks chart US cavalry numbers alongside Lakota defenders.',
        revealHeading: 'What Custer Myths Miss',
        revealsWhatChroniclesMiss:
          'Preserves the battle through a victorious Lakota eyewitness rather than American press legend.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Shows one victory in 1876, not the rapid reservation confinement that followed by 1890.',
        whyItMatters:
          'Synthesises Plains sovereignty, dual naming, and the aftermath of resistance.',
      },
    ],
  },

  migrants_britain: {
    unitId: 'migrants_britain',
    title: 'Migrants in Britain, c800–Present',
    era: 'c800–Present',
    keyStage: 'GCSE',
    curatorDebate: {
      title: 'Settle the Historians’ Debate: What Shaped Migrant Experience Most?',
      prompt:
        'Using these six objects spanning York’s Vikings to 1971 Notting Hill, weigh economic contribution against legal barriers and community resilience.',
      writtenRecordsTerm: 'Parliamentary immigration acts',
      claimA: {
        label: 'Claim A · Craft, Trade & Culture',
        text: 'Migrants continuously enriched Britain’s wealth, fashion, trade networks, music, and public services from Jorvik silver hoards to Spitalfields silk.',
      },
      claimB: {
        label: 'Claim B · Rights, Friction & Solidarity',
        text: 'Newcomers often met resentment or unequal policing—yet forged lasting alliances like Rock Against Racism and the Mangrove Nine defence.',
      },
      synthesis:
        'Britain was never a closed island. Silver hoards, refugee silk, Windrush manifests, and protest flyers prove newcomers repeatedly powered British life while winning equal footing through collective resilience.',
    },
    exhibits: [
      {
        id: 'mig_01',
        tier: 1,
        lessonIndex: 3,
        name: 'The Coppergate Helmet (York)',
        date: 'c. AD 775',
        lessonLink: 'KT 1.3 · The City of York Under the Vikings (Jorvik)',
        accreditationCue: 'Complete KT 1.3 Quick Recall (60%+) or Quiz',
        image: 'images/migrants_britain/l04_b1_york_coppergate_helmet.jpg',
        archive: 'Yorkshire Museum, York',
        mysteryClues: [
          { label: 'Metal', value: 'Iron crown banded with gilded brass animal-head strips' },
          { label: 'Inscription', value: 'Latin Christian prayer crest naming “Oshere”' },
          { label: 'Findspot', value: 'Excavated inside a timber-lined well at Coppergate, York' },
        ],
        mysteryPrompt:
          'What does this Latin-inscribed pre-Viking helmet prove about the York that Danish settlers entered in 866?',
        hypotheses: [
          {
            id: 'a',
            text: 'York had no skilled metalworkers before Scandinavian raiders arrived',
            isMatch: false,
            note: 'The gilded brass filigree proves Northumbrian smiths worked at the very highest level.',
          },
          {
            id: 'b',
            text: 'Vikings abandoned iron helmets entirely once they farmed Yorkshire',
            isMatch: false,
            note: 'Scandinavian warriors valued iron helmets, though very few survive in British soil.',
          },
          {
            id: 'c',
            text: 'York was already a wealthy, literate kingdom before Jorvik began',
            isMatch: true,
            note: 'Spot on — Vikings settled inside an active Christian city and blended crafts together.',
          },
        ],
        placard:
          'Excavated at Coppergate in 1982, this eighth-century Northumbrian lord’s helmet bears a Latin prayer crest—showing York was already a prosperous, literate centre before Danish settlers founded Jorvik.',
        revealHeading: 'What Raider Stereotypes Miss',
        revealsWhatChroniclesMiss:
          'Refutes myths that Vikings stepped onto empty land; Jorvik fused two rich cultures.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'One elite helmet cannot describe everyday Norse and English craftspeople’s homes.',
        whyItMatters:
          'Sets the cultural baseline for Viking settlement and integration in York.',
      },
      {
        id: 'mig_02',
        tier: 2,
        lessonIndex: 0,
        name: 'Vale of York Viking Silver Hoard',
        date: 'Deposited c. AD 927',
        lessonLink: 'KT 1.1 · Vikings & Normans, c800–c1100',
        accreditationCue: 'Complete KT 1.1 Quick Recall (60%+) or Quiz',
        image: 'images/migrants_britain/cinema/mb_l04_vale_of_york_hoard.jpg',
        archive: 'British Museum, London',
        mysteryClues: [
          { label: 'Vessel', value: 'Gilded silver cup forged in northern France' },
          { label: 'Contents', value: '617 coins plus cut hack-silver bars and twisted arm-rings' },
          { label: 'Origins', value: 'England, Viking York, Ireland, Russia, and Baghdad' },
        ],
        mysteryPrompt:
          'Why did Viking traders carry cut-up chunks of silver jewellery beside stamped coins?',
        hypotheses: [
          {
            id: 'a',
            text: 'They weighed pure silver directly rather than trusting one king’s stamp',
            isMatch: true,
            note: 'Correct — hack-silver worked anywhere along trade routes once weighed on brass scales.',
          },
          {
            id: 'b',
            text: 'Norman laws banned unbroken arm-rings across Yorkshire markets',
            isMatch: false,
            note: 'This hoard was buried around 927, well over a century before the Norman Conquest.',
          },
          {
            id: 'c',
            text: 'Broken silver was only used as offerings inside abbey wells',
            isMatch: false,
            note: 'Hack-silver served as everyday bullion currency for merchants across Eurasia.',
          },
        ],
        placard:
          'Buried near Harrogate around 927, this Frankish silver cup holds 617 coins and hack-silver ingots reaching from Ireland to Baghdad—proving Viking migration plugged Britain into global trade.',
        revealHeading: 'What Chronicles Miss',
        revealsWhatChroniclesMiss:
          'Monks wrote of terror raids, while buried silver shows sprawling long-distance commerce.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Cannot tell whether each individual coin arrived through peaceful trade or plunder.',
        whyItMatters:
          'Demonstrates how early migrants connected England directly to Eurasian networks.',
      },
      {
        id: 'mig_03',
        tier: 3,
        lessonIndex: 7,
        name: 'Spitalfields Brocaded Silk Textile',
        date: 'c. 1745',
        lessonLink: 'KT 2.3 · Huguenots in Seventeenth-Century England',
        accreditationCue: 'Complete KT 2.3 Quick Recall (60%+) or Quiz',
        image: 'images/migrants_britain/l08_b4_spitalfields_rococo_silk_1745.jpg',
        archive: 'Victoria and Albert Museum, London',
        mysteryClues: [
          { label: 'Ground', value: 'Cream damask woven with pale leafy patterns' },
          { label: 'Detail', value: 'Vivid red, yellow, and dark green brocaded floral sprays' },
          { label: 'Origin', value: 'East London attic looms founded by French refugees' },
        ],
        mysteryPrompt:
          'How did Protestant refugees fleeing France in 1685 turn East London into Europe’s luxury silk hub?',
        hypotheses: [
          {
            id: 'a',
            text: 'They imported ready-made cotton dresses directly from Lyon ports',
            isMatch: false,
            note: 'Spitalfields weavers brought high-skill silk loom expertise directly into London.',
          },
          {
            id: 'b',
            text: 'They combined advanced silk looms with local English design skill',
            isMatch: true,
            note: 'Spot on — Huguenot craft and English designers made Spitalfields world-famous.',
          },
          {
            id: 'c',
            text: 'Parliament banned English apprentices from entering weaving workshops',
            isMatch: false,
            note: 'Local apprentices learned rapidly alongside refugee families, expanding the trade.',
          },
        ],
        placard:
          'Woven in East London around 1745, this floral brocaded silk displays the mastery Huguenot refugees brought after fleeing persecution in France—transforming British textiles and exports.',
        revealHeading: 'What Anti-Alien Pamphlets Miss',
        revealsWhatChroniclesMiss:
          'Early jealousy gave way to an export boom powered by shared refugee and English skill.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Luxury silk shows elite fashion, not the hard long hours endured by poorer weavers.',
        whyItMatters:
          'Exemplifies economic and cultural transformation driven by skilled migration.',
      },
      {
        id: 'mig_04',
        tier: 4,
        lessonIndex: 16,
        name: 'M.V. Empire Windrush Passenger Manifest',
        date: '22 June 1948',
        lessonLink: 'KT 5.1 · Post-War Notting Hill & Caribbean Arrival',
        accreditationCue: 'Complete KT 5.1 Quick Recall (60%+) or Quiz',
        image: 'images/migrants_britain/l13_src_c_empire_windrush_passenger_list_1948.jpg',
        archive: 'The National Archives, Kew',
        mysteryClues: [
          { label: 'Ship Name', value: 'Typed “M.V. EMPIRE WINDRUSH” at top of manifest' },
          { label: 'Stamp', value: 'Immigration Officer London — “22 JUN 1948”' },
          { label: 'Columns', value: 'Tallies include spouses, children, and infants' },
        ],
        mysteryPrompt:
          'Why did Windrush passengers arrive at Tilbury carrying British passports instead of foreign visas?',
        hypotheses: [
          {
            id: 'a',
            text: 'The 1919 Versailles Treaty gave every Atlantic sailor citizenship',
            isMatch: false,
            note: 'Versailles did not grant British citizenship to Caribbean Commonwealth subjects.',
          },
          {
            id: 'b',
            text: 'The 1948 British Nationality Act recognised them as UK citizens',
            isMatch: true,
            note: 'Right — Commonwealth arrivals held full legal right to live and work in Britain.',
          },
          {
            id: 'c',
            text: 'Only ex-RAF pilots were listed on official Board of Trade manifests',
            isMatch: false,
            note: 'Handwritten bottom totals prove families, women, and young children travelled too.',
          },
        ],
        placard:
          'Stamped at Tilbury on 22 June 1948, this official manifest recorded over 1,000 arrivals—including families and ex-RAF veterans—entering Britain as citizens under the 1948 British Nationality Act.',
        revealHeading: 'What Headlines Miss',
        revealsWhatChroniclesMiss:
          'Bottom-row tallies expose the overlooked women and children sailing alongside male workers.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A calm port ledger hides the housing discrimination waiting in areas like Notting Hill.',
        whyItMatters:
          'Grounds post-war Caribbean migration and Notting Hill’s roots in primary evidence.',
      },
      {
        id: 'mig_05',
        tier: 5,
        lessonIndex: 13,
        name: 'Rock Against Racism Enamel Pin Badge',
        date: 'c. 1978',
        lessonLink: 'KT 4.2 · Public Services, Anti-Racism & Race Relations',
        accreditationCue: 'Complete KT 4.2 Quick Recall (60%+) or Quiz',
        image: 'images/migrants_britain/l14_b3_rock_against_racism_badge.jpg',
        archive: 'People’s History Museum, Manchester',
        mysteryClues: [
          { label: 'Size', value: '32 mm stamped metal lapel button' },
          { label: 'Graphics', value: 'Tilted black five-pointed star on bright pink circle' },
          { label: 'Slogan', value: 'Bold capitals: “ROCK AGAINST RACISM”' },
        ],
        mysteryPrompt:
          'Why did punk and reggae concerts become such effective anti-racist activism in late-1970s Britain?',
        hypotheses: [
          {
            id: 'a',
            text: 'Parliament ordered rock bands to patrol East London high streets',
            isMatch: false,
            note: 'RAR was a grassroots youth movement, never a government policing scheme.',
          },
          {
            id: 'b',
            text: 'Tickets were restricted exclusively to university history students',
            isMatch: false,
            note: 'Carnivals like Victoria Park (1978) drew 80,000 working-class youth of all backgrounds.',
          },
          {
            id: 'c',
            text: 'Shared music united Black and white youth against the far right',
            isMatch: true,
            note: 'Correct — DIY badges and mixed gigs challenged National Front racism publicly.',
          },
        ],
        placard:
          'Worn on denim jackets across 1970s Britain, this cheap Rock Against Racism pin badge championed mixed punk-and-reggae solidarity, culminating in the 80,000-strong Victoria Park rally of 1978.',
        revealHeading: 'What Election Results Miss',
        revealsWhatChroniclesMiss:
          'Shows everyday cultural resistance shifting attitudes long after politicians fell quiet.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A celebratory badge cannot measure ongoing racism inside housing or workplaces.',
        whyItMatters:
          'Captures grassroots solidarity alongside late twentieth-century Race Relations Acts.',
      },
      {
        id: 'mig_06',
        tier: 6,
        isSynthesisExhibit: true,
        lessonIndex: 18,
        name: 'Mangrove Nine Protest Flyer (1971)',
        date: '10 December 1971',
        lessonLink: 'KT 5.1 · Racism, Policing & the 1958 Riots',
        accreditationCue: 'Complete KT 5.1 Quick Recall (60%+) or Quiz',
        image: 'images/migrants_britain/l20_src_b_mangrove_nine_tna_flyer.jpg',
        archive: 'The National Archives, Kew',
        mysteryClues: [
          { label: 'Headline', value: '“WE DEMAND JUSTICE FOR THE MANGROVE 9”' },
          { label: 'Publisher', value: 'British Black Panther Movement, 10 December 1971' },
          { label: 'Archive', value: 'Preserved inside official Home Office and police files' },
        ],
        mysteryPrompt:
          'Why did Black British activists hand out homemade flyers like this outside the Old Bailey in 1971?',
        hypotheses: [
          {
            id: 'a',
            text: 'To rally public scrutiny during a landmark trial over police racism',
            isMatch: true,
            note: 'Spot on — the acquittal forced a judge to acknowledge racial hatred inside policing.',
          },
          {
            id: 'b',
            text: 'To advertise a new restaurant opening along Portobello Road',
            isMatch: false,
            note: 'The Mangrove restaurant was already open; the flyer protested repeated police raids.',
          },
          {
            id: 'c',
            text: 'To celebrate Parliament ending all immigration checks at Heathrow',
            isMatch: false,
            note: 'The 1971 Immigration Act actually tightened entry restrictions that same year.',
          },
        ],
        placard:
          'Printed by the British Black Panther Movement in December 1971, this street flyer rallied support during the Old Bailey Mangrove Nine trial—resulting in acquittal and official recognition of police racism.',
        revealHeading: 'What Police Logs Miss',
        revealsWhatChroniclesMiss:
          'Ironically preserved in state surveillance files, it records community defiance verbatim.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'One activist leaflet captures the defence perspective, not internal jury deliberations.',
        whyItMatters:
          'Unifies Windrush migration, policing conflict, and Black British civic activism.',
      },
    ],
  },

  warfare_british_society: {
    unitId: 'warfare_british_society',
    title: 'Warfare & British Society, c1250–Present',
    era: 'c1250–Present',
    keyStage: 'GCSE',
    curatorDebate: {
      title: 'Settle the Historians’ Debate: What Changed Warfare Most?',
      prompt:
        'Using these six museum objects from Mons Meg to London’s Bomb Damage Map, decide whether weaponry or state organisation mattered more.',
      writtenRecordsTerm: 'official military despatches',
      claimA: {
        label: 'Claim A · Science & Weapons',
        text: 'Breakthroughs from forged bodkins and siege bombards to rifled muskets and radar repeatedly shattered old battlefield tactics.',
      },
      claimB: {
        label: 'Claim B · State & Civilian Power',
        text: 'Industrial factories, centralised armies, WAAF radar operators, and council surveyors mattered as much as weapons—pulling society into total war.',
      },
      synthesis:
        'Every technical leap—iron hoop bombards, Enfield rifles, Chain Home radar—depended on governments wealthy enough to buy them and civilians able to forge, operate, and survive them.',
    },
    exhibits: [
      {
        id: 'warf_01',
        tier: 1,
        lessonIndex: 0,
        name: 'Mons Meg Siege Bombard',
        date: '1449',
        lessonLink: 'KT 1.1 · Medieval Weapons & Decline of the Knight',
        accreditationCue: 'Complete KT 1.1 Quick Recall (60%+) or Quiz',
        image: 'images/warfare_british_society/l01_b3_mons_meg_cannon.jpg',
        archive: 'Edinburgh Castle / Historic Environment Scotland',
        mysteryClues: [
          { label: 'Structure', value: 'Long iron bars bound by thick shrunk-on metal hoops' },
          { label: 'Weight', value: 'Six tonnes firing 175 kg stone cannonballs' },
          { label: 'Origin', value: 'Forged in Mons (Flanders) in 1449' },
        ],
        mysteryPrompt:
          'Why did a cannon too slow to hit charging knights still reshape medieval warfare?',
        hypotheses: [
          {
            id: 'a',
            text: 'Only kings could fund giant guns to smash stone walls',
            isMatch: true,
            note: 'Correct — siege bombards ended rebellious castles and boosted central royal power.',
          },
          {
            id: 'b',
            text: 'Archers carried miniature Mons Meg barrels inside saddlebags',
            isMatch: false,
            note: 'Hauling this six-tonne monster required huge teams of oxen and heavy carts.',
          },
          {
            id: 'c',
            text: 'It fired rapidly enough to replace every longbowman by 1450',
            isMatch: false,
            note: 'Mons Meg managed roughly eight slow shots a day—far slower than bowmen.',
          },
        ],
        placard:
          'Forged in Flanders in 1449, the six-tonne bombard Mons Meg hurled stone spheres at stone castles—turning expensive royal artillery into the slow end of feudal castle independence.',
        revealHeading: 'What Battle Paintings Miss',
        revealsWhatChroniclesMiss:
          'Shows early gunpowder’s real power lay in costly sieges, not quick open-field fire.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A surviving royal gift cannot represent smaller hand-cannons used by ordinary troops.',
        whyItMatters:
          'Marks the pivotal medieval shift from castle defence toward royal artillery.',
      },
      {
        id: 'warf_02',
        tier: 2,
        lessonIndex: 3,
        name: 'Excavated Iron Bodkin Arrowhead',
        date: '14th–15th century',
        lessonLink: 'KT 1.4 · The Battle of Agincourt (1415)',
        accreditationCue: 'Complete KT 1.4 Quick Recall (60%+) or Quiz',
        image: 'images/warfare_british_society/l01_src_c_bodkin_arrows.jpg',
        archive: 'Portable Antiquities Scheme / British Museum',
        mysteryClues: [
          { label: 'Length', value: '55 mm beside millimetre scale ruler' },
          { label: 'Profile', value: 'Narrow diamond-section forged iron spike' },
          { label: 'Production', value: 'Hammered rapidly in bulk by village smiths' },
        ],
        mysteryPrompt:
          'Why did medieval English smiths forge needle-thin tips instead of wide hunting blades for war?',
        hypotheses: [
          {
            id: 'a',
            text: 'To hold tiny folded royal messages across river crossings',
            isMatch: false,
            note: 'The hollow socket held a wooden ash shaft, never paper letters.',
          },
          {
            id: 'b',
            text: 'To slip between chainmail rings and pierce weak armour joints',
            isMatch: true,
            note: 'Spot on — narrow points concentrated force cleanly and could be forged cheaply.',
          },
          {
            id: 'c',
            text: 'Because wider hunting points were banned by Parliament in 1298',
            isMatch: false,
            note: 'Broadheads stayed common for hunting deer; bodkins met armour on battlefields.',
          },
        ],
        placard:
          'Mass-forged by English blacksmiths, thumb-sized narrow bodkin arrowheads let yeoman longbowmen darken skies at Agincourt—piercing chainmail and challenging noble cavalry dominance.',
        revealHeading: 'What Chronicles Miss',
        revealsWhatChroniclesMiss:
          'Proves medieval English victory depended on humble local blacksmithing as well as kings.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Iron rust hides whether hardened steel tips punched cleanly through thickest plate.',
        whyItMatters:
          'Grounds KT 1’s longbow revolution in tangible battlefield archaeology.',
      },
      {
        id: 'warf_03',
        tier: 3,
        lessonIndex: 5,
        name: 'Civil War Lobster-Tail Pot Helmet',
        date: 'c. 1645',
        lessonLink: 'KT 2.2 · Recruitment & the New Model Army',
        accreditationCue: 'Complete KT 2.2 Quick Recall (60%+) or Quiz',
        image: 'images/warfare_british_society/l06_b3_lobster_helmet_ironside.jpg',
        archive: 'Portable Antiquities Scheme / British Museum',
        mysteryClues: [
          { label: 'Shape', value: 'Rounded iron skull cap with raised central ridge' },
          { label: 'Rear', value: 'Wide flanged neck guard resembling a lobster tail' },
          { label: 'Front', value: 'Pointed peak keeping face open for vision and breath' },
        ],
        mysteryPrompt:
          'Why did Civil War cavalry trade sealed medieval visors for open-faced iron pots like this?',
        hypotheses: [
          {
            id: 'a',
            text: 'Thick visors shattered easily when struck by steel longbows',
            isMatch: false,
            note: 'Longbows had largely faded from battle by the 1640s Civil Wars.',
          },
          {
            id: 'b',
            text: 'Open iron helmets helped soldiers survive boiling oil sieges',
            isMatch: false,
            note: 'Cavalry pot helmets aimed at open-field sword defence and clear sight.',
          },
          {
            id: 'c',
            text: 'Open pots gave clear sight and blocked sword cuts',
            isMatch: true,
            note: 'Right — centralised armies issued standardised open pots to disciplined troopers.',
          },
        ],
        placard:
          'Standard-issue for Civil War horsemen such as Cromwell’s Ironsides, the open-faced lobster-tail pot traded heavy plate for clear sight, mobility, and cheap protection against sabres.',
        revealHeading: 'What Political Pamphlets Miss',
        revealsWhatChroniclesMiss:
          'Reflects mass procurement equipping tradesmen promoted on merit inside the New Model Army.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Corroded iron shows battlefield wear, not which exact side wore this specific helmet.',
        whyItMatters:
          'Captures the shift from feudal armour to disciplined professional forces.',
      },
      {
        id: 'warf_04',
        tier: 4,
        lessonIndex: 8,
        name: 'Pattern 1853 Enfield Rifled Musket',
        date: '1853',
        lessonLink: 'KT 3.1 · Industrialisation & Rifled Weaponry',
        accreditationCue: 'Complete KT 3.1 Quick Recall (60%+) or Quiz',
        image: 'images/warfare_british_society/l09_cameo_enfield_rifle.jpg',
        archive: 'Royal Armouries Museum, Leeds',
        mysteryClues: [
          { label: 'Barrel', value: 'Long rifled steel tube with three iron retaining bands' },
          { label: 'Sight', value: 'Adjustable ladder sight built for long-range shots' },
          { label: 'Factory', value: 'Mass-produced with interchangeable parts at Enfield' },
        ],
        mysteryPrompt:
          'Why did spiral grooves inside this Enfield barrel ruin traditional close-packed cavalry charges?',
        hypotheses: [
          {
            id: 'a',
            text: 'It fired Minié bullets silently without producing gunsmoke',
            isMatch: false,
            note: 'Black-powder cartridges still unleashed thick white clouds of choking smoke.',
          },
          {
            id: 'b',
            text: 'Spinning conical bullets hit accurately past five hundred yards',
            isMatch: true,
            note: 'Spot on — five times smoothbore range made upright charges catastrophically costly.',
          },
          {
            id: 'c',
            text: 'Soldiers loaded twenty shots inside a revolving brass drum',
            isMatch: false,
            note: 'The 1853 Enfield remained a single-shot muzzle-loader fired with percussion caps.',
          },
        ],
        placard:
          'Mass-machined with interchangeable parts at Enfield from 1853, this percussion rifle hit targets past 500 yards—ending smoothbore tactics and forcing industrial armies into cover.',
        revealHeading: 'What Drill Manuals Miss',
        revealsWhatChroniclesMiss:
          'Connects factory precision straight to Crimean carnage—and the 1857 Indian Rebellion.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A clean museum piece omits the heavy smoke, fouling, and slow reloads under fire.',
        whyItMatters:
          'Exemplifies how industrialisation revolutionised nineteenth-century battlefield killing.',
      },
      {
        id: 'warf_05',
        tier: 5,
        lessonIndex: 12,
        name: 'Chain Home Radar Towers (Poling, Sussex)',
        date: '1940',
        lessonLink: 'KT 4.1 · Modern Weapons & Specialised Corps',
        accreditationCue: 'Complete KT 4.1 Quick Recall (60%+) or Quiz',
        image: 'images/warfare_british_society/l13_cameo_chain_home_radar.jpg',
        archive: 'Imperial War Museums, London',
        mysteryClues: [
          { label: 'Towers', value: 'Three tall steel transmitter masts and four wooden receivers' },
          { label: 'Location', value: 'Open West Sussex coastal field overlooking the Channel' },
          { label: 'Crew', value: 'Tracked largely by WAAF operators watching green cathode blips' },
        ],
        mysteryPrompt:
          'How did coastal steel masts that never fired a shot help Britain win the 1940 air battle?',
        hypotheses: [
          {
            id: 'a',
            text: 'Radio towers jammed Luftwaffe fuel lines from across the Channel',
            isMatch: false,
            note: 'Chain Home did not disable aircraft engines; it gave early warning of range and height.',
          },
          {
            id: 'b',
            text: 'They broadcast BBC news bulletins straight to occupied France',
            isMatch: false,
            note: 'BBC broadcasts used separate radio masts, not classified Chain Home radar stations.',
          },
          {
            id: 'c',
            text: 'Early radar warning let RAF fighters intercept raids with less fuel',
            isMatch: true,
            note: 'Correct — spotting raids 120 miles away replaced blind, exhausting standing patrols.',
          },
        ],
        placard:
          'Bouncing radio pulses across the Channel from Sussex, Chain Home stations tracked incoming bombers up to 120 miles away—pulling WAAF radar specialists directly into Britain’s front line.',
        revealHeading: 'What Fighter-Pilot Films Miss',
        revealsWhatChroniclesMiss:
          'Highlights scientific teamwork and women plotters behind the famous Battle of Britain.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Clear daytime masts hide how difficult night-raid radar tracking remained in 1940.',
        whyItMatters:
          'Illustrates twentieth-century scientific warfare and civilian-specialist integration.',
      },
      {
        id: 'warf_06',
        tier: 6,
        isSynthesisExhibit: true,
        lessonIndex: 21,
        name: 'LCC Bomb Damage Map (Temple Place Detail)',
        date: '1940–45',
        lessonLink: 'KT 5.5 · Blitz Propaganda, Censorship & Maps',
        accreditationCue: 'Complete KT 5.5 Quick Recall (60%+) or Quiz',
        image: 'images/warfare_british_society/l22_b3_lcc_bomb_damage_map.jpg',
        archive: 'London Metropolitan Archives',
        mysteryClues: [
          { label: 'Markings', value: 'Numbered red incident rings stamped “1109” and “1896”' },
          { label: 'Area', value: 'Temple Place, Electra House, and Middle Temple Library' },
          { label: 'Access', value: 'Kept classified by London County Council during wartime' },
        ],
        mysteryPrompt:
          'Why did London’s council lock detailed red-circle bomb maps away from newspapers until 1945?',
        hypotheses: [
          {
            id: 'a',
            text: 'To keep exact strike sites out of German targeting',
            isMatch: true,
            note: 'Spot on — wartime censorship kept precision damage out of enemy targeting reports.',
          },
          {
            id: 'b',
            text: 'To disguise ancient Roman ruins uncovered beneath Victoria Embankment',
            isMatch: false,
            note: 'Archaeology came later; these red rings tracked active V-1 and high-explosive strikes.',
          },
          {
            id: 'c',
            text: 'Because newspapers stopped printing all London news between 1940 and 1945',
            isMatch: false,
            note: 'Papers printed daily under censorship, reporting vague locations like “southern England”.',
          },
        ],
        placard:
          'Hand-tinted inside County Hall, London’s Bomb Damage Maps logged every Blitz and V-weapon strike street by street—kept secret during wartime, then guiding post-war rebuilding.',
        revealHeading: 'What Propaganda Posters Miss',
        revealsWhatChroniclesMiss:
          'Pairs “London Can Take It” spirit against stark, quiet administrative records of destruction.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Shows shattered bricks and craters, not the human stories inside each numbered ring.',
        whyItMatters:
          'Unifies KT 5 Blitz targeting, censorship, and the civilian cost of total war.',
      },
    ],
  },

  henry_viii_ministers: {
    unitId: 'henry_viii_ministers',
    title: 'Henry VIII & His Ministers, 1509–40',
    era: '1509–1540',
    keyStage: 'GCSE',
    curatorDebate: {
      title: 'Settle the Historians’ Debate: Who Steered Henry’s Reign?',
      prompt:
        'Using these six Tudor objects, weigh royal ambition and personal passion against the ministers who built palaces, surveys, and laws.',
      writtenRecordsTerm: 'acts of Parliament',
      claimA: {
        label: 'Claim A · Henry’s Will & Image',
        text: 'From gold sovereigns to love letters and Coverdale’s Bible border, Henry insisted every decision magnified Tudor majesty and royal supremacy.',
      },
      claimB: {
        label: 'Claim B · Ministers & Ordinary Reaction',
        text: 'Wolsey’s diplomacy and Cromwell’s Valor survey executed royal dreams—until ordinary pilgrims pinned Five Wounds badges to push back.',
      },
      synthesis:
        'Henry remained the sun around which Tudor politics spun, yet Wolsey and Cromwell engineered the machinery—and northern pilgrims proved royal policy still hit fierce resistance on the ground.',
    },
    exhibits: [
      {
        id: 'h8_01',
        tier: 1,
        lessonIndex: 0,
        name: 'Gold Sovereign Coin of Henry VIII',
        date: 'c. 1526',
        lessonLink: 'KT 1.1 · Tudor England in 1509',
        accreditationCue: 'Complete KT 1.1 Quick Recall (60%+) or Quiz',
        image: 'images/henry_viii_ministers/l01_b5_henry_viii_gold_sovereign.jpg',
        archive: 'Portable Antiquities Scheme / British Museum',
        mysteryClues: [
          { label: 'Metal', value: 'Heavy 23-carat hammered fine gold (WLW-SF-E0C594)' },
          { label: 'Front', value: 'Enthroned king clutching orb and sceptre in full robes' },
          { label: 'Value', value: '20 shillings — roughly a skilled craftsman’s month’s pay' },
        ],
        mysteryPrompt:
          'Why did Tudor kings mint giant gold sovereigns far too valuable for ordinary market shopping?',
        hypotheses: [
          {
            id: 'a',
            text: 'To replace small silver pennies used by peasants buying ale',
            isMatch: false,
            note: 'A single sovereign equalled 240 silver pennies—far too large for daily village shopping.',
          },
          {
            id: 'b',
            text: 'To broadcast royal Tudor prestige to Europe’s rival princes',
            isMatch: true,
            note: 'Correct — giant gold coins acted as diplomatic showpieces affirming Tudor equality.',
          },
          {
            id: 'c',
            text: 'To fund Thomas Cromwell’s secret printing presses in Antwerp',
            isMatch: false,
            note: 'Gold sovereigns served ceremonial display and diplomacy long before Cromwell’s reforms.',
          },
        ],
        placard:
          'Struck in gleaming 23-carat gold at the Tower Mint, Henry VIII’s Sovereign broadcast Tudor wealth and imperial majesty across European courts rather than passing through village markets.',
        revealHeading: 'What Tax Rolls Miss',
        revealsWhatChroniclesMiss:
          'Captures the young King’s obsession with visual grandeur long before his later debt crisis.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Fine early gold hides the later Great Debasement when Henry diluted silver coins.',
        whyItMatters:
          'Introduces early Tudor monarchy, prestige, and the gulf between Crown and commons.',
      },
      {
        id: 'h8_02',
        tier: 2,
        lessonIndex: 2,
        name: 'Cardinal Wolsey’s Terracotta Coat of Arms',
        date: 'c. 1521',
        lessonLink: 'KT 1.3 · Wolsey’s Foreign Policy & Status',
        accreditationCue: 'Complete KT 1.3 Quick Recall (60%+) or Quiz',
        image: 'images/henry_viii_ministers/l02_src_a_wolsey_arms_terracotta.jpg',
        archive: 'Hampton Court Palace / Historic Royal Palaces',
        mysteryClues: [
          { label: 'Emblem', value: 'Wide-brimmed tasseled cardinal’s hat above a shield' },
          { label: 'Motto', value: 'Latin plaque reading “DOMINVS MICHI ADIVTOR”' },
          { label: 'Style', value: 'Italian Renaissance terracotta cherubs in brick wall' },
        ],
        mysteryPrompt:
          'Why did Wolsey’s brick palace badge provoke fierce jealousy among England’s oldest noblemen?',
        hypotheses: [
          {
            id: 'a',
            text: 'It proved Wolsey was secretly born into the French royal house',
            isMatch: false,
            note: 'Wolsey was famously an Ipswich butcher’s son who climbed via church and royal favour.',
          },
          {
            id: 'b',
            text: 'Parliament ordered every English bishop to remove stone crests',
            isMatch: false,
            note: 'No statute banned heraldic plaques; jealousy came from Wolsey’s dazzling display.',
          },
          {
            id: 'c',
            text: 'A butcher’s son displayed princely wealth rivalling the King',
            isMatch: true,
            note: 'Spot on — nobles resented Wolsey hosting diplomats in Renaissance splendour.',
          },
        ],
        placard:
          'Carved in Italian terracotta at Hampton Court Palace, Cardinal Wolsey’s coat of arms proclaimed his towering wealth and European taste—fueling noble resentment before his 1529 fall.',
        revealHeading: 'What Treaties Miss',
        revealsWhatChroniclesMiss:
          'Shows how Wolsey used brick, sculpture, and luxury to stage England as a great power.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Palace pride alone does not show how fragile Wolsey’s position remained under Henry.',
        whyItMatters:
          'Connects Wolsey’s European diplomacy, domestic envy, and ultimate fall.',
      },
      {
        id: 'h8_03',
        tier: 3,
        lessonIndex: 3,
        name: 'Henry VIII’s Love Letter to Anne Boleyn',
        date: 'c. 1528',
        lessonLink: 'KT 1.4 · Catherine, the Annulment & Wolsey’s Fall',
        accreditationCue: 'Complete KT 1.4 Quick Recall (60%+) or Quiz',
        image: 'images/henry_viii_ministers/l04_b2_henry_love_letter_anne_boleyn.jpg',
        archive: 'Vatican Apostolic Library, Rome',
        mysteryClues: [
          { label: 'Handwriting', value: 'Henry VIII’s personal ink script signed “H. R.”' },
          { label: 'Languages', value: 'English text switching into courtly French below' },
          { label: 'Location', value: 'Kept in the Pope’s library in Rome, not London' },
        ],
        mysteryPrompt:
          'Why did Henry VIII’s private letters to Anne Boleyn end up locked inside the Vatican?',
        hypotheses: [
          {
            id: 'a',
            text: 'Papal agents took them as evidence undermining Henry’s annulment plea',
            isMatch: true,
            note: 'Right — stolen letters exposed another woman driving Henry’s conscience argument.',
          },
          {
            id: 'b',
            text: 'Henry mailed them freely to thank Clement VII for approving divorce',
            isMatch: false,
            note: 'Pope Clement VII stalled and ultimately refused Henry’s annulment petition.',
          },
          {
            id: 'c',
            text: 'Cardinal Wolsey donated them to Rome after leaving Hampton Court',
            isMatch: false,
            note: 'Wolsey fought to win the annulment and never volunteered damaging letters to Rome.',
          },
        ],
        placard:
          'Handwritten by Henry VIII around 1528 mentioning “my lord cardinall”, this intimate English-and-French letter survived inside the Vatican after papal agents seized it as evidence.',
        revealHeading: 'What Official Briefs Miss',
        revealsWhatChroniclesMiss:
          'Shatters Henry’s calm legal pose—showing urgent personal passion alongside dynastic fear.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Only Henry’s letters survive; Anne Boleyn’s own replies were never preserved.',
        whyItMatters:
          'Illuminates the King’s Great Matter and why Wolsey failed to solve it.',
      },
      {
        id: 'h8_04',
        tier: 4,
        lessonIndex: 6,
        name: '“Valor Ecclesiasticus” Survey Manuscript',
        date: '1535',
        lessonLink: 'KT 2.3 · Cromwell, Royal Finance & Parliament',
        accreditationCue: 'Complete KT 2.3 Quick Recall (60%+) or Quiz',
        image: 'images/henry_viii_ministers/l07_b1_valor_ecclesiasticus_manuscript.jpg',
        archive: 'The National Archives, Kew',
        mysteryClues: [
          { label: 'Initial', value: 'Golden letter V framing enthroned Henry and councillors' },
          { label: 'Content', value: 'Dense Latin tallies of rents, tithes, and abbey lands' },
          { label: 'Speed', value: 'Completed nationwide by Cromwell’s agents in one year' },
        ],
        mysteryPrompt:
          'What sweeping policy did Thomas Cromwell unlock by counting every penny of church wealth in 1535?',
        hypotheses: [
          {
            id: 'a',
            text: 'The full legal and financial dissolution of England’s monasteries',
            isMatch: true,
            note: 'Spot on — exact valuation paved the road directly to closures starting in 1536.',
          },
          {
            id: 'b',
            text: 'Returning confiscated church lands straight back to Pope Clement',
            isMatch: false,
            note: 'England had already broken with Rome under the 1534 Act of Supremacy.',
          },
          {
            id: 'c',
            text: 'Ending all parish taxation across rural Lincolnshire and Yorkshire',
            isMatch: false,
            note: 'The survey expanded Crown tax extraction rather than abolishing local dues.',
          },
        ],
        placard:
          'Ordered by Thomas Cromwell in 1535, Valor Ecclesiasticus surveyed every monastery and parish in England—supplying the financial blueprint for dissolving the abbeys from 1536.',
        revealHeading: 'What Abbey Ruins Miss',
        revealsWhatChroniclesMiss:
          'Reveals the ruthless modern paperwork powering Tudor land seizures.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Tidy Latin sums don’t record charity, schools, or hospitality lost when doors shut.',
        whyItMatters:
          'Demonstrates Cromwell’s administrative revolution and royal financial expansion.',
      },
      {
        id: 'h8_05',
        tier: 5,
        lessonIndex: 8,
        name: 'Miles Coverdale’s English Bible (1535)',
        date: '1535',
        lessonLink: 'KT 3.1 · Break with Rome, Oaths & Treason',
        accreditationCue: 'Complete KT 3.1 Quick Recall (60%+) or Quiz',
        image: 'images/henry_viii_ministers/l09_b4_coverdale_bible_1535_title_page.jpg',
        archive: 'British Library, London',
        mysteryClues: [
          { label: 'Title', value: 'First complete Bible printed entirely in English' },
          { label: 'Bottom Woodcut', value: 'Henry VIII enthroned handing scripture to bishops' },
          { label: 'Date', value: 'Printed one year after the 1534 Act of Supremacy' },
        ],
        mysteryPrompt:
          'Why did printers place Henry VIII—not the Pope—enthroned along the bottom handing out scripture?',
        hypotheses: [
          {
            id: 'a',
            text: 'Henry had written the entire English translation himself at Greenwich',
            isMatch: false,
            note: 'Miles Coverdale translated it, drawing heavily on earlier work by William Tyndale.',
          },
          {
            id: 'b',
            text: 'It visually reinforced Henry’s new role as Supreme Head of the Church',
            isMatch: true,
            note: 'Correct — placing Henry over kneeling bishops cast him as God’s royal steward.',
          },
          {
            id: 'c',
            text: 'Latin Bibles were illegal to import into continental Europe in 1535',
            isMatch: false,
            note: 'Latin remained dominant across Catholic Europe; English print backed Tudor supremacy.',
          },
        ],
        placard:
          'Miles Coverdale’s 1535 Bible put the whole scripture into printed English for the first time—its woodcut placing Henry VIII firmly above kneeling bishops as Supreme Head.',
        revealHeading: 'What Parliamentary Acts Miss',
        revealsWhatChroniclesMiss:
          'Shows how printed imagery taught ordinary readers to accept the Break with Rome.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Royal approval on a title page didn’t mean Henry welcomed radical Protestant change.',
        whyItMatters:
          'Links the Act of Supremacy directly to vernacular print and religious shifts.',
      },
      {
        id: 'h8_06',
        tier: 6,
        isSynthesisExhibit: true,
        lessonIndex: 11,
        name: 'Five Wounds Copper-Alloy Devotional Badge',
        date: '16th century',
        lessonLink: 'KT 3.4 · The Pilgrimage of Grace, 1536–37',
        accreditationCue: 'Complete KT 3.4 Quick Recall (60%+) or Quiz',
        image: 'images/henry_viii_ministers/q09_five_wounds_pilgrimage_badge.jpg',
        archive: 'Portable Antiquities Scheme / British Museum',
        mysteryClues: [
          { label: 'Shape', value: 'Heart-shaped scalloped badge ~3 cm wide' },
          { label: 'Material', value: 'Cheap stamped copper alloy with green patina' },
          { label: 'Symbol', value: 'Emblem echoed on banners of the 1536 northern rising' },
        ],
        mysteryPrompt:
          'Why did 30,000 northern rebels wear the Five Wounds of Christ instead of swords-and-crowns banners?',
        hypotheses: [
          {
            id: 'a',
            text: 'Pope Clement VII mailed metal badges directly to York rebels',
            isMatch: false,
            note: 'Clement VII had already died in 1534; northern parishes knew the emblem intimately.',
          },
          {
            id: 'b',
            text: 'Robert Aske hoped to crown a Scottish Stuart king at Doncaster',
            isMatch: false,
            note: 'Pilgrims insisted they stayed loyal to Henry and blamed “evil councillors” like Cromwell.',
          },
          {
            id: 'c',
            text: 'To show peaceful loyalty to God while asking Henry to halt reform',
            isMatch: true,
            note: 'Correct — familiar pilgrimage symbols framed protest as faithful Christian appeal.',
          },
        ],
        placard:
          'Echoing the Five Wounds emblem worn across Lincolnshire and Yorkshire in 1536, cheap copper badges like this reveal ordinary devotion turning into peaceful mass protest against Cromwell’s closures.',
        revealHeading: 'What Execution Warrants Miss',
        revealsWhatChroniclesMiss:
          'Shows rebels saw themselves as faithful pilgrims saving monasteries, not foreign traitors.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A single devotional find cannot separate religious motives from anger over local taxes.',
        whyItMatters:
          'Unifies Cromwell’s reforms, monastery closures, and northern resistance inside one coin-sized find.',
      },
    ],
  },

  anglo_saxon_norman: {
    unitId: 'anglo_saxon_norman',
    title: 'Anglo-Saxon & Norman England, c1060–88',
    era: '1060–1088',
    keyStage: 'GCSE',
    curatorDebate: {
      title: 'Settle the Historians’ Debate: Did the Normans Destroy or Harness Anglo-Saxon England?',
      prompt:
        'Using these six surviving artefacts from 1060 to the twelfth century, weigh Norman military takeover against the English wealth and systems William kept.',
      writtenRecordsTerm: 'Norman chronicles',
      claimA: {
        label: 'Claim A · Conquest & Replacement',
        text: 'Nasal helmets, William’s mounted Great Seal, and Domesday’s red headings show swift violent takeover and near-total land transfer to Norman barons.',
      },
      claimB: {
        label: 'Claim B · Continuity & Adaptation',
        text: 'Edward’s silver penny mints, triple-locked treasury customs, and North Atlantic ivory trade survived intact beneath new rulers.',
      },
      synthesis:
        'William shattered the Anglo-Saxon elite and imposed ruthless feudal control, yet harnessed England’s brilliant pre-1066 coinage, tax machinery, and trade straight to serve his new Anglo-Norman realm.',
    },
    exhibits: [
      {
        id: 'asn_01',
        tier: 1,
        lessonIndex: 1,
        name: 'Edward the Confessor Silver Penny',
        date: 'c. 1060',
        lessonLink: 'KT 1.2 · House of Godwin & 1066 Crisis',
        accreditationCue: 'Complete KT 1.2 Quick Recall (60%+) or Quiz',
        image: 'images/anglo_saxon_norman/l01_src_a_edward_silver_penny.jpg',
        archive: 'Yorkshire Museum, York',
        mysteryClues: [
          { label: 'Metal', value: 'Pure hammered silver roughly 19 mm wide' },
          { label: 'Front', value: 'Crowned king clutching a trefoil sceptre' },
          { label: 'Control', value: 'Stamped with local mint-master name to guarantee weight' },
        ],
        mysteryPrompt:
          'Why did William keep England’s silver penny network almost unchanged after winning at Hastings?',
        hypotheses: [
          {
            id: 'a',
            text: 'Norman dukes had banned silver coins throughout northern France',
            isMatch: false,
            note: 'Normandy used silver deniers, yet they were less uniform than English sterling pennies.',
          },
          {
            id: 'b',
            text: 'It already ran Europe’s most trusted royal tax system',
            isMatch: true,
            note: 'Correct — centrally controlled mints let William collect geld taxes smoothly after 1066.',
          },
          {
            id: 'c',
            text: 'Edward’s pennies were only legal inside abbey libraries',
            isMatch: false,
            note: 'Silver pennies powered daily wool trade, market tolls, and overseas commerce.',
          },
        ],
        placard:
          'Struck under Edward the Confessor, England’s tightly regulated silver pennies financed national taxes and booming wool trade—wealth so enviable it helped draw invasion fleets across the sea.',
        revealHeading: 'What Invasion Tales Miss',
        revealsWhatChroniclesMiss:
          'Proves pre-1066 England was a sophisticated wealthy state, not a backward land.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A clean museum penny hides the harsh tax burdens paid by ordinary Anglo-Saxon peasants.',
        whyItMatters:
          'Anchors Anglo-Saxon prosperity and William’s strategic choice of continuity.',
      },
      {
        id: 'asn_02',
        tier: 2,
        lessonIndex: 3,
        name: '11th-Century Conical Nasal Helmet',
        date: 'c. 1066',
        lessonLink: 'KT 1.4 · Battle of Hastings',
        accreditationCue: 'Complete KT 1.4 Quick Recall (60%+) or Quiz',
        image: 'images/anglo_saxon_norman/q09_norman_nasal_helmet_vienna.jpg',
        archive: 'Kunsthistorisches Museum, Vienna',
        mysteryClues: [
          { label: 'Shape', value: 'Pointed conical iron skull riveted from vertical bands' },
          { label: 'Face', value: 'Prominent flat metal nose bar leaving eyes and mouth open' },
          { label: 'Context', value: 'Exact silhouette worn on both sides at Hastings' },
        ],
        mysteryPrompt:
          'Why did medieval knights favour open conical helmets over flat-topped enclosed steel helms?',
        hypotheses: [
          {
            id: 'a',
            text: 'Flat-topped helms were reserved solely for Anglo-Saxon archers',
            isMatch: false,
            note: 'Archers wore little or no heavy iron armour; wealthy housecarls and knights wore cones.',
          },
          {
            id: 'b',
            text: 'Enclosed visors stopped soldiers from mounting heavy horses',
            isMatch: false,
            note: 'Later medieval knights rode easily in closed visors; early helms prioritised airflow.',
          },
          {
            id: 'c',
            text: 'Sloped steel glanced blows outward while keeping sight clear',
            isMatch: true,
            note: 'Spot on — warriors heard horns, breathed freely, and spotted flanks clearly.',
          },
        ],
        placard:
          'Riveted iron nasal helmets like this mirror the Bayeux Tapestry silhouettes at Hastings—deflecting sword strikes downward while letting commanders see and shout clearly.',
        revealHeading: 'What Embroidery Misses',
        revealsWhatChroniclesMiss:
          'Turns stitched flat profiles into heavy real steel built for hours of close combat.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Surviving elite helmets came from princes, not ordinary levied fyrd foot soldiers.',
        whyItMatters:
          'Shows shared eleventh-century military kit across both Norman and English armies.',
      },
      {
        id: 'asn_03',
        tier: 3,
        lessonIndex: 7,
        name: 'William I’s Double-Sided Great Seal',
        date: 'c. 1070',
        lessonLink: 'KT 2.4 · Revolt of the Earls (1075)',
        accreditationCue: 'Complete KT 2.4 Quick Recall (60%+) or Quiz',
        image: 'images/anglo_saxon_norman/l08_b4_william_great_seal.jpg',
        archive: 'British Library, London',
        mysteryClues: [
          { label: 'Left Face', value: 'Enthroned king carrying sword and royal orb' },
          { label: 'Right Face', value: 'Armoured horseman galloping with lance and shield' },
          { label: 'Function', value: 'Hanging wax stamp authenticating royal Latin writs' },
        ],
        mysteryPrompt:
          'Why did William display two completely contrasting portraits on opposite sides of one wax seal?',
        hypotheses: [
          {
            id: 'a',
            text: 'To celebrate both lawful kingship and Norman military rule',
            isMatch: true,
            note: 'Right — one side showed peaceful English majesty; the reverse showed Duke of Normandy.',
          },
          {
            id: 'b',
            text: 'Because two rival barons stamped separate seals onto every writ',
            isMatch: false,
            note: 'Both faces belonged exclusively to William himself to authenticate royal orders.',
          },
          {
            id: 'c',
            text: 'To confuse illiterate Anglo-Saxon sheriffs collecting taxes',
            isMatch: false,
            note: 'Hanging wax made royal commands instantly unmistakable even to non-readers.',
          },
        ],
        placard:
          'William I’s double-sided Great Seal paired enthroned majesty with a charging Norman knight—enforcing one king’s authority across both England and Normandy via parchment writs.',
        revealHeading: 'What Chronicles Miss',
        revealsWhatChroniclesMiss:
          'Reveals how carefully William fused legal claim with armed power in daily government.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A surviving engraving records official royal design rather than local rebellion resistance.',
        whyItMatters:
          'Illustrates the dual Anglo-Norman realm and royal writ administration.',
      },
      {
        id: 'asn_04',
        tier: 4,
        lessonIndex: 6,
        name: 'Great Domesday Book (Warwickshire Folio)',
        date: '1086',
        lessonLink: 'KT 2.3 · Harrying of the North & Change',
        accreditationCue: 'Complete KT 2.3 Quick Recall (60%+) or Quiz',
        image: 'images/anglo_saxon_norman/l07_b4_domesday_warwickshire_folio.jpg',
        archive: 'The National Archives, Kew',
        mysteryClues: [
          { label: 'Headings', value: 'Bright red Latin titles listing new Norman lords' },
          { label: 'Shorthand', value: 'Contrasts “T.R.E.” (1066) against “modo” (1086)' },
          { label: 'Scope', value: 'Tallies every plough, mill, woodland, and tenant' },
        ],
        mysteryPrompt:
          'Why did English chroniclers nickname William’s 1086 land survey “Domesday” — Judgement Day?',
        hypotheses: [
          {
            id: 'a',
            text: 'Because its written verdict on land ownership could never be appealed',
            isMatch: true,
            note: 'Spot on — just like the Last Judgement, Domesday settled landholding permanently.',
          },
          {
            id: 'b',
            text: 'Because monks predicted the world would end once binding finished',
            isMatch: false,
            note: 'The name referred to final legal authority, not a literal apocalyptic prophecy.',
          },
          {
            id: 'c',
            text: 'Because Parliament burned the original parchment in 1087',
            isMatch: false,
            note: 'Great Domesday still survives intact inside The National Archives at Kew today.',
          },
        ],
        placard:
          'Compiled across England in under a year, Great Domesday’s red-lined Warwickshire folio documented the wholesale replacement of English earls by Norman tenants-in-chief.',
        revealHeading: 'What Castle Stones Miss',
        revealsWhatChroniclesMiss:
          'Turns vague conquest numbers into named villages, ploughs, and erased English owners.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Records taxable land values while omitting London, Winchester, and everyday family life.',
        whyItMatters:
          'Provides unmatched hard proof of Norman land transfer and feudal administration.',
      },
      {
        id: 'asn_05',
        tier: 5,
        lessonIndex: 10,
        name: 'Iron-Bound Domesday Treasury Chest',
        date: 'Medieval (19th-c. engraving)',
        lessonLink: 'KT 3.3 · Forest Laws, Sheriff & Domesday',
        accreditationCue: 'Complete KT 3.3 Quick Recall (60%+) or Quiz',
        image: 'images/anglo_saxon_norman/l11_b4_domesday_chest_kew.jpg',
        archive: 'The National Archives, Kew',
        mysteryClues: [
          { label: 'Straps', value: 'Thick vertical iron bands studded with domed rivets' },
          { label: 'Locks', value: 'Three separate keyholes spaced along the front face' },
          { label: 'Role', value: 'Stored Great and Little Domesday at royal treasury' },
        ],
        mysteryPrompt:
          'Why did the royal treasury fit three separate locks onto the oak chest guarding Domesday Book?',
        hypotheses: [
          {
            id: 'a',
            text: 'So Norman barons could borrow single pages without asking clerks',
            isMatch: false,
            note: 'Separate locks prevented private access—all three keyholders had to unlock together.',
          },
          {
            id: 'b',
            text: 'Because heavy sheepskin covers warped without extra iron hinges',
            isMatch: false,
            note: 'Iron straps prevented forced entry and theft, not damp parchment curling.',
          },
          {
            id: 'c',
            text: 'So three officials checked each other before opening vital records',
            isMatch: true,
            note: 'Correct — altering one line could transfer an entire manor, so trust required witnesses.',
          },
        ],
        placard:
          'Secured by hammered iron bands and three distinct locks, this treasury strongbox safeguarded Domesday Book so no single official could tamper with England’s supreme land ledger.',
        revealHeading: 'What Parchment Alone Misses',
        revealsWhatChroniclesMiss:
          'Shows written law had become valuable enough to guard just like crown jewels.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A Victorian engraving shows the surviving chest, not William’s actual 1086 chamber.',
        whyItMatters:
          'Demonstrates lasting institutional trust built behind Norman royal bureaucracy.',
      },
      {
        id: 'asn_06',
        tier: 6,
        isSynthesisExhibit: true,
        lessonIndex: 8,
        name: 'Lewis Chessmen Walrus-Ivory Warder',
        date: '12th century',
        lessonLink: 'KT 3.1 · The Feudal System & Norman Control',
        accreditationCue: 'Complete KT 3.1 Quick Recall (60%+) or Quiz',
        image: 'images/anglo_saxon_norman/q09_lewis_chessmen_knight_bm.jpg',
        archive: 'British Museum, London',
        mysteryClues: [
          { label: 'Material', value: 'Carved Scandinavian walrus tusk roughly 10 cm tall' },
          { label: 'Armour', value: 'Conical nasal helmet and tall kite-shaped shield' },
          { label: 'Findspot', value: 'Buried in sand dunes on Scotland’s Isle of Lewis' },
        ],
        mysteryPrompt:
          'What does a Norwegian ivory chess piece found in Scotland reveal about Britain after 1066?',
        hypotheses: [
          {
            id: 'a',
            text: 'Norman England severed all contact across the North Sea',
            isMatch: false,
            note: 'Greenland ivory carved in Norway turning up in Scotland proves thriving sea trade.',
          },
          {
            id: 'b',
            text: 'Norman arms and sea trade linked the North Atlantic',
            isMatch: true,
            note: 'Spot on — feudal war gear and Nordic trade blended across post-1066 Britain.',
          },
          {
            id: 'c',
            text: 'Only royal judges were permitted to play medieval board games',
            isMatch: false,
            note: 'Elite households, bishops, and wealthy merchants enjoyed chess across Europe.',
          },
        ],
        placard:
          'Carved in twelfth-century Norway from walrus ivory and buried on Scotland’s Isle of Lewis, this fierce warder mirrors Norman helmets and shields across a connected Atlantic world.',
        revealHeading: 'What Maps of England Miss',
        revealsWhatChroniclesMiss:
          'Reminds us 1066 shifted England southward toward France without breaking northern ties.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Luxury ivory reflects elite court leisure, never everyday peasant board games.',
        whyItMatters:
          'Synthesises Norman military style, feudal hierarchy, and wider medieval trade.',
      },
    ],
  },

  russia_soviet_union: {
    unitId: 'russia_soviet_union',
    title: 'Russia & the Soviet Union, 1917–41',
    era: '1917–1941',
    keyStage: 'GCSE',
    curatorDebate: {
      title: 'Settle the Historians’ Debate: How Did Soviet Rule Win and Keep Power?',
      prompt:
        'Using six revolutionary newspapers and posters from 1917 to the early 1930s, weigh persuasive promises against state coercion.',
      writtenRecordsTerm: 'Party congress minutes',
      claimA: {
        label: 'Claim A · Slogans, Literacy & Hope',
        text: 'Bolshevik decrees on land, cheap newspapers, and mass literacy posters promised real freedom and modernisation to millions previously ignored by the Tsar.',
      },
      claimB: {
        label: 'Claim B · Enemies, Fear & Control',
        text: 'War recruitment posters, anti-religious attacks, and ruthless kolkhoz scapegoating crushed rival beliefs and masked devastating coercion.',
      },
      synthesis:
        'Soviet power stood on two legs at once: genuine pledges of land and literacy drew loyal support, while aggressive propaganda and scapegoating justified crushing rivals and forcing collectivisation.',
    },
    exhibits: [
      {
        id: 'rsu_01',
        tier: 1,
        lessonIndex: 4,
        name: '“Izvestia” Decree on Land (28 Oct 1917)',
        date: '28 October 1917',
        lessonLink: 'Early Bolshevik Rule & Brest-Litovsk',
        accreditationCue: 'Complete Early Bolshevik Rule Quick Recall (60%+) or Quiz',
        image: 'images/russia_soviet_union/l04_src_b_decree_peace_land.jpg',
        archive: 'State Archive of the Russian Federation',
        mysteryClues: [
          { label: 'Headline', value: 'Bold Cyrillic title: “Decree on Land”' },
          { label: 'Source', value: 'Issued straight from Smolny Institute, Petrograd' },
          { label: 'Timing', value: 'Printed 48 hours after seizing power' },
        ],
        mysteryPrompt:
          'Why did Lenin rush the Decree on Land into print barely two days after taking Petrograd?',
        hypotheses: [
          {
            id: 'a',
            text: 'To order Russian peasants back to Tsarist army regiments',
            isMatch: false,
            note: 'The Decree on Peace ended war aims while Land backed peasant estate seizures.',
          },
          {
            id: 'b',
            text: 'To secure rural backing before rival armies united',
            isMatch: true,
            note: 'Correct — legalising land seizures met the slogan Peace, Bread, Land instantly.',
          },
          {
            id: 'c',
            text: 'To force every peasant immediately onto state kolkhoz farms',
            isMatch: false,
            note: 'Forced collectivisation arrived twelve years later under Stalin, not in 1917.',
          },
        ],
        placard:
          'Published in Izvestia two days after the October seizure of power, the Decree on Land abolished noble estates overnight—borrowing SR policies to win breathing room across rural Russia.',
        revealHeading: 'What Coup Narratives Miss',
        revealsWhatChroniclesMiss:
          'Shows Bolshevik survival leaned on fast, popular promises—not just Red Guards.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Bold newspaper print hides how swiftly War Communism later turned peasants against grain raids.',
        whyItMatters:
          'Anchors early Bolshevik consolidation and contrasts starkly with Stalin’s 1930s.',
      },
      {
        id: 'rsu_02',
        tier: 2,
        lessonIndex: 3,
        name: '“Pravda” Revolutionary Front Pages (Nov 1917)',
        date: 'November 1917',
        lessonLink: 'Lenin’s Return & October Revolution',
        accreditationCue: 'Complete October Revolution Quick Recall (60%+) or Quiz',
        image: 'images/russia_soviet_union/l03_src_a_pravda_1917.jpg',
        archive: 'Russian State Archive',
        mysteryClues: [
          { label: 'Price', value: 'Stamped 20 kopecks — cheap enough for factory workers' },
          { label: 'Mastheads', value: 'Shifts from Rabochii Put back to Pravda' },
          { label: 'Slogan', value: 'Calls loudly for Peace, Bread, and Land' },
        ],
        mysteryPrompt:
          'How did cheap underground party papers help Bolsheviks outpace the Provisional Government?',
        hypotheses: [
          {
            id: 'a',
            text: 'Short slogans coordinated soldiers and workers rapidly',
            isMatch: true,
            note: 'Spot on — Pravda turned scattered strikes into unified revolutionary action.',
          },
          {
            id: 'b',
            text: 'They sold expensive luxury adverts to Moscow factory owners',
            isMatch: false,
            note: 'Bolshevik papers targeted poor soldiers, sailors, and urban workers at 20 kopecks.',
          },
          {
            id: 'c',
            text: 'The Tsar personally approved every headline printed in October',
            isMatch: false,
            note: 'Nicholas II had already abdicated back in March (February Old Style) 1917.',
          },
        ],
        placard:
          'Changing banner names to dodge censors before returning as Pravda in November 1917, cheap 20-kopeck party sheets carried “Peace, Bread, Land” directly into barracks and factories.',
        revealHeading: 'What Elite Diaries Miss',
        revealsWhatChroniclesMiss:
          'Captures the fast street-level communication powering Bolshevik takeover.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Revolutionary headlines don’t reveal how soon Lenin banned rival opposition papers.',
        whyItMatters:
          'Demonstrates propaganda and organisation inside the 1917 revolutions.',
      },
      {
        id: 'rsu_03',
        tier: 3,
        lessonIndex: 6,
        name: '“Have You Volunteered?” Red Army Poster',
        date: 'June 1920',
        lessonLink: 'Red Terror, War Communism & Kronstadt',
        accreditationCue: 'Complete War Communism Quick Recall (60%+) or Quiz',
        image: 'images/russia_soviet_union/l06_src_a_bolshevik_poster_vrangel.jpg',
        archive: 'Russian State Library, Moscow',
        mysteryClues: [
          { label: 'Pose', value: 'Soldier in red budenovka cap pointing directly at viewer' },
          { label: 'Backdrop', value: 'Blazing red factories pouring dark coal smoke' },
          { label: 'Artist', value: 'Dmitry Moor, printed June 1920' },
        ],
        mysteryPrompt:
          'Why did Soviet artists copy Britain’s staring Lord Kitchener pose during the 1920 Civil War?',
        hypotheses: [
          {
            id: 'a',
            text: 'To warn workers away from noisy dangerous Moscow ironworks',
            isMatch: false,
            note: 'Factories stand behind him as proud symbols of workers’ rule to defend.',
          },
          {
            id: 'b',
            text: 'Because foreign diplomats forbade printing Russian portraits',
            isMatch: false,
            note: 'Bolshevik posters boldly filled agit-trains and city walls throughout the war.',
          },
          {
            id: 'c',
            text: 'One fierce pointing figure reached millions who could not read',
            isMatch: true,
            note: 'Correct — stark red-and-black contrast turned survival into one instant choice.',
          },
        ],
        placard:
          'Designed by Dmitry Moor in June 1920, “Have You Volunteered?” adapted Britain’s Kitchener stare into stark red-and-black urgency—rallying recruits across Russia’s Civil War.',
        revealHeading: 'What Troop Tables Miss',
        revealsWhatChroniclesMiss:
          'Shows Bolshevik victory depended on visual persuasion alongside Trotsky’s army discipline.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Volunteer slogans disguise how heavily the Red Army relied on harsh conscription too.',
        whyItMatters:
          'Defines Civil War propaganda and visual mass politics.',
      },
      {
        id: 'rsu_04',
        tier: 4,
        lessonIndex: 10,
        name: '“Down with Illiteracy!” Likbez Poster (1927)',
        date: '1927',
        lessonLink: 'Propaganda, Official Culture & Control',
        accreditationCue: 'Complete Propaganda & Culture Quick Recall (60%+) or Quiz',
        image: 'images/russia_soviet_union/l12_src_b_short_course_history.jpg',
        archive: 'Russian State Library, Moscow',
        mysteryClues: [
          { label: 'Figure', value: 'Working woman in red headscarf pointing directly forward' },
          { label: 'Side Panel', value: 'Tiny night-school scene showing adults learning letters' },
          { label: 'Date', value: '10th anniversary of the 1917 Revolution (1927)' },
        ],
        mysteryPrompt:
          'Why did Communist leaders treat wiping out illiteracy like an urgent national campaign?',
        hypotheses: [
          {
            id: 'a',
            text: 'Literate workers powered industry and read approved Party press',
            isMatch: true,
            note: 'Spot on — mass schooling opened real opportunity while spreading state messaging.',
          },
          {
            id: 'b',
            text: 'To translate Russian factories into English engineering textbooks',
            isMatch: false,
            note: 'Likbez taught everyday reading and writing in Russian and local Soviet languages.',
          },
          {
            id: 'c',
            text: 'Only adult male soldiers were allowed inside Soviet night schools',
            isMatch: false,
            note: 'The central poster figure herself champions women joining literacy classes.',
          },
        ],
        placard:
          'Issued in Leningrad in 1927 for the tenth anniversary of 1917, this bold Likbez poster urged citizens to wipe out illiteracy—expanding opportunity while deepening state control over reading.',
        revealHeading: 'What Terror Statistics Miss',
        revealsWhatChroniclesMiss:
          'Explains why many Soviet citizens genuinely praised modernisation alongside repression.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Energetic poster art cannot show rural teacher shortages or censored curricula.',
        whyItMatters:
          'Balances Soviet social modernisation with ideological control.',
      },
      {
        id: 'rsu_05',
        tier: 5,
        lessonIndex: 11,
        name: '“Triumph of Christianity” Anti-Religious Poster',
        date: 'c. 1930',
        lessonLink: 'Education, Youth & Rewriting the Past',
        accreditationCue: 'Complete Education & Youth Quick Recall (60%+) or Quiz',
        image: 'images/russia_soviet_union/l11_src_a_bezbozhnik_poster.jpg',
        archive: 'League of the Militant Godless Archive',
        mysteryClues: [
          { label: 'Puppeteer', value: 'Golden top-hatted capitalist pulling taut strings' },
          { label: 'Burden', value: 'Chained workers dragging a giant bright yellow cross' },
          { label: 'Signature', value: 'Artist Dmitry Moor (Bezbozhnik campaign)' },
        ],
        mysteryPrompt:
          'Why did Stalin’s regime spend money attacking churches and mosques through bold posters?',
        hypotheses: [
          {
            id: 'a',
            text: 'To raise gold coins to rebuild Moscow’s destroyed cathedrals',
            isMatch: false,
            note: 'Stalin demolished Christ the Saviour Cathedral in 1931 rather than rebuilding it.',
          },
          {
            id: 'b',
            text: 'To crush rival loyalties competing with the Party',
            isMatch: true,
            note: 'Correct — Party leaders viewed faith as an obstacle to obedience and collectivisation.',
          },
          {
            id: 'c',
            text: 'To encourage Orthodox priests to run rural collective farms',
            isMatch: false,
            note: 'Thousands of priests were arrested or exiled as enemies during the 1930s.',
          },
        ],
        placard:
          'Drawn by Dmitry Moor for the League of the Militant Godless, this biting anti-religious print framed faith as capitalist chains—backing church closures and arrests across the 1930s.',
        revealHeading: 'What Laws Miss',
        revealsWhatChroniclesMiss:
          'Shows fierce cultural hostility targeting everyday belief far outside party chambers.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Loud mockery hides the millions who quietly kept faith alive behind closed doors.',
        whyItMatters:
          'Links cultural dictatorship directly to Stalin’s drive for total loyalty.',
      },
      {
        id: 'rsu_06',
        tier: 6,
        isSynthesisExhibit: true,
        lessonIndex: 13,
        name: 'Soviet Ukrainian Kolkhoz Poster (Early 1930s)',
        date: 'c. 1931',
        lessonLink: 'Industrialisation & Five-Year Plans',
        accreditationCue: 'Complete Industrialisation Quick Recall (60%+) or Quiz',
        image: 'images/russia_soviet_union/l13_src_b_kolkhoz_poster_1930s.jpg',
        archive: 'Soviet State Publishing Archive',
        mysteryClues: [
          { label: 'Foreground', value: 'Towering red woman worker blocking priests and kulaks' },
          { label: 'Background', value: 'Rows of gleaming tractors ploughing vast collective fields' },
          { label: 'Language', value: 'Ukrainian Cyrillic refusing entry to enemies' },
        ],
        mysteryPrompt:
          'What devastating real-world tragedy sat hidden behind this proud poster’s bright tractors?',
        hypotheses: [
          {
            id: 'a',
            text: 'Peasants exporting surplus free wheat to Western Europe',
            isMatch: false,
            note: 'State exports continued precisely while villagers starved under crushing quotas.',
          },
          {
            id: 'b',
            text: 'Peaceful private farm auctions run under Lenin’s 1921 NEP',
            isMatch: false,
            note: 'Stalin terminated the NEP to enforce collective kolkhoz farms by force.',
          },
          {
            id: 'c',
            text: 'Brutal grain seizures sparking catastrophic famine in Ukraine',
            isMatch: true,
            note: 'Spot on — scapegoating “kulaks” masked coercion and the deadly Holodomor famine.',
          },
        ],
        placard:
          'Urging farmers to expel “priests and kulaks”, this Ukrainian kolkhoz poster paired heroic red tractors with scapegoating—masking forced collectivisation and the devastating 1932–33 famine.',
        revealHeading: 'What Output Tables Miss',
        revealsWhatChroniclesMiss:
          'Exposes the sharp contrast between glowing Party graphics and crushing human cost.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Propaganda depicts heroic unity, erasing peasant resistance and empty grain stores.',
        whyItMatters:
          'Synthesises 1917 land promises reversed into Stalinist economic coercion.',
      },
    ],
  },

  igcse_edexcel_usa: {
    unitId: 'igcse_edexcel_usa',
    title: 'A Divided Union: The USA, 1918–41',
    era: '1918–1941',
    keyStage: 'GCSE',
    curatorDebate: {
      title: 'Settle the Historians’ Debate: Boom for Whom—and Did the New Deal Work?',
      prompt:
        'Using six American artefacts spanning 1920 to 1939, weigh roaring consumer progress against deep inequality and depression.',
      writtenRecordsTerm: 'Presidential speeches',
      claimA: {
        label: 'Claim A · Progress & Recovery',
        text: 'Mass-produced Model T Fords, Blue Eagle codes, and WPA public works rebuilt infrastructure and restored working dignity for millions.',
      },
      claimB: {
        label: 'Claim B · Division & Limits',
        text: 'Prohibition raids, Jim Crow metal signs, and October 1929 panic revealed prosperity stayed fragile, unequal, and unevenly shared.',
      },
      synthesis:
        'America roared and rebuilt between 1918 and 1941—yet never equally. Model Ts and WPA jobs sat straight beside segregated waiting rooms and bank runs until World War II finally ended mass unemployment.',
    },
    exhibits: [
      {
        id: 'usa19_01',
        tier: 1,
        lessonIndex: 0,
        name: 'Ford Model T Power-Cable Advert (1920s)',
        date: 'c. 1923',
        lessonLink: 'KT 1.1 · 1920s Economic Boom & Consumer Culture',
        accreditationCue: 'Complete KT 1.1 Quick Recall (60%+) or Quiz',
        image: 'images/aqa_america_opportunity/l01_cameo_model_t_advert.jpg',
        archive: 'Library of Congress, Washington, D.C.',
        mysteryClues: [
          { label: 'Vehicle', value: 'Affordable Model T parked outside a rural hall' },
          { label: 'Wire', value: 'Power cable feeding electricity straight into cinema projector' },
          { label: 'Tagline', value: '“A New Wonder!” celebrating modern leisure' },
        ],
        mysteryPrompt:
          'Why did Henry Ford’s mass-produced cars trigger boom jobs far beyond automobile plants?',
        hypotheses: [
          {
            id: 'a',
            text: 'Cars drove demand for roads, rubber, glass, fuel, and cinemas',
            isMatch: true,
            note: 'Correct — the cycle of prosperity rippled through dozens of linked industries.',
          },
          {
            id: 'b',
            text: 'Congress banned railroads so citizens could only drive Model Ts',
            isMatch: false,
            note: 'Railroads kept operating nationwide alongside rising car ownership and paved roads.',
          },
          {
            id: 'c',
            text: 'Only wealthy Wall Street bankers could afford assembly-line cars',
            isMatch: false,
            note: 'Falling prices and credit turned ordinary families into everyday car buyers.',
          },
        ],
        placard:
          'Illustrating a Model T powering a small-town cinema projector, this 1920s advert captures how cheap assembly-line cars powered America’s roaring cycle of prosperity.',
        revealHeading: 'What GDP Charts Miss',
        revealsWhatChroniclesMiss:
          'Brings to life how one machine transformed rural leisure, advertising, and credit.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Bright advert optimism hides struggling farmers and miners left outside the boom.',
        whyItMatters:
          'Anchors mass production, consumer culture, and the 1920s boom.',
      },
      {
        id: 'usa19_02',
        tier: 2,
        lessonIndex: 5,
        name: 'Seized Copper Moonshine Still Photograph',
        date: '1920s',
        lessonLink: 'KT 2.3 · Prohibition, Crime & Divided Society',
        accreditationCue: 'Complete KT 2.3 Quick Recall (60%+) or Quiz',
        image: 'images/aqa_america_opportunity/l03_cameo_moonshine_still_seized.jpg',
        archive: 'Library of Congress, Washington, D.C.',
        mysteryClues: [
          { label: 'Hardware', value: 'Dented copper boiler and coiled condensing pipe' },
          { label: 'Official', value: 'Internal Revenue Bureau agent inspecting sample jar' },
          { label: 'Law', value: 'Eighteenth Amendment banning alcohol sales (1920–33)' },
        ],
        mysteryPrompt:
          'Why did smashing home copper stills like this never stop drinking during Prohibition?',
        hypotheses: [
          {
            id: 'a',
            text: 'Alcohol was legal to brew freely inside every state border',
            isMatch: false,
            note: 'The Volstead Act outlawed producing, transporting, or selling intoxicating liquor.',
          },
          {
            id: 'b',
            text: 'Easy home brewing and huge profits fuelled speakeasies and gangs',
            isMatch: true,
            note: 'Spot on — underpaid agents could not seal vast coastlines or stop secret demand.',
          },
          {
            id: 'c',
            text: 'Federal agents only enforced Prohibition inside New York City',
            isMatch: false,
            note: 'Prohibition applied nationwide from rural Kentucky stills to Chicago rackets.',
          },
        ],
        placard:
          'Photographed at the U.S. Treasury Department, this confiscated copper moonshine still reveals how Prohibition drove alcohol underground—enriching bootleggers and straining public respect for law.',
        revealHeading: 'What Law Codes Miss',
        revealsWhatChroniclesMiss:
          'Shows how simple household gear defied a sweeping constitutional amendment.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'One seized rural still doesn’t show vast gang syndicates like Al Capone’s Chicago empire.',
        whyItMatters:
          'Highlights the gap between 1920s moral law and everyday social reality.',
      },
      {
        id: 'usa19_03',
        tier: 3,
        lessonIndex: 3,
        name: '“Colored Waiting Room” Segregation Sign',
        date: 'c. 1930s',
        lessonLink: 'KT 2.1 · Farmers & Black Americans Left Behind',
        accreditationCue: 'Complete KT 2.1 Quick Recall (60%+) or Quiz',
        image: 'images/aqa_america_opportunity/l04_src_d_jim_crow_sign.jpg',
        archive: 'Library of Congress, Washington, D.C.',
        mysteryClues: [
          { label: 'Wording', value: 'Painted metal sign reading “COLORED WAITING ROOM”' },
          { label: 'Mounting', value: 'Permanent iron bracket bolted outside a brick depot' },
          { label: 'Law', value: 'Enforced under Southern Jim Crow segregation statutes' },
        ],
        mysteryPrompt:
          'What does a permanent painted metal sign reveal about the limits of America’s “Roaring Twenties”?',
        hypotheses: [
          {
            id: 'a',
            text: 'Railroads used temporary signs purely during busy summer holidays',
            isMatch: false,
            note: 'Bolted steel signs enforced permanent year-round exclusion across Southern states.',
          },
          {
            id: 'b',
            text: 'Congress ended racial segregation across buses and trains in 1924',
            isMatch: false,
            note: 'Legal dismantling only came decades later during the 1950s–60s Civil Rights era.',
          },
          {
            id: 'c',
            text: 'Law backed daily racial exclusion despite booming Northern cities',
            isMatch: true,
            note: 'Right — Jim Crow pushed over a million Black citizens north in the Great Migration.',
          },
        ],
        placard:
          'Bolted outside a Southern depot, this “Colored Waiting Room” sign exposed the brutal racial divide inside prosperous interwar America—fuelling the Great Migration north.',
        revealHeading: 'What Jazz Posters Miss',
        revealsWhatChroniclesMiss:
          'Cuts straight past glittering flapper myths to everyday legally enforced inequality.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A silent sign cannot show Northern housing bias or the vibrancy of Harlem resistance.',
        whyItMatters:
          'Proves prosperity and opportunity were profoundly unequal across interwar America.',
      },
      {
        id: 'usa19_04',
        tier: 4,
        lessonIndex: 7,
        name: 'Wall Street Crash Crowd Photograph (Oct 1929)',
        date: 'October 1929',
        lessonLink: 'KT 3.2 · Unemployment, Hoovervilles & the Dust Bowl',
        accreditationCue: 'Complete KT 3.2 Quick Recall (60%+) or Quiz',
        image: 'images/aqa_america_opportunity/l05_banner_wall_street_crash_1929.jpg',
        archive: 'Library of Congress, Washington, D.C.',
        mysteryClues: [
          { label: 'Crowd', value: 'Dense throng packing the steps outside New York Exchange' },
          { label: 'Street', value: 'Wall Street jammed below classical stone columns' },
          { label: 'Date', value: 'October 1929 panic selling collapse' },
        ],
        mysteryPrompt:
          'Why did plunging share prices in one Manhattan street swiftly trigger nationwide bank failures?',
        hypotheses: [
          {
            id: 'a',
            text: 'British navy blockades halted all American farm exports overnight',
            isMatch: false,
            note: 'The crash erupted internally from speculation, credit debt, and bank exposure.',
          },
          {
            id: 'b',
            text: 'Overextended banks lost depositors’ savings loaned onto stocks',
            isMatch: true,
            note: 'Spot on — buying on the margin tied ordinary savers directly to market panic.',
          },
          {
            id: 'c',
            text: 'President Hoover closed every factory across America by decree',
            isMatch: false,
            note: 'Factories laid off workers voluntarily as orders, loans, and consumer spending dried up.',
          },
        ],
        placard:
          'Taken during October 1929, dense crowds gathered on Wall Street as panic selling wiped out billions—collapsing exposed banks and launching the Great Depression.',
        revealHeading: 'What Share-Price Graphs Miss',
        revealsWhatChroniclesMiss:
          'Captures raw public terror radiating outward from Manhattan into every town and farm.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A single busy street shows day-one shock, not the long years of Hoovervilles ahead.',
        whyItMatters:
          'Marks the decisive pivot from 1920s boom to 1930s economic collapse.',
      },
      {
        id: 'usa19_05',
        tier: 5,
        lessonIndex: 10,
        name: 'NRA Blue Eagle “We Do Our Part” Emblem',
        date: '1933',
        lessonLink: 'KT 4.2 · Second New Deal & Limits',
        accreditationCue: 'Complete KT 4.2 Quick Recall (60%+) or Quiz',
        image: 'images/aqa_america_opportunity/l06_cameo_nra_blue_eagle.jpg',
        archive: 'U.S. National Archives, Washington, D.C.',
        mysteryClues: [
          { label: 'Icon', value: 'Blue eagle gripping cogwheel and lightning bolt' },
          { label: 'Slogan', value: '“NRA MEMBER — U.S. — WE DO OUR PART”' },
          { label: 'Fate', value: 'Voluntary code struck down by Supreme Court in 1935' },
        ],
        mysteryPrompt:
          'How did Roosevelt persuade shops to follow voluntary NRA wage codes in 1933?',
        hypotheses: [
          {
            id: 'a',
            text: 'Public campaigns urged buyers to pick badge holders',
            isMatch: true,
            note: 'Correct — social pressure rallied business until the Supreme Court ruled against it.',
          },
          {
            id: 'b',
            text: 'He sent federal troops to shut every shop missing an eagle stamp',
            isMatch: false,
            note: 'Participation was officially voluntary, backed by peer pressure and consumer boycotts.',
          },
          {
            id: 'c',
            text: 'He ordered foreign banks to pay double wages to American staff',
            isMatch: false,
            note: 'NRA focused solely on domestic US industries, prices, and working hours.',
          },
        ],
        placard:
          'Stamped on flour sacks and storefront glass in 1933, the Blue Eagle turned FDR’s NRA recovery codes into a patriotic pledge—until the Supreme Court struck it down in 1935.',
        revealHeading: 'What Alphabet-Agency Lists Miss',
        revealsWhatChroniclesMiss:
          'Shows the theatrical, everyday campaign inside kitchens and shops during the Hundred Days.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Printed badges couldn’t stop big corporations bending rules or cutting wages later.',
        whyItMatters:
          'Highlights both First New Deal innovation and constitutional opposition.',
      },
      {
        id: 'usa19_06',
        tier: 6,
        isSynthesisExhibit: true,
        lessonIndex: 9,
        name: 'WPA “Work Pays America!” Poster',
        date: 'c. 1936',
        lessonLink: 'KT 4.1 · Hundred Days & First New Deal',
        accreditationCue: 'Complete KT 4.1 Quick Recall (60%+) or Quiz',
        image: 'images/aqa_america_opportunity/l06_src_c_wpa_poster.jpg',
        archive: 'Library of Congress, Washington, D.C.',
        mysteryClues: [
          { label: 'Figures', value: 'Farmer with rake shaking hands with industrial worker' },
          { label: 'Headline', value: '“Work Pays America! PROSPERITY”' },
          { label: 'Credit', value: 'Printed by the WPA Federal Art Project' },
        ],
        mysteryPrompt:
          'Why did the New Deal pay graphic artists and writers alongside bridge-builders during the Depression?',
        hypotheses: [
          {
            id: 'a',
            text: 'To keep private Hollywood studios closed throughout the 1930s',
            isMatch: false,
            note: 'Commercial cinema boomed alongside federal art programmes throughout the decade.',
          },
          {
            id: 'b',
            text: 'Because Congress had outlawed all factory wages after 1933',
            isMatch: false,
            note: 'Private factories stayed open; WPA created temporary public work for the unemployed.',
          },
          {
            id: 'c',
            text: 'To protect dignity, skills, and local spending through paid work',
            isMatch: true,
            note: 'Spot on — Roosevelt favoured jobs over charity, paying over eight million Americans.',
          },
        ],
        placard:
          'Produced by the Federal Art Project for the Works Progress Administration, “Work Pays America!” symbolised New Deal job dignity—though equal wages and full recovery waited for war.',
        revealHeading: 'What Unemployment Graphs Miss',
        revealsWhatChroniclesMiss:
          'Captures the psychological boost of public work beside stark limits in racial equality.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Stylised poster harmony hides critics slamming waste and continuing Black wage gaps.',
        whyItMatters:
          'Synthesises Boom, Crash, and federal transformation across 1918–41.',
      },
    ],
  },

  richard_and_john: {
    unitId: 'richard_and_john',
    title: 'King Richard I & King John, 1189–1216',
    era: '1189–1216',
    keyStage: 'GCSE',
    curatorDebate: {
      title: 'Settle the Historians’ Debate: Was John Simply Worse—or Was the Crown Stretched Too Far?',
      prompt:
        'Using six medieval objects spanning pennies, tally sticks, crusader tiles, and Magna Carta, weigh personal kingship against crushing financial strain.',
      writtenRecordsTerm: 'monastic chronicles',
      claimA: {
        label: 'Claim A · Royal Character & Mistakes',
        text: 'Richard’s crusading prestige and Great Seal contrasted sharply with John’s distrusted taxes, papal clash, and broken oaths forcing Runnymede.',
      },
      claimB: {
        label: 'Claim B · Heavy Costs & Strong Government',
        text: 'Silver pennies and notched tally sticks prove England’s tax engine was stretched to breaking point long before John lost Normandy.',
      },
      synthesis:
        'Both mattered: Richard left behind huge crusade and ransom bills, while John’s harsh methods and defeat in France broke baronial patience—forging Magna Carta’s lasting check on royal power.',
    },
    exhibits: [
      {
        id: 'rj_01',
        tier: 1,
        lessonIndex: 1,
        name: 'Short-Cross Silver Penny (Richard I Reign)',
        date: 'c. 1189–99',
        lessonLink: 'KT 1.2 · Kingship, Richard I & John’s Succession',
        accreditationCue: 'Complete KT 1.2 Quick Recall (60%+) or Quiz',
        image: 'images/richard_and_john/l01_src_a_richard_i_silver_penny.jpg',
        archive: 'Portable Antiquities Scheme / British Museum',
        mysteryClues: [
          { label: 'Metal', value: 'Pure sterling silver penny roughly 19 mm wide' },
          { label: 'Legend', value: 'Retains “HENRICVS” despite Richard’s rule' },
          { label: 'Reverse', value: 'Short beaded cross dividing four tiny pellets' },
        ],
        mysteryPrompt:
          'Why did Richard I keep minting coins stamped with his late father Henry II’s name?',
        hypotheses: [
          {
            id: 'a',
            text: 'Traders across Europe already trusted Henry’s pure sterling mark',
            isMatch: true,
            note: 'Correct — familiar dies funded crusades and ransoms without shaking trade.',
          },
          {
            id: 'b',
            text: 'Pope Innocent III forbade Richard from putting his name on silver',
            isMatch: false,
            note: 'No papal ban existed; continuity kept merchants trusting English coin purity.',
          },
          {
            id: 'c',
            text: 'Mint-masters accidentally reused old dies for ten whole years',
            isMatch: false,
            note: 'Retaining “HENRICVS” was deliberate policy across both Richard’s and John’s reigns.',
          },
        ],
        placard:
          'Struck in pure sterling silver across Richard I’s reign, short-cross pennies kept Henry II’s trusted name—letting Lionheart finance overseas crusades while barely visiting England.',
        revealHeading: 'What Crusader Stories Miss',
        revealsWhatChroniclesMiss:
          'Proves royal wealth depended on steady English administration back home.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A single coin doesn’t reveal the heavy taxes levied to collect Richard’s ransom.',
        whyItMatters:
          'Connects English silver stability to both Richard’s absence and John’s debt.',
      },
      {
        id: 'rj_02',
        tier: 2,
        lessonIndex: 4,
        name: 'Richard I’s Great Seal (Engraving)',
        date: '1198',
        lessonLink: 'KT 2.1 · Concept of Crusade & England’s Role',
        accreditationCue: 'Complete KT 2.1 Quick Recall (60%+) or Quiz',
        image: 'images/richard_and_john/l02_b3_richard_i_great_seal.jpg',
        archive: 'British Library, London',
        mysteryClues: [
          { label: 'Emblems', value: 'Crescent moon and radiating starburst flanking crown' },
          { label: 'Weapons', value: 'Drawn upright broadsword and royal orb' },
          { label: 'Use', value: 'Re-stamped charters for fees after Richard’s return' },
        ],
        mysteryPrompt:
          'Why did Richard I place a crescent moon and bright star beside his crown on his new Great Seal?',
        hypotheses: [
          {
            id: 'a',
            text: 'To signal his treaty dividing Normandy with King Philip II',
            isMatch: false,
            note: 'Richard fought bitterly to defend Normandy against Philip rather than share it.',
          },
          {
            id: 'b',
            text: 'To broadcast Eastern crusader fame and re-assert royal command',
            isMatch: true,
            note: 'Spot on — replacing his lost seal also let Richard charge fresh confirmation fees.',
          },
          {
            id: 'c',
            text: 'Because Runnymede barons redesigned England’s seal in 1198',
            isMatch: false,
            note: 'Baronial rebellion at Runnymede occurred seventeen years later under King John.',
          },
        ],
        placard:
          'Flanked by a crescent moon and radiant star echoing his Third Crusade renown, Richard I’s 1198 Great Seal asserted absolute command—and raised fresh fees when confirming old charters.',
        revealHeading: 'What Battles Miss',
        revealsWhatChroniclesMiss:
          'Shows how shrewdly Richard turned personal celebrity into royal revenue.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'An engraving records official majesty, not complaints from heavily taxed barons.',
        whyItMatters:
          'Illuminates absent kingship and royal image-making.',
      },
      {
        id: 'rj_03',
        tier: 3,
        lessonIndex: 2,
        name: 'Medieval Wooden Exchequer Tally Stick',
        date: '12th–13th century',
        lessonLink: 'KT 1.3 · Royal Government, Sheriffs & Crown Finances',
        accreditationCue: 'Complete KT 1.3 Quick Recall (60%+) or Quiz',
        image: 'images/richard_and_john/l03_b3_pipe_roll_exchequer.jpg',
        archive: 'British Museum, London',
        mysteryClues: [
          { label: 'Material', value: 'Slender carved hazelwood rod with ink label' },
          { label: 'Security', value: 'Split lengthwise into matching “stock” and “foil”' },
          { label: 'Office', value: 'Issued by Westminster Exchequer to prove taxes paid' },
        ],
        mysteryPrompt:
          'How did slicing a notched wooden stick cleanly in two stop medieval tax fraud?',
        hypotheses: [
          {
            id: 'a',
            text: 'Clerks melted silver wire inside the centre of each hazel stick',
            isMatch: false,
            note: 'Tally sticks held wood grain only—zero hidden metal sat inside them.',
          },
          {
            id: 'b',
            text: 'Only Pope Innocent III kept a master copy in Rome',
            isMatch: false,
            note: 'The Westminster Exchequer held the matching “stock” right inside England.',
          },
          {
            id: 'c',
            text: 'Only both unique halves locked together could prove payment',
            isMatch: true,
            note: 'Correct — nobody could forge the exact natural wood grain along a split notch.',
          },
        ],
        placard:
          'Notched for pounds, shillings, and pence then split lengthwise, medieval Exchequer tally sticks gave sheriffs unforgeable receipts—giving English finance the lasting word “stock.”',
        revealHeading: 'What Latin Rolls Miss',
        revealsWhatChroniclesMiss:
          'Demonstrates clever everyday tools allowing illiterate local officials to settle accounts.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'One surviving stick cannot reveal how ruthlessly John squeezed sheriffs for extra silver.',
        whyItMatters:
          'Explains the practical machinery behind royal taxation in KT 1.3.',
      },
      {
        id: 'rj_04',
        tier: 4,
        lessonIndex: 5,
        name: 'Chertsey Abbey Tiles: Richard I & Saladin',
        date: 'c. 1250',
        lessonLink: 'KT 2.2 · Richard I, Saladin & the Third Crusade',
        accreditationCue: 'Complete KT 2.2 Quick Recall (60%+) or Quiz',
        image: 'images/richard_and_john/l06_b4_chertsey_tiles_richard_saladin.jpg',
        archive: 'British Museum, London',
        mysteryClues: [
          { label: 'Left Tile', value: 'Crowned English king charging with couched lance' },
          { label: 'Right Tile', value: 'Galloping mounted rival echoing Saladin’s fame' },
          { label: 'Date', value: 'Fired around 1250, decades after the Third Crusade' },
        ],
        mysteryPrompt:
          'Why did English royal builders decorate abbey floors with a joust between Richard and Saladin that never occurred?',
        hypotheses: [
          {
            id: 'a',
            text: 'To turn a costly stalemate into heroic Christian chivalric legend',
            isMatch: true,
            note: 'Spot on — Saladin is portrayed respectfully, elevating Richard’s glory too.',
          },
          {
            id: 'b',
            text: 'Because eyewitnesses painted the duel directly inside Jerusalem',
            isMatch: false,
            note: 'The two leaders signed the 1192 Treaty of Jaffa without ever meeting in combat.',
          },
          {
            id: 'c',
            text: 'To mock Richard I for losing Normandy during the 1190s',
            isMatch: false,
            note: 'Richard kept Normandy intact; John lost it years later in 1204.',
          },
        ],
        placard:
          'Laid around 1250, Chertsey Abbey’s red-and-gold clay tiles imagine Richard jousting Saladin—revealing how chivalric myth rewrote a hard-fought stalemate into heroic fame.',
        revealHeading: 'What Chronicles Miss',
        revealsWhatChroniclesMiss:
          'Proves medieval English artists honoured Saladin’s dignity as a worthy noble rival.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Romantic tiles hide harsh siege suffering at Acre and failed Jerusalem campaigns.',
        whyItMatters:
          'Contrasts historical myth-making with real outcomes of the Third Crusade.',
      },
      {
        id: 'rj_05',
        tier: 5,
        lessonIndex: 9,
        name: 'King John’s Mounted Great Seal',
        date: 'c. 1215',
        lessonLink: 'KT 3.2 · Financial Impositions & Baronial Revolt',
        accreditationCue: 'Complete KT 3.2 Quick Recall (60%+) or Quiz',
        image: 'images/richard_and_john/l03_src_b_john_great_seal.jpg',
        archive: 'British Library, London',
        mysteryClues: [
          { label: 'Medium', value: 'Cracked brown beeswax pendant on split parchment tongue' },
          { label: 'Image', value: 'King galloping armed with sword and shield' },
          { label: 'Custom', value: 'Legal assent required royal wax, not ink signatures' },
        ],
        mysteryPrompt:
          'Why do historians say King John “sealed” Magna Carta in June 1215 rather than signing it?',
        hypotheses: [
          {
            id: 'a',
            text: 'Parliament banned kings from touching quill pens until 1689',
            isMatch: false,
            note: 'No ban existed; formal charters relied on hanging royal wax to prove authenticity.',
          },
          {
            id: 'b',
            text: 'Barons refused to accept Latin words written on sheepskin',
            isMatch: false,
            note: 'Magna Carta itself was written in dense medieval Latin on sheepskin vellum.',
          },
          {
            id: 'c',
            text: 'Royal wax impressions bound promises more formally than ink',
            isMatch: true,
            note: 'Correct — pressing an official bronze die into hot wax sealed public consent.',
          },
        ],
        placard:
          'Suspended on parchment tongues, beeswax seals like this gave King John’s charters legal force—forcing barons at Runnymede to demand royal wax to bind him under law.',
        revealHeading: 'What Victorian Paintings Miss',
        revealsWhatChroniclesMiss:
          'Corrects the famous myth of an angry king scribbling with a giant goose quill.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Solid wax couldn’t stop John appealing to Rome to annul the charter ten weeks later.',
        whyItMatters:
          'Highlights medieval legal ceremony and the fragility of Runnymede’s truce.',
      },
      {
        id: 'rj_06',
        tier: 6,
        isSynthesisExhibit: true,
        lessonIndex: 10,
        name: 'Magna Carta (1215, Cotton MS Augustus II.106)',
        date: 'June 1215',
        lessonLink: 'KT 3.3 · Magna Carta, Runnymede & Barons’ War',
        accreditationCue: 'Complete KT 3.3 Quick Recall (60%+) or Quiz',
        image: 'images/richard_and_john/kt3_cover_magna_carta_1215.jpg',
        archive: 'British Library, London',
        mysteryClues: [
          { label: 'Format', value: 'Single cramped sheepskin sheet with zero numbered clauses' },
          { label: 'Clauses', value: 'Curbed arbitrary royal taxes, ransoms, and seizures' },
          { label: 'Afterlife', value: 'Annulled within weeks, yet re-issued under Henry III' },
        ],
        mysteryPrompt:
          'Why did a failed 1215 peace treaty crammed onto one sheepskin sheet survive as a global symbol of law?',
        hypotheses: [
          {
            id: 'a',
            text: 'It granted instant voting rights to every peasant inside England',
            isMatch: false,
            note: 'Most clauses protected wealthy barons, widows, and church lands—not villeins.',
          },
          {
            id: 'b',
            text: 'Re-issues cemented the rule that kings obeyed the law',
            isMatch: true,
            note: 'Spot on — William Marshal’s 1216 re-issue turned a truce into lasting principle.',
          },
          {
            id: 'c',
            text: 'King John happily obeyed every single promise until his death',
            isMatch: false,
            note: 'Pope Innocent III annulled it swiftly, triggering the First Barons’ War.',
          },
        ],
        placard:
          'Penned in unbroken Latin lines on sheepskin vellum, Magna Carta (1215) failed to stop civil war—yet re-issues under Henry III cemented its core pledge that no ruler stands above lawful judgement.',
        revealHeading: 'What Modern Posters Miss',
        revealsWhatChroniclesMiss:
          'No grand numbered manifesto—just dense, urgent parchment hammered out in crisis.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Mostly served free elites in 1215 rather than unfree peasants working manors.',
        whyItMatters:
          'Unifies Richard’s costs, John’s clashes, and England’s lasting constitutional turning point.',
      },
    ],
  },

  maos_china: {
    unitId: 'maos_china',
    title: 'Mao’s China, 1945–76',
    era: '1945–1976',
    keyStage: 'GCSE',
    curatorDebate: {
      title: 'Settle the Historians’ Debate: Revolution of Progress or Disaster?',
      prompt:
        'Using six everyday objects from lotus shoes to barefoot doctor manuals, weigh social gains against famine, terror, and lost youth.',
      writtenRecordsTerm: 'Party directives',
      claimA: {
        label: 'Claim A · Liberation & Welfare',
        text: 'Outlawing foot-binding and training a million rural barefoot doctors expanded rights, literacy, and basic healthcare for hundreds of millions.',
      },
      claimB: {
        label: 'Claim B · Control & Suffering',
        text: 'Four Pests posters, mandatory Mao badges, and sent-down youth certificates show relentless campaigns bringing famine, fear, and broken schooling.',
      },
      synthesis:
        'Mao’s China transformed daily life more deeply than almost any regime in history—pairing real gains in women’s status and village health with devastating ideological disasters.',
    },
    exhibits: [
      {
        id: 'mc_01',
        tier: 1,
        lessonIndex: 13,
        name: 'Embroidered Silk Lotus Shoes',
        date: 'Late 19th–early 20th c.',
        lessonLink: 'KT 4.2 · Family Life & the Role of Women, 1949–76',
        accreditationCue: 'Complete KT 4.2 Quick Recall (60%+) or Quiz',
        image: 'images/maos_china/l14_b1_bound_feet_shoes.jpg',
        archive: 'Historical Textile Collection',
        mysteryClues: [
          { label: 'Length', value: 'Tiny curved silk soles roughly 12 cm long' },
          { label: 'Pattern', value: 'Vivid embroidered flowers hiding broken arch bones' },
          { label: 'Law', value: 'Targeted by Mao’s 1950 Marriage Law reforms' },
        ],
        mysteryPrompt:
          'Why did Mao’s new government ban the custom behind these tiny shoes immediately after taking power in 1949?',
        hypotheses: [
          {
            id: 'a',
            text: 'Traditional village tailors refused to make silk clothes for Shanghai',
            isMatch: false,
            note: 'The Party banned foot-binding itself to free women as equal workers and citizens.',
          },
          {
            id: 'b',
            text: 'To end clan oppression and bring women into work',
            isMatch: true,
            note: 'Correct — Mao famously declared women held up half the sky in the new Republic.',
          },
          {
            id: 'c',
            text: 'Because foreign diplomats taxed every pair of embroidered shoes sold',
            isMatch: false,
            note: 'No foreign tax caused the ban; the 1950 Marriage Law ended domestic subjugation.',
          },
        ],
        placard:
          'Shaped for bound feet, lotus shoes symbolised old patriarchal control challenged by the 1950 Marriage Law—bringing real legal rights alongside ongoing rural resistance.',
        revealHeading: 'What GDP Figures Miss',
        revealsWhatChroniclesMiss:
          'Shows revolution reached directly inside family homes and women’s daily bodies.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Banning old customs didn’t instantly erase the “double burden” of farm and housework.',
        whyItMatters:
          'Anchors KT 4.2’s social revolution and its uneven reality in villages.',
      },
      {
        id: 'mc_02',
        tier: 2,
        lessonIndex: 7,
        name: 'Four Pests Sparrow Poster (1958)',
        date: '1958',
        lessonLink: 'KT 2.4 · Economic Reform Under Liu & Deng, 1962–65',
        accreditationCue: 'Complete KT 2.4 Quick Recall (60%+) or Quiz',
        image: 'images/maos_china/l07_s3_four_pests_sparrow_poster.jpg',
        archive: 'Chinese Propaganda Poster Archive',
        mysteryClues: [
          { label: 'Targets', value: 'Rats, flies, mosquitoes, and brown sparrows' },
          { label: 'Action', value: 'Villagers banged pots keeping birds flying until collapse' },
          { label: 'Result', value: 'Crop-eating locusts surged across communal farms' },
        ],
        mysteryPrompt:
          'How did wiping out harmless sparrows help trigger disaster during the Great Leap Forward?',
        hypotheses: [
          {
            id: 'a',
            text: 'Foreign trade ships refused to purchase grain near quiet villages',
            isMatch: false,
            note: 'The catastrophe sprang from ecological collapse inside China’s own fields.',
          },
          {
            id: 'b',
            text: 'Steel furnaces used sparrow feathers as fuel inside backyard pits',
            isMatch: false,
            note: 'Backyard furnaces melted scrap metal and trees, not dead songbirds.',
          },
          {
            id: 'c',
            text: 'Locusts multiplied unchecked and ruined scarce harvests',
            isMatch: true,
            note: 'Spot on — silencing scientists let bad slogans worsen the Great Famine.',
          },
        ],
        placard:
          'Part of the 1958 Great Leap Forward, this Four Pests poster turned science into slogan—killing grain-protecting sparrows and feeding locust plagues during the Great Famine.',
        revealHeading: 'What Harvest Quotas Miss',
        revealsWhatChroniclesMiss:
          'Reveals how blind enthusiasm and fear of speaking out drove catastrophic policies.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'One pest poster omits grain requisitions, bad weather, and backyard steel waste.',
        whyItMatters:
          'Captures the human and ecological cost of the Great Leap Forward.',
      },
      {
        id: 'mc_03',
        tier: 3,
        lessonIndex: 10,
        name: 'Sent-Down Youth Glorious Certificate',
        date: 'c. 1968–70',
        lessonLink: 'KT 3.3 · Effects of the Cultural Revolution, 1966–71',
        accreditationCue: 'Complete KT 3.3 Quick Recall (60%+) or Quiz',
        image: 'images/maos_china/l12_s1_down_to_countryside_cert.jpg',
        archive: 'Cultural Revolution Archival Collection',
        mysteryClues: [
          { label: 'Fabric', value: 'Framed crimson-and-gold silk banner with star emblem' },
          { label: 'Route', value: 'City student sent from Hangzhou to rural Heilongjiang' },
          { label: 'Scale', value: 'Roughly 17 million urban youths relocated nationwide' },
        ],
        mysteryPrompt:
          'Why did Mao praise city teenagers as heroes when ordering them away to remote farms?',
        hypotheses: [
          {
            id: 'a',
            text: 'To end Red Guard violence and clear jobless youths from cities',
            isMatch: true,
            note: 'Correct — glorious certificates masked a strict order restoring urban calm.',
          },
          {
            id: 'b',
            text: 'To train young diplomats for talks with President Nixon in 1972',
            isMatch: false,
            note: 'Sent-down youths dug fields and hauled manure, not foreign diplomacy.',
          },
          {
            id: 'c',
            text: 'Because city high schools had run out of qualified Chinese teachers',
            isMatch: false,
            note: 'Schools closed due to Cultural Revolution purges, not natural teacher shortages.',
          },
        ],
        placard:
          'Awarded to urban families during “Down to the Countryside”, this silk certificate dressed forced relocation to Heilongjiang as revolutionary pride—breaking Red Guard chaos.',
        revealHeading: 'What Official Praise Misses',
        revealsWhatChroniclesMiss:
          'Behind celebratory gold cloth sat torn families and a lost generation’s schooling.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Cannot tell whether this specific Hangzhou youth volunteered or felt pressured to go.',
        whyItMatters:
          'Explains how Mao ended urban anarchy without admitting defeat.',
      },
      {
        id: 'mc_04',
        tier: 4,
        lessonIndex: 15,
        name: 'Quotations from Chairman Mao (Display Set)',
        date: '1966–70',
        lessonLink: 'KT 4.4 · Cultural Change, Art & Attacks on Religion, 1949–76',
        accreditationCue: 'Complete KT 4.4 Quick Recall (60%+) or Quiz',
        image: 'images/maos_china/l13_banner_little_red_book.jpg',
        archive: 'Foreign Languages Press Archive, Beijing',
        mysteryClues: [
          { label: 'Binding', value: 'Pocket-sized wipe-clean red vinyl covers' },
          { label: 'Languages', value: 'English, French, Spanish, and Russian editions' },
          { label: 'Origin', value: 'Compiled by Lin Biao for the PLA in 1964' },
        ],
        mysteryPrompt:
          'Why were billions of Little Red Books printed tiny enough to fit inside a trouser pocket?',
        hypotheses: [
          {
            id: 'a',
            text: 'So every citizen carried and waved Mao’s words daily',
            isMatch: true,
            note: 'Spot on — pocket vinyl turned politics into a constant public loyalty ritual.',
          },
          {
            id: 'b',
            text: 'Paper rationing stopped Beijing factories printing full-sized novels',
            isMatch: false,
            note: 'China redirected vast paper stocks precisely to flood out billions of copies.',
          },
          {
            id: 'c',
            text: 'To keep foreign tourists from spotting slogans during city parades',
            isMatch: false,
            note: 'Bright red covers and foreign translations actively broadcast Maoism worldwide.',
          },
        ],
        placard:
          'Printed in dozens of languages inside pocket vinyl covers, Quotations from Chairman Mao became the defining icon of the Cult of Mao across China and beyond.',
        revealHeading: 'What Laws Miss',
        revealsWhatChroniclesMiss:
          'Shows propaganda worked through small everyday habits, not just prison camps.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Mass printing numbers don’t measure how many readers held private doubts.',
        whyItMatters:
          'Defines thought control and global export of Maoist ideology.',
      },
      {
        id: 'mc_05',
        tier: 5,
        lessonIndex: 9,
        name: 'Chairman Mao Enamel Lapel Badges',
        date: 'c. 1966–69',
        lessonLink: 'KT 3.2 · The Red Guards & Red Terror, 1966–67',
        accreditationCue: 'Complete KT 3.2 Quick Recall (60%+) or Quiz',
        image: 'images/maos_china/l13_s1_mao_badges_collection.jpg',
        archive: 'Historical Ephemera Collection',
        mysteryClues: [
          { label: 'Materials', value: 'Aluminium, enamel, porcelain, and plastic pins' },
          { label: 'Motifs', value: 'Sunbursts, red stars, and Tiananmen Gate portraits' },
          { label: 'Volume', value: 'Estimated 2–5 billion badges manufactured' },
        ],
        mysteryPrompt:
          'Why did Mao finally order factories to slow down production of his own lapel badges in 1969?',
        hypotheses: [
          {
            id: 'a',
            text: 'Students stopped wearing badges once universities reopened fully',
            isMatch: false,
            note: 'Most universities stayed closed until the early 1970s; loyalty wear stayed mandatory.',
          },
          {
            id: 'b',
            text: 'So much aluminium went into pins that planes ran short',
            isMatch: true,
            note: 'Correct — Mao famously complained he wanted his aeroplanes back from badge makers.',
          },
          {
            id: 'c',
            text: 'The Soviet Union banned red star pins inside border towns',
            isMatch: false,
            note: 'China broke sharply from Moscow years before 1969 badge production peaked.',
          },
        ],
        placard:
          'Pinned over the heart across schools and factories, billions of Mao badges signalled safety and loyalty—devouring so much scrap aluminium that military output suffered.',
        revealHeading: 'What Speeches Miss',
        revealsWhatChroniclesMiss:
          'Illustrates the intense competitive devotion driving Cultural Revolution street life.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A shiny collection hides whether wearers felt genuine devotion or quiet self-defence.',
        whyItMatters:
          'Links personality cult directly to daily survival and industrial waste.',
      },
      {
        id: 'mc_06',
        tier: 6,
        isSynthesisExhibit: true,
        lessonIndex: 14,
        name: 'A Barefoot Doctor’s Manual (Cover)',
        date: 'c. 1970',
        lessonLink: 'KT 4.3 · Education & Health Under Mao, 1949–76',
        accreditationCue: 'Complete KT 4.3 Quick Recall (60%+) or Quiz',
        image: 'images/maos_china/l15_b4_barefoot_doctor_manual.jpg',
        archive: 'People’s Medical Publishing Archive',
        mysteryClues: [
          { label: 'Audience', value: 'Plain-language guide for briefly trained farm medics' },
          { label: 'Methods', value: 'Combines vaccines, hygiene, first aid, and herbs' },
          { label: 'Impact', value: 'Over one million medics serving poor rural communes' },
        ],
        mysteryPrompt:
          'How did briefly trained farm medics using this book transform rural health across Mao’s China?',
        hypotheses: [
          {
            id: 'a',
            text: 'They imported luxury hospital beds directly from Western Europe',
            isMatch: false,
            note: 'Barefoot doctors succeeded via cheap village prevention, never costly imports.',
          },
          {
            id: 'b',
            text: 'They replaced every doctor inside Beijing’s main city clinics',
            isMatch: false,
            note: 'City hospitals stayed open alongside rural clinics, though purges hurt specialists.',
          },
          {
            id: 'c',
            text: 'Simple vaccines and clean water cut epidemics rapidly',
            isMatch: true,
            note: 'Spot on — mass prevention helped lift life expectancy sharply despite purged colleges.',
          },
        ],
        placard:
          'Packing vaccinations, hygiene, and herbal care into plain Chinese, A Barefoot Doctor’s Manual powered a rural health leap—even while purged universities crippled specialist care.',
        revealHeading: 'What Disaster Accounts Miss',
        revealsWhatChroniclesMiss:
          'Explains why many older Chinese citizens remember real health and literacy gains too.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A proud handbook hides deadly rural shortages for complex surgery or cancer care.',
        whyItMatters:
          'Synthesises both Mao’s real social achievements and severe ideological limits.',
      },
    ],
  },

  aqa_conflict_interwar: {
    unitId: 'aqa_conflict_interwar',
    title: 'Conflict & Tension: Interwar Years, 1918–39',
    era: '1918–1939',
    keyStage: 'GCSE',
    curatorDebate: {
      title: 'Settle the Historians’ Debate: Why Did Peace Collapse by September 1939?',
      prompt:
        'Using six documents from Versailles to the Secret Protocol, decide whether flawed peace treaties, weak diplomacy, or Hitler’s ambition made war inevitable.',
      writtenRecordsTerm: 'diplomatic papers',
      claimA: {
        label: 'Claim A · Flawed Treaties & Weak Peacekeepers',
        text: 'Versailles left raw resentment and the League lacked teeth—leaving Britain and France scrambling into appeasement by 1938.',
      },
      claimB: {
        label: 'Claim B · Ruthless Dictatorship & Double-Dealing',
        text: 'Rigged Anschluss ballots and the cynical August 1939 Secret Protocol prove Hitler deliberately drove Europe straight toward conquest.',
      },
      synthesis:
        'No single paper lit the fuse: Nansen Passports proved Geneva could succeed when powers cooperated, yet Versailles grievances, timid appeasement, and Hitler’s ruthless deals collided in 1939.',
    },
    exhibits: [
      {
        id: 'aqi_01',
        tier: 1,
        lessonIndex: 1,
        name: 'Treaty of Versailles Official Cover (1919)',
        date: '28 June 1919',
        lessonLink: 'KT 1.2 · Treaty of Versailles: Terms & Reactions',
        accreditationCue: 'Complete KT 1.2 Quick Recall (60%+) or Quiz',
        image: 'images/aqa_conflict_interwar/l02_b1_versailles_treaty_cover_1919.jpg',
        archive: 'His Majesty’s Stationery Office, London',
        mysteryClues: [
          { label: 'Publisher', value: 'British HMSO official London treaty edition' },
          { label: 'Key Clause', value: 'Article 231 placing war guilt solely on Germany' },
          { label: 'Exclusion', value: 'Germany barred from negotiating final terms' },
        ],
        mysteryPrompt:
          'Why did Germans fiercely brand this formal 1919 peace treaty a “diktat”?',
        hypotheses: [
          {
            id: 'a',
            text: 'Allied powers forced Germany to abandon all printing presses',
            isMatch: false,
            note: 'The outrage sprang from land, military, and war-guilt terms imposed unilaterally.',
          },
          {
            id: 'b',
            text: 'President Wilson personally annexed Berlin as an American state',
            isMatch: false,
            note: 'Wilson pushed self-determination and a League of Nations, not US annexation.',
          },
          {
            id: 'c',
            text: 'Germany was shut out of talks and ordered to sign',
            isMatch: true,
            note: 'Correct — facing starvation blockade, Weimar delegates had no choice but to sign.',
          },
        ],
        placard:
          'Published in London in 1919, this HMSO copy of the Treaty of Versailles carried 440 articles—leaving a compromise too harsh to heal Germany yet too mild to permanently restrain it.',
        revealHeading: 'What Maps Miss',
        revealsWhatChroniclesMiss:
          'Captures the crisp legal formality masking Europe’s rawest postwar bitterness.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'An official cover hides how fiercely the Big Three argued privately behind closed doors.',
        whyItMatters:
          'Launches KT 1’s central debate: was Versailles fair or fatally flawed?',
      },
      {
        id: 'aqi_02',
        tier: 2,
        lessonIndex: 5,
        name: 'League of Nations Nansen Passport',
        date: '1922',
        lessonLink: 'KT 2.2 · Early 1920s Successes & Commissions',
        accreditationCue: 'Complete KT 2.2 Quick Recall (60%+) or Quiz',
        image: 'images/aqa_conflict_interwar/l06_b5_nansen_passport_refugees.jpg',
        archive: 'League of Nations Archive, Geneva',
        mysteryClues: [
          { label: 'Stamp', value: 'Circular Geneva League of Nations refugee seal' },
          { label: 'Creator', value: 'Norwegian explorer Fridtjof Nansen (1922)' },
          { label: 'Reach', value: 'Recognised by over fifty nations worldwide' },
        ],
        mysteryPrompt:
          'Why do historians point to this humble paper folder to prove the League wasn’t a total failure?',
        hypotheses: [
          {
            id: 'a',
            text: 'It gave 450,000 stateless refugees legal right to travel',
            isMatch: true,
            note: 'Spot on — humanitarian commissions succeeded quietly where great-power armies failed.',
          },
          {
            id: 'b',
            text: 'It let League soldiers arrest Mussolini during the Corfu crisis',
            isMatch: false,
            note: 'The League lacked a standing army and backed down to Mussolini at Corfu.',
          },
          {
            id: 'c',
            text: 'It cancelled all German reparations payments after 1923',
            isMatch: false,
            note: 'Reparations were eased by US-backed Dawes and Young Plans, not Nansen papers.',
          },
        ],
        placard:
          'Stamped under Fridtjof Nansen’s Refugee Commission, Nansen Passports let roughly 450,000 displaced people cross borders legally—proving Geneva excelled at humanitarian cooperation.',
        revealHeading: 'What Cartoons Miss',
        revealsWhatChroniclesMiss:
          'Balances punching-bag mockery of Geneva against life-saving everyday work.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Refugee passports couldn’t stop dictators invading Manchuria or Abyssinia later.',
        whyItMatters:
          'Provides balanced evaluation for League of Nations 16-mark essays.',
      },
      {
        id: 'aqi_03',
        tier: 3,
        lessonIndex: 8,
        name: 'Saar Plebiscite 5-Franc Stamp (1935)',
        date: 'January 1935',
        lessonLink: 'KT 3.1 · Hitler’s Aims, Rearmament & Rhineland',
        accreditationCue: 'Complete KT 3.1 Quick Recall (60%+) or Quiz',
        image: 'images/aqa_conflict_interwar/q09_saar_plebiscite_stamp_1935.jpg',
        archive: 'European Philatelic Archive',
        mysteryClues: [
          { label: 'Overprint', value: 'Black legend: “Volksabstimmung 1935”' },
          { label: 'Currency', value: 'Stamped over French-era 5-franc Saar value' },
          { label: 'Result', value: 'Over 90% voted to rejoin Nazi Germany' },
        ],
        mysteryPrompt:
          'Why did the 1935 Saar vote boost Hitler massively without breaking a single Versailles clause?',
        hypotheses: [
          {
            id: 'a',
            text: 'France quietly swapped the Saar for Britain’s African colonies',
            isMatch: false,
            note: 'Versailles itself promised residents a League-supervised vote after fifteen years.',
          },
          {
            id: 'b',
            text: 'Versailles allowed the vote, handing Hitler coal legally',
            isMatch: true,
            note: 'Correct — legal victory fuelled confidence right before open rearmament.',
          },
          {
            id: 'c',
            text: 'Soviet tanks blocked French miners from casting ballots',
            isMatch: false,
            note: 'Neutral international troops oversaw a peaceful, lawful 1935 plebiscite.',
          },
        ],
        placard:
          'Overprinted for January 1935, this 5-franc stamp marks over ninety percent of Saar voters choosing Hitler’s Germany—handing Berlin coal, pride, and momentum legally.',
        revealHeading: 'What Battles Miss',
        revealsWhatChroniclesMiss:
          'Shows Hitler’s earliest triumph happened peacefully inside treaty rules.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A celebratory stamp hides anti-Nazi Saar residents fleeing across the French border.',
        whyItMatters:
          'Marks the first domino falling before 1935 rearmament and 1936 Rhineland.',
      },
      {
        id: 'aqi_04',
        tier: 4,
        lessonIndex: 10,
        name: 'Rigged Anschluss Ballot Paper (1938)',
        date: '10 April 1938',
        lessonLink: 'KT 3.3 · Appeasement & the Munich Agreement',
        accreditationCue: 'Complete KT 3.3 Quick Recall (60%+) or Quiz',
        image: 'images/aqa_conflict_interwar/l10_src_c_anschluss_ballot_1938.jpg',
        archive: 'Austrian Federal Archive',
        mysteryClues: [
          { label: 'Giant Circle', value: 'Huge centred “Ja” approving union and Hitler' },
          { label: 'Tiny Circle', value: 'Shrunken off-centre “Nein” shoved to the edge' },
          { label: 'Outcome', value: 'Official staged claim of 99.7% approval' },
        ],
        mysteryPrompt:
          'What does the lopsided circle layout prove about Hitler’s 1938 Austrian plebiscite?',
        hypotheses: [
          {
            id: 'a',
            text: 'Printers ran out of ink halfway through printing Austrian ballots',
            isMatch: false,
            note: 'The skewed circles deliberately intimidated voters beside watching SA guards.',
          },
          {
            id: 'b',
            text: 'Intimidation and biased design rigged a forced result',
            isMatch: true,
            note: 'Spot on — open polling and skewed print turned democracy into theatre.',
          },
          {
            id: 'c',
            text: 'League officials designed the paper to stop Austrian union',
            isMatch: false,
            note: 'Nazi authorities printed it themselves after German troops already occupied Austria.',
          },
        ],
        placard:
          'Pairing a gigantic “Ja” against a tiny “Nein” while brownshirts watched polling stations, this April 1938 ballot delivered Hitler a staged 99.7% stamp for illegal union with Austria.',
        revealHeading: 'What Vote Totals Miss',
        revealsWhatChroniclesMiss:
          'Exposes immediately why “99.7%” meant fear and manipulation, not free consent.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A rigged ballot cannot distinguish genuine Nazi supporters from terrified voters.',
        whyItMatters:
          'Connects Anschluss directly to Nazi propaganda and Czechoslovakia’s encirclement.',
      },
      {
        id: 'aqi_05',
        tier: 5,
        lessonIndex: 9,
        name: 'Daily Mirror: “Flying to See Hitler”',
        date: '15 September 1938',
        lessonLink: 'KT 3.2 · Anschluss & Sudetenland Crisis (1938)',
        accreditationCue: 'Complete KT 3.2 Quick Recall (60%+) or Quiz',
        image: 'images/aqa_conflict_interwar/cinema/l11_daily_mirror_chamberlain_1938.jpg',
        archive: 'British Newspaper Archive',
        mysteryClues: [
          { label: 'Date', value: '15 September 1938 — peak Sudetenland crisis' },
          { label: 'Novelty', value: 'First flight of a sitting British PM abroad' },
          { label: 'Mood', value: 'Widespread relief at avoiding immediate bombing' },
        ],
        mysteryPrompt:
          'Why did millions of ordinary Britons initially cheer Chamberlain’s flight to Hitler?',
        hypotheses: [
          {
            id: 'a',
            text: 'Parliament had secretly allied Britain with Germany against Russia',
            isMatch: false,
            note: 'Chamberlain sought to prevent war, never to forge a military pact with Berlin.',
          },
          {
            id: 'b',
            text: 'Churchill urged Chamberlain to fly and sign Munich fast',
            isMatch: false,
            note: 'Churchill bitterly condemned Munich as a total, unmitigated defeat.',
          },
          {
            id: 'c',
            text: 'Fresh memories of 1914–18 made Britons crave peace',
            isMatch: true,
            note: 'Correct — dread of aerial bombing drove massive initial backing for appeasement.',
          },
        ],
        placard:
          'Splashed across Britain on 15 September 1938, this front page captured electric hope as Neville Chamberlain flew to Berchtesgaden—just two weeks before Munich betrayed Czechoslovakia.',
        revealHeading: 'What Hindsight Misses',
        revealsWhatChroniclesMiss:
          'Reminds students how popular appeasement felt before Prague shattered the illusion.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'One cheerful tabloid hides angry Czech voices shut completely outside the room.',
        whyItMatters:
          'Humanises the tough 1938 dilemma behind Munich and rearmament.',
      },
      {
        id: 'aqi_06',
        tier: 6,
        isSynthesisExhibit: true,
        lessonIndex: 11,
        name: 'Nazi–Soviet Secret Protocol (1939)',
        date: '23 August 1939',
        lessonLink: 'KT 3.4 · The Road to War & Nazi–Soviet Pact',
        accreditationCue: 'Complete KT 3.4 Quick Recall (60%+) or Quiz',
        image: 'images/aqa_conflict_interwar/cinema/l12_secret_protocol_poland_1939.jpg',
        archive: 'German Foreign Office Archive',
        mysteryClues: [
          { label: 'Signatories', value: 'Joachim von Ribbentrop and Vyacheslav Molotov' },
          { label: 'Deal', value: 'Secretly split Poland and Baltic states into zones' },
          { label: 'Timing', value: 'Nine days before Hitler’s tanks entered Poland' },
        ],
        mysteryPrompt:
          'Why did bitter enemies Nazi Germany and Soviet Russia sign this secret deal in August 1939?',
        hypotheses: [
          {
            id: 'a',
            text: 'Hitler dodged two fronts while Stalin bought time to rearm',
            isMatch: true,
            note: 'Spot on — ruthless self-interest unleashed World War II nine days later.',
          },
          {
            id: 'b',
            text: 'Both nations promised to join the League of Nations together',
            isMatch: false,
            note: 'Germany quit in 1933 and Moscow was soon expelled for attacking Finland.',
          },
          {
            id: 'c',
            text: 'Britain asked Stalin to guard Poland’s eastern border peacefully',
            isMatch: false,
            note: 'Anglo-French talks with Stalin stalled in mutual distrust right before this pact.',
          },
        ],
        placard:
          'Initialled by Ribbentrop and Molotov on 23 August 1939, this hidden protocol carved Poland apart—freeing Hitler to attack nine days later without fearing the Red Army.',
        revealHeading: 'What Public Treaties Miss',
        revealsWhatChroniclesMiss:
          'Exposes the cynical secret bargain hidden beneath friendly “non-aggression” headlines.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'One typed page doesn’t reveal when Hitler secretly planned to break it in 1941.',
        whyItMatters:
          'Synthesises Versailles failure, appeasement limits, and the outbreak of WWII.',
      },
    ],
  },

  aqa_conflict_asia: {
    unitId: 'aqa_conflict_asia',
    title: 'Conflict & Tension in Asia, 1950–75',
    era: '1950–1975',
    keyStage: 'GCSE',
    curatorDebate: {
      title: 'Settle the Historians’ Debate: Why Couldn’t America Win in Vietnam?',
      prompt:
        'Using six Korean and Vietnam objects from armistice signatures to Pentagon Papers, weigh guerrilla willpower against home-front collapse.',
      writtenRecordsTerm: 'military briefings',
      claimA: {
        label: 'Claim A · Guerrilla Skill & Supply Lines',
        text: 'Hidden Cu Chi tunnels and bicycles along the Ho Chi Minh Trail defeated helicopters, jets, and massive bombing through sheer endurance.',
      },
      claimB: {
        label: 'Claim B · Home-Front Trust Collapse',
        text: 'Televised draft lotteries, student strikes, and leaked Pentagon files shattered public support faster than enemy rifles could break armies.',
      },
      synthesis:
        'No superpower bomb beat Vietnamese resolve on the ground or restored broken trust at home—Korea ended in stalemate, and Vietnam ended in withdrawal.',
    },
    exhibits: [
      {
        id: 'aca_01',
        tier: 1,
        lessonIndex: 2,
        name: 'Korean War Armistice Page (1953)',
        date: '27 July 1953',
        lessonLink: 'KT 1.3 · China Enters & MacArthur’s Dismissal',
        accreditationCue: 'Complete KT 1.3 Quick Recall (60%+) or Quiz',
        image: 'images/aqa_conflict_asia/l04_banner_panmunjom_armistice_1953.jpg',
        archive: 'National Archives & UN Record',
        mysteryClues: [
          { label: 'Scripts', value: 'Chinese, Korean, and English signed side by side' },
          { label: 'Signers', value: 'Kim Il Sung, Peng Dehuai, and Mark W. Clark' },
          { label: 'Border', value: 'Froze split peninsula near the 38th parallel' },
        ],
        mysteryPrompt:
          'Why did the 1953 Korean Armistice halt shooting without ever establishing permanent peace?',
        hypotheses: [
          {
            id: 'a',
            text: 'It signed a temporary ceasefire leaving Korea divided',
            isMatch: true,
            note: 'Correct — the DMZ remains one of the world’s most heavily armed borders today.',
          },
          {
            id: 'b',
            text: 'It united both Koreas under a single UN Parliament in Seoul',
            isMatch: false,
            note: 'Neither side achieved unification; the peninsula stayed bitterly split in two.',
          },
          {
            id: 'c',
            text: 'China withdrew every promise to recognise North Korea’s government',
            isMatch: false,
            note: 'Chinese commander Peng Dehuai signed directly alongside North Korea’s Kim Il Sung.',
          },
        ],
        placard:
          'Signed at Panmunjom on 27 July 1953, this trilingual armistice paused three bloody years of fighting near the 38th parallel—freezing Korea without a final peace treaty.',
        revealHeading: 'What Containment Charts Miss',
        revealsWhatChroniclesMiss:
          'Shows Cold War “victories” often ended in fragile armed standoffs, not clean endings.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Formal ink signatures mask roughly three million dead soldiers and devastated civilians.',
        whyItMatters:
          'Sets the US containment template applied directly inside Vietnam next.',
      },
      {
        id: 'aca_02',
        tier: 2,
        lessonIndex: 6,
        name: 'Ho Chi Minh Trail Supply Bicycles',
        date: 'c. 1966',
        lessonLink: 'KT 2.3 · Guerrilla Warfare vs US High-Tech Tactics',
        accreditationCue: 'Complete KT 2.3 Quick Recall (60%+) or Quiz',
        image: 'images/aqa_conflict_asia/l07_b2_ho_chi_minh_trail_bicycles.jpg',
        archive: 'Wartime Archival Photograph',
        mysteryClues: [
          { label: 'Cargo', value: 'Wooden crates and sacks weighing up to 200 kg' },
          { label: 'Advantage', value: 'Zero petrol, tiny footprints, hidden under jungle' },
          { label: 'Repair', value: 'Bombed tracks cleared rapidly by tireless crews' },
        ],
        mysteryPrompt:
          'Why couldn’t US bombing cut North Vietnamese supply lines along the Ho Chi Minh Trail?',
        hypotheses: [
          {
            id: 'a',
            text: 'The Soviet Navy shipped tanks directly into Saigon’s main dock',
            isMatch: false,
            note: 'South Vietnam’s ports were tightly controlled by American and ARVN forces.',
          },
          {
            id: 'b',
            text: 'President Johnson banned aircraft from bombing outside Hanoi',
            isMatch: false,
            note: 'US jets dropped more bombs along the Trail corridor than in all of World War II.',
          },
          {
            id: 'c',
            text: 'Simple bikes dodged raids and carried supplies on foot',
            isMatch: true,
            note: 'Spot on — low-tech persistence beat high-tech jets costing millions each.',
          },
        ],
        placard:
          'Pushing reinforced bicycles stacked high beneath forest canopy, Vietnamese porters kept ammo and rice moving south despite relentless US air strikes across Laos and Cambodia.',
        revealHeading: 'What Bombing Tallies Miss',
        revealsWhatChroniclesMiss:
          'Explains why massive US tonnage failed to break determined local logistics.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A tough daytime photo hides disease, starvation, and heavy losses under B-52 raids.',
        whyItMatters:
          'Core evidence for why guerrilla willpower outweighed US technology.',
      },
      {
        id: 'aca_03',
        tier: 3,
        lessonIndex: 4,
        name: 'US “Tunnel Rat” at Cu Chi (1967)',
        date: '1967',
        lessonLink: 'KT 2.1 · Dien Bien Phu, Geneva & Diem',
        accreditationCue: 'Complete KT 2.1 Quick Recall (60%+) or Quiz',
        image: 'images/aqa_conflict_asia/l07_b1_cu_chi_tunnel_1967.jpg',
        archive: 'U.S. National Archives',
        mysteryClues: [
          { label: 'Gear', value: 'Soldier stripped to pistol and angled torch only' },
          { label: 'Terrain', value: 'Narrow clay trapdoor opening deep underground' },
          { label: 'Network', value: 'Multi-level Vietcong clinics, stores, and bunkers' },
        ],
        mysteryPrompt:
          'Why did hidden tunnel complexes like Cu Chi frustrate America’s huge technological advantage?',
        hypotheses: [
          {
            id: 'a',
            text: 'Local tunnels stopped US helicopters moving soldiers around',
            isMatch: false,
            note: 'Helicopters flew freely overhead, yet could never spot fighters buried under clay.',
          },
          {
            id: 'b',
            text: 'Fighters vanished underground safe from heavy firepower',
            isMatch: true,
            note: 'Correct — traps and local knowledge turned America’s giant army blind.',
          },
          {
            id: 'c',
            text: 'Cu Chi held concrete shelters built by French kings in 1800',
            isMatch: false,
            note: 'Villagers and guerrillas dug Cu Chi by hand starting against France in the 1940s.',
          },
        ],
        placard:
          'Crouching with only torch and pistol in 1967, this US soldier faced Cu Chi’s hidden multi-level clay tunnels—letting Vietcong ambush, vanish, and outlast heavy firepower.',
        revealHeading: 'What Force Numbers Miss',
        revealsWhatChroniclesMiss:
          'Shows psychological terror of invisible warfare pushing harsher US village raids.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Focuses solely on American discomfort, not brutal subterranean life for Vietnamese.',
        whyItMatters:
          'Highlights the mismatch between conventional army training and guerrilla war.',
      },
      {
        id: 'aca_04',
        tier: 4,
        lessonIndex: 8,
        name: 'Televised Vietnam Draft Lottery (1969)',
        date: '1 December 1969',
        lessonLink: 'KT 3.1 · Nixon, Vietnamisation & Cambodia',
        accreditationCue: 'Complete KT 3.1 Quick Recall (60%+) or Quiz',
        image: 'images/aqa_conflict_asia/l10_s1_draft_lottery_1969.jpg',
        archive: 'U.S. Selective Service Archive',
        mysteryClues: [
          { label: 'Jar', value: 'Glass cylinder packed with 366 birthday capsules' },
          { label: 'Format', value: 'Broadcast live into millions of US living rooms' },
          { label: 'Trigger', value: 'Outrage over unfair class and racial call-ups' },
        ],
        mysteryPrompt:
          'Why did President Nixon introduce a live televised birthday lottery in December 1969?',
        hypotheses: [
          {
            id: 'a',
            text: 'To double army numbers for an invasion of mainland China',
            isMatch: false,
            note: 'Nixon was beginning Vietnamisation troop withdrawals, not invading China.',
          },
          {
            id: 'b',
            text: 'To answer anger over rich students dodging unfair drafts',
            isMatch: true,
            note: 'Spot on — randomness aimed to look fair, yet televised fear deepened protest.',
          },
          {
            id: 'c',
            text: 'To let Congress cancel all student campus protests legally',
            isMatch: false,
            note: 'Campus protests actually peaked months later during May 1970 Kent State unrest.',
          },
        ],
        placard:
          'Drawing 366 birthdays live on television on 1 December 1969, the draft lottery tried to calm anger over unequal conscription—yet brought war dread straight into family kitchens.',
        revealHeading: 'What Troop Tables Miss',
        revealsWhatChroniclesMiss:
          'Shows how Vietnam’s “living-room war” turned foreign policy into personal panic.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A calm suit-and-tie room doesn’t show roaring college protests outside.',
        whyItMatters:
          'Links civil rights draft critique directly to fading US home-front support.',
      },
      {
        id: 'aca_05',
        tier: 5,
        lessonIndex: 11,
        name: 'May 4th Student Strike Poster (1970)',
        date: 'May 1970',
        lessonLink: 'KT 3.4 · Why the USA Failed in Vietnam',
        accreditationCue: 'Complete KT 3.4 Quick Recall (60%+) or Quiz',
        image: 'images/aqa_conflict_asia/l10_s3_may4_student_strike_poster_1970.jpg',
        archive: 'U.S. National Archives',
        mysteryClues: [
          { label: 'Graphic', value: 'Four raised fists in varied skin tones' },
          { label: 'Slogan', value: '“Dare to Struggle, Dare to Win! Strike May 4th”' },
          { label: 'Moment', value: 'Same day Guardsmen killed four at Kent State' },
        ],
        mysteryPrompt:
          'What shocking White House announcement sparked nationwide student strikes in spring 1970?',
        hypotheses: [
          {
            id: 'a',
            text: 'US troops invaded Cambodia, widening the promised exit',
            isMatch: true,
            note: 'Correct — expanding into Cambodia ignited strikes and deadly Kent State gunfire.',
          },
          {
            id: 'b',
            text: 'Nixon signed peace in Paris ending all bombing instantly',
            isMatch: false,
            note: 'The Paris Peace Accords weren’t signed until nearly three years later in 1973.',
          },
          {
            id: 'c',
            text: 'Congress outlawed rock concerts on every university campus',
            isMatch: false,
            note: 'Protesters rallied directly against expanding war in Indochina, not music bans.',
          },
        ],
        placard:
          'Hand-printed for May 1970 protests, this multiracial strike poster echoed anger at Nixon’s Cambodia invasion—the very day four unarmed Kent State students were shot dead.',
        revealHeading: 'What Poll Numbers Miss',
        revealsWhatChroniclesMiss:
          'Captures fierce solidarity uniting campus youth and civil rights movements.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Bold poster optimism hides Nixon’s “Silent Majority” backing tough crackdowns too.',
        whyItMatters:
          'Anchors domestic backlash forcing Nixon’s political room to shrink.',
      },
      {
        id: 'aca_06',
        tier: 6,
        isSynthesisExhibit: true,
        lessonIndex: 9,
        name: 'Declassified Pentagon Papers Cover',
        date: '1971 (covering 1945–67)',
        lessonLink: 'KT 3.2 · US Media, Anti-War Movement & Kent State',
        accreditationCue: 'Complete KT 3.2 Quick Recall (60%+) or Quiz',
        image: 'images/aqa_conflict_asia/l10_b5_pentagon_papers_1971.jpg',
        archive: 'U.S. National Archives',
        mysteryClues: [
          { label: 'Stamp', value: '“TOP SECRET — SENSITIVE — SET #13”' },
          { label: 'Length', value: '7,000-page internal Defense Department history' },
          { label: 'Leaker', value: 'Daniel Ellsberg released files to press (1971)' },
        ],
        mysteryPrompt:
          'Why did leaking this dry internal report destroy trust in successive US presidents?',
        hypotheses: [
          {
            id: 'a',
            text: 'It printed exact enemy locations of every Vietcong tunnel',
            isMatch: false,
            note: 'The study chronicled political decision-making, not current tunnel battle maps.',
          },
          {
            id: 'b',
            text: 'It blamed South Korean generals for every US error in 1965',
            isMatch: false,
            note: 'It exposed American presidents misleading the American public over Vietnam.',
          },
          {
            id: 'c',
            text: 'It proved leaders secretly escalated while promising peace',
            isMatch: true,
            note: 'Spot on — the credibility gap killed domestic willingness to fund the war.',
          },
        ],
        placard:
          'Stamped “TOP SECRET — SET #13”, the leaked 1971 Pentagon Papers laid bare twenty years of official deception—wrecking White House credibility and accelerating US withdrawal.',
        revealHeading: 'What Public Speeches Miss',
        revealsWhatChroniclesMiss:
          'Proves US defeat happened inside Washington’s trust crisis as much as the jungle.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Stops in 1967, leaving out Nixon’s later Linebacker bombing and Paris talks.',
        whyItMatters:
          'Unifies Korea’s stalemate legacy, media scrutiny, and US withdrawal from Vietnam.',
      },
    ],
  },

  ocr_persian_empire: {
    unitId: 'ocr_persian_empire',
    title: 'OCR J198: The Persian Empire, 559–465 BC',
    era: '559–465 BC',
    keyStage: 'GCSE',
    curatorDebate: {
      title: 'Settle the Historians’ Debate: Benevolent Tolerators or Ruthless Conquerors?',
      prompt:
        'Using six coins, clay tablets, seals, and arrowheads, test Herodotus’s Greek stories against contemporary Persian and Babylonian archaeology.',
      writtenRecordsTerm: 'Herodotus’s Histories',
      claimA: {
        label: 'Claim A · Shrewd Imperial Toleration',
        text: 'Cyrus’s Cylinder, Lydia’s reused gold, and trilingual seals prove Achaemenid kings governed smartly by respecting local gods and trade.',
      },
      claimB: {
        label: 'Claim B · Conquest Backed by Force',
        text: 'The Nabonidus Chronicle’s bloody battles, Darius’s royal archers, and Thermopylae arrowheads show toleration always stood beside armed might.',
      },
      synthesis:
        'Checking Greek narratives against contemporary clay and metal reveals Persia ruled through carrot and stick—winning loyalty cheaply where possible, crushing defiance ruthlessly where needed.',
    },
    exhibits: [
      {
        id: 'op_01',
        tier: 1,
        lessonIndex: 0,
        name: 'Nabonidus Chronicle Clay Tablet',
        date: 'c. 539 BC',
        lessonLink: 'KT 1.1 · Rise of Cyrus & Conquest of Lydia',
        accreditationCue: 'Complete KT 1.1 Quick Recall (60%+) or Quiz',
        image: 'images/ocr_ancient/persia_nabonidus_chronicle_bm.jpg',
        archive: 'British Museum, London',
        mysteryClues: [
          { label: 'Script', value: 'Dense Babylonian cuneiform wedges on baked clay' },
          { label: 'Entry', value: 'Logs Median mutiny handing Astyages to Cyrus (550 BC)' },
          { label: 'Value', value: 'Far closer to events than Herodotus (c. 440s BC)' },
        ],
        mysteryPrompt:
          'Why do historians treat this dry broken Babylonian tablet as a crucial test of Herodotus?',
        hypotheses: [
          {
            id: 'a',
            text: 'It was carved directly by Cyrus’s Persian architects at Sardis',
            isMatch: false,
            note: 'Babylonian temple scribes kept it, not Persian builders at Sardis.',
          },
          {
            id: 'b',
            text: 'Near-contemporary dates check later mythic Greek tales',
            isMatch: true,
            note: 'Correct — it confirms Median revolt without Herodotus’s fairytale dreams.',
          },
          {
            id: 'c',
            text: 'It proves Persia never fought any battle inside Mesopotamia',
            isMatch: false,
            note: 'It explicitly mentions bloody fighting at Opis before Babylon opened its gates.',
          },
        ],
        placard:
          'Written by Babylonian scribes close to the events, the Nabonidus Chronicle cross-checks Herodotus—logging the 550 BC Median mutiny and Opis battle before Babylon fell.',
        revealHeading: 'What Greek Stories Miss',
        revealsWhatChroniclesMiss:
          'Strips away fairy-tale prophecies to reveal sober military dates and unrest.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Damaged edges leave key lines blank around whether Nabonidus was spared or killed.',
        whyItMatters:
          'Prime OCR J198 source for evaluating literary vs archaeological evidence.',
      },
      {
        id: 'op_02',
        tier: 2,
        lessonIndex: 2,
        name: 'Lydian Gold Croeseid Stater',
        date: 'c. 560–546 BC',
        lessonLink: 'KT 1.3 · Pasargadae & Death of Cyrus',
        accreditationCue: 'Complete KT 1.3 Quick Recall (60%+) or Quiz',
        image: 'images/ocr_ancient/persia_croeseid_gold_stater.jpg',
        archive: 'Staatliche Münzsammlung München',
        mysteryClues: [
          { label: 'Design', value: 'Roaring lion confronting horned bull head-to-head' },
          { label: 'Weight', value: '10.7 g gleaming pure hammered gold from Sardis' },
          { label: 'Continuity', value: 'Persia kept minting it after defeating Croesus' },
        ],
        mysteryPrompt:
          'Why did Cyrus keep stamping defeated King Croesus’s lion-and-bull gold design after 546 BC?',
        hypotheses: [
          {
            id: 'a',
            text: 'Traders trusted Lydia’s pure gold across Aegean ports',
            isMatch: true,
            note: 'Spot on — smart continuity kept Sardis’s wealth flowing smoothly into Persia.',
          },
          {
            id: 'b',
            text: 'Cyrus signed a truce letting Croesus keep ruling Sardis freely',
            isMatch: false,
            note: 'Persia absorbed Lydia completely under a satrap; Croesus lost his kingdom.',
          },
          {
            id: 'c',
            text: 'Persian smiths lacked iron hammers to carve brand-new dies',
            isMatch: false,
            note: 'Persian artisans forged masterpieces; keeping familiar gold was smart economics.',
          },
        ],
        placard:
          'Struck in pure Sardis gold, Croesus’s lion-and-bull stater pioneered royal coinage—so trusted that Cyrus kept minting it for decades after absorbing wealthy Lydia.',
        revealHeading: 'What Oracle Myths Miss',
        revealsWhatChroniclesMiss:
          'Shows Cyrus won massive financial power, not just a clever Delphi anecdote.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Pure gold cannot confirm Herodotus’s dramatic tale of Croesus surviving the pyre.',
        whyItMatters:
          'Links Persia’s westward expansion directly to Aegean gold and trade.',
      },
      {
        id: 'op_03',
        tier: 3,
        lessonIndex: 4,
        name: 'The Cyrus Cylinder (Babylon)',
        date: 'c. 539 BC',
        lessonLink: 'KT 2.2 · Cambyses II & Egyptian Culture',
        accreditationCue: 'Complete KT 2.2 Quick Recall (60%+) or Quiz',
        image: 'images/ocr_ancient/persia_cyrus_cylinder_closeup.jpg',
        archive: 'British Museum, London',
        mysteryClues: [
          { label: 'Shape', value: 'Nine-inch baked clay foundation barrel' },
          { label: 'God Named', value: 'Credited Babylon’s Marduk for picking Cyrus' },
          { label: 'Policy', value: 'Promised to return exiled gods and captives' },
        ],
        mysteryPrompt:
          'Why did Cyrus praise Babylon’s god Marduk on this buried clay barrel instead of forcing Persian worship?',
        hypotheses: [
          {
            id: 'a',
            text: 'It established modern democratic voting across every satrapy',
            isMatch: false,
            note: 'Cyrus remained an absolute Great King collecting tribute across conquered lands.',
          },
          {
            id: 'b',
            text: 'Cyrus secretly abandoned Persian traditions to serve Marduk only',
            isMatch: false,
            note: 'In each province, Cyrus spoke local religious language to secure fast loyalty.',
          },
          {
            id: 'c',
            text: 'Clever propaganda won priestly backing and calm rule',
            isMatch: true,
            note: 'Correct — toleration turned conquered cities into willing taxpayers cheaply.',
          },
        ],
        placard:
          'Buried under Babylon’s walls after 539 BC, the Cyrus Cylinder framed conquest as Marduk’s rescue—shrewd propaganda echoed in the Bible’s praise for returning Judah’s exiles.',
        revealHeading: 'What “Bloodless” Claims Miss',
        revealsWhatChroniclesMiss:
          'Cross-checked with the Nabonidus Chronicle, peaceful spin hides battle at Opis.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Calling it a “human rights charter” misreads its ancient imperial foundation purpose.',
        whyItMatters:
          'Defines Cyrus’s signature model of pragmatic religious toleration.',
      },
      {
        id: 'op_04',
        tier: 4,
        lessonIndex: 7,
        name: 'Gold Daric “Archer” Coin',
        date: 'c. 515–486 BC',
        lessonLink: 'KT 3.2 · Aegean, India, Scythia & Ionian Revolt',
        accreditationCue: 'Complete KT 3.2 Quick Recall (60%+) or Quiz',
        image: 'images/ocr_ancient/persia_gold_daric_coin.jpg',
        archive: 'Achaemenid Royal Mint / Numismatic Archive',
        mysteryClues: [
          { label: 'Figure', value: 'Crowned king kneeling with bow and spear' },
          { label: 'Purity', value: '8.4 g standardised high-purity gold coin' },
          { label: 'Nickname', value: 'Called “archers” across rival Greek cities' },
        ],
        mysteryPrompt:
          'How did standardised gold “archer” coins help Darius rule from Egypt to India?',
        hypotheses: [
          {
            id: 'a',
            text: 'Spartan kings melted them to forge heavy bronze helmets',
            isMatch: false,
            note: 'Bronze needs copper and tin; gold darics bought troops, builders, and alliances.',
          },
          {
            id: 'b',
            text: 'Every city-state banned Persian coins from Greek harbours',
            isMatch: false,
            note: 'Darics circulated eagerly throughout the Aegean as trusted international currency.',
          },
          {
            id: 'c',
            text: 'Reliable gold paid armies, roads, and Greek allies',
            isMatch: true,
            note: 'Spot on — standardised coinage glued Darius’s twenty satrapies together.',
          },
        ],
        placard:
          'Launched under Darius I, the 8.4-gram gold daric carried Persia’s crowned warrior-king from India to Greece—funding palaces, Royal Road stations, and sharp diplomacy.',
        revealHeading: 'What Battle Counts Miss',
        revealsWhatChroniclesMiss:
          'Shows Persian administration and gold often beat Greek rivals without a fight.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Elite gold coins barely touched everyday village farmers bartering grain.',
        whyItMatters:
          'Illustrates Darius’s empire-building genius beyond battlefield tales.',
      },
      {
        id: 'op_05',
        tier: 5,
        lessonIndex: 5,
        name: 'Darius I Royal Cylinder Seal',
        date: 'c. 520–500 BC',
        lessonLink: 'KT 2.3 · Cambyses’ Death & Darius’s Rise (522 BC)',
        accreditationCue: 'Complete KT 2.3 Quick Recall (60%+) or Quiz',
        image: 'images/ocr_ancient/persia_darius_cylinder_seal_bm.jpg',
        archive: 'British Museum (BM 89132)',
        mysteryClues: [
          { label: 'Scene', value: 'King firing bow from chariot at rearing lion' },
          { label: 'Symbol', value: 'Winged Ahuramazda disc hovering overhead' },
          { label: 'Scripts', value: 'Old Persian, Elamite, and Babylonian labels' },
        ],
        mysteryPrompt:
          'Why did Darius carve his name in three languages beneath Ahuramazda’s wings on one tiny seal?',
        hypotheses: [
          {
            id: 'a',
            text: 'To address diverse subjects as divinely chosen king',
            isMatch: true,
            note: 'Correct — trilingual seals proclaimed order across every imperial province.',
          },
          {
            id: 'b',
            text: 'Because Greek tutors forced him to sign letters in Attic Greek',
            isMatch: false,
            note: 'Greek isn’t present; the scripts are Old Persian, Elamite, and Babylonian.',
          },
          {
            id: 'c',
            text: 'To hide his identity while travelling secretly in Egypt',
            isMatch: false,
            note: 'The seal proudly announced Darius’s full royal title across official clay orders.',
          },
        ],
        placard:
          'Rolled onto clay orders in Old Persian, Elamite, and Babylonian, Darius’s royal seal shows him hunting a lion under Ahuramazda—projecting righteous order over chaos.',
        revealHeading: 'What Coup Rumours Miss',
        revealsWhatChroniclesMiss:
          'Reveals how fiercely Darius used sacred imagery to legitimise seizing power in 522 BC.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Staged royal virtue hides whether Darius’s “Gaumata” story covered a palace coup.',
        whyItMatters:
          'Pairs directly with the Bisitun inscription in OCR J198 KT 2.3.',
      },
      {
        id: 'op_06',
        tier: 6,
        isSynthesisExhibit: true,
        lessonIndex: 9,
        name: 'Thermopylae Excavated Arrowheads',
        date: '480 BC',
        lessonLink: 'KT 4.1 · Accession of Xerxes & Persian Army',
        accreditationCue: 'Complete KT 4.1 Quick Recall (60%+) or Quiz',
        image: 'images/ocr_ancient/persia_thermopylae_arrowheads.jpg',
        archive: 'National Archaeological Museum, Athens',
        mysteryClues: [
          { label: 'Metal', value: 'Light bronze three-bladed Persian arrowheads' },
          { label: 'Findspot', value: 'Excavated on Kolonos final-stand mound (1939)' },
          { label: 'Contrast', value: 'Far lighter than heavy Greek bronze spears' },
        ],
        mysteryPrompt:
          'What do dozens of bronze tips dug from Thermopylae’s final-stand hill confirm about 480 BC?',
        hypotheses: [
          {
            id: 'a',
            text: 'Spartans defeated Xerxes effortlessly without losing a man',
            isMatch: false,
            note: 'Xerxes broke through via Ephialtes’s pass, wiping out the final rearguard.',
          },
          {
            id: 'b',
            text: 'Heavy Persian archery backed Herodotus’s battle scene',
            isMatch: true,
            note: 'Spot on — soil evidence matches reports of intense arrow storms on Day 3.',
          },
          {
            id: 'c',
            text: 'Greeks brought composite Persian bows to defend the mountain pass',
            isMatch: false,
            note: 'Greek hoplites relied on heavy bronze spears and shields, not eastern archery.',
          },
        ],
        placard:
          'Excavated at Kolonos hill in 1939, dense clusters of bronze Persian arrowheads match Herodotus’s account of August 480 BC—showing eastern arrow storms clashing with hoplite grit.',
        revealHeading: 'What Movies Miss',
        revealsWhatChroniclesMiss:
          'Replaces fantasy armour with real light three-bladed engineering engineered for range.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Metal tips alone cannot prove how many Persian or Greek soldiers actually fought.',
        whyItMatters:
          'Unifies Persia’s vast military machine with Greek clash in 480 BC.',
      },
    ],
  },

  ocr_alexander: {
    unitId: 'ocr_alexander',
    title: 'OCR J198: Alexander the Great, 356–323 BC',
    era: '356–323 BC',
    keyStage: 'GCSE',
    curatorDebate: {
      title: 'Settle the Historians’ Debate: Military Genius or Reckless Conqueror?',
      prompt:
        'Using six Macedonian, Babylonian, and Indian objects, weigh dazzling tactics and leadership against ambition, myth-making, and army exhaustion.',
      writtenRecordsTerm: 'Arrian & Plutarch',
      claimA: {
        label: 'Claim A · Unmatched Tactical Vision',
        text: 'Boeotian helmets, the Alexander Mosaic, and the Porus medallion display bold hammer-and-anvil genius conquering from Greece to Punjab.',
      },
      claimB: {
        label: 'Claim B · Myth, Ego & Exhaustion',
        text: 'Zeus-Ammon ram horns, Vergina’s bloody succession, and the mutiny after Hydaspes reveal rising hubris pushing veterans past breaking point.',
      },
      synthesis:
        'Comparing contemporary clay and silver directly against later Roman-era writers exposes both sides: tactical brilliance built on Philip’s army, steadily eroded by divine ambition.',
    },
    exhibits: [
      {
        id: 'oa_01',
        tier: 1,
        lessonIndex: 1,
        name: 'Gold Royal Larnax (Vergina Tomb II)',
        date: 'c. 336 BC',
        lessonLink: 'KT 1.2 · Murder of Philip II & Expedition',
        accreditationCue: 'Complete KT 1.2 Quick Recall (60%+) or Quiz',
        image: 'images/ocr_ancient/alex_vergina_larnax.jpg',
        archive: 'Museum of the Royal Tombs, Vergina',
        mysteryClues: [
          { label: 'Emblem', value: 'Sixteen-rayed Argead royal gold starburst lid' },
          { label: 'Wreath', value: 'Delicate hammered golden oak wreath above' },
          { label: 'Burial', value: 'Cremated royal bones wrapped in purple cloth' },
        ],
        mysteryPrompt:
          'Why does Philip II’s lavish gold tomb matter so deeply when explaining Alexander’s victories?',
        hypotheses: [
          {
            id: 'a',
            text: 'Alexander hid captured Persian gold there after Gaugamela',
            isMatch: false,
            note: 'The tomb predates Gaugamela by five years; it marks Philip’s death in 336 BC.',
          },
          {
            id: 'b',
            text: 'Spartan kings commissioned the chest to honour Pella',
            isMatch: false,
            note: 'The starburst is the royal Macedonian Argead crest, never a Spartan emblem.',
          },
          {
            id: 'c',
            text: 'Philip left behind the wealth and army Alexander led',
            isMatch: true,
            note: 'Correct — Alexander inherited a seasoned phalanx, gold mines, and battle plan.',
          },
        ],
        placard:
          'Recovered at ancient Aegae (Vergina), this gold starburst larnax marks the 336 BC assassination of Philip II—the king who forged the exact army Alexander led into Asia.',
        revealHeading: 'What Solo-Hero Myths Miss',
        revealsWhatChroniclesMiss:
          'Reminds students Alexander never built Macedonia’s war machine from scratch.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Even royal bones cannot solve who whispered Pausanias to strike Philip down.',
        whyItMatters:
          'Launches KT 1.2’s succession mystery and Philip-to-Alexander continuity.',
      },
      {
        id: 'oa_02',
        tier: 2,
        lessonIndex: 2,
        name: 'Bronze Boeotian Cavalry Helmet',
        date: '4th century BC',
        lessonLink: 'KT 1.3 · Character, Religion & Macedonian Warfare',
        accreditationCue: 'Complete KT 1.3 Quick Recall (60%+) or Quiz',
        image: 'images/ocr_ancient/alex_boeotian_helmet.jpg',
        archive: 'Archaeological Museum Collection',
        mysteryClues: [
          { label: 'Brim', value: 'Sloped sun-hat flare guarding neck and shoulders' },
          { label: 'Face', value: 'Completely open front for wide battlefield vision' },
          { label: 'Wear', value: 'Deep battle dents across the curved bronze crown' },
        ],
        mysteryPrompt:
          'Why did elite Companion horsemen prefer this open sun-hat shape over sealed bronze visors?',
        hypotheses: [
          {
            id: 'a',
            text: 'Sealed visors rusted shut during desert marches across Egypt',
            isMatch: false,
            note: 'Bronze does not rust; open sides improved sight, hearing, and ventilation.',
          },
          {
            id: 'b',
            text: 'Open fronts let riders see and hear trumpet orders',
            isMatch: true,
            note: 'Spot on — wedge charges needed split-second coordination beside the phalanx.',
          },
          {
            id: 'c',
            text: 'Macedon banned face guards to spare Persian royal enemies',
            isMatch: false,
            note: 'Companion cavalry sought lethal speed and clarity, never sparing opponents.',
          },
        ],
        placard:
          'Favoured by Alexander’s Companion cavalry, the bronze Boeotian helmet traded full-face plating for crisp vision and hearing—ideal for slashing wedge charges at Granicus.',
        revealHeading: 'What Static Lists Miss',
        revealsWhatChroniclesMiss:
          'Battle dents across the crown prove leadership meant leading right in the fray.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A single bronze helmet doesn’t show the long wooden sarissas anchoring the phalanx.',
        whyItMatters:
          'Illustrates the hammer half of Macedonia’s deadly combined-arms tactic.',
      },
      {
        id: 'oa_03',
        tier: 3,
        lessonIndex: 4,
        name: 'Alexander Mosaic (Darius III Detail)',
        date: 'c. 100 BC (after Greek original)',
        lessonLink: 'KT 2.2 · Tyre, Issus Artefacts & Egypt',
        accreditationCue: 'Complete KT 2.2 Quick Recall (60%+) or Quiz',
        image: 'images/ocr_ancient/alex_darius_iii_mosaic.jpg',
        archive: 'Museo Archeologico Nazionale, Naples',
        mysteryClues: [
          { label: 'Gesture', value: 'Darius reaching back anxiously from his chariot' },
          { label: 'Weapons', value: 'Diagonal Macedonian sarissa spears slicing sky' },
          { label: 'Status', value: 'Prescribed OCR J198 visual artefact source' },
        ],
        mysteryPrompt:
          'Why is it risky to treat this dramatic Pompeii floor mosaic like a courtroom photograph of Issus?',
        hypotheses: [
          {
            id: 'a',
            text: 'It is late heroic art glorifying Greek triumph dramatically',
            isMatch: true,
            note: 'Correct — copied centuries later, it stages drama over exact battle truth.',
          },
          {
            id: 'b',
            text: 'Darius hired Pompeian artists to celebrate winning Issus',
            isMatch: false,
            note: 'Darius lost Issus decisively; this mosaic celebrates Alexander’s victory.',
          },
          {
            id: 'c',
            text: 'Roman builders deliberately erased every spear from the image',
            isMatch: false,
            note: 'Diagonal long sarissa pikes dominate the background starkly overhead.',
          },
        ],
        placard:
          'Copied in Pompeii from an earlier Greek painting, this prescribed OCR visual freezes Darius III fleeing Macedonian pikes—celebrating Greek drama while still giving Darius tragic dignity.',
        revealHeading: 'What Battles Miss',
        revealsWhatChroniclesMiss:
          'Shows how Hellenistic art shaped Alexander’s legend long after 323 BC.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Cannot confirm exact troop positions—nor even settle Issus versus Gaugamela.',
        whyItMatters:
          'Essential OCR J198 prescribed visual source for evaluating bias and drama.',
      },
      {
        id: 'oa_04',
        tier: 4,
        lessonIndex: 11,
        name: 'Babylonian Gaugamela Diary Tablet',
        date: '331 BC',
        lessonLink: 'KT 4.3 · Alexander’s Death in Babylon (323 BC)',
        accreditationCue: 'Complete KT 4.3 Quick Recall (60%+) or Quiz',
        image: 'images/ocr_ancient/alex_babylon_diary_gaugamela.jpg',
        archive: 'British Museum (BM 36761)',
        mysteryClues: [
          { label: 'Astronomy', value: 'Records lunar eclipse on 20 September 331 BC' },
          { label: 'Entry', value: 'Notes Persian troops panicking 11 days later' },
          { label: 'Advantage', value: 'Written contemporaneously, centuries pre-Arrian' },
        ],
        mysteryPrompt:
          'Why is a dry astronomer’s clay weather log such gold-dust evidence for Gaugamela?',
        hypotheses: [
          {
            id: 'a',
            text: 'It fixes the exact date free of later Roman legend',
            isMatch: true,
            note: 'Spot on — eclipses pin Gaugamela firmly to 1 October 331 BC.',
          },
          {
            id: 'b',
            text: 'It proves Alexander invented Greek astronomy inside Babylon',
            isMatch: false,
            note: 'Babylonian temple priests kept precise sky diaries for centuries beforehand.',
          },
          {
            id: 'c',
            text: 'It lists every casualty killed across Macedonia’s phalanx',
            isMatch: false,
            note: 'Only brief headline shocks reached priests, never full army casualty rolls.',
          },
        ],
        placard:
          'Logging a lunar eclipse alongside Persia’s panic eleven days later, British Museum tablet BM 36761 pins Gaugamela to 1 October 331 BC—free of later biographer exaggeration.',
        revealHeading: 'What Arrian Misses',
        revealsWhatChroniclesMiss:
          'Captures contemporary temple voices reacting inside days of empire collapse.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Concise clay notes omit tactical cavalry manoeuvres on the battlefield itself.',
        whyItMatters:
          'Gold-standard OCR J198 contrast against late Roman literary accounts.',
      },
      {
        id: 'oa_05',
        tier: 5,
        lessonIndex: 7,
        name: 'Lysimachus Horned Tetradrachm',
        date: 'c. 305–281 BC',
        lessonLink: 'KT 3.2 · Persian Dress, Proskynesis & Callisthenes',
        accreditationCue: 'Complete KT 3.2 Quick Recall (60%+) or Quiz',
        image: 'images/ocr_ancient/alexander_lysimachus_tetradrachm.jpg',
        archive: 'British Museum, London',
        mysteryClues: [
          { label: 'Horns', value: 'Ram’s horns of Zeus-Ammon curling past the ear' },
          { label: 'Band', value: 'Royal Hellenistic diadem tying wind-swept hair' },
          { label: 'Issuer', value: 'Former bodyguard Lysimachus after 323 BC' },
        ],
        mysteryPrompt:
          'Why did successor kings keep stamping Alexander’s ram-horned face onto silver wages?',
        hypotheses: [
          {
            id: 'a',
            text: 'Soldiers demanded Macedonian iron rather than silver pay',
            isMatch: false,
            note: 'Mercenaries wanted pure silver bearing an iconic, trustworthy royal portrait.',
          },
          {
            id: 'b',
            text: 'Macedonian elders outlawed plain human heads on coins',
            isMatch: false,
            note: 'Philip II issued human-profile portraits; horned divinity came via Siwah Oasis.',
          },
          {
            id: 'c',
            text: 'Alexander’s divine aura lent rival generals legitimacy',
            isMatch: true,
            note: 'Correct — borrowing his legend reassured veterans serving fractured kingdoms.',
          },
        ],
        placard:
          'Struck posthumously by Lysimachus, this silver tetradrachm wears Zeus-Ammon’s curving ram’s horns—immortalising Alexander’s divine self-image long after Babylon 323 BC.',
        revealHeading: 'What Battles Miss',
        revealsWhatChroniclesMiss:
          'Explains why religious claims thrilled Egypt while alienating traditional Macedonians.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Shows successor propaganda, not whether Alexander truly believed himself a god.',
        whyItMatters:
          'Links Siwah’s oracle directly to Alexander’s changing character and legend.',
      },
      {
        id: 'oa_06',
        tier: 6,
        isSynthesisExhibit: true,
        lessonIndex: 8,
        name: 'Silver “Porus Medallion” (Hydaspes)',
        date: 'c. 326 BC',
        lessonLink: 'KT 3.3 · Indus Valley, Hydaspes & Mutiny',
        accreditationCue: 'Complete KT 3.3 Quick Recall (60%+) or Quiz',
        image: 'images/ocr_ancient/alex_porus_medallion.jpg',
        archive: 'British Museum, London',
        mysteryClues: [
          { label: 'Rider', value: 'Alexander charging forward with raised sarissa spear' },
          { label: 'Giant', value: 'Towering Indian war elephant bearing King Porus' },
          { label: 'Aftermath', value: 'Hyphasis mutiny forced retreat weeks later' },
        ],
        mysteryPrompt:
          'Why did Macedonian veterans mutiny at the next river soon after this famous elephant battle?',
        hypotheses: [
          {
            id: 'a',
            text: 'King Porus captured Alexander’s crown and burned his fleet',
            isMatch: false,
            note: 'Alexander won the Hydaspes and kept Porus ruling as a respected ally.',
          },
          {
            id: 'b',
            text: 'Rain, exhaustion, and bigger elephant rumours broke morale',
            isMatch: true,
            note: 'Spot on — even victorious men hit their physical and mental limit in Punjab.',
          },
          {
            id: 'c',
            text: 'Orders from Athens forced Alexander to return straight home',
            isMatch: false,
            note: 'No Greek city commanded Alexander; his own loyal soldiers refused to go on.',
          },
        ],
        placard:
          'Celebrating the 326 BC Hydaspes clash against King Porus’s towering war elephant, this rare silver coin also marks the turning point where exhaustion halted Alexander’s advance.',
        revealHeading: 'What Glory Coins Miss',
        revealsWhatChroniclesMiss:
          'Behind triumphant horseback art lay seventy days of monsoon mud and mutiny.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Minting victory silver hides brutal losses against frightened horses and elephants.',
        whyItMatters:
          'Synthesises Alexander’s unmatched tactical peak colliding with human limits.',
      },
    ],
  },

  ocr_foundations_of_rome: {
    unitId: 'ocr_foundations_of_rome',
    title: 'OCR J198: Foundations of Rome, 753–440 BC',
    era: '753–440 BC',
    keyStage: 'GCSE',
    curatorDebate: {
      title: 'Settle the Historians’ Debate: Legend or Real Archaeology?',
      prompt:
        'Using six Bronze-Age urns, helmets, black cups, forum stones, and bronze coins, test Livy’s dramatic stories against what lies beneath Rome’s soil.',
      writtenRecordsTerm: 'Livy’s History',
      claimA: {
        label: 'Claim A · Myth Reshaped Later',
        text: 'Hut urns and imported Etruscan bucchero prove Rome grew slowly from scattered villages—not one neat founding day in 753 BC.',
      },
      claimB: {
        label: 'Claim B · Real Cores Under Legend',
        text: 'The Lapis Niger’s “REGEI” and Lapis Satricanus’s “Poplios Valesios” confirm real early kings and noble clans stood behind Republican myths.',
      },
      synthesis:
        'Archaeology cannot prove Romulus or Lucretia verbatim, yet stone and bronze confirm real kings, Etruscan trade, and warband elites shaped early Rome before the Republic.',
    },
    exhibits: [
      {
        id: 'or_01',
        tier: 1,
        lessonIndex: 1,
        name: 'Bronze Villanovan Hut Urn',
        date: '9th–8th century BC',
        lessonLink: 'KT 1.2 · Romulus, Sabines, Senate & Army',
        accreditationCue: 'Complete KT 1.2 Quick Recall (60%+) or Quiz',
        image: 'images/ocr_ancient/rome_villanovan_hut_urn.jpg',
        archive: 'Metropolitan Museum of Art, New York',
        mysteryClues: [
          { label: 'Shape', value: 'Miniature round Iron Age cottage with hinged door' },
          { label: 'Use', value: 'Held cremated ashes of wealthy Latin elders' },
          { label: 'Link', value: 'Matches post-holes dug atop Rome’s Palatine Hill' },
        ],
        mysteryPrompt:
          'How do miniature bronze house-urns challenge Livy’s story of Rome’s instant founding in 753 BC?',
        hypotheses: [
          {
            id: 'a',
            text: 'Rome grew slowly from simple village huts, not stone',
            isMatch: true,
            note: 'Correct — archaeology shows scattered shepherd hamlets long before marble forums.',
          },
          {
            id: 'b',
            text: 'Troy shipped bronze cottages directly up the Tiber river',
            isMatch: false,
            note: 'Villanovan smiths forged these across central Italy with zero link to Troy.',
          },
          {
            id: 'c',
            text: 'Citizens lived exclusively inside vaulted concrete flats by 753',
            isMatch: false,
            note: 'Concrete apartment blocks arrived many centuries later under the late Republic.',
          },
        ],
        placard:
          'Crafted in hammered bronze like an Iron Age thatched dwelling, Villanovan hut urns match Palatine post-holes—grounding early Rome in modest village life.',
        revealHeading: 'What Livy Misses',
        revealsWhatChroniclesMiss:
          'Closes part of the 700-year gap between 753 BC and Roman historical writers.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Bronze cottages cannot verify whether twin brothers Romulus and Remus existed.',
        whyItMatters:
          'Essential contrast between poetic foundation myths and Iron Age archaeology.',
      },
      {
        id: 'or_02',
        tier: 2,
        lessonIndex: 4,
        name: 'Villanovan Crested Bronze Helmet',
        date: '9th–8th century BC',
        lessonLink: 'KT 2.2 · Servius Tullius & Army Reforms',
        accreditationCue: 'Complete KT 2.2 Quick Recall (60%+) or Quiz',
        image: 'images/ocr_foundations_of_rome/cinema/c05_italic_bronze_helmet_met.jpg',
        archive: 'Metropolitan Museum of Art, New York',
        mysteryClues: [
          { label: 'Crest', value: 'Soaring riveted sheet-bronze ridge with studs' },
          { label: 'Context', value: 'Worn by chiefs and set atop cremation urns' },
          { label: 'Region', value: 'Shared across early Latium and Etruria' },
        ],
        mysteryPrompt:
          'What does a towering crested prestige helmet reveal about warfare before Rome’s hoplite census?',
        hypotheses: [
          {
            id: 'a',
            text: 'Every peasant soldier received matching uniform armour free',
            isMatch: false,
            note: 'Early combat revolved around rich clan leaders before Servius’s census army.',
          },
          {
            id: 'b',
            text: 'Rich rival warrior clans led early raiding across Latium',
            isMatch: true,
            note: 'Spot on — gleaming personal crests advertised noble chief status and pride.',
          },
          {
            id: 'c',
            text: 'Romans copied late imperial legionary helmets in 750 BC',
            isMatch: false,
            note: 'Standard iron legionary helmets appeared over six centuries later.',
          },
        ],
        placard:
          'Riveted with bronze studs and a soaring triangular crest, this Villanovan helmet highlights aristocratic warrior competition across Latium long before disciplined hoplite legions.',
        revealHeading: 'What Tidy Myths Miss',
        revealsWhatChroniclesMiss:
          'Replaces neat state legions with flashy rival chiefs raiding across the Tiber.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Cannot tell which specific battle, tribe, or king owned this exact helmet.',
        whyItMatters:
          'Sets the military baseline before Servius Tullius’s hoplite revolution.',
      },
      {
        id: 'or_03',
        tier: 3,
        lessonIndex: 3,
        name: 'Etruscan Bucchero Kantharos Cup',
        date: 'c. 600 BC',
        lessonLink: 'KT 2.1 · Tarquinius Priscus & Etruscan Power',
        accreditationCue: 'Complete KT 2.1 Quick Recall (60%+) or Quiz',
        image: 'images/ocr_foundations_of_rome/cinema/c04_bucchero_kantharos_met.jpg',
        archive: 'Metropolitan Museum of Art, New York',
        mysteryClues: [
          { label: 'Finish', value: 'Glossy jet-black clay mimicking polished silver' },
          { label: 'Handles', value: 'Twin tall curving ribbon handles for banquets' },
          { label: 'Findspot', value: 'Shards dug widely beneath Rome’s Forum soil' },
        ],
        mysteryPrompt:
          'What does finding shiny black Etruscan pottery under Rome’s Forum prove cautiously?',
        hypotheses: [
          {
            id: 'a',
            text: 'Rome imported zero goods from neighbours until 400 BC',
            isMatch: false,
            note: 'Bucchero shards reveal brisk Mediterranean trade right across the sixth century.',
          },
          {
            id: 'b',
            text: 'Only Greek painters ever worked inside early Italian towns',
            isMatch: false,
            note: 'Etruscan workshops invented bucchero locally in oxygen-starved kilns.',
          },
          {
            id: 'c',
            text: 'Strong Etruscan trade and culture reached early Rome',
            isMatch: true,
            note: 'Correct — though pottery alone cannot prove violent foreign conquest.',
          },
        ],
        placard:
          'Fired glossy jet-black to imitate silver banquetware, Etruscan bucchero shards buried beneath Rome’s Forum confirm dense cultural exchange under the sixth-century kings.',
        revealHeading: 'What Conquest Myths Miss',
        revealsWhatChroniclesMiss:
          'Trade, craft, and fashion cross rivers easily without requiring invading armies.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Shards cannot prove whether Tarquinius Priscus was peacefully welcomed or seized power.',
        whyItMatters:
          'Grounds OCR KT 2.1’s urban Rome and Etruscan influence debate.',
      },
      {
        id: 'or_04',
        tier: 4,
        lessonIndex: 5,
        name: 'The Lapis Niger Inscribed Stone',
        date: 'c. 570–550 BC',
        lessonLink: 'KT 2.3 · Tarquinius Superbus & Archaeological Evidence',
        accreditationCue: 'Complete KT 2.3 Quick Recall (60%+) or Quiz',
        image: 'images/ocr_foundations_of_rome/cinema/c06_lapis_niger_cippus.jpg',
        archive: 'Roman Forum Antiquarium',
        mysteryClues: [
          { label: 'Word', value: 'Legible archaic Latin “REGEI” (“for the king”)' },
          { label: 'Layout', value: 'Vertical ox-plough lines carved in volcanic tufa' },
          { label: 'Site', value: 'Sealed beneath black paving in the Forum Comitium' },
        ],
        mysteryPrompt:
          'Why did discovering “REGEI” (king) on this jagged Forum stone electrify historians?',
        hypotheses: [
          {
            id: 'a',
            text: 'It named Julius Caesar dictator inside early Forum ruins',
            isMatch: false,
            note: 'The stone predates Julius Caesar by five hundred years in archaic Latin.',
          },
          {
            id: 'b',
            text: 'It listed every law inside the 450 BC Twelve Tables',
            isMatch: false,
            note: 'It curses anyone defiling a sacred spot, never codifying civil Twelve Tables.',
          },
          {
            id: 'c',
            text: 'It proves real kings ruled Rome centuries before Livy',
            isMatch: true,
            note: 'Spot on — oldest surviving Latin text confirms sacred kingship existed.',
          },
        ],
        placard:
          'Hidden beneath black paving in the Forum, the sixth-century BC Lapis Niger bears Rome’s oldest Latin inscription—confirming sacred kingship (“REGEI”) far earlier than Livy.',
        revealHeading: 'What Sceptics Miss',
        revealsWhatChroniclesMiss:
          'Even if later writers invented speeches, real kings genuinely walked the Forum.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Broken lines give zero king’s name—and may even describe a sacred priest-king.',
        whyItMatters:
          'Cornerstone archaeological proof inside OCR J198 KT 2.3.',
      },
      {
        id: 'or_05',
        tier: 5,
        lessonIndex: 6,
        name: 'The Lapis Satricanus Dedication Block',
        date: 'c. 500 BC',
        lessonLink: 'KT 3.1 · Expulsion of Superbus & Consulship',
        accreditationCue: 'Complete KT 3.1 Quick Recall (60%+) or Quiz',
        image: 'images/ocr_ancient/rome_lapis_satricanus.jpg',
        archive: 'Museo Nazionale Romano, Rome',
        mysteryClues: [
          { label: 'Name', value: '“POPLIOSIO VALESIOSIO” — Publius Valerius' },
          { label: 'Dedicators', value: '“SVODALES” — armed loyal companions' },
          { label: 'God', value: 'Dedicated to early war god “MAMARTEI” (Mars)' },
        ],
        mysteryPrompt:
          'How does the word “suodales” (sworn companions) refine Livy’s gentle picture of Publicola?',
        hypotheses: [
          {
            id: 'a',
            text: 'It confirms plebeians won equal consulship straight in 509',
            isMatch: false,
            note: 'Plebeians fought for decades after 509 just to gain tribunes and written law.',
          },
          {
            id: 'b',
            text: 'It hints early aristocrats led armed private warbands',
            isMatch: true,
            note: 'Correct — real Republican founders looked tougher than polite later legends.',
          },
          {
            id: 'c',
            text: 'It proves Greek sailors wrote the original Roman constitution',
            isMatch: false,
            note: 'The carving uses archaic Latin and Italian deity Mars, never Greek laws.',
          },
        ],
        placard:
          'Found reused inside a Satricum temple base, this 500 BC block names “Poplios Valesios” and his sworn companions—hinting real clan warlords stood behind early Republican heroes.',
        revealHeading: 'What Family Stories Miss',
        revealsWhatChroniclesMiss:
          'Peeled away polite late-Republican polish to reveal rougher aristocratic power.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Debate continues over whether this Valerius is definitely Rome’s famous Publicola.',
        whyItMatters:
          'Top-grade OCR evaluation source for separating family myth from stone.',
      },
      {
        id: 'or_06',
        tier: 6,
        isSynthesisExhibit: true,
        lessonIndex: 2,
        name: 'Bronze Aes Grave (Janus & Prow)',
        date: '3rd century BC',
        lessonLink: 'KT 1.3 · Numa, Tullus Hostilius & Ancus Marcius',
        accreditationCue: 'Complete KT 1.3 Quick Recall (60%+) or Quiz',
        image: 'images/ocr_foundations_of_rome/cinema/c03_aes_grave_janus_prow.jpg',
        archive: 'Numismatic Collection',
        mysteryClues: [
          { label: 'Front', value: 'Two-faced Janus guarding doorways, war, and peace' },
          { label: 'Back', value: 'Heavy warship prow stamped proudly “ROMA”' },
          { label: 'Metal', value: 'Chunky cast bronze before silver denarii dominated' },
        ],
        mysteryPrompt:
          'Why did the mature Roman Republic put ancient god Janus beside a warship prow on its coin?',
        hypotheses: [
          {
            id: 'a',
            text: 'It linked Numa’s sacred civic memory with naval pride',
            isMatch: true,
            note: 'Spot on — later Rome constantly fused regal legend with Republic identity.',
          },
          {
            id: 'b',
            text: 'It commemorated Rome abandoning the sea forever under Numa',
            isMatch: false,
            note: 'A bold warship prow directly celebrates Rome’s rising naval and harbour power.',
          },
          {
            id: 'c',
            text: 'It was struck during Romulus’s own first year on the throne',
            isMatch: false,
            note: 'Coinage arrived centuries after 753 BC during the mid-Republic.',
          },
        ],
        placard:
          'Cast heavily in bronze during the third century BC, Rome’s Janus-and-prow Aes Grave bound regal traditions of sacred peace to rising Republican naval pride.',
        revealHeading: 'What Early Coins Miss',
        revealsWhatChroniclesMiss:
          'Shows how late Romans kept reshaping early kings’ legends to fit current glory.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Proves third-century civic memory, never historical proof of Numa himself.',
        whyItMatters:
          'Synthesises early legend, trade growth, and Republican identity.',
      },
    ],
  },

  ocr_cleopatra: {
    unitId: 'ocr_cleopatra',
    title: 'OCR J198: Cleopatra: Rome & Egypt, 69–30 BC',
    era: '69–30 BC',
    keyStage: 'GCSE',
    curatorDebate: {
      title: 'Settle the Historians’ Debate: Master Strategist or Doomed Pawn?',
      prompt:
        'Using six contemporary coins, temple carvings, and a bronze warship ram, test hostile Roman poetry against Cleopatra’s own royal self-image.',
      writtenRecordsTerm: 'Roman poets & Plutarch',
      claimA: {
        label: 'Claim A · Brilliant Dual-World Ruler',
        text: 'Her Ascalon silver profile and towering Dendera Isis carving prove Cleopatra mastered Greek, Egyptian, and Roman politics with razor skill.',
      },
      claimB: {
        label: 'Claim B · Crushed by Roman Power',
        text: 'Her father’s Roman debt, Brutus’s EID MAR coin, Actium rams, and Octavian’s crocodile coin prove Egypt could never outlast civil war.',
      },
      synthesis:
        'Stripping away Octavian’s sexist propaganda reveals a sharp, multilingual monarch who kept Egypt independent for twenty years against Mediterranean superpowers.',
    },
    exhibits: [
      {
        id: 'oc_01',
        tier: 1,
        lessonIndex: 1,
        name: 'Ptolemy XII Silver Tetradrachm',
        date: 'c. 60 BC',
        lessonLink: 'KT 1.2 · Accession & Civil War (51–48 BC)',
        accreditationCue: 'Complete KT 1.2 Quick Recall (60%+) or Quiz',
        image: 'images/ocr_ancient/cleo_ptolemy_xii_coin.jpg',
        archive: 'Bibliothèque nationale de France, Paris',
        mysteryClues: [
          { label: 'Band', value: 'Greek royal diadem echoing Macedonian ancestors' },
          { label: 'Debt', value: 'Borrowed millions in Rome to regain Alexandria' },
          { label: 'Lesson', value: 'Taught young Cleopatra Rome held real veto power' },
        ],
        mysteryPrompt:
          'What painful political lesson did Cleopatra learn watching her father regain Egypt’s throne?',
        hypotheses: [
          {
            id: 'a',
            text: 'Egypt could easily crush Rome alone without allies',
            isMatch: false,
            note: 'Roman legions restored Ptolemy XII in 55 BC, exposing Egypt’s military fragility.',
          },
          {
            id: 'b',
            text: 'Survival required winning strong Roman allies directly',
            isMatch: true,
            note: 'Correct — debt and Roman troops shaped every gamble Cleopatra later took.',
          },
          {
            id: 'c',
            text: 'Alexander’s empire still ruled Egypt independently from Greece',
            isMatch: false,
            note: 'By 60 BC, the Ptolemies stood heavily dependent on expanding Republican Rome.',
          },
        ],
        placard:
          'Struck for Cleopatra’s father Ptolemy XII (“Auletes”), this Greek-style silver coin hides crushing debts to Roman senators—teaching Cleopatra survival depended on mastering Rome.',
        revealHeading: 'What Drama Misses',
        revealsWhatChroniclesMiss:
          'Frames Cleopatra’s alliances with Caesar and Antony as survival, not romance.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Proud Greek silver conceals the riots and tax anger shaking Alexandria’s streets.',
        whyItMatters:
          'Sets Egypt’s fragile client-state baseline entering 51 BC.',
      },
      {
        id: 'oc_02',
        tier: 2,
        lessonIndex: 2,
        name: 'Cleopatra VII Ascalon Silver Coin',
        date: 'c. 50–38 BC',
        lessonLink: 'KT 1.3 · Meeting Caesar & Alexandrian War',
        accreditationCue: 'Complete KT 1.3 Quick Recall (60%+) or Quiz',
        image: 'images/ocr_ancient/cleo_portrait_coin_ascalon.jpg',
        archive: 'Pergamonmuseum / Münzkabinett Berlin',
        mysteryClues: [
          { label: 'Profile', value: 'Strong aquiline nose and firm projecting chin' },
          { label: 'Hair', value: 'Greek melon coiffure bound with royal diadem' },
          { label: 'Status', value: 'Prescribed OCR J198 contemporary coin portrait' },
        ],
        mysteryPrompt:
          'Why did Cleopatra herself choose this commanding, stern face on silver rather than soft beauty?',
        hypotheses: [
          {
            id: 'a',
            text: 'Roman poets secretly stamped ugly faces to mock her',
            isMatch: false,
            note: 'Cleopatra’s own allied mints struck this portrait to project authority.',
          },
          {
            id: 'b',
            text: 'Mint workers forgot how to carve Greek royal portraits',
            isMatch: false,
            note: 'Ascalon’s cutters crafted crisp Hellenistic royal realism intentionally.',
          },
          {
            id: 'c',
            text: 'Strength and dynastic blood mattered over mere looks',
            isMatch: true,
            note: 'Spot on — echoes Macedonian strength, matching Plutarch’s praise of her wit.',
          },
        ],
        placard:
          'Minted in her lifetime at Ascalon, this prescribed OCR portrait coin shows Cleopatra’s own royal branding—sharp Macedonian authority instead of later Roman temptress myths.',
        revealHeading: 'What Hollywood Misses',
        revealsWhatChroniclesMiss:
          'Replaces modern glamour fantasies with a ruler marketing intellect and pedigree.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Coin portraits show official persona, never Cleopatra’s full Egyptian temple role.',
        whyItMatters:
          'Key prescribed source dismantling hostile Augustan stereotyping.',
      },
      {
        id: 'oc_03',
        tier: 3,
        lessonIndex: 4,
        name: 'Dendera Temple Relief (Cleopatra & Caesarion)',
        date: 'c. 44–30 BC',
        lessonLink: 'KT 2.2 · Domestic Rule & Territorial Ambition',
        accreditationCue: 'Complete KT 2.2 Quick Recall (60%+) or Quiz',
        image: 'images/ocr_ancient/cleo_dendera_stone.jpg',
        archive: 'Temple of Hathor, Dendera, Egypt',
        mysteryClues: [
          { label: 'Crown', value: 'Cleopatra wearing Isis’s horned solar disc' },
          { label: 'Heir', value: 'Caesarion offering ahead wearing double crown' },
          { label: 'Scale', value: 'Towering exterior sandstone temple sanctuary wall' },
        ],
        mysteryPrompt:
          'Why did Cleopatra look Egyptian at Dendera yet thoroughly Greek on silver coins?',
        hypotheses: [
          {
            id: 'a',
            text: 'She built dual royal images to unite both peoples',
            isMatch: true,
            note: 'Correct — Greek diadems won Alexandria; Isis won Egypt’s rich Nile priests.',
          },
          {
            id: 'b',
            text: 'Octavian carved Dendera later to mock her Egyptian faith',
            isMatch: false,
            note: 'Cleopatra commissioned Dendera herself to glorify her reign and Caesarion.',
          },
          {
            id: 'c',
            text: 'Egyptian sculptors refused to carve Caesarion beside her',
            isMatch: false,
            note: 'Caesarion stands proudly right before her wearing Egypt’s double pharaonic crown.',
          },
        ],
        placard:
          'Carved across Hathor’s rear temple wall at Dendera, Cleopatra stands as the New Isis backing Caesarion as pharaoh—cementing Nile priestly loyalty beside Caesar’s bloodline.',
        revealHeading: 'What Rome Misses',
        revealsWhatChroniclesMiss:
          'Shows Cleopatra succeeded domestically as Egypt’s first Ptolemy speaking native Egyptian.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Grand temple propaganda hides tax burdens and famine pressures hitting farmers.',
        whyItMatters:
          'Proves Cleopatra’s political mastery across two radically different cultures.',
      },
      {
        id: 'oc_04',
        tier: 4,
        lessonIndex: 5,
        name: 'Brutus’s Gold “EID MAR” Coin',
        date: '42 BC',
        lessonLink: 'KT 2.3 · Rome Visit & Caesar’s Assassination',
        accreditationCue: 'Complete KT 2.3 Quick Recall (60%+) or Quiz',
        image: 'images/ocr_ancient/cleo_eid_mar_coin.jpg',
        archive: 'British Museum (loan)',
        mysteryClues: [
          { label: 'Weapons', value: 'Twin upright daggers flanking a liberty cap' },
          { label: 'Legend', value: '“EID·MAR” — Ides of March (15 March 44 BC)' },
          { label: 'Impact', value: 'Ended Caesar’s protection during Cleopatra’s stay' },
        ],
        mysteryPrompt:
          'Why did the assassination celebrated on this coin wreck Cleopatra’s Roman plans overnight?',
        hypotheses: [
          {
            id: 'a',
            text: 'Brutus instantly crowned Caesarion King of the Roman Senate',
            isMatch: false,
            note: 'Assassins loathed kingship and sidelined Cleopatra’s young son entirely.',
          },
          {
            id: 'b',
            text: 'It proved Egypt secretly ordered Caesar’s murder in Rome',
            isMatch: false,
            note: 'Roman senators Brutus and Cassius led the plot; Cleopatra lost her protector.',
          },
          {
            id: 'c',
            text: 'Killing Caesar forced her swift flight into civil war',
            isMatch: true,
            note: 'Spot on — her survival strategy shifted quickly toward Mark Antony east.',
          },
        ],
        placard:
          'Brutus’s ultra-rare gold EID MAR coin celebrates murdering Julius Caesar on 15 March 44 BC—shattering Cleopatra’s Rome treaty and igniting thirteen years of civil war.',
        revealHeading: 'What Triumphs Miss',
        revealsWhatChroniclesMiss:
          'Even celebrating “liberty” unleashed brutal wars handing power to Octavian anyway.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Records Brutus’s self-justification, not furious crowds backing Caesar’s veterans.',
        whyItMatters:
          'Pivots KT 2 cleanly from Caesar straight into Mark Antony’s alliance.',
      },
      {
        id: 'oc_05',
        tier: 5,
        lessonIndex: 10,
        name: 'Cast-Bronze Warship Bow Ram (Rostrum)',
        date: '1st century BC',
        lessonLink: 'KT 4.2 · Battle of Actium — Roles & Competing Views',
        accreditationCue: 'Complete KT 4.2 Quick Recall (60%+) or Quiz',
        image: 'images/ocr_cleopatra/cinema/c10_naval_ram_rostrum.jpg',
        archive: 'Classical Naval Museum Collection',
        mysteryClues: [
          { label: 'Shape', value: 'Ribbed cast-bronze boar snout bolted onto prow' },
          { label: 'Tactic', value: 'Driven low at waterline to puncture timber hulls' },
          { label: 'Clash', value: 'Agrippa’s agile fleet vs heavy Antony ships (31 BC)' },
        ],
        mysteryPrompt:
          'Why did Agrippa’s smaller agile vessels outclass Antony and Cleopatra’s giant warships at Actium?',
        hypotheses: [
          {
            id: 'a',
            text: 'Blockade, sickness, and speed trapped clumsy giant hulls',
            isMatch: true,
            note: 'Correct — starving, malaria-hit crews broke south when Agrippa encircled them.',
          },
          {
            id: 'b',
            text: 'Cleopatra ordered every bronze ram removed before sailing out',
            isMatch: false,
            note: 'Warships fought with rams; she loaded ocean sails to execute a planned breakout.',
          },
          {
            id: 'c',
            text: 'Heavy snow froze the Greek coast blocking oars entirely',
            isMatch: false,
            note: 'Actium took place on 2 September 31 BC in hot, malarial summer seas.',
          },
        ],
        placard:
          'Cast solid in bronze to punch through oak planks, warship rams defined Actium (31 BC)—where Agrippa’s agile ships crushed Antony and Cleopatra’s starved, heavier fleet.',
        revealHeading: 'What Virgil Misses',
        revealsWhatChroniclesMiss:
          'Replaces poets’ panic myth with logistics, malaria, and desperate naval breakout.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Bronze alone can’t settle whether Cleopatra betrayed Antony or followed his plan.',
        whyItMatters:
          'Anchors OCR J198’s competing-interpretations debate over Actium.',
      },
      {
        id: 'oc_06',
        tier: 6,
        isSynthesisExhibit: true,
        lessonIndex: 11,
        name: 'Octavian’s “AEGYPTO CAPTA” Denarius',
        date: '28–27 BC',
        lessonLink: 'KT 4.3 · Fall of Alexandria & Significance (31–30 BC)',
        accreditationCue: 'Complete KT 4.3 Quick Recall (60%+) or Quiz',
        image: 'images/ocr_ancient/cleo_aegypto_capta_denarius.jpg',
        archive: 'Classical Numismatic Public Domain Archive',
        mysteryClues: [
          { label: 'Reverse', value: 'Nile crocodile stamped beside “AEGYPTO CAPTA”' },
          { label: 'Omission', value: 'Mark Antony’s Roman name completely erased' },
          { label: 'Prize', value: 'Egypt became Octavian’s private grain treasury' },
        ],
        mysteryPrompt:
          'Why did Octavian put a Nile crocodile on his victory coin instead of defeated Roman general Mark Antony?',
        hypotheses: [
          {
            id: 'a',
            text: 'Crocodiles were Octavian’s family badge back inside Rome',
            isMatch: false,
            note: 'Octavian never used a crocodile badge; it symbolised conquered Egypt.',
          },
          {
            id: 'b',
            text: 'Framing victory as foreign war hid bloody civil war',
            isMatch: true,
            note: 'Spot on — conquering a queen looked glorious; killing Romans looked shameful.',
          },
          {
            id: 'c',
            text: 'Senate rules forced Octavian to hand Egypt back free',
            isMatch: false,
            note: 'Egypt became Rome’s private imperial grain estate directly under Octavian.',
          },
        ],
        placard:
          'Boasting “AEGYPTO CAPTA” — Egypt Captured — beside a Nile crocodile, Octavian spun brutal civil war into foreign glory, winning the grain wealth that launched the Roman Empire.',
        revealHeading: 'What Horace Misses',
        revealsWhatChroniclesMiss:
          'Exposes how victor’s propaganda erased Mark Antony and reframed Cleopatra forever.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Victory silver hides Cleopatra’s final courage choosing death over chains in Rome.',
        whyItMatters:
          'Unifies Egypt’s fall, propaganda spin, and the birth of Augustus’s empire.',
      },
    ],
  },
};
