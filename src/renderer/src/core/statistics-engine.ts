export interface StatsSummary {
    totalSessions: number
    totalTimeMs: number
    totalChars: number
    totalCorrectChars: number
    avgWpm: number
    bestWpm: number
    avgAccuracy: number
    bestAccuracy: number
    practiceByDay: Array<{ date: string; wpm: number; accuracy: number; minutes: number; sessions: number }>
    sourceBreakdown: Record<string, number>
}

const EMPTY_SUMMARY: StatsSummary = {
    totalSessions: 0, totalTimeMs: 0, totalChars: 0, totalCorrectChars: 0,
    avgWpm: 0, bestWpm: 0, avgAccuracy: 0, bestAccuracy: 0,
    practiceByDay: [], sourceBreakdown: {}
}

export function summarize(
    sessions: Array<{
        endedAt: number
        accuracy: number
        netWpm: number
        correctChars: number
        source: string
    }>,
    filterDays: number | null   // null = all time
): StatsSummary {
    const now = Date.now()
    const cutoff = filterDays ? now - filterDays * 86400000 : 0
    const filtered = sessions.filter(s => s.endedAt >= cutoff)

    if (filtered.length === 0) return EMPTY_SUMMARY

    let totalChars = 0, totalCorrect = 0, sumWpm = 0, sumAcc = 0
    let bestWpm = 0, bestAcc = 0
    const byDay = new Map<string, { wpm: number; acc: number; count: number; chars: number }>()
    const sourceBreakdown: Record<string, number> = {}

    for (const s of filtered) {
        totalChars += s.correctChars
        totalCorrect += s.correctChars
        sumWpm += s.netWpm
        sumAcc += s.accuracy
        bestWpm = Math.max(bestWpm, s.netWpm)
        bestAcc = Math.max(bestAcc, s.accuracy)
        sourceBreakdown[s.source] = (sourceBreakdown[s.source] ?? 0) + 1

        const d = new Date(s.endedAt)
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
        const existing = byDay.get(key) ?? { wpm: 0, acc: 0, count: 0, chars: 0 }
        existing.wpm += s.netWpm
        existing.acc += s.accuracy
        existing.count += 1
        existing.chars += s.correctChars
        byDay.set(key, existing)
    }

    const practiceByDay = Array.from(byDay.entries())
        .map(([date, v]) => ({
            date,
            wpm: v.wpm / v.count,
            accuracy: v.acc / v.count,
            minutes: 0,
            sessions: v.count
        }))
        .sort((a, b) => a.date.localeCompare(b.date))

    return {
        totalSessions: filtered.length,
        totalTimeMs: 0,      // not tracked reliably; shown as 0
        totalChars,
        totalCorrectChars: totalCorrect,
        avgWpm: sumWpm / filtered.length,
        bestWpm,
        avgAccuracy: sumAcc / filtered.length,
        bestAccuracy: bestAcc,
        practiceByDay,
        sourceBreakdown
    }
}