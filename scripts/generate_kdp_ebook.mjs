#!/usr/bin/env node
/**
 * scripts/generate_kdp_ebook.mjs
 *
 * HISTORYSTEP — Reusable, 100% Copyright-Audited Amazon KDP Kindle EPUB3 Compiler
 *
 * Compiles reflowable Kindle Digital Guides (EPUB 3.0 + NCX fallback) from verified
 * HistoryStep KDP modules (`scripts/generate_kdp_rapid_revision_book.mjs`,
 * `scripts/lib/kdp_book_weimar.mjs`), `data/rapid_recap/<unit>.json`,
 * `data/rapid_recap/card_backs_<unit>.json`, `data/<unit>.json`, and
 * `scripts/master_rights_database.json`.
 *
 * Outputs (exported to G:\My Drive\HistoryStep Exports\kdp\<unitId>\ebook\ by default):
 *   1. <fileBase>-Digital-Guide.epub   (Reflowable EPUB3, < 5 MB, zero blank blurt lines)
 *   2. <fileBase>-Kindle-Cover-1600x2560.jpg (RGB JPEG, 1:1.6 ratio, museum-grade)
 *   3. KDP_EBOOK_LISTING_SHEET.md      (Ready-to-paste KDP eBook metadata & pricing)
 *   4. COPYRIGHT_AUDIT_REPORT.json     (Machine-readable proof of commercial clearance)
 *
 * Usage:
 *   node scripts/generate_kdp_ebook.mjs --unit=edexcel_medicine
 *   node scripts/generate_kdp_ebook.mjs --unit=weimar_nazi_germany
 */

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const puppeteer = require('puppeteer');
const sharp = require('sharp');
const { JSDOM } = require('jsdom');
const { selectLessonRetrievalQuestions, hasRetrievalCollision } = require('./lib/retrieval_selector.cjs');
const { auditKdpCommercialRights } = require('./audit_kdp_commercial_rights.cjs');
import { formatKdpQuizAnswerHtml } from './lib/kdp_quiz_curation.mjs';

import {
  BOOK_META,
  esc as htmlEsc,
  renderBold,
  cleanCounter,
  getLensLabels,
  resolveCardFooterTag,
  pickFreshGoingDeeperClues,
  getQuizPip,
  buildMedicineQuizSections,
  MEDICINE_WHOS_WHO_P1,
  MEDICINE_WHOS_WHO_P2,
  MEDICINE_ANCHOR_DATES,
  renderRoadmapPage,
  renderBigPicturePage,
  renderExamTechniquePage,
  renderCapsGlossaryPage,
  renderModelsPage64,
  renderModelsPage65,
  renderModelsPage66,
  renderModelsPage67,
  renderPracticePaperSecA,
  renderPracticePaperSecB,
  renderPracticeModelsPage70,
  renderPracticeModelsPage71,
  renderPracticeModelsPage72,
  renderPracticeModelsPage73,
  renderPracticeModelsPage74,
  renderPracticeSelfMarkPage,
} from './generate_kdp_rapid_revision_book.mjs';

import {
  WEIMAR_META,
  buildWeimarQuizSections,
  WEIMAR_WHOS_WHO_P1,
  WEIMAR_WHOS_WHO_P2,
  WEIMAR_ANCHOR_DATES,
  renderWeimarRoadmapPage,
  renderWeimarBigPicturePage,
  renderWeimarExamTechniquePage,
  renderWeimarCapsGlossaryPage,
  renderWeimarModelsPage1,
  renderWeimarModelsPage2,
  renderWeimarModelsPage3,
  renderWeimarModelsPage4,
  renderWeimarPracticePaperSecA,
  renderWeimarPracticePaperSecB,
  renderWeimarPracticeModelsPage1,
  renderWeimarPracticeModelsPage2,
  renderWeimarPracticeModelsPage3,
  renderWeimarPracticeModelsPage4,
  renderWeimarPracticeModelsPage5,
  renderWeimarPracticeSelfMarkPage,
} from './lib/kdp_book_weimar.mjs';

import {
  EEE_META,
  buildEeePageMap,
  buildEeeQuizSections,
  EEE_WHOS_WHO_P1,
  EEE_WHOS_WHO_P2,
  EEE_ANCHOR_DATES,
  renderEeeRoadmapPage,
  renderEeeBigPicturePage,
  renderEeeMatrixPage1,
  renderEeeMatrixPage2,
  renderEeeTurningPointsPage,
  renderEeeEssayLabPage,
  renderEeeExamTechniquePage,
  renderEeeCapsGlossaryPage,
  renderEeeModelsPage1,
  renderEeeModelsPage2,
  renderEeeModelsPage3,
  renderEeeModelsPage4,
  renderEeeModelsPage5,
  renderEeeModelsPage6,
  renderEeePracticeAPrompt,
  renderEeePracticeAModels1,
  renderEeePracticeAModels2,
  renderEeePracticeAModels3,
  renderEeePracticeAModels4,
  renderEeePracticeASelfMark,
  renderEeePracticeBPrompt,
  renderEeePracticeBModels1,
  renderEeePracticeBModels2,
  renderEeePracticeBModels3,
  renderEeePracticeBModels4,
  renderEeePracticeBSelfMark,
} from './lib/kdp_book_eee.mjs';

import {
  COLD_WAR_META,
  buildColdWarPageMap,
  buildColdWarQuizSections,
  COLD_WAR_WHOS_WHO_P1,
  COLD_WAR_WHOS_WHO_P2,
  COLD_WAR_ANCHOR_DATES,
  renderColdWarRoadmapPage,
  renderColdWarBigPicturePage,
  renderColdWarSummitsPage,
  renderColdWarLeadersWavePage,
  renderColdWarTrapBusterPage,
  renderColdWarRecallLab1,
  renderColdWarRecallLab2,
  renderColdWarExamTechniquePage,
  renderColdWarCapsGlossaryPage,
  renderColdWarModelsPage1,
  renderColdWarModelsPage2,
  renderColdWarModelsPage3,
  renderColdWarModelsPage4,
  renderColdWarPracticeAPrompt,
  renderColdWarPracticeAModels1,
  renderColdWarPracticeAModels2,
  renderColdWarPracticeAModels3,
  renderColdWarPracticeAModels4,
  renderColdWarPracticeASelfMark,
  renderColdWarPracticeBPrompt,
  renderColdWarPracticeBModels1,
  renderColdWarPracticeBModels2,
  renderColdWarPracticeBModels3,
  renderColdWarPracticeBModels4,
  renderColdWarPracticeBSelfMark,
  renderColdWarCountdownPage1,
  renderColdWarCountdownPage2,
} from './lib/kdp_book_cold_war.mjs';

import {
  CME_META,
  buildCmePageMap,
  buildCmeQuizSections,
  CME_WHOS_WHO_P1,
  CME_WHOS_WHO_P2,
  CME_ANCHOR_DATES,
  renderCmeRoadmapPage,
  renderCmeBigPicturePage,
  renderCmeTerminologyPage,
  renderCmeExamTechniquePage,
  renderCmeCapsGlossaryPage,
  renderCmeModelsPage1,
  renderCmeModelsPage2,
  renderCmeModelsPage3,
  renderCmeModelsPage4,
  renderCmePracticeAPrompt,
  renderCmePracticeAModels1,
  renderCmePracticeAModels2,
  renderCmePracticeAModels3,
  renderCmePracticeAModels4,
  renderCmePracticeASelfMark,
  renderCmePracticeBPrompt,
  renderCmePracticeBModels1,
  renderCmePracticeBModels2,
  renderCmePracticeBModels3,
  renderCmePracticeBModels4,
  renderCmePracticeBSelfMark,
} from './lib/kdp_book_cme.mjs';

import {
  CRIME_META,
  buildCrimePageMap,
  buildCrimeQuizSections,
  CRIME_WHOS_WHO_P1,
  CRIME_WHOS_WHO_P2,
  CRIME_ANCHOR_DATES,
  renderCrimeRoadmapPage,
  renderCrimeBigPicturePage,
  renderCrimeArchiveMatcherPage,
  renderCrimeChangeMatrixPage,
  renderCrimeTrapBusterPage,
  renderCrimeExamTechniquePage,
  renderCrimeCapsGlossaryPage,
  renderCrimeModelsPage1,
  renderCrimeModelsPage2,
  renderCrimeModelsPage3,
  renderCrimeModelsPage4,
  renderCrimePracticePaperSecA,
  renderCrimePracticePaperSecB,
  renderCrimePracticeModels1,
  renderCrimePracticeModels2,
  renderCrimePracticeModels3,
  renderCrimePracticeModels4,
  renderCrimePracticeModels5,
  renderCrimePracticeSelfMarkPage,
  renderCrimeCountdownPage,
  renderCrimeEvidenceSheetPage,
} from './lib/kdp_book_crime.mjs';

function resolveAssetAbs(assetPath) {
  const rel = String(assetPath || '').replace(/^\/+/, '');
  const direct = path.join(ROOT, rel);
  if (fs.existsSync(direct)) return direct;
  return path.join(ROOT, 'public', rel);
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const DEFAULT_OUT_BASE = 'G:\\My Drive\\HistoryStep Exports\\kdp';
const MAX_EPUB_BYTES = 5 * 1024 * 1024; // 5 MB hard cap (keeps Amazon UK £0.10/MB delivery fee low)
const SERIES_NAME = 'HistoryStep GCSE 1-Min Knowledge & Blurt Revision Series';
const HONEST_REVIEW_NOTE =
  'Found this book helpful? As a small independent UK publisher, every honest review on Amazon makes a real difference — and helps other GCSE History students, parents, and teachers discover the series.';

// =========================================================================
// CLI
// =========================================================================
function parseArgs(argv) {
  const out = { unit: 'edexcel_medicine', outDir: null, previewDir: null };
  for (const a of argv) {
    if (a.startsWith('--unit=')) out.unit = a.slice(7).trim();
    else if (a.startsWith('--out=')) out.outDir = a.slice(6).trim();
    else if (a.startsWith('--preview=')) out.previewDir = a.slice(10).trim();
  }
  return out;
}

// =========================================================================
// UNIT REGISTRY (Add future units cleanly here!)
// =========================================================================
function getUnitConfig(unitId) {
  if (unitId === 'edexcel_medicine') {
    const meta = BOOK_META.edexcel_medicine;
    return {
      unitId,
      meta,
      ebookFileBase: 'HistoryStep-GCSE-Medicine-Through-Time-Kindle',
      boardBadge: 'EDX · P1 · 11',
      boardBadgeLong: 'FOR EDEXCEL GCSE (9–1) · PAPER 1 (1HI0/11)',
      ebookTitle: 'Medicine Through Time: The 1-Min Knowledge, Grade 9 Models & 120-Quiz Digital Guide',
      ebookSubtitle: 'For Edexcel GCSE Paper 1 (1HI0/11): c1250–present & Western Front, 1914–18',
      shortKindleSub: 'c1250–present & Western Front, 1914–18\nReflowable Phone, Tablet & Kindle Edition',
      coverPillars: ['27 TOPICS', '120 QUIZZES', 'GRADE 9 MODELS'],
      coverBadgeText: 'KINDLE DIGITAL GUIDE · AUDIO + QUIZZES',
      paperDuration: '1 hr 20 mins',
      paperMarks: '52 marks (+4 SPaG)',
      mockLabel: 'Unseen Practice Paper 1',
      coverPlateAlt: 'One of the Wards of the Hospital at Scutari, lithograph by William Simpson, 1856',
      coverCaptionShort: 'Scutari Hospital Ward, William Simpson, 1856 (Wellcome / PD)',
      images: [
        {
          id: 'cover',
          zipPath: 'OEBPS/images/cover.jpg',
          assetPath: meta.coverImage,
          role: 'Front Cover Plate',
          grayscale: false,
          maxWidth: 1600,
        },
        {
          id: 'source_a',
          zipPath: 'OEBPS/images/models_source_a.jpg',
          assetPath: meta.sourceAImage,
          role: 'Worked Models — Source A (Passchendaele stretcher bearers, Aug 1917)',
          grayscale: true,
          maxWidth: 1050,
          quality: 74,
        },
        {
          id: 'practice_source_a',
          zipPath: 'OEBPS/images/practice_source_a.jpg',
          assetPath: meta.practiceSourceAImage,
          role: 'Unseen Practice Paper — Source A (Vickers crew in PH gas helmets, July 1916)',
          grayscale: true,
          maxWidth: 1050,
          quality: 74,
        },
      ],
      primarySourcesAudit: [
        {
          location: 'Worked Models — Source C',
          title: 'RAMC Surgical Report on Wound Infections in Flanders (adapted summary)',
          date: '1916',
          creator: 'Royal Army Medical Corps / UK War Office',
          repository: 'The National Archives, Kew (WO 222)',
          rightsClass: 'Public Domain',
          legalBasis: 'Pre-1976 UK Crown Copyright expired (s.163 CDPA 1988) & pre-1931 US; original HistoryStep adapted summary.',
        },
        {
          location: 'Worked Models — Source B',
          title: 'Captain J. C. Dunn, Battalion Medical Officer wartime diary (adapted summary)',
          date: '1916',
          creator: 'Capt. James Churchill Dunn (d. 30 March 1955)',
          repository: 'Adapted HistoryStep summary of 1916 RAP medical record',
          rightsClass: 'Public Domain',
          legalBasis: 'Author died 1955 (>70 years post-mortem in UK from 1 Jan 2026); text is an original HistoryStep adapted summary, not verbatim from the 1938 printed edition.',
        },
        {
          location: 'Unseen Practice Paper — Source B',
          title: 'RAMC Medical Officer account of first chlorine gas attack at Second Ypres (adapted summary)',
          date: '22 April 1915',
          creator: 'Royal Army Medical Corps / UK War Office',
          repository: 'Official First World War medical records',
          rightsClass: 'Public Domain',
          legalBasis: 'Pre-1976 UK Crown Copyright expired (s.163 CDPA 1988) & pre-1931 US; original HistoryStep adapted summary.',
        },
      ],
      usesOgl: false,
      kdpKeywords: [
        'edexcel gcse history medicine kindle ebook',
        'gcse history medicine in britain western front',
        'edexcel 1hi0 paper 1 option 11 digital guide',
        'medicine through time grade 9 model answers',
        'gcse history 120 quiz questions active recall',
        'year 10 year 11 edexcel history revision guide',
        'gcse medicine exam technique 2026 2027',
      ],
      buildQuiz: () => buildMedicineQuizSections(),
      whosWho1: MEDICINE_WHOS_WHO_P1,
      whosWho2: MEDICINE_WHOS_WHO_P2,
      whosWhoTitle1: 'Who’s Who: Medieval to 19th-Century Pioneers (c1250–c1900)',
      whosWhoTitle2: 'Key Figures: Modern & Western Front (c1900–present)',
      anchorDates: MEDICINE_ANCHOR_DATES,
      buildSections: ({ meta: m, pm }) => ({
        roadmapHtml: renderRoadmapPage({ meta: m, totalPages: 1 }),
        bigPictureHtml: renderBigPicturePage({ meta: m, pageNo: 1, totalPages: 1 }),
        examTechHtml: renderExamTechniquePage({ meta: m, pageNo: 1, totalPages: 1 }),
        capsGlossHtml: renderCapsGlossaryPage({ meta: m, pageNo: 1, totalPages: 1 }),
        workedModelsHtml: [
          renderModelsPage64({ meta: m, pageNo: 1, totalPages: 1 }),
          renderModelsPage65({ meta: m, sourceAUri: 'images/models_source_a.jpg', pageNo: 1, totalPages: 1 }),
          renderModelsPage66({ meta: m, pageNo: 1, totalPages: 1 }),
          renderModelsPage67({ meta: m, pageNo: 1, totalPages: 1 }),
        ],
        practicePaperHtml: [
          renderPracticePaperSecA({ meta: m, pm, practiceSourceAUri: 'images/practice_source_a.jpg', pageNo: 1, totalPages: 1 }),
          renderPracticePaperSecB({ meta: m, pm, pageNo: 1, totalPages: 1 }),
        ],
        practiceModelsHtml: [
          renderPracticeModelsPage70({ pm, pageNo: 1, totalPages: 1 }),
          renderPracticeModelsPage71({ pm, pageNo: 1, totalPages: 1 }),
          renderPracticeModelsPage72({ pm, pageNo: 1, totalPages: 1 }),
          renderPracticeModelsPage73({ pm, pageNo: 1, totalPages: 1 }),
          renderPracticeModelsPage74({ pm, pageNo: 1, totalPages: 1 }),
        ],
        selfMarkHtml: renderPracticeSelfMarkPage({ meta: m, pm, pageNo: 1, totalPages: 1 }),
      }),
    };
  }

  if (unitId === 'weimar_nazi_germany') {
    const meta = WEIMAR_META;
    return {
      unitId,
      meta,
      ebookFileBase: 'HistoryStep-GCSE-Weimar-Nazi-Germany-Kindle',
      boardBadge: 'EDX · P3 · 31',
      boardBadgeLong: 'FOR EDEXCEL GCSE (9–1) · PAPER 3 (1HI0/31)',
      ebookTitle: 'Weimar & Nazi Germany: The 1-Min Knowledge, Grade 9 Models & 120-Quiz Digital Guide',
      ebookSubtitle: 'For Edexcel GCSE Paper 3 (1HI0/31): 1918–39, Audio Links & Unseen Paper',
      shortKindleSub: '1918–1939\nReflowable Phone, Tablet & Kindle Edition',
      coverPillars: ['23 TOPICS', '120 QUIZZES', 'GRADE 9 MODELS'],
      coverBadgeText: 'KINDLE DIGITAL GUIDE · AUDIO + QUIZZES',
      paperDuration: '1 hr 30 mins',
      paperMarks: '52 marks (+4 SPaG)',
      mockLabel: 'Unseen Practice Paper 3',
      coverPlateAlt: 'Crowds outside the Reichstag during the proclamation of the German Republic, 9 November 1918',
      coverCaptionShort: 'Reichstag, Berlin, 9 Nov 1918 (US NARA / Public Domain)',
      images: [
        {
          id: 'cover',
          zipPath: 'OEBPS/images/cover.jpg',
          assetPath: meta.coverImage,
          role: 'Front Cover Plate',
          grayscale: false,
          maxWidth: 1600,
        },
        {
          id: 'source_c',
          zipPath: 'OEBPS/images/models_source_c.jpg',
          assetPath: meta.sourceAImage, // VE 301 Volksempfänger radio
          role: 'Worked Models — Source C (VE 301 Volksempfänger radio, c.1938)',
          grayscale: false,
          maxWidth: 960,
          quality: 76,
        },
        {
          id: 'practice_source_b',
          zipPath: 'OEBPS/images/practice_source_b.jpg',
          assetPath: meta.practiceSourceAImage, // 1 April 1933 boycott
          role: 'Unseen Practice Paper — Source B (N. Israel department store boycott, 1 April 1933)',
          grayscale: true,
          cropRect: meta.practiceSourceACropRect,
          maxWidth: 1050,
          quality: 74,
        },
      ],
      primarySourcesAudit: [
        {
          location: 'Worked Models — Source A',
          title: 'Rentenmark Decree (adapted summary)',
          date: '15 November 1923',
          creator: 'Chancellor Gustav Stresemann / Weimar Government',
          repository: 'Reichsgesetzblatt Part I (official German statute law)',
          rightsClass: 'Public Domain',
          legalBasis: 'Official German statute law (pre-1931 US & PD worldwide under § 5 German UrhG).',
        },
        {
          location: 'Worked Models — Source B',
          title: 'Reichstag Fire Emergency Decree (adapted summary)',
          date: '28 February 1933',
          creator: 'President Paul von Hindenburg / Reich Government',
          repository: 'Reichsgesetzblatt Part I, No. 17 (official statute law)',
          rightsClass: 'Public Domain',
          legalBasis: 'Official German legislative decree exempt from copyright worldwide (§ 5 German UrhG / PD).',
        },
        {
          location: 'Worked Models — Interpretations 1 & 2',
          title: 'Original HistoryStep modern-perspective viewpoints (fear vs propaganda)',
          date: '2026',
          creator: 'HistoryStep',
          repository: 'HistoryStep original editorial content',
          rightsClass: 'HistoryStep IP',
          legalBasis: '100% original HistoryStep viewpoints; zero third-party or copyrighted historian quotes.',
        },
        {
          location: 'Unseen Practice Paper — Source A',
          title: 'Law for the Encouragement of Marriage (adapted summary)',
          date: '1 June 1933',
          creator: 'Reich Government',
          repository: 'Reichsgesetzblatt Part I, No. 62 (official statute law)',
          rightsClass: 'Public Domain',
          legalBasis: 'Official German legislative statute exempt from copyright worldwide (§ 5 German UrhG / PD).',
        },
        {
          location: 'Unseen Practice Paper — Source C',
          title: 'British Consul-General dispatch from Frankfurt on Kristallnacht (adapted summary)',
          date: '11 November 1938',
          creator: 'British Foreign Office / Consul-General, Frankfurt',
          repository: 'The National Archives, Kew (FO 371/21637)',
          rightsClass: 'OGL v3.0',
          legalBasis: 'Contains public sector information licensed under the Open Government Licence v3.0 (TNA FO 371/21637); presented as an original HistoryStep adapted summary.',
        },
        {
          location: 'Unseen Practice Paper — Interpretations 1 & 2',
          title: 'Original HistoryStep modern-perspective viewpoints (legal exclusion vs Nov 1938 turning point)',
          date: '2026',
          creator: 'HistoryStep',
          repository: 'HistoryStep original editorial content',
          rightsClass: 'HistoryStep IP',
          legalBasis: '100% original HistoryStep viewpoints; zero third-party or copyrighted historian quotes.',
        },
      ],
      usesOgl: true,
      kdpKeywords: [
        'edexcel gcse history weimar nazi germany kindle',
        'gcse history weimar and nazi germany 1918 39',
        'edexcel 1hi0 paper 3 option 31 digital guide',
        'weimar nazi germany grade 9 model answers',
        'gcse history 120 quiz questions active recall',
        'year 10 year 11 edexcel paper 3 revision guide',
        'gcse history interpretations exam technique 2026',
      ],
      buildQuiz: () => buildWeimarQuizSections(ROOT, selectLessonRetrievalQuestions, getQuizPip),
      whosWho1: WEIMAR_WHOS_WHO_P1,
      whosWho2: WEIMAR_WHOS_WHO_P2,
      whosWhoTitle1: meta.whosWhoTitle1,
      whosWhoTitle2: meta.whosWhoTitle2,
      anchorDates: WEIMAR_ANCHOR_DATES,
      buildSections: ({ meta: m, pm }) => ({
        roadmapHtml: renderWeimarRoadmapPage({ meta: m, totalPages: 1 }),
        bigPictureHtml: renderWeimarBigPicturePage({ meta: m, pageNo: 1, totalPages: 1 }),
        examTechHtml: renderWeimarExamTechniquePage({ meta: m, pageNo: 1, totalPages: 1 }),
        capsGlossHtml: renderWeimarCapsGlossaryPage({ meta: m, pageNo: 1, totalPages: 1 }),
        workedModelsHtml: [
          renderWeimarModelsPage1({ meta: m, pageNo: 1, totalPages: 1 }),
          renderWeimarModelsPage2({ meta: m, sourceCUri: 'images/models_source_c.jpg', pageNo: 1, totalPages: 1 }),
          renderWeimarModelsPage3({ meta: m, pageNo: 1, totalPages: 1 }),
          renderWeimarModelsPage4({ meta: m, pageNo: 1, totalPages: 1 }),
        ],
        practicePaperHtml: [
          renderWeimarPracticePaperSecA({ meta: m, pm, pageNo: 1, totalPages: 1 }),
          renderWeimarPracticePaperSecB({ meta: m, pm, practiceSourceAUri: 'images/practice_source_b.jpg', pageNo: 1, totalPages: 1 }),
        ],
        practiceModelsHtml: [
          renderWeimarPracticeModelsPage1({ pm, pageNo: 1, totalPages: 1 }),
          renderWeimarPracticeModelsPage2({ pm, pageNo: 1, totalPages: 1 }),
          renderWeimarPracticeModelsPage3({ pm, pageNo: 1, totalPages: 1 }),
          renderWeimarPracticeModelsPage4({ pm, pageNo: 1, totalPages: 1 }),
          renderWeimarPracticeModelsPage5({ pm, pageNo: 1, totalPages: 1 }),
        ],
        selfMarkHtml: renderWeimarPracticeSelfMarkPage({ meta: m, pm, qrSvg: () => '', pageNo: 1, totalPages: 1 }),
      }),
    };
  }

  if (unitId === 'eee') {
    const meta = EEE_META;
    return {
      unitId,
      meta,
      ebookFileBase: 'HistoryStep-GCSE-Early-Elizabethan-England-Kindle',
      boardBadge: 'EDX · P2 · B4',
      boardBadgeLong: 'FOR EDEXCEL GCSE (9–1) · PAPER 2 (1HI0/B4)',
      ebookTitle: 'Early Elizabethan England: The 1-Min Knowledge, Grade 9 Models & 120-Quiz Digital Guide',
      ebookSubtitle: 'For Edexcel GCSE Paper 2 (1HI0/B4): 1558–88, Audio Links & 2 Unseen Papers',
      shortKindleSub: '1558–1588\nReflowable Phone, Tablet & Kindle Edition',
      coverPillars: ['12 TOPICS', '120 QUIZZES', '2 UNSEEN MOCKS'],
      coverBadgeText: 'KINDLE DIGITAL GUIDE · AUDIO + QUIZZES',
      footerCol3Sub: '+ Grade 9 Answers',
      paperDuration: '55 mins (Paper 2B)',
      paperMarks: '32 marks (0 SPaG)',
      mockLabel: 'Unseen Practice Paper 2B — Mock 1',
      mockLabel2: 'Unseen Practice Paper 2B — Mock 2',
      practicePaperSummaryBullet:
        '<b>TWO complete Unseen Practice Papers (32 marks each, 55 mins)</b> with full Grade 9 answers and Self-Mark Checklists.',
      coverPlateAlt: 'Queen Elizabeth I, the Armada Portrait (c. 1588), Woburn Abbey version, English School',
      coverCaptionShort: 'Armada Portrait of Elizabeth I, c. 1588 (Woburn / PD)',
      images: [
        {
          id: 'cover',
          zipPath: 'OEBPS/images/cover.jpg',
          assetPath: meta.coverImage,
          role: 'Front Cover Plate (Elizabeth I, Armada Portrait c. 1588)',
          grayscale: false,
          maxWidth: 1600,
        },
      ],
      primarySourcesAudit: [
        {
          location: 'Matrices, Essay Labs, Worked Models & 2 Unseen Mocks',
          title: 'Original HistoryStep Paper 2B exam questions, matrices, turning-point tables & Grade 9 answers',
          date: '2026',
          creator: 'HistoryStep',
          repository: 'HistoryStep original editorial content',
          rightsClass: 'HistoryStep IP',
          legalBasis: '100% original HistoryStep prose and exam-style prompts; strictly within the 1558–1588 Edexcel window.',
        },
      ],
      usesOgl: false,
      kdpKeywords: [
        'for edexcel gcse early elizabethan england kindle',
        'gcse history early elizabethan england 1558 88',
        'edexcel 1hi0 paper 2 option b4 digital guide',
        'elizabethan england grade 9 model answers',
        'gcse history 120 quiz questions active recall',
        'year 10 year 11 edexcel paper 2 revision guide',
        'gcse history 3 aspect rule 16 mark essay 2026',
      ],
      buildQuiz: () => buildEeeQuizSections(ROOT, selectLessonRetrievalQuestions, getQuizPip),
      buildPageMap: (lessonCount) => buildEeePageMap(lessonCount),
      whosWho1: EEE_WHOS_WHO_P1,
      whosWho2: EEE_WHOS_WHO_P2,
      whosWhoTitle1: meta.whosWhoTitle1,
      whosWhoTitle2: meta.whosWhoTitle2,
      anchorDates: EEE_ANCHOR_DATES,
      buildSections: ({ meta: m, pm }) => ({
        roadmapHtml: renderEeeRoadmapPage({ meta: m, totalPages: 1 }),
        bigPictureHtml: renderEeeBigPicturePage({ meta: m, pageNo: 1, totalPages: 1 }),
        extraReferenceChapters: [
          {
            id: 'matrices_essay_lab',
            file: '05b_matrices_essay_lab.xhtml',
            title: 'Plots, Religion & Society Matrices + 16m Essay Lab',
            bodyHtml:
              `<div class="k-banner"><p class="k-eyebrow">Quick-Check Reference</p><h1>Plots, Religion &amp; Society Matrices</h1><p>Compare Catholic plots, religious statutes, turning points, and 16-mark essay angles side by side.</p></div>` +
              convertPaperPageHtmlToKindleFragment(renderEeeMatrixPage1({ meta: m, pageNo: 1, totalPages: 1 })) +
              `<div class="k-section-break">${convertPaperPageHtmlToKindleFragment(renderEeeMatrixPage2({ meta: m, pageNo: 1, totalPages: 1 }))}</div>` +
              `<div class="k-section-break">${convertPaperPageHtmlToKindleFragment(renderEeeTurningPointsPage({ meta: m, pageNo: 1, totalPages: 1 }))}</div>` +
              `<div class="k-section-break">${convertPaperPageHtmlToKindleFragment(renderEeeEssayLabPage({ meta: m, pageNo: 1, totalPages: 1 }))}</div>`,
          },
        ],
        examTechHtml: renderEeeExamTechniquePage({ meta: m, pageNo: 1, totalPages: 1 }),
        capsGlossHtml: renderEeeCapsGlossaryPage({ meta: m, pageNo: 1, totalPages: 1 }),
        workedModelsHtml: [
          renderEeeModelsPage1({ meta: m, pageNo: 1, totalPages: 1 }),
          renderEeeModelsPage2({ meta: m, pageNo: 1, totalPages: 1 }),
          renderEeeModelsPage3({ meta: m, pageNo: 1, totalPages: 1 }),
          renderEeeModelsPage4({ meta: m, pageNo: 1, totalPages: 1 }),
          renderEeeModelsPage5({ meta: m, pageNo: 1, totalPages: 1 }),
          renderEeeModelsPage6({ meta: m, pageNo: 1, totalPages: 1 }),
        ],
        practicePaperHtml: [renderEeePracticeAPrompt({ pm, totalPages: 1 })],
        practiceModelsHtml: [
          renderEeePracticeAModels1({ pm, pageNo: 1, totalPages: 1 }),
          renderEeePracticeAModels2({ pm, pageNo: 1, totalPages: 1 }),
          renderEeePracticeAModels3({ pm, pageNo: 1, totalPages: 1 }),
          renderEeePracticeAModels4({ pm, pageNo: 1, totalPages: 1 }),
        ],
        selfMarkHtml: renderEeePracticeASelfMark({ meta: m, pm, qrSvg: () => '', pageNo: 1, totalPages: 1 }),
        practicePaper2Html: [renderEeePracticeBPrompt({ pm, totalPages: 1 })],
        practiceModels2Html: [
          renderEeePracticeBModels1({ pm, pageNo: 1, totalPages: 1 }),
          renderEeePracticeBModels2({ pm, pageNo: 1, totalPages: 1 }),
          renderEeePracticeBModels3({ pm, pageNo: 1, totalPages: 1 }),
          renderEeePracticeBModels4({ pm, pageNo: 1, totalPages: 1 }),
        ],
        selfMark2Html: renderEeePracticeBSelfMark({ meta: m, pm, qrSvg: () => '', pageNo: 1, totalPages: 1 }),
      }),
    };
  }

  if (unitId === 'gcse_cold_war') {
    const meta = COLD_WAR_META;
    return {
      unitId,
      meta,
      ebookFileBase: 'HistoryStep-GCSE-Cold-War-Kindle',
      boardBadge: 'EDX · P2 · P4',
      boardBadgeLong: 'FOR EDEXCEL GCSE (9–1) · PAPER 2 (1HI0/P4)',
      ebookTitle: 'The Cold War: The 1-Min Knowledge, Grade 9 Models & 120-Quiz Digital Guide',
      ebookSubtitle: 'For Edexcel GCSE Paper 2 (1HI0/P4): Superpower Relations 1941–91, Audio & 2 Mocks',
      shortKindleSub: 'Superpower Relations, 1941–1991\nReflowable Phone, Tablet & Kindle Edition',
      coverPillars: ['12 TOPICS', '120 QUIZZES', '2 UNSEEN MOCKS'],
      coverBadgeText: 'KINDLE DIGITAL GUIDE · AUDIO + QUIZZES',
      footerCol3Sub: '+ Grade 9 Answers',
      paperDuration: '55 mins (Paper 2P)',
      paperMarks: '32 marks (0 SPaG)',
      mockLabel: 'Unseen Practice Paper 2A',
      mockLabel2: 'Unseen Practice Paper 2B',
      practicePaperSummaryBullet:
        '<b>TWO complete Unseen Practice Papers (32 marks each, 55 mins)</b> with full Grade 9 answers and Self-Mark Checklists.',
      coverPlateAlt: 'Mikhail Gorbachev and Ronald Reagan signing the INF Treaty, White House, 8 December 1987',
      coverCaptionShort: 'INF Treaty Signing, 8 Dec 1987 (US NARA 198588 / PD)',
      images: [
        {
          id: 'cover',
          zipPath: 'OEBPS/images/cover.jpg',
          assetPath: meta.coverImage,
          role: 'Front Cover Plate (Reagan & Gorbachev INF Treaty, 8 Dec 1987)',
          grayscale: false,
          maxWidth: 1600,
        },
      ],
      primarySourcesAudit: [
        {
          location: 'Summits, Trap Buster, Recall Labs, Models & 2 Unseen Mocks',
          title: 'Original HistoryStep Paper 2P exam questions, summit matrices, trap busters & Grade 9 answers',
          date: '2026',
          creator: 'HistoryStep',
          repository: 'HistoryStep original editorial content',
          rightsClass: 'HistoryStep IP',
          legalBasis: '100% original HistoryStep prose and exam-style prompts; strictly within the 1941–1991 Edexcel window.',
        },
      ],
      usesOgl: false,
      kdpKeywords: [
        'for edexcel gcse cold war 1941 91 kindle ebook',
        'superpower relations cold war digital guide',
        'edexcel 1hi0 paper 2 option p4 revision',
        'cold war grade 9 model answers unseen mocks',
        'gcse history 120 quiz questions active recall',
        'year 10 year 11 edexcel paper 2 cold war',
        'gcse history period study exam technique 2026',
      ],
      buildQuiz: () => buildColdWarQuizSections(ROOT, selectLessonRetrievalQuestions, getQuizPip),
      buildPageMap: (lessonCount) => buildColdWarPageMap(lessonCount),
      whosWho1: COLD_WAR_WHOS_WHO_P1,
      whosWho2: COLD_WAR_WHOS_WHO_P2,
      whosWhoTitle1: meta.whosWhoTitle1,
      whosWhoTitle2: meta.whosWhoTitle2,
      anchorDates: COLD_WAR_ANCHOR_DATES,
      buildSections: ({ meta: m, pm }) => ({
        roadmapHtml: renderColdWarRoadmapPage({ meta: m, totalPages: 1 }),
        bigPictureHtml: renderColdWarBigPicturePage({ meta: m, pageNo: 1, totalPages: 1 }),
        extraReferenceChapters: [
          {
            id: 'summits_traps_labs',
            file: '05b_summits_traps_labs.xhtml',
            title: 'Summits, Leaders, Trap Buster & Recall Labs',
            bodyHtml:
              `<div class="k-banner"><p class="k-eyebrow">Quick-Check Reference</p><h1>Summits, Leaders, Trap Buster &amp; Recall Labs</h1><p>Keep US–Soviet leaders aligned, dodge classic Paper 2P traps, and practise Q2/Q3 cause-and-effect chains.</p></div>` +
              convertPaperPageHtmlToKindleFragment(renderColdWarSummitsPage({ pageNo: 1, totalPages: 1 })) +
              `<div class="k-section-break">${convertPaperPageHtmlToKindleFragment(renderColdWarLeadersWavePage({ pageNo: 1, totalPages: 1 }))}</div>` +
              `<div class="k-section-break">${convertPaperPageHtmlToKindleFragment(renderColdWarTrapBusterPage({ pageNo: 1, totalPages: 1 }))}</div>` +
              `<div class="k-section-break">${convertPaperPageHtmlToKindleFragment(renderColdWarRecallLab1({ pageNo: 1, totalPages: 1 }))}</div>` +
              `<div class="k-section-break">${convertPaperPageHtmlToKindleFragment(renderColdWarRecallLab2({ pageNo: 1, totalPages: 1 }))}</div>` +
              `<div class="k-section-break">${convertPaperPageHtmlToKindleFragment(renderColdWarCountdownPage1({ pm, pageNo: 1, totalPages: 1 }))}</div>` +
              `<div class="k-section-break">${convertPaperPageHtmlToKindleFragment(renderColdWarCountdownPage2({ pm, pageNo: 1, totalPages: 1 }))}</div>`,
          },
        ],
        examTechHtml: renderColdWarExamTechniquePage({ pageNo: 1, totalPages: 1 }),
        capsGlossHtml: renderColdWarCapsGlossaryPage({ meta: m, pageNo: 1, totalPages: 1 }),
        workedModelsHtml: [
          renderColdWarModelsPage1({ pageNo: 1, totalPages: 1 }),
          renderColdWarModelsPage2({ pageNo: 1, totalPages: 1 }),
          renderColdWarModelsPage3({ pageNo: 1, totalPages: 1 }),
          renderColdWarModelsPage4({ pageNo: 1, totalPages: 1 }),
        ],
        practicePaperHtml: [renderColdWarPracticeAPrompt({ pm, totalPages: 1 })],
        practiceModelsHtml: [
          renderColdWarPracticeAModels1({ pm, pageNo: 1, totalPages: 1 }),
          renderColdWarPracticeAModels2({ pm, pageNo: 1, totalPages: 1 }),
          renderColdWarPracticeAModels3({ pm, pageNo: 1, totalPages: 1 }),
          renderColdWarPracticeAModels4({ pm, pageNo: 1, totalPages: 1 }),
        ],
        selfMarkHtml: renderColdWarPracticeASelfMark({ meta: m, pm, qrSvg: () => '', pageNo: 1, totalPages: 1 }),
        practicePaper2Html: [renderColdWarPracticeBPrompt({ pm, totalPages: 1 })],
        practiceModels2Html: [
          renderColdWarPracticeBModels1({ pm, pageNo: 1, totalPages: 1 }),
          renderColdWarPracticeBModels2({ pm, pageNo: 1, totalPages: 1 }),
          renderColdWarPracticeBModels3({ pm, pageNo: 1, totalPages: 1 }),
          renderColdWarPracticeBModels4({ pm, pageNo: 1, totalPages: 1 }),
        ],
        selfMark2Html: renderColdWarPracticeBSelfMark({ meta: m, pm, qrSvg: () => '', pageNo: 1, totalPages: 1 }),
      }),
    };
  }

  if (unitId === 'cme_new') {
    const meta = CME_META;
    return {
      unitId,
      meta,
      ebookFileBase: 'HistoryStep-GCSE-Conflict-Middle-East-Kindle',
      boardBadge: 'EDX · P2 · P5',
      boardBadgeLong: 'FOR EDEXCEL GCSE (9–1) · PAPER 2 (1HI0/P5)',
      ebookTitle: 'Conflict in the Middle East: The 1-Min Knowledge, Grade 9 Models & 120-Quiz Digital Guide',
      ebookSubtitle: 'For Edexcel GCSE Paper 2 (1HI0/P5): 1945–95, Audio Links & 2 Unseen Papers',
      shortKindleSub: '1945–1995\nReflowable Phone, Tablet & Kindle Edition',
      coverTitleFontPx: '94px',
      coverPillars: ['16 TOPICS', '120 QUIZZES', '2 UNSEEN MOCKS'],
      coverBadgeText: 'KINDLE DIGITAL GUIDE · AUDIO + QUIZZES',
      footerCol3Sub: '+ Grade 9 Answers',
      paperDuration: '55 mins (Paper 2P)',
      paperMarks: '32 marks (0 SPaG)',
      mockLabel: 'Unseen Practice Paper 2A',
      mockLabel2: 'Unseen Practice Paper 2B',
      practicePaperSummaryBullet:
        '<b>TWO complete Unseen Practice Papers (32 marks each, 55 mins)</b> with full Grade 9 answers and Self-Mark Checklists.',
      coverPlateAlt: 'Anwar Sadat, Jimmy Carter, and Menachem Begin at the Camp David Accords signing, White House, 17 September 1978',
      coverCaptionShort: 'Camp David Accords, 17 Sep 1978 (US NARA 181393 / PD)',
      images: [
        {
          id: 'cover',
          zipPath: 'OEBPS/images/cover.jpg',
          assetPath: meta.coverImage,
          role: 'Front Cover Plate (Camp David Accords signing, 17 Sep 1978)',
          grayscale: false,
          maxWidth: 1600,
        },
      ],
      primarySourcesAudit: [
        {
          location: 'Terminology, Treaties, Models & 2 Unseen Mocks',
          title: 'Original HistoryStep balanced Paper 2P prompts, dual-perspective terminology & Grade 9 answers',
          date: '2026',
          creator: 'HistoryStep',
          repository: 'HistoryStep original editorial content',
          rightsClass: 'HistoryStep IP',
          legalBasis: '100% original HistoryStep prose and exam-style prompts; strictly within 1945–1995 and compliant with Education Act 1996 ss.406–407.',
        },
      ],
      usesOgl: false,
      kdpKeywords: [
        'for edexcel gcse middle east 1945 95 kindle',
        'conflict in the middle east digital guide',
        'edexcel 1hi0 paper 2 option p5 revision',
        'middle east 1945 95 grade 9 model answers',
        'gcse history 120 quiz questions active recall',
        'year 10 year 11 edexcel paper 2 middle east',
        'gcse history period study exam technique 2026',
      ],
      buildQuiz: () => buildCmeQuizSections(ROOT, selectLessonRetrievalQuestions, getQuizPip),
      buildPageMap: (lessonCount) => buildCmePageMap(lessonCount),
      whosWho1: CME_WHOS_WHO_P1,
      whosWho2: CME_WHOS_WHO_P2,
      whosWhoTitle1: meta.whosWhoTitle1,
      whosWhoTitle2: meta.whosWhoTitle2,
      anchorDates: CME_ANCHOR_DATES,
      buildSections: ({ meta: m, pm }) => ({
        roadmapHtml: renderCmeRoadmapPage({ meta: m, totalPages: 1 }),
        bigPictureHtml: renderCmeBigPicturePage({ meta: m, pageNo: 1, totalPages: 1 }),
        extraReferenceChapters: [
          {
            id: 'terminology_treaties',
            file: '05b_terminology_treaties.xhtml',
            title: 'Dual-Perspective Terminology & Key Treaties',
            bodyHtml:
              `<div class="k-banner"><p class="k-eyebrow">Balanced Exam Language &amp; Key Resolutions</p><h1>Dual-Perspective Terminology &amp; Key Treaties</h1><p>Calm, impartial exam phrasing alongside all ten core UN resolutions and peace agreements (1947–1995).</p></div>` +
              convertPaperPageHtmlToKindleFragment(renderCmeTerminologyPage({ meta: m, pageNo: 1, totalPages: 1 })),
          },
        ],
        examTechHtml: renderCmeExamTechniquePage({ meta: m, pageNo: 1, totalPages: 1 }),
        capsGlossHtml: renderCmeCapsGlossaryPage({ meta: m, pageNo: 1, totalPages: 1 }),
        workedModelsHtml: [
          renderCmeModelsPage1({ meta: m, pageNo: 1, totalPages: 1 }),
          renderCmeModelsPage2({ meta: m, pageNo: 1, totalPages: 1 }),
          renderCmeModelsPage3({ meta: m, pageNo: 1, totalPages: 1 }),
          renderCmeModelsPage4({ meta: m, pageNo: 1, totalPages: 1 }),
        ],
        practicePaperHtml: [renderCmePracticeAPrompt({ pm, totalPages: 1 })],
        practiceModelsHtml: [
          renderCmePracticeAModels1({ pm, pageNo: 1, totalPages: 1 }),
          renderCmePracticeAModels2({ pm, pageNo: 1, totalPages: 1 }),
          renderCmePracticeAModels3({ pm, pageNo: 1, totalPages: 1 }),
          renderCmePracticeAModels4({ pm, pageNo: 1, totalPages: 1 }),
        ],
        selfMarkHtml: renderCmePracticeASelfMark({ meta: m, pm, qrSvg: () => '', pageNo: 1, totalPages: 1 }),
        practicePaper2Html: [renderCmePracticeBPrompt({ pm, totalPages: 1 })],
        practiceModels2Html: [
          renderCmePracticeBModels1({ pm, pageNo: 1, totalPages: 1 }),
          renderCmePracticeBModels2({ pm, pageNo: 1, totalPages: 1 }),
          renderCmePracticeBModels3({ pm, pageNo: 1, totalPages: 1 }),
          renderCmePracticeBModels4({ pm, pageNo: 1, totalPages: 1 }),
        ],
        selfMark2Html: renderCmePracticeBSelfMark({ meta: m, pm, qrSvg: () => '', pageNo: 1, totalPages: 1 }),
      }),
    };
  }

  if (unitId === 'crime_punishment') {
    const meta = CRIME_META;
    return {
      unitId,
      meta,
      ebookFileBase: 'HistoryStep-GCSE-Crime-and-Punishment-Kindle',
      boardBadge: 'EDX · P1 · 10',
      boardBadgeLong: 'FOR EDEXCEL GCSE (9–1) · PAPER 1 (1HI0/10)',
      ebookTitle: 'Crime & Punishment in Britain: The 1-Min Knowledge, Grade 9 Models & 120-Quiz Digital Guide',
      ebookSubtitle: 'For Edexcel GCSE Paper 1 (1HI0/10): c1000–present & Whitechapel — 120 Qs & Unseen Mock',
      shortKindleSub: 'c1000–present & Whitechapel, c1870–c1900\nReflowable Phone, Tablet & Kindle Edition',
      coverTitleFontPx: '94px',
      coverPillars: ['21 TOPICS', '120 QUIZZES', 'UNSEEN MOCK'],
      coverBadgeText: 'KINDLE DIGITAL GUIDE · AUDIO + QUIZZES',
      paperDuration: '1 hr 20 mins',
      paperMarks: '52 marks (+4 SPaG)',
      mockLabel: 'Unseen Practice Paper 1',
      coverPlateAlt: 'Bow Street Office hand-coloured aquatint by T. Rowlandson and A. Pugin, 1808',
      coverCaptionShort: 'Bow Street Office, Rowlandson & Pugin, 1808 (BL / PD)',
      images: [
        {
          id: 'cover',
          zipPath: 'OEBPS/images/cover.jpg',
          assetPath: meta.coverImage,
          role: 'Front Cover Plate',
          grayscale: false,
          maxWidth: 1600,
        },
        {
          id: 'source_a',
          zipPath: 'OEBPS/images/models_source_a.jpg',
          assetPath: meta.sourceAImage,
          role: 'Worked Models — Source A (Wentworth Street, Whitechapel, Doré, 1872)',
          grayscale: true,
          maxWidth: 1050,
          quality: 74,
        },
        {
          id: 'practice_source_a',
          zipPath: 'OEBPS/images/practice_source_a.jpg',
          assetPath: meta.practiceSourceAImage,
          role: 'Unseen Practice Paper — Source A (Punch Blind-Man’s Buff, 22 Sep 1888)',
          grayscale: true,
          maxWidth: 1050,
          quality: 74,
        },
      ],
      primarySourcesAudit: [
        {
          location: 'Worked Models — Source B',
          title: 'Dr John Liddle sanitary inspection report to Whitechapel District Board of Works',
          date: '1881',
          creator: 'Dr John Liddle, Medical Officer of Health (Whitechapel)',
          repository: 'London Metropolitan Archives',
          rightsClass: 'Public Domain',
          legalBasis: 'Published 1881 (>70 years post-mortem & pre-1931 US); official local sanitary report.',
        },
        {
          location: 'Unseen Practice Paper — Source B',
          title: 'Metropolitan Police printed notice "To the Occupier" distributed across Whitechapel',
          date: '30 September 1888',
          creator: 'Metropolitan Police Office (printed by McCorquodale & Co.)',
          repository: 'The National Archives, Kew (MEPO 3/140)',
          rightsClass: 'Public Domain',
          legalBasis: 'Pre-1976 UK Crown Copyright expired (s.163 CDPA 1988) & pre-1931 US.',
        },
      ],
      usesOgl: false,
      kdpKeywords: meta.kdpKeywords,
      buildQuiz: () => buildCrimeQuizSections(ROOT, selectLessonRetrievalQuestions, getQuizPip),
      buildPageMap: (lessonCount) => buildCrimePageMap(lessonCount),
      whosWho1: CRIME_WHOS_WHO_P1,
      whosWho2: CRIME_WHOS_WHO_P2,
      whosWhoTitle1: meta.whosWhoTitle1,
      whosWhoTitle2: meta.whosWhoTitle2,
      anchorDates: CRIME_ANCHOR_DATES,
      buildSections: ({ meta: m, pm }) => ({
        roadmapHtml: renderCrimeRoadmapPage({ meta: m, totalPages: 1 }),
        bigPictureHtml: renderCrimeBigPicturePage({ meta: m, pageNo: 1, totalPages: 1 }),
        extraReferenceChapters: [
          {
            id: 'whitechapel_matrix_lab',
            file: '05b_reference_lab.xhtml',
            title: 'Q2(b) Archive Matcher, 1,000-Year Matrix & Trap Busters',
            bodyHtml:
              `<div class="k-banner"><p class="k-eyebrow">Quick-Check Reference</p><h1>Whitechapel Archives, 1,000-Year Matrix &amp; Trap Busters</h1><p>Memorise authentic Q2(b) archives, compare all 4 eras, and dodge the 6 classic Option 10 mix-ups.</p></div>` +
              convertPaperPageHtmlToKindleFragment(renderCrimeArchiveMatcherPage({ meta: m, pageNo: 1, totalPages: 1 })) +
              `<div class="k-section-break">${convertPaperPageHtmlToKindleFragment(renderCrimeChangeMatrixPage({ meta: m, pageNo: 1, totalPages: 1 }))}</div>` +
              `<div class="k-section-break">${convertPaperPageHtmlToKindleFragment(renderCrimeTrapBusterPage({ meta: m, pageNo: 1, totalPages: 1 }))}</div>` +
              `<div class="k-section-break">${convertPaperPageHtmlToKindleFragment(renderCrimeCountdownPage({ meta: m, pm, pageNo: 1, totalPages: 1 }))}</div>` +
              `<div class="k-section-break">${convertPaperPageHtmlToKindleFragment(renderCrimeEvidenceSheetPage({ meta: m, pm, pageNo: 1, totalPages: 1 }))}</div>`,
          },
        ],
        examTechHtml: renderCrimeExamTechniquePage({ meta: m, pageNo: 1, totalPages: 1 }),
        capsGlossHtml: renderCrimeCapsGlossaryPage({ meta: m, pageNo: 1, totalPages: 1 }),
        workedModelsHtml: [
          renderCrimeModelsPage1({ meta: m, pageNo: 1, totalPages: 1 }),
          renderCrimeModelsPage2({ meta: m, sourceAUri: 'images/models_source_a.jpg', pageNo: 1, totalPages: 1 }),
          renderCrimeModelsPage3({ meta: m, pageNo: 1, totalPages: 1 }),
          renderCrimeModelsPage4({ meta: m, pageNo: 1, totalPages: 1 }),
        ],
        practicePaperHtml: [
          renderCrimePracticePaperSecA({ meta: m, pm, practiceSourceAUri: 'images/practice_source_a.jpg', pageNo: 1, totalPages: 1 }),
          renderCrimePracticePaperSecB({ meta: m, pm, pageNo: 1, totalPages: 1 }),
        ],
        practiceModelsHtml: [
          renderCrimePracticeModels1({ pm, pageNo: 1, totalPages: 1 }),
          renderCrimePracticeModels2({ pm, pageNo: 1, totalPages: 1 }),
          renderCrimePracticeModels3({ pm, pageNo: 1, totalPages: 1 }),
          renderCrimePracticeModels4({ pm, pageNo: 1, totalPages: 1 }),
          renderCrimePracticeModels5({ pm, pageNo: 1, totalPages: 1 }),
        ],
        selfMarkHtml: renderCrimePracticeSelfMarkPage({ meta: m, pm, qrSvg: () => '', pageNo: 1, totalPages: 1 }),
      }),
    };
  }

  throw new Error(
    `Unit "${unitId}" is not yet configured in scripts/generate_kdp_ebook.mjs. Currently supported: edexcel_medicine, weimar_nazi_germany, eee, gcse_cold_war, cme_new, crime_punishment.`,
  );
}

// =========================================================================
// STRICT COMMERCIAL COPYRIGHT AUDIT (HARD-FAIL BEFORE COMPILE)
// =========================================================================
const BLOCKED_RIGHTS_PATTERNS = [
  /\bby-nc\b/i,
  /\bnc-nd\b/i,
  /\bnc-sa\b/i,
  /\bnon-?commercial\b/i,
  /\bby-sa\b/i,
  /\bshare-?alike\b/i,
  /\bcdpa\s*(?:s\.?|section)\s*32\b/i,
  /\bsection\s*32\b/i,
  /\bfair\s+dealing\b/i,
  /\beducational\s+use\s+only\b/i,
  /\bclassroom\s+only\b/i,
  /\bin-?copyright\b/i,
  /\ball\s+rights\s+reserved\b/i,
  /\bunknown\b/i,
];

function classifyAllowedLicense(status = '') {
  const s = String(status || '').trim();
  if (!s) return null;
  for (const re of BLOCKED_RIGHTS_PATTERNS) {
    if (re.test(s)) return null;
  }
  if (/cc0/i.test(s)) return 'CC0';
  if (/ogl\s*v?3\.?0|open\s+government\s+licence/i.test(s)) return 'OGL v3.0';
  if (/us\s+federal|nara|work\s+of\s+the\s+united\s+states/i.test(s)) return 'US Federal Government PD';
  if (/public\s+domain/i.test(s)) return 'Public Domain';
  if (/cc\s*by(?:\s*\d\.\d)?(?!\s*-?\s*(?:sa|nc|nd))/i.test(s)) return 'CC BY';
  if (/historystep\s+ip/i.test(s)) return 'HistoryStep IP';
  return null;
}

function findRightsEntry(rightsDb, assetPath) {
  const base = path.basename(assetPath);
  for (const [uid, uobj] of Object.entries(rightsDb.units || {})) {
    for (const src of uobj.sources || []) {
      const sp = String(src.asset_path || '');
      if (sp === assetPath || sp.endsWith('/' + base)) {
        return { unitId: uid, ...src };
      }
    }
  }
  return null;
}

function auditCommercialRights(cfg, rightsDb, quizSections) {
  const quizBlobs = [];
  for (const sec of quizSections) {
    for (const q of sec.questions) {
      const combined = `${q.q} ${q.a}`;
      if (/©|\bcopyright\b/i.test(combined)) {
        throw new Error(`COMMERCIAL COPYRIGHT AUDIT FAILED:\n- Forbidden copyright string in Quiz Q${q.num}: ${combined.slice(0, 100)}`);
      }
      quizBlobs.push(combined);
    }
  }
  const report = auditKdpCommercialRights({
    unitId: cfg.unitId,
    format: 'ebook',
    market: 'WORLD',
    images: cfg.images,
    primarySources: cfg.primarySourcesAudit,
    textBlobs: quizBlobs,
    rightsDb,
    strictPaths: true,
  });
  if (!report.ok) {
    throw new Error(`COMMERCIAL COPYRIGHT AUDIT FAILED:\n- ${report.errors.join('\n- ')}`);
  }
  return {
    unitId: report.unitId,
    auditedAt: report.auditedAt,
    status: report.status,
    images: report.images,
    primarySources: report.primarySources,
    allowedPolicy: report.allowedPolicy,
    blockedPolicy: report.blockedPolicy,
  };
}

// =========================================================================
// STRICT XML / XHTML5 SERIALIZER & TEXT CLEANERS
// =========================================================================
const VOID_TAGS = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
const KEEP_ATTRS = new Set(['class', 'id', 'href', 'src', 'alt', 'colspan', 'rowspan', 'scope', 'title', 'epub:type', 'xml:lang', 'lang', 'name', 'content', 'rel', 'type', 'media', 'http-equiv']);

function xmlEscText(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function xmlEscAttr(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function serializeNodeToXhtml(node) {
  if (node.nodeType === 3) {
    return xmlEscText(node.nodeValue || '');
  }
  if (node.nodeType === 8) return ''; // strip HTML comments
  if (node.nodeType !== 1) return '';

  const tag = node.tagName.toLowerCase();
  // Strip inline SVG, script, style, header/footer print chrome if somehow present
  if (tag === 'script' || tag === 'style' || tag === 'svg') return '';

  let attrs = '';
  for (const attr of Array.from(node.attributes)) {
    const name = attr.name.toLowerCase();
    if (!KEEP_ATTRS.has(name)) continue;
    // Strip print-only or dead attrs
    let val = attr.value;
    if (name === 'id' && !/^[A-Za-z_][A-Za-z0-9._-]*$/.test(val)) continue;
    attrs += ` ${name}="${xmlEscAttr(val)}"`;
  }

  if (VOID_TAGS.has(tag)) {
    if (tag === 'img' && !node.hasAttribute('alt')) attrs += ' alt=""';
    return `<${tag}${attrs} />`;
  }

  const inner = Array.from(node.childNodes).map(serializeNodeToXhtml).join('');
  return `<${tag}${attrs}>${inner}</${tag}>`;
}

function rewritePrintPhrasesForKindle(rawHtml) {
  let s = String(rawHtml || '');
  // Rewrite print-only page refs & QR references cleanly for reflowable Kindle
  s = s.replace(/\s*\(pp\.\s*[\d–\-,\s]+\)/gi, '');
  s = s.replace(/\bpp\.\s*\d+[–\-]\d+/gi, 'the matching topic cards');
  s = s.replace(/\(page\s+\d+\)/gi, '(in the Unseen Practice Paper chapter)');
  s = s.replace(/from\s+page\s+\d+/gi, 'from the Unseen Practice Paper chapter');
  s = s.replace(/on\s+page\s+\d+/gi, 'in the Unseen Practice Paper chapter');
  s = s.replace(/page\s+\d+\s+Source\s+([A-C])/gi, 'Source $1');
  s = s.replace(/page\s+\d+/gi, 'the previous chapter');
  s = s.replace(/Instant\s+Feedback\s+QR/gi, 'Instant Online Feedback Link');
  s = s.replace(/free\s+QR\s+Mock\s+Feedback\s+Generator/gi, 'free online Mock Feedback Generator');
  s = s.replace(/Scan\s+(?:the|this)\s+QR\s+code[^.<]*/gi, 'Tap the free companion link');
  s = s.replace(/with\s+8\s+Ruled\s+Timed\s+Exam\s+Writing\s+Pages/gi, 'to write on paper or type alongside your screen');
  s = s.replace(/\+\s*8\s+Ruled\s+Writing\s+Pages/gi, '(write answers on paper under timed conditions)');
  s = s.replace(/Use the 8 ruled writing pages[^.<]*/gi, 'Write your timed answers on lined paper or in a notebook');
  s = s.replace(/turned to the 8 ruled pages[^.<]*/gi, 'ready with lined paper and a pen');
  s = s.replace(/8 ruled pages/gi, 'lined paper');
  s = s.replace(/blurt\s+sheets?/gi, 'recall prompts');
  s = s.replace(/facing\s+spreads?/gi, 'topic cards');
  s = s.replace(/facing\s+pages?/gi, 'topic cards');
  s = s.replace(/Left\s+Page/gi, 'Topic Card');
  s = s.replace(/Right\s+Page/gi, 'Self-Test');
  s = s.replace(/\bQRs?\b(?=\s+(?:code|for|to|link|strip|box))/gi, 'links');
  return s;
}

function convertPaperPageHtmlToKindleFragment(pageHtml) {
  const dom = new JSDOM(`<!DOCTYPE html><html><body>${rewritePrintPhrasesForKindle(pageHtml)}</body></html>`);
  const doc = dom.window.document;
  const root = doc.querySelector('section.page') || doc.body;

  // Remove print-only chrome & blank writing lines
  root
    .querySelectorAll(
      'header.mini-bar, header.top-bar, footer.footer, .eq-qr-box, .sm-qr-box, .exw-lines, .exw-line, .blurt-line, .line, .retest-row, .rm-track, .chk-sq, svg',
    )
    .forEach((el) => el.remove());

  // Clean class names slightly so CSS stays crisp
  root.querySelectorAll('h1').forEach((h1) => {
    const h2 = doc.createElement('h2');
    h2.className = h1.className ? `${h1.className} k-subhead` : 'k-subhead';
    h2.innerHTML = h1.innerHTML;
    h1.replaceWith(h2);
  });

  // Unwrap <span class="chk-sq"> residues if any
  return Array.from(root.childNodes).map(serializeNodeToXhtml).join('\n');
}

const XML_ENTITY_MAP = {
  nbsp: '\u00a0',
  middot: '\u00b7',
  copy: '\u00a9',
  reg: '\u00ae',
  trade: '\u2122',
  pound: '\u00a3',
  deg: '\u00b0',
  times: '\u00d7',
  plusmn: '\u00b1',
  minus: '\u2212',
  ndash: '\u2013',
  mdash: '\u2014',
  lsquo: '\u2018',
  rsquo: '\u2019',
  ldquo: '\u201c',
  rdquo: '\u201d',
  hellip: '\u2026',
  bull: '\u2022',
  rarr: '\u2192',
  larr: '\u2190',
  harr: '\u2194',
  ge: '\u2265',
  le: '\u2264',
  ne: '\u2260',
  auml: '\u00e4',
  ouml: '\u00f6',
  uuml: '\u00fc',
  Auml: '\u00c4',
  Ouml: '\u00d6',
  Uuml: '\u00dc',
  szlig: '\u00df',
  eacute: '\u00e9',
  egrave: '\u00e8',
  ecirc: '\u00ea',
  aacute: '\u00e1',
  agrave: '\u00e0',
  ccedil: '\u00e7',
  frac12: '\u00bd',
  sup2: '\u00b2',
  sect: '\u00a7',
};

function sanitizeNamedEntitiesForXml(xhtml) {
  return String(xhtml || '').replace(/&([a-zA-Z][a-zA-Z0-9]*);/g, (m, name) => {
    if (name === 'amp' || name === 'lt' || name === 'gt' || name === 'quot' || name === 'apos') {
      return m;
    }
    return Object.prototype.hasOwnProperty.call(XML_ENTITY_MAP, name) ? XML_ENTITY_MAP[name] : m;
  });
}

function wrapXhtml({ title, bodyHtml, cssHref = 'styles/kindle.css', epubType = '', extraHead = '', bodyClass = '' }) {
  const bodyAttrs = [
    epubType ? ` epub:type="${xmlEscAttr(epubType)}"` : '',
    bodyClass ? ` class="${xmlEscAttr(bodyClass)}"` : '',
  ].join('');
  return sanitizeNamedEntitiesForXml(`<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="en-GB" lang="en-GB">
<head>
  <meta charset="utf-8" />
  <title>${xmlEscText(title)}</title>
  <link rel="stylesheet" type="text/css" href="${xmlEscAttr(cssHref)}" />
  ${extraHead}
</head>
<body${bodyAttrs}>
${bodyHtml}
</body>
</html>
`);
}

// =========================================================================
// REFLOWABLE KINDLE CSS (Dark-Mode, Sepia-Mode & Font-Scaling Safe!)
// =========================================================================
function buildKindleCss(meta) {
  const navy = meta.accentNavy || '#0f243e';
  const gold = meta.accentGold || '#d9a441';
  const cream = meta.accentCream || '#faf7f0';

  return `/* HistoryStep Reflowable Kindle Digital Guide Stylesheet (EPUB 3.0)
 * Engineered for Kindle E-Ink, Kindle Paperwhite, Fire Tablet, iOS & Android.
 * Respects user font sizing, Light / Sepia / Dark modes (no forced body bg!).
 */

body {
  font-family: Georgia, "Times New Roman", serif;
  line-height: 1.48;
  margin: 0;
  padding: 0.4em 0.6em;
  text-align: left;
  orphans: 2;
  widows: 2;
}

h1, h2, h3, h4 {
  font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
  line-height: 1.24;
  page-break-after: avoid;
  break-after: avoid;
  text-align: left;
}

h1 {
  font-size: 1.45em;
  margin: 0.4em 0 0.35em 0;
  border-bottom: 3px solid ${gold};
  padding-bottom: 0.22em;
}

h2 {
  font-size: 1.18em;
  margin: 0.9em 0 0.3em 0;
}

h3 {
  font-size: 1.02em;
  margin: 0.7em 0 0.25em 0;
}

p {
  margin: 0.38em 0;
}

ul, ol {
  margin: 0.35em 0 0.5em 1.2em;
  padding: 0;
}

li {
  margin: 0.22em 0;
}

a {
  color: #0b4a8b;
  text-decoration: underline;
  overflow-wrap: anywhere;
  word-break: break-word;
}

img {
  max-width: 100%;
  height: auto;
  display: block;
  margin: 0.5em auto;
}

/* Cover page */
body.cover-page {
  margin: 0;
  padding: 0;
  text-align: center;
}
.cover-wrap {
  margin: 0;
  padding: 0;
  text-align: center;
}
.cover-img {
  max-width: 100%;
  max-height: 98vh;
  width: auto;
  height: auto;
  margin: 0 auto;
}

/* Callout & badge cards — always explicit light surface + dark text for Dark-Mode safety */
.k-banner {
  background-color: ${navy};
  color: #ffffff;
  padding: 0.75em 0.9em;
  margin: 0.4em 0 0.8em 0;
  border-bottom: 4px solid ${gold};
}
.k-banner .k-eyebrow {
  font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
  font-size: 0.72em;
  font-weight: bold;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${gold};
  margin: 0 0 0.25em 0;
}
.k-banner h1 {
  color: #ffffff;
  border-bottom: none;
  margin: 0 0 0.15em 0;
  padding: 0;
  font-size: 1.38em;
}
.k-banner p {
  color: #f1f5f9;
  font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
  font-size: 0.86em;
  margin: 0.2em 0 0 0;
}

.k-pill {
  display: inline-block;
  font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
  font-size: 0.72em;
  font-weight: bold;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  background-color: ${gold};
  color: ${navy};
  padding: 0.18em 0.55em;
  margin-bottom: 0.35em;
}

.k-box {
  background-color: ${cream};
  color: #111827;
  border: 1px solid #cbd5e1;
  border-left: 4px solid ${navy};
  padding: 0.6em 0.8em;
  margin: 0.6em 0;
}
.k-box-gold {
  border-left: 4px solid ${gold};
}
.k-box a {
  color: #0b4a8b;
}

/* Lesson 1-Min Knowledge Card */
.lesson-card {
  border-top: 3px solid ${navy};
  padding-top: 0.6em;
  margin: 1.1em 0 1.4em 0;
  page-break-before: always;
  break-before: page;
}
.lesson-card.first-in-chapter {
  page-break-before: auto;
  break-before: auto;
}
.lesson-kicker {
  font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
  font-size: 0.76em;
  font-weight: bold;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #475569;
  margin: 0 0 0.2em 0;
}
.lesson-title {
  font-size: 1.25em;
  margin: 0 0 0.4em 0;
  border-bottom: 2px solid ${gold};
  padding-bottom: 0.2em;
}

.audio-cta {
  display: block;
  background-color: #eef4fb;
  color: ${navy};
  border: 1px solid ${navy};
  border-left: 4px solid ${gold};
  padding: 0.45em 0.7em;
  margin: 0.45em 0 0.75em 0;
  font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
  font-size: 0.88em;
}
.audio-cta a {
  color: #0b4a8b;
  font-weight: bold;
  text-decoration: underline;
}

.pillar-card {
  border: 1px solid #cbd5e1;
  border-left: 3px solid ${navy};
  padding: 0.45em 0.65em;
  margin: 0.55em 0;
  page-break-inside: avoid;
  break-inside: avoid;
}
.pillar-card.is-win {
  border-left: 4px solid ${gold};
  background-color: ${cream};
  color: #111827;
}
.pillar-head {
  font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
  font-size: 0.94em;
  font-weight: bold;
  margin: 0 0 0.25em 0;
}
.pillar-role {
  font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
  font-size: 0.78em;
  font-style: italic;
  margin: 0 0 0.35em 0;
}
.fact-item {
  margin: 0.35em 0;
  padding-top: 0.25em;
  border-top: 1px dotted #cbd5e1;
}
.fact-title {
  font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
  font-size: 0.88em;
  font-weight: bold;
  margin: 0;
}
.fact-detail {
  font-size: 0.9em;
  margin: 0.12em 0;
}
.fact-link {
  font-size: 0.85em;
  font-style: italic;
  margin: 0.1em 0 0 0;
}

.verdict-box {
  background-color: ${cream};
  color: #111827;
  border: 1px solid ${navy};
  border-left: 4px solid ${gold};
  padding: 0.55em 0.75em;
  margin: 0.65em 0;
  page-break-inside: avoid;
  break-inside: avoid;
}
.verdict-badge {
  font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
  font-size: 0.72em;
  font-weight: bold;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  margin: 0 0 0.18em 0;
}
.verdict-head {
  font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
  font-size: 0.98em;
  font-weight: bold;
  margin: 0 0 0.18em 0;
}
.gd-box {
  border: 1px solid #94a3b8;
  padding: 0.45em 0.65em;
  margin: 0.5em 0;
  font-size: 0.88em;
  page-break-inside: avoid;
  break-inside: avoid;
}
.selftest-box {
  border-top: 2px dashed #64748b;
  padding-top: 0.35em;
  margin: 0.6em 0 0.2em 0;
  font-size: 0.86em;
}

/* Reused paperback model/practice blocks adapted cleanly for reflow */
.k-section-break {
  border-top: 2px solid ${navy};
  margin-top: 1.2em;
  padding-top: 0.6em;
}
.md-bhead, .ex-head {
  background-color: #f1f5f9;
  color: #111827;
  border-left: 4px solid ${navy};
  padding: 0.32em 0.55em;
  margin: 0.7em 0 0.3em 0;
  font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
  font-weight: bold;
  page-break-after: avoid;
  break-after: avoid;
}
.ex-qnum {
  display: inline-block;
  background-color: ${navy};
  color: #ffffff;
  padding: 0.08em 0.4em;
  margin-right: 0.4em;
  font-size: 0.85em;
  font-weight: bold;
}
.ex-marks {
  display: block;
  font-size: 0.78em;
  font-weight: normal;
  margin-top: 0.15em;
}
.md-stem, .pr-qrow {
  font-weight: bold;
  margin: 0.4em 0;
}
.md-stim {
  font-style: italic;
  font-size: 0.9em;
  border-left: 3px solid #94a3b8;
  padding: 0.25em 0.5em;
  margin: 0.35em 0;
}
.md-source-box {
  background-color: ${cream};
  color: #111827;
  border: 1px solid #94a3b8;
  padding: 0.5em 0.65em;
  margin: 0.5em 0;
  font-size: 0.9em;
  page-break-inside: avoid;
  break-inside: avoid;
}
.md-src-prov {
  font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
  font-size: 0.85em;
  margin-bottom: 0.25em;
}
.md-answer {
  border-left: 3px solid ${navy};
  padding: 0.2em 0 0.2em 0.65em;
  margin: 0.45em 0;
}
.md-tag-inline {
  font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
  font-size: 0.74em;
  font-weight: bold;
  background-color: ${gold};
  color: ${navy};
  padding: 0.05em 0.35em;
  margin-right: 0.35em;
  text-transform: uppercase;
}
.md-why {
  background-color: #f8fafc;
  color: #111827;
  border: 1px solid #cbd5e1;
  padding: 0.4em 0.6em;
  margin: 0.45em 0;
  font-size: 0.88em;
}
.md-why-h {
  font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
  font-size: 0.8em;
  font-weight: bold;
  text-transform: uppercase;
  margin-bottom: 0.2em;
}
.md-cap-strip {
  background-color: #fef3c7;
  color: #111827;
  border-left: 4px solid #b45309;
  padding: 0.35em 0.55em;
  margin: 0.45em 0 0.75em 0;
  font-size: 0.86em;
}

/* Tables (compact, reflow-friendly) */
table {
  width: 100%;
  border-collapse: collapse;
  margin: 0.5em 0;
  font-size: 0.86em;
}
th, td {
  border: 1px solid #94a3b8;
  padding: 0.3em 0.4em;
  vertical-align: top;
  text-align: left;
}
th {
  background-color: ${navy};
  color: #ffffff;
  font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
}

/* Who's Who & Anchor Dates */
.ww-card {
  border: 1px solid #cbd5e1;
  border-left: 3px solid ${navy};
  padding: 0.4em 0.6em;
  margin: 0.45em 0;
  page-break-inside: avoid;
  break-inside: avoid;
}
.ww-name {
  font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
  font-size: 0.98em;
  font-weight: bold;
  margin: 0 0 0.12em 0;
}
.ww-meta {
  font-size: 0.82em;
  font-style: italic;
  margin: 0 0 0.2em 0;
}

/* Interactive 120-Question Quiz */
.quiz-sec-head {
  background-color: ${navy};
  color: #ffffff;
  padding: 0.4em 0.65em;
  margin: 1em 0 0.4em 0;
  border-bottom: 3px solid ${gold};
  font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
  page-break-after: avoid;
  break-after: avoid;
}
.quiz-item {
  border-bottom: 1px solid #cbd5e1;
  padding: 0.45em 0;
  page-break-inside: avoid;
  break-inside: avoid;
}
.quiz-q {
  margin: 0 0 0.2em 0;
  font-size: 0.95em;
}
.quiz-num {
  font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
  font-weight: bold;
}
.quiz-tag {
  font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
  font-size: 0.72em;
  font-weight: bold;
  background-color: #e2e8f0;
  color: #0f172a;
  padding: 0.05em 0.35em;
  margin-left: 0.3em;
  white-space: nowrap;
  display: inline-block;
}
.quiz-jump {
  font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
  font-size: 0.82em;
  margin: 0;
}

/* Credits & Companion */
.credit-item {
  border-bottom: 1px solid #cbd5e1;
  padding: 0.45em 0;
  font-size: 0.86em;
  page-break-inside: avoid;
  break-inside: avoid;
}
.review-box {
  background-color: ${cream};
  color: #111827;
  border: 1px solid ${gold};
  border-left: 4px solid ${gold};
  padding: 0.65em 0.85em;
  margin: 0.9em 0;
  font-size: 0.92em;
}

/* TOC nav styling */
nav ol {
  list-style: none;
  margin-left: 0;
  padding-left: 0;
}
nav li {
  margin: 0.3em 0;
}
nav ol ol {
  margin-left: 1.1em;
  font-size: 0.92em;
}

/* Misc */
.sec-h {
  font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
  font-size: 0.95em;
  font-weight: bold;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  border-bottom: 2px solid ${gold};
  padding-bottom: 0.15em;
  margin: 0.8em 0 0.35em 0;
}
.k-muted {
  font-size: 0.84em;
  opacity: 0.85;
}
`;
}

// =========================================================================
// IMAGE OPTIMISATION & 1600x2560 KINDLE COVER GENERATOR
// =========================================================================
async function renderKindleCoverJpeg({ cfg, coverSourceAbs, outPath }) {
  const logoSvgUri = `data:image/svg+xml;base64,${fs.readFileSync(path.join(ROOT, 'public', 'icon-512.svg')).toString('base64')}`;
  const fontUri = (rel) => {
    const abs = path.join(ROOT, 'public', 'fonts', rel);
    return `data:font/woff2;base64,${fs.readFileSync(abs).toString('base64')}`;
  };

  // Pre-optimise source museum plate for sharp embedding
  const plateBuf = await sharp(coverSourceAbs)
    .rotate()
    .resize({ width: 1500, fit: 'inside', kernel: sharp.kernel.lanczos3 })
    .sharpen(0.55)
    .jpeg({ quality: 92, chromaSubsampling: '4:4:4' })
    .toBuffer();
  const plateUri = `data:image/jpeg;base64,${plateBuf.toString('base64')}`;

  const navy = cfg.meta.accentNavy || '#0f243e';
  const gold = cfg.meta.accentGold || '#d9a441';
  const cream = cfg.meta.accentCream || '#faf7f0';

  const titleFontSize = cfg.coverTitleFontPx || (cfg.unitId === 'weimar_nazi_germany' ? '106px' : '112px');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<style>
  @font-face { font-family: 'Lora'; font-weight: 700; src: url('${fontUri('lora-normal-latin-_JOuMwr7Iw.woff2')}') format('woff2'); }
  @font-face { font-family: 'Inter'; font-weight: 400 900; src: url('${fontUri('inter-normal-latin-50SjIa1ZL7.woff2')}') format('woff2'); }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1600px;
    height: 2560px;
    overflow: hidden;
    background: ${cream};
    font-family: 'Inter', -apple-system, sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .cover {
    width: 1600px;
    height: 2560px;
    display: flex;
    flex-direction: column;
    background: ${cream};
  }
  .mast {
    background: ${navy};
    height: 190px;
    padding: 0 76px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 14px solid ${gold};
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 22px;
  }
  .brand img {
    width: 96px;
    height: 96px;
    border-radius: 18px;
  }
  .brand-word {
    color: #ffffff;
    font-size: 56px;
    font-weight: 600;
    letter-spacing: -0.02em;
  }
  .brand-word b { color: ${gold}; font-weight: 800; }
  .board-pill {
    background: ${gold};
    color: ${navy};
    font-size: 40px;
    font-weight: 900;
    letter-spacing: 0.06em;
    padding: 18px 34px;
    border-radius: 12px;
    white-space: nowrap;
  }
  .body {
    flex: 1;
    padding: 64px 72px 54px 72px;
    display: flex;
    flex-direction: column;
  }
  .inner-frame {
    flex: 1;
    border: 4px solid ${navy};
    outline: 2px solid ${gold};
    outline-offset: -16px;
    padding: 64px 58px 54px 58px;
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    background: #fffdf8;
  }
  .digital-badge {
    display: inline-block;
    background: #0b4a8b;
    color: #ffffff;
    font-size: 32px;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    padding: 18px 38px;
    border-radius: 999px;
    border: 3px solid ${navy};
    margin-bottom: 34px;
  }
  .exam-line {
    font-size: 31px;
    font-weight: 800;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: ${navy};
    border-top: 3px solid ${gold};
    border-bottom: 3px solid ${gold};
    padding: 12px 26px;
    margin-bottom: 36px;
  }
  h1.title {
    font-family: 'Lora', Georgia, serif;
    font-size: ${titleFontSize};
    font-weight: 700;
    line-height: 1.06;
    color: ${navy};
    margin-bottom: 24px;
    letter-spacing: -0.01em;
  }
  p.sub {
    font-size: 38px;
    font-weight: 600;
    line-height: 1.3;
    color: #334155;
    max-width: 1220px;
    margin-bottom: 44px;
  }
  .strap {
    width: 100%;
    background: ${navy};
    color: #ffffff;
    padding: 26px 28px;
    border-radius: 10px;
    border-bottom: 7px solid ${gold};
    margin-bottom: 44px;
  }
  .strap-main {
    display: block;
    font-size: 37px;
    font-weight: 900;
    letter-spacing: 0.08em;
    color: ${gold};
    margin-bottom: 8px;
  }
  .strap-sub {
    display: block;
    font-size: 27px;
    font-weight: 600;
    letter-spacing: 0.05em;
    color: #f8fafc;
    text-transform: uppercase;
  }
  .plate {
    position: relative;
    width: 100%;
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
    margin-bottom: 20px;
  }
  .plate-mat {
    background: ${cfg.meta.coverImgContain ? '#0b1626' : '#ffffff'};
    border: 4px solid ${navy};
    padding: 18px;
    box-shadow: 0 12px 28px rgba(15, 36, 62, 0.14);
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
  }
  .plate-mat img {
    width: 100%;
    height: 100%;
    object-fit: ${cfg.meta.coverImgContain ? 'contain' : 'cover'};
    object-position: center;
    display: block;
  }
  .plate-cap {
    font-size: 23px;
    font-style: italic;
    color: #475569;
    margin-top: 16px;
  }
  .audio-chip {
    position: absolute;
    top: 34px;
    right: 34px;
    background: ${gold};
    color: ${navy};
    border: 4px solid ${navy};
    border-radius: 14px;
    padding: 16px 24px;
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.25);
    text-align: center;
    z-index: 2;
  }
  .audio-chip b {
    display: block;
    font-size: 28px;
    font-weight: 900;
    letter-spacing: 0.04em;
    line-height: 1.1;
  }
  .audio-chip span {
    display: block;
    font-size: 20px;
    font-weight: 800;
    letter-spacing: 0.05em;
    margin-top: 4px;
  }
  .author-row {
    font-size: 28px;
    font-weight: 700;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: #334155;
    margin-top: 14px;
  }
  .foot {
    background: ${navy};
    height: 170px;
    border-top: 14px solid ${gold};
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    align-items: center;
    text-align: center;
    padding: 0 40px;
  }
  .foot-col {
    border-right: 2px solid rgba(255,255,255,0.3);
    padding: 0 18px;
  }
  .foot-col:last-child { border-right: none; }
  .foot-col b {
    display: block;
    font-size: 38px;
    font-weight: 900;
    color: ${gold};
    letter-spacing: 0.04em;
  }
  .foot-col span {
    display: block;
    font-size: 20px;
    font-weight: 600;
    color: #e2e8f0;
    letter-spacing: 0.06em;
    margin-top: 4px;
    text-transform: uppercase;
  }
</style>
</head>
<body>
  <div class="cover">
    <div class="mast">
      <div class="brand">
        <img src="${logoSvgUri}" alt="HistoryStep" />
        <span class="brand-word">History<b>Step</b></span>
      </div>
      <span class="board-pill">${htmlEsc(cfg.boardBadge)}</span>
    </div>

    <div class="body">
      <div class="inner-frame">
        <div class="digital-badge">${htmlEsc(cfg.coverBadgeText)}</div>
        <div class="exam-line">FOR EDEXCEL GCSE (9&ndash;1) HISTORY &middot; 2026+ EDITION</div>
        <h1 class="title">${htmlEsc(cfg.meta.displayTitle)}</h1>
        <p class="sub">${htmlEsc(cfg.shortKindleSub).replace(/\n/g, '<br />')}</p>

        <div class="strap">
          <span class="strap-main">1-MIN KNOWLEDGE &middot; GRADE 9 MODELS &middot; 120 QUIZZES</span>
          <span class="strap-sub">NOT A WRITE-IN WORKBOOK &middot; FULL TAP-TO-ANSWER &amp; AUDIO LINKS</span>
        </div>

        <figure class="plate">
          <div class="audio-chip">
            <b>FREE AUDIO</b>
            <span>TAP TO LISTEN</span>
          </div>
          <div class="plate-mat">
            <img src="${plateUri}" alt="${htmlEsc(cfg.coverPlateAlt)}" />
          </div>
          <figcaption class="plate-cap">${htmlEsc(cfg.coverCaptionShort)}</figcaption>
        </figure>

        <div class="author-row">HISTORYSTEP &middot; INDEPENDENT REVISION SERIES</div>
      </div>
    </div>

    <div class="foot">
      <div class="foot-col">
        <b>${htmlEsc(cfg.coverPillars[0])}</b>
        <span>Knowledge &amp; Verdicts</span>
      </div>
      <div class="foot-col">
        <b>${htmlEsc(cfg.coverPillars[1])}</b>
        <span>Tap-to-Answer Links</span>
      </div>
      <div class="foot-col">
        <b>${htmlEsc(cfg.coverPillars[2])}</b>
        <span>${htmlEsc(cfg.footerCol3Sub || '+ Unseen Practice Paper')}</span>
      </div>
    </div>
  </div>
</body>
</html>`;

  const browser = await puppeteer.launch({
    executablePath: fs.existsSync(CHROME_PATH) ? CHROME_PATH : undefined,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1600, height: 2560, deviceScaleFactor: 1 });
    await page.setContent(html, { waitUntil: 'networkidle0' });
    await page.evaluate(() => document.fonts.ready);
    const pngBuf = await page.screenshot({ type: 'png', fullPage: false });
    // Convert strictly to 1600x2560 sRGB JPEG (zero alpha, Amazon KDP compliant!)
    const jpgBuf = await sharp(pngBuf)
      .resize(1600, 2560, { fit: 'fill' })
      .toColorspace('srgb')
      .flatten({ background: '#faf7f0' })
      .jpeg({ quality: 88, chromaSubsampling: '4:4:4', mozjpeg: true })
      .toBuffer();
    fs.writeFileSync(outPath, jpgBuf);
    return jpgBuf;
  } finally {
    await browser.close();
  }
}

async function prepareInteriorJpeg(imgCfg) {
  const abs = resolveAssetAbs(imgCfg.assetPath);
  let pipeline = sharp(abs).rotate();
  if (imgCfg.cropRect) {
    const meta = await sharp(abs).rotate().metadata();
    const left = Math.round(meta.width * imgCfg.cropRect.leftPct);
    const top = Math.round(meta.height * imgCfg.cropRect.topPct);
    const width = Math.round(meta.width * imgCfg.cropRect.widthPct);
    const height = Math.round(meta.height * imgCfg.cropRect.heightPct);
    pipeline = pipeline.extract({ left, top, width, height });
  }
  pipeline = pipeline.resize({ width: imgCfg.maxWidth || 1050, fit: 'inside', withoutEnlargement: true });
  if (imgCfg.grayscale) {
    pipeline = pipeline.grayscale().normalise();
  } else {
    pipeline = pipeline.toColorspace('srgb');
  }
  return pipeline.jpeg({ quality: imgCfg.quality || 76, mozjpeg: true }).toBuffer();
}

// =========================================================================
// PURE-NODE EPUB 3.0 ZIP PACKAGER (mimetype FIRST, STORED, UNCOMPRESSED!)
// =========================================================================
const CRC32_TABLE = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let j = 0; j < 8; j++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  CRC32_TABLE[i] = c >>> 0;
}
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC32_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function buildZipBuffer(entries) {
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBuf = Buffer.from(entry.name, 'utf8');
    const dataBuf = Buffer.isBuffer(entry.data) ? entry.data : Buffer.from(entry.data, 'utf8');
    const method = entry.store ? 0 : 8;
    const compBuf = entry.store ? dataBuf : zlib.deflateRawSync(dataBuf, { level: 9 });
    const crc = crc32(dataBuf);

    // Local file header (30 bytes + name)
    const lfh = Buffer.alloc(30);
    lfh.writeUInt32LE(0x04034b50, 0);
    lfh.writeUInt16LE(20, 4); // version needed
    lfh.writeUInt16LE(0, 6); // flags
    lfh.writeUInt16LE(method, 8);
    lfh.writeUInt16LE(0, 10); // mod time
    lfh.writeUInt16LE(0x5421, 12); // mod date (deterministic)
    lfh.writeUInt32LE(crc, 14);
    lfh.writeUInt32LE(compBuf.length, 18);
    lfh.writeUInt32LE(dataBuf.length, 22);
    lfh.writeUInt16LE(nameBuf.length, 26);
    lfh.writeUInt16LE(0, 28); // extra len = 0

    localParts.push(lfh, nameBuf, compBuf);

    // Central directory header (46 bytes + name)
    const cdh = Buffer.alloc(46);
    cdh.writeUInt32LE(0x02014b50, 0);
    cdh.writeUInt16LE(20, 4);
    cdh.writeUInt16LE(20, 6);
    cdh.writeUInt16LE(0, 8);
    cdh.writeUInt16LE(method, 10);
    cdh.writeUInt16LE(0, 12);
    cdh.writeUInt16LE(0x5421, 14);
    cdh.writeUInt32LE(crc, 16);
    cdh.writeUInt32LE(compBuf.length, 20);
    cdh.writeUInt32LE(dataBuf.length, 24);
    cdh.writeUInt16LE(nameBuf.length, 28);
    cdh.writeUInt16LE(0, 30);
    cdh.writeUInt16LE(0, 32);
    cdh.writeUInt16LE(0, 34);
    cdh.writeUInt16LE(0, 36);
    cdh.writeUInt32LE(0, 38);
    cdh.writeUInt32LE(offset, 42);

    centralParts.push(cdh, nameBuf);
    offset += lfh.length + nameBuf.length + compBuf.length;
  }

  const cdBuf = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(cdBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, cdBuf, eocd]);
}

// =========================================================================
// CHAPTER BUILDERS
// =========================================================================
function buildTitleAndCopyrightBody(cfg, lessonCount, totalFacts) {
  const hubUrl = `https://historystep.co.uk/${cfg.meta.slug}/?recap=1`;
  return `
  <div class="k-banner">
    <p class="k-eyebrow">HistoryStep &middot; ${xmlEscText(cfg.boardBadgeLong)}</p>
    <h1>${xmlEscText(cfg.meta.displayTitle)}</h1>
    <p>${xmlEscText(cfg.ebookSubtitle)}</p>
  </div>

  <div class="k-box k-box-gold">
    <span class="k-pill">Kindle Digital Guide</span>
    <p><strong>Designed for phone, tablet &amp; Kindle reading — NOT a write-in workbook.</strong> All blank blurt writing lines have been removed for smooth reflowable reading. Instead, every topic includes a clickable link to its free British Studio 1-Min Audio Recap, quick oral self-test prompts, and a hyperlinked 120-Question tap-to-answer quiz.</p>
  </div>

  <h2>How to Use This Digital Guide</h2>
  <ol>
    <li><strong>Read a 1-Min Knowledge Card</strong> — learn the 3 pillars, 9 explained specifics, causal links, Verdict, and <em>Or argue</em> counter-point.</li>
    <li><strong>Tap the Free Audio Link</strong> — open the matched British Studio 1-Min Audio Recap directly on <a href="${xmlEscAttr(hubUrl)}">historystep.co.uk/${xmlEscText(cfg.meta.slug)}</a> (zero logins, zero ads).</li>
    <li><strong>Self-Test Aloud or on Paper</strong> — use the quick oral self-test prompt at the bottom of each card, then jump straight into the <strong>120-Question Quick-Fire Quiz</strong> with tap-to-answer links.</li>
    <li><strong>Practise Under Timed Conditions</strong> — work through the Exam Technique sheet, Grade 9 Worked Models, and Unseen Practice Paper using lined paper or a notebook, then self-mark with the full answers.</li>
  </ol>

  <div class="sec-h">Publication &amp; Copyright</div>
  <p><strong>${xmlEscText(cfg.ebookTitle)}</strong><br />
  ${xmlEscText(cfg.ebookSubtitle)}</p>
  <p>First Kindle Digital Edition, 2026 &middot; ${lessonCount} Topic Cards (${totalFacts} explained specifics) &middot; 120 Hyperlinked Quiz Q&amp;As &middot; Published by <strong>HistoryStep</strong><br />
  Website: <a href="https://historystep.co.uk">historystep.co.uk</a> &middot; Contact: <a href="mailto:contact@historystep.co.uk">contact@historystep.co.uk</a></p>
  <p>&copy; 2026 HistoryStep. All rights reserved. No part of this publication may be reproduced, distributed, or transmitted without prior written permission, except for brief quotations in reviews or personal study.</p>

  <div class="k-box">
    <p><strong>Independent Study Guide Disclaimer:</strong> Aligned to <strong>Pearson Edexcel GCSE (9&ndash;1) History ${xmlEscText(cfg.meta.examPaper)}</strong> (${xmlEscText(cfg.meta.specCode)}, 2026 onwards). <strong>Independent study guide — not affiliated with or endorsed by Pearson Edexcel</strong> or Pearson Education Ltd.</p>
    <p><strong>Digital Bonus Note:</strong> Free online 1-Min Audio Recaps and Mock Review tools are provided as a complimentary companion at <a href="${xmlEscAttr(hubUrl)}">historystep.co.uk</a> while maintained. Every topic card, model answer, practice paper, and quiz inside this Kindle edition works 100% offline.</p>
    <p><strong>Zero AI Artwork:</strong> Every historical cover and source plate is a commercially cleared genuine museum or government archive asset. Full credits appear in the Picture &amp; Source Credits chapter at the back of this book.</p>
  </div>`;
}

function buildWhosWhoBody(cfg) {
  const renderList = (items) =>
    items
      .map(
        (p) => `
    <div class="ww-card">
      <p class="ww-name">${xmlEscText(p.name)} <span class="k-muted">(${xmlEscText(p.dates || '')})</span></p>
      <p class="ww-meta">${xmlEscText(p.role || p.era || '')}</p>
      <p>${xmlEscText(p.impact || p.detail || p.why || '')}</p>
      ${p.examLink ? `<p class="fact-link"><strong>Exam value:</strong> ${xmlEscText(p.examLink)}</p>` : ''}
    </div>`,
      )
      .join('\n');

  const datesRows = (cfg.anchorDates || [])
    .map((d) => {
      const [yr, txt] = Array.isArray(d) ? d : [d.date || d.year || '', d.event || d.label || ''];
      return `<tr><td><strong>${xmlEscText(yr)}</strong></td><td>${xmlEscText(txt)}</td></tr>`;
    })
    .join('\n');

  return `
  <div class="k-banner">
    <p class="k-eyebrow">Key People &amp; Anchor Dates</p>
    <h1>Who&rsquo;s Who &amp; 15 Must-Know Anchor Dates</h1>
    <p>Pair exact names, roles, and dates for top-band GCSE essays.</p>
  </div>

  <h2>${xmlEscText(cfg.whosWhoTitle1)}</h2>
  ${renderList(cfg.whosWho1)}

  <div class="k-section-break">
    <h2>${xmlEscText(cfg.whosWhoTitle2)}</h2>
    ${renderList(cfg.whosWho2)}
  </div>

  <div class="k-section-break">
    <h2>15 Must-Know Anchor Dates</h2>
    <table>
      <thead><tr><th>Date</th><th>Key Event</th></tr></thead>
      <tbody>${datesRows}</tbody>
    </table>
  </div>`;
}

function renderBoldXml(str) {
  return xmlEscText(str).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
}

function buildKtChapterBody(cfg, ktKey, ktSummary, lessons, backMap) {
  const cardsHtml = lessons
    .map((lesson, idx) => {
      const lessonId = lesson.lessonId || lesson.id;
      const audioUrl = `https://historystep.co.uk/${cfg.meta.slug}/?recap=${encodeURIComponent(lessonId)}`;
      const backCols = backMap.get(lesson.id) || backMap.get(lessonId) || [[], [], []];
      const winIdx = Number(lesson.judgement?.winningNodeIndex ?? 0);

      const pillarsHtml = (lesson.nodes || [])
        .map((n, pi) => {
          const isWin = pi === winIdx;
          const footerTag = resolveCardFooterTag(lesson.lens, lesson, n, isWin);
          const items = (backCols[pi] || [])
            .map(
              (b) => `
            <div class="fact-item">
              <p class="fact-title">${xmlEscText(b.title)}</p>
              <p class="fact-detail">${renderBoldXml(b.detail)}</p>
              <p class="fact-link">&#8594; ${xmlEscText(b.link)}</p>
            </div>`,
            )
            .join('');
          return `
          <div class="pillar-card${isWin ? ' is-win' : ''}">
            <p class="pillar-head">${pi + 1}. ${xmlEscText(n.tag)}: ${xmlEscText(n.headline)}</p>
            <p class="pillar-role">${xmlEscText(footerTag)} ${xmlEscText(n.judgementLine || '')}</p>
            ${items}
          </div>`;
        })
        .join('\n');

      const clues = pickFreshGoingDeeperClues(lesson, backCols);
      const gdHtml = clues.length
        ? `
        <div class="gd-box">
          <p class="verdict-badge">Going Deeper Clues (Stretch for Grades 7&ndash;9)</p>
          <ul>
            ${clues.map((c) => `<li><strong>${xmlEscText(c.title)}:</strong> ${xmlEscText(c.text)}</li>`).join('')}
          </ul>
        </div>`
        : '';

      return `
      <div class="lesson-card${idx === 0 ? ' first-in-chapter' : ''}" id="lesson-${xmlEscText(lesson.id)}">
        <p class="lesson-kicker">${xmlEscText(lesson.kt)} &middot; ${xmlEscText(cfg.meta.shortTitle)}</p>
        <h2 class="lesson-title">${xmlEscText(lesson.hookQuestion)}</h2>

        <p class="audio-cta">&#127911; <a href="${xmlEscAttr(audioUrl)}">Listen to the free British Studio 1-Min Audio Recap (${xmlEscText(lesson.kt)}) &#8594;</a></p>

        ${pillarsHtml}

        <div class="verdict-box">
          <p class="verdict-badge">${xmlEscText(lesson.judgement?.badge || 'VERDICT • KEY FACTOR')}</p>
          <p class="verdict-head">${xmlEscText(lesson.judgement?.headline || '')}</p>
          <p>${xmlEscText(lesson.judgement?.sub || '')}</p>
          <p><strong>Or argue:</strong> ${xmlEscText(cleanCounter(lesson.judgement?.counter || ''))}</p>
        </div>

        ${gdHtml}

        <div class="selftest-box">
          <p><strong>Quick Oral Self-Test (Cover the card above):</strong></p>
          <ul>
            <li>Say aloud <strong>3 key facts with dates</strong> from Pillars 1&ndash;3 and explain why each mattered.</li>
            <li>State your <strong>1-sentence verdict</strong>, then defend the <em>Or argue</em> counter-point.</li>
          </ul>
        </div>
      </div>`;
    })
    .join('\n');

  const bannerSub = ktSummary ? ktSummary.turningPoint : '';
  return `
  <div class="k-banner">
    <p class="k-eyebrow">${xmlEscText(cfg.meta.shortTitle)} &middot; ${lessons.length} Topic Cards</p>
    <h1>${xmlEscText(ktSummary ? ktSummary.name : ktKey)}</h1>
    ${bannerSub ? `<p>${xmlEscText(bannerSub)}</p>` : ''}
  </div>
  ${cardsHtml}`;
}

function buildQuizQuestionsBody(cfg, quizSections) {
  const secsHtml = quizSections
    .map((sec, idx) => {
      const secUid = `${sec.key}-${idx + 1}`;
      const qs = sec.questions
        .map(
          (q) => `
      <div class="quiz-item" id="q-${q.num}">
        <p class="quiz-q"><span class="quiz-num">Q${q.num}.</span> ${xmlEscText(q.q)} <span class="quiz-tag">${xmlEscText(q.ktTag)}</span></p>
        <p class="quiz-jump"><a href="11_quiz_answers.xhtml#a-${q.num}">Check Answer &#8594;</a></p>
      </div>`,
        )
        .join('\n');
      return `
      <div id="quiz-sec-${xmlEscText(secUid)}">
        <h2 class="quiz-sec-head">${xmlEscText(sec.badge)}: ${xmlEscText(sec.title)} (Q${sec.startNum}&ndash;Q${sec.endNum})</h2>
        <p class="k-muted">${xmlEscText(sec.subtitle)}</p>
        ${qs}
      </div>`;
    })
    .join('\n');

  const jumpBar = quizSections
    .map((s, idx) => `<a href="#quiz-sec-${xmlEscText(`${s.key}-${idx + 1}`)}">${xmlEscText(s.badge)} (Q${s.startNum}&ndash;${s.endNum})</a>`)
    .join(' &middot; ');

  return `
  <div class="k-banner">
    <p class="k-eyebrow">Interactive Active Recall</p>
    <h1>120-Question Quick-Fire Quiz</h1>
    <p>Answer aloud or on scrap paper, then tap <em>Check Answer</em> to jump straight to that exact answer and jump back.</p>
  </div>
  <div class="k-box">
    <p><strong>Jump to a section:</strong> ${jumpBar}</p>
  </div>
  ${secsHtml}`;
}

function buildQuizAnswersBody(cfg, quizSections) {
  const secsHtml = quizSections
    .map((sec, idx) => {
      const secUid = `${sec.key}-${idx + 1}`;
      const as = sec.questions
        .map(
          (q) => `
      <div class="quiz-item" id="a-${q.num}">
        <p class="quiz-q"><span class="quiz-num">A${q.num}.</span> ${formatKdpQuizAnswerHtml(q.a, q.keywords, { tag: 'strong', escapeFn: xmlEscText })} <span class="quiz-tag">${xmlEscText(q.ktTag)}</span></p>
        <p class="quiz-jump"><a href="10_quiz_questions.xhtml#q-${q.num}">&#8617; Back to Question ${q.num}</a></p>
      </div>`,
        )
        .join('\n');
      return `
      <div id="ans-sec-${xmlEscText(secUid)}">
        <h2 class="quiz-sec-head">Answers: ${xmlEscText(sec.badge)} &mdash; ${xmlEscText(sec.title)} (A${sec.startNum}&ndash;A${sec.endNum})</h2>
        ${as}
      </div>`;
    })
    .join('\n');

  return `
  <div class="k-banner">
    <p class="k-eyebrow">Interactive Answer Key</p>
    <h1>120-Question Answer Key</h1>
    <p>Tap <em>Back to Question</em> after each check to return straight to your place in the quiz. <strong>Bolded words</strong> mark the core date, name, or causal point needed.</p>
  </div>
  ${secsHtml}`;
}

function buildCreditsBody(cfg, auditReport) {
  const imgItems = auditReport.images
    .map(
      (im) => `
    <div class="credit-item">
      <p><strong>${xmlEscText(im.role)}</strong><br />
      ${xmlEscText(im.artifactTitle)} (${xmlEscText(im.date)}) &mdash; ${xmlEscText(im.creator)}.<br />
      Repository: ${xmlEscText(im.repository)}${im.accessionId ? ` &middot; Accession: ${xmlEscText(im.accessionId)}` : ''}.<br />
      Licence / Status: <strong>${xmlEscText(im.rightsClass)}</strong> (${xmlEscText(im.rightsStatus)}).${
        im.sourceUrl
          ? `<br />Source record: <a href="${xmlEscAttr(im.sourceUrl)}">${xmlEscText(im.accessionId ? `${im.repository} — ${im.accessionId}` : im.sourceUrl)}</a>`
          : ''
      }</p>
    </div>`,
    )
    .join('\n');

  const srcItems = auditReport.primarySources
    .map(
      (ps) => `
    <div class="credit-item">
      <p><strong>${xmlEscText(ps.location)}</strong> &mdash; ${xmlEscText(ps.title)} (${xmlEscText(ps.date)})<br />
      Creator / Authority: ${xmlEscText(ps.creator)} &middot; Source: ${xmlEscText(ps.repository)}.<br />
      Status: <strong>${xmlEscText(ps.rightsClass)}</strong> &mdash; ${xmlEscText(ps.legalBasis)}</p>
    </div>`,
    )
    .join('\n');

  const oglBlock = cfg.usesOgl
    ? `<div class="k-box"><p><strong>Open Government Licence v3.0 Notice:</strong> Contains public sector information licensed under the Open Government Licence v3.0 (<a href="https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/">nationalarchives.gov.uk/doc/open-government-licence/version/3/</a>).</p></div>`
    : '';

  const ccByNotice = auditReport.images.some((i) => i.rightsClass === 'CC BY' || /cc\s*by/i.test(i.rightsStatus || ''))
    ? `<div class="k-box"><p><strong>CC BY 4.0 Attribution Notice:</strong> Where Wellcome Collection / Wikimedia Commons restored scans are cited under Creative Commons Attribution 4.0 International (CC BY 4.0 — e.g., William Simpson&rsquo;s 1856 Scutari Hospital lithograph, restored by Adam Cuerden, Wellcome M0007724), full creator and source attribution is given above. Licence terms: <a href="https://creativecommons.org/licenses/by/4.0/">creativecommons.org/licenses/by/4.0/</a>.</p></div>`
    : '';

  return `
  <div class="k-banner">
    <p class="k-eyebrow">Provenance &amp; Commercial Rights Register</p>
    <h1>Picture &amp; Source Credits</h1>
    <p>100% genuine museum &amp; archive plates &middot; Zero AI-generated artwork.</p>
  </div>

  <p>Every image and primary-source extract in this Kindle Digital Guide has been audited against the HistoryStep Master Source Provenance, Copyright &amp; Rights Register (<strong>historystep.co.uk/master_rights_register.html</strong>). Only Public Domain, CC0, US Federal Government Public Domain, OGL v3.0, CC BY (non-SA, non-NC with attribution), and original HistoryStep IP materials are included.</p>

  <h2>Cover &amp; Archival Images</h2>
  ${imgItems}
  ${ccByNotice}

  <h2>Primary Source Extracts &amp; Interpretations</h2>
  ${srcItems}
  ${oglBlock}

  <p class="k-muted">All explanatory notes, topic cards, model answers, practice paper questions, quiz questions, and Paper 3 historian interpretation extracts are original copyright works of HistoryStep (&copy; 2026 HistoryStep).</p>`;
}

function buildCompanionBody(cfg, lessonCount) {
  const hubUrl = `https://historystep.co.uk/${cfg.meta.slug}/?recap=1`;
  const mockUrl = cfg.meta.mockReviewUrl || hubUrl;
  const seriesItems = (cfg.meta.seriesOthers || [])
    .map((s) => `<li><strong>${xmlEscText(s.title)}</strong> &mdash; ${xmlEscText(s.meta)}</li>`)
    .join('\n');

  return `
  <div class="k-banner">
    <p class="k-eyebrow">Included Free &middot; Zero Logins &middot; Zero Ads</p>
    <h1>Your Free Digital Companion</h1>
    <p>Tap any link below on your phone, tablet, or computer.</p>
  </div>

  <div class="k-box k-box-gold">
    <ul>
      <li><a href="${xmlEscAttr(hubUrl)}"><strong>${lessonCount} British Studio 1-Min Audio Recaps &amp; Hide &amp; Blurt App</strong></a><br />historystep.co.uk/${xmlEscText(cfg.meta.slug)}/?recap=1</li>
      <li><a href="${xmlEscAttr(mockUrl)}"><strong>Free Online Mock Review &amp; Feedback Tool</strong></a><br />Self-mark your Unseen Practice Paper with instant targeted advice (zero logins, browser-private).</li>
      <li><a href="https://historystep.co.uk"><strong>Full HistoryStep Revision Hub</strong></a><br />Explore interactive timelines, flashcards, lessons &amp; printable mock papers.</li>
    </ul>
  </div>

  <h2>Also in the HistoryStep GCSE Revision Series</h2>
  <ul>
    ${seriesItems}
  </ul>

  <div class="review-box">
    <p><strong>${xmlEscText(HONEST_REVIEW_NOTE)}</strong></p>
  </div>

  <p class="k-muted"><strong>Spotted a typo or want another exam-board edition?</strong> Email <a href="mailto:contact@historystep.co.uk">contact@historystep.co.uk</a>. Parents, tutors &amp; teachers can view free sample spreads at <a href="https://historystep.co.uk/schools">historystep.co.uk/schools</a>.</p>`;
}

// =========================================================================
// STRICT BUILT-IN EPUB3 INTEGRITY VALIDATOR
// =========================================================================
function validateEpubPackage({ entries, epubBuf, cfg, expectedLessons, expectedQuizCount }) {
  const errors = [];

  // 1. File size gate
  if (epubBuf.length >= MAX_EPUB_BYTES) {
    errors.push(`EPUB exceeds 5 MB cap: ${(epubBuf.length / 1024 / 1024).toFixed(2)} MB`);
  }

  // 2. mimetype first entry, stored uncompressed, exact content
  if (entries[0]?.name !== 'mimetype') {
    errors.push(`First ZIP entry must be "mimetype", got "${entries[0]?.name}"`);
  }
  if (!entries[0]?.store) {
    errors.push('"mimetype" entry must be uncompressed (STORED, method 0)');
  }
  if (entries[0]?.data?.toString('utf8') !== 'application/epub+zip') {
    errors.push(`"mimetype" content mismatch: "${entries[0]?.data?.toString('utf8')}"`);
  }

  // Check local header method bytes in actual built ZIP buffer
  const methodInZip = epubBuf.readUInt16LE(8);
  const nameLenInZip = epubBuf.readUInt16LE(26);
  const extraLenInZip = epubBuf.readUInt16LE(28);
  if (methodInZip !== 0 || nameLenInZip !== 8 || extraLenInZip !== 0) {
    errors.push(`ZIP mimetype header invalid (method=${methodInZip}, nameLen=${nameLenInZip}, extraLen=${extraLenInZip})`);
  }

  // 3. XML well-formedness for every .xhtml / .xml / .opf / .ncx + link/anchor/src map
  const entryMap = new Map(entries.map((e) => [e.name, e.data]));
  const idsByFile = new Map();
  const internalLinks = [];
  const audioLinks = new Set();
  const quizJumpToA = new Set();
  const quizJumpToQ = new Set();

  for (const e of entries) {
    if (!/\.(xhtml|xml|opf|ncx)$/i.test(e.name)) continue;
    const text = e.data.toString('utf8');
    const mime = e.name.endsWith('.xhtml') ? 'application/xhtml+xml' : 'text/xml';
    const dom = new JSDOM('');
    const parser = new dom.window.DOMParser();
    const doc = parser.parseFromString(text, mime);
    const parseErr = doc.querySelector('parsererror');
    if (parseErr) {
      errors.push(`XML parse error in ${e.name}: ${parseErr.textContent.slice(0, 240)}`);
      continue;
    }

    if (e.name.endsWith('.xhtml')) {
      // Check forbidden strings
      const banned = [
        { re: new RegExp(['meon', 'cross'].join(''), 'i'), label: 'school identifier' },
        { re: /The History Department/i, label: 'generic school label' },
        { re: /exw-line|blurt-line/i, label: 'blank blurt writing line class' },
        { re: /five stars|5 stars/i, label: 'review star solicitation' },
        { re: /<svg\b/i, label: 'inline SVG (QR code?)' },
        { re: /not\s+endorsed\s+by.*pearson/i, mustNotMatch: false },
      ];
      for (const b of banned) {
        if (b.label && b.re.test(text)) {
          errors.push(`Forbidden content (${b.label}) found in ${e.name}`);
        }
      }

      const ids = new Set();
      doc.querySelectorAll('[id]').forEach((el) => {
        const id = el.getAttribute('id');
        if (ids.has(id)) errors.push(`Duplicate id="${id}" in ${e.name}`);
        ids.add(id);
      });
      idsByFile.set(e.name, ids);

      doc.querySelectorAll('img[src]').forEach((img) => {
        const src = img.getAttribute('src');
        const resolved = path.posix.normalize(path.posix.join(path.posix.dirname(e.name), src));
        if (!entryMap.has(resolved)) {
          errors.push(`Broken img src="${src}" -> ${resolved} in ${e.name}`);
        }
      });

      doc.querySelectorAll('a[href]').forEach((a) => {
        const href = a.getAttribute('href') || '';
        if (/^https?:\/\//i.test(href)) {
          if (href.includes(`historystep.co.uk/${cfg.meta.slug}/?recap=`) && !href.endsWith('?recap=1')) {
            audioLinks.add(href);
          }
          return;
        }
        if (/^mailto:/i.test(href)) return;
        const [relFile, frag] = href.split('#');
        const targetFile = relFile ? path.posix.normalize(path.posix.join(path.posix.dirname(e.name), relFile)) : e.name;
        if (!entryMap.has(targetFile)) {
          errors.push(`Broken internal href="${href}" -> ${targetFile} in ${e.name}`);
        } else {
          internalLinks.push({ from: e.name, targetFile, frag });
        }
        if (/11_quiz_answers\.xhtml#a-(\d+)/.test(href)) quizJumpToA.add(Number(RegExp.$1));
        if (/10_quiz_questions\.xhtml#q-(\d+)/.test(href)) quizJumpToQ.add(Number(RegExp.$1));
      });
    }
  }

  // 4. Fragment anchor resolution
  for (const l of internalLinks) {
    if (!l.frag) continue;
    const ids = idsByFile.get(l.targetFile);
    if (!ids || !ids.has(l.frag)) {
      errors.push(`Broken anchor #${l.frag} in ${l.targetFile} (linked from ${l.from})`);
    }
  }

  // 5. Quiz link completeness (1..120 bidirectional!)
  if (quizJumpToA.size !== expectedQuizCount) {
    errors.push(`Expected ${expectedQuizCount} Question->Answer jump links, found ${quizJumpToA.size}`);
  }
  if (quizJumpToQ.size !== expectedQuizCount) {
    errors.push(`Expected ${expectedQuizCount} Answer->Question return links, found ${quizJumpToQ.size}`);
  }

  // 6. Per-lesson audio recap links count
  const uniqueLessonIds = new Set(expectedLessons.map((l) => l.lessonId || l.id));
  if (audioLinks.size < uniqueLessonIds.size) {
    errors.push(`Expected >= ${uniqueLessonIds.size} unique lesson audio links, found ${audioLinks.size}`);
  }

  if (errors.length) {
    throw new Error(`EPUB3 INTEGRITY GATE FAILED:\n- ${errors.join('\n- ')}`);
  }

  return {
    bytes: epubBuf.length,
    mb: Number((epubBuf.length / 1024 / 1024).toFixed(2)),
    entryCount: entries.length,
    xhtmlCount: idsByFile.size,
    internalLinkCount: internalLinks.length,
    quizQtoALinks: quizJumpToA.size,
    quizAtoQLinks: quizJumpToQ.size,
    lessonAudioLinks: audioLinks.size,
  };
}

// =========================================================================
// LISTING SHEET GENERATOR
// =========================================================================
function buildEbookListingSheetMd({ cfg, stats, auditReport, epubFile, coverFile, lessonCount }) {
  const estDeliveryUk = (stats.mb * 0.1).toFixed(2);
  const estRoyaltyUk = (3.99 * 0.7 - stats.mb * 0.1).toFixed(2);
  const keywords = cfg.kdpKeywords.map((k, i) => `${i + 1}. \`${k}\``).join('\n');

  const descHtml = `<p><b>Revise ${htmlEsc(cfg.meta.shortTitle)} anywhere — on your phone, tablet, or Kindle — with zero blank lines and 100% instant tap-to-answer recall.</b></p>
<p><i>Please note: this is a <b>reflowable Kindle Digital Guide</b> (NOT a write-in blurt workbook). If you prefer spacious 8.5&nbsp;mm lined paper pages to write on, pick up our matching A4 Paperback edition on Amazon.</i></p>
<p><b>Inside this Digital Guide (${htmlEsc(cfg.boardBadgeLong)} — updated for 2026+ exams):</b></p>
<ul>
  <li><b>All ${lessonCount} 1-Min Knowledge &amp; Verdict Cards</b> — 3 pillars, ${lessonCount * 9} explained specifics with bolded dates and names, causal links, Verdict, <i>Or argue</i> counter-point, and Going Deeper stretch clues.</li>
  <li><b>Direct Clickable Audio Links</b> — tap straight from any topic card to its free British Studio 1-Min Audio Recap at historystep.co.uk (zero logins, zero ads).</li>
  <li><b>Who&rsquo;s Who Dossier + 15 Must-Know Anchor Dates</b> &amp; Big Picture Topic Roadmap.</li>
  <li><b>Interactive 120-Question Quick-Fire Quiz</b> — hyperlinked tap-to-answer jump links (Question &rarr; Answer &rarr; Back to Question) across every Key Topic plus a Mixed Challenge.</li>
  <li><b>2026+ Exam Technique &amp; Grade 9 Worked Models</b> — paper timings, Top 8 Examiner Cap-Busters, Command-Word Glossary, full annotated models, and ${cfg.practicePaperSummaryBullet || 'a complete <b>Unseen Practice Paper (52 marks)</b> with full Grade 9 answers and Self-Mark Checklist.'}</li>
  <li><b>100% genuine museum &amp; archive plates — zero AI-generated artwork.</b> Full Picture &amp; Source Credits included.</li>
</ul>
<p>Independent study guide by <b>HistoryStep</b> — not affiliated with or endorsed by Pearson Edexcel.</p>`;

  return `# Amazon KDP Kindle eBook Listing Sheet — ${cfg.meta.shortTitle}

> **Generated:** ${new Date().toISOString().slice(0, 10)} · **Package:** \`${epubFile}\` (${stats.mb} MB) & \`${coverFile}\` (1600 × 2560 px RGB JPEG)

---

## 1. Kindle eBook Details (Tab 1)

| Field | Exact Value |
| :--- | :--- |
| **Language** | English |
| **Book Title** | \`${cfg.ebookTitle}\` |
| **Subtitle** | \`${cfg.ebookSubtitle}\` |
| **Series** | \`${SERIES_NAME}\` |
| **Edition Number** | \`1\` |
| **Publishing Rights** | I own the copyright and I hold necessary publishing rights. |
| **Primary Marketplace** | **Amazon.co.uk** |
| **Reading Age** | Min: \`14\` · Max: \`17\` |
| **Linking** | Created via **+ Create Kindle eBook** on the matching Paperback row so both formats link automatically. |

### 7 Backend Keywords
${keywords}

### Ready-to-Paste Book Description (HTML)
\`\`\`html
${descHtml}
\`\`\`

---

## 2. Kindle eBook Content (Tab 2)

| Setting | Exact Selection |
| :--- | :--- |
| **DRM** | **No** (Do not enable DRM) |
| **Manuscript** | \`${epubFile}\` (**${stats.mb} MB**, EPUB 3.0 reflowable, **0 errors** verified) |
| **Cover** | \`${coverFile}\` (**1600 × 2560 px** RGB JPEG, 1:1.6 ratio) |
| **AI-Generated Content** | **Yes** — Texts: *Some sections, with extensive editing* (\`Gemini\`); Images: **None** (100% genuine museum archives & Hub vector diagrams); Translations: **None** |
| **Internal Links Checked** | **${stats.quizQtoALinks}** Question→Answer + **${stats.quizAtoQLinks}** Answer→Question + **${stats.lessonAudioLinks}** unique lesson audio links |

---

## 3. Kindle eBook Pricing (Tab 3)

| Setting | Value |
| :--- | :--- |
| **KDP Select / Kindle Unlimited** | **NO (Wide / Non-Select)** — preserves full 70% royalty with zero \`historystep.co.uk\` exclusivity risk |
| **Territories** | All territories (worldwide rights) |
| **Primary Marketplace List Price** | **£3.99 GBP** (Amazon.co.uk, auto-convert all other marketplaces) |
| **Royalty Option** | **70%** |
| **Est. UK Delivery Fee (£0.10/MB)** | **~£${estDeliveryUk}** |
| **Est. Net Royalty Per Sale (UK)** | **~£${estRoyaltyUk}** |

---

## 4. Commercial Copyright Audit Summary

- **Status:** **${auditReport.status}**
- **Images Audited:** ${auditReport.images.map((i) => `${i.role} (${i.rightsClass})`).join('; ')}
- **Primary Sources Audited:** ${auditReport.primarySources.length} verified entries (zero CC BY-NC, CC BY-SA, CDPA s.32, or in-copyright modern historian quotes)
`;
}

// =========================================================================
// VISUAL PREVIEW RENDERER (FOR EYES-FIRST INSPECTION VIA read_file)
// =========================================================================
async function renderChapterPreviews({ xhtmlFiles, cssText, imagesByZip, previewDir }) {
  fs.mkdirSync(previewDir, { recursive: true });
  const browser = await puppeteer.launch({
    executablePath: fs.existsSync(CHROME_PATH) ? CHROME_PATH : undefined,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 760, height: 1140, deviceScaleFactor: 1 });
    for (const file of xhtmlFiles) {
      let html = file.content.replace(/^<\?xml[^>]*\?>\s*/, '');
      html = html.replace(/<link[^>]*styles\/kindle\.css[^>]*\/>/, `<style>${cssText}</style>`);
      for (const [zp, buf] of imagesByZip.entries()) {
        const rel = zp.replace(/^OEBPS\//, '');
        html = html.split(rel).join(`data:image/jpeg;base64,${buf.toString('base64')}`);
      }
      await page.setContent(html, { waitUntil: 'load' });
      const base = path.basename(file.name, '.xhtml');
      const outPng = path.join(previewDir, `${base}.png`);
      await page.screenshot({ path: outPng, fullPage: false });
    }
  } finally {
    await browser.close();
  }
}

// =========================================================================
// MAIN COMPILER
// =========================================================================
async function compileEbook(args) {
  const cfg = getUnitConfig(args.unit);
  const outDir = args.outDir || path.join(DEFAULT_OUT_BASE, cfg.unitId, 'ebook');
  const previewDir = args.previewDir || path.join(ROOT, 'temp_backups', 'kdp_ebook_previews', cfg.unitId);
  fs.mkdirSync(outDir, { recursive: true });
  fs.mkdirSync(previewDir, { recursive: true });

  console.log(`\n[EBOOK] Compiling Kindle EPUB3 for ${cfg.unitId}...`);

  // 1. Load source JSONs
  const recapData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'rapid_recap', `${cfg.unitId}.json`), 'utf8'));
  const backsData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'rapid_recap', `card_backs_${cfg.unitId}.json`), 'utf8'));
  const rightsDb = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', 'master_rights_database.json'), 'utf8'));

  const backMap = new Map();
  if (Array.isArray(backsData.lessons)) {
    for (const l of backsData.lessons) {
      backMap.set(l.id, l.columns || l.backCols || l.cols || []);
      if (l.lessonId) backMap.set(l.lessonId, l.columns || l.backCols || l.cols || []);
    }
  } else if (backsData.lessons && typeof backsData.lessons === 'object') {
    for (const [lid, cols] of Object.entries(backsData.lessons)) {
      backMap.set(lid, Array.isArray(cols) ? cols : cols.columns || cols.backCols || cols.cols || []);
    }
  }
  const missingBacks = (recapData.lessons || []).filter((l) => {
    const cols = backMap.get(l.id) || backMap.get(l.lessonId);
    return !cols || cols.length < 3 || cols.some((c) => !Array.isArray(c) || c.length < 1);
  });
  if (missingBacks.length) {
    throw new Error(`Missing card backs for: ${missingBacks.map((l) => l.id).join(', ')}`);
  }
  const quizSections = cfg.buildQuiz();
  const totalQuizCount = quizSections.reduce((sum, s) => sum + s.questions.length, 0);
  if (totalQuizCount !== 120) {
    throw new Error(`Expected exactly 120 quiz questions, got ${totalQuizCount}`);
  }

  // 2. HARD-FAIL Commercial Copyright Audit
  const auditReport = auditCommercialRights(cfg, rightsDb, quizSections);
  console.log(`[EBOOK] ✅ Commercial Copyright Audit PASSED (${auditReport.images.length} images, ${auditReport.primarySources.length} primary source entries, 0 blocked licences)`);

  // 3. Render 1600×2560 RGB JPEG Cover
  const coverFile = `${cfg.ebookFileBase}-Cover-1600x2560.jpg`;
  const coverOutPath = path.join(outDir, coverFile);
  const coverSourceAbs = resolveAssetAbs(cfg.meta.coverImage);
  const coverBuf = await renderKindleCoverJpeg({ cfg, coverSourceAbs, outPath: coverOutPath });
  const coverMeta = await sharp(coverBuf).metadata();
  if (coverMeta.width !== 1600 || coverMeta.height !== 2560 || coverMeta.channels !== 3) {
    throw new Error(`Cover JPEG spec mismatch: ${coverMeta.width}x${coverMeta.height}, channels=${coverMeta.channels}`);
  }
  fs.copyFileSync(coverOutPath, path.join(previewDir, coverFile));
  console.log(`[EBOOK] Cover JPEG: ${coverOutPath} (${coverMeta.width}×${coverMeta.height}, RGB, ${(coverBuf.length / 1024).toFixed(0)} KB)`);

  // 4. Prepare compressed interior JPEGs
  const imagesByZip = new Map();
  imagesByZip.set('OEBPS/images/cover.jpg', coverBuf);
  for (const imgCfg of cfg.images) {
    if (imgCfg.id === 'cover') continue;
    const buf = await prepareInteriorJpeg(imgCfg);
    imagesByZip.set(imgCfg.zipPath, buf);
    console.log(`[EBOOK] Interior image ${path.basename(imgCfg.zipPath)}: ${(buf.length / 1024).toFixed(0)} KB`);
  }

  // 5. Build XHTML5 chapters
  const lessons = recapData.lessons || [];
  const totalFacts = lessons.length * 9;
  const dummyPm = cfg.buildPageMap
    ? cfg.buildPageMap(lessons.length)
    : {
        lessonCount: lessons.length,
        spreadStart: 6,
        spreadEnd: 5 + lessons.length * 2,
        practiceSecA: 1,
        practiceSecB: 2,
        examWriteStart: 3,
        examWriteEnd: 10,
        practiceModelsStart: 11,
        selfMark: 16,
        quizAnsStart: 17,
      };
  const secs = cfg.buildSections({ meta: cfg.meta, pm: dummyPm });

  // Group lessons by KT (preserving order)
  const ktOrder = [];
  const ktGroups = new Map();
  for (const l of lessons) {
    const key = String(l.kt || 'KT 1').split('.')[0].trim();
    if (!ktGroups.has(key)) {
      ktOrder.push(key);
      ktGroups.set(key, []);
    }
    ktGroups.get(key).push(l);
  }

  const chapters = []; // { id, file, title, tocGroup?, content }
  const pushChap = (id, file, title, bodyHtml, opts = {}) => {
    chapters.push({
      id,
      file,
      title,
      tocGroup: opts.tocGroup || null,
      epubType: opts.epubType || '',
      content: wrapXhtml({
        title,
        bodyHtml,
        epubType: opts.epubType || '',
        bodyClass: opts.bodyClass || '',
      }),
    });
  };

  pushChap(
    'cover',
    'cover.xhtml',
    'Cover',
    `<div class="cover-wrap"><img class="cover-img" src="images/cover.jpg" alt="${xmlEscAttr(cfg.ebookTitle)}" /></div>`,
    { epubType: 'cover', bodyClass: 'cover-page' },
  );
  pushChap('title_copyright', '01_title_copyright.xhtml', 'Title, How to Use & Copyright', buildTitleAndCopyrightBody(cfg, lessons.length, totalFacts), {
    epubType: 'frontmatter',
  });
  pushChap('roadmap', '02_roadmap.xhtml', 'Big Picture Roadmap', convertPaperPageHtmlToKindleFragment(secs.roadmapHtml));
  pushChap('big_picture', '03_big_picture.xhtml', 'Connecting All Key Topics', convertPaperPageHtmlToKindleFragment(secs.bigPictureHtml));
  pushChap('whos_who', '04_whos_who.xhtml', 'Who’s Who & 15 Anchor Dates', buildWhosWhoBody(cfg));

  ktOrder.forEach((ktKey, idx) => {
    const ktSummary = (cfg.meta.ktSummaries || []).find((s) => s.id.replace(/\s+/g, '') === ktKey.replace(/\s+/g, ''));
    const file = `05_kt${idx + 1}.xhtml`;
    const title = ktSummary ? `${ktSummary.id}: ${ktSummary.name}` : ktKey;
    pushChap(`kt${idx + 1}`, file, title, buildKtChapterBody(cfg, ktKey, ktSummary, ktGroups.get(ktKey), backMap), {
      tocGroup: '1-Min Knowledge & Verdict Cards',
    });
  });

  if (Array.isArray(secs.extraReferenceChapters)) {
    for (const ch of secs.extraReferenceChapters) {
      pushChap(ch.id, ch.file, ch.title, ch.bodyHtml);
    }
  }

  pushChap(
    'exam_technique',
    '06_exam_technique.xhtml',
    'Exam Technique, Cap-Busters & Glossary',
    `<h1>${xmlEscText(cfg.meta.paperShort || 'Paper 1')} Exam Technique &amp; Top 8 Cap-Busters</h1>` +
      convertPaperPageHtmlToKindleFragment(secs.examTechHtml) +
      `<div class="k-section-break">${convertPaperPageHtmlToKindleFragment(secs.capsGlossHtml)}</div>`,
  );

  pushChap(
    'worked_models',
    '07_worked_models.xhtml',
    'Grade 9 Worked Model Answers',
    `<div class="k-banner"><p class="k-eyebrow">Annotated Exemplars</p><h1>Grade 9 Worked Model Answers</h1><p>Full-mark realistic answers with examiner cap warnings.</p></div>` +
      secs.workedModelsHtml.map((h) => `<div class="k-section-break">${convertPaperPageHtmlToKindleFragment(h)}</div>`).join('\n'),
  );

  if (Array.isArray(secs.practicePaper2Html) && secs.practicePaper2Html.length) {
    pushChap(
      'practice_paper',
      '08a_practice_paper_1.xhtml',
      `${cfg.mockLabel} (${cfg.paperDuration})`,
      `<div class="k-banner"><p class="k-eyebrow">${xmlEscText(cfg.paperDuration)} &middot; ${xmlEscText(cfg.paperMarks)}</p><h1>${xmlEscText(cfg.mockLabel)}</h1><p>Write your timed answers on lined paper or in a notebook, then mark them using the next chapter.</p></div>` +
        secs.practicePaperHtml.map((h) => `<div class="k-section-break">${convertPaperPageHtmlToKindleFragment(h)}</div>`).join('\n'),
    );
    pushChap(
      'practice_models',
      '09a_practice_models_1.xhtml',
      `${cfg.mockLabel} — Grade 9 Models & Self-Mark`,
      `<div class="k-banner"><p class="k-eyebrow">Full Worked Answers &amp; Checklist</p><h1>${xmlEscText(cfg.mockLabel)} Models &amp; Self-Mark</h1><p>Check every question against Grade 9 answers, then tick your targets below.</p></div>` +
        secs.practiceModelsHtml.map((h) => `<div class="k-section-break">${convertPaperPageHtmlToKindleFragment(h)}</div>`).join('\n') +
        `<div class="k-section-break">${convertPaperPageHtmlToKindleFragment(secs.selfMarkHtml)}</div>`,
    );
    const label2 = cfg.mockLabel2 || `${cfg.mockLabel} (Set 2)`;
    pushChap(
      'practice_paper_2',
      '08b_practice_paper_2.xhtml',
      `${label2} (${cfg.paperDuration})`,
      `<div class="k-banner"><p class="k-eyebrow">${xmlEscText(cfg.paperDuration)} &middot; ${xmlEscText(cfg.paperMarks)}</p><h1>${xmlEscText(label2)}</h1><p>Write your timed answers on lined paper or in a notebook, then mark them using the next chapter.</p></div>` +
        secs.practicePaper2Html.map((h) => `<div class="k-section-break">${convertPaperPageHtmlToKindleFragment(h)}</div>`).join('\n'),
    );
    pushChap(
      'practice_models_2',
      '09b_practice_models_2.xhtml',
      `${label2} — Grade 9 Models & Self-Mark`,
      `<div class="k-banner"><p class="k-eyebrow">Full Worked Answers &amp; Checklist</p><h1>${xmlEscText(label2)} Models &amp; Self-Mark</h1><p>Check every question against Grade 9 answers, then tick your targets below.</p></div>` +
        secs.practiceModels2Html.map((h) => `<div class="k-section-break">${convertPaperPageHtmlToKindleFragment(h)}</div>`).join('\n') +
        `<div class="k-section-break">${convertPaperPageHtmlToKindleFragment(secs.selfMark2Html)}</div>`,
    );
  } else {
    pushChap(
      'practice_paper',
      '08_practice_paper.xhtml',
      `${cfg.mockLabel} (${cfg.paperDuration})`,
      `<div class="k-banner"><p class="k-eyebrow">${xmlEscText(cfg.paperDuration)} &middot; ${xmlEscText(cfg.paperMarks)}</p><h1>${xmlEscText(cfg.mockLabel)}</h1><p>Write your timed answers on lined paper or in a notebook, then mark them using the next chapter.</p></div>` +
        secs.practicePaperHtml.map((h) => `<div class="k-section-break">${convertPaperPageHtmlToKindleFragment(h)}</div>`).join('\n'),
    );

    pushChap(
      'practice_models',
      '09_practice_models.xhtml',
      'Practice Paper Grade 9 Models & Self-Mark',
      `<div class="k-banner"><p class="k-eyebrow">Full Worked Answers &amp; Checklist</p><h1>Practice Paper Models &amp; Self-Mark Guide</h1><p>Check every question against Grade 9 answers, then tick your targets below.</p></div>` +
        secs.practiceModelsHtml.map((h) => `<div class="k-section-break">${convertPaperPageHtmlToKindleFragment(h)}</div>`).join('\n') +
        `<div class="k-section-break">${convertPaperPageHtmlToKindleFragment(secs.selfMarkHtml)}</div>`,
    );
  }

  pushChap('quiz_questions', '10_quiz_questions.xhtml', '120-Question Quick-Fire Quiz', buildQuizQuestionsBody(cfg, quizSections));
  pushChap('quiz_answers', '11_quiz_answers.xhtml', '120-Question Answer Key', buildQuizAnswersBody(cfg, quizSections));
  pushChap('credits', '12_credits.xhtml', 'Picture & Source Credits', buildCreditsBody(cfg, auditReport));
  pushChap('companion', '13_companion.xhtml', 'Free Digital Companion & Series', buildCompanionBody(cfg, lessons.length), {
    epubType: 'backmatter',
  });

  // 6. Build nav.xhtml (EPUB3 TOC + Landmarks) & toc.ncx (EPUB2 fallback)
  const tocItems = chapters.filter((c) => c.id !== 'cover');
  const navLis = [];
  let inKtGroup = false;
  for (const c of tocItems) {
    if (c.tocGroup && !inKtGroup) {
      inKtGroup = true;
      navLis.push(`<li><span>${xmlEscText(c.tocGroup)}</span><ol>`);
    } else if (!c.tocGroup && inKtGroup) {
      inKtGroup = false;
      navLis.push(`</ol></li>`);
    }
    navLis.push(`<li><a href="${xmlEscAttr(c.file)}">${xmlEscText(c.title)}</a></li>`);
  }
  if (inKtGroup) navLis.push(`</ol></li>`);

  const navXhtml = wrapXhtml({
    title: 'Contents',
    epubType: 'frontmatter',
    bodyHtml: `
  <nav epub:type="toc" id="toc">
    <h1>Contents</h1>
    <ol>
      ${navLis.join('\n      ')}
    </ol>
  </nav>
  <nav epub:type="landmarks" id="landmarks">
    <h2>Guide</h2>
    <ol>
      <li><a epub:type="cover" href="cover.xhtml">Cover</a></li>
      <li><a epub:type="toc" href="nav.xhtml">Table of Contents</a></li>
      <li><a epub:type="bodymatter" href="02_roadmap.xhtml">Start Reading</a></li>
    </ol>
  </nav>`,
  });

  const bookUuid = `urn:uuid:${crypto.createHash('sha256').update(`historystep-kindle-${cfg.unitId}-v1`).digest('hex').slice(0, 8)}-${crypto
    .createHash('sha256')
    .update(cfg.unitId)
    .digest('hex')
    .slice(0, 4)}-4000-8000-000000000001`;
  const modifiedIso = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');

  const ncxPoints = tocItems
    .map(
      (c, i) => `
    <navPoint id="np-${i + 1}" playOrder="${i + 1}">
      <navLabel><text>${xmlEscText(c.title)}</text></navLabel>
      <content src="${xmlEscAttr(c.file)}"/>
    </navPoint>`,
    )
    .join('');
  const tocNcx = `<?xml version="1.0" encoding="UTF-8"?>
<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1">
  <head>
    <meta name="dtb:uid" content="${xmlEscAttr(bookUuid)}"/>
    <meta name="dtb:depth" content="1"/>
    <meta name="dtb:totalPageCount" content="0"/>
    <meta name="dtb:maxPageNumber" content="0"/>
  </head>
  <docTitle><text>${xmlEscText(cfg.ebookTitle)}</text></docTitle>
  <navMap>${ncxPoints}
  </navMap>
</ncx>
`;

  // 7. Build content.opf
  const manifestItems = [
    `<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>`,
    `<item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/>`,
    `<item id="css" href="styles/kindle.css" media-type="text/css"/>`,
  ];
  for (const [zp] of imagesByZip.entries()) {
    const rel = zp.replace(/^OEBPS\//, '');
    const id = `img-${path.basename(rel, '.jpg').replace(/[^a-z0-9_-]/gi, '')}`;
    const prop = rel === 'images/cover.jpg' ? ' properties="cover-image"' : '';
    manifestItems.push(`<item id="${id}" href="${xmlEscAttr(rel)}" media-type="image/jpeg"${prop}/>`);
  }
  for (const c of chapters) {
    manifestItems.push(`<item id="ch-${c.id}" href="${xmlEscAttr(c.file)}" media-type="application/xhtml+xml"/>`);
  }
  const spineItems = chapters.map((c) => {
    if (c.id === 'title_copyright') {
      return `<itemref idref="ch-${c.id}"/><itemref idref="nav"/>`;
    }
    return `<itemref idref="ch-${c.id}"/>`;
  });

  const contentOpf = `<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" unique-identifier="bookid" version="3.0" xml:lang="en-GB">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:identifier id="bookid">${xmlEscText(bookUuid)}</dc:identifier>
    <dc:title>${xmlEscText(cfg.ebookTitle)}</dc:title>
    <dc:language>en-GB</dc:language>
    <dc:creator>HistoryStep</dc:creator>
    <dc:publisher>HistoryStep</dc:publisher>
    <dc:subject>GCSE History; Edexcel 1HI0; Revision Guide; ${xmlEscText(cfg.meta.shortTitle)}</dc:subject>
    <dc:rights>Copyright 2026 HistoryStep. Independent study guide — not affiliated with or endorsed by Pearson Edexcel.</dc:rights>
    <meta property="dcterms:modified">${modifiedIso}</meta>
    <meta property="rendition:layout">reflowable</meta>
    <meta name="cover" content="img-cover"/>
  </metadata>
  <manifest>
    ${manifestItems.join('\n    ')}
  </manifest>
  <spine toc="ncx">
    ${spineItems.join('\n    ')}
  </spine>
</package>
`;

  const containerXml = `<?xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>
`;

  const cssText = buildKindleCss(cfg.meta);

  // 8. Pack ZIP deterministically (mimetype FIRST, uncompressed!)
  const zipEntries = [
    { name: 'mimetype', data: Buffer.from('application/epub+zip', 'utf8'), store: true },
    { name: 'META-INF/container.xml', data: Buffer.from(containerXml, 'utf8') },
    { name: 'OEBPS/content.opf', data: Buffer.from(contentOpf, 'utf8') },
    { name: 'OEBPS/toc.ncx', data: Buffer.from(tocNcx, 'utf8') },
    { name: 'OEBPS/nav.xhtml', data: Buffer.from(navXhtml, 'utf8') },
    { name: 'OEBPS/styles/kindle.css', data: Buffer.from(cssText, 'utf8') },
  ];
  for (const [zp, buf] of imagesByZip.entries()) {
    zipEntries.push({ name: zp, data: buf, store: false });
  }
  for (const c of chapters) {
    zipEntries.push({ name: `OEBPS/${c.file}`, data: Buffer.from(c.content, 'utf8') });
  }

  const epubBuf = buildZipBuffer(zipEntries);

  // 9. HARD-FAIL EPUB3 Integrity Gate
  const stats = validateEpubPackage({
    entries: zipEntries,
    epubBuf,
    cfg,
    expectedLessons: lessons,
    expectedQuizCount: 120,
  });

  // 10. Save outputs
  const epubFile = `${cfg.ebookFileBase}-Digital-Guide.epub`;
  const epubOutPath = path.join(outDir, epubFile);
  fs.writeFileSync(epubOutPath, epubBuf);

  const auditPath = path.join(outDir, 'COPYRIGHT_AUDIT_REPORT.json');
  fs.writeFileSync(auditPath, JSON.stringify(auditReport, null, 2) + '\n', 'utf8');

  const listingMd = buildEbookListingSheetMd({
    cfg,
    stats,
    auditReport,
    epubFile,
    coverFile,
    lessonCount: lessons.length,
  });
  const listingPath = path.join(outDir, 'KDP_EBOOK_LISTING_SHEET.md');
  fs.writeFileSync(listingPath, listingMd, 'utf8');

  // 11. Render sample chapter PNG previews for Eyes-First inspection
  const sampleChapters = [
    chapters.find((c) => c.id === 'title_copyright'),
    chapters.find((c) => c.id === 'kt1'),
    chapters.find((c) => c.id === 'worked_models'),
    chapters.find((c) => c.id === 'quiz_questions'),
    chapters.find((c) => c.id === 'quiz_answers'),
    chapters.find((c) => c.id === 'credits'),
    chapters.find((c) => c.id === 'companion'),
  ]
    .filter(Boolean)
    .map((c) => ({ name: c.file, content: c.content }));
  await renderChapterPreviews({ xhtmlFiles: sampleChapters, cssText, imagesByZip, previewDir });

  console.log(`[EBOOK] ✅ EPUB3 WRITTEN: ${epubOutPath}`);
  console.log(`[EBOOK]    Size: ${stats.mb} MB (< 5 MB) | XHTML: ${stats.xhtmlCount} | Internal links: ${stats.internalLinkCount} | Quiz Q↔A: ${stats.quizQtoALinks}/${stats.quizAtoQLinks} | Lesson audio links: ${stats.lessonAudioLinks}`);
  console.log(`[EBOOK]    Previews: ${previewDir}`);
  console.log(`[EBOOK]    Listing Sheet: ${listingPath}\n`);
}

const isDirectCli =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirectCli) {
  compileEbook(parseArgs(process.argv.slice(2))).catch((err) => {
    console.error('❌', err.message || err);
    process.exit(1);
  });
}
