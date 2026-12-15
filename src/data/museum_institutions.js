/**
 * Central Museum & Archive Institution Directory
 * HistoryStep (historystep.co.uk)
 *
 * Maps `archive` strings in `unit_relics.js` to verified, stable official
 * museum/archive portal URLs (root or `/collections` level to resist link rot).
 * Never links to Wikimedia Commons or generic unhosted collections.
 */

export const MUSEUM_INSTITUTIONS = [
  {
    id: 'british_museum',
    name: 'The British Museum',
    url: 'https://www.britishmuseum.org/collection',
    location: 'London · Free entry',
    patterns: [/british museum/i],
  },
  {
    id: 'iwm',
    name: 'Imperial War Museums',
    url: 'https://www.iwm.org.uk/collections',
    location: 'London & UK · Free entry',
    patterns: [/imperial war museum/i],
  },
  {
    id: 'wellcome_collection',
    name: 'Wellcome Collection',
    url: 'https://wellcomecollection.org/collections',
    location: 'London · Free entry',
    patterns: [/wellcome collection/i],
  },
  {
    id: 'science_museum',
    name: 'Science Museum Group',
    url: 'https://collection.sciencemuseumgroup.org.uk/',
    location: 'London & UK · Free entry',
    patterns: [/science museum/i],
  },
  {
    id: 'the_national_archives',
    name: 'The National Archives',
    url: 'https://www.nationalarchives.gov.uk/',
    location: 'Kew, London · Free entry',
    patterns: [/the national archives/i],
  },
  {
    id: 'british_library',
    name: 'The British Library',
    url: 'https://www.bl.uk/',
    location: 'London · Official Collection',
    patterns: [/british library/i],
  },
  {
    id: 'royal_museums_greenwich',
    name: 'Royal Museums Greenwich',
    url: 'https://www.rmg.co.uk/collections',
    location: 'London · Free entry',
    patterns: [/royal museums greenwich/i, /national maritime museum/i],
  },
  {
    id: 'london_museum',
    name: 'London Museum',
    url: 'https://www.londonmuseum.org.uk/collections/',
    location: 'London · Free entry',
    patterns: [/museum of london/i, /london museum/i],
  },
  {
    id: 'parliamentary_archives',
    name: 'UK Parliamentary Archives',
    url: 'https://www.parliament.uk/business/publications/archives/',
    location: 'London · Official Archive',
    patterns: [/uk parliamentary archives/i],
  },
  {
    id: 'peoples_history_museum',
    name: 'People’s History Museum',
    url: 'https://phm.org.uk/',
    location: 'Manchester · Free entry',
    patterns: [/people['’]s history museum/i],
  },
  {
    id: 'salisbury_museum',
    name: 'The Salisbury Museum',
    url: 'https://salisburymuseum.org.uk/',
    location: 'Salisbury · Official Collection',
    patterns: [/salisbury museum/i],
  },
  {
    id: 'st_albans_museums',
    name: 'St Albans Museums',
    url: 'https://www.stalbansmuseums.org.uk/',
    location: 'St Albans · Official Collection',
    patterns: [/st albans museum/i],
  },
  {
    id: 'north_lincolnshire_museum',
    name: 'North Lincolnshire Museum',
    url: 'https://www.northlincolnshiremuseum.co.uk/',
    location: 'Scunthorpe · Free entry',
    patterns: [/north lincolnshire museum/i],
  },
  {
    id: 'winchester_city_museum',
    name: 'Winchester City Museum',
    url: 'https://www.hampshireculture.org.uk/winchester-city-museum',
    location: 'Winchester · Official Collection',
    patterns: [/winchester city council museums/i, /winchester city museum/i],
  },
  {
    id: 'bradford_industrial_museum',
    name: 'Bradford Industrial Museum',
    url: 'https://bradfordmuseums.org/bradford-industrial-museum/',
    location: 'Bradford · Free entry',
    patterns: [/bradford industrial museum/i],
  },
  {
    id: 'thinktank_birmingham',
    name: 'Thinktank Birmingham Science Museum',
    url: 'https://www.birminghammuseums.org.uk/thinktank',
    location: 'Birmingham · Official Collection',
    patterns: [/thinktank birmingham/i],
  },
  {
    id: 'museum_of_childhood_edinburgh',
    name: 'Museum of Childhood',
    url: 'https://www.edinburghmuseums.org.uk/venue/museum-childhood',
    location: 'Edinburgh · Free entry',
    patterns: [/museum of childhood,\s*edinburgh/i],
  },
  {
    id: 'national_library_of_wales',
    name: 'National Library of Wales',
    url: 'https://www.library.wales/',
    location: 'Aberystwyth · Free entry',
    patterns: [/national library of wales/i],
  },
  {
    id: 'historic_england',
    name: 'Historic England Archive',
    url: 'https://historicengland.org.uk/images-books/archive/',
    location: 'England · Official Archive',
    patterns: [/historic england/i],
  },
  {
    id: 'dorset_history_centre',
    name: 'Dorset History Centre',
    url: 'https://www.dorsetcouncil.gov.uk/libraries-history-culture/dorset-history-centre',
    location: 'Dorchester · Official Archive',
    patterns: [/dorset history centre/i],
  },
  {
    id: 'royal_mint_museum',
    name: 'The Royal Mint Museum',
    url: 'https://www.royalmintmuseum.org.uk/',
    location: 'Llantrisant · Official Collection',
    patterns: [/royal mint/i],
  },
  {
    id: 'portable_antiquities_scheme',
    name: 'Portable Antiquities Scheme',
    url: 'https://finds.org.uk/',
    location: 'UK-wide · Open Finds Database',
    patterns: [/portable antiquities scheme/i],
  },
  {
    id: 'national_museum_australia',
    name: 'National Museum of Australia',
    url: 'https://www.nma.gov.au/explore/collection',
    location: 'Canberra · Free entry',
    patterns: [/national museum of australia/i],
  },
  {
    id: 'auckland_museum',
    name: 'Auckland War Memorial Museum',
    url: 'https://www.aucklandmuseum.com/collections-research',
    location: 'Auckland · Official Collection',
    patterns: [/auckland war memorial museum/i],
  },
  {
    id: 'state_library_nsw',
    name: 'State Library of New South Wales',
    url: 'https://www.sl.nsw.gov.au/',
    location: 'Sydney · Free entry',
    patterns: [/state library of new south wales/i],
  },
  {
    id: 'tasmanian_archives',
    name: 'Libraries Tasmania & Archives',
    url: 'https://libraries.tas.gov.au/tasmanian-archives/',
    location: 'Hobart · Official Archive',
    patterns: [/tasmanian archives/i, /libraries tasmania/i],
  },
  {
    id: 'rijksmuseum',
    name: 'Rijksmuseum',
    url: 'https://www.rijksmuseum.nl/en/collection',
    location: 'Amsterdam · Official Collection',
    patterns: [/rijksmuseum/i],
  },
  {
    id: 'musee_carnavalet',
    name: 'Musée Carnavalet',
    url: 'https://www.carnavalet.paris.fr/en',
    location: 'Paris · Free entry',
    patterns: [/mus[eé]e carnavalet/i],
  },
  {
    id: 'musee_arts_et_metiers',
    name: 'Musée des Arts et Métiers',
    url: 'https://www.arts-et-metiers.net/',
    location: 'Paris · Official Collection',
    patterns: [/mus[eé]e des arts et m[eé]tiers/i],
  },
  {
    id: 'bnf_gallica',
    name: 'Bibliothèque nationale de France (Gallica)',
    url: 'https://gallica.bnf.fr/',
    location: 'Paris · Digital Archive',
    patterns: [/biblioth[eè]que nationale de france/i],
  },
  {
    id: 'bundesarchiv',
    name: 'German Federal Archives (Bundesarchiv)',
    url: 'https://www.bundesarchiv.de/en/',
    location: 'Germany · Official Archive',
    patterns: [/bundesarchiv/i],
  },
  {
    id: 'bauhaus_archiv',
    name: 'Bauhaus-Archiv / Museum für Gestaltung',
    url: 'https://www.bauhaus.de/en/',
    location: 'Berlin · Official Collection',
    patterns: [/bauhaus-archiv/i],
  },
  {
    id: 'museum_angewandte_kunst',
    name: 'Museum Angewandte Kunst',
    url: 'https://www.museumangewandtekunst.de/en/',
    location: 'Frankfurt · Official Collection',
    patterns: [/museum f[uü]r angewandte kunst/i],
  },
  {
    id: 'reclam_museum',
    name: 'Reclam-Museum',
    url: 'https://www.reclam-museum.de/',
    location: 'Leipzig · Official Archive',
    patterns: [/reclam-museum/i],
  },
  {
    id: 'hgm_vienna',
    name: 'Heeresgeschichtliches Museum',
    url: 'https://www.hgm.at/en',
    location: 'Vienna · Official Collection',
    patterns: [/heeresgeschichtliches museum/i],
  },
  {
    id: 'hiroshima_peace_museum',
    name: 'Hiroshima Peace Memorial Museum',
    url: 'https://hpmmuseum.jp/?lang=eng',
    location: 'Hiroshima · Official Archive',
    patterns: [/hiroshima peace memorial museum/i],
  },
  {
    id: 'shanghai_museum',
    name: 'Shanghai Museum',
    url: 'https://www.shanghaimuseum.net/mu/frontend/pg/en/index',
    location: 'Shanghai · Official Collection',
    patterns: [/shanghai museum/i],
  },
  {
    id: 'met_museum',
    name: 'The Metropolitan Museum of Art',
    url: 'https://www.metmuseum.org/art/collection',
    location: 'New York · Official Collection',
    patterns: [/metropolitan museum of art/i],
  },
  {
    id: 'smithsonian_nmah',
    name: 'Smithsonian National Museum of American History',
    url: 'https://americanhistory.si.edu/collections',
    location: 'Washington D.C. · Free entry',
    patterns: [/national museum of american history/i],
  },
  {
    id: 'smithsonian_nmaahc',
    name: 'National Museum of African American History & Culture',
    url: 'https://nmaahc.si.edu/explore/collection',
    location: 'Washington D.C. · Free entry',
    patterns: [/national museum of african american history/i],
  },
  {
    id: 'library_of_congress',
    name: 'Library of Congress',
    url: 'https://www.loc.gov/collections/',
    location: 'Washington D.C. · Official Archive',
    patterns: [/library of congress/i],
  },
  {
    id: 'cooper_hewitt',
    name: 'Cooper Hewitt, Smithsonian Design Museum',
    url: 'https://www.cooperhewitt.org/',
    location: 'New York · Official Collection',
    patterns: [/cooper hewitt/i],
  },
  {
    id: 'us_national_archives',
    name: 'U.S. National Archives (NARA)',
    url: 'https://www.archives.gov/',
    location: 'Washington D.C. · Official Archive',
    patterns: [/u\.s\. national archives/i, /\bNARA\b/],
  },
  {
    id: 'henry_ford_museum',
    name: 'The Henry Ford Museum',
    url: 'https://www.thehenryford.org/collections-and-research/',
    location: 'Dearborn, Michigan · Official Collection',
    patterns: [/henry ford museum/i],
  },
  {
    id: 'lacma',
    name: 'Los Angeles County Museum of Art (LACMA)',
    url: 'https://collections.lacma.org/',
    location: 'Los Angeles · Official Collection',
    patterns: [/los angeles county museum of art/i, /\bLACMA\b/],
  },
  {
    id: 'nypl_schomburg',
    name: 'NYPL Schomburg Center',
    url: 'https://www.nypl.org/locations/schomburg',
    location: 'New York · Free entry',
    patterns: [/new york public library/i, /schomburg center/i],
  },
  {
    id: 'yale_british_art',
    name: 'Yale Center for British Art',
    url: 'https://britishart.yale.edu/collections',
    location: 'New Haven · Free entry',
    patterns: [/yale center for british art/i],
  },
  {
    id: 'peabody_essex_museum',
    name: 'Peabody Essex Museum',
    url: 'https://www.pem.org/',
    location: 'Salem, Massachusetts · Official Collection',
    patterns: [/peabody essex museum/i],
  },
  {
    id: 'missouri_history_museum',
    name: 'Missouri History Museum',
    url: 'https://mohistory.org/museum',
    location: 'St. Louis · Free entry',
    patterns: [/missouri history museum/i],
  },
  {
    id: 'field_museum',
    name: 'Field Museum',
    url: 'https://www.fieldmuseum.org/',
    location: 'Chicago · Official Collection',
    patterns: [/\bfield museum\b/i],
  },
  {
    id: 'national_cryptologic_museum',
    name: 'National Cryptologic Museum',
    url: 'https://www.nsa.gov/museum/',
    location: 'Maryland · Free entry',
    patterns: [/national cryptologic museum/i],
  },
  {
    id: 'clinton_library',
    name: 'William J. Clinton Presidential Library',
    url: 'https://www.clintonlibrary.gov/',
    location: 'Little Rock · Official Archive',
    patterns: [/clinton presidential library/i],
  },
  {
    id: 'ny_fed_museum',
    name: 'Federal Reserve Bank of New York Museum',
    url: 'https://www.newyorkfed.org/aboutthefed/museum',
    location: 'New York · Official Archive',
    patterns: [/federal reserve bank of new york/i],
  },
  {
    id: 'un_dag_hammarskjold',
    name: 'UN Dag Hammarskjöld Library',
    url: 'https://www.un.org/en/library',
    location: 'New York · Official Archive',
    patterns: [/dag hammarskj[oö]ld library/i],
  },
  {
    id: 'unrwa_archive',
    name: 'UNRWA Film & Photo Archive',
    url: 'https://unrwa.photoshelter.com/',
    location: 'UN Archive · Official Collection',
    patterns: [/\bUNRWA\b/i],
  },
  {
    id: 'nmusaf',
    name: 'National Museum of the U.S. Air Force',
    url: 'https://www.nationalmuseum.af.mil/',
    location: 'Dayton, Ohio · Official Collection',
    patterns: [/national museum of the u\.?s\.? air force/i, /\bNMUSAF\b/i],
  },
  {
    id: 'nasa_history',
    name: 'NASA History & Image Archive',
    url: 'https://www.nasa.gov/history/',
    location: 'USA · Public Domain Archive',
    patterns: [/\bNASA\b/i],
  },
  {
    id: 'nato_archives',
    name: 'NATO Archives & Headquarters Collection',
    url: 'https://www.nato.int/cps/en/natohq/declassified.htm',
    location: 'Brussels · Official Archive',
    patterns: [/\bNATO\b/i],
  },
  {
    id: 'vietnam_military_museum',
    name: 'Vietnam Military History Museum',
    url: 'https://www.baotanglichsuquansu.vn/',
    location: 'Hanoi · Official Collection',
    patterns: [/vietnam military history museum/i],
  },
  {
    id: 'national_gallery_london',
    name: 'The National Gallery',
    url: 'https://www.nationalgallery.org.uk/paintings',
    location: 'London · Free entry',
    patterns: [/\bnational gallery\b/i],
  },
  {
    id: 'national_portrait_gallery',
    name: 'National Portrait Gallery',
    url: 'https://www.npg.org.uk/collections/',
    location: 'London · Free entry',
    patterns: [/national portrait gallery/i],
  },
  {
    id: 'royal_collection_trust',
    name: 'Royal Collection Trust',
    url: 'https://www.rct.uk/collection',
    location: 'UK · Royal Collection',
    patterns: [/royal collection trust/i, /hampton court palace/i],
  },
  {
    id: 'parliamentary_art_collection',
    name: 'UK Parliamentary Art Collection',
    url: 'https://heritagecollections.parliament.uk/',
    location: 'London · Official Collection',
    patterns: [/palace of westminster/i, /parliamentary art collection/i, /houses of parliament/i],
  },
  {
    id: 'yorkshire_museum',
    name: 'Yorkshire Museum',
    url: 'https://www.yorkshiremuseum.org.uk/collections/',
    location: 'York · Official Collection',
    patterns: [/yorkshire museum/i],
  },
  {
    id: 'woburn_abbey',
    name: 'Woburn Abbey Collection',
    url: 'https://www.woburnabbey.co.uk/',
    location: 'Bedfordshire · Historic Collection',
    patterns: [/woburn abbey/i],
  },
  {
    id: 'sherborne_castle',
    name: 'Sherborne Castle',
    url: 'https://www.sherbornecastle.com/',
    location: 'Dorset · Historic Collection',
    patterns: [/sherborne castle/i],
  },
  {
    id: 'punch_archive',
    name: 'Punch Historical Archive',
    url: 'https://www.punch.co.uk/',
    location: 'London · Historical Archive',
    patterns: [/punch archive/i, /punch magazine/i],
  },
  {
    id: 'louvre',
    name: 'Musée du Louvre',
    url: 'https://collections.louvre.fr/en/',
    location: 'Paris · Official Collection',
    patterns: [/louvre/i],
  },
  {
    id: 'museo_del_prado',
    name: 'Museo Nacional del Prado',
    url: 'https://www.museodelprado.es/en/the-collection',
    location: 'Madrid · Official Collection',
    patterns: [/museo del prado/i, /\bprado\b/i],
  },
  {
    id: 'royal_museums_belgium',
    name: 'Royal Museums of Fine Arts of Belgium',
    url: 'https://fine-arts-museum.be/en/the-collection',
    location: 'Brussels · Official Collection',
    patterns: [/royal museums of fine arts of belgium/i, /museum of fine arts, ghent/i],
  },
  {
    id: 'bayeux_museum',
    name: 'Bayeux Museum',
    url: 'https://www.bayeuxmuseum.com/en/the-bayeux-tapestry/',
    location: 'Normandy · Official Collection',
    patterns: [/bayeux museum/i],
  },
  {
    id: 'germanisches_nationalmuseum',
    name: 'Germanisches Nationalmuseum',
    url: 'https://www.gnm.de/en',
    location: 'Nuremberg · Official Collection',
    patterns: [/germanisches nationalmuseum/i, /\buffizi\b/i],
  },
  {
    id: 'bismarck_museum',
    name: 'Otto-von-Bismarck-Stiftung',
    url: 'https://www.bismarck-stiftung.de/en/',
    location: 'Friedrichsruh · Official Collection',
    patterns: [/bismarck museum/i, /deutsches historisches museum/i],
  },
  {
    id: 'us_capitol',
    name: 'Architect of the Capitol',
    url: 'https://www.aoc.gov/explore-capitol-campus/art',
    location: 'Washington D.C. · Free entry',
    patterns: [/united states capitol/i, /architect of the capitol/i],
  },
  {
    id: 'chateau_de_malmaison',
    name: 'Musée national de Malmaison',
    url: 'https://musees-nationaux-malmaison.fr/chateau-malmaison/en',
    location: 'Paris · Official Collection',
    patterns: [/malmaison/i],
  },
  {
    id: 'national_library_israel',
    name: 'National Library of Israel',
    url: 'https://www.nli.org.il/en',
    location: 'Jerusalem · Official Archive',
    patterns: [/dan hadani archive/i, /\bNLI\b/],
  },
  {
    id: 'fortepan',
    name: 'Fortepan Archive',
    url: 'https://fortepan.hu/en/',
    location: 'Budapest · Open Archive',
    patterns: [/fortepan/i],
  },
  {
    id: 'brooklyn_public_library',
    name: 'Center for Brooklyn History',
    url: 'https://www.bklynlibrary.org/center-for-brooklyn-history',
    location: 'New York · Public Archive',
    patterns: [/brooklyn public library/i],
  },
  {
    id: 'leeds_art_gallery',
    name: 'Leeds Art Gallery',
    url: 'https://museumsandgalleries.leeds.gov.uk/leeds-art-gallery/',
    location: 'Leeds · Free entry',
    patterns: [/leeds art gallery/i],
  },
  {
    id: 'manchester_art_gallery',
    name: 'Manchester Art Gallery',
    url: 'https://manchesterartgallery.org/',
    location: 'Manchester · Free entry',
    patterns: [/manchester art gallery/i],
  },
];

const INSTITUTION_BY_ID = new Map(MUSEUM_INSTITUTIONS.map((inst) => [inst.id, inst]));

function matchTextAgainstInstitutions(text) {
  if (!text) return null;
  for (const inst of MUSEUM_INSTITUTIONS) {
    if (inst.patterns.some((re) => re.test(text))) {
      return inst;
    }
  }
  return null;
}

/**
 * Resolve an exhibit's holding institution from an explicit `museumId` or its `archive` text.
 * Matches the primary (first `/`-delimited) institution before falling back to the full string,
 * and returns `null` cleanly for generic/unhosted collections or Wikimedia-only credits.
 */
export function resolveMuseumInstitution(archiveText = '', explicitId = '') {
  const cleanId = String(explicitId || '').trim();
  if (cleanId && INSTITUTION_BY_ID.has(cleanId)) {
    return INSTITUTION_BY_ID.get(cleanId);
  }
  const raw = String(archiveText || '').trim();
  if (!raw) return null;

  const primarySegment = raw.split('/')[0].trim();
  if (primarySegment && !/^wikimedia\b/i.test(primarySegment)) {
    const primaryMatch = matchTextAgainstInstitutions(primarySegment);
    if (primaryMatch) return primaryMatch;
  }

  return matchTextAgainstInstitutions(raw);
}

const UK_INSTITUTION_IDS = new Set([
  'british_museum',
  'iwm',
  'wellcome_collection',
  'science_museum',
  'the_national_archives',
  'british_library',
  'royal_museums_greenwich',
  'london_museum',
  'parliamentary_archives',
  'peoples_history_museum',
  'salisbury_museum',
  'st_albans_museums',
  'north_lincolnshire_museum',
  'winchester_city_museum',
  'bradford_industrial_museum',
  'thinktank_birmingham',
  'museum_of_childhood_edinburgh',
  'national_library_of_wales',
  'historic_england',
  'dorset_history_centre',
  'royal_mint_museum',
  'portable_antiquities_scheme',
  'national_gallery_london',
  'national_portrait_gallery',
  'royal_collection_trust',
  'parliamentary_art_collection',
  'yorkshire_museum',
  'woburn_abbey',
  'sherborne_castle',
  'punch_archive',
  'leeds_art_gallery',
  'manchester_art_gallery',
]);

const UK_LOCATION_RE =
  /\b(London|York|Salisbury|St Albans|Scunthorpe|Winchester|Bradford|Birmingham|Manchester|Bristol|Liverpool|Edinburgh|Aberystwyth|Llantrisant|Cardiff|Belfast|Cambridge|Oxford|Greenwich|Bedfordshire|Dorset|UK|Kew|England|Norfolk|Sussex|Portsmouth|Leicester|Sheffield|Leeds|Glasgow|Newcastle|Exeter|Bath|Canterbury)\b/i;

export function isFreeEntryInstitution(inst) {
  return Boolean(inst && /free entry/i.test(inst.location || ''));
}

export function isUkInstitution(inst) {
  if (!inst) return false;
  if (UK_INSTITUTION_IDS.has(inst.id)) return true;
  const loc = String(inst.location || '');
  if (!loc || /new york/i.test(loc)) return false;
  return UK_LOCATION_RE.test(loc);
}
