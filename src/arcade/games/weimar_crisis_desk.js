/**
 * Weimar Crisis Desk (1918–1933) — HistoryStep v4 Gold Standard
 * Distanced Disciplinary Role: Chancellery Archive Analyst / Parliamentary Clerk
 *
 * Ethical Tier 2 Guardrails:
 *   - Analytical, sober tone throughout; no first-person victim/perpetrator roles.
 *   - No celebratory fanfare, bomb sounds, or score-penalty fail-states.
 *   - Bread Price, Unemployment, and Article 48 decrees are non-punitive historical indicators.
 *
 * Canonical Alignment:
 *   - Edexcel GCSE Weimar & Nazi Germany (`data/weimar_nazi_germany.json`)
 *   - AQA GCSE Germany (`data/aqa_germany.json`)
 */

import { arcadeAudio } from '../arcade_audio.js';
import { PeriodChamberMusic } from './period_chamber_music.js';
import { generateQuestionId, recordQuestionResult } from '../../storage.js';
import {
  renderEscapeBrandBarHTML,
  renderEscapeA11yToolbarHTML,
  bindEscapeA11yDelegation,
  renderTaskDirectiveBannerHTML,
  renderHistoricalCaseFileHTML,
  renderAtmosphericCinemaHTML,
  createEscapeCinemaVoicePlayer,
  renderGlossaryTermHTML,
  createSoftPacingTimer,
  renderSoftPacingClockHTML,
  createDiagnosticCooldown,
  renderDiagnosticCooldownHTML,
  createThreeTierHintController,
  renderThreeTierHintPanelHTML,
  renderAutomatedSelfDebriefHTML,
  bindAutomatedSelfDebrief,
  parseEscapePreviewParams,
  createDoorwayPushController,
  renderDoorwayPushBannerHTML,
} from '../../interactive_labs/escape_room_brand.js';
import { createEscapeRoomAmbience } from '../../interactive_labs/escape_room_ambience.js';

const STORAGE_KEY = 'hh_er_weimar_v4_state';
const VERIFICATION_PHRASE = 'ARTICLE 48 AND DEPRESSION HOLLOWED WEIMAR DEMOCRACY';
const VERIFICATION_SLOT_LABEL = 'WEIMAR GERMANY (1918–1933)';

const GLOSSARY = {
  article48: [
    'Article 48',
    'An emergency clause in the Weimar Constitution. It let the President pass laws as decrees without a Reichstag vote.',
  ],
  pr: [
    'Proportional Representation',
    'A voting system giving parties seats matching their exact vote share. It created fair results but weak, short-lived coalitions.',
  ],
  freikorps: [
    'Freikorps',
    'Armed bands of ex-soldiers formed after 1918. They hated the Republic and crushed left-wing uprisings.',
  ],
  passiveResistance: [
    'Passive Resistance',
    'A peaceful strike ordered in 1923. Ruhr workers stopped mining coal for occupying French and Belgian troops.',
  ],
  rentenmark: [
    'Rentenmark',
    'A temporary currency launched in November 1923. Its limited supply was backed by German land and factories.',
  ],
  dawesPlan: [
    'Dawes Plan',
    'A 1924 deal lowering yearly reparations and bringing 800 million gold marks in US loans to Germany.',
  ],
  locarno: [
    'Locarno Treaties',
    '1925 agreements where Germany accepted its western borders with France and Belgium peacefully.',
  ],
  youngPlan: [
    'Young Plan',
    'A 1929 deal cutting reparations from £6.6 billion to £2 billion and stretching payments to 1988.',
  ],
  reparations: [
    'Reparations',
    'War damages Germany had to pay Allied countries under the 1919 Treaty of Versailles.',
  ],
  hyperinflation: [
    'Hyperinflation',
    'Extreme, rapid price rises when printed money loses trust. By autumn 1923, bread cost 200 billion marks.',
  ],
  putsch: [
    'Putsch',
    'A sudden, armed attempt to overthrow a government by force, such as in Berlin (1920) or Munich (1923).',
  ],
  coalition: [
    'Coalition',
    'A government formed when several political parties join together to reach a majority in parliament.',
  ],
  diktat: [
    'Diktat',
    'A dictated peace forced on a defeated country without negotiation. Germans used this word for the Treaty of Versailles.',
  ],
  reichswehr: [
    'Reichswehr',
    'Germany’s regular army under the Weimar Republic. Versailles capped it at 100,000 troops.',
  ],
  meinKampf: [
    'Mein Kampf',
    'Hitler’s 1924 book dictated at Landsberg Fortress. It set out his racial ideas and plans for expansion.',
  ],
};

function g(key) {
  const entry = GLOSSARY[key];
  return entry ? renderGlossaryTermHTML(entry[0], entry[1]) : '';
}

const WEIMAR_PROLOGUE = [
  {
    voClip: 'weimar_pro_1',
    credit: 'ARCHIVE BRIEFING • BERLIN, NOVEMBER 1918',
    heading: 'Birth of a Fragile Republic',
    img: '/images/upgraded/gcse-p3/weimar_l01_banner_berlin_revolution_1918.jpg',
    alt: 'November 1918 Berlin street crowd carrying banner supporting the Ebert-Scheidemann government',
    caption:
      'Berlin, November 1918 • Crowds rally for the Ebert–Scheidemann government after the Kaiser abdicated.',
    vignette: 'gold',
    narration: () =>
      `Berlin, November 1918. Out of war, hunger, and the Kaiser’s abdication, the Weimar Republic begins. It brings ${g('pr')}, votes for women, and emergency ${g('article48')}.`,
  },
  {
    voClip: 'weimar_pro_2',
    credit: 'VERSAILLES, PUTSCHES & ECONOMIC SHOCK • 1919–1929',
    heading: 'Tested From Left and Right',
    img: '/images/gw_berlin_reichstag_protest_1919.jpg',
    alt: 'Mass demonstration outside the Berlin Reichstag protesting the Treaty of Versailles on 15 May 1919',
    caption:
      'Berlin Reichstag, 15 May 1919 • Mass protest against the Treaty of Versailles.',
    vignette: 'crimson',
    narration: () =>
      `Attacks came from Spartacists, ${g('freikorps')}, and Nazis, alongside ${g('hyperinflation')} and the 1929 Crash. Review five Chancellery files to explain how this republic survived 1923 yet fell in 1933.`,
  },
];

const WEIMAR_EPILOGUE = [
  {
    voClip: 'weimar_end_1',
    credit: 'ARCHIVE CONCLUSION 1 OF 2 • JANUARY–MARCH 1933',
    heading: 'Hollowed Out From Within',
    img: '/images/hitler_hindenburg_1933.jpg',
    alt: 'Chancellor Adolf Hitler bowing as he shakes hands with Reich President Paul von Hindenburg in March 1933',
    caption:
      'Potsdam Day, 21 March 1933 • Appointed Chancellor Adolf Hitler greets President Paul von Hindenburg.',
    vignette: 'crimson',
    narration: () =>
      `30 January 1933. Weimar democracy did not fall to an armed ${g('putsch')}. Six million jobless citizens, ${g('article48')} decrees, and Von Papen’s backstairs deal with Hindenburg opened the door legally.`,
  },
  {
    voClip: 'weimar_end_2',
    credit: 'ARCHIVE CONCLUSION 2 OF 2 • HISTORICAL VERDICT',
    heading: 'From Fragile Recovery to Collapse',
    img: '/images/upgraded/gcse-p3/weimar_l03_banner_locarno_treaties_1925.jpg',
    alt: 'Foreign Minister Gustav Stresemann with European statesmen at the Locarno Conference in October 1925',
    caption:
      'Locarno Conference, October 1925 • Gustav Stresemann rebuilt respect abroad, yet warned recovery rested on short-term US loans.',
    vignette: 'gold',
    narration: () =>
      `From the ${g('rentenmark')} and ${g('dawesPlan')} to Brüning’s decrees and Hitler’s appointment, every file connects. Open your Historian’s Case Report to review the full chain.`,
  },
];

const CRISIS_DOSSIERS = [
  {
    id: 'kapp_1920',
    year: 'MARCH 1920',
    shortTab: '1. Kapp 1920',
    title: 'File 1: The Kapp Putsch in Berlin',
    breadPrice: '1.20 Marks',
    breadAlert: false,
    unemployed: '0.4m',
    plateImg: '/images/gw_berlin_reichstag_protest_1919.jpg',
    plateAlt: 'Huge crowd gathered outside the Berlin Reichstag protesting the Treaty of Versailles, May 1919',
    plateCaption:
      'Archival Plate • Protest outside the Berlin Reichstag against Versailles army and border terms (15 May 1919).',
    clueX: 50,
    clueY: 78,
    clueBtnLabel: 'Zoom Reichstag Caption (2.4×)',
    clueVisual:
      'White German caption along the bottom reads "Massendemonstration gegen den Gewaltfrieden" — against the dictated peace.',
    clueInsightHTML: () =>
      `Anger at the Versailles ${g('diktat')} turned many officers against Weimar. Soldiers refused to fire on right-wing rebels, so Berlin workers had to defend the Republic.`,
    taskWhat:
      'Step 1: Zoom the crowd caption (2.4×). Step 2: Pick both the right policy response AND the structural weakness this crisis exposed.',
    taskWhyHTML: () =>
      `Berlin had already seen armed clashes in 1919. Now President Ebert faced a fresh threat from right-wing ${g('freikorps')} troops.`,
    caseRecordTitle: '1920 General Strike & Army Bias',
    caseRecordSummary:
      'Von Seeckt refused to shoot Freikorps rebels; Berlin workers stopped the coup in four days.',
    briefHTML: () =>
      `ARCHIVE SUMMARY • CLASSROOM BRIEFING (not an original telegram): Wolfgang Kapp and General von Lüttwitz lead 5,000 armed ${g('freikorps')} troops into Berlin. They oppose Versailles army cuts of 100,000 men. General von Seeckt of the ${g('reichswehr')} tells President Ebert: “Reichswehr does not fire upon Reichswehr.”`,
    art48NoteHTML: () =>
      `If Ebert tried using ${g('article48')} alone, decrees mean nothing without loyal soldiers to enforce them. Weimar needed mass civilian backing in Berlin while also showing how fragile its constitution remained.`,
    policyPrompt: 'Step 2A — Which policy response ended the Kapp Putsch?',
    policyOptions: [
      {
        label: 'Order the 100,000-man Reichswehr to open fire on the Freikorps.',
        correct: false,
      },
      {
        label: 'Hand control of Berlin straight to Wolfgang Kapp without resistance.',
        correct: false,
      },
      {
        label: 'Call a Berlin General Strike to cut water, gas, power, and trams.',
        correct: true,
      },
    ],
    factorPrompt: 'Step 2B — Which structural weakness did March 1920 expose?',
    factorOptions: [
      {
        label: 'Proportional Representation barred trade unions from voting in Berlin.',
        correct: false,
      },
      {
        label: 'Disloyal army leaders refused to defend democracy against the Right.',
        correct: true,
      },
      {
        label: 'The Ruhr occupation wiped out middle-class savings before March 1920.',
        correct: false,
      },
    ],
    wrongPolicyMsg:
      'Check General von Seeckt’s telegram again. Regular troops refused to fire on fellow ex-soldiers, so only civilian workers could stop Kapp.',
    wrongFactorMsg:
      'Check the date and evidence carefully: Proportional Representation did not stop unions voting, and the Ruhr crisis came in 1923. Look at who refused orders in March 1920.',
    wrongBothMsg:
      'Re-read both the caption clue and telegram. Army refusal forced workers to shut down water, gas, power, and trams for four days.',
    verdictHeadline: 'File Verified: Civilian Action Defeated an Armed Coup',
    verdictText:
      'Berlin workers shut off water, gas, power, and trams. Kapp fled to Sweden after four days, though the army remained disloyal.',
    examNote:
      'The Kapp Putsch proved Weimar relied on trade-union workers while the Reichswehr and right-wing judges sympathised with anti-Weimar nationalists.',
    aoTag: 'AO1 / AO2',
    lockerSubstantive:
      'Kapp and 5,000 Freikorps seized Berlin (March 1920). Von Seeckt refused to act, so a Berlin General Strike defeated the putsch in four days.',
    lockerDisciplinary:
      'Comparing 1919 Spartacists with 1920 Kapp reveals asymmetric army loyalty rather than equal rule of law.',
    hints: {
      tier1:
        'Read General von Seeckt’s telegram. If regular troops refuse to shoot, ask which Berlin city services workers could shut off instead.',
      tier2:
        'Flip ONLY the civilian shutdown switches (leave army gunfire and surrender OFF). Then match the structural weakness in Step 2B.',
      tier3:
        'Toggle ON Power Stations, Water Works, and Trams & Rail (leave Army & Surrender OFF). Step 2B is disloyal army leadership refusing to defend Weimar.',
    },
  },
  {
    id: 'ruhr_1923',
    year: '1923',
    shortTab: '2. Ruhr 1923',
    title: 'File 2: Ruhr Occupation & Hyperinflation',
    breadPrice: '200 billion Marks',
    breadAlert: true,
    unemployed: '1.5m',
    plateImg: '/images/upgraded/gcse-p3/weimar_l02_b4_hyperinflation_berlin_bread_1923.jpg',
    plateAlt: 'October 1923 Berliners thrusting thick bundles of paper Reichsmarks toward a baker’s wagon to buy rye bread',
    plateCaption:
      'Archival Plate • Berliners pass thick wads of paper marks to a bread wagon during hyperinflation (October 1923).',
    clueX: 55,
    clueY: 48,
    clueBtnLabel: 'Zoom Bread Wagon & Notes (2.4×)',
    clueVisual:
      'Outstretched hands lift thick folded bundles of paper notes up to the baker just to buy one loaf of rye bread.',
    clueInsightHTML: () =>
      `Printing unbacked cash destroyed trust in the mark. Ending ${g('passiveResistance')} and capping money supply were both needed to restore value.`,
    taskWhat:
      'Step 1: Zoom the cash bundles at the bread wagon (2.4×). Step 2: Select Gustav Stresemann’s rescue package AND the long-term scar it left behind.',
    taskWhyHTML: () =>
      `During 1923, ${g('hyperinflation')} sent everyday prices spiralling and shook public faith in the young Republic.`,
    caseRecordTitle: 'Nov 1923 Rentenmark & Savings Scars',
    caseRecordSummary:
      'Stresemann halted passive resistance and issued the Rentenmark, later followed by the Reichsmark (1924).',
    briefHTML: () =>
      `ARCHIVE SUMMARY • CLASSROOM BRIEFING: In January 1923, 60,000 French and Belgian troops entered the Ruhr after missed coal payments. Chancellor Cuno backed ${g('passiveResistance')} and printed extra notes. ${g('hyperinflation')} followed. Gustav Stresemann took office in August 1923.`,
    art48NoteHTML: () =>
      `Stresemann did use ${g('article48')} powers in late 1923 to speed economic decrees through crisis deadlock. It stabilised prices quickly, yet reinforced the habit of bypassing parliament under pressure.`,
    policyPrompt: 'Step 2A — Which package stabilised Germany’s currency in 1923–1924?',
    policyOptions: [
      {
        label: 'End passive resistance (Sept 1923), launch the Rentenmark (Nov 1923), then the Reichsmark (1924).',
        correct: true,
      },
      {
        label: 'Print bigger banknotes faster so every worker holds millions.',
        correct: false,
      },
      {
        label: 'Order the 100,000-man army to attack French troops in the Ruhr.',
        correct: false,
      },
    ],
    factorPrompt: 'Step 2B — What deeper vulnerability did this crisis leave behind?',
    factorOptions: [
      {
        label: 'Bavarian judges gave Hitler a lenient prison sentence in early 1924.',
        correct: false,
      },
      {
        label: 'Wall Street investors cancelled Dawes Plan loans in September 1923.',
        correct: false,
      },
      {
        label: 'Versailles limits left Weimar weak, and wiped-out savings broke middle-class trust.',
        correct: true,
      },
    ],
    wrongPolicyMsg:
      'Printing extra cash caused the crisis shown in the bread wagon photo. Check what Stresemann stopped in September and introduced in November 1923.',
    wrongFactorMsg:
      'The Dawes Plan started in 1924 and the Munich trial came later. Focus on how Versailles limits and vanished savings affected ordinary Weimar families.',
    wrongBothMsg:
      'Look at the bundles of paper money. Germany could not fight France militarily, so Stresemann ended the strike and replaced the currency.',
    verdictHeadline: 'File Verified: Currency Stabilised, Trust Damaged',
    verdictText:
      'Ending passive resistance reopened Ruhr mines. The limited Rentenmark (Nov 1923) and Reichsmark (1924) restored prices, yet savers remembered their losses.',
    examNote:
      'Hyperinflation wiped out middle-class savings and pensions while letting some borrowers clear debts cheaply. That bitter memory later helped extremists.',
    aoTag: 'AO1 / AO2',
    lockerSubstantive:
      'Franco-Belgian Ruhr occupation (Jan 1923) plus passive resistance triggered hyperinflation. Stresemann halted the strike (Sept) and launched the Rentenmark (Nov 1923) and Reichsmark (1924).',
    lockerDisciplinary:
      'Distinguish immediate stabilisation (new currency worked) from long-term consequence (damaged middle-class faith in democracy).',
    hints: {
      tier1:
        'Look at how much paper buys one loaf. Ask which step came FIRST in September 1923 before any new currency could work.',
      tier2:
        'Ignore printing more notes or attacking France (Versailles capped Germany’s army at 100,000). Order Sept 1923 → Nov 1923 → 1924.',
      tier3:
        'Place in order: End Passive Resistance (Sept 1923) → Launch Limited Rentenmark (Nov 1923) → Introduce Permanent Reichsmark (1924). Step 2B is Versailles limits and lost middle-class savings.',
    },
  },
  {
    id: 'munich_1923',
    year: '8–9 NOV 1923',
    shortTab: '3. Munich 1923',
    title: 'File 3: Munich Beer Hall Putsch & Trial',
    breadPrice: '~100–200bn Marks',
    breadAlert: true,
    unemployed: '1.2m',
    plateImg: '/images/upgraded/gcse-p3/weimar_l06_banner_munich_nsdap_march_nov1923.jpg',
    plateAlt: 'Bavarian and Imperial officers reviewing marching SA stormtroopers in Munich on 4 November 1923 (Münchner Trauertag)',
    plateCaption:
      'Archival Plate • Bavarian/Imperial officers reviewing marching SA stormtroopers in Munich (4 Nov 1923, Münchner Trauertag), five days before the Putsch was crushed.',
    clueX: 22,
    clueY: 55,
    clueBtnLabel: 'Zoom Bavarian Officers (2.4×)',
    clueVisual:
      'Bavarian/Imperial officers review and salute marching SA stormtroopers on 4 Nov 1923 — showing how right-wing sympathy initially sheltered the Nazis before police crushed the Putsch on 9 Nov.',
    clueInsightHTML: () =>
      `Right-wing sympathy sheltered the Nazis before 8–9 November, yet once released, Bavarian leaders stayed loyal and police halted the march. Friendly conservative judges then turned Hitler’s treason trial into publicity.`,
    taskWhat:
      'Step 1: Zoom the Bavarian officers watching from the pavement (2.4×). Step 2: Select BOTH the real outcome AND the structural weakness this crisis exposed.',
    taskWhyHTML: () =>
      `The ${g('putsch')} in Munich ended quickly, yet events in the courtroom shaped how nationalist groups changed tactics after 1924.`,
    caseRecordTitle: '1924 Landsberg Trial & Ballot Strategy',
    caseRecordSummary:
      'Judge Neithardt gave Hitler a five-year sentence (nine months served), prompting a shift to legal elections.',
    briefHTML: () =>
      `ARCHIVE SUMMARY • CLASSROOM BRIEFING: Hitler, General Ludendorff, and 600 SA men seized the Bürgerbräukeller on 8 November 1923. They pressed state leaders Kahr, Lossow, and Seisser to back a march on Berlin. Armed police broke up the march the next day. At his 1924 treason trial, sympathetic Judge Georg Neithardt sentenced Hitler to 5 years (serving ~9 months in Landsberg, where he wrote Mein Kampf), prompting the 1926 Bamberg shift to legal elections.`,
    art48NoteHTML: () =>
      `President Ebert had placed Bavaria under emergency ${g('article48')} powers after the coup attempt. Police stopped the violence, yet Weimar courts stayed outside democratic control.`,
    policyPrompt: 'Step 2A — What actually happened after police broke up the march?',
    policyOptions: [
      {
        label: 'Strict judges locked Hitler away for life without books or visitors.',
        correct: false,
      },
      {
        label: 'A light sentence let Hitler write Mein Kampf and switch to legal elections (Bamberg 1926).',
        correct: true,
      },
      {
        label: 'General Lossow joined the SA and seized Berlin in November 1923.',
        correct: false,
      },
    ],
    factorPrompt: 'Step 2B — Which structural weakness helped extremist movements recover after 1924?',
    factorOptions: [
      {
        label: 'Right-wing judicial bias punished anti-Weimar treason leniently.',
        correct: true,
      },
      {
        label: 'Hyperinflation stayed unsolved after the Rentenmark launched in 1924.',
        correct: false,
      },
      {
        label: 'Von Seeckt’s army joined the SA march and refused to leave Munich.',
        correct: false,
      },
    ],
    wrongPolicyMsg:
      'Check the date and trial record. Kahr and Lossow stayed loyal to the state, and Judge Georg Neithardt gave Hitler a very light sentence.',
    wrongFactorMsg:
      'The Rentenmark stabilised prices in late 1923, and the army did not join the SA march. Focus on who decided Hitler’s punishment in February 1924.',
    wrongBothMsg:
      'Armed force failed on 9 November. The lasting damage came from sympathetic judges giving Hitler nine months and a nationwide press platform.',
    verdictHeadline: 'File Verified: Short-Term Failure, Strategic Pivot',
    verdictText:
      'Judge Neithardt jailed Hitler in Landsberg for roughly nine months, where he dictated Mein Kampf. After the 1926 Bamberg Conference, Nazis chased votes instead of coups.',
    examNote:
      'For 12- and 16-mark questions, balance short-term defeat (zero army support) against long-term gains (trial publicity, Mein Kampf, and the legal ballot strategy).',
    aoTag: 'AO2 / AO4',
    lockerSubstantive:
      'Hitler and Ludendorff targeted Kahr, Lossow, and Seisser at the Bürgerbräukeller (8–9 Nov 1923). Judge Neithardt gave Hitler ~9 months, leading to Mein Kampf and Bamberg (1926).',
    lockerDisciplinary:
      'Short-term failure and long-term turning point can exist together in the same event.',
    hints: {
      tier1:
        'Check each claim against the 8–9 November record. Look at the Bavarian officers standing apart on the left of the 4 Nov photo.',
      tier2:
        'Three of the four trial statements are historically true; one falsely claims the German army joined Hitler’s march on Berlin.',
      tier3:
        'Stamp Claims 1, 3, and 4 as Verified and Claim 2 (Lossow & army joining) as Myth. Step 2B is right-wing judicial bias treating treason leniently.',
    },
  },
  {
    id: 'golden_1924',
    year: '1924–1929',
    shortTab: '4. Recovery 1924–29',
    title: 'File 4: Recovery or “Dancing on a Volcano”?',
    breadPrice: '0.85 Reichsmark',
    breadAlert: false,
    unemployed: '1.3m',
    plateImg: '/images/upgraded/gcse-p3/weimar_l03_banner_locarno_treaties_1925.jpg',
    plateAlt: 'German delegation including Chancellor Hans Luther and Foreign Minister Gustav Stresemann at Hotel Esplanade, Locarno, October 1925',
    plateCaption:
      'Archival Plate • German delegation (Chancellor Hans Luther & Foreign Minister Gustav Stresemann) at Hotel Esplanade, Locarno (October 1925).',
    clueX: 62,
    clueY: 46,
    clueBtnLabel: 'Zoom German Delegation (2.4×)',
    clueVisual:
      'Stresemann and Chancellor Hans Luther arrive as part of the German delegation at Locarno’s Hotel Esplanade — signalling renewed international diplomacy.',
    clueInsightHTML: () =>
      `Diplomacy rebuilt respect through the ${g('dawesPlan')}, Locarno, and Geneva. Yet Stresemann warned growth rested on short-term US bank loans.`,
    taskWhat:
      'Step 1: Zoom the German delegation at Locarno (2.4×). Step 2: Select BOTH his real 1924–29 agreements AND the hidden weakness underneath.',
    taskWhyHTML: () =>
      `Between 1924 and 1929, deals such as the ${g('dawesPlan')}, ${g('locarno')}, and ${g('youngPlan')} eased ${g('reparations')}, though short-lived ${g('coalition')} cabinets persisted.`,
    caseRecordTitle: '1924–29 Dawes Plan Loan Dependency',
    caseRecordSummary:
      'US loans and peace treaties cut extremist votes to 2.6%, yet left Germany exposed to Wall Street.',
    briefHTML: () =>
      `ARCHIVE SUMMARY • CLASSROOM BRIEFING: ${g('reparations')} are now easier to pay, and Germany has gained international respect. Nazi support stands at 2.6% in May 1928. Yet Stresemann warns colleagues that Germany is “dancing on a volcano.”`,
    art48NoteHTML: () =>
      `During these calmer years, parties relied less on ${g('article48')} than in 1923. Still, ${g('pr')} produced six fragile ${g('coalition')} cabinets between 1924 and 1929.`,
    policyPrompt: 'Step 2A — Sort each 1924–29 clue into Surface Recovery or Hidden Volcano Weakness:',
    policyOptions: [
      {
        label: 'Rejecting the Locarno border talks and refusing all foreign investment.',
        correct: false,
      },
      {
        label: 'Replacing the Reichsmark with the temporary Rentenmark again in 1926.',
        correct: false,
      },
      {
        label: 'Dawes (1924), Locarno (1925), League (1926), Kellogg-Briand (1928), Young Plan (1929).',
        correct: true,
      },
    ],
    factorPrompt: 'Step 2B — Why did Stresemann say Germany stood on a “volcano”?',
    factorOptions: [
      {
        label: 'Trade unions shut down Berlin’s power and trams in 1928.',
        correct: false,
      },
      {
        label: 'Prosperity relied on short-term US loans recallable at short notice.',
        correct: true,
      },
      {
        label: 'Bavarian state police refused to enforce Weimar tax laws.',
        correct: false,
      },
    ],
    wrongPolicyMsg:
      'Check the timeline carefully. The Rentenmark belonged to 1923, and Stresemann followed peaceful talks with Britain, France, and the USA.',
    wrongFactorMsg:
      'Ask what paid for new German factories, jobs, and reparations between 1924 and 1929. Look past domestic protests.',
    wrongBothMsg:
      'Stresemann ended isolation through Dawes, Locarno, the League, Kellogg-Briand, and Young. The hidden danger was dependence on short-term US credit.',
    verdictHeadline: 'File Verified: Real Recovery, Fragile Foundations',
    verdictText:
      'Treaties restored trade and cut reparations from £6.6 billion to £2 billion (Young Plan). Yet reliance on short-term American loans proved dangerous.',
    examNote:
      'Use both sides of 1924–29 in essays: genuine diplomatic success and falling extremist votes versus weak coalitions and US credit dependence.',
    aoTag: 'AO1 / AO3',
    lockerSubstantive:
      'Dawes Plan (1924), Locarno (1925), League Council seat (1926), Kellogg-Briand (1928), and Young Plan (1929) cut Nazi votes to 2.6%, yet rested on US loans.',
    lockerDisciplinary:
      'Spot the difference between surface calm (treaties, low Nazi vote) and structural fragility (short-term foreign debt).',
    hints: {
      tier1:
        'Sort each slip into what looked calm on the surface (diplomacy, low extremist votes) versus what could erupt underneath (debt, fragile coalitions).',
      tier2:
        'Two slips describe hidden danger inside the “volcano”: short-term US bank loans and frequent weak coalition governments.',
      tier3:
        'Surface Success: Locarno/League, 2.6% Nazi vote, Young Plan. Volcano Danger: Dawes short-term US loans and six fragile coalitions. Step 2B is reliance on short-term US loans.',
    },
  },
  {
    id: 'intrigue_1933',
    year: '1929–JAN 1933',
    shortTab: '5. Intrigue 1933',
    title: 'File 5: Collapse of the Republic (1929–Jan 1933)',
    breadPrice: '0.75 RM (Few Wages)',
    breadAlert: true,
    unemployed: '6.1 million',
    plateImg: '/images/upgraded/gcse-p3/weimar_l08_banner_papen_schleicher_cabinet_1932.jpg',
    plateAlt: 'Chancellor Franz von Papen seated with his 1932 Cabinet of Barons and General Kurt von Schleicher standing in uniform behind',
    plateCaption:
      'Archival Plate • Franz von Papen (seated) and General Kurt von Schleicher (standing left), 1932 “Cabinet of Barons”.',
    clueX: 35,
    clueY: 38,
    clueBtnLabel: 'Zoom Papen & Schleicher (2.4×)',
    clueVisual:
      'General von Schleicher stands in military uniform directly behind aristocratic Von Papen inside a closed cabinet lacking elected party leaders.',
    clueInsightHTML: () =>
      `Neither Papen nor Schleicher held a Reichstag majority. Their private scheming helped push Hindenburg to appoint Hitler legally on 30 January 1933.`,
    taskWhat:
      'Step 1: Zoom Papen and Schleicher (2.4×). Step 2: Select BOTH how Hitler became Chancellor AND the combined weaknesses that enabled it.',
    taskWhyHTML: () =>
      `Economic collapse after October 1929 reshaped German politics, straining the ${g('coalition')} system and bringing ${g('article48')} into frequent use.`,
    caseRecordTitle: 'Jan 1933 Backstairs Deal & Article 48',
    caseRecordSummary:
      'Depression, 60+ presidential Article 48 decrees across Brüning, Papen & Schleicher in 1932, and Von Papen’s Schröder Villa talks persuaded Hindenburg to oust Schleicher and appoint Hitler.',
    briefHTML: () =>
      `ARCHIVE SUMMARY • CLASSROOM BRIEFING: After the October 1929 Wall Street Crash, US loans dried up and six million Germans lost jobs. In 1932 President Hindenburg signed 60+ ${g('article48')} decrees across Chancellors Brüning (dismissed May 1932), Papen, and Schleicher. Nazis peaked at 230 seats (July 1932), then fell to 196 seats (November 1932).`,
    art48NoteHTML: () =>
      `By 1932, ${g('article48')} had stopped being an emergency tool. Brüning, Papen, and Schleicher used presidential decrees to bypass parliament, normalising undemocratic rule before January 1933.`,
    policyPrompt: 'Step 2A — How did Hitler actually become Chancellor on 30 January 1933?',
    policyOptions: [
      {
        label: 'Von Papen and right-wing elites struck a backstairs deal (Schröder Villa, 4 Jan 1933) to oust Chancellor Schleicher and persuade Hindenburg to appoint Hitler.',
        correct: true,
      },
      {
        label: 'Hitler won over 50% of the vote in the November 1932 election.',
        correct: false,
      },
      {
        label: 'The SA seized Berlin by armed force in a second Munich-style coup.',
        correct: false,
      },
    ],
    factorPrompt: 'Step 2B — Which combined structural weaknesses made this appointment possible?',
    factorOptions: [
      {
        label: 'The Dawes Plan raising reparations back to £6.6 billion in 1932.',
        correct: false,
      },
      {
        label: 'Full majority support for the Nazis in free Weimar elections.',
        correct: false,
      },
      {
        label: 'Mass Depression, weak coalitions, and Article 48 decrees sidelining parliament.',
        correct: true,
      },
    ],
    wrongPolicyMsg:
      'Check the November 1932 election numbers. Nazi seats actually fell from 230 to 196, and there was no armed coup in January 1933.',
    wrongFactorMsg:
      'The 1929 Young Plan had lowered reparations, and the Nazis never won over 50% in a free election. Focus on 1929–1932 unemployment and decree rule.',
    wrongBothMsg:
      'Look at the closed 1932 cabinet photo. Economic crisis and Article 48 weakened parliament, allowing elites to appoint Hitler legally behind closed doors.',
    verdictHeadline: 'File Verified: Legal Appointment, Fatal Miscalculation',
    verdictText:
      'The Nazis never won over 50% in a free Weimar election (peaking at 37.3% in July 1932). On 4 January 1933 Papen met Hitler at banker Kurt von Schröder’s villa; believing they could control him, conservative elites convinced Hindenburg on 30 January 1933.',
    examNote:
      'Hitler’s appointment combined Depression mass support with conservative elite intrigue (Papen, Schleicher, industrialists, and Hindenburg) and chronic Article 48 rule.',
    aoTag: 'AO2 / AO3',
    lockerSubstantive:
      'Wall Street Crash (1929) triggered ~6m unemployed. Brüning ruled via 66 presidential Article 48 decrees by 1932. After Schröder Villa talks (4 Jan 1933), Hindenburg appointed Hitler on 30 January 1933.',
    lockerDisciplinary:
      'Avoid single-cause answers: mass Depression crisis, weak coalitions, Article 48, and elite miscalculation operated together.',
    hints: {
      tier1:
        'Tap NSDAP (196) on the Nov 1932 Reichstag seat bar. Compare 196 seats to the 293 needed for a majority!',
      tier2:
        'Even SPD + Centre/BVP only reached 211 seats—short of 293. That deadlock helped conservative elites cut a private deal behind closed doors.',
      tier3:
        'Select any party on the seat bar, stamp Backstairs Deal (Papen / Schröder Villa / Hindenburg) in Step 2A, and choose Depression, weak coalitions & Article 48 in Step 2B.',
    },
  },
];

/* ── PHASE-2 TACTILE CHANCELLERY DESK INSTRUMENTS (ZERO DISGUISED MCQs) ──── */
const KAPP_SWITCHES = [
  { id: 'power', label: 'Cut Berlin Power Stations', icon: '⚡', sub: 'Berlin Electricity', correct: true },
  { id: 'army', label: 'Order Reichswehr to Open Fire', icon: '⚔️', sub: 'Regular Military', correct: false },
  { id: 'water', label: 'Shut Off Water Works', icon: '💧', sub: 'City Mains', correct: true },
  { id: 'surrender', label: 'Hand Berlin to Wolfgang Kapp', icon: '🏳️', sub: 'Chancellery Office', correct: false },
  { id: 'trams', label: 'Halt Trams, Gas & Rail', icon: '🚋', sub: 'Public Transport', correct: true },
];

const RUHR_SLOT_LABELS = ['Sept 1923 • Halt Crisis', 'Nov 1923 • Stabilise Fast', '1924 • Long-Term Money'];
const RUHR_TOKENS = [
  { id: 'print', label: 'Print 100-Billion-Mark Notes' },
  { id: 'rentenmark', label: 'Launch Limited Rentenmark' },
  { id: 'army', label: 'Send 100,000-Man Army to Ruhr' },
  { id: 'end_strike', label: 'End Passive Resistance' },
  { id: 'reichsmark', label: 'Introduce Permanent Reichsmark' },
];
const RUHR_TARGET = ['end_strike', 'rentenmark', 'reichsmark'];

const MUNICH_CLAIMS = [
  { id: 'c1', text: 'Armed Bavarian police broke up the Nazi march on 9 November 1923.', answer: 'verified' },
  { id: 'c2', text: 'General Lossow and the German army joined Hitler’s march on Berlin.', answer: 'myth' },
  { id: 'c3', text: 'Sympathetic Judge Neithardt jailed Hitler for ~9 months, letting him write Mein Kampf.', answer: 'verified' },
  { id: 'c4', text: 'After Bamberg (1926), the Nazis switched from coups to winning votes legally.', answer: 'verified' },
];

const VOLCANO_SLIPS = [
  { id: 't1', text: 'Locarno Treaties (1925) & League of Nations seat (1926)', answer: 'surface' },
  { id: 't2', text: 'Dawes Plan (1924) short-term US loans recallable fast', answer: 'volcano' },
  { id: 't3', text: 'Nazi share falls to 2.6% in the May 1928 election', answer: 'surface' },
  { id: 't4', text: 'Six fragile coalition cabinets under Proportional Representation', answer: 'volcano' },
  { id: 't5', text: 'Young Plan (1929) cuts reparations from £6.6bn to £2bn', answer: 'surface' },
];

const REICHSTAG_TOTAL = 584;
const REICHSTAG_MAJORITY = 293;
const REICHSTAG_PARTIES = [
  { id: 'nsdap', name: 'NSDAP (Nazis)', seats: 196, color: '#b45309' },
  { id: 'spd', name: 'SPD (Social Dem.)', seats: 121, color: '#dc2626' },
  { id: 'kpd', name: 'KPD (Communists)', seats: 100, color: '#7f1d1d' },
  { id: 'centre', name: 'Centre / BVP', seats: 90, color: '#2563eb' },
  { id: 'dnvp', name: 'DNVP (Nationalists)', seats: 52, color: '#475569' },
  { id: 'other', name: 'Other Parties', seats: 25, color: '#64748b' },
];

function evaluateTactileStep2A(d, sel = {}) {
  if (!d) return { ready: false, correct: false };
  if (d.id === 'kapp_1920') {
    const sw = sel.switches || {};
    const anyOn = KAPP_SWITCHES.some((s) => Boolean(sw[s.id]));
    const correct = KAPP_SWITCHES.every((s) => Boolean(sw[s.id]) === s.correct);
    return { ready: anyOn, correct };
  }
  if (d.id === 'ruhr_1923') {
    const slots = Array.isArray(sel.slots) ? sel.slots : ['', '', ''];
    const ready = slots.length === 3 && slots.every(Boolean);
    const correct = ready && RUHR_TARGET.every((id, i) => slots[i] === id);
    return { ready, correct };
  }
  if (d.id === 'munich_1923') {
    const st = sel.stamps || {};
    const ready = MUNICH_CLAIMS.every((c) => st[c.id] === 'verified' || st[c.id] === 'myth');
    const correct = ready && MUNICH_CLAIMS.every((c) => st[c.id] === c.answer);
    return { ready, correct };
  }
  if (d.id === 'golden_1924') {
    const v = sel.volcano || {};
    const ready = VOLCANO_SLIPS.every((s) => v[s.id] === 'surface' || v[s.id] === 'volcano');
    const correct = ready && VOLCANO_SLIPS.every((s) => v[s.id] === s.answer);
    return { ready, correct };
  }
  if (d.id === 'intrigue_1933') {
    const coal = Array.isArray(sel.coalition) ? sel.coalition : [];
    const ready = coal.length > 0 && Number.isInteger(sel.policyIdx);
    const correct = ready && Boolean(d.policyOptions[sel.policyIdx]?.correct);
    return { ready, correct };
  }
  return { ready: Number.isInteger(sel.policyIdx), correct: Boolean(d.policyOptions[sel.policyIdx]?.correct) };
}

function buildWinningTactileState(d) {
  if (d.id === 'kapp_1920') {
    return { switches: { power: true, water: true, trams: true, army: false, surrender: false } };
  }
  if (d.id === 'ruhr_1923') {
    return { slots: [...RUHR_TARGET], activeSlot: 0 };
  }
  if (d.id === 'munich_1923') {
    return { stamps: { c1: 'verified', c2: 'myth', c3: 'verified', c4: 'verified' } };
  }
  if (d.id === 'golden_1924') {
    return { volcano: { t1: 'surface', t2: 'volcano', t3: 'surface', t4: 'volcano', t5: 'surface' } };
  }
  if (d.id === 'intrigue_1933') {
    return { coalition: ['nsdap'], policyIdx: d.policyOptions.findIndex((o) => o.correct) };
  }
  return { policyIdx: d.policyOptions.findIndex((o) => o.correct) };
}

function loadPersistedState() {
  try {
    if (typeof sessionStorage === 'undefined') return null;
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (_) {
    return null;
  }
}

function savePersistedState(payload) {
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    }
  } catch (_) {}
}

function clearPersistedState() {
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem(STORAGE_KEY);
    }
  } catch (_) {}
}

function ensureWeimarStyles() {
  if (typeof document === 'undefined' || document.getElementById('wcd-scoped-styles')) return;
  const style = document.createElement('style');
  style.id = 'wcd-scoped-styles';
  style.textContent = `
    .wcd-shell, .wcd-shell * {
      box-sizing: border-box;
    }
    .wcd-shell {
      max-width: 1080px;
      width: 100%;
      margin: 0 auto;
      background: #070b14;
      border: 1.5px solid rgba(245, 158, 11, 0.42);
      border-radius: 16px;
      overflow: hidden;
      color: #f8fafc;
      display: flex;
      flex-direction: column;
      min-height: 0;
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.65);
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    }
    .wcd-shell.wcd-is-fullscreen {
      position: fixed !important;
      inset: 0 !important;
      z-index: 99995 !important;
      max-width: none !important;
      width: 100vw !important;
      height: 100vh !important;
      height: 100dvh !important;
      border-radius: 0 !important;
      margin: 0 !important;
      overflow-y: auto !important;
      overflow-x: hidden !important;
    }
    .wcd-shell .hh-er-loupe-lens {
      width: 108px !important;
      height: 108px !important;
    }
    .wcd-topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      padding: 6px 10px;
      background: #0b1120;
      border-bottom: 1px solid rgba(148, 163, 184, 0.22);
      overflow-x: auto;
      -webkit-overflow-scrolling: touch;
      scrollbar-width: none;
    }
    .wcd-topbar::-webkit-scrollbar {
      display: none;
    }
    .wcd-nav-pills {
      display: flex;
      align-items: center;
      gap: 5px;
      flex-wrap: nowrap;
      flex: 1 1 auto;
      min-width: 0;
      overflow-x: auto;
      -webkit-overflow-scrolling: touch;
      scrollbar-width: none;
    }
    .wcd-nav-pills::-webkit-scrollbar {
      display: none;
    }
    .wcd-util-btns {
      display: flex;
      align-items: center;
      gap: 4px;
      flex-shrink: 0;
    }
    .wcd-step-pill {
      appearance: none;
      border: 1px solid #334155;
      background: #111827;
      color: #cbd5e1;
      font-size: 0.72rem;
      font-weight: 800;
      padding: 6px 10px;
      min-height: 44px;
      border-radius: 999px;
      cursor: pointer;
      white-space: nowrap;
      flex: 0 0 auto;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      transition: border-color 0.15s ease, background 0.15s ease, color 0.15s ease;
    }
    .wcd-step-pill:hover {
      border-color: #f59e0b;
      color: #fef3c7;
    }
    .wcd-step-pill.is-active {
      background: linear-gradient(135deg, #b45309, #78350f);
      border-color: #fde047;
      color: #ffffff;
    }
    .wcd-step-pill.is-done:not(.is-active) {
      border-color: #10b981;
      color: #6ee7b7;
    }
    .wcd-util-btns {
      display: flex;
      align-items: center;
      gap: 5px;
      flex: 0 0 auto;
    }
    .wcd-util-btn {
      appearance: none;
      border: 1px solid rgba(251, 191, 36, 0.45);
      background: rgba(15, 23, 42, 0.9);
      color: #fef3c7;
      font-size: 0.72rem;
      font-weight: 800;
      padding: 6px 10px;
      min-height: 44px;
      border-radius: 8px;
      cursor: pointer;
      white-space: nowrap;
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }
    .wcd-util-btn:hover {
      background: rgba(245, 158, 11, 0.2);
    }
    .wcd-body-slot {
      flex: 1;
      display: flex;
      flex-direction: column;
      min-width: 0;
    }
    .wcd-cover-stage {
      flex: 1;
      display: grid;
      grid-template-columns: minmax(250px, 0.96fr) minmax(300px, 1.24fr);
      gap: 18px;
      align-items: center;
      padding: 18px 20px;
      background:
        radial-gradient(ellipse at 25% 35%, rgba(180, 83, 9, 0.16), transparent 60%),
        linear-gradient(180deg, #080d19 0%, #050811 100%);
    }
    .wcd-cover-stage > * {
      min-width: 0;
    }
    .wcd-cover-plate {
      background: #04070f;
      border: 1.5px solid rgba(245, 158, 11, 0.55);
      border-radius: 14px;
      overflow: hidden;
      box-shadow: 0 18px 44px rgba(0, 0, 0, 0.75);
    }
    .wcd-cover-plate img {
      width: 100%;
      max-height: 250px;
      object-fit: contain;
      display: block;
    }
    .wcd-cover-kicker {
      font-size: 0.74rem;
      font-weight: 900;
      letter-spacing: 0.1em;
      color: #fbbf24;
      text-transform: uppercase;
      margin-bottom: 6px;
    }
    .wcd-cover-title {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: clamp(1.55rem, 2.7vw, 2.15rem);
      margin: 0 0 10px 0;
      color: #fef3c7;
      line-height: 1.14;
    }
    .wcd-cover-copy {
      color: #cbd5e1;
      font-size: 0.94rem;
      line-height: 1.58;
      margin: 0 0 14px 0;
    }
    .wcd-cover-cta-primary {
      width: 100%;
      min-height: 46px;
      padding: 10px 16px;
      border-radius: 10px;
      border: 1.5px solid #fde047;
      background: linear-gradient(135deg, #d97706 0%, #92400e 100%);
      color: #ffffff;
      font-size: 0.88rem;
      font-weight: 900;
      letter-spacing: 0.02em;
      cursor: pointer;
      box-shadow: 0 8px 24px rgba(217, 119, 6, 0.28);
      margin-bottom: 8px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 7px;
    }
    .wcd-shell .hh-er-cover-secondary-cta {
      min-height: 44px;
    }
    .wcd-trail-strip {
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
      gap: 8px;
      padding: 9px 16px;
      background: #050811;
      border-top: 1px solid rgba(245, 158, 11, 0.28);
    }
    .wcd-trail-node {
      background: rgba(15, 23, 42, 0.78);
      border: 1px solid #1e293b;
      border-radius: 8px;
      padding: 6px 8px;
      font-size: 0.7rem;
      color: #94a3b8;
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
    }
    .wcd-trail-node strong {
      color: #fbbf24;
    }
    .wcd-trail-node.is-solved {
      border-color: #10b981;
      color: #d1fae5;
      background: rgba(6, 78, 59, 0.25);
    }
    .wcd-trail-node.is-solved strong {
      color: #6ee7b7;
    }
    .wcd-wrap {
      padding: 12px 16px;
      width: 100%;
      flex: 1;
      overflow-x: clip;
    }
    .wcd-status-strip {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
      padding: 8px 12px;
      margin-top: 8px;
      background: #0b1120;
      border: 1px solid #1e293b;
      border-radius: 10px;
      font-size: 0.78rem;
      font-weight: 700;
    }
    .wcd-status-metrics {
      display: flex;
      align-items: center;
      gap: 10px 14px;
      flex-wrap: wrap;
    }
    .wcd-music-pill {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 3px 9px;
      border-radius: 999px;
      background: rgba(120, 53, 15, 0.35);
      border: 1px solid rgba(251, 191, 36, 0.42);
      color: #fef3c7;
      font-size: 0.7rem;
      font-weight: 700;
      white-space: nowrap;
    }
    .wcd-status-actions {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .wcd-guide-btn {
      appearance: none;
      min-height: 40px;
      padding: 6px 12px;
      border-radius: 8px;
      border: 1.5px solid #fbbf24;
      background: rgba(180, 83, 9, 0.32);
      color: #fef3c7;
      font-weight: 800;
      font-size: 0.78rem;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      white-space: nowrap;
    }
    .wcd-guide-btn.is-playing {
      background: #b45309;
      border-color: #fde047;
      color: #fffbeb;
    }
    .wcd-guide-script {
      margin-top: 6px;
      padding: 7px 11px;
      border-radius: 8px;
      border: 1px solid rgba(251, 191, 36, 0.35);
      background: rgba(15, 23, 42, 0.72);
      font-size: 0.8rem;
      color: #e2e8f0;
    }
    .wcd-guide-script summary {
      cursor: pointer;
      font-weight: 700;
      color: #fde68a;
      width: fit-content;
    }
    .wcd-guide-script p {
      margin: 5px 0 0;
      line-height: 1.45;
      color: #f1f5f9;
    }
    .wcd-art48-toggle {
      appearance: none;
      min-height: 44px;
      padding: 6px 12px;
      border-radius: 8px;
      border: 1.5px solid rgba(251, 191, 36, 0.55);
      background: rgba(120, 53, 15, 0.32);
      color: #fef3c7;
      font-size: 0.75rem;
      font-weight: 800;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .wcd-art48-toggle.is-active {
      background: rgba(180, 83, 9, 0.55);
      border-color: #fde047;
    }
    .wcd-art48-box {
      margin-top: 8px;
      padding: 10px 12px;
      border-radius: 10px;
      background: rgba(30, 41, 59, 0.85);
      border: 1px solid rgba(251, 191, 36, 0.48);
      border-left: 4px solid #f59e0b;
      color: #fef3c7;
      font-size: 0.84rem;
      line-height: 1.5;
    }
    .wcd-main-split {
      display: grid;
      grid-template-columns: minmax(270px, 0.96fr) minmax(300px, 1.14fr);
      gap: 14px;
      align-items: start;
      margin-top: 10px;
    }
    .wcd-main-split > * {
      min-width: 0;
    }
    .wcd-dossier-card {
      background: #111827;
      border: 1.5px solid #334155;
      border-radius: 14px;
      padding: 15px 16px;
      color: #f8fafc;
    }
    .wcd-dossier-title {
      margin: 0 0 8px 0;
      color: #ffffff;
      font-size: 1.1rem;
      line-height: 1.25;
      font-family: 'Playfair Display', Georgia, serif;
    }
    .wcd-telegram-brief {
      background: #1c1917;
      border-left: 4px solid #f59e0b;
      border-radius: 8px;
      padding: 10px 12px;
      margin-bottom: 12px;
      font-size: 0.86rem;
      color: #fef3c7;
      line-height: 1.52;
    }
    .wcd-part-box {
      border: 1px solid #273449;
      background: rgba(15, 23, 42, 0.72);
      border-radius: 10px;
      padding: 10px 11px;
      margin-bottom: 10px;
    }
    .wcd-part-label {
      margin: 0 0 8px 0;
      font-size: 0.84rem;
      font-weight: 800;
      color: #fde68a;
      line-height: 1.35;
    }
    .wcd-opt-list {
      display: flex;
      flex-direction: column;
      gap: 7px;
    }
    .wcd-opt-btn {
      width: 100%;
      min-height: 44px;
      appearance: none;
      border: 1.5px solid #334155;
      background: #0f172a;
      color: #f1f5f9;
      border-radius: 9px;
      padding: 9px 11px;
      font-size: 0.85rem;
      line-height: 1.4;
      text-align: left;
      cursor: pointer;
      display: flex;
      align-items: flex-start;
      gap: 9px;
      touch-action: manipulation;
      -webkit-tap-highlight-color: transparent;
      transition: border-color 0.14s ease, background 0.14s ease;
    }
    .wcd-opt-btn:hover:not(:disabled) {
      border-color: #fbbf24;
      background: #172033;
    }
    .wcd-opt-btn.is-selected {
      border-color: #fde047;
      background: rgba(180, 83, 9, 0.28);
      color: #ffffff;
    }
    .wcd-opt-btn.is-correct {
      border-color: #34d399;
      background: rgba(6, 78, 59, 0.55);
      color: #ecfdf5;
    }
    .wcd-opt-btn.is-wrong {
      border-color: #f87171;
      background: rgba(127, 29, 29, 0.45);
      color: #fee2e2;
    }
    .wcd-opt-btn:disabled {
      cursor: default;
      opacity: 0.72;
    }
    .wcd-opt-key {
      flex: 0 0 auto;
      width: 22px;
      height: 22px;
      border-radius: 6px;
      background: rgba(148, 163, 184, 0.18);
      border: 1px solid rgba(148, 163, 184, 0.35);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 0.74rem;
      font-weight: 900;
      color: #fde68a;
      margin-top: 1px;
    }
    .wcd-submit-btn {
      width: 100%;
      min-height: 46px;
      appearance: none;
      border: 1.5px solid #fde047;
      background: linear-gradient(135deg, #d97706 0%, #92400e 100%);
      color: #ffffff;
      border-radius: 10px;
      padding: 10px 14px;
      font-size: 0.88rem;
      font-weight: 900;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 7px;
      touch-action: manipulation;
    }
    .wcd-submit-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
      border-color: #475569;
      background: #1e293b;
      color: #94a3b8;
    }
    .wcd-step-reminder {
      margin-top: 8px;
      padding: 9px 11px;
      border-radius: 9px;
      background: rgba(120, 53, 15, 0.28);
      border: 1px solid rgba(251, 191, 36, 0.5);
      color: #fef3c7;
      font-size: 0.83rem;
      line-height: 1.45;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
    }
    .wcd-clue-callout {
      margin-top: 8px;
      padding: 10px 12px;
      border-radius: 10px;
      background: linear-gradient(135deg, rgba(6, 78, 59, 0.42), rgba(15, 23, 42, 0.95));
      border: 1.5px solid #34d399;
      color: #ecfdf5;
      font-size: 0.83rem;
      line-height: 1.48;
    }
    .wcd-clue-prompt {
      margin-top: 8px;
      padding: 9px 11px;
      border-radius: 9px;
      background: rgba(15, 23, 42, 0.88);
      border: 1px dashed rgba(251, 191, 36, 0.55);
      color: #fde68a;
      font-size: 0.81rem;
      line-height: 1.42;
    }
    .wcd-verdict-banner {
      margin-top: 12px;
      padding: 12px 14px;
      border-radius: 10px;
      background: rgba(6, 78, 59, 0.35);
      border: 1.5px solid #34d399;
      color: #ecfdf5;
      font-size: 0.86rem;
      line-height: 1.5;
    }
    .wcd-next-btn {
      width: 100%;
      min-height: 46px;
      margin-top: 10px;
      appearance: none;
      border: 1.5px solid #6ee7b7;
      background: #065f46;
      color: #ffffff;
      border-radius: 9px;
      padding: 10px 14px;
      font-size: 0.86rem;
      font-weight: 900;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 7px;
    }
    .wcd-debrief-wrap {
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .wcd-art48-debrief-note {
      padding: 10px 13px;
      border-radius: 10px;
      background: rgba(30, 41, 59, 0.85);
      border: 1px solid rgba(251, 191, 36, 0.45);
      color: #fef3c7;
      font-size: 0.85rem;
      line-height: 1.5;
    }
    .wcd-timeout-banner {
      padding: 10px 13px;
      border-radius: 10px;
      background: rgba(30, 58, 138, 0.32);
      border: 1px solid #60a5fa;
      color: #e0f2fe;
      font-size: 0.85rem;
      line-height: 1.48;
    }
    .wcd-debrief-footer-actions {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
      justify-content: center;
      padding-bottom: 6px;
    }
    .wcd-shell .hh-er-loupe-btn,
    .wcd-shell .hh-er-hint-ask-btn,
    .wcd-shell .hh-er-hint-guided-btn,
    .wcd-shell .hh-er-debrief-submit-btn,
    .wcd-shell .hh-er-debrief-action-btn,
    .wcd-shell .hh-er-bridge-btn {
      min-height: 44px;
    }
    .wcd-shell .hh-er-task-banner {
      position: relative;
      z-index: 40;
    }
    .wcd-shell .wcd-status-strip {
      position: relative;
      z-index: 10;
    }
    .wcd-shell .hh-er-glossary-wrap.is-open {
      position: relative;
      z-index: 900;
    }
    .wcd-shell .hh-er-glossary-pop {
      max-width: min(300px, 82vw);
      z-index: 950 !important;
    }

    /* ======================================================================
       BDA (2023) EASY READ — HIGH-CONTRAST CREAM / SLATE OVERRIDES
       ====================================================================== */
    .wcd-shell.hh-er-bda-mode {
      background: #fdfbf4 !important;
      color: #1e293b !important;
      border-color: #64748b !important;
      box-shadow: 0 8px 24px rgba(15, 23, 42, 0.14) !important;
      font-family: 'Inter', Arial, Verdana, sans-serif !important;
      text-align: left !important;
    }
    .wcd-shell.hh-er-bda-mode .hh-er-brand-bar,
    .wcd-shell.hh-er-bda-mode .wcd-topbar,
    .wcd-shell.hh-er-bda-mode .wcd-trail-strip,
    .wcd-shell.hh-er-bda-mode .hh-er-letterbox-bar,
    .wcd-shell.hh-er-bda-mode .hh-er-loupe-toolbar,
    .wcd-shell.hh-er-bda-mode .hh-er-cinema-caption {
      background: #f4efe0 !important;
      color: #1e293b !important;
      border-color: #94a3b8 !important;
    }
    .wcd-shell.hh-er-bda-mode .hh-er-hub-name,
    .wcd-shell.hh-er-bda-mode .hh-er-series-sub,
    .wcd-shell.hh-er-bda-mode .hh-er-era-pill,
    .wcd-shell.hh-er-bda-mode .hh-er-lock-meter,
    .wcd-shell.hh-er-bda-mode .hh-er-soft-clock,
    .wcd-shell.hh-er-bda-mode .hh-er-a11y-btn,
    .wcd-shell.hh-er-bda-mode .wcd-step-pill,
    .wcd-shell.hh-er-bda-mode .wcd-util-btn,
    .wcd-shell.hh-er-bda-mode .wcd-music-pill {
      background: #fdfbf4 !important;
      color: #0f172a !important;
      border-color: #64748b !important;
    }
    .wcd-shell.hh-er-bda-mode .hh-er-a11y-btn.is-active,
    .wcd-shell.hh-er-bda-mode .wcd-step-pill.is-active,
    .wcd-shell.hh-er-bda-mode .hh-er-soft-clock-btn.is-active {
      background: #1e293b !important;
      color: #fdfbf4 !important;
      border-color: #0f172a !important;
    }
    .wcd-shell.hh-er-bda-mode .wcd-step-pill.is-done:not(.is-active) {
      background: #dcfce7 !important;
      border-color: #15803d !important;
      color: #14532d !important;
    }
    .wcd-shell.hh-er-bda-mode .hh-er-soft-clock-btn {
      background: #e2e8f0 !important;
      color: #0f172a !important;
      border-color: #64748b !important;
    }
    .wcd-shell.hh-er-bda-mode .wcd-cover-stage,
    .wcd-shell.hh-er-bda-mode .wcd-wrap,
    .wcd-shell.hh-er-bda-mode .wcd-debrief-wrap {
      background: #fdfbf4 !important;
      color: #1e293b !important;
    }
    .wcd-shell.hh-er-bda-mode .wcd-cover-plate {
      background: #ffffff !important;
      border-color: #64748b !important;
      box-shadow: none !important;
    }
    .wcd-shell.hh-er-bda-mode .wcd-cover-kicker,
    .wcd-shell.hh-er-bda-mode .wcd-cover-title,
    .wcd-shell.hh-er-bda-mode .wcd-cover-copy,
    .wcd-shell.hh-er-bda-mode .wcd-dossier-title,
    .wcd-shell.hh-er-bda-mode .wcd-part-label,
    .wcd-shell.hh-er-bda-mode .wcd-trail-node,
    .wcd-shell.hh-er-bda-mode .wcd-trail-node strong,
    .wcd-shell.hh-er-bda-mode .hh-er-workbook-code-kicker,
    .wcd-shell.hh-er-bda-mode .hh-er-workbook-code-note {
      color: #1e293b !important;
    }
    .wcd-shell.hh-er-bda-mode .wcd-cover-title,
    .wcd-shell.hh-er-bda-mode .wcd-dossier-title,
    .wcd-shell.hh-er-bda-mode .wcd-cover-copy,
    .wcd-shell.hh-er-bda-mode .wcd-telegram-brief,
    .wcd-shell.hh-er-bda-mode .wcd-part-label,
    .wcd-shell.hh-er-bda-mode .wcd-opt-btn,
    .wcd-shell.hh-er-bda-mode .wcd-clue-callout,
    .wcd-shell.hh-er-bda-mode .wcd-clue-prompt,
    .wcd-shell.hh-er-bda-mode .wcd-verdict-banner,
    .wcd-shell.hh-er-bda-mode .wcd-art48-box,
    .wcd-shell.hh-er-bda-mode .wcd-art48-debrief-note,
    .wcd-shell.hh-er-bda-mode .wcd-timeout-banner,
    .wcd-shell.hh-er-bda-mode .wcd-step-reminder {
      font-family: 'Inter', Arial, Verdana, sans-serif !important;
      font-size: max(16px, 1rem) !important;
      line-height: 1.58 !important;
      text-align: left !important;
    }
    .wcd-shell.hh-er-bda-mode .wcd-trail-node,
    .wcd-shell.hh-er-bda-mode .wcd-guide-btn {
      background: #fef3c7 !important;
      border-color: #92400e !important;
      color: #451a03 !important;
    }
    .wcd-shell.hh-er-bda-mode .wcd-guide-btn.is-playing {
      background: #78350f !important;
      border-color: #451a03 !important;
      color: #fffbeb !important;
    }
    .wcd-shell.hh-er-bda-mode .wcd-guide-script {
      background: #fffdf7 !important;
      border-color: #94a3b8 !important;
      color: #0f172a !important;
    }
    .wcd-shell.hh-er-bda-mode .wcd-guide-script summary {
      color: #78350f !important;
    }
    .wcd-shell.hh-er-bda-mode .wcd-guide-script p {
      color: #1e293b !important;
    }
    .wcd-shell.hh-er-bda-mode .wcd-status-strip,
    .wcd-shell.hh-er-bda-mode .wcd-dossier-card,
    .wcd-shell.hh-er-bda-mode .wcd-part-box,
    .wcd-shell.hh-er-bda-mode .wcd-clue-prompt,
    .wcd-shell.hh-er-bda-mode .hh-er-workbook-code-card {
      background: #f8f5ea !important;
      color: #1e293b !important;
      border-color: #64748b !important;
    }
    .wcd-shell.hh-er-bda-mode .wcd-trail-node.is-solved,
    .wcd-shell.hh-er-bda-mode .wcd-clue-callout,
    .wcd-shell.hh-er-bda-mode .wcd-verdict-banner {
      background: #ecfdf5 !important;
      color: #064e3b !important;
      border-color: #15803d !important;
    }
    .wcd-shell.hh-er-bda-mode .wcd-trail-node.is-solved strong,
    .wcd-shell.hh-er-bda-mode .wcd-clue-callout * {
      color: #064e3b !important;
    }
    .wcd-shell.hh-er-bda-mode .wcd-telegram-brief,
    .wcd-shell.hh-er-bda-mode .wcd-art48-box,
    .wcd-shell.hh-er-bda-mode .wcd-art48-debrief-note,
    .wcd-shell.hh-er-bda-mode .wcd-step-reminder {
      background: #fef9e7 !important;
      color: #1e293b !important;
      border-color: #b45309 !important;
    }
    .wcd-shell.hh-er-bda-mode .wcd-timeout-banner {
      background: #eff6ff !important;
      color: #0f172a !important;
      border-color: #1d4ed8 !important;
    }
    .wcd-shell.hh-er-bda-mode .wcd-opt-btn {
      background: #ffffff !important;
      color: #0f172a !important;
      border-color: #64748b !important;
    }
    .wcd-shell.hh-er-bda-mode .wcd-opt-btn.is-selected {
      background: #fef3c7 !important;
      color: #0f172a !important;
      border-color: #92400e !important;
    }
    .wcd-shell.hh-er-bda-mode .wcd-opt-btn.is-correct {
      background: #dcfce7 !important;
      color: #14532d !important;
      border-color: #15803d !important;
    }
    .wcd-shell.hh-er-bda-mode .wcd-opt-btn.is-wrong {
      background: #fee2e2 !important;
      color: #7f1d1d !important;
      border-color: #b91c1c !important;
    }
    .wcd-shell.hh-er-bda-mode .wcd-opt-btn:disabled {
      opacity: 0.85 !important;
    }
    .wcd-shell.hh-er-bda-mode .wcd-opt-key {
      background: #e2e8f0 !important;
      color: #0f172a !important;
      border-color: #64748b !important;
    }
    .wcd-shell.hh-er-bda-mode .wcd-cover-cta-primary,
    .wcd-shell.hh-er-bda-mode .wcd-submit-btn,
    .wcd-shell.hh-er-bda-mode .wcd-next-btn,
    .wcd-shell.hh-er-bda-mode .hh-er-debrief-submit-btn {
      background: #1e293b !important;
      color: #fdfbf4 !important;
      border-color: #0f172a !important;
      box-shadow: none !important;
    }
    .wcd-shell.hh-er-bda-mode .wcd-submit-btn:disabled {
      background: #e2e8f0 !important;
      color: #475569 !important;
      border-color: #94a3b8 !important;
      opacity: 1 !important;
    }
    .wcd-shell.hh-er-bda-mode .hh-er-cover-secondary-cta,
    .wcd-shell.hh-er-bda-mode .wcd-art48-toggle,
    .wcd-shell.hh-er-bda-mode .hh-er-loupe-btn {
      background: #f1f5f9 !important;
      color: #0f172a !important;
      border-color: #475569 !important;
    }
    .wcd-shell.hh-er-bda-mode .hh-er-workbook-code-phrase {
      background: #ffffff !important;
      color: #0f172a !important;
      border-color: #64748b !important;
    }
    .wcd-shell.hh-er-bda-mode .hh-er-loupe-target-pin {
      animation: none !important;
    }
    .wcd-shell.hh-er-bda-mode .hh-er-selfcheck-item {
      background: #f8fafc !important;
      color: #0f172a !important;
      border-color: #64748b !important;
    }

    /* ADHD Line Focus highlights active reading cards */
    .wcd-shell.hh-er-line-focus:has(.wcd-part-box:hover) .wcd-part-box:not(:hover),
    .wcd-shell.hh-er-line-focus:has(.hh-er-debrief-step:hover) .hh-er-debrief-step:not(:hover) {
      opacity: 0.62;
    }
    .wcd-shell.hh-er-line-focus .wcd-telegram-brief:hover,
    .wcd-shell.hh-er-line-focus .wcd-part-box:hover,
    .wcd-shell.hh-er-line-focus .wcd-clue-callout:hover,
    .wcd-shell.hh-er-line-focus .wcd-verdict-banner:hover,
    .wcd-shell.hh-er-line-focus .hh-er-task-banner:hover,
    .wcd-shell.hh-er-line-focus .hh-er-hint-tier:hover,
    .wcd-shell.hh-er-line-focus .hh-er-debrief-step:hover {
      border-left: 4px solid #f59e0b !important;
      opacity: 1 !important;
    }

    /* Phase-2 Tactile Chancellery Desk Instruments */
    .wcd-tactile-board {
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin-top: 6px;
    }
    .wcd-tactile-badge {
      display: inline-block;
      font-size: 0.68rem;
      font-weight: 900;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      color: #fde68a;
      background: rgba(245, 158, 11, 0.14);
      border: 1px solid rgba(245, 158, 11, 0.42);
      border-radius: 6px;
      padding: 3px 8px;
      align-self: flex-start;
    }
    .wcd-switch-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 7px;
    }
    .wcd-switch-btn {
      appearance: none;
      width: 100%;
      min-height: 48px;
      text-align: left;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 8px 10px;
      border-radius: 10px;
      border: 1.5px solid #475569;
      background: #0f172a;
      color: #e2e8f0;
      cursor: pointer;
      font-size: 0.8rem;
      line-height: 1.3;
      overflow-wrap: anywhere;
    }
    .wcd-switch-btn.is-on {
      border-color: #f59e0b;
      background: rgba(245, 158, 11, 0.2);
      color: #fef3c7;
    }
    .wcd-switch-btn.is-locked-ok {
      border-color: #22c55e;
      background: rgba(34, 197, 94, 0.16);
      color: #dcfce7;
    }
    .wcd-switch-pill {
      flex: 0 0 auto;
      font-size: 0.68rem;
      font-weight: 900;
      padding: 2px 7px;
      border-radius: 999px;
      border: 1px solid #64748b;
      background: #1e293b;
      color: #cbd5e1;
      white-space: nowrap;
    }
    .wcd-switch-btn.is-on .wcd-switch-pill {
      background: #f59e0b;
      border-color: #fbbf24;
      color: #0f172a;
    }
    .wcd-slot-row {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 7px;
    }
    .wcd-ruhr-slot {
      appearance: none;
      width: 100%;
      min-height: 68px;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      justify-content: center;
      gap: 3px;
      padding: 8px 9px;
      border-radius: 10px;
      border: 1.5px dashed #64748b;
      background: #0b1120;
      color: #e2e8f0;
      text-align: left;
      cursor: pointer;
      font-size: 0.78rem;
      line-height: 1.28;
      overflow-wrap: anywhere;
    }
    .wcd-ruhr-slot.is-active {
      border-style: solid;
      border-color: #fbbf24;
      background: rgba(245, 158, 11, 0.14);
    }
    .wcd-ruhr-slot.is-filled {
      border-style: solid;
      border-color: #38bdf8;
      background: rgba(56, 189, 248, 0.12);
    }
    .wcd-ruhr-slot.is-locked-ok {
      border-style: solid;
      border-color: #22c55e;
      background: rgba(34, 197, 94, 0.14);
      color: #dcfce7;
    }
    .wcd-ruhr-slot small {
      font-size: 0.65rem;
      font-weight: 900;
      text-transform: uppercase;
      color: #fde68a;
      letter-spacing: 0.04em;
    }
    .wcd-token-tray {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .wcd-token-chip {
      appearance: none;
      min-height: 44px;
      padding: 6px 10px;
      border-radius: 8px;
      border: 1.5px solid #475569;
      background: #1e293b;
      color: #f8fafc;
      font-size: 0.76rem;
      font-weight: 700;
      cursor: pointer;
      text-align: left;
      overflow-wrap: anywhere;
    }
    .wcd-token-chip.is-used {
      opacity: 0.45;
      border-style: dashed;
    }
    .wcd-stamp-row,
    .wcd-volcano-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
      padding: 8px 10px;
      border-radius: 9px;
      border: 1px solid #334155;
      background: #0f172a;
      color: #f1f5f9;
      font-size: 0.79rem;
      line-height: 1.32;
    }
    .wcd-stamp-row > span,
    .wcd-volcano-row > span {
      flex: 1 1 200px;
      min-width: 0;
      overflow-wrap: anywhere;
    }
    .wcd-stamp-btns {
      display: flex;
      gap: 5px;
      flex: 0 0 auto;
    }
    .wcd-mini-toggle {
      appearance: none;
      min-height: 40px;
      padding: 5px 9px;
      border-radius: 7px;
      border: 1.5px solid #475569;
      background: #1e293b;
      color: #e2e8f0;
      font-size: 0.72rem;
      font-weight: 800;
      cursor: pointer;
      white-space: nowrap;
    }
    .wcd-mini-toggle.is-picked-ok {
      border-color: #22c55e;
      background: rgba(34, 197, 94, 0.22);
      color: #dcfce7;
    }
    .wcd-mini-toggle.is-picked-warn {
      border-color: #f59e0b;
      background: rgba(245, 158, 11, 0.24);
      color: #fef3c7;
    }
    .wcd-seat-bar-wrap {
      padding: 9px 10px;
      border-radius: 10px;
      border: 1px solid #334155;
      background: #0b1120;
    }
    .wcd-seat-bar-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
      font-size: 0.76rem;
      font-weight: 800;
      color: #f8fafc;
      margin-bottom: 6px;
    }
    .wcd-seat-track {
      position: relative;
      height: 22px;
      border-radius: 999px;
      background: #1e293b;
      border: 1px solid #475569;
      overflow: hidden;
      display: flex;
    }
    .wcd-seat-seg {
      height: 100%;
      transition: width 0.2s ease;
    }
    .wcd-seat-majority-line {
      position: absolute;
      left: 50.17%;
      top: 0;
      bottom: 0;
      width: 2px;
      background: #f8fafc;
      pointer-events: none;
    }
    .wcd-seat-note {
      margin: 6px 0 0;
      font-size: 0.74rem;
      color: #cbd5e1;
      line-height: 1.35;
    }
    .wcd-party-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 6px;
    }
    .wcd-party-btn {
      appearance: none;
      width: 100%;
      min-height: 44px;
      padding: 6px 8px;
      border-radius: 8px;
      border: 1.5px solid #475569;
      background: #0f172a;
      color: #f1f5f9;
      font-size: 0.73rem;
      font-weight: 800;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 2px;
      text-align: left;
      overflow-wrap: anywhere;
    }
    .wcd-party-btn.is-active {
      border-color: #fbbf24;
      background: rgba(245, 158, 11, 0.2);
      color: #fef3c7;
    }
    .wcd-party-btn small {
      font-size: 0.68rem;
      opacity: 0.9;
    }

    /* Easy Read (BDA 2023) high-contrast overrides for Phase-2 tactile boards */
    .wcd-shell.hh-er-bda-mode .wcd-tactile-badge {
      background: #fef3c7 !important;
      color: #78350f !important;
      border-color: #b45309 !important;
    }
    .wcd-shell.hh-er-bda-mode .wcd-switch-btn,
    .wcd-shell.hh-er-bda-mode .wcd-ruhr-slot,
    .wcd-shell.hh-er-bda-mode .wcd-token-chip,
    .wcd-shell.hh-er-bda-mode .wcd-stamp-row,
    .wcd-shell.hh-er-bda-mode .wcd-volcano-row,
    .wcd-shell.hh-er-bda-mode .wcd-mini-toggle,
    .wcd-shell.hh-er-bda-mode .wcd-seat-bar-wrap,
    .wcd-shell.hh-er-bda-mode .wcd-party-btn {
      background: #fffdf7 !important;
      color: #0f172a !important;
      border-color: #64748b !important;
    }
    .wcd-shell.hh-er-bda-mode .wcd-ruhr-slot small,
    .wcd-shell.hh-er-bda-mode .wcd-seat-note,
    .wcd-shell.hh-er-bda-mode .wcd-seat-bar-head,
    .wcd-shell.hh-er-bda-mode .wcd-party-btn small {
      color: #1e293b !important;
    }
    .wcd-shell.hh-er-bda-mode .wcd-switch-btn.is-on,
    .wcd-shell.hh-er-bda-mode .wcd-ruhr-slot.is-active,
    .wcd-shell.hh-er-bda-mode .wcd-mini-toggle.is-picked-warn,
    .wcd-shell.hh-er-bda-mode .wcd-party-btn.is-active {
      background: #fef3c7 !important;
      color: #78350f !important;
      border-color: #b45309 !important;
    }
    .wcd-shell.hh-er-bda-mode .wcd-switch-btn.is-locked-ok,
    .wcd-shell.hh-er-bda-mode .wcd-ruhr-slot.is-locked-ok,
    .wcd-shell.hh-er-bda-mode .wcd-mini-toggle.is-picked-ok {
      background: #ecfdf5 !important;
      color: #065f46 !important;
      border-color: #047857 !important;
    }
    .wcd-shell.hh-er-bda-mode .wcd-switch-pill {
      background: #e2e8f0 !important;
      color: #0f172a !important;
      border-color: #475569 !important;
    }
    .wcd-shell.hh-er-bda-mode .wcd-switch-btn.is-on .wcd-switch-pill {
      background: #b45309 !important;
      color: #fdfbf4 !important;
      border-color: #78350f !important;
    }
    .wcd-shell.hh-er-bda-mode .wcd-seat-majority-line {
      background: #0f172a !important;
    }
    .wcd-shell.hh-er-bda-mode .wcd-seat-track {
      background: #e2e8f0 !important;
      border-color: #475569 !important;
    }

    /* Responsive: crisp single-row mobile tabs & compact header <= 150px at 390px */
    @media (max-width: 896px) {
      .wcd-cover-stage,
      .wcd-main-split {
        grid-template-columns: 1fr;
        padding: 12px;
      }
      .wcd-trail-strip {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
      .wcd-switch-grid,
      .wcd-slot-row {
        grid-template-columns: 1fr;
      }
      .wcd-party-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }
    @media (max-width: 640px) {
      .wcd-shell {
        border-radius: 10px;
      }
      .wcd-shell .hh-er-brand-bar {
        padding: 4px 8px;
        gap: 3px 6px;
      }
      .wcd-shell .hh-er-era-pill {
        display: none;
      }
      .wcd-shell .hh-er-brand-left {
        gap: 6px;
      }
      .wcd-shell .hh-er-crest {
        width: 24px;
        height: 24px;
        font-size: 0.76rem;
      }
      .wcd-shell .hh-er-hub-name {
        font-size: 0.78rem;
      }
      .wcd-shell .hh-er-series-sub {
        font-size: 0.6rem;
        letter-spacing: 0.06em;
      }
      .wcd-shell .hh-er-brand-right {
        width: 100%;
        gap: 4px;
        justify-content: space-between;
      }
      .wcd-shell .hh-er-a11y-btn,
      .wcd-shell .hh-er-soft-clock,
      .wcd-shell .hh-er-lock-meter {
        font-size: 0.64rem;
        padding: 2px 6px;
      }
      .wcd-topbar {
        padding: 4px 8px;
        gap: 5px;
      }
      .wcd-step-pill,
      .wcd-util-btn {
        min-height: 44px;
        padding: 4px 9px;
        font-size: 0.7rem;
      }
      .wcd-wrap,
      .wcd-debrief-wrap {
        padding: 10px;
      }
      .wcd-dossier-card {
        padding: 12px;
      }
      .wcd-status-strip {
        padding: 7px 9px;
        font-size: 0.74rem;
      }
      .wcd-status-metrics {
        gap: 6px 10px;
      }
      .wcd-shell .hh-er-glossary-pop {
        position: fixed;
        left: 14px;
        right: 14px;
        bottom: 14px;
        top: auto;
        max-width: none;
        width: auto;
        z-index: 99998;
      }
      .wcd-trail-strip {
        grid-template-columns: 1fr;
        padding: 8px 10px;
      }
    }
  `;
  document.head.appendChild(style);
}

function computeContainedBox(stage, img) {
  const sRect = stage.getBoundingClientRect();
  const sw = sRect.width || 1;
  const sh = sRect.height || 1;
  const nw = img?.naturalWidth || sw;
  const nh = img?.naturalHeight || sh;
  const scale = Math.min(sw / nw, sh / nh);
  const rw = nw * scale;
  const rh = nh * scale;
  const ox = (sw - rw) / 2;
  const oy = (sh - rh) / 2;
  return { sw, sh, rw, rh, ox, oy };
}

function syncPinToContainedImage(wrap) {
  if (!wrap) return;
  const stage = wrap.querySelector('[data-loupe-stage]');
  const img = wrap.querySelector('[data-loupe-img]');
  const pin = wrap.querySelector('[data-loupe-pin]');
  if (!stage || !img || !pin) return;
  const cx = Number(wrap.getAttribute('data-clue-x')) || 50;
  const cy = Number(wrap.getAttribute('data-clue-y')) || 50;
  const apply = () => {
    const { sw, sh, rw, rh, ox, oy } = computeContainedBox(stage, img);
    const px = ((ox + (cx / 100) * rw) / sw) * 100;
    const py = ((oy + (cy / 100) * rh) / sh) * 100;
    pin.style.left = `${px.toFixed(2)}%`;
    pin.style.top = `${py.toFixed(2)}%`;
  };
  if (img.complete && img.naturalWidth > 0) apply();
  else img.addEventListener('load', apply, { once: true });
}

function bindWeimarLoupeControls(rootEl, onClueUnlocked) {
  if (!rootEl || rootEl.__wcdLoupeBound) return;
  rootEl.__wcdLoupeBound = true;

  const positionLensAtImagePct = (wrap, imgPctX, imgPctY) => {
    const stage = wrap.querySelector('[data-loupe-stage]');
    const lens = wrap.querySelector('[data-loupe-lens]');
    const img = wrap.querySelector('[data-loupe-img]');
    if (!stage || !lens || !img) return;
    const { sw, sh, rw, rh, ox, oy } = computeContainedBox(stage, img);
    if (sw <= 2 || sh <= 2) return;
    const clampedX = Math.max(3, Math.min(97, imgPctX));
    const clampedY = Math.max(3, Math.min(97, imgPctY));
    const stageX = ox + (clampedX / 100) * rw;
    const stageY = oy + (clampedY / 100) * rh;
    const zoom = 2.4;
    lens.style.left = `${stageX}px`;
    lens.style.top = `${stageY}px`;
    lens.style.backgroundRepeat = 'no-repeat';
    lens.style.backgroundColor = '#050811';
    lens.style.backgroundSize = `${rw * zoom}px ${rh * zoom}px`;
    lens.style.backgroundPosition = `${-(clampedX / 100) * rw * zoom + 54}px ${-(clampedY / 100) * rh * zoom + 54}px`;
    stage.classList.add('is-zooming');
  };

  rootEl.addEventListener('pointermove', (e) => {
    const stage = e.target.closest('[data-loupe-stage]');
    if (!stage) return;
    const wrap = stage.closest('[data-loupe-wrap]');
    const img = wrap?.querySelector('[data-loupe-img]');
    if (!wrap || !img) return;
    const rect = stage.getBoundingClientRect();
    const { rw, rh, ox, oy } = computeContainedBox(stage, img);
    const relX = ((e.clientX - rect.left - ox) / Math.max(1, rw)) * 100;
    const relY = ((e.clientY - rect.top - oy) / Math.max(1, rh)) * 100;
    positionLensAtImagePct(wrap, relX, relY);
  });

  rootEl.addEventListener(
    'pointerleave',
    (e) => {
      const stage = e.target.closest?.('[data-loupe-stage]');
      if (stage && !stage.dataset.pinnedZoom) {
        stage.classList.remove('is-zooming');
      }
    },
    true,
  );

  rootEl.addEventListener('click', (e) => {
    const spotBtn = e.target.closest('[data-loupe-spot]');
    const stageHit = !spotBtn ? e.target.closest('[data-loupe-stage]') : null;
    if (!spotBtn && !stageHit) return;
    const wrap = (spotBtn || stageHit).closest('[data-loupe-wrap]');
    if (!wrap) return;
    const loupeId = wrap.getAttribute('data-loupe-wrap');
    const cx = Number(wrap.getAttribute('data-clue-x')) || 50;
    const cy = Number(wrap.getAttribute('data-clue-y')) || 50;
    const stage = wrap.querySelector('[data-loupe-stage]');
    if (stage) {
      if (spotBtn && stage.dataset.pinnedZoom === '1') {
        delete stage.dataset.pinnedZoom;
        stage.classList.remove('is-zooming');
      } else {
        stage.dataset.pinnedZoom = '1';
        positionLensAtImagePct(wrap, cx, cy);
      }
    }
    if (typeof onClueUnlocked === 'function') {
      onClueUnlocked(loupeId, wrap);
    }
  });
}

export function mountWeimarCrisisDesk(stageEl, _pools, ctx = {}) {
  ensureWeimarStyles();

  const unitId = ctx.unitId || 'weimar_nazi_germany';
  const activeStageMode = String(ctx.stageMode || 'gcse').toLowerCase() === 'ks3' ? 'ks3' : 'gcse';
  const embeddedInArcade = Boolean(ctx.embeddedInArcade);
  const unitBridge =
    unitId === 'aqa_germany'
      ? { unitId: 'aqa_germany', unitLabel: 'AQA GCSE Germany', quizLabel: 'Play Unit Quiz' }
      : { unitId: 'weimar_nazi_germany', unitLabel: 'GCSE Weimar & Nazi Germany', quizLabel: 'Play Unit Quiz' };

  const { previewAll, requestedRoom } = parseEscapePreviewParams({
    cover: 'cover',
    prologue: 'prologue',
    '1': 'desk:0', room1: 'desk:0',
    '2': 'desk:1', room2: 'desk:1',
    '3': 'desk:2', room3: 'desk:2',
    '4': 'desk:3', room4: 'desk:3',
    '5': 'desk:4', room5: 'desk:4',
    epilogue: 'epilogue',
    summary: 'summary',
    debrief: 'summary',
  });

  const persisted = loadPersistedState();

  let mode = persisted?.mode || 'cover'; // 'cover' | 'prologue' | 'desk' | 'epilogue' | 'summary'
  let cinemaIdx = Number.isInteger(persisted?.cinemaIdx) ? persisted.cinemaIdx : 0;
  let idx = Number.isInteger(persisted?.idx)
    ? Math.max(0, Math.min(CRISIS_DOSSIERS.length - 1, persisted.idx))
    : 0;
  if (requestedRoom) {
    if (requestedRoom.startsWith('desk:')) {
      mode = 'desk';
      idx = Number(requestedRoom.split(':')[1]) || 0;
    } else {
      mode = requestedRoom;
    }
  } else if (previewAll && mode === 'cover') {
    mode = 'desk';
  }
  let autoPushPaused = false;
  let xpAwarded = Boolean(persisted?.xpAwarded);
  let timedOut = Boolean(persisted?.timedOut);
  let isFullscreen = false;
  let audioMuted = false;
  let article48PanelOpen = Boolean(persisted?.article48PanelOpen);
  let stepReminder = '';

  const solvedDossiers = new Set(Array.isArray(persisted?.solvedDossiers) ? persisted.solvedDossiers : []);
  const inspectedLoupes = new Set(Array.isArray(persisted?.inspectedLoupes) ? persisted.inspectedLoupes : []);
  const article48Log = new Set(Array.isArray(persisted?.article48Log) ? persisted.article48Log : []);
  const selections = persisted?.selections && typeof persisted.selections === 'object' ? { ...persisted.selections } : {};
  const answeredMap = persisted?.answeredMap && typeof persisted.answeredMap === 'object' ? { ...persisted.answeredMap } : {};

  let debriefState = {
    savedResponse: persisted?.debrief?.savedResponse || '',
    selectedChoice: persisted?.debrief?.selectedChoice || '',
    submitted: Boolean(persisted?.debrief?.submitted),
    selfChecks: Array.isArray(persisted?.debrief?.selfChecks) ? [...persisted.debrief.selfChecks] : [false, false],
  };

  let shellEl = null;
  let destroyed = false;
  let lastWaitShown = -1;

  const cinemaVoice = createEscapeCinemaVoicePlayer();
  const ambience = createEscapeRoomAmbience();
  const periodMusic = new PeriodChamberMusic('weimar_1918', () => !destroyed && Boolean(shellEl?.isConnected));
  const FILE_AUDIO_GUIDES = {
    kapp_1920: {
      clip: 'weimar_file_1',
      script:
        'Berlin, March nineteen twenty. Armed Freikorps veterans march through the Brandenburg Gate while the regular army refuses to fire on fellow soldiers. President Ebert’s cabinet flees the capital. Inspect the photograph with your loupe, then decide how the Republic can paralyse the coup.',
    },
    ruhr_1923: {
      clip: 'weimar_file_2',
      script:
        'Nineteen twenty-three: the year of crisis. French and Belgian troops occupy the industrial Ruhr, striking workers are paid with freshly printed banknotes, and savings evaporate overnight. Examine the archive photograph closely, then reconstruct the three-step sequence that rescued the currency.',
    },
    munich_1923: {
      clip: 'weimar_file_3',
      script:
        'Munich, November nineteen twenty-three. Adolf Hitler’s beer-hall putsch collapses under Bavarian police fire in minutes—yet the courtroom trial hands him national headlines and a remarkably light sentence. Audit each claim on your desk as Verified History or Putsch Myth.',
    },
    golden_1924: {
      clip: 'weimar_file_4',
      script:
        'Nineteen twenty-four to twenty-nine: Berlin’s cabarets glitter and Stresemann wins international respect at Locarno and Geneva. Yet Stresemann himself warns that Germany is dancing on a volcano. Sort each policy card into Surface Recovery or Hidden Volcano Danger.',
    },
    intrigue_1933: {
      clip: 'weimar_file_5',
      script:
        'Winter, nineteen thirty-two to thirty-three. Six million Germans are out of work, democracy is paralysed by Article forty-eight decrees, and no party holds a Reichstag majority. Model the November nineteen thirty-two seats, inspect the intrigue, and stamp the fatal appointment.',
    },
  };

  let activeGuideId = '';
  let cinemaAdvanceTimer = null;

  function updateWeimarGuideBtn() {
    if (!shellEl) return;
    shellEl.querySelectorAll('[data-wcd-guide]').forEach((btn) => {
      const did = btn.getAttribute('data-wcd-guide');
      const playing = activeGuideId === did && !audioMuted;
      btn.classList.toggle('is-playing', playing);
      btn.setAttribute('aria-pressed', String(playing));
      btn.textContent = playing ? '⏹ Stop File Briefing' : '🎧 Listen to File Briefing';
    });
  }

  function stopFileGuide() {
    activeGuideId = '';
    cinemaVoice.stop();
    periodMusic.setDucked(false);
    ambience.setDucked(false);
    updateWeimarGuideBtn();
  }

  function toggleFileGuide(dossierId) {
    const g = FILE_AUDIO_GUIDES[dossierId];
    if (!g) return;
    if (activeGuideId === dossierId && !audioMuted) {
      stopFileGuide();
      return;
    }
    if (audioMuted) {
      audioMuted = false;
      cinemaVoice.setMuted(false);
      periodMusic.setMuted(false);
      ambience.setMuted(false);
      ambience.unlock();
      ambience.setScene(resolveWeimarAmbience());
    }
    clearCinemaTimer();
    activeGuideId = dossierId;
    wakeWeimarAudio();
    ambience.unlock();
    periodMusic.setDucked(true);
    ambience.setDucked(true);
    updateWeimarGuideBtn();
    cinemaVoice.play(g.clip, {
      onEnded: () => {
        if (activeGuideId === dossierId) {
          activeGuideId = '';
          periodMusic.setDucked(false);
          ambience.setDucked(false);
          updateWeimarGuideBtn();
        }
      },
      onError: () => {
        if (activeGuideId === dossierId) {
          activeGuideId = '';
          periodMusic.setDucked(false);
          ambience.setDucked(false);
          updateWeimarGuideBtn();
        }
      },
    });
  }

  function resolveWeimarAmbience() {
    if (mode === 'summary') return null;
    if (mode === 'epilogue') return 'weimar_finale';
    if (mode === 'cover' || mode === 'prologue') return 'weimar_1919';
    const dId = CRISIS_DOSSIERS[idx]?.id;
    if (dId === 'ruhr_1923' || dId === 'munich_1923') return 'weimar_1923';
    if (dId === 'golden_1924') return 'weimar_1926';
    if (dId === 'intrigue_1933') return 'weimar_1929';
    return 'weimar_1919';
  }

  function clearCinemaTimer() {
    if (cinemaAdvanceTimer) {
      clearTimeout(cinemaAdvanceTimer);
      cinemaAdvanceTimer = null;
    }
  }

  function canAutoPush() {
    return (
      !destroyed &&
      !previewAll &&
      !autoPushPaused &&
      !shellEl?.classList.contains('hh-er-bda-mode')
    );
  }

  function advanceToNextDossierOrEpilogue() {
    cinemaVoice.stop();
    periodMusic.setDucked(false);
    ambience.setDucked(false);
    cooldown.reset();
    stepReminder = '';
    article48PanelOpen = false;
    if (idx + 1 < CRISIS_DOSSIERS.length) {
      idx++;
      lastWaitShown = -1;
      hintCtrl.enterStage(CRISIS_DOSSIERS[idx].id, CRISIS_DOSSIERS[idx].shortTab);
      ambience.setScene(resolveWeimarAmbience());
      persistState();
      render();
    } else {
      startCinema('epilogue');
    }
  }

  const doorPush = createDoorwayPushController({
    durationMs: 3200,
    canAutoPush,
    onAdvance: () => {
      if (!destroyed && mode === 'desk') advanceToNextDossierOrEpilogue();
    },
  });

  function renderWcdDoorPushHTML() {
    const nextLabel =
      idx + 1 < CRISIS_DOSSIERS.length
        ? `Open File ${idx + 2} (${CRISIS_DOSSIERS[idx + 1].year})`
        : 'Watch 1933 Archive Conclusion';
    const line =
      idx + 1 < CRISIS_DOSSIERS.length
        ? `Filing dossier ${idx + 1} — opening the ${CRISIS_DOSSIERS[idx + 1].year} Chancellery telegram…`
        : 'All five crisis files verified — stepping into the 1933 archive conclusion…';
    const ps = doorPush.getState();
    return renderDoorwayPushBannerHTML({
      active: Boolean(ps.active),
      line,
      continueLabel: nextLabel,
      continueId: 'wcd-next-btn',
      continueClass: 'wcd-next-btn',
      stayAttrs: 'data-hh-cancel-push="1"',
    });
  }

  const hintStagesCfg = {};
  CRISIS_DOSSIERS.forEach((c) => {
    hintStagesCfg[c.id] = { label: c.shortTab };
  });

  const hintCtrl = createThreeTierHintController({
    stages: hintStagesCfg,
    waitGateSeconds: 45,
    onUpdate: () => {
      if (!destroyed && shellEl && mode === 'desk') refreshHintSlot();
      persistState();
    },
  });

  if (persisted?.hintSnapshots && typeof persisted.hintSnapshots === 'object') {
    CRISIS_DOSSIERS.forEach((c) => {
      if (persisted.hintSnapshots[c.id]) {
        hintCtrl.restoreStage(c.id, persisted.hintSnapshots[c.id]);
      }
    });
  }

  function persistState() {
    const hintSnapshots = {};
    CRISIS_DOSSIERS.forEach((c) => {
      hintSnapshots[c.id] = hintCtrl.getStageState(c.id);
    });
    savePersistedState({
      mode,
      cinemaIdx,
      idx,
      xpAwarded,
      timedOut,
      article48PanelOpen,
      solvedDossiers: [...solvedDossiers],
      inspectedLoupes: [...inspectedLoupes],
      article48Log: [...article48Log],
      selections,
      answeredMap,
      hintSnapshots,
      debrief: debriefState,
    });
  }

  function syncTimerButtonsInDom(hiddenFlag) {
    if (!shellEl) return;
    shellEl.querySelectorAll('[data-hh-a11y="timer"]').forEach((btn) => {
      btn.classList.toggle('is-active', hiddenFlag);
      btn.setAttribute('aria-pressed', hiddenFlag ? 'true' : 'false');
      const span = btn.querySelector('span');
      if (span) span.textContent = hiddenFlag ? 'Extra Time On' : 'Hide Timer / Extra Time';
    });
  }

  const softTimer = createSoftPacingTimer({
    targetMinutes: 20,
    mode: 'countup',
    onTick: (snap) => {
      if (destroyed || !shellEl) return;
      const slot = shellEl.querySelector('#wcd-clock-slot');
      if (slot) slot.innerHTML = renderSoftPacingClockHTML(snap, { allowExtraTimeToggle: true });
      if (mode === 'desk') {
        const d = CRISIS_DOSSIERS[idx];
        const st = hintCtrl.getStageState(d.id);
        if (!answeredMap[d.id] && st.waitRemainingSec !== lastWaitShown) {
          lastWaitShown = st.waitRemainingSec;
          refreshHintSlot();
        }
      }
    },
    onTargetReached: () => {
      if (destroyed || mode === 'summary') return;
      cinemaVoice.stop();
      periodMusic.setDucked(false);
      timedOut = true;
      mode = 'summary';
      softTimer.pause();
      persistState();
      render();
    },
  });
  let hasSessionAwardedXp = Boolean(persisted?.xpAwarded);
  if (mode === 'desk') {
    softTimer.start();
  }

  const cooldown = createDiagnosticCooldown({
    cooldownSeconds: 6,
    onTick: (remaining, feedback) => {
      if (destroyed || !shellEl) return;
      const slot = shellEl.querySelector('#wcd-cooldown-slot');
      if (slot) {
        slot.innerHTML = renderDiagnosticCooldownHTML({
          remainingSec: remaining,
          feedbackMessage: feedback,
          heading: 'Pause & Check the Evidence',
        });
      }
      setInputsDisabled(remaining > 0);
    },
    onReady: () => {
      if (destroyed || !shellEl) return;
      setInputsDisabled(false);
    },
  });

  function setInputsDisabled(disabled) {
    if (!shellEl) return;
    const d = CRISIS_DOSSIERS[idx];
    const isSolved = Boolean(answeredMap[d.id]);
    if (isSolved) return;
    shellEl
      .querySelectorAll('.wcd-opt-btn, .wcd-switch-btn, .wcd-ruhr-slot, .wcd-token-chip, .wcd-mini-toggle, .wcd-party-btn')
      .forEach((btn) => {
        btn.disabled = disabled;
      });
    const submitBtn = shellEl.querySelector('#wcd-submit-btn');
    if (submitBtn) {
      const sel = selections[d.id] || {};
      const tactile = evaluateTactileStep2A(d, sel);
      const ready = tactile.ready && Number.isInteger(sel.factorIdx);
      submitBtn.disabled = disabled || !ready;
    }
  }

  function weimarMusicMode() {
    if (mode === 'epilogue' || mode === 'summary') return 'weimar_1933';
    if (mode === 'desk') {
      if (idx === 1 || idx === 2) return 'weimar_1923';
      if (idx === 3) return 'weimar_golden';
      if (idx === 4) return 'weimar_1933';
    }
    return 'weimar_1918';
  }

  function wakeWeimarAudio() {
    if (audioMuted) return null;
    periodMusic.wake(weimarMusicMode());
    const aCtx = arcadeAudio.ensureContext();
    if (aCtx) window.__hhRegisterAudioCtx?.(aCtx);
    return aCtx;
  }

  function playWeimarClip(clipId) {
    if (audioMuted) return;
    clearCinemaTimer();
    periodMusic.setDucked(true);
    ambience.setDucked(true);
    cinemaVoice.play(clipId, () => {
      periodMusic.setDucked(false);
      ambience.setDucked(false);
      if (!canAutoPush() || (mode !== 'prologue' && mode !== 'epilogue')) return;
      cinemaAdvanceTimer = setTimeout(() => {
        cinemaAdvanceTimer = null;
        if (!canAutoPush()) return;
        const isEnd = mode === 'epilogue';
        const arr = isEnd ? WEIMAR_EPILOGUE : WEIMAR_PROLOGUE;
        if (cinemaIdx < arr.length - 1) {
          cinemaIdx += 1;
          persistState();
          render();
          playWeimarClip(`${isEnd ? 'weimar_end' : 'weimar_pro'}_${cinemaIdx + 1}`);
        } else if (isEnd) {
          mode = 'summary';
          ambience.setScene(null);
          persistState();
          render();
        } else {
          mode = 'desk';
          hintCtrl.enterStage(CRISIS_DOSSIERS[idx].id, CRISIS_DOSSIERS[idx].shortTab);
          ambience.setScene(resolveWeimarAmbience());
          persistState();
          render();
        }
      }, 1400);
    });
  }

  function playSfx(fn) {
    if (!audioMuted) fn?.();
  }

  function toggleFullscreen(forceVal) {
    if (embeddedInArcade) return;
    isFullscreen = typeof forceVal === 'boolean' ? forceVal : !isFullscreen;
    if (typeof document !== 'undefined') {
      const isMobileViewport = typeof window !== 'undefined' && window.innerWidth <= 932;
      if (isFullscreen && !isMobileViewport && document.documentElement.requestFullscreen && !document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else if (!isFullscreen && document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    }
    render();
  }

  const onFsChange = () => {
    if (typeof document !== 'undefined' && !document.fullscreenElement && isFullscreen) {
      isFullscreen = false;
      render();
    }
  };
  if (typeof document !== 'undefined') {
    document.addEventListener('fullscreenchange', onFsChange);
  }

  function startCinema(targetMode) {
    doorPush.clear();
    clearCinemaTimer();
    activeGuideId = '';
    cinemaVoice.stop();
    cooldown.reset();
    wakeWeimarAudio();
    ambience.unlock();
    mode = targetMode;
    cinemaIdx = 0;
    ambience.setScene(resolveWeimarAmbience());
    const clipPrefix = targetMode === 'epilogue' ? 'weimar_end' : 'weimar_pro';
    persistState();
    render();
    playWeimarClip(`${clipPrefix}_1`);
  }

  function resetAndReplay() {
    doorPush.clear();
    clearCinemaTimer();
    wakeWeimarAudio();
    stopFileGuide();
    cooldown.reset();
    hintCtrl.reset();
    softTimer.reset();
    softTimer.pause();
    clearPersistedState();

    idx = 0;
    timedOut = false;
    article48PanelOpen = false;
    stepReminder = '';
    lastWaitShown = -1;
    solvedDossiers.clear();
    inspectedLoupes.clear();
    article48Log.clear();
    Object.keys(selections).forEach((k) => delete selections[k]);
    Object.keys(answeredMap).forEach((k) => delete answeredMap[k]);
    debriefState = { savedResponse: '', selectedChoice: '', submitted: false, selfChecks: [false, false] };
    mode = 'cover';
    ambience.setScene(resolveWeimarAmbience());
    render();
    clearPersistedState();
  }

  function submitDecision() {
    const d = CRISIS_DOSSIERS[idx];
    if (!d || answeredMap[d.id] || cooldown.isCoolingDown()) return;
    wakeWeimarAudio();

    const loupeId = `wcd-loupe-${d.id}`;
    const clueFound = inspectedLoupes.has(loupeId);
    const sel = selections[d.id] || {};
    const tactile = evaluateTactileStep2A(d, sel);
    if (!tactile.ready || !Number.isInteger(sel.factorIdx)) return;

    if (!inspectedLoupes.has(loupeId)) {
      stepReminder =
        'Step 1 first: tap the archival photograph or the Zoom button (2.4×) to record the visual clue before filing.';
      render();
      return;
    }
    stepReminder = '';

    const factorOpt = d.factorOptions[sel.factorIdx];
    const bothRight = Boolean(tactile.correct && factorOpt?.correct);
    const qId = generateQuestionId(unitId, d.year, d.title);
    const correctPolicy = d.policyOptions.find((o) => o.correct);
    const correctFactor = d.factorOptions.find((o) => o.correct);

    if (bothRight) {
      answeredMap[d.id] = { policyIdx: sel.policyIdx, factorIdx: sel.factorIdx, guided: false };
      solvedDossiers.add(d.id);
      hintCtrl.markSolved(d.id);
      cooldown.reset();
      playSfx(() => arcadeAudio.correct());
      ambience.playSfx('door_rumble');
      doorPush.trigger(
        idx + 1 < CRISIS_DOSSIERS.length ? `desk:${idx + 1}` : 'epilogue',
        idx + 1 < CRISIS_DOSSIERS.length
          ? `Filing dossier ${idx + 1} — opening the ${CRISIS_DOSSIERS[idx + 1].year} Chancellery telegram…`
          : 'All five crisis files verified — stepping into the 1933 archive conclusion…',
      );
      recordQuestionResult(
        qId,
        true,
        {
          id: qId,
          q: `${d.year}: ${d.title}`,
          a: `${correctPolicy?.label || ''} | ${correctFactor?.label || ''}`,
          source: d.title,
          explanation: d.examNote,
        },
        unitId,
      );
      persistState();
      render();
      return;
    }

    let feedback = d.wrongBothMsg;
    let misconceptionTag = `${d.shortTab}: re-check both the response and underlying structural weakness.`;
    if (!tactile.correct && factorOpt?.correct) {
      feedback = d.wrongPolicyMsg;
      misconceptionTag = `${d.shortTab}: desk board setup did not match the evidence in the telegram.`;
    } else if (tactile.correct && !factorOpt?.correct) {
      feedback = d.wrongFactorMsg;
      misconceptionTag = `${d.shortTab}: linked the wrong time period or structural weakness.`;
    }

    hintCtrl.recordWrongAttempt(d.id, misconceptionTag);
    playSfx(() => arcadeAudio.wrong());
    recordQuestionResult(
      qId,
      false,
      {
        id: qId,
        q: `${d.year}: ${d.title}`,
        a: `${correctPolicy?.label || ''} | ${correctFactor?.label || ''}`,
        source: d.title,
        explanation: d.examNote,
      },
      unitId,
    );
    persistState();
    cooldown.trigger(feedback);
    refreshHintSlot();
  }

  function applyGuidedUnlock(stageId) {
    const dIdx = CRISIS_DOSSIERS.findIndex((c) => c.id === stageId);
    if (dIdx < 0) return;
    const d = CRISIS_DOSSIERS[dIdx];
    const pIdx = d.policyOptions.findIndex((o) => o.correct);
    const fIdx = d.factorOptions.findIndex((o) => o.correct);
    inspectedLoupes.add(`wcd-loupe-${d.id}`);
    selections[d.id] = { ...buildWinningTactileState(d), policyIdx: pIdx, factorIdx: fIdx };
    answeredMap[d.id] = { policyIdx: pIdx, factorIdx: fIdx, guided: true };
    solvedDossiers.add(d.id);
    stepReminder = '';
    cooldown.reset();
    hintCtrl.markSolved(d.id);
    playSfx(() => arcadeAudio.correct());
    persistState();
    render();
  }

  function renderHintPanelForCurrent() {
    const d = CRISIS_DOSSIERS[idx];
    const st = hintCtrl.getStageState(d.id);
    return renderThreeTierHintPanelHTML({
      stageId: d.id,
      npcName: 'Reichstag Archivist',
      npcRole: 'Constitutional Records Guide',
      stageState: st,
      tiers: d.hints,
      guidedActionLabel: 'Confirm Guided Filing & Unlock Dossier',
      guidedBypassAttr: 'data-hh-guided-unlock',
    });
  }

  function refreshHintSlot() {
    if (!shellEl) return;
    const slot = shellEl.querySelector('#wcd-hint-slot');
    if (slot) slot.innerHTML = renderHintPanelForCurrent();
  }

  function renderTrailStripHTML() {
    return `
      <div class="wcd-trail-strip" aria-label="Weimar Chancellery Case Trail">
        ${CRISIS_DOSSIERS.map((c, cIdx) => {
          const done = solvedDossiers.has(c.id);
          return `
            <div class="wcd-trail-node ${done ? 'is-solved' : ''}">
              <strong>${done ? '✓' : '○'} File ${cIdx + 1} • ${c.year}</strong>
              <span>${c.shortTab.replace(/^\d+\.\s*/, '')}</span>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderTopChromeHTML() {
    const bdaActive = Boolean(shellEl?.classList.contains('hh-er-bda-mode'));
    const focusActive = Boolean(shellEl?.classList.contains('hh-er-line-focus'));
    const timerSnap = softTimer.getSnapshot();

    return `
      ${renderEscapeBrandBarHTML({
        eraTag: 'GCSE • WEIMAR 1918–1933',
        seriesLabel: 'Chancellor on the Brink: Weimar Crisis Desk',
        locksCracked: solvedDossiers.size,
        totalLocks: CRISIS_DOSSIERS.length,
        timerHTML: `<span id="wcd-clock-slot">${renderSoftPacingClockHTML(timerSnap, { allowExtraTimeToggle: true })}</span>`,
        a11yControlsHTML: renderEscapeA11yToolbarHTML({
          bdaMode: bdaActive,
          lineFocus: focusActive,
          timerHidden: timerSnap.hidden,
          showTimerToggle: true,
        }),
      })}
      <div class="wcd-topbar">
        <div class="wcd-nav-pills">
          <button type="button" class="wcd-step-pill ${mode === 'cover' ? 'is-active' : ''}" data-wcd-mode="cover">Cover</button>
          <button type="button" class="wcd-step-pill ${mode === 'prologue' ? 'is-active' : ''}" data-wcd-cinema="prologue">Opening</button>
          ${CRISIS_DOSSIERS.map(
            (c, cIdx) => `
              <button type="button" class="wcd-step-pill ${mode === 'desk' && idx === cIdx ? 'is-active' : ''} ${solvedDossiers.has(c.id) ? 'is-done' : ''}" data-wcd-dossier="${cIdx}">
                ${solvedDossiers.has(c.id) ? '✓ ' : ''}${c.shortTab}
              </button>
            `,
          ).join('')}
          <button type="button" class="wcd-step-pill ${mode === 'epilogue' ? 'is-active' : ''}" data-wcd-cinema="epilogue">1933 End</button>
          <button type="button" class="wcd-step-pill ${mode === 'summary' ? 'is-active' : ''}" data-wcd-mode="summary">Report</button>
        </div>
        <div class="wcd-util-btns">
          <button type="button" class="wcd-util-btn" id="wcd-audio-btn" aria-label="${audioMuted ? 'Turn audio on' : 'Turn audio off'}">
            <i class="fa-solid ${audioMuted ? 'fa-volume-xmark' : 'fa-volume-high'}" aria-hidden="true"></i>
            <span>${audioMuted ? 'Muted' : 'Audio'}</span>
          </button>
          ${
            !embeddedInArcade
              ? `<button type="button" class="wcd-util-btn" id="wcd-fs-btn">
                   <i class="fa-solid ${isFullscreen ? 'fa-compress' : 'fa-expand'}" aria-hidden="true"></i>
                   <span>${isFullscreen ? 'Exit' : 'Full Screen'}</span>
                 </button>`
              : ''
          }
        </div>
      </div>
    `;
  }

  function renderCoverBodyHTML() {
    return `
      <div class="wcd-cover-stage">
        <div class="wcd-cover-plate">
          <img src="/images/upgraded/gcse-p3/weimar_l01_banner_berlin_revolution_1918.jpg" alt="November 1918 Berlin street crowd supporting the Ebert-Scheidemann Weimar Republic" />
          <div class="hh-er-cinema-caption">
            Berlin, November 1918 • Crowds back the Ebert–Scheidemann government after the Kaiser abdicated.
          </div>
        </div>
        <div>
          <div class="wcd-cover-kicker">
            CHANCELLERY ARCHIVE ANALYST • WEIMAR GERMANY (1918–1933)
          </div>
          <h2 class="wcd-cover-title">
            Chancellor on the Brink: Weimar Crisis Desk
          </h2>
          <p class="wcd-cover-copy">
            Review five Reich Chancellery files from the 1920 Kapp ${g('putsch')} to January 1933.
            Zoom each archival photograph and link the right policy response with the hidden weakness behind it—such as ${g('pr')}, ${g('article48')}, or foreign loans.
          </p>
          <button type="button" class="wcd-cover-cta-primary" data-wcd-cinema="prologue">
            <i class="fa-solid fa-play" aria-hidden="true"></i>
            <span>Watch Voiced 1918–1929 Opening</span>
          </button>
          <button type="button" class="hh-er-cover-secondary-cta" data-wcd-mode="desk">
            Skip Opening &rarr; Open File 1 (March 1920)
          </button>
        </div>
      </div>
      ${renderTrailStripHTML()}
    `;
  }

  function renderCinemaBodyHTML(isEnding) {
    const slides = isEnding ? WEIMAR_EPILOGUE : WEIMAR_PROLOGUE;
    const s = slides[cinemaIdx] || slides[0];
    const isLast = cinemaIdx >= slides.length - 1;

    const actionsHTML = isEnding
      ? `
        ${
          !isLast
            ? `<button type="button" class="wcd-cover-cta-primary" style="width:auto;margin:0;" id="wcd-cinema-next-btn">Next Scene (${cinemaIdx + 2}/${slides.length}) &rarr;</button>`
            : `<button type="button" class="wcd-cover-cta-primary" style="width:auto;margin:0;" id="wcd-open-summary-btn">Open Historian’s Case Report &rarr;</button>`
        }
        <button type="button" class="wcd-util-btn" id="wcd-cinema-replay-btn"><i class="fa-solid fa-rotate-left" aria-hidden="true"></i> Replay Voice</button>
      `
      : `
        ${
          !isLast
            ? `<button type="button" class="wcd-cover-cta-primary" style="width:auto;margin:0;" id="wcd-cinema-next-btn">Next Scene (${cinemaIdx + 2}/${slides.length}) &rarr;</button>`
            : `<button type="button" class="wcd-cover-cta-primary" style="width:auto;margin:0;" data-wcd-mode="desk">Open File 1 (March 1920) &rarr;</button>`
        }
        <button type="button" class="wcd-util-btn" id="wcd-cinema-replay-btn"><i class="fa-solid fa-rotate-left" aria-hidden="true"></i> Replay Voice</button>
        <button type="button" class="wcd-util-btn" data-wcd-mode="desk">Skip &rarr;</button>
      `;

    return renderAtmosphericCinemaHTML({
      topLeftLabel: isEnding
        ? 'HISTORYSTEP • WEIMAR ARCHIVE CONCLUSION (1933)'
        : 'HISTORYSTEP • WEIMAR ARCHIVE OPENING (1918–1929)',
      topRightLabel: `SCENE ${cinemaIdx + 1} OF ${slides.length}`,
      slideIndex: cinemaIdx,
      totalSlides: slides.length,
      vignetteTone: s.vignette,
      imgSrc: s.img,
      imgAlt: s.alt,
      caption: s.caption,
      credit: s.credit,
      heading: s.heading,
      narrationHTML: `<p style="margin:0;">${s.narration()}</p>`,
      actionsHTML,
      dotAttr: 'data-wcd-cdot',
      extraFooterHTML: renderTrailStripHTML(),
    });
  }

  function renderClueCalloutHTML(d, clueFound) {
    if (!clueFound) {
      return `
        <div class="wcd-clue-prompt">
          <strong>Step 1 — Inspect the photograph:</strong> Move over the plate or tap the pin to zoom 2.4× and log your visual clue.
        </div>
      `;
    }
    return `
      <div class="wcd-clue-callout">
        <div style="font-size:0.7rem;font-weight:900;letter-spacing:0.06em;text-transform:uppercase;margin-bottom:4px;">
          Visual Clue Logged (2.4×)
        </div>
        <div style="margin-bottom:4px;">
          <strong>Observed:</strong> ${d.clueVisual}
        </div>
        <div>
          <strong>Analyst Note:</strong> ${d.clueInsightHTML()}
        </div>
      </div>
    `;
  }

  function renderWeimarLoupeCardHTML(d, loupeId, clueFound) {
    return `
      <div class="hh-er-loupe-card" data-loupe-wrap="${loupeId}" data-clue-x="${d.clueX}" data-clue-y="${d.clueY}">
        <div class="hh-er-loupe-stage" data-loupe-stage="${loupeId}">
          <img src="${d.plateImg}" alt="${d.plateAlt}" data-loupe-img="${loupeId}" />
          <button type="button"
                  class="hh-er-loupe-target-pin ${clueFound ? 'is-found' : ''}"
                  data-loupe-pin="${loupeId}"
                  style="left:${d.clueX}%;top:${d.clueY}%;"
                  data-loupe-spot="${loupeId}"
                  aria-label="${d.clueBtnLabel}"
                  title="${d.clueBtnLabel}">
            <i class="fa-solid ${clueFound ? 'fa-check' : 'fa-magnifying-glass'}" aria-hidden="true"></i>
          </button>
          <div class="hh-er-loupe-lens" data-loupe-lens="${loupeId}" style="background-image:url('${d.plateImg}');"></div>
        </div>
        <div class="hh-er-loupe-toolbar">
          <button type="button" class="hh-er-loupe-btn ${clueFound ? 'is-active' : ''}" data-loupe-spot="${loupeId}">
            ${clueFound ? '✓ Clue Logged (Toggle Zoom)' : d.clueBtnLabel}
          </button>
          <span style="font-size:0.69rem;opacity:0.85;font-weight:700;">Hover or tap to magnify 2.4×</span>
        </div>
        <div class="hh-er-cinema-caption">${d.plateCaption}</div>
      </div>
    `;
  }

  function renderTactileStep2AHTML(d, sel, solved, cooling) {
    const dis = solved || cooling ? 'disabled' : '';
    if (d.id === 'kapp_1920') {
      const sw = sel.switches || {};
      return `
        <div class="wcd-tactile-board">
          <span class="wcd-tactile-badge">⚡ Berlin Emergency Switchboard • Toggle Actions ON / OFF</span>
          <div class="wcd-switch-grid">
            ${KAPP_SWITCHES.map((s) => {
              const on = Boolean(sw[s.id]);
              const okCls = solved ? (s.correct ? 'is-locked-ok' : '') : on ? 'is-on' : '';
              const pill = solved ? (s.correct ? '✓ ON' : 'OFF') : on ? '● ON' : 'OFF';
              return `
                <button type="button" class="wcd-switch-btn ${okCls}" data-wcd-switch="${s.id}" aria-pressed="${on}" ${dis}>
                  <span><strong>${s.icon} ${s.label}</strong><br><small style="opacity:0.8;">${s.sub}</small></span>
                  <span class="wcd-switch-pill">${pill}</span>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }
    if (d.id === 'ruhr_1923') {
      const slots = Array.isArray(sel.slots) && sel.slots.length === 3 ? sel.slots : ['', '', ''];
      const activeSlot = Number.isInteger(sel.activeSlot) ? sel.activeSlot : 0;
      const usedSet = new Set(slots.filter(Boolean));
      const labelOf = (id) => RUHR_TOKENS.find((t) => t.id === id)?.label || '';
      return `
        <div class="wcd-tactile-board">
          <span class="wcd-tactile-badge">🏦 1923–24 Economic Rescue Timeline • Place 3 Steps in Order</span>
          <div class="wcd-slot-row">
            ${RUHR_SLOT_LABELS.map((lbl, sIdx) => {
              const val = slots[sIdx];
              const cls = solved ? 'is-locked-ok' : val ? 'is-filled' : sIdx === activeSlot ? 'is-active' : '';
              return `
                <button type="button" class="wcd-ruhr-slot ${cls}" data-wcd-ruhr-slot="${sIdx}" ${dis}>
                  <small>${lbl}</small>
                  <span>${val ? `${solved ? '✓ ' : ''}${labelOf(val)}` : sIdx === activeSlot ? 'Tap a step below…' : '(Empty slot)'}</span>
                </button>
              `;
            }).join('')}
          </div>
          <div class="wcd-token-tray" role="group" aria-label="1923–24 Economic Rescue Options">
            ${RUHR_TOKENS.map((t) => {
              const used = usedSet.has(t.id);
              return `<button type="button" class="wcd-token-chip ${used ? 'is-used' : ''}" data-wcd-ruhr-tok="${t.id}" ${dis}>${used ? '● ' : '+ '}${t.label}</button>`;
            }).join('')}
          </div>
        </div>
      `;
    }
    if (d.id === 'munich_1923') {
      const st = sel.stamps || {};
      return `
        <div class="wcd-tactile-board">
          <span class="wcd-tactile-badge">⚖️ Bavarian Courtroom Audit • Stamp All 4 Claims</span>
          ${MUNICH_CLAIMS.map((c, cIdx) => {
            const val = st[c.id] || '';
            return `
              <div class="wcd-stamp-row">
                <span><strong>${cIdx + 1}.</strong> ${c.text}</span>
                <div class="wcd-stamp-btns">
                  <button type="button" class="wcd-mini-toggle ${val === 'verified' ? (solved ? 'is-picked-ok' : 'is-picked-warn') : ''}" data-wcd-stamp="${c.id}:verified" aria-pressed="${val === 'verified'}" ${dis}>${val === 'verified' ? '✓ ' : ''}Verified</button>
                  <button type="button" class="wcd-mini-toggle ${val === 'myth' ? (solved ? 'is-picked-ok' : 'is-picked-warn') : ''}" data-wcd-stamp="${c.id}:myth" aria-pressed="${val === 'myth'}" ${dis}>${val === 'myth' ? '✗ ' : ''}Myth</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    }
    if (d.id === 'golden_1924') {
      const v = sel.volcano || {};
      return `
        <div class="wcd-tactile-board">
          <span class="wcd-tactile-badge">🌋 “Dancing on a Volcano” Sorter • Sort All 5 Evidence Slips</span>
          ${VOLCANO_SLIPS.map((s) => {
            const val = v[s.id] || '';
            return `
              <div class="wcd-volcano-row">
                <span>${s.text}</span>
                <div class="wcd-stamp-btns">
                  <button type="button" class="wcd-mini-toggle ${val === 'surface' ? 'is-picked-ok' : ''}" data-wcd-volcano="${s.id}:surface" aria-pressed="${val === 'surface'}" ${dis}>${val === 'surface' ? '✓ ' : ''}Surface</button>
                  <button type="button" class="wcd-mini-toggle ${val === 'volcano' ? 'is-picked-warn' : ''}" data-wcd-volcano="${s.id}:volcano" aria-pressed="${val === 'volcano'}" ${dis}>${val === 'volcano' ? '● ' : ''}Volcano</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    }
    if (d.id === 'intrigue_1933') {
      const coal = new Set(Array.isArray(sel.coalition) ? sel.coalition : []);
      const totalSelected = REICHSTAG_PARTIES.reduce((acc, p) => (coal.has(p.id) ? acc + p.seats : acc), 0);
      const hasMaj = totalSelected >= REICHSTAG_MAJORITY;
      const pct = ((totalSelected / REICHSTAG_TOTAL) * 100).toFixed(1);
      const note =
        totalSelected === 0
          ? 'Tap one or more parties below to test whether any single party or democratic alliance could reach 293 seats.'
          : hasMaj
            ? `${totalSelected} / 584 seats (${pct}%): crosses the 293 majority line.`
            : `${totalSelected} / 584 seats (${pct}%): SHORT of 293 — Parliament is deadlocked without cross-party deals.`;
      return `
        <div class="wcd-tactile-board">
          <span class="wcd-tactile-badge">CLASSROOM SEAT MODEL • REAL NOV 1932 REICHSTAG (584 SEATS • 293 FOR MAJORITY)</span>
          <div class="wcd-seat-bar-wrap">
            <div class="wcd-seat-bar-head">
              <span>Selected Seats: ${totalSelected} / ${REICHSTAG_TOTAL}</span>
              <span style="color:${totalSelected === 0 ? '#fde68a' : hasMaj ? '#86efac' : '#fca5a5'};">${hasMaj ? '✓ Majority (≥293)' : 'Need 293 for Majority'}</span>
            </div>
            <div class="wcd-seat-track" aria-hidden="true">
              ${REICHSTAG_PARTIES.filter((p) => coal.has(p.id))
                .map(
                  (p) =>
                    `<div class="wcd-seat-seg" style="width:${((p.seats / REICHSTAG_TOTAL) * 100).toFixed(2)}%;background:${p.color};" title="${p.name}: ${p.seats}"></div>`,
                )
                .join('')}
              <div class="wcd-seat-majority-line" title="293 seats majority line"></div>
            </div>
            <p class="wcd-seat-note">${note}</p>
          </div>
          <div class="wcd-party-grid">
            ${REICHSTAG_PARTIES.map((p) => {
              const act = coal.has(p.id);
              return `
                <button type="button" class="wcd-party-btn ${act ? 'is-active' : ''}" data-wcd-party="${p.id}" aria-pressed="${act}" ${dis}>
                  <span>${act ? '✓ ' : ''}${p.name}</span>
                  <small>${p.seats} seats</small>
                </button>
              `;
            }).join('')}
          </div>
          <p class="wcd-part-label" style="margin:6px 0 2px;">Now stamp how Hitler actually became Chancellor (30 Jan 1933):</p>
          <div class="wcd-opt-list">
            ${d.policyOptions
              .map((opt, oIdx) => {
                const cls = solved
                  ? opt.correct
                    ? 'is-correct'
                    : answeredMap[d.id]?.policyIdx === oIdx
                      ? 'is-wrong'
                      : ''
                  : sel.policyIdx === oIdx
                    ? 'is-selected'
                    : '';
                return `
                  <button type="button"
                          class="wcd-opt-btn ${cls}"
                          data-wcd-policy="${oIdx}"
                          aria-pressed="${sel.policyIdx === oIdx}"
                          ${dis}>
                    <span class="wcd-opt-key">${String.fromCharCode(65 + oIdx)}</span>
                    <span>${opt.label}</span>
                  </button>
                `;
              })
              .join('')}
          </div>
        </div>
      `;
    }
    return '';
  }

  function renderDeskBodyHTML() {
    const d = CRISIS_DOSSIERS[idx];
    const loupeId = `wcd-loupe-${d.id}`;
    const clueFound = inspectedLoupes.has(loupeId);
    const solved = Boolean(answeredMap[d.id]);
    const sel = selections[d.id] || {};
    const cooling = cooldown.isCoolingDown();
    const tactile = evaluateTactileStep2A(d, sel);
    const readyToSubmit = tactile.ready && Number.isInteger(sel.factorIdx);

    const caseItems = CRISIS_DOSSIERS.map((item, itemIdx) => ({
      collected: solvedDossiers.has(item.id),
      title: item.caseRecordTitle,
      summary: item.caseRecordSummary,
      lockedLabel: `File ${itemIdx + 1} (${item.year})`,
      lockedHint: 'Complete this crisis file to log its record.',
    }));

    return `
      <div class="wcd-wrap">
        ${renderTaskDirectiveBannerHTML({
          kicker: `CHANCELLERY FILE ${idx + 1} OF ${CRISIS_DOSSIERS.length} • ${d.year}`,
          whatToDo: d.taskWhat,
          whyItMatters: d.taskWhyHTML(),
          solved,
        })}

        <div class="wcd-status-strip" role="status" aria-label="Historical Indicators">
          <div class="wcd-status-metrics">
            <span>Bread: <strong style="color:${d.breadAlert ? '#fca5a5' : '#6ee7b7'};">${d.breadPrice}</strong></span>
            <span>Unemployed: <strong>${d.unemployed}</strong></span>
            <span>Art. 48 notes read (Optional): <strong>${article48Log.size}</strong></span>
            <span class="wcd-music-pill"><i class="fa-solid fa-music" aria-hidden="true"></i> ${periodMusic.getTrackLabel()}</span>
          </div>
          <div class="wcd-status-actions">
            ${
              FILE_AUDIO_GUIDES[d.id]
                ? `<button type="button" class="wcd-guide-btn ${activeGuideId === d.id && !audioMuted ? 'is-playing' : ''}" data-wcd-guide="${d.id}" aria-pressed="${activeGuideId === d.id && !audioMuted}">
                     ${activeGuideId === d.id && !audioMuted ? '⏹ Stop File Briefing' : '🎧 Listen to File Briefing'}
                   </button>`
                : ''
            }
            <button type="button" id="wcd-art48-btn" class="wcd-art48-toggle ${article48PanelOpen ? 'is-active' : ''}">
              <i class="fa-solid fa-scale-balanced" aria-hidden="true"></i>
              <span>Article 48 Trade-Off Note</span>
            </button>
          </div>
        </div>
        ${
          FILE_AUDIO_GUIDES[d.id]
            ? `<details class="wcd-guide-script">
                 <summary>Read historian briefing script</summary>
                 <p>${FILE_AUDIO_GUIDES[d.id].script}</p>
               </details>`
            : ''
        }

        ${
          article48PanelOpen
            ? `<div class="wcd-art48-box">
                 <strong>Historical Trade-Off (${d.year}):</strong> ${d.art48NoteHTML()}
               </div>`
            : ''
        }

        <div class="wcd-main-split">
          <div>
            ${renderWeimarLoupeCardHTML(d, loupeId, clueFound)}
            <div id="wcd-clue-slot" aria-live="polite">
              ${renderClueCalloutHTML(d, clueFound)}
            </div>
            <div id="wcd-hint-slot">
              ${renderHintPanelForCurrent()}
            </div>
          </div>

          <div class="wcd-dossier-card">
            <h3 class="wcd-dossier-title">${d.title}</h3>
            <div class="wcd-telegram-brief">${d.briefHTML()}</div>

            <div class="wcd-part-box">
              <p class="wcd-part-label">${d.policyPrompt}</p>
              ${renderTactileStep2AHTML(d, sel, solved, cooling)}
            </div>

            <div class="wcd-part-box">
              <p class="wcd-part-label">${d.factorPrompt}</p>
              <div class="wcd-opt-list">
                ${d.factorOptions
                  .map((opt, oIdx) => {
                    const cls = solved
                      ? opt.correct
                        ? 'is-correct'
                        : answeredMap[d.id]?.factorIdx === oIdx
                          ? 'is-wrong'
                          : ''
                      : sel.factorIdx === oIdx
                        ? 'is-selected'
                        : '';
                    return `
                      <button type="button"
                              class="wcd-opt-btn ${cls}"
                              data-wcd-factor="${oIdx}"
                              aria-pressed="${sel.factorIdx === oIdx}"
                              ${solved || cooling ? 'disabled' : ''}>
                        <span class="wcd-opt-key">${oIdx + 1}</span>
                        <span>${opt.label}</span>
                      </button>
                    `;
                  })
                  .join('')}
              </div>
            </div>

            ${
              !solved
                ? `
              <button type="button" id="wcd-submit-btn" class="wcd-submit-btn" ${cooling || !readyToSubmit ? 'disabled' : ''}>
                <i class="fa-solid fa-folder-open" aria-hidden="true"></i>
                <span>Check Filing Decision (2A + 2B)</span>
              </button>
            `
                : ''
            }

            ${
              stepReminder && !solved
                ? `
              <div class="wcd-step-reminder" role="status">
                <span>${stepReminder}</span>
                <button type="button" class="hh-er-loupe-btn" data-loupe-spot="${loupeId}">Zoom Clue Now</button>
              </div>
            `
                : ''
            }

            <div id="wcd-cooldown-slot">
              ${renderDiagnosticCooldownHTML({
                remainingSec: cooldown.getRemainingSeconds(),
                feedbackMessage: cooldown.getFeedback(),
                heading: 'Pause & Check the Evidence',
              })}
            </div>

            ${
              solved
                ? `
              <div class="wcd-verdict-banner">
                <strong style="display:block;margin-bottom:4px;">${d.verdictHeadline}</strong>
                <p style="margin:0 0 8px 0;">${d.verdictText}</p>
                <p style="margin:0;font-size:0.84rem;"><strong>Key Historical Takeaway:</strong> ${d.examNote}</p>
                ${renderWcdDoorPushHTML()}
              </div>
            `
                : ''
            }
          </div>
        </div>
      </div>
      ${renderHistoricalCaseFileHTML({
        heading: 'CHANCELLERY CASE FILE — FIVE TURNING POINTS (1918–1933)',
        items: caseItems,
      })}
    `;
  }

  function renderSummaryBodyHTML() {
    if (solvedDossiers.size >= CRISIS_DOSSIERS.length) {
      softTimer.pause();
      if (!xpAwarded && !hasSessionAwardedXp) {
        xpAwarded = true;
        hasSessionAwardedXp = true;
        window.hhAwardXp?.({ amount: 30, source: 'weimar_desk', unitId });
        persistState();
      }
    }

    const isKs3 = activeStageMode === 'ks3';
    const art48Count = article48Log.size;
    const art48Note =
      art48Count === 0
        ? 'You did not open the Article 48 Trade-Off Note during this run. Remember that presidents leaned heavily on Article 48 decrees in 1923 and again in 1930–1932.'
        : `You reviewed the Article 48 Trade-Off Note on ${art48Count} ${art48Count === 1 ? 'crisis file' : 'crisis files'}. That mirrors how emergency decrees solved short-term deadlocks while weakening parliamentary trust.`;

    const coldTransfer = isKs3
      ? {
          type: 'rank_justify',
          prompt:
            'Which factor did most to destroy Weimar democracy by January 1933? Choose one and explain in a clear sentence.',
          options: [
            { value: 'depression', label: 'The Wall Street Crash and 6 million unemployed after 1929' },
            { value: 'article48_elites', label: 'Article 48 decree rule and Von Papen’s backstairs deal' },
            { value: 'army_courts', label: 'Army and court sympathy for right-wing extremists' },
          ],
          sentenceStarters: ['The most important factor was', 'This weakened Weimar more because'],
          modelAnswer:
            'The Wall Street Crash mattered most because mass unemployment broke voter trust and starved moderate parties of support. Still, Von Papen’s backstairs deal and Article 48 decrees turned economic crisis into Hitler’s legal appointment.',
          selfCheckPrompts: [
            'Did you pick one clear factor and link it to January 1933?',
            'Did you explain how it worked alongside at least one other weakness?',
          ],
        }
      : {
          type: 'typed',
          prompt:
            'Why did the Weimar Republic survive hyperinflation in 1923 yet collapse by January 1933? Write two sentences using one economic factor and one political weakness.',
          sentenceStarters: [
            'Weimar survived 1923 because',
            'By contrast, it fell in 1933 because',
          ],
          modelAnswer:
            'Weimar survived 1923 because Stresemann ended passive resistance, launched the Rentenmark, and secured US loans through the Dawes Plan. By contrast, after 1929 the Wall Street Crash left six million unemployed while Article 48 decrees and elite deals sidelined the Reichstag.',
          selfCheckPrompts: [
            'Did you include one specific economic factor (such as the Rentenmark, Dawes Plan, or Wall Street Crash)?',
            'Did you name one political weakness (such as Article 48, weak coalitions, or Von Papen’s backstairs deal)?',
          ],
        };

    const debriefHTML = renderAutomatedSelfDebriefHTML({
      title: 'Historian’s Case Report: Weimar Germany (1918–1933)',
      stageMode: activeStageMode,
      telemetry: hintCtrl.getTelemetrySummary(),
      evidenceLocker: CRISIS_DOSSIERS.map((c) => ({
        stageLabel: `${c.shortTab}`,
        aoTag: c.aoTag,
        substantive: c.lockerSubstantive,
        disciplinary: c.lockerDisciplinary,
      })),
      beyondTheRoom:
        'Historians warn Weimar democracy did not fall solely to Hitler. Conservative elites, proportional representation, the Great Depression, and repeated Article 48 decrees combined to weaken parliament before 30 January 1933.',
      coldTransfer,
      revisionCard: {
        facts: [
          'March 1920 Kapp Putsch: Berlin General Strike stopped 5,000 Freikorps after Von Seeckt refused orders.',
          '1923 Ruhr & Hyperinflation: Stresemann halted passive resistance (Sept) and launched the Rentenmark (Nov 1923).',
          '8–9 Nov 1923 Munich Putsch: Judge Neithardt jailed Hitler ~9 months; Mein Kampf and Bamberg (1926) shifted tactics.',
          '1924–29 Recovery: Dawes (1924), Locarno (1925), League (1926), Kellogg-Briand (1928), Young (1929) rested on US loans.',
          '30 Jan 1933: Crash (6m jobless), 66 presidential Article 48 decrees by 1932, and Schröder Villa talks led Hindenburg to appoint Hitler.',
        ],
        disciplinaryRule:
          'Weigh immediate triggers alongside deeper structural weaknesses instead of picking one single cause.',
      },
      verificationPhrase: solvedDossiers.size >= CRISIS_DOSSIERS.length ? VERIFICATION_PHRASE : '',
      verificationSlotLabel: VERIFICATION_SLOT_LABEL,
      unitBridge,
      savedResponse: debriefState.savedResponse,
      selectedChoice: debriefState.selectedChoice,
      submitted: debriefState.submitted,
      selfChecks: debriefState.selfChecks,
    });

    return `
      <div class="wcd-debrief-wrap">
        ${
          timedOut
            ? `<div class="wcd-timeout-banner" role="status">
                 <strong>Target Window Reached — Case File Saved:</strong> Your work was preserved cleanly without any reset. You can finish reviewing below or jump back into any crisis tab above.
               </div>`
            : ''
        }
        <div class="wcd-art48-debrief-note">
          <strong>Article 48 Reflection:</strong> ${art48Note}
        </div>
        ${debriefHTML}
        <div class="wcd-debrief-footer-actions">
          <button type="button" class="wcd-util-btn" data-wcd-cinema="epilogue">
            <i class="fa-solid fa-film" aria-hidden="true"></i>
            <span>Replay 1933 Conclusion</span>
          </button>
          <button type="button" class="wcd-util-btn" id="wcd-replay-btn">
            <i class="fa-solid fa-rotate-right" aria-hidden="true"></i>
            <span>Reset &amp; Replay</span>
          </button>
        </div>
      </div>
    `;
  }

  // Mount persistent outer shell once
  stageEl.innerHTML = `<div class="wcd-shell" id="wcd-root-shell"></div>`;
  shellEl = stageEl.querySelector('#wcd-root-shell');
  cinemaVoice.bindHost(shellEl);

  bindEscapeA11yDelegation(shellEl, {
    onToggleTimer: (nextHidden) => {
      softTimer.setHidden(nextHidden);
      const slot = shellEl?.querySelector('#wcd-clock-slot');
      if (slot) slot.innerHTML = renderSoftPacingClockHTML(softTimer.getSnapshot(), { allowExtraTimeToggle: true });
    },
  });

  bindAutomatedSelfDebrief(shellEl, {
    onSubmitColdTransfer: ({ responseText, selectedChoice }) => {
      debriefState.savedResponse = responseText;
      debriefState.selectedChoice = selectedChoice;
      debriefState.submitted = true;
      persistState();
      render();
    },
    onToggleSelfCheck: (checkIdx, checked) => {
      debriefState.selfChecks[checkIdx] = checked;
      persistState();
    },
    buildRevisionCardText: () => {
      const lines = [
        'HistoryStep — Weimar Crisis Desk (1918–1933) Revision Card',
        '- March 1920 Kapp Putsch: Berlin General Strike stopped 5,000 Freikorps after Von Seeckt refused orders.',
        '- 1923 Ruhr & Hyperinflation: Stresemann ended passive resistance (Sept) and issued the Rentenmark (Nov 1923).',
        '- Nov 1923 Munich Putsch: Judge Neithardt jailed Hitler ~9 months; Mein Kampf and Bamberg (1926) shifted tactics.',
        '- 1924–29 Recovery: Dawes, Locarno, League (1926), Kellogg-Briand (1928), Young (1929) relied on short-term US loans.',
        '- 30 Jan 1933: Wall Street Crash (~6m jobless), 66 presidential Article 48 decrees by 1932, and Schröder Villa deal brought Hitler in legally.',
        `Verification Phrase: ${solvedDossiers.size >= CRISIS_DOSSIERS.length ? VERIFICATION_PHRASE : '(Complete all 5 dossiers to unlock)'}`,
      ];
      if (debriefState.selectedChoice || debriefState.savedResponse) {
        lines.push(`My Takeaway: ${[debriefState.selectedChoice, debriefState.savedResponse].filter(Boolean).join(' — ')}`);
      }
      return lines.join('\n');
    },
  });

  bindWeimarLoupeControls(shellEl, (loupeId, wrap) => {
    const d = CRISIS_DOSSIERS[idx];
    if (!d || loupeId !== `wcd-loupe-${d.id}`) return;
    if (!inspectedLoupes.has(loupeId)) {
      inspectedLoupes.add(loupeId);
      stepReminder = '';
      wakeWeimarAudio();
      playSfx(() => arcadeAudio.zoom?.());
      persistState();

      const clueSlot = shellEl.querySelector('#wcd-clue-slot');
      if (clueSlot) clueSlot.innerHTML = renderClueCalloutHTML(d, true);
      const pinEl = wrap?.querySelector('[data-loupe-pin]');
      if (pinEl) {
        pinEl.classList.add('is-found');
        pinEl.innerHTML = '<i class="fa-solid fa-check" aria-hidden="true"></i>';
      }
      const btnEl = wrap?.querySelector('.hh-er-loupe-btn');
      if (btnEl) {
        btnEl.classList.add('is-active');
        btnEl.textContent = '✓ Clue Logged (Toggle Zoom)';
      }
      const rem = shellEl.querySelector('.wcd-step-reminder');
      if (rem) rem.remove();
    }
  });

  // Delegated listeners for v4 hint ladder, guided unlock bypass, and clock extra-time button
  shellEl.addEventListener('click', (e) => {
    if (e.target.closest('[data-hh-timer-extra]')) {
      const nextHidden = softTimer.toggleHidden();
      syncTimerButtonsInDom(nextHidden);
      const slot = shellEl?.querySelector('#wcd-clock-slot');
      if (slot) slot.innerHTML = renderSoftPacingClockHTML(softTimer.getSnapshot(), { allowExtraTimeToggle: true });
      return;
    }

    const hintBtn = e.target.closest('[data-hh-hint-reveal]');
    if (hintBtn) {
      const sId = hintBtn.getAttribute('data-hh-hint-reveal');
      hintCtrl.revealNextTier(sId);
      refreshHintSlot();
      return;
    }

    const guidedBtn = e.target.closest('[data-hh-guided-unlock]');
    if (guidedBtn) {
      const sId = guidedBtn.getAttribute('data-hh-guided-unlock');
      applyGuidedUnlock(sId);
    }
  });

  function render() {
    if (destroyed || !shellEl) return;
    shellEl.classList.toggle('wcd-is-fullscreen', isFullscreen);
    periodMusic.setMode(weimarMusicMode());

    let bodyHTML = '';
    if (mode === 'cover') bodyHTML = renderCoverBodyHTML();
    else if (mode === 'prologue') bodyHTML = renderCinemaBodyHTML(false);
    else if (mode === 'epilogue') bodyHTML = renderCinemaBodyHTML(true);
    else if (mode === 'summary') bodyHTML = renderSummaryBodyHTML();
    else {
      hintCtrl.enterStage(CRISIS_DOSSIERS[idx].id, CRISIS_DOSSIERS[idx].shortTab);
      bodyHTML = renderDeskBodyHTML();
    }

    shellEl.innerHTML = `
      ${renderTopChromeHTML()}
      <div class="wcd-body-slot">${bodyHTML}</div>
    `;

    syncPinToContainedImage(shellEl.querySelector('[data-loupe-wrap]'));

    shellEl.querySelector('#wcd-audio-btn')?.addEventListener('click', () => {
      audioMuted = !audioMuted;
      cinemaVoice.setMuted(audioMuted);
      periodMusic.setMuted(audioMuted);
      ambience.setMuted(audioMuted);
      if (audioMuted) {
        activeGuideId = '';
        periodMusic.setDucked(false);
        ambience.setDucked(false);
      } else {
        ambience.unlock();
        ambience.setScene(resolveWeimarAmbience());
      }
      render();
    });

    shellEl.querySelector('[data-hh-cancel-push]')?.addEventListener('click', () => {
      doorPush.cancel();
      render();
    });

    shellEl.querySelector('#wcd-fs-btn')?.addEventListener('click', () => toggleFullscreen());

    shellEl.querySelectorAll('[data-wcd-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        doorPush.clear();
        clearCinemaTimer();
        activeGuideId = '';
        cinemaVoice.stop();
        periodMusic.setDucked(false);
        ambience.setDucked(false);
        cooldown.reset();
        stepReminder = '';
        mode = btn.getAttribute('data-wcd-mode') || 'desk';
        if (mode === 'desk') {
          hintCtrl.enterStage(CRISIS_DOSSIERS[idx].id, CRISIS_DOSSIERS[idx].shortTab);
        }
        persistState();
        wakeWeimarAudio();
        ambience.unlock();
        ambience.setScene(resolveWeimarAmbience());
        render();
      });
    });

    shellEl.querySelectorAll('[data-wcd-cinema]').forEach((btn) => {
      btn.addEventListener('click', () => startCinema(btn.getAttribute('data-wcd-cinema')));
    });

    shellEl.querySelectorAll('[data-wcd-dossier]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextIdx = parseInt(btn.getAttribute('data-wcd-dossier'), 10);
        if (Number.isNaN(nextIdx)) return;
        if (mode === 'desk' && nextIdx === idx) return;
        doorPush.clear();
        clearCinemaTimer();
        activeGuideId = '';
        cinemaVoice.stop();
        periodMusic.setDucked(false);
        ambience.setDucked(false);
        cooldown.reset();
        idx = nextIdx;
        stepReminder = '';
        article48PanelOpen = false;
        lastWaitShown = -1;
        mode = 'desk';
        softTimer.start();
        hintCtrl.enterStage(CRISIS_DOSSIERS[idx].id, CRISIS_DOSSIERS[idx].shortTab);
        persistState();
        wakeWeimarAudio();
        ambience.unlock();
        ambience.setScene(resolveWeimarAmbience());
        render();
      });
    });

    shellEl.querySelector('#wcd-cinema-next-btn')?.addEventListener('click', () => {
      const isEnd = mode === 'epilogue';
      const arr = isEnd ? WEIMAR_EPILOGUE : WEIMAR_PROLOGUE;
      cinemaIdx = Math.min(arr.length - 1, cinemaIdx + 1);
      persistState();
      render();
      playWeimarClip(`${isEnd ? 'weimar_end' : 'weimar_pro'}_${cinemaIdx + 1}`);
    });

    shellEl.querySelectorAll('[data-wcd-cdot]').forEach((dot) => {
      dot.addEventListener('click', () => {
        cinemaIdx = parseInt(dot.getAttribute('data-wcd-cdot'), 10) || 0;
        const isEnd = mode === 'epilogue';
        persistState();
        render();
        playWeimarClip(`${isEnd ? 'weimar_end' : 'weimar_pro'}_${cinemaIdx + 1}`);
      });
    });

    shellEl.querySelector('#wcd-cinema-replay-btn')?.addEventListener('click', () => {
      const isEnd = mode === 'epilogue';
      playWeimarClip(`${isEnd ? 'weimar_end' : 'weimar_pro'}_${cinemaIdx + 1}`);
    });

    shellEl.querySelector('#wcd-open-summary-btn')?.addEventListener('click', () => {
      activeGuideId = '';
      cinemaVoice.stop();
      periodMusic.setDucked(false);
      ambience.setDucked(false);
      mode = 'summary';
      persistState();
      render();
    });

    shellEl.querySelectorAll('[data-wcd-guide]').forEach((btn) => {
      btn.addEventListener('click', () => toggleFileGuide(btn.getAttribute('data-wcd-guide')));
    });

    shellEl.querySelector('#wcd-art48-btn')?.addEventListener('click', () => {
      const d = CRISIS_DOSSIERS[idx];
      article48PanelOpen = !article48PanelOpen;
      if (article48PanelOpen && d) article48Log.add(d.id);
      persistState();
      render();
    });

    shellEl.querySelectorAll('[data-wcd-policy]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const d = CRISIS_DOSSIERS[idx];
        if (!d || answeredMap[d.id] || cooldown.isCoolingDown()) return;
        const nextVal = parseInt(btn.getAttribute('data-wcd-policy'), 10);
        selections[d.id] = { ...(selections[d.id] || {}), policyIdx: nextVal };
        persistState();
        render();
      });
    });

    shellEl.querySelectorAll('[data-wcd-switch]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const d = CRISIS_DOSSIERS[idx];
        if (!d || answeredMap[d.id] || cooldown.isCoolingDown()) return;
        const key = btn.getAttribute('data-wcd-switch');
        const prev = selections[d.id] || {};
        const sw = { ...(prev.switches || {}) };
        sw[key] = !sw[key];
        selections[d.id] = { ...prev, switches: sw };
        playSfx(() => arcadeAudio.click?.());
        persistState();
        render();
      });
    });

    shellEl.querySelectorAll('[data-wcd-ruhr-slot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const d = CRISIS_DOSSIERS[idx];
        if (!d || answeredMap[d.id] || cooldown.isCoolingDown()) return;
        const sIdx = parseInt(btn.getAttribute('data-wcd-ruhr-slot'), 10);
        if (Number.isNaN(sIdx)) return;
        const prev = selections[d.id] || {};
        const slots = Array.isArray(prev.slots) && prev.slots.length === 3 ? [...prev.slots] : ['', '', ''];
        if (slots[sIdx]) slots[sIdx] = '';
        selections[d.id] = { ...prev, slots, activeSlot: sIdx };
        persistState();
        render();
      });
    });

    shellEl.querySelectorAll('[data-wcd-ruhr-tok]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const d = CRISIS_DOSSIERS[idx];
        if (!d || answeredMap[d.id] || cooldown.isCoolingDown()) return;
        const tok = btn.getAttribute('data-wcd-ruhr-tok');
        const prev = selections[d.id] || {};
        const slots = Array.isArray(prev.slots) && prev.slots.length === 3 ? [...prev.slots] : ['', '', ''];
        let activeSlot = Number.isInteger(prev.activeSlot) ? prev.activeSlot : 0;
        const existingIdx = slots.indexOf(tok);
        if (existingIdx >= 0) slots[existingIdx] = '';
        slots[activeSlot] = tok;
        const nextEmpty = slots.findIndex((x) => !x);
        activeSlot = nextEmpty >= 0 ? nextEmpty : activeSlot;
        selections[d.id] = { ...prev, slots, activeSlot };
        playSfx(() => arcadeAudio.click?.());
        persistState();
        render();
      });
    });

    shellEl.querySelectorAll('[data-wcd-stamp]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const d = CRISIS_DOSSIERS[idx];
        if (!d || answeredMap[d.id] || cooldown.isCoolingDown()) return;
        const [cid, val] = (btn.getAttribute('data-wcd-stamp') || '').split(':');
        if (!cid || !val) return;
        const prev = selections[d.id] || {};
        const stamps = { ...(prev.stamps || {}), [cid]: val };
        selections[d.id] = { ...prev, stamps };
        playSfx(() => arcadeAudio.click?.());
        persistState();
        render();
      });
    });

    shellEl.querySelectorAll('[data-wcd-volcano]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const d = CRISIS_DOSSIERS[idx];
        if (!d || answeredMap[d.id] || cooldown.isCoolingDown()) return;
        const [sid, val] = (btn.getAttribute('data-wcd-volcano') || '').split(':');
        if (!sid || !val) return;
        const prev = selections[d.id] || {};
        const volcano = { ...(prev.volcano || {}), [sid]: val };
        selections[d.id] = { ...prev, volcano };
        playSfx(() => arcadeAudio.click?.());
        persistState();
        render();
      });
    });

    shellEl.querySelectorAll('[data-wcd-party]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const d = CRISIS_DOSSIERS[idx];
        if (!d || answeredMap[d.id] || cooldown.isCoolingDown()) return;
        const pid = btn.getAttribute('data-wcd-party');
        if (!pid) return;
        const prev = selections[d.id] || {};
        const nextSet = new Set(Array.isArray(prev.coalition) ? prev.coalition : []);
        if (nextSet.has(pid)) nextSet.delete(pid);
        else nextSet.add(pid);
        selections[d.id] = { ...prev, coalition: [...nextSet] };
        playSfx(() => arcadeAudio.click?.());
        persistState();
        render();
      });
    });

    shellEl.querySelectorAll('[data-wcd-factor]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const d = CRISIS_DOSSIERS[idx];
        if (!d || answeredMap[d.id] || cooldown.isCoolingDown()) return;
        const nextVal = parseInt(btn.getAttribute('data-wcd-factor'), 10);
        selections[d.id] = { ...(selections[d.id] || {}), factorIdx: nextVal };
        persistState();
        render();
      });
    });

    shellEl.querySelector('#wcd-submit-btn')?.addEventListener('click', submitDecision);

    shellEl.querySelector('#wcd-next-btn')?.addEventListener('click', () => {
      doorPush.clear();
      wakeWeimarAudio();
      ambience.unlock();
      advanceToNextDossierOrEpilogue();
    });

    shellEl.querySelector('#wcd-replay-btn')?.addEventListener('click', resetAndReplay);
  }

  let disconnectObserver = null;
  function teardown() {
    if (destroyed) return;
    destroyed = true;
    doorPush.destroy();
    clearCinemaTimer();
    activeGuideId = '';
    if (disconnectObserver) {
      disconnectObserver.disconnect();
      disconnectObserver = null;
    }
    softTimer.destroy();
    cooldown.destroy();
    ambience.destroy();
    cinemaVoice.destroy();
    periodMusic.destroy();
    if (typeof document !== 'undefined') {
      document.removeEventListener('fullscreenchange', onFsChange);
      if (isFullscreen && document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    }
  }

  if (typeof MutationObserver !== 'undefined' && typeof document !== 'undefined' && document.body) {
    disconnectObserver = new MutationObserver(() => {
      if (!shellEl?.isConnected) teardown();
    });
    disconnectObserver.observe(document.body, { childList: true, subtree: true });
  }

  if (mode === 'desk') {
    hintCtrl.enterStage(CRISIS_DOSSIERS[idx].id, CRISIS_DOSSIERS[idx].shortTab);
  }
  ambience.setScene(resolveWeimarAmbience());
  render();

  return teardown;
}
