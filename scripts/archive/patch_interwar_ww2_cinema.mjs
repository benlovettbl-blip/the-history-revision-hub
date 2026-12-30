#!/usr/bin/env node
/**
 * scripts/patch_interwar_ww2_cinema.mjs
 *
 * Upgrades `data/quick_story_cinema/interwar_ww2.json` (6 lessons, 60 beats)
 * to the HistoryStep Cinema v3 Spoken-Clarity & Rotating Cast A/B Standard:
 *   - KS3 targets: avgWps <= 13.5 (hard gate <= 14.5), maxSentWords <= 22 (hard gate <= 24),
 *     Reading Age <= 13.5 (hard gate <= 14.5)
 *   - Zero camera-only deictics (100% phone-in-pocket AND on-screen ready)
 *   - Zero spoken "Source A-F" labels or banned brand/school tokens
 *   - 100% KS3 names, dates, stats, and causal detail retained
 *   - Headline stats on graphics[] aligned verbatim with spoken beat text
 *   - Rotating Cast A (Part 1: lIdx 0..2) and Cast B (Part 2: lIdx 3..5)
 *   - Resolves all 3 --strict-visuals repeat violations & Eyes-First visual mismatches
 *     using commercially cleared & registered archival/cartographic assets
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HISTORYSTEP_REVISION_VOICES } from './studio_voice_registry.mjs';
import { expandBritishDatesForSpeech } from './spoken_date_normalizer.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SPEC_PATH = path.join(ROOT, 'data', 'quick_story_cinema', 'interwar_ww2.json');

const COVER_FIXES = {
  l1_collapse_of_democracy: {
    hookSub:
      'Press Play to trace Blackshirt columns marching toward Rome in October 1922 alongside Wall Street panic, Soviet terror, and Hitler’s 1933 takeover.',
  },
  l2_appeasement_road_to_war: {
    hookQuestion:
      'Why did Austrians queue under Hitler’s portrait in Vienna in 1938—and why did Neville Chamberlain still claim "Peace for our time" at Munich?',
    hookSub:
      'Press Play to step outside a Vienna doorway in March 1938 as two historians test the "Guilty Men" verdict against secret Cabinet files.',
    provenance:
      'Viennese residents queuing past Nazi guards and Adolf Hitler’s portrait poster during the March 1938 Anschluss (Bundesarchiv / CC BY-SA 3.0 de).',
  },
  l5_empire_commonwealth_victory: {
    hookSub:
      'Press Play to meet Fourteenth Army soldiers on the Burma front as two historians uncover forgotten Commonwealth armies, colonial injustice, and voices from four continents.',
    provenance:
      'Indian Army soldiers with a Bren light machine gun on the Burma front in 1944 (IWM SE 923 / Public Domain).',
  },
};

const GRAPHIC_REPAIRS = {
  l1_collapse_of_democracy: (graphics) => {
    const g0to4 = graphics.slice(0, 5);
    const strip = graphics.find((g) => g.type === 'strip3');
    const verdict = graphics.find((g) => g.type === 'verdict3');
    if (!strip || !verdict) throw new Error('Missing strip3/verdict3 in l1_collapse_of_democracy');
    const elitePair = {
      type: 'pair',
      badge: 'Elite Bargain & Decree',
      date: 'Jan–Mar 1933',
      top: {
        kicker: 'CONSERVATIVE GAMBLE',
        title: 'Hindenburg & Papen Back Hitler',
        sub: 'Old elites named him Chancellor and thought they could **control him**',
        tone: 'gold',
      },
      connector: '↓',
      bottom: {
        kicker: 'LEGAL DICTATORSHIP',
        title: 'Fire Decree & Enabling Act',
        sub: 'Civil rights suspended; **Hitler ruled Germany alone**',
        tone: 'red',
      },
    };
    return [...g0to4, elitePair, strip, verdict];
  },
  l4_global_turning_points: (graphics) => {
    const g0to4 = graphics.slice(0, 5);
    const verdict = graphics.find((g) => g.type === 'verdict3');
    if (!verdict) throw new Error('Missing verdict3 in l4_global_turning_points');
    const interlockStrip = {
      type: 'strip3',
      badge: 'Interlocking Theatres',
      date: '1941–1945',
      rows: [
        {
          kicker: 'EL ALAMEIN & ATLANTIC',
          title: 'Oil & Sea Lanes Secured',
          sub: 'Protected Suez and cleared **convoys for D-Day**',
          tone: 'blue',
        },
        {
          kicker: 'STALINGRAD & BAGRATION',
          title: 'Four in Five German Dead',
          sub: 'Soviet resistance stopped Hitler **shifting armies west**',
          tone: 'red',
        },
        {
          kicker: 'NORMANDY & BERLIN',
          title: 'Two-Front Vice Closed',
          sub: 'Allied and Soviet troops **met in May 1945**',
          tone: 'green',
        },
      ],
    };
    return [...g0to4, interlockStrip, verdict];
  },
  l5_empire_commonwealth_victory: (graphics) => {
    const g0to4 = graphics.slice(0, 5);
    const verdict = graphics.find((g) => g.type === 'verdict3');
    if (!verdict) throw new Error('Missing verdict3 in l5_empire_commonwealth_victory');
    const sigStrip = {
      type: 'strip3',
      badge: 'Historical Significance',
      date: '1939–1948',
      rows: [
        {
          kicker: 'REMARKABLE SCALE',
          title: 'Four Continents in Uniform',
          sub: '2.5M Indian, 600,000 African & **Dominion troops served**',
          tone: 'gold',
        },
        {
          kicker: 'REVEALING TRUTH',
          title: 'Colour Bars & Bengal Famine',
          sub: 'Pay gaps and food diversion **exposed imperial bias**',
          tone: 'red',
        },
        {
          kicker: 'RESULTING CHANGE',
          title: 'Victory Sped Up Freedom',
          sub: 'India independent in 1947; **anti-colonial calls grew**',
          tone: 'green',
        },
      ],
    };
    return [...g0to4, sigStrip, verdict];
  },
};

const GRAPHIC_IDX_BY_LESSON = {
  l1_collapse_of_democracy: [0, 1, 2, 3, 4, 5, 5, 6, 7, 7],
  l2_appeasement_road_to_war: [0, 0, 0, 1, 2, 3, 4, 5, 6, 6],
  l3_1940_survival_and_blitz: [0, 0, 0, 1, 1, 2, 3, 4, 5, 5],
  l4_global_turning_points: [0, 0, 1, 2, 3, 4, 4, 5, 6, 6],
  l5_empire_commonwealth_victory: [0, 0, 1, 2, 3, 4, 4, 5, 6, 6],
  l6_pacific_atomic_aftermath: [0, 0, 0, 1, 2, 3, 3, 4, 5, 5],
};

const BEAT_VISUAL_FIXES = {
  l1_collapse_of_democracy: {
    0: {
      caption: 'Benito Mussolini’s Blackshirt columns advancing along a dirt road toward Rome, October 1922.',
      scale: 1,
      originX: 48,
      originY: 60,
    },
    1: {
      caption: 'Close view of Blackshirt fighters marching beside an Italian flag and motor car, October 1922.',
      scale: 1.62,
      originX: 46,
      originY: 68,
    },
    2: {
      scale: 1.15,
      originX: 46,
      originY: 56,
    },
    3: {
      caption: 'Young Soviet women in white star-marked caps raising branches during a 1930s Moscow state parade.',
      sourceTag: 'MOSCOW PARADE · FIVE-YEAR PLANS',
      scale: 1.18,
      originX: 50,
      originY: 46,
    },
    4: {
      scale: 1.25,
      originX: 36,
      originY: 44,
    },
    5: {
      caption: 'Punch cartoon from February 1933 showing Hindenburg and Papen carrying Hitler on their shoulders.',
      sourceTag: 'ELITE BARGAIN · PUNCH 1933',
      sourceMeta: 'Sir Bernard Partridge cartoon, 8 Feb 1933',
      scale: 1.22,
      originX: 46,
      originY: 36,
    },
    6: {
      scale: 1.25,
      originX: 48,
      originY: 38,
    },
    7: {
      scale: 1.15,
      originX: 48,
      originY: 40,
    },
    8: {
      caption: 'Blackshirt columns advancing along the road toward Rome in October 1922.',
      scale: 1,
      originX: 48,
      originY: 60,
    },
    9: {
      caption: 'Blackshirts marching toward Rome, October 1922 — marking the collapse of Italian democracy.',
      scale: 1,
      originX: 48,
      originY: 60,
    },
  },
  l2_appeasement_road_to_war: {
    0: {
      caption: 'Viennese citizens queuing past Nazi guards and Adolf Hitler’s portrait poster during the March 1938 Anschluss.',
      scale: 1,
      originX: 50,
      originY: 46,
    },
    1: {
      caption: 'Viennese residents standing beside Nazi doorway guards and Hitler’s portrait poster, March 1938.',
      scale: 1.55,
      originX: 34,
      originY: 54,
    },
    2: {
      caption: 'Ethiopian soldiers firing rifles from a defensive trench during Italy’s 1935 invasion of Abyssinia.',
      sourceTag: 'ABYSSINIA DEFENCE · 1935',
      sourceMeta: 'League sanctions failed to stop Mussolini',
      scale: 1.16,
      originX: 42,
      originY: 50,
    },
    3: {
      scale: 1.18,
      originX: 50,
      originY: 50,
    },
    4: {
      image: '/images/interwar_ww2/l02_b3_munich_conference_1938.jpg',
      caption: 'Chamberlain, Daladier, Hitler, and Mussolini at the Munich Conference, September 1938.',
      sourceTag: 'MUNICH CONFERENCE · SEPT 1938',
      sourceMeta: 'Czechoslovakia barred from the room',
      scale: 1.16,
      originX: 48,
      originY: 42,
      midImage: '/images/interwar_ww2/l02_src_d_appeasement_cartoon_berryman_1938.jpg',
      midSourceTag: 'DIRECT TALKS · SEPT 1938',
      midSourceMeta: 'Chamberlain negotiates with Hitler',
      midCaption: 'Neville Chamberlain and Adolf Hitler seated across a table during September 1938 crisis talks.',
    },
    5: {
      image: '/images/interwar_ww2/l02_src_c_chamberlain_heston_1938.jpg',
      caption: 'Neville Chamberlain at Heston Aerodrome holding the Anglo-German declaration, 30 September 1938.',
      sourceTag: 'HESTON AERODROME · 30 SEPT 1938',
      sourceMeta: '“Peace for our time” before Prague fell',
      scale: 1.24,
      originX: 52,
      originY: 46,
    },
    6: {
      scale: 1.18,
      originX: 48,
      originY: 36,
      midCaption: 'German troops advancing across shattered ground beside Danzig harbour, September 1939.',
    },
    7: {
      image: '/images/interwar_ww2/l02_cinema_britain_declares_war_1939.jpg',
      caption: 'Neville Chamberlain seated with Winston Churchill and Britain’s War Cabinet in September 1939.',
      sourceTag: 'WAR CABINET · 3 SEPTEMBER 1939',
      sourceMeta: 'Chamberlain, Churchill & Cabinet ministers',
      scale: 1.15,
      originX: 50,
      originY: 44,
    },
    8: {
      caption: 'Viennese citizens queuing under Nazi watch during the March 1938 Anschluss.',
      scale: 1,
      originX: 50,
      originY: 46,
    },
    9: {
      caption: 'Vienna under the March 1938 Anschluss — last step before Munich and world war.',
      scale: 1,
      originX: 50,
      originY: 46,
    },
  },
  l3_1940_survival_and_blitz: {
    1: {
      scale: 1.58,
      originX: 58,
      originY: 62,
    },
    2: {
      scale: 1.16,
      originX: 52,
      originY: 48,
    },
    3: {
      scale: 1.18,
      originX: 46,
      originY: 46,
    },
    4: {
      scale: 1.18,
      originX: 50,
      originY: 48,
    },
    5: {
      caption: 'London County Council bomb-damage map marking hits in red around Temple Place and Victoria Embankment.',
      sourceTag: 'LCC BOMB MAP · LONDON',
      sourceMeta: 'Bomb damage plotted street by street',
      scale: 1.2,
      originX: 54,
      originY: 48,
      midSourceTag: 'MORRISON SHELTER · 1941',
      midSourceMeta: 'Indoor steel shelter for families',
      midCaption: 'Official Ministry drawing of an indoor steel Morrison table shelter inside a family bedroom, 1941.',
    },
    6: {
      image: '/images/interwar_ww2/l03_src_c_wvs_tea_shelter.jpg',
      caption: 'Women’s Voluntary Service volunteers serving tea to ARP wardens in London during the Blitz, 1940.',
      sourceTag: 'WVS CANTEEN & DIARIES · 1940',
      sourceMeta: 'Shared warmth alongside private strain',
      scale: 1.16,
      originX: 52,
      originY: 48,
      midImage: '/images/interwar_ww2/l03_src_a_staged_milkman_1940.jpg',
      midSourceTag: 'BLITZ REPAIR CREWS · 1940',
      midSourceMeta: 'Ministry coverage of London streets',
      midCaption: 'London ARP rescue and repair teams clearing timber rubble beside a London bus, 1940.',
    },
    7: {
      caption: 'WRNS codebreakers operating a Colossus cipher machine at Bletchley Park during the Second World War.',
      sourceTag: 'ULTRA SECRETS · BLETCHLEY PARK',
      sourceMeta: 'Alan Turing, Joan Clarke & Wrens',
      scale: 1.15,
      originX: 50,
      originY: 48,
    },
  },
  l4_global_turning_points: {
    1: {
      scale: 1.55,
      originX: 48,
      originY: 48,
    },
    2: {
      caption: 'British Eighth Army tanks advancing through clouds of desert dust at El Alamein, October 1942.',
      scale: 1.15,
      originX: 46,
      originY: 56,
    },
    3: {
      caption: 'Admiralty chart tracking Arctic Convoys JW.51B and RA.51 through the Barents Sea toward Murmansk, December 1942.',
      scale: 1.18,
      originX: 62,
      originY: 56,
    },
    4: {
      caption: 'Camouflaged Allied Merchant Aircraft Carrier guarding North Atlantic sea lanes against German U-boats.',
      scale: 1.18,
      originX: 50,
      originY: 50,
    },
    5: {
      scale: 1.2,
      originX: 42,
      originY: 58,
    },
    7: {
      image: '/images/interwar_ww2/maps/iww2_map_l4_global_turning_points_1941_1944.svg',
      caption: 'Theatre map linking North Atlantic convoys, El Alamein, Stalingrad, and the June 1944 Normandy landings.',
      sourceTag: 'INTERLOCKING FRONTS · 1941–1944',
      sourceMeta: 'HistoryStep Cartography · Natural Earth',
      scale: 1,
      driftScale: 1.06,
      originX: 50,
      originY: 50,
    },
  },
  l5_empire_commonwealth_victory: {
    0: {
      caption: 'Indian Army soldiers resting with rifles and a Bren gun during the 1944 Burma campaign.',
      scale: 1,
      originX: 50,
      originY: 45,
    },
    1: {
      caption: 'Indian Army volunteers in netted helmets serving with the Fourteenth Army, 1944.',
      scale: 1.52,
      originX: 46,
      originY: 42,
    },
    2: {
      scale: 1.15,
      originX: 46,
      originY: 54,
    },
    3: {
      caption: 'West African soldiers in slouch hats boarding an RAF Dakota transport aircraft in Burma, 1944.',
      scale: 1.15,
      originX: 46,
      originY: 50,
      midCaption: 'East African and Indian soldiers crossing the Chindwin River aboard landing craft, 1944.',
    },
    5: {
      scale: 1.15,
      originX: 50,
      originY: 46,
    },
    6: {
      caption: 'HMT Empire Windrush carrying Caribbean passengers and wartime veterans to Britain in June 1948.',
      scale: 1.14,
      originX: 50,
      originY: 50,
    },
    7: {
      image: '/images/interwar_ww2/maps/iww2_map_l5_empire_commonwealth_1939_1945.svg',
      caption: 'Global map tracking Caribbean, African, Indian, and Dominion forces across Second World War theatres.',
      sourceTag: 'GLOBAL COMMONWEALTH · 1939–1945',
      sourceMeta: 'HistoryStep Cartography · Natural Earth',
      scale: 1,
      driftScale: 1.06,
      originX: 50,
      originY: 50,
    },
    8: {
      caption: 'Indian Army soldiers of the Fourteenth Army resting on straw in Burma, 1944.',
      scale: 1,
      originX: 50,
      originY: 45,
    },
    9: {
      caption: 'Fourteenth Army soldiers on the Burma front, 1944.',
      scale: 1,
      originX: 50,
      originY: 45,
    },
  },
  l6_pacific_atomic_aftermath: {
    1: {
      scale: 1.5,
      originX: 50,
      originY: 42,
    },
    2: {
      caption: 'Japanese General Yamashita opposite British commander Arthur Percival at the Singapore surrender table, 15 February 1942.',
      scale: 1.15,
      originX: 46,
      originY: 44,
    },
    3: {
      scale: 1.15,
      originX: 48,
      originY: 44,
      midCaption: 'Harry Truman and Joseph Stalin speaking beside the balcony railing at Potsdam, July 1945.',
    },
    4: {
      scale: 1.12,
      originX: 50,
      originY: 40,
    },
    5: {
      scale: 1.15,
      originX: 48,
      originY: 48,
      midImage: '/images/interwar_ww2/museum_06_hiroshima_stopped_watch_1945.jpg',
      midSourceTag: 'HIROSHIMA ARTEFACT · 8:15 AM',
      midSourceMeta: 'Hiroshima Peace Memorial Museum · CC0',
      midCaption: 'Wristwatch recovered from Hiroshima ruins with hands frozen at 8:15 a.m., 6 August 1945.',
    },
    7: {
      image: '/images/interwar_ww2/maps/iww2_map_l6_pacific_atomic_1941_1945.svg',
      caption: 'Pacific theatre map from Pearl Harbor and Singapore to Midway, Okinawa, and Hiroshima (1941–1945).',
      sourceTag: 'PACIFIC TO COLD WAR · 1941–1949',
      sourceMeta: 'HistoryStep Cartography · Natural Earth',
      scale: 1,
      driftScale: 1.06,
      originX: 50,
      originY: 50,
    },
  },
};

const BEATS_BY_LESSON = {
  l1_collapse_of_democracy: [
    'Outside Rome, October 1922. Armed militia columns march up a dusty hill road beneath an Italian flag. Why did democracy fail across Europe after 1919?',
    'Italy broke first. <short pause> War debts and strikes split new parliaments. Thirty thousand Blackshirts smashed socialist halls until King Victor Emmanuel III feared civil war. He appointed Benito Mussolini, who banned rivals by 1925.',
    'Seven years later, New York’s Wall Street crashed in October 1929. American banks recalled loans overnight, shutting German factories. By 1932, six million Germans stood unemployed without work or hope.',
    'Further east, Joseph Stalin built total control inside the Soviet Union. <short pause> Youth parades hailed steel and coal Five-Year Plans. Yet millions starved on state farms while critics vanished into Siberian Gulag camps.',
    'In Germany, Nazi rallies paired drums and Hitler Youth parades with anger over Versailles. Stormtroopers battered unionists on city streets. Meanwhile, anxious middle-class voters feared a communist takeover.',
    'In February 1933, a Punch cartoon showed old German leaders carrying Hitler on their shoulders. <short pause> President Hindenburg and Franz von Papen made him Chancellor on 30 January. They thought they could control him.',
    'They misjudged Hitler completely. At Potsdam, he bowed politely in a dark coat beside Field Marshal Hindenburg. Weeks after February’s Reichstag fire ended free speech, deputies passed the March 1933 Enabling Act.',
    'Compare all three regimes side by side. Mussolini kept private firms under one-party rule, while Stalin seized every farm and factory. In Germany, elite deals and the Enabling Act created a Nazi police state.',
    'Weigh the full pattern from Rome to Berlin. Economic panic broke faith in squabbling cabinets. Yet democracy rarely died by votes alone when street terror met timid kings and scheming elites.',
    'By spring 1933, elected rule across central Europe lay in ruins. <short pause> Once dictators seized armies and presses, their next target lay across Europe’s borders.',
  ],
  l2_appeasement_road_to_war: [
    'Vienna, March 1938. Residents queue under swastika banners as Nazi guards watch German troops absorb Austria. Was appeasement a fatal mistake, or a gamble for time?',
    'Hitler took Austria without firing a shot. <short pause> Britain and France only protested on paper. Years of weak responses taught Hitler that democracies would not fight another world war.',
    'In 1935, Italy invaded Abyssinia, today’s Ethiopia. Britain and France kept vital oil flowing to Mussolini. Emperor Haile Selassie warned Geneva: it is us today, it will be you tomorrow.',
    'Two years later, German bombers flattened the Spanish town of Guernica in three hours. <short pause> Seeing ruined streets scared British voters. Leaders feared London would burn if war came early.',
    'At Munich in September 1938, Britain and France handed Germany the Czech Sudetenland without Czech leaders present. Critics called appeasers "Guilty Men". Yet secret files show Dominions refused war and RAF radar needed eleven months.',
    'Landing at Heston, Neville Chamberlain waved his pact and promised peace for our time. <short pause> Six months later, in March 1939, Hitler seized non-German Prague. Appeasement died overnight.',
    'In August 1939, bitter enemies stunned Europe. Hitler and Stalin signed the Nazi–Soviet Pact and secretly carved up Poland. On 1 September 1939, German tanks invaded Poland.',
    'On Sunday, 3 September 1939, Britain declared war. Prague’s fall, Stalin’s pact, and Poland’s invasion closed every exit. Historians still weigh lost Czech forts against eleven vital months to rearm.',
    'Trace the full road from Vienna to Warsaw. Each unchallenged move convinced Hitler that Britain and France lacked nerve. Only invading Poland crossed Britain’s final red line.',
    'Chamberlain sincerely sought peace, yet could never satisfy a dictator bent on conquest. <short pause> Now Western Europe braced for Germany’s fast armoured attack.',
  ],
  l3_1940_survival_and_blitz: [
    'London, October 1940. Hundreds sleep on Aldwych Underground platforms beneath damp tiles and posters. How did Britain survive 1940, and did the Blitz Spirit unite everyone?',
    'Families hung winter coats along tiled walls and lined suitcases beside blankets. <short pause> Tube shelters showed stubborn grit. Yet they also held crowding and fear rarely printed in newspapers.',
    'Months earlier, France fell in forty-six days before German tanks. Trapped at Dunkirk in May 1940, British destroyers and seven hundred small boats rescued 338,000 Allied troops.',
    'Hitler next planned Operation Sea Lion. <short pause> Coastal Chain Home radar warned Fighter Command early. Hurricanes, Spitfires, Polish 303 Squadron, and Commonwealth pilots met German bombers head-on.',
    'Inside map rooms, WAAF women moved enemy markers live across plotting tables. Meanwhile, Caribbean and Allied helpers joined skies and workshops until Hitler called off invasion.',
    'In September 1940, German raids hit cities, leaving red hits on London’s bomb maps. <short pause> Families used indoor steel cages or damp East End basements, while rich hotels kept deep concrete rooms.',
    'Official photos praised London repair crews and Women’s Voluntary Service tea vans. Yet Mass Observation diaries show raw fatigue, black-market anger, and real neighbourly kindness side by side.',
    'Blitz raids killed 43,000 British civilians by 1944. <short pause> Meanwhile, women ran guns and shell plants, while Alan Turing, Joan Clarke, and Wrens broke German Enigma codes at Bletchley Park.',
    'Weigh 1940 clearly. Britain survived through integrated radar defence, Allied pilots, Churchill’s resolve, and ordinary civilian grit—not spotless wartime slogans.',
    'Holding out through winter 1940 kept an Allied base alive in Western Europe. <short pause> In 1941, German and Japanese attacks pulled the Soviet Union and America into world war.',
  ],
  l4_global_turning_points: [
    'Stalingrad, winter 1942. Soviet soldiers climb shattered brick walls beside the frozen Volga. Why was the war won at Stalingrad, El Alamein, and Normandy together?',
    'In June 1941, Hitler invaded the Soviet Union, yet Soviet plants moved safely east of the Urals. <short pause> Months later, Pearl Harbor brought America into the war. Germany now faced giant allies.',
    'In October 1942, Eighth Army tanks broke Rommel’s force at El Alamein in Egypt. British, Indian, Australian, New Zealand, and South African troops saved Suez and Middle East oil.',
    'Through icy Arctic seas, Allied ships hauled four million tonnes of trucks and fuel to Murmansk. <short pause> At Stalingrad, Zhukov’s pincers trapped Germany’s Sixth Army. In February 1943, 91,000 survivors gave up.',
    'Without victory at sea in May 1943, D-Day could never have sailed. Long-range planes, escorts, and Bletchley Park codebreaks beat German U-boats. Britain became a huge staging base.',
    'On 6 June 1944, landing craft hit five Normandy beaches. <short pause> Around 156,000 British, Canadian, and American troops breached Hitler’s wall. Days later, Soviet Operation Bagration crushed 28 German divisions in the east.',
    'Trapped in a two-front vice, Nazi Germany cracked. By May 1945, Allied and Soviet soldiers met across ruined Berlin, ending twelve years of Nazi rule at staggering human cost.',
    'Each Allied theatre needed the rest. <short pause> Atlantic lanes and El Alamein made D-Day safe, while Stalingrad took four in five German combat deaths. No single battle won alone.',
    'No single country beat Germany by itself. Soviet lives, American factories, British codebreakers, and Commonwealth armies interlocked across deserts, oceans, and European shores.',
    'Europe stood free in May 1945. <short pause> Yet across Africa, Asia, and European skies, millions of colonised and Commonwealth troops had carried a huge share of victory.',
  ],
  l5_empire_commonwealth_victory: [
    'Burma front, 1944. Indian Army soldiers rest beside rifles and a Bren gun behind jungle lines. Why could Britain never have won without Empire and Commonwealth forces?',
    'Old myths claim Britain fought alone. <short pause> Yet 2.5 million Indian volunteers formed history’s largest volunteer army. They served beside 600,000 African troops, 10,000 Caribbean recruits, and Dominion armies.',
    'Even in 1941, Australian, New Zealand, South African, and Indian troops held Tobruk in North Africa. Alongside East and West African units, they freed Ethiopia with Emperor Haile Selassie’s forces.',
    'In Burma, troops from Nigeria, Ghana, Kenya, and Uganda hauled guns through jungle mud and crossed the Chindwin River. <short pause> With Indian forces, they broke Japan at Kohima and Imphal in 1944.',
    'Indian and African troops shared camp life, yet war exposed sharp injustice. African soldiers earned less than white peers. Worse, wartime shipping choices deepened the 1943 Bengal Famine, killing three million.',
    'Across Europe too, Empire troops were vital. <short pause> One million Canadians fought from Italy to Juno Beach. Trinidad’s Ulric Cross flew Pathfinders over Germany, while Lilian Bader broke RAF bars.',
    'Victory sped up the end of empire. India and Pakistan won freedom in 1947, while African veterans asked for self-rule. In June 1948, Empire Windrush brought Caribbean pioneers to Britain.',
    'Score this global story across three historical tests. <short pause> Its sheer scale shattered the island myth. Pay gaps and famine exposed imperial bias, while victory sparked post-war independence.',
    'Weigh every link across four continents. Without Canadian wheat, South African ports, Caribbean crews, and Indian and African armies, Germany and Japan could not have been beaten.',
    'Commonwealth forces helped save democracy in Europe and Asia. <short pause> Yet in the Pacific in August 1945, war closed with a shock that opened the nuclear age.',
  ],
  l6_pacific_atomic_aftermath: [
    'Pearl Harbor, 7 December 1941. Thick smoke climbs above burning American battleships across Oahu. Did the atomic bomb end the Second World War, or start the Cold War?',
    'American trade bans cut Japan’s fuel. <short pause> Seeking oil and rubber, Japan struck Hawaii, Malaya, and Burma at once. Four years of bitter island war began.',
    'On 15 February 1942, 80,000 Allied troops surrendered at Singapore in Britain’s worst Asian defeat. Months later at Midway, US carriers sank four Japanese warships and turned the sea war.',
    'Fierce battles like Okinawa in 1945 warned Allies of heavy invasion losses. <short pause> At Potsdam in July, Truman hinted at the Manhattan Project bomb to Stalin, whose spies already knew.',
    'On 6 August 1945, an American plane dropped an atomic bomb on Hiroshima. Three days later, a second bomb hit Nagasaki, hours after Soviet troops entered Manchuria.',
    'Over 200,000 people, mostly civilians, died in blast and radiation sickness. <short pause> Thirteen-year-old Setsuko Thurlow crawled from ruins in Hiroshima. Like other Hibakusha survivors, she spoke out for peace.',
    'On 15 August, Emperor Hirohito announced surrender, signed aboard USS Missouri on 2 September 1945. Planners claimed bombs spared a bloody invasion. Critics note Soviet entry already pushed Tokyo toward peace.',
    'Two global shifts followed fast. <short pause> Driven to match America, Stalin tested a Soviet atomic bomb in August 1949. Meanwhile, nations built the United Nations and Nuremberg war-crimes courts.',
    'August 1945 marked both an ending and a stark beginning. It closed six years of global war, yet opened a forty-five-year superpower nuclear standoff.',
    'Roughly sixty million people died between 1939 and 1945. <short pause> Remembering ordinary survivors beside strategy shows how Hiroshima ended total war and shaped the Cold War.',
  ],
};

function applyInterwarPhonetics(raw) {
  let t = String(raw || '');
  t = t.replace(/<short pause>/gi, ' @@SHORTPAUSE@@ ');

  // Roman numerals & titles first
  t = t
    .replace(/\bVictor Emmanuel III(['’]s)?\b/g, (_, s) => `Victor Emmanuel the Third${s || ''}`)
    .replace(/\bHaile Selassie I(['’]s)?\b/g, (_, s) => `Haile Selassie${s || ''}`);

  // British spoken ordinal dates (e.g., "6 June 1944" -> "the sixth of June 1944")
  t = expandBritishDatesForSpeech(t);

  // Spoken numbers & stats
  t = t
    .replace(/\b2\.5\s+million\b/gi, 'two point five million')
    .replace(/\b338,000\b/g, 'three hundred and thirty-eight thousand')
    .replace(/\b200,000\b/g, 'two hundred thousand')
    .replace(/\b156,000\b/g, 'one hundred and fifty-six thousand')
    .replace(/\b91,000\b/g, 'ninety-one thousand')
    .replace(/\b80,000\b/g, 'eighty thousand')
    .replace(/\b43,000\b/g, 'forty-three thousand')
    .replace(/\b30,000\b/g, 'thirty thousand')
    .replace(/\b600,000\b/g, 'six hundred thousand')
    .replace(/\b10,000\b/g, 'ten thousand')
    .replace(/\b303\s+Squadron\b/g, 'Three-oh-three Squadron')
    .replace(/\b28\b/g, 'twenty-eight');

  const pairs = [
    [/\bUS\b/g, 'U S'],
    [/\bRAF\b/g, 'R A F'],
    [/\bWAAF\b/g, 'W double-A F'],
    [/\bFranz von Papen\b/g, 'Frahnz fon Pah-pen'],
    [/\bUSS\s+Missouri\b/g, 'U S S Missouri'],
    [/\bWeimar\b/g, 'Vye-mar'],
    [/\bReichstag\b/g, 'Rykes-tahg'],
    [/\bGulag\b/g, 'Goo-lag'],
    [/\bAbyssinia\b/g, 'Ab-iss-in-ee-ah'],
    [/\bHaile Selassie(['’]s)?\b/g, (_, s) => `Hy-lee Seh-lah-see${s || ''}`],
    [/\bGuernica\b/g, 'Gair-nee-kah'],
    [/\bSudetenland\b/g, 'Soo-day-ten-land'],
    [/\bZhukov(['’]s)?\b/g, (_, s) => `Joo-kov${s || ''}`],
    [/\bMurmansk\b/g, 'Moor-mansk'],
    [/\bBagration\b/g, 'Bah-grah-tee-on'],
    [/\bEl Alamein\b/g, 'El Al-uh-mayn'],
    [/\bKohima\b/g, 'Koh-hee-mah'],
    [/\bImphal\b/g, 'Im-fahl'],
    [/\bOahu\b/g, 'Oh-ah-hoo'],
    [/\bHirohito\b/g, 'Hee-roh-hee-toh'],
    [/\bHibakusha\b/g, 'Hee-bah-koo-shah'],
    [/\bSetsuko Thurlow\b/g, 'Set-soo-koh Thur-loh'],
  ];

  for (const [re, rep] of pairs) {
    t = t.replace(re, rep);
  }

  t = t.replace(/\s*@@SHORTPAUSE@@\s*/g, ' <short pause> ').replace(/\s{2,}/g, ' ').trim();
  return t;
}

function countSyllables(word) {
  const w = String(word || '').toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return 0;
  if (w.length <= 3) return 1;
  const cleaned = w
    .replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '')
    .replace(/^y/, '');
  const m = cleaned.match(/[aeiouy]{1,2}/g);
  return Math.max(1, m ? m.length : 1);
}

function measureReadability(text) {
  const clean = String(text || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[—–]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const sentenceWords = (s) => (s.match(/[A-Za-z0-9][A-Za-z0-9'’-]*/g) || []);
  const sents = clean
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => sentenceWords(s).length >= 2);
  const words = clean.match(/[A-Za-z][A-Za-z'’-]*/g) || [];
  let syls = 0;
  for (const w of words) syls += countSyllables(w);
  const wps = words.length / Math.max(1, sents.length);
  const spw = syls / Math.max(1, words.length);
  const fkGrade = 0.39 * wps + 11.8 * spw - 15.59;
  const maxSentWords = sents.reduce((mx, s) => Math.max(mx, sentenceWords(s).length), 0);
  return {
    words: words.length,
    sents: sents.length,
    avgWps: Number(wps.toFixed(1)),
    maxSentWords,
    readingAge: Number((fkGrade + 5).toFixed(1)),
  };
}

function main() {
  const spec = JSON.parse(fs.readFileSync(SPEC_PATH, 'utf8'));
  if (!Array.isArray(spec.lessons) || spec.lessons.length !== 6) {
    throw new Error(`Expected 6 lessons in interwar_ww2.json, found ${spec.lessons?.length}`);
  }

  const badBeats = [];
  const deicticRe =
    /\b(zoom|move\s+in|move\s+close|look\s+closely|look\s+at|look\s+up|look\s+left|look\s+right|look\s+back|look\s+into|look\s+across|scan\s+these|pull\s+back|step\s+back|step\s+onto|step\s+into|inspect|notice|watch\s+these|shown\s+here|seen\s+here|captured\s+right\s+here|standing\s+here|here\s+on\s+the|this\s+photo|this\s+poster|this\s+postcard|this\s+placard|this\s+decree|this\s+card|this\s+street|this\s+smiling|these\s+rifles)\b/i;

  spec.lessons.forEach((lesson, lIdx) => {
    const lid = lesson.lessonId;
    const rewritten = BEATS_BY_LESSON[lid];
    if (!rewritten || rewritten.length !== lesson.beats.length) {
      throw new Error(`Beat mismatch for ${lid}: got ${rewritten?.length}, expected ${lesson.beats.length}`);
    }

    if (COVER_FIXES[lid] && lesson.cover) {
      lesson.cover = { ...lesson.cover, ...COVER_FIXES[lid] };
    }
    if (GRAPHIC_REPAIRS[lid] && Array.isArray(lesson.graphics)) {
      lesson.graphics = GRAPHIC_REPAIRS[lid](lesson.graphics);
    }

    // Cast A (rev_female_modern_gb + rev_male_northern_gb): Part 1 (lIdx 0..2)
    // Cast B (rev_female_scottish_gb + rev_male_modern_gb): Part 2 (lIdx 3..5)
    const useCastA = lIdx <= 2;
    const femaleKey = useCastA ? 'rev_female_modern_gb' : 'rev_female_scottish_gb';
    const maleKey = useCastA ? 'rev_male_northern_gb' : 'rev_male_modern_gb';

    const vFixes = BEAT_VISUAL_FIXES[lid] || {};
    const gMap = GRAPHIC_IDX_BY_LESSON[lid];

    lesson.beats = lesson.beats.map((b, bIdx) => {
      const isFemale = bIdx === 0 || bIdx % 2 === 1;
      const voiceKey = isFemale ? femaleKey : maleKey;
      const speaker = isFemale ? 'Presenter A' : 'Presenter B';
      const style = HISTORYSTEP_REVISION_VOICES[voiceKey].style;
      const text = rewritten[bIdx];
      const ttsText = applyInterwarPhonetics(text);

      if (deicticRe.test(text)) {
        badBeats.push(`${lid}/b${bIdx}: camera deictic -> "${text}"`);
      }
      if (/\bSource\s+[A-F]\b/i.test(text) || /\bSource\s+[A-F]\b/i.test(ttsText)) {
        badBeats.push(`${lid}/b${bIdx}: spoken Source X label`);
      }

      const nextBeat = {
        ...b,
        speaker,
        voiceKey,
        style,
        graphicIdx: gMap ? gMap[bIdx] : b.graphicIdx,
        pauseBeforeSec: bIdx === 0 ? 0.12 : 0.08,
        pauseAfterSec: bIdx === lesson.beats.length - 1 ? 1.5 : 0.16,
        text,
        ttsText,
      };

      const fx = vFixes[bIdx];
      if (fx) {
        if (fx.dropMid) {
          delete nextBeat.midImage;
          delete nextBeat.midSourceTag;
          delete nextBeat.midSourceMeta;
          delete nextBeat.midCaption;
        }
        if (fx.image !== undefined) nextBeat.image = fx.image;
        if (fx.caption !== undefined) nextBeat.caption = fx.caption;
        if (fx.sourceTag !== undefined) nextBeat.sourceTag = fx.sourceTag;
        if (fx.sourceMeta !== undefined) nextBeat.sourceMeta = fx.sourceMeta;
        if (fx.scale !== undefined) nextBeat.scale = fx.scale;
        if (fx.driftScale !== undefined) nextBeat.driftScale = fx.driftScale;
        if (fx.originX !== undefined) nextBeat.originX = fx.originX;
        if (fx.originY !== undefined) nextBeat.originY = fx.originY;
        if (fx.midImage !== undefined) nextBeat.midImage = fx.midImage;
        if (fx.midSourceTag !== undefined) nextBeat.midSourceTag = fx.midSourceTag;
        if (fx.midSourceMeta !== undefined) nextBeat.midSourceMeta = fx.midSourceMeta;
        if (fx.midCaption !== undefined) nextBeat.midCaption = fx.midCaption;
      }

      return nextBeat;
    });
  });

  if (badBeats.length) {
    throw new Error(`Deictic/label violations:\n  - ${badBeats.join('\n  - ')}`);
  }

  const allText = spec.lessons.flatMap((l) => l.beats.map((b) => b.text)).join(' ');
  const stats = measureReadability(allText);
  console.log('📊 Inter-War & WWII (6-Lesson KS3) Cinema Readability Stats:', stats);
  spec.lessons.forEach((l) => {
    const ls = measureReadability(l.beats.map((b) => b.text).join(' '));
    console.log(
      `  ${l.lessonId.padEnd(32)} | avgW/s: ${String(ls.avgWps).padEnd(4)} | maxSent: ${String(ls.maxSentWords).padEnd(2)} | RA: ${ls.readingAge}`,
    );
    if (ls.maxSentWords > 22) {
      badBeats.push(`${l.lessonId}: maxSentWords=${ls.maxSentWords} (>22 KS3 target)`);
    }
    if (ls.readingAge > 14.5) {
      badBeats.push(`${l.lessonId}: readingAge=${ls.readingAge} (>14.5 hard gate)`);
    }
  });

  if (badBeats.length) {
    throw new Error(`Readability violations:\n  - ${badBeats.join('\n  - ')}`);
  }
  if (stats.avgWps > 13.5 || stats.maxSentWords > 22 || stats.readingAge > 13.5) {
    throw new Error(
      `KS3 Readability target failed: avgWps=${stats.avgWps} (<=13.5), maxSent=${stats.maxSentWords} (<=22), RA=${stats.readingAge} (<=13.5)`,
    );
  }

  spec.version = 3;
  fs.writeFileSync(SPEC_PATH, JSON.stringify(spec, null, 2) + '\n', 'utf8');
  console.log('\n✅ Saved updated 60-beat Inter-War & WWII Cinema JSON (Cast A Part 1 l01-l03 & Cast B Part 2 l04-l06).');
}

main();
