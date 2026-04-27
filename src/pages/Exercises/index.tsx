import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Filter, ChevronRight } from 'lucide-react'
import { EXERCISES } from '../../data/exercises'
import { MUSCLE_LABELS } from '../../data/muscles'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import type { MuscleGroup, ExerciseCategory, DifficultyLevel } from '../../types'

const CATEGORY_LABELS: Record<ExerciseCategory, string> = {
  compound: 'Compound',
  isolation: 'Isolation',
  cardio: 'Cardio',
  plyometric: 'Plyometric',
  mobility: 'Mobility',
  sport: 'Sport',
}

const CATEGORY_COLORS: Record<ExerciseCategory, 'red' | 'blue' | 'green' | 'orange' | 'purple' | 'gray' | 'teal'> = {
  compound: 'red',
  isolation: 'blue',
  cardio: 'green',
  plyometric: 'orange',
  mobility: 'teal',
  sport: 'purple',
}

const DIFFICULTY_COLORS: Record<DifficultyLevel, 'green' | 'orange' | 'red'> = {
  beginner: 'green',
  intermediate: 'orange',
  advanced: 'red',
}

const ALL_MUSCLES = Array.from(
  new Set(EXERCISES.flatMap(e => [...e.primaryMuscles, ...e.secondaryMuscles]))
) as MuscleGroup[]

export function ExercisesPage() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [selectedMuscle, setSelectedMuscle] = useState<MuscleGroup | 'all'>('all')
  const [selectedCategory, setSelectedCategory] = useState<ExerciseCategory | 'all'>('all')
  const [showFilters, setShowFilters] = useState(false)

  const filtered = EXERCISES.filter(ex => {
    const matchesSearch =
      !search || ex.name.toLowerCase().includes(search.toLowerCase())
    const matchesMuscle =
      selectedMuscle === 'all' ||
      ex.primaryMuscles.includes(selectedMuscle) ||
      ex.secondaryMuscles.includes(selectedMuscle)
    const matchesCategory = selectedCategory === 'all' || ex.category === selectedCategory
    return matchesSearch && matchesMuscle && matchesCategory
  })

  return (
    <div className="pb-24 pt-4 px-4 max-w-lg mx-auto">
      <h1 className="text-2xl font-bold text-white mb-4">Exercise Library</h1>

      {/* Search */}
      <div className="relative mb-3">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
        <input
          type="text"
          placeholder="Search exercises..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full bg-dark-700 border border-dark-500 rounded-xl pl-9 pr-4 py-2.5 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-accent"
        />
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
        >
          <Filter size={16} className={showFilters ? 'text-accent' : ''} />
        </button>
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="mb-4 space-y-3">
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wider mb-2 font-medium">Muscle Group</p>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedMuscle('all')}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                  selectedMuscle === 'all' ? 'bg-accent text-white' : 'bg-dark-600 text-gray-400'
                }`}
              >
                All
              </button>
              {ALL_MUSCLES.map(m => (
                <button
                  key={m}
                  onClick={() => setSelectedMuscle(m === selectedMuscle ? 'all' : m)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                    selectedMuscle === m ? 'bg-accent text-white' : 'bg-dark-600 text-gray-400'
                  }`}
                >
                  {MUSCLE_LABELS[m]}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wider mb-2 font-medium">Category</p>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedCategory('all')}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                  selectedCategory === 'all' ? 'bg-accent text-white' : 'bg-dark-600 text-gray-400'
                }`}
              >
                All
              </button>
              {(['compound', 'isolation', 'plyometric'] as ExerciseCategory[]).map(c => (
                <button
                  key={c}
                  onClick={() => setSelectedCategory(c === selectedCategory ? 'all' : c)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                    selectedCategory === c ? 'bg-accent text-white' : 'bg-dark-600 text-gray-400'
                  }`}
                >
                  {CATEGORY_LABELS[c]}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <p className="text-xs text-gray-500 mb-3">{filtered.length} exercises</p>

      <div className="space-y-2">
        {filtered.map(ex => (
          <Card key={ex.id} onClick={() => navigate(`/exercises/${ex.id}`)} padding="sm">
            <div className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1.5">
                  <span className="text-white font-semibold text-sm">{ex.name}</span>
                  <Badge color={CATEGORY_COLORS[ex.category]}>{CATEGORY_LABELS[ex.category]}</Badge>
                  <Badge color={DIFFICULTY_COLORS[ex.difficulty]}>{ex.difficulty}</Badge>
                </div>
                <div className="flex flex-wrap gap-1">
                  {ex.primaryMuscles.map(m => (
                    <span key={m} className="text-xs text-gray-400">
                      {MUSCLE_LABELS[m]}
                    </span>
                  ))}
                  {ex.secondaryMuscles.length > 0 && (
                    <span className="text-xs text-gray-600">
                      +{ex.secondaryMuscles.map(m => MUSCLE_LABELS[m]).join(', ')}
                    </span>
                  )}
                </div>
              </div>
              <ChevronRight className="text-gray-600 shrink-0 ml-2" size={16} />
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
