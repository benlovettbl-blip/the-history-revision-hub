#!/usr/bin/env node
/**
 * scripts/upload_gallery_youtube.mjs
 *
 * Publishes The Gallery Two-Voice Masterpiece MP4s to YouTube via YouTube Data API v3,
 * sets custom 1280x720 thumbnails, uploads .srt captions, and organizes them into
 * "The Gallery: Two-Voice Masterpiece Stories | GCSE & KS3 History".
 *
 * Credentials stay strictly local in gitignored `.youtube_oauth/`.
 */

import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OAUTH_DIR = path.join(ROOT, '.youtube_oauth');
const CLIENT_SECRET_PATH = path.join(OAUTH_DIR, 'client_secret.json');
const TOKEN_PATH = path.join(OAUTH_DIR, 'token.json');
const EXPORT_DIR = path.join(ROOT, 'exports', 'youtube');
const RECEIPT_PATH = path.join(EXPORT_DIR, 'GALLERY_UPLOAD_RECEIPT.json');

const GALLERY_PLAYLIST_TITLE = 'The Gallery: Two-Voice Masterpiece Stories | GCSE & KS3 History';

const GALLERY_RELEASES = [
  {
    tourId: 'masterpiece_holbein_ambassadors',
    privacy: 'public',
    publishAt: null,
    title: 'Why Did Holbein Hide a Giant Skull in a Royal Portrait? | The Ambassadors (1533) — GCSE History',
    description: `Two French diplomats in 1533 Tudor London, a snapped lute string, a half-hidden silver crucifix, and an impossible grey smear floating across the Westminster Abbey pavement. Why did Hans Holbein the Younger slash a giant anamorphic skull across a royal commission during Henry VIII’s Break with Rome?

Explore the free interactive tour, Meet the Painter audio, and printable 1-page A4 Study Mat on HistoryStep:
https://historystep.co.uk/?view=masterpiece

Curriculum links: Henry VIII & His Ministers (1509–40) • Reformation & Religious Divide (KS3 / GCSE)
Archival image credit: Hans Holbein the Younger, The Ambassadors (1533) — National Gallery, London (Public Domain).

#GCSEHistory #TudorHistory #HansHolbein #ArtHistory #HistoryRevision #HistoryStep`,
    tags: ['GCSE History', 'The Ambassadors', 'Hans Holbein', 'Tudor History', 'Henry VIII', 'Edexcel History', 'HistoryStep'],
  },
  {
    tourId: 'masterpiece_armada_portrait',
    privacy: 'scheduled',
    publishAt: '2026-12-06T18:00:00Z',
    title: 'How Elizabeth I Turned a Storm Into Royal Propaganda | The Armada Portrait (1588) — GCSE History',
    description: `In 1588, England survived Spain’s Great Armada partly thanks to brutal gales off Scotland and Ireland. Look at the twin windows behind Queen Elizabeth I: sunlit calm on the left, wreck-strewn tempest on the right — while her hand rests casually on the Americas. Spin-doctor masterpiece or forensic cover-up?

Explore the free interactive tour, Meet the Painter audio, and printable 1-page A4 Study Mat on HistoryStep:
https://historystep.co.uk/?view=masterpiece

Exam specification links: Pearson Edexcel 1HI0/B4 (Early Elizabethan England) • AQA 8145/2B/C (Elizabethan England)
Archival image credit: Attributed to George Gower, The Armada Portrait of Queen Elizabeth I (c. 1588) — Woburn Abbey Collection (Public Domain).

#GCSEHistory #ElizabethanEngland #SpanishArmada #EdexcelHistory #AQAHistory #HistoryStep`,
    tags: ['GCSE History', 'Armada Portrait', 'Elizabeth I', 'Spanish Armada', 'Edexcel 1HI0', 'AQA 8145', 'HistoryStep'],
  },
  {
    tourId: 'masterpiece_wright_air_pump',
    privacy: 'scheduled',
    publishAt: '2026-12-10T18:00:00Z',
    title: 'Science or Cruelty in the Dark? Joseph Wright’s Air Pump (1768) | GCSE & KS3 History',
    description: `A traveling lecturer seals a rare white cockatoo inside a glass vacuum jar as a candlelit family watches: one child bursts into tears, a father calmly checks his pocket watch, and two boys stare in wonder. Why did Joseph Wright of Derby paint the Enlightenment and Industrial Revolution as a moral clash in the dark?

Explore the free interactive tour, Meet the Painter audio, and printable 1-page A4 Study Mat on HistoryStep:
https://historystep.co.uk/?view=masterpiece

Curriculum links: Medicine Through Time (Edexcel 1HI0/11 & AQA 8145) • Industrial Revolution & The Enlightenment
Archival image credit: Joseph Wright of Derby, An Experiment on a Bird in the Air Pump (1768) — National Gallery, London (Public Domain).

#GCSEHistory #IndustrialRevolution #MedicineThroughTime #Enlightenment #ArtHistory #HistoryStep`,
    tags: ['GCSE History', 'KS3 History', 'Joseph Wright of Derby', 'Air Pump', 'Enlightenment', 'Industrial Revolution', 'HistoryStep'],
  },
  {
    tourId: 'masterpiece_sargent_gassed',
    privacy: 'scheduled',
    publishAt: '2026-12-13T18:00:00Z',
    title: "Look Past the Blindfolded Soldiers: What Sargent Hid in 'Gassed' (1919) | GCSE History",
    description: `Blindfolded soldiers stagger hand-to-shoulder after a mustard gas bombardment on the Western Front in August 1918 — yet look past the casualty line at the tiny background figures and the sunset sky above them. What did John Singer Sargent deliberately place in the corner of his monumental war canvas?

Explore the free interactive tour, Meet the Painter audio, and printable 1-page A4 Study Mat on HistoryStep:
https://historystep.co.uk/?view=masterpiece

Exam specification links: Pearson Edexcel 1HI0/11 (British Sector of the Western Front, 1914–18) • First World War
Archival image credit: John Singer Sargent, Gassed (1919) — Imperial War Museum ART 1460 (Public Domain).

#GCSEHistory #WW1History #MedicineThroughTime #WesternFront #EdexcelHistory #HistoryStep`,
    tags: ['GCSE History', 'John Singer Sargent', 'Gassed', 'Western Front', 'WW1 History', 'Medicine Through Time', 'HistoryStep'],
  },
  {
    tourId: 'masterpiece_bayeux_tapestry',
    privacy: 'scheduled',
    publishAt: '2026-12-17T18:00:00Z',
    title: 'Why Did William Rip Off His Helmet Mid-Battle? | The Bayeux Tapestry (1066) — GCSE & KS3 History',
    description: `Ripped straight from the crisis at Hastings: panic spreads down the Norman line on Senlac Hill until Duke William pushes back his iron nasal guard under the stitched letters HIC EST WILLELM. Why did Bishop Odo put this desperate split-second rescue at the centre of England’s greatest embroidered chronicle?

Explore the free interactive tour, Meet the Stitchers audio, and printable 1-page A4 Study Mat on HistoryStep:
https://historystep.co.uk/?view=masterpiece

Curriculum links: Anglo-Saxon & Norman England (Edexcel 1HI0/B1) • 1066 & Medieval England (KS3 / KS2)
Archival image credit: The Bayeux Tapestry, Scene 55 (c. 1070–1077) — Bayeux Museum, Normandy (Public Domain).

#GCSEHistory #KS3History #BayeuxTapestry #BattleOfHastings #NormanConquest #HistoryStep`,
    tags: ['GCSE History', 'KS3 History', 'Bayeux Tapestry', 'Battle of Hastings', '1066', 'William the Conqueror', 'HistoryStep'],
  },
  {
    tourId: 'masterpiece_charles_i_execution',
    privacy: 'scheduled',
    publishAt: '2026-12-20T18:00:00Z',
    title: 'The Impossible Time-Glitch Hidden in King Charles I’s Execution Print (1649) | KS3 & GCSE History',
    description: `Look closely at the scaffold outside Whitehall’s Banqueting House on 30 January 1649: Charles I’s body kneels spurting blood at the block at the exact same instant a masked executioner holds his severed head aloft beside him. Why did continental engravers pack two moments into one impossible German news print?

Explore the free interactive tour, Meet the Printers audio, and printable 1-page A4 Study Mat on HistoryStep:
https://historystep.co.uk/?view=masterpiece

Curriculum links: English Civil War, Regicide & Constitutional Power (KS3 Monarchy, Religion & Power)
Archival image credit: Contemporary German broadside engraving of the Execution of King Charles I (1649) — British Museum / Public Domain.

#HistoryRevision #EnglishCivilWar #CharlesI #KS3History #ArtHistory #HistoryStep`,
    tags: ['KS3 History', 'Charles I', 'English Civil War', 'Whitehall', 'Regicide', '1649', 'HistoryStep'],
  },
  {
    tourId: 'masterpiece_hogarth_gin_lane',
    privacy: 'scheduled',
    publishAt: '2026-12-24T18:00:00Z',
    title: '“Drunk for a Penny”: What Hogarth Hid Inside Gin Lane (1751) | GCSE Crime & Punishment',
    description: `High above crumbling St Giles rises the crisp Georgian steeple of St George’s Bloomsbury — yet down on the cobblestones below, a pawnbroker named S. Gripe trades a carpenter’s saw and a mother’s kettle for gin money. Was William Hogarth attacking slum poverty or policing the working poor in 1751?

Explore the free interactive tour, Meet Hogarth audio, and printable 1-page A4 Study Mat on HistoryStep:
https://historystep.co.uk/?view=masterpiece

Curriculum links: Crime & Punishment in 18th-Century Britain (Edexcel 1HI0/10) • Industrial Britain & Reform (KS3)
Archival image credit: William Hogarth, Gin Lane (1751) — British Museum / Public Domain.

#GCSEHistory #CrimeAndPunishment #GinLane #WilliamHogarth #GeorgianLondon #HistoryStep`,
    tags: ['GCSE History', 'Crime and Punishment', 'William Hogarth', 'Gin Lane', '18th Century Britain', 'Edexcel 1HI0', 'HistoryStep'],
  },
  {
    tourId: 'masterpiece_versailles_1919',
    privacy: 'scheduled',
    publishAt: '2026-12-27T18:00:00Z',
    title: 'Why Are the Politicians So Tiny? The Brutal Insult Hidden in Versailles (1919) | GCSE History',
    description: `Paid £3,000 to paint the triumphant signing of the Treaty of Versailles in 1919, war artist Sir William Orpen pushed Clemenceau, Wilson, Lloyd George, and the German delegates into the bottom quarter of the frame — dwarfed beneath Louis XIV’s mocking golden boast: LE ROY GOUVERNE PAR LUI-MÊME.

Explore the free interactive tour, Meet Orpen audio, and printable 1-page A4 Study Mat on HistoryStep:
https://historystep.co.uk/?view=masterpiece

Exam specification links: Conflict & Tension (AQA 8145/1B/B) • Weimar & Nazi Germany (Edexcel 1HI0/31) • First World War
Archival image credit: Sir William Orpen, The Signing of Peace in the Hall of Mirrors, Versailles (1919) — Imperial War Museum ART 2856 (Public Domain).

#GCSEHistory #TreatyOfVersailles #WW1History #WeimarGermany #WilliamOrpen #HistoryStep`,
    tags: ['GCSE History', 'Treaty of Versailles', 'William Orpen', 'Weimar Germany', 'AQA 8145', 'Edexcel 1HI0', 'HistoryStep'],
  },
  {
    tourId: 'masterpiece_werner_versailles_1871',
    privacy: 'scheduled',
    publishAt: '2026-12-31T18:00:00Z',
    title: 'Why Did Bismarck Wear White? The 1871 Hall of Mirrors Power Move | GCSE & KS3 History',
    description: `Spot the trick inside Germany’s most famous foundation painting: everyone points straight at Otto von Bismarck in gleaming white — yet on 18 January 1871 Bismarck was wearing dark Prussian blue. Why did painter Anton von Werner rewrite history for Bismarck’s 70th birthday, inside Louis XIV’s French palace?

Explore the free interactive tour, Meet Werner audio, and printable 1-page A4 Study Mat on HistoryStep:
https://historystep.co.uk/?view=masterpiece

Curriculum links: Origins of the First World War (KS3) • AQA GCSE Germany 1890–1945 (8145)
Archival image credit: Anton von Werner, The Proclamation of the German Empire (1885 Friedrichsruh version) — Public Domain.

#GCSEHistory #KS3History #Bismarck #GermanEmpire #WW1Origins #HistoryStep`,
    tags: ['GCSE History', 'KS3 History', 'Otto von Bismarck', 'German Unification', '1871 Versailles', 'Anton von Werner', 'HistoryStep'],
  },
  {
    tourId: 'masterpiece_boston_massacre',
    privacy: 'scheduled',
    publishAt: '2027-01-03T18:00:00Z',
    title: '5 Deliberate Lies Hidden in Paul Revere’s Boston Massacre Print (1770) | KS3 & GCSE History',
    description: `Clear night sky? Bare cobbles? A neat firing squad? A phantom musket barrel from an upstairs window — and ‘BUTCHER’S HALL’ hanging right over the British Custom House? Unpick five deliberate inventions in Paul Revere’s 1770 engraving, including how Crispus Attucks was whitewashed out of frame.

Explore the free interactive tour, Meet Revere audio, and printable 1-page A4 Study Mat on HistoryStep:
https://historystep.co.uk/?view=masterpiece

Curriculum links: First British Empire & American Revolution (1763–1783) • Source Propaganda (KS3)
Archival image credit: Paul Revere, The Bloody Massacre Perpetrated in King-Street, Boston (1770) — Library of Congress (Public Domain).

#KS3History #BostonMassacre #PaulRevere #AmericanRevolution #CrispusAttucks #HistoryStep`,
    tags: ['KS3 History', 'Boston Massacre', 'Paul Revere', 'American Revolution', 'First British Empire', 'Fake News', 'HistoryStep'],
  },
  {
    tourId: 'masterpiece_grant_of_diwani',
    privacy: 'scheduled',
    publishAt: '2027-01-07T18:00:00Z',
    title: 'The Painting That Hid a Corporate Takeover: Clive & Mughal Bengal (1765) | KS3 Empire History',
    description: `Marble arches, crimson canopies, and war elephants: Benjamin West painted Mughal Emperor Shah Alam II handing Bengal’s tax revenues to Robert Clive like serene palace theatre — even though West never visited India, and the real 1765 treaty took place inside Clive’s cramped military tent.

Explore the free interactive tour, Meet West audio, and printable 1-page A4 Study Mat on HistoryStep:
https://historystep.co.uk/?view=masterpiece

Curriculum links: East India Company & Mughal Bengal (First British Empire, KS3) • Imperial Gaze & Orientalism
Archival image credit: Benjamin West, Shah Alam II Conveying the Grant of the Diwani to Lord Clive (1795) — British Library (Public Domain).

#KS3History #BritishEmpire #EastIndiaCompany #MughalEmpire #Bengal #HistoryStep`,
    tags: ['KS3 History', 'East India Company', 'Robert Clive', 'Shah Alam II', 'Diwani 1765', 'British Empire', 'HistoryStep'],
  },
  {
    tourId: 'masterpiece_kitchener_wants_you',
    privacy: 'scheduled',
    publishAt: '2027-01-10T18:00:00Z',
    title: 'The Secret Hidden at the Bottom of ‘Lord Kitchener Wants You’ (1914) | GCSE & KS3 History',
    description: `Read the tiny red print near the bottom right of the most famous war image in history: ‘Reproduced by permission of LONDON OPINION’. Alfred Leete didn’t draw this for Whitehall — it began as a penny humour magazine cover on 5 September 1914, packed with a clever optical trick still copied worldwide.

Explore the free interactive tour, Meet Leete audio, and printable 1-page A4 Study Mat on HistoryStep:
https://historystep.co.uk/?view=masterpiece

Curriculum links: 1914 Enlistment & First World War Propaganda (KS3 Great War) • History of Graphic Propaganda
Archival image credit: Alfred Leete, Lord Kitchener Wants You (September 1914) — Imperial War Museum (Public Domain).

#GCSEHistory #KS3History #WW1History #LordKitchener #Propaganda #HistoryStep`,
    tags: ['KS3 History', 'GCSE History', 'Lord Kitchener', 'WW1 Propaganda', 'Alfred Leete', '1914 Enlistment', 'HistoryStep'],
  },
  {
    tourId: 'masterpiece_magna_carta_1215',
    privacy: 'scheduled',
    publishAt: '2027-01-14T18:00:00Z',
    title: 'Why Does Magna Carta Look Like a Rush Job? Secrets of the 1215 Parchment | KS3 & GCSE History',
    description: `Solid Latin ink from top to bottom, zero gold leaf, no numbered clauses — and a frantic handwritten correction jammed outside the bottom margin! Inspect Cotton MS Augustus II.106 up close to bust the myths about Runnymede (King John never signed it with a pen!) and discover why Clause 39 outlived civil war.

Explore the free interactive tour, Meet the Scribes audio, and printable 1-page A4 Study Mat on HistoryStep:
https://historystep.co.uk/?view=masterpiece

Curriculum links: King John & Magna Carta (KS3 Medieval England) • Medieval Law & Constitutional History
Archival image credit: Magna Carta, 15 June 1215 (Cotton MS Augustus II.106) — British Library (Public Domain).

#KS3History #GCSEHistory #MagnaCarta #KingJohn #MedievalHistory #HistoryStep`,
    tags: ['KS3 History', 'GCSE History', 'Magna Carta', '1215', 'King John', 'Runnymede', 'HistoryStep'],
  },
  {
    tourId: 'masterpiece_declaration_of_rights_1689',
    privacy: 'scheduled',
    publishAt: '2027-01-17T18:00:00Z',
    title: 'Why Parliament Held Back the Crown in 1689 | Glorious Revolution Explained — KS3 History',
    description: `Look down at the bottom-left cushion: Parliament literally parked England’s royal crown on velvet until a clerk finished reading out the rules! Zoom into Edward Matthew Ward’s dramatic Whitehall Banqueting House scene to read the contrasting faces of William of Orange and Mary II.

Explore the free interactive tour, Meet Ward audio, and printable 1-page A4 Study Mat on HistoryStep:
https://historystep.co.uk/?view=masterpiece

Curriculum links: Glorious Revolution & Bill of Rights 1689 (KS3 Monarchy, Religion & Power)
Archival image credit: Edward Matthew Ward, William and Mary Receiving the Declaration of Rights (1858) — Parliamentary Art Collection (Public Domain).

#KS3History #GloriousRevolution #BillOfRights1689 #WilliamAndMary #ParliamentaryHistory #HistoryStep`,
    tags: ['KS3 History', 'Glorious Revolution', 'Bill of Rights', 'William and Mary', '1689', 'British Constitution', 'HistoryStep'],
  },
  {
    tourId: 'masterpiece_death_of_marat',
    privacy: 'scheduled',
    publishAt: '2027-01-21T18:00:00Z',
    title: 'Murder in a Bathtub: How David Turned a Radical Into a Saint | Death of Marat (1793)',
    description: `One bloody kitchen knife on the floorboards, a deceptive French note signed 13 July 1793 by Charlotte Corday, and an empty chapel-quiet wall above Jean-Paul Marat’s tub. How did Jacques-Louis David wipe away Marat’s brutal skin disease and turn a ruthless journalist into a martyr of the French Revolution?

Explore the free interactive tour, Meet David audio, and printable 1-page A4 Study Mat on HistoryStep:
https://historystep.co.uk/?view=masterpiece

Curriculum links: French Revolution & Reign of Terror (European Revolution & Art History)
Archival image credit: Jacques-Louis David, The Death of Marat (1793) — Royal Museums of Fine Arts of Belgium (Public Domain).

#ArtHistory #FrenchRevolution #DeathOfMarat #JacquesLouisDavid #ReignOfTerror #HistoryStep`,
    tags: ['Art History', 'French Revolution', 'Death of Marat', 'Jacques-Louis David', 'Charlotte Corday', 'Reign of Terror', 'HistoryStep'],
  },
  {
    tourId: 'masterpiece_liberty_leading_people',
    privacy: 'scheduled',
    publishAt: '2027-01-24T18:00:00Z',
    title: 'Everyone Gets the Year Wrong! Secrets Inside ‘Liberty Leading the People’ (1830)',
    description: `Almost everyone points to Eugène Delacroix’s barricade painting and guesses 1789 — wrong revolution! Painted for the Three Glorious Days of July 1830, this canvas pairs a top-hatted gentleman, a factory labourer, and the teenage inspiration for Gavroche beneath a hidden Tricolour flying from Notre-Dame.

Explore the free interactive tour, Meet Delacroix audio, and printable 1-page A4 Study Mat on HistoryStep:
https://historystep.co.uk/?view=masterpiece

Curriculum links: European Revolutions (1830) • Political Art & Romanticism
Archival image credit: Eugène Delacroix, Liberty Leading the People (1830) — Musée du Louvre, Paris (Public Domain).

#ArtHistory #FrenchRevolution #Delacroix #LibertyLeadingThePeople #Louvre #HistoryStep`,
    tags: ['Art History', 'Delacroix', 'Liberty Leading the People', '1830 Revolution', 'European History', 'Louvre', 'HistoryStep'],
  },
  {
    tourId: 'masterpiece_family_of_henry_viii',
    privacy: 'scheduled',
    publishAt: '2027-01-28T18:00:00Z',
    title: 'Why Did Henry VIII Paint His Dead Wife Into a Family Portrait? (c. 1545) | GCSE & KS3 History',
    description: `Painted around 1545 while Catherine Parr was Henry VIII’s living queen, this colossal Whitehall canvas erases five wives and paints dead Jane Seymour back onto the throne beside eight-year-old Prince Edward — while half-sisters Mary and Elizabeth stand sidelined behind marble pillars.

Explore the free interactive tour, Meet the Workshop audio, and printable 1-page A4 Study Mat on HistoryStep:
https://historystep.co.uk/?view=masterpiece

Curriculum links: Henry VIII & His Ministers (Edexcel 1HI0/B3) • Tudor Succession 1543–47
Archival image credit: British School (c. 1545), The Family of Henry VIII — Royal Collection Trust (Public Domain).

#GCSEHistory #HenryVIII #Tudors #EdexcelHistory #ArtHistory #HistoryStep`,
    tags: ['GCSE History', 'Henry VIII', 'Tudor History', 'Jane Seymour', 'Edward VI', 'Edexcel 1HI0', 'HistoryStep'],
  },
  {
    tourId: 'masterpiece_brookes_slave_ship',
    privacy: 'scheduled',
    publishAt: '2027-01-31T18:00:00Z',
    title: 'The Diagram That Shocked Parliament: Inside the Brookes Slave Ship Print (1788) | KS3 History',
    description: `At first glance it reads like a dry naval cargo blueprint — until you zoom into Figures 1–5 and read the fine print at top right: 454 was the ‘reformed’ legal 1788 limit, whereas merchants had crammed 609 West African people inside this hull before Abolitionists armed Britain with Royal Navy measurements.

Explore the free interactive tour, Meet the Abolitionists audio, and printable 1-page A4 Study Mat on HistoryStep:
https://historystep.co.uk/?view=masterpiece

Curriculum links: Transatlantic Slave Trade & Abolition (First British Empire, KS3) • Olaudah Equiano & 1807 Abolition Act
Archival image credit: Stowage of the British Slave Ship Brookes (1788–89) — British Library (Public Domain).

#KS3History #AbolitionOfSlavery #BrookesSlaveShip #MiddlePassage #BritishEmpire #HistoryStep`,
    tags: ['KS3 History', 'Brookes Slave Ship', 'Transatlantic Slave Trade', 'Abolition', 'Olaudah Equiano', 'British Empire', 'HistoryStep'],
  },
  {
    tourId: 'masterpiece_goya_third_of_may',
    privacy: 'scheduled',
    publishAt: '2027-02-04T18:00:00Z',
    title: 'One White Shirt Against Faceless Rifles: How Goya Changed War Art Forever | Third of May 1808',
    description: `One giant square lantern sitting in the Madrid dirt lights a defiant white-shirted worker’s outstretched arms — while plunging Napoleon’s firing squad into faceless shadow. Why did Spain’s deaf former court painter shatter centuries of heroic war art in 1814?

Explore the free interactive tour, Meet Goya audio, and printable 1-page A4 Study Mat on HistoryStep:
https://historystep.co.uk/?view=masterpiece

Curriculum links: Napoleonic Wars & Birth of Modern Protest Art (European History & Art History)
Archival image credit: Francisco de Goya, The Third of May 1808 (1814) — Museo del Prado, Madrid (Public Domain).

#ArtHistory #FranciscoGoya #ThirdOfMay1808 #AntiWarArt #MuseoDelPrado #HistoryStep`,
    tags: ['Art History', 'Francisco Goya', 'Third of May 1808', 'Napoleonic Wars', 'Museo del Prado', 'Modern Art', 'HistoryStep'],
  },
  {
    tourId: 'masterpiece_declaration_independence',
    privacy: 'scheduled',
    publishAt: '2027-02-07T18:00:00Z',
    title: 'Not 4 July! The Myths Hidden Inside America’s Declaration of Independence Painting (1819)',
    description: `Check the wall trophies, check Thomas Jefferson’s boots, and check the real date: John Trumbull’s famous Capitol Rotunda painting isn’t the 4 July signing at all, and the ‘stepping on John Adams’s foot’ internet myth isn’t even real. Yet one profound contradiction shaped the room itself.

Explore the free interactive tour, Meet Trumbull audio, and printable 1-page A4 Study Mat on HistoryStep:
https://historystep.co.uk/?view=masterpiece

Curriculum links: American Revolution & 1776 Declaration (First British Empire, KS3) • National Foundation Myths
Archival image credit: John Trumbull, Declaration of Independence (1819) — US Capitol Rotunda (Public Domain).

#HistoryRevision #DeclarationOfIndependence #1776 #JohnTrumbull #AmericanRevolution #HistoryStep`,
    tags: ['History Revision', 'Declaration of Independence', 'John Trumbull', 'American Revolution', 'Thomas Jefferson', '1776', 'HistoryStep'],
  },
  {
    tourId: 'masterpiece_van_eyck_arnolfini',
    privacy: 'scheduled',
    publishAt: '2027-02-11T18:00:00Z',
    title: 'Who Is Hidden Inside the Mirror? | The Arnolfini Portrait (1434) — GCSE & KS3 History',
    description: `Zoom past the fur robes and single lit candle straight into the tiny convex mirror on the back wall of Jan van Eyck’s 1434 Bruges bedchamber — two extra witnesses stand inside the doorway beneath legal Latin graffiti reading ‘Jan van Eyck was here’. Wealth flex, marriage oath, or medieval optical marvel?

Explore the free interactive tour, Meet Van Eyck audio, and printable 1-page A4 Study Mat on HistoryStep:
https://historystep.co.uk/?view=masterpiece

Curriculum links: Medieval Trade & Migration (Edexcel 1HI0/13 Migrants in Britain) • Northern Renaissance
Archival image credit: Jan van Eyck, The Arnolfini Portrait (1434) — National Gallery, London (Public Domain).

#KS3History #GCSEHistory #ArnolfiniPortrait #JanVanEyck #MedievalHistory #ArtHistory #HistoryStep`,
    tags: ['GCSE History', 'KS3 History', 'Arnolfini Portrait', 'Jan van Eyck', '1434', 'Northern Renaissance', 'HistoryStep'],
  },
  {
    tourId: 'masterpiece_cranach_luther_1529',
    privacy: 'scheduled',
    publishAt: '2027-02-14T18:00:00Z',
    title: 'Europe’s First Political Brand? | Cranach’s Martin Luther (1529) — GCSE History',
    description: `Look at the tiny pale winged dragon and ‘1529’ hidden beside Martin Luther’s black collar. Lucas Cranach’s Wittenberg workshop stripped away the monk’s tonsure and papal gold, mass-producing Luther’s steady scholar’s gaze on flat turquoise panels across Reformation Europe.

Explore the free interactive tour, Meet Cranach audio, and printable 1-page A4 Study Mat on HistoryStep:
https://historystep.co.uk/?view=masterpiece

Curriculum links: Henry VIII & His Ministers (Edexcel 1HI0/B3) • Crime & Punishment (Heresy) • Reformation (KS3)
Archival image credit: Lucas Cranach the Elder, Portrait of Martin Luther (1529) — Uffizi Galleries / Germanisches Nationalmuseum (Public Domain).

#GCSEHistory #Reformation #MartinLuther #LucasCranach #TudorHistory #EdexcelHistory #HistoryStep`,
    tags: ['GCSE History', 'Martin Luther', 'Lucas Cranach', 'Reformation', '1529', 'Tudor History', 'HistoryStep'],
  },
  {
    tourId: 'masterpiece_velazquez_meninas',
    privacy: 'scheduled',
    publishAt: '2027-02-18T18:00:00Z',
    title: 'Who Are They Really Looking At? | Velázquez’s Las Meninas (1656) — Art & History',
    description: `Look past five-year-old Princess Margaret Theresa straight to the glowing mirror on the back wall of Madrid’s Royal Alcázar: King Philip IV and Queen Mariana are standing exactly where YOU are — while Velázquez paints an impossible 1659 knighthood cross onto his 1656 chest.

Explore the free interactive tour, Meet Velázquez audio, and printable 1-page A4 Study Mat on HistoryStep:
https://historystep.co.uk/?view=masterpiece

Curriculum links: Habsburg Spain & Early Modern Monarchy • Art History & Royal Power
Archival image credit: Diego Velázquez, Las Meninas (1656) — Museo del Prado, Madrid (Public Domain).

#ArtHistory #LasMeninas #Velazquez #SpanishGoldenAge #MuseoDelPrado #HistoryStep`,
    tags: ['Art History', 'Las Meninas', 'Diego Velazquez', '1656', 'Habsburg Spain', 'Museo del Prado', 'HistoryStep'],
  },
  {
    tourId: 'masterpiece_brueghel_village_lawyer',
    privacy: 'scheduled',
    publishAt: '2027-02-21T18:00:00Z',
    title: 'Bribes in the Tax Office: Brueghel’s The Village Lawyer (c. 1618) | History',
    description: `Dozens of tagged linen bags hang from the wooden rafters overhead while anxious villagers clutch dead poultry and baskets of white eggs before a desk buried in Latin deeds. Unpack the old Dutch proverb hidden in Pieter Brueghel the Younger’s razor-sharp satire of early modern bureaucracy.

Explore the free interactive tour, Meet Brueghel audio, and printable 1-page A4 Study Mat on HistoryStep:
https://historystep.co.uk/?view=masterpiece

Curriculum links: Early Modern Society, Literacy & Bureaucracy • Flemish Golden Age Art
Archival image credit: Pieter Brueghel the Younger, The Village Lawyer (c. 1618–1620) — Museum of Fine Arts, Ghent (Public Domain).

#ArtHistory #PieterBrueghel #EarlyModernHistory #SocialHistory #KS3History #HistoryStep`,
    tags: ['Art History', 'Pieter Brueghel', 'The Village Lawyer', 'Early Modern History', 'Flemish Art', 'HistoryStep'],
  },
  {
    tourId: 'masterpiece_peake_elizabeth_procession',
    privacy: 'scheduled',
    publishAt: '2027-02-25T18:00:00Z',
    title: 'Why Was a 67-Year-Old Queen Painted Youthful? | Elizabeth I Procession (c. 1601)',
    description: `In 1600, Queen Elizabeth I was sixty-six, frail, and wearing a wig — yet Robert Peake’s glittering procession canvas portrays unblemished porcelain youth carried shoulder-high by Garter Knights. Discover the ‘Mask of Youth’ behind this royal Blackfriars wedding on the eve of the 1601 Essex Rebellion.

Explore the free interactive tour, Meet Peake audio, and printable 1-page A4 Study Mat on HistoryStep:
https://historystep.co.uk/?view=masterpiece

Exam specification links: AQA GCSE 8145/2B/C (Elizabethan England — Court Culture, Propaganda & Essex’s Rebellion 1601)
Archival image credit: Attributed to Robert Peake the Elder, The Procession Portrait of Queen Elizabeth I (c. 1601) — Sherborne Castle Collection (Public Domain).

#GCSEHistory #ElizabethI #AQAHistory #TudorHistory #MaskOfYouth #HistoryStep`,
    tags: ['GCSE History', 'Elizabeth I', 'Robert Peake', 'AQA 8145', 'Essex Rebellion', 'Tudor Propaganda', 'HistoryStep'],
  },
  {
    tourId: 'masterpiece_loutherbourg_gravelines_1588',
    privacy: 'scheduled',
    publishAt: '2027-02-28T18:00:00Z',
    title: '1588 Sea Battle Painted in 1796?! | Defeat of the Spanish Armada — GCSE History',
    description: `Blazing English fireships, papal banners in the gunsmoke, and a sunlit Tudor galleon roaring in from the right — until you spot the tiny green signature at bottom right: ‘P. J. de Loutherbourg R.A. 1796’. Why did London’s master stage-effects wizard re-stage 1588 two centuries later?

Explore the free interactive tour, Meet Loutherbourg audio, and printable 1-page A4 Study Mat on HistoryStep:
https://historystep.co.uk/?view=masterpiece

Exam specification links: Pearson Edexcel 1HI0/B4 (Early Elizabethan England) • AQA 8145/2B/C (Spanish Armada)
Archival image credit: Philip James de Loutherbourg, The Defeat of the Spanish Armada (1796) — National Maritime Museum, Greenwich (Public Domain).

#GCSEHistory #SpanishArmada #Gravelines #ElizabethanEngland #EdexcelHistory #AQAHistory #HistoryStep`,
    tags: ['GCSE History', 'Spanish Armada', 'Battle of Gravelines', 'Loutherbourg', 'Edexcel 1HI0', 'AQA 8145', 'HistoryStep'],
  },
  {
    tourId: 'masterpiece_waaf_operations_room_duxford_1940',
    privacy: 'scheduled',
    publishAt: '2026-12-20T18:00:00Z',
    title: 'Four Women in Wicker Chairs? | How the WAAF Won the Battle of Britain (1940) — GCSE & KS3 History',
    description: `At first glance, RAF Duxford in autumn 1940 looks almost calm: four Women’s Auxiliary Air Force plotters in wicker chairs beside a vast map table. Look closer at the wooden counters and sweeping plotting rods — and see why Fighter Command defeated the Luftwaffe before a single Spitfire left the runway.

Explore the free interactive tour and full KS3 Interwar & WWII lesson on HistoryStep:
https://historystep.co.uk/?view=masterpiece

Curriculum links: KS3 History — Interwar & Second World War (The Battle of Britain, 1940)
Archival image credit: Imperial War Museums (HU 106659) — Royal Air Force Official Photograph, 1940 (Crown Copyright Expired / Public Domain).

#KS3History #GCSEHistory #BattleOfBritain #WAAF #WW2History #RAF #HistoryStep`,
    tags: ['KS3 History', 'GCSE History', 'Battle of Britain', 'WAAF', 'RAF Duxford', 'Second World War', 'HistoryStep'],
  },
  {
    tourId: 'masterpiece_catalan_atlas_mansa_musa_1375',
    privacy: 'public',
    publishAt: null,
    title: 'Why Did a 1375 Map Give Mansa Musa a French Crown? | The Catalan Atlas — KS3 & World History',
    description: `Look closely at Sheet 6 of the 1375 Catalan Atlas: Mansa Musa — Muslim emperor of Mali and one of history’s wealthiest rulers — wears a European gold crown, holds a French fleur-de-lis sceptre, and gazes at a hammered gold-leaf orb. Why did Jewish Majorcan mapmaker Abraham Cresques blend real Saharan merchant towns like Taghaza and Timbuktu with European royal guesswork?

Explore the free interactive tour and full KS3 Mali lesson on HistoryStep:
https://historystep.co.uk/?view=masterpiece
https://historystep.co.uk/medieval-world-connected-baghdad-silk-roads-crusades-mali-900-1500/

Curriculum links: KS3 History — The Medieval World Connected (Mali, Timbuktu & Trans-Saharan Trade c. 1235–1450)
Archival image credit: Abraham Cresques and workshop, Sheet 6 of the Catalan Atlas (c. 1375) — Bibliothèque nationale de France (Public Domain).

#KS3History #MansaMusa #MaliEmpire #CatalanAtlas #MedievalHistory #Timbuktu #HistoryStep`,
    tags: ['KS3 History', 'Mansa Musa', 'Catalan Atlas', 'Mali Empire', 'Timbuktu', 'Medieval Africa', 'Abraham Cresques', 'HistoryStep'],
  },
  {
    tourId: 'masterpiece_david_napoleon_alps_1801',
    privacy: 'scheduled',
    publishAt: '2027-01-07T18:00:00Z',
    title: 'He Actually Rode a Mule?! | David’s Napoleon Crossing the Alps (1801) — KS3 & GCSE History',
    description: `A roaring white stallion, a dramatic wind-whipped cape, and BONAPARTE carved right above Hannibal and Charlemagne in Alpine granite. Yet Napoleon refused to sit once — and in May 1800 actually crossed the Saint-Bernard Pass wearing a plain grey overcoat aboard a steady mountain mule.

Explore the free interactive tour and full Revolutions lesson on HistoryStep:
https://historystep.co.uk/?view=masterpiece

Curriculum links: KS3 History — Age of Revolutions (Napoleon & Political Propaganda, 1799–1815)
Archival image credit: Jacques-Louis David, Napoleon Crossing the Saint-Bernard Pass (oil on canvas, 1801) — Château de Malmaison (Public Domain).

#KS3History #Napoleon #JacquesLouisDavid #FrenchRevolution #Propaganda #ArtHistory #HistoryStep`,
    tags: ['KS3 History', 'Napoleon Bonaparte', 'Napoleon Crossing the Alps', 'Jacques-Louis David', 'French Revolution', 'Propaganda', 'HistoryStep'],
  },
  {
    tourId: 'masterpiece_wolcott_belzoni_jim_crow_cinema_1939',
    privacy: 'scheduled',
    publishAt: '2027-01-10T18:00:00Z',
    title: 'Look Under the Stairs | What Marion Post Wolcott Caught in 1939 Mississippi — GCSE & KS3 History',
    description: `Start with the bright brick Dr. Pepper billboard across the top — then drop straight down the diagonal shadow beside an exposed Mississippi concrete staircase. Why did photographer Marion Post Wolcott wait across the street until a lone man climbed toward ‘Colored Admission, Ten Cents’ directly above a hidden ‘WHITE MEN ONLY’ door?

Explore the free interactive tour and full Civil Rights lesson on HistoryStep:
https://historystep.co.uk/?view=masterpiece

Exam specification links: Edexcel 1HI0/33 (USA Civil Rights, 1954–75) • AQA 8145/1A/B (America, 1920–73) • KS3 US Civil Rights
Archival image credit: Marion Post Wolcott, Segregated Cinema Entrance, Belzoni, Mississippi, October 1939 — Library of Congress Farm Security Administration (Public Domain).

#GCSEHistory #USCivilRights #JimCrow #MarionPostWolcott #Segregation #EdexcelHistory #HistoryStep`,
    tags: ['GCSE History', 'US Civil Rights', 'Jim Crow', 'Marion Post Wolcott', 'Belzoni Mississippi', 'Edexcel 1HI0', 'HistoryStep'],
  },
  {
    tourId: 'masterpiece_pentagon_flower_power_1967',
    privacy: 'scheduled',
    publishAt: '2027-01-14T18:00:00Z',
    title: 'Who Actually Took This Anti-War Photo? | March on the Pentagon (1967) — GCSE History',
    description: `One single red carnation held across a slack grass boundary line toward teenage-looking Military Police wearing white dress gloves. Look closely at the overlooked white sign tucked behind her striped sleeve — and uncover the archival twist of who actually pressed the shutter outside the Pentagon in October 1967.

Explore the free interactive tour and full Vietnam lesson on HistoryStep:
https://historystep.co.uk/?view=masterpiece

Exam specification links: AQA 8145/1B/E (Conflict and Tension in Asia, 1950–1975) • GCSE Vietnam Anti-War Protest
Archival image credit: Sgt. Albert R. Simpson, U.S. Army, March on the Pentagon, 21 October 1967 — U.S. National Archives NARA 594360 (Public Domain).

#GCSEHistory #VietnamWar #AntiWarMovement #MarchOnThePentagon #AQAHistory #PrimarySources #HistoryStep`,
    tags: ['GCSE History', 'Vietnam War', 'March on the Pentagon', 'Flower Power', 'AQA 8145', 'Anti-War Protest', 'HistoryStep'],
  },
  {
    tourId: 'masterpiece_haydon_antislavery_1840',
    privacy: 'scheduled',
    publishAt: '2027-01-17T18:00:00Z',
    title: 'Why Were Women Pushed to the Edge? | Haydon’s 1840 Anti-Slavery Convention — GCSE History',
    description: `A hundred and thirty international abolitionists packed inside London’s Exeter Hall in June 1840: 80-year-old Thomas Clarkson raises his hand while formerly enslaved Jamaican deacon Henry Beckford anchors the front row. Look carefully along the far-left and right margins to spot the bitter exclusion that sparked the transatlantic women’s rights movement.

Explore the free interactive tour and full Power & the People lesson on HistoryStep:
https://historystep.co.uk/?view=masterpiece

Exam specification links: AQA 8145/2A/B (Britain: Power and the People, c1170 to the present day) • Anti-Slavery & Women’s Rights
Archival image credit: Benjamin Robert Haydon, The Anti-Slavery Society Convention, 1840 (oil on canvas, 1841) — National Portrait Gallery, London NPG 599 (Public Domain).

#GCSEHistory #AbolitionOfSlavery #PowerAndThePeople #AQAHistory #ThomasClarkson #WomensRights #HistoryStep`,
    tags: ['GCSE History', 'AQA Power and the People', 'Anti-Slavery Convention', 'Benjamin Haydon', 'Thomas Clarkson', 'Abolition', 'HistoryStep'],
  },
  {
    tourId: 'masterpiece_kilburn_kennington_chartists_1848',
    privacy: 'scheduled',
    publishAt: '2027-01-21T18:00:00Z',
    title: 'Why Is the Number 2 Backwards? | Britain’s First Crowd Photograph (1848) — GCSE & KS3 History',
    description: `Spot the backwards painted ‘2’ on the white flag beside a muddy field — proof this is an untouched 1848 daguerreotype plate from one of Britain’s earliest crowd photographs. While barricades toppled kings across Paris, Berlin, and Vienna, why did Prince Albert and Queen Victoria buy this calm South London photograph straight for their collection?

Explore the free interactive tour and full Chartism lesson on HistoryStep:
https://historystep.co.uk/?view=masterpiece

Exam specification links: AQA 8145/2A/B (Britain: Power and the People — Chartism) • KS3 Age of Revolutions
Archival image credit: William Edward Kilburn, Daguerreotype of the Chartist Meeting on Kennington Common, 10 April 1848 — Royal Collection Trust (Public Domain).

#GCSEHistory #Chartism #KenningtonCommon #1848Revolutions #EarlyPhotography #PowerAndThePeople #HistoryStep`,
    tags: ['GCSE History', 'Chartism', 'Kennington Common', '1848', 'Power and the People', 'Daguerreotype', 'HistoryStep'],
  },
];

function loadClientConfig() {
  if (!fs.existsSync(CLIENT_SECRET_PATH)) {
    throw new Error(`Missing ${CLIENT_SECRET_PATH}`);
  }
  const raw = JSON.parse(fs.readFileSync(CLIENT_SECRET_PATH, 'utf8'));
  const cfg = raw.installed || raw.web;
  if (!cfg?.client_id || !cfg?.client_secret) {
    throw new Error('Invalid client_secret.json format.');
  }
  return cfg;
}

async function getAccessToken() {
  const cfg = loadClientConfig();
  if (!fs.existsSync(TOKEN_PATH)) {
    throw new Error('Not signed in yet. Run: node scripts/upload_youtube_api.mjs --auth');
  }
  const token = JSON.parse(fs.readFileSync(TOKEN_PATH, 'utf8'));
  if (token.access_token && token.expiry_date && Date.now() < token.expiry_date - 60_000) {
    return token.access_token;
  }
  if (!token.refresh_token) {
    throw new Error('Missing refresh_token. Re-run: node scripts/upload_youtube_api.mjs --auth');
  }
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: cfg.client_id,
      client_secret: cfg.client_secret,
      refresh_token: token.refresh_token,
      grant_type: 'refresh_token',
    }),
  });
  const fresh = await res.json();
  if (!res.ok || !fresh.access_token) {
    throw new Error(`Token refresh failed: ${JSON.stringify(fresh)}`);
  }
  const updated = {
    ...token,
    access_token: fresh.access_token,
    expiry_date: Date.now() + (fresh.expires_in || 3500) * 1000,
  };
  fs.writeFileSync(TOKEN_PATH, JSON.stringify(updated, null, 2), 'utf8');
  return updated.access_token;
}

async function listPlaylists(accessToken) {
  const res = await fetch(
    'https://www.googleapis.com/youtube/v3/playlists?part=snippet&mine=true&maxResults=50',
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  const data = await res.json();
  if (!res.ok) throw new Error(`Failed to list playlists: ${JSON.stringify(data)}`);
  return data.items || [];
}

async function ensurePlaylist(accessToken, title, cache) {
  if (!title) return null;
  if (cache.has(title)) return cache.get(title);
  const res = await fetch('https://www.googleapis.com/youtube/v3/playlists?part=snippet,status', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      snippet: {
        title,
        description: 'Two-voice dark-room art history stories built for KS3 & GCSE classrooms — HistoryStep (historystep.co.uk).',
      },
      status: { privacyStatus: 'public' },
    }),
  });
  const created = await res.json();
  if (!res.ok) throw new Error(`Failed to create playlist "${title}": ${JSON.stringify(created)}`);
  cache.set(title, created.id);
  console.log(`📂 Created playlist: ${title} (${created.id})`);
  return created.id;
}

async function addVideoToPlaylist(accessToken, playlistId, videoId) {
  const res = await fetch('https://www.googleapis.com/youtube/v3/playlistItems?part=snippet', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      snippet: {
        playlistId,
        resourceId: { kind: 'youtube#video', videoId },
      },
    }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`Failed to add ${videoId} to playlist: ${JSON.stringify(data)}`);
  return data;
}

async function setThumbnail(accessToken, videoId, imagePath) {
  const buf = fs.readFileSync(imagePath);
  const res = await fetch(
    `https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId=${encodeURIComponent(videoId)}&uploadType=media`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'image/jpeg',
        'Content-Length': String(buf.length),
      },
      body: buf,
    }
  );
  const data = await res.json();
  if (!res.ok) throw new Error(`Thumbnail upload failed for ${videoId}: ${JSON.stringify(data)}`);
  console.log(`   🖼️  Thumbnail set (${path.basename(imagePath)})`);
}

async function tryUploadCaptions(accessToken, videoId, srtPath) {
  if (!fs.existsSync(srtPath)) return;
  const srtContent = fs.readFileSync(srtPath, 'utf8');
  const boundary = `hrh_srt_${Date.now()}`;
  const snippetJson = JSON.stringify({
    snippet: {
      videoId,
      language: 'en-GB',
      name: 'English (UK)',
      isDraft: false,
    },
  });
  const body =
    `--${boundary}\r\n` +
    `Content-Type: application/json; charset=UTF-8\r\n\r\n` +
    `${snippetJson}\r\n` +
    `--${boundary}\r\n` +
    `Content-Type: application/octet-stream\r\n\r\n` +
    `${srtContent}\r\n` +
    `--${boundary}--\r\n`;

  try {
    const res = await fetch(
      'https://www.googleapis.com/upload/youtube/v3/captions?part=snippet&uploadType=multipart',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': `multipart/related; boundary=${boundary}`,
        },
        body,
      }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      console.warn(`   ⚠️ Captions skipped for ${videoId} (HTTP ${res.status}): ${JSON.stringify(data).slice(0, 180)}`);
    } else {
      console.log(`   💬 Uploaded English (UK) captions track (${data.id || 'ok'})`);
    }
  } catch (err) {
    console.warn(`   ⚠️ Captions upload warning for ${videoId}: ${err.message}`);
  }
}

async function uploadVideoResumable(accessToken, release, mp4Path) {
  const stat = fs.statSync(mp4Path);
  const status = {
    privacyStatus: release.privacy === 'scheduled' ? 'private' : release.privacy,
    selfDeclaredMadeForKids: false,
  };
  if (release.privacy === 'scheduled' && release.publishAt) {
    status.publishAt = release.publishAt;
  }

  const metadata = {
    snippet: {
      title: release.title.slice(0, 100),
      description: release.description,
      tags: release.tags,
      categoryId: '27',
      defaultLanguage: 'en-GB',
    },
    status,
  };

  const initRes = await fetch(
    'https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json; charset=UTF-8',
        'X-Upload-Content-Length': String(stat.size),
        'X-Upload-Content-Type': 'video/mp4',
      },
      body: JSON.stringify(metadata),
    }
  );
  if (!initRes.ok) {
    throw new Error(`Resumable init failed (${initRes.status}): ${await initRes.text()}`);
  }
  const uploadUrl = initRes.headers.get('location');
  if (!uploadUrl) throw new Error('Missing resumable upload location header.');

  const videoBuf = fs.readFileSync(mp4Path);
  const putRes = await fetch(uploadUrl, {
    method: 'PUT',
    headers: {
      'Content-Type': 'video/mp4',
      'Content-Length': String(videoBuf.length),
    },
    body: videoBuf,
  });
  const videoData = await putRes.json();
  if (!putRes.ok || !videoData.id) {
    throw new Error(`Video upload failed (${putRes.status}): ${JSON.stringify(videoData)}`);
  }
  return videoData;
}

async function deleteVideo(accessToken, videoId) {
  if (!videoId) return false;
  try {
    const res = await fetch(
      `https://www.googleapis.com/youtube/v3/videos?id=${encodeURIComponent(videoId)}`,
      {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${accessToken}` },
      }
    );
    if (res.status === 204 || res.ok) {
      console.log(`   🗑️  Deleted old v4 video: https://youtu.be/${videoId}`);
      return true;
    }
    const txt = await res.text().catch(() => '');
    console.warn(`   ⚠️ Could not delete old video ${videoId} (HTTP ${res.status}): ${txt.slice(0, 180)}`);
    return false;
  } catch (err) {
    console.warn(`   ⚠️ Delete warning for ${videoId}: ${err.message}`);
    return false;
  }
}

async function main() {
  const dryRun = process.argv.includes('--dry-run');
  const replaceV7 = process.argv.includes('--replace-v7');
  const noLessonSync = process.argv.includes('--no-lesson-sync');
  const onlyArg = process.argv.find((a) => a.startsWith('--only='));
  const onlySet = onlyArg
    ? new Set(
        onlyArg
          .slice('--only='.length)
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      )
    : null;

  const existingReceipt = fs.existsSync(RECEIPT_PATH)
    ? JSON.parse(fs.readFileSync(RECEIPT_PATH, 'utf8'))
    : [];
  const receiptByTour = new Map(existingReceipt.map((r) => [r.tourId, r]));

  const trackerMdPath = path.join(EXPORT_DIR, 'CHANNEL_MASTER_TRACKER.md');
  const existingChannelTitles = new Set();
  if (fs.existsSync(trackerMdPath)) {
    try {
      const md = fs.readFileSync(trackerMdPath, 'utf8');
      for (const line of md.split(/\r?\n/)) {
        if (!line.startsWith('|') || line.includes(':---')) continue;
        if (line.includes('youtu.be/')) {
          const safe = line.replace(/\\\|/g, '<<<PIPE>>>');
          const cells = safe.split('|').map((c) => c.trim()).filter(Boolean);
          const rawTitle = (cells[cells.length - 1] || '').replace(/<<<PIPE>>>/g, '|').trim();
          if (rawTitle) existingChannelTitles.add(rawTitle.slice(0, 100).trim().toLowerCase());
        }
      }
    } catch {
      // ignore parse errors on optional tracker markdown
    }
  }

  const candidateReleases = onlySet
    ? GALLERY_RELEASES.filter((r) => onlySet.has(r.tourId))
    : GALLERY_RELEASES;

  if (onlySet && !candidateReleases.length) {
    throw new Error(`No matching GALLERY_RELEASES for --only=${[...onlySet].join(',')}`);
  }

  const pendingMetadata = candidateReleases.filter((r) => receiptByTour.get(r.tourId)?.metadataPending === true);

  const rawPending = replaceV7
    ? candidateReleases.filter((r) => receiptByTour.get(r.tourId)?.audioVersion !== 'v7')
    : candidateReleases.filter((r) => !receiptByTour.has(r.tourId));

  const pendingReleases = [];
  for (const rel of rawPending) {
    const normTitle = rel.title.slice(0, 100).trim().toLowerCase();
    if (!replaceV7 && existingChannelTitles.has(normTitle)) {
      console.warn(`⚠️ Skipping ${rel.tourId}: title already exists live/scheduled on YouTube ("${rel.title}")`);
      continue;
    }
    pendingReleases.push(rel);
  }

  if (!pendingReleases.length && !pendingMetadata.length) {
    console.log(
      replaceV7
        ? '✅ All target Gallery YouTube videos are already upgraded to v7 in GALLERY_UPLOAD_RECEIPT.json.'
        : '✅ All target Gallery releases are already recorded or present on YouTube.'
    );
    return;
  }

  for (const rel of [...pendingMetadata, ...pendingReleases]) {
    const mp4 = path.join(EXPORT_DIR, `${rel.tourId}_1080p.mp4`);
    const thumb = path.join(EXPORT_DIR, `${rel.tourId}_thumb.jpg`);
    const srt = path.join(EXPORT_DIR, `${rel.tourId}.srt`);
    if (!fs.existsSync(mp4)) throw new Error(`Missing MP4: ${mp4}`);
    if (!fs.existsSync(thumb)) throw new Error(`Missing thumbnail: ${thumb}`);
    if (!fs.existsSync(srt)) throw new Error(`Missing SRT: ${srt}`);
  }

  if (dryRun) {
    if (pendingMetadata.length) {
      console.log(`🧩 DRY RUN (FINISH METADATA) — ${pendingMetadata.length} already-uploaded video(s):`);
      for (const rel of pendingMetadata) {
        const rec = receiptByTour.get(rel.tourId);
        console.log(`  - ${rel.tourId} -> ${rec.videoId} (thumbnail + playlist + captions; zero re-upload)`);
      }
    }
    console.log(
      `🧪 DRY RUN (${replaceV7 ? 'REPLACE-V7' : 'UPLOAD'}) — ${pendingReleases.length} pending release(s) verified:`
    );
    for (const rel of pendingReleases) {
      const prev = receiptByTour.get(rel.tourId);
      console.log(
        `  - ${rel.tourId} | ${rel.publishAt ? `SCHEDULED ${rel.publishAt}` : 'PUBLIC NOW'}${prev ? ` | replaces ${prev.videoId}` : ''}`
      );
    }
    return;
  }

  const accessToken = await getAccessToken();
  const existingPlaylists = await listPlaylists(accessToken);
  const playlistCache = new Map(existingPlaylists.map((p) => [p.snippet.title, p.id]));
  const playlistId = await ensurePlaylist(accessToken, GALLERY_PLAYLIST_TITLE, playlistCache);

  const receipt = [...existingReceipt];
  const saveReceiptEntry = (entry) => {
    const idx = receipt.findIndex((r) => r.tourId === entry.tourId);
    if (idx >= 0) receipt[idx] = entry;
    else receipt.push(entry);
    receiptByTour.set(entry.tourId, entry);
    fs.writeFileSync(RECEIPT_PATH, JSON.stringify(receipt, null, 2), 'utf8');
  };

  let uploadedThisRun = 0;
  let hitQuotaLimit = false;

  for (const rel of pendingMetadata) {
    const rec = receiptByTour.get(rel.tourId);
    const thumb = path.join(EXPORT_DIR, `${rel.tourId}_thumb.jpg`);
    const srt = path.join(EXPORT_DIR, `${rel.tourId}.srt`);
    console.log(`\n🧩 Finishing pending metadata for ${rel.tourId} (${rec.videoId})...`);
    try {
      await setThumbnail(accessToken, rec.videoId, thumb);
      if (playlistId) {
        await addVideoToPlaylist(accessToken, playlistId, rec.videoId);
        console.log(`   ➕ Added to playlist: ${GALLERY_PLAYLIST_TITLE}`);
      }
      await tryUploadCaptions(accessToken, rec.videoId, srt);
      const updated = { ...rec, playlistId, metadataPending: false };
      saveReceiptEntry(updated);
      uploadedThisRun += 1;
    } catch (err) {
      const msg = String(err.message || err);
      if (/quotaExceeded|uploadLimitExceeded|403|429/i.test(msg)) {
        console.warn(`\n⏸️  YouTube API daily quota limit reached while finishing metadata for ${rec.videoId}. Stopping safely.`);
        hitQuotaLimit = true;
        break;
      }
      throw err;
    }
  }

  for (const rel of pendingReleases) {
    if (hitQuotaLimit) break;
    const mp4 = path.join(EXPORT_DIR, `${rel.tourId}_1080p.mp4`);
    const thumb = path.join(EXPORT_DIR, `${rel.tourId}_thumb.jpg`);
    const srt = path.join(EXPORT_DIR, `${rel.tourId}.srt`);
    const prevEntry = receiptByTour.get(rel.tourId);

    console.log(
      `\n🚀 ${replaceV7 && prevEntry ? 'Replacing with v7' : 'Uploading'}: ${rel.tourId} (${rel.publishAt ? `Scheduled ${rel.publishAt}` : 'PUBLIC NOW'})...`
    );

    let uploaded;
    try {
      uploaded = await uploadVideoResumable(accessToken, rel, mp4);
    } catch (err) {
      const msg = String(err.message || err);
      if (/quotaExceeded|uploadLimitExceeded|403|429/i.test(msg)) {
        console.warn(`\n⏸️  YouTube API daily quota/upload limit reached after ${uploadedThisRun} swap(s). Stopping safely (old videos untouched).`);
        hitQuotaLimit = true;
        break;
      }
      throw err;
    }

    console.log(`   ✅ New v7 video: https://youtu.be/${uploaded.id}`);
    const baseEntry = {
      tourId: rel.tourId,
      videoId: uploaded.id,
      url: `https://youtu.be/${uploaded.id}`,
      studioUrl: `https://studio.youtube.com/video/${uploaded.id}/edit`,
      playlistId,
      playlistTitle: GALLERY_PLAYLIST_TITLE,
      privacy: rel.privacy,
      publishAt: rel.publishAt || 'LIVE NOW',
      title: rel.title,
      audioVersion: 'v7',
      metadataPending: true,
      ...(prevEntry?.videoId ? { replacedOldVideoId: prevEntry.videoId } : {}),
    };
    saveReceiptEntry(baseEntry);

    try {
      await setThumbnail(accessToken, uploaded.id, thumb);
      if (playlistId) {
        await addVideoToPlaylist(accessToken, playlistId, uploaded.id);
        console.log(`   ➕ Added to playlist: ${GALLERY_PLAYLIST_TITLE}`);
      }
      await tryUploadCaptions(accessToken, uploaded.id, srt);
      saveReceiptEntry({ ...baseEntry, metadataPending: false });
    } catch (err) {
      const msg = String(err.message || err);
      if (/quotaExceeded|uploadLimitExceeded|403|429/i.test(msg)) {
        console.warn(`\n⏸️  YouTube API quota hit during thumbnail/playlist for ${uploaded.id}; receipt saved with metadataPending: true for resume after 08:00 UK.`);
        hitQuotaLimit = true;
        uploadedThisRun += 1;
        break;
      }
      throw err;
    }

    // Only delete the old v4 video AFTER the new v7 upload + metadata succeeded!
    if (replaceV7 && prevEntry?.videoId && prevEntry.videoId !== uploaded.id) {
      await deleteVideo(accessToken, prevEntry.videoId);
    }

    uploadedThisRun += 1;
  }

  const v7Done = receipt.filter((r) => r.audioVersion === 'v7').length;
  console.log(`\n📊 YouTube v7 status: ${v7Done}/${GALLERY_RELEASES.length} complete (${uploadedThisRun} swapped this run).`);

  if (uploadedThisRun > 0 && !noLessonSync) {
    console.log('\n🔄 Auto-syncing updated Gallery videos into matching app lessons...');
    execSync('node scripts/sync_gallery_videos_to_lessons.cjs', { stdio: 'inherit', cwd: ROOT });
  } else if (uploadedThisRun > 0 && noLessonSync) {
    console.log('\n⏭️  Skipping sync_gallery_videos_to_lessons.cjs (--no-lesson-sync).');
  }

  if (hitQuotaLimit) {
    console.log(`⏭️  ${GALLERY_RELEASES.length - v7Done} video(s) remain — re-run --replace-v7 after YouTube daily quota reset (08:00 UK).`);
  } else {
    console.log(`\n🎉 All Gallery YouTube videos are now live on v7! Receipt saved to ${RECEIPT_PATH}`);
  }
}

main().catch((err) => {
  console.error('❌ Gallery YouTube upload error:', err.message || err);
  process.exit(1);
});
