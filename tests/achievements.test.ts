import { describe, it, expect } from 'vitest'
import { evaluateAchievements, ACHIEVEMENTS } from '../src/renderer/src/core/achievements'

const base = {
    xp: 0, gems: 0, streak: 0,
    completedLessons: [], completedPhases: [],
    personalRecords: { wpm: 0, accuracy: 0 }, bestAccuracy: 0
}

describe('achievements', () => {
    it('first-lesson unlocks on first lesson', () => {
        const unlocked = evaluateAchievements({ ...base, completedLessons: ['p1-l1'] }, [])
        expect(unlocked.some(a => a.id === 'first-lesson')).toBe(true)
    })
    it('does not re-unlock already unlocked achievements', () => {
        const unlocked = evaluateAchievements({ ...base, completedLessons: ['p1-l1'] }, ['first-lesson'])
        expect(unlocked.some(a => a.id === 'first-lesson')).toBe(false)
    })
    it('20 wpm unlocks at exactly 20', () => {
        const unlocked = evaluateAchievements({ ...base, personalRecords: { wpm: 20, accuracy: 0 } }, [])
        expect(unlocked.some(a => a.id === 'twenty-wpm')).toBe(true)
    })
    it('20 wpm does not unlock at 19.99', () => {
        const unlocked = evaluateAchievements({ ...base, personalRecords: { wpm: 19.99, accuracy: 0 } }, [])
        expect(unlocked.some(a => a.id === 'twenty-wpm')).toBe(false)
    })
    it('all definitions have unique ids', () => {
        const ids = ACHIEVEMENTS.map(a => a.id)
        expect(new Set(ids).size).toBe(ids.length)
    })
})