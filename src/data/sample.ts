import { Barbell, BookOpen, Fire, Footprints, Moon, type Icon } from '@phosphor-icons/react'

// Sample habits and workouts. Setup will make these editable.

export type HabitKind = 'yesno' | 'sleep' | 'calories' | 'gym'

export interface Habit {
  id: string
  name: string
  kind: HabitKind
  color: string
  icon: Icon
}

export const COLORS = {
  cobalt: '#1A4FD6',
  tomato: '#E0321F',
  leaf: '#258A3B',
  violet: '#7A3FE0',
  tangerine: '#E85D04',
}

export const HABITS: Habit[] = [
  { id: 'sleep', name: 'Sleep', kind: 'sleep', color: COLORS.violet, icon: Moon },
  { id: 'calories', name: 'Calories', kind: 'calories', color: COLORS.tomato, icon: Fire },
  { id: 'walk', name: 'Walk', kind: 'yesno', color: COLORS.leaf, icon: Footprints },
  { id: 'read', name: 'Read', kind: 'yesno', color: COLORS.tangerine, icon: BookOpen },
  { id: 'gym', name: 'Gym', kind: 'gym', color: COLORS.cobalt, icon: Barbell },
]

export const SLEEP_RANGES = ['<5', '5-6', '6-7', '7-8', '8+']

export interface Lift {
  /** Matches an id in data/exercises.ts */
  id: string
  name: string
  sets: number
  /** Starting values, used until there is a logged session to copy from. 0 lb = bodyweight. */
  weight: number
  reps: number
}

export interface Workout {
  id: string
  name: string
  lifts: Lift[]
}

/** Done in this order, whatever the weekday, so a missed day never leaves a gap to catch up on. */
export const WORKOUTS: Workout[] = [
  {
    id: 'push',
    name: 'Push',
    lifts: [
      { id: 'bench_press', name: 'Bench', sets: 3, weight: 135, reps: 8 },
      { id: 'ohp', name: 'Overhead', sets: 3, weight: 85, reps: 8 },
      { id: 'incline_db_press', name: 'Incline DB', sets: 3, weight: 45, reps: 10 },
      { id: 'lateral_raise', name: 'Lateral raise', sets: 3, weight: 15, reps: 12 },
    ],
  },
  {
    id: 'pull',
    name: 'Pull',
    lifts: [
      { id: 'pull_up', name: 'Pull-up', sets: 3, weight: 0, reps: 8 },
      { id: 'barbell_row', name: 'Row', sets: 3, weight: 115, reps: 8 },
      { id: 'lat_pulldown', name: 'Pulldown', sets: 3, weight: 110, reps: 10 },
      { id: 'barbell_curl', name: 'Curl', sets: 3, weight: 55, reps: 10 },
    ],
  },
  {
    id: 'legs',
    name: 'Legs',
    lifts: [
      { id: 'squat', name: 'Squat', sets: 3, weight: 185, reps: 6 },
      { id: 'rdl', name: 'RDL', sets: 3, weight: 155, reps: 8 },
      { id: 'leg_press', name: 'Leg press', sets: 3, weight: 270, reps: 10 },
      { id: 'calf_raise', name: 'Calf raise', sets: 3, weight: 90, reps: 15 },
    ],
  },
]
