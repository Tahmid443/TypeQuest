import { describe, it, expect } from 'vitest'
import { xpForLevel, levelForXp, levelProgress } from '../src/renderer/src/core/xp-engine'

describe('xp-engine', () => {
    it('level 1 at 0 XP', () => { expect(levelForXp(0)).toBe(1) })
    it('level 2 at 100 XP', () => { expect(levelForXp(100)).toBe(2) })
    it('still level 1 at 99 XP', () => { expect(levelForXp(99)).toBe(1) })
    it('level 3 at 300 XP', () => { expect(levelForXp(300)).toBe(3) })
    it('level 4 at 600 XP', () => { expect(levelForXp(600)).toBe(4) })
    it('levelProgress mid-level', () => {
        const p = levelProgress(150)
        expect(p.level).toBe(2)
        expect(p.currentXp).toBe(50)
        expect(p.neededXp).toBe(200)
        expect(p.progress).toBeCloseTo(0.25, 5)
    })
})