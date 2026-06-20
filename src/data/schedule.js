// Returns array of blocks for each day (0=Sun, 1=Mon, ..., 6=Sat)
import { EXERCISES } from './exercises.js'

const ex = (ids) => ids.map(id => EXERCISES.find(e => e.id === id))

export const HIP_PROTOCOL = [
  { type: 'exercise', label: 'Post-court Hip Protocol', items: ex([3, 2, 13]) }
]

export const DAILY_SCHEDULE = {
  0: { // Sunday
    label: 'Sunday — Rest',
    blocks: [
      { id: 'sun-rest', time: 'All day', label: 'Rest Day', sublabel: 'Walk, pool, nothing structured', type: 'rest' }
    ]
  },
  1: { // Monday
    label: 'Monday',
    blocks: [
      { id: 'mon-wake', time: '5:30am', label: 'Wake Routine', type: 'routine' },
      { id: 'mon-foam1', time: '6:00am', label: 'Foam Roll', sublabel: '10 minutes', type: 'foam', exerciseId: 'foam_roll_morning' },
      { id: 'mon-blockA', time: '6:10am', label: 'Physio Block A', sublabel: 'Ex 1–5 · 35 min', type: 'physio', exercises: ex([1,2,3,4,5]) },
      { id: 'mon-yoga', time: '7:00am', label: 'Warm Stretch Yoga', sublabel: 'Ekam · Priti Karediya', type: 'yoga' },
    ]
  },
  2: { // Tuesday
    label: 'Tuesday',
    blocks: [
      { id: 'tue-foam1', time: '5:30am', label: 'Foam Roll', sublabel: '10 minutes', type: 'foam', exerciseId: 'foam_roll_morning' },
      { id: 'tue-blockB', time: '5:45am', label: 'Physio Block B', sublabel: 'Ex 6–8 · 25 min', type: 'physio', exercises: ex([6,7,8]) },
      { id: 'tue-tennis', time: '6:10am', label: 'Tennis', sublabel: '6:10–7:30am', type: 'tennis' },
      { id: 'tue-hip', time: 'Post-court', label: 'Hip Protocol', sublabel: 'Mandatory post-court', type: 'physio', exercises: ex([3,2,13]) },
    ]
  },
  3: { // Wednesday
    label: 'Wednesday',
    blocks: [
      { id: 'wed-foam1', time: '5:30am', label: 'Foam Roll', sublabel: '10 minutes', type: 'foam', exerciseId: 'foam_roll_morning' },
      { id: 'wed-blockB', time: '5:45am', label: 'Physio Block B', sublabel: 'Ex 6–8 · 25 min', type: 'physio', exercises: ex([6,7,8]) },
      { id: 'wed-tennis', time: '6:10am', label: 'Tennis', sublabel: '6:10–7:30am', type: 'tennis' },
      { id: 'wed-hip', time: 'Post-court', label: 'Hip Protocol', sublabel: 'Mandatory post-court', type: 'physio', exercises: ex([3,2,13]) },
      { id: 'wed-yin', time: '7:00pm', label: 'Yin Yoga', sublabel: 'Optional · Ekam', type: 'yoga', optional: true },
    ]
  },
  4: { // Thursday
    label: 'Thursday',
    blocks: [
      { id: 'thu-blockC', time: '6:00am', label: 'Physio Block C', sublabel: 'Ex 9–11 · 30 min', type: 'physio', exercises: ex([9,10,11]) },
      { id: 'thu-yoga', time: '7:30am', label: 'Hatha Detox Yoga', sublabel: 'Trini · Siddharth Singh', type: 'yoga' },
    ]
  },
  5: { // Friday
    label: 'Friday',
    blocks: [
      { id: 'fri-foam1', time: '6:00am', label: 'Foam Roll', sublabel: '10 minutes', type: 'foam', exerciseId: 'foam_roll_morning' },
      { id: 'fri-yoga', time: '7:30am', label: 'Yoga', sublabel: 'Wall-rope 7:30am or Warm Flow 8am', type: 'yoga' },
    ]
  },
  6: { // Saturday
    label: 'Saturday',
    blocks: [
      { id: 'sat-foam1', time: '5:30am', label: 'Foam Roll', sublabel: '10 minutes', type: 'foam', exerciseId: 'foam_roll_morning' },
      { id: 'sat-blockD', time: '5:45am', label: 'Physio Block D', sublabel: 'Ex 12–13 · 20 min', type: 'physio', exercises: ex([12,13]) },
      { id: 'sat-tennis', time: '6:10am', label: 'Tennis', sublabel: '6:10–7:30am', type: 'tennis' },
      { id: 'sat-hip', time: 'Post-court', label: 'Hip Protocol', sublabel: 'Mandatory post-court', type: 'physio', exercises: ex([3,2,13]) },
      { id: 'sat-pool', time: '8:00am', label: 'Pool Recovery', sublabel: 'Optional', type: 'pool', optional: true },
    ]
  },
}

// Every day ends with foam roll before sleep
export const NIGHTLY_FOAM = { id: 'nightly-foam', time: 'Before sleep', label: 'Foam Roll + Stretch', sublabel: '10 minutes', type: 'foam', exerciseId: 'foam_roll_night' }
