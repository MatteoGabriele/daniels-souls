import type { Line } from './monologue'

export const PINEAPPLE = 'Pineapple'

const pineapple = (text: string): Line => ({ speaker: PINEAPPLE, text })
const daniel = (text: string): Line => ({ speaker: 'Daniel', text })

export const ARRIVAL = [daniel('What happened here?')]
export const DEAD_END = [daniel('Dead end. Great.')]
export const DISBELIEF = [daniel('...Did that pineapple just move?')]

export const MEETING = [
  pineapple('Is npm install done yet?'),
  daniel('Still spinning.'),
  pineapple('Almost there.'),
  daniel('Know the way out?'),
  pineapple('Trust me, this is the best route.'),
  daniel('What route?'),
  pineapple('Pull the cord.'),
]

export const APPROVAL = [daniel('LGTM.')]
export const CORD_REMINDER = [pineapple('Pull the cord.')]
export const ROUTE_REMINDER = [pineapple('Best route. Trust me.')]
