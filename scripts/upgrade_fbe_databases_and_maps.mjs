#!/usr/bin/env node
/**
 * Upgrades The First British Empire (data/first_british_empire.json, stage_answers, and master_rights_database)
 * with:
 *  1. Three Academic Primary-Database Explorers (Glasgow Runaways, 1783 Book of Negroes, UCL T71 £20m Ledger)
 *     + 1:1 Locked Stage Questions & Offline-Parity Prose
 *  2. L3 Interactive 10m d3-geo Jamaica Blue Mountains & Cockpit Country Topography Pin Map
 *  3. L1 & L4 Single-Card Tappable Causal Steppers (with Show All toggles)
 *  4. Master Rights Register entries for all 8 original d3-geo vector maps
 */
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { geoMercator } from 'd3-geo';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const unitPath = path.join(ROOT, 'data', 'first_british_empire.json');
const stageAnsPath = path.join(ROOT, 'public', 'data', 'stage_answers', 'first_british_empire.json');
const rightsPath = path.join(ROOT, 'scripts', 'master_rights_database.json');

const unit = JSON.parse(fs.readFileSync(unitPath, 'utf8'));
const stageAns = JSON.parse(fs.readFileSync(stageAnsPath, 'utf8'));
const rightsDb = JSON.parse(fs.readFileSync(rightsPath, 'utf8'));

const shortHash = (s) =>
  crypto
    .createHash('sha1')
    .update(String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim())
    .digest('hex')
    .slice(0, 10);

// ============================================================================
// 1. LESSON 1 BLOCK 5: CAUSAL STEPPER (Replacing Repetitive profile_deck)
// ============================================================================
const l1 = unit.lessons[0];
l1.narrative_blocks[4].concept_widget = {
  type: 'causal_stepper',
  eyebrow: 'Causal Mechanism Stepper',
  title: 'How a London Trading Firm Became Bengal’s Tax Ruler (1600–1765)',
  default_index: 0,
  steps: [
    {
      tab_label: '1. 1600 Charter',
      date: '31 Dec 1600',
      badge: 'Joint-Stock Monopoly',
      color: '#0284c7',
      title: 'Private Investor Capital Backed by Royal Monopoly',
      prose:
        'Queen Elizabeth I granted 218 London merchants exclusive English trading rights east of the Cape of Good Hope, allowing private investors to pool £68,000 for armed spice voyages without spending Crown tax revenue.',
    },
    {
      tab_label: '2. Armed Forts',
      date: '1615–1690',
      badge: 'Coastal Enclaves',
      color: '#d97706',
      title: 'Mughal Permits Turned Into Fortified Sepoy Bases',
      prose:
        'Operating initially as humble petitioners at Emperor Jahangir’s court, Company agents fortified coastal warehouses at Surat, Madras, Bombay, and Calcutta and trained uniformed Indian infantry called sepoys.',
    },
    {
      tab_label: '3. 1757 Plassey',
      date: '23 June 1757',
      badge: 'Corporate Kingmaking',
      color: '#dc2626',
      title: 'Indian Bankers, Secret Bribes & Monsoon Artillery',
      prose:
        'Backed by wealthy Jagat Seth bankers, Robert Clive bribed commander Mir Jafar to keep his troops motionless during the monsoon downpour at Plassey, overthrowing Nawab Siraj ud-Daulah and looting Bengal’s treasury.',
    },
    {
      tab_label: '4. 1765 Diwani',
      date: 'August 1765',
      badge: 'Sovereign Tax Engine',
      color: '#15803d',
      title: 'Indian Peasant Taxes Finance Company Goods & Armies',
      prose:
        'Under the Treaty of Allahabad, Emperor Shah Alam II surrendered the Diwani of Bengal, Bihar, and Orissa—allowing Company clerks to tax twenty million people, stop shipping British silver, and fund a vast sepoy army.',
    },
  ],
  caption:
    'Step through all four stages—or tap Show All—to see how trade privileges escalated into sovereign territorial rule.',
};

// ============================================================================
// 2. LESSON 2 STAGES 4 & 5: GLASGOW RUNAWAYS IN BRITAIN + CONDENSED ZONG TRIAL
// ============================================================================
const l2 = unit.lessons[1];

const l2s4Question = 'What do 18th-century runaway notices prove about slavery inside Britain?';
const l2s4Prose =
  '<p class="prose-p"><span class="para-ref">[2.4]</span> Slavery did not exist only on distant plantations across the ocean. Throughout the eighteenth century, returning sugar planters, sea captains, and wealthy merchants brought enslaved Africans into dockyards and fashionable townhouses across London, Bristol, Liverpool, and Portsmouth.</p>' +
  '<p class="prose-p">Over eight hundred British newspaper advertisements show masters offering guineas to recapture young people who fled into city streets, such as teenagers Hannibal in London and Pembroke in Liverpool. In June 1772, Chief Justice Lord Mansfield ruled in the James Somerset case that masters in England could not forcibly drag an escaped person back onto a slave ship.</p>';

l2.narrative_blocks[3] = {
  ...l2.narrative_blocks[3],
  title: 'Slavery and Runaway Notices Inside Britain (1700–1772)',
  theme_heading: 'Slavery and Runaway Notices Inside Britain (1700–1772)',
  heading: 'Slavery and Runaway Notices Inside Britain (1700–1772)',
  text: l2s4Prose,
  content: l2s4Prose,
  body: l2s4Prose,
  concept_widget: {
    type: 'archival_ledger',
    eyebrow: 'Primary Database Explorer',
    title: 'Runaway Slaves in Britain (1700–1780)',
    archive_source: 'University of Glasgow Database (runaways.gla.ac.uk) • 800+ Newspaper Notices',
    default_index: 0,
    records: [
      {
        tab_label: 'London Docks (1765)',
        ref: 'Public Ledger • Dec 1765',
        category: 'Dockside Self-Liberation',
        color: '#0284c7',
        title: 'Hannibal (Age 16) Escapes the Ship Boscawen at Shadwell Dock',
        quote:
          'Ran away from the Ship Boscawen, lying at Shadwell Dock, a Negro Boy named Hannibal, about sixteen years of age... Whoever brings him back shall receive One Guinea reward.',
        fields: [
          { label: 'Location', value: 'Shadwell Dock, River Thames, London' },
          { label: 'Age & Status', value: '16 years old • Held aboard merchant vessel' },
          { label: 'Bounty Offered', value: 'One Guinea (21 shillings)' },
          { label: 'Survival Network', value: 'London’s free Black & seafaring dock community' },
        ],
        significance:
          'Enslaved teenagers brought into London docks actively escaped into working-class maritime neighbourhoods to claim their own freedom.',
      },
      {
        tab_label: 'Liverpool (1770)',
        ref: 'Liverpool General Advertiser • Sept 1770',
        category: 'Slave-Port Resistance',
        color: '#dc2626',
        title: 'Pembroke (Age 22) Flees the Brig Havanna on the River Mersey',
        quote:
          'Run away from on board the Brig Havanna, a Negro Man named Pembroke, about twenty-two years of age, speaks good English... Two Guineas reward and reasonable charges.',
        fields: [
          { label: 'Location', value: 'Liverpool Docks (Britain’s #1 slaving port)' },
          { label: 'Age & Skill', value: '22 years old • Fluent English-speaking mariner' },
          { label: 'Bounty Offered', value: 'Two Guineas + capture expenses' },
          { label: 'Risk Faced', value: 'Kidnap & forced re-sale to Caribbean plantations' },
        ],
        significance:
          'Even in Liverpool—whose merchants financed hundreds of slave ships—captives held on the Mersey resisted bondage on British soil.',
      },
      {
        tab_label: 'West End (1770)',
        ref: 'Public Advertiser • Aug 1770',
        category: 'Townhouse Bondage',
        color: '#d97706',
        title: 'Frances & Dolly Escape Together from Cavendish Square, London',
        quote:
          'Absconded from their Master’s service in Holles Street, Cavendish Square, two Negro Young Women named Frances and Dolly, wearing printed cotton gowns.',
        fields: [
          { label: 'Location', value: 'Cavendish Square, West End of London' },
          { label: 'Household Type', value: 'Wealthy absentee planter / merchant residence' },
          { label: 'Method', value: 'Coordinated joint escape by two young women' },
          { label: 'Myth Shattered', value: 'Proves domestic bondage inside elite English homes' },
        ],
        significance:
          'Wealthy colonial families paraded unpaid enslaved servants inside aristocratic London squares—until those women walked out together.',
      },
      {
        tab_label: 'Somerset Ruling (1772)',
        ref: 'Court of King’s Bench • 22 June 1772',
        category: 'Landmark Court Verdict',
        color: '#15803d',
        title: 'Somerset v Stewart: Granville Sharp Stops Forced Deportation',
        quote:
          'The state of slavery is so odious, that nothing can be suffered to support it, but positive law. Whatever inconveniences may follow from the decision, the black must be discharged.',
        fields: [
          { label: 'Freedom-Seeker', value: 'James Somerset (escaped Charles Stewart in London)' },
          { label: 'Legal Ally', value: 'Granville Sharp & London’s Black spectators' },
          { label: 'What It Won', value: 'Masters could not forcibly ship captives out of England' },
          { label: 'What Stayed Legal', value: 'Colonial plantation slavery & British slave ships' },
        ],
        significance:
          'Somerset’s courage won a vital legal shield inside England in 1772, yet left overseas chattel law intact—setting up the 1783 Zong clash.',
      },
    ],
    caption:
      'Inspect all four 18th-century records from Glasgow’s Runaway Slaves in Britain archive to answer Stage 4 in your Cornell notes.',
  },
};
delete l2.narrative_blocks[3].image;
delete l2.narrative_blocks[3].image_alt;
delete l2.narrative_blocks[3].caption;

const l2s4Hash = shortHash(l2s4Prose);
l2.workbook_stages[3] = {
  step: 4,
  para_ref: '[2.4]',
  paraRef: '[2.4]',
  date: '1700–1772',
  title: 'Slavery & Runaway Notices in Britain',
  question: l2s4Question,
  questionHeading: l2s4Question,
  heading: l2s4Question,
  focus_clue: l2s4Question,
  model_sentence:
    'Over 800 British runaway notices prove enslaved Africans were held in British ports and townhouses and actively escaped, culminating in the 1772 Somerset ruling.',
  summary:
    'Over 800 newspaper notices show enslaved people were held in London, Liverpool, Bristol, and Portsmouth and escaped onto British streets before the 1772 Somerset ruling.',
  prose_hash: l2s4Hash,
};
l2.causal_domino_spine.stages[3] = {
  step: 4,
  para_ref: '[2.4]',
  date: '1700–1772',
  actor: 'Hannibal, Pembroke & James Somerset',
  tag: '📰 RUNAWAY NOTICES',
  title: 'Slavery & Runaway Notices in Britain',
  question: l2s4Question,
  trigger:
    'Returning planters and captains held enslaved people in London, Liverpool, Bristol, and Portsmouth, printing over 800 newspaper notices when captives escaped.',
  connective:
    'In 1772 Lord Mansfield ruled James Somerset could not be forced back onto a slave ship in England, though Atlantic chattel cargo law continued.',
  summary:
    'Over 800 runaway notices prove slavery and resistance existed inside British cities before the 1772 Somerset ruling barred forced deportation.',
  consequence:
    'Stopped forced removal from England while leaving Atlantic slave ships legally insured as commercial cargo.',
  prose_hash: l2s4Hash,
};

// Stage 5: Condensed Zong Massacre (1781) & 1783 King's Bench Trial (preserving 100% of quiz/source facts!)
const l2s5Question = 'Why were 133 captives drowned off the Zong, and what did 1783 reveal?';
const l2s5Prose =
  '<p class="prose-p"><span class="para-ref">[2.5]</span> On sea lanes outside England, English commercial law still treated African lives as insured cargo. When navigational errors delayed the Liverpool slave ship <em>Zong</em> near Jamaica in November 1781, Captain Luke Collingwood ordered crewmen over three days to throw one hundred and thirty-three chained captives overboard despite falling rain so the Gregson syndicate could claim thirty pounds per person in marine insurance.</p>' +
  '<p class="prose-p">When insurers refused to pay in March 1783, horrified survivor Olaudah Equiano alerted campaigner Granville Sharp. Inside Westminster’s Court of King’s Bench, Solicitor-General John Lee declared the drowning of people was legally identical to throwing horses overboard; Lord Mansfield ordered a commercial retrial, and nobody was ever prosecuted for murder.</p>';

l2.narrative_blocks[4] = {
  ...l2.narrative_blocks[4],
  title: 'The Zong Massacre and the 1783 Insurance Trial (1781–1783)',
  theme_heading: 'The Zong Massacre and the 1783 Insurance Trial (1781–1783)',
  heading: 'The Zong Massacre and the 1783 Insurance Trial (1781–1783)',
  text: l2s5Prose,
  content: l2s5Prose,
  body: l2s5Prose,
};
const l2s5Hash = shortHash(l2s5Prose);
l2.workbook_stages[4] = {
  step: 5,
  para_ref: '[2.5]',
  paraRef: '[2.5]',
  date: '1781–1783',
  title: 'The Zong Massacre & 1783 Insurance Trial',
  question: l2s5Question,
  questionHeading: l2s5Question,
  heading: l2s5Question,
  focus_clue: l2s5Question,
  model_sentence:
    'Captain Collingwood drowned 133 captives to claim £30 insurance per person, and the 1783 trial treated mass murder as a cargo dispute with zero murder charges.',
  summary:
    'Collingwood drowned 133 captives for £30-per-head insurance; despite Equiano and Sharp’s outcry in 1783, English courts treated the killings as property loss, not murder.',
  prose_hash: l2s5Hash,
};
l2.causal_domino_spine.stages[4] = {
  step: 5,
  para_ref: '[2.5]',
  date: '1781–1783',
  actor: 'Olaudah Equiano & Granville Sharp',
  tag: '⚖️ 1783 ZONG TRIAL',
  title: 'The Zong Massacre & 1783 Insurance Trial',
  question: l2s5Question,
  trigger:
    'Captain Luke Collingwood drowned 133 chained captives off the Zong in 1781 so Liverpool’s Gregson syndicate could claim £30 per person in cargo insurance.',
  connective:
    'Alerted by Olaudah Equiano, Granville Sharp exposed the 1783 King’s Bench appeal where lawyers compared drowned Africans to horses and brought zero murder charges.',
  summary:
    '133 captives were drowned for £30 insurance claims, and the 1783 trial proved English maritime law valued commercial property above African lives.',
  consequence:
    'Outrage over the 1783 courtroom scandal galvanized Equiano, Sharp, and Clarkson to build a national abolition campaign.',
  prose_hash: l2s5Hash,
};

// ============================================================================
// 3. LESSON 3 BLOCK 4: INTERACTIVE 10M D3-GEO JAMAICA TOPOGRAPHY PIN MAP
// ============================================================================
const l3 = unit.lessons[2];
const jamW = 1000, jamH = 620;
const jamProj = geoMercator()
  .center([-77.26, 18.13])
  .scale(22800)
  .translate([jamW / 2, jamH / 2 + 4]);
const pct = (lon, lat) => {
  const [x, y] = jamProj([lon, lat]);
  return {
    x: Number(((x / jamW) * 100).toFixed(1)),
    y: Number(((y / jamH) * 100).toFixed(1)),
  };
};

const pNanny = pct(-76.53, 18.09);
const pCudjoe = pct(-77.69, 18.27);
const pSpanish = pct(-76.95, 17.99);
const pKingston = pct(-76.80, 17.95);
const pMontego = pct(-77.92, 18.47);

l3.narrative_blocks[3].stage_hook_map = {
  id: 'fbe-l3-jamaica-relief-map',
  title: 'Jamaica’s Relief: Sugar Plains vs Maroon Mountain Strongholds',
  subtitle: '10m Natural Earth Physical Relief • Tap Pins 1–5 to compare coastal plantations with 2,000m guerrilla terrain',
  image: '/images/ks3_fbe/fbe_l3_jamaica_topography_base.svg',
  hotspots: [
    {
      id: 'nanny-town',
      x: pNanny.x,
      y: pNanny.y,
      color: '#15803d',
      label: 'Nanny Town',
      badge: 'Windward Maroon Stronghold',
      date: '1720–1740',
      title: 'Nanny Town: 2,000m Blue Mountain Ravines',
      details:
        'Perched above precipitous rainforest gorges in the eastern Blue Mountains, Queen Nanny’s fighters used leafy camouflage and cow-horn abeng signals to ambush exhausted British redcoat columns.',
      hinge: 'Why did heavy European muskets and woollen uniforms become liabilities on these narrow mountain ledges?',
    },
    {
      id: 'cockpit-country',
      x: pCudjoe.x,
      y: pCudjoe.y,
      color: '#16a34a',
      label: 'Cockpit Country',
      badge: 'Leeward Maroon Treaty',
      date: 'March 1739',
      title: 'Cudjoe’s Town & Accompong (Cockpit Country)',
      details:
        'Honeycombed with deep karst limestone sinkholes and caves, western Cockpit Country sheltered Captain Cudjoe’s Leeward Maroons until Governor Trelawny signed the 1739 peace treaty recognizing 1,500 sovereign acres.',
      hinge: 'Why did British governors sign a sovereignty treaty with Cudjoe in 1739 after decades of failed expeditions?',
    },
    {
      id: 'montego-sugar',
      x: pMontego.x,
      y: pMontego.y,
      color: '#b45309',
      label: 'North Sugar Belt',
      badge: 'Plantation Monoculture',
      date: '1670–1740',
      title: 'Montego Bay & Northern Coastal Cane Estates',
      details:
        'Flat coastal plains were stripped of forest to grow sugar cane under the brutal gang system and boiling houses—yet their proximity to the interior foothills left estates vulnerable to night raids.',
      hinge: 'How did Maroon raids on lowland cane estates threaten investor profits back in London and Bristol?',
    },
    {
      id: 'spanish-town',
      x: pSpanish.x,
      y: pSpanish.y,
      color: '#1e40af',
      label: 'Spanish Town',
      badge: 'Colonial Capital',
      date: 'Seized 1655',
      title: 'Spanish Town (St Jago de la Vega)',
      details:
        'When Oliver Cromwell’s Western Design army seized Spanish Town in 1655, fleeing Spanish colonists freed armed Africans who retreated into the interior mountains—founding Jamaica’s first Maroon communities.',
      hinge: 'How did England’s very conquest of Jamaica in 1655 accidentally create its fiercest military opponents?',
    },
    {
      id: 'port-royal',
      x: pKingston.x,
      y: pKingston.y,
      color: '#dc2626',
      label: 'Kingston Harbour',
      badge: 'Atlantic Slave Port',
      date: '1672–1740',
      title: 'Port Royal & Kingston Slave-Ship Quays',
      details:
        'Because brutal sugar labour and tropical disease caused catastrophic mortality, Jamaican planters relied on Kingston Harbour to import tens of thousands of newly kidnapped West Africans.',
      hinge: 'Why did high plantation death rates make Jamaica both hugely profitable and militarily unstable for Britain?',
    },
  ],
};

// ============================================================================
// 4. LESSON 4 BLOCK 4: CAUSAL STEPPER (Giving Lesson 4 Its Missing Widget!)
// ============================================================================
const l4 = unit.lessons[3];
l4.narrative_blocks[3].concept_widget = {
  type: 'causal_stepper',
  eyebrow: 'Escalation Stepper',
  title: 'The Imperial Escalation Ratchet (1763–1774)',
  default_index: 0,
  steps: [
    {
      tab_label: '1. 1763 Debt & Line',
      date: 'Oct 1763',
      badge: '£133m War Debt',
      color: '#0284c7',
      title: 'Victory Over France Creates Debt and a Frontier Ban',
      prose:
        'Winning the Seven Years’ War doubled Britain’s national debt to £133 million, while King George III’s 1763 Proclamation banned settlers and land speculators from crossing the Appalachian Mountains.',
    },
    {
      tab_label: '2. 1765 Stamp Act',
      date: '1765–1766',
      badge: 'Constitutional Clash',
      color: '#d97706',
      title: 'Unvoted Direct Taxes Spark Coordinated Boycotts',
      prose:
        'When Westminster taxed colonial newspapers, deeds, and playing cards without a single American MP sitting in Parliament, colonists united behind "No taxation without representation" and boycotted British imports.',
    },
    {
      tab_label: '3. 1770–73 Boston',
      date: '1770 & Dec 1773',
      badge: 'Corporate Tea Monopoly',
      color: '#dc2626',
      title: 'Street Bloodshed & 342 East India Company Tea Chests',
      prose:
        'After redcoats shot dead five Bostonians in 1770, Parliament’s 1773 Tea Act granted the struggling East India Company a colonial monopoly; disguised Sons of Liberty dumped £10,000 of tea into Boston Harbour.',
    },
    {
      tab_label: '4. 1774 Coercive Acts',
      date: 'Spring 1774',
      badge: 'Point of No Return',
      color: '#7c2d12',
      title: 'Collective Punishment Unites Twelve Colonies',
      prose:
        'Instead of isolating Massachusetts, blockading Boston’s port and imposing military governance convinced twelve colonies to convene the First Continental Congress and stockpile militia weapons.',
    },
  ],
  caption:
    'Toggle between Interactive Diagram and Archival Photo—or tap Show All—to trace how fiscal disputes turned into armed rebellion.',
};

// ============================================================================
// 5. LESSON 5 STAGE 5: THE 1783 BOOK OF NEGROES HARBOUR LEDGER (PRO 30/55/100)
// ============================================================================
const l5 = unit.lessons[4];
const l5s5Question = 'What does the 1783 Book of Negroes reveal about who escaped and followed?';
const l5s5Prose =
  '<p class="prose-p"><span class="para-ref">[5.5]</span> In September 1783, Britain signed the Treaty of Paris recognizing an independent United States, yet American commander George Washington demanded the return of escaped enslaved people. Refusing to break wartime promises, British commander Sir Guy Carleton ordered clerks at New York Harbour to record three thousand free Black Loyalists inside the <em>Book of Negroes</em>—including carpenter Boston King and Deborah Squash, who had fled Washington’s own Mount Vernon estate.</p>' +
  '<p class="prose-p">Armed with signed freedom certificates, families sailed for rocky, freezing Nova Scotia, where broken land grants later led veteran Thomas Peters and over one thousand settlers to cross the Atlantic in 1792 and found Freetown in Sierra Leone.</p>';

l5.narrative_blocks[4] = {
  ...l5.narrative_blocks[4],
  title: 'The 1783 Book of Negroes and Black Loyalist Exodus (1783–1792)',
  theme_heading: 'The 1783 Book of Negroes and Black Loyalist Exodus (1783–1792)',
  heading: 'The 1783 Book of Negroes and Black Loyalist Exodus (1783–1792)',
  text: l5s5Prose,
  content: l5s5Prose,
  body: l5s5Prose,
  concept_widget: {
    type: 'archival_ledger',
    eyebrow: 'Primary Database Explorer',
    title: 'The 1783 "Book of Negroes" Harbour Roll (New York)',
    archive_source: 'The National Archives, Kew (PRO 30/55/100) • 3,000 Named Evacuees',
    default_index: 0,
    records: [
      {
        tab_label: 'Deborah Squash',
        ref: 'PRO 30/55/100 • Ship Polly (Apr 1783)',
        category: 'Escaped Mount Vernon',
        color: '#047857',
        title: 'Deborah Squash (Age 20) — Escaped General George Washington',
        quote:
          'Deborah Squash, 20, stout wench... Formerly slave to General Washington, came away about 4 years ago. General Birch’s Certificate.',
        fields: [
          { label: 'Former Enslaver', value: 'General George Washington (Mount Vernon, VA)' },
          { label: 'How She Escaped', value: 'Boarded HMS Savage on Potomac River (1781)' },
          { label: 'Evacuation Ship', value: 'Polly → Port Roseway, Nova Scotia' },
          { label: 'Essay Gold', value: 'Exposes the 1776 liberty paradox at its highest level' },
        ],
        significance:
          'While Washington led the War of Independence in the name of liberty, twenty-year-old Deborah Squash had to flee his own Virginia plantation to British lines to become free.',
      },
      {
        tab_label: 'Harry Washington',
        ref: 'PRO 30/55/100 • HMS L’Abondance (July 1783)',
        category: 'Black Pioneers Corporal',
        color: '#0284c7',
        title: 'Harry Washington (Age 43) — From Mount Vernon to Sierra Leone',
        quote:
          'Harry Washington, 43, fine fellow. Formerly the property of General Washington; left him 7 years ago. Wagoner to the Royal Artillery.',
        fields: [
          { label: 'Wartime Service', value: 'Corporal in British Black Pioneers & Artillery' },
          { label: '1783 Destination', value: 'Birchtown, Nova Scotia (HMS L’Abondance)' },
          { label: '1792 Migration', value: 'Sailed with 1,196 settlers to Freetown, Sierra Leone' },
          { label: '1800 Stand', value: 'Led Sierra Leone settlers demanding democratic self-rule' },
        ],
        significance:
          'Harry Washington escaped Mount Vernon in 1776, served seven years with British forces, and later challenged unfair colonial taxes in Sierra Leone.',
      },
      {
        tab_label: 'Boston King',
        ref: 'PRO 30/55/100 • HMS L’Abondance (July 1783)',
        category: 'Memoirist & Preacher',
        color: '#d97706',
        title: 'Boston King (Age 23) — Charleston Carpenter & Eyewitness Author',
        quote:
          'Boston King, 23, stout fellow. Formerly the property of Richard Waring of Charlestown, South Carolina; left him 4 years ago.',
        fields: [
          { label: 'Skilled Trade', value: 'Apprenticed ship & house carpenter' },
          { label: '1783 Crisis', value: 'Terrified American masters in NY would re-kidnap evacuees' },
          { label: 'Nova Scotia', value: 'Built Birchtown chapel during famine winters' },
          { label: 'Published Record', value: 'Wrote 1798 London memoir of Black Loyalist life' },
        ],
        significance:
          'Boston King’s entry and 1798 autobiography prove how fiercely Black Loyalists worked to build schools and churches despite receiving barren, rocky plots in Nova Scotia.',
      },
      {
        tab_label: 'Thomas Peters',
        ref: 'PRO 30/55/100 • Ship Joseph (Oct 1783)',
        category: 'Sierra Leone Founder',
        color: '#7c3aed',
        title: 'Sergeant Thomas Peters (Age 45) — Petitioning London for Justice',
        quote:
          'Thomas Peters, 45, ordinary fellow, Sergeant in the Black Pioneers. Formerly slave to William Campbell of Wilmington, North Carolina; left him in 1776.',
        fields: [
          { label: 'Military Rank', value: 'Sergeant, Black Pioneers (twice wounded in battle)' },
          { label: 'Broken Promise', value: 'Denied farmland for 6 years in Nova Scotia' },
          { label: '1790 Mission', value: 'Crossed Atlantic to petition British Cabinet in London' },
          { label: '1792 Fleet', value: 'Led 15 ships (1,196 people) to establish Freetown' },
        ],
        significance:
          'When colonial officials cheated Black veterans out of promised farms, Sergeant Peters risked arrest to travel to London and win government backing for Freetown.',
      },
      {
        tab_label: 'Tappan Summit',
        ref: 'Carleton–Washington Conference • May 1783',
        category: 'Why the Roll Exists',
        color: '#dc2626',
        title: 'Why Sir Guy Carleton Refused Washington’s Demand at Tappan',
        quote:
          'To deliver them up to their former masters would be a dishonourable violation of the public faith pledged to them by British Proclamations.',
        fields: [
          { label: 'American Demand', value: 'Article 7 of Paris Treaty forbade "carrying away property"' },
          { label: 'British Stance', value: 'People freed by Crown proclamation were no longer property' },
          { label: 'Compromise Ledger', value: 'Every evacuee inspected & recorded at Fraunces Tavern' },
          { label: 'Total Freed', value: '3,000+ men, women & children sailed out of New York' },
        ],
        significance:
          'The Book of Negroes exists because Patriot leaders demanded human beings back as property—inadvertently creating the richest named archive of self-emancipation in the war.',
      },
    ],
    caption:
      'Explore all five 1783 embarkation records—ideal firsthand evidence for your Page 13 Milestone Essay on the 1776 paradox.',
  },
};
delete l5.narrative_blocks[4].image;
delete l5.narrative_blocks[4].image_alt;
delete l5.narrative_blocks[4].caption;

const l5s5Hash = shortHash(l5s5Prose);
l5.workbook_stages[4] = {
  ...l5.workbook_stages[4],
  date: '1783–1792',
  title: 'The 1783 Book of Negroes & Black Loyalist Exodus',
  question: l5s5Question,
  questionHeading: l5s5Question,
  heading: l5s5Question,
  focus_clue: l5s5Question,
  model_sentence:
    'The 1783 Book of Negroes recorded 3,000 escaped captives—including from Washington’s estate—sailing to Nova Scotia before 1,196 founded Freetown.',
  summary:
    'Refusing Washington’s demand, Carleton logged 3,000 Black Loyalists (including Deborah Squash and Boston King) sailing to Nova Scotia and later Sierra Leone.',
  prose_hash: l5s5Hash,
};
l5.causal_domino_spine.stages[4] = {
  ...l5.causal_domino_spine.stages[4],
  date: '1783–1792',
  title: 'The 1783 Book of Negroes & Black Loyalist Exodus',
  actor: 'Deborah Squash, Boston King & Thomas Peters',
  question: l5s5Question,
  trigger:
    'Refusing Washington’s demand to return escaped captives after the 1783 Paris treaty, Sir Guy Carleton recorded 3,000 Black Loyalists in the Book of Negroes.',
  connective:
    'Evacuees like Deborah Squash and Boston King sailed to Nova Scotia, where broken land promises led Thomas Peters and over 1,000 settlers to found Freetown in 1792.',
  prose_hash: l5s5Hash,
};

// ============================================================================
// 6. LESSON 7 STAGE 4: UCL LEGACIES OF BRITISH SLAVE-OWNERSHIP (TNA T71 LEDGER)
// ============================================================================
const l7 = unit.lessons[6];
const l7s4Question = 'What do the 1835–37 claims reveal about who got Britain’s £20m—and who did not?';
const l7s4Prose =
  '<p class="prose-p"><span class="para-ref">[7.4]</span> To buy off fierce opposition in Westminster, Parliament borrowed twenty million pounds—forty percent of Britain’s annual budget—to pay forty-six thousand slaveholders for losing their human property. Between 1835 and 1837, Slave Compensation Commission claims show fortunes went to magnates like MP John Gladstone, paid over one hundred and six thousand pounds, alongside British widows, vicars, and naval families who reinvested in railways, while enslaved people received not a penny.</p>' +
  '<p class="prose-p">Worse still, on 1 August 1834 only children under six gained immediate freedom. Everyone else was bound as unpaid apprentices owing over forty hours weekly to their former masters and flogged on shin-breaking prison treadmills until teenage Jamaican apprentice James Williams exposed the scandal across Britain in 1837.</p>';

l7.narrative_blocks[3] = {
  ...l7.narrative_blocks[3],
  title: 'UCL T71 Records: The £20 Million Payout and Apprenticeship (1833–1837)',
  theme_heading: 'UCL T71 Records: The £20 Million Payout and Apprenticeship (1833–1837)',
  heading: 'UCL T71 Records: The £20 Million Payout and Apprenticeship (1833–1837)',
  text: l7s4Prose,
  content: l7s4Prose,
  body: l7s4Prose,
  concept_widget: {
    type: 'archival_ledger',
    eyebrow: 'Primary Database Explorer',
    title: 'Follow the £20 Million: UCL Slave Compensation Ledger (1835–37)',
    archive_source: 'UCL Legacies of British Slave-Ownership / TNA Series T71 (46,000 Awards)',
    default_index: 0,
    records: [
      {
        tab_label: 'John Gladstone (£106k)',
        ref: 'TNA T71/885 & T71/887 • 9 Claims',
        category: 'Largest Single Recipient',
        color: '#6d28d9',
        title: 'John Gladstone MP — £106,769 for 2,508 People (Guiana & Jamaica)',
        quote:
          'Awarded across nine plantation claims in British Guiana (including Success Estate, Demerara) and Jamaica: £106,769 18s 9d for 2,508 enslaved men, women, and children.',
        fields: [
          { label: 'Westminster Link', value: 'MP & father of 4-time PM William Gladstone' },
          { label: 'Total State Award', value: '£106,769 18s 9d (single biggest individual payout)' },
          { label: 'Enslaved People', value: '2,508 people across Demerara & Jamaica' },
          { label: 'UCL Industrial Legacy', value: 'Liverpool docks & Grand Junction / Scottish railways' },
        ],
        significance:
          'Britain’s largest compensation fortune went to the father of a future Prime Minister—and poured directly into 1830s British steam railway shares.',
      },
      {
        tab_label: 'Earl of Harewood',
        ref: 'TNA T71/877 & T71/899 • 6 Claims',
        category: 'Aristocratic Peerage',
        color: '#b45309',
        title: 'Henry Lascelles, 2nd Earl of Harewood — £26,309 (1,277 People)',
        quote:
          'Awarded across six sugar estates in Barbados and Jamaica to Henry Lascelles, 2nd Earl of Harewood (Yorkshire): £26,309 for 1,277 enslaved people.',
        fields: [
          { label: 'House of Lords', value: 'Yorkshire peer & West India planter dynasty' },
          { label: 'Total State Award', value: '£26,309 across 6 Caribbean estates' },
          { label: 'Enslaved People', value: '1,277 people in Jamaica & Barbados' },
          { label: 'UCL Cultural Legacy', value: 'Harewood House estate & Chippendale interiors' },
        ],
        significance:
          'Explains why Parliament needed £20 million to pass the 1833 Act: aristocratic peers sitting in Westminster were compensating their own landed estates.',
      },
      {
        tab_label: 'Charles Blair (Dorset)',
        ref: 'TNA T71/867 • Jamaica Claim #278',
        category: 'Southern English Gentry',
        color: '#0284c7',
        title: 'Trustees of Charles Blair (Dorset) — £4,442 for 218 People',
        quote:
          'Awarded to trustees of Charles Blair of Blandford, Dorset (great-grandfather of writer George Orwell): £4,442 15s 0d for 218 enslaved people on Retreat Estate, Jamaica.',
        fields: [
          { label: 'Residence', value: 'Blandford, Dorset (Southern England)' },
          { label: 'Total State Award', value: '£4,442 15s 0d' },
          { label: 'Enslaved People', value: '218 people in St Thomas-in-the-Vale, Jamaica' },
          { label: 'UCL Family Legacy', value: 'Trusts supporting generations of British professionals' },
        ],
        significance:
          'Compensation funds quietly flowed into rural southern English family marriage trusts and country parishes far from any slave port.',
      },
      {
        tab_label: 'Nathaniel Wells (Bath)',
        ref: 'TNA T71/879 • St Kitts Claims #404–406',
        category: 'Spa-Town Proprietor',
        color: '#0f766e',
        title: 'Nathaniel Wells of Bath — £1,357 Across Three St Kitts Estates',
        quote:
          'Awarded to Nathaniel Wells Esq. of Piercefield House and Park Street, Bath: £1,357 13s 2d across Vambelle’s and Fahie’s estates, St Christopher.',
        fields: [
          { label: 'Biography', value: 'Born enslaved in St Kitts; inherited Welsh father’s estates' },
          { label: 'British Residence', value: 'Park Street, Bath & Monmouthshire (High Sheriff 1818)' },
          { label: 'Total State Award', value: '£1,357 13s 2d' },
          { label: 'Archive Nuance', value: 'Shows complex class & property ties uncovered by UCL' },
        ],
        significance:
          'Fashionable spa towns like Bath housed dozens of compensated proprietors—including Wells, Britain’s first Black sheriff, who himself held apprentices in St Kitts.',
      },
      {
        tab_label: 'Widows, Vicars & Ports',
        ref: 'UCL LBS Resident Britain Census (~3,000 Claims)',
        category: 'Everyday Middle-Class Britain',
        color: '#d97706',
        title: 'Country Vicars, Widows & Hampshire / Portsmouth Annuitants',
        quote:
          'Over 3,000 compensated claimants lived permanently inside Britain—around 40% of them women (widows and spinsters) alongside Anglican clergy and naval officers claiming £88–£250 on 2 to 8 enslaved people.',
        fields: [
          { label: 'Female Claimants', value: '~40% of resident British awards went to widows/women' },
          { label: 'Typical Small Claim', value: '£88 to £250 (willed as retirement annuities)' },
          { label: 'Towns Mapped', value: 'Portsmouth, Southampton, Bath, Bristol, Exeter, London' },
          { label: 'Where Capital Went', value: 'Great Western Railway, merchant banks & schools' },
        ],
        significance:
          'Shatters the myth that only distant plantation barons owned enslaved people: ordinary middle-class Britons held human beings as pension investments.',
      },
      {
        tab_label: '800,000 Freed (£0)',
        ref: 'Slavery Abolition Act • 3 & 4 Will. IV c. 73',
        category: 'Zero Redress + Apprenticeship',
        color: '#dc2626',
        title: 'The 800,000 Enslaved People — £0.00 + 4 Years Unpaid Labour',
        quote:
          'Financial compensation awarded to the 800,000 enslaved men, women, and children freed across the British Empire: £0 0s 0d. Compulsory unpaid Apprenticeship for all over age six: 40+ hours weekly.',
        fields: [
          { label: 'Freed Citizens', value: '800,000 people across Caribbean, Cape & Mauritius' },
          { label: 'Cash or Land Paid', value: '£0.00 and zero acres of land' },
          { label: 'Second Payment', value: '4–6 years unpaid Apprenticeship + prison treadmills' },
          { label: 'Taxpayer Debt', value: '£20m loan paid off by British taxpayers until 2015' },
        ],
        significance:
          'Enslavers were compensated twice—with £20 million in cash and four years of forced unpaid labour—until James Williams’s 1837 testimony helped bring down Apprenticeship.',
      },
    ],
    caption:
      'Compare elite MPs, everyday British claimants, and the £0 paid to freed people—key evidence for Stage 4 and your Page 17 Myth vs Reality Grid.',
  },
};
delete l7.narrative_blocks[3].image;
delete l7.narrative_blocks[3].image_alt;
delete l7.narrative_blocks[3].caption;

const l7s4Hash = shortHash(l7s4Prose);
l7.workbook_stages[3] = {
  ...l7.workbook_stages[3],
  date: '1833–1837',
  title: 'UCL T71 Claims: £20m Payout & Apprenticeship',
  question: l7s4Question,
  questionHeading: l7s4Question,
  heading: l7s4Question,
  focus_clue: l7s4Question,
  model_sentence:
    'The 1835–37 claims paid £20m to 46,000 owners—from MP John Gladstone (£106,769) to British widows and vicars—while freed people got £0 and unpaid Apprenticeship.',
  summary:
    '46,000 slaveholders from John Gladstone (£106,769) to British widows and vicars shared £20m, while freed people over six got £0 and unpaid Apprenticeship.',
  prose_hash: l7s4Hash,
};
l7.causal_domino_spine.stages[3] = {
  ...l7.causal_domino_spine.stages[3],
  date: '1833–1837',
  actor: 'John Gladstone, British Claimants & James Williams',
  title: 'UCL T71 Claims: £20m Payout & Apprenticeship',
  question: l7s4Question,
  summary:
    'Britain paid £20m across 46,000 claims (from Gladstone’s £106,769 to widows and clergy) while binding freed people over six to unpaid Apprenticeship.',
  consequence:
    'Compensation capital flowed into British railways while teenage Jamaican apprentice James Williams exposed prison-treadmill brutality in 1837.',
  prose_hash: l7s4Hash,
};

// ============================================================================
// 7. CO-ADAPT SPOTLIGHT STAGE ANSWERS (ZERO PARENTHESES, VARIED STEMS)
// ============================================================================
stageAns.lessons.lesson_2[3] = {
  stage: 4,
  passage: [
    {
      hint: 'Mainland presence',
      bullet: 'Returning planters and captains held enslaved Africans inside London, Bristol, Liverpool, and Portsmouth households',
    },
    {
      hint: 'Newspaper notices',
      bullet: 'Over 800 British runaway advertisements offered guineas to recapture teenagers like Hannibal and Pembroke',
    },
    {
      hint: 'Somerset ruling',
      bullet: 'Lord Mansfield ruled in June 1772 that James Somerset could not be forced back onto a slave ship in England',
    },
  ],
  context: [
    {
      hint: 'Urban refuge',
      bullet: 'London dockyards and free Black communities helped freedom-seekers blend into working-class streets',
    },
    {
      hint: 'Legal limits',
      bullet: 'The 1772 verdict stopped forced deportation from England while leaving colonial plantation slavery untouched',
    },
  ],
  stems: [
    {
      badge: 'BRITISH SOIL',
      stem: 'Over eight hundred newspaper notices prove enslaved people were held inside British cities including ____________ and actively ____________.',
    },
    {
      badge: 'FREEDOM SEEKERS',
      stem: 'Advertisements offering guinea rewards for young people such as ____________ show captives resisted bondage on ____________.',
    },
    {
      badge: '1772 RULING',
      stem: 'In June 1772, Chief Justice ____________ ruled that ____________ could not be forcibly dragged from England onto a slave ship.',
    },
  ],
  watch_out:
    'Lord Mansfield’s 1772 Somerset ruling did not abolish slavery across the British Empire—it only barred masters from forcibly shipping a person out of England.',
  prose_hash: l2s4Hash,
  prose_fp: l2s4Hash.slice(0, 8),
  question_hash: shortHash(l2s4Question),
};

stageAns.lessons.lesson_2[4] = {
  stage: 5,
  passage: [
    {
      hint: 'Mass drowning',
      bullet: 'Captain Luke Collingwood threw 133 chained captives off the Zong in 1781 to claim £30 cargo insurance per person',
    },
    {
      hint: 'Equiano and Sharp',
      bullet: 'Survivor Olaudah Equiano alerted Granville Sharp when Liverpool’s Gregson syndicate sued insurers in 1783',
    },
    {
      hint: 'Chattel courtroom',
      bullet: 'Solicitor-General John Lee compared drowned Africans to horses and English courts brought zero murder charges',
    },
  ],
  context: [
    {
      hint: 'Marine law',
      bullet: 'Insurers paid nothing for natural deaths at sea → created a perverse financial incentive under chattel law',
    },
    {
      hint: 'Moral awakening',
      bullet: 'Public revulsion at the 1783 courtroom transcript helped spark Britain’s organized abolitionist movement',
    },
  ],
  stems: [
    {
      badge: 'INSURANCE MOTIVE',
      stem: 'Near Jamaica in 1781, Captain ____________ ordered ____________ drowned so the shipowners could claim thirty pounds per person.',
    },
    {
      badge: 'SOUNDING ALARM',
      stem: 'Horrified by the 1783 lawsuit, ____________ alerted campaigner ____________ to demand murder prosecutions.',
    },
    {
      badge: 'CHATTEL VERDICT',
      stem: 'The 1783 appeal revealed that English commercial law treated enslaved Africans as ____________ rather than ____________.',
    },
  ],
  watch_out:
    'The 1783 Zong hearing in Westminster was a civil marine insurance dispute over lost cargo—not a single crewman or shipowner was ever tried for murder.',
  prose_hash: l2s5Hash,
  prose_fp: l2s5Hash.slice(0, 8),
  question_hash: shortHash(l2s5Question),
};

stageAns.lessons.lesson_5[4] = {
  stage: 5,
  passage: [
    {
      hint: 'Refusing return',
      bullet: 'Commander Sir Guy Carleton refused George Washington’s demand to hand back escaped captives after the 1783 Paris treaty',
    },
    {
      hint: 'Named evacuees',
      bullet: 'Clerks recorded 3,000 free Black Loyalists in the Book of Negroes, including Boston King and Deborah Squash from Mount Vernon',
    },
    {
      hint: 'Nova Scotia to Africa',
      bullet: 'Broken land promises in freezing Nova Scotia led veteran Thomas Peters and over 1,000 settlers to found Freetown in 1792',
    },
  ],
  context: [
    {
      hint: 'Freedom certificates',
      bullet: 'Signed British passes protected evacuees embarking at New York Harbour from re-enslavement',
    },
    {
      hint: 'Liberty paradox',
      bullet: 'Enslaved people fleeing Washington’s own Virginia estate highlighted the contradiction at the heart of 1776',
    },
  ],
  stems: [
    {
      badge: 'HARBOUR LEDGER',
      stem: 'At New York Harbour in 1783, British clerks recorded ____________ inside the ____________ rather than returning them to American enslavers.',
    },
    {
      badge: 'NAMED LIVES',
      stem: 'Entries for carpenter ____________ and ____________ from Mount Vernon prove enslaved people risked war lines to win freedom.',
    },
    {
      badge: 'SIERRA LEONE',
      stem: 'After facing barren land in ____________, veteran ____________ led over one thousand settlers to establish Freetown in 1792.',
    },
  ],
  watch_out:
    'Evacuation to Nova Scotia secured legal freedom, yet Black Loyalists were denied fair farmland and endured harsh discrimination—prompting the 1792 voyage to Sierra Leone.',
  prose_hash: l5s5Hash,
  prose_fp: l5s5Hash.slice(0, 8),
  question_hash: shortHash(l5s5Question),
};

stageAns.lessons.lesson_7[3] = {
  stage: 4,
  passage: [
    {
      hint: 'Elite and local payouts',
      bullet: 'Britain borrowed £20 million for 46,000 slaveholders, from MP John Gladstone’s £106,769 to British widows, vicars, and naval families',
    },
    {
      hint: 'Zero for the enslaved',
      bullet: 'Freed Caribbean families received zero pounds while compensation capital flowed into British railways and banks',
    },
    {
      hint: 'Unpaid Apprenticeship',
      bullet: 'Everyone over age six owed over forty unpaid hours weekly and faced prison treadmills exposed by James Williams in 1837',
    },
  ],
  context: [
    {
      hint: 'Buying off Parliament',
      bullet: 'Generous state payouts persuaded West India peers and MPs in Westminster to pass the 1833 Abolition Act',
    },
    {
      hint: 'Industrial legacy',
      bullet: 'UCL’s compensation database traces slaveholder awards directly into Victorian steam railways and merchant finance',
    },
  ],
  stems: [
    {
      badge: 'FOLLOW THE MONEY',
      stem: 'Compensation records show twenty million pounds went to ____________, led by ____________ with over £106,000 alongside widows and clergy.',
    },
    {
      badge: 'STARK INJUSTICE',
      stem: 'While British claimants reinvested payouts into ____________, enslaved people received ____________ for generations of forced labour.',
    },
    {
      badge: 'FORCED APPRENTICESHIP',
      stem: 'From August 1834, freed people over six still worked ____________ under harsh treadmills exposed by ____________ in 1837.',
    },
  ],
  watch_out:
    'Slave-ownership was not restricted to Caribbean residents—thousands of ordinary British widows, clergymen, and investors living in Britain collected state compensation.',
  prose_hash: l7s4Hash,
  prose_fp: l7s4Hash.slice(0, 8),
  question_hash: shortHash(l7s4Question),
};

// ============================================================================
// 8. REGISTER ALL 8 NEW D3-GEO SVGs IN MASTER RIGHTS DATABASE
// ============================================================================
const svgAssets = [
  ['/images/ks3_fbe/atlas/fbe_atlas_era_1_bengal.svg', 'Era 1 Historical Atlas: East India Company, Mughal India & The Diwani of Bengal (1600–1765)'],
  ['/images/ks3_fbe/atlas/fbe_atlas_era_2_triangular_trade.svg', 'Era 2 Historical Atlas: Atlantic Triangular Trade, Middle Passage & 1781 Zong'],
  ['/images/ks3_fbe/atlas/fbe_atlas_era_3_jamaica_maroons.svg', 'Era 3 Historical Atlas: Jamaica Physical Relief, Sugar Plains & Maroon Strongholds (1655–1740)'],
  ['/images/ks3_fbe/atlas/fbe_atlas_era_4_thirteen_colonies.svg', 'Era 4 Historical Atlas: 1763 Royal Proclamation Line & Thirteen Colonies (1763–1773)'],
  ['/images/ks3_fbe/atlas/fbe_atlas_era_5_revolution_loyalists.svg', 'Era 5 Historical Atlas: American War of Independence & 1783 Book of Negroes Diaspora'],
  ['/images/ks3_fbe/atlas/fbe_atlas_era_6_haiti_1807.svg', 'Era 6 Historical Atlas: Haitian Revolution & 1807 Slave Trade Abolition Act'],
  ['/images/ks3_fbe/atlas/fbe_atlas_era_7_emancipation_1838.svg', 'Era 7 Historical Atlas: West Africa Squadron, Baptist War, £20m T71 Payout & 1838 Freedom'],
  ['/images/ks3_fbe/fbe_l3_jamaica_topography_base.svg', 'Jamaica 10m Physical Hypsometric Relief Base Map (Cockpit Country & Blue Mountains)'],
];

for (const [assetUrl, title] of svgAssets) {
  rightsDb[assetUrl] = {
    title,
    creator: 'The History Revision Hub Cartographic Studio (d3-geo / Natural Earth 10m & 50m Public Domain GIS)',
    date: '2026',
    repository: 'The History Revision Hub Original Vector Cartography & Natural Earth Data',
    accession_id: 'NE-10M-50M-PD / HRH-FBE-ATLAS',
    url: 'https://www.naturalearthdata.com/about/terms-of-use/',
    rights_tier: 'Public Domain / Original Hub IP',
    license: 'CC0 1.0 / Original Commercial Vector Work',
    commercial_use_permitted: true,
    units: ['first_british_empire'],
  };
}

// Sync Visual Story Sheets so 0 co-adaptation warnings remain
if (l2.visual_story_sheet && Array.isArray(l2.visual_story_sheet.cards)) {
  l2.visual_story_sheet.bridges = [
    '3-Leg Trade',
    'Coastal Forts',
    'Ship Terror',
    'British Runaways',
    '1783 Zong Trial',
  ];
  l2.visual_story_sheet.cards[3] = {
    ...l2.visual_story_sheet.cards[3],
    heading: 'Runaway Notices in Britain',
    date: '1700–1772',
    stat: '800+ British Runaway Notices & 1772 Somerset Ruling',
    html: 'Planters held captives inside <strong>London, Liverpool, Bristol, and Portsmouth</strong>. Over <strong>800 runaway notices</strong> prove flight on British soil before the <strong>1772 Somerset</strong> verdict.',
    spoken:
      'Slavery and resistance also happened inside mainland Britain itself. <short pause> Planters held captives inside London, Liverpool, Bristol, and Portsmouth. Over 800 runaway notices prove flight on British soil before the 1772 Somerset verdict.',
    connective: 'Slavery and resistance also happened inside mainland Britain itself.',
    paired_prose_hash: l2s4Hash,
    prose_hash: l2s4Hash,
  };
  l2.visual_story_sheet.cards[4] = {
    ...l2.visual_story_sheet.cards[4],
    heading: 'The Zong & 1783 Trial',
    date: '1781–1783',
    stat: '133 Drowned for £30 Insurance; Zero Murder Charges',
    html: 'Captain Collingwood drowned <strong>133 captives</strong> off the <strong>Zong</strong> for insurance. Alerted by <strong>Equiano</strong>, <strong>Granville Sharp</strong> exposed a court that treated murder as cargo.',
    spoken:
      'At sea, English law still treated human lives as insured cargo. <short pause> Captain Collingwood drowned 133 captives off the Zong for insurance. Alerted by Equiano, Granville Sharp exposed a court that treated murder as cargo.',
    connective: 'At sea, English law still treated human lives as insured cargo.',
    paired_prose_hash: l2s5Hash,
    prose_hash: l2s5Hash,
  };
}
if (l5.visual_story_sheet && Array.isArray(l5.visual_story_sheet.cards) && l5.visual_story_sheet.cards[4]) {
  l5.visual_story_sheet.cards[4] = {
    ...l5.visual_story_sheet.cards[4],
    heading: '1783 Book of Negroes',
    date: '1783–1792',
    stat: '3,000 Named Evacuees → Nova Scotia & Sierra Leone',
    html: 'Refusing Washington’s demand, <strong>Carleton</strong> logged <strong>3,000 Black Loyalists</strong>—including <strong>Deborah Squash</strong> and <strong>Boston King</strong>—sailing to Nova Scotia and <strong>Freetown</strong>.',
    paired_prose_hash: l5s5Hash,
    prose_hash: l5s5Hash,
  };
}
if (l7.visual_story_sheet && Array.isArray(l7.visual_story_sheet.cards) && l7.visual_story_sheet.cards[3]) {
  l7.visual_story_sheet.cards[3] = {
    ...l7.visual_story_sheet.cards[3],
    heading: 'UCL T71 £20m Claims & Treadmills',
    stat: 'Gladstone £106,769 + Widows/Vicars; Freed People £0',
    html: 'Britain paid <strong>£20m</strong> across 46,000 claims—from <strong>John Gladstone</strong> to widows and vicars—while binding freed people over six to unpaid <strong>Apprenticeship</strong>.',
    paired_prose_hash: l7s4Hash,
    prose_hash: l7s4Hash,
  };
}

// Clean legacy movie/TV trailers and dead placeholder objects from lesson.video
for (const lesson of unit.lessons) {
  if (Array.isArray(lesson.video)) {
    lesson.video = lesson.video.filter(
      (v) => v && !/\b(trailer|teaser)\b/i.test(String(v.title || '')),
    );
  } else if (lesson.video && typeof lesson.video === 'object') {
    delete lesson.video;
  }
}

// Align Lesson 2 Quiz Q13–Q20 with Stage 4 (British Runaways & 1772 Somerset) and Stage 5 (1781–83 Zong Trial)
if (Array.isArray(l2.quiz) && l2.quiz.length >= 20) {
  l2.quiz.splice(
    12,
    8,
    {
      stage: 4,
      question: 'Over how many eighteenth-century British newspaper advertisements record enslaved people escaping inside Britain?',
      q: 'Over how many eighteenth-century British newspaper advertisements record enslaved people escaping inside Britain?',
      options: ['Over twenty', 'Over fifty', 'Over eight hundred', 'Over ten thousand'],
      answer: 'Over eight hundred',
      a: 'Over eight hundred',
      explanation: 'University of Glasgow historians catalogued over eight hundred runaway advertisements across British newspapers between 1700 and 1780.',
    },
    {
      stage: 4,
      question: 'Into which British port cities and townhouses did returning planters and sea captains bring enslaved Africans?',
      q: 'Into which British port cities and townhouses did returning planters and sea captains bring enslaved Africans?',
      options: [
        'London, Bristol, Liverpool, and Portsmouth',
        'York, Durham, Norwich, and Carlisle',
        'Inverness, Aberdeen, Perth, and Stirling',
        'Dover, Canterbury, Ely, and Wells',
      ],
      answer: 'London, Bristol, Liverpool, and Portsmouth',
      a: 'London, Bristol, Liverpool, and Portsmouth',
      explanation: 'Returning planters, captains, and merchants held enslaved Africans inside dockyards and townhouses in London, Bristol, Liverpool, and Portsmouth.',
    },
    {
      stage: 4,
      question: 'Which two young people fled ships and masters in eighteenth-century London and Liverpool runaway notices?',
      q: 'Which two young people fled ships and masters in eighteenth-century London and Liverpool runaway notices?',
      options: [
        'Hannibal and Pembroke',
        'Mir Jafar and Robert Clive',
        'Samuel Adams and Paul Revere',
        'Thomas Gage and John Burgoyne',
      ],
      answer: 'Hannibal and Pembroke',
      a: 'Hannibal and Pembroke',
      explanation: 'British newspaper notices offered guinea rewards for escaped youths such as Hannibal in London and Pembroke in Liverpool.',
    },
    {
      stage: 4,
      question: 'Whose June 1772 court case stopped masters in England from forcibly dragging an escaped person onto a slave ship?',
      q: 'Whose June 1772 court case stopped masters in England from forcibly dragging an escaped person onto a slave ship?',
      options: ['James Somerset', 'Luke Collingwood', 'Charles Cornwallis', 'John Lee'],
      answer: 'James Somerset',
      a: 'James Somerset',
      explanation: 'In June 1772, Chief Justice Lord Mansfield ruled in the James Somerset case that masters in England could not force an escaped person back onto a slave ship.',
    },
    {
      stage: 5,
      question: 'Who was the captain of the slave ship Zong who ordered chained captives thrown overboard in November 1781?',
      q: 'Who was the captain of the slave ship Zong who ordered chained captives thrown overboard in November 1781?',
      options: ['Captain Luke Collingwood', 'James Lancaster', 'Guy Carleton', 'Sir Thomas Roe'],
      answer: 'Captain Luke Collingwood',
      a: 'Captain Luke Collingwood',
      explanation: 'In November 1781, Captain Luke Collingwood ordered 133 chained captives thrown overboard off the Zong to claim insurance.',
    },
    {
      stage: 5,
      question: 'Which survivor and campaigner exposed the March 1783 Zong insurance appeal in Westminster?',
      q: 'Which survivor and campaigner exposed the March 1783 Zong insurance appeal in Westminster?',
      options: [
        'Olaudah Equiano and Granville Sharp',
        'Robert Clive and Mir Jafar',
        'Edward Trelawny and George III',
        'John Lee and Luke Collingwood',
      ],
      answer: 'Olaudah Equiano and Granville Sharp',
      a: 'Olaudah Equiano and Granville Sharp',
      explanation: 'Horrified survivor Olaudah Equiano alerted campaigner Granville Sharp when the Gregson syndicate sued insurers in March 1783.',
    },
    {
      stage: 5,
      question: 'Which senior judge presided over the March 1783 Zong insurance appeal in Westminster’s Court of King’s Bench?',
      q: 'Which senior judge presided over the March 1783 Zong insurance appeal in Westminster’s Court of King’s Bench?',
      options: ['Charles Cornwallis', 'Edward Trelawny', 'Lord Mansfield', 'Sir Thomas Roe'],
      answer: 'Lord Mansfield',
      a: 'Lord Mansfield',
      explanation: 'Lord Mansfield presided over the 1783 King’s Bench appeal, ordering a commercial retrial while zero murder prosecutions were brought.',
    },
    {
      stage: 5,
      question: 'Which Crown lawyer declared in 1783 that drowning captives off the Zong was legally identical to throwing horses overboard?',
      q: 'Which Crown lawyer declared in 1783 that drowning captives off the Zong was legally identical to throwing horses overboard?',
      options: [
        'Granville Sharp',
        'Olaudah Equiano',
        'James Somerset',
        'Solicitor-General John Lee',
      ],
      answer: 'Solicitor-General John Lee',
      a: 'Solicitor-General John Lee',
      explanation: 'Solicitor-General John Lee argued in court that under English chattel law the drowning of 133 people was identical to throwing horses overboard.',
    },
  );
}

const pubUnitPath = path.join(ROOT, 'public', 'data', 'first_british_empire.json');
const dataJsPath = path.join(ROOT, 'units', 'first_british_empire', 'data.js');
const pubDataJsPath = path.join(ROOT, 'public', 'units', 'first_british_empire', 'data.js');

const jsonStr = JSON.stringify(unit, null, 2) + '\n';
fs.writeFileSync(unitPath, jsonStr, 'utf8');
fs.writeFileSync(pubUnitPath, jsonStr, 'utf8');

const jsContent =
  `const first_british_empire_data = ${JSON.stringify(unit, null, 2)};\n` +
  `if (typeof window !== "undefined") {\n` +
  `  window.FIRST_BRITISH_EMPIRE_DATA = first_british_empire_data;\n` +
  `}\n` +
  `export default first_british_empire_data;\n` +
  `export { first_british_empire_data };\n`;

fs.writeFileSync(dataJsPath, jsContent, 'utf8');
fs.writeFileSync(pubDataJsPath, jsContent, 'utf8');
fs.writeFileSync(stageAnsPath, JSON.stringify(stageAns, null, 2) + '\n', 'utf8');
fs.writeFileSync(rightsPath, JSON.stringify(rightsDb, null, 2) + '\n', 'utf8');

console.log('✅ Upgraded all 4 unit data files, stage_answers, and master_rights_database.json!');
