import { useEffect, useState, useCallback } from 'react'
import LessonPlayer from '../components/LessonPlayer'
import {
    PHASES, lessonsForPhase, phaseAvailability, isLessonUnlocked, isPhaseComplete,
    type PhaseDef, type LessonDef
} from '../core/course-engine'
import type { TypingResult } from '../core/typing-engine'
import { computeLessonReward } from '../core/reward-engine'
import { addGemTransaction, updateStreak } from '../core/progress-engine'
import { evaluateAchievements } from '../core/achievements'

interface ProgressData {
    xp: number
    gems: number
    streak: number
    lastPracticeDate: string | null
    completedLessons: string[]
    completedPhases: string[]
    paidPhases: string[]
    lessonRecords: Record<string, { bestAccuracy: number; bestWpm: number; completedAt: number; attempts: number }>
    personalRecords: { wpm: number; accuracy: number }
    achievements: string[]
    gemTransactions: Array<{ id: string; amount: number; reason: string; timestamp: number }>
}

function normalizeProgress(raw: Partial<ProgressData>): ProgressData {
    return {
        xp: raw.xp ?? 0,
        gems: raw.gems ?? 0,
        streak: raw.streak ?? 0,
        lastPracticeDate: raw.lastPracticeDate ?? null,
        completedLessons: raw.completedLessons ?? [],
        completedPhases: raw.completedPhases ?? [],
        paidPhases: raw.paidPhases ?? [],
        lessonRecords: raw.lessonRecords ?? {},
        personalRecords: raw.personalRecords ?? { wpm: 0, accuracy: 0 },
        achievements: raw.achievements ?? [],
        gemTransactions: raw.gemTransactions ?? []
    }
}

export default function Academy() {
    const [progress, setProgress] = useState<ProgressData | null>(null)
    const [activePhaseId, setActivePhaseId] = useState<string | null>(null)
    const [activeLesson, setActiveLesson] = useState<LessonDef | null>(null)

    const load = useCallback(async () => {
        const raw = (await window.typequest.storage.read('progress')) as Partial<ProgressData>
        setProgress(normalizeProgress(raw))
    }, [])

    useEffect(() => { load() }, [load])

    const saveProgress = useCallback(async (next: ProgressData) => {
        await window.typequest.storage.write('progress', next)
        setProgress(next)
    }, [])

    const onLessonComplete = useCallback(
        async (lesson: LessonDef, result: TypingResult) => {
            if (!progress) return
            try {
                // Authoritative first-completion check — computed from saved state,
                // not from the stale reward prop passed by LessonPlayer.
                const wasFirstCompletion = !progress.completedLessons.includes(lesson.id)

                // Recompute the reward here so replays can't double-pay even if
                // LessonPlayer's reward was somehow stale.
                const reward = computeLessonReward(result.accuracy, wasFirstCompletion)

                const completed = new Set(progress.completedLessons)
                completed.add(lesson.id)

                const records = { ...progress.lessonRecords }
                const prev = records[lesson.id]
                records[lesson.id] = {
                    bestAccuracy: Math.max(prev?.bestAccuracy ?? 0, result.accuracy),
                    bestWpm: Math.max(prev?.bestWpm ?? 0, result.netWpm),
                    completedAt: prev?.completedAt ?? Date.now(),
                    attempts: (prev?.attempts ?? 0) + 1
                }

                const nextPhases = new Set(progress.completedPhases)
                if (isPhaseComplete(lesson.phaseId, [...completed])) nextPhases.add(lesson.phaseId)

                const streak = updateStreak(progress.streak, progress.lastPracticeDate)
                let transactions = progress.gemTransactions
                if (reward.gems > 0) {
                    transactions = addGemTransaction(transactions, reward.gems, `Lesson ${lesson.id}`)
                }

                const bestWpm = Math.max(progress.personalRecords.wpm, result.netWpm)
                const bestAccuracy = Math.max(progress.personalRecords.accuracy, result.accuracy)

                const xpAfter = progress.xp + reward.xp
                const gemsAfter = progress.gems + reward.gems

                const unlockedAchievements = evaluateAchievements(
                    {
                        xp: xpAfter,
                        gems: gemsAfter,
                        streak: streak.streak,
                        completedLessons: [...completed],
                        completedPhases: [...nextPhases],
                        personalRecords: { wpm: bestWpm, accuracy: bestAccuracy },
                        bestAccuracy
                    },
                    progress.achievements
                )

                const achXp = unlockedAchievements.reduce((s, a) => s + a.xpReward, 0)

                const next: ProgressData = {
                    ...progress,
                    xp: xpAfter + achXp,
                    gems: gemsAfter,
                    streak: streak.streak,
                    lastPracticeDate: streak.lastPracticeDate,
                    completedLessons: [...completed],
                    completedPhases: [...nextPhases],
                    lessonRecords: records,
                    personalRecords: { wpm: bestWpm, accuracy: bestAccuracy },
                    achievements: [...progress.achievements, ...unlockedAchievements.map(a => a.id)],
                    gemTransactions: transactions
                }
                await saveProgress(next)
                setActiveLesson(null)
            } catch (e) {
                console.error('[Academy] onLessonComplete error:', e)
            }
        },
        [progress, saveProgress]
    )

    const handleOpenPhase = useCallback(async (phase: PhaseDef) => {
        if (!progress) return
        const avail = phaseAvailability(phase, progress.completedPhases, progress.gems)
        if (avail.status !== 'unlocked') return

        // A phase is "already unlocked" once it has been paid for OR completed.
        // This prevents charging the same phase multiple times.
        const alreadyUnlocked =
            progress.paidPhases.includes(phase.id) ||
            progress.completedPhases.includes(phase.id)

        if (!alreadyUnlocked && phase.gemCost > 0) {
            const next: ProgressData = {
                ...progress,
                gems: progress.gems - phase.gemCost,
                paidPhases: [...progress.paidPhases, phase.id],
                gemTransactions: addGemTransaction(
                    progress.gemTransactions,
                    -phase.gemCost,
                    `Unlock ${phase.title}`
                )
            }
            await saveProgress(next)
        }
        setActivePhaseId(phase.id)
    }, [progress, saveProgress])

    if (!progress) return <div className="text-gray-400">Loading…</div>

    if (activeLesson) {
        return (
            <LessonPlayer
                lesson={activeLesson}
                onComplete={(r) => onLessonComplete(activeLesson, r)}
                onExit={() => setActiveLesson(null)}
            />
        )
    }

    if (activePhaseId) {
        const phase = PHASES.find(p => p.id === activePhaseId)!
        const lessons = lessonsForPhase(phase.id)
        return (
            <div className="max-w-3xl">
                <button onClick={() => setActivePhaseId(null)} className="text-sm text-gray-400 hover:text-white mb-4">← Back to phases</button>
                <h2 className="text-2xl font-semibold mb-1">{phase.title}</h2>
                <p className="text-gray-400 text-sm mb-6">{phase.description}</p>
                <div className="grid gap-3">
                    {lessons.map(l => {
                        const unlocked = isLessonUnlocked(l, progress.completedLessons)
                        const done = progress.completedLessons.includes(l.id)
                        return (
                            <button key={l.id} disabled={!unlocked} onClick={() => setActiveLesson(l)}
                                className={`text-left rounded-xl border p-4 transition-colors ${done ? 'border-emerald-500/40 bg-emerald-500/5'
                                    : unlocked ? 'border-[#202737] bg-[#151923] hover:border-[#8B5CF6]/50'
                                        : 'border-[#202737] bg-[#10141c] opacity-50 cursor-not-allowed'
                                    }`}>
                                <div className="flex items-center justify-between">
                                    <h3 className="font-medium text-white">{l.title}</h3>
                                    <span className="text-xs text-gray-500">{done ? '✓ Done' : unlocked ? 'Ready' : 'Locked'}</span>
                                </div>
                                <p className="text-sm text-gray-400 mt-1">{l.objective}</p>
                            </button>
                        )
                    })}
                </div>
            </div>
        )
    }

    return (
        <div className="max-w-3xl">
            <h2 className="text-2xl font-semibold mb-1">Typing Academy</h2>
            <p className="text-gray-400 text-sm mb-6">Complete lessons to earn XP and gems. Unlock new phases with gems.</p>
            <div className="grid gap-3">
                {PHASES.map(phase => {
                    const avail = phaseAvailability(phase, progress.completedPhases, progress.gems)
                    const lessons = lessonsForPhase(phase.id)
                    const doneCount = lessons.filter(l => progress.completedLessons.includes(l.id)).length
                    const paid = progress.paidPhases.includes(phase.id) || progress.completedPhases.includes(phase.id)
                    return (
                        <button key={phase.id} disabled={avail.status !== 'unlocked'}
                            onClick={() => handleOpenPhase(phase)}
                            className={`text-left rounded-xl border p-5 transition-colors ${avail.status === 'unlocked'
                                ? 'border-[#202737] bg-[#151923] hover:border-[#8B5CF6]/50'
                                : 'border-[#202737] bg-[#10141c] opacity-60 cursor-not-allowed'
                                }`}>
                            <div className="flex items-center justify-between">
                                <h3 className="font-medium text-white">Phase {phase.order}: {phase.title}</h3>
                                <span className="text-xs text-gray-500">{doneCount}/{lessons.length}</span>
                            </div>
                            <p className="text-sm text-gray-400 mt-1">{phase.description}</p>
                            {avail.status !== 'unlocked' && (
                                <p className="text-xs text-amber-400 mt-2">{avail.reason}</p>
                            )}
                            {avail.status === 'unlocked' && phase.gemCost > 0 && !paid && (
                                <p className="text-xs text-[#8B5CF6] mt-2">◆ {phase.gemCost} to unlock</p>
                            )}
                        </button>
                    )
                })}
            </div>
        </div>
    )
}