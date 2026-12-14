export interface TypingState {
  target: string
  typed: string[]              // characters currently visible at each position
  cursor: number               // current index in target
  correctKeystrokes: number
  incorrectKeystrokes: number
  correctedMistakes: number    // mistakes that were later fixed via Backspace + retype
  uncorrectedMistakes: number  // wrong characters still present at the end
  totalEvaluated: number
  startedAt: number | null     // ms timestamp, set on first evaluated key
  finishedAt: number | null
}

export interface TypingResult {
  accuracy: number         // 0–100
  grossWpm: number
  netWpm: number
  totalChars: number
  correctChars: number
  incorrectChars: number
  correctedErrors: number
  uncorrectedErrors: number
  elapsedMs: number
}

export function createTypingState(target: string): TypingState {
  return {
    target,
    typed: [],
    cursor: 0,
    correctKeystrokes: 0,
    incorrectKeystrokes: 0,
    correctedMistakes: 0,
    uncorrectedMistakes: 0,
    totalEvaluated: 0,
    startedAt: null,
    finishedAt: null
  }
}

const EVALUATED_KEYS = (key: string): boolean => key.length === 1

export function handleKey(
  state: TypingState,
  key: string,
  now: number = Date.now()
): TypingState {
  // Ignore non-printable keys (Shift, Ctrl, arrows, etc.)
  if (key === 'Backspace') {
    if (state.cursor === 0) return state
    const newCursor = state.cursor - 1
    const prevChar = state.typed[newCursor]
    const targetChar = state.target[newCursor]
    const typed = state.typed.slice()
    typed[newCursor] = ''

    // If the removed char was a mistake, it's now a corrected mistake
    const wasMistake = prevChar !== targetChar
    return {
      ...state,
      cursor: newCursor,
      typed,
      correctedMistakes: wasMistake ? state.correctedMistakes + 1 : state.correctedMistakes
    }
  }

  if (!EVALUATED_KEYS(key)) return state

  // Cursor past end of target: ignore
  if (state.cursor >= state.target.length) return state

  const targetChar = state.target[state.cursor]
  const isCorrect = key === targetChar

  const typed = state.typed.slice()
  typed[state.cursor] = key

  return {
    ...state,
    typed,
    cursor: state.cursor + 1,
    correctKeystrokes: state.correctKeystrokes + (isCorrect ? 1 : 0),
    incorrectKeystrokes: state.incorrectKeystrokes + (isCorrect ? 0 : 1),
    totalEvaluated: state.totalEvaluated + 1,
    startedAt: state.startedAt ?? now
  }
}

export function finishTyping(state: TypingState, now: number = Date.now()): TypingState {
  // Count uncorrected mistakes still present in the visible text
  let uncorrected = 0
  for (let i = 0; i < state.typed.length; i++) {
    const t = state.typed[i]
    if (t !== '' && t !== state.target[i]) uncorrected++
  }
  return {
    ...state,
    uncorrectedMistakes: uncorrected,
    finishedAt: now
  }
}

export function computeResult(state: TypingState): TypingResult {
  const elapsedMs = (state.finishedAt ?? Date.now()) - (state.startedAt ?? Date.now())
  const minutes = elapsedMs / 60000

  const accuracy =
    state.totalEvaluated === 0
      ? 0
      : (state.correctKeystrokes / state.totalEvaluated) * 100

  const grossWpm = minutes > 0 ? state.totalEvaluated / 5 / minutes : 0
  const netWpm = minutes > 0 ? state.correctKeystrokes / 5 / minutes : 0

  return {
    accuracy,
    grossWpm,
    netWpm,
    totalChars: state.totalEvaluated,
    correctChars: state.correctKeystrokes,
    incorrectChars: state.incorrectKeystrokes,
    correctedErrors: state.correctedMistakes,
    uncorrectedErrors: state.uncorrectedMistakes,
    elapsedMs
  }
}

export function isComplete(state: TypingState): boolean {
  return state.cursor >= state.target.length
}