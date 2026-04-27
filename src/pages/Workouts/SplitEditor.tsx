import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Plus, Trash2, GripVertical, Moon, Dumbbell } from 'lucide-react'
import { useAppStore } from '../../store/appStore'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import { Modal } from '../../components/ui/Modal'
import { EXERCISES } from '../../data/exercises'
import { MUSCLE_LABELS } from '../../data/muscles'
import { getExerciseById } from '../../data/exercises'
import type { PlannedExercise } from '../../types'
import { v4 as uuid } from '../../utils/uuid'

export function SplitEditorPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const {
    workoutSplits,
    updateSplit,
    addDayToSplit,
    updateDayInSplit,
    removeDayFromSplit,
    addExerciseToDay,
    removeExerciseFromDay,
  } = useAppStore()

  const split = workoutSplits.find(s => s.id === id)

  const [addDayOpen, setAddDayOpen] = useState(false)
  const [newDayName, setNewDayName] = useState('')
  const [newDayFocus, setNewDayFocus] = useState('')
  const [isRestDay, setIsRestDay] = useState(false)

  const [addExerciseOpen, setAddExerciseOpen] = useState<string | null>(null)
  const [searchEx, setSearchEx] = useState('')
  const [expandedDay, setExpandedDay] = useState<string | null>(null)

  if (!split) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen text-gray-400">
        <p>Split not found</p>
        <button onClick={() => navigate('/workouts')} className="mt-4 text-accent">Go back</button>
      </div>
    )
  }

  const handleAddDay = () => {
    if (!newDayName.trim() && !isRestDay) return
    addDayToSplit(split.id, {
      name: isRestDay ? 'Rest Day' : newDayName,
      focus: isRestDay ? 'Recovery' : newDayFocus,
      restDay: isRestDay,
      exercises: [],
    })
    setAddDayOpen(false)
    setNewDayName('')
    setNewDayFocus('')
    setIsRestDay(false)
  }

  const filteredExercises = EXERCISES.filter(ex =>
    !searchEx ||
    ex.name.toLowerCase().includes(searchEx.toLowerCase()) ||
    ex.primaryMuscles.some(m => MUSCLE_LABELS[m].toLowerCase().includes(searchEx.toLowerCase()))
  )

  const handleAddExercise = (dayId: string, exerciseId: string) => {
    addExerciseToDay(split.id, dayId, {
      exerciseId,
      sets: 3,
      reps: '8-12',
      restSeconds: 90,
    })
    setAddExerciseOpen(null)
    setSearchEx('')
  }

  const handleUpdateExercise = (dayId: string, exerciseId: string, updates: Partial<PlannedExercise>) => {
    const day = split.days.find(d => d.id === dayId)
    if (!day) return
    updateDayInSplit(split.id, dayId, {
      exercises: day.exercises.map(e =>
        e.exerciseId === exerciseId ? { ...e, ...updates } : e
      ),
    })
  }

  return (
    <div className="pb-24 max-w-lg mx-auto">
      {/* Header */}
      <div className="px-4 pt-4 pb-3 border-b border-dark-700 sticky top-0 bg-dark-900/95 backdrop-blur-sm z-10">
        <button
          onClick={() => navigate('/workouts')}
          className="flex items-center gap-2 text-gray-400 hover:text-white mb-3 transition-colors"
        >
          <ArrowLeft size={18} />
          <span className="text-sm">Workouts</span>
        </button>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-white">{split.name}</h1>
            <p className="text-gray-400 text-sm">{split.days.length} days</p>
          </div>
          <Button size="sm" onClick={() => setAddDayOpen(true)}>
            <Plus size={14} />
            Add Day
          </Button>
        </div>
      </div>

      <div className="px-4 pt-3 space-y-3">
        {split.days.length === 0 && (
          <Card className="text-center py-8 border border-dashed border-dark-500">
            <p className="text-gray-400 text-sm">No days yet. Add a training day or rest day.</p>
            <Button size="sm" className="mt-3" onClick={() => setAddDayOpen(true)}>
              <Plus size={14} />
              Add Day
            </Button>
          </Card>
        )}

        {split.days.map((day, dayIndex) => {
          const isExpanded = expandedDay === day.id

          return (
            <Card key={day.id} padding="none" className="overflow-hidden">
              <div
                className="p-3 cursor-pointer hover:bg-dark-600 transition-colors"
                onClick={() => setExpandedDay(isExpanded ? null : day.id)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <GripVertical size={14} className="text-gray-600" />
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                        day.restDay ? 'bg-dark-500 text-gray-500' : 'bg-accent/20 text-accent'
                      }`}
                    >
                      {dayIndex + 1}
                    </div>
                    <div>
                      <p className="text-white font-semibold text-sm">{day.name}</p>
                      <p className="text-gray-400 text-xs">{day.focus}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {day.restDay ? (
                      <Moon size={14} className="text-blue-400" />
                    ) : (
                      <Badge color="gray">{day.exercises.length} ex</Badge>
                    )}
                    <button
                      onClick={e => {
                        e.stopPropagation()
                        removeDayFromSplit(split.id, day.id)
                      }}
                      className="p-1 text-gray-600 hover:text-red-400 transition-colors rounded"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>

              {isExpanded && !day.restDay && (
                <div className="border-t border-dark-600 p-3 space-y-2">
                  {day.exercises.map(pe => {
                    const ex = getExerciseById(pe.exerciseId)
                    if (!ex) return null
                    return (
                      <div key={pe.exerciseId} className="flex items-center gap-2 bg-dark-600 rounded-xl p-2.5">
                        <div className="flex-1 min-w-0">
                          <p className="text-white text-sm font-medium truncate">{ex.name}</p>
                          <div className="flex gap-2 mt-1">
                            <input
                              type="number"
                              value={pe.sets}
                              onChange={e =>
                                handleUpdateExercise(day.id, pe.exerciseId, {
                                  sets: parseInt(e.target.value) || 1,
                                })
                              }
                              className="w-12 bg-dark-500 rounded-lg px-2 py-1 text-white text-xs focus:outline-none text-center"
                              min={1}
                            />
                            <span className="text-gray-500 text-xs self-center">sets</span>
                            <input
                              type="text"
                              value={pe.reps}
                              onChange={e =>
                                handleUpdateExercise(day.id, pe.exerciseId, {
                                  reps: e.target.value,
                                })
                              }
                              className="w-16 bg-dark-500 rounded-lg px-2 py-1 text-white text-xs focus:outline-none text-center"
                              placeholder="8-12"
                            />
                            <span className="text-gray-500 text-xs self-center">reps</span>
                          </div>
                        </div>
                        <button
                          onClick={() => removeExerciseFromDay(split.id, day.id, pe.exerciseId)}
                          className="text-gray-600 hover:text-red-400 transition-colors p-1"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    )
                  })}

                  <button
                    onClick={() => setAddExerciseOpen(day.id)}
                    className="w-full border border-dashed border-dark-500 rounded-xl py-2.5 text-gray-500 hover:text-white hover:border-accent/50 transition-colors text-sm flex items-center justify-center gap-1.5"
                  >
                    <Plus size={14} />
                    Add Exercise
                  </button>
                </div>
              )}
            </Card>
          )
        })}
      </div>

      {/* Add Day Modal */}
      <Modal isOpen={addDayOpen} onClose={() => setAddDayOpen(false)} title="Add Day">
        <div className="p-4 space-y-4">
          <div className="flex gap-2">
            <button
              onClick={() => setIsRestDay(false)}
              className={`flex-1 py-2.5 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-colors ${
                !isRestDay ? 'bg-accent text-white' : 'bg-dark-600 text-gray-400'
              }`}
            >
              <Dumbbell size={14} /> Training Day
            </button>
            <button
              onClick={() => setIsRestDay(true)}
              className={`flex-1 py-2.5 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-colors ${
                isRestDay ? 'bg-blue-600 text-white' : 'bg-dark-600 text-gray-400'
              }`}
            >
              <Moon size={14} /> Rest Day
            </button>
          </div>

          {!isRestDay && (
            <>
              <div>
                <label className="text-sm font-medium text-gray-300 block mb-1.5">Day Name</label>
                <input
                  type="text"
                  value={newDayName}
                  onChange={e => setNewDayName(e.target.value)}
                  placeholder="e.g. Push Day A"
                  className="w-full bg-dark-600 border border-dark-500 rounded-xl px-3 py-2.5 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-accent"
                  autoFocus
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-300 block mb-1.5">Focus / Muscle Groups</label>
                <input
                  type="text"
                  value={newDayFocus}
                  onChange={e => setNewDayFocus(e.target.value)}
                  placeholder="e.g. Chest, Shoulders, Triceps"
                  className="w-full bg-dark-600 border border-dark-500 rounded-xl px-3 py-2.5 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-accent"
                />
              </div>
            </>
          )}

          <Button fullWidth onClick={handleAddDay}>
            <Plus size={16} />
            {isRestDay ? 'Add Rest Day' : 'Add Training Day'}
          </Button>
        </div>
      </Modal>

      {/* Add Exercise Modal */}
      <Modal
        isOpen={!!addExerciseOpen}
        onClose={() => { setAddExerciseOpen(null); setSearchEx('') }}
        title="Add Exercise"
        size="full"
      >
        <div className="p-3 pb-0 sticky top-0 bg-dark-700">
          <input
            type="text"
            value={searchEx}
            onChange={e => setSearchEx(e.target.value)}
            placeholder="Search exercises..."
            className="w-full bg-dark-600 border border-dark-500 rounded-xl px-3 py-2.5 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-accent"
            autoFocus
          />
        </div>
        <div className="p-3 space-y-1.5">
          {filteredExercises.map(ex => {
            const alreadyAdded = addExerciseOpen
              ? split.days.find(d => d.id === addExerciseOpen)?.exercises.some(
                  pe => pe.exerciseId === ex.id
                )
              : false
            return (
              <button
                key={ex.id}
                onClick={() => addExerciseOpen && handleAddExercise(addExerciseOpen, ex.id)}
                disabled={alreadyAdded}
                className={`w-full text-left p-3 rounded-xl transition-colors ${
                  alreadyAdded
                    ? 'bg-dark-600 opacity-40 cursor-not-allowed'
                    : 'hover:bg-dark-600 active:bg-dark-500'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white text-sm font-medium">{ex.name}</p>
                    <p className="text-gray-500 text-xs">
                      {ex.primaryMuscles.map(m => MUSCLE_LABELS[m]).join(', ')}
                    </p>
                  </div>
                  {alreadyAdded && <Badge color="gray">Added</Badge>}
                </div>
              </button>
            )
          })}
        </div>
      </Modal>
    </div>
  )
}
