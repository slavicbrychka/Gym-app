import { useState } from 'react'
import type { MuscleGroup } from '../../types'
import { MUSCLE_COLORS, MUSCLE_LABELS } from '../../data/muscles'
import clsx from 'clsx'

interface MuscleMapProps {
  highlightedMuscles?: Partial<Record<MuscleGroup, number>>
  sorenessMuscles?: Partial<Record<MuscleGroup, number>>
  selectableMuscles?: MuscleGroup[]
  selectedMuscles?: MuscleGroup[]
  onMuscleClick?: (muscle: MuscleGroup) => void
  readOnly?: boolean
  size?: 'sm' | 'md' | 'lg'
}

function getMuscleOpacity(
  muscle: MuscleGroup,
  highlighted: Partial<Record<MuscleGroup, number>>,
  soreness: Partial<Record<MuscleGroup, number>>,
  selected: MuscleGroup[]
): { fill: string; opacity: number } {
  if (soreness[muscle] !== undefined) {
    const level = soreness[muscle]!
    const colors = ['#fbbf24', '#f97316', '#ef4444']
    return { fill: colors[level - 1] || '#ef4444', opacity: 0.7 + level * 0.1 }
  }
  if (selected.includes(muscle)) {
    return { fill: '#e94560', opacity: 0.85 }
  }
  if (highlighted[muscle] !== undefined) {
    const level = highlighted[muscle]!
    return { fill: MUSCLE_COLORS[muscle], opacity: 0.3 + level * 0.25 }
  }
  return { fill: '#374151', opacity: 0.6 }
}

interface BodyPartProps {
  muscle: MuscleGroup
  d: string
  highlighted: Partial<Record<MuscleGroup, number>>
  soreness: Partial<Record<MuscleGroup, number>>
  selected: MuscleGroup[]
  onMuscleClick?: (m: MuscleGroup) => void
  readOnly?: boolean
}

function BodyPart({ muscle, d, highlighted, soreness, selected, onMuscleClick, readOnly }: BodyPartProps) {
  const { fill, opacity } = getMuscleOpacity(muscle, highlighted, soreness, selected)
  const isInteractive = !readOnly && !!onMuscleClick
  const isSelected = selected.includes(muscle)

  return (
    <path
      d={d}
      fill={fill}
      fillOpacity={opacity}
      stroke={isSelected || soreness[muscle] ? fill : '#4b5563'}
      strokeWidth={isSelected || soreness[muscle] ? 1.5 : 0.8}
      style={{ cursor: isInteractive ? 'pointer' : 'default', transition: 'all 0.2s' }}
      onClick={() => isInteractive && onMuscleClick?.(muscle)}
    >
      <title>{MUSCLE_LABELS[muscle]}</title>
    </path>
  )
}

export function MuscleMap({
  highlightedMuscles = {},
  sorenessMuscles = {},
  selectableMuscles,
  selectedMuscles = [],
  onMuscleClick,
  readOnly = false,
  size = 'md',
}: MuscleMapProps) {
  const [view, setView] = useState<'front' | 'back'>('front')

  const sizeMap = { sm: 'w-32', md: 'w-48', lg: 'w-64' }

  const handleClick = (muscle: MuscleGroup) => {
    if (selectableMuscles && !selectableMuscles.includes(muscle)) return
    onMuscleClick?.(muscle)
  }

  const partProps = {
    highlighted: highlightedMuscles,
    soreness: sorenessMuscles,
    selected: selectedMuscles,
    onMuscleClick: handleClick,
    readOnly,
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex gap-2">
        <button
          onClick={() => setView('front')}
          className={clsx(
            'px-3 py-1 text-xs rounded-full font-medium transition-colors',
            view === 'front' ? 'bg-accent text-white' : 'bg-dark-600 text-gray-400'
          )}
        >
          Front
        </button>
        <button
          onClick={() => setView('back')}
          className={clsx(
            'px-3 py-1 text-xs rounded-full font-medium transition-colors',
            view === 'back' ? 'bg-accent text-white' : 'bg-dark-600 text-gray-400'
          )}
        >
          Back
        </button>
      </div>

      <div className={clsx('relative', sizeMap[size])}>
        {view === 'front' ? (
          <FrontBody {...partProps} />
        ) : (
          <BackBody {...partProps} />
        )}
      </div>
    </div>
  )
}

function FrontBody({ highlighted, soreness, selected, onMuscleClick, readOnly }: Omit<BodyPartProps, 'muscle' | 'd'> & { highlighted: Partial<Record<MuscleGroup, number>>; soreness: Partial<Record<MuscleGroup, number>>; selected: MuscleGroup[] }) {
  const p = { highlighted, soreness, selected, onMuscleClick, readOnly }
  return (
    <svg viewBox="0 0 120 280" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto">
      {/* Head */}
      <ellipse cx="60" cy="18" rx="14" ry="17" fill="#4b5563" fillOpacity="0.7" stroke="#6b7280" strokeWidth="0.8" />

      {/* Neck */}
      <rect x="54" y="33" width="12" height="8" rx="2" fill="#4b5563" fillOpacity="0.6" />

      {/* Traps (front visible portion) */}
      <BodyPart muscle="traps" d="M46,41 Q60,37 74,41 L76,52 Q60,48 44,52 Z" {...p} />

      {/* Left Shoulder */}
      <BodyPart muscle="shoulders" d="M27,47 Q37,42 46,50 L44,66 Q35,62 26,60 Z" {...p} />
      {/* Right Shoulder */}
      <BodyPart muscle="shoulders" d="M93,47 Q83,42 74,50 L76,66 Q85,62 94,60 Z" {...p} />

      {/* Chest */}
      <BodyPart muscle="chest" d="M46,50 Q60,47 74,50 L73,72 Q60,76 47,72 Z" {...p} />

      {/* Left Bicep */}
      <BodyPart muscle="biceps" d="M24,62 Q30,60 35,63 L34,88 Q27,86 22,82 Z" {...p} />
      {/* Right Bicep */}
      <BodyPart muscle="biceps" d="M96,62 Q90,60 85,63 L86,88 Q93,86 98,82 Z" {...p} />

      {/* Left Tricep (side view) */}
      <BodyPart muscle="triceps" d="M20,62 Q24,60 26,65 L24,88 Q19,85 17,80 Z" {...p} />
      {/* Right Tricep */}
      <BodyPart muscle="triceps" d="M100,62 Q96,60 94,65 L96,88 Q101,85 103,80 Z" {...p} />

      {/* Left Forearm */}
      <BodyPart muscle="forearms" d="M21,90 Q28,87 33,90 L31,114 Q24,113 19,108 Z" {...p} />
      {/* Right Forearm */}
      <BodyPart muscle="forearms" d="M99,90 Q92,87 87,90 L89,114 Q96,113 101,108 Z" {...p} />

      {/* Abs */}
      <BodyPart muscle="abs" d="M49,73 Q60,70 71,73 L70,108 Q60,111 50,108 Z" {...p} />

      {/* Left Oblique */}
      <BodyPart muscle="obliques" d="M44,74 L49,74 L50,108 L43,105 Q40,95 40,85 Z" {...p} />
      {/* Right Oblique */}
      <BodyPart muscle="obliques" d="M76,74 L71,74 L70,108 L77,105 Q80,95 80,85 Z" {...p} />

      {/* Hip Flexors */}
      <BodyPart muscle="hip_flexors" d="M49,108 Q60,111 71,108 L72,122 Q60,125 48,122 Z" {...p} />

      {/* Left Quad */}
      <BodyPart muscle="quads" d="M43,123 Q52,120 58,123 L57,178 Q50,180 42,175 Z" {...p} />
      {/* Right Quad */}
      <BodyPart muscle="quads" d="M77,123 Q68,120 62,123 L63,178 Q70,180 78,175 Z" {...p} />

      {/* Left Calf (front) */}
      <BodyPart muscle="calves" d="M43,183 Q50,181 56,183 L54,230 Q48,232 42,228 Z" {...p} />
      {/* Right Calf (front) */}
      <BodyPart muscle="calves" d="M77,183 Q70,181 64,183 L66,230 Q72,232 78,228 Z" {...p} />

      {/* Left Foot */}
      <ellipse cx="48" cy="235" rx="8" ry="4" fill="#374151" fillOpacity="0.7" stroke="#4b5563" strokeWidth="0.8" />
      {/* Right Foot */}
      <ellipse cx="72" cy="235" rx="8" ry="4" fill="#374151" fillOpacity="0.7" stroke="#4b5563" strokeWidth="0.8" />
    </svg>
  )
}

function BackBody({ highlighted, soreness, selected, onMuscleClick, readOnly }: Omit<BodyPartProps, 'muscle' | 'd'> & { highlighted: Partial<Record<MuscleGroup, number>>; soreness: Partial<Record<MuscleGroup, number>>; selected: MuscleGroup[] }) {
  const p = { highlighted, soreness, selected, onMuscleClick, readOnly }
  return (
    <svg viewBox="0 0 120 280" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto">
      {/* Head */}
      <ellipse cx="60" cy="18" rx="14" ry="17" fill="#4b5563" fillOpacity="0.7" stroke="#6b7280" strokeWidth="0.8" />

      {/* Neck */}
      <rect x="54" y="33" width="12" height="8" rx="2" fill="#4b5563" fillOpacity="0.6" />

      {/* Traps */}
      <BodyPart muscle="traps" d="M44,40 Q60,35 76,40 L78,60 Q60,55 42,60 Z" {...p} />

      {/* Left Shoulder (back) */}
      <BodyPart muscle="shoulders" d="M25,47 Q36,42 44,52 L42,66 Q32,64 23,60 Z" {...p} />
      {/* Right Shoulder (back) */}
      <BodyPart muscle="shoulders" d="M95,47 Q84,42 76,52 L78,66 Q88,64 97,60 Z" {...p} />

      {/* Upper Back */}
      <BodyPart muscle="back" d="M42,55 Q60,50 78,55 L78,78 Q60,82 42,78 Z" {...p} />

      {/* Lats */}
      <BodyPart muscle="lats" d="M38,60 Q43,58 44,75 L44,100 Q38,98 34,90 Q32,78 38,60 Z" {...p} />
      <BodyPart muscle="lats" d="M82,60 Q77,58 76,75 L76,100 Q82,98 86,90 Q88,78 82,60 Z" {...p} />

      {/* Left Tricep (back) */}
      <BodyPart muscle="triceps" d="M22,64 Q28,61 32,65 L31,90 Q25,88 20,84 Z" {...p} />
      {/* Right Tricep (back) */}
      <BodyPart muscle="triceps" d="M98,64 Q92,61 88,65 L89,90 Q95,88 100,84 Z" {...p} />

      {/* Left Forearm (back) */}
      <BodyPart muscle="forearms" d="M20,92 Q26,89 30,92 L29,115 Q22,113 18,109 Z" {...p} />
      {/* Right Forearm (back) */}
      <BodyPart muscle="forearms" d="M100,92 Q94,89 90,92 L91,115 Q98,113 102,109 Z" {...p} />

      {/* Lower Back */}
      <BodyPart muscle="lower_back" d="M44,80 Q60,85 76,80 L76,108 Q60,113 44,108 Z" {...p} />

      {/* Glutes */}
      <BodyPart muscle="glutes" d="M42,110 Q60,106 78,110 L78,132 Q60,137 42,132 Z" {...p} />

      {/* Left Hamstring */}
      <BodyPart muscle="hamstrings" d="M42,132 Q52,129 58,132 L57,182 Q50,185 41,178 Z" {...p} />
      {/* Right Hamstring */}
      <BodyPart muscle="hamstrings" d="M78,132 Q68,129 62,132 L63,182 Q70,185 79,178 Z" {...p} />

      {/* Left Calf (back) */}
      <BodyPart muscle="calves" d="M41,183 Q50,181 56,184 L54,230 Q47,232 40,227 Z" {...p} />
      {/* Right Calf (back) */}
      <BodyPart muscle="calves" d="M79,183 Q70,181 64,184 L66,230 Q73,232 80,227 Z" {...p} />

      {/* Left Foot */}
      <ellipse cx="47" cy="235" rx="8" ry="4" fill="#374151" fillOpacity="0.7" stroke="#4b5563" strokeWidth="0.8" />
      {/* Right Foot */}
      <ellipse cx="73" cy="235" rx="8" ry="4" fill="#374151" fillOpacity="0.7" stroke="#4b5563" strokeWidth="0.8" />
    </svg>
  )
}
