import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, CheckCircle2 } from 'lucide-react'
import { getExerciseById } from '../../data/exercises'
import { MUSCLE_LABELS, MUSCLE_COLORS } from '../../data/muscles'
import { MuscleMap } from '../../components/MuscleMap/MuscleMap'
import { Badge } from '../../components/ui/Badge'
import { Card } from '../../components/ui/Card'
import type { MuscleGroup, DifficultyLevel, ExerciseCategory } from '../../types'

const DIFFICULTY_COLORS: Record<DifficultyLevel, 'green' | 'orange' | 'red'> = {
  beginner: 'green',
  intermediate: 'orange',
  advanced: 'red',
}

const CATEGORY_COLORS: Record<ExerciseCategory, 'red' | 'blue' | 'green' | 'orange' | 'purple' | 'gray' | 'teal'> = {
  compound: 'red',
  isolation: 'blue',
  cardio: 'green',
  plyometric: 'orange',
  mobility: 'teal',
  sport: 'purple',
}

export function ExerciseDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const exercise = id ? getExerciseById(id) : undefined

  if (!exercise) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen text-gray-400">
        <p>Exercise not found</p>
        <button onClick={() => navigate(-1)} className="mt-4 text-accent">Go back</button>
      </div>
    )
  }

  const muscleHighlights: Partial<Record<MuscleGroup, number>> = {}
  exercise.primaryMuscles.forEach(m => { muscleHighlights[m] = 2 })
  exercise.secondaryMuscles.forEach(m => { muscleHighlights[m] = 1 })

  return (
    <div className="pb-24 max-w-lg mx-auto">
      {/* Header */}
      <div className="bg-dark-800 px-4 pt-4 pb-6">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-400 hover:text-white mb-4 transition-colors"
        >
          <ArrowLeft size={18} />
          <span className="text-sm">Back</span>
        </button>

        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex flex-wrap gap-2 mb-2">
              <Badge color={CATEGORY_COLORS[exercise.category]}>
                {exercise.category.charAt(0).toUpperCase() + exercise.category.slice(1)}
              </Badge>
              <Badge color={DIFFICULTY_COLORS[exercise.difficulty]}>
                {exercise.difficulty.charAt(0).toUpperCase() + exercise.difficulty.slice(1)}
              </Badge>
            </div>
            <h1 className="text-2xl font-bold text-white leading-tight">{exercise.name}</h1>
          </div>
          <MuscleMap
            highlightedMuscles={muscleHighlights}
            size="sm"
            readOnly
          />
        </div>
      </div>

      <div className="px-4 space-y-4 mt-2">
        {/* Description */}
        <Card>
          <p className="text-gray-300 text-sm leading-relaxed">{exercise.description}</p>
        </Card>

        {/* Muscles */}
        <Card>
          <h2 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">Muscles Worked</h2>
          <div className="space-y-2">
            <div>
              <p className="text-xs text-gray-500 mb-1.5">Primary</p>
              <div className="flex flex-wrap gap-2">
                {exercise.primaryMuscles.map(m => (
                  <span
                    key={m}
                    className="px-2.5 py-1 rounded-full text-xs font-medium text-white"
                    style={{ backgroundColor: MUSCLE_COLORS[m] + '33', color: MUSCLE_COLORS[m] }}
                  >
                    {MUSCLE_LABELS[m]}
                  </span>
                ))}
              </div>
            </div>
            {exercise.secondaryMuscles.length > 0 && (
              <div>
                <p className="text-xs text-gray-500 mb-1.5">Secondary / Stabilizers</p>
                <div className="flex flex-wrap gap-2">
                  {exercise.secondaryMuscles.map(m => (
                    <span
                      key={m}
                      className="px-2.5 py-1 rounded-full text-xs font-medium bg-dark-500 text-gray-400"
                    >
                      {MUSCLE_LABELS[m]}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Card>

        {/* Form Cues */}
        <div>
          <h2 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">Form Cues</h2>
          <div className="space-y-2">
            {exercise.formCues.map((cue, i) => (
              <Card key={i} padding="sm">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5">
                    <CheckCircle2 size={16} className="text-accent shrink-0" />
                  </div>
                  <div>
                    <p className="text-xs text-accent font-semibold uppercase tracking-wider mb-0.5">
                      {cue.phase}
                    </p>
                    <p className="text-sm text-gray-200">{cue.cue}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Equipment */}
        <Card>
          <h2 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">Equipment</h2>
          <div className="flex flex-wrap gap-2">
            {exercise.equipment.map(eq => (
              <Badge key={eq} color="gray">
                {eq.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}
              </Badge>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
