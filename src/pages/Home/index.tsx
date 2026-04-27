import { useNavigate } from 'react-router-dom'
import {
  Flame,
  Dumbbell,
  Wind,
  Plus,
  ChevronRight,
  Activity,
  AlertTriangle,
  Target,
} from 'lucide-react'
import { useAppStore } from '../../store/appStore'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import { MuscleMap } from '../../components/MuscleMap/MuscleMap'
import { getExerciseById } from '../../data/exercises'
import { MUSCLE_LABELS } from '../../data/muscles'
import { getGreeting, formatShortDate, daysAgo } from '../../utils/date'
import type { MuscleGroup } from '../../types'

export function HomePage() {
  const navigate = useNavigate()
  const {
    profile,
    getActiveSplit,
    getTodaysWorkoutDay,
    workoutLogs,
    sorenessLogs,
    activityLogs,
    goals,
    activeSplitId,
  } = useAppStore()

  const activeSplit = getActiveSplit()
  const todaysDay = getTodaysWorkoutDay()
  const recentLogs = workoutLogs.slice(0, 5)
  const todaysSoreness = sorenessLogs.find(
    l => l.date === new Date().toISOString().split('T')[0]
  )
  const recentActivities = activityLogs.slice(0, 3)

  const muscleHighlights: Partial<Record<MuscleGroup, number>> = {}
  if (todaysDay && !todaysDay.restDay) {
    todaysDay.exercises.forEach(pe => {
      const ex = getExerciseById(pe.exerciseId)
      if (ex) {
        ex.primaryMuscles.forEach(m => { muscleHighlights[m] = 2 })
        ex.secondaryMuscles.forEach(m => {
          if (!muscleHighlights[m]) muscleHighlights[m] = 1
        })
      }
    })
  }

  const sorenesMap: Partial<Record<MuscleGroup, number>> = {}
  todaysSoreness?.entries.forEach(e => { sorenesMap[e.muscle] = e.severity })

  const streak = (() => {
    let s = 0
    const today = new Date()
    for (let i = 0; i < 30; i++) {
      const d = new Date(today)
      d.setDate(d.getDate() - i)
      const ds = d.toISOString().split('T')[0]
      const hasLog = workoutLogs.some(l => l.date === ds) || activityLogs.some(l => l.date === ds)
      if (hasLog) s++
      else if (i > 0) break
    }
    return s
  })()

  const weekVolume = workoutLogs
    .filter(l => daysAgo(l.date) < 7)
    .reduce((acc, l) => acc + l.exercises.reduce((a, e) => a + e.sets.filter(s => s.completed).length, 0), 0)

  const activeGoals = goals.filter(g => !g.completedAt)

  if (!profile.onboardingCompleted) {
    return <OnboardingPrompt />
  }

  return (
    <div className="pb-24 pt-4 px-4 space-y-4 max-w-lg mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between pt-2">
        <div>
          <p className="text-gray-400 text-sm">{getGreeting()}</p>
          <h1 className="text-2xl font-bold text-white">
            {profile.name ? profile.name : 'Athlete'} 👋
          </h1>
        </div>
        <div className="flex items-center gap-2 bg-dark-700 rounded-xl px-3 py-2">
          <Flame className="text-orange-400" size={18} />
          <span className="text-white font-bold text-sm">{streak}d</span>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="text-center" padding="sm">
          <div className="text-2xl font-bold text-accent">{weekVolume}</div>
          <div className="text-xs text-gray-400 mt-0.5">Sets this week</div>
        </Card>
        <Card className="text-center" padding="sm">
          <div className="text-2xl font-bold text-blue-400">{workoutLogs.length}</div>
          <div className="text-xs text-gray-400 mt-0.5">Total sessions</div>
        </Card>
        <Card className="text-center" padding="sm">
          <div className="text-2xl font-bold text-green-400">{activeGoals.length}</div>
          <div className="text-xs text-gray-400 mt-0.5">Active goals</div>
        </Card>
      </div>

      {/* Today's Workout */}
      {activeSplit && todaysDay ? (
        <Card padding="none" className="overflow-hidden">
          <div className="bg-gradient-to-r from-accent/20 to-purple-500/10 p-4 border-b border-dark-600">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-wider font-medium">Today</p>
                <h2 className="text-lg font-bold text-white mt-0.5">{todaysDay.name}</h2>
                <p className="text-sm text-gray-400">{todaysDay.focus}</p>
              </div>
              {todaysDay.restDay ? (
                <Wind className="text-blue-400" size={32} />
              ) : (
                <Dumbbell className="text-accent" size={32} />
              )}
            </div>
          </div>

          {todaysDay.restDay ? (
            <div className="p-4 text-center text-gray-400">
              <p className="text-sm">Rest & recovery day — prioritize sleep and nutrition.</p>
            </div>
          ) : (
            <div className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-400 uppercase tracking-wider font-medium">
                  {todaysDay.exercises.length} exercises
                </span>
                <MuscleMap
                  highlightedMuscles={muscleHighlights}
                  size="sm"
                  readOnly
                />
              </div>

              <div className="space-y-2">
                {todaysDay.exercises.slice(0, 4).map((pe, i) => {
                  const ex = getExerciseById(pe.exerciseId)
                  if (!ex) return null
                  return (
                    <div key={i} className="flex items-center justify-between py-1.5 border-b border-dark-600 last:border-0">
                      <div className="flex items-center gap-2">
                        <span className="text-gray-500 text-xs w-4">{i + 1}</span>
                        <span className="text-white text-sm font-medium">{ex.name}</span>
                      </div>
                      <span className="text-gray-400 text-xs">
                        {pe.sets} × {pe.reps}
                      </span>
                    </div>
                  )
                })}
                {todaysDay.exercises.length > 4 && (
                  <p className="text-xs text-gray-500 text-center">
                    +{todaysDay.exercises.length - 4} more exercises
                  </p>
                )}
              </div>

              <Button
                fullWidth
                onClick={() => navigate('/workouts/log')}
                className="mt-2"
              >
                Start Workout
              </Button>
            </div>
          )}
        </Card>
      ) : (
        <Card className="border border-dashed border-dark-500">
          <div className="text-center py-4">
            <Dumbbell className="mx-auto text-gray-600 mb-3" size={36} />
            <p className="text-white font-semibold">No active split</p>
            <p className="text-gray-400 text-sm mt-1">Set up your training program to get started</p>
            <Button
              className="mt-4"
              onClick={() => navigate('/workouts')}
            >
              <Plus size={16} />
              Create Split
            </Button>
          </div>
        </Card>
      )}

      {/* Soreness check */}
      {!todaysSoreness && (
        <Card
          onClick={() => navigate('/soreness')}
          className="border border-orange-500/20 hover:border-orange-500/40 transition-colors"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-500/10 rounded-xl">
                <Activity className="text-orange-400" size={20} />
              </div>
              <div>
                <p className="text-white font-semibold text-sm">Log today's soreness</p>
                <p className="text-gray-400 text-xs">Tap on your body map to mark sore areas</p>
              </div>
            </div>
            <ChevronRight className="text-gray-500" size={18} />
          </div>
        </Card>
      )}

      {todaysSoreness && Object.keys(sorenesMap).length > 0 && (
        <Card>
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-semibold text-white">Today's Soreness</p>
            <button
              onClick={() => navigate('/soreness')}
              className="text-xs text-accent"
            >
              Edit
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {Object.entries(sorenesMap).map(([muscle, severity]) => (
              <Badge
                key={muscle}
                color={severity === 3 ? 'red' : severity === 2 ? 'orange' : 'gray'}
              >
                {MUSCLE_LABELS[muscle as MuscleGroup]}
                {severity === 3 && ' 🔥'}
              </Badge>
            ))}
          </div>
        </Card>
      )}

      {/* Feedback analysis */}
      {todaysSoreness && recentLogs.length > 0 && (
        <SorenessAnalysis sorenessLog={todaysSoreness} recentLogs={recentLogs} />
      )}

      {/* Active Goals */}
      {activeGoals.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Target size={14} className="text-accent" />
              Active Goals
            </h3>
            <button onClick={() => navigate('/progress')} className="text-xs text-accent">View all</button>
          </div>
          <div className="space-y-2">
            {activeGoals.slice(0, 2).map(goal => {
              const pct = Math.min(100, Math.round((goal.currentValue / goal.targetValue) * 100))
              return (
                <Card key={goal.id} padding="sm" onClick={() => navigate('/progress')}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-white">{goal.title}</span>
                    <span className="text-xs text-gray-400">{pct}%</span>
                  </div>
                  <div className="h-1.5 bg-dark-500 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-accent rounded-full transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex justify-between mt-1">
                    <span className="text-xs text-gray-500">{goal.currentValue} {goal.unit}</span>
                    <span className="text-xs text-gray-500">{goal.targetValue} {goal.unit}</span>
                  </div>
                </Card>
              )
            })}
          </div>
        </div>
      )}

      {/* Recent Activity */}
      {(recentLogs.length > 0 || recentActivities.length > 0) && (
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-semibold text-white">Recent Activity</h3>
            <button onClick={() => navigate('/progress')} className="text-xs text-accent">See history</button>
          </div>
          <div className="space-y-2">
            {recentLogs.slice(0, 2).map(log => (
              <Card key={log.id} padding="sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Dumbbell size={14} className="text-accent" />
                    <span className="text-sm text-white font-medium">{log.dayName}</span>
                  </div>
                  <span className="text-xs text-gray-400">{formatShortDate(log.date)}</span>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {log.exercises.reduce((a, e) => a + e.sets.filter(s => s.completed).length, 0)} sets completed
                  {log.durationMinutes > 0 && ` · ${log.durationMinutes}min`}
                </p>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function SorenessAnalysis({
  sorenessLog,
  recentLogs,
}: {
  sorenessLog: NonNullable<ReturnType<typeof useAppStore.getState>['sorenessLogs'][0]>
  recentLogs: NonNullable<ReturnType<typeof useAppStore.getState>['workoutLogs']>
}) {
  const soreMuscles = sorenessLog.entries.map(e => e.muscle)
  const recentMuscles: MuscleGroup[] = []

  recentLogs.forEach(log => {
    log.exercises.forEach(le => {
      const ex = getExerciseById(le.exerciseId)
      if (ex) {
        ex.primaryMuscles.forEach(m => { if (!recentMuscles.includes(m)) recentMuscles.push(m) })
      }
    })
  })

  const unexplainedSoreness = soreMuscles.filter(m => !recentMuscles.includes(m))
  const highSeverity = sorenessLog.entries.filter(e => e.severity >= 3)

  if (unexplainedSoreness.length === 0 && highSeverity.length === 0) return null

  return (
    <Card className="border border-yellow-500/20">
      <div className="flex items-center gap-2 mb-3">
        <AlertTriangle className="text-yellow-400" size={16} />
        <p className="text-sm font-semibold text-yellow-400">Soreness Insight</p>
      </div>
      {unexplainedSoreness.length > 0 && (
        <p className="text-sm text-gray-300">
          <span className="font-medium text-white">
            {unexplainedSoreness.map(m => MUSCLE_LABELS[m]).join(', ')}
          </span>{' '}
          sore but not trained recently — may indicate imbalance, poor form, or outside activity.
        </p>
      )}
      {highSeverity.length > 0 && (
        <p className="text-sm text-gray-300 mt-2">
          High soreness in{' '}
          <span className="font-medium text-white">
            {highSeverity.map(e => MUSCLE_LABELS[e.muscle]).join(', ')}
          </span>{' '}
          — consider reducing volume this session or prioritizing recovery.
        </p>
      )}
    </Card>
  )
}

function OnboardingPrompt() {
  const navigate = useNavigate()
  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-6 pb-24">
      <div className="text-6xl mb-6">💪</div>
      <h1 className="text-3xl font-bold text-white text-center mb-2">Welcome to GymOS</h1>
      <p className="text-gray-400 text-center mb-8 leading-relaxed">
        Your centralized system for planning, executing, and optimizing your training.
      </p>
      <Button size="lg" onClick={() => navigate('/profile')}>
        Get Started
      </Button>
    </div>
  )
}
