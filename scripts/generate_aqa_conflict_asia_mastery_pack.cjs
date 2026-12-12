/**
 * scripts/generate_aqa_conflict_asia_mastery_pack.cjs
 *
 * Compiles 3 Complete Unseen 44-Mark (40 + 4 SPaG) AQA GCSE (9–1) History Paper 1 Section B Option BD (8145/1B/D)
 * Summative Mock Papers, 3 Paired Teacher Mark Schemes & Level 4 Grade 9 WAGOLLs,
 * and the unified Complete Course Mastery Exam Pack (`public/pdfs/aqa_conflict_asia_mastery_pack_FULL.pdf`).
 *
 * Strictly calibrated to AQA Paper 1 Section B (8145/1B/D) Tariffs (40 + 4 SPaG = 44 Marks • 60 Mins):
 *  - Q01: Source A shows/suggests... How do you know? (4m — AO3)
 *  - Q02: How useful are Sources B and C to a historian studying...? (12m — AO3 Content + Provenance + Own Knowledge)
 *  - Q03: Write an account of how [event] led to crisis/escalation/stalemate. (8m — AO1/AO2 2–3 linked causal phases)
 *  - Q04: "[Statement]." How far do you agree with this statement? (16m + 4 SPaG = 20m — AO1/AO2)
 *
 * Outputs:
 *  - public/pdfs/mocks/aqa_conflict_asia/aqa_conflict_asia_mock_{1..3}_paper.pdf (exact 12p each via pdf-parse)
 *  - public/pdfs/mocks/aqa_conflict_asia/aqa_conflict_asia_mock_{1..3}_markscheme.pdf
 *  - public/pdfs/aqa_conflict_asia_mastery_pack_FULL.pdf
 *  - HTML mirrors in public/units/aqa_conflict_asia/ & units/aqa_conflict_asia/
 */

const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { PDFDocument } = require('pdf-lib');

const ROOT = path.resolve(__dirname, '..');
const PUB_UNIT_DIR = path.join(ROOT, 'public', 'units', 'aqa_conflict_asia');
const ROOT_UNIT_DIR = path.join(ROOT, 'units', 'aqa_conflict_asia');
const MOCK_PDF_DIR = path.join(ROOT, 'public', 'pdfs', 'mocks', 'aqa_conflict_asia');
const PUB_PDF_DIR = path.join(ROOT, 'public', 'pdfs');
const SCRATCH_PREVIEWS =
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\9b29d654-fd9b-436e-8b10-5432515114a0\\scratch\\print_previews';

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getBase64Image(relPath) {
  if (!relPath) return '';
  const clean = String(relPath).replace(/^\//, '');
  const full = path.join(ROOT, 'public', clean);
  if (!fs.existsSync(full)) throw new Error('Missing mock image asset: ' + full);
  const ext = path.extname(full).toLowerCase();
  const mime = ext === '.png' ? 'image/png' : 'image/jpeg';
  return `data:${mime};base64,${fs.readFileSync(full).toString('base64')}`;
}

const BARCODE_SVG = `
  <div style="font-size: 7pt; font-weight: 700; color: #52525b; letter-spacing: 0.4px; text-align: center;">
    The History Revision Hub &bull; Independent Practice Paper &bull; Not endorsed by AQA
  </div>`;

const MOCK_PAPERS = [
  {
    num: 1,
    paperId: 'aqa_conflict_asia_mock_1_paper',
    msId: 'aqa_conflict_asia_mock_1_markscheme',
    seriesLabel: 'Hub Summative Mock Paper 1',
    subtitle: 'Part 1: Conflict in Korea, 1950–1953 (38th Parallel, UN Resolution 83, Inchon, Chinese Entry, MacArthur & Truce)',
    sourceA: {
      label: 'Source A',
      title: 'Syngman Rhee Speaking at Seoul’s Inauguration Ceremony Beside General MacArthur (15 August 1948)',
      provenance: 'Official US Army photograph (NARA Public Domain) taken in Seoul when Syngman Rhee became President of the newly formed Republic of Korea.',
      image: '/images/aqa_conflict_asia/l01_s1_syngman_rhee_macarthur_1948.jpg',
      caption: 'President Syngman Rhee speaks at the microphone beneath the South Korean flag while US General Douglas MacArthur sits behind him wearing dark sunglasses.',
    },
    sourceB: {
      label: 'Source B',
      title: 'President Harry S. Truman and General Douglas MacArthur Meet at Wake Island (15 October 1950)',
      provenance: 'Official Harry S. Truman Library photograph (Public Domain) taken at Wake Island in the Pacific one month after the Inchon landings.',
      image: '/images/aqa_conflict_asia/l03_b4_truman_macarthur_wake_1950.jpg',
      caption: 'General MacArthur in khaki uniform stands alongside President Truman in a dark suit and fedora after UN troops crossed the 38th parallel toward the Yalu River.',
    },
    sourceC: {
      label: 'Source C',
      title: 'US Secretary of State Dean Acheson Explains UN Intervention in Korea (1950)',
      provenance: 'Adapted from public remarks by US Secretary of State Dean Acheson in 1950 defending President Truman’s response to North Korea’s invasion across the 38th parallel.',
      quote:
        'When armed forces struck across the 38th parallel in June 1950, the United Nations faced a decisive test. If open aggression is allowed to overwhelm South Korea without collective resistance, then smaller nations across Asia and Europe will lose faith in international security, and larger dangers will follow.',
    },
    q1: {
      stem: 'Study Source A. Source A suggests that the USA strongly backed South Korea’s anti-communist leadership before the 1950 war. How do you know? Explain your answer using Source A and your contextual knowledge.',
      model:
        '<p>Source A clearly shows close American support for South Korea’s government before 1950 because US Far East Commander General Douglas MacArthur sits prominently beside South Korean President Syngman Rhee on the official Seoul inauguration platform under the South Korean flag, guarded by armed troops. From contextual knowledge, Korea had been divided along the 38th parallel in 1945 after Japanese defeat; the USA backed the anti-communist Republic of Korea under Rhee in 1948, while the USSR backed Kim Il Sung’s communist Democratic People’s Republic in Pyongyang.</p>',
    },
    q2: {
      stem: 'Study Sources B and C. How useful are Sources B and C to a historian studying American aims and disagreements in Korea during 1950–1951? Explain your answer using Sources B and C and your contextual knowledge.',
      model:
        '<p>Source B is valuable for showing the outward personal meeting—and underlying political tension—between civilian President Truman and victorious commander General MacArthur in October 1950. Visually, Truman travelled thousands of miles in a suit and hat to Wake Island to confer with MacArthur in crisp khaki field uniform at the height of UN success after Inchon—matching contextual knowledge that MacArthur promised China would not intervene even as UN forces pushed past the 38th parallel toward the Yalu River, shifting US aims from containment to rollback. Taken as an official White House photograph for the public, its provenance emphasises calm unity and conceals Truman’s growing alarm over MacArthur’s later public demands to widen bombing and consider atomic weapons against China, which led Truman to sack MacArthur in April 1951.</p><p>Source C provides clear insight into the USA’s stated diplomatic aims at the start of the Korean War in June 1950. In content, Secretary of State Dean Acheson frames US and UN action as collective security against armed aggression across the 38th parallel—directly reflecting NSC-68, Domino Theory fears after Mao Zedong’s 1949 Chinese Revolution, and UN Resolution 83 passed while the USSR boycotted the Security Council. Spoken publicly by a senior US policymaker, its provenance is carefully crafted to win domestic and UN allies, playing down Washington’s dominant military role within the 16-nation UN force and Rhee’s own ambitions to unify Korea.</p><p>Taken together, Sources B and C are very useful: Source C explains Truman’s June 1950 rationale for containment under the UN flag, while Source B highlights the peak-victory October 1950 summit just before Chinese intervention exposed deep Truman–MacArthur splits over limited war.</p>',
    },
    q3: {
      tag: 'Part 1.3: Chinese Intervention & Stalemate (1950–1951)',
      stem: 'Write an account of how China’s intervention in late 1950 turned the Korean War into a stalemate.',
      model:
        '<p>Between October 1950 and mid-1951, China’s sudden entry stopped a near-total UN victory and locked Korea into brutal positional deadlock across three phases. First, after General MacArthur’s September 1950 Inchon landings shattered North Korean forces and UN troops pushed past the 38th parallel toward the Yalu River, Premier Zhou Enlai warned Washington not to threaten China’s Manchurian border. Ignoring intelligence warnings, MacArthur kept advancing into North Korea.</p><p>Second, in late October and November 1950, Mao Zedong ordered over 250,000 People’s Volunteer Army soldiers under Marshal Peng Dehuai across the frozen Yalu River. Marching silently at night without heavy air cover, Chinese troops encircled UN forces in freezing minus-30-degree conditions at the Chosin Reservoir, forcing the longest retreat in US military history and briefly recapturing Seoul in January 1951.</p><p>Finally, after President Truman sacked MacArthur in April 1951 to preserve limited war, General Matthew Ridgway stabilised the front just north of the 38th parallel using superior firepower. By July 1951, fighting hardened into deep hillside trenches along Pork Chop Hill while slow Panmunjom truce talks dragged on for two years.</p>',
    },
    q4: {
      tag: 'Part 1.1–1.2: Causes & Escalation of Conflict in Korea (1950)',
      stem: '“US foreign policy, containment, and the Domino Theory were the main reasons conflict escalated in Korea in 1950.” How far do you agree with this statement? Explain your answer.',
      model:
        '<p>There is a compelling argument that fear of Communist expansion—later termed the Domino Theory—drove the USA to turn a Korean civil war into a major international conflict in June 1950. Following the Soviet atomic test and Mao Zedong’s October 1949 Chinese Communist victory, Truman faced fierce domestic pressure not to appear soft on Communism. Influenced by NSC-68, Washington feared that if South Korea fell, Japan and neighbouring Asian states would tumble next. Consequently, when North Korea attacked on 25 June 1950, Truman rushed US troops from Japan and used the USSR’s boycott of the Security Council to win UN Resolution 83 for a 16-nation intervention.</p><p>However, local Korean ambitions and Communist bloc decisions triggered the war in the first place. Partition along the 38th parallel in 1945 created two rival states, both determined to unite the peninsula: Kim Il Sung repeatedly lobbied Moscow for permission to attack Syngman Rhee’s dictatorial southern regime, while border clashes raged from 1948. Only once Stalin supplied Soviet T-34 tanks and artillery—and Mao pledged backing after Acheson’s January 1950 speech omitted Korea from the US Pacific defence perimeter—did Kim strike south.</p><p>Moreover, strategic miscalculation during autumn 1950 escalated the war far beyond initial containment. After MacArthur’s daring Inchon landings relieved the Pusan Perimeter, Truman approved crossing the 38th parallel to achieve rollback, which directly provoked Mao to send the People’s Volunteer Army into Korea.</p><p>Overall, while local Korean nationalism and Stalin’s weapons approval ignited the 25 June invasion, I strongly agree that Domino Theory fears and containment doctrine were the decisive reasons the USA and UN intervened on a vast international scale.</p>',
    },
  },
  {
    num: 2,
    paperId: 'aqa_conflict_asia_mock_2_paper',
    msId: 'aqa_conflict_asia_mock_2_markscheme',
    seriesLabel: 'Hub Summative Mock Paper 2',
    subtitle: 'Part 2: Escalation of Conflict in Vietnam, 1954–1968 (Geneva, Diệm, Tonkin, Guerrilla War, Tet & My Lai)',
    sourceA: {
      label: 'Source A',
      title: 'Armed South Vietnamese Troops Outside the Việt Nam Quốc Tự Pagoda (1963)',
      provenance: 'Contemporary archival news photograph taken in Saigon during President Ngô Đình Diệm’s violent crackdown on Buddhist demonstrators in 1963 (Public Domain).',
      image: '/images/aqa_conflict_asia/l06_b2_buddhist_protest_1963.jpg',
      caption: 'Steel-helmeted South Vietnamese soldiers with rifles advance through clouds of tear gas in front of the pagoda archway during urban unrest.',
    },
    sourceB: {
      label: 'Source B',
      title: 'Outside the US Embassy in Saigon During the Tet Offensive (31 January 1968)',
      provenance: 'Official US Army / NARA photograph (Public Domain) capturing the Saigon US Embassy street perimeter right after Vietcong commandos breached the compound.',
      image: '/images/aqa_conflict_asia/l08_s1_tet_saigon_embassy_1968.jpg',
      caption: 'Armed US military police, jeeps, and press photographers inspect the battered US Embassy exterior in central Saigon during the surprise Tet attacks.',
    },
    sourceC: {
      label: 'Source C',
      title: 'Diary of North Vietnamese Army Doctor Đặng Thùy Trâm (1968)',
      provenance: 'Adapted from the wartime field diary kept by Dr Đặng Thùy Trâm, a young Hanoi-trained surgeon treating soldiers and villagers in Quảng Ngãi province before her death in 1970.',
      quote:
        'Aircraft roar overhead again before dawn, shaking earth down onto the operating table inside our clinic bunker. My hands ache from endless operations without proper supplies, yet our fighters and village families still carry wounded comrades through the dark forest paths because this struggle belongs to our own country.',
    },
    q1: {
      stem: 'Study Source A. Source A shows that President Ngô Đình Diệm’s government in South Vietnam was deeply unpopular by 1963. How do you know? Explain your answer using Source A and your contextual knowledge.',
      model:
        '<p>Source A reveals fierce domestic instability under President Diệm because armed South Vietnamese troops wearing helmets and carrying rifles have had to fire clouds of tear gas right outside the historic <em>Việt Nam Quốc Tự</em> Buddhist pagoda gate to suppress street protests. From contextual knowledge, Diệm’s Catholic-dominated regime discriminated against Vietnam’s Buddhist majority and forced peasants into barbed-wire Strategic Hamlets, sparking monk Thích Quảng Đức’s self-immolation in June 1963 and convincing President Kennedy’s officials via US Cable 243 not to block Diệm’s overthrow in November 1963.</p>',
    },
    q2: {
      stem: 'Study Sources B and C. How useful are Sources B and C to a historian studying why the USA struggled to win the Vietnam War between 1965 and 1968? Explain your answer using Sources B and C and your contextual knowledge.',
      model:
        '<p>Source B is extremely useful for showing the psychological shock of the January 1968 Tet Offensive in breaking American public confidence. Visually, the photograph shows heavily armed US military police, jeeps, and a photographer swarming outside the shattered modern US Embassy in the heart of Saigon—directly matching contextual knowledge that Vietcong commandos attacked over 100 cities including Saigon and Huế during Tet, contradicting General Westmoreland’s claims that victory was near. As a contemporary NARA photograph capturing both troops and journalists, its provenance reliably demonstrates why Tet created a devastating Credibility Gap at home—even though militarily the Vietcong suffered heavy losses during the offensive.</p><p>Source C offers rare, intimate Vietnamese perspective explaining why US firepower failed to crush morale on the ground. In content, Dr Đặng Thùy Trâm records US air raids shaking her underground clinic while villagers and fighters endure scarce medicines to save comrades “because this struggle belongs to our own country”—illuminating how Operation Rolling Thunder’s bombing often strengthened nationalist resolve alongside the Ho Chi Minh Trail supply network. Written privately in Quảng Ngãi during 1968 rather than for foreign propaganda, her diary holds high personal honesty, though one dedicated doctor’s diary naturally focuses on southern jungle resilience rather than American domestic politics.</p><p>Together, Sources B and C are deeply useful: Source C explains grassroots Vietnamese endurance under bombing, while Source B shows how Tet shattered Washington’s home-front narrative in early 1968.</p>',
    },
    q3: {
      tag: 'Part 2.2: The Gulf of Tonkin & Full US Escalation (1964–1965)',
      stem: 'Write an account of how events in 1964–1965 led to full American military escalation in Vietnam.',
      model:
        '<p>Between August 1964 and mid-1965, political weakness in Saigon and a contested naval clash shifted American involvement from advisory aid into full-scale ground and air war across three phases. First, following Diệm’s November 1963 assassination, unstable military coups left the ARVN crumbling against the Vietcong, alarming President Lyndon Johnson who feared losing South Vietnam before the 1964 presidential election.</p><p>Second, in August 1964 North Vietnamese torpedo boats fired on the destroyer <em>USS Maddox</em> in the Gulf of Tonkin, followed by disputed radar reports of a second night attack during bad weather. Johnson immediately won the Gulf of Tonkin Resolution by 88–2 in the Senate, handing the presidency broad power to take all necessary armed measures without a formal declaration of war.</p><p>Finally, after Vietcong guerrillas raided the US airbase at Pleiku in February 1965, Johnson launched sustained Operation Rolling Thunder bombing against North Vietnam and landed 3,500 Marines at Đà Nẵng in March—opening the door for over 500,000 American troops by 1968.</p>',
    },
    q4: {
      tag: 'Part 2.3–2.4: Vietcong Tactics vs US Warfare (1965–1968)',
      stem: '“Vietcong guerrilla tactics were the main reason the USA failed to win control of South Vietnam between 1965 and 1968.” How far do you agree with this statement? Explain your answer.',
      model:
        '<p>Vietcong guerrilla tactics played a decisive role in neutralising America’s vast superiority in planes, artillery, and helicopters between 1965 and 1968. Fighting in plain peasant clothes without fixed front lines, the Vietcong avoided set-piece battles, rigged concealed bamboo punji traps, and dug vast multi-level bunker networks such as the Củ Chi tunnels equipped with hospitals and air-raid shelters. Resupplied relentlessly via modified bicycles along the Ho Chi Minh Trail through Laos and Cambodia, and deeply rooted in village nationalism, Vietcong fighters melted into countryside populations before launching surprise ambushes and culminating in the nationwide 1968 Tet Offensive.</p><p>However, counterproductive American tactics under General Westmoreland alienated ordinary Vietnamese civilians and severely harmed US objectives. Search and Destroy patrols backed by helicopters and Zippo raids frequently burned suspected villages, culminating in the March 1968 My Lai Massacre of hundreds of unarmed villagers by Charlie Company. Similarly, Operation Rolling Thunder failed to halt supplies down jungle paths, while blinding Napalm and toxic Agent Orange defoliant destroyed crops and poisoned generations, pushing rural survivors toward the NLF.</p><p>Finally, Saigon’s weak political base and growing shock back inside the USA compounded battlefield frustration. Corrupt South Vietnamese governments following Diệm never matched Ho Chi Minh’s nationalist appeal, while Walter Cronkite’s broadcast verdict after Tet convinced President Johnson by March 1968 to halt bombing escalation and bow out.</p><p>Overall, while flawed US Search and Destroy brutality and Saigon’s weakness deepened failure, I strongly agree that disciplined Vietcong guerrilla strategy and civilian endurance formed the core military barrier American firepower could not break.</p>',
    },
  },
  {
    num: 3,
    paperId: 'aqa_conflict_asia_mock_3_paper',
    msId: 'aqa_conflict_asia_mock_3_markscheme',
    seriesLabel: 'Hub Summative Mock Paper 3',
    subtitle: 'Part 3: The Ending of Conflict in Vietnam, 1969–1975 (Vietnamisation, Kent State, Paris Accords & Saigon 1975)',
    sourceA: {
      label: 'Source A',
      title: 'US Student Strike Poster Responding to the Kent State Shootings (May 1970)',
      provenance: 'Contemporary American protest screenprint poster (Library of Congress Public Domain) circulated across US universities immediately after 4 May 1970.',
      image: '/images/aqa_conflict_asia/l10_s3_may4_student_strike_poster_1970.jpg',
      caption: 'Bold poster reading “Dare to Struggle Dare to Win!” above four multi-ethnic raised fists and large red text “Strike MAY 4th”.',
    },
    sourceB: {
      label: 'Source B',
      title: 'Diplomatic Delegations Signing the Paris Peace Accords (27 January 1973)',
      provenance: 'Official NARA photograph (Public Domain) showing US Secretary of State William P. Rogers and conference delegates at the Hotel Majestic in Paris on 27 January 1973.',
      image: '/images/aqa_conflict_asia/l11_s1_paris_peace_accords_signing_1973.jpg',
      caption: 'US Secretary of State William P. Rogers (seated third from left, signing) and fellow diplomats formalise the Paris Peace Accords ceasefire.',
    },
    sourceC: {
      label: 'Source C',
      title: 'President Richard Nixon Outlines “Vietnamisation” (3 November 1969)',
      provenance: 'Adapted from President Richard Nixon’s televised address to the American public from the White House on 3 November 1969, appealing to the “Silent Majority”.',
      quote:
        'Let us understand: North Vietnam cannot defeat or humiliate the United States. Only Americans can do that. Under our new plan of Vietnamisation, we are steadily training and equipping South Vietnamese forces so that they can take over combat responsibility while American men return home in an orderly way that secures peace with honour.',
    },
    q1: {
      stem: 'Study Source A. Source A shows that events in May 1970 sparked widespread anger and unity among American student protesters. How do you know? Explain your answer using Source A and your contextual knowledge.',
      model:
        '<p>Source A displays intense protest solidarity across campuses because four raised fists of different skin tones are grouped defiantly beneath the slogan “Dare to Struggle Dare to Win!” alongside huge red lettering calling a “Strike MAY 4th”. From contextual knowledge, President Nixon’s secret Cambodia bombings and April 1970 Cambodia incursion provoked furious campus demonstrations, culminating on 4 May 1970 when Ohio National Guardsmen shot dead four unarmed students at Kent State University—triggering a nationwide strike closing over 400 colleges.</p>',
    },
    q2: {
      stem: 'Study Sources B and C. How useful are Sources B and C to a historian studying why and how the USA ended its military involvement in Vietnam between 1969 and 1973? Explain your answer using Sources B and C and your contextual knowledge.',
      model:
        '<p>Source C is highly useful for uncovering President Nixon’s official 1969 strategy to scale back unpopular US ground casualties without admitting defeat. In content, Nixon outlines “Vietnamisation”—handing frontline combat to a rearmed ARVN while claiming “only Americans” could humiliate the USA, aiming to rally his patriotic “Silent Majority” against anti-war demonstrators like Muhammad Ali, Martin Luther King Jr, and draft-card burners. Delivered as a polished televised White House appeal on 3 November 1969, its provenance reveals Nixon’s determination to manage domestic opinion while hiding his simultaneous secret Operation Menu bombings of neutral Cambodia and nuclear "Madman Theory" threats.</p><p>Source B directly documents the formal diplomatic conclusion of direct American combat four years later on 27 January 1973. Visually, the photograph captures US Secretary of State William P. Rogers signing the Paris Peace Accords beside multiple delegations—reflecting years of tough secret diplomacy between Henry Kissinger, North Vietnam’s Lê Đức Thọ, and South Vietnamese revolutionary delegate Nguyễn Thị Bình, sped up by Nixon’s 1972 Beijing/Moscow détente summits and fierce December Linebacker II bombing. As an official state ceremony photo, its provenance records the signing of Operation Homecoming’s POW return and US withdrawal, yet disguises President Thiệu’s furious protests that North Vietnamese troops remained inside South Vietnam.</p><p>Together, Sources C and B form an invaluable pair: Source C exposes Nixon’s 1969 public exit blueprint (“Peace with Honour”), while Source B captures the January 1973 treaty that finally brought US combat troops home.</p>',
    },
    q3: {
      tag: 'Part 3.1: Vietnamisation, Cambodia & Domestic Crisis (1969–1971)',
      stem: 'Write an account of how Nixon’s policy of Vietnamisation led to wider conflict in Indochina and deep divisions inside the USA between 1969 and 1971.',
      model:
        '<p>Between 1969 and 1971, President Richard Nixon’s effort to withdraw US troops gradually through Vietnamisation paradoxically widened the Indochina war and tore American society apart across three phases. First, as US troops began pulling out under Vietnamisation, Nixon secretly launched Operation Menu B-52 bombings over Cambodia in 1969 and sent US and ARVN ground forces into Cambodia (April 1970) and Laos (Lam Son 719, 1971) to disrupt Ho Chi Minh Trail bases.</p><p>Second, broadening the war while promising peace ignited massive campus anger inside the USA. On 4 May 1970, Ohio National Guardsmen fired into anti-war demonstrators at Kent State University, killing four students and sparking nationwide protests and Hard Hat counter-rallies that polarised voters.</p><p>Finally, public trust shattered further in June 1971 when Daniel Ellsberg leaked the secret Pentagon Papers showing four successive presidents had misled Congress and voters—driving Congress to repeal the Gulf of Tonkin Resolution and tighten control over presidential war-making.</p>',
    },
    q4: {
      tag: 'Part 3.2–3.4: Why the USA Withdrew & Lost in Vietnam (1968–1975)',
      stem: '“Anti-war protest and media coverage inside the USA were the main reason America withdrew and lost the Vietnam War.” How far do you agree with this statement? Explain your answer.',
      model:
        '<p>Domestic anti-war protests and television journalism played a huge part in breaking Washington’s political will to keep fighting between 1968 and 1975. Brought nightly into American homes as the first “Living-Room War”, Tet footage, Walter Cronkite’s stalemate broadcast, and the 1969 exposure of the My Lai Massacre deeply eroded public support. Opposition from civil rights leaders such as Martin Luther King Jr, draft resistance championed by Muhammad Ali, the 1970 Kent State shootings, and Daniel Ellsberg’s 1971 Pentagon Papers forced Congress to repeal the Tonkin Resolution, pass the 1973 War Powers Act during the Watergate crisis, and slash military aid to Saigon—leaving South Vietnam starved of fuel and ammunition before Saigon fell in April 1975.</p><p>However, military, political, and economic realities inside Indochina were even more fundamental in causing defeat. Northern nationalists and Vietcong guerrillas fought a thirty-year struggle for independence with extraordinary endurance, backed by heavy Soviet SAM missiles and Chinese aid, outlasting US soldiers restricted to 12-month combat tours. Meanwhile, Nixon’s Vietnamisation never cured South Vietnam’s weak leadership or high ARVN desertion rates once American airpower stopped in 1973, allowing North Vietnam’s Spring Offensive to capture Phước Long and Saigon rapidly during Operation Frequent Wind.</p><p>Financially, spending $168 billion undermined President Johnson’s Great Society reforms and strained the US dollar, while leaving 58,000 Americans and 2–3 million Indochinese dead and creating the lasting “Vietnam Syndrome”.</p><p>Overall, while television coverage, Watergate, and Congress’s 1973 funding cutoffs hastened the final collapse of South Vietnam, I only partially agree that US domestic protest was the main cause: American policy failed first in Vietnam because firepower could not build a durable Saigon state or break fierce Vietnamese nationalist resistance.</p>',
    },
  },
];

function buildMockQuestionBookletHtml(mock) {
  const renderRuledLines = (n) => Array(n).fill('<div class="ruled-line"></div>').join('');

  const srcAB64 = getBase64Image(mock.sourceA.image);
  const srcBB64 = getBase64Image(mock.sourceB.image);

  const renderInteriorPage = (pageNum, innerHtml, turnOver) => `
    <div class="page" id="page-${pageNum}">
      <div class="exam-frame">${innerHtml}</div>
      <div class="exam-page-footer">
        <div class="exam-page-num">${pageNum}</div>
        <div class="exam-barcode-block">${BARCODE_SVG}</div>
        <div class="exam-footer-right">
          ${turnOver ? '<span class="exam-turn-over">Turn over &#9654;</span>' : '<span class="reg-squares">&#9632; &#9632; &#9632;</span>'}
        </div>
      </div>
    </div>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${esc(mock.seriesLabel)}: Conflict and Tension in Asia, 1950–1975 (AQA 8145/1B/D) | The History Revision Hub</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; padding: 0; background: #f1f5f9; color: #000000; font-family: Arial, Helvetica, sans-serif; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .page {
      width: 210mm; height: 296.8mm; max-height: 296.8mm;
      background: #ffffff; margin: 0 auto; position: relative; overflow: hidden;
      page-break-after: always; break-after: page;
    }
    .page:last-of-type { page-break-after: avoid !important; break-after: avoid !important; }
    .exam-frame { position: absolute; top: 14mm; left: 17mm; right: 14mm; bottom: 20mm; display: flex; flex-direction: column; }
    .exam-page-footer {
      position: absolute; bottom: 6mm; left: 17mm; right: 14mm; height: 12mm;
      display: flex; justify-content: space-between; align-items: flex-end; border-top: 1px solid #000; padding-top: 2px;
    }
    .exam-page-num { font-size: 10pt; font-weight: 700; }
    .exam-turn-over { font-size: 9pt; font-weight: 700; }
    .reg-squares { font-size: 9pt; letter-spacing: 3px; }
    .q-banner { background: #000000; color: #ffffff; padding: 4px 10px; font-size: 9.5pt; font-weight: 700; margin-bottom: 6px; display: flex; justify-content: space-between; }
    .q-stem { font-size: 10.5pt; line-height: 1.38; margin-bottom: 6px; }
    .q-marks { text-align: right; font-weight: 700; font-size: 10pt; margin: 2px 0 6px 0; }
    .ruled-wrap { flex: 1; display: flex; flex-direction: column; justify-content: flex-start; }
    .ruled-line { height: 8.5mm; border-bottom: 1px dotted #000000; width: 100%; }
    .src-box { border: 1.5px solid #000000; padding: 7px 10px; margin-bottom: 8px; background: #fafafa; }
    .src-head { font-size: 9.2pt; font-weight: 700; border-bottom: 1px solid #000; padding-bottom: 3px; margin-bottom: 4px; text-transform: uppercase; }
    .src-prov { font-size: 8.0pt; font-style: italic; margin-bottom: 5px; color: #111; line-height: 1.25; }
    .src-img-wrap { height: 54mm; background: #ffffff; border: 1px solid #000; display: flex; align-items: center; justify-content: center; overflow: hidden; padding: 3px; }
    .src-img-wrap img { max-width: 100%; max-height: 100%; object-fit: contain; filter: grayscale(100%) contrast(1.12); }
    .src-cap { font-size: 7.8pt; color: #222; margin-top: 3px; line-height: 1.22; }
    .src-body { font-family: Georgia, serif; font-size: 9.4pt; line-height: 1.42; }
    .total-box { border: 1.5px solid #000; padding: 3px 10px; font-weight: 700; font-size: 9.5pt; align-self: flex-end; margin-top: 6px; }
    @page { size: A4 portrait; margin: 0; }
    @media print { body { background: #fff; } }
  </style>
</head>
<body>
  <!-- PAGE 1: AUTHENTIC EXAM COVER -->
  <div class="page" id="page-1">
    <div style="padding: 14mm 16mm; height: 100%; display: flex; flex-direction: column; justify-content: space-between;">
      <div>
        <div data-department-name="The History Department" style="display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #000; padding-bottom: 6px; margin-bottom: 12px;">
          <div style="font-size: 10.5pt; font-weight: 700;"><span class="school-brand-target">The History Department</span> &bull; THE HISTORY REVISION HUB</div>
          <div style="font-size: 10pt; font-weight: 700; border: 1.5px solid #000; padding: 2px 8px;">8145/1B/D</div>
        </div>

        <table style="width: 100%; border-collapse: collapse; margin-bottom: 16px; font-size: 9.5pt;">
          <tr>
            <td style="border: 1.2px solid #000; padding: 6px 8px; width: 50%;"><strong>Surname:</strong></td>
            <td style="border: 1.2px solid #000; padding: 6px 8px; width: 50%;"><strong>Other names:</strong></td>
          </tr>
          <tr>
            <td style="border: 1.2px solid #000; padding: 6px 8px;"><strong>Centre / Class:</strong></td>
            <td style="border: 1.2px solid #000; padding: 6px 8px;"><strong>Date:</strong></td>
          </tr>
        </table>

        <div style="border: 2px solid #000; padding: 12px 16px; margin-bottom: 14px;">
          <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap;">
            <span style="font-size: 9.5pt; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px;">GCSE (9–1) History Practice Examination &bull; ${esc(mock.seriesLabel)}</span>
            <span style="font-size: 7.8pt; font-weight: 700; text-transform: uppercase; border: 1.2px solid #000; padding: 1.5px 6px; letter-spacing: 0.4px;">Independent Practice Paper &bull; Not Endorsed by AQA</span>
          </div>
          <h1 style="font-size: 19pt; margin: 6px 0 4px 0;">Paper 1 Section B: Wider World Depth Study</h1>
          <div style="font-size: 12.5pt; font-weight: 700; margin-bottom: 6px;">Option BD: Conflict and tension in Asia, 1950–1975</div>
          <div style="font-size: 9.2pt; color: #222;">Focus: ${esc(mock.subtitle)}</div>
          <div style="margin-top: 12px; display: flex; justify-content: space-between; border-top: 1.5px solid #000; padding-top: 8px; font-size: 10.5pt; font-weight: 700;">
            <span>Time allowed: 1 hour (60 minutes)</span>
            <span>Total marks: 40 + 4 SPaG = 44 marks</span>
          </div>
        </div>

        <div style="border: 1.2px solid #000; padding: 10px 14px; margin-bottom: 12px; font-size: 9.5pt; line-height: 1.48;">
          <div style="font-weight: 700; margin-bottom: 4px; text-transform: uppercase;">Instructions</div>
          <ul style="margin: 0; padding-left: 18px;">
            <li>Use black ink or black ball-point pen.</li>
            <li>Answer <strong>ALL FOUR questions</strong> (Questions 01 to 04).</li>
            <li>Study <strong>Sources A, B and C</strong> printed on Page 2 carefully before answering Questions 01 and 02.</li>
            <li>Write your answers in the spaces provided in this booklet.</li>
          </ul>
        </div>

        <div style="border: 1.2px solid #000; padding: 10px 14px; font-size: 9.5pt; line-height: 1.48;">
          <div style="font-weight: 700; margin-bottom: 4px; text-transform: uppercase;">Information &amp; Mark Allocation</div>
          <table style="width: 100%; border-collapse: collapse; font-size: 9pt; margin-top: 4px;">
            <tr style="background: #f1f5f9;">
              <th style="border: 1px solid #000; padding: 4px 6px; text-align: left;">Question</th>
              <th style="border: 1px solid #000; padding: 4px 6px; text-align: left;">AQA Paper 1B Skill Focus</th>
              <th style="border: 1px solid #000; padding: 4px 6px; text-align: center;">Marks</th>
              <th style="border: 1px solid #000; padding: 4px 6px; text-align: center;">Score</th>
            </tr>
            <tr><td style="border: 1px solid #000; padding: 4px 6px;"><strong>01</strong></td><td style="border: 1px solid #000; padding: 4px 6px;">Source A analysis &amp; contextual knowledge (AO3)</td><td style="border: 1px solid #000; padding: 4px 6px; text-align: center;">4</td><td style="border: 1px solid #000; padding: 4px 6px;"></td></tr>
            <tr><td style="border: 1px solid #000; padding: 4px 6px;"><strong>02</strong></td><td style="border: 1px solid #000; padding: 4px 6px;">How useful are Sources B and C? (Content + Provenance + Own Knowledge)</td><td style="border: 1px solid #000; padding: 4px 6px; text-align: center;">12</td><td style="border: 1px solid #000; padding: 4px 6px;"></td></tr>
            <tr><td style="border: 1px solid #000; padding: 4px 6px;"><strong>03</strong></td><td style="border: 1px solid #000; padding: 4px 6px;">Write an account of how an event escalated crisis, stalemate, or withdrawal (AO1/AO2)</td><td style="border: 1px solid #000; padding: 4px 6px; text-align: center;">8</td><td style="border: 1px solid #000; padding: 4px 6px;"></td></tr>
            <tr><td style="border: 1px solid #000; padding: 4px 6px;"><strong>04</strong></td><td style="border: 1px solid #000; padding: 4px 6px;">Extended statement evaluation essay + Spelling, Punctuation &amp; Grammar (SPaG)</td><td style="border: 1px solid #000; padding: 4px 6px; text-align: center;">16 + 4</td><td style="border: 1px solid #000; padding: 4px 6px;"></td></tr>
            <tr style="background: #f1f5f9; font-weight: 700;"><td colspan="2" style="border: 1px solid #000; padding: 4px 6px;">TOTAL FOR PAPER 1 SECTION B (8145/1B/D)</td><td style="border: 1px solid #000; padding: 4px 6px; text-align: center;">44</td><td style="border: 1px solid #000; padding: 4px 6px;"></td></tr>
          </table>
        </div>
      </div>

      <div style="border-top: 1.5px solid #000; padding-top: 8px; display: flex; flex-direction: column; align-items: center; gap: 6px;">
        ${BARCODE_SVG}
        <div style="font-size: 7.4pt; color: #333; text-align: center; line-height: 1.35;">
          <strong>Independent Practice Paper &bull; Not endorsed by AQA.</strong> AQA is a registered trademark of AQA Education. The History Revision Hub (historyrevisionhub.co.uk) is an independent educational publisher and is not affiliated with or approved by AQA Education.
        </div>
      </div>
    </div>
  </div>

  <!-- PAGE 2: SOURCES INSERT (SOURCES A, B & C WITH REAL PRINTED MONOCHROME ARCHIVAL PHOTOGRAPHS/POSTERS) -->
  ${renderInteriorPage(
    2,
    `
    <div class="q-banner"><span>SOURCES INSERT &bull; OPTION BD (8145/1B/D)</span><span>STUDY SOURCES A, B AND C</span></div>
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 8px;">
      <div class="src-box" style="margin-bottom: 0;">
        <div class="src-head">${esc(mock.sourceA.label)} &bull; ${esc(mock.sourceA.title)}</div>
        <div class="src-prov">${esc(mock.sourceA.provenance)}</div>
        <div class="src-img-wrap"><img src="${srcAB64}" alt="${esc(mock.sourceA.title)}"></div>
        <div class="src-cap">${esc(mock.sourceA.caption)}</div>
      </div>
      <div class="src-box" style="margin-bottom: 0;">
        <div class="src-head">${esc(mock.sourceB.label)} &bull; ${esc(mock.sourceB.title)}</div>
        <div class="src-prov">${esc(mock.sourceB.provenance)}</div>
        <div class="src-img-wrap"><img src="${srcBB64}" alt="${esc(mock.sourceB.title)}"></div>
        <div class="src-cap">${esc(mock.sourceB.caption)}</div>
      </div>
    </div>
    <div class="src-box" style="flex: 1; display: flex; flex-direction: column; justify-content: flex-start;">
      <div class="src-head">${esc(mock.sourceC.label)} &bull; ${esc(mock.sourceC.title)}</div>
      <div class="src-prov">${esc(mock.sourceC.provenance)}</div>
      <div class="src-body">&ldquo;${esc(mock.sourceC.quote)}&rdquo;</div>
    </div>
    <div style="font-size: 8.5pt; font-weight: 700; text-align: center; margin-top: 2px;">
      END OF SOURCES INSERT &bull; TURN TO PAGE 3 FOR QUESTION 01
    </div>`,
    true,
  )}

  <!-- PAGE 3: QUESTION 01 (4 MARKS) -->
  ${renderInteriorPage(
    3,
    `
    <div class="q-banner"><span>QUESTION 01 &bull; SOURCE A ANALYSIS</span><span>4 MARKS &bull; 5 MINUTES</span></div>
    <div class="q-stem"><strong>01</strong> &nbsp;${esc(mock.q1.stem)}</div>
    <div class="q-marks">[4 marks]</div>
    <div class="ruled-wrap">${renderRuledLines(20)}</div>
    <div class="total-box">Mark for Question 01: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 4</div>`,
    true,
  )}

  <!-- PAGE 4: QUESTION 02 PART I (12 MARKS) -->
  ${renderInteriorPage(
    4,
    `
    <div class="q-banner"><span>QUESTION 02 &bull; UTILITY OF SOURCES B AND C</span><span>12 MARKS &bull; 15 MINUTES</span></div>
    <div class="q-stem"><strong>02</strong> &nbsp;${esc(mock.q2.stem)}</div>
    <div class="q-marks">[12 marks]</div>
    <div class="ruled-wrap">${renderRuledLines(21)}</div>`,
    true,
  )}

  <!-- PAGE 5: QUESTION 02 PART II -->
  ${renderInteriorPage(
    5,
    `
    <div class="q-banner"><span>QUESTION 02 (CONTINUED)</span><span>12 MARKS</span></div>
    <div class="ruled-wrap">${renderRuledLines(25)}</div>`,
    true,
  )}

  <!-- PAGE 6: QUESTION 02 PART III -->
  ${renderInteriorPage(
    6,
    `
    <div class="q-banner"><span>QUESTION 02 (CONTINUED)</span><span>12 MARKS</span></div>
    <div class="ruled-wrap">${renderRuledLines(22)}</div>
    <div class="total-box">Mark for Question 02: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 12</div>`,
    true,
  )}

  <!-- PAGE 7: QUESTION 03 PART I (8 MARKS) -->
  ${renderInteriorPage(
    7,
    `
    <div class="q-banner"><span>QUESTION 03 &bull; WRITE AN ACCOUNT</span><span>8 MARKS &bull; 10 MINUTES</span></div>
    <div class="q-stem"><strong>03</strong> &nbsp;${esc(mock.q3.stem)}</div>
    <div class="q-marks">[8 marks]</div>
    <div class="ruled-wrap">${renderRuledLines(21)}</div>`,
    true,
  )}

  <!-- PAGE 8: QUESTION 03 PART II -->
  ${renderInteriorPage(
    8,
    `
    <div class="q-banner"><span>QUESTION 03 (CONTINUED)</span><span>8 MARKS</span></div>
    <div class="ruled-wrap">${renderRuledLines(22)}</div>
    <div class="total-box">Mark for Question 03: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 8</div>`,
    true,
  )}

  <!-- PAGE 9: QUESTION 04 PART I (16 MARKS + 4 SPaG) -->
  ${renderInteriorPage(
    9,
    `
    <div class="q-banner"><span>QUESTION 04 &bull; EXTENDED STATEMENT ESSAY</span><span>16 MARKS + 4 SPaG &bull; 25 MINUTES</span></div>
    <div class="q-stem"><strong>04</strong> &nbsp;${esc(mock.q4.stem)}</div>
    <div class="q-marks">[16 marks] [SPaG: 4 marks]</div>
    <div class="ruled-wrap">${renderRuledLines(20)}</div>`,
    true,
  )}

  <!-- PAGE 10: QUESTION 04 PART II -->
  ${renderInteriorPage(
    10,
    `
    <div class="q-banner"><span>QUESTION 04 (CONTINUED)</span><span>16 MARKS + 4 SPaG</span></div>
    <div class="ruled-wrap">${renderRuledLines(25)}</div>`,
    true,
  )}

  <!-- PAGE 11: QUESTION 04 PART III -->
  ${renderInteriorPage(
    11,
    `
    <div class="q-banner"><span>QUESTION 04 (CONTINUED)</span><span>16 MARKS + 4 SPaG</span></div>
    <div class="ruled-wrap">${renderRuledLines(22)}</div>
    <div class="total-box">Mark for Question 04: &nbsp;&nbsp;&nbsp;&nbsp; / 16 &nbsp;+&nbsp; &nbsp;&nbsp;&nbsp; / 4 SPaG</div>`,
    true,
  )}

  <!-- PAGE 12: EXTRA SPACE & PROOFREADING CHECKLIST -->
  ${renderInteriorPage(
    12,
    `
    <div class="q-banner"><span>EXTRA SPACE &amp; END OF QUESTIONS</span><span>TOTAL FOR SECTION B = 40 + 4 SPaG = 44 MARKS</span></div>
    <div class="ruled-wrap" style="flex: 0 0 auto; margin-bottom: 12px;">${renderRuledLines(14)}</div>
    <div style="border: 1.5px solid #000; padding: 11px 14px; font-size: 9.2pt; line-height: 1.5; margin-top: auto;">
      <div style="font-weight: 700; text-transform: uppercase; margin-bottom: 5px;">Final 5-Minute AQA Paper 1B Proofreading &amp; SPaG Checklist</div>
      <div>&#9633; <strong>Q01 (4m):</strong> Did I decode specific visual/textual details in Source A AND connect them to my own contextual knowledge?</div>
      <div>&#9633; <strong>Q02 (12m):</strong> Did I evaluate Content + Provenance + Own Knowledge for BOTH Source B and Source C without criticising them for later events?</div>
      <div>&#9633; <strong>Q03 (8m):</strong> Did I trace 2–3 logically sequenced causal phases showing how the event escalated into crisis, stalemate, or withdrawal?</div>
      <div>&#9633; <strong>Q04 (16m + 4 SPaG):</strong> Did I evaluate the named factor alongside alternative factor(s), explain how they interacted, sustain a clear judgement, and spell specialist terms (<em>38th parallel, Inchon, Containment, Geneva Accords, Vietcong, Vietnamisation, Tet Offensive</em>) accurately?</div>
    </div>`,
    false,
  )}
</body>
</html>`;
}

function buildMockMarkSchemeHtml(mock) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${esc(mock.seriesLabel)} Mark Scheme &amp; Level 4 WAGOLLs — AQA 8145/1B/D</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap');
    * { box-sizing: border-box; font-family: 'Inter', Arial, sans-serif; }
    body { margin: 0 auto; padding: 20px; background: #f8fafc; color: #0f172a; max-width: 900px; }
    .banner { background: linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%); color: #fff; padding: 18px 22px; border-radius: 8px; margin-bottom: 16px; }
    .card { background: #fff; border: 1.5px solid #cbd5e1; border-radius: 7px; padding: 14px 18px; margin-bottom: 14px; break-inside: avoid; }
    .q-head { display: flex; justify-content: space-between; align-items: center; border-bottom: 1.5px solid #1e3a5f; padding-bottom: 5px; margin-bottom: 8px; }
    .q-title { font-weight: 800; font-size: 0.95rem; color: #1e3a5f; text-transform: uppercase; }
    .marks { background: #eff6ff; color: #1e3a5f; border: 1px solid #bfdbfe; padding: 2px 8px; border-radius: 4px; font-size: 0.78rem; font-weight: 800; }
    .stem { font-weight: 700; font-size: 0.92rem; margin-bottom: 8px; }
    .ladder { background: #eff6ff; border-left: 4px solid #1e3a5f; padding: 7px 10px; font-size: 0.8rem; line-height: 1.45; margin-bottom: 8px; }
    .wagoll { background: #f8fafc; border: 1px solid #cbd5e1; padding: 10px 13px; border-radius: 5px; font-size: 0.86rem; line-height: 1.56; }
    .wagoll p { margin: 0 0 8px 0; }
    .wagoll p:last-child { margin-bottom: 0; }
    .w-label { font-size: 0.74rem; font-weight: 800; text-transform: uppercase; color: #1e3a5f; margin-bottom: 4px; }
    @page { size: A4 portrait; margin: 12mm; }
    @media print { body { padding: 0; background: #fff; max-width: none; } }
  </style>
</head>
<body>
  <div class="banner" data-department-name="The History Department">
    <div style="font-size: 0.75rem; font-weight: 800; text-transform: uppercase; color: #fcd34d; letter-spacing: 0.06em;">
      <span class="school-brand-target">The History Department</span> &bull; The History Revision Hub &bull; Independent Practice Paper &bull; Not endorsed by AQA
    </div>
    <h1 style="margin: 4px 0; font-size: 1.35rem;">${esc(mock.seriesLabel)} &mdash; AQA Paper 1B (8145/1B/D)</h1>
    <div style="font-size: 0.86rem; color: #e2e8f0;">Conflict and Tension in Asia, 1950–1975 &bull; 40 + 4 SPaG = 44 Marks Total &bull; ${esc(mock.subtitle)}</div>
  </div>

  <div class="card">
    <div class="q-head"><span class="q-title">Question 01 &bull; Source A Analysis (${esc(mock.sourceA.title)})</span><span class="marks">4 Marks (AO3)</span></div>
    <div class="stem">${esc(mock.q1.stem)}</div>
    <div class="ladder"><strong>Level 1 (1–2m):</strong> Simple analysis identifying a basic source detail or general inference. <strong>Level 2 (3–4m):</strong> Developed analysis linking specific visual/textual details from Source A directly to accurate contextual knowledge or provenance.</div>
    <div class="wagoll"><div class="w-label">Level 2 Top Model Answer (4 / 4 Marks):</div>${mock.q1.model}</div>
  </div>

  <div class="card">
    <div class="q-head"><span class="q-title">Question 02 &bull; How Useful Are Sources B and C?</span><span class="marks">12 Marks (AO3)</span></div>
    <div class="stem">${esc(mock.q2.stem)}</div>
    <div class="ladder"><strong>Level 1 (1–3m):</strong> Basic comment or paraphrase on one or both sources. <strong>Level 2 (4–6m):</strong> Simple analysis of content/provenance of one or both sources. <strong>Level 3 (7–9m):</strong> Developed evaluation of content, provenance, and own knowledge on BOTH sources. <strong>Level 4 (10–12m):</strong> Complex evaluation of BOTH Sources B and C (Content + Provenance + Own Knowledge) reaching a sustained comparative utility judgement—never penalising a source anachronistically for events after its date.</div>
    <div class="wagoll"><div class="w-label">Level 4 Grade 9 Model Answer (12 / 12 Marks):</div>${mock.q2.model}</div>
  </div>

  <div class="card">
    <div class="q-head"><span class="q-title">Question 03 &bull; Write an Account (${esc(mock.q3.tag)})</span><span class="marks">8 Marks (AO1/AO2)</span></div>
    <div class="stem">${esc(mock.q3.stem)}</div>
    <div class="ladder"><strong>Level 1 (1–2m):</strong> Basic outline of isolated facts. <strong>Level 2 (3–4m):</strong> Simple sequenced narrative of the event. <strong>Level 3 (5–6m):</strong> Developed causal explanation linking events to rising tension or escalation. <strong>Level 4 (7–8m):</strong> Complex, logically sequenced causal analysis across 2–3 phases explicitly showing how and why the event escalated crisis, stalemate, or domestic division.</div>
    <div class="wagoll"><div class="w-label">Level 4 Grade 9 Model Answer (8 / 8 Marks):</div>${mock.q3.model}</div>
  </div>

  <div class="card">
    <div class="q-head"><span class="q-title">Question 04 &bull; Statement Evaluation Essay (${esc(mock.q4.tag)})</span><span class="marks">16 Marks + 4 SPaG</span></div>
    <div class="stem">${esc(mock.q4.stem)}</div>
    <div class="ladder"><strong>Level 1 (1–4m):</strong> Basic points on the topic with limited focus. <strong>Level 2 (5–8m):</strong> Explains one factor clearly. <strong>Level 3 (9–12m):</strong> Developed explanation of named factor plus at least one other factor. <strong>Level 4 (13–16m):</strong> Complex evaluation of the named factor and alternative factor(s) in depth, explicit interaction links between factors, and a sustained overall judgement.<br><strong>SPaG (0–4 Marks):</strong> Threshold (1m): reasonable accuracy; Intermediate (2–3m): considerable accuracy &amp; good range of terms; <strong>High Performance (4m): consistent spelling, punctuation, grammar, and effective specialist historical terminology throughout.</strong></div>
    <div class="wagoll"><div class="w-label">Level 4 Grade 9 Model Answer (16 / 16 + 4 / 4 SPaG Marks):</div>${mock.q4.model}</div>
  </div>

  <footer style="text-align: center; font-size: 0.72rem; color: #64748b; border-top: 1px solid #cbd5e1; padding-top: 8px;">
    <strong>Independent Practice Paper &bull; Not endorsed by AQA.</strong> AQA is a registered trademark of AQA Education. The History Revision Hub is an independent educational publisher and is not affiliated with, endorsed by, or approved by AQA Education.
  </footer>
</body>
</html>`;
}

async function main() {
  console.log('======================================================================');
  console.log('📝 COMPILING 3× 44-MARK AQA PAPER 1B MASTERY EXAM PACK (8145/1B/D)');
  console.log('======================================================================\n');

  fs.mkdirSync(PUB_UNIT_DIR, { recursive: true });
  fs.mkdirSync(ROOT_UNIT_DIR, { recursive: true });
  fs.mkdirSync(MOCK_PDF_DIR, { recursive: true });
  fs.mkdirSync(PUB_PDF_DIR, { recursive: true });
  fs.mkdirSync(SCRATCH_PREVIEWS, { recursive: true });

  const chromePath =
    process.env.PUPPETEER_EXECUTABLE_PATH ||
    (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
      ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
      : undefined);

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: chromePath,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const mergedPaths = [];

  try {
    for (const mock of MOCK_PAPERS) {
      const paperHtml = buildMockQuestionBookletHtml(mock);
      const msHtml = buildMockMarkSchemeHtml(mock);

      const pHtmlPub = path.join(PUB_UNIT_DIR, `${mock.paperId}.html`);
      const pHtmlRoot = path.join(ROOT_UNIT_DIR, `${mock.paperId}.html`);
      const mHtmlPub = path.join(PUB_UNIT_DIR, `${mock.msId}.html`);
      const mHtmlRoot = path.join(ROOT_UNIT_DIR, `${mock.msId}.html`);

      fs.writeFileSync(pHtmlPub, paperHtml, 'utf8');
      fs.writeFileSync(pHtmlRoot, paperHtml, 'utf8');
      fs.writeFileSync(mHtmlPub, msHtml, 'utf8');
      fs.writeFileSync(mHtmlRoot, msHtml, 'utf8');

      const paperPdfPath = path.join(MOCK_PDF_DIR, `${mock.paperId}.pdf`);
      const msPdfPath = path.join(MOCK_PDF_DIR, `${mock.msId}.pdf`);

      const page1 = await browser.newPage();
      await page1.goto(pathToFileURL(pHtmlPub).href, { waitUntil: 'networkidle0' });
      await page1.pdf({ path: paperPdfPath, format: 'A4', printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });

      if (mock.num === 1) {
        await page1.setViewport({ width: 1122, height: 1587, deviceScaleFactor: 2 });
        for (const pNum of [1, 2]) {
          const el = await page1.$('#page-' + pNum);
          if (el) {
            await el.screenshot({
              path: path.join(SCRATCH_PREVIEWS, `aqa_conflict_asia_mock1_p${String(pNum).padStart(2, '0')}.png`),
            });
          }
        }
      }
      await page1.close();

      const parsedPaper = await pdfParse(fs.readFileSync(paperPdfPath));
      if (parsedPaper.numpages !== 12) {
        throw new Error(`❌ Mock ${mock.num} paper expected 12 pages, got ${parsedPaper.numpages}!`);
      }

      const page2 = await browser.newPage();
      await page2.goto(pathToFileURL(mHtmlPub).href, { waitUntil: 'networkidle0' });
      await page2.evaluateHandle('document.fonts.ready');
      await page2.pdf({ path: msPdfPath, format: 'A4', printBackground: true, preferCSSPageSize: true });
      await page2.close();

      const parsedMs = await pdfParse(fs.readFileSync(msPdfPath));
      console.log(`✅ Mock ${mock.num}: Paper (${parsedPaper.numpages}/12p) + Mark Scheme (${parsedMs.numpages}p) compiled.`);
      mergedPaths.push(paperPdfPath, msPdfPath);
    }
  } finally {
    await browser.close();
  }

  const mergedDoc = await PDFDocument.create();
  for (const pdfFile of mergedPaths) {
    const src = await PDFDocument.load(fs.readFileSync(pdfFile));
    const copied = await mergedDoc.copyPages(src, src.getPageIndices());
    copied.forEach((pg) => mergedDoc.addPage(pg));
  }
  const fullPackPath = path.join(PUB_PDF_DIR, 'aqa_conflict_asia_mastery_pack_FULL.pdf');
  fs.writeFileSync(fullPackPath, await mergedDoc.save());

  const parsedFull = await pdfParse(fs.readFileSync(fullPackPath));
  const mb = (fs.statSync(fullPackPath).size / (1024 * 1024)).toFixed(2);
  console.log(`✅ Merged Complete Mastery Exam Pack: ${parsedFull.numpages}p (${mb} MB) -> ${fullPackPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
