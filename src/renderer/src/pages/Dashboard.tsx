import { useEffect, useState, useCallback } from 'react'
import { motion } from 'motion/react'
import {
    BookOpen, Keyboard, CalendarCheck, Trophy, Flame,
    TrendingUp, ArrowRight, Clock, CheckCircle2
} from 'lucide-react'
import {
    PHASES, lessonsForPhase, isLessonUnlocked, phaseAvailability,
    type LessonDef
} from '../core/course-engine'
import { levelProgress } from '../core/xp-engine'
import { challengeForDate, evaluateDailyProgress, type DailyChallenge } from '../core/daily-challenge'
import type { HistoryFile } from '../types/history'

interface ProgressData {
    xp: number
    gems: number
    streak: number
    lastPracticeDate: string | null
    completedLessons: string[]
    completedPhases: string[]
    paidPhases: string[]
    personalRecords: { wpm: number; accuracy: number }
    achievements: string[]
}

interface DashboardProps {
    onNavigate: (page: string) => void
    onOpenLesson?: (lesson: LessonDef) => void
}

interface DashboardState {
    progress: ProgressData | null
    history: HistoryFile | null
    challenge: DailyChallenge | null
    challengeProgress: { progress: number; complete: boolean }
    nextLesson: LessonDef | null
}

function findNextLesson(progress: ProgressData): LessonDef | null {
    // Find the first phase that is available (unlocked or already paid/completed)
    for (const phase of PHASES) {
        const avail = phaseAvailability(phase, progress.completedPhases, progress.gems)
        const unlocked = avail.status === 'unlocked'
            || progress.paidPhases.includes(phase.id)
            || progress.completedPhases.includes(phase.id)
        if (!unlocked) continue

        const lessons = lessonsForPhase(phase.id)
        for (const l of lessons) {
            if (!progress.completedLessons.includes(l.id)
                && isLessonUnlocked(l, progress.completedLessons)) {
                return l
            }
        }
    }
    return null
}

export default function Dashboard({ onNavigate }: DashboardProps) {
    const [state, setState] = useState<DashboardState>({
        progress: null, history: null, challenge: null,
        challengeProgress: { progress: 0, complete: false },
        nextLesson: null
    })

    const load = useCallback(async () => {
        try {
            const [progressRaw, historyRaw, settingsRaw] = await Promise.all([
                window.typequest.storage.read('progress') as Promise<Partial<ProgressData>>,
                window.typequest.storage.read('history') as Promise<HistoryFile>,
                window.typequest.storage.read('settings') as Promise<{ dailyGoalMinutes?: number }>
            ])

            const progress: ProgressData = {
                xp: progressRaw.xp ?? 0,
                gems: progressRaw.gems ?? 0,
                streak: progressRaw.streak ?? 0,
                lastPracticeDate: progressRaw.lastPracticeDate ?? null,
                completedLessons: progressRaw.completedLessons ?? [],
                completedPhases: progressRaw.completedPhases ?? [],
                paidPhases: progressRaw.paidPhases ?? [],
                personalRecords: progressRaw.personalRecords ?? { wpm: 0, accuracy: 0 },
                achievements: progressRaw.achievements ?? []
            }

            const challenge = challengeForDate(new Date(), settingsRaw.dailyGoalMinutes ?? 15)
            const sessions = historyRaw.sessions ?? []
            const lessonsToday = sessions.filter(s =>
                s.source === 'lesson' && new Date(s.endedAt).toDateString() === new Date().toDateString()
            ).length
            const challengeProgress = evaluateDailyProgress(challenge, sessions, lessonsToday)

            setState({
                progress,
                history: historyRaw,
                challenge,
                challengeProgress,
                nextLesson: findNextLesson(progress)
            })
        } catch (err) {
            console.error('Dashboard load failed:', err)
        }
    }, [])

    useEffect(() => {
        load()
        const onProgress = () => { load() }
        const onSettings = () => { load() }
        window.addEventListener('typequest:progress-updated', onProgress)
        window.addEventListener('typequest:settings-updated', onSettings)
        return () => {
            window.removeEventListener('typequest:progress-updated', onProgress)
            window.removeEventListener('typequest:settings-updated', onSettings)
        }
    }, [load])

    if (!state.progress) {
        return <div className="text-gray-400">Loading…</div>
    }

    const { progress, history, challenge, challengeProgress, nextLesson } = state
    const level = levelProgress(progress.xp)
    const sessions = history?.sessions ?? []

    // Recent 5 sessions, newest first
    const recentSessions = [...sessions]
        .sort((a, b) => b.endedAt - a.endedAt)
        .slice(0, 5)

    // Last 7 days activity (WPM avg per day)
    const weekly: Array<{ date: string; wpm: number; sessions: number }> = []
    const now = new Date()
    for (let i = 6; i >= 0; i--) {
        const d = new Date(now)
        d.setDate(now.getDate() - i)
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
        const daySessions = sessions.filter(s => {
            const sd = new Date(s.endedAt)
            const sk = `${sd.getFullYear()}-${String(sd.getMonth() + 1).padStart(2, '0')}-${String(sd.getDate()).padStart(2, '0')}`
            return sk === key
        })
        const wpm = daySessions.length > 0
            ? daySessions.reduce((sum, s) => sum + s.netWpm, 0) / daySessions.length
            : 0
        weekly.push({ date: key, wpm, sessions: daySessions.length })
    }
    const maxWpm = Math.max(1, ...weekly.map(w => w.wpm))

    const phaseIndex = nextLesson
        ? PHASES.findIndex(p => p.id === nextLesson.phaseId) + 1
        : null

    return (
        <div className="max-w-5xl space-y-6">
            {/* Hero row */}
            <div className="grid grid-cols-3 gap-4">
                <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => onNavigate('academy')}
                    className="text-left rounded-xl border border-[#202737] bg-gradient-to-br from-[#151923] to-[#1a2030] p-5 hover:border-[#8B5CF6]/50 transition-colors"
                >
                    <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-gray-500 mb-2">
                        <TrendingUp size={14} /> Level
                    </div>
                    <div className="flex items-baseline gap-2 mb-2">
                        <span className="text-3xl font-semibold text-[#38BDF8]">{level.level}</span>
                        <span className="text-sm text-gray-400">{progress.xp} XP</span>
                    </div>
                    <div className="h-2 rounded-full bg-[#202737] overflow-hidden">
                        <motion.div
                            className="h-full bg-[#38BDF8]"
                            initial={{ width: 0 }}
                            animate={{ width: `${level.progress * 100}%` }}
                            transition={{ duration: 0.6 }}
                        />
                    </div>
                    <div className="text-xs text-gray-500 mt-2">
                        {level.currentXp} / {level.neededXp} XP to next level
                    </div>
                </motion.button>

                <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => onNavigate('statistics')}
                    className="text-left rounded-xl border border-[#202737] bg-gradient-to-br from-[#151923] to-[#2a1a1a] p-5 hover:border-orange-500/50 transition-colors"
                >
                    <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-gray-500 mb-2">
                        <Flame size={14} /> Streak
                    </div>
                    <div className="flex items-baseline gap-2 mb-2">
                        <span className="text-3xl font-semibold text-orange-400">{progress.streak}</span>
                        <span className="text-sm text-gray-400">day{progress.streak === 1 ? '' : 's'}</span>
                    </div>
                    <div className="text-xs text-gray-500">
                        {progress.streak === 0
                            ? 'Start practicing to build a streak'
                            : progress.streak === 1
                                ? 'Come back tomorrow to keep it going'
                                : `Keep going! ${progress.streak} days in a row`
                        }
                    </div>
                </motion.button>

                <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => onNavigate('achievements')}
                    className="text-left rounded-xl border border-[#202737] bg-gradient-to-br from-[#151923] to-[#1a1a2a] p-5 hover:border-[#8B5CF6]/50 transition-colors"
                >
                    <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-gray-500 mb-2">
                        <Trophy size={14} /> Gems
                    </div>
                    <div className="flex items-baseline gap-2 mb-2">
                        <span className="text-3xl font-semibold text-[#8B5CF6]">◆ {progress.gems}</span>
                    </div>
                    <div className="text-xs text-gray-500">
                        Earn gems by completing lessons at 90%+ accuracy
                    </div>
                </motion.button>
            </div>

            {/* Continue Learning + Quick actions */}
            <div className="grid grid-cols-2 gap-4">
                <div className="rounded-xl border border-[#202737] bg-[#151923] p-5">
                    <div className="flex items-center justify-between mb-3">
                        <h3 className="text-sm font-medium text-gray-300">Continue Learning</h3>
                        {phaseIndex && (
                            <span className="text-xs text-gray-500">Phase {phaseIndex}</span>
                        )}
                    </div>
                    {nextLesson ? (
                        <>
                            <p className="text-lg font-medium text-white mb-1">{nextLesson.title}</p>
                            <p className="text-sm text-gray-400 mb-4">{nextLesson.objective}</p>
                            <button
                                onClick={() => onNavigate('academy')}
                                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#8B5CF6] hover:bg-[#7c4ee0] text-sm font-medium transition-colors"
                            >
                                Start Lesson <ArrowRight size={16} />
                            </button>
                        </>
                    ) : (
                        <>
                            <p className="text-sm text-gray-400 mb-4">You've completed everything available. More phases unlock as you progress.</p>
                            <button
                                onClick={() => onNavigate('academy')}
                                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#202737] hover:bg-[#2a3345] text-sm text-gray-300 transition-colors"
                            >
                                Open Academy <ArrowRight size={16} />
                            </button>
                        </>
                    )}
                </div>

                <div className="rounded-xl border border-[#202737] bg-[#151923] p-5">
                    <div className="flex items-center justify-between mb-3">
                        <h3 className="text-sm font-medium text-gray-300">Quick Practice</h3>
                    </div>
                    <p className="text-lg font-medium text-white mb-1">Jump into a session</p>
                    <p className="text-sm text-gray-400 mb-4">Type anything and track your WPM and accuracy.</p>
                    <button
                        onClick={() => onNavigate('practice')}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#202737] hover:bg-[#2a3345] text-sm text-gray-300 transition-colors"
                    >
                        <Keyboard size={16} /> Open Practice
                    </button>
                </div>
            </div>

            {/* Daily Challenge */}
            {challenge && (
                <motion.button
                    whileHover={{ scale: 1.005 }}
                    onClick={() => onNavigate('challenges')}
                    className="w-full text-left rounded-xl border border-[#202737] bg-[#151923] p-5 hover:border-[#8B5CF6]/50 transition-colors"
                >
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                            <CalendarCheck className="text-[#8B5CF6]" size={20} />
                            <div>
                                <h3 className="text-sm font-medium text-white">Daily Challenge</h3>
                                <p className="text-xs text-gray-500">{challenge.title}</p>
                            </div>
                        </div>
                        {challengeProgress.complete ? (
                            <span className="text-xs text-emerald-400 flex items-center gap-1">
                                <CheckCircle2 size={14} /> Complete
                            </span>
                        ) : (
                            <span className="text-xs text-gray-500">In progress</span>
                        )}
                    </div>
                    <p className="text-sm text-gray-400 mb-3">{challenge.description}</p>
                    <div className="h-1.5 rounded-full bg-[#202737] overflow-hidden">
                        <motion.div
                            className="h-full bg-[#8B5CF6]"
                            initial={{ width: 0 }}
                            animate={{
                                width: `${Math.min(100, (challengeProgress.progress / challenge.target) * 100)}%`
                            }}
                            transition={{ duration: 0.5 }}
                        />
                    </div>
                </motion.button>
            )}

            {/* Stats strip */}
            <div className="grid grid-cols-4 gap-3">
                <SmallStat icon={<TrendingUp size={16} />} label="Best WPM" value={progress.personalRecords.wpm.toFixed(1)} />
                <SmallStat icon={<CheckCircle2 size={16} />} label="Best Accuracy" value={`${progress.personalRecords.accuracy.toFixed(1)}%`} />
                <SmallStat icon={<BookOpen size={16} />} label="Lessons Done" value={String(progress.completedLessons.length)} />
                <SmallStat icon={<Trophy size={16} />} label="Achievements" value={String(progress.achievements.length)} />
            </div>

            {/* Weekly activity + Recent sessions */}
            <div className="grid grid-cols-5 gap-4">
                <div className="col-span-2 rounded-xl border border-[#202737] bg-[#151923] p-5">
                    <h3 className="text-sm font-medium text-gray-300 mb-4">Last 7 Days</h3>
                    <div className="flex items-end gap-1.5 h-28">
                        {weekly.map(w => (
                            <div key={w.date} className="flex-1 flex flex-col items-center gap-1 group">
                                <div className="text-[10px] text-gray-500 opacity-0 group-hover:opacity-100">
                                    {w.wpm > 0 ? w.wpm.toFixed(0) : ''}
                                </div>
                                <div
                                    className="w-full rounded-t transition-all group-hover:bg-[#38BDF8]"
                                    style={{
                                        height: `${Math.max(4, (w.wpm / maxWpm) * 100)}%`,
                                        backgroundColor: w.sessions > 0 ? '#8B5CF6' : '#202737'
                                    }}
                                />
                                <div className="text-[10px] text-gray-500">
                                    {new Date(w.date + 'T00:00:00').toLocaleDateString('en', { weekday: 'short' }).slice(0, 1)}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="col-span-3 rounded-xl border border-[#202737] bg-[#151923] p-5">
                    <h3 className="text-sm font-medium text-gray-300 mb-4">Recent Sessions</h3>
                    {recentSessions.length === 0 ? (
                        <p className="text-sm text-gray-500">No sessions yet. Complete a lesson or practice to see your history.</p>
                    ) : (
                        <div className="space-y-2">
                            {recentSessions.map(s => (
                                <div key={s.id} className="flex items-center justify-between text-sm py-2 border-b border-[#202737] last:border-0">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-lg bg-[#202737] flex items-center justify-center">
                                            {s.source === 'lesson' ? <BookOpen size={14} className="text-[#8B5CF6]" />
                                                : s.source === 'game' ? <Trophy size={14} className="text-orange-400" />
                                                    : <Keyboard size={14} className="text-[#38BDF8]" />}
                                        </div>
                                        <div>
                                            <div className="text-white capitalize">{s.source}</div>
                                            <div className="text-xs text-gray-500 flex items-center gap-1">
                                                <Clock size={10} />
                                                {new Date(s.endedAt).toLocaleString('en', {
                                                    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                                                })}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-white font-medium tabular-nums">{s.netWpm.toFixed(1)} WPM</div>
                                        <div className="text-xs text-gray-500 tabular-nums">{s.accuracy.toFixed(1)}%</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

function SmallStat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
    return (
        <div className="rounded-lg border border-[#202737] bg-[#151923] p-4">
            <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-gray-500 mb-2">
                {icon} {label}
            </div>
            <div className="text-xl font-semibold text-white tabular-nums">{value}</div>
        </div>
    )
}