/**
 * Museum V2 — Curated Unit Sidecar: `igcse_edexcel_usa` (All 6 Exhibits, 1919–1939)
 * Shared across `igcse_edexcel_usa`, `cie_usa` (1919–41), and 4/6 of `aqa_america_opportunity` (1920–73).
 * HistoryStep (historystep.co.uk)
 */

export const IGCSE_EDEXCEL_USA_CURATED = {
  usa19_01: {
    id: 'usa19_01',
    wing: 'Trade & Money',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1923,
    keyStage: 'GCSE',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'archive',
    tone: 'standard',
    scale: 'Magazine advertisement print · early 1920s',
    alt: 'Black-and-white 1920s American magazine illustration showing a Model T Ford car parked outside feeding electric power via cable through a window to a room running a motion-picture projector.',
    hook: 'One cheap assembly-line car powering small-town cinema—capturing America’s 1920s consumer boom.',
    journeySummary: 'Detroit, Michigan · Library of Congress',
    location: { place: 'Detroit, Michigan', coords: [-83.046, 42.331] },
    hideLabelPrompt:
      'Follow the glowing white cable stretching from the parked car right into the hall showing “MOTION PICTURES.” Why did mass-produced cars spark boom industries far beyond car factories?',
    wallLabel:
      'This early-1920s advert shows a Ford Model T powering a village cinema projector straight from its engine—capturing how mass production reshaped American life. Affordable assembly-line cars pulled rural families into town, fuelled booming steel, glass, rubber, and petrol jobs, and sat at the heart of the Roaring Twenties spending surge.',
    chapters: [
      {
        heading: 'The Cycle of Prosperity',
        body:
          'When Henry Ford’s moving assembly line pushed Model T prices down below $300, millions bought cars on hire purchase—driving demand for paved highways, roadside diners, cinemas, and radio sets nationwide.',
      },
      {
        heading: 'Who Was Left Outside?',
        body:
          'Notice the neat crowd enjoying movies indoors: booming industrial cities left many sharecroppers, Black Southerners, and coal miners trapped in falling wages and outdated farming.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'iGCSE USA',
        isGcse: true,
        unitId: 'igcse_edexcel_usa',
        lessonIndex: 0,
        title: 'USA 1918–41 · KT 1.1: 1920s Economic Boom & Consumer Culture',
      },
    ],
    connected: [
      {
        id: 'usa19_04',
        reason: 'Follow the credit-fuelled 1920s boom straight to Wall Street’s October 1929 crash',
      },
    ],
  },

  usa19_02: {
    id: 'usa19_02',
    wing: 'Power & Protest',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1924,
    keyStage: 'GCSE',
    lightBackdrop: true,
    isDocumentaryPhoto: true,
    institutionType: 'archive',
    tone: 'standard',
    scale: 'Press photograph · U.S. Treasury Department',
    alt: 'Archival black-and-white photograph of an Internal Revenue Bureau agent holding up a small glass jar beside a dented copper moonshine still with coiled condenser tubing on a wooden desk.',
    hook: 'A federal agent inspecting a seized home copper still during America’s dry decade.',
    journeySummary: 'Washington, D.C. · Library of Congress',
    location: { place: 'Washington, D.C., USA', coords: [-77.037, 38.895] },
    hideLabelPrompt:
      'Spot the coiled copper pipe draining quietly into a white jug beneath the agent’s hand. Why did seizing backyard stills like this never stop Americans drinking during Prohibition?',
    wallLabel:
      'Photographed at the U.S. Treasury Department in the 1920s, this confiscated copper moonshine still illustrates how the Eighteenth Amendment (1920–33) pushed alcohol underground. Vast coastlines, underpaid agents, and thirsty urban crowds made illegal brewing massively profitable—handing violent gangsters like Al Capone fortunes in speakeasy rackets.',
    chapters: [
      {
        heading: 'Small Still, Huge Network',
        body:
          'Making alcohol required only sugar, yeast, copper tubing, and heat. While federal agents smashed thousands of basement rigs, organised syndicates smuggled millions of gallons across Canada and the Atlantic.',
      },
      {
        heading: 'Why Prohibition Collapsed',
        body:
          'Disrespect for law grew alongside Depression-era unemployment. In 1933, President Roosevelt backed repeal—reclaiming tax dollars and ending America’s “Noble Experiment.”',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'iGCSE USA',
        isGcse: true,
        unitId: 'igcse_edexcel_usa',
        lessonIndex: 7,
        title: 'USA 1918–41 · KT 3.2: Unemployment, Hoovervilles & the Dust Bowl',
      },
    ],
    connected: [
      {
        id: 'usa19_03',
        reason: 'Pair Prohibition enforcement with stark racial divisions inside 1920s America',
      },
    ],
  },

  usa19_03: {
    id: 'usa19_03',
    wing: 'Power & Protest',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1930,
    keyStage: 'GCSE',
    lightBackdrop: true,
    isDocumentaryPhoto: true,
    institutionType: 'archive',
    tone: 'standard',
    scale: 'Enamel metal street sign · American South',
    alt: 'Black-and-white photograph of a painted metal sign suspended above a brick building reading COLORED above a large left-pointing arrow labelled WAITING ROOM.',
    hook: 'Everyday metal enforcing “separate but equal” exclusion across America’s “boom” decade.',
    journeySummary: 'American South · Library of Congress (FSA)',
    location: { place: 'Rome, Georgia', coords: [-85.165, 34.257] },
    hideLabelPrompt:
      'Look at the plain everyday factory paint and iron mounting bar holding this sign against the bright sky. What does a permanent street sign like this reveal about the limits of 1920s American “freedom”?',
    wallLabel:
      'Suspended outside a bus or train depot in the Jim Crow South, this painted metal arrow enforced legally mandated racial segregation throughout the 1920s and 1930s. Despite thriving Harlem jazz and booming Northern wages, millions of Black Americans faced poll taxes, unequal schools, and daily public exclusion until the post-war Civil Rights Movement.',
    chapters: [
      {
        heading: 'Law Carved Into Daily Architecture',
        body:
          'Segregation was not merely individual prejudice—state legislatures ordered separate drinking fountains, carriages, hospitals, and waiting rooms backed up by police and biased local courts.',
      },
      {
        heading: 'The Spark Behind the Great Migration',
        body:
          'Signs like this pushed over one million Black citizens north between 1916 and 1930 seeking factory jobs, safer ballots, and vibrant community life in Chicago, Detroit, and Harlem.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'iGCSE USA',
        isGcse: true,
        unitId: 'igcse_edexcel_usa',
        lessonIndex: 3,
        title: 'USA 1918–41 · KT 2.1: Farmers & Black Americans Left Behind',
      },
    ],
    connected: [
      {
        id: 'usa19_02',
        reason: 'Compare federal energy spent fighting moonshine with neglect of civil rights',
      },
    ],
  },

  usa19_04: {
    id: 'usa19_04',
    wing: 'Trade & Money',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1929,
    keyStage: 'GCSE',
    lightBackdrop: true,
    isDocumentaryPhoto: true,
    institutionType: 'archive',
    tone: 'standard',
    scale: 'Archival street photograph · October 1929',
    alt: 'Overhead black-and-white photograph of dense crowds gathered across Wall Street outside the neoclassical columns of the Federal Hall and New York Stock Exchange amidst bumper-to-bumper 1920s cars.',
    hook: 'Crowds packing Wall Street in October 1929 as paper fortunes evaporated in hours.',
    journeySummary: 'Manhattan, New York · Library of Congress',
    location: { place: 'Wall Street, New York', coords: [-74.011, 40.707] },
    hideLabelPrompt:
      'Look straight down past the thick stone columns onto the swarm pressing outside the Stock Exchange steps. Why did a collapse of share prices in one street smash banks and farms nationwide?',
    wallLabel:
      'Crowds packed Wall Street outside the New York Stock Exchange during October 1929 as panic selling wiped out billions in share values. Because banks had loaned depositors’ savings to investors buying “on the margin,” crashing prices triggered bank runs, factory closures, and mass unemployment—plunging America straight into the Great Depression.',
    chapters: [
      {
        heading: 'Built on Borrowed Confidence',
        body:
          'Ordinary families borrowed nine dollars to gamble ten in stocks, assuming prices could only climb. Once scared investors rushed to sell, debts instantly swallowed life savings.',
      },
      {
        heading: 'From Manhattan to Every Farm',
        body:
          'As panicked customers emptied accounts, thousands of banks shut their doors. By 1933, roughly one in four American workers had no job—setting the stage for Roosevelt’s New Deal.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'iGCSE USA',
        isGcse: true,
        unitId: 'igcse_edexcel_usa',
        lessonIndex: 6,
        title: 'USA 1918–41 · KT 3.1: Wall Street Crash — Causes & Impact',
      },
    ],
    connected: [
      {
        id: 'usa19_05',
        reason: 'Jump four years forward to FDR’s Blue Eagle pushing recovery across Main Street',
      },
    ],
  },

  usa19_05: {
    id: 'usa19_05',
    wing: 'Everyday Life',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1933,
    keyStage: 'GCSE',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'archive',
    tone: 'standard',
    scale: 'Stencilled cotton badge / sack emblem · 1933',
    alt: 'Close-up photograph of a blue ink-stencilled National Recovery Administration emblem stamped onto worn pale canvas reading NRA MEMBER, U.S., and WE DO OUR PART with an eagle clutching a gear and lightning.',
    hook: 'The blue eagle stamped onto goods to shame businesses into joining FDR’s recovery drive.',
    journeySummary: 'United States · U.S. National Archives',
    location: { place: 'Washington, D.C., USA', coords: [-77.036, 38.898] },
    hideLabelPrompt:
      'Spot the cogwheel and lightning bolt clenched inside the eagle’s claws beside the words “We Do Our Part.” How did Franklin Roosevelt persuade stubborn factories to raise wages without forcing them at gunpoint?',
    wallLabel:
      'Launched in 1933 as part of Roosevelt’s First Hundred Days, the National Recovery Administration (NRA) invited shops and factories to sign voluntary fair-wage codes. Stamped onto flour sacks, parcels, and storefront windows, the Blue Eagle encouraged Americans to boycott businesses lacking the emblem—until the Supreme Court struck the NRA down in 1935.',
    chapters: [
      {
        heading: 'Patriotism as Economic Policy',
        body:
          'Roosevelt rallied businesses like a wartime campaign, running parades where millions pledged to buy only from Blue Eagle employers.',
      },
      {
        heading: 'Limits and Backlash',
        body:
          'Small business owners complained NRA codes favoured giant corporations, and in 1935 the Supreme Court ruled the scheme violated the Constitution—pushing FDR toward bolder Second New Deal laws.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'iGCSE USA',
        isGcse: true,
        unitId: 'igcse_edexcel_usa',
        lessonIndex: 10,
        title: 'USA 1918–41 · KT 4.2: Second New Deal & Limits',
      },
    ],
    connected: [
      {
        id: 'usa19_06',
        reason: 'Pair the Blue Eagle with the WPA poster directly employing millions of workers',
      },
    ],
  },

  usa19_06: {
    id: 'usa19_06',
    wing: 'Everyday Life',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1936,
    keyStage: 'GCSE',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'archive',
    tone: 'standard',
    scale: 'c. 56 cm × 36 cm · Federal Art Project screenprint poster',
    alt: 'Bold Art Deco screenprint poster reading Work Pays America! and Prosperity with a stylised farmer holding a rake shaking hands with an industrial labourer across a tall stalk of wheat above Works Progress Administration lettering.',
    hook: 'A New Deal poster putting jobless artists straight to work painting hope for millions.',
    journeySummary: 'United States · Library of Congress (WPA)',
    location: { place: 'Washington, D.C., USA', coords: [-77.005, 38.888] },
    hideLabelPrompt:
      'Look down in the tiny bottom-right corner where it reads “FEDERAL ART PROJECT.” Why did Roosevelt spend taxpayer cash paying graphic artists and muralists during the worst depression in history?',
    wallLabel:
      'Designed under the Works Progress Administration (WPA) in the late 1930s, “Work Pays America!” promised restored dignity through federal jobs. Building schools, roads, airports, bridges—and paying artists, musicians, and writers too—the WPA employed over eight million Americans, though critics slammed “boondoggling” waste and deep racial gaps remained.',
    chapters: [
      {
        heading: 'Dignity Over Charity',
        body:
          'Roosevelt believed direct cash handouts damaged pride. Hiring Americans on public projects kept money circulating cleanly inside local shops while modernising national infrastructure.',
      },
      {
        heading: 'Unequal Recovery',
        body:
          'Though women and Black workers did join WPA crews, lower pay scales and segregated camps proved the New Deal eased hardship unevenly—until World War II war orders ended mass unemployment completely.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'iGCSE USA',
        isGcse: true,
        unitId: 'igcse_edexcel_usa',
        lessonIndex: 9,
        title: 'USA 1918–41 · KT 4.1: Hundred Days & First New Deal',
      },
    ],
    connected: [
      {
        id: 'usa19_05',
        reason: 'Contrast the NRA Blue Eagle code with direct WPA federal job creation',
      },
      {
        id: 'usa19_04',
        reason: 'See how far federal intervention moved from Wall Street’s 1929 collapse',
      },
    ],
  },
};
