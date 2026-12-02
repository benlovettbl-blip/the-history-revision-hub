#!/usr/bin/env node
/**
 * scripts/inspect_unit_tour_candidates.mjs <unit_id>
 *
 * Extracts exact Banner, Cameo, and Layer 3 / Layer 2 visual source candidates
 * for every lesson in <unit_id>, mirroring lesson_renderer.js & ancient_lesson_renderer.js,
 * and resolves exact disk paths in public/ for mandatory Eyes-First read_file inspection.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { getIconicLessonVisuals } from '../src/data/iconic_lesson_visuals.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function resolveWebToDisk(webPath, unitId) {
  if (!webPath) return null;
  let clean = String(webPath).split('?')[0].trim();
  if (!clean) return null;
  if (!clean.startsWith('/')) {
    const unitCandidate = path.join(ROOT, 'public', 'units', unitId, clean);
    if (fs.existsSync(unitCandidate)) {
      return { web: `/units/${unitId}/${clean.replace(/^\/+/, '')}`, disk: unitCandidate.replace(/\\/g, '/') };
    }
    clean = '/' + clean;
  }
  const disk = path.join(ROOT, 'public', clean.replace(/^\/+/, ''));
  if (fs.existsSync(disk)) {
    return { web: clean, disk: disk.replace(/\\/g, '/') };
  }
  return null;
}

export async function loadUnitData(unitId) {
  const dj = path.join(ROOT, 'public', 'units', unitId, 'data.js');
  const pj = path.join(ROOT, 'public', 'data', `${unitId}.json`);
  if (fs.existsSync(dj)) {
    const raw = fs.readFileSync(dj, 'utf8');
    if (/\bexport\s+default\b/.test(raw)) {
      const mod = await import(pathToFileURL(dj).href);
      return mod.default;
    }
    const expr = raw.replace(/^[\s\S]*?window\.UNIT_DATA\s*=\s*/, '').replace(/;\s*$/, '');
    return new Function(`return (${expr})`)();
  }
  if (fs.existsSync(pj)) {
    return JSON.parse(fs.readFileSync(pj, 'utf8'));
  }
  throw new Error(`Cannot locate unit data for ${unitId}`);
}

export function resolveHeroImage(unitId, unitData, lesson, iconicOverride = null) {
  let heroImage = '';
  const iconic = iconicOverride || getIconicLessonVisuals(unitId, lesson);
  if (iconic && iconic.banner) {
    heroImage = iconic.banner;
  }
  if (!heroImage && lesson.banner) {
    if (typeof lesson.banner === 'string') heroImage = lesson.banner;
    else if (typeof lesson.banner === 'object') heroImage = lesson.banner.image || lesson.banner.url || lesson.banner.src || '';
  }
  if (!heroImage && lesson.banner_image) {
    heroImage = typeof lesson.banner_image === 'string' ? lesson.banner_image : lesson.banner_image.image || lesson.banner_image.url || '';
  }
  if (!heroImage && lesson.hero_image) {
    heroImage = typeof lesson.hero_image === 'string' ? lesson.hero_image : lesson.hero_image.image || lesson.hero_image.url || '';
  }
  if (!heroImage && lesson.cover_image) {
    heroImage = typeof lesson.cover_image === 'string' ? lesson.cover_image : lesson.cover_image.image || (Array.isArray(lesson.cover_image) ? lesson.cover_image[0] : '');
  }
  const ktMatch = lesson.title ? lesson.title.match(/^(?:KT|Key Topic)\s*([\d.]+)/i) : null;
  if (!heroImage) {
    if (unitId === 'cme_new' && ktMatch) {
      if (ktMatch[1].startsWith('1')) heroImage = '/assets/cme_new_kt1_cover.png';
      else if (ktMatch[1].startsWith('2')) heroImage = '/assets/cme_new_kt2_cover.png';
      else if (ktMatch[1].startsWith('3')) heroImage = '/assets/cme_new_kt3_cover.png';
    } else if (unitId === 'crime_punishment' && ktMatch) {
      if (ktMatch[1].startsWith('1')) heroImage = '/units/ks2_crime_and_punishment/assets/banner_l2_winchester_anglo_saxon.jpg';
      else if (ktMatch[1].startsWith('2')) heroImage = '/units/ks2_crime_and_punishment/assets/banner_l4_tower_of_london_thames.jpg';
      else if (ktMatch[1].startsWith('3')) heroImage = '/images/crime_punishment/kt3_bow_street_public_office.jpg';
      else if (ktMatch[1].startsWith('4')) heroImage = '/units/ks2_crime_and_punishment/assets/fingerprint_whorl_forensic_card.jpg';
      else if (ktMatch[1].startsWith('5')) heroImage = '/images/crime_punishment/kt5_peabody_buildings_whitechapel.jpg';
    } else if (unitId === 'edexcel_medicine' && ktMatch) {
      if (ktMatch[1].startsWith('1')) heroImage = '/images/banner_medicine_medieval.jpg';
      else if (ktMatch[1].startsWith('2')) heroImage = '/images/banner_medicine_renaissance.jpg';
      else if (ktMatch[1].startsWith('3')) heroImage = '/images/banner_medicine_18th_19th.jpg';
      else if (ktMatch[1].startsWith('4')) heroImage = '/images/banner_medicine_modern.jpg';
      else if (ktMatch[1].startsWith('5')) heroImage = '/images/banner_medicine_western_front.jpg';
    } else if (unitId === 'usa' && ktMatch) {
      if (ktMatch[1].startsWith('1')) heroImage = '/units/usa/assets/sources/airborne-little-rock-patrol.jpg';
      else if (ktMatch[1].startsWith('2')) heroImage = '/units/usa/assets/sources/birmingham-protests-dogs-1963.jpg';
      else if (ktMatch[1].startsWith('3')) heroImage = '/units/usa/assets/sources/us-soldier-patrolling-swamp.jpg';
      else if (ktMatch[1].startsWith('4')) heroImage = '/units/usa/assets/sources/antiwar-pentagon-protest-1967.jpg';
    } else {
      heroImage = unitData?.homepage_background || unitData?.cover_image || '';
    }
  }
  return heroImage;
}

async function main() {
  const unitId = process.argv[2];
  if (!unitId) {
    console.error('Usage: node scripts/inspect_unit_tour_candidates.mjs <unit_id>');
    process.exit(1);
  }
  const unitData = await loadUnitData(unitId);
  const isOcrAncient = unitId.startsWith('ocr_');
  const lessons = unitData.lessons || [];

  const summary = {
    unitId,
    title: unitData.title,
    isOcrAncient,
    isKs2: unitId.startsWith('ks2_'),
    isSolemn: unitId === 'the_shoah',
    lessonCount: lessons.length,
    lessons: lessons.map((lesson, idx) => {
      const lessonId = lesson.id || `lesson_${idx + 1}`;
      const iconic = getIconicLessonVisuals(unitId, lesson) || {};
      const rawHero = resolveHeroImage(unitId, unitData, lesson);
      const heroResolved = resolveWebToDisk(rawHero, unitId);
      const cardResolved = resolveWebToDisk(iconic.cardImage || lesson.card_image || '', unitId);
      const firstBlockImg = resolveWebToDisk(lesson.narrative_blocks?.[0]?.image || '', unitId);
      const cameoResolved = resolveWebToDisk(iconic.heroCameo || '', unitId);
      const hasHeroCameo = Boolean(
        cameoResolved &&
          cameoResolved.web !== heroResolved?.web &&
          cameoResolved.web !== firstBlockImg?.web
      );

      // Prefer bespoke cardImage as modal visual if heroImage is an .svg or shared fallback, while still matching bannerSlotId!
      const bannerModalVisual =
        heroResolved && !heroResolved.web.endsWith('.svg')
          ? heroResolved
          : cardResolved || heroResolved;

      // Gather all visual sources (both top-level lesson.sources and block-docked sources)
      const seenSrc = new Set();
      const visualSources = [];
      const pushSrc = (s, stageNum = null) => {
        if (!s) return;
        const rawImg =
          s.obverse_image ||
          s.image ||
          s.src ||
          s.perspective_pair?.side_a?.image ||
          s.perspective_pair?.side_b?.image ||
          '';
        const imgRes = resolveWebToDisk(rawImg, unitId);
        if (!imgRes) return;
        const key = `${s.id || ''}::${imgRes.web}`;
        if (seenSrc.has(key)) return;
        seenSrc.add(key);
        visualSources.push({
          stage: stageNum,
          id: s.id || null,
          letter: s.letter || null,
          type: s.type || 'visual',
          title: s.title || s.caption || '',
          caption: (s.caption || s.provenance || s.context || '').slice(0, 180),
          web: imgRes.web,
          disk: imgRes.disk,
        });
      };

      (lesson.sources || []).forEach((s) => pushSrc(s, null));
      (lesson.narrative_blocks || []).forEach((b, bi) => {
        if (Array.isArray(b.sources)) b.sources.forEach((s) => pushSrc(s, bi + 1));
        if (b.source) pushSrc(b.source, bi + 1);
      });

      // Fallback Layer 2 block plates if zero Layer 3 visual sources exist
      const layer2Plates = [];
      if (visualSources.length === 0) {
        (lesson.narrative_blocks || []).forEach((b, bi) => {
          const pRes = resolveWebToDisk(b.image || '', unitId);
          if (pRes) {
            layer2Plates.push({
              stage: bi + 1,
              slotId: `${unitId}_${lessonId}_plate_${bi + 1}`,
              title: b.title || b.theme_heading || '',
              caption: (b.caption || '').slice(0, 180),
              web: pRes.web,
              disk: pRes.disk,
            });
          }
        });
      }

      return {
        index: idx,
        lessonId,
        title: lesson.title,
        enquiry: lesson.enquiry || lesson.enquiry_question || '',
        bannerSlot: {
          slotId: `${unitId}_${lessonId}_banner`,
          heroWeb: heroResolved?.web || null,
          modalImageWeb: bannerModalVisual?.web || null,
          modalImageDisk: bannerModalVisual?.disk || null,
          bannerCaption:
            iconic.bannerAlt ||
            (typeof lesson.banner === 'object' ? lesson.banner?.caption : '') ||
            lesson.banner_caption ||
            '',
        },
        cameoSlot: !hasHeroCameo
          ? null
          : {
              slotId: `${unitId}_${lessonId}_cameo`,
              web: cameoResolved.web,
              disk: cameoResolved.disk,
              cameoAlt: iconic.cameoAlt || '',
            },
        visualSources,
        ...(layer2Plates.length > 0 ? { layer2PlatesFallback: layer2Plates } : {}),
      };
    }),
  };

  console.log(JSON.stringify(summary, null, 2));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((e) => {
    console.error('ERROR:', e.message);
    process.exit(1);
  });
}
