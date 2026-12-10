/**
 * The History Revision Hub — Chess Club Cloud Sync & Live Multiplayer API
 * Compatible with both Cloudflare Workers (env.CHESS_SYNC_KV) and Cloudflare Pages Functions.
 *
 * Capabilities:
 * 1. Live 2-Device Pupil-vs-Pupil Online Duels (`duel_create`, `duel_join`, `duel_poll`, `duel_move`, `duel_react`)
 *    — Strictly Callsign-only, whitelisted preset reactions, zero free-text chat, 24h KV TTL.
 * 2. Automated Club Highlights Feed (`post_highlight`) — Strictly server-templated events (zero free text).
 * 3. Historical Bot Rankings & Conquest Ledger (`record_bot_result`).
 * 4. Pupil Join Requests (`join_request`) & Practice XP / Bonus House Point Claims (`xp_claim`).
 * 5. Teacher-Authenticated Live Ladder Broadcast & Inbox Management.
 */

import { CALLSIGN_AUDIO_FACTS } from './_callsign_facts_compact.js';

const memoryFallbackMap = new Map();
const SALT_PREFIX = 'hrh_staff_v1:';
// Zero hardcoded fallback passkey hashes — staff auth requires Cloudflare encrypted secret (STAFF_PASSKEY).
const DEFAULT_STAFF_DIGESTS = [];

const MASTER_CALLSIGN_POOL = [
  "The RAMC Field Medic",
  "The Shuttle Diplomat",
  "The Tudor Spymaster",
  "The White Rose",
  "The Thomas Splint",
  "The Armada Fireship",
  "The Enigma Codebreaker",
  "The Berlin Airlift",
  "The Iron Curtain",
  "The Marshall Planner",
  "The Prague Spring",
  "The Freedom Rider",
  "The Domesday Commissioner",
  "The Silk Road Envoy",
  "The House of Wisdom",
  "The Bletchley Park Analyst",
  "The Western Front Sapper",
  "The Archival Detective",
  "The Maritime Cartographer",
  "The Courtroom Chronicler",
  "The Abolitionist Envoy",
  "The Mughal Envoy",
  "The Maroon Strategist",
  "The Boston Printer",
  "The Parliamentary Clerk",
  "The Treaty Negotiator",
  "The Pamphlet Publisher",
  "The Hansard Reporter",
  "The Port Ledger Clerk",
  "The Blue Mountain Scout",
  "The Petition Organiser",
  "The Admiralty Surveyor",
  "The Chancery Scribe",
  "The Royal Castellan",
  "The Witan Elder",
  "The Saxon Housecarl",
  "The Bayeux Chronicler",
  "The Domesday Scribe",
  "The Shield-Wall Captain",
  "The Papal Envoy",
  "The Norman Archer",
  "The Fyrd Watchman",
  "The Exchequer Clerk",
  "The Shire Reeve",
  "The Tower Mason",
  "The Abbey Illuminator",
  "The Senlac Standard-Bearer",
  "The Stamford Scout",
  "The Feudal Baron",
  "The Manor Reeve",
  "The Portchester Garrison",
  "The Pevensey Pilot",
  "The Westminster Monk",
  "The Reliquary Keeper",
  "The Royal Marshal",
  "The Border Warden",
  "The Longboat Navigator",
  "The Broad Street Mapper",
  "The Scutari Matron",
  "The Tilbury Standard-Bearer",
  "The Checkpoint Charlie Scout",
  "The Helsinki Accord Envoy",
  "The Camp David Mediator",
  "The Sinai Peacekeeper",
  "The Pony Express Rider",
  "The Oregon Trail Scout",
  "The Transcontinental Surveyor",
  "The Weimar Envoy",
  "The Suffragette Printer",
  "The Bow Street Runner",
  "The H Division Detective",
  "The Somme Stretcher-Bearer",
  "The Ypres Tunneller",
  "The Passchendaele Runner",
  "The Vimy Ridge Mapper",
  "The Arras Quarry Sapper",
  "The Jutland Signaller",
  "The Atlantic Convoy Escort",
  "The Munitionette Inspector",
  "The Land Army Ploughwoman",
  "The Sopwith Camel Pilot",
  "The Cambrai Tank Pioneer",
  "The Casualty Clearing Nurse",
  "The Spitfire Ferry Pilot",
  "The Blitz Air-Raid Warden",
  "The Mulberry Harbour Engineer",
  "The Dunkirk Little Ship",
  "The Dowding System Plotter",
  "The Navajo Code Talker",
  "The Normandy Pathfinder",
  "The Billeting Officer",
  "The Monastery Herbalist",
  "The Guild Barber-Surgeon",
  "The Tudor Apothecary",
  "The Royal Society Fellow",
  "The Public Health Inspector",
  "The FANY Ambulance Driver",
  "The Penicillin Lab Chemist",
  "The NHS District Midwife",
  "The Clean Air Campaigner",
  "The Genome Researcher",
  "The Lindisfarne Illuminator",
  "The Wessex Burh Captain",
  "The Motte-and-Bailey Builder",
  "The Runnymede Witness",
  "The Model Parliament Burgess",
  "The Calais Wool Stapler",
  "The Master Guild Weaver",
  "The Agincourt Longbowman",
  "The Cinque Ports Pilot",
  "The Cistercian Chronicler",
  "The Guildhall Alderman",
  "The Exchequer Tally-Clerk",
  "The Canterbury Pilgrim",
  "The Hampton Court Steward",
  "The Globe Stage Manager",
  "The Cipher Secretary",
  "The Golden Hind Navigator",
  "The Roanoke Naturalist",
  "The New Model Ironside",
  "The Putney Debater",
  "The Greenwich Astronomer",
  "The Tolpuddle Martyr",
  "The Jarrow Marcher",
  "The Bryant and May Striker",
  "The Clydeside Rent Striker",
  "The Empire Windrush Pioneer",
  "The Huguenot Master Silk-Weaver",
  "The Flemish Clothier",
  "The Lascars Maritime Steward",
  "Exoduster Pioneer",
  "Homestead Sodbuster",
  "The Vindolanda Scribe",
  "The Hadrians Wall Centurion",
  "The Athenian Trireme Trierarch",
  "The Persepolis Royal Envoy",
  "The Rosetta Hieroglyphist",
  "The Apollo Flight Director",
  "The Geneva Summit Envoy",
  "The Ostpolitik Diplomat",
  "The Gdansk Shipyard Delegate",
  "The Velvet Revolution Chronicler",
  "The Four Humours Apothecary",
  "The St Bartholomew's Almoner",
  "The Padua Anatomy Theatre",
  "The Micrographia Engraver",
  "The Great Plague Bill-Clerk",
  "The Vaccination Lancet",
  "The Chloroform Inhaler",
  "The Carbolic Antiseptic Spray",
  "The Nightingale Pavilion Ward",
  "The London Main Drainage Engineer",
  "The Swan-Neck Flask",
  "The Roentgen X-Ray Tube",
  "The Oxford Fermentation Vessel",
  "The Regimental Aid Post",
  "The Etaples Ambulance Train",
  "The Privy Council Seal",
  "The Whitehall Palace Steward",
  "The Act of Uniformity Scribe",
  "The King's College Chorister",
  "The Lochleven Ferryman",
  "The Antwerp Bourse Factor",
  "The Nonsuch Palace Herald",
  "The Plymouth Beacon Watcher",
  "The Gravelines Helmsman",
  "The Hardwick Hall Master Mason",
  "The Southwark Playhouse Carpenter",
  "The Tudor Grammar Schoolmaster",
  "The Parish Poor-Law Overseer",
  "The Saxton County Surveyor",
  "The Mercator Atlas Navigator",
  "The Damascus Gate Archivist",
  "The UNSCOP Commission Scribe",
  "The Suez Canal Pilot",
  "The Port Said Maritime Envoy",
  "The Galilee Valley Surveyor",
  "The Gulf of Aqaba Navigator",
  "The Resolution 242 Drafter",
  "The Allenby Bridge Observer",
  "The Camp David Accord",
  "The South Lawn Treaty Scribe",
  "The Raouche Coast Chronicler",
  "The Geneva Assembly Envoy",
  "The Oslo Back-Channel Diplomat",
  "The Oslo Peace Accord",
  "The Judean Hills Cartographer",
  "The Weimar Constitution Scribe",
  "The Compiegne Armistice Envoy",
  "The Berlin General Strike Printer",
  "The Rentenmark Currency Clerk",
  "The Dawes Plan Negotiator",
  "The League of Nations Delegate",
  "The Kellogg-Briand Peace Envoy",
  "The Weimar Parliamentary Deputy",
  "The Bauhaus Dessau Architect",
  "The Weimar Expressionist Filmmaker",
  "The Potsdamer Platz Chronicler",
  "The Berlin Modernist Planner",
  "The Weimar Polling Clerk",
  "The Confessing Church Pastor",
  "The Edelweiss Trail Walker"
];

const ALLOWED_JOIN_CALLSIGNS = new Set(MASTER_CALLSIGN_POOL);

// Founding Chess Club Roster Callsigns (protected against non-club squatting until Teacher opens 10-Min Claim Window)
const RESERVED_FOUNDING_CHESS_LOWER = new Set([
  'the ramc field medic',
  'the shuttle diplomat',
  'the tudor spymaster',
  'the thomas splint',
  'the white rose',
  'the armada fireship',
]);

const ALLOWED_HOUSES = new Set(['victory', 'warrior', 'dreadnought', 'invincible']);
const ALLOWED_SIEGE_YEARS = new Set(['Y3', 'Y4', 'Y5', 'Y6', 'Y7', 'Y8', 'Y9', 'Y10', 'Y11']);

// Strict 3-letter classroom safeguarding blocklist (profanity, slurs, anatomy, drugs, self-harm, hate symbols)
const BLOCKED_THREE_INITIALS = new Set([
  'ASS','ARS','AZS','ARSE','BUM','BUT','TIT','TTS','TITS','DIK','DIC','DIX','DCK','COK','COC','COX','KOK','KOC',
  'PRK','PRC','NOB','KNB','BLJ','BJS','HJS','CUM','JIZ','JZZ','FAP','NUT','SEX','XXX','VAG','CLT','PUS','PSY',
  'FUK','FCK','FUC','FUQ','FUX','FKK','PHK','SHT','SHZ','SHI','CNT','CUN','KNT','TWT','TWA','BCH','BTC','BIT',
  'SLT','SLG','WHR','HOE','HOS','THO','PMP','PIS','PSS','PEE','POO','WEE','CRP','TRD','FRT','WNK','WAN','TOS',
  'GIT','SOD','BGR','BUG','DAM','DMN','HEL','HLL','GOD','WTF','STF','FFS','OMF','LMA','SMD','KYS','DIE','KIL',
  'RAP','PED','NON','KKK','NAZ','SSX','BNP','EDL','IRA','ISI','NIG','NGR','NGA','NGG','NEG','PAK','PKI','CHK',
  'CNK','JAP','SPK','SPC','WOG','GOO','KYK','KIK','YID','JEW','GAY','FAG','FGT','FGG','DYK','LES','LEZ','TRN',
  'RET','RTD','SPZ','SPA','MNG','LSD','THC','CBD','MDM','KET','PCP','DMT','MET','HER','VAP','POT','BNG',
]);

function validateSafeInitials(raw) {
  const clean = String(raw || '').trim().toUpperCase().replace(/[^A-Z]/g, '');
  if (clean.length !== 3) return null;
  if (BLOCKED_THREE_INITIALS.has(clean)) return null;
  return clean;
}
const ALLOWED_BOT_IDS = new Set([
  'henry_viii',
  'boudicca',
  'elizabeth_i',
  'napoleon',
  'eleanor',
  'turing',
]);
const BOT_BASE_ELO = {
  henry_viii: 450,
  boudicca: 700,
  elizabeth_i: 950,
  napoleon: 1200,
  eleanor: 1450,
  turing: 1700,
};
const ALLOWED_REACTIONS = new Set([
  '🤝 Good luck!',
  '👏 Nice move!',
  '🤔 Thinking...',
  '😮 Great tactic!',
  '🤝 Good game!',
]);
const ALLOWED_HIGHLIGHT_TYPES = new Set([
  'bot_conquest',
  'high_accuracy',
  'online_duel',
  'daily_puzzle',
  'house_milestone',
]);

const ALLOWED_WARROOM_SCENARIOS = new Set(['med7_l1', 'med7_l2']);
const ALLOWED_WARROOM_PHASES = new Set([
  'lobby',
  'round',
  'talk',
  'revote_round',
  'reveal',
  'spectrum',
  'revote',
  'podium',
]);
const ALLOWED_TLAB_PHASES = new Set(['think', 'overlay', 'revote', 'bridge']);
const ALLOWED_TLAB_ARCHETYPES = new Set([
  'causal_pie',
  'map_and_source',
  'historiography_spectrum',
  'living_graph',
  'paradox_milestone_essay',
  'weighing_pyramid',
  'myth_reality_capstone',
]);
const ALLOWED_TLAB_CALLSIGNS = ALLOWED_JOIN_CALLSIGNS;
const ALLOWED_WARROOM_FACTIONS = new Set([
  'wessex',
  'normandy',
  'mercia',
  'northumbria',
  'victory',
  'warrior',
  'dreadnought',
  'invincible',
]);
const ALLOWED_WARROOM_CALLSIGNS = ALLOWED_JOIN_CALLSIGNS;

function pickUniqueRoomCallsign(preferred, existingPupils, myId) {
  const taken = new Set(
    (existingPupils || [])
      .filter((p) => p && p.id !== myId && p.callsign)
      .map((p) => p.callsign),
  );
  if (preferred && ALLOWED_JOIN_CALLSIGNS.has(preferred) && !taken.has(preferred)) {
    return preferred;
  }
  const free = MASTER_CALLSIGN_POOL.find((c) => !taken.has(c));
  return free || preferred || MASTER_CALLSIGN_POOL[0];
}

const DAILY_CLOUD_XP_CAP = 150;
const CHESS_SCORING = { WIN: 3, DRAW: 2, PARTICIPATION: 1 };
const ALLOWED_CLUB_BOUNTIES = {
  b_pawn_mate: { id: 'b_pawn_mate', title: 'Humble Pawn Checkmate', icon: '♟️', pts: 4 },
  b_knight_fork: { id: 'b_knight_fork', title: 'Royal Knight Fork', icon: '🐴', pts: 3 },
  b_giant_slayer: { id: 'b_giant_slayer', title: 'Giant Slayer', icon: '🗡️', pts: 4 },
  b_castle_win: { id: 'b_castle_win', title: 'Fortress Commander', icon: '🏰', pts: 2 },
  b_twin_towers: { id: 'b_twin_towers', title: 'Twin Towers Survivor', icon: '♖', pts: 2 },
  b_double_queen: { id: 'b_double_queen', title: 'Double Queen Coronation', icon: '👑', pts: 3 },
  b_coach_buddy: { id: 'b_coach_buddy', title: 'Grandmaster Coach', icon: '🤝', pts: 3 },
  b_center_mate: { id: 'b_center_mate', title: 'Middle-of-the-Board Mate', icon: '🎯', pts: 3 },
};

function calculateClubPlayerPoints(p) {
  if (!p) return 0;
  return (
    (Number(p.won) || 0) * CHESS_SCORING.WIN +
    (Number(p.drawn) || 0) * CHESS_SCORING.DRAW +
    ((Number(p.lost) || 0) + (Number(p.byesReceived) || 0)) * CHESS_SCORING.PARTICIPATION +
    (Number(p.bonusPoints) || 0)
  );
}

function sortClubPlayersInPlace(players) {
  if (!Array.isArray(players) || players.length === 0) return;
  players.sort((a, b) => {
    const ptsDiff = calculateClubPlayerPoints(b) - calculateClubPlayerPoints(a);
    if (ptsDiff !== 0) return ptsDiff;
    const eloDiff = (Number(b.rating) || 1000) - (Number(a.rating) || 1000);
    if (eloDiff !== 0) return eloDiff;
    const winDiff = (Number(b.won) || 0) - (Number(a.won) || 0);
    if (winDiff !== 0) return winDiff;
    return String(a.name || '').localeCompare(String(b.name || ''));
  });
  players.forEach((p, idx) => {
    p.rank = idx + 1;
  });
}

function applyXpClaimToLiveClubState(liveData, claim) {
  if (!liveData || !Array.isArray(liveData.players) || !claim) {
    return { applied: false, housePtsAwarded: 0 };
  }
  const targetCallsign = String(claim.callsign || '').toLowerCase();
  const player = liveData.players.find(
    (p) =>
      p &&
      (p.id === claim.playerId ||
        (targetCallsign && String(p.name || '').toLowerCase() === targetCallsign)),
  );
  if (!player) return { applied: false, housePtsAwarded: 0 };

  const safeXp = Math.max(0, Number(claim.xp || 0));
  const extraDuelPts = Math.max(0, Number(claim.bonusHousePts || 0));
  const oldXp = Number(player.practiceXp || 0);
  const newXp = oldXp + safeXp;
  player.practiceXp = newXp;

  if (
    typeof claim.accuracyPct === 'number' &&
    claim.accuracyPct > (Number(player.bestAccuracy) || 0)
  ) {
    player.bestAccuracy = Math.round(claim.accuracyPct);
  }

  if (claim.botConquered && ALLOWED_BOT_IDS.has(claim.botConquered)) {
    if (
      !player.conqueredBots ||
      typeof player.conqueredBots !== 'object' ||
      Array.isArray(player.conqueredBots)
    ) {
      player.conqueredBots = {};
    }
    const prev = player.conqueredBots[claim.botConquered] || { wins: 0, bestAccuracy: 0 };
    player.conqueredBots[claim.botConquered] = {
      wins: (Number(prev.wins) || 0) + 1,
      bestAccuracy: Math.max(Number(prev.bestAccuracy) || 0, Number(claim.accuracyPct) || 0) || null,
    };
  }

  const milestonePts = Math.max(0, Math.floor(newXp / 100) - Math.floor(oldXp / 100));
  const housePtsAwarded = milestonePts + extraDuelPts;

  if (housePtsAwarded > 0) {
    player.bonusPoints = (Number(player.bonusPoints) || 0) + housePtsAwarded;
    if (!Array.isArray(liveData.matches)) liveData.matches = [];
    const bonusMatchId = `xp_b_${String(claim.claimId || Date.now()).replace(/[^a-zA-Z0-9_-]/g, '')}`;
    if (!liveData.matches.some((m) => m && m.id === bonusMatchId)) {
      const isDuelBonus = extraDuelPts > 0;
      liveData.matches.unshift({
        id: bonusMatchId,
        date: isDuelBonus ? 'Live 2-Laptop Online Duel Bonus' : 'Virtual Chess Practice Milestone',
        timestamp: Number(claim.createdAt) || Date.now(),
        round: isDuelBonus ? 'Live Online Duel + Practice Bonus' : '100 XP Practice Bonus',
        white: player.name,
        black: claim.opponentCallsign || 'Computer Coach',
        whiteId: player.id,
        whiteHouse: player.house,
        result: 'BONUS',
        bonusPoints: housePtsAwarded,
        opening: isDuelBonus ? 'Live Online Chess Duel' : 'Virtual Board Practice XP',
      });
    }
    sortClubPlayersInPlace(liveData.players);
  }

  liveData.syncedAt = Date.now();
  return { applied: true, housePtsAwarded, newXp };
}

function mergeMonotonicPracticeXpFromCloud(incoming, existing) {
  if (
    !incoming ||
    incoming.isIntentionalReset ||
    !Array.isArray(incoming.players) ||
    incoming.players.length === 0 ||
    !existing ||
    !Array.isArray(existing.players)
  ) {
    return;
  }

  const existingById = new Map(
    existing.players.filter((p) => p && p.id).map((p) => [p.id, p]),
  );

  if (!Array.isArray(incoming.matches)) incoming.matches = [];
  const incomingMatchIds = new Set(incoming.matches.map((m) => m && m.id).filter(Boolean));
  const missingBonusByPlayer = new Map();
  const missingOtbMatches = [];

  if (Array.isArray(existing.matches)) {
    for (const m of existing.matches) {
      if (!m || typeof m.id !== 'string' || incomingMatchIds.has(m.id)) continue;
      if (m.result === 'BONUS' && m.id.startsWith('xp_b_')) {
        incoming.matches.unshift(m);
        incomingMatchIds.add(m.id);
        if (m.whiteId) {
          missingBonusByPlayer.set(
            m.whiteId,
            (missingBonusByPlayer.get(m.whiteId) || 0) + (Number(m.bonusPoints) || 0),
          );
        }
      } else if (m.id.startsWith('otb_')) {
        incoming.matches.unshift(m);
        incomingMatchIds.add(m.id);
        missingOtbMatches.push(m);
      }
    }
  }

  let needsResort = false;
  const incomingById = new Map(incoming.players.filter((p) => p && p.id).map((p) => [p.id, p]));
  for (const m of missingOtbMatches) {
    const pw = m.whiteId ? incomingById.get(m.whiteId) : null;
    const pb = m.blackId ? incomingById.get(m.blackId) : null;
    if (pw) pw.games = (Number(pw.games) || 0) + 1;
    if (pb) pb.games = (Number(pb.games) || 0) + 1;
    if (m.result === '1-0') {
      if (pw) {
        pw.won = (Number(pw.won) || 0) + 1;
        pw.rating = (Number(pw.rating) || 1000) + 15;
      }
      if (pb) {
        pb.lost = (Number(pb.lost) || 0) + 1;
        pb.rating = Math.max(800, (Number(pb.rating) || 1000) - 15);
      }
    } else if (m.result === '0-1') {
      if (pb) {
        pb.won = (Number(pb.won) || 0) + 1;
        pb.rating = (Number(pb.rating) || 1000) + 15;
      }
      if (pw) {
        pw.lost = (Number(pw.lost) || 0) + 1;
        pw.rating = Math.max(800, (Number(pw.rating) || 1000) - 15);
      }
    } else {
      if (pw) pw.drawn = (Number(pw.drawn) || 0) + 1;
      if (pb) pb.drawn = (Number(pb.drawn) || 0) + 1;
    }
    needsResort = true;
  }
  for (const p of incoming.players) {
    if (!p || !p.id) continue;
    const prev = existingById.get(p.id);
    if (!prev) continue;

    if ((Number(prev.practiceXp) || 0) > (Number(p.practiceXp) || 0)) {
      p.practiceXp = Number(prev.practiceXp) || 0;
    }
    if ((Number(prev.bestAccuracy) || 0) > (Number(p.bestAccuracy) || 0)) {
      p.bestAccuracy = Number(prev.bestAccuracy) || 0;
    }
    if (prev.conqueredBots && typeof prev.conqueredBots === 'object' && !Array.isArray(prev.conqueredBots)) {
      const mergedBots =
        p.conqueredBots && typeof p.conqueredBots === 'object' && !Array.isArray(p.conqueredBots)
          ? { ...p.conqueredBots }
          : {};
      for (const [botId, stats] of Object.entries(prev.conqueredBots)) {
        const cur = mergedBots[botId] || { wins: 0, bestAccuracy: null };
        mergedBots[botId] = {
          wins: Math.max(Number(cur.wins) || 0, Number(stats?.wins) || 0),
          bestAccuracy:
            Math.max(Number(cur.bestAccuracy) || 0, Number(stats?.bestAccuracy) || 0) || null,
        };
      }
      p.conqueredBots = mergedBots;
    }

    const extraBonus = missingBonusByPlayer.get(p.id) || 0;
    if (extraBonus > 0) {
      p.bonusPoints = (Number(p.bonusPoints) || 0) + extraBonus;
      needsResort = true;
    }
  }

  if (needsResort) {
    sortClubPlayersInPlace(incoming.players);
  }
}
const DUEL_HOST_HEARTBEAT_TIMEOUT_MS = 45 * 1000; // Auto-close waiting lobby 45s after host closes tab/leaves
const DUEL_WAITING_MAX_TTL_MS = 5 * 60 * 1000; // Auto-close unjoined waiting lobby after 5 mins max
const DUEL_PLAYING_IDLE_TIMEOUT_MS = 12 * 60 * 1000; // Auto-close abandoned active game after 12 mins idle

function isDuelRoomExpiredOrAbandoned(room, now = Date.now()) {
  if (!room || room.status === 'closed' || room.status === 'abandoned') return true;
  if (room.status === 'waiting') {
    const createdAge = now - Number(room.createdAt || room.updatedAt || now);
    const lastHostSeen = Number(room.hostLastSeenAt || room.updatedAt || room.createdAt || now);
    if (createdAge > DUEL_WAITING_MAX_TTL_MS) return true;
    if (now - lastHostSeen > DUEL_HOST_HEARTBEAT_TIMEOUT_MS) return true;
  } else if (room.status === 'playing') {
    const lastSeen = Number(room.lastPlayerSeenAt || room.updatedAt || now);
    if (now - lastSeen > DUEL_PLAYING_IDLE_TIMEOUT_MS) return true;
  }
  return false;
}

function sanitizeLabel(str, maxLen = 48) {
  return String(str || '')
    .replace(/[<>"'`]/g, '')
    .trim()
    .slice(0, maxLen);
}

async function computeDigest(rawKey) {
  const input = SALT_PREFIX + String(rawKey || '').trim().toLowerCase();
  const data = new TextEncoder().encode(input);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function getAllowedDigestsFromEnv(env) {
  const digests = new Set(DEFAULT_STAFF_DIGESTS);
  const rawSources = [
    env?.STAFF_PASSKEY,
    env?.CHESS_TEACHER_PASSKEY,
    env?.MASTER_ADMIN_DIGESTS,
    env?.STAFF_PASSKEY_HASHES,
  ];
  for (const src of rawSources) {
    if (!src || !String(src).trim()) continue;
    const parts = String(src)
      .split(',')
      .map((k) => k.trim())
      .filter(Boolean);
    for (const part of parts) {
      if (/^[a-f0-9]{64}$/i.test(part)) {
        digests.add(part.toLowerCase());
      } else {
        digests.add(await computeDigest(part));
      }
    }
  }
  return Array.from(digests);
}

async function isAuthorizedHeader(rawHeader, env) {
  const trimmed = String(rawHeader || '').trim();
  if (!trimmed) return false;
  // Security: NEVER accept pre-computed `digest:` tokens directly because hashes can be
  // read from public client bundles. Always require the secret passkey preimage over HTTPS.
  if (trimmed.toLowerCase().startsWith('digest:')) return false;
  const allowed = await getAllowedDigestsFromEnv(env);
  const candidateDigest = await computeDigest(trimmed);
  return allowed.includes(candidateDigest);
}

function resolveAllowedOrigin(originHeader) {
  const origin = String(originHeader || '').trim();
  if (!origin) return 'https://historyrevisionhub.co.uk';
  if (
    origin === 'https://historyrevisionhub.co.uk' ||
    origin === 'https://www.historyrevisionhub.co.uk' ||
    origin === 'https://historyrevisionhub.com' ||
    /^https:\/\/[a-z0-9.-]*the-history-revision-hub\.pages\.dev$/i.test(origin) ||
    /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)
  ) {
    return origin;
  }
  return 'https://historyrevisionhub.co.uk';
}

function buildSecurityHeaders(originHeader) {
  return {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0',
    Pragma: 'no-cache',
    Expires: '0',
    'Surrogate-Control': 'no-store',
    'X-Robots-Tag': 'noindex, nofollow, noarchive, nosnippet',
    'Access-Control-Allow-Origin': resolveAllowedOrigin(originHeader),
    Vary: 'Origin',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, x-teacher-passkey',
  };
}

function slugifyRoom(rawRoom) {
  return String(rawRoom || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 48);
}

function scopedKey(prefix, rawRoom) {
  const slug = slugifyRoom(rawRoom);
  return slug ? `${prefix}__${slug}` : prefix;
}

function normalizeDuelCode(rawCode) {
  const clean = String(rawCode || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '');
  if (!/^[A-Z]{4,8}-\d{2,3}$/.test(clean)) return '';
  return clean;
}

function getKvStore(env) {
  if (!env) return null;
  if (env.CHESS_SYNC_KV && typeof env.CHESS_SYNC_KV.get === 'function') return env.CHESS_SYNC_KV;
  if (env.CHESS_KV && typeof env.CHESS_KV.get === 'function') return env.CHESS_KV;
  return null;
}

async function readStoreOrMemory(kv, key, fallbackVal) {
  let val = memoryFallbackMap.get(key) ?? fallbackVal;
  if (kv) {
    try {
      const kvVal = await kv.get(key, { type: 'json' });
      if (kvVal !== null && kvVal !== undefined) val = kvVal;
    } catch {
      // Fallback to memory
    }
  }
  return val;
}

async function writeStoreAndMemory(kv, key, value, ttlSeconds = 0) {
  memoryFallbackMap.set(key, value);
  if (kv) {
    try {
      const opts = ttlSeconds > 0 ? { expirationTtl: ttlSeconds } : undefined;
      await kv.put(key, JSON.stringify(value), opts);
    } catch {
      // Preserve in memory
    }
  }
}

function createInitialDuelBoard() {
  return [
    ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'],
    ['p', 'p', 'p', 'p', 'p', 'p', 'p', 'p'],
    ['.', '.', '.', '.', '.', '.', '.', '.'],
    ['.', '.', '.', '.', '.', '.', '.', '.'],
    ['.', '.', '.', '.', '.', '.', '.', '.'],
    ['.', '.', '.', '.', '.', '.', '.', '.'],
    ['P', 'P', 'P', 'P', 'P', 'P', 'P', 'P'],
    ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R'],
  ];
}

function computeDuelMaterialAdjudication(board) {
  const vals = { p: 1, n: 3, b: 3, r: 5, q: 9 };
  let whitePts = 0;
  let blackPts = 0;
  if (Array.isArray(board)) {
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const ch = board[r]?.[c];
        if (!ch || ch === '.') continue;
        const pts = vals[ch.toLowerCase()] || 0;
        if (ch === ch.toUpperCase()) whitePts += pts;
        else blackPts += pts;
      }
    }
  }
  const winner = whitePts > blackPts ? 'w' : blackPts > whitePts ? 'b' : 'draw';
  return {
    whitePts,
    blackPts,
    diff: Math.abs(whitePts - blackPts),
    winner,
  };
}

export async function handleChessSyncRequest(request, env, ctx = null) {
  const secHeaders = buildSecurityHeaders(request.headers.get('origin'));
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: secHeaders });
  }

  const urlObj = new URL(request.url);
  const roomParam = urlObj.searchParams.get('room') || urlObj.searchParams.get('school') || '';
  const actionParam = urlObj.searchParams.get('action') || '';
  const kv = getKvStore(env);

  const blobKey = scopedKey('live_session', roomParam);
  const xpBlobKey = scopedKey('xp_inbox', roomParam);
  const joinBlobKey = scopedKey('join_inbox', roomParam);
  const feedBlobKey = scopedKey('club_feed', roomParam);
  const botBlobKey = scopedKey('bot_stats', roomParam);
  const activeDuelsKey = scopedKey('active_duels', roomParam);
  const clubSessionKey = scopedKey('club_session', roomParam);
  const siegeBoardKey = scopedKey('siege_leaderboard_v1', roomParam);
  const recallBoardKey = scopedKey('recall_leaderboard_v1', roomParam);
  const schoolBoardKey = scopedKey('school_rankings_v1', roomParam);
  const podiumAudioKey = scopedKey('school_podium_audio_v1', roomParam);
  const podiumAudioLockKey = scopedKey('school_podium_audio_lock_v1', roomParam);

  const PODIUM_COOLDOWN_MS = 45 * 60 * 1000;
  const PODIUM_MAX_AUTO_PER_DAY = 4;
  const PODIUM_ANGLES = [
    {
      name: 'The Hidden Link',
      instruction:
        'Find one genuine, surprising historical theme that connects all of these podium figures or roles (such as crisis leadership, survival under pressure, propaganda, reform, or courage) and weave them together around that single thread.',
    },
    {
      name: 'Across the Centuries',
      instruction:
        'Highlight the chronological span from the earliest figure or role on the podium to the latest, contrasting how their historical worlds changed while linking their ambitions or challenges.',
    },
    {
      name: 'If They Shared a Room',
      instruction:
        'Briefly imagine these podium figures meeting across time: note one sharp, historically grounded thing they would agree or clash on, without sounding cartoonish or breaking documentary dignity.',
    },
    {
      name: 'Under Pressure',
      instruction:
        'Connect the podium through the decisive turning-point dilemmas each figure or role faced, showing how history turns on high-stakes choices rather than reciting biography summaries.',
    },
  ];
  const PODIUM_VOICES = [
    {
      id: 'voice_inkr8t8ddbka',
      style: 'warm, clear, unhurried British history teacher and documentary narrator',
    },
    {
      id: 'voice_tczb0ecz48f4',
      style: 'warm, clear, unhurried British history teacher and documentary narrator',
    },
  ];

  function sanitizePodiumAudioForPublic(pa) {
    if (!pa || typeof pa !== 'object') return null;
    return {
      id: String(pa.id || ''),
      topThreeKey: String(pa.topThreeKey || ''),
      callsigns: Array.isArray(pa.callsigns) ? pa.callsigns.slice(0, 3) : [],
      transcript: String(pa.transcript || ''),
      updatedAt: Number(pa.updatedAt || 0),
      hasAudio: Boolean(pa.hasAudio && pa.id),
    };
  }

  function decodeBase64ToBytes(b64) {
    const bin = atob(b64);
    const len = bin.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    return bytes;
  }

  async function maybeGenerateTopThreeAudio(board, { force = false } = {}) {
    const apiKey = String(env?.GEMINI_API_KEY || '').trim();
    if (!apiKey || !board || !Array.isArray(board.entries)) return null;

    const top3 = [...board.entries]
      .filter((e) => e && e.callsign && (Number(e.seasonPts) || 0) > 0)
      .sort((a, b) => (Number(b.seasonPts) || 0) - (Number(a.seasonPts) || 0))
      .slice(0, 3);
    if (top3.length < 2) return null;
    // Never generate podium commentary if any of the top 3 scholars is in Stealth Mode
    if (top3.some((e) => Boolean(e?.stealth))) return null;

    const topThreeKey = top3.map((e) => e.callsign).join('|');
    const prevMeta = board.podiumAudio || {};
    const prevUpdatedAt = Number(prevMeta.updatedAt || 0);
    const todayStr = new Date().toISOString().slice(0, 10);
    const prevDailyCount = prevMeta.dailyDate === todayStr ? Number(prevMeta.dailyCount || 0) : 0;

    if (!force) {
      if (topThreeKey === prevMeta.topThreeKey) return null;
      if (prevUpdatedAt > 0 && Date.now() - prevUpdatedAt < PODIUM_COOLDOWN_MS) return null;
      if (prevDailyCount >= PODIUM_MAX_AUTO_PER_DAY) return null;
      const lockBox = await readStoreOrMemory(kv, podiumAudioLockKey, null);
      if (Number(lockBox?.until || 0) > Date.now()) return null;
      await writeStoreAndMemory(kv, podiumAudioLockKey, { until: Date.now() + 120_000 }, 120);
    }

    const prevCursors =
      prevMeta.factCursorByCallsign && typeof prevMeta.factCursorByCallsign === 'object'
        ? { ...prevMeta.factCursorByCallsign }
        : {};
    const nextCursors = { ...prevCursors };

    const spotlightPayload = top3.map((e, idx) => {
      const place = idx === 0 ? 'first place' : idx === 1 ? 'second place' : 'third place';
      const info = CALLSIGN_AUDIO_FACTS[e.callsign] || { era: '', dates: '', facts: [] };
      const facts = Array.isArray(info.facts) && info.facts.length > 0 ? info.facts : [];
      const prevCursor = typeof prevCursors[e.callsign] === 'number' ? prevCursors[e.callsign] : -1;
      const nextCursor = facts.length > 0 ? (prevCursor + 1) % facts.length : 0;
      nextCursors[e.callsign] = nextCursor;
      return {
        place,
        callsign: e.callsign,
        era: info.era || '',
        dates: info.dates || '',
        historicalAnchor: facts[nextCursor] || '',
      };
    });

    const nextAngleIdx =
      typeof prevMeta.angleIndex === 'number'
        ? (prevMeta.angleIndex + 1) % PODIUM_ANGLES.length
        : 0;
    const angle = PODIUM_ANGLES[nextAngleIdx];

    const scriptPrompt = `Write a short, engaging British BBC Radio 4-style historical crossover bulletin (strictly 60 to 75 words total) celebrating the current top ${top3.length} academic revision podium.

CREATIVE ANGLE (${angle.name}):
${angle.instruction}

STRICT RULES:
1. Third-person documentary narrator voice only — warm, curious, and historically accurate.
2. NEVER mention point totals, scores, numbers of points, hashtags (#), abbreviations like "pts" or "Y10", House names, emojis, or narrator/voice credits.
3. Announce each callsign naturally by rank ("first place", "second place", "third place") and spell out years naturally for broadcast speech (e.g. "nineteen twenty-three").
4. DO NOT list three separate mini-biographies or copy the \`historicalAnchor\` sentences verbatim. Instead, connect the ${top3.length} figures/roles to EACH OTHER in one flowing, surprising historical reflection.
5. Keep every historical claim strictly factual and grounded in their real eras.

CURRENT PODIUM:
${JSON.stringify(spotlightPayload, null, 2)}

Return ONLY the spoken script text with no quotes or markdown.`;

    let transcript = '';
    try {
      const scriptRes = await fetch(
        'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',
        {
          method: 'POST',
          headers: {
            'x-goog-api-key': apiKey,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: scriptPrompt }] }],
            generationConfig: { temperature: 0.35, maxOutputTokens: 220 },
          }),
        },
      );
      if (!scriptRes.ok) return null;
      const scriptJson = await scriptRes.json();
      transcript = String(scriptJson?.candidates?.[0]?.content?.parts?.[0]?.text || '')
        .replace(/#(\d+)/g, '$1')
        .replace(/\s+/g, ' ')
        .trim();
    } catch {
      return null;
    }
    if (!transcript) return null;

    const nextVoiceIdx = ((Number(prevMeta.voiceIndex) || 0) + 1) % PODIUM_VOICES.length;
    const voice = PODIUM_VOICES[nextVoiceIdx];

    let audioBase64 = '';
    for (const modelName of ['gemini-3.8-flash-lite-tts', 'gemini-3.8-flash-tts']) {
      try {
        const ttsRes = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
          method: 'POST',
          headers: {
            'x-goog-api-key': apiKey,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: modelName,
            store: false,
            input: [
              {
                type: 'user_input',
                content: [
                  {
                    type: 'text',
                    text: `${transcript} <short pause>`,
                    annotations: [{ type: 'speech_metadata', style: voice.style }],
                  },
                ],
              },
            ],
            response_format: { type: 'audio' },
            generation_config: {
              speech_config: [{ voice: voice.id }],
            },
          }),
        });
        if (!ttsRes.ok) continue;
        const ttsJson = await ttsRes.json();
        const audioPart = (ttsJson.steps || [])
          .filter((s) => s.type === 'model_output')
          .flatMap((s) => s.content || [])
          .filter((c) => c.type === 'audio')
          .pop();
        if (audioPart?.data) {
          audioBase64 = audioPart.data;
          break;
        }
      } catch {
        // try next TTS model
      }
    }

    if (!audioBase64) return null;

    const nowTs = Date.now();
    const audioId = `pa_${nowTs}`;
    await writeStoreAndMemory(kv, podiumAudioKey, {
      id: audioId,
      mimeType: 'audio/wav',
      dataBase64: audioBase64,
      updatedAt: nowTs,
    });

    const podiumAudio = {
      id: audioId,
      topThreeKey,
      callsigns: top3.map((e) => e.callsign),
      transcript,
      updatedAt: nowTs,
      dailyDate: todayStr,
      dailyCount: force ? prevDailyCount : prevDailyCount + 1,
      voiceIndex: nextVoiceIdx,
      angleIndex: nextAngleIdx,
      angleName: angle.name,
      factCursorByCallsign: nextCursors,
      hasAudio: true,
    };

    const latestBoard = await readAndNormalizeSchoolBoard();
    await writeStoreAndMemory(kv, schoolBoardKey, {
      ...latestBoard,
      podiumAudio,
    });
    return podiumAudio;
  }

  function maybePullCivilWarRope(clubSession, { house, pts = 3, label = '', allianceOverride = null }) {
    if (!clubSession || clubSession.activeMode !== 'civilwar' || !clubSession.civilWar) {
      return false;
    }
    const cw = clubSession.civilWar;
    const teamA = Array.isArray(cw.teamA) ? cw.teamA : ['victory', 'dreadnought'];
    const teamB = Array.isArray(cw.teamB) ? cw.teamB : ['warrior', 'invincible'];
    const recent = Array.isArray(cw.recentEvents) ? [...cw.recentEvents] : [];
    const safePts = Math.max(1, Math.min(10, Math.round(Number(pts) || 1)));

    if (allianceOverride === 'draw') {
      cw.scoreA = (Number(cw.scoreA) || 0) + 1;
      cw.scoreB = (Number(cw.scoreB) || 0) + 1;
      recent.unshift({
        id: `cw_ev_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        label: label || 'Draw (+1 each)',
        house: house || 'victory',
        alliance: 'draw',
        pts: 1,
        at: Date.now(),
      });
    } else if (allianceOverride === 'A' || (house && teamA.includes(house))) {
      cw.scoreA = (Number(cw.scoreA) || 0) + safePts;
      recent.unshift({
        id: `cw_ev_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        label: label || 'Fleet Alliance Point',
        house: house || teamA[0],
        alliance: 'A',
        pts: safePts,
        at: Date.now(),
      });
    } else if (allianceOverride === 'B' || (house && teamB.includes(house))) {
      cw.scoreB = (Number(cw.scoreB) || 0) + safePts;
      recent.unshift({
        id: `cw_ev_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        label: label || 'Iron Alliance Point',
        house: house || teamB[0],
        alliance: 'B',
        pts: safePts,
        at: Date.now(),
      });
    } else {
      return false;
    }

    cw.recentEvents = recent.slice(0, 14);
    clubSession.updatedAt = Date.now();
    return true;
  }

  function computeCurrentMondayIso(d = new Date()) {
    const dow = d.getUTCDay() || 7;
    const mon = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - dow + 1));
    return mon.toISOString().slice(0, 10);
  }

  // Automatic 15 August UTC academic-year boundary (e.g. "2026-27" from 2026-08-15 through 2027-08-14)
  function computeAcademicYearKey(d = new Date()) {
    const y = d.getUTCFullYear();
    const m = d.getUTCMonth(); // 0-indexed: 7 = August
    const day = d.getUTCDate();
    const startYear = m > 7 || (m === 7 && day >= 15) ? y : y - 1;
    const endTwoDigit = String((startYear + 1) % 100).padStart(2, '0');
    return `${startYear}-${endTwoDigit}`;
  }

  function advanceYearGroupOneStep(yg) {
    const map = {
      Y3: 'Y4',
      Y4: 'Y5',
      Y5: 'Y6',
      Y6: 'Y7',
      Y7: 'Y8',
      Y8: 'Y9',
      Y9: 'Y10',
      Y10: 'Y11',
      Y11: 'GRADUATED',
    };
    return map[yg] || 'GRADUATED';
  }

  function computePassportSlotKey(callsign, yearGroup) {
    return `cs:${String(callsign || '').trim().toLowerCase()}::${yearGroup}`;
  }

  function performYearUpPromotion(board, targetAcademicYear, currentWeekKey) {
    const prevEntries = Array.isArray(board.entries) ? board.entries : [];
    const prevAlumni = Array.isArray(board.alumniHall) ? board.alumniHall : [];

    const graduatedY11 = prevEntries
      .filter((e) => e && e.yearGroup === 'Y11')
      .map((e) => {
        const curAcademic =
          (Number(e.blitzPts) || 0) +
          (Number(e.siegePts) || 0) +
          (Number(e.quizPts) || 0) +
          (Number(e.studyPts) || 0) +
          (Number(e.readingPts) || 0);
        const curPts = curAcademic > 0 ? curAcademic : Math.max(0, (Number(e.seasonPts) || 0) - (Number(e.chessPts) || 0));
        const finalYearPts = (Number(e.bankedYearPts) || 0) + curPts;
        return { ...e, _finalYearPts: finalYearPts };
      })
      .sort((a, b) => b._finalYearPts - a._finalYearPts)
      .slice(0, 10)
      .map((e) => ({
        callsign: e.callsign || 'Historical Scholar',
        house: e.house || 'victory',
        seasonPts: e._finalYearPts,
        careerPts: (Number(e.bankedCareerPts) || 0) + Math.max(0, (Number(e.seasonPts) || 0)),
        halfTermWins: Number(e.halfTermWins) || 0,
        relicsCount: Number(e.relicsCount) || 0,
        stealth: Boolean(e.stealth),
        graduatedYear: board.academicYear || targetAcademicYear,
      }));

    const promotedEntries = [];
    for (const item of prevEntries) {
      if (!item || !item.callsign) continue;
      const nextYg = advanceYearGroupOneStep(item.yearGroup);
      if (nextYg === 'GRADUATED') continue; // Frees all outgoing Y11 Callsigns!
      const nextSlot = computePassportSlotKey(item.callsign, nextYg);
      const { initials: _dropInit, ...cleanItem } = item;
      const prevAcademic =
        (Number(item.blitzPts) || 0) +
        (Number(item.siegePts) || 0) +
        (Number(item.quizPts) || 0) +
        (Number(item.studyPts) || 0) +
        (Number(item.readingPts) || 0);
      const foldedPts = prevAcademic > 0 ? prevAcademic : Math.max(0, (Number(item.seasonPts) || 0) - (Number(item.chessPts) || 0));
      promotedEntries.push({
        ...cleanItem,
        yearGroup: nextYg,
        slotKey: nextSlot,
        seasonPts: 0,
        weeklyPts: 0,
        bankedYearPts: 0,
        bankedYearQuizzes: 0,
        bankedYearStories: 0,
        bankedCareerPts: (Number(item.bankedCareerPts) || 0) + foldedPts,
        halfTermWins: Number(item.halfTermWins) || 0,
        yearGroupWins: Number(item.yearGroupWins) || 0,
        blitzPts: 0,
        siegePts: 0,
        quizPts: 0,
        quizzesCompleted: 0,
        studyPts: 0,
        lessonsRead: 0,
        readingPts: 0,
        storiesCompleted: 0,
        chessPts: 0,
        stealth: Boolean(item.stealth),
        relicIds: [],
        relicsCount: 0,
        updatedAt: Date.now(),
      });
    }

    return {
      academicYear: targetAcademicYear,
      weekKey: currentWeekKey,
      rebalanceVersion: 5,
      entries: promotedEntries,
      houseTotals: { victory: 0, warrior: 0, dreadnought: 0, invincible: 0 },
      studyDailyLedger: {},
      quizDailyLedger: {},
      readingStoryLedger: {},
      readingDailyLedger: {},
      chessClaimWindowUntil: 0,
      alumniHall: [...graduatedY11, ...prevAlumni].slice(0, 20),
      updatedAt: Date.now(),
    };
  }

  const SCHOOL_V2_SCORE_OVERRIDES = {
    'marie curie': { siegePts: 0, blitzPts: 0, quizPts: 380, quizzesCompleted: 19, studyPts: 165, lessonsRead: 11, runs: 19 },
    'the camp david mediator': { siegePts: 360, blitzPts: 0, quizPts: 0, quizzesCompleted: 0, studyPts: 0, lessonsRead: 0, runs: 5 },
    'red cloud': { siegePts: 150, blitzPts: 0, quizPts: 60, quizzesCompleted: 3, studyPts: 45, lessonsRead: 3, runs: 5 },
    'the helsinki accord envoy': { siegePts: 210, blitzPts: 0, quizPts: 0, quizzesCompleted: 0, studyPts: 0, lessonsRead: 0, runs: 3 },
    'the little rock nine': { siegePts: 90, blitzPts: 0, quizPts: 30, quizzesCompleted: 2, studyPts: 15, lessonsRead: 1, runs: 3 },
    'john snow': { siegePts: 60, blitzPts: 0, quizPts: 0, quizzesCompleted: 0, studyPts: 0, lessonsRead: 0, runs: 1 },
    'the golden stresemann': { siegePts: 0, blitzPts: 0, quizPts: 45, quizzesCompleted: 2, studyPts: 15, lessonsRead: 1, runs: 2 },
    'u thant': { siegePts: 0, blitzPts: 0, quizPts: 0, quizzesCompleted: 0, studyPts: 45, lessonsRead: 3, runs: 0 },
    'sir francis drake': { siegePts: 0, blitzPts: 0, quizPts: 25, quizzesCompleted: 1, studyPts: 15, lessonsRead: 1, runs: 1 },
    'octavia hill': { siegePts: 0, blitzPts: 0, quizPts: 0, quizzesCompleted: 0, studyPts: 30, lessonsRead: 2, runs: 0 },
    'queen elizabeth i': { siegePts: 0, blitzPts: 0, quizPts: 0, quizzesCompleted: 0, studyPts: 15, lessonsRead: 1, runs: 0 },
    'robert dudley': { siegePts: 0, blitzPts: 0, quizPts: 0, quizzesCompleted: 0, studyPts: 15, lessonsRead: 1, runs: 0 },
  };

  const SIEGE_V2_SCORE_OVERRIDES = {
    'the camp david mediator': 360,
    'the helsinki accord envoy': 210,
    'red cloud': 150,
    'the little rock nine': 90,
    'john snow': 60,
  };

  const SCHOOL_V3_CATCHUP_DELTAS = {
    'marie curie': { addQuiz: 0, addQuizzesCompleted: 0, addStudy: 5, addLessonsRead: 0 },
    'red cloud': { addQuiz: 40, addQuizzesCompleted: 4, addStudy: 5, addLessonsRead: 0 },
    'elizabeth fry': { addQuiz: 75, addQuizzesCompleted: 5, addStudy: 0, addLessonsRead: 0 },
    'robert dudley': { addQuiz: 0, addQuizzesCompleted: 0, addStudy: 20, addLessonsRead: 1 },
    'the golden stresemann': { addQuiz: 0, addQuizzesCompleted: 0, addStudy: 5, addLessonsRead: 0 },
  };

  async function readAndNormalizeSchoolBoard() {
    const currentAcadYear = computeAcademicYearKey();
    const currentWeekKey = computeCurrentMondayIso();
    let board = await readStoreOrMemory(kv, schoolBoardKey, {
      academicYear: currentAcadYear,
      weekKey: currentWeekKey,
      rebalanceVersion: 5,
      entries: [],
      houseTotals: { victory: 0, warrior: 0, dreadnought: 0, invincible: 0 },
      alumniHall: [],
      updatedAt: 0,
    });

    let dirty = false;
    if (!board.academicYear) {
      board = { ...board, academicYear: currentAcadYear };
      dirty = true;
    } else if (board.academicYear !== currentAcadYear) {
      // Automatic August 15th Rollover: graduate Y11 (freeing names) & move Y3..Y10 up +1 year!
      board = performYearUpPromotion(board, currentAcadYear, currentWeekKey);
      dirty = true;
    }

    if ((Number(board.rebalanceVersion) || 0) < 2) {
      const migratedEntries = (Array.isArray(board.entries) ? board.entries : []).map((e) => {
        if (!e || !e.callsign) return e;
        const lower = String(e.callsign).trim().toLowerCase();
        const ov = SCHOOL_V2_SCORE_OVERRIDES[lower];
        if (ov) {
          const total = ov.siegePts + ov.blitzPts + ov.quizPts + ov.studyPts;
          return {
            ...e,
            siegePts: ov.siegePts,
            blitzPts: ov.blitzPts,
            quizPts: ov.quizPts,
            quizzesCompleted: ov.quizzesCompleted,
            studyPts: ov.studyPts,
            lessonsRead: ov.lessonsRead,
            runs: ov.runs,
            seasonPts: total,
            weeklyPts: total,
          };
        }
        const prevSiege = Number(e.siegePts) || 0;
        const prevBlitz = Number(e.blitzPts) || 0;
        const prevQuiz = Number(e.quizPts) || 0;
        const lessons = Number(e.lessonsRead) || 0;
        const nextSiege = prevSiege > 0 ? Math.max(15, Math.round((prevSiege / 7.5) / 5) * 5) : 0;
        const nextBlitz = prevBlitz > 0 ? Math.max(10, Math.round((prevBlitz / 8) / 5) * 5) : 0;
        const nextStudy = Math.max(Number(e.studyPts) || 0, lessons * 15);
        const total = nextSiege + nextBlitz + prevQuiz + nextStudy;
        return {
          ...e,
          siegePts: nextSiege,
          blitzPts: nextBlitz,
          studyPts: nextStudy,
          seasonPts: total,
          weeklyPts: total,
        };
      });
      migratedEntries.sort(
        (a, b) =>
          (Number(b?.seasonPts) || 0) - (Number(a?.seasonPts) || 0) ||
          (Number(b?.chessPts) || 0) - (Number(a?.chessPts) || 0) ||
          (Number(b?.updatedAt) || 0) - (Number(a?.updatedAt) || 0),
      );
      board = {
        ...board,
        rebalanceVersion: 2,
        entries: migratedEntries,
        houseTotals: { invincible: 20, warrior: 13, victory: 8, dreadnought: 2 },
        quizDailyLedger: {},
        updatedAt: Date.now(),
      };
      dirty = true;
    }

    if ((Number(board.rebalanceVersion) || 0) < 3) {
      const todayIso = new Date().toISOString().slice(0, 10);
      const nextQuizLedger =
        board.quizDailyLedger && typeof board.quizDailyLedger === 'object'
          ? { ...board.quizDailyLedger }
          : {};
      const v3Entries = (Array.isArray(board.entries) ? board.entries : []).map((e) => {
        if (!e || !e.callsign) return e;
        const lower = String(e.callsign).trim().toLowerCase();
        const explicitDelta = SCHOOL_V3_CATCHUP_DELTAS[lower];
        const ledgerKey = `${todayIso}:${lower}`;
        const ledgerRec = nextQuizLedger[ledgerKey];

        let addQuiz = explicitDelta?.addQuiz || 0;
        let addQuizzesCompleted = explicitDelta?.addQuizzesCompleted || 0;
        const addStudy = explicitDelta?.addStudy || 0;
        const addLessonsRead = explicitDelta?.addLessonsRead || 0;

        // Catch any scholar who hit the 200-pt wall right during deploy
        if (!explicitDelta && ledgerRec && Number(ledgerRec.pts) >= 200) {
          const sessCount = Array.isArray(ledgerRec.sessions) ? ledgerRec.sessions.length : 0;
          if (sessCount > 8) {
            const extraRounds = sessCount - 8;
            addQuiz = Math.min(100, extraRounds * 15);
            addQuizzesCompleted = extraRounds;
          }
        }

        if (addQuiz === 0 && addStudy === 0 && addQuizzesCompleted === 0 && addLessonsRead === 0) {
          return e;
        }

        if (ledgerRec && addQuiz > 0) {
          const nextPts = Math.min(300, (Number(ledgerRec.pts) || 0) + addQuiz);
          nextQuizLedger[ledgerKey] = {
            ...ledgerRec,
            pts: nextPts,
            quizPts: nextPts,
            arcadePts: Number(ledgerRec.arcadePts) || 0,
          };
        }

        const nextQuizPts = (Number(e.quizPts) || 0) + addQuiz;
        const nextStudyPts = (Number(e.studyPts) || 0) + addStudy;
        const nextSiegePts = Number(e.siegePts) || 0;
        const nextBlitzPts = Number(e.blitzPts) || 0;
        const nextTotal = nextSiegePts + nextBlitzPts + nextQuizPts + nextStudyPts;

        return {
          ...e,
          quizPts: nextQuizPts,
          quizzesCompleted: (Number(e.quizzesCompleted) || 0) + addQuizzesCompleted,
          studyPts: nextStudyPts,
          lessonsRead: (Number(e.lessonsRead) || 0) + addLessonsRead,
          seasonPts: nextTotal,
          weeklyPts: (Number(e.weeklyPts) || 0) + addQuiz + addStudy,
        };
      });

      v3Entries.sort(
        (a, b) =>
          (Number(b?.seasonPts) || 0) - (Number(a?.seasonPts) || 0) ||
          (Number(b?.chessPts) || 0) - (Number(a?.chessPts) || 0) ||
          (Number(b?.updatedAt) || 0) - (Number(a?.updatedAt) || 0),
      );

      const prevHouses = board.houseTotals || {};
      board = {
        ...board,
        rebalanceVersion: 3,
        entries: v3Entries,
        quizDailyLedger: nextQuizLedger,
        houseTotals: {
          victory: Number(prevHouses.victory) || 0,
          warrior: (Number(prevHouses.warrior) || 0) + 1,
          dreadnought: Number(prevHouses.dreadnought) || 0,
          invincible: (Number(prevHouses.invincible) || 0) + 1,
        },
        updatedAt: Date.now(),
      };
      dirty = true;
    }

    if ((Number(board.rebalanceVersion) || 0) < 4) {
      const liveChess = await readStoreOrMemory(kv, blobKey, null);
      const chessPlayers = Array.isArray(liveChess?.players) ? liveChess.players : [];
      const v4Entries = Array.isArray(board.entries) ? [...board.entries] : [];

      for (const cp of chessPlayers) {
        if (!cp) continue;
        const cpName = String(cp.name || cp.callsign || '').trim();
        const cpXp = Math.max(0, Math.round(Number(cp.practiceXp) || 0));
        if (!cpName || cpXp <= 0 || !ALLOWED_JOIN_CALLSIGNS.has(cpName)) continue;

        const lower = cpName.toLowerCase();
        const idx = v4Entries.findIndex(
          (e) => e && e.callsign && String(e.callsign).trim().toLowerCase() === lower,
        );
        if (idx >= 0) {
          const prev = v4Entries[idx];
          const nextChessPts = Math.max(Number(prev.chessPts) || 0, cpXp);
          if (nextChessPts !== (Number(prev.chessPts) || 0)) {
            v4Entries[idx] = {
              ...prev,
              chessPts: nextChessPts,
              updatedAt: Date.now(),
            };
          }
        } else {
          const cpHouse = ALLOWED_HOUSES.has(String(cp.house || '').toLowerCase())
            ? String(cp.house).toLowerCase()
            : 'victory';
          v4Entries.push({
            id: `sr_ch_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            slotKey: `cs:${lower}::UNSET`,
            pinHash: '',
            callsign: cpName,
            house: cpHouse,
            yearGroup: 'Y9',
            seasonPts: 0,
            weeklyPts: 0,
            blitzPts: 0,
            siegePts: 0,
            quizPts: 0,
            quizzesCompleted: 0,
            studyPts: 0,
            lessonsRead: 0,
            chessPts: cpXp,
            runs: 1,
            createdAt: Date.now(),
            updatedAt: Date.now(),
          });
        }
      }

      v4Entries.sort(
        (a, b) =>
          (Number(b?.seasonPts) || 0) - (Number(a?.seasonPts) || 0) ||
          (Number(b?.chessPts) || 0) - (Number(a?.chessPts) || 0) ||
          (Number(b?.updatedAt) || 0) - (Number(a?.updatedAt) || 0),
      );

      board = {
        ...board,
        rebalanceVersion: 4,
        entries: v4Entries,
        updatedAt: Date.now(),
      };
      dirty = true;
    }

    if ((Number(board.rebalanceVersion) || 0) < 5) {
      const isPurgedHandle = (val) => String(val || '').trim().toLowerCase() === 'sophie scholl';
      const v5Entries = (Array.isArray(board.entries) ? board.entries : []).filter(
        (e) => e && !isPurgedHandle(e.callsign),
      );
      const v5Alumni = (Array.isArray(board.alumniHall) ? board.alumniHall : []).filter(
        (a) => a && !isPurgedHandle(a.callsign),
      );

      try {
        const liveChess = await readStoreOrMemory(kv, blobKey, null);
        if (liveChess && Array.isArray(liveChess.players)) {
          const filteredPlayers = liveChess.players.filter(
            (p) => p && !isPurgedHandle(p.name) && !isPurgedHandle(p.callsign),
          );
          if (filteredPlayers.length !== liveChess.players.length) {
            await writeStoreAndMemory(kv, blobKey, {
              ...liveChess,
              players: filteredPlayers,
              updatedAt: Date.now(),
            });
          }
        }
      } catch (_) {}

      board = {
        ...board,
        rebalanceVersion: 5,
        entries: v5Entries,
        alumniHall: v5Alumni,
        updatedAt: Date.now(),
      };
      dirty = true;
    }

    if (board.weekKey !== currentWeekKey) {
      board = {
        ...board,
        weekKey: currentWeekKey,
        entries: (Array.isArray(board.entries) ? board.entries : []).map((e) => ({
          ...e,
          weeklyPts: 0,
        })),
        updatedAt: Date.now(),
      };
      dirty = true;
    }

    if (dirty) {
      await writeStoreAndMemory(kv, schoolBoardKey, board);
    }
    return board;
  }

  async function resolveAcceptedSubmissionCallsign(rawCallsign, boardOverride = null) {
    const trimmed = String(rawCallsign || '').trim();
    if (!trimmed || trimmed.toLowerCase() === 'sophie scholl') return '';
    if (ALLOWED_JOIN_CALLSIGNS.has(trimmed)) return trimmed;
    const b = boardOverride || (await readAndNormalizeSchoolBoard());
    const lower = trimmed.toLowerCase();
    const match = (Array.isArray(b?.entries) ? b.entries : []).find(
      (e) => e && e.callsign && String(e.callsign).trim().toLowerCase() === lower,
    );
    return match ? String(match.callsign).trim() : '';
  }

  async function readAndNormalizeSiegeBoard() {
    let sBoard = await readStoreOrMemory(kv, siegeBoardKey, {
      rebalanceVersion: 3,
      entries: [],
      houseTotals: { victory: 0, warrior: 0, dreadnought: 0, invincible: 0 },
      dailyRuns: {},
      updatedAt: 0,
    });
    let dirty = false;
    if ((Number(sBoard.rebalanceVersion) || 0) < 2) {
      const migrated = (Array.isArray(sBoard.entries) ? sBoard.entries : [])
        .map((e) => {
          if (!e) return e;
          const lower = String(e.callsign || '').trim().toLowerCase();
          const prevPts = Number(e.seasonPts ?? e.score) || 0;
          const nextPts =
            SIEGE_V2_SCORE_OVERRIDES[lower] ??
            (prevPts > 0 ? Math.max(15, Math.round((prevPts / 7.5) / 5) * 5) : 0);
          return {
            ...e,
            seasonPts: nextPts,
            score: nextPts,
          };
        })
        .sort((a, b) => (b.seasonPts || b.score || 0) - (a.seasonPts || a.score || 0) || b.wave - a.wave);
      sBoard = {
        ...sBoard,
        rebalanceVersion: 2,
        entries: migrated,
        houseTotals: { victory: 8, invincible: 12, warrior: 0, dreadnought: 0 },
        updatedAt: Date.now(),
      };
      dirty = true;
    }

    // v3: Merge any duplicate Siege rows split by a PIN reset (deduplicate by Callsign)
    if ((Number(sBoard.rebalanceVersion) || 0) < 3) {
      const byKey = new Map();
      for (const raw of Array.isArray(sBoard.entries) ? sBoard.entries : []) {
        if (!raw) continue;
        const lower = String(raw.callsign || '').trim().toLowerCase();
        const key = lower || String(raw.pinTag || raw.id || '');
        if (!key) continue;
        const prev = byKey.get(key);
        if (!prev) {
          byKey.set(key, { ...raw });
        } else {
          const rawIsNewer = (Number(raw.updatedAt) || 0) >= (Number(prev.updatedAt) || 0);
          const mergedPts = (Number(prev.seasonPts ?? prev.score) || 0) + (Number(raw.seasonPts ?? raw.score) || 0);
          byKey.set(key, {
            ...(rawIsNewer ? raw : prev),
            id: rawIsNewer ? raw.id : prev.id,
            pinTag: rawIsNewer ? raw.pinTag || prev.pinTag : prev.pinTag || raw.pinTag,
            callsign: raw.callsign || prev.callsign,
            house: rawIsNewer ? raw.house || prev.house : prev.house || raw.house,
            yearGroup: rawIsNewer ? raw.yearGroup || prev.yearGroup : prev.yearGroup || raw.yearGroup,
            seasonPts: mergedPts,
            score: mergedPts,
            bestScore: Math.max(Number(prev.bestScore) || 0, Number(raw.bestScore) || 0),
            wave: Math.max(Number(prev.wave) || 1, Number(raw.wave) || 1),
            runs: (Number(prev.runs) || 1) + (Number(raw.runs) || 1),
            accuracy: Math.max(Number(prev.accuracy) || 0, Number(raw.accuracy) || 0),
            unitId: (rawIsNewer ? raw.unitId : prev.unitId) || prev.unitId || raw.unitId || '',
            createdAt: Math.min(Number(prev.createdAt) || Date.now(), Number(raw.createdAt) || Date.now()),
            updatedAt: Math.max(Number(prev.updatedAt) || 0, Number(raw.updatedAt) || 0),
          });
        }
      }
      const deduped = Array.from(byKey.values()).sort(
        (a, b) => (b.seasonPts || b.score || 0) - (a.seasonPts || a.score || 0) || (b.wave || 0) - (a.wave || 0),
      );
      sBoard = {
        ...sBoard,
        rebalanceVersion: 3,
        entries: deduped,
        updatedAt: Date.now(),
      };
      dirty = true;
    }

    if (dirty) {
      await writeStoreAndMemory(kv, siegeBoardKey, sBoard);
    }
    return sBoard;
  }

  function resolvePointsFreezeState(board) {
    const mode = String(board?.pointsFreezeMode || 'open').trim().toLowerCase();
    const freezeAt = Number(board?.pointsFreezeAt) > 0 ? Number(board.pointsFreezeAt) : 0;
    if (mode === 'frozen') {
      return { isFrozen: true, freezeAt, mode: 'frozen' };
    }
    if (mode === 'scheduled' && freezeAt > 0) {
      return {
        isFrozen: Date.now() >= freezeAt,
        freezeAt,
        mode: 'scheduled',
      };
    }
    return { isFrozen: false, freezeAt: 0, mode: 'open' };
  }

  async function creditSchoolRankingsBatch(credits = [], houseBonuses = []) {
    const validCredits = (Array.isArray(credits) ? credits : []).filter(
      (c) => c && (Number(c.xp) > 0 || Number(c.housePts) > 0),
    );
    const validBonuses = (Array.isArray(houseBonuses) ? houseBonuses : []).filter(
      (b) => b && ALLOWED_HOUSES.has(b.house) && Number(b.housePts) > 0,
    );
    if (validCredits.length === 0 && validBonuses.length === 0) return;

    const sBoard = await readAndNormalizeSchoolBoard();
    if (resolvePointsFreezeState(sBoard).isFrozen) return;
    const sEntries = Array.isArray(sBoard.entries) ? [...sBoard.entries] : [];
    const nextHouseTotals = {
      victory: Number(sBoard.houseTotals?.victory) || 0,
      warrior: Number(sBoard.houseTotals?.warrior) || 0,
      dreadnought: Number(sBoard.houseTotals?.dreadnought) || 0,
      invincible: Number(sBoard.houseTotals?.invincible) || 0,
    };

    for (const c of validCredits) {
      const callsign = String(c.callsign || '').trim();
      const house = String(c.house || '').trim().toLowerCase();
      const xp = Math.max(0, Math.min(200, Math.round(Number(c.xp) || 0)));
      const housePts = Math.max(0, Math.min(15, Math.round(Number(c.housePts) || 0)));
      if (!ALLOWED_HOUSES.has(house)) continue;

      if (housePts > 0) {
        nextHouseTotals[house] = (nextHouseTotals[house] || 0) + housePts;
      }

      const cleanName = callsign.trim();
      if (cleanName && cleanName.toLowerCase() !== 'sophie scholl' && xp > 0) {
        const matchIdx = sEntries.findIndex(
          (e) => e && e.callsign && e.callsign.toLowerCase() === cleanName.toLowerCase(),
        );
        if (matchIdx >= 0) {
          const prev = sEntries[matchIdx];
          sEntries[matchIdx] = {
            ...prev,
            chessPts: (Number(prev.chessPts) || 0) + xp,
            updatedAt: Date.now(),
          };
        } else if (ALLOWED_JOIN_CALLSIGNS.has(cleanName)) {
          sEntries.push({
            id: `sr_ch_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            slotKey: `cs:${cleanName.toLowerCase()}::UNSET`,
            pinHash: '',
            callsign: cleanName,
            initials: '',
            house,
            yearGroup: 'Y9',
            seasonPts: 0,
            weeklyPts: 0,
            blitzPts: 0,
            siegePts: 0,
            studyPts: 0,
            lessonsRead: 0,
            chessPts: xp,
            runs: 1,
            createdAt: Date.now(),
            updatedAt: Date.now(),
          });
        }
      }
    }

    for (const b of validBonuses) {
      const housePts = Math.max(0, Math.min(20, Math.round(Number(b.housePts) || 0)));
      if (housePts > 0) {
        nextHouseTotals[b.house] = (nextHouseTotals[b.house] || 0) + housePts;
      }
    }

    await writeStoreAndMemory(kv, schoolBoardKey, {
      ...sBoard,
      entries: sEntries,
      houseTotals: nextHouseTotals,
      updatedAt: Date.now(),
    });
  }

  function sanitizeSchoolEntriesForPublic(entries) {
    return (Array.isArray(entries) ? entries : [])
      .filter((e) => e && e.callsign)
      .map((e) => {
        const { pinHash, initials, ...rest } = e || {};
        const curAcademic =
          (Number(rest.blitzPts) || 0) +
          (Number(rest.siegePts) || 0) +
          (Number(rest.quizPts) || 0) +
          (Number(rest.studyPts) || 0) +
          (Number(rest.readingPts) || 0);
        const curPts =
          curAcademic > 0
            ? curAcademic
            : Math.max(0, (Number(rest.seasonPts) || 0) - (Number(rest.chessPts) || 0));
        const bankedYearPts = Number(rest.bankedYearPts) || 0;
        const bankedCareerPts = Math.max(bankedYearPts, Number(rest.bankedCareerPts) || 0);
        const bankedYearQuizzes = Number(rest.bankedYearQuizzes) || 0;
        const bankedYearStories = Number(rest.bankedYearStories) || 0;
        return {
          ...rest,
          readingPts: Number(rest.readingPts) || 0,
          storiesCompleted: Number(rest.storiesCompleted) || 0,
          bankedYearPts,
          bankedCareerPts,
          bankedYearQuizzes,
          bankedYearStories,
          yearPts: bankedYearPts + curPts,
          careerPts: bankedCareerPts + curPts,
          halfTermWins: Number(rest.halfTermWins) || 0,
          yearGroupWins: Number(rest.yearGroupWins) || 0,
          lastActiveAt: Number(rest.lastActiveAt || (curPts > 0 ? rest.updatedAt : 0)) || 0,
          stealth: Boolean(rest.stealth),
          relicIds: Array.isArray(rest.relicIds) ? rest.relicIds : [],
          relicsCount: Math.max(Number(rest.relicsCount) || 0, Array.isArray(rest.relicIds) ? rest.relicIds.length : 0),
          pinLocked: Boolean(pinHash),
        };
      });
  }

  async function getReservedChessCallsignsList() {
    const reserved = new Set(RESERVED_FOUNDING_CHESS_LOWER);
    const liveChess = await readStoreOrMemory(kv, blobKey, null);
    if (liveChess && Array.isArray(liveChess.players)) {
      for (const p of liveChess.players) {
        const nm = String(p?.name || p?.callsign || '').trim().toLowerCase();
        if (nm) reserved.add(nm);
      }
    }
    return MASTER_CALLSIGN_POOL.filter((cs) => reserved.has(cs.toLowerCase()));
  }

  async function isReservedChessClubHandle(callsign) {
    if (!callsign) return false;
    const lower = callsign.trim().toLowerCase();
    if (RESERVED_FOUNDING_CHESS_LOWER.has(lower)) return true;
    const liveChess = await readStoreOrMemory(kv, blobKey, null);
    if (liveChess && Array.isArray(liveChess.players)) {
      return liveChess.players.some(
        (p) => p && String(p.name || p.callsign || '').trim().toLowerCase() === lower,
      );
    }
    return false;
  }

  function sanitizeRelicIds(raw) {
    if (!Array.isArray(raw)) return [];
    const seen = new Set();
    const out = [];
    for (const item of raw) {
      const id = String(item || '').trim();
      if (/^[a-z0-9_]{3,36}$/.test(id) && !seen.has(id)) {
        seen.add(id);
        out.push(id);
        if (out.length >= 80) break;
      }
    }
    return out;
  }

  function mergeRelicIdArrays(prevIds, nextIds) {
    return sanitizeRelicIds([...(Array.isArray(prevIds) ? prevIds : []), ...(Array.isArray(nextIds) ? nextIds : [])]);
  }

  async function upsertUnifiedSchoolEntry({
    callsign = '',
    yearGroup,
    house,
    rawPin,
    mode = '', // '' | 'new' | 'login'
    source = 'blitz', // 'blitz' | 'siege' | 'quiz' | 'study' | 'reading' | 'passport'
    grantedPts = 0,
    grantedHousePts = 0,
    lessonsIncrement = 0,
    quizzesIncrement = 0,
    storiesIncrement = 0,
    stealth = undefined,
    maxCombo = 0,
    wave = 0,
    accuracy = 0,
    relicsCount = 0,
    relicIds = [],
    unitId = '',
    multiDeviceFlagAt = 0,
    extraBoardUpdates = null,
  }) {
    const cleanCallsign = String(callsign || '').trim();
    if (!cleanCallsign || cleanCallsign.toLowerCase() === 'sophie scholl') {
      return { ok: false, error: 'Please choose an official Historical Callsign from the list.' };
    }
    const board = await readAndNormalizeSchoolBoard();
    const freezeState = resolvePointsFreezeState(board);
    if (freezeState.isFrozen && source !== 'passport') {
      return {
        ok: true,
        pointsFrozen: true,
        pointsFreezeAt: freezeState.freezeAt,
        pointsFreezeMode: freezeState.mode,
        board: {
          ...board,
          pointsFrozen: true,
          pointsFreezeAt: freezeState.freezeAt,
          pointsFreezeMode: freezeState.mode,
          podiumAudio: sanitizePodiumAudioForPublic(board.podiumAudio),
          entries: sanitizeSchoolEntriesForPublic(board.entries),
        },
      };
    }
    const pinHash = await computeDigest(`school_pin_v1:${rawPin}`);
    const slotKey = computePassportSlotKey(cleanCallsign, yearGroup);
    const entries = Array.isArray(board.entries) ? [...board.entries] : [];

    // Enforce school-wide uniqueness per Historical Callsign: locate ANY existing row with this Callsign
    let existingIdx = entries.findIndex((e) => e && e.slotKey === slotKey);
    if (existingIdx < 0) {
      existingIdx = entries.findIndex(
        (e) =>
          e &&
          e.callsign &&
          e.callsign.toLowerCase() === cleanCallsign.toLowerCase(),
      );
    }

    const existingEntry = existingIdx >= 0 ? entries[existingIdx] : null;
    if (!ALLOWED_JOIN_CALLSIGNS.has(cleanCallsign) && (!existingEntry || source === 'passport')) {
      return { ok: false, error: 'Please choose an official Historical Callsign from the list.' };
    }
    const isCurrentlyLocked = Boolean(existingEntry && existingEntry.pinHash);

    // Returning Player login against an unclaimed handle
    if (mode === 'login' && !existingEntry) {
      return {
        ok: false,
        notFound: true,
        error: `"${callsign}" hasn't been claimed yet! Switch to "New Player (Claim Handle)" above to register it.`,
      };
    }

    // Reserved Chess Club Protection: unclaimed club handles can ONLY be locked while the 10-Min Claim Window is open!
    if (!isCurrentlyLocked && (await isReservedChessClubHandle(callsign))) {
      const windowUntil = Number(board.chessClaimWindowUntil || 0);
      if (Date.now() > windowUntil) {
        return {
          ok: false,
          reservedChess: true,
          error: `🛡️ "${callsign}" is a Reserved Chess Club Handle! Ask your teacher to open the 10-Minute Chess Claim Window during Chess Club to lock your PIN, or pick another Historical Callsign.`,
        };
      }
    }

    if (existingIdx >= 0) {
      const prev = entries[existingIdx];
      const prevYear = prev.yearGroup || '';
      const isPlaceholderUnset = String(prev.slotKey || '').endsWith('::UNSET');
      const isDifferentYear = Boolean(prevYear && !isPlaceholderUnset && prevYear !== yearGroup);

      // First-Claim Lock: if prev already has a pinHash, reject New Player claims & wrong PINs with plain-English messages
      if (prev.pinHash) {
        if (mode === 'new') {
          return {
            ok: false,
            alreadyTaken: true,
            pinLocked: true,
            takenYear: prevYear,
            error: `"${callsign}" is already taken${prevYear ? ` (${prevYear})` : ''}! Please pick a different Historical Callsign from the list — or switch to "Returning Player (Log In)" if this is your handle.`,
          };
        }
        if (prev.pinHash !== pinHash) {
          return {
            ok: false,
            alreadyTaken: isDifferentYear,
            wrongPin: !isDifferentYear,
            pinLocked: true,
            takenYear: prevYear,
            error: isDifferentYear
              ? `"${callsign}" is already taken by a scholar in ${prevYear}! Pick a different Historical Callsign — or select ${prevYear} with your 4-digit PIN if that is you.`
              : `Wrong 4-digit PIN for "${callsign}" (${prevYear || yearGroup}). If this handle belongs to someone else, pick another Historical Callsign — or ask your teacher to unlock the PIN if you forgot it.`,
          };
        }
        // Correct PIN entered in Returning Player login or score sync: preserve their registered Year Group & House
        if (isDifferentYear) {
          yearGroup = prevYear;
          if (mode !== 'new' && prev.house && ALLOWED_HOUSES.has(prev.house)) {
            house = prev.house;
          }
        }
      }

      const resolvedSlotKey = computePassportSlotKey(callsign, yearGroup);

      // Academic Revision Season & Weekly Points strictly exclude Chess XP!
      const prevAcademicSeason =
        (Number(prev.blitzPts) || 0) +
        (Number(prev.siegePts) || 0) +
        (Number(prev.quizPts) || 0) +
        (Number(prev.studyPts) || 0) +
        (Number(prev.readingPts) || 0);
      const nextSeason = prevAcademicSeason + grantedPts;
      const nextWeekly = (Number(prev.weeklyPts) || 0) + grantedPts;
      const { initials: _dropOldInit, ...prevClean } = prev;

      entries[existingIdx] = {
        ...prevClean,
        slotKey: resolvedSlotKey,
        pinHash,
        callsign,
        house,
        yearGroup,
        seasonPts: nextSeason,
        weeklyPts: nextWeekly,
        blitzPts: (Number(prev.blitzPts) || 0) + (source === 'blitz' ? grantedPts : 0),
        siegePts: (Number(prev.siegePts) || 0) + (source === 'siege' ? grantedPts : 0),
        quizPts: (Number(prev.quizPts) || 0) + (source === 'quiz' ? grantedPts : 0),
        quizzesCompleted: (Number(prev.quizzesCompleted) || 0) + quizzesIncrement,
        studyPts: (Number(prev.studyPts) || 0) + (source === 'study' ? grantedPts : 0),
        lessonsRead: (Number(prev.lessonsRead) || 0) + lessonsIncrement,
        readingPts: (Number(prev.readingPts) || 0) + (source === 'reading' ? grantedPts : 0),
        storiesCompleted: (Number(prev.storiesCompleted) || 0) + storiesIncrement,
        stealth: typeof stealth === 'boolean' ? stealth : Boolean(prev.stealth),
        chessPts: Number(prev.chessPts) || 0,
        maxCombo: Math.max(Number(prev.maxCombo) || 0, maxCombo),
        bestWave: Math.max(Number(prev.bestWave) || 0, wave),
        accuracy: Math.max(Number(prev.accuracy) || 0, accuracy),
        relicIds: mergeRelicIdArrays(prev.relicIds, relicIds),
        relicsCount: Math.max(
          Number(prev.relicsCount) || 0,
          Number(relicsCount) || 0,
          mergeRelicIdArrays(prev.relicIds, relicIds).length,
        ),
        runs: (Number(prev.runs) || 0) + (source === 'passport' || source === 'study' ? 0 : 1),
        unitId: unitId || prev.unitId || '',
        multiDeviceFlagAt: Math.max(Number(prev.multiDeviceFlagAt) || 0, Number(multiDeviceFlagAt) || 0),
        lastActiveAt: grantedPts > 0 ? Date.now() : Number(prev.lastActiveAt) || 0,
        updatedAt: Date.now(),
      };
    } else {
      entries.push({
        id: `sr_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        slotKey,
        pinHash,
        callsign,
        house,
        yearGroup,
        seasonPts: grantedPts,
        weeklyPts: grantedPts,
        bankedYearPts: 0,
        bankedCareerPts: 0,
        halfTermWins: 0,
        yearGroupWins: 0,
        lastActiveAt: grantedPts > 0 ? Date.now() : 0,
        blitzPts: source === 'blitz' ? grantedPts : 0,
        siegePts: source === 'siege' ? grantedPts : 0,
        quizPts: source === 'quiz' ? grantedPts : 0,
        quizzesCompleted: quizzesIncrement,
        studyPts: source === 'study' ? grantedPts : 0,
        lessonsRead: lessonsIncrement,
        readingPts: source === 'reading' ? grantedPts : 0,
        storiesCompleted: storiesIncrement,
        stealth: Boolean(stealth),
        chessPts: 0,
        maxCombo,
        bestWave: wave,
        accuracy,
        relicIds: sanitizeRelicIds(relicIds),
        relicsCount: Math.max(Number(relicsCount) || 0, sanitizeRelicIds(relicIds).length),
        runs: source === 'passport' || source === 'study' ? 0 : 1,
        unitId,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
    }

    const houseTotals = {
      victory: Number(board.houseTotals?.victory) || 0,
      warrior: Number(board.houseTotals?.warrior) || 0,
      dreadnought: Number(board.houseTotals?.dreadnought) || 0,
      invincible: Number(board.houseTotals?.invincible) || 0,
    };
    if (grantedHousePts > 0 && ALLOWED_HOUSES.has(house)) {
      houseTotals[house] = (houseTotals[house] || 0) + grantedHousePts;
    }

    // Sort by Academic Season Pts first, then Chess Pts so pure Chess Club members are also retained cleanly
    entries.sort(
      (a, b) =>
        (Number(b.seasonPts) || 0) - (Number(a.seasonPts) || 0) ||
        (Number(b.chessPts) || 0) - (Number(a.chessPts) || 0) ||
        (Number(b.updatedAt) || 0) - (Number(a.updatedAt) || 0),
    );
    const perYear = {};
    const trimmed = [];
    for (const item of entries) {
      const yg = item.yearGroup || 'Y11';
      perYear[yg] = (perYear[yg] || 0) + 1;
      if (perYear[yg] <= 250 && trimmed.length < 1000) {
        trimmed.push(item);
      }
    }

    const nextBoard = {
      ...board,
      ...(extraBoardUpdates || {}),
      entries: trimmed,
      houseTotals,
      updatedAt: Date.now(),
    };
    await writeStoreAndMemory(kv, schoolBoardKey, nextBoard);
    if (grantedPts > 0) {
      const audioJob = maybeGenerateTopThreeAudio(nextBoard).catch(() => null);
      if (ctx && typeof ctx.waitUntil === 'function') {
        ctx.waitUntil(audioJob);
      }
    }
    return {
      ok: true,
      board: {
        ...nextBoard,
        podiumAudio: sanitizePodiumAudioForPublic(nextBoard.podiumAudio),
        entries: sanitizeSchoolEntriesForPublic(trimmed),
      },
    };
  }

  async function pruneAndReadActiveDuels() {
    const box = await readStoreOrMemory(kv, activeDuelsKey, { rooms: [] });
    const now = Date.now();
    const rawRooms = Array.isArray(box?.rooms) ? box.rooms : [];
    const list = rawRooms.filter((r) => {
      if (!r || !r.roomCode) return false;
      if (r.status === 'closed' || r.status === 'abandoned') return false;
      const age = now - Number(r.updatedAt || 0);
      if (r.status === 'waiting') {
        const createdAge = now - Number(r.createdAt || r.updatedAt || 0);
        const hostAge = now - Number(r.hostLastSeenAt || r.updatedAt || 0);
        return createdAge < DUEL_WAITING_MAX_TTL_MS && hostAge < DUEL_HOST_HEARTBEAT_TIMEOUT_MS;
      }
      if (r.status === 'playing') return age < DUEL_PLAYING_IDLE_TIMEOUT_MS;
      return age < 3 * 60 * 1000; // Finished games linger 3 mins for spectator climax
    });
    if (list.length !== rawRooms.length) {
      await writeStoreAndMemory(kv, activeDuelsKey, { rooms: list }, 3600);
    }
    return list;
  }

  async function closeAndPurgeDuelRoom(duelCode, duelKey) {
    memoryFallbackMap.delete(duelKey);
    if (kv && typeof kv.delete === 'function') {
      try {
        await kv.delete(duelKey);
      } catch {
        // Ignore KV delete errors
      }
    }
    const list = await pruneAndReadActiveDuels();
    const nextList = list.filter((x) => x.roomCode !== duelCode);
    if (nextList.length !== list.length) {
      await writeStoreAndMemory(kv, activeDuelsKey, { rooms: nextList }, 3600);
    }
  }

  async function upsertActiveDuelSummary(roomObj) {
    const list = await pruneAndReadActiveDuels();
    const summary = {
      roomCode: roomObj.roomCode,
      seq: roomObj.seq || 1,
      status: roomObj.status,
      winner: roomObj.winner || null,
      white: roomObj.white || null,
      black: roomObj.black || null,
      board: roomObj.board,
      turn: roomObj.turn,
      lastMove: roomObj.lastMove || null,
      moveCount: Array.isArray(roomObj.moveLog) ? roomObj.moveLog.length : 0,
      lastSan:
        Array.isArray(roomObj.moveLog) && roomObj.moveLog.length > 0
          ? roomObj.moveLog[roomObj.moveLog.length - 1]?.san || ''
          : '',
      timeControlMins: roomObj.timeControlMins || 0,
      whiteTimeSecs: roomObj.whiteTimeSecs || 0,
      blackTimeSecs: roomObj.blackTimeSecs || 0,
      createdAt: roomObj.createdAt || Date.now(),
      hostLastSeenAt: roomObj.hostLastSeenAt || Date.now(),
      updatedAt: Date.now(),
    };
    const filtered = list.filter((x) => x.roomCode !== summary.roomCode);
    if (summary.status !== 'closed' && summary.status !== 'abandoned') {
      filtered.unshift(summary);
    }
    filtered.sort((a, b) => {
      const aLive = a.status === 'playing' ? 1 : 0;
      const bLive = b.status === 'playing' ? 1 : 0;
      if (bLive !== aLive) return bLive - aLive;
      return (b.updatedAt || 0) - (a.updatedAt || 0);
    });
    await writeStoreAndMemory(kv, activeDuelsKey, { rooms: filtered.slice(0, 12) }, 3600);
  }

  async function collectTlabPupils(tlCode) {
    const pPrefix = scopedKey(`tlab_p_${tlCode}_`, roomParam);
    const rosterKey = scopedKey(`tlab_roster_${tlCode}`, roomParam);
    const pupilMap = new Map();

    for (const [mKey, mVal] of memoryFallbackMap.entries()) {
      if (mKey.startsWith(pPrefix) && mVal && mVal.id) {
        pupilMap.set(mVal.id, mVal);
      }
    }

    // Use roster index + direct kv.get() reads (100k/day free quota) instead of kv.list() (1k/day cap)
    const rosterObj = await readStoreOrMemory(kv, rosterKey, { ids: [] });
    const rosterIds = Array.isArray(rosterObj?.ids) ? rosterObj.ids.slice(0, 60) : [];
    if (kv && rosterIds.length > 0) {
      const directReads = await Promise.all(
        rosterIds.map((pid) => readStoreOrMemory(kv, scopedKey(`tlab_p_${tlCode}_${pid}`, roomParam), null)),
      );
      for (const pObj of directReads) {
        if (pObj && pObj.id) {
          const prev = pupilMap.get(pObj.id);
          if (!prev || (pObj.ts || 0) >= (prev.ts || 0)) {
            pupilMap.set(pObj.id, pObj);
          }
        }
      }
    }

    return [...pupilMap.values()].sort((a, b) => (a.joinedAt || 0) - (b.joinedAt || 0));
  }

  async function collectWarRoomPupils(wrCode, kickedIds = []) {
    const pPrefix = scopedKey(`warroom_p_${wrCode}_`, roomParam);
    const rosterKey = scopedKey(`warroom_roster_${wrCode}`, roomParam);
    const kickedSet = new Set(Array.isArray(kickedIds) ? kickedIds : []);
    const pupilMap = new Map();

    for (const [mKey, mVal] of memoryFallbackMap.entries()) {
      if (mKey.startsWith(pPrefix) && mVal && mVal.id && !kickedSet.has(mVal.id)) {
        pupilMap.set(mVal.id, mVal);
      }
    }

    // Use roster index + direct kv.get() reads (100k/day free quota) instead of kv.list() (1k/day cap)
    const rosterObj = await readStoreOrMemory(kv, rosterKey, { ids: [] });

    // Direct kv.get() reads by roster ID bypass kv.list() metadata staleness (30-60s lag)
    const rosterIds = Array.isArray(rosterObj?.ids)
      ? rosterObj.ids.filter((pid) => pid && !kickedSet.has(pid)).slice(0, 50)
      : [];
    if (kv && rosterIds.length > 0) {
      const directReads = await Promise.all(
        rosterIds.map((pid) =>
          readStoreOrMemory(kv, scopedKey(`warroom_p_${wrCode}_${pid}`, roomParam), null),
        ),
      );
      for (const pObj of directReads) {
        if (pObj && pObj.id && !kickedSet.has(pObj.id)) {
          const prev = pupilMap.get(pObj.id);
          if (!prev || (pObj.ts || 0) >= (prev.ts || 0)) {
            pupilMap.set(pObj.id, pObj);
          }
        }
      }
    }

    return [...pupilMap.values()].sort((a, b) => (a.joinedAt || 0) - (b.joinedAt || 0));
  }

  if (request.method === 'GET') {
    // Fast-path polling for a Live 2-Device Online Duel Room (with Host Heartbeat & Idle Auto-Shutdown)
    if (actionParam === 'duel_poll') {
      const duelCode = normalizeDuelCode(urlObj.searchParams.get('roomCode'));
      const pollSide = urlObj.searchParams.get('side') || '';
      if (!duelCode) {
        return new Response(JSON.stringify({ ok: false, error: 'Invalid duel room code' }), {
          status: 400,
          headers: secHeaders,
        });
      }
      const duelKey = scopedKey(`duel_room_${duelCode}`, roomParam);
      const room = await readStoreOrMemory(kv, duelKey, null);
      const now = Date.now();
      if (!room || isDuelRoomExpiredOrAbandoned(room, now)) {
        if (room) {
          await closeAndPurgeDuelRoom(duelCode, duelKey);
        }
        return new Response(
          JSON.stringify({
            ok: false,
            expired: true,
            error: `Room ${duelCode} closed automatically due to inactivity.`,
          }),
          {
            status: 410,
            headers: secHeaders,
          },
        );
      }

      if (pollSide === 'w' || pollSide === 'b') {
        if (room.status === 'waiting') {
          room.hostLastSeenAt = now;
          room.lastPlayerSeenAt = now;
          memoryFallbackMap.set(duelKey, room);
          if (now - Number(room.lastHeartbeatPersistedAt || 0) >= 15000) {
            room.lastHeartbeatPersistedAt = now;
            await writeStoreAndMemory(kv, duelKey, room, 600);
            await upsertActiveDuelSummary(room);
          }
        } else {
          // NEVER overwrite an active playing room in KV from a GET poll — prevents eventual-consistency
          // stale reads from clobbering concurrent moves. Moves themselves refresh lastPlayerSeenAt in KV.
          room.lastPlayerSeenAt = now;
          memoryFallbackMap.set(duelKey, room);
        }
      }

      return new Response(JSON.stringify({ ok: true, room }), {
        status: 200,
        headers: secHeaders,
      });
    }

    // Fast-path polling for Live Classroom War Room (30-laptop atomic KV metadata + memory merge)
    if (actionParam === 'warroom_poll') {
      const wrCode = normalizeDuelCode(urlObj.searchParams.get('roomCode'));
      if (!wrCode) {
        return new Response(JSON.stringify({ ok: false, error: 'Invalid Room Code' }), {
          status: 400,
          headers: secHeaders,
        });
      }
      const ctrlKey = scopedKey(`warroom_ctrl_${wrCode}`, roomParam);
      let ctrl = await readStoreOrMemory(kv, ctrlKey, null);
      if (!ctrl) {
        await new Promise((r) => setTimeout(r, 450));
        ctrl = await readStoreOrMemory(kv, ctrlKey, null);
      }
      if (!ctrl) {
        return new Response(JSON.stringify({ ok: false, error: 'Decision Room not found or expired' }), {
          status: 404,
          headers: secHeaders,
        });
      }
      const { hostToken: _secret, ...publicCtrl } = ctrl;
      const pupils = await collectWarRoomPupils(wrCode, ctrl.kickedIds);
      return new Response(JSON.stringify({ ok: true, ctrl: publicCtrl, pupils }), {
        status: 200,
        headers: secHeaders,
      });
    }

    // Fast-path polling for Live Workbook Thinking Lab (7 Disciplinary Archetypes)
    if (actionParam === 'tlab_poll') {
      const tlCode = normalizeDuelCode(urlObj.searchParams.get('roomCode'));
      if (!tlCode) {
        return new Response(JSON.stringify({ ok: false, error: 'Invalid Lab Code' }), {
          status: 400,
          headers: secHeaders,
        });
      }
      const ctrlKey = scopedKey(`tlab_ctrl_${tlCode}`, roomParam);
      let ctrl = await readStoreOrMemory(kv, ctrlKey, null);
      if (!ctrl) {
        await new Promise((r) => setTimeout(r, 350));
        ctrl = await readStoreOrMemory(kv, ctrlKey, null);
      }
      if (!ctrl) {
        return new Response(JSON.stringify({ ok: false, error: 'Thinking Lab not found or expired' }), {
          status: 404,
          headers: secHeaders,
        });
      }
      const { hostToken: _s, ...publicCtrl } = ctrl;
      const pupils = await collectTlabPupils(tlCode);
      return new Response(JSON.stringify({ ok: true, kind: 'tlab', ctrl: publicCtrl, pupils }), {
        status: 200,
        headers: secHeaders,
      });
    }

    const [data, xpInbox, joinInbox, feedBox, botBox, activeDuels, clubSession] = await Promise.all([
      readStoreOrMemory(kv, blobKey, null),
      readStoreOrMemory(kv, xpBlobKey, { claims: [], dailyTotals: {} }),
      readStoreOrMemory(kv, joinBlobKey, { requests: [] }),
      readStoreOrMemory(kv, feedBlobKey, { items: [] }),
      readStoreOrMemory(kv, botBlobKey, { bots: {} }),
      pruneAndReadActiveDuels(),
      readStoreOrMemory(kv, clubSessionKey, { activeMode: 'none', updatedAt: 0 }),
    ]);

    if (data && Array.isArray(data.players)) {
      data.players.forEach((p) => {
        delete p.year;
      });
    }

    // Auto-bank any legacy pending XP claims directly onto the live Club Ladder (zero teacher approval needed)
    if (
      data &&
      Array.isArray(data.players) &&
      Array.isArray(xpInbox?.claims) &&
      xpInbox.claims.length > 0
    ) {
      const processedSet = new Set(Array.isArray(xpInbox.processedIds) ? xpInbox.processedIds : []);
      for (const legacyClaim of xpInbox.claims) {
        if (!legacyClaim || (legacyClaim.claimId && processedSet.has(legacyClaim.claimId))) continue;
        applyXpClaimToLiveClubState(data, legacyClaim);
        if (legacyClaim.claimId) processedSet.add(legacyClaim.claimId);
      }
      await Promise.all([
        writeStoreAndMemory(kv, blobKey, data),
        writeStoreAndMemory(kv, xpBlobKey, {
          claims: [],
          dailyTotals: xpInbox.dailyTotals || {},
          processedIds: [...processedSet].slice(-300),
        }),
      ]);
    }

    const pendingXpClaims = [];
    const pendingJoinRequests = Array.isArray(joinInbox?.requests) ? joinInbox.requests : [];
    const clubFeed = Array.isArray(feedBox?.items) ? feedBox.items : [];
    const botStats = botBox?.bots && typeof botBox.bots === 'object' ? botBox.bots : {};

    if (actionParam === 'school_podium_audio') {
      const audioBox = await readStoreOrMemory(kv, podiumAudioKey, null);
      if (!audioBox?.dataBase64) {
        return new Response(JSON.stringify({ ok: false, error: 'No podium audio cached yet.' }), {
          status: 404,
          headers: secHeaders,
        });
      }
      const bytes = decodeBase64ToBytes(audioBox.dataBase64);
      const audioHeaders = {
        ...secHeaders,
        'Content-Type': audioBox.mimeType || 'audio/wav',
        'Cache-Control': 'public, max-age=3600',
      };
      delete audioHeaders.Pragma;
      delete audioHeaders.Expires;
      delete audioHeaders['Surrogate-Control'];
      return new Response(bytes, { status: 200, headers: audioHeaders });
    }

    if (actionParam === 'school_rankings') {
      const [board, reservedChessCallsigns] = await Promise.all([
        readAndNormalizeSchoolBoard(),
        getReservedChessCallsignsList(),
      ]);
      // If the top 3 moved earlier and the 90-minute cooldown has now elapsed, regenerate in the background
      const refreshJob = maybeGenerateTopThreeAudio(board).catch(() => null);
      if (ctx && typeof ctx.waitUntil === 'function') {
        ctx.waitUntil(refreshJob);
      }
      const freezeState = resolvePointsFreezeState(board);
      return new Response(
        JSON.stringify({
          ok: true,
          academicYear: board.academicYear,
          weekKey: board.weekKey,
          chessClaimWindowUntil: Number(board.chessClaimWindowUntil || 0),
          pointsFrozen: freezeState.isFrozen,
          pointsFreezeAt: freezeState.freezeAt,
          pointsFreezeMode: freezeState.mode,
          reservedChessCallsigns,
          podiumAudio: sanitizePodiumAudioForPublic(board.podiumAudio),
          entries: sanitizeSchoolEntriesForPublic(board.entries),
          houseTotals: board.houseTotals || { victory: 0, warrior: 0, dreadnought: 0, invincible: 0 },
          alumniHall: Array.isArray(board.alumniHall) ? board.alumniHall : [],
          updatedAt: board.updatedAt || 0,
        }),
        { status: 200, headers: secHeaders },
      );
    }

    if (actionParam === 'siege_leaderboard') {
      const [board, schoolBoard] = await Promise.all([
        readAndNormalizeSiegeBoard(),
        readAndNormalizeSchoolBoard(),
      ]);
      const stealthSet = new Set(
        (schoolBoard.entries || [])
          .filter((e) => e && e.stealth && e.callsign)
          .map((e) => String(e.callsign).trim().toLowerCase()),
      );
      const maskedEntries = (Array.isArray(board.entries) ? board.entries.slice(0, 20) : []).map((e) => {
        if (e?.callsign && stealthSet.has(String(e.callsign).trim().toLowerCase())) {
          return { ...e, callsign: '🕵️ Mystery Scholar', stealth: true };
        }
        return e;
      });
      return new Response(
        JSON.stringify({
          ok: true,
          rebalanceVersion: Number(board.rebalanceVersion) || 2,
          entries: maskedEntries,
          houseTotals: board.houseTotals || { victory: 0, warrior: 0, dreadnought: 0, invincible: 0 },
          updatedAt: board.updatedAt || 0,
        }),
        { status: 200, headers: secHeaders },
      );
    }

    if (actionParam === 'recall_leaderboard') {
      const [board, schoolBoard] = await Promise.all([
        readStoreOrMemory(kv, recallBoardKey, {
          entries: [],
          houseTotals: { victory: 0, warrior: 0, dreadnought: 0, invincible: 0 },
          weekKey: '',
          updatedAt: 0,
        }),
        readAndNormalizeSchoolBoard(),
      ]);
      const stealthSet = new Set(
        (schoolBoard.entries || [])
          .filter((e) => e && e.stealth && e.callsign)
          .map((e) => String(e.callsign).trim().toLowerCase()),
      );
      const maskedEntries = (Array.isArray(board.entries) ? board.entries.slice(0, 60) : []).map((e) => {
        if (e?.callsign && stealthSet.has(String(e.callsign).trim().toLowerCase())) {
          return { ...e, callsign: '🕵️ Mystery Scholar', stealth: true };
        }
        return e;
      });
      return new Response(
        JSON.stringify({
          ok: true,
          entries: maskedEntries,
          houseTotals: board.houseTotals || { victory: 0, warrior: 0, dreadnought: 0, invincible: 0 },
          weekKey: board.weekKey || '',
          updatedAt: board.updatedAt || 0,
        }),
        { status: 200, headers: secHeaders },
      );
    }

    if (actionParam === 'xp_claims') {
      return new Response(
        JSON.stringify({
          claims: pendingXpClaims,
          joinRequests: pendingJoinRequests,
          clubFeed,
          botStats,
          activeDuels,
          clubSession,
        }),
        { status: 200, headers: secHeaders },
      );
    }

    const merged = data
      ? {
          ...data,
          pendingXpClaims,
          pendingJoinRequests,
          clubFeed,
          botStats,
          activeDuels,
          clubSession,
          kvReady: Boolean(kv),
        }
      : {
          syncedAt: 0,
          pendingXpClaims,
          pendingJoinRequests,
          clubFeed,
          botStats,
          activeDuels,
          clubSession,
          kvReady: Boolean(kv),
        };

    return new Response(JSON.stringify(merged), { status: 200, headers: secHeaders });
  }

  if (request.method === 'POST') {
    let parsedPayload = {};
    try {
      parsedPayload = await request.json();
    } catch {
      return new Response(JSON.stringify({ error: 'Invalid JSON body' }), {
        status: 400,
        headers: secHeaders,
      });
    }

    const effectiveAction = String(actionParam || parsedPayload?.action || '').trim();

    // Disable public rankings / callsign write endpoints on the public default portal
    // (enforces true backend privacy-by-default rather than UI-only hiding)
    const PUBLIC_RANKINGS_WRITE_ACTIONS = new Set([
      'passport_claim',
      'passport_migrate',
      'passport_stealth',
      'passport_sync_relics',
      'siege_submit',
      'recall_submit',
      'xp_claim',
      'study_xp_sync',
      'join_request',
    ]);
    if (PUBLIC_RANKINGS_WRITE_ACTIONS.has(effectiveAction)) {
      const normalizedRoomSlug = slugifyRoom(roomParam);
      if (!normalizedRoomSlug || normalizedRoomSlug === 'default') {
        const staffAuthorized = await isAuthorizedHeader(request.headers.get('x-teacher-passkey'), env);
        if (!staffAuthorized) {
          return new Response(
            JSON.stringify({
              ok: false,
              error: 'Public rankings and callsign submissions are disabled on this portal.',
            }),
            { status: 403, headers: secHeaders },
          );
        }
      }
    }

    // =========================================================================
    // A00. LIVE WORKBOOK THINKING LAB (7 Disciplinary Recto Archetypes, Zero Free-Text)
    // =========================================================================
    if (effectiveAction === 'tlab_create') {
      const tlCode = normalizeDuelCode(parsedPayload.roomCode);
      if (!tlCode) {
        return new Response(JSON.stringify({ ok: false, error: 'Invalid Lab Code' }), {
          status: 400,
          headers: secHeaders,
        });
      }
      const archetype = ALLOWED_TLAB_ARCHETYPES.has(parsedPayload.archetype)
        ? parsedPayload.archetype
        : 'causal_pie';
      const hostToken =
        sanitizeLabel(parsedPayload.hostToken, 40) ||
        `tlh_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
      const now = Date.now();
      const ctrl = {
        roomCode: tlCode,
        hostToken,
        unitId: sanitizeLabel(parsedPayload.unitId || 'first_british_empire', 40),
        unitTitle: sanitizeLabel(parsedPayload.unitTitle || 'The First British Empire', 80),
        lessonIndex: Math.max(0, Math.min(30, Number(parsedPayload.lessonIndex) || 0)),
        wbPageNum: Math.max(1, Math.min(60, Number(parsedPayload.wbPageNum) || 3)),
        archetype,
        recto:
          parsedPayload.recto && typeof parsedPayload.recto === 'object'
            ? JSON.parse(JSON.stringify(parsedPayload.recto).slice(0, 9000))
            : {},
        phase: 'think',
        createdAt: now,
        updatedAt: now,
      };
      const ctrlKey = scopedKey(`tlab_ctrl_${tlCode}`, roomParam);
      await writeStoreAndMemory(kv, ctrlKey, ctrl, 21600);
      const { hostToken: _s, ...publicCtrl } = ctrl;
      return new Response(JSON.stringify({ ok: true, ctrl: publicCtrl, hostToken }), {
        status: 200,
        headers: secHeaders,
      });
    }

    if (effectiveAction === 'tlab_host') {
      const tlCode = normalizeDuelCode(parsedPayload.roomCode);
      const ctrlKey = scopedKey(`tlab_ctrl_${tlCode}`, roomParam);
      const ctrl = tlCode ? await readStoreOrMemory(kv, ctrlKey, null) : null;
      if (!ctrl) {
        return new Response(JSON.stringify({ ok: false, error: 'Thinking Lab not found' }), {
          status: 404,
          headers: secHeaders,
        });
      }
      if (!parsedPayload.hostToken || parsedPayload.hostToken !== ctrl.hostToken) {
        return new Response(JSON.stringify({ ok: false, error: 'Unauthorized host token' }), {
          status: 403,
          headers: secHeaders,
        });
      }
      if (parsedPayload.phase && ALLOWED_TLAB_PHASES.has(parsedPayload.phase)) {
        ctrl.phase = parsedPayload.phase;
      }
      if (parsedPayload.archetype && ALLOWED_TLAB_ARCHETYPES.has(parsedPayload.archetype)) {
        ctrl.archetype = parsedPayload.archetype;
      }
      if (typeof parsedPayload.lessonIndex === 'number') {
        ctrl.lessonIndex = Math.max(0, Math.min(30, Math.floor(parsedPayload.lessonIndex)));
      }
      if (typeof parsedPayload.wbPageNum === 'number') {
        ctrl.wbPageNum = Math.max(1, Math.min(60, Math.floor(parsedPayload.wbPageNum)));
      }
      if (parsedPayload.recto && typeof parsedPayload.recto === 'object') {
        ctrl.recto = JSON.parse(JSON.stringify(parsedPayload.recto).slice(0, 9000));
      }
      ctrl.updatedAt = Date.now();
      await writeStoreAndMemory(kv, ctrlKey, ctrl, 21600);
      const pupils = await collectTlabPupils(tlCode);
      const { hostToken: _s, ...publicCtrl } = ctrl;
      return new Response(JSON.stringify({ ok: true, ctrl: publicCtrl, pupils }), {
        status: 200,
        headers: secHeaders,
      });
    }

    if (effectiveAction === 'tlab_pupil') {
      const tlCode = normalizeDuelCode(parsedPayload.roomCode);
      const rawId = String(parsedPayload.pupilId || '')
        .replace(/[^a-zA-Z0-9_-]/g, '')
        .slice(0, 28);
      if (!tlCode || !rawId) {
        return new Response(JSON.stringify({ ok: false, error: 'Invalid Lab Code or Pupil ID' }), {
          status: 400,
          headers: secHeaders,
        });
      }
      const ctrlKey = scopedKey(`tlab_ctrl_${tlCode}`, roomParam);
      let ctrl = await readStoreOrMemory(kv, ctrlKey, null);
      if (!ctrl) {
        await new Promise((r) => setTimeout(r, 450));
        ctrl = await readStoreOrMemory(kv, ctrlKey, null);
      }
      if (!ctrl) {
        return new Response(
          JSON.stringify({ ok: false, error: `Lab ${tlCode} not found — check the whiteboard code!` }),
          { status: 404, headers: secHeaders },
        );
      }

      const pKey = scopedKey(`tlab_p_${tlCode}_${rawId}`, roomParam);
      const memExisting = memoryFallbackMap.get(pKey) || null;
      const kvExisting = await readStoreOrMemory(kv, pKey, null);
      const existing =
        memExisting && (!kvExisting || (memExisting.ts || 0) >= (kvExisting.ts || 0))
          ? memExisting
          : kvExisting;

      const preferredCallsign = ALLOWED_TLAB_CALLSIGNS.has(parsedPayload.callsign)
        ? parsedPayload.callsign
        : existing?.callsign || 'The Archival Detective';
      const callsign = existing?.callsign
        ? existing.callsign
        : pickUniqueRoomCallsign(preferredCallsign, await collectTlabPupils(tlCode), rawId);

      // Strictly numeric / index sanitization for response payload (Zero Free-Text Ever!)
      const sanitizeNumericResponse = (rawResp, prevResp) => {
        const out = { ...(prevResp || {}) };
        if (!rawResp || typeof rawResp !== 'object') return out;
        const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, Math.round(Number(n) || 0)));
        if (Array.isArray(rawResp.slices)) {
          out.slices = rawResp.slices.slice(0, 6).map((v) => clamp(v, 0, 100));
        }
        if (Array.isArray(rawResp.revSlices)) {
          out.revSlices = rawResp.revSlices.slice(0, 6).map((v) => clamp(v, 0, 100));
        }
        if (Array.isArray(rawResp.points)) {
          out.points = rawResp.points.slice(0, 6).map((v) => clamp(v, 0, 10));
        }
        if (Array.isArray(rawResp.revPoints)) {
          out.revPoints = rawResp.revPoints.slice(0, 6).map((v) => clamp(v, 0, 10));
        }
        if (typeof rawResp.ponrIdx === 'number') out.ponrIdx = clamp(rawResp.ponrIdx, 0, 5);
        if (typeof rawResp.revPonrIdx === 'number') out.revPonrIdx = clamp(rawResp.revPonrIdx, 0, 5);
        if (typeof rawResp.score1 === 'number') out.score1 = clamp(rawResp.score1, 0, 10);
        if (typeof rawResp.score2 === 'number') out.score2 = clamp(rawResp.score2, 0, 10);
        if (typeof rawResp.phrase1Idx === 'number') out.phrase1Idx = clamp(rawResp.phrase1Idx, 0, 5);
        if (typeof rawResp.phrase2Idx === 'number') out.phrase2Idx = clamp(rawResp.phrase2Idx, 0, 5);
        if (Array.isArray(rawResp.ranks)) {
          out.ranks = rawResp.ranks.slice(0, 6).map((v) => clamp(v, 0, 5));
        }
        if (Array.isArray(rawResp.revRanks)) {
          out.revRanks = rawResp.revRanks.slice(0, 6).map((v) => clamp(v, 0, 5));
        }
        if (Array.isArray(rawResp.legMatches)) {
          out.legMatches = rawResp.legMatches.slice(0, 3).map((v) => clamp(v, 0, 2));
        }
        if (Array.isArray(rawResp.clauseIndices)) {
          out.clauseIndices = rawResp.clauseIndices.slice(0, 3).map((v) => clamp(v, 0, 6));
        }
        if (Array.isArray(rawResp.proofChoices)) {
          out.proofChoices = rawResp.proofChoices.slice(0, 3).map((v) => clamp(v, 0, 3));
        }
        if (typeof rawResp.topFactorIdx === 'number') out.topFactorIdx = clamp(rawResp.topFactorIdx, 0, 5);
        out.locked = Boolean(rawResp.locked ?? out.locked);
        out.revised = Boolean(rawResp.revised ?? out.revised);
        return out;
      };

      const pupilState = {
        id: rawId,
        callsign,
        resp: sanitizeNumericResponse(parsedPayload.resp, existing?.resp),
        joinedAt: existing?.joinedAt || Date.now(),
        ts: Date.now(),
      };

      memoryFallbackMap.set(pKey, pupilState);
      if (kv) {
        try {
          await kv.put(pKey, JSON.stringify(pupilState), {
            expirationTtl: 21600,
            metadata: pupilState,
          });
        } catch {}
      }
      const rosterKey = scopedKey(`tlab_roster_${tlCode}`, roomParam);
      const curRoster = await readStoreOrMemory(kv, rosterKey, { ids: [] });
      const prevIds = Array.isArray(curRoster?.ids) ? curRoster.ids : [];
      if (!prevIds.includes(rawId)) {
        await writeStoreAndMemory(kv, rosterKey, { ids: [...prevIds, rawId].slice(-60) }, 21600);
      }

      const { hostToken: _s, ...publicCtrl } = ctrl;
      return new Response(JSON.stringify({ ok: true, pupil: pupilState, ctrl: publicCtrl }), {
        status: 200,
        headers: secHeaders,
      });
    }

    // =========================================================================
    // A0. LIVE CLASSROOM WAR ROOM (Zero-Login, Zero-Free-Text, Atomic Per-Pupil KV)
    // =========================================================================
    if (effectiveAction === 'warroom_create') {
      const wrCode = normalizeDuelCode(parsedPayload.roomCode);
      if (!wrCode) {
        return new Response(JSON.stringify({ ok: false, error: 'Invalid Room Code' }), {
          status: 400,
          headers: secHeaders,
        });
      }
      const scenarioId = ALLOWED_WARROOM_SCENARIOS.has(parsedPayload.scenarioId)
        ? parsedPayload.scenarioId
        : 'med7_l1';
      const teamMode = parsedPayload.teamMode === 'houses' ? 'houses' : 'realms';
      const hostToken =
        sanitizeLabel(parsedPayload.hostToken, 40) ||
        `hst_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
      const now = Date.now();
      const ctrl = {
        roomCode: wrCode,
        hostToken,
        scenarioId,
        teamMode,
        phase: 'lobby',
        roundIdx: 0,
        timerSecs: 30,
        readLockSecs: 15,
        readLockUntil: 0,
        roundStartedAt: 0,
        talkStartedAt: 0,
        kickedIds: [],
        createdAt: now,
        updatedAt: now,
      };
      const ctrlKey = scopedKey(`warroom_ctrl_${wrCode}`, roomParam);
      await writeStoreAndMemory(kv, ctrlKey, ctrl, 21600);
      const { hostToken: _s, ...publicCtrl } = ctrl;
      return new Response(JSON.stringify({ ok: true, ctrl: publicCtrl, hostToken }), {
        status: 200,
        headers: secHeaders,
      });
    }

    if (effectiveAction === 'warroom_host') {
      const wrCode = normalizeDuelCode(parsedPayload.roomCode);
      const ctrlKey = scopedKey(`warroom_ctrl_${wrCode}`, roomParam);
      const ctrl = wrCode ? await readStoreOrMemory(kv, ctrlKey, null) : null;
      if (!ctrl) {
        return new Response(JSON.stringify({ ok: false, error: 'Decision Room not found' }), {
          status: 404,
          headers: secHeaders,
        });
      }
      if (!parsedPayload.hostToken || parsedPayload.hostToken !== ctrl.hostToken) {
        return new Response(JSON.stringify({ ok: false, error: 'Unauthorized host token' }), {
          status: 403,
          headers: secHeaders,
        });
      }
      if (parsedPayload.scenarioId && ALLOWED_WARROOM_SCENARIOS.has(parsedPayload.scenarioId)) {
        ctrl.scenarioId = parsedPayload.scenarioId;
      }
      if (parsedPayload.teamMode === 'houses' || parsedPayload.teamMode === 'realms') {
        ctrl.teamMode = parsedPayload.teamMode;
      }
      if (typeof parsedPayload.readLockSecs === 'number' && !Number.isNaN(parsedPayload.readLockSecs)) {
        ctrl.readLockSecs = Math.max(0, Math.min(30, Math.floor(parsedPayload.readLockSecs)));
      }
      if (parsedPayload.phase && ALLOWED_WARROOM_PHASES.has(parsedPayload.phase)) {
        ctrl.phase = parsedPayload.phase;
        if (parsedPayload.phase === 'round') {
          const nowTs = Date.now();
          const lockSecs =
            typeof ctrl.readLockSecs === 'number' && !Number.isNaN(ctrl.readLockSecs)
              ? ctrl.readLockSecs
              : 15;
          ctrl.roundStartedAt = nowTs;
          ctrl.readLockUntil = lockSecs > 0 ? nowTs + lockSecs * 1000 : 0;
        } else if (parsedPayload.phase === 'talk' || parsedPayload.phase === 'revote_round') {
          ctrl.talkStartedAt = Date.now();
          ctrl.readLockUntil = 0;
        }
      }
      if (parsedPayload.unlockVoting === true) {
        ctrl.readLockUntil = 0;
      }
      if (typeof parsedPayload.roundIdx === 'number') {
        ctrl.roundIdx = Math.max(0, Math.min(3, Math.floor(parsedPayload.roundIdx)));
      }
      if (typeof parsedPayload.timerSecs === 'number') {
        ctrl.timerSecs = Math.max(15, Math.min(120, Math.floor(parsedPayload.timerSecs)));
      }
      if (parsedPayload.kickPupilId) {
        const kickId = String(parsedPayload.kickPupilId)
          .replace(/[^a-zA-Z0-9_-]/g, '')
          .slice(0, 28);
        if (kickId) {
          const prevKicked = Array.isArray(ctrl.kickedIds) ? ctrl.kickedIds : [];
          if (!prevKicked.includes(kickId)) {
            ctrl.kickedIds = [...prevKicked, kickId].slice(-60);
          }
          const pKey = scopedKey(`warroom_p_${wrCode}_${kickId}`, roomParam);
          memoryFallbackMap.delete(pKey);
          if (kv && typeof kv.delete === 'function') {
            try {
              await kv.delete(pKey);
            } catch {}
          }
          const rosterKey = scopedKey(`warroom_roster_${wrCode}`, roomParam);
          const curRoster = await readStoreOrMemory(kv, rosterKey, { ids: [] });
          const nextIds = (Array.isArray(curRoster?.ids) ? curRoster.ids : []).filter(
            (id) => id !== kickId,
          );
          await writeStoreAndMemory(kv, rosterKey, { ids: nextIds }, 21600);
        }
      }
      ctrl.updatedAt = Date.now();
      await writeStoreAndMemory(kv, ctrlKey, ctrl, 21600);
      const pupils = await collectWarRoomPupils(wrCode, ctrl.kickedIds);
      const { hostToken: _secret, ...publicCtrl } = ctrl;
      return new Response(JSON.stringify({ ok: true, ctrl: publicCtrl, pupils }), {
        status: 200,
        headers: secHeaders,
      });
    }

    if (effectiveAction === 'warroom_pupil') {
      const wrCode = normalizeDuelCode(parsedPayload.roomCode);
      const rawId = String(parsedPayload.pupilId || '')
        .replace(/[^a-zA-Z0-9_-]/g, '')
        .slice(0, 28);
      if (!wrCode || !rawId) {
        return new Response(JSON.stringify({ ok: false, error: 'Invalid Room Code or Pupil ID' }), {
          status: 400,
          headers: secHeaders,
        });
      }
      const ctrlKey = scopedKey(`warroom_ctrl_${wrCode}`, roomParam);
      let ctrl = await readStoreOrMemory(kv, ctrlKey, null);
      if (!ctrl) {
        await new Promise((r) => setTimeout(r, 450));
        ctrl = await readStoreOrMemory(kv, ctrlKey, null);
      }
      if (!ctrl) {
        return new Response(
          JSON.stringify({ ok: false, error: `Room ${wrCode} not found — check the whiteboard code!` }),
          { status: 404, headers: secHeaders },
        );
      }
      if (Array.isArray(ctrl.kickedIds) && ctrl.kickedIds.includes(rawId)) {
        return new Response(
          JSON.stringify({
            ok: false,
            kicked: true,
            error: 'You were removed from this room by your teacher.',
          }),
          { status: 403, headers: secHeaders },
        );
      }

      const pKey = scopedKey(`warroom_p_${wrCode}_${rawId}`, roomParam);
      const memExisting = memoryFallbackMap.get(pKey) || null;
      const kvExisting = await readStoreOrMemory(kv, pKey, null);
      const existing =
        memExisting && (!kvExisting || (memExisting.ts || 0) >= (kvExisting.ts || 0))
          ? memExisting
          : kvExisting;
      const preferredWrCallsign = ALLOWED_WARROOM_CALLSIGNS.has(parsedPayload.callsign)
        ? parsedPayload.callsign
        : existing?.callsign || 'The Royal Castellan';
      let callsign = existing?.callsign || preferredWrCallsign;
      if (!existing?.callsign) {
        const curWrPupils = await collectWarRoomPupils(wrCode, ctrl.kickedIds);
        callsign = pickUniqueRoomCallsign(preferredWrCallsign, curWrPupils, rawId);
      }
      const defaultFaction = ctrl.teamMode === 'houses' ? 'warrior' : 'wessex';
      const faction = ALLOWED_WARROOM_FACTIONS.has(parsedPayload.faction)
        ? parsedPayload.faction
        : existing?.faction || defaultFaction;

      const answers = Array.isArray(existing?.answers) ? [...existing.answers] : [null, null, null, null];
      const vote1 = Array.isArray(existing?.vote1) ? [...existing.vote1] : [null, null, null, null];
      const reasons = Array.isArray(existing?.reasons) ? [...existing.reasons] : [null, null, null, null];
      const certainty = Array.isArray(existing?.certainty)
        ? [...existing.certainty]
        : [null, null, null, null];

      if (Array.isArray(parsedPayload.answers)) {
        for (let i = 0; i < 4; i++) {
          if ([0, 1, 2, 3].includes(parsedPayload.answers[i])) {
            answers[i] = parsedPayload.answers[i];
          }
        }
      }
      if (Array.isArray(parsedPayload.vote1)) {
        for (let i = 0; i < 4; i++) {
          if ([0, 1, 2, 3].includes(parsedPayload.vote1[i])) {
            vote1[i] = parsedPayload.vote1[i];
          }
        }
      }
      if (Array.isArray(parsedPayload.reasons)) {
        for (let i = 0; i < 4; i++) {
          if ([0, 1, 2].includes(parsedPayload.reasons[i])) {
            reasons[i] = parsedPayload.reasons[i];
          }
        }
      }
      if (Array.isArray(parsedPayload.certainty)) {
        for (let i = 0; i < 4; i++) {
          if ([1, 2, 3].includes(parsedPayload.certainty[i])) {
            certainty[i] = parsedPayload.certainty[i];
          }
        }
      }
      if (
        typeof parsedPayload.roundIdx === 'number' &&
        parsedPayload.roundIdx >= 0 &&
        parsedPayload.roundIdx <= 3
      ) {
        const rIdx = parsedPayload.roundIdx;
        if ([0, 1, 2, 3].includes(parsedPayload.choiceIdx)) {
          answers[rIdx] = parsedPayload.choiceIdx;
          if (ctrl.phase === 'round') {
            vote1[rIdx] = parsedPayload.choiceIdx;
          }
        }
        if ([0, 1, 2].includes(parsedPayload.reasonIdx)) {
          reasons[rIdx] = parsedPayload.reasonIdx;
        }
        if ([1, 2, 3].includes(parsedPayload.certaintyVal)) {
          certainty[rIdx] = parsedPayload.certaintyVal;
        }
      }

      const clampPct = (v, fb) =>
        typeof v === 'number' && !Number.isNaN(v) ? Math.max(0, Math.min(100, Math.round(v))) : fb;

      const slider1 =
        parsedPayload.slider1 !== undefined
          ? clampPct(parsedPayload.slider1, existing?.slider1 ?? null)
          : existing?.slider1 ?? null;
      const slider2 =
        parsedPayload.slider2 !== undefined
          ? clampPct(parsedPayload.slider2, existing?.slider2 ?? null)
          : existing?.slider2 ?? null;
      const evidenceIdx = [0, 1, 2, 3].includes(parsedPayload.evidenceIdx)
        ? parsedPayload.evidenceIdx
        : existing?.evidenceIdx ?? null;

      const pupilState = {
        id: rawId,
        callsign,
        faction,
        answers,
        vote1,
        reasons,
        certainty,
        slider1,
        slider2,
        evidenceIdx,
        joinedAt: existing?.joinedAt || Date.now(),
        ts: Date.now(),
      };

      memoryFallbackMap.set(pKey, pupilState);
      if (kv) {
        try {
          await kv.put(pKey, JSON.stringify(pupilState), {
            expirationTtl: 21600,
            metadata: pupilState,
          });
        } catch {
          // Preserved in memory
        }
      }
      const rosterKey = scopedKey(`warroom_roster_${wrCode}`, roomParam);
      const curRoster = await readStoreOrMemory(kv, rosterKey, { ids: [] });
      const prevIds = Array.isArray(curRoster?.ids) ? curRoster.ids : [];
      if (!prevIds.includes(rawId)) {
        await writeStoreAndMemory(kv, rosterKey, { ids: [...prevIds, rawId].slice(-60) }, 21600);
      }

      const { hostToken: _s, ...publicCtrl } = ctrl;
      return new Response(JSON.stringify({ ok: true, pupil: pupilState, ctrl: publicCtrl }), {
        status: 200,
        headers: secHeaders,
      });
    }

    // =========================================================================
    // A. LIVE 2-PUPIL ONLINE DUELS (Zero Free-Text Chat, 24h KV TTL)
    // =========================================================================
    if (effectiveAction === 'duel_create') {
      const duelCode = normalizeDuelCode(parsedPayload.roomCode);
      const hostPlayerId = sanitizeLabel(parsedPayload.hostPlayerId, 32);
      const hostCallsign = sanitizeLabel(parsedPayload.hostCallsign, 48) || 'White Challenger';
      const hostHouse = ALLOWED_HOUSES.has(String(parsedPayload.hostHouse || '').toLowerCase())
        ? String(parsedPayload.hostHouse).toLowerCase()
        : 'warrior';
      const hostSide = parsedPayload.hostSide === 'b' ? 'b' : 'w';
      const timeControlMins = [0, 3, 5, 10].includes(Number(parsedPayload.timeControlMins))
        ? Number(parsedPayload.timeControlMins)
        : 5;

      if (!duelCode) {
        return new Response(JSON.stringify({ error: 'Invalid room code format' }), {
          status: 400,
          headers: secHeaders,
        });
      }

      const hostSeat = {
        playerId: hostPlayerId,
        callsign: hostCallsign,
        house: hostHouse,
        joinedAt: Date.now(),
      };

      const room = {
        roomCode: duelCode,
        seq: 1,
        status: 'waiting', // 'waiting' | 'playing' | 'checkmate' | ...
        winner: null,
        white: hostSide === 'w' ? hostSeat : null,
        black: hostSide === 'b' ? hostSeat : null,
        board: createInitialDuelBoard(),
        turn: 'w',
        castling: { K: true, Q: true, k: true, q: true },
        enPassant: null,
        halfMoveClock: 0,
        fullMoveNumber: 1,
        lastMove: null,
        moveLog: [],
        capturedByWhite: [],
        capturedByBlack: [],
        timeControlMins,
        whiteTimeSecs: timeControlMins * 60,
        blackTimeSecs: timeControlMins * 60,
        lastReaction: null,
        drawOfferBy: null,
        hostSide,
        createdAt: Date.now(),
        hostLastSeenAt: Date.now(),
        lastPlayerSeenAt: Date.now(),
        lastHeartbeatPersistedAt: Date.now(),
        updatedAt: Date.now(),
      };

      const duelKey = scopedKey(`duel_room_${duelCode}`, roomParam);
      await writeStoreAndMemory(kv, duelKey, room, 600);
      await upsertActiveDuelSummary(room);
      return new Response(JSON.stringify({ ok: true, room }), {
        status: 200,
        headers: secHeaders,
      });
    }

    if (effectiveAction === 'duel_join') {
      const duelCode = normalizeDuelCode(parsedPayload.roomCode);
      const guestPlayerId = sanitizeLabel(parsedPayload.guestPlayerId, 32);
      const guestCallsign = sanitizeLabel(parsedPayload.guestCallsign, 48) || 'Black Challenger';
      const guestHouse = ALLOWED_HOUSES.has(String(parsedPayload.guestHouse || '').toLowerCase())
        ? String(parsedPayload.guestHouse).toLowerCase()
        : 'invincible';

      if (!duelCode) {
        return new Response(JSON.stringify({ error: 'Please enter a valid Room Code (e.g. ROOK-42).' }), {
          status: 400,
          headers: secHeaders,
        });
      }

      const duelKey = scopedKey(`duel_room_${duelCode}`, roomParam);
      const room = await readStoreOrMemory(kv, duelKey, null);
      if (!room || isDuelRoomExpiredOrAbandoned(room)) {
        if (room) {
          await closeAndPurgeDuelRoom(duelCode, duelKey);
        }
        return new Response(
          JSON.stringify({
            error: room
              ? `Room ${duelCode} closed because the host left or it timed out.`
              : `Room ${duelCode} was not found. Check the code with your opponent!`,
          }),
          { status: 404, headers: secHeaders },
        );
      }

      // Allow seamless reconnect after laptop restart OR switching to a spare classroom laptop with same Callsign!
      const isNamedCallsign =
        guestCallsign &&
        !['White Challenger', 'Black Challenger', 'Guest Challenger'].includes(guestCallsign);
      if (
        (guestPlayerId && room.white?.playerId === guestPlayerId) ||
        (isNamedCallsign &&
          String(room.white?.callsign || '').toLowerCase() === guestCallsign.toLowerCase())
      ) {
        return new Response(JSON.stringify({ ok: true, room, assignedSide: 'w' }), {
          status: 200,
          headers: secHeaders,
        });
      }
      if (
        (guestPlayerId && room.black?.playerId === guestPlayerId) ||
        (isNamedCallsign &&
          String(room.black?.callsign || '').toLowerCase() === guestCallsign.toLowerCase())
      ) {
        return new Response(JSON.stringify({ ok: true, room, assignedSide: 'b' }), {
          status: 200,
          headers: secHeaders,
        });
      }

      if (room.white && room.black) {
        return new Response(
          JSON.stringify({ error: `Room ${duelCode} already has 2 players!` }),
          { status: 409, headers: secHeaders },
        );
      }

      const existingCallsign = (room.white?.callsign || room.black?.callsign || '').toLowerCase();
      if (
        existingCallsign &&
        existingCallsign === guestCallsign.toLowerCase() &&
        guestCallsign !== 'Guest Challenger'
      ) {
        return new Response(
          JSON.stringify({
            error: 'Both devices have the same Callsign selected! Please select your own Callsign first.',
          }),
          { status: 409, headers: secHeaders },
        );
      }

      const guestSeat = {
        playerId: guestPlayerId,
        callsign: guestCallsign,
        house: guestHouse,
        joinedAt: Date.now(),
      };

      let assignedSide = 'b';
      if (!room.white) {
        room.white = guestSeat;
        assignedSide = 'w';
      } else {
        room.black = guestSeat;
        assignedSide = 'b';
      }
      room.status = 'playing';
      room.seq = (room.seq || 1) + 1;
      room.startedAt = Date.now();
      room.lastPlayerSeenAt = Date.now();
      room.lastHeartbeatPersistedAt = Date.now();
      room.updatedAt = Date.now();

      await writeStoreAndMemory(kv, duelKey, room, 7200);
      await upsertActiveDuelSummary(room);
      return new Response(JSON.stringify({ ok: true, room, assignedSide }), {
        status: 200,
        headers: secHeaders,
      });
    }

    if (effectiveAction === 'duel_leave') {
      const duelCode = normalizeDuelCode(parsedPayload.roomCode);
      const leavingSide = parsedPayload.side === 'b' ? 'b' : 'w';
      if (!duelCode) {
        return new Response(JSON.stringify({ ok: false, error: 'Invalid room code' }), {
          status: 400,
          headers: secHeaders,
        });
      }
      const duelKey = scopedKey(`duel_room_${duelCode}`, roomParam);
      const room = await readStoreOrMemory(kv, duelKey, null);
      if (!room) {
        await closeAndPurgeDuelRoom(duelCode, duelKey);
        return new Response(JSON.stringify({ ok: true, closed: true }), {
          status: 200,
          headers: secHeaders,
        });
      }

      // If still waiting for an opponent (or zero moves played), shut down and delete the room immediately
      if (
        room.status === 'waiting' ||
        (room.status === 'playing' && (!Array.isArray(room.moveLog) || room.moveLog.length < 2))
      ) {
        if (room.status === 'playing') {
          // Briefly notify the connected opponent that the room was cancelled before moves started
          room.status = 'abandoned';
          room.abandonedBy = leavingSide;
          room.seq = (room.seq || 1) + 1;
          room.updatedAt = Date.now();
          await writeStoreAndMemory(kv, duelKey, room, 120);
          await upsertActiveDuelSummary(room);
        } else {
          await closeAndPurgeDuelRoom(duelCode, duelKey);
        }
        return new Response(JSON.stringify({ ok: true, closed: true }), {
          status: 200,
          headers: secHeaders,
        });
      }

      // If an active match (>= 2 plies) is abandoned via Leave Room, award win to remaining player
      if (room.status === 'playing') {
        room.status = 'resigned';
        room.winner = leavingSide === 'w' ? 'b' : 'w';
        room.abandonedBy = leavingSide;
        room.drawOfferBy = null;
        room.seq = (room.seq || 1) + 1;
        room.updatedAt = Date.now();
        await writeStoreAndMemory(kv, duelKey, room, 600);
        await upsertActiveDuelSummary(room);
      }

      return new Response(JSON.stringify({ ok: true, room }), {
        status: 200,
        headers: secHeaders,
      });
    }

    if (effectiveAction === 'duel_move') {
      const duelCode = normalizeDuelCode(parsedPayload.roomCode);
      if (!duelCode) {
        return new Response(JSON.stringify({ error: 'Invalid room code' }), {
          status: 400,
          headers: secHeaders,
        });
      }
      const duelKey = scopedKey(`duel_room_${duelCode}`, roomParam);
      const room = await readStoreOrMemory(kv, duelKey, null);
      if (!room) {
        return new Response(JSON.stringify({ error: 'Room expired' }), {
          status: 404,
          headers: secHeaders,
        });
      }

      const incomingMoveCount = Array.isArray(parsedPayload.moveLog)
        ? parsedPayload.moveLog.length
        : null;
      const serverMoveCount = Array.isArray(room.moveLog) ? room.moveLog.length : 0;
      const isBoardMoveUpdate = Array.isArray(parsedPayload.board) && incomingMoveCount !== null;

      // For chess moves, validate monotonic ply progress rather than brittle seq equality so
      // concurrent reactions or Quick-End offers can never reject a legal move with a 409 deadlock.
      if (isBoardMoveUpdate) {
        const isTerminalStatusUpdate =
          typeof parsedPayload.status === 'string' &&
          parsedPayload.status !== 'playing' &&
          room.status === 'playing';
        if (incomingMoveCount < serverMoveCount || (incomingMoveCount === serverMoveCount && !isTerminalStatusUpdate)) {
          return new Response(JSON.stringify({ ok: false, conflict: true, room }), {
            status: 409,
            headers: secHeaders,
          });
        }
      } else if (
        typeof parsedPayload.expectedSeq === 'number' &&
        parsedPayload.expectedSeq !== room.seq
      ) {
        return new Response(JSON.stringify({ ok: false, conflict: true, room }), {
          status: 409,
          headers: secHeaders,
        });
      }

      if (Array.isArray(parsedPayload.board) && parsedPayload.board.length === 8) {
        room.board = parsedPayload.board;
      }
      if (parsedPayload.turn === 'w' || parsedPayload.turn === 'b') {
        room.turn = parsedPayload.turn;
      }
      if (parsedPayload.castling && typeof parsedPayload.castling === 'object') {
        room.castling = parsedPayload.castling;
      }
      room.enPassant = Array.isArray(parsedPayload.enPassant) ? parsedPayload.enPassant : null;
      if (typeof parsedPayload.halfMoveClock === 'number') {
        room.halfMoveClock = parsedPayload.halfMoveClock;
      }
      if (typeof parsedPayload.fullMoveNumber === 'number') {
        room.fullMoveNumber = parsedPayload.fullMoveNumber;
      }
      room.lastMove = parsedPayload.lastMove || null;
      if (Array.isArray(parsedPayload.moveLog)) {
        room.moveLog = parsedPayload.moveLog.slice(0, 400);
      }
      if (Array.isArray(parsedPayload.capturedByWhite)) {
        room.capturedByWhite = parsedPayload.capturedByWhite.slice(0, 32);
      }
      if (Array.isArray(parsedPayload.capturedByBlack)) {
        room.capturedByBlack = parsedPayload.capturedByBlack.slice(0, 32);
      }
      if (typeof parsedPayload.whiteTimeSecs === 'number') {
        room.whiteTimeSecs = Math.max(0, Math.floor(parsedPayload.whiteTimeSecs));
      }
      if (typeof parsedPayload.blackTimeSecs === 'number') {
        room.blackTimeSecs = Math.max(0, Math.floor(parsedPayload.blackTimeSecs));
      }
      if (typeof parsedPayload.status === 'string') {
        room.status = sanitizeLabel(parsedPayload.status, 24);
      }
      if (parsedPayload.winner === 'w' || parsedPayload.winner === 'b' || parsedPayload.winner === 'draw') {
        room.winner = parsedPayload.winner;
      }
      if ('drawOfferBy' in parsedPayload) {
        room.drawOfferBy =
          parsedPayload.drawOfferBy === 'w' || parsedPayload.drawOfferBy === 'b'
            ? parsedPayload.drawOfferBy
            : null;
      }
      if ('quickEndOfferBy' in parsedPayload) {
        room.quickEndOfferBy =
          parsedPayload.quickEndOfferBy === 'w' || parsedPayload.quickEndOfferBy === 'b'
            ? parsedPayload.quickEndOfferBy
            : null;
      } else if (Array.isArray(parsedPayload.board)) {
        room.quickEndOfferBy = null;
      }

      room.seq = (room.seq || 1) + 1;
      room.lastPlayerSeenAt = Date.now();
      room.lastHeartbeatPersistedAt = Date.now();
      room.updatedAt = Date.now();
      await writeStoreAndMemory(kv, duelKey, room, 7200);
      await upsertActiveDuelSummary(room);
      return new Response(JSON.stringify({ ok: true, room }), {
        status: 200,
        headers: secHeaders,
      });
    }

    if (effectiveAction === 'duel_quick_end') {
      const duelCode = normalizeDuelCode(parsedPayload.roomCode);
      const side = parsedPayload.side === 'b' ? 'b' : 'w';
      const cancel = Boolean(parsedPayload.cancel);
      if (!duelCode) {
        return new Response(JSON.stringify({ error: 'Invalid room code' }), {
          status: 400,
          headers: secHeaders,
        });
      }
      const duelKey = scopedKey(`duel_room_${duelCode}`, roomParam);
      const room = await readStoreOrMemory(kv, duelKey, null);
      if (!room) {
        return new Response(JSON.stringify({ error: 'Room expired' }), {
          status: 404,
          headers: secHeaders,
        });
      }
      if (room.status === 'adjudicated') {
        return new Response(JSON.stringify({ ok: true, room, finalized: true }), {
          status: 200,
          headers: secHeaders,
        });
      }
      if (room.status !== 'playing') {
        return new Response(JSON.stringify({ error: 'Match is not currently in play' }), {
          status: 400,
          headers: secHeaders,
        });
      }

      if (cancel) {
        if (room.quickEndOfferBy === side) {
          room.quickEndOfferBy = null;
          room.seq = (room.seq || 1) + 1;
          room.updatedAt = Date.now();
          await writeStoreAndMemory(kv, duelKey, room, 7200);
        }
        return new Response(JSON.stringify({ ok: true, room, finalized: false }), {
          status: 200,
          headers: secHeaders,
        });
      }

      if (room.quickEndOfferBy && room.quickEndOfferBy !== side) {
        const adj = computeDuelMaterialAdjudication(room.board);
        room.status = 'adjudicated';
        room.winner = adj.winner;
        room.adjudication = {
          whitePts: adj.whitePts,
          blackPts: adj.blackPts,
          diff: adj.diff,
        };
        room.quickEndOfferBy = null;
        room.drawOfferBy = null;
        room.seq = (room.seq || 1) + 1;
        room.lastPlayerSeenAt = Date.now();
        room.updatedAt = Date.now();
        await writeStoreAndMemory(kv, duelKey, room, 3600);
        await upsertActiveDuelSummary(room);
        return new Response(JSON.stringify({ ok: true, room, finalized: true }), {
          status: 200,
          headers: secHeaders,
        });
      }

      room.quickEndOfferBy = side;
      room.seq = (room.seq || 1) + 1;
      room.lastPlayerSeenAt = Date.now();
      room.updatedAt = Date.now();
      await writeStoreAndMemory(kv, duelKey, room, 7200);
      return new Response(JSON.stringify({ ok: true, room, finalized: false }), {
        status: 200,
        headers: secHeaders,
      });
    }

    if (effectiveAction === 'duel_react') {
      const duelCode = normalizeDuelCode(parsedPayload.roomCode);
      const text = String(parsedPayload.text || '').trim();
      const side = parsedPayload.side === 'b' ? 'b' : 'w';
      if (!duelCode || !ALLOWED_REACTIONS.has(text)) {
        return new Response(JSON.stringify({ error: 'Invalid preset reaction' }), {
          status: 400,
          headers: secHeaders,
        });
      }
      const duelKey = scopedKey(`duel_room_${duelCode}`, roomParam);
      const room = await readStoreOrMemory(kv, duelKey, null);
      if (!room) {
        return new Response(JSON.stringify({ error: 'Room not found' }), {
          status: 404,
          headers: secHeaders,
        });
      }
      room.lastReaction = {
        side,
        callsign: side === 'w' ? room.white?.callsign || 'White' : room.black?.callsign || 'Black',
        text,
        at: Date.now(),
      };
      room.seq = (room.seq || 1) + 1;
      await writeStoreAndMemory(kv, duelKey, room, 86400);
      return new Response(JSON.stringify({ ok: true, room }), {
        status: 200,
        headers: secHeaders,
      });
    }

    // =========================================================================
    // B. AUTOMATED CLUB HIGHLIGHTS FEED (Strictly Structured Events, Zero Free Text)
    // =========================================================================
    if (effectiveAction === 'post_highlight') {
      const type = String(parsedPayload.type || '').trim();
      const callsign = sanitizeLabel(parsedPayload.callsign, 48);
      const house = ALLOWED_HOUSES.has(String(parsedPayload.house || '').toLowerCase())
        ? String(parsedPayload.house).toLowerCase()
        : 'warrior';

      if (!ALLOWED_HIGHLIGHT_TYPES.has(type) || !callsign) {
        return new Response(JSON.stringify({ error: 'Invalid highlight event' }), {
          status: 400,
          headers: secHeaders,
        });
      }

      const eventId = sanitizeLabel(parsedPayload.eventId || `hl_${Date.now()}`, 64);
      const feedBox = await readStoreOrMemory(kv, feedBlobKey, { items: [] });
      const items = Array.isArray(feedBox?.items) ? feedBox.items : [];
      if (items.some((x) => x.eventId === eventId)) {
        return new Response(JSON.stringify({ ok: true, duplicate: true }), {
          status: 200,
          headers: secHeaders,
        });
      }

      const cleanItem = {
        eventId,
        type,
        callsign,
        house,
        botId: ALLOWED_BOT_IDS.has(parsedPayload.botId) ? parsedPayload.botId : null,
        opponentCallsign: sanitizeLabel(parsedPayload.opponentCallsign, 48) || null,
        opponentHouse: ALLOWED_HOUSES.has(String(parsedPayload.opponentHouse || '').toLowerCase())
          ? String(parsedPayload.opponentHouse).toLowerCase()
          : null,
        accuracyPct:
          typeof parsedPayload.accuracyPct === 'number'
            ? Math.max(0, Math.min(100, Math.round(parsedPayload.accuracyPct)))
            : null,
        xp:
          typeof parsedPayload.xp === 'number'
            ? Math.max(0, Math.min(150, Math.round(parsedPayload.xp)))
            : 0,
        bonusHousePts:
          typeof parsedPayload.bonusHousePts === 'number'
            ? Math.max(0, Math.min(3, Math.round(parsedPayload.bonusHousePts)))
            : 0,
        moves:
          typeof parsedPayload.moves === 'number'
            ? Math.max(0, Math.min(400, Math.round(parsedPayload.moves)))
            : 0,
        streak:
          typeof parsedPayload.streak === 'number'
            ? Math.max(0, Math.min(365, Math.round(parsedPayload.streak)))
            : 0,
        roomCode: normalizeDuelCode(parsedPayload.roomCode) || null,
        createdAt: Date.now(),
      };

      items.unshift(cleanItem);
      await writeStoreAndMemory(kv, feedBlobKey, { items: items.slice(0, 60) });
      return new Response(JSON.stringify({ ok: true, item: cleanItem }), {
        status: 200,
        headers: secHeaders,
      });
    }

    // =========================================================================
    // C. HISTORICAL BOT RANKINGS & CONQUEST TRACKER
    // =========================================================================
    if (effectiveAction === 'record_bot_result') {
      const botId = String(parsedPayload.botId || '').trim();
      const outcome = String(parsedPayload.outcome || '').trim(); // 'pupil_win' | 'bot_win' | 'draw'
      const moves = Math.max(0, Math.min(400, Math.floor(Number(parsedPayload.moves) || 0)));
      const playerId = sanitizeLabel(parsedPayload.playerId, 32);
      const callsign = sanitizeLabel(parsedPayload.callsign, 48);
      const house = ALLOWED_HOUSES.has(String(parsedPayload.house || '').toLowerCase())
        ? String(parsedPayload.house).toLowerCase()
        : 'warrior';
      const accuracyPct =
        typeof parsedPayload.accuracyPct === 'number'
          ? Math.max(0, Math.min(100, Math.round(parsedPayload.accuracyPct)))
          : null;

      if (
        !ALLOWED_BOT_IDS.has(botId) ||
        !['pupil_win', 'bot_win', 'draw'].includes(outcome) ||
        moves < 6
      ) {
        return new Response(JSON.stringify({ error: 'Invalid bot result payload' }), {
          status: 400,
          headers: secHeaders,
        });
      }

      const botBox = await readStoreOrMemory(kv, botBlobKey, { bots: {} });
      const bots = botBox?.bots && typeof botBox.bots === 'object' ? botBox.bots : {};
      const baseElo = BOT_BASE_ELO[botId] || 1000;
      const entry = bots[botId] || {
        botId,
        liveElo: baseElo,
        games: 0,
        botWins: 0,
        pupilWins: 0,
        draws: 0,
        conqueredBy: [],
      };

      entry.games = (entry.games || 0) + 1;
      if (outcome === 'pupil_win') {
        entry.pupilWins = (entry.pupilWins || 0) + 1;
        entry.liveElo = Math.max(baseElo - 120, (entry.liveElo || baseElo) - 8);
        if (callsign) {
          const list = Array.isArray(entry.conqueredBy) ? entry.conqueredBy : [];
          const existing = list.find(
            (x) =>
              (playerId && x.playerId === playerId) ||
              x.callsign?.toLowerCase() === callsign.toLowerCase(),
          );
          if (existing) {
            existing.wins = (existing.wins || 1) + 1;
            if (accuracyPct && accuracyPct > (existing.bestAccuracy || 0)) {
              existing.bestAccuracy = accuracyPct;
            }
          } else {
            list.push({
              playerId,
              callsign,
              house,
              wins: 1,
              bestAccuracy: accuracyPct || null,
              firstConqueredAt: Date.now(),
            });
          }
          entry.conqueredBy = list.slice(-50);
        }
      } else if (outcome === 'bot_win') {
        entry.botWins = (entry.botWins || 0) + 1;
        entry.liveElo = Math.min(baseElo + 160, (entry.liveElo || baseElo) + 6);
      } else {
        entry.draws = (entry.draws || 0) + 1;
      }

      bots[botId] = entry;
      await writeStoreAndMemory(kv, botBlobKey, { bots });
      return new Response(JSON.stringify({ ok: true, botStats: bots }), {
        status: 200,
        headers: secHeaders,
      });
    }

    // =========================================================================
    // D. PUPIL JOIN REQUESTS & PRACTICE XP / BONUS HOUSE POINT CLAIMS
    // =========================================================================
    if (effectiveAction === 'join_request') {
      const callsign = String(parsedPayload.callsign || '').trim();
      const house = String(parsedPayload.house || '').trim().toLowerCase();
      const acknowledgedRules = Boolean(parsedPayload.acknowledgedRules);
      const requestId = String(parsedPayload.requestId || `join_${Date.now()}`).slice(0, 64);

      if (!ALLOWED_JOIN_CALLSIGNS.has(callsign) || !ALLOWED_HOUSES.has(house) || !acknowledgedRules) {
        return new Response(
          JSON.stringify({
            error: 'Please choose an approved Callsign, House, and confirm both rules.',
          }),
          { status: 400, headers: secHeaders },
        );
      }

      const liveData = await readStoreOrMemory(kv, blobKey, null);
      const takenOnLadder =
        liveData &&
        Array.isArray(liveData.players) &&
        liveData.players.some(
          (p) => String(p.name || '').toLowerCase() === callsign.toLowerCase(),
        );
      if (takenOnLadder) {
        return new Response(
          JSON.stringify({
            error: 'That Callsign is already on the Club Ladder. Please choose another!',
          }),
          { status: 409, headers: secHeaders },
        );
      }

      const joinInbox = await readStoreOrMemory(kv, joinBlobKey, { requests: [] });
      const requests = Array.isArray(joinInbox?.requests) ? joinInbox.requests : [];
      if (requests.some((r) => String(r.callsign || '').toLowerCase() === callsign.toLowerCase())) {
        return new Response(
          JSON.stringify({
            error: 'That Callsign is already pending teacher approval. Please choose another!',
          }),
          { status: 409, headers: secHeaders },
        );
      }

      requests.push({
        requestId,
        callsign,
        house,
        createdAt: Date.now(),
      });

      await writeStoreAndMemory(kv, joinBlobKey, { requests: requests.slice(-60) });
      return new Response(
        JSON.stringify({ success: true, callsign, house, persistent: Boolean(kv) }),
        { status: 200, headers: secHeaders },
      );
    }

    if (effectiveAction === 'xp_claim') {
      const playerId = String(parsedPayload.playerId || '').trim();
      const callsign = sanitizeLabel(parsedPayload.callsign, 48);
      const house = String(parsedPayload.house || '')
        .trim()
        .toLowerCase()
        .slice(0, 20);
      const source = ['ai', 'online_duel', 'daily_puzzle'].includes(parsedPayload.source)
        ? parsedPayload.source
        : 'ai';
      const level = sanitizeLabel(parsedPayload.level || 'elizabeth_i', 24);
      const outcome = ['win', 'draw', 'effort', 'solved'].includes(parsedPayload.outcome)
        ? parsedPayload.outcome
        : 'effort';
      const moves = Math.max(0, Math.min(400, Math.floor(Number(parsedPayload.moves) || 0)));
      const rawXp = Math.max(5, Math.min(85, Math.floor(Number(parsedPayload.xp) || 0)));
      const bonusHousePts =
        source === 'online_duel' && moves >= 10
          ? Math.max(0, Math.min(1, Math.floor(Number(parsedPayload.bonusHousePts) || 0)))
          : 0;
      const accuracyPct =
        typeof parsedPayload.accuracyPct === 'number'
          ? Math.max(0, Math.min(100, Math.round(parsedPayload.accuracyPct)))
          : null;
      const botConquered = ALLOWED_BOT_IDS.has(parsedPayload.botConquered)
        ? parsedPayload.botConquered
        : null;
      const opponentCallsign = sanitizeLabel(parsedPayload.opponentCallsign, 48) || null;
      const claimId = String(parsedPayload.claimId || `xp_${Date.now()}`).slice(0, 64);

      const minMoves = source === 'daily_puzzle' ? 1 : 6;
      if (!/^p_\d{4,20}$/.test(playerId) || !callsign || moves < minMoves) {
        return new Response(JSON.stringify({ error: 'Invalid XP claim payload' }), {
          status: 400,
          headers: secHeaders,
        });
      }

      const todayKey = new Date().toISOString().slice(0, 10);
      const [xpInbox, liveData] = await Promise.all([
        readStoreOrMemory(kv, xpBlobKey, { claims: [], dailyTotals: {}, processedIds: [] }),
        readStoreOrMemory(kv, blobKey, null),
      ]);
      const legacyClaims = Array.isArray(xpInbox.claims) ? xpInbox.claims : [];
      const processedSet = new Set(Array.isArray(xpInbox.processedIds) ? xpInbox.processedIds : []);
      const dailyTotals =
        xpInbox.dailyTotals && typeof xpInbox.dailyTotals === 'object' ? xpInbox.dailyTotals : {};

      Object.keys(dailyTotals).forEach((k) => {
        if (!k.startsWith(todayKey + ':')) delete dailyTotals[k];
      });

      if (processedSet.has(claimId) || legacyClaims.some((c) => c && c.claimId === claimId)) {
        return new Response(
          JSON.stringify({ success: true, duplicate: true, awardedXp: 0 }),
          { status: 200, headers: secHeaders },
        );
      }

      const ledgerKey = `${todayKey}:${playerId}`;
      const usedToday = Number(dailyTotals[ledgerKey] || 0);
      const remainingToday = Math.max(0, DAILY_CLOUD_XP_CAP - usedToday);
      if (remainingToday <= 0 && bonusHousePts <= 0) {
        return new Response(
          JSON.stringify({ success: true, capped: true, awardedXp: 0 }),
          { status: 200, headers: secHeaders },
        );
      }

      const grantedXp = Math.min(rawXp, remainingToday);
      dailyTotals[ledgerKey] = usedToday + grantedXp;
      processedSet.add(claimId);

      const claimRecord = {
        claimId,
        playerId,
        callsign,
        house,
        source,
        xp: grantedXp,
        bonusHousePts,
        accuracyPct,
        botConquered,
        opponentCallsign,
        level,
        outcome,
        moves,
        createdAt: Date.now(),
      };

      // Auto-apply any leftover legacy claims + this new XP claim directly onto the live Club Ladder
      let housePtsAwarded = bonusHousePts;
      if (liveData && Array.isArray(liveData.players)) {
        for (const oldClaim of legacyClaims) {
          if (!oldClaim || (oldClaim.claimId && processedSet.has(oldClaim.claimId) && oldClaim.claimId !== claimId)) {
            continue;
          }
          applyXpClaimToLiveClubState(liveData, oldClaim);
          if (oldClaim.claimId) processedSet.add(oldClaim.claimId);
        }
        const liveRes = applyXpClaimToLiveClubState(liveData, claimRecord);
        if (liveRes.applied) {
          housePtsAwarded = liveRes.housePtsAwarded;
        }
        await writeStoreAndMemory(kv, blobKey, liveData);
      }

      await writeStoreAndMemory(kv, xpBlobKey, {
        claims: [],
        dailyTotals,
        processedIds: [...processedSet].slice(-300),
      });

      // Mirror Chess Club XP into Whole-School Rankings if Callsign is valid or already on the board (creates unclaimed PIN slot if new)
      const cleanChessCallsign = String(callsign || '').trim();
      if (cleanChessCallsign && cleanChessCallsign.toLowerCase() !== 'sophie scholl' && ALLOWED_HOUSES.has(house) && (grantedXp > 0 || housePtsAwarded > 0)) {
        const sBoard = await readAndNormalizeSchoolBoard();
        const sEntries = Array.isArray(sBoard.entries) ? [...sBoard.entries] : [];
        const matchIdx = sEntries.findIndex(
          (e) => e && e.callsign && e.callsign.toLowerCase() === cleanChessCallsign.toLowerCase(),
        );
        if (matchIdx >= 0 || ALLOWED_JOIN_CALLSIGNS.has(cleanChessCallsign)) {
          if (matchIdx >= 0) {
            const prev = sEntries[matchIdx];
            // Chess XP is tracked strictly on the dedicated Chess tab (never mixed into Academic seasonPts!)
            sEntries[matchIdx] = {
              ...prev,
              chessPts: (Number(prev.chessPts) || 0) + grantedXp,
              updatedAt: Date.now(),
            };
          } else {
            sEntries.push({
              id: `sr_ch_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
              slotKey: `cs:${cleanChessCallsign.toLowerCase()}::UNSET`,
              pinHash: '', // Protected by Reserved Chess Roster until Teacher opens 10-Min Claim Window!
              callsign: cleanChessCallsign,
              initials: '',
              house,
              yearGroup: 'Y9',
              seasonPts: 0,
              weeklyPts: 0,
              blitzPts: 0,
              siegePts: 0,
              studyPts: 0,
              lessonsRead: 0,
              chessPts: grantedXp,
              runs: 1,
              createdAt: Date.now(),
              updatedAt: Date.now(),
            });
          }
          const nextHouseTotals = {
            victory: Number(sBoard.houseTotals?.victory) || 0,
            warrior: Number(sBoard.houseTotals?.warrior) || 0,
            dreadnought: Number(sBoard.houseTotals?.dreadnought) || 0,
            invincible: Number(sBoard.houseTotals?.invincible) || 0,
          };
          if (housePtsAwarded > 0) {
            nextHouseTotals[house] = (nextHouseTotals[house] || 0) + housePtsAwarded;
          }
          await writeStoreAndMemory(kv, schoolBoardKey, {
            ...sBoard,
            entries: sEntries,
            houseTotals: nextHouseTotals,
            updatedAt: Date.now(),
          });
        }
      }

      if ((outcome === 'win' || outcome === 'draw') && ALLOWED_HOUSES.has(house)) {
        const clubSession = await readStoreOrMemory(kv, clubSessionKey, { activeMode: 'none', updatedAt: 0 });
        if (
          maybePullCivilWarRope(clubSession, {
            house,
            pts: outcome === 'win' ? 3 : 1,
            allianceOverride: outcome === 'draw' ? 'draw' : null,
            label: `${callsign} (${source === 'online_duel' ? 'Live Duel' : 'Bot Win'})`,
          })
        ) {
          await writeStoreAndMemory(kv, clubSessionKey, clubSession);
        }
      }

      return new Response(
        JSON.stringify({
          success: true,
          autoBanked: true,
          awardedXp: grantedXp,
          housePtsAwarded,
          bonusHousePts,
          dailyTotal: dailyTotals[ledgerKey],
        }),
        { status: 200, headers: secHeaders },
      );
    }

    // Public Pupil Self-Log for Physical Over-the-Board Games (Auto-Live XP + House Points)
    if (effectiveAction === 'otb_self_log') {
      const playerId = String(parsedPayload.playerId || '').trim();
      const opponentId = String(parsedPayload.opponentId || '').trim();
      const callsign = sanitizeLabel(parsedPayload.callsign, 48);
      const opponentCallsign = sanitizeLabel(parsedPayload.opponentCallsign, 48);
      const outcome = ['win', 'draw', 'loss'].includes(parsedPayload.outcome)
        ? parsedPayload.outcome
        : '';
      const rawClaimId = String(parsedPayload.claimId || `otb_${Date.now()}`).slice(0, 64);
      const cleanClaimId = rawClaimId.replace(/[^a-zA-Z0-9_-]/g, '');

      if (
        !/^p_\d{4,20}$/.test(playerId) ||
        !/^p_\d{4,20}$/.test(opponentId) ||
        playerId === opponentId ||
        !outcome
      ) {
        return new Response(
          JSON.stringify({ ok: false, error: 'Please choose your opponent and match result.' }),
          { status: 400, headers: secHeaders },
        );
      }

      const todayKey = new Date().toISOString().slice(0, 10);
      const [xpInbox, liveData, clubSession] = await Promise.all([
        readStoreOrMemory(kv, xpBlobKey, { claims: [], dailyTotals: {}, processedIds: [], dailyOtbLogs: {} }),
        readStoreOrMemory(kv, blobKey, null),
        readStoreOrMemory(kv, clubSessionKey, { activeMode: 'none', updatedAt: 0 }),
      ]);

      const processedSet = new Set(Array.isArray(xpInbox.processedIds) ? xpInbox.processedIds : []);
      if (processedSet.has(rawClaimId)) {
        return new Response(
          JSON.stringify({ ok: true, duplicate: true, xpAwarded: 0, housePtsAwarded: 0 }),
          { status: 200, headers: secHeaders },
        );
      }

      const dailyOtbLogs =
        xpInbox.dailyOtbLogs && typeof xpInbox.dailyOtbLogs === 'object' ? { ...xpInbox.dailyOtbLogs } : {};
      Object.keys(dailyOtbLogs).forEach((k) => {
        if (!k.startsWith(todayKey + ':')) delete dailyOtbLogs[k];
      });
      const otbKey = `${todayKey}:${playerId}`;
      const loggedToday = Number(dailyOtbLogs[otbKey] || 0);
      if (loggedToday >= 6) {
        return new Response(
          JSON.stringify({
            ok: false,
            capped: true,
            error: "You've logged 6 physical board games today — great session!",
          }),
          { status: 429, headers: secHeaders },
        );
      }

      if (!liveData || !Array.isArray(liveData.players)) {
        return new Response(
          JSON.stringify({ ok: false, error: 'Club Ladder is not synced yet.' }),
          { status: 400, headers: secHeaders },
        );
      }

      const p1 = liveData.players.find(
        (p) =>
          p &&
          (p.id === playerId || (callsign && String(p.name || '').toLowerCase() === callsign.toLowerCase())),
      );
      const p2 = liveData.players.find(
        (p) =>
          p &&
          (p.id === opponentId ||
            (opponentCallsign && String(p.name || '').toLowerCase() === opponentCallsign.toLowerCase())),
      );
      if (!p1 || !p2 || p1.id === p2.id) {
        return new Response(
          JSON.stringify({ ok: false, error: 'Both players must be on the Club Ladder.' }),
          { status: 400, headers: secHeaders },
        );
      }

      let resultStr = '1-0';
      let xpAwarded = 15;
      let housePtsAwarded = 1;
      let oppXpAwarded = 15;
      let oppHousePtsAwarded = 1;

      p1.games = (Number(p1.games) || 0) + 1;
      p2.games = (Number(p2.games) || 0) + 1;

      if (outcome === 'win') {
        resultStr = '1-0';
        p1.won = (Number(p1.won) || 0) + 1;
        p2.lost = (Number(p2.lost) || 0) + 1;
        p1.rating = (Number(p1.rating) || 1000) + 15;
        p2.rating = Math.max(800, (Number(p2.rating) || 1000) - 15);
        xpAwarded = 30;
        housePtsAwarded = 3;
        oppXpAwarded = 15;
        oppHousePtsAwarded = 1;
      } else if (outcome === 'loss') {
        resultStr = '0-1';
        p2.won = (Number(p2.won) || 0) + 1;
        p1.lost = (Number(p1.lost) || 0) + 1;
        p2.rating = (Number(p2.rating) || 1000) + 15;
        p1.rating = Math.max(800, (Number(p1.rating) || 1000) - 15);
        xpAwarded = 15;
        housePtsAwarded = 1;
        oppXpAwarded = 30;
        oppHousePtsAwarded = 3;
      } else {
        resultStr = '½-½';
        p1.drawn = (Number(p1.drawn) || 0) + 1;
        p2.drawn = (Number(p2.drawn) || 0) + 1;
        xpAwarded = 20;
        housePtsAwarded = 2;
        oppXpAwarded = 20;
        oppHousePtsAwarded = 2;
      }

      p1.practiceXp = (Number(p1.practiceXp) || 0) + xpAwarded;
      p2.practiceXp = (Number(p2.practiceXp) || 0) + oppXpAwarded;

      if (!Array.isArray(liveData.matches)) liveData.matches = [];
      liveData.matches.unshift({
        id: `otb_${cleanClaimId}`,
        date: 'Physical Board (Self-Logged)',
        timestamp: Date.now(),
        round: 'Period 6 Board',
        white: p1.name,
        black: p2.name,
        whiteId: p1.id,
        blackId: p2.id,
        whiteHouse: p1.house,
        blackHouse: p2.house,
        result: resultStr,
        opening: 'Physical Board Match',
      });
      sortClubPlayersInPlace(liveData.players);
      liveData.syncedAt = Date.now();

      processedSet.add(rawClaimId);
      dailyOtbLogs[otbKey] = loggedToday + 1;

      const writes = [
        writeStoreAndMemory(kv, blobKey, liveData),
        writeStoreAndMemory(kv, xpBlobKey, {
          ...xpInbox,
          claims: Array.isArray(xpInbox.claims) ? xpInbox.claims : [],
          dailyTotals: xpInbox.dailyTotals || {},
          dailyOtbLogs,
          processedIds: [...processedSet].slice(-300),
        }),
        creditSchoolRankingsBatch([
          { callsign: p1.name, house: p1.house, xp: xpAwarded, housePts: housePtsAwarded },
          { callsign: p2.name, house: p2.house, xp: oppXpAwarded, housePts: oppHousePtsAwarded },
        ]),
      ];

      if (
        maybePullCivilWarRope(clubSession, {
          house: outcome === 'loss' ? p2.house : p1.house,
          pts: outcome === 'draw' ? 1 : 3,
          allianceOverride: outcome === 'draw' ? 'draw' : null,
          label:
            outcome === 'draw'
              ? `${p1.name} vs ${p2.name} Draw`
              : `${outcome === 'win' ? p1.name : p2.name} Board Win`,
        })
      ) {
        writes.push(writeStoreAndMemory(kv, clubSessionKey, clubSession));
      }

      await Promise.all(writes);

      return new Response(
        JSON.stringify({
          ok: true,
          xpAwarded,
          housePtsAwarded,
          oppXpAwarded,
          oppHousePtsAwarded,
          syncedAt: liveData.syncedAt,
        }),
        { status: 200, headers: secHeaders },
      );
    }

    // Public Pupil Live Bounty Claim (Server-Validated Bounty Points -> House Pts + XP)
    if (effectiveAction === 'club_bounty_claim') {
      const playerId = String(parsedPayload.playerId || '').trim();
      const callsign = sanitizeLabel(parsedPayload.callsign, 48);
      const house = String(parsedPayload.house || '').trim().toLowerCase();
      const bountyId = String(parsedPayload.bountyId || '').trim();
      const witnessCallsign = sanitizeLabel(parsedPayload.witnessCallsign || '', 48);
      const rawClaimId = String(parsedPayload.claimId || `bty_${Date.now()}`).slice(0, 64);
      const cleanClaimId = rawClaimId.replace(/[^a-zA-Z0-9_-]/g, '');

      const bounty = ALLOWED_CLUB_BOUNTIES[bountyId];
      if (!/^p_\d{4,20}$/.test(playerId) || !callsign || !bounty) {
        return new Response(
          JSON.stringify({ ok: false, error: 'Invalid bounty claim.' }),
          { status: 400, headers: secHeaders },
        );
      }

      const todayKey = new Date().toISOString().slice(0, 10);
      const [xpInbox, liveData, clubSession] = await Promise.all([
        readStoreOrMemory(kv, xpBlobKey, { claims: [], dailyTotals: {}, processedIds: [], dailyBounties: {} }),
        readStoreOrMemory(kv, blobKey, null),
        readStoreOrMemory(kv, clubSessionKey, { activeMode: 'none', updatedAt: 0 }),
      ]);

      const processedSet = new Set(Array.isArray(xpInbox.processedIds) ? xpInbox.processedIds : []);
      if (processedSet.has(rawClaimId)) {
        return new Response(
          JSON.stringify({ ok: true, duplicate: true, xpAwarded: 0, housePtsAwarded: 0 }),
          { status: 200, headers: secHeaders },
        );
      }

      const dailyBounties =
        xpInbox.dailyBounties && typeof xpInbox.dailyBounties === 'object' ? { ...xpInbox.dailyBounties } : {};
      Object.keys(dailyBounties).forEach((k) => {
        if (!k.startsWith(todayKey + ':')) delete dailyBounties[k];
      });
      const countKey = `${todayKey}:${playerId}`;
      const sameKey = `${todayKey}:${playerId}:${bountyId}`;
      if (Number(dailyBounties[sameKey] || 0) >= 1) {
        return new Response(
          JSON.stringify({ ok: false, error: `You've already claimed "${bounty.title}" today!` }),
          { status: 429, headers: secHeaders },
        );
      }
      if (Number(dailyBounties[countKey] || 0) >= 3) {
        return new Response(
          JSON.stringify({ ok: false, error: "You've claimed 3 Bounties today — save some for next week!" }),
          { status: 429, headers: secHeaders },
        );
      }

      const xpAwarded = bounty.pts * 15;
      const housePtsAwarded = bounty.pts;
      let resolvedHouse = ALLOWED_HOUSES.has(house) ? house : 'victory';
      let resolvedName = callsign;

      if (liveData && Array.isArray(liveData.players)) {
        const player = liveData.players.find(
          (p) =>
            p &&
            (p.id === playerId || String(p.name || '').toLowerCase() === callsign.toLowerCase()),
        );
        if (player) {
          resolvedHouse = ALLOWED_HOUSES.has(player.house) ? player.house : resolvedHouse;
          resolvedName = player.name || resolvedName;
          player.practiceXp = (Number(player.practiceXp) || 0) + xpAwarded;
          player.bonusPoints = (Number(player.bonusPoints) || 0) + housePtsAwarded;
          if (!Array.isArray(liveData.matches)) liveData.matches = [];
          liveData.matches.unshift({
            id: `xp_b_bty_${cleanClaimId}`,
            date: 'Thursday Period 6 Bounty',
            timestamp: Date.now(),
            round: `Bounty: ${bounty.title}`,
            white: player.name,
            black: witnessCallsign || 'Live Bounty Board',
            whiteId: player.id,
            whiteHouse: resolvedHouse,
            blackHouse: 'none',
            result: 'BONUS',
            bonusPoints: housePtsAwarded,
            opening: bounty.title,
          });
          sortClubPlayersInPlace(liveData.players);
          liveData.syncedAt = Date.now();
        }
      }

      if (!clubSession.bounties || typeof clubSession.bounties !== 'object') {
        clubSession.bounties = { recentClaims: [] };
      }
      const recentClaims = Array.isArray(clubSession.bounties.recentClaims)
        ? [...clubSession.bounties.recentClaims]
        : [];
      recentClaims.unshift({
        id: `bc_${cleanClaimId}`,
        playerId,
        playerName: resolvedName,
        house: resolvedHouse,
        bountyId: bounty.id,
        title: bounty.title,
        icon: bounty.icon,
        pts: housePtsAwarded,
        xpAwarded,
        witness: witnessCallsign || null,
        createdAt: Date.now(),
      });
      clubSession.bounties.recentClaims = recentClaims.slice(0, 16);
      clubSession.updatedAt = Date.now();

      maybePullCivilWarRope(clubSession, {
        house: resolvedHouse,
        pts: housePtsAwarded,
        label: `${resolvedName}: ${bounty.title}`,
      });

      processedSet.add(rawClaimId);
      dailyBounties[countKey] = Number(dailyBounties[countKey] || 0) + 1;
      dailyBounties[sameKey] = 1;

      const writes = [
        writeStoreAndMemory(kv, clubSessionKey, clubSession),
        writeStoreAndMemory(kv, xpBlobKey, {
          ...xpInbox,
          claims: Array.isArray(xpInbox.claims) ? xpInbox.claims : [],
          dailyTotals: xpInbox.dailyTotals || {},
          dailyBounties,
          processedIds: [...processedSet].slice(-300),
        }),
        creditSchoolRankingsBatch([
          { callsign: resolvedName, house: resolvedHouse, xp: xpAwarded, housePts: housePtsAwarded },
        ]),
      ];
      if (liveData && Array.isArray(liveData.players)) {
        writes.push(writeStoreAndMemory(kv, blobKey, liveData));
      }
      await Promise.all(writes);

      return new Response(
        JSON.stringify({ ok: true, bounty, xpAwarded, housePtsAwarded, clubSession }),
        { status: 200, headers: secHeaders },
      );
    }

    // Public Pupil Live 2-Min Puzzle Storm Solve (+10 XP per puzzle + 1 House Pt per 3 puzzles)
    if (effectiveAction === 'club_storm_solve') {
      const runId = sanitizeLabel(parsedPayload.runId, 64);
      const solveId = sanitizeLabel(parsedPayload.solveId || `stm_${Date.now()}`, 64);
      const cleanSolveId = solveId.replace(/[^a-zA-Z0-9_-]/g, '');
      const playerId = String(parsedPayload.playerId || '').trim();
      const callsign = sanitizeLabel(parsedPayload.callsign, 48);
      const house = String(parsedPayload.house || '').trim().toLowerCase();

      if (!runId || !/^p_\d{4,20}$/.test(playerId) || !callsign) {
        return new Response(JSON.stringify({ ok: false, error: 'Invalid puzzle solve payload' }), {
          status: 400,
          headers: secHeaders,
        });
      }

      const [clubSession, xpInbox, liveData] = await Promise.all([
        readStoreOrMemory(kv, clubSessionKey, { activeMode: 'none', updatedAt: 0 }),
        readStoreOrMemory(kv, xpBlobKey, { claims: [], dailyTotals: {}, processedIds: [] }),
        readStoreOrMemory(kv, blobKey, null),
      ]);

      const storm = clubSession?.storm;
      if (
        clubSession?.activeMode !== 'storm' ||
        !storm ||
        storm.runId !== runId ||
        Date.now() > Number(storm.endsAt || 0) + 8000
      ) {
        return new Response(
          JSON.stringify({ ok: false, expired: true, error: 'This Puzzle Storm round has ended!' }),
          { status: 409, headers: secHeaders },
        );
      }

      const processedSet = new Set(Array.isArray(xpInbox.processedIds) ? xpInbox.processedIds : []);
      if (processedSet.has(solveId)) {
        return new Response(
          JSON.stringify({ ok: true, duplicate: true, xpAwarded: 0, housePtsAwarded: 0, clubSession }),
          { status: 200, headers: secHeaders },
        );
      }

      if (!storm.houseTotals || typeof storm.houseTotals !== 'object') {
        storm.houseTotals = { victory: 0, warrior: 0, dreadnought: 0, invincible: 0 };
      }
      if (!storm.pupilScores || typeof storm.pupilScores !== 'object') {
        storm.pupilScores = {};
      }

      const prevEntry = storm.pupilScores[playerId] || {
        playerId,
        callsign,
        house: ALLOWED_HOUSES.has(house) ? house : 'victory',
        solved: 0,
        xpAwarded: 0,
      };
      if (Number(prevEntry.solved || 0) >= 40) {
        return new Response(
          JSON.stringify({ ok: true, capped: true, xpAwarded: 0, housePtsAwarded: 0, clubSession }),
          { status: 200, headers: secHeaders },
        );
      }

      const resolvedHouse = ALLOWED_HOUSES.has(prevEntry.house)
        ? prevEntry.house
        : ALLOWED_HOUSES.has(house)
          ? house
          : 'victory';
      const nextSolved = Number(prevEntry.solved || 0) + 1;
      const housePtsAwarded = nextSolved % 3 === 0 ? 1 : 0;
      const xpAwarded = 10;

      storm.pupilScores[playerId] = {
        playerId,
        callsign: prevEntry.callsign || callsign,
        house: resolvedHouse,
        solved: nextSolved,
        xpAwarded: Number(prevEntry.xpAwarded || 0) + xpAwarded,
      };
      storm.houseTotals[resolvedHouse] = (Number(storm.houseTotals[resolvedHouse]) || 0) + 1;
      clubSession.updatedAt = Date.now();

      if (liveData && Array.isArray(liveData.players)) {
        const player = liveData.players.find(
          (p) =>
            p &&
            (p.id === playerId || String(p.name || '').toLowerCase() === callsign.toLowerCase()),
        );
        if (player) {
          player.practiceXp = (Number(player.practiceXp) || 0) + xpAwarded;
          if (housePtsAwarded > 0) {
            player.bonusPoints = (Number(player.bonusPoints) || 0) + housePtsAwarded;
            if (!Array.isArray(liveData.matches)) liveData.matches = [];
            liveData.matches.unshift({
              id: `xp_b_stm_${cleanSolveId}`,
              date: 'Live Puzzle Storm Bonus',
              timestamp: Date.now(),
              round: 'Live 2-Min Puzzle Storm (3 Solved)',
              white: player.name,
              black: 'Laptop Puzzle Storm',
              whiteId: player.id,
              whiteHouse: resolvedHouse,
              blackHouse: 'none',
              result: 'BONUS',
              bonusPoints: housePtsAwarded,
              opening: 'Live Puzzle Storm',
            });
            sortClubPlayersInPlace(liveData.players);
          }
          liveData.syncedAt = Date.now();
        }
      }

      processedSet.add(solveId);
      const writes = [
        writeStoreAndMemory(kv, clubSessionKey, clubSession),
        writeStoreAndMemory(kv, xpBlobKey, {
          ...xpInbox,
          claims: Array.isArray(xpInbox.claims) ? xpInbox.claims : [],
          dailyTotals: xpInbox.dailyTotals || {},
          processedIds: [...processedSet].slice(-300),
        }),
        creditSchoolRankingsBatch([
          { callsign, house: resolvedHouse, xp: xpAwarded, housePts: housePtsAwarded },
        ]),
      ];
      if (liveData && Array.isArray(liveData.players)) {
        writes.push(writeStoreAndMemory(kv, blobKey, liveData));
      }
      await Promise.all(writes);

      return new Response(
        JSON.stringify({ ok: true, solved: nextSolved, xpAwarded, housePtsAwarded, clubSession }),
        { status: 200, headers: secHeaders },
      );
    }

    // Public Self-Service Pupil Passport Claim & PIN Verification (100% Callsign-Only — Zero PII)
    if (effectiveAction === 'passport_claim') {
      const rawCallsign = String(parsedPayload.callsign || '').trim();
      const callsign = ALLOWED_JOIN_CALLSIGNS.has(rawCallsign) ? rawCallsign : '';
      const house = String(parsedPayload.house || '').trim().toLowerCase();
      const yearGroup = String(parsedPayload.yearGroup || '').trim().toUpperCase();
      const rawPin = String(parsedPayload.claimPin || '').replace(/\D/g, '');

      if (!callsign) {
        return new Response(
          JSON.stringify({ ok: false, error: 'Please choose an official Historical Callsign from the list.' }),
          { status: 400, headers: secHeaders },
        );
      }
      if (!ALLOWED_HOUSES.has(house)) {
        return new Response(
          JSON.stringify({ ok: false, error: 'Please choose a valid House.' }),
          { status: 400, headers: secHeaders },
        );
      }
      if (!ALLOWED_SIEGE_YEARS.has(yearGroup)) {
        return new Response(
          JSON.stringify({ ok: false, error: 'Please choose a valid Year group (Y6–Y11 or KS2).' }),
          { status: 400, headers: secHeaders },
        );
      }
      if (!/^\d{4}$/.test(rawPin)) {
        return new Response(
          JSON.stringify({ ok: false, error: 'Choose a 4-digit Claim PIN (e.g. 4829).' }),
          { status: 400, headers: secHeaders },
        );
      }

      const claimMode =
        parsedPayload.mode === 'new' || parsedPayload.mode === 'login' ? parsedPayload.mode : '';

      // Anti-brute-force PIN lockout (5 wrong tries -> 5-minute cooldown per Callsign)
      const pinLockKey = scopedKey(`pin_lockout_${callsign.toLowerCase()}`, roomParam);
      const pinLockRec = await readStoreOrMemory(kv, pinLockKey, { fails: 0, lockedUntil: 0 });
      if (Number(pinLockRec?.lockedUntil || 0) > Date.now()) {
        const minsLeft = Math.max(1, Math.ceil((Number(pinLockRec.lockedUntil) - Date.now()) / 60000));
        return new Response(
          JSON.stringify({
            ok: false,
            pinLocked: true,
            error: `Too many wrong PIN attempts for "${callsign}". Please wait ${minsLeft} minute${minsLeft === 1 ? '' : 's'} — or ask your teacher to unlock it in Staff Mode.`,
          }),
          { status: 429, headers: secHeaders },
        );
      }

      // Award a starter/daily login check-in bonus (+10 pts for brand-new Callsign, +5 pts once/day on login)
      // so every scholar who claims or logs into a Callsign immediately appears with points & a rank on the board.
      const preBoard = await readAndNormalizeSchoolBoard();
      const todayKey = new Date().toISOString().slice(0, 10);
      const rawStudyLedger =
        preBoard.studyDailyLedger && typeof preBoard.studyDailyLedger === 'object'
          ? { ...preBoard.studyDailyLedger }
          : {};
      for (const k of Object.keys(rawStudyLedger)) {
        if (!k.startsWith(todayKey + ':')) delete rawStudyLedger[k];
      }
      const existingPre = (Array.isArray(preBoard.entries) ? preBoard.entries : []).find(
        (e) => e && e.callsign && e.callsign.toLowerCase() === callsign.toLowerCase(),
      );

      // Safeguard for pupils on a fresh/different device who had a retired historical-person handle:
      // If a New Player claim matches an existing retired handle with the EXACT same Year + House + PIN
      // and saved points/Chess XP, pause and let them 1-click transfer all points instead of creating a 0-pt duplicate!
      if (claimMode === 'new' && !existingPre && !parsedPayload.allowFreshDuplicate) {
        const candidatePinHash = await computeDigest(`school_pin_v1:${rawPin}`);
        const legacyMatches = (Array.isArray(preBoard.entries) ? preBoard.entries : [])
          .filter(
            (e) =>
              e &&
              e.callsign &&
              !ALLOWED_JOIN_CALLSIGNS.has(e.callsign) &&
              e.pinHash === candidatePinHash &&
              e.yearGroup === yearGroup &&
              e.house === house &&
              ((Number(e.seasonPts) || 0) > 0 || (Number(e.chessPts) || 0) > 0),
          )
          .sort(
            (a, b) =>
              (Number(b.seasonPts) || 0) +
              (Number(b.chessPts) || 0) -
              ((Number(a.seasonPts) || 0) + (Number(a.chessPts) || 0)),
          );
        if (legacyMatches.length > 0) {
          const topMatch = legacyMatches[0];
          const savedPts = Number(topMatch.seasonPts) || 0;
          const savedChess = Number(topMatch.chessPts) || 0;
          const ptsLabel =
            savedPts > 0
              ? `${savedPts.toLocaleString()} pts${savedChess > 0 ? ` + ${savedChess} Chess XP` : ''}`
              : `${savedChess} Chess XP`;
          return new Response(
            JSON.stringify({
              ok: false,
              legacyMatchFound: true,
              matchedLegacyCallsign: topMatch.callsign,
              matchedSeasonPts: savedPts,
              matchedChessPts: savedChess,
              error: `Hold on! Your Year, House & PIN match your previous handle "${topMatch.callsign}" (${ptsLabel}). Tap "Transfer All Points" below so your points carry straight across to "${callsign}"!`,
            }),
            { status: 409, headers: secHeaders },
          );
        }
      }
      const loginDayKey = `${todayKey}:${callsign.toLowerCase()}`;
      const prevStudyRec = rawStudyLedger[loginDayKey] || { lessons: [] };
      const prevSeenLessons = Array.isArray(prevStudyRec.lessons) ? [...prevStudyRec.lessons] : [];
      const alreadyCheckedInToday = prevSeenLessons.includes('__daily_login__');

      let welcomePts = 0;
      let extraBoardUpdates = null;
      if (!alreadyCheckedInToday) {
        welcomePts = !existingPre ? 10 : 5;
        prevSeenLessons.push('__daily_login__');
        rawStudyLedger[loginDayKey] = { lessons: prevSeenLessons };
        extraBoardUpdates = { studyDailyLedger: rawStudyLedger };
      }

      const incomingRelicIds = sanitizeRelicIds(parsedPayload.relicIds);
      const claimRes = await upsertUnifiedSchoolEntry({
        callsign,
        yearGroup,
        house,
        rawPin,
        mode: claimMode,
        source: welcomePts > 0 ? 'study' : 'passport',
        grantedPts: welcomePts,
        grantedHousePts: 0,
        relicIds: incomingRelicIds,
        relicsCount: incomingRelicIds.length,
        stealth: typeof parsedPayload.stealth === 'boolean' ? parsedPayload.stealth : undefined,
        extraBoardUpdates,
      });

      if (!claimRes.ok) {
        if (claimRes.wrongPin) {
          const nextFails = (Number(pinLockRec?.fails) || 0) + 1;
          const lockedUntil = nextFails >= 5 ? Date.now() + 5 * 60 * 1000 : 0;
          await writeStoreAndMemory(kv, pinLockKey, { fails: nextFails, lockedUntil }, 600);
        }
        return new Response(JSON.stringify(claimRes), { status: 409, headers: secHeaders });
      }
      if ((Number(pinLockRec?.fails) || 0) > 0 || Number(pinLockRec?.lockedUntil || 0) > 0) {
        await writeStoreAndMemory(kv, pinLockKey, { fails: 0, lockedUntil: 0 }, 60);
      }

      const reservedChessCallsigns = await getReservedChessCallsignsList();
      return new Response(
        JSON.stringify({
          ok: true,
          welcomePts,
          academicYear: claimRes.board.academicYear,
          weekKey: claimRes.board.weekKey,
          chessClaimWindowUntil: Number(claimRes.board.chessClaimWindowUntil || 0),
          reservedChessCallsigns,
          podiumAudio: claimRes.board.podiumAudio || null,
          entries: claimRes.board.entries,
          houseTotals: claimRes.board.houseTotals,
          alumniHall: Array.isArray(claimRes.board.alumniHall) ? claimRes.board.alumniHall : [],
          updatedAt: claimRes.board.updatedAt,
        }),
        { status: 200, headers: secHeaders },
      );
    }

    // Public PIN-Verified Stealth Mode Toggle (Mystery Scholar mask in Top 10)
    if (effectiveAction === 'passport_stealth') {
      const rawCallsign = String(parsedPayload.callsign || '').trim();
      const callsign = await resolveAcceptedSubmissionCallsign(rawCallsign);
      const rawPin = String(parsedPayload.claimPin || '').replace(/\D/g, '');
      const nextStealth = Boolean(parsedPayload.stealth);

      if (!callsign || !/^\d{4}$/.test(rawPin)) {
        return new Response(
          JSON.stringify({ ok: false, error: 'Valid Historical Callsign and 4-digit PIN required.' }),
          { status: 400, headers: secHeaders },
        );
      }

      const board = await readAndNormalizeSchoolBoard();
      const entries = Array.isArray(board.entries) ? [...board.entries] : [];
      const lower = callsign.toLowerCase();
      const idx = entries.findIndex((e) => e && e.callsign && e.callsign.toLowerCase() === lower);
      if (idx < 0) {
        return new Response(
          JSON.stringify({ ok: false, error: 'Could not find that Callsign on the board.' }),
          { status: 409, headers: secHeaders },
        );
      }

      const target = entries[idx];
      const pinHash = await computeDigest(`school_pin_v1:${rawPin}`);
      if (target.pinHash && target.pinHash !== pinHash) {
        return new Response(
          JSON.stringify({ ok: false, error: 'Could not verify your Callsign and 4-digit PIN.' }),
          { status: 409, headers: secHeaders },
        );
      }

      entries[idx] = {
        ...target,
        stealth: nextStealth,
        updatedAt: Date.now(),
      };
      const nextBoard = {
        ...board,
        entries,
        updatedAt: Date.now(),
      };
      await writeStoreAndMemory(kv, schoolBoardKey, nextBoard);

      // Never force-regenerate on Stealth toggle (turning Stealth ON hides the audio bar immediately at zero token cost)
      if (!nextStealth) {
        const audioJob = maybeGenerateTopThreeAudio(nextBoard).catch(() => null);
        if (ctx && typeof ctx.waitUntil === 'function') {
          ctx.waitUntil(audioJob);
        }
      }

      const reservedChessCallsigns = await getReservedChessCallsignsList();
      return new Response(
        JSON.stringify({
          ok: true,
          stealth: nextStealth,
          academicYear: nextBoard.academicYear,
          weekKey: nextBoard.weekKey,
          chessClaimWindowUntil: Number(nextBoard.chessClaimWindowUntil || 0),
          reservedChessCallsigns,
          podiumAudio: sanitizePodiumAudioForPublic(nextBoard.podiumAudio),
          entries: sanitizeSchoolEntriesForPublic(entries),
          houseTotals: nextBoard.houseTotals || { victory: 0, warrior: 0, dreadnought: 0, invincible: 0 },
          alumniHall: Array.isArray(nextBoard.alumniHall) ? nextBoard.alumniHall : [],
          updatedAt: nextBoard.updatedAt,
        }),
        { status: 200, headers: secHeaders },
      );
    }

    // Public PIN-Verified Callsign Migration (retains 100% of points, House, Year & PIN when swapping a retired handle)
    if (effectiveAction === 'passport_migrate') {
      const oldCallsign = String(parsedPayload.oldCallsign || '').trim();
      const rawNew = String(parsedPayload.newCallsign || '').trim();
      const newCallsign = ALLOWED_JOIN_CALLSIGNS.has(rawNew) ? rawNew : '';
      const rawPin = String(parsedPayload.claimPin || '').replace(/\D/g, '');

      if (!oldCallsign || ALLOWED_JOIN_CALLSIGNS.has(oldCallsign)) {
        return new Response(
          JSON.stringify({ ok: false, error: 'Your previous handle does not require migration.' }),
          { status: 400, headers: secHeaders },
        );
      }
      if (!newCallsign) {
        return new Response(
          JSON.stringify({ ok: false, error: 'Please choose a new Historical Role, Artefact, or Place from the list.' }),
          { status: 400, headers: secHeaders },
        );
      }
      if (!/^\d{4}$/.test(rawPin)) {
        return new Response(
          JSON.stringify({ ok: false, error: 'Enter your 4-digit Claim PIN to confirm the title swap.' }),
          { status: 400, headers: secHeaders },
        );
      }

      const pinLockKey = scopedKey(`pin_lockout_${oldCallsign.toLowerCase()}`, roomParam);
      const pinLockRec = await readStoreOrMemory(kv, pinLockKey, { fails: 0, lockedUntil: 0 });
      if (Number(pinLockRec?.lockedUntil || 0) > Date.now()) {
        const minsLeft = Math.max(1, Math.ceil((Number(pinLockRec.lockedUntil) - Date.now()) / 60000));
        return new Response(
          JSON.stringify({
            ok: false,
            pinLocked: true,
            error: `Too many wrong PIN attempts for "${oldCallsign}". Please wait ${minsLeft} minute${minsLeft === 1 ? '' : 's'} — or ask your teacher to unlock it in Staff Mode.`,
          }),
          { status: 429, headers: secHeaders },
        );
      }

      const board = await readAndNormalizeSchoolBoard();
      const entries = Array.isArray(board.entries) ? [...board.entries] : [];
      const oldLower = oldCallsign.toLowerCase();
      const newLower = newCallsign.toLowerCase();

      const idx = entries.findIndex((e) => e && e.callsign && e.callsign.toLowerCase() === oldLower);
      if (idx < 0) {
        return new Response(
          JSON.stringify({ ok: false, notFound: true, error: `Could not find "${oldCallsign}" on the Rankings board.` }),
          { status: 404, headers: secHeaders },
        );
      }

      const conflict = entries.find((e, i) => i !== idx && e && e.callsign && e.callsign.toLowerCase() === newLower && e.pinHash);
      if (conflict) {
        return new Response(
          JSON.stringify({
            ok: false,
            alreadyTaken: true,
            error: `"${newCallsign}" has already been claimed by another scholar! Please pick another Historical Title.`,
          }),
          { status: 409, headers: secHeaders },
        );
      }

      if (await isReservedChessClubHandle(newCallsign)) {
        const windowUntil = Number(board.chessClaimWindowUntil || 0);
        if (Date.now() > windowUntil) {
          return new Response(
            JSON.stringify({
              ok: false,
              reservedChess: true,
              error: `🛡️ "${newCallsign}" is a Reserved Chess Club Handle! Ask your teacher to open the 10-Minute Chess Claim Window or pick another Historical Title.`,
            }),
            { status: 409, headers: secHeaders },
          );
        }
      }

      const target = entries[idx];
      const pinHash = await computeDigest(`school_pin_v1:${rawPin}`);
      if (target.pinHash && target.pinHash !== pinHash) {
        const nextFails = (Number(pinLockRec?.fails) || 0) + 1;
        const lockedUntil = nextFails >= 5 ? Date.now() + 5 * 60 * 1000 : 0;
        await writeStoreAndMemory(kv, pinLockKey, { fails: nextFails, lockedUntil }, 600);
        return new Response(
          JSON.stringify({
            ok: false,
            wrongPin: true,
            error: `Wrong 4-digit PIN for "${oldCallsign}". Double-check your PIN, or ask your teacher to unlock it in Staff Mode.`,
          }),
          { status: 409, headers: secHeaders },
        );
      }
      if ((Number(pinLockRec?.fails) || 0) > 0 || Number(pinLockRec?.lockedUntil || 0) > 0) {
        await writeStoreAndMemory(kv, pinLockKey, { fails: 0, lockedUntil: 0 }, 60);
      }

      const resolvedYear = ALLOWED_SIEGE_YEARS.has(target.yearGroup) ? target.yearGroup : 'Y10';
      const resolvedHouse = ALLOWED_HOUSES.has(target.house) ? target.house : 'victory';
      entries[idx] = {
        ...target,
        callsign: newCallsign,
        slotKey: computePassportSlotKey(newCallsign, resolvedYear),
        pinHash: target.pinHash || pinHash,
        updatedAt: Date.now(),
      };
      const nextBoard = { ...board, entries, updatedAt: Date.now() };
      await writeStoreAndMemory(kv, schoolBoardKey, nextBoard);

      // Sync Chess Club player name in live_session if matched
      try {
        const liveChess = await readStoreOrMemory(kv, blobKey, null);
        if (liveChess && Array.isArray(liveChess.players)) {
          let chessDirty = false;
          const nextPlayers = liveChess.players.map((p) => {
            if (!p) return p;
            const pName = String(p.name || p.callsign || '').trim().toLowerCase();
            if (pName === oldLower) {
              chessDirty = true;
              return {
                ...p,
                name: newCallsign,
                ...(p.nickname ? { nickname: newCallsign } : {}),
                ...(p.realName && String(p.realName).trim().toLowerCase() === oldLower ? { realName: newCallsign } : {}),
                ...(p.callsign ? { callsign: newCallsign } : {}),
              };
            }
            return p;
          });
          if (chessDirty) {
            await writeStoreAndMemory(kv, blobKey, { ...liveChess, players: nextPlayers, updatedAt: Date.now() });
          }
        }
      } catch (_) {}

      // Sync Siege Defense & Rapid Blitz leaderboards so old handle scores move to the new title too
      for (const boardKey of [siegeBoardKey, recallBoardKey]) {
        try {
          const subBoard = await readStoreOrMemory(kv, boardKey, null);
          if (subBoard && Array.isArray(subBoard.entries)) {
            let subDirty = false;
            const nextSubEntries = subBoard.entries.map((entry) => {
              if (!entry || !entry.callsign) return entry;
              if (String(entry.callsign).trim().toLowerCase() === oldLower) {
                subDirty = true;
                return { ...entry, callsign: newCallsign, updatedAt: Date.now() };
              }
              return entry;
            });
            if (subDirty) {
              await writeStoreAndMemory(kv, boardKey, {
                ...subBoard,
                entries: nextSubEntries,
                updatedAt: Date.now(),
              });
            }
          }
        } catch (_) {}
      }

      const reservedChessCallsigns = await getReservedChessCallsignsList();
      return new Response(
        JSON.stringify({
          ok: true,
          migratedFrom: oldCallsign,
          migratedTo: newCallsign,
          passport: {
            callsign: newCallsign,
            yearGroup: resolvedYear,
            house: resolvedHouse,
            stealth: Boolean(target.stealth),
          },
          academicYear: nextBoard.academicYear,
          weekKey: nextBoard.weekKey,
          chessClaimWindowUntil: Number(nextBoard.chessClaimWindowUntil || 0),
          reservedChessCallsigns,
          podiumAudio: sanitizePodiumAudioForPublic(nextBoard.podiumAudio),
          entries: sanitizeSchoolEntriesForPublic(entries),
          houseTotals: nextBoard.houseTotals || { victory: 0, warrior: 0, dreadnought: 0, invincible: 0 },
          alumniHall: Array.isArray(nextBoard.alumniHall) ? nextBoard.alumniHall : [],
          updatedAt: nextBoard.updatedAt,
        }),
        { status: 200, headers: secHeaders },
      );
    }

    // Public Anti-Spam Daily Login Check-In & Active Browsing XP Submission
    // (+5 pts daily login check-in + +15 pts per unique lesson/view explored, max 8 unique pages/day)
    if (effectiveAction === 'study_submit') {
      const rawCallsign = String(parsedPayload.callsign || '').trim();
      const callsign = await resolveAcceptedSubmissionCallsign(rawCallsign);
      const house = String(parsedPayload.house || '').trim().toLowerCase();
      const yearGroup = String(parsedPayload.yearGroup || '').trim().toUpperCase();
      const rawPin = String(parsedPayload.claimPin || '').replace(/\D/g, '');
      const lessonKey = sanitizeLabel(parsedPayload.lessonKey || '', 72);
      const unitId = sanitizeLabel(parsedPayload.unitId || '', 36);

      if (!callsign || !ALLOWED_HOUSES.has(house) || !ALLOWED_SIEGE_YEARS.has(yearGroup) || !/^\d{4}$/.test(rawPin) || !lessonKey) {
        return new Response(
          JSON.stringify({ ok: false, error: 'Valid Historical Callsign Passport & lesson key required for Study XP.' }),
          { status: 400, headers: secHeaders },
        );
      }

      // Block Y7-Y11 secondary scholars from farming KS2 primary units for leaderboard points
      if (unitId.toLowerCase().startsWith('ks2_') && ['Y7', 'Y8', 'Y9', 'Y10', 'Y11'].includes(yearGroup)) {
        return new Response(
          JSON.stringify({ ok: true, ks2CrossStageBlocked: true, grantedPts: 0 }),
          { status: 200, headers: secHeaders },
        );
      }

      const board = await readAndNormalizeSchoolBoard();
      const todayKey = new Date().toISOString().slice(0, 10);
      const rawLedger = board.studyDailyLedger && typeof board.studyDailyLedger === 'object' ? { ...board.studyDailyLedger } : {};
      for (const k of Object.keys(rawLedger)) {
        if (!k.startsWith(todayKey + ':')) delete rawLedger[k];
      }

      const daySlotKey = `${todayKey}:${callsign.toLowerCase()}`;
      const legacySlotKey = `${todayKey}:${computePassportSlotKey(callsign, yearGroup)}`;
      const prevRec = rawLedger[daySlotKey] || rawLedger[legacySlotKey] || { lessons: [] };
      const seenLessons = Array.isArray(prevRec.lessons) ? [...prevRec.lessons] : [];

      if (seenLessons.includes(lessonKey)) {
        return new Response(
          JSON.stringify({ ok: true, alreadyCredited: true, grantedPts: 0 }),
          { status: 200, headers: secHeaders },
        );
      }

      const isDailyLogin = lessonKey === '__daily_login__';
      const browsedCount = seenLessons.filter((k) => k !== '__daily_login__').length;
      if (!isDailyLogin && browsedCount >= 5) {
        return new Response(
          JSON.stringify({ ok: true, dailyCapped: true, grantedPts: 0 }),
          { status: 200, headers: secHeaders },
        );
      }

      seenLessons.push(lessonKey);
      rawLedger[daySlotKey] = { lessons: seenLessons };
      if (legacySlotKey !== daySlotKey) delete rawLedger[legacySlotKey];

      const grantedPts = isDailyLogin ? 5 : 10;
      const nextBrowsedCount = isDailyLogin ? browsedCount : browsedCount + 1;
      const grantedHousePts = !isDailyLogin && nextBrowsedCount === 5 ? 1 : 0;

      const syncRes = await upsertUnifiedSchoolEntry({
        callsign,
        yearGroup,
        house,
        rawPin,
        source: 'study',
        grantedPts,
        grantedHousePts,
        lessonsIncrement: isDailyLogin ? 0 : 1,
        unitId,
        extraBoardUpdates: { studyDailyLedger: rawLedger },
      });

      if (!syncRes.ok) {
        return new Response(JSON.stringify(syncRes), { status: 409, headers: secHeaders });
      }

      const isFrozen = Boolean(syncRes.pointsFrozen);
      const reservedChessCallsigns = await getReservedChessCallsignsList();
      return new Response(
        JSON.stringify({
          ok: true,
          pointsFrozen: isFrozen,
          pointsFreezeAt: syncRes.pointsFreezeAt || 0,
          grantedPts: isFrozen ? 0 : grantedPts,
          grantedHousePts: isFrozen ? 0 : grantedHousePts,
          isDailyLogin,
          lessonsToday: nextBrowsedCount,
          academicYear: syncRes.board.academicYear,
          weekKey: syncRes.board.weekKey,
          chessClaimWindowUntil: Number(syncRes.board.chessClaimWindowUntil || 0),
          reservedChessCallsigns,
          podiumAudio: syncRes.board.podiumAudio || null,
          entries: syncRes.board.entries,
          houseTotals: syncRes.board.houseTotals,
          alumniHall: Array.isArray(syncRes.board.alumniHall) ? syncRes.board.alumniHall : [],
          updatedAt: syncRes.board.updatedAt,
        }),
        { status: 200, headers: secHeaders },
      );
    }

    // Public Anti-Spam Literary Companion Read-Aloud XP (+25 Reading Pts per unique story, max 4 stories/day)
    if (effectiveAction === 'reading_submit') {
      const rawCallsign = String(parsedPayload.callsign || '').trim();
      const callsign = await resolveAcceptedSubmissionCallsign(rawCallsign);
      const house = String(parsedPayload.house || '').trim().toLowerCase();
      const yearGroup = String(parsedPayload.yearGroup || '').trim().toUpperCase();
      const rawPin = String(parsedPayload.claimPin || '').replace(/\D/g, '');
      const storyKey = sanitizeLabel(parsedPayload.storyKey || '', 72);
      const unitId = sanitizeLabel(parsedPayload.unitId || '', 36);

      if (!callsign || !ALLOWED_HOUSES.has(house) || !ALLOWED_SIEGE_YEARS.has(yearGroup) || !/^\d{4}$/.test(rawPin) || !storyKey) {
        return new Response(
          JSON.stringify({ ok: false, error: 'Valid Historical Callsign Passport, 4-digit PIN, and story key required for Reading XP.' }),
          { status: 400, headers: secHeaders },
        );
      }

      // Block Y7-Y11 secondary scholars from farming KS2 primary stories for leaderboard points
      if (unitId.toLowerCase().startsWith('ks2_') && ['Y7', 'Y8', 'Y9', 'Y10', 'Y11'].includes(yearGroup)) {
        return new Response(
          JSON.stringify({ ok: true, ks2CrossStageBlocked: true, grantedPts: 0, grantedHousePts: 0 }),
          { status: 200, headers: secHeaders },
        );
      }

      const board = await readAndNormalizeSchoolBoard();
      const todayKey = new Date().toISOString().slice(0, 10);
      const lower = callsign.toLowerCase();

      const readingStoryLedger =
        board.readingStoryLedger && typeof board.readingStoryLedger === 'object'
          ? { ...board.readingStoryLedger }
          : {};
      const seenStories = Array.isArray(readingStoryLedger[lower]) ? [...readingStoryLedger[lower]] : [];
      if (seenStories.includes(storyKey)) {
        return new Response(
          JSON.stringify({ ok: true, alreadyCredited: true, grantedPts: 0, grantedHousePts: 0 }),
          { status: 200, headers: secHeaders },
        );
      }

      const readingDailyLedger =
        board.readingDailyLedger && typeof board.readingDailyLedger === 'object'
          ? { ...board.readingDailyLedger }
          : {};
      for (const k of Object.keys(readingDailyLedger)) {
        if (!k.startsWith(todayKey + ':')) delete readingDailyLedger[k];
      }
      const dailySlotKey = `${todayKey}:${lower}`;
      const todayCount = Number(readingDailyLedger[dailySlotKey]) || 0;
      if (todayCount >= 4) {
        return new Response(
          JSON.stringify({ ok: true, dailyCapped: true, grantedPts: 0, grantedHousePts: 0, storiesToday: todayCount }),
          { status: 200, headers: secHeaders },
        );
      }

      seenStories.push(storyKey);
      readingStoryLedger[lower] = seenStories.slice(-120);
      readingDailyLedger[dailySlotKey] = todayCount + 1;

      const grantedPts = 25;
      const grantedHousePts = seenStories.length % 2 === 0 ? 1 : 0;

      const syncRes = await upsertUnifiedSchoolEntry({
        callsign,
        yearGroup,
        house,
        rawPin,
        source: 'reading',
        grantedPts,
        grantedHousePts,
        storiesIncrement: 1,
        unitId,
        extraBoardUpdates: { readingStoryLedger, readingDailyLedger },
      });

      if (!syncRes.ok) {
        return new Response(JSON.stringify(syncRes), { status: 409, headers: secHeaders });
      }

      const isFrozen = Boolean(syncRes.pointsFrozen);
      const reservedChessCallsigns = await getReservedChessCallsignsList();
      return new Response(
        JSON.stringify({
          ok: true,
          pointsFrozen: isFrozen,
          pointsFreezeAt: syncRes.pointsFreezeAt || 0,
          grantedPts: isFrozen ? 0 : grantedPts,
          grantedHousePts: isFrozen ? 0 : grantedHousePts,
          storiesToday: todayCount + 1,
          academicYear: syncRes.board.academicYear,
          weekKey: syncRes.board.weekKey,
          chessClaimWindowUntil: Number(syncRes.board.chessClaimWindowUntil || 0),
          reservedChessCallsigns,
          podiumAudio: syncRes.board.podiumAudio || null,
          entries: syncRes.board.entries,
          houseTotals: syncRes.board.houseTotals,
          alumniHall: Array.isArray(syncRes.board.alumniHall) ? syncRes.board.alumniHall : [],
          updatedAt: syncRes.board.updatedAt,
        }),
        { status: 200, headers: secHeaders },
      );
    }

    // Public Anti-Spam Active Retrieval & Arcade Submission:
    // - Pure Retrieval (Quizzes, Flashcards, Cloze, Match, Solo Do Now): 300 pts/day full XP, then +10 XP Repetition Bonus up to 600 pts/day.
    // - Arcade & Escape Rooms: Separate 120 pts/day cap so pure revision always leads.
    if (effectiveAction === 'quiz_submit') {
      const rawCallsign = String(parsedPayload.callsign || '').trim();
      const callsign = await resolveAcceptedSubmissionCallsign(rawCallsign);
      const house = String(parsedPayload.house || '').trim().toLowerCase();
      const yearGroup = String(parsedPayload.yearGroup || '').trim().toUpperCase();
      const rawPin = String(parsedPayload.claimPin || '').replace(/\D/g, '');
      const mode = sanitizeLabel(parsedPayload.mode || 'quiz', 24).toLowerCase();
      const accuracy = Math.max(0, Math.min(100, Math.round(Number(parsedPayload.accuracy) || 0)));
      const totalItems = Math.max(1, Math.min(100, Math.round(Number(parsedPayload.total) || 5)));
      const requestedPts = Math.max(0, Math.min(50, Math.round(Number(parsedPayload.requestedPts) || 0)));
      const unitId = sanitizeLabel(parsedPayload.unitId || '', 36);
      const sessionId = sanitizeLabel(parsedPayload.sessionId || '', 64);

      if (!callsign || !ALLOWED_HOUSES.has(house) || !ALLOWED_SIEGE_YEARS.has(yearGroup) || !/^\d{4}$/.test(rawPin)) {
        return new Response(
          JSON.stringify({ ok: false, error: 'Valid Historical Callsign Passport & 4-digit PIN required.' }),
          { status: 400, headers: secHeaders },
        );
      }

      // Block Y7-Y11 secondary scholars from farming KS2 primary quizzes
      if (unitId.toLowerCase().startsWith('ks2_') && ['Y7', 'Y8', 'Y9', 'Y10', 'Y11'].includes(yearGroup)) {
        return new Response(
          JSON.stringify({ ok: true, ks2CrossStageBlocked: true, grantedPts: 0, grantedHousePts: 0 }),
          { status: 200, headers: secHeaders },
        );
      }

      // Enforce 60%+ accuracy floor on scored quizzes/arcade (matching the prize banner)
      if (mode !== 'flashcards' && mode !== 'local_catchup' && accuracy < 60) {
        return new Response(
          JSON.stringify({ ok: true, belowAccuracyFloor: true, grantedPts: 0, grantedHousePts: 0 }),
          { status: 200, headers: secHeaders },
        );
      }

      const DAILY_QUIZ_FULL_CAP = 300;
      const DAILY_QUIZ_SAFETY_MAX = 600;
      const DAILY_ARCADE_CAP = 120;
      const DAILY_FLASHCARD_CAP = 40;
      const isArcadeMode = mode === 'arcade' || mode === 'escape_room';
      const isFlashcardMode = mode === 'flashcards';

      const board = await readAndNormalizeSchoolBoard();
      const todayKey = new Date().toISOString().slice(0, 10);
      const rawLedger =
        board.quizDailyLedger && typeof board.quizDailyLedger === 'object' ? { ...board.quizDailyLedger } : {};
      for (const k of Object.keys(rawLedger)) {
        if (!k.startsWith(todayKey + ':')) delete rawLedger[k];
      }

      const daySlotKey = `${todayKey}:${callsign.toLowerCase()}`;
      const prevRec = rawLedger[daySlotKey] || {
        pts: 0,
        quizPts: 0,
        arcadePts: 0,
        flashcardPts: 0,
        sessions: [],
        lastSubmitAt: 0,
        recentDevices: [],
      };
      const seenSessions = Array.isArray(prevRec.sessions) ? [...prevRec.sessions] : [];
      const prevQuizPts =
        typeof prevRec.quizPts === 'number'
          ? Math.max(0, prevRec.quizPts)
          : Math.max(0, Number(prevRec.pts) || 0);
      const prevArcadePts = Math.max(0, Number(prevRec.arcadePts) || 0);
      const prevFlashcardPts = Math.max(0, Number(prevRec.flashcardPts) || 0);
      const prevCombinedPts = prevQuizPts + prevArcadePts;

      // 20-second cooldown between quiz submissions to stop rapid/simultaneous multi-device farming
      const nowMs = Date.now();
      if (mode !== 'local_catchup' && nowMs - Number(prevRec.lastSubmitAt || 0) < 20000) {
        return new Response(
          JSON.stringify({
            ok: true,
            cooldown: true,
            grantedPts: 0,
            grantedHousePts: 0,
            isArcadeMode,
            isFlashcardMode,
            quizPtsToday: prevQuizPts,
            arcadePtsToday: prevArcadePts,
            flashcardPtsToday: prevFlashcardPts,
            dailyTotal: isArcadeMode
              ? prevArcadePts
              : isFlashcardMode
                ? prevFlashcardPts
                : prevQuizPts,
          }),
          { status: 200, headers: secHeaders },
        );
      }

      // Anonymous daily device fingerprint hash (never stores raw IP or User-Agent) to flag multi-device sharing in Staff Mode
      const clientIp = request.headers.get('cf-connecting-ip') || request.headers.get('x-forwarded-for') || '';
      const clientUa = (request.headers.get('user-agent') || '').slice(0, 120);
      const deviceFp = (await computeDigest(`dev:${todayKey}:${clientIp}:${clientUa}`)).slice(0, 10);
      const recentDevices = (Array.isArray(prevRec.recentDevices) ? prevRec.recentDevices : [])
        .filter((d) => d && d.fp && nowMs - Number(d.at || 0) < 10 * 60 * 1000 && d.fp !== deviceFp);
      recentDevices.push({ fp: deviceFp, at: nowMs });
      const multiDeviceFlagAt = recentDevices.length >= 2 ? nowMs : 0;

      const effectiveSessionKey = mode === 'local_catchup' ? 'local_catchup' : sessionId;
      if (effectiveSessionKey && seenSessions.includes(effectiveSessionKey)) {
        return new Response(
          JSON.stringify({
            ok: true,
            duplicate: true,
            grantedPts: 0,
            grantedHousePts: 0,
            isArcadeMode,
            quizPtsToday: prevQuizPts,
            arcadePtsToday: prevArcadePts,
            dailyTotal: isArcadeMode ? prevArcadePts : prevQuizPts,
          }),
          { status: 200, headers: secHeaders },
        );
      }

      // Server-computed points (clamped & anti-tamper, while honouring genuine +10/+15/+20/+25 XP UI awards)
      let basePts = 15;
      if (mode === 'local_catchup') {
        basePts = Math.max(5, Math.min(45, requestedPts || 15));
      } else if (isArcadeMode) {
        basePts = Math.max(10, Math.min(30, requestedPts || 20));
      } else if (isFlashcardMode) {
        basePts = 10;
      } else if (accuracy >= 95) {
        basePts = Math.max(25, Math.min(30, requestedPts || 25));
      } else if (accuracy >= 80) {
        basePts = Math.max(20, Math.min(25, requestedPts || 20));
      } else if (accuracy >= 60) {
        basePts = Math.max(15, Math.min(20, requestedPts || 15));
      } else {
        basePts = Math.max(5, Math.min(15, requestedPts || 10));
      }

      let grantedPts = 0;
      let dailyCapped = false;
      let isRepetitionBonus = false;
      let nextQuizPts = prevQuizPts;
      let nextArcadePts = prevArcadePts;
      let nextFlashcardPts = prevFlashcardPts;

      if (isArcadeMode) {
        const remArcade = Math.max(0, DAILY_ARCADE_CAP - prevArcadePts);
        grantedPts = Math.min(basePts, remArcade);
        dailyCapped = remArcade <= 0;
        nextArcadePts = prevArcadePts + grantedPts;
      } else if (isFlashcardMode) {
        const remFc = Math.max(0, DAILY_FLASHCARD_CAP - prevFlashcardPts);
        const remSafety = Math.max(0, DAILY_QUIZ_SAFETY_MAX - prevQuizPts);
        grantedPts = Math.min(basePts, remFc, remSafety);
        dailyCapped = remFc <= 0 || remSafety <= 0;
        nextFlashcardPts = prevFlashcardPts + grantedPts;
        nextQuizPts = prevQuizPts + grantedPts;
      } else if (prevQuizPts < DAILY_QUIZ_FULL_CAP) {
        const remFull = DAILY_QUIZ_FULL_CAP - prevQuizPts;
        grantedPts = Math.min(basePts, Math.max(10, remFull));
        nextQuizPts = prevQuizPts + grantedPts;
      } else if (prevQuizPts < DAILY_QUIZ_SAFETY_MAX) {
        const repBonus = accuracy >= 60 ? 10 : 5;
        grantedPts = Math.min(repBonus, DAILY_QUIZ_SAFETY_MAX - prevQuizPts);
        isRepetitionBonus = grantedPts > 0;
        dailyCapped = grantedPts <= 0;
        nextQuizPts = prevQuizPts + grantedPts;
      } else {
        dailyCapped = true;
      }

      const nextCombinedPts = nextQuizPts + nextArcadePts;
      const nextBucketTotal = isArcadeMode
        ? nextArcadePts
        : isFlashcardMode
          ? nextFlashcardPts
          : nextQuizPts;

      // Award +1 House Point at every 60 pts combined daily retrieval milestone
      const prevHouseMilestones = Math.floor(prevCombinedPts / 60);
      const nextHouseMilestones = Math.floor(nextCombinedPts / 60);
      const grantedHousePts = Math.max(0, nextHouseMilestones - prevHouseMilestones);

      if (effectiveSessionKey) seenSessions.push(effectiveSessionKey);
      rawLedger[daySlotKey] = {
        pts: nextCombinedPts,
        quizPts: nextQuizPts,
        arcadePts: nextArcadePts,
        flashcardPts: nextFlashcardPts,
        sessions: seenSessions.slice(-70),
        lastSubmitAt: nowMs,
        recentDevices: recentDevices.slice(-5),
      };

      const incomingQuizRelicIds = sanitizeRelicIds(parsedPayload.relicIds);
      const incomingQuizRelicsCount = Math.max(
        Math.round(Number(parsedPayload.relicsCount) || 0),
        incomingQuizRelicIds.length,
      );

      const syncRes = await upsertUnifiedSchoolEntry({
        callsign,
        yearGroup,
        house,
        rawPin,
        source: 'quiz',
        grantedPts,
        grantedHousePts,
        quizzesIncrement: grantedPts > 0 ? 1 : 0,
        accuracy,
        relicIds: incomingQuizRelicIds,
        relicsCount: incomingQuizRelicsCount,
        unitId,
        multiDeviceFlagAt,
        extraBoardUpdates: { quizDailyLedger: rawLedger },
      });

      if (!syncRes.ok) {
        return new Response(JSON.stringify(syncRes), { status: 409, headers: secHeaders });
      }

      const isFrozen = Boolean(syncRes.pointsFrozen);
      const reservedChessCallsigns = await getReservedChessCallsignsList();
      return new Response(
        JSON.stringify({
          ok: true,
          pointsFrozen: isFrozen,
          pointsFreezeAt: syncRes.pointsFreezeAt || 0,
          grantedPts: isFrozen ? 0 : grantedPts,
          grantedHousePts: isFrozen ? 0 : grantedHousePts,
          dailyCapped,
          isArcadeMode,
          isFlashcardMode,
          isRepetitionBonus,
          quizPtsToday: nextQuizPts,
          arcadePtsToday: nextArcadePts,
          flashcardPtsToday: nextFlashcardPts,
          dailyTotal: nextBucketTotal,
          dailyCap: isArcadeMode
            ? DAILY_ARCADE_CAP
            : isFlashcardMode
              ? DAILY_FLASHCARD_CAP
              : DAILY_QUIZ_FULL_CAP,
          academicYear: syncRes.board.academicYear,
          weekKey: syncRes.board.weekKey,
          chessClaimWindowUntil: Number(syncRes.board.chessClaimWindowUntil || 0),
          reservedChessCallsigns,
          podiumAudio: syncRes.board.podiumAudio || null,
          entries: syncRes.board.entries,
          houseTotals: syncRes.board.houseTotals,
          alumniHall: Array.isArray(syncRes.board.alumniHall) ? syncRes.board.alumniHall : [],
          updatedAt: syncRes.board.updatedAt,
        }),
        { status: 200, headers: secHeaders },
      );
    }

    // Public Safeguarding-Validated Siege Defense Season Ladder Submission (100% Callsign-Only + 4-digit Claim PIN)
    if (effectiveAction === 'siege_submit') {
      const rawCallsign = String(parsedPayload.callsign || '').trim();
      const callsign = await resolveAcceptedSubmissionCallsign(rawCallsign);
      const rawHouse = String(parsedPayload.house || '').trim().toLowerCase();
      const house = ALLOWED_HOUSES.has(rawHouse) ? rawHouse : 'victory';
      const yearGroup = String(parsedPayload.yearGroup || '').trim().toUpperCase();
      const rawPin = String(parsedPayload.claimPin || '').replace(/\D/g, '');
      const score = Math.max(0, Math.min(250000, Math.round(Number(parsedPayload.score) || 0)));
      const wave = Math.max(1, Math.min(60, Math.round(Number(parsedPayload.wave) || 1)));
      const accuracy = Math.max(0, Math.min(100, Math.round(Number(parsedPayload.accuracy) || 0)));
      const unitId = sanitizeLabel(parsedPayload.unitId || '', 36);

      if (!callsign) {
        return new Response(
          JSON.stringify({ ok: false, error: 'Please choose an official Historical Callsign from the list.' }),
          { status: 400, headers: secHeaders },
        );
      }
      if (!ALLOWED_SIEGE_YEARS.has(yearGroup)) {
        return new Response(
          JSON.stringify({ ok: false, error: 'Please choose a valid Year group.' }),
          { status: 400, headers: secHeaders },
        );
      }
      if (unitId.toLowerCase().startsWith('ks2_') && ['Y7', 'Y8', 'Y9', 'Y10', 'Y11'].includes(yearGroup)) {
        return new Response(
          JSON.stringify({ ok: true, ks2CrossStageBlocked: true, grantedLadderPts: 0, grantedHousePts: 0 }),
          { status: 200, headers: secHeaders },
        );
      }
      if (!/^\d{4}$/.test(rawPin)) {
        return new Response(
          JSON.stringify({ ok: false, error: 'Valid 4-digit Claim PIN required.' }),
          { status: 400, headers: secHeaders },
        );
      }
      if (accuracy < 60) {
        return new Response(
          JSON.stringify({
            ok: false,
            error: 'Reach at least 60% quiz accuracy to earn Season Ladder & House Points!',
          }),
          { status: 400, headers: secHeaders },
        );
      }

      if (unitId.toLowerCase().startsWith('ks2_') && ['Y7', 'Y8', 'Y9', 'Y10', 'Y11'].includes(yearGroup)) {
        return new Response(
          JSON.stringify({ ok: true, ks2CrossStageBlocked: true, grantedLadderPts: 0, grantedHousePts: 0 }),
          { status: 200, headers: secHeaders },
        );
      }

      const maxPlausibleScore = wave * 4500 + 2500;
      const clampedScore = Math.min(score, maxPlausibleScore);
      const pinDigest = await computeDigest(`siege_pin:${callsign.toLowerCase()}:${yearGroup}:${house}:${rawPin}`);
      const pinTag = pinDigest.slice(0, 10);

      const scholarMult = accuracy >= 85 ? 1.5 : accuracy >= 75 ? 1.2 : 1.0;
      const baseLadderPts = Math.min(60, Math.round(clampedScore / 2200) + wave * 2);
      const rawLadderPts = Math.round(baseLadderPts * scholarMult);
      const rawHousePts = Math.max(1, (wave >= 12 ? 1 : 0) + (accuracy >= 85 ? 1 : 0));

      const schoolBoardForFreeze = await readAndNormalizeSchoolBoard();
      const siegeFreeze = resolvePointsFreezeState(schoolBoardForFreeze);
      if (siegeFreeze.isFrozen) {
        const frozenSiege = await readAndNormalizeSiegeBoard();
        return new Response(
          JSON.stringify({
            ok: true,
            pointsFrozen: true,
            pointsFreezeAt: siegeFreeze.freezeAt,
            grantedLadderPts: 0,
            grantedHousePts: 0,
            entries: (frozenSiege.entries || []).slice(0, 20),
            houseTotals: frozenSiege.houseTotals || { victory: 0, warrior: 0, dreadnought: 0, invincible: 0 },
            updatedAt: frozenSiege.updatedAt || Date.now(),
          }),
          { status: 200, headers: secHeaders },
        );
      }

      const board = await readAndNormalizeSiegeBoard();

      const entries = Array.isArray(board.entries) ? [...board.entries] : [];
      const houseTotals = {
        victory: Number(board.houseTotals?.victory) || 0,
        warrior: Number(board.houseTotals?.warrior) || 0,
        dreadnought: Number(board.houseTotals?.dreadnought) || 0,
        invincible: Number(board.houseTotals?.invincible) || 0,
      };
      const dailyRuns = board.dailyRuns && typeof board.dailyRuns === 'object' ? { ...board.dailyRuns } : {};
      const dayKey = new Date().toISOString().slice(0, 10);
      for (const k of Object.keys(dailyRuns)) {
        if (!k.startsWith(dayKey)) delete dailyRuns[k];
      }
      const runKey = `${dayKey}:${pinTag}`;
      const runsToday = Number(dailyRuns[runKey]) || 0;
      const dailyCapped = runsToday >= 3;
      const grantedLadderPts = dailyCapped ? 0 : rawLadderPts;
      const grantedHousePts = dailyCapped ? 0 : rawHousePts;

      if (!dailyCapped) {
        dailyRuns[runKey] = runsToday + 1;
        houseTotals[house] = (houseTotals[house] || 0) + grantedHousePts;
      }

      const callsignLower = callsign.toLowerCase();
      const existingIdx = entries.findIndex(
        (e) =>
          e &&
          ((e.callsign && String(e.callsign).trim().toLowerCase() === callsignLower) ||
            e.pinTag === pinTag),
      );
      if (existingIdx >= 0) {
        const prev = entries[existingIdx];
        entries[existingIdx] = {
          ...prev,
          pinTag,
          callsign: callsign || prev.callsign || '',
          house,
          yearGroup,
          seasonPts: (Number(prev.seasonPts) || Number(prev.score) || 0) + grantedLadderPts,
          bestScore: Math.max(Number(prev.bestScore) || Number(prev.score) || 0, clampedScore),
          score: (Number(prev.seasonPts) || Number(prev.score) || 0) + grantedLadderPts,
          wave: Math.max(Number(prev.wave) || 1, wave),
          runs: (Number(prev.runs) || 1) + 1,
          accuracy: Math.max(Number(prev.accuracy) || 0, accuracy),
          unitId: unitId || prev.unitId || '',
          updatedAt: Date.now(),
        };
      } else {
        entries.push({
          id: `sd_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          pinTag,
          callsign,
          house,
          yearGroup,
          seasonPts: grantedLadderPts,
          bestScore: clampedScore,
          score: grantedLadderPts,
          wave,
          runs: 1,
          accuracy,
          unitId,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        });
      }

      // Verify First-Claim PIN Lock & mirror points into Whole-School Unified Rankings
      const schoolSync = await upsertUnifiedSchoolEntry({
        callsign,
        yearGroup,
        house,
        rawPin,
        source: 'siege',
        grantedPts: grantedLadderPts,
        grantedHousePts: grantedHousePts,
        wave,
        accuracy,
        unitId,
      });
      if (!schoolSync.ok) {
        return new Response(JSON.stringify(schoolSync), { status: 409, headers: secHeaders });
      }

      entries.sort((a, b) => (b.seasonPts || b.score || 0) - (a.seasonPts || a.score || 0) || b.wave - a.wave);
      const trimmedEntries = entries.slice(0, 30);

      const nextBoard = {
        rebalanceVersion: 3,
        entries: trimmedEntries,
        houseTotals,
        dailyRuns,
        updatedAt: Date.now(),
      };
      await writeStoreAndMemory(kv, siegeBoardKey, nextBoard);

      return new Response(
        JSON.stringify({
          ok: true,
          dailyCapped,
          grantedLadderPts,
          grantedHousePts,
          runsToday: dailyRuns[runKey] || runsToday,
          entries: trimmedEntries.slice(0, 20),
          houseTotals,
          updatedAt: nextBoard.updatedAt,
        }),
        { status: 200, headers: secHeaders },
      );
    }

    // Public Safeguarding-Validated Recall Blitz Leaderboard Submission (100% Callsign-Only + 4-digit PIN)
    if (effectiveAction === 'recall_submit') {
      const rawCallsign = String(parsedPayload.callsign || '').trim();
      const callsign = await resolveAcceptedSubmissionCallsign(rawCallsign);
      const rawHouse = String(parsedPayload.house || '').trim().toLowerCase();
      const house = ALLOWED_HOUSES.has(rawHouse) ? rawHouse : 'victory';
      const yearGroup = String(parsedPayload.yearGroup || '').trim().toUpperCase();
      const rawPin = String(parsedPayload.claimPin || '').replace(/\D/g, '');
      const cardsMastered = Math.max(1, Math.min(40, Math.round(Number(parsedPayload.cardsMastered) || 1)));
      const maxCombo = Math.max(1, Math.min(40, Math.round(Number(parsedPayload.maxCombo) || 1)));
      const accuracy = Math.max(0, Math.min(100, Math.round(Number(parsedPayload.accuracy) || 0)));
      const relicIds = sanitizeRelicIds(parsedPayload.relicIds);
      const relicsCount = Math.max(
        0,
        Math.min(80, Math.round(Number(parsedPayload.relicsCount) || 0)),
        relicIds.length,
      );
      const unitId = sanitizeLabel(parsedPayload.unitId || '', 36);

      if (!callsign) {
        return new Response(
          JSON.stringify({ ok: false, error: 'Please choose an official Historical Callsign from the list.' }),
          { status: 400, headers: secHeaders },
        );
      }
      if (!ALLOWED_SIEGE_YEARS.has(yearGroup)) {
        return new Response(
          JSON.stringify({ ok: false, error: 'Please choose a valid Year group.' }),
          { status: 400, headers: secHeaders },
        );
      }
      if (unitId.toLowerCase().startsWith('ks2_') && ['Y7', 'Y8', 'Y9', 'Y10', 'Y11'].includes(yearGroup)) {
        return new Response(
          JSON.stringify({ ok: true, ks2CrossStageBlocked: true, grantedLadderPts: 0, grantedHousePts: 0 }),
          { status: 200, headers: secHeaders },
        );
      }
      if (!/^\d{4}$/.test(rawPin)) {
        return new Response(
          JSON.stringify({ ok: false, error: 'Valid 4-digit Claim PIN required.' }),
          { status: 400, headers: secHeaders },
        );
      }
      if (accuracy < 60) {
        return new Response(
          JSON.stringify({
            ok: false,
            error: 'Score at least 60% first-try accuracy to post to the Recall Blitz Leaderboard!',
          }),
          { status: 400, headers: secHeaders },
        );
      }

      const recallSchoolBoardForFreeze = await readAndNormalizeSchoolBoard();
      const recallFreeze = resolvePointsFreezeState(recallSchoolBoardForFreeze);
      if (recallFreeze.isFrozen) {
        const frozenRecall = await readAndNormalizeRecallBoard();
        return new Response(
          JSON.stringify({
            ok: true,
            pointsFrozen: true,
            pointsFreezeAt: recallFreeze.freezeAt,
            grantedLadderPts: 0,
            grantedHousePts: 0,
            entries: (frozenRecall.entries || []).slice(0, 20),
            houseTotals: frozenRecall.houseTotals || { victory: 0, warrior: 0, dreadnought: 0, invincible: 0 },
            weekKey: frozenRecall.weekKey || '',
            updatedAt: frozenRecall.updatedAt || Date.now(),
          }),
          { status: 200, headers: secHeaders },
        );
      }

      const pinDigest = await computeDigest(`recall_pin:${callsign.toLowerCase()}:${yearGroup}:${house}:${rawPin}`);
      const pinTag = pinDigest.slice(0, 10);

      const scholarBonus = accuracy >= 85;
      const basePts = Math.min(40, cardsMastered * 2 + Math.min(10, maxCombo));
      const rawLadderPts = Math.round(basePts * (scholarBonus ? 1.5 : 1.0));
      const rawHousePts = cardsMastered >= 12 && scholarBonus ? 2 : 1;

      // Compute Monday ISO week key (YYYY-MM-DD of current UTC Monday)
      const nowDate = new Date();
      const dayOfWeek = nowDate.getUTCDay() || 7;
      const mondayDate = new Date(
        Date.UTC(nowDate.getUTCFullYear(), nowDate.getUTCMonth(), nowDate.getUTCDate() - dayOfWeek + 1),
      );
      const currentWeekKey = mondayDate.toISOString().slice(0, 10);

      const board = await readStoreOrMemory(kv, recallBoardKey, {
        entries: [],
        houseTotals: { victory: 0, warrior: 0, dreadnought: 0, invincible: 0 },
        dailyRuns: {},
        weekKey: currentWeekKey,
        updatedAt: 0,
      });

      const weekRolledOver = board.weekKey && board.weekKey !== currentWeekKey;
      const entries = (Array.isArray(board.entries) ? board.entries : []).map((e) =>
        weekRolledOver ? { ...e, weeklyPts: 0 } : { ...e },
      );

      const houseTotals = {
        victory: Number(board.houseTotals?.victory) || 0,
        warrior: Number(board.houseTotals?.warrior) || 0,
        dreadnought: Number(board.houseTotals?.dreadnought) || 0,
        invincible: Number(board.houseTotals?.invincible) || 0,
      };
      const dailyRuns = board.dailyRuns && typeof board.dailyRuns === 'object' ? { ...board.dailyRuns } : {};
      const dayKey = nowDate.toISOString().slice(0, 10);
      for (const k of Object.keys(dailyRuns)) {
        if (!k.startsWith(dayKey)) delete dailyRuns[k];
      }
      const runKey = `${dayKey}:${pinTag}`;
      const runsToday = Number(dailyRuns[runKey]) || 0;
      const dailyCapped = runsToday >= 5;
      const grantedLadderPts = dailyCapped ? 0 : rawLadderPts;
      const grantedHousePts = dailyCapped ? 0 : rawHousePts;

      if (!dailyCapped) {
        dailyRuns[runKey] = runsToday + 1;
        houseTotals[house] = (houseTotals[house] || 0) + grantedHousePts;
      }

      const existingIdx = entries.findIndex((e) => e.pinTag === pinTag);
      if (existingIdx >= 0) {
        const prev = entries[existingIdx];
        const nextSeason = (Number(prev.seasonPts) || 0) + grantedLadderPts;
        const nextWeekly = (Number(prev.weeklyPts) || 0) + grantedLadderPts;
        entries[existingIdx] = {
          ...prev,
          callsign: callsign || prev.callsign || '',
          seasonPts: nextSeason,
          weeklyPts: nextWeekly,
          maxCombo: Math.max(Number(prev.maxCombo) || 1, maxCombo),
          runs: (Number(prev.runs) || 1) + 1,
          cardsTotal: (Number(prev.cardsTotal) || 0) + cardsMastered,
          accuracy: Math.max(Number(prev.accuracy) || 0, accuracy),
          relicIds: mergeRelicIdArrays(prev.relicIds, relicIds),
          relicsCount: Math.max(Number(prev.relicsCount) || 0, relicsCount),
          unitId,
          updatedAt: Date.now(),
        };
      } else {
        entries.push({
          id: `rb_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          pinTag,
          callsign,
          house,
          yearGroup,
          seasonPts: grantedLadderPts,
          weeklyPts: grantedLadderPts,
          maxCombo,
          runs: 1,
          cardsTotal: cardsMastered,
          accuracy,
          relicIds,
          relicsCount,
          unitId,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        });
      }

      // Verify First-Claim PIN Lock & mirror points into Whole-School Unified Rankings
      const schoolSync = await upsertUnifiedSchoolEntry({
        callsign,
        yearGroup,
        house,
        rawPin,
        source: 'blitz',
        grantedPts: grantedLadderPts,
        grantedHousePts: grantedHousePts,
        maxCombo,
        accuracy,
        relicIds,
        relicsCount,
        unitId,
      });
      if (!schoolSync.ok) {
        return new Response(JSON.stringify(schoolSync), { status: 409, headers: secHeaders });
      }

      // Preserve up to top 15 entries per Year Group (capped at 60 overall) so every year group retains its own ladder
      entries.sort((a, b) => (b.seasonPts || 0) - (a.seasonPts || 0) || (b.maxCombo || 0) - (a.maxCombo || 0));
      const perYearCounts = {};
      const trimmedEntries = [];
      for (const item of entries) {
        const yg = item.yearGroup || 'Y11';
        perYearCounts[yg] = (perYearCounts[yg] || 0) + 1;
        if (perYearCounts[yg] <= 15 && trimmedEntries.length < 60) {
          trimmedEntries.push(item);
        }
      }

      const nextBoard = {
        entries: trimmedEntries,
        houseTotals,
        dailyRuns,
        weekKey: currentWeekKey,
        updatedAt: Date.now(),
      };
      await writeStoreAndMemory(kv, recallBoardKey, nextBoard);

      return new Response(
        JSON.stringify({
          ok: true,
          dailyCapped,
          grantedLadderPts,
          grantedHousePts,
          runsToday: dailyRuns[runKey] || runsToday,
          entries: trimmedEntries,
          houseTotals,
          weekKey: currentWeekKey,
          updatedAt: nextBoard.updatedAt,
        }),
        { status: 200, headers: secHeaders },
      );
    }

    // =========================================================================
    // E. TEACHER-AUTHENTICATED ACTIONS
    // =========================================================================
    const passkeyHeader = request.headers.get('x-teacher-passkey');
    const authorized = await isAuthorizedHeader(passkeyHeader, env);
    if (!authorized) {
      return new Response(JSON.stringify({ ok: false, error: 'Unauthorized teacher passkey' }), {
        status: 401,
        headers: secHeaders,
      });
    }

    if (effectiveAction === 'verify_staff_passkey') {
      return new Response(JSON.stringify({ ok: true, verified: true }), {
        status: 200,
        headers: secHeaders,
      });
    }

    if (effectiveAction === 'club_session_update') {
      const prevSession = await readStoreOrMemory(kv, clubSessionKey, {
        activeMode: 'none',
        updatedAt: 0,
      });
      const allowedModes = new Set([
        'none',
        'chaos',
        'civilwar',
        'storm',
        'bounties',
        'throne',
        'bughouse',
        'relay',
      ]);
      const nextMode = allowedModes.has(parsedPayload.activeMode)
        ? parsedPayload.activeMode
        : prevSession.activeMode || 'none';

      const nextSession = {
        ...prevSession,
        activeMode: nextMode,
        updatedAt: Date.now(),
      };
      if (parsedPayload.chaos && typeof parsedPayload.chaos === 'object') {
        nextSession.chaos = parsedPayload.chaos;
      }
      if (parsedPayload.civilWar && typeof parsedPayload.civilWar === 'object') {
        const prevRecent = Array.isArray(prevSession.civilWar?.recentEvents)
          ? prevSession.civilWar.recentEvents
          : [];
        nextSession.civilWar = {
          ...parsedPayload.civilWar,
          recentEvents: Array.isArray(parsedPayload.civilWar.recentEvents)
            ? parsedPayload.civilWar.recentEvents.slice(0, 14)
            : prevRecent,
        };
      }
      if (parsedPayload.storm && typeof parsedPayload.storm === 'object') {
        nextSession.storm = parsedPayload.storm;
      }
      if (parsedPayload.bounties && typeof parsedPayload.bounties === 'object') {
        nextSession.bounties = parsedPayload.bounties;
      }

      await writeStoreAndMemory(kv, clubSessionKey, nextSession);
      return new Response(JSON.stringify({ ok: true, clubSession: nextSession }), {
        status: 200,
        headers: secHeaders,
      });
    }

    if (effectiveAction === 'club_activity_credit') {
      const credits = Array.isArray(parsedPayload.credits) ? parsedPayload.credits.slice(0, 12) : [];
      const houseBonuses = Array.isArray(parsedPayload.houseBonuses)
        ? parsedPayload.houseBonuses.slice(0, 8)
        : [];
      await creditSchoolRankingsBatch(credits, houseBonuses);

      let updatedSession = null;
      if (parsedPayload.civilWarPull && typeof parsedPayload.civilWarPull === 'object') {
        const clubSession = await readStoreOrMemory(kv, clubSessionKey, {
          activeMode: 'none',
          updatedAt: 0,
        });
        if (maybePullCivilWarRope(clubSession, parsedPayload.civilWarPull)) {
          await writeStoreAndMemory(kv, clubSessionKey, clubSession);
          updatedSession = clubSession;
        }
      }

      return new Response(JSON.stringify({ ok: true, clubSession: updatedSession }), {
        status: 200,
        headers: secHeaders,
      });
    }

    if (effectiveAction === 'siege_clear') {
      const targetId = parsedPayload.entryId ? String(parsedPayload.entryId) : '';
      const board = await readStoreOrMemory(kv, siegeBoardKey, {
        entries: [],
        houseTotals: { victory: 0, warrior: 0, dreadnought: 0, invincible: 0 },
        dailyLedger: {},
        updatedAt: 0,
      });
      const nextBoard = targetId
        ? {
            ...board,
            entries: (board.entries || []).filter((e) => e.id !== targetId),
            updatedAt: Date.now(),
          }
          : {
            rebalanceVersion: 2,
            entries: [],
            houseTotals: { victory: 0, warrior: 0, dreadnought: 0, invincible: 0 },
            dailyLedger: {},
            updatedAt: Date.now(),
          };
      await writeStoreAndMemory(kv, siegeBoardKey, nextBoard);
      return new Response(
        JSON.stringify({
          ok: true,
          entries: nextBoard.entries.slice(0, 20),
          houseTotals: nextBoard.houseTotals,
        }),
        { status: 200, headers: secHeaders },
      );
    }

    if (effectiveAction === 'recall_clear') {
      const targetId = parsedPayload.entryId ? String(parsedPayload.entryId) : '';
      const board = await readStoreOrMemory(kv, recallBoardKey, {
        entries: [],
        houseTotals: { victory: 0, warrior: 0, dreadnought: 0, invincible: 0 },
        dailyRuns: {},
        weekKey: '',
        updatedAt: 0,
      });
      const nextBoard = targetId
        ? {
            ...board,
            entries: (board.entries || []).filter((e) => e.id !== targetId),
            updatedAt: Date.now(),
          }
        : {
            entries: [],
            houseTotals: { victory: 0, warrior: 0, dreadnought: 0, invincible: 0 },
            dailyRuns: {},
            weekKey: '',
            updatedAt: Date.now(),
          };
      await writeStoreAndMemory(kv, recallBoardKey, nextBoard);
      return new Response(
        JSON.stringify({
          ok: true,
          entries: nextBoard.entries.slice(0, 60),
          houseTotals: nextBoard.houseTotals,
        }),
        { status: 200, headers: secHeaders },
      );
    }

    if (effectiveAction === 'school_reset_pin') {
      const entryId = String(parsedPayload.entryId || '');
      const board = await readAndNormalizeSchoolBoard();
      const targetEntry = (board.entries || []).find((e) => e && e.id === entryId);
      const nextEntries = (board.entries || []).map((e) =>
        e && e.id === entryId ? { ...e, pinHash: '', updatedAt: Date.now() } : e,
      );
      const nextBoard = { ...board, entries: nextEntries, updatedAt: Date.now() };
      await writeStoreAndMemory(kv, schoolBoardKey, nextBoard);
      if (targetEntry?.callsign) {
        const pinLockKey = scopedKey(`pin_lockout_${String(targetEntry.callsign).trim().toLowerCase()}`, roomParam);
        await writeStoreAndMemory(kv, pinLockKey, { fails: 0, lockedUntil: 0 }, 60);
      }
      return new Response(
        JSON.stringify({
          ok: true,
          academicYear: nextBoard.academicYear,
          entries: sanitizeSchoolEntriesForPublic(nextEntries),
          houseTotals: nextBoard.houseTotals,
        }),
        { status: 200, headers: secHeaders },
      );
    }

    if (effectiveAction === 'school_delete_entry') {
      const entryId = String(parsedPayload.entryId || '');
      const board = await readAndNormalizeSchoolBoard();
      const nextEntries = (board.entries || []).filter((e) => e && e.id !== entryId);
      const nextBoard = { ...board, entries: nextEntries, updatedAt: Date.now() };
      await writeStoreAndMemory(kv, schoolBoardKey, nextBoard);
      return new Response(
        JSON.stringify({
          ok: true,
          academicYear: nextBoard.academicYear,
          entries: sanitizeSchoolEntriesForPublic(nextEntries),
          houseTotals: nextBoard.houseTotals,
        }),
        { status: 200, headers: secHeaders },
      );
    }

    if (effectiveAction === 'school_rename_entry') {
      const entryId = String(parsedPayload.entryId || '');
      const rawNew = String(parsedPayload.newCallsign || '').trim();
      const newCallsign = ALLOWED_JOIN_CALLSIGNS.has(rawNew) ? rawNew : '';
      if (!entryId || !newCallsign) {
        return new Response(
          JSON.stringify({ ok: false, error: 'Choose a valid new Historical Role, Artefact, or Place.' }),
          { status: 400, headers: secHeaders },
        );
      }
      const board = await readAndNormalizeSchoolBoard();
      const entries = Array.isArray(board.entries) ? [...board.entries] : [];
      const idx = entries.findIndex((e) => e && e.id === entryId);
      if (idx < 0) {
        return new Response(
          JSON.stringify({ ok: false, error: 'Could not find that scholar entry.' }),
          { status: 404, headers: secHeaders },
        );
      }
      const newLower = newCallsign.toLowerCase();
      const conflict = entries.find((e, i) => i !== idx && e && e.callsign && e.callsign.toLowerCase() === newLower && e.pinHash);
      if (conflict) {
        return new Response(
          JSON.stringify({ ok: false, error: `"${newCallsign}" is already claimed by another scholar.` }),
          { status: 409, headers: secHeaders },
        );
      }
      const prev = entries[idx];
      const oldLower = String(prev.callsign || '').trim().toLowerCase();
      entries[idx] = {
        ...prev,
        callsign: newCallsign,
        slotKey: computePassportSlotKey(newCallsign, prev.yearGroup || 'Y10'),
        updatedAt: Date.now(),
      };
      const nextBoard = { ...board, entries, updatedAt: Date.now() };
      await writeStoreAndMemory(kv, schoolBoardKey, nextBoard);

      if (oldLower) {
        try {
          const liveChess = await readStoreOrMemory(kv, blobKey, null);
          if (liveChess && Array.isArray(liveChess.players)) {
            let chessDirty = false;
            const nextPlayers = liveChess.players.map((p) => {
              if (!p) return p;
              const pName = String(p.name || p.callsign || '').trim().toLowerCase();
              if (pName === oldLower) {
                chessDirty = true;
                return { ...p, name: newCallsign, ...(p.callsign ? { callsign: newCallsign } : {}) };
              }
              return p;
            });
            if (chessDirty) {
              await writeStoreAndMemory(kv, blobKey, { ...liveChess, players: nextPlayers, updatedAt: Date.now() });
            }
          }
        } catch (_) {}
      }

      return new Response(
        JSON.stringify({
          ok: true,
          academicYear: nextBoard.academicYear,
          entries: sanitizeSchoolEntriesForPublic(entries),
          houseTotals: nextBoard.houseTotals,
        }),
        { status: 200, headers: secHeaders },
      );
    }

    if (effectiveAction === 'school_chess_window') {
      const minutes = Math.max(0, Math.min(60, Math.round(Number(parsedPayload.minutes) || 0)));
      const [board, reservedChessCallsigns] = await Promise.all([
        readAndNormalizeSchoolBoard(),
        getReservedChessCallsignsList(),
      ]);
      const chessClaimWindowUntil = minutes > 0 ? Date.now() + minutes * 60 * 1000 : 0;
      const nextBoard = {
        ...board,
        chessClaimWindowUntil,
        updatedAt: Date.now(),
      };
      await writeStoreAndMemory(kv, schoolBoardKey, nextBoard);
      return new Response(
        JSON.stringify({
          ok: true,
          academicYear: nextBoard.academicYear,
          chessClaimWindowUntil,
          reservedChessCallsigns,
          entries: sanitizeSchoolEntriesForPublic(nextBoard.entries),
          houseTotals: nextBoard.houseTotals,
        }),
        { status: 200, headers: secHeaders },
      );
    }

    if (effectiveAction === 'school_set_points_freeze') {
      const requestedMode = String(parsedPayload.mode || '').trim().toLowerCase();
      const nextMode = ['frozen', 'open', 'scheduled'].includes(requestedMode)
        ? requestedMode
        : 'frozen';
      const requestedFreezeAt = Number(parsedPayload.freezeAt || 0);
      const [board, reservedChessCallsigns] = await Promise.all([
        readAndNormalizeSchoolBoard(),
        getReservedChessCallsignsList(),
      ]);
      const nextBoard = {
        ...board,
        pointsFreezeMode: nextMode,
        pointsFreezeAt:
          nextMode === 'scheduled' && requestedFreezeAt > 0
            ? requestedFreezeAt
            : nextMode === 'frozen'
              ? Date.now()
              : 0,
        updatedAt: Date.now(),
      };
      await writeStoreAndMemory(kv, schoolBoardKey, nextBoard);
      const freezeState = resolvePointsFreezeState(nextBoard);
      return new Response(
        JSON.stringify({
          ok: true,
          academicYear: nextBoard.academicYear,
          chessClaimWindowUntil: Number(nextBoard.chessClaimWindowUntil || 0),
          pointsFrozen: freezeState.isFrozen,
          pointsFreezeAt: freezeState.freezeAt,
          pointsFreezeMode: freezeState.mode,
          reservedChessCallsigns,
          entries: sanitizeSchoolEntriesForPublic(nextBoard.entries),
          houseTotals: nextBoard.houseTotals,
        }),
        { status: 200, headers: secHeaders },
      );
    }

    if (effectiveAction === 'school_new_term' || effectiveAction === 'school_new_half_term') {
      if (String(parsedPayload.confirmReset || '').trim() !== 'RESET_HALF_TERM') {
        return new Response(
          JSON.stringify({
            ok: false,
            error: 'Explicit reset confirmation required to start a new half-term.',
          }),
          { status: 400, headers: secHeaders },
        );
      }
      // Half-Term Reset:
      // 1. Banks every scholar's current half-term Academic points into `bankedYearPts` & `bankedCareerPts`.
      // 2. Stamps Overall 1st-place `halfTermWins` + Year-Group 1st-place `yearGroupWins`.
      // 3. Awards Half-Term Podium Bonus (+25 / +15 / +10) to the CUMULATIVE House Cup (never resets House Cup mid-year!).
      // 4. Resets live half-term scores to 0 while keeping all Callsigns, Year Groups, 4-digit PINs & lastActiveAt intact.
      const board = await readAndNormalizeSchoolBoard();
      const rawEntries = Array.isArray(board.entries) ? board.entries : [];

      const getAcademicPts = (e) => {
        const sum =
          (Number(e?.blitzPts) || 0) +
          (Number(e?.siegePts) || 0) +
          (Number(e?.quizPts) || 0) +
          (Number(e?.studyPts) || 0) +
          (Number(e?.readingPts) || 0);
        return sum > 0 ? sum : Math.max(0, (Number(e?.seasonPts) || 0) - (Number(e?.chessPts) || 0));
      };

      const rankedAcademic = rawEntries
        .filter((e) => e && e.callsign && getAcademicPts(e) > 0)
        .sort((a, b) => getAcademicPts(b) - getAcademicPts(a));

      const overallWinnerId = rankedAcademic[0]?.id || '';
      const ygWinnerIds = new Set();
      const seenYgs = new Set();
      for (const e of rankedAcademic) {
        const yg = String(e.yearGroup || '').toUpperCase();
        if (yg && !seenYgs.has(yg)) {
          seenYgs.add(yg);
          if (e.id) ygWinnerIds.add(e.id);
        }
      }

      const nextHouseTotals = {
        victory: Number(board.houseTotals?.victory) || 0,
        warrior: Number(board.houseTotals?.warrior) || 0,
        dreadnought: Number(board.houseTotals?.dreadnought) || 0,
        invincible: Number(board.houseTotals?.invincible) || 0,
      };
      const podiumBonuses = [25, 15, 10];
      rankedAcademic.slice(0, 3).forEach((winner, idx) => {
        const h = String(winner.house || '').toLowerCase();
        if (ALLOWED_HOUSES.has(h)) {
          nextHouseTotals[h] = (nextHouseTotals[h] || 0) + podiumBonuses[idx];
        }
      });

      const prevHistory = Array.isArray(board.halfTermHistory) ? board.halfTermHistory : [];
      const snapshot = rankedAcademic.length > 0
        ? [
            {
              endedAt: Date.now(),
              academicYear: board.academicYear || '',
              topThree: rankedAcademic.slice(0, 3).map((e) => ({
                callsign: e.callsign,
                yearGroup: e.yearGroup || '',
                house: e.house || 'victory',
                pts: getAcademicPts(e),
                stealth: Boolean(e.stealth),
              })),
            },
          ]
        : [];

      const nextEntries = rawEntries.map((e) => {
        const folded = getAcademicPts(e);
        const prevBankedYear = Number(e.bankedYearPts) || 0;
        const prevBankedCareer = Math.max(prevBankedYear, Number(e.bankedCareerPts) || 0);
        const curQuizzes = Number(e.quizzesCompleted) || 0;
        const curStories = Number(e.storiesCompleted) || 0;
        return {
          ...e,
          bankedYearPts: prevBankedYear + folded,
          bankedCareerPts: prevBankedCareer + folded,
          bankedYearQuizzes: (Number(e.bankedYearQuizzes) || 0) + curQuizzes,
          bankedYearStories: (Number(e.bankedYearStories) || 0) + curStories,
          halfTermWins: (Number(e.halfTermWins) || 0) + (e.id && e.id === overallWinnerId ? 1 : 0),
          yearGroupWins: (Number(e.yearGroupWins) || 0) + (e.id && ygWinnerIds.has(e.id) ? 1 : 0),
          lastActiveAt: Number(e.lastActiveAt || (folded > 0 ? e.updatedAt : 0)) || 0,
          seasonPts: 0,
          weeklyPts: 0,
          blitzPts: 0,
          siegePts: 0,
          quizPts: 0,
          quizzesCompleted: 0,
          studyPts: 0,
          lessonsRead: 0,
          readingPts: 0,
          storiesCompleted: 0,
          chessPts: 0,
          relicIds: Array.isArray(e.relicIds) ? e.relicIds : [],
          relicsCount: Number(e.relicsCount) || 0,
          stealth: Boolean(e.stealth),
          updatedAt: Date.now(),
        };
      });

      const nextBoard = {
        ...board,
        entries: nextEntries,
        studyDailyLedger: {},
        quizDailyLedger: {},
        readingStoryLedger: {},
        readingDailyLedger: {},
        houseTotals: nextHouseTotals,
        halfTermResetCount: (Number(board.halfTermResetCount) || 0) + 1,
        lastHalfTermResetAt: Date.now(),
        halfTermHistory: [...snapshot, ...prevHistory].slice(0, 12),
        podiumAudio: null,
        updatedAt: Date.now(),
      };
      await writeStoreAndMemory(kv, schoolBoardKey, nextBoard);
      return new Response(
        JSON.stringify({
          ok: true,
          academicYear: nextBoard.academicYear,
          halfTermResetCount: nextBoard.halfTermResetCount,
          lastHalfTermResetAt: nextBoard.lastHalfTermResetAt,
          entries: sanitizeSchoolEntriesForPublic(nextEntries),
          houseTotals: nextBoard.houseTotals,
        }),
        { status: 200, headers: secHeaders },
      );
    }

    if (effectiveAction === 'school_promote_year') {
      if (String(parsedPayload.confirmPromote || '').trim() !== 'PROMOTE_ACADEMIC_YEAR') {
        return new Response(
          JSON.stringify({
            ok: false,
            error: 'Explicit promotion confirmation required to advance academic year.',
          }),
          { status: 400, headers: secHeaders },
        );
      }
      const board = await readAndNormalizeSchoolBoard();
      const promoted = performYearUpPromotion(board, board.academicYear, computeCurrentMondayIso());
      await writeStoreAndMemory(kv, schoolBoardKey, promoted);
      return new Response(
        JSON.stringify({
          ok: true,
          academicYear: promoted.academicYear,
          entries: sanitizeSchoolEntriesForPublic(promoted.entries),
          houseTotals: promoted.houseTotals,
          alumniHall: promoted.alumniHall,
        }),
        { status: 200, headers: secHeaders },
      );
    }

    if (effectiveAction === 'school_refresh_podium_audio') {
      const board = await readAndNormalizeSchoolBoard();
      const podiumAudio = await maybeGenerateTopThreeAudio(board, { force: true });
      if (!podiumAudio) {
        return new Response(
          JSON.stringify({
            ok: false,
            error: 'Requires at least 2 scored scholars (none in Stealth Mode) and GEMINI_API_KEY configured in Cloudflare.',
          }),
          { status: 400, headers: secHeaders },
        );
      }
      const refreshedBoard = await readAndNormalizeSchoolBoard();
      return new Response(
        JSON.stringify({
          ok: true,
          academicYear: refreshedBoard.academicYear,
          weekKey: refreshedBoard.weekKey,
          podiumAudio: sanitizePodiumAudioForPublic(podiumAudio),
          entries: sanitizeSchoolEntriesForPublic(refreshedBoard.entries),
          houseTotals: refreshedBoard.houseTotals,
          alumniHall: Array.isArray(refreshedBoard.alumniHall) ? refreshedBoard.alumniHall : [],
          updatedAt: refreshedBoard.updatedAt || 0,
        }),
        { status: 200, headers: secHeaders },
      );
    }

    if (effectiveAction === 'clear_join_requests') {
      const idsToClear = Array.isArray(parsedPayload.requestIds)
        ? new Set(parsedPayload.requestIds)
        : null;
      const joinInbox = await readStoreOrMemory(kv, joinBlobKey, { requests: [] });
      const remaining = idsToClear
        ? (joinInbox.requests || []).filter((r) => !idsToClear.has(r.requestId))
        : [];
      await writeStoreAndMemory(kv, joinBlobKey, { requests: remaining });
      return new Response(
        JSON.stringify({ success: true, remainingCount: remaining.length }),
        { status: 200, headers: secHeaders },
      );
    }

    if (effectiveAction === 'clear_xp_claims') {
      const idsToClear = Array.isArray(parsedPayload.claimIds)
        ? new Set(parsedPayload.claimIds)
        : null;
      const xpInbox = await readStoreOrMemory(kv, xpBlobKey, { claims: [], dailyTotals: {} });
      const remaining = idsToClear
        ? (xpInbox.claims || []).filter((c) => !idsToClear.has(c.claimId))
        : [];
      await writeStoreAndMemory(kv, xpBlobKey, {
        claims: remaining,
        dailyTotals: xpInbox.dailyTotals || {},
        processedIds: Array.isArray(xpInbox.processedIds) ? xpInbox.processedIds : [],
      });
      return new Response(
        JSON.stringify({ success: true, remainingCount: remaining.length }),
        { status: 200, headers: secHeaders },
      );
    }

    if (Array.isArray(parsedPayload.players)) {
      parsedPayload.players.forEach((p) => {
        delete p.year;
      });
      if (!parsedPayload.isIntentionalReset && parsedPayload.players.length > 0) {
        const existingLive = await readStoreOrMemory(kv, blobKey, null);
        mergeMonotonicPracticeXpFromCloud(parsedPayload, existingLive);
      }
    }

    const { isIntentionalReset: _omitResetFlag, ...cleanPayload } = parsedPayload;
    const stateToStore = {
      ...cleanPayload,
      syncedAt: Date.now(),
    };

    await writeStoreAndMemory(kv, blobKey, stateToStore);

    return new Response(
      JSON.stringify({ success: true, syncedAt: stateToStore.syncedAt, room: blobKey }),
      { status: 200, headers: secHeaders },
    );
  }

  return new Response(JSON.stringify({ error: 'Method Not Allowed' }), {
    status: 405,
    headers: secHeaders,
  });
}

// Cloudflare Pages Functions exports
export async function onRequestOptions(context) {
  return handleChessSyncRequest(context.request, context.env, context);
}
export async function onRequestGet(context) {
  return handleChessSyncRequest(context.request, context.env, context);
}
export async function onRequestPost(context) {
  return handleChessSyncRequest(context.request, context.env, context);
}

// Cloudflare Workers default export
export default {
  async fetch(request, env, ctx) {
    return handleChessSyncRequest(request, env, ctx);
  },
};
