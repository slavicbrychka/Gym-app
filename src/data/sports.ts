import {
  Baseball, Basketball, Boat, BowlingBall, BoxingGlove, DiscoBall, FlowerLotus, Football, Golf, HandFist, Hockey,
  Lightning, Mountains, PersonSimpleBike, PersonSimpleHike, PersonSimpleRun, PersonSimpleSki, PersonSimpleSnowboard,
  PersonSimpleSwim, PingPong, Racquet, SneakerMove, SoccerBall, Stairs, TennisBall, Volleyball, Waves, type Icon,
} from '@phosphor-icons/react'

export interface Sport { id: string; name: string; icon: Icon }

/** Always on Today. */
export const SPORTS: Sport[] = [
  { id: 'volleyball', name: 'Volleyball', icon: Volleyball },
  { id: 'soccer', name: 'Soccer', icon: SoccerBall },
  { id: 'boxing', name: 'Boxing', icon: BoxingGlove },
  { id: 'basketball', name: 'Hoops', icon: Basketball },
  { id: 'running', name: 'Run', icon: PersonSimpleRun },
  { id: 'cycling', name: 'Bike', icon: PersonSimpleBike },
  { id: 'swimming', name: 'Swim', icon: PersonSimpleSwim },
  { id: 'tennis', name: 'Tennis', icon: TennisBall },
]

/** Can be added to Today with a tap. */
export const MORE_SPORTS: Sport[] = [
  { id: 'football', name: 'Football', icon: Football },
  { id: 'baseball', name: 'Baseball', icon: Baseball },
  { id: 'hockey', name: 'Hockey', icon: Hockey },
  { id: 'golf', name: 'Golf', icon: Golf },
  { id: 'pickleball', name: 'Pickleball', icon: Racquet },
  { id: 'ping-pong', name: 'Ping pong', icon: PingPong },
  { id: 'martial-arts', name: 'Martial arts', icon: HandFist },
  { id: 'climbing', name: 'Climbing', icon: Mountains },
  { id: 'hiking', name: 'Hike', icon: PersonSimpleHike },
  { id: 'stairs', name: 'Stairs', icon: Stairs },
  { id: 'hiit', name: 'HIIT', icon: SneakerMove },
  { id: 'yoga', name: 'Yoga', icon: FlowerLotus },
  { id: 'dance', name: 'Dance', icon: DiscoBall },
  { id: 'rowing', name: 'Rowing', icon: Boat },
  { id: 'surfing', name: 'Surf', icon: Waves },
  { id: 'skiing', name: 'Ski', icon: PersonSimpleSki },
  { id: 'snowboarding', name: 'Snowboard', icon: PersonSimpleSnowboard },
  { id: 'bowling', name: 'Bowling', icon: BowlingBall },
]

/** A typed activity's name lives in its id, so old days keep it even after it is taken off Today. */
const OWN = 'my:'
export const sportById = (id: string): Sport =>
  [...SPORTS, ...MORE_SPORTS].find(x => x.id === id) ?? { id, name: id.replace(OWN, ''), icon: Lightning }

/** The id for a typed name: a known activity if it is one, otherwise the person's own. */
export function sportIdFor(typed: string, own: string[]): string | null {
  const name = typed.trim().replace(/\s+/g, ' ')
  if (!name) return null
  const same = (x: string) => x.toLowerCase() === name.toLowerCase()
  return [...SPORTS, ...MORE_SPORTS].find(x => same(x.name) || same(x.id))?.id
    ?? own.find(id => same(sportById(id).name))
    ?? OWN + name[0].toUpperCase() + name.slice(1)
}

export const EFFORTS = ['light', 'medium', 'hard'] as const
export type Effort = (typeof EFFORTS)[number]
