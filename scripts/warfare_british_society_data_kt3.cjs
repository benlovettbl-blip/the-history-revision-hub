/**
 * Key Topic 3 Lesson Data (Lessons 9–12): c1700–c1900 — Warfare and British society in the 18th & 19th centuries
 * Pearson Edexcel GCSE (9–1) History Paper 1 Option 12 (1HI0/12)
 */

const KT3_LESSONS = [
  {
    id: 'lesson_3_1',
    num: '09',
    ktNum: 3,
    prefix: 'KT 3.1',
    thematic_strand: 'Weapons, Industry & Logistics',
    title: 'KT 3.1: Industrialisation, Rifled Weaponry & the Decline of the Cavalry, c1700–c1900',
    enquiry: 'How did industrialisation transform weapons, transport, and the balance of armies between 1700 and 1900?',
    datesBadge: 'c1700–c1900',
    topicLabel: 'Era 3 (c1700–c1900): Warfare in the Eighteenth and Nineteenth Centuries',
    specification_anchor:
      'KT3.1 The nature of warfare: continuity and change in army composition (decline of the cavalry); rifles and bullets, field guns and heavy artillery; impact of industrialisation (steam-powered transport and mass production of weapons).',
    learning_objective:
      'Explain how rifles, Minié bullets, breech-loading field guns, heavy artillery, and industrial mass production plus steam transport accelerated killing range and caused the decline of the cavalry.',
    banner_image: '/images/warfare_british_society/l09_banner_woolwich_arsenal.jpg',
    banner_caption:
      'The Armstrong Gun Factory at the Royal Arsenal, Woolwich, where Victorian steam-powered lathes mass-produced steel artillery pieces (CC BY-SA 4.0).',
    bridges: ['Mass Production', 'Rifles & Bullets', 'Heavy Artillery', 'Steam Logistics', 'Cavalry Decline'],
    stages: [
      {
        stage: 1,
        date: '1750–1860',
        title: 'Industrialisation & the Mass Production of Weapons',
        tag: '🏭 ARSENALS & STEEL',
        actor: 'Henry Bessemer, Woolwich Engineers & Enfield Works',
        trigger: 'Steam Lathes & Bessemer Steel (1856), standardising interchangeable gun parts.',
        desc: 'industrialisation • mass production of weapons • Bessemer steel',
        connective: 'Replaced slow hand-forging with identical precision barrels poured cheaply from blast furnaces.',
        question: 'How did industrialisation transform weapons between 1750 and 1870?',
        level_4:
          'Industrialisation introduced steam-driven machinery at Woolwich and Enfield for the mass production of weapons with identical parts, while Henry Bessemer’s 1856 process forged stronger cast steel.',
        image: '/images/warfare_british_society/l09_cameo_enfield_rifle.jpg',
        image_alt: 'Preserved nineteenth-century British Pattern 1853 Enfield percussion rifled musket',
        caption:
          'British Pattern 1853 Enfield rifle: machine tools at Enfield cut identical wooden stocks and rifled barrels rapidly by the thousand (Public Domain).',
        vss_stat: '1856 Bessemer Steel • Enfield Machine Lathes',
        vss_html:
          'Factory <strong>industrialisation</strong> brought cheap Bessemer steel and industrial <strong>weaponry</strong> via the <strong>mass production of weapons</strong> at Enfield and Woolwich.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Before 1800, gunsmiths filed every Brown Bess lock by hand. No two gun locks matched, so broken parts could not be swapped across rifles. Between 1750 and 1870, the impact on warfare of <strong>industrialisation</strong> ended craft making inside the Royal Small Arms Factory at Enfield and the Royal Arsenal, Woolwich.',
          '<span class="para-ref">[1.2]</span> Now came true <strong>mass production of weapons</strong>: factory lathes stamped tens of thousands of identical triggers and stocks cheaply. Meanwhile, Henry Bessemer’s 1856 process forged tough steel on a huge scale, ending brittle bursts and strengthening gun barrels.',
        ],
      },
      {
        stage: 2,
        date: '1800–1890',
        title: 'Rifles, Bullets & Breech-Loading Rapid Fire',
        tag: '🎯 LONG-RANGE ACCURACY',
        actor: 'British Rifle Regiments & Victorian Engineers',
        trigger: 'Minié Conical Bullet (1851) & Brass Cartridges, tripling lethal infantry range.',
        desc: 'rifles • bullets • Minié ball • percussion caps • breech-loading',
        connective: 'Put 600-yard pinpoint accuracy and six-round-a-minute breech speed in ordinary soldiers’ hands.',
        question: 'How did rifles, new bullets, and breech-loading transform infantry combat?',
        level_4:
          'Spiral-grooved rifles teamed with hollow Minié bullets doubled range accurately to 600 yards, while 1860s brass cartridges and breech-loading Snider-Enfields let prone infantry shoot cleanly in rain.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Firearms Revolution (1800–1900)',
          title: 'Four Step-Changes From Smoothbore Musket to Maxim Gun',
          default_index: 0,
          caption: 'Track how four technical leaps lifted infantry lethality tenfold inside a single Victorian lifetime.',
          so_what: 'Infantry no longer had to stand shoulder-to-shoulder trading blind 80-yard volleys; hidden prone riflemen dominated open ground.',
          steps: [
            {
              tab_label: '1. Percussion Cap',
              date: '1830s',
              badge: 'Weatherproof Spark',
              color: '#b45309',
              title: 'Copper Percussion Caps Replace Flint Sparks',
              prose: 'Sensitive copper caps popped cleanly when struck by the hammer even in drizzle, cutting Waterloo-era flint misfire rates down to nearly zero.',
            },
            {
              tab_label: '2. Minié Rifles',
              date: '1851–1854',
              badge: 'Spinning Accuracy',
              color: '#047857',
              title: 'Conical Lead Bullets Grip Rifled Barrels',
              prose: 'Spiral grooves spun bullets tightly like spinning rugby balls. French captain Claude-Étienne Minié invented hollow conical lead bullets that slid down fast yet expanded in flame to grip rifling.',
            },
            {
              tab_label: '3. Breech & Brass',
              date: '1866 Onward',
              badge: '6–10 Shots/Min',
              color: '#1d4ed8',
              title: 'Loading From the Rear While Lying Flat',
              prose: 'Metal brass cartridges packed primer, powder, and bullet in one shell. Breech-loading Snider and Martini-Henry rifles let infantry reload swiftly lying flat under cover.',
            },
            {
              tab_label: '4. Machine Guns',
              date: '1884 Maxim',
              badge: '500 Rounds/Min',
              color: '#b91c1c',
              title: 'Hiram Maxim’s Recoil-Powered Automatic Gun',
              prose: 'Using recoil gas to eject shells and feed cloth belts, Hiram Maxim’s 1884 single-barrel gun fired 500 bullets per minute—turning colonial and future European charges into slaughter.',
            },
          ],
        },
        vss_stat: 'Waterloo Musket: 80 yds -> 1853 Rifle: 600+ yds',
        vss_html:
          'Spiral-grooved <strong>rifles</strong> firing conical Minié <strong>bullets</strong> and 1860s brass breech cartridges tripled killing range and let troops reload while lying flat.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Until 1850, most British soldiers still fired inaccurate smoothbore Brown Bess muskets limited to eighty yards. Specialist Baker <strong>rifles</strong> were slow to load because hammering tight balls down spiral grooves took minutes. That changed when Claude-Étienne Minié’s hollow conical lead <strong>bullets</strong> dropped fast down barrels before expanding tightly on firing.',
          '<span class="para-ref">[2.2]</span> Issued widely in the 1853 Enfield rifle, spinning bullets stayed lethal past six hundred yards and shattered bones on impact. After 1866, brass cartridges enabled rear breech-loading Snider and Lee-Metford rifles. Troops stayed hidden lying flat behind ridges, firing up to ten aimed rounds per minute.',
        ],
      },
      {
        stage: 3,
        date: '1855–1900',
        title: 'Rifled Field Guns & Heavy Artillery',
        tag: '💥 TEN-KILOMETRE SHELLS',
        actor: 'Sir William Armstrong & Royal Artillery Gunners',
        trigger: 'Rifled Steel Barrels & Smokeless Powder, firing explosive shells miles unseen.',
        desc: 'field guns • heavy artillery • Armstrong gun • smokeless powder',
        connective: 'Turned close-range solid cannonballs into indirect ten-kilometre explosive bombardments.',
        question: 'How did field guns and heavy artillery evolve between 1700 and 1900?',
        level_4:
          'Cast steel barrels, rifled bores, breech-loading mechanisms like William Armstrong’s 1855 gun, recoil buffers, and explosive shells extended heavy artillery range from under a mile to ten kilometres.',
        image: '/images/warfare_british_society/l09_b1_armstrong_gun.jpg',
        image_alt: 'Victorian heavy rifled Armstrong breech-loading artillery cannon mounted on carriage',
        caption:
          'Rifled Armstrong breech-loading cannon built in Britain from the late 1850s: steel rifling doubled shell range and pinpoint accuracy (Public Domain).',
        vss_stat: '1815 Range: ~1,000 yds -> 1900 Range: 10 Kilometres',
        vss_html:
          'Bessemer steel and breech design transformed slow smoothbore <strong>field guns</strong> into long-range rifled <strong>heavy artillery</strong> lobbing explosive shells ten kilometres.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Between 1700 and 1900, the impact on warfare of changes in weaponry transformed cannons fastest. At Waterloo (1815), brass <strong>field guns</strong> fired barely 1,000 yards. From 1855, William Armstrong’s field gun combined rifled steel barrels with breech-loading for far longer accuracy.',
          '<span class="para-ref">[3.2]</span> Recoil buffers stopped cannon jumping out of aim, while smokeless cordite kept defenders invisible without white smoke clouds betraying their firing spot. By 1900, <strong>heavy artillery</strong> range grew from roughly 1,000 yards to around 10 kilometres out of sight.',
        ],
      },
      {
        stage: 4,
        date: '1854–1900',
        title: 'Steam-Powered Transport & Industrial Supply',
        tag: '🚂 RAIL & STEAMSHIPS',
        actor: 'Royal Navy Steamer Crews & Railway Navvies',
        trigger: 'Steamships & Military Railways (1855), pouring troops and munitions rapidly overland.',
        desc: 'steam-powered transport • Balaclava railway • logistics',
        connective: 'Cut ocean supply voyages from months to weeks and hauled heavy shells straight to front camps.',
        question: 'How did steam transport reshape military logistics in the nineteenth century?',
        level_4:
          'Steamships carried reinforcements to Crimea in two weeks regardless of headwinds, while railways like the 1855 Grand Crimean Central Railway hauled heavy siege artillery and winter rations rapidly inland.',
        image: '/images/warfare_british_society/l09_b4_balaclava_railway_1855.jpg',
        image_alt: 'Roger Fenton 1855 photograph showing steam railway tracks, supply wagons, and cargo crates on Balaclava pier in Crimea',
        caption:
          'Roger Fenton’s 1855 photograph of Balaclava harbour: British civil railway engineers laid steam tracks up from docks straight to Sevastopol trenches (LOC, Public Domain).',
        vss_stat: '1855 Balaclava Railway • Telegraph Orders in Minutes',
        vss_html:
          '<strong>Steam-powered transport</strong>—iron steamships and the 1855 Balaclava railway—carried tonnes of shells, winter huts, and troops reliably to distant Victorian fronts.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Napoleon’s armies still marched on foot behind horse wagons, just like medieval soldiers. Between 1840 and 1900, coal-fired <strong>steam-powered transport</strong> shattered those ocean supply limits. Iron steamships carried troops safely across the Mediterranean in two weeks regardless of headwinds, while electric telegraphs sped orders from London.',
          '<span class="para-ref">[4.2]</span> On land, railways brought winter rations and shells inland. After muddy hills starved pack horses trying to drag heavy siege shells from Balaclava port in 1854, Samuel Morton Peto built the Grand Crimean Central Railway. Still, vast armies grew tied closely to railheads and fragile track supplies.',
        ],
      },
      {
        stage: 5,
        date: '1815–1900',
        title: 'Composition Shift & the Decline of the Cavalry',
        tag: '🐎 CAVALRY OBSTACLES',
        actor: 'Nineteenth-Century Infantry & Outpaced Horsemen',
        trigger: 'Rifled Firepower & Maxim Guns, making mounted horse charges suicidal.',
        desc: 'continuity & change • composition of the army • decline of the cavalry',
        connective: 'Shrunk horsemen from decisive battle winners into vulnerable scouts dismounting to fight.',
        question: 'Why did the cavalry steadily decline between 1700 and 1900?',
        level_4:
          'Although cavalry lasted in small numbers for reconnaissance and colonial charges, longer-range Minié rifles, breech-loaders, heavy artillery, and Maxim machine guns caused the decline of the cavalry as battle winners.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: '1700–1900 Force Balance',
          title: 'Why Did Cavalry Decline as Infantry Remained Dominant?',
          default_index: 0,
          caption: 'Compare the steady 75% infantry backbone against lethal industrial inventions that sidelined horse charges.',
          so_what: 'By 1900, riders traded scarlet splendour for khaki uniforms and fought primarily as mobile dismounted scouts.',
          steps: [
            {
              tab_label: '1. Infantry Continuity',
              date: '1700–1900',
              badge: '~75%+ Majority',
              color: '#1d4ed8',
              title: 'Foot Soldiers Still Anchor Three-Quarters of Ranks',
              prose: 'Across two full centuries of change in army composition, foot soldiers continued supplying roughly three-quarters of British manpower, backed at Waterloo in 1815 by heavy horse against shaky lines.',
            },
            {
              tab_label: '2. Lethal Firepower Wall',
              date: 'By 1899',
              badge: '500 Rounds/Min',
              color: '#b91c1c',
              title: 'Rifles, Artillery & Maxim Guns Shatter Charges',
              prose: 'By 1900, tall horses and riders became helpless open targets, cut down from over 1,000 yards by long-range rifles, heavy shells, and Maxim guns firing 500 bullets a minute.',
            },
            {
              tab_label: '3. Boer War Reality',
              date: '1899–1902',
              badge: 'Khaki Adaptations',
              color: '#047857',
              title: 'Scarlet Swapped for Mounted Infantry Scouts',
              prose: 'Facing smokeless Mauser fire in South Africa, British cavalrymen shed bright scarlet tunics for khaki camouflage and increasingly dismounted to scout and shoot on foot.',
            },
          ],
        },
        vss_img: '/images/warfare_british_society/atlas/wb_atlas_era_3_industrial_1700_1900.svg',
        vss_stat: 'Cavalry Cut Below ~10% by 1900 • Infantry Still ~75%+',
        vss_html:
          'Although infantry remained the largest army branch in <strong>composition of the army</strong>, rifled firepower and Maxim guns triggered the fatal <strong>decline of the cavalry</strong>.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Tracking <strong>continuity & change</strong> in <strong>composition of the army</strong> from 1700 to 1900 shows foot infantry still filling three-quarters of British forces. Back at Waterloo in 1815, heavy cavalry could still shatter broken units when smoothbore volleys missed.',
          '<span class="para-ref">[5.2]</span> By 1900, however, the steady <strong>decline of the cavalry</strong> had arrived. Tall targets on horses were cut down from 1,000+ yards by rifles, Maxim guns firing 500 rounds a minute, and artillery shells. In the 1899–1902 Boer War, riders swapped scarlet uniforms for khaki and fought largely as mobile mounted infantry scouts.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Source A: Engineering Diagram of Hiram Maxim’s Automatic Gun (c1884–1911)',
        type: 'visual',
        image: '/images/warfare_british_society/l09_src_a_maxim_machine_gun.jpg',
        image_alt: 'Technical cross-section cutaway diagram of the Victorian Maxim recoil-operated machine gun water jacket and belt mechanism',
        caption: 'Technical mechanism diagram of Hiram Maxim’s 1884 water-cooled automatic machine gun, capable of 500–600 rounds a minute (Public Domain).',
        provenance: 'Encyclopaedia Britannica (1911 edition) technical mechanical illustration of the Victorian 1884–95 Maxim recoil machine gun.',
        question_badge: 'Industrial Impact',
        question: 'How does Source A show why industrial engineering sealed the decline of massed cavalry charges after 1884?',
        model_answer:
          'Source A displays complex brass-fitted recoil springs, belt feeds, and water-cooling jackets allowing one gun crew to fire 500 bullets a minute continuously, obliterating charging riders before they closed within hundreds of yards.',
        context: 'Notice some senior British generals in 1900 still distrusted machine guns as ungentlemanly, keeping just two guns per infantry battalion until 1914.',
        discussion_prompt: 'Why did aristocratic Victorian officers resist giving infantry battalions dozens of Maxim machine guns despite clear battlefield proof?',
      },
      {
        letter: 'B',
        title: 'Source B: Sir William Howard Russell Reports Rifled Firepower at Balaclava (1854)',
        type: 'text',
        quote:
          'The Highlanders stood in a thin red streak tipped with a line of steel, firing their new Minié rifles with calm steadiness at distances that struck Russian horses down before a sabre ever touched a kilt.',
        provenance: 'Dispatch to The Times by war correspondent William Howard Russell, October 1854 (adapted).',
        question_badge: 'Change Over Time',
        question: 'How does Source B prove the Minié rifle had already altered the balance between infantry and cavalry by 1854?',
        model_answer:
          'Russell describes just two thin infantry ranks—without forming a four-deep Waterloo square—halting charging Russian horsemen safely from long distance thanks to the new Minié rifle’s extended range and accuracy.',
        context: 'Notice that at Balaclava the 93rd Highlanders stayed in line rather than forming square because Russian cavalry broke early under long-range Minié fire.',
        discussion_prompt: 'Why did two ranks of soldiers standing in line seem daring in 1854 compared with Duke of Wellington’s tactics in 1815?',
      },
      {
        letter: 'C',
        title: 'Source C: British War Office Inquiry on Army Transport in Crimea (1855)',
        type: 'text',
        quote:
          'For want of a metalled track from Balaclava port, hundreds of horses dropped dead hauling single cannon barrels up freezing mud lanes until Mr Peto’s railway engines dragged thirty tons cleanly uphill before breakfast.',
        provenance: 'Adapted from Parliamentary McNeill-Tulloch Commission Evidence on Crimean Logistics, 1855–56.',
        question_badge: 'Cause & Consequence',
        question: 'What crucial lesson about industrialisation and logistics does Source C highlight from the Crimean winter?',
        model_answer:
          'Source C proves horse wagons broke down completely under the weight of modern industrial siege artillery, showing Victorian armies needed steam railways from base ports straight to the front line.',
        context: 'Britain’s War Office later created dedicated supply and transport branches so civilian railways did not have to rescue starving soldiers mid-siege.',
        discussion_prompt: 'How did telegraph wires and steam railways create a double edge for nineteenth-century generals far from London?',
      },
      {
        letter: 'D',
        title: 'Source D: The Royal Small Arms Factory, Enfield Lock',
        type: 'visual',
        image: '/images/warfare_british_society/l09_src_d_enfield_factory_1860.jpg',
        image_alt: 'Red-brick Victorian brick factory frontage and clocktower of the Royal Small Arms Factory beside Enfield Lock canal',
        caption: 'The Royal Small Arms Factory at Enfield Lock: powered by steam engines and canal barges to churn out identical rifles on industrial assembly lines (CC BY-SA 2.0).',
        provenance: 'Historic Victorian brick machine-shop complex built in 1855–58 beside the River Lee Navigation at Enfield, north London.',
        question_badge: 'Site Significance',
        question: 'How does Source D help explain why Britain could equip large global armies far more cheaply by the 1860s?',
        model_answer:
          'Built alongside canals with tall steam-engine chimneys, Enfield replaced scattered cottage craft gunsmiths with unified factory assembly lines capable of producing over 1,000 standardised rifles weekly.',
        context: 'Machines copied American "interchangeable parts" jigs, meaning a broken lock from one Enfield rifle swapped straight onto another in seconds.',
        discussion_prompt: 'Why would interchangeable mass-produced gun parts save lives during long imperial campaigns months away from Britain?',
      },
      {
        letter: 'E',
        title: 'Source E: General Redvers Buller Reports Boer Smokeless Rifles in 1899',
        type: 'text',
        quote:
          'Our cavalry trotted across open veldt seeking smoke puffs to target; not a whiff of smoke rose anywhere, yet Boer Mauser bullets swept horses down at one thousand yards from hidden kopje rocks.',
        provenance: 'Adapted from British Field Despatches during the Second Boer War, December 1899.',
        question_badge: 'Source Utility',
        question: 'What new danger illustrated in Source E forced Britain’s army to give up bright scarlet tunics and traditional cavalry?',
        model_answer:
          'Smokeless cordite powder and magazine rifles hid shooters from sight at 1,000 yards, making brightly dressed riders and upright infantry effortless targets and forcing troops into dull khaki and cover.',
        context: 'Britain finally scrapped bright red field uniforms in favour of dusty brownish-green khaki after heavy 1899 losses.',
        discussion_prompt: 'Why did it take shock defeats in 1899 before traditional British officers gave up bright scarlet coats in battle?',
      },
    ],
    vocab: [
      { term: 'Industrialisation', definition: 'Rise of steam-powered factories, precision machine lathes, and cheap steel transforming how Britain built and transported weapons.' },
      { term: 'Mass production of weapons', definition: 'Manufacturing tens of thousands of identical rifles, cartridges, and shells rapidly using factory machines rather than hand filing.' },
      { term: 'Rifles', definition: 'Shoulder guns with spiral barrel grooves that spin bullets cleanly, tripling accuracy and killing range past 600 yards.' },
      { term: 'Minié bullet', definition: '1850s hollow-base conical lead bullet expanding in barrel flame to grip rifling without slowing muzzle loading.' },
      { term: 'Heavy artillery', definition: 'Long-range steel breech-loading cannon using explosive shells and recoil systems to bombard targets miles away.' },
      { term: 'Decline of the cavalry', definition: 'Steady shrinking of horsemen’s battlefield shock power against long-range rifles, artillery, and machine guns.' },
    ],
    vocab_cloze_text:
      'Victorian <strong>industrialisation</strong> powered factories at Enfield and Woolwich for the <strong>mass production of weapons</strong> using tough Bessemer steel. Grooved <strong>rifles</strong> firing expanding <strong>Minié bullet</strong> rounds and ten-kilometre steel <strong>heavy artillery</strong> combined with steam-powered transport to modernise supply—triggering the unstoppable <strong>decline of the cavalry</strong>.',
    do_now: [
      {
        q: 'Last Lesson Recall (KT 2.4): Why did Oliver Cromwell’s cavalry charge win the Battle of Naseby (1645) while Prince Rupert’s failed?',
        a: 'Cromwell halted and regrouped his Ironsides cleanly to hit Royalist infantry flanks, whereas Rupert rode off looting baggage.',
      },
      {
        q: 'Prior Unit Recall (KT 2.1): What replaced glowing match cords on English infantry muskets after 1660?',
        a: 'Spring-loaded flintlock mechanisms alongside socket bayonets.',
      },
      {
        q: 'Prior Unit Recall (KT 1.4): How far was an effective Waterloo Brown Bess smoothbore musket shot compared to an arrow?',
        a: 'Only about 80 yards accurately, whereas longbows reached over 200 yards.',
      },
    ],
    quiz: [
      { stage: 1, q: 'Why did handmade smoothbore muskets before 1800 cause severe supply headaches in wartime?', options: ['No two gun locks matched, so broken parts could not be swapped across rifles', 'Wooden handles burned after five shots', 'Gunpowder could not fit in sacks', 'Barrels needed silver polish'], a: 'No two gun locks matched, so broken parts could not be swapped across rifles', explanation: 'Industrial machine lathes introduced identical interchangeable parts.' },
      { stage: 1, q: 'Which famous north-London factory mass-produced Pattern 1853 rifles using steam machinery?', options: ['The Royal Small Arms Factory at Enfield', 'Portsmouth Dockyard Sail Loft', 'Coventry Cycle Shop', 'Birmingham Coal Exchange'], a: 'The Royal Small Arms Factory at Enfield', explanation: 'Enfield pioneered industrial mass production of British rifles.' },
      { stage: 1, q: 'Whose 1856 converter allowed Victorian foundries to pour strong steel cheaply for cannon and rails?', options: ['Henry Bessemer', 'Edward Cardwell', 'Lord Raglan', 'Sir Thomas Fairfax'], a: 'Henry Bessemer', explanation: 'The Bessemer steel process revolutionised strong rifled artillery barrels.' },
      { stage: 1, q: 'What stood beside Enfield in south-east London as Britain’s colossal artillery foundry?', options: ['The Royal Arsenal, Woolwich', 'Caernarfon Castle', 'Putney Church', 'Balaclava Harbour'], a: 'The Royal Arsenal, Woolwich', explanation: 'Woolwich Arsenal produced heavy guns and shells industrially.' },
      { stage: 2, q: 'Why had rifled muskets rarely been given to regular line troops before 1851?', options: ['Tight lead balls took minutes to hammer slowly down spiral grooves', 'Rifles exploded in winter fog', 'Parliament banned grooved barrels', 'Bayonets refused to fit them'], a: 'Tight lead balls took minutes to hammer slowly down spiral grooves', explanation: 'Traditional rifles fouled quickly and loaded far too slowly for battle lines.' },
      { stage: 2, q: 'How did the 1851 Minié bullet solve slow rifle loading?', options: ['A smaller bullet dropped fast down barrels, then expanded tightly at firing to grip grooves', 'It spun outside the barrel on string', 'It was loaded backwards with magnets', 'It needed zero gunpowder'], a: 'A smaller bullet dropped fast down barrels, then expanded tightly at firing to grip grooves', explanation: 'Gas pressure flared the hollow lead base snugly into spiral rifling.' },
      { stage: 2, q: 'How far did the Pattern 1853 Enfield rifle stay accurate compared with Waterloo’s 80-yard Brown Bess?', options: ['Up to 600+ yards', 'Only 25 yards', 'Over ten miles', 'Exact same 80 yards'], a: 'Up to 600+ yards', explanation: 'Spinning conical bullets tripled effective combat distances.' },
      { stage: 2, q: 'Why did rear breech-loading and brass cartridges after 1866 transform battlefield survival?', options: ['Soldiers could stay hidden lying flat while reloading at up to ten rounds a minute', 'Soldiers no longer needed metal barrels', 'Gunpowder made zero noise', 'Brass stopped bullets completely'], a: 'Soldiers could stay hidden lying flat while reloading at up to ten rounds a minute', explanation: 'Prone rapid reloading broke upright Napoleonic line formations.' },
      { stage: 3, q: 'How did William Armstrong’s 1855 field gun radically improve Victorian artillery?', options: ['It combined rifled steel barrels with breech-loading for far longer accuracy', 'It used steam boilers to drive horses', 'It shot stone balls from Edinburgh', 'It mounted on bicycles'], a: 'It combined rifled steel barrels with breech-loading for far longer accuracy', explanation: 'Armstrong rifled steel guns doubled range and accuracy.' },
      { stage: 3, q: 'What happened to maximum heavy artillery range between 1815 and 1900?', options: ['Grew from roughly 1,000 yards to around 10 kilometres', 'Shrank to 300 yards', 'Stayed identical', 'Reached 100 metres max'], a: 'Grew from roughly 1,000 yards to around 10 kilometres', explanation: 'Industrial steel and smokeless cordite pushed artillery beyond visual sightlines.' },
      { stage: 3, q: 'Why was smokeless cordite powder from the 1880s so dangerous for attacking troops?', options: ['Defenders stayed invisible without white smoke clouds betraying their firing spot', 'Cordite burned blue in rain', 'Rifles could shoot round corners', 'Horses sneezed silently'], a: 'Defenders stayed invisible without white smoke clouds betraying their firing spot', explanation: 'Invisible firing lines turned bright attacks into blind slaughter.' },
      { stage: 3, q: 'What invention kept late-Victorian field cannon from jumping backwards out of aim after firing?', options: ['Hydraulic recoil buffers', 'Leather sandals', 'Oak stakes driven behind wheels', 'Longbow ropes'], a: 'Hydraulic recoil buffers', explanation: 'Recoil cylinders kept barrels locked steadily on target.' },
      { stage: 4, q: 'How did steamships speed British overseas deployment during the 1854–56 Crimean War?', options: ['Carrying troops safely across the Mediterranean in two weeks regardless of headwinds', 'Rowing across the Channel in hours', 'Ferrying locomotives under water', 'Stopping French warships'], a: 'Carrying troops safely across the Mediterranean in two weeks regardless of headwinds', explanation: 'Steamships liberated military schedules from shifting sails.' },
      { stage: 4, q: 'Why did British civilian engineers build the Grand Crimean Central Railway in 1855?', options: ['Muddy hills starved pack horses trying to drag heavy siege shells from Balaclava port', 'Locals asked for passenger commuting trains', 'Parliament banned horses in winter', 'Cavalry wanted flat racing ground'], a: 'Muddy hills starved pack horses trying to drag heavy siege shells from Balaclava port', explanation: 'Heavy industrial ordnance simply overwhelmed animal carts.' },
      { stage: 4, q: 'What electrical Victorian invention allowed Downing Street to communicate with Crimea rapidly?', options: ['The electric telegraph cable', 'Radar towers', 'Wireless satellites', 'Morse signal balloons'], a: 'The electric telegraph cable', explanation: 'Undersea and overland telegraph lines sped commands and news reports home.' },
      { stage: 4, q: 'What new vulnerability emerged once nineteenth-century armies depended heavily on railways?', options: ['Vast armies grew tied closely to railheads and fragile track supplies', 'Soldiers forgot how to walk', 'Locomotives refused coal', 'Railways stopped ships sailing'], a: 'Vast armies grew tied closely to railheads and fragile track supplies', explanation: 'Beyond railway ends, wagons still slowed armies down.' },
      { stage: 5, q: 'Which combat branch still formed roughly three-quarters of British forces in 1900 despite huge tech change?', options: ['Foot infantry armed with rifles', 'Armoured knights', 'Artillery balloonists', 'Maxim gunners alone'], a: 'Foot infantry armed with rifles', explanation: 'Infantry remained the backbone of army composition throughout c1700–c1900.' },
      { stage: 5, q: 'Why did cavalry decline steadily as a battle-winning weapon by 1900?', options: ['Tall targets cut down at 1,000+ yards by rifles, Maxim guns, and shells', 'No horses existed in rural Britain', 'Cavalry refused to wear boots', 'Pikes returned in 1890'], a: 'Tall targets cut down at 1,000+ yards by rifles, Maxim guns, and shells', explanation: 'Rapid-fire weapons made classic horse charges suicidal.' },
      { stage: 5, q: 'During the 1899–1902 Boer War, how did surviving British mounted regiments adapt?', options: ['Swapped scarlet uniforms for khaki and fought largely as mobile mounted infantry', 'Mounted Maxim guns on saddles', 'Charged kopjes waving tall lances in full plate', 'Disbanded completely inside London'], a: 'Swapped scarlet uniforms for khaki and fought largely as mobile mounted infantry', explanation: 'Mounted rifle tactics replaced glorious sword charges.' },
      { stage: 5, q: 'How many bullets per minute could Hiram Maxim’s 1884 automatic machine gun fire?', options: ['Roughly 500 to 600 rounds per minute', '10 rounds per minute', '30 rounds per hour', '2,500 bullets every second'], a: 'Roughly 500 to 600 rounds per minute', explanation: 'Belt-fed water-cooled automatic fire transformed battlefield defensive odds.' },
    ],
    exam_practice: {
      q3: {
        comp: 'difference',
        question: 'Explain one way in which army transport and supply changed between c1700 and c1900.',
        model:
          'In c1700, British forces relied completely on slow marching boots, pack horses, and wind-dependent sailing vessels, whereas by c1900 industrialisation introduced iron steamships and military railways like the 1855 Balaclava line capable of hauling massive artillery shells and troops rapidly regardless of wind or mud.',
        tier_2m:
          'In 1700 armies used only horses, wagons, and sailing ships, while by 1900 industrial steamships and railways carried supplies quickly.',
      },
      q5: {
        question: '‘Industrialisation was the main reason why warfare changed in the years c1700–c1900.’ How far do you agree? Explain your answer.',
        stimulus: ['steam-powered transport', 'mass production of weapons'],
        tier_l1:
          'I agree because factories made millions of better guns and steam trains moved troops and supplies way faster than horses could before.',
        tier_l2:
          'Steam-powered transport like railways in the Crimea moved food and heavy guns fast. Mass production at Enfield made identical rifles cheaply. However, Cardwell’s army reforms also improved recruitment and soldier life.',
        tier_l4:
          '<p>Industrialisation was overwhelmingly the primary engine transforming warfare between 1700 and 1900, directly reshaping both what soldiers carried and how whole campaigns were supplied.</p><p>First, the <strong>mass production of weapons</strong> using steam lathes at Woolwich and Enfield, combined with Henry Bessemer’s 1856 cast steel, put standardised Minié rifles, brass breech-loaders, Maxim guns, and ten-kilometre rifled heavy artillery into ordinary soldiers’ hands—causing the steady decline of the cavalry against long-range fire.</p><p>Second, <strong>steam-powered transport</strong> ended centuries of wind and mud limits: steamships crossed seas in weeks while military railways—starting with Balaclava’s 1855 supply track—delivered giant explosive shells faster than horse teams ever managed.</p><p>Yet from own knowledge, <strong>scientific chemistry and government reform</strong> mattered alongside factories: smokeless cordite and explosive shells did not build themselves from railways alone, while Edward Cardwell’s 1870s army reforms professionalised training and abolished purchased commissions so industrial armies were led more capably.</p><p>Overall, while Cardwell’s administrative reforms changed army organisation, it was industrialised steel, factories, and steam power that fundamentally revolutionised battlefield lethality by 1900.</p>',
      },
    },
    four_corners: [
      {
        statement: 'The Minié rifle and breech-loading firearms did more than heavy artillery to drive the cavalry off the battlefield.',
        for_arg: 'Ordinary riflemen shooting accurately from 600 to 1,000 yards while lying hidden broke charging horsemen cheaply everywhere.',
        against_arg: 'Ten-kilometre steel field artillery and Maxim automatic guns turned open slopes into impassable death zones long before riders sighted infantry.',
      },
    ],
    standoff: {
      prompt: 'Was Britain’s War Office quick or dangerously slow to adopt industrial weapons after 1850?',
      side_a: 'Quick — Britain rapidly led adoption of Pattern 1853 rifles, Armstrong steel cannon, steamships, and Balaclava tracks.',
      side_b: 'Dangerously slow — Generals clung to scarlet uniforms, cavalry prestige, and barely two Maxims per battalion until Boer War shocks.',
    },
    concept_focus: 'Industrialisation, mass production, Bessemer steel, rifles & Minié bullets, heavy artillery, steam logistics & cavalry decline',
  },
  {
    id: 'lesson_3_2',
    num: '10',
    ktNum: 3,
    prefix: 'KT 3.2',
    thematic_strand: 'Recruitment, Media & Society',
    title: 'KT 3.2: Cardwell’s Army Reforms, Civilians & War Reporting, c1700–c1900',
    enquiry: 'How did Cardwell’s reforms, newspaper reporting, and photography transform the Victorian army and public attitudes?',
    datesBadge: 'c1700–c1900',
    topicLabel: 'Era 3 (c1700–c1900): Warfare in the Eighteenth and Nineteenth Centuries',
    specification_anchor:
      'KT3.2 The experience of war: recruitment and training (Cardwell’s army reforms and professionalisation); impact on civilians (recruitment and requisitioning); impact on popular attitudes of newspaper reporting and photography in the Crimean and Boer Wars.',
    learning_objective:
      'Evaluate Cardwell’s 1868–74 reforms in ending commission-buying and flogging, trace changing civilian burdens, and analyse how Crimean and Boer War press reporting and photography reshaped public attitudes.',
    banner_image: '/images/warfare_british_society/l10_banner_fenton_van_1855.jpg',
    banner_caption:
      'Roger Fenton’s horse-drawn Photographic Van in Crimea (1855), bringing the first wartime camera plates to British living rooms (LOC, Public Domain).',
    bridges: ['18c Harsh Conditions', 'Cardwell Reforms', 'Professional Army', 'Crimean Reporting', 'Boer War Shock'],
    stages: [
      {
        stage: 1,
        date: '1700–1868',
        title: 'Volunteer Recruitment, Harsh Discipline & Purchased Ranks',
        tag: '🥁 KING’S SHILLING & LASH',
        actor: 'Recruiting Sergeants & Aristocratic Officers',
        trigger: 'Crimean Humiliation & Indian Mutiny, exposing poorly run amateur command.',
        desc: 'pre-Cardwell recruitment • purchase of commissions • flogging • 21-year service',
        connective: 'Kept redcoat conditions miserable while letting wealthy dukes buy officer ranks outright.',
        question: 'Why did British recruitment and leadership face criticism before 1870?',
        level_4:
          'Before 1870, poor soldiers tricked into taking the King’s Shilling signed up for twenty-one years on low pay under brutal flogging, while untrained aristocrats bought senior officer commissions with cash.',
        image: '/images/warfare_british_society/l10_b1_edward_cardwell.jpg',
        image_alt: 'Victorian portrait of Secretary of State for War Edward Cardwell seated in black suit',
        caption:
          'Secretary of State for War Edward Cardwell, whose 1868–74 reforms ended purchased commissions, halted peacetime flogging, and reorganised regiments (Public Domain).',
        vss_stat: 'Up to 21 Years Service • Up to 1,000 Lashes (Until 1829)',
        vss_html:
          'Pre-1870 <strong>recruitment</strong> trapped desperate men in miserable twenty-one-year terms under the lash while wealthy gentlemen bought command—exposing failures in Crimea.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Before 1870, Britain avoided conscription and relied on volunteer <strong>recruitment</strong>. Recruiting sergeants tricked poor men into twenty-one years (later twelve years) inside grim barracks, keeping redcoat conditions miserable. Harsh flogging, low pay, and heavy barrack drinking bred rough reputations.',
          '<span class="para-ref">[1.2]</span> Worse still, aristocratic officer command stayed blocked by wealth. Dukes simply bought army commissions openly with thousands of pounds—an amateur command exposed badly in Crimean humiliation and Indian Mutiny shocks before Prussia’s rapid industrialised victory over France.',
        ],
      },
      {
        stage: 2,
        date: '1868–1881',
        title: 'Cardwell’s Army Reforms & Professionalisation',
        tag: '⚙️ CARDWELL REFORMS',
        actor: 'War Secretary Edward Cardwell',
        trigger: '1870 Enlistment & 1871 Purchase Abolition, building trained county reserves.',
        desc: 'Cardwell’s army reforms • professionalisation • short service • Sandhurst',
        connective: 'Made soldiering respectable, ended bought promotions, and linked regiments to local county depots.',
        question: 'How did Cardwell’s reforms professionalise recruitment and officer training?',
        level_4:
          'Cardwell’s army reforms abolished peacetime flogging (1868) and purchase of commissions (1871), cut enlistment to six years active plus six in reserve, and tied twin battalions to county depots.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Five Modernisation Pillars',
          title: 'What Edward Cardwell Actually Changed (1868–1874)',
          default_index: 0,
          caption: 'Step through how Cardwell ended ancient corruption and transformed soldier conditions and reserve size.',
          so_what: 'Cardwell doubled Britain’s pool of trained reserves while lifting soldier respectability—yet kept officer pay too low to shut out wealth completely.',
          steps: [
            {
              tab_label: '1. End Flogging',
              date: '1868 Law',
              badge: 'Soldier Dignity',
              color: '#047857',
              title: 'Peacetime Flogging & Branding Abolished',
              prose: 'Cardwell banned flogging in peacetime barracks in 1868 (and ended branding deserters with hot irons in 1871), persuading sober working men the Army was no longer brutal slavery.',
            },
            {
              tab_label: '2. End Purchase',
              date: '1871 Royal Warrant',
              badge: 'Merit Entry',
              color: '#1d4ed8',
              title: 'Purchase of Officer Commissions Scrapped',
              prose: 'Cardwell ended paying cash for promotions in 1871 despite furious House of Lords resistance, forcing cadets to pass exams at Sandhurst or Woolwich and attend Camberley Staff College.',
            },
            {
              tab_label: '3. Short Service',
              date: '1870 Enlistment Act',
              badge: '6 + 6 Reserve',
              color: '#b45309',
              title: 'Six Years Regular + Six Years Paid Reserve',
              prose: 'Instead of losing men until middle age, the 1870 Army Enlistment Act cut service to six years active duty followed by six years in paid civilian Reserve ready for wartime call-up.',
            },
            {
              tab_label: '4. County Regiments',
              date: '1871–1881',
              badge: 'Local Pride',
              color: '#6d28d9',
              title: 'Linked Twin Battalions & Home Barracks',
              prose: 'Regiments linked one battalion serving overseas in India with a twin battalion training at home inside named local depots like Aldershot, Hampshire, or Yorkshire—sparking strong county loyalty.',
            },
          ],
        },
        vss_stat: '1870 Six-Year Service • 1871 Purchase Abolished',
        vss_html:
          '<strong>Cardwell’s army reforms</strong> modernised recruitment and <strong>training of combatants</strong> by ending bought commissions (1871), banning peacetime flogging, creating short 6+6 reserves, and linking county depots.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> War Secretary Edward Cardwell launched <strong>Cardwell’s army reforms</strong> from 1868 to 1874. He banned peacetime flogging in 1868 and ended unfair ration stoppages. His 1870 Enlistment Act created short 6-year active service followed by 6 paid years in civilian Reserve.',
          '<span class="para-ref">[2.2]</span> To boost <strong>professionalisation</strong> and the <strong>training of combatants</strong>, Cardwell bypassed the Lords in 1871 to end the purchase of officer commissions. Cadets now passed exams at Sandhurst. Linking twin battalions to county depots meant soldiers served proudly beside neighbours from their home county rather than random strangers.',
        ],
      },
      {
        stage: 3,
        date: '1700–1900',
        title: 'Impact on Civilians: Indirect Tax & Imperial Shield',
        tag: '💷 TAXES & MILITIAS AT HOME',
        actor: 'British Taxpayers, Income Tax Payers & Militia Families',
        trigger: '1799 Income Tax & Militia Ballots, keeping French fighting mostly off British shores.',
        desc: 'impact on civilians • recruitment • requisitioning • income tax',
        connective: 'Spared mainland homes direct battle plunder while introducing Income Tax and French invasion alerts.',
        question: 'How did the civilian experience of war shift between 1700 and 1900?',
        level_4:
          'Apart from Jacobite clashes ending at Culloden (1746), Britain escaped battles on home soil; civilians felt war mainly through William Pitt’s 1799 Income Tax, Napoleonic militia ballots, and war-industry wages.',
        image: '/images/warfare_british_society/l10_src_c_iln_crimean_war.jpg',
        image_alt: '1855 tinted lithograph by William Simpson inside Scutari Barrack Hospital showing Florence Nightingale tending wounded soldiers',
        caption:
          'William Simpson’s 1855 lithograph inside Scutari hospital: vivid Crimean press pictures stirred Victorian public sympathy and volunteer nursing (Wellcome, CC BY 4.0).',
        vss_stat: 'Zero Post-1746 Mainland Battles • 1799 Income Tax Born',
        vss_html:
          'Between 1700 and 1900, British civilians escaped home battlefields after 1746—feeling war instead via militia <strong>recruitment</strong>, rare <strong>requisitioning</strong>, and 1799 Income Tax.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Between 1700 and 1900, mainland Britons escaped direct battles after the Battle of Culloden (1746). Harsh domestic <strong>requisitioning</strong> of family beds or horses stopped after 1700. Paid contracts and barracks out on Aldershot moors kept troops clear of village cottages.',
          '<span class="para-ref">[3.2]</span> Still, war touched pockets and worries deeply. William Pitt launched Income Tax in 1799 to fund war against France, while county ballots drafted civilians into local militias and coastal volunteer corps. Later, peace after 1815 brought sudden mass unemployment and falling iron or cloth orders when war stopped.',
        ],
      },
      {
        stage: 4,
        date: '1854–1856',
        title: 'Crimean War Reporting & Roger Fenton’s Camera',
        tag: '📰 BIRTH OF WAR CORRESPONDENTS',
        actor: 'William Howard Russell & Photographer Roger Fenton',
        trigger: 'Electric Telegraph & Newspapers (1854), exposing frozen, neglected troops at home.',
        desc: 'newspaper reporting • photography • Crimean War • W.H. Russell • Roger Fenton',
        connective: 'Forced ministers to resign by showing middle-class readers raw failure behind heroic victories.',
        question: 'How did war reporting and photography alter attitudes in the Crimean War?',
        level_4:
          'Times reporter William Howard Russell telegraphed uncensored horrors of starving, cold troops from Crimea, sparking fury that forced Prime Minister Aberdeen out and backed Florence Nightingale’s nurses, while Fenton’s photos omitted dead bodies.',
        image: '/images/warfare_british_society/l10_cameo_wh_russell.jpg',
        image_alt: 'Roger Fenton 1855 portrait photograph of The Times correspondent William Howard Russell seated in Crimea',
        caption:
          'Roger Fenton’s 1855 portrait of Times correspondent William Howard Russell, whose blunt uncensored telegrams shocked London over Crimean incompetence (Public Domain).',
        vss_stat: '1854 Times Expose -> 1855 PM Aberdeen Resigns',
        vss_html:
          'Uncensored <strong>newspaper reporting</strong> by William Howard Russell and early <strong>photography</strong> in the nineteenth <strong>century</strong>—<strong>exemplified</strong> in Crimea—toppled Aberdeen’s government.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> The growth of newspaper reporting and photography in the nineteenth century reshaped public mood. Until 1850, Britons read polished official letters weeks late. During the Crimean War, telegraph wires carried <em>The Times</em> journalist William Howard Russell’s uncensored dispatches straight from trenches to breakfast tables.',
          '<span class="para-ref">[4.2]</span> Russell exposed starving redcoats and filthy Scutari wards; public outrage forced Prime Minister Lord Aberdeen’s government to resign and backed Florence Nightingale. Queen Victoria sent photographer Roger Fenton to Crimea, yet slow wet glass plates needed stillness, plus royal patrons wanted calm reassuring pictures.',
        ],
      },
      {
        stage: 5,
        date: '1899–1902',
        title: 'Jingoism to Shock: Newspaper Reporting in the Boer War',
        tag: '🗞️ IMPERIAL PRESS & CONSCIENCE',
        actor: 'Daily Mail Editors, Emily Hobhouse & Boer Civilians',
        trigger: 'Mass Penny Newspapers & Kodak Cameras (1899), shifting patriotism into moral shame.',
        desc: 'Boer War • popular attitudes • Emily Hobhouse • jingoism',
        connective: 'Whipped up street jingoism at outbreak before exposing British concentration camp deaths.',
        question: 'How did Boer War press coverage turn celebration into moral outrage?',
        level_4:
          'Mass-market penny papers like the Daily Mail first stoked loud pro-war jingoism over Mafeking’s relief (1900), yet Emily Hobhouse’s stark camp testimonies and photos horrified voters over 28,000 dead Boer civilians.',
        image: '/images/warfare_british_society/l10_b3_fenton_valley_shadow_death.jpg',
        image_alt: 'Roger Fenton 1855 sepia photograph of barren stony Crimean gully littered with iron cannonballs',
        caption:
          'Roger Fenton’s iconic 1855 photograph Valley of the Shadow of Death: slow early wet-plate cameras forced him to shoot barren artillery hills without live combat (LOC, Public Domain).',
        vss_img: '/images/warfare_british_society/atlas/wb_atlas_era_3_industrial_1700_1900.svg',
        vss_stat: '1900 Mafeking Jingoism vs 28,000 Boer Camp Deaths',
        vss_html:
          'Impact on <strong>popular</strong> attitudes in the Crimean and Boer <strong>Wars</strong> saw penny papers whip up jingoism before <strong>Emily Hobhouse</strong> exposed tragic camp deaths.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> By the Crimean and Boer Wars (1899–1902), impact on popular attitudes ran wider still. Exemplified in cheap penny papers like the <em>Daily Mail</em>, early Boer reporting pumped up loud street jingoism as crowds cheered Mafeking’s relief wildly.',
          '<span class="para-ref">[5.2]</span> Yet popular attitudes swung back toward shock. Britain crushed guerrillas by burning farms and locking ~100,000 families inside cramped camps where ~28,000 died of disease, as Emily Hobhouse exposed. Worse, over half of eager working-class volunteers failed basic height and teeth fitness tests.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Source A: British Infantry Digging Trenches During the Boer War (c1900)',
        type: 'visual',
        image: '/images/warfare_british_society/l10_src_a_boer_war_khaki.jpg',
        image_alt: 'Archival 1900 photograph showing British khaki soldiers wearing sun helmets digging earth trenches in South Africa',
        caption: 'Hand-held film camera photograph showing British soldiers in neutral khaki uniforms digging South African defensive trenches around 1900 (Public Domain).',
        provenance: 'Contemporary South African War press photograph taken c1900 with lightweight dry-plate/film press equipment.',
        question_badge: 'Change in Media',
        question: 'How does Source A illustrate changes in BOTH military uniform tactics AND wartime photography since Fenton’s 1855 work?',
        model_answer:
          'Source A shows British soldiers abandoning scarlet coats for dusty khaki camouflage and trench cover against smokeless rifles, while faster shutter film captured soldiers actively working instead of posing stiffly like Fenton’s 1855 prints.',
        context: 'Notice fast portable cameras meant generals could no longer hide messy front-line realities as easily once correspondents reached combat zones.',
        discussion_prompt: 'Why did war correspondents in 1900 often need army military passes—unlike W.H. Russell wandering almost unrestricted in 1854?',
      },
      {
        letter: 'B',
        title: 'Source B: William Howard Russell Exposed Crimean Winter Neglect (Dec 1854)',
        type: 'text',
        quote:
          'The men are dying down to skeletons before our eyes in ragged trousers; mountains of warm woollen coats lie rotting untouched inside Balaclava store-ships while officials wrangle over signatures.',
        provenance: 'Dispatch printed in The Times, 23 December 1854, by war correspondent William Howard Russell.',
        question_badge: 'Public Impact',
        question: 'Why did Source B cause a far greater political earthquake in London than critical soldiers’ letters had during Waterloo?',
        model_answer:
          'Telegraph wires carried Russell’s uncensored accusations straight into national newspapers within days, galvanising middle-class voters to overthrow Lord Aberdeen’s ministry and demand professional army reform.',
        context: 'Official Army Commander Lord Raglan bitterly complained Russell revealed vital military weakness directly to Russian intelligence.',
        discussion_prompt: 'Should war journalists report military muddles freely in wartime, or does press censorship protect lives on active service?',
      },
      {
        letter: 'C',
        title: 'Source C: House of Commons Debate on Abolishing Commission Purchase (1871)',
        type: 'text',
        quote:
          'No army led by wealth instead of science can endure modern warfare; let entry to command rest on examination, merit, and regimental service rather than rich fathers’ purses.',
        provenance: 'Adapted parliamentary speech by War Secretary Edward Cardwell introducing Army Regulation reform, March 1871.',
        question_badge: 'Author’s Purpose',
        question: 'According to Source C, what external and domestic pressures made Cardwell’s 1871 reforms urgent?',
        model_answer:
          'After watching scientifically trained German officers crush France in 1870–71, Cardwell argued Britain could no longer trust wealthy untrained aristocrats who merely purchased ranks.',
        context: 'Angry Conservative peers blocked Cardwell’s Bill in the House of Lords until Prime Minister Gladstone abolished purchase directly via Queen Victoria’s Royal Warrant.',
        discussion_prompt: 'Why did noble Lords fight so furiously to keep paying thousands of pounds for army officer ranks in 1871?',
      },
      {
        letter: 'D',
        title: 'Source D: Emily Hobhouse’s Report on Bloemfontein Camp (1901)',
        type: 'text',
        quote:
          'In this scorching camp sit frightened women and babies crammed in torn bell tents with foul water and barely any soap; typhoid and measles sweep through them while London papers celebrate distant glory.',
        provenance: 'Report of a Visit to the Camps of Women and Children in the Cape and Orange River Colonies by English campaigner Emily Hobhouse, June 1901.',
        question_badge: 'Multi-Perspective Voice',
        question: 'What does Source D reveal about civilian victims and British moral attitudes during the Second Boer War?',
        model_answer:
          'Hobhouse exposes the terrible human cost of Britain’s scorched-earth anti-guerrilla camps on Boer women and children—showing independent women investigators challenged triumphant newspaper jingoism at home.',
        context: 'Horrified Opposition leader Sir Henry Campbell-Bannerman asked "when is a war not a war?"—and condemned "methods of barbarism."',
        discussion_prompt: 'How did the rise of mass newspapers help BOTH pro-war jingoism AND campaigns like Emily Hobhouse’s?',
      },
      {
        letter: 'E',
        title: 'Source E: Recruitment Poster / Testimony on Unfit Urban Volunteers (1900)',
        type: 'text',
        quote:
          'In Manchester recruitment rooms, out of eleven thousand eager young city volunteers coming forward to serve against the Boers, eight thousand failed the basic medical test for chest size, bad teeth, or stunted legs.',
        provenance: 'Official Army Inspector-General Recruitment Report figures cited to the Inter-Departmental Committee on Physical Deterioration, 1903.',
        question_badge: 'Social Impact',
        question: 'How does Source E link nineteenth-century military recruitment directly to early 1900s British social reform?',
        model_answer:
          'High medical rejection rates among industrial city recruits during the Boer War alarmed British leaders into realising slum poverty threatened national security, motivating Liberal free school meals after 1906.',
        context: 'Notice how mass army medical records accidentally created one of Victorian Britain’s starkest poverty surveys.',
        discussion_prompt: 'Why did failing physical checks among Boer War volunteers worry politicians far more than charitable reports from Whitechapel ever had?',
      },
    ],
    vocab: [
      { term: 'Cardwell’s army reforms', definition: 'Major 1868–74 overhaul by War Secretary Edward Cardwell ending commission purchase, banning peacetime flogging, and creating short-service reserves.' },
      { term: 'Professionalisation', definition: 'Turning British officer command from wealth-bought status into trained, exam-qualified careers at Sandhurst and Staff College.' },
      { term: 'Purchase of commissions', definition: 'Old system abolished in 1871 where rich men bought officer promotions outright regardless of training.' },
      { term: 'William Howard Russell', definition: 'Times war correspondent whose 1854 Crimean telegrams exposed army supply failures and stirred public demands for change.' },
      { term: 'Roger Fenton', definition: 'Official 1855 Crimean war photographer whose stiff wet-plate portraits brought war photography home without showing dead bodies.' },
      { term: 'Jingoism', definition: 'Loud, boastful wartime nationalism whipped up by mass penny newspapers during imperial crises such as the 1899–1902 Boer War.' },
    ],
    vocab_cloze_text:
      'Following Crimean supply scandals, War Secretary Edward Cardwell enacted <strong>Cardwell’s army reforms</strong> to drive <strong>professionalisation</strong> by ending the cash <strong>purchase of commissions</strong> and banning peacetime flogging. Meanwhile, newspaper reporting by <strong>William Howard Russell</strong> and glass-plate prints by <strong>Roger Fenton</strong> brought real campaigns home—shifting from Crimean anger to Boer War <strong>jingoism</strong> and humanitarian shock.',
    do_now: [
      {
        q: 'Last Lesson Recall (KT 3.1): How did Hiram Maxim’s 1884 invention and grooved Minié rifles affect horse cavalry?',
        a: 'Rapid-fire long-range firepower made traditional charging horse tactics suicidal, causing cavalry to decline into dismounted scouts.',
      },
      {
        q: 'Last Lesson Recall (KT 3.1): Why was the 1855 Balaclava railway built by civilian engineers?',
        a: 'To haul heavy siege shells and winter supplies uphill from harbour docks after pack horses starved in mud.',
      },
      {
        q: 'Earlier Unit Recall (KT 2.2): Why was Oliver Cromwell’s 1645 rule on officer promotion unusual compared with 1700–1870?',
        a: 'Cromwell promoted captains on merit, whereas after 1660 rich gentlemen returned to buying officer ranks with cash.',
      },
    ],
    quiz: [
      { stage: 1, q: 'Before 1870, how did most wealthy gentlemen enter top British officer ranks?', options: ['Bought army commissions openly with thousands of pounds', 'Passed Sandhurst mathematics exams', 'Rose strictly from private rifle ranks', 'Won county archery matches'], a: 'Bought army commissions openly with thousands of pounds', explanation: 'Purchasing commissions kept aristocratic money firmly in senior command.' },
      { stage: 1, q: 'How long did standard infantry enlistment tie down poor volunteers before 1847–70?', options: ['Twenty-one years (later twelve years)', 'Six months only', 'Two summers', 'Forty feudal days'], a: 'Twenty-one years (later twelve years)', explanation: 'Long miserable service kept respectable workers away from recruiting sergeants.' },
      { stage: 1, q: 'Why did middle-class townsfolk widely look down on common British redcoats before 1870?', options: ['Harsh flogging, low pay, and heavy barrack drinking bred rough reputations', 'Soldiers carried longbows instead of guns', 'Parliament banned soldiers from attending church', 'All soldiers came from foreign mercenaries'], a: 'Harsh flogging, low pay, and heavy barrack drinking bred rough reputations', explanation: 'Wellington himself once called rough recruits "the scum of the earth."' },
      { stage: 1, q: 'Which 1870–71 foreign victory alarmed Britain into urgently overhauling its army?', options: ['Prussia’s rapid industrialised victory over France', 'Spain’s capture of Gibraltar', 'Scotland winning at Stirling Bridge', 'Russia invading London'], a: 'Prussia’s rapid industrialised victory over France', explanation: 'Efficient German short-service reserves shocked Whitehall into modernising.' },
      { stage: 2, q: 'Who carried out Britain’s landmark 1868–74 military modernisation?', options: ['Secretary of State for War Edward Cardwell', 'Duke of Wellington', 'Field Marshal Douglas Haig', 'Lord Raglan'], a: 'Secretary of State for War Edward Cardwell', explanation: 'Cardwell led Gladstone’s comprehensive army reform package.' },
      { stage: 2, q: 'What did Cardwell abolish via Royal Warrant in 1871 despite House of Lords hostility?', options: ['The purchase of officer commissions', 'Red uniform wool coats', 'Military railway tracks', 'Infantry bayonets'], a: 'The purchase of officer commissions', explanation: 'Abolishing purchase forced entry via examinations at Sandhurst and Woolwich.' },
      { stage: 2, q: 'How did the 1870 Army Enlistment Act solve Britain’s shortage of trained emergency reserves?', options: ['Created short 6-year active service followed by 6 paid years in civilian Reserve', 'Conscripted all boys aged sixteen in Manchester', 'Forced aristocratic peers to fight as privates', 'Recruited French volunteers'], a: 'Created short 6-year active service followed by 6 paid years in civilian Reserve', explanation: 'Short service rotated thousands of trained veterans back into home reserves.' },
      { stage: 2, q: 'How did linking twin battalions to local county depots improve army loyalty after 1871?', options: ['Soldiers served proudly beside neighbours from their home county rather than random strangers', 'Kings gave every soldier free farms', 'Peasants stayed inside their own cottage nightly', 'Regiments dropped all uniforms'], a: 'Soldiers served proudly beside neighbours from their home county rather than random strangers', explanation: 'Local county identities raised troop pride and recruitment.' },
      { stage: 3, q: 'After which 1746 battle did pitched land warfare cease completely inside mainland Britain?', options: ['Battle of Culloden (1746)', 'Battle of Naseby (1645)', 'Battle of Waterloo (1815)', 'Battle of Falkirk (1298)'], a: 'Battle of Culloden (1746)', explanation: 'After Culloden, British land campaigns happened abroad, sparing mainland villages.' },
      { stage: 3, q: 'What major new national tax did William Pitt introduce in 1799 to pay for wars against Napoleon?', options: ['Income Tax', 'Medieval Scutage', 'The Poll Tax of 1381', 'Excise on ale alone'], a: 'Income Tax', explanation: 'Income tax taxed earnings directly to sustain huge global wars.' },
      { stage: 3, q: 'How did Napoleonic invasion fears still impact civilian men across England around 1803–15?', options: ['County ballots drafted civilians into local militias and coastal volunteer corps', 'Parliament ordered every farm burned', 'Every factory shut permanently', 'Soldiers broke into houses demanding free quarter'], a: 'County ballots drafted civilians into local militias and coastal volunteer corps', explanation: 'Over 300,000 volunteers and militiamen drilled locally against Napoleon.' },
      { stage: 3, q: 'What economic shock struck half a million British workers and soldiers right after Waterloo (1815)?', options: ['Sudden mass unemployment and falling iron or cloth orders when war stopped', 'Shortages of medieval arrow shafts', 'Complete end of coal mining', 'Immediate Blitz bombings'], a: 'Sudden mass unemployment and falling iron or cloth orders when war stopped', explanation: 'Demobilisation and ended army orders sparked steep post-1815 unemployment.' },
      { stage: 4, q: 'Which journalist sent shocking uncensored telegrams from Crimea for The Times in 1854?', options: ['William Howard Russell', 'Roger Fenton', 'Emily Hobhouse', 'Jacob de Gheyn'], a: 'William Howard Russell', explanation: 'Russell exposed starving winters and Scutari filth straight to British voters.' },
      { stage: 4, q: 'What concrete political consequence followed Russell’s Crimean War newspaper reports in 1855?', options: ['Public outrage forced Prime Minister Lord Aberdeen’s government to resign', 'Parliament outlawed The Times permanently', 'Britain gave Crimea straight to Napoleon', 'Soldiers returned to longbows'], a: 'Public outrage forced Prime Minister Lord Aberdeen’s government to resign', explanation: 'Uncensored press outrage brought down the Prime Minister.' },
      { stage: 4, q: 'Why do Roger Fenton’s famous 1855 Crimean photographs show almost zero combat action or dead soldiers?', options: ['Slow wet glass plates needed stillness, plus royal patrons wanted calm reassuring pictures', 'Photography had not been invented yet', 'No British soldier suffered wounds', 'Fenton forgot his lens in Woolwich'], a: 'Slow wet glass plates needed stillness, plus royal patrons wanted calm reassuring pictures', explanation: 'Long exposure times and Prince Albert’s reassuring brief prevented live combat shots.' },
      { stage: 4, q: 'Which famous nurse benefited from huge Crimean newspaper sympathy raising public hospital funds?', options: ['Florence Nightingale', 'Emily Hobhouse', 'Ellen Wilkinson', 'Elizabeth I'], a: 'Florence Nightingale', explanation: 'Times funds backed Nightingale’s reforms inside Scutari Barrack Hospital.' },
      { stage: 5, q: 'Which mass-market London newspaper helped whip up fierce street jingoism during the 1899–1902 Boer War?', options: ['The Daily Mail', 'The London Gazette (1665)', 'Anglia Rediviva', 'The Domesday Book'], a: 'The Daily Mail', explanation: 'Cheap penny press papers like the Daily Mail reached ~1 million daily readers.' },
      { stage: 5, q: 'How did British anti-guerrilla scorched-earth tactics harm Boer civilians in 1900–02?', options: ['Burning farms and locking ~100,000 families inside cramped camps where ~28,000 died of disease', 'Forcing free quarter inside London palaces', 'Dropping V2 rockets on Pretoria', 'Cutting all railway tracks permanently'], a: 'Burning farms and locking ~100,000 families inside cramped camps where ~28,000 died of disease', explanation: 'Overcrowded concentration camps sparked international and British moral outrage.' },
      { stage: 5, q: 'Who travelled to South Africa in 1901 and shocked the British public by reporting Boer concentration camp deaths?', options: ['Emily Hobhouse', 'Roger Fenton', 'Florence Nightingale', 'Edward Cardwell'], a: 'Emily Hobhouse', explanation: 'Hobhouse’s eyewitness report forced the government to send the Fawcett Commission.' },
      { stage: 5, q: 'What surprising social crisis did Boer War army medical boards expose in industrial towns like Manchester?', options: ['Over half of eager working-class volunteers failed basic height and teeth fitness tests', 'City workers were too tall for trenches', 'Zero Britons knew how to read papers', 'All recruits had served 21 years already'], a: 'Over half of eager working-class volunteers failed basic height and teeth fitness tests', explanation: 'Alarming slum poverty pushed politicians toward early 1900s welfare reforms.' },
    ],
    exam_practice: {
      q3: {
        comp: 'difference',
        question: 'Explain one way in which public attitudes to war were shaped differently in c1700 compared with c1900.',
        model:
          'In c1700, ordinary people had no daily newspapers or photographs and heard distant battle news weeks later from rare ballads or government flyers, whereas by c1900 telegraphs, mass-market penny newspapers like the Daily Mail, and photography brought immediate casualty details and eyewitness moral critiques like Emily Hobhouse’s camp reports into everyday homes.',
        tier_2m:
          'In 1700 people only heard slow word-of-mouth reports weeks later, whereas by 1900 cheap daily newspapers and cameras showed war news immediately.',
      },
      q4: {
        question: 'Explain why Cardwell’s reforms transformed the British Army between 1868 and 1881.',
        stimulus: ['ending commission purchase', 'short six-year service'],
        tier_l1:
          'Cardwell improved the army by letting normal soldiers sign up for fewer years and stopping rich men buying top jobs without knowing how to fight.',
        tier_l2:
          'Ending commission purchase in 1871 forced new officers to pass exams at Sandhurst instead of just paying cash. Short six-year service under the 1870 Enlistment Act attracted better recruits and built a trained Reserve.',
        tier_l4:
          '<p>Edward Cardwell’s reforms between 1868 and 1874 finally dragged British recruitment and officer training out of aristocratic amateurism into modern professional standards.</p><p>First, <strong>ending commission purchase</strong> by Royal Warrant in 1871 swept away centuries of wealth buying rank. Officer cadets now had to earn merit qualifications at Sandhurst and Camberley Staff College, raising professional command competence after Crimean scandals and Prussia’s 1870 victories.</p><p>Second, introducing <strong>short six-year service</strong> (followed by six paid Reserve years) under the 1870 Army Enlistment Act cured long-standing recruitment shortages. Young working men willingly volunteered when contracts lasted six years instead of twenty-one, swiftly expanding Britain’s emergency trained reserve force.</p><p>Finally, from own knowledge, <strong>ending peacetime flogging (1868) and linking county twin battalions</strong> removed cruel stigma while binding local communities closely to county barracks and depots—modernising army morale permanently.</p>',
      },
    },
    four_corners: [
      {
        statement: 'William Howard Russell’s newspaper reporting in 1854 changed Victorian warfare more than Roger Fenton’s photography did.',
        for_arg: 'Russell’s uncensored telegrams exposed freezing winter neglect directly, toppling Prime Minister Aberdeen and spurring Nightingale’s reforms.',
        against_arg: 'Fenton’s visual camera plates gave the public concrete sight of genuine Crimean camps and battle terrain for the first time in history.',
      },
    ],
    standoff: {
      prompt: 'Did Cardwell’s reforms create a truly fair, classless British Army by 1881?',
      side_a: 'Big leap forward — Commission purchase and peacetime flogging ended, and short service raised trained reserves.',
      side_b: 'Still elitist — Tiny junior officer pay meant young officers still needed private family wealth to live in messes.',
    },
    concept_focus: 'Cardwell reforms, professionalisation, civilian taxes, W.H. Russell, Fenton & Crimean/Boer War reporting',
  },
  {
    id: 'lesson_3_3',
    num: '11',
    ktNum: 3,
    prefix: 'KT 3.3',
    thematic_strand: 'Battlefield Case Study',
    title: 'KT 3.3: Case Study — The Battle of Waterloo (18 June 1815)',
    enquiry: 'Why did the Duke of Wellington and Prussian allies defeat Napoleon at Waterloo in 1815?',
    datesBadge: '18 June 1815',
    topicLabel: 'Era 3 (c1700–c1900): Warfare in the Eighteenth and Nineteenth Centuries',
    specification_anchor:
      'KT3.3 Case study: The Battle of Waterloo (1815): reasons for its outcome; the Duke of Wellington.',
    learning_objective:
      'Analyse Wellington’s defensive reverse-slope tactics, Hougoumont garrisoning, infantry squares vs Marshal Ney’s cavalry, and Prussian arrival under Blücher at the Battle of Waterloo (1815).',
    banner_image: '/images/warfare_british_society/l11_banner_waterloo_sadler.jpg',
    banner_caption:
      'William Sadler’s dramatic 1815 oil painting of the Battle of Waterloo showing British redcoat squares, Scots Greys charges, and blazing Hougoumont farm (Public Domain).',
    bridges: ['Reverse Slope Ridge', 'Hougoumont & Cannon', 'Infantry Squares', 'Prussians & Old Guard', 'Wellington’s Tactics'],
    stages: [
      {
        stage: 1,
        date: '11:30am, 18 June 1815',
        title: 'Wellington’s Ridge & Delay by Heavy Rain',
        tag: '🌧️ DEFENSIVE GROUND',
        actor: 'Arthur Wellesley, Duke of Wellington & Marshal Blücher',
        trigger: 'Sodden Clay Soil & Reverse Slope, hiding Wellington’s redcoats from French guns.',
        desc: 'Battle of Waterloo (1815) • Duke of Wellington • reverse slope • rain delay',
        connective: 'Bought crucial daylight hours for Field Marshal Blücher’s Prussian army to march across.',
        question: 'How did Wellington’s ground choice and weather aid the Allied defence?',
        level_4:
          'Heavy night rain delayed Napoleon’s artillery start until 11:30am, while Duke of Wellington hid his 68,000 Allied troops safely behind the Mont-Saint-Jean reverse slope out of direct cannon view.',
        image: '/images/warfare_british_society/l11_cameo_wellington.jpg',
        image_alt: 'Portrait painting by Sir Thomas Lawrence of Arthur Wellesley, 1st Duke of Wellington in crimson cloak',
        caption:
          'Arthur Wellesley, Duke of Wellington: calm, methodical selection of defensive reverse slopes shielded his outnumbered army until Prussian allies arrived (Public Domain).',
        vss_stat: '68,000 Allied + ~48,000 Prussians vs ~72,000 French',
        vss_html:
          'At the <strong>Battle of Waterloo (1815)</strong>, <strong>Duke of Wellington</strong> hid his redcoats behind Mont-Saint-Jean ridge while muddy ground delayed Napoleon till 11:30am.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Escaping Elba in March 1815, French Emperor Napoleon rushed into Belgium to split British and Prussian forces. At Waterloo on 18 June, roughly 72,000 French veterans faced 68,000 British, Dutch, Belgian, and German troops. The <strong>Duke of Wellington</strong> aimed simply to hold on until Marshal Blücher’s 48,000 Prussians marched up from the east.',
          '<span class="para-ref">[1.2]</span> Wellington chose Mont-Saint-Jean ridge brilliantly. He ordered redcoats to lie flat down on the back "reverse slope" out of direct cannon sight. Meanwhile, heavy overnight rain flooded Belgian wheatfields into thick clay, forcing Napoleon to delay his attack until 11:30am—handing Wellington priceless hours.',
        ],
      },
      {
        stage: 2,
        date: '11:30am–3:00pm, 1815',
        title: 'Hougoumont, Artillery & British Cavalry Counter-Charges',
        tag: '🏰 WALLS & HEAVY HORSE',
        actor: 'Coldstream Guards & Scots Greys',
        trigger: 'Closing Hougoumont Gates & Counter-Charging d’Erlon, halting early French pushes.',
        desc: 'Hougoumont • d’Erlon infantry • Scots Greys • artillery',
        connective: 'Shattered France’s afternoon foot assault yet overextended reckless British heavy horse.',
        question: 'Why were Hougoumont and the Scots Greys charge both crucial and costly?',
        level_4:
          'British Guards held walled Hougoumont farm all day soaking up thousands of Frenchmen, and heavy Scots Greys cavalry smashed d’Erlon’s column though galloping too far into French lancers.',
        image: '/images/warfare_british_society/l11_b1_hougoumont_1815.jpg',
        image_alt: 'Modern stone gateway memorial at Château d Hougoumont commemorating Coldstream Guards closing the wooden gates in 1815',
        caption:
          'North gatehouse at Hougoumont Farm: Wellington sent key reserves to slam its timber gates shut against relentless French assaults (CC BY-SA 4.0).',
        vss_stat: 'Hougoumont Held All Day • 3,000 French Captives',
        vss_html:
          'Guards held walled <strong>Hougoumont</strong> all afternoon while Picton’s infantry and Heavy Cavalry broke d’Erlon’s attack—before over-eager British horse suffered heavy losses.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Napoleon began by attacking walled farmhouses along Wellington’s front. Meant as a distraction, Château d’Hougoumont still soaked up thousands of French troops after Coldstream Guards slammed its timber gates shut. Meanwhile, soft soaked mud swallowed cannonballs rather than letting them bounce through British lines.',
          '<span class="para-ref">[2.2]</span> At 1:30pm, d’Erlon sent 18,000 French foot uphill in dense deep columns where rear rows could not fire. Hidden British lines rose from wet rye, fired close volleys, and loosed Scots Greys cavalry—capturing 3,000 men. Yet exhilarated riders galloped too far across the valley and got chopped down by French lancers.',
        ],
      },
      {
        stage: 3,
        date: '4:00pm–5:30pm, 1815',
        title: 'Infantry Squares Shatter Marshal Ney’s Cavalry',
        tag: '🟦 WALLS OF BAYONETS',
        actor: 'British Redcoat Squares & Marshal Michel Ney',
        trigger: 'Hollow 20-Square Formation, repelling twelve French massed cavalry waves.',
        desc: 'infantry squares • bayonet • Brown Bess • Marshal Ney',
        connective: 'Left French cavalry milling harmlessly round steel squares without infantry or artillery backup.',
        question: 'Why couldn’t French cavalry break Wellington’s British infantry squares?',
        level_4:
          'Mistaking British stretcher evacuations for retreat, Marshal Ney hurled twelve unsupported waves of heavy French cavalry uphill—which horses refused to pierce against four-deep Brown Bess infantry squares bristling with bayonets.',
        image: '/images/warfare_british_society/l11_b3_scots_greys_waterloo.jpg',
        image_alt: 'Famous 1881 oil painting Scotland Forever by Elizabeth Butler depicting charging Royal Scots Greys cavalry at Waterloo',
        caption:
          'Elizabeth Butler’s Scotland Forever! (1881): Waterloo marked the twilight glory of shock cavalry charges before modern rifles and squares proved fatal (Public Domain).',
        vss_stat: '12 Massed Cavalry Charges Repulsed Without Breaking',
        vss_html:
          'Marshal Ney’s 9,000 horsemen charged blindly up Mont-Saint-Jean only to smash helplessly against Wellington’s twenty four-deep <strong>infantry squares</strong>.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Seeing wounded carts move back at four o’clock, Marshal Michel Ney thought Wellington was retreating. Ney attacked without infantry or close horse-artillery to blast open the squares, hurling 9,000 horsemen blindly uphill.',
          '<span class="para-ref">[3.2]</span> Waiting above stood twenty hollow four-deep <strong>infantry squares</strong> armed with flintlock Brown Bess smoothbore muskets and socket bayonets. Panicked horses swerved down alleys between bayonet walls as steady British volleys tore them apart. Unsupported French cavalry broke itself across twelve doomed waves.',
        ],
      },
      {
        stage: 4,
        date: '6:00pm–8:30pm, 1815',
        title: 'La Haye Sainte Crisis, Prussians & Imperial Guard',
        tag: '🔥 PRUSSIANS & FINAL VOLLEY',
        actor: 'Blücher’s Prussians & British Foot Guards',
        trigger: 'Prussian Arrival at Plancenoit & Guards Reverse-Slope Ambush, cracking Napoleon.',
        desc: 'Blücher Prussians • Imperial Guard • La Haye Sainte • victory',
        connective: 'Squeezed Napoleon between advancing Prussian flanks and Wellington’s final ridge ambush.',
        question: 'How did Allied endurance and Prussian arrival defeat Napoleon’s Imperial Guard?',
        level_4:
          'Though French capture of La Haye Sainte at 6pm endangered Wellington’s centre, Blücher’s Prussians slammed Napoleon’s eastern flank while Wellington’s hidden Foot Guards jumped up to shatter Napoleon’s final Old Guard.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Four Keys to Victory (1815)',
          title: 'Why Waterloo Swung Against Napoleon Between 4pm and 8pm',
          default_index: 0,
          caption: 'See how Wellington held out hour after hour until Prussian numbers finished the French army.',
          so_what: 'Waterloo combined Wellington’s calm defensive planning with allied teamwork rather than one lucky British charge alone.',
          steps: [
            {
              tab_label: '1. La Haye Crisis',
              date: '6:00pm Danger',
              badge: 'Ammo Runs Dry',
              color: '#b91c1c',
              title: 'French Capture Farmhouse & Bring Up Guns',
              prose: 'King’s German Legion riflemen ran out of cartridges at La Haye Sainte farm at 6:00pm. French cannon rolled right close to Wellington’s worn thin squares—the day’s closest danger.',
            },
            {
              tab_label: '2. Prussians Hit',
              date: 'Plancenoit East',
              badge: '48,000 Prussians',
              color: '#1d4ed8',
              title: 'Blücher Attacks Napoleon’s Right Flank',
              prose: 'True to his word, 72-year-old Prussian Marshal Blücher marched doggedly through muddy roads to smash Plancenoit behind Napoleon’s right wing, draining 15,000 French reserves.',
            },
            {
              tab_label: '3. Old Guard Trap',
              date: '7:30pm Ambush',
              badge: '"Now Maitland!"',
              color: '#047857',
              title: '1,500 Hidden British Guards Stand & Shoot',
              prose: 'Desperate to crack Wellington first, Napoleon sent his undefeated Middle and Old Guard uphill. Lying silently in waist-high wheat, Maitland’s Foot Guards stood up on command and blasted close volleys.',
            },
            {
              tab_label: '4. La Garde Recule!',
              date: '8:15pm Collapse',
              badge: 'Allied Advance',
              color: '#b45309',
              title: 'Wellington Waves His Hat Forward',
              prose: 'Watching Napoleon’s elite Guard stagger downhill for the first time in history, French morale snapped. Wellington waved his cocked hat as Allied and Prussian lines swept Napoleon’s army away.',
            },
          ],
        },
        vss_stat: '7:30pm Imperial Guard Broken • "La Garde Recule!"',
        vss_html:
          'Though France took La Haye Sainte at 6pm, Blücher’s 48,000 Prussians pinned Napoleon’s flank while Wellington’s hidden Foot Guards rose at dusk to break the <strong>Imperial Guard</strong>.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Crisis hit the Allied centre at 6pm when brave riflemen at La Haye Sainte farm ran out of ammunition and withdrew, bringing French cannon close. Yet Prussian Field Marshal Gebhard von Blücher slammed 48,000 troops into Plancenoit behind Napoleon, while Grouchy kept chasing a Prussian rear decoy corps twenty miles away.',
          '<span class="para-ref">[4.2]</span> At 7:30pm, Napoleon gambled everything on his undefeated Imperial Guard climbing Mont-Saint-Jean. Hidden Foot Guards rose suddenly from tall wheat to deliver devastating point-blank volleys. Watching the Old Guard stagger downhill, Napoleon’s army fled into night.',
        ],
      },
      {
        stage: 5,
        date: '18 June 1815 & Outcome',
        title: 'Wellington’s Verdict, Cost & Waterloo’s Place in History',
        tag: '⚖️ LAST SMOOTHBORE EPIC',
        actor: 'Duke of Wellington & Allied Europe',
        trigger: '50,000 Total Casualties & Exile to St Helena, ending Napoleonic Wars.',
        desc: 'reasons for outcome • Waterloo casualties • European peace • Wellington',
        connective: 'Sent Napoleon permanently into exile while proving calm defensive tactics beat reckless French columns.',
        question: 'Which factors weighed heaviest in explaining the outcome of Waterloo (1815)?',
        level_4:
          'Wellington’s reverse-slope tactics and calm stamina held Napoleon off long enough for Blücher’s 48,000 Prussians to trap the French—ending Napoleon’s rule at the price of ~50,000 casualties.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Waterloo Balance Sheet',
          title: 'How Did Allied Endurance End Napoleon’s Empire?',
          default_index: 0,
          caption: 'Examine the staggering toll, Prussian arrival, and Wellington’s calm defensive mastery at Mont-Saint-Jean.',
          so_what: 'Though Wellington called it "the nearest-run thing", reverse slopes, steady squares, and Prussian cooperation sealed European peace.',
          steps: [
            {
              tab_label: '1. Costly Slaughter',
              date: '19 June Dawn',
              badge: '~50,000 Fallen',
              color: '#b91c1c',
              title: 'Fifty Thousand Dead or Wounded & Permanent Exile',
              prose: 'First light on 19 June revealed roughly 50,000 dead and wounded crammed across two square miles; defeated Napoleon abdicated permanently and Britain exiled him to remote St Helena.',
            },
            {
              tab_label: '2. Nearest-Run Crisis',
              date: '6:00pm Attack',
              badge: 'Prussian Rescue',
              color: '#b45309',
              title: 'Blücher’s Prussians Arrive Against Fractured Lines',
              prose: 'Wellington himself confessed Waterloo was "the nearest-run thing you ever saw": without Blücher’s Prussians hitting France’s right flank, Imperial Guard assaults nearly cracked Britain’s battered ridge at 6pm.',
            },
            {
              tab_label: '3. Decisive Command',
              date: 'Tactical Verdict',
              badge: 'Reverse Slope',
              color: '#047857',
              title: 'Calm Ridge Shelter, Infantry Squares & Coordination',
              prose: 'Sheltering infantry behind Mont-Saint-Jean ridge, drilling stoic hollow squares, and keeping tight strategic unity with Blücher made Wellington’s cool generalship decisive.',
            },
          ],
        },
        vss_img: '/images/warfare_british_society/atlas/wb_atlas_era_3_industrial_1700_1900.svg',
        vss_stat: '~50,000 Dead/Wounded • Napoleon Exiled to St Helena',
        vss_html:
          'The <strong>Battle of Waterloo (1815)</strong> cost ~50,000 casualties—settled by <strong>Duke of Wellington</strong>’s reverse-slope squares, Napoleon’s mistakes, and timely Prussian support.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Dawn after 18 June 1815 revealed roughly 50,000 total casualties killed or wounded across two square miles. Forced to abdicate and exiled permanently by Britain to distant St Helena, Napoleon left Europe at peace.',
          '<span class="para-ref">[5.2]</span> Weighing <strong>reasons for its outcome</strong> confirms Wellington’s words: Waterloo was "the nearest-run thing you ever saw." Without Blücher’s Prussians arriving against his bruised thin lines, France nearly broke through at 6pm. Yet calm defensive reverse-slope positioning, holding steady squares, and coordinating Prussian aid made Wellington’s leadership decisive.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Source A: Elizabeth Butler’s Painting of the 28th Foot in Square at Quatre Bras (1875)',
        type: 'visual',
        image: '/images/warfare_british_society/l11_src_a_infantry_square_waterloo.jpg',
        image_alt: 'Oil painting by Elizabeth Butler showing tightly kneeling and standing British 28th Regiment redcoats inside a tall rye infantry square facing horsemen',
        caption: 'Elizabeth Butler’s 1875 painting of the 28th Gloucestershire Regiment forming square during the Waterloo campaign in June 1815 (National Gallery of Victoria, Public Domain).',
        provenance: 'Victorian historical oil painting by Elizabeth Thompson (Lady Butler), exhibited 1875 after careful interviews with surviving Waterloo veterans.',
        question_badge: 'Source Utility',
        question: 'How does Source A illustrate the tactical discipline required for British infantry squares to survive French cavalry at Waterloo?',
        model_answer:
          'Though painted sixty years after 1815, Butler captures soldiers packed tightly shoulder-to-shoulder kneeling with fixed bayonets inside tall crops while standing rear ranks calmly reload and cheer under cavalry charges.',
        context: 'Notice how kneeling front ranks kept bayonets angled upward at horse chests while rear men maintained continuous musket volleys over their heads.',
        discussion_prompt: 'What could break a hollow British infantry square at Waterloo—and why did French gunners struggle to hit them cleanly?',
      },
      {
        letter: 'B',
        title: 'Source B: Ensign Rees Gronow Describes Life Inside a Waterloo Square (1815)',
        type: 'text',
        quote:
          'We formed square instantly; round and round rode those gigantic steel French cuirassiers shouting threats, yet not one man flinched or fired wildly before officers gave the order—when our volley cracked, horses and steel men went tumbling down together.',
        provenance: 'Reminiscences of Captain Rees Howell Gronow of the First Foot Guards, fighting inside Wellington’s Waterloo squares on 18 June 1815.',
        question_badge: 'Eyewitness Perspective',
        question: 'What does Source B reveal about the training and nerve of British regulars under Ney’s cavalry attacks?',
        model_answer:
          'Gronow proves steady battalion drill kept terrified young foot soldiers calmly holding fire until officers commanded, turning tight steel squares and close musket volleys into an unbreakable barrier.',
        context: 'Notice soldiers standing inside squares smelled choking black-powder smoke and heard bullets pinging on steel helmets without seeing outside the smoke wall.',
        discussion_prompt: 'Why did waiting until French riders reached thirty paces before firing make square volleys far deadlier?',
      },
      {
        letter: 'C',
        title: 'Source C: Jacques-Louis David’s Portrait of Emperor Napoleon Bonaparte',
        type: 'visual',
        image: '/images/warfare_british_society/l11_src_c_napoleon_1815.jpg',
        image_alt: 'Formal full-length portrait by Jacques-Louis David showing Emperor Napoleon standing beside his desk in dark blue uniform',
        caption: 'Jacques-Louis David’s portrait of Emperor Napoleon: tired, overconfident, and handicapped by sick generals at Waterloo in June 1815 (NGA, Public Domain).',
        provenance: 'Oil painting by French court artist Jacques-Louis David (1812), illustrating Emperor Napoleon prior to his final Waterloo campaign.',
        question_badge: 'Leadership Comparison',
        question: 'How did mistakes by Napoleon and his lieutenants contribute directly to France’s defeat at Waterloo?',
        model_answer:
          'While Wellington commanded closely along the firing line, Napoleon lingered at his rear table battling poor health—delaying attacks until 11:30am, sending Grouchy away with 33,000 idle troops, and letting Ney waste French cavalry recklessly.',
        context: 'Over 33,000 French soldiers under Marshal Grouchy marched fruitlessly twenty miles away chasing a Prussian decoy corps while Waterloo hung in the balance.',
        discussion_prompt: 'Who made the bigger mistake on 18 June 1815—Napoleon delaying start till 11:30am or Marshal Ney charging without infantry?',
      },
      {
        letter: 'D',
        title: 'Source D: Duke of Wellington’s Immediate Letter to Lady Frances Webster (19 June 1815)',
        type: 'text',
        quote:
          'I have never fought such a battle; the loss of poor friends weighs heavy upon me—it has been a damned serious business, a damned nice thing—the nearest-run thing you ever saw in your life.',
        provenance: 'Letter spoken and recorded from the Duke of Wellington on 19 June 1815 (and conversation with Thomas Creevey in Brussels).',
        question_badge: 'Provenance & Context',
        question: 'Why does Source D give historians reliable evidence that Waterloo was far from an easy British victory?',
        model_answer:
          'Spoken privately hours after battle while mourning fallen friends, Wellington’s unpolished confession confirms Britain barely survived France’s 6:00pm assault at La Haye Sainte and owed triumph heavily to Prussian help.',
        context: 'In private letters right after Waterloo, Wellington wept openly reading casualty lists of faithful aides and officers.',
        discussion_prompt: 'How does Wellington’s honest private tone in Source D compare with boasting victory headlines printed in London papers days later?',
      },
      {
        letter: 'E',
        title: 'Source E: Prussian Field Marshal Blücher’s Letter Pledging Support (17 June 1815)',
        type: 'text',
        quote:
          'I am coming—though bruised and seventy-two, I shall lead my Prussians tomorrow morning with not merely two corps, but my entire army through the mud to strike Bonaparte’s flank.',
        provenance: 'Message sent by Prussian Field Marshal Gebhard Leberecht von Blücher on night of 17 June 1815 following Ligny defeat (adapted).',
        question_badge: 'Causal Analysis',
        question: 'How does Source E explain why Wellington agreed to stand on Mont-Saint-Jean ridge on 18 June?',
        model_answer:
          'Source E proves Wellington stood and endured French attacks at Waterloo only because Blücher promised 48,000 Prussians were marching directly to join him—creating a two-front Allied trap around Napoleon.',
        context: 'Roughly two-thirds of Wellington’s own "British" force were actually Dutch, Belgian, Nassau, and German allied soldiers fighting side by side.',
        discussion_prompt: 'Why have older British textbooks often forgotten the decisive roles of Belgian, Dutch, German, and Prussian allies at Waterloo?',
      },
    ],
    vocab: [
      { term: 'Battle of Waterloo (1815)', definition: 'Decisive 18 June 1815 victory in Belgium where Wellington’s Allies and Blücher’s Prussians defeated Napoleon.' },
      { term: 'Duke of Wellington', definition: 'Arthur Wellesley, calm British commander whose reverse-slope ridge defence and infantry squares halted Napoleon.' },
      { term: 'Reverse slope', definition: 'Defensive tactic positioning foot soldiers safely behind a hill’s crest out of direct enemy cannon visibility.' },
      { term: 'Infantry square', definition: 'Hollow four-deep box of redcoats kneeling and standing with fixed bayonets to stop charging cavalry.' },
      { term: 'Hougoumont', definition: 'Walled stone farmhouse guarding Wellington’s right wing whose stubborn British garrison tied down thousands of Frenchmen.' },
      { term: 'Marshal Blücher', definition: '72-year-old Prussian commander whose 48,000 troops marched through mud to shatter Napoleon’s right flank at Plancenoit.' },
    ],
    vocab_cloze_text:
      'At the <strong>Battle of Waterloo (1815)</strong>, the <strong>Duke of Wellington</strong> hid his redcoats behind Mont-Saint-Jean’s <strong>reverse slope</strong> while British Guards barred the heavy gates of <strong>Hougoumont</strong> farm. When French Marshal Ney launched twelve reckless cavalry charges, redcoats locked into tight <strong>infantry square</strong> walls of bayonets until Prussian <strong>Marshal Blücher</strong> arrived to smash Napoleon’s flank.',
    do_now: [
      {
        q: 'Last Lesson Recall (KT 3.2): Which Times reporter exposed freezing neglect in Crimea and helped bring down PM Aberdeen?',
        a: 'William Howard Russell.',
      },
      {
        q: 'Last Lesson Recall (KT 3.2): Why did Roger Fenton’s 1855 Crimean photos avoid showing dead or wounded soldiers?',
        a: 'Slow glass-plate exposure times required stillness, and royal patrons wanted reassuring scenes.',
      },
      {
        q: 'Prior Era Recall (KT 2.1): What late-1690s weapon invention allowed infantry at Waterloo to repel cavalry without separate pikemen?',
        a: 'The socket bayonet clipped cleanly around the flintlock musket barrel.',
      },
    ],
    quiz: [
      { stage: 1, q: 'When was the decisive Battle of Waterloo fought?', options: ['18 June 1815', '25 October 1854', '14 June 1645', '1 July 1916'], a: '18 June 1815', explanation: 'Waterloo took place near Brussels on 18 June 1815.' },
      { stage: 1, q: 'How did the Duke of Wellington protect his foot soldiers from Napoleon’s eighty-gun French artillery barrage?', options: ['Hid infantry lying down behind the Mont-Saint-Jean reverse slope', 'Built ten-foot concrete bunkers', 'Parked steel steam engines in front', 'Retreated two miles back'], a: 'Hid infantry lying down behind the Mont-Saint-Jean reverse slope', explanation: 'Reverse-slope positioning masked Allied infantry from French gunners’ eyes.' },
      { stage: 1, q: 'Why did Napoleon delay opening the Battle of Waterloo until 11:30am?', options: ['Torrential overnight rain soaked the Belgian clay, bogging down French cannon wheels', 'Wellington demanded breakfast truce', 'Gunpowder had not left Paris', 'French scouts lost Mont-Saint-Jean'], a: 'Torrential overnight rain soaked the Belgian clay, bogging down French cannon wheels', explanation: 'Waiting for ground to dry cost Napoleon hours before Prussian troops arrived.' },
      { stage: 1, q: 'Roughly how many troops made up Wellington’s mixed British, Dutch, Belgian, and German army at dawn?', options: ['Around 68,000 soldiers (waiting on ~48,000 Prussians)', 'Only 12,000 British regulars', '200,000 redcoats', '6,000 longbowmen'], a: 'Around 68,000 soldiers (waiting on ~48,000 Prussians)', explanation: 'Wellington commanded a multi-national Allied host holding the ridge.' },
      { stage: 2, q: 'How did Chateau d’Hougoumont help Wellington’s defence throughout the afternoon?', options: ['Stubborn Guards shut its gates and tied down thousands of French attackers uselessly', 'Napoleon’s headquarters camped inside its stables', 'British railway engines brought shells there', 'It collapsed under one bombard shot'], a: 'Stubborn Guards shut its gates and tied down thousands of French attackers uselessly', explanation: 'Hougoumont soaked up French divisions meant only as a distraction.' },
      { stage: 2, q: 'What went wrong with Napoleon’s morning artillery barrage in the wet soil?', options: ['Soft soaked mud swallowed cannonballs rather than letting them bounce through lines', 'All eighty guns exploded simultaneously', 'Snow soaked every match', 'Gunners shot only wooden blanks'], a: 'Soft soaked mud swallowed cannonballs rather than letting them bounce through lines', explanation: 'Dead earth absorbed solid roundshot impact cleanly.' },
      { stage: 2, q: 'What weakened the glorious charge of the British Heavy Cavalry (Scots Greys) at 2pm?', options: ['Exhilarated riders galloped too far across the valley and got chopped down by French lancers', 'Horses refused jumping farm walls', 'Wellington forbade swords', 'Mud trapped riders at dawn'], a: 'Exhilarated riders galloped too far across the valley and got chopped down by French lancers', explanation: 'Uncontrolled pursuit cost British cavalry dearly—repeating Rupert’s 1645 flaw.' },
      { stage: 2, q: 'What formation did d’Erlon’s 18,000 French foot troops use uphill that exposed them to two-deep British muskets?', options: ['Dense deep columns where rear rows could not fire', 'Thin scattered sniper bushes', 'Hollow four-deep squares', 'Mounted dragoon ponies'], a: 'Dense deep columns where rear rows could not fire', explanation: 'Wide two-deep British lines out-shot narrow French front ranks.' },
      { stage: 3, q: 'Why did Marshal Ney mistakenly launch 9,000 French cavalry uphill at 4:00pm?', options: ['Thought moving wounded carts meant Wellington’s Allied army was retreating', 'Saw Prussian riders fleeing east', 'Received orders from London', 'Tried looting British baggage alone'], a: 'Thought moving wounded carts meant Wellington’s Allied army was retreating', explanation: 'Ney mistook normal rear evacuation for a full retreat.' },
      { stage: 3, q: 'What proved invincible against Marshal Ney’s twelve cavalry charges at Waterloo?', options: ['Twenty hollow four-deep redcoat infantry squares bristling with bayonets', 'Barbed wire fences and Vickers guns', 'Twelve-foot Scottish wooden pikes', 'Armstrong rifled shells'], a: 'Twenty hollow four-deep redcoat infantry squares bristling with bayonets', explanation: 'Disciplined hollow bayonet boxes repelled every unsupported cavalry wave.' },
      { stage: 3, q: 'What major French tactical error turned Ney’s cavalry attacks from threat into wasted slaughter?', options: ['Ney attacked without infantry or close horse-artillery to blast open the squares', 'French horses wore steel blindfolds', 'Cuirassiers forgot swords in Paris', 'Cavalry shot arrows overhead'], a: 'Ney attacked without infantry or close horse-artillery to blast open the squares', explanation: 'Unsupported cavalry could never crack steady bayonet squares.' },
      { stage: 3, q: 'What weapon armed almost all British redcoats standing in squares at Waterloo?', options: ['Flintlock Brown Bess smoothbore musket with socket bayonet', 'Enfield Minié rifle', 'Matchlock with wooden fork', 'Martini-Henry breech rifle'], a: 'Flintlock Brown Bess smoothbore musket with socket bayonet', explanation: 'Waterloo marked the final major clash of smoothbore flintlock muskets.' },
      { stage: 4, q: 'What crisis around 6:00pm left Wellington’s centre dangerously exposed to close French cannon?', options: ['Brave riflemen at La Haye Sainte farm ran out of ammunition and withdrew', 'Guards abandoned Hougoumont willingly', 'Blücher marched back to Berlin', 'Rain washed away the ridge'], a: 'Brave riflemen at La Haye Sainte farm ran out of ammunition and withdrew', explanation: 'Capturing La Haye Sainte gave French guns close-range firing cover.' },
      { stage: 4, q: 'Who slammed 48,000 fresh allied troops into Napoleon’s eastern flank near Plancenoit?', options: ['Prussian Field Marshal Gebhard von Blücher', 'Scottish Guardian William Wallace', 'Russian General Menshikov', 'British General Cardwell'], a: 'Prussian Field Marshal Gebhard von Blücher', explanation: 'Blücher’s Prussian force turned Allied holding action into a rout.' },
      { stage: 4, q: 'How did Wellington shatter Napoleon’s final trump card—the undefeated Old Guard—around 7:30pm?', options: ['Hidden Foot Guards rose suddenly from tall wheat to deliver devastating point-blank volleys', 'Rocket artillery bombarded Paris', 'Scots Greys charged uphill', 'Prussian balloons dropped mines'], a: 'Hidden Foot Guards rose suddenly from tall wheat to deliver devastating point-blank volleys', explanation: 'Maitland’s reverse-slope Foot Guards ambushed the advancing Old Guard cleanly.' },
      { stage: 4, q: 'Where were roughly 33,000 missing French troops under Marshal Grouchy while Waterloo raged?', options: ['Chasing a Prussian rear decoy corps twenty miles away', 'Guarding Paris banks', 'Inside Hougoumont barn', 'Loading ships in Calais'], a: 'Chasing a Prussian rear decoy corps twenty miles away', explanation: 'Grouchy never heard or marched to join Waterloo, robbing Napoleon of a third of his army.' },
      { stage: 5, q: 'Roughly how many total casualties fell in just one day inside Waterloo’s tiny two-square-mile field?', options: ['Around 50,000 killed or wounded across both sides', 'Barely 800 soldiers', '500,000 men', 'Zero Allied casualties'], a: 'Around 50,000 killed or wounded across both sides', explanation: 'Concentrated musket, cannon, and steel combat produced brutal losses.' },
      { stage: 5, q: 'What happened to Emperor Napoleon directly after losing the Battle of Waterloo?', options: ['Forced to abdicate and exiled permanently by Britain to distant St Helena', 'Appointed king of Belgium', 'Returned safely to govern Paris till 1840', 'Captured by Oliver Cromwell'], a: 'Forced to abdicate and exiled permanently by Britain to distant St Helena', explanation: 'Napoleon died in remote British exile on St Helena in 1821.' },
      { stage: 5, q: 'Why did Wellington call Waterloo "the nearest-run thing you ever saw in your life"?', options: ['Without Blücher’s Prussians arriving against his bruised thin lines, France nearly broke through at 6pm', 'He lost his horse before noon', 'British archers ran out of shafts', 'He fought in heavy winter snow'], a: 'Without Blücher’s Prussians arriving against his bruised thin lines, France nearly broke through at 6pm', explanation: 'Wellington privately acknowledged how close Allied lines came to snapping.' },
      { stage: 5, q: 'Which leadership strength best explains the Duke of Wellington’s triumph at Waterloo?', options: ['Calm defensive reverse-slope positioning, holding steady squares, and coordinating Prussian aid', 'Ordering reckless unsupported cavalry rushes', 'Standing miles behind combat at Brussels dinner', 'Using breech-loading rifles'], a: 'Calm defensive reverse-slope positioning, holding steady squares, and coordinating Prussian aid', explanation: 'Wellington’s careful ground control and coolness held until Blücher arrived.' },
    ],
    exam_practice: {
      q3: {
        comp: 'similarity',
        question: 'Explain one way in which defensive terrain tactics helped British commanders at both Agincourt (1415) and Waterloo (1815).',
        model:
          'At both Agincourt (1415) and Waterloo (1815), English commanders picked wet, heavy ground and defensive cover that weakened French attacks—using narrow wooded mud and wooden stakes to bog down French knights at Agincourt, and soggy clay plus the Mont-Saint-Jean reverse slope to shelter infantry from French cannonballs and blunt cavalry at Waterloo.',
        tier_2m:
          'Both Henry V at Agincourt and Wellington at Waterloo used rain-soaked mud and clever defensive hillsides to slow down French horses and guns.',
      },
      q5: {
        question: '‘The arrival of the Prussians was the main reason why Wellington won the Battle of Waterloo (1815).’ How far do you agree? Explain your answer.',
        stimulus: ['Marshal Blücher’s Prussian army', 'the Duke of Wellington’s tactics'],
        tier_l1:
          'I agree partly because Napoleon was nearly beating Britain until the Prussians turned up and pushed him back, though Wellington led his squares bravely.',
        tier_l2:
          'Marshal Blücher’s Prussian army of 48,000 men pinned down French reserves near Plancenoit and swung the battle. However, the Duke of Wellington’s tactics of reverse-slope hiding and holding hollow infantry squares all afternoon were equally vital.',
        tier_l4:
          '<p>Marshal Blücher’s Prussian arrival was indispensable in winning Waterloo, yet Wellington’s masterful defensive tactics laid the essential foundation that kept the Allied army unbroken until Prussia struck.</p><p>First, <strong>Marshal Blücher’s Prussian army</strong> delivered the decisive strategic blow. Marching 48,000 troops across flooded tracks despite prior defeat at Ligny, Blücher assaulted Napoleon’s eastern flank at Plancenoit after 4pm—siphoning off French reserves so Napoleon’s centre could never press home its 6:00pm breakthrough at La Haye Sainte.</p><p>Second, the <strong>Duke of Wellington’s tactics</strong> prevented French victory hours earlier. Hiding redcoats behind Mont-Saint-Jean’s reverse slope saved men from Napoleon’s eighty-gun barrage; anchoring Hougoumont trapped French divisions; and locking disciplined redcoats into twenty hollow bayonet squares shattered twelve waves of Ney’s unsupported cavalry.</p><p>From own knowledge, <strong>French tactical and command errors</strong> also shaped the outcome: wet mud swallowed French roundshot, Napoleon delayed attack till 11:30am, and Marshal Grouchy kept 33,000 French troops marching idly miles away.</p><p>Overall, while Prussia’s late arrival supplied the winning hammer blow, Wellington’s calm defensive positioning and square discipline proved slightly more decisive—because without them, no Allied army would have still stood on the ridge for Blücher to save.</p>',
      },
    },
    four_corners: [
      {
        statement: 'Waterloo was won mainly by Napoleon’s costly blunders rather than Wellington’s genius.',
        for_arg: 'Napoleon waited till 11:30am, detached 33,000 troops uselessly with Grouchy, left Hougoumont burning troops, and allowed Ney to destroy French cavalry.',
        against_arg: 'Wellington picked the ideal reverse-slope ridge, held squares calmly for seven hours against massive odds, and ambushed the Old Guard cleanly at dusk.',
      },
    ],
    standoff: {
      prompt: 'Who deserves more credit for defeating Napoleon at Waterloo: Wellington or Marshal Blücher?',
      side_a: 'Wellington — Held an untested mixed force intact against Europe’s finest emperor for eight brutal hours.',
      side_b: 'Blücher — Risked total annihilation marching wounded and 72 through mud to crush Napoleon’s flank.',
    },
    concept_focus: 'Battle of Waterloo (1815): Duke of Wellington, reverse slope, Hougoumont, infantry squares & Blücher’s Prussians',
  },
  {
    id: 'lesson_3_4',
    num: '12',
    ktNum: 3,
    prefix: 'KT 3.4',
    thematic_strand: 'Battlefield Case Study',
    title: 'KT 3.4: Case Study — The Battle of Balaclava (25 October 1854)',
    enquiry: 'Why did Balaclava (1854) bring both triumph and the tragic Charge of the Light Brigade?',
    datesBadge: '25 October 1854',
    topicLabel: 'Era 3 (c1700–c1900): Warfare in the Eighteenth and Nineteenth Centuries',
    specification_anchor:
      'KT3.4 Case study: The Battle of Balaclava (1854): reasons for its outcome; Lord Raglan.',
    learning_objective:
      'Contrast British successes by the 93rd Highlanders (Thin Red Line) and Heavy Brigade with Lord Raglan’s fatal miscommunicated written order that sent the Light Brigade down North Valley.',
    banner_image: '/images/warfare_british_society/l12_banner_light_brigade.jpg',
    banner_caption:
      'William Simpson’s 1855 lithograph showing Lord Cardigan’s Light Cavalry Brigade charging straight into Russian artillery down the North Valley at Balaclava (Public Domain).',
    bridges: ['Balaclava Port', 'Thin Red Line', 'Heavy Brigade', 'Raglan’s Fatal Order', 'Press & Legacy'],
    stages: [
      {
        stage: 1,
        date: 'Autumn 1854',
        title: 'Supply Port Danger & Lord Raglan’s Divided High Ground',
        tag: '⚓ CRIMEAN LOGISTICS THREAT',
        actor: 'Lord Raglan, Generals Lucan & Cardigan',
        trigger: 'Russian Raid on Balaclava Port, catching weakly fortified Turkish redoubts.',
        desc: 'Battle of Balaclava (1854) • Lord Raglan • Sevastopol • Balaclava harbour',
        connective: 'Endangered Britain’s vital supply dock while splitting Raglan on high cliffs far above the valley.',
        question: 'Why was Balaclava vital, and how did terrain hamper Lord Raglan?',
        level_4:
          'Balaclava was the vital supply port feeding Britain’s siege of Sevastopol, while Commander Lord Raglan sat 600 feet high on Sapouné Ridge seeing both valleys clearly—unlike cavalry chiefs down in flat dips.',
        image: '/images/warfare_british_society/l12_b3_balaclava_harbour_fenton.jpg',
        image_alt: 'Roger Fenton 1855 photograph of British warship HMS Leander and supply transports anchored inside narrow rocky Balaclava harbour',
        caption:
          'Balaclava harbour photographed by Roger Fenton in 1855: capturing this narrow cliff-lined supply port was Russia’s main objective on 25 October 1854 (Public Domain).',
        vss_stat: 'Sole British Supply Port • Raglan 600ft Above Valley',
        vss_html:
          'Russia attacked <strong>Balaclava</strong> to cut Britain’s Crimean supply port while commander <strong>Lord Raglan</strong> watched from 600ft cliffs—blind to cavalry views below.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> In 1854, Britain and France joined Turkey to besiege Russia’s naval base at Sevastopol. <strong>Balaclava</strong> was Britain’s narrow supply port feeding troops besieging Sevastopol with every biscuit and shell. On 25 October 1854, 25,000 Russians attacked across two parallel valleys to capture those docks.',
          '<span class="para-ref">[1.2]</span> Field Marshal <strong>Lord Raglan</strong>, a sixty-six-year-old Waterloo veteran, commanded the British force without having led troops in combat since 1815. Raglan watched from 600ft cliffs atop Sapouné Ridge, while cavalry generals Lucan and Cardigan sat in blind valley dips unable to see over ridges.',
        ],
      },
      {
        stage: 2,
        date: 'Morning, 25 Oct 1854',
        title: 'The "Thin Red Line" & Heavy Brigade Victories',
        tag: '🔴 MINIÉ RIFLES & SABRES',
        actor: 'Sir Colin Campbell (93rd Highlanders) & Heavy Brigade',
        trigger: 'Minié Rifle Volleys & Heavy Charge, smashing Russia’s morning attack.',
        desc: 'Thin Red Line • Minié rifle • Heavy Brigade • Lord Raglan',
        connective: 'Hurled back Russian horsemen in triumph before Raglan ordered cavalry to finish recovery.',
        question: 'Why did British foot and Heavy Cavalry stop Russia’s morning attacks?',
        level_4:
          'Armed with new long-range Minié rifles, 500 93rd Highlanders in two ranks ("the Thin Red Line") halted Russian cavalry, while Scarlett’s 800 Heavy Brigade riders routed 2,000 Russians uphill.',
        image: '/images/warfare_british_society/l12_b1_thin_red_line.jpg',
        image_alt: 'Robert Gibb 1881 oil painting The Thin Red Line showing 93rd Highlanders firing rifles in two ranks facing Russian cavalry',
        caption:
          'Robert Gibb’s 1881 painting The Thin Red Line: Sir Colin Campbell’s 93rd Highlanders used long-range Minié rifles in a double line to repel Russian cavalry (Public Domain).',
        vss_stat: '2 Ranks Only ("Thin Red Line") • 800 vs 2,000 Heavy Rout',
        vss_html:
          'First, Sir Colin Campbell’s 93rd Highlanders ("the <strong>Thin Red Line</strong>") halted cavalry with Minié rifles; then the <strong>Heavy Brigade</strong> routed 2,000 Russians uphill.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Morning fighting began badly when Russians overran Turkish redoubts atop Causeway Heights and began hauling away British naval guns. Charging toward Balaclava supply port came Russian horse, blocked by Campbell’s 93rd Highlanders in two lines—the "Thin Red Line". Their new Minié rifles killed enemy riders accurately at three times Waterloo musket range.',
          '<span class="para-ref">[2.2]</span> Minutes later came Britain’s Heavy Cavalry triumph. General Scarlett’s Heavy Brigade charged uphill with 800 riders to scatter ~2,000 surprised Russian horsemen in eight minutes while Raglan cheered from his ridge.',
        ],
      },
      {
        stage: 3,
        date: '11:00am, 25 Oct 1854',
        title: 'Lord Raglan’s Ambiguous Order & Rival Generals',
        tag: '✉️ FATAL FOURTH ORDER',
        actor: 'Lord Raglan, Captain Nolan, Lord Lucan & Lord Cardigan',
        trigger: 'Vague Cliff-Top Command & Personal Feuds, pointing riders toward the wrong guns.',
        desc: 'Lord Raglan • Captain Nolan • Lord Lucan • Lord Cardigan • miscommunication',
        connective: 'Sent 670 Light Horsemen galloping down the wrong death valley instead of Causeway Heights.',
        question: 'How did poor leadership and unclear orders cause the Charge?',
        level_4:
          'Watching Russians drag off British guns atop Causeway Heights, Raglan sent a vague ink order with hostile Captain Nolan to Lucan, who hated brother-in-law Cardigan and ordered him down North Valley instead.',
        image: '/images/warfare_british_society/l12_cameo_lord_raglan.jpg',
        image_alt: 'Roger Fenton 1855 monochrome portrait photograph of Field Marshal Lord Raglan seated in dark uniform coat',
        caption:
          'Roger Fenton’s 1855 portrait of Lord Raglan: personal bravery failed to offset vague written commands and bitter quarrels among aristocratic generals (MET, CC0).',
        vss_stat: 'Bought Ranks + Family Feuds + 1 Vague Order',
        vss_html:
          '<strong>Lord Raglan</strong> penned an ambiguous order seen only from 600ft cliffs, carried angrily by Captain Nolan to bitter rivals Lords Lucan and Cardigan below.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> The tragic Charge sprang from wealthy family purchase of aristocratic commissions rather than merit exams. Cavalry Chief Lord Lucan and Light Brigade leader Lord Cardigan were untrained brothers-in-law who hated each other fiercely while standing trapped in blind valley dips.',
          '<span class="para-ref">[3.2]</span> Seeing Russians move guns at 11am, <strong>Lord Raglan</strong> sent a vague order advancing "to the front" to save "the guns" without naming Causeway Heights. Hostile aide Captain Nolan rode down angrily, failed to clarify Causeway Heights, and gestured vaguely down North Valley. Grimly, Lucan ordered Cardigan forward.',
        ],
      },
      {
        stage: 4,
        date: '11:10am, 25 Oct 1854',
        title: 'The Charge of the Light Brigade Into Russian Crossfire',
        tag: '🐎 VALLEY OF DEATH',
        actor: 'Lord Cardigan & 670 Light Cavalrymen',
        trigger: '1.25-Mile Crossfire Gauntlet, tearing riders apart on three sides.',
        desc: 'Charge of the Light Brigade • North Valley • crossfire • Russian artillery',
        connective: 'Cut down courageous riders at point-blank range despite reaching enemy batteries at valley’s end.',
        question: 'What happened during the Charge of the Light Brigade down North Valley?',
        level_4:
          'Lord Cardigan led ~670 Light Brigade riders over a mile down flat North Valley under heavy Russian cannon and rifle fire from three sides, reaching the far guns before fighting bravely back.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Anatomy of a Command Failure',
          title: 'Four Links in the Fatal Balaclava Blunder (25 October 1854)',
          default_index: 0,
          caption: 'Step through how topography, bought aristocrats, and vague wording produced the notorious Charge.',
          so_what: 'The Charge demonstrated both awesome trooper discipline and how amateur aristocratic rivalries wrecked Victorian army command.',
          steps: [
            {
              tab_label: '1. Blind Hollow',
              date: 'Terrain Gap',
              badge: '600ft Divide',
              color: '#1d4ed8',
              title: 'Raglan Sees Height — Lucan Sees Only North Valley',
              prose: 'Raglan could look down onto Causeway Heights’ stolen British guns. Down inside the hollow, Lucan and Cardigan saw only an open mile-long corridor lined with Russian cannon at its far end.',
            },
            {
              tab_label: '2. Vague Ink',
              date: '4th Order',
              badge: 'Nolan’s Outburst',
              color: '#b45309',
              title: '"Prevent the Enemy Carrying Away the Guns"',
              prose: 'Raglan never named Causeway Heights clearly, and impatient Nolan pointed rudely down the valley without clarifying—leaving proud aristocrat Lucan too insulted to verify.',
            },
            {
              tab_label: '3. Three-Sided Fire',
              date: '1.25 Miles',
              badge: '20-Minute Ride',
              color: '#b91c1c',
              title: 'Russian Shells & Rifles Tear Into Both Flanks',
              prose: 'At 11:10am, Lord Cardigan trotted straight forward ahead of 670 Light Dragoons and Lancers. Shells and bullets hammered from left, right, and front, killing Nolan in the first minute.',
            },
            {
              tab_label: '4. French Rescue',
              date: 'Surviving Few',
              badge: 'Chasseurs Cover',
              color: '#047857',
              title: 'Horsemen Break Enemy Battery & Fight Back',
              prose: 'Incredible grit carried survivors right over the far Russian guns before French Chasseurs d’Afrique cleared northern hills so shattered British troopers rode back.',
            },
          ],
        },
        vss_stat: '~118 Killed • ~127 Wounded • 362 Horses Lost (of ~670)',
        vss_html:
          'Leading ~670 horsemen down North Valley, Cardigan rode 1.25 miles through Russian crossfire from three sides—losing <strong>245+ casualties</strong> and 362 horses.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Leading the Charge of the Light Brigade down North Valley, Lord Cardigan guided ~670 riders into a 1.25-mile crossfire gauntlet. Russian artillery and riflemen fired directly from both left and right ridges plus the far end at point-blank range.',
          '<span class="para-ref">[4.2]</span> Captain Nolan spurred across trying to turn them before shrapnel killed him. Despite ~245 casualties and over 360 horses down, courageous riders reached the enemy batteries before French Chasseurs d’Afrique covered survivors back.',
        ],
      },
      {
        stage: 5,
        date: '1854–1856',
        title: 'Outcome, Blame & Impact on Reform and Attitudes',
        tag: '⚖️ RESULT & REFORM FUEL',
        actor: 'Lord Raglan, The Times & Poet Alfred Tennyson',
        trigger: 'Press Outrage & Draw Verdict, exposing aristocratic purchase failure to Parliament.',
        desc: 'reasons for outcome • stalemate • aristocratic blame • Cardwell spur',
        connective: 'Saved Balaclava port tactically while discrediting commission-buying in British public eyes.',
        question: 'What was Balaclava’s outcome, and why did it shake old leadership?',
        level_4:
          'Tactically Balaclava was a bloody stalemate—Allies saved Balaclava docks, yet Russia kept Causeway Heights and guns—exposing how purchased commissions and poor orders caused tragic loss.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Balaclava Aftermath',
          title: 'Tactical Stalemate, Tennyson’s Verse & Aristocratic Shame',
          default_index: 0,
          caption: 'See why saving the port left an indecisive result that finally undermined officer rank-buying at home.',
          so_what: 'Scandal over Raglan and Lucan’s blundered orders discredited aristocratic commissions and fuelled Cardwell’s 1871 reforms.',
          steps: [
            {
              tab_label: '1. Tactical Draw',
              date: 'Evening 25 Oct',
              badge: 'Harbour Held',
              color: '#1d4ed8',
              title: 'Britain Keeps Docks While Russia Holds Heights',
              prose: 'Balaclava ended in stalemate: British troops protected vital supply ships inside Balaclava port, yet Russian armies clung onto captured Causeway Heights and Britain’s main paved road.',
            },
            {
              tab_label: '2. Tennyson’s Poem',
              date: 'Public Legend',
              badge: '600 Obeyed',
              color: '#b45309',
              title: 'Poet Laureate Celebrates Blind Soldier Courage',
              prose: 'Alfred, Lord Tennyson turned troopers’ fatal ride into national myth with "The Charge of the Light Brigade", praising brave obedience even while admitting "someone had blundered."',
            },
            {
              tab_label: '3. Political Backlash',
              date: 'Path to 1871',
              badge: 'Purchase Discredited',
              color: '#047857',
              title: 'MPs Probe Blame & Fuel Cardwell Merit Reforms',
              prose: 'Peers escaped court trial despite Raglan’s vague order and Lucan’s clash, yet public outrage permanently stained commission-buying and spurred Edward Cardwell’s 1871 abolition.',
            },
          ],
        },
        vss_img: '/images/warfare_british_society/atlas/wb_atlas_era_3_industrial_1700_1900.svg',
        vss_stat: 'Harbour Saved • Causeway Heights Lost • Reform Pressure',
        vss_html:
          'Though Britain saved Balaclava port, Russia held Causeway Heights, exposing <strong>Lord Raglan</strong>’s vague orders and sparking public anger toward bought noble command.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Tactically, the <strong>Battle of Balaclava (1854)</strong> ended in stalemate. Britain saved Balaclava port to feed its army, while Russia held Causeway Heights and paved roads. Later, Alfred Tennyson immortalised troopers’ obedience in <em>The Charge of the Light Brigade</em>.',
          '<span class="para-ref">[5.2]</span> Angry MPs probed the fiasco. Lord Cardigan escaped trial because Lord Raglan’s vague order meant Lucan had ordered him forward, plus aristocratic connections protected peers. Still, the scandal discredited purchased aristocratic ranks and fuelled support for Cardwell’s 1871 merit reforms.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Source A: William Simpson’s Panorama Showing British Dead & Sick at Balaclava (1855)',
        type: 'visual',
        image: '/images/warfare_british_society/l12_src_a_balaclava_valley_simpson.jpg',
        image_alt: '1855 lithograph by William Simpson showing wounded and freezing British soldiers waiting on stretchers along muddy Balaclava harbour docks',
        caption: 'William Simpson’s eyewitness lithograph of sick and shivering soldiers awaiting ships at Balaclava docks after the autumn battles of 1854 (Public Domain).',
        provenance: 'Contemporary lithograph drawn on location in Crimea by Scottish war artist William Simpson, published in London in 1855.',
        question_badge: 'Source Inference',
        question: 'What does Source A reveal about the wider consequences of losing Causeway Heights’ paved road after Balaclava?',
        model_answer:
          'Simpson shows that losing the main paved Woronzoff road during Balaclava forced wet, sick, and freezing British troops to drag carts and stretchers painfully across open muddy tracks to reach harbour ships.',
        context: 'Notice how keeping Balaclava harbour open mattered vitally, yet Russia holding the heights crippled Britain’s winter transport until Peto laid railway tracks.',
        discussion_prompt: 'Why is an eyewitness artist drawing winter suffering at Balaclava docks valuable evidence alongside heroic battle paintings?',
      },
      {
        letter: 'B',
        title: 'Source B: Lord Raglan’s Exact Written Fourth Order (25 October 1854)',
        type: 'text',
        quote:
          'Lord Raglan wishes the cavalry to advance rapidly to the front, follow the enemy, and try to prevent the enemy carrying away the guns. Troop horse-artillery may accompany. French cavalry is on your left. Immediate.',
        provenance: 'Original handwritten order drafted by General Airey on Lord Raglan’s instruction atop Sapouné Ridge, 25 October 1854 (National Army Museum).',
        question_badge: 'Command Analysis',
        question: 'How does the wording of Source B prove why poor orders contributed heavily to the Charge of the Light Brigade?',
        model_answer:
          'Raglan’s vague phrase "advance rapidly to the front" omitted exact compass bearings or ridge names, so cavalry commanders seated below in a hollow unable to see Causeway Heights misread the order as attacking the visible North Valley guns.',
        context: 'French commander General Pierre Bosquet famously muttered as he watched British riders gallop off: "It is magnificent, but it is not war; it is madness."',
        discussion_prompt: 'Who carried more blame for misreading Source B: Raglan for writing loosely, Nolan for snapping angrily, or Lucan for refusing to clarify?',
      },
      {
        letter: 'C',
        title: 'Source C: Portrait of Light Brigade Leader Lord Cardigan',
        type: 'visual',
        image: '/images/warfare_british_society/l12_src_c_lord_cardigan.jpg',
        image_alt: 'Victorian oil painting portrait by Sir Francis Grant depicting James Brudenell 7th Earl of Cardigan mounted in full Hussar uniform',
        caption: 'Sir Francis Grant’s portrait of James Brudenell, 7th Earl of Cardigan, whose wealthy aristocratic status bought his command before Balaclava (Public Domain).',
        provenance: 'Formal aristocratic portrait painted c1855 by Victorian society artist Sir Francis Grant.',
        question_badge: 'Provenance & Purpose',
        question: 'How does Source C reflect the weaknesses in officer recruitment exposed at Balaclava?',
        model_answer:
          'Decked in lavish gold-braided Hussar furs painted to honour noble prestige, Cardigan symbolised wealthy amateurs who spent £40,000 buying high command without merit training—and refused peaceful cooperation with brother-in-law Lucan.',
        context: 'Remarkably, Cardigan rode all the way into the far Russian battery unscathed before riding straight back to dine aboard his private luxury yacht in Balaclava harbour.',
        discussion_prompt: 'Did Cardigan show admirable class bravery leading the charge—or reckless neglect riding straight back without rallying survivors?',
      },
      {
        letter: 'D',
        title: 'Source D: Trooper George Loy Smith Remembers the Heavy Brigade Victory (1854)',
        type: 'text',
        quote:
          'When our Heavy Brigade bugles blew uphill into three times our weight of grey-coated Russians, the crash of steel on helmets roared loud as ironworks; in eight minutes their proud horsemen tumbled downhill broken.',
        provenance: 'A Victorian Soldier’s Reminiscences by Sergeant George Loy Smith, 11th Hussars / Heavy Brigade witness (adapted).',
        question_badge: 'Forgotten Success',
        question: 'How does Source D show why historians say the Light Brigade disaster overshadows real British success at Balaclava?',
        model_answer:
          'Smith’s eyewitness account confirms Scarlett’s Heavy Brigade defeated a huge Russian cavalry force uphill in eight minutes, which alongside the 93rd Highlanders prevented Russian troops from reaching Balaclava port.',
        context: 'Because Alfred Tennyson’s poem and Russell’s columns focused heavily on the tragic Light Brigade, public memory often forgets two brilliant earlier British victories that same morning.',
        discussion_prompt: 'Why do dramatic military blunders often linger longer in national memory than calm defensive successes?',
      },
      {
        letter: 'E',
        title: 'Source E: Times Dispatch Calling for Inquiry (14 November 1854)',
        type: 'text',
        quote:
          'If only the splendid courage of British dragoons had been matched by staff heads above them; the nation weeps not for soldiers lacking heart, but asks sternly why no one spoke clear English from the ridge.',
        provenance: 'Editorial and report adapted from The Times following William Howard Russell’s Balaclava coverage, November 1854.',
        question_badge: 'Public Reaction',
        question: 'How does Source E illustrate the new political power of nineteenth-century newspapers after Balaclava?',
        model_answer:
          'The Times separated ordinary soldiers’ immense bravery from upper-class commanders’ confusion, turning newspaper readers directly against aristocratic incompetence and building pressure for Cardwell’s reforms.',
        context: 'Unlike the Duke of Wellington’s tightly controlled press notes in 1815, Crimean journalists publicly cross-examined living generals in print.',
        discussion_prompt: 'Why did blaming generals instead of blaming common soldiers mark a major shift in Victorian attitudes toward ordinary troops?',
      },
    ],
    vocab: [
      { term: 'Battle of Balaclava (1854)', definition: '25 October 1854 Crimean War clash saving Balaclava supply port yet scarred by the Charge of the Light Brigade.' },
      { term: 'Lord Raglan', definition: 'British commander in Crimea whose ambiguous cliff-top written command contributed to the Light Brigade blunder.' },
      { term: 'Thin Red Line', definition: 'Sir Colin Campbell’s 93rd Highlanders breaking Russian cavalry using long-range Minié rifles in two ranks rather than squares.' },
      { term: 'Heavy Brigade', definition: '800 heavy British horsemen led by General Scarlett who bravely defeated ~2,000 Russian cavalry uphill that morning.' },
      { term: 'Charge of the Light Brigade', definition: 'Heroic yet futile 1.25-mile charge by 670 British riders into Russian artillery crossfire due to misread orders.' },
      { term: 'Purchase of commissions', definition: 'Wealth-based rank buying that put feuding nobles like Lords Lucan and Cardigan over cavalry without training.' },
    ],
    vocab_cloze_text:
      'During the <strong>Battle of Balaclava (1854)</strong>, the 93rd Highlanders stood firm as the <strong>Thin Red Line</strong> while the <strong>Heavy Brigade</strong> routed Russian horse uphill. Sadly, under commander <strong>Lord Raglan</strong>, ambiguous cliff-top orders and feuding generals caused by the <strong>purchase of commissions</strong> sent 670 men down North Valley in the tragic <strong>Charge of the Light Brigade</strong>.',
    do_now: [
      {
        q: 'Last Lesson Recall (KT 3.3): Why did British infantry lock into hollow four-deep squares at Waterloo (1815)?',
        a: 'To protect against Marshal Ney’s cavalry charges using Brown Bess muskets and bayonets.',
      },
      {
        q: 'Earlier Unit Recall (KT 3.1): Which 1853 rifle weapon doubled effective British infantry accuracy compared with Waterloo?',
        a: 'The Pattern 1853 Enfield / Minié rifle shooting conical lead bullets up to 600 yards.',
      },
      {
        q: 'Earlier Unit Recall (KT 3.2): Why was Times journalist William Howard Russell’s presence in Crimea unprecedented?',
        a: 'He sent uncensored telegraph eye-witness dispatches exposing official muddles straight to British voters.',
      },
    ],
    quiz: [
      { stage: 1, q: 'Why was Balaclava harbour vital to the Allied armies in autumn 1854?', options: ['It was Britain’s narrow supply port feeding troops besieging Sevastopol', 'It held France’s Royal Palace', 'It connected trains straight to Paris', 'Russian kings lived inside it'], a: 'It was Britain’s narrow supply port feeding troops besieging Sevastopol', explanation: 'All food, ammunition, and winter gear landed at Balaclava.' },
      { stage: 1, q: 'When was the Battle of Balaclava fought?', options: ['25 October 1854', '18 June 1815', '1 July 1916', '22 July 1298'], a: '25 October 1854', explanation: 'Balaclava took place on 25 October 1854 during the Crimean War.' },
      { stage: 1, q: 'Who commanded the overall British expeditionary force in Crimea in 1854?', options: ['Field Marshal Lord Raglan', 'Arthur Wellesley, Duke of Wellington', 'Edward Cardwell', 'Field Marshal Haig'], a: 'Field Marshal Lord Raglan', explanation: '66-year-old Lord Raglan led British forces on Sapouné Ridge.' },
      { stage: 1, q: 'Why did Lord Raglan and his cavalry commanders read the battlefield differently?', options: ['Raglan watched from 600ft cliffs while Lucan and Cardigan sat in blind valley dips', 'Thick smoke hid high cliffs all morning', 'Lucan refused glasses', 'Telegraphs snapped'], a: 'Raglan watched from 600ft cliffs while Lucan and Cardigan sat in blind valley dips', explanation: 'Terrain elevation hid Causeway Heights from cavalry officers down below.' },
      { stage: 2, q: 'Why could Sir Colin Campbell’s 93rd Highlanders repel cavalry in just two thin ranks ("Thin Red Line")?', options: ['New Minié rifles killed enemy riders accurately at three times Waterloo musket range', 'Barbed wire blocked Russian horse', 'Scottish longbows fired rapidly', 'French tanks drove ahead'], a: 'New Minié rifles killed enemy riders accurately at three times Waterloo musket range', explanation: 'Extended Minié accuracy let thin two-deep lines hold off charging cavalry.' },
      { stage: 2, q: 'What notable success did General James Scarlett’s Heavy Brigade achieve around 9:30am?', options: ['Charged uphill with 800 riders to scatter ~2,000 surprised Russian horsemen', 'Captured all Turkish cannon back cleanly', 'Escorted Raglan off Sapouné Ridge', 'Built the Crimean steam railway'], a: 'Charged uphill with 800 riders to scatter ~2,000 surprised Russian horsemen', explanation: 'Heavy Brigade riders fought bravely and broke a huge Russian force uphill.' },
      { stage: 2, q: 'What early Russian success triggered Lord Raglan’s panic around 10:30am?', options: ['Russians overran Turkish redoubts atop Causeway Heights and began hauling away British naval guns', 'Russian ships sank HMS Leander', 'Highlanders ran out of boots', 'Cardigan resigned mid-morning'], a: 'Russians overran Turkish redoubts atop Causeway Heights and began hauling away British naval guns', explanation: 'Raglan urgently wanted cavalry to stop Russia stealing captured British guns.' },
      { stage: 2, q: 'Which vital strategic target did the 93rd Highlanders and Heavy Brigade successfully save?', options: ['Balaclava supply port itself', 'All four Turkish redoubts', 'Moscow Kremlin', 'Sevastopol fortress'], a: 'Balaclava supply port itself', explanation: 'Russian forces never broke through to destroy British harbour stores.' },
      { stage: 3, q: 'Which pair of feuding aristocratic brothers-in-law led British Cavalry and the Light Brigade?', options: ['Lord Lucan and Lord Cardigan', 'Cromwell and Fairfax', 'Edward I and Wallace', 'Cardwell and Russell'], a: 'Lord Lucan and Lord Cardigan', explanation: 'Personal hatred blocked clear tactical discussion between Lucan and Cardigan.' },
      { stage: 3, q: 'Why was Lord Raglan’s Fourth Order dangerously unclear?', options: ['It ordered advancing "to the front" to save "the guns" without naming Causeway Heights', 'It was written in ancient French', 'It asked cavalry to dismount', 'It accidentally named Waterloo'], a: 'It ordered advancing "to the front" to save "the guns" without naming Causeway Heights', explanation: 'Unclear phrasing misled cavalry standing in a blind low valley.' },
      { stage: 3, q: 'How did aide Captain Louis Nolan worsen the fatal order delivery?', options: ['Rode down angrily, failed to clarify Causeway Heights, and gestured vaguely down North Valley', 'Dropped the paper into a ditch', 'Fled to Sevastopol', 'Delivered the message three days late'], a: 'Rode down angrily, failed to clarify Causeway Heights, and gestured vaguely down North Valley', explanation: 'Nolan’s rude arrogance prevented Lucan from verifying the target.' },
      { stage: 3, q: 'How had Lucan and Cardigan both reached top British cavalry commands?', options: ['Wealthy family purchase of aristocratic commissions rather than merit exams', 'Years leading New Model troopers', 'Passing Camberley Staff College', 'Parliamentary promotion laws'], a: 'Wealthy family purchase of aristocratic commissions rather than merit exams', explanation: 'Balaclava exposed the fatal weakness of buying senior ranks.' },
      { stage: 4, q: 'Approximately how many Light Brigade riders trotted into North Valley at 11:10am?', options: ['Around 670 riders', 'Around 10,000 horsemen', 'Barely 45 riders', '4,000 Scots infantry'], a: 'Around 670 riders', explanation: 'Just ~670 cavalrymen rode into crossfire down North Valley.' },
      { stage: 4, q: 'Why were casualties so devastating inside North Valley?', options: ['Russian artillery and rifles fired from both flanking ridges and the far end', 'Marsh mud drowned half the horses before firing', 'British rifles misfired continuously', 'Night snow froze riders'], a: 'Russian artillery and rifles fired from both flanking ridges and the far end', explanation: 'Enfilading artillery tore through riders across a mile-and-a-quarter kill box.' },
      { stage: 4, q: 'Which allied cavalry unit rode boldly onto Fedioukine Hills to cover the surviving British retreat?', options: ['French Chasseurs d’Afrique', 'Prussian Hussars under Blücher', 'Scottish pikemen', 'Turkish heavy infantry'], a: 'French Chasseurs d’Afrique', explanation: 'Brave French cavalry silenced northern Russian guns so survivors escaped.' },
      { stage: 4, q: 'Roughly how many British troopers and horses were lost in those twenty minutes of the Charge?', options: ['~245+ soldiers killed or wounded and over 360 horses', 'Zero casualties', 'Over 15,000 dead', 'Exactly 10 soldiers'], a: '~245+ soldiers killed or wounded and over 360 horses', explanation: 'Though brave survivors reached the guns, over a third became casualties.' },
      { stage: 5, q: 'Why is the overall military outcome of Balaclava best judged as an Allied stalemate or mixed outcome?', options: ['Britain saved Balaclava port while Russia held Causeway Heights and paved roads', 'Russia burned all British steamships and ended the war', 'Lord Cardigan captured Sevastopol alone', 'Both armies surrendered immediately'], a: 'Britain saved Balaclava port while Russia held Causeway Heights and paved roads', explanation: 'Port saved, yet Russian capture of the paved road worsened winter suffering.' },
      { stage: 5, q: 'Which famous poem by Alfred, Lord Tennyson immortalised the Light Brigade’s discipline?', options: ['The Charge of the Light Brigade ("Theirs not to reason why")', 'Henry V St Crispin’s Day', 'Dulce et Decorum Est', 'Scotland Forever!'], a: 'The Charge of the Light Brigade ("Theirs not to reason why")', explanation: 'Tennyson praised soldiers’ obedience while hinting "Someone had blundered."' },
      { stage: 5, q: 'How did Balaclava’s command scandal shape wider British army history?', options: ['It discredited purchased aristocratic ranks and fuelled support for Cardwell’s 1871 merit reforms', 'It forced Britain to ban cavalry within ten weeks', 'It brought back longbows immediately', 'It prevented newspapers writing about wars'], a: 'It discredited purchased aristocratic ranks and fuelled support for Cardwell’s 1871 merit reforms', explanation: 'Public fury over aristocratic mistakes made professional reform unstoppable.' },
      { stage: 5, q: 'Why did Lord Cardigan avoid court-martial despite losing hundreds of men?', options: ['Lord Raglan’s vague order meant Lucan had ordered him forward, plus aristocratic connections protected peers', 'He disappeared onto Russian ships', 'Newspapers praised him as Napoleon’s equal', 'No casualties actually occurred'], a: 'Lord Raglan’s vague order meant Lucan had ordered him forward, plus aristocratic connections protected peers', explanation: 'Blame bounced endlessly between Raglan, Lucan, Cardigan, and dead Captain Nolan.' },
    ],
    exam_practice: {
      q3: {
        comp: 'difference',
        question: 'Explain one way in which cavalry fared differently at Naseby (1645) compared with the Battle of Balaclava (1854).',
        model:
          'At Naseby (1645), Cromwell’s mounted Ironsides proved decisive by charging unbroken into Royalist infantry flanks against slow smoothbore muskets, whereas at Balaclava (1854) the 93rd Highlanders’ new long-range Minié rifles stopped Russian horse in two ranks and Russian rifled artillery shattered the Light Brigade down North Valley.',
        tier_2m:
          'At Naseby cavalry decided the battle by beating footmen, while at Balaclava rifles stopped Russian cavalry and artillery cut down the Light Brigade.',
      },
      q5: {
        question: '‘Lord Raglan’s poor leadership was the main reason for the failure of the Charge of the Light Brigade at Balaclava (1854).’ How far do you agree? Explain your answer.',
        stimulus: ['Lord Raglan’s written orders', 'topography and rival commanders'],
        tier_l1:
          'I agree because Lord Raglan wrote a confusing message from high cliffs and did not stop the Light Brigade charging down the wrong valley into enemy cannons.',
        tier_l2:
          'Lord Raglan’s written orders failed to name Causeway Heights clearly, confusing Lucan. However, topography and rival commanders also mattered because Lucan stood blind in a dip and hated Cardigan.',
        tier_l4:
          '<p>Lord Raglan’s flawed leadership triggered the Light Brigade disaster, though the topography of the hills, feuding aristocratic officers, and new artillery firepower made his mistake catastrophic.</p><p>First, <strong>Lord Raglan’s written orders</strong> broke the golden rule of clear military command. Sitting 600 feet high on Sapouné Ridge, he ordered cavalry vaguely "to the front" to prevent guns being carried away—without specifying Causeway Heights—forcing commanders below to guess blindly.</p><p>Second, <strong>topography and rival commanders</strong> multiplied that confusion. Trapped in a low valley dip, Lord Lucan could not see Causeway Heights at all; meanwhile, intense family hatred between Lucan and Lord Cardigan—both appointed through wealthy commission-buying—and Captain Nolan’s arrogant refusal to clarify left Cardigan marching stoically into North Valley’s visible cannon instead.</p><p>Finally, from own knowledge, <strong>modern Crimean firepower</strong> punished every command blunder severely: three-sided Russian artillery crossfire and Minié riflemen tore 245+ casualties out of 670 riders despite French Chasseur cover.</p><p>Overall, while blind topography and toxic aristocratic feuds ruined clarification on the ground, Lord Raglan bore ultimate responsibility as commander-in-chief for drafting an unclear order without checking his generals shared his sightlines.</p>',
      },
    },
    four_corners: [
      {
        statement: 'Lord Lucan and Lord Cardigan deserve heavier blame for the Charge of the Light Brigade than Lord Raglan does.',
        for_arg: 'Petty aristocratic hatred between two untrained brothers-in-law and refusal to ask sane questions drove 670 riders directly down the wrong valley.',
        against_arg: 'As overall commander-in-chief sitting high on Sapouné Ridge, Raglan drafted an ambiguous order with no compass landmarks and hired reckless Captain Nolan.',
      },
    ],
    standoff: {
      prompt: 'Was the Battle of Balaclava overall a British failure rather than a success?',
      side_a: 'Failure — 245+ riders fell needlessly and Russia held Causeway Heights, wrecking Britain’s winter supply road.',
      side_b: 'Strategic success — The Thin Red Line and Heavy Brigade saved vital Balaclava port so the army survived to take Sevastopol.',
    },
    concept_focus: 'Battle of Balaclava (1854): Thin Red Line, Heavy Brigade, Lord Raglan’s fatal order & Charge of the Light Brigade',
  },
];

module.exports = { KT3_LESSONS };
