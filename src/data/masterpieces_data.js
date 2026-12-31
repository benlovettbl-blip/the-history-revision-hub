/**
 * Masterpiece of the Week: Curriculum & Art Archival Registry
 * High-resolution visual primary sources, artist ateliers, detective riddles,
 * and 3-stage classroom starter prompts calibrated for KS3 & GCSE history.
 */

export const MASTERPIECES_DATA = [
  {
    id: 'brueghel_village_lawyer',
    weekTitle: 'Masterpiece of the Week',
    title: "The Village Lawyer (The Tax Collector's Office)",
    artist: 'Pieter Brueghel the Younger',
    artistDates: '1564–1638',
    date: 'c. 1618–1620',
    medium: 'Oil on oak panel',
    location: 'Museum of Fine Arts, Ghent / Royal Museums of Fine Arts of Belgium',
    dimensions: '75 cm × 122 cm',
    image: '/images/masterpieces/brueghel_village_lawyer.jpg',
    artistPortrait: '/images/masterpieces/brueghel_portrait.jpg',
    artistPortraitCaption:
      'Pieter Brueghel the Younger, etching by Sir Anthony van Dyck (c. 1630s)',
    curatorBadge: 'Flemish Golden Age · Satirical Genre Painting',
    curatorHook:
      'A biting, satirical window into the chaotic bureaucratic office of a 17th-century village advocate. Anxious, illiterate peasants queue to settle land disputes and tax levies, clutching humble farm gifts of poultry and eggs in a desperate bid to appease the legal profession.',
    thematicLinks: [
      'Early Modern Society & Feudal Obligations',
      'Literacy, Bureaucracy & Royal Taxation',
      'Peasant Life vs Legal Elite in the Low Countries',
    ],
    artistBio: {
      headline: 'The Master of Flemish Peasant Satire',
      summary:
        'Eldest son of the Flemish Renaissance titan Pieter Bruegel the Elder. Nicknamed "Hell Brueghel" for his fantastical infernal motifs, Pieter the Younger built an acclaimed Antwerp atelier renowned for meticulous depictions of village folklore, bureaucratic greed, and everyday peasant struggle.',
      fastFacts: [
        'Inherited and popularised his father’s distinctive humanistic visual style across 17th-century Europe.',
        'Painted dozens of versions of *The Village Lawyer* due to soaring demand from wealthy urban merchants who relished mocking rural litigation.',
        'Immortalised in Sir Anthony van Dyck’s legendary *Iconography* portrait series celebrating the leading artists of the Low Countries.',
      ],
    },
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Forensic Look',
        badge: 'Silent Observation',
        color: '#f59e0b',
        icon: 'fa-magnifying-glass',
        question:
          'Scan the entire room from rafters to floorboards. Count how many canvas bags hang from the ceiling. What items are the peasants clutching in their hands and baskets, and what do their facial expressions and postures reveal?',
        teacherHint:
          'Direct pupils to notice the contrast between the well-dressed lawyer with his fur-trimmed coat and the stooped, ragged peasants.',
      },
      {
        step: 2,
        timeRange: '02:00 – 00:30',
        phaseName: 'Turn & Talk',
        badge: 'Paired Discussion',
        color: '#8b5cf6',
        icon: 'fa-comments',
        question:
          'Turn to your partner: Why is the lawyer’s desk buried in untidy mountains of parchment, open envelopes, and inkpots? What message is Brueghel sending about the efficiency and honesty of the legal system?',
        teacherHint:
          'Encourage pupils to connect the chaotic paperwork to the peasant pointing his finger at a legal clause.',
      },
      {
        step: 3,
        timeRange: '00:30 – 00:00',
        phaseName: 'Final Verdict',
        badge: 'Classroom Consensus',
        color: '#ef4444',
        icon: 'fa-gavel',
        question:
          'Discussion Prompt: Was Brueghel primarily condemning the corrupt greed of the legal profession, or was he mocking the ignorance and superstition of rural peasants who believed gifts of poultry could purchase justice?',
        teacherHint:
          'Take a fast show of hands before revealing that both interpretations reflect the 17th-century Dutch urban mindset.',
      },
    ],
    detectiveRiddle: {
      title: 'The Curator’s Detective Challenge',
      riddle:
        'Spot the "Tribute of the Capon": Why is the central peasant clutching a dead rooster, and what do the bundles of cloth bags hanging from the ceiling rafters signify?',
      reveal:
        'In Early Modern Europe, peasants routinely paid "gifts in kind" (such as capons, partridges, or eggs) to lubricate negotiations with village scribes and magistrates. The tied canvas pouches hanging from the ceiling are *sacquets de procès*—the official sacks storing legal dossiers. When lawsuits dragged on for generations without verdict, Dutch folk said the case was *"in de zak gestoken"* (hung in the bag)—the origin of the modern idiom for shelving a problem!',
    },
  },
  {
    id: 'holbein_ambassadors',
    weekTitle: 'Masterpiece Archive · Week 2',
    title: 'The Ambassadors (Jean de Dinteville and Georges de Selve)',
    artist: 'Hans Holbein the Younger',
    artistDates: '1497–1543',
    date: '1533',
    medium: 'Oil on oak panel',
    location: 'National Gallery, London',
    dimensions: '207 cm × 209.5 cm',
    image: '/images/masterpieces/holbein_ambassadors.jpg',
    artistPortrait: '/images/masterpieces/holbein_portrait.jpg',
    artistPortraitCaption: 'Hans Holbein the Younger, Self-Portrait (c. 1542–43), Uffizi',
    curatorBadge: 'Northern Renaissance · Court of Henry VIII',
    curatorHook:
      'A tour-de-force portrait of two French diplomats sent to Tudor London during Henry VIII’s rupture with Rome. Behind their opulent silks lies a dense visual riddle of Renaissance science, religious discord, and human mortality.',
    thematicLinks: [
      'The English Reformation & Henry VIII',
      'Renaissance Humanism & Scientific Revolution',
      'Vanitas, Anamorphic Art & Mortality',
    ],
    artistBio: {
      headline: 'The King’s Painter and Master of Optical Realism',
      summary:
        'Born in Augsburg and trained in Basel, Holbein rose to become Court Painter to King Henry VIII. His portraits defined the visual identity of the Tudor era with photographic precision and hidden symbolic allegories.',
      fastFacts: [
        'Friend of Erasmus and Sir Thomas More, who introduced him to the English royal court.',
        'Pioneered revolutionary anamorphic projection techniques in Renaissance painting.',
        'Died in London during the devastating plague outbreak of 1543.',
      ],
    },
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Forensic Look',
        badge: 'Silent Observation',
        color: '#f59e0b',
        icon: 'fa-magnifying-glass',
        question:
          'Inspect the upper and lower shelves between the two men. Name three mathematical, musical, or scientific instruments you can see, and examine the strange grey shape hovering across the mosaic floor.',
        teacherHint:
          'Encourage pupils to look for the celestial globe, sundial, lute, and hymn book.',
      },
      {
        step: 2,
        timeRange: '02:00 – 00:30',
        phaseName: 'Turn & Talk',
        badge: 'Paired Discussion',
        color: '#8b5cf6',
        icon: 'fa-comments',
        question:
          'Turn to your partner: Look closely at the lute strings on the lower shelf. One string is broken! Why did Holbein include a snapped lute string in a painting of European diplomats in 1533?',
        teacherHint:
          'Hint that 1533 was the year Henry VIII married Anne Boleyn and broke from the Catholic Church.',
      },
      {
        step: 3,
        timeRange: '00:30 – 00:00',
        phaseName: 'Final Verdict',
        badge: 'Classroom Consensus',
        color: '#ef4444',
        icon: 'fa-gavel',
        question:
          'Discussion Prompt: Is the hidden skull on the floor a pessimistic warning that all earthly knowledge is futile (*Memento Mori*), or a celebration of human ingenuity that can unlock hidden secrets through perspective?',
        teacherHint:
          'Demonstrate how viewing the skull from the far right edge resolves the distortion.',
      },
    ],
    detectiveRiddle: {
      title: 'The Curator’s Detective Challenge',
      riddle:
        'Can you find the hidden crucifix half-concealed behind the luxurious green damask curtain in the top-left corner?',
      reveal:
        'Tucked discreetly behind the top-left fold of the curtain is a small silver crucifix. Holbein positioned Christ half-hidden to symbolise the religious crisis dividing 16th-century Christendom, reminding viewers that despite diplomatic grandeur and intellectual mastery, divine judgement ultimately transcends earthly politics.',
    },
  },
  {
    id: 'david_death_of_marat',
    weekTitle: 'Masterpiece Archive · Week 3',
    title: 'The Death of Marat',
    artist: 'Jacques-Louis David',
    artistDates: '1748–1825',
    date: '1793',
    medium: 'Oil on canvas',
    location: 'Royal Museums of Fine Arts of Belgium, Brussels',
    dimensions: '165 cm × 128 cm',
    image: '/images/masterpieces/david_death_of_marat.jpg',
    artistPortrait: '/images/masterpieces/david_portrait.jpg',
    artistPortraitCaption: 'Jacques-Louis David, Self-Portrait (1794), Louvre',
    curatorBadge: 'Neoclassicism · The French Revolution & Reign of Terror',
    curatorHook:
      'The ultimate political martyr portrait of the French Revolution. Radical Jacobin journalist Jean-Paul Marat lies murdered in his medicinal bath, immortalised by David as a secular saint of the Revolution.',
    thematicLinks: [
      'The French Revolution & Jacobin Radicalism',
      'Political Propaganda & Visual Martyrdom',
      'Neoclassical Composition vs Historical Reality',
    ],
    artistBio: {
      headline: 'The Artistic Dictator of the Revolution',
      summary:
        'Leader of the French Neoclassical movement, close friend of Robespierre, and director of Revolutionary pageantry. David later became Court Painter to Napoleon Bonaparte.',
      fastFacts: [
        'Voted for the execution of King Louis XVI as a deputy in the National Convention.',
        'Composed *The Death of Marat* within months of the assassination to rally public fury against moderate Girondins.',
        'Imprisoned after the fall of Robespierre, before resurrecting his career under Napoleon.',
      ],
    },
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Forensic Look',
        badge: 'Silent Observation',
        color: '#f59e0b',
        icon: 'fa-magnifying-glass',
        question:
          'Observe the composition: What objects surround Marat in the bath? Look at the weapon on the floor, the quill in his hand, and the letter he is holding.',
        teacherHint:
          'Point out the petition in Marat’s left hand written by his assassin, Charlotte Corday.',
      },
      {
        step: 2,
        timeRange: '02:00 – 00:30',
        phaseName: 'Turn & Talk',
        badge: 'Paired Discussion',
        color: '#8b5cf6',
        icon: 'fa-comments',
        question:
          'Turn to your partner: Compare the posture of Marat’s limp arm and wound to classical depictions of the dead Christ (*The Pietà*). Why did David deliberately echo sacred religious art in a secular, anti-clerical revolution?',
        teacherHint:
          'Guide pupils to discuss how the Jacobins attempted to replace Christian religion with Revolutionary martyrdom.',
      },
      {
        step: 3,
        timeRange: '00:30 – 00:00',
        phaseName: 'Final Verdict',
        badge: 'Classroom Consensus',
        color: '#ef4444',
        icon: 'fa-gavel',
        question:
          'Discussion Prompt: Was David’s painting an authentic documentary record of a political crime, or a masterclass in calculated visual propaganda that concealed Marat’s virulent calls for mass executions?',
        teacherHint:
          'Note that David omitted Marat’s severe skin disease disfigurements to make him appear serene and noble.',
      },
    ],
    detectiveRiddle: {
      title: 'The Curator’s Detective Challenge',
      riddle:
        'Read the French writing on the wooden crate: What did David inscribe, and why did he transform a simple packing box into an ancient Roman tombstone?',
      reveal:
        'David inscribed "À MARAT, DAVID / L\'AN DEUX" ("To Marat, from David / Year Two"). The crate stands in for an austere Roman stele or tombstone, dedicating the work personally from the artist to his slain friend, and dating it to Year II of the French Revolutionary Republic calendar.',
    },
  },
  {
    id: 'delacroix_liberty_leading_people',
    weekTitle: 'Masterpiece Archive · Week 4',
    title: 'Liberty Leading the People (28 July 1830)',
    artist: 'Eugène Delacroix',
    artistDates: '1798–1863',
    date: '1830',
    medium: 'Oil on canvas',
    location: 'Musée du Louvre, Paris',
    dimensions: '260 cm × 325 cm',
    image: '/images/masterpieces/delacroix_liberty.jpg',
    artistPortrait: '/images/masterpieces/delacroix_portrait.jpg',
    artistPortraitCaption: 'Eugène Delacroix, photograph by Félix Nadar (1858)',
    curatorBadge: 'French Romanticism · The July Revolution of 1830',
    curatorHook:
      'The defining visual anthem of popular revolution. Commemorating the "Three Glorious Days" (*Les Trois Glorieuses*) that toppled Bourbon King Charles X, Delacroix unites all social classes—from the top-hatted bourgeois to the Parisian street urchin—surging over barricades behind the allegorical embodiment of Liberty.',
    thematicLinks: [
      'The July Revolution of 1830 & Bourbon Restoration',
      'Romantic Nationalism & Allegory (Marianne)',
      'Social Class Alliances in 19th-Century Europe',
    ],
    artistBio: {
      headline: 'The Titan of French Romanticism',
      summary:
        'Regarded as the leader of the French Romantic school of painting. Delacroix rejected Neoclassical rigidity in favour of expressive, dramatic brushwork and emotive colour palettes that influenced the Impressionists.',
      fastFacts: [
        'Wrote to his brother in October 1830: "I have undertaken a modern subject, a barricade... if I haven\'t fought for my country at least I\'ll paint for her."',
        'The young boy waving pistols on the right directly inspired Victor Hugo’s character Gavroche in *Les Misérables*.',
        'Purchased by the French state for 3,000 francs in 1831, but hidden away from the public for decades because its revolutionary imagery was deemed too incendiary.',
      ],
    },
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Forensic Look',
        badge: 'Silent Observation',
        color: '#f59e0b',
        icon: 'fa-magnifying-glass',
        question:
          'Scan the figures advancing across the cobblestone barricade. What different weapons are they carrying? What do the distinctive hats (top hat, beret, Phrygian cap, cocked hat) tell you about the social backgrounds of the fighters?',
        teacherHint:
          'Guide pupils to spot the contrast between the bourgeois student in a black frock coat and top hat and the manual worker in an open shirt with a sabre.',
      },
      {
        step: 2,
        timeRange: '02:00 – 00:30',
        phaseName: 'Turn & Talk',
        badge: 'Paired Discussion',
        color: '#8b5cf6',
        icon: 'fa-comments',
        question:
          'Turn to your partner: Look closely at the female figure leading the charge. Is she meant to be a real Parisian woman, or an allegorical symbol? Why did Delacroix paint her barefoot with a classical Phrygian cap and the French tricolour flag?',
        teacherHint:
          'Help pupils identify the Phrygian cap as the ancient Roman symbol of freed slaves, revived during the 1789 Revolution as the symbol of liberty.',
      },
      {
        step: 3,
        timeRange: '00:30 – 00:00',
        phaseName: 'Final Verdict',
        badge: 'Classroom Consensus',
        color: '#ef4444',
        icon: 'fa-gavel',
        question:
          'Discussion Prompt: Does Delacroix’s masterpiece celebrate the triumph of popular democratic revolution, or does the foreground of stripped corpses and dead soldiers serve as a solemn warning about the bloody human cost of violent rebellion?',
        teacherHint:
          'Point to the fallen royal guard and the civilian in nightclothes in the lower left to prompt balanced reflection.',
      },
    ],
    detectiveRiddle: {
      title: 'The Curator’s Detective Challenge',
      riddle:
        'Peer through the battle smoke on the far-right horizon: What famous Parisian landmark can you identify, and what tiny defiant patriotic detail did Delacroix paint on its rooftop?',
      reveal:
        'Through the swirling grey gunpowder smoke in the far-right distance stand the twin towers of Notre-Dame Cathedral. Perched atop the southern tower is a tiny speck of red, white, and blue—a French tricolour flag raised by Parisian insurgents on 28 July 1830 to signal their capture of the city center!',
    },
  },
  {
    id: 'van_eyck_arnolfini',
    weekTitle: 'Masterpiece Archive · Week 5',
    title: 'The Arnolfini Portrait (Giovanni Arnolfini and his Wife)',
    artist: 'Jan van Eyck',
    artistDates: 'c. 1390–1441',
    date: '1434',
    medium: 'Oil on oak panel',
    location: 'National Gallery, London',
    dimensions: '82.2 cm × 60 cm',
    image: '/images/masterpieces/van_eyck_arnolfini.jpg',
    artistPortrait: '/images/masterpieces/van_eyck_portrait.jpg',
    artistPortraitCaption:
      'Jan van Eyck, Portrait of a Man (Self-Portrait?), 1433, National Gallery, London',
    curatorBadge: 'Early Netherlandish Renaissance · Merchant Capitalism in Bruges',
    curatorHook:
      'One of the most complex, debated, and optically breathtaking paintings in Western art history. Rich Italian merchant Giovanni di Nicolao Arnolfini and his wife stand in their lavish Flemish bedchamber, surrounded by exquisite symbols of merchant wealth, marital fidelity, and Christian devotion.',
    thematicLinks: [
      'The Northern Renaissance & Flemish Artistry',
      'Merchant Capitalism & International Trade in 15th-Century Bruges',
      'Optics, Mirrors & Social Rituals in Early Modern Europe',
    ],
    artistBio: {
      headline: 'The Master of Northern Renaissance Optical Realism',
      summary:
        'Court painter to Philip the Good, Duke of Burgundy. Van Eyck perfected the technique of oil painting with luminous glazes, capturing optical reflections, textures, and microscopic details with unprecedented precision.',
      fastFacts: [
        'Celebrated as the "Father of Oil Painting" by 16th-century Italian biographer Giorgio Vasari.',
        'Famously inscribed his motto "*Als Ich Can*" ("As I can / As best I can") on his frames.',
        'Served as a confidential diplomat for Duke Philip the Good on secret missions across Portugal and Spain.',
      ],
    },
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Forensic Look',
        badge: 'Silent Observation',
        color: '#f59e0b',
        icon: 'fa-magnifying-glass',
        question:
          'Inspect the lavish room from ceiling chandelier to wooden floorboards. What luxury items can you spot (look at the chandelier, the fruit on the sill, the amber prayer beads, and the carpet)? What animals or footwear are on the floor?',
        teacherHint:
          'Prompt pupils to notice the single lit candle in the chandelier and the small Brussels Griffon dog at their feet.',
      },
      {
        step: 2,
        timeRange: '02:00 – 00:30',
        phaseName: 'Turn & Talk',
        badge: 'Paired Discussion',
        color: '#8b5cf6',
        icon: 'fa-comments',
        question:
          'Turn to your partner: Notice the discarded wooden clogs (*pattens*) on the left. In the 15th century, removing one’s shoes was an echo of Moses standing on holy ground (Exodus 3:5). What does this suggest about the sanctified nature of this domestic ceremony?',
        teacherHint:
          'Encourage students to consider whether the bedroom was viewed as a sacred space for solemn family oaths.',
      },
      {
        step: 3,
        timeRange: '00:30 – 00:00',
        phaseName: 'Final Verdict',
        badge: 'Classroom Consensus',
        color: '#ef4444',
        icon: 'fa-gavel',
        question:
          'Discussion Prompt: Was this portrait primarily commissioned as a formal legal certificate of marriage, or was it an ostentatious display of merchant status designed to flaunt astronomical wealth to Bruges trading peers?',
        teacherHint:
          'Discuss how the voluminous dyed green cloth, imported fur trimmings, and exotic oranges served as conspicuous consumption.',
      },
    ],
    detectiveRiddle: {
      title: 'The Curator’s Detective Challenge',
      riddle:
        'Look at the circular convex mirror on the back wall: What is reflected inside the tiny glass, and what famous Latin flourish did Van Eyck write directly above it?',
      reveal:
        'Inside the convex mirror’s distorted reflection, two figures stand in the open doorway—one of whom is widely believed to be Jan van Eyck himself! Flamboyantly inscribed above the mirror in elaborate gothic calligraphy is: "Johannes de eyck fuit hic 1434" ("Jan van Eyck was here 1434"), serving not merely as an artist’s signature, but as an official legal witness statement verifying the sacred ceremony!',
    },
  },
  {
    id: 'wright_air_pump',
    weekTitle: 'Masterpiece Archive · Week 6',
    title: 'An Experiment on a Bird in the Air Pump',
    artist: 'Joseph Wright of Derby',
    artistDates: '1734–1797',
    date: '1768',
    medium: 'Oil on canvas',
    location: 'National Gallery, London',
    dimensions: '183 cm × 244 cm',
    image: '/images/masterpieces/wright_air_pump.jpg',
    artistPortrait: '/images/masterpieces/wright_portrait.jpg',
    artistPortraitCaption:
      'Joseph Wright of Derby, Self-Portrait (c. 1765–1768), Derby Museum and Art Gallery',
    curatorBadge: 'The Enlightenment · The Lunar Society & Scientific Revolution',
    curatorHook:
      'A dramatic nocturnal masterpiece of the Age of Enlightenment. An itinerant natural philosopher demonstrates the creation of a vacuum by pumping air out of a glass receiver containing a live white cockatoo, surrounded by an intimate circle of observers whose reactions span cold scientific detachment, youthful wonder, and agonising grief.',
    thematicLinks: [
      'The Scientific Revolution & Enlightenment in Britain',
      'The Lunar Society of Birmingham & Industrial Pioneers',
      'Morality, Empiricism & the Boundaries of Science',
    ],
    artistBio: {
      headline: 'The Painter of Light and the Industrial Enlightenment',
      summary:
        'Born in Derby, Joseph Wright was the first major British painter to capture the spirit of the Industrial Revolution and scientific enquiry. He achieved international renown for his dramatic chiaroscuro "candlelight" scenes that elevated scientific experiments to the grandeur of historical painting.',
      fastFacts: [
        'Close associate of Lunar Society luminaries including Erasmus Darwin, Josiah Wedgwood, and Matthew Boulton.',
        'Refused full membership in the Royal Academy due to a bitter dispute over hanging arrangements in the gallery.',
        'Pioneered the representation of laboratory mechanics, reverberatory furnaces, and astronomical orreries in fine art.',
      ],
    },
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Forensic Look',
        badge: 'Silent Observation',
        color: '#f59e0b',
        icon: 'fa-magnifying-glass',
        question:
          'Scan the faces encircling the central glass flask. How many distinct emotional reactions can you identify—look at the two young girls, the father comforting them, the young lovers on the left, and the philosopher staring out at you.',
        teacherHint:
          'Highlight the contrast between the weeping girl covering her eyes and the boy on the right operating the pulley cage.',
      },
      {
        step: 2,
        timeRange: '02:00 – 00:30',
        phaseName: 'Turn & Talk',
        badge: 'Paired Discussion',
        color: '#8b5cf6',
        icon: 'fa-comments',
        question:
          'Turn to your partner: Notice the single source of light illuminating the entire scene—a candle concealed behind a large glass bowl containing a submerged specimen. Why did Wright illuminate a rational scientific experiment with dramatic religious chiaroscuro lighting?',
        teacherHint:
          'Encourage pupils to think about science replacing religion as the source of miraculous revelation in the 18th century.',
      },
      {
        step: 3,
        timeRange: '00:30 – 00:00',
        phaseName: 'Final Verdict',
        badge: 'Classroom Consensus',
        color: '#ef4444',
        icon: 'fa-gavel',
        question:
          'Discussion Prompt: Does the painting celebrate human reason conquering the laws of nature, or does it warn that cold scientific ambition threatens to extinguish human compassion and morality?',
        teacherHint:
          'Point to the philosopher holding the stopcock: he has the power of life and death over the suffocating bird.',
      },
    ],
    detectiveRiddle: {
      title: 'The Curator’s Detective Challenge',
      riddle:
        'Look at the window on the far right: What astronomical body is framed in the cloudy night sky, and why was it vital for the historical scientific circle known as the "Lunar Society"?',
      reveal:
        'Through the tall casement window shines a full moon. The leading scientific intellectuals and industrialists of the Midlands (such as Erasmus Darwin, Josiah Wedgwood, and Matthew Boulton) called themselves the "Lunar Society" because they met monthly on the night of the full moon—ensuring moonlight to light their hazardous horse-and-carriage journeys home before streetlamps existed!',
    },
  },
  {
    id: 'goya_third_of_may',
    weekTitle: 'Masterpiece Archive · Week 7',
    title: 'The Third of May 1808 (The Executions)',
    artist: 'Francisco Goya',
    artistDates: '1746–1828',
    date: '1814',
    medium: 'Oil on canvas',
    location: 'Museo del Prado, Madrid',
    dimensions: '268 cm × 347 cm',
    image: '/images/masterpieces/goya_third_of_may.jpg',
    artistPortrait: '/images/masterpieces/goya_portrait.jpg',
    artistPortraitCaption:
      'Vicente López Portaña, Portrait of Francisco de Goya (1826), Museo del Prado',
    curatorBadge: 'Romanticism · The Peninsular War & Anti-War Art',
    curatorHook:
      'Regarded by Kenneth Clark as the first truly modern painting. Goya commemorates the brutal dawn executions of Spanish freedom fighters by Napoleon’s imperial firing squads on the hill of Príncipe Pío, transforming a local guerrilla uprising into an eternal cry against military tyranny and dehumanised violence.',
    thematicLinks: [
      'The Napoleonic Wars & Peninsular Campaign (1808–1814)',
      'Total War, Nationalism & Guerrilla Warfare',
      'The Birth of Modern Anti-War Protest Art',
    ],
    artistBio: {
      headline: 'The Court Painter who Exposed the Nightmares of Reason',
      summary:
        'Spain’s greatest master of the late 18th and early 19th centuries. Court painter to four successive Spanish monarchs, Goya survived political turmoil, severe illness that left him profoundly deaf, and the horrors of the French invasion, channeling his traumatic experiences into unflinching masterpieces.',
      fastFacts: [
        'Created the devastating series of 82 etchings *The Disasters of War* documenting French atrocities and famine.',
        'Broke decisively with classical heroic depictions of war, stripping conflict of romantic glory and divine intervention.',
        'His composition directly inspired Édouard Manet’s *The Execution of Emperor Maximilian* and Pablo Picasso’s *Guernica*.',
      ],
    },
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Forensic Look',
        badge: 'Silent Observation',
        color: '#f59e0b',
        icon: 'fa-magnifying-glass',
        question:
          'Compare the two sides of the painting: Look at the firing squad on the right and the condemned Spanish patriots on the left. What do you notice about the faces, postures, and uniforms of the French soldiers compared to the Spanish victims?',
        teacherHint:
          'Guide pupils to notice that not a single French soldier’s face is visible—they form a faceless mechanical killing machine.',
      },
      {
        step: 2,
        timeRange: '02:00 – 00:30',
        phaseName: 'Turn & Talk',
        badge: 'Paired Discussion',
        color: '#8b5cf6',
        icon: 'fa-comments',
        question:
          'Turn to your partner: The central figure wears an immaculate white shirt and throws his arms wide. What religious posture does this evoke, and why did Goya give him a puncture mark (stigma) in the palm of his right hand?',
        teacherHint:
          'Encourage pupils to connect the outstretched arms to Christ’s crucifixion, framing the peasant as an innocent martyr for national liberty.',
      },
      {
        step: 3,
        timeRange: '00:30 – 00:00',
        phaseName: 'Final Verdict',
        badge: 'Classroom Consensus',
        color: '#ef4444',
        icon: 'fa-gavel',
        question:
          'Discussion Prompt: Was Goya’s painting commissioned to glorify the restored Spanish Bourbon monarchy as heroic national saviours, or is it a universal condemnation of the horrific barbarity inherent in all modern warfare?',
        teacherHint:
          'Note that the city of Madrid lies shrouded in dead black silence in the background, offering no rescue or redemption.',
      },
    ],
    detectiveRiddle: {
      title: 'The Curator’s Detective Challenge',
      riddle:
        'Look closely at the large box lantern sitting on the earth between the firing squad and the condemned: Who does its light deliberately illuminate, and who does it plunge into impenetrable darkness?',
      reveal:
        'The square yellow lantern is the sole artificial light source in the painting. Instead of illuminating the faces of the soldiers who brought it, its harsh geometric beam shines exclusively on the condemned martyrs and the pool of blood, while casting the faceless French troops in cold shadow—a visual metaphor showing that the Enlightenment ("The Age of Light") had produced mechanised slaughter!',
    },
  },
  {
    id: 'hogarth_gin_lane',
    weekTitle: 'Masterpiece Archive · Week 8',
    title: 'Gin Lane',
    artist: 'William Hogarth',
    artistDates: '1697–1764',
    date: '1751',
    medium: 'Etching and engraving on paper',
    location: 'British Museum, London',
    dimensions: '38.8 cm × 32.2 cm',
    image: '/images/masterpieces/hogarth_gin_lane.jpg',
    artistPortrait: '/images/masterpieces/hogarth_portrait.jpg',
    artistPortraitCaption:
      'William Hogarth, The Painter and his Pug (Self-Portrait, 1745), Tate Britain',
    curatorBadge: 'Georgian Satire · The London Gin Craze & Social Reform',
    curatorHook:
      'A devastating graphic indictment of the moral and physical degradation unleashed by the 18th-century "Gin Craze" in London’s parish of St Giles. Published alongside its companion print *Beer Street*, Hogarth’s searing composition lobbied Parliament directly for the landmark Gin Act of 1751.',
    thematicLinks: [
      'The London "Gin Craze" & Social Crisis (1720–1751)',
      'Urban Poverty, Public Health & Infant Mortality',
      'The Gin Act of 1751 & Early British Social Legislation',
    ],
    artistBio: {
      headline: 'The Grandfather of Satirical Cartoon and Social Realism',
      summary:
        'London-born pictorial satirist, engraver, and editorial cartoonist. Hogarth pioneered sequential moral narratives (*Modern Moral Subjects*) that skewered the pretensions of the aristocracy and exposed the grim realities of metropolitan crime and addiction.',
      fastFacts: [
        'Campaigned successfully for the Engraver’s Copyright Act 1735 ("Hogarth’s Act") to protect artists from copyright theft.',
        'Governor and benefactor of Thomas Coram’s Foundling Hospital for abandoned children in Bloomsbury.',
        'Priced prints like *Gin Lane* at just one shilling to ensure they circulated widely among the urban working classes.',
      ],
    },
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Forensic Look',
        badge: 'Silent Observation',
        color: '#f59e0b',
        icon: 'fa-magnifying-glass',
        question:
          'Scan the chaotic street scene: Identify the three flourishing businesses still operating profitably while the surrounding tenement buildings crumble into ruins. What trades are they in?',
        teacherHint:
          'Direct pupils to S. Gripe Pawnbroker on the left, Kilman Distiller on the right, and the undertaker’s coffin shop in the background.',
      },
      {
        step: 2,
        timeRange: '02:00 – 00:30',
        phaseName: 'Turn & Talk',
        badge: 'Paired Discussion',
        color: '#8b5cf6',
        icon: 'fa-comments',
        question:
          'Turn to your partner: Look at the mother in the central foreground taking snuff as her baby tumbles over the stair rail. What shocking real-life London news scandal was Hogarth referencing, and why did he choose a nursing mother as his central focal point?',
        teacherHint:
          'Mention the notorious 1734 case of Judith Dufour, who strangled her child to sell its clothes for gin money.',
      },
      {
        step: 3,
        timeRange: '00:30 – 00:00',
        phaseName: 'Final Verdict',
        badge: 'Classroom Consensus',
        color: '#ef4444',
        icon: 'fa-gavel',
        question:
          'Discussion Prompt: Was Hogarth’s primary purpose to blame and punish the moral depravity of the poor, or was he weaponising shocking visual propaganda to force Parliament to regulate ruthless commercial distillers?',
        teacherHint:
          'Remind pupils that Hogarth published this alongside *Beer Street* specifically to influence the debate on the Gin Act 1751.',
      },
    ],
    detectiveRiddle: {
      title: 'The Curator’s Detective Challenge',
      riddle:
        'Examine the church spire rising in the distant background: Which London church is depicted, and why did Hogarth deliberately top it with the statue of King George I standing far above the chaos?',
      reveal:
        'The distinctive stepped pyramidal tower is St George’s Church, Bloomsbury, designed by Nicholas Hawksmoor and consecrated in 1730. Perched at its peak is a classical statue of King George I in a Roman toga. Hogarth positioned the distant, indifferent monarch looking over the rooflines, oblivious to the desperate human carnage and collapse unfolding in the slums directly below his gaze!',
    },
  },
  {
    id: 'sargent_gassed',
    weekTitle: 'Masterpiece Archive · Week 9',
    title: 'Gassed',
    artist: 'John Singer Sargent',
    artistDates: '1856–1925',
    date: '1919',
    medium: 'Oil on canvas',
    location: 'Imperial War Museum, London',
    dimensions: '231 cm × 611 cm',
    image: '/images/masterpieces/sargent_gassed.jpg',
    artistPortrait: '/images/masterpieces/sargent_portrait.jpg',
    artistPortraitCaption: 'John Singer Sargent, Self-Portrait (1906), Uffizi Gallery, Florence',
    curatorBadge: 'First World War · Chemical Warfare & The Western Front',
    curatorHook:
      'A monumental six-metre epic commissioned by the British War Memorials Committee. Sargent depicts the harrowing aftermath of a German mustard gas bombardment on the Western Front in August 1918, capturing an endless frieze of blinded British soldiers led along a wooden duckboard towards an overwhelmed dressing station.',
    thematicLinks: [
      'The Western Front: Weapons, Tactics & Chemical Warfare',
      'The Hundred Days Offensive & British Field Medicine (1918)',
      'Commemoration, Trauma & the Myth of the "Great War"',
    ],
    artistBio: {
      headline: 'The Dazzling Society Portraitist who Bore Witness to the Trenches',
      summary:
        'Celebrated as the leading portrait painter of the Edwardian Golden Age. In the final months of the First World War, Sargent travelled to the frontlines in France at the age of 62 as an official war artist, where he witnessed the devastation wrought by gas attacks near Arras and Bapaume.',
      fastFacts: [
        'Initially struggled to find a single unifying heroic subject for the British government’s memorial hall until he stumbled upon a gas casualty dressing station.',
        'Painted the canvas in his Fulham studio on a monumental scale measuring over 20 feet wide.',
        'Awarded Royal Academy "Picture of the Year" in 1919, deeply moving a nation mourning nearly a million war dead.',
      ],
    },
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Forensic Look',
        badge: 'Silent Observation',
        color: '#f59e0b',
        icon: 'fa-magnifying-glass',
        question:
          'Observe how the blinded soldiers move across the duckboard. How are they navigating without their sight, and what fills the ground on either side of the boardwalk they are treading on?',
        teacherHint:
          'Guide pupils to see each man resting a hand on the shoulder of the comrade ahead, stepping over rows of casualties lying wrapped in blankets.',
      },
      {
        step: 2,
        timeRange: '02:00 – 00:30',
        phaseName: 'Turn & Talk',
        badge: 'Paired Discussion',
        color: '#8b5cf6',
        icon: 'fa-comments',
        question:
          'Turn to your partner: In the far distance to the right, beneath the pale evening sun, look at the tiny silhouettes in the background. What sport are those soldiers playing, and why did Sargent include such a jarring contrast of everyday life?',
        teacherHint:
          'Point out soldiers playing football in their shirtsleeves, demonstrating the uncanny coexistence of horrific trauma and routine camp recreation.',
      },
      {
        step: 3,
        timeRange: '00:30 – 00:00',
        phaseName: 'Final Verdict',
        badge: 'Classroom Consensus',
        color: '#ef4444',
        icon: 'fa-gavel',
        question:
          'Discussion Prompt: Was Sargent’s monumental frieze intended as a patriotic tribute to British soldierly stoicism and brotherhood, or is it an anti-heroic indictment of modern industrialised slaughter that blinded a generation?',
        teacherHint:
          'Mention E.M. Forster’s review observing that the painting reveals war not as glorious combat, but as pathetic, mechanised suffering.',
      },
    ],
    detectiveRiddle: {
      title: 'The Curator’s Detective Challenge',
      riddle:
        'Scan the sky above the endless file of blinded men: What tiny winged objects are circling in the dusky golden air, and how do they contrast with the earthbound suffering of the infantrymen below?',
      reveal:
        'Circling high in the dusky golden sky are swarms of biplane fighters and tiny specks of midges. In his battlefield diary, Sargent noted the eerie irony of buzzing aerial dogfights raging overhead while thousands of blind young soldiers staggered along muddy duckboards on the ground below, unable to see the sky!',
    },
  },
  {
    id: 'velazquez_meninas',
    weekTitle: 'Masterpiece Archive · Week 10',
    title: 'Las Meninas (The Ladies-in-Waiting)',
    artist: 'Diego Velázquez',
    artistDates: '1599–1660',
    date: '1656',
    medium: 'Oil on canvas',
    location: 'Museo del Prado, Madrid',
    dimensions: '318 cm × 276 cm',
    image: '/images/masterpieces/velazquez_meninas.jpg',
    artistPortrait: '/images/masterpieces/velazquez_portrait.jpg',
    artistPortraitCaption:
      'Diego Velázquez, Self-Portrait (c. 1643), Real Academia de Bellas Artes de San Fernando',
    curatorBadge: 'Spanish Golden Age · The Court of King Philip IV',
    curatorHook:
      'Described by Sir Thomas Lawrence as "the true philosophy of art." Set within the Royal Alcázar of Madrid, Velázquez orchestrates an astounding optical and conceptual puzzle depicting five-year-old Infanta Margaret Theresa, her ladies-in-waiting, court dwarfs, and the artist himself standing before a colossal canvas.',
    thematicLinks: [
      'The Spanish Empire & Habsburg Royal Court (17th Century)',
      'Divine Right of Kings & Royal Succession Crises',
      'The Status of the Artist: Craft vs Noble Intellectual Calling',
    ],
    artistBio: {
      headline: 'The Supreme Painter of Painters and Courtier of the Alcázar',
      summary:
        'The pre-eminent master of the Spanish Golden Age and intimate court painter to King Philip IV of Spain. Celebrated for his revolutionary, fluid brushwork, optical naturalism, and profound psychological insight into both monarchs and humble court jesters.',
      fastFacts: [
        'Appointed Palace Chamberlain (*Aposentador Mayor*), managing royal residences, court decorations, and art acquisitions.',
        'Deeply influenced French Impressionism two centuries later; Édouard Manet acclaimed him as the "painter of painters".',
        'Invested into the prestigious noble Order of Santiago in 1659; legend claims King Philip IV personally painted the red cross onto Velázquez’s doublet!',
      ],
    },
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Forensic Look',
        badge: 'Silent Observation',
        color: '#f59e0b',
        icon: 'fa-magnifying-glass',
        question:
          'Track the eye-lines of the figures in the room: Count how many people are looking directly out of the canvas at YOU (including the artist Velázquez himself). Who is standing in the doorway at the back holding back the curtain?',
        teacherHint:
          'Point to the queen’s chamberlain José Nieto Velázquez on the stairs, and note that three main figures gaze out into the viewer’s space.',
      },
      {
        step: 2,
        timeRange: '02:00 – 00:30',
        phaseName: 'Turn & Talk',
        badge: 'Paired Discussion',
        color: '#8b5cf6',
        icon: 'fa-comments',
        question:
          'Turn to your partner: Look closely at the small rectangular mirror hanging on the dark rear wall. Who is reflected in that glass, and where must those two people be standing in relation to this room?',
        teacherHint:
          'Guide pupils to realise that King Philip IV and Queen Mariana are reflected—meaning they are standing exactly where the viewer/pupil is standing!',
      },
      {
        step: 3,
        timeRange: '00:30 – 00:00',
        phaseName: 'Final Verdict',
        badge: 'Classroom Consensus',
        color: '#ef4444',
        icon: 'fa-gavel',
        question:
          'Discussion Prompt: Was *Las Meninas* primarily an intimate family snapshot to bring domestic comfort to an aging king, or was it Velázquez’s supreme manifesto asserting that painting was a noble intellectual science rather than a humble manual craft?',
        teacherHint:
          'Discuss Velázquez’s key hanging at his hip and the noble Cross of Santiago emblazoned on his chest.',
      },
    ],
    detectiveRiddle: {
      title: 'The Curator’s Detective Challenge',
      riddle:
        'Examine the red emblem emblazoned on Velázquez’s black tunic: What aristocratic chivalric order does it represent, and why could it NOT have been painted when the canvas was first completed in 1656?',
      reveal:
        'The scarlet emblem is the Red Cross of the prestigious Order of Santiago. Velázquez was not knighted into the order until November 1659—three years after the painting was completed! According to Palomino, after the artist’s death in 1660, King Philip IV was so proud of his court painter that he ordered the royal red cross to be posthumously added to Velázquez’s chest!',
    },
  },
  {
    id: 'family_of_henry_viii_c1545',
    weekTitle: 'Masterpiece Archive · Tudor Supremacy',
    title: 'The Family of Henry VIII: An Allegory of the Tudor Succession',
    artist: 'English School (Follower of Hans Holbein the Younger)',
    artistDates: 'c. 1545',
    date: 'c. 1545',
    medium: 'Oil on canvas (originally oak panel)',
    location: 'Royal Collection Trust / Hampton Court Palace, London',
    dimensions: '141 cm × 355 cm',
    image: '/images/family_of_henry_viii_c1545.jpg',
    curatorBadge: 'Masterpiece Studio · Tudor Court Propaganda',
    curatorHook:
      'A monumental dynastic statement of Royal Supremacy. King Henry VIII sits enthroned under the Tudor canopy of state, flanked by his deceased third wife Jane Seymour and his legitimate Protestant heir Prince Edward, asserting the unchallengeable legitimacy of the Tudor succession.',
    thematicLinks: [
      'Henry VIII & The Break with Rome (1534)',
      'Royal Supremacy & Dynastic Succession',
      'The English Reformation & Protestant Legitimacy',
    ],
    artistBio: {
      headline: 'The Court Painters of the Tudor Royal Household',
      summary:
        'Commissioned in the final years of Henry VIII’s reign by artists in the royal workshop following the death of Hans Holbein the Younger. The composition unites living and deceased royals in an idealised architectural palace to broadcast dynastic stability.',
      fastFacts: [
        'Depicts Henry VIII alongside Jane Seymour eight years after her death in childbirth in 1537.',
        'Prince Edward stands at his father’s right hand, receiving the symbolic transfer of supreme regal power.',
        'Court jester Will Somers stands in the far-right arcade, balancing official majesty with Tudor court intimacy.',
      ],
    },
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Forensic Look',
        badge: 'Silent Observation',
        color: '#f59e0b',
        icon: 'fa-magnifying-glass',
        question:
          'Scan the composition from left to right. Note the central throne, the royal carpet, the heirs, and the two figures in the background archways. Who occupies the positions of highest honour?',
        teacherHint:
          'Direct pupils to notice Prince Edward standing on the elevated dais at Henry’s right, while Mary and Elizabeth stand at the outer wings.',
      },
      {
        step: 2,
        timeRange: '02:00 – 00:30',
        phaseName: 'Turn & Talk',
        badge: 'Paired Discussion',
        color: '#8b5cf6',
        icon: 'fa-comments',
        question:
          'Turn to your partner: Henry VIII was married to Katherine Parr in 1545. Why did he order his deceased third wife, Jane Seymour, to be painted sitting beside him instead?',
        teacherHint:
          'Help students connect Jane Seymour directly to Prince Edward as the sole mother of Henry’s surviving legitimate male heir.',
      },
      {
        step: 3,
        timeRange: '00:30 – 00:00',
        phaseName: 'Final Verdict',
        badge: 'Classroom Consensus',
        color: '#ef4444',
        icon: 'fa-gavel',
        question:
          'Discussion Prompt: Was this monumental painting created as an intimate family portrait, or as an aggressive political manifesto asserting the unchallengeable legitimacy of the Protestant Tudor line?',
        teacherHint:
          'Take a fast show of hands before highlighting that every architectural column and embroidered cushion was calculated statecraft.',
      },
    ],
    detectiveRiddle: {
      title: 'The Curator’s Detective Challenge',
      riddle:
        'Look closely at the queen seated to Henry’s left: Why is Queen Jane Seymour depicted alive and seated beside Henry in 1545, when she actually died in 1537?',
      reveal:
        'Henry VIII was married to his sixth wife, Katherine Parr, in 1545! But Jane Seymour was deliberately painted into this official portrait because she was the only queen who gave Henry a living legitimate male heir (Edward VI). Her presence posthumously validated Edward’s divine and dynastic right to inherit the Crowned Supremacy.',
    },
  },
  {
    id: 'cranach_martin_luther_1529',
    weekTitle: 'Masterpiece Archive · The Reformation',
    title: 'Portrait of Martin Luther',
    artist: 'Lucas Cranach the Elder',
    artistDates: '1472–1553',
    date: '1529',
    medium: 'Oil on beechwood panel',
    location: 'Germanisches Nationalmuseum, Nuremberg / Uffizi, Florence',
    dimensions: '38.3 cm × 24 cm',
    image: '/images/martin_luther_portrait.jpg',
    curatorBadge: 'Masterpiece Studio · Protestant Iconography',
    curatorHook:
      'Lucas Cranach’s definitive portrait of the reformer. Clothed in a sober black academic gown and doctor’s beret rather than papal vestments, Luther fixes the viewer with an intense sideways gaze against a vivid turquoise panel, marked on the left edge with Cranach’s tiny winged-serpent workshop signet and the date 1529.',
    thematicLinks: [
      'The Protestant Reformation & 95 Theses (1517)',
      'Vernacular Scripture vs Papal Authority',
      'The Visual Culture of Protestant Reform',
    ],
    artistBio: {
      headline: 'The Artist of the German Reformation',
      summary:
        'Court painter to the Electors of Saxony at Wittenberg and close personal friend of Martin Luther. Cranach ran an innovative workshop that produced woodcuts, broadsheets, and portraits that spread Protestant doctrine across Europe.',
      fastFacts: [
        'Served as mayor of Wittenberg and was godfather to Martin Luther’s first son, Johannes.',
        'Developed the visual iconography of the Reformation, emphasising Scripture, personal faith, and academic dignity.',
        'Pioneered rapid woodcut printing techniques to counter Catholic counter-reformation imagery.',
      ],
    },
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Forensic Look',
        badge: 'Silent Observation',
        color: '#f59e0b',
        icon: 'fa-magnifying-glass',
        question:
          'Examine Luther’s face, hair, and collar. How does Cranach use simple black cloth and a bright blue-green background to force your focus onto Luther’s eyes and intense expression?',
        teacherHint:
          'Point out the absence of gold halos or ecclesiastical jewels; the authority is intellectual and moral.',
      },
      {
        step: 2,
        timeRange: '02:00 – 00:30',
        phaseName: 'Turn & Talk',
        badge: 'Paired Discussion',
        color: '#8b5cf6',
        icon: 'fa-comments',
        question:
          'Turn to your partner: Contrast this restrained, sober portrait with Catholic depictions of the Pope draped in gold brocade and jewels. What ideological message was Cranach sending to German Christians?',
        teacherHint:
          'Encourage students to connect the simple academic gown to the Lutheran doctrine of "sola scriptura" (by Scripture alone).',
      },
      {
        step: 3,
        timeRange: '00:30 – 00:00',
        phaseName: 'Final Verdict',
        badge: 'Classroom Consensus',
        color: '#ef4444',
        icon: 'fa-gavel',
        question:
          'Discussion Prompt: Does Cranach present Luther as a dangerous rebel overturning social order, or as a holy scholar restoring pure, uncorrupted Christian faith?',
        teacherHint:
          'Note how Cranach’s portrait was specifically designed to reassure moderate rulers that Lutheranism was sober, scholarly, and respectable.',
      },
    ],
    detectiveRiddle: {
      title: 'The Curator’s Detective Challenge',
      riddle:
        'Look closely at Luther’s clothing: Why did Cranach depict him in a clean secular academic doctor’s gown rather than the hooded cowl of the Augustinian monk he originally was?',
      reveal:
        'By 1529, Luther had renounced his monastic vows and married former nun Katharina von Bora. Cranach deliberately stripped away Catholic monastic robes to present Luther not as an outcast heretic monk, but as a distinguished University Professor of Wittenberg whose authority derived from rigorous academic scholarship and Scripture alone.',
    },
  },
  {
    id: 'peake_elizabeth_procession_1601',
    weekTitle: 'Masterpiece Archive · Elizabethan Cult',
    title: 'The Procession Portrait of Queen Elizabeth I',
    artist: 'Robert Peake the Elder (attributed)',
    artistDates: 'c. 1551–1619',
    date: 'c. 1601',
    medium: 'Oil on canvas',
    location: 'Sherborne Castle / Private Collection',
    dimensions: '132 cm × 198 cm',
    image: '/images/elizabeth_procession_1601.jpg',
    curatorBadge: 'Masterpiece Studio · Elizabethan Court Culture',
    curatorHook:
      'A dazzling spectacle of royal power and courtier devotion. An aging Elizabeth I is carried in triumph through London on a canopied litter by her most illustrious Knights of the Garter, projecting eternal youth and majesty.',
    thematicLinks: [
      'The Cult of Gloriana & The Virgin Queen',
      'Patronage, Court Factions & The Garter Knights',
      'The Elizabethan Religious Settlement & Sovereign Legitimacy',
    ],
    artistBio: {
      headline: 'Serjeant Painter to King James I and Chronicler of Late Tudor Pageantry',
      summary:
        'One of the foremost English painters of the late Elizabethan and Jacobean eras. Peake mastered the ceremonial court portraiture that transformed political pageantry into permanent imperial myth.',
      fastFacts: [
        'Appointed Serjeant Painter jointly with John de Critz in 1607.',
        'Specialised in detailed group portraits celebrating aristocratic chivalric ceremonies and royal progresses.',
        'Captured the intricate lace, jewels, and heraldic collars that defined elite English Renaissance fashion.',
      ],
    },
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Forensic Look',
        badge: 'Silent Observation',
        color: '#f59e0b',
        icon: 'fa-magnifying-glass',
        question:
          'Look at how the Queen is being transported: Count how many noblemen are carrying her litter. Examine the white dress of Elizabeth and the dark cloaks of her courtiers.',
        teacherHint:
          'Direct pupils to notice that the Queen sits on an elevated throne, appearing luminous in pure white surrounded by dark-clad courtiers.',
      },
      {
        step: 2,
        timeRange: '02:00 – 00:30',
        phaseName: 'Turn & Talk',
        badge: 'Paired Discussion',
        color: '#8b5cf6',
        icon: 'fa-comments',
        question:
          'Turn to your partner: In 1601, Elizabeth was 67 years old, frail, and had lost most of her hair and teeth. Why does the painting depict her with unblemished pale skin and vibrant golden-red hair?',
        teacherHint:
          'Discuss the "Mask of Youth"—official royal regulations prohibited artists from painting the Queen as aging or frail.',
      },
      {
        step: 3,
        timeRange: '00:30 – 00:00',
        phaseName: 'Final Verdict',
        badge: 'Classroom Consensus',
        color: '#ef4444',
        icon: 'fa-gavel',
        question:
          'Discussion Prompt: Was this public procession portrait designed to demonstrate the genuine personal popularity of Elizabeth, or to conceal dangerous political factionalism and anxiety over the royal succession?',
        teacherHint:
          'Remind pupils that the Essex Rebellion erupted in 1601, making projections of united court loyalty urgently necessary.',
      },
    ],
    detectiveRiddle: {
      title: 'The Curator’s Detective Challenge',
      riddle:
        'Look at the noblemen marching in front of the litter: What ceremonial badges are they wearing around their necks, and who leads the procession holding the white staff of office?',
      reveal:
        'The courtiers wear the George and Garter collars of the Order of the Garter. Leading the procession is the Lord Chamberlain holding his white staff of office. Behind the litter walk the Queen’s Ladies of the Bedchamber, demonstrating that access to Elizabeth’s physical person was the most prized source of political power in Tudor England.',
    },
  },
  {
    id: 'gower_armada_portrait_1588',
    weekTitle: 'Masterpiece Archive · The Armada Triumph',
    title: 'The Armada Portrait of Queen Elizabeth I',
    artist: 'Attributed to George Gower (Serjeant Painter to the Queen)',
    artistDates: 'c. 1540–1596',
    date: 'c. 1588',
    medium: 'Oil on oak panel',
    location: 'National Maritime Museum, Greenwich / Woburn Abbey Collection',
    dimensions: '112.5 cm × 127 cm',
    image: '/images/eee/iconic/elizabeth_i_armada_portrait_woburn_hires.jpg',
    curatorBadge: 'Masterpiece Studio · Imperial Propaganda',
    curatorHook:
      'The supreme icon of English Renaissance statecraft. Painted following the 1588 defeat of the Spanish Armada, Elizabeth rests her fingers upon the Americas on a terrestrial globe, flanked by windows showing the burning Spanish fleet and the Protestant Wind.',
    thematicLinks: [
      'The Spanish Armada & Naval Power (1588)',
      'The Protestant Wind & Providential Deliverance',
      'The Expansion of English Global Empire',
    ],
    artistBio: {
      headline: 'Serjeant Painter to Queen Elizabeth I',
      summary:
        'Appointed Queen’s Serjeant Painter in 1581, Gower was responsible for the inspection, regulation, and licensing of all royal portraits to ensure the Queen’s public image remained pristine and commanding.',
      fastFacts: [
        'Attempted to establish an official Crown monopoly over all portraits of the Queen to suppress unflattering likenesses.',
        'Grandson of Sir John Gower of Stittenham, Yorkshire; self-taught gentleman artist who defended painting as a liberal art.',
        'Died in London in 1596 and was buried in the church of St Clement Danes.',
      ],
    },
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Forensic Look',
        badge: 'Silent Observation',
        color: '#f59e0b',
        icon: 'fa-magnifying-glass',
        question:
          'Scan the painting: Count how many pearls you can see pinned to Elizabeth’s hair and dress. Where are her right fingers resting, and what sits on the table behind the globe?',
        teacherHint:
          'Encourage pupils to notice the pearls of purity, the imperial crown on the table, and her fingers claiming North America.',
      },
      {
        step: 2,
        timeRange: '02:00 – 00:30',
        phaseName: 'Turn & Talk',
        badge: 'Paired Discussion',
        color: '#8b5cf6',
        icon: 'fa-comments',
        question:
          'Turn to your partner: Look through the two windows behind Elizabeth. What contrasting moments of the Armada campaign are depicted simultaneously on the left and right?',
        teacherHint:
          'Left window: English fleet advancing under calm skies. Right window: Spanish Armada wrecked on rocky coasts in stormy darkness.',
      },
      {
        step: 3,
        timeRange: '00:30 – 00:00',
        phaseName: 'Final Verdict',
        badge: 'Classroom Consensus',
        color: '#ef4444',
        icon: 'fa-gavel',
        question:
          'Discussion Prompt: Was the Armada Portrait primarily celebrating a military naval victory, or was it an ideological proclamation that Elizabeth was God’s chosen empress destined to rule a global Protestant empire?',
        teacherHint:
          'Direct attention to the terrestrial globe and imperial closed crown, which signified dominion beyond national borders.',
      },
    ],
    detectiveRiddle: {
      title: 'The Curator’s Detective Challenge',
      riddle:
        'Why does Elizabeth’s right hand rest directly over Virginia and North America on the terrestrial globe?',
      reveal:
        'In the 1580s, Walter Raleigh had named the first English colony in North America "Virginia" in honour of Elizabeth, the Virgin Queen. Placing her hand over the Americas was a bold imperial challenge to Catholic Spain’s monopoly over the New World, asserting that Protestant England was now a global maritime empire.',
    },
  },
  {
    id: 'loutherbourg_gravelines_1588',
    weekTitle: 'Masterpiece Archive · Naval Climax',
    title: 'The Defeat of the Spanish Armada (The Battle of Gravelines, 8 August 1588)',
    artist: 'Philip James de Loutherbourg',
    artistDates: '1740–1812',
    date: '1796',
    medium: 'Oil on canvas',
    location: 'National Maritime Museum, Greenwich, London',
    dimensions: '152.4 cm × 214.6 cm',
    image: '/images/battle_of_gravelines_1588.jpg',
    curatorBadge: 'Masterpiece Studio · Climax of the Armada',
    curatorHook:
      'A sensory masterpiece of naval combat. English race-built galleons under Drake and Howard shatter the Spanish crescent formation at Gravelines amidst roaring fireships, dense gunsmoke, and turbulent Channel seas.',
    thematicLinks: [
      'Naval Warfare: Culverins & Stand-Off Gunnery',
      'Drake’s Fireships at Calais & The Battle of Gravelines',
      'Spanish Logistical Vulnerabilities & Strategic Errors',
    ],
    artistBio: {
      headline: 'Pioneer of Romantic Battle Painting and Theatrical Illusion',
      summary:
        'Born in Strasbourg and elected to the Royal Academy in London, Loutherbourg revolutionised historical maritime painting with dynamic theatrical lighting, atmospheric smoke, and visceral psychological intensity.',
      fastFacts: [
        'Designed revolutionary stage sets and lighting machinery for David Garrick at Drury Lane Theatre.',
        'Invented the *Eidophusikon*, a mechanical miniature theatre using moving canvas panoramas and sound effects.',
        'Commissioned by British publishers to commemorate great naval triumphs of the Tudor and Georgian eras.',
      ],
    },
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Forensic Look',
        badge: 'Silent Observation',
        color: '#f59e0b',
        icon: 'fa-magnifying-glass',
        question:
          'Scan the swirling smoke and churning water. Spot the fireships blazing in the distance, the splintering masts, and the sailors struggling in the waves. Which ship appears sleek and agile compared to the towering carracks?',
        teacherHint:
          'Point to the lower-profile English galleon delivering rapid broadsides from close range.',
      },
      {
        step: 2,
        timeRange: '02:00 – 00:30',
        phaseName: 'Turn & Talk',
        badge: 'Paired Discussion',
        color: '#8b5cf6',
        icon: 'fa-comments',
        question:
          'Turn to your partner: How does Loutherbourg use dramatic light and shadow (*chiaroscuro*) to make England’s victory appear heroic and divinely aided?',
        teacherHint:
          'Encourage students to look at the golden light breaking through the storm clouds onto the English flag while dark doom engulfs the Spanish.',
      },
      {
        step: 3,
        timeRange: '00:30 – 00:00',
        phaseName: 'Final Verdict',
        badge: 'Classroom Consensus',
        color: '#ef4444',
        icon: 'fa-gavel',
        question:
          'Discussion Prompt: Does the painting attribute the Armada’s defeat to English artillery tactics, or to the uncontrollable elemental fury of the stormy seas?',
        teacherHint:
          'Have students debate the balance between Hawkins’s race-built culverins and the "Protestant Wind" tempest.',
      },
    ],
    detectiveRiddle: {
      title: 'The Curator’s Detective Challenge',
      riddle:
        'Compare the shape and waterline of the English ship in the foreground with the Spanish vessels: How did English naval architecture transform warfare at sea?',
      reveal:
        'English shipwrights cut down the towering fore- and aft-castles, creating low, race-built galleons that could sail closer to the wind and manoeuvre rapidly. Fitted with heavy culverins on four-wheeled truck carriages that could be quickly reloaded inside the gun deck, the English fought a revolutionary artillery battle at standoff distance, neutralising Spain’s deadly boarding tactics.',
    },
  },
  {
    id: 'execution_charles_i_1649',
    weekTitle: 'Art Spotlight · The Regicide',
    title: 'The Execution of King Charles I outside the Banqueting House, Whitehall',
    artist: 'Contemporary European News Printmaker (German / Dutch School)',
    artistDates: 'c. 1649',
    date: '30 January 1649',
    medium: 'Engraving and broadside woodcut on paper',
    location: 'British Museum Department of Prints and Drawings, London',
    dimensions: '31 cm × 38 cm',
    image: '/images/ks3_mrp/mrp_l5_b3_execution_charles_i_whitehall_1649.jpg',
    curatorBadge: 'Art Spotlight · Contemporary Regicide Broadside',
    curatorHook:
      'A rare contemporary visual record of the most shocking event in English constitutional history: the public beheading of an anointed monarch outside his own palace. Double ranks of Parliamentary cavalry cordon off the scaffold from the stunned London crowd.',
    thematicLinks: [
      'The English Civil War & Trial of Charles I (1649)',
      'The Divine Right of Kings vs Parliamentary Sovereignty',
      'Oliver Cromwell, Pride’s Purge & The Rump Parliament',
    ],
    artistBio: {
      headline: 'The European Broadside Press and the Shock of Regicide',
      summary:
        'Produced rapidly by Continental printmakers in Amsterdam and Frankfurt within weeks of the execution to satisfy the intense demand across Europe for news of the unprecedented trial and public execution of an anointed king.',
      fastFacts: [
        'Broadside prints were the 17th-century equivalent of breaking news headlines, sold on street corners across Europe.',
        'Features detailed depictions of the high wooden scaffold draped in black baize outside Inigo Jones’s Banqueting House.',
        'Captures the profound trauma and constitutional shock felt throughout royalist Europe.',
      ],
    },
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Forensic Look',
        badge: 'Silent Observation',
        color: '#f59e0b',
        icon: 'fa-magnifying-glass',
        question:
          'Scan the print carefully: Look at the Banqueting House windows on the left, the high scaffold draped in black, the executioner holding the severed head, and the circle of cavalrymen surrounding the crowd.',
        teacherHint:
          'Direct pupils to notice that the crowd is kept at a great distance by rows of mounted soldiers.',
      },
      {
        step: 2,
        timeRange: '02:00 – 00:30',
        phaseName: 'Turn & Talk',
        badge: 'Paired Discussion',
        color: '#8b5cf6',
        icon: 'fa-comments',
        question:
          'Turn to your partner: Why did Oliver Cromwell and the Army Council ring the scaffold with double ranks of mounted cavalry with drawn swords?',
        teacherHint:
          'Explain that the Army feared a sudden royalist riot or rescue attempt, and wanted to prevent the crowd from hearing Charles I’s final scaffold speech.',
      },
      {
        step: 3,
        timeRange: '00:30 – 00:00',
        phaseName: 'Final Verdict',
        badge: 'Classroom Consensus',
        color: '#ef4444',
        icon: 'fa-gavel',
        question:
          'Discussion Prompt: Was the public execution of Charles I an act of high-minded constitutional justice against a tyrant, or an unlawful military coup by a radical Puritan minority?',
        teacherHint:
          'Take a fast vote, noting that Pride’s Purge had expelled over 100 moderate MPs who opposed putting the King on trial.',
      },
    ],
    detectiveRiddle: {
      title: 'The Archival Detective Challenge',
      riddle:
        'Look at the building directly behind the scaffold: Why was Charles I led out to his execution through a window of the Banqueting House?',
      reveal:
        'Inigo Jones had built the Banqueting House for Charles’s father, James I, and Charles had commissioned Peter Paul Rubens to paint its ceiling celebrating the Divine Right of Kings! Passing through that very hall and out of a second-floor window onto the execution scaffold was the supreme symbolic inversion of absolute monarchy.',
    },
  },
  {
    id: 'ward_declaration_of_rights_1689',
    weekTitle: 'Masterpiece Archive · Constitutional Settlement',
    title: 'William and Mary Receiving the Declaration of Rights (1689)',
    artist: 'Edward Matthew Ward, R.A.',
    artistDates: '1816–1879',
    date: '1858',
    medium: 'Oil on canvas (Parliamentary Heritage Fresco Study)',
    location: 'Palace of Westminster, Houses of Parliament, London',
    dimensions: '122 cm × 183 cm',
    image: '/images/william_mary_declaration_of_rights_1689.jpg',
    curatorBadge: 'Masterpiece Studio · Constitutional Settlement',
    curatorHook:
      'The birth of British constitutional monarchy. On 13 February 1689, in the Banqueting House at Whitehall, the Lords and Commons present the Declaration of Rights to Prince William and Princess Mary before offering them the Crown.',
    thematicLinks: [
      'The Glorious Revolution & Flight of James II (1688)',
      'The Bill of Rights & Parliamentary Sovereignty (1689)',
      'The Permanent Limitation of Royal Prerogative',
    ],
    artistBio: {
      headline: 'The Master of Victorian Parliamentary History Painting',
      summary:
        'Commissioned in the 1850s to paint a monumental series of historical frescoes for the newly rebuilt Palace of Westminster. Ward specialized in capturing crucial turning points in the development of British parliamentary democracy.',
      fastFacts: [
        'Elected to the Royal Academy in 1855; his historical murals line the Central Corridor between the Lords and Commons.',
        'Conducted exhaustive research into 17th-century parliamentary journals, portraits, and costumes for photographic historical fidelity.',
        'Depicted both the tragic lows (the execution of Montrose) and triumphant highs (the 1689 Bill of Rights) of the Stuart constitutional struggle.',
      ],
    },
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Forensic Look',
        badge: 'Silent Observation',
        color: '#f59e0b',
        icon: 'fa-magnifying-glass',
        question:
          'Compare the two groups of figures: The Parliamentary leaders standing boldly on the left holding documents, and William and Mary seated on the royal dais on the right. Who commands the room?',
        teacherHint:
          'Note the Marquess of Halifax reading the manuscript roll while the royal couple listen attentively.',
      },
      {
        step: 2,
        timeRange: '02:00 – 00:30',
        phaseName: 'Turn & Talk',
        badge: 'Paired Discussion',
        color: '#8b5cf6',
        icon: 'fa-comments',
        question:
          'Turn to your partner: Look at the velvet cushion resting in front of the monarchs. What object is placed upon it, and why is it not yet on William’s head?',
        teacherHint:
          'Guide students to see the Crown on the cushion: Parliament demanded acceptance of their constitutional terms before presenting the Crown.',
      },
      {
        step: 3,
        timeRange: '00:30 – 00:00',
        phaseName: 'Final Verdict',
        badge: 'Classroom Consensus',
        color: '#ef4444',
        icon: 'fa-gavel',
        question:
          'Discussion Prompt: Look closely at the document held in the center and the crown on the cushion. Who is dictating terms to whom in this room?',
        teacherHint:
          'Take a fast show of hands: Parliament is dictating terms to the monarch, permanently reversing Henry VIII’s and Charles I’s Royal Supremacy.',
      },
    ],
    detectiveRiddle: {
      title: 'The Curator’s Detective Challenge',
      riddle:
        'What historic irony links the location of this ceremony (the Banqueting House) to the execution of Charles I forty years earlier?',
      reveal:
        'The Declaration of Rights was presented in the Banqueting House at Whitehall—the exact same building outside whose windows Charles I was beheaded in 1649 for claiming absolute Divine Right! Forty years later, William and Mary sat under the very same ceiling, but now legally bound by Parliament never again to suspend laws or tax without consent.',
    },
  },
  {
    id: 'west_grant_of_diwani',
    weekTitle: 'Masterpiece Archive · Imperial Turning Point',
    title: 'Shah Alam II Conveying the Grant of the Diwani to Lord Clive',
    artist: 'Benjamin West',
    artistDates: '1738–1820',
    date: '1795',
    medium: 'Oil on canvas',
    location: 'British Library / FCO Collection, London',
    dimensions: '132 cm × 188 cm',
    image: '/images/ks3_sbe/sbe_l2_s0_shah_alam_clive_diwani_1765.jpg',
    curatorBadge: 'Georgian History Painting · Imperial Diplomacy',
    curatorHook:
      'A momentous constitutional handoff in an imperial tent: Mughal Emperor Shah Alam II formally surrenders the sovereign tax revenues of 20 million Bengalis to a private London commercial corporation.',
    thematicLinks: [
      'The East India Company & Corporate Sovereignty',
      'The Fall of Mughal Hegemony & Regional Nawabs',
      'Robert Clive & The Foundations of the British Raj',
    ],
    artistBio: {
      headline: 'Court Painter to George III and History Titan',
      summary:
        'Born in colonial Pennsylvania, Benjamin West rose to become the official Historical Painter to King George III and President of the Royal Academy in London. Renowned for monumental canvases depicting the triumphs and sacrifices of the British Empire.',
      fastFacts: [
        'Succeeded Sir Joshua Reynolds as President of the Royal Academy in 1792.',
        'Painted historical events in contemporary 18th-century attire rather than classical Greek or Roman togas, revolutionising history painting.',
        'Commissioned by Lord Clive’s son (Edward Clive, 1st Earl of Powis) to commemorate the legal triumph of Allahabad.',
      ],
    },
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Forensic Look',
        badge: 'Silent Observation',
        color: '#f59e0b',
        icon: 'fa-magnifying-glass',
        question:
          'Scan the painting left to right: Notice the two distinct groups of men. What visual contrast can you see between the British officers on the left and the Mughal courtiers on the right?',
        teacherHint:
          'Direct pupils to the stark contrast between scarlet British military uniforms and the flowing white and gold silk robes of the Mughal court.',
      },
      {
        step: 2,
        timeRange: '02:00 – 00:30',
        phaseName: 'Turn & Talk',
        badge: 'Paired Discussion',
        color: '#8b5cf6',
        icon: 'fa-comments',
        question:
          'Turn to your partner: Look closely at the paper scroll being handed across the dais. What does that single piece of parchment legally grant, and why did Clive want it in writing?',
        teacherHint:
          'Guide students to connect the scroll to the Diwani—the constitutional right to collect all land taxes across Bengal, worth millions of pounds.',
      },
      {
        step: 3,
        timeRange: '00:30 – 00:00',
        phaseName: 'Final Verdict',
        badge: 'Classroom Consensus',
        color: '#ef4444',
        icon: 'fa-gavel',
        question:
          'Discussion Prompt: Why did Benjamin West paint this scene looking like an orderly, peaceful legal contract rather than a forced military shakedown after a war?',
        teacherHint:
          'Take a fast show of hands: To legitimise British imperial rule to Parliament as legal commerce rather than violent conquest.',
      },
    ],
    detectiveRiddle: {
      title: 'The Curator’s Detective Challenge',
      riddle:
        'Spot the "Tent of State": Where did this historic meeting actually take place, and why did West paint it under an open stone palace archway instead?',
      reveal:
        'In reality, the Treaty of Allahabad was signed on 12 August 1765 inside Robert Clive’s dining tent during the scorching monsoon season! West deliberately swapped the military canvas tent for grand Mughal palace columns and domes in the background to elevate the private corporate deal into an immortal imperial state ceremony.',
    },
  },
  {
    id: 'brookes_slave_ship_broadside',
    weekTitle: 'Masterpiece Archive · Forensic Abolition',
    title: 'Stowage of the British Slave Ship Brookes Under the Regulated Slave Trade',
    artist: 'Plymouth Committee of the Abolition Society',
    artistDates: 'Founded 1787',
    date: '1788',
    medium: 'Engraved broadside with woodcut print',
    location: 'British Library / National Maritime Museum, Greenwich',
    dimensions: '58 cm × 45 cm',
    image: '/images/brookes_slave_ship.jpg',
    curatorBadge: 'Enlightenment Abolitionism · Forensic Graphic Evidence',
    curatorHook:
      'The most influential and explosive political diagram in human history: A chilling architectural plan showing 454 captive human beings packed like inanimate cargo into the suffocating hold of a Liverpool slave vessel.',
    thematicLinks: [
      'The Transatlantic Slave Trade & The Middle Passage',
      'The Dehumanisation of Chattel Slavery',
      'Abolitionist Media Campaigning & Forensic Evidence',
    ],
    artistBio: {
      headline: 'The Pioneers of Mass Human Rights Propaganda',
      summary:
        'Created by the Plymouth Committee of the Society for Effecting the Abolition of the Slave Trade, guided by Thomas Clarkson. The committee combined meticulous naval architectural drafting with political campaigning to expose the calculated cruelty of the slave trade to British Parliament.',
      fastFacts: [
        'Printed in over 7,000 copies in 1788 and distributed to MPs, taverns, schools, and international reformers in Paris and Philadelphia.',
        'Based on precise on-site ship measurements taken by naval authorities in Liverpool following the 1788 Dolben Act.',
        'Moved audiences across Britain to tears, convincing millions that the slave trade was an intolerable moral evil that could not be regulated, only abolished.',
      ],
    },
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Forensic Look',
        badge: 'Silent Observation',
        color: '#f59e0b',
        icon: 'fa-magnifying-glass',
        question:
          'Examine the cross-sections labelled Fig 2 and Fig 3. Look at the spacing allocated between each individual person. How much room does each human being have to move or breathe?',
        teacherHint:
          'Point out that each adult man was allocated a space of just 6 feet by 16 inches—less room than a corpse in a coffin.',
      },
      {
        step: 2,
        timeRange: '02:00 – 00:30',
        phaseName: 'Turn & Talk',
        badge: 'Paired Discussion',
        color: '#8b5cf6',
        icon: 'fa-comments',
        question:
          'Turn to your partner: Notice that this poster looks like an architectural blueprint or engineer’s diagram. Why did the abolitionists choose a cold, technical format instead of an emotional painting?',
        teacherHint:
          'Encourage pupils to realise that slave traders claimed enslaved people were treated humanely; the mathematical precision of the ship plan was undeniable forensic proof of cruelty.',
      },
      {
        step: 3,
        timeRange: '00:30 – 00:00',
        phaseName: 'Final Verdict',
        badge: 'Classroom Consensus',
        color: '#ef4444',
        icon: 'fa-gavel',
        question:
          'Discussion Prompt: Was the primary power of the Brookes diagram that it made people feel pity, or that it used mathematical facts that slave owners could not deny?',
        teacherHint:
          'Emphasise that the forensic precision of the measurements disarmed the pro-slavery lobby’s arguments in the House of Commons.',
      },
    ],
    detectiveRiddle: {
      title: 'The Curator’s Detective Challenge',
      riddle:
        'What shocking truth about the Brookes is revealed in the small explanatory text box at the top right of the poster?',
      reveal:
        'The diagram illustrates the ship carrying 454 captives under the "regulated" legal limit of the 1788 Dolben Act. But the text box records that before the law was passed, the exact same ship had routinely crammed over 609 enslaved human beings into that same space on previous voyages—meaning the actual historical horror was over 30% worse than shown in the diagram!',
    },
  },
  {
    id: 'revere_boston_massacre',
    weekTitle: 'Masterpiece Archive · Revolutionary Propaganda',
    title: 'The Bloody Massacre Perpetrated in King-Street, Boston',
    artist: 'Paul Revere',
    artistDates: '1734–1818',
    date: 'March 1770',
    medium: 'Hand-coloured copperplate engraving',
    location: 'Library of Congress, Prints and Photographs Division, Washington D.C.',
    dimensions: '26 cm × 23 cm',
    image: '/images/boston_massacre.jpg',
    curatorBadge: 'Colonial American Printmaking · Political Propaganda',
    curatorHook:
      'The spark that set the American Revolution alight: A masterclass in 18th-century political spin that turned a chaotic, icy street brawl into a cold-blooded military firing squad.',
    thematicLinks: [
      'The Thirteen Colonies & Military Occupation of Boston',
      'The Sons of Liberty & Anti-British Media Agitation',
      'Causation & Propaganda in the American Revolution',
    ],
    artistBio: {
      headline: 'Silversmith, Patriot Express Rider, and Propaganda Master',
      summary:
        'A Boston silversmith, engraver, and prominent leader of the radical Sons of Liberty. Best known for his famous "Midnight Ride" of April 1775 to warn colonial militia that British regulars were advancing on Lexington and Concord.',
      fastFacts: [
        'Engraved and rushed this print onto the streets of Boston within just three weeks of the 5 March 1770 clash.',
        'Copied the original composition directly from artist Henry Pelham without giving him credit or payment.',
        'Intentionally added provocative political slogans, including labelling the British Custom House as "Butcher’s Hall".',
      ],
    },
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Forensic Look',
        badge: 'Silent Observation',
        color: '#f59e0b',
        icon: 'fa-magnifying-glass',
        question:
          'Look at the redcoats on the right versus the crowd on the left. Look at their captain standing behind them raising his sword. What command does he appear to be giving?',
        teacherHint:
          'Point out Captain Preston’s raised sword, making it look as though he ordered a coordinated firing squad volley into unarmed citizens.',
      },
      {
        step: 2,
        timeRange: '02:00 – 00:30',
        phaseName: 'Turn & Talk',
        badge: 'Paired Discussion',
        color: '#8b5cf6',
        icon: 'fa-comments',
        question:
          'Turn to your partner: In historical reality, the colonists were pelting the soldiers with chunks of ice, oyster shells, and heavy wooden clubs in the dark. Does Revere show any of those weapons in the crowd’s hands?',
        teacherHint:
          'Encourage pupils to notice the crowd is dressed in respectable coats with open, empty hands, looking completely defenceless.',
      },
      {
        step: 3,
        timeRange: '00:30 – 00:00',
        phaseName: 'Final Verdict',
        badge: 'Classroom Consensus',
        color: '#ef4444',
        icon: 'fa-gavel',
        question:
          'Discussion Prompt: Why is Paul Revere’s print considered one of the most effective pieces of political propaganda in history?',
        teacherHint:
          'Take a fast vote: Because it permanently cemented the image of British troops as tyrannical murderers across all thirteen colonies.',
      },
    ],
    detectiveRiddle: {
      title: 'The Curator’s Detective Challenge',
      riddle:
        'Spot the innocent bystander: Look at the bottom center of the cobblestone street. What unexpected creature is standing there completely calm amid the gunfire?',
      reveal:
        'A small spotted dog is standing in the foreground! In 18th-century European art, dogs symbolised loyalty and innocence. Revere deliberately included the calm pet to heighten the emotional feeling that King Street was a peaceful, domestic civilian neighbourhood brutally violated by British military violence.',
    },
  },
  {
    id: 'trumbull_declaration_independence',
    weekTitle: 'Masterpiece Archive · The Birth of a Republic',
    title: 'Declaration of Independence (July 4, 1776)',
    artist: 'John Trumbull',
    artistDates: '1756–1843',
    date: '1819',
    medium: 'Oil on canvas',
    location: 'United States Capitol Rotunda, Washington D.C.',
    dimensions: '365 cm × 548 cm',
    image: '/images/declaration_of_independence.jpg',
    curatorBadge: 'Neoclassical American History Painting · Founding Myth',
    curatorHook:
      'The monumental founding tableau of the United States: Thomas Jefferson and the Committee of Five present their revolutionary draft to John Hancock, proclaiming universal human equality in a room where two-thirds of the delegates were slaveholders.',
    thematicLinks: [
      'The American Revolution & Enlightenment Political Thought',
      'The 1776 Declaration of Independence & Unalienable Rights',
      'The Paradox of Liberty and Chattel Slavery in the Early Republic',
    ],
    artistBio: {
      headline: 'The Painter of the American Revolution',
      summary:
        'A former soldier and aide-de-camp to General George Washington during the Revolutionary War. Trumbull dedicated decades of his life to creating the definitive visual record of the birth of the American nation.',
      fastFacts: [
        'Son of the colonial Governor of Connecticut; studied painting in London under Benjamin West.',
        'Travelled thousands of miles across America on horseback to paint 42 of the signers from life before they died of old age.',
        'His monumental 12-by-18-foot canvas has hung in the Capitol Rotunda in Washington D.C. since 1826.',
      ],
    },
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Forensic Look',
        badge: 'Silent Observation',
        color: '#f59e0b',
        icon: 'fa-magnifying-glass',
        question:
          'Scan the assembly: Identify the five men standing in the center before the seated president John Hancock. Who is the tallest figure in the red waistcoat holding the paper scroll?',
        teacherHint:
          'Identify Thomas Jefferson (in red waistcoat), flanked by Benjamin Franklin and John Adams presenting the Declaration draft.',
      },
      {
        step: 2,
        timeRange: '02:00 – 00:30',
        phaseName: 'Turn & Talk',
        badge: 'Paired Discussion',
        color: '#8b5cf6',
        icon: 'fa-comments',
        question:
          'Turn to your partner: The room appears serene, orderly, and harmonious. Why did Trumbull omit the blistering summer heat, the flies, and the furious arguments over whether to condemn the slave trade?',
        teacherHint:
          'Guide students to recognise that Trumbull was painting a founding civic myth for a new nation, not a gritty documentary.',
      },
      {
        step: 3,
        timeRange: '00:30 – 00:00',
        phaseName: 'Final Verdict',
        badge: 'Classroom Consensus',
        color: '#ef4444',
        icon: 'fa-gavel',
        question:
          'Discussion Prompt: Can a painting celebrate the noble ideal that "all men are created equal" while honestly addressing the fact that 41 of the 56 men in that room were slaveholders?',
        teacherHint:
          'Facilitate discussion on historical complexity: revolutionary principles vs. painful imperial realities.',
      },
    ],
    detectiveRiddle: {
      title: 'The Curator’s Detective Challenge',
      riddle:
        'Spot the "Trophies of War": Look high on the back wall behind the delegates. What objects are hanging there, and what do they signify?',
      reveal:
        'Captured British military battle flags and drums are hanging crossed on the back wall! Trumbull placed them there to remind viewers that while these statesmen were calmly debating philosophy with quill pens in Philadelphia, their countrymen were actively fighting and dying against the British Royal Army on the battlefield.',
    },
  },
  {
    id: 'bayeux_tapestry_1066',
    unitId: 'medieval_england',
    weekTitle: 'Masterpiece of the Week',
    title: 'The Bayeux Tapestry: Norman Cavalry & The Shield Wall at Hastings',
    artist: 'Anglo-Saxon Embroiderers (Canterbury Atelier / Commissioned by Bishop Odo)',
    artistDates: 'c. 1070s',
    date: 'c. 1070–1077',
    medium: 'Embroidered wool yarn on tabby-woven linen cloth',
    location: 'Bayeux Museum, Normandy, France',
    dimensions: '68.38 m × 0.5 m',
    image: '/images/bayeux_william_hastings_wide.jpg',
    artistPortrait: '/images/william_the_conqueror.jpg',
    artistPortraitCaption: 'Duke William of Normandy (William the Conqueror)',
    curatorBadge: 'Romanesque Masterpiece · Epic Visual Chronicle',
    curatorHook:
      'A panoramic 70-metre epic of thread, blood, and dynastic betrayal. Commissioned by William the Conqueror’s half-brother, this embroidered masterpiece presents the definitive Norman visual narrative of the 1066 Conquest, from Edward the Confessor’s court to the bloody collapse of the Anglo-Saxon shield wall at Hastings.',
    thematicLinks: [
      'The Norman Conquest & 1066 Succession Crisis',
      'Medieval Battlefield Tactics: Cavalry vs Shield Wall',
      'Art as Political Propaganda & Norman Legitimacy',
    ],
    artistBio: {
      headline: 'The Master Embroiderers of Canterbury',
      summary:
        'Although commissioned by Bishop Odo of Bayeux, art historians demonstrate that the tapestry was stitched in England by highly skilled Anglo-Saxon embroiderers in Kent. The intricate needlework in eight colours of dyed wool preserves exceptional forensic details of 11th-century armour, longships, cavalry tactics, and battlefield violence.',
      fastFacts: [
        'Survives intact across nearly 70 metres of linen, containing 626 human figures, 190 horses, and 37 buildings and castles.',
        'Stitched using just two primary embroidery techniques: stem stitch for outlines and laid-and-couched work for bold blocks of colour.',
        'Features a rich decorative border filled with real and mythological beasts, farming scenes, and Aesop’s fables commenting on human greed.',
      ],
    },
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Forensic Look',
        badge: 'Silent Observation',
        color: '#f59e0b',
        icon: 'fa-magnifying-glass',
        question:
          'Scan the central frieze: Observe the Norman cavalry charging from the left with couched lances. How are the Anglo-Saxon defenders holding their line, and what gruesome details are depicted in the lower border below their feet?',
        teacherHint:
          'Direct pupils to notice the severed heads, stripped chainmail, and fallen limbs in the lower margin.',
      },
      {
        step: 2,
        timeRange: '02:00 – 00:30',
        phaseName: 'Turn & Talk',
        badge: 'Paired Discussion',
        color: '#8b5cf6',
        icon: 'fa-comments',
        question:
          'Turn to your partner: In Scene 57, under the Latin words "HAROLD REX INTERFECTUS EST", one figure is struck in the eye with an arrow while another is slashed down by a mounted knight. Why do historians debate which figure represents King Harold?',
        teacherHint:
          'Explain that 18th-century stitch repairs and multiple figures make Harold’s exact death a subject of ongoing historical debate.',
      },
      {
        step: 3,
        timeRange: '00:30 – 00:00',
        phaseName: 'Final Verdict',
        badge: 'Classroom Consensus',
        color: '#ef4444',
        icon: 'fa-gavel',
        question:
          'Discussion Prompt: Was the Bayeux Tapestry created to celebrate Norman military genius, or did the English embroiderers subtly weave sympathy for the defeated Anglo-Saxons into the borders?',
        teacherHint:
          'Encourage students to consider the English peasant woman and child fleeing their burning house in Scene 47.',
      },
    ],
    detectiveRiddle: {
      title: 'The Curator’s Detective Challenge',
      riddle:
        'Spot the "Omen in the Sky": Earlier in the tapestry (Scene 32), terrified English crowds point towards a blazing celestial fireball with a long fiery tail. What astronomical wonder is depicted?',
      reveal:
        'Halley’s Comet! In April 1066, Halley’s Comet swept across the skies of Europe. Chroniclers recorded it as a terrifying omen of doom for King Harold and a divine herald of William’s impending conquest.',
    },
  },
  {
    id: 'magna_carta_1215',
    unitId: 'medieval_england',
    weekTitle: 'Masterpiece of the Week',
    title: 'Magna Carta (The Great Charter of 1215)',
    artist: 'Royal Chancery Scribes & Baronial Clerks',
    artistDates: 'June 1215',
    date: '15 June 1215',
    medium: 'Iron gall ink on sheepskin parchment with Great Seal of King John',
    location: 'The British Library, London / Salisbury Cathedral / Lincoln Cathedral',
    dimensions: '44 cm × 32 cm',
    image: '/images/ks3_med7/med7_l4_s3_magna_carta_1215_cotton_augustus.jpg',
    artistPortrait: '/images/king_john_matthew_paris.jpg',
    artistPortraitCaption: 'King John, depicted in Matthew Paris’s Chronica Majora (c. 1250)',
    curatorBadge: 'Foundational Constitutional Charter · Legal Manuscript',
    curatorHook:
      'The sacred foundation stone of modern constitutional freedom. Drafted in 63 densely packed clauses of medieval Latin on sheepskin parchment, Magna Carta was forced upon King John by rebel barons at Runnymede, forever establishing that even the monarch is subject to the rule of law.',
    thematicLinks: [
      'Medieval Kingship, Autocracy & Baronial Rebellion',
      'The Rule of Law & Development of Trial by Jury',
      'From Feudal Extortion to Modern Human Rights',
    ],
    artistBio: {
      headline: 'The Scribes of the Royal Chancery',
      summary:
        'Written under extreme pressure during tense five-day negotiations between 15 and 19 June 1215 in the water-meadow of Runnymede. Expert royal scribes copied roughly forty exemplars using quill pens and iron gall ink on specially treated sheepskin vellum, distributing them to sheriffs and cathedral archives across every English shire.',
      fastFacts: [
        'Only four original 1215 exemplars survive today: two in the British Library, one in Salisbury Cathedral, and one in Lincoln Castle.',
        'Never signed by King John; it was authenticated by pressing the two-sided beeswax Great Seal into pendant parchment ribbons.',
        'Clause 39 established Habeas Corpus: "No free man shall be seized or imprisoned... except by the lawful judgement of his equals."',
      ],
    },
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Forensic Look',
        badge: 'Silent Observation',
        color: '#f59e0b',
        icon: 'fa-magnifying-glass',
        question:
          'Look closely at the parchment: Notice how there are no paragraph breaks, line spaces, or illustrations across all 63 continuous lines. Why did the scribes cram every word onto a single sheet of sheepskin?',
        teacherHint:
          'Explain that parchment was expensive and that leaving blank gaps risked fraudulent insertions or tampering by sheriffs.',
      },
      {
        step: 2,
        timeRange: '02:00 – 00:30',
        phaseName: 'Turn & Talk',
        badge: 'Paired Discussion',
        color: '#8b5cf6',
        icon: 'fa-comments',
        question:
          'Turn to your partner: Clause 39 guarantees justice to every "free man". In 1215, what percentage of the English population were actually "free men" versus bonded peasant serfs (villeins)?',
        teacherHint:
          'Highlight that over 75% of medieval England were unfree serfs, meaning Magna Carta initially protected only a privileged elite.',
      },
      {
        step: 3,
        timeRange: '00:30 – 00:00',
        phaseName: 'Final Verdict',
        badge: 'Classroom Consensus',
        color: '#ef4444',
        icon: 'fa-gavel',
        question:
          'Discussion Prompt: Was Magna Carta a selfish aristocratic tax revolt by 25 wealthy barons, or was it the revolutionary birth of constitutional democracy?',
        teacherHint:
          'Take a classroom vote before explaining how 17th-century lawyers and modern democracies transformed a feudal peace treaty into a global symbol of freedom.',
      },
    ],
    detectiveRiddle: {
      title: 'The Curator’s Detective Challenge',
      riddle:
        'Look at the bottom of the parchment: What is missing from the lower edge that once proved the document was official and legally binding?',
      reveal:
        'The Great Seal of England! Originally, King John’s two-sided beeswax seal hung from the bottom slit on braided green-and-pink silk cords. Over 800 years of handling and damp storage, the wax seal melted or broke off this British Library exemplar, though the slit and seal cords remain clearly visible.',
    },
  },
  {
    id: 'werner_proclamation_german_empire_1871',
    weekTitle: 'Masterpiece Studio · The Birth of an Empire',
    title: 'The Proclamation of the German Empire (18 January 1871)',
    artist: 'Anton von Werner',
    artistDates: '1843–1915',
    date: '1885 (Friedrichsruh Version)',
    medium: 'Oil on canvas',
    location: 'Bismarck Museum, Friedrichsruh / Deutsches Historisches Museum, Berlin',
    dimensions: '167 cm × 202 cm',
    image: '/images/werner_versailles_1871_highres.jpg',
    curatorBadge: 'Prussian Realism · Imperial Foundation Monument',
    curatorHook:
      'Kaiser Wilhelm I is proclaimed German Emperor inside Louis XIV’s legendary Hall of Mirrors at Versailles following Prussia’s crushing defeat of France. Surrounded by a sea of cheering Prussian princes, marshals, and raised sabres, Chancellor Otto von Bismarck commands the exact visual center in dazzling white dress uniform.',
    thematicLinks: [
      'German Unification (1871) & Blood and Iron',
      'The Franco-Prussian War & The Legacy of Revanche',
      'The European Balance of Power & Encirclement Fears',
    ],
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Forensic Look',
        badge: 'Silent Observation',
        color: '#f59e0b',
        icon: 'fa-magnifying-glass',
        question:
          'Scan the hall from the raised royal dais to the floor: Notice who stands elevated with the Emperor versus who stands in the center of the hall. Count the raised helmets and sabres. Who is wearing a brilliant white uniform in the middle of a sea of dark blue officers, and why does your eye immediately lock onto him?',
        teacherHint:
          'Instruct pupils to identify Chancellor Otto von Bismarck in the pure white uniform of the White Cuirassiers.',
      },
      {
        step: 2,
        timeRange: '02:00 – 00:30',
        phaseName: 'Turn & Talk',
        badge: 'Paired Discussion',
        color: '#8b5cf6',
        icon: 'fa-comments',
        question:
          'Turn to your partner: Why did the Prussian army stage the coronation of the German Emperor inside the historic palace of Versailles near Paris rather than in Berlin? What lasting emotional impact did this deliberate humiliation have on French national pride?',
        teacherHint:
          'Guide students to connect this public coronation at Versailles directly to the French desire for "Revanche" and the annexation of Alsace-Lorraine.',
      },
      {
        step: 3,
        timeRange: '00:30 – 00:00',
        phaseName: 'Final Verdict',
        badge: 'Classroom Consensus',
        color: '#ef4444',
        icon: 'fa-gavel',
        question:
          'Discussion Prompt: Does Werner present the unification of Germany as a triumph of democratic national will, or as an autocratic military conquest achieved by Prussian "Blood and Iron"?',
        teacherHint:
          'Ask for mini-whiteboard responses noting the complete absence of civilian politicians or democratic representatives.',
      },
    ],
    detectiveRiddle: {
      title: 'The Curator’s Detective Challenge',
      riddle:
        'Spot the White Uniform: Why is Otto von Bismarck wearing the pure white dress uniform of the White Cuirassiers in this painting, when contemporary eyewitness records prove he actually wore a plain blue uniform on that cold January day in 1871?',
      reveal:
        'Artistic propaganda! Werner repainted the historic scene in 1885 as a 70th-birthday gift for Bismarck from the Prussian Royal Family. Kaiser Wilhelm I personally requested that Bismarck be clad in white so the "Iron Chancellor" would stand out as the luminous, indispensable political mastermind who forged the German Empire!',
    },
  },
  {
    id: 'orpen_signing_treaty_versailles_1919',
    weekTitle: 'Masterpiece Studio · The Peace Settlement',
    title: 'The Signing of Peace in the Hall of Mirrors, Versailles (28 June 1919)',
    artist: 'Sir William Orpen',
    artistDates: '1878–1931',
    date: '1919',
    medium: 'Oil on canvas',
    location: 'Imperial War Museum, London',
    dimensions: '152.4 cm × 127 cm',
    image: '/images/versailles_signing_1919_orpen.jpg',
    curatorBadge: 'Official War Art · Postwar Diplomatic Settlement',
    curatorHook:
      'Sir William Orpen’s monumental record of the signing of the Treaty of Versailles. The world’s most powerful statesmen—including Wilson, Clemenceau, and Lloyd George—sit dwarfed beneath the towering golden mirrors and gilded vaults of Louis XIV’s palace, while two German delegates bend forward to sign the dictated peace terms.',
    thematicLinks: [
      'The Paris Peace Conference & The Big Three (1919)',
      'The Treaty of Versailles, War Guilt & The "Diktat"',
      'From the Great War to the Origins of World War Two',
    ],
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Forensic Look',
        badge: 'Silent Observation',
        color: '#f59e0b',
        icon: 'fa-magnifying-glass',
        question:
          'Examine the scale of the room: Compare the small figures of the world leaders seated at the long table with the towering, cavernous mirrors and crystal chandeliers above them. Who are the two figures hunched forward signing the parchment, and why did Orpen make the politicians appear so tiny in comparison to the architecture?',
        teacherHint:
          'Point out Johannes Bell and Hermann Müller, the two isolated German representatives signing under duress.',
      },
      {
        step: 2,
        timeRange: '02:00 – 00:30',
        phaseName: 'Turn & Talk',
        badge: 'Paired Discussion',
        color: '#8b5cf6',
        icon: 'fa-comments',
        question:
          'Turn to your partner: The French government insisted on holding the signing ceremony in the Hall of Mirrors—the exact room where Germany was proclaimed an empire in 1871. What message was French Prime Minister Georges Clemenceau sending to the defeated German nation?',
        teacherHint:
          'Encourage students to discuss symmetry, revenge, and how the treaty sought to erase the humiliation of 1871.',
      },
      {
        step: 3,
        timeRange: '00:30 – 00:00',
        phaseName: 'Final Verdict',
        badge: 'Classroom Consensus',
        color: '#ef4444',
        icon: 'fa-gavel',
        question:
          'Discussion Prompt: Was Orpen celebrating the triumphant victory of the Allied democracies, or was he offering a cynical critique of vain politicians planting the seeds of another world war?',
        teacherHint:
          'Highlight Orpen’s disillusionment with the politicians who ignored the sacrifice of millions of dead soldiers.',
      },
    ],
    detectiveRiddle: {
      title: 'The Curator’s Detective Challenge',
      riddle:
        'Spot the Artist’s True Allegiance: Sir William Orpen was paid £3,000 (a small fortune) to paint this victory scene, but what did he do with his final commission painting of the peace conference?',
      reveal:
        'Orpen was so disgusted by the arrogance of the politicians at Versailles that he wiped out their portraits in his third official painting and replaced them with a simple, anonymous coffin draped in the Union Flag guarded by two ghostly soldiers in rags—titled "To the Unknown British Soldier in France". The Imperial War Museum initially refused to accept it!',
    },
  },
  {
    id: 'leete_kitchener_wants_you_1914',
    weekTitle: 'Art Spotlight · Recruitment & Propaganda',
    title: 'Lord Kitchener Wants You (5 September 1914)',
    artist: 'Alfred Leete',
    artistDates: '1882–1933',
    date: 'September 1914',
    medium: 'Lithograph recruitment poster print',
    location: 'Imperial War Museum, London / National Portrait Gallery',
    dimensions: '75 cm × 50 cm',
    image: '/images/great_war_part2/gw2_l1_b0_kitchener_wants_you_leete_1914.jpg',
    isArtwork: false,
    curatorBadge: 'WWI Propaganda · Mass Enlistment Icon',
    curatorHook:
      'The most influential wartime propaganda image ever designed: Field Marshal Lord Kitchener, British Secretary of State for War, staring hypnotically forward with an outstretched index finger demanding "YOUR COUNTRY NEEDS YOU". Over two million men volunteered in the opening months of the war.',
    thematicLinks: [
      'Recruitment, Enlistment & Pals Battalions (1914)',
      'Wartime Propaganda & The Psychological Home Front',
      'The Transition to Total War & Conscription (1916)',
    ],
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Forensic Look',
        badge: 'Silent Observation',
        color: '#f59e0b',
        icon: 'fa-magnifying-glass',
        question:
          'Look directly into Kitchener’s face: Notice his eyes, prominent handlebar moustache, Field Marshal cap, and massive foreshortened index finger pointing directly forward. Move your head slowly from side to side—what psychological optical illusion occurs with his gaze and finger?',
        teacherHint:
          'Explain how the foreshortened finger and forward gaze create the illusion of tracking the viewer wherever they stand.',
      },
      {
        step: 2,
        timeRange: '02:00 – 00:30',
        phaseName: 'Turn & Talk',
        badge: 'Paired Discussion',
        color: '#8b5cf6',
        icon: 'fa-comments',
        question:
          'Turn to your partner: Before conscription in 1916, Britain relied entirely on voluntary enlistment. Why did the recruitment committee choose a stern, military commander rather than King George V or elected Prime Minister Asquith?',
        teacherHint:
          'Emphasise Kitchener’s reputation as an incorruptible national hero and his early prediction of a long, costly war.',
      },
      {
        step: 3,
        timeRange: '00:30 – 00:00',
        phaseName: 'Final Verdict',
        badge: 'Classroom Consensus',
        color: '#ef4444',
        icon: 'fa-gavel',
        question:
          'Discussion Prompt: Was the runaway success of early British recruitment driven primarily by Kitchener’s intimidating image, or by patriotic peer pressure and the naive belief that the war would be over by Christmas?',
        teacherHint:
          'Debrief by contrasting the poster’s direct personal guilt with the excitement of "Pals Battalions".',
      },
    ],
    detectiveRiddle: {
      title: 'The Archival Detective Challenge',
      riddle:
        'Spot the Cover Story: This image is world-famous as an official government poster, but where did it actually appear first on 5 September 1914?',
      reveal:
        'It was not originally an official government poster at all! It first appeared as the cover illustration for "London Opinion", a popular weekly satirical entertainment and gossip magazine priced at one penny. The Parliamentary Recruiting Committee recognised its extraordinary psychological power and licensed it for street billboards across the British Empire, inspiring America’s famous Uncle Sam poster!',
    },
  },
  {
    id: 'kealey_women_say_go_1915',
    weekTitle: 'Art Spotlight · The Home Front',
    title: 'Women of Britain Say "GO!" (1915)',
    artist: 'E.J. Kealey',
    artistDates: 'fl. 1914–1918',
    date: '1915',
    medium: 'Lithograph recruitment poster print',
    location: 'Parliamentary Recruiting Committee Poster No. 75 / Imperial War Museum',
    dimensions: '76 cm × 51 cm',
    image: '/images/gw_women_say_go.jpg',
    isArtwork: false,
    curatorBadge: 'WWI Propaganda · Gender & Conscription Pressure',
    curatorHook:
      'A masterclass in domestic psychological pressure: a mother holding her young boy’s shoulder and an older woman look out from a cottage window as columns of British soldiers march away to the front. Published by the Parliamentary Recruiting Committee in 1915 as voluntary enlistment began to dry up.',
    thematicLinks: [
      'Propaganda & Domestic Guilt in Wartime Britain',
      'Changing Gender Roles & Women’s War Work',
      'The Failure of Voluntary Enlistment & Conscription (1916)',
    ],
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Forensic Look',
        badge: 'Silent Observation',
        color: '#f59e0b',
        icon: 'fa-magnifying-glass',
        question:
          'Scan the window frame and the landscape: Observe the mother holding her young son’s shoulder while an older woman clenches her hands in resolve. Trace the line of marching soldiers disappearing over the sunlit rolling hill. What emotional contrast is created between the safe domestic room and the distant military front?',
        teacherHint:
          'Direct pupils to notice how the cottage interior is framed as safe and sheltered, while the men outside are marching to face danger.',
      },
      {
        step: 2,
        timeRange: '02:00 – 00:30',
        phaseName: 'Turn & Talk',
        badge: 'Paired Discussion',
        color: '#8b5cf6',
        icon: 'fa-comments',
        question:
          'Turn to your partner: This poster was designed specifically for men who had hesitated to volunteer. How does the slogan "Women of Britain Say GO!" weaponise female approval, family honour, and guilt against civilian men staying at home?',
        teacherHint:
          'Encourage students to connect this to the White Feather movement and public shaming of eligible civilian men.',
      },
      {
        step: 3,
        timeRange: '00:30 – 00:00',
        phaseName: 'Final Verdict',
        badge: 'Classroom Consensus',
        color: '#ef4444',
        icon: 'fa-gavel',
        question:
          'Discussion Prompt: Does this poster prove that British women enthusiastically wanted their husbands and sons to fight, or was it coercive state propaganda exploiting family loyalty to delay compulsory conscription?',
        teacherHint:
          'Conclude by showing how voluntary recruitment collapsed in late 1915 despite posters like this, forcing the 1916 Military Service Act.',
      },
    ],
    detectiveRiddle: {
      title: 'The Archival Detective Challenge',
      riddle:
        'Spot the Social Class Clue: Look at the clothing, hair, curtains, and neat interior of the cottage window. What specific social class was this poster targeting, and why?',
      reveal:
        'The figures represent the respectable, working-class and lower-middle-class British household. By mid-1915, upper-class university men had already enlisted as officers in huge numbers; the British government urgently needed working-class factory workers, shop assistants, and clerks to fill the ranks of Kitchener’s New Armies before compulsory conscription became inevitable in 1916!',
    },
  },
  {
    id: 'parallel_cme_1948_haifa_galilee',
    kind: 'parallel_witness',
    weekTitle: 'Parallel Witness · Conflict in the Middle East',
    title: '1948–1949: Arrival at Haifa & Flight in Galilee',
    artist: 'Parallel Witness · Archival Diptych',
    artistDates: '',
    date: '1948–1949',
    medium: 'Paired Archival Photographs',
    location: 'Israel GPO & US Federal Archives (Public Domain)',
    dimensions: 'Archival Diptych',
    image: '/units/cme_new/assets/jewish_immigrants_haifa_1949.jpg',
    imageB: '/images/cme_palestinian_refugees_1948.jpg',
    isArtwork: false,
    curatorBadge: 'GCSE Conflict in the Middle East · Dual Perspectives',
    curatorHook:
      'One war, two opposite journeys: arrival into citizenship at Haifa alongside displacement in Galilee.',
    thematicLinks: [
      'The 1948–49 Arab-Israeli War & Statehood',
      'Palestinian Displacement (Al-Nakba) & UNRWA',
      'Law of Return (1950) & Absentee Property Law (1950)',
    ],
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Silent Close Look',
        badge: 'Solemn Observation',
        color: '#94a3b8',
        icon: 'fa-magnifying-glass',
        question:
          'Look silently at both photographs side by side: notice what ordinary families are stepping toward on the left, and what they are carrying away on the right.',
        teacherHint:
          'Direct pupils to notice the Hebrew Welcome banner at Haifa and the abandoned lorry and rope-tied bundles in Galilee.',
      },
      {
        step: 2,
        timeRange: '02:00 – 00:30',
        phaseName: 'Joint Analysis',
        badge: 'Paired Historical Thinking',
        color: '#38bdf8',
        icon: 'fa-comments',
        question:
          'Working together as historians, identify one existential hope or fear visible in Haifa (Lens 1) and one in Galilee (Lens 2). Why did those two realities make postwar compromise over land and return so difficult?',
        teacherHint:
          'Keep pupils in third-person causal analysis rather than debating sides.',
      },
      {
        step: 3,
        timeRange: '00:30 – 00:00',
        phaseName: 'Paper 2 Bridge',
        badge: 'Consequences & Significance',
        color: '#fbbf24',
        icon: 'fa-pen-nib',
        question:
          'Explain two lasting consequences of the 1948–49 war using both photographs alongside the 1950 Law of Return and the 1950 Absentee Property Law.',
        teacherHint:
          'Connect Haifa absorption of European and Mizrahi refugees with Palestinian statelessness in UNRWA camps.',
      },
    ],
    detectiveRiddle: {
      title: 'Paired Archival Focus',
      riddle:
        'Look closely at the building behind the Haifa crowds and the ditch beside the Galilee road: how do those two details explain 1948?',
      reveal:
        'At Haifa, the Hebrew banner ‘Bruchim HaBaim’ (Welcome) marks open sovereign refuge after the Shoah and British blockades; in Galilee, the abandoned lorry and rope-tied bundles show families fleeing sudden wartime upheaval and later barred from return under the 1950 Absentee Property Law.',
    },
  },
  {
    id: 'parallel_cme_1950_two_tent_cities',
    kind: 'parallel_witness',
    weekTitle: 'Parallel Witness · Conflict in the Middle East',
    title: '1948–1950: Two Tent Cities on the Sand',
    artist: 'Parallel Witness · Archival Diptych',
    artistDates: '',
    date: '1948–1950',
    medium: 'Paired Archival Photographs',
    location: 'UNRWA Archives & Israel GPO (Public Domain)',
    dimensions: 'Archival Diptych',
    image: '/images/nakba_unrwa_khan_younis_1948.jpg',
    imageB: '/images/cme_plate_beit_lid_maabara_1950.jpg',
    isArtwork: false,
    curatorBadge: 'GCSE Conflict in the Middle East · Dual Perspectives',
    curatorHook:
      'Nearly identical canvas tents on the same coast — one hardened into statelessness, the other absorbed into citizenship.',
    thematicLinks: [
      'UNRWA Refugee Camps & Palestinian Statelessness',
      'Israeli Ma’abarot Transit Camps & The 1950 Law of Return',
      'Mizrahi & Sephardi Jewish Exodus from Arab States',
    ],
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Silent Close Look',
        badge: 'Solemn Observation',
        color: '#94a3b8',
        icon: 'fa-magnifying-glass',
        question:
          'Look silently at both tent cities side by side: notice the canvas tents behind the children, and look for what is being built on the horizon.',
        teacherHint:
          'Direct pupils to spot the faded UN stencil on the Khan Yunis tent (left) and the permanent corrugated huts rising behind Beit Lid (right).',
      },
      {
        step: 2,
        timeRange: '02:00 – 00:30',
        phaseName: 'Joint Analysis',
        badge: 'Paired Historical Thinking',
        color: '#38bdf8',
        icon: 'fa-comments',
        question:
          'Working together as historians, explain why families living under almost identical canvas tents faced completely different legal futures after 1950.',
        teacherHint:
          'Guide pupils to contrast the 1950 Absentee Property Law and Arab states withholding citizenship against the 1950 Law of Return.',
      },
      {
        step: 3,
        timeRange: '00:30 – 00:00',
        phaseName: 'Paper 2 Bridge',
        badge: 'Consequences & Significance',
        color: '#fbbf24',
        icon: 'fa-pen-nib',
        question:
          'Explain why permanent refugee camps in Gaza and rapid immigrant absorption in Israel reshaped border security before the 1956 Suez Crisis.',
        teacherHint:
          'Link stateless camps in Gaza to fedayeen raids and Israeli reprisals such as the 1955 Gaza Raid.',
      },
    ],
    detectiveRiddle: {
      title: 'Paired Archival Focus',
      riddle:
        'Look closely at the sloped tent fabric on the left and the far-right horizon of the right photograph: what quiet clue separates these two camps?',
      reveal:
        'On the left, the UN-stencilled tent marks international relief for stateless Palestinian refugees barred from return; on the right, corrugated huts behind Beit Lid show temporary transit camps emptying into permanent citizenship.',
    },
  },
  {
    id: 'parallel_cme_1967_wall_and_bridge',
    kind: 'parallel_witness',
    weekTitle: 'Parallel Witness · Conflict in the Middle East',
    title: '1967: The Wall & The Broken Bridge',
    artist: 'Parallel Witness · Archival Diptych',
    artistDates: '',
    date: 'June 1967',
    medium: 'Paired Archival Photographs',
    location: 'Israel GPO (CC BY-SA 4.0) & Wikimedia Commons / UNRWA (Public Domain)',
    dimensions: 'Archival Diptych',
    image: '/images/rabbi_goren_shofar_western_wall_1967.jpg',
    imageB: '/images/cme_new/kt2/cme_parallel_allenby_bridge_1967.jpg',
    isArtwork: false,
    curatorBadge: 'GCSE Conflict in the Middle East · Dual Perspectives',
    curatorHook:
      'Six days in June 1967: the shofar sounding beneath the Western Wall alongside a second wave of Palestinian flight across the bombed Allenby Bridge.',
    thematicLinks: [
      'The Six-Day War (5–10 June 1967) & East Jerusalem',
      'Al-Naksa (The Setback) & 300,000+ Displaced Palestinians',
      'Occupied Territories & UN Security Council Resolution 242',
    ],
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Silent Close Look',
        badge: 'Solemn Observation',
        color: '#94a3b8',
        icon: 'fa-magnifying-glass',
        question:
          'Look silently at both June 1967 photographs: notice the sacred objects held beside the soldiers on the left, and what families are carrying across the river on the right.',
        teacherHint:
          'Point out Chief Chaplain Rabbi Shlomo Goren blowing the shofar while cradling a Torah scroll among helmeted paratroopers at the Western Wall, and the man carrying an elderly woman across planks over the bombed Allenby Bridge.',
      },
      {
        step: 2,
        timeRange: '02:00 – 00:30',
        phaseName: 'Joint Analysis',
        badge: 'Paired Historical Thinking',
        color: '#38bdf8',
        icon: 'fa-comments',
        question:
          'Working together as historians, why did June 1967 make ‘Land for Peace’ under UN Resolution 242 far harder to achieve than diplomats hoped?',
        teacherHint:
          'Connect Israeli existential relief and sacred attachment to Jerusalem with Palestinian shock over occupation and second displacement.',
      },
      {
        step: 3,
        timeRange: '00:30 – 00:00',
        phaseName: 'Paper 2 Bridge',
        badge: 'Consequences & Significance',
        color: '#fbbf24',
        icon: 'fa-pen-nib',
        question:
          'Explain the importance of the Six-Day War for both Israeli territorial security and the rise of independent Palestinian nationalism under the PLO.',
        teacherHint:
          'Link Israeli control of East Jerusalem, the West Bank, Gaza, Sinai, and the Golan to the Khartoum Three No’s and the growth of Fatah/PLO.',
      },
    ],
    detectiveRiddle: {
      title: 'Paired Archival Focus',
      riddle:
        'Look at the two sacred objects in Rabbi Goren’s hands on the left and the narrow wooden planks on the right: what contrast binds both frames to the same week?',
      reveal:
        'At the Western Wall, the shofar and Torah scroll amid netted combat helmets capture religious awe and existential relief; on the Allenby Bridge, wooden planks over bombed steel girders capture families forced into a second exile across the Jordan River.',
    },
  },
  {
    id: 'parallel_cme_1982_border_children',
    kind: 'parallel_witness',
    weekTitle: 'Parallel Witness · Conflict in the Middle East',
    title: '1981–1982: Rubble & Shelter on the Northern Border',
    artist: 'Parallel Witness · Archival Diptych',
    artistDates: '',
    date: '1981–1982',
    medium: 'Paired Archival Photographs',
    location: 'UNRWA Archives (CC BY-SA 3.0 IGO) & Dan Hadani Archive, NLI (CC BY 4.0)',
    dimensions: 'Archival Diptych',
    image: '/images/cme_new/kt3/cme_l10_banner_ein_el_hilweh_children_1982.jpg',
    imageB: '/images/cme_new/kt3/cme_parallel_kiryat_shmona_shelter_1981.jpg',
    isArtwork: false,
    curatorBadge: 'GCSE Conflict in the Middle East · Dual Perspectives',
    curatorHook:
      'Children caught on either side of the Lebanese-Israeli border war: flattened homes in Sidon and underground bunks in Kiryat Shmona.',
    thematicLinks: [
      'PLO Cross-Border Attacks & Northern Galilee Shelters',
      'Operation Peace for Galilee (June 1982) & Siege of Beirut',
      'Civilian Toll in Lebanon & The Sabra and Shatila Massacres',
    ],
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Silent Close Look',
        badge: 'Solemn Observation',
        color: '#94a3b8',
        icon: 'fa-magnifying-glass',
        question:
          'Look silently at both photographs of children side by side: notice what surrounds them in Sidon on the left, and in Kiryat Shmona on the right.',
        teacherHint:
          'Highlight the silhouetted children framed by a shattered wall watching a bulldozer (left) and the barefoot toddler playing beneath concrete shelter bunk beds (right).',
      },
      {
        step: 2,
        timeRange: '02:00 – 00:30',
        phaseName: 'Joint Analysis',
        badge: 'Paired Historical Thinking',
        color: '#38bdf8',
        icon: 'fa-comments',
        question:
          'Working together as historians, explain how cross-border violence escalated from Katyusha raids on Galilee into Israel’s full 1982 invasion of Lebanon.',
        teacherHint:
          'Ensure pupils recognise both real northern Israeli civilian fear and the far larger scale of devastation and loss of life across Lebanon.',
      },
      {
        step: 3,
        timeRange: '00:30 – 00:00',
        phaseName: 'Paper 2 Bridge',
        badge: 'Consequences & Significance',
        color: '#fbbf24',
        icon: 'fa-pen-nib',
        question:
          'Explain two major consequences of the 1982 Israeli invasion of Lebanon for the PLO, Lebanese civilians, and Israel itself.',
        teacherHint:
          'Connect PLO evacuation to Tunis, the Sabra and Shatila massacres and Kahan Commission, and the emergence of Hezbollah in southern Lebanon.',
      },
    ],
    detectiveRiddle: {
      title: 'Paired Archival Focus',
      riddle:
        'Why do the framing walls in both photographs tell the story of ordinary childhood along the Lebanese border?',
      reveal:
        'In Sidon, shattered concrete and a bulldozer show refugee homes flattened during the 1982 invasion; in Kiryat Shmona, underground concrete walls and metal bunk beds show families living below ground under rocket threat.',
    },
  },
  {
    id: 'parallel_cme_1994_oslo_prayer_candles',
    kind: 'parallel_witness',
    weekTitle: 'Parallel Witness · Conflict in the Middle East',
    title: '1994–1995: Prayer & Candlelight — Extremists Against Oslo',
    artist: 'Parallel Witness · Archival Diptych',
    artistDates: '',
    date: '1994–1995',
    medium: 'Paired Archival Photographs',
    location: 'Dan Hadani Archive, NLI (CC BY 4.0) & Israel GPO (CC BY-SA 3.0)',
    dimensions: 'Archival Diptych',
    image: '/images/cme_new/kt3/cme_parallel_jerusalem_prayer_feb1994.jpg',
    imageB: '/images/cme_plate_rabin_memorial_candles_1995.jpg',
    isArtwork: false,
    curatorBadge: 'GCSE Conflict in the Middle East · Dual Perspectives',
    curatorHook:
      'Solemn prayer in Jerusalem after Hebron and candlelight in Tel Aviv after Rabin’s murder as extremists on both sides attacked Oslo.',
    thematicLinks: [
      'Oslo I (1993) & Oslo II Areas A, B, and C (1995)',
      '1994 Hebron Ibrahimi Mosque Massacre & Settlement Expansion',
      'Hamas Suicide Bombings & Assassination of Yitzhak Rabin (1995)',
    ],
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Silent Close Look',
        badge: 'Solemn Observation',
        color: '#94a3b8',
        icon: 'fa-magnifying-glass',
        question:
          'Look silently at both colour photographs of ordinary civilians gathered in mourning: notice the courtyard in Jerusalem on the left and the square in Tel Aviv on the right.',
        teacherHint:
          'Draw attention to the scaffolding around the Dome of the Rock on 25 February 1994 and the Hebrew ‘Yes to Peace, No to Violence’ banner above the Tel Aviv candles.',
      },
      {
        step: 2,
        timeRange: '02:00 – 00:30',
        phaseName: 'Joint Analysis',
        badge: 'Paired Historical Thinking',
        color: '#38bdf8',
        icon: 'fa-comments',
        question:
          'Working together as historians, explain how extremist violence on both sides—alongside unresolved issues like settlements and borders—undermined Oslo between 1993 and 1995.',
        teacherHint:
          'Balance Baruch Goldstein’s 1994 Hebron massacre and Oslo II fragmentation with Hamas bus bombings and Yigal Amir’s 1995 murder of Rabin.',
      },
      {
        step: 3,
        timeRange: '00:30 – 00:00',
        phaseName: 'Paper 2 Bridge',
        badge: 'Consequences & Significance',
        color: '#fbbf24',
        icon: 'fa-pen-nib',
        question:
          'Explain the importance of the assassination of Yitzhak Rabin and extremist violence in 1994–1995 for the collapse of trust in the Oslo peace process.',
        teacherHint:
          'Link deferred final-status issues (Jerusalem, refugees, borders, settlements) with the shock of both Hebron 1994 and Tel Aviv 1995.',
      },
    ],
    detectiveRiddle: {
      title: 'Paired Archival Focus',
      riddle:
        'Look at the scaffolding on the left and the white banner above the crowd on the right: what tragic irony do they share?',
      reveal:
        'Both images capture fragile rebuilding struck by extremists: Palestinians praying beneath a dome under restoration hours after Baruch Goldstein’s Hebron massacre, and Israelis mourning Rabin beneath the peace-rally banner ‘Yes to Peace, No to Violence’.',
    },
  },
  {
    id: 'parallel_cw_1948_berlin_blockade',
    kind: 'parallel_witness',
    weekTitle: 'Parallel Witness · Superpower Relations & the Cold War',
    title: '1948–1949: Tempelhof Airlift & Soviet-Sector Currency Queues',
    artist: 'Parallel Witness · Archival Diptych',
    artistDates: '',
    date: '1948–1949',
    medium: 'Paired Archival Photographs',
    location: 'USAF / NARA (Public Domain) & Bundesarchiv (CC BY-SA 3.0 de)',
    dimensions: 'Archival Diptych',
    image: '/images/cold_war/berlin_airlift_c54_tempelhof.jpg',
    imageB: '/images/gcse_cold_war/kt1/cw_parallel_east_berlin_currency_1948.jpg',
    isArtwork: false,
    curatorBadge: 'GCSE Superpower Relations & the Cold War · Dual Perspectives',
    curatorHook:
      'One ruined city in 1948: American supply planes roaring over Tempelhof rubble while East Berliners queued under police watch for Soviet-stamped banknotes.',
    thematicLinks: [
      'Bizonia, Trizonia & The June 1948 Currency Reforms',
      'Operation Vittles & The Berlin Airlift (1948–49)',
      'Formation of NATO, FRG & GDR (1949)',
    ],
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Silent Close Look',
        badge: 'Solemn Observation',
        color: '#94a3b8',
        icon: 'fa-magnifying-glass',
        question:
          'Look silently at both Berlin streets side by side: notice where the West Berlin children are standing and looking on the left, and who stands beside the East Berlin pavement queue on the right.',
        teacherHint:
          'Draw attention to the C-54 landing gear above the rubble heap on the left and the Berliner Stadtkontor sign and uniformed police officers on the right.',
      },
      {
        step: 2,
        timeRange: '02:00 – 00:30',
        phaseName: 'Joint Analysis',
        badge: 'Paired Historical Thinking',
        color: '#38bdf8',
        icon: 'fa-comments',
        question:
          'Working together as historians, explain how the June 1948 currency split and Soviet blockade reshaped ordinary daily life on both sides of Berlin before any wall existed.',
        teacherHint:
          'Connect the Deutschmark vs Ostmark currency clash to Stalin cutting road, rail, and canal routes and Truman ordering Operation Vittles.',
      },
      {
        step: 3,
        timeRange: '00:30 – 00:00',
        phaseName: 'Paper 2 Bridge',
        badge: 'Consequences & Significance',
        color: '#fbbf24',
        icon: 'fa-pen-nib',
        question:
          'Explain two lasting consequences of the 1948–49 Berlin Crisis for Germany and superpower military alliances.',
        teacherHint:
          'Link Western airlift survival to NATO (April 1949), the creation of the FRG and GDR (1949), and later Soviet formation of the Warsaw Pact (1955).',
      },
    ],
    detectiveRiddle: {
      title: 'Paired Archival Focus',
      riddle:
        'Spot the two signs of control: look at the aircraft fuselage on the left and the storefront signs on the right. How do they explain June 1948?',
      reveal:
        'At Tempelhof, the USAF Troop Carrier C-54 shows massive Western air logistics overcoming Stalin’s blockade; in East Berlin, the Berliner Stadtkontor sign beneath scarred Commerzbank lettering shows Soviet authorities enforcing their own currency reform under armed watch.',
    },
  },
  {
    id: 'parallel_cw_1956_hungarian_uprising',
    kind: 'parallel_witness',
    weekTitle: 'Parallel Witness · Superpower Relations & the Cold War',
    title: '1956: Hungarian Insurgent & Soviet Armour at Corvin köz',
    artist: 'Parallel Witness · Archival Diptych',
    artistDates: '',
    date: 'October–November 1956',
    medium: 'Paired Archival Photographs',
    location: 'Fortepan Community Archive (CC BY-SA 3.0)',
    dimensions: 'Archival Diptych',
    image: '/images/gcse_cold_war/kt1/cw_parallel_budapest_insurgent_1956.jpg',
    imageB: '/images/gcse_cold_war/kt1/cw_parallel_budapest_corvin_aftermath_1956.jpg',
    isArtwork: false,
    curatorBadge: 'GCSE Superpower Relations & the Cold War · Dual Perspectives',
    curatorHook:
      'One armed citizen in a beret beside a Soviet heavy tank, paired with the shattered Budapest boulevard where Operation Whirlwind crushed the revolt.',
    thematicLinks: [
      'Khrushchev’s Secret Speech & Imre Nagy’s Reforms (1956)',
      'Operation Whirlwind: Soviet Invasion of Hungary (4 Nov 1956)',
      'Western Inaction, Suez & Satellite Limits',
    ],
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Silent Close Look',
        badge: 'Solemn Observation',
        color: '#94a3b8',
        icon: 'fa-magnifying-glass',
        question:
          'Look silently at both Budapest photographs: notice the fighter’s civilian clothing and single rifle beside the giant tank on the left, and the wrecked vehicles along the boulevard on the right.',
        teacherHint:
          'Point out the Dohánybolt kiosk and rubble behind the fighter on the left and ISU-152 assault gun 196 and shell-scarred flats on the right.',
      },
      {
        step: 2,
        timeRange: '02:00 – 00:30',
        phaseName: 'Joint Analysis',
        badge: 'Paired Historical Thinking',
        color: '#38bdf8',
        icon: 'fa-comments',
        question:
          'Working together as historians, what do these two images reveal about both the fierce determination of Hungarian rebels and why Moscow still crushed the uprising?',
        teacherHint:
          'Balance street courage around Corvin köz with Soviet refusal to allow Warsaw Pact withdrawal and the absence of US/NATO intervention during Suez.',
      },
      {
        step: 3,
        timeRange: '00:30 – 00:00',
        phaseName: 'Paper 2 Bridge',
        badge: 'Consequences & Significance',
        color: '#fbbf24',
        icon: 'fa-pen-nib',
        question:
          'Explain two major consequences of the 1956 Hungarian Uprising for Eastern Europe and Khrushchev’s authority.',
        teacherHint:
          'Connect ~2,500 Hungarian deaths, 200,000 refugees, Kádár’s repression, Nagy’s execution (1958), and proof that the West would not roll back communism inside the Soviet sphere.',
      },
    ],
    detectiveRiddle: {
      title: 'Paired Archival Focus',
      riddle:
        'Look at the white number 196 on the assault gun and the shattered apartment windows above: what does Corvin köz prove about November 1956?',
      reveal:
        'Corvin köz saw intense urban resistance capable of disabling heavy Soviet ISU-152 assault guns, yet Operation Whirlwind unleashed overwhelming firepower across residential streets while NATO stayed out.',
    },
  },
  {
    id: 'parallel_cw_1961_berlin_wall',
    kind: 'parallel_witness',
    weekTitle: 'Parallel Witness · Superpower Relations & the Cold War',
    title: 'August 1961: Armed Border Line & Stopped West Berliners at Brandenburg Gate',
    artist: 'Parallel Witness · Archival Diptych',
    artistDates: '',
    date: 'August 1961',
    medium: 'Paired Archival Photographs',
    location: 'Bundesarchiv (CC BY-SA 3.0 de) & CIA / NARA (Public Domain)',
    dimensions: 'Archival Diptych',
    image: '/images/gcse_cold_war/kt2/cw_parallel_kampfgruppen_wall_1961.jpg',
    imageB: '/images/gcse_cold_war/kt2/cw_parallel_west_berliners_wall_1961.jpg',
    isArtwork: false,
    curatorBadge: 'GCSE Superpower Relations & the Cold War · Dual Perspectives',
    curatorHook:
      'Same landmark, opposite sides in August 1961: armed East German militia sealing the border while stunned West Berliners halted before the Achtung sign.',
    thematicLinks: [
      'East German Refugee Crisis & Brain Drain (1949–61)',
      'Vienna Summit (June 1961) & Construction of the Berlin Wall (13 Aug 1961)',
      'Checkpoint Charlie Standoff & Kennedy’s 1963 Speech',
    ],
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Silent Close Look',
        badge: 'Solemn Observation',
        color: '#94a3b8',
        icon: 'fa-magnifying-glass',
        question:
          'Look silently at both Brandenburg Gate views: notice the weapons and armoured trucks facing west on the left, and the halted cars and crowd facing east on the right.',
        teacherHint:
          'Highlight the drum-magazine submachine guns and water-cannon trucks on the left, and the "Achtung" warning board and blocked traffic on the right.',
      },
      {
        step: 2,
        timeRange: '02:00 – 00:30',
        phaseName: 'Joint Analysis',
        badge: 'Paired Historical Thinking',
        color: '#38bdf8',
        icon: 'fa-comments',
        question:
          'Working together as historians, why did Walter Ulbricht and Nikita Khrushchev seal Berlin on 13 August 1961 — and why did President Kennedy choose not to tear the barrier down by force?',
        teacherHint:
          'Link the 2.7 million refugee brain drain and Vienna ultimatum to Kennedy’s relief that a physical wall avoided nuclear escalation over West Berlin.',
      },
      {
        step: 3,
        timeRange: '00:30 – 00:00',
        phaseName: 'Paper 2 Bridge',
        badge: 'Consequences & Significance',
        color: '#fbbf24',
        icon: 'fa-pen-nib',
        question:
          'Explain the importance of the construction of the Berlin Wall (1961) for superpower relations and ordinary Berliners.',
        teacherHint:
          'Balance stabilisation of the Berlin crisis (leading after Checkpoint Charlie to Kennedy’s 1963 speech) against 28 years of family separation and deaths at the Wall.',
      },
    ],
    detectiveRiddle: {
      title: 'Paired Archival Focus',
      riddle:
        'Look behind the militia on the left and past the "Achtung" sign on the right: what shared silhouette proves both cameras stood yards apart?',
      reveal:
        'The columns of the Brandenburg Gate appear on both sides of the divide — guarded on the east by armed Kampfgruppen and water-cannon trucks, and blocked from the west as lorries sealed every arch.',
    },
  },
  {
    id: 'parallel_cw_1962_cuban_missile_crisis',
    kind: 'parallel_witness',
    weekTitle: 'Parallel Witness · Superpower Relations & the Cold War',
    title: 'October–November 1962: Street Protests in London & Naval Quarantine at Sea',
    artist: 'Parallel Witness · Archival Diptych',
    artistDates: '',
    date: 'October–November 1962',
    medium: 'Paired Archival Photographs',
    location: 'Wikimedia Commons (CC BY 2.0) & US Navy / NARA (Public Domain)',
    dimensions: 'Archival Diptych',
    image: '/images/gcse_cold_war/kt2/cw_parallel_hyde_park_protest_1962.jpg',
    imageB: '/images/cold_war/cuba_uss_barry_anosov_1962.jpg',
    isArtwork: false,
    curatorBadge: 'GCSE Superpower Relations & the Cold War · Dual Perspectives',
    curatorHook:
      'Public dread on London grass alongside a US Navy patrol bomber and destroyer shadowing a Soviet missile freighter across the open sea.',
    thematicLinks: [
      'U-2 Discovery & Kennedy’s Naval Quarantine (Oct 1962)',
      'The Thirteen Days & Secret Turkey Missile Deal',
      'The Moscow–Washington Hotline & Limited Test Ban Treaty (1963)',
    ],
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Silent Close Look',
        badge: 'Solemn Observation',
        color: '#94a3b8',
        icon: 'fa-magnifying-glass',
        question:
          'Look silently at both photographs side by side: read the hand-painted placards in Hyde Park on the left, and notice how close the American patrol plane and destroyer are to the Soviet ship on the right.',
        teacherHint:
          'Point out "Hands Off Cuba" in London (demonstrating global civilian fear even inside NATO) and the tarped missile transporters on Metallurg Anosov below the P-3A Orion.',
      },
      {
        step: 2,
        timeRange: '02:00 – 00:30',
        phaseName: 'Joint Analysis',
        badge: 'Paired Historical Thinking',
        color: '#38bdf8',
        icon: 'fa-comments',
        question:
          'Working together as historians, how did Kennedy’s naval quarantine allow the superpowers to step back from nuclear war without humiliating Khrushchev publicly?',
        teacherHint:
          'Connect the non-invasion pledge and secret Jupiter missile trade in Turkey with the visible, orderly withdrawal aboard Soviet vessels like Metallurg Anosov.',
      },
      {
        step: 3,
        timeRange: '00:30 – 00:00',
        phaseName: 'Paper 2 Bridge',
        badge: 'Consequences & Significance',
        color: '#fbbf24',
        icon: 'fa-pen-nib',
        question:
          'Explain two major consequences of the Cuban Missile Crisis (1962) for superpower relations between 1963 and 1968.',
        teacherHint:
          'Link the Thirteen Days brinkmanship to the 1963 Hotline, 1963 Limited Test Ban Treaty, 1968 Nuclear Non-Proliferation Treaty, and Khrushchev’s eventual fall in 1964.',
      },
    ],
    detectiveRiddle: {
      title: 'Paired Archival Focus',
      riddle:
        'Look at the red pointing hand on the left placard and the tail number on the Navy plane on the right: what shared crisis links London and the Atlantic?',
      reveal:
        'In October 1962, ordinary citizens in allied Britain feared Kennedy’s blockade could trigger nuclear war; weeks later on 9 November, US Navy Orion 150497 and USS Barry confirmed Soviet missile equipment leaving Cuba peacefully.',
    },
  },
  {
    id: 'parallel_cw_1989_fall_of_wall',
    kind: 'parallel_witness',
    weekTitle: 'Parallel Witness · Superpower Relations & the Cold War',
    title: 'November 1989: Crossing Bornholmer Straße & Night at Checkpoint Charlie',
    artist: 'Parallel Witness · Archival Diptych',
    artistDates: '',
    date: '10–18 November 1989',
    medium: 'Paired Archival Photographs',
    location: 'Bundesarchiv (CC BY-SA 3.0 de)',
    dimensions: 'Archival Diptych',
    image: '/images/gcse_cold_war/kt3/cw_parallel_bornholmer_crossing_1989.jpg',
    imageB: '/images/gcse_cold_war/kt3/cw_parallel_checkpoint_charlie_1989.jpg',
    isArtwork: false,
    curatorBadge: 'GCSE Superpower Relations & the Cold War · Dual Perspectives',
    curatorHook:
      'Trabants rolling beneath a "Test the West!" banner at Bornholmer Straße alongside midnight pedestrians walking past Checkpoint Charlie’s open gate.',
    thematicLinks: [
      'Gorbachev’s Sinatra Doctrine & Peaceful 1989 Revolutions',
      'Fall of the Berlin Wall (9 November 1989)',
      'German Reunification (1990) & Dissolution of the USSR (1991)',
    ],
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Silent Close Look',
        badge: 'Solemn Observation',
        color: '#94a3b8',
        icon: 'fa-magnifying-glass',
        question:
          'Look silently at both November 1989 crossings: notice the hand-painted banner above the Trabant on the left, and the open mesh gate beside the Allied cabin on the right.',
        teacherHint:
          'Point out the "Test the West!" banner and pedestrian bridge at Bornholmer Straße and the four-language "American Sector" board at Checkpoint Charlie.',
      },
      {
        step: 2,
        timeRange: '02:00 – 00:30',
        phaseName: 'Joint Analysis',
        badge: 'Paired Historical Thinking',
        color: '#38bdf8',
        icon: 'fa-comments',
        question:
          'Working together as historians, why did the Berlin border collapse peacefully in November 1989 when protests in 1953, 1956, and 1968 had all been met with Soviet tanks?',
        teacherHint:
          'Connect Gorbachev’s refusal to enforce the Brezhnev Doctrine (the Sinatra Doctrine) with mass grassroots pressure in Leipzig, East Berlin, and across Eastern Europe.',
      },
      {
        step: 3,
        timeRange: '00:30 – 00:00',
        phaseName: 'Paper 2 Bridge',
        badge: 'Consequences & Significance',
        color: '#fbbf24',
        icon: 'fa-pen-nib',
        question:
          'Explain why the fall of the Berlin Wall (November 1989) led rapidly to the end of the Warsaw Pact and the Soviet Union by 1991.',
        teacherHint:
          'Link German reunification (October 1990) and collapse of East German/Eastern European communist parties to the dissolution of the Warsaw Pact (July 1991) and USSR (December 1991).',
      },
    ],
    detectiveRiddle: {
      title: 'Paired Archival Focus',
      riddle:
        'Compare Station 3 (1961) with the white sector sign and open gate on the right: what changed between August 1961 and November 1989?',
      reveal:
        'In 1961 armed militia and tanks sealed the city; by November 1989 the exact same Allied sector sign and Checkpoint Charlie cabin stood beside open gates as Berliners strolled freely across the boundary.',
    },
  },
  {
    id: 'compare_armada_1588_vs_1796',
    kind: 'compare_canvas',
    weekTitle: 'Compare the Canvas · 1588 vs 1796',
    title: 'Armada 1588 vs 1796: Court Myth vs War Drama',
    artist: 'George Gower (c.1588) vs Philip James de Loutherbourg (1796)',
    artistDates: '',
    date: 'c. 1588 & 1796',
    medium: 'Oil on oak panel & Oil on canvas',
    location: 'National Maritime Museum, Greenwich / Woburn Abbey Collection',
    dimensions: 'Side-by-Side Comparison Diptych',
    image: '/images/eee/iconic/elizabeth_i_armada_portrait_woburn_hires.jpg',
    imageB: '/images/battle_of_gravelines_1588.jpg',
    curatorBadge: 'Compare the Canvas · Interpretations & Provenance',
    curatorHook:
      'Place Elizabeth’s calm 1588 court portrait beside Loutherbourg’s blazing 1796 sea battle — two rival memories of the same victory.',
    thematicLinks: [
      '1588 Elizabethan Court Propaganda & Divine Deliverance',
      '1796 Georgian War Drama & French Invasion Scare',
      'Provenance, Purpose & Historical Interpretations',
    ],
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Forensic Look',
        badge: 'Side-by-Side',
        color: '#f59e0b',
        icon: 'fa-magnifying-glass',
        question:
          'Compare who stands at the centre of each painting: why is Elizabeth giant and motionless on the left, yet completely absent on the right?',
        teacherHint:
          'Contrast royal court authority in 1588 with naval theatre aimed at ordinary British audiences in 1796.',
      },
      {
        step: 2,
        timeRange: '02:00 – 00:30',
        phaseName: 'Joint Analysis',
        badge: 'Provenance Trap',
        color: '#38bdf8',
        icon: 'fa-comments',
        question:
          'Why did a London stage designer paint the 1588 Battle of Gravelines 208 years later in 1796?',
        teacherHint:
          'Link 1796 to the French Revolutionary Wars when France and Spain once again threatened invasion across the Channel.',
      },
    ],
    detectiveRiddle: {
      title: 'The Curator’s Detective Challenge',
      riddle:
        'Both paintings show the Spanish Armada’s defeat — which detail on the right proves it was painted two centuries after Elizabeth’s reign?',
      reveal:
        'Along the bottom-right rim, Loutherbourg signed and dated the canvas 1796 — turning 1588 naval history into patriotic Georgian theatre.',
    },
  },
  {
    id: 'gillray_cow_pock_1802',
    kind: 'cartoon',
    weekTitle: 'Political Satire · Medicine & Public Health',
    title: 'The Cow-Pock — or — the Wonderful Effects of the New Inoculation!',
    artist: 'James Gillray',
    artistDates: '1756–1815',
    date: '1802',
    medium: 'Hand-coloured etching',
    location: 'Library of Congress / Wellcome Collection',
    dimensions: '24.9 cm × 35.5 cm',
    image: '/images/aqa_health_people/l08_b3_gillray_cow_pock_1802.jpg',
    curatorBadge: 'Political Cartoon · Jenner & Anti-Vaccine Panic',
    curatorHook:
      'Tiny cows sprout from noses and cheeks while a calm Edward Jenner holds his lancet — mocking anti-vaccine scare stories.',
    thematicLinks: [
      'Edward Jenner & Smallpox Vaccination (1798)',
      'Public Resistance, Superstition & Rival Inoculators',
      'Satirical Prints as Historical Evidence',
    ],
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Forensic Look',
        badge: 'Silent Observation',
        color: '#f59e0b',
        icon: 'fa-magnifying-glass',
        question:
          'Spot the difference between Jenner’s calm face in the brown coat and the terrified crowd around him. What is written on the boy’s wooden tub?',
        teacherHint:
          'The tub reads "VACCINE POCK hot from ye COW", capturing public shock at using animal matter.',
      },
    ],
    detectiveRiddle: {
      title: 'The Curator’s Detective Challenge',
      riddle:
        'Look at the tiny gold-framed painting on the wall above the crowd — why did Gillray put a biblical golden calf there?',
      reveal:
        'Gillray mocks both superstitious panic and rival inoculators worshipping greed like the biblical Golden Calf.',
    },
  },
  {
    id: 'heath_monster_soup_1828',
    kind: 'cartoon',
    weekTitle: 'Political Satire · Water & Public Health',
    title: 'Monster Soup commonly called Thames Water',
    artist: 'William Heath',
    artistDates: '1794–1840',
    date: '1828',
    medium: 'Hand-coloured etching',
    location: 'Wellcome Collection, London',
    dimensions: '27.5 cm × 37.9 cm',
    image: '/images/upgraded/ks3-early/was_l5_banner_monster_soup_thames_water.jpg',
    curatorBadge: 'Political Cartoon · London Water Scandal',
    curatorHook:
      'A horrified Londoner drops her teacup as a brass microscope reveals a swarm of monsters inside a single drop of tap water.',
    thematicLinks: [
      'Private Water Companies & Thames Sewage',
      'Public Health Before Germ Theory (1828)',
      'Laissez-Faire Government vs Reform',
    ],
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Forensic Look',
        badge: 'Silent Observation',
        color: '#f59e0b',
        icon: 'fa-magnifying-glass',
        question:
          'Read the dedication along the very top frame: who is Heath blaming for the terrifying creatures inside this drop of Thames water?',
        teacherHint:
          'Dedicated to the London Water Companies who pumped untreated river water straight into homes.',
      },
    ],
    detectiveRiddle: {
      title: 'The Curator’s Detective Challenge',
      riddle:
        'Why did Heath draw fanged sea serpents instead of real bacteria inside the water drop?',
      reveal:
        'Published in 1828 — 33 years before Pasteur’s Germ Theory — Heath used nightmare monsters to make invisible sewage filth shocking.',
    },
  },
  {
    id: 'sambourne_rhodes_colossus_1892',
    kind: 'cartoon',
    weekTitle: 'Political Satire · Empire & Africa',
    title: 'The Rhodes Colossus — Striding from Cape Town to Cairo',
    artist: 'Edward Linley Sambourne',
    artistDates: '1844–1910',
    date: '1892',
    medium: 'Ink engraving (Punch)',
    location: 'Punch Archive, London',
    dimensions: 'Full-page Punch plate',
    image: '/images/aqa_migration_empires/l11_b3_rhodes_colossus_punch_1892.jpg',
    curatorBadge: 'Political Cartoon · Scramble for Africa',
    curatorHook:
      'Cecil Rhodes straddles an empty black silhouette of Africa from Cape Town to Cairo — satirising imperial ambition while erasing African voices.',
    thematicLinks: [
      'Cecil Rhodes & British South Africa Company',
      'Scramble for Africa, Railways & Telegraph Lines',
      'The Imperial Gaze in Victorian Media',
    ],
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Forensic Look',
        badge: 'Silent Observation',
        color: '#f59e0b',
        icon: 'fa-magnifying-glass',
        question:
          'Look beneath Rhodes’s boots: what is completely missing from the drawing of the African continent itself?',
        teacherHint:
          'Zero African kingdoms, borders, cities, or people — treating an entire continent as blank space.',
      },
    ],
    detectiveRiddle: {
      title: 'The Curator’s Detective Challenge',
      riddle:
        'What thin black object is Rhodes pulling taut from his right hand to his left?',
      reveal:
        'A telegraph wire — mocking Rhodes’s 1892 boast that he would link Cape Town to Cairo under British control.',
    },
  },
  {
    id: 'partridge_temporary_triangle_1933',
    kind: 'cartoon',
    weekTitle: 'Political Satire · Weimar & Nazi Germany',
    title: 'The Temporary Triangle',
    artist: 'Bernard Partridge',
    artistDates: '1861–1945',
    date: '8 February 1933',
    medium: 'Ink illustration (Punch)',
    location: 'Punch Archive, London',
    dimensions: 'Full-page Punch plate',
    image: '/images/papen_hitler_cartoon.jpg',
    curatorBadge: 'Political Cartoon · Hitler’s Chancellorship',
    curatorHook:
      'Drawn nine days after Hitler became Chancellor — exposing Hindenburg and von Papen carrying the man they boasted they had “hired.”',
    thematicLinks: [
      'Hitler’s Appointment as Chancellor (30 January 1933)',
      'Backstairs Intrigue: Hindenburg & Franz von Papen',
      'SA Street Power Behind the Coalition',
    ],
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Forensic Look',
        badge: 'Silent Observation',
        color: '#f59e0b',
        icon: 'fa-magnifying-glass',
        question:
          'Look past von Papen’s shoulder: who is marching behind the three leaders, and what do their banners show?',
        teacherHint:
          'Uniformed SA stormtroopers carrying a swastika standard, underlining the threat of violence behind the coalition.',
      },
    ],
    detectiveRiddle: {
      title: 'The Curator’s Detective Challenge',
      riddle:
        'Look at the whispered stage direction in the caption beneath the drawing — what are Hindenburg and Papen really muttering?',
      reveal:
        'While singing "For he’s a jolly good fellow" in public, both men whisper "(Aside: Confound him!)" as Hitler grips their heads.',
    },
  },
  {
    id: 'raven_hill_gap_in_the_bridge_1919',
    kind: 'cartoon',
    weekTitle: 'Political Satire · Inter-War Diplomacy',
    title: 'The Gap in the Bridge',
    artist: 'Leonard Raven-Hill',
    artistDates: '1867–1942',
    date: '10 December 1919',
    medium: 'Ink illustration (Punch)',
    location: 'Punch Archive, London',
    dimensions: 'Full-page Punch plate',
    image: '/images/aqa_conflict_interwar/l05_src_b_gap_in_the_bridge_1919.jpg',
    curatorBadge: 'Political Cartoon · League of Nations Weakness',
    curatorHook:
      'Europe’s League of Nations arch strains over a chasm while Uncle Sam relaxes calmly against the missing American keystone.',
    thematicLinks: [
      'Formation of the League of Nations (1919–1920)',
      'US Senate Rejection of the Treaty of Versailles',
      'Structural Weaknesses of Collective Security',
    ],
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Forensic Look',
        badge: 'Silent Observation',
        color: '#f59e0b',
        icon: 'fa-magnifying-glass',
        question:
          'Compare the signboard on the left bank with the large stone block on the right bank. Why is that contradiction so damning?',
        teacherHint:
          'The US President designed the bridge, yet the US Senate refused to supply the keystone needed to hold it up.',
      },
    ],
    detectiveRiddle: {
      title: 'The Curator’s Detective Challenge',
      riddle:
        'Why is a keystone shaped like a wedge at the exact top centre of a stone arch?',
      reveal:
        'Without the final centre wedge locking the sides together, gravity pulls the entire arch down — Britain and France could not replace US strength.',
    },
  },
  {
    id: 'cyrus_cylinder_539bce',
    kind: 'artefact',
    weekTitle: 'Material Artefact · Ancient Persia',
    title: 'The Cyrus Cylinder — Royal Proclamation of Babylon',
    artist: 'Persian Imperial Scribes (for Cyrus the Great)',
    artistDates: 'c. 559–530 BCE',
    date: '539 BCE',
    medium: 'Baked clay cylinder with Akkadian cuneiform',
    location: 'British Museum, London (BM 90920)',
    dimensions: '22.5 cm × 10 cm',
    image: '/images/ocr_ancient/persia_cyrus_cylinder_closeup.jpg',
    curatorBadge: 'Material Artefact · Persia & Babylon',
    curatorHook:
      'Forty-five microscopic lines of cuneiform on baked clay — part genuine Persian toleration, part brilliant royal spin for conquered Babylon.',
    thematicLinks: [
      'Conquest of Babylon (539 BCE) & Fall of Nabonidus',
      'Persian Imperial Toleration vs Royal Propaganda',
      'Archaeological Fragmentation & Foundation Deposits',
    ],
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Forensic Look',
        badge: 'Silent Observation',
        color: '#f59e0b',
        icon: 'fa-magnifying-glass',
        question:
          'Why did Cyrus’s scribes write this cylinder in Babylonian Akkadian rather than Persian, and bury it inside a temple wall?',
        teacherHint:
          'It followed traditional Mesopotamian foundation rituals to win Babylonian priests and present Cyrus as Marduk’s chosen king.',
      },
    ],
    detectiveRiddle: {
      title: 'The Curator’s Detective Challenge',
      riddle:
        'What caused the jagged triangular gouge right across the middle of the clay lines?',
      reveal:
        'An excavator’s pickaxe damaged the cylinder in Babylon in 1879 — reminding historians how fragile physical evidence can be.',
    },
  },
  {
    id: 'coppergate_helmet_c775',
    kind: 'artefact',
    weekTitle: 'Material Artefact · Anglo-Saxon & Viking Britain',
    title: 'The Coppergate Helmet of Anglo-Saxon York',
    artist: 'Northumbrian Master Armourer',
    artistDates: 'c. AD 750–775',
    date: 'c. AD 750–775',
    medium: 'Iron, gilded brass & woven mail neck-guard',
    location: 'Yorkshire Museum / York Archaeological Trust',
    dimensions: 'Height 24 cm (with mail)',
    image: '/images/migrants_britain/l04_b1_york_coppergate_helmet.jpg',
    curatorBadge: 'Material Artefact · Anglo-Saxon York',
    curatorHook:
      'Iron plates, golden animal eyebrows, and a secret Latin prayer naming its owner Oshere — hidden safely at the bottom of a York well.',
    thematicLinks: [
      'Anglo-Saxon Northumbria & Royal Craftsmanship',
      'Christian Faith & Warrior Culture Together',
      'Hidden Treasures & Early Viking Threats',
    ],
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Forensic Look',
        badge: 'Silent Observation',
        color: '#f59e0b',
        icon: 'fa-magnifying-glass',
        question:
          'Look at the golden eyebrows, nose guard, and iron rings at the back. Why would someone tuck the cheek-pieces inside and hide this down a well?',
        teacherHint:
          'Carefully dismantling and hiding it in a water-well preserved the iron from rust and suggests someone hoped to come back for it.',
      },
    ],
    detectiveRiddle: {
      title: 'The Curator’s Detective Challenge',
      riddle:
        'What secret clue runs along the raised golden brass strip over the top of the helmet?',
      reveal:
        'A Latin Christian prayer naming the helmet’s owner, Oshere — blending Christian faith with warrior armour.',
    },
  },
  {
    id: 'harding_threatening_situation_1914',
    kind: 'cartoon',
    weekTitle: 'Political Satire · Outbreak of the First World War',
    title: 'A Threatening Situation ("The Chain of Friendship")',
    artist: 'Nelson Harding',
    artistDates: '1879–1944',
    date: 'July 1914',
    medium: 'Newspaper editorial cartoon (Brooklyn Daily Eagle)',
    location: 'Brooklyn Public Library / Wikimedia Commons',
    dimensions: 'Newspaper editorial plate',
    image: '/images/great_war/gw1_l6_b4_chain_of_friendship_1914.jpg',
    curatorBadge: 'Political Cartoon · The 1914 Alliance Chain',
    curatorHook:
      'Tiny Serbia squares up to Austria-Hungary while Russia, Germany, France, and England line up behind them in a diagonal domino chain.',
    thematicLinks: [
      'Triple Alliance & Triple Entente Escalation (1914)',
      'The July Crisis & Blank Cheque',
      'Belgian Neutrality vs Automatic Alliance Myths',
    ],
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Forensic Look',
        badge: 'Silent Observation',
        color: '#f59e0b',
        icon: 'fa-magnifying-glass',
        question:
          'Trace the chain from bottom-left to top-right: why does every speech bubble stop mid-sentence with a dash ("I’LL—")?',
        teacherHint:
          'Each Great Power reacts instantly to threaten the rival ahead of it, turning a local Balkan clash into a European chain reaction.',
      },
    ],
    detectiveRiddle: {
      title: 'The Curator’s Detective Challenge',
      riddle:
        'Look at England on the far right: why is John Bull’s top hat flying off his head — and what real 1914 fact did Harding simplify?',
      reveal:
        'Britain was not legally bound to fight for Russia over Serbia; Britain entered on 4 August 1914 only after Germany invaded neutral Belgium under the 1839 Treaty of London.',
    },
  },
  {
    id: 'raven_hill_boiling_point_1912',
    kind: 'cartoon',
    weekTitle: 'Political Satire · Origins of the First World War',
    title: 'The Boiling Point',
    artist: 'Leonard Raven-Hill',
    artistDates: '1867–1942',
    date: '2 October 1912',
    medium: 'Ink illustration (Punch)',
    location: 'Punch Archive, London',
    dimensions: 'Full-page Punch plate',
    image: '/images/great_war/gw1_l4_s3_punch_boiling_point_1912.jpg',
    curatorBadge: 'Political Cartoon · The Balkan Powder Keg',
    curatorHook:
      'Five rival Great Powers strain together atop a rattling cauldron marked "Balkan Troubles" six days before war erupts.',
    thematicLinks: [
      'The Balkan Crises & Ottoman Decline (1908–1913)',
      'Great Power Cooperation vs 1914 Breakdown',
      'Austro-Hungarian Fear of Serbian Nationalism',
    ],
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Forensic Look',
        badge: 'Silent Observation',
        color: '#f59e0b',
        icon: 'fa-magnifying-glass',
        question:
          'Spot all five nations perched on the lid: why are enemies like Germany, Russia, Britain, France, and Austria-Hungary working together here?',
        teacherHint:
          'In October 1912, Britain and Germany cooperated at London talks to contain the First Balkan War rather than let it spark a European conflict.',
      },
    ],
    detectiveRiddle: {
      title: 'The Curator’s Detective Challenge',
      riddle:
        'Check the exact date printed along the top margin — what happened across South-East Europe just six days later?',
      reveal:
        'Published on 2 October 1912, six days before Montenegro declared war on the Ottoman Empire, triggering the First Balkan War that doubled Serbia’s territory.',
    },
  },
  {
    id: 'gillray_anti_saccharrites_1792',
    kind: 'cartoon',
    weekTitle: 'Political Satire · Abolition & Consumer Protest',
    title: 'Anti-Saccharrites — John Bull Leaving Off Sugar',
    artist: 'James Gillray',
    artistDates: '1756–1815',
    date: '27 March 1792',
    medium: 'Hand-coloured etching',
    location: 'British Museum, London (BM 1851,0901.592)',
    dimensions: '31.5 cm × 40.3 cm',
    image: '/images/ks3_fbe/fbe_l6_b2_gillray_sugar_boycott_1792.jpg',
    curatorBadge: 'Political Cartoon · The 1792 Slave-Sugar Boycott',
    curatorHook:
      'King George III slurps unsweetened tea in disguise while five grimacing princesses suffer through the 1792 abolitionist sugar boycott.',
    thematicLinks: [
      'Abolition of the Transatlantic Slave Trade (1787–1807)',
      '1791–92 Consumer Sugar Boycott & Women Campaigners',
      'Satirical Prints as Evidence of Public Opinion',
    ],
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Forensic Look',
        badge: 'Silent Observation',
        color: '#f59e0b',
        icon: 'fa-magnifying-glass',
        question:
          'Read Queen Charlotte’s speech bubble carefully: what is the hilarious contradiction between her moral argument and her final punchline?',
        teacherHint:
          'She claims avoiding sugar spares enslaved workers, before revealing the real royal motive: "how much expence it will save your poor Papa!"',
      },
    ],
    detectiveRiddle: {
      title: 'The Curator’s Detective Challenge',
      riddle:
        'Even if Gillray cynically mocks royal penny-pinching, why does this March 1792 cartoon still prove the abolitionists’ sugar boycott mattered?',
      reveal:
        'Commercial satirists on Old Bond Street only mocked trends every buyer recognised — around 300,000–400,000 British households boycotted slave-grown sugar in 1791–92.',
    },
  },
  {
    id: 'leech_father_thames_1858',
    kind: 'cartoon',
    weekTitle: 'Political Satire · Public Health & The Great Stink',
    title: 'Father Thames Introducing His Offspring to London',
    artist: 'John Leech',
    artistDates: '1817–1864',
    date: '3 July 1858',
    medium: 'Wood engraving (Punch)',
    location: 'British Library / Punch Archive',
    dimensions: 'Full-page Punch plate',
    image: '/images/edexcel_medicine/kt3/med_kt3_l5_s3_father_thames_punch_1858.jpg',
    curatorBadge: 'Political Cartoon · The 1858 Great Stink',
    curatorHook:
      'A sewage-drenched river giant presents Diphtheria, Scrofula, and Cholera to a horrified London beneath St Paul’s dome.',
    thematicLinks: [
      'The Great Stink of 1858 & Miasma Fear',
      'End of Laissez-Faire & Joseph Bazalgette’s Sewers',
      'Industrial Urbanisation, Cholera & Public Health',
    ],
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Forensic Look',
        badge: 'Silent Observation',
        color: '#f59e0b',
        icon: 'fa-magnifying-glass',
        question:
          'Read the three tiny labels under the skeletal children’s feet and the italic joke at the very bottom: who is Leech trying to shame into action?',
        teacherHint:
          'Diphtheria, Scrofula, and Cholera climb toward Lady London while the subtitle pitches this as a "Fresco in the New Houses of Parliament."',
      },
    ],
    detectiveRiddle: {
      title: 'The Curator’s Detective Challenge',
      riddle:
        'Why did Parliament pass £3 million for Joseph Bazalgette’s sewers in 18 days during summer 1858 after ignoring cholera for decades?',
      reveal:
        'Because the tidal Thames baked raw sewage directly beneath the riverside Palace of Westminster, choking MPs inside their own debating chambers.',
    },
  },
  {
    id: 'wallis_mills_suffragette_jiujitsu_1910',
    kind: 'cartoon',
    weekTitle: 'Political Satire · Suffragettes & Direct Action',
    title: 'The Suffragette That Knew Jiu-Jitsu (The Arrest)',
    artist: 'Arthur Wallis Mills',
    artistDates: '1878–1940',
    date: '6 July 1910',
    medium: 'Ink illustration (Punch)',
    location: 'British Library / Punch Archive',
    dimensions: 'Full-page Punch plate',
    image: '/images/post_war_britain/suffragette_jiujitsu_punch_1910.jpg',
    curatorBadge: 'Political Cartoon · Votes for Women',
    curatorHook:
      'Twenty burly London policemen huddle in terror while one empty-handed Suffragette drops a truncheon and throws constables onto spiked railings.',
    thematicLinks: [
      'WSPU Militancy, Edith Garrud & The Bodyguard',
      'Anti-Suffrage Media Stereotypes in 1910',
      'Black Friday (November 1910) vs Satirical Comedy',
    ],
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Forensic Look',
        badge: 'Silent Observation',
        color: '#f59e0b',
        icon: 'fa-magnifying-glass',
        question:
          'Look past the terrified policemen on the left to the spiked iron fence on the right: what has happened to the constables trying to arrest her?',
        teacherHint:
          'Two policemen dangle upside-down on the spikes, one crawls away, and another climbs a lamp-post — exaggerating Edith Garrud’s real jiu-jitsu classes.',
      },
    ],
    detectiveRiddle: {
      title: 'The Curator’s Detective Challenge',
      riddle:
        'Why is the July 1910 date on this funny cartoon deeply ironic when compared to November 1910?',
      reveal:
        'Four months after Punch mocked police as helpless victims, constables assaulted unarmed women demonstrators outside Parliament for six hours on Black Friday (18 November 1910).',
    },
  },
  {
    id: 'berryman_greek_aid_1947',
    kind: 'cartoon',
    weekTitle: 'Political Satire · Origins of the Cold War',
    title: 'Truman Doctrine Aid — Greece & Turkey',
    artist: 'Clifford K. Berryman',
    artistDates: '1869–1949',
    date: '24 April 1947',
    medium: 'Newspaper editorial cartoon (Washington Evening Star)',
    location: 'U.S. National Archives (306-PSC-50-4673)',
    dimensions: 'Editorial ink drawing',
    image: '/images/gcse_cold_war/kt1/cw_l2_b2_truman_greek_turkish_aid_1947.jpg',
    curatorBadge: 'Political Cartoon · The 1947 Truman Doctrine',
    curatorHook:
      'Republican Senator Vandenberg and President Truman grip a $400 million Senate aid sack while Henry Wallace begs $17 billion for Moscow.',
    thematicLinks: [
      'The Truman Doctrine & Containment (March–April 1947)',
      'End of US Isolationism & Bipartisan Cold War Consensus',
      'Press Freedom vs Criticism of Early Cold War Policy',
    ],
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Forensic Look',
        badge: 'Silent Observation',
        color: '#f59e0b',
        icon: 'fa-magnifying-glass',
        question:
          'Spot the names on the hats and chair: why is it surprising to see Republican Senator Vandenberg and Democratic President Truman clutching the same money sack?',
        teacherHint:
          'Truman needed Republican votes in Congress to fund the $400 million containment package for Greece and Turkey after Britain could no longer afford it.',
      },
    ],
    detectiveRiddle: {
      title: 'The Curator’s Detective Challenge',
      riddle:
        'Why did Berryman put the astronomical figure "$17,000,000,000 for my Russian friends" inside Henry Wallace’s speech bubble?',
      reveal:
        'By exaggerating Wallace’s plea for post-war economic cooperation with the USSR, Berryman made critics of US containment look naive and pro-Soviet to 1947 voters.',
    },
  },
  {
    id: 'rosetta_stone_196bce',
    kind: 'artefact',
    weekTitle: 'Material Artefact · Ancient Egypt',
    title: 'The Rosetta Stone — Royal Decree in Three Scripts',
    artist: 'Egyptian Temple Priests (for Pharaoh Ptolemy V)',
    artistDates: '196 BC',
    date: '196 BC (unearthed AD 1799)',
    medium: 'Carved granodiorite stele',
    location: 'British Museum, London (EA 24)',
    dimensions: '112.3 cm × 75.7 cm',
    image: '/units/ks2_ancient_egypt/assets/rosetta_stone_three_scripts.jpg',
    curatorBadge: 'Material Artefact · Cracking Hieroglyphs',
    curatorHook:
      'One royal tax decree carved in Hieroglyphs, everyday Demotic, and Ancient Greek — the key that unlocked three thousand years of writing.',
    thematicLinks: [
      'Egyptian Scribes, Hieroglyphs & Demotic Script',
      'Ptolemaic Rule & Multilingual Egypt (196 BC)',
      'Jean-François Champollion’s Breakthrough (1822)',
    ],
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Forensic Look',
        badge: 'Silent Observation',
        color: '#f59e0b',
        icon: 'fa-magnifying-glass',
        question:
          'Look closely from top to bottom: how many different kinds of carved writing can you count on this broken dark stone, and which band was easiest for scholars to read?',
        teacherHint:
          'Three scripts carry the same message: sacred Hieroglyphs at the top, speedy Demotic in the middle, and readable Ancient Greek capital letters at the bottom.',
      },
    ],
    detectiveRiddle: {
      title: 'The Curator’s Detective Challenge',
      riddle:
        'What were the oval loops carved inside the top hieroglyphs that finally helped Champollion crack the ancient code in 1822?',
      reveal:
        'Royal cartouches framing names like Ptolemy and Cleopatra — proving Egyptian hieroglyphs spelled real spoken sounds, not just picture ideas.',
    },
  },
  {
    id: 'vindolanda_tablet_291',
    kind: 'artefact',
    weekTitle: 'Material Artefact · Roman Britain',
    title: 'Vindolanda Ink Tablet 291 — Claudia Severa’s Birthday Invitation',
    artist: 'Army Scribe & Claudia Severa',
    artistDates: 'c. AD 97–103',
    date: 'c. AD 100',
    medium: 'Carbon ink on paper-thin birchwood leaf',
    location: 'British Museum, London (Tab. Vindol. II 291)',
    dimensions: '22.3 cm × 9.6 cm',
    image: '/units/ks2_romans/assets/vindolanda_birthday_tablet_291.jpg',
    curatorBadge: 'Material Artefact · Hadrian’s Wall Frontier',
    curatorHook:
      'Paper-thin birchwood preserved in muddy ditches — carrying a birthday party invite and the oldest Latin handwriting by a woman.',
    thematicLinks: [
      'Daily Life at Vindolanda & Hadrian’s Wall',
      'Women, Families & Friendship on the Frontier',
      'Archaeological Preservation in Wet Mud',
    ],
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Forensic Look',
        badge: 'Silent Observation',
        color: '#f59e0b',
        icon: 'fa-magnifying-glass',
        question:
          'Compare the neat writing on the left with the bottom-right corner: why does the handwriting style suddenly change right at the end of the letter?',
        teacherHint:
          'A trained military clerk wrote the main party invitation, before Claudia Severa picked up the pen herself to sign off personally to her friend Sulpicia Lepidina.',
      },
    ],
    detectiveRiddle: {
      title: 'The Curator’s Detective Challenge',
      riddle:
        'Look at the tiny holes and notches cut along the outer wooden rims: how did Roman senders seal wooden letters shut without envelopes?',
      reveal:
        'Thin birchwood leaves folded cleanly down the middle like a greeting card, tied with string through the edge notches so nobody could peek inside.',
    },
  },
  {
    id: 'catalan_atlas_mansa_musa_1375',
    kind: 'painting',
    weekTitle: 'Illuminated World Map · Medieval West Africa & Mediterranean',
    title: 'Mansa Musa on the Catalan Atlas',
    artist: 'Abraham Cresques & Workshop',
    artistDates: '1325–1387',
    date: 'c. 1375',
    medium: 'Ink, pigments and gold leaf on vellum',
    location: 'Bibliothèque nationale de France, Paris (MS Espagnol 30)',
    dimensions: 'Sheet 6 · 65 cm × 50 cm',
    image: '/images/medieval_world_connected/l05_banner_catalan_atlas_mansa_musa.jpg',
    curatorBadge: 'Illuminated Atlas · Mali & Mediterranean Trade',
    curatorHook:
      'A European gold crown, a French-style sceptre, real Saharan towns in red ink — and hammered gold leaf at the centre of the medieval world.',
    thematicLinks: [
      'Mansa Musa, Mali & Trans-Saharan Gold Trade',
      'Timbuktu, Taghaza & Islamic West Africa',
      'How European Cartographers Imagined Africa Before 1492',
    ],
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Forensic Look',
        badge: 'Silent Observation',
        color: '#f59e0b',
        icon: 'fa-magnifying-glass',
        question:
          'Spot what Mansa Musa is wearing on his head and holding in his left hand: why would a Jewish mapmaker on a Spanish island paint an African Muslim emperor with European royal symbols?',
        teacherHint:
          'Abraham Cresques had never crossed the Sahara, so he blended real North African merchant reports (Taghaza, Timbuktu, bare feet on a divan) with familiar European symbols of kingship to show his respect.',
      },
    ],
    detectiveRiddle: {
      title: 'The Curator’s Detective Challenge',
      riddle:
        'Why did Abraham Cresques use real hammered gold leaf right between Mansa Musa’s fingertips — and what real Saharan towns did he write in red ink beside him?',
      reveal:
        'Gold leaf physically draws the viewer’s eye to Mali’s wealth, while red ink marks real trade hubs — Taghaza (salt), Tenbuch (Timbuktu), and Ciutat de Melly (Mali) — learned from Mediterranean caravan traders.',
    },
  },
  {
    id: 'waaf_operations_room_duxford_1940',
    kind: 'artefact',
    weekTitle: 'Archival Photograph · Battle of Britain',
    title: 'WAAF Operations Room at RAF Duxford',
    artist: 'RAF Official Photographer',
    artistDates: 'Second World War',
    date: 'September 1940',
    medium: 'Archival monochrome photograph',
    location: 'Imperial War Museums, London (CH 1419)',
    dimensions: 'Sector “G” Operations Room',
    image: '/images/interwar_ww2/l03_src_g_waaf_plotting_room_1940.jpg',
    curatorBadge: 'Archival Photograph · Dowding System Nerve Centre',
    curatorHook:
      'Wicker garden chairs, a ‘Careless Talk’ poster, and four calm WAAF operators holding the Battle of Britain sky.',
    thematicLinks: [
      'The Battle of Britain & Dowding Radar System',
      'Women’s Auxiliary Air Force (WAAF) Ground Operations',
      'Why Integrated Intelligence Beat Raw Numbers in 1940',
    ],
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Forensic Look',
        badge: 'Silent Observation',
        color: '#f59e0b',
        icon: 'fa-magnifying-glass',
        question:
          'Look past the four women wearing radar headsets: what three clues in the furniture, wall posters, and wooden racks reveal how this quiet room steered RAF Spitfires?',
        teacherHint:
          'Lightweight wicker garden chairs didn’t scrape loudly over floorboards during crackly radio calls; the ‘Friendly Aircraft’ racks tracked squadrons; and the coastal map table turned radar echoes into scramble orders in minutes.',
      },
    ],
    detectiveRiddle: {
      title: 'The Curator’s Detective Challenge',
      riddle:
        'Spot the small printed warning pinned silently in the top-left corner behind the RAF corporal’s shoulder: why was secrecy so fiercely guarded inside Sector “G”?',
      reveal:
        '‘CARELESS TALK COSTS LIVES’ — if German intelligence realised how fast Britain’s radar-linked Sector Rooms intercepted raids, the entire Dowding air-defence network would be targeted.',
    },
  },
  {
    id: 'wolcott_belzoni_jim_crow_cinema_1939',
    kind: 'artefact',
    weekTitle: 'Archival Documentary Photograph · Jim Crow South',
    title: 'Segregated Cinema Staircase, Belzoni',
    artist: 'Marion Post Wolcott',
    artistDates: '1910–1990',
    date: 'October 1939',
    medium: 'Archival black-and-white gelatin silver print',
    location: 'Library of Congress (FSA/OWI Collection)',
    dimensions: 'Belzoni, Mississippi',
    image: '/images/upgraded/gcse-p3/usa_l01_banner_jim_crow_cinema_belzoni_ms.jpg',
    curatorBadge: 'Archival Photograph · Everyday Jim Crow Segregation',
    curatorHook:
      'A smiling Dr. Pepper billboard above a harsh outside staircase — exposing Jim Crow without a single caption.',
    thematicLinks: [
      'Everyday Segregation Under Jim Crow Laws',
      'FSA Documentary Photography & Visual Contrast',
      'Why Brown v. Board Alone Could Not Dismantle Daily Separation',
    ],
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Forensic Look',
        badge: 'Silent Observation',
        color: '#f59e0b',
        icon: 'fa-magnifying-glass',
        question:
          'Compare the giant soda billboard at the top with the painted arrows and doorways beneath the staircase: how does Marion Post Wolcott show segregation enforced by architecture itself?',
        teacherHint:
          'There are no police officers in sight — instead, the building channels Black patrons up an exposed outside staircase (‘COLORED · ADM. 10¢’) while placing a ‘WHITE MEN ONLY’ doorway underneath.',
      },
    ],
    detectiveRiddle: {
      title: 'The Curator’s Detective Challenge',
      riddle:
        'Look directly underneath the bottom of the white concrete steps on the far left: what second sign did Marion Post Wolcott catch in the exact same frame?',
      reveal:
        'A small doorway stencilled ‘WHITE MEN ONLY’ tucked straight under the outside stairs — turning a Saturday-afternoon cinema into a physical map of racial hierarchy.',
    },
  },
  {
    id: 'david_napoleon_alps_1801',
    title: 'Napoleon Crossing the Alps',
    artist: 'Jacques-Louis David',
    year: '1801',
    date: '1801',
    location: 'Château de Malmaison, Paris',
    category: 'European Revolutions & Propaganda',
    categoryBadge: 'Oil on Canvas · Year IX (1801)',
    eraTag: 'Consular France • 1801',
    image: '/images/age_of_revolutions/l03_banner_napoleon_alps_david.jpg',
    credit:
      'Jacques-Louis David, Napoleon Crossing the Saint-Bernard Pass (1801). Château de Malmaison (Public Domain).',
    audioDuration: '1:48',
    tourId: 'masterpiece_david_napoleon_alps_1801',
    summary:
      'Commissioned to celebrate Bonaparte’s 1800 Italian campaign, David transformed a cautious Alpine crossing on a sure-footed mule into Europe’s most famous political spin.',
    curatorialHook:
      'Bonaparte refused to sit for the canvas—preferring a rearing white stallion and chiselled granite names beside Hannibal and Charlemagne over a grey coat on a mule.',
    detectiveRiddle: {
      title: 'The Curator’s Detective Challenge',
      riddle:
        'Scan the dark leather chest strap crossing the horse’s shoulder: what quiet Revolutionary calendar detail did Jacques-Louis David tuck right onto the harness?',
      reveal:
        'Painted along the harness sits “L. DAVID L’AN IX” — signing the triumph in Year Nine of the French Revolutionary calendar rather than 1801.',
    },
  },
  {
    id: 'kilburn_kennington_chartists_1848',
    title: 'The Great Chartist Meeting on Kennington Common',
    artist: 'William Edward Kilburn',
    year: '1848',
    date: '10 April 1848',
    location: 'Royal Collection Trust, London',
    category: 'Protest, Reform & Early Photography',
    categoryBadge: 'Daguerreotype Plate · 10 April 1848',
    eraTag: 'Victorian Britain • 1848',
    image: '/images/age_of_revolutions/l04_src_d_kennington_1848.jpg',
    credit:
      'William Edward Kilburn, Daguerreotype of the Chartist Meeting on Kennington Common (1848). Royal Collection Trust (Public Domain).',
    audioDuration: '1:48',
    tourId: 'masterpiece_kilburn_kennington_chartists_1848',
    summary:
      'Captured from a pub window on a silvered copper plate during Europe’s Year of Revolutions, Britain’s earliest crowd photograph shows calm petitioning instead of armed street barricades.',
    curatorialHook:
      'Look at the speaker carriage on the left: its backwards painted “2” proves this is an uncropped camera plate bought by Prince Albert to judge Chartism firsthand.',
    detectiveRiddle: {
      title: 'The Curator’s Detective Challenge',
      riddle:
        'Check the painted number on the pale horse-drawn wagon and the dark smeared streaks near the grass path: what two technical clues prove this came straight from an 1848 camera?',
      reveal:
        'A mirror-reversed “2” from the silver plate optics, plus ghostly motion blurs showing how long bystanders had to stand still during exposure.',
    },
  },
  {
    id: 'haydon_antislavery_1840',
    title: 'The Anti-Slavery Society Convention, 1840',
    artist: 'Benjamin Robert Haydon',
    year: '1841',
    date: '1841',
    location: 'National Portrait Gallery, London',
    category: 'Protest, Abolition & Democratic Rights',
    categoryBadge: 'Oil on Canvas · June 1840 Gathering',
    eraTag: 'Victorian Britain • 1840–1841',
    image: '/images/aqa_power_people/l11_banner_antislavery_1840.jpg',
    credit:
      'Benjamin Robert Haydon, The Anti-Slavery Society Convention, 1840 (1841). National Portrait Gallery (Public Domain).',
    audioDuration: '1:57',
    tourId: 'masterpiece_haydon_antislavery_1840',
    summary:
      'Capturing 130 international abolitionists inside London’s Exeter Hall, Haydon placed formerly enslaved Jamaican deacon Henry Beckford front-centre while sidelining barred women delegates along the edges.',
    curatorialHook:
      'An abolitionist landmark that inadvertently launched the transatlantic women’s rights movement when male organisers pushed female delegates behind the rails.',
    detectiveRiddle: {
      title: 'The Curator’s Detective Challenge',
      riddle:
        'Scan front-centre directly below Thomas Clarkson’s raised hand, then look along the left margin: what deliberate placement and quiet exclusion sit in the same room?',
      reveal:
        'Formerly enslaved Jamaican deacon Henry Beckford anchors the front row while barred women abolitionists sit sidelined in bonnets along the edges.',
    },
  },
  {
    id: 'pentagon_flower_power_1967',
    title: 'A Flower for the Military Police (March on the Pentagon)',
    artist: 'Sgt. Albert R. Simpson, U.S. Army',
    year: '1967',
    date: '21 October 1967',
    location: 'U.S. National Archives, Washington D.C.',
    category: 'Anti-War Protest & Media Power',
    categoryBadge: 'U.S. Army Photograph · 21 October 1967',
    eraTag: 'Vietnam Anti-War Era • 1967',
    image: '/images/aqa_conflict_asia/l10_banner_pentagon_protest_1967.jpg',
    credit:
      'Sgt. Albert R. Simpson, U.S. Army, March on the Pentagon, 21 October 1967. U.S. National Archives (NARA 594360, Public Domain).',
    audioDuration: '1:53',
    tourId: 'masterpiece_pentagon_flower_power_1967',
    summary:
      'Taken by an official U.S. Army photographer on the Pentagon lawn, this charged standoff frames a lone red carnation offered across a slack rope to teenage Military Police.',
    curatorialHook:
      'Behind the flower stretches a quiet handwritten sign appealing to anti-war GIs — proving civilian dissent and soldiers inside the ranks overlapped by 1967.',
    detectiveRiddle: {
      title: 'The Curator’s Detective Challenge',
      riddle:
        'Look right beneath the demonstrator’s outstretched striped sleeve toward the lawn edge: what overlooked white sign changes the meaning of this gentle flower gesture?',
      reveal:
        'A placard reading “FREE YAWF LEADERS JAILED FOR AIDING ANTI-WAR G.I.s” — reaching straight across the fence to serving American soldiers.',
    },
  },
  {
    id: 'turner_rain_steam_speed_1844',
    weekTitle: 'Masterpiece Archive · Industrial Britain',
    title: 'Rain, Steam and Speed – The Great Western Railway',
    artist: 'J.M.W. Turner',
    artistDates: '1775–1851',
    date: '1844',
    medium: 'Oil on canvas',
    location: 'National Gallery, London (NG538)',
    dimensions: '91 cm × 121.8 cm',
    image: '/images/masterpieces/turner_rain_steam_speed.jpg',
    artistPortrait: '/images/masterpieces/turner_portrait.jpg',
    artistPortraitCaption: 'J.M.W. Turner, Self-Portrait (c. 1799), Tate Britain',
    curatorBadge: 'British Romanticism · The Railway Revolution',
    curatorHook:
      'A roaring Great Western steam locomotive tears across Brunel’s brick Maidenhead Bridge through driving rain—while a tiny terrified hare races for its life on the track ahead.',
    thematicLinks: [
      'The Industrial Revolution & Railway Mania (1840s)',
      'Isambard Kingdom Brunel & Victorian Engineering',
      'Romanticism vs Machine Age Speed',
    ],
    artistBio: {
      headline: 'The Painter of Light, Storm, and Industrial Fire',
      summary:
        'Born in Covent Garden to a London barber, Joseph Mallord William Turner transformed British landscape painting into pure elemental light and atmosphere, decades before French Impressionism.',
      fastFacts: [
        'Exhibited at the Royal Academy at just fifteen years old and left hundreds of works to the nation.',
        'Painted the Great Western Railway’s broad-gauge Firefly-class engine crossing Isambard Kingdom Brunel’s Maidenhead Railway Bridge.',
        'Reportedly stuck his head out of an express train window during a torrential downpour to feel the wind and rain firsthand.',
      ],
    },
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Forensic Look',
        badge: 'Silent Observation',
        color: '#f59e0b',
        icon: 'fa-magnifying-glass',
        question:
          'Scan both bridges and the river below: how does Turner contrast old-world transport and rural life on the left with the iron machine charging down the right diagonal?',
        teacherHint:
          'Point out the quiet stone road bridge, the tiny rowing boat, the riverbank figures, and the barely visible ploughman on the far right.',
      },
      {
        step: 2,
        timeRange: '02:00 – 00:30',
        phaseName: 'Turn & Talk',
        badge: 'Paired Discussion',
        color: '#8b5cf6',
        icon: 'fa-comments',
        question:
          'Turn to your partner: Why do you think Turner blurred most of the countryside into golden mist while painting the glowing red firebox and black chimney in sharp dark strokes?',
        teacherHint:
          'Discuss how open third-class carriages visible behind the engine exposed Victorian passengers to rain and soot at 50 mph.',
      },
      {
        step: 3,
        timeRange: '00:30 – 00:00',
        phaseName: 'Final Verdict',
        badge: 'Classroom Consensus',
        color: '#ef4444',
        icon: 'fa-gavel',
        question:
          'Discussion Prompt: Is Turner celebrating Britain’s industrial genius in 1844, or warning that unstoppable machine speed is about to crush the natural world?',
        teacherHint:
          'Use the fleeing hare on the track ahead of the locomotive as the decisive piece of visual evidence.',
      },
    ],
    detectiveRiddle: {
      title: 'The Curator’s Detective Challenge',
      riddle:
        'Peer closely at the railway track just a few centimetres ahead of the train’s glowing red front: what fast wild creature is racing straight down the viaduct?',
      reveal:
        'A tiny brown hare sprinting desperately ahead of the steam locomotive—a famous Turner symbol pitting nature’s fastest runner against Victorian mechanical speed.',
    },
  },
  {
    id: 'gentileschi_saint_catherine_1615',
    weekTitle: 'Masterpiece Archive · Baroque Defiance',
    title: 'Self-Portrait as Saint Catherine of Alexandria',
    artist: 'Artemisia Gentileschi',
    artistDates: '1593–c. 1656',
    date: 'c. 1615–1617',
    medium: 'Oil on canvas',
    location: 'National Gallery, London (NG6671)',
    dimensions: '71.4 cm × 69 cm',
    image: '/images/masterpieces/gentileschi_saint_catherine.jpg',
    artistPortrait: '/images/masterpieces/gentileschi_portrait.jpg',
    artistPortraitCaption:
      'Artemisia Gentileschi, Self-Portrait as the Allegory of Painting (La Pittura) (c. 1638–39), Royal Collection Trust',
    curatorBadge: 'Italian Baroque · Women Artists & Resilience',
    curatorHook:
      'Using her own defiant face as the model, Rome’s trailblazing woman Baroque master grips a spiked torture wheel and challenges the viewer straight in the eye.',
    thematicLinks: [
      'Early Modern Europe & Baroque Naturalism',
      'Women Artists Challenging Male Guilds',
      'Self-Portraiture & Visual Agency',
    ],
    artistBio: {
      headline: 'The First Woman Elected to Florence’s Academy of Drawing',
      summary:
        'Trained in her father Orazio’s Rome studio under Caravaggio’s dramatic chiaroscuro influence, Artemisia Gentileschi became one of 17th-century Europe’s most sought-after painters, working in Rome, Florence, Naples, and Charles I’s London.',
      fastFacts: [
        'Became the first woman admitted to the prestigious Accademia delle Arti del Disegno in Florence in 1616.',
        'Survived a notorious 1612 Rome trial after testifying under thumb-screw torture and rebuilt a towering international career.',
        'Travelled to London in 1638 to assist King Charles I’s court paintings—where her *La Pittura* remains in the Royal Collection.',
      ],
    },
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Forensic Look',
        badge: 'Silent Observation',
        color: '#f59e0b',
        icon: 'fa-magnifying-glass',
        question:
          'Look at the lighting, her head tilt, and the three objects arranged around her body: what makes this figure look alive and confrontational rather than like a passive medieval icon?',
        teacherHint:
          'Note the Caravaggio-style spotlighting, the crimson silk, the spiked iron-bound wheel on the left, and the green palm frond.',
      },
      {
        step: 2,
        timeRange: '02:00 – 00:30',
        phaseName: 'Turn & Talk',
        badge: 'Paired Discussion',
        color: '#8b5cf6',
        icon: 'fa-comments',
        question:
          'Turn to your partner: Why would a female painter in 1615 choose to paint her *own* face onto Saint Catherine—an ancient scholar who stood firm against an emperor and refused to break?',
        teacherHint:
          'Connect Artemisia’s recent survival of the 1612 Rome trial and her fight for recognition in Florence’s all-male art world.',
      },
      {
        step: 3,
        timeRange: '00:30 – 00:00',
        phaseName: 'Final Verdict',
        badge: 'Classroom Consensus',
        color: '#ef4444',
        icon: 'fa-gavel',
        question:
          'Discussion Prompt: Did seventeenth-century collectors buy this canvas as a devotional religious portrait, or as a bold artistic calling card proving Artemisia’s own painterly mastery?',
        teacherHint:
          'Notice the subtle brushwork on the translucent veil and metallic spikes.',
      },
    ],
    detectiveRiddle: {
      title: 'The Curator’s Detective Challenge',
      riddle:
        'Look closely at the wooden curve gripped by Artemisia’s left hand: what sharp metal attachments identify who she is pretending to be?',
      reveal:
        'Curved iron blades bolted onto a broken wooden wheel—the spiked torture wheel of Saint Catherine of Alexandria, which according to legend shattered when she touched it.',
    },
  },
  {
    id: 'butler_scotland_for_ever_1881',
    weekTitle: 'Masterpiece Archive · Victorian War Art',
    title: 'Scotland For Ever!',
    artist: 'Lady Elizabeth Butler',
    artistDates: '1846–1933',
    date: '1881',
    medium: 'Oil on canvas',
    location: 'Leeds Art Gallery',
    dimensions: '101.6 cm × 193 cm',
    image: '/images/masterpieces/butler_scotland_for_ever.jpg',
    artistPortrait: '/images/masterpieces/butler_portrait.jpg',
    artistPortraitCaption:
      'Lady Elizabeth Butler (née Thompson), Self-Portrait (1869), National Portrait Gallery',
    curatorBadge: 'Victorian History Painting · Battle of Waterloo',
    curatorHook:
      'Charging straight at the viewer at full gallop, the Royal Scots Greys roar out of the Waterloo smoke—painted by a woman artist who shattered the Royal Academy’s all-male battle monopoly.',
    thematicLinks: [
      'The Battle of Waterloo (1815) & British Memory',
      'Victorian Military Painting & Empire',
      'Women Painters Breaking Into History Art',
    ],
    artistBio: {
      headline: 'Britain’s Most Celebrated Nineteenth-Century Battle Painter',
      summary:
        'Born Elizabeth Thompson and married to Irish-born British Army officer Sir William Butler, she stunned Victorian London in 1874 with *The Roll Call*, forcing crowds to queue behind police cordons at the Royal Academy.',
      fastFacts: [
        'Came within two votes of becoming the first woman elected to the Royal Academy since its 1768 founding.',
        'Hired soldiers to pose in full 1815 bearskins and staged real cavalry charges across fields so she could study galloping hooves firsthand.',
        'Painted ordinary troopers’ raw terror, sweat, and exhaustion rather than distant posed generals.',
      ],
    },
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Forensic Look',
        badge: 'Silent Observation',
        color: '#f59e0b',
        icon: 'fa-magnifying-glass',
        question:
          'Look straight at the charging horses and the troopers’ faces: where has Butler placed the viewer, and what different expressions can you spot across the line?',
        teacherHint:
          'Notice the viewer is standing directly in the path of the hooves—some riders roar fiercely, others grip reins tightly with wide-eyed shock.',
      },
      {
        step: 2,
        timeRange: '02:00 – 00:30',
        phaseName: 'Turn & Talk',
        badge: 'Paired Discussion',
        color: '#8b5cf6',
        icon: 'fa-comments',
        question:
          'Turn to your partner: Why did Victorian critics refuse to believe a woman could paint a charging cavalry regiment until they inspected her canvases up close?',
        teacherHint:
          'Explain how Butler staged live cavalry charges and studied military gear to achieve gritty realism.',
      },
      {
        step: 3,
        timeRange: '00:30 – 00:00',
        phaseName: 'Final Verdict',
        badge: 'Classroom Consensus',
        color: '#ef4444',
        icon: 'fa-gavel',
        question:
          'Discussion Prompt: Does *Scotland For Ever!* glorify imperial British warfare—or does the frantic chaos and discarded kit in the mud quietly hint at the fatal cost of the Scots Greys’ over-charge?',
        teacherHint:
          'Remind pupils that the Royal Scots Greys cut deep into Napoleon’s lines at Waterloo before suffering catastrophic losses to French lancers.',
      },
    ],
    detectiveRiddle: {
      title: 'The Curator’s Detective Challenge',
      riddle:
        'Drop your gaze from the raised sabres down to the churned mud on the far-left foreground: what abandoned battlefield evidence hints at the enemy infantry already overrun?',
      reveal:
        'A discarded French flintlock musket, leather knapsack, and shako cap lying trampled in the mud beside the charging hooves.',
    },
  },
  {
    id: 'madox_brown_work_1865',
    weekTitle: 'Masterpiece Archive · Victorian Society',
    title: 'Work',
    artist: 'Ford Madox Brown',
    artistDates: '1821–1893',
    date: '1852–1865',
    medium: 'Oil on canvas',
    location: 'Manchester Art Gallery',
    dimensions: '137 cm × 197.3 cm',
    image: '/images/masterpieces/madox_brown_work.jpg',
    artistPortrait: '/images/masterpieces/madox_brown_portrait.jpg',
    artistPortraitCaption:
      'Ford Madox Brown, graphite drawing by Dante Gabriel Rossetti (1867), National Portrait Gallery',
    curatorBadge: 'Pre-Raphaelite Realism · Victorian Class & Labour',
    curatorHook:
      'An entire Victorian city crammed onto one sunlit Hampstead street: muscular trench-diggers in the pit, rich riders blocked behind, ragged orphans below, and philosophers watching on the right.',
    thematicLinks: [
      'Victorian Class Structure & Industrial Cities',
      'Sanitary Reform & Urban Infrastructure',
      'Pre-Raphaelite Social Realism (1850s–1860s)',
    ],
    artistBio: {
      headline: 'The Pre-Raphaelite Painter of Modern Social Conscience',
      summary:
        'Born in Calais to British parents and closely allied with the Pre-Raphaelite Brotherhood, Ford Madox Brown spent thirteen years painting *Work*—turning everyday London street labourers into the true heroes of Victorian Britain.',
      fastFacts: [
        'Set on The Mount in Hampstead, North London, where navvies were digging trenches to lay modern clean water mains.',
        'Includes real portraits of Victorian thinkers Thomas Carlyle and Christian Socialist F.D. Maurice standing on the far right.',
        'Purchased by Manchester Corporation in 1885, becoming the jewel of Manchester Art Gallery’s Victorian collection.',
      ],
    },
    starterQuestions: [
      {
        step: 1,
        timeRange: '03:00 – 02:00',
        phaseName: 'Forensic Look',
        badge: 'Silent Observation',
        color: '#f59e0b',
        icon: 'fa-magnifying-glass',
        question:
          'Divide the street into four groups—left pavement, central trench, horseback background, and right railing. How many different social classes has Madox Brown packed into one frame?',
        teacherHint:
          'Spot the barefoot flower-seller, parasol-carrying ladies, trench navvies, mounted gentleman, orphan children, and watching thinkers.',
      },
      {
        step: 2,
        timeRange: '02:00 – 00:30',
        phaseName: 'Turn & Talk',
        badge: 'Paired Discussion',
        color: '#8b5cf6',
        icon: 'fa-comments',
        question:
          'Turn to your partner: Look at who stands in bright sunlight at the very centre versus who is pushed into the shade or forced to halt behind the trench. What argument is Brown making about value in Victorian society?',
        teacherHint:
          'Notice the wealthy rider literally blocked by the navvies’ wooden barrier while the working men stand bathed in golden light.',
      },
      {
        step: 3,
        timeRange: '00:30 – 00:00',
        phaseName: 'Final Verdict',
        badge: 'Classroom Consensus',
        color: '#ef4444',
        icon: 'fa-gavel',
        question:
          'Discussion Prompt: Does *Work* celebrate Victorian progress and honest toil, or expose how sharply Britain’s class divide separated labourers, orphans, and idle wealth?',
        teacherHint:
          'Draw attention to the baby’s black mourning ribbon held by her bare-armed older sister in the foreground.',
      },
    ],
    detectiveRiddle: {
      title: 'The Curator’s Detective Challenge',
      riddle:
        'Look closely at the two men leaning against the wooden railing on the far-right pavement—and at the tiny baby held by the girl in red in the foreground: what real Victorian thinkers and personal tragedy are hidden here?',
      reveal:
        'On the far right stand famous writer Thomas Carlyle (smiling in his wide-brimmed hat) and reformer F.D. Maurice, representing “brain-workers”—while the baby in front wears a black ribbon of mourning for a recently dead mother.',
    },
  },
  {
    "id": "philae_temple_isis",
    "weekTitle": "Masterpiece Archive · Ancient Egypt",
    "title": "The Temple of Isis at Philae",
    "artist": "Ptolemaic Egyptian Builders (Photo: Warren LeMay)",
    "artistDates": "c. 280 BC – AD 100",
    "date": "c. 280 BC – AD 100",
    "medium": "Carved sandstone temple pylons (photograph)",
    "location": "Agilkia Island, Aswan, Egypt",
    "dimensions": "First Pylon: 18 m × 45.5 m",
    "image": "/images/upgraded/ks2-world/egypt_l6_blk3_philae_temple_of_isis.jpg",
    "curatorBadge": "Ancient World · Ptolemaic Sanctuary & Rescue",
    "curatorHook": "Twin towering pylons carved with Isis, Horus, and a Greek-speaking pharaoh — cut into 40,000 blocks in the 1970s to save them from rising Nile waters.",
    "thematicLinks": [
      "Ancient Egypt & Ptolemaic Rule",
      "Hieroglyphs, Gods & Sacred Architecture",
      "Modern Heritage Engineering (UNESCO Rescue)"
    ],
    "starterQuestions": [
      {
        "step": 1,
        "timeRange": "03:00 – 02:00",
        "phaseName": "Forensic Look",
        "badge": "Silent Observation",
        "color": "#f59e0b",
        "icon": "fa-magnifying-glass",
        "question": "Spot three gods or royal figures carved deep into the right-hand tower. What details tell you they follow ancient Egyptian traditions?",
        "teacherHint": "Isis wears her sun-disk and horns; falcon-headed Horus wears the double crown; the king raises his arm in royal salute."
      },
      {
        "step": 2,
        "timeRange": "02:00 – 00:30",
        "phaseName": "Turn & Talk",
        "badge": "Paired Discussion",
        "color": "#8b5cf6",
        "icon": "fa-comments",
        "question": "Why did Greek-speaking Ptolemaic rulers dress like ancient Egyptian pharaohs on temple walls?",
        "teacherHint": "Ruling foreign kings needed legitimacy, priestly support, and continuity with thousands of years of Egyptian belief."
      },
      {
        "step": 3,
        "timeRange": "00:30 – 00:00",
        "phaseName": "Final Verdict",
        "badge": "Classroom Consensus",
        "color": "#ef4444",
        "icon": "fa-gavel",
        "question": "Discussion Prompt: Was it right to spend millions lifting Philae block by block onto a new island?",
        "teacherHint": "Philae holds the very last dated Egyptian hieroglyph ever carved (AD 394)."
      }
    ],
    "detectiveRiddle": {
      "title": "The Curator’s Detective Challenge",
      "riddle": "Look at the bottom-right corner of the right pylon — why is there a huge smooth rounded hump tucked straight inside the carved stone wall?",
      "reveal": "It is natural Aswan granite bedrock! Ancient builders sculpted the wall directly over the living boulder so the gateway was anchored solidly to the island."
    }
  },
  {
    "id": "cape_sounion_poseidon",
    "weekTitle": "Masterpiece Archive · Ancient Greece",
    "title": "Temple of Poseidon, Cape Sounion",
    "artist": "Classical Athenian Architects (Photo: George E. Koronaios)",
    "artistDates": "c. 444–440 BC",
    "date": "c. 444–440 BC",
    "medium": "White Agrilesa marble Doric sanctuary (photograph)",
    "location": "Cape Sounion, Attica, Greece",
    "dimensions": "Cliff height: c. 60 m above Aegean Sea",
    "image": "/units/ks2_ancient_greece/assets/cape_sounion_poseidon_aegean.jpg",
    "curatorBadge": "Ancient Greece · Maritime Power & Belief",
    "curatorHook": "Four sixteen-flute marble columns soaring sixty metres above the Aegean — guiding Athenian sailors home while signalling naval power.",
    "thematicLinks": [
      "Classical Athens & Periclean Building",
      "Greek Gods, Sea Trade & Triremes",
      "Doric Architecture & Coastal Weathering"
    ],
    "starterQuestions": [
      {
        "step": 1,
        "timeRange": "03:00 – 02:00",
        "phaseName": "Forensic Look",
        "badge": "Silent Observation",
        "color": "#f59e0b",
        "icon": "fa-magnifying-glass",
        "question": "Look closely at the towering marble columns: what clues show they are stacked from separate stone drums rather than one solid pillar?",
        "teacherHint": "Horizontal seams divide each column into heavy interlocking drums."
      },
      {
        "step": 2,
        "timeRange": "02:00 – 00:30",
        "phaseName": "Turn & Talk",
        "badge": "Paired Discussion",
        "color": "#8b5cf6",
        "icon": "fa-comments",
        "question": "Why build a gleaming marble temple sixty metres up a lonely sea cliff?",
        "teacherHint": "Both thanking Poseidon for safe voyages AND advertising Athens’ wealth to every passing ship."
      },
      {
        "step": 3,
        "timeRange": "00:30 – 00:00",
        "phaseName": "Final Verdict",
        "badge": "Classroom Consensus",
        "color": "#ef4444",
        "icon": "fa-gavel",
        "question": "Discussion Prompt: Does architecture tell us more about what a city believed, or how it wanted rivals to see it?",
        "teacherHint": "Sounion rose at the exact same moment as the Parthenon in Athens (444–440 BC)."
      }
    ],
    "detectiveRiddle": {
      "title": "The Curator’s Detective Challenge",
      "riddle": "Why did the builders carve only 16 vertical grooves (flutes) into Sounion’s columns instead of the standard 20?",
      "reveal": "Wider, thicker ridges resisted fierce salt-laden sea winds blowing off the Aegean far better than delicate sharp edges."
    }
  },
  {
    "id": "isfahan_shah_mosque_1840",
    "weekTitle": "Masterpiece Archive · Islamic Architecture",
    "title": "Shah Mosque Courtyard, Isfahan",
    "artist": "Pascal Coste",
    "artistDates": "1787–1879",
    "date": "1840",
    "medium": "Hand-coloured lithographic architectural plate",
    "location": "Isfahan, Iran (plate from Monuments modernes de la Perse)",
    "dimensions": "Architectural folio plate",
    "image": "/images/upgraded/ks2-world/baghdad_l5_banner_islamic_courtyard_coste.jpg",
    "curatorBadge": "Islamic World · Tilework, Geometry & Scale",
    "curatorHook": "Soaring turquoise arches, twin diamond-patterned minarets, and tiny robed figures revealing a courtyard of breathtaking Safavid scale.",
    "thematicLinks": [
      "Islamic Art, Geometry & Tile Chemistry",
      "Early Modern Safavid & Persian Cities",
      "European Architectural Recording (19th Century)"
    ],
    "starterQuestions": [
      {
        "step": 1,
        "timeRange": "03:00 – 02:00",
        "phaseName": "Forensic Look",
        "badge": "Silent Observation",
        "color": "#f59e0b",
        "icon": "fa-magnifying-glass",
        "question": "How does Pascal Coste instantly show how enormous the blue tiled entrance arch is?",
        "teacherHint": "Tiny dark-robed human figures stand beside the sunlit rectangular pool in the foreground."
      },
      {
        "step": 2,
        "timeRange": "02:00 – 00:30",
        "phaseName": "Turn & Talk",
        "badge": "Paired Discussion",
        "color": "#8b5cf6",
        "icon": "fa-comments",
        "question": "How do shade, water, and blue-and-gold tilework work together in a hot, dry climate?",
        "teacherHint": "Deep vaulted iwans trap cool shade while the reflecting pool cools passing air and mirrors the sky."
      },
      {
        "step": 3,
        "timeRange": "00:30 – 00:00",
        "phaseName": "Final Verdict",
        "badge": "Classroom Consensus",
        "color": "#ef4444",
        "icon": "fa-gavel",
        "question": "Discussion Prompt: What can a painter’s measured architectural plate capture that a quick tourist snapshot might miss?",
        "teacherHint": "Coste carefully balanced colour, symmetry, and geometry without harsh camera glare or lens distortion."
      }
    ],
    "detectiveRiddle": {
      "title": "The Curator’s Detective Challenge",
      "riddle": "Glance right across the courtyard to the second smaller archway: what surprising wooden structure sits right on top of its tiled roof?",
      "reveal": "A delicate raised timber pavilion (cupola/balcony) overlooking the entire square — blending warm carved cedar with glazed ceramic tile."
    }
  },
  {
    "id": "ribe_viking_longhouse",
    "weekTitle": "Masterpiece Archive · Viking Age",
    "title": "Reconstructed Viking Longhouse, Ribe",
    "artist": "Ribe VikingeCenter Reconstruction (Photo: Sintakso)",
    "artistDates": "9th–10th century style",
    "date": "c. 900 (reconstruction)",
    "medium": "Timber, wattle-and-daub & reed thatch (photograph)",
    "location": "Ribe, Denmark",
    "dimensions": "Full-scale archaeological reconstruction",
    "image": "/units/ks2_anglo_saxons_vikings/assets/ribe_viking_longhouse.jpg",
    "curatorBadge": "Viking Age · Archaeology & Daily Life",
    "curatorHook": "Slanted oak buttresses, sprouting turf ridges, and small dark shutters — the real, warm home life behind medieval Viking headlines.",
    "thematicLinks": [
      "Anglo-Saxons, Vikings & North Sea Trade",
      "Archaeological Reconstruction from Post-Holes",
      "Medieval Timber Craft & Insulation"
    ],
    "starterQuestions": [
      {
        "step": 1,
        "timeRange": "03:00 – 02:00",
        "phaseName": "Forensic Look",
        "badge": "Silent Observation",
        "color": "#f59e0b",
        "icon": "fa-magnifying-glass",
        "question": "Spot three smart building features designed to survive cold, wet North Sea winters.",
        "teacherHint": "Steep thick reed thatch, slanted oak wind-braces, smooth lime-washed clay walls, and tiny shutters instead of drafty glass."
      },
      {
        "step": 2,
        "timeRange": "02:00 – 00:30",
        "phaseName": "Turn & Talk",
        "badge": "Paired Discussion",
        "color": "#8b5cf6",
        "icon": "fa-comments",
        "question": "If wooden houses rot away after a thousand years, how do archaeologists know what this Ribe house looked like?",
        "teacherHint": "Post-holes stained into soil, charred daub fragments, plank walkways, and careful engineering tests."
      },
      {
        "step": 3,
        "timeRange": "00:30 – 00:00",
        "phaseName": "Final Verdict",
        "badge": "Classroom Consensus",
        "color": "#ef4444",
        "icon": "fa-gavel",
        "question": "Discussion Prompt: Does this house make you picture Vikings mainly as raiders, or as traders and builders?",
        "teacherHint": "Ribe was Scandinavia’s oldest trading town, linked by ship straight to York and Dublin."
      }
    ],
    "detectiveRiddle": {
      "title": "The Curator’s Detective Challenge",
      "riddle": "Why are the stout oak posts along the shaded left wall leaning inward at an angle instead of standing straight up?",
      "reveal": "They act as diagonal buttresses, bracing the heavy roof weight against fierce coastal gales so the walls never buckle outward."
    }
  },
  {
    "id": "benin_brass_plaque",
    "weekTitle": "Masterpiece Archive · Kingdom of Benin",
    "title": "Royal Cast-Brass Plaque of Benin",
    "artist": "Igun Eronmwon Royal Brass Casters Guild (Photo: Vassil)",
    "artistDates": "16th century",
    "date": "c. 1550",
    "medium": "Lost-wax cast brass high relief (photograph)",
    "location": "Kingdom of Benin (modern-day Nigeria)",
    "dimensions": "Palace pillar relief plaque",
    "image": "/units/ks2_kingdom_of_benin/assets/banner_unit_hero.jpg",
    "curatorBadge": "West Africa · Lost-Wax Royal Mastery",
    "curatorHook": "Two Edo court chiefs stepping straight out of solid molten brass — coral-bead collars, river-leaf backgrounds, and a palace nail hole intact.",
    "thematicLinks": [
      "Kingdom of Benin & Edo Guild Craft",
      "Lost-Wax Casting Technology",
      "Heritage, Empire & Museum Return Debates"
    ],
    "starterQuestions": [
      {
        "step": 1,
        "timeRange": "03:00 – 02:00",
        "phaseName": "Forensic Look",
        "badge": "Silent Observation",
        "color": "#f59e0b",
        "icon": "fa-magnifying-glass",
        "question": "Look closely at the two figures: which details signal they held very high rank at the Oba’s royal court?",
        "teacherHint": "Tall beaded coral crowns, stacked coral neck collars covering the chin, patterned cuffs, and ceremonial objects."
      },
      {
        "step": 2,
        "timeRange": "02:00 – 00:30",
        "phaseName": "Turn & Talk",
        "badge": "Paired Discussion",
        "color": "#8b5cf6",
        "icon": "fa-comments",
        "question": "Why was casting a single plaque by the lost-wax method such an extraordinary technical achievement?",
        "teacherHint": "Every figure had to be carved in wax first, packed in clay, and poured in one flawless shot of molten brass — zero second chances."
      },
      {
        "step": 3,
        "timeRange": "00:30 – 00:00",
        "phaseName": "Final Verdict",
        "badge": "Classroom Consensus",
        "color": "#ef4444",
        "icon": "fa-gavel",
        "question": "Discussion Prompt: What happens to a kingdom’s history when hundreds of its palace records are carried overseas?",
        "teacherHint": "Link respectfully to the 1897 British expedition and modern debates over returning Benin artworks."
      }
    ],
    "detectiveRiddle": {
      "title": "The Curator’s Detective Challenge",
      "riddle": "Find the small dark circular hole near the top-left edge. What practical purpose did it serve inside Benin City’s palace?",
      "reveal": "It was a nail hole! Hundreds of brass plaques were fastened upright in gleaming rows onto towering wooden palace pillars like a metal library of court history."
    }
  },
  {
    "id": "iron_bridge_coalbrookdale",
    "weekTitle": "Masterpiece Archive · Industrial Revolution",
    "title": "The Iron Bridge at Coalbrookdale",
    "artist": "Thomas Frederick Burney",
    "artistDates": "1765–1785",
    "date": "c. 1780–1785",
    "medium": "Watercolour on paper",
    "location": "Yale Center for British Art, New Haven",
    "dimensions": "Landscape watercolour",
    "image": "/images/upgraded/ks3-empire-gw/ind_l1_banner_iron_bridge_coalbrookdale.jpg",
    "curatorBadge": "Industrial Revolution · Birth of Iron Engineering",
    "curatorHook": "The world’s first major cast-iron arch rising over packhorses and sailing barges — still pinned together using wooden carpentry joints.",
    "thematicLinks": [
      "Industrial Revolution & Ironmaking (Abraham Darby III)",
      "Transport Before Steam Railways",
      "Georgian Visual Culture & Tourism"
    ],
    "starterQuestions": [
      {
        "step": 1,
        "timeRange": "03:00 – 02:00",
        "phaseName": "Forensic Look",
        "badge": "Silent Observation",
        "color": "#f59e0b",
        "icon": "fa-magnifying-glass",
        "question": "Find clues of BOTH the old rural world AND the new industrial age inside this single watercolour.",
        "teacherHint": "Old: packhorses, wooden sailing barges, cottages. New: giant cast-iron arch, faint furnace smoke curls."
      },
      {
        "step": 2,
        "timeRange": "02:00 – 00:30",
        "phaseName": "Turn & Talk",
        "badge": "Paired Discussion",
        "color": "#8b5cf6",
        "icon": "fa-comments",
        "question": "Why did engineers copy wooden dovetail joints when building the world’s first great cast-iron bridge?",
        "teacherHint": "Bolts, rivets, and welding for massive iron spans had not been perfected yet — innovators borrow shapes from familiar craft."
      },
      {
        "step": 3,
        "timeRange": "00:30 – 00:00",
        "phaseName": "Final Verdict",
        "badge": "Classroom Consensus",
        "color": "#ef4444",
        "icon": "fa-gavel",
        "question": "Discussion Prompt: Does Burney make the Industrial Revolution look exciting and peaceful, or noisy and polluting?",
        "teacherHint": "Notice soft watercolour skies and tourists — unlike the blazing furnaces drawn by other visitors after dark."
      }
    ],
    "detectiveRiddle": {
      "title": "The Curator’s Detective Challenge",
      "riddle": "Why didn’t Abraham Darby III drop massive stone piers into the middle of the River Severn to hold his iron deck up?",
      "reveal": "A single sweeping clear span let tall-masted Severn barges glide underneath without stopping or risking collisions during winter floods."
    }
  },
  {
    "id": "nightingale_scutari_1856",
    "weekTitle": "Masterpiece Archive · Medicine & Public Health",
    "title": "Florence Nightingale’s Ward at Scutari",
    "artist": "William Simpson (lith. E. Walker)",
    "artistDates": "1823–1899",
    "date": "1856",
    "medium": "Hand-coloured tinted lithograph",
    "location": "Library of Congress, Washington, D.C.",
    "dimensions": "Crimean War folio plate",
    "image": "/images/postcards/scutari_ward_loc_1856.jpg",
    "curatorBadge": "Medicine · Hygiene, Evidence & Print Reliability",
    "curatorHook": "No romantic lamp in sight — Florence Nightingale holding written reports inside a scrubbed, bright, ventilated hospital ward.",
    "thematicLinks": [
      "Crimean War Nursing & Hospital Reform",
      "Miasma, Fresh Air & Sanitation Before Germ Theory",
      "Source Reliability: Celebratory Victorian Prints"
    ],
    "starterQuestions": [
      {
        "step": 1,
        "timeRange": "03:00 – 02:00",
        "phaseName": "Forensic Look",
        "badge": "Silent Observation",
        "color": "#f59e0b",
        "icon": "fa-magnifying-glass",
        "question": "List three details inside the ward that prove cleanliness and order mattered here.",
        "teacherHint": "Open arched windows, raised wooden floorboards, spaced iron/wooden beds with white sheets, slippers tidily tucked away."
      },
      {
        "step": 2,
        "timeRange": "02:00 – 00:30",
        "phaseName": "Turn & Talk",
        "badge": "Paired Discussion",
        "color": "#8b5cf6",
        "icon": "fa-comments",
        "question": "Why might a historian treat this 1856 print carefully as evidence of conditions at Scutari throughout the war?",
        "teacherHint": "Printed in 1856 to reassure the British public, it shows the reformed ideal rather than the filthy chaos of November 1854."
      },
      {
        "step": 3,
        "timeRange": "00:30 – 00:00",
        "phaseName": "Final Verdict",
        "badge": "Classroom Consensus",
        "color": "#ef4444",
        "icon": "fa-gavel",
        "question": "Discussion Prompt: What changed hospitals more — kind bedside care, or Nightingale’s statistics proving hygiene slashed deaths?",
        "teacherHint": "Her famous rose-shaped polar area diagrams forced Parliament and Army doctors to act."
      }
    ],
    "detectiveRiddle": {
      "title": "The Curator’s Detective Challenge",
      "riddle": "Forget the famous “Lady with the Lamp” nickname: what is Florence Nightingale actually holding just left of the central stove?",
      "reveal": "Crisp sheets of white paper — inspection reports and written records! Statistics and administration saved far more lives than walking at night alone."
    }
  },
  {
    "id": "kitty_hawk_flight_1903",
    "weekTitle": "Masterpiece Archive · Pioneers of Flight",
    "title": "First Powered Flight, Kitty Hawk",
    "artist": "John T. Daniels",
    "artistDates": "1873–1948",
    "date": "17 December 1903",
    "medium": "Gelatin silver print (Library of Congress)",
    "location": "Kill Devil Hills, Kitty Hawk, North Carolina",
    "dimensions": "Glass-plate negative photograph",
    "image": "/units/ks1_pioneers_flight_exploration/assets/wright_first_flight_1903.jpg",
    "curatorBadge": "Modern Science · Twelve Seconds That Changed Earth",
    "curatorHook": "Orville Wright lies flat steering by hip cradle while Wilbur sprints behind — captured by a coastguard pressing a shutter for the very first time.",
    "thematicLinks": [
      "Pioneers of Flight & Twentieth-Century Invention",
      "Scientific Method: Wind Tunnels & Trial-and-Error",
      "Witness Photography in History"
    ],
    "starterQuestions": [
      {
        "step": 1,
        "timeRange": "03:00 – 02:00",
        "phaseName": "Forensic Look",
        "badge": "Silent Observation",
        "color": "#f59e0b",
        "icon": "fa-magnifying-glass",
        "question": "Look right below the white lower wing: where are the wheels, and how did the aeroplane launch off soft beach sand?",
        "teacherHint": "It has wooden skids instead of wheels and slid along a 60-foot wooden monorail track."
      },
      {
        "step": 2,
        "timeRange": "02:00 – 00:30",
        "phaseName": "Turn & Talk",
        "badge": "Paired Discussion",
        "color": "#8b5cf6",
        "icon": "fa-comments",
        "question": "Why did two bicycle-shop brothers beat richly funded universities to the first powered flight?",
        "teacherHint": "Careful small-scale testing with homemade wind tunnels and hundreds of glider flights before fitting an engine."
      },
      {
        "step": 3,
        "timeRange": "00:30 – 00:00",
        "phaseName": "Final Verdict",
        "badge": "Classroom Consensus",
        "color": "#ef4444",
        "icon": "fa-gavel",
        "question": "Discussion Prompt: Only twelve seconds and 120 feet — why is this modest beach hop considered a massive turning point?",
        "teacherHint": "Within 66 years, Neil Armstrong carried a piece of this exact muslin wing fabric onto the Moon."
      }
    ],
    "detectiveRiddle": {
      "title": "The Curator’s Detective Challenge",
      "riddle": "Why isn’t Orville Wright sitting upright in a pilot’s chair between the wings?",
      "reveal": "He lay flat on his stomach to reduce air drag, shifting his hips inside a wooden cradle wired to twist the wingtips and steer the Flyer."
    }
  },
  {
    "id": "bletchley_colossus_1944",
    "weekTitle": "Masterpiece Archive · World War II & Computing",
    "title": "Codebreakers at Colossus",
    "artist": "GC&CS Official Photographer",
    "artistDates": "1944",
    "date": "1944",
    "medium": "Official Crown photograph (The National Archives)",
    "location": "Block F, Bletchley Park, Buckinghamshire",
    "dimensions": "Archival black-and-white print",
    "image": "/units/ks2_ww2/assets/colossus_computer_bletchley.jpg",
    "curatorBadge": "WWII · Women, Secret Tech & Computing History",
    "curatorHook": "Two Wrens feed punched paper tape past glowing glass valves at 5,000 letters a second — kept top secret for thirty years after VE Day.",
    "thematicLinks": [
      "World War II Home Front & D-Day Intelligence",
      "Women’s Royal Naval Service (Wrens) at Bletchley Park",
      "Birth of Electronic Digital Computing"
    ],
    "starterQuestions": [
      {
        "step": 1,
        "timeRange": "03:00 – 02:00",
        "phaseName": "Forensic Look",
        "badge": "Silent Observation",
        "color": "#f59e0b",
        "icon": "fa-magnifying-glass",
        "question": "Compare Colossus with a modern laptop or phone: what parts here look completely unfamiliar?",
        "teacherHint": "Loop of punched paper tape over metal pulleys, hanging patch cables, sloping bank of switches, rows of glowing glass valves."
      },
      {
        "step": 2,
        "timeRange": "02:00 – 00:30",
        "phaseName": "Turn & Talk",
        "badge": "Paired Discussion",
        "color": "#8b5cf6",
        "icon": "fa-comments",
        "question": "Why did the women operating Colossus stay completely silent about their wartime work until the 1970s?",
        "teacherHint": "Cold War secrecy protected Britain’s codebreaking methods — meaning families never knew their role for decades."
      },
      {
        "step": 3,
        "timeRange": "00:30 – 00:00",
        "phaseName": "Final Verdict",
        "badge": "Classroom Consensus",
        "color": "#ef4444",
        "icon": "fa-gavel",
        "question": "Discussion Prompt: Who deserves more credit for D-Day’s secrecy — Tommy Flowers’ machine, or the trained Wrens keeping it running day and night?",
        "teacherHint": "Great opportunity to highlight teamwork between engineers, mathematicians, and skilled operators."
      }
    ],
    "detectiveRiddle": {
      "title": "The Curator’s Detective Challenge",
      "riddle": "Spot the huge continuous ribbon looping over spinning metal wheels beside the right-hand Wren. What was it made of?",
      "reveal": "Glued punched paper tape! Beams of light shone through tiny holes at 5,000 characters per second to break German High Command Lorenz ciphers."
    }
  },
  {
    "id": "march_on_washington_1963",
    "weekTitle": "Masterpiece Archive · US Civil Rights",
    "title": "The March on Washington",
    "artist": "Rowland Scherman (USIA)",
    "artistDates": "b. 1937",
    "date": "28 August 1963",
    "medium": "Official USIA documentary photograph",
    "location": "Washington, D.C. (US National Archives)",
    "dimensions": "35 mm archival negative print",
    "image": "/images/usa_march_on_washington_leaders.jpg",
    "curatorBadge": "Civil Rights · Coalition, Discipline & Media Strategy",
    "curatorHook": "Matching printed placards and linked hands — capturing the broad peaceful coalition behind the 1963 March for Jobs and Freedom.",
    "thematicLinks": [
      "US Civil Rights Movement (1954–1965)",
      "Non-Violent Mass Protest & Television Visibility",
      "Civil Rights Act (1964) & Voting Rights Act (1965)"
    ],
    "starterQuestions": [
      {
        "step": 1,
        "timeRange": "03:00 – 02:00",
        "phaseName": "Forensic Look",
        "badge": "Silent Observation",
        "color": "#f59e0b",
        "icon": "fa-magnifying-glass",
        "question": "Read the three biggest placards overhead. Why do they demand BOTH jobs AND voting/school rights?",
        "teacherHint": "Full march name: March on Washington for Jobs and Freedom — economic equality mattered alongside civil rights."
      },
      {
        "step": 2,
        "timeRange": "02:00 – 00:30",
        "phaseName": "Turn & Talk",
        "badge": "Paired Discussion",
        "color": "#8b5cf6",
        "icon": "fa-comments",
        "question": "Why did organisers print crisp matching signs and march arm in arm rather than carrying handwritten slogans?",
        "teacherHint": "Clear, dignified unity built trust on national television across America and left Congress little room to dismiss the crowd."
      },
      {
        "step": 3,
        "timeRange": "00:30 – 00:00",
        "phaseName": "Final Verdict",
        "badge": "Classroom Consensus",
        "color": "#ef4444",
        "icon": "fa-gavel",
        "question": "Discussion Prompt: Most textbooks remember one speech from this day — what important truth does this wider photograph add?",
        "teacherHint": "A 250,000-strong coalition spanning labour unions, faith groups, and civil rights veterans such as A. Philip Randolph."
      }
    ],
    "detectiveRiddle": {
      "title": "The Curator’s Detective Challenge",
      "riddle": "Spot the smiling white-haired veteran leader right underneath “WE DEMAND VOTING RIGHTS NOW!” — how long had he been planning a march like this?",
      "reveal": "Twenty-two years! Union organiser A. Philip Randolph first proposed a March on Washington way back in 1941."
    }
  },
  {
    "id": "berlin_wall_crane_1989",
    "weekTitle": "Masterpiece Archive · Cold War Finale",
    "title": "Lifting the Berlin Wall",
    "artist": "SSgt. F. Lee Corkran (US Air Force)",
    "artistDates": "Official USAF photograph",
    "date": "21 December 1989",
    "medium": "Official colour documentary photograph",
    "location": "Brandenburg Gate, Berlin (US National Archives)",
    "dimensions": "35 mm archival transparency",
    "image": "/images/gcse_cold_war/kt3/cw_l12_banner_brandenburg_gate_wall_1989.jpg",
    "curatorBadge": "Cold War · The Wall Opens Peacefully",
    "curatorHook": "Under bright floodlights, a green mobile crane plucks out a concrete slab painted “Eventually every wall falls” right before the Brandenburg Gate.",
    "thematicLinks": [
      "Fall of the Berlin Wall (9 November 1989)",
      "Peaceful Citizen Protest & Collapse of Cold War Division",
      "German Reunification (1990)"
    ],
    "starterQuestions": [
      {
        "step": 1,
        "timeRange": "03:00 – 02:00",
        "phaseName": "Forensic Look",
        "badge": "Silent Observation",
        "color": "#f59e0b",
        "icon": "fa-magnifying-glass",
        "question": "Spot three details that show the old Cold War danger has suddenly turned calm.",
        "teacherHint": "Crane lifting a wall slab out, East German border guards quietly watching with cameras, officials and onlookers chatting in the gap."
      },
      {
        "step": 2,
        "timeRange": "02:00 – 00:30",
        "phaseName": "Turn & Talk",
        "badge": "Paired Discussion",
        "color": "#8b5cf6",
        "icon": "fa-comments",
        "question": "Why did the photographer wait until night to frame the green crane against the floodlit Brandenburg Gate?",
        "teacherHint": "Dramatic contrast highlights both the bright open gap and the historic German symbol towering behind it."
      },
      {
        "step": 3,
        "timeRange": "00:30 – 00:00",
        "phaseName": "Final Verdict",
        "badge": "Classroom Consensus",
        "color": "#ef4444",
        "icon": "fa-gavel",
        "question": "Discussion Prompt: What mattered more in bringing down the Wall — superpower diplomacy, or ordinary citizens marching peacefully?",
        "teacherHint": "Connect Gorbachev’s non-intervention stance with massive peaceful protests across East Germany in autumn 1989."
      }
    ],
    "detectiveRiddle": {
      "title": "The Curator’s Detective Challenge",
      "riddle": "Read the big red painted German words on the left white concrete panel — “Irgendwann fällt jede...” What do they translate to?",
      "reveal": "“Eventually every wall falls” — painted before November 1989 and literally splitting open right beneath the crane hook."
    }
  },
  {
    "id": "alexander_mosaic_pompeii",
    "weekTitle": "Masterpiece Archive · Ancient Worlds",
    "title": "The Alexander Mosaic",
    "artist": "Roman Mosaic Workshop (after a Greek painting)",
    "artistDates": "c. 100 BC (original c. 315 BC)",
    "date": "c. 100 BC",
    "medium": "Stone and glass tesserae floor mosaic",
    "location": "House of the Faun, Pompeii (National Archaeological Museum, Naples)",
    "dimensions": "272 cm × 513 cm",
    "image": "/images/ocr_ancient/alexander_cover_mosaic.jpg",
    "curatorBadge": "Ancient Greece & Persia · Battle of Issus / Gaugamela",
    "curatorHook": "Over a million tiny stone cubes freeze bareheaded Alexander charging straight at King Darius III, whose empty hand reaches back for a fallen guard.",
    "thematicLinks": [
      "Alexander the Great & the Fall of the Persian Empire",
      "Ancient Military Propaganda & Macedonian Sarissa Tactics",
      "Pompeii & Roman Reception of Greek History"
    ],
    "starterQuestions": [
      {
        "step": 1,
        "timeRange": "03:00 – 02:00",
        "phaseName": "Forensic Look",
        "badge": "Silent Observation",
        "color": "#f59e0b",
        "icon": "fa-magnifying-glass",
        "question": "Compare Alexander’s face and posture on the left with Darius III standing in his chariot on the right.",
        "teacherHint": "Alexander rides bareheaded locking eyes ahead; Darius looks back in alarm with one hand outstretched."
      },
      {
        "step": 2,
        "timeRange": "02:00 – 00:30",
        "phaseName": "Turn & Talk",
        "badge": "Paired Discussion",
        "color": "#8b5cf6",
        "icon": "fa-comments",
        "question": "Why did the artist place the driver’s whip, slanting pikes, and plunging horses all driving right?",
        "teacherHint": "Strong diagonal lines build cinematic movement and force viewers to feel Darius’s defeat."
      },
      {
        "step": 3,
        "timeRange": "00:30 – 00:00",
        "phaseName": "Final Verdict",
        "badge": "Classroom Consensus",
        "color": "#ef4444",
        "icon": "fa-gavel",
        "question": "Discussion Prompt: Does this floor mosaic celebrate Alexander’s unstoppable genius — or ask viewers to pity a defeated king?",
        "teacherHint": "Point to the human tragedy of the dying Persian guard and the soldier reflected in his own shield."
      }
    ],
    "detectiveRiddle": {
      "title": "The Curator’s Detective Challenge",
      "riddle": "Look down near the spinning chariot wheel beneath the plunging black horses — what astonishing reflection did the mosaicist build?",
      "reveal": "A fallen Persian soldier stares directly into his own polished bronze shield, showing his face reflected in tiny stone cubes."
    }
  },
  {
    "id": "cleopatra_berlin_bust",
    "weekTitle": "Masterpiece Archive · Ptolemaic Egypt",
    "title": "Marble Portrait Head of Cleopatra VII",
    "artist": "Hellenistic Royal Sculptor (attributed)",
    "artistDates": "c. 40–30 BC",
    "date": "c. 40–30 BC",
    "medium": "Carved marble",
    "location": "Antikensammlung, Altes Museum, Berlin",
    "dimensions": "Height c. 29 cm",
    "image": "/images/ocr_ancient/cleopatra_cover_berlin_bust.jpg",
    "curatorBadge": "Ptolemaic Egypt · Politics & Royal Image",
    "curatorHook": "No Hollywood eyeliner or jewelled cobra — just cool white marble, a hooked nose matching her coins, and the wide Greek royal diadem.",
    "thematicLinks": [
      "Cleopatra VII & Ptolemaic Rule in Egypt",
      "Augustan Propaganda vs Contemporary Royal Portraits",
      "Hellenistic Monarchy & Women in Ancient Politics"
    ],
    "starterQuestions": [
      {
        "step": 1,
        "timeRange": "03:00 – 02:00",
        "phaseName": "Forensic Look",
        "badge": "Silent Observation",
        "color": "#f59e0b",
        "icon": "fa-magnifying-glass",
        "question": "Spot three details that make this portrait look very different from modern films about Cleopatra.",
        "teacherHint": "Plain wide cloth diadem, braided melon hairstyle without jewellery, strong un-idealised nose and jaw."
      },
      {
        "step": 2,
        "timeRange": "02:00 – 00:30",
        "phaseName": "Turn & Talk",
        "badge": "Paired Discussion",
        "color": "#8b5cf6",
        "icon": "fa-comments",
        "question": "Why does matching this carved head to silver coins help historians identify an unlabelled statue?",
        "teacherHint": "Her coins carry both her name and this distinctive nose, chin, hairstyle, and royal diadem."
      },
      {
        "step": 3,
        "timeRange": "00:30 – 00:00",
        "phaseName": "Final Verdict",
        "badge": "Classroom Consensus",
        "color": "#ef4444",
        "icon": "fa-gavel",
        "question": "Discussion Prompt: Why did Roman writers after 30 BC paint Cleopatra as an exotic seductress instead of a cool-headed monarch?",
        "teacherHint": "Augustus framed the civil war against Antony as a fight against a dangerous foreign queen."
      }
    ],
    "detectiveRiddle": {
      "title": "The Curator’s Detective Challenge",
      "riddle": "Which plain cloth detail wrapped above her forehead proves she claimed Greek royal authority rather than Roman office?",
      "reveal": "The wide Hellenistic diadem ribbon — worn by Alexander the Great’s successors across the eastern Mediterranean."
    }
  },
  {
    "id": "rome_villanovan_hut_urn",
    "weekTitle": "Masterpiece Archive · Early Rome",
    "title": "Villanovan Bronze Hut Urn",
    "artist": "Iron Age Central Italian Metalworker",
    "artistDates": "9th–8th century BC",
    "date": "9th–8th century BC",
    "medium": "Hammered and riveted bronze",
    "location": "Archaeological Museum (Iron Age Latium/Etruria)",
    "dimensions": "Miniature cinerary vessel",
    "image": "/images/ocr_ancient/rome_villanovan_hut_urn.jpg",
    "curatorBadge": "Foundations of Rome · Archaeology vs Legend",
    "curatorHook": "Before marble forums or Romulus and Remus, early central Italians buried wealthy leaders’ ashes inside miniature riveted bronze huts.",
    "thematicLinks": [
      "Origins of Rome: Myth vs Archaeology (Palatine Huts)",
      "Villanovan & Etruscan Burial Practices",
      "Wealth, Craft & Social Hierarchy in Early Latium"
    ],
    "starterQuestions": [
      {
        "step": 1,
        "timeRange": "03:00 – 02:00",
        "phaseName": "Forensic Look",
        "badge": "Silent Observation",
        "color": "#f59e0b",
        "icon": "fa-magnifying-glass",
        "question": "Which real house features did the metalworker copy straight onto this small bronze container?",
        "teacherHint": "Round wall, sloping roof, crossed horned ridge poles, and a latched doorway."
      },
      {
        "step": 2,
        "timeRange": "02:00 – 00:30",
        "phaseName": "Turn & Talk",
        "badge": "Paired Discussion",
        "color": "#8b5cf6",
        "icon": "fa-comments",
        "question": "Why does comparing this urn to clay examples help prove social inequality long before Rome had kings?",
        "teacherHint": "Only rich families could afford skilled smiths hammering and riveting imported bronze sheets."
      },
      {
        "step": 3,
        "timeRange": "00:30 – 00:00",
        "phaseName": "Final Verdict",
        "badge": "Classroom Consensus",
        "color": "#ef4444",
        "icon": "fa-gavel",
        "question": "Discussion Prompt: What do archaeologists learn from a tiny hut urn that Roman legends about Romulus hide?",
        "teacherHint": "Early Rome grew gradually from ordinary Iron Age farming villages, not an instant marble city."
      }
    ],
    "detectiveRiddle": {
      "title": "The Curator’s Detective Challenge",
      "riddle": "Spot the little metal loops flanking the open doorway on the left — what everyday home feature are they copying?",
      "reveal": "A wooden door bar! Families inserted a tiny metal pin through the loops to lock the deceased’s ashes safely inside their miniature home."
    }
  },
  {
    "id": "stonehenge_aerial_1928",
    "weekTitle": "Masterpiece Archive · Prehistoric Britain",
    "title": "Stonehenge from the Sky (1928)",
    "artist": "Royal Air Force Aerial Photography Unit",
    "artistDates": "12 July 1928",
    "date": "12 July 1928",
    "medium": "Silver gelatin aerial photograph (1,000 ft)",
    "location": "Salisbury Plain, Wiltshire (Crown Copyright Expired)",
    "dimensions": "Archival reconnaissance plate",
    "image": "/units/ks2_stone_to_iron_age/assets/stonehenge_aerial_henge_ditch_1928.jpg",
    "curatorBadge": "Stone Age to Iron Age · Aerial Archaeology",
    "curatorHook": "Cars parked metres from the stones, WWI sheds up top — and a ring of tiny white chalk dots almost invisible from the ground.",
    "thematicLinks": [
      "Neolithic Britain & Monument Building",
      "How Aerial Photography Unlocks Hidden Archaeology",
      "Changing Heritage Protection (1928 vs Today)"
    ],
    "starterQuestions": [
      {
        "step": 1,
        "timeRange": "03:00 – 02:00",
        "phaseName": "Forensic Look",
        "badge": "Silent Observation",
        "color": "#f59e0b",
        "icon": "fa-magnifying-glass",
        "question": "Spot two details in this photo that show it was taken in 1928 — not 3000 BC or today.",
        "teacherHint": "Vintage motorcars parked beside the road, WWI aircraft hangars top-left, and the white RAF ink stamp."
      },
      {
        "step": 2,
        "timeRange": "02:00 – 00:30",
        "phaseName": "Turn & Talk",
        "badge": "Paired Discussion",
        "color": "#8b5cf6",
        "icon": "fa-comments",
        "question": "Why can a camera 1,000 feet up reveal ancient clues that hikers walking right past miss?",
        "teacherHint": "Height lets the circular ditch, bank, and ring of white chalk Aubrey Holes stand out as a complete pattern."
      },
      {
        "step": 3,
        "timeRange": "00:30 – 00:00",
        "phaseName": "Final Verdict",
        "badge": "Classroom Consensus",
        "color": "#ef4444",
        "icon": "fa-gavel",
        "question": "Discussion Prompt: Should visitors still be allowed to park right beside ancient monuments like in 1928?",
        "teacherHint": "Balance close access and wonder against protecting fragile chalk earthworks and archaeology."
      }
    ],
    "detectiveRiddle": {
      "title": "The Curator’s Detective Challenge",
      "riddle": "Count along the curved bank left of the standing stones — what are those neat tiny white dots?",
      "reveal": "The 56 Aubrey Holes! Neolithic builders dug them around 3000 BC using antler picks — long before the famous big stone circle stood."
    }
  },
  {
    "id": "palenque_temple_inscriptions",
    "weekTitle": "Masterpiece Archive · Maya World",
    "title": "Temple of the Inscriptions, Palenque",
    "artist": "Classic Maya Royal Architects & Carvers",
    "artistDates": "7th century AD (d. AD 683)",
    "date": "c. AD 683",
    "medium": "Stepped limestone pyramid and carved sanctuary",
    "location": "Palenque, Chiapas, Mexico",
    "dimensions": "Height c. 22.8 m (9 stepped layers)",
    "image": "/units/ks2_maya_civilisation/assets/palenque_temple_of_inscriptions.jpg",
    "curatorBadge": "Classic Maya · Royal Tombs & Engineering",
    "curatorHook": "Nine steep limestone tiers rising from the rainforest — hiding a secret rubble-packed stair diving straight to King Pakal’s jade tomb.",
    "thematicLinks": [
      "Classic Maya Cities & Rainforest Architecture",
      "King K’inich Janaab’ Pakal & Maya Hieroglyphs",
      "Maya Beliefs About the Nine Layers of the Underworld"
    ],
    "starterQuestions": [
      {
        "step": 1,
        "timeRange": "03:00 – 02:00",
        "phaseName": "Forensic Look",
        "badge": "Silent Observation",
        "color": "#f59e0b",
        "icon": "fa-magnifying-glass",
        "question": "Count the stone layers stepping up from the lawn and spot the five dark doorways at the very top.",
        "teacherHint": "Nine stepped terraces echo the nine levels of the Maya underworld."
      },
      {
        "step": 2,
        "timeRange": "02:00 – 00:30",
        "phaseName": "Turn & Talk",
        "badge": "Paired Discussion",
        "color": "#8b5cf6",
        "icon": "fa-comments",
        "question": "Why did Maya builders pack the hidden staircase leading to King Pakal’s tomb solid with stones and rubble?",
        "teacherHint": "To guard the royal tomb and keep grave robbers out for more than a thousand years."
      },
      {
        "step": 3,
        "timeRange": "00:30 – 00:00",
        "phaseName": "Final Verdict",
        "badge": "Classroom Consensus",
        "color": "#ef4444",
        "icon": "fa-gavel",
        "question": "Discussion Prompt: How does this temple challenge the myth that rainforest civilisations were less advanced than desert empires?",
        "teacherHint": "Over 600 carved glyph blocks, precise corbel vaulting, and multi-generational stone engineering."
      }
    ],
    "detectiveRiddle": {
      "title": "The Curator’s Detective Challenge",
      "riddle": "What tiny clue on the stone floor of the top room helped archaeologists discover Pakal’s hidden staircase in 1952?",
      "reveal": "Carved finger-holes in a large stone slab! Lifting it revealed a secret stairway diving 25 metres underground to a jade-masked king."
    }
  },
  {
    "id": "crystal_palace_hyde_park_1851",
    "weekTitle": "Masterpiece Archive · Victorian Britain",
    "title": "The Crystal Palace in Hyde Park",
    "artist": "Joseph Paxton (architect) · Hand-coloured lithograph",
    "artistDates": "1851",
    "date": "1851",
    "medium": "Hand-coloured lithograph",
    "location": "Hyde Park, London (Great Exhibition)",
    "dimensions": "564 m long · over 900,000 sq ft of glass",
    "image": "/units/ks2_victorian_britain/assets/banner_l5_crystal_palace_hyde_park_1851.jpg",
    "curatorBadge": "Victorian Britain · The Great Exhibition (1851)",
    "curatorHook": "Two hundred famous architects failed — then a head gardener sketched a giant iron-and-glass box tall enough to save Hyde Park’s elm trees.",
    "thematicLinks": [
      "The Great Exhibition of 1851 & Victorian Innovation",
      "Prefabricated Iron & Glass Architecture",
      "Leisure, Railways & Britain’s Industrial Empire"
    ],
    "starterQuestions": [
      {
        "step": 1,
        "timeRange": "03:00 – 02:00",
        "phaseName": "Forensic Look",
        "badge": "Silent Observation",
        "color": "#f59e0b",
        "icon": "fa-magnifying-glass",
        "question": "Look closely at the roof shape and the crowd outside. What makes this building unlike castles or brick mills?",
        "teacherHint": "Bright glass bays repeating like Lego, soaring barrel arch, and both carriages and walkers gathered outside."
      },
      {
        "step": 2,
        "timeRange": "02:00 – 00:30",
        "phaseName": "Turn & Talk",
        "badge": "Paired Discussion",
        "color": "#8b5cf6",
        "icon": "fa-comments",
        "question": "Why did cheap ‘one-shilling days’ matter so much during the summer of 1851?",
        "teacherHint": "Railways and shilling tickets turned an elite showcase into a trip ordinary working families could afford."
      },
      {
        "step": 3,
        "timeRange": "00:30 – 00:00",
        "phaseName": "Final Verdict",
        "badge": "Classroom Consensus",
        "color": "#ef4444",
        "icon": "fa-gavel",
        "question": "Discussion Prompt: Who gained most from the Great Exhibition — British inventors, visiting families, or the countries whose treasures were displayed?",
        "teacherHint": "Celebrate engineering brilliance while noting empire wealth stayed sharply unequal."
      }
    ],
    "detectiveRiddle": {
      "title": "The Curator’s Detective Challenge",
      "riddle": "Why does one giant curved glass arch stick up high above the flat roof near the right?",
      "reveal": "To save Hyde Park’s full-grown elm trees! Instead of chopping them down, Paxton arched the glass roof straight over their branches."
    }
  },
  {
    "id": "great_fire_london_1666",
    "weekTitle": "Masterpiece Archive · Stuart London",
    "title": "The Great Fire of London",
    "artist": "Dutch School",
    "artistDates": "c. 1666–1675",
    "date": "c. 1666–1675",
    "medium": "Oil on canvas",
    "location": "London (Public Domain painting)",
    "dimensions": "Landscape oil panorama",
    "image": "/images/stuarts_civil_war/scw_great_fire_london_1666.jpg",
    "curatorBadge": "Restoration London · Disaster & Rebuilding",
    "curatorHook": "Flames swallow Old St Paul’s beneath a smoky pale moon while crammed wooden boats race across the Thames and the Tower stands safe.",
    "thematicLinks": [
      "The Great Fire of London (2–6 September 1666)",
      "Eyewitness Evidence & Stuart Urban Disaster",
      "Firebreaks & Rebuilding London in Brick and Stone"
    ],
    "starterQuestions": [
      {
        "step": 1,
        "timeRange": "03:00 – 02:00",
        "phaseName": "Forensic Look",
        "badge": "Silent Observation",
        "color": "#f59e0b",
        "icon": "fa-magnifying-glass",
        "question": "Spot three ways Londoners are trying to escape or save their belongings in the dark.",
        "teacherHint": "Wooden boats packed on the Thames, horse carts piled along the bank, families moving east past the Tower."
      },
      {
        "step": 2,
        "timeRange": "02:00 – 00:30",
        "phaseName": "Turn & Talk",
        "badge": "Paired Discussion",
        "color": "#8b5cf6",
        "icon": "fa-comments",
        "question": "Why did Old St Paul’s Cathedral burn even though its thick walls were made of stone?",
        "teacherHint": "Its wooden roof timbers, surrounding scaffolding, and books stored inside caught fiercely."
      },
      {
        "step": 3,
        "timeRange": "00:30 – 00:00",
        "phaseName": "Final Verdict",
        "badge": "Classroom Consensus",
        "color": "#ef4444",
        "icon": "fa-gavel",
        "question": "Discussion Prompt: Which saved more of London — the wind dying down, or blowing up houses near the Tower to make empty firebreaks?",
        "teacherHint": "Both played a role alongside the lucky break of thick stone walls at the Tower of London."
      }
    ],
    "detectiveRiddle": {
      "title": "The Curator’s Detective Challenge",
      "riddle": "Look all the way to the far right edge — which famous stone fortress escaped untouched?",
      "reveal": "The Tower of London! Soldiers cleared wide empty gaps with gunpowder to starve the fire before it could reach the castle walls."
    }
  },
  {
    "id": "akbarnama_fatehpur_sikri_1590",
    "weekTitle": "Masterpiece Archive · Mughal India",
    "title": "Akbar Returning to Fatehpur Sikri",
    "artist": "Kesav Kalan (design) & Narsingh (painting)",
    "artistDates": "c. 1590–1595",
    "date": "c. 1590–1595",
    "medium": "Opaque watercolour and gold on paper (Akbarnama)",
    "location": "Victoria and Albert Museum, London",
    "dimensions": "Illustrated manuscript folio",
    "image": "/images/early_modern_empires/eme_l2_akbar_fatehpur.jpg",
    "curatorBadge": "Mughal Empire · Royal Power & Collaboration",
    "curatorHook": "Emperor Akbar leans from horseback to embrace his young son — while red ink at the bottom credits two named Hindu master artists.",
    "thematicLinks": [
      "Emperor Akbar & Mughal Governance of Diverse Peoples",
      "Imperial Art Workshops & Cultural Blending",
      "Comparing Early Modern Global Powers (1590s)"
    ],
    "starterQuestions": [
      {
        "step": 1,
        "timeRange": "03:00 – 02:00",
        "phaseName": "Forensic Look",
        "badge": "Silent Observation",
        "color": "#f59e0b",
        "icon": "fa-magnifying-glass",
        "question": "How does the painter make your eye jump straight to Emperor Akbar in such a crowded courtyard?",
        "teacherHint": "Embroidered royal parasol, central horse, leaning greeting, and swirling crowds framing him."
      },
      {
        "step": 2,
        "timeRange": "02:00 – 00:30",
        "phaseName": "Turn & Talk",
        "badge": "Paired Discussion",
        "color": "#8b5cf6",
        "icon": "fa-comments",
        "question": "What does naming Hindu artists in red ink inside a Muslim emperor’s official book reveal about Mughal rule?",
        "teacherHint": "Akbar built legitimacy through skilled collaboration, religious dialogue, and shared court prestige."
      },
      {
        "step": 3,
        "timeRange": "00:30 – 00:00",
        "phaseName": "Final Verdict",
        "badge": "Classroom Consensus",
        "color": "#ef4444",
        "icon": "fa-gavel",
        "question": "Discussion Prompt: Compare Akbar’s Fatehpur Sikri with Elizabethan London in 1590 — which empire commanded more wealth, scale, and diversity?",
        "teacherHint": "Mughal India dwarfed Tudor England in population, trade wealth, and architectural scale."
      }
    ],
    "detectiveRiddle": {
      "title": "The Curator’s Detective Challenge",
      "riddle": "Slide right down to the pale border beneath the golden elephants — what secret does the tiny red script reveal?",
      "reveal": "The workshop’s credit line: ‘Design by Kesav Kalan, painting by Narsingh’ — proudly signing two Hindu masters inside the emperor’s chronicle."
    }
  },
  {
    "id": "tupaia_pacific_chart_1769",
    "weekTitle": "Masterpiece Archive · Pacific Navigation",
    "title": "Tupaia’s Chart of the Pacific",
    "artist": "Tupaia of Raiatea (with HMS Endeavour copyists)",
    "artistDates": "1769",
    "date": "1769",
    "medium": "Pen, ink, and wash on paper",
    "location": "British Library (Add MS 21593 C), London",
    "dimensions": "Cartographic manuscript sheet",
    "image": "/images/tupaia_map_1769.jpg",
    "curatorBadge": "Polynesian Wayfinding · Encounter & Empire",
    "curatorHook": "Over seventy islands mapped across 4,000 kilometres from stars, swells, and pure memory — misread by Europeans for 250 years.",
    "thematicLinks": [
      "Indigenous Navigation & Polynesian Ocean Mastery",
      "Captain Cook, HMS Endeavour & Cultural Encounter (1769)",
      "How Historians Decode Non-European Primary Sources"
    ],
    "starterQuestions": [
      {
        "step": 1,
        "timeRange": "03:00 – 02:00",
        "phaseName": "Forensic Look",
        "badge": "Silent Observation",
        "color": "#f59e0b",
        "icon": "fa-magnifying-glass",
        "question": "Find the two tiny sailing ships and read one paired English–Tahitian compass word around the border.",
        "teacherHint": "Ships at Ulietea (Raiatea) and Otaheite (Tahiti); ‘N / Opatoerow’ at top, ‘E / Tatahieta’ at right."
      },
      {
        "step": 2,
        "timeRange": "02:00 – 00:30",
        "phaseName": "Turn & Talk",
        "badge": "Paired Discussion",
        "color": "#8b5cf6",
        "icon": "fa-comments",
        "question": "Why did European mapmakers call Tupaia’s positions ‘wrong’ for centuries — and what changed their minds?",
        "teacherHint": "He layered shifting sailing routes from island to island rather than projecting one fixed overhead grid."
      },
      {
        "step": 3,
        "timeRange": "00:30 – 00:00",
        "phaseName": "Final Verdict",
        "badge": "Classroom Consensus",
        "color": "#ef4444",
        "icon": "fa-gavel",
        "question": "Discussion Prompt: Does Tupaia’s chart change who deserves the title ‘great navigator’ on the 1769 Endeavour voyage?",
        "teacherHint": "European exploration depended deeply on Indigenous pilots, translators, and deep ocean knowledge."
      }
    ],
    "detectiveRiddle": {
      "title": "The Curator’s Detective Challenge",
      "riddle": "Read the faint label paired with the letter ‘N’ right at the top border — why are two languages squeezed onto one map?",
      "reveal": "‘Opatoerow’ is the Tahitian compass word translated alongside British North — proving this chart was born from live collaboration aboard HMS Endeavour."
    }
  },
  {
    "id": "promontory_golden_spike_1869",
    "weekTitle": "Masterpiece Archive · American West",
    "title": "The Golden Spike at Promontory Summit",
    "artist": "Andrew J. Russell",
    "artistDates": "1829–1902",
    "date": "10 May 1869",
    "medium": "Albumen silver print photograph",
    "location": "Promontory Summit, Utah",
    "dimensions": "Wet-collodion archival plate",
    "image": "/images/american_west/unit_cover_promontory_1869.jpg",
    "curatorBadge": "American West · Transcontinental Railroad (1869)",
    "curatorHook": "Two rival engines touch noses and champagne flies — yet 12,000 Chinese builders and the Plains nations pushed aside vanish outside the lens.",
    "thematicLinks": [
      "The Transcontinental Railroad & Homestead Expansion",
      "Hidden Labour: Chinese Workers on the Central Pacific",
      "Impact of Railroads on Buffalo Herds & Indigenous Lands"
    ],
    "starterQuestions": [
      {
        "step": 1,
        "timeRange": "03:00 – 02:00",
        "phaseName": "Forensic Look",
        "badge": "Silent Observation",
        "color": "#f59e0b",
        "icon": "fa-magnifying-glass",
        "question": "Compare the two locomotive chimneys and spot the carefully posed toast and handshake at the centre.",
        "teacherHint": "Wood-burning funnel stack on left (Central Pacific) vs coal-burning straight stack on right (Union Pacific)."
      },
      {
        "step": 2,
        "timeRange": "02:00 – 00:30",
        "phaseName": "Turn & Talk",
        "badge": "Paired Discussion",
        "color": "#8b5cf6",
        "icon": "fa-comments",
        "question": "Who is conspicuously missing from this celebratory crowd — and why did the photographer’s frame matter?",
        "teacherHint": "Over 12,000 Chinese labourers blasted the Sierra Nevada tunnels, and Shoshone/Paiute/Plains peoples lost homelands."
      },
      {
        "step": 3,
        "timeRange": "00:30 – 00:00",
        "phaseName": "Final Verdict",
        "badge": "Classroom Consensus",
        "color": "#ef4444",
        "icon": "fa-gavel",
        "question": "Discussion Prompt: Is a photograph a ‘reliable’ source when it records a real event accurately — yet leaves out who built it?",
        "teacherHint": "Photographs always reflect framing choices: what sits inside AND who is left outside the edge."
      }
    ],
    "detectiveRiddle": {
      "title": "The Curator’s Detective Challenge",
      "riddle": "Follow the engine headlight on the left straight across to the man waving overhead — what drink seals the iron link?",
      "reveal": "Champagne bottles clinking in mid-air above the two chief engineers shaking hands — staged specifically for Eastern newspapers."
    }
  },
  {
    "id": "ford_assembly_line_1913",
    "weekTitle": "Masterpiece Archive · 1920s America",
    "title": "Ford’s Moving Assembly Line (1913)",
    "artist": "Ford Motor Company Official Photographer",
    "artistDates": "1913",
    "date": "1913",
    "medium": "Silver gelatin industrial photograph",
    "location": "Highland Park Plant, Michigan",
    "dimensions": "Factory documentary print",
    "image": "/images/aqa_america_opportunity/l01_banner_ford_assembly_line.jpg",
    "curatorBadge": "USA 1919–1941 · Mass Production & Boom",
    "curatorHook": "Bolt trays bolted right at waist height slashed one job from twenty minutes to five — turning cars affordable and work exhausting.",
    "thematicLinks": [
      "Henry Ford, Model T & the 1920s Economic Boom",
      "Division of Labour & Consumer Mass Production",
      "Worker Turnover & the 1914 Five-Dollar Day"
    ],
    "starterQuestions": [
      {
        "step": 1,
        "timeRange": "03:00 – 02:00",
        "phaseName": "Forensic Look",
        "badge": "Silent Observation",
        "color": "#f59e0b",
        "icon": "fa-magnifying-glass",
        "question": "Spot three design tricks visible inside this factory aisle meant to save every possible second.",
        "teacherHint": "Waist-high parts bins, tightly spaced workers, moving rail, and overhead belt-drive power shafts."
      },
      {
        "step": 2,
        "timeRange": "02:00 – 00:30",
        "phaseName": "Turn & Talk",
        "badge": "Paired Discussion",
        "color": "#8b5cf6",
        "icon": "fa-comments",
        "question": "Why did Henry Ford suddenly double wages to $5 a day barely months after this photo was taken?",
        "teacherHint": "Endless identical repetition drove huge staff turnover; higher pay kept men on the relentless line."
      },
      {
        "step": 3,
        "timeRange": "00:30 – 00:00",
        "phaseName": "Final Verdict",
        "badge": "Classroom Consensus",
        "color": "#ef4444",
        "icon": "fa-gavel",
        "question": "Discussion Prompt: Did the moving assembly line free ordinary Americans through cheap cars — or trap workers inside machines?",
        "teacherHint": "Weigh consumer revolution (cheaper Model Ts, boom jobs) against deskilling and fierce monotony."
      }
    ],
    "detectiveRiddle": {
      "title": "The Curator’s Detective Challenge",
      "riddle": "Look straight underneath the steel magneto discs along the near rail — why are the metal bins fixed right against the men’s waists?",
      "reveal": "Zero walking wasted! Ford’s engineers timed every arm movement so workers never took a single step away from the moving track."
    }
  },
  {
    "id": "petrograd_womens_day_1917",
    "weekTitle": "Masterpiece Archive · Russian Revolution",
    "title": "International Women’s Day, Petrograd",
    "artist": "Anonymous Russian Street Photographer",
    "artistDates": "23 February / 8 March 1917",
    "date": "February 1917",
    "medium": "Archival documentary street photograph",
    "location": "Petrograd (St Petersburg), Russia",
    "dimensions": "Silver gelatin glass-plate print",
    "image": "/images/russia_soviet_union/l01_b2_womens_day_petrograd.jpg",
    "curatorBadge": "Russia 1917 · Fall of the Tsar",
    "curatorHook": "Tired textile workers halt a tram demanding bread — and look left: armed Tsarist soldiers stand quietly beside them instead of shooting.",
    "thematicLinks": [
      "The February Revolution (1917) & Collapse of Tsarism",
      "Bread Shortages, WWI Exhaustion & Women’s Protest",
      "Army Mutiny & History From Below"
    ],
    "starterQuestions": [
      {
        "step": 1,
        "timeRange": "03:00 – 02:00",
        "phaseName": "Forensic Look",
        "badge": "Silent Observation",
        "color": "#f59e0b",
        "icon": "fa-magnifying-glass",
        "question": "Look closely at the marchers, the stalled tram, and the uniformed men on the far left edge.",
        "teacherHint": "Headscarved women fill the street; garrison soldiers stand calmly alongside them, not aiming weapons."
      },
      {
        "step": 2,
        "timeRange": "02:00 – 00:30",
        "phaseName": "Turn & Talk",
        "badge": "Paired Discussion",
        "color": "#8b5cf6",
        "icon": "fa-comments",
        "question": "Why does the banner appeal to ‘workers AND soldiers’ rather than attacking the Tsar directly at first?",
        "teacherHint": "A protest wins only when the garrison refuses to fire — turning a strike into a revolution."
      },
      {
        "step": 3,
        "timeRange": "00:30 – 00:00",
        "phaseName": "Final Verdict",
        "badge": "Classroom Consensus",
        "color": "#ef4444",
        "icon": "fa-gavel",
        "question": "Discussion Prompt: Who truly ended 300 years of Romanov rule — party leaders in exile, or ordinary women queuing for bread?",
        "teacherHint": "Later Soviet posters centred leaders, yet this street photo records the spontaneous crowds."
      }
    ],
    "detectiveRiddle": {
      "title": "The Curator’s Detective Challenge",
      "riddle": "Scan the far left edge behind the headscarved women — what unexpected detail proves the Tsar’s grip was already cracking?",
      "reveal": "Uniformed Imperial Russian soldiers standing peacefully beside the demonstrators instead of clearing the street with rifles."
    }
  },
  {
    "id": "granada_surrender_1492",
    "weekTitle": "Masterpiece Archive · Renaissance Spain",
    "title": "The Surrender of Granada (1492)",
    "artist": "Francisco Pradilla y Ortiz",
    "artistDates": "1848–1921",
    "date": "1882",
    "medium": "Oil on canvas",
    "location": "Public Domain Archive",
    "dimensions": "330 cm × 550 cm",
    "image": "/images/spain_new_world/l01_banner_granada_1492.jpg",
    "curatorBadge": "19th-Century History Painting · Spain 1492",
    "curatorHook": "Painted nearly four centuries after 1492, Pradilla stages Emir Boabdil handing over the keys of Granada to Ferdinand and Isabella — closing eight centuries of Muslim rule in Spain.",
    "thematicLinks": ["Reconquista & Granada (1492)", "Columbus & Atlantic Voyages", "History Painting as National Myth"],
    "starterQuestions": [
      { "step": 1, "timeRange": "03:00 – 02:00", "phaseName": "Forensic Look", "badge": "Silent Observation", "color": "#f59e0b", "icon": "fa-magnifying-glass", "question": "Compare the posture, horses, and colours of Boabdil’s riders on the left with Ferdinand and Isabella’s court on the right. How has the painter tipped the balance?", "teacherHint": "Point pupils to the muddy foreground road, the black vs. white horse, and the towering royal standards." },
      { "step": 2, "timeRange": "02:00 – 00:30", "phaseName": "Turn & Talk", "badge": "Paired Discussion", "color": "#8b5cf6", "icon": "fa-comments", "question": "This canvas was painted in 1882 — nearly 400 years after 1492. Why would a 19th-century Spanish artist present this event so triumphantly?", "teacherHint": "Connect the painting’s drama to national identity and empire-building pride." },
      { "step": 3, "timeRange": "00:30 – 00:00", "phaseName": "Final Verdict", "badge": "Classroom Consensus", "color": "#ef4444", "icon": "fa-gavel", "question": "Was the fall of Granada mainly an ending, or the direct trigger for Spain’s Atlantic empire?", "teacherHint": "Link January 1492 in Granada to Columbus’s April 1492 contract." }
    ],
    "detectiveRiddle": {
      "title": "The Curator’s Detective Challenge",
      "riddle": "Look past the riders to the misty hillside on the left — what palace fortress watches the surrender?",
      "reveal": "The Alhambra, the last Muslim royal fortress on the Iberian Peninsula."
    }
  },
  {
    "id": "nixon_mao_1972",
    "weekTitle": "Masterpiece Archive · Cold War Diplomacy",
    "title": "Nixon Meets Mao in Beijing (1972)",
    "artist": "White House Photo Office",
    "artistDates": "Official Archive",
    "date": "21 February 1972",
    "medium": "Archival gelatin silver photograph",
    "location": "US National Archives (Public Domain)",
    "dimensions": "Archival print",
    "image": "/images/maos_china/l12_b3_nixon_mao_1972.jpg",
    "curatorBadge": "Cold War Photograph · Sino-US Rapprochement",
    "curatorHook": "One beaming handshake in a plain curtained room ended twenty-three years of official silence between Washington and Beijing — turning a two-side Cold War into a three-power chess game.",
    "thematicLinks": ["Sino-Soviet Split", "Mao’s China Foreign Policy", "Triangular Cold War Diplomacy"],
    "starterQuestions": [
      { "step": 1, "timeRange": "03:00 – 02:00", "phaseName": "Forensic Look", "badge": "Silent Observation", "color": "#f59e0b", "icon": "fa-magnifying-glass", "question": "Compare Nixon’s and Mao’s facial expressions, clothing, and body language — and notice what is missing from the room behind them.", "teacherHint": "Zero flags or slogans: plain dark curtains kept the image tightly controlled." },
      { "step": 2, "timeRange": "02:00 – 00:30", "phaseName": "Turn & Talk", "badge": "Paired Discussion", "color": "#8b5cf6", "icon": "fa-comments", "question": "Why did a staunchly anti-communist US president and China’s Communist chairman both want this handshake in 1972?", "teacherHint": "Both feared Moscow after the bitter Sino-Soviet split." },
      { "step": 3, "timeRange": "00:30 – 00:00", "phaseName": "Final Verdict", "badge": "Classroom Consensus", "color": "#ef4444", "icon": "fa-gavel", "question": "Who gained more from this single photograph — Richard Nixon or Mao Zedong?", "teacherHint": "Weigh Vietnam leverage & re-election vs. UN seat & Soviet deterrence." }
    ],
    "detectiveRiddle": {
      "title": "The Curator’s Detective Challenge",
      "riddle": "Notice the closed dark doors behind the handshake — why were there no flags or banners on display?",
      "reveal": "Because formal diplomatic relations did not exist yet; a neutral backdrop prevented domestic backlash on either side."
    }
  },
  {
    "id": "cnut_emma_liber_vitae_1031",
    "weekTitle": "Masterpiece Archive · Anglo-Saxon & Viking England",
    "title": "King Cnut and Queen Emma’s Golden Cross",
    "artist": "Winchester Abbey Scribe",
    "artistDates": "11th century",
    "date": "c. 1031",
    "medium": "Ink & wash on vellum",
    "location": "Liber Vitae, New Minster (Public Domain)",
    "dimensions": "Folio 6r",
    "image": "/images/pre_1066_britain/pre1066_l4_cnut_emma_liber_vitae.jpg",
    "curatorBadge": "Anglo-Saxon Manuscript · Royal Propaganda",
    "curatorHook": "An angel places a crown onto former Viking invader King Cnut while Queen Emma reaches toward a golden altar cross — pure eleventh-century image-making uniting conqueror and Church.",
    "thematicLinks": ["Viking England & King Cnut", "Queen Emma of Normandy", "Medieval Kingship & Church"],
    "starterQuestions": [
      { "step": 1, "timeRange": "03:00 – 02:00", "phaseName": "Forensic Look", "badge": "Silent Observation", "color": "#f59e0b", "icon": "fa-magnifying-glass", "question": "Find Cnut holding his sword on the right and the angel above his head. Why is a Danish conqueror shown being crowned from heaven?", "teacherHint": "Highlight divine legitimacy winning over English subjects." },
      { "step": 2, "timeRange": "02:00 – 00:30", "phaseName": "Turn & Talk", "badge": "Paired Discussion", "color": "#8b5cf6", "icon": "fa-comments", "question": "Why is Queen Emma labelled by her English name ‘Ælfgyfu’ rather than her Norman birth name?", "teacherHint": "She bridged English continuity, Danish power, and Norman kinship." },
      { "step": 3, "timeRange": "00:30 – 00:00", "phaseName": "Final Verdict", "badge": "Classroom Consensus", "color": "#ef4444", "icon": "fa-gavel", "question": "Is this drawing mainly about faith — or clever medieval politics?", "teacherHint": "Explore how royal generosity won monastic chronicles and calm rule." }
    ],
    "detectiveRiddle": {
      "title": "The Curator’s Detective Challenge",
      "riddle": "Look below the royal altar inside the little row of arches — who is looking up with prayer books?",
      "reveal": "The grateful monks of New Minster, Winchester, praying for Cnut and Emma’s souls."
    }
  },
  {
    "id": "luttrell_feast_1335",
    "weekTitle": "Masterpiece Archive · Medieval Daily Life",
    "title": "Feasting at the High Table",
    "artist": "Luttrell Psalter Atelier",
    "artistDates": "14th century",
    "date": "c. 1335",
    "medium": "Tempera & gold leaf on parchment",
    "location": "Luttrell Psalter (Public Domain)",
    "dimensions": "Illuminated folio",
    "image": "/images/medieval_lives_and_wars/mlw_l1_plate_feast_luttrell.jpg",
    "curatorBadge": "Illuminated Manuscript · Medieval Hierarchy",
    "curatorHook": "Beneath solemn Latin prayer words sits a vivid medieval banquet: lords under starry cloth, tonsured monks alongside noblewomen, and a servant dropping to one knee on bare floor to pass a dish.",
    "thematicLinks": ["Medieval Society & Hierarchy", "Feasting & Hospitality", "Faith & Everyday Power"],
    "starterQuestions": [
      { "step": 1, "timeRange": "03:00 – 02:00", "phaseName": "Forensic Look", "badge": "Silent Observation", "color": "#f59e0b", "icon": "fa-magnifying-glass", "question": "Spot the starry blue cloth behind the diners, the bearded monks, and the servant kneeling in front. What does each detail tell you about rank?", "teacherHint": "Notice who sits, who stands, and who kneels." },
      { "step": 2, "timeRange": "02:00 – 00:30", "phaseName": "Turn & Talk", "badge": "Paired Discussion", "color": "#8b5cf6", "icon": "fa-comments", "question": "The Latin above translates: ‘In trouble and sorrow I called upon the Lord.’ Why put those words right above a feast?", "teacherHint": "Psalters blended devotion with displays of family wealth." },
      { "step": 3, "timeRange": "00:30 – 00:00", "phaseName": "Final Verdict", "badge": "Classroom Consensus", "color": "#ef4444", "icon": "fa-gavel", "question": "How reliable is a rich lord’s prayer book for learning about ordinary village meals?", "teacherHint": "Compare the high table’s silver cups and spices against peasant pottage." }
    ],
    "detectiveRiddle": {
      "title": "The Curator’s Detective Challenge",
      "riddle": "Find the kneeling servant below the tablecloth — why is he crouching instead of standing upright?",
      "reveal": "Strict noble etiquette demanded servants kneel low when presenting platters to the lord’s high table."
    }
  },
  {
    "id": "hogarth_noon_1738",
    "weekTitle": "Masterpiece Archive · Migration & Georgian London",
    "title": "Hogarth’s Noon: Huguenots in Soho",
    "artist": "William Hogarth",
    "artistDates": "1697–1764",
    "date": "1738",
    "medium": "Etching & engraving on laid paper",
    "location": "Public Domain Archive",
    "dimensions": "49 cm × 40 cm",
    "image": "/images/aqa_migration_empires/l08_s2_hogarth_noon_huguenots.jpg",
    "curatorBadge": "Georgian Engraving · Huguenot London",
    "curatorHook": "One narrow stone gutter divides London in half: fashionable French Huguenot refugees emerging calmly from church on the right, versus chaotic English street life and a smashed pie on the left.",
    "thematicLinks": ["Huguenot Refugees in Britain", "18th-Century London", "Migration & Cultural Exchange"],
    "starterQuestions": [
      { "step": 1, "timeRange": "03:00 – 02:00", "phaseName": "Forensic Look", "badge": "Silent Observation", "color": "#f59e0b", "icon": "fa-magnifying-glass", "question": "Trace the stone gutter down the middle. List three contrasts between the French church side on the right and the tavern side on the left.", "teacherHint": "Spot the silk coats, little boy’s sword, smashed pie, and girl scooping food." },
      { "step": 2, "timeRange": "02:00 – 00:30", "phaseName": "Turn & Talk", "badge": "Paired Discussion", "color": "#8b5cf6", "icon": "fa-comments", "question": "Is Hogarth mocking the French newcomers, laughing at English neighbours — or poking fun at both?", "teacherHint": "Discuss balanced Georgian satire." },
      { "step": 3, "timeRange": "00:30 – 00:00", "phaseName": "Final Verdict", "badge": "Classroom Consensus", "color": "#ef4444", "icon": "fa-gavel", "question": "What does this street corner reveal about how Huguenot families had settled in London by 1738?", "teacherHint": "Silk weaving, flourishing churches, and everyday integration." }
    ],
    "detectiveRiddle": {
      "title": "The Curator’s Detective Challenge",
      "riddle": "Look straight up at the distant church clock steeple — what odd everyday object is tangled there?",
      "reveal": "A stuck paper kite hanging limp above the clock tower!"
    }
  },
  {
    "id": "kings_bench_court_1460",
    "weekTitle": "Masterpiece Archive · KS2 Crime & Law",
    "title": "Inside the Court of King’s Bench",
    "artist": "English Legal Illuminator",
    "artistDates": "15th century",
    "date": "c. 1460",
    "medium": "Tempera & ink on vellum",
    "location": "Whaddon Folio (Public Domain)",
    "dimensions": "Illuminated leaf",
    "image": "/units/ks2_crime_and_punishment/assets/whaddon_folio_kings_bench_court.jpg",
    "curatorBadge": "KS2 Archive · Medieval Royal Court",
    "curatorHook": "Five scarlet-robed judges sit beneath royal shields above a green cloth desk piled with curled parchment rolls — showing how written law replaced older trial-by-ordeal tests.",
    "thematicLinks": ["KS2 Crime & Punishment", "Medieval Courts & Juries", "Change & Continuity in Law"],
    "starterQuestions": [
      { "step": 1, "timeRange": "03:00 – 02:00", "phaseName": "Forensic Look", "badge": "Silent Observation", "color": "#f59e0b", "icon": "fa-magnifying-glass", "question": "Count the red-robed judges at the top and look at the green table below them. What clues tell you who is in charge?", "teacherHint": "Height, royal coats of arms, and clerks writing down every word." },
      { "step": 2, "timeRange": "02:00 – 00:30", "phaseName": "Turn & Talk", "badge": "Paired Discussion", "color": "#8b5cf6", "icon": "fa-comments", "question": "How is this courtroom similar to — and different from — a courtroom today?", "teacherHint": "Notice written records & judges (similar) vs. leg-irons (different)." },
      { "step": 3, "timeRange": "00:30 – 00:00", "phaseName": "Final Verdict", "badge": "Classroom Consensus", "color": "#ef4444", "icon": "fa-gavel", "question": "Was a royal court with written rolls fairer than trial by hot iron?", "teacherHint": "Encourage simple evidence-based comparison." }
    ],
    "detectiveRiddle": {
      "title": "The Curator’s Detective Challenge",
      "riddle": "Look closely at the long green table — what two tools do clerks need to record the judge’s words?",
      "reveal": "Curled parchment scrolls and dark inkwells!"
    }
  },
  {
    "id": "visored_bascinet_1425",
    "weekTitle": "Masterpiece Archive · KS1 Castles & Knights",
    "title": "A Knight’s Visored Bascinet Helmet",
    "artist": "Italian Armourer Workshop",
    "artistDates": "15th century",
    "date": "c. 1425",
    "medium": "Forged steel & iron hinge",
    "location": "Museum Archive (CC0)",
    "dimensions": "Real knight’s helmet",
    "image": "/images/ks1_castles_and_monarchs/museum/visored_bascinet_helmet_1425.jpg",
    "curatorBadge": "KS1 Real Object · Medieval Armour",
    "curatorHook": "Hammered from solid steel with a tiny eye slit and hinged flip-up visor, this pointed helmet let medieval knights breathe fresh air between battles while glancing arrows straight off the top.",
    "thematicLinks": ["KS1 Castles & Monarchs", "Materials Then & Now", "Everyday Life of Knights"],
    "starterQuestions": [
      { "step": 1, "timeRange": "03:00 – 02:00", "phaseName": "Forensic Look", "badge": "Silent Observation", "color": "#f59e0b", "icon": "fa-magnifying-glass", "question": "Find the eye slit, the side hinge, and the tiny bottom pin. Why is the top of the helmet shaped like a steep point?", "teacherHint": "Swords and arrows slid right off a curved point!" },
      { "step": 2, "timeRange": "02:00 – 00:30", "phaseName": "Turn & Talk", "badge": "Paired Discussion", "color": "#8b5cf6", "icon": "fa-comments", "question": "Would it feel hot, heavy, or hard to see inside this helmet? What do you think knights did to cool down?", "teacherHint": "Flip the visor up on its little side hinge!" },
      { "step": 3, "timeRange": "00:30 – 00:00", "phaseName": "Final Verdict", "badge": "Classroom Consensus", "color": "#ef4444", "icon": "fa-gavel", "question": "Would you rather protect your head with a wool hat, wood, or heavy steel?", "teacherHint": "Compare weight vs. safety." }
    ],
    "detectiveRiddle": {
      "title": "The Curator’s Detective Challenge",
      "riddle": "Spot the tiny metal hinge on the left cheek — what clever job did it do?",
      "reveal": "It let the knight lift the visor mask upward to breathe, drink, and talk clearly!"
    }
  },
  {
    "id": "wooden_rocking_horse_1937",
    "weekTitle": "Masterpiece Archive · KS1 Toys Long Ago",
    "title": "A Hand-Painted Wooden Rocking Horse",
    "artist": "Helen E. Gilman",
    "artistDates": "20th century",
    "date": "1937",
    "medium": "Watercolour & pencil on paper",
    "location": "Index of American Design (CC0)",
    "dimensions": "Museum watercolour plate",
    "image": "/units/ks1_toys_homes_seaside/assets/wooden_rocking_horse.jpg",
    "curatorBadge": "KS1 Archive · Toys Long Ago",
    "curatorHook": "No plastic, no batteries, no flashing screens — just carved red-painted wood, long twin rockers, and a stitched plaid cloth saddle built to last for generations.",
    "thematicLinks": ["KS1 Toys & Homes", "Comparing Old & New Toys", "Handmade Materials"],
    "starterQuestions": [
      { "step": 1, "timeRange": "03:00 – 02:00", "phaseName": "Forensic Look", "badge": "Silent Observation", "color": "#f59e0b", "icon": "fa-magnifying-glass", "question": "What materials was this toy made from? Can you find any plastic or batteries anywhere on the horse?", "teacherHint": "Point out the curved wood rockers and stitched cloth saddle." },
      { "step": 2, "timeRange": "02:00 – 00:30", "phaseName": "Turn & Talk", "badge": "Paired Discussion", "color": "#8b5cf6", "icon": "fa-comments", "question": "How is this toy similar to — and different from — a toy you play with at home today?", "teacherHint": "Compare wood/cloth/imagination with plastic/electronics." },
      { "step": 3, "timeRange": "00:30 – 00:00", "phaseName": "Final Verdict", "badge": "Classroom Consensus", "color": "#ef4444", "icon": "fa-gavel", "question": "Which toy from your bedroom might still be in a museum in a hundred years?", "teacherHint": "Encourage thinking about sturdy materials." }
    ],
    "detectiveRiddle": {
      "title": "The Curator’s Detective Challenge",
      "riddle": "Peek in the bottom-right corner — what tiny clue proves this is a museum artist’s drawing?",
      "reveal": "Pencil notes reading ‘Fig 323 Page 143’ from a 1937 museum toy record book!"
    }
  },
  {
    "id": "holbein_steelyard_merchant_1532",
    "weekTitle": "Masterpiece Archive · Tudor London & Migration",
    "title": "Portrait of a Hanseatic Merchant of the Steelyard",
    "artist": "Hans Holbein the Younger",
    "artistDates": "c. 1497–1543",
    "date": "c. 1532–33",
    "medium": "Oil on oak panel",
    "location": "Public Domain Archive",
    "dimensions": "Oak panel portrait",
    "image": "/images/migrants_britain/l02_b3_holbein_steelyard_merchant.jpg",
    "curatorBadge": "KS3 Archive · Migration & Trade",
    "curatorHook": "No crown or sword — just a watchful German merchant in Tudor London slicing open shipping news beside gold coins and a heavy brass seal.",
    "thematicLinks": [
      "KS3 Migration",
      "Edexcel Migrants in Britain",
      "Tudor Trade"
    ],
    "starterQuestions": [
      {
        "step": 1,
        "timeRange": "03:00 – 02:00",
        "phaseName": "Forensic Look",
        "badge": "Silent Observation",
        "color": "#f59e0b",
        "icon": "fa-magnifying-glass",
        "question": "What objects sit on the desk in front of him? Why did he choose these instead of weapons?",
        "teacherHint": "Point out the opened letter, gold coins, quill, and brass seal stamp."
      },
      {
        "step": 2,
        "timeRange": "02:00 – 00:30",
        "phaseName": "Turn & Talk",
        "badge": "Paired Discussion",
        "color": "#8b5cf6",
        "icon": "fa-comments",
        "question": "Why might English monarchs welcome Hanseatic merchants while local guilds resented their privileges?",
        "teacherHint": "Compare royal customs revenue with merchant competition."
      },
      {
        "step": 3,
        "timeRange": "00:30 – 00:00",
        "phaseName": "Final Verdict",
        "badge": "Classroom Consensus",
        "color": "#ef4444",
        "icon": "fa-gavel",
        "question": "Does this portrait challenge the idea that Tudor England was isolated from Europe?",
        "teacherHint": "Link to cloth exports and London’s Steelyard."
      }
    ],
    "detectiveRiddle": {
      "title": "The Curator’s Detective Challenge",
      "riddle": "Look beside the quill pen — what tiny metal tool gave this merchant power across the North Sea?",
      "reveal": "A heavy brass seal stamp used to authenticate contracts and shipments leaving Tudor London."
    }
  },
  {
    "id": "kracowski_family_portrait_1935",
    "weekTitle": "Memorial Archive · Pre-War Jewish Life",
    "title": "The Kracowski Family Portrait (1935)",
    "artist": "Unknown Family Photographer",
    "artistDates": "20th century",
    "date": "1 September 1935",
    "medium": "Archival gelatin silver photograph",
    "location": "Kracowski Family Collection (CC0)",
    "dimensions": "Garden family portrait",
    "tone": "solemn",
    "image": "/images/shoah_cover.jpg",
    "curatorBadge": "Memorial Archive · Solemn Study",
    "curatorHook": "Nine ordinary lives beneath late-summer leaves — photographed four years to the day before Nazi Germany invaded Poland.",
    "thematicLinks": [
      "The Shoah",
      "Pre-War Jewish Life",
      "Human Memory"
    ],
    "starterQuestions": [
      {
        "step": 1,
        "timeRange": "03:00 – 02:00",
        "phaseName": "Quiet Observation",
        "badge": "Silent Reflection",
        "color": "#64748b",
        "icon": "fa-magnifying-glass",
        "question": "What everyday details show three generations celebrating a normal afternoon together?",
        "teacherHint": "Notice the grandmother’s hands, formal Sunday clothes, and children seated on the grass."
      },
      {
        "step": 2,
        "timeRange": "02:00 – 00:30",
        "phaseName": "Turn & Talk",
        "badge": "Respectful Discussion",
        "color": "#475569",
        "icon": "fa-comments",
        "question": "Why must study of the Shoah begin with vibrant ordinary life in 1935 rather than numbers alone?",
        "teacherHint": "Focus on individual dignity, community, and diversity across Europe."
      },
      {
        "step": 3,
        "timeRange": "00:30 – 00:00",
        "phaseName": "Final Reflection",
        "badge": "Shared Meaning",
        "color": "#334155",
        "icon": "fa-gavel",
        "question": "How does knowing the date — 1 September 1935 — deepen the power of this family portrait?",
        "teacherHint": "Four years to the day before 1 September 1939."
      }
    ],
    "detectiveRiddle": {
      "title": "A Quiet Historical Detail",
      "riddle": "Notice the exact date this portrait was taken — what happened four years later to the very day?",
      "reveal": "1 September 1939: Nazi Germany invaded Poland, triggering the Second World War and ending peaceful family afternoons like this."
    }
  },
  {
    "id": "victorian_board_school_class",
    "weekTitle": "Masterpiece Archive · Local History Clues",
    "title": "A Victorian Board School Class",
    "artist": "Unknown Victorian Photographer",
    "artistDates": "Late 19th century",
    "date": "c. 1890s",
    "medium": "Archival monochrome photograph",
    "location": "Public Domain / CC0 Archive",
    "dimensions": "Group portrait",
    "image": "/units/ks1_local_history_doorstep/assets/victorian_classroom.jpg",
    "curatorBadge": "KS1 & KS2 Archive · Schools Long Ago",
    "curatorHook": "Zero smiles across four rows of children — not because they were grumpy, but because slow old cameras blurred anyone who grinned!",
    "thematicLinks": [
      "KS1 Doorstep History",
      "Victorian Schools",
      "History of Photography"
    ],
    "starterQuestions": [
      {
        "step": 1,
        "timeRange": "03:00 – 02:00",
        "phaseName": "Forensic Look",
        "badge": "Silent Observation",
        "color": "#f59e0b",
        "icon": "fa-magnifying-glass",
        "question": "How many smiling faces can you find? Why might Victorian children have sat so still?",
        "teacherHint": "Long camera exposure times meant laughing blurred the photo!"
      },
      {
        "step": 2,
        "timeRange": "02:00 – 00:30",
        "phaseName": "Turn & Talk",
        "badge": "Paired Discussion",
        "color": "#8b5cf6",
        "icon": "fa-comments",
        "question": "Spot three ways this school photo looks different from your class photo today — and one thing that stayed the same!",
        "teacherHint": "Compare pinafores, boots, brick wall, and slate board with modern jumpers and bright smiles."
      },
      {
        "step": 3,
        "timeRange": "00:30 – 00:00",
        "phaseName": "Final Verdict",
        "badge": "Classroom Consensus",
        "color": "#ef4444",
        "icon": "fa-gavel",
        "question": "What clue proves the photographer wanted people to remember the exact class?",
        "teacherHint": "Read the small chalk slate held in the front row."
      }
    ],
    "detectiveRiddle": {
      "title": "The Curator’s Detective Challenge",
      "riddle": "Can you read the chalk writing on the tiny board held in the front row?",
      "reveal": "It reads ‘Orange St 3rd Class’ — naming both the street and class!"
    }
  },
  {
    "id": "ordnance_survey_victorian_map",
    "weekTitle": "Masterpiece Archive · Local Map Detective",
    "title": "Victorian Ordnance Survey Town Plan",
    "artist": "Ordnance Survey Surveyors",
    "artistDates": "19th century",
    "date": "c. 1885",
    "medium": "Engraved ink town plan map",
    "location": "Ordnance Survey Archive (Public Domain)",
    "dimensions": "Large-scale town plan",
    "image": "/units/ks2_local_history_detective/assets/l1_src_a_ordnance_survey_19th_century_map.jpg",
    "curatorBadge": "KS2 Archive · Map Regression",
    "curatorHook": "Diagonal-striped roofs hide a Theatre Royal, a Fire Engine Station, and an ancient Roman temple right under Victorian paving stones.",
    "thematicLinks": [
      "KS2 Local History",
      "Ordnance Survey Maps",
      "Peeling Back Layers"
    ],
    "starterQuestions": [
      {
        "step": 1,
        "timeRange": "03:00 – 02:00",
        "phaseName": "Forensic Look",
        "badge": "Silent Observation",
        "color": "#f59e0b",
        "icon": "fa-magnifying-glass",
        "question": "Find three named public buildings squeezed around this single crossroads.",
        "teacherHint": "Look for Theatre Royal, Fire Engine Station, Post Office, and banks."
      },
      {
        "step": 2,
        "timeRange": "02:00 – 00:30",
        "phaseName": "Turn & Talk",
        "badge": "Paired Discussion",
        "color": "#8b5cf6",
        "icon": "fa-comments",
        "question": "Why did Victorian map-makers print ‘Site of’ clues for buildings that were already gone?",
        "teacherHint": "Connect older Roman temples and medieval crosses to local memory."
      },
      {
        "step": 3,
        "timeRange": "00:30 – 00:00",
        "phaseName": "Final Verdict",
        "badge": "Classroom Consensus",
        "color": "#ef4444",
        "icon": "fa-gavel",
        "question": "How does comparing an old map with today’s street help detectives solve how a town changed?",
        "teacherHint": "Every street is a layer cake of eras."
      }
    ],
    "detectiveRiddle": {
      "title": "The Curator’s Detective Challenge",
      "riddle": "Spot the faint label on the left edge hinting at ancient stone under Victorian shops — what does it say?",
      "reveal": "‘TEMPLE (Supposed Site of)’ — marking an ancient site right beneath the street!"
    }
  },
  {
    "id": "victorian_census_schedule",
    "weekTitle": "Masterpiece Archive · Local Census Records",
    "title": "Victorian Household Census Schedule",
    "artist": "UK Census Enumerator",
    "artistDates": "19th century",
    "date": "1881",
    "medium": "Handwritten ink on printed census form",
    "location": "UK National Census Archive (Public Domain)",
    "dimensions": "Enumerator’s schedule page",
    "image": "/images/ks3_local_history_detective/lhd_l2_census_schedule.jpg",
    "curatorBadge": "KS3 Archive · Adopt a House",
    "curatorHook": "Looped dip-pen ink preserves a sixteen-year-old servant from Swindon, a widow, an artist, and a governess sharing one Chelsea street.",
    "thematicLinks": [
      "KS3 Local History",
      "Victorian Migration",
      "Class & Work"
    ],
    "starterQuestions": [
      {
        "step": 1,
        "timeRange": "03:00 – 02:00",
        "phaseName": "Forensic Look",
        "badge": "Silent Observation",
        "color": "#f59e0b",
        "icon": "fa-magnifying-glass",
        "question": "How many different occupations and birthplaces can you spot on this one single street page?",
        "teacherHint": "Artist, Domestic Servant, Accountant, Joiner, Governess, Carpenter — born in London, Swindon, Ireland, Isle of Wight."
      },
      {
        "step": 2,
        "timeRange": "02:00 – 00:30",
        "phaseName": "Turn & Talk",
        "badge": "Paired Discussion",
        "color": "#8b5cf6",
        "icon": "fa-comments",
        "question": "What does Augusta Paine’s journey from Swindon to Chelsea tell us about Victorian work and railways?",
        "teacherHint": "Young rural women moved far from home into urban domestic service."
      },
      {
        "step": 3,
        "timeRange": "00:30 – 00:00",
        "phaseName": "Final Verdict",
        "badge": "Classroom Consensus",
        "color": "#ef4444",
        "icon": "fa-gavel",
        "question": "What vital human stories can a census table NEVER capture on its own?",
        "teacherHint": "Feelings, wages, daily exhaustion, and private opinions."
      }
    ],
    "detectiveRiddle": {
      "title": "The Curator’s Detective Challenge",
      "riddle": "Look halfway down the sheet beneath the Robinson children — who is the 16-year-old worker born outside London?",
      "reveal": "Augusta Paine, Domestic Servant, born in Swindon, Wiltshire!"
    }
  },
  {
    "id": "turner_trafalgar_1822",
    "weekTitle": "Masterpiece #100 Finale · Age of Revolutions",
    "title": "The Battle of Trafalgar (21 October 1805)",
    "artist": "J. M. W. Turner",
    "artistDates": "1775–1851",
    "date": "1822–24",
    "medium": "Oil on canvas",
    "location": "Royal Museums Greenwich (Public Domain)",
    "dimensions": "261.5 × 368.5 cm",
    "image": "/images/age_of_revolutions/l03_src_e_trafalgar_turner_1822.jpg",
    "curatorBadge": "Gallery #100 Finale · Naval History",
    "curatorHook": "Golden victory sails tower above while ripped Union Flags and clinging sailors force viewers to confront the human price of war.",
    "thematicLinks": [
      "Age of Revolutions",
      "Edexcel Warfare",
      "Napoleonic Wars"
    ],
    "starterQuestions": [
      {
        "step": 1,
        "timeRange": "03:00 – 02:00",
        "phaseName": "Forensic Look",
        "badge": "Silent Observation",
        "color": "#f59e0b",
        "icon": "fa-magnifying-glass",
        "question": "Compare the top half of Turner’s painting with the dark bottom waterline — why are the moods so opposite?",
        "teacherHint": "Sunlit soaring Victory masts above vs struggling sailors and torn flag below."
      },
      {
        "step": 2,
        "timeRange": "02:00 – 00:30",
        "phaseName": "Turn & Talk",
        "badge": "Paired Discussion",
        "color": "#8b5cf6",
        "icon": "fa-comments",
        "question": "Why did Royal Navy veterans criticise Turner for squeezing Nelson’s opening flags into peak cannon smoke?",
        "teacherHint": "Artistic drama vs literal battle accuracy."
      },
      {
        "step": 3,
        "timeRange": "00:30 – 00:00",
        "phaseName": "Final Verdict",
        "badge": "Classroom Consensus",
        "color": "#ef4444",
        "icon": "fa-gavel",
        "question": "Is Turner’s Trafalgar celebrating imperial glory, warning of war’s cost, or deliberately doing both?",
        "teacherHint": "Hold both halves of the canvas in tension."
      }
    ],
    "detectiveRiddle": {
      "title": "The Curator’s Detective Challenge",
      "riddle": "Which famous flag lies soaked and torn right inside the dark foreground waves?",
      "reveal": "A ripped British Union Flag beside sailors fighting to stay afloat!"
    }
  },
];
