/**
 * Stage 3 — Model A Unit Home Dual-Perspective Diptych Registry
 *
 * Keeps the 58-unit homepage dashboard calm with single museum plates, while
 * unfolding a captioned, two-perspective archival diptych inside the wide
 * Unit Home Hero Banner for flagship dual-axis enquiries (mirroring the
 * printed pupil workbook covers).
 *
 * Every asset path below is Eyes-First visually verified and confirmed
 * `commercial_use_permitted: true` in `scripts/master_rights_database.json`.
 */

export const UNIT_HERO_DIPTYCHS = {
  american_west: {
    left: {
      image: '/images/american_west/portrait_sitting_bull.jpg',
      position: 'center 20%',
      scale: 1.28,
      origin: 'center 45%',
      label: 'Perspective A · Plains Survival',
      caption: 'Sitting Bull (Tȟatȟáŋka Íyotake), Hunkpapa Lakota leader (1885).',
    },
    right: {
      image: '/images/american_west/unit_cover_promontory_1869.jpg',
      position: '48% 42%',
      label: 'Perspective B · US Expansion',
      caption: 'Joining the Transcontinental Railroad at Promontory Summit, Utah (1869).',
    },
  },
  ocr_cleopatra: {
    left: {
      image: '/images/ocr_ancient/cleopatra_cover_berlin_bust.jpg',
      position: 'center 32%',
      label: 'Perspective A · Ptolemaic Kingship',
      caption: 'Contemporary marble portrait of Cleopatra VII wearing the royal diadem (Berlin).',
    },
    right: {
      image: '/images/ocr_ancient/cleo_augustus_prima_porta.jpg',
      position: 'center 12%',
      label: 'Perspective B · Augustan Narrative',
      caption: 'Augustus of Prima Porta, celebrating Roman triumph after Actium (Vatican).',
    },
  },
  weimar_nazi_germany: {
    left: {
      image: '/images/weimar_assembly_1919.jpg',
      position: 'center 48%',
      label: 'Perspective A · Weimar Democracy',
      caption: 'Opening session of the elected Weimar National Assembly (1919).',
    },
    right: {
      image: '/images/weimar_kt3_cover.jpg',
      position: 'center 52%',
      label: 'Perspective B · Nazi Dictatorship',
      caption: 'Regimented mass spectacle of the one-party Nazi state at Nuremberg.',
    },
  },
  usa: {
    left: {
      image: '/images/usa_march_on_washington_leaders.jpg',
      position: 'center 22%',
      label: 'Perspective A · Conflict at Home',
      caption: 'Civil Rights campaigners marching in Washington, D.C. (August 1963).',
    },
    right: {
      image: '/units/usa/assets/sources/us-soldier-patrolling-swamp.jpg',
      position: 'center 24%',
      label: 'Perspective B · Conflict Abroad',
      caption: 'US infantryman patrolling flooded terrain during the Vietnam War.',
    },
  },
  aqa_america_opportunity: {
    left: {
      image: '/images/aqa_america_opportunity/l01_banner_ford_assembly_line.jpg',
      position: 'center 35%',
      label: 'Perspective A · Boom & Opportunity',
      caption: 'Mass production on Henry Ford’s Model T assembly line in the 1920s.',
    },
    right: {
      image: '/images/aqa_america_opportunity/l10_src_c_selma_march_1965.jpg',
      position: 'center 52%',
      label: 'Perspective B · Inequality & Rights',
      caption: 'Citizens carrying US flags during the Selma voting-rights march (1965).',
    },
  },
  second_british_empire: {
    left: {
      image: '/images/ks3_sbe/sbe_l3_b4_queen_victoria_empress_bassano.jpg',
      position: 'center 5%',
      label: 'Perspective A · Imperial Power',
      caption: 'Queen Victoria, proclaimed Empress of India (Alexander Bassano, 1882).',
    },
    right: {
      image: '/images/aqa_migration_empires/l13_banner_gandhi_salt_march_1930.jpg',
      position: 'center 36%',
      label: 'Perspective B · Anti-Colonial Resistance',
      caption: 'Mahatma Gandhi gathering salt in defiance of British rule at Dandi (1930).',
    },
  },
  first_british_empire: {
    left: {
      image: '/images/ks3_fbe/fbe_l2_b1_elmina_castle_gold_coast.jpg',
      position: 'center 52%',
      label: 'Perspective A · Atlantic Slavery',
      caption: 'Elmina Castle on the Gold Coast (Ghana), fortress holding captives for the Middle Passage.',
    },
    right: {
      image: '/images/ks3_fbe/fbe_l6_banner_san_domingo_battle.jpg',
      position: '58% 48%',
      label: 'Perspective B · Resistance & Abolition',
      caption: 'Armed revolutionary resistance in Saint-Domingue during the Haitian Revolution.',
    },
  },
  australia: {
    left: {
      image: '/images/upgraded/ks3-empire-gw/aus_l4_banner_glover_river_nile_1837.jpg',
      position: 'center 50%',
      label: 'Perspective A · First Nations Country',
      caption: 'Tasmanian Aboriginal life beside the River Nile (John Glover, 1837).',
    },
    right: {
      image: '/images/upgraded/ks3-empire-gw/aus_l2_banner_first_fleet_port_jackson_1788.jpg',
      position: 'center 70%',
      label: 'Perspective B · British Colonisation',
      caption: 'First Fleet vessels entering Port Jackson, Sydney Cove (William Bradley, 1788).',
    },
  },
};

export function getUnitHeroDiptych(unitId) {
  if (!unitId) return null;
  return UNIT_HERO_DIPTYCHS[String(unitId).trim()] || null;
}
