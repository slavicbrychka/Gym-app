import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  AppState,
  WorkoutSplit,
  WorkoutLog,
  SorenessLog,
  ActivityLog,
  Goal,
  UserProfile,
  WorkoutDay,
  PlannedExercise,
  GoalMilestone,
} from '../types'
import { v4 as uuid } from '../utils/uuid'
import { today } from '../utils/date'

interface AppStore extends AppState {
  // Profile
  updateProfile: (updates: Partial<UserProfile>) => void
  completeOnboarding: () => void

  // Splits
  addSplit: (split: Omit<WorkoutSplit, 'id' | 'createdAt'>) => string
  updateSplit: (id: string, updates: Partial<WorkoutSplit>) => void
  deleteSplit: (id: string) => void
  setActiveSplit: (id: string | null) => void
  addDayToSplit: (splitId: string, day: Omit<WorkoutDay, 'id'>) => void
  updateDayInSplit: (splitId: string, dayId: string, updates: Partial<WorkoutDay>) => void
  removeDayFromSplit: (splitId: string, dayId: string) => void
  addExerciseToDay: (splitId: string, dayId: string, exercise: PlannedExercise) => void
  removeExerciseFromDay: (splitId: string, dayId: string, exerciseId: string) => void

  // Workout Logs
  addWorkoutLog: (log: Omit<WorkoutLog, 'id'>) => string
  deleteWorkoutLog: (id: string) => void
  getRecentLogs: (days?: number) => WorkoutLog[]

  // Soreness Logs
  addSorenessLog: (log: Omit<SorenessLog, 'id'>) => void
  getTodaysSoreness: () => SorenessLog | undefined

  // Activity Logs
  addActivityLog: (log: Omit<ActivityLog, 'id'>) => void
  deleteActivityLog: (id: string) => void
  getRecentActivities: (days?: number) => ActivityLog[]

  // Goals
  addGoal: (goal: Omit<Goal, 'id' | 'createdAt' | 'milestones'>) => void
  updateGoal: (id: string, updates: Partial<Goal>) => void
  deleteGoal: (id: string) => void
  addMilestone: (goalId: string, milestone: Omit<GoalMilestone, 'id'>) => void
  completeMilestone: (goalId: string, milestoneId: string) => void

  // Derived
  getActiveSplit: () => WorkoutSplit | undefined
  getTodaysWorkoutDay: () => WorkoutDay | undefined
}

const defaultProfile: UserProfile = {
  name: '',
  fitnessLevel: 'beginner',
  primaryGoals: [],
  onboardingCompleted: false,
}

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      profile: defaultProfile,
      activeSplitId: null,
      workoutSplits: [],
      workoutLogs: [],
      sorenessLogs: [],
      activityLogs: [],
      goals: [],

      updateProfile: updates =>
        set(s => ({ profile: { ...s.profile, ...updates } })),

      completeOnboarding: () =>
        set(s => ({ profile: { ...s.profile, onboardingCompleted: true } })),

      addSplit: split => {
        const id = uuid()
        set(s => ({
          workoutSplits: [
            ...s.workoutSplits,
            { ...split, id, createdAt: new Date().toISOString() },
          ],
        }))
        return id
      },

      updateSplit: (id, updates) =>
        set(s => ({
          workoutSplits: s.workoutSplits.map(sp =>
            sp.id === id ? { ...sp, ...updates } : sp
          ),
        })),

      deleteSplit: id =>
        set(s => ({
          workoutSplits: s.workoutSplits.filter(sp => sp.id !== id),
          activeSplitId: s.activeSplitId === id ? null : s.activeSplitId,
        })),

      setActiveSplit: id => {
        set(s => ({
          activeSplitId: id,
          workoutSplits: s.workoutSplits.map(sp => ({
            ...sp,
            isActive: sp.id === id,
          })),
        }))
      },

      addDayToSplit: (splitId, day) =>
        set(s => ({
          workoutSplits: s.workoutSplits.map(sp =>
            sp.id === splitId
              ? { ...sp, days: [...sp.days, { ...day, id: uuid() }] }
              : sp
          ),
        })),

      updateDayInSplit: (splitId, dayId, updates) =>
        set(s => ({
          workoutSplits: s.workoutSplits.map(sp =>
            sp.id === splitId
              ? {
                  ...sp,
                  days: sp.days.map(d => (d.id === dayId ? { ...d, ...updates } : d)),
                }
              : sp
          ),
        })),

      removeDayFromSplit: (splitId, dayId) =>
        set(s => ({
          workoutSplits: s.workoutSplits.map(sp =>
            sp.id === splitId
              ? { ...sp, days: sp.days.filter(d => d.id !== dayId) }
              : sp
          ),
        })),

      addExerciseToDay: (splitId, dayId, exercise) =>
        set(s => ({
          workoutSplits: s.workoutSplits.map(sp =>
            sp.id === splitId
              ? {
                  ...sp,
                  days: sp.days.map(d =>
                    d.id === dayId
                      ? { ...d, exercises: [...d.exercises, exercise] }
                      : d
                  ),
                }
              : sp
          ),
        })),

      removeExerciseFromDay: (splitId, dayId, exerciseId) =>
        set(s => ({
          workoutSplits: s.workoutSplits.map(sp =>
            sp.id === splitId
              ? {
                  ...sp,
                  days: sp.days.map(d =>
                    d.id === dayId
                      ? {
                          ...d,
                          exercises: d.exercises.filter(e => e.exerciseId !== exerciseId),
                        }
                      : d
                  ),
                }
              : sp
          ),
        })),

      addWorkoutLog: log => {
        const id = uuid()
        set(s => ({ workoutLogs: [{ ...log, id }, ...s.workoutLogs] }))
        return id
      },

      deleteWorkoutLog: id =>
        set(s => ({ workoutLogs: s.workoutLogs.filter(l => l.id !== id) })),

      getRecentLogs: (days = 7) => {
        const cutoff = Date.now() - days * 24 * 60 * 60 * 1000
        return get().workoutLogs.filter(l => new Date(l.date).getTime() > cutoff)
      },

      addSorenessLog: log =>
        set(s => ({
          sorenessLogs: [{ ...log, id: uuid() }, ...s.sorenessLogs],
        })),

      getTodaysSoreness: () => {
        const t = today()
        return get().sorenessLogs.find(l => l.date === t)
      },

      addActivityLog: log =>
        set(s => ({
          activityLogs: [{ ...log, id: uuid() }, ...s.activityLogs],
        })),

      deleteActivityLog: id =>
        set(s => ({ activityLogs: s.activityLogs.filter(l => l.id !== id) })),

      getRecentActivities: (days = 7) => {
        const cutoff = Date.now() - days * 24 * 60 * 60 * 1000
        return get().activityLogs.filter(l => new Date(l.date).getTime() > cutoff)
      },

      addGoal: goal =>
        set(s => ({
          goals: [
            ...s.goals,
            { ...goal, id: uuid(), createdAt: new Date().toISOString(), milestones: [] },
          ],
        })),

      updateGoal: (id, updates) =>
        set(s => ({
          goals: s.goals.map(g => (g.id === id ? { ...g, ...updates } : g)),
        })),

      deleteGoal: id =>
        set(s => ({ goals: s.goals.filter(g => g.id !== id) })),

      addMilestone: (goalId, milestone) =>
        set(s => ({
          goals: s.goals.map(g =>
            g.id === goalId
              ? { ...g, milestones: [...g.milestones, { ...milestone, id: uuid() }] }
              : g
          ),
        })),

      completeMilestone: (goalId, milestoneId) =>
        set(s => ({
          goals: s.goals.map(g =>
            g.id === goalId
              ? {
                  ...g,
                  milestones: g.milestones.map(m =>
                    m.id === milestoneId
                      ? { ...m, completedAt: new Date().toISOString() }
                      : m
                  ),
                }
              : g
          ),
        })),

      getActiveSplit: () => {
        const { workoutSplits, activeSplitId } = get()
        return workoutSplits.find(s => s.id === activeSplitId)
      },

      getTodaysWorkoutDay: () => {
        const split = get().getActiveSplit()
        if (!split) return undefined
        const dayIdx = new Date().getDay()
        const mappedIdx = dayIdx === 0 ? 6 : dayIdx - 1
        return split.days[mappedIdx % split.days.length]
      },
    }),
    {
      name: 'gym-os-v1',
    }
  )
)
