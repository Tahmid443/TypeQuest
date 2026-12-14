export interface ProgressSnapshot {
    xp: number
    gems: number
    streak: number
    completedLessons: string[]
    completedPhases: string[]
    personalRecords: { wpm: number; accuracy: number }
    bestAccuracy: number
}

export interface AchievementDef {
    id: string
    name: string
    description: string
    xpReward: number
    gemReward?: number
    test: (p: ProgressSnapshot) => boolean
}

export const ACHIEVEMENTS: AchievementDef[] = [
    {
        id: 'first-lesson', name: 'First Lesson', description: 'Complete your first lesson.', xpReward: 10,
        test: p => p.completedLessons.length >= 1
    },
    {
        id: 'ten-lessons', name: 'Ten Lessons', description: 'Complete 10 lessons.', xpReward: 25,
        test: p => p.completedLessons.length >= 10
    },
    {
        id: 'fifty-lessons', name: 'Fifty Lessons', description: 'Complete 50 lessons.', xpReward: 50,
        test: p => p.completedLessons.length >= 50
    },
    {
        id: 'hundred-lessons', name: 'Hundred Lessons', description: 'Complete 100 lessons.', xpReward: 100,
        test: p => p.completedLessons.length >= 100
    },
    {
        id: 'first-phase', name: 'First Phase Completed', description: 'Complete your first phase.', xpReward: 30,
        test: p => p.completedPhases.length >= 1
    },
    {
        id: 'twenty-wpm', name: '20 WPM', description: 'Reach 20 WPM.', xpReward: 20,
        test: p => p.personalRecords.wpm >= 20
    },
    {
        id: 'thirty-wpm', name: '30 WPM', description: 'Reach 30 WPM.', xpReward: 30,
        test: p => p.personalRecords.wpm >= 30
    },
    {
        id: 'forty-wpm', name: '40 WPM', description: 'Reach 40 WPM.', xpReward: 40,
        test: p => p.personalRecords.wpm >= 40
    },
    {
        id: 'fifty-wpm', name: '50 WPM', description: 'Reach 50 WPM.', xpReward: 50,
        test: p => p.personalRecords.wpm >= 50
    },
    {
        id: 'ninety-five-accuracy', name: '95% Accuracy', description: 'Achieve 95% accuracy.', xpReward: 25,
        test: p => p.bestAccuracy >= 95
    },
    {
        id: 'perfect-accuracy', name: '100% Accuracy', description: 'Achieve 100% accuracy.', xpReward: 50,
        test: p => p.bestAccuracy >= 100
    },
    {
        id: 'seven-day-streak', name: '7-Day Streak', description: 'Practice 7 days in a row.', xpReward: 50,
        test: p => p.streak >= 7
    },
    {
        id: 'thirty-day-streak', name: '30-Day Streak', description: 'Practice 30 days in a row.', xpReward: 150,
        test: p => p.streak >= 30
    },
    {
        id: 'academy-graduate', name: 'Academy Graduate', description: 'Complete all 10 phases.', xpReward: 500,
        test: p => p.completedPhases.length >= 10
    }
]

export interface UnlockedAchievement {
    achievement: AchievementDef
}

export function evaluateAchievements(
    snapshot: ProgressSnapshot,
    alreadyUnlocked: string[]
): AchievementDef[] {
    const unlocked: AchievementDef[] = []
    for (const a of ACHIEVEMENTS) {
        if (alreadyUnlocked.includes(a.id)) continue
        if (a.test(snapshot)) unlocked.push(a)
    }
    return unlocked
}