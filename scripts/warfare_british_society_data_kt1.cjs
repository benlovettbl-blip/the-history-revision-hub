/**
 * Key Topic 1 Lesson Data (Lessons 1–4): c1250–c1500 — Medieval warfare and English society
 * Pearson Edexcel GCSE (9–1) History Paper 1 Option 12 (1HI0/12):
 * Warfare and British society, c1250–present & London and the Second World War, 1939–45
 */

const KT1_LESSONS = [
  {
    id: 'lesson_1_1',
    num: '01',
    ktNum: 1,
    prefix: 'KT 1.1',
    thematic_strand: 'Weapons, Tactics & Command',
    title: 'KT 1.1: Medieval Army Composition, Weaponry & Decline of the Knight, c1250–c1500',
    enquiry: 'Why did infantry and longbowmen rise while the mounted knight declined between 1250 and 1500?',
    datesBadge: 'c1250–c1500',
    topicLabel: 'Era 1 (c1250–c1500): Medieval Warfare and English Society',
    specification_anchor:
      'KT1.1 The nature of warfare: composition of the army (infantry, archer, mounted knight); link between social structure and army command; strategy, tactics and combat (longbow, schiltrons, gunpowder, cannon); decline of the mounted knight.',
    learning_objective:
      'Explain the composition of medieval English armies, how social hierarchy shaped command, and why new weapons such as the longbow, schiltrons, and cannon changed tactics.',
    banner_image: '/images/warfare_british_society/l01_banner_medieval_army.jpg',
    banner_caption:
      'Fourteenth-century miniature from Jean Froissart’s Chronicles depicting English longbowmen confronting mounted French knights at the Battle of Crécy (BNF, Public Domain).',
    bridges: ['Social Command', 'Mounted Knight', 'Longbow & Schiltrons', 'Gunpowder & Cannon', 'Infantry Shift'],
    stages: [
      {
        stage: 1,
        date: 'c1250–1300',
        title: 'Social Structure & Army Command',
        tag: '👑 FEUDAL COMMAND',
        actor: 'The King, Barons & Mounted Knights',
        trigger: 'Feudal Landholding Hierarchy, tying military rank directly to social status.',
        desc: 'composition of the army • social structure • army command • mounted knight',
        connective: 'Placed wealthy landowners in saddle-born command over larger masses of poorly armed peasant foot soldiers.',
        question: 'How did medieval social structure shape army composition and command?',
        level_4:
          'Wealthy barons and the mounted knight dominated army command because high social structure brought warhorses and steel armour, leaving peasants as poorly equipped infantry and archers.',
        image: '/images/warfare_british_society/l01_b1_mounted_knight_luttrell.jpg',
        image_alt: 'Medieval manuscript illumination showing mounted knights wearing chainmail armour and carrying heater shields',
        caption:
          'Thirteenth-century illumination of mounted knights carrying heraldic shields and mail armour, symbols of high social status and command (British Library, Public Domain).',
        vss_stat: 'Top Social Class = Battlefield Command',
        vss_html:
          'The <strong>composition of the army</strong> reflected feudal <strong>social structure</strong>, placing the king, nobles, and <strong>mounted knight</strong> in <strong>army command</strong> above ordinary <strong>infantry</strong>.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Across medieval England, war mirrored everyday society. The <strong>composition of the army</strong> split into aristocratic cavalry, peasant <strong>infantry</strong>, and foot archers. Top army command went to barons, earls, and the king by noble birth, while a <strong>mounted knight</strong> paid from estate rents for horses and armour.',
          '<span class="para-ref">[1.2]</span> Because wealth bought equipment, <strong>social structure</strong> decided <strong>army command</strong> automatically. Lower down, peasant billmen and spearmen fought on foot with bills and spears. Meanwhile, knights rode on chivalric honour and the shock power of a heavy lance charge.',
        ],
      },
      {
        stage: 2,
        date: '1250–1450',
        title: 'Infantry, the Longbow & Scottish Schiltrons',
        tag: '🏹 NEW WEAPONS & FORMATIONS',
        actor: 'English & Welsh Archers; Scottish Spearmen',
        trigger: 'Six-Foot Yew Longbows & Dense Pike Rings, stopping heavy cavalry charges.',
        desc: 'archer • infantry • longbow • schiltrons • tactics',
        connective: 'Turned disciplined foot soldiers armed with six-foot bows and long spears into decisive battle winners.',
        question: 'Why did the longbow and schiltrons transform medieval battle tactics?',
        level_4:
          'Welsh-style six-foot yew longbows fired 10–15 armour-piercing arrows a minute at up to 200 yards, while Scottish schiltrons formed bristling walls of spears that halted charging knights.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Tactical Mechanics Breakdown',
          title: 'How Medieval Foot Formations Defeated Charging Cavalry',
          default_index: 0,
          caption: 'Step through how rate of fire, protective formations, and terrain turned foot soldiers into match-winners.',
          so_what: 'Once foot troops could stop or shoot down expensive warhorses before contact, knights lost their monopoly over English battlefields.',
          steps: [
            {
              tab_label: '1. The Longbow',
              date: 'Up to 200 Yards',
              badge: '10–15 Arrows / Min',
              color: '#b45309',
              title: 'Rapid Fire From the Six-Foot Yew Stave',
              prose: 'Standing six feet tall with a heavy 100-pound draw weight, the longbow launched iron bodkin arrows every four to six seconds. Massed archers darkened the sky, crippling horses before cavalry reached English lines.',
            },
            {
              tab_label: '2. Schiltrons',
              date: 'c1297–1314',
              badge: 'Wall of Spears',
              color: '#1d4ed8',
              title: 'Tight Defensive Rings of Scottish Foot',
              prose: 'Schiltrons packed foot soldiers into dense circular hedges with twelve-foot ash pikes pointing outward. Warhorses refused to impale themselves on steady spear tips, blunting traditional knightly charges.',
            },
            {
              tab_label: '3. Combined Arms',
              date: 'Strategy & Combat',
              badge: 'Ground + Stakes',
              color: '#047857',
              title: 'Integrating Infantry, Archers & Dismounted Knights',
              prose: 'Smart English commanders dismounted knights to steady peasant infantry while anchoring archers on flanks behind hedges, ditches, or sharpened oak stakes.',
            },
          ],
        },
        vss_stat: '10–15 Arrows Per Minute • 12-Foot Spears',
        vss_html:
          'Massed <strong>archer</strong> units wielding the yew <strong>longbow</strong> alongside dense spear <strong>formations</strong> and new <strong>weapons</strong> like Scottish <strong>schiltrons</strong> won in <strong>combat</strong>.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Before 1300, most medieval generals relied on a thundering cavalry charge to shatter enemy morale. Yet two tactical shifts overturned old <strong>strategy</strong>, tight <strong>formations</strong>, and hand-to-hand <strong>combat</strong>. First, Scottish armies perfected dense hedgehog circles called <strong>schiltrons</strong>, holding long twelve-foot spears outward so warhorses swerved.',
          '<span class="para-ref">[2.2]</span> Second, English kings hired foot archers carrying the six-foot yew <strong>longbow</strong>. Unlike crossbows, drawing a 100-pound bow demanded immense shoulder strength from Sunday practice. Yet a skilled <strong>archer</strong> shot 10 to 15 iron arrows per minute at 200 to 250 yards.',
        ],
      },
      {
        stage: 3,
        date: '1320–1500',
        title: 'Gunpowder & the Development of Cannon',
        tag: '💥 SIEGE ARTILLERY',
        actor: 'Royal Gunsmiths & Siege Engineers',
        trigger: 'Saltpetre, Charcoal & Sulphur Mix, smashing stone castle curtains.',
        desc: 'gunpowder • development of cannon • strategy • sieges',
        connective: 'Made stone curtain walls vulnerable to heavy iron and stone shot fired from bombards.',
        question: 'How did gunpowder and early cannon affect medieval siege warfare?',
        level_4:
          'Gunpowder cannon initially misfired and moved slowly, but by 1450 large iron bombards like Mons Meg shattered tall stone castle walls and sped up sieges.',
        image: '/images/warfare_british_society/l01_b3_mons_meg_cannon.jpg',
        image_alt: 'Large fifteenth-century forged iron siege bombard Mons Meg mounted on wooden carriage at Edinburgh Castle',
        caption:
          'Mons Meg, forged in 1449 and capable of hurling 180-kilogram stone balls over a mile against castle curtain walls (CC BY-SA 2.0).',
        vss_stat: '1449 Mons Meg • 180 kg Stone Shot',
        vss_html:
          'The arrival of <strong>gunpowder</strong> and the slow <strong>development of cannon</strong> shifted medieval <strong>strategy</strong> away from long starvation sieges toward battering castle walls.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> While bows ruled fields, <strong>gunpowder</strong>—a mix of saltpetre, charcoal, and sulphur—launched the <strong>development of cannon</strong> across England after 1320. Early pots fired bolts inaccurately, and cast-iron hoops could burst and kill the crew.',
          '<span class="para-ref">[3.2]</span> Later smiths bound thick staves to forge siege bombards like Mons Meg. They weighed tonnes and crawled on slow ox carts, making cannon useless in fast battles. Even so, heavy cannon meant tall, thin curtain walls could be battered down in days rather than long starvation sieges.',
        ],
      },
      {
        stage: 4,
        date: '1346–1485',
        title: 'Decline of the Mounted Knight in Combat',
        tag: '🐎 DISMOUNTED TACTICS',
        actor: 'Fourteenth- & Fifteenth-Century English Chivalry',
        trigger: 'Arrow Volleys & Muddy Terrain, punishing expensive horseback charges.',
        desc: 'decline of the mounted knight • dismounted knights • plate armour',
        connective: 'Forced noble knights out of the saddle to fight alongside peasant infantrymen on foot.',
        question: 'Why did English generals dismount knights to fight on foot after 1340?',
        level_4:
          'Heavy casualties among expensive warhorses under longbow volleys caused the decline of the mounted knight, so commanders dismounted nobles to stiffen infantry lines.',
        image: '/images/warfare_british_society/l01_b4_schiltron_bannockburn.jpg',
        image_alt: 'Memorial bronze sculpture and sunlit Scottish field at Bannockburn commemorating 1314 spearman resistance',
        caption:
          'Monument overlooking Bannockburn (1314), where marshy ground and Scottish spear schiltrons humiliated charging English knights (CC BY-SA 2.0).',
        vss_stat: 'Fighting on Foot • Knights Reduced to ~10% by 1415',
        vss_html:
          'Defensive spear walls and dense arrow storms accelerated the <strong>decline of the mounted knight</strong>, pushing English nobles to dismount and stiffen the centre line.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> By 1340, defeats in Scotland taught English leaders about cavalry vulnerability. Trained destriers cost years of peasant rent to replace, so generals stopped blind frontal charges. Instead, war saw the steady <strong>decline of the mounted knight</strong>.',
          '<span class="para-ref">[4.2]</span> To shield men, commanders ordered knights to dismount and fight on foot beside archers and billmen. Full articulated steel plate replaced older linked chainmail against arrows. By 1460, mounted riders mostly did scouting, flank raids, and pursuing broken foes.',
        ],
      },
      {
        stage: 5,
        date: '1250–1500',
        title: 'Weighing Continuity & Change by 1500',
        tag: '⚖️ MEDIEVAL BALANCE SHEET',
        actor: 'Tudor & Late-Medieval English Crown',
        trigger: 'Infantry Dominance Over Cavalry, reshaping army ratios permanently.',
        desc: 'continuity & change • infantry • archers • cannon • social command',
        connective: 'Left infantry and archers numbering nearly four to one over nobles while social rank still ruled command.',
        question: 'How far had English warfare genuinely changed between 1250 and 1500?',
        level_4:
          'Combat changed sharply as longbows, schiltrons, and cannon cut cavalry ratios from one-quarter to roughly one-tenth, though feudal social hierarchy still kept noble lords in command.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Continuity vs Change Audit',
          title: 'English Warfare in 1250 Compared With 1500',
          default_index: 0,
          caption: 'Compare weapons, army ratios, and social command across the 250-year medieval span.',
          so_what: 'Battlefield power had moved firmly from saddle to boot, yet command still belonged firmly to noble title.',
          steps: [
            {
              tab_label: '1. Weapons Shift',
              date: 'Bows & Gunpowder',
              badge: 'Major Change',
              color: '#047857',
              title: 'From Lance & Sword to Longbow & Bombard',
              prose: 'By 1500, longbows dominated English field tactics and stone-throwing cannon threatened every castle gate, relegating cavalry lances to pursuit.',
            },
            {
              tab_label: '2. Army Balance',
              date: 'Ratio Shift',
              badge: 'Foot Soldiers Rule',
              color: '#1d4ed8',
              title: 'Archers & Infantry Outnumber Knights 4:1',
              prose: 'Mounted knights dropped from roughly a quarter of a 1290s force to under a tenth by Agincourt, while archers formed nearly three-quarters of English armies.',
            },
            {
              tab_label: '3. Command Rules',
              date: 'Social Hierarchy',
              badge: 'Strong Continuity',
              color: '#b45309',
              title: 'Earls & Dukes Still Lead Every Wing',
              prose: 'Despite tactical change on the ground, kings still trusted high birth over professional training when choosing generals and captains.',
            },
          ],
        },
        vss_img: '/images/warfare_british_society/atlas/wb_atlas_era_1_2_medieval_early_modern.svg',
        vss_stat: '~75% Archers vs <15% Horsemen by 1415',
        vss_html:
          'By 1500, <strong>infantry</strong> and <strong>longbow</strong> tactics transformed battlefield <strong>combat</strong>, yet medieval <strong>social structure</strong> preserved noble monopoly over <strong>army command</strong>.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Across English warfare from 1250 to 1500, continuity sat beside sharp change. High social rank still determined army command as kings trusted wealthy landowners to lead retainers. Yet beneath royal banners, the actual shape of <strong>combat</strong> turned upside down.',
          '<span class="para-ref">[5.2]</span> Foot archers made up three-quarters to four-fifths of Henry V’s army at Agincourt, proving yeomen toppled proud knights. Slow reload speed suited static castle walls better than moving troops, so gunpowder cannon changed sieges faster than field battles before 1500.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Source A: Medieval Manuscript Illuminating Royal Siege Operations',
        type: 'visual',
        image: '/images/warfare_british_society/l01_src_a_froissart_siege_cannon.jpg',
        image_alt: 'Illuminated medieval manuscript depicting fortified city towers, kings in royal tent, and siege warfare',
        caption: 'Illuminated medieval chronicle showing kings accepting town surrender during formal siege operations (British Library, Public Domain).',
        provenance: 'Fourteenth-century Anglo-Norman illuminated manuscript chronicle recording medieval royal siege diplomacy and fortification assaults.',
        question_badge: 'Source Inference',
        question: 'What does Source A suggest about the importance of walled towns and sieges in medieval strategy?',
        model_answer:
          'Source A suggests controlling strong walled towns was a central goal of medieval strategy, as rulers are shown presiding formally outside stone towers to accept the keys of surrender.',
        context: 'Pitched battles like Crécy or Falkirk were actually far rarer than months spent besieging fortified towns and castles.',
        discussion_prompt: 'Why would medieval kings spend far more gold starving out stone towns than risking a single day in open battle?',
      },
      {
        letter: 'B',
        title: 'Source B: Jean Froissart Describes English Longbows at Crécy (1346)',
        type: 'text',
        quote:
          'The English archers stepped one pace forward and shot their arrows so thick and fast that it seemed as if it snowed. When the horses felt the barbed arrows, some refused to advance, others plunged sideways, and knights fell helpless under them.',
        provenance: 'Chronicles of Jean Froissart, compiled c1369–1400 from eyewitness testimony of knights fighting in the Hundred Years’ War.',
        question_badge: 'Tactical Utility',
        question: 'How does Source B help explain the decline of the mounted knight during the fourteenth century?',
        model_answer:
          'Source B shows that rapid volleys of barbed arrows terrified and injured unarmoured warhorses, throwing charging cavalry into chaos before knights could even reach English lines.',
        context: 'Froissart interviewed noble veterans across Europe, though he wrote mainly to celebrate aristocratic chivalry.',
        discussion_prompt: 'If Froissart admired aristocratic knights above all others, why makes his praise of lowly longbowmen especially persuasive?',
      },
      {
        letter: 'C',
        title: 'Source C: Excavated Medieval Iron Bodkin Arrowhead',
        type: 'visual',
        image: '/images/warfare_british_society/l01_src_c_bodkin_arrows.jpg',
        image_alt: 'Museum photograph of an excavated medieval forged iron square-section bodkin arrowhead beside a metric scale',
        caption: 'Forged iron medieval bodkin arrowhead (13th–15th century) designed to slip through chainmail links (Portable Antiquities Scheme, CC BY-SA 4.0).',
        provenance: 'Cast-iron medieval bodkin point recorded by the Portable Antiquities Scheme (FindID 79013), dating from the thirteenth to fifteenth centuries.',
        question_badge: 'Material Evidence',
        question: 'How does Source C help historians test claims about the effectiveness of the longbow against armour?',
        model_answer:
          'Source C provides physical archaeological evidence of narrow, tapered iron bodkin tips engineered to split chainmail rings or dent plate armour when launched from heavy yew longbows.',
        context: 'Blacksmiths produced hundreds of thousands of iron arrowheads in royal forests and London workshops ahead of French campaigns.',
        discussion_prompt: 'What can a metal arrowhead tell us that written chronicles like Froissart cannot—and what can it still not prove on its own?',
      },
      {
        letter: 'D',
        title: 'Source D: Barbour’s Bruce on the Shock of Scottish Schiltrons at Bannockburn (1314)',
        type: 'text',
        quote:
          'They stood together so tightly with their long spears stretched out before them that when the English knights crashed upon the points, horses were pierced through the chest and tossed their riders into the mire.',
        provenance: 'The Bruce, epic verse chronicle written c1375 by Scottish archdeacon John Barbour drawing on veterans’ memories.',
        question_badge: 'Provenance & Purpose',
        question: 'Why must a historian treat Source D carefully when studying schiltron tactics in combat?',
        model_answer:
          'Written sixty years later to glorify Scottish independence, Barbour’s heroic verse may exaggerate enemy losses, though his tactical description of tight spear walls stopping cavalry matches English chronicles.',
        context: 'When dense infantry kept calm and refused to panic, medieval knights rarely broke their formation from the front.',
        discussion_prompt: 'How did keeping tight formation in a schiltron protect ordinary foot soldiers—and what made it deadly if archers arrived?',
      },
      {
        letter: 'E',
        title: 'Source E: Royal Tower Armourer’s Accounts for Gunpowder & Shot (1346)',
        type: 'text',
        quote:
          'Paid to Thomas de Roldeston for 912 pounds of saltpetre and 886 pounds of quick sulphur for the King’s engines called ribauldequins, shipped to Calais to batter French walls.',
        provenance: 'Privy Wardrobe Accounts of King Edward III at the Tower of London (The National Archives, E 101), Public Domain.',
        question_badge: 'Archival Reliability',
        question: 'What makes Source E especially valuable for tracking the early development of cannon?',
        model_answer:
          'As a direct royal treasury receipt recording exact weights of saltpetre and sulphur shipped to Calais, Source E proves gunpowder weapons were already deployed by English monarchs in the 1340s.',
        context: 'Financial exchequer rolls avoid chroniclers’ exaggerations because clerks tallied every penny spent on royal munitions.',
        discussion_prompt: 'Why did kings often know more about early cannon than battle chroniclers wrote down?',
      },
    ],
    vocab: [
      { term: 'Composition of the army', definition: 'The balance and mix of different troop types—such as mounted knights, infantry footmen, and longbow archers—serving in a military force.' },
      { term: 'Mounted knight', definition: 'Heavily armoured noble cavalryman fighting on horseback with lance and sword, dominating medieval social rank and early tactics.' },
      { term: 'Longbow', definition: 'Six-foot yew bow capable of launching 10 to 15 iron-tipped arrows per minute over two hundred yards.' },
      { term: 'Schiltrons', definition: 'Dense defensive circles or squares of Scottish foot soldiers bristling with twelve-foot spears to stop cavalry.' },
      { term: 'Bodkin arrowhead', definition: 'Narrow, diamond-shaped iron arrow point forged to pierce linked chainmail rings and thin armour.' },
      { term: 'Gunpowder', definition: 'Explosive mixture of saltpetre, charcoal, and sulphur used to propel stone or iron shot from early cannon.' },
    ],
    vocab_cloze_text:
      'Between c1250 and c1500, the <strong>composition of the army</strong> changed from small forces led by the aristocratic <strong>mounted knight</strong> to huge armies dominated by foot soldiers. Scottish <strong>schiltrons</strong> and English archers firing the six-foot yew <strong>longbow</strong> tipped with a <strong>bodkin arrowhead</strong> broke charging warhorses, forcing nobles to dismount. Meanwhile, <strong>gunpowder</strong> cannon battered down tall stone castle walls.',
    do_now: [
      {
        q: 'Recall (Prior Knowledge): At the Battle of Hastings in 1066, what two main troop types did William of Normandy rely on to break Harold’s shield wall?',
        a: 'Heavily armoured mounted knights and foot archers firing bows alongside infantry.',
      },
      {
        q: 'Prior Society Context: Under the Norman feudal system, what service did barons owe the king in return for holding manors of land?',
        a: 'Forty days of unpaid military knight service each year.',
      },
      {
        q: 'Weapon Definition: Why was a mounted knight far more expensive to put on a medieval battlefield than a peasant spearman?',
        a: 'A knight needed trained warhorses, steel mail or plate armour, squires, and years of riding practice.',
      },
    ],
    quiz: [
      { stage: 1, q: 'Which social group normally held top army command in medieval England?', options: ['Barons, earls, and the king by noble birth', 'Promoted peasant longbowmen', 'Town sheriffs elected by guild votes', 'University military graduates'], a: 'Barons, earls, and the king by noble birth', explanation: 'Social structure determined army command: wealth and feudal status put landowners in charge.' },
      { stage: 1, q: 'Who paid for a mounted knight’s horse, lance, and chainmail armour?', options: ['The knight himself from estate rents', 'The village parish church', 'Taxpayers through permanent income tax', 'Royal workshops free of charge'], a: 'The knight himself from estate rents', explanation: 'Only wealthy landowners could afford warhorses and armour.' },
      { stage: 1, q: 'What made up the largest share of medieval foot infantry beside archers?', options: ['Peasant billmen and spearmen', 'Uniformed naval marines', 'Crossbow guild masters', 'Breech-loading gunners'], a: 'Peasant billmen and spearmen', explanation: 'Ordinary peasants fought on foot with spears and farming-style billhooks.' },
      { stage: 1, q: 'Why were knights expected to fight bravely on horseback in early medieval battles?', options: ['Chivalric honour and the shock power of a heavy lance charge', 'Fear of parliamentary dismissal', 'Lack of saddles in Scotland', 'Strict royal prohibition against walking'], a: 'Chivalric honour and the shock power of a heavy lance charge', explanation: 'Knights prided themselves on chivalry and smashing infantry lines from the saddle.' },
      { stage: 2, q: 'Approximately how many arrows could a skilled English longbowman loose per minute?', options: ['10 to 15 arrows', '1 or 2 arrows', '30 to 40 arrows', '4 arrows using a crank'], a: '10 to 15 arrows', explanation: 'Yew longbows far outpaced slow mechanical crossbows at 10–15 arrows per minute.' },
      { stage: 2, q: 'What kind of wood gave the English longbow its elastic snap and deadly range?', options: ['Spanish or English yew', 'Scottish pine', 'Bog oak', 'Seasoned willow'], a: 'Spanish or English yew', explanation: 'Flexible yew heartwood and sapwood made ideal high-draw-weight bow staves.' },
      { stage: 2, q: 'What was a medieval Scottish schiltron?', options: ['A dense hedgehog ring of infantry holding long spears outward', 'An iron battering ram rolled up to gates', 'A mounted flank guard of light scouts', 'A wicker shield carried by archers'], a: 'A dense hedgehog ring of infantry holding long spears outward', explanation: 'Schiltrons were tight formations of twelve-foot pikes designed to repel horse charges.' },
      { stage: 2, q: 'What was the maximum effective killing range of massed longbows?', options: ['Around 200 to 250 yards', 'Under 20 yards', 'One full mile', '1,000 yards across rivers'], a: 'Around 200 to 250 yards', explanation: 'Massed arrow storms broke charges from over 200 yards away.' },
      { stage: 2, q: 'Why did longbowmen require years of Sunday practice before going on campaign?', options: ['Drawing a 100-pound bow demanded immense shoulder strength', 'Bowstrings needed constant weaving in church', 'Yew wood snapped unless greased daily', 'Arrows had to be carved by hand in combat'], a: 'Drawing a 100-pound bow demanded immense shoulder strength', explanation: 'Heavy warbows reshaped skeletons over years of boyhood practice.' },
      { stage: 3, q: 'What three ingredients made up medieval black gunpowder?', options: ['Saltpetre, charcoal, and sulphur', 'Lime, tallow, and pitch', 'Salt, iron filings, and oil', 'Copper dust, wax, and vinegar'], a: 'Saltpetre, charcoal, and sulphur', explanation: 'Mixing saltpetre, charcoal, and sulphur produced gunpowder.' },
      { stage: 3, q: 'Why were fifteenth-century bombards like Mons Meg mainly kept for sieges?', options: ['They weighed tonnes and crawled on slow ox carts', 'Royal laws forbade firing cannon in fields', 'Gunpowder only ignited inside stone towers', 'Shot dissolved if exposed to rain'], a: 'They weighed tonnes and crawled on slow ox carts', explanation: 'Giant siege bombards were too heavy and slow-reloading for fast open-field battles.' },
      { stage: 3, q: 'What impact did improved siege cannon have on medieval stone castles after 1440?', options: ['Tall thin curtain walls could be battered down in days', 'Castles grew taller and more slender', 'Sieges lengthened from weeks to decades', 'Moat bridges became illegal'], a: 'Tall thin curtain walls could be battered down in days', explanation: 'Heavy stone shot smashed vertical curtain walls rapidly.' },
      { stage: 3, q: 'What common danger threatened gunners firing early fourteenth-century forged cannon?', options: ['Iron hoops could burst and kill the crew', 'Barrels melted into bronze pools', 'Arrows ignited powder barrels instantly', 'Cannon rolled backwards up cliffs'], a: 'Iron hoops could burst and kill the crew', explanation: 'Early cast-and-stave cannon frequently exploded under pressure.' },
      { stage: 4, q: 'How did English tactical commanders adapt knights after defeats like Bannockburn (1314)?', options: ['They ordered knights to dismount and fight on foot beside archers', 'They doubled the weight of jousting lances', 'They replaced all foot soldiers with foreign horsemen', 'They stopped wearing metal helmets'], a: 'They ordered knights to dismount and fight on foot beside archers', explanation: 'Fighting on foot between archer flanks steadied infantry and saved costly horses.' },
      { stage: 4, q: 'Why did warhorse losses hurt medieval barons so badly?', options: ['Trained destriers cost years of peasant rent to replace', 'England imported every horse from Egypt', 'Horses refused oats after battle', 'Churches banned riding after 1350'], a: 'Trained destriers cost years of peasant rent to replace', explanation: 'Heavy warhorses were hugely expensive status assets.' },
      { stage: 4, q: 'How did body armour evolve partly in response to longbows and crossbows?', options: ['Full articulated steel plate replaced older linked chainmail', 'Leather jerkins replaced iron altogether', 'Knights discarded shields for linen tunics', 'Helmets dropped visors in favour of silk caps'], a: 'Full articulated steel plate replaced older linked chainmail', explanation: 'Solid steel plate deflected glancing bodkin arrows far better than mail alone.' },
      { stage: 4, q: 'What remained the main battlefield use of mounted horsemen by the late 1400s?', options: ['Scouting, flank raids, and pursuing broken foes', 'Charging braced pike walls head-on', 'Hauling six-tonne siege bombards', 'Drilling infantry squares with muskets'], a: 'Scouting, flank raids, and pursuing broken foes', explanation: 'Cavalry pivoted to reconnaissance, flanking, and pursuit.' },
      { stage: 5, q: 'What proportion of Henry V’s army at Agincourt (1415) consisted of foot archers?', options: ['Roughly three-quarters to four-fifths', 'Fewer than five per cent', 'Exactly half knights and half cannon', 'Only Welsh mercenaries under 100 men'], a: 'Roughly three-quarters to four-fifths', explanation: 'Archers outnumbered men-at-arms by roughly four or five to one.' },
      { stage: 5, q: 'Which feature of warfare showed the strongest CONTINUITY between 1250 and 1500?', options: ['High social rank still determined army command', 'Mounted knights remained 80% of every English host', 'Musketeers stood in three firing ranks', 'Parliament voted an annual standing army budget'], a: 'High social rank still determined army command', explanation: 'Noble rank continued to monopolise army leadership.' },
      { stage: 5, q: 'Which factor best explains why gunpowder changed sieges faster than field battles before 1500?', options: ['Slow reload speed suited static walls better than moving troops', 'Soldiers lacked flint stones for longbows', 'Archers banned handguns in guild halls', 'Sea fog dampened field cannon'], a: 'Slow reload speed suited static walls better than moving troops', explanation: 'Heavy bombards needed minutes to load and aim, ideal for stationary walls.' },
    ],
    exam_practice: {
      q3: {
        comp: 'difference',
        question: 'Explain one way in which weapons and tactics in battle were different in c1250 compared with c1500.',
        model:
          'In c1250, battles relied heavily on charging mounted knights to scatter enemy infantry, whereas by c1500 the decline of the mounted knight saw English commanders dismounting knights to fight on foot flanked by massed yew longbowmen and backed by gunpowder cannon in sieges.',
        tier_2m:
          'In 1250 soldiers mostly fought with knights on horses and swords, whereas by 1500 armies used more archers and big guns.',
      },
      q5: {
        question: '‘New weapons were the main reason why the composition of English armies changed in the years c1250–c1500.’ How far do you agree? Explain your answer.',
        stimulus: ['the longbow', 'gunpowder and cannon'],
        tier_l1:
          'I agree because the longbow could fire fast and kill horses, so knights were less useful. Cannon also broke castles down, though kings still led the armies.',
        tier_l2:
          'The longbow forced English armies to recruit thousands of archers because it fired 10–15 arrows a minute and pierced chainmail. Gunpowder and cannon changed sieges too by smashing walls. However, knights also declined because of Scottish schiltrons and high armour costs.',
        tier_l4:
          '<p>New weapons were undeniably central in reshaping army composition between 1250 and 1500, though tactical formations and the soaring cost of warhorses mattered equally.</p><p>First, the <strong>longbow</strong> transformed battlefield ratios from cavalry-led hosts into archer-heavy armies. Firing ten to fifteen bodkin arrows per minute at over two hundred yards, Welsh and English archers slaughtered horses before contact, making three-quarters of Edward III’s and Henry V’s troops foot bowmen.</p><p>Second, <strong>gunpowder and cannon</strong> shifted siege craft by ending castles’ invulnerability: forged iron bombards like Mons Meg battered thick curtain walls within days, requiring royal gunners and ox teams rather than knights alone.</p><p>However, new formations and <strong>economic cost</strong> were vital beyond the stimulus prompts. Scottish <strong>schiltrons</strong>—dense rings of twelve-foot spears at Bannockburn—halted cavalry without bows, forcing English commanders to dismount knights. Meanwhile, full steel plate and destriers grew so expensive that fewer nobles served in person, accelerating paid infantry contracts.</p><p>Overall, while schiltrons and cost pushed knights off horseback, new weapons—above all the longbow—pulled English armies toward cheap, lethal infantry massed on foot.</p>',
      },
    },
    four_corners: [
      {
        statement: 'The yew longbow did more than gunpowder cannon to change English warfare between 1250 and 1500.',
        for_arg: 'Longbows won famous victories like Falkirk, Crécy, and Agincourt and tripled the proportion of foot soldiers in every campaign.',
        against_arg: 'Heavy bombards permanently made stone castles obsolete after 1440 and launched the gunpowder revolution that would rule future centuries.',
      },
    ],
    standoff: {
      prompt: 'Was the medieval mounted knight already obsolete by 1450?',
      side_a: 'Yes — Longbows, schiltrons, and dismounted tactics broke cavalry’s battlefield monopoly.',
      side_b: 'No — Plate-armoured nobles still commanded armies, scouted, and broke routed footmen.',
    },
    concept_focus: 'Composition of the army, social command, longbow, schiltrons, gunpowder cannon & decline of the mounted knight',
  },
  {
    id: 'lesson_1_2',
    num: '02',
    ktNum: 1,
    prefix: 'KT 1.2',
    thematic_strand: 'Recruitment & Society',
    title: 'KT 1.2: Feudal Recruitment, Training & Impact on Civilians, c1250–c1500',
    enquiry: 'How were medieval armies recruited and trained, and why did campaigns bring heavy burdens to civilians?',
    datesBadge: 'c1250–c1500',
    topicLabel: 'Era 1 (c1250–c1500): Medieval Warfare and English Society',
    specification_anchor:
      'KT1.2 The experience of war: recruitment and training of combatants in the medieval feudal army; impact of war on civilians (including feudal duties and army plunder on civilian lives).',
    learning_objective:
      'Explain how feudal recruitment evolved toward paid indentures and Sunday archery laws, and assess how taxes, purveyance, and army plunder harmed ordinary civilians.',
    banner_image: '/images/warfare_british_society/l02_banner_medieval_siege_town.jpg',
    banner_caption:
      'Rochester Castle stone keep, whose sieges and garrison demands forced surrounding Kent towns and villages to supply carts, timber, and grain (Public Domain).',
    bridges: ['Feudal 40 Days', 'Paid Indentures', 'Statute of Winchester', 'Purveyance & Tax', 'Chevauchée Plunder'],
    stages: [
      {
        stage: 1,
        date: '1250–1320',
        title: 'Recruitment in the Medieval Feudal Army',
        tag: '📜 FEUDAL SUMMONS',
        actor: 'Tenants-in-Chief, Scutage Payers & Arrayed Peasants',
        trigger: 'Forty-Day Service Limits, failing to sustain long Scottish and French wars.',
        desc: 'medieval feudal army • recruitment • feudal duties • scutage',
        connective: 'Left kings short of reliable troops once distant wars stretched far beyond six weeks.',
        question: 'How did the medieval feudal army recruit soldiers, and what were its limits?',
        level_4:
          'Knights owed forty days of unpaid service via feudal duties or paid scutage shield-money, while Commissioners of Array picked reluctant peasants who often deserted early.',
        image: '/images/warfare_british_society/l02_cameo_homage_feudal.jpg',
        image_alt: 'Medieval manuscript showing a vassal kneeling in feudal homage before his monarch',
        caption:
          'Medieval illumination showing feudal homage: barons pledged personal loyalty and knights’ service in return for royal estates (British Library, Public Domain).',
        vss_stat: '40 Days Free Service • Then Paid Wages Needed',
        vss_html:
          'Under <strong>feudal duties</strong>, barons owed 40 days’ service in the <strong>medieval feudal army</strong>, while shire Commissioners of Array drafted poorer footmen.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> In 1250, raising a <strong>medieval feudal army</strong> rested on land duties. Under strict <strong>feudal duties</strong>, barons owed forty-day service limits with their knights each year. Meanwhile, Commissioners of Array under the Assize of Arms drafted villagers matched to property wealth.',
          '<span class="para-ref">[1.2]</span> In reality, feudal summonses left kings short of reliable troops once distant wars in Scotland and France stretched far beyond six weeks. Knights’ 40 days expired mid-campaign and desertion was rife. Barons paid scutage tax while reluctant peasants bribed arrayers or slipped home.',
        ],
      },
      {
        stage: 2,
        date: '1330–1450',
        title: 'From Feudal Levy to Paid Indenture & Militia',
        tag: '💰 CONTRACT SOLDIERS',
        actor: 'Paid Men-at-Arms, Captains & Yeoman Archers',
        trigger: 'Hundred Years’ War Indentures, hiring professional soldiers on written wages.',
        desc: 'recruitment • indentures • King’s wages • Hundred Years War',
        connective: 'Replaced reluctant forty-day amateurs with paid veteran retinues serving for full campaign seasons.',
        question: 'Why did paid contracts replace feudal recruitment after 1327?',
        level_4:
          'Using scutage cash and parliament taxes, kings signed written indentures paying captains and archers steady daily wages so armies stayed disciplined abroad all year.',
        image: '/images/warfare_british_society/l02_b1_archery_butts_luttrell.jpg',
        image_alt: 'Luttrell Psalter illumination showing medieval English peasants ploughing strips of farmland with oxen',
        caption:
          'Luttrell Psalter scene of English rural life: peasant farming wealth funded royal war taxes and supplied local arrays (Public Domain).',
        vss_stat: '6d a Day for an Archer • 2s a Day for a Knight',
        vss_html:
          'By the 1340s, Edward III swapped reluctant feudal musters for paid <strong>recruitment</strong> contracts called <strong>indentures</strong>, paying archers 6d a day.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Faced with French wars, traditional feudal summonses largely died out after 1327 in favour of paid contract armies. Royal clerks signed formal written indentures with noble captains promising fixed numbers of mounted archers and men-at-arms.',
          '<span class="para-ref">[2.2]</span> Regular pay transformed <strong>recruitment</strong> and loyalty. Archers earned 6 pence a day—double a carpenter’s wage—and men served as seasoned retinues for months with a share of ransoms. Paid contract armies stayed tougher and better disciplined than short-term feudal levies.',
        ],
      },
      {
        stage: 3,
        date: '1285–1500',
        title: 'Training Combatants Without Formal Boot Camps',
        tag: '🎯 SUNDAY ARCHERY LAW',
        actor: 'Parish Constables, Boy Archers & Noble Squires',
        trigger: 'Statute of Winchester (1285) & 1363 Archery Order, banning other pastimes.',
        desc: 'training of combatants • Statute of Winchester • Sunday butts • tournaments',
        connective: 'Turned village greens and noble jousting yards into lifelong informal military classrooms.',
        question: 'How were medieval knights and village archers trained without a standing army?',
        level_4:
          'No formal army training camps existed: knights trained at jousts and hunting, while Edward III ordered every village man to practise at Sunday archery butts and banned football.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'No Barracks, Constant Practice',
          title: 'Two Paths of Medieval Military Training',
          default_index: 0,
          caption: 'Explore how noble youths and parish villagers trained separately before assembling into an army.',
          so_what: 'Skill came from lifelong legal habits and noble sport rather than standardised infantry drill once war broke out.',
          steps: [
            {
              tab_label: '1. Noble Squires',
              date: 'Ages 7–21',
              badge: 'Joust & Hunt',
              color: '#b91c1c',
              title: 'Pages, Squires & Mock Tournament Combat',
              prose: 'From age seven, noble boys rode ponies, lifted wooden swords, hunted stags to learn terrain reading, and fought dangerous mock melees in tournaments before earning knighthood at twenty-one.',
            },
            {
              tab_label: '2. Village Butts',
              date: '1285 & 1363',
              badge: 'Statutory Practice',
              color: '#047857',
              title: 'Sunday Shooting After Church Service',
              prose: 'Edward I’s 1285 Statute of Winchester ordered men aged 15–60 to keep weapons; Edward III’s 1363 edict outlawed football and cockfighting so men shot at village butts every Sunday.',
            },
            {
              tab_label: '3. Missing Drill',
              date: 'Battlefield Gap',
              badge: 'Poor Unit Drill',
              color: '#b45309',
              title: 'Strong Individual Skill, Weak Regiment Drill',
              prose: 'Men arrived expert with their personal weapon yet untrained in marching smoothly together, forcing commanders to arrange static defensive lines rather than complex manoeuvres.',
            },
          ],
        },
        vss_stat: '1363 Law: Banned Football • Compulsory Longbow Practice',
        vss_html:
          'Medieval <strong>training of combatants</strong> skipped formal barracks: nobles trained at tournaments while Edward III’s 1363 decree enforced Sunday village archery practice.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> England had no barracks or drill sergeants between 1250 and 1500, so <strong>training of combatants</strong> took place in peacetime daily life. Noble sons entered great households at seven, serving as pages before training as squires. Riding in full armour, tilting at targets, and fighting dangerous mock battles called tournaments hardened knights for real spear charges.',
          '<span class="para-ref">[3.2]</span> However, medieval village armies still lacked formal group drill moving cleanly together as large units. To build individual skill, laws starting with the 1285 Statute of Winchester required men aged fifteen to sixty to own weapons. In 1363, Edward III banned football, bowls, and handball so healthy men spent Sunday afternoons practising at parish archery butts.',
        ],
      },
      {
        stage: 4,
        date: '1290–1480',
        title: 'Purveyance, Taxation & Army Plunder on Civilians',
        tag: '🔥 CIVILIAN COST OF WAR',
        actor: 'Peasant Villagers, Border Towns & Merchant Crews',
        trigger: 'Purveyance Seizures & Chevauchée Raids, ruining crops and coastal towns.',
        desc: 'impact of war on civilians • feudal duties • purveyance • army plunder',
        connective: 'Turned ordinary villages and French or Scottish borders into burnt supply zones even far from battles.',
        question: 'How did purveyance, taxes, and army plunder hurt medieval civilians?',
        level_4:
          'Royal officials seized carts and crops under purveyance, Parliament levied heavy wool and poll taxes, and marching forces burned crops and looted towns through deliberate army plunder.',
        image: '/images/warfare_british_society/l02_b3_chevauchee_plunder.jpg',
        image_alt: 'Medieval chronicle illumination showing armed soldiers clashing in narrow street around a stone fortress',
        caption:
          'Illumination from Matthew Paris showing armed clashes spilling directly through medieval town streets and homes (Public Domain).',
        vss_stat: '1381 Peasants’ Revolt Triggered by War Poll Tax',
        vss_html:
          'Heavy taxes, forced <strong>purveyance</strong> of grain and carts, and vicious <strong>army plunder</strong> crushed ordinary villagers at home and across war zones.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Even civilians far from battle suffered heavy burdens from war taxes and compulsory purveyance. Parliament voted flat poll taxes—triggering the 1381 Peasants’ Revolt. Worse still, royal purveyors used compulsory purchase or seizure to take villagers’ carts, grain, and livestock at low fixed prices.',
          '<span class="para-ref">[4.2]</span> Where armies marched, <strong>army plunder</strong> brought direct terror. English knights launched chevauchée raids in France to plunder, burn farms, and wreck the French king’s tax base. In return, Scottish raids hit northern villages and French ships burned south-coast ports like Southampton.',
        ],
      },
      {
        stage: 5,
        date: '1250–1500',
        title: 'Opportunities, Losses & Civic Defence',
        tag: '🏰 PROFIT & SUFFERING',
        actor: 'Border Townspeople, Armourers & Sailors',
        trigger: 'Town Walls & Royal Orders, mixing local peril with war trade.',
        desc: 'walled towns • ransom • war profits • civilian hardship',
        connective: 'Forced townsfolk into nightly watch duties while enriching blacksmiths, weavers, and ransom captains.',
        question: 'Did every medieval civilian lose out from warfare between 1250 and 1500?',
        level_4:
          'While border villagers lost livestock and coastal towns were raided, armourers, bowyers, merchant shippers, and lucky soldiers profited from royal orders and ransoms.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Uneven Civilian Impact',
          title: 'Winners and Losers of Medieval War on the Home Front',
          default_index: 0,
          caption: 'Balance the brutal destruction felt by peasants against the booming war trades in English workshops.',
          so_what: 'Medieval war hit the poorest farmers and exposed border villages hardest, while arming urban craftsmen and lucky captors.',
          steps: [
            {
              tab_label: '1. Hard Hit',
              date: 'Tax & Plunder',
              badge: 'Severe Burden',
              color: '#b91c1c',
              title: 'Farmers, Border Shires & South Coast Ports',
              prose: 'Small farmers lost plough horses to purveyance, paid harsh poll taxes, and saw Scottish or French raiders torch unfortified coastal suburbs like Southampton in 1338.',
            },
            {
              tab_label: '2. Civic Watch',
              date: '1285 Walls',
              badge: 'Town Fortification',
              color: '#b45309',
              title: 'Murage Taxes & Nightly Watch Shifts',
              prose: 'Towns collected murage tolls to maintain tall stone walls—like Edward I’s ring at Caernarfon—while citizens took turns patrolling gates from dusk to dawn.',
            },
            {
              tab_label: '3. War Trade',
              date: 'Booming Guilds',
              badge: 'Selective Gain',
              color: '#047857',
              title: 'Bowyers, Fletchers & Ransom Gold',
              prose: 'London arrow-makers, woollen uniform weavers, and shipowners earned steady royal contracts, while captured French nobles paid huge ransoms that funded grand English manor houses.',
            },
          ],
        },
        vss_img: '/images/warfare_british_society/l02_src_a_caernarfon_walls.jpg',
        vss_stat: '1338–1450 French Coastal Raids • Urban Watch Duties',
        vss_html:
          'Overall, the <strong>impact of war on civilians</strong> combined heavy <strong>feudal duties</strong>, taxation, and <strong>army plunder</strong> with watch service and profits for gunsmiths and bowyers.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Between 1250 and 1500, not every civilian stood on the losing side. Guilds of bowyers, fletchers, armourers, and merchant mariners profited from royal war contracts. Towns collected a local market toll called murage spent repairing defensive stone walls, while captured foreign lords’ ransom money built grand castles and manor halls.',
          '<span class="para-ref">[5.2]</span> Overall, however, peasants suffered most from taxes, purveyance, and enemy border or coastal raids. Coastal families watched for French ships while northern parishes guarded livestock inside fortified church towers. Ordinary villagers carried medieval warfare’s heaviest burden.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Source A: Medieval Walled Defences of Caernarfon (c1283–1330)',
        type: 'visual',
        image: '/images/warfare_british_society/l02_src_a_caernarfon_walls.jpg',
        image_alt: 'Massive polygonal stone towers and town walls of Caernarfon Castle overlooking the Menai Strait in North Wales',
        caption: 'Caernarfon Castle and town circuit walls, built by Edward I to shelter garrisons and fortified civilian burghers against local revolts (CC BY 4.0).',
        provenance: 'Contemporary stone castle and town circuit fortifications constructed in Gwynedd between 1283 and 1330 under Edward I and Edward II.',
        question_badge: 'Site Provenance',
        question: 'What can Source A tell historians about how medieval kings controlled conquered towns and protected loyal civilians?',
        model_answer:
          'Source A shows that English kings spent vast sums enclosing towns in thick polygonal stone walls linked directly to royal castles so loyal merchants and garrisons could hold out against local uprisings.',
        context: 'Town walls also obliged citizens to serve in nightly gate watches and pay murage taxes on market carts.',
        discussion_prompt: 'Why would living inside town walls like Caernarfon feel very different depending on whether you were a Welsh villager or an English settler?',
      },
      {
        letter: 'B',
        title: 'Source B: King Edward III Orders Compulsory Sunday Archery (1363)',
        type: 'text',
        quote:
          'Every able-bodied man on feast days shall use in his games bows and arrows, and cease all throwing of stones, handball, football, and cockfighting, under pain of imprisonment.',
        provenance: 'Royal Proclamation of Edward III to County Sheriffs, 1 June 1363 (Rymer’s Foedera), Public Domain.',
        question_badge: 'Source Inference',
        question: 'What does Source B reveal about how the Crown solved the problem of training combatants without a permanent army?',
        model_answer:
          'Source B reveals that without peacetime barracks, the king used royal law to ban popular sports like football so ordinary villagers trained with bows voluntarily every Sunday.',
        context: 'Repeat proclamations by Richard II and Henry V show villagers often preferred football and needed legal pressure to keep practising.',
        discussion_prompt: 'Why did Edward III have to pass this law repeatedly if English peasants truly loved shooting bows?',
      },
      {
        letter: 'C',
        title: 'Source C: Northern English Villagers Petition Against Purveyance (1339)',
        type: 'text',
        quote:
          'The King’s takers seize our corn, oxen, and carts for the Scottish war, giving us little wooden tallies worth nothing at the market, so our ploughs stand idle in the mud.',
        provenance: 'Parliamentary Petition from Yorkshire Freeholders to Edward III, c1339 (The National Archives, SC 8), Public Domain.',
        question_badge: 'Community Voice',
        question: 'How does Source C highlight the hidden impact of purveyance on ordinary rural civilians?',
        model_answer:
          'Source C shows that even without enemy raids, royal purveyance impoverished English farmers by stripping them of plough oxen and seed corn in return for worthless paper tallies.',
        context: 'Parliament repeatedly tried to limit corrupt purveyors who kept the best livestock for themselves.',
        discussion_prompt: 'Could farmers simply refuse royal purveyors who knocked on their barn doors with the king’s warrant?',
      },
      {
        letter: 'D',
        title: 'Source D: Medieval Horsemen & Levy Mustering for Royal Service',
        type: 'visual',
        image: '/images/warfare_british_society/l02_src_d_medieval_levy_muster.jpg',
        image_alt: 'Illuminated manuscript showing medieval knights pulling on mail hauberk over cushioned gambeson tunic before battle',
        caption: 'Matthew Paris manuscript illumination showing mounted knights equipping in mail and helmets for royal service (Public Domain).',
        provenance: 'Thirteenth-century English monastic manuscript illumination drawn by Matthew Paris at St Albans Abbey, c1250.',
        question_badge: 'Cross-Referencing',
        question: 'How does Source D show the sharp divide between wealthy knights and poor infantry during medieval recruitment?',
        model_answer:
          'Source D highlights the complex steel mail, helmet, and warhorse that wealthy knights brought personally through feudal tenure, contrasting sharply with poorly armed peasants arrayed from village parishes.',
        context: 'St Albans lay close to Watling Street, giving monks firsthand contact with passing knights and royal baggage trains.',
        discussion_prompt: 'Why were monastic illustrators so fascinated by knights’ armour while rarely drawing ordinary peasant bowmen?',
      },
      {
        letter: 'E',
        title: 'Source E: Thomas Gray’s Account of Chevauchée Plunder in France (1355)',
        type: 'text',
        quote:
          'The Prince’s men rode through Languedoc fifty leagues wide, burning every town and windmill they passed, carrying off silver cups and cattle, so the smoke blackened the afternoon sky.',
        provenance: 'Scalacronica, chronicle written c1355–63 by Northumberland knight Sir Thomas Gray while held prisoner in Edinburgh.',
        question_badge: 'Author’s Purpose',
        question: 'Why did English commanders carry out deliberate plunder raids like the one in Source E?',
        model_answer:
          'English commanders launched chevauchées to feed their own troops off enemy harvests, reward soldiers with loot, and wreck French tax revenue so the French king would be forced into battle.',
        context: 'Notice Gray described burning cities casually as normal warfare rather than a rare atrocity.',
        discussion_prompt: 'How do medieval laws of chivalry sit alongside burning civilian windmills and starving French villagers?',
      },
    ],
    vocab: [
      { term: 'Medieval feudal army', definition: 'Royal host raised primarily through land-holding duties owed by barons alongside unpaid shire infantry.' },
      { term: 'Feudal duties', definition: 'Legal obligations requiring barons and knights to give forty days of unpaid military service each year for holding land.' },
      { term: 'Scutage', definition: 'Shield-money tax paid by knights or nobles to buy themselves out of personal feudal military service.' },
      { term: 'Indentures', definition: 'Written contracts paying noble captains daily wages to provide fixed numbers of trained soldiers.' },
      { term: 'Purveyance', definition: 'The Crown’s unpopular right to buy or seize carts, horses, and food from civilians at low official prices.' },
      { term: 'Army plunder', definition: 'Looting food, silver, livestock, and ransom goods from towns and farms—used both for soldier pay and enemy ruin.' },
    ],
    vocab_cloze_text:
      'In the <strong>medieval feudal army</strong>, barons owed forty days of unpaid <strong>feudal duties</strong> or paid <strong>scutage</strong> so kings could hire troops on paid written <strong>indentures</strong>. At home, civilians suffered heavy war taxes, forced <strong>purveyance</strong> of grain and carts, and brutal <strong>army plunder</strong> across border counties and French farmlands.',
    do_now: [
      {
        q: 'Last Lesson Recall (KT 1.1): Why did a yew longbow outperform a crossbow in most medieval English battles?',
        a: 'A longbow loosed 10 to 15 arrows per minute compared to a crossbow’s 2–4 shots.',
      },
      {
        q: 'Last Lesson Recall (KT 1.1): What was a Scottish schiltron formation designed to stop?',
        a: 'Massed charging mounted knights on warhorses.',
      },
      {
        q: 'Concept Recall: Why did high social rank automatically give noble earls high army command?',
        a: 'Lords possessed wealth for horses and armour plus loyal estate tenants to lead.',
      },
    ],
    quiz: [
      { stage: 1, q: 'How many days of unpaid service did a feudal knight normally owe the English king each year?', options: ['Forty days', 'One full calendar year', 'Seven days', 'One hundred and eighty days'], a: 'Forty days', explanation: 'Standard knight-service lasted only 40 days annually.' },
      { stage: 1, q: 'What was scutage?', options: ['A tax knights paid instead of serving in person', 'A longbow string made of hemp', 'A curved battle shield used by archers', 'Free bread baked for garrison towns'], a: 'A tax knights paid instead of serving in person', explanation: 'Scutage ("shield money") let kings hire paid soldiers instead of unwilling vassals.' },
      { stage: 1, q: 'Who inspected counties to raise peasant footmen under the Assize of Arms?', options: ['Commissioners of Array', 'Bank of England clerks', 'New Model Army captains', 'Parish poor-law guardians'], a: 'Commissioners of Array', explanation: 'Commissioners of Array selected and armed shire infantry.' },
      { stage: 1, q: 'Why did the feudal summons fail badly during campaigns in France and Scotland?', options: ['Knights’ 40 days expired mid-campaign and desertion was rife', 'Knights refused to wear woollen tunics', 'Peasants demanded brass rifles', 'No horses existed north of York'], a: 'Knights’ 40 days expired mid-campaign and desertion was rife', explanation: 'Long sieges could not rely on 40-day unpaid obligations.' },
      { stage: 2, q: 'What were written military contracts between Edward III and noble captains called?', options: ['Indentures', 'Articles of War', 'Conscription warrants', 'Free quarter chits'], a: 'Indentures', explanation: 'Indentures bound captains to supply named retinues for fixed royal wages.' },
      { stage: 2, q: 'Roughly how much did a foot archer earn in Edward III’s paid French armies?', options: ['6 pence a day', '2 pounds a day', 'Nothing except stolen oats', '1 penny per week'], a: '6 pence a day', explanation: 'Archers received 6d per day, far above normal farm wages.' },
      { stage: 2, q: 'Why did paid contracts improve soldier loyalty and battle stamina?', options: ['Men served as seasoned retinues for months with share of ransoms', 'Soldiers were elected by village councils', 'No horses were brought abroad', 'Kings banned armour in camp'], a: 'Men served as seasoned retinues for months with share of ransoms', explanation: 'Steadier pay and shared campaign winters built cohesive veteran units.' },
      { stage: 2, q: 'What happened to feudal summonses after 1327 in major foreign wars?', options: ['They largely died out in favour of paid contract armies', 'They expanded to ninety free days', 'Only knights under age eighteen served', 'All archers became noble barons'], a: 'They largely died out in favour of paid contract armies', explanation: 'Indentured contract armies replaced traditional unpaid feudal musters.' },
      { stage: 3, q: 'Which 1285 law required every English freeman aged 15–60 to own weapons matched to wealth?', options: ['Statute of Winchester', 'Magna Carta', 'Bill of Rights', 'Self-Denying Ordinance'], a: 'Statute of Winchester', explanation: 'The Statute of Winchester set statutory home weapons readiness.' },
      { stage: 3, q: 'Why did Edward III ban football and handball in his 1363 royal proclamation?', options: ['So healthy men spent Sunday afternoons practising at archery butts', 'To save leather for military boots', 'Because knights broke horses on village greens', 'To stop riots inside walled towns'], a: 'So healthy men spent Sunday afternoons practising at archery butts', explanation: 'Compulsory Sunday archery built a deep national pool of longbowmen.' },
      { stage: 3, q: 'How did young medieval nobles train for battle from childhood?', options: ['Serving as pages and squires, hunting, and fighting in tournaments', 'Attending Sandhurst Military College', 'Drilling muskets in London parks', 'Reading printed army handbooks'], a: 'Serving as pages and squires, hunting, and fighting in tournaments', explanation: 'Tournaments and hunting taught riding, stamina, and melee weapons.' },
      { stage: 3, q: 'What vital part of training did medieval village armies still lack on arrival?', options: ['Formal group drill moving cleanly together as large units', 'Physical strength to pull bowstrings', 'Knowledge of local horses', 'Ability to carry food packs'], a: 'Formal group drill moving cleanly together as large units', explanation: 'Men lacked synchronised collective drill.' },
      { stage: 4, q: 'What was royal purveyance during medieval campaigns?', options: ['Compulsory crown purchase or seizure of villagers’ carts, grain, and livestock', 'Voluntary charity from monasteries', 'Giving enemy towns free grain', 'Paying double wages to boatbuilders'], a: 'Compulsory crown purchase or seizure of villagers’ carts, grain, and livestock', explanation: 'Purveyors commandeered local transport and crops below market prices.' },
      { stage: 4, q: 'Which major 1381 rebellion was ignited directly by harsh royal war taxation?', options: ['The Peasants’ Revolt', 'The Pilgrimage of Grace', 'The Clubmen Rising', 'The Putney Debates'], a: 'The Peasants’ Revolt', explanation: 'Unpopular poll taxes paying for the French war sparked the 1381 revolt.' },
      { stage: 4, q: 'What was the deliberate purpose of an English chevauchée raid in France?', options: ['To plunder, burn farms, and wreck the French king’s tax base', 'To escort French pilgrims safely to Paris', 'To test bronze field artillery', 'To train Scottish pikemen'], a: 'To plunder, burn farms, and wreck the French king’s tax base', explanation: 'Chevauchées fed English troops while economically crippling French regions.' },
      { stage: 4, q: 'How did French and Scottish enemies strike back at English civilians?', options: ['Scottish raids hit northern villages and French ships burned south-coast ports', 'Russian fleets bombarded London docks', 'Irish armies dug trenches around York', 'German bombers hit Southampton'], a: 'Scottish raids hit northern villages and French ships burned south-coast ports', explanation: 'Scottish border raids and French raids on ports like Southampton terrorised civilians.' },
      { stage: 5, q: 'What was "murage" in medieval English towns?', options: ['A local market toll spent repairing defensive town stone walls', 'Money paid to knights for riding away', 'Ransom demanded for wooden huts', 'Free firewood given to archers'], a: 'A local market toll spent repairing defensive town stone walls', explanation: 'Towns collected murage tolls to maintain their stone fortifications.' },
      { stage: 5, q: 'Which medieval English tradesmen stood to profit during major war preparations?', options: ['Bowyers, fletchers, armourers, and merchant mariners', 'Ploughmen paying poll taxes', 'French vineyard keepers', 'Border sheep herders in Cumberland'], a: 'Bowyers, fletchers, armourers, and merchant mariners', explanation: 'Weapon makers and shipping contractors received large crown orders.' },
      { stage: 5, q: 'How did noble ransoms affect medieval English architecture?', options: ['Captured foreign lords’ ransom money built grand castles and manor halls', 'Kings demolished all stone castles', 'Parliament banned stone houses', 'Villagers built brick Anderson shelters'], a: 'Captured foreign lords’ ransom money built grand castles and manor halls', explanation: 'Ransom windfalls enriched captains who built lavish estates at home.' },
      { stage: 5, q: 'Overall, which group experienced the harshest balance of suffering in medieval warfare?', options: ['Peasants facing taxes, purveyance, and enemy border or coastal raids', 'Noble earls earning high ransom windfalls', 'Royal arrow smiths in London', 'Wealthy Flemish wool merchants'], a: 'Peasants facing taxes, purveyance, and enemy border or coastal raids', explanation: 'Ordinary villagers bore heavy purveyance, taxation, and physical plunder.' },
    ],
    exam_practice: {
      q3: {
        comp: 'similarity',
        question: 'Explain one way in which the training of ordinary combatants in c1350 was similar to civilian militia readiness in c1500.',
        model:
          'Throughout c1350–c1500 there were still no formal state army barracks, so kings relied on local statutory laws—such as the 1285 Statute of Winchester and 1363 Sunday archery decrees—to force able-bodied parishioners to practise shooting with their own equipment.',
        tier_2m:
          'Both periods forced men in villages to train with bows on weekends instead of going to permanent army barracks.',
      },
      q4: {
        question: 'Explain why medieval recruitment shifted away from the feudal army after 1300.',
        stimulus: ['forty-day service limits', 'paid indentures'],
        tier_l1:
          'Feudal recruitment changed because knights only had to fight for forty days and often did not want to stay longer, while paid indentures kept soldiers fighting.',
        tier_l2:
          'The forty-day service limit meant knights could leave campaigns in France or Scotland before castles fell. Using paid indentures solved this by paying captains and archers steady daily wages so armies stayed intact.',
        tier_l4:
          '<p>English kings abandoned traditional feudal summonses after 1300 because short unpaid service could not sustain distant wars, while money taxes let the Crown hire cohesive paid armies.</p><p>First, strict <strong>forty-day service limits</strong> made the feudal host unreliable in Scotland and France. Nobles could legally go home after six weeks, stranding long sieges and prompting knights to pay scutage rather than serve in person.</p><p>Second, written <strong>paid indentures</strong> transformed commitment and skill. Paying archers 6 pence a day and sharing ransoms drew tough volunteers who stayed abroad for full seasons under trusted noble captains.</p><p>Finally, from own knowledge, the changing <strong>composition of armies</strong> after Falkirk and Bannockburn demanded thousands more trained longbowmen than baronial knight service supplied. Paid shire arrays and indentures raised massive yeoman archer forces supported by Parliamentary wool taxes.</p>',
      },
    },
    four_corners: [
      {
        statement: 'Ordinary English peasants suffered more from their own king’s purveyors and tax collectors than from enemy raids.',
        for_arg: 'Taxes like the 1381 poll tax and unpaid purveyance of oxen and corn squeezed every county across England year after year.',
        against_arg: 'In Northumberland border parishes and south-coast ports like Southampton, brutal enemy burning and slaughter ruined whole communities overnight.',
      },
    ],
    standoff: {
      prompt: 'Was paid indenture recruitment always better for England than the feudal levy?',
      side_a: 'Yes — Daily wages kept skilled archers fighting coherently for entire campaigns.',
      side_b: 'No — Paying vast wages required crushing taxes that provoked the 1381 Peasants’ Revolt.',
    },
    concept_focus: 'Feudal recruitment, 40-day limit, indentures, Sunday archery training, purveyance & chevauchée plunder',
  },
  {
    id: 'lesson_1_3',
    num: '03',
    ktNum: 1,
    prefix: 'KT 1.3',
    thematic_strand: 'Battlefield Case Study',
    title: 'KT 1.3: Case Study — The Battle of Falkirk (22 July 1298)',
    enquiry: 'Why did Edward I’s English army defeat William Wallace at Falkirk in 1298?',
    datesBadge: '22 July 1298',
    topicLabel: 'Era 1 (c1250–c1500): Medieval Warfare and English Society',
    specification_anchor:
      'KT1.3 Case study: The Battle of Falkirk (1298): reasons for its outcome; the roles of William Wallace and Edward I.',
    learning_objective:
      'Analyse the troop deployments, weapons, terrain, and leadership decisions of William Wallace and Edward I to explain why England won at Falkirk (1298).',
    banner_image: '/images/warfare_british_society/l03_banner_falkirk_campaign.jpg',
    banner_caption:
      'Nineteenth-century historical artwork showing the Bishop of Durham’s cavalry contingent during Edward I’s assault at the Battle of Falkirk, 22 July 1298 (Public Domain).',
    bridges: ['Road to Falkirk', 'Wallace’s Schiltrons', 'Cavalry Repulsed', 'Edward’s Longbows', 'Leadership Verdict'],
    stages: [
      {
        stage: 1,
        date: '1297–July 1298',
        title: 'Road to Falkirk & Opposing Forces',
        tag: '🏴󠁧󠁢󠁳󠁣󠁴󠁿 INVASION OF SCOTLAND',
        actor: 'King Edward I & Guardian William Wallace',
        trigger: 'Stirling Bridge (1297), forcing Edward I north with roughly 15,000 soldiers.',
        desc: 'Battle of Falkirk (1298) • Edward I • William Wallace • force sizes',
        connective: 'Put Wallace on the defensive on a Scottish hillside facing an English host twice his size.',
        question: 'Why did Edward I and William Wallace meet at Falkirk in July 1298?',
        level_4:
          'After Wallace beat the English at Stirling Bridge (1297), Edward I marched north with ~12,500 infantry and ~2,500 cavalry, cornering Wallace’s smaller ~6,000-man army near Falkirk.',
        image: '/images/warfare_british_society/l03_b1_stirling_bridge.jpg',
        image_alt: 'Stone medieval-style arches of Old Stirling Bridge spanning the River Forth in Scotland',
        caption:
          'Old Stirling Bridge across the River Forth, near where William Wallace’s spearmen shattered an English vanguard in September 1297 (CC BY-SA 3.0).',
        vss_stat: '15,000 English vs ~6,000 Scots • 22 July 1298',
        vss_html:
          'Reeling from Stirling Bridge (1297), <strong>Edward I</strong> led ~15,000 troops into Scotland, cornering <strong>William Wallace</strong>’s ~6,000 soldiers at the <strong>Battle of Falkirk (1298)</strong>.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> In September 1297, Scottish leader <strong>William Wallace</strong> stunned England by crushing an English force crossing narrow Stirling Bridge. Furious, King <strong>Edward I</strong> marched north the following summer determined to crush Scottish resistance. Wallace wisely burned crops ahead of the invaders, hoping hunger and muddy weather would drive Edward’s massive host home unfed.',
          '<span class="para-ref">[1.2]</span> Betrayed when two Scottish nobles tipped off his scouts, Wallace stood and fought at the <strong>Battle of Falkirk (1298)</strong> on 22 July. On paper, the odds looked brutal: Edward led around 15,000 troops, including 12,500 infantry with Welsh longbows and 2,500 cavalry. Wallace fielded barely 6,000 Scots, mostly foot spearmen and scarcely five hundred horse.',
        ],
      },
      {
        stage: 2,
        date: 'Morning, 22 July 1298',
        title: 'Wallace’s Terrain & Defensive Schiltrons',
        tag: '🛡️ RIDGE & BOG PROTECTION',
        actor: 'Scottish Pikemen & Light Archers',
        trigger: 'Four Dense Schiltron Rings, shielded behind wet marshland.',
        desc: 'schiltrons • terrain • stakes • Scottish defence',
        connective: 'Turned Wallace’s outnumbered footmen into bristling twelve-foot spear fortresses across the slope.',
        question: 'How did William Wallace deploy his smaller Scottish army to survive?',
        level_4:
          'Wallace lined up uphill behind a boggy stream and packed his footmen into four dense twelve-foot spear schiltrons linked by stakes and short-bow archers.',
        image: '/images/warfare_british_society/l03_cameo_edward_i.jpg',
        image_alt: 'Early fourteenth-century illuminated initial medallion showing King Edward I seated holding his upright sword',
        caption:
          'Early fourteenth-century manuscript medallion of King Edward I holding his sword, famed for organising disciplined Welsh archer armies (Public Domain).',
        vss_stat: '4 Dense Schiltrons • 12-Foot Ash Spears',
        vss_html:
          'Facing superior numbers, <strong>William Wallace</strong> placed four dense spear <strong>schiltrons</strong> uphill behind wet marshland to foil heavy English cavalry.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Knowing his horsemen could never match Edward’s chivalry, <strong>William Wallace</strong> chose defensive ground brilliantly. He arrayed his army along a rising hillside near Falkirk Wood, placing a treacherous boggy stream directly across the English front. Horses galloping blindly down and up that marsh risked sinking belly-deep under arrow fire.',
          '<span class="para-ref">[2.2]</span> To shield his infantry, Wallace packed his 6,000 spearmen into four tight circular <strong>schiltrons</strong> with wooden stakes and ropes to brace the front edge against plunging horses. Lightly armoured Scottish bowmen from Ettrick Forest filled the gaps between rings, while Wallace’s few Scottish knights waited behind the ridge.',
        ],
      },
      {
        stage: 3,
        date: 'Midday, 22 July 1298',
        title: 'Impatient English Cavalry & Scottish Desertion',
        tag: '🐎 CAVALRY CHARGES BROKEN',
        actor: 'Rival English Nobles & Fleeing Scottish Horse',
        trigger: 'Divided Cavalry Wings, charging rashly around the bog without orders.',
        desc: 'cavalry failure • Scottish knights flee • Edward I leadership',
        connective: 'Cleared Scotland’s minor horsemen and archers yet bounced harmlessly off intact schiltrons.',
        question: 'What happened during the opening English cavalry attacks at Falkirk?',
        level_4:
          'Impatient English knights ignored Edward’s wait orders, circled the marsh, routed Wallace’s tiny cavalry and archers, yet failed completely to pierce the dense schiltrons.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Four-Phase Battle Sequence',
          title: 'How Falkirk Unfolded Step by Step (22 July 1298)',
          default_index: 0,
          caption: 'Step through the exact chain of battle moves showing why knights failed before longbows broke the stalemate.',
          so_what: 'Falkirk exposed both the limits of impulsive medieval knights and the devastating power of combined infantry, archers, and cavalry.',
          steps: [
            {
              tab_label: '1. Bog & Charge',
              date: 'Morning Clash',
              badge: 'Cavalry Split',
              color: '#b45309',
              title: 'Proud English Earls Skirt the Marsh',
              prose: 'Seeing the boggy ground, Edward wanted men fed first, yet proud earls shouted for battle. Two cavalry wings detoured round either flank, scattering the outmatched Scottish horsemen immediately.',
            },
            {
              tab_label: '2. Schiltrons Hold',
              date: 'Braced Pikes',
              badge: 'Wall Intact',
              color: '#1d4ed8',
              title: 'Knights Bounce Off Twelve-Foot Spears',
              prose: 'Although Wallace’s noble cavalry fled without fighting, his disciplined peasant schiltrons stood firm like timber castles, impaling rash knights and forcing cavalry back.',
            },
            {
              tab_label: '3. Arrow Rain',
              date: 'Decisive Shift',
              badge: 'Edward I Orders',
              color: '#b91c1c',
              title: 'Welsh Longbowmen Tear Open the Rings',
              prose: 'Edward I finally imposed order, pulling battered knights clear and rushing Welsh archers forward. With Scottish archers already dead and schiltrons frozen in place, point-blank arrow storms butchered the crowded rings.',
            },
            {
              tab_label: '4. Cavalry Rout',
              date: 'Victory Complete',
              badge: 'Scottish Retreat',
              color: '#047857',
              title: 'Horsemen Pour Through Broken Gaps',
              prose: 'Once dense rows thinned under arrows and stones, English knights charged straight into the widening gaps, killing thousands as Wallace escaped into Falkirk Wood.',
            },
          ],
        },
        vss_stat: 'Zero Protection Against Unanswered Arrows',
        vss_html:
          'Impatient English nobles bypassed the bog and scattered Scottish horsemen, yet repeated cavalry charges failed to break <strong>Wallace’s schiltrons</strong>.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Before combat opened at Falkirk, King Edward wanted his men fed, yet rival earls feared cowardice and raced to gain glory first. Charging round both sides of the swamp, English knights immediately struck Scotland’s small noble cavalry. Jealous of Wallace, those Scottish riders fled the battlefield without charging to support the schiltrons.',
          '<span class="para-ref">[3.2]</span> English horsemen quickly cut down the unarmoured Scottish archers standing between the rings. Yet when proud knights charged the braced <strong>schiltrons</strong> head-on, horses refused the twelve-foot spear walls and the charge stalled. Cavalry alone could not break steady foot spearmen.',
        ],
      },
      {
        stage: 4,
        date: 'Afternoon, 22 July 1298',
        title: 'Edward I Commands Combined Longbows & Cavalry',
        tag: '🏹 LONGBOWS SHATTER SCHILTRONS',
        actor: 'Edward I & Veteran Welsh Longbowmen',
        trigger: 'Coordinated Archer Fire, pounding static Scottish spear rings at close range.',
        desc: 'Edward I tactics • longbow • combined arms • decisive outcome',
        connective: 'Tore bloody holes through Wallace’s motionless circles so knights could ride them down.',
        question: 'How did Edward I finally break the Scottish schiltrons?',
        level_4:
          'Edward I ordered his battered knights back, advanced his longbowmen and crossbowmen to shoot into the trapped static schiltrons, and then sent cavalry into the broken gaps.',
        image: '/images/warfare_british_society/l03_b3_edward_campaign_roll.jpg',
        image_alt: 'Illuminated manuscript showing King Edward I of England paying formal homage with royal court nobles',
        caption:
          'Medieval illumination of King Edward I, whose disciplined deployment of archers alongside cavalry secured victory at Falkirk (Public Domain).',
        vss_stat: 'Combined Arms: Archers Softened -> Cavalry Broke',
        vss_html:
          'Reasserting grip over his nobles, <strong>Edward I</strong> pulled knights back, ordered devastating <strong>longbow</strong> volleys into the static rings, and finished the rout with horse.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> At this stalemate, <strong>Edward I</strong> showed why he ranked among England’s ablest war kings. He pulled cavalry clear and brought up skilled Welsh longbows from conquered Wales (Gwent and Glamorgan) to thin the rings. Because the Scots lacked bowmen, arrows ripped cleanly into crowded formations.',
          '<span class="para-ref">[4.2]</span> Because a <strong>schiltron</strong> stood shoulder-to-shoulder, pikemen dare not move: breaking the tight circle would let waiting English cavalry cut them to pieces. Once arrows tore gaps, Edward released his regrouped mounted knights into the broken ranks, shattering Scottish resistance.',
        ],
      },
      {
        stage: 5,
        date: '1298–1305',
        title: 'Outcome, Leadership Verdict & Wider Lesson',
        tag: '⚖️ REASONS FOR OUTCOME',
        actor: 'William Wallace & English Garrisons',
        trigger: 'Superior Numbers, Combined Arms & Noble Betrayal, ending Wallace’s open-field threat.',
        desc: 'reasons for outcome • Wallace resignation • Falkirk significance',
        connective: 'Revealed that combined archery and cavalry beat static spear walls whenever horsemen lost discipline.',
        question: 'Which factor mattered most in deciding the outcome of Falkirk (1298)?',
        level_4:
          'Victory resulted from Edward’s three-to-one size advantage, Scottish cavalry desertion, and his combined use of Welsh longbowmen with cavalry to smash Wallace’s static schiltrons.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Weighing the Falkirk Verdict',
          title: 'Why Did Edward I Triumph at Falkirk?',
          default_index: 0,
          caption: 'Step through the three decisive causes behind Scotland’s defeat and Wallace’s narrow escape.',
          so_what: 'Falkirk proved combined longbows and cavalry broke static spear walls once rival Scottish nobles fled.',
          steps: [
            {
              tab_label: '1. Numbers & Betrayal',
              date: 'Morning 1298',
              badge: 'Army Disadvantage',
              color: '#b91c1c',
              title: 'Three-to-One Odds & Flight of Scottish Horse',
              prose: 'Two thousand Scots fell after outnumbered schiltrons faced 15,000 English soldiers and Scottish noble horsemen fled the field, yet Wallace still handled terrain with great skill before his 1305 capture.',
            },
            {
              tab_label: '2. Combined Arms',
              date: 'Midday Breakthrough',
              badge: 'Tactical Formula',
              color: '#047857',
              title: 'Welsh Longbows Soften Rings for Knights',
              prose: 'Edward I proved that bringing up Welsh longbowmen to thin static spear rings before releasing armoured cavalry beat stationary schiltrons cleanly.',
            },
            {
              tab_label: '3. Scorched Earth',
              date: '1298–1304',
              badge: 'Supply Limit',
              color: '#1d4ed8',
              title: 'Victory Alone Did Not Conquer Scotland',
              prose: 'Even as Wallace resigned as Guardian of Scotland, his scorched-earth crop burning starved English supply trains and prevented immediate conquest.',
            },
          ],
        },
        vss_img: '/images/warfare_british_society/atlas/wb_atlas_era_1_2_medieval_early_modern.svg',
        vss_stat: '~2,000+ Scots Killed • Wallace Resigned as Guardian',
        vss_html:
          'The <strong>Battle of Falkirk (1298)</strong> saw Wallace’s bravery undone by enemy numbers, noble flight, and <strong>Edward I</strong>’s decisive combination of <strong>longbow</strong> fire and cavalry.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Over two thousand Scots died at Falkirk; Wallace escaped into the woods and resigned as Guardian of Scotland before his 1305 capture. Even so, Wallace used terrain and schiltrons brilliantly before being undone by army size and betrayal, while Wallace’s scorched-earth crop burning starved Edward’s supply trains.',
          '<span class="para-ref">[5.2]</span> Above all, the <strong>Battle of Falkirk (1298)</strong> revealed exact <strong>reasons for its outcome</strong>: superior numbers, combined arms, and noble betrayal. Scottish horsemen fled, while Edward I proved longbows softening infantry so armoured knights could break them beat static spears.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Source A: Walter of Guisborough’s Chronicle on Edward’s Strategy (c1300)',
        type: 'text',
        quote:
          'The King ordered his knights to pull back and commanded his Welsh archers and crossbowmen to shoot into the dense circles of Scots until the spears wavered; then his horsemen charged inside the broken ranks.',
        provenance: 'Chronicle of Walter of Guisborough (Yorkshire Augustinian canon), compiled around 1300 from English veterans’ accounts.',
        question_badge: 'Causal Analysis',
        question: 'How does Source A explain Edward I’s role in turning defeat or stalemate into victory at Falkirk?',
        model_answer:
          'Source A shows Edward I winning the battle by calming his impatient knights, bringing Welsh longbowmen forward to break open Wallace’s static spear circles, and only then unleashing cavalry into the gaps.',
        context: 'Guisborough praised Edward I warmly, yet his sequence matches Scottish accounts of how the schiltrons failed.',
        discussion_prompt: 'Why did Walter of Guisborough emphasise Edward’s control at midday rather than the knights’ disobedience at morning?',
      },
      {
        letter: 'B',
        title: 'Source B: Memorial Statue of Guardian William Wallace',
        type: 'visual',
        image: '/images/warfare_british_society/l03_src_b_wallace_statue.jpg',
        image_alt: 'Bronze statue of William Wallace standing with raised arm in Aberdeen',
        caption: 'Nineteenth-century bronze statue of William Wallace, sculpted centuries after 1298 to celebrate Scottish patriotism (CC BY-SA 2.0).',
        provenance: 'Public bronze monument erected in Aberdeen (1888) by sculptor William Grant Stevenson.',
        question_badge: 'Reliability & Provenance',
        question: 'Why must a historian be careful using Source B as evidence for how William Wallace actually armed and dressed at Falkirk?',
        model_answer:
          'Sculpted nearly six hundred years later to inspire Victorian Scottish pride, Source B reflects nineteenth-century romantic ideals rather than genuine thirteenth-century mail armour or weapon records.',
        context: 'No genuine contemporary portrait or suit of armour belonging to William Wallace survives.',
        discussion_prompt: 'How can a Victorian statue still be useful evidence for historians—just not about 1298 armour?',
      },
      {
        letter: 'C',
        title: 'Source C: John of Fordun Blames Scottish Noble Treachery (c1380)',
        type: 'text',
        quote:
          'Because of bitter jealousy among Scottish lords who envied Sir William Wallace, their horsemen withdrew from the field before spears crossed, leaving the brave commoners abandoned to English shafts.',
        provenance: 'Chronica Gentis Scotorum, written c1380 by Scottish priest John of Fordun.',
        question_badge: 'Multiple Perspectives',
        question: 'Why does Source C shift blame for Falkirk’s defeat away from William Wallace’s tactics?',
        model_answer:
          'Source C argues that Wallace’s infantry stood bravely while rival Scottish lords deserted him with their cavalry out of jealousy, stripping the schiltrons of protection against English archers.',
        context: 'Even Wallace’s harsher critics accepted that poor Scottish noble support left his infantry outnumbered 15,000 to 6,000.',
        discussion_prompt: 'How might an English knight at Falkirk explain the Scottish horsemen’s flight differently from John of Fordun?',
      },
      {
        letter: 'D',
        title: 'Source D: Authentic English Six-Foot Yew Longbow',
        type: 'visual',
        image: '/images/warfare_british_society/l03_src_d_longbow_yew_stave.jpg',
        image_alt: 'Preserved sixteenth-century carved yew longbow staves and arrows recovered from the Tudor warship Mary Rose',
        caption: 'Preserved English yew longbow staves and arrows, demonstrating the six-foot weapon design deployed by Edward I’s Welsh bowmen (Mary Rose collection, CC BY 4.0).',
        provenance: 'Museum display of authentic English yew longbow staves recovered from the wreck of the Mary Rose (1545), showing enduring medieval bow craftsmanship.',
        question_badge: 'Source Utility',
        question: 'How does Source D help historians understand why Falkirk marked a turning point for English archery?',
        model_answer:
          'Source D lets historians examine the full six-foot yew stave length and arrow length needed to shoot over two hundred yards, helping explain how Edward’s archers shattered dense Scottish schiltrons without risking close-quarters spears.',
        context: 'Although surviving staves come from Tudor shipwrecks, longbow design changed very little between 1298 and 1545.',
        discussion_prompt: 'Why is examining a Tudor bow still valid for 1298 when studying bow mechanics—and where must historians stay cautious?',
      },
      {
        letter: 'E',
        title: 'Source E: Edward I’s English Wage Roll Before Falkirk (Summer 1298)',
        type: 'text',
        quote:
          'Pay to 10,900 Welsh and Northern footmen, including bowmen of Gwent and Glamorgan, paid 2 pence per day as the King marches from Berwick toward Stirling.',
        provenance: 'Royal Wardrobe Campaign Book of Edward I, July 1298 (British Library Add MS 7965), Public Domain.',
        question_badge: 'Cross-Referencing',
        question: 'How does Source E confirm key details about the composition and outcome of Falkirk?',
        model_answer:
          'Source E proves Edward I deliberately recruited and paid thousands of Welsh foot archers specifically for his 1298 Scottish invasion, explaining his decisive firepower advantage over Wallace.',
        context: 'Conquered in the 1280s, Welsh valleys quickly became England’s richest recruiting ground for expert longbowmen.',
        discussion_prompt: 'Why is a medieval army pay roll often trusted more than battlefield death estimates written by monks?',
      },
    ],
    vocab: [
      { term: 'Battle of Falkirk (1298)', definition: 'Crucial Scottish Wars battle on 22 July 1298 where Edward I’s longbows and cavalry broke William Wallace’s schiltrons.' },
      { term: 'William Wallace', definition: 'Scottish knight and Guardian who won at Stirling Bridge (1297) and commanded defensive schiltrons at Falkirk.' },
      { term: 'Edward I', definition: 'King of England (1272–1307) who integrated large Welsh longbow units with knights to break Scottish infantry.' },
      { term: 'Combined arms', definition: 'Coordinating archers, infantry, and cavalry together so each weapon covers the others’ weaknesses.' },
      { term: 'Stalemate', definition: 'Battlefield deadlock where neither charging knights nor stationary pikemen can win alone.' },
      { term: 'Scorched earth', definition: 'Tactic of burning crops and emptying barns ahead of an invading force to starve them.' },
    ],
    vocab_cloze_text:
      'At the <strong>Battle of Falkirk (1298)</strong>, Scottish Guardian <strong>William Wallace</strong> blocked an uphill slope with dense spear rings after using <strong>scorched earth</strong> tactics to slow the English advance. Although English cavalry hit a temporary <strong>stalemate</strong> against braced pikes, King <strong>Edward I</strong> used smart <strong>combined arms</strong> tactics by rushing longbowmen forward before launching horsemen into the broken gaps.',
    do_now: [
      {
        q: 'Last Lesson Recall (KT 1.2): Why were feudal 40-day service limits useless for Edward I’s Scottish campaigns?',
        a: 'Knights could legally leave after 40 days before distant sieges or campaigns finished.',
      },
      {
        q: 'Last Lesson Recall (KT 1.2): What unpopular royal tax or right let English kings seize peasants’ carts and grain for campaigns?',
        a: 'Purveyance.',
      },
      {
        q: 'Earlier Unit Recall (KT 1.1): What three weapons or troop types dominated an early medieval feudal host?',
        a: 'Mounted knights, peasant spearmen (infantry), and foot archers.',
      },
    ],
    quiz: [
      { stage: 1, q: 'When was the Battle of Falkirk fought?', options: ['22 July 1298', '25 October 1415', '14 June 1645', '24 June 1314'], a: '22 July 1298', explanation: 'Falkirk took place on 22 July 1298 during the First Scottish War of Independence.' },
      { stage: 1, q: 'Which Scottish victory in 1297 forced Edward I to lead a massive invasion north in 1298?', options: ['Battle of Stirling Bridge', 'Battle of Agincourt', 'Battle of Naseby', 'Battle of Hastings'], a: 'Battle of Stirling Bridge', explanation: 'Wallace crushed an English force at Stirling Bridge in September 1297.' },
      { stage: 1, q: 'Roughly how large was King Edward I’s English army at Falkirk?', options: ['Around 15,000 troops (12,500 infantry, 2,500 cavalry)', 'Around 60,000 soldiers', 'Barely 2,000 horsemen', '500 paid mercenaries'], a: 'Around 15,000 troops (12,500 infantry, 2,500 cavalry)', explanation: 'Edward outnumbered Wallace by more than two to one.' },
      { stage: 1, q: 'How did Edward I finally learn Wallace’s exact position at Falkirk?', options: ['Two Scottish nobles tipped off his scouts', 'High-flying observation balloons spotted smoke', 'Captured cannon gunners confessed', 'Telegraph wires sent a map'], a: 'Two Scottish nobles tipped off his scouts', explanation: 'Rival Scottish earls betrayed Wallace’s camp site.' },
      { stage: 2, q: 'How did William Wallace shield his front line against charging horsemen?', options: ['Four circular schiltrons placed uphill behind a boggy stream', 'Sunken wooden trenches filled with gunpowder', 'Twelve heavy iron siege cannon', 'Stone castle walls across the plain'], a: 'Four circular schiltrons placed uphill behind a boggy stream', explanation: 'Boggy marshland and braced twelve-foot pikes guarded his front.' },
      { stage: 2, q: 'Which missile troops did Wallace place between his four schiltron rings?', options: ['Lightly armoured Scottish bowmen from Ettrick Forest', 'Six thousand Welsh longbowmen', 'French Genoese crossbowmen', 'Dragoons with matchlocks'], a: 'Lightly armoured Scottish bowmen from Ettrick Forest', explanation: 'Small numbers of forest bowmen stood between the spear rings.' },
      { stage: 2, q: 'Why did Wallace deploy wooden stakes and ropes around the schiltrons?', options: ['To brace the front edge against plunging horses', 'To tether captured English baggage wagons', 'To hang enemy noble banners', 'To bridge the bog for cavalry'], a: 'To brace the front edge against plunging horses', explanation: 'Stakes and ropes helped keep front-rank pikemen steady under pressure.' },
      { stage: 2, q: 'Approximately how many Scottish troops fought at Falkirk?', options: ['Around 6,000', 'Around 30,000', 'Around 15,000', 'Around 1,200'], a: 'Around 6,000', explanation: 'Wallace fielded roughly 6,000 men, mainly infantry.' },
      { stage: 3, q: 'Why did Edward I’s nobles ignore his morning order to wait and eat first?', options: ['Rival earls feared cowardice and raced to gain glory first', 'Welsh bowmen threatened mutiny', 'Scottish cannon began shelling their tents', 'Heavy snow blinded the king'], a: 'Rival earls feared cowardice and raced to gain glory first', explanation: 'Feudal rivalry led English knights to charge rashly round the bog.' },
      { stage: 3, q: 'What happened to the small Scottish noble cavalry at Falkirk?', options: ['They fled the battlefield without charging to support the schiltrons', 'They routed Edward’s household guard', 'They dismounted inside the rings', 'They circled south to burn Berwick'], a: 'They fled the battlefield without charging to support the schiltrons', explanation: 'Outnumbered Scottish nobles fled early, exposing the infantry.' },
      { stage: 3, q: 'What happened when English knights charged straight at Wallace’s braced schiltrons?', options: ['Horses refused the twelve-foot spear walls and the charge stalled', 'Knights smashed straight through every ring instantly', 'English horses jumped cleanly over the pikes', 'Both armies broke for lunch'], a: 'Horses refused the twelve-foot spear walls and the charge stalled', explanation: 'Cavalry alone could not pierce steady twelve-foot spear walls.' },
      { stage: 3, q: 'Who paid the heaviest immediate price once Scottish cavalry deserted?', options: ['The unarmoured Scottish archers standing between the rings', 'King Edward’s baggage cooks', 'Two rival English earls', 'French ships off Dunbar'], a: 'The unarmoured Scottish archers standing between the rings', explanation: 'Without cavalry cover, the Scottish archers were quickly cut down.' },
      { stage: 4, q: 'How did Edward I break the deadlock at midday?', options: ['Pulled cavalry clear and brought up Welsh longbows to thin the rings', 'Sent giant siege cannon through the bog', 'Offered Wallace half of Yorkshire to yield', 'Charged the bog directly with heavy baggage carts'], a: 'Pulled cavalry clear and brought up Welsh longbows to thin the rings', explanation: 'Combined archery broke the dense schiltrons before knights finished them.' },
      { stage: 4, q: 'Why couldn’t Wallace’s schiltron pikemen run forward to chase Edward’s archers?', options: ['Breaking the tight circle would let waiting English cavalry cut them to pieces', 'Twelve-foot spears were chained to the turf', 'Edward’s cannon blocked their path', 'Wallace was killed in the opening volley'], a: 'Breaking the tight circle would let waiting English cavalry cut them to pieces', explanation: 'Standing still kept cavalry out, yet trapped them as stationary targets for bows.' },
      { stage: 4, q: 'Where did many of Edward I’s most skilled archers at Falkirk come from?', options: ['Conquered Wales (Gwent and Glamorgan)', 'The Scottish Highlands', 'Normandy in northern France', 'The New Model Army in Essex'], a: 'Conquered Wales (Gwent and Glamorgan)', explanation: 'Edward recruited thousands of expert longbowmen from south-east Wales.' },
      { stage: 4, q: 'Once arrows tore gaps in the schiltrons, how did Edward finish the battle?', options: ['Released his regrouped mounted knights into the broken ranks', 'Marched off back to Carlisle', 'Ordered archers to draw swords alone', 'Set fire to Falkirk Wood'], a: 'Released his regrouped mounted knights into the broken ranks', explanation: 'Knights exploited the arrow-torn gaps to shatter Scottish cohesion.' },
      { stage: 5, q: 'What happened to William Wallace immediately after the defeat at Falkirk?', options: ['He escaped into the woods and resigned as Guardian of Scotland', 'He surrendered to Edward I on the battlefield', 'He was killed by an English cannonball', 'He sailed permanently to France with Henry V'], a: 'He escaped into the woods and resigned as Guardian of Scotland', explanation: 'Wallace survived the battle and stepped down as Guardian.' },
      { stage: 5, q: 'Why couldn’t Edward I conquer all of Scotland straight after winning Falkirk?', options: ['Wallace’s scorched-earth crop burning starved Edward’s supply trains', 'Rebellion broke out across Normandy', 'Welsh archers marched straight home', 'Snow flooded Stirling Castle'], a: 'Wallace’s scorched-earth crop burning starved Edward’s supply trains', explanation: 'Lack of forage forced Edward to retreat south soon after.' },
      { stage: 5, q: 'Which tactical concept did Falkirk prove for the rest of medieval English warfare?', options: ['Combined arms: longbows softening infantry so knights could break them', 'Cavalry never needed archer support', 'Gunpowder cannon won open field battles quickly', 'Kings should stay home in Westminster'], a: 'Combined arms: longbows softening infantry so knights could break them', explanation: 'Combining longbow fire with cavalry became England’s winning formula.' },
      { stage: 5, q: 'Why can Wallace’s performance at Falkirk still be respected despite his defeat?', options: ['He used terrain and schiltrons brilliantly before being undone by size and betrayal', 'He won twice as many knights as Edward', 'He invented the iron bodkin arrowhead', 'He captured Edward’s artillery train'], a: 'He used terrain and schiltrons brilliantly before being undone by size and betrayal', explanation: 'His defensive ground and schiltrons repelled unaided cavalry.' },
    ],
    exam_practice: {
      q3: {
        comp: 'difference',
        question: 'Explain one way in which the English use of cavalry at Falkirk (1298) was different from the Battle of Agincourt (1415).',
        model:
          'At Falkirk in 1298, Edward I kept roughly 2,500 mounted knights in the saddle to break into Wallace’s schiltrons once Welsh archers opened gaps, whereas at Agincourt in 1415 Henry V dismounted his nobles to fight on foot beside longbowmen behind defensive wooden stakes.',
        tier_2m:
          'At Falkirk English knights fought on horses and broke through the Scots, while at Agincourt English knights climbed off their horses to fight on foot.',
      },
      q4: {
        question: 'Explain why Edward I won the Battle of Falkirk (1298).',
        stimulus: ['Welsh longbowmen', 'William Wallace’s lack of cavalry'],
        tier_l1:
          'Edward I won Falkirk because he had a much bigger army with lots of archers who shot the Scottish soldiers until his knights charged.',
        tier_l2:
          'Welsh longbowmen shot thick volleys of arrows into Wallace’s motionless schiltron rings, cutting down tightly packed Scots. Also, Wallace’s lack of cavalry meant his archers were slaughtered and his footmen could not chase Edward’s bowmen away.',
        tier_l4:
          '<p>Edward I triumphed at Falkirk in 1298 through superior troop numbers, combined longbow and cavalry tactics, and Wallace’s fatal vulnerability once Scottish horsemen deserted.</p><p>First, <strong>Welsh longbowmen</strong> broke a battle stalemate. After English knights failed to pierce Wallace’s twelve-foot spear rings, Edward pulled cavalry back and brought thousands of Welsh archers to point-blank range, tearing open deadly gaps inside the static schiltrons.</p><p>Second, <strong>William Wallace’s lack of cavalry</strong> sealed the trap. With fewer than 500 horsemen who quickly fled the field, Scottish Ettrick bowmen were crushed immediately and Scottish pikemen dare not break ring formation to chase English archers without getting hacked down.</p><p>Finally, from own knowledge, <strong>Edward I’s field leadership and sheer scale</strong> (15,000 English troops against 6,000 Scots) proved decisive: despite earlier noble disobedience around the bog, Edward recovered grip at midday and launched regrouped knights straight into the weakened spear gaps.</p>',
      },
    },
    four_corners: [
      {
        statement: 'Scottish betrayal by fleeing nobles mattered more than Edward I’s generalship in explaining England’s victory at Falkirk.',
        for_arg: 'Noble earls leaked Wallace’s location and deserted the field early, leaving Scottish archers and spearmen completely exposed.',
        against_arg: 'Edward I brought 15,000 well-supplied troops and showed tactical genius by uniting Welsh longbows with heavy cavalry.',
      },
    ],
    standoff: {
      prompt: 'Did Edward I lead the English army effectively at Falkirk?',
      side_a: 'Yes — He reasserted command after morning rashness and deployed combined longbows and knights brilliantly.',
      side_b: 'No — He failed to control proud earls in the morning and retreated unfed because he ignored supply lines.',
    },
    concept_focus: 'Battle of Falkirk (1298): Wallace’s schiltrons, terrain, cavalry flight & Edward I’s longbow tactics',
  },
  {
    id: 'lesson_1_4',
    num: '04',
    ktNum: 1,
    prefix: 'KT 1.4',
    thematic_strand: 'Battlefield Case Study',
    title: 'KT 1.4: Case Study — The Battle of Agincourt (25 October 1415)',
    enquiry: 'How did Henry V’s smaller, exhausted English army crush France’s mighty host at Agincourt in 1415?',
    datesBadge: '25 October 1415',
    topicLabel: 'Era 1 (c1250–c1500): Medieval Warfare and English Society',
    specification_anchor:
      'KT1.4 Case study: The Battle of Agincourt (1415): reasons for its outcome; Henry V.',
    learning_objective:
      'Explain the strategic background, terrain, sharpened-stake tactics, and leadership of Henry V that produced England’s stunning victory at Agincourt (1415).',
    banner_image: '/images/warfare_british_society/l04_banner_agincourt_battle.jpg',
    banner_caption:
      'Fifteenth-century French illumination from Vigiles du roi Charles VII showing English archers and dismounted men-at-arms engaging French knights at Agincourt (BNF, Public Domain).',
    bridges: ['Harfleur March', 'Narrow Muddy Gap', 'Stakes & Longbows', 'French Overcrowding', 'Henry V Leadership'],
    stages: [
      {
        stage: 1,
        date: 'Aug–Oct 1415',
        title: 'Harfleur Siege & the Exhausting March to Calais',
        tag: '🚢 CAMPAIGN OF 1415',
        actor: 'King Henry V & Dysentery-Hit English Army',
        trigger: 'Siege of Harfleur Losses, trapping ~7,000 hungry men facing ~20,000 French.',
        desc: 'Henry V • Harfleur • Calais march • Battle of Agincourt (1415)',
        connective: 'Put a starving, outnumbered English army on a wet narrow track blocked near Agincourt.',
        question: 'Why was Henry V’s army so weak and outnumbered before Agincourt?',
        level_4:
          'Dysentery during the five-week siege of Harfleur cut Henry V’s army sharply, leaving roughly 6,000 archers and 1,000 men-at-arms starving on a 150-mile march toward Calais.',
        image: '/images/warfare_british_society/l04_b1_harfleur_embarkation.jpg',
        image_alt: 'Historical artwork showing medieval English soldiers marching up stone port streets during the siege of Harfleur in 1415',
        caption:
          'Siege of Harfleur (1415), where muddy ditches and summer dysentery cost Henry V roughly a third of his invasion army (Public Domain).',
        vss_stat: '~6,000 Archers + ~1,000 Knights vs ~20,000–25,000 French',
        vss_html:
          'After five weeks at Harfleur, <strong>Henry V</strong> led a sick, starving force of ~7,000 toward Calais before being intercepted at the <strong>Battle of Agincourt (1415)</strong>.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> To press English royal claims to French lands and the throne, King <strong>Henry V</strong> invaded Normandy in August 1415 with paid men and cannon. Taking Harfleur cost five miserable weeks as damp marshes spread deadly dysentery. Refusing empty retreat, Henry gambled on marching 150 miles north to English-held Calais.',
          '<span class="para-ref">[1.2]</span> Flooded Somme rivers trapped his hungry troops for days without bread. On 24 October, a huge French host of roughly 20,000 to 25,000 men blocked his route near <strong>Agincourt</strong>. Henry commanded scarcely 6,000 archers alongside 1,000 dismounted men-at-arms.',
        ],
      },
      {
        stage: 2,
        date: '25 October 1415',
        title: 'Henry V’s Ground Selection & Sharpened Stakes',
        tag: '🪵 NARROW MUD & STAKES',
        actor: 'Henry V & Veteran Longbowmen',
        trigger: 'Wooded Bottleneck & Six-Foot Oak Stakes, forcing France into a narrow kill zone.',
        desc: 'terrain • Agincourt mud • wooden stakes • Henry V leadership',
        connective: 'Removed France’s four-to-one numerical advantage inside a rain-soaked ploughed funnel.',
        question: 'How did Henry V turn terrain and wooden stakes into battle-winning weapons?',
        level_4:
          'Henry V anchored both flanks against thick woods on a narrow 900-yard funnel of freshly ploughed mud and ordered every archer to hammer a six-foot sharpened stake forward.',
        image: '/images/warfare_british_society/l04_cameo_henry_v.jpg',
        image_alt: 'Late-medieval panel oil painting showing King Henry V of England in profile with velvet tunic and collar',
        caption:
          'Sixteenth-century panel portrait of King Henry V after an original likeness, highlighting the resolute king who personally fought at Agincourt (NPG, Public Domain).',
        vss_stat: '900-Yard Bottleneck • 6-Foot Oak Pikes',
        vss_html:
          'Choosing thick woods on both sides, <strong>Henry V</strong> squeezed France into deep ploughed mud while English archers planted sharpened <strong>wooden stakes</strong>.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Facing three-to-one odds on crisp St Crispin’s morning at Agincourt, <strong>Henry V</strong> used terrain brilliantly. He squeezed his thin line between thick woods at Agincourt and Tramecourt, narrowing the battlefield so the huge French host could not outflank him. Dismounted men-at-arms fought in steady blocks beside the archers.',
          '<span class="para-ref">[2.2]</span> Even smarter, heavy rain had turned freshly ploughed clay soil into deep mud between both armies. Before battle opened, Henry made every archer chop a six-foot oak stake pointed at both ends. Archers hammered these stakes into mud at angles to impale charging French warhorses.',
        ],
      },
      {
        stage: 3,
        date: 'Mid-Morning, 25 Oct 1415',
        title: 'Provoking the French Charge & Longbow Storms',
        tag: '🏹 STAKE WALLS & VOLLEYS',
        actor: 'Sir Thomas Erpingham & Longbowmen',
        trigger: 'Advance to 250 Yards, baiting impatient French lords into a fatal trap.',
        desc: 'Sir Thomas Erpingham • longbow • French cavalry fail • mud',
        connective: 'Tempted impatient French knights to gallop uphill into stakes under blinding arrow hail.',
        question: 'Why did France’s proud cavalry charge fail completely at Agincourt?',
        level_4:
          'When Henry marched forward within 250 yards and opened arrow fire, furious French knights charged on heavy horses, bogged down in mud, crashed onto sharpened stakes, and panicked backwards.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Fatal French Chain Reaction',
          title: 'Four Errors That Doomed France at Agincourt',
          default_index: 0,
          caption: 'Follow how English discipline triggered four interlocking disasters inside the French ranks.',
          so_what: 'Agincourt shows how poorly coordinated aristocratic pride turns numerical superiority into fatal overcrowding.',
          steps: [
            {
              tab_label: '1. Baiting Move',
              date: 'Within 250 Yards',
              badge: 'Sir Thomas Erpingham',
              color: '#1d4ed8',
              title: 'Henry Walks Within Killing Range & Drops Stakes',
              prose: 'After three hours of stalemate, Henry ordered a short advance into arrow range. Archers quickly replanted stakes while French commanders scrambled out of position.',
            },
            {
              tab_label: '2. Horse Panic',
              date: 'Stakes + Visors',
              badge: 'Fleeing Chargers',
              color: '#b91c1c',
              title: 'Wounded Stallions Stampede Into Foot Columns',
              prose: 'Only part of the French cavalry attacked, sinking hock-deep in churned mud under 60,000 arrows a minute. Impaled horses panicked and smashed backward into advancing French infantry.',
            },
            {
              tab_label: '3. Crushed Ranks',
              date: '80-Pound Armour',
              badge: 'Suffocation',
              color: '#b45309',
              title: 'Heavily Armoured Knights Trapped Shoulder-to-Shoulder',
              prose: 'Weighed down by heavy steel plate and forced inward by woodland edges and flanking arrows, French nobles could barely lift a sword arm as trailing rear ranks shoved them onto fallen comrades.',
            },
            {
              tab_label: '4. Agile Finish',
              date: 'Swords & Axes',
              badge: 'Hand-to-Hand',
              color: '#047857',
              title: 'Unarmoured Archers Strike Trapped Horsemen',
              prose: 'Running out of arrows, lightly clad English archers ran onto the field with lead mallets, daggers, and axes, striking down knights unable to stand in deep clay.',
            },
          ],
        },
        vss_stat: '~60,000+ Arrows Fired Per Minute',
        vss_html:
          'Advancing into range to provoke France’s charge, English archers loosed <strong>60,000 arrows a minute</strong>, panicking horses onto <strong>stakes</strong> and into advancing French foot.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> For three tense hours at Agincourt neither side moved, while hungry Englishmen hoped France would attack first. Suddenly, veteran commander Sir Thomas Erpingham gave the advance order under Henry’s orders, and archers loosed over 60,000 arrows a minute from 250 yards.',
          '<span class="para-ref">[3.2]</span> Proud French nobles shoved common crossbowmen to the rear and launched an unplanned cavalry charge through muddy furrows. Impaled on stakes under blinding volleys, panicked stallions crashed straight back into their own advancing footmen, leaving France defenceless.',
        ],
      },
      {
        stage: 4,
        date: 'Afternoon, 25 Oct 1415',
        title: 'Heavy Plate Armour, Overcrowding & Henry’s Fight',
        tag: '⚔️ TRAPPED IN STEEL & CLAY',
        actor: 'Dismounted French Nobles vs Nimble Archers',
        trigger: 'Churning Clay & Woodland Funnel, immobilising tired knights in heavy steel.',
        desc: 'plate armour • mud • hand-to-hand • Henry V personal courage',
        connective: 'Let unburdened English archers slaughter suffocating Frenchmen three deep on the ground.',
        question: 'Why did heavy French plate armour and foot numbers fail in close combat?',
        level_4:
          'Weighed down by heavy steel plate in ankle-deep churned mud and pushed together by woodland edges, Frenchmen could barely swing weapons before nimble archers killed them with axes.',
        image: '/images/warfare_british_society/l04_b3_french_gendarme_armour.jpg',
        image_alt: 'Late-medieval articulated steel plate breastplate cuirass and gauntlets displayed on a museum wall',
        caption:
          'Late-medieval steel plate armour: while solid steel turned glancing arrows, its weight exhausted footmen wading across Agincourt’s churned clay (CC BY-SA 4.0).',
        vss_stat: 'Heaps of Fallen Knights • Overcrowding Trap',
        vss_html:
          'Squeezed into churned mud inside heavy <strong>plate armour</strong>, French foot soldiers were mobbed by nimble <strong>archers</strong> and led personally by <strong>Henry V</strong>.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Trudging through mire churned by fleeing horses, French men-at-arms reached English lines exhausted inside roughly 60 to 80 pounds of plate armour. Woodland and flanking arrows crushed soldiers too tightly together in deep mud to raise swords. Fallen knights piled in suffocating heaps.',
          '<span class="para-ref">[4.2]</span> <strong>Henry V</strong> fought right in the front line with a gleaming crowned helm. He lost part of his coronet to an axe blow while shielding his wounded brother. Once arrows ran out, agile archers ran forward wielding hammers, mallets, daggers, and lead axes in hand-to-hand melee.',
        ],
      },
      {
        stage: 5,
        date: '25 Oct 1415 & Beyond',
        title: 'Casualties, Prisoner Order & Historical Verdict',
        tag: '👑 OUTCOME & SIGNIFICANCE',
        actor: 'Henry V & English Crown',
        trigger: 'Fears of French Rear Assault, leading Henry to execute prisoners.',
        desc: 'reasons for outcome • Agincourt casualties • prisoner execution',
        connective: 'Sealed England’s most lopsided medieval triumph while proving French chivalry broken without unity.',
        question: 'What were the main reasons for England’s victory and outcome at Agincourt?',
        level_4:
          'Over 6,000 French died against barely 400 English because Henry combined muddy funnel terrain, wooden stakes, rapid longbows, and strict unity against divided French arrogance.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Agincourt Audit',
          title: 'Prisoner Order, Lopsided Toll & Conquest of Normandy',
          default_index: 0,
          caption: 'Examine how fear behind English lines, battlefield geography, and diplomacy sealed Agincourt’s verdict.',
          so_what: 'Stakes, ploughed mud, rapid bowmen, and royal command multiplied an exhausted minority force into Normandy’s conquest.',
          steps: [
            {
              tab_label: '1. Prisoner Order',
              date: 'Afternoon 25 Oct',
              badge: 'Ruthless Security',
              color: '#b91c1c',
              title: 'Baggage Raid Sparks Prisoner Executions',
              prose: 'When a French raid hit his baggage train late in the afternoon, Henry V feared captives might rearm inside English lines and ruthlessly ordered most prisoners killed until danger passed.',
            },
            {
              tab_label: '2. Lopsided Losses',
              date: 'Final Count',
              badge: 'Reasons for Outcome',
              color: '#1d4ed8',
              title: 'Terrain, Stakes, Longbows & French Disunity',
              prose: 'Up to 6,000 French troops died against barely five hundred English because narrow woods, muddy soil, wooden stakes, and disciplined longbows shattered disunited French knights.',
            },
            {
              tab_label: '3. Political Prize',
              date: '1415–1420',
              badge: 'Treaty of Troyes',
              color: '#047857',
              title: 'Conquest of Normandy & French Heirship',
              prose: 'Tactical triumph across Picardy mud unlocked England’s rapid conquest of Normandy and secured Henry V’s formal recognition as heir to the French throne by the Treaty of Troyes.',
            },
          ],
        },
        vss_img: '/images/warfare_british_society/atlas/wb_atlas_era_1_2_medieval_early_modern.svg',
        vss_stat: '~6,000 French Killed vs ~400–600 English • Prisoner Order',
        vss_html:
          'Victory at the <strong>Battle of Agincourt (1415)</strong> rested on <strong>Henry V</strong>’s leadership, mud, sharpened stakes, longbows, and divided French command—winning him Normandy.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Late in the afternoon at Agincourt, a raid on his baggage train made Henry V fear another attack freed captives inside English lines. He ruthlessly ordered most prisoners slain until danger passed. Final counts recorded up to 6,000 French dead against barely five hundred English dead.',
          '<span class="para-ref">[5.2]</span> Explaining the <strong>reasons for its outcome</strong> unites terrain, weapons, and command. Mud, narrowed woods, stakes, longbows, and French disunity multiplied Henry’s small paid army. <strong>Henry V</strong>’s victory won the conquest of Normandy and recognition as heir to France by the Treaty of Troyes.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Source A: St. Albans Chronicle Depicting Agincourt Longbows & Stakes (c1420)',
        type: 'visual',
        image: '/images/warfare_british_society/l04_src_a_agincourt_archers.jpg',
        image_alt: 'Fifteenth-century illuminated manuscript from Thomas Walsingham’s chronicle showing English archers shooting across Agincourt',
        caption: 'Near-contemporary illumination by Thomas Walsingham showing crowned Henry V and unarmoured English archers facing mailed French knights (Public Domain).',
        provenance: 'Fifteenth-century chronicle painting in Thomas Walsingham’s St. Albans Chronicle (Lambeth Palace MS), c1420.',
        question_badge: 'Source Utility',
        question: 'What accurate details about troop composition and Henry V’s command does Source A show despite medieval artistic style?',
        model_answer:
          'Source A accurately highlights Henry V wearing his crowned helmet right inside the mêlée while lightly clad longbowmen stand prominently in dense shooting blocks alongside men-at-arms.',
        context: 'Medieval artists squeezed battle scenes tightly onto small parchment pages rather than painting accurate scale maps.',
        discussion_prompt: 'Why did medieval illustrators keep knights visually larger than archers even when archers outnumbered nobles six to one?',
      },
      {
        letter: 'B',
        title: 'Source B: French Eyewitness Jehan de Waurin on French Overcrowding (c1450)',
        type: 'text',
        quote:
          'Our nobles pushed eagerly to the front, crowding so closely inside the narrow clay field between the woods that scarcely any man could lift his arm to strike, while archers rained arrows upon our flanks.',
        provenance: 'Recueil des Croniques d’Engleterre by Jehan de Waurin, a French knight aged fifteen at Agincourt who later served the English Crown.',
        question_badge: 'Reliability & Provenance',
        question: 'How does Source B’s provenance affect its reliability as evidence of why the French lost Agincourt?',
        model_answer:
          'Written by an eyewitness who actually stood at Agincourt, Waurin’s account is highly credible on physical mud and crowding, though writing decades later under English patrons may sharpen his criticism of French leadership.',
        context: 'English chronicler the Gesta Henrici Quinti independently agrees that French troops piled onto fallen men in the mud.',
        discussion_prompt: 'When an English priest and a former French soldier describe the exact same mud pile-up, how does that help historians?',
      },
      {
        letter: 'C',
        title: 'Source C: Memorial Stone on the Narrow Agincourt Battlefield Plain',
        type: 'visual',
        image: '/images/warfare_british_society/l04_src_c_longbow_stakes.jpg',
        image_alt: 'Engraved granite memorial stele standing on flat farmland between trees at Azincourt in northern France',
        caption: 'Modern memorial stone standing beside the flat cultivated plain of Azincourt flanked by surviving lines of trees (CC BY-SA 4.0).',
        provenance: 'Historical battlefield terrain at Azincourt, Pas-de-Calais, France, flanked by woods near Maisoncelle.',
        question_badge: 'Terrain Enquiry',
        question: 'How does visiting the battlefield at Azincourt help historians check chroniclers’ accounts of 1415?',
        model_answer:
          'Inspecting the physical narrow gap between woods confirms why 20,000 Frenchmen could not outflank 7,000 English soldiers and how damp farmland could quickly churn into heavy clay mire.',
        context: 'Archaeological metalwork surveys at Azincourt continue searching for exact battle-line positions and bodkin arrow debris.',
        discussion_prompt: 'What key parts of a medieval battlefield stay visible 600 years later, and what disappears forever?',
      },
      {
        letter: 'D',
        title: 'Source D: Gesta Henrici Quinti on Executing French Prisoners (c1417)',
        type: 'text',
        quote:
          'A cry went up that the rear enemy battle was forming to attack us again; our King, fearing so great a multitude of prisoners inside our lines, commanded that every man slay his captive.',
        provenance: 'Deeds of Henry the Fifth (Gesta Henrici Quinti), written c1417 by an anonymous royal chaplain present with Henry’s baggage train.',
        question_badge: 'Source Inference',
        question: 'What does Source D reveal about Henry V’s priorities and ruthlessness when under pressure at Agincourt?',
        model_answer:
          'Source D reveals that although executing noble prisoners broke normal chivalry rules and lost vast ransoms, Henry V prioritised military survival instantly when he feared another French attack.',
        context: 'The chaplain wrote partly to defend Henry’s reputation across Europe, stressing that French threats forced the order.',
        discussion_prompt: 'Why did English soldiers themselves hesitate at first to obey Henry’s order to kill captured French lords?',
      },
      {
        letter: 'E',
        title: 'Source E: Shakespeare’s St Crispin’s Day Speech (1599 Drama vs 1415 Fact)',
        type: 'text',
        quote:
          'We few, we happy few, we band of brothers; for he today that sheds his blood with me shall be my brother.',
        provenance: 'Henry V, Act IV Scene 3 by William Shakespeare (1599), written 184 years after Agincourt for Elizabethan theatregoers.',
        question_badge: 'Fact vs Legend',
        question: 'Why must GCSE historians reject Source E as direct evidence of what Henry V actually said in 1415?',
        model_answer:
          'Written almost two centuries later to entertain Elizabethan audiences during fears of Spanish invasion, Source E reflects Shakespeare’s dramatic invention rather than a verified contemporary transcript from 1415.',
        context: 'Contemporary eyewitnesses say Henry actually reminded troops briefly that his cause was just and asked them to fight steadily.',
        discussion_prompt: 'Why has Shakespeare’s fictional speech shaped public memory of Agincourt far more than real medieval chronicles?',
      },
    ],
    vocab: [
      { term: 'Battle of Agincourt (1415)', definition: 'Stunning English victory on 25 October 1415 during the Hundred Years’ War where ~7,000 English beat ~20,000+ French.' },
      { term: 'Henry V', definition: 'Warrior King of England (1413–22) whose campaign discipline, terrain choice, and stake-walled archers won Agincourt.' },
      { term: 'Harfleur', definition: 'French Channel port besieged and captured by Henry V in 1415, though dysentery thinned his army.' },
      { term: 'Sharpened stakes', definition: 'Six-foot pointed oak poles hammered at angles before English archers to impale charging cavalry.' },
      { term: 'Chivalry', definition: 'Medieval code of noble conduct governing knightly honour, Christian warfare, and captive ransoms.' },
      { term: 'Men-at-arms', definition: 'Armoured knights and squires fighting in plate harness, dismounted to stiffen Henry V’s centre line.' },
    ],
    vocab_cloze_text:
      'After losing men to dysentery at the port of <strong>Harfleur</strong>, King <strong>Henry V</strong> marched toward Calais before blocking a narrow muddy corridor at the <strong>Battle of Agincourt (1415)</strong>. Protected behind angled <strong>sharpened stakes</strong>, English longbowmen joined dismounted <strong>men-at-arms</strong> to break France’s crowded cavalry, despite late controversy over executing noble captives against normal rules of <strong>chivalry</strong>.',
    do_now: [
      {
        q: 'Last Lesson Recall (KT 1.3): Which weapon finally broke William Wallace’s static schiltrons at Falkirk (1298)?',
        a: 'Edward I’s Welsh longbowmen firing dense volleys into the motionless spear rings.',
      },
      {
        q: 'Last Lesson Recall (KT 1.3): Why couldn’t Scottish pikemen chase English archers off the ridge at Falkirk?',
        a: 'Breaking dense schiltron formation would have exposed them immediately to waiting English knights.',
      },
      {
        q: 'Earlier Unit Recall (KT 1.2): Why did Edward III pass a 1363 law banning football on Sundays?',
        a: 'To ensure ordinary men practised at parish longbow butts without needing a standing army.',
      },
    ],
    quiz: [
      { stage: 1, q: 'Why did Henry V invade France in August 1415?', options: ['To press English royal claims to French lands and the throne', 'To rescue captured Scottish knights', 'To sign a trade treaty with Antwerp weavers', 'To fight the Dutch navy at Waterloo'], a: 'To press English royal claims to French lands and the throne', explanation: 'Agincourt took place during the Hundred Years’ War over French crown claims.' },
      { stage: 1, q: 'Which infectious disease severely weakened Henry’s army during the siege of Harfleur?', options: ['Dysentery', 'Cholera from London pumps', 'Pneumonic plague from Flanders', 'Trench foot on the Somme'], a: 'Dysentery', explanation: 'Camp dysentery killed or invalided roughly a third of Henry’s troops.' },
      { stage: 1, q: 'Where was Henry V marching when blocked by the French army on 24 October 1415?', options: ['North-east to English-held Calais', 'West toward Brittany ports', 'East toward the Rhine', 'South toward Paris'], a: 'North-east to English-held Calais', explanation: 'Henry aimed to reach friendly ships at Calais for winter.' },
      { stage: 1, q: 'Roughly what share of Henry’s ~7,000 soldiers at Agincourt were archers?', options: ['Around 6,000 archers (roughly six in seven soldiers)', 'Fewer than 500 archers', 'Zero archers, only crossbowmen', 'All pikemen without bows'], a: 'Around 6,000 archers (roughly six in seven soldiers)', explanation: 'Archers outnumbered men-at-arms by roughly six to one.' },
      { stage: 2, q: 'How did woodland near Agincourt and Tramecourt help Henry V’s tiny army?', options: ['It narrowed the battlefield so the huge French host could not outflank him', 'Archers climbed pine branches with cannon shot', 'Thick trees hid English heavy cavalry', 'It supplied gunpowder timber'], a: 'It narrowed the battlefield so the huge French host could not outflank him', explanation: 'Woodland edges compressed the wide French force into a 900-yard bottleneck.' },
      { stage: 2, q: 'Why did Henry order every archer to cut and carry a six-foot pointed wooden stake?', options: ['To hammer into mud at angles to impale charging French warhorses', 'To roast beef over campfires', 'To build floating bridges across the Somme', 'To prop up stone Harfleur walls'], a: 'To hammer into mud at angles to impale charging French warhorses', explanation: 'Angled oak stakes created an effective anti-cavalry barrier.' },
      { stage: 2, q: 'What condition made the ground between both armies fatal for heavy French knights?', options: ['Heavy rain turned freshly ploughed clay soil into deep mud', 'Frozen ice snapped horseshoes', 'Steep rocky cliffs hid trenches', 'Dry wheat fields caught fire'], a: 'Heavy rain turned freshly ploughed clay soil into deep mud', explanation: 'Ankle-deep mud exhausted heavy armoured infantry and slowed horses.' },
      { stage: 2, q: 'What did Henry V do with his ~1,000 noble men-at-arms at Agincourt?', options: ['Dismounted them to fight on foot in steady blocks beside archers', 'Placed them in reserve behind Calais gates', 'Ordered a dawn gallop against Paris', 'Equipped them with flintlock pistols'], a: 'Dismounted them to fight on foot in steady blocks beside archers', explanation: 'Dismounted English men-at-arms anchored the centre line steadily.' },
      { stage: 3, q: 'Who gave the advance signal that provoked the impatient French attack?', options: ['Veteran commander Sir Thomas Erpingham under Henry’s orders', 'Duke of Wellington', 'William Wallace', 'Prince Rupert'], a: 'Veteran commander Sir Thomas Erpingham under Henry’s orders', explanation: 'Erpingham tossed his baton to initiate the 250-yard arrow barrage.' },
      { stage: 3, q: 'Why had French crossbowmen contributed almost nothing when fighting started?', options: ['Proud French nobles shoved common crossbowmen to the rear', 'Rain snapped every crossbow string', 'No bolts had arrived from Paris', 'Crossbows were banned by papal decree'], a: 'Proud French nobles shoved common crossbowmen to the rear', explanation: 'Aristocratic rivalry sidelined French missile troops behind knights.' },
      { stage: 3, q: 'What happened when wounded French cavalry tried retreating off English stakes?', options: ['Panicked stallions crashed straight back into their own advancing footmen', 'They rode safely round Harfleur harbour', 'They dismounted calmly behind oaks', 'French artillery blasted them forward'], a: 'Panicked stallions crashed straight back into their own advancing footmen', explanation: 'Stampeding horses threw the first French foot line into disorder.' },
      { stage: 3, q: 'Approximately how many arrows could 6,000 English archers loose in sixty seconds?', options: ['Over 60,000 arrows a minute', 'Roughly 600 arrows a minute', 'Around 3,000 arrows an hour', '12 arrows per platoon'], a: 'Over 60,000 arrows a minute', explanation: 'Massed rapid fire created an almost continuous hailstorm of steel.' },
      { stage: 4, q: 'Why couldn’t French knights swing axes or swords well once reaching English lines?', options: ['Woodland and flanking arrows crushed soldiers too tightly together in deep mud', 'English cavalry rode through their spears', 'Gunpowder smoke blinded their visors', 'Henry’s pikes reached twenty feet'], a: 'Woodland and flanking arrows crushed soldiers too tightly together in deep mud', explanation: 'Overcrowding left French foot soldiers unable to lift weapons.' },
      { stage: 4, q: 'How heavy was a French knight’s full articulated steel plate harness?', options: ['Roughly 60 to 80 pounds', 'Less than 5 pounds', 'Over 300 pounds', '15 ounces of leather'], a: 'Roughly 60 to 80 pounds', explanation: 'Heavy steel plate sapped stamina swiftly in wet clay.' },
      { stage: 4, q: 'What weapons did agile English archers pick up after running out of arrows?', options: ['Hammers, mallets, daggers, and lead axes in hand-to-hand melee', 'Captured French bombards', 'Matchlock muskets', 'Bayonets fitted to bows'], a: 'Hammers, mallets, daggers, and lead axes in hand-to-hand melee', explanation: 'Unencumbered archers climbed over fallen heaps to strike trapped nobles.' },
      { stage: 4, q: 'How did Henry V inspire his hungry men during the close-quarters battle?', options: ['He fought personally in the front line wearing a crowned helm', 'He remained safely aboard a ship off Calais', 'He watched from a nearby hilltop wind-mill', 'He ordered only Welsh archers to engage'], a: 'He fought personally in the front line wearing a crowned helm', explanation: 'Henry risked his own life in hand-to-hand combat beside wounded kin.' },
      { stage: 5, q: 'Why did Henry V issue his controversial order to kill French prisoners late in the afternoon?', options: ['Baggage raid made him fear another attack freed captives inside English lines', 'Parliament forbade English soldiers taking ransoms', 'Prisoners refused to repair muddy roads', 'He wanted to scare Calais defenders'], a: 'Baggage raid made him fear another attack freed captives inside English lines', explanation: 'Tactical fear of an attack from both front and rear prompted the ruthless order.' },
      { stage: 5, q: 'Roughly how many French troops died at Agincourt compared with ~400–600 English?', options: ['Up to 6,000 French dead', 'Equal losses of 500 each', 'Only 80 French dead', '20,000 English against 1,000 French'], a: 'Up to 6,000 French dead', explanation: 'French noble casualties were colossal relative to English losses.' },
      { stage: 5, q: 'What major long-term political prize did victory at Agincourt help Henry V secure by 1420?', options: ['Conquest of Normandy and recognition as heir to France (Treaty of Troyes)', 'Conquest of Scotland under Edward II', 'Abolition of feudal scutage taxes', 'Alliance with Napoleon Bonaparte'], a: 'Conquest of Normandy and recognition as heir to France (Treaty of Troyes)', explanation: 'Agincourt paved the way for England’s conquest of Normandy.' },
      { stage: 5, q: 'Which combination best summarises why England beat France against three-to-one odds?', options: ['Henry’s leadership, mud, narrowed woods, stakes, longbows, and French disunity', 'English gunpowder bombards smashing French horses', 'Double the number of heavy knights in steel plate', 'Secret night landings from Calais ships'], a: 'Henry’s leadership, mud, narrowed woods, stakes, longbows, and French disunity', explanation: 'Terrain, combined weapons, and disciplined command exploited French mistakes.' },
    ],
    exam_practice: {
      q3: {
        comp: 'similarity',
        question: 'Explain one way in which the role of the longbow at Falkirk (1298) was similar to its role at Agincourt (1415).',
        model:
          'At both Falkirk (1298) and Agincourt (1415), English commanders massed large numbers of paid archers to fire rapid volleys of barbed arrows into packed enemy formations—breaking Scottish schiltrons at Falkirk and panicking French cavalry onto stakes at Agincourt.',
        tier_2m:
          'In both battles English kings used lots of longbowmen firing fast arrow storms to damage enemy armies before close combat finished them.',
      },
      q5: {
        question: '‘Henry V’s leadership was the most important reason for the English victory at the Battle of Agincourt in 1415.’ How far do you agree? Explain your answer.',
        stimulus: ['stakes and longbow tactics', 'French tactical mistakes'],
        tier_l1:
          'I agree because Henry V led his soldiers bravely in battle and kept them hopeful even though they were outnumbered and sick.',
        tier_l2:
          'Henry V showed good leadership by advancing to use stakes and longbow tactics, firing thousands of arrows into French horses. However, French tactical mistakes like crowding together in mud and sidelining crossbowmen were also huge reasons why France lost.',
        tier_l4:
          '<p>Henry V’s generalship was the decisive driving force behind England’s 1415 triumph, because his ground selection, bold advance, and tactical unity directly magnified French errors.</p><p>First, Henry V engineered victory through <strong>stakes and longbow tactics</strong>. Knowing ~6,000 archers outnumbered his men-at-arms six to one, he ordered angled oak stakes hammered into the clay and provoked France’s charge by advancing boldly within 250 yards—turning arrow hail and stake barriers into a death trap.</p><p>Second, <strong>French tactical mistakes</strong> undeniably deepened the disaster. Divided nobles ignored command discipline, pushed crossbowmen to the back, charged piecemeal, and crammed heavily armoured footmen so tightly between woods that men suffocated in ankle-deep mud.</p><p>Yet from own knowledge, even muddy bottlenecks required <strong>Henry V’s personal courage and strategic discipline</strong>. After losing men at Harfleur, Henry held starving troops together, dismounted knights beside archers, chose the narrow 900-yard Tramecourt-Agincourt funnel, and fought directly in the crown helm to steady morale.</p><p>Overall, French errors provided the opportunity, yet Henry V’s sharp command and combined longbow tactics ensured ~7,000 sick English soldiers shattered France’s grandest feudal army.</p>',
      },
    },
    four_corners: [
      {
        statement: 'Terrain (wet ploughed mud and narrow woodland) beat the French army at Agincourt more than English longbows did.',
        for_arg: 'Without ankle-deep mud exhausting 80-pound armour and narrow woods stopping flanking, 20,000 French troops would have overwhelmed Henry’s tiny force.',
        against_arg: 'Without 6,000 archers loosing 60,000 arrows a minute from behind stakes, French knights could have walked slowly across the field safely.',
      },
    ],
    standoff: {
      prompt: 'Was Henry V justified in ordering French prisoners executed during the Battle of Agincourt?',
      side_a: 'Tactical necessity — Baggage raids threatened a renewed rear assault while outnumbered.',
      side_b: 'Chivalric outrage — Slaying surrendered prisoners violated medieval laws of noble war.',
    },
    concept_focus: 'Battle of Agincourt (1415): Harfleur campaign, terrain, stakes, longbows, French overcrowding & Henry V',
  },
];

module.exports = { KT1_LESSONS };
