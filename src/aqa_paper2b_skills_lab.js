/**
 * AQA GCSE History (8145) Paper 2B — Q1 (How Convincing?) & Q3 (Write an Account) Skills Lab
 *
 * Scoped strictly to AQA Paper 2B British Depth Studies (aqa_elizabethan_england, aqa_norman_england).
 * Zero cookies, zero drag-and-drop, 390px mobile-safe, calibrated to AQA mark schemes (0 SPaG).
 */

import './aqa_paper2b_skills_lab.css';

const LAB_DATA = {
  aqa_elizabethan_england: {
    unitLabel: 'AQA 8145/2B/C · Elizabethan England, c1568–1603',
    q1Stem: 'How convincing is Interpretation A about Queen Elizabeth’s “Golden Age” of culture and wealth? (8 marks)',
    q1Cards: [
      {
        text: '“Interpretation A is convincing because theatres such as the Globe (1599) and Rose drew all social classes for as little as a penny in the pit, showing culture genuinely flourished.”',
        scores: true,
        why: 'Scores marks (Level 2 quality as a standalone point): tests one claim in Interpretation A against precise Elizabethan knowledge (theatres, penny groundlings). Add a second point, a limitation, and an overall judgement to reach Level 3–4 (5–8/8).',
      },
      {
        text: '“Interpretation A is not very convincing because it was written by a modern historian in 2014 who was not alive in Elizabethan England and may be biased.”',
        scores: false,
        why: '0-Mark Provenance Trap! AQA Paper 2B Q1 awards ZERO marks for author date, nationality, or bias. Test content against own knowledge only.',
      },
      {
        text: '“However, the interpretation exaggerates prosperity because four consecutive harvest failures in 1594–97 drove up bread prices and forced the 1601 Poor Law to tackle rising vagrancy.”',
        scores: true,
        why: 'Scores marks (Level 2 quality as a standalone point): challenges one limitation using exact counter-knowledge (1594–97 harvests, 1601 Poor Law). Pair with what IS convincing plus a substantiated verdict to reach Level 3–4 (5–8/8).',
      },
      {
        text: '“The author probably wrote this textbook extract to make students think Elizabeth was a great queen, which makes the source less reliable.”',
        scores: false,
        why: '0-Mark Provenance Trap! Never evaluate purpose or reliability on AQA Q1 (that belongs on Paper 1 / Paper 2A source utility questions, not Paper 2B Q1).',
      },
      {
        text: '“Interpretation A is also convincing about gentry wealth: prodigy houses like Hardwick Hall and Burghley House displayed symmetrical Renaissance architecture and expensive glass.”',
        scores: true,
        why: 'Scores marks (Level 2 quality as a standalone point): tests the gentry-wealth claim with named Elizabethan examples (Hardwick Hall, Burghley House). Combine with another point, a limitation, and a judgement to reach Level 3–4.',
      },
      {
        text: '“Interpretation A says Elizabethan England was a Golden Age with rich nobles building big houses and lots of theatre plays, so it is quite convincing.”',
        scores: false,
        why: 'Capped at Level 1–2 (paraphrase): merely repeats what Interpretation A says without testing it against your own contextual knowledge.',
      },
    ],
    q3Prompt: 'Write an account of how the arrival of Mary, Queen of Scots (1568) led to crisis for Elizabeth I. (8 marks)',
    q3Steps: [
      {
        stage: 'Step 1 · From Arrival (1568) to Northern Rebellion (1569)',
        badLink: 'Mary arrived in England in 1568. Then in 1569 the Earls of Northumberland and Westmorland rebelled in the North.',
        options: [
          {
            label: 'Because Mary was a Catholic with a strong Tudor claim, her presence gave disaffected northern earls a figurehead to replace Elizabeth and restore Catholicism — turning a local grievance into a dynastic threat.',
            ok: true,
            feedback: 'Scores marks (Level 2–3 causal link on its own): explains WHY arrival triggered rebellion (Catholic claimant + dynastic threat). Chain 2+ developed stages like this across 2 paragraphs to reach Level 4 (7–8/8).',
          },
          {
            label: 'Mary stayed at Tutbury Castle and after that the Pope issued a Papal Bull in 1570 which excommunicated Elizabeth.',
            ok: false,
            feedback: 'Still a flat list of dates! Show how one event CAUSED or escalated the next.',
          },
        ],
      },
      {
        stage: 'Step 2 · From Ridolfi (1571) to Babington Plot (1586)',
        badLink: 'Next there was the Ridolfi Plot, then Throckmorton in 1583, and then Babington in 1586.',
        options: [
          {
            label: 'Each plot drew in stronger foreign backing — from Spain and the Pope to France’s Duke of Guise — convincing Walsingham and Parliament that Elizabeth’s life was never safe while Mary lived.',
            ok: true,
            feedback: 'Scores marks (strong causal link): shows escalation from domestic unrest to foreign invasion danger across the plots — chain with earlier and later stages to reach Level 4 (7–8/8).',
          },
          {
            label: 'Anthony Babington wrote coded letters hidden in beer barrels and Sir Francis Walsingham read them.',
            ok: false,
            feedback: 'Good factual detail, but add the “so what?” — how did that change Elizabeth’s crisis?',
          },
        ],
      },
      {
        stage: 'Step 3 · From Execution (Feb 1587) to Spanish Armada (1588)',
        badLink: 'Mary was executed in February 1587. The next year Philip II sent the Spanish Armada.',
        options: [
          {
            label: 'Executing a fellow anointed Catholic monarch finally removed Philip II’s hesitation about putting a French-backed rival on England’s throne, giving Spain religious and political pretext to launch the 1588 Armada.',
            ok: true,
            feedback: 'Scores marks (strong causal link): connects domestic execution directly to the 1588 Armada — combined with the earlier stages across 2 developed paragraphs, this secures Level 4 (7–8/8).',
          },
          {
            label: 'Mary was beheaded at Fotheringhay Castle and Elizabeth was very angry with William Davison afterwards.',
            ok: false,
            feedback: 'Chronological storytelling without linking execution to the wider 1588 escalation.',
          },
        ],
      },
    ],
    q3L2: 'Mary, Queen of Scots fled Scotland and arrived in England in May 1568. Elizabeth kept her locked up in castles. In 1569 the Northern Earls rebelled to free her. Then came the Ridolfi Plot in 1571, the Throckmorton Plot in 1583, and the Babington Plot in 1586 where Walsingham cracked coded letters. Finally, Mary was executed at Fotheringhay in February 1587.',
    q3L4: 'Mary’s arrival in May 1568 immediately turned England’s religious divisions into a direct dynastic crisis because she was an anointed Catholic queen with a legitimate Tudor claim to the throne. Before 1568, discontented Catholics had no realistic rival to replace Elizabeth; Mary’s presence gave alienated northern magnates a clear figurehead. This directly triggered the 1569 Northern Rebellion, as the Earls of Northumberland and Westmorland marched to Durham Cathedral to restore Catholic Mass and free Mary. Although royal troops crushed the rising, Pope Pius V’s 1570 Papal Bull excommunicating Elizabeth encouraged English Catholics to regard rebellion as a religious duty, permanently raising the threat level.\n\nConsequently, the crisis escalated from regional unrest into a series of foreign-backed assassination plots. The Ridolfi Plot (1571) and Throckmorton Plot (1583) linked Mary to Spain, the Pope, and France’s Duke of Guise, convincing Parliament and Sir Francis Walsingham that Elizabeth’s life was unsafe while Mary lived. When Walsingham’s spy network decoded the 1586 Babington letters proving Mary consented to Elizabeth’s murder, the Privy Council finally secured her execution at Fotheringhay in February 1587. That act solved the immediate domestic succession crisis, yet it removed Philip II’s last hesitation over putting a French-backed rival on England’s throne — directly triggering Spain’s 1588 Armada invasion.',
  },
  aqa_norman_england: {
    unitLabel: 'AQA 8145/2B/A · Norman England, c1066–c1100',
    q1Stem: 'How convincing is Interpretation A about how completely the Normans transformed Anglo-Saxon England after 1066? (8 marks)',
    q1Cards: [
      {
        text: '“Interpretation A is convincing because Domesday Book (1086) proves over 95% of English land had passed from Anglo-Saxon thegns to fewer than 200 Norman barons and bishops.”',
        scores: true,
        why: 'Scores marks (Level 2 quality as a standalone point): tests one concrete claim against Domesday 1086 own knowledge. Add a second point, a limitation/continuity point, and an overall judgement to reach Level 3–4 (5–8/8).',
      },
      {
        text: '“Interpretation A is not convincing because it is from a recent textbook and the author might be exaggerating Norman power to make the chapter dramatic.”',
        scores: false,
        why: '0-Mark Provenance Trap! AQA Paper 2B Q1 awards ZERO marks for author bias, date, or purpose. Test the historical claims only.',
      },
      {
        text: '“However, the interpretation overlooks deep continuity for ordinary peasants: roughly 90% of people still farmed open fields in rural villages using Anglo-Saxon shire courts and writs.”',
        scores: true,
        why: 'Scores marks (Level 2 quality as a standalone point): challenges one limitation using accurate peasant continuity knowledge. Pair with what IS convincing plus an overall verdict to reach Level 3–4 (5–8/8).',
      },
      {
        text: '“Because the historian did not live in 1066 and relies on biased Norman chroniclers like William of Poitiers, the interpretation cannot be trusted.”',
        scores: false,
        why: '0-Mark Provenance Trap! Even mentioning chronicler bias is provenance — on AQA Q1, judge convincingness strictly by testing claims against own knowledge.',
      },
      {
        text: '“Interpretation A is also convincing about Church change: Archbishop Lanfranc replaced almost all English bishops, moved cathedrals to major towns, and rebuilt them in Romanesque stone.”',
        scores: true,
        why: 'Scores marks (Level 2 quality as a standalone point): tests the Church-change claim with exact post-1070 Lanfranc reforms. Combine with another aspect, a limitation, and a judgement to reach Level 3–4.',
      },
      {
        text: '“Interpretation A says William changed lots of things in England like castles and landholding, which shows it is fairly convincing.”',
        scores: false,
        why: 'Capped at Level 1–2 (paraphrase): repeats the extract without adding specific own knowledge to test or challenge it.',
      },
    ],
    q3Prompt: 'Write an account of how English rebellions between 1068 and 1071 changed Norman control of England. (8 marks)',
    q3Steps: [
      {
        stage: 'Step 1 · From Conciliation (1066–67) to Northern Revolts (1068–69)',
        badLink: 'William let Edwin and Morcar keep land in 1066. Then in 1068 they rebelled and in 1069 York was attacked.',
        options: [
          {
            label: 'When William broke promises over land and raised heavy geld taxes, Edwin, Morcar, and northern rebels joined Danish invaders at York (1069) — convincing William that ruling through English earls had failed.',
            ok: true,
            feedback: 'Scores marks (Level 2–3 causal link on its own): shows how broken conciliation triggered a shift in William’s governing strategy. Chain 2+ developed stages like this across 2 paragraphs to reach Level 4 (7–8/8).',
          },
          {
            label: 'Robert Cumin was killed at Durham and then Edgar Ætheling marched towards York with Scottish allies.',
            ok: false,
            feedback: 'Just listing events in sequence! Add WHY this changed William’s control.',
          },
        ],
      },
      {
        stage: 'Step 2 · From the Harrying of the North (1069–70) to Land Replacement',
        badLink: 'William carried out the Harrying of the North in winter 1069–70. Later Hereward the Wake fought at Ely in 1070–71.',
        options: [
          {
            label: 'By destroying crops, livestock, and villages across Yorkshire, William turned terror into permanent deterrence — eliminating northern Danish bases and replacing remaining English earls with loyal Norman barons.',
            ok: true,
            feedback: 'Scores marks (strong causal link): links brutal devastation directly to long-term landholding and political security — chain with earlier and later stages to reach Level 4 (7–8/8).',
          },
          {
            label: 'Soldiers burned houses and salted fields in winter so roughly 100,000 people starved to death.',
            ok: false,
            feedback: 'Vivid detail, but connect it to the wider change in Norman control of England.',
          },
        ],
      },
      {
        stage: 'Step 3 · From Ely (1071) to Castles & Domesday Control (1086)',
        badLink: 'Hereward surrendered at Ely in 1071. After that William built castles and wrote Domesday Book.',
        options: [
          {
            label: 'Crushing the final Fenland resistance at Ely ended coordinated Anglo-Saxon revolt, letting William lock down shires with over 500 motte-and-bailey castles and formalise total Norman ownership in Domesday Book (1086).',
            ok: true,
            feedback: 'Scores marks (strong causal link): connects ending rebellion directly to structural castle and Domesday control — combined with the earlier stages across 2 developed paragraphs, this secures Level 4 (7–8/8).',
          },
          {
            label: 'Monks at Ely showed William a secret path through the marshes and Morcar was captured.',
            ok: false,
            feedback: 'Storytelling detail without explaining the wider consequence for Norman England.',
          },
        ],
      },
    ],
    q3L2: 'In 1068 Earls Edwin and Morcar rebelled against William. Then in 1069 rebels joined King Sweyn of Denmark and attacked York. William marched north and carried out the Harrying of the North in winter 1069–70, burning crops and villages. Next, in 1070–71, Hereward the Wake led a revolt on the Isle of Ely until monks betrayed him and William won.',
    q3L4: 'Immediately after Hastings, William tried to govern through conciliation, allowing surviving Anglo-Saxon earls such as Edwin and Morcar to keep their titles and estates. However, broken promises over land, castle-building, and heavy geld taxation quickly provoked rebellion in 1068, followed by a far more dangerous northern rising in 1069 when English rebels allied with Edgar Ætheling and King Sweyn’s Danish fleet to capture York. That alliance proved a decisive turning point: William realised he could no longer trust Anglo-Saxon aristocrats to guard England’s frontiers, abandoning conciliation for brutal military suppression and permanent replacement of the native ruling class.\n\nConsequently, William launched the Harrying of the North in winter 1069–70, destroying crops, livestock, and villages across Yorkshire so completely that future Danish invasions had no local food supply or support base. This terror broke organised northern resistance and let William confiscate English earldoms, dividing them among loyal Norman barons in return for knight service. After crushing the last Fenland holdout under Hereward the Wake at Ely in 1071, large-scale English revolt collapsed altogether. William then locked down every shire with over 500 motte-and-bailey castles, replaced Anglo-Saxon bishops under Lanfranc, and recorded near-total Norman land ownership in the 1086 Domesday Book.',
  },
};

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function mountAqaPaper2BSkillsLab(container, unitId) {
  const cfg = LAB_DATA[unitId];
  if (!container || !cfg) return;

  const state = {
    open: false,
    tab: 'q1', // 'q1' | 'q3'
    q1Picks: {}, // idx -> true | false
    q3Picks: {}, // stepIdx -> optIdx
    showCompare: false,
  };

  function render() {
    const q1Answered = Object.keys(state.q1Picks).length;
    const q1Correct = cfg.q1Cards.filter((c, i) => state.q1Picks[i] === c.scores).length;
    const q3Correct = cfg.q3Steps.filter((st, i) => {
      const p = state.q3Picks[i];
      return p !== undefined && st.options[p]?.ok;
    }).length;

    container.innerHTML = `
      <section class="aqa-p2b-lab" aria-label="AQA Paper 2B Q1 and Q3 Skills Lab">
        <div class="aqa-p2b-banner">
          <div class="aqa-p2b-banner-left">
            <div class="aqa-p2b-icon"><i class="fa-solid fa-bullseye" aria-hidden="true"></i></div>
            <div>
              <div class="aqa-p2b-kicker">${esc(cfg.unitLabel)} &middot; 0 SPaG</div>
              <div class="aqa-p2b-title">AQA Paper 2B Mark-Killer Drills: Q1 (How Convincing?) &amp; Q3 (Account)</div>
              <div class="aqa-p2b-sub">Avoid the 0-mark Q1 provenance trap and upgrade Q3 timelines into Level 4 analytical accounts.</div>
            </div>
          </div>
          <button type="button" class="aqa-p2b-toggle-btn" data-p2b-action="toggle-open" aria-expanded="${state.open ? 'true' : 'false'}">
            <i class="fa-solid ${state.open ? 'fa-chevron-up' : 'fa-wand-magic-sparkles'}" aria-hidden="true"></i>
            <span>${state.open ? 'Hide Skills Lab' : 'Open Q1 & Q3 Lab'}</span>
          </button>
        </div>

        ${
          state.open
            ? `
          <div class="aqa-p2b-body">
            <div class="aqa-p2b-tabs" role="tablist">
              <button type="button" role="tab" aria-selected="${state.tab === 'q1' ? 'true' : 'false'}" class="aqa-p2b-tab ${state.tab === 'q1' ? 'is-active' : ''}" data-p2b-action="set-tab" data-tab="q1">
                <i class="fa-solid fa-shield-halved" aria-hidden="true"></i>
                Q1 Provenance Trap Buster (${q1Correct}/${cfg.q1Cards.length})
              </button>
              <button type="button" role="tab" aria-selected="${state.tab === 'q3' ? 'true' : 'false'}" class="aqa-p2b-tab ${state.tab === 'q3' ? 'is-active' : ''}" data-p2b-action="set-tab" data-tab="q3">
                <i class="fa-solid fa-route" aria-hidden="true"></i>
                Q3 Story &rarr; Account Upgrader (${q3Correct}/${cfg.q3Steps.length})
              </button>
            </div>

            ${
              state.tab === 'q1'
                ? `
              <div class="aqa-p2b-rule">
                <strong>AQA Q1 Golden Rule (8 Marks):</strong> Author bias, date, and purpose (provenance) earn <strong>0 marks</strong> on Paper 2B Q1. Examiners only reward testing what Interpretation A <em>claims</em> against your own historical knowledge.
              </div>
              <div class="aqa-p2b-stem"><strong>Sample Q1:</strong> ${esc(cfg.q1Stem)}</div>
              <div class="aqa-p2b-q1-list">
                ${cfg.q1Cards
                  .map((card, i) => {
                    const picked = state.q1Picks[i];
                    const hasPicked = picked !== undefined;
                    const isRight = hasPicked && picked === card.scores;
                    return `
                    <div class="aqa-p2b-card ${hasPicked ? (isRight ? 'is-ok' : 'is-err') : ''}">
                      <p class="aqa-p2b-quote">${esc(card.text)}</p>
                      <div class="aqa-p2b-btn-row">
                        <button type="button" class="aqa-p2b-pick ${picked === true ? 'is-selected' : ''}" data-p2b-action="pick-q1" data-idx="${i}" data-val="true">
                          <i class="fa-solid fa-check" aria-hidden="true"></i> Scores Marks (Content + Knowledge)
                        </button>
                        <button type="button" class="aqa-p2b-pick ${picked === false ? 'is-selected' : ''}" data-p2b-action="pick-q1" data-idx="${i}" data-val="false">
                          <i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i> 0-Mark Trap (Provenance / Paraphrase)
                        </button>
                      </div>
                      ${
                        hasPicked
                          ? `<div class="aqa-p2b-fb ${isRight ? 'is-ok' : 'is-err'}">
                              <strong>${isRight ? 'Spot on!' : 'Watch out:'}</strong> ${esc(card.why)}
                            </div>`
                          : ''
                      }
                    </div>
                  `;
                  })
                  .join('')}
              </div>
              ${
                q1Answered === cfg.q1Cards.length
                  ? `<div class="aqa-p2b-summary">
                      <span><strong>Q1 Score: ${q1Correct} / ${cfg.q1Cards.length}</strong> &mdash; ${q1Correct === cfg.q1Cards.length ? 'AQA Q1 provenance trap mastered!' : 'Review the amber cards above so you never drop Q1 marks on provenance.'}</span>
                      <button type="button" class="aqa-p2b-reset" data-p2b-action="reset-q1">Try Again</button>
                    </div>`
                  : ''
              }
            `
                : `
              <div class="aqa-p2b-rule">
                <strong>AQA Q3 Golden Rule (8 Marks):</strong> Listing events in chronological order caps at <strong>4/8 (Level 2)</strong>. To hit <strong>7–8/8 (Level 4)</strong>, explain how each stage <em>caused or escalated</em> the next turning point.
              </div>
              <div class="aqa-p2b-stem"><strong>Sample Q3:</strong> ${esc(cfg.q3Prompt)}</div>
              <div class="aqa-p2b-q3-steps">
                ${cfg.q3Steps
                  .map((st, si) => {
                    const picked = state.q3Picks[si];
                    const hasPicked = picked !== undefined;
                    const chosenOpt = hasPicked ? st.options[picked] : null;
                    return `
                    <div class="aqa-p2b-card">
                      <div class="aqa-p2b-step-head">${esc(st.stage)}</div>
                      <div class="aqa-p2b-bad-story"><strong>Level 2 Flat Story (4/8):</strong> ${esc(st.badLink)}</div>
                      <div class="aqa-p2b-step-ask">Pick the Level 4 analytical bridge:</div>
                      <div class="aqa-p2b-opt-stack">
                        ${st.options
                          .map(
                            (opt, oi) => `
                          <button type="button" class="aqa-p2b-opt ${picked === oi ? (opt.ok ? 'is-ok' : 'is-err') : ''}" data-p2b-action="pick-q3" data-step="${si}" data-opt="${oi}">
                            ${esc(opt.label)}
                          </button>
                        `
                          )
                          .join('')}
                      </div>
                      ${
                        chosenOpt
                          ? `<div class="aqa-p2b-fb ${chosenOpt.ok ? 'is-ok' : 'is-err'}">${esc(chosenOpt.feedback)}</div>`
                          : ''
                      }
                    </div>
                  `;
                  })
                  .join('')}
              </div>

              <div class="aqa-p2b-compare-bar">
                <button type="button" class="aqa-p2b-toggle-btn" data-p2b-action="toggle-compare">
                  <i class="fa-solid fa-scale-balanced" aria-hidden="true"></i>
                  <span>${state.showCompare ? 'Hide Level 2 vs Level 4 Comparison' : 'Compare Full Level 2 (4/8) vs Level 4 (8/8) Account'}</span>
                </button>
              </div>
              ${
                state.showCompare
                  ? `
                <div class="aqa-p2b-compare-grid">
                  <div class="aqa-p2b-comp is-l2">
                    <h5><i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i> Level 2 Flat Story (4/8)</h5>
                    <p>${esc(cfg.q3L2)}</p>
                  </div>
                  <div class="aqa-p2b-comp is-l4">
                    <h5><i class="fa-solid fa-circle-check" aria-hidden="true"></i> Level 4 Analytical Account (8/8 &middot; 2 Paragraphs)</h5>
                    ${cfg.q3L4
                      .split(/\n\n+/)
                      .map((para) => `<p>${esc(para)}</p>`)
                      .join('')}
                  </div>
                </div>
              `
                  : ''
              }
            `
            }
          </div>
        `
            : ''
        }
      </section>
    `;

    container.querySelectorAll('[data-p2b-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const act = btn.getAttribute('data-p2b-action');
        if (act === 'toggle-open') {
          state.open = !state.open;
        } else if (act === 'set-tab') {
          state.tab = btn.getAttribute('data-tab') || 'q1';
        } else if (act === 'pick-q1') {
          const i = Number(btn.getAttribute('data-idx'));
          state.q1Picks[i] = btn.getAttribute('data-val') === 'true';
        } else if (act === 'reset-q1') {
          state.q1Picks = {};
        } else if (act === 'pick-q3') {
          const si = Number(btn.getAttribute('data-step'));
          const oi = Number(btn.getAttribute('data-opt'));
          state.q3Picks[si] = oi;
        } else if (act === 'toggle-compare') {
          state.showCompare = !state.showCompare;
        }
        render();
      });
    });
  }

  render();
}
