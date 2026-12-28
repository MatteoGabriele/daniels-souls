import type { Line } from './monologue'

export const JAMES = 'The Performance Giant'

const james = (text: string): Line => ({ speaker: JAMES, text })
const daniel = (text: string): Line => ({ speaker: 'Daniel', text })

export const GREETING = [
  james('What are you doing down here, little one?'),
  james('There is only garbage.'),
]

export const SMALL_TALK = [
  [james('This one had nine dependencies. Now it has none.')],
  [james('Smaller. It can always be smaller.')],
]

export const NOTHING_LEFT = [james('Still here, little one? Mind the boxes.')]

export const CAT_TALK = [
  james('Oh. I see you have a cat with you.'),
  daniel('This is Patak.'),
  james('Cats love boxes. There are many more upstairs.'),
  james('I send every package up there when it is fixed.'),
  james('Go and see. Use this lift behind me.'),
  james('I like making packages smaller, and faster. Or making them disappear.'),
]

export const ONE_MOMENT = [james('One moment, little one. This one is almost done.')]

export const IS_EVEN = [
  james('Do you see this one? is-even.'),
  james('This one just downloads is-odd.'),
  james('This is a silly dependency.'),
]
