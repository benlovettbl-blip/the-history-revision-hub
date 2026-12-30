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
        why: 'Scores Level 3–4: tests a specific claim inside Interpretation A against precise Elizabethan own knowledge (theatres, penny groundlings).',
      },
      {
        text: '“Interpretation A is not very convincing because it was written by a modern historian in 2014 who was not alive in Elizabethan England and may be biased.”',
        scores: false,
        why: '0-Mark Provenance Trap! AQA Paper 2B Q1 awards ZERO marks for author date, nationality, or bias. Test content against own knowledge only.',
      },
      {
        text: '“However, the interpretation exaggerates prosperity because four consecutive harvest failures in 1594–97 drove up bread prices and forced the 1601 Poor Law to tackle rising vagrancy.”',
        scores: true,
        why: 'Scores Level 4: challenges the interpretation’s limits using exact counter-knowledge (1594–97 harvests, 1601 Poor Law).',
      },
      {
        text: '“The author probably wrote this textbook extract to make students think Elizabeth was a great queen, which makes the source less reliable.”',
        scores: false,
        why: '0-Mark Provenance Trap! Never evaluate purpose or reliability on AQA Q1 (that belongs on Paper 1 / Paper 2A source utility questions, not Paper 2B Q1).',
      },
      {
        text: '“Interpretation A is also convincing about gentry wealth: prodigy houses like Hardwick Hall and Burghley House displayed symmetrical Renaissance architecture and expensive glass.”',
        scores: true,
        why: 'Scores Level 3–4: backs up the interpretation’s gentry-wealth claim with named concrete Elizabethan examples.',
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
            feedback: 'Strong analytical account! Explains WHY arrival triggered rebellion (Catholic claimant + dynastic threat).',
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
            feedback: 'Hits Level 4 cause-and-consequence! Shows escalation from domestic unrest to foreign invasion danger.',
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
            feedback: 'Top-band Level 4 finish! Connects domestic execution directly to international war.',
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
    q3L4: 'Mary’s arrival in May 1568 immediately destabilised Elizabeth’s settlement because, as an anointed Catholic with a legitimate Tudor claim, she gave discontented nobles a rival claimant. This directly triggered the 1569 Northern Rebellion, shifting Catholic opposition from quiet recusancy to armed revolt. After Pope Pius V excommunicated Elizabeth in 1570, successive plots (Ridolfi 1571, Throckmorton 1583) escalated the crisis by tying Mary to Spanish and French invasion plans. Once Walsingham’s decoded Babington letters (1586) proved Mary consented to assassination, the Privy Council forced her 1587 execution — resolving the domestic succession crisis yet removing Philip II’s last hesitation over launching the 1588 Armada.',
  },
  aqa_norman_england: {
    unitLabel: 'AQA 8145/2B/A · Norman England, c1066–c1100',
    q1Stem: 'How convincing is Interpretation A about how completely the Normans transformed Anglo-Saxon England after 1066? (8 marks)',
    q1Cards: [
      {
        text: '“Interpretation A is convincing because Domesday Book (1086) proves over 95% of English land had passed from Anglo-Saxon thegns to fewer than 200 Norman barons and bishops.”',
        scores: true,
        why: 'Scores Level 3–4: tests a concrete claim in Interpretation A directly against Domesday 1086 own knowledge.',
      },
      {
        text: '“Interpretation A is not convincing because it is from a recent textbook and the author might be exaggerating Norman power to make the chapter dramatic.”',
        scores: false,
        why: '0-Mark Provenance Trap! AQA Paper 2B Q1 awards ZERO marks for author bias, date, or purpose. Test the historical claims only.',
      },
      {
        text: '“However, the interpretation overlooks deep continuity for ordinary peasants: roughly 90% of people still farmed open fields in rural villages using Anglo-Saxon shire courts and writs.”',
        scores: true,
        why: 'Scores Level 4: balances the interpretation by testing what it misses using accurate continuity knowledge.',
      },
      {
        text: '“Because the historian did not live in 1066 and relies on biased Norman chroniclers like William of Poitiers, the interpretation cannot be trusted.”',
        scores: false,
        why: '0-Mark Provenance Trap! Even mentioning chronicler bias is provenance — on AQA Q1, judge convincingness strictly by testing claims against own knowledge.',
      },
      {
        text: '“Interpretation A is also convincing about Church change: Archbishop Lanfranc replaced almost all English bishops, moved cathedrals to major towns, and rebuilt them in Romanesque stone.”',
        scores: true,
        why: 'Scores Level 3–4: substantiates the claim of transformation with exact post-1070 Lanfranc reforms.',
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
            feedback: 'Strong causal bridge! Shows how broken conciliation triggered a shift in William’s whole governing strategy.',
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
            feedback: 'Level 4 analytical account! Links brutal devastation directly to long-term landholding and political security.',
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
            feedback: 'Top-band Level 4 finish! Connects ending rebellion directly to structural feudal and architectural control.',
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
    q3L4: 'Between 1068 and 1071, English rebellions forced William to abandon conciliation for total Norman replacement. When heavy taxation and lost estates provoked Edwin, Morcar, and northern rebels to ally with Danish invaders at York (1069), William recognised that leaving Anglo-Saxon earls in power threatened his crown. His response — the Harrying of the North (1069–70) — devastated Yorkshire’s food supply, removing any future northern base for invasion and allowing him to confiscate surviving English earldoms. After crushing the final Fenland holdout under Hereward at Ely (1071), coordinated English revolt collapsed, enabling William to cement lasting rule through over 500 motte-and-bailey castles, Norman knights’ service, and the 1086 Domesday land settlement.',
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
                    <h5><i class="fa-solid fa-circle-check" aria-hidden="true"></i> Level 4 Analytical Account (8/8)</h5>
                    <p>${esc(cfg.q3L4)}</p>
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
