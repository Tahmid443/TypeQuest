export interface GemTransaction {
    id: string
    amount: number          // positive for gain, negative for spend
    reason: string
    timestamp: number
}

export function addGemTransaction(
    transactions: GemTransaction[],
    amount: number,
    reason: string
): GemTransaction[] {
    return [
        ...transactions,
        { id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, amount, reason, timestamp: Date.now() }
    ]
}

/** Returns YYYY-MM-DD for a Date, using local timezone. */
export function dateKey(d: Date): string {
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    return `${y}-${m}-${day}`
}

export interface StreakResult {
    streak: number
    lastPracticeDate: string
    changed: boolean
}

export function updateStreak(
    currentStreak: number,
    lastPracticeDate: string | null,
    now: Date = new Date()
): StreakResult {
    const today = dateKey(now)
    if (lastPracticeDate === today) {
        return { streak: currentStreak, lastPracticeDate: today, changed: false }
    }
    const yesterday = new Date(now)
    yesterday.setDate(now.getDate() - 1)
    const yesterdayKey = dateKey(yesterday)

    if (lastPracticeDate === yesterdayKey) {
        return { streak: currentStreak + 1, lastPracticeDate: today, changed: true }
    }
    // First session ever, or a gap of 2+ days
    return { streak: 1, lastPracticeDate: today, changed: true }
}