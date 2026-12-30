#!/usr/bin/env node
/**
 * scripts/patch_us_civil_rights_cinema.mjs
 *
 * Upgrades `data/quick_story_cinema/us_civil_rights.json` (7 lessons, 70 beats)
 * to the HistoryStep Cinema v3 Spoken-Clarity & Rotating Cast A/B Standard:
 *   - KS3 targets: avgWps <= 13.5 (hard gate <= 14.5), maxSentWords <= 22 (hard gate <= 24),
 *     Reading Age <= 13.5 (hard gate <= 14.5)
 *   - Zero camera-only deictics (100% phone-in-pocket AND on-screen ready)
 *   - Zero spoken "Source A-F" labels or banned brand/school tokens
 *   - 100% KS3 names, dates, stats, and causal/transatlantic detail retained
 *   - Upgrades truncated graphics[] kickers into varied pair/hero_bullets/clash/hero_actions/strip3/verdict3 cards
 *   - Aligns headline numeric stats on graphics[] verbatim with spoken beat text
 *   - Rotating Cast A (Part 1: lIdx 0..3) and Cast B (Part 2: lIdx 4..6)
 *   - Resolves all 22 --strict-visuals repeat violations with Eyes-First inspected,
 *     commercially cleared & registered archival assets (zero static headshots)
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HISTORYSTEP_REVISION_VOICES } from './studio_voice_registry.mjs';
import { expandBritishDatesForSpeech } from './spoken_date_normalizer.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SPEC_PATH = path.join(ROOT, 'data', 'quick_story_cinema', 'us_civil_rights.json');

const COVER_FIXES = {
  l1_jim_crow_brown_till: {
    hookSub:
      'Press Play to explore segregated Southern towns in 1954 as two historians trace Jim Crow fear, Brown v. Board, and Emmett Till’s murder in Mississippi.',
  },
  l2_montgomery_little_rock: {
    hookSub:
      'Press Play to explore Central High in Arkansas and Montgomery’s buses as two historians trace 52,000 flyers, 381-day carpools, and the 101st Airborne.',
  },
  l3_sit_ins_freedom_rides: {
    hookSub:
      'Press Play to follow four freshmen in Greensboro as two historians trace student sit-ins, Ella Baker’s SNCC, and the 1961 Freedom Rides.',
  },
  l4_birmingham_march_washington: {
    hookSub:
      'Press Play to explore Birmingham streets and Washington’s Mall as two historians trace the Children’s Crusade, 250,000 marchers, and the 1964 Act.',
  },
  l5_selma_voting_rights: {
    hookSub:
      'Press Play to follow Highway 80 out of Selma as two historians trace Freedom Summer, Fannie Lou Hamer’s testimony, Bloody Sunday, and the 1965 Act.',
  },
  l6_malcolm_x_black_power: {
    hookSub:
      'Press Play to explore Capitol Hill and northern city streets as two historians trace Malcolm X, Watts and Detroit, Black Power, and the Panthers.',
  },
  l7_global_protest_bristol_mexico: {
    hookSub:
      'Press Play to cross the Atlantic as two historians uncover Claudia Jones’s carnival, Bristol’s 1963 bus boycott, British Race Laws, and the 1968 Olympic podium.',
  },
};

const GRAPHICS_BY_LESSON = {
  l1_jim_crow_brown_till: [
    {
      type: 'pair',
      badge: 'Stage 1 · Jim Crow South',
      date: 'c. 1954',
      top: {
        kicker: 'SEVENTEEN SOUTHERN STATES',
        title: '“Separate But Equal” Myth',
        sub: 'Worn books, back seats, and **separate entrances** policed daily life',
        tone: 'blue',
      },
      connector: '↓',
      bottom: {
        kicker: 'NO BALLOTS, NO JURIES',
        title: 'White Officials Locked Out Votes',
        sub: 'Rigged literacy tests and **poll taxes** blocked Black citizens',
        tone: 'red',
      },
    },
    {
      type: 'hero_bullets',
      badge: 'Stage 2 · Brown v. Board',
      date: '1954–1955',
      kicker: 'SUPREME COURT DESEGREGATION',
      num: '9–0 VOTE',
      sub: 'Outlawed segregated public schools on **17 May 1954**',
      tone: 'gold',
      bullets: [
        'Thurgood Marshall argued for **Linda Brown** of Topeka',
        '1955 Brown II stalled with **“all deliberate speed”**',
      ],
    },
    {
      type: 'clash',
      badge: 'Stage 3 · White Backlash',
      date: '1954–1956',
      top: {
        kicker: 'SOUTHERN MANIFESTO (1956)',
        num: '101 SIGNERS',
        sub: 'Lawmakers vowed to resist **federal school rulings**',
        tone: 'red',
      },
      pill: 'PLUS',
      bottom: {
        kicker: 'GRASSROOTS INTIMIDATION',
        title: 'Councils & Klan Terror',
        sub: 'Sacked workers, stopped loans, and **bombed churches** while Eisenhower stayed silent',
        tone: 'blue',
      },
    },
    {
      type: 'hero_actions',
      badge: 'Stage 4 · Emmett Till',
      date: 'Aug–Sept 1955',
      kicker: 'MURDER & SUMNER ACQUITTAL',
      num: '67 MINUTES',
      sub: 'All-white jury freed **Roy Bryant and J. W. Milam**',
      tone: 'gold',
      actions: [
        {
          label: '1 · OPEN CASKET',
          title: 'Mamie Till-Mobley’s Witness',
          sub: '**50,000 mourners** and Jet magazine exposed the brutal truth',
          tone: 'blue',
        },
        {
          label: '2 · COURTROOM COURAGE',
          title: 'Mose Wright Named Killers',
          sub: 'Pointed directly at both men despite **grave danger**',
          tone: 'gold',
        },
      ],
    },
    {
      type: 'strip3',
      badge: 'Stage 5 · Why 1955 Ignited Protest',
      date: 'Late 1955',
      rows: [
        {
          kicker: 'UNENFORCED LAW',
          title: 'Brown Had No Teeth Alone',
          sub: 'Federal judges let **Southern governors stall** classrooms',
          tone: 'blue',
        },
        {
          kicker: 'LOCAL IMPUNITY',
          title: 'All-White Juries Freed Killers',
          sub: 'Courtrooms could not shield **Black children** in Mississippi',
          tone: 'red',
        },
        {
          kicker: 'MASS ANGER',
          title: 'Montgomery Acted Next',
          sub: 'Ten weeks after Till’s trial, **mass boycotts began**',
          tone: 'gold',
        },
      ],
    },
    {
      type: 'verdict3',
      variant: 'causation',
      badge: 'Enquiry 1 Verdict',
      date: '1954–1955',
      cards: [
        {
          kicker: 'COURT BREAKTHROUGH',
          title: 'Brown Smashed Plessy’s Lie',
          sub: 'Thurgood Marshall proved **separate schools were unequal**',
          stat: '17 MAY 1954',
          tone: 'gold',
        },
        {
          kicker: 'RESISTANCE HARDENED',
          title: 'Councils & Juries Defied Law',
          sub: 'Brown II delays and 101 lawmakers **shielded Jim Crow**',
          stat: '67 MINS',
          tone: 'red',
        },
        {
          kicker: 'TURNING POINT',
          title: 'Grief Forced Mass Action',
          sub: 'Emmett Till’s funeral spurred **Montgomery riders** into action',
          stat: '1955 SHIFT',
          tone: 'blue',
        },
      ],
    },
  ],
  l2_montgomery_little_rock: [
    {
      type: 'pair',
      badge: 'Stage 1 · Bus 2857 Stand',
      date: '1 Dec 1955',
      top: {
        kicker: 'MONTGOMERY, ALABAMA',
        title: 'Rosa Parks Kept Row 5 Seat',
        sub: 'Trained **NAACP branch secretary** refused to move back',
        tone: 'blue',
      },
      connector: '↓',
      bottom: {
        kicker: 'OVERNIGHT PLAN READY',
        title: 'Women’s Political Council',
        sub: 'Black women had prepared **citywide bus action** for months',
        tone: 'gold',
      },
    },
    {
      type: 'hero_bullets',
      badge: 'Stage 2 · 381-Day Boycott',
      date: 'Dec 1955–Dec 1956',
      kicker: 'CARPOOLS & BROWDER V. GAYLE',
      num: '52,000',
      sub: 'Jo Ann Robinson printed **52,000 flyers** overnight',
      tone: 'gold',
      bullets: [
        '**90% of Black riders** walked or used **300 church carpools**',
        '**381 days** of stamina ended with Browder v. Gayle',
      ],
    },
    {
      type: 'clash',
      badge: 'Stage 3 · Little Rock Crisis',
      date: 'Sept 1957',
      top: {
        kicker: 'CENTRAL HIGH SCHOOL',
        num: '9 STUDENTS',
        sub: 'Governor **Orval Faubus** deployed National Guard to block teens',
        tone: 'red',
      },
      pill: 'VERSUS',
      bottom: {
        kicker: '4 SEPTEMBER 1957',
        title: 'Elizabeth Eckford & Global TV',
        sub: 'Screaming white mobs handed **Soviet newspapers** an easy taunt',
        tone: 'blue',
      },
    },
    {
      type: 'hero_bullets',
      badge: 'Stage 4 · 101st Airborne',
      date: '24–25 Sept 1957',
      kicker: 'FEDERAL TROOPS INTERVENE',
      num: '1,000',
      sub: 'Eisenhower sent **1,000 paratroopers** to guard doors',
      tone: 'blue',
      bullets: [
        'Mobs beating **Black reporters** forced White House intervention',
        'Eisenhower federalised Arkansas’s Guard to uphold **court orders**',
      ],
    },
    {
      type: 'strip3',
      badge: 'Stage 5 · Two Levers of Pressure',
      date: '1957–1958',
      rows: [
        {
          kicker: 'ECONOMIC PRESSURE',
          title: 'Montgomery Hit Bus Fares',
          sub: 'Empty buses and carpools **backed federal court wins**',
          tone: 'gold',
        },
        {
          kicker: 'COLD WAR SHAME',
          title: 'Cameras Forced Eisenhower’s Hand',
          sub: 'Bayonets outside schools **shamed America worldwide**',
          tone: 'blue',
        },
        {
          kicker: 'LOCAL BACKLASH',
          title: 'Ernest Green & Lost Year',
          sub: 'Graduated in May 1958 before Faubus **shut every city school**',
          tone: 'red',
        },
      ],
    },
    {
      type: 'verdict3',
      variant: 'causation',
      badge: 'Enquiry 2 Verdict',
      date: '1955–1957',
      cards: [
        {
          kicker: 'ORGANISED STAMINA',
          title: 'Women & Drivers Sustained Protest',
          sub: '52,000 flyers and **300 carpool cars** outlasted arrests',
          stat: '381 DAYS',
          tone: 'gold',
        },
        {
          kicker: 'TELEVISED CRISIS',
          title: 'Little Rock Forced Troops South',
          sub: '1,000 paratroopers protected **the nine students** at school',
          stat: 'SEPT 1957',
          tone: 'blue',
        },
        {
          kicker: 'HISTORICAL RULE',
          title: 'Crisis Moved Hesitant Presidents',
          sub: 'Economic pain and **world cameras** forced Washington to act',
          stat: '2 LEVERS',
          tone: 'red',
        },
      ],
    },
  ],
  l3_sit_ins_freedom_rides: [
    {
      type: 'pair',
      badge: 'Stage 1 · Youth Sit-Ins',
      date: 'Feb–May 1960',
      top: {
        kicker: '1 FEBRUARY 1960 · GREENSBORO',
        title: 'Four Freshmen Sat at Woolworth’s',
        sub: '**50,000 students** spread sit-ins across **55 Southern cities**',
        tone: 'blue',
      },
      connector: '↓',
      bottom: {
        kicker: 'NASHVILLE VICTORY · MAY 1960',
        title: 'Diane Nash’s Strict Discipline',
        sub: 'Polite study and boycotts **opened downtown lunch counters**',
        tone: 'gold',
      },
    },
    {
      type: 'hero_bullets',
      badge: 'Stage 2 · Founding SNCC',
      date: 'Easter 1960',
      kicker: 'SHAW UNIVERSITY, RALEIGH',
      num: '200 LEADERS',
      sub: 'Ella Baker guided students to form **independent SNCC**',
      tone: 'gold',
      bullets: [
        'Refused to let **older pastors** control student tactics',
        'Built grassroots **group-centred democracy** across the South',
      ],
    },
    {
      type: 'clash',
      badge: 'Stage 3 · Freedom Rides',
      date: 'May 1961',
      top: {
        kicker: 'CORE INTERRACIAL BUSES',
        num: '13 RIDERS',
        sub: '**James Farmer** tested ignored Supreme Court depot rulings',
        tone: 'blue',
      },
      pill: 'VERSUS',
      bottom: {
        kicker: '14 MAY 1961 · ALABAMA',
        title: 'Anniston KKK Firebomb',
        sub: 'Klansmen burned the bus; **Birmingham police let mobs beat riders**',
        tone: 'red',
      },
    },
    {
      type: 'hero_bullets',
      badge: 'Stage 4 · Jail, No Bail',
      date: 'Summer 1961',
      kicker: 'DIANE NASH & PARCHMAN FARM',
      num: '300 JAILED',
      sub: 'Fresh **SNCC riders** filled Mississippi cells rather than pay bail',
      tone: 'red',
      bullets: [
        'Refused to let **mob terror** halt non-violent direct action',
        'Vienna summit fears pushed **Kennedy to send federal marshals**',
      ],
    },
    {
      type: 'strip3',
      badge: 'Stage 5 · ICC Terminal Ban',
      date: '1 Nov 1961',
      rows: [
        {
          kicker: 'NON-VIOLENT CONTRAST',
          title: 'Discipline Exposed Mob Hate',
          sub: 'Press photos before **Vienna talks** forced federal attention',
          tone: 'blue',
        },
        {
          kicker: 'FEDERAL ENFORCEMENT',
          title: 'Robert Kennedy Pressed the ICC',
          sub: 'Interstate Commerce Commission issued **binding terminal rules**',
          tone: 'gold',
        },
        {
          kicker: '1 NOVEMBER 1961',
          title: 'Depot Signs Came Down',
          sub: 'Every interstate bus and train **station dropped colour bars**',
          tone: 'green',
        },
      ],
    },
    {
      type: 'verdict3',
      variant: 'causation',
      badge: 'Enquiry 3 Verdict',
      date: '1960–1961',
      cards: [
        {
          kicker: 'PACE TRANSFORMED',
          title: 'Students Outpaced Slow Courts',
          sub: 'Sit-ins across **55 cities** broke gradual legal timetables',
          stat: '55 CITIES',
          tone: 'gold',
        },
        {
          kicker: 'YOUTH INDEPENDENCE',
          title: 'SNCC Refused to Back Down',
          sub: 'Ella Baker and Diane Nash kept **300 jailed riders** moving',
          stat: '300 JAILED',
          tone: 'red',
        },
        {
          kicker: 'FEDERAL OUTCOME',
          title: 'ICC Enforced Terminal Equality',
          sub: 'Direct action forced Washington to act **without new laws**',
          stat: '1 NOV 1961',
          tone: 'blue',
        },
      ],
    },
  ],
  l4_birmingham_march_washington: [
    {
      type: 'pair',
      badge: 'Stage 1 · Project C & Jail Letter',
      date: 'Apr 1963',
      top: {
        kicker: '“BOMBINGHAM” · 18 BLASTS',
        title: 'Shuttlesworth & King Target Connor',
        sub: 'Targeted **Bull Connor’s** brutal policing to force federal eyes',
        tone: 'blue',
      },
      connector: '↓',
      bottom: {
        kicker: '16 APRIL 1963',
        title: 'Letter From Birmingham Jail',
        sub: 'King answered white clergy: **“Wait” has almost always meant “Never”**',
        tone: 'gold',
      },
    },
    {
      type: 'hero_bullets',
      badge: 'Stage 2 · Children’s Crusade',
      date: '2–10 May 1963',
      kicker: 'SCHOOLCHILDREN FACE DOGS & HOSES',
      num: '1,000',
      sub: 'James Bevel trained **over 1,000 pupils** to march',
      tone: 'gold',
      bullets: [
        'Police dogs and fire hoses **shocked millions** on front pages',
        'City businesses agreed to **mix lunch counters on 10 May**',
      ],
    },
    {
      type: 'clash',
      badge: 'Stage 3 · Moral Crisis',
      date: '11–12 June 1963',
      top: {
        kicker: 'PRESIDENT KENNEDY ON LIVE TV',
        num: '11 JUNE 1963',
        sub: 'Called civil rights a **moral issue** after Wallace doorway stand',
        tone: 'blue',
      },
      pill: 'SAME NIGHT',
      bottom: {
        kicker: 'JACKSON, MISSISSIPPI',
        title: 'Medgar Evers Assassinated',
        sub: 'NAACP leader shot in his driveway hours after **JFK’s broadcast**',
        tone: 'red',
      },
    },
    {
      type: 'hero_actions',
      badge: 'Stage 4 · March on Washington',
      date: '28 Aug 1963',
      kicker: 'FOR JOBS AND FREEDOM',
      num: '250,000',
      sub: 'Filled the National Mall before **Lincoln’s Memorial**',
      tone: 'gold',
      actions: [
        {
          label: '1 · UNIFIED COALITION',
          title: 'Randolph, Rustin & Lewis',
          sub: 'Six groups united; **John Lewis** urged stronger voter safeguards',
          tone: 'blue',
        },
        {
          label: '2 · ICONIC SPEECH',
          title: '“I Have a Dream”',
          sub: 'Mahalia Jackson spurred Dr King to **inspire millions**',
          tone: 'gold',
        },
      ],
    },
    {
      type: 'strip3',
      badge: 'Stage 5 · Grief Into the 1964 Act',
      date: 'Sept 1963–July 1964',
      rows: [
        {
          kicker: '15 SEPTEMBER 1963',
          title: '16th Street Church Bombing',
          sub: 'KKK blast murdered **four young Black girls** in Birmingham',
          tone: 'red',
        },
        {
          kicker: '22 NOVEMBER 1963',
          title: 'JFK Shot in Dallas',
          sub: 'President **Lyndon Johnson** pushed Kennedy’s bill forward',
          tone: 'gold',
        },
        {
          kicker: '2 JULY 1964',
          title: "Civil Rights Act Signed",
          sub: 'Broke 83-day Senate block; banned **public and job bias**',
          tone: 'blue',
        },
      ],
    },
    {
      type: 'verdict3',
      variant: 'causation',
      badge: 'Enquiry 4 Verdict',
      date: '1963–1964',
      cards: [
        {
          kicker: 'TELEVISION SHOCK',
          title: 'Children Exposed Police Violence',
          sub: 'Birmingham images turned **public outrage into action**',
          stat: 'MAY 1963',
          tone: 'red',
        },
        {
          kicker: 'MASS UNITY',
          title: '250,000 Backed Federal Law',
          sub: 'Washington march and grief **pushed Congress to vote**',
          stat: '250,000',
          tone: 'gold',
        },
        {
          kicker: 'LANDMARK LAW',
          title: '1964 Civil Rights Act',
          sub: 'Ended public Jim Crow, yet **voting locks stayed intact**',
          stat: '2 JULY 1964',
          tone: 'blue',
        },
      ],
    },
  ],
  l5_selma_voting_rights: [
    {
      type: 'pair',
      badge: 'Stage 1 · Mississippi Lockout',
      date: 'Summer 1964',
      top: {
        kicker: 'AFTER JULY 1964',
        title: '6.7% Black Turnout in Mississippi',
        sub: 'White clerks used **impossible literacy tests** to block ballots',
        tone: 'blue',
      },
      connector: '↓',
      bottom: {
        kicker: 'WHY BALLOTS MATTERED',
        title: 'Votes Threatened Local Power',
        sub: 'Ballots could remove **all-white sheriffs, judges, and juries**',
        tone: 'red',
      },
    },
    {
      type: 'hero_bullets',
      badge: 'Stage 2 · Freedom Summer',
      date: 'June–Aug 1964',
      kicker: 'BOB MOSES & FANNIE LOU HAMER',
      num: '1,000',
      sub: '**1,000 volunteers** ran Freedom Schools and voter drives',
      tone: 'gold',
      bullets: [
        'Klan police killed **Chaney, Goodman, and Schwerner**',
        '**Fannie Lou Hamer** told national TV of brutal jail beatings',
      ],
    },
    {
      type: 'clash',
      badge: 'Stage 3 · Bloody Sunday',
      date: '7 Mar 1965',
      top: {
        kicker: 'SELMA · 2% REGISTERED',
        num: '600 MARCHERS',
        sub: '**John Lewis** led walkers onto Edmund Pettus Bridge',
        tone: 'blue',
      },
      pill: 'VERSUS',
      bottom: {
        kicker: 'SUNDAY NIGHT TV SHOCK',
        title: 'Troopers Charged With Clubs & Gas',
        sub: 'State troopers’ attack broke **into living rooms nationwide**',
        tone: 'red',
      },
    },
    {
      type: 'hero_actions',
      badge: 'Stage 4 · Selma to Montgomery',
      date: '15–25 Mar 1965',
      kicker: 'HIGHWAY 80 MARCH',
      num: '25,000',
      sub: 'Marched **fifty-four miles** under federal protection',
      tone: 'gold',
      actions: [
        {
          label: '1 · NATIONAL RESPONSE',
          title: 'Clergy Flooded Selma',
          sub: 'Joined protests despite murders of **James Reeb and Viola Liuzzo**',
          tone: 'blue',
        },
        {
          label: '2 · 15 MARCH SPEECH',
          title: '“We Shall Overcome”',
          sub: 'LBJ urged Congress to pass a **strong Voting Rights Act**',
          tone: 'gold',
        },
      ],
    },
    {
      type: 'strip3',
      badge: 'Stage 5 · Voting Rights Impact',
      date: '1965–1966',
      rows: [
        {
          kicker: '6 AUGUST 1965',
          title: 'Voting Rights Act Signed',
          sub: 'Outlawed **literacy tests nationwide** overnight',
          tone: 'blue',
        },
        {
          kicker: 'FEDERAL EXAMINERS',
          title: '250,000 New Black Voters',
          sub: 'Federal staff registered citizens **within months**',
          tone: 'green',
        },
        {
          kicker: 'JANUARY 1966',
          title: 'Alice Irby’s Poll Tax Receipt',
          sub: 'Supreme Court ended **state poll taxes** later that year',
          tone: 'gold',
        },
      ],
    },
    {
      type: 'verdict3',
      variant: 'causation',
      badge: 'Enquiry 5 Verdict',
      date: '1964–1966',
      cards: [
        {
          kicker: 'WHY HARDER?',
          title: 'Ballots Threatened White Rule',
          sub: 'Black voters could unseat **racist sheriffs and county boards**',
          stat: '6.7% IN 1964',
          tone: 'red',
        },
        {
          kicker: 'HOW SELMA WON',
          title: 'Live TV Moved Washington',
          sub: 'Freedom Summer and Pettus Bridge **drove LBJ’s law**',
          stat: '7 MAR 1965',
          tone: 'gold',
        },
        {
          kicker: 'UNRESOLVED LIMIT',
          title: 'Votes Could Not Cure Poverty',
          sub: 'Five days later, **Watts erupted** in northern-style slums',
          stat: '6 AUG 1965',
          tone: 'blue',
        },
      ],
    },
  ],
  l6_malcolm_x_black_power: [
    {
      type: 'pair',
      badge: 'Stage 1 · Malcolm X',
      date: '1964–Feb 1965',
      top: {
        kicker: 'MUHAMMAD SPEAKS · SELF-DEFENCE',
        title: 'Malcolm X Challenged Non-Violence',
        sub: 'Urged **Black pride** and defence by any means necessary',
        tone: 'blue',
      },
      connector: '↓',
      bottom: {
        kicker: 'BALLOT OR THE BULLET · MECCA',
        title: 'Widened Vision Before Murder',
        sub: 'Backed Black businesses; **shot dead in February 1965**',
        tone: 'red',
      },
    },
    {
      type: 'hero_bullets',
      badge: 'Stage 2 · Northern Riots',
      date: '1965–1967',
      kicker: 'DE FACTO SEGREGATION',
      num: '150+ CITIES',
      sub: 'Urban unrest hit **Watts, Newark, and Detroit**',
      tone: 'red',
      bullets: [
        'Banks denied mortgages; **rough policing** hit poor districts',
        'Kerner Report warned of **two unequal societies**',
      ],
    },
    {
      type: 'clash',
      badge: 'Stage 3 · Black Power',
      date: 'June 1966',
      top: {
        kicker: '6 JUNE 1966 · HIGHWAY 51',
        num: 'MEREDITH SHOT',
        sub: 'Sniper wounded **James Meredith** on his solo voter walk',
        tone: 'red',
      },
      pill: 'SPARKED',
      bottom: {
        kicker: 'GREENWOOD, MISSISSIPPI',
        title: 'Stokely Carmichael: “Black Power!”',
        sub: 'SNCC chief demanded **Black control**, splitting radicals from King',
        tone: 'gold',
      },
    },
    {
      type: 'hero_actions',
      badge: 'Stage 4 · Black Panthers',
      date: '1966–1969',
      kicker: 'NEWTON & SEALE IN OAKLAND',
      num: '10-POINT PLAN',
      sub: 'Combined **armed police watches** with survival aid',
      tone: 'gold',
      actions: [
        {
          label: '1 · POLICE PATROLS',
          title: 'Law Books & Legal Guns',
          sub: 'Watched police arrests on **Oakland streets**',
          tone: 'blue',
        },
        {
          label: '2 · SURVIVAL AID',
          title: 'Free Breakfasts & Clinics',
          sub: 'Fed children daily despite **FBI Hoover’s raids**',
          tone: 'gold',
        },
      ],
    },
    {
      type: 'strip3',
      badge: 'Stage 5 · King’s Final Year',
      date: '1966–1968',
      rows: [
        {
          kicker: 'CHICAGO & VIETNAM',
          title: 'Challenged Poverty & War',
          sub: 'King fought northern slumlords and **Vietnam war costs**',
          tone: 'blue',
        },
        {
          kicker: '4 APRIL 1968',
          title: 'Assassinated in Memphis',
          sub: 'Shot while backing **striking Black sanitation workers**',
          tone: 'red',
        },
        {
          kicker: '11 APRIL 1968',
          title: 'Fair Housing Act Passed',
          sub: 'Outlawed housing bias after **100 cities burned**',
          tone: 'gold',
        },
      ],
    },
    {
      type: 'verdict3',
      variant: 'causation',
      badge: 'Enquiry 6 Verdict',
      date: '1964–1968',
      cards: [
        {
          kicker: 'NORTHERN FRUSTRATION',
          title: 'Southern Acts Missed Ghettos',
          sub: 'De facto bias and policing fuelled **Watts and Detroit**',
          stat: '150+ CITIES',
          tone: 'red',
        },
        {
          kicker: 'RADICAL RESPONSE',
          title: 'Black Power Built Pride & Clinics',
          sub: 'Malcolm X and Panthers **reshaped Black confidence**',
          stat: '10-POINT PLAN',
          tone: 'gold',
        },
        {
          kicker: 'UNFINISHED FIGHT',
          title: 'Economic Gaps Stayed Open',
          sub: 'Fair Housing passed in 1968, yet **deep poverty lingered**',
          stat: 'APRIL 1968',
          tone: 'blue',
        },
      ],
    },
  ],
  l7_global_protest_bristol_mexico: [
    {
      type: 'pair',
      badge: 'Stage 1 · UK Colour Bar',
      date: '1948–1962',
      top: {
        kicker: 'UNWRITTEN BRITISH BIAS',
        title: 'Windrush Citizens Faced Doors Shut',
        sub: '“No Coloureds” signs, job bans, and **1958 Notting Hill riots**',
        tone: 'blue',
      },
      connector: '↓',
      bottom: {
        kicker: 'CLAUDIA JONES · LONDON',
        title: 'West Indian Gazette & 1959 Carnival',
        sub: 'Built **Caribbean unity** and Britain’s first indoor carnival',
        tone: 'gold',
      },
    },
    {
      type: 'hero_bullets',
      badge: 'Stage 2 · Bristol Bus Boycott',
      date: 'Apr–Aug 1963',
      kicker: 'PAUL STEPHENSON & GUY BAILEY',
      num: '28 AUG 1963',
      sub: 'Bristol ended colour bar **the exact day King spoke**',
      tone: 'gold',
      bullets: [
        'Bus bosses cancelled **Guy Bailey’s** interview over race',
        'Stephenson, Hackett, Henry, students & **Tony Benn** won',
      ],
    },
    {
      type: 'hero_actions',
      badge: 'Stage 3 · British Race Laws',
      date: '1963–1968',
      kicker: 'SINGH, CARD & WESTMINSTER',
      num: '1965 & 1968',
      sub: 'Bristol and **King’s London visit** pushed UK Acts',
      tone: 'blue',
      actions: [
        {
          label: '1 · RAGHBIR SINGH & CARD',
          title: 'Sept 1963 & Dec 1964',
          sub: 'Sikh conductor hired; King’s visit **sparked CARD**',
          tone: 'gold',
        },
        {
          label: '2 · HAROLD WILSON’S ACTS',
          title: '1965 & 1968 Race Acts',
          sub: 'Banned public bias, then **jobs and housing**',
          tone: 'blue',
        },
      ],
    },
    {
      type: 'clash',
      badge: 'Stage 4 · Global Solidarity',
      date: '1965 & 1968',
      top: {
        kicker: 'FEBRUARY 1965 · SMETHWICK',
        num: '9 DAYS BEFORE',
        sub: '**Malcolm X** walked English streets backing Indian and Caribbean workers',
        tone: 'blue',
      },
      pill: 'AND',
      bottom: {
        kicker: '16 OCTOBER 1968 · MEXICO CITY',
        title: 'Smith, Carlos & Peter Norman',
        sub: 'Olympic medallists raised **human rights fists** before world TV',
        tone: 'gold',
      },
    },
    {
      type: 'strip3',
      badge: 'Stage 5 · Two-Way Exchange',
      date: '1963–1968',
      rows: [
        {
          kicker: 'US INSPIRATION',
          title: 'Parks & King Echoed in Britain',
          sub: 'Bristol copied Montgomery; **King helped launch CARD**',
          tone: 'blue',
        },
        {
          kicker: 'ANTI-COLONIAL ROOTS',
          title: 'Home-Grown British Leadership',
          sub: 'Claudia Jones and **Indian Workers’ Associations** led locally',
          tone: 'gold',
        },
        {
          kicker: 'GLOBAL NETWORK',
          title: 'Adapted Rather Than Copied',
          sub: 'Campaigners turned **transatlantic ideas into UK change**',
          tone: 'green',
        },
      ],
    },
    {
      type: 'verdict3',
      variant: 'causation',
      badge: 'Synoptic Unit Verdict',
      date: '1954–1968',
      cards: [
        {
          kicker: 'LOCAL AGENCY',
          title: 'Black & Asian Britons Led Reform',
          sub: 'Claudia Jones, Bristol youth, and **Sikh workers** forced change',
          stat: '1959–1963',
          tone: 'gold',
        },
        {
          kicker: 'TWO-WAY LINKS',
          title: 'Solidarity Crossed Oceans',
          sub: 'Rosa Parks inspired Bristol while **Malcolm X visited Smethwick**',
          stat: '2-WAY LINK',
          tone: 'blue',
        },
        {
          kicker: 'UNIT TAKEAWAY',
          title: 'Ordinary People Bent Laws',
          sub: 'From Selma to London, **courage built global human rights**',
          stat: '1954–1968',
          tone: 'red',
        },
      ],
    },
  ],
};

const GRAPHIC_IDX_BY_LESSON = {
  l1_jim_crow_brown_till: [0, 0, 1, 1, 2, 2, 3, 4, 5, 5],
  l2_montgomery_little_rock: [0, 0, 1, 1, 2, 2, 3, 4, 5, 5],
  l3_sit_ins_freedom_rides: [0, 0, 0, 1, 2, 2, 3, 4, 5, 5],
  l4_birmingham_march_washington: [0, 0, 1, 1, 2, 3, 3, 4, 5, 5],
  l5_selma_voting_rights: [0, 0, 1, 1, 2, 3, 4, 4, 5, 5],
  l6_malcolm_x_black_power: [0, 0, 0, 1, 2, 3, 3, 4, 5, 5],
  l7_global_protest_bristol_mexico: [0, 0, 0, 1, 1, 2, 3, 4, 5, 5],
};

const BEAT_VISUAL_FIXES = {
  l1_jim_crow_brown_till: {
    0: {
      image: '/images/upgraded/gcse-p3/usa_l01_banner_jim_crow_cinema_belzoni_ms.jpg',
      caption: 'Segregated cinema stairs in Belzoni, Mississippi marked “COLORED ADM. 10¢” (FSA / Library of Congress, Public Domain).',
      sourceTag: 'JIM CROW SOUTH · 1954',
      sourceMeta: '17 states separated daily life',
      scale: 1,
      originX: 50,
      originY: 44,
    },
    1: {
      image: '/images/usa/kt1/usa_l01_b1_colored_water_cooler_oklahoma_1939.jpg',
      caption: 'Segregated streetcar terminal water cooler in Oklahoma City photographed by Russell Lee (1939, FSA / Public Domain).',
      sourceTag: 'SEPARATE BUT UNEQUAL',
      sourceMeta: 'Poor Black schools vs fair cash',
      scale: 1.38,
      originX: 60,
      originY: 52,
    },
    2: {
      image: '/units/usa/assets/sources/colored-waiting-room-sign.jpg',
      caption: 'Permanent “COLORED WAITING ROOM” sign at a Southern transport terminal (FSA / Library of Congress, Public Domain).',
      sourceTag: 'NO BALLOT, NO JURIES',
      sourceMeta: 'Literacy tests & poll taxes',
      scale: 1.18,
      originX: 50,
      originY: 44,
      midImage: '/images/us_civil_rights/museum_01_green_book_1954.jpg',
      midAtFrac: 0.56,
      midSourceTag: 'TRAVEL SURVIVAL · 1954',
      midSourceMeta: 'The Negro Travelers’ Green Book',
      midCaption: '1954 edition of The Negro Travelers’ Green Book guiding Black drivers safely past hostile towns (CC0).',
    },
    3: {
      image: '/images/usa/kt1/usa_l02_b0_warren_court_1953_1954.jpg',
      caption: 'Chief Justice Earl Warren seated front centre with US Supreme Court justices who ruled 9–0 in 1954 (Public Domain).',
      sourceTag: '17 MAY 1954 · BROWN v. BOARD',
      sourceMeta: 'Unanimous 9–0 Supreme Court ruling',
      scale: 1.16,
      originX: 48,
      originY: 44,
      midImage: '/images/usa_school_segregation_brown_1954_map.png',
      midAtFrac: 0.56,
      midSourceTag: 'SEVENTEEN STATES · 1954',
      midSourceMeta: 'School segregation map before Brown',
      midCaption: 'Map of US school laws in 1954 showing seventeen Southern and border states enforcing segregation (Public Domain).',
    },
    4: {
      image: '/images/usa/kt1/usa_l02_b1_brown_ii_deliberate_speed_nara.jpg',
      caption: 'Original 31 May 1955 Brown II Supreme Court order signed “E.W.” urging “all deliberate speed” (NARA, Public Domain).',
      sourceTag: 'BROWN II · MAY 1955',
      sourceMeta: 'Zero deadline let states stall',
      scale: 1.44,
      originX: 48,
      originY: 64,
    },
    5: {
      image: '/units/usa/assets/sources/southern_manifesto_congressional_record_1956.png',
      caption: '12 March 1956 Congressional Record printing the Southern Manifesto signed by 101 congressmen (Public Domain).',
      sourceTag: 'BACKLASH · 1954–1956',
      sourceMeta: '101 lawmakers backed defiance',
      scale: 1.15,
      originX: 50,
      originY: 48,
      midImage: '/images/usa/kt1/usa_l01_b3_naacp_leaders_poster_1956.jpg',
      midAtFrac: 0.56,
      midSourceTag: 'NAACP RESISTANCE · 1956',
      midSourceMeta: '“Stamp Out Mississippi-ism!” poster',
      midCaption: 'NAACP leaders holding a 1956 poster listing Emmett Till among four 1955 racial killings in Mississippi (Public Domain).',
    },
    6: {
      image: '/images/upgraded/gcse-p3/usa_l04_banner_bryants_grocery_money_ms.jpg',
      caption: 'Brick ruins of Bryant’s Grocery and Meat Market in Money, Mississippi (CC BY-SA 4.0).',
      sourceTag: 'AUGUST 1955 · MONEY, MS',
      sourceMeta: 'Emmett Till kidnapped at night',
      scale: 1.18,
      originX: 50,
      originY: 50,
      midImage: '/images/upgraded/gcse-p3/usa_l04_b2_bryant_milam_sumner_trial_1955.jpg',
      midAtFrac: 0.55,
      midSourceTag: 'SUMNER TRIAL · SEPT 1955',
      midSourceMeta: 'Roy Bryant & J. W. Milam in court',
      midCaption: 'Roy Bryant (left) and J. W. Milam (centre) conferring during their September 1955 trial in Sumner (Public Domain).',
    },
    7: {
      image: '/images/usa/kt1/usa_l04_b1_mamie_till_funeral_burr_oak_1955.jpg',
      caption: 'Mamie Till-Mobley (centre) comforted at Burr Oak Cemetery after Emmett Till’s open-casket funeral (Public Domain).',
      sourceTag: '67-MINUTE ACQUITTAL',
      sourceMeta: '50,000 mourners & Jet photos',
      scale: 1.24,
      originX: 46,
      originY: 42,
    },
    8: {
      image: '/images/us_civil_rights/maps/uscr_map_l1_jim_crow_brown_till_1954_1955.svg',
      caption: 'Map tracing segregated Southern states, Linda Brown’s Topeka case, and Emmett Till’s trial in Mississippi.',
      sourceTag: 'HISTORICAL VERDICT · 1954–1955',
      sourceMeta: 'Courts alone lacked enforcement',
      scale: 1,
      originX: 50,
      originY: 50,
      isPullBack: true,
    },
    9: {
      image: '/images/upgraded/gcse-p3/usa_l01_banner_jim_crow_cinema_belzoni_ms.jpg',
      caption: 'Ten weeks after Emmett Till’s trial, Montgomery riders began their historic bus boycott.',
      sourceTag: 'TURNING POINT · LATE 1955',
      sourceMeta: 'Mass direct action begins next',
      scale: 1,
      originX: 50,
      originY: 44,
      isPullBack: true,
    },
  },
  l2_montgomery_little_rock: {
    0: {
      image: '/images/usa/kt1/usa_l02_banner_central_high_little_rock_loc.jpg',
      caption: 'Central High School in Little Rock, Arkansas (Library of Congress, Public Domain).',
      sourceTag: 'ENQUIRY 2 · 1955–1957',
      sourceMeta: 'Montgomery & Little Rock',
      scale: 1,
      originX: 50,
      originY: 45,
    },
    1: {
      image: '/images/usa/kt1/usa_l03_rosa_parks_bus_diagram_nara_1955.jpg',
      caption: 'Police court diagram Exhibit A marking where Rosa Parks kept her seat in Row 5 (NARA, Public Domain).',
      sourceTag: '1 DECEMBER 1955 · ROW 5',
      sourceMeta: 'Trained NAACP branch secretary',
      scale: 1.42,
      originX: 52,
      originY: 46,
      midImage: '/units/usa/assets/sources/rosa-parks-fingerprint.jpg',
      midAtFrac: 0.56,
      midSourceTag: 'BOOKED IN MONTGOMERY',
      midSourceMeta: 'Arrest triggered planned boycott',
      midCaption: 'Montgomery police officer fingerprinting Rosa Parks after her 1955 bus arrest (Public Domain).',
    },
    2: {
      image: '/images/usa/kt1/usa_l03_b0_rosa_parks_ed_nixon_trial_1955.jpg',
      caption: 'Rosa Parks arriving at Montgomery Municipal Court alongside NAACP leader E. D. Nixon (Public Domain).',
      sourceTag: '52,000 FLYERS OVERNIGHT',
      sourceMeta: '90% of Black riders stayed off',
      scale: 1.2,
      originX: 48,
      originY: 44,
      midImage: '/images/us_civil_rights/museum_02_montgomery_bus_2857_henry_ford.jpg',
      midAtFrac: 0.56,
      midSourceTag: 'BUS 2857 PRESERVED',
      midSourceMeta: 'Cleveland Avenue route bus',
      midCaption: 'Restored Montgomery City Lines Bus 2857 preserved at The Henry Ford Museum (CC BY 2.0).',
    },
    3: {
      image: '/images/usa/kt1/usa_l03_montgomery_advertiser_31jan1956.jpg',
      caption: 'Montgomery Advertiser front page (31 January 1956) reporting a dynamite attack on Dr King’s home (Public Domain).',
      sourceTag: '300 CARPOOL CARS',
      sourceMeta: 'Walkers held calm under attack',
      scale: 1.22,
      originX: 50,
      originY: 44,
      midImage: '/images/usa/kt1/usa_l03_b3_mlk_coretta_montgomery_court_1956.jpg',
      midAtFrac: 0.56,
      midSourceTag: 'COURT CONVICTION · 1956',
      midSourceMeta: 'King & Coretta Scott King',
      midCaption: 'Coretta Scott King greeting Dr King outside court after his Montgomery boycott conviction (Public Domain).',
    },
    4: {
      image: '/images/upgraded/gcse-p3/usa_l03_s1_mia_boycott_flyer_1956.jpg',
      caption: 'MIA victory flyer instructing Montgomery riders on calm integration after Browder v. Gayle (1956, Public Domain).',
      sourceTag: 'DEC 1956 · BROWDER v. GAYLE',
      sourceMeta: '381-day stamina broke bus laws',
      scale: 1.18,
      originX: 50,
      originY: 42,
      midImage: '/units/usa/assets/sources/rosa-parks-bus-1956.jpg',
      midAtFrac: 0.55,
      midSourceTag: '21 DECEMBER 1956',
      midSourceMeta: 'Integrated seating in Montgomery',
      midCaption: 'Rosa Parks seated near the front of an integrated Montgomery bus after the 381-day boycott (Public Domain).',
    },
    5: {
      image: '/images/usa/kt1/usa_l02_b2_eisenhower_faubus_newport_1957.jpg',
      caption: 'President Eisenhower (left) with Arkansas Governor Orval Faubus during the September 1957 deadlock (Public Domain).',
      sourceTag: 'SEPT 1957 · FAUBUS BLOCKADE',
      sourceMeta: 'State Guard barred 9 Black teens',
      scale: 1.18,
      originX: 50,
      originY: 44,
      midImage: '/units/usa/assets/sources/little-rock-protest-1957.jpg',
      midAtFrac: 0.56,
      midSourceTag: 'LITTLE ROCK OPPOSITION',
      midSourceMeta: 'Segregationist rallies outside Capitol',
      midCaption: 'Segregationist rally carrying US flags and anti-integration signs on the Arkansas Capitol steps (Public Domain).',
    },
    6: {
      image: '/units/usa/assets/sources/eisenhower-little-rock-speech.jpg',
      caption: 'President Dwight D. Eisenhower addressing America on television from the White House over Little Rock (Public Domain).',
      sourceTag: '24 SEPT 1957 · 101ST AIRBORNE',
      sourceMeta: '1,000 paratroopers enforced courts',
      scale: 1.2,
      originX: 50,
      originY: 42,
      midImage: '/images/usa/kt1/usa_l02_b3_101st_paratrooper_time_1957.jpg',
      midAtFrac: 0.56,
      midSourceTag: 'OCTOBER 1957 · TIME COVER',
      midSourceMeta: 'Cold War spotlight on Arkansas',
      midCaption: '7 October 1957 Time magazine cover showing 101st Airborne paratroopers guarding Little Rock Central High (Public Domain).',
    },
    7: {
      image: '/images/usa/kt1/usa_l02_101st_airborne_little_rock_1957.jpg',
      caption: '101st Airborne paratroopers escorting Little Rock Nine students at Central High School, September 1957 (Public Domain).',
      sourceTag: '1957–1958 · ERNEST GREEN',
      sourceMeta: 'Lost Year school shutdown next',
      scale: 1.18,
      originX: 48,
      originY: 48,
    },
    8: {
      image: '/images/us_civil_rights/maps/uscr_map_l2_montgomery_little_rock_1955_1957.svg',
      caption: 'Map connecting Montgomery’s 381-day bus boycott and Little Rock’s Central High confrontation.',
      sourceTag: 'HISTORICAL VERDICT · TWO LEVERS',
      sourceMeta: 'Economic pain + Cold War prestige',
      scale: 1,
      originX: 50,
      originY: 50,
      isPullBack: true,
    },
    9: {
      image: '/images/usa/kt1/usa_l02_banner_central_high_little_rock_loc.jpg',
      caption: 'Little Rock Central High School — where federal paratroopers upheld Supreme Court authority.',
      sourceTag: 'TURNING POINT · 1955–1957',
      sourceMeta: 'Students step forward in 1960',
      scale: 1,
      originX: 50,
      originY: 45,
      isPullBack: true,
    },
  },
  l3_sit_ins_freedom_rides: {
    0: {
      image: '/images/upgraded/gcse-p3/usa_l05_banner_woolworth_greensboro_facade.jpg',
      caption: 'Historic F. W. Woolworth building in Greensboro, North Carolina (Public Domain).',
      sourceTag: 'ENQUIRY 3 · 1960–1961',
      sourceMeta: 'Students seized initiative',
      scale: 1,
      originX: 48,
      originY: 44,
    },
    1: {
      image: '/units/usa/assets/sources/greensboro_four_1960.jpg',
      caption: 'The Greensboro Four leaving Woolworth’s in smart coats and ties, February 1960 (Public Domain).',
      sourceTag: '1 FEBRUARY 1960 · WOOLWORTH’S',
      sourceMeta: '50,000 youths across 55 cities',
      scale: 1.25,
      originX: 50,
      originY: 42,
    },
    2: {
      image: '/images/usa/kt2/usa_l2_1_s0_durham_woolworth_sitin_1960.jpg',
      caption: 'Students sitting politely at a Durham Woolworth’s lunch counter reading textbooks, February 1960 (Public Domain).',
      sourceTag: 'NASHVILLE & DURHAM · 1960',
      sourceMeta: 'Diane Nash drilled calm discipline',
      scale: 1.24,
      originX: 48,
      originY: 46,
    },
    3: {
      image: '/images/us_civil_rights/museum_03_woolworth_lunch_counter_nmah.jpg',
      caption: 'Original four-stool section of the Greensboro Woolworth’s counter preserved at the Smithsonian (CC BY 2.0).',
      sourceTag: 'APRIL 1960 · ELLA BAKER & SNCC',
      sourceMeta: '200 students met at Shaw University',
      scale: 1.2,
      originX: 50,
      originY: 50,
    },
    4: {
      image: '/images/us_civil_rights/maps/uscr_map_l3_sit_ins_freedom_rides_1960_1961.svg',
      caption: 'Map tracing 1960 student sit-in hubs and the 1961 CORE and SNCC Freedom Ride route.',
      sourceTag: 'MAY 1961 · 13 FREEDOM RIDERS',
      sourceMeta: 'Testing ignored depot rulings',
      scale: 1,
      driftScale: 1.06,
      originX: 50,
      originY: 50,
    },
    5: {
      image: '/units/usa/assets/sources/freedom_riders_anniston_nps_1961.jpg',
      caption: 'Firebombed Greyhound bus burning outside Anniston, Alabama on Mother’s Day, 14 May 1961 (NPS / Public Domain).',
      sourceTag: '14 MAY 1961 · ANNISTON FIREBOMB',
      sourceMeta: 'KKK mob attacked escaping riders',
      scale: 1.18,
      originX: 50,
      originY: 46,
      midImage: '/units/usa/assets/sources/freedom-riders-bus-1961.jpg',
      midAtFrac: 0.56,
      midSourceTag: 'RIDERS ON THE ROADSIDE',
      midSourceMeta: 'Smoke poured from bus windows',
      midCaption: 'Freedom Riders outside the smoking Greyhound bus near Anniston, 14 May 1961 (Public Domain).',
    },
    6: {
      image: '/images/usa/kt2/usa_l2_1_b3_freedom_riders_attacked_1961.jpg',
      caption: 'White mob assaulting Freedom Riders inside Birmingham’s Trailways terminal while police stayed away (Public Domain).',
      sourceTag: 'SUMMER 1961 · 300 JAILED',
      sourceMeta: 'Diane Nash kept buses rolling',
      scale: 1.18,
      originX: 48,
      originY: 48,
      midImage: '/images/usa/kt2/usa_l2_1_s2_anniston_bus_birmingham_news_1961.jpg',
      midAtFrac: 0.56,
      midSourceTag: 'BIRMINGHAM NEWS · 15 MAY 1961',
      midSourceMeta: 'Global press before Vienna summit',
      midCaption: 'Front page of The Birmingham News (15 May 1961): “Where were the police?” (Public Domain).',
    },
    7: {
      image: '/units/usa/assets/sources/icc_order_mc_c_3358_1961.png',
      caption: 'Interstate Commerce Commission Order MC-C-3358 banning segregated interstate bus terminals from 1 November 1961 (Public Domain).',
      sourceTag: '1 NOVEMBER 1961 · ICC ORDER',
      sourceMeta: 'Terminal colour signs outlawed',
      scale: 1.16,
      originX: 50,
      originY: 48,
    },
    8: {
      image: '/units/usa/assets/sources/greensboro_four_1960.jpg',
      caption: 'The Greensboro Four — student direct action transformed the speed of civil rights reform.',
      sourceTag: 'HISTORICAL VERDICT · 1960–1961',
      sourceMeta: '55 cities + 300 jailed riders',
      scale: 1,
      originX: 50,
      originY: 42,
      isPullBack: true,
    },
    9: {
      image: '/images/upgraded/gcse-p3/usa_l05_banner_woolworth_greensboro_facade.jpg',
      caption: 'Woolworth’s store in Greensboro — launching pad for youth-led direct action.',
      sourceTag: 'NEXT: BIRMINGHAM 1963',
      sourceMeta: 'Direct action confronts Bull Connor',
      scale: 1,
      originX: 48,
      originY: 44,
      isPullBack: true,
    },
  },
  l4_birmingham_march_washington: [
    {
      type: undefined,
      image: '/images/usa_march_on_washington_leaders.jpg',
      caption: 'Civil rights leaders linking arms during the March on Washington, 28 August 1963 (NARA, Public Domain).',
      sourceTag: 'ENQUIRY 4 · 1963',
      sourceMeta: 'Children, cameras & 250,000',
      scale: 1,
      originX: 50,
      originY: 44,
    },
    {
      image: '/units/usa/assets/sources/mlk_press_conf_loc_usnwr.jpg',
      caption: 'Dr Martin Luther King Jr. addressing reporters during Birmingham’s 1963 Project C campaign (Library of Congress, Public Domain).',
      sourceTag: 'APRIL 1963 · PROJECT C',
      sourceMeta: '18 bombs & Letter from Jail',
      scale: 1.24,
      originX: 50,
      originY: 40,
    },
    {
      image: '/images/us_civil_rights/maps/uscr_map_l4_birmingham_march_washington_1963.svg',
      caption: 'Map connecting Birmingham’s Project C and Tuscaloosa to the August 1963 March on Washington.',
      sourceTag: '2 MAY 1963 · CHILDREN’S CRUSADE',
      sourceMeta: 'James Bevel trained 1,000+ pupils',
      scale: 1,
      driftScale: 1.06,
      originX: 50,
      originY: 50,
    },
    {
      image: '/units/usa/assets/sources/birmingham-protests-dogs-1963.jpg',
      caption: 'Birmingham police officer turning dogs on teenage protester Walter Gadsden, 3 May 1963 (Public Domain).',
      sourceTag: '3 MAY 1963 · GLOBAL SHOCK',
      sourceMeta: 'Dogs & hoses forced 10 May deal',
      scale: 1.24,
      originX: 46,
      originY: 48,
    },
    {
      image: '/images/aqa_america_opportunity/l12_ex_jfk_new_frontier_1961.jpg',
      caption: 'President John F. Kennedy greeting citizens at the White House (NARA, Public Domain).',
      sourceTag: '11–12 JUNE 1963 · MORAL ISSUE',
      sourceMeta: 'Wallace doorway & Medgar Evers',
      scale: 1.22,
      originX: 60,
      originY: 42,
    },
    {
      image: '/images/aqa_america_opportunity/l10_ex_march_washington_crowd.jpg',
      caption: 'A. Philip Randolph, John Lewis, Roy Wilkins, and coalition leaders inside the Lincoln Memorial, 28 August 1963 (NARA, Public Domain).',
      sourceTag: '28 AUG 1963 · 250,000 PEOPLE',
      sourceMeta: 'Randolph & Rustin united coalition',
      scale: 1.22,
      originX: 50,
      originY: 46,
      midImage: '/units/usa/assets/sources/march-on-washington-crowd.jpg',
      midAtFrac: 0.54,
      midSourceTag: 'THE NATIONAL MALL',
      midSourceMeta: 'Quarter million peaceful marchers',
      midCaption: 'Over 250,000 demonstrators crowding the National Mall toward the Washington Monument, 28 August 1963 (Public Domain).',
    },
    {
      image: '/units/usa/assets/sources/mlk-waving-washington-1963.jpg',
      caption: 'Dr Martin Luther King Jr. waving before 250,000 people at the Lincoln Memorial, 28 August 1963 (Public Domain).',
      sourceTag: 'I HAVE A DREAM · 28 AUG 1963',
      sourceMeta: 'Lewis warning & King’s vision',
      scale: 1.25,
      originX: 52,
      originY: 38,
      midImage: '/images/us_civil_rights/museum_04_march_on_washington_program_1963.jpg',
      midAtFrac: 0.56,
      midSourceTag: 'OFFICIAL PROGRAMME',
      midSourceMeta: 'Listed Randolph, Lewis, Jackson & King',
      midCaption: 'Original Lincoln Memorial Programme for the 28 August 1963 March on Washington (Public Domain).',
    },
    {
      image: '/units/usa/assets/sources/lbj-mlk-signing-1964.jpg',
      caption: 'President Lyndon B. Johnson signing the Civil Rights Act on 2 July 1964 with Dr King behind him (LBJ Library, Public Domain).',
      sourceTag: '2 JULY 1964 · FEDERAL LAW',
      sourceMeta: '83-day Senate block defeated',
      scale: 1.18,
      originX: 46,
      originY: 50,
      midImage: '/images/usa/kt2/usa_gr_kt2_civil_rights_act_1964_cover.jpg',
      midAtFrac: 0.56,
      midSourceTag: 'PUBLIC LAW 88-352',
      midSourceMeta: 'Outlawed public & job bias',
      midCaption: 'Official statute page of H.R. 7152, the Civil Rights Act of 2 July 1964 (NARA, Public Domain).',
    },
    {
      image: '/units/usa/assets/sources/mlk-dream-speech-1963.jpg',
      caption: 'March leaders walking together beneath “NOW!” placards on 28 August 1963 (Public Domain).',
      sourceTag: 'HISTORICAL VERDICT · 1963–1964',
      sourceMeta: 'TV crisis + 250,000 won law',
      scale: 1,
      originX: 50,
      originY: 42,
      isPullBack: true,
    },
    {
      image: '/images/usa_march_on_washington_leaders.jpg',
      caption: 'March on Washington leaders — moral pressure forced the 1964 Civil Rights Act, yet ballots stayed locked.',
      sourceTag: 'NEXT: SELMA & THE VOTE',
      sourceMeta: 'Voting Rights battle 1964–1965',
      scale: 1,
      originX: 50,
      originY: 44,
      isPullBack: true,
    },
  ],
  l5_selma_voting_rights: [
    {
      image: '/images/usa/kt2/usa_l2_2_b3_selma_march_frontline_1965.jpg',
      caption: 'Selma to Montgomery march front line with clergy, children, and Dr King along Highway 80, March 1965 (LOC, Public Domain).',
      sourceTag: 'ENQUIRY 5 · 1964–1965',
      sourceMeta: 'Why the ballot proved harder',
      scale: 1,
      originX: 50,
      originY: 46,
    },
    {
      image: '/images/usa/kt2/usa_l2_2_b4_voter_education_project_loc.jpg',
      caption: 'Voter Education Project office under “GO! REGISTER TO VOTE” sign across the Deep South (LOC, Public Domain).',
      sourceTag: '1964 · 6.7% VOTER LOCKOUT',
      sourceMeta: 'Rigged tests & job sackings',
      scale: 1.32,
      originX: 56,
      originY: 44,
    },
    {
      image: '/images/us_civil_rights/maps/uscr_map_l5_freedom_summer_selma_1964_1965.svg',
      caption: 'Map tracing 1964 Freedom Summer in Mississippi and Selma’s March 1965 route to Montgomery.',
      sourceTag: 'JUNE 1964 · FREEDOM SUMMER',
      sourceMeta: '1,000 volunteers & 3 murders',
      scale: 1,
      driftScale: 1.06,
      originX: 50,
      originY: 50,
    },
    {
      image: '/images/upgraded/gcse-p3/usa_l06_banner_edmund_pettus_bridge_selma.jpg',
      caption: 'Steel-arch Edmund Pettus Bridge spanning the Alabama River at Selma (Library of Congress, Public Domain).',
      sourceTag: 'HAMER ON TV & SELMA 2%',
      sourceMeta: '37 churches burned in 1964',
      scale: 1.24,
      originX: 46,
      originY: 48,
    },
    {
      image: '/images/usa/kt2/usa_l2_2_s3_bloody_sunday_troopers_doj_1965.jpg',
      caption: 'Alabama state troopers blocking Edmund Pettus Bridge before charging 600 marchers on 7 March 1965 (DOJ, Public Domain).',
      sourceTag: '7 MARCH 1965 · BLOODY SUNDAY',
      sourceMeta: 'Clubs & tear gas broke into TV',
      scale: 1.24,
      originX: 52,
      originY: 50,
    },
    {
      image: '/images/aqa_america_opportunity/l10_src_c_selma_march_1965.jpg',
      caption: 'Civil rights marchers carrying US flags along Highway 80 on the 54-mile march from Selma to Montgomery, March 1965 (Public Domain).',
      sourceTag: '15–25 MAR 1965 · 25,000 MARCHERS',
      sourceMeta: 'LBJ promised We Shall Overcome',
      scale: 1.2,
      originX: 48,
      originY: 48,
    },
    {
      image: '/units/usa/assets/sources/lbj-signing-voting-rights-1965.jpg',
      caption: 'President Lyndon B. Johnson signing the Voting Rights Act of 6 August 1965 watched by Dr King and Rosa Parks (Public Domain).',
      sourceTag: '6 AUG 1965 · VOTING RIGHTS ACT',
      sourceMeta: '250,000 new Black voters fast',
      scale: 1.2,
      originX: 52,
      originY: 46,
      midImage: '/images/us_civil_rights/museum_05_lbj_voting_rights_pen_1965.jpg',
      midAtFrac: 0.56,
      midSourceTag: 'PRESIDENTIAL SIGNING PEN',
      midSourceMeta: '6 August 1965 · S. 1564',
      midCaption: 'Fountain pen used by President Johnson on 6 August 1965 to sign the Voting Rights Act (CC0).',
    },
    {
      image: '/images/us_civil_rights/uscr_l5_s5_alice_irby_poll_tax_receipt_1966.jpg',
      caption: 'Three-dollar Alabama poll tax receipt issued to Selma voter Alice Irby on 29 January 1966 (CC0).',
      sourceTag: 'JAN 1966 · POLL TAX ENDED',
      sourceMeta: 'Registration passed 60% in South',
      scale: 1.2,
      originX: 50,
      originY: 52,
    },
    {
      image: '/images/usa/kt2/usa_l2_2_b4_voter_education_project_loc.jpg',
      caption: 'Voter Education Project — sustained grassroots organising turned Bloody Sunday into permanent federal protection.',
      sourceTag: 'HISTORICAL VERDICT · 1964–1966',
      sourceMeta: 'Ballots shifted local sheriffs',
      scale: 1,
      originX: 50,
      originY: 46,
      isPullBack: true,
    },
    {
      image: '/images/usa/kt2/usa_l2_2_b3_selma_march_frontline_1965.jpg',
      caption: 'Highway 80 marchers — Southern voting fell into place, yet northern poverty stayed unresolved.',
      sourceTag: 'FIVE DAYS LATER: WATTS BURNED',
      sourceMeta: 'North & Black Power next',
      scale: 1,
      originX: 50,
      originY: 46,
      isPullBack: true,
    },
  ],
  l6_malcolm_x_black_power: [
    {
      image: '/images/upgraded/gcse-p3/usa_l07_banner_mlk_malcolm_x_capitol_1964.jpg',
      caption: 'Dr Martin Luther King Jr. and Malcolm X meeting at the US Capitol, 26 March 1964 (Library of Congress, Public Domain).',
      sourceTag: 'ENQUIRY 6 · 1964–1968',
      sourceMeta: 'Two visions after 1965',
      scale: 1,
      originX: 50,
      originY: 44,
    },
    {
      image: '/units/usa/assets/sources/malcolm-x-newspaper.jpg',
      caption: 'Malcolm X holding up Muhammad Speaks headline “OUR FREEDOM CAN’T WAIT!”, 1963 (Public Domain).',
      sourceTag: 'MALCOLM X · SELF-DEFENCE',
      sourceMeta: 'By any means necessary',
      scale: 1.24,
      originX: 48,
      originY: 42,
      midImage: '/units/usa/assets/sources/malcolm-x-speaking.jpg',
      midAtFrac: 0.56,
      midSourceTag: 'VOICE OF NORTHERN CITIES',
      midSourceMeta: 'Black pride & self-respect',
      midCaption: 'Malcolm X addressing audiences on racial pride and human rights before his February 1965 murder (Public Domain).',
    },
    {
      image: '/images/usa/kt2/usa_l2_4_b1_chicago_west_side_housing_nara.jpg',
      caption: 'Family on an ageing wooden porch in Chicago’s West Side during the mid-1960s housing struggle (NARA, Public Domain).',
      sourceTag: 'DE FACTO SEGREGATION',
      sourceMeta: 'Redlined homes & rough policing',
      scale: 1.22,
      originX: 50,
      originY: 48,
    },
    {
      image: '/images/usa/kt2/usa_l2_4_s0_watts_avalon_blvd_fire_1965.jpg',
      caption: 'Aerial view of burning buildings along Avalon Boulevard during the August 1965 Watts uprising in Los Angeles (Public Domain).',
      sourceTag: '1965–1967 · 150+ CITIES',
      sourceMeta: 'Kerner Report warned of split',
      scale: 1.22,
      originX: 48,
      originY: 46,
      midImage: '/images/usa/kt2/usa_l2_4_b2_detroit_free_press_paratroopers_1967.jpg',
      midAtFrac: 0.55,
      midSourceTag: 'DETROIT FREE PRESS · JULY 1967',
      midSourceMeta: 'Federal paratroopers in Detroit',
      midCaption: '25 July 1967 Detroit Free Press front page reporting paratroopers entering Detroit neighbourhoods (Public Domain).',
    },
    {
      image: '/images/usa/kt2/usa_l2_3_b1_meredith_march_against_fear_1966.jpg',
      caption: 'James Meredith wounded on Highway 51 in Mississippi during the June 1966 March Against Fear (Public Domain).',
      sourceTag: '6 JUNE 1966 · BLACK POWER',
      sourceMeta: 'Stokely Carmichael split SNCC',
      scale: 1.22,
      originX: 50,
      originY: 44,
      midImage: '/images/us_civil_rights/maps/uscr_map_l6_malcolm_x_black_power_1964_1968.svg',
      midAtFrac: 0.56,
      midSourceTag: 'NORTH & WEST HUBS',
      midSourceMeta: 'Watts, Oakland, Chicago, Detroit',
      midCaption: 'Map linking Watts, Oakland, Chicago, Detroit, Harlem, Greenwood, and Memphis (1964–1968).',
    },
    {
      image: '/units/usa/assets/sources/black_panthers_capitol_1969_ccby2.jpg',
      caption: 'Black Panther Party members standing on the California Capitol steps in berets and leather jackets (CC BY 2.0).',
      sourceTag: 'OCT 1966 · BLACK PANTHERS',
      sourceMeta: 'Law books & legal patrols',
      scale: 1.22,
      originX: 50,
      originY: 46,
      midImage: '/images/usa/kt2/usa_l2_3_b2_huey_newton_black_panthers.jpg',
      midAtFrac: 0.56,
      midSourceTag: 'HUEY P. NEWTON · OAKLAND',
      midSourceMeta: 'Co-founder with Bobby Seale',
      midCaption: 'Black Panther Party co-founder Huey P. Newton speaking at a press conference flanked by Panther activists (Public Domain).',
    },
    {
      image: '/images/usa/kt2/usa_l2_3_black_panther_convention_1970_pd.jpg',
      caption: 'Black Panther Party 1970 Convention poster calling for constitutional justice (Public Domain).',
      sourceTag: '10-POINT PLAN · BREAKFASTS',
      sourceMeta: 'Clinics & FBI COINTELPRO raids',
      scale: 1.2,
      originX: 50,
      originY: 46,
      midImage: '/images/aqa_america_opportunity/l11_b4_black_panthers_rally.jpg',
      midAtFrac: 0.56,
      midSourceTag: 'MASS COMMUNITY SUPPORT',
      midSourceMeta: 'Clinics & free child meals',
      midCaption: 'Packed community hall gathering during the late-1960s Black Power era (Public Domain).',
    },
    {
      image: '/images/usa/kt2/usa_l2_4_b4_mlk_memphis_sanitation_march_1968.jpg',
      caption: 'Dr Martin Luther King Jr. marching arm-in-arm with striking Memphis dustmen carrying “I AM A MAN” signs, March 1968 (Public Domain).',
      sourceTag: '4–11 APRIL 1968 · MEMPHIS',
      sourceMeta: 'King killed; Fair Housing Act',
      scale: 1.18,
      originX: 50,
      originY: 46,
      midImage: '/images/usa/kt2/usa_l2_4_s3_lbj_signing_fair_housing_act_1968.jpg',
      midAtFrac: 0.56,
      midSourceTag: '11 APRIL 1968 · HOUSING LAW',
      midSourceMeta: 'Passed amid 100-city unrest',
      midCaption: 'President Johnson signing the Fair Housing Act of 11 April 1968 in Washington (Public Domain).',
    },
    {
      image: '/images/aqa_america_opportunity/l11_src_d_poor_peoples_campaign_1968.jpg',
      caption: '1968 Poor People’s Campaign marchers in Washington — poverty remained stubbornly unbroken.',
      sourceTag: 'HISTORICAL VERDICT · 1964–1968',
      sourceMeta: 'De facto bias sparked second wave',
      scale: 1,
      originX: 50,
      originY: 46,
      isPullBack: true,
    },
    {
      image: '/images/upgraded/gcse-p3/usa_l07_banner_mlk_malcolm_x_capitol_1964.jpg',
      caption: 'Dr King and Malcolm X — twin currents of a movement that widened far beyond the South.',
      sourceTag: 'FINAL ENQUIRY: GLOBAL PROTEST',
      sourceMeta: 'Bristol, London & Mexico City',
      scale: 1,
      originX: 50,
      originY: 44,
      isPullBack: true,
    },
  ],
  l7_global_protest_bristol_mexico: [
    {
      image: '/images/post_war_britain/bristol_bus_boycott_student_march_1963.jpg',
      caption: 'University of Bristol students marching with “NO COLOUR BAR / BOYCOTT THE BUSES” placards, May 1963 (Public Domain).',
      sourceTag: 'ENQUIRY 7 · GLOBAL PROTEST',
      sourceMeta: 'Two-way transatlantic exchange',
      scale: 1,
      originX: 50,
      originY: 46,
    },
    {
      image: '/images/migrants_britain/unit_cover_hmt_empire_windrush.jpg',
      caption: 'HMT Empire Windrush bringing Caribbean British citizens to Tilbury Docks, June 1948 (Public Domain).',
      sourceTag: '1948–1958 · UK COLOUR BAR',
      sourceMeta: 'Legal citizenship vs housing bias',
      scale: 1.2,
      originX: 50,
      originY: 50,
      midImage: '/images/post_war_britain/windrush_passenger_manifest_1948.jpg',
      midAtFrac: 0.55,
      midSourceTag: 'WINDRUSH PASSENGER LIST',
      midSourceMeta: 'Arrivals held British passports',
      midCaption: 'Official 22 June 1948 Board of Trade passenger manifest for HMT Empire Windrush (OGL v3.0).',
    },
    {
      image: '/images/migrants_britain/l20_b1_claudia_jones_plaque_w11.jpg',
      caption: 'Blue plaque honouring Claudia Jones (“mother of the Caribbean carnival in Britain”) in Notting Hill, London (Public Domain).',
      sourceTag: 'CLAUDIA JONES · 1955–1959',
      sourceMeta: 'West Indian Gazette & Carnival',
      scale: 1.22,
      originX: 38,
      originY: 50,
      midImage: '/images/migrants_britain/l18_b4_steel_pan_band_notting_hill.jpg',
      midAtFrac: 0.56,
      midSourceTag: 'CARIBBEAN CARNIVAL SPIRIT',
      midSourceMeta: 'Built unity after 1958 riots',
      midCaption: 'Steel pan orchestra float carrying on the Caribbean Carnival tradition begun by Claudia Jones in 1959 (CC BY-SA 2.0).',
    },
    {
      image: '/images/us_civil_rights/museum_06_bristol_omnibus_setright_ticket_1960.jpg',
      caption: 'Original Bristol Omnibus Company Ltd. Setright fare ticket from the 1960s fleet (CC BY-SA 4.0).',
      sourceTag: 'APRIL 1963 · GUY BAILEY',
      sourceMeta: 'Paul Stephenson tested bus ban',
      scale: 1.18,
      originX: 50,
      originY: 50,
      midImage: '/images/post_war_britain/pwb_l4_b3_bristol_buses_wills_memorial.jpg',
      midAtFrac: 0.56,
      midSourceTag: 'BRISTOL STREETS & UNIVERSITY',
      midSourceMeta: 'Green Bristol buses past Wills Tower',
      midCaption: 'Vintage green Bristol Omnibus double-deckers passing Bristol University’s Wills Memorial Building (CC BY-SA 4.0).',
    },
    {
      image: '/images/post_war_britain/bristol_bus_boycott_plaque.jpg',
      caption: 'Memorial plaque at Bristol Bus Station honouring Guy Bailey, Paul Stephenson, Roy Hackett, Owen Henry, and Raghbir Singh (CDPA s.62).',
      sourceTag: '28 AUG 1963 · BRISTOL VICTORY',
      sourceMeta: 'Exact day of King’s Dream speech',
      scale: 1.2,
      originX: 50,
      originY: 46,
    },
    {
      image: '/images/us_civil_rights/maps/uscr_map_l7_global_protest_atlantic_1963_1968.svg',
      caption: 'Transatlantic map linking US Civil Rights cities to Bristol, Smethwick, London, and Mexico City (1963–1968).',
      sourceTag: '1965 & 1968 RACE ACTS',
      sourceMeta: 'Raghbir Singh, CARD & Wilson',
      scale: 1,
      driftScale: 1.06,
      originX: 50,
      originY: 50,
    },
    {
      image: '/images/aqa_america_opportunity/l11_banner_mexico_olympics_1968.jpg',
      caption: 'Tommie Smith, John Carlos, and Australian Peter Norman on the 1968 Mexico City Olympic podium (Public Domain).',
      sourceTag: '1965 SMETHWICK & 1968 OLYMPICS',
      sourceMeta: 'Malcolm X & podium solidarity',
      scale: 1.22,
      originX: 46,
      originY: 44,
      midImage: '/images/usa/kt2/usa_l2_3_olympics_victory_salute_plaque_cc0.jpg',
      midAtFrac: 0.56,
      midSourceTag: 'JUSTICE, DIGNITY & EQUALITY',
      midSourceMeta: 'Smith & Carlos Olympic tribute',
      midCaption: 'Commemorative bronze plaque honouring Tommie Smith and John Carlos’s 1968 Olympic protest (CC0).',
    },
    {
      image: '/images/migrants_britain/l20_src_a_mangrove_nine_tna_evidence_photo.jpg',
      caption: 'London protest marchers carrying a Black Panther flag in Notting Hill, 1970 (The National Archives, Public Domain).',
      sourceTag: 'TWO-WAY SOLIDARITY',
      sourceMeta: 'US inspiration + British agency',
      scale: 1.2,
      originX: 50,
      originY: 48,
    },
    {
      image: '/images/us_civil_rights/maps/uscr_era_atlas_civil_rights_1954_1968.svg',
      caption: 'Unit Era Atlas connecting Topeka and Selma to Watts, Bristol, London, and Mexico City (1954–1968).',
      sourceTag: 'SYNOPTIC VERDICT · 1954–1968',
      sourceMeta: 'Two-way global human rights struggle',
      scale: 1,
      originX: 50,
      originY: 50,
      isPullBack: true,
    },
    {
      image: '/images/post_war_britain/bristol_bus_boycott_student_march_1963.jpg',
      caption: 'Bristol student marchers — local courage joined across oceans to bend laws toward equality.',
      sourceTag: 'UNIT COMPLETE · 1954–1968',
      sourceMeta: 'Ready for 60s Quick Check',
      scale: 1,
      originX: 50,
      originY: 46,
      isPullBack: true,
    },
  ],
};

const BEATS_BY_LESSON = {
  l1_jim_crow_brown_till: [
    'Mississippi, 1954. Across seventeen Southern states, Jim Crow separated daily life. Why was segregation so hard to break, and why did 1954 to 1955 spark mass anger?',
    'In Belzoni and Oklahoma City, “Colored” signs policed cinema stairs and cold water coolers. <short pause> White lawmakers called facilities separate but equal. Yet Black schools got worn books and weak funding.',
    'Daily separation rested on stolen voting rights. Rigged reading tests and poll taxes shut Black citizens off ballots and juries. <short pause> Meanwhile, the 1954 Green Book helped Black travellers find safe beds.',
    'Legal change opened in Washington. NAACP lawyer Thurgood Marshall fought for nine-year-old Linda Brown of Topeka. <short pause> On 17 May 1954, Earl Warren’s court ruled 9–0 that separate schools were never equal.',
    'Black parents hoped mixed classrooms would open that autumn. <short pause> Instead, Brown II set no firm closing date in May 1955. Telling judges to act with all deliberate speed let Southern states stall.',
    'White resistance spread fast. White Citizens’ Councils sacked Black workers and cut bank loans while Klan bombs hit churches. <short pause> In 1956, 101 politicians signed the Southern Manifesto while President Eisenhower stayed quiet.',
    'Horror struck in August 1955 when fourteen-year-old Emmett Till visited Money, Mississippi, from Chicago. <short pause> Shopkeepers Roy Bryant and J. W. Milam kidnapped and murdered him before facing trial in Sumner.',
    'Emmett’s mother, Mamie Till-Mobley, held an open-casket funeral seen by fifty thousand mourners and Jet readers. <short pause> Great-uncle Mose Wright named both killers in court. Still, an all-white jury freed them in 67 minutes.',
    'Hold those two years together. Brown v. Board smashed segregation on paper. <short pause> Yet white Councils, stalled deadlines, and Emmett Till’s 67-minute acquittal proved court wins could not shield Black lives.',
    'By late 1955, grief and fury gripped Black communities across America. <short pause> Ten weeks after Till’s trial, riders in Montgomery, Alabama stopped waiting for judges and launched a historic boycott.',
  ],
  l2_montgomery_little_rock: [
    'Montgomery and Little Rock, 1955 to 1957. How did a city bus boycott and nine teenagers force Washington leaders to step in?',
    'On 1 December 1955 in Montgomery, seamstress Rosa Parks kept her Row 5 seat on Bus 2857. <short pause> Police took her fingerprints. She was no chance rebel, but a trained NAACP branch secretary.',
    'Black women had planned a boycott for months. Overnight, teacher Jo Ann Robinson and her group printed 52,000 flyers. <short pause> Ninety per cent of Black riders left buses empty while churches ran 300 carpool cars.',
    'Young pastor Martin Luther King Jr led the Montgomery Improvement Association. Attackers bombed his porch and arrested 89 leaders. <short pause> Walkers held firm for 381 days until Browder v. Gayle ended bus segregation.',
    'Nine months later, Arkansas tested federal power again. Nine Black teens enrolled at Central High in Little Rock in September 1957. <short pause> Seeking white votes, Governor Orval Faubus blocked them with National Guardsmen.',
    'Fifteen-year-old Elizabeth Eckford missed a phone warning and walked past bayonets and screaming mobs alone. <short pause> Soviet papers mocked America. After mobs beat Black reporters, President Eisenhower spoke on national TV.',
    'On 24 September 1957, Eisenhower took over Arkansas’s Guard and flew in 1,000 troops of the 101st Airborne. <short pause> Soldiers guarded the nine teens past angry crowds through the front doors.',
    'Inside school, white bullies kicked and spat on the pupils daily. <short pause> Ernest Green became Central High’s first Black graduate in May 1958. Soon after, Faubus shut all city high schools for a year.',
    'Compare both breakthroughs across Alabama and Arkansas. In Montgomery, 52,000 flyers and 381-day carpools crushed bus profits. <short pause> In Little Rock, world cameras forced Eisenhower to send 1,000 federal paratroopers.',
    'Neither city cured racism overnight. Yet both proved one clear lesson: reluctant presidents intervened fastest when local courage forced a crisis. <short pause> Next, college students stepped forward to speed up change.',
  ],
  l3_sit_ins_freedom_rides: [
    'Greensboro, North Carolina, 1960. Why did college students transform the pace of civil rights protest between 1960 and 1961?',
    'On 1 February 1960, four Black freshmen sat in neat coats at Woolworth’s whites-only lunch counter. <short pause> They stayed calmly until closing time. Within weeks, fifty thousand youths sat in across 55 Southern cities.',
    'Students read textbooks while angry crowds spilled food over them. <short pause> In Nashville, leader Diane Nash drilled strict non-violence. Pressured by boycotts and bad news, downtown stores opened counters in May 1960.',
    'Veteran organiser Ella Baker gathered 200 student leaders in Raleigh at Easter 1960. <short pause> She warned them against obeying one famous pastor. Instead, students founded SNCC to run bold campaigns themselves.',
    'Southern towns still ignored a 1960 court order banning segregated bus stations. <short pause> In May 1961, CORE leader James Farmer sent thirteen Black and white Freedom Riders south to test interstate terminals.',
    'Outside Anniston on 14 May 1961, Klansmen slashed tyres and threw a firebomb inside the bus. <short pause> Choking riders tumbled out onto grass. Next day in Birmingham, police stepped back as mobs beat them.',
    'Brutal news photos circled the globe before President Kennedy’s Vienna summit. Segregationists thought firebombs would halt the rides. <short pause> Instead, Diane Nash rushed fresh SNCC riders south, packing 300 prisoners into Parchman Farm.',
    'Robert Kennedy rushed marshals south and pressed federal transport regulators hard. <short pause> From 1 November 1961, an ICC order forced every interstate bus and rail depot to strip White and Colored signs.',
    'Weigh those twenty-two months from Greensboro to the ICC ban. Student sit-ins across 55 cities broke slow legal timetables. <short pause> Ella Baker’s SNCC and 300 jailed riders forced reluctant presidents to enforce federal law.',
    'Without passing one new law in Congress, fearless young activists opened lunch counters and bus depots. <short pause> Next, Dr King and local schoolchildren brought non-violent confrontation straight to Birmingham’s streets.',
  ],
  l4_birmingham_march_washington: [
    'Birmingham and Washington, 1963. How did schoolchildren, television cameras, and mass marches force a federal Civil Rights Act?',
    'After eighteen racist blasts, Birmingham was nicknamed Bombingham. In April 1963, pastor Fred Shuttlesworth and Martin Luther King Jr tested police chief Bull Connor. <short pause> Jailed on Good Friday, King wrote his Letter from Birmingham Jail, warning clergy that wait meant never.',
    'By late April, adult arrests slowed because parents feared losing their jobs. <short pause> SCLC leader James Bevel trained over 1,000 schoolchildren to march cleanly out of Sixteenth Street church on 2 May.',
    'Next day, Bull Connor turned police dogs and blast-strength water hoses on unarmed teenagers. <short pause> Front-page photos sickened millions worldwide. On 10 May 1963, city leaders agreed to integrate downtown counters.',
    'On 11 June 1963, federal guards moved Governor George Wallace from a university doorway. <short pause> That night, President Kennedy called civil rights a moral issue on TV—hours before a gunman murdered Medgar Evers.',
    'Union pioneer A. Philip Randolph and Bayard Rustin planned the 28 August March on Washington. <short pause> Some 250,000 Black and white citizens filled the National Mall demanding Jobs and Freedom.',
    'SNCC chairman John Lewis warned Kennedy’s bill still left Southern voters unprotected. <short pause> Then gospel star Mahalia Jackson urged Dr King on, and he inspired the world with I Have a Dream.',
    'Eighteen days later, Klan dynamite killed four girls in Birmingham’s Sixteenth Street church. After JFK died in Dallas, Lyndon Johnson broke an 83-day Senate block. <short pause> On 2 July 1964, he signed the Civil Rights Act.',
    'Trace that chain across 1963 and 1964. Birmingham’s children exposed segregation’s violence on evening television. <short pause> Then 250,000 marchers and national grief gave Johnson power to outlaw public segregation and job bias.',
    'The 2 July 1964 Civil Rights Act smashed Jim Crow across cafes, parks, and offices. <short pause> Yet across Mississippi and Alabama, white officials still locked Black citizens away from the ballot box.',
  ],
  l5_selma_voting_rights: [
    'Selma, Alabama, 1965. Why was winning the vote even harder than passing the 1964 Civil Rights Act?',
    'Cafes opened in 1964, yet only 6.7 per cent of Black Mississippians could vote. <short pause> White clerks set impossible literacy tests and printed applicants’ names so bosses could fire them.',
    'Ballots threatened white sheriffs and all-white juries directly. In June 1964, SNCC leader Bob Moses brought 1,000 volunteers south for Freedom Summer. <short pause> Days in, Klan police murdered Chaney, Goodman, and Schwerner.',
    'Thirty-seven churches burned that summer, yet sharecropper Fannie Lou Hamer described jail beatings on live television. <short pause> Next spring, Amelia Boynton invited Dr King to Selma, where just two per cent held votes.',
    'After troopers shot Jimmie Lee Jackson, John Lewis led 600 marchers onto Edmund Pettus Bridge on 7 March 1965. <short pause> Troopers charged with clubs and tear gas, cutting straight into Sunday night television.',
    'Outraged priests and citizens rushed to Selma even as Klansmen killed James Reeb and Viola Liuzzo. <short pause> On 15 March, President Johnson promised We Shall Overcome as troops guarded 25,000 marchers over fifty-four miles.',
    'On 6 August 1965, Johnson signed the Voting Rights Act. <short pause> It banned literacy tests overnight and sent federal registrars south, signing on 250,000 new Black voters within months.',
    'Selma voter Alice Irby still paid a three-dollar poll tax in January 1966. <short pause> Months later, Supreme Court judges struck poll taxes down, lifting Black voter numbers past sixty per cent.',
    'Follow that bitter climb from 1964 to 1966. White officials fought voting harder because ballots shifted local sheriffs and judges. <short pause> Yet Freedom Summer and Bloody Sunday turned television outrage into federal examiners.',
    'The 1965 Voting Rights Act rebuilt Southern democracy for millions. <short pause> Five days after it became law, flames over Watts proved Southern ballots could not cure northern poverty.',
  ],
  l6_malcolm_x_black_power: [
    'Washington and Harlem, 1964 to 1968. Why did many Black Americans challenge non-violence after 1965?',
    'Former Nation of Islam speaker Malcolm X held up Muhammad Speaks warning that freedom could not wait. <short pause> Growing up amid Michigan terror, he preached Black pride and self-defence by any means necessary.',
    'In his 1964 speech The Ballot or the Bullet, he backed Black-owned businesses and self-respect. <short pause> After visiting Mecca and leaving his old group, gunmen shot him dead in February 1965.',
    'Outside the South, de facto segregation worked through housing, jobs, and rough policing. <short pause> Six days after the Voting Rights Act, Watts burned in Los Angeles. Riots swept over 150 cities before the Kerner Report.',
    'Young Southern workers lost patience too. On 6 June 1966, a sniper shot James Meredith on Mississippi’s Highway 51. <short pause> Continuing the march in Greenwood, SNCC leader Stokely Carmichael launched chants of Black Power.',
    'In October 1966 in Oakland, students Huey Newton and Bobby Seale formed the Black Panther Party. <short pause> Wearing black berets, Panthers carried law books and legal guns to watch police arrests.',
    'Their Ten-Point Plan demanded decent homes, fair trials, and good jobs. <short pause> Across cities, Panthers ran clinics and Free Breakfast clubs for children while FBI chief Hoover launched secret raids.',
    'Dr King also fought Chicago slums and opposed Vietnam war spending. <short pause> Backing Memphis dustmen carrying I AM A MAN signs, King was shot dead on 4 April 1968. Days later, Congress passed the Fair Housing Act.',
    'Weigh those turbulent four years from 1964 to 1968. Southern laws could not fix northern redlining, slums, or harsh policing. <short pause> Malcolm X and Black Power turned frustration into pride and community aid.',
    'By 1968, Black Power had split older allies and worried white voters, while King’s Poor People’s Campaign stalled. <short pause> Next, we cross the Atlantic to trace how civil rights connected Britain and the world.',
  ],
  l7_global_protest_bristol_mexico: [
    'Bristol and London, 1963 to 1968. How did US Civil Rights inspire and connect with protest beyond America?',
    'Post-war Britain had no written Jim Crow laws, and Windrush newcomers held full British citizenship. <short pause> Yet an unwritten colour bar hung No Coloureds signs and blocked jobs. In 1958, Notting Hill mob attacks broke out.',
    'Deported from America in 1955, Trinidadian journalist Claudia Jones settled in London. <short pause> She launched the West Indian Gazette. In 1959, she staged Britain’s first indoor Caribbean carnival to unite communities.',
    'In April 1963, youth worker Paul Stephenson booked Guy Bailey a Bristol bus interview. <short pause> Bus bosses cancelled his slot the moment they heard he was Black.',
    'Rosa Parks inspired a four-month boycott led by Stephenson, Roy Hackett, and Owen Henry. Students and MP Tony Benn backed them. <short pause> Bristol dropped its ban on 28 August 1963, the exact day Dr King spoke in Washington.',
    'Sikh conductor Raghbir Singh became Bristol’s first non-white bus worker in September 1963. <short pause> In late 1964, Dr King stopped in London. He urged Black and Asian Britons to unite behind CARD.',
    'Backed by Bristol and CARD, Prime Minister Harold Wilson passed Britain’s 1965 Race Relations Act. It banned bias in public places. <short pause> In 1968, a second Act outlawed bias in jobs and housing.',
    'Ideas flowed both ways across the Atlantic. Nine days before his February 1965 murder, Malcolm X visited Smethwick and backed Indian and Caribbean families. <short pause> On 16 October 1968 in Mexico City, Tommie Smith, John Carlos, and Australian Peter Norman stood for human rights.',
    'Consider all seven enquiries from 1954 to 1968. Rosa Parks clearly inspired Bristol, and Dr King’s visit sparked CARD. <short pause> Yet Claudia Jones, Indian Workers’ Associations, and British youth acted from home-grown anti-colonial roots.',
    'From Topeka schools and Selma’s bridge to Notting Hill and Bristol, ordinary people bent unjust laws. <short pause> Together, their local courage forged a two-way global struggle for human dignity.',
  ],
};

function applyCivilRightsPhonetics(raw) {
  let t = String(raw || '');

  // Preserve pause tags cleanly
  t = t.replace(/<short pause>/gi, ' @@SHORTPAUSE@@ ');

  // Pre-expand multi-year/day spans and ordinals cleanly before date normalizer
  t = t
    .replace(/\b1954[–-]1955\b/g, 'nineteen fifty-four to nineteen fifty-five')
    .replace(/\b1954\s+to\s+1955\b/g, 'nineteen fifty-four to nineteen fifty-five')
    .replace(/\b1955\s+to\s+1957\b/g, 'nineteen fifty-five to nineteen fifty-seven')
    .replace(/\b1960\s+to\s+1961\b/g, 'nineteen sixty to nineteen sixty-one')
    .replace(/\b1963\s+to\s+1968\b/g, 'nineteen sixty-three to nineteen sixty-eight')
    .replace(/\b1964\s+to\s+1968\b/g, 'nineteen sixty-four to nineteen sixty-eight')
    .replace(/\b1964\s+to\s+1966\b/g, 'nineteen sixty-four to nineteen sixty-six')
    .replace(/\b1954\s+to\s+1968\b/g, 'nineteen fifty-four to nineteen sixty-eight');

  // British spoken ordinal dates (e.g. "17 May 1954" -> "the seventeenth of May 1954")
  t = expandBritishDatesForSpeech(t);

  // Spoken numbers, figures, decimals & route numbers
  t = t
    .replace(/\b6\.7\s+per\s+cent\b/gi, 'six point seven per cent')
    .replace(/\b250,000\b/g, 'two hundred and fifty thousand')
    .replace(/\b52,000\b/g, 'fifty-two thousand')
    .replace(/\b1,000\b/g, 'one thousand')
    .replace(/\b381-day\b/gi, 'three hundred and eighty-one day')
    .replace(/\b381\b/g, 'three hundred and eighty-one')
    .replace(/\b300\b/g, 'three hundred')
    .replace(/\b200\b/g, 'two hundred')
    .replace(/\b150\b/g, 'one hundred and fifty')
    .replace(/\b101st\b/g, 'Hundred and First')
    .replace(/\b101\b/g, 'one hundred and one')
    .replace(/\b83-day\b/gi, 'eighty-three day')
    .replace(/\b9[–-]0\b/g, 'nine to zero')
    .replace(/\bBus 2857\b/g, 'Bus twenty-eight fifty-seven')
    .replace(/\bRow 5\b/g, 'Row five')
    .replace(/\bHighway 51\b/g, 'Highway fifty-one')
    .replace(/\b16th\b/g, 'Sixteenth');

  const pairs = [
    // Legal titles, initials & acronyms
    [/\bv\.\s+/g, 'versus '],
    [/\bU\.S\.\s*/g, 'U S '],
    [/\bUS\b/g, 'U S'],
    [/\bA\.\s*Philip\s+Randolph\b/g, 'A Philip Randolph'],
    [/\bJ\.\s*W\.\s*Milam\b/g, 'J W Milam'],
    [/\bE\.\s*D\.\s*Nixon\b/g, 'E D Nixon'],
    [/\bDr\.?\s+/g, 'Doctor '],
    [/\bJr\.?(?=[,\s.]|$)/g, 'Junior'],
    [/\bNAACP\b/g, 'N double-A C P'],
    [/\bSNCC\b/g, 'Snick'],
    [/\bSCLC\b/g, 'S C L C'],
    [/\bCORE\b/g, 'Core'],
    [/\bICC\b/g, 'I C C'],
    [/\bKKK\b/g, 'K K K'],
    [/\bFBI\b/g, 'F B I'],
    [/\bCARD\b/g, 'Card'],
    [/\bMP\b/g, 'M P'],
    [/\bTV\b/g, 'T V'],
    [/\bJFK\b/g, 'J F K'],
    [/\bLBJ\b/g, 'L B J'],
    [/\bBrown II\b/g, 'Brown Two'],
    [/\bProject C\b/g, 'Project C'],
    [/\bI AM A MAN\b/g, 'I am a man'],

    // Historical & British/South Asian/Latin pronunciations
    [/\bde jure\b/gi, 'day joor-ay'],
    [/\bde facto\b/gi, 'day fak-toe'],
    [/\bOrval Faubus\b/g, 'Or-vul Faw-bus'],
    [/\bFaubus\b/g, 'Faw-bus'],
    [/\bJo Ann Robinson\b/g, 'Joe Ann Robinson'],
    [/\bBayard Rustin\b/g, 'By-erd Rustin'],
    [/\bSmethwick\b/g, 'Smeth-ik'],
    [/\bRaghbir Singh\b/g, 'Rag-beer Sing'],
    [/\bClaudia Jones\b/g, 'Claw-dee-ah Jones'],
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
  if (!Array.isArray(spec.lessons) || spec.lessons.length !== 7) {
    throw new Error(`Expected 7 lessons in us_civil_rights.json, found ${spec.lessons?.length}`);
  }

  const badBeats = [];
  const deicticRe =
    /\b(zoom|drop\s+your\s+gaze|move\s+in|move\s+close|look\s+closely|look\s+at|look\s+up|look\s+left|look\s+right|look\s+back|look\s+into|pull\s+back|step\s+back|inspect|notice|watch\s+these|shown\s+here|seen\s+here|captured\s+right\s+here|standing\s+here|here\s+on\s+the|this\s+photo|this\s+poster|this\s+postcard|this\s+placard|this\s+decree|this\s+card|this\s+sheet|this\s+painting|this\s+statute|this\s+printed)\b/i;

  spec.lessons.forEach((lesson, lIdx) => {
    const lid = lesson.lessonId;
    const rewritten = BEATS_BY_LESSON[lid];
    if (!rewritten || rewritten.length !== lesson.beats.length) {
      throw new Error(`Beat mismatch for ${lid}: got ${rewritten?.length}, expected ${lesson.beats.length}`);
    }

    if (COVER_FIXES[lid] && lesson.cover) {
      lesson.cover = { ...lesson.cover, ...COVER_FIXES[lid] };
    }
    if (GRAPHICS_BY_LESSON[lid]) {
      lesson.graphics = GRAPHICS_BY_LESSON[lid];
    }

    // Cast A (rev_female_modern_gb + rev_male_northern_gb): Part 1 (lIdx 0..3)
    // Cast B (rev_female_scottish_gb + rev_male_modern_gb): Part 2 (lIdx 4..6)
    const useCastA = lIdx <= 3;
    const femaleKey = useCastA ? 'rev_female_modern_gb' : 'rev_female_scottish_gb';
    const maleKey = useCastA ? 'rev_male_northern_gb' : 'rev_male_modern_gb';

    const gIdxMap = GRAPHIC_IDX_BY_LESSON[lid] || [];
    const vFixes = BEAT_VISUAL_FIXES[lid] || {};

    lesson.beats = lesson.beats.map((b, bIdx) => {
      const isFemale = bIdx === 0 || bIdx % 2 === 1;
      const voiceKey = isFemale ? femaleKey : maleKey;
      const speaker = isFemale ? 'Presenter A' : 'Presenter B';
      const style = HISTORYSTEP_REVISION_VOICES[voiceKey].style;
      const text = rewritten[bIdx];
      const ttsText = applyCivilRightsPhonetics(text);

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
        graphicIdx: Number.isInteger(gIdxMap[bIdx]) ? gIdxMap[bIdx] : b.graphicIdx,
        pauseBeforeSec: bIdx === 0 ? 0.12 : 0.08,
        pauseAfterSec: bIdx === lesson.beats.length - 1 ? 1.5 : 0.16,
        text,
        ttsText,
      };

      // Clear any stale midImage fields before applying verified visual fixes
      delete nextBeat.midImage;
      delete nextBeat.midAtFrac;
      delete nextBeat.midCaption;
      delete nextBeat.midSourceTag;
      delete nextBeat.midSourceMeta;
      delete nextBeat.driftScale;

      const fx = vFixes[bIdx];
      if (fx) {
        if (fx.image !== undefined) nextBeat.image = fx.image;
        if (fx.caption !== undefined) nextBeat.caption = fx.caption;
        if (fx.sourceTag !== undefined) nextBeat.sourceTag = fx.sourceTag;
        if (fx.sourceMeta !== undefined) nextBeat.sourceMeta = fx.sourceMeta;
        if (fx.scale !== undefined) nextBeat.scale = fx.scale;
        if (fx.driftScale !== undefined) nextBeat.driftScale = fx.driftScale;
        if (fx.originX !== undefined) nextBeat.originX = fx.originX;
        if (fx.originY !== undefined) nextBeat.originY = fx.originY;
        if (fx.isPullBack !== undefined) nextBeat.isPullBack = fx.isPullBack;
        if (fx.midImage !== undefined) nextBeat.midImage = fx.midImage;
        if (fx.midAtFrac !== undefined) nextBeat.midAtFrac = fx.midAtFrac;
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
  console.log('📊 US Civil Rights (7-Lesson KS3) Cinema Readability Stats:', stats);
  spec.lessons.forEach((l) => {
    const ls = measureReadability(l.beats.map((b) => b.text).join(' '));
    console.log(
      `  ${l.lessonId.padEnd(34)} | avgW/s: ${String(ls.avgWps).padEnd(4)} | maxSent: ${String(ls.maxSentWords).padEnd(2)} | RA: ${ls.readingAge}`,
    );
    if (ls.maxSentWords > 22) {
      badBeats.push(`${l.lessonId}: maxSentWords=${ls.maxSentWords} (>22 KS3 target)`);
    }
    if (ls.readingAge > 13.5) {
      badBeats.push(`${l.lessonId}: readingAge=${ls.readingAge} (>13.5 KS3 target)`);
    }
  });

  if (badBeats.length) {
    throw new Error(`KS3 Readability target violations:\n  - ${badBeats.join('\n  - ')}`);
  }
  if (stats.avgWps > 13.5 || stats.maxSentWords > 22 || stats.readingAge > 13.5) {
    throw new Error(
      `KS3 Readability target failed: avgWps=${stats.avgWps} (<=13.5), maxSent=${stats.maxSentWords} (<=22), RA=${stats.readingAge} (<=13.5)`,
    );
  }

  fs.writeFileSync(SPEC_PATH, JSON.stringify(spec, null, 2) + '\n', 'utf8');
  console.log('\n✅ Saved updated 70-beat US Civil Rights Cinema JSON (Cast A Part 1 l01-l04 & Cast B Part 2 l05-l07).');
}

main();
