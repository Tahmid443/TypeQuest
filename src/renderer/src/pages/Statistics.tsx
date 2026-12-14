import { useEffect, useState, useCallback } from 'react'
import { summarize, type StatsSummary } from '../core/statistics-engine'
import type { HistoryFile } from '../types/history'

const FILTERS = [
    { label: 'Today', days: 1 },
    { label: '7 days', days: 7 },
    { label: '30 days', days: 30 },
    { label: 'All time', days: null }
] as const

export default function Statistics() {
    const [filter, setFilter] = useState<number | null>(7)
    const [stats, setStats] = useState<StatsSummary | null>(null)

    const load = useCallback(async () => {
        try {
            const history = (await window.typequest.storage.read('history')) as HistoryFile
            setStats(summarize(history.sessions ?? [], filter))
        } catch (err) { console.error('stats load failed:', err) }
    }, [filter])

    useEffect(() => { load() }, [load])

    if (!stats) return <div className="text-gray-400">Loading…</div>

    // Simple bar chart scale
    const maxWpm = Math.max(1, ...stats.practiceByDay.map(d => d.wpm))

    return (
        <div className="max-w-4xl">
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-semibold">Statistics</h2>
                <div className="flex gap-1 rounded-lg bg-[#151923] border border-[#202737] p-1">
                    {FILTERS.map(f => (
                        <button key={f.label}
                            onClick={() => setFilter(f.days)}
                            className={`px-3 py-1.5 text-xs rounded-md transition-colors ${filter === f.days
                                    ? 'bg-[#8B5CF6] text-white'
                                    : 'text-gray-400 hover:text-white'
                                }`}>
                            {f.label}
                        </button>
                    ))}
                </div>
            </div>

            {stats.totalSessions === 0 ? (
                <p className="text-gray-500">No sessions in this period. Complete a lesson or practice session to see stats.</p>
            ) : (
                <>
                    <div className="grid grid-cols-4 gap-3 mb-6">
                        <StatCard label="Sessions" value={String(stats.totalSessions)} />
                        <StatCard label="Avg WPM" value={stats.avgWpm.toFixed(1)} />
                        <StatCard label="Best WPM" value={stats.bestWpm.toFixed(1)} />
                        <StatCard label="Avg Accuracy" value={`${stats.avgAccuracy.toFixed(1)}%`} />
                        <StatCard label="Best Accuracy" value={`${stats.bestAccuracy.toFixed(1)}%`} />
                        <StatCard label="Total chars" value={stats.totalChars.toLocaleString()} />
                        <StatCard label="Lessons" value={String(stats.sourceBreakdown['lesson'] ?? 0)} />
                        <StatCard label="Games" value={String(stats.sourceBreakdown['game'] ?? 0)} />
                    </div>

                    {stats.practiceByDay.length > 0 && (
                        <div className="rounded-xl border border-[#202737] bg-[#151923] p-5">
                            <h3 className="text-sm font-medium text-gray-300 mb-4">Daily WPM</h3>
                            <div className="flex items-end gap-1 h-32">
                                {stats.practiceByDay.map(d => (
                                    <div key={d.date} className="flex-1 flex flex-col items-center gap-1 group">
                                        <div className="text-[10px] text-gray-500 opacity-0 group-hover:opacity-100">
                                            {d.wpm.toFixed(0)}
                                        </div>
                                        <div
                                            className="w-full rounded-t bg-[#8B5CF6] min-h-[2px]"
                                            style={{ height: `${(d.wpm / maxWpm) * 100}%` }}
                                        />
                                        <div className="text-[10px] text-gray-500 -rotate-45 origin-top-left">
                                            {d.date.slice(5)}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    )
}

function StatCard({ label, value }: { label: string; value: string }) {
    return (
        <div className="rounded-lg border border-[#202737] bg-[#151923] p-4">
            <div className="text-xs uppercase text-gray-500 tracking-wide">{label}</div>
            <div className="text-xl font-semibold text-white tabular-nums mt-1">{value}</div>
        </div>
    )
}