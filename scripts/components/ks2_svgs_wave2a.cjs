/**
 * scripts/components/ks2_svgs_wave2a.cjs
 *
 * Wave 2A Bespoke Museum-Grade Carbon SVGs + Thinking Head Starters (3 Units, 18 Lessons):
 *   - ks2_stone_to_iron_age (6)
 *   - ks2_ancient_egypt (6)
 *   - ks2_romans (6)
 */

const SVGS = {
  ks2_stone_to_iron_age: [
    {
      caption: 'Diagram Clue: Rising sea waters drowned Doggerland (c. 6500 BC)',
      svg: `<svg viewBox="0 0 220 245" width="100%" height="100%" font-family="Lexend, Segoe UI, Arial, sans-serif" xmlns="http://www.w3.org/2000/svg">
  <rect x="3" y="3" width="214" height="239" rx="7" fill="#fdfbf7" stroke="#78350f" stroke-width="1.5"/>
  <text x="110" y="18" text-anchor="middle" font-size="8.5" font-weight="800" fill="#78350f">DOGGERLAND TO ISLAND BRITAIN</text>
  <!-- Top panel: Before -->
  <rect x="11" y="25" width="198" height="94" rx="5" fill="#ecfdf5" stroke="#065f46" stroke-width="1.2"/>
  <text x="18" y="37" font-size="7.4" font-weight="800" fill="#065f46">1. c. 10,000 BC: LAND BRIDGE OPEN</text>
  <path d="M18,95 Q55,60 90,74 L132,74 Q165,64 202,96 L202,112 L18,112 Z" fill="#bbf7d0" stroke="#047857" stroke-width="1.2"/>
  <rect x="26" y="65" width="44" height="20" rx="3" fill="#fff" stroke="#065f46" stroke-width="0.9"/>
  <text x="48" y="77" text-anchor="middle" font-size="7" font-weight="700" fill="#0f172a">BRITAIN</text>
  <rect x="148" y="65" width="46" height="20" rx="3" fill="#fff" stroke="#065f46" stroke-width="0.9"/>
  <text x="171" y="77" text-anchor="middle" font-size="7" font-weight="700" fill="#0f172a">EUROPE</text>
  <line x1="72" y1="76" x2="146" y2="76" stroke="#b45309" stroke-width="1.8" stroke-dasharray="3,2"/>
  <text x="110" y="69" text-anchor="middle" font-size="6.8" font-weight="800" fill="#78350f">DOGGERLAND PLAIN</text>
  <text x="110" y="106" text-anchor="middle" font-size="6.6" font-weight="600" fill="#065f46">Hunters walk across on foot</text>
  <!-- Bottom panel: After -->
  <rect x="11" y="128" width="198" height="106" rx="5" fill="#eff6ff" stroke="#1e3a8a" stroke-width="1.2"/>
  <text x="18" y="140" font-size="7.4" font-weight="800" fill="#1e3a8a">2. c. 6500 BC: MELTING ICE &amp; FLOOD</text>
  <rect x="18" y="156" width="184" height="62" rx="3" fill="#93c5fd" stroke="#1d4ed8" stroke-width="1"/>
  <path d="M22,192 Q50,152 68,186 L68,214 L22,214 Z" fill="#bbf7d0" stroke="#047857" stroke-width="1"/>
  <path d="M150,186 Q170,154 198,192 L198,214 L150,214 Z" fill="#bbf7d0" stroke="#047857" stroke-width="1"/>
  <text x="45" y="198" text-anchor="middle" font-size="6.8" font-weight="800" fill="#0f172a">ISLAND</text>
  <text x="174" y="198" text-anchor="middle" font-size="6.8" font-weight="800" fill="#0f172a">EUROPE</text>
  <path d="M78,176 Q92,168 106,176 T136,176" fill="none" stroke="#1e3a8a" stroke-width="1.8"/>
  <path d="M78,188 Q92,180 106,188 T136,188" fill="none" stroke="#1e3a8a" stroke-width="1.8"/>
  <text x="110" y="166" text-anchor="middle" font-size="6.8" font-weight="800" fill="#1e3a8a">NORTH SEA RISES</text>
  <text x="110" y="229" text-anchor="middle" font-size="6.6" font-weight="700" fill="#1e3a8a">Landslide waves seal Britain off</text>
</svg>`,
    },
    {
      caption: 'Diagram Clue: Farming transformed seasonal camps into permanent homes',
      svg: `<svg viewBox="0 0 220 245" width="100%" height="100%" font-family="Lexend, Segoe UI, Arial, sans-serif" xmlns="http://www.w3.org/2000/svg">
  <rect x="3" y="3" width="214" height="239" rx="7" fill="#fdfbf7" stroke="#78350f" stroke-width="1.5"/>
  <text x="110" y="18" text-anchor="middle" font-size="8.3" font-weight="800" fill="#78350f">FORAGING VS. FARMING (c. 4000 BC)</text>
  <!-- Left Card -->
  <rect x="10" y="27" width="96" height="175" rx="5" fill="#f8fafc" stroke="#64748b" stroke-width="1.2"/>
  <text x="58" y="40" text-anchor="middle" font-size="7.3" font-weight="800" fill="#334155">MESOLITHIC CAMP</text>
  <polygon points="58,52 24,104 92,104" fill="#fde68a" stroke="#78350f" stroke-width="1.3"/>
  <line x1="58" y1="52" x2="58" y2="104" stroke="#78350f" stroke-width="1"/>
  <text x="58" y="117" text-anchor="middle" font-size="6.7" font-weight="700" fill="#0f172a">Light tent / hut</text>
  <text x="58" y="127" text-anchor="middle" font-size="6.5" fill="#334155">Moved every season</text>
  <rect x="18" y="138" width="80" height="54" rx="4" fill="#fff" stroke="#cbd5e1"/>
  <text x="58" y="152" text-anchor="middle" font-size="6.8" font-weight="700" fill="#065f46">FOOD CLUES:</text>
  <text x="58" y="164" text-anchor="middle" font-size="6.5" fill="#0f172a">• Wild red deer</text>
  <text x="58" y="175" text-anchor="middle" font-size="6.5" fill="#0f172a">• River fish</text>
  <text x="58" y="186" text-anchor="middle" font-size="6.5" fill="#0f172a">• Hazelnuts &amp; berries</text>
  <!-- Right Card -->
  <rect x="114" y="27" width="96" height="175" rx="5" fill="#fffbeb" stroke="#b45309" stroke-width="1.4"/>
  <text x="162" y="40" text-anchor="middle" font-size="7.3" font-weight="800" fill="#78350f">SKARA BRAE FARM</text>
  <rect x="128" y="56" width="68" height="48" rx="4" fill="#e2e8f0" stroke="#334155" stroke-width="1.4"/>
  <rect x="150" y="78" width="22" height="26" rx="2" fill="#78350f"/>
  <text x="162" y="70" text-anchor="middle" font-size="6.7" font-weight="800" fill="#0f172a">STONE WALLS</text>
  <text x="162" y="117" text-anchor="middle" font-size="6.7" font-weight="700" fill="#78350f">Stayed all year round</text>
  <text x="162" y="127" text-anchor="middle" font-size="6.5" fill="#334155">Stone beds &amp; shelves</text>
  <rect x="122" y="138" width="80" height="54" rx="4" fill="#fff" stroke="#f59e0b"/>
  <text x="162" y="152" text-anchor="middle" font-size="6.8" font-weight="700" fill="#b45309">FARM CLUES:</text>
  <text x="162" y="164" text-anchor="middle" font-size="6.5" fill="#0f172a">• Tame cattle &amp; sheep</text>
  <text x="162" y="175" text-anchor="middle" font-size="6.5" fill="#0f172a">• Wheat &amp; barley plots</text>
  <text x="162" y="186" text-anchor="middle" font-size="6.5" fill="#0f172a">• Clay storage pots</text>
  <!-- Bottom Ribbon -->
  <rect x="10" y="210" width="200" height="25" rx="4" fill="#0f172a"/>
  <text x="110" y="226" text-anchor="middle" font-size="7" font-weight="700" fill="#fde68a">First forests cleared &rarr; settled Neolithic villages!</text>
</svg>`,
    },
    {
      caption: 'Diagram Clue: Long-distance haul + interlocking stone peg joints',
      svg: `<svg viewBox="0 0 220 245" width="100%" height="100%" font-family="Lexend, Segoe UI, Arial, sans-serif" xmlns="http://www.w3.org/2000/svg">
  <rect x="3" y="3" width="214" height="239" rx="7" fill="#fdfbf7" stroke="#78350f" stroke-width="1.5"/>
  <text x="110" y="18" text-anchor="middle" font-size="8.3" font-weight="800" fill="#78350f">HOW STONEHENGE WAS BUILT</text>
  <!-- Step 1 -->
  <rect x="11" y="26" width="198" height="44" rx="4" fill="#fff" stroke="#94a3b8"/>
  <circle cx="24" cy="48" r="8" fill="#1e3a8a"/><text x="24" y="51" text-anchor="middle" font-size="7.5" font-weight="800" fill="#fff">1</text>
  <text x="38" y="42" font-size="7.3" font-weight="800" fill="#0f172a">2 STONE TYPES BROUGHT BY TEAMS</text>
  <text x="38" y="54" font-size="6.6" fill="#334155">• Spotted Bluestones: 150 miles from Wales</text>
  <text x="38" y="64" font-size="6.6" fill="#334155">• 25-tonne Sarsens: 20 miles from Avebury</text>
  <!-- Step 2 -->
  <rect x="11" y="75" width="198" height="44" rx="4" fill="#fff" stroke="#94a3b8"/>
  <circle cx="24" cy="97" r="8" fill="#b45309"/><text x="24" y="100" text-anchor="middle" font-size="7.5" font-weight="800" fill="#fff">2</text>
  <rect x="44" y="88" width="54" height="14" rx="2" fill="#cbd5e1" stroke="#334155"/>
  <circle cx="52" cy="107" r="4" fill="#92400e"/><circle cx="71" cy="107" r="4" fill="#92400e"/><circle cx="90" cy="107" r="4" fill="#92400e"/>
  <text x="106" y="92" font-size="7" font-weight="800" fill="#0f172a">SLEDGES &amp; LOG ROLLERS</text>
  <text x="106" y="103" font-size="6.5" fill="#334155">Hauled with ox-hide ropes over</text>
  <text x="106" y="112" font-size="6.5" fill="#334155">rolling timber logs without cranes</text>
  <!-- Step 3: Mortise and Tenon Joint -->
  <rect x="11" y="124" width="198" height="110" rx="5" fill="#f8fafc" stroke="#0f172a" stroke-width="1.2"/>
  <text x="110" y="137" text-anchor="middle" font-size="7.4" font-weight="800" fill="#78350f">3. MORTISE &amp; TENON STONE JOINT</text>
  <!-- Left & Right Uprights with tenon pegs -->
  <rect x="48" y="168" width="32" height="58" fill="#cbd5e1" stroke="#334155" stroke-width="1.3"/>
  <rect x="59" y="160" width="10" height="8" fill="#cbd5e1" stroke="#334155" stroke-width="1.2"/>
  <rect x="140" y="168" width="32" height="58" fill="#cbd5e1" stroke="#334155" stroke-width="1.3"/>
  <rect x="151" y="160" width="10" height="8" fill="#cbd5e1" stroke="#334155" stroke-width="1.2"/>
  <!-- Top Lintel hovering/locking -->
  <rect x="40" y="144" width="140" height="14" rx="2" fill="#e2e8f0" stroke="#0f172a" stroke-width="1.3"/>
  <text x="110" y="153" text-anchor="middle" font-size="6.7" font-weight="800" fill="#0f172a">TOP LINTEL LOCKS OVER PEGS</text>
  <line x1="71" y1="163" x2="96" y2="176" stroke="#b45309" stroke-width="1.1"/>
  <text x="110" y="185" text-anchor="middle" font-size="6.7" font-weight="700" fill="#b45309">Carved stone peg</text>
  <text x="110" y="196" text-anchor="middle" font-size="6.4" fill="#334155">(fits hole under lintel)</text>
  <text x="110" y="218" text-anchor="middle" font-size="6.5" font-weight="700" fill="#1e3a8a">Aligned to Midwinter Sunset!</text>
</svg>`,
    },
    {
      caption: 'Diagram Clue: Copper and tin came from regions 300 miles apart',
      svg: `<svg viewBox="0 0 220 245" width="100%" height="100%" font-family="Lexend, Segoe UI, Arial, sans-serif" xmlns="http://www.w3.org/2000/svg">
  <rect x="3" y="3" width="214" height="239" rx="7" fill="#fdfbf7" stroke="#78350f" stroke-width="1.5"/>
  <text x="110" y="18" text-anchor="middle" font-size="8.3" font-weight="800" fill="#78350f">THE BRONZE TRADE RECIPE (~2300 BC)</text>
  <!-- Copper box -->
  <rect x="12" y="30" width="88" height="52" rx="5" fill="#ecfdf5" stroke="#047857" stroke-width="1.3"/>
  <text x="56" y="45" text-anchor="middle" font-size="7.5" font-weight="800" fill="#065f46">COPPER ORE (90%)</text>
  <text x="56" y="57" text-anchor="middle" font-size="6.7" font-weight="700" fill="#0f172a">Great Orme Mines</text>
  <text x="56" y="68" text-anchor="middle" font-size="6.4" fill="#334155">North Wales Coast</text>
  <text x="56" y="77" text-anchor="middle" font-size="6.2" font-weight="700" fill="#047857">Soft alone</text>
  <!-- Tin box -->
  <rect x="120" y="30" width="88" height="52" rx="5" fill="#eff6ff" stroke="#1d4ed8" stroke-width="1.3"/>
  <text x="164" y="45" text-anchor="middle" font-size="7.5" font-weight="800" fill="#1e3a8a">TIN STREAM (10%)</text>
  <text x="164" y="57" text-anchor="middle" font-size="6.7" font-weight="700" fill="#0f172a">Cornwall &amp; Devon</text>
  <text x="164" y="68" text-anchor="middle" font-size="6.4" fill="#334155">300 miles south!</text>
  <text x="164" y="77" text-anchor="middle" font-size="6.2" font-weight="700" fill="#1d4ed8">Needs sea/track trade</text>
  <!-- Arrows into furnace -->
  <line x1="56" y1="82" x2="96" y2="104" stroke="#b45309" stroke-width="2"/>
  <line x1="164" y1="82" x2="124" y2="104" stroke="#b45309" stroke-width="2"/>
  <text x="110" y="96" text-anchor="middle" font-size="9" font-weight="800" fill="#b45309">+</text>
  <!-- Crucible -->
  <path d="M78,106 L142,106 L130,152 L90,152 Z" fill="#fef3c7" stroke="#b45309" stroke-width="1.6"/>
  <path d="M95,120 Q110,112 125,120" fill="none" stroke="#dc2626" stroke-width="2"/>
  <text x="110" y="135" text-anchor="middle" font-size="7.3" font-weight="800" fill="#78350f">1,100°C MELTING</text>
  <text x="110" y="146" text-anchor="middle" font-size="6.4" font-weight="700" fill="#991b1b">Charcoal &amp; bellows</text>
  <!-- Output arrow -->
  <line x1="110" y1="152" x2="110" y2="171" stroke="#0f172a" stroke-width="2"/>
  <polygon points="105,168 115,168 110,175" fill="#0f172a"/>
  <!-- Output -->
  <rect x="16" y="177" width="188" height="56" rx="5" fill="#f59e0b" fill-opacity="0.16" stroke="#b45309" stroke-width="1.5"/>
  <text x="110" y="191" text-anchor="middle" font-size="7.8" font-weight="800" fill="#78350f">HARD GOLDEN BRONZE CAST IN MOULDS</text>
  <text x="110" y="204" text-anchor="middle" font-size="6.7" font-weight="600" fill="#0f172a">• Sharp bronze axeheads, daggers &amp; chisels</text>
  <text x="110" y="216" text-anchor="middle" font-size="6.7" font-weight="600" fill="#0f172a">• Traded as far as Europe (Amesbury Archer!)</text>
  <text x="110" y="228" text-anchor="middle" font-size="6.5" font-weight="700" fill="#b45309">No one region had both metals &rarr; long trade routes!</text>
</svg>`,
    },
    {
      caption: 'Diagram Clue: Three finds connecting Must Farm to distant worlds',
      svg: `<svg viewBox="0 0 220 245" width="100%" height="100%" font-family="Lexend, Segoe UI, Arial, sans-serif" xmlns="http://www.w3.org/2000/svg">
  <rect x="3" y="3" width="214" height="239" rx="7" fill="#fdfbf7" stroke="#78350f" stroke-width="1.5"/>
  <text x="110" y="18" text-anchor="middle" font-size="8.2" font-weight="800" fill="#78350f">CONNECTED BRONZE AGE BRITAIN</text>
  <!-- Find 1 -->
  <rect x="12" y="28" width="196" height="54" rx="5" fill="#fff" stroke="#1e3a8a" stroke-width="1.2"/>
  <circle cx="36" cy="55" r="15" fill="#fef3c7" stroke="#b45309" stroke-width="1.6"/>
  <circle cx="36" cy="55" r="4" fill="#78350f"/>
  <text x="60" y="43" font-size="7.4" font-weight="800" fill="#1e3a8a">1. BRITAIN'S OLDEST COMPLETE WHEEL</text>
  <text x="60" y="55" font-size="6.5" fill="#334155">1-metre wooden cartwheel preserved in Must Farm</text>
  <text x="60" y="66" font-size="6.5" font-weight="700" fill="#0f172a">Proves horse-drawn carts carried heavy goods inland</text>
  <!-- Find 2 -->
  <rect x="12" y="88" width="196" height="54" rx="5" fill="#fff" stroke="#047857" stroke-width="1.2"/>
  <path d="M21,118 L51,118 L45,127 L27,127 Z" fill="#92400e"/>
  <text x="60" y="103" font-size="7.4" font-weight="800" fill="#065f46">2. THE DOVER PLANK BOAT (c. 1550 BC)</text>
  <text x="60" y="115" font-size="6.5" fill="#334155">Oak planks stitched with yew &amp; sealed with moss</text>
  <text x="60" y="126" font-size="6.5" font-weight="700" fill="#0f172a">Proves brave sea crossings to mainland Europe</text>
  <!-- Find 3 -->
  <rect x="12" y="148" width="196" height="54" rx="5" fill="#fff" stroke="#7c2d12" stroke-width="1.2"/>
  <circle cx="28" cy="174" r="5" fill="#2563eb"/><circle cx="38" cy="179" r="5" fill="#38bdf8"/><circle cx="46" cy="172" r="5" fill="#1d4ed8"/>
  <text x="60" y="163" font-size="7.4" font-weight="800" fill="#7c2d12">3. MEDITERRANEAN GLASS BEADS</text>
  <text x="60" y="175" font-size="6.5" fill="#334155">Blue glass necklaces found in Fenland stilt mud</text>
  <text x="60" y="186" font-size="6.5" font-weight="700" fill="#0f172a">Proves trade links 2,000+ miles to the Mediterranean!</text>
  <!-- Summary -->
  <rect x="12" y="209" width="196" height="25" rx="4" fill="#0f172a"/>
  <text x="110" y="225" text-anchor="middle" font-size="6.8" font-weight="700" fill="#fde68a">Must Farm Mud (2016): Oxygen-free silt froze 3,000-year-old clues!</text>
</svg>`,
    },
    {
      caption: 'Diagram Clue: Tough iron tools sparked larger farms and hillforts',
      svg: `<svg viewBox="0 0 220 245" width="100%" height="100%" font-family="Lexend, Segoe UI, Arial, sans-serif" xmlns="http://www.w3.org/2000/svg">
  <rect x="3" y="3" width="214" height="239" rx="7" fill="#fdfbf7" stroke="#78350f" stroke-width="1.5"/>
  <text x="110" y="18" text-anchor="middle" font-size="8.2" font-weight="800" fill="#78350f">IRON AGE CHAIN OF CHANGE</text>
  <!-- Box 1 -->
  <rect x="14" y="27" width="192" height="44" rx="5" fill="#fff" stroke="#334155" stroke-width="1.2"/>
  <text x="110" y="41" text-anchor="middle" font-size="7.5" font-weight="800" fill="#0f172a">1. IRON PLOUGHSHARES &amp; QUERNS</text>
  <text x="110" y="53" text-anchor="middle" font-size="6.6" fill="#334155">Hard iron tips cut heavy damp clay soil cleanly;</text>
  <text x="110" y="63" text-anchor="middle" font-size="6.6" fill="#334155">rotary quern stones grind flour much faster</text>
  <text x="110" y="81" text-anchor="middle" font-size="10" font-weight="800" fill="#b45309">&darr;</text>
  <!-- Box 2 -->
  <rect x="14" y="86" width="192" height="44" rx="5" fill="#ecfdf5" stroke="#047857" stroke-width="1.2"/>
  <text x="110" y="100" text-anchor="middle" font-size="7.5" font-weight="800" fill="#065f46">2. EXTRA WHEAT &amp; LARGER TRIBES</text>
  <text x="110" y="112" text-anchor="middle" font-size="6.6" fill="#0f172a">More food stored in deep grain pits &rarr;</text>
  <text x="110" y="122" text-anchor="middle" font-size="6.6" fill="#0f172a">British population climbs &rarr; rival tribes form</text>
  <text x="110" y="140" text-anchor="middle" font-size="10" font-weight="800" fill="#b45309">&darr;</text>
  <!-- Box 3: Maiden Castle Ramparts -->
  <rect x="14" y="145" width="192" height="88" rx="5" fill="#fffbeb" stroke="#b45309" stroke-width="1.4"/>
  <text x="110" y="159" text-anchor="middle" font-size="7.5" font-weight="800" fill="#78350f">3. MAIDEN CASTLE HILLFORT (DORSET)</text>
  <path d="M24,208 L44,185 L56,208 L76,180 L90,208 L130,208 L144,180 L164,208 L176,185 L196,208 Z" fill="#d97706" fill-opacity="0.28" stroke="#78350f" stroke-width="1.3"/>
  <polygon points="98,208 110,188 122,208" fill="#78350f"/>
  <text x="110" y="218" text-anchor="middle" font-size="6.5" font-weight="700" fill="#0f172a">Multiple steep chalk ditches &amp; wooden gates</text>
  <text x="110" y="228" text-anchor="middle" font-size="6.4" fill="#334155">Protected families, cattle, gold torcs &amp; winter wheat!</text>
</svg>`,
    },
  ],

  ks2_ancient_egypt: [
    {
      caption: 'Diagram Clue: 4 river cradles + fertile Nile Black Land (Kemet)',
      svg: `<svg viewBox="0 0 220 245" width="100%" height="100%" font-family="Lexend, Segoe UI, Arial, sans-serif" xmlns="http://www.w3.org/2000/svg">
  <rect x="3" y="3" width="214" height="239" rx="7" fill="#fdfbf7" stroke="#b45309" stroke-width="1.5"/>
  <text x="110" y="18" text-anchor="middle" font-size="8.2" font-weight="800" fill="#78350f">4 RIVER CRADLES &amp; THE GIFT OF THE NILE</text>
  <!-- 4 cradles strip -->
  <rect x="10" y="25" width="97" height="24" rx="4" fill="#fef3c7" stroke="#b45309"/>
  <text x="58" y="40" text-anchor="middle" font-size="6.7" font-weight="800" fill="#78350f">1. River Nile (Egypt)</text>
  <rect x="113" y="25" width="97" height="24" rx="4" fill="#eff6ff" stroke="#1e3a8a"/>
  <text x="161" y="40" text-anchor="middle" font-size="6.6" font-weight="700" fill="#1e3a8a">2. Tigris-Euphrates (Sumer)</text>
  <rect x="10" y="54" width="97" height="24" rx="4" fill="#ecfdf5" stroke="#047857"/>
  <text x="58" y="69" text-anchor="middle" font-size="6.7" font-weight="700" fill="#065f46">3. River Indus (S. Asia)</text>
  <rect x="113" y="54" width="97" height="24" rx="4" fill="#fef2f2" stroke="#991b1b"/>
  <text x="161" y="69" text-anchor="middle" font-size="6.7" font-weight="700" fill="#991b1b">4. Yellow River (Shang)</text>
  <!-- Cross section of Egypt -->
  <rect x="10" y="86" width="200" height="148" rx="5" fill="#fff" stroke="#78350f" stroke-width="1.2"/>
  <text x="110" y="99" text-anchor="middle" font-size="7.4" font-weight="800" fill="#78350f">WHY EGYPT NEEDED THE RIVER NILE</text>
  <!-- Left desert, middle silt/river, right desert -->
  <rect x="16" y="106" width="44" height="84" fill="#fde68a" stroke="#d97706"/>
  <text x="38" y="142" text-anchor="middle" font-size="6.6" font-weight="800" fill="#92400e">DESHRET</text>
  <text x="38" y="153" text-anchor="middle" font-size="6.1" fill="#78350f">Dry Red</text>
  <text x="38" y="162" text-anchor="middle" font-size="6.1" fill="#78350f">Desert</text>

  <rect x="60" y="106" width="32" height="84" fill="#475569" stroke="#1e293b"/>
  <text x="76" y="146" text-anchor="middle" font-size="6.3" font-weight="800" fill="#fff">KEMET</text>
  <text x="76" y="156" text-anchor="middle" font-size="5.8" fill="#cbd5e1">Black</text>
  <text x="76" y="165" text-anchor="middle" font-size="5.8" fill="#cbd5e1">Mud</text>

  <rect x="92" y="106" width="36" height="84" fill="#3b82f6" stroke="#1d4ed8"/>
  <text x="110" y="149" text-anchor="middle" font-size="7.2" font-weight="800" fill="#fff">NILE</text>
  <text x="110" y="160" text-anchor="middle" font-size="5.8" fill="#eff6ff">Floods</text>

  <rect x="128" y="106" width="32" height="84" fill="#475569" stroke="#1e293b"/>
  <text x="144" y="146" text-anchor="middle" font-size="6.3" font-weight="800" fill="#fff">KEMET</text>
  <text x="144" y="156" text-anchor="middle" font-size="5.8" fill="#cbd5e1">Wheat</text>
  <text x="144" y="165" text-anchor="middle" font-size="5.8" fill="#cbd5e1">&amp; Flax</text>

  <rect x="160" y="106" width="44" height="84" fill="#fde68a" stroke="#d97706"/>
  <text x="182" y="142" text-anchor="middle" font-size="6.6" font-weight="800" fill="#92400e">DESHRET</text>
  <text x="182" y="153" text-anchor="middle" font-size="6.1" fill="#78350f">Dry Red</text>
  <text x="182" y="162" text-anchor="middle" font-size="6.1" fill="#78350f">Desert</text>

  <text x="110" y="207" text-anchor="middle" font-size="6.8" font-weight="700" fill="#065f46">Annual Inundation + Shaduf Irrigation = Crops All Year</text>
  <text x="110" y="220" text-anchor="middle" font-size="6.4" fill="#334155">Without the Nile flood, dry Sahara sand covers Egypt!</text>
</svg>`,
    },
    {
      caption: 'Diagram Clue: 4 archaeological finds disproving the old slave myth',
      svg: `<svg viewBox="0 0 220 245" width="100%" height="100%" font-family="Lexend, Segoe UI, Arial, sans-serif" xmlns="http://www.w3.org/2000/svg">
  <rect x="3" y="3" width="214" height="239" rx="7" fill="#fdfbf7" stroke="#b45309" stroke-width="1.5"/>
  <text x="110" y="18" text-anchor="middle" font-size="8.2" font-weight="800" fill="#78350f">HOW WE KNOW PAID WORKERS BUILT GIZA</text>
  <!-- Center Pyramid -->
  <polygon points="110,30 58,92 162,92" fill="#fde68a" stroke="#b45309" stroke-width="1.6"/>
  <text x="110" y="75" text-anchor="middle" font-size="7.2" font-weight="800" fill="#78350f">GREAT PYRAMID</text>
  <text x="110" y="86" text-anchor="middle" font-size="6.2" font-weight="700" fill="#0f172a">2.3 million blocks</text>
  <!-- Evidence Cards -->
  <rect x="11" y="100" width="95" height="60" rx="5" fill="#fff" stroke="#047857" stroke-width="1.2"/>
  <text x="58" y="114" text-anchor="middle" font-size="7" font-weight="800" fill="#065f46">1. BAKERY TOWN</text>
  <text x="58" y="126" text-anchor="middle" font-size="6.4" fill="#334155">Heit el-Ghurab fed</text>
  <text x="58" y="136" text-anchor="middle" font-size="6.4" fill="#334155">crews 4,000 loaves,</text>
  <text x="58" y="146" text-anchor="middle" font-size="6.4" fill="#334155">prime beef &amp; Nile fish</text>

  <rect x="114" y="100" width="95" height="60" rx="5" fill="#fff" stroke="#1e3a8a" stroke-width="1.2"/>
  <text x="161" y="114" text-anchor="middle" font-size="7" font-weight="800" fill="#1e3a8a">2. MEDICAL CARE</text>
  <text x="161" y="126" text-anchor="middle" font-size="6.4" fill="#334155">Broken bones found in</text>
  <text x="161" y="136" text-anchor="middle" font-size="6.4" fill="#334155">worker graves had been</text>
  <text x="161" y="146" text-anchor="middle" font-size="6.4" fill="#334155">splinted &amp; healed well</text>

  <rect x="11" y="166" width="95" height="64" rx="5" fill="#fff" stroke="#b45309" stroke-width="1.2"/>
  <text x="58" y="180" text-anchor="middle" font-size="7" font-weight="800" fill="#78350f">3. WORK CREW NAMES</text>
  <text x="58" y="192" text-anchor="middle" font-size="6.4" fill="#334155">Red paint inside rocks:</text>
  <text x="58" y="203" text-anchor="middle" font-size="6.5" font-weight="700" fill="#0f172a">"Friends of Khufu!"</text>
  <text x="58" y="214" text-anchor="middle" font-size="6.2" fill="#475569">Proud, willing teams</text>

  <rect x="114" y="166" width="95" height="64" rx="5" fill="#fff" stroke="#7c2d12" stroke-width="1.2"/>
  <text x="161" y="180" text-anchor="middle" font-size="7" font-weight="800" fill="#7c2d12">4. OLD SLAVE MYTH</text>
  <text x="161" y="192" text-anchor="middle" font-size="6.4" fill="#334155">Greek writer Herodotus</text>
  <text x="161" y="203" text-anchor="middle" font-size="6.4" fill="#334155">visited 2,000 yrs later</text>
  <text x="161" y="214" text-anchor="middle" font-size="6.4" font-weight="700" fill="#991b1b">&amp; guessed wrongly!</text>
</svg>`,
    },
    {
      caption: 'Diagram Clue: 3 scripts on the Rosetta Stone unlocked royal cartouches',
      svg: `<svg viewBox="0 0 220 245" width="100%" height="100%" font-family="Lexend, Segoe UI, Arial, sans-serif" xmlns="http://www.w3.org/2000/svg">
  <rect x="3" y="3" width="214" height="239" rx="7" fill="#fdfbf7" stroke="#b45309" stroke-width="1.5"/>
  <text x="110" y="18" text-anchor="middle" font-size="8.2" font-weight="800" fill="#78350f">CRACKING THE ROSETTA STONE (1822)</text>
  <!-- Carved Dark Slab -->
  <path d="M52,27 L172,27 L180,202 L44,202 L40,65 Z" fill="#334155" stroke="#0f172a" stroke-width="1.6"/>
  <!-- Top Band -->
  <rect x="52" y="34" width="114" height="46" rx="2" fill="#475569" stroke="#cbd5e1" stroke-width="0.8"/>
  <text x="109" y="47" text-anchor="middle" font-size="7" font-weight="800" fill="#fde68a">1. HIEROGLYPHS</text>
  <rect x="73" y="53" width="72" height="19" rx="9" fill="#fef3c7" stroke="#f59e0b" stroke-width="1.4"/>
  <text x="109" y="65" text-anchor="middle" font-size="6.8" font-weight="800" fill="#78350f">[ P T O L E M Y ]</text>
  <!-- Middle Band -->
  <rect x="50" y="86" width="120" height="48" rx="2" fill="#475569" stroke="#cbd5e1" stroke-width="0.8"/>
  <text x="110" y="102" text-anchor="middle" font-size="7" font-weight="800" fill="#fff">2. DEMOTIC SCRIPT</text>
  <text x="110" y="116" text-anchor="middle" font-size="6.5" fill="#e2e8f0">Everyday cursive ink writing</text>
  <!-- Bottom Band -->
  <rect x="48" y="140" width="126" height="54" rx="2" fill="#1e3a8a" stroke="#93c5fd" stroke-width="0.9"/>
  <text x="111" y="156" text-anchor="middle" font-size="7" font-weight="800" fill="#fde68a">3. ANCIENT GREEK (READABLE!)</text>
  <text x="111" y="170" text-anchor="middle" font-size="6.6" fill="#fff">Scholars could read the Greek &rarr;</text>
  <text x="111" y="182" text-anchor="middle" font-size="6.6" font-weight="700" fill="#bbf7d0">Named King Ptolemy &amp; Cleopatra!</text>
  <!-- Bottom Key -->
  <rect x="12" y="209" width="196" height="26" rx="4" fill="#fff" stroke="#0f172a"/>
  <text x="110" y="220" text-anchor="middle" font-size="6.7" font-weight="800" fill="#0f172a">Champollion (1822): Realised glyphs stood for SOUNDS</text>
  <text x="110" y="230" text-anchor="middle" font-size="6.3" fill="#334155">as well as pictures — unlocking 3,000 years of history!</text>
</svg>`,
    },
    {
      caption: 'Diagram Clue: 70-day drying with natron + Weighing of the Heart',
      svg: `<svg viewBox="0 0 220 245" width="100%" height="100%" font-family="Lexend, Segoe UI, Arial, sans-serif" xmlns="http://www.w3.org/2000/svg">
  <rect x="3" y="3" width="214" height="239" rx="7" fill="#fdfbf7" stroke="#b45309" stroke-width="1.5"/>
  <text x="110" y="18" text-anchor="middle" font-size="8.2" font-weight="800" fill="#78350f">70-DAY MUMMIFICATION &amp; MA'AT SCALE</text>
  <!-- Mummification Box -->
  <rect x="10" y="26" width="200" height="96" rx="5" fill="#fff" stroke="#78350f" stroke-width="1.2"/>
  <text x="110" y="39" text-anchor="middle" font-size="7.3" font-weight="800" fill="#78350f">1. WHY 70 DAYS &amp; NATRON SALT?</text>
  <rect x="18" y="46" width="90" height="34" rx="4" fill="#fffbeb" stroke="#d97706"/>
  <text x="63" y="59" text-anchor="middle" font-size="6.7" font-weight="800" fill="#0f172a">4 CANOPIC JARS</text>
  <text x="63" y="70" text-anchor="middle" font-size="6.1" fill="#334155">Lungs, liver, stomach,</text>
  <text x="63" y="77" text-anchor="middle" font-size="6.1" fill="#334155">intestines (Heart stays!)</text>
  <rect x="113" y="46" width="89" height="34" rx="4" fill="#eff6ff" stroke="#1e3a8a"/>
  <text x="157" y="59" text-anchor="middle" font-size="6.7" font-weight="800" fill="#1e3a8a">40 DAYS NATRON</text>
  <text x="157" y="70" text-anchor="middle" font-size="6.1" fill="#334155">Desert salt pulls out all</text>
  <text x="157" y="77" text-anchor="middle" font-size="6.1" fill="#334155">water so body never rots</text>
  <rect x="18" y="86" width="184" height="28" rx="4" fill="#f8fafc" stroke="#cbd5e1"/>
  <text x="110" y="98" text-anchor="middle" font-size="6.5" font-weight="700" fill="#0f172a">Days 41–70: Linen bandages + protective amulets wrapped tight</text>
  <text x="110" y="109" text-anchor="middle" font-size="6.3" fill="#b45309">Soul needed a recognisable body to live forever!</text>
  <!-- Scale Box -->
  <rect x="10" y="129" width="200" height="106" rx="5" fill="#fef3c7" fill-opacity="0.4" stroke="#b45309" stroke-width="1.3"/>
  <text x="110" y="142" text-anchor="middle" font-size="7.3" font-weight="800" fill="#0f172a">2. HALL OF OSIRIS: WEIGHING THE HEART</text>
  <line x1="110" y1="152" x2="110" y2="210" stroke="#0f172a" stroke-width="2.2"/>
  <line x1="56" y1="162" x2="164" y2="162" stroke="#0f172a" stroke-width="2"/>
  <line x1="56" y1="162" x2="56" y2="186" stroke="#475569"/>
  <line x1="164" y1="162" x2="164" y2="186" stroke="#475569"/>
  <rect x="33" y="186" width="46" height="20" rx="4" fill="#fee2e2" stroke="#991b1b"/>
  <text x="56" y="199" text-anchor="middle" font-size="6.8" font-weight="800" fill="#991b1b">HEART</text>
  <rect x="138" y="186" width="52" height="20" rx="4" fill="#ecfdf5" stroke="#047857"/>
  <text x="164" y="199" text-anchor="middle" font-size="6.5" font-weight="800" fill="#065f46">FEATHER</text>
  <text x="110" y="226" text-anchor="middle" font-size="6.6" font-weight="700" fill="#065f46">Light / balanced heart &rarr; Eternal Field of Reeds!</text>
</svg>`,
    },
    {
      caption: 'Diagram Clue: Diplomacy sealed 1258 BC peace after the Battle of Kadesh',
      svg: `<svg viewBox="0 0 220 245" width="100%" height="100%" font-family="Lexend, Segoe UI, Arial, sans-serif" xmlns="http://www.w3.org/2000/svg">
  <rect x="3" y="3" width="214" height="239" rx="7" fill="#fdfbf7" stroke="#b45309" stroke-width="1.5"/>
  <text x="110" y="18" text-anchor="middle" font-size="8.2" font-weight="800" fill="#78350f">HATSHEPSUT &amp; THE KADESH PEACE TREATY</text>
  <!-- Top: Punt -->
  <rect x="12" y="27" width="196" height="54" rx="5" fill="#ecfdf5" stroke="#047857" stroke-width="1.2"/>
  <text x="110" y="40" text-anchor="middle" font-size="7.3" font-weight="800" fill="#065f46">HATSHEPSUT: PEACEFUL TRADE TO PUNT</text>
  <text x="110" y="53" text-anchor="middle" font-size="6.5" fill="#0f172a">5 ships brought frankincense trees, ivory &amp; ebony</text>
  <text x="110" y="65" text-anchor="middle" font-size="6.5" fill="#334155">Built stunning terraced temple at Deir el-Bahri</text>
  <!-- Bottom: Kadesh Treaty -->
  <rect x="12" y="88" width="196" height="146" rx="5" fill="#fff" stroke="#1e3a8a" stroke-width="1.3"/>
  <text x="110" y="102" text-anchor="middle" font-size="7.3" font-weight="800" fill="#1e3a8a">RAMESSES II: KADESH TREATY (~1259 BC)</text>
  <rect x="20" y="110" width="76" height="32" rx="4" fill="#fef3c7" stroke="#b45309"/>
  <text x="58" y="124" text-anchor="middle" font-size="6.8" font-weight="800" fill="#78350f">EGYPTIANS</text>
  <text x="58" y="135" text-anchor="middle" font-size="6.1" fill="#334155">Ramesses II</text>
  <text x="110" y="129" text-anchor="middle" font-size="7.5" font-weight="800" fill="#991b1b">DRAW</text>
  <rect x="124" y="110" width="76" height="32" rx="4" fill="#e2e8f0" stroke="#475569"/>
  <text x="162" y="124" text-anchor="middle" font-size="6.8" font-weight="800" fill="#0f172a">HITTITES</text>
  <text x="162" y="135" text-anchor="middle" font-size="6.1" fill="#334155">Hattusili III</text>
  <!-- Silver/Clay Tablet -->
  <rect x="26" y="150" width="168" height="54" rx="4" fill="#f1f5f9" stroke="#334155" stroke-width="1.2"/>
  <text x="110" y="164" text-anchor="middle" font-size="7.1" font-weight="800" fill="#0f172a">WORLD'S OLDEST PEACE TREATY</text>
  <text x="110" y="176" text-anchor="middle" font-size="6.4" fill="#334155">1. Neither army attacks the other's land</text>
  <text x="110" y="187" text-anchor="middle" font-size="6.4" fill="#334155">2. Each helps the other against invaders</text>
  <text x="110" y="198" text-anchor="middle" font-size="6.4" fill="#334155">3. Carved on Karnak walls &amp; clay tablets</text>
  <text x="110" y="223" text-anchor="middle" font-size="6.6" font-weight="700" fill="#1e3a8a">Ended 15 years of costly chariot warfare!</text>
</svg>`,
    },
    {
      caption: 'Diagram Clue: From KV62 treasures (1323 BC) to Roman province (30 BC)',
      svg: `<svg viewBox="0 0 220 245" width="100%" height="100%" font-family="Lexend, Segoe UI, Arial, sans-serif" xmlns="http://www.w3.org/2000/svg">
  <rect x="3" y="3" width="214" height="239" rx="7" fill="#fdfbf7" stroke="#b45309" stroke-width="1.5"/>
  <text x="110" y="18" text-anchor="middle" font-size="8.2" font-weight="800" fill="#78350f">KV62 TREASURES &amp; CLEOPATRA VII (30 BC)</text>
  <!-- KV62 Top -->
  <rect x="11" y="26" width="198" height="84" rx="5" fill="#fffbeb" stroke="#b45309" stroke-width="1.2"/>
  <text x="110" y="39" text-anchor="middle" font-size="7.2" font-weight="800" fill="#78350f">1. VALLEY OF THE KINGS: KV62 (1922)</text>
  <path d="M22,52 L54,52 L54,68 L74,68 L74,84 L196,84 L196,102 L22,102 Z" fill="#e2e8f0" stroke="#475569"/>
  <rect x="88" y="88" width="100" height="11" fill="#fde68a" stroke="#b45309"/>
  <text x="138" y="96" text-anchor="middle" font-size="6.2" font-weight="800" fill="#78350f">5,398 Untouched Treasures!</text>
  <text x="130" y="61" font-size="6.4" font-weight="700" fill="#0f172a">Water Boy Hussein Abd el-Rassul</text>
  <text x="130" y="72" font-size="6.4" fill="#334155">spotted first stone step under sand</text>
  <!-- Cleopatra Bottom -->
  <rect x="11" y="117" width="198" height="118" rx="5" fill="#eff6ff" stroke="#1e3a8a" stroke-width="1.2"/>
  <text x="110" y="130" text-anchor="middle" font-size="7.2" font-weight="800" fill="#1e3a8a">2. QUEEN CLEOPATRA VII &amp; ROME (30 BC)</text>
  <rect x="20" y="138" width="180" height="40" rx="4" fill="#fff" stroke="#93c5fd"/>
  <text x="110" y="151" text-anchor="middle" font-size="6.8" font-weight="800" fill="#0f172a">Skilled Polyglot Pharaoh</text>
  <text x="110" y="162" text-anchor="middle" font-size="6.4" fill="#334155">Spoke 9 languages; allied with Caesar &amp; Mark Antony</text>
  <text x="110" y="172" text-anchor="middle" font-size="6.4" fill="#334155">to keep independent Egypt rich and strong</text>
  <text x="110" y="191" text-anchor="middle" font-size="8.5" font-weight="800" fill="#991b1b">&darr; 31–30 BC Defeat at Actium</text>
  <rect x="20" y="197" width="180" height="31" rx="4" fill="#fee2e2" stroke="#991b1b"/>
  <text x="110" y="210" text-anchor="middle" font-size="6.8" font-weight="800" fill="#991b1b">EGYPT BECOMES ROMAN PROVINCE</text>
  <text x="110" y="221" text-anchor="middle" font-size="6.3" fill="#0f172a">End of 3,000 years of independent Pharaoh rule</text>
</svg>`,
    },
  ],

  ks2_romans: [
    {
      caption: 'Diagram Clue: No chimney hole kept sparks out and smoked meat up above',
      svg: `<svg viewBox="0 0 220 245" width="100%" height="100%" font-family="Lexend, Segoe UI, Arial, sans-serif" xmlns="http://www.w3.org/2000/svg">
  <rect x="3" y="3" width="214" height="239" rx="7" fill="#fdfbf7" stroke="#7c2d12" stroke-width="1.5"/>
  <text x="110" y="18" text-anchor="middle" font-size="8.2" font-weight="800" fill="#7c2d12">CELTIC ROUNDHOUSE ROOF DESIGN</text>
  <!-- Cone Roof & Walls -->
  <polygon points="110,34 28,128 192,128" fill="#fde68a" stroke="#78350f" stroke-width="1.8"/>
  <rect x="44" y="128" width="132" height="58" fill="#f1f5f9" stroke="#78350f" stroke-width="1.6"/>
  <!-- Hearth Fire -->
  <ellipse cx="110" cy="180" rx="18" ry="6" fill="#64748b"/>
  <path d="M100,178 Q110,154 120,178 Z" fill="#ef4444"/>
  <path d="M105,178 Q110,164 115,178 Z" fill="#f59e0b"/>
  <!-- Smoke curling cleanly through thatch -->
  <path d="M110,152 Q102,135 112,118 Q120,104 108,86" fill="none" stroke="#64748b" stroke-width="1.6" stroke-dasharray="3,2"/>
  <!-- Callouts -->
  <rect x="16" y="42" width="68" height="24" rx="3" fill="#fff" stroke="#047857"/>
  <text x="50" y="53" text-anchor="middle" font-size="6.4" font-weight="800" fill="#065f46">NO CHIMNEY HOLE!</text>
  <text x="50" y="62" text-anchor="middle" font-size="5.8" fill="#334155">Stops gale sparks</text>
  <rect x="136" y="42" width="70" height="24" rx="3" fill="#fff" stroke="#7c2d12"/>
  <text x="171" y="53" text-anchor="middle" font-size="6.4" font-weight="800" fill="#7c2d12">STEEP THATCH</text>
  <text x="171" y="62" text-anchor="middle" font-size="5.8" fill="#334155">Rain runs straight off</text>
  <!-- Bottom summary -->
  <rect x="12" y="194" width="196" height="41" rx="5" fill="#fff" stroke="#0f172a"/>
  <text x="110" y="207" text-anchor="middle" font-size="6.8" font-weight="800" fill="#0f172a">CLEVER GENTLE SMOKE TRICK:</text>
  <text x="110" y="218" text-anchor="middle" font-size="6.4" fill="#334155">1. A chimney would fan wind &amp; ignite dry straw roof</text>
  <text x="110" y="229" text-anchor="middle" font-size="6.4" fill="#065f46">2. Slow smoke preserves rafter meat &amp; chases insects!</text>
</svg>`,
    },
    {
      caption: 'Diagram Clue: Why Claudius gambled 40,000 troops on Britain (AD 43)',
      svg: `<svg viewBox="0 0 220 245" width="100%" height="100%" font-family="Lexend, Segoe UI, Arial, sans-serif" xmlns="http://www.w3.org/2000/svg">
  <rect x="3" y="3" width="214" height="239" rx="7" fill="#fdfbf7" stroke="#7c2d12" stroke-width="1.5"/>
  <text x="110" y="18" text-anchor="middle" font-size="8.2" font-weight="800" fill="#7c2d12">WHY CLAUDIUS INVADED IN AD 43</text>
  <!-- Reason 1 -->
  <rect x="12" y="28" width="196" height="68" rx="5" fill="#fef2f2" stroke="#991b1b" stroke-width="1.3"/>
  <text x="110" y="42" text-anchor="middle" font-size="7.4" font-weight="800" fill="#991b1b">REASON 1: CLAUDIUS'S PERSONAL GAMBLE</text>
  <text x="110" y="55" text-anchor="middle" font-size="6.5" fill="#0f172a">• Unexpected Emperor — mocked for a limp &amp; stammer</text>
  <text x="110" y="66" text-anchor="middle" font-size="6.5" fill="#0f172a">• Roman Senate doubted him without army glory</text>
  <text x="110" y="77" text-anchor="middle" font-size="6.5" font-weight="700" fill="#7c2d12">• Winning Britain (even beating Caesar's trips!) = respect!</text>
  <text x="110" y="90" text-anchor="middle" font-size="6.2" font-weight="700" fill="#991b1b">Arrived at Colchester with WAR ELEPHANTS!</text>
  <!-- Reason 2 -->
  <rect x="12" y="104" width="196" height="84" rx="5" fill="#fffbeb" stroke="#b45309" stroke-width="1.3"/>
  <text x="110" y="118" text-anchor="middle" font-size="7.4" font-weight="800" fill="#78350f">REASON 2: BRITAIN'S WEALTH &amp; METALS</text>
  <rect x="20" y="126" width="84" height="22" rx="3" fill="#fff" stroke="#d97706"/><text x="62" y="140" text-anchor="middle" font-size="6.6" font-weight="700" fill="#0f172a">Tin, Lead &amp; Silver</text>
  <rect x="116" y="126" width="84" height="22" rx="3" fill="#fff" stroke="#d97706"/><text x="158" y="140" text-anchor="middle" font-size="6.6" font-weight="700" fill="#0f172a">Iron &amp; Gold Mines</text>
  <rect x="20" y="154" width="84" height="22" rx="3" fill="#fff" stroke="#d97706"/><text x="62" y="168" text-anchor="middle" font-size="6.6" font-weight="700" fill="#0f172a">Wheat &amp; Wool</text>
  <rect x="116" y="154" width="84" height="22" rx="3" fill="#fff" stroke="#d97706"/><text x="158" y="168" text-anchor="middle" font-size="6.6" font-weight="700" fill="#0f172a">Hunting Dogs &amp; Tax</text>
  <!-- Outcome banner -->
  <rect x="12" y="196" width="196" height="38" rx="5" fill="#0f172a"/>
  <text x="110" y="211" text-anchor="middle" font-size="7" font-weight="800" fill="#fde68a">AD 43: 40,000 LEGIONARIES + AUXILIARIES</text>
  <text x="110" y="224" text-anchor="middle" font-size="6.5" fill="#f8fafc">Richborough beach landing &rarr; Medway &rarr; Camulodunum</text>
</svg>`,
    },
    {
      caption: 'Diagram Clue: How 10,000 legionaries defeated a much larger force',
      svg: `<svg viewBox="0 0 220 245" width="100%" height="100%" font-family="Lexend, Segoe UI, Arial, sans-serif" xmlns="http://www.w3.org/2000/svg">
  <rect x="3" y="3" width="214" height="239" rx="7" fill="#fdfbf7" stroke="#7c2d12" stroke-width="1.5"/>
  <text x="110" y="18" text-anchor="middle" font-size="8.2" font-weight="800" fill="#7c2d12">WATLING STREET BATTLEFIELD (AD 61)</text>
  <!-- Steep valley sides -->
  <rect x="12" y="26" width="196" height="156" rx="5" fill="#ecfdf5" stroke="#334155" stroke-width="1.2"/>
  <polygon points="12,26 42,26 30,182 12,182" fill="#94a3b8" fill-opacity="0.45"/>
  <polygon points="208,26 178,26 190,182 208,182" fill="#94a3b8" fill-opacity="0.45"/>
  <text x="110" y="40" text-anchor="middle" font-size="7" font-weight="800" fill="#065f46">NARROW WOODED GORGE (Cannot surround!)</text>
  <!-- Roman wedges -->
  <polygon points="56,50 100,50 78,84" fill="#991b1b" stroke="#0f172a"/>
  <polygon points="120,50 164,50 142,84" fill="#991b1b" stroke="#0f172a"/>
  <text x="110" y="65" text-anchor="middle" font-size="6.6" font-weight="800" fill="#fff">ROMAN</text>
  <text x="110" y="96" text-anchor="middle" font-size="6.7" font-weight="800" fill="#991b1b">Pilum Javelins + Curved Scutum Shields</text>
  <text x="110" y="107" text-anchor="middle" font-size="6.3" fill="#0f172a">Short gladius stabs at close quarters</text>
  <!-- Iceni crowd -->
  <rect x="44" y="118" width="132" height="24" rx="4" fill="#fef3c7" stroke="#b45309"/>
  <text x="110" y="133" text-anchor="middle" font-size="6.8" font-weight="800" fill="#78350f">CROWDED ICENI WARRIORS</text>
  <!-- Wagons behind -->
  <rect x="34" y="149" width="152" height="24" rx="4" fill="#e2e8f0" stroke="#0f172a" stroke-dasharray="3,2"/>
  <text x="110" y="164" text-anchor="middle" font-size="6.6" font-weight="800" fill="#0f172a">WOODEN WAGONS BLOCKED RETREAT!</text>
  <!-- Key Takeaways -->
  <rect x="12" y="188" width="196" height="47" rx="5" fill="#fff" stroke="#7c2d12"/>
  <text x="110" y="201" text-anchor="middle" font-size="6.8" font-weight="800" fill="#7c2d12">WHY TRAINING BEAT NUMBERS:</text>
  <text x="110" y="213" text-anchor="middle" font-size="6.4" fill="#334155">1. Narrow valley stopped Britons outflanking Rome</text>
  <text x="110" y="225" text-anchor="middle" font-size="6.4" fill="#334155">2. Armour + shields + trapped wagons sealed defeat</text>
</svg>`,
    },
    {
      caption: 'Diagram Clue: Control border crossings, trade taxes, and frontier patrols',
      svg: `<svg viewBox="0 0 220 245" width="100%" height="100%" font-family="Lexend, Segoe UI, Arial, sans-serif" xmlns="http://www.w3.org/2000/svg">
  <rect x="3" y="3" width="214" height="239" rx="7" fill="#fdfbf7" stroke="#7c2d12" stroke-width="1.5"/>
  <text x="110" y="18" text-anchor="middle" font-size="8.2" font-weight="800" fill="#7c2d12">HADRIAN'S WALL SYSTEM (73 MILES, AD 122)</text>
  <!-- Cross Section -->
  <rect x="10" y="27" width="200" height="86" rx="5" fill="#eff6ff" stroke="#1e3a8a"/>
  <text x="32" y="42" font-size="6.6" font-weight="800" fill="#1e3a8a">NORTH (Caledonia)</text>
  <!-- Ditch -->
  <polygon points="22,88 38,104 64,104 80,88" fill="#cbd5e1" stroke="#334155"/>
  <text x="51" y="83" text-anchor="middle" font-size="6" font-weight="700" fill="#334155">Deep Ditch</text>
  <!-- Wall & Gate -->
  <rect x="86" y="46" width="44" height="58" fill="#e2e8f0" stroke="#0f172a" stroke-width="1.5"/>
  <rect x="101" y="72" width="14" height="32" rx="6" fill="#78350f"/>
  <text x="108" y="61" text-anchor="middle" font-size="6.5" font-weight="800" fill="#0f172a">15ft WALL</text>
  <!-- Fort behind -->
  <rect x="142" y="62" width="58" height="42" fill="#fee2e2" stroke="#991b1b"/>
  <text x="171" y="79" text-anchor="middle" font-size="6.6" font-weight="800" fill="#991b1b">FORT (1 of 16)</text>
  <text x="171" y="92" text-anchor="middle" font-size="5.9" fill="#0f172a">Vindolanda, Baths</text>
  <!-- Three Jobs -->
  <rect x="10" y="120" width="200" height="115" rx="5" fill="#fff" stroke="#0f172a" stroke-width="1.2"/>
  <text x="110" y="134" text-anchor="middle" font-size="7.3" font-weight="800" fill="#0f172a">3 REASONS HADRIAN BUILT THIS SYSTEM</text>
  <text x="18" y="150" font-size="6.6" font-weight="700" fill="#7c2d12">1. Gate Check &amp; Customs Taxes:</text>
  <text x="18" y="160" font-size="6.3" fill="#334155">Every Milecastle checked traders moving north-south</text>
  <text x="18" y="176" font-size="6.6" font-weight="700" fill="#1e3a8a">2. Mark Clear Frontier Edge:</text>
  <text x="18" y="186" font-size="6.3" fill="#334155">Separated peaceful Roman Britain from northern tribes</text>
  <text x="18" y="202" font-size="6.6" font-weight="700" fill="#065f46">3. Diverse Global Garrison:</text>
  <text x="18" y="212" font-size="6.3" fill="#334155">Auxiliary soldiers came from North Africa, Syria &amp; Gaul</text>
  <text x="110" y="228" text-anchor="middle" font-size="6.2" font-weight="700" fill="#475569">(Notice: Wooden letters from Vindolanda show daily life!)</text>
</svg>`,
    },
    {
      caption: 'Diagram Clue: Cambered 4-layer roads & fresh aqueduct water',
      svg: `<svg viewBox="0 0 220 245" width="100%" height="100%" font-family="Lexend, Segoe UI, Arial, sans-serif" xmlns="http://www.w3.org/2000/svg">
  <rect x="3" y="3" width="214" height="239" rx="7" fill="#fdfbf7" stroke="#7c2d12" stroke-width="1.5"/>
  <text x="110" y="18" text-anchor="middle" font-size="8.2" font-weight="800" fill="#7c2d12">ROMAN ENGINEERING: ROADS &amp; WATER</text>
  <!-- Top: Road Cross Section -->
  <rect x="11" y="26" width="198" height="106" rx="5" fill="#fff" stroke="#334155" stroke-width="1.2"/>
  <text x="110" y="39" text-anchor="middle" font-size="7.3" font-weight="800" fill="#0f172a">1. STRAIGHT CAMBERED ROAD LAYERS</text>
  <!-- Left & right ditches -->
  <polygon points="18,66 28,84 42,66" fill="#93c5fd" stroke="#1d4ed8"/>
  <polygon points="178,66 188,84 202,66" fill="#93c5fd" stroke="#1d4ed8"/>
  <text x="27" y="96" font-size="5.8" font-weight="700" fill="#1d4ed8">Ditch</text>
  <text x="181" y="96" font-size="5.8" font-weight="700" fill="#1d4ed8">Ditch</text>
  <!-- 4 Layers -->
  <path d="M44,64 Q110,55 176,64 L176,72 L44,72 Z" fill="#cbd5e1" stroke="#0f172a"/>
  <rect x="44" y="72" width="132" height="11" fill="#fde68a" stroke="#78350f"/>
  <rect x="44" y="83" width="132" height="11" fill="#94a3b8" stroke="#334155"/>
  <rect x="44" y="94" width="132" height="12" fill="#475569" stroke="#0f172a"/>
  <text x="110" y="69" text-anchor="middle" font-size="6" font-weight="800" fill="#0f172a">Cambered Top Slabs (rain runs off)</text>
  <text x="110" y="80" text-anchor="middle" font-size="6" font-weight="700" fill="#78350f">Crushed Gravel &amp; Chalk</text>
  <text x="110" y="91" text-anchor="middle" font-size="6" font-weight="700" fill="#fff">Tight Stones</text>
  <text x="110" y="103" text-anchor="middle" font-size="6" font-weight="700" fill="#fff">Large Foundation Slabs</text>
  <text x="110" y="122" text-anchor="middle" font-size="6.4" font-weight="700" fill="#1e3a8a">Fast marching legions, mail &amp; trade carts year-round!</text>
  <!-- Bottom: Aqueduct & Baths -->
  <rect x="11" y="138" width="198" height="96" rx="5" fill="#eff6ff" stroke="#1e3a8a" stroke-width="1.2"/>
  <text x="110" y="151" text-anchor="middle" font-size="7.3" font-weight="800" fill="#1e3a8a">2. AQUEDUCTS &amp; PUBLIC HYGIENE</text>
  <rect x="20" y="160" width="54" height="24" rx="4" fill="#fff" stroke="#1d4ed8"/>
  <text x="47" y="175" text-anchor="middle" font-size="6.4" font-weight="700" fill="#1e3a8a">Clean Springs</text>
  <line x1="74" y1="172" x2="108" y2="178" stroke="#2563eb" stroke-width="3"/>
  <rect x="108" y="162" width="92" height="32" rx="4" fill="#fff" stroke="#047857"/>
  <text x="154" y="176" text-anchor="middle" font-size="6.6" font-weight="800" fill="#065f46">TOWNS &amp; BATHHOUSES</text>
  <text x="154" y="187" text-anchor="middle" font-size="6" fill="#334155">Aquae Sulis • Hypocausts</text>
  <text x="110" y="210" text-anchor="middle" font-size="6.5" font-weight="700" fill="#0f172a">Fresh drinking fountains + flushable sewers cut disease</text>
  <text x="110" y="223" text-anchor="middle" font-size="6.2" fill="#475569">(Though most countryside farms kept roundhouses!)</text>
</svg>`,
    },
    {
      caption: 'Diagram Clue: AD 410 collapse of coins vs. lasting Roman legacies today',
      svg: `<svg viewBox="0 0 220 245" width="100%" height="100%" font-family="Lexend, Segoe UI, Arial, sans-serif" xmlns="http://www.w3.org/2000/svg">
  <rect x="3" y="3" width="214" height="239" rx="7" fill="#fdfbf7" stroke="#7c2d12" stroke-width="1.5"/>
  <text x="110" y="18" text-anchor="middle" font-size="8.2" font-weight="800" fill="#7c2d12">AD 410 DEPARTURE &amp; ROMAN LEGACY</text>
  <!-- Top: Why Left -->
  <rect x="11" y="26" width="198" height="44" rx="4" fill="#fee2e2" stroke="#991b1b"/>
  <text x="110" y="39" text-anchor="middle" font-size="7.1" font-weight="800" fill="#991b1b">WHY LEGIONS LEFT (c. AD 410)</text>
  <text x="110" y="51" text-anchor="middle" font-size="6.4" fill="#0f172a">Raids hit Britain while armies were pulled to guard Rome;</text>
  <text x="110" y="61" text-anchor="middle" font-size="6.4" font-weight="700" fill="#7c2d12">Honorius told towns: defend yourselves!</text>
  <!-- Middle: What Ended vs What Lasted -->
  <rect x="11" y="77" width="96" height="114" rx="5" fill="#f8fafc" stroke="#64748b"/>
  <text x="59" y="90" text-anchor="middle" font-size="7" font-weight="800" fill="#334155">WHAT STOPPED</text>
  <text x="59" y="106" text-anchor="middle" font-size="6.4" fill="#0f172a">• No Roman gold coins</text>
  <text x="59" y="117" text-anchor="middle" font-size="6.2" fill="#475569">paid to garrison towns</text>
  <text x="59" y="133" text-anchor="middle" font-size="6.4" fill="#0f172a">• Families buried</text>
  <text x="59" y="144" text-anchor="middle" font-size="6.2" fill="#475569">Hoxne silver hoards</text>
  <text x="59" y="160" text-anchor="middle" font-size="6.4" fill="#0f172a">• Pipe baths &amp; villas</text>
  <text x="59" y="171" text-anchor="middle" font-size="6.2" fill="#475569">slowly fell into ruin</text>

  <rect x="113" y="77" width="96" height="114" rx="5" fill="#ecfdf5" stroke="#047857" stroke-width="1.3"/>
  <text x="161" y="90" text-anchor="middle" font-size="7" font-weight="800" fill="#065f46">LASTING LEGACIES</text>
  <text x="161" y="106" text-anchor="middle" font-size="6.4" font-weight="700" fill="#0f172a">• Straight A-Roads</text>
  <text x="161" y="117" text-anchor="middle" font-size="6.2" fill="#334155">(Watling St, Fosse Way)</text>
  <text x="161" y="133" text-anchor="middle" font-size="6.4" font-weight="700" fill="#0f172a">• "-chester" Cities</text>
  <text x="161" y="144" text-anchor="middle" font-size="6.2" fill="#334155">(Manchester, Chester)</text>
  <text x="161" y="160" text-anchor="middle" font-size="6.4" font-weight="700" fill="#0f172a">• ABC &amp; Months</text>
  <text x="161" y="171" text-anchor="middle" font-size="6.2" fill="#334155">(July, August, numbers)</text>
  <!-- Bottom -->
  <rect x="11" y="198" width="198" height="36" rx="5" fill="#0f172a"/>
  <text x="110" y="213" text-anchor="middle" font-size="6.8" font-weight="800" fill="#fde68a">Nearly 400 years of Roman rule reshaped towns,</text>
  <text x="110" y="224" text-anchor="middle" font-size="6.6" fill="#f8fafc">roads, writing, and daily life across Britain!</text>
</svg>`,
    },
  ],
};

const HEAD_STARTERS = {
  ks2_stone_to_iron_age: [
    {
      starterA: 'During freezing Ice Age winters, flint handaxes and caves helped my family survive because...',
      starterB: 'With thick green forests growing and sea water covering Doggerland, our life at Star Carr has changed because...',
    },
    {
      starterA: 'Following wild deer, river fish, and hazelnuts through the forest is better for my group because...',
      starterB: 'Living in our Skara Brae stone house with tame sheep and stored barley has changed daily life because...',
    },
    {
      starterA: 'Without cranes or wheels, our team moved 25-tonne sarsens and locked lintels on top by...',
      starterB: 'My family walked hundreds of miles to Durrington Walls for midwinter sunset feasts because...',
    },
    {
      starterA: 'Originally from central Europe, I travelled across the sea to Britain bringing copper, gold, and...',
      starterB: 'Underground at Great Orme, we dig out green copper ore which smiths must mix with Cornish tin so...',
    },
    {
      starterA: 'Escaping the sudden fire in our timber stilt house, my family had to leave behind everyday...',
      starterB: 'Digging in wet, oxygen-free Fenland mud preserved Must Farm’s wood, wool, and porridge so well because...',
    },
    {
      starterA: 'With red-hot iron ploughs, deep ramparts, and fine gold torcs, our Celtic hillfort tribe...',
      starterB: 'Rome wants to conquer Britain for its rich wheat harvests and metals, and we noticed Celtic tribes...',
    },
  ],
  ks2_ancient_egypt: [
    {
      starterA: 'Each summer, the River Nile flood and my wooden shaduf keep our Black Land crops growing because...',
      starterB: 'Sailing wooden grain boats along the Nile connects Upper and Lower Egypt because going north we...',
    },
    {
      starterA: 'Our Giza work crew moves heavy 2.5-tonne limestone blocks across wet sand while receiving...',
      starterB: 'As a skilled tomb painter living in our own walled village at Deir el-Medina, daily life includes...',
    },
    {
      starterA: 'After years of training in temple school, mastering 700 hieroglyphs and papyrus rolls lets me...',
      starterB: 'Because the Rosetta Stone carved the same message in Greek, matching the royal cartouches proved...',
    },
    {
      starterA: 'As chief embalmer, I pack the body in drying natron salt for forty days while leaving the heart inside because...',
      starterB: 'Entering Osiris’s hall, I hope my heart balances evenly with Ma’at’s Feather of Truth so...',
    },
    {
      starterA: 'Sending my five Red Sea ships to peaceful Punt brought frankincense, gold, and trade wealth without...',
      starterB: 'After fifteen years of stalemate at Kadesh, signing the 1258 BC silver treaty with the Hittites meant...',
    },
    {
      starterA: 'Standing beside Howard Carter as we peered through the sealed KV62 doorway, what amazed our team most was...',
      starterB: 'As the first Ptolemaic ruler to speak Egyptian alongside eight other languages, I tried to protect Alexandria by...',
    },
  ],
  ks2_romans: [
    {
      starterA: 'Our Iron Age tribe takes pride in our warm thatched roundhouses, barley fields, and...',
      starterB: 'Coming from paved stone cities in Rome with aqueducts and baths, rural Britain looks unusual because...',
    },
    {
      starterA: 'Marching behind our curved scutum shields in a tight tortoise formation gives us confidence because...',
      starterB: 'Even facing trained Roman legions, our British warriors are ready to fight beside Caratacus because...',
    },
    {
      starterA: 'After Roman tax officers seized Iceni land and mistreated our queen, our tribe marched because...',
      starterB: 'When Boudicca’s rebels reached our timber shops in Londinium, the whole town...',
    },
    {
      starterA: 'Standing watch along a cold, windswept Milecastle far from my home province feels...',
      starterB: 'When Roman troops built a 15-foot stone wall across our hills with Milecastle customs gates, trading became...',
    },
    {
      starterA: 'Living inside a stone country villa with mosaic floors and underfloor hypocaust heating feels...',
      starterB: 'Out on our rural farm far from town markets, our daily work still looks much like earlier times because...',
    },
    {
      starterA: 'With Roman troops sailing away in AD 410 and raiders attacking the coast, our family buried silver hoards because...',
      starterB: 'Looking around a modern British town today, we still use Roman legacies such as...',
    },
  ],
};

module.exports = { SVGS, HEAD_STARTERS };
