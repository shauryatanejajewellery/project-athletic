// All 13 physio exercises — single source of truth.
// categories: glute | core | mobility | ADVANCED

export const PHYSIO_EXERCISES = [
  // ─── STRENGTH ───────────────────────────────────────────────
  {
    id: 'bridge_walkout',
    name: 'Bridge Walkout',
    sets: '1×15',
    cue: 'Bridge up, walk feet out till legs nearly straight, walk back. Keep hips high.',
    categories: ['glute', 'core'],
  },
  {
    id: 'slb_elevated',
    name: 'Single-Leg Bridge (Elevated)',
    sets: '1×15',
    cue: 'Heels on step, lift one leg, press into bridge, hips level.',
    categories: ['glute', 'core'],
  },
  {
    id: 'clamshell_band',
    name: 'Clamshell with Band',
    sets: '1×15',
    cue: "Band above knees, on side, lift top knee, feet together, don't roll back.",
    categories: ['glute'],
  },
  {
    id: 'copenhagen_adduction',
    name: 'Copenhagen Adduction',
    sets: '1×15 · extra set right',
    cue: 'Side plank, top foot on chair, lift lower leg to meet it.',
    categories: ['glute', 'core'],
    advanced: true,
  },
  {
    id: 'fire_hydrants',
    name: 'Fire Hydrants (Standing, Band)',
    sets: '1×15 · extra set left',
    cue: 'Band at knees, back to wall, foot on wall behind, drive bent knee out.',
    categories: ['glute'],
  },
  {
    id: 'hip_hinge_split',
    name: 'Hip Hinge Split Stance',
    sets: '1×15 · extra set right',
    cue: 'Split stance, hinge forward with 5 kg in opposite hand.',
    categories: ['glute'],
    advanced: true,
  },
  {
    id: 'resisted_medial_rotation',
    name: 'Resisted Hip Medial Rotation',
    sets: '1×15',
    cue: 'Seated, band at ankles, ball between knees, rotate feet out.',
    categories: ['glute'],
  },

  // ─── MOBILITY ───────────────────────────────────────────────
  {
    id: 'hip_flexion_alphabet',
    name: 'Hip Flexion Alphabet',
    sets: '1×15 each leg · extra set right',
    cue: 'Legs straight, lift one, trace the alphabet with your toes.',
    categories: ['mobility'],
  },
  {
    id: 'brettzel',
    name: 'Brettzel Stretch',
    sets: '1×3 · 30 s hold',
    cue: 'On side, bottom leg straight, top leg 90°, rotate chest open, breathe into it.',
    categories: ['mobility'],
  },
  {
    id: 'figure_4',
    name: 'Figure 4 Stretch',
    sets: '1×3 · 30 s hold',
    cue: 'On back, ankle over opposite knee, pull thigh in.',
    categories: ['mobility'],
  },
  {
    id: 'open_book',
    name: 'Open Book',
    sets: '1×15',
    cue: 'On side, arms forward, rotate top arm open, follow with your head.',
    categories: ['mobility', 'core'],
  },
  {
    id: 'side_alphabets',
    name: 'Side Alphabets',
    sets: '1×15',
    cue: 'All fours, one leg out to the side, trace the alphabet.',
    categories: ['mobility', 'glute'],
  },
  {
    id: 'side_bend_wall',
    name: 'Side Bend Wall Stretch',
    sets: '1×3 · 30 s hold',
    cue: 'Sideways to wall, inner leg crossed over outer, push hips out.',
    categories: ['mobility'],
  },
]

// ─── HIP OPENER (always required post-tennis) ────────────────
const byId = (id) => PHYSIO_EXERCISES.find((e) => e.id === id)
export const HIP_OPENER_EXERCISES = [
  byId('figure_4'),
  byId('brettzel'),
  byId('side_bend_wall'),
]
