import type { Line } from './monologue'

const matteo = (text: string): Line => ({ speaker: 'Matteo', text })
const daniel = (text: string): Line => ({ speaker: 'Daniel', text })

export const GREETING = [
  matteo('Psst! Daniel!'),
  daniel('Matteo? Why are you in a bush?'),
  matteo('Remote work. Here, I made you something.'),
]

export const EXPLANATION = [
  daniel('A scanner? What does it scan?'),
  matteo('Whoever opens the pull request.'),
  matteo('Not everybody out here is who they say they are.'),
  daniel('And you?'),
  matteo('I was never here.'),
]

export const WARNING = [
  matteo('Psst! Watch out in there.'),
  matteo('This one is not a regular clanker.'),
]
