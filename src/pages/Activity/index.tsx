import { useState } from 'react'
import { Trash2, Plus } from 'lucide-react'
import { useAppStore } from '../../store/appStore'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import { Modal } from '../../components/ui/Modal'
import { SPORT_MUSCLES } from '../../data/muscles'
import { today, formatShortDate } from '../../utils/date'
import type { SportType, ActivityLog } from '../../types'

const SPORTS: { value: SportType; label: string; emoji: string }[] = [
  { value: 'volleyball', label: 'Volleyball', emoji: '🏐' },
  { value: 'soccer', label: 'Soccer', emoji: '⚽' },
  { value: 'basketball', label: 'Basketball', emoji: '🏀' },
  { value: 'boxing', label: 'Boxing', emoji: '🥊' },
  { value: 'tennis', label: 'Tennis', emoji: '🎾' },
  { value: 'swimming', label: 'Swimming', emoji: '🏊' },
  { value: 'cycling', label: 'Cycling', emoji: '🚴' },
  { value: 'running', label: 'Running', emoji: '🏃' },
  { value: 'martial_arts', label: 'Martial Arts', emoji: '🥋' },
  { value: 'yoga', label: 'Yoga', emoji: '🧘' },
  { value: 'crossfit', label: 'CrossFit', emoji: '🔥' },
  { value: 'hiking', label: 'Hiking', emoji: '🥾' },
  { value: 'other', label: 'Other', emoji: '🎯' },
]

const INTENSITY_COLORS: Record<string, 'green' | 'orange' | 'red'> = {
  low: 'green',
  medium: 'orange',
  high: 'red',
}

export function ActivityPage() {
  const { activityLogs, addActivityLog, deleteActivityLog } = useAppStore()
  const [showModal, setShowModal] = useState(false)

  const [sport, setSport] = useState<SportType>('volleyball')
  const [duration, setDuration] = useState('60')
  const [intensity, setIntensity] = useState<'low' | 'medium' | 'high'>('medium')
  const [notes, setNotes] = useState('')
  const [logDate, setLogDate] = useState(today())

  const handleAdd = () => {
    const musclesEngaged = SPORT_MUSCLES[sport] || []
    addActivityLog({
      date: logDate,
      sport,
      durationMinutes: parseInt(duration) || 60,
      intensity,
      notes,
      musclesEngaged,
    })
    setShowModal(false)
    setNotes('')
    setDuration('60')
  }

  const grouped = activityLogs.reduce<Record<string, ActivityLog[]>>((acc, log) => {
    if (!acc[log.date]) acc[log.date] = []
    acc[log.date].push(log)
    return acc
  }, {})

  const sortedDates = Object.keys(grouped).sort((a, b) => b.localeCompare(a))

  const sportInfo = (s: SportType) => SPORTS.find(x => x.value === s)

  return (
    <div className="pb-24 pt-4 px-4 max-w-lg mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Activity Log</h1>
          <p className="text-gray-400 text-sm mt-0.5">Track sports and outside activities</p>
        </div>
        <Button onClick={() => setShowModal(true)} size="sm">
          <Plus size={14} />
          Add
        </Button>
      </div>

      {activityLogs.length === 0 && (
        <Card className="text-center py-8">
          <div className="text-4xl mb-3">🏃</div>
          <p className="text-white font-semibold">No activities logged yet</p>
          <p className="text-gray-400 text-sm mt-1">Log volleyball, soccer, boxing, or any physical activity</p>
          <Button className="mt-4" onClick={() => setShowModal(true)}>
            <Plus size={16} />
            Log Activity
          </Button>
        </Card>
      )}

      {sortedDates.map(date => (
        <div key={date}>
          <p className="text-xs text-gray-500 uppercase tracking-wider font-medium mb-2">
            {date === today() ? 'Today' : formatShortDate(date)}
          </p>
          <div className="space-y-2">
            {grouped[date].map(log => {
              const info = sportInfo(log.sport)
              return (
                <Card key={log.id} padding="sm">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="text-2xl">{info?.emoji}</span>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-white font-semibold text-sm">{info?.label}</span>
                          <Badge color={INTENSITY_COLORS[log.intensity]}>
                            {log.intensity}
                          </Badge>
                        </div>
                        <p className="text-xs text-gray-500">{log.durationMinutes} min</p>
                      </div>
                    </div>
                    <button
                      onClick={() => deleteActivityLog(log.id)}
                      className="p-1.5 text-gray-600 hover:text-red-400 transition-colors rounded-lg hover:bg-red-400/10"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  {log.notes && (
                    <p className="text-xs text-gray-500 mt-1.5 ml-10">{log.notes}</p>
                  )}
                </Card>
              )
            })}
          </div>
        </div>
      ))}

      {/* Add Activity Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Log Activity">
        <div className="p-4 space-y-4">
          <div>
            <p className="text-sm font-medium text-gray-300 mb-2">Sport / Activity</p>
            <div className="grid grid-cols-3 gap-2">
              {SPORTS.map(s => (
                <button
                  key={s.value}
                  onClick={() => setSport(s.value)}
                  className={`flex flex-col items-center gap-1 p-2 rounded-xl text-xs font-medium transition-colors ${
                    sport === s.value
                      ? 'bg-accent/20 border border-accent text-accent'
                      : 'bg-dark-600 border border-transparent text-gray-400 hover:text-white'
                  }`}
                >
                  <span className="text-xl">{s.emoji}</span>
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium text-gray-300 block mb-1.5">Duration (min)</label>
              <input
                type="number"
                value={duration}
                onChange={e => setDuration(e.target.value)}
                className="w-full bg-dark-600 border border-dark-500 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-300 block mb-1.5">Intensity</label>
              <select
                value={intensity}
                onChange={e => setIntensity(e.target.value as typeof intensity)}
                className="w-full bg-dark-600 border border-dark-500 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-accent appearance-none"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-300 block mb-1.5">Date</label>
            <input
              type="date"
              value={logDate}
              onChange={e => setLogDate(e.target.value)}
              className="w-full bg-dark-600 border border-dark-500 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-accent"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-300 block mb-1.5">Notes</label>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="How did it go?"
              rows={2}
              className="w-full bg-dark-600 border border-dark-500 rounded-xl px-3 py-2.5 text-white placeholder-gray-600 text-sm focus:outline-none focus:border-accent resize-none"
            />
          </div>

          <Button fullWidth onClick={handleAdd}>
            <Plus size={16} />
            Log Activity
          </Button>
        </div>
      </Modal>
    </div>
  )
}
