import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Check, Plus, Minus, Timer, Save, Star, ChevronDown, ChevronUp } from 'lucide-react'
import { useAppStore } from '../../store/appStore'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { MuscleMap } from '../../components/MuscleMap/MuscleMap'
import { getExerciseById, EXERCISES } from '../../data/exercises'
import { MUSCLE_LABELS } from '../../data/muscles'
import type { LoggedSet, SetEntry, MuscleGroup } from '../../types'
import { today } from '../../utils/date'

interface SetRowProps {
  setNum: number
  set: SetEntry
  onChange: (updates: Partial<SetEntry>) => void
}

function SetRow({ setNum, set, onChange }: SetRowProps) {
  return (
    <div
      className={`flex items-center gap-2 p-2.5 rounded-xl transition-colors ${
        set.completed ? 'bg-green-500/10' : 'bg-dark-600'
      }`}
    >
      <span className="text-gray-500 text-xs w-5 text-center font-medium">{setNum}</span>
      <div className="flex items-center gap-1.5 flex-1">
        <input
          type="number"
          value={set.weight ?? ''}
          onChange={e => onChange({ weight: parseFloat(e.target.value) || null })}
          placeholder="kg"
          className="w-16 bg-dark-500 rounded-lg px-2 py-1.5 text-white text-sm text-center focus:outline-none focus:ring-1 focus:ring-accent/30"
        />
        <span className="text-gray-600 text-xs">×</span>
        <input
          type="number"
          value={set.reps ?? ''}
          onChange={e => onChange({ reps: parseInt(e.target.value) || null })}
          placeholder="reps"
          className="w-16 bg-dark-500 rounded-lg px-2 py-1.5 text-white text-sm text-center focus:outline-none focus:ring-1 focus:ring-accent/30"
        />
      </div>
      <button
        onClick={() => onChange({ completed: !set.completed })}
        className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
          set.completed ? 'bg-green-500 text-white' : 'border border-dark-400 text-gray-600 hover:border-green-500 hover:text-green-400'
        }`}
      >
        <Check size={14} />
      </button>
    </div>
  )
}

export function WorkoutLoggerPage() {
  const navigate = useNavigate()
  const {
    getTodaysWorkoutDay,
    getActiveSplit,
    activeSplitId,
    workoutLogs,
    addWorkoutLog,
  } = useAppStore()

  const todaysDay = getTodaysWorkoutDay()
  const activeSplit = getActiveSplit()

  const [loggedExercises, setLoggedExercises] = useState<LoggedSet[]>(() => {
    if (todaysDay && !todaysDay.restDay) {
      return todaysDay.exercises.map(pe => ({
        exerciseId: pe.exerciseId,
        sets: Array(pe.sets).fill(null).map(() => ({
          weight: null,
          reps: null,
          completed: false,
        })),
      }))
    }
    return []
  })

  const [customExercises, setCustomExercises] = useState<LoggedSet[]>([])
  const [showExPicker, setShowExPicker] = useState(false)
  const [exSearch, setExSearch] = useState('')
  const [expandedEx, setExpandedEx] = useState<string | null>(null)
  const [sessionName, setSessionName] = useState(todaysDay?.name ?? 'Custom Session')
  const [notes, setNotes] = useState('')
  const [rating, setRating] = useState<1 | 2 | 3 | 4 | 5>(3)
  const [timer, setTimer] = useState(0)
  const [timerRunning, setTimerRunning] = useState(false)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    setTimerRunning(true)
    timerRef.current = setInterval(() => setTimer(t => t + 1), 1000)
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [])

  const allExercises = [...loggedExercises, ...customExercises]

  const totalSets = allExercises.reduce((a, e) => a + e.sets.length, 0)
  const completedSets = allExercises.reduce((a, e) => a + e.sets.filter(s => s.completed).length, 0)

  const muscleHighlights: Partial<Record<MuscleGroup, number>> = {}
  allExercises.forEach(le => {
    const ex = getExerciseById(le.exerciseId)
    if (ex) {
      ex.primaryMuscles.forEach(m => { muscleHighlights[m] = 2 })
      ex.secondaryMuscles.forEach(m => { if (!muscleHighlights[m]) muscleHighlights[m] = 1 })
    }
  })

  const formatTimer = (s: number) => {
    const h = Math.floor(s / 3600)
    const m = Math.floor((s % 3600) / 60)
    const sec = s % 60
    if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
  }

  const updateSet = (exerciseId: string, setIdx: number, updates: Partial<SetEntry>, isCustom = false) => {
    const setter = isCustom ? setCustomExercises : setLoggedExercises
    setter(prev =>
      prev.map(le =>
        le.exerciseId === exerciseId
          ? {
              ...le,
              sets: le.sets.map((s, i) => (i === setIdx ? { ...s, ...updates } : s)),
            }
          : le
      )
    )
  }

  const addSet = (exerciseId: string, isCustom = false) => {
    const setter = isCustom ? setCustomExercises : setLoggedExercises
    setter(prev =>
      prev.map(le =>
        le.exerciseId === exerciseId
          ? { ...le, sets: [...le.sets, { weight: null, reps: null, completed: false }] }
          : le
      )
    )
  }

  const removeSet = (exerciseId: string, isCustom = false) => {
    const setter = isCustom ? setCustomExercises : setLoggedExercises
    setter(prev =>
      prev.map(le =>
        le.exerciseId === exerciseId && le.sets.length > 1
          ? { ...le, sets: le.sets.slice(0, -1) }
          : le
      )
    )
  }

  const handleAddCustomExercise = (exerciseId: string) => {
    if (allExercises.some(e => e.exerciseId === exerciseId)) return
    setCustomExercises(prev => [
      ...prev,
      { exerciseId, sets: [{ weight: null, reps: null, completed: false }] },
    ])
    setShowExPicker(false)
    setExSearch('')
    setExpandedEx(exerciseId)
  }

  const handleFinish = () => {
    if (timerRef.current) clearInterval(timerRef.current)
    addWorkoutLog({
      date: today(),
      splitId: activeSplitId ?? undefined,
      dayId: todaysDay?.id,
      dayName: sessionName,
      exercises: allExercises,
      durationMinutes: Math.round(timer / 60),
      notes,
      rating,
    })
    navigate('/')
  }

  const filteredExercises = EXERCISES.filter(
    ex =>
      !allExercises.some(le => le.exerciseId === ex.id) &&
      (!exSearch || ex.name.toLowerCase().includes(exSearch.toLowerCase()))
  )

  return (
    <div className="pb-28 max-w-lg mx-auto">
      {/* Header */}
      <div className="px-4 pt-4 pb-3 border-b border-dark-700 sticky top-0 bg-dark-900/95 backdrop-blur-sm z-10">
        <div className="flex items-center justify-between mb-2">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1.5 text-gray-400 hover:text-white text-sm transition-colors"
          >
            <ArrowLeft size={16} />
            Back
          </button>
          <div className="flex items-center gap-2 bg-dark-700 rounded-xl px-3 py-1.5">
            <Timer size={14} className="text-accent" />
            <span className="text-white font-mono text-sm font-medium">{formatTimer(timer)}</span>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <input
            type="text"
            value={sessionName}
            onChange={e => setSessionName(e.target.value)}
            className="text-lg font-bold text-white bg-transparent focus:outline-none flex-1"
          />
          <span className="text-xs text-gray-500">{completedSets}/{totalSets} sets</span>
        </div>

        {/* Progress bar */}
        <div className="h-1 bg-dark-600 rounded-full mt-2 overflow-hidden">
          <div
            className="h-full bg-accent rounded-full transition-all"
            style={{ width: `${totalSets > 0 ? (completedSets / totalSets) * 100 : 0}%` }}
          />
        </div>
      </div>

      <div className="px-4 pt-3 space-y-3">
        {/* Muscle map mini */}
        <div className="flex justify-center">
          <MuscleMap highlightedMuscles={muscleHighlights} size="sm" readOnly />
        </div>

        {/* Exercises */}
        {allExercises.map((le, leIdx) => {
          const ex = getExerciseById(le.exerciseId)
          if (!ex) return null
          const isCustom = leIdx >= loggedExercises.length
          const isExpanded = expandedEx === le.exerciseId
          const completedCount = le.sets.filter(s => s.completed).length

          return (
            <Card key={le.exerciseId} padding="none" className="overflow-hidden">
              <div
                className="p-3 cursor-pointer hover:bg-dark-600 transition-colors"
                onClick={() => setExpandedEx(isExpanded ? null : le.exerciseId)}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white font-semibold text-sm">{ex.name}</p>
                    <p className="text-xs text-gray-500">
                      {ex.primaryMuscles.map(m => MUSCLE_LABELS[m]).join(', ')}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-gray-400">
                      {completedCount}/{le.sets.length}
                    </span>
                    {completedCount === le.sets.length && completedCount > 0 && (
                      <Check size={14} className="text-green-400" />
                    )}
                    {isExpanded ? <ChevronUp size={14} className="text-gray-500" /> : <ChevronDown size={14} className="text-gray-500" />}
                  </div>
                </div>
              </div>

              {isExpanded && (
                <div className="border-t border-dark-600 p-3 space-y-2">
                  {le.sets.map((set, si) => (
                    <SetRow
                      key={si}
                      setNum={si + 1}
                      set={set}
                      onChange={updates => updateSet(le.exerciseId, si, updates, isCustom)}
                    />
                  ))}

                  <div className="flex gap-2 pt-1">
                    <button
                      onClick={() => addSet(le.exerciseId, isCustom)}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-dark-600 rounded-xl text-gray-400 hover:text-white text-xs transition-colors"
                    >
                      <Plus size={12} /> Add Set
                    </button>
                    <button
                      onClick={() => removeSet(le.exerciseId, isCustom)}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-dark-600 rounded-xl text-gray-400 hover:text-white text-xs transition-colors"
                    >
                      <Minus size={12} /> Remove Set
                    </button>
                  </div>
                </div>
              )}
            </Card>
          )
        })}

        {/* Add Exercise */}
        <button
          onClick={() => setShowExPicker(!showExPicker)}
          className="w-full border border-dashed border-dark-500 rounded-2xl py-3 text-gray-500 hover:text-white hover:border-accent/50 transition-colors text-sm flex items-center justify-center gap-2"
        >
          <Plus size={14} />
          Add Exercise
        </button>

        {showExPicker && (
          <Card padding="sm">
            <input
              type="text"
              value={exSearch}
              onChange={e => setExSearch(e.target.value)}
              placeholder="Search exercises..."
              className="w-full bg-dark-600 border border-dark-500 rounded-xl px-3 py-2 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-accent mb-2"
              autoFocus
            />
            <div className="space-y-1 max-h-48 overflow-y-auto">
              {filteredExercises.map(ex => (
                <button
                  key={ex.id}
                  onClick={() => handleAddCustomExercise(ex.id)}
                  className="w-full text-left p-2.5 rounded-xl hover:bg-dark-600 transition-colors"
                >
                  <p className="text-white text-sm font-medium">{ex.name}</p>
                  <p className="text-gray-500 text-xs">
                    {ex.primaryMuscles.map(m => MUSCLE_LABELS[m]).join(', ')}
                  </p>
                </button>
              ))}
            </div>
          </Card>
        )}

        {/* Finish section */}
        <Card>
          <p className="text-sm font-semibold text-white mb-3">Wrap up</p>

          <div className="mb-3">
            <label className="text-xs text-gray-400 block mb-2">Rate this session</label>
            <div className="flex gap-2">
              {([1, 2, 3, 4, 5] as const).map(r => (
                <button
                  key={r}
                  onClick={() => setRating(r)}
                  className={`text-2xl transition-transform ${r <= rating ? 'scale-110' : 'opacity-30'}`}
                >
                  ⭐
                </button>
              ))}
            </div>
          </div>

          <div className="mb-4">
            <label className="text-xs text-gray-400 block mb-1.5">Notes</label>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="How did it go? PRs, technique notes..."
              rows={2}
              className="w-full bg-dark-600 border border-dark-500 rounded-xl px-3 py-2.5 text-white placeholder-gray-600 text-sm focus:outline-none focus:border-accent resize-none"
            />
          </div>

          <Button fullWidth size="lg" onClick={handleFinish}>
            <Save size={16} />
            Finish Workout ({formatTimer(timer)})
          </Button>
        </Card>
      </div>
    </div>
  )
}
