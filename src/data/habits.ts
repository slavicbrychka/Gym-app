import {
  Barbell, Bed, BookOpen, Broom, Carrot, Code, Coffee, DeviceMobileSlash, Dog, Drop, Egg, Fire, FlowerLotus,
  Footprints, GraduationCap, Guitar, Heart, Moon, MusicNotes, PaintBrush, PencilLine, PersonArmsSpread, Pill,
  Plant, Star, Sun, Tooth, Wine, type Icon,
} from '@phosphor-icons/react'

export type HabitKind = 'yesno' | 'sleep' | 'calories' | 'gym'

export interface Habit {
  id: string
  name: string
  kind: HabitKind
  color: string
  icon: Icon
  custom: boolean
}

/** What is saved. Common habits take their name and icon from COMMON; custom ones carry their own. */
export interface SavedHabit {
  id: string
  color: string
  on: boolean
  /** The day it was first added. Missing for the starting habits, which count from the first logged day. */
  since?: string
  name?: string
  icon?: string
}

export const COLORS = {
  cobalt: '#1A4FD6', // Gym only
  violet: '#7A3FE0',
  tomato: '#E0321F',
  leaf: '#258A3B',
  tangerine: '#E85D04',
  teal: '#007F86',
  magenta: '#C4187C',
  brown: '#8A4A1C',
  olive: '#667300',
}

/** Handed out in order, so each habit gets its own until they run out. */
export const HABIT_COLORS = Object.values(COLORS).filter(c => c !== COLORS.cobalt)

interface Common { id: string; name: string; icon: Icon; kind?: HabitKind; color?: string }

/** Also the order habits appear in on Today. */
export const COMMON: Common[] = [
  { id: 'sleep', name: 'Sleep', kind: 'sleep', icon: Moon, color: COLORS.violet },
  { id: 'calories', name: 'Calories', kind: 'calories', icon: Fire, color: COLORS.tomato },
  { id: 'walk', name: 'Walk', icon: Footprints, color: COLORS.leaf },
  { id: 'read', name: 'Read', icon: BookOpen, color: COLORS.tangerine },
  { id: 'water', name: 'Water', icon: Drop, color: COLORS.teal },
  { id: 'protein', name: 'Protein', icon: Egg },
  { id: 'veggies', name: 'Veggies', icon: Carrot },
  { id: 'vitamins', name: 'Vitamins', icon: Pill },
  { id: 'stretch', name: 'Stretch', icon: PersonArmsSpread },
  { id: 'meditate', name: 'Meditate', icon: FlowerLotus },
  { id: 'journal', name: 'Journal', icon: PencilLine },
  { id: 'study', name: 'Study', icon: GraduationCap },
  { id: 'sunlight', name: 'Sunlight', icon: Sun },
  { id: 'less-phone', name: 'Less phone', icon: DeviceMobileSlash },
  { id: 'no-alcohol', name: 'No alcohol', icon: Wine },
  { id: 'floss', name: 'Floss', icon: Tooth },
  { id: 'tidy', name: 'Tidy', icon: Broom },
  { id: 'early-bed', name: 'Early bed', icon: Bed },
  { id: 'gym', name: 'Gym', kind: 'gym', icon: Barbell, color: COLORS.cobalt },
]

export const CUSTOM_ICONS: Record<string, Icon> = {
  star: Star, heart: Heart, music: MusicNotes, guitar: Guitar, art: PaintBrush,
  dog: Dog, plant: Plant, code: Code, coffee: Coffee, book: BookOpen,
}

export const DEFAULT_HABITS: SavedHabit[] = ['sleep', 'calories', 'walk', 'read', 'gym'].map(id => ({
  id, on: true, color: COMMON.find(c => c.id === id)!.color!,
}))

export const SLEEP_RANGES = ['<5', '5-6', '6-7', '7-8', '8+']
