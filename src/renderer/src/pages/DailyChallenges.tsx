import { useEffect, useState, useCallback } from 'react'
import { motion } from 'motion/react'
import { CalendarCheck } from 'lucide-react'
import { challengeForDate, evaluateDailyProgress, type DailyChallenge } from '../core/daily-challenge'
import { addGemTransaction } from '../core/progress-engine'
import type { HistoryFile } from '../types/history'

interface ProgressData {
    xp?: number
    gems?: number
    completedLessons?: string[]
    dailyChallengeRecords?: Array<{ date: string; challengeId: string; completed: boolean; claimedAt?: number }>
    gemTransactions?: Array<{ id: string; amount: number; reason: string; timestamp: number }>
    lastPracticeDate?: string | null
}

interface SettingsData {
    dailyGoalMinutes?: number
}

interface ChallengeProgress {
    progress: number
    complete: boolean
}

export default function DailyChallenges() {
    const [challenge, setChallenge] = useState<DailyChallenge | null>(null)
    const [dailyGoal, setDailyGoal] = useState<number>(15)
    const [progress, setProgress] = useState<ChallengeProgress>({ progress: 0, complete: false })
    const [claimed, setClaimed] = useState(false)
    const [loading, setLoading] = useState(true)

    const load = useCallback(async () => {
        try {
            const [progressData, historyData, settingsData] = await Promise.all([
                window.typequest.storage.read('progress') as Promise<ProgressData>,
                window.typequest.storage.read('history') as Promise<HistoryFile>,
                window.typequest.storage.read('settings') as Promise<SettingsData>
            ])

            const goal = settingsData.dailyGoalMinutes ?? 15
            setDailyGoal(goal)

            const ch = challengeForDate(new Date(), goal)
            setChallenge(ch)

            const sessions = historyData.sessions ?? []
            const claimedRecord = (progressData.dailyChallengeRecords ?? [])
                .find(r => r.date === ch.date)
            const lessonsToday = sessions.filter(s =>
                s.source === 'lesson' && new Date(s.endedAt).toDateString() === new Date().toDateString()
            ).length

            const result = evaluateDailyProgress(ch, sessions, lessonsToday)
            setProgress(result)
            setClaimed(Boolean(claimedRecord?.claimedAt))
        } catch (err) {
            console.error('load challenge failed:', err)
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        load()
        const onSettingsUpdated = () => { load() }
        window.addEventListener('typequest:settings-updated', onSettingsUpdated)
        return () => window.removeEventListener('typequest:settings-updated', onSettingsUpdated)
    }, [load])

    const claimReward = useCallback(async () => {
        if (!challenge) return
        try {
            const progressData = (await window.typequest.storage.read('progress')) as ProgressData
            const xp = progressData.xp ?? 0
            const gems = progressData.gems ?? 0
            const transactions = addGemTransaction(
                progressData.gemTransactions ?? [],
                challenge.gemReward,
                `Daily challenge: ${challenge.title}`
            )
            const records = progressData.dailyChallengeRecords ?? []
            const existing = records.find(r => r.date === challenge.date)
            const newRecord = existing
                ? { ...existing, completed: true, claimedAt: Date.now() }
                : { date: challenge.date, challengeId: challenge.id, completed: true, claimedAt: Date.now() }
            const nextRecords = existing
                ? records.map(r => r.date === challenge.date ? newRecord : r)
                : [...records, newRecord]

            await window.typequest.storage.write('progress', {
                ...progressData,
                xp: xp + challenge.xpReward,
                gems: gems + challenge.gemReward,
                gemTransactions: transactions,
                dailyChallengeRecords: nextRecords
            })
            window.dispatchEvent(new Event('typequest:progress-updated'))
            setClaimed(true)
        } catch (err) {
            console.error('claim failed:', err)
        }
    }, [challenge])

    if (loading || !challenge) return <div className="text-gray-400">Loading…</div>

    const pct = Math.min(100, (progress.progress / challenge.target) * 100)

    return (
        <div className="max-w-2xl">
            <div className="flex items-baseline justify-between mb-1">
                <h2 className="text-2xl font-semibold">Daily Challenge</h2>
                <span className="text-xs text-gray-500">
                    Daily goal: {dailyGoal} min
                </span>
            </div>
            <p className="text-gray-400 text-sm mb-6">A new challenge every day. Come back tomorrow for another.</p>

            <motion.div
                key={challenge.id + dailyGoal}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-xl border border-[#202737] bg-[#151923] p-6"
            >
                <div className="flex items-center gap-3 mb-3">
                    <CalendarCheck className="text-[#8B5CF6]" size={22} />
                    <div>
                        <h3 className="text-lg font-medium text-white">{challenge.title}</h3>
                        <p className="text-xs text-gray-500">{challenge.date}</p>
                    </div>
                </div>
                <p className="text-gray-300 mb-4">{challenge.description}</p>

                <div className="mb-4">
                    <div className="flex items-center justify-between text-sm mb-1">
                        <span className="text-gray-400">Progress</span>
                        <span className="text-white font-medium tabular-nums">
                            {challenge.type === 'time'
                                ? `${Math.round(progress.progress / 60)} / ${Math.round(challenge.target / 60)} min`
                                : `${Math.round(progress.progress)} / ${challenge.target}`
                            }
                        </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#202737] overflow-hidden">
                        <motion.div
                            className="h-full bg-[#8B5CF6]"
                            animate={{ width: `${pct}%` }}
                            transition={{ duration: 0.5 }}
                        />
                    </div>
                </div>

                <div className="flex items-center justify-between">
                    <div className="text-sm">
                        <span className="text-[#38BDF8]">+{challenge.xpReward} XP</span>{' '}
                        <span className="text-[#8B5CF6]">◆ +{challenge.gemReward}</span>
                    </div>
                    {claimed ? (
                        <span className="text-sm text-emerald-400">✓ Claimed</span>
                    ) : progress.complete ? (
                        <button onClick={claimReward}
                            className="px-5 py-2.5 rounded-lg bg-[#8B5CF6] hover:bg-[#7c4ee0] text-sm font-medium">
                            Claim Reward
                        </button>
                    ) : (
                        <span className="text-sm text-gray-500">Keep going…</span>
                    )}
                </div>
            </motion.div>
        </div>
    )
}