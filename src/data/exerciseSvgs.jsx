// Minimal line-art SVG diagrams for each of the 13 physio exercises
// Style: stroke-only, warm accent highlights for the active movement part

const S = '#B8893A' // accent - active/moving part
const D = '#4A4540' // dim - static body/ground

export const ExerciseSvgs = {
  1: () => (
    // Hip Flexion Alphabet — seated, one leg raised straight, dotted arc below foot
    <svg viewBox="0 0 110 72" fill="none" strokeLinecap="round" strokeLinejoin="round">
      {/* Ground */}
      <line x1="2" y1="62" x2="52" y2="62" stroke={D} strokeWidth="1"/>
      {/* Head */}
      <circle cx="18" cy="14" r="6" stroke={D} strokeWidth="1.6"/>
      {/* Torso (seated upright) */}
      <line x1="18" y1="20" x2="18" y2="42" stroke={D} strokeWidth="1.6"/>
      {/* Hip */}
      <line x1="8" y1="42" x2="28" y2="42" stroke={D} strokeWidth="1.6"/>
      {/* Left leg on ground */}
      <line x1="8" y1="42" x2="4" y2="62" stroke={D} strokeWidth="1.6"/>
      <line x1="4" y1="62" x2="22" y2="62" stroke={D} strokeWidth="1.4"/>
      {/* Right leg raised straight out */}
      <line x1="28" y1="42" x2="78" y2="32" stroke={S} strokeWidth="2"/>
      {/* Foot */}
      <ellipse cx="82" cy="30" rx="5" ry="3.5" stroke={S} strokeWidth="1.6"/>
      {/* Alphabet trace arc (dotted) */}
      <path d="M76 40 Q88 28 96 36 Q92 48 82 46" stroke={S} strokeWidth="1.2" strokeDasharray="3,3"/>
      {/* Movement arrow */}
      <path d="M90 34 L96 36 L90 40" stroke={S} strokeWidth="1.2"/>
    </svg>
  ),
  2: () => (
    // Brettzel Stretch — side-lying, top leg 90°, chest rotating open
    <svg viewBox="0 0 120 70" fill="none" strokeLinecap="round" strokeLinejoin="round">
      {/* Ground */}
      <line x1="2" y1="60" x2="118" y2="60" stroke={D} strokeWidth="1"/>
      {/* Head */}
      <circle cx="12" cy="38" r="6" stroke={D} strokeWidth="1.6"/>
      {/* Body horizontal */}
      <line x1="18" y1="38" x2="65" y2="42" stroke={D} strokeWidth="1.6"/>
      {/* Bottom leg straight */}
      <line x1="65" y1="42" x2="100" y2="48" stroke={D} strokeWidth="1.6"/>
      <line x1="100" y1="48" x2="112" y2="54" stroke={D} strokeWidth="1.4"/>
      {/* Top leg bent at 90° — thigh forward */}
      <line x1="58" y1="38" x2="80" y2="20" stroke={S} strokeWidth="2"/>
      {/* Lower part of top leg (hanging down at 90°) */}
      <line x1="80" y1="20" x2="88" y2="38" stroke={S} strokeWidth="2"/>
      {/* Chest rotation arrow */}
      <path d="M38 30 Q42 16 52 22" stroke={S} strokeWidth="1.4" strokeDasharray="3,3"/>
      <path d="M50 18 L52 22 L47 23" stroke={S} strokeWidth="1.4"/>
      {/* Arms stacked label area */}
      <line x1="30" y1="36" x2="50" y2="32" stroke={D} strokeWidth="1.3"/>
    </svg>
  ),
  3: () => (
    // Figure 4 Piriformis — on back, ankle over knee forming "4"
    <svg viewBox="0 0 120 72" fill="none" strokeLinecap="round" strokeLinejoin="round">
      {/* Ground/mat */}
      <line x1="2" y1="62" x2="118" y2="62" stroke={D} strokeWidth="1"/>
      {/* Body on back */}
      <line x1="14" y1="40" x2="75" y2="40" stroke={D} strokeWidth="1.6"/>
      {/* Head */}
      <circle cx="9" cy="40" r="6" stroke={D} strokeWidth="1.6"/>
      {/* Left leg bent (knee up) — the crossed leg */}
      <line x1="75" y1="40" x2="88" y2="22" stroke={D} strokeWidth="1.6"/>
      <line x1="88" y1="22" x2="100" y2="40" stroke={D} strokeWidth="1.6"/>
      {/* Right leg (ankle over left knee) — creating figure 4 */}
      <line x1="68" y1="40" x2="88" y2="28" stroke={S} strokeWidth="2"/>
      <line x1="88" y1="28" x2="94" y2="34" stroke={S} strokeWidth="1.8"/>
      {/* Ankle resting on knee — dotted cross indicator */}
      <circle cx="88" cy="28" r="3.5" stroke={S} strokeWidth="1.4" strokeDasharray="2,2"/>
      {/* Hands pulling thigh */}
      <path d="M50 36 Q60 24 72 28" stroke={S} strokeWidth="1.4" strokeDasharray="3,3"/>
      {/* Arrow showing pull direction */}
      <path d="M70 25 L72 28 L68 30" stroke={S} strokeWidth="1.4"/>
    </svg>
  ),
  4: () => (
    // Bridge Walkout — bridge position, feet walking out
    <svg viewBox="0 0 120 75" fill="none" strokeLinecap="round" strokeLinejoin="round">
      {/* Ground */}
      <line x1="2" y1="65" x2="118" y2="65" stroke={D} strokeWidth="1"/>
      {/* Head/shoulders on ground */}
      <circle cx="12" cy="58" r="6" stroke={D} strokeWidth="1.6"/>
      <line x1="18" y1="58" x2="40" y2="55" stroke={D} strokeWidth="1.6"/>
      {/* Arched back (bridge curve) */}
      <path d="M40 55 Q55 22 75 32" stroke={S} strokeWidth="2"/>
      {/* Hips at top */}
      <circle cx="57" cy="24" r="4" stroke={S} strokeWidth="1.6"/>
      {/* Legs going down to feet */}
      <line x1="75" y1="32" x2="90" y2="58" stroke={D} strokeWidth="1.6"/>
      <line x1="90" y1="58" x2="103" y2="65" stroke={D} strokeWidth="1.4"/>
      {/* Second foot position (walked out) */}
      <line x1="103" y1="65" x2="115" y2="65" stroke={S} strokeWidth="1.6" strokeDasharray="4,2"/>
      {/* Arrow showing feet walking */}
      <path d="M108 62 L115 65 L109 68" stroke={S} strokeWidth="1.3"/>
    </svg>
  ),
  5: () => (
    // Open Book — side-lying, top arm rotating open
    <svg viewBox="0 0 120 70" fill="none" strokeLinecap="round" strokeLinejoin="round">
      {/* Ground */}
      <line x1="2" y1="62" x2="118" y2="62" stroke={D} strokeWidth="1"/>
      {/* Head */}
      <circle cx="12" cy="40" r="6" stroke={D} strokeWidth="1.6"/>
      {/* Body */}
      <line x1="18" y1="40" x2="65" y2="44" stroke={D} strokeWidth="1.6"/>
      {/* Knees bent (stacked) */}
      <line x1="65" y1="44" x2="82" y2="28" stroke={D} strokeWidth="1.6"/>
      <line x1="82" y1="28" x2="92" y2="44" stroke={D} strokeWidth="1.6"/>
      {/* Bottom arm forward */}
      <line x1="30" y1="38" x2="60" y2="32" stroke={D} strokeWidth="1.4"/>
      {/* Top arm starting position (stacked) */}
      <line x1="30" y1="40" x2="60" y2="34" stroke={D} strokeWidth="1.4" strokeDasharray="3,2"/>
      {/* Top arm rotating back/open — arc */}
      <path d="M30 40 Q30 18 55 14 Q68 10 72 22" stroke={S} strokeWidth="2"/>
      {/* Arrow at end of rotation */}
      <path d="M69 18 L72 22 L67 24" stroke={S} strokeWidth="1.4"/>
    </svg>
  ),
  6: () => (
    // Single Leg Bridge Elevated — heels on step, one leg up
    <svg viewBox="0 0 120 75" fill="none" strokeLinecap="round" strokeLinejoin="round">
      {/* Ground */}
      <line x1="2" y1="68" x2="118" y2="68" stroke={D} strokeWidth="1"/>
      {/* Step/elevated surface */}
      <rect x="72" y="56" width="42" height="12" rx="2" stroke={D} strokeWidth="1.4"/>
      {/* Head/shoulders */}
      <circle cx="12" cy="58" r="6" stroke={D} strokeWidth="1.6"/>
      <line x1="18" y1="58" x2="40" y2="55" stroke={D} strokeWidth="1.6"/>
      {/* Bridge arc (back arched) */}
      <path d="M40 55 Q55 24 74 34" stroke={S} strokeWidth="2"/>
      <circle cx="57" cy="26" r="4" stroke={S} strokeWidth="1.6"/>
      {/* Grounded leg (heel on step) */}
      <line x1="74" y1="34" x2="85" y2="56" stroke={D} strokeWidth="1.6"/>
      {/* Raised leg (straight up) */}
      <line x1="68" y1="38" x2="62" y2="12" stroke={S} strokeWidth="2"/>
      <ellipse cx="62" cy="9" rx="4" ry="3" stroke={S} strokeWidth="1.6"/>
    </svg>
  ),
  7: () => (
    // Clamshell with Band — side-lying, top knee lifting open
    <svg viewBox="0 0 120 72" fill="none" strokeLinecap="round" strokeLinejoin="round">
      {/* Ground */}
      <line x1="2" y1="63" x2="118" y2="63" stroke={D} strokeWidth="1"/>
      {/* Head */}
      <circle cx="12" cy="42" r="6" stroke={D} strokeWidth="1.6"/>
      {/* Body */}
      <line x1="18" y1="42" x2="60" y2="46" stroke={D} strokeWidth="1.6"/>
      {/* Bottom knee bent */}
      <line x1="60" y1="46" x2="74" y2="32" stroke={D} strokeWidth="1.6"/>
      <line x1="74" y1="32" x2="88" y2="46" stroke={D} strokeWidth="1.6"/>
      <line x1="88" y1="46" x2="102" y2="54" stroke={D} strokeWidth="1.4"/>
      {/* Top knee (open/lifted) — the clamshell action */}
      <line x1="60" y1="44" x2="68" y2="24" stroke={S} strokeWidth="2"/>
      <line x1="68" y1="24" x2="86" y2="34" stroke={S} strokeWidth="2"/>
      {/* Band between knees (curved line) */}
      <path d="M74 32 Q78 28 68 24" stroke={S} strokeWidth="1.4" strokeDasharray="2,2"/>
      {/* Arc showing clamshell open direction */}
      <path d="M66 42 Q62 30 68 24" stroke={S} strokeWidth="1.2" strokeDasharray="3,3"/>
      {/* Arrow */}
      <path d="M65 27 L68 24 L70 28" stroke={S} strokeWidth="1.3"/>
    </svg>
  ),
  8: () => (
    // Copenhagen Hip Adduction — side plank, top foot on chair, lower leg lifting
    <svg viewBox="0 0 120 72" fill="none" strokeLinecap="round" strokeLinejoin="round">
      {/* Ground */}
      <line x1="2" y1="65" x2="118" y2="65" stroke={D} strokeWidth="1"/>
      {/* Chair/step */}
      <rect x="80" y="28" width="34" height="8" rx="2" stroke={D} strokeWidth="1.4"/>
      <line x1="82" y1="36" x2="82" y2="65" stroke={D} strokeWidth="1.2"/>
      <line x1="112" y1="36" x2="112" y2="65" stroke={D} strokeWidth="1.2"/>
      {/* Head */}
      <circle cx="12" cy="32" r="6" stroke={D} strokeWidth="1.6"/>
      {/* Side plank body (diagonal) */}
      <line x1="18" y1="34" x2="70" y2="55" stroke={D} strokeWidth="1.6"/>
      {/* Support arm on ground */}
      <line x1="15" y1="38" x2="28" y2="65" stroke={D} strokeWidth="1.6"/>
      {/* Top leg straight to chair */}
      <line x1="70" y1="46" x2="94" y2="32" stroke={D} strokeWidth="1.6"/>
      {/* Lower leg lifting up */}
      <line x1="70" y1="55" x2="56" y2="42" stroke={S} strokeWidth="2"/>
      <ellipse cx="54" cy="40" rx="4" ry="3" stroke={S} strokeWidth="1.6"/>
      {/* Arrow showing lift */}
      <path d="M58 38 L54 40 L58 44" stroke={S} strokeWidth="1.3"/>
    </svg>
  ),
  9: () => (
    // Side Alphabets — all fours, one leg out to side, tracing
    <svg viewBox="0 0 120 80" fill="none" strokeLinecap="round" strokeLinejoin="round">
      {/* Ground */}
      <line x1="2" y1="70" x2="118" y2="70" stroke={D} strokeWidth="1"/>
      {/* Head */}
      <circle cx="14" cy="24" r="6" stroke={D} strokeWidth="1.6"/>
      {/* Spine (all-fours, roughly horizontal) */}
      <line x1="20" y1="28" x2="65" y2="30" stroke={D} strokeWidth="1.6"/>
      {/* Front left arm */}
      <line x1="25" y1="28" x2="20" y2="50" stroke={D} strokeWidth="1.6"/>
      <line x1="20" y1="50" x2="14" y2="52" stroke={D} strokeWidth="1.4"/>
      {/* Front right arm */}
      <line x1="35" y1="28" x2="32" y2="50" stroke={D} strokeWidth="1.6"/>
      <line x1="32" y1="50" x2="26" y2="52" stroke={D} strokeWidth="1.4"/>
      {/* Back right leg grounded */}
      <line x1="60" y1="30" x2="68" y2="54" stroke={D} strokeWidth="1.6"/>
      <line x1="68" y1="54" x2="60" y2="56" stroke={D} strokeWidth="1.4"/>
      {/* Back left leg extended out to side */}
      <line x1="55" y1="30" x2="88" y2="22" stroke={S} strokeWidth="2"/>
      <ellipse cx="92" cy="20" rx="5" ry="3.5" stroke={S} strokeWidth="1.6"/>
      {/* Alphabet trace (small dotted arc) */}
      <path d="M86 28 Q96 18 104 26 Q100 36 92 34" stroke={S} strokeWidth="1.2" strokeDasharray="2,3"/>
    </svg>
  ),
  10: () => (
    // Resisted Hip Medial Rotation — seated, feet rotating outward, band at ankles
    <svg viewBox="0 0 110 75" fill="none" strokeLinecap="round" strokeLinejoin="round">
      {/* Ground */}
      <line x1="2" y1="64" x2="108" y2="64" stroke={D} strokeWidth="1"/>
      {/* Seated figure on bench/box */}
      <rect x="20" y="46" width="56" height="10" rx="2" stroke={D} strokeWidth="1.3"/>
      {/* Head */}
      <circle cx="48" cy="14" r="6" stroke={D} strokeWidth="1.6"/>
      {/* Torso */}
      <line x1="48" y1="20" x2="48" y2="46" stroke={D} strokeWidth="1.6"/>
      {/* Hip width */}
      <line x1="34" y1="46" x2="62" y2="46" stroke={D} strokeWidth="1.6"/>
      {/* Left thigh */}
      <line x1="34" y1="46" x2="24" y2="56" stroke={D} strokeWidth="1.6"/>
      {/* Right thigh */}
      <line x1="62" y1="46" x2="72" y2="56" stroke={D} strokeWidth="1.6"/>
      {/* Left foot rotated out */}
      <line x1="24" y1="56" x2="8" y2="62" stroke={S} strokeWidth="2"/>
      {/* Right foot rotated out */}
      <line x1="72" y1="56" x2="88" y2="62" stroke={S} strokeWidth="2"/>
      {/* Band between ankles */}
      <path d="M8 62 Q48 72 88 62" stroke={S} strokeWidth="1.4" strokeDasharray="3,2"/>
      {/* Arrows showing outward rotation */}
      <path d="M12 64 L8 62 L12 60" stroke={S} strokeWidth="1.3"/>
      <path d="M84 64 L88 62 L84 60" stroke={S} strokeWidth="1.3"/>
      {/* Ball between knees (circle) */}
      <circle cx="48" cy="52" r="5" stroke={D} strokeWidth="1.2" strokeDasharray="2,2"/>
    </svg>
  ),
  11: () => (
    // Hip Hinge Split Stance — split stance, hinging forward with dumbbell
    <svg viewBox="0 0 110 80" fill="none" strokeLinecap="round" strokeLinejoin="round">
      {/* Ground */}
      <line x1="2" y1="72" x2="108" y2="72" stroke={D} strokeWidth="1"/>
      {/* Head (hinged forward, so lower) */}
      <circle cx="22" cy="30" r="6" stroke={D} strokeWidth="1.6"/>
      {/* Torso (hinged ~45°) */}
      <line x1="28" y1="32" x2="60" y2="52" stroke={S} strokeWidth="2"/>
      {/* Hips */}
      <circle cx="62" cy="54" r="4" stroke={S} strokeWidth="1.6"/>
      {/* Front leg (straight) */}
      <line x1="60" y1="56" x2="52" y2="72" stroke={D} strokeWidth="1.6"/>
      <line x1="52" y1="72" x2="40" y2="72" stroke={D} strokeWidth="1.4"/>
      {/* Back leg (behind, split) */}
      <line x1="64" y1="56" x2="84" y2="72" stroke={D} strokeWidth="1.6"/>
      <line x1="84" y1="72" x2="96" y2="72" stroke={D} strokeWidth="1.4"/>
      {/* Arm with dumbbell hanging down */}
      <line x1="44" y1="38" x2="36" y2="60" stroke={S} strokeWidth="1.8"/>
      {/* Dumbbell */}
      <rect x="30" y="58" width="12" height="5" rx="2" stroke={S} strokeWidth="1.4"/>
      <circle cx="31" cy="60.5" r="2.5" stroke={S} strokeWidth="1.3"/>
      <circle cx="41" cy="60.5" r="2.5" stroke={S} strokeWidth="1.3"/>
    </svg>
  ),
  12: () => (
    // Fire Hydrants Standing — back to wall, knee lifting to side
    <svg viewBox="0 0 100 85" fill="none" strokeLinecap="round" strokeLinejoin="round">
      {/* Ground */}
      <line x1="2" y1="76" x2="98" y2="76" stroke={D} strokeWidth="1"/>
      {/* Wall on right */}
      <line x1="78" y1="8" x2="78" y2="76" stroke={D} strokeWidth="2"/>
      {/* Head */}
      <circle cx="55" cy="18" r="6" stroke={D} strokeWidth="1.6"/>
      {/* Torso (leaning slightly against wall) */}
      <line x1="55" y1="24" x2="58" y2="52" stroke={D} strokeWidth="1.6"/>
      {/* Back on wall (arm behind) */}
      <line x1="62" y1="36" x2="78" y2="40" stroke={D} strokeWidth="1.3" strokeDasharray="3,2"/>
      {/* Right leg straight (standing) */}
      <line x1="60" y1="52" x2="64" y2="76" stroke={D} strokeWidth="1.6"/>
      <line x1="64" y1="76" x2="76" y2="76" stroke={D} strokeWidth="1.4"/>
      {/* Left knee lifting out to side (the fire hydrant) */}
      <line x1="56" y1="52" x2="32" y2="44" stroke={S} strokeWidth="2"/>
      <line x1="32" y1="44" x2="28" y2="62" stroke={S} strokeWidth="2"/>
      {/* Band above knees */}
      <path d="M42 50 Q50 56 60 52" stroke={S} strokeWidth="1.4" strokeDasharray="2,2"/>
      {/* Arrow showing outward knee motion */}
      <path d="M36 40 L32 44 L36 48" stroke={S} strokeWidth="1.3"/>
    </svg>
  ),
  13: () => (
    // Side Bend Wall Stretch — sideways to wall, hips pushed out
    <svg viewBox="0 0 110 80" fill="none" strokeLinecap="round" strokeLinejoin="round">
      {/* Ground */}
      <line x1="2" y1="72" x2="108" y2="72" stroke={D} strokeWidth="1"/>
      {/* Wall on left */}
      <line x1="12" y1="8" x2="12" y2="72" stroke={D} strokeWidth="2"/>
      {/* Head */}
      <circle cx="46" cy="14" r="6" stroke={D} strokeWidth="1.6"/>
      {/* Torso (curved, hips pushed left toward camera) */}
      <path d="M46 20 Q42 36 50 52" stroke={D} strokeWidth="1.6"/>
      {/* Hips pushed out to right (bulge) */}
      <circle cx="56" cy="46" r="5" stroke={S} strokeWidth="1.8"/>
      {/* Legs — inner leg crossed over */}
      <line x1="50" y1="54" x2="36" y2="72" stroke={D} strokeWidth="1.6"/>
      <line x1="36" y1="72" x2="28" y2="72" stroke={D} strokeWidth="1.4"/>
      {/* Outer leg */}
      <line x1="52" y1="54" x2="58" y2="72" stroke={D} strokeWidth="1.6"/>
      <line x1="58" y1="72" x2="70" y2="72" stroke={D} strokeWidth="1.4"/>
      {/* Arms reaching to wall */}
      <line x1="44" y1="26" x2="12" y2="24" stroke={S} strokeWidth="1.8"/>
      <line x1="44" y1="30" x2="12" y2="32" stroke={S} strokeWidth="1.8"/>
      {/* Arrow showing hips pushing out */}
      <path d="M52 44 L56 46 L52 50" stroke={S} strokeWidth="1.3"/>
    </svg>
  ),
}
