import { describe, it, expect } from 'vitest'
import {
  createTypingState,
  handleKey,
  finishTyping,
  computeResult,
  isComplete
} from '../src/renderer/src/core/typing-engine'

function typeText(target: string, text: string, startAt = 1000, msPerChar = 200) {
  let state = createTypingState(target)
  let now = startAt
  for (const ch of text) {
    state = handleKey(state, ch, now)
    now += msPerChar
  }
  return { state, endAt: now }
}

describe('typing-engine', () => {
  it('counts correct keystrokes and accuracy on perfect input', () => {
    const { state } = typeText('hello', 'hello')
    const final = finishTyping(state, 1000 + 5 * 200)
    const r = computeResult(final)
    expect(r.accuracy).toBe(100)
    expect(r.totalChars).toBe(5)
    expect(r.correctChars).toBe(5)
    expect(r.incorrectChars).toBe(0)
    expect(r.correctedErrors).toBe(0)
    expect(r.uncorrectedErrors).toBe(0)
  })

  it('counts incorrect keystrokes and accuracy on mistakes', () => {
    const { state } = typeText('hello', 'hxllo')
    const final = finishTyping(state, 1000 + 5 * 200)
    const r = computeResult(final)
    expect(r.correctChars).toBe(4)
    expect(r.incorrectChars).toBe(1)
    expect(r.accuracy).toBeCloseTo(80, 5)
    expect(r.uncorrectedErrors).toBe(1)
  })

  it('counts a backspace-corrected mistake as incorrect + corrected', () => {
    let s = createTypingState('hello')
    s = handleKey(s, 'h', 1000)
    s = handleKey(s, 'x', 1200)   // wrong at position 1
    s = handleKey(s, 'Backspace', 1400)
    s = handleKey(s, 'e', 1600)   // correct retype
    s = handleKey(s, 'l', 1800)
    s = handleKey(s, 'l', 2000)
    s = handleKey(s, 'o', 2200)
    const final = finishTyping(s, 2400)
    const r = computeResult(final)
    // Keystrokes: h(correct), x(incorrect), e(correct), l(correct), l(correct), o(correct)
    expect(r.totalChars).toBe(6)
    expect(r.correctChars).toBe(5)
    expect(r.incorrectChars).toBe(1)
    expect(r.correctedErrors).toBe(1)
    expect(r.uncorrectedErrors).toBe(0)
    expect(r.accuracy).toBeCloseTo(5 / 6 * 100, 5)
  })

  it('ignores Shift and modifier keys', () => {
    let s = createTypingState('Hi')
    s = handleKey(s, 'Shift', 1000)
    s = handleKey(s, 'H', 1100)
    s = handleKey(s, 'Shift', 1200)
    s = handleKey(s, 'i', 1300)
    const r = computeResult(finishTyping(s, 1400))
    expect(r.totalChars).toBe(2)
    expect(r.accuracy).toBe(100)
  })

  it('ignores Backspace at position 0', () => {
    let s = createTypingState('a')
    s = handleKey(s, 'Backspace', 1000)
    const r = computeResult(finishTyping(s, 1100))
    expect(r.totalChars).toBe(0)
    expect(r.correctedErrors).toBe(0)
  })

  it('reports isComplete only when cursor reaches the end', () => {
    let s = createTypingState('ab')
    expect(isComplete(s)).toBe(false)
    s = handleKey(s, 'a', 1000)
    expect(isComplete(s)).toBe(false)
    s = handleKey(s, 'b', 1200)
    expect(isComplete(s)).toBe(true)
  })

  it('computes gross and net WPM with the standard formula', () => {
    // 100 keystrokes in exactly 1 minute → gross = 100/5/1 = 20 WPM
    // All correct → net = 20 WPM
    const target = 'a'.repeat(100)
    let s = createTypingState(target)
    const start = 0
    let now = start
    for (let i = 0; i < 100; i++) {
      s = handleKey(s, 'a', now)
      now += 600  // 600ms * 100 = 60,000ms = 1 minute
    }
    const final = finishTyping(s, 60000)
    const r = computeResult(final)
    expect(r.grossWpm).toBeCloseTo(20, 5)
    expect(r.netWpm).toBeCloseTo(20, 5)
  })

  it('net WPM reflects only correct keystrokes', () => {
    // 10 keystrokes in 1 minute, 8 correct, 2 incorrect
    // gross = 10/5/1 = 2 WPM, net = 8/5/1 = 1.6 WPM
    const target = 'abcdefghij'
    let s = createTypingState(target)
    const keys = 'abXdeXghij'
    let now = 0
    for (const k of keys) {
      s = handleKey(s, k, now)
      now += 6000  // 10 * 6000 = 60,000ms = 1 minute
    }
    const final = finishTyping(s, 60000)
    const r = computeResult(final)
    expect(r.grossWpm).toBeCloseTo(2, 5)
    expect(r.netWpm).toBeCloseTo(1.6, 5)
    expect(r.accuracy).toBeCloseTo(80, 5)
  })
})