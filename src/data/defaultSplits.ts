import type { WorkoutSplit } from '../types'
import { v4 as uuid } from '../utils/uuid'

export function buildPPLSplit(): WorkoutSplit {
  return {
    id: uuid(),
    name: 'Push / Pull / Legs',
    description: '6-day PPL with one rest day. Ideal for intermediate lifters aiming for hypertrophy.',
    isActive: false,
    createdAt: new Date().toISOString(),
    days: [
      {
        id: uuid(),
        name: 'Push Day A',
        focus: 'Chest, Shoulders, Triceps',
        restDay: false,
        exercises: [
          { exerciseId: 'bench_press', sets: 4, reps: '6-8', restSeconds: 180 },
          { exerciseId: 'incline_db_press', sets: 3, reps: '8-12', restSeconds: 90 },
          { exerciseId: 'ohp', sets: 3, reps: '8-10', restSeconds: 120 },
          { exerciseId: 'lateral_raise', sets: 4, reps: '12-15', restSeconds: 60 },
          { exerciseId: 'cable_fly', sets: 3, reps: '12-15', restSeconds: 60 },
        ],
      },
      {
        id: uuid(),
        name: 'Pull Day A',
        focus: 'Back, Biceps',
        restDay: false,
        exercises: [
          { exerciseId: 'pull_up', sets: 4, reps: '6-10', restSeconds: 180 },
          { exerciseId: 'barbell_row', sets: 4, reps: '6-8', restSeconds: 180 },
          { exerciseId: 'lat_pulldown', sets: 3, reps: '10-12', restSeconds: 90 },
          { exerciseId: 'face_pull', sets: 3, reps: '15-20', restSeconds: 60 },
          { exerciseId: 'barbell_curl', sets: 3, reps: '10-12', restSeconds: 60 },
          { exerciseId: 'hammer_curl', sets: 3, reps: '12-15', restSeconds: 60 },
        ],
      },
      {
        id: uuid(),
        name: 'Leg Day A',
        focus: 'Quads, Hamstrings, Glutes, Calves',
        restDay: false,
        exercises: [
          { exerciseId: 'squat', sets: 4, reps: '6-8', restSeconds: 180 },
          { exerciseId: 'rdl', sets: 3, reps: '8-10', restSeconds: 120 },
          { exerciseId: 'leg_press', sets: 3, reps: '10-15', restSeconds: 90 },
          { exerciseId: 'lunge', sets: 3, reps: '10 each', restSeconds: 90 },
          { exerciseId: 'calf_raise', sets: 4, reps: '15-20', restSeconds: 60 },
        ],
      },
      {
        id: uuid(),
        name: 'Push Day B',
        focus: 'Chest, Shoulders, Triceps',
        restDay: false,
        exercises: [
          { exerciseId: 'incline_db_press', sets: 4, reps: '8-10', restSeconds: 120 },
          { exerciseId: 'bench_press', sets: 3, reps: '8-12', restSeconds: 120 },
          { exerciseId: 'ohp', sets: 3, reps: '6-8', restSeconds: 150 },
          { exerciseId: 'lateral_raise', sets: 4, reps: '15-20', restSeconds: 60 },
          { exerciseId: 'tricep_dip', sets: 3, reps: '10-15', restSeconds: 90 },
        ],
      },
      {
        id: uuid(),
        name: 'Pull Day B',
        focus: 'Back, Biceps',
        restDay: false,
        exercises: [
          { exerciseId: 'deadlift', sets: 4, reps: '4-6', restSeconds: 240 },
          { exerciseId: 'lat_pulldown', sets: 3, reps: '10-12', restSeconds: 90 },
          { exerciseId: 'barbell_row', sets: 3, reps: '8-10', restSeconds: 120 },
          { exerciseId: 'face_pull', sets: 4, reps: '15-20', restSeconds: 60 },
          { exerciseId: 'hammer_curl', sets: 3, reps: '12', restSeconds: 60 },
        ],
      },
      {
        id: uuid(),
        name: 'Leg Day B',
        focus: 'Quads, Hamstrings, Glutes',
        restDay: false,
        exercises: [
          { exerciseId: 'squat', sets: 5, reps: '3-5', restSeconds: 240 },
          { exerciseId: 'lunge', sets: 3, reps: '12 each', restSeconds: 90 },
          { exerciseId: 'rdl', sets: 4, reps: '8-10', restSeconds: 120 },
          { exerciseId: 'leg_press', sets: 3, reps: '12-15', restSeconds: 90 },
          { exerciseId: 'calf_raise', sets: 4, reps: '20', restSeconds: 60 },
        ],
      },
      {
        id: uuid(),
        name: 'Rest Day',
        focus: 'Recovery',
        restDay: true,
        exercises: [],
      },
    ],
  }
}

export function buildUpperLowerSplit(): WorkoutSplit {
  return {
    id: uuid(),
    name: 'Upper / Lower',
    description: '4-day split alternating upper and lower body. Great for strength and size.',
    isActive: false,
    createdAt: new Date().toISOString(),
    days: [
      {
        id: uuid(),
        name: 'Upper A — Strength',
        focus: 'Chest, Back, Shoulders (Strength)',
        restDay: false,
        exercises: [
          { exerciseId: 'bench_press', sets: 4, reps: '4-6', restSeconds: 180 },
          { exerciseId: 'barbell_row', sets: 4, reps: '4-6', restSeconds: 180 },
          { exerciseId: 'ohp', sets: 3, reps: '6-8', restSeconds: 150 },
          { exerciseId: 'pull_up', sets: 3, reps: '6-8', restSeconds: 150 },
          { exerciseId: 'barbell_curl', sets: 3, reps: '10', restSeconds: 60 },
        ],
      },
      {
        id: uuid(),
        name: 'Lower A — Strength',
        focus: 'Quads, Hamstrings (Strength)',
        restDay: false,
        exercises: [
          { exerciseId: 'squat', sets: 4, reps: '4-6', restSeconds: 240 },
          { exerciseId: 'rdl', sets: 4, reps: '6-8', restSeconds: 180 },
          { exerciseId: 'lunge', sets: 3, reps: '8 each', restSeconds: 90 },
          { exerciseId: 'calf_raise', sets: 4, reps: '12', restSeconds: 60 },
        ],
      },
      {
        id: uuid(),
        name: 'Rest Day',
        focus: 'Recovery',
        restDay: true,
        exercises: [],
      },
      {
        id: uuid(),
        name: 'Upper B — Hypertrophy',
        focus: 'Chest, Back, Shoulders (Volume)',
        restDay: false,
        exercises: [
          { exerciseId: 'incline_db_press', sets: 4, reps: '8-12', restSeconds: 90 },
          { exerciseId: 'lat_pulldown', sets: 4, reps: '10-12', restSeconds: 90 },
          { exerciseId: 'lateral_raise', sets: 4, reps: '12-15', restSeconds: 60 },
          { exerciseId: 'cable_fly', sets: 3, reps: '12-15', restSeconds: 60 },
          { exerciseId: 'face_pull', sets: 3, reps: '15-20', restSeconds: 60 },
          { exerciseId: 'hammer_curl', sets: 3, reps: '12', restSeconds: 60 },
          { exerciseId: 'tricep_dip', sets: 3, reps: '12', restSeconds: 60 },
        ],
      },
      {
        id: uuid(),
        name: 'Lower B — Hypertrophy',
        focus: 'Quads, Glutes, Hamstrings (Volume)',
        restDay: false,
        exercises: [
          { exerciseId: 'leg_press', sets: 4, reps: '10-15', restSeconds: 90 },
          { exerciseId: 'squat', sets: 3, reps: '8-10', restSeconds: 120 },
          { exerciseId: 'rdl', sets: 3, reps: '10-12', restSeconds: 90 },
          { exerciseId: 'lunge', sets: 3, reps: '12 each', restSeconds: 90 },
          { exerciseId: 'calf_raise', sets: 5, reps: '20', restSeconds: 60 },
        ],
      },
      {
        id: uuid(),
        name: 'Rest Day',
        focus: 'Recovery',
        restDay: true,
        exercises: [],
      },
      {
        id: uuid(),
        name: 'Rest Day',
        focus: 'Recovery',
        restDay: true,
        exercises: [],
      },
    ],
  }
}
