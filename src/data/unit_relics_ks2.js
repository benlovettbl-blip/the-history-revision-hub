/**
 * KS2 Primary Museum Exhibition Archives (12 KS2 Units)
 * Split from unit_relics.js to stay cleanly below the 500 KiB Vite JS chunk ceiling.
 */

export const KS2_UNIT_RELIC_COLLECTIONS = {
  ks2_ww2: {
    unitId: 'ks2_ww2',
    title: 'World War II & The Home Front',
    era: '1933–1945',
    keyStage: 'KS2',
    curatorDebate: {
      title: 'Settle the History Detectives’ Debate: What Helped People Survive World War II Most?',
      prompt:
        'Using these six unseen museum objects instead of official speeches alone, pick one object that supports each claim below—then write your own Museum Label.',
      writtenRecordsTerm: 'official speeches',
      claimA: {
        label: 'Claim A · Clever Wartime Plans & Inventions',
        text: 'Britain stayed safe mainly through smart government planning, new safety gear, firefighting tools, and secret codebreaking machines.',
      },
      claimB: {
        label: 'Claim B · Everyday Kindness, Creativity & Teamwork',
        text: 'Ordinary families, neighbours, toy-makers, and even brave animals kept hope alive through care, recycling, and helping one another.',
      },
      synthesis:
        'Identity cards, baby anti-gas helmets, stirrup pumps, and Enigma rotors protected millions of lives across Britain. Yet these surviving objects prove survival depended just as much on everyday creativity and teamwork—parents stitching Christmas elephant toys from old cloth scraps, street neighbours working side by side with buckets of water, and wartime pigeons and dogs serving alongside families.',
    },
    exhibits: [
      {
        id: 'ks2ww2_01',
        tier: 1,
        lessonIndex: 0,
        name: '1939 National Registration Identity Card',
        date: 'September 1939',
        lessonLink: 'Enquiries 1–2 · Outbreak & Evacuation',
        accreditationCue: 'Complete Enquiry 1 or 2 Quick Recall (60%+) or Quiz',
        image: 'images/ks2_ww2/museum_01_national_registration_card_1939.jpg',
        archive: 'Imperial War Museums, London (D 1887)',
        mysteryClues: [
          { label: 'Cover', value: 'Folded stiff card stamped with the British Royal Coat of Arms' },
          { label: 'Printing', value: 'Bold capital letters: “NATIONAL REGISTRATION IDENTITY CARD”' },
          { label: 'Date', value: 'Issued to every British citizen on 29 September 1939' },
        ],
        mysteryPrompt:
          'Before 1939, British people did not carry identity cards to go shopping or catch a train. Why did the government suddenly hand one of these folded brown cards to every man, woman, and child?',
        hypotheses: [
          {
            id: 'a',
            text: 'A wartime identity card for rationing, evacuation, and security',
            isMatch: true,
            note: 'Spot on — on 29 September 1939 Britain counted every citizen so families could receive ration books, relocate evacuated children safely, and spot spies.',
          },
          {
            id: 'b',
            text: 'A special train ticket printed for children going to Lake Windermere',
            isMatch: false,
            note: 'Look at the printed title: it was a National Registration Identity Card issued to everyone in Britain at the start of the war in 1939.',
          },
          {
            id: 'c',
            text: 'A secret code sheet used inside Bletchley Park Hut 8',
            isMatch: false,
            note: 'Bletchley Park cipher keys were strictly secret; every family kept a National Registration Identity Card in a pocket or handbag.',
          },
        ],
        placard:
          'On 29 September 1939—just weeks after Britain declared war—enumerators knocked on every front door in the country to register the population. Every person received a folded card like this one bearing a unique registration code and their home address. Citizens had to show it to collect their ration book, register evacuated children, or prove who they were to police and wardens.',
        revealHeading: 'What War Maps Miss',
        revealsWhatChroniclesMiss:
          'History books often focus on tanks and planes, yet wartime life on the Home Front began with a tiny cardboard card in every pocket.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'An unused cover photo shows what the card looked like, not how a specific evacuated child felt carrying it.',
        whyItMatters:
          'Shows how quickly everyday British life was organised for war in September 1939.',
      },
      {
        id: 'ks2ww2_02',
        tier: 2,
        lessonIndex: 5,
        name: 'Baby’s Protective Anti-Gas Helmet',
        date: '1939–1940',
        lessonLink: 'Enquiries 1 & 6 · Civil Defence & The Blitz',
        accreditationCue: 'Complete Enquiry 6 Quick Recall (60%+) or Quiz',
        image: 'images/ks2_ww2/museum_02_baby_antigas_helmet_1940.jpg',
        archive: 'Imperial War Museums, London (D 656)',
        mysteryClues: [
          { label: 'Shape', value: 'Padded canvas hood stretched over a light metal frame' },
          { label: 'Front', value: 'Large clear plastic window so a parent could see inside' },
          { label: 'Hose', value: 'Accordion rubber hand-bellows attached to pump fresh filtered air' },
        ],
        mysteryPrompt:
          'Ordinary rubber gas masks did not fit babies or toddlers safely. Look closely at this padded canvas hood lying beside the hospital cot—how did nurses and parents keep a baby breathing clean air inside it?',
        hypotheses: [
          {
            id: 'a',
            text: 'A special wartime cradle built inside an Anderson shelter',
            isMatch: false,
            note: 'Look at the clear plastic window and metal hood frame—it wrapped directly around the baby’s head and shoulders.',
          },
          {
            id: 'b',
            text: 'A leather flying helmet worn by Women’s ATA ferry pilots',
            isMatch: false,
            note: 'Notice the white hospital cots and nurses teaching mothers—this helmet was designed strictly to protect babies under two.',
          },
          {
            id: 'c',
            text: 'A baby’s anti-gas hood where parents pumped clean air inside',
            isMatch: true,
            note: 'Exactly right — babies could not suck air through a heavy mask filter, so an adult squeezed the hand-pump to push clean air gently into the hood.',
          },
        ],
        placard:
          'Standard civilian rubber gas masks could suffocate a tiny baby who lacked the lung strength to draw air through a filter. British engineers invented this hooded Protective Helmet instead. A parent placed the baby’s head and chest inside, sealed the canvas flap around the waist, watched through the clear window, and steadily squeezed a rubber bellows pump to push clean, filtered air inside.',
        revealHeading: 'What Speeches Miss',
        revealsWhatChroniclesMiss:
          'Wartime posters looked brave and confident, while this hospital photograph reveals how carefully nurses and mothers had to prepare for the worst.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Because poison gas bombs were never dropped on British cities, this drill photo shows practice rather than an actual attack.',
        whyItMatters:
          'Brings home the real daily fear of air raids and how engineers adapted safety gear for the youngest children.',
      },
      {
        id: 'ks2ww2_03',
        tier: 3,
        lessonIndex: 7,
        name: 'Hand-Operated Wartime Stirrup Pump',
        date: '1941',
        lessonLink: 'Enquiries 6 & 8 · Blitz Fire-Watchers & Women at War',
        accreditationCue: 'Complete Enquiry 8 Quick Recall (60%+) or Quiz',
        image: 'images/ks2_ww2/museum_03_stirrup_pump_1941.jpg',
        archive: 'Imperial War Museums, London (D 3581)',
        mysteryClues: [
          { label: 'Handle', value: 'Tall metal T-handle above a narrow vertical cylinder' },
          { label: 'Hose', value: 'Long coiled rubber hose assembled by gloved factory workers' },
          { label: 'Teamwork', value: 'Required one person to pump, one to fetch buckets, and one to aim' },
        ],
        mysteryPrompt:
          'These women factory workers are building hundreds of simple hand-pumps with coiled rubber hoses. How did a basic metal pump inside a household water bucket help save whole streets during Blitz fire-bomb raids?',
        hypotheses: [
          {
            id: 'a',
            text: 'A bicycle tyre pump issued to Land Girls driving farm tractors',
            isMatch: false,
            note: 'Look at the heavy 30-foot coiled fire hose and metal stirrup foot-brace—this pump stood inside a bucket of water.',
          },
          {
            id: 'b',
            text: 'A bucket fire pump worked by three neighbours against bombs',
            isMatch: true,
            note: 'Spot on — fire engines could not reach every blazing roof, so street Fire Watchers teamed up in threes to pump water straight onto sparks and wooden beams.',
          },
          {
            id: 'c',
            text: 'A machine pumping rainwater out of London Underground stations',
            isMatch: false,
            note: 'Stirrup pumps pushed water out through a narrow jet or fine spray to put out small roof fires before fire engines arrived.',
          },
        ],
        placard:
          'During the Blitz, enemy bombers dropped thousands of small incendiary fire-bombs designed to burn roofs and attics before fire brigades could arrive. Every British street formed Fire-Watcher teams armed with a cheap stirrup pump. One person held the pump steady in a bucket of water, a second pumped the handle up and down, and a third crawled forward to spray the flames.',
        revealHeading: 'What Official Chronicles Miss',
        revealsWhatChroniclesMiss:
          'Newsreels often praised big fire engines, while this factory workbench shows both women war workers and ordinary neighbours keeping fires at bay.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A factory assembly photograph shows how pumps were built, not the smoke and danger faced by street Fire Watchers at night.',
        whyItMatters:
          'Shows how everyday neighbourhood teamwork and women’s factory work saved British homes during the Blitz.',
      },
      {
        id: 'ks2ww2_04',
        tier: 4,
        lessonIndex: 6,
        name: '“Make-Do and Mend” Recycled Christmas Elephant Toy',
        date: 'December 1943',
        lessonLink: 'Enquiry 7 · Rationing & Make-Do and Mend',
        accreditationCue: 'Complete Enquiry 7 Quick Recall (60%+) or Quiz',
        image: 'images/ks2_ww2/museum_04_makedo_christmas_dolls_1943.jpg',
        archive: 'Imperial War Museums, London (D 17282)',
        mysteryClues: [
          { label: 'Design', value: 'Stuffed cloth mother elephant holding a tiny baby elephant' },
          { label: 'Clothing', value: 'Patterned cotton apron skirt stitched from leftover dress scraps' },
          { label: 'Occasion', value: 'Made in December 1943 when toy shops had almost empty shelves' },
        ],
        mysteryPrompt:
          'By Christmas 1943, factories were busy making war supplies and new plastic or wooden toys were nearly impossible to buy. What does this handmade cloth elephant toy reveal about families during rationing?',
        hypotheses: [
          {
            id: 'a',
            text: 'An expensive luxury doll imported from Paris before 1939',
            isMatch: false,
            note: 'Look closely at the simple hand-sewn elephant ears and recycled floral apron—this was photographed in London in 1943 as wartime recycling.',
          },
          {
            id: 'b',
            text: 'Parents recycled old cloth scraps into Christmas toys',
            isMatch: true,
            note: 'Yes — under the “Make-Do and Mend” campaign, families turned old curtains, jumper wool, and dress offcuts into beloved handmade toys.',
          },
          {
            id: 'c',
            text: 'A lucky mascot carried by RAF pilots inside Spitfire cockpits',
            isMatch: false,
            note: 'This toy was crafted by civilians for children’s Christmas stockings when shop shelves were bare.',
          },
        ],
        placard:
          'Clothes were strictly rationed with coupons from 1941, and toy factories switched over to making wartime equipment. To give children a happy Christmas in 1943, British parents, grandparents, and women’s clubs joined the “Make-Do and Mend” campaign. Using leftover cotton curtain scraps, worn blankets, and old buttons, they stitched clever toys like this mother-and-baby elephant.',
        revealHeading: 'What Ration Books Miss',
        revealsWhatChroniclesMiss:
          'Ration coupons tell us what families could not buy, while a handmade stuffed elephant shows the love and imagination that filled the gap.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A single studio photograph preserves one toy’s design, though we do not know the name of the child who unwrapped it on Christmas morning.',
        whyItMatters:
          'Connects food and clothes rationing directly to children’s real memories of wartime childhood.',
      },
      {
        id: 'ks2ww2_05',
        tier: 5,
        lessonIndex: 8,
        name: 'Exploded Enigma Cipher Rotor Wheel',
        date: '1940–1945',
        lessonLink: 'Enquiry 9 · Bletchley Park Codebreakers',
        accreditationCue: 'Complete Enquiry 9 Quick Recall (60%+) or Quiz',
        image: 'images/ks2_ww2/museum_05_enigma_wired_rotor_cc0.jpg',
        archive: 'National Cryptologic Museum (Public Domain / CC0)',
        mysteryClues: [
          { label: 'Ring', value: 'Silver alphabet or number wheel marked clearly 01 to 26' },
          { label: 'Inside', value: 'Tangled bundle of green copper wires linking two sides in secret paths' },
          { label: 'Pins', value: 'Twenty-six tiny brass spring pins around the notched black wheel' },
        ],
        mysteryPrompt:
          'This palm-sized metal wheel looks like part of an old clock, yet cracking the secret inside its tangled green wires changed the course of World War II. Why did every single click of this wheel create such a huge puzzle for Bletchley Park?',
        hypotheses: [
          {
            id: 'a',
            text: 'A bicycle gear wheel made in Birmingham to save wartime petrol',
            isMatch: false,
            note: 'Look at the 26 numbered positions and delicate green electrical wires—each wire scrambled a typed letter into another letter.',
          },
          {
            id: 'b',
            text: 'A film reel from a London cinema newsreel projector in 1941',
            isMatch: false,
            note: 'Those 26 brass pins and internal wires belonged inside a German Enigma cipher machine.',
          },
          {
            id: 'c',
            text: 'An Enigma wheel that changed the secret letter code on each press',
            isMatch: true,
            note: 'Spot on — every time an operator pressed a key, the rotor clicked forward one notch, scrambling the electrical path into billions of changing combinations.',
          },
        ],
        placard:
          'Inside a German Enigma machine, three or four rotors like this sat side by side. Each rotor carried 26 brass pins connected through a maze of hidden wires. Every time a key was pressed, the first wheel turned one step—meaning typing “AAA” produced three completely different secret letters. Codebreakers at Bletchley Park used maths, captured rotors, and spinning Bombe machines to crack those daily settings.',
        revealHeading: 'What Maps Miss',
        revealsWhatChroniclesMiss:
          'Battlefield maps show where ships sailed, while this single exposed rotor reveals the invisible battle of brains and electrical maths behind the scenes.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Inspecting one rotor shows how the Enigma scrambled letters, not the huge teamwork of thousands of WRNS women and mathematicians who broke it.',
        whyItMatters:
          'Makes Alan Turing and Bletchley Park’s codebreaking puzzle concrete and visual for young detectives.',
      },
      {
        id: 'ks2ww2_06',
        tier: 6,
        lessonIndex: null,
        isSynthesisExhibit: true,
        name: 'The PDSA Dickin Medal (“We Also Serve”)',
        date: 'Instituted December 1943',
        lessonLink: 'Hidden History · Courage Beyond Soldiers',
        accreditationCue: 'Settle the History Detectives’ Debate below or finish a unit quiz',
        image: 'images/ks2_ww2/museum_06_pdsa_dickin_medal_ogl.jpg',
        archive: 'Museum of London / Portable Antiquities Scheme (OGL v1.0)',
        mysteryClues: [
          { label: 'Ribbon', value: 'Green, dark brown, and pale-blue striped ribbon representing water, earth, and sky' },
          { label: 'Words', value: 'Embossed laurel wreath reading “For Gallantry” and “WE ALSO SERVE”' },
          { label: 'Rule', value: 'Awarded 54 times in World War II—yet NO human soldier was ever allowed to win it' },
        ],
        mysteryPrompt:
          'This bronze bravery medal was created in Britain in 1943 and carries the words “For Gallantry” and “WE ALSO SERVE”. Yet no human general, pilot, or sailor could ever earn it. Who won it—and what does it change about how we remember World War II?',
        hypotheses: [
          {
            id: 'a',
            text: 'A wartime bravery medal won by heroic animals, not soldiers',
            isMatch: true,
            note: 'Brilliant — Maria Dickin created this medal for animals who saved human lives in wartime: 32 messenger pigeons (such as GI Joe and Paddy), 18 dogs (including Rip who sniffed out Blitz survivors), 3 police horses, and Simon the ship’s cat.',
          },
          {
            id: 'b',
            text: 'A prize given to British school gardens growing large cabbages',
            isMatch: false,
            note: 'Notice the words “For Gallantry” and the green, brown, and blue ribbon standing for sea, land, and air service.',
          },
          {
            id: 'c',
            text: 'A medal awarded exclusively to top-secret Bletchley codebreakers',
            isMatch: false,
            note: 'Codebreakers were sworn to secrecy for decades; this medal honoured brave animals on the Home Front and battlefields.',
          },
        ],
        placard:
          'Founded in 1943 by animal charity pioneer Maria Dickin, the PDSA Dickin Medal is often called the animals’ Victoria Cross. During World War II, messenger pigeons flew coded SOS messages across storms, rescue dogs like Rip pulled trapped families out of bombed Blitz rubble, and horses kept calm beside firefighters. Awarded 54 times between 1943 and 1949, it reminds us that courage and teamwork reached every corner of wartime life.',
        revealHeading: 'What Official Medals Miss',
        revealsWhatChroniclesMiss:
          'Military medals list commanders and regiments, while “We Also Serve” celebrates the rescue dogs, carrier pigeons, and everyday helpers who saved lives at home.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A medal honours extraordinary moments of bravery, though millions of ordinary pets and working animals also comforted families quietly without ever winning a medal.',
        whyItMatters:
          'Completes the unit with an unforgettable story of wartime loyalty, empathy, and teamwork.',
      },
    ],
  },
  ks2_stone_to_iron_age: {
    "unitId": "ks2_stone_to_iron_age",
    "title": "Stone Age to Iron Age Britain",
    "era": "c. 800,000 BC–AD 43",
    "keyStage": "KS2",
    "curatorDebate": {
      "title": "Settle the History Detectives’ Debate: What Shaped Prehistoric Britain Most?",
      "prompt": "Using these six unseen museum finds instead of big monuments and hillforts alone, pick one object that supports each claim below—then write your own Museum Label.",
      "writtenRecordsTerm": "big monuments and hillforts",
      "claimA": {
        "label": "Claim A · Sacred Beliefs, Rituals & Treasured Power",
        "text": "Prehistoric Britons poured their greatest skill into shared beliefs, sacred symbols, and glittering treasures that marked special people and ceremonies."
      },
      "claimB": {
        "label": "Claim B · Everyday Craft, Art & Clever Making",
        "text": "Ordinary artists, stone-carvers, and metalworkers shaped prehistoric life just as much through patient daily craft, storytelling art, and finely made personal objects."
      },
      "synthesis": "Huge monuments like Stonehenge and Maiden Castle show communities working together on a grand scale. Yet these six small museum treasures prove prehistoric Britain was rich in imagination and craft too—from Ice Age hunters scratching a horse onto a cave rib and Neolithic carvers shaping palm-sized stone balls and chalk drums, to Bronze Age goldsmiths hammering corrugated cups and sun pendants and Iron Age smiths swirling spirals onto bronze mirrors."
    },
    "exhibits": [
      {
        "id": "ks2_s2i_01",
        "tier": 1,
        "lessonIndex": 0,
        "name": "Creswell Crags Engraved Horse Bone (“The Ochre Horse”)",
        "date": "c. 10,500 BC",
        "lessonLink": "Enquiry 1 · Ice Age Hunters & Doggerland",
        "accreditationCue": "Complete Enquiry 1 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_stone_to_iron_age/museum/museum_01_creswell_horse_rib.jpg",
        "archive": "The British Museum, London (Palart.855)",
        "mysteryClues": [
          {
            "label": "Material",
            "value": "Smooth pale animal rib bone found deep inside Robin Hood Cave at Creswell Crags"
          },
          {
            "label": "Marks",
            "value": "Fine lines scratched with a sharp flint point showing a wild horse’s head and mane"
          },
          {
            "label": "Age",
            "value": "Carved around 12,500 years ago—Britain’s oldest known animal picture"
          }
        ],
        "mysteryPrompt": "Inside a dark Ice Age cave at Creswell Crags, someone sat by firelight with a sliver of flint and scratched faint lines into this flat rib bone. Why does this small piece of bone amaze archaeologists today?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A Roman soldier’s tally stick used to count shields at Hadrian’s Wall",
            "isMatch": false,
            "note": "Look closely at the scratched mane and horse muzzle—this rib bone comes from an Ice Age cave over 10,000 years before Rome."
          },
          {
            "id": "b",
            "text": "Britain’s oldest Ice Age drawing, carved onto bone with flint",
            "isMatch": true,
            "note": "Spot on — excavated in Robin Hood Cave in 1876, this horse head engraving is the oldest piece of animal art ever found in Britain."
          },
          {
            "id": "c",
            "text": "A Neolithic wooden flute buried beneath Stonehenge’s sarsen stones",
            "isMatch": false,
            "note": "Notice there are no finger holes for music—someone carefully engraved a wild horse onto an animal rib bone with flint."
          }
        ],
        "placard": "Excavated in 1876 inside Robin Hood Cave at Creswell Crags in Derbyshire, this small rib bone carries the oldest figurative animal carving ever found in Britain. Using a razor-sharp flint blade, an Ice Age hunter-gatherer carefully incised the upright mane, arched neck, eye, and muzzle of a wild horse. Traces of reddish ochre dust clung to the cave floor, giving the carving its nickname.",
        "revealHeading": "What Flint Tools Miss",
        "revealsWhatChroniclesMiss": "Chipped handaxes show how Ice Age people hunted to stay alive, while this tiny horse engraving shows they also noticed beauty, told stories, and made art.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "We can see the skilled strokes of the flint tool, though nobody knows whether the artist carved the horse for good luck before a hunt, teaching, or fun.",
        "whyItMatters": "Proves Ice Age Britons living in caves at Creswell Crags created expressive animal art over 12,000 years ago."
      },
      {
        "id": "ks2_s2i_02",
        "tier": 2,
        "lessonIndex": 1,
        "name": "Neolithic Multi-Knobbed Carved Stone Ball",
        "date": "c. 3200–2500 BC",
        "lessonLink": "Enquiry 2 · The First Farmers & Skara Brae",
        "accreditationCue": "Complete Enquiry 2 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_stone_to_iron_age/museum/museum_02_neolithic_carved_stone_ball.jpg",
        "archive": "The British Museum, London (Prehistoric Europe Gallery, Room 51)",
        "mysteryClues": [
          {
            "label": "Size",
            "value": "Fits neatly in the palm of one hand—about the size of a tennis ball"
          },
          {
            "label": "Surface",
            "value": "Dozens of smooth rounded bumps carefully pecked out of hard dark stone"
          },
          {
            "label": "Origin",
            "value": "Part of a mystery group of over 500 carved stone balls found mainly in Scotland"
          }
        ],
        "mysteryPrompt": "Neolithic people spent weeks grinding hard rock with sand and stone hammers—without any metal tools—to shape this palm-sized sphere covered in neat rounded knobs. Why did Stone Age farmers in Scotland spend so long making objects like this?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A rough slingstone thrown from Iron Age hillforts like Maiden Castle",
            "isMatch": false,
            "note": "Slingstones were quick, smooth river pebbles—nobody spent weeks carving neat symmetrical knobs onto a stone only to hurl it away."
          },
          {
            "id": "b",
            "text": "A Bronze Age stone mould used to cast flat copper axe heads",
            "isMatch": false,
            "note": "Look at the round bumpy surface: this is a solid carved ball from Neolithic Scotland, long before metal-casting moulds arrived."
          },
          {
            "id": "c",
            "text": "A prized Neolithic stone symbol passed around during ceremonies",
            "isMatch": true,
            "note": "Yes — these carefully shaped Scottish spheres show zero battle chips, so archaeologists think elders held them as badges of pride or ceremony."
          }
        ],
        "placard": "Over 500 carved stone balls—known as petrospheres—have been found across Scotland, including in Neolithic houses like Skara Brae on Orkney. Makers used harder cobbles and wet sand to peck and polish tough rock into neat balls with anywhere from three to more than a hundred bosses. None show heavy battle damage, so archaeologists think elders or community leaders held them as symbols of pride, status, or meeting rituals.",
        "revealHeading": "What Stone Houses Miss",
        "revealsWhatChroniclesMiss": "Stone beds and hearths show how Skara Brae families stayed warm, while this painstakingly carved ball hints at art, ceremony, and pride.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "With no written rules surviving from 3000 BC, historians still debate whether these balls were leadership badges, rolling weights, or ritual objects.",
        "whyItMatters": "Shows the patience, geometry, and mysterious traditions of Britain’s earliest farming villages."
      },
      {
        "id": "ks2_s2i_03",
        "tier": 3,
        "lessonIndex": 2,
        "name": "The Folkton Drums (Carved Chalk Cylinders)",
        "date": "c. 2600–2000 BC",
        "lessonLink": "Enquiry 3 · Secrets of Stonehenge",
        "accreditationCue": "Complete Enquiry 3 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_stone_to_iron_age/museum/museum_03_folkton_chalk_drums.jpg",
        "archive": "The British Museum, London (1893,1228.15–17)",
        "mysteryClues": [
          {
            "label": "Material",
            "value": "Three solid drums carved out of soft white Yorkshire chalk"
          },
          {
            "label": "Carvings",
            "value": "Swirling spirals on top and wide staring eyebrows and eyes on the sides"
          },
          {
            "label": "Findspot",
            "value": "Buried beside a Neolithic child’s grave at Folkton in East Yorkshire"
          }
        ],
        "mysteryPrompt": "Despite their name, these three solid white cylinders cannot be beaten to make music. Look closely at the carved spirals and wide staring eyes on their sides—what secrets do archaeologists think these chalk “drums” hold?",
        "hypotheses": [
          {
            "id": "a",
            "text": "Solid chalk sculptures with patterns linked to Stonehenge makers",
            "isMatch": true,
            "note": "Spot on — their carvings match Neolithic art across Britain, and their sizes even match the measuring unit used to build Stonehenge!"
          },
          {
            "id": "b",
            "text": "Hollow clay porridge pots from Must Farm’s burnt river roundhouses",
            "isMatch": false,
            "note": "Look closely at the white chalk cylinders: they are solid carved chalk from Yorkshire around 2500 BC, not burnt Bronze Age clay pots."
          },
          {
            "id": "c",
            "text": "Roman stone mile-markers placed along straight cobbled British roads",
            "isMatch": false,
            "note": "These tiny drums carry prehistoric spiral and eyebrow art from the age of Stonehenge—over 2,000 years before Roman roads."
          }
        ],
        "placard": "Discovered in 1889 inside a child’s burial mound at Folkton in East Yorkshire, these three solid chalk cylinders were carved around the same time builders raised the giant stones at Stonehenge. Their zigzags, cross-hatching, and spirals match patterns carved in stone tombs from Orkney to Ireland. Amazingly, recent studies show the circumferences of the three drums divide neatly into the exact measuring unit used at Stonehenge!",
        "revealHeading": "What Giant Stones Miss",
        "revealsWhatChroniclesMiss": "Standing circles show huge teamwork outdoors, while these delicate chalk drums reveal shared symbols and measuring traditions linking communities hundreds of miles apart.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "Seeing the eyebrow faces and spirals tells us what symbols mattered to Neolithic people, not the exact story or blessing spoken at the child’s funeral.",
        "whyItMatters": "Connects Stonehenge’s builders with shared art, measurement, and care across Neolithic Britain."
      },
      {
        "id": "ks2_s2i_04",
        "tier": 4,
        "lessonIndex": 3,
        "name": "The Ringlemere Early Bronze Age Gold Cup",
        "date": "c. 1700–1500 BC",
        "lessonLink": "Enquiry 4 · Bronze Age & Beaker People",
        "accreditationCue": "Complete Enquiry 4 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_stone_to_iron_age/museum/museum_04_ringlemere_gold_cup.jpg",
        "archive": "The British Museum, London (2003,0501.1) / Portable Antiquities Scheme",
        "mysteryClues": [
          {
            "label": "Metal",
            "value": "Thin ribbed sheet beaten out of a single precious lump of solid gold"
          },
          {
            "label": "Handle",
            "value": "Broad strap handle attached near the rim with diamond-shaped rivets"
          },
          {
            "label": "Damage",
            "value": "Squashed sideways like an accordion after 3,500 years under farm soil"
          }
        ],
        "mysteryPrompt": "A metal-detectorist spotted a gleam in a Kent ploughed field in 2001 and pulled out this crumpled yellow cup. Even battered and bent, why is this object one of the greatest wonders of Britain’s Early Bronze Age?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A clay Bell Beaker drinking mug shaped on a potter’s wheel",
            "isMatch": false,
            "note": "Look at the gleaming metal and wavy beaten ribs—this is solid gold, not clay pottery."
          },
          {
            "id": "b",
            "text": "A rare ritual cup beaten from one piece of gold, hit by ploughs",
            "isMatch": true,
            "note": "Exactly right — a Bronze Age master goldsmith hammered it from one lump of gold before modern farm ploughs squashed it underground."
          },
          {
            "id": "c",
            "text": "An Iron Age chariot hub-cap made for a Celtic hillfort commander",
            "isMatch": false,
            "note": "Look at the handle and flared rim at the top: it is a ceremonial Early Bronze Age drinking cup dating to around 1700–1500 BC."
          }
        ],
        "placard": "Crafted around 1700–1500 BC, this cup was hammered from a single solid nugget of gold into wavy horizontal ribs—a rare technique shared with goldsmiths across the English Channel. Only a handful of Early Bronze Age gold cups survive in all of Europe. Buried beside a monumental barrow at Ringlemere in Kent, it was squashed flat by modern farm ploughs before metal-detectorist Cliff Bradshaw discovered it in 2001.",
        "revealHeading": "What Graves Miss",
        "revealsWhatChroniclesMiss": "Skeletons show who was buried with weapons, while a beaten gold cup proves British Bronze Age metalworkers mastered extraordinary skill and cross-Channel links.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "Plough damage twisted the cup’s shape and disturbed the soil around it, making it harder to tell whether it was buried with a chief or left as a shrine gift.",
        "whyItMatters": "Highlights Early Bronze Age goldsmith mastery and long-distance prestige across southern Britain."
      },
      {
        "id": "ks2_s2i_05",
        "tier": 5,
        "lessonIndex": 4,
        "name": "The Shropshire Sun Pendant (Late Bronze Age Bulla)",
        "date": "c. 1000–750 BC",
        "lessonLink": "Enquiry 5 · Must Farm — “Britain’s Pompeii”",
        "accreditationCue": "Complete Enquiry 5 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_stone_to_iron_age/museum/museum_05_shropshire_sun_pendant.jpg",
        "archive": "The British Museum, London / Portable Antiquities Scheme (HESH-43148A)",
        "mysteryClues": [
          {
            "label": "Shape",
            "value": "D-shaped hollow gold pendant—only 4.7 cm across—with loop tubes at each corner"
          },
          {
            "label": "Patterns",
            "value": "Tiny hatched triangles and curved arcs shining like rising sunbeams"
          },
          {
            "label": "Era",
            "value": "Found in wet Shropshire ground from the exact era of Must Farm (c. 1000–750 BC)"
          }
        ],
        "mysteryPrompt": "Tiny enough to sit on a child’s palm, this hollow gold jewel dates to around 1000–750 BC—the very centuries when families lived in stilt houses at Must Farm. What do its glowing sun-ray patterns and boggy hiding place suggest?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A Late Bronze Age sun pendant with delicate lines on thin gold",
            "isMatch": true,
            "note": "Spot on — called a bulla, this 3,000-year-old jewel shows sun-ray geometry carved onto paper-thin gold without any magnifying glass."
          },
          {
            "id": "b",
            "text": "A heavy iron neck-collar worn by Celtic warriors at Maiden Castle",
            "isMatch": false,
            "note": "Look at its size and bright yellow glow: it is a tiny Late Bronze Age gold pendant hung on a cord, not an iron Iron Age collar."
          },
          {
            "id": "c",
            "text": "A Roman emperor’s gold coin stamped in London after AD 43 invasion",
            "isMatch": false,
            "note": "Notice the two hanging tubes at the top corners and geometric triangles—it was worn as a sacred Late Bronze Age pendant long before Rome."
          }
        ],
        "placard": "Discovered in the Shropshire Marches in 2018, this D-shaped gold pendant—called a bulla—dates to 1000–750 BC, the Late Bronze Age world of Must Farm and Flag Fen. Without any magnifying glasses, a master craftworker engraved razor-sharp triangles and curved sun-arcs onto hollow sheet gold. Like bronze swords and shields at Flag Fen, precious objects were often placed in watery bogs as sacred gifts.",
        "revealHeading": "What Stilt Villages Miss",
        "revealsWhatChroniclesMiss": "Burnt pots and eel traps show everyday village life at Must Farm, while this miniature sun pendant reveals the glowing artistry and sky beliefs of the same era.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "X-rays showed dark earthy clay packed inside the hollow gold, though scientists cannot be sure whether the smith put it there to shape the gold or if wet peat slipped in later.",
        "whyItMatters": "Connects Late Bronze Age craftsmanship with sacred wetland offerings across Britain."
      },
      {
        "id": "ks2_s2i_06",
        "tier": 6,
        "lessonIndex": 5,
        "isSynthesisExhibit": true,
        "name": "The Desborough Engraved Celtic Bronze Mirror",
        "date": "c. 50 BC–AD 50",
        "lessonLink": "Hidden History · Enquiry 6 · Iron Age Celts & Hillforts",
        "accreditationCue": "Complete Enquiry 6 Quick Recall (60%+) or finish the unit debate",
        "image": "images/ks2_stone_to_iron_age/museum/museum_06_desborough_bronze_mirror.jpg",
        "archive": "The British Museum, London (1924,0109.1)",
        "mysteryClues": [
          {
            "label": "Two Sides",
            "value": "Front side polished bright to reflect a face; back side covered in swirling art"
          },
          {
            "label": "Handle",
            "value": "Cast bronze handle shaped like curving Celtic loops and trumpet rings"
          },
          {
            "label": "Detail",
            "value": "Hundreds of tiny crisscross hatched lines etched with compass-like precision"
          }
        ],
        "mysteryPrompt": "Found by ironstone diggers in Northamptonshire in 1908, this gleaming bronze circle is NOT a warrior’s shield or weapon. Look closely at the swirling trumpet curves and looped handle—what was it used for, and how does it change our picture of Iron Age Britons?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A small Celtic shield carried into battle against Roman soldiers",
            "isMatch": false,
            "note": "Look at the ornate bottom loop handle for holding in one hand—this delicate engraved bronze disc was a mirror, not battle armour."
          },
          {
            "id": "b",
            "text": "A Bronze Age frying pan discovered in the burnt ruins of Must Farm",
            "isMatch": false,
            "note": "Notice the swirling Celtic La Tène patterns on the back and polished front—it is an Iron Age mirror from around 50 BC–AD 50."
          },
          {
            "id": "c",
            "text": "An Iron Age bronze mirror showing peaceful everyday Celtic artistry",
            "isMatch": true,
            "note": "Brilliant — Roman writers often called Britons “barbarians”, yet this mirror proves Celtic craftworkers made breathtaking personal luxury."
          }
        ],
        "placard": "Dated to c. 50 BC–AD 50, the Desborough Mirror is one of the finest works of Celtic art ever found in Britain. The front was rubbed to a bright golden reflection so its owner could check hair, braids, or face paint, while the back bursts with swirling La Tène spirals filled in with tiny compass-planned basket hatching. Roman writers called Iron Age Britons “barbarians”, yet this mirror proves Celtic workshops produced breathtaking beauty and personal luxury.",
        "revealHeading": "What Hillfort Walls Miss",
        "revealsWhatChroniclesMiss": "Hillfort ditches and horned helmets highlight fighting and defence, while this mirror reveals daily grooming, pride, and brilliant Celtic geometry.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "Quarry workers dug the mirror up in 1908 without recording the grave around it, so we do not know the name or life story of the person who held it.",
        "whyItMatters": "Refutes the myth of “primitive” Iron Age life and crowns the unit with unforgettable Celtic craftsmanship."
      }
    ]
  },
  ks2_ancient_egypt: {
    "unitId": "ks2_ancient_egypt",
    "title": "Ancient Egypt",
    "era": "c. 3500–30 BC",
    "keyStage": "KS2",
    "curatorDebate": {
      "title": "Settle the History Detectives’ Debate: What Built Ancient Egypt’s 3,000-Year Story?",
      "prompt": "Using these six unseen museum objects instead of temple carvings and royal statues alone, pick one object that supports each claim below—then write your own Museum Label.",
      "writtenRecordsTerm": "temple carvings and royal statues",
      "claimA": {
        "label": "Claim A · Powerful Pharaohs & Sacred Beliefs",
        "text": "Ancient Egypt lasted three thousand years because powerful pharaohs, priests, and temple builders shaped every kingdom with royal monuments and protective magic."
      },
      "claimB": {
        "label": "Claim B · Everyday Hands, River Life & Ordinary People",
        "text": "Ordinary potters, quarry workers, scribes, and grieving mourners kept Egypt alive every day through skilled craft, hard work, and care for one another."
      },
      "synthesis": "Royal monuments like Hatshepsut’s buried adze and turquoise Wedjat charms prove how deeply pharaohs and temple beliefs united Egypt. Yet these six museum finds reveal that everyday hands built that world too—Predynastic potters painting Nile boats before any pharaoh ruled, Old Kingdom masons swinging worn wooden mallets, scribes grinding red and black ink, and mourners weaving spring wildflowers for Tutankhamun’s funeral feast."
    },
    "exhibits": [
      {
        "id": "ks2egypt_01",
        "tier": 1,
        "lessonIndex": 0,
        "name": "Predynastic Decorated Pottery Jar with Nile Boat",
        "date": "c. 3500–3300 BC",
        "lessonLink": "Enquiry 1 · Four River Cradles & The Gift of the Nile",
        "accreditationCue": "Complete Enquiry 1 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_ancient_egypt/museum/museum_01_predynastic_boat_jar_met_cc0.jpg",
        "archive": "The Metropolitan Museum of Art, New York (20.2.10)",
        "mysteryClues": [
          {
            "label": "Material",
            "value": "Rounded golden clay pot (30 cm tall) painted with dark reddish-brown lines"
          },
          {
            "label": "Picture",
            "value": "A long curved boat with dozens of oars, two square cabins, and standing people"
          },
          {
            "label": "Scenery",
            "value": "Zig-zag water bands, pointed desert hills, wild ibexes, and wading flamingos"
          }
        ],
        "mysteryPrompt": "This clay jar was baked around 3500–3300 BC—hundreds of years before King Narmer united Egypt and long before any stone pyramid existed. What does the lively boat painted around its belly tell us about the earliest Nile villages?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A king’s golden honey jar buried beside the Great Sphinx",
            "isMatch": false,
            "note": "Look at the plain baked clay and early reddish paint—this pot dates to c. 3500–3300 BC, nearly a thousand years before the Great Sphinx was carved."
          },
          {
            "id": "b",
            "text": "A cooking pot brought from Ancient Sumer in a backpack",
            "isMatch": false,
            "note": "Check the painted scenery: Nile flamingos, desert ibexes, and a many-oared Egyptian river boat show local life right beside the River Nile."
          },
          {
            "id": "c",
            "text": "Early river villagers painted Nile boats before pharaohs",
            "isMatch": true,
            "note": "Spot on — even before Egypt had pharaohs or cities, skilled potters shaped desert marl clay and painted busy Nile boats carrying people, cargo, and tall standards along the river."
          }
        ],
        "placard": "Shaped around 3500–3300 BC during Egypt’s Predynastic period, this pale marl-clay jar (30 cm tall) was painted before King Narmer wore the Double Crown. Around its sides glide multi-oared Nile boats with twin cabins, human figures, and a palm frond at the prow, framed by wavy river lines, desert triangles, horned ibexes, and rows of long-legged flamingos.",
        "revealHeading": "What Royal Lists Miss",
        "revealsWhatChroniclesMiss": "Later pharaohs carved king lists starting with Narmer, yet this painted jar proves Egyptians already mastered river boats, trade, and vivid art centuries earlier.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "A painted burial jar shows what boats and wildlife villagers celebrated, though it cannot tell us the exact words or songs rowers chanted on the water.",
        "whyItMatters": "Shows how the River Nile connected villages into a thriving culture long before the first pyramids."
      },
      {
        "id": "ks2egypt_02",
        "tier": 2,
        "lessonIndex": 1,
        "name": "Old Kingdom Builder’s Wooden Mallet",
        "date": "c. 2649–2100 BC",
        "lessonLink": "Enquiry 2 · Pyramids of Giza & The Great Sphinx",
        "accreditationCue": "Complete Enquiry 2 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_ancient_egypt/museum/museum_02_old_kingdom_mallet_met_cc0.jpg",
        "archive": "The Metropolitan Museum of Art, New York (97.4.65)",
        "mysteryClues": [
          {
            "label": "Shape",
            "value": "One-piece carved hardwood tool (27.5 cm long) with a thick rounded head and narrow handle"
          },
          {
            "label": "Damage",
            "value": "Deep dents, gouges, and splintered wood chewed into the rounded top"
          },
          {
            "label": "Age",
            "value": "Dated to Egypt’s Old Kingdom—the exact era of the great stone pyramids"
          }
        ],
        "mysteryPrompt": "Old Kingdom builders had no iron hammers, steel cranes, or power drills. Look closely at the battered, chewed-up head of this 4,500-year-old wooden club—what tough daily job left those deep marks?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A wooden mallet used to hammer stone chisels",
            "isMatch": true,
            "note": "Exactly right — masons swung heavy hardwood mallets like this thousands of times a day to drive soft copper chisels and wooden wedges into limestone blocks."
          },
          {
            "id": "b",
            "text": "A smooth rolling pin used by palace bakers to flatten wheat dough",
            "isMatch": false,
            "note": "Notice the narrow hand-grip at the bottom and the deep splintered dents across the thick head—dough never battered hard wood like that!"
          },
          {
            "id": "c",
            "text": "A royal sceptre carried inside Tutankhamun’s funeral procession",
            "isMatch": false,
            "note": "Royal sceptres gleamed with gold and precious stones, and Tutankhamun lived over a thousand years after this Old Kingdom tool."
          }
        ],
        "placard": "Carved from a single dense piece of wood during Egypt’s Old Kingdom (c. 2649–2100 BC), this 27.5 cm mason’s mallet survives with every dent and splinter intact. Quarry workers and stone-dressers gripped the slim lower handle and brought the heavy rounded head crashing down onto copper chisels and wooden wedges to split and smooth giant limestone blocks.",
        "revealHeading": "What Grand Pyramids Miss",
        "revealsWhatChroniclesMiss": "Tourists admire the gleaming smooth sides of Giza’s pyramids, while a scarred wooden mallet lets us feel the sore arms and steady rhythm of ordinary stone-dressers.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "A battered wooden mallet proves how masons struck chisels by hand, yet one tool cannot show how teams hauled multi-tonne blocks up mud-brick ramps.",
        "whyItMatters": "Makes Old Kingdom engineering real by showing the simple muscle-powered tools behind giant monuments."
      },
      {
        "id": "ks2egypt_03",
        "tier": 3,
        "lessonIndex": 2,
        "name": "Wooden Scribe’s Palette with Red & Black Ink and Reed Brushes",
        "date": "c. 1002–1000 BC",
        "lessonLink": "Enquiry 3 · Scribes, Hieroglyphs & Everyday Life",
        "accreditationCue": "Complete Enquiry 3 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_ancient_egypt/museum/museum_03_scribe_palette_brushes_met_cc0.jpg",
        "archive": "The Metropolitan Museum of Art, New York (47.123a–g)",
        "mysteryClues": [
          {
            "label": "Colours",
            "value": "Two solid paint blocks at one end—one jet black, one bright brick-red"
          },
          {
            "label": "Tools",
            "value": "Thin dried river reeds tucked inside a long wooden slot down the middle"
          },
          {
            "label": "Writing",
            "value": "Tiny carved hieroglyphs running neatly along the wooden side edge"
          }
        ],
        "mysteryPrompt": "This sleek 48 cm wooden board belonged to a real Egyptian temple scribe. Why did its owner carry solid red and black cakes of ink—instead of liquid ink bottles—and why tuck slim river reeds inside the centre slot?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A carpenter’s flat wooden ruler marked in royal cubits",
            "isMatch": false,
            "note": "Look at the thick black and red ink cakes on the left end and the narrow reed pens—this was a writing kit, not a measuring stick."
          },
          {
            "id": "b",
            "text": "A scribe’s ink tray with red and black paint and reed pens",
            "isMatch": true,
            "note": "Spot on — scribes dipped chewed reed brushes in water to wet the black soot cake for main writing and the red-ochre cake for titles, dates, and special warnings."
          },
          {
            "id": "c",
            "text": "A painted wooden game board with ivory pieces for playing Senet",
            "isMatch": false,
            "note": "Senet boards have a 30-square grid; this board has ink wells and a sliding pen holder for writing on papyrus scrolls."
          }
        ],
        "placard": "Carved from pale wood nearly half a metre long and inscribed for Smendes II, a High Priest of Amun at Thebes (c. 1002–1000 BC), this complete scribe’s palette still holds its original black carbon-soot cake, brick-red ochre cake, and slender rush pens. Scribes chewed the reed tips to soften the fibres like tiny paintbrushes, wet a cake with Nile water, and wrote neat columns across papyrus.",
        "revealHeading": "What Papyrus Scrolls Miss",
        "revealsWhatChroniclesMiss": "Finished scrolls look effortless in museum cases, whereas a dusty wooden palette shows the practical pocket pencil-case every Egyptian scribe carried to work.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "A High Priest’s inscribed palette proves how wealthy trained scribes worked, not whether village farmers could read or write a single sign.",
        "whyItMatters": "Connects how hieroglyphs and medical scrolls were physically written using river reeds and mineral inks."
      },
      {
        "id": "ks2egypt_04",
        "tier": 4,
        "lessonIndex": 3,
        "name": "Faience Eye of Horus (Wedjat) Protective Amulet",
        "date": "c. 1080–664 BC",
        "lessonLink": "Enquiry 4 · Gods, Mummies & Weighing the Heart",
        "accreditationCue": "Complete Enquiry 4 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_ancient_egypt/museum/museum_04_wedjat_eye_amulet_met_cc0.jpg",
        "archive": "The Metropolitan Museum of Art, New York (26.7.1032)",
        "mysteryClues": [
          {
            "label": "Colour",
            "value": "Bright turquoise-blue glazed ceramic (6.5 cm wide) with black eyebrow and white stone eye"
          },
          {
            "label": "Guardians",
            "value": "A rearing yellow-and-blue cobra on the right and a winged lioness tucked underneath"
          },
          {
            "label": "Meaning",
            "value": "Shaped like the healed falcon-eye of sky god Horus, symbolising wholeness and safety"
          }
        ],
        "mysteryPrompt": "Egyptian embalmers spent seventy days wrapping a mummy in long strips of linen—and tucked dozens of small glowing blue charms like this right inside the bandages. Why place a sky god’s eye over a person’s chest?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A blue glass bracelet worn by children swimming in the Nile",
            "isMatch": false,
            "note": "Notice its flat openwork square shape with no wrist loop—this fragile glazed charm was sewn or tucked inside mummy wrappings."
          },
          {
            "id": "b",
            "text": "A decorative stone tile glued onto a pyramid’s outer wall",
            "isMatch": false,
            "note": "At just 6.5 centimetres wide, this delicate turquoise amulet with a rearing cobra and lioness was worn on a person, not cemented onto a giant wall."
          },
          {
            "id": "c",
            "text": "A magical Eye of Horus charm tucked inside mummy wrappings",
            "isMatch": true,
            "note": "Brilliant — Egyptians believed the Wedjat (Eye of Horus), backed by a cobra and fierce lioness, healed wounds and shielded the soul on its journey to the Hall of Judgement."
          }
        ],
        "placard": "Shining in vivid turquoise faience with a pale aragonite eye and jet-black pupil (c. 1080–664 BC), this 6.5 cm openwork Wedjat amulet represents the healed eye of the falcon god Horus. Below the eye crouch two fierce guardians—a rearing cobra (Wadjet) and a winged lioness—meant to protect both living wearers and wrapped mummies on the dangerous road to the Afterlife.",
        "revealHeading": "What Painted Tombs Miss",
        "revealsWhatChroniclesMiss": "Massive temple statues make Egyptian religion look distant and royal, while this palm-sized charm shows the everyday comfort families tucked beside loved ones.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "A museum amulet shows what protective symbols priests and families trusted, though it cannot tell us the name of the person buried with it.",
        "whyItMatters": "Helps pupils connect Egyptian gods, magic charms, and the seventy-day mummification ritual."
      },
      {
        "id": "ks2egypt_05",
        "tier": 5,
        "lessonIndex": 4,
        "name": "Ceremonial Adze from Hatshepsut’s Hidden Temple Pit",
        "date": "c. 1473–1458 BC",
        "lessonLink": "Enquiry 5 · Hatshepsut, Nefertiti & Ramesses II",
        "accreditationCue": "Complete Enquiry 5 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_ancient_egypt/museum/museum_05_hatshepsut_foundation_adze_met_cc0.jpg",
        "archive": "The Metropolitan Museum of Art, New York (96.4.7)",
        "mysteryClues": [
          {
            "label": "Parts",
            "value": "Curved wooden handle bound tightly with crisscrossing brown leather straps to a metal blade"
          },
          {
            "label": "Condition",
            "value": "Blade shows zero carpenter wear—it was never used to chop real timber"
          },
          {
            "label": "Hiding-place",
            "value": "Dug out of a sealed pit buried deep beneath Pharaoh Hatshepsut’s cliff temple"
          }
        ],
        "mysteryPrompt": "Years after female Pharaoh Hatshepsut died, workers chiselled her name and statues off temple walls across Egypt. So how did this clean wooden-and-copper builder’s tool survive intact—and why was it buried under a stone floor?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A bronze farming hoe lost beside an ordinary Nile shaduf",
            "isMatch": false,
            "note": "Look at its neat leather binding and sharp flat woodworker’s blade—this ceremonial adze came from a sealed temple pit at Deir el-Bahari, not a muddy field."
          },
          {
            "id": "b",
            "text": "A builder’s tool buried under Hatshepsut’s temple",
            "isMatch": true,
            "note": "Spot on — before raising her cliff temple at Deir el-Bahari, Hatshepsut buried miniature tools and plaques in secret corner pits, leaving underground proof of her reign."
          },
          {
            "id": "c",
            "text": "A Roman soldier’s iron axe captured near Alexandria",
            "isMatch": false,
            "note": "Look at the curved handle and flat copper-alloy blade—it is a traditional Egyptian woodworking adze dated c. 1473–1458 BC, 1,400 years before Rome."
          }
        ],
        "placard": "Crafted from wood, dark copper alloy, and braided leather thongs around 1473–1458 BC, this ceremonial adze was buried in Foundation Deposit 1 beneath Queen Hatshepsut’s cliff-side temple at Deir el-Bahari. Builders sealed model tools, food offerings, and inscribed plaques into corner pits to bless the temple—creating underground time capsules that survived later erasures above ground.",
        "revealHeading": "What Chiselled Walls Miss",
        "revealsWhatChroniclesMiss": "When later rulers smashed Hatshepsut’s public statues and erased her cartouches, sealed foundation pits preserved quiet, unbreakable proof of who built the temple.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "A buried foundation tool proves Hatshepsut commissioned her temple with full royal rituals, though it cannot explain why later rulers tried to erase her name.",
        "whyItMatters": "Shows young historians how archaeology uncovers evidence that later rulers tried to wipe away."
      },
      {
        "id": "ks2egypt_06",
        "tier": 6,
        "lessonIndex": 5,
        "isSynthesisExhibit": true,
        "name": "Dried Flower & Olive-Leaf Collar from Tutankhamun’s Funeral",
        "date": "c. 1328–1318 BC",
        "lessonLink": "Enquiry 6 · Tutankhamun’s Tomb & Cleopatra VII",
        "accreditationCue": "Complete Enquiry 6 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_ancient_egypt/museum/museum_06_tutankhamun_floral_collar_met_cc0.jpg",
        "archive": "The Metropolitan Museum of Art, New York (09.184.214)",
        "mysteryClues": [
          {
            "label": "Materials",
            "value": "Real dried olive leaves, blue cornflowers, yellow petals, and berries sewn onto papyrus"
          },
          {
            "label": "Fastening",
            "value": "Twisted linen tie-cords at the top so a real guest could wear it around the neck"
          },
          {
            "label": "Discovery",
            "value": "Packed inside a pottery jar in Tutankhamun’s embalming pit—15 years before Howard Carter’s 1922 find"
          }
        ],
        "mysteryPrompt": "Tutankhamun’s tomb glittered with solid gold masks and gilded chariots—yet fifteen years before Carter’s 1922 breakthrough, archaeologists found this fragile collar of real leaves and garden flowers in a nearby pit. What can dried petals reveal that solid gold hides?",
        "hypotheses": [
          {
            "id": "a",
            "text": "Real garden flowers and leaves woven for Tutankhamun’s funeral",
            "isMatch": true,
            "note": "Wonderful detective work — mourners wore fresh spring flower collars at Tutankhamun’s funeral meal before sealing them in jars, revealing both the spring season (March–April) and real human grief."
          },
          {
            "id": "b",
            "text": "A bright golden breastplate hammered for Queen Cleopatra’s crown",
            "isMatch": false,
            "note": "Look closely at the brittle brown olive leaves, tiny seeds, and woven papyrus backing—there is no solid gold here, and it dates 1,300 years before Cleopatra."
          },
          {
            "id": "c",
            "text": "A woven straw basket used to carry limestone blocks up Giza ramps",
            "isMatch": false,
            "note": "Notice the curved U-shaped neck opening, colourful beads, and delicate linen neck ties—it was worn around the shoulders at a royal funeral feast."
          }
        ],
        "placard": "Over 3,300 years old, this broad collar (40 cm wide) was woven from real olive and persea leaves, cornflowers, blue lotus petals, nightshade berries, and tiny turquoise beads stitched onto papyrus. Found in Tutankhamun’s embalming cache (KV54) in 1907—before Howard Carter uncovered KV62—it was worn at the boy-pharaoh’s final funeral meal, proving by its spring blooms that he was buried in March or April.",
        "revealHeading": "What Golden Masks Miss",
        "revealsWhatChroniclesMiss": "Solid gold coffins and royal decrees dazzle us with power, whereas fragile dried petals reveal the exact spring month Tutankhamun was buried and the ordinary flowers people brought to say goodbye.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "A single funeral-feast collar tells us the season and ceremony of Tutankhamun’s burial, yet cannot solve how the teenage king died or how Egypt finally fell under Cleopatra VII.",
        "whyItMatters": "Brings the entire 3,000-year Egyptian story down to real human feeling—showing ordinary petals beside royal gold."
      }
    ]
  },
  ks2_ancient_greece: {
    "unitId": "ks2_ancient_greece",
    "title": "Ancient Greece",
    "era": "c. 800–146 BC",
    "keyStage": "KS2",
    "curatorDebate": {
      "title": "Settle the History Detectives’ Debate: What Tells Us Most About Ancient Greece?",
      "prompt": "Using these six unseen museum objects instead of marble temples and hero poems alone, pick one object that supports each claim below—then write your own Museum Label.",
      "writtenRecordsTerm": "marble temples and hero poems",
      "claimA": {
        "label": "Claim A · Clever Skills, Trade & Inventions",
        "text": "Ancient Greece thrived because of practical skills—sea-trading jars, hoplite gear, medical tools, and clever gear-wheel calculators."
      },
      "claimB": {
        "label": "Claim B · Everyday Life, Childhood & Shared Sport",
        "text": "Ordinary people’s daily lives—children’s toys, Olympic athletes’ training weights, and shared beliefs—tell us just as much as famous battles."
      },
      "synthesis": "Marble temples and hero poems show how Greeks wanted to be remembered, yet these six surviving objects reveal how Greece really worked. Sea-traders carried perfumed oil in octopus jars while children played with jointed clay dolls, Olympic jumpers swung heavy lead weights to fly further, hoplites planted inscribed spear-butts in camp, doctors warmed bronze cupping vessels, and Hellenistic engineers built gear-wheel calculators that even tracked future Olympic Games."
    },
    "exhibits": [
      {
        "id": "ks2ag_01",
        "tier": 1,
        "lessonIndex": 0,
        "name": "Mycenaean Terracotta Octopus Stirrup Jar",
        "date": "c. 1200–1100 BC",
        "lessonLink": "Enquiry 1 · Mountains, Islands & City-States",
        "accreditationCue": "Complete Enquiry 1 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_ancient_greece/museum/greece_museum_01_octopus_stirrup_jar_met.jpg",
        "archive": "The Metropolitan Museum of Art, New York (53.11.6)",
        "mysteryClues": [
          {
            "label": "Artwork",
            "value": "Swirling black-brown octopus with wide ringed eyes, curling tentacles, and painted fish"
          },
          {
            "label": "Top Handles",
            "value": "Two loop handles meet a solid closed-off centre stem beside a narrow side spout"
          },
          {
            "label": "Size",
            "value": "26 cm tall rounded clay vase built to sit steady without tipping easily"
          }
        ],
        "mysteryPrompt": "Look at the top of this Mycenaean clay jar: the tall middle neck between the two handles is completely sealed shut, so liquid only drips out of a tiny side spout! Why did Bronze Age Greek potters build jars like this—and paint an octopus wrapping all the way round?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A sealed sea-trader's jar built to keep oil from spilling",
            "isMatch": true,
            "note": "Spot on — called a “stirrup jar” because its handles look like riding stirrups, this clever narrow-spouted bottle stopped precious olive oil or scented perfume from splashing out on rocking wooden ships."
          },
          {
            "id": "b",
            "text": "A Greek soldier's water bottle carried across mountain paths",
            "isMatch": false,
            "note": "Look at the wide 21.5 cm belly and sea creatures painted on the clay—this 26 cm storage jar was packed inside wooden merchant ships, not clipped to a soldier's belt."
          },
          {
            "id": "c",
            "text": "A painted honey bowl left beside Mycenae's stone Lion Gate",
            "isMatch": false,
            "note": "Its closed-off middle stem and narrow pouring spout were designed for pouring liquid oil drop by drop rather than scooping thick honey."
          }
        ],
        "placard": "Made in the Mycenaean Bronze Age around 1200–1100 BC, this rounded clay “stirrup jar” was built for life at sea. Potters sealed the tall central stem between the two loop handles and added a narrow spout on the shoulder so expensive olive oil or perfumed oil could be poured slowly without spilling on a rolling ship. Its bold octopus and darting fish celebrate the Aegean Sea that linked Greek islands and mainland ports.",
        "revealHeading": "What Fortress Walls Miss",
        "revealsWhatChroniclesMiss": "Stone ruins like Mycenae's Lion Gate show mighty kings, while one octopus jar proves ordinary sailors and potters turned Greece's rocky seas into busy trade highways.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "A museum jar shows how Mycenaean traders packed liquid oil, though it cannot tell us which island harbour the ship sailed from or what the buyer traded back.",
        "whyItMatters": "Brings Bronze Age Greek sea-trade and clever everyday pottery design vividly to life."
      },
      {
        "id": "ks2ag_02",
        "tier": 2,
        "lessonIndex": 1,
        "name": "Corinthian Jointed Terracotta Doll",
        "date": "5th century BC",
        "lessonLink": "Enquiry 2 · Growing Up in Athens and Sparta",
        "accreditationCue": "Complete Enquiry 2 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_ancient_greece/museum/greece_museum_02_corinthian_jointed_doll_met.jpg",
        "archive": "The Metropolitan Museum of Art, New York (44.11.8)",
        "mysteryClues": [
          {
            "label": "Size",
            "value": "12 cm tall baked clay figure painted in red and dark brown patterns"
          },
          {
            "label": "Joints",
            "value": "Tiny drilled holes at both shoulders and hips where separate clay arms and legs hang"
          },
          {
            "label": "Headwear",
            "value": "Tall cylindrical headdress above painted curls and a patterned tunic"
          }
        ],
        "mysteryPrompt": "Most famous stories about Athens and Sparta talk about grown men voting on the Pnyx or training for war. Look closely at this tiny 12 cm clay figure's shoulders and hips—who owned it, and why did the potter bake its arms and legs as separate pieces?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A temple statue hidden inside an Athenian voting hall",
            "isMatch": false,
            "note": "Look at the hanging separate arms and legs—temple statues were carved solid, while holes at the shoulders and thighs allowed limbs to swing."
          },
          {
            "id": "b",
            "text": "A wooden-style prize given to Spartan boys in the barracks",
            "isMatch": false,
            "note": "This tiny painted figure was made in Corinth as an articulated doll—showing childhood play that grown-up war histories rarely mention."
          },
          {
            "id": "c",
            "text": "A child's clay doll with string holes for moving limbs",
            "isMatch": true,
            "note": "Spot on — Greek potters pierced little holes at the shoulders and thighs so cord or wire could tie the clay arms and legs on, letting children pose and move their doll."
          }
        ],
        "placard": "Crafted in Corinth in the 5th century BC—the same century Athens built its democracy and clashed with Sparta—this 12 cm terracotta doll was made to move. Potters pierced tiny holes through the shoulders and upper legs so string could hold separate clay limbs in place, letting girls pose their toy and dress it in tiny woven scraps. Greek girls sometimes dedicated their beloved childhood dolls at a temple just before getting married.",
        "revealHeading": "What Speeches Miss",
        "revealsWhatChroniclesMiss": "Athenian law speeches and Spartan military rules focus on adult men, whereas a jointed clay doll restores the hidden story of Greek children and girls' everyday play.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "We can see how the potter painted its dress and pierced its joints, yet we do not know the name of the girl who played with it or whether she grew up free or enslaved.",
        "whyItMatters": "Reminds young historians that Ancient Greek city-states were full of children playing, not just politicians and soldiers."
      },
      {
        "id": "ks2ag_03",
        "tier": 3,
        "lessonIndex": 2,
        "name": "Pair of Ancient Greek Lead Jumping Weights (Halteres)",
        "date": "5th century BC",
        "lessonLink": "Enquiry 3 · Myths & The Ancient Olympics",
        "accreditationCue": "Complete Enquiry 3 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_ancient_greece/museum/greece_museum_03_lead_jumping_weights_bm.jpg",
        "archive": "The British Museum, London (GR 1837,0609.83)",
        "mysteryClues": [
          {
            "label": "Material",
            "value": "Heavy cast grey lead shaped into two matching curved handles"
          },
          {
            "label": "Weight",
            "value": "Slightly over 1 kilogram each—solid metal with a deep palm grip"
          },
          {
            "label": "Use",
            "value": "Carried in both hands by Olympic pentathlon athletes in the sand-pit event"
          }
        ],
        "mysteryPrompt": "Wait a minute—why on earth would an Ancient Olympic long-jumper pick up two heavy curved lumps of solid lead weighing over a kilogram each before leaping into the sand pit? Wouldn't extra weight pull a jumper straight down?",
        "hypotheses": [
          {
            "id": "a",
            "text": "Heavy iron door handles from Zeus's stone temple",
            "isMatch": false,
            "note": "Look at the smooth curved grip sized cleanly for human fists—these matching lead pieces were athletic weights called halteres."
          },
          {
            "id": "b",
            "text": "Hand weights swung by Olympic athletes to leap further",
            "isMatch": true,
            "note": "Spot on — athletes swung heavy halteres forward as they sprang off the board, then thrust them backward mid-air to push their body further into the sand."
          },
          {
            "id": "c",
            "text": "Curved lead horseshoes nailed onto chariot ponies",
            "isMatch": false,
            "note": "Ancient Greek horses were usually unshod, and these 1 kg curved grips have no nail holes—they fitted right inside a runner's palms."
          }
        ],
        "placard": "Called halteres (from the Greek word for leaping), these curved 5th-century BC lead weights from The British Museum helped Ancient Olympic athletes beat gravity. Long-jumpers held one weight in each hand, swung them hard forward at take-off to boost their spring, and snapped them backward just before landing. Tests by modern sports scientists prove swinging halteres really can add extra centimetres to a standing jump!",
        "revealHeading": "What Marble Statues Miss",
        "revealsWhatChroniclesMiss": "Grand statues of Zeus celebrate the sacred truce, while a scarred pair of lead hand-weights reveals the clever sports science and hard training behind Olympic glory.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "Holding surviving halteres shows what equipment jumpers used, not whether athletes made standing jumps or a running leap in one single bound or five.",
        "whyItMatters": "Turns the Ancient Olympic pentathlon into a surprising, hands-on physics puzzle pupils never forget."
      },
      {
        "id": "ks2ag_04",
        "tier": 4,
        "lessonIndex": 3,
        "name": "Inscribed Greek Bronze Spear-Butt (Sauroter)",
        "date": "c. 500 BC",
        "lessonLink": "Enquiry 4 · Marathon, Thermopylae & Salamis",
        "accreditationCue": "Complete Enquiry 4 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_ancient_greece/museum/greece_museum_04_bronze_spear_butt_met.jpg",
        "archive": "The Metropolitan Museum of Art, New York (38.11.7)",
        "mysteryClues": [
          {
            "label": "Shape",
            "value": "42.3 cm long four-sided green-patinated bronze spike with a hollow round socket"
          },
          {
            "label": "Decoration",
            "value": "Delicate silver-inlaid ivy leaves circling the socket rim"
          },
          {
            "label": "Words",
            "value": "Carved Greek letters dedicating the weapon after battle as sacred war spoils"
          }
        ],
        "mysteryPrompt": "At first glance this 42 cm pointed bronze spike looks like the front tip of a spear. Yet Greek hoplites bolted this spike onto the BOTTOM back end of their wooden spear shaft! Why put a sharp bronze point on the tail end of a spear?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A bronze spike fitted onto the back end of a hoplite spear",
            "isMatch": true,
            "note": "Spot on — a sauroter balanced the front iron spearhead, stuck the spear upright in camp so wood stayed dry, and worked as a spare point if the shaft snapped."
          },
          {
            "id": "b",
            "text": "A Persian archer's giant arrow tip dropped near Thermopylae",
            "isMatch": false,
            "note": "At 42.3 cm long and solid cast bronze, this was far too large and heavy for an arrow—it capped the wooden butt of an infantry spear."
          },
          {
            "id": "c",
            "text": "A bronze shipbuilding chisel carried aboard Athenian triremes",
            "isMatch": false,
            "note": "Read the carved Greek letters along its side: victorious soldiers dedicated this bronze spear-butt at a temple after capturing it in battle."
          }
        ],
        "placard": "Dated around 500 BC—just ten years before the Battle of Marathon—this four-sided bronze spike is a hoplite spear-butt, nicknamed a sauroter (“lizard-killer”). Fitted to the bottom of a long wooden spear, it balanced the heavy iron tip in front, let soldiers plant spears upright in the ground at camp, and became a deadly backup point if the wooden pole broke in a phalanx push. Carved Greek letters record it was taken from the Heraeans and dedicated to twin heroes Castor and Pollux.",
        "revealHeading": "What Battle Maps Miss",
        "revealsWhatChroniclesMiss": "Arrows on battle maps show big troop moves, whereas a silver-inlaid spear-butt reveals both the practical design of phalanx gear and soldiers' thank-offerings after surviving war.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "A dedicated spear-butt proves Greek soldiers fought fiercely and thanked the gods with war spoils, though it cannot tell us the personal courage or fear of the fighter who carried it.",
        "whyItMatters": "Helps pupils picture how a two-ended Greek hoplite spear actually worked inside a tight phalanx wall."
      },
      {
        "id": "ks2ag_05",
        "tier": 5,
        "lessonIndex": 4,
        "name": "Ancient Greek Bronze Medical Cupping Vessel",
        "date": "c. 400–100 BC",
        "lessonLink": "Enquiry 5 · Theatre, Philosophy, Maths & Medicine",
        "accreditationCue": "Complete Enquiry 5 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_ancient_greece/museum/greece_museum_05_bronze_cupping_vessel_wellcome.jpg",
        "archive": "Wellcome Collection, London (A.67418 / L0057304)",
        "mysteryClues": [
          {
            "label": "Material",
            "value": "Round-bellied hammered bronze cup with green patina and flared smooth rim"
          },
          {
            "label": "Find-spot",
            "value": "Dug up by archaeologists in Greek-settled Syracuse, Sicily, in 1926"
          },
          {
            "label": "Method",
            "value": "Doctors warmed the metal cup briefly before pressing its smooth lip against skin"
          }
        ],
        "mysteryPrompt": "Around the time of Hippocrates, Greek doctors started hunting for physical causes of sickness instead of blaming angry gods. Why did a Greek healer keep this round, smooth-rimmed bronze cup—and gently warm it before pressing it onto a patient's back?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A bronze ink pot used by Athens's barefoot philosophers",
            "isMatch": false,
            "note": "Look at the wide flared drinking-cup rim and rounded bowl—ancient ink pots had narrow necks to keep ink from drying out."
          },
          {
            "id": "b",
            "text": "A tiny theatre bell rung before tragedies began",
            "isMatch": false,
            "note": "There is no clapper hook inside, and this bronze pot was excavated with ancient medical tools for treating sick patients."
          },
          {
            "id": "c",
            "text": "A doctor's heated bronze cup that created skin suction",
            "isMatch": true,
            "note": "Spot on — as warm air inside the bronze cup cooled against the skin, gentle suction pulled blood to the surface to try to rebalance the patient's body."
          }
        ],
        "placard": "Excavated in 1926 in Syracuse—a bustling Greek city on Sicily—this battered bronze cupping vessel dates from 400–100 BC. Followers of Hippocrates believed sickness happened when the body's four natural fluids, or “humours”, fell out of balance. To treat pain or fever without magic spells, a doctor warmed the cup's inside air and pressed its wide rim onto a patient's skin; as the air cooled, gentle suction drew blood toward the surface.",
        "revealHeading": "What Marble Busts Miss",
        "revealsWhatChroniclesMiss": "Statues of Hippocrates honour a wise thinker, while a worn bronze cupping pot puts real Ancient Greek medical tools right inside the doctor's clinic.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "A surviving bronze cup proves Greek healers practised physical treatments, though today's doctors know balancing “four humours” did not actually cure infections.",
        "whyItMatters": "Shows the real shift from temple prayers to hands-on observation and medical instruments in Ancient Greece."
      },
      {
        "id": "ks2ag_06",
        "tier": 6,
        "lessonIndex": 5,
        "isSynthesisExhibit": true,
        "name": "The Antikythera Mechanism (Fragment A Bronze Gears)",
        "date": "c. 150–100 BC",
        "lessonLink": "Enquiry 6 · Alexander the Great & Legacy Today",
        "accreditationCue": "Complete Enquiry 6 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_ancient_greece/museum/greece_museum_06_antikythera_mechanism_nama.jpg",
        "archive": "National Archaeological Museum, Athens (X 15087)",
        "mysteryClues": [
          {
            "label": "Discovery",
            "value": "Pulled by sponge divers in 1901 from an ancient Roman-era shipwreck off Antikythera"
          },
          {
            "label": "Mechanism",
            "value": "Four-spoked bronze wheel interlocking with dozens of tiny hand-cut toothed gears"
          },
          {
            "label": "Inscriptions",
            "value": "Microscopic Greek dial letters naming months, eclipses, and Pan-Hellenic games"
          }
        ],
        "mysteryPrompt": "Sponge divers found this encrusted lump of green bronze gears at the bottom of the sea in 1901. When scientists X-rayed it, they discovered over thirty interlocking toothed wheels marked with Greek months, eclipses, and Olympic years! What was this astonishing Hellenistic invention?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A rusted warship shield plate stamped with an owl",
            "isMatch": false,
            "note": "Look closely at the four-spoked gear wheel and stacked toothed cogs—shield plates were hammered flat rather than built like clockwork."
          },
          {
            "id": "b",
            "text": "A geared bronze calculator that tracked eclipses and games",
            "isMatch": true,
            "note": "Spot on — turning a side crank spun thirty bronze gears to predict sun and moon eclipses and even count down the four-year cycle of the Olympic Games."
          },
          {
            "id": "c",
            "text": "A bronze door lock from Alexandria's Great Library",
            "isMatch": false,
            "note": "X-rays revealed intricate planetary dials and Greek astronomical inscriptions—making this the world's oldest surviving geared computer."
          }
        ],
        "placard": "Recovered from a sunken merchant ship off the Greek island of Antikythera in 1901, this green bronze fragment (c. 150–100 BC) stunned modern scientists. Inside its wooden box, over thirty precision-cut toothed bronze gears worked together when an operator turned a hand crank. Built during the Hellenistic age that followed Alexander's conquests, it combined Greek geometry and Babylonian star records to predict eclipses, moon phases, and the exact dates of the Ancient Olympic Games.",
        "revealHeading": "What Conquerors’ Coins Miss",
        "revealsWhatChroniclesMiss": "Coins and mosaics show Alexander's armies, while this sunken bronze gear-machine reveals how Hellenistic thinkers turned Greek maths into the world's first known mechanical computer.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "Because the wooden case rotted away and several fragments are missing, archaeologists still debate which Greek workshop—perhaps in Rhodes or Syracuse—built this exact machine.",
        "whyItMatters": "Unites the whole unit by linking Greek maths, sea trade, the Olympics, and Hellenistic science in one breathtaking machine."
      }
    ]
  },
  ks2_romans: {
    "unitId": "ks2_romans",
    "title": "The Romans in Britain",
    "era": "55 BC–AD 410",
    "keyStage": "KS2",
    "curatorDebate": {
      "title": "Settle the History Detectives’ Debate: Did Rome’s Story in Britain Belong Only to Emperors & Soldiers — Or Everyday Makers & Local People Too?",
      "prompt": "Using these six unseen museum objects instead of Roman stone forts and generals’ books alone, pick one object that supports each claim below—then write your own Museum Label.",
      "writtenRecordsTerm": "Roman stone forts and generals’ books",
      "claimA": {
        "label": "Claim A · Roman Army Power, Roads & Imperial Rule",
        "text": "Roman rule reshaped Britain through unstoppable army engineering, straight paved highways, Latin milestones, and emperors’ statues."
      },
      "claimB": {
        "label": "Claim B · British Craftworkers, Resistance & Everyday Life",
        "text": "Local Celtic makers, fierce rebels, frontier travellers, and ordinary town traders kept their own skills, voices, and daily habits alive."
      },
      "synthesis": "Roman pickaxes, Latin milestones, and bronze imperial statues prove how powerfully Rome’s army and laws reshaped Britain. Yet these six finds tell a richer story too: Celtic craftworkers hammered enamelled chariot rings and wall cups, rebels toppled an emperor’s head into a Suffolk river, and freedmen like Tibullus bought and sold goods in London’s muddy streets."
    },
    "exhibits": [
      {
        "id": "ks2rom_01",
        "tier": 1,
        "lessonIndex": 0,
        "name": "Celtic Enamelled Bronze Chariot Terret Ring",
        "date": "1st century AD",
        "lessonLink": "Enquiry 1 · Celtic Britain Before the Romans",
        "accreditationCue": "Complete Enquiry 1 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_romans/museum/museum_01_norfolk_celtic_terret_ring.jpg",
        "archive": "The Metropolitan Museum of Art, New York (1988.79)",
        "mysteryClues": [
          {
            "label": "Shape",
            "value": "Heavy green-patinated bronze loop with a smooth, slightly curved strap bar along the bottom"
          },
          {
            "label": "Enamel",
            "value": "Carved swirls and dots filled with bright red melted glass enamel"
          },
          {
            "label": "Findspot",
            "value": "Unearthed by a farmer ploughing a field near Norwich, Norfolk, in Iceni lands"
          }
        ],
        "mysteryPrompt": "Romans often wrote that Iron Age Britons were wild fighters with simple gear. Look closely at this glowing bronze and red-enamel ring ploughed up in Norfolk—why did Celtic craftworkers fasten it to a chariot yoke?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A Roman bronze bracelet worn by wealthy town governors",
            "isMatch": false,
            "note": "Look at the thick projecting collars and flat base bar—far too chunky for a human wrist, this looped ring bolted onto wood to guide horse reins."
          },
          {
            "id": "b",
            "text": "A Celtic bronze rein ring from a horse’s harness",
            "isMatch": true,
            "note": "Spot on — called a terret ring, it strapped onto a wooden chariot yoke so leather reins glided smoothly while bright red enamel flashed in the sun."
          },
          {
            "id": "c",
            "text": "A bronze door knocker from an Iron Age hillfort hut",
            "isMatch": false,
            "note": "Thatched roundhouses had wooden doors without metal knockers; Celtic chariot drivers relied on flanged bronze rein rings like this to steer fast horses."
          }
        ],
        "placard": "Reportedly ploughed up by a farmer near Norwich in East Anglia—heartland of the Iceni tribe—this glittering ring was a terret, or rein guide, strapped to a two-horse chariot yoke. Iron Age smiths cast the heavy flanged bronze loop and inlaid carved curves with molten red glass enamel. When Julius Caesar landed in 55 BC, skilled Celtic charioteers steered fast teams using fittings just like this.",
        "revealHeading": "What Roman Writers Miss",
        "revealsWhatChroniclesMiss": "Julius Caesar feared Celtic war chariots in battle, while this bright red-enamelled ring proves British smiths turned everyday horse gear into dazzling art.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "Because a plough turned up this single ring by chance without the wooden chariot beside it, we do not know whether it belonged to a battle chariot or a proud tribal cart.",
        "whyItMatters": "Shows the skill, colour, and chariot craft of Iron Age tribes in eastern Britain."
      },
      {
        "id": "ks2rom_02",
        "tier": 2,
        "lessonIndex": 1,
        "name": "Roman Iron Legionary Dolabra (Pickaxe-Axe)",
        "date": "1st–2nd century AD",
        "lessonLink": "Enquiry 2 · Emperor Claudius Invades Britain",
        "accreditationCue": "Complete Enquiry 2 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_romans/museum/museum_02_roman_legionary_dolabra.jpg",
        "archive": "Museo de Prehistoria de Valencia (1st–2nd c. AD)",
        "mysteryClues": [
          {
            "label": "Left End",
            "value": "Broad, flat iron axe blade sharpened for chopping thick timber"
          },
          {
            "label": "Right End",
            "value": "Long, curved iron pick blade built for breaking hard earth and stone"
          },
          {
            "label": "Centre",
            "value": "Heavy oval socket hole where a stout wooden handle slotted tightly"
          }
        ],
        "mysteryPrompt": "Every Roman legionary marched 20 miles a day carrying weapons, food, and this double-ended iron tool. Why was it just as vital to Claudius’s AD 43 invasion as a sword or shield?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A Roman army pickaxe-axe for chopping and digging",
            "isMatch": true,
            "note": "Exactly right — called a dolabra, this clever two-in-one tool let legions chop trees, clear roads, and dig deep camp ditches every single evening."
          },
          {
            "id": "b",
            "text": "A Celtic blacksmith’s hammer for shaping heavy gold torcs",
            "isMatch": false,
            "note": "Gold torc smiths needed tiny fine hammers and chisels; this chunky iron head combines a woodcutter’s axe with a tough earth-breaking pick."
          },
          {
            "id": "c",
            "text": "A stone quarry chisel used to carve town statues",
            "isMatch": false,
            "note": "Notice the oval wooden-shaft hole in the middle—soldiers swung this heavy tool two-handed to fell trees and hack out fort trenches."
          }
        ],
        "placard": "Roman legions won Britain as much with spades and axes as with swords. At the end of every day’s march, soldiers slung off their iron dolabra to fell woodland, level ground, and dig a deep defensive ditch and bank around their camp. By nightfall, 5,000 troops slept safely inside an instant wooden fortress—leaving enemy tribes nowhere easy to strike.",
        "revealHeading": "What Battle Stories Miss",
        "revealsWhatChroniclesMiss": "Invasion tales love charging elephants and clashing swords, while this plain iron tool shows that teamwork and camp-building won the conquest.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "Because its wooden handle rotted away centuries ago and this example survived in Spain, it shows the standard Roman kit rather than one named soldier’s camp in Kent.",
        "whyItMatters": "Explains how Emperor Claudius’s legions marched across Britain so swiftly in AD 43."
      },
      {
        "id": "ks2rom_03",
        "tier": 3,
        "lessonIndex": 2,
        "name": "Severed Bronze Head of Emperor Claudius",
        "date": "1st century AD",
        "lessonLink": "Enquiry 3 · Boudicca’s Iceni Rebellion",
        "accreditationCue": "Complete Enquiry 3 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_romans/museum/museum_03_claudius_bronze_head_suffolk.jpg",
        "archive": "The British Museum, London (BEP 1965,1201.1)",
        "mysteryClues": [
          {
            "label": "Face",
            "value": "Life-size hollow cast bronze head with short hair, prominent ears, and empty eye sockets"
          },
          {
            "label": "Neck",
            "value": "Jagged, violently snapped metal edge where the head was wrenched off a body"
          },
          {
            "label": "Findspot",
            "value": "Pulled from mud in the River Alde at Rendham, Suffolk, in East Anglia"
          }
        ],
        "mysteryPrompt": "In 1907, a boy digging beside a quiet Suffolk river spotted dark metal poking from the mud. Look at the jagged, snapped bronze neck—what dramatic AD 60–61 event does this torn head capture?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A Roman soldier’s bronze parade helmet worn in battles",
            "isMatch": false,
            "note": "Look underneath the chin—there is a rough, torn bronze neck where this solid portrait head was hacked off a full standing statue."
          },
          {
            "id": "b",
            "text": "A Celtic Druid’s temple mask carved for river prayers",
            "isMatch": false,
            "note": "Compare the cropped Roman hairstyle and sharp nose with Emperor Claudius’s coins—this was a Roman imperial statue, not a Celtic mask."
          },
          {
            "id": "c",
            "text": "A bronze emperor’s statue head hacked off in revolt",
            "isMatch": true,
            "note": "Brilliant detective work — historians think Boudicca’s rebels smashed Claudius’s statue at Camulodunum (Colchester) and dumped his head as a trophy in Iceni river waters."
          }
        ],
        "placard": "Cast slightly larger than life size, this bronze portrait depicts Emperor Claudius, whose invasion brought Roman taxes to East Anglia. Its glass or stone eyes were prized out and the neck was violently hacked from a standing statue—likely outside Colchester’s Roman temple during Boudicca’s AD 60 rebellion. Carried north into Iceni territory, it ended up buried in the River Alde.",
        "revealHeading": "What Roman Histories Miss",
        "revealsWhatChroniclesMiss": "Roman books wrote down Boudicca’s speeches from afar, while this torn bronze head puts real rebel anger and triumph right in front of our eyes.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "No eyewitness label was buried with the statue, so historians cannot prove 100% whether it came from Colchester in AD 60 or whether it portrays young Nero instead of Claudius.",
        "whyItMatters": "Brings the fury of Boudicca’s Iceni uprising vividly to life without any guesswork."
      },
      {
        "id": "ks2rom_04",
        "tier": 4,
        "lessonIndex": 3,
        "name": "The Staffordshire Moorlands Enamelled Wall Cup",
        "date": "2nd century AD",
        "lessonLink": "Enquiry 4 · Hadrian’s Wall & Frontier Soldiers",
        "accreditationCue": "Complete Enquiry 4 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_romans/museum/museum_04_hadrians_wall_enamelled_cup.jpg",
        "archive": "British Museum / Potteries / Tullie House (2005,1204.1)",
        "mysteryClues": [
          {
            "label": "Colours",
            "value": "Swirling turquoise, cobalt-blue, and red melted glass enamel patterns"
          },
          {
            "label": "Letters",
            "value": "Engraved Latin names around the rim: MAIS, COGGABATA, VXELODVNVM, CAMMOGLANNA"
          },
          {
            "label": "Inscription",
            "value": "Also names Hadrian’s frontier as VAL[L]I AELI and its owner, Draco"
          }
        ],
        "mysteryPrompt": "Zoom in on the capital letters carved along this little bronze bowl’s rim. Why would a soldier or traveller carry a colourful cup printed with four real Roman fort names?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A Roman officer’s gold wine bowl imported from Italy",
            "isMatch": false,
            "note": "Look at the swirling Celtic-style curves and the British fort names around the rim—this was crafted in Britain, not imported from Rome."
          },
          {
            "id": "b",
            "text": "A colourful enamel souvenir cup naming Hadrian’s Wall forts",
            "isMatch": true,
            "note": "Spot on — just like modern holiday mugs, this enamelled cup celebrated the western forts of Hadrian’s Wall (Vali Aeli) for a proud veteran named Draco."
          },
          {
            "id": "c",
            "text": "A secret measuring scoop used for weighing silver coins",
            "isMatch": false,
            "note": "Read the carved words above the blue and red swirls: they spell out four real forts guarding the western edge of Hadrian’s Wall."
          }
        ],
        "placard": "Found by metal detectorists in Staffordshire in 2003, this small bronze pan originally had a flat handle. Its colourful turquoise, blue, and red swirls blend traditional Celtic enamelwork with Roman Latin letters. Around the rim it lists four forts on the western end of Hadrian’s Wall—Bowness, Drumburgh, Stanwix, and Castlesteads—naming the Wall Vali Aeli after Emperor Hadrian’s family name.",
        "revealHeading": "What Stone Ruins Miss",
        "revealsWhatChroniclesMiss": "Grey wall stones make the frontier look bleak and lonely, while this bright cup proves soldiers kept proud souvenirs and blended Roman and Celtic tastes.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "Although the cup names Draco and four western forts, it does not tell us whether Draco marched down to Staffordshire himself or gave the cup as a gift.",
        "whyItMatters": "Connects real Latin place names on Hadrian’s Wall to the people who lived and served there."
      },
      {
        "id": "ks2rom_05",
        "tier": 5,
        "lessonIndex": 4,
        "name": "Londinium Wooden Wax Writing Tablet & Iron Stylus",
        "date": "8 January AD 57",
        "lessonLink": "Enquiry 5 · Life in Roman Towns",
        "accreditationCue": "Complete Enquiry 5 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_romans/museum/museum_05_londinium_wax_tablet_stylus.jpg",
        "archive": "London Mithraeum Bloomberg SPACE (Tab.Lond.Bloomberg WT44)",
        "mysteryClues": [
          {
            "label": "Board",
            "value": "Hollowed-out wooden rectangle with a raised rim and thumb notch at the top"
          },
          {
            "label": "Pen",
            "value": "Slender iron rod with a sharp tip at one end and a flat scraper blade at the other"
          },
          {
            "label": "Scratches",
            "value": "Faint Latin marks pressed right through vanished black beeswax into the wood"
          }
        ],
        "mysteryPrompt": "Paper cost too much for everyday shopping lists and business bills in Roman London. Look at the hollow wooden tray and its two-ended iron rod—how did townspeople write and erase messages on them?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A carpenter’s wooden ruler and chisel for laying floors",
            "isMatch": false,
            "note": "Look closely at the thin wood tray and pointed iron pen—builders used sighting tools and plumb lines, while merchants wrote notes on this."
          },
          {
            "id": "b",
            "text": "A bathhouse soap tray and bronze scraper for olive oil",
            "isMatch": false,
            "note": "Bathhouse scrapers (strigils) had deeply curved blades; this straight iron stylus has a writing point at one end and a wax-smoothing blade at the other."
          },
          {
            "id": "c",
            "text": "An erasable beeswax writing board and iron metal pen",
            "isMatch": true,
            "note": "Spot on — scribes filled the tray with soft black beeswax, scratched Latin words with the sharp point, and smoothed wax flat again with the blunt blade."
          }
        ],
        "placard": "Excavated from wet mud beneath London’s financial district, this wooden tablet once held a coat of soft black beeswax. On 8 January AD 57, a formerly enslaved man named Tibullus pressed his iron stylus too hard, leaving faint scratches right into the wood underneath: an IOU promising to pay Gratus 105 silver denarii for town goods. It is the oldest dated handwritten document ever found in Britain.",
        "revealHeading": "What Grand Forums Miss",
        "revealsWhatChroniclesMiss": "Town plans show huge marble temples, while this everyday reusable notepad lets us hear two ordinary freedmen doing business in noisy Roman London.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "Because Tibullus’s note only lists 105 denarii for merchandise, we still do not know what exact goods—cloth, wine, pottery, or grain—changed hands that winter day.",
        "whyItMatters": "Brings everyday Latin reading, writing, and town trade vividly to life in Londinium."
      },
      {
        "id": "ks2rom_06",
        "tier": 6,
        "lessonIndex": 5,
        "isSynthesisExhibit": true,
        "name": "The Rhiwiau-uchaf Farm Romano-British Milestone",
        "date": "AD 120–121",
        "lessonLink": "Enquiry 6 · Farewell to the Legions & Roman Legacy",
        "accreditationCue": "Complete Enquiry 6 Quick Recall (60%+) or finish a unit quiz",
        "image": "images/ks2_romans/museum/museum_06_rhiwiau_roman_milestone.jpg",
        "archive": "The British Museum, London (PRB 1883,0725.1 / RIB 2265)",
        "mysteryClues": [
          {
            "label": "Shape",
            "value": "Two-metre-tall cylindrical gritstone pillar dug out of a farm field in North Wales"
          },
          {
            "label": "Words",
            "value": "Six rows of carved capital Latin letters naming Emperor Hadrian and A KANOVIO"
          },
          {
            "label": "Numbers",
            "value": "Ends clearly at the bottom line with Roman numerals: M P VIII"
          }
        ],
        "mysteryPrompt": "Farmers uncovered this two-metre-tall stone pillar beside an old North Wales route in 1883. Look at the carved Latin letters and the Roman numerals VIII at the bottom—why did Rome plant stones like this across Britain?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A carved Roman stone road marker showing miles in Latin",
            "isMatch": true,
            "note": "Spot on — M P VIII stands for eight Roman miles from Canovium fort, showing travellers both the distance and which emperor built the road."
          },
          {
            "id": "b",
            "text": "A Celtic standing stone carved with Druids’ star charts",
            "isMatch": false,
            "note": "Look at the crisp Roman capital letters and the Roman numerals VIII—this was carved in Latin by Roman road engineers, not Iron Age Druids."
          },
          {
            "id": "c",
            "text": "A broken marble pillar from a noisy town bathhouse",
            "isMatch": false,
            "note": "Town bathhouses used smooth columns to hold up roofs; this rough gritstone pillar stood outdoors along a highway to tell travellers how many miles remained."
          }
        ],
        "placard": "Found near Llanfairfechan in Gwynedd in 1883, this towering milestone stood beside the Roman road linking forts along North Wales. Carved between AD 120 and 121, its Latin inscription names Emperor Hadrian before ending with A KANOVIO M P VIII—eight Roman miles from the fort of Canovium. Even after the legions sailed away in AD 410, straight Roman highways, Latin letters, and Roman numerals I, V, and X stayed woven into British life.",
        "revealHeading": "What Timelines Miss",
        "revealsWhatChroniclesMiss": "Timelines end Roman Britain abruptly in AD 410, while a weathered stone pillar proves roads, forts, Latin letters, and Roman numerals endured for centuries.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "One buried milestone proves how well-marked Roman highways were under Hadrian, though it cannot show how muddy or damaged that road became after AD 410.",
        "whyItMatters": "Ties together the whole unit’s big legacy: Roman roads, forts, Latin, and Roman numerals."
      }
    ]
  },
  ks2_anglo_saxons_vikings: {
    "unitId": "ks2_anglo_saxons_vikings",
    "title": "Anglo-Saxons & Vikings",
    "era": "AD 410–1066",
    "keyStage": "KS2",
    "curatorDebate": {
      "title": "Settle the History Detectives’ Debate: Were Anglo-Saxon & Viking Times Mostly About Fierce Battles — Or Everyday Craft, Trade & Ideas?",
      "prompt": "Using these six unseen museum objects instead of chronicles and stone crosses alone, pick one object that supports each claim below—then write your own Museum Label.",
      "writtenRecordsTerm": "chronicles and stone crosses",
      "claimA": {
        "label": "Claim A · Sea Voyages, Royal Power & Turning Points",
        "text": "Early medieval Britain was shaped mainly by daring ship journeys, rival kings and queens, shiny status treasures, and sudden clashes for the crown."
      },
      "claimB": {
        "label": "Claim B · Everyday Craft, Winter Skill & Shared Stories",
        "text": "Skilled metalworkers, bone-carvers, winter skaters, and ordinary townspeople kept communities thriving with clever inventions, art, and beliefs."
      },
      "synthesis": "Gilt-bronze ship weathervanes, royal brooches, and Halley’s Comet in 1066 show how fiercely rulers and seafarers shaped Britain’s fate. Yet these six finds reveal just as much everyday skill and imagination—carvers weaving Germanic myths beside Christian stories on whalebone, jewel-makers celebrating the five senses in silver, and winter skaters strapping polished animal bones to their boots."
    },
    "exhibits": [
      {
        "id": "ks2asv_01",
        "tier": 1,
        "lessonIndex": 0,
        "name": "Silver-Gilt Square-Headed Brooch (Isle of Wight)",
        "date": "6th century AD (c. AD 500–575)",
        "lessonLink": "Enquiry 1 · Angles, Saxons & Jutes Settle in Britain",
        "accreditationCue": "Complete Enquiry 1 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_anglo_saxons_vikings/museum/museum_01_isle_of_wight_square_brooch.jpg",
        "archive": "The British Museum, London (Chessell Down / Isle of Wight)",
        "mysteryClues": [
          {
            "label": "Top Plate",
            "value": "Flat square headplate framed by beaded borders and swirling golden curls"
          },
          {
            "label": "Middle Bow",
            "value": "Arched bridge with a dark central stripe lifted to let woollen cloak cloth pass underneath"
          },
          {
            "label": "Lower Tip",
            "value": "Tiny round human-face masks and twisting animal shapes cast in glowing silver-gilt"
          }
        ],
        "mysteryPrompt": "In the 500s AD, Angles, Saxons, and Jutes settled across southern and eastern Britain. Look at that raised arched bridge in the middle of this glittering brooch from a woman’s grave on the Isle of Wight—how was it used every day?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A heavy gold belt buckle worn by Roman frontier captains",
            "isMatch": false,
            "note": "Roman soldiers had left Britain decades earlier; notice the swirling animal patterns and raised middle bridge made to fasten a thick woollen cloak."
          },
          {
            "id": "b",
            "text": "A bronze horse-harness strap ring from an Iron Age chariot",
            "isMatch": false,
            "note": "Look closely at the long flat silver-gilt shape and hidden back pin space—this fastened clothing on a person’s shoulder, not a horse’s reins."
          },
          {
            "id": "c",
            "text": "A grand Anglo-Saxon brooch pinning a woman’s heavy wool cloak",
            "isMatch": true,
            "note": "Spot on — Jutish and Anglo-Saxon women wore square-headed brooches like this on their chest or shoulder, using the curved arch to bunch thick woven cloak folds cleanly."
          }
        ],
        "placard": "Buried in a sixth-century grave on the Isle of Wight—a coastal island settled by the Jutes—this dazzling brooch was cast in silver and coated in bright gold gilding. Smiths carved tiny swirling animal shapes and hidden human faces across the metal in what historians call Style I art. The raised middle arch gave room for thick woollen dress or cloak fabric to tuck neatly over the pin behind it.",
        "revealHeading": "What Chroniclers Miss",
        "revealsWhatChroniclesMiss": "Later writers pictured early Anglo-Saxon settlers as simple invaders, while this brooch proves Jutish and Saxon workshops crafted intricate, gleaming jewellery.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "Because fine gold-coated brooches survived mainly in wealthier graves, this find cannot tell us what everyday clothes poorer farm families wore.",
        "whyItMatters": "Shows the artistry, wealth, and Continental roots of early Anglo-Saxon and Jutish settlers."
      },
      {
        "id": "ks2asv_02",
        "tier": 2,
        "lessonIndex": 1,
        "name": "The Franks Casket (Carved Whalebone Box)",
        "date": "c. AD 700",
        "lessonLink": "Enquiry 2 · Sutton Hoo & Christian Monasteries",
        "accreditationCue": "Complete Enquiry 2 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_anglo_saxons_vikings/museum/museum_02_franks_casket_front_panel.jpg",
        "archive": "The British Museum, London (1867,0120.1)",
        "mysteryClues": [
          {
            "label": "Material",
            "value": "Creamy carved whalebone box framed all around by sharp Old English runes"
          },
          {
            "label": "Left Scene",
            "value": "A legendary Germanic blacksmith working with tongs at his forge anvil"
          },
          {
            "label": "Right Scene",
            "value": "Three gift-bearers labelled MAGI walking under a bright starburst toward baby Jesus"
          }
        ],
        "mysteryPrompt": "Runes along the top explain that this little treasure chest was carved from a stranded whale’s bone in Northumbria around AD 700. Why did its carver place a pagan smith legend right beside the Three Wise Men?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A Viking merchant’s tool chest holding iron ship nails at York",
            "isMatch": false,
            "note": "Notice the carved Old English runes and Christian Nativity scene—Northumbrian Anglo-Saxons crafted this delicate whalebone box nearly a century before Viking raids began."
          },
          {
            "id": "b",
            "text": "A Northumbrian box blending old Saxon legends with Christian faith",
            "isMatch": true,
            "note": "Exactly right — in Bede’s Northumbria, monks and noble patrons treasured older Germanic hero stories alongside Bible scenes and carved both together in runes."
          },
          {
            "id": "c",
            "text": "A plain stone coffin lid carved for an abbot at Lindisfarne",
            "isMatch": false,
            "note": "Look at the missing metal keyhole slot in the top centre and the creamy bone grain—this was a small locked keepsake chest made from whalebone, not stone."
          }
        ],
        "placard": "Named after collector Augustus Franks who gave it to the British Museum, this tiny chest was carved in Northumbria around AD 700—when Bede lived nearby at Jarrow. Its Old English runes tell a riddle: the whale swam ashore onto shingle so its bone could hold treasures. Putting Weland the Smith beside the Three Wise Men (labelled MAGI in runes) reveals how Anglo-Saxon scholars wove old stories and Christianity together.",
        "revealHeading": "What Gospel Books Miss",
        "revealsWhatChroniclesMiss": "Monastery manuscripts focused strictly on Bible teachings, whereas this whalebone chest shows educated Northumbrians still loved ancient hero legends and clever riddles too.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "Because the box turned up in France centuries later without its original owner’s name, we cannot prove which Northumbrian monastery or royal hall ordered it.",
        "whyItMatters": "Captures the exact moment old Anglo-Saxon storytelling and new Christian learning met in Northumbria."
      },
      {
        "id": "ks2asv_03",
        "tier": 3,
        "lessonIndex": 2,
        "name": "Söderala Gilt-Bronze Viking Ship Weathervane",
        "date": "Viking Age, c. AD 1000–1050",
        "lessonLink": "Enquiry 3 · Viking Longships, Lindisfarne & Conquest",
        "accreditationCue": "Complete Enquiry 3 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_anglo_saxons_vikings/museum/museum_03_soderala_ship_weathervane.jpg",
        "archive": "The Swedish History Museum, Stockholm (SHM 16023)",
        "mysteryClues": [
          {
            "label": "Top Crest",
            "value": "A fierce cast-bronze beast standing proudly on the upper corner with open jaws"
          },
          {
            "label": "Openwork",
            "value": "Golden gilded plate cut through with twisting Viking serpent-dragon coils"
          },
          {
            "label": "Curved Rim",
            "value": "A neat row of tiny round holes along the curved outer edge for hanging streamers"
          }
        ],
        "mysteryPrompt": "Imagine this gleaming golden vane bolted onto the front prow of a sleek clinker-built Viking longship out at sea. Why did sailors mount a shiny dragon plate with fluttering streamers high on the bow?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A longship weathervane showing wind direction and fierce sea pride",
            "isMatch": true,
            "note": "Spot on — streamers hung from those tiny bottom holes fluttered in the breeze so steersmen could read the wind, while the golden dragon warned watchers of an approaching fleet."
          },
          {
            "id": "b",
            "text": "A heavy iron plough blade dragged behind oxen on Danelaw farms",
            "isMatch": false,
            "note": "Look at the delicate pierced gilt-bronze scrollwork and tiny streamer holes—mud and stones would snap thin bronze instantly; this sailed high above the waves."
          },
          {
            "id": "c",
            "text": "A silver shield boss bolted to the middle of a round wooden shield",
            "isMatch": false,
            "note": "Shield bosses were round iron domes protecting a warrior’s knuckles; this flat triangular bronze plate pivoted on a tall pole at a ship’s prow."
          }
        ],
        "placard": "Found beside Söderala church in Sweden, this gleaming gilt-bronze weathervane (known in Old Norse as a fløyen) once flashed sunlight over the sea from a Viking longship’s prow or masthead. Colourful cloth ribbons or jingling pendants hung from the small holes along its curved edge, showing the crew which way the wind blew. Only four Viking ship weathervanes survive today—later parishes reused them as church steeple vanes.",
        "revealHeading": "What Monks’ Annals Miss",
        "revealsWhatChroniclesMiss": "Frightened chroniclers remembered only burning roofs and dragon prows, while this weathervane reveals the clever wind-reading gear and dazzling metalwork aboard Viking ships.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "This surviving weathervane was made around AD 1000–1050 in Sweden, so it illustrates the later Viking ship tradition rather than an exact AD 793 Lindisfarne vessel.",
        "whyItMatters": "Brings Viking longship engineering, wind navigation, and dragon-prow artistry vividly to life."
      },
      {
        "id": "ks2asv_04",
        "tier": 4,
        "lessonIndex": 3,
        "name": "The Fuller Brooch (Anglo-Saxon Five Senses Brooch)",
        "date": "Late 9th century AD (Reign of Alfred the Great)",
        "lessonLink": "Enquiry 4 · Alfred the Great, Burhs & The Danelaw",
        "accreditationCue": "Complete Enquiry 4 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_anglo_saxons_vikings/museum/museum_04_fuller_brooch_five_senses.jpg",
        "archive": "The British Museum, London (1952,0404.1)",
        "mysteryClues": [
          {
            "label": "Centre Figure",
            "value": "Wide-eyed person staring straight out and holding two leafy sprigs"
          },
          {
            "label": "Four Petals",
            "value": "Four figures around the middle smelling, touching, tasting, and listening"
          },
          {
            "label": "Outer Ring",
            "value": "Sixteen silver-and-black medallions showing human heads, birds, animals, and flowers"
          }
        ],
        "mysteryPrompt": "Crafted in hammered silver and dark black niello during King Alfred the Great’s reign, this disc brooch shows five people around its centre—with wide-eyed Sight standing largest of all. Why did Anglo-Saxon thinkers honour Sight most?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A Danish Viking silver coin stamped inside a fortified burh market",
            "isMatch": false,
            "note": "Silver pennies were tiny coins smaller than a fingernail; this large 11-centimetre silver disc is a luxury Anglo-Saxon cloak brooch engraved with human senses."
          },
          {
            "id": "b",
            "text": "A bronze compass dial used by Alfred’s new Wessex war fleet",
            "isMatch": false,
            "note": "Look at the five human figures—one tasting, one touching, one smelling, one listening, and Sight staring out in the centre—this was art about human wisdom, not steering."
          },
          {
            "id": "c",
            "text": "An Alfredian silver brooch celebrating Sight and human learning",
            "isMatch": true,
            "note": "Brilliant — King Alfred wrote that the mind’s eye needed light to gain wisdom, so the goldsmith placed wide-eyed Sight at the centre of all Five Senses."
          }
        ],
        "placard": "Made in late ninth-century England—the very era King Alfred defended Wessex, built fortified burhs, and championed English schools—the Fuller Brooch is a masterpiece of silver and black niello inlay. Around wide-eyed Sight in the centre sit Taste (hand to mouth), Smell (with a flower), Touch (rubbing hands), and Hearing (hand cupped by an ear). For centuries scholars thought it was a fake because its design looked too bold to be Anglo-Saxon!",
        "revealHeading": "What Battle Chronicles Miss",
        "revealsWhatChroniclesMiss": "War reports paint Alfred’s reign as endless marches and sieges, while this brooch proves Anglo-Saxon thinkers and silver-workers still prized learning, curiosity, and beauty.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "Because the brooch had no recorded archaeological dig site before entering a private collection, we cannot say which noble Wessex or Mercian town owned it.",
        "whyItMatters": "Connects Alfred the Great’s love of wisdom directly to surviving ninth-century silver craft."
      },
      {
        "id": "ks2asv_05",
        "tier": 5,
        "lessonIndex": 4,
        "name": "Viking Carved Animal-Bone Ice Skates",
        "date": "9th–10th century AD",
        "lessonLink": "Enquiry 5 · Everyday Viking Life in Jorvik",
        "accreditationCue": "Complete Enquiry 5 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_anglo_saxons_vikings/museum/museum_05_viking_bone_ice_skates.jpg",
        "archive": "The Swedish History Museum, Stockholm (Birka / SHM 5208:1640)",
        "mysteryClues": [
          {
            "label": "Shape",
            "value": "Four long, pale horse or cattle leg bones worn glassy-smooth along one flat side"
          },
          {
            "label": "Tiny Holes",
            "value": "Small circular holes drilled carefully near the ends for threading leather laces"
          },
          {
            "label": "Grip Marks",
            "value": "Cross-hatched knife grooves cut across the top of two bones where a boot heel sat"
          }
        ],
        "mysteryPrompt": "In Viking towns like Jorvik and Birka, rivers and marshes froze solid each winter—turning muddy tracks into ice highways. How did ordinary townspeople turn leftover cattle and horse bones into clever winter transport?",
        "hypotheses": [
          {
            "id": "a",
            "text": "Bone ice skates tied under leather boots to glide over ice",
            "isMatch": true,
            "note": "Spot on — skaters threaded leather straps through those drilled holes, stood on the rough knife-cut grip marks, and pushed themselves forward across frozen rivers using a pointed wooden pole."
          },
          {
            "id": "b",
            "text": "Carved flute pipes played at noisy winter feasts inside longhalls",
            "isMatch": false,
            "note": "Bone flutes have neat rows of finger holes along the hollow middle; look instead at the single strap holes at the ends and the rough cross-cuts carved for boot grip."
          },
          {
            "id": "c",
            "text": "Heavy antler hair combs carved by Coppergate workshop crafters",
            "isMatch": false,
            "note": "Jorvik combs had dozens of fine sawn teeth for combing hair; these thick solid leg bones are polished flat underneath so they slid effortlessly over ice."
          }
        ],
        "placard": "Archaeologists have dug up dozens of bone skates just like these across Viking Age trading towns—from Birka in Sweden all the way to Coppergate in Jorvik (York). Families saved long, strong horse or cattle leg bones, flattened the underside until it shone smooth, scored rough grip lines on top, and drilled strap holes to lash them under wool-lined leather shoes. Pushing with an iron-tipped pole, skaters raced swiftly across frozen rivers!",
        "revealHeading": "What Trade Lists Miss",
        "revealsWhatChroniclesMiss": "Merchant records count silver coins and silk cloth, while simple bone skates let us picture Viking children and traders laughing and gliding down frozen winter rivers.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "This well-preserved set comes from Birka in Sweden rather than York, though identical bone skates were excavated along the frozen River Ouse and Foss in Jorvik.",
        "whyItMatters": "Proves Viking townspeople recycled everyday animal bones into ingenious winter gear."
      },
      {
        "id": "ks2asv_06",
        "tier": 6,
        "lessonIndex": 5,
        "isSynthesisExhibit": true,
        "name": "Bayeux Tapestry Scene: Halley’s Comet Over England (1066)",
        "date": "c. AD 1070s (Depicting April 1066)",
        "lessonLink": "Synthesis · From 410 to 1066: One Crown, Three Rivals",
        "accreditationCue": "Settle the History Detectives’ Debate below or finish a unit quiz",
        "image": "images/ks2_anglo_saxons_vikings/museum/museum_06_bayeux_halleys_comet_1066.jpg",
        "archive": "Bayeux Museum, Normandy (Public Domain Artwork)",
        "mysteryClues": [
          {
            "label": "Sky Sign",
            "value": "A blazing spiky red-and-gold star with long fiery tails across the top right"
          },
          {
            "label": "Latin Words",
            "value": "Stitched letters above the tower reading ISTI MIRANT STELLA (“They marvel at the star”)"
          },
          {
            "label": "Lower Border",
            "value": "A crowd pointing upward in fear above faint ghostly ship hulls waiting below"
          }
        ],
        "mysteryPrompt": "In April 1066, weeks after King Harold Godwinson took the English throne, a dazzling comet blazed across the night sky for seven days. Why did embroiderers stitch frightened onlookers AND ghostly ships beside this fiery star?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A Viking star-map guiding longships from Norway to Lindisfarne",
            "isMatch": false,
            "note": "Look at the frightened crowd pointing up outside an English palace tower—this 1066 embroidery shows people fearing bad luck for newly crowned King Harold."
          },
          {
            "id": "b",
            "text": "Halley’s Comet seen in 1066 as a frightening omen of invasion",
            "isMatch": true,
            "note": "Exactly right — medieval people saw comets as warnings of doom; soon Harold faced Viking King Harald Hardrada at Stamford Bridge and Duke William’s ships at Hastings."
          },
          {
            "id": "c",
            "text": "A bright Christmas bonfire painted by monks at Canterbury Abbey",
            "isMatch": false,
            "note": "Notice the stitched Latin words ISTI MIRANT STELLA (“These men marvel at the star”) and the long streaming comet tail high above the castle roofs."
          }
        ],
        "placard": "In spring 1066, Halley’s Comet streaked across Europe’s sky just as three rivals—Harold Godwinson of England, Viking King Harald Hardrada of Norway, and Duke William of Normandy—prepared to clash for the English crown. Embroidered in coloured wool onto 70 metres of linen soon after 1066, this dramatic scene shows onlookers pointing anxiously upward while ghostly invasion ships gather in the border below.",
        "revealHeading": "What Battle Maps Miss",
        "revealsWhatChroniclesMiss": "Battle arrows show armies marching to Stamford Bridge and Hastings, while this stitched wool scene captures the fear and wonder felt by ordinary onlookers watching the 1066 sky.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "Because the Bayeux Tapestry was ordered by Duke William’s Norman circle after Hastings, it frames Halley’s Comet to make Harold’s defeat look doomed from the start.",
        "whyItMatters": "Draws together six centuries of Anglo-Saxon and Viking rule at the decisive turning point of 1066."
      }
    ]
  },
  ks2_early_islamic_baghdad: {
    "unitId": "ks2_early_islamic_baghdad",
    "title": "Early Islamic Civilisation: Baghdad",
    "era": "c. AD 750–1258",
    "keyStage": "KS2",
    "curatorDebate": {
      "title": "Settle the History Detectives’ Debate: What Made Baghdad’s Golden Age Shine Brightest?",
      "prompt": "Using these six unseen museum objects instead of palace books and city maps alone, pick one object that supports each claim below—then write your own Museum Label.",
      "writtenRecordsTerm": "palace books and city maps",
      "claimA": {
        "label": "Claim A · Caliphs, Scholars & Grand Ideas",
        "text": "Baghdad’s Golden Age shone because rich caliphs, star-mappers, and House of Wisdom translators gathered royal knowledge, medicine, and astronomy."
      },
      "claimB": {
        "label": "Claim B · Craftspeople, Travellers & Everyday Makers",
        "text": "Skilled builders, glassblowers, clay potters, metalworkers, and caravan travellers made the Golden Age real with clever everyday tools and art."
      },
      "synthesis": "Royal courts and star-maps like the silver-inlaid celestial globe prove how deeply caliphs and astronomers chased new ideas. Yet these six finds show ordinary hands built Baghdad’s fame too: plaster-carvers shaping Samarra’s walls, glassblowers crafting hospital alembics, potters packing desert canteens and golden lustre bowls, and metalworkers engraving travel inkwells."
    },
    "exhibits": [
      {
        "id": "ks2baghdad_01",
        "tier": 1,
        "lessonIndex": 0,
        "name": "Carved Abbasid Stucco Wall Panel from Samarra",
        "date": "9th century AD",
        "lessonLink": "Enquiry 1 · Building the Round City of Baghdad",
        "accreditationCue": "Complete Enquiry 1 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_early_islamic_baghdad/museum/museum_01_samarra_stucco_panel.jpg",
        "archive": "The Iraq Museum, Baghdad (Samarra Collection, 3rd c. AH)",
        "mysteryClues": [
          {
            "label": "Material",
            "value": "Thick pale gypsum plaster (stucco) deeply carved in relief"
          },
          {
            "label": "Pattern",
            "value": "Swirling grapevines, notched leaves, and beaded diamond frames"
          },
          {
            "label": "Origin",
            "value": "Excavated at Samarra, the Abbasid royal city north of Baghdad"
          }
        ],
        "mysteryPrompt": "When Caliph al-Mansur built the Round City beside the River Tigris, Iraq had very few stone quarries nearby—so builders raised walls from baked river-clay bricks. How did Abbasid artists turn plain brick walls into dazzling palace rooms?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A stone Roman temple block hauled from Hadrian’s Wall",
            "isMatch": false,
            "note": "Look at the soft gypsum plaster and beaded grapevine frames—this panel was carved in 9th-century Abbasid Iraq, not cut from Roman stone in Britain."
          },
          {
            "id": "b",
            "text": "Carved plaster art covering plain mud-brick walls",
            "isMatch": true,
            "note": "Spot on — Abbasid craftworkers coated plain baked-brick walls in smooth gypsum stucco and carved deep, shadowy patterns of vines and geometric frames."
          },
          {
            "id": "c",
            "text": "A wooden shield carved for Viking sailors in Jorvik",
            "isMatch": false,
            "note": "Viking shields were thin painted wood planks; this heavy gypsum plaster panel lined warm courtyard walls along the River Tigris."
          }
        ],
        "placard": "Carved in Iraq during the 9th century AD (3rd century AH) and preserved in the Iraq Museum in Baghdad, this gypsum-plaster (stucco) wall panel comes from Samarra—the sister Abbasid capital north of Baghdad. Because river-clay bricks looked plain on their own, skilled plaster-carvers pressed and gouged damp stucco into swirling grape leaves, pinecones, and beaded diamond borders that caught soft sunlight inside shaded halls.",
        "revealHeading": "What City Maps Miss",
        "revealsWhatChroniclesMiss": "Maps of Baghdad show giant circular walls and gates from above, whereas this carved stucco slab lets us touch the cool, leafy rooms builders actually shaped inside.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "A surviving palace wall panel from Samarra shows how grand Abbasid rooms looked, though it cannot tell us what ordinary riverside mud-brick cottages looked like inside.",
        "whyItMatters": "Shows how Abbasid builders turned simple Tigris river clay and plaster into world-famous art."
      },
      {
        "id": "ks2baghdad_02",
        "tier": 2,
        "lessonIndex": 1,
        "name": "Silver- and Copper-Inlaid Bronze Inkwell (Dawāt)",
        "date": "c. AD 1200",
        "lessonLink": "Enquiry 2 · Paper & The House of Wisdom",
        "accreditationCue": "Complete Enquiry 2 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_early_islamic_baghdad/museum/museum_02_inlaid_bronze_inkwell_walters.jpg",
        "archive": "The Walters Art Museum, Baltimore (54.514)",
        "mysteryClues": [
          {
            "label": "Shape",
            "value": "Sturdy bronze pot (8 cm tall) with a domed lid and tiny top knob"
          },
          {
            "label": "Detail",
            "value": "Bands of silver Arabic script and curling copper vines wrapped around the body"
          },
          {
            "label": "Side Rings",
            "value": "Two small metal loop-rings fastened on opposite sides for carrying"
          }
        ],
        "mysteryPrompt": "Paper books turned Baghdad’s House of Wisdom into a bustling hub of translators and poets. Look closely at this tiny 8 cm bronze pot—why did a scholar’s inkwell need a tight-fitting domed lid and two metal side-rings?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A travel-safe bronze inkpot slung from a scholar’s belt",
            "isMatch": true,
            "note": "Exactly right — called a dawāt, this heavy bronze inkwell closed tightly with its domed lid so precious soot ink never spilled when hung from a belt or book bag."
          },
          {
            "id": "b",
            "text": "A bronze oil lamp hung high inside a mosque dome",
            "isMatch": false,
            "note": "Mosque lamps were open glass bowls with chains so candlelight shone out; this solid 8 cm bronze pot has a closed lid to keep liquid ink inside."
          },
          {
            "id": "c",
            "text": "A royal cooking pot used to boil cardamom and honey",
            "isMatch": false,
            "note": "At just 8 cm tall—shorter than a coffee mug—this jewel-like bronze pot is inlaid with silver Arabic blessings wishing joy and wisdom to a writer."
          }
        ],
        "placard": "Cast in bronze around AD 1200 and signed by metalworker Muhammad ibn Abu Sahl al-Harawi, this 8 cm cylindrical inkwell gleams with silver and reddish copper inlay. Two crisp bands of Arabic calligraphy wish the owner “joy, divine grace, fortune, spiritual integrity, and piety.” Side suspension loops let clerks, translators, and officials thread a cord through the pot and carry black ink safely from library to court.",
        "revealHeading": "What Manuscript Pages Miss",
        "revealsWhatChroniclesMiss": "Completed manuscripts show neat calligraphy and finished ideas, whereas a scarred metal inkwell reveals the pocket tools scholars trusted every day to keep writing.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "A luxury silver-inlaid inkwell shows what wealthy court scribes owned, not the simple wooden or clay inkpots used by students and market clerks.",
        "whyItMatters": "Connects Baghdad’s paper revolution to the everyday writing gear that kept knowledge moving."
      },
      {
        "id": "ks2baghdad_03",
        "tier": 3,
        "lessonIndex": 2,
        "name": "Early Islamic Blown-Glass Alembic (al-Inbīq)",
        "date": "9th–11th century AD",
        "lessonLink": "Enquiry 3 · Zero, Astrolabes & Free Hospitals",
        "accreditationCue": "Complete Enquiry 3 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_early_islamic_baghdad/museum/museum_03_islamic_glass_alembic_met_cc0.jpg",
        "archive": "The Metropolitan Museum of Art, New York (38.40.195)",
        "mysteryClues": [
          {
            "label": "Material",
            "value": "Thin blown green glass (10 cm long) frosted with white age marks"
          },
          {
            "label": "Shape",
            "value": "A small open-topped round cup with a long, narrow sloping beak"
          },
          {
            "label": "Era",
            "value": "Dated to the 9th–11th centuries, the height of Baghdad’s Golden Age"
          }
        ],
        "mysteryPrompt": "Chemists and hospital doctors in Baghdad turned plain herbs and flowers into pure rosewater, soothing oils, and liquid medicines. How did this strange green glass cup with a long bird-like beak help them do it?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A glass drinking cup for feeding thirsty camels on desert roads",
            "isMatch": false,
            "note": "At just 10 cm long and thin blown glass, one clumsy camel bump would snap that slender spout—this belonged on a chemist’s workbench, not in a stable."
          },
          {
            "id": "b",
            "text": "A glass musical whistle blown by watchmen on Baghdad’s walls",
            "isMatch": false,
            "note": "Check the wide open rim and hollow downward tube: this vessel sat upside-down over a heated flask to collect cooling steam droplets."
          },
          {
            "id": "c",
            "text": "A glass steam-catcher used to drip pure medicines",
            "isMatch": true,
            "note": "Brilliant detective work — called an alembic (from Arabic al-inbīq), this glass head caught rising steam over boiling herbs and dripped pure liquid out its long beak."
          }
        ],
        "placard": "Blown from translucent green glass between the 9th and 11th centuries, this delicate 10 cm alembic—from the Arabic word al-inbīq—sat upside-down atop a heated boiling flask. As steam from crushed roses, herbs, or minerals rose into the cool glass dome, it turned back into pure liquid drops and trickled safely down the long sloping beak into a waiting medicine bottle inside pharmacies and free bimaristan hospitals.",
        "revealHeading": "What Medical Books Miss",
        "revealsWhatChroniclesMiss": "Hospital rulebooks describe doctors like al-Razi mixing syrups and eye drops, while a fragile glass alembic lets us see the exact laboratory glass that made pure medicines possible.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "A single dug-up glass alembic proves chemists distilled liquids across the early Islamic world, though it cannot tell us which herb or oil its owner brewed.",
        "whyItMatters": "Proves how Baghdad’s chemists and hospital pharmacists built real laboratory glassware—and gave English the word “alembic”."
      },
      {
        "id": "ks2baghdad_04",
        "tier": 4,
        "lessonIndex": 3,
        "name": "Silk Road Unglazed Clay Canteen (Pilgrim Flask)",
        "date": "12th–13th century AD",
        "lessonLink": "Enquiry 4 · Silk Road Caravans, Dhows & Viking Coins",
        "accreditationCue": "Complete Enquiry 4 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_early_islamic_baghdad/museum/museum_04_silk_road_canteen_flask_met_cc0.jpg",
        "archive": "The Metropolitan Museum of Art, New York (38.40.146)",
        "mysteryClues": [
          {
            "label": "Clay",
            "value": "Pale unglazed buff earthenware with a slightly rough, sandy feel"
          },
          {
            "label": "Top",
            "value": "A short flared pouring spout flanked by two arched loop handles"
          },
          {
            "label": "Front",
            "value": "Raised diamond scales and ring patterns stamped across the rounded belly"
          }
        ],
        "mysteryPrompt": "Unlike shiny glazed bowls on palace tables, this drum-shaped travel bottle has zero waterproof glaze on the outside and two sturdy clay loops beside its spout. Why did caravan riders actually want porous, unglazed clay in scorching desert heat?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A clay canteen cooling water through tiny pores",
            "isMatch": true,
            "note": "Spot on — unglazed clay slowly “sweated” tiny drops of water onto the outside; as dry desert wind dried the surface, it chilled the water inside."
          },
          {
            "id": "b",
            "text": "A heavy stone anchor tied behind Indian Ocean dhow ships",
            "isMatch": false,
            "note": "Look at the hollow flared pouring neck and delicate stamped diamond patterns—hollow baked clay floats or shatters on rocks, whereas this held fresh drinking water."
          },
          {
            "id": "c",
            "text": "A silver-plated coin box locked inside a Baghdad bazaar vault",
            "isMatch": false,
            "note": "Notice the rough buff clay and narrow drinking spout—its two arched handles held leather straps so a traveller could sling it onto a camel saddle."
          }
        ],
        "placard": "Molded from unglazed buff earthenware (18 cm tall), this wide drum-shaped canteen—often called a pilgrim flask or zimzimiyya—was built for long desert journeys between caravanserais. Caravan traders threaded rope or leather straps through the twin arched handles to hang it on a camel’s side. Because unglazed clay stays slightly porous, tiny beads of moisture evaporated in the dry desert breeze, acting like a natural fridge.",
        "revealHeading": "What Caravan Paintings Miss",
        "revealsWhatChroniclesMiss": "Silk Road maps trace glittering routes of silk and silver, while a humble sandy clay flask reminds us how every merchant first needed cool drinking water to survive the crossing.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "A molded clay canteen proves travellers engineered clever desert gear, yet an undated find without inscriptions cannot tell us which road or caravan carried it.",
        "whyItMatters": "Shows the clever everyday engineering that kept Silk Road merchants alive between desert oases."
      },
      {
        "id": "ks2baghdad_05",
        "tier": 5,
        "lessonIndex": 4,
        "name": "Abbasid Golden Lustre Bowl with Banner & Peacocks",
        "date": "AD 900s (10th century)",
        "lessonLink": "Enquiry 5 · Courtyards, Tilework & Chess in Baghdad",
        "accreditationCue": "Complete Enquiry 5 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_early_islamic_baghdad/museum/museum_05_abbasid_lustre_bowl_baghdad_cma_cc0.jpg",
        "archive": "The Cleveland Museum of Art (1959.331)",
        "mysteryClues": [
          {
            "label": "Glaze",
            "value": "Pale pottery shimmering with warm golden-olive metallic paint"
          },
          {
            "label": "Picture",
            "value": "A wide-eyed person holding an upright banner beside two huge spotted peacocks"
          },
          {
            "label": "Origin",
            "value": "Crafted in Iraq—most likely Baghdad itself—during the AD 900s"
          }
        ],
        "mysteryPrompt": "Islamic potters in Iraq did not have shiny Chinese porcelain clay or silver dishes for every home—yet this ordinary clay bowl from Baghdad glows like hammered gold. How did AD 900 potters create that metallic shimmer, and what scene fills the centre?",
        "hypotheses": [
          {
            "id": "a",
            "text": "An Anglo-Saxon wooden trencher carved from British oak timber",
            "isMatch": false,
            "note": "Check the creamy glazed ceramic surface and peacocks—Anglo-Saxon tables mostly used plain turned wood, whereas Iraqi kilns invented glowing golden lustreware."
          },
          {
            "id": "b",
            "text": "A royal solid-gold plate hammered out of melted coins",
            "isMatch": false,
            "note": "Look closely at the faint repair cracks along the white clay rim—potters fired copper and silver paints over clay twice to mimic solid gold cheaply."
          },
          {
            "id": "c",
            "text": "A Baghdad clay bowl fired with metallic golden lustre glaze",
            "isMatch": true,
            "note": "Wonderful eye — Abbasid potters in Iraq invented golden lustreware by baking silver and copper glaze over clay, here showing a banner-holder and courtyard peacocks."
          }
        ],
        "placard": "Crafted in Iraq—most likely in Baghdad itself—during the AD 900s, this 24 cm earthenware bowl showcases one of the Abbasid world’s greatest craft secrets: golden lustreware. Potters painted pale tin-glazed bowls with copper and silver oxides and fired them a second time in a low-oxygen kiln, leaving a dazzling metallic sheen. Inside, a wide-eyed figure holds a tall crescent banner between two proud spotted peacocks.",
        "revealHeading": "What Mosque Tiles Miss",
        "revealsWhatChroniclesMiss": "Mosque tilework shows pure geometry without people or animals, whereas courtyard tableware like this Baghdad bowl bursts with lively human faces, banners, and garden peacocks.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "A fine golden lustre bowl shows what wealthier Baghdadi families admired at dinner, though archaeologists cannot name the exact craftsman or household that bought it.",
        "whyItMatters": "Celebrates an authentic AD 900s Baghdad invention—golden lustreware pottery later copied across Spain and Europe."
      },
      {
        "id": "ks2baghdad_06",
        "tier": 6,
        "lessonIndex": 5,
        "isSynthesisExhibit": true,
        "name": "Silver-Inlaid Brass Celestial Globe (AD 1285–86)",
        "date": "AD 1285–86 (684 AH)",
        "lessonLink": "Enquiry 6 · The 1258 Siege of Baghdad & Surviving Ideas",
        "accreditationCue": "Complete Enquiry 6 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_early_islamic_baghdad/museum/museum_06_celestial_globe_khalili.jpg",
        "archive": "The Khalili Collection of Islamic Art (SCI 21)",
        "mysteryClues": [
          {
            "label": "Material",
            "value": "Hollow golden-brass sphere (13th century) dotted with gleaming silver specks"
          },
          {
            "label": "Pictures",
            "value": "Fine engraved animals, figures, and star-grid lines wrapping the globe"
          },
          {
            "label": "Writing",
            "value": "Arabic inscription dated AD 1285–86—twenty-seven years after Baghdad fell"
          }
        ],
        "mysteryPrompt": "In AD 1258, Hulagu Khan’s Mongol army sacked Baghdad and ruined its great libraries—yet twenty-seven years later, astronomer Muhammad ibn Mahmud al-Asturlabi crafted this star-dotted brass globe. Why does it prove Golden Age knowledge did not end in 1258?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A solid brass cannonball fired from a Mongol siege trebuchet",
            "isMatch": false,
            "note": "Look at the delicate silver star dots, constellation horses, and crisp Arabic text—a cannonball would smash flat, whereas astronomers spun this hollow globe to map the night sky."
          },
          {
            "id": "b",
            "text": "A silver-dotted star globe proving Baghdad’s science lived on",
            "isMatch": true,
            "note": "Spot on — crafted in AD 1285–86, its Arabic inscription directly cites Baghdad scholar al-Sufi’s Book of Fixed Stars, proving astronomy survived 1258 and kept shining."
          },
          {
            "id": "c",
            "text": "A metal football kicked by children in medieval Toledo plazas",
            "isMatch": false,
            "note": "Notice the thin engraved degree lines and tiny hole at the pole where an axis rod held the globe inside a sighting ring—it was a precision science tool."
          }
        ],
        "placard": "Signed by astronomer-metalworker Muhammad ibn Mahmud al-Asturlabi and dated 684 AH (AD 1285–86), this two-part brass celestial globe maps the entire night sky in three dimensions. Over a thousand stars gleam as tiny inlaid silver dots amid engraved constellations and Arabic labels. Remarkably, the inscription near the pole names al-Sufi’s Book of Fixed Stars—proving that even after Baghdad fell in 1258, scholars saved, corrected, and carried Golden Age science forward.",
        "revealHeading": "What Siege Stories Miss",
        "revealsWhatChroniclesMiss": "Accounts of 1258 focus on burning books and blackened Tigris water, while this 1285 star globe proves Golden Age astronomy kept growing and travelled west to inspire Europe.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "A surviving 1285 celestial globe proves scholars preserved al-Sufi’s star charts after 1258, though it cannot measure how many rare Baghdad books were lost forever in the siege.",
        "whyItMatters": "Ties together Baghdad’s libraries, astronomy, metalwork, and surviving legacy long after 1258."
      }
    ]
  },
  ks2_maya_civilisation: {
    "unitId": "ks2_maya_civilisation",
    "title": "The Ancient Maya",
    "era": "c. 2000 BC–Present",
    "keyStage": "KS2",
    "curatorDebate": {
      "title": "Settle the History Detectives’ Debate: What Made Maya Civilisation Last Over 3,000 Years?",
      "prompt": "Using these six unseen museum objects instead of tall stone pyramids alone, pick one object that supports each claim below—then write your own Museum Label.",
      "writtenRecordsTerm": "tall stone pyramids",
      "claimA": {
        "label": "Claim A · Royal Courts, Sacred Myths & Sky-Watchers",
        "text": "Maya cities lasted because royal queens and kings, scribes, and priests united people with carved calendars, palace rituals, and rain prayers."
      },
      "claimB": {
        "label": "Claim B · Skilled Hands, Everyday Play & Coastal Trade",
        "text": "Skilled stone carvers, woodworkers, Pok-ta-Pok ballplayers, and coastal potters kept Maya communities thriving across centuries—even after AD 900."
      },
      "synthesis": "The wooden royal mirror-bearer, the La Corona calendar panel recording queens in AD 731, and the painted plate of rain god Chahk prove how deeply Maya kings, queens, glyphs, and beliefs shaped city life. Yet these six finds tell a much wider human story too: early stoneworkers carved spouted jars without metal tools, athletes competed with stone feline hachas, and coastal potters traded glossy frog vessels long after AD 900—linking ancient ingenuity to the seven million Maya people living proudly today."
    },
    "exhibits": [
      {
        "id": "ks2maya_01",
        "tier": 1,
        "lessonIndex": 0,
        "name": "Carved Limestone Bridge-Spouted Jar",
        "date": "c. 50 BC–AD 100",
        "lessonLink": "Enquiry 1 · Stone Cities in the Rainforest",
        "accreditationCue": "Complete Enquiry 1 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_maya_civilisation/museum/museum_01_limestone_spouted_jar_met_cc0.jpg",
        "archive": "The Metropolitan Museum of Art, New York (1999.484.3)",
        "mysteryClues": [
          {
            "label": "Material",
            "value": "Hard grey-brown limestone (13.7 cm tall) hollowed smoothly inside without a potter’s wheel"
          },
          {
            "label": "Spout",
            "value": "Tall upright pouring tube joined to the wide rim by a sturdy stone bridge"
          },
          {
            "label": "Carving",
            "value": "Swirling scrolls across the belly, T-shaped patterns on the neck, and glyph-like blocks down the spout"
          }
        ],
        "mysteryPrompt": "Maya makers had no iron chisels, bronze saws, or spinning potter’s wheels. Yet around 50 BC–AD 100—centuries before the great Classic cities—someone shaped this solid block of hard limestone with a hollow bridge-spout. How on earth did early Maya craftspeople pull that off?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A bronze teapot poured by Spanish sailors arriving after AD 1500",
            "isMatch": false,
            "note": "Check the date and material: this jar is carved from solid Mesoamerican limestone around 50 BC–AD 100, over 1,400 years before any Spanish ships sailed across the Atlantic."
          },
          {
            "id": "b",
            "text": "A royal limestone crown worn atop the ruler’s head in Tikal",
            "isMatch": false,
            "note": "Look at the wide open bowl rim and vertical hollow tube linked by a stone bridge—this is a precious pouring jar, not headgear!"
          },
          {
            "id": "c",
            "text": "Patiently carved from hard stone using stone tools and sand",
            "isMatch": true,
            "note": "Brilliant detective work — working patiently with flint, obsidian, and abrasive sand, Preclassic Maya carvers hollowed hard limestone into thin-walled ritual pouring jars without a single metal chisel."
          }
        ],
        "placard": "Carved between 50 BC and AD 100 in Guatemala or southern Mexico, this 13.7 cm-tall jar was hollowed out of dense, hard limestone—long before the height of Tikal or Palenque. Early Maya makers worked entirely without metal tools or wheels, grinding stone against stone with wet sand and flint blades to leave swirling relief scrolls around the bowl, T-step frets below the rim, and carved blocks along the bridged pouring spout.",
        "revealHeading": "What Stone Pyramids Miss",
        "revealsWhatChroniclesMiss": "Giant step-pyramids show Maya builders stacked huge limestone blocks, while this palm-sized spouted jar proves they could also carve tough limestone as delicately as fine pottery.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "Even with its carved swirls and spout, this jar cannot tell us whether it held sacred ceremonial drinks inside a palace or travelled as a precious gift between early Maya towns.",
        "whyItMatters": "Proves how early Maya craftspeople mastered hard limestone engineering without metal tools or wheels."
      },
      {
        "id": "ks2maya_02",
        "tier": 2,
        "lessonIndex": 1,
        "name": "Carved Wooden Royal Mirror-Bearer",
        "date": "AD 410–650",
        "lessonLink": "Enquiry 2 · Step Pyramids, Pakal & Maya Rulers",
        "accreditationCue": "Complete Enquiry 2 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_maya_civilisation/museum/museum_02_wooden_mirror_bearer_met_cc0.jpg",
        "archive": "The Metropolitan Museum of Art, New York (1979.206.1063)",
        "mysteryClues": [
          {
            "label": "Material",
            "value": "Carved dark rainforest hardwood (35.9 cm tall) brushed with deep red hematite paint"
          },
          {
            "label": "Dress",
            "value": "Kneeling figure wearing a round earflare, carved neck pendant, and knotted waist belt"
          },
          {
            "label": "Pose",
            "value": "Both forearms raised level across the chest—originally cradling a round shiny frame"
          }
        ],
        "mysteryPrompt": "In damp tropical rainforests, wooden furniture usually rots completely away within a few decades. Yet this 1,500-year-old red-painted wooden figure survived inside a dry cave! Why did a Maya carver sculpt this kneeling courtier with his arms lifted flat in front of him?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A kneeling palace attendant carved to hold up a royal mirror",
            "isMatch": true,
            "note": "Spot on — Maya kings and queens used shiny polished iron-pyrite mirrors during palace ceremonies, and this rare wooden courtier acted as a living-style stand to hold one upright."
          },
          {
            "id": "b",
            "text": "A wooden garden scarecrow placed beside Three Sisters maize mounds",
            "isMatch": false,
            "note": "Look closely at the noble circular earflare, carved chest pendant, and smooth red hematite paint—this finely carved statue belonged in a royal court, not a cornfield."
          },
          {
            "id": "c",
            "text": "A toy soldier carved out of soft pine wood in Anglo-Saxon Britain",
            "isMatch": false,
            "note": "Notice the Mesoamerican earflare, knotted loincloth, and tropical hardwood dated AD 410–650—this is a priceless survival from a Maya royal court."
          }
        ],
        "placard": "Carved between AD 410 and 650 from dark tropical cordia wood and coated in rich red hematite pigment, this 35.9 cm kneeling figure is one of the rarest surviving Maya wooden sculptures in the world. Protected for centuries inside a dry cave, he wears an earflare, pectoral pendant, and knotted sash, raising both arms across his chest to support a now-missing polished pyrite mirror for a Maya ruler.",
        "revealHeading": "What Stone Stelae Miss",
        "revealsWhatChroniclesMiss": "Rainforest humidity destroyed almost every wooden throne, beam, and carving in Maya cities, so this lucky dry-cave survivor restores the warm red-painted wood that once filled royal palaces.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "Because the round mirror itself is missing and no ruler’s name is carved on the wood, we cannot tell which specific Ajaw or queen gazed into it.",
        "whyItMatters": "Reveals the vanished wooden treasures inside Maya palaces beyond stone pyramids and jade masks."
      },
      {
        "id": "ks2maya_03",
        "tier": 3,
        "lessonIndex": 2,
        "name": "Carved Limestone Calendar & Queens Panel (La Corona Panel 6)",
        "date": "18 August AD 731",
        "lessonLink": "Enquiry 3 · Maya Glyphs, Bark Books & Inventing Zero",
        "accreditationCue": "Complete Enquiry 3 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_maya_civilisation/museum/museum_03_la_corona_glyph_panel_pd.jpg",
        "archive": "Dallas Museum of Art, Texas (1988.15.McD)",
        "mysteryClues": [
          {
            "label": "Grid",
            "value": "Neat vertical columns and neat square blocks of Maya hieroglyphs framing two scenes"
          },
          {
            "label": "People",
            "value": "Two royal figures in feathered headdresses facing inwards inside stepped temple doorways"
          },
          {
            "label": "Exact Date",
            "value": "Carved glyphs pin down the day it was dedicated: 18 August AD 731"
          }
        ],
        "mysteryPrompt": "In the 1500s, Spanish friars burned nearly all Maya fig-bark books, leaving just four folding codices. Yet modern scholars can still read this stone slab from AD 731 down to the exact day! Who are the two figures carved inside the stone doorways—and what did scribes record beside them?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A shopping receipt listing market cacao bean prices from Tikal",
            "isMatch": false,
            "note": "Check the grand feathered headdresses, stepped temple doorways, and formal calendar blocks—this 73 cm carved monument commemorates royal history, not market shopping."
          },
          {
            "id": "b",
            "text": "Royal Maya queens framed by carved glyphs and Long Count dates",
            "isMatch": true,
            "note": "Amazing work — carved at La Corona in Guatemala, this limestone panel records two queens from powerful dynasties and locks the ceremony to the exact Maya Long Count date of 18 August AD 731."
          },
          {
            "id": "c",
            "text": "A stone map showing sea routes across the Atlantic Ocean",
            "isMatch": false,
            "note": "Look closely at the square glyph blocks and feathered royal figures—there are no oceans or coastlines here, only Maya hieroglyphic writing and calendar dates."
          }
        ],
        "placard": "Dedicated on 18 August AD 731 at La Corona in northern Guatemala, this 73.5 cm limestone panel pairs portrait carving with crisp columns of Maya hieroglyphs. The glyphs reveal how two royal women from a mighty ruling dynasty married into La Corona—one arriving in AD 520 and another celebrating the major calendar milestone of AD 731—proving how Maya writing and Long Count maths preserved women’s political history.",
        "revealHeading": "What Burned Books Miss",
        "revealsWhatChroniclesMiss": "Even after Spanish friars burned precious bark codices, carved limestone panels like this preserved exact dates, royal alliances, and the vital leadership of Maya queens.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "Official court stone panels celebrated royal ceremonies and alliances, so they stay silent about how ordinary villagers living around La Corona felt about their queens.",
        "whyItMatters": "Shows Maya hieroglyphic writing and exact Long Count calendar dates surviving in stone—honouring Maya queens too."
      },
      {
        "id": "ks2maya_04",
        "tier": 4,
        "lessonIndex": 3,
        "name": "Carved Stone Feline-Head Ballgame Hacha",
        "date": "AD 800–1100",
        "lessonLink": "Enquiry 4 · Maize Tortillas, Frothy Cacao & Pok-ta-Pok",
        "accreditationCue": "Complete Enquiry 4 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_maya_civilisation/museum/museum_04_feline_ballgame_hacha_met_cc0.jpg",
        "archive": "The Metropolitan Museum of Art, New York (1979.206.1061)",
        "mysteryClues": [
          {
            "label": "Shape",
            "value": "Flat, thin-edged stone profile (24 cm tall) shaped like a roaring jaguar or wild cat head"
          },
          {
            "label": "Details",
            "value": "Curved fangs framing an open mouth hole, deep round eye socket, and neat drilled tie-hole"
          },
          {
            "label": "Bottom Notch",
            "value": "Cut-out square notch underneath where it fitted snugly onto a player’s belt or court stand"
          }
        ],
        "mysteryPrompt": "Called a hacha—meaning “axe” because of its thin flat blade—this carved stone cat head from Guatemala or El Salvador never chopped down a single rainforest tree. Look at the square notch underneath and small tie-hole at the back: how was it used around a roaring Maya ballcourt?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A heavy farmer’s stone axe head used for clearing rainforest trees",
            "isMatch": false,
            "note": "Its porous stone teeth and cutout notch would shatter against hard timber! Its flat axe-like silhouette gave it the nickname hacha, yet its real role was ceremonial sport."
          },
          {
            "id": "b",
            "text": "A stone Pok-ta-Pok ballgame trophy mounted on a yoke or court",
            "isMatch": true,
            "note": "Spot on — Maya Pok-ta-Pok players wore stone yokes or light belt replicas fitted with carved stone hachas like this roaring feline as proud team badges and court markers."
          },
          {
            "id": "c",
            "text": "A stone grinding block for crushing soaked maize into tortilla dough",
            "isMatch": false,
            "note": "Maize cooks needed wide, sloped metate troughs with heavy rollers—look at this thin upright feline profile with its open mouth cutout and tie-hole!"
          }
        ],
        "placard": "Carved in Guatemala or El Salvador between AD 800 and 1100, this 24 cm stone feline head is a Maya ballgame hacha. Sculpted with bared fangs, a sunken eye once inlaid with shell or stone, a tie-hole near the back, and a mounting notch underneath, hachas slotted into ceremonial hip yokes or lined the edges of Pok-ta-Pok ballcourts as sacred team emblems and prizes.",
        "revealHeading": "What Empty Courts Miss",
        "revealsWhatChroniclesMiss": "Quiet stone ballcourts today look bare, whereas trophies like this feline hacha capture the roaring excitement, proud team symbols, and belt gear of live Pok-ta-Pok matches.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "A carved stone court emblem reveals how fiercely teams decorated their ballgame gear, though it cannot tell us the final score or rules of a local match.",
        "whyItMatters": "Connects everyday Maya craftsmanship directly to the sacred drama and sport of Pok-ta-Pok."
      },
      {
        "id": "ks2maya_05",
        "tier": 5,
        "lessonIndex": 4,
        "name": "Painted Ceramic Plate with the Rain God Chahk",
        "date": "AD 600–800",
        "lessonLink": "Enquiry 5 · Maize Gods, Rain Caves & Chichén Itzá",
        "accreditationCue": "Complete Enquiry 5 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_maya_civilisation/museum/museum_05_chahk_rain_plate_met_cc0.jpg",
        "archive": "The Metropolitan Museum of Art, New York (2021.320)",
        "mysteryClues": [
          {
            "label": "Centre",
            "value": "A fine black-ink painting on cream clay showing a figure amid swirling water serpents"
          },
          {
            "label": "Writing",
            "value": "Columns of delicate hieroglyphs and bar-and-dot numbers painted beside the scene"
          },
          {
            "label": "Rim",
            "value": "Wide 41.9 cm feast dish bordered by a bold deep-red band and water creatures"
          }
        ],
        "mysteryPrompt": "In hot limestone lands where dry months could ruin every maize crop, Maya families relied deeply on one sky-and-storm deity. Look closely inside this giant 42 cm painted feast plate: who is painted gliding through the swirling water scrolls—and why put his story on a serving dish?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A dinner plate decorated with ordinary sea fish from modern Belize",
            "isMatch": false,
            "note": "Look at the horned serpent curls, formal hieroglyph columns, and crowned figure in the middle—this AD 600–800 vessel depicts sacred Maya mythology, not everyday fish."
          },
          {
            "id": "b",
            "text": "A shield carried by Spanish soldiers in the 1500s across Yucatán",
            "isMatch": false,
            "note": "This delicate cream-slipped clay dish (41.9 cm wide) was fired in a Maya workshop between AD 600 and 800, centuries before European contact."
          },
          {
            "id": "c",
            "text": "A feast dish painting the Maya rain god Chahk and sacred glyphs",
            "isMatch": true,
            "note": "Wonderful detective work — Maya artists painted fine calligraphy showing Chahk, the rain and lightning god, amidst water scrolls to honour life-giving storms at royal feasts."
          }
        ],
        "placard": "Spanning nearly 42 centimetres wide, this Classic Maya serving plate (AD 600–800) was painted by a master scribe-artist in fine black line over creamy slip, framed by a deep red rim. In the centre, the rain god Chahk emerges among swirling water-serpent scrolls while columns of painted hieroglyphs and bar-and-dot numerals record the mythic date and sacred feast.",
        "revealHeading": "What Temple Ruins Miss",
        "revealsWhatChroniclesMiss": "Steep stone pyramids like El Castillo feel distant and silent, whereas this painted feast dish brings Maya beliefs about Chahk’s life-giving rain right onto the banquet table.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "A grand painted dish shows how wealthy nobles pictured Chahk at royal banquets, though it cannot reveal the simpler clay bowls ordinary farmers set at home rain altars.",
        "whyItMatters": "Shows how Maya scribes united fine art, calendar glyphs, and rain-god beliefs on shared feastware."
      },
      {
        "id": "ks2maya_06",
        "tier": 6,
        "lessonIndex": 5,
        "isSynthesisExhibit": true,
        "name": "Maya Plumbate Ceramic Frog Trade Vessel",
        "date": "AD 900–1200",
        "lessonLink": "Enquiry 6 · The AD 900 Mystery & Seven Million Living Maya",
        "accreditationCue": "Complete Enquiry 6 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_maya_civilisation/museum/museum_06_plumbate_frog_vessel_lacma_pd.jpg",
        "archive": "Los Angeles County Museum of Art (AC1993.217.17)",
        "mysteryClues": [
          {
            "label": "Surface",
            "value": "Shiny dark bronze-grey metallic glaze—the only true glazed pottery of ancient Mesoamerica"
          },
          {
            "label": "Creature",
            "value": "Sculpted crouching frog with folded back legs, webbed toes, and head lifting upward"
          },
          {
            "label": "Date",
            "value": "Fired along Guatemala’s coast between AD 900 and AD 1200—after Tikal’s decline"
          }
        ],
        "mysteryPrompt": "Old textbooks once claimed the Maya “vanished” mysteriously right around AD 900. Yet this gleaming frog jar was made in Guatemala between AD 900 and 1200—and similar jars have been dug up hundreds of miles away! How does this shiny Postclassic frog shatter the “vanished Maya” myth?",
        "hypotheses": [
          {
            "id": "a",
            "text": "Postclassic Maya workshops thrived and traded shiny pottery after AD 900",
            "isMatch": true,
            "note": "Case cracked! Crafted along Guatemala’s coastal piedmont after AD 900, shiny Plumbate frog jars travelled across busy sea and overland networks for centuries—proving Maya communities adapted and thrived right down to today’s seven million Maya people."
          },
          {
            "id": "b",
            "text": "An iron kettle forged inside a desert pyramid during the reign of Pakal",
            "isMatch": false,
            "note": "It looks almost like dark bronze metal, yet it is actually fired ceramic clay with natural iron-rich plumbate glaze, made centuries after King Pakal’s AD 683 burial."
          },
          {
            "id": "c",
            "text": "A European teacup brought by Victorian explorers hunting jungle ruins",
            "isMatch": false,
            "note": "Notice the crouching Maya rain-herald frog sculpted in relief—this jar was fired by Mesoamerican potters between AD 900 and 1200, long before Victorian explorers."
          }
        ],
        "placard": "Fired in the coastal piedmont of Guatemala between AD 900 and 1200, this 12.7 cm-tall effigy jar belongs to the famous Plumbate tradition—ancient America’s only naturally glazed, metallic-sheen pottery. Shaped like a crouching frog (a messenger of welcome rains), prized Plumbate vessels travelled hundreds of miles along Postclassic Maya canoe and trade routes, proving Maya skill and trade endured long after AD 900—and live on among over seven million Maya people today.",
        "revealHeading": "What “Lost City” Myths Miss",
        "revealsWhatChroniclesMiss": "Dramatic stories about abandoned southern jungles make it sound as if everyone disappeared at AD 900, whereas Postclassic Plumbate jars prove thriving towns, coastal trade, and Maya artistry kept going strong.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "A coastal trade jar proves Maya workshops flourished after AD 900, though it cannot by itself explain the mix of droughts, forest clearing, and wars that emptied older southern plazas like Tikal.",
        "whyItMatters": "Shatters the myth that the Maya vanished at AD 900—bridging ancient resilience to seven million living Maya people today."
      }
    ]
  },
  ks2_kingdom_of_benin: {
    "unitId": "ks2_kingdom_of_benin",
    "title": "The Kingdom of Benin",
    "era": "c. AD 900–Present",
    "keyStage": "KS2",
    "curatorDebate": {
      "title": "Settle the History Detectives’ Debate: What Made the Kingdom of Benin Last for Centuries?",
      "prompt": "Using these six unseen museum objects instead of foreign visitors’ sketches alone, pick one object that supports each claim below—then write your own Museum Label.",
      "writtenRecordsTerm": "foreign visitors’ sketches",
      "claimA": {
        "label": "Claim A · Royal Power, Guild Skill & Trade Wealth",
        "text": "Benin grew strong through clever craft guilds, grand palace buildings, and overseas trade that brought copper, brass, and cowrie shells to the Oba’s court."
      },
      "claimB": {
        "label": "Claim B · Shared Beliefs, Family Memory & Living Tradition",
        "text": "Edo communities stayed united through deep rainforest roots, sacred rituals honouring royal mothers and ancestors, and crafts still passed down today."
      },
      "synthesis": "Royal brass-casters and palace builders left behind extraordinary treasures—from the towering shingled palace turret to hollow-cast leopard water vessels and European-linked trade bracelets. Yet these surviving objects prove Benin’s strength rested just as deeply on shared rainforest symbols, respect for Queen Mothers and ancestors, and living Edo carving traditions that carried on even after 1897."
    },
    "exhibits": [
      {
        "id": "ks2benin_01",
        "tier": 1,
        "lessonIndex": 0,
        "name": "Cast Brass Elephant-Head Hip Pendant",
        "date": "17th–18th Century",
        "lessonLink": "Enquiry 1 · Rainforest Kingdom & Early Symbols",
        "accreditationCue": "Complete Enquiry 1 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_kingdom_of_benin/museum/museum_01_elephant_hip_pendant_markk.jpg",
        "archive": "Museum am Rothenbaum (MARKK), Hamburg / Restituted to Nigeria, 2022 (C 3826)",
        "mysteryClues": [
          {
            "label": "Animal",
            "value": "Two curved tusks arching over almond-shaped eyes on a broad brass brow"
          },
          {
            "label": "Trunk",
            "value": "Long ribbed trunk curving down and ending in a tiny gripping hand and ring"
          },
          {
            "label": "Backing",
            "value": "Flat-backed brass ornament made to hang at a chief’s waist sash"
          }
        ],
        "mysteryPrompt": "Look closely at the very tip of this elephant’s long curling trunk—it turns into a small human hand holding a ring! Why did an Edo rainforest chief wear a heavy brass elephant face at his waist?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A bronze bell hung outside village gates to warn of jungle storms",
            "isMatch": false,
            "note": "Look at the flat curved plaque shape and small suspension loop—this piece was worn on a chief’s belt rather than hung on a wooden wall."
          },
          {
            "id": "b",
            "text": "A royal belt badge linking rainforest strength with clever skill",
            "isMatch": true,
            "note": "Spot on — in Edo symbolism the forest elephant stood for unstoppable strength, while the hand at the tip of its trunk stood for human skill and smart leadership."
          },
          {
            "id": "c",
            "text": "A carved wooden farming tool used for digging red-clay earthworks",
            "isMatch": false,
            "note": "Check the material and shape: this is cast brass decorated with raised tusks and eyes, far too precious for digging earthworks."
          }
        ],
        "placard": "The rainforest gave early Edo communities towering trees, yams, and mighty elephants. Edo chiefs wore cast brass hip pendants like this one fastened to their knotted wrapper cloths during court ceremonies. Look closely at the elephant’s trunk: the sculptor shaped its tip like a tiny human hand, blending the giant power of the rainforest with the clever skill of Edo hands. Looted in 1897, this pendant was returned by Hamburg to Nigeria in 2022.",
        "revealHeading": "What Maps Miss",
        "revealsWhatChroniclesMiss": "Maps show where the Nigerian rainforest grew, while this waist ornament reveals how Edo leaders turned rainforest animals into badges of strength and wisdom.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "This brass casting comes from the 1600s–1700s, so while elephant symbols went back centuries, we cannot use it alone to date the earliest Ogiso towns.",
        "whyItMatters": "Connects the natural wealth of the southern Nigerian rainforest directly to Edo royal symbolism."
      },
      {
        "id": "ks2benin_02",
        "tier": 2,
        "lessonIndex": 1,
        "name": "Brass Plaque of the Royal Palace Entrance",
        "date": "16th–17th Century",
        "lessonLink": "Enquiry 2 · Golden Benin City & The Oba’s Palace",
        "accreditationCue": "Complete Enquiry 2 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_kingdom_of_benin/museum/museum_02_palace_entrance_plaque_bm.jpg",
        "archive": "The British Museum, London (Af1898,0115.46)",
        "mysteryClues": [
          {
            "label": "Roof",
            "value": "Rows of neatly layered wooden roof shingles rising into a tall stepped turret"
          },
          {
            "label": "Emblem",
            "value": "A sculpted brass python slithering head-downward straight down the turret"
          },
          {
            "label": "Doorway",
            "value": "Two warriors with patterned shields guarding the carved royal archway"
          }
        ],
        "mysteryPrompt": "Benin City’s vast wooden-and-clay royal palace was damaged and burned in 1897, leaving almost no original roofs standing. What secret details about how the Oba’s palace looked can we still discover on this single brass plaque?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A simple village market stall built with woven palm-leaf mats",
            "isMatch": false,
            "note": "Look at the grand rows of heavy wooden shingles, tall spire, and uniformed palace shield-guards—this depicts the Oba’s royal courtyard entrance."
          },
          {
            "id": "b",
            "text": "An ancient stone fortress copied from visitors’ castles in Lisbon",
            "isMatch": false,
            "note": "Notice the steep shingled roof and the sacred Edo brass python winding down the turret—this was unmistakably Edo architecture."
          },
          {
            "id": "c",
            "text": "The Oba’s shingled palace roof topped with a sacred brass python",
            "isMatch": true,
            "note": "Exactly right — Igun Street artists literally cast a miniature picture of the palace entrance, proving brass pythons really slithered down its wooden turrets."
          }
        ],
        "placard": "Under Oba Ewuare the Great and his successors, Benin City’s royal palace grew into a maze of grand courtyards, carved pillars, and towering roofs. Because the old timber roofs were lost in 1897, this plaque acts like a bronze snapshot from the 1500s. It shows rows of split-wood shingles, a steep central turret guarded by a giant brass python, and two armoured warriors standing watch beside young royal pages.",
        "revealHeading": "What Foreign Sketches Miss",
        "revealsWhatChroniclesMiss": "European drawings from the 1600s often guessed what buildings looked like from far away, while an Edo artist made this exact portrait from inside the courtyard.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "A flat brass plaque shows one grand gateway in gleaming metal, not the bright painted red-clay walls or everyday rooms behind it.",
        "whyItMatters": "Gives Year 5 and Year 6 detectives direct eyewitness proof of Benin City’s lost palace architecture."
      },
      {
        "id": "ks2benin_03",
        "tier": 3,
        "lessonIndex": 2,
        "name": "Hollow-Cast Brass Leopard Aquamanile",
        "date": "17th Century",
        "lessonLink": "Enquiry 3 · Igun Street Lost-Wax Brass-Casters",
        "accreditationCue": "Complete Enquiry 3 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_kingdom_of_benin/museum/museum_03_leopard_aquamanile_berlin.jpg",
        "archive": "Ethnological Museum, Berlin",
        "mysteryClues": [
          {
            "label": "Spots",
            "value": "Hundreds of crisp round ring-spots punched across the brass fur"
          },
          {
            "label": "Head Lid",
            "value": "A tiny hinged metal flap nestled neatly between the two upright ears"
          },
          {
            "label": "Casting",
            "value": "Hollow-cast inside so liquid could fill the body and pour cleanly"
          }
        ],
        "mysteryPrompt": "Look carefully between this brass leopard’s upright ears—there is a tiny hinged trapdoor on top of its head! Why did Igun Street master smiths go to the trouble of casting this fierce leopard hollow inside?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A hollow royal jug used to pour clean water over the Oba’s hands",
            "isMatch": true,
            "note": "Spot on — attendants poured water through the hinged lid on its head, and it streamed smoothly out through the leopard’s pierced nostrils during royal ceremonies."
          },
          {
            "id": "b",
            "text": "A heavy solid statue used to weigh sacks of pepper at Gwato port",
            "isMatch": false,
            "note": "Check the hinged opening on top of the head—a solid market weight would never need a hollow core or tiny pouring flap."
          },
          {
            "id": "c",
            "text": "A hollow bronze money box holding strings of white cowrie shells",
            "isMatch": false,
            "note": "Cowrie shells were threaded on long strings in market baskets; this delicate lost-wax vessel held water for sacred palace hand-washing."
          }
        ],
        "placard": "This crouching brass leopard is one of the finest tests of lost-wax skill from Igun Street. Unlike a solid block of metal, a water vessel (called an aquamanile) had to be completely hollow inside with zero cracks or leaks. Smiths sculpted a clay core, wrapped it in beeswax carved with hundreds of tiny circle-spots, and poured molten brass into the mould. During palace rituals, clean water poured in through the hinged crown and flowed out of the leopard’s nostrils over the Oba’s hands.",
        "revealHeading": "What Written Lists Miss",
        "revealsWhatChroniclesMiss": "Written lists call Benin’s sculptures simple idols, while a watertight hinged leopard jug proves Igun Street brass-casters were master engineers.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "Looking at the finished brass leopard shows the end result, not the hot charcoal furnaces or months of clay-and-wax preparation in the workshop.",
        "whyItMatters": "Brings the clever three-step lost-wax casting technique vividly to life."
      },
      {
        "id": "ks2benin_04",
        "tier": 4,
        "lessonIndex": 3,
        "name": "Queen Mother (Iyoba) Sacred Altar Tableau",
        "date": "18th Century",
        "lessonLink": "Enquiry 4 · Queen Mother Idia & Royal Court Rituals",
        "accreditationCue": "Complete Enquiry 4 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_kingdom_of_benin/museum/museum_04_iyoba_altar_tableau_met.jpg",
        "archive": "The Metropolitan Museum of Art, New York (1991.17.111)",
        "mysteryClues": [
          {
            "label": "Crown",
            "value": "Tall central woman wearing a pointed coral-bead headdress and stacked collar"
          },
          {
            "label": "Circle",
            "value": "Six female attendants linking arms and holding ceremonial fans beside her"
          },
          {
            "label": "Plinth",
            "value": "Square platform carved with woven basketwork patterns and a ram’s head"
          }
        ],
        "mysteryPrompt": "Many Benin brasses show warriors or the Oba, yet here the central figure wears the tall pointed coral headdress of the Iyoba (Queen Mother) surrounded by women holding fans. What does this altar group tell us about royal women in Benin?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A toy model made for royal children inside the outer town walls",
            "isMatch": false,
            "note": "Look at the tall ceremonial coral crown, ram’s-head altar base, and sacred hand fans—this stood on an honoured ancestral shrine."
          },
          {
            "id": "b",
            "text": "A group of European traders waiting to buy ivory at the palace gate",
            "isMatch": false,
            "note": "Notice the pointed coral crown, beaded tunics, and round Edo court fans—every figure here belongs to the Queen Mother’s own palace at Uselu."
          },
          {
            "id": "c",
            "text": "A sacred shrine honouring the Queen Mother’s high rank and power",
            "isMatch": true,
            "note": "Spot on — ever since Queen Mother Idia helped Oba Esigie in the 1500s, the Iyoba ruled her own palace and received dedicated ancestral altar bronzes."
          }
        ],
        "placard": "Ever since wise Queen Mother Idia guided her son Oba Esigie around 1504, the Iyoba held one of the highest ranks in the entire Kingdom of Benin. She lived in her own walled palace at Uselu with her own court, chiefs, and attendants. On this 18th-century brass altar tableau, the Queen Mother stands tallest in the centre wearing her tall curved coral headdress, linked arm-in-arm with six royal attendants carrying woven fans and emblems of peace.",
        "revealHeading": "What Foreign Sketches Miss",
        "revealsWhatChroniclesMiss": "Visiting European sailors rarely met royal women inside the inner courts, whereas Edo artists cast the Queen Mother’s court in enduring brass.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "This royal shrine bronze shows court life in the Queen Mother’s palace, not the daily farm work of ordinary Edo women growing yams and weaving cloth.",
        "whyItMatters": "Shows pupils the real political and spiritual respect given to women leaders like Queen Mother Idia."
      },
      {
        "id": "ks2benin_05",
        "tier": 5,
        "lessonIndex": 4,
        "name": "Cast Brass Bracelet With Portuguese Heads and Mudfish",
        "date": "18th–19th Century",
        "lessonLink": "Enquiry 5 · Global Trade & Sea-God Olokun",
        "accreditationCue": "Complete Enquiry 5 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_kingdom_of_benin/museum/museum_05_portuguese_mudfish_bracelet_met.jpg",
        "archive": "The Metropolitan Museum of Art, New York (1991.17.78)",
        "mysteryClues": [
          {
            "label": "Visitors",
            "value": "Bearded European faces in flat hats with long straight hair in copper inlay"
          },
          {
            "label": "Creatures",
            "value": "Curled mudfish neatly placed right between every bearded European head"
          },
          {
            "label": "Metal",
            "value": "Gleaming yellow brass wristband inlaid with warm reddish copper details"
          }
        ],
        "mysteryPrompt": "Look at the two alternating pictures circling this royal brass wristband: bearded Portuguese visitors sit right next to sacred Edo mudfish! Why did an Edo artist pair foreign sea-traders with river mudfish on the same bracelet?",
        "hypotheses": [
          {
            "id": "a",
            "text": "Edo linked European ocean ships and trade brass to sea-god Olokun",
            "isMatch": true,
            "note": "Spot on — Portuguese ships arrived across the deep ocean carrying brass manillas and coral beads, so Edo artists linked their trade wealth to Olokun, god of the sea."
          },
          {
            "id": "b",
            "text": "Portuguese sailors sold ready-made brass bracelets from Lisbon factories",
            "isMatch": false,
            "note": "Look at the Edo mudfish, stippled dots, and river-leaf scrolls—this cuff was designed and cast right inside Benin by Edo royal smiths."
          },
          {
            "id": "c",
            "text": "Benin fishermen used the cuff to measure river mudfish before market",
            "isMatch": false,
            "note": "Notice the gleaming copper inlay and fine twisted rope borders—this was ceremonial court jewellery worn on the wrist, not a market tool."
          }
        ],
        "placard": "When Portuguese ships first reached Benin’s coast in 1485, Edo people saw these pale, bearded sailors emerging from the horizon of the deep ocean—the realm of sea-god Olokun! Because European ships brought treasured red coral beads and thousands of brass manillas to melt down, Edo artists paired bearded Portuguese portraits directly alongside Olokun’s sacred mudfish. Worn on a chief’s arm, this copper-inlaid bracelet turned global trade into royal Benin art.",
        "revealHeading": "What Trade Ledgers Miss",
        "revealsWhatChroniclesMiss": "European shipping lists count bags of pepper and metal rings, while this bracelet shows how Benin welcomed foreign goods into its own sacred beliefs.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "Artistic portraits of Portuguese traders on royal jewellery do not show the hard bargaining or later disputes that happened down at coastal ports.",
        "whyItMatters": "Reveals how Benin stayed in charge of its trade and blended new global contacts into Edo culture."
      },
      {
        "id": "ks2benin_06",
        "tier": 6,
        "lessonIndex": 5,
        "isSynthesisExhibit": true,
        "name": "Carved Wooden Ancestral Rattle Staff (Ukhurhe)",
        "date": "1900s (20th Century)",
        "lessonLink": "Enquiry 6 · Beyond 1897 & Living Edo Heritage Today",
        "accreditationCue": "Settle the History Detectives’ Debate below or finish Enquiry 6",
        "image": "images/ks2_kingdom_of_benin/museum/museum_06_wooden_rattle_staff_ukhure_cma.jpg",
        "archive": "The Cleveland Museum of Art, Ohio (1998.85)",
        "mysteryClues": [
          {
            "label": "Material",
            "value": "Tall carved hardwood rod rubbed with white chalk and tied with cowrie shells"
          },
          {
            "label": "Chamber",
            "value": "Hollow carved section near the top holding a loose wooden rattle inside"
          },
          {
            "label": "Date",
            "value": "Carved in the 1900s—after the 1897 invasion—for an Edo family shrine"
          }
        ],
        "mysteryPrompt": "In February 1897, British forces carried away around four thousand royal bronzes and ivories from Benin City. Yet this wooden ancestral rattle staff—tied with cowrie shells and rubbed with white chalk—was carved AFTER 1897 in the 1900s. What does it prove?",
        "hypotheses": [
          {
            "id": "a",
            "text": "Edo craftsmen stopped carving ancestral shrine pieces after 1897",
            "isMatch": false,
            "note": "Check the date: this rattle staff was carved in the 1900s! Edo woodcarvers and brass-casters kept their guilds and traditions alive."
          },
          {
            "id": "b",
            "text": "Edo guilds and family traditions stayed alive even after 1897",
            "isMatch": true,
            "note": "Brilliant — when struck on the floor, its hidden wooden rattle still called ancestors to hear family prayers, proving Benin’s living culture never died in 1897."
          },
          {
            "id": "c",
            "text": "A European walking stick copied from a London museum display case",
            "isMatch": false,
            "note": "Look at the Edo coral crowns, cowrie-shell ring, and chalk rubbing—this ukhurhe staff was carved for genuine Edo ancestral prayers."
          }
        ],
        "placard": "Shaped like a jointed bamboo stalk, an ukhurhe rattle staff stood on Edo ancestral altars and was tapped on the ground so the wooden block rattling inside would call past generations to listen to family prayers. Even though the 1897 British expedition looted thousands of older palace treasures, Edo carvers and brass-casters rebuilt their workshops—and Benin’s monarchy was restored in 1914. Carved in the 1900s, this staff reminds us that Edo heritage is a living story, alongside modern efforts to return looted bronzes home to Benin City.",
        "revealHeading": "What 1897 Auction Lists Miss",
        "revealsWhatChroniclesMiss": "Old 1897 sale catalogues make Benin sound like a vanished past, while a 20th-century ukhurhe staff proves Edo craft, prayer, and identity endured.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "A staff preserved in an overseas museum shows ongoing Edo craftsmanship, though it cannot tell us the exact names of every family member it honoured.",
        "whyItMatters": "Completes the unit with dignity—showing both why restitution matters today and how living Edo traditions thrive."
      }
    ]
  },
  ks2_crime_and_punishment: {
    "unitId": "ks2_crime_and_punishment",
    "title": "Crime & Punishment Through Time",
    "era": "AD 43–Present",
    "keyStage": "KS2",
    "curatorDebate": {
      "title": "Settle the History Detectives’ Debate: Did Law & Order Depend Most on Fear of Punishment — Or Community Trust & Smart Clues?",
      "prompt": "Using these six unseen museum objects instead of law books and court rolls alone, pick one object that supports each claim below—then write your own Museum Label.",
      "writtenRecordsTerm": "law books and court rolls",
      "claimA": {
        "label": "Claim A · Badges of Power, Courts & Royal Authority",
        "text": "Keeping the peace from Roman towns to Victorian cities depended mainly on rulers’ symbols of authority, official seals, constables’ crowns, and strict detective records."
      },
      "claimB": {
        "label": "Claim B · Everyday Self-Protection, Oaths & Neighbourhood Beliefs",
        "text": "Ordinary people shaped justice just as strongly through personal keys, sworn oaths, local folklore, and clever everyday ways to protect their homes."
      },
      "synthesis": "King Æthelwulf’s royal gold ring, William’s medieval court seal, Georgian tipstaves, and Bertillon’s 1894 measurement card show how rulers and officers built official systems to prove identity and authority. Yet the bronze Roman ring-key and the hidden Bellarmine bottle prove that for centuries ordinary households relied on their own locks, local customs, and neighbourhood vigilance long before modern police and forensics arrived."
    },
    "exhibits": [
      {
        "id": "ks2cp_01",
        "tier": 1,
        "lessonIndex": 0,
        "name": "Romano-British Bronze Finger-Ring Key",
        "date": "c. AD 50–250 (Roman Britain)",
        "lessonLink": "Enquiry 1 · Roman Law, Twelve Tables & Bath Curse Tablets",
        "accreditationCue": "Complete Enquiry 1 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_crime_and_punishment/museum/museum_01_roman_ring_key.jpg",
        "archive": "Portable Antiquities Scheme / Somerset County Council (FindID 572681)",
        "mysteryClues": [
          {
            "label": "Top View",
            "value": "Circular green-patinated bronze hoop sized to slip onto an adult finger"
          },
          {
            "label": "Side View",
            "value": "Flat bell-shaped metal plate sticking straight out from the ring band"
          },
          {
            "label": "Cutout",
            "value": "Crisp T-shaped slot pierced through the plate like teeth on an old door key"
          }
        ],
        "mysteryPrompt": "In Roman towns across Britain, wealthy citizens had no modern banks or police patrols—yet Bath curse tablets show how much people worried about thieves! Why would a Roman townsfolk wear this heavy bronze finger ring with a slotted metal plate sticking out of the side?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A bronze wax stamp used by Roman governors to seal bathhouse roofs",
            "isMatch": false,
            "note": "Look closely at the deep T-shaped cutout in the projecting plate—a flat signet ring held a shallow picture, whereas this slotted ward turned inside a lock."
          },
          {
            "id": "b",
            "text": "A miniature sundial ring worn by Roman soldiers on Hadrian’s Wall",
            "isMatch": false,
            "note": "Roman pocket sundials used tiny pinhole sights and hour markings; this thick pierced plate was built to slide into a wooden box lock."
          },
          {
            "id": "c",
            "text": "A strongbox key worn on the finger to beat pickpockets",
            "isMatch": true,
            "note": "Spot on — before trousers had zipped pockets, Romans wore their valuables-chest key right on their finger so nobody could snatch the key while they shopped or bathed."
          }
        ],
        "placard": "Found in Somerset and recorded by the Portable Antiquities Scheme, this copper-alloy ring combines jewellery with everyday home security. In Roman Britain, citizens trusted the law courts and the Twelve Tables—or scratched curse tablets in Bath when goods vanished—but their first defence was a locked wooden chest. Wearing the T-slotted key on your finger kept money and papers safe from pickpockets.",
        "revealHeading": "What Law Codes Miss",
        "revealsWhatChroniclesMiss": "Roman law tablets describe grand courtroom rules, while a single bronze ring-key reveals how ordinary townsfolk guarded their own belongings every single day.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "Because this ring was found lost in Somerset soil without its wooden chest, we cannot tell what treasures—coins, spices, or letters—it once locked away.",
        "whyItMatters": "Shows how Roman Britons protected their property personally before organised police forces existed."
      },
      {
        "id": "ks2cp_02",
        "tier": 2,
        "lessonIndex": 1,
        "name": "King Æthelwulf’s Gold Oath & Royal Ring",
        "date": "c. AD 839–858 (Wessex)",
        "lessonLink": "Enquiry 2 · Anglo-Saxon Tithings, Wergild & Trial by Ordeal",
        "accreditationCue": "Complete Enquiry 2 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_crime_and_punishment/museum/museum_02_aethelwulf_gold_ring.jpg",
        "archive": "The British Museum, London (1829,1114.1 · Found at Laverstock, Wiltshire)",
        "mysteryClues": [
          {
            "label": "Material",
            "value": "Heavy hammered gold inlaid with dark black niello metal"
          },
          {
            "label": "Upper Scene",
            "value": "Two long-tailed peacocks facing a round Christian cross-tree symbol"
          },
          {
            "label": "Letters",
            "value": "Bold gold capitals around the bottom band spelling “...ELWV...” (ÆTHELVVLF R)"
          }
        ],
        "mysteryPrompt": "Found in a cart rut in Wiltshire, this gleaming gold ring belonged to King Æthelwulf of Wessex—Alfred the Great’s father! In an Anglo-Saxon kingdom without professional lawyers or modern paperwork, why did royal rings like this play such an important part in keeping law and loyalty?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A royal gift sealing sworn oaths of loyalty and high rank under Saxon law",
            "isMatch": true,
            "note": "Spot on — Anglo-Saxon law ran on sworn oaths and rank (wergild); kings gave inscribed gold rings to trusted noblemen and lawgivers to seal loyalty and prove royal backing."
          },
          {
            "id": "b",
            "text": "A gold coin melted down to pay a village ceorl’s fine at the hundred court",
            "isMatch": false,
            "note": "Look at the delicate peacocks and King Æthelwulf’s engraved royal title—ordinary wergild fines were paid in silver pennies or cattle, not a named king’s ring."
          },
          {
            "id": "c",
            "text": "A silver-plated badge worn by medieval sheriffs inside Norman forests",
            "isMatch": false,
            "note": "Notice the pure gold work and Old English royal name Æthelwulf—this ring dates to the 840s AD, more than two hundred years before the Norman Conquest."
          }
        ],
        "placard": "Discovered in Wiltshire in 1780, this priceless gold and black-niello ring carries the royal title ÆTHELVVLF R—King Æthelwulf of Wessex (AD 839–858), father of Alfred the Great. In Anglo-Saxon England, justice relied on community tithings, sworn oaths, and wergild—the compensation value set by your rank. A king’s ring honoured loyal thanes who upheld the king’s peace and swore truthful oaths in court.",
        "revealHeading": "What Law Books Miss",
        "revealsWhatChroniclesMiss": "Written Anglo-Saxon laws list dry fines and shillings, while this glowing gold ring shows how kings used precious gifts, faith, and honour to bind lawgivers together.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "Although it bears King Æthelwulf’s name, we do not know whether the king wore it himself or presented it to a trusted Wessex lord who dropped it near Laverstock.",
        "whyItMatters": "Brings to life how oath-keeping, Christianity, and rank worked together in Anglo-Saxon justice."
      },
      {
        "id": "ks2cp_03",
        "tier": 3,
        "lessonIndex": 2,
        "name": "Medieval Lead Seal Matrix (“William son of James”)",
        "date": "13th century (c. AD 1200–1300)",
        "lessonLink": "Enquiry 3 · Norman Forest Laws, Sanctuary & Royal Courts",
        "accreditationCue": "Complete Enquiry 3 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_crime_and_punishment/museum/museum_03_medieval_lead_seal_matrix.jpg",
        "archive": "Portable Antiquities Scheme / Norfolk County Council (FindID 102434)",
        "mysteryClues": [
          {
            "label": "Shape",
            "value": "Flat grey circular lead disc (34 mm wide) with a broken hanging loop at the top"
          },
          {
            "label": "Centre",
            "value": "Carved three-petalled lily symbol (fleur-de-lis) across a hairline crack"
          },
          {
            "label": "Writing",
            "value": "Latin letters reading backwards around the rim: “+ SIGILL’ WILELMI · FI . IACO”"
          }
        ],
        "mysteryPrompt": "Look closely at the Latin writing around the edge of this little medieval lead disc from Norfolk: every single letter has been carved backwards like a mirror! Why did an Englishman named William son of James carry a backwards-carved disc hung from his belt?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A coded charm buried by medieval poachers inside the New Forest",
            "isMatch": false,
            "note": "Look at the Latin words SIGILL’ WILELMI (‘Seal of William’) and the top suspension loop—this was an everyday legal tool, not a secret woodland charm."
          },
          {
            "id": "b",
            "text": "A wax-seal stamp carved backwards to press legal papers",
            "isMatch": true,
            "note": "Exactly right — when William pressed this lead stamp into soft warm beeswax on a court paper or land promise, the mirror-writing flipped forwards as his official signature."
          },
          {
            "id": "c",
            "text": "A counterfeit silver penny struck by thieves to spend in London markets",
            "isMatch": false,
            "note": "Silver pennies were tiny, thin, and carried the king’s head—this thick 34 mm lead disc had a hanging loop and William’s own name for stamping wax seals."
          }
        ],
        "placard": "In medieval England, most people could not sign their name with a quill pen—so they proved honesty in royal and manor courts using a personal seal. By carving ‘Seal of William son of James’ backwards into lead, the metalworker made sure that pressing the disc into melted wax produced crisp, forward-reading letters and a fleur-de-lis crest. A wax seal showed judges and neighbours that a promise or court record had not been tampered with.",
        "revealHeading": "What Royal Charters Miss",
        "revealsWhatChroniclesMiss": "Grand documents like Magna Carta carry famous royal seals, while this humble lead disc shows how ordinary medieval townsfolk and bailiffs proved who they were on local court records.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "We know the owner’s name from his Latin seal, yet soil in Norfolk cannot tell us whether William sealed tax receipts, court bonds, or family land sales.",
        "whyItMatters": "Reveals how medieval courts and communities checked identity and prevented forgery before modern signatures."
      },
      {
        "id": "ks2cp_04",
        "tier": 4,
        "lessonIndex": 3,
        "name": "17th-Century Stoneware “Bellarmine” Witch-Bottle",
        "date": "17th century (c. 1600–1700)",
        "lessonLink": "Enquiry 4 · Tudor Vagrants, High Treason & Witchcraft Trials",
        "accreditationCue": "Complete Enquiry 4 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_crime_and_punishment/museum/museum_04_bellarmine_witch_bottle.jpg",
        "archive": "Guildhall Museum / City of London Collection",
        "mysteryClues": [
          {
            "label": "Pottery",
            "value": "Tough brown salt-glazed stoneware jug with speckled “tiger-skin” glaze"
          },
          {
            "label": "Neck",
            "value": "Fierce bearded man’s face pressed in raised clay beneath the narrow rim"
          },
          {
            "label": "Discovery",
            "value": "Often dug up buried upside down under old house fireplaces or doorsteps"
          }
        ],
        "mysteryPrompt": "During the 1500s and 1600s, laws against witchcraft sent fear rippling through towns and villages. Yet archaeologists often find tough stoneware jugs like this one buried upside down beneath old doorsteps and fireplaces—packed with bent pins or tiny felt hearts! Why did families hide them under their floors?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A secret Tudor spice jar used by apothecaries to store costly cinnamon",
            "isMatch": false,
            "note": "Shopkeepers kept spices high on dry shelves where they could scoop them out—not buried upside down beneath stone hearthstones filled with bent pins."
          },
          {
            "id": "b",
            "text": "A hollow stoneware wine flask left behind by medieval highwaymen",
            "isMatch": false,
            "note": "These bearded German-style jugs originally held wine, but burying them upside down under doorsteps with pins inside turned them into folk protection charms."
          },
          {
            "id": "c",
            "text": "A household “witch-bottle” buried to trap bad luck and ward off curses",
            "isMatch": true,
            "note": "Spot on — terrified of invisible harm before modern medicine, ordinary families buried sealed Bellarmine jugs under the threshold believing the bottle would bounce any curse away."
          }
        ],
        "placard": "Made in the Rhineland and imported to Tudor and Stuart London as sturdy wine jugs, these bearded stoneware flasks became known as ‘Bellarmines’. Because their fierce moulded faces looked protective, nervous householders reused them as ‘witch-bottles’. When crops failed or someone fell ill, families packed a jug with pins, sealed the cork, and buried it upside down beneath the hearth—showing how deeply fear of witchcraft shaped daily life.",
        "revealHeading": "What Trial Records Miss",
        "revealsWhatChroniclesMiss": "Court papers record dramatic trials led by witch-hunters like Matthew Hopkins, while buried Bellarmine bottles reveal the quiet superstitions inside ordinary family homes.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "A museum bottle on display cannot tell us which frightened household buried it or what sickness or bad harvest drove them to hide it under their floorboards.",
        "whyItMatters": "Helps pupils understand why Tudor and Stuart communities truly believed in magic, fear, and invisible threats."
      },
      {
        "id": "ks2cp_05",
        "tier": 5,
        "lessonIndex": 4,
        "name": "Georgian Constables’ Crowned Tipstaves",
        "date": "c. 1760–1837 (Georgian Britain)",
        "lessonLink": "Enquiry 5 · Smugglers, Highwaymen & The Bloody Code",
        "accreditationCue": "Complete Enquiry 5 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_crime_and_punishment/museum/museum_05_georgian_tipstaves_bedford.jpg",
        "archive": "The Higgins Bedford (Bedford Museum, Bedfordshire)",
        "mysteryClues": [
          {
            "label": "Size",
            "value": "Four short batons small enough to tuck inside a coat pocket"
          },
          {
            "label": "Paintwork",
            "value": "Items 1 and 2 show dark blue wood with red bands and gilded royal initials"
          },
          {
            "label": "Tops",
            "value": "Items 3 and 4 end in hollow brass tubes crowned with sculpted royal crowns"
          }
        ],
        "mysteryPrompt": "During the 1700s and early 1800s—when smugglers and highwaymen roamed dark roads—there were still no modern police uniforms or ID cards. Look at the royal crowns carved or painted onto these four pocket-sized wooden and brass staffs. Why did Georgian constables and Bow Street officers carry them?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A silver-plated telescope used by smugglers watching beaches at night",
            "isMatch": false,
            "note": "Look closely at the sculpted brass crowns and painted royal initials on the shafts—smugglers avoided royal symbols, whereas law officers flashed them as authority."
          },
          {
            "id": "b",
            "text": "A crowned warrant staff proving an officer’s royal power",
            "isMatch": true,
            "note": "Spot on — without uniforms, parish constables and Bow Street Runners pulled out a brass-crowned tipstaff (some even unscrewed to hold paper arrest warrants!) to prove their legal power."
          },
          {
            "id": "c",
            "text": "A heavy wooden gavel knocked by judges at Newgate Prison auctions",
            "isMatch": false,
            "note": "Judges sat behind courtroom benches in wigs and robes; constables carried slim pocket tipstaves outdoors to make arrests on streets and country lanes."
          }
        ],
        "placard": "Before Sir Robert Peel’s uniformed police arrived in 1829, catching highwaymen and smugglers fell to part-time parish constables and London’s Bow Street Runners. Because officers wore ordinary coats, they carried a short ‘tipstaff’ tipped with a painted or brass royal crown. Pulling it from a pocket proved the officer held the King’s lawful authority—and hollow brass tips like numbers 3 and 4 even unscrewed to keep folded arrest warrants dry inside.",
        "revealHeading": "What Highwayman Ballads Miss",
        "revealsWhatChroniclesMiss": "Popular tales glorify dashing robbers on horseback, while these four tipstaves show the modest, pocket-sized authority constables relied on before professional policing began.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "Surviving museum tipstaves show an officer’s badge of office, not how often local villagers refused to help a lone constable chasing armed smugglers.",
        "whyItMatters": "Shows the missing bridge between old amateur parish constables and modern uniformed police."
      },
      {
        "id": "ks2cp_06",
        "tier": 6,
        "lessonIndex": 5,
        "isSynthesisExhibit": true,
        "name": "Alphonse Bertillon’s 1894 Police Measurement & Mugshot Card",
        "date": "11 July 1894",
        "lessonLink": "Enquiry 6 · Peel’s 1829 Bobbies, Victorian Prisons & Forensics",
        "accreditationCue": "Settle the History Detectives’ Debate below or finish a unit quiz",
        "image": "images/ks2_crime_and_punishment/museum/museum_06_bertillon_measurement_card_1894.jpg",
        "archive": "Criminocorpus Museum / Paris Prefecture of Police Archives (Public Domain)",
        "mysteryClues": [
          {
            "label": "Twin Photos",
            "value": "Side-by-side sepia portraits of the inventor himself—side profile and straight ahead"
          },
          {
            "label": "Date Stamp",
            "value": "Handwritten camera notes at the top and white numbers “11.7.94” at the corner"
          },
          {
            "label": "Printed Grid",
            "value": "Boxes along the bottom for forehead, nose, right ear, beard, and hair details"
          }
        ],
        "mysteryPrompt": "Look at these twin photographs from 1894—one from the side and one straight ahead—sitting above tiny printed boxes for measuring a person’s forehead, nose, and right ear! Seven years before Scotland Yard opened its Fingerprint Bureau in 1901, why did detectives invent this two-photo measurement card?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A scientific police card measuring ears and faces to spot repeat offenders",
            "isMatch": true,
            "note": "Brilliant — before fingerprints replaced it in 1901, French pioneer Alphonse Bertillon invented this double mugshot and body-measurement card so detectives could stop suspects using fake names."
          },
          {
            "id": "b",
            "text": "A railway season-ticket photograph issued to Victorian prison guards",
            "isMatch": false,
            "note": "Look at the printed measurement boxes for nose shape and right-ear folds along the bottom—those exact dimensions helped detectives file thousands of suspect records."
          },
          {
            "id": "c",
            "text": "A Victorian family studio portrait framed for Queen Victoria’s Jubilee",
            "isMatch": false,
            "note": "Studio family portraits posed people pleasantly in soft lighting; Bertillon invented strict front-and-side mugshots and measurement tables to catch repeat offenders."
          }
        ],
        "placard": "In growing 19th-century cities, repeat offenders could give a false name and disappear into the crowd. In the 1880s and 1890s, Paris police clerk Alphonse Bertillon solved the problem by inventing ‘Bertillonage’—combining standardised front-and-side mugshots (still used today!) with exact measurements of each person’s head, nose, and right ear. Though Scotland Yard soon switched to faster, even more accurate fingerprints in 1901 and DNA in 1984, Bertillon’s card marks the birth of scientific detective work.",
        "revealHeading": "What Early Crime Stories Miss",
        "revealsWhatChroniclesMiss": "Peel’s 1829 bobbies patrolled streets by sight alone, while this 1894 card shows the exact turning point when policing began using cameras, rulers, and careful science.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "This sample card shows Bertillon himself testing the camera setup, not the mistakes clerks made when different officers measured the same ear slightly differently.",
        "whyItMatters": "Connects the whole journey from Roman curse tablets and wax seals to modern forensic science."
      }
    ]
  },
  ks2_victorian_britain: {
    "unitId": "ks2_victorian_britain",
    "title": "Victorian Britain",
    "era": "1837–1901",
    "keyStage": "KS2",
    "curatorDebate": {
      "title": "Settle the History Detectives’ Debate: Did Steam Machines Or Ordinary People’s Effort Change Victorian Britain Most?",
      "prompt": "Using these six unseen museum objects instead of official reports and palace catalogues alone, pick one object that supports each claim below—then write your own Museum Label.",
      "writtenRecordsTerm": "official reports and palace catalogues",
      "claimA": {
        "label": "Claim A · New Inventions, Railways & Shared Rules",
        "text": "Victorian Britain changed fastest through steam railways, shared clock time, power-loom mills, 3D stereoscopes, and nationwide school rules."
      },
      "claimB": {
        "label": "Claim B · Everyday Work, Craft & Family Grit",
        "text": "Ordinary workers, young girls stitching samplers, families coping with harsh relief rules, and servants heating flat irons held daily Victorian life together."
      },
      "synthesis": "Silver railway pocket watches, flying shuttles, and twin-lens stereoscopes prove how dramatically Victorian machines and new timetables reshaped Britain. Yet these six objects show change depended just as deeply on ordinary hands—a ten-year-old girl carefully stitching every letter in 1838, mill workers dodging fast shuttles, and tired families wrapping cloth around iron handles beside coal grates."
    },
    "exhibits": [
      {
        "id": "ks2vic_01",
        "tier": 1,
        "lessonIndex": 0,
        "name": "Silver Open-Faced Pocket Watch, Chain & Winding Key",
        "date": "Hallmarked Birmingham, 1872",
        "lessonLink": "Enquiry 1 · Young Victoria, Steam Railways & Railway Time",
        "accreditationCue": "Complete Enquiry 1 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_victorian_britain/museum/museum_01_silver_pocket_watch_chain.jpg",
        "archive": "Auckland War Memorial Museum Tāmaki Paenga Hira (1967.64, H189)",
        "mysteryClues": [
          {
            "label": "Clock Face",
            "value": "White enamel dial with Roman numerals plus a tiny 60-second sub-dial at the bottom"
          },
          {
            "label": "Silver Chain",
            "value": "Long link chain with a sturdy T-bar made to slip safely through a waistcoat buttonhole"
          },
          {
            "label": "Tiny Brass Key",
            "value": "Small flat-handled metal key clipped to the chain for winding the watch spring"
          }
        ],
        "mysteryPrompt": "Before fast Victorian steam trains, towns like Bristol and London set their clocks ten minutes apart by the sun! Why did railway guards and travellers suddenly depend on key-wound pocket watches with tiny second dials like this?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A pocket watch keeping shared Greenwich Railway Time to stop crashes",
            "isMatch": true,
            "note": "Spot on — fast steam locomotives needed every station and guard on the exact same Greenwich minute so expresses would not collide or miss connections."
          },
          {
            "id": "b",
            "text": "A brass magnetic compass carried by canal barge captains in thick fog",
            "isMatch": false,
            "note": "Look closely at the white enamel face: Roman numerals I to XII and a 60-second sub-dial show this measured exact minutes and seconds, not compass directions."
          },
          {
            "id": "c",
            "text": "A heavy gold medallion awarded to navvies who dug Box Tunnel fastest",
            "isMatch": false,
            "note": "Notice the glass-covered dial, hands, and tiny brass winding key dangling on the chain—this was a working timepiece made in Birmingham, not a prize medal."
          }
        ],
        "placard": "Hallmarked in Birmingham in 1872, this silver open-faced pocket watch hung safely from a waistcoat buttonhole by its T-bar chain, with its brass winding key always close at hand. Before the 1840s Railway Mania, towns set local clocks by midday sun—meaning Bristol ran ten minutes behind London. Once trains thundered across Britain, railway companies enforced standard Greenwich \"Railway Time\" so drivers, guards, and passengers all ran to the exact same second.",
        "revealHeading": "What Royal Posters Miss",
        "revealsWhatChroniclesMiss": "Grand railway paintings show steaming locomotives and arched stations, while a pocket watch with a tiny second dial reveals how steam travel changed people’s sense of every single minute.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "This watch was hallmarked in Birmingham in 1872 and later travelled to New Zealand, so we cannot prove which specific British railway line or passenger first carried it.",
        "whyItMatters": "Shows how Victorian steam railways stitched Britain onto one shared national clock."
      },
      {
        "id": "ks2vic_02",
        "tier": 2,
        "lessonIndex": 1,
        "name": "Lancashire Wooden Flying Shuttle & Spun Cotton Weft",
        "date": "Late 19th century (Victorian Lancashire mill design)",
        "lessonLink": "Enquiry 2 · Chimneys, Cotton Mills & Children Underground",
        "accreditationCue": "Complete Enquiry 2 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_victorian_britain/museum/museum_02_lancashire_flying_shuttle.jpg",
        "archive": "Queen Street Mill Textile Museum, Burnley, Lancashire",
        "mysteryClues": [
          {
            "label": "Boat Shape",
            "value": "Smooth polished hardwood block tapered to sharp metal nose cones at both ends"
          },
          {
            "label": "Hidden Spool",
            "value": "Hollow centre slot holding a wooden spool wrapped tightly in spun cotton yarn"
          },
          {
            "label": "Side Eye",
            "value": "Fine white thread feeding out through a tiny side hole across striped woven cloth"
          }
        ],
        "mysteryPrompt": "Imagine standing inside a deafening Lancashire cotton shed where hundreds of steam-driven looms clattered at once. What did this heavy steel-tipped wooden boat do dozens of times every minute?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A smooth wooden wedge hammered into coal seams by Durham pit miners",
            "isMatch": false,
            "note": "Pit wedges split rock underground, whereas this polished boat sits right atop striped cotton cloth with white yarn threading out through its side eye."
          },
          {
            "id": "b",
            "text": "A sharp metal-tipped chisel used by navvies carving railway tunnels",
            "isMatch": false,
            "note": "Look at the hollow middle slot and trailing cotton thread—this belonged in a noisy textile mill, not on a muddy railway cutting."
          },
          {
            "id": "c",
            "text": "A flying shuttle slammed across looms to weave cotton cloth",
            "isMatch": true,
            "note": "Exactly right — steam hammers smacked this steel-tipped wooden shuttle back and forth at dizzying speed, weaving weft yarn across warp threads while child piecers watched for snaps."
          }
        ],
        "placard": "Preserved at Queen Street Mill in Burnley—Lancashire’s historic steam-driven weaving shed—this wooden flying shuttle rests right on freshly woven blue-and-white striped cotton. Inside its hollowed belly sat a wooden pirn wound with cotton thread, which trailed out of the tiny side eye as mechanical hammers whacked the shuttle across the loom dozens of times a minute. If a loose shuttle flew off track, its steel point could badly injure mill workers.",
        "revealHeading": "What Factory Bills Miss",
        "revealsWhatChroniclesMiss": "Parliamentary papers count bales of cotton and hours worked, while holding a heavy metal-tipped shuttle helps us feel why noisy Lancashire mills were so dangerous for tired children.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "Queen Street Mill opened in 1894 near the end of Victoria’s reign, though identical wooden flying shuttles pounded inside Lancashire mills throughout the 1840s and 1850s.",
        "whyItMatters": "Brings the speed, noise, and everyday danger of Lancashire’s steam cotton mills vividly to life."
      },
      {
        "id": "ks2vic_03",
        "tier": 3,
        "lessonIndex": 2,
        "name": "Birmingham Workhouse Three-Pence Copper Token",
        "date": "AD 1813 (Pre-1834 Poor Law Era)",
        "lessonLink": "Enquiry 3 · Workhouses, Ragged Schools & Reformers",
        "accreditationCue": "Complete Enquiry 3 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_victorian_britain/museum/museum_03_birmingham_workhouse_token.jpg",
        "archive": "Portable Antiquities Scheme / Cambridgeshire County Council (FindID 853233)",
        "mysteryClues": [
          {
            "label": "Front Scene",
            "value": "Brick building with a tall central clock tower stamped BIRMINGHAM and 1813"
          },
          {
            "label": "Value Stamp",
            "value": "Heavy 72-gram copper coin stamped THREE PENCE below the workhouse gates"
          },
          {
            "label": "Back Promise",
            "value": "Coat of arms reading ONE POUND NOTE / PAYABLE AT THE WORKHOUSE FOR 80 TOKENS"
          }
        ],
        "mysteryPrompt": "Look closely at the building and the words stamped onto this chunky copper coin—it is bigger than a modern two-pound coin! Why did Birmingham’s workhouse overseers mint heavy tokens like this before 1834?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A railway guard’s metal pass opening first-class doors on Midland trains",
            "isMatch": false,
            "note": "Read the bottom and back inscriptions carefully—the coin shows a clock-towered workhouse and promises a one-pound note at the workhouse, twenty-four years before Victoria’s reign."
          },
          {
            "id": "b",
            "text": "An emergency poor-relief token handed out before the 1834 workhouse ban",
            "isMatch": true,
            "note": "Spot on — before the strict 1834 Poor Law abolished cash handouts and forced families indoors, Birmingham’s workhouse gave out chunky 3d copper tokens when small coins were scarce."
          },
          {
            "id": "c",
            "text": "A shiny silver prize awarded to pupils at Lord Shaftesbury’s Ragged Schools",
            "isMatch": false,
            "note": "Ragged Schools started decades later in the 1840s; this weathered 1813 copper token was heavy change worth three pence for poor families to spend on bread."
          }
        ],
        "placard": "Weighing nearly 72 grams and measuring 45 millimetres across, this chunky copper token was minted in 1813 by the Overseers of the Birmingham Workhouse—the very building shown on its front. During a national shortage of small copper coins, local officials paid out workhouse tokens so poor families could still buy bread outside. In 1834, Parliament’s harsh New Poor Law banned outdoor cash handouts like this, forcing desperate families through the bleak brick workhouse gates instead.",
        "revealHeading": "What Gruel Rules Miss",
        "revealsWhatChroniclesMiss": "Workhouse ledgers show how grim life became after 1834, whereas this earlier 1813 token proves poor relief was not always locked behind brick walls—Parliament deliberately chose to toughen the system.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "Because this coin was later lost in Cambridgeshire soil, we cannot tell which Birmingham family spent it at a baker’s shop or how long it stayed in someone’s pocket.",
        "whyItMatters": "Reveals the dramatic shift from pre-1834 parish cash help to the strict Victorian workhouse."
      },
      {
        "id": "ks2vic_04",
        "tier": 4,
        "lessonIndex": 3,
        "name": "Ten-Year-Old Girl’s Hand-Stitched Sampler (1838)",
        "date": "1838",
        "lessonLink": "Enquiry 4 · Inside a Victorian Classroom & 1870 School Act",
        "accreditationCue": "Complete Enquiry 4 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_victorian_britain/museum/museum_04_eliza_griffiths_sampler_1838.jpg",
        "archive": "Auckland War Memorial Museum Tāmaki Paenga Hira (1965.78, 809)",
        "mysteryClues": [
          {
            "label": "Top Rows",
            "value": "Neat cross-stitched capital letters A–Z, lowercase letters, and numbers 1 to 25"
          },
          {
            "label": "Stitched Poem",
            "value": "Eight-line verse beginning “Behold the labour of my tender age…”"
          },
          {
            "label": "Signature",
            "value": "Signed at the bottom “Eliza Ann Griffiths Aged 10 years 1838” beside a small deer"
          }
        ],
        "mysteryPrompt": "One year after Queen Victoria became queen, a ten-year-old girl named Eliza Ann Griffiths spent weeks stitching every letter, number, and rhyme onto linen. Why did Victorian teachers make girls stitch a “sampler” like this?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A railway station poster hung outside Euston to teach navvies the alphabet",
            "isMatch": false,
            "note": "Look at the tiny signature at the bottom: a ten-year-old girl stitched this careful linen frame in 1838 to please her parents and teachers, not for a train platform."
          },
          {
            "id": "b",
            "text": "A schoolgirl’s sewn practice cloth for letters, numbers, and tidy stitches",
            "isMatch": true,
            "note": "Brilliant — samplers taught girls their ABCs, numbers 1–25, neat needlework for mending clothes, and strict Victorian rules about obeying parents and elders."
          },
          {
            "id": "c",
            "text": "A rich cotton mill owner’s tablecloth bought at the 1851 Great Exhibition",
            "isMatch": false,
            "note": "Notice the date 1838 and the rows of A–Z letters and numbers 1–25—this was a child’s patient learning piece framed like a school certificate, not a luxury tablecloth."
          }
        ],
        "placard": "Stitched in 1838—when Queen Victoria had reigned for barely a year—this framed linen sampler is signed \"Eliza Ann Griffiths Aged 10 years\". Decades before the 1870 Education Act made school available for every child, girls in fee-paying or charity classrooms spent long afternoons stitching capital and lowercase alphabets, numbers 1 to 25, floral borders, and solemn verses asking parents to forgive \"my little faults\". Even after 1870, sewing stayed compulsory for Victorian girls!",
        "revealHeading": "What Attendance Registers Miss",
        "revealsWhatChroniclesMiss": "School logbooks list cane punishments and chant drills, whereas Eliza’s neat deer motif and faded red letters let us see the patience and quiet pride of a real ten-year-old Victorian pupil.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "Because fine linen thread cost money, Eliza’s sampler shows what girls with schooling time learned—not the millions of poor 1838 children still working in fields or mills instead of classrooms.",
        "whyItMatters": "Connects ten-year-old pupils today directly to a real ten-year-old Victorian child’s schoolwork."
      },
      {
        "id": "ks2vic_05",
        "tier": 5,
        "lessonIndex": 4,
        "name": "Victorian Stereoscope Viewers & Twin-Photo Cards",
        "date": "Mid-to-late 19th century (Popularised 1851)",
        "lessonLink": "Enquiry 5 · Crystal Palace & Dazzling Inventions",
        "accreditationCue": "Complete Enquiry 5 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_victorian_britain/museum/museum_05_victorian_stereoscope_cards.jpg",
        "archive": "Schulhistorische Sammlung (School Historical Museum), Bremerhaven",
        "mysteryClues": [
          {
            "label": "Eye Hood",
            "value": "Curved silver-patterned shade shielding two glass lenses on a wooden handle"
          },
          {
            "label": "Wooden Box",
            "value": "Mahogany box viewer beside it with a hinged wooden flap to let daylight onto cards"
          },
          {
            "label": "Double Cards",
            "value": "Fanned cardboard cards each showing TWO nearly identical side-by-side photos"
          }
        ],
        "mysteryPrompt": "After Queen Victoria tried one at the 1851 Crystal Palace Exhibition, hundreds of thousands of families bought wooden viewers like these for their parlours! Why does every card carry TWO almost identical photos side by side?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A 3D picture viewer blending two side-by-side photos into depth",
            "isMatch": true,
            "note": "Spot on — a twin-lens camera took two photos slightly apart just like your left and right eyes; looking through the stereoscope made castles and camels pop into 3D!"
          },
          {
            "id": "b",
            "text": "A school lantern slide projector beaming giant films onto brick walls",
            "isMatch": false,
            "note": "Look at the curved face hood shaped to fit tightly around one person’s eyes and nose—you peered inside this handheld viewer quietly rather than projecting onto a wall."
          },
          {
            "id": "c",
            "text": "A wooden telegraph code reader printing dots and dashes from London",
            "isMatch": false,
            "note": "Notice the fanned cardboard cards showing street towers and travellers—these carried pairs of real photographs, not electric Morse code tapes."
          }
        ],
        "placard": "Visitors at the 1851 Great Exhibition queued in amazement to peer into Sir David Brewster’s lenticular stereoscope—and Queen Victoria loved it so much she ordered viewers for Windsor Castle! Special cameras with two lenses snapped two slightly different angles of the same castle, street, or camel caravan. When you held the cardboard card in the wooden frame and looked through twin magnifying lenses, your brain fused both pictures into a breathtaking three-dimensional scene.",
        "revealHeading": "What Invention Lists Miss",
        "revealsWhatChroniclesMiss": "Textbook timelines celebrate telegraphs and factory engines, while a parlour stereoscope shows how Victorian science also turned photography into magical home entertainment for families.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "These surviving museum viewers come from a German school collection, though identical Brewster box viewers and handheld Holmes stereoscopes flooded Victorian British homes from 1851 onwards.",
        "whyItMatters": "Shows how the 1851 Great Exhibition sparked Britain’s first 3D visual craze."
      },
      {
        "id": "ks2vic_06",
        "tier": 6,
        "lessonIndex": 5,
        "isSynthesisExhibit": true,
        "name": "Victorian Cast-Iron Box Flat Iron with Cloth Handle",
        "date": "Mid-to-late 19th century",
        "lessonLink": "Enquiry 6 · Rich & Poor Homes, Holidays & Victoria’s Legacy",
        "accreditationCue": "Settle the History Detectives’ Debate below or finish a unit quiz",
        "image": "images/ks2_victorian_britain/museum/museum_06_victorian_box_flat_iron.jpg",
        "archive": "Auckland War Memorial Museum Tāmaki Paenga Hira (650828)",
        "mysteryClues": [
          {
            "label": "Heavy Body",
            "value": "Thick triangular cast-iron base with a hollow space inside instead of an electric cord"
          },
          {
            "label": "Back Trapdoor",
            "value": "Small metal catch swung aside to reveal a thick rectangular metal block inside"
          },
          {
            "label": "Padded Grip",
            "value": "Dark rough woollen cloth stitched tightly around the curved metal handle"
          }
        ],
        "mysteryPrompt": "Whether inside a grand Victorian villa’s basement laundry or a cramped back-to-back cottage, Tuesday ironing was hot, heavy work without electricity. What sat inside that tiny rear trapdoor, and why was dark cloth sewn around the handle?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A railway lamp burning oil behind thick iron doors along dark lines",
            "isMatch": false,
            "note": "Notice the flat triangular pressing base underneath and zero glass lens—this heavy iron slid smoothly across damp cotton shirts, not railway tracks."
          },
          {
            "id": "b",
            "text": "A seaside sand-castle mould carried in wooden buckets to Blackpool pier",
            "isMatch": false,
            "note": "Look at the soot-darkened heavy cast iron and thick stitched cloth wrapping—this tool handled fierce coal-fire heat inside Victorian kitchens, not beach sand."
          },
          {
            "id": "c",
            "text": "A box iron holding a fire-heated metal block with cloth guarding hands",
            "isMatch": true,
            "note": "Exactly right — workers heated two metal bricks on a coal range, slid a glowing-hot brick inside the rear flap, and wrapped thick wool around the handle to stop painful burns."
          }
        ],
        "placard": "Long before electric plugs reached homes, Victorian laundry depended on heavy cast-iron \"box irons\" like this one. Inside its hollow body sat a removable iron brick—often heated directly in the glowing coals of a kitchen range and lifted in with tongs through the hinged rear flap so the iron’s sole stayed clean of soot. Because heat crept right up into the handle, scullery maids in rich villas and mothers in back-to-back courts stitched thick woollen scraps around the grip to save their palms from blisters.",
        "revealHeading": "What Jubilee Parades Miss",
        "revealsWhatChroniclesMiss": "Diamond Jubilee photos show flags and grand carriages in 1897, whereas a soot-worn box iron reminds us that daily housework in both rich and poor Victorian homes still ran on heavy coal-range labour.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "This iron bears simple workshop stamps (\"F J\" and \"S\") without a house address, so we cannot tell whether a paid villa maid or a working-class mother stitched the cloth pad onto its handle.",
        "whyItMatters": "Draws rich and poor Victorian homes together through the shared grind of coal-heated daily life."
      }
    ]
  },
  ks2_local_history_detective: {
    "unitId": "ks2_local_history_detective",
    "title": "Local History Detective",
    "era": "Roman Towns to Living Memory",
    "keyStage": "KS2",
    "curatorDebate": {
      "title": "Settle the History Detectives’ Debate: Does Local History Live Mostly in Old Records — Or in Everyday Objects on Our Doorstep?",
      "prompt": "Using these six unseen museum objects instead of old maps and parish books alone, pick one object that supports each claim below—then write your own Museum Label.",
      "writtenRecordsTerm": "old maps and parish books",
      "claimA": {
        "label": "Claim A · Big National Surveys, Companies & Official Decisions",
        "text": "Local streets were shaped from the top down by map-makers, insurance firms, factory masters, and national war graves rules."
      },
      "claimB": {
        "label": "Claim B · Ordinary Local Families, Daily Hazards & Living Memory",
        "text": "Every town’s real story shines through the everyday dangers, wages, faith, and family snapshots left behind by local people."
      },
      "synthesis": "Ramsden’s brass theodolite, the Sun Fire plaque, and a returned wooden battlefield cross prove how big national surveys, fire firms, and war memorials reshaped British towns. Yet a ribbed green chemist bottle, a forge-worker’s copper halfpenny token, and a family’s Box Brownie camera show how local detectives uncover real people’s daily lives right on their own street."
    },
    "exhibits": [
      {
        "id": "ks2lhd_01",
        "tier": 1,
        "lessonIndex": 0,
        "name": "Jesse Ramsden’s Three-Foot Great Theodolite",
        "date": "1791",
        "lessonLink": "Enquiry 1 · Place-Names & Old Ordnance Survey Maps",
        "accreditationCue": "Complete Enquiry 1 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_local_history_detective/museum/museum_01_ramsden_great_theodolite.jpg",
        "archive": "Science Museum, London (Object No. 1876-1203)",
        "mysteryClues": [
          {
            "label": "Wheel",
            "value": "Wide spoked brass circle marked with tiny degree lines and four viewing microscopes"
          },
          {
            "label": "Top",
            "value": "Long brass telescope balanced on sturdy twin supports above a dark wooden base"
          },
          {
            "label": "Weight",
            "value": "Massive 90-kilogram instrument built in London to stand steady on windy hilltops"
          }
        ],
        "mysteryPrompt": "In 1791, British map-makers hauled this heavy brass-and-mahogany machine up church towers and windswept hills across the countryside. What was a team of surveyors doing with its huge brass circle and telescope?",
        "hypotheses": [
          {
            "id": "a",
            "text": "Tracking comets and distant planets for London astronomers",
            "isMatch": false,
            "note": "Good guess because of the brass telescope, yet its giant flat spoked circle was built to sight hilltops horizontally across Britain—not stars overhead."
          },
          {
            "id": "b",
            "text": "Measuring exact angles between hilltops to map Britain",
            "isMatch": true,
            "note": "Spot on — Jesse Ramsden built this Great Theodolite in 1791 for the Board of Ordnance to measure huge triangles across Britain and launch the Ordnance Survey."
          },
          {
            "id": "c",
            "text": "Weighing heavy sacks of grain at a bustling country market",
            "isMatch": false,
            "note": "Look at the brass telescope and four tiny microscopes: this precision instrument read tiny angles in degrees, not pounds of flour or grain."
          }
        ],
        "placard": "Crafted in London by master instrument-maker Jesse Ramsden in 1791, this giant brass three-foot theodolite launched Britain’s Ordnance Survey. Soldiers and surveyors hauled all 90 kilograms of it onto cliff tops, church roofs, and distant hills—including places later marked by stone trig pillars. By measuring exact angles between flares and hilltop beacons miles apart, they drew the first truly accurate maps of our local landscapes.",
        "revealHeading": "What Old Maps Miss",
        "revealsWhatChroniclesMiss": "Printed Ordnance Survey sheets look flat and effortless on paper, while Ramsden’s mighty brass circle reveals the freezing hilltop climbs and careful science behind every street line.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "Studying the theodolite in a glass museum case shows how angles were measured, though it cannot reveal the medieval Saxon or Viking origins hidden inside local town names.",
        "whyItMatters": "Shows the real engineering behind the historic Ordnance Survey maps pupils read in Lesson 1."
      },
      {
        "id": "ks2lhd_02",
        "tier": 2,
        "lessonIndex": 1,
        "name": "Cast-Lead Sun Fire Office Insurance Mark",
        "date": "18th century",
        "lessonLink": "Enquiry 2 · Reading Buildings on the High Street",
        "accreditationCue": "Complete Enquiry 2 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_local_history_detective/museum/museum_02_sun_fire_office_mark.jpg",
        "archive": "8 Gilesgate, Hexham, Northumberland (Geograph 7853586)",
        "mysteryClues": [
          {
            "label": "Symbol",
            "value": "Round plaque showing a human face inside sixteen pointed sunbeams"
          },
          {
            "label": "Numbers",
            "value": "Raised digits “184544” cast into a rectangular bar underneath the sun"
          },
          {
            "label": "Setting",
            "value": "Bolted high onto the weathered red-brick front wall of an old British street"
          }
        ],
        "mysteryPrompt": "Look up above the ground-floor windows of old Georgian brick houses and you might spot this sun-faced plaque with the number 184544 bolted to the wall. Why did homeowners screw it onto their brickwork?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A town clock-maker’s sign marking where to buy sundials",
            "isMatch": false,
            "note": "Sundials needed a flat shadow-casting pointer, whereas this cast-lead plaque carried a six-digit customer number high up out of reach."
          },
          {
            "id": "b",
            "text": "A royal badge showing King George III once visited the house",
            "isMatch": false,
            "note": "Notice there is no crown or royal cypher like G.R. or V.R.—the glowing sun emblem and stamped number belonged to a private fire-protection company."
          },
          {
            "id": "c",
            "text": "A fire-insurance mark telling crews to save the house",
            "isMatch": true,
            "note": "Exactly right — before towns had public fire brigades, private Sun Fire Office crews only fought fires on houses displaying their numbered plaque!"
          }
        ],
        "placard": "Before British towns ran public fire brigades in the Victorian era, private insurance companies hired their own firefighters in bright uniforms. Founded in 1710, the Sun Fire Office nailed heavy cast-lead plaques like this one—still clinging to the brick wall at 8 Gilesgate, Hexham—above insured doors. If flames broke out, firefighters checked the sun emblem and policy number 184544 straight away to know this building was covered.",
        "revealHeading": "What Street Names Miss",
        "revealsWhatChroniclesMiss": "Date stones tell you when a high-street building went up, while a weathered Sun Fire plaque exposes the terrifying risk of fire in old timber-and-brick towns.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "A single plaque outside one Georgian house proves that owner paid for fire cover, though it cannot tell us what happened inside or whether poorer neighbours next door could afford it.",
        "whyItMatters": "Trains pupils to look above modern shopfronts for hidden Georgian and Victorian clues on real brick walls."
      },
      {
        "id": "ks2lhd_03",
        "tier": 3,
        "lessonIndex": 2,
        "name": "Victorian Ribbed Green-Glass Poison Bottle",
        "date": "19th century",
        "lessonLink": "Enquiry 3 · Voices From Number 12",
        "accreditationCue": "Complete Enquiry 3 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_local_history_detective/museum/museum_03_victorian_green_poison_bottle.jpg",
        "archive": "Wellcome Collection, London (Museum No. A660188/2)",
        "mysteryClues": [
          {
            "label": "Colour",
            "value": "Tall rectangular emerald-green glass bottle with raised vertical letters"
          },
          {
            "label": "Sides",
            "value": "Sharp parallel ridges moulded down the glass from shoulder to base"
          },
          {
            "label": "Label",
            "value": "Faded blue-bordered chemist paper label with neat black fountain-pen ink"
          }
        ],
        "mysteryPrompt": "Victorian town chemists listed in the 1881 census sold cough syrups and dangerous poisons in glass bottles on dark pantry shelves. Why did glassmakers mould sharp vertical ridges down every side of this green bottle?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A ribbed poison bottle felt by touch in the dark",
            "isMatch": true,
            "note": "Spot on — in candlelit Victorian homes, sharp glass ridges warned anyone reaching in the dark that this bottle held dangerous poison, not cough medicine!"
          },
          {
            "id": "b",
            "text": "A decorative green glass vase sold at a country fair",
            "isMatch": false,
            "note": "Look at the narrow cork neck and handwritten chemist’s paper label—local apothecaries and chemists poured measured liquid doses from tall bottles like this."
          },
          {
            "id": "c",
            "text": "A classroom ink bottle refilled daily by local teachers",
            "isMatch": false,
            "note": "Classroom ink bottles were short and wide so they would not tip over on wooden desks; tall ridged green glass was an urgent safety warning."
          }
        ],
        "placard": "Walk down a Victorian terraced street on census night and you would find high-street chemists and apothecaries living just round the corner from Number 12. Before electric light switches, families fetched medicine in dimly lit bedrooms by candlelight—sometimes grabbing the wrong bottle by mistake. From the 1850s onwards, British chemists sold dangerous liquids in brightly coloured green or blue glass with sharp vertical ribs so fingers felt the warning instantly.",
        "revealHeading": "What Census Lists Miss",
        "revealsWhatChroniclesMiss": "A census sheet writes down one word—“Chemist”—next to a street address, while this ridged green bottle brings the real sights, handwriting, and everyday risks of Victorian home life into focus.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "This surviving bottle reveals clever Victorian safety design, though without the chemist’s shop ledger we cannot tell which local household actually bought it.",
        "whyItMatters": "Connects vanished Victorian high-street trades in the census to a dramatic, touch-based object pupils can understand immediately."
      },
      {
        "id": "ks2lhd_04",
        "tier": 4,
        "lessonIndex": 3,
        "name": "John Wilkinson Ironmaster Copper Halfpenny Token",
        "date": "1790",
        "lessonLink": "Enquiry 4 · How Our Town Earned Its Living",
        "accreditationCue": "Complete Enquiry 4 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_local_history_detective/museum/museum_04_john_wilkinson_conder_token.jpg",
        "archive": "Wikimedia Commons Open Numismatic Collection (Warwickshire 1790 Halfpenny)",
        "mysteryClues": [
          {
            "label": "Front",
            "value": "Side portrait of a wigged man stamped “IOHN WILKINSON IRON MASTER”"
          },
          {
            "label": "Back",
            "value": "Workshop worker guiding glowing iron under a giant beam tilt-hammer"
          },
          {
            "label": "Date",
            "value": "Heavy copper disc stamped “1790” below the brick furnace arch"
          }
        ],
        "mysteryPrompt": "Normally only the King or Queen’s head appears on British coins! Yet in 1790 a Midlands ironworks boss stamped his own face and a booming factory hammer onto this copper halfpenny—why?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A factory copper token struck to pay local workers",
            "isMatch": true,
            "note": "Exactly right — when the Royal Mint stopped making enough small copper coins, local ironworks, mines, and canal firms minted “Conder tokens” as wages!"
          },
          {
            "id": "b",
            "text": "A gold medal awarded by King George III for railway tracks",
            "isMatch": false,
            "note": "Look at the date 1790 and the metal: this is heavy everyday copper struck decades before steam passenger railways, showing an ironmaster instead of the King."
          },
          {
            "id": "c",
            "text": "A brass weight balanced on scales at a busy butter market",
            "isMatch": false,
            "note": "Market weights carried ounce stamps without a workshop scene; this coin-sized copper halfpenny passed from hand to hand in local bakeries and pubs."
          }
        ],
        "placard": "During the 1790s, Britain’s booming factories, ironworks, and canal towns faced a huge problem: the Royal Mint had stopped striking enough low-value copper pennies and halfpennies to pay weekly wages. Clever industrial bosses—like Midlands ironmaster John Wilkinson—minted their own sturdy copper tokens instead! Workers spent these “Conder tokens” at local shops, proudly advertising the iron forge, watermill, or canal that powered their town.",
        "revealHeading": "What Market Charters Miss",
        "revealsWhatChroniclesMiss": "Old market charters record royal permission to trade, while a factory-made halfpenny proves local industry became so powerful that bosses even minted their town’s pocket money.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "Wilkinson’s crisp 1790 token shows how ironworks paid wages and advertised their giant tilt-hammers, though it cannot show how hard or dangerous an ordinary forge worker’s 12-hour shift felt.",
        "whyItMatters": "Brings industrial towns, wages, and local working pride to life right alongside watermills and canals."
      },
      {
        "id": "ks2lhd_05",
        "tier": 5,
        "lessonIndex": 4,
        "name": "Returned Wooden Battlefield Cross (Durham Light Infantry)",
        "date": "1916–1920s",
        "lessonLink": "Enquiry 5 · Names Carved in Stone",
        "accreditationCue": "Complete Enquiry 5 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_local_history_detective/museum/museum_05_durham_battlefield_wooden_cross.jpg",
        "archive": "Durham Cathedral, County Durham (Wikimedia Commons CC0)",
        "mysteryClues": [
          {
            "label": "Material",
            "value": "Tall weathered grey oak cross bearing carved lettering from November 1916"
          },
          {
            "label": "Inscription",
            "value": "Honours soldiers of “THE DURHAM LIGHT INFANTRY” at the Butte de Warlencourt"
          },
          {
            "label": "Setting",
            "value": "Stands inside an English cathedral surrounded by bright red poppy wreaths"
          }
        ],
        "mysteryPrompt": "Unlike stone war memorials carved in British village greens, this weathered wooden cross originally stood in the mud of France in 1916. How did it end up standing inside an English cathedral?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A wooden cross carved locally in 1968 for a heritage trail",
            "isMatch": false,
            "note": "Look at the deeply weathered oak planks and early First World War carving naming November 1916—this cross stood outdoors on the Somme battlefield first."
          },
          {
            "id": "b",
            "text": "A railway sleeper reused by Victorian stone-masons in Durham",
            "isMatch": false,
            "note": "Read the carved regimental badge at the top and the 1916 battle date—this was a soldier’s memorial marker, never a piece of Victorian railway track."
          },
          {
            "id": "c",
            "text": "A battlefield cross brought home when stone headstones arrived",
            "isMatch": true,
            "note": "Spot on — when Sir Fabian Ware’s commission replaced temporary wooden markers with equal Portland stone headstones, many wooden crosses came home to UK churches."
          }
        ],
        "placard": "During the First World War, fellow soldiers erected simple wooden crosses like this one on the battlefields of France and Belgium to mark where local friends had fallen. After the war, Sir Fabian Ware’s Commonwealth War Graves Commission replaced rotting wooden markers with permanent, equal white Portland stone headstones. Rather than burn the old wooden crosses, many were shipped back to British parish churches and cathedrals—like this Durham Light Infantry cross from 1916—so local families could remember them at home.",
        "revealHeading": "What Stone Lists Miss",
        "revealsWhatChroniclesMiss": "Town stone memorials show neat alphabetical lists carved after peace returned, while a weathered battlefield cross carries the raw link between overseas trenches and one home county.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "This regimental cross commemorates three whole Durham battalions together, so a local detective still needs the parish roll of honour or CWGC database to trace one individual soldier’s home street.",
        "whyItMatters": "Links Sir Fabian Ware’s equal white headstones directly to real wooden battlefield markers preserved inside British churches."
      },
      {
        "id": "ks2lhd_06",
        "tier": 6,
        "lessonIndex": 5,
        "isSynthesisExhibit": true,
        "name": "Early Kodak Box Brownie Snapshot Camera",
        "date": "c. 1920s–1930s",
        "lessonLink": "Enquiry 6 · Living Memory & Saving Local Heritage",
        "accreditationCue": "Complete Enquiry 6 Quick Recall (60%+) or finish a unit quiz",
        "image": "images/ks2_local_history_detective/museum/museum_06_kodak_box_brownie_camera.jpg",
        "archive": "Wikimedia Commons Material Culture Archive (CC0 Public Domain)",
        "mysteryClues": [
          {
            "label": "Body",
            "value": "Sturdy black pebbled-leatherette box with a top carry strap and simple round lens"
          },
          {
            "label": "Windows",
            "value": "Two tiny glass peep-squares on the front corner and a silver side winding key"
          },
          {
            "label": "Design",
            "value": "Zero screens, batteries, or buttons—built to be cheap enough for ordinary families"
          }
        ],
        "mysteryPrompt": "Long before smartphones fitted inside pockets, ordinary British families carried this simple black leatherette box to street parties, parks, and high-street parades. Why is this small box a hero of living-memory local history?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A portable voice recorder built for oral history interviews",
            "isMatch": false,
            "note": "Look at the central glass lens and corner viewfinders—this box captured light onto roll film, whereas cassette and digital recorders captured voices."
          },
          {
            "id": "b",
            "text": "A simple family box camera that captured street-level memory",
            "isMatch": true,
            "note": "Exactly right — affordable Box Brownies let everyday neighbours snap corner shops, Coronation parties, and changing high streets that official photographers ignored!"
          },
          {
            "id": "c",
            "text": "A surveyor’s magic lantern box for projecting OS maps at school",
            "isMatch": false,
            "note": "Magic lanterns needed hot lamps and glass slides; this palm-sized box took outdoor family snapshots with a single click of its shutter lever."
          }
        ],
        "placard": "Before the Kodak Box Brownie appeared in 1900 and swept British homes through the 1920s to the 1950s, photography belonged mostly to rich studio professionals. Costing just a few shillings, this simple cardboard-and-leatherette box let grandparents, shopkeepers, and even schoolchildren snap ordinary street scenes—vanished grocers’ windows, milk floats, VE Day bunting, and playground games. Together with oral history recordings and Blue Plaques, family Brownie snapshots turn living memory into permanent local heritage.",
        "revealHeading": "What Official Books Miss",
        "revealsWhatChroniclesMiss": "Town council minutes rarely mention corner-shop posters, childhood bikes, or street-party bunting—a Box Brownie snapshot saves everyday living memory before streets change forever.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "A camera explains how ordinary citizens took local photographs, yet without someone’s spoken memory or a pencilled date on the back, a detective still has to ask who is in the picture.",
        "whyItMatters": "Ties the whole detective toolkit together: from 1791 surveyors to 20th-century families saving the story of their own doorstep."
      }
    ]
  }
};
