import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { User, Target, Activity, Dumbbell, ChevronRight, Trash2 } from 'lucide-react'
import { useAppStore } from '../../store/appStore'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import type { DifficultyLevel, GoalType } from '../../types'

const GOAL_OPTIONS: { value: GoalType; label: string }[] = [
  { value: 'strength', label: 'Build Strength' },
  { value: 'hypertrophy', label: 'Build Muscle' },
  { value: 'endurance', label: 'Improve Endurance' },
  { value: 'weight_loss', label: 'Lose Weight' },
  { value: 'vertical_jump', label: 'Increase Vertical' },
  { value: 'speed', label: 'Improve Speed' },
  { value: 'flexibility', label: 'Improve Flexibility' },
]

export function ProfilePage() {
  const navigate = useNavigate()
  const { profile, updateProfile, completeOnboarding, workoutLogs, activityLogs, sorenessLogs } = useAppStore()

  const [name, setName] = useState(profile.name)
  const [age, setAge] = useState(String(profile.age ?? ''))
  const [weight, setWeight] = useState(String(profile.weight ?? ''))
  const [height, setHeight] = useState(String(profile.height ?? ''))
  const [fitnessLevel, setFitnessLevel] = useState<DifficultyLevel>(profile.fitnessLevel)
  const [selectedGoals, setSelectedGoals] = useState<GoalType[]>(profile.primaryGoals)
  const [saved, setSaved] = useState(false)

  const toggleGoal = (g: GoalType) => {
    setSelectedGoals(prev =>
      prev.includes(g) ? prev.filter(x => x !== g) : [...prev, g]
    )
  }

  const handleSave = () => {
    updateProfile({
      name,
      age: age ? parseInt(age) : undefined,
      weight: weight ? parseFloat(weight) : undefined,
      height: height ? parseFloat(height) : undefined,
      fitnessLevel,
      primaryGoals: selectedGoals,
      onboardingCompleted: true,
    })
    completeOnboarding()
    setSaved(true)
    setTimeout(() => {
      setSaved(false)
      if (!profile.onboardingCompleted) navigate('/')
    }, 1000)
  }

  const isOnboarding = !profile.onboardingCompleted

  return (
    <div className="pb-24 pt-4 px-4 max-w-lg mx-auto space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-white">
          {isOnboarding ? 'Set Up Your Profile' : 'Profile'}
        </h1>
        {isOnboarding && (
          <p className="text-gray-400 text-sm mt-1">Tell us about yourself to personalize your experience</p>
        )}
      </div>

      {/* Personal Info */}
      <Card>
        <div className="flex items-center gap-2 mb-4">
          <User size={16} className="text-accent" />
          <h2 className="text-sm font-semibold text-white uppercase tracking-wider">Personal Info</h2>
        </div>

        <div className="space-y-3">
          <div>
            <label className="text-sm font-medium text-gray-300 block mb-1.5">Name</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Your name"
              className="w-full bg-dark-600 border border-dark-500 rounded-xl px-3 py-2.5 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-accent"
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-sm font-medium text-gray-300 block mb-1.5">Age</label>
              <input
                type="number"
                value={age}
                onChange={e => setAge(e.target.value)}
                placeholder="25"
                className="w-full bg-dark-600 border border-dark-500 rounded-xl px-3 py-2.5 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-300 block mb-1.5">Weight (kg)</label>
              <input
                type="number"
                value={weight}
                onChange={e => setWeight(e.target.value)}
                placeholder="75"
                className="w-full bg-dark-600 border border-dark-500 rounded-xl px-3 py-2.5 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-300 block mb-1.5">Height (cm)</label>
              <input
                type="number"
                value={height}
                onChange={e => setHeight(e.target.value)}
                placeholder="178"
                className="w-full bg-dark-600 border border-dark-500 rounded-xl px-3 py-2.5 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-accent"
              />
            </div>
          </div>
        </div>
      </Card>

      {/* Fitness Level */}
      <Card>
        <div className="flex items-center gap-2 mb-4">
          <Dumbbell size={16} className="text-accent" />
          <h2 className="text-sm font-semibold text-white uppercase tracking-wider">Fitness Level</h2>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {(['beginner', 'intermediate', 'advanced'] as DifficultyLevel[]).map(level => (
            <button
              key={level}
              onClick={() => setFitnessLevel(level)}
              className={`py-3 rounded-xl text-sm font-medium capitalize transition-colors ${
                fitnessLevel === level
                  ? 'bg-accent text-white'
                  : 'bg-dark-600 text-gray-400 hover:text-white'
              }`}
            >
              {level}
            </button>
          ))}
        </div>
      </Card>

      {/* Primary Goals */}
      <Card>
        <div className="flex items-center gap-2 mb-4">
          <Target size={16} className="text-accent" />
          <h2 className="text-sm font-semibold text-white uppercase tracking-wider">Primary Goals</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {GOAL_OPTIONS.map(g => (
            <button
              key={g.value}
              onClick={() => toggleGoal(g.value)}
              className={`px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                selectedGoals.includes(g.value)
                  ? 'bg-accent/20 border border-accent text-accent'
                  : 'bg-dark-600 border border-transparent text-gray-400 hover:text-white'
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>
      </Card>

      <Button fullWidth size="lg" onClick={handleSave}>
        {saved ? 'Saved! ✓' : isOnboarding ? 'Get Started →' : 'Save Profile'}
      </Button>

      {!isOnboarding && (
        <>
          {/* Stats */}
          <Card>
            <div className="flex items-center gap-2 mb-4">
              <Activity size={16} className="text-accent" />
              <h2 className="text-sm font-semibold text-white uppercase tracking-wider">Your Stats</h2>
            </div>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div>
                <div className="text-2xl font-bold text-accent">{workoutLogs.length}</div>
                <div className="text-xs text-gray-400">Workouts</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-blue-400">{activityLogs.length}</div>
                <div className="text-xs text-gray-400">Activities</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-orange-400">{sorenessLogs.length}</div>
                <div className="text-xs text-gray-400">Check-ins</div>
              </div>
            </div>
          </Card>

          {/* Quick links */}
          <Card padding="none">
            <button
              onClick={() => navigate('/soreness')}
              className="w-full flex items-center justify-between p-4 hover:bg-dark-600 transition-colors rounded-t-2xl"
            >
              <span className="text-sm text-white">Soreness Tracker</span>
              <ChevronRight size={16} className="text-gray-500" />
            </button>
            <div className="h-px bg-dark-600" />
            <button
              onClick={() => navigate('/activity')}
              className="w-full flex items-center justify-between p-4 hover:bg-dark-600 transition-colors"
            >
              <span className="text-sm text-white">Activity Log</span>
              <ChevronRight size={16} className="text-gray-500" />
            </button>
            <div className="h-px bg-dark-600" />
            <button
              onClick={() => navigate('/progress')}
              className="w-full flex items-center justify-between p-4 hover:bg-dark-600 transition-colors rounded-b-2xl"
            >
              <span className="text-sm text-white">Goals & Progress</span>
              <ChevronRight size={16} className="text-gray-500" />
            </button>
          </Card>
        </>
      )}
    </div>
  )
}
