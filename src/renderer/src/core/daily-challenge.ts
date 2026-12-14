export interface DailyChallenge {
    id: string
    date: string
    title: string
    description: string
    type: 'words' | 'accuracy' | 'wpm' | 'time' | 'lessons'
    target: number
    gemReward: number
    xpReward: number
}

const CHALLENGE_TEMPLATES: Array<Omit<DailyChallenge, 'id' | 'date'>> = [
    { title: 'Warm Up', description: 'Type 100 words today.', type: 'words', target: 100, gemReward: 15, xpReward: 20 },
    { title: 'Precision', description: 'Complete a session with 95% accuracy or higher.', type: 'accuracy', target: 95, gemReward: 15, xpReward: 20 },
    { title: 'Steady Pace', description: 'Reach 30 WPM in any session.', type: 'wpm', target: 30, gemReward: 15, xpReward: 20 },
    { title: 'Dedicated', description: 'Practice for your daily goal.', type: 'time', target: 120, gemReward: 15, xpReward: 20 },
    { title: 'Learn Something', description: 'Complete any 1 lesson.', type: 'lessons', target: 1, gemReward: 15, xpReward: 25 }
]

function dateKey(d: Date = new Date()): string {
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    return `${y}-${m}-${day}`
}

/**
 * Deterministic challenge for a given date.
 * dailyGoalMinutes is used only when the selected template is type === 'time'.
 */
export function challengeForDate(d: Date = new Date(), dailyGoalMinutes: number = 15): DailyChallenge {
    const date = dateKey(d)
    const start = new Date(d.getFullYear(), 0, 0)
    const dayOfYear = Math.floor((d.getTime() - start.getTime()) / 86400000)
    const idx = dayOfYear % CHALLENGE_TEMPLATES.length
    const tpl = { ...CHALLENGE_TEMPLATES[idx] }

    if (tpl.type === 'time') {
        tpl.target = Math.max(1, dailyGoalMinutes) * 60   // seconds
        tpl.description = `Practice for ${dailyGoalMinutes} minute${dailyGoalMinutes === 1 ? '' : 's'} today.`
    }

    return { ...tpl, id: date, date }
}

export function evaluateDailyProgress(
    challenge: DailyChallenge,
    sessions: Array<{
        id: string
        endedAt: number
        accuracy: number
        netWpm: number
        totalChars: number
        correctChars: number
        source: string
    }>,
    completedLessonsToday: number
): { progress: number; complete: boolean } {
    const today = dateKey()
    const todaysSessions = sessions.filter(s => dateKey(new Date(s.endedAt)) === today)

    switch (challenge.type) {
        case 'words': {
            const words = todaysSessions.reduce((sum, s) => sum + s.correctChars / 5, 0)
            return { progress: Math.min(challenge.target, words), complete: words >= challenge.target }
        }
        case 'accuracy': {
            const best = todaysSessions.reduce((max, s) => Math.max(max, s.accuracy), 0)
            return { progress: Math.min(challenge.target, best), complete: best >= challenge.target }
        }
        case 'wpm': {
            const best = todaysSessions.reduce((max, s) => Math.max(max, s.netWpm), 0)
            return { progress: Math.min(challenge.target, best), complete: best >= challenge.target }
        }
        case 'time': {
            const totalSeconds = todaysSessions.reduce((sum, s) => {
                if (s.netWpm <= 0) return sum
                return sum + (s.correctChars / 5 / s.netWpm) * 60
            }, 0)
            return { progress: Math.min(challenge.target, totalSeconds), complete: totalSeconds >= challenge.target }
        }
        case 'lessons': {
            return { progress: Math.min(challenge.target, completedLessonsToday), complete: completedLessonsToday >= challenge.target }
        }
    }
}