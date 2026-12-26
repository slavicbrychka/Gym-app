import {
  Basketball, BoxingGlove, PersonSimpleBike, PersonSimpleRun, PersonSimpleSwim, SoccerBall, TennisBall, Volleyball,
  type Icon,
} from '@phosphor-icons/react'

export interface Sport { id: string; name: string; icon: Icon }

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

export const EFFORTS = ['light', 'medium', 'hard'] as const
export type Effort = (typeof EFFORTS)[number]
