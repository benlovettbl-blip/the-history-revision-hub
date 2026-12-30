import fs from 'fs';
import path from 'path';
import { expandBritishDatesForSpeech } from './spoken_date_normalizer.mjs';

const FILE = path.join(process.cwd(), 'data/quick_story_cinema/aqa_america_opportunity.json');
const d = JSON.parse(fs.readFileSync(FILE, 'utf8'));

function countSyllables(word) {
  const w = word.toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return 0;
  if (w.length <= 3) return 1;
  let s = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
  const m = s.match(/[aeiouy]{1,2}/g);
  return m ? m.length : 1;
}

function measureReadability(text) {
  const clean = text.replace(/<short pause>/g, ' ').replace(/\s+/g, ' ').trim();
  const sents = clean.split(/[.!?]+/).map(s => s.trim()).filter(Boolean);
  const words = clean.split(/\s+/).filter(Boolean);
  const syl = words.reduce((a, w) => a + countSyllables(w), 0);
  const avgWps = words.length / Math.max(1, sents.length);
  const avgSyl = syl / Math.max(1, words.length);
  const fk = 0.39 * avgWps + 11.8 * avgSyl - 15.59;
  const maxSentWords = Math.max(0, ...sents.map(s => s.split(/\s+/).filter(Boolean).length));
  return { words: words.length, sents: sents.length, avgWps, maxSentWords, readingAge: fk + 5.0 };
}

function applyAmericaPhonetics(raw) {
  let out = raw;
  out = expandBritishDatesForSpeech(out);
  const rules = [
    [/\b120,000\b/g, 'one hundred and twenty thousand'],
    [/\b200,000\b/g, 'two hundred thousand'],
    [/\b381-day\b/g, 'three hundred and eighty-one-day'],
    [/\b400,000\b/g, 'four hundred thousand'],
    [/\b600,000\b/g, 'six hundred thousand'],
    [/\b250,000\b/g, 'two hundred and fifty thousand'],
    [/\b350,000\b/g, 'three hundred and fifty thousand'],
    [/\b150,000\b/g, 'one hundred and fifty thousand'],
    [/\b30,000\b/g, 'thirty thousand'],
    [/\b20,000\b/g, 'twenty thousand'],
    [/\b18,000\b/g, 'eighteen thousand'],
    [/\b5,000\b/g, 'five thousand'],
    [/\b3,000\b/g, 'three thousand'],
    [/\b1920s\b/g, 'nineteen-twenties'],
    [/\b1930s\b/g, 'nineteen-thirties'],
    [/\b1940s\b/g, 'nineteen-forties'],
    [/\b1950s\b/g, 'nineteen-fifties'],
    [/\b1960s\b/g, 'nineteen-sixties'],
    [/\b1954–65\b/g, 'nineteen fifty-four to sixty-five'],
    [/\b1965–70\b/g, 'nineteen sixty-five to seventy'],
    [/\b1960–73\b/g, 'nineteen sixty to seventy-three'],
    [/\b1933–38\b/g, 'nineteen thirty-three to thirty-eight'],
    [/\b1930–45\b/g, 'nineteen thirty to forty-five'],
    [/\b1920–73\b/g, 'nineteen twenty to seventy-three'],
    [/\$295\b/g, 'two hundred and ninety-five dollars'],
    [/\$60 million\b/g, 'sixty million dollars'],
    [/\$30 billion\b/g, 'thirty billion dollars'],
    [/\$7 billion\b/g, 'seven billion dollars'],
    [/\$30\b/g, 'thirty dollars'],
    [/\$1\.10\b/g, 'one dollar ten'],
    [/\b1\.2%/g, 'one point two percent'],
    [/\b(\d+(?:\.\d+)?)%/g, '$1 percent'],
    [/\bExecutive Order 9066\b/g, 'Executive Order ninety sixty-six'],
    [/\b9066\b/g, 'ninety sixty-six'],
    [/\bU\.?S\.?\b/g, 'U S'],
    [/\bFDR\b/g, 'F D R'],
    [/\bJFK\b/g, 'J F K'],
    [/\bLBJ\b/g, 'L B J'],
    [/\bNAACP\b/g, 'N double-A C P'],
    [/\bKKK\b/g, 'K K K'],
    [/\bW\.?E\.?B\.?\s+Du\s+Bois\b/g, 'W E B Doo-bwah'],
    [/\bA\.\s+Philip\s+Randolph\b/g, 'A Philip Randolph'],
    [/\bD\.?C\.?\b/g, 'D C'],
    [/\bMartin Luther King Jr\.?/g, 'Martin Luther King Junior'],
    [/\bJr\.?\b/g, 'Junior'],
    [/\bv\.(?=\s|$)/gi, 'versus'],
    [/\bHUAC\b/g, 'H U A C'],
    [/\bCCC\b/g, 'C C C'],
    [/\bNRA\b/g, 'N R A'],
    [/\bAAA\b/g, 'A A A'],
    [/\bTVA\b/g, 'T V A'],
    [/\bWPA\b/g, 'W P A'],
    [/\bNYA\b/g, 'N Y A'],
    [/\bFDIC\b/g, 'F D I C'],
    [/\bSEC\b/g, 'S E C'],
    [/\bUAW\b/g, 'U A W'],
    [/\bFEPC\b/g, 'F E P C'],
    [/\bGI Bill\b/g, 'G I Bill'],
    [/\bNBC\b/g, 'N B C'],
    [/\bSNCC\b/g, 'Snick'],
    [/\bCORE\b/g, 'Core'],
    [/\bFBI\b/g, 'F B I'],
    [/\bCOINTELPRO\b/g, 'Co-in-tel-pro'],
    [/\bNOW\b/g, 'N O W'],
    [/\bERA\b/g, 'E R A'],
    [/\bTVs\b/g, 'T V sets'],
    [/\bTV\b/g, 'T V'],
    [/\bModel Ts\b/g, 'Model Tees'],
    [/\bSt\.?\s+Valentine's\b/g, "Saint Valentine's"],
    [/\bTitle VII\b/g, 'Title Seven'],
    [/\bTitle IX\b/g, 'Title Nine'],
    [/\bBrown II\b/g, 'Brown Two'],
    [/\blaissez-faire\b/gi, 'lay-say-fair'],
    [/\bde facto\b/gi, 'day fak-toe'],
    [/\bNipomo\b/g, 'Nee-poh-mo'],
    [/\bLevittown\b/g, 'Lev-it-town'],
    [/\bBethune\b/g, 'Beh-thoon'],
    [/\bSacco\b/g, 'Sah-ko'],
    [/\bVanzetti\b/g, 'Van-zet-ee'],
    [/\bNicola\b/g, 'Nee-ko-lah'],
    [/\bBartolomeo\b/g, 'Bar-to-lo-may-o'],
    [/\bSchlafly\b/g, 'Shlaf-lee'],
    [/\bFriedan\b/g, 'Free-dan'],
  ];
  for (const [rx, rep] of rules) out = out.replace(rx, rep);
  return out.replace(/\s+/g, ' ').trim();
}

const CAST_A_FEMALE = {
  voiceKey: 'rev_female_modern_gb',
  speaker: 'Presenter A',
  style: 'lively, warm, crisp early-30s modern British history podcaster speaking at an engaging revision pace (150–160 WPM) with sharp diction and natural energy',
};
const CAST_A_MALE = {
  voiceKey: 'rev_male_northern_gb',
  speaker: 'Presenter B',
  style: 'warm, grounded, lively early-30s Northern English history podcaster speaking crisply at an engaging revision pace (150–160 WPM) with natural warmth',
};
const CAST_B_FEMALE = {
  voiceKey: 'rev_female_scottish_gb',
  speaker: 'Presenter A',
  style: 'warm, trustworthy, crisp early-30s educated Scottish history podcaster speaking at a lively revision pace (150–160 WPM) with clean diction',
};
const CAST_B_MALE = {
  voiceKey: 'rev_male_modern_gb',
  speaker: 'Presenter B',
  style: 'relatable, sharp, energetic early-30s modern British history podcaster speaking crisply at a lively revision pace (150–160 WPM)',
};

const BEAT_FIXES = {
  aqa_america_opportunity_l02: {
    b1: { originY: 74 },
  },
  aqa_america_opportunity_l06: {
    b2: { dropMid: true },
  },
  aqa_america_opportunity_l07: {
    b6: {
      caption: 'Dorothea Lange photograph of an Okie mother and infant resting beside a heavily laden truck on a California highway.',
    },
  },
  aqa_america_opportunity_l10: {
    b1: { originX: 44, originY: 73 },
    b2: {
      caption: 'May 1955 Supreme Court Brown II decree ordering school desegregation to proceed with all deliberate speed.',
    },
  },
};

const B7_IMAGE_FIXES = {
  aqa_america_opportunity_l01: {
    image: '/images/aqa_america_opportunity/l01_cameo_model_t_advert.jpg',
    caption: '1920 Ford Model T advert showing a car engine powering portable cinema, symbolising mass-market consumer technology.',
    sourceTag: 'Model T Advert · June 1920',
    sourceMeta: 'Moving Picture Age · Public Domain',
    originX: 50,
    originY: 48,
  },
  aqa_america_opportunity_l02: {
    image: '/images/aqa_america_opportunity/l02_ex_jazz_broadcast_1924.jpg',
    caption: 'April 1924 South Bend Tribune article listing King Oliver’s jazz band radio broadcast featuring Louis and Lil Hardin Armstrong.',
    sourceTag: 'WGAZ Jazz Radio · April 1924',
    sourceMeta: 'Library of Congress · Public Domain',
    originX: 50,
    originY: 46,
  },
  aqa_america_opportunity_l03: {
    image: '/images/aqa_america_opportunity/l03_cameo_moonshine_still_seized.jpg',
    caption: '1921 US Treasury photograph showing an Internal Revenue officer examining a seized copper moonshine still.',
    sourceTag: 'Confiscated Still · 1921',
    sourceMeta: 'Library of Congress · Public Domain',
    originX: 50,
    originY: 50,
  },
  aqa_america_opportunity_l04: {
    image: '/images/aqa_america_opportunity/l04_ex_palmer_raids_or_deportation.jpg',
    caption: 'US Army Transport Buford, nicknamed the Soviet Ark, used to deport foreign-born radicals in December 1919.',
    sourceTag: 'Red Scare Deportation · 1919',
    sourceMeta: 'Library of Congress · Public Domain',
    originX: 50,
    originY: 50,
  },
  aqa_america_opportunity_l05: {
    image: '/images/aqa_america_opportunity/l05_ex_dust_bowl_farm_abandoned.jpg',
    caption: 'April 1936 FSA photograph of a farmer’s young child standing in drifted Dust Bowl soil in Cimarron County, Oklahoma.',
    sourceTag: 'Dust Bowl Oklahoma · 1936',
    sourceMeta: 'Library of Congress FSA · Public Domain',
    originX: 50,
    originY: 50,
  },
  aqa_america_opportunity_l06: {
    image: '/images/aqa_america_opportunity/l06_cameo_nra_blue_eagle.jpg',
    caption: 'National Recovery Administration Blue Eagle emblem displaying the slogan We Do Our Part for fair wages and hours.',
    sourceTag: 'NRA Blue Eagle · 1933',
    sourceMeta: 'Public Domain Archive',
    originX: 50,
    originY: 50,
  },
  aqa_america_opportunity_l07: {
    image: '/images/aqa_america_opportunity/l05_cameo_jobless_apple_seller.jpg',
    caption: '1930s Dorothea Lange FSA photograph of unemployed men waiting outside an employment office despite ongoing New Deal schemes.',
    sourceTag: 'FSA Jobless Men · 1935',
    sourceMeta: 'Library of Congress · Public Domain',
    originX: 50,
    originY: 46,
  },
  aqa_america_opportunity_l08: {
    image: '/images/usa/kt1/usa_l01_tuskegee_airmen_briefing_nara_535766.jpg',
    caption: 'March 1945 NARA photograph of Tuskegee Airmen P-51 fighter pilots attending a combat mission briefing in Italy.',
    sourceTag: 'Tuskegee Briefing · March 1945',
    sourceMeta: 'US National Archives · NAID 535766',
    originX: 50,
    originY: 46,
  },
  aqa_america_opportunity_l09: {
    image: '/images/aqa_cold_war/l07_s1_upshot_knothole_1953.jpg',
    caption: '18 April 1953 Nevada nuclear test blast during Operation Upshot-Knothole, framing Cold War fear behind HUAC and McCarthyism.',
    sourceTag: 'Atomic Fear · April 1953',
    sourceMeta: 'US Dept. of Energy · Public Domain',
    originX: 50,
    originY: 48,
  },
  aqa_america_opportunity_l10: {
    image: '/images/usa/kt2/usa_l2_1_s0_durham_woolworth_sitin_1960.jpg',
    caption: '10 February 1960 photograph of Black students staging a peaceful sit-in at Woolworth’s lunch counter in Durham, North Carolina.',
    sourceTag: 'Durham Sit-In · Feb 1960',
    sourceMeta: 'State Archives of North Carolina · PD',
    originX: 50,
    originY: 50,
  },
  aqa_america_opportunity_l11: {
    image: '/images/usa/kt2/usa_l2_3_black_panther_convention_1970_pd.jpg',
    caption: 'June 1970 Black Panther Party poster advertising the Revolutionary People’s Constitutional Convention in Washington, D.C.',
    sourceTag: 'Black Panther Poster · 1970',
    sourceMeta: 'Public Domain Archival Collection',
    originX: 50,
    originY: 48,
  },
  aqa_america_opportunity_l12: {
    image: '/images/aqa_america_opportunity/l12_b2_head_start_classroom.jpg',
    caption: '30 June 1965 White House ceremony celebrating National Head Start Day with Lady Bird Johnson, Sargent Shriver, and children.',
    sourceTag: 'National Head Start · June 1965',
    sourceMeta: 'LBJ Library / NARA · Public Domain',
    originX: 50,
    originY: 48,
  },
};

const BEATS_BY_LESSON = {
  aqa_america_opportunity_l01: {
    b0: 'In a 1920s Michigan plant, America’s consumer boom clashed sharply with deep hardship on farms and in old coalfields.',
    b1: 'Inside Highland Park, workers bolted flywheels onto moving belts. <short pause> Standardised parts cut Model T build time from twelve hours to 93 minutes. The sticker price fell to $295.',
    b2: 'Mail-order catalogues sold fridges, vacuums, and radios through easy credit. <short pause> Fordney-McCumber tariffs, Andrew Mellon’s tax cuts, and laissez-faire rules helped big firms surge.',
    b3: 'Millions bought company shares on the margin with just 10% cash down. <short pause> Yet once richer homes owned cars and radios, US demand slowed down.',
    b4: 'Old trades missed the good times completely. <short pause> Coal pits shut as oil and power spread. Southern cotton mills cut wages to fight cheap rayon.',
    b5: 'Farm recovery died fast after 1918. <short pause> Europe rebuilt its farms and blocked US wheat. Tractors raised surpluses, so prices fell and 600,000 farmers lost their land.',
    b6: 'Over twenty million Model Ts fuelled booms in steel, glass, rubber, and paved roads. <short pause> Yet over half of US homes earned too little for comfort.',
    b7: 'Put Detroit car plants next to West Virginia coalfields and poor midwestern farms. <short pause> Twenties boom wealth never spread evenly across trades or regions.',
    b8: 'Mass production and laissez-faire made huge fortunes at the top. Yet farmers, miners, and Black sharecroppers stayed shut out of the boom.',
    b9: 'By 1929, factories leaned on buyers borrowing against next month’s pay. When foreign trade cooled and Wall Street cracked, the boom stood ready to crash.',
  },
  aqa_america_opportunity_l02: {
    b0: 'Across the 1920s, jazz clubs, talkies, sport, and new women’s styles clashed with older small-town American morals.',
    b1: 'Outside city dance halls, tickets cost 40 cents for women and $1.10 for men. <short pause> Carrying jazz north from New Orleans, King Oliver and Bessie Smith remade nightlife.',
    b2: 'One hundred million fans packed cinemas weekly once The Jazz Singer brought sound in 1927. <short pause> Ten million radios also made baseball slugger Babe Ruth a huge star.',
    b3: 'Inspired by star Clara Bow, young city flappers bobbed their hair, smoked, and danced the Charleston. <short pause> Winning the vote in 1920 felt like bold new freedom.',
    b4: 'Ten million women held paid jobs by 1929 in shops and typing pools. <short pause> Yet firms paid women less than men and fired them when they married.',
    b5: 'Away from city lights, rural kitchens stayed lit by oil lamps. <short pause> Farm and Black women still scrubbed clothes by hand while critics formed Anti-Flirt Leagues.',
    b6: 'Small-town families sat by horn speakers for NBC jazz, votes, and boxing bouts. <short pause> Mass radio shared heroes nationwide even when family pay stayed miles apart.',
    b7: 'Set Charleston flappers beside poorly paid switchboard clerks and rural washboard tubs. <short pause> Liberation brought rich choice for young city women, not equal pay or rural ease.',
    b8: 'Twenties films, radio, and jazz changed how city youth dressed, dated, and spent. Rural churchgoers pushed back hard against modern city habits.',
    b9: 'That clash between lively city clubs and rural moralists exploded hardest over drink. Washington had banned beer nationwide, sparking a wild fight on city streets.',
  },
  aqa_america_opportunity_l03: {
    b0: 'In New York streets, police dumped seized beer into storm drains. Prohibition aimed to save homes yet handed huge cash to violent gangs.',
    b1: 'Dry laws began under the Eighteenth Amendment and Volstead Act in 1920. <short pause> Reformers hoped banning drink would cut crime, empty jails, and guard family wages.',
    b2: 'Church pledges and the Anti-Saloon League pushed the ban through. <short pause> Wartime posters also smeared German brewers—yet millions of city drinkers simply ignored dry laws.',
    b3: 'Only 3,000 poorly paid agents watched 18,000 miles of border and coast. <short pause> Smugglers outran police to feed 30,000 hidden speakeasies in New York alone.',
    b4: 'Gang bosses took charge of the trade. Chicago’s Al Capone made over $60 million a year, bribed judges, and gunned down rivals in 1929.',
    b5: 'Bribes broke enforcement from within. One in twelve federal agents was fired for taking cash. <short pause> Bad home moonshine also blinded or killed buyers nationwide.',
    b6: 'Once the Great Depression hit, America needed brewing jobs and lost tax cash. <short pause> Roosevelt backed the Twenty-first Amendment, making beer legal again in 1933.',
    b7: 'Set seized moonshine stills next to Chicago gang killings and legal 1933 bars. <short pause> Outlawing a huge demand turned ordinary citizens into lawbreakers and built gang empires.',
    b8: 'Prohibition stays the only constitutional amendment ever repealed. It proved laws fail when millions reject them and gangs sell what people want.',
    b9: 'Worse still, dry groups often blamed Catholic and Jewish migrants for saloon life. Behind the drink ban hid rising fear of newcomers, radicals, and Black citizens.',
  },
  aqa_america_opportunity_l04: {
    b0: 'At Ellis Island, sharp fears of migrants, radicals, and Black equality shut down America’s promise for millions in the 1920s.',
    b1: 'Earlier clerks checked health on landing cards and waved settlers in. <short pause> By the 1920s, lawmakers moved to bar families from southern and eastern Europe.',
    b2: 'The 1921 Emergency Quota Act cut each nation’s entries to 3%. <short pause> In 1924, the National Origins Act cut limits to 2% and barred Asian settlers.',
    b3: 'Russia’s 1917 revolt sparked the Red Scare and harsh Palmer Raids. <short pause> Panic doomed Italian anarchists Nicola Sacco and Bartolomeo Vanzetti, executed in 1927 despite weak proof.',
    b4: 'Claiming to guard white Protestant morals, the KKK reached four million members. <short pause> Klansmen lynched Black citizens until leader D C Stephenson’s 1925 murder trial shrank their ranks.',
    b5: 'In southern states, Jim Crow laws split schools, buses, and voting rolls. <short pause> Over a million Black southerners moved north in the Great Migration, meeting slums and riots.',
    b6: 'Black Americans fought back with pride and clear voices. <short pause> Harlem’s Renaissance celebrated Black art. Du Bois’s NAACP fought lynching while Marcus Garvey urged self-help.',
    b7: 'Set the Red Ark deportation ship next to Jim Crow signs and NAACP marches. <short pause> Quotas cut entries 87% to 150,000 a year, yet rights voices stood tall.',
    b8: 'By 1929, yearly migrant numbers had dropped to 150,000. Klan parades had scarred the capital, leaving millions as second-class citizens.',
    b9: 'Those raw gaps hit hardest in October 1929. When Wall Street crashed into the Great Depression, people on the edges suffered first and worst.',
  },
  aqa_america_opportunity_l05: {
    b0: 'In October 1929, share fortunes wiped out on Wall Street plunged the United States into the Great Depression.',
    b1: 'Crowds crushed outside the Stock Exchange as weak farm demand met panic sales. <short pause> On Black Tuesday, sixteen million shares sold, wiping out $30 billion.',
    b2: 'Uninsured banks that had risked savings on shares failed by the thousand. <short pause> With thirteen million jobless and no dole, even gang boss Capone opened soup kitchens.',
    b3: 'Turned-out families built scrap-wood shacks and called them Hoovervilles in anger. <short pause> Two million homeless riders hopped freight trains hunting rare seasonal jobs.',
    b4: 'On the Great Plains, deep ploughs stripped turf just as drought arrived. <short pause> Black dust storms created the Dust Bowl, forcing 400,000 Okies west toward California.',
    b5: 'President Hoover backed self-help while his Hawley-Smoot Tariff choked world trade. <short pause> Using tanks against 20,000 Bonus Army veterans in July 1932 sealed his defeat.',
    b6: 'Franklin Delano Roosevelt toured forty-one states by train promising bold federal help. <short pause> Voters gave him forty-two of forty-eight states and a mandate for a New Deal.',
    b7: 'Set failed city banks next to lost Dust Bowl farms and Roosevelt’s train. <short pause> Mass hardship smashed American faith in laissez-faire and hands-off rule.',
    b8: 'The Wall Street Crash hit an uneven system weakened by farm debt and fragile banks. It forced Washington out of small-state habits for good.',
    b9: 'As Roosevelt took office in March 1933, banks across every state sat locked shut. How could one president lift a whole nation out of despair?',
  },
  aqa_america_opportunity_l06: {
    b0: 'At Roosevelt’s March 1933 swearing-in, federal power over daily American life shifted forever.',
    b1: 'Roosevelt shut banks for four days to pass the Emergency Banking Act. <short pause> Calm Fireside Chats got sixty million listeners trusting insured FDIC banks again.',
    b2: 'Aid moved fast. Three million young men joined CCC camps planting trees for $30 a month. <short pause> Meanwhile, the AAA cut crop surpluses to lift farm prices.',
    b3: 'In poor southern valleys, the TVA stopped deadly floods with dams like Norris Dam. <short pause> Cheap power and clean water remade seven rural states.',
    b4: 'In 1935, the Second New Deal put eight and a half million people on WPA work sites. <short pause> The Wagner Act also gave workers legal rights to join unions.',
    b5: 'In August 1935, Labor chief Frances Perkins helped Roosevelt sign the Social Security Act. <short pause> Payroll taxes funded national old-age pensions, jobless aid, and child help.',
    b6: 'Critics mocked relief teams, yet crews planted woods and built 600,000 miles of road. <short pause> Steady paycheques gave broken homes pride back.',
    b7: 'Set the NRA’s Blue Eagle alongside Norris Dam and Social Security pensions. <short pause> Relief, Recovery, and Reform swapped Hoover’s minimal state for lasting federal action.',
    b8: 'From 1933 to 1938, FDR saved banks, lit up poor valleys, and backed unions. He built America’s first lasting safety net.',
    b9: 'Yet Alphabet Laws still missed millions and drew fierce attacks from both sides. Business chiefs cried socialism while Black sharecroppers met wide loopholes.',
  },
  aqa_america_opportunity_l07: {
    b0: 'Dorothea Lange’s 1936 Migrant Mother showed a hard truth: New Deal aid missed millions while critics hit Roosevelt from left and right.',
    b1: 'Lange captured Florence Owens Thompson hungry in wet Nipomo mud. <short pause> Food trucks arrived fast, yet field pickers and women still earned well below male relief pay.',
    b2: 'One million Black homes got WPA work, and Mary McLeod Bethune grew NYA grants. <short pause> Yet AAA crop cuts pushed 200,000 Black sharecroppers off farms.',
    b3: 'John Collier’s 1934 Indian Act backed tribal rule and stopped land loss. <short pause> In Flint, a forty-four-day sit-down strike won union rights and tripled union rolls.',
    b4: 'From the left, Senator Huey Long’s Share Our Wealth clubs drew seven million fans. <short pause> Long urged steep taxes on the rich until he was shot dead in 1935.',
    b5: 'Rich Liberty League foes called FDR a dictator. The Supreme Court struck down the NRA and AAA. <short pause> Congress blocked FDR’s court plan, yet judges soon backed Social Security.',
    b6: 'When Roosevelt cut spending in 1937, joblessness jumped back by two million. <short pause> Nine and a half million stayed out of work in 1939, proving peacetime aid fell short.',
    b7: 'Set Lange’s waiting jobless workers next to Huey Long’s rallies and high court judges. <short pause> Pressed from both wings, FDR softened hardship without ending the slump.',
    b8: 'The New Deal halved joblessness from 25%, backed unions, and saved democracy. Yet southern Jim Crow deals kept minorities unequal and millions jobless.',
    b9: 'If New Deal laws could not clear those last nine million jobs in peace, what would? War orders from Europe—and Pearl Harbor—soon put every plant back to work.',
  },
  aqa_america_opportunity_l08: {
    b0: 'As the 1930s turned to world war, swing bands, cinema, and vast defence orders ended the Depression yet tested fair play.',
    b1: 'We Can Do It posters hung in Westinghouse plants for just two weeks to fight missed shifts. <short pause> Six million women took war jobs, mostly at 60% of men’s pay.',
    b2: 'Across the grim 1930s, eighty million fans escaped weekly into bright films and cheap WPA shows. <short pause> Benny Goodman and Lionel Hampton integrated jazz bands on stage.',
    b3: 'Where peace laws stalled, $7 billion in Lend-Lease orders and Pearl Harbor roared into gear. <short pause> Seventeen million war jobs cut joblessness to 1.2% by 1944.',
    b4: 'Women welded ships, built bombers, and filled 350,000 uniform posts. <short pause> Once peace came in 1945, firms pressed women to hand good skilled jobs back to men.',
    b5: 'Black leaders urged a Double Victory over fascism abroad and racism at home. <short pause> A Philip Randolph forced FDR to form the FEPC while Tuskegee flyers proved their skill.',
    b6: 'Harsh racism still stained the home front. <short pause> Washington put 120,000 Japanese Americans in camps under Order 9066. In 1943, deadly race riots tore through Detroit.',
    b7: 'Put Tuskegee pilot briefings next to Willow Run bombers and Detroit tank lines. <short pause> War wiped out unemployment completely, yet gave women and Black workers fragile gains.',
    b8: 'From 1930 to 1945, total war ended the slump for good. Families wanted quiet postwar suburbs, yet calls for equal rights would not fade.',
    b9: 'Winning peace in 1945, America stepped into its richest boom in history. Would suburban comfort quiet protest—or meet Cold War fear and civil rights head on?',
  },
  aqa_america_opportunity_l09: {
    b0: 'In 1950s suburbs, bright shops and Levittown estates lived side by side with Cold War fear and closed racial doors.',
    b1: 'Builders finished identical Levittown houses every sixteen minutes. <short pause> GI Bill grants lifted 60% into the middle class—yet racist rules barred Black buyers.',
    b2: 'By 1958, forty million homes had TVs, while suburbs pressured mothers to stay at home. <short pause> Shiny new supermarkets stocked frozen dinners as family spending soared.',
    b3: 'With spare cash, teens built a loud world of diners and jukeboxes. <short pause> Black stars Chuck Berry and Little Richard shaped Elvis, while James Dean challenged quiet parents.',
    b4: 'Cold War panic chilled free speech once Russia tested an atom bomb in 1949. <short pause> HUAC grilled film stars, jailed the Hollywood Ten, and fuelled studio blacklists.',
    b5: 'In 1950, Senator Joseph McCarthy claimed 205 Communists hid inside the State Department. <short pause> His red hunt ruined careers until live 1954 TV hearings showed his bullying.',
    b6: 'Real spy trials fed public panic too. <short pause> Official Alger Hiss was jailed for lying. In 1953, Julius and Ethel Rosenberg died in the chair over atom secrets.',
    b7: 'Set Nevada’s 1953 atom blast beside rock records and loaded food aisles. <short pause> Fifties America lived in rare wealth while policing loyalty hard and hiding forty million poor.',
    b8: 'By 1960, television linked family rooms across every state. Yet racist deeds kept rich new suburbs overwhelmingly white.',
    b9: 'Soon those forty million TV sets carried sights homeowners could not dodge: brave Black schoolchildren and bus boycotters facing southern segregation in daylight.',
  },
  aqa_america_opportunity_l10: {
    b0: 'From 1954 to 1965, patient peaceful protest forced cautious presidents to tear down legal segregation across the American South.',
    b1: 'On 28 August 1963, Martin Luther King Jr. faced 250,000 marchers calling for jobs and freedom. <short pause> That day grew out of nine years of risky local action.',
    b2: 'In 1954, NAACP lawyer Thurgood Marshall won Brown v. Board to desegregate schools. <short pause> After Emmett Till’s 1955 murder, Rosa Parks sparked Montgomery’s 381-day bus boycott.',
    b3: 'In 1957, President Eisenhower sent troops to protect nine students in Little Rock. <short pause> Soon Greensboro students held lunch sit-ins, while CORE Freedom Riders braved bus bombs.',
    b4: 'When Birmingham police turned hoses and dogs on children in 1963, world anger surged. <short pause> President Kennedy backed civil rights bills as crowds packed the capital.',
    b5: 'During the 1964 Freedom Summer, Klansmen killed three workers and beat Fannie Lou Hamer. <short pause> When troopers clubbed Selma marchers in March 1965, live TV moved Congress.',
    b6: 'President Lyndon Johnson pushed two landmark laws through. <short pause> The 1964 Civil Rights Act banned public bias. The 1965 Voting Rights Act lifted Black Mississippi votes near 60%.',
    b7: 'Balance Durham sit-in students against Selma marchers and White House signings. <short pause> Without calm protesters filling jails and nightly news, Washington would never have moved so fast.',
    b8: 'Eleven years of boycotts, sit-ins, lawsuits, and marches broke legal Jim Crow. Whites-only signs and rigged vote tests were gone for good.',
    b9: 'Yet five days after the Voting Rights Act passed, Watts in Los Angeles burned. Vote laws could not buy northern housing, driving younger activists toward Black Power.',
  },
  aqa_america_opportunity_l11: {
    b0: 'By the late 1960s, anger at northern slums and police abuse drew younger activists from peaceful integration toward Black Power.',
    b1: 'At the 1968 Mexico Olympics, Tommie Smith and John Carlos bowed in black socks. <short pause> Gloved fists protested Black poverty beside Australian runner Peter Norman.',
    b2: 'Earlier, Malcolm X told northern ghettos that non-violence left families weak before racist mobs. <short pause> After visiting Mecca in 1964, he dropped separatism before his 1965 murder.',
    b3: 'Days after the Voting Rights Act, Watts burned with 34 dead, and 43 died in 1967 Detroit. <short pause> The 1968 Kerner Report warned of two unequal societies.',
    b4: 'In 1966, SNCC leader Stokely Carmichael urged crowds to claim Black Power. <short pause> Dropping white backing, youth celebrated Black pride, African dress, and Black-run firms.',
    b5: 'In Oakland, Huey Newton and Bobby Seale built the Black Panthers, carrying guns to watch police. <short pause> Their Free Breakfast scheme fed 20,000 children daily despite FBI raids.',
    b6: 'Turning toward jobs and pay, King planned the Poor People’s Campaign before dying in Memphis on 4 April 1968. <short pause> Days later, Congress passed the Fair Housing Act.',
    b7: 'Set Black Panther rallies next to Watts smoke and Malcolm X’s speeches. <short pause> Black Power built deep pride yet frightened white voters into law-and-order politics.',
    b8: 'By 1970, legal Jim Crow was dead, Black Pride grew, and Black mayors led big cities. Yet de facto poverty and ghetto housing held firm.',
    b9: 'Inspired by civil rights tactics, millions of women soon built their own fight against sexism. They tested Kennedy, Johnson, and the Constitution right through 1973.',
  },
  aqa_america_opportunity_l12: {
    b0: 'From 1960 to 1973, Great Society reforms and a bold women’s movement reshaped law and daily life across America.',
    b1: 'In the 1970 Women’s Strike, fifty years after winning the vote, marchers rejected second-class status. <short pause> Women pressed for equal pay, free childcare, and full constitutional rights.',
    b2: 'Earlier, Kennedy’s New Frontier launched the Peace Corps and signed the 1963 Equal Pay Act. <short pause> Yet southern Democrats and Republicans stalled his deeper anti-poverty plans.',
    b3: 'After Kennedy’s murder, Lyndon Johnson declared a War on Poverty. <short pause> Medicare, Medicaid, Job Corps, and Head Start meals cut US poverty from 22% down to 13%.',
    b4: 'In 1963, Betty Friedan’s The Feminine Mystique smashed myths of happy suburb life. <short pause> As managers lacked Equal Pay cover, Friedan co-founded NOW in 1966.',
    b5: 'In 1972, Title IX barred sex bias in colleges, opening sport, medicine, and law. <short pause> Yet Phyllis Schlafly’s Stop ERA groups rallied to block a new Equal Rights Amendment.',
    b6: 'In January 1973, the Supreme Court voted seven to two in Roe v. Wade. <short pause> Backing privacy rights over early pregnancy, the case ignited fierce moral battles.',
    b7: 'Set Head Start’s White House launch beside ERA marches and Supreme Court steps. <short pause> Laws had changed wildly, yet working women still earned 59 cents to a man’s dollar.',
    b8: 'Since 1920, Americans had won Social Security, Medicare, voting rights, and women’s legal wins. Progress came from citizen pressure, never top-down kindness alone.',
    b9: 'By 1973, had America kept its promise or merely traded old gaps for new splits? From Model Ts and Dust Bowl highways to Selma and Roe v. Wade, you decide.',
  },
};

const statsByLesson = [];
for (let lIdx = 0; lIdx < d.lessons.length; lIdx++) {
  const l = d.lessons[lIdx];
  const lid = l.lessonId;
  const isCastA = lIdx < 4 || lIdx >= 8;
  const castFemale = isCastA ? CAST_A_FEMALE : CAST_B_FEMALE;
  const castMale = isCastA ? CAST_A_MALE : CAST_B_MALE;

  if (l.cover?.hookSub) {
    l.cover.hookSub = l.cover.hookSub.replace(/Press Play to inspect\b/i, 'Press Play to explore');
  }

  const rewrites = BEATS_BY_LESSON[lid];
  if (!rewrites) throw new Error(`Missing BEATS_BY_LESSON for ${lid}`);

  const lessonFix = BEAT_FIXES[lid] || {};
  const b7Fix = B7_IMAGE_FIXES[lid];

  for (let bIdx = 0; bIdx < l.beats.length; bIdx++) {
    const b = l.beats[bIdx];
    const bid = b.id;

    const isFemale = bIdx === 0 || bIdx === 1 || bIdx === 3 || bIdx === 5 || bIdx === 7 || bIdx === 9;
    const voice = isFemale ? castFemale : castMale;
    b.voiceKey = voice.voiceKey;
    b.speaker = voice.speaker;
    b.style = voice.style;

    b.pauseBeforeSec = bIdx === 0 ? 0.12 : 0.08;
    b.pauseAfterSec = bIdx === 9 ? 1.5 : 0.16;

    const newText = rewrites[bid];
    if (!newText) throw new Error(`Missing ${lid}.${bid}`);
    b.text = newText;
    b.ttsText = applyAmericaPhonetics(newText);

    const bf = lessonFix[bid];
    if (bf) {
      if (bf.dropMid) {
        delete b.midImage;
        delete b.midCaption;
        delete b.midSourceTag;
        delete b.midSourceMeta;
        delete b.midAtFrac;
      }
      if (bf.originX !== undefined) b.originX = bf.originX;
      if (bf.originY !== undefined) b.originY = bf.originY;
      if (bf.caption !== undefined) b.caption = bf.caption;
    }

    if (bid === 'b7' && b7Fix) {
      b.image = b7Fix.image;
      b.caption = b7Fix.caption;
      b.sourceTag = b7Fix.sourceTag;
      b.sourceMeta = b7Fix.sourceMeta;
      b.originX = b7Fix.originX;
      b.originY = b7Fix.originY;
    }
  }

  const joined = l.beats.map(b => b.text).join(' ');
  const m = measureReadability(joined);
  statsByLesson.push({ lid, cast: isCastA ? 'Cast A' : 'Cast B', ...m });
}

fs.writeFileSync(FILE, JSON.stringify(d, null, 2) + '\n', 'utf8');

const allText = d.lessons.flatMap(l => l.beats.map(b => b.text)).join(' ');
const total = measureReadability(allText);
console.log('Patched aqa_america_opportunity.json cleanly:');
for (const s of statsByLesson) {
  console.log(`  ${s.lid} (${s.cast}): words=${s.words} avgWps=${s.avgWps.toFixed(1)} maxSent=${s.maxSentWords} RA=${s.readingAge.toFixed(1)}`);
}
console.log(`TOTAL: words=${total.words} sents=${total.sents} avgWps=${total.avgWps.toFixed(1)} maxSent=${total.maxSentWords} RA=${total.readingAge.toFixed(1)}`);
