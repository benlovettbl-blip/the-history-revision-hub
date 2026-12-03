#!/usr/bin/env node
/**
 * scripts/upload_gallery_youtube.mjs
 *
 * Publishes The Gallery Two-Voice Masterpiece MP4s to YouTube via YouTube Data API v3,
 * sets custom 1280x720 thumbnails, uploads .srt captions, and organizes them into
 * "The Gallery: Two-Voice Masterpiece Stories | GCSE & KS3 History".
 *
 * Credentials stay strictly local in gitignored `.youtube_oauth/`.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OAUTH_DIR = path.join(ROOT, '.youtube_oauth');
const CLIENT_SECRET_PATH = path.join(OAUTH_DIR, 'client_secret.json');
const TOKEN_PATH = path.join(OAUTH_DIR, 'token.json');
const EXPORT_DIR = path.join(ROOT, 'exports', 'youtube');
const RECEIPT_PATH = path.join(EXPORT_DIR, 'GALLERY_UPLOAD_RECEIPT.json');

const GALLERY_PLAYLIST_TITLE = 'The Gallery: Two-Voice Masterpiece Stories | GCSE & KS3 History';

const GALLERY_RELEASES = [
  {
    tourId: 'masterpiece_holbein_ambassadors',
    privacy: 'public',
    publishAt: null,
    title: 'Why Did Holbein Hide a Giant Skull in a Royal Portrait? | The Ambassadors (1533) — GCSE History',
    description: `Two French diplomats in 1533 Tudor London, a snapped lute string, a half-hidden silver crucifix, and an impossible grey smear floating across the Westminster Abbey pavement. Why did Hans Holbein the Younger slash a giant anamorphic skull across a royal commission during Henry VIII’s Break with Rome?

Explore the free interactive tour, Meet the Painter audio, and printable 1-page A4 Study Mat on The History Revision Hub:
https://historyrevisionhub.co.uk/?view=masterpiece

Curriculum links: Henry VIII & His Ministers (1509–40) • Reformation & Religious Divide (KS3 / GCSE)
Archival image credit: Hans Holbein the Younger, The Ambassadors (1533) — National Gallery, London (Public Domain).

#GCSEHistory #TudorHistory #HansHolbein #ArtHistory #HistoryRevision #TheHistoryRevisionHub`,
    tags: ['GCSE History', 'The Ambassadors', 'Hans Holbein', 'Tudor History', 'Henry VIII', 'Edexcel History', 'History Revision Hub'],
  },
  {
    tourId: 'masterpiece_armada_portrait',
    privacy: 'scheduled',
    publishAt: '2026-12-06T18:00:00Z',
    title: 'How Elizabeth I Turned a Storm Into Royal Propaganda | The Armada Portrait (1588) — GCSE History',
    description: `In 1588, England survived Spain’s Great Armada partly thanks to brutal gales off Scotland and Ireland. Look at the twin windows behind Queen Elizabeth I: sunlit calm on the left, wreck-strewn tempest on the right — while her hand rests casually on the Americas. Spin-doctor masterpiece or forensic cover-up?

Explore the free interactive tour, Meet the Painter audio, and printable 1-page A4 Study Mat on The History Revision Hub:
https://historyrevisionhub.co.uk/?view=masterpiece

Exam specification links: Pearson Edexcel 1HI0/B4 (Early Elizabethan England) • AQA 8145/2B/C (Elizabethan England)
Archival image credit: Attributed to George Gower, The Armada Portrait of Queen Elizabeth I (c. 1588) — Woburn Abbey Collection (Public Domain).

#GCSEHistory #ElizabethanEngland #SpanishArmada #EdexcelHistory #AQAHistory #TheHistoryRevisionHub`,
    tags: ['GCSE History', 'Armada Portrait', 'Elizabeth I', 'Spanish Armada', 'Edexcel 1HI0', 'AQA 8145', 'History Revision Hub'],
  },
  {
    tourId: 'masterpiece_wright_air_pump',
    privacy: 'scheduled',
    publishAt: '2026-12-10T18:00:00Z',
    title: 'Science or Cruelty in the Dark? Joseph Wright’s Air Pump (1768) | GCSE & KS3 History',
    description: `A traveling lecturer seals a rare white cockatoo inside a glass vacuum jar as a candlelit family watches: one child bursts into tears, a father calmly checks his pocket watch, and two boys stare in wonder. Why did Joseph Wright of Derby paint the Enlightenment and Industrial Revolution as a moral clash in the dark?

Explore the free interactive tour, Meet the Painter audio, and printable 1-page A4 Study Mat on The History Revision Hub:
https://historyrevisionhub.co.uk/?view=masterpiece

Curriculum links: Medicine Through Time (Edexcel 1HI0/11 & AQA 8145) • Industrial Revolution & The Enlightenment
Archival image credit: Joseph Wright of Derby, An Experiment on a Bird in the Air Pump (1768) — National Gallery, London (Public Domain).

#GCSEHistory #IndustrialRevolution #MedicineThroughTime #Enlightenment #ArtHistory #TheHistoryRevisionHub`,
    tags: ['GCSE History', 'KS3 History', 'Joseph Wright of Derby', 'Air Pump', 'Enlightenment', 'Industrial Revolution', 'History Revision Hub'],
  },
  {
    tourId: 'masterpiece_sargent_gassed',
    privacy: 'scheduled',
    publishAt: '2026-12-13T18:00:00Z',
    title: "Look Past the Blindfolded Soldiers: What Sargent Hid in 'Gassed' (1919) | GCSE History",
    description: `Blindfolded soldiers stagger hand-to-shoulder after a mustard gas bombardment on the Western Front in August 1918 — yet look past the casualty line at the tiny background figures and the sunset sky above them. What did John Singer Sargent deliberately place in the corner of his monumental war canvas?

Explore the free interactive tour, Meet the Painter audio, and printable 1-page A4 Study Mat on The History Revision Hub:
https://historyrevisionhub.co.uk/?view=masterpiece

Exam specification links: Pearson Edexcel 1HI0/11 (British Sector of the Western Front, 1914–18) • First World War
Archival image credit: John Singer Sargent, Gassed (1919) — Imperial War Museum ART 1460 (Public Domain).

#GCSEHistory #WW1History #MedicineThroughTime #WesternFront #EdexcelHistory #TheHistoryRevisionHub`,
    tags: ['GCSE History', 'John Singer Sargent', 'Gassed', 'Western Front', 'WW1 History', 'Medicine Through Time', 'History Revision Hub'],
  },
  {
    tourId: 'masterpiece_bayeux_tapestry',
    privacy: 'scheduled',
    publishAt: '2026-12-17T18:00:00Z',
    title: 'Why Did William Rip Off His Helmet Mid-Battle? | The Bayeux Tapestry (1066) — GCSE & KS3 History',
    description: `Ripped straight from the crisis at Hastings: panic spreads down the Norman line on Senlac Hill until Duke William pushes back his iron nasal guard under the stitched letters HIC EST WILLELM. Why did Bishop Odo put this desperate split-second rescue at the centre of England’s greatest embroidered chronicle?

Explore the free interactive tour, Meet the Stitchers audio, and printable 1-page A4 Study Mat on The History Revision Hub:
https://historyrevisionhub.co.uk/?view=masterpiece

Curriculum links: Anglo-Saxon & Norman England (Edexcel 1HI0/B1) • 1066 & Medieval England (KS3 / KS2)
Archival image credit: The Bayeux Tapestry, Scene 55 (c. 1070–1077) — Bayeux Museum, Normandy (Public Domain).

#GCSEHistory #KS3History #BayeuxTapestry #BattleOfHastings #NormanConquest #TheHistoryRevisionHub`,
    tags: ['GCSE History', 'KS3 History', 'Bayeux Tapestry', 'Battle of Hastings', '1066', 'William the Conqueror', 'History Revision Hub'],
  },
  {
    tourId: 'masterpiece_charles_i_execution',
    privacy: 'scheduled',
    publishAt: '2026-12-20T18:00:00Z',
    title: 'The Impossible Time-Glitch Hidden in King Charles I’s Execution Print (1649) | KS3 & GCSE History',
    description: `Look closely at the scaffold outside Whitehall’s Banqueting House on 30 January 1649: Charles I’s body kneels spurting blood at the block at the exact same instant a masked executioner holds his severed head aloft beside him. Why did continental engravers pack two moments into one impossible German news print?

Explore the free interactive tour, Meet the Printers audio, and printable 1-page A4 Study Mat on The History Revision Hub:
https://historyrevisionhub.co.uk/?view=masterpiece

Curriculum links: English Civil War, Regicide & Constitutional Power (KS3 Monarchy, Religion & Power)
Archival image credit: Contemporary German broadside engraving of the Execution of King Charles I (1649) — British Museum / Public Domain.

#HistoryRevision #EnglishCivilWar #CharlesI #KS3History #ArtHistory #TheHistoryRevisionHub`,
    tags: ['KS3 History', 'Charles I', 'English Civil War', 'Whitehall', 'Regicide', '1649', 'History Revision Hub'],
  },
  {
    tourId: 'masterpiece_hogarth_gin_lane',
    privacy: 'scheduled',
    publishAt: '2026-12-24T18:00:00Z',
    title: '“Drunk for a Penny”: What Hogarth Hid Inside Gin Lane (1751) | GCSE Crime & Punishment',
    description: `High above crumbling St Giles rises the crisp Georgian steeple of St George’s Bloomsbury — yet down on the cobblestones below, a pawnbroker named S. Gripe trades a carpenter’s saw and a mother’s kettle for gin money. Was William Hogarth attacking slum poverty or policing the working poor in 1751?

Explore the free interactive tour, Meet Hogarth audio, and printable 1-page A4 Study Mat on The History Revision Hub:
https://historyrevisionhub.co.uk/?view=masterpiece

Curriculum links: Crime & Punishment in 18th-Century Britain (Edexcel 1HI0/10) • Industrial Britain & Reform (KS3)
Archival image credit: William Hogarth, Gin Lane (1751) — British Museum / Public Domain.

#GCSEHistory #CrimeAndPunishment #GinLane #WilliamHogarth #GeorgianLondon #TheHistoryRevisionHub`,
    tags: ['GCSE History', 'Crime and Punishment', 'William Hogarth', 'Gin Lane', '18th Century Britain', 'Edexcel 1HI0', 'History Revision Hub'],
  },
  {
    tourId: 'masterpiece_versailles_1919',
    privacy: 'scheduled',
    publishAt: '2026-12-27T18:00:00Z',
    title: 'Why Are the Politicians So Tiny? The Brutal Insult Hidden in Versailles (1919) | GCSE History',
    description: `Paid £3,000 to paint the triumphant signing of the Treaty of Versailles in 1919, war artist Sir William Orpen pushed Clemenceau, Wilson, Lloyd George, and the German delegates into the bottom quarter of the frame — dwarfed beneath Louis XIV’s mocking golden boast: LE ROY GOUVERNE PAR LUI-MÊME.

Explore the free interactive tour, Meet Orpen audio, and printable 1-page A4 Study Mat on The History Revision Hub:
https://historyrevisionhub.co.uk/?view=masterpiece

Exam specification links: Conflict & Tension (AQA 8145/1B/B) • Weimar & Nazi Germany (Edexcel 1HI0/31) • First World War
Archival image credit: Sir William Orpen, The Signing of Peace in the Hall of Mirrors, Versailles (1919) — Imperial War Museum ART 2856 (Public Domain).

#GCSEHistory #TreatyOfVersailles #WW1History #WeimarGermany #WilliamOrpen #TheHistoryRevisionHub`,
    tags: ['GCSE History', 'Treaty of Versailles', 'William Orpen', 'Weimar Germany', 'AQA 8145', 'Edexcel 1HI0', 'History Revision Hub'],
  },
];

function loadClientConfig() {
  if (!fs.existsSync(CLIENT_SECRET_PATH)) {
    throw new Error(`Missing ${CLIENT_SECRET_PATH}`);
  }
  const raw = JSON.parse(fs.readFileSync(CLIENT_SECRET_PATH, 'utf8'));
  const cfg = raw.installed || raw.web;
  if (!cfg?.client_id || !cfg?.client_secret) {
    throw new Error('Invalid client_secret.json format.');
  }
  return cfg;
}

async function getAccessToken() {
  const cfg = loadClientConfig();
  if (!fs.existsSync(TOKEN_PATH)) {
    throw new Error('Not signed in yet. Run: node scripts/upload_youtube_api.mjs --auth');
  }
  const token = JSON.parse(fs.readFileSync(TOKEN_PATH, 'utf8'));
  if (token.access_token && token.expiry_date && Date.now() < token.expiry_date - 60_000) {
    return token.access_token;
  }
  if (!token.refresh_token) {
    throw new Error('Missing refresh_token. Re-run: node scripts/upload_youtube_api.mjs --auth');
  }
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: cfg.client_id,
      client_secret: cfg.client_secret,
      refresh_token: token.refresh_token,
      grant_type: 'refresh_token',
    }),
  });
  const fresh = await res.json();
  if (!res.ok || !fresh.access_token) {
    throw new Error(`Token refresh failed: ${JSON.stringify(fresh)}`);
  }
  const updated = {
    ...token,
    access_token: fresh.access_token,
    expiry_date: Date.now() + (fresh.expires_in || 3500) * 1000,
  };
  fs.writeFileSync(TOKEN_PATH, JSON.stringify(updated, null, 2), 'utf8');
  return updated.access_token;
}

async function listPlaylists(accessToken) {
  const res = await fetch(
    'https://www.googleapis.com/youtube/v3/playlists?part=snippet&mine=true&maxResults=50',
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  const data = await res.json();
  if (!res.ok) throw new Error(`Failed to list playlists: ${JSON.stringify(data)}`);
  return data.items || [];
}

async function ensurePlaylist(accessToken, title, cache) {
  if (!title) return null;
  if (cache.has(title)) return cache.get(title);
  const res = await fetch('https://www.googleapis.com/youtube/v3/playlists?part=snippet,status', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      snippet: {
        title,
        description: 'Two-voice dark-room art history stories built for KS3 & GCSE classrooms — The History Revision Hub (historyrevisionhub.co.uk).',
      },
      status: { privacyStatus: 'public' },
    }),
  });
  const created = await res.json();
  if (!res.ok) throw new Error(`Failed to create playlist "${title}": ${JSON.stringify(created)}`);
  cache.set(title, created.id);
  console.log(`📂 Created playlist: ${title} (${created.id})`);
  return created.id;
}

async function addVideoToPlaylist(accessToken, playlistId, videoId) {
  const res = await fetch('https://www.googleapis.com/youtube/v3/playlistItems?part=snippet', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      snippet: {
        playlistId,
        resourceId: { kind: 'youtube#video', videoId },
      },
    }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`Failed to add ${videoId} to playlist: ${JSON.stringify(data)}`);
  return data;
}

async function setThumbnail(accessToken, videoId, imagePath) {
  const buf = fs.readFileSync(imagePath);
  const res = await fetch(
    `https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId=${encodeURIComponent(videoId)}&uploadType=media`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'image/jpeg',
        'Content-Length': String(buf.length),
      },
      body: buf,
    }
  );
  const data = await res.json();
  if (!res.ok) throw new Error(`Thumbnail upload failed for ${videoId}: ${JSON.stringify(data)}`);
  console.log(`   🖼️  Thumbnail set (${path.basename(imagePath)})`);
}

async function tryUploadCaptions(accessToken, videoId, srtPath) {
  if (!fs.existsSync(srtPath)) return;
  const srtContent = fs.readFileSync(srtPath, 'utf8');
  const boundary = `hrh_srt_${Date.now()}`;
  const snippetJson = JSON.stringify({
    snippet: {
      videoId,
      language: 'en-GB',
      name: 'English (UK)',
      isDraft: false,
    },
  });
  const body =
    `--${boundary}\r\n` +
    `Content-Type: application/json; charset=UTF-8\r\n\r\n` +
    `${snippetJson}\r\n` +
    `--${boundary}\r\n` +
    `Content-Type: application/octet-stream\r\n\r\n` +
    `${srtContent}\r\n` +
    `--${boundary}--\r\n`;

  try {
    const res = await fetch(
      'https://www.googleapis.com/upload/youtube/v3/captions?part=snippet&uploadType=multipart',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': `multipart/related; boundary=${boundary}`,
        },
        body,
      }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      console.warn(`   ⚠️ Captions skipped for ${videoId} (HTTP ${res.status}): ${JSON.stringify(data).slice(0, 180)}`);
    } else {
      console.log(`   💬 Uploaded English (UK) captions track (${data.id || 'ok'})`);
    }
  } catch (err) {
    console.warn(`   ⚠️ Captions upload warning for ${videoId}: ${err.message}`);
  }
}

async function uploadVideoResumable(accessToken, release, mp4Path) {
  const stat = fs.statSync(mp4Path);
  const status = {
    privacyStatus: release.privacy === 'scheduled' ? 'private' : release.privacy,
    selfDeclaredMadeForKids: false,
  };
  if (release.privacy === 'scheduled' && release.publishAt) {
    status.publishAt = release.publishAt;
  }

  const metadata = {
    snippet: {
      title: release.title.slice(0, 100),
      description: release.description,
      tags: release.tags,
      categoryId: '27',
      defaultLanguage: 'en-GB',
    },
    status,
  };

  const initRes = await fetch(
    'https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json; charset=UTF-8',
        'X-Upload-Content-Length': String(stat.size),
        'X-Upload-Content-Type': 'video/mp4',
      },
      body: JSON.stringify(metadata),
    }
  );
  if (!initRes.ok) {
    throw new Error(`Resumable init failed (${initRes.status}): ${await initRes.text()}`);
  }
  const uploadUrl = initRes.headers.get('location');
  if (!uploadUrl) throw new Error('Missing resumable upload location header.');

  const videoBuf = fs.readFileSync(mp4Path);
  const putRes = await fetch(uploadUrl, {
    method: 'PUT',
    headers: {
      'Content-Type': 'video/mp4',
      'Content-Length': String(videoBuf.length),
    },
    body: videoBuf,
  });
  const videoData = await putRes.json();
  if (!putRes.ok || !videoData.id) {
    throw new Error(`Video upload failed (${putRes.status}): ${JSON.stringify(videoData)}`);
  }
  return videoData;
}

async function main() {
  const dryRun = process.argv.includes('--dry-run');
  const existingReceipt = fs.existsSync(RECEIPT_PATH)
    ? JSON.parse(fs.readFileSync(RECEIPT_PATH, 'utf8'))
    : [];
  const uploadedIds = new Set(existingReceipt.map((r) => r.tourId));
  const pendingReleases = GALLERY_RELEASES.filter((r) => !uploadedIds.has(r.tourId));

  if (!pendingReleases.length) {
    console.log('✅ All configured Gallery releases are already recorded in GALLERY_UPLOAD_RECEIPT.json.');
    return;
  }

  for (const rel of pendingReleases) {
    const mp4 = path.join(EXPORT_DIR, `${rel.tourId}_1080p.mp4`);
    const thumb = path.join(EXPORT_DIR, `${rel.tourId}_thumb.jpg`);
    const srt = path.join(EXPORT_DIR, `${rel.tourId}.srt`);
    if (!fs.existsSync(mp4)) throw new Error(`Missing MP4: ${mp4}`);
    if (!fs.existsSync(thumb)) throw new Error(`Missing thumbnail: ${thumb}`);
    if (!fs.existsSync(srt)) throw new Error(`Missing SRT: ${srt}`);
  }

  if (dryRun) {
    console.log(`🧪 DRY RUN — Skipping ${uploadedIds.size} already-uploaded, ${pendingReleases.length} pending release(s) verified:`);
    for (const rel of pendingReleases) {
      console.log(`  - ${rel.tourId} | ${rel.publishAt ? `SCHEDULED ${rel.publishAt}` : 'PUBLIC NOW'} | ${rel.title}`);
    }
    return;
  }

  const accessToken = await getAccessToken();
  const existingPlaylists = await listPlaylists(accessToken);
  const playlistCache = new Map(existingPlaylists.map((p) => [p.snippet.title, p.id]));
  const playlistId = await ensurePlaylist(accessToken, GALLERY_PLAYLIST_TITLE, playlistCache);

  const receipt = [...existingReceipt];
  for (const rel of pendingReleases) {
    const mp4 = path.join(EXPORT_DIR, `${rel.tourId}_1080p.mp4`);
    const thumb = path.join(EXPORT_DIR, `${rel.tourId}_thumb.jpg`);
    const srt = path.join(EXPORT_DIR, `${rel.tourId}.srt`);

    console.log(`\n🚀 Uploading ${rel.tourId} (${rel.publishAt ? `Scheduled ${rel.publishAt}` : 'PUBLIC NOW'})...`);
    const uploaded = await uploadVideoResumable(accessToken, rel, mp4);
    console.log(`   ✅ https://youtu.be/${uploaded.id}`);

    await setThumbnail(accessToken, uploaded.id, thumb);
    if (playlistId) {
      await addVideoToPlaylist(accessToken, playlistId, uploaded.id);
      console.log(`   ➕ Added to playlist: ${GALLERY_PLAYLIST_TITLE}`);
    }
    await tryUploadCaptions(accessToken, uploaded.id, srt);

    receipt.push({
      tourId: rel.tourId,
      videoId: uploaded.id,
      url: `https://youtu.be/${uploaded.id}`,
      studioUrl: `https://studio.youtube.com/video/${uploaded.id}/edit`,
      playlistId,
      playlistTitle: GALLERY_PLAYLIST_TITLE,
      privacy: rel.privacy,
      publishAt: rel.publishAt || 'LIVE NOW',
      title: rel.title,
    });
    fs.writeFileSync(RECEIPT_PATH, JSON.stringify(receipt, null, 2), 'utf8');
  }

  console.log(`\n🎉 Gallery YouTube launch complete! Receipt saved to ${RECEIPT_PATH}`);
}

main().catch((err) => {
  console.error('❌ Gallery YouTube upload error:', err.message || err);
  process.exit(1);
});
