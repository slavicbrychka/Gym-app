export type MuscleGroup =
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'forearms'
  | 'abs'
  | 'obliques'
  | 'quads'
  | 'hamstrings'
  | 'glutes'
  | 'calves'
  | 'traps'
  | 'lats'
  | 'lower_back'
  | 'hip_flexors'

export type ExerciseCategory =
  | 'compound'
  | 'isolation'
  | 'cardio'
  | 'plyometric'
  | 'mobility'
  | 'sport'

export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced'

export interface FormCue {
  phase: string
  cue: string
}

export interface Exercise {
  id: string
  name: string
  category: ExerciseCategory
  primaryMuscles: MuscleGroup[]
  secondaryMuscles: MuscleGroup[]
  difficulty: DifficultyLevel
  description: string
  formCues: FormCue[]
  equipment: string[]
  videoUrl?: string
}

export interface SetEntry {
  weight: number | null
  reps: number | null
  completed: boolean
  notes?: string
}

export interface PlannedExercise {
  exerciseId: string
  sets: number
  reps: string
  restSeconds: number
  notes?: string
}

export interface WorkoutDay {
  id: string
  name: string
  focus: string
  exercises: PlannedExercise[]
  restDay: boolean
}

export interface WorkoutSplit {
  id: string
  name: string
  description: string
  days: WorkoutDay[]
  createdAt: string
  isActive: boolean
}

export interface LoggedSet {
  exerciseId: string
  sets: SetEntry[]
}

export interface WorkoutLog {
  id: string
  date: string
  splitId?: string
  dayId?: string
  dayName: string
  exercises: LoggedSet[]
  durationMinutes: number
  notes: string
  rating: 1 | 2 | 3 | 4 | 5
}

export type SorenessSeverity = 1 | 2 | 3

export interface SorenessEntry {
  muscle: MuscleGroup
  severity: SorenessSeverity
}

export interface SorenessLog {
  id: string
  date: string
  entries: SorenessEntry[]
  notes: string
}

export type SportType =
  | 'volleyball'
  | 'soccer'
  | 'basketball'
  | 'boxing'
  | 'tennis'
  | 'swimming'
  | 'cycling'
  | 'running'
  | 'martial_arts'
  | 'yoga'
  | 'crossfit'
  | 'hiking'
  | 'other'

export interface ActivityLog {
  id: string
  date: string
  sport: SportType
  durationMinutes: number
  intensity: 'low' | 'medium' | 'high'
  notes: string
  musclesEngaged: MuscleGroup[]
}

export type GoalType =
  | 'strength'
  | 'hypertrophy'
  | 'endurance'
  | 'weight_loss'
  | 'vertical_jump'
  | 'speed'
  | 'flexibility'
  | 'custom'

export interface GoalMilestone {
  id: string
  description: string
  completedAt?: string
}

export interface Goal {
  id: string
  type: GoalType
  title: string
  description: string
  targetValue: number
  currentValue: number
  unit: string
  deadline?: string
  createdAt: string
  completedAt?: string
  milestones: GoalMilestone[]
}

export interface UserProfile {
  name: string
  age?: number
  weight?: number
  height?: number
  fitnessLevel: DifficultyLevel
  primaryGoals: GoalType[]
  onboardingCompleted: boolean
}

export interface AppState {
  profile: UserProfile
  activeSplitId: string | null
  workoutSplits: WorkoutSplit[]
  workoutLogs: WorkoutLog[]
  sorenessLogs: SorenessLog[]
  activityLogs: ActivityLog[]
  goals: Goal[]
}
