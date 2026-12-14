/**
 * Level curve: level N requires BASE * N * (N - 1) / 2 cumulative XP.
 * Level 1: 0, Level 2: 100, Level 3: 300, Level 4: 600, Level 5: 1000...
 */
const BASE = 100

export function xpForLevel(level: number): number {
    if (level <= 1) return 0
    return (BASE * level * (level - 1)) / 2
}

export function levelForXp(xp: number): number {
    let level = 1
    while (xpForLevel(level + 1) <= xp) level++
    return level
}

export interface LevelProgress {
    level: number
    currentXp: number      // XP within the current level
    neededXp: number       // XP span of the current level
    progress: number       // 0–1
}

export function levelProgress(xp: number): LevelProgress {
    const level = levelForXp(xp)
    const floor = xpForLevel(level)
    const ceil = xpForLevel(level + 1)
    const span = ceil - floor
    return {
        level,
        currentXp: xp - floor,
        neededXp: span,
        progress: span > 0 ? (xp - floor) / span : 0
    }
}