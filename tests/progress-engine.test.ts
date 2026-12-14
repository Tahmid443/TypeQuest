import { describe, it, expect } from 'vitest'
import { addGemTransaction, updateStreak, dateKey } from '../src/renderer/src/core/progress-engine'

describe('progress-engine', () => {
    it('adds a gem transaction with unique id', () => {
        const t1 = addGemTransaction([], 10, 'test')
        const t2 = addGemTransaction(t1, 5, 'test2')
        expect(t2).toHaveLength(2)
        expect(t2[0].id).not.toBe(t2[1].id)
        expect(t2[1].amount).toBe(5)
    })

    it('same-day practice keeps streak unchanged', () => {
        const d = new Date('2025-01-15T10:00:00')
        const r = updateStreak(5, '2025-01-15', d)
        expect(r.streak).toBe(5)
        expect(r.changed).toBe(false)
    })

    it('consecutive day increments streak', () => {
        const d = new Date('2025-01-15T10:00:00')
        const r = updateStreak(5, '2025-01-14', d)
        expect(r.streak).toBe(6)
        expect(r.changed).toBe(true)
    })

    it('gap resets streak to 1', () => {
        const d = new Date('2025-01-15T10:00:00')
        const r = updateStreak(5, '2025-01-10', d)
        expect(r.streak).toBe(1)
    })

    it('first-ever session starts streak at 1', () => {
        const d = new Date('2025-01-15T10:00:00')
        const r = updateStreak(0, null, d)
        expect(r.streak).toBe(1)
    })

    it('dateKey format', () => {
        expect(dateKey(new Date(2025, 0, 5))).toBe('2025-01-05')
    })
})