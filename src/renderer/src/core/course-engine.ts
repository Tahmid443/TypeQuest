import phases from '../data/phases.json'
import lessons from '../data/lessons.json'

export interface PhaseDef {
    id: string
    order: number
    title: string
    description: string
    gemCost: number
    requires: string | null
}

export interface LessonDef {
    id: string
    phaseId: string
    order: number
    title: string
    objective: string
    explanation: string
    practiceText: string
    challengeText: string
    isExam?: boolean
}

export const PHASES: PhaseDef[] = phases as PhaseDef[]
export const LESSONS: LessonDef[] = lessons as LessonDef[]

export function lessonsForPhase(phaseId: string): LessonDef[] {
    return LESSONS.filter(l => l.phaseId === phaseId).sort((a, b) => a.order - b.order)
}

export function phaseById(phaseId: string): PhaseDef | undefined {
    return PHASES.find(p => p.id === phaseId)
}

export function lessonById(lessonId: string): LessonDef | undefined {
    return LESSONS.find(l => l.id === lessonId)
}

export type PhaseStatus = 'unlocked' | 'locked-requires-previous' | 'locked-needs-gems'

export interface PhaseAvailability {
    status: PhaseStatus
    reason: string
}

export function phaseAvailability(
    phase: PhaseDef,
    completedPhases: string[],
    gems: number
): PhaseAvailability {
    if (phase.requires === null) return { status: 'unlocked', reason: '' }
    if (!completedPhases.includes(phase.requires)) {
        return { status: 'locked-requires-previous', reason: 'Complete the previous phase first.' }
    }
    if (gems < phase.gemCost) {
        return { status: 'locked-needs-gems', reason: `Need ${phase.gemCost - gems} more gems.` }
    }
    return { status: 'unlocked', reason: '' }
}

export function isLessonUnlocked(
    lesson: LessonDef,
    completedLessons: string[]
): boolean {
    const phaseLessons = lessonsForPhase(lesson.phaseId)
    const idx = phaseLessons.findIndex(l => l.id === lesson.id)
    if (idx <= 0) return true
    return completedLessons.includes(phaseLessons[idx - 1].id)
}

export function isPhaseComplete(
    phaseId: string,
    completedLessons: string[]
): boolean {
    const phaseLessons = lessonsForPhase(phaseId)
    if (phaseLessons.length === 0) return false
    return phaseLessons.every(l => completedLessons.includes(l.id))
}