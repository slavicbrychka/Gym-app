/** Body spots, what works them, and possible reasons for soreness that recent training doesn't explain. */

export type Spot =
  | 'neck' | 'shoulders' | 'chest' | 'upper_back' | 'lower_back' | 'abs' | 'biceps' | 'triceps' | 'forearms'
  | 'glutes' | 'quads' | 'hamstrings' | 'knees' | 'calves' | 'shins'

export const SPOT_NAMES: Record<Spot, string> = {
  neck: 'Neck', shoulders: 'Shoulders', chest: 'Chest', upper_back: 'Upper back', lower_back: 'Lower back',
  abs: 'Abs', biceps: 'Biceps', triceps: 'Triceps', forearms: 'Forearms', glutes: 'Glutes', quads: 'Quads',
  hamstrings: 'Hamstrings', knees: 'Knees', calves: 'Calves', shins: 'Shins',
}
export const SPOTS = Object.keys(SPOT_NAMES) as Spot[]

const list = (s: string) => s.split(' ') as Spot[]

/** Spots each lift is meant to work, main and helping muscles alike. */
export const LIFT_SPOTS: Record<string, Spot[]> = {
  bench_press: list('chest shoulders triceps'),
  incline_db_press: list('chest shoulders triceps'),
  machine_press: list('chest shoulders triceps'),
  cable_fly: list('chest shoulders'),
  push_up: list('chest shoulders triceps abs'),
  pull_up: list('upper_back biceps forearms'),
  barbell_row: list('upper_back biceps forearms lower_back'),
  lat_pulldown: list('upper_back biceps forearms'),
  cable_row: list('upper_back biceps forearms'),
  deadlift: list('lower_back upper_back glutes hamstrings quads forearms'),
  ohp: list('shoulders triceps'),
  db_shoulder_press: list('shoulders triceps'),
  lateral_raise: list('shoulders'),
  face_pull: list('shoulders upper_back'),
  barbell_curl: list('biceps forearms'),
  hammer_curl: list('biceps forearms'),
  tricep_pushdown: list('triceps'),
  tricep_dip: list('triceps chest shoulders'),
  squat: list('quads glutes hamstrings lower_back'),
  rdl: list('hamstrings glutes lower_back forearms'),
  leg_press: list('quads glutes hamstrings'),
  lunge: list('quads glutes hamstrings'),
  leg_extension: list('quads'),
  leg_curl: list('hamstrings'),
  hip_thrust: list('glutes hamstrings'),
  calf_raise: list('calves'),
  hanging_leg_raise: list('abs forearms'),
  cable_crunch: list('abs'),
}

/** Best guess for exercises the user typed. Null means it can't be told from the name. */
const NAME_CLUES: [RegExp, Spot[]][] = [
  [/calf|calves/i, list('calves')],
  [/shrug|neck/i, list('neck shoulders upper_back')],
  [/crunch|plank|sit.?up|\babs?\b|core|twist|hollow|rollout/i, list('abs')],
  [/deadlift|good.?morning|swing|clean|snatch/i, list('lower_back glutes hamstrings upper_back forearms quads')],
  [/squat|lunge|\bleg|step.?up|quad/i, list('quads glutes hamstrings lower_back')],
  [/glute|hip|bridge|kickback/i, list('glutes hamstrings')],
  [/hamstring|nordic/i, list('hamstrings')],
  [/back ext|hyperext/i, list('lower_back glutes')],
  [/tricep|skull|extension|dip/i, list('triceps')],
  [/curl|bicep/i, list('biceps forearms')],
  [/wrist|grip|carry|farmer/i, list('forearms shoulders')],
  [/row|pull|\blat/i, list('upper_back biceps forearms')],
  [/shoulder|delt|raise|overhead|arnold/i, list('shoulders triceps')],
  [/bench|chest|push|fly|pec|press/i, list('chest shoulders triceps')],
]
export const spotsFor = (id: string, name: string): Spot[] | null =>
  LIFT_SPOTS[id] ?? NAME_CLUES.find(([words]) => words.test(name))?.[1] ?? null

export const SPORT_SPOTS: Record<string, Spot[]> = {
  volleyball: list('shoulders quads calves glutes knees forearms'),
  soccer: list('quads hamstrings calves glutes shins knees'),
  boxing: list('shoulders triceps forearms abs upper_back calves'),
  basketball: list('quads calves glutes hamstrings knees'),
  running: list('calves quads hamstrings glutes shins knees'),
  cycling: list('quads glutes calves hamstrings knees'),
  swimming: list('shoulders upper_back chest triceps abs'),
  tennis: list('shoulders forearms calves quads abs'),
  football: list('quads hamstrings glutes calves shoulders chest neck knees'),
  baseball: list('shoulders forearms triceps quads hamstrings'),
  hockey: list('quads glutes hamstrings lower_back forearms abs'),
  golf: list('lower_back abs shoulders forearms'),
  pickleball: list('shoulders forearms calves quads knees'),
  'ping-pong': list('shoulders forearms calves'),
  'martial-arts': list('shoulders triceps abs glutes quads hamstrings calves shins neck'),
  climbing: list('forearms upper_back biceps shoulders abs calves'),
  hiking: list('quads glutes calves hamstrings shins knees'),
  stairs: list('quads glutes calves hamstrings knees'),
  hiit: SPOTS,
  yoga: list('shoulders hamstrings glutes abs lower_back upper_back quads triceps'),
  dance: list('calves quads glutes hamstrings abs knees shins'),
  rowing: list('upper_back quads glutes hamstrings lower_back biceps forearms abs'),
  surfing: list('shoulders upper_back triceps chest abs lower_back quads neck'),
  skiing: list('quads glutes hamstrings calves abs knees shins'),
  snowboarding: list('quads glutes hamstrings calves abs knees'),
  bowling: list('forearms shoulders glutes quads'),
}

interface Clue {
  /** Lifts where a change in form can move work onto this spot. */
  lifts: string[]
  form: string
  outside: string
}

/** Kept to everyday possibilities. Nothing here names an injury or a condition. */
export const CLUES: Record<Spot, Clue> = {
  neck: { lifts: ['ohp', 'db_shoulder_press', 'lateral_raise', 'deadlift', 'face_pull', 'barbell_row', 'lat_pulldown', 'bench_press', 'squat'], form: 'shoulders creeping up', outside: 'desk time or how you slept' },
  shoulders: { lifts: ['lat_pulldown', 'pull_up', 'barbell_row', 'squat', 'barbell_curl'], form: 'shoulders rolling forward', outside: 'carrying or reaching overhead' },
  chest: { lifts: ['ohp', 'db_shoulder_press'], form: 'leaning back', outside: 'pushing or lifting something heavy' },
  upper_back: { lifts: ['squat', 'rdl', 'lateral_raise', 'barbell_curl'], form: 'upper back rounding', outside: 'desk time or a heavy bag' },
  lower_back: { lifts: ['ohp', 'bench_press', 'leg_press', 'hip_thrust', 'barbell_curl', 'lunge', 'hanging_leg_raise'], form: 'lower back arching or rounding', outside: 'lifting, bending or long sitting' },
  abs: { lifts: ['squat', 'deadlift', 'ohp', 'pull_up'], form: 'extra bracing', outside: 'a lot of coughing or laughing' },
  biceps: { lifts: ['deadlift', 'face_pull', 'rdl'], form: 'pulling with bent arms', outside: 'carrying bags or a child' },
  triceps: { lifts: ['cable_fly', 'lat_pulldown', 'face_pull'], form: 'arms taking over', outside: 'pushing or lifting something heavy' },
  forearms: { lifts: ['lateral_raise', 'bench_press', 'ohp', 'lunge'], form: 'gripping very hard', outside: 'typing, tools or carrying bags' },
  glutes: { lifts: ['calf_raise', 'leg_extension'], form: 'hips doing extra work', outside: 'hills, stairs or long sitting' },
  quads: { lifts: ['rdl', 'hip_thrust', 'calf_raise'], form: 'knees bending more than usual', outside: 'stairs, hills or squatting down' },
  hamstrings: { lifts: ['calf_raise', 'barbell_row'], form: 'legs holding you in position', outside: 'fast walking, hills or stretching' },
  knees: { lifts: ['squat', 'lunge', 'leg_press', 'leg_extension'], form: 'depth or knee position', outside: 'stairs, kneeling or new shoes' },
  calves: { lifts: ['squat', 'lunge', 'leg_press'], form: 'weight shifting to your toes', outside: 'long walks, hills or new shoes' },
  shins: { lifts: ['calf_raise', 'squat', 'lunge'], form: 'ankles doing extra work', outside: 'long walks, hard ground or new shoes' },
}
