#!/usr/bin/env node
/**
 * Synthesizes Studio British Cinema Voiceovers for ALL Remaining Escape Rooms & Showcases
 * in ONE parallel script (`public/audio/labs/escape_cinema/`):
 *  - Domesday 1086 (4 Opening + 3 Ending = 7 MP3s)
 *  - WW2 Home Front Escape (4 Opening + 3 VE Day Ending = 7 MP3s)
 *  - KS2 Must Farm, Vindolanda & Tutankhamun (2 Opening + 2 Ending each = 12 MP3s)
 *  - Weimar Crisis Desk & Quacks & Cures (2 Opening + 2 Ending each = 8 MP3s)
 *  - American West: The Frontier Chronicle (4 Opening + 4 Act Briefings + 4 Debriefs + 3 Finale = 15 MP3s)
 *  - TTS-ER-02 In-Stage Audio Guides: Must Farm (5), Vindolanda (5), Weimar Crisis Desk (5) = 15 MP3s
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { ensureHouseVoiceId, resolveGeminiApiKey } from './studio_voice_registry.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'public', 'audio', 'labs', 'escape_cinema');
const HASH_PATH = path.join(OUT_DIR, 'audio_hashes.json');

const CLIPS = [
  // === DOMESDAY 1086 (4 OPENING + 3 ENDING) ===
  {
    id: 'domesday_pro_1',
    voiceKey: 'male_historian',
    style: 'dramatic, resonant British historical film narrator with medieval gravitas',
    text: "Gloucester, Christmas ten eighty-five. Twenty years after Hastings, King William the First faces Viking invasion threats and needs silver fast. He orders royal commissioners to ride into every shire and value every manor in England.",
  },
  {
    id: 'domesday_pro_2',
    voiceKey: 'female_historian',
    style: 'solemn, vivid British documentary narrator quoting medieval eyewitness awe',
    text: "Not one ox, nor one cow, nor one pig escaped his notice. English villagers called the great survey Domesday—the Day of Judgement—because against the King's Latin parchment, there was no appeal.",
  },
  {
    id: 'domesday_pro_3',
    voiceKey: 'male_historian',
    style: 'atmospheric British narrator describing Norman power over Hampshire',
    text: "Along the Hampshire coast beside Portchester Castle, Saxon landowners like Godwin of Stubbington have been swept away and replaced by Norman lords, while peasant families plough the same muddy fields.",
  },
  {
    id: 'domesday_pro_4',
    voiceKey: 'domesday_villager_wulf',
    style: 'warm, urgent Hampshire peasant guide speaking directly to the time-traveller',
    text: "Quickly now! King William's clerks have sealed the Solent roads. Follow me through Fareham, Winchester, and Stubbington—crack all four historical locks, and earn the Great Wax Seal to jump home!",
  },
  {
    id: 'domesday_end_1',
    voiceKey: 'male_historian',
    style: 'grand, resonant British historical cinema narrator describing Salisbury and Winchester in 1086',
    text: "August, ten eighty-six. The parchment sheets are carried to Winchester's royal treasury. In less than nine months, William's scribes have recorded over thirteen thousand English settlements in crisp Latin.",
  },
  {
    id: 'domesday_end_2',
    voiceKey: 'female_historian',
    style: 'poignant, authoritative British historian explaining the human revolution behind Domesday',
    text: "Behind the numbers lay a total revolution at the top of society. Out of roughly a thousand chief landowners in Great Domesday, barely thirteen were English. Yet in Stubbington and Fareham, English villagers endured.",
  },
  {
    id: 'domesday_end_3',
    voiceKey: 'domesday_villager_wulf',
    style: 'warm, proud Hampshire villager bidding farewell across nine centuries',
    text: "The Great Wax Seal is yours! Nine hundred and forty years later, Stubbington and Fareham still stand by the Solent—and thanks to Folio forty-six verso, our names and ploughs were never forgotten.",
  },

  // === WW2 HOME FRONT ESCAPE (4 OPENING + 3 ENDING) ===
  {
    id: 'ww2_pro_1',
    voiceKey: 'male_historian',
    style: 'dramatic, warm 1939 British documentary cinema narrator',
    text: "First of September, nineteen thirty-nine. As war looms over Europe, Operation Pied Piper steams into action—carrying one and a half million children, mothers, and teachers out of Britain's target cities in just three days.",
  },
  {
    id: 'ww2_pro_2',
    voiceKey: 'ww1_british_woman',
    style: 'earnest, vivid young British wartime narrator describing the Blackout and Blitz',
    text: "Overnight, Britain goes dark. Thirty-eight million gas masks are issued, heavy blackout curtains seal every window, and families bolt curved steel Anderson shelters into their back gardens.",
  },
  {
    id: 'ww2_pro_3',
    voiceKey: 'female_historian',
    style: 'clear, engaging British museum narrator explaining U-boats and rationing',
    text: "Out in the Atlantic, German U-boats hunt merchant ships carrying Britain's food. To make sure rich and poor share scarce supplies fairly, every citizen registers with a local grocer and receives a weekly ration book.",
  },
  {
    id: 'ww2_pro_4',
    voiceKey: 'male_historian',
    style: 'hushed, exciting British intelligence narrator introducing Bletchley Park',
    text: "And at a secret country estate called Bletchley Park, thousands of young women and codebreakers race each morning to crack Nazi Germany's Enigma machine. Crack all four wartime locks to reach Victory in Europe Day!",
  },
  {
    id: 'ww2_end_1',
    voiceKey: 'male_historian',
    style: 'stirring, joyful British documentary narrator on 8 May 1945',
    text: "Eighth of May, nineteen forty-five: Victory in Europe Day! At three o'clock, Winston Churchill's voice rings out from loudspeakers across Whitehall, and church bells peal across Britain for the first time in years.",
  },
  {
    id: 'ww2_end_2',
    voiceKey: 'ww1_british_woman',
    style: 'warm, reflective British Home Front survivor looking back on street parties and post-war recovery',
    text: "Neighbours dragged trestle tables into bombed streets for bunting and jam sandwiches! Yet victory didn't make life easy overnight—war in Asia continued until August, and food rationing lasted right until July nineteen fifty-four.",
  },
  {
    id: 'ww2_end_3',
    voiceKey: 'female_historian',
    style: 'proud, inspiring British historian honouring Bletchley Park and Kindertransport lives',
    text: "Meanwhile, the women and men of Bletchley Park locked their secrets away for thirty silent years, shortening the war and saving countless lives. You have unlocked every chamber of the Home Front Escape!",
  },

  // === KS2 MUST FARM (2 OPENING + 2 ENDING) ===
  {
    id: 'mustfarm_pro_1',
    voiceKey: 'female_historian',
    style: 'atmospheric, wonder-filled British archaeologist setting the scene in 850 BC',
    text: "Cambridgeshire Fens, eight hundred and fifty B.C. High on sturdy oak stilts above a slow, reed-lined river stands a circle of brand-new Bronze Age wooden roundhouses.",
  },
  {
    id: 'mustfarm_pro_2',
    voiceKey: 'male_historian',
    style: 'dramatic, clear British storyteller introducing the sudden fire and time capsule',
    text: "Then, one day, sparks catch the dry reed thatch! Everyone escapes alive, yet their homes plunge straight into oxygen-free river silt—freezing Britain's greatest Bronze Age time capsule for three thousand years.",
  },
  {
    id: 'mustfarm_end_1',
    voiceKey: 'female_historian',
    style: 'warm, triumphant British archaeologist celebrating the Must Farm discovery',
    text: "Mission complete! Because wet Fenland mud locked out oxygen and rot, archaeologists uncovered Britain's oldest complete wooden wheel, bowls still holding Bronze Age porridge, and glass beads traded from across the sea.",
  },
  {
    id: 'mustfarm_end_2',
    voiceKey: 'male_historian',
    style: 'clear, inspiring British historian wrapping up the Bronze Age takeaway for KS2 pupils',
    text: "Must Farm proved that Bronze Age Britons weren't isolated mud-dwellers—they were skilled carpenters, weavers, and international traders connected all the way to Europe and the Mediterranean!",
  },

  // === KS2 VINDOLANDA (2 OPENING + 2 ENDING) ===
  {
    id: 'vindolanda_pro_1',
    voiceKey: 'male_historian',
    style: 'atmospheric, windswept British historian on the northern Roman frontier around AD 100',
    text: "Northern Britain, around A.D. one hundred—even before stone Hadrian's Wall was built! Along the misty Stanegate road stands Vindolanda Fort, guarded by auxiliary soldiers from right across the Roman Empire.",
  },
  {
    id: 'vindolanda_pro_2',
    voiceKey: 'female_historian',
    style: 'warm, intriguing British epigrapher introducing the buried wooden letters',
    text: "Beneath the wet clay ditches lie wafer-thin birch-wood postcards written in real Roman ink—from chilly soldiers begging for warm socks to the oldest surviving Latin handwriting by a woman in Britain!",
  },
  {
    id: 'vindolanda_end_1',
    voiceKey: 'female_historian',
    style: 'warm, celebratory British historian revealing the legacy of the Vindolanda tablets',
    text: "Frontier Postbag unlocked! For nearly nineteen hundred years, oxygen-free Northumberland mud preserved Claudia Severa's birthday invitation and hundreds of everyday voices that stone monuments never record.",
  },
  {
    id: 'vindolanda_end_2',
    voiceKey: 'male_historian',
    style: 'resonant, clear British historian summarizing multicultural Roman Britain',
    text: "Together with tombstones like Regina's and Barates's on Tyneside, Vindolanda proves that Roman Britain's northern frontier was a bustling, multicultural community stretching from Belgium to Syria and North Africa!",
  },

  // === KS2 TUTANKHAMUN KV62 (2 OPENING + 2 ENDING) ===
  {
    id: 'kv62_pro_1',
    voiceKey: 'male_historian',
    style: 'hushed, golden, cinematic British Egyptology narrator in November 1922',
    text: "The Valley of the Kings, Egypt—fourth of November, nineteen twenty-two. Beneath ancient workmen's huts and tonnes of limestone rubble, Egyptian excavators—remembered in later family oral history as guided by water-boy Hussein Abdel Rassoul—uncover a single smooth step cut into the white desert rock.",
  },
  {
    id: 'kv62_pro_2',
    voiceKey: 'female_historian',
    style: 'breathless, reverent British museum narrator holding a flickering candle at the sealed door',
    text: "Sixteen steps down stands a plastered doorway stamped with royal jackal seals! Although thieves broke in twice in antiquity, priests hastily repacked and resealed the tomb—leaving the inner burial chamber sealed. Step into the candlelight and discover why real archaeology means ten years of patient science.",
  },
  {
    id: 'kv62_end_1',
    voiceKey: 'male_historian',
    style: 'solemn, awe-inspired British narrator concluding the 10-year KV62 conservation story',
    text: "Tomb K-V-sixty-two conserved! It took Howard Carter, Egyptian foremen like Ahmed Gerigar, photographer Harry Burton, and chemists ten painstaking years to catalogue and preserve over five thousand fragile treasures.",
  },
  {
    id: 'kv62_end_2',
    voiceKey: 'female_historian',
    style: 'warm, authoritative British historian connecting Tutankhamun to Egyptian beliefs',
    text: "Inside four gilded shrines and three nested coffins lay Tutankhamun's ten-point-two-three kilogram solid gold mask—guiding the young pharaoh safely through the Duat into eternal life!",
  },

  // === WEIMAR CRISIS DESK (2 OPENING + 2 ENDING) ===
  {
    id: 'weimar_pro_1',
    voiceKey: 'male_historian',
    style: 'tense, cinematic British political documentary narrator in Berlin, November 1918',
    text: "Berlin, November nineteen eighteen. Out of war, starvation, and the Kaiser's abdication, Germany's new Weimar Republic is born—with proportional representation, votes for women, and emergency Article forty-eight.",
  },
  {
    id: 'weimar_pro_2',
    voiceKey: 'female_historian',
    style: 'urgent, dramatic British historian setting up the Chancellery desk simulation',
    text: "Attacked by Spartacists on the Left, Freikorps and Nazis on the Right, hyperinflation in nineteen twenty-three, and the Wall Street Crash of nineteen twenty-nine—step behind the Chancellor's desk and try to keep democracy alive.",
  },
  {
    id: 'weimar_end_1',
    voiceKey: 'male_historian',
    style: 'sombre, analytical British documentary narrator in January 1933',
    text: "Thirtieth of January, nineteen thirty-three. Weimar democracy did not fall to an armed putsch—it was hollowed out from within by six million unemployed, Article forty-eight decrees, and Von Papen's fatal backstairs deal with Hindenburg.",
  },
  {
    id: 'weimar_end_2',
    voiceKey: 'female_historian',
    style: 'clear, authoritative British GCSE historian summarizing the Weimar arc',
    text: "From Stresemann's Rentenmark and Dawes Plan recovery to Bruning's decrees and Hitler's chancellorship, you have traced every turning point of Weimar Germany!",
  },

  // === QUACKS & CURES MEDICINE (2 OPENING + 2 ENDING) ===
  {
    id: 'quacks_pro_1',
    voiceKey: 'female_historian',
    style: 'vivid, atmospheric British medical historian in 1348 plague-struck London',
    text: "London, thirteen forty-eight. As the Black Death sweeps through crowded medieval lanes, university physicians consult star charts and Galen's Four Humours—utterly blind to the microscopic bacteria killing half the city.",
  },
  {
    id: 'quacks_pro_2',
    voiceKey: 'male_historian',
    style: 'energetic, authoritative British narrator launching an 800-year medical journey',
    text: "Across eight hundred years—from Renaissance anatomy and Pasteur's eighteen sixty-one Germ Theory to Western Front triage and the nineteen forty-eight N.H.S.—take your place on call and witness how science transformed human survival!",
  },
  {
    id: 'quacks_end_1',
    voiceKey: 'female_historian',
    style: 'inspiring, resonant British historian reflecting on 800 years of medical progress',
    text: "Eight centuries on call complete! For five hundred years, continuity ruled because nobody knew germs caused disease. Once Pasteur, Koch, Nightingale, Lister, and Snow shattered old ideas, survival soared.",
  },
  {
    id: 'quacks_end_2',
    voiceKey: 'male_historian',
    style: 'authoritative British GCSE Paper 1 historian concluding with modern medicine',
    text: "In the twentieth century, government funding, wartime urgency, Florey and Chain's penicillin, Crick and Watson's D.N.A., and Bevan's N.H.S. turned medicine into a modern life-saving system!",
  },
  // === AMERICAN WEST • THE FRONTIER CHRONICLE (3 OPENING + 4 ACT BRIEFINGS + 4 DEBRIEFS + 3 FINALE = 14 MP3s) ===
  {
    id: 'aw_pro_1',
    voiceKey: 'aw_frontier_editor',
    style: 'vivid, weathered 1849 Missouri frontier newspaper editor narrating the outbreak of the California Gold Rush',
    text: "January eighteen forty-eight. A carpenter spots flakes of gold in a sawmill stream in California. Within a year, around ninety thousand people—the forty-niners—set off west. Most walk two thousand miles beside ox-drawn wagons across the Great Plains and snowy mountains.",
  },
  {
    id: 'aw_pro_2',
    voiceKey: 'aw_lakota_narrator',
    style: 'solemn, deeply dignified Northern Plains documentary narrator contrasting Manifest Destiny with Lakota life on the Plains',
    text: "Many white Americans believed it was their God-given Manifest Destiny to settle the whole continent. Yet the Great Plains were already home to the Lakota, Cheyenne, and other nations, whose lives depended on the buffalo and whose sacred Black Hills—Pahá Sápa—lay in the west.",
  },
  {
    id: 'aw_pro_3',
    voiceKey: 'aw_frontier_editor',
    style: 'urgent, welcoming 1849 Missouri newspaper editor briefing a young reporter on the riverbank',
    text: "You are a reporter for The Frontier Chronicle covering forty turbulent years from eighteen forty-nine to eighteen ninety. Crack four historical challenges using real photographs, maps, patents, and Lakota artwork—starting on the riverbank at Independence, Missouri.",
  },
  {
    id: 'aw_act_1',
    voiceKey: 'aw_frontier_editor',
    style: 'crisp, urgent 1849 trail-town editor warning about spring grass, wagon weight, and Donner Pass snow',
    text: "Act One. Independence, Missouri, April eighteen forty-nine. Pack your covered wagon carefully—overload it and the wooden axle snaps on the prairie. Pick the right departure month, settle the dilemma at Fort Laramie, and cross Donner Pass before early snow traps you like the Donner Party of eighteen forty-six.",
  },
  {
    id: 'aw_act_2',
    voiceKey: 'aw_homestead_woman',
    style: 'warm, practical 1869 Nebraska prairie homesteader welcoming a visitor to her dry claim',
    text: "Act Two. Nebraska, eighteen sixty-nine. The Homestead Act offered families free land on the Great Plains, yet farming here is brutal. Use your pocket glass on Homestead Certificate Number One and Glidden’s wire patent to spin open the brass safe—then build the three inventions that keep our prairie farm alive.",
  },
  {
    id: 'aw_act_3',
    voiceKey: 'aw_lakota_narrator',
    style: 'measured, grave Northern Plains documentary voice introducing the 1868 treaty breach and Greasy Grass',
    text: "Act Three. Pahá Sápa—the Black Hills, eighteen seventy-six. Eight years after promising these sacred hills to the Lakota for ever, gold brought thousands of miners onto treaty land. Stand four dominoes in true cause-and-effect order, then examine Red Horse’s eighteen eighty-one drawing to spot two eyewitness clues.",
  },
  {
    id: 'aw_act_4',
    voiceKey: 'aw_frontier_editor',
    style: 'focused, serious 1890 newspaper editor standing beside a rumbling printing press',
    text: "Act Four. The Frontier Chronicle Press Room, eighteen ninety. Four photographs sit on your desk, and the front page must go to print. Inspect each photograph closely with your pocket glass—zero hints beforehand—then slam the matching wooden stamp to record how the frontier closed.",
  },
  {
    id: 'aw_deb_1',
    voiceKey: 'aw_frontier_editor',
    style: 'relieved, authoritative 1849 frontier editor summing up the California trail crossing',
    text: "Sutter’s Mill reached! Migrants who left in late April or May with strong oxen and kept to the main trail usually survived; shortcuts led to disaster. And because wagons crossed Plains hunting grounds, the eighteen fifty-one Fort Laramie Treaty promised Plains nations annual payments for safe passage.",
  },
  {
    id: 'aw_deb_2',
    voiceKey: 'aw_homestead_woman',
    style: 'proud, warm 1874 Nebraska prairie homesteader celebrating a thriving green farm',
    text: "Look at that green wheat! Under the eighteen sixty-two Homestead Act we claimed one hundred and sixty acres, built warm sod walls from prairie turf, pumped deep water with a spinning wind pump, and kept roaming Texas longhorns off our crops with Glidden’s eighteen seventy-four barbed wire.",
  },
  {
    id: 'aw_deb_3',
    voiceKey: 'aw_lakota_narrator',
    style: 'calm, powerful Northern Plains documentary voice honouring Red Horse and the true history of Greasy Grass',
    text: "Both eyewitness clues verified. Gold in eighteen seventy-four shattered the eighteen sixty-eight Fort Laramie Treaty. When the Lakota refused to sell Pahá Sápa, warriors led by Sitting Bull and Crazy Horse defeated Custer’s Seventh Cavalry at the Greasy Grass in June eighteen seventy-six—an event Red Horse recorded with his own hand.",
  },
  {
    id: 'aw_deb_4',
    voiceKey: 'aw_frontier_editor',
    style: 'solemn, weighty 1890 newspaper editor rolling the final special edition off the press',
    text: "The eighteen ninety Special Edition is printed. The frontier did not close by chance: hunters and railways wiped out the buffalo, barbed wire and the Big Die-Up closed the open range, Carlisle School and the eighteen eighty-seven Dawes Act attacked Native culture, and the army used force at Wounded Knee.",
  },
  {
    id: 'aw_end_1',
    voiceKey: 'aw_homestead_woman',
    style: 'reflective, bittersweet 1890 American prairie narrator describing the closing of the census frontier line',
    text: "In eighteen ninety the United States Census announced that the frontier line had disappeared. Railways, barbed-wire farms, and towns now stretched right across the continent. For white settlers and the government, it looked like a story of triumph.",
  },
  {
    id: 'aw_end_2',
    voiceKey: 'aw_lakota_narrator',
    style: 'hushed, solemn, deeply respectful Northern Plains narrator recounting Wounded Knee on 29 December 1890',
    text: "On twenty-ninth December eighteen ninety at Wounded Knee Creek, Seventh Cavalry soldiers surrounded Spotted Elk’s band of Lakota in the snow. Around two hundred and fifty to three hundred men, women, and children were killed and buried in a mass grave—ending armed resistance on the Plains.",
  },
  {
    id: 'aw_end_3',
    voiceKey: 'aw_lakota_narrator',
    style: 'quietly resolute, moving Northern Plains documentary narrator closing the story with dignity',
    text: "For homesteaders, the West meant farms and hard-won new lives. For Plains nations, it meant lost buffalo, shrinking reservations, and a fight to protect their languages and identity. Even after the Supreme Court ruled in nineteen eighty that the Black Hills were taken illegally, the Lakota refused money: Pahá Sápa was never for sale.",
  },

  // === KS2 TUTANKHAMUN KV62 — PER-ROOM AUDIO GUIDES (6 MP3s) ===
  {
    id: 'kv62_room_1',
    voiceKey: 'male_historian',
    style: 'warm, evocative BBC Radio 4 British narrator evoking desert sun and discovery in November 1922',
    text: "Close your eyes for a second and feel the dry Egyptian heat. Above you tower the sun-baked limestone cliffs of the Valley of the Kings. Beneath your boots lie three thousand years of dumped rubble and old workmen's huts. Slide the heavy stone slabs clear to uncover the very first step leading down into the dark.",
  },
  {
    id: 'kv62_room_2',
    voiceKey: 'female_historian',
    style: 'hushed, suspenseful British museum narrator at the bottom of sixteen limestone steps',
    text: "Sixteen cold steps descend away from the blinding sunlight. At the bottom stands a plastered doorway, faint dust still clinging to the cracks. Stamped across it is the jackal seal of Anubis—guarding the secret that this tomb survived tomb robbers. Turn the broken fragments until the golden border and guardian seal lock back together.",
  },
  {
    id: 'kv62_room_3',
    voiceKey: 'male_historian',
    style: 'vivid, hushed British documentary narrator inside a breathless dark corridor in November 1922',
    text: "The air inside is still and warm, smelling faintly of ancient wood and resin. Hot oil lamps would scorch the fragile paint and gold leaf. Just like photographer Harry Burton in nineteen twenty-two, angle the five brass mirrors to bounce cool desert sunlight past the stacked chariots and straight onto the sealed Burial Door.",
  },
  {
    id: 'kv62_room_4',
    voiceKey: 'female_historian',
    style: 'calm, focused British archaeologist speaking inside Tomb 15 conservation workshop',
    text: "Step outside the dark tomb into the quiet workshop of Tomb Fifteen. Dry desert air kept wood, beads, and dried flowers alive for thirty-three centuries—one careless bump could turn them to dust. Pack every treasure into the padded Cairo crate with zero gaps, and make sure the delicate floral collar rests safely on the star cushion.",
  },
  {
    id: 'kv62_room_5',
    voiceKey: 'male_historian',
    style: 'awe-filled, measured British narrator standing beside towering gilded shrines',
    text: "You are standing inside the cramped Burial Chamber, brushed close against four towering shrines plated in shimmering gold. There is barely room to squeeze sideways. Ancient carpenters carved secret compass marks so every panel fitted back in exact order. Turn the coupled rings until all three north marks point straight up.",
  },
  {
    id: 'kv62_room_6',
    voiceKey: 'female_historian',
    style: 'reverent, breathless British Egyptology narrator gazing at the innermost gold coffin',
    text: "Silence falls across the tomb. Three nested coffins have opened to reveal the final mystery—a carved royal cartouche guarding the young pharaoh's name. Compare the three known Egyptian names on the stone beside you, match the repeating glyphs, and dial the three drums to unlatch the eleven-kilogram solid gold mask.",
  },

  // === QUACKS & CURES — PER-ROOM AUDIO GUIDES (6 MP3s) ===
  {
    id: 'quacks_room_1',
    voiceKey: 'male_historian',
    style: 'atmospheric, moody BBC Radio 4 British narrator walking through foggy 1348 London',
    text: "Listen to the wooden cartwheels rattling down a dark, narrow London lane in thirteen forty-eight. Church bells toll for the Black Death, and the air smells sharply of vinegar and burning rosemary. Before you sits an apothecary's ledger—but three impossible modern entries have been slipped inside. Strike out every forgery.",
  },
  {
    id: 'quacks_room_2',
    voiceKey: 'female_historian',
    style: 'sharp, intriguing British historian inside a Renaissance candlelight anatomy room',
    text: "Fast-forward two centuries to Padua in fifteen forty-three and London in sixteen twenty-eight. Inspect the anatomical pins on William Harvey's arm-vein plate and Andreas Vesalius's Fabrica. For fourteen hundred years, doctors copied Galen's mistakes from dissecting animals instead of people. Turn the three brass valves to restore true human circulation, then pull Test Blood Flow.",
  },
  {
    id: 'quacks_room_3',
    voiceKey: 'male_historian',
    style: 'tense, detective-noir British documentary narrator walking through Soho in September 1854',
    text: "September eighteen fifty-four. Over five hundred Soho residents lie dead in ten terrifying days. Almost every doctor blames foul miasma drifting through the fog. Doctor John Snow walks street by street with a pen and a map, marking every death as a black bar. Read the three eyewitness slips—and pull the handle of the guilty pump.",
  },
  {
    id: 'quacks_room_4',
    voiceKey: 'female_historian',
    style: 'curious, intimate British archive narrator inviting the listener to close their eyes and listen',
    text: "Between eighteen fifty-four and eighteen sixty-seven, three breakthroughs cracked centuries of medical stagnation wide open. Listen carefully to Voices A, B, and C—each speaks from a real ward or laboratory. Notice the clues in their words, tone, and smells, then match each pioneer to their discovery.",
  },
  {
    id: 'quacks_room_5',
    voiceKey: 'male_historian',
    style: 'sober, respectful, dignified British documentary narrator honouring WWI medical teams',
    text: "Nineteen seventeen, behind the mud and shell craters of the Western Front. Stretcher-bearers wade knee-deep carrying wounded soldiers down a carefully organised chain from front-line dugouts to surgical tents and base hospitals. Put the four medical stations in order, then match each wartime breakthrough to where it saved the most lives.",
  },
  {
    id: 'quacks_room_6',
    voiceKey: 'female_historian',
    style: 'warm, triumphant British documentary narrator bridging 1928 discovery to the 1948 NHS',
    text: "Twenty years change human survival forever. A forgotten Petri dish in nineteen twenty-eight, painstaking chemistry in Oxford, wartime factories crossing the Atlantic, and finally the bright doors of Park Hospital in July nineteen forty-eight. Study the three real exhibits and complete the archive statement to seal eight hundred years of history.",
  },

  // === QUACKS & CURES — ROOM 4 AUDIO WITNESS TESTIMONIES (3 MP3s) ===
  {
    id: 'quacks_voice_a',
    voiceKey: 'ww1_british_woman',
    style: 'calm, determined, brisk Victorian British lady nursing pioneer reporting from Scutari hospital in 1854',
    text: "The stench across these Scutari barrack wards is unbearable. Our mortality charts prove nearly ten times MORE soldiers are dying from fever and foul drains than from battle wounds. Once the Sanitary Commission flushed the drains and we scrubbed every bed sheet in hot water, opened the windows, and cooked fresh food, the death rate plunged.",
  },
  {
    id: 'quacks_voice_b',
    voiceKey: 'ww1_british_officer',
    style: 'measured, authoritative Victorian Scottish-British surgeon describing antiseptic operating rooms in Glasgow, 1865',
    text: "Gentlemen in Glasgow, before treating these compound fractures, soak every instrument, every dressing, and both hands in sharp-smelling carbolic acid to kill invisible germs. By eighteen seventy my Lancet figures showed amputation deaths dropping from forty-six percent to fifteen, followed by the eighteen seventy-one carbolic spray.",
  },
  {
    id: 'quacks_voice_c',
    voiceKey: 'male_historian',
    style: 'thoughtful, enthusiastic nineteenth-century European-calm laboratory scientist demonstrating swan-neck flasks',
    text: "Everyone insisted that rotting broth created tiny creatures out of thin air. Yet look at my glass swan-neck flask! I boiled the liquid clean, and dust from the room trapped inside the curved glass neck. As long as the neck stays unbroken, the broth stays crystal clear for months. Invisible microbes travel in from outside—they do not appear by magic.",
  },

  // === TTS-ER-02: MUST FARM PER-STAGE AUDIO GUIDES (5 MP3s) ===
  {
    id: 'mustfarm_stage_1',
    voiceKey: 'female_historian',
    style: 'warm, evocative BBC Radio 4 British archaeologist inviting young explorers into a Bronze Age stilt village',
    text: "Picture standing on oak stilts above a slow Cambridgeshire river, nearly three thousand years ago. Reeds rustle beneath your feet, hearth smoke curls through the thatch, and log boats wait below. Explore all four parts of the roundhouse first!",
  },
  {
    id: 'mustfarm_stage_2',
    voiceKey: 'female_historian',
    style: 'calm, suspenseful British archaeologist guiding pupils through Bronze Age fire and river-silt preservation',
    text: "Now imagine the night sparks caught the dry roofs. Everyone escaped safely, yet burning timbers splashed straight into cold, airless river silt. Think like an archaeologist: stack the trench layers from oldest at the bottom to today at the top.",
  },
  {
    id: 'mustfarm_stage_3',
    voiceKey: 'female_historian',
    style: 'warm, encouraging British museum archaeologist working carefully in a muddy excavation trench',
    text: "Step down into the muddy Cambridgeshire dig trench! Brush away the wet river silt across all six grid squares, inspect every find closely, and then test which objects survive only in airless mud versus ordinary dry soil.",
  },
  {
    id: 'mustfarm_stage_4',
    voiceKey: 'female_historian',
    style: 'vivid, curious British historian describing Bronze Age Channel boats and European trade',
    text: "Bronze Age Britain was never cut off from the world. Oak plank boats stitched with yew branches carried precious cargoes across the Channel. Read each scientific clue and sort what was made locally from long-distance trade.",
  },
  {
    id: 'mustfarm_stage_5',
    voiceKey: 'female_historian',
    style: 'proud, congratulatory British archaeologist wrapping up a KS2 fieldwork investigation',
    text: "Brilliant fieldwork! You have climbed inside a stilt home, stacked the river mud layers, dug the trench, and mapped prehistoric trade routes. Now review your evidence to complete your Chief Archaeologist’s Field Report!",
  },

  // === TTS-ER-02: VINDOLANDA PER-STAGE AUDIO GUIDES (5 MP3s) ===
  {
    id: 'vindolanda_stage_1',
    voiceKey: 'female_historian',
    style: 'atmospheric, windswept BBC Radio 4 British archaeologist standing at Vindolanda Fort around AD 100',
    text: "Wind sweeps across northern Britain around A.D. one hundred—even before stone Hadrian’s Wall stood here. Inside timber-and-turf Vindolanda Fort, soldiers baked bread, bathed outside the walls, and dropped scraps into wet clay ditches. Inspect every building!",
  },
  {
    id: 'vindolanda_stage_2',
    voiceKey: 'female_historian',
    style: 'hushed, delighted British epigrapher cradling a fragile 2,000-year-old wooden Roman letter',
    text: "Hold your breath—this wafer-thin sliver of birch wood is almost two thousand years old! Two different Roman writers inked this birthday invitation from Claudia Severa to Sulpicia Lepidina. Piece the four strips together and spot Claudia’s own handwriting.",
  },
  {
    id: 'vindolanda_stage_3',
    voiceKey: 'female_historian',
    style: 'brisk, vivid British historian describing winter rain on the northern Roman frontier',
    text: "Winter rain is lashing the northern frontier, and the fort quartermaster needs a supply parcel packed. Look carefully at all six items on the bench—four belong in an A.D. one hundred northern fort, while two are clever decoys!",
  },
  {
    id: 'vindolanda_stage_4',
    voiceKey: 'female_historian',
    style: 'warm, respectful British historian introducing diverse soldiers and families along Hadrian’s Wall',
    text: "Roman Britain’s northern wall was never guarded by soldiers from Rome alone. Auxiliary regiments and their families travelled here from across Europe, the Middle East, and North Africa. Read each frontier clue and match every person to their homeland.",
  },
  {
    id: 'vindolanda_stage_5',
    voiceKey: 'female_historian',
    style: 'proud, inspiring British museum guide closing the Vindolanda archive lab',
    text: "Outstanding detective work at Vindolanda! Wet, oxygen-free mud preserved everyday voices that stone monuments never record—from birthday greetings to families from three continents. Complete your final Frontier Dispatch to claim your certificate!",
  },

  // === TTS-ER-02: WEIMAR CRISIS DESK PER-FILE BRIEFINGS (5 MP3s) ===
  {
    id: 'weimar_file_1',
    voiceKey: 'male_historian',
    style: 'tense, crisp BBC Radio 4 political documentary narrator in Berlin, March 1920',
    text: "Berlin, March nineteen twenty. Armed Freikorps veterans march through the Brandenburg Gate while the regular army refuses to fire on fellow soldiers. President Ebert’s cabinet flees the capital. Inspect the photograph with your loupe, then decide how the Republic can paralyse the coup.",
  },
  {
    id: 'weimar_file_2',
    voiceKey: 'male_historian',
    style: 'grave, incisive British historical narrator describing the 1923 Ruhr crisis and hyperinflation',
    text: "Nineteen twenty-three: the year of crisis. French and Belgian troops occupy the industrial Ruhr, striking workers are paid with freshly printed banknotes, and savings evaporate overnight. Examine the archive photograph closely, then reconstruct the three-step sequence that rescued the currency.",
  },
  {
    id: 'weimar_file_3',
    voiceKey: 'male_historian',
    style: 'measured, analytical British documentary narrator reviewing the Munich Putsch courtroom file',
    text: "Munich, November nineteen twenty-three. Adolf Hitler’s beer-hall putsch collapses under Bavarian police fire in minutes—yet the courtroom trial hands him national headlines and a remarkably light sentence. Audit each claim on your desk as Verified History or Putsch Myth.",
  },
  {
    id: 'weimar_file_4',
    voiceKey: 'male_historian',
    style: 'poised, perceptive British historian contrasting 1924–29 Weimar culture with Stresemann’s volcano warning',
    text: "Nineteen twenty-four to twenty-nine: Berlin’s cabarets glitter and Stresemann wins international respect at Locarno and Geneva. Yet Stresemann himself warns that Germany is dancing on a volcano. Sort each policy card into Surface Recovery or Hidden Volcano Danger.",
  },
  {
    id: 'weimar_file_5',
    voiceKey: 'male_historian',
    style: 'sombre, commanding BBC Radio 4 narrator closing the Weimar Republic in winter 1932–33',
    text: "Winter, nineteen thirty-two to thirty-three. Six million Germans are out of work, democracy is paralysed by Article forty-eight decrees, and no party holds a Reichstag majority. Model the November nineteen thirty-two seats, inspect the intrigue, and stamp the fatal appointment.",
  },
];

function sha256(s) {
  return crypto.createHash('sha256').update(String(s), 'utf8').digest('hex');
}

function encodeWavToMp3(wavBuffer, outMp3Path) {
  const tmpWav = `${outMp3Path}.tmp.${process.pid}.${Math.random().toString(36).slice(2, 7)}.wav`;
  fs.mkdirSync(path.dirname(outMp3Path), { recursive: true });
  fs.writeFileSync(tmpWav, wavBuffer);
  execFileSync(
    'ffmpeg',
    ['-y', '-i', tmpWav, '-af', 'apad=pad_dur=0.22', '-codec:a', 'libmp3lame', '-ar', '24000', '-ac', '1', '-b:a', '48k', outMp3Path],
    { stdio: 'ignore' },
  );
  if (fs.existsSync(tmpWav)) fs.unlinkSync(tmpWav);
  return fs.statSync(outMp3Path).size;
}

async function synthesizeClip(apiKey, clip, voiceId) {
  for (let attempt = 1; attempt <= 6; attempt++) {
    const res = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts:generateContent',
      {
        method: 'POST',
        headers: {
          'x-goog-api-key': apiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [{ text: `${clip.text} <short pause>`, speech_metadata: { style: clip.style } }],
            },
          ],
          generationConfig: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: { prebuiltVoiceConfig: { voiceName: voiceId } },
            },
          },
        }),
      },
    );
    if (res.ok) {
      const json = await res.json();
      const b64 = json?.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!b64) throw new Error(`Missing audio inlineData for ${clip.id}`);
      const outMp3 = path.join(OUT_DIR, `${clip.id}.mp3`);
      const bytes = encodeWavToMp3(Buffer.from(b64, 'base64'), outMp3);
      console.log(`✅ [${clip.voiceKey}] ${clip.id}.mp3 (${(bytes / 1024).toFixed(1)} KB)`);
      return;
    }
    if (attempt === 6) {
      throw new Error(`TTS failed for ${clip.id} (${res.status}): ${(await res.text()).slice(0, 220)}`);
    }
    const waitMs = res.status === 429 ? 8500 * attempt : 1500 * attempt;
    await new Promise((r) => setTimeout(r, waitMs));
  }
}

async function runBatchClips(apiKey, jobs) {
  const inlineRequests = jobs.map(({ clip, voiceId }) => ({
    request: {
      contents: [
        {
          role: 'user',
          parts: [{ text: `${clip.text} <short pause>`, speech_metadata: { style: clip.style } }],
        },
      ],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: { prebuiltVoiceConfig: { voiceName: voiceId } },
        },
      },
    },
  }));
  const createRes = await fetch(
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts:batchGenerateContent',
    {
      method: 'POST',
      headers: {
        'x-goog-api-key': apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        batch: {
          display_name: `hrh-escape-cinema-${Date.now()}`,
          input_config: { requests: { requests: inlineRequests } },
        },
      }),
    },
  );
  if (!createRes.ok) {
    throw new Error(`Batch create failed (${createRes.status}): ${(await createRes.text()).slice(0, 240)}`);
  }
  const created = await createRes.json();
  const batchName = created.name;
  console.log(`📦 Submitted Batch ${batchName} (${jobs.length} clips · 50% Batch discount)...`);
  for (let poll = 1; poll <= 180; poll++) {
    await new Promise((r) => setTimeout(r, 5000));
    const pollRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/${batchName}`, {
      headers: { 'x-goog-api-key': apiKey },
    }).catch(() => null);
    if (!pollRes || !pollRes.ok) continue;
    const pollJson = await pollRes.json();
    const state = pollJson.metadata?.state || '';
    if (state === 'BATCH_STATE_SUCCEEDED') {
      const responses =
        pollJson.response?.inlinedResponses?.inlinedResponses ||
        pollJson.response?.inlinedResponses ||
        [];
      responses.forEach((entry, idx) => {
        const job = jobs[idx];
        if (!job) return;
        const b64 = entry?.response?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data)
          ?.inlineData?.data;
        if (!b64) throw new Error(`Missing batch audio inlineData for ${job.clip.id}`);
        const outMp3 = path.join(OUT_DIR, `${job.clip.id}.mp3`);
        const bytes = encodeWavToMp3(Buffer.from(b64, 'base64'), outMp3);
        console.log(`✅ [batch:${job.clip.voiceKey}] ${job.clip.id}.mp3 (${(bytes / 1024).toFixed(1)} KB)`);
      });
      return;
    }
    if (state === 'BATCH_STATE_FAILED' || state === 'BATCH_STATE_CANCELLED') {
      throw new Error(`Batch ${batchName} failed: ${JSON.stringify(pollJson.error || {})}`);
    }
  }
  throw new Error(`Timed out polling Batch ${batchName}`);
}

async function main() {
  const apiKey = resolveGeminiApiKey();
  if (!apiKey) throw new Error('Missing GEMINI_API_KEY');
  fs.mkdirSync(OUT_DIR, { recursive: true });

  let hashes = { clips: {} };
  if (fs.existsSync(HASH_PATH)) {
    try {
      hashes = JSON.parse(fs.readFileSync(HASH_PATH, 'utf8'));
    } catch (_) {}
  }

  const useBatch = process.argv.includes('--batch');
  const prefixArg = process.argv.find((a) => a.startsWith('--prefix='));
  const prefix = prefixArg ? prefixArg.slice('--prefix='.length) : '';
  const targetClips = prefix ? CLIPS.filter((c) => c.id.startsWith(prefix)) : CLIPS;

  const pending = [];
  for (const clip of targetClips) {
    const voiceId = await ensureHouseVoiceId(apiKey, clip.voiceKey);
    const digest = sha256(`${voiceId}|${clip.style}|${clip.text}`);
    const mp3Path = path.join(OUT_DIR, `${clip.id}.mp3`);
    if (hashes.clips?.[clip.id] === digest && fs.existsSync(mp3Path) && fs.statSync(mp3Path).size > 1500) {
      console.log(`✓ Cached ${clip.id}.mp3`);
    } else {
      pending.push({ clip, voiceId, digest });
    }
  }

  if (useBatch && pending.length > 0) {
    const BATCH_MAX = 40;
    for (let i = 0; i < pending.length; i += BATCH_MAX) {
      const chunk = pending.slice(i, i + BATCH_MAX);
      await runBatchClips(apiKey, chunk);
      for (const { clip, digest } of chunk) {
        hashes.clips[clip.id] = digest;
      }
      const tmpHash = `${HASH_PATH}.tmp.${process.pid}`;
      fs.writeFileSync(tmpHash, JSON.stringify(hashes, null, 2) + '\n', 'utf8');
      fs.renameSync(tmpHash, HASH_PATH);
    }
  } else {
    const CONCURRENCY = 2;
    for (let i = 0; i < pending.length; i += CONCURRENCY) {
      const chunk = pending.slice(i, i + CONCURRENCY);
      await Promise.all(
        chunk.map(async ({ clip, voiceId, digest }) => {
          await synthesizeClip(apiKey, clip, voiceId);
          hashes.clips[clip.id] = digest;
        }),
      );
      const tmpHash = `${HASH_PATH}.tmp.${process.pid}`;
      for (let wTry = 1; wTry <= 5; wTry += 1) {
        try {
          fs.writeFileSync(tmpHash, JSON.stringify(hashes, null, 2) + '\n', 'utf8');
          fs.renameSync(tmpHash, HASH_PATH);
          break;
        } catch (wErr) {
          if (wTry === 5) throw wErr;
          await new Promise((r) => setTimeout(r, 150 * wTry));
        }
      }
      if (i + CONCURRENCY < pending.length) {
        await new Promise((r) => setTimeout(r, 3200));
      }
    }
  }

  console.log(`🎉 All Escape Cinema Studio Voiceovers ready: ${CLIPS.length}/${CLIPS.length} MP3s!`);
}

main().catch((err) => {
  console.error('❌ Escape Cinema VO error:', err);
  process.exit(1);
});
