import { describe, it, expect } from 'vitest'
import {
  fingerForChar,
  fingerForCharWithShift,
  baseKeyFor,
  FINGERS
} from '../src/renderer/src/features/tutorials/fingerMap'

describe('fingerMap', () => {
  it('maps home row to correct fingers', () => {
    expect(fingerForChar('a')).toBe('left-pinky')
    expect(fingerForChar('s')).toBe('left-ring')
    expect(fingerForChar('d')).toBe('left-middle')
    expect(fingerForChar('f')).toBe('left-index')
    expect(fingerForChar('j')).toBe('right-index')
    expect(fingerForChar('k')).toBe('right-middle')
    expect(fingerForChar('l')).toBe('right-ring')
    expect(fingerForChar(';')).toBe('right-pinky')
  })

  it('handles uppercase letters', () => {
    expect(fingerForCharWithShift('A')).toBe('left-pinky')
    expect(fingerForCharWithShift('Q')).toBe('left-pinky')
  })

  it('maps shifted symbols to their base key finger', () => {
    expect(fingerForCharWithShift('!')).toBe(fingerForChar('1'))
    expect(fingerForCharWithShift('?')).toBe(fingerForChar('/'))
    expect(fingerForCharWithShift(':')).toBe(fingerForChar(';'))
  })

  it('baseKeyFor resolves shifted symbols', () => {
    expect(baseKeyFor('@')).toBe('2')
    expect(baseKeyFor('A')).toBe('a')
    expect(baseKeyFor(' ')).toBe(' ')
  })

  it('every finger has a unique color', () => {
    const colors = Object.values(FINGERS).map(f => f.color)
    expect(new Set(colors).size).toBe(colors.length)
  })
})