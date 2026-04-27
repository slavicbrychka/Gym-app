import type { MuscleGroup } from '../types'

export const MUSCLE_LABELS: Record<MuscleGroup, string> = {
  chest: 'Chest',
  back: 'Upper Back',
  shoulders: 'Shoulders',
  biceps: 'Biceps',
  triceps: 'Triceps',
  forearms: 'Forearms',
  abs: 'Abs',
  obliques: 'Obliques',
  quads: 'Quads',
  hamstrings: 'Hamstrings',
  glutes: 'Glutes',
  calves: 'Calves',
  traps: 'Traps',
  lats: 'Lats',
  lower_back: 'Lower Back',
  hip_flexors: 'Hip Flexors',
}

export const MUSCLE_COLORS: Record<MuscleGroup, string> = {
  chest: '#e94560',
  back: '#4a90d9',
  shoulders: '#f5a623',
  biceps: '#7ed321',
  triceps: '#50e3c2',
  forearms: '#b8e986',
  abs: '#e94560',
  obliques: '#f8a100',
  quads: '#9b59b6',
  hamstrings: '#8e44ad',
  glutes: '#1abc9c',
  calves: '#3498db',
  traps: '#e67e22',
  lats: '#2980b9',
  lower_back: '#d35400',
  hip_flexors: '#c0392b',
}

export const FRONT_MUSCLES: MuscleGroup[] = [
  'chest',
  'shoulders',
  'biceps',
  'triceps',
  'abs',
  'obliques',
  'quads',
  'calves',
  'hip_flexors',
  'forearms',
]

export const BACK_MUSCLES: MuscleGroup[] = [
  'traps',
  'back',
  'lats',
  'triceps',
  'lower_back',
  'glutes',
  'hamstrings',
  'calves',
]

export const SPORT_MUSCLES: Record<string, MuscleGroup[]> = {
  volleyball: ['shoulders', 'quads', 'calves', 'abs', 'back'],
  soccer: ['quads', 'hamstrings', 'calves', 'glutes', 'abs'],
  basketball: ['quads', 'calves', 'shoulders', 'abs', 'glutes'],
  boxing: ['shoulders', 'abs', 'obliques', 'back', 'biceps', 'triceps'],
  tennis: ['shoulders', 'forearms', 'abs', 'obliques', 'quads'],
  swimming: ['lats', 'shoulders', 'back', 'abs', 'triceps'],
  cycling: ['quads', 'hamstrings', 'calves', 'glutes'],
  running: ['quads', 'hamstrings', 'calves', 'glutes', 'hip_flexors'],
  martial_arts: ['abs', 'obliques', 'shoulders', 'quads', 'calves', 'back'],
  yoga: ['abs', 'lower_back', 'hip_flexors', 'shoulders'],
  crossfit: ['quads', 'glutes', 'back', 'shoulders', 'abs'],
  hiking: ['quads', 'hamstrings', 'calves', 'glutes', 'lower_back'],
  other: [],
}
