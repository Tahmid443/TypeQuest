import { describe, it, expect } from 'vitest'
import { gemsForAccuracy, computeLessonReward } from '../src/renderer/src/core/reward-engine'

describe('reward-engine', () => {
    it('boundary: 89.99 → 0 gems', () => { expect(gemsForAccuracy(89.99)).toBe(0) })
    it('boundary: 90 → 10 gems', () => { expect(gemsForAccuracy(90)).toBe(10) })
    it('boundary: 94.99 → 10 gems', () => { expect(gemsForAccuracy(94.99)).toBe(10) })
    it('boundary: 95 → 15 gems', () => { expect(gemsForAccuracy(95)).toBe(15) })
    it('boundary: 97.99 → 15 gems', () => { expect(gemsForAccuracy(97.99)).toBe(15) })
    it('boundary: 98 → 20 gems', () => { expect(gemsForAccuracy(98)).toBe(20) })
    it('boundary: 100 → 20 gems', () => { expect(gemsForAccuracy(100)).toBe(20) })
    it('first completion awards full reward', () => {
        const r = computeLessonReward(96, true)
        expect(r.gems).toBe(15)
        expect(r.isFirstCompletion).toBe(true)
    })
    it('replay awards no gems, small XP', () => {
        const r = computeLessonReward(96, false)
        expect(r.gems).toBe(0)
        expect(r.isFirstCompletion).toBe(false)
    })
})