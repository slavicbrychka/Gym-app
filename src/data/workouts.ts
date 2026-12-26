export interface Lift {
  id: string
  name: string
  area: string
  /** Starting values, used until there is a logged session to copy from. 0 lb = bodyweight. */
  weight: number
  reps: number
  /** Other names people write for it. */
  aka: string[]
}

const L = (id: string, name: string, area: string, weight: number, reps: number, aka: string): Lift => ({ id, name, area, weight, reps, aka: aka.split('|') })

export const LIFTS: Lift[] = [
  L('bench_press', 'Bench', 'Chest', 135, 8, 'bench press|flat bench|flat bench press|chest bench press'),
  L('incline_db_press', 'Incline DB', 'Chest', 45, 10, 'incline dumbbell press|incline db press|incline press|incline bench|incline bench press|incline dumbbell bench press'),
  L('machine_press', 'Chest press', 'Chest', 100, 10, 'machine chest press|machine press'),
  L('cable_fly', 'Cable fly', 'Chest', 25, 12, 'cable crossover|chest fly|cable flye|pec fly|pec deck'),
  L('push_up', 'Push-up', 'Chest', 0, 15, 'pushup|press up'),
  L('pull_up', 'Pull-up', 'Back', 0, 8, 'pullup|chin up|chinup'),
  L('barbell_row', 'Row', 'Back', 115, 8, 'bent over row|bent row|rows'),
  L('lat_pulldown', 'Pulldown', 'Back', 110, 10, 'lat pull down|pull down'),
  L('cable_row', 'Cable row', 'Back', 110, 10, 'seated row|seated cable row'),
  L('deadlift', 'Deadlift', 'Back', 225, 5, 'conventional deadlift|dl'),
  L('ohp', 'Overhead', 'Shoulders', 85, 8, 'overhead press|shoulder press|military press|strict press'),
  L('db_shoulder_press', 'DB press', 'Shoulders', 40, 10, 'dumbbell shoulder press|db shoulder press|seated dumbbell press'),
  L('lateral_raise', 'Lateral raise', 'Shoulders', 15, 12, 'lat raise|side raise|side lateral raise|db lateral raise|dumbbell lateral raise|side lateral'),
  L('face_pull', 'Face pull', 'Shoulders', 40, 15, 'facepull'),
  L('barbell_curl', 'Curl', 'Arms', 55, 10, 'bicep curl|biceps curl'),
  L('hammer_curl', 'Hammer curl', 'Arms', 25, 10, 'db hammer curl|dumbbell hammer curl'),
  L('tricep_pushdown', 'Pushdown', 'Arms', 45, 12, 'tricep pushdown|triceps pushdown|cable pushdown|rope pushdown|tricep push down|push down'),
  L('tricep_dip', 'Dip', 'Arms', 0, 10, 'dips|tricep dip|triceps dip'),
  L('squat', 'Squat', 'Legs', 185, 6, 'back squat|squats'),
  L('rdl', 'RDL', 'Legs', 155, 8, 'romanian deadlift'),
  L('leg_press', 'Leg press', 'Legs', 270, 10, 'legpress'),
  L('lunge', 'Lunge', 'Legs', 30, 10, 'walking lunge|db lunge|dumbbell lunge'),
  L('leg_extension', 'Leg extension', 'Legs', 90, 12, 'quad extension'),
  L('leg_curl', 'Leg curl', 'Legs', 80, 12, 'hamstring curl|lying leg curl|seated leg curl'),
  L('hip_thrust', 'Hip thrust', 'Legs', 185, 10, 'hip thruster'),
  L('calf_raise', 'Calf raise', 'Legs', 90, 15, 'standing calf raise|seated calf raise|calves'),
  L('hanging_leg_raise', 'Leg raise', 'Core', 0, 12, 'hanging leg raise|leg raises'),
  L('cable_crunch', 'Cable crunch', 'Core', 60, 15, 'cable crunches'),
]
export const AREAS = [...new Set(LIFTS.map(l => l.area))]
/** Exercises the user typed themselves have the id "my:" plus their name, so nothing else needs storing. */
export const OWN = 'my:'
export const liftById = (id: string): Lift | undefined =>
  id.startsWith(OWN) ? { id, name: id.slice(OWN.length), area: 'Mine', weight: 0, reps: 10, aka: [] } : LIFTS.find(l => l.id === id)

/** Weight and reps are only set when the user wrote them down. */
export interface PlannedLift { id: string; sets: number; w?: number; r?: number }
export interface Workout { id: string; name: string; lifts: PlannedLift[] }
export interface Split {
  id: string
  name: string
  /** Training days a week this suits best. */
  suits: number[]
  workouts: Workout[]
}

const W = (id: string, name: string, lifts: string, sets = 3): Workout => ({
  id, name, lifts: lifts.split(' ').map(l => ({ id: l, sets })),
})
const PUSH = W('push', 'Push', 'bench_press ohp incline_db_press lateral_raise')
const PULL = W('pull', 'Pull', 'pull_up barbell_row lat_pulldown barbell_curl')
const LEGS = W('legs', 'Legs', 'squat rdl leg_press calf_raise')
const UPPER = W('upper', 'Upper', 'bench_press barbell_row ohp lat_pulldown barbell_curl')
const LOWER = W('lower', 'Lower', 'squat rdl leg_press leg_curl calf_raise')
const FULL_A = W('full_a', 'Full A', 'squat bench_press barbell_row lateral_raise')
const FULL_B = W('full_b', 'Full B', 'rdl ohp lat_pulldown leg_press')
const CHEST_BACK = W('chest_back', 'Chest Back', 'bench_press barbell_row incline_db_press lat_pulldown cable_fly')
const SHOULDERS_ARMS = W('shoulders_arms', 'Shoulders Arms', 'ohp lateral_raise barbell_curl tricep_pushdown hammer_curl')

/** Workouts are done in order, whatever the weekday, so a missed day leaves nothing to catch up on. */
export const SPLITS: Split[] = [
  {
    id: 'full', name: 'Full body', suits: [1, 2, 3],
    workouts: [
      FULL_A,
      FULL_B,
    ],
  },
  { id: 'ppl', name: 'Push Pull Legs', suits: [3, 6, 7], workouts: [PUSH, PULL, LEGS] },
  { id: 'ul', name: 'Upper Lower', suits: [2, 4], workouts: [UPPER, LOWER] },
  { id: 'pplul', name: 'PPL + Upper Lower', suits: [5], workouts: [PUSH, PULL, LEGS, UPPER, LOWER] },
  {
    id: 'parts', name: 'Body parts', suits: [4, 5, 6],
    workouts: [
      W('chest', 'Chest', 'bench_press incline_db_press machine_press cable_fly'),
      W('back', 'Back', 'deadlift barbell_row lat_pulldown cable_row'),
      W('shoulders', 'Shoulders', 'ohp db_shoulder_press lateral_raise face_pull'),
      W('leg_day', 'Legs', 'squat rdl leg_press calf_raise'),
      W('arms', 'Arms', 'barbell_curl tricep_pushdown hammer_curl tricep_dip'),
    ],
  },
  {
    id: 'full3', name: 'Full body x3', suits: [3],
    workouts: [FULL_A, FULL_B, W('full_c', 'Full C', 'deadlift incline_db_press pull_up lunge barbell_curl')],
  },
  {
    id: 'strength', name: 'Strength', suits: [2, 3],
    workouts: [
      W('strength_a', 'Strength A', 'squat bench_press barbell_row', 5),
      W('strength_b', 'Strength B', 'squat ohp deadlift', 5),
    ],
  },
  { id: 'ulf', name: 'Upper Lower Full', suits: [3], workouts: [UPPER, LOWER, FULL_A] },
  { id: 'arnold', name: 'Arnold', suits: [3, 6, 7], workouts: [CHEST_BACK, SHOULDERS_ARMS, LEGS] },
  {
    id: 'pushpull', name: 'Push Pull', suits: [2, 4],
    workouts: [
      W('push_legs', 'Push + Quads', 'squat bench_press ohp leg_extension tricep_pushdown'),
      W('pull_legs', 'Pull + Hams', 'rdl barbell_row lat_pulldown leg_curl barbell_curl'),
    ],
  },
  {
    id: 'torso', name: 'Torso Limbs', suits: [4],
    workouts: [
      W('torso', 'Torso', 'bench_press barbell_row ohp lat_pulldown lateral_raise'),
      W('limbs', 'Limbs', 'squat rdl barbell_curl tricep_pushdown calf_raise'),
    ],
  },
  {
    id: 'glutes', name: 'Glute focus', suits: [3, 4],
    workouts: [
      W('glutes', 'Glutes', 'hip_thrust rdl lunge leg_curl'),
      UPPER,
      W('glutes_quads', 'Glutes Quads', 'squat hip_thrust leg_press leg_extension'),
    ],
  },
  { id: 'arnoldul', name: 'Arnold + Upper Lower', suits: [5], workouts: [CHEST_BACK, SHOULDERS_ARMS, LEGS, UPPER, LOWER] },
  {
    id: 'pplarnold', name: 'PPL + Arnold', suits: [6, 7],
    workouts: [PUSH, PULL, LEGS, CHEST_BACK, SHOULDERS_ARMS, W('legs_b', 'Legs B', 'leg_press leg_curl hip_thrust leg_extension calf_raise')],
  },
]

/** Likely weekdays for each number of training days. 0 = Sunday. */
export const WEEK_PATTERNS: Record<number, number[]> = {
  1: [1], 2: [1, 4], 3: [1, 3, 5], 4: [1, 2, 4, 5], 5: [1, 2, 3, 4, 5], 6: [1, 2, 3, 4, 5, 6], 7: [0, 1, 2, 3, 4, 5, 6],
}
