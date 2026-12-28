import type { Line } from './monologue'

const stranger = (text: string): Line => ({ speaker: 'Stranger', text })
const daniel = (text: string): Line => ({ speaker: 'Daniel', text })

export const GREETING = [
  stranger('Psst! Daniel!'),
  daniel('Do I know you? Why are you in a bush?'),
  stranger('Remote work. Here, I made you something.'),
]

export const EXPLANATION = [
  daniel('A scanner? What does it scan?'),
  stranger('Whoever opens the pull request.'),
  stranger('Not everybody out here is who they say they are.'),
  daniel('And you?'),
  stranger('I was never here.'),
]

export const WARNING = [
  stranger('Psst! Watch out in there.'),
  stranger('This one is not a regular clanker.'),
]
