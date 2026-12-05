/**
 * Key Topic 2 Lesson Data (Lessons 5–8): c1500–c1700 — Warfare and English society in the early modern period
 * Pearson Edexcel GCSE (9–1) History Paper 1 Option 12 (1HI0/12)
 */

const KT2_LESSONS = [
  {
    id: 'lesson_2_1',
    num: '05',
    ktNum: 2,
    prefix: 'KT 2.1',
    thematic_strand: 'Weapons, Tactics & Command',
    title: 'KT 2.1: Early Modern Weapons, Pike-and-Shot & the Standing Army, c1500–c1700',
    enquiry: 'How far did early modern weaponry and a standing army transform English warfare by 1700?',
    datesBadge: 'c1500–c1700',
    topicLabel: 'Era 2 (c1500–c1700): Warfare and English Society in the Early Modern Period',
    specification_anchor:
      'KT2.1 The nature of warfare: continuity and change in composition (musketeer, pikemen, dragoons, cavalry); development of a standing army; impact of developments in weaponry (new muskets and pistols).',
    learning_objective:
      'Trace continuity and change in infantry, pike, dragoon, and cavalry roles between 1500 and 1700, explaining how matchlocks, flintlocks, pistols, and the standing army reshaped combat.',
    banner_image: '/images/warfare_british_society/l05_banner_de_gheyn_musketeer.jpg',
    banner_caption:
      'Drawing by Jacob de Gheyn II from his 1607 Wapenhandelinghe manual showing a matchlock musketeer carefully clearing burning cord beside his powder pan (Rijksmuseum, CC0).',
    bridges: ['Musket & Matchlock', 'Pike-and-Shot Teams', 'Cavalry & Dragoons', 'Flintlock & Bayonet', '1660 Standing Army'],
    stages: [
      {
        stage: 1,
        date: '1500–1640',
        title: 'From Longbow to Matchlock Musket & Reload Drill',
        tag: '🔫 GUNPOWDER FIREARMS',
        actor: 'Tudor & Stuart Musketeers',
        trigger: 'Replacing Yew Bows (1595), arming footmen with cheap mass-trained firearms.',
        desc: 'musketeer • new muskets • matchlock • continuity & change',
        connective: 'Replaced decades of boyhood archery practice with drills anyone could learn in weeks.',
        question: 'Why did early modern English armies replace the longbow with muskets?',
        level_4:
          'Even though matchlock muskets shot slower than longbows, governments replaced bows officially by 1595 because recruits learned gun drill in weeks and lead bullets penetrated plate armour.',
        image: '/images/warfare_british_society/l05_cameo_matchlock_musket.jpg',
        image_alt: 'Museum photograph of an authentic seventeenth-century wooden matchlock musket with bandolier powder case',
        caption:
          'Seventeenth-century matchlock musket and powder flask: bullets hit harder than arrows, though smouldering match cords failed in heavy rain (CC BY 2.0).',
        vss_stat: '1595 Longbow Retired • Heavy Lead Shot',
        vss_html:
          'From the <strong>sixteenth</strong> century, changes in army <strong>composition</strong> saw matchlock <strong>musketeers</strong> replace archers, trading arrow speed for deadlier <strong>weaponry</strong>.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Early in the sixteenth century, English kings prized the longbow, yet firearms crossed from Europe and altered <strong>warfare</strong>. In 1595, Queen Elizabeth ordered county militias to retire bows for <strong>new muskets</strong>. Archers needed ten years of growth, whereas ordinary recruits learned musket drill in three weeks rather than ten years—reshaping army <strong>composition</strong>.',
          '<span class="para-ref">[1.2]</span> This gunpowder <strong>weaponry</strong> transformed combat despite flaws. Matchlocks weighed twenty pounds, used wooden props, and pierced armour at eighty yards. However, rain and wind ruined loose powder and slow-match sparks, forcing forty-two drill steps to fire once per minute.',
        ],
      },
      {
        stage: 2,
        date: '1550–1680',
        title: 'Combined Tactics: Pikemen & Musketeers',
        tag: '🔱 PIKE-AND-SHOT DEFENCE',
        actor: 'Infantry Pikemen & Supporting Shot',
        trigger: 'Slow Musket Reloading, forcing 16-foot pikemen to shield gunners.',
        desc: 'pikemen • musketeer • pike-and-shot • salvo fire',
        connective: 'Paired blocks of sixteen-foot spears directly alongside musket sleeves so horse charges failed.',
        question: 'Why did musketeers still depend on pikemen in early modern battles?',
        level_4:
          'While musketeers took a full minute to reload after firing, pikemen stood in tight squares with sixteen-foot ash spears to protect defenceless gunners from charging enemy cavalry.',
        image: '/images/warfare_british_society/l05_b1_pike_and_shot.jpg',
        image_alt: 'Engraving by Jacob de Gheyn showing a seventeenth-century pikeman lifting a sixteen-foot pike across his shoulder',
        caption:
          'Plate from Jacob de Gheyn’s Exercise of Arms (1607) showing an early modern pikeman holding a long ash spear in standard drill posture (MET, CC0).',
        vss_stat: '16-Foot Ash Pikes • Dutch Countermarch Drill',
        vss_html:
          'Slow loading forced <strong>musketeer</strong> wings to shelter beside central blocks of sixteen-foot <strong>pikemen</strong>, firing in rolling ranks or shock Swedish salvos.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Because a <strong>musketeer</strong> stood helpless while swabbing his barrel for a minute, infantry needed bodyguards. Generals therefore teamed musketeers with heavy squares of <strong>pikemen</strong>. Carrying ash spears sixteen to eighteen feet long, pikemen shielded slow-loading gunners from cavalry charges inside bristling steel hedges.',
          '<span class="para-ref">[2.2]</span> Fire tactics evolved steadily to stop silent reloading gaps. Under the Dutch countermarch, six ranks stepped forward in turns for continuous shooting. By the 1630s, Sweden’s Gustavus Adolphus doubled lines so three ranks fired simultaneously for terrifying shock before charging. Opposing pike blocks then locked shafts and shoved while musketeers swung gun butts.',
        ],
      },
      {
        stage: 3,
        date: '1580–1690',
        title: 'Continuity & Change: Cavalry & Dragoons',
        tag: '🐎 SWORDS, PISTOLS & DRAGOONS',
        actor: 'Harquebusiers & Mounted Infantry Dragoons',
        trigger: 'Lightweight Firearms on Horseback, shifting cavalry roles.',
        desc: 'cavalry • dragoons • pistols • Civil War horse',
        connective: 'Turned heavy knightly lancers into agile sword-and-pistol troopers alongside fast dragoons.',
        question: 'How did dragoons and pistol-armed cavalry differ in seventeenth-century combat?',
        level_4:
          'Heavy plate lancers vanished; faster cavalry fought at the gallop with swords and pistols, while dragoons were mounted infantry who rode ponies to hedges then dismounted to shoot.',
        image: '/images/warfare_british_society/l05_b3_flintlock_pistol.jpg',
        image_alt: 'Seventeenth-century carbine and metal flintlock cavalry pistol preserved in museum collection',
        caption:
          'Early modern carbine and horseman’s pistol: lightweight firearms let mobile cavalry skirmish and strike before galloping with swords (CC0).',
        vss_stat: 'Ponies to Hedges -> Dismount & Fire',
        vss_html:
          'Mounted <strong>dragoons</strong> seized bridges and hedges on foot with muskets, while lighter <strong>cavalry</strong> shed full plate to charge at the trot with <strong>pistols</strong> and swords.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Horsemen changed almost as drastically as foot troops. Full steel slowed horses down, so seventeenth-century <strong>cavalry</strong> wore thick leather buff coats, breastplate, backplate, and open-faced lobster-pot helmets. Early German caracole tactics saw riders trotting gently to fire short-range <strong>pistols</strong>, yet this lacked shock against steady pikes compared with bold sword charges.',
          '<span class="para-ref">[3.2]</span> Alongside heavy horse rode a clever hybrid soldier type called <strong>dragoons</strong>. Rather than fighting from tall warhorses, dragoons were mounted infantry riding ponies swiftly to hedges or bridges ahead of battle. There they dismounted, tied their ponies together, and stayed behind cover to shoot crisp musket volleys.',
        ],
      },
      {
        stage: 4,
        date: '1660–1700',
        title: 'Flintlock Muskets, Bayonets & the Standing Army',
        tag: '⚔️ PROFESSIONAL STANDING FORCE',
        actor: 'King Charles II, Royal Guards & Ordnance Board',
        trigger: 'Coldstream Guards (1661) & Flintlock-Bayonet Pairing, ending pike squares.',
        desc: 'new muskets • flintlock • bayonet • development of a standing army',
        connective: 'Replaced temporary Civil War musters and unwieldy pikes with England’s first permanent army.',
        question: 'How did the flintlock, bayonet, and standing army transform war after 1660?',
        level_4:
          'Flintlock muskets doubled fire speed safely using steel sparks, socket bayonets turned every musketeer into his own pikeman by 1700, and Charles II retained a small permanent standing army.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Late-17c Breakthroughs',
          title: 'Three Inventions That Created the Modern Infantry Regiment',
          default_index: 0,
          caption: 'See how better sparks, steel blades, and permanent tax budgets turned two soldier types into one standing unit.',
          so_what: 'By 1700, pikemen had disappeared entirely: one trained regular soldier could shoot three times a minute and repel cavalry with steel.',
          steps: [
            {
              tab_label: '1. Flintlock Spark',
              date: '1660s–1690s',
              badge: 'Safe & Fast',
              color: '#047857',
              title: 'Flint Strikes Steel — Goodbye Smouldering Rope',
              prose: 'Replacing match cord with a spring-loaded flint hammer made muskets far safer near gunpowder kegs, worked better in damp weather, and raised fire rate to three shots per minute.',
            },
            {
              tab_label: '2. Socket Bayonet',
              date: '1689–1700',
              badge: 'Pikes Obsolete',
              color: '#b91c1c',
              title: 'A Locking Blade Around the Muzzle',
              prose: 'Early plug bayonets jammed inside barrels and stopped shooting. Socket bayonets clipped cleanly outside the barrel so infantry could keep loading and hold off horses—making separate pikemen obsolete by 1700.',
            },
            {
              tab_label: '3. Standing Army',
              date: '1660 Onwards',
              badge: 'Permanent Force',
              color: '#1d4ed8',
              title: 'Charles II Keeps Paid Royal Regiments',
              prose: 'After restoring the monarchy in 1660, Parliament disbanded Cromwell’s huge army yet let Charles II keep Guards regiments—including the Coldstream Guards—establishing Britain’s permanent standing army.',
            },
          ],
        },
        vss_stat: '1660–61 Permanent Royal Regiments • 1700 No More Pikes',
        vss_html:
          'In the late <strong>seventeenth</strong> century, <strong>new muskets</strong> with flint sparks and bayonets replaced pikes, while Charles II’s guards began the <strong>development of a standing army</strong>.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Three shifts reshaped late Stuart armies after 1660. First, flintlock <strong>new muskets</strong> replaced glowing ropes. A spring hammer struck flint on steel in the pan, eliminating dangerous glowing ropes and firing three shots per minute.',
          '<span class="para-ref">[4.2]</span> Second, the socket bayonet locking round the outside of a flintlock muzzle ended pikes by 1700. Third, came the <strong>development of a standing army</strong>. Suspicious MPs feared paid peacetime soldiers might silence Parliament like Cromwell had, yet let Charles II keep paid Horse and Guards regiments permanently on state payroll.',
        ],
      },
      {
        stage: 5,
        date: '1500–1700',
        title: 'Weighing Continuity & Change Across Two Centuries',
        tag: '⚖️ 1500 VS 1700 AUDIT',
        actor: 'William III’s Redcoats & Royal Navy Support',
        trigger: 'State Finance & Royal Ordnance, sustaining 40,000+ regulars by 1697.',
        desc: 'continuity & change • field artillery • infantry majority',
        connective: 'Turned seasonal medieval levies into permanently uniformed, bayonet-armed redcoats backed by mobile artillery.',
        question: 'What showed the greatest change—and continuity—between 1500 and 1700?',
        level_4:
          'Longbows and pikes gave way completely to flintlock muskets, bayonets, and a permanent standing army, though noble birth still dominated high officer commissions and cavalry kept vital shock roles.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: '1500 vs 1700 Balance Sheet',
          title: 'What Changed—and What Stayed Similar—by 1700?',
          default_index: 0,
          caption: 'Compare weapons, permanent army finance, and officer rank across two Early Modern centuries.',
          so_what: 'Redcoat firepower and Treasury credit remade English armies, even while aristocrats kept leading every regiment.',
          steps: [
            {
              tab_label: '1. Sharp Weapon Shift',
              date: '1500 to 1700',
              badge: 'Weapons Revolution',
              color: '#047857',
              title: 'Bows & Pikes Replaced by Bayonet Redcoats',
              prose: 'Seasonal feudal levies, longbows, and sixteen-foot pikes vanished as trained infantry loaded pre-measured paper cartridges into flintlock muskets fitted with socket bayonets.',
            },
            {
              tab_label: '2. Permanent State Force',
              date: '1697 Milestone',
              badge: '40,000+ Regulars',
              color: '#1d4ed8',
              title: 'Parliamentary Tax & Bank of England Credit',
              prose: 'William III kept over 40,000 uniformed regular soldiers year-round by 1697, backed permanently by steady Parliamentary taxation and Bank of England credit.',
            },
            {
              tab_label: '3. Stubborn Continuity',
              date: 'Tactical & Social',
              badge: 'Noble Command',
              color: '#b45309',
              title: 'Shock Cavalry, Smoothbores & Aristocratic Rank',
              prose: 'Despite modern finance, smoothbore barrels still wobbled round shot unpredictably, shock cavalry stayed vital, and wealthy nobles dominated virtually every senior officer rank.',
            },
          ],
        },
        vss_img: '/images/warfare_british_society/atlas/wb_atlas_era_1_2_medieval_early_modern.svg',
        vss_stat: 'Longbows/Pikes Gone • Aristocrats Still Commanding',
        vss_html:
          'By 1700, England fielded a disciplined <strong>standing army</strong> armed with flintlocks and bayonets, though wealthy nobles still kept a tight grip over officer posts.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Comparing 1500 with 1700 shows sharp change from seasonal medieval levies to bayonet-armed redcoats. Feudal bows and sixteen-foot pikes vanished as William III sustained 40,000+ regulars in 1697. Armies relied on regular Parliamentary taxation, Bank of England credit, state uniforms, and pre-measured paper cartridges containing ball and powder together.',
          '<span class="para-ref">[5.2]</span> Yet stubborn continuity remained inside standing <strong>composition</strong>. Shock <strong>cavalry</strong> still mattered, and smoothbores stayed very inaccurate because round balls wobbled inside smooth barrels. Above all, wealthy nobles continued dominating virtually every senior officer post.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Source A: Seventeenth-Century Siege Cannon & Artillery Carriage Woodcut',
        type: 'visual',
        image: '/images/warfare_british_society/l05_src_a_17c_artillery.jpg',
        image_alt: 'Early seventeenth-century German engraving of a heavy wheeled bronze field cannon with iron-rimmed wooden wheels',
        caption: 'Early seventeenth-century artillery engraving showing stronger wheeled carriages and cast barrels replacing clunky medieval iron staves (Public Domain).',
        provenance: 'Seventeenth-century European military handbook engraving illustrating wheeled artillery carriages and recoil geometry.',
        question_badge: 'Change Over Time',
        question: 'How does Source A show progress in artillery engineering compared with medieval siege bombards?',
        model_answer:
          'Source A shows lighter cast bronze barrels mounted on balanced spoked wheels with elevating wedges, making artillery easier to haul and aim on battlefields rather than sitting immobile outside castle walls.',
        context: 'Despite lighter carriages, heavy seventeen-century guns still moved slower than walking infantry down muddy English lanes.',
        discussion_prompt: 'Why did artillery still kill far fewer battle soldiers in 1645 than muskets, pikes, and cavalry swords?',
      },
      {
        letter: 'B',
        title: 'Source B: Humfrey Barwick Explains Why Muskets Beat Longbows (1594)',
        type: 'text',
        quote:
          'Give me a man who has never drawn a bow in his life, and in twenty days’ training with a musket he shall shoot straight at eighty paces, whereas a weak, hungry, or cold archer cannot draw his bow to his ear.',
        provenance: 'A Breefe Discourse Concerning the Force and Effect of all Manuall Weapons of Fire by English veteran Captain Humfrey Barwick, 1594.',
        question_badge: 'Source Inference',
        question: 'What decisive practical argument does Source B make for abandoning England’s beloved longbow?',
        model_answer:
          'Barwick argues muskets needed only twenty days’ training and relied on gunpowder rather than human strength, meaning cold, hungry, or tired infantrymen still shot deadly lead.',
        context: 'Traditionalists like Sir John Smythe argued bitterly against Barwick, claiming bows shot five times faster and worked in rain.',
        discussion_prompt: 'If Sir John Smythe was right that bows shot faster and kept dry in rain, why did Privy Councillors still back Barwick by 1595?',
      },
      {
        letter: 'C',
        title: 'Source C: King Charles II’s Royal Warrant for the Guards (1661)',
        type: 'text',
        quote:
          'We hold it necessary for the peace of our kingdoms and safety of our person to continue in pay our Horse and Foot Guards, disciplined constantly under royal commission.',
        provenance: 'Royal Treasury Warrant of King Charles II, January 1661, retained on the establishment of the Coldstream Guards and Life Guards.',
        question_badge: 'Turning Point Evidence',
        question: 'Why does Source C represent a landmark moment in the development of a British standing army?',
        model_answer:
          'Source C marks the moment the Crown officially kept paid, full-time peacetime regiments permanently under arms in 1661 instead of disbanding all soldiers between foreign wars.',
        context: 'Critics in Parliament feared paid royal soldiers might turn tyrannical like Cromwell’s Major-Generals, capping early standing forces tightly.',
        discussion_prompt: 'Why did English MPs worry deeply about a king keeping a paid army during peacetime?',
      },
      {
        letter: 'D',
        title: 'Source D: Re-Enacted Seventeenth-Century Dragoon & Cavalry Charge',
        type: 'visual',
        image: '/images/warfare_british_society/l05_src_d_dragoon_soldier.jpg',
        image_alt: 'Mounted seventeenth-century soldiers wearing buff leather coats and metal helmets galloping across grass with standards',
        caption: 'Living-history demonstration illustrating buff-coat English Civil War cavalry and mobile horsemen in battle array (CC BY 2.0).',
        provenance: 'Modern historical re-enactment reconstruction based on surviving English Civil War buff coats, lobster helmets, and saddle pistols.',
        question_badge: 'Reliability & Provenance',
        question: 'What are the strengths and limitations of Source D for a historian studying seventeenth-century cavalry?',
        model_answer:
          'Source D accurately reconstructs authentic buff-leather coats, lobster helmets, and horse speed from surviving museum items, though clean modern grass lacks the smoke, horse terror, and mud of 1640s battles.',
        context: 'Thick oiled leather buff coats turned glancing sword cuts comfortably without crippling horsemen under iron weight.',
        discussion_prompt: 'Why do historians still use reconstructed equipment trials alongside written drill books like Jacob de Gheyn’s?',
      },
      {
        letter: 'E',
        title: 'Source E: Parliament’s Army List Notes the Disappearance of the Pike (1699)',
        type: 'text',
        quote:
          'Whereas bayonets fitted onto sockets round the fusil barrel enable every foot soldier both to fire cleanly and to repel charging horse, pike companies are hereby reduced across our regiments.',
        provenance: 'Adapted summary from late-Stuart War Office regimental clothing and ordnance regulations, c1699 (The National Archives, WO 24).',
        question_badge: 'Cause & Consequence',
        question: 'According to Source E, what single weapon development ended two hundred years of pike-and-shot combat?',
        model_answer:
          'Source E shows that fitting hollow socket bayonets around musket barrels let every infantryman shoot and defend himself simultaneously, making separate sixteen-foot pikemen unnecessary.',
        context: 'Britain fought the 1704 Battle of Blenheim without a single company of pikemen remaining in line.',
        discussion_prompt: 'How did removing separate pikemen make generals’ battle formations much simpler and deadlier?',
      },
    ],
    vocab: [
      { term: 'Musketeer', definition: 'Foot soldier armed with a heavy smoothbore firearm, initially needing slow-match cords and a wooden forked rest.' },
      { term: 'Pikemen', definition: 'Early modern infantry carrying sixteen-foot ash spears in tight squares to protect reloading musketeers from cavalry.' },
      { term: 'Dragoons', definition: 'Mobile infantry riding small horses to seize hedges, bridges, or walls before dismounting to fight with muskets.' },
      { term: 'Flintlock musket', definition: 'Safer, faster firearm striking flint against steel to ignite gunpowder reliably without glowing match cords.' },
      { term: 'Standing army', definition: 'Permanent, full-time professional military force paid year-round even in peacetime, begun under Charles II in 1660–61.' },
      { term: 'Socket bayonet', definition: 'Blade clipping neatly round a musket’s outside rim so soldiers could both shoot and repel horse charges.' },
    ],
    vocab_cloze_text:
      'Between 1500 and 1640, the matchlock <strong>musketeer</strong> needed dense squares of <strong>pikemen</strong> for protection while loading, while <strong>dragoons</strong> rode horses quickly to fight on foot. After 1660, the faster <strong>flintlock musket</strong> fitted with a hollow <strong>socket bayonet</strong> rendered separate pikes obsolete, helping King Charles II anchor England’s first permanent <strong>standing army</strong>.',
    do_now: [
      {
        q: 'Last Lesson Recall (KT 1.4): How did sharpened wooden stakes and ploughed mud aid Henry V at Agincourt (1415)?',
        a: 'Stakes impaled horses while rain-soaked mud bogged down heavy French armour and broke their charge.',
      },
      {
        q: 'Prior Unit Recall (KT 1.1): Why were early fourteenth-century forged cannon mostly used in sieges rather than open fields?',
        a: 'They weighed tonnes, moved slowly by ox cart, and took too long to reload.',
      },
      {
        q: 'Prior Unit Recall (KT 1.2): Who held high command in medieval English armies and why?',
        a: 'Noble earls and barons because social rank brought land wealth and loyal retainers.',
      },
    ],
    quiz: [
      { stage: 1, q: 'In what year did Queen Elizabeth’s government formally replace longbows with firearms in county militias?', options: ['1595', '1509', '1660', '1415'], a: '1595', explanation: 'In 1595, county militias formally dropped longbows for firearms.' },
      { stage: 1, q: 'What major training advantage did the matchlock musket hold over the English longbow?', options: ['Ordinary recruits learned musket drill in three weeks rather than ten years', 'Muskets weighed under two pounds', 'Muskets shot twenty bullets a minute', 'Match cord burned safely underwater'], a: 'Ordinary recruits learned musket drill in three weeks rather than ten years', explanation: 'Rapid basic training offset the musket’s slower rate of fire.' },
      { stage: 1, q: 'What was the main weather weakness of a sixteenth-century matchlock musket?', options: ['Wind and rain ruined slow-match sparks and loose priming powder', 'Barrels bent when snow settled', 'Wooden props snapped above 15 degrees', 'Flint stones dissolved in fog'], a: 'Wind and rain ruined slow-match sparks and loose priming powder', explanation: 'Rain doused smouldering cords and turned open pan powder into black sludge.' },
      { stage: 1, q: 'How fast did a typical early matchlock musketeer load and fire per minute?', options: ['Once per minute (42 drill steps)', 'Fifteen shots per minute', 'Six shots every ten seconds', 'Twice per hour'], a: 'Once per minute (42 drill steps)', explanation: 'Careful powder measuring and ramming kept early fire slow.' },
      { stage: 2, q: 'Why did armies field tight blocks of pikemen beside musketeers?', options: ['Sixteen-foot spears shielded slow-loading gunners from cavalry charges', 'Pikemen carried spare barrels of cannonballs', 'Pikes could be thrown like spears across trenches', 'Pikemen dug tunnels under enemy walls'], a: 'Sixteen-foot spears shielded slow-loading gunners from cavalry charges', explanation: 'Mutual support made pike-and-shot blocks tough against cavalry.' },
      { stage: 2, q: 'Approximately how long was an early modern pikeman’s ash spear?', options: ['Sixteen to eighteen feet long', 'Four feet long', 'Thirty-five feet long', 'Six feet long'], a: 'Sixteen to eighteen feet long', explanation: 'Long sixteen-foot pikes stopped horses well clear of infantry.' },
      { stage: 2, q: 'How did King Gustavus Adolphus’s "Swedish salvo" improve musket tactics?', options: ['Three ranks fired simultaneously for terrifying shock before charging', 'One soldier stayed mounted firing all night', 'Soldiers fired blindly from behind stone castles', 'Gunners used bows while waiting'], a: 'Three ranks fired simultaneously for terrifying shock before charging', explanation: 'Salvo volleys stunned enemy lines with heavy simultaneous noise and lead.' },
      { stage: 2, q: 'What happened during the brutal hand-to-hand stage called the "push of pike"?', options: ['Opposing pike blocks locked shafts and shoved while musketeers swung gun butts', 'Generals exchanged polite ransom lists', 'Dragoons raced away with baggage carts', 'Cavalry rode peacefully between squares'], a: 'Opposing pike blocks locked shafts and shoved while musketeers swung gun butts', explanation: 'Closed infantry battles dissolved into brutal pike pushing and clubbing.' },
      { stage: 3, q: 'What battlefield role defined dragoons in the sixteenth and seventeenth centuries?', options: ['Mounted infantry riding ponies swiftly to hedges or bridges then dismounting to shoot', 'Heavily armoured medieval lancers charging in full plate', 'Royal artillery engineers dragging siege cannon', 'Sea-borne marines steering warships'], a: 'Mounted infantry riding ponies swiftly to hedges or bridges then dismounting to shoot', explanation: 'Dragoons used horses for speed and dismounted to fight with muskets.' },
      { stage: 3, q: 'What protective gear replaced full medieval steel leg-and-arm armour for Stuart cavalry?', options: ['Thick leather buff coats, breastplate, backplate, and lobster-pot helmet', 'Light linen shirts with wooden shields', 'Chainmail shrouds down to stirrups', 'Red wool frock coats with shakos'], a: 'Thick leather buff coats, breastplate, backplate, and lobster-pot helmet', explanation: 'Lighter partial armour preserved horse stamina while stopping sword cuts.' },
      { stage: 3, q: 'What firearms did early seventeenth-century cavalry carry at their saddles?', options: ['Pair of pistols alongside a heavy broadsword', 'Heavy twin-wheeled cannons', 'Six-foot yew longbows', 'Breech-loading Enfield rifles'], a: 'Pair of pistols alongside a heavy broadsword', explanation: 'Cavalry fought with saddle pistols and straight swords.' },
      { stage: 3, q: 'What weakness hampered the wheel-lock caracole cavalry tactic?', options: ['Trotting gently to fire short-range pistols lacked shock against steady pikes', 'Horses refused all oats after pistol noise', 'Pistols fired twenty miles away', 'English lords banned German tactics'], a: 'Trotting gently to fire short-range pistols lacked shock against steady pikes', explanation: 'Galloping sword-first charges proved far more decisive than slow pistol caracoles.' },
      { stage: 4, q: 'Why was the flintlock musket safer and faster than older matchlocks?', options: ['A spring hammer struck flint on steel in the pan, eliminating dangerous glowing ropes', 'Flint used water instead of powder', 'Soldiers loaded through the rear breech', 'Cartridges weighed zero ounces'], a: 'A spring hammer struck flint on steel in the pan, eliminating dangerous glowing ropes', explanation: 'Spring-loaded flint sparks cured glowing-cord fires and boosted rate to three shots/min.' },
      { stage: 4, q: 'What invention finally ended separate pikemen in the British Army around 1700?', options: ['The socket bayonet locking round the outside of a flintlock muzzle', 'The Maxim machine gun', 'The six-foot yew bow', 'Barbed wire fences'], a: 'The socket bayonet locking round the outside of a flintlock muzzle', explanation: 'Socket bayonets let musketeers defend themselves against horses while still shooting.' },
      { stage: 4, q: 'Which early 1660s development marked the birth of England’s first permanent standing army?', options: ['Charles II keeping paid Horse and Guards regiments permanently on state payroll', 'Edward I calling a 40-day baronial host', 'Parliament banning all soldiers forever', 'Hiring 50,000 Scots under Wallace'], a: 'Charles II keeping paid Horse and Guards regiments permanently on state payroll', explanation: 'Keeping Coldstream and Guard units started continuous peacetime forces.' },
      { stage: 4, q: 'Why did Restoration MPs limit the size of Charles II’s early standing army?', options: ['They feared paid peacetime soldiers could be used to silence Parliament like Cromwell had', 'Gunpowder had run out in London vaults', 'Uniform wool cost too much', 'Soldiers demanded houses in Kent'], a: 'They feared paid peacetime soldiers could be used to silence Parliament like Cromwell had', explanation: 'Suspicion of military dictatorship kept Restoration troop numbers small.' },
      { stage: 5, q: 'Why could an army of 1700 maintain larger, steadier forces than in 1500?', options: ['Regular Parliamentary taxation, Bank of England credit, and state uniforms', 'Free feudal knight service from barons', 'Ransom gold seized in Harfleur', 'Mandatory Sunday spear drill'], a: 'Regular Parliamentary taxation, Bank of England credit, and state uniforms', explanation: 'Permanent national taxation and credit funded regular regiments cleanly.' },
      { stage: 5, q: 'Which feature stayed remarkably unchanged between 1500 and 1700 on battlefields?', options: ['Wealthy nobles continued dominating senior officer command and shock cavalry mattered', 'Every English soldier fought in full plate steel', 'Archers shot 15 arrows a minute', 'Field artillery outranged modern radar'], a: 'Wealthy nobles continued dominating senior officer command and shock cavalry mattered', explanation: 'Social elitism in command and cavalry’s decisive shock charges persisted.' },
      { stage: 5, q: 'How accurate were early modern smoothbore muskets beyond eighty yards?', options: ['Very inaccurate because round balls wobbled inside smooth barrels', 'Pinpoint accurate to 800 yards', 'Laser-guided via smoke trails', 'Only effective against ships'], a: 'Very inaccurate because round balls wobbled inside smooth barrels', explanation: 'Unrifled barrels restricted accurate fire to short volley distances.' },
      { stage: 5, q: 'What replaced slow loose powder horns by the late 1690s?', options: ['Pre-measured paper cartridges containing ball and powder together', 'Metallic brass breech shells', 'Trench hand grenades', 'Hollow wooden tubes'], a: 'Pre-measured paper cartridges containing ball and powder together', explanation: 'Paper cartridges sped up flintlock loading dramatically.' },
    ],
    exam_practice: {
      q3: {
        comp: 'difference',
        question: 'Explain one way in which infantry weapons changed between c1500 and c1700.',
        model:
          'In c1500, English armies relied on yew longbows alongside slow matchlock muskets shielded by sixteen-foot pikes, whereas by c1700 longbows and pikemen had vanished as regular infantry fought uniformly with faster flintlock muskets fitted with socket bayonets.',
        tier_2m:
          'In 1500 infantry used bows and slow matchlocks with pikes, whereas by 1700 every infantryman used flintlock guns with bayonets.',
      },
      q4: {
        question: 'Explain why English armies changed significantly between c1500 and c1700.',
        stimulus: ['new muskets and bayonets', 'the development of a standing army'],
        tier_l1:
          'Armies changed because flintlock muskets and bayonets were much better than older longbows and pikes, and the king kept soldiers permanently.',
        tier_l2:
          'New muskets like the flintlock fired faster and worked in bad weather, while socket bayonets replaced pikes. Also, the development of a standing army after 1660 gave soldiers permanent pay and uniforms.',
        tier_l4:
          '<p>Early modern warfare changed structurally between 1500 and 1700 as weapon technology fused infantry roles together and state taxation made permanent professional troops sustainable.</p><p>First, <strong>new muskets and bayonets</strong> ended the medieval reliance on archers and pikemen. Flintlock mechanisms tripled reliable fire rate over damp matchlocks, while socket bayonets clipping outside barrels let gunners repel horses directly—eliminating pikes completely by 1700.</p><p>Second, the <strong>development of a standing army</strong> after Charles II’s Restoration in 1660–61 created full-time regiments like the Coldstream Guards, kept constantly drilled in peacetime rather than disbanding after every war.</p><p>Finally, from own knowledge, the trauma of the <strong>English Civil War and New Model Army (1645)</strong> proved how disciplined uniforms, printed drill manuals, and Parliament’s Excise and Assessment taxes could pay permanent regiments reliably into William III’s campaigns.</p>',
      },
    },
    four_corners: [
      {
        statement: 'The socket bayonet (1690s) changed infantry combat more than the matchlock musket did in the 1500s.',
        for_arg: 'It fused pikemen and musketeers into one flexible bayonet-armed infantry soldier able to both fire and fight off cavalry.',
        against_arg: 'Replacing ten-year boyhood bowmen with three-week trained musketeers in 1595 launched the entire gunpowder revolution.',
      },
    ],
    standoff: {
      prompt: 'Did early modern gunpowder truly reduce noble influence in the English army by 1700?',
      side_a: 'Yes — Common infantry trained in weeks formed the overwhelming backbone of flintlock lines.',
      side_b: 'No — Wealthy gentlemen still purchased commissions and kept elite cavalry posts.',
    },
    concept_focus: 'Musketeers, pikemen, dragoons, cavalry, flintlocks, bayonets & the post-1660 standing army',
  },
  {
    id: 'lesson_2_2',
    num: '06',
    ktNum: 2,
    prefix: 'KT 2.2',
    thematic_strand: 'Recruitment & Society',
    title: 'KT 2.2: Recruitment, Training & the New Model Army (c1500–c1700)',
    enquiry: 'Why was the New Model Army created, and how did it change recruitment and training?',
    datesBadge: 'c1500–c1700',
    topicLabel: 'Era 2 (c1500–c1700): Warfare and English Society in the Early Modern Period',
    specification_anchor:
      'KT2.2 The experience of war: recruitment and training of combatants (including the New Model Army).',
    learning_objective:
      'Compare Tudor militia musters and early Civil War pressing with the creation, merit-based promotion, strict discipline, and printed training of the 1645 New Model Army.',
    banner_image: '/images/warfare_british_society/l06_banner_new_model_army.jpg',
    banner_caption:
      'Historical reconstruction illustrating Civil War musketeers and pikemen firing black-powder volleys under thick battle smoke (geograph, CC BY-SA 2.0).',
    bridges: ['Tudor Trained Bands', 'Civil War Pressing', '1645 Self-Denying Law', 'Redcoat Discipline', 'Putney Merit'],
    stages: [
      {
        stage: 1,
        date: '1558–1642',
        title: 'Elizabethan Musters & Stuart Trained Bands',
        tag: '📋 PART-TIME MILITIA',
        actor: 'County Lords Lieutenant & Parish Constables',
        trigger: '1558 Militia Act, replacing feudal array with shire Trained Bands.',
        desc: 'Trained Bands • Elizabethan militia • early modern recruitment',
        connective: 'Gave England local county part-timers who trained poorly and refused marching abroad.',
        question: 'How did Tudor recruitment work before the English Civil Wars?',
        level_4:
          'Under the 1558 Militia Act, Lords Lieutenant called monthly musters, forming elite county Trained Bands after 1573, though poor men bribed officers or marched half-trained.',
        image: '/images/warfare_british_society/l06_b1_trained_bands_london.jpg',
        image_alt: 'Nineteenth-century oil painting of Parliamentary and Royalist horsemen clashing across Marston Moor in 1644',
        caption:
          'Depiction of the 1644 Battle of Marston Moor, where divided regional armies convinced Oliver Cromwell England needed one national force (Public Domain).',
        vss_stat: '1573 Trained Bands • Often Refused Foreign Wars',
        vss_html:
          'Tudor <strong>recruitment</strong> relied on county Lords Lieutenant mustering part-time <strong>Trained Bands</strong> whose members resented leaving their own shire borders.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Under Tudor Queen Elizabeth’s Militia Act (1558), county Lords Lieutenant took charge of shire readiness. From 1573, the Crown picked sturdy locals for monthly drill inside elite <strong>Trained Bands</strong>. For foreign wars, magistrates forced poor unemployed beggars into ranks.',
          '<span class="para-ref">[1.2]</span> When the English Civil Wars began in 1642, rural musters failed badly. Except for London (around 6,000–8,000 armed citizens), country Trained Bands drilled rarely, hated leaving home shires, and spent musters drinking. Forced conscripts deserted both Royalists and Parliament.',
        ],
      },
      {
        stage: 2,
        date: '1644–Feb 1645',
        title: 'Deadlock & Founding the New Model Army',
        tag: '📜 1645 MILITARY REFORM',
        actor: 'Sir Thomas Fairfax & Oliver Cromwell',
        trigger: 'Self-Denying Ordinance (1645), removing noble amateurs from Parliament’s commands.',
        desc: 'New Model Army • 1645 • Thomas Fairfax • Self-Denying Ordinance',
        connective: 'Replaced sleepy local associations with England’s first national full-time fighting force.',
        question: 'Why did Parliament establish the New Model Army in February 1645?',
        level_4:
          'Frustrated by cautious noble generals refusing to defeat Charles I, Parliament passed the Self-Denying Ordinance and founded a full-time national New Model Army under Fairfax and Cromwell.',
        image: '/images/warfare_british_society/l06_cameo_thomas_fairfax.jpg',
        image_alt: 'Seventeenth-century portrait engraving of General Sir Thomas Fairfax, commander of the New Model Army',
        caption:
          'Portrait of Sir Thomas Fairfax, appointed Lord General of the New Model Army at thirty-three in 1645 after Parliament’s reforms (Rijksmuseum, CC0).',
        vss_stat: '22,000 National Soldiers • 12 Foot & 11 Horse Regiments',
        vss_html:
          'After 1644 deadlock, Parliament passed the Self-Denying Ordinance and raised the <strong>New Model Army</strong> under <strong>Sir Thomas Fairfax</strong> and Cromwell.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> By late 1644, bloody draws proved noble Parliamentary generals lacked the ruthless will to beat King Charles. Parliament passed the Self-Denying Ordinance in 1645. This law forced MPs and Lords to resign military commands so professional officers could take over.',
          '<span class="para-ref">[2.2]</span> Alongside this came the <strong>New Model Army</strong>, launched in February 1645 under thirty-three-year-old General Sir Thomas Fairfax. Exempted to lead horse, Oliver Cromwell’s brilliant leadership of disciplined Ironsides cavalry proved indispensable across 22,000 Westminster-paid troops.',
        ],
      },
      {
        stage: 3,
        date: '1645–1649',
        title: 'Promotion on Merit & Puritan Redcoat Discipline',
        tag: '⚖️ MERIT OVER BIRTH',
        actor: 'Ironside Troopers & Plain-Russet Captains',
        trigger: 'Cromwell’s Promotion Rule, choosing brave godly soldiers ahead of aristocrats.',
        desc: 'promotion on merit • discipline • Ironsides • uniform red coats',
        connective: 'Put skilled tradesmen, butchers, and yeomen into officer sashes while banning camp vices.',
        question: 'How did leadership, pay, and discipline make the New Model Army unique?',
        level_4:
          'Fairfax and Cromwell promoted captains on merit rather than noble birth, paid 8d a day regularly, dressed footmen in Venetian red coats, and flogged deserters or plunderers.',
        image: '/images/warfare_british_society/l06_b3_lobster_helmet_ironside.jpg',
        image_alt: 'Excavated seventeenth-century iron lobster-tailed pot cavalry helmet with cheek guards and nasal bar',
        caption:
          'Seventeenth-century iron lobster-tailed pot helmet worn by New Model Army Ironsides troopers during battle charges (CC BY 2.0).',
        vss_stat: '8d Infantry Daily Pay • First Standard Red Coats',
        vss_html:
          'Fairfax’s <strong>New Model Army</strong> pioneered uniform red coats, strict anti-plunder discipline, regular parliamentary pay, and <strong>promotion on merit</strong> ahead of noble rank.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Under Cromwell’s promotion rule—choosing merit over birth—Parliament’s <strong>New Model Army</strong> put skilled yeomen and tradesmen into officer sashes. Cromwell promoted skilled, committed men on merit ahead of noble birth, valuing plain captains ahead of idle earls.',
          '<span class="para-ref">[3.2]</span> Foot troops wore Venetian red coats (Redcoats) under strict Laws of War banning camp vices. Swearing brought fines, drunkenness earned wooden horse rides, while desertion or looting brought tongue-boring or execution. Steady 8 pence daily pay cut desertion.',
        ],
      },
      {
        stage: 4,
        date: '1607–1660',
        title: 'Printed Drill Books & Religious Commitment',
        tag: '📖 TRAINED BY THE BOOK',
        actor: 'Drill Serjeants & Puritan Soldiers',
        trigger: 'Jacob de Gheyn’s Printed Manuals, standardising every battle step.',
        desc: 'training of combatants • printed drill manuals • Puritan morale',
        connective: 'Turned raw pressed recruits into synchronised firing machines driven by strong religious faith.',
        question: 'How were New Model soldiers trained to move and shoot together?',
        level_4:
          'Recruits practised constant collective drills from illustrated manuals like de Gheyn’s Exercise of Arms while Puritan sermons and Soldier’s Pocket Bibles forged fierce battlefield morale.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Inside the Drill Yard',
          title: 'What Turned Raw Recruits Into Unbreakable Regiments',
          default_index: 0,
          caption: 'See how daily printed drill, shared uniforms, and religious conviction transformed Civil War combat.',
          so_what: 'Standardised full-time training finally gave English foot soldiers the unit coordination missing throughout medieval wars.',
          steps: [
            {
              tab_label: '1. Printed Drill',
              date: '42 Step Sequences',
              badge: 'Synchronised Fire',
              color: '#1d4ed8',
              title: 'Illustrated Manuals Teach Every Motion',
              prose: 'Cheap printing presses put books like Jacob de Gheyn’s Wapenhandelinghe into sergeants’ pockets, ensuring troops in London or Yorkshire loaded muskets and turned pikes identically.',
            },
            {
              tab_label: '2. Full-Time Practice',
              date: 'Daily Camp Drill',
              badge: 'No Home Leave',
              color: '#047857',
              title: 'Marching, Countermarching & Riding Knee-to-Knee',
              prose: 'Unlike weekend village militias, New Model soldiers lived under canvas continuously, learning how to pivot squares rapidly and gallop together then rally cleanly after charges.',
            },
            {
              tab_label: '3. Shared Purpose',
              date: 'Sermons & Pocket Bibles',
              badge: 'Fierce Morale',
              color: '#b45309',
              title: 'Fighting for God, Liberty & Steady Wages',
              prose: 'Singing psalms before battle and carrying pocket scripture booklets convinced Puritan troopers they fought God’s own cause, keeping ranks steady under artillery fire.',
            },
          ],
        },
        vss_stat: 'First Army-Wide Shared Drill Manuals & Uniforms',
        vss_html:
          'Unlike medieval archers, New Model <strong>training of combatants</strong> drilled entire units daily from printed manuals while Puritan preaching lifted camp morale.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Modern war forced New Model <strong>training of combatants</strong> into strict collective teamwork. Using illustrated printed books like Jacob de Gheyn’s <em>Exercise of Arms</em>, sergeants drilled companies daily so troops advanced together, turned sixteen-foot pikes, and fired volleys cleanly.',
          '<span class="para-ref">[4.2]</span> Faith powered New Model drill further. Puritan soldiers carried the 16-page <em>Souldiers Pocket Bible</em> of martial Bible verses encouraging courage and discipline, convinced God backed their cause. Roughly half its infantry had to be conscripted through county quotas, yet relentless camp training welded them sharp.',
        ],
      },
      {
        stage: 5,
        date: '1647–1660',
        title: 'Political Radicals & Lasting Army Legacy',
        tag: '🏛️ PUTNEY & BEYOND',
        actor: 'Army Agitators, Levellers & Oliver Cromwell',
        trigger: 'Unpaid Arrears (1647), sparking England’s first democratic soldier debates at Putney.',
        desc: 'Putney Debates • New Model legacy • standing discipline',
        connective: 'Showed trained common soldiers could enter national politics—and left blueprints for Britain’s later army.',
        question: 'What was the wider legacy of the New Model Army for British history?',
        level_4:
          'Even after Cromwell’s death and 1660 disbandment, the New Model Army set the template for national funding, red uniforms, formal drill, and disciplined regular regiments.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Beyond the Battlefield',
          title: 'How Did the New Model Army Change Politics and Army Tradition?',
          default_index: 0,
          caption: 'Trace how artisan soldiers briefly entered democracy debates before shaping Britain’s permanent regiments.',
          so_what: 'Though disbanded in 1660, Fairfax and Cromwell’s regular regiments bequeathed red coats, national pay, and daily drill.',
          steps: [
            {
              tab_label: '1. Putney Radicals',
              date: 'Autumn 1647',
              badge: 'Soldier Agitators',
              color: '#b45309',
              title: 'Weavers & Cobblers Argue for Votes at Putney',
              prose: 'When Parliament tried disbanding unpaid veterans in 1647 without arrears, elected soldier Agitators debated Cromwell at Putney over democratic voting rights for ordinary citizens.',
            },
            {
              tab_label: '2. 1660 Disbandment',
              date: 'Restoration Shift',
              badge: 'Nobles Return',
              color: '#b91c1c',
              title: 'Charles II Restores Aristocratic Commissions',
              prose: 'Fearing politically active Puritan veterans, MPs and Charles II paid off most New Model regiments in 1660, allowing wealthy nobles to buy senior army commissions again.',
            },
            {
              tab_label: '3. Lasting Blueprint',
              date: 'Enduring Model',
              badge: 'Redcoat Legacy',
              color: '#047857',
              title: 'Red Coats, National Pay & Daily Collective Drill',
              prose: 'Fairfax’s 1645 army left three permanent British traditions behind: Venetian red uniforms, central tax-funded wages, and collective daily platoon drill.',
            },
          ],
        },
        vss_img: '/images/warfare_british_society/atlas/wb_atlas_era_1_2_medieval_early_modern.svg',
        vss_stat: 'Venetian Red Uniforms & Merit Model Born in 1645',
        vss_html:
          'The <strong>New Model Army</strong> created national pay, daily collective <strong>training of combatants</strong>, red coats, and political debates at Putney—reshaping British military traditions.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Turning weavers and cobblers into full-time regulars brought political shocks. When MPs tried disbanding the army in 1647 without back wages, elected soldiers argued with Cromwell at Putney for democratic votes. Later, Parliament and the restored king feared a politically active, Puritan veteran army and disbanded most regiments in 1660.',
          '<span class="para-ref">[5.2]</span> Senior officer posts were once again bought by wealthy nobles rather than won on merit under Charles II. Even so, the <strong>New Model Army</strong> forged three enduring British military traditions: redcoats, national pay taxation, and collective daily drill first perfected under Fairfax in 1645.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Source A: An Agreement of the People — Putney Soldier Demands (1647)',
        type: 'visual',
        image: '/images/warfare_british_society/l06_src_a_putney_debates_pamphlet.jpg',
        image_alt: 'Printed 1647 English Civil War pamphlet title page reading An Agreement of the People',
        caption: 'Printed 1647 title page of An Agreement of the People, drafted with New Model Army soldier representatives during the Putney Debates (Public Domain).',
        provenance: 'Contemporary printed political manifesto drafted by Army Agitators and Levellers, October–November 1647.',
        question_badge: 'Source Inference',
        question: 'What does Source A reveal about how service in the New Model Army changed ordinary soldiers’ confidence and expectations?',
        model_answer:
          'Source A shows ordinary troopers and foot soldiers stopped accepting silent obedience to rich lords, drafting printed demands for fair elections and equal legal rights after fighting for Parliament.',
        context: 'Colonel Thomas Rainsborough told the Putney meeting that "the poorest he that is in England hath a life to live as the greatest he."',
        discussion_prompt: 'Why did noble MPs fear an armed army of literate tradesmen printing political manifestos like Source A?',
      },
      {
        letter: 'B',
        title: 'Source B: Oliver Cromwell Defends Merit-Based Officers (September 1643)',
        type: 'text',
        quote:
          'I had rather have a plain, russet-coated captain that knows what he fights for, and loves what he knows, than that which you call a gentleman and is nothing else.',
        provenance: 'Letter written by Oliver Cromwell to Sir William Spring and Suffolk Parliamentarians defending his appointment of low-born officers, Sept 1643.',
        question_badge: 'Author’s Purpose',
        question: 'Why did Cromwell’s argument in Source B clash sharply with medieval and Royalist traditions of army command?',
        model_answer:
          'Cromwell directly rejected the centuries-old assumption that noble birth fitted men to lead, insisting commitment, military competence, and godly character mattered far more than family status.',
        context: 'Despite this bold letter, senior generals like Fairfax and Cromwell himself mostly came from landed gentry rather than landless labourers.',
        discussion_prompt: 'Why did Cromwell quickly abandon promotion from the ranks once King Charles II returned to the throne in 1660?',
      },
      {
        letter: 'C',
        title: 'Source C: The Souldiers Pocket Bible Issued to Troops (1643)',
        type: 'visual',
        image: '/images/warfare_british_society/l06_src_c_soldiers_pocket_bible.jpg',
        image_alt: 'Sixteenth-century printed title page of The Souldiers Pocket Bible containing martial scripture verses',
        caption: 'Title page of The Souldiers Pocket Bible (London, August 1643), buttoned inside soldiers’ coats to stiffen morale and strict behaviour (Public Domain).',
        provenance: 'London printed pocket booklet compiled August 1643 and distributed among Parliamentary troops.',
        question_badge: 'Morale & Training',
        question: 'How does Source C help historians explain why the New Model Army fought harder and plundered less than rival armies?',
        model_answer:
          'Source C selected Old Testament battle verses teaching soldiers that victory came from obeying God, keeping dry powder clean, and avoiding theft, helping bind Puritan troopers into disciplined units.',
        context: 'Soldiers buttoned the thin sixteen-page pamphlet safely inside their red wool coats next to their chest.',
        discussion_prompt: 'Did Puritan zeal help win battles—or did regular 8d-a-day cash wages matter more in preventing looting?',
      },
      {
        letter: 'D',
        title: 'Source D: New Model Army Rules Against Swearing & Plundering (1645)',
        type: 'text',
        quote:
          'No soldier shall blaspheme, swear, steal sheep, break hedges, or take free food from any countryman upon pain of riding the wooden horse, boring of the tongue, or death by martial court.',
        provenance: 'Adapted extract from Parliamentary Articles of War enforced under Sir Thomas Fairfax, Spring 1645.',
        question_badge: 'Cross-Referencing',
        question: 'How does Source D explain why villagers often preferred New Model soldiers to Royalist armies?',
        model_answer:
          'Source D threatened swift public punishments—from tongue-boring to execution—against soldiers who stole crops or swore, keeping troops disciplined instead of stripping farms bare.',
        context: 'Consistent parliamentary taxation let Fairfax pay men in cash so they actually bought bread instead of stealing sheep.',
        discussion_prompt: 'What would happen to Source D’s strict laws if Westminster’s money dried up for three months—as occurred in 1647?',
      },
      {
        letter: 'E',
        title: 'Source E: Early Civil War Pressing Complaint from Somerset (1643)',
        type: 'text',
        quote:
          'Constables broke down poor weavers’ doors at night to press young men for the King’s service; many threw down their coats and slipped home through muddy lanes before crossing the county border.',
        provenance: 'Adapted from Western Counties Quarter Sessions records, 1643–44.',
        question_badge: 'Turning Point Check',
        question: 'How does Source E show the weakness of local pressing that forced Parliament to form the New Model Army?',
        model_answer:
          'Source E shows pressed rural recruits lacked loyalty or uniform wages and deserted in droves before crossing county borders, prompting Parliament to forge a paid, full-time national army.',
        context: 'Even in the New Model Army itself, almost half of the initial infantry had to be raised through county conscription quotas before volunteering grew.',
        discussion_prompt: 'Why did cavalry regiments attract plenty of willing volunteers while infantry foot regiments still relied on county pressing?',
      },
    ],
    vocab: [
      { term: 'New Model Army', definition: 'Parliament’s full-time, centrally paid national army created in 1645 under Sir Thomas Fairfax and Oliver Cromwell.' },
      { term: 'Trained Bands', definition: 'Part-time Elizabethan and Stuart county militia units of citizen volunteers who rarely left their home shires.' },
      { term: 'Self-Denying Ordinance', definition: '1645 law removing MPs and aristocratic lords from army commands to end half-hearted aristocratic leadership.' },
      { term: 'Ironsides', definition: 'Oliver Cromwell’s fiercely disciplined heavy cavalry regiments famed for regrouping calmly after battle charges.' },
      { term: 'Promotion on merit', definition: 'Awarding officer ranks for proven skill, courage, and tactical ability rather than noble family title.' },
      { term: 'Putney Debates', definition: 'Remarkable 1647 meetings where ordinary New Model soldiers debated democracy and voting rights with generals.' },
    ],
    vocab_cloze_text:
      'Before 1645, slow part-time <strong>Trained Bands</strong> refused to march far beyond county borders. Passing the <strong>Self-Denying Ordinance</strong>, Parliament created the full-time <strong>New Model Army</strong> led by Fairfax and Cromwell’s <strong>Ironsides</strong>. Its strict daily drill, red uniforms, and <strong>promotion on merit</strong> forged confident troopers who later demanded democratic votes at the <strong>Putney Debates</strong>.',
    do_now: [
      {
        q: 'Last Lesson Recall (KT 2.1): Why couldn’t matchlock musketeers stand safely on an open field without pikemen beside them?',
        a: 'Muskets took roughly a minute to reload, leaving gunners helpless against charging cavalry without sixteen-foot pikes.',
      },
      {
        q: 'Last Lesson Recall (KT 2.1): What were dragoons in early modern warfare?',
        a: 'Mounted infantry who rode horses swiftly to tactical positions and dismounted to fire muskets.',
      },
      {
        q: 'Prior Unit Recall (KT 1.2): Why did Edward III drop feudal 40-day service for paid written indentures?',
        a: 'Knights could leave after forty days, ruining long Scottish or French campaigns.',
      },
    ],
    quiz: [
      { stage: 1, q: 'Which 1558 Tudor law placed county militia readiness under royal Lords Lieutenant?', options: ['The Militia Act (1558)', 'The Self-Denying Ordinance', 'The Cardwell Enlistment Act', 'The Statute of Winchester'], a: 'The Militia Act (1558)', explanation: 'Elizabeth’s 1558 Militia Act updated medieval parish array rules.' },
      { stage: 1, q: 'What were England’s elite volunteer county militia units created from 1573 onward called?', options: ['Trained Bands', 'National Servicemen', 'Schiltron Companies', 'Home Guard'], a: 'Trained Bands', explanation: 'Select county volunteers received extra monthly drill as Trained Bands.' },
      { stage: 1, q: 'Why were most rural Trained Bands poor soldiers when Civil War broke out in 1642?', options: ['They drilled rarely, hated leaving home shires, and spent musters drinking', 'They carried medieval wooden bows only', 'Parliament banned them from firing bullets', 'Every captain had fled to France'], a: 'They drilled rarely, hated leaving home shires, and spent musters drinking', explanation: 'Part-time local loyalty made county militias useless for national campaigns.' },
      { stage: 1, q: 'Which city boasted by far the best-drilled Trained Bands at the start of the Civil War?', options: ['London (around 6,000–8,000 armed citizens)', 'Liverpool', 'Carlisle', 'Plymouth'], a: 'London (around 6,000–8,000 armed citizens)', explanation: 'London’s huge Trained Bands saved Parliament’s capital in 1642–43.' },
      { stage: 2, q: 'What did the Self-Denying Ordinance of 1645 force Members of Parliament and Lords to do?', options: ['Resign their military commands so professional officers could take over', 'Pay double taxes in gold and silver coins', 'Convert every church into stables', 'Serve as unpaid pikemen for forty days'], a: 'Resign their military commands so professional officers could take over', explanation: 'It cleared away aristocratic deadwood from Parliament’s army.' },
      { stage: 2, q: 'Who was chosen as overall commander of the newly created New Model Army in February 1645?', options: ['Sir Thomas Fairfax', 'Duke of Wellington', 'Prince Rupert', 'Lord Raglan'], a: 'Sir Thomas Fairfax', explanation: 'Young Sir Thomas Fairfax led the New Model Army cleanly.' },
      { stage: 2, q: 'Why was Oliver Cromwell given special permission to stay in uniform despite being an MP?', options: ['His brilliant leadership of disciplined Ironsides cavalry was indispensable', 'He owned the only musket foundry in Essex', 'Charles I demanded Cromwell stay', 'He served without wages for ten years'], a: 'His brilliant leadership of disciplined Ironsides cavalry was indispensable', explanation: 'Parliament renewed temporary exemptions so Cromwell commanded the horse.' },
      { stage: 2, q: 'Roughly how many soldiers filled the original New Model Army in spring 1645?', options: ['Around 22,000 soldiers', 'Around 100,000 soldiers', 'Under 1,500 horsemen', '400,000 conscripts'], a: 'Around 22,000 soldiers', explanation: 'Twenty-two thousand men formed 12 foot, 11 horse, and 1 dragoon regiment.' },
      { stage: 3, q: 'What colour coats did New Model infantrymen wear that launched a lasting British Army nickname?', options: ['Venetian red wool coats (Redcoats)', 'Royal navy blue serge', 'Lincoln forest green', 'Camouflage khaki canvas'], a: 'Venetian red wool coats (Redcoats)', explanation: 'Cheap madder dye produced uniform red wool coats for all 12 foot regiments.' },
      { stage: 3, q: 'How did Oliver Cromwell change how New Model officers were chosen?', options: ['Promoted skilled, committed men on merit ahead of noble birth', 'Auctioned colonels’ posts to London bankers', 'Rotated ranks randomly every Sunday', 'Promoted only Scottish lords'], a: 'Promoted skilled, committed men on merit ahead of noble birth', explanation: 'Merit and commitment beat purely aristocratic birth inside Cromwell’s horse.' },
      { stage: 3, q: 'What strict penalty awaited soldiers who cursed, deserted, or plundered civilians under Fairfax?', options: ['Fines, wooden horse rides, tongue-boring, or execution', 'Confiscation of horse shoes', 'Forced retirement back to London', 'Suspension of pay for one hour'], a: 'Fines, wooden horse rides, tongue-boring, or execution', explanation: 'Harsh military codes curtailed looting and built civilian trust.' },
      { stage: 3, q: 'How much did a common New Model infantryman earn per day?', options: ['8 pence a day (cavalry earned 2 shillings)', '10 shillings a day', '6 pounds per year', 'Only leftover farm bread'], a: '8 pence a day (cavalry earned 2 shillings)', explanation: 'Predictable parliamentary pay cut desertion.' },
      { stage: 4, q: 'How did sergeants standardise musket and pike training across 1640s regiments?', options: ['By drilling daily straight out of illustrated books like Jacob de Gheyn’s', 'By hiring medieval French heraldry masters', 'By leaving men to train alone on village greens', 'By banning live firing until battles'], a: 'By drilling daily straight out of illustrated books like Jacob de Gheyn’s', explanation: 'Printed drill manuals unified loading and turning steps nationwide.' },
      { stage: 4, q: 'Why did the New Model Army still rely heavily on pressing (conscription) in 1645?', options: ['Roughly half its infantry had to be conscripted through county quotas', 'Zero cavalry volunteered', 'All volunteers sailed to Ireland', 'London closed recruiting halls'], a: 'Roughly half its infantry had to be conscripted through county quotas', explanation: 'Despite godly cavalry volunteers, infantry numbers needed local impressment quotas.' },
      { stage: 4, q: 'What was "The Souldiers Pocket Bible" carried inside New Model coats?', options: ['A 16-page collection of martial Bible verses encouraging courage and discipline', 'A secret map of Windsor Castle', 'Tax rates paid by Oxfordshire farmers', 'Instructions for forging cannon balls'], a: 'A 16-page collection of martial Bible verses encouraging courage and discipline', explanation: 'Scriptural booklets reinforced Puritan duty and morale.' },
      { stage: 4, q: 'Why did New Model soldiers sing psalms before advancing into battle?', options: ['Puritan religious faith convinced them God backed their cause', 'Singing masked musket misfires from enemies', 'Kings ordered marching choirs for entertainment', 'Sergeants forgot drum orders'], a: 'Puritan religious faith convinced them God backed their cause', explanation: 'Religious confidence forged extraordinary steadiness under fire.' },
      { stage: 5, q: 'What happened during the Putney Debates in autumn 1647?', options: ['Elected soldiers argued with Cromwell for democratic votes and fair pay', 'Charles I signed a peace treaty with Scotland', 'Musketeers abandoned weapons for longbows', 'London citizens rioted over gas rationing'], a: 'Elected soldiers argued with Cromwell for democratic votes and fair pay', explanation: 'Putney Debates saw common soldiers demand broad political rights.' },
      { stage: 5, q: 'Why did King Charles II disband most New Model regiments immediately in 1660?', options: ['Parliament and the restored king feared a politically active, Puritan veteran army', 'All 22,000 men wanted to farm in Normandy', 'Matchlock powder ran out', 'France demanded disarmament'], a: 'Parliament and the restored king feared a politically active, Puritan veteran army', explanation: 'Both royalists and MPs distrusted Cromwell’s political army.' },
      { stage: 5, q: 'Which feature of the New Model Army reverted straight back to medieval elitism after 1660?', options: ['Senior officer posts were once again bought by wealthy nobles rather than won on merit', 'Uniform coats turned black', 'Cavalry returned to jousting lances', 'Archers re-formed county butts'], a: 'Senior officer posts were once again bought by wealthy nobles rather than won on merit', explanation: 'Purchasing commissions restored aristocratic command until Cardwell’s 1871 reforms.' },
      { stage: 5, q: 'Which enduring British Army tradition was directly forged by the 1645 New Model Army?', options: ['Redcoats, national pay taxation, and disciplined collective drill', 'Conscription of women into radar stations', 'Breech-loading rifles in trenches', 'Feudal 40-day unpaid service'], a: 'Redcoats, national pay taxation, and disciplined collective drill', explanation: 'Its national funding, uniforms, and full-time drill laid permanent army foundations.' },
    ],
    exam_practice: {
      q3: {
        comp: 'difference',
        question: 'Explain one way in which the training of infantry soldiers in c1350 was different from the training of the New Model Army in 1645.',
        model:
          'In c1350, medieval villagers practised individually at Sunday archery butts without learning collective drill, whereas in 1645 the New Model Army trained full-time in permanent camps using printed drill manuals so entire companies loaded, pivoted pikes, and fired together.',
        tier_2m:
          'In 1350 men only practised bows alone on village greens, whereas in 1645 soldiers lived in full-time army camps and learned marching and musket drill together.',
      },
      q4: {
        question: 'Explain why the New Model Army was so successful between 1645 and 1651.',
        stimulus: ['promotion on merit', 'regular pay and strict discipline'],
        tier_l1:
          'The New Model Army won because it was led by brave men like Cromwell and Fairfax, paid regularly so men did not run away, and trained hard every day.',
        tier_l2:
          'Promotion on merit put talented leaders like Cromwell’s Ironsides captains in command instead of useless aristocrats. Also, regular pay of 8d a day and strict discipline stopped looting and desertion.',
        tier_l4:
          '<p>Parliament’s New Model Army dominated the Civil Wars because Westminster dismantled noble amateurism and backed a full-time national force with steady wages, skilled leadership, and fierce training.</p><p>First, <strong>promotion on merit</strong> transformed leadership. After the 1645 Self-Denying Ordinance sidelined reluctant peers, Fairfax and Cromwell elevated capable officers—from plain-russet tradesmen to disciplined Ironside captains—based on battlefield performance rather than title.</p><p>Second, <strong>regular pay and strict discipline</strong> held the 22,000-man army intact across whole years. Steady 8-pence daily wages funded by national taxes kept men fed, while harsh penalties for swearing, deserting, or stealing sheep won vital civilian trust.</p><p>Finally, from own knowledge, relentless <strong>collective drill and Puritan morale</strong> bound men together: printed manuals unified musket volleys and cavalry rallying, while godly conviction convinced troopers they fought for divine liberty.</p>',
      },
    },
    four_corners: [
      {
        statement: 'Puritan religious faith mattered more than regular cash wages in turning the New Model Army into a battle-winning force.',
        for_arg: 'Singing psalms and carrying Pocket Bibles gave soldiers unshakeable courage under cannon fire and helped self-discipline in camp.',
        against_arg: 'As 1647 proved when back wages dried up, steady parliamentary pay—not preaching alone—kept pressed infantry from deserting.',
      },
    ],
    standoff: {
      prompt: 'Did the New Model Army prove ordinary men could govern Britain as well as fight for it?',
      side_a: 'Yes — At Putney, educated soldier representatives calmly proposed parliamentary democracy.',
      side_b: 'No — Without consensus, army rule later turned into Cromwell’s military Major-Generals dictatorship.',
    },
    concept_focus: 'Tudor militias, Civil War pressing, 1645 New Model Army, Fairfax, merit, redcoats & collective drill',
  },
  {
    id: 'lesson_2_3',
    num: '07',
    ktNum: 2,
    prefix: 'KT 2.3',
    thematic_strand: 'Recruitment & Society',
    title: 'KT 2.3: Civil War’s Impact on Civilians — Taxes, Requisitioning & Sieges, c1500–c1700',
    enquiry: 'Why did the Civil Wars inflict heavier taxes and requisitioning on civilians than earlier wars?',
    datesBadge: 'c1500–c1700',
    topicLabel: 'Era 2 (c1500–c1700): Warfare and English Society in the Early Modern Period',
    specification_anchor:
      'KT2.3 The experience of war: impact of war on civilians (including recruitment and requisitioning).',
    learning_objective:
      'Assess how national war taxes, compulsory recruitment, requisitioning, free quarter, siege devastation, and Clubmen resistance reshaped ordinary life in England between 1500 and 1700.',
    banner_image: '/images/warfare_british_society/l07_banner_colchester_siege.jpg',
    banner_caption:
      'Contemporary 1648 siege map of Colchester showing Parliamentarian trenches and forts starving inside civilians and Royalist defenders for eleven weeks (CC BY-SA 4.0).',
    bridges: ['War On Home Soil', 'Heavy New Taxes', 'Requisition & Free Quarter', 'Siege Ruin & Clubmen', 'Human Losses'],
    stages: [
      {
        stage: 1,
        date: '1642–1648',
        title: 'Recruitment & Compulsory Disruption at Home',
        tag: '🏠 WAR ON ENGLISH SOIL',
        actor: 'Farm Families, Parish Apprentices & Pressed Recruits',
        trigger: 'Fighting Across English Shires (1642–48), taking 1 in 4 adult men into uniform.',
        desc: 'impact of war on civilians • recruitment • Civil War losses',
        connective: 'Put armies directly into English market towns, stripping villages of farmhands and sons.',
        question: 'Why did Civil War recruitment hit English families harder than Tudor wars?',
        level_4:
          'Unlike Tudor battles abroad, the Civil Wars raged inside England itself, pressing roughly a quarter of all adult men into competing forces and costing ~200,000 lives—proportionately worse than WWI.',
        image: '/images/warfare_british_society/l07_b1_london_fortifications_1643.jpg',
        image_alt: 'Early seventeenth-century copperplate engraving of Stuart London streets packed with guards and onlookers',
        caption:
          'Early seventeenth-century London street engraving illustrating tense urban crowds, royal soldiers, and public policing in Stuart England (Public Domain).',
        vss_stat: '1 in 4 English Men Mobilised • ~3.7% Population Killed',
        vss_html:
          'With rival armies marching through home shires, <strong>recruitment</strong> pulled roughly a quarter of English men from farms—claiming ~200,000 combat and disease deaths.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Under Tudor monarchs Henry VIII and Elizabeth, foreign fighting took place overseas, sparing English farms direct pillage. After 1642, however, English Civil War armies marched directly across home shires. Roughly one in four adult men served between 1642 and 1651.',
          '<span class="para-ref">[1.2]</span> Losing fit men hit villages instantly. Harvests failed when ploughmen were pressed, while camp typhus and dysentery swept cottages. Around 200,000 deaths (~3.7% of England’s population) marked a heavier mortality share than Britain suffered in WWI.',
        ],
      },
      {
        stage: 2,
        date: '1643–1660',
        title: 'Unprecedented Taxation: The Assessment & Excise',
        tag: '💰 RECORD WAR TAXES',
        actor: 'Parliamentary Tax Collectors & Shopkeepers',
        trigger: '1643 Weekly Assessment & Excise Tax, taxing land, bread, beer, and salt.',
        desc: 'Civil War taxation • Assessment • Excise • inflation',
        connective: 'Multiplied peacetime taxes tenfold, draining farmers’ silver and double-taxing divided shires.',
        question: 'How did new early modern taxes fund standing wars at civilian expense?',
        level_4:
          'To pay standing forces, Parliament invented heavy weekly land Assessments plus Excise sales taxes on everyday beer, salt, and meat, hitting poor households far harder than feudal subsidies.',
        image: '/images/warfare_british_society/l07_cameo_basing_house.jpg',
        image_alt: 'Seventeenth-century engraving by Wenceslaus Hollar showing cannons battering fortified Basing House in Hampshire',
        caption:
          'Wenceslaus Hollar’s engraving of the 1645 Siege of Basing House in Hampshire, where nearby villages were squeezed dry for taxes and food (Public Domain).',
        vss_stat: 'Taxes 10x Higher Than 1630s Peacetime',
        vss_html:
          'Parliament’s weekly <strong>Assessment</strong> on land and daily <strong>Excise</strong> tax on beer and salt pushed taxes to ten times peacetime levels.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Maintaining 22,000 New Model soldiers plus Royalist armies cost vast sums, so Parliament held rich London banks, customs ports, and wool counties to raise regular cash. In 1643, Westminster launched a weekly property levy called the Assessment, collecting £60,000 monthly—up to ten times heavier than 1630s peacetime levies.',
          '<span class="para-ref">[2.2]</span> Worse for poor households, Parliament added the Excise—a daily sales tax on beer, salt, meat, and soap. Even widows buying ale helped fund cannon shot. Meanwhile, trembling landlords in border shires like Oxfordshire often paid double taxes to both Royalist and Parliament garrisons.',
        ],
      },
      {
        stage: 3,
        date: '1642–1648',
        title: 'Requisitioning, Plunder & "Free Quarter"',
        tag: '🍞 SEIZED FOOD & BILLETS',
        actor: 'Quartermasters, Hungry Troopers & Billeted Families',
        trigger: 'Free Quarter & Supply Warrants, forcing cottage families to lodge and feed soldiers.',
        desc: 'requisitioning • free quarter • plunder • billeting',
        connective: 'Replaced paid army markets with unpaid paper chits while horses trampled standing wheat.',
        question: 'How did requisitioning and free quarter burden ordinary households?',
        level_4:
          'Under military requisitioning, captains seized carts, horses, iron, and grain, while unpaid soldiers forced families into "free quarter" by sleeping in cottages and demanding free meals for worthless paper IOUs.',
        image: '/images/warfare_british_society/l07_b3_17c_plunder_broadside.jpg',
        image_alt: '1643 woodcut pamphlet showing Prince Rupert on horseback alongside soldiers burning Birmingham',
        caption:
          'Hostile 1643 Parliamentary broadside accusing Prince Rupert’s Royalist troops of sacking and burning Birmingham during Civil War requisitions (Public Domain).',
        vss_stat: 'Forced Lodging ("Free Quarter") for Paper IOUs',
        vss_html:
          'Military <strong>requisitioning</strong> seized carts, horses, and grain at gunpoint, while unpaid troops imposed <strong>free quarter</strong> by billeted lodging inside civilian homes.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Through military <strong>requisitioning</strong>, captains forced nearby parishes to hand over carts, sheep, horses, and church roof lead sheets melted down into musket bullets. Around Oxford, Charles’s troops burned crops to supply horses and deny forage to approaching Parliamentary armies. When treasuries emptied, forced buying turned into theft.',
          '<span class="para-ref">[3.2]</span> Worse still was "free quarter," where unpaid soldiers demanded compulsory beds, heat, and cooked food from private homes in exchange for worthless paper IOUs. Rough troopers smashed furniture for firewood and grazed horses inside wheatfields. Once regular tax flowed, New Model officers paid largely in cash rather than unpaid theft, easing friction with villages.',
        ],
      },
      {
        stage: 4,
        date: '1643–1648',
        title: 'Siege Devastation, Town Ruin & Clubmen Revolts',
        tag: '🔥 SIEGES & PEASANT RESISTANCE',
        actor: 'Besieged Citizens & Dorset/Wiltshire Clubmen',
        trigger: 'Starving Sieges & Looting, driving farmers to form armed neutrality bands.',
        desc: 'Civil War sieges • Colchester • Basing House • Clubmen',
        connective: 'Reduced historic suburbs to ashes and united angry farmers against both King and Parliament.',
        question: 'How did sieges destroy towns, and why did ordinary villagers form Clubmen bands?',
        level_4:
          'Over 150 towns suffered sieges where suburbs were demolished for fields of fire and citizens ate dogs at Colchester (1648), driving exasperated farmers to arm themselves as Clubmen against both sides.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Home Front Breaking Point',
          title: 'How Civil War Siege & Plunder Sparked Peasant Fightback',
          default_index: 0,
          caption: 'Explore how town demolition, starvation sieges, and Clubmen resistance unfolded between 1643 and 1648.',
          so_what: 'Civilian patience snapped when war crossed every parish hedge, proving people valued local peace far above royal or Puritan slogans.',
          steps: [
            {
              tab_label: '1. Clearing Suburbs',
              date: 'Gloucester & Worcester',
              badge: 'Burned Homes',
              color: '#b45309',
              title: 'Garrisons Torched Outer Streets Before Sieges',
              prose: 'Before cannon even arrived, commanders burned hundreds of timber houses outside town gates—like Worcester and Gloucester—so attackers could not hide near stone walls, leaving families homeless overnight.',
            },
            {
              tab_label: '2. Starvation Inside',
              date: 'Colchester 1648',
              badge: '11-Week Siege',
              color: '#b91c1c',
              title: 'Cannon Fire, Disease & Dog-Meat Rations',
              prose: 'During the 1648 Siege of Colchester, Fairfax built earth forts cutting every road. Inside, civilians and Royalist soldiers ate cats, rats, and boot leather as mortar shells crushed churches.',
            },
            {
              tab_label: '3. Clubmen Rising',
              date: '1644–1645',
              badge: '"Plunderers Stay Out"',
              color: '#047857',
              title: '20,000 Armed Farmers Demand Neutrality',
              prose: 'From Wiltshire to Worcestershire, desperate farmers armed with clubs and pitchforks formed "Clubmen" patrols guarding villages against plundering Royalists AND Parliamentary troopers alike.',
            },
          ],
        },
        vss_stat: '20,000+ Armed Clubmen Patrolling Country Lanes',
        vss_html:
          'Destructive sieges like <strong>Colchester (1648)</strong> flattened suburbs, driving furious western villagers to arm themselves as <strong>Clubmen</strong> against plunderers from both sides.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Over 150 town sieges reduced historic suburbs to ashes when governors cleared outer houses to give gunners clear fields of fire and deny attackers close stone cover. During Colchester’s 1648 eleven-week starving siege, citizens survived by eating horses, dogs, cats, and tallow candles while mortar shells shattered houses.',
          '<span class="para-ref">[4.2]</span> Outraged western farmers eventually formed armed neutrality bands called Clubmen—up to 20,000 armed local peasants uniting against both King and Parliament to stop looting from both armies. Fairfax initially showed New Model discipline and shared their anger at Royalist looting, until Clubmen blocked supplies and clashed with troops.',
        ],
      },
      {
        stage: 5,
        date: '1649–1700',
        title: 'Post-1660 Relief, Widows & the Birth of Taxation War',
        tag: '📉 LESSENING BURDEN BY 1700',
        actor: 'Charles II, William III & Tax-Funded Redcoats',
        trigger: 'Wars Moving Overseas Again, shifting war costs from home loot to state taxes.',
        desc: '1660–1700 shift • overseas wars • war widows • tax state',
        connective: 'Ended free quarter on English soil after 1689 while replacing physical raids with steady national taxes.',
        question: 'How did the civilian burden of war shift between 1650 and 1700?',
        level_4:
          'After the Civil Wars ended, battles moved back overseas to Ireland and Flanders; the 1689 Bill of Rights curbed forced billeting in homes, leaving high national taxes as civilians’ main burden.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Shifting Home Burden',
          title: 'From Civil War Free Quarter to Tax-Funded Overseas Campaigns',
          default_index: 0,
          caption: 'Follow how domestic village suffering gave way after 1689 to constitutional protections and regular taxes.',
          so_what: 'By 1700, English homes escaped domestic pillage and quartering, carrying war’s cost through Parliament’s purse instead.',
          steps: [
            {
              tab_label: '1. Post-1650 Grief',
              date: '1650–1660',
              badge: 'Parish Strain',
              color: '#b91c1c',
              title: 'Maimed Soldiers & Widows Strain Parish Relief',
              prose: 'Once fighting ended in 1651, pitched land battles left English counties and moved overseas, yet injured veterans and war widows strained parish poor relief heavily.',
            },
            {
              tab_label: '2. 1689 Bill of Rights',
              date: 'Legal Shield',
              badge: 'Home Protection',
              color: '#1d4ed8',
              title: 'Outlawing Unvoted Taxes & Private Billeting',
              prose: 'Following the 1688 Glorious Revolution, MPs passed the 1689 Bill of Rights banning unvoted taxes and pushing quartered troopers out of private cottages into public inns.',
            },
            {
              tab_label: '3. Tax State Arrival',
              date: 'By 1700',
              badge: 'Cash Over Plunder',
              color: '#047857',
              title: 'Steady National Taxes Replace Direct Plunder',
              prose: 'By 1700, regular national taxes paying uniformed redcoats fighting abroad had replaced direct horse requisitioning and free quarter on English soil.',
            },
          ],
        },
        vss_img: '/images/warfare_british_society/atlas/wb_atlas_era_1_2_medieval_early_modern.svg',
        vss_stat: '1689 Curbed Billeting • Financial Tax State Replaced Plunder',
        vss_html:
          'After 1660, war returned overseas and the 1689 Bill of Rights curbed forced home <strong>requisitioning</strong>, turning financial taxation into civilians’ chief ongoing war burden.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> After 1650, grief lingered: maimed soldiers and thousands of war widows straining parish poor relief begged along country roads. Fortunately, once fighting ended in 1651, pitched land combat left English villages behind and shifted back overseas to Ireland and continental Europe against France.',
          '<span class="para-ref">[5.2]</span> Legal shields followed the 1688 Glorious Revolution. MPs outlawed unvoted taxes in the 1689 Bill of Rights and curbed quartering soldiers inside private family homes, pushing troopers into public inns instead. By 1700, financial taxes replaced direct domestic plunder and free quarter on English soil.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Source A: Wenceslaus Hollar’s Panorama of London Under Wartime Fortification (1647)',
        type: 'visual',
        image: '/images/warfare_british_society/l07_src_a_hollar_london_1647.jpg',
        image_alt: 'Detailed 1647 panoramic etching by Wenceslaus Hollar looking across River Thames toward London Bridge and St Pauls',
        caption: 'Wenceslaus Hollar’s 1647 Long View of London: the capital mobilised tens of thousands of citizens in 1643 to ring itself in earthen forts (Public Domain).',
        provenance: 'Long View of London from Bankside by Czech artist Wenceslaus Hollar, engraved in Antwerp in 1647 from sketches made during the Civil War.',
        question_badge: 'Civic Mobilisation',
        question: 'How does Source A show the scale of London’s economic importance during the early modern period?',
        model_answer:
          'Hollar’s dense river shipping, churches, and Guildhall show why Parliament risked everything defending London: its taxes, banks, printing presses, and workshops kept the New Model Army paid.',
        context: 'Notice St Paul’s still lacked its modern dome (rebuilt after 1666) while 1643 trenches stretched across outlying fields.',
        discussion_prompt: 'Why did King Charles I fail to win the Civil War once London citizens dug fortifications around the capital in 1643?',
      },
      {
        letter: 'B',
        title: 'Source B: Dorset Clubmen Petition Protesting Both Armies (1645)',
        type: 'text',
        quote:
          'We are resolved to maintain our houses, goods, and cattle against all plundering forces, whether for King or Parliament, for our barns are stripped bare by endless free quarter and unpaid warrants.',
        provenance: 'Resolutions of the Dorset and Wiltshire Clubmen Leaders at Shaftesbury, May 1645.',
        question_badge: 'Community Voice',
        question: 'What does Source B reveal about ordinary civilians’ true priorities during the English Civil Wars?',
        model_answer:
          'Source B reveals that many rural civilians hated both King and Parliament’s looting armies equally, caring primarily about defending their harvests, cattle, and village peace from free quarter.',
        context: 'Initially tolerating Clubmen, Fairfax eventually dispersed armed Dorset Clubmen at Hambledon Hill so they could not block his supply lines.',
        discussion_prompt: 'Why did ordinary villagers hold out till 1645 before rising against soldiers, and why did they quickly stop after Naseby?',
      },
      {
        letter: 'C',
        title: 'Source C: Mary Moore, Colchester Civilian Inside the 1648 Siege (1648)',
        type: 'text',
        quote:
          'All flesh is eaten up—horses, dogs, and cats—and a pound of butter costs five shillings; we crouch in damp cellars as mortar fire shakes down neighbours’ chimneys nightly.',
        provenance: 'Adapted diary testimony of besieged residents in Colchester, Essex, July–August 1648.',
        question_badge: 'Source Inference',
        question: 'What can a historian infer from Source C about how urban sieges disrupted normal civilian life?',
        model_answer:
          'Source C shows urban sieges trapped families under constant bombardment while wrecking food markets, triggering desperate inflation and starvation rations.',
        context: 'Parliamentarians levied an enormous £14,000 fine on surviving Colchester townsfolk after surrender, ruining cloth merchants for decades.',
        discussion_prompt: 'How do civilian siege diaries balance military maps of trench lines like Source C in Colchester?',
      },
      {
        letter: 'D',
        title: 'Source D: Edward Bower’s Painting of King Charles I on Trial (1649)',
        type: 'visual',
        image: '/images/warfare_british_society/l07_src_d_english_civil_war_tax.jpg',
        image_alt: 'Seventeenth-century oil painting showing King Charles I seated bearded and in black cloak during his 1649 trial at Westminster Hall',
        caption: 'Edward Bower’s painting of King Charles I at his January 1649 trial in Westminster Hall after seven years of devastating civil strife (All Souls College, Public Domain).',
        provenance: 'Contemporary painting by Edward Bower (1649) painted from sketches made inside Westminster Hall during the King’s trial.',
        question_badge: 'Provenance & Utility',
        question: 'Why does Source D highlight the unmatched political shock of Britain’s seventeenth-century wars on society?',
        model_answer:
          'Bower’s eyewitness portrait captures a king being publicly tried as a traitor by Parliament’s New Model Army after Civil War devastation broke centuries of unquestioned royal authority.',
        context: 'Taxes, deaths, and free quarter left deep bitterness across both Royalist and neutral towns when Parliament ordered execution on 30 January 1649.',
        discussion_prompt: 'How did the execution of Charles I make future MPs even more determined never to tolerate a king’s unchecked military taxes?',
      },
      {
        letter: 'E',
        title: 'Source E: Parliament’s Ordnance Establishing the Excise Tax (1643)',
        type: 'text',
        quote:
          'For the speedy payment of our armies, every barrel of strong beer sold by brewers shall pay two shillings Excise, and every pound of soap, salt, and butcher’s beef its fixed due.',
        provenance: 'Parliamentary Excise Ordinance passed by John Pym and Westminster Commons, July 1643.',
        question_badge: 'Cause & Consequence',
        question: 'Why was the tax created in Source E far more unpopular with poor townsfolk than medieval feudal levies?',
        model_answer:
          'Source E taxed daily necessities like beer, salt, and beef at the market counter, forcing every working household to finance war daily rather than taxing only rich baronial landholders.',
        context: 'Even though launched as an "emergency" wartime tax in 1643, governments kept the Excise permanently after 1660.',
        discussion_prompt: 'Why is an emergency war tax like the 1643 Excise so rarely abolished once peace returns?',
      },
    ],
    vocab: [
      { term: 'Requisitioning', definition: 'Official wartime seizure or forced purchase of civilian crops, horses, carts, lead, and timber for army use.' },
      { term: 'Free quarter', definition: 'Hated Civil War practice forcing householders to feed and shelter billeted soldiers in return for paper IOUs.' },
      { term: 'Assessment tax', definition: 'Heavy weekly property tax introduced by Parliament in 1643 to raise regular cash wages for armies.' },
      { term: 'Excise tax', definition: 'Everyday wartime sales tax placed on beer, salt, soap, and meat—hitting poor urban households hard.' },
      { term: 'Clubmen', definition: 'Bands of 20,000 armed neutral villagers in 1644–45 patrolling country lanes against plunderers from both sides.' },
      { term: 'Billeting', definition: 'Compulsory housing of marching troops inside private cottages, inns, or town halls during wartime.' },
    ],
    vocab_cloze_text:
      'Because Civil War battles tore through English shires, ordinary families suffered as armies pressed farmhands and enforced heavy <strong>requisitioning</strong> of wagons, oats, and horses. Unpaid soldiers demanded <strong>free quarter</strong> by <strong>billeting</strong> inside private cottages, while Westminster slapped heavy <strong>Assessment tax</strong> bills and daily <strong>Excise tax</strong> charges on beer—driving furious western farmers into armed <strong>Clubmen</strong> bands.',
    do_now: [
      {
        q: 'Last Lesson Recall (KT 2.2): Why was Oliver Cromwell’s New Model Army less likely to steal food from farms than Royalist forces?',
        a: 'Westminster paid soldiers steady 8d daily wages and enforced strict court-martial penalties against plunder.',
      },
      {
        q: 'Last Lesson Recall (KT 2.2): What law passed in 1645 removed aristocratic MPs from army commands?',
        a: 'The Self-Denying Ordinance.',
      },
      {
        q: 'Prior Era Recall (KT 1.2): What was the medieval Crown’s hated right to seize peasant carts and grain below market value called?',
        a: 'Purveyance.',
      },
    ],
    quiz: [
      { stage: 1, q: 'Approximately what proportion of adult English men served in arms at some stage during the Civil Wars (1642–51)?', options: ['Roughly one in four men', 'Fewer than one in fifty', 'Only London apprentices', 'Every adult citizen over age sixty'], a: 'Roughly one in four men', explanation: 'Home-soil conflict pulled ~25% of adult men into Royalist, Parliament, or Scottish armies.' },
      { stage: 1, q: 'Approximately how many people died across Britain and Ireland from Civil War combat and disease?', options: ['Around 200,000 deaths (~3.7% of England’s population)', 'Under 5,000 deaths', 'Two million deaths', 'Zero civilian deaths'], a: 'Around 200,000 deaths (~3.7% of England’s population)', explanation: 'Proportionately, Civil War mortality exceeded First World War losses.' },
      { stage: 1, q: 'Which invisible killer wiped out far more soldiers and civilians than musket balls between 1642 and 1648?', options: ['Camp typhus ("war fever") and dysentery carried through towns', 'Coal smoke inside London forts', 'Poison gas at Naseby', 'Famine inside Calais'], a: 'Camp typhus ("war fever") and dysentery carried through towns', explanation: 'Marching billet armies spread deadly camp fevers cleanly through villages.' },
      { stage: 1, q: 'How did Tudor wars under Henry VIII and Elizabeth differ geographically from the 1640s Civil Wars?', options: ['Tudor fighting took place overseas, sparing English farms direct pillage', 'Elizabeth fought battles inside Kent and Surrey', 'Tudors kept 100,000 foreign troops in York', 'Civil Wars saw battles fought only at sea'], a: 'Tudor fighting took place overseas, sparing English farms direct pillage', explanation: 'Fighting abroad insulated Tudor villages from physical battle damage.' },
      { stage: 2, q: 'How did Parliament’s weekly Assessment tax compare with Charles I’s peacetime taxation?', options: ['Up to ten times heavier than 1630s peacetime levies', 'Half the price of medieval scutage', 'Paid only by Scottish nobles', 'Strictly voluntary charity'], a: 'Up to ten times heavier than 1630s peacetime levies', explanation: 'Sustaining standing regiments pushed weekly property tax to unprecedented heights.' },
      { stage: 2, q: 'What was the Excise tax launched by Parliament in July 1643?', options: ['A daily sales tax on everyday goods like beer, salt, meat, and soap', 'A fine paid solely by Royalist dukes', 'A bonus paid to New Model scouts', 'A toll collected at Dover pier'], a: 'A daily sales tax on everyday goods like beer, salt, meat, and soap', explanation: 'Excise duties hit ordinary shoppers every day in markets.' },
      { stage: 2, q: 'What double misery trapped border counties like Oxfordshire and Berkshire in 1643–45?', options: ['Local landlords were forced to pay taxes to BOTH Royalist and Parliament garrisons', 'Cavalry ate all grass twice in August', 'Both sides banned markets in winter', 'Excise taxes rose to 90% on iron'], a: 'Local landlords were forced to pay taxes to BOTH Royalist and Parliament garrisons', explanation: 'Contested counties faced crushing double assessments.' },
      { stage: 2, q: 'Why couldn’t King Charles I pay his Royalist troops as regularly as Parliament did?', options: ['Parliament held rich London banks, customs ports, and wool counties', 'Charles banned gold coin in Oxford', 'Scottish allies stole his treasury chest', 'Parliament outlawed brass cartridges'], a: 'Parliament held rich London banks, customs ports, and wool counties', explanation: 'Controlling London gave Westminster decisive financial stamina.' },
      { stage: 3, q: 'What did soldiers demand under "free quarter"?', options: ['Compulsory bed, heat, and cooked food from private homes for worthless paper IOUs', 'Free wine in London theatres', 'Four weeks paid holiday after sieges', 'Permission to wear civilian velvet coats'], a: 'Compulsory bed, heat, and cooked food from private homes for worthless paper IOUs', explanation: 'Unpaid troops billeted themselves directly on reluctant families.' },
      { stage: 3, q: 'What valuable civilian metal was frequently stripped from church roofs during Civil War sieges?', options: ['Lead sheets melted down into musket bullets', 'Cast iron railway rails', 'Aluminium plate armour', 'Copper wire for radar masts'], a: 'Lead sheets melted down into musket bullets', explanation: 'Parish lead roofs fed continuous musket-ball casting.' },
      { stage: 3, q: 'Why did King Charles I burn whole sections of farm land and crops near Oxford?', options: ['To supply horses and deny forage to approaching Parliamentary armies', 'To prepare airfields', 'To clear timber for longbow staves', 'To stop Clubmen marches'], a: 'To supply horses and deny forage to approaching Parliamentary armies', explanation: 'Requisitioning and scorched earth stripped border harvests.' },
      { stage: 3, q: 'How did Parliament’s New Model Army pay farmers once regular tax flowed smoothly?', options: ['Largely in cash rather than unpaid theft, easing friction with villages', 'In silver French ransoms', 'In wooden sticks redeemable in Scotland', 'By giving farmers Royalist armour'], a: 'Largely in cash rather than unpaid theft, easing friction with villages', explanation: 'Regular tax collection curbed chaotic plundering.' },
      { stage: 4, q: 'During the eleven-week 1648 Siege of Colchester, how did trapped townsfolk survive?', options: ['Eating horses, dogs, cats, and tallow candles while shells shattered houses', 'Receiving food convoys from France', 'Evacuating by underground railway', 'Sailing safely down the Thames'], a: 'Eating horses, dogs, cats, and tallow candles while shells shattered houses', explanation: 'Starvation rations devastated besieged urban households.' },
      { stage: 4, q: 'Why did governors burn outer suburbs of towns like Gloucester and Worcester before sieges?', options: ['To give gunners clear fields of fire and deny attackers close stone cover', 'To protest Parliament’s Excise tax', 'Because typhus struck church bells', 'To bake extra ration loaves'], a: 'To give gunners clear fields of fire and deny attackers close stone cover', explanation: 'Clearing suburbs saved stone walls yet left hundreds homeless.' },
      { stage: 4, q: 'Who were the Clubmen of 1644–45?', options: ['Bands of up to 20,000 armed local peasants resisting plunderers from BOTH armies', 'Aristocratic cavalry club officers in Whitehall', 'London apprentices drilling in red coats', 'Scots miners tunnelling under walls'], a: 'Bands of up to 20,000 armed local peasants resisting plunderers from BOTH armies', explanation: 'Clubmen defended their parishes against soldiers of both King and Parliament.' },
      { stage: 4, q: 'Why did Fairfax initially try treating Dorset Clubmen respectfully before fighting them at Hambledon Hill?', options: ['New Model discipline shared their anger at Royalist looting until Clubmen blocked supplies', 'Clubmen brought 2,000 heavy cannon', 'Charles I appointed them to Oxford council', 'They controlled London docks'], a: 'New Model discipline shared their anger at Royalist looting until Clubmen blocked supplies', explanation: 'Fairfax promised paid discipline if Clubmen stopped obstructing army marches.' },
      { stage: 5, q: 'What welfare crisis lingered in English counties throughout the 1650s after battle stopped?', options: ['Maimed soldiers and thousands of war widows straining parish poor relief', 'Shortages of medieval longbow timber', 'Endless bombings across the Thames', 'Lack of agricultural land'], a: 'Maimed soldiers and thousands of war widows straining parish poor relief', explanation: 'Widows and wounded veterans depended on stretched county pensions.' },
      { stage: 5, q: 'Which 1689 law finally curbed forced billeting inside private citizens’ homes?', options: ['The Bill of Rights (1689)', 'The Magna Carta (1215)', 'The Statute of Winchester', 'The Militia Act'], a: 'The Bill of Rights (1689)', explanation: 'Following 1688, Parliament banned arbitrary taxes and curbed private quartering.' },
      { stage: 5, q: 'Where did British land battles mainly shift between 1689 and 1700?', options: ['Back overseas to Ireland and continental Europe against France', 'Into Lancashire coal towns', 'Across Sussex downs', 'Inside Westminster squares'], a: 'Back overseas to Ireland and continental Europe against France', explanation: 'Overseas campaigns spared English villages direct devastation after 1660.' },
      { stage: 5, q: 'How did war’s civilian impact in 1700 differ sharply from 1645?', options: ['Financial taxes replaced direct domestic plunder and free quarter on English soil', 'Soldiers camped inside every cottage yearly', 'Cavalry trampled corn round London annually', 'Villagers paid scutage rather than excise'], a: 'Financial taxes replaced direct domestic plunder and free quarter on English soil', explanation: 'Britain funded war through Excise duties and credit rather than domestic pillage.' },
    ],
    exam_practice: {
      q3: {
        comp: 'similarity',
        question: 'Explain one way in which the impact of war on civilians in c1350 was similar to civilian hardship in the 1640s.',
        model:
          'In both periods, civilians suffered uncompensated military seizures of vital food and transport—through medieval royal purveyance taking grain and carts with wooden tallies in c1350, and Civil War requisitioning and free quarter forcing householders to feed soldiers for worthless paper IOUs in the 1640s.',
        tier_2m:
          'Both medieval civilians in 1350 and Civil War villagers in the 1640s had their food, carts, and cattle taken by passing armies for worthless promises.',
      },
      q5: {
        question: '‘Requisitioning and free quarter caused greater suffering for English civilians in the years 1642–51 than recruitment did.’ How far do you agree? Explain your answer.',
        stimulus: ['requisitioning and free quarter', 'war taxes and recruitment'],
        tier_l1:
          'I agree because having angry soldiers sleep in your house, eat your meals, and steal horses for worthless IOUs made everyday family life miserable.',
        tier_l2:
          'Requisitioning and free quarter stripped families of food, firewood, and horses at gunpoint, sparking 20,000 farmers into Clubmen bands. However, war taxes and recruitment took away husbands and raised taxes ten times higher.',
        tier_l4:
          '<p>While Civil War recruitment drained villages of a quarter of adult men and spread fatal disease, physical requisitioning, free quarter, and unprecedented taxation inflicted the widest daily misery across English households.</p><p>First, <strong>requisitioning and free quarter</strong> hit civilian survival directly. Supply warrants stripped counties of oxen, lead roofs, and oats, while unpaid troopers imposed free quarter in cottages for worthless paper chits—fuelling 20,000 armed neutral Clubmen across western counties to resist looting by both armies.</p><p>Second, <strong>war taxes and recruitment</strong> compounded that pain. Weekly Assessments and daily Excise duties on beer and salt pushed taxes tenfold higher, while pressing 1 in 4 men stripped farms of harvest labour and killed roughly 200,000 people through fighting and camp typhus.</p><p>From own knowledge, urban <strong>siege destruction</strong> added terror beyond the bullets: clearing suburbs at Worcester and starving citizens for eleven weeks at Colchester (1648) left entire towns ruined.</p><p>Overall, although recruitment cost far more lives, it was the daily grind of free quarter, requisitioning, and sky-high taxes that united nearly every English parish against war’s domestic burdens.</p>',
      },
    },
    four_corners: [
      {
        statement: 'England’s civilian population experienced harsher suffering during the 1640s Civil Wars than in any previous medieval conflict.',
        for_arg: 'Fighting directly across English towns killed ~3.7% of the population, drained villages via free quarter, and multiplied taxes tenfold.',
        against_arg: 'Northern English villages near Scotland and French coastal regions saw brutal medieval border burning and town slaughter just as deadly locally.',
      },
    ],
    standoff: {
      prompt: 'Was Parliament justified in introducing permanent daily Excise taxes on bread, beer, and salt in 1643?',
      side_a: 'Yes — Steady tax income let the New Model Army pay cash wages and curb wild plundering.',
      side_b: 'No — Taxing basic market groceries hit poor working families hardest for generations.',
    },
    concept_focus: 'Civil War civilian impact: recruitment losses, Assessment & Excise taxes, requisitioning, free quarter, sieges & Clubmen',
  },
  {
    id: 'lesson_2_4',
    num: '08',
    ktNum: 2,
    prefix: 'KT 2.4',
    thematic_strand: 'Battlefield Case Study',
    title: 'KT 2.4: Case Study — The Battle of Naseby (14 June 1645)',
    enquiry: 'Why did Parliament’s New Model Army destroy Charles I’s main field army at Naseby in 1645?',
    datesBadge: '14 June 1645',
    topicLabel: 'Era 2 (c1500–c1700): Warfare and English Society in the Early Modern Period',
    specification_anchor:
      'KT2.4 Case study: The Battle of Naseby (1645): reasons for its outcome; Oliver Cromwell.',
    learning_objective:
      'Trace the six phases of the Battle of Naseby (1645) and evaluate why Oliver Cromwell’s Ironsides discipline, New Model reserve power, and Prince Rupert’s baggage mistake decided the English Civil War.',
    banner_image: '/images/warfare_british_society/l08_banner_naseby_sprigge.jpg',
    banner_caption:
      'Stone monument erected on the open Northamptonshire ridge at Naseby, commemorating the decisive clash on 14 June 1645 between Charles I and Parliament (CC BY-SA 2.0).',
    bridges: ['Ridge Positions', 'Rupert Strikes Left', 'Infantry Push', 'Cromwell Regroups', 'Aftermath & Letters'],
    stages: [
      {
        stage: 1,
        date: 'Morning, 14 June 1645',
        title: 'Fairfax’s Ridge, Dragoons & Opposing Numbers',
        tag: '🏞️ NASEBY RIDGE SETUP',
        actor: 'Sir Thomas Fairfax, Oliver Cromwell & King Charles I',
        trigger: '14,000 New Model Troops on Higher Ground, outnumbering ~9,000 Royalists.',
        desc: 'Battle of Naseby (1645) • forces • high ridge • dragoons',
        connective: 'Gave Parliament superior numbers, hidden reserve depth, and hedged flanks manned by dragoons.',
        question: 'What advantages did Parliament hold before battle opened at Naseby?',
        level_4:
          'Fairfax and Cromwell arrayed ~14,000 New Model troops on a slightly higher ridge behind boggy ground and hedged flanks guarded by Colonel Okey’s dismounted dragoons against ~9,000 Royalists.',
        image: '/images/warfare_british_society/l08_b4_naseby_field.jpg',
        image_alt: 'Green gently rolling Northamptonshire countryside ridge and hawthorn hedge looking across the Battle of Naseby valley',
        caption:
          'Northamptonshire ridges across the Naseby battlefield: Oliver Cromwell positioned New Model reserves slightly below the crest out of Royalist sight (CC BY-SA 2.0).',
        vss_stat: '~14,000 New Model Army vs ~9,000 Royalists',
        vss_html:
          'At the <strong>Battle of Naseby (1645)</strong>, Fairfax and <strong>Oliver Cromwell</strong> positioned ~14,000 men on high Northamptonshire ridges against ~9,000 Royalists.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> By June 1645, King Charles I needed one clear victory against Parliament’s new force. Near Naseby on 14 June, around 9,000 veteran Royalists faced 14,000 Parliamentary troops—nearly half cavalry on both sides. Fairfax and <strong>Oliver Cromwell</strong> drew their lines on a grassy ridge across a shallow valley.',
          '<span class="para-ref">[1.2]</span> Ground gave Parliament quiet advantages. Hedges guarded both flanks, and Cromwell pulled foot reserves back down the slope to hide his full numbers until Royalist troops climbed close. Behind Sulby Hedges on the left, Colonel John Okey dismounted a thousand dragoons to rake advancing Royalist horse.',
        ],
      },
      {
        stage: 2,
        date: '10:00am, 14 June 1645',
        title: 'Rupert’s Wild Charge & Baggage Train Mistake',
        tag: '🐎 FATAL ROYALIST PLUNDER',
        actor: 'Prince Rupert of the Rhine vs Henry Ireton',
        trigger: 'Rupert Scatters Ireton’s Horse, then rides away to loot Parliament’s wagons.',
        desc: 'Prince Rupert • baggage train plunder • Ireton broken',
        connective: 'Deprived Charles I’s outnumbered infantry of their best horsemen for one critical hour.',
        question: 'Why did Prince Rupert’s early charge turn into a disaster for King Charles?',
        level_4:
          'Although Prince Rupert smashed Ireton’s cavalry on Parliament’s left wing, his riders lost control and rode off to loot baggage wagons instead of returning to protect Royalist footmen.',
        image: '/images/warfare_british_society/l08_b1_prince_rupert.jpg',
        image_alt: 'Oil painting by Sir Peter Lely showing dashing young Prince Rupert of the Rhine holding a red cloak',
        caption:
          'Sir Peter Lely’s portrait of Prince Rupert of the Rhine, Charles I’s daring cavalry commander whose failure to rally troops cost Naseby (Public Domain).',
        vss_stat: '1+ Hour Lost Looting Baggage Wagons',
        vss_html:
          'Although Prince Rupert smashed Ireton’s wing, his galloping horsemen failed to rally and vanished to plunder Parliament’s distant baggage wagons.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Uphill Royalist advances brought Parliament’s field cannon shots overshooting harmlessly above enemy heads. On the Royalist right wing, dashing Prince Rupert charged boldly against Henry Ireton’s left-wing cavalry, shrugging off galling musket bullets fired from Okey’s hedge dragoons.',
          '<span class="para-ref">[2.2]</span> Rupert’s charge routed Ireton’s troopers and wounded Ireton himself, yet proved fatal for the king. Wildly disobeying discipline, Rupert rode off to loot Parliament’s baggage train rather than wheeling onto enemy infantry. Charles’s best horse stayed lost for at least one critical hour until fighting ended.',
        ],
      },
      {
        stage: 3,
        date: '10:30am, 14 June 1645',
        title: 'Centre Infantry Salvo & "Push of Pike"',
        tag: '🔱 HAND-TO-HAND CRISIS',
        actor: 'Veteran Royalist Foot vs New Model Infantry',
        trigger: 'Hillside Proximity, allowing only one volley before brutal close fighting.',
        desc: 'infantry push • Royalist veterans • Sir Thomas Fairfax',
        connective: 'Nearly broke Parliament’s centre line until second-line reserves steadied the slope.',
        question: 'Why did Parliament’s infantry struggle in the centre before cavalry arrived?',
        level_4:
          'Outnumbered Royalist infantry were battle-hardened veterans who fired one salvo, clubbed muskets, and pushed Fairfax’s greener first line backwards until second-line reserves held firm.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Four Clashes Decide Naseby',
          title: 'How Discipline Overturned Early Royalist Success (14 June 1645)',
          default_index: 0,
          caption: 'Compare how indiscipline ruined Royalist courage while Cromwell’s reserve control swung the battle cleanly.',
          so_what: 'Naseby proves gunpowder weapons still needed tightly disciplined cavalry leaders who could halt and wheel back into infantry flanks.',
          steps: [
            {
              tab_label: '1. Centre Push',
              date: 'One Volley Only',
              badge: 'Royalist Push',
              color: '#b45309',
              title: 'Veteran Royalist Footmen Drive Fairfax Back',
              prose: 'Cresting the hill close together, footmen fired a single musket volley then locked into bloody push-of-pike combat. Toughened Royalist veterans pushed Parliament’s green front regiments downhill.',
            },
            {
              tab_label: '2. Ironsides Strike',
              date: 'East Flank',
              badge: 'Cromwell’s Right',
              color: '#1d4ed8',
              title: 'Cromwell Shatters Langdale’s Royalist Horse',
              prose: 'On Parliament’s right wing, Oliver Cromwell picked firmer turf past rabbit warrens and drove Sir Marmaduke Langdale’s smaller cavalry force off the field quickly.',
            },
            {
              tab_label: '3. Crucial Pivot',
              date: 'Disciplined Regroup',
              badge: 'Battle Winner',
              color: '#047857',
              title: 'Half Wheel Left Onto Royalist Infantry Flanks',
              prose: 'Unlike Rupert, Cromwell ordered half his Ironsides to chase fleeing riders while halting his main squadrons tightly—pivoting left straight into the unprotected flanks of Charles’s infantry.',
            },
            {
              tab_label: '4. Dragoons Join',
              date: 'Encirclement',
              badge: 'King Retreats',
              color: '#b91c1c',
              title: 'Okey’s Dragoons Remount & Surround Foot',
              prose: 'Fairfax led bareheaded second-line foot forward while Okey’s dragoons rode in from the hedges. Surrounded without Rupert’s cavalry support, brave Royalist regiments surrendered.',
            },
          ],
        },
        vss_stat: '1 Volley Fired -> Clubbed Muskets & Pikes',
        vss_html:
          'Tough Royalist infantry veterans nearly broke Parliament’s centre in fierce close-range <strong>push of pike</strong>, until Fairfax’s reserves and Cromwell’s cavalry intervened.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Across the central crest, battle swung violently on a knife-edge. A slight ridge hid lines until thirty paces apart, forcing one volley before close combat. Musketeers swung heavy wooden musket butts like clubs alongside sixteen-foot pikes.',
          '<span class="para-ref">[3.2]</span> Outnumbered nearly two to one, King Charles I’s veteran Royalist infantry fought fiercely and pushed Parliament’s green front backward. Bareheaded without his helmet, Sir Thomas Fairfax rode through gunfire rallying second-line reserves forward until cavalry saved the centre.',
        ],
      },
      {
        stage: 4,
        date: '11:00am, 14 June 1645',
        title: 'Oliver Cromwell’s Ironsides Decide Victory',
        tag: '👑 CROMWELL’S DISCIPLINED CHARGE',
        actor: 'Oliver Cromwell & New Model Ironsides',
        trigger: 'Cromwell Halts Pursuit, swinging Ironsides cleanly into exposed Royalist flanks.',
        desc: 'Oliver Cromwell • Ironsides • flank attack • cavalry discipline',
        connective: 'Crushed Charles’s trapped veterans while Rupert’s horsemen finally jogged back far too late.',
        question: 'How did Oliver Cromwell’s discipline at Naseby win the battle for Parliament?',
        level_4:
          'After routing Royalist left-wing cavalry, Oliver Cromwell kept strict control over half his Ironsides, halted pursuit cleanly, and charged straight into the unprotected flanks of Charles’s infantry.',
        image: '/images/warfare_british_society/l08_cameo_oliver_cromwell.jpg',
        image_alt: 'Oil portrait miniature by Samuel Cooper of Oliver Cromwell in steel gorget and dark buff coat',
        caption:
          'Samuel Cooper’s portrait of Oliver Cromwell: his strict training taught Ironsides to halt and regroup mid-battle, deciding Naseby (Public Domain).',
        vss_stat: 'Cromwell Regroups in 5 Minutes vs Rupert’s 1-Hour Looting',
        vss_html:
          'Breaking his opposing wing, <strong>Oliver Cromwell</strong> refused reckless pursuit—regrouping disciplined <strong>Ironsides</strong> to smash Charles’s exposed infantry flanks.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> While Parliament rocked at the centre, <strong>Oliver Cromwell</strong> proved at Naseby why drill beat noble recklessness. With tight knee-to-knee riding and superior numbers, his Ironsides crushed Sir Marmaduke Langdale’s northern Royalist horse on the eastern slope within twenty minutes.',
          '<span class="para-ref">[4.2]</span> Here came victory. Unlike Rupert, Cromwell halted half his Ironsides smoothly and wheeled them left into Royalist foot flanks. They had no cavalry shield left while Okey’s dragoons closed in simultaneously—proving cavalry broke unprotected flanks once opposing horse vanished, deciding the battle outcome.',
        ],
      },
      {
        stage: 5,
        date: 'June–July 1645',
        title: 'Destruction of Charles I’s Army & Captured Letters',
        tag: '📜 END OF ROYALIST FIELD HOPES',
        actor: 'King Charles I & Westminster Printers',
        trigger: 'Total Infantry Loss & King’s Cabinet Opened, ending Royalist hopes in England.',
        desc: 'reasons for outcome • Naseby aftermath • Charles I letters',
        connective: 'Left King Charles without a main field army—and exposed his secret plans for foreign invasions.',
        question: 'What were the long-term military and political consequences of Naseby?',
        level_4:
          'Around 1,000 Royalists died and 5,000 foot veterans were captured alongside Charles I’s private letters ("The King’s Cabinet Opened"), destroying his last strong field army and turning public opinion against him.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Naseby Consequences',
          title: 'How 14 June 1645 Broke King Charles I’s War Effort',
          default_index: 0,
          caption: 'See why Naseby destroyed both Royalist military strength and public political trust simultaneously.',
          so_what: 'Losing 5,000 trained infantry plus secret foreign invasion letters left Charles I unable to recover militarily or politically.',
          steps: [
            {
              tab_label: '1. Veteran Wipeout',
              date: 'Battlefield Toll',
              badge: '6,000 Lost',
              color: '#b91c1c',
              title: '1,000 Killed & 5,000 Royalist Foot Captured',
              prose: 'Though Charles I escaped alive, around 1,000 Royalists died and 5,000 infantry veterans surrendered—virtually every trained foot soldier left in Royalist England.',
            },
            {
              tab_label: '2. Captured Letters',
              date: 'Propaganda Blow',
              badge: 'Secret Plots',
              color: '#b45309',
              title: 'The King’s Cabinet Opened Ruins Royal Image',
              prose: 'Fairfax’s troopers captured Charles’s private baggage chest; Parliament printed those coded letters revealing plans to import foreign Catholic troops onto English soil.',
            },
            {
              tab_label: '3. Decisive Contrast',
              date: 'Why Ironsides Won',
              badge: 'Cromwell Discipline',
              color: '#047857',
              title: 'Tight Regrouping Beats Rupert’s Baggage Chase',
              prose: 'Naseby’s outcome rested squarely on Oliver Cromwell keeping his Ironsides cavalry tightly rallied while Prince Rupert wasted precious minutes plundering wagons.',
            },
          ],
        },
        vss_img: '/images/warfare_british_society/atlas/wb_atlas_era_1_2_medieval_early_modern.svg',
        vss_stat: '5,000 Royalist Veterans Captured • Secret Letters Exposed',
        vss_html:
          'Victory at the <strong>Battle of Naseby (1645)</strong> shattered Charles I’s army and captured royal letters; the <strong>reasons for its outcome</strong> crowned Cromwell’s disciplined leadership.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> King Charles I escaped Naseby alive, yet his army lay broken. Around 1,000 Royalists died and 5,000 veterans surrendered—almost every trained Royalist infantryman left in England. Fairfax’s troopers also seized Charles’s baggage chest holding private coded letters.',
          '<span class="para-ref">[5.2]</span> Printed as <em>The King’s Cabinet Opened</em>, these letters revealed Charles plotted bringing foreign Catholic soldiers into England. Charles never rebuilt another veteran field army to match Parliament’s New Model Army. Naseby’s outcome owed everything to Cromwell’s tight Ironsides regrouping against Prince Rupert’s undisciplined baggage chase.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Source A: State Manuscript Letters — Analogous Evidence of Intercepted Intelligence',
        type: 'visual',
        image: '/images/warfare_british_society/l08_src_a_kings_cabinet_opened.jpg',
        image_alt: 'Early seventeenth-century handwritten English manuscript state letter showing ink cursive script and folds',
        caption: 'Seventeenth-century handwritten Stuart intelligence letter preserved by The National Archives—illustrating how paper correspondence captured at Naseby shaped politics (Public Domain).',
        provenance: 'Original seventeenth-century manuscript state letter (SP 14, The National Archives), showing contemporary cursive script used by royal conspirators and ministers.',
        question_badge: 'Political Fallout',
        question: 'How could capturing private royal correspondence like Charles’s at Naseby harm a king almost as badly as losing soldiers?',
        model_answer:
          'Publishing the King’s secret correspondence exposed his hidden plans to bring foreign armies into England, destroying trust among moderate MPs and ruining future peace talks.',
        context: 'Parliament printed Charles’s Naseby letters rapidly in London pamphlets sold as The King’s Cabinet Opened in July 1645.',
        discussion_prompt: 'Why did seventeenth-century leaders rely on handwritten courier letters—and what made carrying royal cabinets into battle so risky?',
      },
      {
        letter: 'B',
        title: 'Source B: Sir Edward Walker (Royalist) on Hand-to-Hand Combat at Naseby (1645)',
        type: 'text',
        quote:
          'The foot on either side hardly saw each other till they were within shot, and so only made one volley; our falling in with sword and butt end of the musket did notable execution until their horse fell upon our bare flanks.',
        provenance: 'Historical Discourses by Royalist Secretary at War Sir Edward Walker, eyewitness alongside King Charles I on 14 June 1645.',
        question_badge: 'Eyewitness Utility',
        question: 'What does Source B reveal about both the brutality of infantry fighting and the turning point of the battle?',
        model_answer:
          'Walker shows foot combat rapidly collapsed into bloody clubbing with musket butts after a single close-range volley, and confirms Royalist infantry were succeeding until Cromwell’s cavalry struck their unprotected flanks.',
        context: 'Notice Walker naturally emphasises Royalist infantry bravery before blaming lack of cavalry cover for their collapse.',
        discussion_prompt: 'Why is Walker’s Royalist account actually strong proof of how decisive Cromwell’s flank attack was?',
      },
      {
        letter: 'C',
        title: 'Source C: Anthony van Dyck’s Triple Portrait of King Charles I',
        type: 'visual',
        image: '/images/warfare_british_society/l08_src_c_charles_i_vandyck.jpg',
        image_alt: 'Formal full-length oil painting by Antoon van Dyck depicting King Charles I in velvet boots beside a horse',
        caption: 'Antoon van Dyck’s court painting of King Charles I before war: royal majesty could not overcome weak funds and divided commanders at Naseby (Public Domain).',
        provenance: 'Royal portrait painted c1635 by Flemish court artist Sir Anthony van Dyck (Louvre, Public Domain).',
        question_badge: 'Provenance & Context',
        question: 'What does Source C tell a historian about how King Charles I wished subjects to view his authority compared with 1645 reality?',
        model_answer:
          'Van Dyck projected calm divine monarchy and court elegance, yet by Naseby in 1645 Charles’s personal command struggled against Parliamentary taxes, professional New Model discipline, and Rupert’s indiscipline.',
        context: 'When Charles wanted to lead his own final reserve forward to save his footmen at Naseby, Scottish nobleman Lord Carnwath grabbed the King’s bridle and dragged him clear to safety.',
        discussion_prompt: 'What changed about Charles’s military leadership once Rupert’s horsemen rode away off the hill?',
      },
      {
        letter: 'D',
        title: 'Source D: Oliver Cromwell’s Victory Dispatch to Westminster (Evening of 14 June 1645)',
        type: 'text',
        quote:
          'Honest men served you faithfully in this action; we pursued them near Leicester, taking five thousand prisoners and all their cannon and carriages. I can say this: none can rob God of the glory.',
        provenance: 'Letter written on the evening of 14 June 1645 from Oliver Cromwell at Harborough to Speaker William Lenthall in London.',
        question_badge: 'Author’s Purpose',
        question: 'Why did Cromwell highlight both "honest men" and divine blessing in Source D to Speaker Lenthall?',
        model_answer:
          'Writing straight after battle to Parliament’s Speaker, Cromwell praised godly low-born "honest men" to prove promotion on merit worked—and urged MPs to keep paying the New Model Army faithfully.',
        context: 'Ironically, Westminster Commons secretly deleted Cromwell’s plea defending religious toleration for his soldiers before printing the letter!',
        discussion_prompt: 'Why did cautious London MPs edit out Cromwell’s paragraph asking Parliament to respect soldiers’ religious freedom?',
      },
      {
        letter: 'E',
        title: 'Source E: Joshua Sprigge’s Battle Plan Narrative (Anglia Rediviva, 1647)',
        type: 'text',
        quote:
          'Colonel Okey drew out his dragoons along the left hedge, galling Prince Rupert’s flank with shot, while General Fairfax rode bare-headed through all fire to bring on the reserves.',
        provenance: 'Anglia Rediviva (1647), history of the New Model Army compiled by Fairfax’s personal chaplain Joshua Sprigge.',
        question_badge: 'Cross-Referencing',
        question: 'How does Source E expand our explanation of Naseby’s outcome beyond Cromwell alone?',
        model_answer:
          'Source E shows victory was a complete New Model team effort: Okey’s dismounted dragoons harassed Rupert from Sulby Hedges while General Fairfax calmly fed fresh reserve regiments into the wavering centre.',
        context: 'Chaplain Sprigge gathered firsthand battlefield battle plans and interviews straight from New Model colonels after victory.',
        discussion_prompt: 'Could Oliver Cromwell have won Naseby if Fairfax’s centre infantry had broken before Ironsides wheeled around?',
      },
    ],
    vocab: [
      { term: 'Battle of Naseby (1645)', definition: 'Decisive Civil War victory on 14 June 1645 where the New Model Army shattered King Charles I’s veteran field army.' },
      { term: 'Oliver Cromwell', definition: 'Parliamentary cavalry general whose strict training taught Ironsides troopers to halt and regroup onto exposed Royalist flanks.' },
      { term: 'Prince Rupert', definition: 'King Charles I’s nephew and reckless Royalist cavalry leader whose men lost Naseby by riding off to loot wagons.' },
      { term: 'Baggage train', definition: 'Wagons carrying food, spare ammunition, money, and private letters behind a seventeenth-century field army.' },
      { term: 'The King’s Cabinet Opened', definition: 'Parliament’s July 1645 pamphlet publishing Charles I’s secret Naseby letters plotting foreign troops.' },
      { term: 'Sir Thomas Fairfax', definition: 'Overall commander of Parliament’s New Model Army who rallied second-line infantry at Naseby bareheaded.' },
    ],
    vocab_cloze_text:
      'At the <strong>Battle of Naseby (1645)</strong>, Royalist cavalry leader <strong>Prince Rupert</strong> scattered Parliament’s left wing before vanishing to loot their distant <strong>baggage train</strong>. Meanwhile, <strong>Sir Thomas Fairfax</strong> steadied the wavering centre line until <strong>Oliver Cromwell</strong> regrouped his disciplined Ironsides to crush Charles’s foot, capturing royal correspondence later published in <strong>The King’s Cabinet Opened</strong>.',
    do_now: [
      {
        q: 'Last Lesson Recall (KT 2.3): Why were western farmers called "Clubmen" furious with BOTH armies in 1644–45?',
        a: 'Soldiers from both King and Parliament imposed unpaid free quarter and requisitioned crops and cattle.',
      },
      {
        q: 'Earlier Unit Recall (KT 2.2): What colour wool uniform did Parliament’s New Model infantry pioneer in 1645?',
        a: 'Venetian red coats (creating England’s Redcoats).',
      },
      {
        q: 'Earlier Unit Recall (KT 2.1): How did dragoons fight differently from heavy cavalry?',
        a: 'Dragoons rode small horses to tactical hedges or bridges, then dismounted to fire muskets on foot.',
      },
    ],
    quiz: [
      { stage: 1, q: 'When was the decisive Battle of Naseby fought?', options: ['14 June 1645', '22 July 1298', '25 October 1415', '18 June 1815'], a: '14 June 1645', explanation: 'Naseby took place on 14 June 1645 in Northamptonshire.' },
      { stage: 1, q: 'Roughly what numerical advantage did the New Model Army hold at Naseby?', options: ['Around 14,000 New Model soldiers against ~9,000 Royalists', '5,000 against 25,000 Royalists', 'Equal armies of 30,000 each', 'Only 2,000 cavalry on each side'], a: 'Around 14,000 New Model soldiers against ~9,000 Royalists', explanation: 'Parliament outnumbered Charles by roughly 5,000 troops.' },
      { stage: 1, q: 'Who led Colonel Okey’s ~1,000 dragoons along Sulby Hedges on Parliament’s left flank?', options: ['Colonel John Okey (under Fairfax and Cromwell)', 'Sir William Wallace', 'Duke of Wellington', 'General Douglas Haig'], a: 'Colonel John Okey (under Fairfax and Cromwell)', explanation: 'Okey’s dismounted dragoons harried Rupert’s advancing cavalry.' },
      { stage: 1, q: 'Why did Cromwell pull New Model infantry reserves slightly back behind the crest at dawn?', options: ['To hide his full numbers until Royalist troops climbed close', 'To cook lunch inside hollow trenches', 'To avoid early morning rain', 'Because horses refused uphill slopes'], a: 'To hide his full numbers until Royalist troops climbed close', explanation: 'Concealing troops down the reverse slope misled Royalist scouts.' },
      { stage: 2, q: 'What fatal tactical error did Prince Rupert’s Royalist horse make after routing Ireton’s wing?', options: ['Rode off to loot Parliament’s baggage train rather than wheeling onto infantry', 'Turned round and fired at King Charles', 'Dismounted behind hedges', 'Fled immediately to Oxford'], a: 'Rode off to loot Parliament’s baggage train rather than wheeling onto infantry', explanation: 'Rupert lost control of his galloping troops for over an hour.' },
      { stage: 2, q: 'Why was Parliament’s few field artillery pieces largely ineffective at the start of Naseby?', options: ['Uphill Royalist advances brought shots overshooting above enemy heads', 'Wet powder ruined all iron barrels', 'Pikes blocked cannon wheels', 'Archers shot all gunners'], a: 'Uphill Royalist advances brought shots overshooting above enemy heads', explanation: 'High ground slopes and rapid closing rendered early cannon fire minimal.' },
      { stage: 2, q: 'Which Parliamentary cavalry commander led the broken left wing that Rupert initially scattered?', options: ['Henry Ireton', 'Edward I', 'Lord Raglan', 'Edward Cardwell'], a: 'Henry Ireton', explanation: 'Ireton’s left-wing cavalry broke under Rupert’s fierce charge.' },
      { stage: 2, q: 'How long was King Charles I’s best cavalry wing absent chasing Parliament’s wagons?', options: ['At least one critical hour until fighting was lost', 'Only two minutes', 'Two full days', 'Never left the hill'], a: 'At least one critical hour until fighting was lost', explanation: 'Rupert’s absence left Royalist footmen naked on the ridge.' },
      { stage: 3, q: 'Why did opposing footmen at Naseby only manage one musket volley before locking in close melee?', options: ['A slight ridge hid lines until barely thirty paces separated them', 'Gunpowder had completely expired at Westminster', 'Heavy fog lasted till noon', 'Both sides ordered bayonets fixed'], a: 'A slight ridge hid lines until barely thirty paces separated them', explanation: 'Sudden proximity forced immediate hand-to-hand push of pike.' },
      { stage: 3, q: 'Which side initially had the tougher, more battle-experienced foot soldiers in the centre?', options: ['King Charles I’s veteran Royalist infantry', 'Fresh Scottish pikemen', 'New Model cavalry scouts', 'London Apprentices only'], a: 'King Charles I’s veteran Royalist infantry', explanation: 'Outnumbered Royalist veterans pushed Fairfax’s front regiments back.' },
      { stage: 3, q: 'How did Sir Thomas Fairfax keep Parliament’s wobbling infantry centre from collapsing?', options: ['Rode bareheaded through gunfire to rally second-line reserves forward', 'Ordered retreat back to Northampton', 'Bribed Royalist captains', 'Fired high cannon over his own men'], a: 'Rode bareheaded through gunfire to rally second-line reserves forward', explanation: 'Fairfax’s personal bravery held the reserve line steady.' },
      { stage: 3, q: 'How did musketeers fight once close combat closed firing gaps at Naseby?', options: ['Swung heavy wooden musket butts like clubs alongside sixteen-foot pikes', 'Mounted ponies and galloped away', 'Used sharpened yew staves', 'Loaded brass breech bullets'], a: 'Swung heavy wooden musket butts like clubs alongside sixteen-foot pikes', explanation: 'Musketeers clubbed opponents while pikemen pushed forward.' },
      { stage: 4, q: 'What did Oliver Cromwell do right after routing Langdale’s cavalry on Parliament’s right wing?', options: ['Halted half his Ironsides cleanly and swung them left onto Royalist foot flanks', 'Chased fleeing horsemen straight into Wales', 'Stopped to loot silver plate from tents', 'Ordered all men off their horses'], a: 'Halted half his Ironsides cleanly and swung them left onto Royalist foot flanks', explanation: 'Regrouping to strike unprotected infantry flanks won the battle.' },
      { stage: 4, q: 'Why couldn’t Royalist infantry withstand Cromwell’s disciplined flank charges?', options: ['They had no cavalry shield left while Okey’s dragoons closed in simultaneously', 'Rain washed away their powder horns', 'All pikemen dropped sixteen-foot spears at dawn', 'Fairfax captured Charles I’s horse first'], a: 'They had no cavalry shield left while Okey’s dragoons closed in simultaneously', explanation: 'Caught from front, flank, and rear without horse cover, Royalist foot collapsed.' },
      { stage: 4, q: 'What special advantage helped New Model horses beat Langdale’s riders on the eastern slope?', options: ['Ironsides discipline, tight knee-to-knee riding, and superior numbers', 'Faster wooden carts towed guns behind them', 'Scottish longbows mounted on saddles', 'Steam-powered engines'], a: 'Ironsides discipline, tight knee-to-knee riding, and superior numbers', explanation: 'Cromwell’s drilled squadrons charged cohesively and rallied quickly.' },
      { stage: 4, q: 'Why did Naseby prove cavalry still mattered even when musketeers and pikemen filled battles?', options: ['Cavalry broke unprotected flanks once opposing horse vanished, deciding battle outcome', 'Pikemen could never stop a single horse', 'Muskets failed to fire any shots', 'Only horsemen carried armour'], a: 'Cavalry broke unprotected flanks once opposing horse vanished, deciding battle outcome', explanation: 'Disciplined shock cavalry remained battle-decisive in 1645.' },
      { stage: 5, q: 'Approximately how many Royalist infantrymen surrendered or were captured at Naseby?', options: ['Around 5,000 veterans (~1,000 killed)', 'Under 100 men', 'Over 30,000 men', 'Zero prisoners taken'], a: 'Around 5,000 veterans (~1,000 killed)', explanation: 'Charles lost nearly his entire trained veteran infantry corps.' },
      { stage: 5, q: 'What damaging political trophy did Parliament seize inside Charles I’s Naseby baggage?', options: ['Private coded letters printed as "The King’s Cabinet Opened"', 'France’s crown jewels', 'Oliver Cromwell’s missing helmet', 'Scotland’s Magna Carta'], a: 'Private coded letters printed as "The King’s Cabinet Opened"', explanation: 'Secret letters plotting foreign Catholic armies wrecked Charles’s public support.' },
      { stage: 5, q: 'Why did Naseby effectively settle the outcome of the First English Civil War?', options: ['Charles never rebuilt another veteran field army to match Parliament’s New Model Army', 'Prince Rupert captured London the next morning', 'Scottish troops occupied Wales', 'New Model troops immediately dissolved'], a: 'Charles never rebuilt another veteran field army to match Parliament’s New Model Army', explanation: 'Losing 6,000 veterans and supplies doomed Royalist hopes.' },
      { stage: 5, q: 'Which leadership contrast best sums up why Parliament won Naseby?', options: ['Cromwell’s tight Ironsides regrouping vs Prince Rupert’s undisciplined baggage chase', 'Charles I charging alone vs Fairfax watching from Westminster', 'Okey hiding away vs Langdale attacking London', 'Artillery vs longbows'], a: 'Cromwell’s tight Ironsides regrouping vs Prince Rupert’s undisciplined baggage chase', explanation: 'Disciplined tactical control decided which cavalry swung the centre.' },
    ],
    exam_practice: {
      q3: {
        comp: 'difference',
        question: 'Explain one way in which cavalry were used differently at Naseby (1645) compared with Waterloo (1815) or earlier medieval battles like Agincourt (1415).',
        model:
          'At Agincourt in 1415, English knights dismounted to fight on foot beside archers, whereas at Naseby in 1645 cavalry made up almost half of both armies and Oliver Cromwell’s mounted Ironsides swung the battle by charging straight into exposed infantry flanks.',
        tier_2m:
          'At Agincourt knights got off their horses to fight on foot, while at Naseby Cromwell’s cavalry stayed mounted and decided the battle with flank charges.',
      },
      q5: {
        question: '‘Oliver Cromwell’s leadership of the cavalry was the most important reason for Parliament’s victory at the Battle of Naseby (1645).’ How far do you agree? Explain your answer.',
        stimulus: ['Oliver Cromwell’s cavalry discipline', 'Prince Rupert’s errors'],
        tier_l1:
          'I agree because Oliver Cromwell led his Ironsides brilliantly, beat the enemy horse, and attacked the Royalist footmen while Rupert was looting bags.',
        tier_l2:
          'Oliver Cromwell’s cavalry discipline kept his troopers under control after beating Langdale so he hit Royalist footmen in the flank. However, Prince Rupert’s errors in riding off to plunder wagons also hurt Charles badly.',
        tier_l4:
          '<p>Oliver Cromwell’s disciplined cavalry leadership was the single decisive factor at Naseby, because his tight control turned what began as an evenly matched fight into a total Royalist collapse.</p><p>First, <strong>Oliver Cromwell’s cavalry discipline</strong> shone at the battle’s tipping point. While Royalist infantry veterans were actively pushing Fairfax’s centre backwards, Cromwell defeated Sir Marmaduke Langdale’s northern horse and—unlike reckless peers—halted half his Ironsides swiftly, wheeling them left into the unprotected flanks of Charles’s infantry.</p><p>Second, <strong>Prince Rupert’s errors</strong> created the fatal opening. After scattering Ireton’s wing, Rupert lost grip as his riders galloped miles away to loot Parliament’s baggage train for over an hour, leaving Charles’s outnumbered footmen completely shielded by nobody.</p><p>Finally, from own knowledge, team factors reinforced Cromwell: <strong>sheer New Model superiority (14,000 vs 9,000)</strong>, Colonel Okey’s hedge dragoons enfilading Rupert’s start, and <strong>Sir Thomas Fairfax’s courageous rallying</strong> of second-line infantry kept the centre unbroken until Ironsides struck.</p><p>Overall, numerical strength and Fairfax’s steadiness held the line, yet Cromwell’s unmatched ability to regroup cavalry mid-battle directly delivered victory at Naseby.</p>',
      },
    },
    four_corners: [
      {
        statement: 'Prince Rupert’s indiscipline lost the Battle of Naseby more than Oliver Cromwell won it.',
        for_arg: 'If Rupert had wheeled straight onto Fairfax’s reeling infantry instead of chasing baggage wagons, veteran Royalist foot could have shattered Parliament’s centre.',
        against_arg: 'Even without Rupert’s ride, Cromwell’s 14,000-strong New Model Army, Okey’s hedge dragoons, and Ironsides flank discipline gave Parliament decisive strength.',
      },
    ],
    standoff: {
      prompt: 'Was the Battle of Naseby settled more by Oliver Cromwell’s cavalry than by New Model infantry?',
      side_a: 'Cavalry decided it — Both sides’ infantry deadlocked until Ironsides crushed Royalist flanks.',
      side_b: 'Infantry held the key — Had Fairfax’s green second-line foot fled before 11am, Cromwell would have been isolated.',
    },
    concept_focus: 'Battle of Naseby (1645): forces, terrain, Rupert’s mistake, infantry push & Cromwell’s Ironsides',
  },
];

module.exports = { KT2_LESSONS };
