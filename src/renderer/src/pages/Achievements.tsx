import { useEffect, useState } from 'react'
import { ACHIEVEMENTS } from '../core/achievements'

interface ProgressData {
    achievements?: string[]
}

export default function Achievements() {
    const [unlocked, setUnlocked] = useState<string[]>([])

    useEffect(() => {
        const load = async () => {
            const p = (await window.typequest.storage.read('progress')) as ProgressData
            setUnlocked(p.achievements ?? [])
        }
        load()
    }, [])

    const unlockedCount = ACHIEVEMENTS.filter(a => unlocked.includes(a.id)).length

    return (
        <div className="max-w-4xl">
            <div className="flex items-baseline justify-between mb-6">
                <h2 className="text-2xl font-semibold">Achievements</h2>
                <span className="text-sm text-gray-400">
                    {unlockedCount} / {ACHIEVEMENTS.length} unlocked
                </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
                {ACHIEVEMENTS.map(a => {
                    const isUnlocked = unlocked.includes(a.id)
                    return (
                        <div
                            key={a.id}
                            className={`rounded-xl border p-5 transition-colors ${isUnlocked
                                    ? 'border-[#8B5CF6]/50 bg-[#8B5CF6]/5'
                                    : 'border-[#202737] bg-[#151923] opacity-60'
                                }`}
                        >
                            <div className="flex items-start justify-between">
                                <h3 className={`font-medium ${isUnlocked ? 'text-white' : 'text-gray-400'}`}>
                                    {a.name}
                                </h3>
                                <span className="text-xs text-gray-500">+{a.xpReward} XP</span>
                            </div>
                            <p className="text-sm text-gray-400 mt-1">{a.description}</p>
                            {isUnlocked && (
                                <p className="text-xs text-emerald-400 mt-2">✓ Unlocked</p>
                            )}
                        </div>
                    )
                })}
            </div>
        </div>
    )
}