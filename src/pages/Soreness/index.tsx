import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Save, AlertCircle } from 'lucide-react'
import { useAppStore } from '../../store/appStore'
import { MuscleMap } from '../../components/MuscleMap/MuscleMap'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import { MUSCLE_LABELS } from '../../data/muscles'
import type { MuscleGroup, SorenessEntry, SorenessSeverity } from '../../types'
import { today } from '../../utils/date'

const SEVERITY_CONFIG: Record<SorenessSeverity, { label: string; color: string; badge: 'gray' | 'orange' | 'red' }> = {
  1: { label: 'Mild', color: '#fbbf24', badge: 'gray' },
  2: { label: 'Moderate', color: '#f97316', badge: 'orange' },
  3: { label: 'Severe', color: '#ef4444', badge: 'red' },
}

const ALL_MUSCLES: MuscleGroup[] = [
  'chest', 'shoulders', 'biceps', 'triceps', 'forearms', 'abs', 'obliques',
  'quads', 'calves', 'hip_flexors', 'traps', 'back', 'lats', 'lower_back',
  'glutes', 'hamstrings',
]

export function SorenessPage() {
  const navigate = useNavigate()
  const { addSorenessLog, getTodaysSoreness, sorenessLogs } = useAppStore()
  const existingLog = getTodaysSoreness()

  const [entries, setEntries] = useState<SorenessEntry[]>(
    existingLog?.entries ?? []
  )
  const [notes, setNotes] = useState(existingLog?.notes ?? '')
  const [saved, setSaved] = useState(false)

  const sorenesMuscleMap: Partial<Record<MuscleGroup, number>> = {}
  entries.forEach(e => { sorenesMuscleMap[e.muscle] = e.severity })

  const handleMuscleClick = (muscle: MuscleGroup) => {
    const existing = entries.find(e => e.muscle === muscle)
    if (!existing) {
      setEntries([...entries, { muscle, severity: 1 }])
    } else if (existing.severity < 3) {
      setEntries(entries.map(e =>
        e.muscle === muscle ? { ...e, severity: (e.severity + 1) as SorenessSeverity } : e
      ))
    } else {
      setEntries(entries.filter(e => e.muscle !== muscle))
    }
  }

  const handleSave = () => {
    addSorenessLog({ date: today(), entries, notes })
    setSaved(true)
    setTimeout(() => navigate('/'), 1200)
  }

  const recentLogs = sorenessLogs.slice(0, 7)

  return (
    <div className="pb-24 pt-4 px-4 max-w-lg mx-auto space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-white">Soreness Tracker</h1>
        <p className="text-gray-400 text-sm mt-1">Tap muscles to mark soreness. Tap again to increase severity.</p>
      </div>

      <Card>
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm font-semibold text-white">Today's Body Map</p>
          <div className="flex gap-2 text-xs text-gray-500">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-yellow-400 inline-block" />Mild
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-orange-400 inline-block" />Moderate
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-red-400 inline-block" />Severe
            </span>
          </div>
        </div>
        <div className="flex justify-center">
          <MuscleMap
            sorenessMuscles={sorenesMuscleMap}
            selectableMuscles={ALL_MUSCLES}
            selectedMuscles={[]}
            onMuscleClick={handleMuscleClick}
            size="lg"
          />
        </div>
        <p className="text-center text-xs text-gray-500 mt-2">Tap a muscle to mark it sore. Tap again to cycle severity (1→2→3→remove)</p>
      </Card>

      {/* Soreness list */}
      {entries.length > 0 && (
        <Card>
          <p className="text-sm font-semibold text-white mb-3">Marked Sore</p>
          <div className="space-y-2">
            {entries.map(entry => (
              <div key={entry.muscle} className="flex items-center justify-between">
                <span className="text-sm text-gray-200">{MUSCLE_LABELS[entry.muscle]}</span>
                <div className="flex items-center gap-2">
                  <Badge color={SEVERITY_CONFIG[entry.severity].badge}>
                    {SEVERITY_CONFIG[entry.severity].label}
                  </Badge>
                  <button
                    onClick={() => setEntries(entries.filter(e => e.muscle !== entry.muscle))}
                    className="text-gray-600 hover:text-red-400 text-xs transition-colors"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Also add manually */}
      <Card>
        <p className="text-sm font-semibold text-white mb-3">Or add manually</p>
        <div className="flex flex-wrap gap-2">
          {ALL_MUSCLES.filter(m => !entries.some(e => e.muscle === m)).map(m => (
            <button
              key={m}
              onClick={() => handleMuscleClick(m)}
              className="px-3 py-1.5 bg-dark-600 rounded-lg text-xs text-gray-300 hover:bg-dark-500 hover:text-white transition-colors"
            >
              {MUSCLE_LABELS[m]}
            </button>
          ))}
        </div>
      </Card>

      {/* Notes */}
      <div>
        <label className="text-sm font-medium text-gray-300 block mb-1.5">Notes (optional)</label>
        <textarea
          value={notes}
          onChange={e => setNotes(e.target.value)}
          placeholder="e.g. Slept poorly, had a tough volleyball game yesterday..."
          rows={3}
          className="w-full bg-dark-700 border border-dark-500 rounded-xl px-3 py-2.5 text-white placeholder-gray-600 text-sm focus:outline-none focus:border-accent resize-none"
        />
      </div>

      <Button fullWidth onClick={handleSave} disabled={saved}>
        {saved ? (
          <>Saved! ✓</>
        ) : (
          <>
            <Save size={16} />
            Save Soreness Log
          </>
        )}
      </Button>

      {/* Past soreness */}
      {recentLogs.length > 0 && (
        <div>
          <p className="text-sm font-semibold text-white mb-3">Recent Soreness History</p>
          <div className="space-y-2">
            {recentLogs.slice(0, 5).map(log => (
              <Card key={log.id} padding="sm">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-300">{log.date}</span>
                  <div className="flex gap-1 flex-wrap justify-end">
                    {log.entries.slice(0, 3).map(e => (
                      <Badge key={e.muscle} color={SEVERITY_CONFIG[e.severity].badge}>
                        {MUSCLE_LABELS[e.muscle]}
                      </Badge>
                    ))}
                    {log.entries.length > 3 && (
                      <Badge color="gray">+{log.entries.length - 3}</Badge>
                    )}
                  </div>
                </div>
                {log.notes && (
                  <p className="text-xs text-gray-500 mt-1">{log.notes}</p>
                )}
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
