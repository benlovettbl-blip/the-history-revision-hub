module.exports = function renderPage19(assets) {
  return `
  <!-- ================= PAGE 19: MENIN GATE (SITE & CEREMONY PROTOCOL) ================= -->
  <div class="page">
    <div class="header-bar">
      <div>
        <div class="school-title">Day 2 &middot; Stop 10: Menin Gate Memorial to the Missing</div>
        <div class="school-sub">19:20 &middot; The Ramparts of Ypres &middot; The Last Post Ceremony &amp; 54,000 Unreturned Dead</div>
      </div>
      <div class="partner-pill">
        <div class="brand">Stop 10</div>
        <div class="lead">The Last Post</div>
      </div>
    </div>

    <div class="page-body" style="display: flex; flex-direction: column; justify-content: space-between; gap: 5px;">
      <!-- Pitch -->
      <div class="pitch-box" style="padding: 7px 12px;">
        <div class="box-header">The Great Hall of Memory</div>
        <p style="font-size: 11pt; line-height: 1.42;">
          "We are standing beneath the triumphal barrel-vaulted arch of the Menin Gate, designed by Sir Reginald Blomfield and unveiled in 1927. Through this very portal in the ancient ramparts, hundreds of thousands of British and Commonwealth soldiers marched out along the Menin Road towards the frontline trenches—many never to return. Carved into the Portland stone walls are the names of <strong>54,395 Commonwealth soldiers</strong> who died in the Ypres Salient before 1 August 1917 and have no known grave. When Blomfield designed the memorial, he believed the vast arch could accommodate every missing man; to the horror of the Imperial War Graves Commission, space ran out, forcing the remaining 34,984 names of later casualties to be carved at Tyne Cot. Every evening at exactly 20:00, the local volunteer Fire Brigade buglers sound the Last Post in solemn gratitude. Tonight, our school laying party lays our official wreath."
        </p>
      </div>

      <!-- Photo Card: Uncropped Menin Gate -->
      <div class="photo-card" style="padding: 4px; background: #f8fafc;">
        <img src="${assets.meninGate}" alt="Menin Gate Memorial" style="max-height: 135px; width: auto; max-width: 100%; object-fit: contain; margin: 0 auto; display: block; border-radius: 4px;">
        <div class="caption" style="margin-top: 3px; font-size: 8.6pt; line-height: 1.25;">
          The Menin Gate Memorial on the eastern ramparts of Ypres: Blomfield's classical triumphal arch inscribed with 54,000 names of the missing.
        </div>
      </div>

      <!-- Local Parish Search & Ceremony Protocol 2-Col Grid -->
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
        <div class="context-box" style="padding: 5px 9px;">
          <div class="box-header" style="font-size: 9.8pt; margin-bottom: 2px;">Local Parish Search: Panel 35</div>
          <p style="font-size: 10.2pt; line-height: 1.36;">
            Lead pupils along the south interior staircase to <strong>Panel 35 (Hampshire Regiment)</strong>. Here are carved the names of two young men from our home parish: <strong>Pte. Thomas Franklin</strong> (age 23, killed during Second Ypres) and <strong>Pte. William Ayling</strong> (age 20, killed by a trench mortar at Potijze). Have designated pupils hold our wreath reverently until 19:55.
          </p>
        </div>

        <div class="context-box" style="padding: 5px 9px;">
          <div class="box-header" style="font-size: 9.8pt; margin-bottom: 2px;">Ceremony Conduct &amp; Silence Protocol</div>
          <p style="font-size: 10.2pt; line-height: 1.36;">
            The Last Post ceremony attracts thousands of international pilgrims. Pupils assemble on the north pavement by 19:20. Instruct pupils that absolute silence must be observed from 19:55 until bugles conclude. All heads uncovered, phones silent, and eyes directed towards the central vault.
          </p>
        </div>
      </div>

      <!-- Look-fors -->
      <div class="look-fors-box" style="padding: 5px 11px;">
        <div class="box-header" style="font-size: 10pt; margin-bottom: 2px;">4 Physical Forensic Look-Fors on Site</div>
        <ul class="look-fors-list" style="font-size: 10.6pt; line-height: 1.38;">
          <li><strong>Panel 35 (Hampshire Regiment):</strong> Trace the carved names of our parish boys Thomas Franklin and William Ayling.</li>
          <li><strong>The Couchant Lion Statues:</strong> The sculpted British lions guarding the eastern and western facades looking toward the battlefields.</li>
          <li><strong>1940 Shrapnel &amp; Bullet Scars:</strong> Examine the stone pillars for bullet damage sustained during the May 1940 British rearguard stand.</li>
          <li><strong>Acoustic Vault Resonance:</strong> Listen to the extraordinary reverberation of the bugle notes beneath the 130-foot stone arch.</li>
        </ul>
      </div>

      <!-- Field Directive -->
      <div style="background: #eff6ff; border: 1.5px solid #bfdbfe; border-radius: 7px; padding: 5px 11px;">
        <div style="font-size: 9.6pt; font-weight: 800; color: #1e3a8a; text-transform: uppercase; margin-bottom: 2px;">
          Tour Leader Field Directive: Wreath Laying Assembly
        </div>
        <p style="font-size: 10.2pt; color: #1e293b; line-height: 1.36; margin: 0;">
          At 19:45, escort the two student wreath bearers to the inner police barrier. Accompanying staff supervise pupil lines on the pavement. Review Sassoon's anti-monument critique on the facing page during transit.
        </p>
      </div>
    </div>

    <div class="footer-bar">
      <span>The History Department · Ypres 1914–1918 Tour Leader Companion (A4)</span>
      <span class="page-number">Page 19 of 24</span>
    </div>
  </div>
  `;
};
