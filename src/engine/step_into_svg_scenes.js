/**
 * HistoryStep: Step Into v3.0 — Documentary Animated SVG Scene Registry
 *
 * Decouples step-by-step animated explanatory SVGs from `step_into_engine.js`.
 * Pure Hub IP (Natural Earth / d3-geo offline geometry), zero external calls,
 * zero school names, zero "Hinge" labels.
 *
 * Registered production Berlin v3.0 Documentary scenes:
 *   1. berlin_russian_doll       (Steps 1–5: Germany → 4 Zones → 160 km Berlin → 4 Sectors)
 *   2. berlin_blockade_airlift   (Steps 1–4: Open routes → Blockade bars → 3 Air Corridors → Stats)
 *   3. berlin_death_strip        (Steps 1–5: Inner Wall → Alarm/Tower → Hedgehogs → Outer Wall → Tunnel 57)
 *   4. berlin_ghost_stations     (Steps 1–4: U-Bahn tunnel → Sealed East Berlin → Guards → West exit)
 *   5. berlin_1989_reunification (Steps 1–3: Divided FRG/GDR → 9 Nov 1989 crack → 3 Oct 1990 Unified)
 */

const SCENE_REGISTRY = new Map();

export function registerSvgScene(sceneId, rendererFn) {
  if (!sceneId || typeof rendererFn !== 'function') return;
  SCENE_REGISTRY.set(String(sceneId), rendererFn);
}

export function hasSvgScene(sceneId) {
  return SCENE_REGISTRY.has(String(sceneId || ''));
}

export function listSvgScenes() {
  return [...SCENE_REGISTRY.keys()];
}

export function renderSvgScene(sceneId, tourData = {}) {
  const fn = SCENE_REGISTRY.get(String(sceneId || ''));
  if (!fn) return null;
  const out = fn(tourData) || {};
  return {
    html: String(out.html || ''),
    credit: String(out.credit || 'HistoryStep Documentary Graphics · Original Vector Diagram'),
    aspect: Number(out.aspect) > 0 ? Number(out.aspect) : 16 / 9,
  };
}

export function applySvgSceneStep(containerEl, step = 1) {
  if (!containerEl) return;
  const current = Number.isFinite(Number(step)) ? Number(step) : 0;
  containerEl.dataset.step = String(current);

  containerEl.querySelectorAll('[data-step-min]').forEach((el) => {
    const min = Number(el.dataset.stepMin);
    const hasMax = el.dataset.stepMax !== undefined && el.dataset.stepMax !== '';
    const max = hasMax ? Number(el.dataset.stepMax) : Infinity;
    const isShown = Number.isFinite(min) && current >= min && current <= max;
    const isPast = Number.isFinite(min) && current > min;
    el.classList.toggle('is-shown', isShown);
    el.classList.toggle('is-past', isPast);
  });

  containerEl.querySelectorAll('[data-step-focus]').forEach((el) => {
    const tokens = String(el.dataset.stepFocus || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    el.classList.toggle('is-focused', tokens.includes(String(current)));
  });
}

// Projected Natural Earth (world-atlas 50m) Germany & 1945–49 Zone Geometry
const GEO_DE_LEFT = "M202,458.1L197.3,455.1L192.7,452.1L191.2,452.1L184.4,452.8L184.2,452.5L183.1,450.8L182.1,450.3L181.5,450.6L181,451.1L180.3,450.9L177.2,448.3L176.1,447.9L174.3,448.3L172.3,449.7L171.4,451.4L171.6,452.5L172.7,452.9L175.5,452.6L175.9,452.9L176,453.5L175.7,454L173.4,454.5L172.8,455.2L172.1,455.4L171.7,455.5L169.4,454.7L165.8,454.7L163,456L158.4,456.5L152.2,456.2L149.9,455.3L148.5,454.7L147.5,452.1L147.8,448L149.3,442.6L149.7,438.6L149,436.2L149.9,432.3L152.4,427.3L153.9,421.9L154.8,416.3L156,412.6L158.3,410L163.8,402.8L164.3,402.3L164.1,398.6L162.6,398.1L160.4,397.1L154.9,395.8L149.8,395L147.4,393.9L145.4,391.2L144.1,391.1L141.6,392.1L138.5,392.8L136.3,392.2L134.8,392.3L134.1,392.9L133.7,392.4L133.1,390L131.9,389.4L130.1,388.9L128.9,389.1L128.2,390.2L127,391.1L125.8,390.8L122.4,385.4L121.5,384.1L121.2,383.1L120.4,381L118.2,379L116.2,378.4L115.2,378.6L115.3,376.1L116.1,372.4L116.8,370.5L117.9,369L119,367.9L119.2,365.9L119.1,364L117.8,363.7L114.6,362.3L112.7,360.9L111.3,359L109.6,356.5L108.8,354L108.7,351.4L109,350.3L109.1,349.5L110.6,345.6L115.7,341.9L115.2,338.4L115.1,336.1L113.8,334.7L111.3,334.1L110.7,333.2L110.4,332.1L112.2,330L110,328.2L109,326.4L105.9,324.1L105.5,323.3L107.1,316.6L105.9,314.7L104.6,313.7L102.9,313.2L102.1,312.2L101.9,311.2L102.2,310.5L104.1,310.7L104.7,310.1L109.3,306.1L109.5,305.4L108.9,304.9L108,304.7L107.8,303.9L107.8,302.7L110.3,297L111,294.6L111.1,292.9L111,291.2L109.6,288.5L108.2,286.4L108.2,284.6L107.2,283.7L104.4,279.1L104.4,277.3L105.9,276L108.2,275.1L109,274.4L110.3,273.9L113.9,275.2L115.5,276.4L116,276.1L117.3,274.9L119.9,275.1L126,272.6L126.9,271.4L127.6,270L127.7,269.5L125.3,267L125.2,266.1L125.5,265L126.2,264.3L127.6,263.6L129.1,262.6L132.5,259.5L133.6,256.8L134,253.9L134.1,251.6L133.1,249.9L132.2,248.8L130.9,249L128.5,248.9L126.2,247.9L124.9,246.4L124.6,244.9L125.2,244.1L125.4,243L125,241.9L125.2,241L126.2,240.3L133.5,240.3L134,239.5L134.5,235.3L136.2,228.9L138,225.3L138.3,223.8L138.2,215.3L138.5,210.9L137.2,208.8L134.6,206.6L135.1,201.9L136,198.3L138.7,193.8L140.8,192.6L150.3,191.8L160.6,192.2L164.9,198.9L163.4,202.4L165.8,204L167.1,203.4L168,200.4L168.6,197L169.5,196L172.7,198.6L173.9,200.2L173.9,205.7L175.1,198.3L174.2,193L174.8,188L176.2,185.3L177.3,183.6L184.9,185.4L193.4,184.5L196.5,186.5L203.7,196.3L206.1,197.9L209.1,198.4L205,196.3L196.2,184.4L193.7,182.9L189.6,182.5L187.1,181.2L185.5,179.4L185.1,177.8L185.2,165.6L183.6,163.8L181.7,163.2L180.5,164L178,164.1L177.5,161.3L178.1,159.2L183.1,157.8L186.4,155.9L186.6,152.6L184.4,150L182,145.2L179,140.6L178.7,135.4L183.8,135.4L185.1,135.7L192.8,138.2L194.6,139.9L197,140L201.3,138.3L204.6,137.7L205.8,138.7L207.5,139.1L207.9,139.1L208.1,139.9L212.1,141.2L213.7,143.2L215.6,146.2L215.8,150.6L213.4,153.7L211.5,155.7L218.9,155L219.7,156.8L220.8,158.7L224.8,157.3L235,163L241.2,160.3L242.7,160.1L244.1,164.7L242.5,169.4L237.1,174.3L238.4,177.4L240.1,178L245.2,177.4L253.3,180.4L254.9,179.5L261.5,172.5L264.1,171.1L272.7,169.9L274.3,167.3L277.7,164.6L280,161.7L285.4,155.9L290.9,157L294.2,158.1L297.8,158.6L301.1,164.7L309.2,171.2L316.8,170.7L319.5,176.9L320.6,184.6L323,187L325,188.6L331.2,190.2L331.4,190.3L331.5,191.4L331.9,195.2L332.4,198.3L335.7,210.8L335.6,213.9L335.5,214.7L334.4,219L332.3,222.5L329.6,224.6L328.1,226.8L327.8,229.3L331.3,233.6L338.3,239.8L341.2,245L339.9,249.4L339.4,252.6L340,254.7L341.1,256.3L342.9,257.5L343.5,259.4L343.3,261.9L343.5,263.7L344.8,265L344.7,265.5L344.1,267.3L343.3,270.5L342.8,272.8L340.7,276L341.4,278.8L343,281.9L344.1,283.6L344.5,285.1L343.7,288.7L344.1,289.7L349.1,292.3L349.8,293.5L350.3,296.1L352.1,301.5L350.6,308.4L349.3,312.2L346.6,318L346.4,318.6L346.1,319.3L345.2,320.4L344,320.5L342.3,319.8L341.1,318.8L341.4,316.2L340.6,316L339.6,314.5L339.2,312.8L338.1,312.1L334.3,311.3L333,310.9L332,311.3L331.3,312.4L331.7,313.5L332.5,314.6L334.6,316.2L334.4,316.9L329.8,318.5L326.9,320.2L324.3,321.1L321.5,322.8L316.1,324.8L312.2,325.3L311.4,325.8L309.9,329.1L308.9,329.7L307.9,329.4L307.3,328.8L306.3,329.3L305.4,330.4L304.3,330.9L303.5,330.8L301.9,333.7L297.4,334.5L296.9,336L296,337.7L295.5,338.1L293.4,337.4L290.5,337L289,338L287,338.5L284.6,338.7L282.1,340.5L279.4,343.8L278,346.7L277.3,347.7L276,345.1L274.4,343.1L273.3,342.2L272.3,342.2L272.1,342.6L272.1,344L273.1,346.4L274.4,348L274.6,349.1L275.4,351.3L277.3,353.7L280.2,355.5L282.2,357.3L283.7,359.9L283.7,360.7L283.3,361.7L282.6,362.6L282,364L280.3,366.5L280.8,367.6L282.2,369L283.4,370.7L284.8,373.4L286.9,378.2L288.3,380.2L290.1,382.3L291.9,383.8L294.7,383.7L297.6,386.7L300.9,390.9L303.2,392.9L304.9,393.4L306.3,395L307.5,397.2L307.9,398.5L309,399.4L312,399.2L315.7,402.7L318,405.2L319.3,407.2L319,408L318.8,410.5L318.8,413.3L318.5,414.6L316.8,416.5L315.9,416.9L315.4,417.3L310.3,414.8L309.9,415.3L309.5,415.6L308.1,422.6L307.3,423.9L305.8,425.2L302.8,426.4L300.9,426.9L299.2,427.5L294.2,430.4L291.9,432.2L290.4,434.4L290.4,435.7L292.9,439.4L295.7,443.2L295.7,446.6L294.5,449.1L294.2,450.1L295.1,450.5L296.6,450.6L297.9,451L298.5,452.8L298.3,455.9L297.8,458.8L297.4,459.9L296.1,460.1L293.7,458.8L291.8,457.3L291,456.5L291,455.5L291.4,454.7L290.7,453.4L288.4,452.2L285.9,452.8L284,453.6L282.9,453.6L281.6,452.4L279.6,451.4L277,450.9L275.4,450.2L275,450.6L275.2,453.1L274.7,454.3L261.9,455.7L258,457.1L255.2,458.8L253.1,459.6L252.6,460.7L250.5,462.1L248.1,462.5L247.6,462.1L246.1,462.8L243.5,463.4L241.9,463.2L241.1,462.1L239.5,460.3L238.8,459L238.9,458.3L235.3,458.1L233,457.1L228.2,457.4L227,457L226.8,457.4L226,462.4L225.1,464.5L223.6,466.6L221.6,467.8L220,468L220.1,466.5L220.5,464.6L219.3,464.2L217.7,463.9L216.9,463.4L217.1,462L216.7,461.1L216,460.2L214.2,458.9L210.7,457L208.2,456L207.2,457L205.5,458.1L202.7,457.7ZM316.4,159.9L317.1,163.1L316.3,164.7L313.3,162.1L310.1,162.1L308.3,166.2L307,166.4L302.1,162.6L301.5,160.8L301.3,159.3L301.9,154L301.8,152.4L303.3,150.6L303.5,147.9L306.2,145.1L308.5,145.1L309.3,147.4L310.4,149L314.3,150.8L314.9,151.6L315.3,152.8L313.5,155L312.9,156.1L313.5,158ZM330.1,180.1L329.7,181.6L330.2,183.8L329,183.7L325.6,184.1L322.3,183.4L321.6,180.7L322.2,177.9L320.8,176.2L319.5,175L319.4,173.5L319.5,171.9L325.4,176.2ZM250.1,158.3L245.9,158.4L244.3,156.5L242.6,156L243.5,153.7L244.7,152.8L248.7,154.4L250,157.3ZM168.8,140.9L168.2,141.9L168.5,135.1L171.4,128L172.7,128.2L171.4,130.1L171,131.4L170.5,134.1L170.7,135.5L177.6,135.9L176.8,137.2L169.9,138ZM176.4,144.4L175.4,145.6L172.8,145.4L171.3,144.3L171.8,143.2L173.2,142.3L174.3,142.1L176.1,142.7Z";
const GEO_IGB_LEFT = "M239.3,179.2 L235.5,192.6 L232.8,206.9 L251.9,221.5 L241,238.2 L242.9,258.4 L232.8,275.3 L221,289.4 L212.8,304.7 L214.5,320.3 L218.3,335 L232,342.7 L251.9,338.4 L269.1,341.8";
const GEO_SOV_LEFT = "M239.3,179.2 L235.5,192.6 L232.8,206.9 L251.9,221.5 L241,238.2 L242.9,258.4 L232.8,275.3 L221,289.4 L212.8,304.7 L214.5,320.3 L218.3,335 L232,342.7 L251.9,338.4 L269.1,341.8 L279.2,344.8 L293.7,337.5 L316.7,323.8 L345.6,318.1 L352.7,308.2 L342.9,286.3 L342.3,265.1 L337.4,246.3 L329.2,226 L335.8,205.5 L330.3,180.1 L309.3,158.2 L286.1,155.4 L266.9,169.4 L239.3,179.2 Z";
const GEO_BRI_LEFT = "M171.3,134.6 L200,137.9 L220.5,156.8 L239.3,179.2 L235.5,192.6 L232.8,206.9 L251.9,221.5 L241,238.2 L242.9,258.4 L232.8,275.3 L207.4,297.3 L183.6,297.3 L164.5,314.7 L148.1,324.6 L118,333.2 L106.3,323.3 L109.8,295.1 L127.6,273.1 L137.2,237.3 L138.5,200.9 L171.3,134.6 Z";
const GEO_US_LEFT = "M221,289.4 L212.8,304.7 L214.5,320.3 L218.3,335 L232,342.7 L251.9,338.4 L269.1,341.8 L279.2,344.8 L298.4,376.6 L319.9,407.1 L308.5,430.6 L294.3,459.9 L256,463.9 L219.1,467.2 L204.1,457.1 L202.7,434.7 L176.8,413.3 L165.3,396.7 L171.9,375.8 L157.1,355.5 L148.1,324.6 L164.5,314.7 L183.6,297.3 L207.4,297.3 L221,289.4 Z";
const GEO_FR_LEFT = "M106.3,323.3 L118,333.2 L148.1,324.6 L157.1,355.5 L171.9,375.8 L165.3,396.7 L176.8,413.3 L202.7,434.7 L204.1,457.1 L186.3,452.6 L149.2,455.8 L154.4,421.5 L164.5,397.5 L129.8,390 L115.6,377.9 L109,351.2 L106.3,323.3 Z";
const PTS_LEFT = {"berlin":[308,245.4],"helmstedt":[242.6,258.4],"hamburg":[215,198.6],"hanover":[207.6,252.1],"frankfurt":[179,350.8]};

const GEO_DE_CENTER = "M454.1,455.8L449.3,452.6L444.5,449.6L442.9,449.6L435.9,450.2L435.7,449.9L434.6,448.2L433.5,447.7L432.9,448L432.3,448.5L431.6,448.3L428.5,445.6L427.3,445.2L425.4,445.6L423.4,447L422.5,448.9L422.7,449.9L423.8,450.4L426.6,450.1L427.1,450.4L427.2,451L426.8,451.6L424.5,452.1L423.9,452.7L423.2,452.9L422.8,453L420.3,452.3L416.7,452.3L413.7,453.6L408.9,454.1L402.5,453.8L400.2,452.9L398.7,452.3L397.7,449.5L398,445.3L399.6,439.7L400,435.6L399.3,433L400.2,429.1L402.7,423.8L404.3,418.3L405.3,412.5L406.5,408.7L408.8,406L414.5,398.5L415,397.9L414.8,394.2L413.3,393.7L411.1,392.6L405.4,391.2L400.1,390.4L397.6,389.3L395.5,386.5L394.2,386.4L391.6,387.5L388.4,388.1L386.1,387.5L384.6,387.7L383.8,388.2L383.4,387.8L382.8,385.3L381.5,384.6L379.7,384.1L378.5,384.3L377.7,385.5L376.4,386.4L375.2,386.1L371.7,380.5L370.7,379.2L370.4,378.1L369.6,375.9L367.4,373.9L365.2,373.2L364.2,373.5L364.3,370.8L365.1,367L366,365.1L367.1,363.5L368.2,362.3L368.4,360.3L368.3,358.4L367,358.1L363.6,356.6L361.7,355.1L360.3,353.2L358.4,350.6L357.6,348L357.5,345.3L357.8,344.2L357.9,343.3L359.4,339.3L364.7,335.5L364.2,331.8L364.1,329.5L362.8,328L360.3,327.4L359.5,326.4L359.2,325.3L361.2,323.1L358.8,321.2L357.8,319.4L354.7,317L354.2,316.2L355.9,309.3L354.7,307.2L353.2,306.2L351.5,305.8L350.7,304.7L350.5,303.7L350.8,303L352.7,303.2L353.3,302.5L358.1,298.4L358.3,297.6L357.7,297.2L356.8,296.9L356.6,296.1L356.6,294.9L359.1,289L360,286.5L360.1,284.7L360,282.9L358.4,280.2L357,278L357,276.1L356,275.2L353,270.4L353,268.6L354.7,267.2L357,266.3L357.8,265.5L359.1,265L362.9,266.4L364.5,267.7L365,267.3L366.5,266.1L369.1,266.3L375.4,263.7L376.3,262.4L377.1,261.1L377.2,260.5L374.7,258L374.6,257L374.9,255.9L375.6,255.1L377.1,254.4L378.7,253.3L382.1,250.1L383.3,247.3L383.7,244.3L383.8,242L382.8,240.2L381.8,239.1L380.5,239.3L378,239.2L375.6,238.1L374.3,236.5L374,235.1L374.6,234.2L374.8,233.1L374.4,231.9L374.6,231L375.6,230.2L383.2,230.3L383.7,229.4L384.2,225L386,218.5L387.9,214.7L388.2,213.2L388.1,204.3L388.4,199.8L387,197.7L384.3,195.4L384.9,190.5L385.8,186.8L388.6,182.1L390.8,180.8L400.6,180.1L411.3,180.4L415.8,187.4L414.1,191L416.7,192.7L418,192.1L418.9,189L419.5,185.5L420.4,184.4L423.8,187.1L425,188.8L425,194.5L426.2,186.8L425.3,181.3L425.9,176.1L427.4,173.3L428.6,171.5L436.4,173.5L445.2,172.5L448.4,174.5L455.9,184.7L458.3,186.4L461.5,186.9L457.2,184.7L448.1,172.4L445.5,170.8L441.3,170.4L438.7,169.1L437,167.2L436.6,165.5L436.7,153L435.1,151.1L433.1,150.4L431.8,151.3L429.3,151.4L428.8,148.5L429.4,146.3L434.6,144.9L437.9,142.9L438.2,139.5L435.9,136.8L433.4,131.8L430.3,127.1L430,121.6L435.3,121.7L436.6,122L444.6,124.5L446.5,126.3L448.9,126.4L453.4,124.7L456.8,124L458,125L459.8,125.5L460.2,125.5L460.5,126.3L464.5,127.7L466.3,129.7L468.2,132.9L468.4,137.4L465.9,140.7L463.9,142.7L471.7,141.9L472.5,143.8L473.6,145.8L477.8,144.4L488.2,150.3L494.7,147.4L496.3,147.2L497.7,152L496.1,156.8L490.5,161.9L491.8,165.1L493.5,165.8L498.8,165.1L507.2,168.2L508.9,167.3L515.7,160.1L518.4,158.6L527.3,157.4L529,154.6L532.5,151.9L534.9,148.8L540.5,142.9L546.2,144L549.5,145.1L553.3,145.7L556.7,152L565.1,158.8L573,158.2L575.7,164.6L576.9,172.6L579.4,175.1L581.4,176.7L587.8,178.4L588,178.5L588.2,179.6L588.6,183.6L589.2,186.8L592.5,199.7L592.4,202.9L592.3,203.8L591.2,208.2L589.1,211.9L586.2,214L584.7,216.3L584.4,218.9L587.9,223.3L595.3,229.7L598.2,235.2L596.9,239.7L596.4,243L597,245.1L598.1,246.8L599.9,248L600.7,250L600.4,252.7L600.7,254.5L602,255.8L601.9,256.4L601.3,258.2L600.4,261.5L599.8,263.9L597.7,267.3L598.4,270.1L600,273.4L601.3,275L601.7,276.6L600.9,280.4L601.3,281.4L606.4,284.1L607.2,285.4L607.7,288L609.5,293.6L608,300.8L606.7,304.7L603.8,310.7L603.6,311.4L603.3,312.1L602.4,313.2L601.2,313.3L599.3,312.5L598.1,311.5L598.4,308.9L597.6,308.6L596.6,307.1L596.2,305.3L595.1,304.6L591.1,303.8L589.8,303.3L588.7,303.7L587.9,304.9L588.4,306.1L589.3,307.2L591.4,308.9L591.2,309.6L586.4,311.2L583.5,313L580.7,313.9L577.9,315.7L572.3,317.7L568.2,318.3L567.4,318.7L565.8,322.2L564.8,322.9L563.8,322.5L563.1,321.9L562.1,322.4L561.2,323.5L560,324L559.2,323.9L557.6,326.9L552.9,327.8L552.4,329.3L551.5,331.1L550.9,331.5L548.7,330.8L545.8,330.4L544.1,331.4L542.1,332L539.7,332.1L537,334L534.3,337.4L532.8,340.4L532,341.5L530.7,338.7L529.1,336.7L528,335.7L526.9,335.7L526.7,336.2L526.7,337.7L527.8,340.1L529.1,341.7L529.3,342.9L530.1,345.2L532,347.6L535.1,349.5L537.1,351.4L538.7,354.1L538.7,354.9L538.2,355.9L537.5,356.9L536.9,358.3L535.2,361L535.7,362.1L537.1,363.5L538.3,365.3L539.9,368.1L542,373.1L543.4,375.1L545.4,377.2L547.2,378.8L550.1,378.7L553.1,381.8L556.5,386.2L558.9,388.2L560.6,388.8L562.1,390.5L563.3,392.7L563.8,394L564.9,394.9L568,394.8L571.8,398.4L574.2,401L575.5,403.1L575.2,403.9L575,406.5L575,409.3L574.7,410.7L573,412.7L572,413.1L571.5,413.5L566.2,411L565.8,411.4L565.4,411.7L564,419L563.1,420.4L561.6,421.7L558.5,423L556.5,423.5L554.7,424.1L549.5,427.1L547.2,428.9L545.7,431.2L545.7,432.5L548.2,436.3L551.2,440.4L551.2,443.8L549.9,446.4L549.5,447.5L550.5,447.8L552.1,448L553.4,448.4L554,450.2L553.8,453.4L553.3,456.4L552.9,457.7L551.6,457.8L549,456.5L547.1,455L546.3,454.1L546.3,453L546.7,452.3L546,450.9L543.5,449.7L541,450.2L539.1,451L537.8,451L536.5,449.8L534.5,448.9L531.7,448.3L530.1,447.6L529.7,448L529.9,450.6L529.4,451.8L516.1,453.3L512.1,454.7L509.2,456.5L507,457.3L506.5,458.5L504.3,459.9L501.9,460.3L501.3,459.9L499.8,460.6L497.1,461.2L495.4,461L494.6,459.8L492.9,458L492.2,456.7L492.3,455.9L488.6,455.8L486.2,454.8L481.2,455L480,454.6L479.8,455L479,460.2L478.1,462.4L476.4,464.6L474.4,465.8L472.8,466L472.9,464.4L473.3,462.5L472.1,462L470.3,461.8L469.5,461.2L469.7,459.8L469.3,458.9L468.6,457.9L466.8,456.6L463.1,454.6L460.6,453.6L459.5,454.6L457.7,455.7L454.9,455.3ZM572.6,147.1L573.3,150.4L572.5,152L569.3,149.3L566,149.3L564.2,153.6L562.8,153.7L557.8,149.9L557.1,147.9L556.9,146.4L557.6,140.9L557.5,139.2L559,137.4L559.2,134.6L562,131.8L564.4,131.7L565.2,134L566.3,135.7L570.4,137.6L571,138.5L571.4,139.6L569.5,141.9L568.9,143.1L569.5,145ZM586.7,168L586.3,169.5L586.8,171.8L585.6,171.6L582.1,172.1L578.7,171.4L578,168.5L578.6,165.7L577.1,163.9L575.8,162.7L575.6,161.1L575.8,159.4L581.8,163.9ZM503.9,145.4L499.6,145.5L497.9,143.5L496.2,143L497.1,140.6L498.3,139.7L502.5,141.3L503.8,144.4ZM419.7,127.3L419.1,128.4L419.4,121.4L422.5,114L423.8,114.2L422.5,116.1L422.1,117.5L421.6,120.3L421.8,121.8L428.9,122.2L428.1,123.5L420.8,124.3ZM427.7,131L426.5,132.2L423.9,132L422.4,130.9L422.9,129.7L424.3,128.8L425.4,128.6L427.3,129.2Z";
const GEO_IGB_CENTER = "M492.8,167 L488.8,180.9 L486,195.7 L505.8,210.8 L494.5,228.1 L496.5,249 L486,266.5 L473.8,281.1 L465.3,296.9 L467,313.1 L471,328.3 L485.1,336.3 L505.8,331.8 L523.6,335.4";
const GEO_SOV_CENTER = "M492.8,167 L488.8,180.9 L486,195.7 L505.8,210.8 L494.5,228.1 L496.5,249 L486,266.5 L473.8,281.1 L465.3,296.9 L467,313.1 L471,328.3 L485.1,336.3 L505.8,331.8 L523.6,335.4 L534.1,338.5 L549.1,330.9 L572.8,316.7 L602.8,310.9 L610.2,300.5 L600,277.9 L599.4,255.9 L594.3,236.5 L585.8,215.5 L592.6,194.2 L587,168 L565.2,145.3 L541.1,142.3 L521.3,156.9 L492.8,167 Z";
const GEO_WEST_CENTER = "M523.6,335.4 L505.8,331.8 L485.1,336.3 L471,328.3 L467,313.1 L465.3,296.9 L473.8,281.1 L486,266.5 L496.5,249 L494.5,228.1 L505.8,210.8 L486,195.7 L488.8,180.9 L492.8,167 L422.3,120.8 L355,316.2 L399.4,453.4 L576.2,402.9 L523.6,335.4 Z";
const PT_BERLIN_CENTER = [563.9,235.6];

function svgShell(label, title, subtitle, inner, ariaLabel) {
  return `
    <svg viewBox="0 0 960 540" role="img" aria-label="${ariaLabel}">
      <defs>
        <linearGradient id="siDocBg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#0f172a"/>
          <stop offset="100%" stop-color="#070c17"/>
        </linearGradient>
        <clipPath id="siDeLeftClip"><path d="${GEO_DE_LEFT}"/></clipPath>
        <clipPath id="siDeCenterClip"><path d="${GEO_DE_CENTER}"/></clipPath>
        <radialGradient id="siGoldGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#f5c85c" stop-opacity="0.62"/>
          <stop offset="100%" stop-color="#f5c85c" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="siSoil" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#3f3328"/>
          <stop offset="100%" stop-color="#1e1812"/>
        </linearGradient>
        <linearGradient id="siLightCone" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#fef08a" stop-opacity="0.42"/>
          <stop offset="100%" stop-color="#fef08a" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <rect width="960" height="540" rx="12" fill="url(#siDocBg)"/>
      <rect x="0.5" y="0.5" width="959" height="539" rx="12" fill="none" stroke="#1e293b"/>
      <text x="42" y="38" fill="#fde68a" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="800" letter-spacing="1.6">${label}</text>
      <text x="42" y="66" fill="#f8fafc" font-family="Outfit, Inter, sans-serif" font-size="22.5" font-weight="700">${title}</text>
      <text x="918" y="66" text-anchor="end" fill="#94a3b8" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="600">${subtitle}</text>
      <line x1="42" y1="84" x2="918" y2="84" stroke="#1e293b" stroke-width="1"/>
      ${inner}
    </svg>
  `;
}

/* 1. BERLIN RUSSIAN DOLL (1945: Germany -> 4 Zones -> 160 km Berlin -> 4 Sectors) */
registerSvgScene('berlin_russian_doll', () => ({
  aspect: 16 / 9,
  credit: 'HistoryStep Documentary Graphics · Natural Earth / d3-geo Vector Diagram',
  html: svgShell(
    'EXPLAINER DIAGRAM · JULY 1945',
    'The "Russian Doll" Division: Germany &amp; Berlin',
    '4 Occupation Zones → 4 City Sectors',
    `
      <!-- Step 1: Neutral Defeated Germany -->
      <g data-step-min="1">
        <text x="228" y="114" text-anchor="middle" fill="#94a3b8" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800" letter-spacing="1.4">GERMANY · 1945</text>
        <path d="${GEO_DE_LEFT}" fill="#1e293b" stroke="#64748b" stroke-width="2"/>
      </g>

      <!-- Step 2: Western Zones (UK, FR, US) -->
      <g data-step-min="2" clip-path="url(#siDeLeftClip)">
        <path d="${GEO_BRI_LEFT}" fill="rgba(14,116,144,0.48)" stroke="#38bdf8" stroke-width="1.6"/>
        <path d="${GEO_FR_LEFT}" fill="rgba(99,102,241,0.46)" stroke="#a5b4fc" stroke-width="1.6"/>
        <path d="${GEO_US_LEFT}" fill="rgba(217,119,6,0.44)" stroke="#fbbf24" stroke-width="1.6"/>
      </g>
      <g data-step-min="2">
        <text x="174" y="230" text-anchor="middle" fill="#bae6fd" font-family="Inter, system-ui, sans-serif" font-size="12" font-weight="800">BRITISH</text>
        <text x="174" y="245" text-anchor="middle" fill="#7dd3fc" font-family="Inter, system-ui, sans-serif" font-size="9.5" font-weight="700">Zone</text>
        <text x="148" y="382" text-anchor="middle" fill="#e0e7ff" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="800">FRENCH</text>
        <text x="224" y="392" text-anchor="middle" fill="#fef3c7" font-family="Inter, system-ui, sans-serif" font-size="12" font-weight="800">AMERICAN</text>
        <rect x="64" y="484" width="212" height="30" rx="15" fill="rgba(14,116,144,0.22)" stroke="#38bdf8" stroke-width="1.2"/>
        <text x="170" y="503" text-anchor="middle" fill="#bae6fd" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700">3 Western Democracies</text>
      </g>

      <!-- Step 3: Soviet Zone (Communist Moscow) -->
      <g data-step-min="3" clip-path="url(#siDeLeftClip)">
        <path d="${GEO_SOV_LEFT}" fill="rgba(185,28,28,0.52)" stroke="#f87171" stroke-width="1.8"/>
        <path d="${GEO_IGB_LEFT}" fill="none" stroke="#fecaca" stroke-width="2.4" stroke-dasharray="6 4"/>
      </g>
      <g data-step-min="3">
        <text x="292" y="298" text-anchor="middle" fill="#fecaca" font-family="Inter, system-ui, sans-serif" font-size="12.5" font-weight="800">SOVIET</text>
        <text x="292" y="314" text-anchor="middle" fill="#fca5a5" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="700">Zone</text>
        <rect x="288" y="484" width="184" height="30" rx="15" fill="rgba(185,28,28,0.24)" stroke="#f87171" stroke-width="1.2"/>
        <text x="380" y="503" text-anchor="middle" fill="#fecaca" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700">Communist Moscow</text>
      </g>

      <!-- Step 4: Berlin 160 km inside Soviet Zone + Ruler -->
      <g data-step-min="4">
        <circle cx="${PTS_LEFT.berlin[0]}" cy="${PTS_LEFT.berlin[1]}" r="26" fill="url(#siGoldGlow)"/>
        <circle cx="${PTS_LEFT.berlin[0]}" cy="${PTS_LEFT.berlin[1]}" r="12" fill="rgba(245,200,92,0.26)" stroke="#f5c85c" stroke-width="2.2"/>
        <circle cx="${PTS_LEFT.berlin[0]}" cy="${PTS_LEFT.berlin[1]}" r="4.5" fill="#fde68a"/>
        <line class="si-svg-draw" pathLength="100" data-step-min="4" x1="${PTS_LEFT.helmstedt[0]}" y1="${PTS_LEFT.helmstedt[1]}" x2="${PTS_LEFT.berlin[0]}" y2="${PTS_LEFT.berlin[1]}" stroke="#fde68a" stroke-width="2.4" stroke-dasharray="100"/>
        <rect x="252" y="198" width="106" height="24" rx="12" fill="#0b1220" stroke="#f5c85c" stroke-width="1.4"/>
        <text x="305" y="214" text-anchor="middle" fill="#fde68a" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="800">BERLIN · 160 km</text>
      </g>

      <!-- Step 5: Magnifier opens 4 Sectors Inside Berlin -->
      <g data-step-min="5">
        <path class="si-svg-draw" pathLength="100" data-step-min="5" d="M ${PTS_LEFT.berlin[0] + 12} ${PTS_LEFT.berlin[1] - 4} L 534 142 M ${PTS_LEFT.berlin[0] + 12} ${PTS_LEFT.berlin[1] + 4} L 534 452" fill="none" stroke="#f5c85c" stroke-width="1.8" stroke-dasharray="100" opacity="0.85"/>
        <text x="720" y="114" text-anchor="middle" fill="#fde68a" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="800" letter-spacing="1.4">INSIDE BERLIN · 4 SECTORS</text>

        <rect x="536" y="130" width="372" height="332" rx="20" fill="#0c1526" stroke="#f5c85c" stroke-width="2.4"/>
        <!-- West Berlin 3 sectors -->
        <rect x="550" y="144" width="166" height="96" rx="10" fill="rgba(99,102,241,0.36)" stroke="#a5b4fc" stroke-width="1.5"/>
        <text x="633" y="190" text-anchor="middle" fill="#e0e7ff" font-family="Inter, system-ui, sans-serif" font-size="14" font-weight="800">FRENCH</text>
        <text x="633" y="208" text-anchor="middle" fill="#c7d2fe" font-family="Inter, system-ui, sans-serif" font-size="10.5">Sector (NW)</text>

        <rect x="550" y="248" width="166" height="96" rx="10" fill="rgba(14,116,144,0.38)" stroke="#38bdf8" stroke-width="1.5"/>
        <text x="633" y="294" text-anchor="middle" fill="#bae6fd" font-family="Inter, system-ui, sans-serif" font-size="14" font-weight="800">BRITISH</text>
        <text x="633" y="312" text-anchor="middle" fill="#7dd3fc" font-family="Inter, system-ui, sans-serif" font-size="10.5">Sector (West)</text>

        <rect x="550" y="352" width="166" height="96" rx="10" fill="rgba(217,119,6,0.36)" stroke="#fbbf24" stroke-width="1.5"/>
        <text x="633" y="398" text-anchor="middle" fill="#fef3c7" font-family="Inter, system-ui, sans-serif" font-size="14" font-weight="800">AMERICAN</text>
        <text x="633" y="416" text-anchor="middle" fill="#fde68a" font-family="Inter, system-ui, sans-serif" font-size="10.5">Sector (SW)</text>

        <!-- Soviet sector -->
        <rect x="728" y="144" width="166" height="304" rx="10" fill="rgba(185,28,28,0.44)" stroke="#f87171" stroke-width="1.8"/>
        <text x="811" y="292" text-anchor="middle" fill="#fecaca" font-family="Inter, system-ui, sans-serif" font-size="15" font-weight="800">SOVIET</text>
        <text x="811" y="312" text-anchor="middle" fill="#fca5a5" font-family="Inter, system-ui, sans-serif" font-size="11">Sector (East Berlin)</text>

        <!-- Dashed open border -->
        <line x1="722" y1="142" x2="722" y2="450" stroke="#f8fafc" stroke-width="2" stroke-dasharray="6 5"/>
        <rect x="596" y="484" width="252" height="30" rx="15" fill="rgba(16,185,129,0.18)" stroke="#34d399" stroke-width="1.3"/>
        <text x="722" y="503" text-anchor="middle" fill="#a7f3d0" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800">OPEN BORDER · NO WALL (1945–1961)</text>
      </g>
    `,
    'Animated diagram showing Germany splitting into four occupation zones in 1945 and Berlin 160 km inside the Soviet Zone splitting into four open sectors',
  ),
}));

/* 2. JUNE 1948 BLOCKADE & AIRLIFT */
registerSvgScene('berlin_blockade_airlift', () => ({
  aspect: 16 / 9,
  credit: 'HistoryStep Documentary Graphics · Natural Earth / d3-geo Vector Diagram',
  html: svgShell(
    'EXPLAINER DIAGRAM · JUNE 1948 – MAY 1949',
    'Stalin\'s Blockade &amp; The Berlin Airlift',
    'No Berlin Wall Yet — Lifeline in the Sky',
    `
      <!-- Permanent Base Map (Left) -->
      <path d="${GEO_DE_LEFT}" fill="#1e293b" stroke="#475569" stroke-width="1.8"/>
      <g clip-path="url(#siDeLeftClip)">
        <path d="${GEO_BRI_LEFT}" fill="rgba(14,116,144,0.28)"/>
        <path d="${GEO_FR_LEFT}" fill="rgba(99,102,241,0.26)"/>
        <path d="${GEO_US_LEFT}" fill="rgba(217,119,6,0.26)"/>
        <path d="${GEO_SOV_LEFT}" fill="rgba(185,28,28,0.42)"/>
        <path d="${GEO_IGB_LEFT}" fill="none" stroke="#f87171" stroke-width="2.4" stroke-dasharray="6 4"/>
      </g>
      <circle cx="${PTS_LEFT.berlin[0]}" cy="${PTS_LEFT.berlin[1]}" r="9" fill="#0b1220" stroke="#f5c85c" stroke-width="2.4"/>
      <circle cx="${PTS_LEFT.berlin[0]}" cy="${PTS_LEFT.berlin[1]}" r="3.5" fill="#fde68a"/>
      <text x="${PTS_LEFT.berlin[0] + 14}" y="${PTS_LEFT.berlin[1] + 4}" fill="#fde68a" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800">West Berlin</text>
      <text x="158" y="395" text-anchor="middle" fill="#cbd5e1" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700">Western Zones</text>
      <text x="302" y="318" text-anchor="middle" fill="#fca5a5" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="700">Soviet Zone</text>

      <!-- Step 1: Land & Canal Supply Links Open -->
      <g data-step-min="1">
        <path d="M 192 256 L ${PTS_LEFT.berlin[0] - 8} ${PTS_LEFT.berlin[1]}" fill="none" stroke="#34d399" stroke-width="3"/>
        <path d="M 188 286 L ${PTS_LEFT.berlin[0] - 8} ${PTS_LEFT.berlin[1] + 4}" fill="none" stroke="#38bdf8" stroke-width="2.5"/>
        <path d="M 196 226 L ${PTS_LEFT.berlin[0] - 8} ${PTS_LEFT.berlin[1] - 4}" fill="none" stroke="#cbd5e1" stroke-width="2.5"/>
        <rect x="466" y="132" width="438" height="72" rx="12" fill="rgba(16,185,129,0.14)" stroke="#34d399" stroke-width="1.4"/>
        <text x="488" y="160" fill="#6ee7b7" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800" letter-spacing="1">BEFORE 24 JUNE 1948</text>
        <text x="488" y="184" fill="#f8fafc" font-family="Inter, system-ui, sans-serif" font-size="14" font-weight="700">Roads, railways &amp; canals kept West Berlin supplied.</text>
      </g>

      <!-- Step 2: Blockade Bars Snap Shut! -->
      <g data-step-min="2">
        <g transform="translate(${PTS_LEFT.helmstedt[0]}, ${PTS_LEFT.helmstedt[1] - 8})">
          <rect x="-5" y="-26" width="10" height="58" rx="3" fill="#ef4444" stroke="#ffffff" stroke-width="1.4"/>
          <circle cx="0" cy="-36" r="11" fill="#dc2626" stroke="#ffffff" stroke-width="1.5"/>
          <text x="0" y="-32" text-anchor="middle" fill="#ffffff" font-family="Inter, system-ui, sans-serif" font-size="13" font-weight="900">✕</text>
        </g>
        <rect x="466" y="218" width="438" height="82" rx="12" fill="rgba(220,38,38,0.18)" stroke="#f87171" stroke-width="1.6"/>
        <text x="488" y="246" fill="#fca5a5" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800" letter-spacing="1">24 JUNE 1948 · STALIN'S BLOCKADE</text>
        <text x="488" y="270" fill="#ffffff" font-family="Inter, system-ui, sans-serif" font-size="14" font-weight="700">All land &amp; water routes cut. 2.2M trapped.</text>
        <text x="488" y="288" fill="#fecaca" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="600">Only ~36 days of food &amp; 45 days of coal remained.</text>
      </g>

      <!-- Step 3: Three 32 km Allied Air Corridors Draw In! -->
      <g data-step-min="3">
        <path class="si-svg-draw" pathLength="100" data-step-min="3" d="M ${PTS_LEFT.hamburg[0]} ${PTS_LEFT.hamburg[1]} L ${PTS_LEFT.berlin[0]} ${PTS_LEFT.berlin[1]}" fill="none" stroke="#f5c85c" stroke-width="11" stroke-linecap="round" opacity="0.34"/>
        <path class="si-svg-draw" pathLength="100" data-step-min="3" d="M ${PTS_LEFT.hanover[0]} ${PTS_LEFT.hanover[1]} L ${PTS_LEFT.berlin[0]} ${PTS_LEFT.berlin[1]}" fill="none" stroke="#f5c85c" stroke-width="11" stroke-linecap="round" opacity="0.34"/>
        <path class="si-svg-draw" pathLength="100" data-step-min="3" d="M ${PTS_LEFT.frankfurt[0]} ${PTS_LEFT.frankfurt[1]} L ${PTS_LEFT.berlin[0]} ${PTS_LEFT.berlin[1]}" fill="none" stroke="#f5c85c" stroke-width="11" stroke-linecap="round" opacity="0.34"/>
        <path class="si-svg-draw" pathLength="100" data-step-min="3" d="M ${PTS_LEFT.hamburg[0]} ${PTS_LEFT.hamburg[1]} L ${PTS_LEFT.berlin[0]} ${PTS_LEFT.berlin[1]} M ${PTS_LEFT.hanover[0]} ${PTS_LEFT.hanover[1]} L ${PTS_LEFT.berlin[0]} ${PTS_LEFT.berlin[1]} M ${PTS_LEFT.frankfurt[0]} ${PTS_LEFT.frankfurt[1]} L ${PTS_LEFT.berlin[0]} ${PTS_LEFT.berlin[1]}" fill="none" stroke="#fde68a" stroke-width="2" stroke-dasharray="100"/>

        <circle cx="${PTS_LEFT.hamburg[0]}" cy="${PTS_LEFT.hamburg[1]}" r="4.5" fill="#fde68a" stroke="#0b1220" stroke-width="1.5"/>
        <text x="${PTS_LEFT.hamburg[0] - 8}" y="${PTS_LEFT.hamburg[1] - 8}" text-anchor="end" fill="#fde68a" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="800">Hamburg</text>
        <circle cx="${PTS_LEFT.hanover[0]}" cy="${PTS_LEFT.hanover[1]}" r="4.5" fill="#fde68a" stroke="#0b1220" stroke-width="1.5"/>
        <text x="${PTS_LEFT.hanover[0] - 8}" y="${PTS_LEFT.hanover[1] + 4}" text-anchor="end" fill="#fde68a" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="800">Hanover</text>
        <circle cx="${PTS_LEFT.frankfurt[0]}" cy="${PTS_LEFT.frankfurt[1]}" r="4.5" fill="#fde68a" stroke="#0b1220" stroke-width="1.5"/>
        <text x="${PTS_LEFT.frankfurt[0] - 8}" y="${PTS_LEFT.frankfurt[1] + 5}" text-anchor="end" fill="#fde68a" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="800">Frankfurt</text>

        <rect x="466" y="314" width="438" height="72" rx="12" fill="rgba(245,200,92,0.14)" stroke="#f5c85c" stroke-width="1.5"/>
        <text x="488" y="342" fill="#fde68a" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800" letter-spacing="1">26 JUNE 1948 · THE ALLIED AIRBRIDGE</text>
        <text x="488" y="366" fill="#ffffff" font-family="Inter, system-ui, sans-serif" font-size="13.5" font-weight="700">3 × 32 km air corridors → Tegel, Gatow &amp; Tempelhof</text>
      </g>

      <!-- Step 4: Scale Stat Telemetry Bar -->
      <g data-step-min="4">
        <rect x="466" y="404" width="438" height="82" rx="12" fill="#0d1628" stroke="#f5c85c" stroke-width="1.6"/>
        <text x="536" y="438" text-anchor="middle" fill="#fde68a" font-family="Outfit, Inter, sans-serif" font-size="22" font-weight="800">277,000+</text>
        <text x="536" y="460" text-anchor="middle" fill="#cbd5e1" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700">Total Flights</text>
        <line x1="612" y1="420" x2="612" y2="472" stroke="#1e293b"/>
        <text x="685" y="438" text-anchor="middle" fill="#fde68a" font-family="Outfit, Inter, sans-serif" font-size="22" font-weight="800">2.3M t</text>
        <text x="685" y="460" text-anchor="middle" fill="#cbd5e1" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700">Coal, Food &amp; Aid</text>
        <line x1="758" y1="420" x2="758" y2="472" stroke="#1e293b"/>
        <text x="831" y="438" text-anchor="middle" fill="#fde68a" font-family="Outfit, Inter, sans-serif" font-size="22" font-weight="800">90 sec</text>
        <text x="831" y="460" text-anchor="middle" fill="#cbd5e1" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700">Peak Landing Gap</text>
      </g>
    `,
    'Animated diagram showing Stalin blocking roads, railways and canals to West Berlin in June 1948 and the Allies responding via three 32 km air corridors',
  ),
}));

/* 3. ANATOMY OF THE DEATH STRIP (Cross-Section + Tunnel 57) */
registerSvgScene('berlin_death_strip', () => ({
  aspect: 16 / 9,
  credit: 'HistoryStep Documentary Graphics · Original Architectural Cross-Section',
  html: svgShell(
    'CROSS-SECTION · BERLIN WALL (1961–1989)',
    'Anatomy of the "Death Strip"',
    'Not One Wall — A Layered Border Zone',
    `
      <!-- Permanent Sky, Ground & Underground Earth -->
      <rect x="42" y="346" width="876" height="22" fill="#334155"/>
      <rect x="42" y="368" width="876" height="140" fill="url(#siSoil)" rx="0"/>
      <rect x="42" y="106" width="128" height="240" fill="rgba(185,28,28,0.12)"/>
      <rect x="790" y="106" width="128" height="240" fill="rgba(14,116,144,0.12)"/>
      <text x="106" y="128" text-anchor="middle" fill="#fca5a5" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="800" letter-spacing="1.2">EAST BERLIN</text>
      <text x="106" y="144" text-anchor="middle" fill="#fecaca" font-family="Inter, system-ui, sans-serif" font-size="9.5">(GDR)</text>
      <text x="854" y="128" text-anchor="middle" fill="#bae6fd" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="800" letter-spacing="1.2">WEST BERLIN</text>
      <text x="854" y="144" text-anchor="middle" fill="#7dd3fc" font-family="Inter, system-ui, sans-serif" font-size="9.5">(Open Street)</text>

      <!-- Step 1: Inner Wall (East) + Alarm Fence -->
      <g data-step-min="1">
        <rect x="172" y="218" width="16" height="128" fill="#cbd5e1" stroke="#0f172a" stroke-width="1.5"/>
        <text x="180" y="198" text-anchor="middle" fill="#f8fafc" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="800">Inner Wall</text>
        <line x1="180" y1="203" x2="180" y2="216" stroke="#94a3b8" stroke-dasharray="2 2"/>

        <line x1="252" y1="254" x2="252" y2="346" stroke="#f87171" stroke-width="2.2" stroke-dasharray="5 3"/>
        <circle cx="252" cy="252" r="4" fill="#ef4444"/>
        <text x="252" y="238" text-anchor="middle" fill="#fca5a5" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="800">Alarm Fence</text>
      </g>

      <!-- Step 2: Guard Watchtower & Patrol Track -->
      <g data-step-min="2">
        <polygon points="418,176 620,346 390,346" fill="url(#siLightCone)"/>
        <rect x="386" y="182" width="38" height="164" fill="#64748b" stroke="#0f172a" stroke-width="1.5"/>
        <rect x="372" y="156" width="66" height="30" rx="3" fill="#475569" stroke="#f8fafc" stroke-width="1.5"/>
        <rect x="378" y="163" width="54" height="13" fill="#0ea5e9" opacity="0.45"/>
        <text x="405" y="142" text-anchor="middle" fill="#fde68a" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="800">Guard Watchtower</text>
        <rect x="292" y="346" width="180" height="8" fill="#475569"/>
        <text x="342" y="328" text-anchor="middle" fill="#cbd5e1" font-family="Inter, system-ui, sans-serif" font-size="9.5" font-weight="700">Patrol Track</text>
      </g>

      <!-- Step 3: Anti-Vehicle Steel Hedgehogs & Raked Sand -->
      <g data-step-min="3">
        <rect x="478" y="341" width="224" height="7" fill="#d4b483"/>
        <text x="590" y="388" text-anchor="middle" fill="#fde68a" font-family="Inter, system-ui, sans-serif" font-size="9.5" font-weight="700">Raked Sand (Footprints Visible)</text>
        ${[514, 560, 606, 652].map((cx) => `
          <g transform="translate(${cx}, 322)">
            <line x1="-12" y1="20" x2="12" y2="-10" stroke="#f8fafc" stroke-width="4" stroke-linecap="round"/>
            <line x1="12" y1="20" x2="-12" y2="-10" stroke="#e2e8f0" stroke-width="4" stroke-linecap="round"/>
          </g>
        `).join('')}
        <text x="585" y="294" text-anchor="middle" fill="#e2e8f0" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="800">Anti-Vehicle Hedgehogs</text>
      </g>

      <!-- Step 4: 3.6m Outer Concrete Wall -->
      <g data-step-min="4">
        <rect x="752" y="198" width="22" height="148" fill="#f1f5f9" stroke="#0f172a" stroke-width="1.6"/>
        <circle cx="763" cy="196" r="13" fill="#cbd5e1" stroke="#0f172a" stroke-width="1.4"/>
        <text x="763" y="164" text-anchor="middle" fill="#fde68a" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800">3.6 m Outer Wall</text>
        <text x="763" y="178" text-anchor="middle" fill="#cbd5e1" font-family="Inter, system-ui, sans-serif" font-size="9">(Rounded Anti-Climb Top)</text>
      </g>

      <!-- Step 5: Underground Escape Tunnel 57 -->
      <g data-step-min="5">
        <path class="si-svg-draw" pathLength="100" data-step-min="5" d="M 110 368 L 110 436 L 840 436 L 840 368" fill="none" stroke="#f5c85c" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" opacity="0.28"/>
        <path class="si-svg-draw" pathLength="100" data-step-min="5" d="M 110 368 L 110 436 L 840 436 L 840 368" fill="none" stroke="#fde68a" stroke-width="2.6" stroke-dasharray="100"/>
        <rect x="292" y="452" width="376" height="34" rx="17" fill="#0b1220" stroke="#f5c85c" stroke-width="1.5"/>
        <text x="480" y="473" text-anchor="middle" fill="#fde68a" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="800">ESCAPE TUNNEL 57 (OCT 1964) · 145 m long · 57 escaped</text>
      </g>
    `,
    'Cross-section diagram showing the layers of the Berlin Wall Death Strip and Escape Tunnel 57 running underneath',
  ),
}));

/* 4. UNDERGROUND GHOST STATIONS (Geisterbahnhöfe Cut-Away) */
registerSvgScene('berlin_ghost_stations', () => ({
  aspect: 16 / 9,
  credit: 'HistoryStep Documentary Graphics · Original Underground Cut-Away',
  html: svgShell(
    'CUT-AWAY DIAGRAM · 1961–1989',
    'Geisterbahnhöfe: Berlin\'s Sealed Ghost Stations',
    'West Trains Running Beneath East Berlin',
    `
      <!-- Surface street layer -->
      <rect x="42" y="136" width="230" height="82" fill="rgba(14,116,144,0.22)" stroke="#38bdf8" stroke-width="1.2"/>
      <text x="157" y="172" text-anchor="middle" fill="#bae6fd" font-family="Inter, system-ui, sans-serif" font-size="13" font-weight="800">WEST BERLIN</text>
      <text x="157" y="190" text-anchor="middle" fill="#7dd3fc" font-family="Inter, system-ui, sans-serif" font-size="10">Open Stations</text>

      <rect x="284" y="136" width="392" height="82" fill="rgba(185,28,28,0.22)" stroke="#f87171" stroke-width="1.2"/>
      <text x="480" y="172" text-anchor="middle" fill="#fecaca" font-family="Inter, system-ui, sans-serif" font-size="13" font-weight="800">EAST BERLIN</text>
      <text x="480" y="190" text-anchor="middle" fill="#fca5a5" font-family="Inter, system-ui, sans-serif" font-size="10">Street Entrances Welded Shut</text>

      <rect x="688" y="136" width="230" height="82" fill="rgba(14,116,144,0.22)" stroke="#38bdf8" stroke-width="1.2"/>
      <text x="803" y="172" text-anchor="middle" fill="#bae6fd" font-family="Inter, system-ui, sans-serif" font-size="13" font-weight="800">WEST BERLIN</text>
      <text x="803" y="190" text-anchor="middle" fill="#7dd3fc" font-family="Inter, system-ui, sans-serif" font-size="10">Open Stations</text>

      <!-- Soil & tunnel band -->
      <rect x="42" y="218" width="876" height="270" fill="url(#siSoil)"/>
      <line x1="42" y1="218" x2="918" y2="218" stroke="#64748b" stroke-width="3"/>
      <rect x="64" y="348" width="832" height="58" rx="8" fill="#090f1d" stroke="#334155" stroke-width="2"/>

      <!-- Step 1: West Berlin U-Bahn Train Enters -->
      <g data-step-min="1">
        <rect x="92" y="362" width="126" height="30" rx="6" fill="#f59e0b" stroke="#fef3c7" stroke-width="1.6"/>
        <rect x="104" y="368" width="18" height="10" rx="2" fill="#0f172a"/>
        <rect x="128" y="368" width="18" height="10" rx="2" fill="#0f172a"/>
        <rect x="152" y="368" width="18" height="10" rx="2" fill="#0f172a"/>
        <rect x="176" y="368" width="18" height="10" rx="2" fill="#0f172a"/>
        <text x="155" y="426" text-anchor="middle" fill="#fde68a" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="800">West Berlin U-Bahn (U6 / U8)</text>
      </g>

      <!-- Step 2: Wall Seals Surface + Continuous Tunnel Track Under East Berlin -->
      <g data-step-min="2">
        <rect x="271" y="122" width="14" height="96" fill="#ef4444" stroke="#ffffff" stroke-width="1.2"/>
        <rect x="675" y="122" width="14" height="96" fill="#ef4444" stroke="#ffffff" stroke-width="1.2"/>
        <path class="si-svg-draw" pathLength="100" data-step-min="2" d="M 222 377 L 740 377" fill="none" stroke="#fde68a" stroke-width="3.6" stroke-dasharray="100"/>
        <text x="480" y="428" text-anchor="middle" fill="#fde68a" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="800">NON-STOP THROUGH EAST BERLIN (NO BOARDING)</text>
      </g>

      <!-- Step 3: Dim Sealed Ghost Stations + Barred Stairs + Guard Dots -->
      <g data-step-min="3">
        ${[
          { x: 356, name: 'Nordbahnhof' },
          { x: 480, name: 'Stadtmitte' },
          { x: 604, name: 'Potsdamer Platz' },
        ].map((st) => `
          <g>
            <!-- Bricked stair shaft -->
            <rect x="${st.x - 16}" y="220" width="32" height="128" fill="#1e293b" stroke="#64748b" stroke-width="1.2"/>
            <!-- Steel seal plate -->
            <rect x="${st.x - 20}" y="213" width="40" height="10" rx="2" fill="#94a3b8" stroke="#0f172a" stroke-width="1.2"/>
            <text x="${st.x}" y="246" text-anchor="middle" fill="#fca5a5" font-family="Inter, system-ui, sans-serif" font-size="9" font-weight="800">SEALED</text>
            <!-- Dim guard station platform -->
            <rect x="${st.x - 42}" y="330" width="84" height="18" rx="3" fill="#334155" stroke="#f87171" stroke-width="1.3"/>
            <circle cx="${st.x}" cy="316" r="6" fill="#ef4444" stroke="#ffffff" stroke-width="1.2"/>
            <text x="${st.x}" y="294" text-anchor="middle" fill="#f8fafc" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="800">${st.name}</text>
            <text x="${st.x}" y="306" text-anchor="middle" fill="#fca5a5" font-family="Inter, system-ui, sans-serif" font-size="8.5" font-weight="700">Armed Guards</text>
          </g>
        `).join('')}
      </g>

      <!-- Step 4: Train Emerges Back Into West Berlin -->
      <g data-step-min="4">
        <rect x="744" y="362" width="126" height="30" rx="6" fill="#34d399" stroke="#ecfdf5" stroke-width="1.6"/>
        <text x="807" y="381" text-anchor="middle" fill="#064e3b" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="900">OPEN STOP →</text>
        <text x="480" y="464" text-anchor="middle" fill="#cbd5e1" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="600">East Berliners lived directly above trains they were forbidden to ride for 28 years.</text>
      </g>
    `,
    'Cut-away diagram of West Berlin U-Bahn trains tunnelling non-stop under East Berlin past sealed ghost stations',
  ),
}));

/* 5. 1989–1990 FALL & REUNIFICATION EPILOGUE */
registerSvgScene('berlin_1989_reunification', () => ({
  aspect: 16 / 9,
  credit: 'HistoryStep Documentary Graphics · Natural Earth / d3-geo Vector Diagram',
  html: svgShell(
    'EPILOGUE · 1989–1990',
    'From Divided Superpower Border to One Germany',
    '9 November 1989 → 3 October 1990',
    `
      <!-- Permanent Base Silhouette -->
      <path d="${GEO_DE_CENTER}" fill="#1e293b" stroke="#64748b" stroke-width="2"/>

      <!-- Steps 1–2: Divided Germany (fades cleanly at Step 3!) -->
      <g data-step-min="1" data-step-max="2" clip-path="url(#siDeCenterClip)">
        <path d="${GEO_WEST_CENTER}" fill="rgba(14,116,144,0.34)"/>
        <path d="${GEO_SOV_CENTER}" fill="rgba(185,28,28,0.44)"/>
        <path d="${GEO_IGB_CENTER}" fill="none" stroke="#f87171" stroke-width="3.6" stroke-dasharray="8 5"/>
      </g>
      <g data-step-min="1" data-step-max="2">
        <text x="424" y="294" text-anchor="middle" fill="#bae6fd" font-family="Inter, system-ui, sans-serif" font-size="13" font-weight="800">WEST GERMANY</text>
        <text x="424" y="311" text-anchor="middle" fill="#7dd3fc" font-family="Inter, system-ui, sans-serif" font-size="10">(FRG)</text>
        <text x="562" y="302" text-anchor="middle" fill="#fecaca" font-family="Inter, system-ui, sans-serif" font-size="12" font-weight="800">EAST GERMANY</text>
        <text x="562" y="318" text-anchor="middle" fill="#fca5a5" font-family="Inter, system-ui, sans-serif" font-size="10">(GDR)</text>
        <circle cx="${PT_BERLIN_CENTER[0]}" cy="${PT_BERLIN_CENTER[1]}" r="14" fill="rgba(14,116,144,0.4)" stroke="#ef4444" stroke-width="2.6"/>
        <text x="${PT_BERLIN_CENTER[0] + 22}" y="${PT_BERLIN_CENTER[1] + 4}" fill="#fca5a5" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="800">155 km Wall Ring</text>
      </g>

      <!-- Step 2: 9 Nov 1989 Crack at Bornholmer Straße -->
      <g data-step-min="2" data-step-max="2">
        <circle cx="${PT_BERLIN_CENTER[0]}" cy="${PT_BERLIN_CENTER[1]}" r="44" fill="url(#siGoldGlow)"/>
        <rect x="642" y="168" width="268" height="72" rx="12" fill="rgba(245,200,92,0.16)" stroke="#f5c85c" stroke-width="1.6"/>
        <text x="662" y="196" fill="#fde68a" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800" letter-spacing="1">9 NOVEMBER 1989</text>
        <text x="662" y="218" fill="#ffffff" font-family="Inter, system-ui, sans-serif" font-size="13.5" font-weight="700">Wall cracks open peacefully.</text>
      </g>

      <!-- Step 3: One Reunited Germany (3 Oct 1990) -->
      <g data-step-min="3">
        <path d="${GEO_DE_CENTER}" fill="rgba(212,175,55,0.28)" stroke="#f5c85c" stroke-width="2.6"/>
        <circle cx="${PT_BERLIN_CENTER[0]}" cy="${PT_BERLIN_CENTER[1]}" r="34" fill="url(#siGoldGlow)"/>
        <circle cx="${PT_BERLIN_CENTER[0]}" cy="${PT_BERLIN_CENTER[1]}" r="11" fill="rgba(245,200,92,0.34)" stroke="#fde68a" stroke-width="2.2"/>
        <circle cx="${PT_BERLIN_CENTER[0]}" cy="${PT_BERLIN_CENTER[1]}" r="4.5" fill="#ffffff"/>
        <text x="480" y="308" text-anchor="middle" fill="#fef3c7" font-family="Outfit, Inter, sans-serif" font-size="28" font-weight="800" letter-spacing="5">GERMANY</text>
        <rect x="348" y="454" width="264" height="32" rx="16" fill="#0b1220" stroke="#f5c85c" stroke-width="1.5"/>
        <text x="480" y="474" text-anchor="middle" fill="#fde68a" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="800" letter-spacing="1.4">REUNITED · 3 OCTOBER 1990</text>
        <text x="${PT_BERLIN_CENTER[0] + 18}" y="${PT_BERLIN_CENTER[1] + 5}" fill="#fde68a" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="800">Berlin · Capital</text>
      </g>
    `,
    'Animated epilogue diagram showing divided East and West Germany dissolving into one reunited Germany in October 1990',
  ),
}));
