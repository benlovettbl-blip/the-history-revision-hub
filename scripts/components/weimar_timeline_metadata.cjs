/**
 * HistoryStep — Weimar and Nazi Germany (1918–1939)
 * Key Chronology & Four Causal Turning Points per Enquiry Lesson
 *
 * Provides authentic, high-density 4-card chronological milestone sequences
 * for each of the 16 enquiry master spreads across Key Topics 1 to 4.
 */

const WEIMAR_TIMELINES = {
  // =========================================================================
  // KEY TOPIC 1: THE WEIMAR REPUBLIC, 1918–1929
  // =========================================================================
  lesson_1_1: [
    {
      date: '29 Sep 1918',
      title: 'The Military Collapse',
      text: 'Ludendorff informs the Kaiser the war is lost and urges parliamentary reform to secure lenient terms from Wilson.',
    },
    {
      date: '28 Oct–3 Nov 1918',
      title: 'The Kiel Naval Mutiny',
      text: 'Sailors at Wilhelmshaven and Kiel extinguish boilers and refuse a suicide mission, establishing revolutionary councils.',
    },
    {
      date: '9 Nov 1918',
      title: 'Abdication & Republic',
      text: "Prince Max proclaims the Kaiser's abdication; Ebert becomes Chancellor and Scheidemann proclaims the Republic.",
    },
    {
      date: '11 Aug 1919',
      title: 'Weimar Constitution Signed',
      text: 'President Ebert signs the democratic constitution, introducing universal suffrage and PR, alongside Article 48.',
    },
  ],
  lesson_1_2: [
    {
      date: '5–12 Jan 1919',
      title: 'The Spartacist Uprising',
      text: 'Communist revolt in Berlin is crushed by the Freikorps; leaders Rosa Luxemburg and Karl Liebknecht are murdered.',
    },
    {
      date: '28 Jun 1919',
      title: 'Treaty of Versailles Signed',
      text: 'Weimar envoys sign the treaty under protest, accepting £6.6bn reparations, military curbs, and Article 231 guilt.',
    },
    {
      date: '13–17 Mar 1920',
      title: 'The Kapp Putsch',
      text: 'Freikorps brigades seize Berlin; the Reichswehr refuses to fire, but an SPD general strike collapses the coup.',
    },
    {
      date: 'Jan–Nov 1923',
      title: 'Ruhr Crisis & Hyperinflation',
      text: 'French occupation prompts passive resistance; government money-printing causes astronomical hyperinflation.',
    },
  ],
  lesson_1_3: [
    {
      date: 'Nov 1923',
      title: 'The Rentenmark Introduced',
      text: 'Stresemann and Schacht issue the Rentenmark backed by land mortgages, destroying hyperinflation within weeks.',
    },
    {
      date: 'Aug 1924',
      title: 'The Dawes Plan',
      text: 'Reparations are rescheduled and $3bn in US loans flow to German industry, triggering the "Golden Twenties".',
    },
    {
      date: 'Oct 1925',
      title: 'The Locarno Treaties',
      text: 'Germany accepts its western frontiers with France and Belgium, securing European reconciliation and peace.',
    },
    {
      date: 'Sep 1926',
      title: 'League of Nations Entry',
      text: 'Germany is admitted as a permanent Council member, restoring Great Power status; Young Plan follows in 1929.',
    },
  ],
  lesson_1_4: [
    {
      date: 'Aug 1919',
      title: 'Article 109 Gender Equality',
      text: 'Women gain the vote at 20; by 1926, 32 female deputies sit in the Reichstag, pioneering social rights.',
    },
    {
      date: '1925',
      title: 'Bauhaus Moves to Dessau',
      text: 'Walter Gropius unveils the glass-and-steel Bauhaus complex, pioneering modernist architecture and functional design.',
    },
    {
      date: '16 Jul 1927',
      title: 'Unemployment Insurance Act',
      text: 'Landmark welfare law creates contributory insurance providing unemployment pay for over 17 million workers.',
    },
    {
      date: '1928–1929',
      title: 'Conservative Backlash',
      text: 'Traditionalists and churches attack "Cultural Bolshevism", modern cabaret, and financially independent "New Women".',
    },
  ],

  // =========================================================================
  // KEY TOPIC 2: HITLER\'S RISE TO POWER, 1919–1933
  // =========================================================================
  lesson_2_1: [
    {
      date: '5 Jan 1919',
      title: 'DAP Founded in Munich',
      text: "Anton Drexler forms the German Workers' Party; Hitler is dispatched by army intelligence and joins as member 55.",
    },
    {
      date: '24 Feb 1920',
      title: 'The 25-Point Programme',
      text: 'Hitler announces the manifesto at the Hofbräuhaus, revoking Versailles and demanding a Greater German Reich.',
    },
    {
      date: '29 Jul 1921',
      title: 'Hitler Becomes Führer',
      text: 'Hitler ousts Drexler, demanding absolute dictatorial control over the party; designs swastika emblem and banner.',
    },
    {
      date: 'Aug 1921',
      title: 'Founding of the SA',
      text: 'Ernst Röhm organizes the Brownshirts (*Sturmabteilung*), creating a private paramilitary army to control streets.',
    },
  ],
  lesson_2_2: [
    {
      date: '8–9 Nov 1923',
      title: 'The Munich Beer Hall Putsch',
      text: "Hitler hijacks Kahr's meeting and marches on Munich; police fire kills 16 Nazis and the coup collapses.",
    },
    {
      date: 'Feb–Apr 1924',
      title: 'The Landsberg Trial',
      text: 'Hitler turns his treason trial into a national propaganda triumph; sentenced to 5 years, serves only 9 months.',
    },
    {
      date: '18 Jul 1925',
      title: 'Publication of Mein Kampf',
      text: "Volume 1 of Hitler's manifesto is published, setting out racial hierarchy, anti-Semitism, and *Lebensraum*.",
    },
    {
      date: '14 Feb 1926',
      title: 'The Bamberg Conference',
      text: 'Hitler re-establishes total authority over northern socialist rivals, cementing the unquestioned *Führerprinzip*.',
    },
  ],
  lesson_2_3: [
    {
      date: '24 Oct 1929',
      title: 'The Wall Street Crash',
      text: 'US banks call in short-term loans; German factories close, banks fail, and mass unemployment begins to surge.',
    },
    {
      date: '14 Sep 1930',
      title: 'Reichstag Breakthrough',
      text: 'Nazis leap from 12 to 107 seats, becoming the second-largest party as Brüning imposes deflationary austerity.',
    },
    {
      date: 'Apr 1932',
      title: 'Presidential Election',
      text: 'Hitler wins 13.4 million votes (36.8%) against Hindenburg, proving massive national support via plane campaign.',
    },
    {
      date: '31 Jul 1932',
      title: 'Largest Party in Reichstag',
      text: 'NSDAP wins 230 seats (37.3%) amid 6 million unemployed; Hindenburg refuses to make Hitler Chancellor.',
    },
  ],
  lesson_2_4: [
    {
      date: '30 May 1932',
      title: 'Brüning Sacked by Hindenburg',
      text: 'Hindenburg dismisses Brüning over East Prussian land reforms; appoints Franz von Papen to lead the "Barons".',
    },
    {
      date: '6 Nov 1932',
      title: 'Nazi Electoral Setback',
      text: 'NSDAP loses 34 seats and party funds run dry; General von Schleicher replaces Papen as Chancellor in December.',
    },
    {
      date: '4 Jan 1933',
      title: 'Cologne Villa Conspiracy',
      text: "Papen meets Hitler secretly at banker Schröder's villa, plotting to oust Schleicher by offering Hitler power.",
    },
    {
      date: '30 Jan 1933',
      title: 'Hitler Appointed Chancellor',
      text: 'Hindenburg appoints Hitler Chancellor in an 11-man cabinet with only 3 Nazis; Papen claims Hitler is "boxed in".',
    },
  ],

  // =========================================================================
  // KEY TOPIC 3: NAZI CONTROL AND DICTATORSHIP, 1933–1939
  // =========================================================================
  lesson_3_1: [
    {
      date: '27 Feb 1933',
      title: 'The Reichstag Fire',
      text: 'Dutch communist Van der Lubbe is arrested; Hitler claims communist plot; Fire Decree suspends civil liberties.',
    },
    {
      date: '23 Mar 1933',
      title: 'The Enabling Act Passed',
      text: 'Kroll Opera House vote (444 to 94) under SA terror grants Hitler 4-year dictatorial decree powers.',
    },
    {
      date: 'May–Jul 1933',
      title: 'Gleichschaltung Smashes Rivals',
      text: 'Free trade unions dissolved on 2 May; Law Against Formation of Parties on 14 July makes NSDAP sole legal party.',
    },
    {
      date: '30 Jun 1934',
      title: 'Night of the Long Knives',
      text: 'SS liquidates Röhm, SA leaders, and Schleicher; German Army swears personal oath of unconditional loyalty.',
    },
  ],
  lesson_3_2: [
    {
      date: '22 Mar 1933',
      title: 'Dachau Camp Opens',
      text: 'Himmler establishes the first model concentration camp near Munich to imprison communist and socialist opponents.',
    },
    {
      date: '20 Jul 1933',
      title: 'The Reichskonkordat',
      text: 'Vatican treaty guarantees Catholic freedom in worship and schools provided clergy remain out of political activity.',
    },
    {
      date: '17 Jun 1936',
      title: 'Police Unified under Himmler',
      text: 'Himmler is named Chief of German Police; Gestapo and SS are integrated into an unaccountable terror apparatus.',
    },
    {
      date: '14 Mar 1937',
      title: 'Papal Encyclical Condemnation',
      text: 'Pope Pius XI issues *Mit brennender Sorge* condemning Nazi paganism and race idolatry; read from all pulpits.',
    },
  ],
  lesson_3_3: [
    {
      date: '13 Mar 1933',
      title: 'Propaganda Ministry Created',
      text: 'Joseph Goebbels heads the Ministry of Public Enlightenment and Propaganda, coordinating press, art, and cinema.',
    },
    {
      date: '10 May 1933',
      title: 'Public Book Burnings',
      text: 'Nazi students burn over 25,000 "un-German" books in Berlin Opernplatz, purging pacifist and Jewish authors.',
    },
    {
      date: '18 Aug 1933',
      title: 'The Volksempfänger Released',
      text: 'Goebbels introduces cheap VE301 radio; 70% of households own radios by 1939, broadcasting party rallies.',
    },
    {
      date: '1–16 Aug 1936',
      title: 'The Berlin Olympic Games',
      text: 'Massive propaganda spectacle displays Nazi modernity; African-American Jesse Owens wins 4 sprint golds.',
    },
  ],
  lesson_3_4: [
    {
      date: 'May 1934',
      title: 'Barmen Declaration',
      text: 'Pastor Niemöller and Karl Barth establish Confessional Church, rejecting state control by the Nazi "German Christians".',
    },
    {
      date: '1935–1938',
      title: 'Underground Left-Wing Cells',
      text: 'Banned KPD and SPD cells print anti-Nazi leaflets (*Rote Fahne*) and coordinate slow-downs in armaments factories.',
    },
    {
      date: '1937–1939',
      title: 'Edelweiss Pirates & Swing Kids',
      text: 'Working-class Pirates beat up Hitler Youths; middle-class Swing Youth listen to banned Anglo-American jazz.',
    },
    {
      date: '8 Nov 1939',
      title: "Elser's Beer Hall Bomb",
      text: 'Carpenter Georg Elser detonates a bomb at the Bürgerbräukeller in Munich; Hitler departs 13 minutes early.',
    },
  ],

  // =========================================================================
  // KEY TOPIC 4: LIFE IN NAZI GERMANY, 1933–1939
  // =========================================================================
  lesson_4_1: [
    {
      date: '1 Jun 1933',
      title: 'Marriage Encouragement Law',
      text: 'Newlyweds receive 1,000 RM interest-free loan; 25% cancelled per live child; wife must leave employment.',
    },
    {
      date: '14 Jul 1933',
      title: 'Compulsory Sterilisation Law',
      text: 'Hereditary Health Courts order surgical sterilisation of over 400,000 citizens diagnosed with hereditary illnesses.',
    },
    {
      date: '1935',
      title: 'The SS Lebensborn System',
      text: 'Himmler establishes maternity homes for single Aryan women to breed with SS officers, producing pure offspring.',
    },
    {
      date: '16 Dec 1938',
      title: "Mother's Cross Instituted",
      text: "Hitler establishes *Mutterkreuz* medals (Bronze 4–5, Silver 6–7, Gold 8+) awarded on his mother's birthday.",
    },
  ],
  lesson_4_2: [
    {
      date: 'Apr 1933',
      title: 'Civil Service Law Purges Staff',
      text: "Jewish and anti-Nazi teachers sacked; all educators join the National Socialist Teachers' League (*NSLB*).",
    },
    {
      date: '1934',
      title: 'Curriculum Nazification',
      text: 'PE expanded to 15% of timetable; *Rassenkunde* (Race Studies) introduced alongside militarized math and history.',
    },
    {
      date: '1 Dec 1936',
      title: 'Hitler Youth Law',
      text: 'Membership declared an official state service; all non-Nazi youth movements are dissolved and banned.',
    },
    {
      date: '25 Mar 1939',
      title: 'Second Youth Decree',
      text: 'Hitler Youth attendance made strictly compulsory for all boys and girls aged 10–18 under police penalty.',
    },
  ],
  lesson_4_3: [
    {
      date: '1 Jun 1933',
      title: 'Reich Labour Service (RAD)',
      text: 'Unemployed men aged 18–25 must complete 6 months manual labour building autobahns and clearing land.',
    },
    {
      date: '2 May 1933',
      title: 'German Labour Front (DAF)',
      text: 'Trade unions smashed; Robert Ley heads DAF; strikes banned; working week rises from 43 to 49 hours.',
    },
    {
      date: 'Nov 1933',
      title: 'Strength Through Joy (KdF)',
      text: 'DAF leisure division organizes cheap holidays, theater visits, and the KdF-Wagen (Volkswagen) savings scheme.',
    },
    {
      date: '18 Oct 1936',
      title: "Göring's Four-Year Plan",
      text: 'Hermann Göring takes charge of economy, directing heavy industry toward autarky and total war readiness.',
    },
  ],
  lesson_4_4: [
    {
      date: '1 Apr 1933',
      title: 'Anti-Jewish Boycott',
      text: "SA pickets Jewish shops, doctors, and lawyers nationwide; the regime's first coordinated anti-Semitic action.",
    },
    {
      date: '15 Sep 1935',
      title: 'The Nuremberg Laws',
      text: 'Reich Citizenship Law strips Jews of civil rights; Blood Protection Law forbids intermarriage and cohabitation.',
    },
    {
      date: '9–10 Nov 1938',
      title: 'Kristallnacht Pogrom',
      text: 'State-orchestrated terror destroys 1,000 synagogues and 7,500 businesses; 91 murdered; 30,000 sent to camps.',
    },
    {
      date: '24 Jan 1939',
      title: 'Central Jewish Emigration Office',
      text: 'Heydrich coordinates forced expulsion of German Jews; Hitler predicts annihilation of Jews in Reichstag speech.',
    },
  ],
};

module.exports = {
  WEIMAR_TIMELINES,
};
