import { useState } from 'react'
import { Plus, Trash2, CheckCircle2, Target, TrendingUp, Calendar } from 'lucide-react'
import { useAppStore } from '../../store/appStore'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import { Modal } from '../../components/ui/Modal'
import { formatShortDate, daysAgo } from '../../utils/date'
import type { GoalType } from '../../types'

const GOAL_TYPES: { value: GoalType; label: string; emoji: string; unit: string }[] = [
  { value: 'strength', label: 'Strength', emoji: '🏋️', unit: 'kg' },
  { value: 'hypertrophy', label: 'Muscle Size', emoji: '💪', unit: 'cm' },
  { value: 'endurance', label: 'Endurance', emoji: '🏃', unit: 'min' },
  { value: 'weight_loss', label: 'Weight Loss', emoji: '⚖️', unit: 'kg' },
  { value: 'vertical_jump', label: 'Vertical Jump', emoji: '⬆️', unit: 'cm' },
  { value: 'speed', label: 'Speed', emoji: '⚡', unit: 'km/h' },
  { value: 'flexibility', label: 'Flexibility', emoji: '🧘', unit: 'cm' },
  { value: 'custom', label: 'Custom', emoji: '🎯', unit: 'units' },
]

export function ProgressPage() {
  const {
    goals,
    workoutLogs,
    activityLogs,
    addGoal,
    updateGoal,
    deleteGoal,
    addMilestone,
    completeMilestone,
  } = useAppStore()

  const [showAddGoal, setShowAddGoal] = useState(false)
  const [expandedGoalId, setExpandedGoalId] = useState<string | null>(null)
  const [showMilestoneModal, setShowMilestoneModal] = useState<string | null>(null)
  const [milestoneText, setMilestoneText] = useState('')

  // Goal form state
  const [goalType, setGoalType] = useState<GoalType>('strength')
  const [goalTitle, setGoalTitle] = useState('')
  const [goalDesc, setGoalDesc] = useState('')
  const [goalTarget, setGoalTarget] = useState('')
  const [goalCurrent, setGoalCurrent] = useState('')
  const [goalUnit, setGoalUnit] = useState('kg')
  const [goalDeadline, setGoalDeadline] = useState('')

  const activeGoals = goals.filter(g => !g.completedAt)
  const completedGoals = goals.filter(g => g.completedAt)

  const last7DaysLogs = workoutLogs.filter(l => daysAgo(l.date) < 7)
  const last7DaysActivities = activityLogs.filter(l => daysAgo(l.date) < 7)
  const totalSessions = last7DaysLogs.length + last7DaysActivities.length
  const totalSets = last7DaysLogs.reduce(
    (a, l) => a + l.exercises.reduce((b, e) => b + e.sets.filter(s => s.completed).length, 0),
    0
  )
  const totalMinutes =
    last7DaysLogs.reduce((a, l) => a + l.durationMinutes, 0) +
    last7DaysActivities.reduce((a, l) => a + l.durationMinutes, 0)

  const goalTypeInfo = (t: GoalType) => GOAL_TYPES.find(g => g.value === t)

  const handleAddGoal = () => {
    addGoal({
      type: goalType,
      title: goalTitle || goalTypeInfo(goalType)!.label,
      description: goalDesc,
      targetValue: parseFloat(goalTarget) || 0,
      currentValue: parseFloat(goalCurrent) || 0,
      unit: goalUnit || goalTypeInfo(goalType)!.unit,
      deadline: goalDeadline || undefined,
    })
    setShowAddGoal(false)
    setGoalTitle('')
    setGoalDesc('')
    setGoalTarget('')
    setGoalCurrent('')
    setGoalDeadline('')
  }

  const handleAddMilestone = (goalId: string) => {
    if (!milestoneText.trim()) return
    addMilestone(goalId, { description: milestoneText })
    setMilestoneText('')
    setShowMilestoneModal(null)
  }

  return (
    <div className="pb-24 pt-4 px-4 max-w-lg mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Progress</h1>
        <Button onClick={() => setShowAddGoal(true)} size="sm">
          <Plus size={14} />
          Goal
        </Button>
      </div>

      {/* Weekly Stats */}
      <Card>
        <div className="flex items-center gap-2 mb-3">
          <Calendar size={16} className="text-accent" />
          <h2 className="text-sm font-semibold text-white">Last 7 Days</h2>
        </div>
        <div className="grid grid-cols-3 gap-3 text-center">
          <div>
            <div className="text-2xl font-bold text-accent">{totalSessions}</div>
            <div className="text-xs text-gray-400">Sessions</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-blue-400">{totalSets}</div>
            <div className="text-xs text-gray-400">Sets done</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-green-400">{totalMinutes}</div>
            <div className="text-xs text-gray-400">Minutes</div>
          </div>
        </div>
      </Card>

      {/* Active Goals */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Target size={16} className="text-accent" />
          <h2 className="text-sm font-semibold text-white">Active Goals ({activeGoals.length})</h2>
        </div>

        {activeGoals.length === 0 && (
          <Card className="text-center py-6 border border-dashed border-dark-500">
            <TrendingUp className="mx-auto text-gray-600 mb-2" size={32} />
            <p className="text-gray-400 text-sm">No active goals yet</p>
            <Button size="sm" className="mt-3" onClick={() => setShowAddGoal(true)}>
              <Plus size={14} />
              Set a Goal
            </Button>
          </Card>
        )}

        <div className="space-y-3">
          {activeGoals.map(goal => {
            const pct = Math.min(100, Math.round((goal.currentValue / goal.targetValue) * 100))
            const info = goalTypeInfo(goal.type)
            const isExpanded = expandedGoalId === goal.id
            const pendingMilestones = goal.milestones.filter(m => !m.completedAt)
            const doneMilestones = goal.milestones.filter(m => m.completedAt)

            return (
              <Card key={goal.id} padding="none" className="overflow-hidden">
                <div
                  className="p-4 cursor-pointer"
                  onClick={() => setExpandedGoalId(isExpanded ? null : goal.id)}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{info?.emoji}</span>
                      <div>
                        <p className="text-white font-semibold text-sm">{goal.title}</p>
                        {goal.description && (
                          <p className="text-gray-500 text-xs">{goal.description}</p>
                        )}
                      </div>
                    </div>
                    <Badge color="gray">{pct}%</Badge>
                  </div>

                  <div className="h-2 bg-dark-500 rounded-full overflow-hidden mb-2">
                    <div
                      className="h-full bg-gradient-to-r from-accent to-purple-500 rounded-full transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-500">
                      Current: <span className="text-white font-medium">{goal.currentValue} {goal.unit}</span>
                    </span>
                    <span className="text-xs text-gray-500">
                      Target: <span className="text-white font-medium">{goal.targetValue} {goal.unit}</span>
                    </span>
                  </div>

                  {goal.deadline && (
                    <p className="text-xs text-gray-500 mt-1">
                      Deadline: {formatShortDate(goal.deadline)}
                    </p>
                  )}
                </div>

                {isExpanded && (
                  <div className="border-t border-dark-600 p-4 space-y-3">
                    {/* Update value */}
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        defaultValue={goal.currentValue}
                        onChange={e =>
                          updateGoal(goal.id, { currentValue: parseFloat(e.target.value) || 0 })
                        }
                        className="flex-1 bg-dark-600 border border-dark-500 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-accent"
                        placeholder={`Current ${goal.unit}`}
                      />
                      <span className="text-gray-400 text-sm">{goal.unit}</span>
                    </div>

                    {/* Milestones */}
                    {goal.milestones.length > 0 && (
                      <div>
                        <p className="text-xs text-gray-400 uppercase tracking-wider font-medium mb-2">Milestones</p>
                        <div className="space-y-1.5">
                          {pendingMilestones.map(m => (
                            <div key={m.id} className="flex items-center gap-2">
                              <button
                                onClick={() => completeMilestone(goal.id, m.id)}
                                className="text-gray-500 hover:text-green-400 transition-colors"
                              >
                                <CheckCircle2 size={16} />
                              </button>
                              <span className="text-sm text-gray-300">{m.description}</span>
                            </div>
                          ))}
                          {doneMilestones.map(m => (
                            <div key={m.id} className="flex items-center gap-2 opacity-50">
                              <CheckCircle2 size={16} className="text-green-400" />
                              <span className="text-sm text-gray-500 line-through">{m.description}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="flex gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setShowMilestoneModal(goal.id)}
                        className="flex-1"
                      >
                        + Milestone
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() =>
                          updateGoal(goal.id, { completedAt: new Date().toISOString() })
                        }
                        className="flex-1"
                      >
                        Mark Complete ✓
                      </Button>
                      <button
                        onClick={() => deleteGoal(goal.id)}
                        className="p-2 text-gray-600 hover:text-red-400 transition-colors rounded-xl hover:bg-red-400/10"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                )}
              </Card>
            )
          })}
        </div>
      </div>

      {/* Completed Goals */}
      {completedGoals.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">
            Completed ({completedGoals.length})
          </h2>
          <div className="space-y-2">
            {completedGoals.map(goal => {
              const info = goalTypeInfo(goal.type)
              return (
                <Card key={goal.id} padding="sm" className="opacity-60">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{info?.emoji}</span>
                      <span className="text-white text-sm font-medium line-through">{goal.title}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge color="green">Done ✓</Badge>
                      <button
                        onClick={() => deleteGoal(goal.id)}
                        className="text-gray-600 hover:text-red-400 transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </Card>
              )
            })}
          </div>
        </div>
      )}

      {/* Session History */}
      {workoutLogs.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-white mb-3">Session History</h2>
          <div className="space-y-2">
            {workoutLogs.slice(0, 10).map(log => (
              <Card key={log.id} padding="sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white text-sm font-medium">{log.dayName}</p>
                    <p className="text-xs text-gray-500">
                      {log.exercises.reduce((a, e) => a + e.sets.filter(s => s.completed).length, 0)} sets
                      {log.durationMinutes > 0 && ` · ${log.durationMinutes} min`}
                      {log.rating && ` · ${'⭐'.repeat(log.rating)}`}
                    </p>
                  </div>
                  <span className="text-xs text-gray-500">{formatShortDate(log.date)}</span>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Add Goal Modal */}
      <Modal isOpen={showAddGoal} onClose={() => setShowAddGoal(false)} title="New Goal" size="full">
        <div className="p-4 space-y-4">
          <div>
            <p className="text-sm font-medium text-gray-300 mb-2">Goal Type</p>
            <div className="grid grid-cols-2 gap-2">
              {GOAL_TYPES.map(g => (
                <button
                  key={g.value}
                  onClick={() => { setGoalType(g.value); setGoalUnit(g.unit) }}
                  className={`flex items-center gap-2 p-2.5 rounded-xl text-sm font-medium transition-colors ${
                    goalType === g.value
                      ? 'bg-accent/20 border border-accent text-white'
                      : 'bg-dark-600 border border-transparent text-gray-400'
                  }`}
                >
                  <span>{g.emoji}</span>
                  {g.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-300 block mb-1.5">Title</label>
            <input
              type="text"
              value={goalTitle}
              onChange={e => setGoalTitle(e.target.value)}
              placeholder={goalTypeInfo(goalType)?.label}
              className="w-full bg-dark-600 border border-dark-500 rounded-xl px-3 py-2.5 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-accent"
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-sm font-medium text-gray-300 block mb-1.5">Current</label>
              <input
                type="number"
                value={goalCurrent}
                onChange={e => setGoalCurrent(e.target.value)}
                placeholder="0"
                className="w-full bg-dark-600 border border-dark-500 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-300 block mb-1.5">Target</label>
              <input
                type="number"
                value={goalTarget}
                onChange={e => setGoalTarget(e.target.value)}
                placeholder="100"
                className="w-full bg-dark-600 border border-dark-500 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-300 block mb-1.5">Unit</label>
              <input
                type="text"
                value={goalUnit}
                onChange={e => setGoalUnit(e.target.value)}
                placeholder="kg"
                className="w-full bg-dark-600 border border-dark-500 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-accent"
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-300 block mb-1.5">Deadline (optional)</label>
            <input
              type="date"
              value={goalDeadline}
              onChange={e => setGoalDeadline(e.target.value)}
              className="w-full bg-dark-600 border border-dark-500 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-accent"
            />
          </div>

          <Button fullWidth onClick={handleAddGoal} disabled={!goalTarget}>
            <Plus size={16} />
            Add Goal
          </Button>
        </div>
      </Modal>

      {/* Milestone Modal */}
      <Modal
        isOpen={!!showMilestoneModal}
        onClose={() => setShowMilestoneModal(null)}
        title="Add Milestone"
      >
        <div className="p-4 space-y-3">
          <input
            type="text"
            value={milestoneText}
            onChange={e => setMilestoneText(e.target.value)}
            placeholder="e.g. Hit 100kg deadlift"
            className="w-full bg-dark-600 border border-dark-500 rounded-xl px-3 py-2.5 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-accent"
            autoFocus
          />
          <Button
            fullWidth
            onClick={() => showMilestoneModal && handleAddMilestone(showMilestoneModal)}
            disabled={!milestoneText.trim()}
          >
            Add Milestone
          </Button>
        </div>
      </Modal>
    </div>
  )
}
