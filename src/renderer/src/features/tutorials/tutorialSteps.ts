export interface TutorialStep {
  /** The character the user must type to advance. Lowercase unless Shift is being taught. */
  key: string
  /** Short instruction shown above the keyboard. */
  instruction: string
  /** Optional longer explanation. */
  detail?: string
  /** If true, the key must be typed with Shift held. */
  requiresShift?: boolean
}

export interface Tutorial {
  id: string
  title: string
  description: string
  steps: TutorialStep[]
}

export const HOME_ROW_TUTORIAL: Tutorial = {
  id: 'home-row',
  title: 'Home Row',
  description: 'Learn the eight home-row keys and their finger assignments.',
  steps: [
    { key: 'a', instruction: 'Press A with your left pinky.', detail: 'This is your left pinky home position. Keep it here between other keys.' },
    { key: 's', instruction: 'Press S with your left ring finger.' },
    { key: 'd', instruction: 'Press D with your left middle finger.' },
    { key: 'f', instruction: 'Press F with your left index finger.', detail: 'The small bump on the F key helps you find home position by touch.' },
    { key: 'j', instruction: 'Press J with your right index finger.', detail: 'The J key has the same bump as F — your right-hand anchor.' },
    { key: 'k', instruction: 'Press K with your right middle finger.' },
    { key: 'l', instruction: 'Press L with your right ring finger.' },
    { key: ';', instruction: 'Press ; with your right pinky.' },
    { key: ' ', instruction: 'Press Space with either thumb.', detail: 'Use the thumb of the hand that is not pressing the previous key.' }
  ]
}

export const TOP_ROW_TUTORIAL: Tutorial = {
  id: 'top-row',
  title: 'Top Row',
  description: 'Reach up from home row to the top row keys.',
  steps: 'qwertyuiop'.split('').map(k => ({
    key: k,
    instruction: `Press ${k.toUpperCase()}.`,
    detail: 'Return to home row after pressing.'
  }))
}

export const BOTTOM_ROW_TUTORIAL: Tutorial = {
  id: 'bottom-row',
  title: 'Bottom Row',
  description: 'Reach down from home row to the bottom row keys.',
  steps: 'zxcvbnm,./'.split('').map(k => ({
    key: k,
    instruction: `Press ${k === ' ' ? 'Space' : k.toUpperCase()}.`,
    detail: 'Return to home row after pressing.'
  }))
}