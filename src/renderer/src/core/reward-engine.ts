export const GEM_THRESHOLDS = [
    { min: 98, gems: 20 },
    { min: 95, gems: 15 },
    { min: 90, gems: 10 }
]

export function gemsForAccuracy(accuracy: number): number {
    for (const t of GEM_THRESHOLDS) {
        if (accuracy >= t.min) return t.gems
    }
    return 0
}

export const XP_FOR_LESSON = 25

export interface LessonReward {
    gems: number
    xp: number
    isFirstCompletion: boolean
}

export function computeLessonReward(
    accuracy: number,
    isFirstCompletion: boolean
): LessonReward {
    if (!isFirstCompletion) {
        return { gems: 0, xp: 5, isFirstCompletion: false }
    }
    const gems = gemsForAccuracy(accuracy)
    return { gems, xp: XP_FOR_LESSON, isFirstCompletion: true }
}

export interface GameReward {
    gems: number
    xp: number
}

/**
 * Games pay smaller rewards than lessons so lessons stay the primary progression path.
 */
export function computeGameReward(score: number, accuracy: number): GameReward {
    const baseGems = gemsForAccuracy(accuracy)   // 0 / 10 / 15 / 20
    // Cap at half for games
    const gems = Math.floor(baseGems / 2)
    const xp = Math.min(50, Math.floor(score / 10) + 10)
    return { gems, xp }
}