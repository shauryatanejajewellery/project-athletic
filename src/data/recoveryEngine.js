/**
 * Recovery Engine
 * Takes the user's daily check-in answers and returns a structured session.
 *
 * backStatus:      'good' | 'stiff' | 'flared'
 * tennisYesterday: true | false
 *
 * Returns: { headerTitle, headerNote, blocks }
 *
 * Each block: { id, label, sublabel?, type, required?, optional?, exercises? }
 * Physio blocks have exercises: array of PHYSIO_EXERCISES entries.
 * Pool block has type 'pool' and poolExercises array (treated like exercises in the UI).
 *
 * Step 4 guarantee: every non-FLARED day always includes at least one glute and
 * one core exercise by construction (STRENGTH_SAFE always contains bridge_walkout
 * and slb_elevated, both tagged [glute, core]).
 */

import { PHYSIO_EXERCISES, HIP_OPENER_EXERCISES } from './physioExercises.js'

const byId = (id) => PHYSIO_EXERCISES.find((e) => e.id === id)

// ── Exercise lists ────────────────────────────────────────────

const MOBILITY_ALL = [
  byId('hip_flexion_alphabet'),
  byId('brettzel'),
  byId('figure_4'),
  byId('open_book'),
  byId('side_alphabets'),
  byId('side_bend_wall'),
]

const STRENGTH_FULL = [
  byId('bridge_walkout'),
  byId('slb_elevated'),
  byId('clamshell_band'),
  byId('copenhagen_adduction'),
  byId('fire_hydrants'),
  byId('hip_hinge_split'),
  byId('resisted_medial_rotation'),
]

// Safe = no advanced-tagged exercises
const STRENGTH_SAFE = STRENGTH_FULL.filter((e) => !e.advanced)

// Pool exercises (inline — not in the 13-exercise list)
const POOL_EXERCISES = [
  {
    id: 'pool_backward',
    name: 'Backward Walking',
    sets: '5 min',
    cue: 'Walk backward in the pool — activates glutes with zero spinal compression.',
    categories: ['glute'],
  },
  {
    id: 'pool_lateral',
    name: 'Lateral Walks',
    sets: '5 min each way',
    cue: 'Side-step in the pool, keep hips level, engage outer glutes.',
    categories: ['glute', 'core'],
  },
  {
    id: 'pool_core',
    name: 'Standing Core Holds',
    sets: '3 × 30 s',
    cue: 'Stand chest-deep, brace core, hold against gentle water resistance.',
    categories: ['core'],
  },
]

// ── Session generator ─────────────────────────────────────────

export function generateSession(backStatus, tennisYesterday) {
  let headerTitle = ''
  let headerNote = null
  const mainBlocks = []

  if (backStatus === 'flared') {
    headerTitle =
      'Back flared — today is protection and gentle mobility only. Rest is training.'
    mainBlocks.push({
      id: 'mobility',
      label: 'Mobility',
      sublabel: 'All safe on a flared day',
      type: 'physio',
      exercises: MOBILITY_ALL,
    })
  } else if (backStatus === 'stiff') {
    headerTitle = 'Stiff day — mobility first, then safe glute & core activation.'
    headerNote = 'Reduced load today. Advanced exercises skipped.'
    mainBlocks.push(
      {
        id: 'mobility',
        label: 'Mobility',
        sublabel: '6 exercises',
        type: 'physio',
        exercises: MOBILITY_ALL,
      },
      {
        id: 'strength',
        label: 'Glute & Core Activation',
        sublabel: 'Safe exercises only · reduced load',
        type: 'physio',
        exercises: STRENGTH_SAFE,
      },
    )
  } else {
    // good
    headerTitle = 'Good day — full session.'
    mainBlocks.push(
      {
        id: 'mobility',
        label: 'Mobility',
        sublabel: '6 exercises',
        type: 'physio',
        exercises: MOBILITY_ALL,
      },
      {
        id: 'strength',
        label: 'Glute & Core Strength',
        sublabel: 'Full session · including advanced',
        type: 'physio',
        exercises: STRENGTH_FULL,
      },
      {
        id: 'pool',
        label: 'Pool Option',
        sublabel:
          'Backward walking · Lateral walks · Core holds — glute/core, zero spinal load',
        type: 'pool',
        optional: true,
        exercises: POOL_EXERCISES,
      },
    )
  }

  const blocks = []

  // Hip Opener goes first if tennis yesterday — even on a flared day
  if (tennisYesterday) {
    blocks.push({
      id: 'hip_opener',
      label: 'Hip Opener',
      sublabel: 'Required · Post-tennis',
      type: 'physio',
      required: true,
      exercises: HIP_OPENER_EXERCISES,
    })
  }

  blocks.push(...mainBlocks)

  return { headerTitle, headerNote, blocks }
}
