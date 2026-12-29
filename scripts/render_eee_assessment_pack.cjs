#!/usr/bin/env node
/**
 * scripts/render_eee_assessment_pack.cjs
 *
 * Compiles the Companion Closed-Book Assessment Pack for
 * Early Elizabethan England, 1558–88 (Pearson Edexcel GCSE 1HI0/B4):
 *
 *   Deliverable A (16p Saddle-Stitch Closed-Book Pupil Assessment Booklet):
 *     - HTML: units/eee/eee_assessment_pack.html & public/units/eee/eee_assessment_pack.html
 *     - PDF : public/pdfs/eee_assessment_pack.pdf (16/16 Skia pages, < 18 MiB)
 *
 *   Deliverable B (Companion Teacher Mark Scheme & Grade 9 WAGOLLs):
 *     - HTML: units/eee/eee_assessment_pack_markscheme.html & public/units/eee/eee_assessment_pack_markscheme.html
 *     - PDF : public/pdfs/eee_assessment_pack_markscheme.pdf
 *
 * Strict invariants:
 *   - 0% overlap with the 12-page KT1–KT3 Skills-First Pupil Workbooks
 *   - Pure #000000 monochrome interior (pp. 2–15), single-layer mirrored margins (@page margin: 0),
 *     borderless open 8.5mm ruled lines, unboxed Mark labels, official 1HI0/B4 Q1/Q2/Q3-Q4 labels
 *   - Passes check_overflows.cjs --strict (16/16) & pdf-parse page-count gate
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { EEE_BOOKLETS } = require('./eee_workbook_master_data.cjs');
const { generateQrSvg } = require('./components/render_standard_cover.cjs');
const {
  getGcseBackCoverCss,
  getGcseBackCoverCustomizerScript,
} = require('./components/render_gcse_editorial_back_cover.cjs');
const {
  cleanEsc,
  formatSpacedModelHtml,
  buildGcseNqtPrintCss,
} = require('./components/gcse_markscheme_nqt_helpers.cjs');

const ROOT = path.resolve(__dirname, '..');
const HUB_BASE = 'https://historystep.co.uk';
const PUBLIC_UNIT_DIR = path.join(ROOT, 'public', 'units', 'eee');
const UNIT_DIR = path.join(ROOT, 'units', 'eee');
const PDFS_DIR = path.join(ROOT, 'public', 'pdfs');

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function resolveCoverImgDataUri() {
  const candidates = [
    path.join(ROOT, 'public', 'images', 'elizabethan_england_saxton_1579_map_auth.jpg'),
    path.join(ROOT, 'public', 'images', 'eee', 'iconic', 'elizabeth_i_armada_portrait_woburn_hires.jpg'),
  ];
  for (const cand of candidates) {
    if (fs.existsSync(cand)) {
      const b64 = fs.readFileSync(cand).toString('base64');
      return `data:image/jpeg;base64,${b64}`;
    }
  }
  return '/images/elizabethan_england_saxton_1579_map_auth.jpg';
}

// Complete Grade-9 16-mark essays for the 3 Bonus Evaluative Essays (zero SPaG)
const BONUS_16M_WAGOLLS = {
  KT1: `On the one hand, there is clear evidence that Puritans caused genuine disruption to Elizabeth’s religious settlement between 1559 and 1569. Returning Protestant exiles shaped by Geneva viewed the ‘middle way’ as only half-reformed and objected fiercely to traditional ‘popish’ remnants. In the Crucifix Controversy (1562), leading Puritan bishops threatened to resign in protest, forcing Elizabeth to back down and remove crucifixes from ordinary parish churches. Likewise, Puritan reformers came within a single vote of stripping Catholic-style ceremonies at the 1563 Convocation, and thirty-seven London ministers chose suspension rather than wear the white linen surplice during the 1566 Vestments Controversy.

However, arguing that Puritans posed a serious threat to the survival of the settlement overlooks their fundamental loyalty and Archbishop Matthew Parker’s firm control. Unlike Catholic conspirators, Puritans had no rival Protestant claimant to replace Elizabeth and strongly feared a Catholic restoration if they destabilised her throne. Crucially, Parker’s 1566 Book of Advertisements exposed how divided Puritan resistance really was: although thirty-seven London ministers lost their posts, the overwhelming majority of English clergy obeyed the Crown and kept wearing the prescribed vestments.

Far more dangerous between 1559 and 1569 was the combination of entrenched Catholic resistance, continental Catholic powers, and Mary, Queen of Scots’ arrival. Roughly a third of England’s peers—especially powerful northern earls—remained sympathetic to Catholicism, while local JPs rarely enforced the twelve-pence recusancy fine. When Philip II dispatched the Duke of Alba’s 10,000 Spanish troops into the Netherlands (1567) and Mary Stuart fled to England with a rival Tudor claim (May 1568), Catholic discontent quickly escalated into open armed rebellion in the 1569 Revolt of the Northern Earls.

Overall, I disagree that the Puritan challenge was a serious threat to Elizabeth’s religious settlement in the years 1559–69. Puritans undeniably frustrated the Queen over church ornaments and royal authority from within, yet Parker’s enforcement contained them swiftly. By contrast, domestic Catholic nobility backed by foreign Catholic tension and Mary Stuart posed a far graver threat to the settlement and Elizabeth’s Crown.`,

  KT2: `On the one hand, Drake’s raid on Cadiz in April 1587 was a dramatic military and diplomatic turning point between 1585 and 1588. Famously nicknamed ‘singeing the King of Spain’s beard’, Drake’s fleet sailed straight into Spain’s main naval base, destroying roughly thirty ships along with huge stockpiles of seasoned wooden barrel staves needed to store fresh water and salted rations. Not only did this raid delay the Spanish Armada’s launch by a full twelve months—giving English dockyards vital preparation time—and force Spain to rely on unseasoned green timber barrels that rotted food at sea, it also deeply humiliated Philip II personally and hardened his resolve to crush England completely.

However, focusing solely on Cadiz overlooks the fact that Anglo-Spanish relations had already crossed the point of no return two years earlier in the Netherlands. Alarmed by William of Orange’s assassination and the Catholic Treaty of Joinville (1584), Elizabeth signed the Treaty of Nonsuch in August 1585, committing 7,400 English troops under Robert Dudley, Earl of Leicester, to fight Spain’s veteran Army of Flanders. When Dudley defied Elizabeth’s wishes and accepted the title ‘Governor-General of the Netherlands’ in January 1586, Philip II already regarded England as an open military enemy actively trying to seize Spanish territory.

Equally decisive was Elizabeth’s execution of Mary, Queen of Scots at Fotheringhay Castle in February 1587—two months before Drake struck Cadiz. By putting an anointed Catholic queen to death, Elizabeth extinguished Spanish hopes of peacefully installing a Catholic successor on the English throne. Bypassing her Protestant son James VI, Mary bequeathed her English claim to Philip II, turning a geopolitical war over the Netherlands and Atlantic privateering into a sanctioned Catholic crusade aimed at regime change.

Overall, I only partially agree that Drake’s raid on Cadiz was the most significant turning point between 1585 and 1588. Cadiz reshaped the timetable, logistics, and humiliation of the Armada crisis, yet English direct intervention in the Netherlands (August 1585) actually began open war, while Mary’s execution (February 1587) gave Philip II an unstoppable religious and dynastic reason to invade.`,

  KT3: `On the one hand, there is strong evidence that education in the home and schools changed very little for the vast majority of Elizabethan children—especially girls and the labouring poor. Tudor society still enforced the Great Chain of Being, expecting most children to follow their parents’ social rank. Around seventy percent of men and ninety percent of women remained illiterate; farm labourers’ children typically began manual work from around age six, and both grammar schools and Oxford and Cambridge universities barred girls completely, confining even noble daughters to home tutors, needlework, and household management.

However, arguing that education changed very little overlooks a remarkable expansion of schooling for middling-sort, merchant, and gentry boys. Over seventy new Protestant town grammar schools were founded during the 1560s and 1570s, offering a rigorous classical curriculum of Latin, Greek, rhetoric, and scripture from 6 a.m. to 5 p.m., including occasional scholarships for bright boys from poorer homes. Meanwhile, urban petty schools and female-run dame schools widened access to basic reading, writing, and arithmetic, pushing male literacy closer to thirty percent by Elizabeth’s death.

Higher education likewise expanded significantly among the ruling elite. Gentry families increasingly prized classical education as essential for government service as Justices of the Peace or Privy Councillors, driving rising enrolments at Oxford and Cambridge (including new Protestant foundations such as Emmanuel and Jesus Colleges) and London’s Inns of Court.

Overall, I agree to a substantial extent—but with an essential distinction by class and gender. For rural labourers and women of every rank, continuity dominated daily life and literacy remained severely restricted. Yet for gentry, merchant, and yeoman boys, Elizabethan schooling underwent genuine expansion that reshaped Tudor administration and middle-class literacy.`,
};

function fixedLines(count) {
  return Array.from(
    { length: count },
    () => '<div class="task-line wb-ruled-line" style="height: 8.5mm; flex: none;"></div>',
  ).join('');
}

function renderFooter(pageNum, rightLabel, totalPages = 16) {
  const leftText = 'For Edexcel GCSE History (1HI0/B4) &bull; Early Elizabethan England, 1558–88';
  if (pageNum % 2 === 0) {
    return `
      <div class="page-footer-strip">
        <span class="footer-page-num">Page ${pageNum} of ${totalPages}</span>
        <span class="footer-quip" style="text-align: right;">${leftText}</span>
      </div>`;
  }
  return `
      <div class="page-footer-strip">
        <span class="footer-quip" style="text-align: left;">${rightLabel}</span>
        <span class="footer-page-num">Page ${pageNum} of ${totalPages}</span>
      </div>`;
}

// Select strictly non-overlapping Q1 drills (0% overlap with workbook p. 5 OR mini-mocks!)
function getFeatureBankDrills() {
  const pick = (ktId, nums) => {
    const drills = EEE_BOOKLETS[ktId].consolidation.drills;
    return nums.map((n) => {
      const hit = drills.find((d) => d.num === n);
      if (!hit) throw new Error(`Missing drill ${ktId} ${n}`);
      return { ktId, ktLabel: ktId, ...hit };
    });
  };
  return [
    // Page 14: 4 KT1 + 2 KT2 (6 x 2m = 12 marks)
    ...pick('KT1', ['1(b)', '1(c)', '1(d)', '1(e)']),
    ...pick('KT2', ['1(b)', '1(c)']),
    // Page 15: 2 KT2 + 4 KT3 (6 x 2m = 12 marks)
    ...pick('KT2', ['1(e)', '1(f)']),
    ...pick('KT3', ['1(b)', '1(c)', '1(d)', '1(f)']),
  ];
}

function renderMiniMockSpread(ktId, startPage, totalPages = 16) {
  const booklet = EEE_BOOKLETS[ktId];
  const mm = booklet.miniMock;
  const endPage = startPage + 1;
  const rightLabel = `${ktId} Mini-Mock (16m) &bull; Exam Practice &amp; Assessment Pack`;

  return `
  <!-- PAGE ${startPage}: ${ktId} CLOSED-BOOK MINI-MOCK — Q1(a), Q1(b) & Q2 START -->
  <div class="page page-container verso-page interior-monochrome" id="page-${startPage}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="border-top: 2.2px solid #000000; border-bottom: 1.6px solid #000000; padding: 4px 0 4px; margin-bottom: 7px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.7pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1.5px 7px; border-radius: 2px;">
            ${ktId} End-of-Topic Mini-Mock &bull; Closed Book
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; text-transform: uppercase;">
            25 Mins &bull; Score (pp. ${startPage}–${endPage}): &nbsp;&nbsp;&nbsp;&nbsp; / 16
          </span>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px;">
          <span style="font-family: 'Playfair Display', Georgia, serif; font-size: 11.2pt; font-weight: 900;">
            ${esc(mm.title)}
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 700; white-space: nowrap;">
            Answer ALL questions without notes (1HI0/B4).
          </span>
        </div>
      </div>

      <!-- Q1(a) -->
      <div style="flex-shrink: 0; margin-bottom: 7px;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px; margin-bottom: 1.5px;">
          <span style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.7pt; font-weight: 800; line-height: 1.2;">
            <strong>1 (a)</strong> &nbsp;${esc(mm.q1a.stem)} <span style="white-space: nowrap;">[2 marks]</span>
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 8.5pt; font-weight: 900; white-space: nowrap;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 2</span>
        </div>
        ${fixedLines(3)}
      </div>

      <!-- Q1(b) -->
      <div style="flex-shrink: 0; border-bottom: 1.5px solid #000000; padding-bottom: 7px; margin-bottom: 7px;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px; margin-bottom: 1.5px;">
          <span style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.7pt; font-weight: 800; line-height: 1.2;">
            <strong>1 (b)</strong> &nbsp;${esc(mm.q1b.stem)} <span style="white-space: nowrap;">[2 marks]</span>
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 8.5pt; font-weight: 900; white-space: nowrap;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 2</span>
        </div>
        ${fixedLines(3)}
      </div>

      <!-- Q2 Start -->
      <div style="flex-shrink: 0; margin-bottom: 3px;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px; margin-bottom: 2px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 900; text-transform: uppercase;">
            Question 2 &bull; Explain Why [12 Marks] &bull; Unscaffolded (18–19 mins)
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 8.5pt; font-weight: 900; white-space: nowrap;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 12</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.1pt; font-weight: 800; line-height: 1.22; margin-bottom: 4px;">
          <strong>2</strong> &nbsp;${esc(mm.q2.stem)} <span style="white-space: nowrap;">[12 marks]</span>
        </div>
        <div style="border-top: 1.0px solid #000000; border-bottom: 1.0px solid #000000; border-left: 3.2px solid #000000; padding: 3.5px 8px; font-family: 'Inter', sans-serif; font-size: 8.5pt; line-height: 1.26;">
          <strong>You may use the following in your answer:</strong>
          &bull; ${esc(mm.q2.stimulus[0])} &nbsp;&nbsp;&bull;&nbsp;&nbsp; ${esc(mm.q2.stimulus[1])}<br>
          <em>You must also use information of your own.</em>
        </div>
      </div>

      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>

      <div style="display: flex; justify-content: flex-end; padding: 2px 2px 0 0; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 800; text-transform: uppercase;">Continue Question 2 on Page ${endPage} &#10132;</span>
      </div>
      ${renderFooter(startPage, rightLabel, totalPages)}
    </div>
  </div>

  <!-- PAGE ${endPage}: ${ktId} MINI-MOCK Q2 CONTINUED + COMPACT DIRT -->
  <div class="page page-container recto-page interior-monochrome" id="page-${endPage}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px; flex-shrink: 0; gap: 8px;">
        <span style="font-family: 'Inter', sans-serif; font-size: 7.9pt; font-weight: 900; text-transform: uppercase;">
          ${ktId} Question 2 Continued &bull; Explain Why [12 Marks]
        </span>
        <span style="font-family: 'Georgia', serif; font-size: 7.6pt; font-style: italic; color: #000000;">
          ${esc(mm.q2.stem)}
        </span>
      </div>

      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>

      <div style="border-top: 1.6px solid #000000; padding-top: 4px; margin-top: 3px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 2px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; text-transform: uppercase;">Post-Mock Reflection &amp; Next Step (DIRT)</strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 700;">Log score on Back Cover (p. 16)</span>
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 800; display: flex; align-items: baseline; gap: 5px; margin-bottom: 2px;">
          <span>WWW:</span><div style="flex: 1; border-bottom: 0.9px solid #000000; height: 15px;"></div>
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 800; display: flex; align-items: baseline; gap: 5px;">
          <span>EBI / Next Step:</span><div style="flex: 1; border-bottom: 0.9px solid #000000; height: 15px;"></div>
        </div>
      </div>

      ${renderFooter(endPage, rightLabel, totalPages)}
    </div>
  </div>`;
}

function renderBonus16mSpread(ktId, startPage, totalPages = 16) {
  const booklet = EEE_BOOKLETS[ktId];
  const bpB = booklet.consolidation.blueprintB;
  const endPage = startPage + 1;
  const rightLabel = `${ktId} Bonus 16-Mark Essay (0 SPaG) &bull; Exam Practice &amp; Assessment Pack`;

  return `
  <!-- PAGE ${startPage}: ${ktId} BONUS 16-MARK EVALUATIVE ESSAY (START) -->
  <div class="page page-container verso-page interior-monochrome" id="page-${startPage}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="border-top: 2.2px solid #000000; border-bottom: 1.6px solid #000000; padding: 4px 0 4px; margin-bottom: 7px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.7pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1.5px 7px; border-radius: 2px;">
            ${ktId} Bonus Evaluative Essay &bull; Closed Book
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; text-transform: uppercase;">
            25 Mins &bull; Zero SPaG &bull; Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 16
          </span>
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 7.9pt; font-weight: 800; color: #000000;">
          Paper 2 Option B4 (1HI0/B4) &bull; Question 3 / 4 Style Extended Essay (pp. ${startPage}–${endPage})
        </div>
      </div>

      <div style="flex-shrink: 0; margin-bottom: 4px;">
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.6pt; font-weight: 800; line-height: 1.24; margin-bottom: 5px;">
          <strong>3</strong> &nbsp;${esc(bpB.stem)} <span style="white-space: nowrap;">[16 marks]</span>
        </div>
        <div style="border-top: 1.0px solid #000000; border-bottom: 1.0px solid #000000; border-left: 3.2px solid #000000; padding: 4px 8px; font-family: 'Inter', sans-serif; font-size: 8.6pt; line-height: 1.28; margin-bottom: 4px;">
          <strong>You may use the following in your answer:</strong>
          &bull; ${esc(bpB.stimulus[0])} &nbsp;&nbsp;&bull;&nbsp;&nbsp; ${esc(bpB.stimulus[1])}<br>
          <em>You must also use information of your own.</em>
        </div>
      </div>

      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>

      <div style="display: flex; justify-content: flex-end; padding: 2px 2px 0 0; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 800; text-transform: uppercase;">Continue Question 3 on Page ${endPage} &#10132;</span>
      </div>
      ${renderFooter(startPage, rightLabel, totalPages)}
    </div>
  </div>

  <!-- PAGE ${endPage}: ${ktId} BONUS 16-MARK ESSAY (CONTINUED + DIRT) -->
  <div class="page page-container recto-page interior-monochrome" id="page-${endPage}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px; flex-shrink: 0; gap: 8px;">
        <span style="font-family: 'Inter', sans-serif; font-size: 7.9pt; font-weight: 900; text-transform: uppercase;">
          ${ktId} Question 3 Continued &bull; How Far Do You Agree? [16 Marks]
        </span>
        <span style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 700; white-space: nowrap;">Zero SPaG</span>
      </div>

      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>

      <div style="border-top: 1.6px solid #000000; padding-top: 4px; margin-top: 3px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 2px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; text-transform: uppercase;">Essay Reflection &amp; Next Step (DIRT)</strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 700;">Log score on Back Cover (p. 16)</span>
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 800; display: flex; align-items: baseline; gap: 5px; margin-bottom: 2px;">
          <span>WWW:</span><div style="flex: 1; border-bottom: 0.9px solid #000000; height: 15px;"></div>
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 800; display: flex; align-items: baseline; gap: 5px;">
          <span>EBI / Next Step:</span><div style="flex: 1; border-bottom: 0.9px solid #000000; height: 15px;"></div>
        </div>
      </div>

      ${renderFooter(endPage, rightLabel, totalPages)}
    </div>
  </div>`;
}

function renderFeatureBankPage(drills, pageNum, partLabel, startIdx, totalPages = 16) {
  const isEven = pageNum % 2 === 0;
  const pageClass = isEven ? 'verso-page' : 'recto-page';
  const drillsHtml = drills
    .map(
      (dr, idx) => `
      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; border-bottom: ${idx === drills.length - 1 ? 'none' : '1.0px solid #000000'}; padding: 4px 0 6px;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px; margin-bottom: 1.5px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; text-transform: uppercase;">
            Feature ${startIdx + idx + 1} (${dr.ktId}) &bull; 1m Feature + 1m Specific Detail
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 8.3pt; font-weight: 900; white-space: nowrap;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 2</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.4pt; font-weight: 800; line-height: 1.18; color: #000000; margin-bottom: 2px;">
          ${esc(dr.stem)} <span style="white-space: nowrap;">[2 marks]</span>
        </div>
        ${fixedLines(3)}
      </div>`,
    )
    .join('');

  return `
  <div class="page page-container ${pageClass} interior-monochrome" id="page-${pageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="border-top: 2.2px solid #000000; border-bottom: 1.6px solid #000000; padding: 3.5px 0; margin-bottom: 5px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.7pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1.5px 7px; border-radius: 2px;">
            Closed-Book Q1 Feature Retrieval Bank &bull; ${partLabel}
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; text-transform: uppercase;">
            15 Mins &bull; Page Total: &nbsp;&nbsp;&nbsp;&nbsp; / 12
          </span>
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; color: #000000;">
          0% overlap with Workbook p. 5 feature shots or Mini-Mocks. Write <strong>one valid feature</strong> + <strong>one specific supporting fact/date</strong> for each question.
        </div>
      </div>

      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: space-between;">
        ${drillsHtml}
      </div>

      ${renderFooter(pageNum, 'Q1 Feature Retrieval Bank (24m) &bull; Exam Practice &amp; Assessment Pack', totalPages)}
    </div>
  </div>`;
}

function buildAssessmentPackHtml() {
  const totalPages = 16;
  const coverSrc = resolveCoverImgDataUri();
  const hubUrl = `${HUB_BASE}/?view=lessons&unit=eee`;
  const hubQrSvg = generateQrSvg(hubUrl);
  const allDrills = getFeatureBankDrills();

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Early Elizabethan England (1558–88) — Exam Practice &amp; Assessment Pack</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Lora:ital,wght@0,500;0,600;0,700;1,400&family=Playfair+Display:wght@700;800;900&display=swap" rel="stylesheet">
  <style>
    *, *::before, *::after { box-sizing: border-box; }
    @page { size: A4 portrait; margin: 0; }
    body {
      font-family: 'Inter', sans-serif;
      font-size: 8.8pt;
      line-height: 1.3;
      color: #000000;
      margin: 0;
      padding: 0;
      background: #e2e8f0;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    @media screen {
      body { padding: 18px 0; }
      .page { background: #ffffff; box-shadow: 0 8px 24px rgba(15, 23, 42, 0.14); margin: 0 auto 20px auto !important; }
    }
    @media print {
      body { background: #ffffff; padding: 0; }
      .page { margin: 0 !important; box-shadow: none !important; page-break-after: always; break-after: page; }
      .page:last-of-type { page-break-after: avoid !important; break-after: avoid !important; }
    }
    .page {
      width: 210mm;
      height: 297mm;
      overflow: hidden;
      position: relative;
      display: flex;
      flex-direction: column;
      background: #ffffff;
    }
    .verso-page { padding: 7mm 9mm 7mm 6mm !important; }
    .recto-page { padding: 7mm 6mm 7mm 9mm !important; }
    .page-body-full { flex: 1; min-height: 0; display: flex; flex-direction: column; height: 100%; }
    .task-line, .wb-ruled-line {
      height: 8.5mm !important;
      flex: none !important;
      border-bottom: 1.0px solid #000000;
      width: 100%;
      margin: 0;
      box-sizing: border-box;
    }
    .page-footer-strip {
      border-top: 1.2px solid #000000;
      padding-top: 2px;
      margin-top: 3px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-family: 'Inter', sans-serif;
      font-size: 6.9pt;
      color: #000000;
      flex-shrink: 0;
    }
    .footer-page-num { font-weight: 900; white-space: nowrap; }
    .footer-quip { font-weight: 600; color: #000000; }
    ${getGcseBackCoverCss()}
  </style>
</head>
<body>

  <!-- PAGE 1: PRACTICAL CLASSROOM ASSESSMENT PACK COVER -->
  <div class="page page-container recto-page" id="page-1" style="padding: 7mm 7mm 6mm 9mm !important; background: #ffffff;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%; gap: 5px;">

      <!-- 1. Clean Top Brand Rule -->
      <div style="display: flex; justify-content: space-between; align-items: baseline; border-bottom: 1.8px solid #0f284e; padding-bottom: 2px; flex-shrink: 0;" data-department-name="The History Department">
        <div style="font-family: 'Inter', sans-serif; display: flex; align-items: baseline; gap: 6px;">
          <span class="school-brand-target" style="font-size: 9.0pt; font-weight: 900; letter-spacing: 1.4px; text-transform: uppercase; color: #0f284e;">The History Department</span>
          <span style="color: #94a3b8; font-weight: 700;">&bull;</span>
          <span style="font-size: 8.2pt; font-weight: 800; letter-spacing: 1.0px; text-transform: uppercase; color: #334155;">HistoryStep</span>
        </div>
        <span style="font-family: 'Inter', sans-serif; font-size: 7.7pt; font-weight: 800; letter-spacing: 0.25px; text-transform: uppercase; color: #0f172a; white-space: nowrap;">
          For Edexcel GCSE (1HI0/B4) &bull; Paper 2B: British Depth Study
        </span>
      </div>

      <!-- 2. Pupil Name / Class / Teacher Underlines -->
      <div style="display: grid; grid-template-columns: 2.1fr 1fr 1.3fr; gap: 14px; font-family: 'Inter', sans-serif; font-size: 7.9pt; padding: 2px 0 3px; border-bottom: 1px solid #cbd5e1; flex-shrink: 0;">
        <div style="display: flex; align-items: baseline; gap: 6px;">
          <strong style="text-transform: uppercase; color: #0f172a; font-weight: 900;">Name:</strong>
          <div style="flex: 1; border-bottom: 1px solid #0f172a; height: 12px;"></div>
        </div>
        <div style="display: flex; align-items: baseline; gap: 6px;">
          <strong style="text-transform: uppercase; color: #0f172a; font-weight: 900;">Class:</strong>
          <div style="flex: 1; border-bottom: 1px solid #0f172a; height: 12px;"></div>
        </div>
        <div style="display: flex; align-items: baseline; gap: 6px;">
          <strong style="text-transform: uppercase; color: #0f172a; font-weight: 900;">Teacher:</strong>
          <div style="flex: 1; border-bottom: 1px solid #0f172a; height: 12px;"></div>
        </div>
      </div>

      <!-- 3. Airy Title Block (No Dark Box) -->
      <div style="text-align: center; padding: 3px 0 2px; flex-shrink: 0;">
        <div style="font-family: 'Inter', sans-serif; font-size: 7.9pt; font-weight: 900; letter-spacing: 0.9px; text-transform: uppercase; color: #991b1b; margin-bottom: 2px;">
          Companion Exam Practice &amp; Assessment Pack &bull; 120 Marks &bull; 16 Pages
        </div>
        <h1 style="font-family: 'Playfair Display', Georgia, serif; font-size: 20pt; font-weight: 900; line-height: 1.08; color: #0f172a; margin: 0;">
          Early Elizabethan England, 1558&ndash;88
        </h1>
        <div style="font-family: 'Lora', Georgia, serif; font-size: 9.0pt; font-style: italic; color: #334155; margin-top: 2px;">
          KT1&ndash;KT3 End-of-Topic Mini-Mocks, Bonus 16-Mark Evaluative Essays &amp; Q1 Feature Retrieval Bank
        </div>
      </div>

      <!-- 4. Snug Uncropped Saxton Map (Zero Source Questions) + Plain Overview -->
      <div style="display: grid; grid-template-columns: 88mm 1fr; gap: 12px; align-items: center; border-top: 1.4px solid #0f284e; border-bottom: 1.4px solid #0f284e; padding: 6px 0; flex-shrink: 0;">
        <div style="display: flex; flex-direction: column; align-items: center;">
          <div style="display: inline-flex; padding: 1.5mm; border: 1px solid #cbd5e1; background: #ffffff;">
            <img src="${coverSrc}" alt="Christopher Saxton’s 1579 Map of Elizabethan England and Wales (‘Anglia’)" style="width: auto; height: auto; max-width: 82mm; max-height: 60mm; object-fit: contain; border: 0.8px solid #0f172a; display: block;" />
          </div>
          <div style="margin-top: 2.5px; font-family: 'Inter', sans-serif; font-size: 7.5pt; color: #475569; text-align: center; line-height: 1.18;">
            Christopher Saxton, &lsquo;Anglia&rsquo;, 1579 &bull; British Library
          </div>
        </div>
        <div style="display: flex; flex-direction: column; justify-content: center; gap: 5px;">
          <div style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.5px; color: #0f284e;">Exam Practice &amp; Assessment Booklet</div>
          <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 13.0pt; font-weight: 900; color: #0f172a; line-height: 1.15;">
            Separate From Lesson Workbooks
          </div>
          <p style="font-family: 'Lora', Georgia, serif; font-size: 9.7pt; line-height: 1.38; color: #0f172a; margin: 0;">
            Use this booklet alongside your three 12-page Skills-First Pupil Workbooks for independent homework, exam practice, or timed closed-book assessments.
          </p>
          <p style="font-family: 'Lora', Georgia, serif; font-size: 9.7pt; line-height: 1.38; color: #0f172a; margin: 0;">
            Zero question overlap with lesson practice &mdash; 100% factual recall, zero sources, and zero SPaG marks.
          </p>
        </div>
      </div>

      <!-- 5. Paper 2B Exam Guide Strip -->
      <div style="flex-shrink: 0;">
        <div style="background: #0f284e; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px; padding: 2.5px 8px; display: flex; justify-content: space-between;">
          <span>Paper 2B Exam Guide &bull; 32 Marks &bull; 55 Mins &bull; Zero SPaG</span>
          <span>For Edexcel 1HI0/B4</span>
        </div>
        <div style="display: grid; grid-template-columns: repeat(3, 1fr); border: 1.1px solid #0f284e; border-top: none; background: #ffffff;">
          <div style="padding: 4px 7px; border-right: 1px solid #cbd5e1; border-top: 2.5px solid #0284c7;">
            <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 1.5px; font-family: 'Inter', sans-serif;">
              <strong style="font-size: 7.8pt; color: #0f172a; text-transform: uppercase;">Q1(a)/(b) &bull; Features</strong>
              <span style="font-size: 7.5pt; font-weight: 900; color: #0369a1;">4m &bull; 5m</span>
            </div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.6pt; color: #334155; line-height: 1.2;">Two 2m features: valid feature (1m) + specific detail (1m).</div>
          </div>
          <div style="padding: 4px 7px; border-right: 1px solid #cbd5e1; border-top: 2.5px solid #0f766e;">
            <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 1.5px; font-family: 'Inter', sans-serif;">
              <strong style="font-size: 7.8pt; color: #0f172a; text-transform: uppercase;">Q2 &bull; Explain Why</strong>
              <span style="font-size: 7.5pt; font-weight: 900; color: #0f766e;">12m &bull; 15m</span>
            </div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.6pt; color: #334155; line-height: 1.2;">3 linked causal paragraphs + own knowledge beyond bullets.</div>
          </div>
          <div style="padding: 4px 7px; border-top: 2.5px solid #b91c1c;">
            <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 1.5px; font-family: 'Inter', sans-serif;">
              <strong style="font-size: 7.8pt; color: #0f172a; text-transform: uppercase;">Q3 / Q4 &bull; Agree?</strong>
              <span style="font-size: 7.5pt; font-weight: 900; color: #b91c1c;">16m &bull; 25m</span>
            </div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.6pt; color: #334155; line-height: 1.2;">Pick Q3 or Q4. Weigh both sides + criteria-led verdict.</div>
          </div>
        </div>
      </div>

      <!-- 6. Closed-Book Assessment Schedule & Score Tracker -->
      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div style="background: #0f172a; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 7.7pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px; padding: 3.5px 9px; display: flex; justify-content: space-between;">
          <span>Exam Practice &amp; Assessment Schedule &amp; Score Tracker</span>
          <span>Total Available: 120 Marks</span>
        </div>
        <table style="width: 100%; border-collapse: collapse; border: 1.3px solid #0f172a; border-top: none; font-size: 8.4pt; flex: 1;">
          <thead>
            <tr style="background: #f1f5f9; border-bottom: 1.1px solid #0f172a; text-transform: uppercase; font-size: 7.6pt;">
              <th style="text-align: left; padding: 5px 8px; border-right: 1px solid #cbd5e1; width: 22mm;">Pages</th>
              <th style="text-align: left; padding: 5px 8px; border-right: 1px solid #cbd5e1;">Assessment Component</th>
              <th style="text-align: center; padding: 5px 6px; border-right: 1px solid #cbd5e1; width: 18mm;">Time</th>
              <th style="text-align: center; padding: 5px 6px; border-right: 1px solid #cbd5e1; width: 22mm;">Score</th>
              <th style="text-align: left; padding: 5px 8px; width: 26mm;">Date Sat</th>
            </tr>
          </thead>
          <tbody>
            ${[
              ['pp. 2–3', '<strong>KT1 Mini-Mock</strong> &mdash; Q1(a), Q1(b) &amp; Q2 (Mary, Queen of Scots, 1568–69)', '25 mins', '/ 16'],
              ['pp. 4–5', '<strong>KT1 Bonus Essay</strong> &mdash; Q3 16m (Puritan Challenge Threat, 1559–69?)', '25 mins', '/ 16'],
              ['pp. 6–7', '<strong>KT2 Mini-Mock</strong> &mdash; Q1(a), Q1(b) &amp; Q2 (Catholic Plots Failed, <span style="white-space: nowrap;">1571–86)</span>', '25 mins', '/ 16'],
              ['pp. 8–9', '<strong>KT2 Bonus Essay</strong> &mdash; Q3 16m (Drake’s Raid on Cadiz, 1587?)', '25 mins', '/ 16'],
              ['pp. 10–11', '<strong>KT3 Mini-Mock</strong> &mdash; Q1(a), Q1(b) &amp; Q2 (Exploration Increased, <span style="white-space: nowrap;">1558–88)</span>', '25 mins', '/ 16'],
              ['pp. 12–13', '<strong>KT3 Bonus Essay</strong> &mdash; Q3 16m (Education Changed Very Little?)', '25 mins', '/ 16'],
              ['pp. 14–15', '<strong>Q1 Feature Retrieval Bank</strong> &mdash; 12 &times; 2-Mark Drills (KT1–KT3)', '30 mins', '/ 24'],
            ]
              .map(
                ([pg, desc, tm, sc]) => `
              <tr style="border-bottom: 0.9px solid #cbd5e1;">
                <td style="padding: 6px 8px; font-weight: 800; border-right: 1px solid #cbd5e1;">${pg}</td>
                <td style="padding: 6px 8px; border-right: 1px solid #cbd5e1;">${desc}</td>
                <td style="padding: 6px 6px; text-align: center; font-weight: 700; border-right: 1px solid #cbd5e1;">${tm}</td>
                <td style="padding: 6px 6px; text-align: right; font-weight: 900; border-right: 1px solid #cbd5e1;">&nbsp;&nbsp;&nbsp;&nbsp; ${sc}</td>
                <td style="padding: 6px 8px;">&nbsp;</td>
              </tr>`,
              )
              .join('')}
          </tbody>
        </table>
      </div>

      ${renderFooter(1, 'Early Elizabethan England (1558–88) &bull; Exam Practice &amp; Assessment Pack', totalPages)}
    </div>
  </div>

  ${renderMiniMockSpread('KT1', 2, totalPages)}
  ${renderBonus16mSpread('KT1', 4, totalPages)}
  ${renderMiniMockSpread('KT2', 6, totalPages)}
  ${renderBonus16mSpread('KT2', 8, totalPages)}
  ${renderMiniMockSpread('KT3', 10, totalPages)}
  ${renderBonus16mSpread('KT3', 12, totalPages)}

  ${renderFeatureBankPage(allDrills.slice(0, 6), 14, 'Part 1 (KT1 &amp; KT2)', 0, totalPages)}
  ${renderFeatureBankPage(allDrills.slice(6, 12), 15, 'Part 2 (KT2 &amp; KT3)', 6, totalPages)}

  <!-- PAGE 16: CLEAN EDITORIAL ASSESSMENT PACK BACK COVER -->
  <div class="page page-container verso-page" id="page-16">
    <div class="page-body-full" style="display: flex; flex-direction: column; justify-content: space-between; gap: 10px;">
      <div style="border-bottom: 2.5px solid #0f284e; padding-bottom: 6px; display: flex; justify-content: space-between; align-items: flex-end;">
        <div>
          <div style="font-size: 7.8pt; font-weight: 900; color: #b91c1c; text-transform: uppercase; letter-spacing: 0.6px;">Whole-Unit Assessment Summary &bull; Closed Book</div>
          <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 16pt; margin: 2px 0 0; color: #0f284e; font-weight: 900;">Early Elizabethan England, 1558–88</h2>
        </div>
        <div style="text-align: right;" data-department-name="The History Department">
          <div class="school-brand-target" style="font-size: 9.2pt; font-weight: 900; letter-spacing: 1.2px; text-transform: uppercase;">The History Department</div>
          <div style="font-size: 7.6pt; font-weight: 700; color: #334155;">HistoryStep &bull; For Edexcel 1HI0/B4</div>
        </div>
      </div>

      <!-- Score Summary Strip -->
      <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px;">
        ${[
          ['KT1 Total (pp. 2–5)', '/ 32'],
          ['KT2 Total (pp. 6–9)', '/ 32'],
          ['KT3 Total (pp. 10–13)', '/ 32'],
          ['Q1 Bank (pp. 14–15)', '/ 24'],
        ]
          .map(
            ([lbl, den]) => `
          <div style="border: 1.3px solid #0f172a; border-radius: 3px; padding: 7px 10px; background: #f8fafc;">
            <div style="font-size: 7.3pt; font-weight: 900; text-transform: uppercase; color: #334155; margin-bottom: 5px;">${lbl}</div>
            <div style="font-size: 14pt; font-weight: 900; text-align: right; border-bottom: 1.1px solid #0f172a; padding-bottom: 2px;">${den}</div>
          </div>`,
          )
          .join('')}
      </div>

      <!-- Teacher Whole-Pack Feedback Box -->
      <div style="flex: 1; min-height: 0; border: 1.5px solid #0f172a; border-radius: 4px; padding: 10px 14px; display: flex; flex-direction: column;">
        <div style="font-size: 8.6pt; font-weight: 900; text-transform: uppercase; color: #0f284e; border-bottom: 1.4px solid #0f284e; padding-bottom: 3px; margin-bottom: 8px;">
          Teacher Feedback &amp; Priority Revision Target
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; flex: 1; min-height: 0;">
          <div style="display: flex; flex-direction: column;">
            <div style="font-size: 8.0pt; font-weight: 900; text-transform: uppercase; border-left: 3px solid #0f766e; padding-left: 6px; margin-bottom: 4px;">Strengths / What Went Well</div>
            <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
          </div>
          <div style="display: flex; flex-direction: column;">
            <div style="font-size: 8.0pt; font-weight: 900; text-transform: uppercase; border-left: 3px solid #b91c1c; padding-left: 6px; margin-bottom: 4px;">Priority Target / Next Step</div>
            <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
          </div>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 14px; border-top: 1px solid #cbd5e1; padding-top: 6px; margin-top: 6px; font-size: 7.8pt; font-weight: 800; text-transform: uppercase;">
          <div>Overall Score: <span style="display: inline-block; width: 22mm; border-bottom: 1px solid #000000;"></span> / 120</div>
          <div>Date: <span style="display: inline-block; width: 32mm; border-bottom: 1px solid #000000;"></span></div>
          <div>Teacher: <span style="display: inline-block; width: 32mm; border-bottom: 1px solid #000000;"></span></div>
        </div>
      </div>

      <!-- Exam Paper Quick-Guide (edexcel_p2_b4) -->
      <div style="border-top: 1.8px solid #0f284e; padding-top: 6px;">
        <div style="display: flex; justify-content: space-between; margin-bottom: 4px; font-size: 7.8pt; font-weight: 900; text-transform: uppercase;">
          <span style="color: #0f284e;">Exam Paper Quick-Guide</span>
          <span style="color: #475569;">Edexcel Paper 2 &bull; Option B4 (1HI0/B4)</span>
        </div>
        <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; font-size: 7.7pt;">
          <div style="border-top: 2px solid #0284c7; padding-top: 4px;">
            <strong>Q1(a)/(b) &bull; 4m &bull; 5 mins</strong><br>
            Describe Two Features: state two distinct features, each with specific detail.
          </div>
          <div style="border-top: 2px solid #0f766e; padding-top: 4px;">
            <strong>Q2 &bull; 12m &bull; 15 mins</strong><br>
            Explain Why&hellip;: write three linked causal paragraphs using both stimuli + own knowledge.
          </div>
          <div style="border-top: 2px solid #b91c1c; padding-top: 4px;">
            <strong>Q3 / Q4 &bull; 16m &bull; 25 mins (0 SPaG)</strong><br>
            How Far Do You Agree?: weigh both sides beyond bullets + criteria-led verdict.
          </div>
        </div>
      </div>

      <!-- Footer QR Band -->
      <div style="background: #f1f5f9; border: 1.2px solid #cbd5e1; border-radius: 3px; padding: 7px 12px; display: flex; justify-content: space-between; align-items: center; gap: 12px;">
        <div>
          <div style="font-size: 8.2pt; font-weight: 900; color: #0f284e;">Need Extra Exam Practice or Full 32-Mark Papers?</div>
          <div style="font-size: 7.6pt; color: #334155;">Scan the QR code for interactive Quizzes, 1-Min Recaps, Audio Stories, and Full 32-Mark Timed Mocks B, C &amp; D on HistoryStep.</div>
          <div style="font-size: 7.5pt; color: #64748b; margin-top: 2px;">Independent educational resource by HistoryStep &mdash; not affiliated with, endorsed by, or approved by Pearson Education Limited.</div>
        </div>
        <div style="background: #ffffff; border: 1px solid #0f172a; padding: 2px; flex-shrink: 0; text-align: center;">
          <div style="width: 15mm; height: 15mm;">${hubQrSvg}</div>
        </div>
      </div>

      ${renderFooter(16, 'Early Elizabethan England (1558–88) &bull; Exam Practice &amp; Assessment Pack', totalPages)}
    </div>
  </div>

  <script>
    window.autoFillWritingLines = function () {
      document.querySelectorAll('[data-auto-lines]').forEach((container) => {
        const lhMm = parseFloat(container.getAttribute('data-line-height') || '8.5');
        const mmToPx = 96 / 25.4;
        const lhPx = lhMm * mmToPx;
        const avail = container.getBoundingClientRect().height;
        const count = Math.max(0, Math.floor(avail / lhPx));
        container.innerHTML = '';
        for (let i = 0; i < count; i++) {
          const line = document.createElement('div');
          line.className = 'task-line wb-ruled-line';
          line.style.height = lhMm + 'mm';
          line.style.flex = 'none';
          container.appendChild(line);
        }
      });
    };
    ${getGcseBackCoverCustomizerScript()}
  </script>
</body>
</html>`;
}

function buildAssessmentPackMarkSchemeHtml() {
  const allDrills = getFeatureBankDrills();

  const sections = ['KT1', 'KT2', 'KT3'].map((ktId, ktIdx) => {
    const booklet = EEE_BOOKLETS[ktId];
    const mm = booklet.miniMock;
    const bpB = booklet.consolidation.blueprintB;
    const mmStart = 2 + ktIdx * 4;
    const essayStart = mmStart + 2;

    return `
      <div class="q-card${ktIdx > 0 ? ' break-page' : ''}" style="border-color: #0f766e;">
        <div class="page-pill-row">
          <span class="page-pill" style="background: #0f766e;">Exam Practice &amp; Assessment Pack Pages ${mmStart}–${mmStart + 1}</span>
          <span class="spec-pill">${ktId} Closed-Book Mini-Mock &bull; 16 Marks &bull; 25 Minutes</span>
        </div>
        <div class="q-title">${cleanEsc(mm.title)}</div>

        <div class="sub-q-block">
          <div class="sub-q-header">
            <span>Question 1(a) [2 Marks]</span>
            <span class="tariff-chip">1m Feature + 1m Specific Detail</span>
          </div>
          <div class="stem-line">${cleanEsc(mm.q1a.stem)}</div>
          <div class="model-box">
            <div class="wagoll-label">Grade 9 Model Answer (2 / 2 Marks):</div>
            ${formatSpacedModelHtml(mm.q1a.wagoll, '#0f766e', 'short')}
          </div>
        </div>

        <div class="sub-q-block" style="margin-top: 10px;">
          <div class="sub-q-header">
            <span>Question 1(b) [2 Marks]</span>
            <span class="tariff-chip">1m Feature + 1m Specific Detail</span>
          </div>
          <div class="stem-line">${cleanEsc(mm.q1b.stem)}</div>
          <div class="model-box">
            <div class="wagoll-label">Grade 9 Model Answer (2 / 2 Marks):</div>
            ${formatSpacedModelHtml(mm.q1b.wagoll, '#0f766e', 'short')}
          </div>
        </div>

        <div class="sub-q-block" style="margin-top: 10px;">
          <div class="sub-q-header">
            <span>Question 2 &bull; Explain Why [12 Marks]</span>
            <span class="tariff-chip">AO1: 6 &bull; AO2: 6 &bull; 3 Linked Causal Reasons</span>
          </div>
          <div class="stem-line">${cleanEsc(mm.q2.stem)}</div>
          <div style="font-size: 0.82rem; color: #475569; margin-bottom: 5px;">
            <strong>Stimulus:</strong> &bull; ${cleanEsc(mm.q2.stimulus[0])} &bull; ${cleanEsc(mm.q2.stimulus[1])} <em>(+ mandatory own knowledge)</em>
          </div>
          <div class="clue-box"><strong>Level 4 (10–12m):</strong> Sustained analytical explanation across 3 coherent causes integrating accurate own knowledge beyond the two stimulus bullets.</div>
          <div class="model-box">
            <div class="wagoll-label">Grade 9 Model Answer (12 / 12 Marks):</div>
            ${formatSpacedModelHtml(mm.q2.wagoll, '#0f766e', 'explain_why_12')}
          </div>
        </div>
      </div>

      <div class="q-card break-page" style="border-color: #b91c1c;">
        <div class="page-pill-row">
          <span class="page-pill" style="background: #b91c1c;">Exam Practice &amp; Assessment Pack Pages ${essayStart}–${essayStart + 1}</span>
          <span class="spec-pill">${ktId} Bonus 16-Mark Evaluative Essay &bull; 0 SPaG &bull; 25 Minutes</span>
        </div>
        <div class="q-title">Question 3 &bull; How Far Do You Agree? [16 Marks]</div>
        <div class="stem-line">${cleanEsc(bpB.stem)}</div>
        <div style="font-size: 0.82rem; color: #475569; margin-bottom: 5px;">
          <strong>Stimulus:</strong> &bull; ${cleanEsc(bpB.stimulus[0])} &bull; ${cleanEsc(bpB.stimulus[1])} <em>(+ own knowledge beyond stimulus)</em>
        </div>
        <div class="clue-box"><strong>Level 4 (13–16m, 0 SPaG):</strong> Sustained evaluative argument weighing the stated factor against rival causes using explicit criteria and precise own knowledge to reach a justified verdict.</div>
        <div class="model-box">
          <div class="wagoll-label">Grade 9 Model Essay (16 / 16 Marks &bull; 0 SPaG):</div>
          ${formatSpacedModelHtml(BONUS_16M_WAGOLLS[ktId], '#b91c1c', 'evaluative_essay_16m')}
        </div>
      </div>`;
  }).join('\n');

  const drillsHtml = allDrills
    .map(
      (dr, idx) => `
      <div class="sub-q-block" style="margin-top: 9px;">
        <div class="sub-q-header">
          <span>Page ${idx < 6 ? 14 : 15} &bull; Feature ${idx + 1} (${dr.ktId}) [2 Marks]</span>
          <span class="tariff-chip">1m Feature + 1m Specific Detail</span>
        </div>
        <div class="stem-line">${cleanEsc(dr.stem)}</div>
        <div class="model-box">
          <div class="wagoll-label">Grade 9 Model Answer (2 / 2 Marks):</div>
          ${formatSpacedModelHtml(dr.wagoll, '#4f46e5', 'short')}
        </div>
      </div>`,
    )
    .join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Early Elizabethan England (1558–88) — Exam Practice &amp; Assessment Pack Mark Scheme &amp; Grade 9 WAGOLLs</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Lora:ital,wght@0,500;0,600;0,700;1,400&family=Playfair+Display:wght@700;800;900&display=swap" rel="stylesheet">
  <style>${buildGcseNqtPrintCss('#0f284e')}</style>
</head>
<body>
  <div class="ms-header">
    <div>
      <div style="font-size: 0.72rem; font-weight: 800; letter-spacing: 1px; text-transform: uppercase; color: #facc15;">HistoryStep &bull; Teacher Mark Scheme &amp; Grade 9 WAGOLLs</div>
      <h1>Early Elizabethan England, 1558–88 &mdash; Exam Practice &amp; Assessment Pack Mark Scheme</h1>
      <div class="meta">Edexcel GCSE (9–1) History Paper 2, Option B4 (1HI0/B4) &bull; Page-Matched to 16-Page Exam Practice &amp; Assessment Pack (120 Marks)</div>
    </div>
    <div style="text-align: right; font-size: 0.76rem; color: #e2e8f0;">
      <div><strong>3 &times; 16m Mini-Mocks</strong> (48m)</div>
      <div><strong>3 &times; 16m Bonus Essays</strong> (48m)</div>
      <div><strong>12 &times; 2m Q1 Bank</strong> (24m)</div>
    </div>
  </div>
  ${sections}
  <div class="q-card break-page" style="border-color: #4f46e5;">
    <div class="page-pill-row">
      <span class="page-pill" style="background: #4f46e5;">Exam Practice &amp; Assessment Pack Pages 14–15</span>
      <span class="spec-pill">Closed-Book Q1 Feature Retrieval Bank &bull; 12 &times; 2m = 24 Marks</span>
    </div>
    <div class="q-title">Pages 14–15 &bull; Q1 Feature Retrieval Bank (Model Answers)</div>
    ${drillsHtml}
  </div>
</body>
</html>`;
}

async function renderHtmlToPdf(htmlPath, pdfPath, { strictOverflow = false, expectedPages = null } = {}) {
  const chromePath =
    process.env.PUPPETEER_EXECUTABLE_PATH ||
    (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
      ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
      : undefined);

  const browser = await puppeteer.launch({
    headless: true,
    executablePath: chromePath,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });
  try {
    const page = await browser.newPage();
    await page.goto('file:///' + htmlPath.replace(/\\/g, '/'), {
      waitUntil: 'networkidle0',
      timeout: 60000,
    });
    await page.evaluateHandle('document.fonts.ready');
    await page.evaluate(() => {
      if (typeof window.autoFillWritingLines === 'function') window.autoFillWritingLines();
    });

    if (strictOverflow) {
      const checkScript = path.join(ROOT, 'scripts', 'check_overflows.cjs');
      execSync(`node "${checkScript}" "${htmlPath}" --strict`, { stdio: 'inherit' });
    }

    await page.pdf({
      path: pdfPath,
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true,
      timeout: 120000,
    });
  } finally {
    await browser.close();
  }

  const bytes = fs.readFileSync(pdfPath);
  const parsed = await pdfParse(bytes);
  const mib = bytes.length / (1024 * 1024);
  if (expectedPages !== null && parsed.numpages !== expectedPages) {
    throw new Error(`[Skia Gate Failed] ${path.basename(pdfPath)} has ${parsed.numpages} pages (expected ${expectedPages})`);
  }
  if (mib >= 18) {
    throw new Error(`[Size Gate Failed] ${path.basename(pdfPath)} is ${mib.toFixed(2)} MiB (>= 18 MiB)`);
  }
  console.log(`✅ [EEE Assessment Pack] ${path.basename(pdfPath)}: ${parsed.numpages} pages (${mib.toFixed(2)} MiB)`);
}

async function main() {
  fs.mkdirSync(PUBLIC_UNIT_DIR, { recursive: true });
  fs.mkdirSync(UNIT_DIR, { recursive: true });
  fs.mkdirSync(PDFS_DIR, { recursive: true });

  const packHtml = buildAssessmentPackHtml();
  const packPubHtml = path.join(PUBLIC_UNIT_DIR, 'eee_assessment_pack.html');
  const packUnitHtml = path.join(UNIT_DIR, 'eee_assessment_pack.html');
  fs.writeFileSync(packPubHtml, packHtml, 'utf8');
  fs.writeFileSync(packUnitHtml, packHtml, 'utf8');

  const msHtml = buildAssessmentPackMarkSchemeHtml();
  const msPubHtml = path.join(PUBLIC_UNIT_DIR, 'eee_assessment_pack_markscheme.html');
  const msUnitHtml = path.join(UNIT_DIR, 'eee_assessment_pack_markscheme.html');
  fs.writeFileSync(msPubHtml, msHtml, 'utf8');
  fs.writeFileSync(msUnitHtml, msHtml, 'utf8');

  await renderHtmlToPdf(
    packPubHtml,
    path.join(PDFS_DIR, 'eee_assessment_pack.pdf'),
    { strictOverflow: true, expectedPages: 16 },
  );
  await renderHtmlToPdf(
    msPubHtml,
    path.join(PDFS_DIR, 'eee_assessment_pack_markscheme.pdf'),
    { strictOverflow: false, expectedPages: null },
  );
}

if (require.main === module) {
  main().catch((err) => {
    console.error('❌ Failed to compile EEE Assessment Pack:', err);
    process.exit(1);
  });
}

module.exports = { buildAssessmentPackHtml, buildAssessmentPackMarkSchemeHtml, getFeatureBankDrills, BONUS_16M_WAGOLLS };
