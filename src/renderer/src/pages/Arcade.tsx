import { useState } from 'react'
import { Gamepad2, Clock } from 'lucide-react'
import FallingWords from '../components/games/FallingWords'
import TimeAttack from '../components/games/TimeAttack'

type GameId = 'falling-words' | 'time-attack'

export default function Arcade() {
    const [active, setActive] = useState<GameId | null>(null)

    if (active === 'falling-words') return <FallingWords onExit={() => setActive(null)} />
    if (active === 'time-attack') return <TimeAttack onExit={() => setActive(null)} />

    return (
        <div className="max-w-4xl">
            <h2 className="text-2xl font-semibold mb-1">Typing Arcade</h2>
            <p className="text-gray-400 text-sm mb-6">Play typing games to earn XP and gems.</p>

            <div className="grid grid-cols-2 gap-4">
                <button
                    onClick={() => setActive('falling-words')}
                    className="text-left rounded-xl border border-[#202737] bg-[#151923] p-6 hover:border-[#8B5CF6]/50 transition-colors"
                >
                    <div className="flex items-center gap-3 mb-2">
                        <Gamepad2 className="text-[#8B5CF6]" size={24} />
                        <h3 className="text-lg font-medium text-white">Falling Words</h3>
                    </div>
                    <p className="text-sm text-gray-400">Words fall from the top. Type them before they hit the bottom. Miss 3 and it's over.</p>
                </button>

                <button
                    onClick={() => setActive('time-attack')}
                    className="text-left rounded-xl border border-[#202737] bg-[#151923] p-6 hover:border-[#8B5CF6]/50 transition-colors"
                >
                    <div className="flex items-center gap-3 mb-2">
                        <Clock className="text-[#38BDF8]" size={24} />
                        <h3 className="text-lg font-medium text-white">Time Attack</h3>
                    </div>
                    <p className="text-sm text-gray-400">60 seconds on the clock. Type as many words as you can before time runs out.</p>
                </button>
            </div>
        </div>
    )
}