import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, ChevronRight, Trash2, Check, Dumbbell, Edit3 } from 'lucide-react'
import { useAppStore } from '../../store/appStore'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import { Modal } from '../../components/ui/Modal'
import { buildPPLSplit, buildUpperLowerSplit } from '../../data/defaultSplits'
import { formatShortDate } from '../../utils/date'

export function WorkoutsPage() {
  const navigate = useNavigate()
  const {
    workoutSplits,
    activeSplitId,
    setActiveSplit,
    addSplit,
    deleteSplit,
    workoutLogs,
  } = useAppStore()

  const [showTemplates, setShowTemplates] = useState(false)
  const [showNewSplit, setShowNewSplit] = useState(false)
  const [newSplitName, setNewSplitName] = useState('')
  const [newSplitDesc, setNewSplitDesc] = useState('')

  const handleAddFromTemplate = (type: 'ppl' | 'upper_lower') => {
    const split = type === 'ppl' ? buildPPLSplit() : buildUpperLowerSplit()
    const id = addSplit({ ...split })
    setShowTemplates(false)
    navigate(`/workouts/${id}`)
  }

  const handleCreateBlank = () => {
    if (!newSplitName.trim()) return
    const id = addSplit({
      name: newSplitName,
      description: newSplitDesc,
      days: [],
      isActive: false,
    })
    setShowNewSplit(false)
    setNewSplitName('')
    setNewSplitDesc('')
    navigate(`/workouts/${id}`)
  }

  const todaysLogs = workoutLogs.filter(
    l => l.date === new Date().toISOString().split('T')[0]
  )

  return (
    <div className="pb-24 pt-4 px-4 max-w-lg mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Workouts</h1>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={() => setShowTemplates(true)}>
            Templates
          </Button>
          <Button size="sm" onClick={() => setShowNewSplit(true)}>
            <Plus size={14} />
            New
          </Button>
        </div>
      </div>

      {/* Log Today's Workout CTA */}
      <Card
        className="bg-gradient-to-r from-accent/20 to-purple-500/10 border border-accent/20 cursor-pointer hover:border-accent/40 transition-colors"
        onClick={() => navigate('/workouts/log')}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-accent/20 rounded-xl">
              <Dumbbell className="text-accent" size={20} />
            </div>
            <div>
              <p className="text-white font-semibold">Log Today's Workout</p>
              <p className="text-gray-400 text-xs">
                {todaysLogs.length > 0 ? `${todaysLogs.length} session logged today` : 'Track sets, reps, and weights'}
              </p>
            </div>
          </div>
          <ChevronRight className="text-gray-400" size={18} />
        </div>
      </Card>

      {/* Splits */}
      {workoutSplits.length === 0 ? (
        <Card className="text-center py-8 border border-dashed border-dark-500">
          <Dumbbell className="mx-auto text-gray-600 mb-3" size={36} />
          <p className="text-white font-semibold">No splits yet</p>
          <p className="text-gray-400 text-sm mt-1">Create a custom split or start from a template</p>
          <div className="flex gap-2 justify-center mt-4">
            <Button variant="secondary" onClick={() => setShowTemplates(true)}>
              Use Template
            </Button>
            <Button onClick={() => setShowNewSplit(true)}>
              <Plus size={16} />
              Create Split
            </Button>
          </div>
        </Card>
      ) : (
        <div>
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-2">Your Splits</h2>
          <div className="space-y-2">
            {workoutSplits.map(split => {
              const isActive = split.id === activeSplitId
              const splitLogs = workoutLogs.filter(l => l.splitId === split.id)
              return (
                <Card key={split.id} padding="none" className="overflow-hidden">
                  <div className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <h3 className="text-white font-semibold">{split.name}</h3>
                          {isActive && <Badge color="green">Active</Badge>}
                        </div>
                        <p className="text-gray-400 text-sm">{split.description}</p>
                        <div className="flex gap-3 mt-2 text-xs text-gray-500">
                          <span>{split.days.length} days</span>
                          <span>{split.days.filter(d => !d.restDay).length} training days</span>
                          <span>{splitLogs.length} sessions logged</span>
                        </div>
                      </div>
                    </div>

                    {/* Days preview */}
                    <div className="flex gap-1 mt-3 overflow-x-auto pb-1">
                      {split.days.map((day, i) => (
                        <div
                          key={day.id}
                          className={`shrink-0 px-2.5 py-1 rounded-lg text-xs font-medium ${
                            day.restDay
                              ? 'bg-dark-500 text-gray-600'
                              : 'bg-accent/20 text-accent'
                          }`}
                        >
                          {day.restDay ? 'Rest' : day.name.split(' ').slice(-1)[0]}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex border-t border-dark-600">
                    <button
                      onClick={() => setActiveSplit(isActive ? null : split.id)}
                      className={`flex-1 py-2.5 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors ${
                        isActive
                          ? 'text-green-400 hover:text-red-400'
                          : 'text-gray-400 hover:text-green-400'
                      }`}
                    >
                      {isActive ? (
                        <><Check size={12} /> Active</>
                      ) : (
                        'Set Active'
                      )}
                    </button>
                    <div className="w-px bg-dark-600" />
                    <button
                      onClick={() => navigate(`/workouts/${split.id}`)}
                      className="flex-1 py-2.5 text-xs font-medium text-gray-400 hover:text-white flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Edit3 size={12} /> Edit
                    </button>
                    <div className="w-px bg-dark-600" />
                    <button
                      onClick={() => deleteSplit(split.id)}
                      className="flex-1 py-2.5 text-xs font-medium text-gray-600 hover:text-red-400 flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Trash2 size={12} /> Delete
                    </button>
                  </div>
                </Card>
              )
            })}
          </div>
        </div>
      )}

      {/* Recent Sessions */}
      {workoutLogs.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-2">Recent Sessions</h2>
          <div className="space-y-2">
            {workoutLogs.slice(0, 5).map(log => (
              <Card key={log.id} padding="sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white text-sm font-medium">{log.dayName}</p>
                    <p className="text-xs text-gray-500">
                      {log.exercises.reduce((a, e) => a + e.sets.filter(s => s.completed).length, 0)} sets
                      {log.durationMinutes > 0 && ` · ${log.durationMinutes}min`}
                    </p>
                  </div>
                  <span className="text-xs text-gray-500">{formatShortDate(log.date)}</span>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Template Modal */}
      <Modal isOpen={showTemplates} onClose={() => setShowTemplates(false)} title="Choose Template">
        <div className="p-4 space-y-3">
          <Card onClick={() => handleAddFromTemplate('ppl')} className="cursor-pointer hover:bg-dark-600">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white font-semibold">Push / Pull / Legs</p>
                <p className="text-gray-400 text-sm mt-0.5">6-day split — ideal for hypertrophy</p>
                <div className="flex gap-2 mt-2">
                  <Badge color="orange">PPL</Badge>
                  <Badge color="gray">6 days/week</Badge>
                  <Badge color="blue">Intermediate</Badge>
                </div>
              </div>
              <ChevronRight className="text-gray-500" size={18} />
            </div>
          </Card>

          <Card onClick={() => handleAddFromTemplate('upper_lower')} className="cursor-pointer hover:bg-dark-600">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white font-semibold">Upper / Lower</p>
                <p className="text-gray-400 text-sm mt-0.5">4-day split — strength and size</p>
                <div className="flex gap-2 mt-2">
                  <Badge color="blue">UL</Badge>
                  <Badge color="gray">4 days/week</Badge>
                  <Badge color="green">Beginner-friendly</Badge>
                </div>
              </div>
              <ChevronRight className="text-gray-500" size={18} />
            </div>
          </Card>
        </div>
      </Modal>

      {/* New Split Modal */}
      <Modal isOpen={showNewSplit} onClose={() => setShowNewSplit(false)} title="New Split">
        <div className="p-4 space-y-3">
          <div>
            <label className="text-sm font-medium text-gray-300 block mb-1.5">Split Name</label>
            <input
              type="text"
              value={newSplitName}
              onChange={e => setNewSplitName(e.target.value)}
              placeholder="My Custom Split"
              className="w-full bg-dark-600 border border-dark-500 rounded-xl px-3 py-2.5 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-accent"
              autoFocus
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-300 block mb-1.5">Description (optional)</label>
            <input
              type="text"
              value={newSplitDesc}
              onChange={e => setNewSplitDesc(e.target.value)}
              placeholder="Describe your split..."
              className="w-full bg-dark-600 border border-dark-500 rounded-xl px-3 py-2.5 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-accent"
            />
          </div>
          <Button fullWidth onClick={handleCreateBlank} disabled={!newSplitName.trim()}>
            Create & Edit
          </Button>
        </div>
      </Modal>
    </div>
  )
}
