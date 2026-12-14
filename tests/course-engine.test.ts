import { describe, it, expect } from 'vitest'
import {
    PHASES, LESSONS, lessonsForPhase, phaseById, lessonById,
    phaseAvailability, isLessonUnlocked, isPhaseComplete
} from '../src/renderer/src/core/course-engine'

describe('course-engine', () => {
    it('has 10 phases', () => { expect(PHASES.length).toBe(10) })
    it('phase 1 is free', () => { expect(phaseById('phase-1')!.gemCost).toBe(0) })
    it('phase 1 is always unlocked', () => {
        expect(phaseAvailability(phaseById('phase-1')!, [], 0).status).toBe('unlocked')
    })
    it('phase 2 locked without phase 1', () => {
        expect(phaseAvailability(phaseById('phase-2')!, [], 100).status).toBe('locked-requires-previous')
    })
    it('phase 2 locked without enough gems', () => {
        expect(phaseAvailability(phaseById('phase-2')!, ['phase-1'], 5).status).toBe('locked-needs-gems')
    })
    it('phase 2 unlocked with phase 1 and enough gems', () => {
        expect(phaseAvailability(phaseById('phase-2')!, ['phase-1'], 20).status).toBe('unlocked')
    })
    it('first lesson of a phase is always unlocked', () => {
        const first = lessonsForPhase('phase-1')[0]
        expect(isLessonUnlocked(first, [])).toBe(true)
    })
    it('second lesson locked until first is complete', () => {
        const lessons = lessonsForPhase('phase-1')
        expect(isLessonUnlocked(lessons[1], [])).toBe(false)
        expect(isLessonUnlocked(lessons[1], [lessons[0].id])).toBe(true)
    })
    it('phase complete when all its lessons are complete', () => {
        const ids = lessonsForPhase('phase-1').map(l => l.id)
        expect(isPhaseComplete('phase-1', ids)).toBe(true)
        expect(isPhaseComplete('phase-1', ids.slice(0, -1))).toBe(false)
    })
    it('every phase has at least one lesson', () => {
        for (const p of PHASES) expect(lessonsForPhase(p.id).length).toBeGreaterThan(0)
    })
    it('every lesson belongs to a real phase', () => {
        for (const l of LESSONS) expect(phaseById(l.phaseId)).toBeDefined()
    })
})