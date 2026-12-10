/**
 * scripts/components/ocr_period_mocks_data.cjs
 *
 * 3 Complete Standalone OCR J198 Period Study Mock Papers & Green-Quoted WAGOLLs each for:
 *   - ocr_persian_empire (J198/01 Section A — 65 Marks [60 + 5 SPaG], 65 mins)
 *   - ocr_foundations_of_rome (J198/02 Section A — 65 Marks [60 + 5 SPaG], 65 mins; Q5* >= 2 eras)
 */

const q = (s) => `<mark class="ocr-quote-green">“${s}”</mark>`;

const OCR_PERIOD_META = {
  ocr_persian_empire: {
    unitId: 'ocr_persian_empire',
    courseTitle: 'The Persian Empire, 559–465 BC',
    paperCodeShort: 'J198/01 Sec A',
    sectionLabel: 'Section A: The Persian Empire, 559–465 BC',
    studyType: 'period',
    twoEraRule: false,
    accent: '#0f172a',
    marksBanner: '65 Marks (60 + 5 SPaG)',
    timeMins: 65,
  },
  ocr_foundations_of_rome: {
    unitId: 'ocr_foundations_of_rome',
    courseTitle: 'The Foundations of Rome: From Kingship to Republic, 753–440 BC',
    paperCodeShort: 'J198/02 Sec A',
    sectionLabel: 'Section A: Foundations of Rome, 753–440 BC',
    studyType: 'period',
    twoEraRule: true,
    accent: '#7f1d1d',
    marksBanner: '65 Marks (60 + 5 SPaG)',
    timeMins: 65,
  },
};

const PERSIA_MOCKS = [
  {
    baseId: 'ocr_persian_empire_mock_1',
    paperId: 'ocr_persian_empire_mock_1_paper',
    msId: 'ocr_persian_empire_mock_1_markscheme',
    paperLabel: 'Mock Paper 1',
    title: 'OCR J198/01 Sec A Mock Paper 1: Cyrus the Great & Near Eastern Expansion (559–530 BC)',
    q1: {
      parts: [
        { letter: 'a', stem: 'Name the royal homeland in Persis where Cyrus II became king in 559 BC.', marks: 1 },
        { letter: 'b', stem: 'State two ways Cyrus overcame Lydian forces at Thymbra and Sardis (c. 547–546 BC).', marks: 2 },
        { letter: 'c', stem: 'Name the Neo-Babylonian king defeated by Cyrus in 539 BC.', marks: 1 },
      ],
      note: '1 mark per verified fact (Anshan/Persis; Harpagus baggage camels frightening cavalry & winter attack/scaling Sardis cliffs; Nabonidus).',
      model: '<p>(a) Anshan (Persis). [1]</p><p>(b) Cyrus placed baggage camels at the front to terrify Lydian cavalry horses at Thymbra [1], and marched quickly in winter to storm Sardis when soldiers scaled the unguarded cliff [1].</p><p>(c) Nabonidus. [1]</p>',
    },
    q2: {
      stem: 'Outline the main events of Cyrus’s war against Media (c. 553–550 BC) and his final campaign against the Massagetae (530 BC).',
      note: 'Continuous prose required for Level 3 (5–6m). Look for 3 developed points with concrete names and dates.',
      model:
        '<p>Around 553 BC, Cyrus revolted against his Median overlord King Astyages, whose forces rebelled at Pasargadae around 550 BC when Median general Harpagus and soldiers defected to Cyrus, as recorded in the Nabonidus Chronicle. Cyrus captured Ecbatana and took the Median treasury, uniting Persians and Medes into a single royal army. Twenty years later in 530 BC, Cyrus marched across the Jaxartes or Araxes River against Queen Tomyris of the nomadic Massagetae to secure his northeastern frontier; although Cyrus initially trapped Tomyris’s son Spargapises with wine, the Massagetae routed the Persian army in a fierce battle where Cyrus was killed.</p>',
    },
    passageA: {
      title: 'Passage A: The Cyrus Cylinder (BM 90920, lines 20–36) — with British Museum Reference Plate',
      provenance: 'Akkadian royal clay foundation cylinder buried in Babylon after October 539 BC (plain-English rendering).',
      image: '/images/ocr_ancient/persia_cyrus_cylinder_closeup.jpg',
      imageAlt: 'Baked clay barrel-shaped Cyrus Cylinder covered in Akkadian cuneiform rows mounted in the British Museum',
      caption: 'The Cyrus Cylinder excavated at Babylon (539 BC, British Museum BM 90920; CC BY-SA 3.0).',
      text: 'I am Cyrus, king of the world, great king, mighty king, king of Babylon, king of Sumer and Akkad, king of the four quarters. When I entered Babylon peacefully, I established my lordly seat in the palace amidst joy and jubilation. Marduk, the great lord, turned the noble hearts of the inhabitants of Babylon towards me because I feared him daily. My numerous troops walked peacefully through Babylon; I allowed none to terrorise the lands of Sumer and Akkad. I abolished forced labour and restored the sacred cities across the Tigris whose shrines had lain in ruins, returning their gods to their dwelling places forever.',
    },
    q3: {
      stem: 'Using Passage A and your own knowledge, explain how far Cyrus relied on peaceful toleration rather than military force to conquer and rule Babylon.',
      note: 'Pure AO1 (5) + AO3 Limb 1 (5). Do not evaluate provenance/propaganda reliability on Period Study Q3.',
      model:
        '<p>Passage A portrays Cyrus ruling Babylon chiefly through peaceful toleration rather than coercion: he boasts that he <mark class="ocr-quote-green">“entered Babylon peacefully”</mark>, stopped soldiers from terrorising citizens, <mark class="ocr-quote-green">“abolished forced labour”</mark>, and restored local shrines and gods so Marduk turned people’s hearts towards him. Contextual knowledge confirms real policy backing this picture, as Cyrus left Babylonian officials and temples untouched while Ezra 1 records him returning temple treasures and freeing Jewish exiles to rebuild Jerusalem.</p><p>However, Cyrus depended decisively on sharp military force to break Babylon before displaying toleration. The Nabonidus Chronicle reveals that in autumn 539 BC Cyrus slaughtered Nabonidus’s main field army at Opis on the Tigris and seized Sippar without mercy, frightening Babylon’s gates open to general Ugbaru. Moreover, Passage A proclaims Cyrus <mark class="ocr-quote-green">“king of the world, great king, mighty king”</mark> with <mark class="ocr-quote-green">“numerous troops”</mark> inside the city. Ultimately, calculated military conquest smashed Babylonian resistance first, making generous religious toleration affordable and durable afterwards.</p>',
    },
    q4: {
      stem: 'Using Passage A and your own knowledge, explain how far Cyrus’s policies changed the Near East between 559 and 530 BC.',
      note: 'AO1:5 + AO2:5 + AO3:5 Limb 1. Assess change and continuity across conquered elites, religion, and royal ideology.',
      model:
        '<p>In religion and civic autonomy, Cyrus introduced notable change compared with earlier Assyrian and Neo-Babylonian empires. Passage A records that Cyrus returned deported peoples and <mark class="ocr-quote-green">“restored the sacred cities across the Tigris”</mark>, reversing Nabonidus’s unpopular centralisation of local gods in Babylon. Own knowledge from Ezra 1 and Isaiah 45 proves Jews hailed him as a liberator allowed to rebuild Jerusalem’s temple, while in Lydia and Media he kept local nobles like Harpagus and even spared or respected defeated elites, breaking old cycles of mass deportation.</p><p>Yet Cyrus also preserved strong administrative continuity so distant provinces paid steady tribute without rebellion. Calling himself <mark class="ocr-quote-green">“king of Babylon, king of Sumer and Akkad”</mark> in Passage A, he adopted traditional Mesopotamian royal titles instead of forcing Persian gods onto subjects. Across Ecbatana and Asia Minor he maintained existing tax systems and deployed loyal governors such as Tabalus and Oroetes, while ruthlessly crushing Ionian rebellions through Mazares and Harpagus.</p><p>Finally, architecturally at Pasargadae Cyrus pioneered a striking new imperial synthesis: commissioning four-fold <mark class="ocr-quote-green">pairidaeza</mark> gardens, Ionian columned palaces, and Babylonian-style winged guardian reliefs. Overall, while leaving local taxation and day-to-day hierarchies intact, Cyrus genuinely changed Near Eastern rule by blending supreme military authority with broad religious respect.</p>',
    },
    q5: {
      stem: '‘Cyrus the Great succeeded primarily because his enemies made fatal mistakes.’ How far do you agree? [20 marks + 5 SPaG]',
      note: 'Weigh enemies’ errors (Astyages alienating Harpagus, Croesus misreading Delphi & crossing Halys/disbanding, Nabonidus angering Marduk priests) against Cyrus’s military strategy, diplomacy & administration. +5 SPaG.',
      model:
        '<p>There is strong support for arguing that fatal blunders by Astyages, Croesus, and Nabonidus opened the door to Cyrus’s rapid conquests between 553 and 539 BC. In Media, King Astyages’ cruelty towards general Harpagus—allegedly serving Harpagus’s son at a banquet—provoked Harpagus and rebellious Median nobles to desert directly to Cyrus around 550 BC. Similarly, King Croesus of Lydia fatally misunderstood the Delphic Oracle’s warning that crossing the River Halys would destroy a mighty empire, fought an indecisive battle at Pteria in c. 547 BC, and then recklessly disbanded mercenary allies for winter expecting Persians to stay put. Equally in Babylon, King Nabonidus alienated Marduk’s powerful priesthood by promoting the moon-god Sin at Harran and staying absent in Tayma, leaving local elites ready to open Babylon’s gates after the defeat at Opis in 539 BC.</p><p>However, enemy errors alone could never have forged Asia’s largest empire without Cyrus’s decisive military speed and sharp political strategy. Whereas Croesus followed traditional seasonal warfare, Cyrus marched swiftly through Anatolian winter directly onto Sardis and improvised baggage camels to stampede famed Lydian cavalry at Thymbra before assaulting Sardis’s unguarded cliffside. At Babylon, Cyrus defeated Nabonidus decisively at Opis before exploiting religious anger by posing on the Cyrus Cylinder as Marduk’s chosen champion who protected Esagila and freed Jewish exiles. Furthermore, Cyrus combined rapid force against Ionian rebels under Harpagus with careful co-option of Median elites and tolerant local governance that prevented revolts across vast territories for twenty years.</p><p>Only against Tomyris’s nomadic Massagetae in 530 BC did Cyrus meet an enemy who avoided conventional traps and killed him beyond the frontier. Overall, enemy divisions and misjudgements certainly accelerated Cyrus’s victories, yet I mostly disagree with the statement: without Cyrus’s winter aggression, battlefield improvisation, and tolerant political statecraft, divided rivals would never have been transformed into a lasting Achaemenid Empire.</p>',
    },
  },

  {
    baseId: 'ocr_persian_empire_mock_2',
    paperId: 'ocr_persian_empire_mock_2_paper',
    msId: 'ocr_persian_empire_mock_2_markscheme',
    paperLabel: 'Mock Paper 2',
    title: 'OCR J198/01 Sec A Mock Paper 2: Cambyses II, Bisitun Crisis & Darius’s Rule (530–486 BC)',
    q1: {
      parts: [
        { letter: 'a', stem: 'Name the desert allies who supplied Cambyses II with water across the Sinai in 525 BC.', marks: 1 },
        { letter: 'b', stem: 'Give two features of Darius I’s administrative or economic organisation of the Persian Empire.', marks: 2 },
        { letter: 'c', stem: 'Name the Magian rebel overthrown by Darius I and six Persian nobles in September 522 BC.', marks: 1 },
      ],
      note: '1 mark per accurate fact (Arabs / Arab king; 20 satrapies / fixed tribute / Royal Road / darics / King’s Eye & Ear; Gaumata / false Bardiya).',
      model: '<p>(a) The Arabs. [1]</p><p>(b) Dividing the empire into around twenty satrapies paying fixed annual tribute [1], and building the 1,600-mile Royal Road from Susa to Sardis / issuing gold daric coins [1].</p><p>(c) Gaumata (claiming to be Bardiya / Smerdis). [1]</p>',
    },
    q2: {
      stem: 'Outline the main events of Cambyses II’s conquest of Egypt in 525 BC.',
      note: 'Continuous prose required. Cover planning (Phoenician/Cypriot navy + Arab water), Phanes’ defection, Battle of Pelusium & capture of Memphis.',
      model:
        '<p>Before marching westwards around 525 BC, Cambyses built Persia’s first major navy by securing triremes from Phoenicia and Cyprus while negotiating water depots along the Sinai desert through Arab chieftains. Egyptian security suffered badly when Pharaoh Amasis died in 526 BC leaving young Psammetichus III on the throne and Greek mercenary officer Phanes of Halicarnassus deserted to Cambyses. At the frontier fortress of Pelusium, Persian troops routed the Egyptian army and its Carian mercenaries before advancing up the Nile to besiege and capture the capital Memphis, receiving formal submission from Libya and Greek Cyrene.</p>',
    },
    passageA: {
      title: 'Passage A: The Bisitun Inscription of Darius I (§§10–14) — with Cliff Relief Plate',
      provenance: 'Trilingual Old Persian, Elamite, and Akkadian rock inscription carved above the Royal Road at Mount Bisitun, c. 520 BC (plain-English rendering).',
      image: '/images/ocr_ancient/persia_bisitun_relief_darius.jpg',
      imageAlt: 'Mount Bisitun rock relief showing Darius I standing above Gaumata with nine bound rebel kings under the winged emblem of Ahuramazda',
      caption: 'Cliff relief at Mount Bisitun showing Darius I triumphing over Gaumata and nine rebel leaders beneath Ahuramazda (c. 520 BC, CC BY-SA 2.0).',
      text: 'King Darius declares: Cambyses killed his brother Bardiya, yet the people did not know Bardiya was dead. While Cambyses campaigned in Egypt, the Lie multiplied in Persia, Media, and all lands. A Magian called Gaumata rose up falsely proclaiming, “I am Bardiya, son of Cyrus.” All provinces went over to him until Cambyses died by his own hand. None dared oppose Gaumata until I arrived; I prayed to Ahuramazda for help, and with six faithful nobles I slew Gaumata at Sikayauvati on the tenth day of Bagayadi. By Ahuramazda’s grace I became king, crushed nineteen battles in one single year, and restored the temples and pastures Gaumata had stolen.',
    },
    q3: {
      stem: 'Using Passage A and your own knowledge, explain how far Darius I secured his throne in 522–518 BC through military victories alone.',
      note: 'AO1:5 + AO3:5 Limb 1 only (zero provenance evaluation). Test Passage A military emphasis against political alliance, religious patronage & royal marriages.',
      model:
        '<p>Passage A emphasises military force as vital to Darius’s survival: assisted by <mark class="ocr-quote-green">“six faithful nobles”</mark>, Darius <mark class="ocr-quote-green">“slew Gaumata”</mark> at Sikayauvati and then proudly records that he <mark class="ocr-quote-green">“crushed nineteen battles in one single year”</mark>. Historical knowledge confirms the sheer scale of this 522–521 BC emergency: loyal Persian and Median armies led by generals like Hydarnes, Dadarshish, and Vaumisa suppressed rebellions across nine provinces, notably twice recapturing Babylon under Nidintu-Bel and defeating Fravartish in Media before executing rebel kings at Ecbatana and Susa.</p><p>However, Darius could not have stabilised the empire through weapons alone, and Passage A itself hints at wider political and religious strategies. He claimed legitimacy through <mark class="ocr-quote-green">“Ahuramazda’s grace”</mark>, promised he <mark class="ocr-quote-green">“restored the temples and pastures”</mark>, and carved trilingual propaganda on Mount Bisitun along the Royal Road. Own knowledge adds that Darius cemented Persian loyalty by marrying Cyrus’s daughters Atossa and Artystone, granting his six noble conspirators privileged court access, and winning provincial support in Egypt by funding Hibis temple and honouring the Apis bull in 518 BC. Military force crushed open rebellion, yet ideological propaganda and dynastic marriage made his usurpation permanent.</p>',
    },
    q4: {
      stem: 'Using Passage A and your own knowledge, explain why Darius I relied heavily on royal inscriptions, road networks, and architecture to rule the Persian Empire.',
      note: 'AO1:5 + AO2:5 + AO3:5 Limb 1. Explain causal reasons: legitimising a disputed coup, binding ~20 diverse satrapies, and projecting harmony under Ahuramazda.',
      model:
        '<p>First, Darius urgently needed monumental inscriptions because he came to power after a disputed coup rather than direct royal descent. In Passage A, Darius repeatedly justifies killing Gaumata by appealing to <mark class="ocr-quote-green">“Ahuramazda’s grace”</mark> and branding every rival follower of <mark class="ocr-quote-green">“the Lie”</mark>. Carving this message in Old Persian, Elamite, and Akkadian high on Mount Bisitun overlooking the busy Royal Road ensured merchants, soldiers, and administrators absorbed the official version across an empire where Herodotus (3.80–83) even preserves debate over Darius’s seizure of power.</p><p>Second, infrastructure like the 1,600-mile Royal Road from Susa to Sardis solved the practical problem of governing twenty vast satrapies. Equipped with 111 guarded relay stations, mounted couriers carried Darius’s orders in days rather than months, complemented by royal inspectors (“King’s Eyes”) and the Suez–Nile canal recorded on Darius’s Red Sea stelae to link Egyptian wealth to Persia.</p><p>Finally, grand architecture at Susa and Persepolis turned physical diversity into visual loyalty. As Darius’s Susa Foundation Charter (DSf) and the Persepolis Apadana staircases demonstrate, craftsmen from Ionia, Babylon, Lydia, and Egypt laboured together depicting twenty-three subject nations willingly offering gifts to the Great King—projecting peace, prosperity, and unchallengeable order.</p>',
    },
    q5: {
      stem: '‘Cambyses II treated Egyptian gods and customs just as respectfully as Cyrus treated Babylon.’ How far do you agree? [20 marks + 5 SPaG]',
      note: 'Compare Cambyses in Egypt (Udjahorresnet/Mesuti-Re/Serapeum Apis stele vs cutting temple grants, Memphis backlash, Herodotus 3) against Cyrus in Babylon (Cyrus Cylinder/Marduk/Opis violence). +5 SPaG.',
      model:
        '<p>Contemporary Egyptian evidence shows that Cambyses II practised much of the same religious pragmatism that Cyrus pioneered in Babylon. Just as Cyrus embraced Marduk on the Cyrus Cylinder, the green basalt statue of Egyptian admiral Udjahorresnet proves Cambyses adopted traditional pharaonic titulary as <mark class="ocr-quote-green">Mesuti-Re</mark> (“Offspring of Re”), expelled Persian troops camping inside the Temple of Neith at Sais, and performed pious prostration before the goddess. Likewise, the Serapeum epitaph stele and limestone sarcophagus from Saqqara confirm Cambyses presided over an official royal burial for the sacred Apis bull in his sixth regnal year (524 BC), contradicting Greek tales of immediate sacrilege. Even Herodotus (3.16) pauses over Amasis’s mummy, yet Cambyses mostly ruled Egypt through compliant local priests.</p><p>Nevertheless, clear evidence reveals that Cambyses’ approach differed sharply from Cyrus’s gentler settlement in Babylon, where Cyrus abolished forced labour and spared shrines after Opis. An Aramaic demotic decree preserved on the reverse of the Demotic Chronicle records Cambyses slashing state silver, wood, and cattle subsidies to most Egyptian temples except three major sanctuaries—deeply alienating Egyptian priests who depended on royal revenues. Furthermore, Herodotus (Book 3) relays vivid Memphite traditions claiming Cambyses executed rebellious magistrates, humiliated Psammetichus III, mocked desert cults, and fatally stabbed a new Apis calf after his failed Kush and Siwa expeditions sparked unrest in 524 BC.</p><p>Even discounting late priestly exaggerations in Herodotus, Cambyses clearly lacked Cyrus’s diplomatic warmth once fiscal pressures and military setbacks struck Egypt. Therefore, I agree only partly with the statement: initially Cambyses imitated Cyrus’s pragmatic respect at Sais and Saqqara, yet his harsh temple budget cuts and crisis reactions left a far more coercive reputation than Cyrus built in Babylon.</p>',
    },
  },

  {
    baseId: 'ocr_persian_empire_mock_3',
    paperId: 'ocr_persian_empire_mock_3_paper',
    msId: 'ocr_persian_empire_mock_3_markscheme',
    paperLabel: 'Mock Paper 3',
    title: 'OCR J198/01 Sec A Mock Paper 3: Persian Invasions & Clash with Greece (499–465 BC)',
    q1: {
      parts: [
        { letter: 'a', stem: 'Name the two Persian commanders who sailed across the Aegean against Athens and Eretria in 490 BC.', marks: 2 },
        { letter: 'b', stem: 'Name the narrow coastal pass defended by King Leonidas and Greek allies in August 480 BC.', marks: 1 },
        { letter: 'c', stem: 'Name the river-mouth battle around 466 BC where Athenian commander Cimon defeated Persian land and sea forces.', marks: 1 },
      ],
      note: '1m per valid name (Datis & Artaphernes; Thermopylae; Eurymedon).',
      model: '<p>(a) Datis [1] and Artaphernes [1].</p><p>(b) Thermopylae. [1]</p><p>(c) Battle of the Eurymedon. [1]</p>',
    },
    q2: {
      stem: 'Outline the main events of the Ionian Revolt from 499 to 493 BC.',
      note: 'Cover Aristagoras of Miletus seeking Spartan/Athenian help, burning of lower Sardis (498 BC), Persian counter-offensive/Lade (494 BC), sack of Miletus & Artaphernes’ settlement.',
      model:
        '<p>In 499 BC Aristagoras of Miletus sparked an Ionian Greek uprising against Persian rule after a failed attack on Naxos, persuading Athens to send twenty ships and Eretria five. In 498 BC Ionian and Athenian troops marched inland to burn lower Sardis, including the temple of Cybele, before retreating as Persian forces defeated them near Ephesus. Darius responded systematically by mobilising 600 Phoenician vessels to crush rebel ships at the Battle of Lade in 494 BC, sacking and burning Miletus, yet afterwards Satrap Artaphernes imposed fair measured tribute surveys and encouraged moderate local governments across Ionia.</p>',
    },
    passageA: {
      title: 'Passage A: Herodotus, The Histories 7.34–36 — with Achaemenid Coinage Plate',
      provenance: 'A Greek historian writing c. 430 BC describes Xerxes’ engineers bridging the Hellespont in 481–480 BC (plain-English rendering).',
      image: '/images/ocr_ancient/persia_gold_daric_coin.jpg',
      imageAlt: 'Thick oval gold Daric coin displaying the bearded Persian Great King crowned and running right holding bow and spear',
      caption: 'Gold Daric minted under Darius I & Xerxes I projecting the Great King’s archer sovereignty (5th century BC, Public Domain / CC BY-SA 3.0).',
      text: 'Persian engineers built two bridges from Abydos to the opposite promontory of the Chersonese, one built by the Phoenicians with white flax cables and the other by the Egyptians with papyrus. No sooner were the straits bridged than a violent storm smashed both structures to pieces. When Xerxes heard this he flew into great anger, ordering the Hellespont to be given three hundred lashes of the whip and fetters thrown into the water, while executioners beheaded the chief engineers. Other engineers then fastened 674 penteconters and triremes side by side with giant cables, laid earth over timber planks, and built high wooden fences along both edges so the pack-animals would not panic at the sea below.',
    },
    q3: {
      stem: 'Using Passage A and your own knowledge, explain how far Xerxes relied on careful preparation and engineering to invade Greece in 480 BC.',
      note: 'AO1:5 + AO3:5 Limb 1 (zero provenance critique). Balance real engineering triumph (double Hellespont bridges, Athos canal, supply dumps) against Xerxes’ harsh/impulsive temper & overstretched logistics.',
      model:
        '<p>Passage A clearly reveals immense Persian engineering ambition under Xerxes in 480 BC: when storms wrecked the initial crossing, his <mark class="ocr-quote-green">“engineers then fastened 674 penteconters and triremes”</mark> using thick flax and papyrus cables, earth causeways, and <mark class="ocr-quote-green">“high wooden fences”</mark> so cavalry and baggage crossed calmly. Contextual knowledge confirms four years of wider strategic planning following 484 BC: Persian labour dug a navigable ship canal across the treacherous Mount Athos peninsula, stacked vast food depots along Thrace and Macedon, and pacified rebellions in Egypt and Babylon before marching.</p><p>Yet Passage A also shows how imperial hubris and natural hazards undercut careful engineering. Furious at the sea, Xerxes reportedly ordered <mark class="ocr-quote-green">“three hundred lashes”</mark> and <mark class="ocr-quote-green">“beheaded the chief engineers”</mark>—capturing an autocratic temper that tolerated no blunt advice, matching Herodotus’s accounts of ignoring Artabanus or Demaratus. Moreover, a massive land-and-sea force required constant coastal naval supply, leaving Persian ships exposed to brutal storms off Magnesia and Artemisium and vulnerable once Themistocles shattered packed hulls in narrow Salamis waters.</p>',
    },
    q4: {
      stem: 'Using Passage A and your own knowledge, explain why Xerxes’ expedition of 480–479 BC failed to conquer mainland Greece.',
      note: 'AO1:5 + AO2:5 + AO3:5 Limb 1. Weigh logistical scale/supply limits, Greek terrain/naval tactics (Thermopylae, Salamis, Plataea), and Greek unity.',
      model:
        '<p>One major reason for failure was the extreme logistical fragility exposed in Passage A: Xerxes’ gigantic multi-ethnic expedition depended on artificial bridges <mark class="ocr-quote-green">“between Abydos and the opposite promontory”</mark> and vulnerable maritime supply chains easily smashed by <mark class="ocr-quote-green">“a violent storm”</mark>. Feeding tens of thousands of men required strict coordination with the navy; once storms off Sepias and Magnesia damaged ships, every setback threatened starvation and forced Xerxes’ rapid retreat after Salamis lest Greeks cut the Hellespont bridges.</p><p>Second, Greek commanders cleverly exploited geography to nullify Persian size. At Thermopylae in August 480 BC, Leonidas’s hoplites held the fifteen-metre pass for three days against Immortals until Ephialtes betrayed the mountain track, buying Athens time to evacuate and man warships. Weeks later at Salamis (September 480 BC), Themistocles’ deceptive message lured Persia’s larger fleet into narrow rocky straits where heavy Greek rams crushed crowded Phoenician triremes—confirmed by Aeschylus’s eye-witness drama <mark class="ocr-quote-green">The Persians</mark>.</p><p>Finally, Greek defensive unity outlasted Persian command errors on land. Even after Athens burned, Spartan regent Pausanias led unified Hellenic hoplites at Plataea (479 BC), killing Mardonius and ending land invasion forever as Mycale triggered fresh Ionian revolts. Sheer size and geography defeated Persian logistics.</p>',
    },
    q5: {
      stem: '‘Darius I was a far more successful Persian Great King than his son Xerxes I.’ How far do you agree? [20 marks + 5 SPaG]',
      note: 'Weigh Darius’s 36-year expansion, satrapies/Royal Road/Indus-Thrace gains & Marathon setback against Xerxes’ crushing Egypt/Babylon revolts, Persepolis architecture, Athens capture & Aegean defeats. +5 SPaG.',
      model:
        '<p>There is a compelling case that Darius I achieved far greater military and administrative success across 522–486 BC than Xerxes I managed after 486 BC. Inheriting a splintering empire wracked by nine provincial rebellions in 522 BC, Darius crushed nineteen battles inside one year, immortalised his legitimacy on the Bisitun cliff relief, and constructed enduring institutions: twenty fixed-tribute satrapies, gold daric coinage, the 1,600-mile Royal Road from Susa to Sardis, and a Red Sea canal in Egypt. Abroad, Darius expanded Persian rule east into the Indus valley and west into Thrace, Macedon, and across Aegean islands after suppressing the Ionian Revolt at Lade in 494 BC—suffering only a modest expeditionary check at Marathon in 490 BC before planning another campaign.</p><p>However, Xerxes I deserves greater credit than biased Greek victory histories allow, especially for imperial stability inside Persia. Between 485 and 484 BC, Xerxes swiftly suppressed dangerous uprisings in Egypt and Babylon, dismantled rebellious sanctuaries reflected in his Daiva Inscription, and prevented the empire from unravelling for twenty-one years. His builders raised monumental structures at Persepolis including the Gate of All Nations, Apadana reliefs, and Hall of a Hundred Columns celebrating imperial peace. Even against Greece in 480 BC, Xerxes achieved Darius’s unfulfilled vengeance by marching over the Hellespont, forcing Boeotia and Thessaly to medise, storming Thermopylae, and burning Athens’ Acropolis before Salamis, Plataea, and Eurymedon lost Aegean dominance.</p><p>Nevertheless, Darius expanded Persian borders on three continents and forged imperial institutions that survived another 150 years, whereas Xerxes lost Ionia, Thrace, and naval command of the Aegean and suffered court assassination in 465 BC. Therefore, I largely agree that Darius I stands as the substantially more successful Great King.</p>',
    },
  },
];

const ROME_MOCKS = [
  {
    baseId: 'ocr_foundations_of_rome_mock_1',
    paperId: 'ocr_foundations_of_rome_mock_1_paper',
    msId: 'ocr_foundations_of_rome_mock_1_markscheme',
    paperLabel: 'Mock Paper 1',
    title: 'OCR J198/02 Sec A Mock Paper 1: Foundation Legends, Romulus & Regal Origins (753–616 BC)',
    q1: {
      parts: [
        { letter: 'a', stem: 'Name the Trojan hero credited in Roman tradition as ancestor of the founders of Alba Longa and Rome.', marks: 1 },
        { letter: 'b', stem: 'State two actions Romulus reportedly took to strengthen Rome’s population and government.', marks: 2 },
        { letter: 'c', stem: 'Name the sacred priestesses established by Numa Pompilius to tend the eternal fire in the Forum.', marks: 1 },
      ],
      note: '1m per verified fact (Aeneas; Capitoline Asylum/refuge, Senate of 100 patres/fathers, abduction of Sabine women & joint rule; Vestal Virgins).',
      model: '<p>(a) Aeneas. [1]</p><p>(b) Opened a refuge/asylum on the Capitoline Hill for neighbouring outcasts [1], and appointed a council of 100 elders (the Senate) / seized the Sabine women to build families [1].</p><p>(c) The Vestal Virgins. [1]</p>',
    },
    q2: {
      stem: 'Outline the main events and achievements attributed to King Numa Pompilius and King Tullus Hostilius.',
      note: 'Continuous prose required. Contrast Numa’s religious peace (Temple of Janus shut, calendar, pontiffs, Vestals) with Tullus Hostilius’s warfare (Alba Longa/Horatii vs Curiatii, Curia Hostilia).',
      model:
        '<p>Rome’s second king, Sabine-born Numa Pompilius (traditionally 715–673 BC), supposedly transformed a fierce frontier town through religious law, establishing the pontiffs, Vestal Virgins, Salian priests, a twelve-month calendar, and the Temple of Janus whose doors stayed shut throughout his peaceful reign. By contrast, his successor Tullus Hostilius revived aggressive warfare, defeating neighbouring Alba Longa through the champion duel of the Horatii and Curiatii brothers. After betraying Alba’s ruler Mettius Fufetius, Tullus demolished Alba Longa, resettled its citizens on Rome’s Caelian Hill, and constructed the Senate House (Curia Hostilia) in the Forum.</p>',
    },
    passageA: {
      title: 'Passage A: Livy, The History of Rome Preface & 1.6–7 — with Capitoline Wolf Reference Plate',
      provenance: 'Roman historian Titus Livius writing under Augustus c. 27 BC on traditions of Rome’s founding (plain-English rendering).',
      image: '/images/ocr_ancient/rome_cover_capitoline_wolf.jpg',
      imageAlt: 'Bronze sculpture of the Capitoline She-Wolf nursing infant twins Romulus and Remus in Rome',
      caption: 'Bronze Lupa Capitolina (Capitoline Wolf) and twin statues symbolising Rome’s foundation legend (Capitoline Museums, CC BY-SA 4.0).',
      text: 'The traditions before the city was founded belong more to poetic fables than to uncorrupted historical records, yet we grant the ancients leave to mingle divine things with human so as to make cities’ origins more sacred. Romulus and Remus were seized by lust for kingship after restoring their grandfather Numitor at Alba Longa. Because they were twins and age could not settle precedence, they sought signs from the gods by augury: Remus chose the Aventine Hill, Romulus the Palatine. Remus first saw six vultures, then twice that number appeared to Romulus. Their followers fought over priority, or as the commoner tale goes, Remus mocked his brother’s new wall and leaped across it, whereupon enraged Romulus struck him dead, crying: “So perish whoever else crosses my walls!”',
    },
    q3: {
      stem: 'Using Passage A and your own knowledge, explain how far archaeological evidence supports traditional literary stories about Rome’s eighth-century BC origins.',
      note: 'AO1:5 + AO3:5 Limb 1 only (Period Study — focus on comparing Passage A claims against Palatine huts, hut-urns, Forum graves, Lapis Niger/Sant’Omobono).',
      model:
        '<p>Passage A admits Rome’s literary foundation tales resemble <mark class="ocr-quote-green">“poetic fables”</mark> shaped to make origins sacred, describing brothers competing on the <mark class="ocr-quote-green">“Aventine”</mark> and <mark class="ocr-quote-green">“Palatine”</mark> Hills before Romulus fortified walls around 753 BC. Archaeology partially supports the existence of settled eighth-century hilltop communities here: postholes of thatched wattle-and-daub Iron Age huts dug on the Palatine Hill date to the mid-eighth century BC, while Villanovan terracotta hut-urns and mixed Latin-Sabine burial graves in the Forum valley confirm separate villages coalescing beside the Tiber crossing.</p><p>However, archaeology offers zero proof of named individuals like Romulus, Remus, or divine twins nursed by a wolf. Excavations also reveal settlement on the Palatine and Esquiline dating back to c. 1000 BC—centuries earlier than Livy’s exact 753 BC foundation date—and Andrea Carandini’s controversial Palatine “wall” fragment remains fiercely debated rather than conclusive proof of fratricide. Thus, archaeology confirms real Iron Age village development and sacred hilltop boundaries on Rome’s hills while casting doubt on heroic dramatic legends.</p>',
    },
    q4: {
      stem: 'Using Passage A and your own knowledge, explain how far early Rome depended on outsiders and neighbouring peoples between 753 and 616 BC.',
      note: 'AO1:5 + AO2:5 + AO3:5 Limb 1. Cover Alba Longa origins, Palatine/Forum geography, Capitoline Asylum, Sabine integration, Numa & Ancus Marcius.',
      model:
        '<p>Both Passage A and wider tradition show that early Rome’s survival depended fundamentally on absorbing neighbouring peoples rather than standing isolated. Passage A roots Romulus’s project directly in <mark class="ocr-quote-green">“Alba Longa”</mark> after overthrowing Amulius, highlighting interconnected Latin hills. Livy (1.8) and Dionysius likewise stress that Romulus opened a Capitoline refuge welcoming runaway slaves and exiles from neighbouring communities, then forged joint kinship with the Sabines under co-king Titus Tatius after seizing Sabine women—matches mirrored in mixed burial rites in early Forum tombs.</p><p>Moreover, early Rome’s political and religious identity absorbed elite outsiders repeatedly across the seventh century BC. Tradition insists Rome’s second king Numa Pompilius came from Sabine Cures to give Romans calendar and priestly order, while Tullus Hostilius relocated noble clans from demolished Alba Longa into the Senate and Ancus Marcius settled conquered Latins on the Aventine while opening the Tiber salt port at Ostia.</p><p>Yet Rome’s own institutions and Tiber island ford site also gave locals critical control: Romulus’s Senate and patrician families directed how immigrants joined tribes and legions. Overall, integrating outside manpower and customs drove Rome’s growth from tiny hill villages into Latium’s rising power.</p>',
    },
    q5: {
      stem: '‘Religious and military institutions created under the early kings shaped Rome far more than political changes made under the early Republic.’ How far do you agree? You must refer to at least two eras of Roman history. [20 marks + 5 SPaG]',
      note: 'STRICTLY must examine >=2 eras: Regal Rome (Romulus’s Senate/legions, Numa’s Vestals/pontiffs/Janus, Servius’s census/Comitia Centuriata) AND Early Republic (509 BC consuls/provocatio, 494 BC tribunes, Twelve Tables). +5 SPaG.',
      model:
        '<p>Religious and military frameworks forged during the Regal era (753–509 BC) undeniably provided the permanent backbone of Roman public life long after kings were expelled. Romulus reportedly established the Senate of 100 elders, patron-client bonds, and early citizen infantry, while Sabine king Numa Pompilius created Rome’s core sacred order: the Vestal Virgins tending the Forum hearth, the college of pontiffs, the twelve-month festival calendar, and the Temple of Janus. Equally decisive in the Etruscan monarchy was Servius Tullius’s wealth-based census and <mark class="ocr-quote-green">Comitia Centuriata</mark> assembly, which tied rich citizens’ armour directly to voting power—a military-political system that outlasted kingship right through the Republic alongside Tarquinius Superbus’s Temple of Jupiter Capitolinus.</p><p>Nevertheless, the political revolution of the early Republic (509–440 BC) transformed Roman liberty and government at least as deeply. After expelling tyrannical Tarquinius Superbus in 509 BC, Brutus and early Romans dismantled lifelong monarchy entirely, splitting executive <mark class="ocr-quote-green">imperium</mark> between two annually elected consuls checked by Valerius Publicola’s citizen right of <mark class="ocr-quote-green">provocatio</mark> against arbitrary execution. Even more revolutionary was the Conflict of the Orders: forced by the First Secession to the Sacred Mount in 494 BC, patricians conceded inviolable (<mark class="ocr-quote-green">sacrosanct</mark>) Tribunes of the Plebs wielding veto powers, followed by the Concilium Plebis (Lex Publilia, 471 BC) and the published Twelve Tables law code (451–450 BC) protecting ordinary citizens against secret priestly justice.</p><p>Crucially, Republican innovations worked inside Regal frameworks: consuls still took religious auspices and led centuries organised under Servius’s census. Yet abolishing absolute kingship in 509 BC and empowering tribunes in 494 BC turned passive subjects into constitutional citizens. I therefore disagree slightly: while kings built Rome’s sacred and military bones, early Republican politics defined Roman freedom.</p>',
    },
  },

  {
    baseId: 'ocr_foundations_of_rome_mock_2',
    paperId: 'ocr_foundations_of_rome_mock_2_paper',
    msId: 'ocr_foundations_of_rome_mock_2_markscheme',
    paperLabel: 'Mock Paper 2',
    title: 'OCR J198/02 Sec A Mock Paper 2: Etruscan Kings, Urban Rome & Expulsion (616–509 BC)',
    q1: {
      parts: [
        { letter: 'a', stem: 'Name the monumental drainage sewer constructed under Tarquinius Priscus to dry the Forum valley.', marks: 1 },
        { letter: 'b', stem: 'Identify two major reforms introduced during the reign of King Servius Tullius (578–535 BC).', marks: 2 },
        { letter: 'c', stem: 'Name one of the first two consuls appointed after the expulsion of Tarquinius Superbus in 509 BC.', marks: 1 },
      ],
      note: '1m per verified fact (Cloaca Maxima; wealth-based census / Comitia Centuriata / 4 urban tribes / Servian Wall / agger; Lucius Junius Brutus or L. Tarquinius Collatinus).',
      model: '<p>(a) The Cloaca Maxima. [1]</p><p>(b) Organising citizens by wealth into the census and Comitia Centuriata [1], and building protective city wall earthworks / replacing 3 tribes with 4 local urban tribes [1].</p><p>(c) Lucius Junius Brutus (accept L. Tarquinius Collatinus). [1]</p>',
    },
    q2: {
      stem: 'Outline the main events leading to the overthrow of Tarquinius Superbus and the creation of the Republic in 509 BC.',
      note: 'Cover Superbus seizing power after murdering Servius, tyrannical rule/forced building on Temple of Jupiter, Sextus Tarquinius & Lucretia, Brutus’s oath & 509 BC expulsion.',
      model:
        '<p>Tarquinius Superbus seized the throne violently around 534 BC by murdering his father-in-law Servius Tullius and ruled without consulting the Senate, executing rivals and exhausting poorer citizens building the huge Temple of Jupiter Capitolinus and Cloaca Maxima. While besieging Ardea in 509 BC, the king’s son Sextus Tarquinius assaulted noblewoman Lucretia, who summoned her husband Collatinus, father, and Lucius Junius Brutus before taking her own life. Brutus carried her body into the Forum, roused furious citizens to pass a decree exiling the Tarquin royal family forever, and saw troops at Ardea lock the gates against Superbus as Romans elected two annual consuls.</p>',
    },
    passageA: {
      title: 'Passage A: Dionysius of Halicarnassus, Roman Antiquities 4.16–18',
      provenance: 'A Greek historian living in Augustan Rome describes King Servius Tullius’s military and voting organisation (plain-English rendering).',
      text: 'Servius divided all citizens according to the value of their property into six classes. From the richest men whose estate exceeded a hundred thousand asses he enrolled eighty centuries of heavy-armed soldiers carrying round shields, bronze helmets, breastplates, greaves, spears, and swords, besides eighteen centuries of cavalry knights. Those of smaller means wore lighter armour without breastplates and were stationed behind the front ranks, while the poorest class, more numerous than all the rest combined, was freed from both military service and direct tax and packed into a single final century. Whenever assemblies met to declare war or elect leaders, the knights and First Class voted first, settling almost every decision before poorer centuries were even called.',
    },
    q3: {
      stem: 'Using Passage A and your own knowledge, explain how far Servius Tullius’s reforms changed Rome’s army and political system.',
      note: 'AO1:5 + AO3:5 Limb 1 only (zero reliability evaluation). Balance Greek hoplite phalanx & timocratic voting hierarchy against earlier birth/patron power & archaeological limits.',
      model:
        '<p>Passage A reveals radical military and constitutional change under Servius Tullius: instead of relying purely on noble clans, Servius enrolled <mark class="ocr-quote-green">“all citizens according to the value of their property”</mark> into six wealth classes so richer Romans purchased bronze <mark class="ocr-quote-green">“breastplates, greaves, spears, and swords”</mark>. Own knowledge confirms this introduced Greek-style hoplite phalanx warfare—backed up by archaeological finds of Etruscan-Italic bronze helmets and Sant’Omobono warrior dedications—vastly enlarging Roman combat strength beyond hereditary patricians.</p><p>Politically, however, Passage A shows Servius replaced tribal equality with deliberate elite dominance: awarding <mark class="ocr-quote-green">“eighty centuries”</mark> plus eighteen cavalry centuries to the First Class while cramming the poorest citizens into <mark class="ocr-quote-green">“a single final century”</mark> meant wealthy landowners controlled almost every war or election vote. Own knowledge adds that Servius also reorganised Rome into four local tribes for tax and census administration and may reflect Etruscan power politics recorded in the Vulci François Tomb (Mastarna). Overall, Servius transformed military participation across classes while locking political power firmly behind wealth.</p>',
    },
    q4: {
      stem: 'Using Passage A and your own knowledge, explain how Etruscan influence transformed Rome into an organised city-state between 616 and 509 BC.',
      note: 'AO1:5 + AO2:5 + AO3:5 Limb 1. Cover Etruscan wealth/monumental urbanism (Forum paving, Cloaca Maxima, Circus Maximus, Capitoline Jupiter), military/census (Passage A), regalia/writing/sanctuaries.',
      model:
        '<p>Politically and militarily, Etruscan kings converted fragmented Tiber villages into a disciplined citizen city-state. Passage A demonstrates how Servius Tullius organised <mark class="ocr-quote-green">“heavy-armed soldiers”</mark> through six property classes and weighted assemblies, replacing chaotic clan raiding with hoplite legions and cavalry. Own knowledge confirms royal Etruscan symbols adopted permanently by Rome—ivory curule chairs, purple-bordered togas, and the lictors’ <mark class="ocr-quote-green">fasces</mark> (axes inside bundled rods) representing lawful authority—alongside Etruscan-style chariot warfare and bronze helmets.</p><p>Physically and economically, archaeology proves sweeping sixth-century BC transformation. Beginning around 600 BC, Etruscan drainage via the <mark class="ocr-quote-green">Cloaca Maxima</mark> dried the marshy Forum valley so it could be paved with stone as a civic marketplace, while Tarquinius Priscus laid out the Circus Maximus racecourse and monumental temples rose at Sant’Omobono decorated with painted Veii terracotta statues (such as the Apollo of Veii) alongside Tarquinius Superbus’s grand Capitoline Temple of Jupiter Optimus Maximus.</p><p>Linguistically and commercially, bucchero pottery and Lapis Niger inscriptions confirm flourishing trade connecting Etruria, Latium, and Greek Campania. Etruscan leadership undeniably turned Rome from hilltop huts into Italy’s premier urban centre.</p>',
    },
    q5: {
      stem: '‘Fear of one-man tyranny remained the most powerful force shaping Rome both under the late Etruscan kings and in the early Republic.’ How far do you agree? You must refer to at least two eras of Roman history. [20 marks + 5 SPaG]',
      note: 'STRICTLY >=2 eras: Late Regal Era (Priscus/Servius/Superbus assassinations, bodyguards, Lucretia) AND Early Republic (509–440 BC dual consuls, Collatinus exile, Publicola house/provocatio, Porsena/Cassius/Decemvirate fall). +5 SPaG.',
      model:
        '<p>Fear of unchecked one-man rule powerfully shaped events during both the late Etruscan monarchy and the early Republic. Under the late kings (616–509 BC), Livy portrays Tarquinius Superbus ruling with an armed personal bodyguard, bypassing the Senate, executing suspected patricians, and driving exhausted citizens onto royal building projects after murdering Servius Tullius—creating explosive resentment that erupted over Sextus Tarquinius’s crime against Lucretia in 509 BC. Once monarchy fell, that deep suspicion of kingship (<mark class="ocr-quote-green">regnum</mark>) became Rome’s defining constitutional reflex throughout the early Republic (509–440 BC): Romans replaced a lifelong king with two annually elected consuls holding equal mutual vetoes, forced co-consul Collatinus into exile merely for bearing the Tarquin name, made Valerius Publicola demolish his hilltop home and pass the <mark class="ocr-quote-green">provocatio</mark> appeal law, executed Spurius Cassius for alleged royal ambition, and later overthrew the tyrannical Second Decemvirate under Appius Claudius in 449 BC.</p><p>Nevertheless, external survival and economic class struggle proved just as powerful as fear of tyranny across both eras. Under the late Etruscan kings, military strength, trade, and civic engineering—building the Cloaca Maxima, paving the Forum, reforming the hoplite army through Servius’s census, and forging treaties with Gabii and Latins—shaped Rome’s rise far more positively than fear alone. Similarly, in the early Republic, repeated wars against Lars Porsena, exiled Tarquins at Lake Regillus (c. 496 BC), Aequi, and Volsci forged intense Roman discipline, while crushing <mark class="ocr-quote-green">nexum</mark> debt-bondage and land shortages—not royal tyranny—drove plebeians into the First Secession of 494 BC and the campaign for written laws in the Twelve Tables.</p><p>Overall, fear of tyranny defined Rome’s constitutional safeguards—dual consuls, annual terms, <mark class="ocr-quote-green">provocatio</mark>, and hatred of kings—across both eras, yet economic hardship and foreign warfare were equally vital drivers, so I agree in part.</p>',
    },
  },

  {
    baseId: 'ocr_foundations_of_rome_mock_3',
    paperId: 'ocr_foundations_of_rome_mock_3_paper',
    msId: 'ocr_foundations_of_rome_mock_3_markscheme',
    paperLabel: 'Mock Paper 3',
    title: 'OCR J198/02 Sec A Mock Paper 3: Early Republic Wars & Conflict of the Orders (509–440 BC)',
    q1: {
      parts: [
        { letter: 'a', stem: 'Name the Etruscan king of Clusium who attacked Rome soon after 509 BC in support of the exiled Tarquins.', marks: 1 },
        { letter: 'b', stem: 'State two grievances that drove plebeians into the First Secession to the Sacred Mount in 494 BC.', marks: 2 },
        { letter: 'c', stem: 'Name the formal citizen right to appeal to the Roman people against a magistrate’s summary punishment.', marks: 1 },
      ],
      note: '1m per verified fact (Lars Porsena; nexum debt slavery/loss of land while serving in army, patrician monopoly over consulships/unwritten laws, brutal creditor flogging; provocatio).',
      model: '<p>(a) Lars Porsena. [1]</p><p>(b) Crushing nexum debt-bondage forcing indebted soldiers into chains [1], and political exclusion under patrician consuls and unwritten law [1].</p><p>(c) Provocatio. [1]</p>',
    },
    q2: {
      stem: 'Outline the main events of Rome’s military struggles against neighbouring peoples between 509 and 493 BC.',
      note: 'Cover Battle of Silva Arsia (509 BC, Brutus vs Arruns), Lars Porsena’s siege (Horatius Cocles / Scaevola / Cloelia vs likely temporary surrender), Battle of Lake Regillus (c. 496 BC) & Foedus Cassianum (493 BC).',
      model:
        '<p>Immediately after 509 BC, exiled Tarquinius Superbus rallied Etruscan Tarquinii and Veii to fight Brutus’s Romans at the Battle of Silva Arsia, where Brutus died in single combat yet Rome held the field. Soon afterwards King Lars Porsena of Clusium marched on Rome; although Livy celebrates heroes like Horatius Cocles holding the Sublician Bridge and Mucius Scaevola, Tacitus and Pliny hint Rome may briefly have surrendered arms to Porsena before his retreat after Aricia. Finally, around 496 BC Dictator Postumius defeated Superbus and the Latin League at Lake Regillus—legendarily aided by Castor and Pollux—leading directly to the defensive Foedus Cassianum alliance of 493 BC.</p>',
    },
    passageA: {
      title: 'Passage A: Livy, History of Rome 2.32 (Menenius Agrippa on the Sacred Mount, 494 BC)',
      provenance: 'Roman historian Livy recounts how patrician envoy Menenius Agrippa persuaded angry plebeian soldiers to end the First Secession (plain-English rendering).',
      text: 'In 494 BC the plebeians abandoned Rome and marched out to the Sacred Mount beyond the Anio river, building a fortified camp without any leader, waiting quietly and taking nothing except food. Great panic seized the city, while the Senate feared foreign enemies might attack an empty Rome. At last they sent Menenius Agrippa, an eloquent man dear to the plebeians, who told a simple fable: once all the body’s limbs grew angry with the lazy belly that sat receiving every morsel, and conspired to starve it—until arms, legs, and teeth grew weak together and realised the belly nourished every limb in turn. Comparing senatorial care to the stomach, he moved the crowd towards negotiation.',
    },
    q3: {
      stem: 'Using Passage A and your own knowledge, explain how far the First Secession of 494 BC succeeded in protecting plebeian citizens.',
      note: 'AO1:5 + AO3:5 Limb 1 only (zero provenance evaluation). Test non-violent strike leverage + creation of Tribunes vs unchanged debt-law & patrician monopoly.',
      model:
        '<p>Passage A shows the First Secession gave plebeians remarkable bargaining power: by retreating peacefully to the <mark class="ocr-quote-green">“Sacred Mount beyond the Anio river”</mark> and sparking <mark class="ocr-quote-green">“great panic”</mark> inside an undefended city, ordinary citizen-soldiers forced proud patricians to negotiate via <mark class="ocr-quote-green">“Menenius Agrippa”</mark>. Own knowledge confirms this yielded a decisive constitutional shield: patricians agreed to recognise <mark class="ocr-quote-green">sacrosanct</mark> Tribunes of the Plebs, whom citizens could not harm and who held <mark class="ocr-quote-green">auxilium</mark> power to rescue plebeians and veto arbitrary magistrates.</p><p>However, Passage A’s conciliatory fable—claiming <mark class="ocr-quote-green">“the belly nourished every limb”</mark>—hints how skilfully senators limited reform to protect elite power. The 494 BC settlement did not abolish <mark class="ocr-quote-green">nexum</mark> debt-bondage, did not distribute public farmland (<mark class="ocr-quote-green">ager publicus</mark>), and kept consulships and priesthoods strictly patrician—forcing plebeians into decades of later clashes under Volero Publilius (471 BC) and a Second Secession (449 BC). Therefore, 494 BC successfully created vital defensive tribunes without yet solving deeper economic inequality.</p>',
    },
    q4: {
      stem: 'Using Passage A and your own knowledge, explain how patrician-plebeian relations changed between 494 BC and the 440s BC.',
      note: 'AO1:5 + AO2:5 + AO3:5 Limb 1. Track shift from 494 BC compromise -> Volero Publilius 471 BC -> Decemvirate & Twelve Tables 451–449 BC -> Second Secession & 440s reforms (Valerio-Horatian Laws, Lex Canuleia, Military Tribunes).',
      model:
        '<p>Between 494 BC and 440 BC, plebeians moved steadily from defensive survival to formal legal and political parity, though bitter tensions kept breaking out. Passage A illustrates the opening breakthrough of 494 BC when senatorial <mark class="ocr-quote-green">“panic”</mark> led Menenius Agrippa to win reconciliation by founding Tribunes of the Plebs. When patricians used client votes inside old assemblies to control tribunician elections and hardliners like Appius Claudius resisted debt relief, plebeians escalated: in 471 BC Volero Publilius passed the <mark class="ocr-quote-green">Lex Publilia</mark>, shifting tribune elections into the plebeian-only <mark class="ocr-quote-green">Concilium Plebis</mark>.</p><p>Crucial institutional transformation arrived during 451–449 BC. Pressure from tribune Terentilius Harsa led to suspending consuls for two Decemvirates who engraved the Twelve Tables in the Forum, limiting secret patrician interpretation of unwritten law—yet Appius Claudius’s tyrannical Second Decemvirate, refusal to resign, and seizure of Verginia provoked the 449 BC Second Secession onto the Aventine.</p><p>As a result, relations settled onto firmer constitutional foundations in the 440s: the Valerio-Horatian Laws (449 BC) re-affirmed <mark class="ocr-quote-green">provocatio</mark>, tribune sacrosanctity, and plebiscite authority, while the <mark class="ocr-quote-green">Lex Canuleia</mark> (445 BC) legalised patrician-plebeian intermarriage and consular tribunes opened supreme command to wider talent.</p>',
    },
    q5: {
      stem: '‘Political rights for ordinary citizens advanced faster through plebeian protest in the early Republic than through reforms under Rome’s kings.’ How far do you agree? You must refer to at least two eras of Roman history. [20 marks + 5 SPaG]',
      note: 'STRICTLY >=2 eras: Regal Rome (Romulus’s asylum/assemblies, Servius Tullius’s census/tribes vs elite voting weight & Superbus tyranny) AND Early Republic (509 BC provocatio, 494 BC Tribunes, 471 BC Lex Publilia, 451–440s Twelve Tables & Lex Canuleia). +5 SPaG.',
      model:
        '<p>Plebeian collective protest during the early Republic (509–440 BC) clearly delivered concrete, enforceable legal and political safeguards far faster than royal patronage had under the kings. Because Rome relied heavily on plebeian soldiers to hold back Volsci, Aequi, and Sabines, withdrawing labour onto the Sacred Mount in 494 BC forced patricians to recognise sacrosanct Tribunes of the Plebs wielding direct rescue and veto powers. Volero Publilius’s 471 BC law secured independent plebeian elections inside the <mark class="ocr-quote-green">Concilium Plebis</mark>, while the 449 BC Second Secession toppled Appius Claudius’s Decemvirate, confirmed the written Twelve Tables in public bronze, restored <mark class="ocr-quote-green">provocatio</mark> through the Valerio-Horatian Laws, and opened intermarriage through the 445 BC <mark class="ocr-quote-green">Lex Canuleia</mark>—all achieved within fifty years.</p><p>By contrast, reforms under the Regal period (753–509 BC) granted status slowly and largely to preserve royal control. Although Servius Tullius (578–535 BC) brought non-noble citizens into the <mark class="ocr-quote-green">Comitia Centuriata</mark> and four urban tribes, Dionysius notes that the richest cavalry and First Class centuries voted first and outvoted poorer Romans entirely, while Ancus Marcius and Tarquinius Superbus used citizens primarily as dependent subjects and builders without written legal protection against royal <mark class="ocr-quote-green">imperium</mark>.</p><p>Still, Regal assemblies laid indispensable groundwork: without Servius’s <mark class="ocr-quote-green">Comitia Centuriata</mark> and citizen army solidarity, plebeians would have lacked the shared identity to strike in 494 BC, and early Republican debt bondage (<mark class="ocr-quote-green">nexum</mark>) kept poor farmers economically vulnerable even after 440 BC. Overall, I largely agree with the statement: royal structures built citizen armies slowly, yet organised plebeian protest won real legal equality far more rapidly.</p>',
    },
  },
];

module.exports = { OCR_PERIOD_META, PERSIA_MOCKS, ROME_MOCKS };
